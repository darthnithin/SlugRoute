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
  WALK: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  BUS: 'bg-blue-50 text-blue-800 border-blue-200',
  BIKE: 'bg-orange-50 text-orange-800 border-orange-200',
  BICYCLE_RENT: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  TRAM: 'bg-purple-50 text-purple-800 border-purple-200',
  CAR: 'bg-slate-50 text-slate-800 border-slate-200',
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
    <aside className={`
      fixed left-4 top-4 h-[calc(100%-2rem)] w-80 bg-[#F4F6F6] text-slate-900 flex flex-col border border-slate-200 z-10
      rounded-3xl shadow-2xl overflow-hidden
      transition-transform duration-300 ease-in-out
      ${isOpen ? 'translate-x-0' : '-translate-x-[calc(100%+1rem)]'}
    `}>
      {/* Header */}
      <header className="px-5 pt-4 pb-3 border-b border-slate-200">
        <div className="mt-1 flex items-center gap-2">
          <div className="flex flex-1 items-center gap-3 bg-white/90 border border-slate-200 rounded-2xl px-4 py-2.5 shadow-sm">
            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35m1.1-4.4a7.5 7.5 0 11-15 0 7.5 7.5 0 0115 0z" />
            </svg>
            <span className="text-slate-700 font-semibold tracking-tight">SlugRoute</span>
          </div>
          <button
            onClick={onToggle}
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-colors"
            title="Close sidebar"
          >
            <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </header>

      {/* Mode Selection */}
      <div className="px-6 pt-5 pb-2">
        <ModeTabs
          selectedMode={travelMode}
          onChange={onTravelModeChange}
          disabled={isLoading}
        />
      </div>

      {/* Location Selectors */}
      <div className="px-6 py-4 border-b border-slate-200 space-y-4">
        <LocationSelect
          label="From"
          value={origin}
          onChange={onOriginChange}
          onClickMapSelect={onStartSelectOrigin}
          isSelectingOnMap={selectionMode === 'origin'}
          markerColor="green"
        />

        {/* Swap button */}
        <div className="flex justify-center">
          <button
            onClick={() => {
              const temp = origin;
              onOriginChange(destination);
              onDestinationChange(temp);
            }}
            disabled={!origin || !destination}
            className="p-2 rounded-full hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="Swap origin and destination"
          >
            <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

      {/* Route Details */}
      <div className="flex-1 p-6 overflow-y-auto">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="animate-spin w-12 h-12 border-4 border-ucsc-gold border-t-transparent rounded-full mb-4" />
            <p className="text-slate-500">Planning route...</p>
          </div>
        ) : routes && routes.length > 0 ? (
          <div className="space-y-6">
            {/* Warning banner for mock data */}
            {usedMock && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm">
                <p className="text-amber-700 font-medium">⚠️ Demo Mode</p>
                <p className="text-amber-700/70 text-xs mt-1">
                  OTP server unavailable. Showing mock route.
                </p>
              </div>
            )}

            {/* Route Options Selector */}
            {routes.length > 1 && (
              <div>
                <h3 className="text-sm text-slate-500 uppercase tracking-wide mb-3 font-medium">
                  Route Options ({routes.length})
                </h3>
                <div className="space-y-2.5">
                  {routes.map((route, index) => (
                    <button
                      key={index}
                      onClick={() => onRouteSelect(index)}
                      className={`
                        w-full text-left p-3.5 rounded-lg border transition-all
                        ${selectedRouteIndex === index
                          ? 'bg-ucsc-gold/15 border-ucsc-gold text-ucsc-gold shadow-md'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 hover:shadow-sm'
                        }
                      `}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">
                            Option {index + 1}
                          </p>
                          <p className="text-sm opacity-80 mt-0.5">
                            {formatDuration(route.durationSeconds)}
                          </p>
                        </div>
                        {selectedRouteIndex === index && (
                          <span className="text-ucsc-gold text-lg">✓</span>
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
                <div className="bg-ucsc-gold/10 border border-ucsc-gold/30 rounded-xl p-5 shadow-sm">
                  <p className="text-sm text-ucsc-gold uppercase tracking-wide mb-2 font-medium">
                    Total Duration
                  </p>
                  <p className="text-3xl font-bold text-ucsc-gold">
                    {formatDuration(selectedRoute.durationSeconds)}
                  </p>
                </div>

                {/* Legs */}
                <div>
                  <h3 className="text-sm text-slate-500 uppercase tracking-wide mb-3 font-medium">
                    Trip Segments
                  </h3>
                  <div className="space-y-2.5">
                    {selectedRoute.legs.map((leg, index) => (
                      <div
                        key={index}
                        className={`
                          flex items-center gap-3 p-3.5 rounded-lg border transition-all hover:shadow-md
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
              className="w-full py-3 px-4 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-300 transition-all font-medium shadow-sm hover:shadow-md"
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
            <p className="text-sm mt-1 text-slate-500">
              {!origin || !destination 
                ? 'Choose from presets or click on the map'
                : 'Click "Plan Route" on the map'
              }
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="p-4 border-t border-slate-200 text-center bg-slate-50">
        <p className="text-xs text-slate-500">
          SlugRoute Prototype • {usedMock ? 'Mock Data' : 'OTP2 Backend'}
        </p>
      </footer>
    </aside>
  );
}
