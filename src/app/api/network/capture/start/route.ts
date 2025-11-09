// API route to start packet capture
import { NextRequest, NextResponse } from 'next/server';
import { packetCaptureService } from '@/lib/packet-capture';
import { CaptureConfig } from '@/lib/network-types';

export async function POST(request: NextRequest) {
  try {
    const config: CaptureConfig = await request.json();

    // Validate that tshark is available
    const isAvailable = await (packetCaptureService.constructor as any).checkTsharkAvailability();
    if (!isAvailable) {
      return NextResponse.json(
        { error: 'tshark/Wireshark is not installed or not accessible' },
        { status: 400 }
      );
    }

    // Check if already capturing
    const status = packetCaptureService.getStatus();
    if (status.isCapturing) {
      return NextResponse.json(
        { error: 'Capture already in progress' },
        { status: 400 }
      );
    }

    packetCaptureService.startCapture(config);

    return NextResponse.json({
      success: true,
      status: packetCaptureService.getStatus()
    });
  } catch (error: any) {
    console.error('Error starting capture:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to start capture' },
      { status: 500 }
    );
  }
}
