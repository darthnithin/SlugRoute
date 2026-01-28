'use client';

import { useState, useRef, useEffect } from 'react';
import { Location } from '@/types/route';
import { 
  UCLocation, 
  getLocationsByCategory, 
  categoryLabels, 
  LocationCategory 
} from '@/data/ucscLocations';

interface LocationSelectProps {
  label: string;
  value: Location | null;
  onChange: (location: Location | null) => void;
  onClickMapSelect: () => void;
  isSelectingOnMap: boolean;
  markerColor: 'green' | 'red';
}

export default function LocationSelect({
  label,
  value,
  onChange,
  onClickMapSelect,
  isSelectingOnMap,
  markerColor,
}: LocationSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const locationsByCategory = getLocationsByCategory();

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (location: UCLocation) => {
    onChange(location);
    setIsOpen(false);
  };

  const handleMapSelect = () => {
    onClickMapSelect();
    setIsOpen(false);
  };

  const isCustomLocation = value && !('category' in value);
  const displayName = value 
    ? (isCustomLocation ? 'Custom Location' : value.name)
    : 'Select location...';

  const markerDot = markerColor === 'green' 
    ? 'bg-emerald-500 ring-emerald-500/30' 
    : 'bg-rose-500 ring-rose-500/30';

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Label */}
      <p className="text-xs text-slate-500 uppercase tracking-wide mb-1.5 flex items-center gap-2">
        <span className={`w-2.5 h-2.5 rounded-full ${markerDot} ring-2`} />
        {label}
      </p>

      {/* Dropdown trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          w-full px-3 py-2.5 rounded-lg text-left
          bg-white border transition-all
          flex items-center justify-between gap-2
          ${isOpen 
            ? 'border-ucsc-gold ring-2 ring-ucsc-gold/30 shadow-md' 
            : 'border-slate-200 hover:border-slate-300 hover:shadow-sm'
          }
          ${isSelectingOnMap ? 'border-ucsc-gold animate-pulse ring-2 ring-ucsc-gold/30' : ''}
        `}
      >
        <span className={value ? 'text-slate-800' : 'text-slate-400'}>
          {isSelectingOnMap ? '📍 Click on map...' : displayName}
        </span>
        <svg
          className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown menu */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1.5 bg-white border border-slate-200 rounded-lg shadow-2xl max-h-80 overflow-y-auto">
          {/* Click on map option */}
          <button
            onClick={handleMapSelect}
            className="w-full px-3 py-2.5 text-left hover:bg-slate-50 flex items-center gap-2 text-ucsc-gold border-b border-slate-200 transition-colors"
          >
            <span>📍</span>
            <span>Click on map to select</span>
          </button>

          {/* Location categories */}
          {(Object.keys(locationsByCategory) as LocationCategory[]).map((category) => {
            const locations = locationsByCategory[category];
            if (locations.length === 0) return null;

            return (
              <div key={category}>
                {/* Category header */}
                <div className="px-3 py-1.5 text-xs uppercase tracking-wide text-slate-500 bg-slate-100 sticky top-0">
                  {categoryLabels[category]}
                </div>

                {/* Locations in category */}
                {locations.map((location) => (
                  <button
                    key={location.id}
                    onClick={() => handleSelect(location)}
                    className={`
                      w-full px-3 py-2.5 text-left hover:bg-slate-50 flex items-center gap-2 transition-colors
                      ${value && 'id' in value && value.id === location.id 
                        ? 'bg-slate-100 text-ucsc-gold font-medium' 
                        : 'text-slate-700'
                      }
                    `}
                  >
                    <span className="text-sm">{location.name}</span>
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {/* Coordinates display for custom locations */}
      {isCustomLocation && value && (
        <p className="text-xs text-slate-500 mt-1">
          {value.coordinates[1].toFixed(4)}, {value.coordinates[0].toFixed(4)}
        </p>
      )}
    </div>
  );
}

