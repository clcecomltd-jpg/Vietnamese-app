// API route to stop packet capture
import { NextRequest, NextResponse } from 'next/server';
import { packetCaptureService } from '@/lib/packet-capture';

export async function POST(request: NextRequest) {
  try {
    packetCaptureService.stopCapture();

    return NextResponse.json({
      success: true,
      status: packetCaptureService.getStatus()
    });
  } catch (error: any) {
    console.error('Error stopping capture:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to stop capture' },
      { status: 500 }
    );
  }
}
