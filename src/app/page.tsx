'use client';

import { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import Sidebar from '@/components/Sidebar';
import { RouteData, RoutesResponse, Location, TravelMode } from '@/types/route';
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
  const [routes, setRoutes] = useState<RouteData[] | null>(null);
  const [selectedRouteIndex, setSelectedRouteIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usedMock, setUsedMock] = useState(false);
  const [selectionMode, setSelectionMode] = useState<SelectionMode>('none');
  const [travelMode, setTravelMode] = useState<TravelMode>('WALK');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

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

      const routesResponse: RoutesResponse = await response.json();
      setRoutes(routesResponse.routes);
      setSelectedRouteIndex(0); // Select first route by default
    } catch (err) {
      console.warn('OTP unavailable, falling back to mock data:', err);
      // Fallback to mock data - wrap in array for consistency
      setRoutes([mockRoute]);
      setSelectedRouteIndex(0);
      setUsedMock(true);
      setError('OTP server unavailable - showing demo route');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearRoute = useCallback(() => {
    setRoutes(null);
    setSelectedRouteIndex(0);
    setError(null);
    setUsedMock(false);
  }, []);

  const handleOriginChange = useCallback((location: Location | null) => {
    setOrigin(location);
    // Clear routes when locations change
    if (routes) {
      setRoutes(null);
      setSelectedRouteIndex(0);
      setError(null);
      setUsedMock(false);
    }
  }, [routes]);

  const handleDestinationChange = useCallback((location: Location | null) => {
    setDestination(location);
    // Clear routes when locations change
    if (routes) {
      setRoutes(null);
      setSelectedRouteIndex(0);
      setError(null);
      setUsedMock(false);
    }
  }, [routes]);

  const handleTravelModeChange = useCallback((mode: TravelMode) => {
    setTravelMode(mode);
    // Clear routes when mode changes
    if (routes) {
      setRoutes(null);
      setSelectedRouteIndex(0);
      setError(null);
      setUsedMock(false);
    }
  }, [routes]);

  const handleRouteSelect = useCallback((index: number) => {
    setSelectedRouteIndex(index);
  }, []);

  const handleStartSelectOrigin = useCallback(() => {
    setSelectionMode('origin');
  }, []);

  const handleStartSelectDestination = useCallback(() => {
    setSelectionMode('destination');
  }, []);

  const handleSelectionComplete = useCallback(() => {
    setSelectionMode('none');
  }, []);

  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen(prev => !prev);
  }, []);

  return (
    <main className="flex h-screen w-screen overflow-hidden">
      {/* Sidebar */}
      <Sidebar 
        origin={origin} 
        destination={destination} 
        routes={routes}
        selectedRouteIndex={selectedRouteIndex}
        isLoading={isLoading}
        error={error}
        usedMock={usedMock}
        onOriginChange={handleOriginChange}
        onDestinationChange={handleDestinationChange}
        onClearRoute={handleClearRoute}
        onRouteSelect={handleRouteSelect}
        selectionMode={selectionMode}
        onStartSelectOrigin={handleStartSelectOrigin}
        onStartSelectDestination={handleStartSelectDestination}
        travelMode={travelMode}
        onTravelModeChange={handleTravelModeChange}
        isOpen={isSidebarOpen}
        onToggle={toggleSidebar}
      />

      {/* Map */}
      <div className="flex-1 h-full relative">
        <Map
          origin={origin}
          destination={destination}
          routes={routes}
          selectedRouteIndex={selectedRouteIndex}
          onPlanRoute={handlePlanRoute}
          onOriginChange={handleOriginChange}
          onDestinationChange={handleDestinationChange}
          isLoading={isLoading}
          selectionMode={selectionMode}
          onSelectionComplete={handleSelectionComplete}
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={toggleSidebar}
        />
      </div>
    </main>
  );
}
