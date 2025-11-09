// API route to get available network interfaces
import { NextRequest, NextResponse } from 'next/server';
import { packetCaptureService } from '@/lib/packet-capture';

export async function GET(request: NextRequest) {
  try {
    const interfaces = await packetCaptureService.getInterfaces();
    return NextResponse.json({ interfaces });
  } catch (error) {
    console.error('Error getting interfaces:', error);
    return NextResponse.json(
      { error: 'Failed to get network interfaces' },
      { status: 500 }
    );
  }
}
