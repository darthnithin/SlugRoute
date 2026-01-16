'use client';

import { RouteData, Location, TravelMode } from '@/types/route';
import { formatDuration } from '@/data/mockRoute';
import LocationSelect from './LocationSelect';
import ModeTabs from './ModeTabs';

type SelectionMode = 'none' | 'origin' | 'destination';

interface SidebarProps {
  origin: Location | null;
  destination: Location | null;
  routes: RouteData[] | null;
  selectedRouteIndex: number;
  isLoading?: boolean;
  error?: string | null;
  usedMock?: boolean;
  onOriginChange: (location: Location | null) => void;
  onDestinationChange: (location: Location | null) => void;
  onClearRoute: () => void;
  onRouteSelect: (index: number) => void;
  selectionMode: SelectionMode;
  onStartSelectOrigin: () => void;
  onStartSelectDestination: () => void;
  travelMode: TravelMode;
  onTravelModeChange: (mode: TravelMode) => void;
  isOpen: boolean;
  onToggle: () => void;
}

const modeIcons: Record<string, string> = {
  WALK: '🚶',
  BUS: '🚌',
  BIKE: '🚲',
  BICYCLE_RENT: '🚴',
  TRAM: '🚊',
  CAR: '🚗',
};

const modeColors: Record<string, string> = {
  WALK: 'bg-emerald-100 text-emerald-700 border-emerald-300',
  BUS: 'bg-blue-100 text-blue-700 border-blue-300',
  BIKE: 'bg-orange-100 text-orange-700 border-orange-300',
  BICYCLE_RENT: 'bg-cyan-100 text-cyan-700 border-cyan-300',
  TRAM: 'bg-purple-100 text-purple-700 border-purple-300',
  CAR: 'bg-slate-100 text-slate-700 border-slate-300',
};

