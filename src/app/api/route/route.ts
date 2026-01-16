import { NextRequest, NextResponse } from 'next/server';
import { planRoute, checkOTPHealth } from '@/lib/otp';
import { TravelMode } from '@/types/route';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const { fromLat, fromLon, toLat, toLon, mode = 'WALK' } = body;

    // Validate required parameters
    if (
      typeof fromLat !== 'number' ||
      typeof fromLon !== 'number' ||
      typeof toLat !== 'number' ||
      typeof toLon !== 'number'
    ) {
      return NextResponse.json(
        { error: 'Missing or invalid coordinates. Required: fromLat, fromLon, toLat, toLon' },
        { status: 400 }
      );
    }

    // Validate mode
    const validModes = ['WALK', 'BICYCLE', 'CAR', 'BICYCLE_RENT', 'TRANSIT'];
    if (!validModes.includes(mode)) {
      return NextResponse.json(
        { error: 'Invalid mode. Must be WALK, BICYCLE, CAR, BICYCLE_RENT, or TRANSIT' },
        { status: 400 }
      );
    }

    // Validate coordinate ranges
    if (
      fromLat < -90 || fromLat > 90 ||
      toLat < -90 || toLat > 90 ||
      fromLon < -180 || fromLon > 180 ||
      toLon < -180 || toLon > 180
    ) {
      return NextResponse.json(
        { error: 'Coordinates out of valid range' },
        { status: 400 }
      );
    }

    const routesResponse = await planRoute(fromLat, fromLon, toLat, toLon, mode as TravelMode);
    
    return NextResponse.json(routesResponse);
  } catch (error) {
    console.error('Route planning error:', error);
    
    const message = error instanceof Error ? error.message : 'Unknown error';
    
    // Check if OTP is available
    const otpAvailable = await checkOTPHealth();
    
    if (!otpAvailable) {
      return NextResponse.json(
        { 
          error: 'OTP server is not available',
          details: message,
        },
        { status: 503 }
      );
    }
    
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}

// Health check endpoint
export async function GET() {
  const otpAvailable = await checkOTPHealth();
  
  return NextResponse.json({
    status: otpAvailable ? 'ok' : 'degraded',
    otp: otpAvailable ? 'connected' : 'unavailable',
  });
}

