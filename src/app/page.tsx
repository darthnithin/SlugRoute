'use client';

import { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import Sidebar from '@/components/Sidebar';
import { RouteData, Location, TravelMode } from '@/types/route';
import { mockRoute } from '@/data/mockRoute';
import { defaultOrigin, defaultDestination } from '@/data/ucscLocations';

type SelectionMode = 'none' | 'origin' | 'destination';

// Dynamic import for Map to avoid SSR issues with Mapbox
const Map = dynamic(() => import('@/components/Map'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-slate-800 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin w-10 h-10 border-4 border-ucsc-gold border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-slate-400">Loading map...</p>
      </div>
    </div>
  ),
});

export default function Home() {
  const [origin, setOrigin] = useState<Location | null>(defaultOrigin);
  const [destination, setDestination] = useState<Location | null>(defaultDestination);
  const [route, setRoute] = useState<RouteData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usedMock, setUsedMock] = useState(false);
  const [selectionMode, setSelectionMode] = useState<SelectionMode>('none');
  const [travelMode, setTravelMode] = useState<TravelMode>('WALK');

  const handlePlanRoute = async () => {
    if (!origin || !destination) return;

    setIsLoading(true);
    setError(null);
    setUsedMock(false);

    try {
      // Try to fetch route from OTP
      const response = await fetch('/api/route', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fromLat: origin.coordinates[1],
          fromLon: origin.coordinates[0],
          toLat: destination.coordinates[1],
          toLon: destination.coordinates[0],
          mode: travelMode,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to plan route');
      }

      const routeData: RouteData = await response.json();
      setRoute(routeData);
    } catch (err) {
      console.warn('OTP unavailable, falling back to mock data:', err);
      // Fallback to mock data
      setRoute(mockRoute);
      setUsedMock(true);
      setError('OTP server unavailable - showing demo route');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearRoute = useCallback(() => {
    setRoute(null);
    setError(null);
    setUsedMock(false);
  }, []);

  const handleOriginChange = useCallback((location: Location | null) => {
    setOrigin(location);
    // Clear route when locations change
    if (route) {
      setRoute(null);
      setError(null);
      setUsedMock(false);
    }
  }, [route]);

  const handleDestinationChange = useCallback((location: Location | null) => {
    setDestination(location);
    // Clear route when locations change
    if (route) {
      setRoute(null);
      setError(null);
      setUsedMock(false);
    }
  }, [route]);

  const handleTravelModeChange = useCallback((mode: TravelMode) => {
    setTravelMode(mode);
    // Clear route when mode changes
    if (route) {
      setRoute(null);
      setError(null);
      setUsedMock(false);
    }
  }, [route]);

  const handleStartSelectOrigin = useCallback(() => {
    setSelectionMode('origin');
  }, []);

  const handleStartSelectDestination = useCallback(() => {
    setSelectionMode('destination');
  }, []);

  const handleSelectionComplete = useCallback(() => {
    setSelectionMode('none');
  }, []);

  return (
    <main className="flex h-screen w-screen overflow-hidden">
      {/* Sidebar */}
      <Sidebar 
        origin={origin} 
        destination={destination} 
        route={route}
        isLoading={isLoading}
        error={error}
        usedMock={usedMock}
        onOriginChange={handleOriginChange}
        onDestinationChange={handleDestinationChange}
        onClearRoute={handleClearRoute}
        selectionMode={selectionMode}
        onStartSelectOrigin={handleStartSelectOrigin}
        onStartSelectDestination={handleStartSelectDestination}
        travelMode={travelMode}
        onTravelModeChange={handleTravelModeChange}
      />

      {/* Map */}
      <div className="flex-1 h-full">
        <Map
          origin={origin}
          destination={destination}
          route={route}
          onPlanRoute={handlePlanRoute}
          onOriginChange={handleOriginChange}
          onDestinationChange={handleDestinationChange}
          isLoading={isLoading}
          selectionMode={selectionMode}
          onSelectionComplete={handleSelectionComplete}
        />
      </div>
    </main>
  );
}
