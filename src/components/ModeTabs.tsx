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
    <div className="flex gap-2 p-2 bg-slate-800/60 rounded-xl border border-slate-700/50 backdrop-blur-sm overflow-x-auto">
      {modes.map(({ mode, icon, label }) => {
        const isSelected = selectedMode === mode;
        return (
          <button
            key={mode}
            onClick={() => onChange(mode)}
            disabled={disabled}
            className={`
              flex items-center justify-center gap-2 py-2.5 px-3.5 rounded-lg
              font-semibold text-sm transition-all duration-200 flex-shrink-0
              ${isSelected
                ? 'bg-ucsc-gold text-slate-900 shadow-lg ring-2 ring-ucsc-gold/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-700/70 active:scale-95'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            <span className="text-lg leading-none flex-shrink-0">{icon}</span>
            <span className="leading-tight whitespace-nowrap">{label}</span>
          </button>
        );
      })}
    </div>
  );
}

