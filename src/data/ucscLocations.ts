import { Location } from '@/types/route';

export type LocationCategory = 
  | 'colleges'
  | 'libraries'
  | 'dining'
  | 'academic'
  | 'services'
  | 'transit';

export interface UCLocation extends Location {
  id: string;
  category: LocationCategory;
}

export const categoryLabels: Record<LocationCategory, string> = {
  colleges: 'Colleges',
  libraries: 'Libraries',
  dining: 'Dining',
  academic: 'Academic Buildings',
  services: 'Services & Parking',
  transit: 'Transit Stops',
};

export const ucscLocations: UCLocation[] = [
  // Colleges
  {
    id: 'cowell',
    name: 'Cowell College',
    category: 'colleges',
    coordinates: [-122.0545, 36.9973],
  },
  {
    id: 'stevenson',
    name: 'Stevenson College',
    category: 'colleges',
    coordinates: [-122.0519, 36.9968],
  },
  {
    id: 'crown',
    name: 'Crown College',
    category: 'colleges',
    coordinates: [-122.0547, 37.0003],
  },
  {
    id: 'merrill',
    name: 'Merrill College',
    category: 'colleges',
    coordinates: [-122.0533, 37.0002],
  },
  {
    id: 'porter',
    name: 'Porter College',
    category: 'colleges',
    coordinates: [-122.0652, 36.9943],
  },
  {
    id: 'kresge',
    name: 'Kresge College',
    category: 'colleges',
    coordinates: [-122.0635, 36.9992],
  },
  {
    id: 'oakes',
    name: 'Oakes College',
    category: 'colleges',
    coordinates: [-122.0634, 36.9912],
  },
  {
    id: 'rachel-carson',
    name: 'Rachel Carson College',
    category: 'colleges',
    coordinates: [-122.0645, 36.9915],
  },
  {
    id: 'college-nine',
    name: 'College Nine',
    category: 'colleges',
    coordinates: [-122.0574, 37.0012],
  },
  {
    id: 'college-ten',
    name: 'College Ten',
    category: 'colleges',
    coordinates: [-122.0586, 37.0007],
  },

  // Libraries
  {
    id: 'mchenry',
    name: 'McHenry Library',
    category: 'libraries',
    coordinates: [-122.0592, 36.9960],
  },
  {
    id: 'science-library',
    name: 'Science & Engineering Library',
    category: 'libraries',
    coordinates: [-122.0615, 36.9997],
  },

  // Dining
  {
    id: 'crown-merrill-dining',
    name: 'Crown/Merrill Dining Hall',
    category: 'dining',
    coordinates: [-122.0541, 37.0000],
  },
  {
    id: 'cowell-stevenson-dining',
    name: 'Cowell/Stevenson Dining Hall',
    category: 'dining',
    coordinates: [-122.0518, 36.9973],
  },
  {
    id: 'porter-kresge-dining',
    name: 'Porter/Kresge Dining Hall',
    category: 'dining',
    coordinates: [-122.0658, 36.9948],
  },
  {
    id: 'nine-ten-dining',
    name: 'Colleges 9 & 10 Dining Hall',
    category: 'dining',
    coordinates: [-122.0580, 37.0015],
  },
  {
    id: 'oakes-dining',
    name: 'Oakes Café',
    category: 'dining',
    coordinates: [-122.0631, 36.9907],
  },

  // Academic Buildings
  {
    id: 'science-hill',
    name: 'Science Hill',
    category: 'academic',
    coordinates: [-122.0615, 36.9997],
  },
  {
    id: 'baskin-engineering',
    name: 'Baskin Engineering',
    category: 'academic',
    coordinates: [-122.0638, 36.9999],
  },
  {
    id: 'earth-marine',
    name: 'Earth & Marine Sciences',
    category: 'academic',
    coordinates: [-122.0622, 36.9985],
  },
  {
    id: 'humanities',
    name: 'Humanities Building',
    category: 'academic',
    coordinates: [-122.0577, 36.9948],
  },
  {
    id: 'social-sciences',
    name: 'Social Sciences 1',
    category: 'academic',
    coordinates: [-122.0562, 36.9958],
  },
  {
    id: 'media-theater',
    name: 'Theater Arts Center',
    category: 'academic',
    coordinates: [-122.0620, 36.9937],
  },

  // Services & Parking
  {
    id: 'bay-tree',
    name: 'Bay Tree Bookstore',
    category: 'services',
    coordinates: [-122.0583, 36.9977],
  },
  {
    id: 'student-health',
    name: 'Student Health Center',
    category: 'services',
    coordinates: [-122.0564, 36.9992],
  },
  {
    id: 'east-remote',
    name: 'East Remote Parking',
    category: 'services',
    coordinates: [-122.0520, 36.9915],
  },
  {
    id: 'west-remote',
    name: 'West Remote Parking',
    category: 'services',
    coordinates: [-122.0670, 36.9905],
  },

  // Transit Stops
  {
    id: 'main-entrance',
    name: 'UCSC Main Entrance',
    category: 'transit',
    coordinates: [-122.0583, 36.9916],
  },
  {
    id: 'quarry-plaza',
    name: 'Quarry Plaza',
    category: 'transit',
    coordinates: [-122.0557, 36.9978],
  },
];

// Helper to get locations grouped by category
export function getLocationsByCategory(): Record<LocationCategory, UCLocation[]> {
  const grouped: Record<LocationCategory, UCLocation[]> = {
    colleges: [],
    libraries: [],
    dining: [],
    academic: [],
    services: [],
    transit: [],
  };

  for (const location of ucscLocations) {
    grouped[location.category].push(location);
  }

  return grouped;
}

// Helper to find a location by ID
export function findLocationById(id: string): UCLocation | undefined {
  return ucscLocations.find((loc) => loc.id === id);
}

// Default locations for initial state
export const defaultOrigin = findLocationById('main-entrance')!;
export const defaultDestination = findLocationById('science-hill')!;

