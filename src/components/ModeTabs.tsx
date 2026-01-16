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
    <div className="grid grid-cols-5 gap-1 p-1 bg-slate-800 rounded-lg">
      {modes.map(({ mode, icon, label }) => (
        <button
          key={mode}
          onClick={() => onChange(mode)}
          disabled={disabled}
          className={`
            flex items-center justify-center gap-1.5 py-2.5 rounded-md
            font-medium text-sm transition-all duration-200
            ${selectedMode === mode
              ? 'bg-ucsc-gold text-slate-900 shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-700'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
        >
          <span className="text-base">{icon}</span>
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}