export default function Sidebar({ 
  origin, 
  destination, 
  routes, 
  selectedRouteIndex,
  isLoading = false,
  usedMock = false,
  onOriginChange,
  onDestinationChange,
  onClearRoute,
  onRouteSelect,
  selectionMode,
  onStartSelectOrigin,
  onStartSelectDestination,
  travelMode,
  onTravelModeChange,
  isOpen,
  onToggle,
}: SidebarProps) {
  const selectedRoute = routes && routes.length > selectedRouteIndex ? routes[selectedRouteIndex] : null;
  return (
    <>
      <aside className={`
        fixed left-0 top-0 h-full bg-slate-900 text-white flex flex-col border-r border-slate-700 z-40
        transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        w-80 shadow-2xl
      `}>
        {/* Header */}
        <header className="p-6 border-b border-slate-700 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-ucsc-gold tracking-tight">
              🐌 SlugRoute
            </h1>
            <p className="text-slate-400 text-sm mt-1">UCSC Campus Transit Planner</p>
          </div>
          <button
            onClick={onToggle}
            className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            title="Close sidebar"
            aria-label="Close sidebar"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>

      {/* Mode Selection */}
      <div className="px-6 pt-6 pb-4">
        <ModeTabs
          selectedMode={travelMode}
          onChange={onTravelModeChange}
          disabled={isLoading}
        />
      </div>

      {/* Location Selectors */}
      <div className="p-6 border-b border-slate-700 space-y-4">
        <div className="space-y-3">
          <LocationSelect
            label="From"
            value={origin}
            onChange={onOriginChange}
            onClickMapSelect={onStartSelectOrigin}
            isSelectingOnMap={selectionMode === 'origin'}
            markerColor="green"
          />

          {/* Swap button */}
          <div className="flex justify-center py-1">
            <button
              onClick={() => {
                const temp = origin;
                onOriginChange(destination);
                onDestinationChange(temp);
              }}
              disabled={!origin || !destination}
              className="p-2 rounded-full hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 hover:scale-110 active:scale-95"
              title="Swap origin and destination"
              aria-label="Swap origin and destination"
            >
              <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
              </svg>
            </button>
          </div>

          <LocationSelect
            label="To"
            value={destination}
            onChange={onDestinationChange}
            onClickMapSelect={onStartSelectDestination}
            isSelectingOnMap={selectionMode === 'destination'}
            markerColor="red"
          />
        </div>
      </div>

      {/* Route Details */}
      <div className="flex-1 p-6 overflow-y-auto overscroll-contain scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-900">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="animate-spin w-12 h-12 border-4 border-ucsc-gold border-t-transparent rounded-full mb-4" />
            <p className="text-slate-400">Planning route...</p>
          </div>
        ) : routes && routes.length > 0 ? (
          <div className="space-y-6">
            {/* Warning banner for mock data */}
            {usedMock && (
              <div className="bg-amber-900/30 border border-amber-600/50 rounded-lg p-3 text-sm">
                <p className="text-amber-400 font-medium">⚠️ Demo Mode</p>
                <p className="text-amber-300/70 text-xs mt-1">
                  OTP server unavailable. Showing mock route.
                </p>
              </div>
            )}

            {/* Route Options Selector */}
            {routes.length > 1 && (
              <div>
                <h3 className="text-sm text-slate-400 uppercase tracking-wide mb-3 font-medium">
                  Route Options ({routes.length})
                </h3>
                <div className="space-y-2.5">
                  {routes.map((route, index) => (
                    <button
                      key={index}
                      onClick={() => onRouteSelect(index)}
                      className={`
                        w-full text-left p-3.5 rounded-lg border transition-all duration-200
                        ${selectedRouteIndex === index
                          ? 'bg-ucsc-gold/20 border-ucsc-gold text-ucsc-gold shadow-md'
                          : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:bg-slate-800 hover:border-slate-600 hover:shadow-sm'
                        }
                      `}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">
                            Option {index + 1}
                          </p>
                          <p className="text-sm opacity-80">
                            {formatDuration(route.durationSeconds)}
                          </p>
                        </div>
                        {selectedRouteIndex === index && (
                          <span className="text-ucsc-gold">✓</span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Selected Route Details */}
            {selectedRoute && (
              <>
                {/* Duration Card */}
                <div className="bg-ucsc-gold/10 border border-ucsc-gold/30 rounded-xl p-5 shadow-lg">
                  <p className="text-sm text-ucsc-gold/80 uppercase tracking-wide mb-2 font-medium">
                    Total Duration
                  </p>
                  <p className="text-3xl font-bold text-ucsc-gold">
                    {formatDuration(selectedRoute.durationSeconds)}
                  </p>
                </div>

                {/* Legs */}
                <div>
                  <h3 className="text-sm text-slate-400 uppercase tracking-wide mb-3 font-medium">
                    Trip Segments
                  </h3>
                  <div className="space-y-2.5">
                    {selectedRoute.legs.map((leg, index) => (
                      <div
                        key={index}
                        className={`
                          flex items-center gap-3 p-3.5 rounded-lg border transition-all duration-200 hover:shadow-md
                          ${modeColors[leg.mode] || modeColors.WALK}
                        `}
                      >
                        <span className="text-2xl">{modeIcons[leg.mode] || '🚶'}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold capitalize">
                            {leg.mode === 'BICYCLE_RENT' ? 'BCycle Rental' : leg.mode.toLowerCase().replace('_', ' ')}
                          </p>
                          <p className="text-sm opacity-80">
                            {leg.startTime} → {leg.endTime}
                          </p>
                          {/* Show transit route info */}
                          {leg.routeShortName && (
                            <p className="text-xs mt-1 opacity-80">
                              Route {leg.routeShortName}
                              {leg.headsign && ` → ${leg.headsign}`}
                            </p>
                          )}
                          {/* Show bike rental station info */}
                          {leg.mode === 'BICYCLE_RENT' && (leg.fromStation || leg.toStation) && (
                            <div className="text-xs mt-1 space-y-0.5">
                              {leg.fromStation && (
                                <p className="flex items-center gap-1">
                                  <span className="opacity-60">From:</span> 
                                  <span className="font-medium">{leg.fromStation}</span>
                                  {leg.bikesAvailable !== undefined && (
                                    <span className="opacity-60">({leg.bikesAvailable} bikes)</span>
                                  )}
                                </p>
                              )}
                              {leg.toStation && (
                                <p className="flex items-center gap-1">
                                  <span className="opacity-60">To:</span> 
                                  <span className="font-medium">{leg.toStation}</span>
                                  {leg.spacesAvailable !== undefined && (
                                    <span className="opacity-60">({leg.spacesAvailable} docks)</span>
                                  )}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Clear Route Button */}
            <button
              onClick={onClearRoute}
              className="w-full py-3 px-4 rounded-lg border border-slate-600 text-slate-400 hover:bg-slate-800 hover:text-white hover:border-slate-500 transition-all duration-200 font-medium"
            >
              Plan New Route
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center text-slate-500">
            <div className="text-5xl mb-4">🗺️</div>
            <p className="text-lg font-medium">
              {!origin || !destination 
                ? 'Select your locations'
                : 'Ready to plan route'
              }
            </p>
            <p className="text-sm mt-1">
              {!origin || !destination 
                ? 'Choose from presets or click on the map'
                : 'Click "Plan Route" on the map'
              }
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="p-4 border-t border-slate-700 text-center">
        <p className="text-xs text-slate-500">
          SlugRoute Prototype • {usedMock ? 'Mock Data' : 'OTP2 Backend'}
        </p>
      </footer>
    </aside>
    
    {/* Overlay when sidebar is open on mobile */}
    {isOpen && (
      <div 
        className="fixed inset-0 bg-black/50 z-30 lg:hidden"
        onClick={onToggle}
        aria-hidden="true"
      />
    )}
    </>
  );
}
