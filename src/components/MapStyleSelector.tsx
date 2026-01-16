'use client';

export type MapStyle = {
  id: string;
  name: string;
  url: string;
  icon: string;
};

export const mapStyles: MapStyle[] = [
  { id: 'standard', name: 'Standard', url: 'mapbox://styles/mapbox/standard', icon: '✨' },
  { id: 'streets', name: 'Streets', url: 'mapbox://styles/mapbox/streets-v12', icon: '🗺️' },
  { id: 'satellite', name: 'Satellite', url: 'mapbox://styles/mapbox/satellite-streets-v12', icon: '🛰️' },
  { id: 'outdoors', name: 'Outdoors', url: 'mapbox://styles/mapbox/outdoors-v12', icon: '🏕️' },
  { id: 'light', name: 'Light', url: 'mapbox://styles/mapbox/light-v11', icon: '☀️' },
  { id: 'dark', name: 'Dark', url: 'mapbox://styles/mapbox/dark-v11', icon: '🌙' },
];

interface MapStyleSelectorProps {
  currentStyle: string;
  onStyleChange: (style: MapStyle) => void;
  sidebarOpen: boolean;
}

export default function MapStyleSelector({ currentStyle, onStyleChange, sidebarOpen }: MapStyleSelectorProps) {
  return (
    <div className={`absolute top-4 z-20 flex gap-1 bg-white/90 backdrop-blur-sm rounded-lg p-1 shadow-lg transition-all duration-300 ${sidebarOpen ? 'right-4' : 'right-4'}`}>
      {mapStyles.map((style) => (
        <button
          key={style.id}
          onClick={() => onStyleChange(style)}
          title={style.name}
          className={`
            w-9 h-9 rounded-md flex items-center justify-center text-lg
            transition-all duration-200
            ${currentStyle === style.id
              ? 'bg-ucsc-gold text-slate-900 shadow-md scale-105'
              : 'hover:bg-slate-200 text-slate-600'
            }
          `}
        >
          {style.icon}
        </button>
      ))}
    </div>
  );
}

