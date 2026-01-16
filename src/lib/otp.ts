import { RouteData, RouteLeg, RoutesResponse, TransportMode, TravelMode } from '@/types/route';

const OTP_URL = process.env.OTP_URL || 'http://localhost:8080/otp/gtfs/v1';

// GraphQL query for route planning - mode is passed as variable
const PLAN_QUERY = `
  query PlanRoute($fromLat: Float!, $fromLon: Float!, $toLat: Float!, $toLon: Float!, $mode: Mode!) {
    plan(
      from: { lat: $fromLat, lon: $fromLon }
      to: { lat: $toLat, lon: $toLon }
      transportModes: [{ mode: $mode }]
      numItineraries: 3
    ) {
      itineraries {
        duration
        legs {
          mode
          startTime
          endTime
          distance
          legGeometry {
            points
          }
        }
      }
    }
  }
`;

// GraphQL query for transit routing (includes walking to/from stops)
const PLAN_TRANSIT_QUERY = `
  query PlanTransitRoute($fromLat: Float!, $fromLon: Float!, $toLat: Float!, $toLon: Float!) {
    plan(
      from: { lat: $fromLat, lon: $fromLon }
      to: { lat: $toLat, lon: $toLon }
      transportModes: [
        { mode: WALK },
        { mode: TRANSIT }
      ]
      numItineraries: 3
    ) {
      itineraries {
        duration
        legs {
          mode
          startTime
          endTime
          distance
          from {
            name
            stop {
              name
              gtfsId
            }
          }
          to {
            name
            stop {
              name
              gtfsId
            }
          }
          route {
            shortName
            longName
            color
            agency {
              name
            }
          }
          headsign
          legGeometry {
            points
          }
        }
      }
    }
  }
`;

// GraphQL query for bike rental routing (includes walking to/from bike stations)
const PLAN_BIKE_RENTAL_QUERY = `
  query PlanBikeRentalRoute($fromLat: Float!, $fromLon: Float!, $toLat: Float!, $toLon: Float!) {
    plan(
      from: { lat: $fromLat, lon: $fromLon }
      to: { lat: $toLat, lon: $toLon }
      transportModes: [
        { mode: WALK },
        { mode: BICYCLE, qualifier: RENT }
      ]
      numItineraries: 3
    ) {
      itineraries {
        duration
        legs {
          mode
          rentedBike
          startTime
          endTime
          distance
          from {
            name
            vehicleRentalStation {
              stationId
              name
              availableVehicles {
                total
              }
              availableSpaces {
                total
              }
            }
          }
          to {
            name
            vehicleRentalStation {
              stationId
              name
              availableVehicles {
                total
              }
              availableSpaces {
                total
              }
            }
          }
          legGeometry {
            points
          }
        }
      }
    }
  }
`;

interface VehicleRentalStation {
  stationId: string;
  name: string;
  availableVehicles: {
    total: number;
  };
  availableSpaces: {
    total: number;
  };
}

interface OTPStop {
  name: string;
  gtfsId: string;
}

interface OTPRoute {
  shortName?: string;
  longName?: string;
  color?: string;
  agency?: {
    name: string;
  };
}

interface OTPPlace {
  name: string;
  vehicleRentalStation?: VehicleRentalStation;
  stop?: OTPStop;
}

interface OTPLeg {
  mode: string;
  rentedBike?: boolean;
  startTime: string;
  endTime: string;
  distance: number;
  from?: OTPPlace;
  to?: OTPPlace;
  route?: OTPRoute;
  headsign?: string;
  legGeometry?: {
    points: string;
  };
}

interface OTPItinerary {
  duration: number;
  legs: OTPLeg[];
}

interface OTPPlanResponse {
  data: {
    plan: {
      itineraries: OTPItinerary[];
    };
  };
  errors?: Array<{ message: string }>;
}

/**
 * Decode Google Polyline encoded string to coordinates
 * OTP uses this format for leg geometries
 */
function decodePolyline(encoded: string): [number, number][] {
  const coordinates: [number, number][] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    let shift = 0;
    let result = 0;
    let byte: number;

    // Decode latitude
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    const dlat = result & 1 ? ~(result >> 1) : result >> 1;
    lat += dlat;

    // Decode longitude
    shift = 0;
    result = 0;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    const dlng = result & 1 ? ~(result >> 1) : result >> 1;
    lng += dlng;

    // OTP returns lat/lng, but GeoJSON needs lng/lat
    coordinates.push([lng / 1e5, lat / 1e5]);
  }

  return coordinates;
}

/**
 * Format Unix timestamp to readable time string
 */
