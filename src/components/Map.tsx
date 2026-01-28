'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { RouteData, Location } from '@/types/route';
import MapStyleSelector, { mapStyles, MapStyle } from './MapStyleSelector';

type SelectionMode = 'none' | 'origin' | 'destination';

type WebKitGestureEvent = Event & {
  scale: number;
  rotation: number;
};

interface MapProps {
  origin: Location | null;
  destination: Location | null;
  routes: RouteData[] | null;
  selectedRouteIndex: number;
  onPlanRoute: () => void;
  onOriginChange: (location: Location) => void;
  onDestinationChange: (location: Location) => void;
  isLoading?: boolean;
  selectionMode: SelectionMode;
  onSelectionComplete: () => void;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
}

// Create a simple circle marker element
function createCircleMarker(color: 'green' | 'red'): HTMLDivElement {
  const el = document.createElement('div');
  el.style.cssText = `
    width: 20px;
    height: 20px;
    background: ${color === 'green' ? '#22c55e' : '#ef4444'};
    border: 3px solid white;
    border-radius: 50%;
    box-shadow: 0 2px 6px rgba(0,0,0,0.35);
    cursor: grab;
  `;
  return el;
}

export default function Map({ 
  origin, 
  destination, 
  routes, 
  selectedRouteIndex,
  onPlanRoute,
  onOriginChange,
  onDestinationChange,
  isLoading = false,
  selectionMode,
  onSelectionComplete,
  isSidebarOpen,
  onToggleSidebar,
}: MapProps) {
  const selectedRoute = routes && routes.length > selectedRouteIndex ? routes[selectedRouteIndex] : null;
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const originMarker = useRef<mapboxgl.Marker | null>(null);
  const destinationMarker = useRef<mapboxgl.Marker | null>(null);
  const isTrackpadRef = useRef<boolean | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [currentStyle, setCurrentStyle] = useState<MapStyle>(mapStyles[0]);
  const currentStyleRef = useRef<MapStyle>(mapStyles[0]);

  // Function to add 3D layers (terrain, sky, buildings)
  // Skipped for Mapbox Standard which has these built-in
  const add3DLayers = useCallback((styleId: string) => {
    if (!map.current) return;

    // Mapbox Standard has 3D buildings, terrain, and lighting built-in
    if (styleId === 'standard') {
      return;
    }

    // Add terrain source if not exists
    if (!map.current.getSource('mapbox-dem')) {
      map.current.addSource('mapbox-dem', {
        type: 'raster-dem',
        url: 'mapbox://mapbox.mapbox-terrain-dem-v1',
        tileSize: 512,
        maxzoom: 14,
      });
    }

    // Enable 3D terrain
    map.current.setTerrain({ source: 'mapbox-dem', exaggeration: 1.5 });

    // Add sky atmosphere if not exists
    if (!map.current.getLayer('sky')) {
      map.current.addLayer({
        id: 'sky',
        type: 'sky',
        paint: {
          'sky-type': 'atmosphere',
          'sky-atmosphere-sun': [0.0, 90.0],
          'sky-atmosphere-sun-intensity': 15,
        },
      });
    }

    // Add 3D building layer if not exists
    if (!map.current.getLayer('3d-buildings')) {
      map.current.addLayer({
        id: '3d-buildings',
        source: 'composite',
        'source-layer': 'building',
        type: 'fill-extrusion',
        minzoom: 12,
        paint: {
          'fill-extrusion-color': '#aaa',
          'fill-extrusion-height': ['get', 'height'],
          'fill-extrusion-base': ['get', 'min_height'],
          'fill-extrusion-opacity': 0.6,
        },
      });
    }
  }, []);

  // Handle style change
  const handleStyleChange = useCallback((style: MapStyle) => {
    if (!map.current) return;
    setCurrentStyle(style);
    currentStyleRef.current = style;
    map.current.setStyle(style.url);
  }, []);

  // Handle map clicks for location selection
  const handleMapClick = useCallback((e: mapboxgl.MapMouseEvent) => {
    if (selectionMode === 'none') return;

    const coords: [number, number] = [e.lngLat.lng, e.lngLat.lat];
    const newLocation: Location = {
      name: 'Custom Location',
      coordinates: coords,
    };

    if (selectionMode === 'origin') {
      onOriginChange(newLocation);
    } else if (selectionMode === 'destination') {
      onDestinationChange(newLocation);
    }

    onSelectionComplete();
  }, [selectionMode, onOriginChange, onDestinationChange, onSelectionComplete]);

  // Initialize map (only once)
  useEffect(() => {
    if (map.current || !mapContainer.current) return;

    mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';

    // Center on UCSC campus with 3D perspective
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: currentStyleRef.current.url,
      center: [-122.0600, 36.9950],
      zoom: 14.5,
      pitch: 45,
      bearing: -17.6,
    });

    map.current.on('load', () => {
      add3DLayers(currentStyleRef.current.id);
      setMapLoaded(true);
    });

    // Re-add 3D layers when style changes
    map.current.on('style.load', () => {
      add3DLayers(currentStyleRef.current.id);
    });

    // Add navigation controls
    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // Set up click handler
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    map.current.on('click', handleMapClick);

    // Change cursor based on selection mode
    if (selectionMode !== 'none') {
      map.current.getCanvas().style.cursor = 'crosshair';
    } else {
      map.current.getCanvas().style.cursor = '';
    }

    return () => {
      map.current?.off('click', handleMapClick);
    };
  }, [mapLoaded, handleMapClick, selectionMode]);

  // Add trackpad gesture support (Safari: gesture events + wheel pan)
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    //const supportsWebKitGestures = typeof window !== 'undefined' && 'ongesturestart' in window;
    const supportsWebKitGestures = 'GestureEvent' in window || 'ongesturestart' in window;
    const canvas = map.current.getCanvas();
    let isGesturing = false;
    let initialZoom = map.current.getZoom();
    let initialBearing = map.current.getBearing();

    map.current.scrollZoom.enable();

    const handleGestureStart = (event: Event) => {
      const gestureEvent = event as WebKitGestureEvent;
      event.preventDefault();
      isGesturing = true;
      initialZoom = map.current?.getZoom() ?? initialZoom;
      initialBearing = map.current?.getBearing() ?? initialBearing;
      if (gestureEvent.scale === 0) {
        // Safari can start with scale=0; avoid NaN.
        return;
      }
    };

    const handleGestureChange = (event: Event) => {
      if (!map.current || !isGesturing) return;
      const gestureEvent = event as WebKitGestureEvent;
      event.preventDefault();

      const nextZoom = initialZoom + Math.log2(Math.max(gestureEvent.scale, 0.0001));
      map.current.setZoom(nextZoom);
      map.current.setBearing(initialBearing - gestureEvent.rotation);
    };

    const handleGestureEnd = (event: Event) => {
      event.preventDefault();
      isGesturing = false;
    };

    const handleWheelPan = (event: WheelEvent) => {
      if (!map.current) return;
      if (isTrackpadRef.current === null) {
        const hasDeltaX = Math.abs(event.deltaX) > 0;
        const hasFractionalDelta = Math.abs(event.deltaY % 1) > 0;
        const smallDelta = Math.abs(event.deltaY) < 50;
        isTrackpadRef.current = event.deltaMode === 0 && (hasDeltaX || (hasFractionalDelta && smallDelta));
        if (isTrackpadRef.current) {
          map.current.scrollZoom.disable();
        }
      }
      if (!isTrackpadRef.current) {
        map.current.scrollZoom.enable();
        return;
      }
      if (event.ctrlKey) {
        event.preventDefault();
        const zoomDelta = -event.deltaY * 0.01;
        map.current.setZoom(map.current.getZoom() + zoomDelta);
        return;
      }
      event.preventDefault();
      map.current.panBy([event.deltaX, event.deltaY], { animate: false });
    };

    const gestureTargets: EventTarget[] = [canvas];
    if (typeof window !== 'undefined') {
      gestureTargets.push(window);
    }

    if (supportsWebKitGestures) {
      gestureTargets.forEach((target) => {
        target.addEventListener('gesturestart', handleGestureStart, { passive: false });
        target.addEventListener('gesturechange', handleGestureChange, { passive: false });
        target.addEventListener('gestureend', handleGestureEnd, { passive: false });
      });
    }
    canvas.addEventListener('wheel', handleWheelPan, { passive: false });

    return () => {
      if (supportsWebKitGestures) {
        gestureTargets.forEach((target) => {
          target.removeEventListener('gesturestart', handleGestureStart);
          target.removeEventListener('gesturechange', handleGestureChange);
          target.removeEventListener('gestureend', handleGestureEnd);
        });
      }
      canvas.removeEventListener('wheel', handleWheelPan);
    };
  }, [mapLoaded]);

  // Update origin marker
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    // Remove existing marker
    if (originMarker.current) {
      originMarker.current.remove();
      originMarker.current = null;
    }

    if (origin) {
      originMarker.current = new mapboxgl.Marker({ 
        element: createCircleMarker('green'),
        draggable: true,
        anchor: 'center',
      })
        .setLngLat(origin.coordinates)
        .setPopup(new mapboxgl.Popup({ offset: 12 }).setHTML(`<strong>${origin.name}</strong>`))
        .addTo(map.current);

      // Handle drag end
      originMarker.current.on('dragend', () => {
        const lngLat = originMarker.current?.getLngLat();
        if (lngLat) {
          onOriginChange({
            name: 'Custom Location',
            coordinates: [lngLat.lng, lngLat.lat],
          });
        }
      });
    }
  }, [origin, mapLoaded, onOriginChange]);

  // Update destination marker
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    // Remove existing marker
    if (destinationMarker.current) {
      destinationMarker.current.remove();
      destinationMarker.current = null;
    }

    if (destination) {
      destinationMarker.current = new mapboxgl.Marker({ 
        element: createCircleMarker('red'),
        draggable: true,
        anchor: 'center',
      })
        .setLngLat(destination.coordinates)
        .setPopup(new mapboxgl.Popup({ offset: 12 }).setHTML(`<strong>${destination.name}</strong>`))
        .addTo(map.current);

      // Handle drag end
      destinationMarker.current.on('dragend', () => {
        const lngLat = destinationMarker.current?.getLngLat();
        if (lngLat) {
          onDestinationChange({
            name: 'Custom Location',
            coordinates: [lngLat.lng, lngLat.lat],
          });
        }
      });
    }
  }, [destination, mapLoaded, onDestinationChange]);

  // Draw route when available - split by legs with different colors
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    if (!selectedRoute) return;

    // Remove all existing route layers and sources
    const existingLayers: string[] = [];
    const existingSources: string[] = [];
    
    // Find all route-related layers and sources
    map.current.getStyle().layers?.forEach((layer) => {
      if (layer.id.startsWith('route-leg-')) {
        existingLayers.push(layer.id);
      }
    });
    
    map.current.getStyle().sources && Object.keys(map.current.getStyle().sources).forEach((sourceId) => {
      if (sourceId.startsWith('route-leg-')) {
        existingSources.push(sourceId);
      }
    });

    // Remove existing layers and sources
    existingLayers.forEach((layerId) => {
      if (map.current?.getLayer(layerId)) {
        map.current.removeLayer(layerId);
      }
    });
    existingSources.forEach((sourceId) => {
      if (map.current?.getSource(sourceId)) {
        map.current.removeSource(sourceId);
      }
    });

    // Draw each leg separately with appropriate color
    const bounds = new mapboxgl.LngLatBounds();
    let legIndex = 0;

    
    selectedRoute.legs.forEach((leg, idx) => {
      if (!leg.geometry || leg.geometry.coordinates.length === 0) {
        return;
      }
      
    if (!map.current) return;

      const sourceId = `route-leg-${legIndex}`;
      const layerId = `route-leg-${legIndex}`;
      
      // Determine color based on leg type:
      // - Transit legs: use route color
      // - Bike rental: black
      // - Walking/other: gold
      let legColor: string;
      if (leg.routeColor) {
        legColor = leg.routeColor; // Transit route color
      } else if (leg.mode === 'BICYCLE_RENT') {
        legColor = '#000000'; // Black for bike rental
      } else {
        legColor = '#F1B82D'; // Gold for walking/other
      }

      // Add source for this leg
      map.current.addSource(sourceId, {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: leg.geometry,
        },
      });

      // Add layer for this leg
      map.current.addLayer({
        id: layerId,
        type: 'line',
        source: sourceId,
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
        },
        paint: {
          'line-color': legColor,
          'line-width': 5,
          'line-opacity': 0.9,
        },
      });

      // Add coordinates to bounds
      leg.geometry.coordinates.forEach((coord) => {
        bounds.extend(coord as [number, number]);
      });

      legIndex++;
    });

    // Fit map to route bounds
    if (legIndex > 0) {
      map.current.fitBounds(bounds, { padding: 80 });
    }
  }, [selectedRoute, mapLoaded]);

  const canPlanRoute = origin && destination && !routes && !isLoading;

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="w-full h-full" />
      
      {/* Sidebar Toggle Button - shown when sidebar is closed */}
      {!isSidebarOpen && (
        <button
          onClick={onToggleSidebar}
          className="absolute left-4 top-4 z-30 p-3 bg-slate-900/90 hover:bg-slate-800 text-white rounded-lg shadow-lg backdrop-blur-sm transition-all hover:scale-105"
          title="Open sidebar"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      )}
      
      {/* Map Style Selector */}
      <MapStyleSelector
        currentStyle={currentStyle.id}
        onStyleChange={handleStyleChange}
      />
      
      {/* Selection mode indicator */}
      {selectionMode !== 'none' && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-slate-900/90 text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2 backdrop-blur-sm">
          <span className={`w-3 h-3 rounded-full ${selectionMode === 'origin' ? 'bg-green-500' : 'bg-red-500'} animate-pulse`} />
          <span className="text-sm font-medium">
            Click to set {selectionMode === 'origin' ? 'origin' : 'destination'}
          </span>
          <button 
            onClick={onSelectionComplete}
            className="ml-2 text-slate-400 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>
      )}

      {/* Plan Route Button */}
      <button
        onClick={onPlanRoute}
        disabled={!canPlanRoute}
        className={`
          absolute bottom-6 left-1/2 -translate-x-1/2 z-20
          px-6 py-3 rounded-full font-semibold text-lg
          shadow-xl transition-all duration-200
          flex items-center gap-2
          ${!canPlanRoute
            ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
            : 'bg-ucsc-gold text-slate-900 hover:bg-yellow-400 hover:scale-105 active:scale-95 hover:shadow-2xl'
          }
        `}
      >
        {isLoading ? (
          <>
            <div className="animate-spin w-5 h-5 border-2 border-slate-600 border-t-transparent rounded-full" />
            Planning...
          </>
        ) : routes && routes.length > 0 ? (
          'Route Planned ✓'
        ) : !origin || !destination ? (
          'Select locations'
        ) : (
          'Plan Route'
        )}
      </button>
    </div>
  );
}
