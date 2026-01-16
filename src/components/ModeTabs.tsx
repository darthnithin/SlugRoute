'use client';

import { TravelMode } from '@/types/route';

interface ModeTabsProps {
  selectedMode: TravelMode;
  onChange: (mode: TravelMode) => void;
  disabled?: boolean;
}

const modes: { mode: TravelMode; icon: string; label: string }[] = [
  { mode: 'WALK', icon: '🚶', label: 'Walk' },
  { mode: 'BICYCLE', icon: '🚲', label: 'Bike' },
  { mode: 'BICYCLE_RENT', icon: '🚴', label: 'BCycle' },
  { mode: 'CAR', icon: '🚗', label: 'Car' },
  { mode: 'TRANSIT', icon: '🚌', label: 'Transit' },
];

export default function ModeTabs({ selectedMode, onChange, disabled = false }: ModeTabsProps) {
  return (
    <div className="grid grid-cols-5 gap-1.5 p-1.5 bg-slate-800/80 rounded-lg border border-slate-700/50">
      {modes.map(({ mode, icon, label }) => (
        <button
          key={mode}
          onClick={() => onChange(mode)}
          disabled={disabled}
          className={`
            flex flex-col items-center justify-center gap-1 py-2 rounded-md
            font-medium text-xs transition-all duration-200
            ${selectedMode === mode
              ? 'bg-ucsc-gold text-slate-900 shadow-md scale-105'
              : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
          title={label}
        >
          <span className="text-lg leading-none">{icon}</span>
          <span className="leading-tight">{label}</span>
        </button>
      ))}
    </div>
  );
}

