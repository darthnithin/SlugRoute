export type TransportMode = 'WALK' | 'BUS' | 'BIKE' | 'TRAM' | 'CAR';

// User-selectable travel modes
export type TravelMode = 'WALK' | 'BICYCLE' | 'CAR';

export interface RouteLeg {
  mode: TransportMode;
  startTime: string;
  endTime: string;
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