function formatTime(timestamp: string): string {
  const date = new Date(parseInt(timestamp));
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Map OTP mode to our TransportMode type
 * @param otpMode - The mode string from OTP
 * @param rentedBike - Whether this leg uses a rented bike
 */
function mapMode(otpMode: string, rentedBike?: boolean): TransportMode {
  // If it's a bicycle leg with a rented bike, mark it as BICYCLE_RENT
  if (otpMode === 'BICYCLE' && rentedBike) {
    return 'BICYCLE_RENT';
  }
  
  const modeMap: Record<string, TransportMode> = {
    WALK: 'WALK',
    CAR: 'CAR',
    BUS: 'BUS',
    TRAM: 'TRAM',
    RAIL: 'RAIL',
    SUBWAY: 'RAIL',
    FERRY: 'FERRY',
    BICYCLE: 'BIKE',
    BIKE: 'BIKE',
  };
  return modeMap[otpMode] || 'WALK';
}

// Note: OTP uses BICYCLE, but we accept both BICYCLE and BIKE in the API

/**
 * Convert an OTP itinerary to RouteData
 */
function itineraryToRouteData(itinerary: OTPItinerary): RouteData {
  // Combine all leg geometries into one LineString
  const allCoordinates: [number, number][] = [];
  for (const leg of itinerary.legs) {
    // Skip legs without geometry (some walking legs may not have geometry)
    if (!leg.legGeometry || !leg.legGeometry.points) {
      continue;
    }
    
    const legCoords = decodePolyline(leg.legGeometry.points);
    // Avoid duplicate points at leg boundaries
    if (allCoordinates.length > 0 && legCoords.length > 0) {
      const lastPoint = allCoordinates[allCoordinates.length - 1];
      const firstPoint = legCoords[0];
      if (lastPoint[0] === firstPoint[0] && lastPoint[1] === firstPoint[1]) {
        legCoords.shift();
      }
    }
    allCoordinates.push(...legCoords);
  }

  // Convert OTP legs to our format
  const legs: RouteLeg[] = itinerary.legs.map((leg, legIndex) => {
    const baseLeg: RouteLeg = {
      mode: mapMode(leg.mode, leg.rentedBike),
      startTime: formatTime(leg.startTime),
      endTime: formatTime(leg.endTime),
    };
    
    // Add geometry for this leg if available
    if (leg.legGeometry && leg.legGeometry.points) {
      const legCoords = decodePolyline(leg.legGeometry.points);
      baseLeg.geometry = {
        type: 'LineString',
        coordinates: legCoords,
      };
    }
    
    // Add bike rental station info if available
    if (leg.rentedBike && leg.from?.vehicleRentalStation) {
      baseLeg.fromStation = leg.from.vehicleRentalStation.name;
      baseLeg.bikesAvailable = leg.from.vehicleRentalStation.availableVehicles.total;
    }
    if (leg.rentedBike && leg.to?.vehicleRentalStation) {
      baseLeg.toStation = leg.to.vehicleRentalStation.name;
      baseLeg.spacesAvailable = leg.to.vehicleRentalStation.availableSpaces.total;
    }
    
    // Add transit route info if available
    if (leg.route) {
      baseLeg.routeShortName = leg.route.shortName;
      baseLeg.routeLongName = leg.route.longName;
      if (leg.route.color) {
        baseLeg.routeColor = `#${leg.route.color}`;
      }
      baseLeg.agencyName = leg.route.agency?.name;
    }
    if (leg.headsign) {
      baseLeg.headsign = leg.headsign;
    }
    if (leg.from?.stop) {
      baseLeg.fromStopName = leg.from.stop.name;
    }
    if (leg.to?.stop) {
      baseLeg.toStopName = leg.to.stop.name;
    }
    
    return baseLeg;
  });

  return {
    durationSeconds: itinerary.duration,
    legs,
    geometry: {
      type: 'LineString',
      coordinates: allCoordinates,
    },
  };
}

/**
 * Query OTP for routes between two points
 * Returns up to 3 route options
 */
export async function planRoute(
  fromLat: number,
  fromLon: number,
  toLat: number,
  toLon: number,
  mode: TravelMode = 'WALK'
): Promise<RoutesResponse> {
  // Select appropriate query based on mode
  const isBikeRental = mode === 'BICYCLE_RENT';
  const isTransit = mode === 'TRANSIT';
  
  let query: string;
  let variables: Record<string, unknown>;
  
  if (isBikeRental) {
    query = PLAN_BIKE_RENTAL_QUERY;
    variables = { fromLat, fromLon, toLat, toLon };
  } else if (isTransit) {
    query = PLAN_TRANSIT_QUERY;
    variables = { fromLat, fromLon, toLat, toLon };
  } else {
    query = PLAN_QUERY;
    variables = { fromLat, fromLon, toLat, toLon, mode };
  }

  const response = await fetch(OTP_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new Error(`OTP request failed: ${response.status} ${response.statusText}`);
  }

  const result: OTPPlanResponse = await response.json();

  if (result.errors && result.errors.length > 0) {
    throw new Error(`OTP error: ${result.errors[0].message}`);
  }

  const itineraries = result.data?.plan?.itineraries;
  if (!itineraries || itineraries.length === 0) {
    throw new Error('No route found between these locations');
  }

  // Convert all itineraries (up to 3) to RouteData
  const routes = itineraries.slice(0, 3).map(itineraryToRouteData);

  return { routes };
}

/**
 * Check if OTP server is available
 */
export async function checkOTPHealth(): Promise<boolean> {
  try {
    const healthUrl = process.env.OTP_HEALTH_URL || 'http://localhost:8080/otp/actuators/health';
    const response = await fetch(healthUrl, { 
      method: 'GET',
      signal: AbortSignal.timeout(3000),
    });
    return response.ok;
  } catch {
    return false;
  }
}
