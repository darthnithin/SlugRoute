export type TransportMode = 'WALK' | 'BUS' | 'BIKE' | 'TRAM' | 'CAR' | 'BICYCLE_RENT';

// User-selectable travel modes
export type TravelMode = 'WALK' | 'BICYCLE' | 'CAR' | 'BICYCLE_RENT';

export interface RouteLeg {
  mode: TransportMode;
  startTime: string;
  endTime: string;
  // Bike rental station info (for BICYCLE_RENT mode)
  fromStation?: string;
  toStation?: string;
  bikesAvailable?: number;
  spacesAvailable?: number;
}

export interface RouteGeometry {
  type: 'LineString';
  coordinates: [number, number][];
}

export interface RouteData {
  durationSeconds: number;
  legs: RouteLeg[];
  geometry: RouteGeometry;
}

export interface Location {
  name: string;
  coordinates: [number, number]; // [lng, lat]
}

