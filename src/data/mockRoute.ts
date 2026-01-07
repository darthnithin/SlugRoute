import { RouteData, Location } from '@/types/route';

// UCSC Main Entrance (Bay St & High St area)
export const origin: Location = {
  name: 'UCSC Main Entrance',
  coordinates: [-122.0583, 36.9916],
};

// Science Hill (near Physical Sciences building)
export const destination: Location = {
  name: 'Science Hill',
  coordinates: [-122.0615, 36.9997],
};

// Mock route data simulating a trip from Main Entrance to Science Hill
export const mockRoute: RouteData = {
  durationSeconds: 900, // 15 minutes
  legs: [
    {
      mode: 'WALK',
      startTime: '10:00 AM',
      endTime: '10:03 AM',
    },
    {
      mode: 'BUS',
      startTime: '10:03 AM',
      endTime: '10:12 AM',
    },
    {
      mode: 'WALK',
      startTime: '10:12 AM',
      endTime: '10:15 AM',
    },
  ],
  geometry: {
    type: 'LineString',
    coordinates: [
      // Start at Main Entrance
      [-122.0583, 36.9916],
      // Walk to bus stop
      [-122.0590, 36.9920],
      [-122.0595, 36.9925],
      // Bus route along campus roads
      [-122.0598, 36.9932],
      [-122.0602, 36.9945],
      [-122.0608, 36.9958],
      [-122.0610, 36.9970],
      [-122.0612, 36.9982],
      // Near Science Hill
      [-122.0614, 36.9990],
      // Final walk to destination
      [-122.0615, 36.9997],
    ],
  },
};

// Helper to format duration
export function formatDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m`;
}

