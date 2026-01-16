export type TransportMode = 'WALK' | 'BUS' | 'BIKE' | 'TRAM' | 'CAR' | 'BICYCLE_RENT' | 'RAIL' | 'FERRY';

// User-selectable travel modes
export type TravelMode = 'WALK' | 'BICYCLE' | 'CAR' | 'BICYCLE_RENT' | 'TRANSIT';

export interface RouteLeg {
  mode: TransportMode;
  startTime: string;
  endTime: string;
  // Geometry for this leg (optional - may not exist for all legs)
  geometry?: RouteGeometry;
  // Bike rental station info (for BICYCLE_RENT mode)
  fromStation?: string;
  toStation?: string;
  bikesAvailable?: number;
  spacesAvailable?: number;
  // Transit info (for BUS, TRAM, RAIL modes)
  routeShortName?: string;
  routeLongName?: string;
  routeColor?: string;
  headsign?: string;
  agencyName?: string;
  fromStopName?: string;
  toStopName?: string;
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

export interface RoutesResponse {
  routes: RouteData[];
}

export interface Location {
  name: string;
  coordinates: [number, number]; // [lng, lat]
}

