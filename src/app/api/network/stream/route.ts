// Server-Sent Events endpoint for real-time packet streaming
import { NextRequest } from 'next/server';
import { packetCaptureService } from '@/lib/packet-capture';
import { PacketData } from '@/lib/network-types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      // Send initial connection message
      const data = `data: ${JSON.stringify({ type: 'connected' })}\n\n`;
      controller.enqueue(encoder.encode(data));

      // Handle packet events
      const packetHandler = (packet: PacketData) => {
        try {
          const data = `data: ${JSON.stringify({ type: 'packet', packet })}\n\n`;
          controller.enqueue(encoder.encode(data));
        } catch (error) {
          console.error('Error sending packet:', error);
        }
      };

      // Handle error events
      const errorHandler = (error: Error) => {
        try {
          const data = `data: ${JSON.stringify({ type: 'error', error: error.message })}\n\n`;
          controller.enqueue(encoder.encode(data));
        } catch (err) {
          console.error('Error sending error:', err);
        }
      };

      // Handle stopped events
      const stoppedHandler = () => {
        try {
          const data = `data: ${JSON.stringify({ type: 'stopped' })}\n\n`;
          controller.enqueue(encoder.encode(data));
        } catch (error) {
          console.error('Error sending stopped event:', error);
        }
      };

      // Register event listeners
      packetCaptureService.on('packet', packetHandler);
      packetCaptureService.on('error', errorHandler);
      packetCaptureService.on('stopped', stoppedHandler);

      // Send keepalive every 30 seconds
      const keepaliveInterval = setInterval(() => {
        try {
          const data = `data: ${JSON.stringify({ type: 'keepalive' })}\n\n`;
          controller.enqueue(encoder.encode(data));
        } catch (error) {
          clearInterval(keepaliveInterval);
        }
      }, 30000);

      // Cleanup on close
      request.signal.addEventListener('abort', () => {
        packetCaptureService.off('packet', packetHandler);
        packetCaptureService.off('error', errorHandler);
        packetCaptureService.off('stopped', stoppedHandler);
        clearInterval(keepaliveInterval);
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
