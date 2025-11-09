// API route to get capture status
import { NextRequest, NextResponse } from 'next/server';
import { packetCaptureService } from '@/lib/packet-capture';

export async function GET(request: NextRequest) {
  try {
    const status = packetCaptureService.getStatus();
    return NextResponse.json({ status });
  } catch (error: any) {
    console.error('Error getting status:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to get status' },
      { status: 500 }
    );
  }
}
