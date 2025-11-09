// Packet capture service using tshark
import { spawn, ChildProcess } from 'child_process';
import { EventEmitter } from 'events';
import { PacketData, CaptureStatus, CaptureConfig, NetworkInterface } from './network-types';

export class PacketCaptureService extends EventEmitter {
  private tsharkProcess: ChildProcess | null = null;
  private captureStatus: CaptureStatus = {
    isCapturing: false,
    interface: 'any',
    packetCount: 0
  };
  private packetBuffer: string = '';
  private packetIdCounter = 0;

  constructor() {
    super();
  }

  // Get available network interfaces
  async getInterfaces(): Promise<NetworkInterface[]> {
    return new Promise((resolve, reject) => {
      const tshark = spawn('tshark', ['-D']);
      let output = '';
      let errorOutput = '';

      tshark.stdout.on('data', (data) => {
        output += data.toString();
      });

      tshark.stderr.on('data', (data) => {
        errorOutput += data.toString();
      });

      tshark.on('close', (code) => {
        if (code !== 0) {
          reject(new Error(`tshark error: ${errorOutput}`));
          return;
        }

        const interfaces: NetworkInterface[] = [];
        const lines = output.trim().split('\n');

        for (const line of lines) {
          // Parse format: "1. eth0 (Ethernet)"
          const match = line.match(/^\d+\.\s+(\S+)\s+\(([^)]+)\)/);
          if (match) {
            interfaces.push({
              name: match[1],
              description: match[2],
              addresses: []
            });
          }
        }

        resolve(interfaces);
      });
    });
  }

  // Start packet capture
  startCapture(config: CaptureConfig = {}): void {
    if (this.tsharkProcess) {
      throw new Error('Capture already in progress');
    }

    const {
      interface: iface = 'any',
      filter = '',
      promiscuous = true
    } = config;

    // Build tshark arguments
    const args = [
      '-i', iface,
      '-T', 'json',
      '-e', 'frame.number',
      '-e', 'frame.time_epoch',
      '-e', 'ip.src',
      '-e', 'ip.dst',
      '-e', 'frame.protocols',
      '-e', 'frame.len',
      '-e', 'tcp.srcport',
      '-e', 'tcp.dstport',
      '-e', 'udp.srcport',
      '-e', 'udp.dstport',
      '-e', 'tcp.flags',
      '-e', 'ip.ttl',
      '-e', '_ws.col.Info',
      '-l' // Line buffered output
    ];

    if (!promiscuous) {
      args.push('-p');
    }

    if (filter) {
      args.push('-f', filter);
    }

    console.log('Starting tshark with args:', args);

    this.tsharkProcess = spawn('tshark', args);

    this.captureStatus = {
      isCapturing: true,
      interface: iface,
      startTime: Date.now(),
      packetCount: 0,
      filter
    };

    this.tsharkProcess.stdout?.on('data', (data) => {
      this.handlePacketData(data.toString());
    });

    this.tsharkProcess.stderr?.on('data', (data) => {
      const errorMsg = data.toString();
      console.error('tshark stderr:', errorMsg);
      this.emit('error', new Error(errorMsg));
    });

    this.tsharkProcess.on('close', (code) => {
      console.log('tshark process closed with code:', code);
      this.captureStatus.isCapturing = false;
      this.tsharkProcess = null;
      this.emit('stopped');
    });

    this.emit('started', this.captureStatus);
  }

  // Handle incoming packet data from tshark
  private handlePacketData(data: string): void {
    this.packetBuffer += data;

    // Try to parse complete JSON objects
    const lines = this.packetBuffer.split('\n');
    this.packetBuffer = lines.pop() || ''; // Keep incomplete line in buffer

    for (const line of lines) {
      if (!line.trim()) continue;

      try {
        const jsonData = JSON.parse(line);
        if (jsonData._source?.layers) {
          const packet = this.parsePacket(jsonData);
          if (packet) {
            this.captureStatus.packetCount++;
            this.emit('packet', packet);
          }
        }
      } catch (error) {
        // Incomplete JSON, might span multiple chunks
        this.packetBuffer = line + this.packetBuffer;
      }
    }
  }

  // Parse tshark JSON output into PacketData
  private parsePacket(jsonData: any): PacketData | null {
    try {
      const layers = jsonData._source.layers;

      const protocol = (layers['frame.protocols']?.[0] || 'Unknown')
        .split(':')
        .pop()
        ?.toUpperCase() || 'Unknown';

      const packet: PacketData = {
        id: `pkt_${this.packetIdCounter++}`,
        timestamp: parseFloat(layers['frame.time_epoch']?.[0] || Date.now() / 1000) * 1000,
        source: layers['ip.src']?.[0] || 'N/A',
        destination: layers['ip.dst']?.[0] || 'N/A',
        protocol,
        length: parseInt(layers['frame.len']?.[0] || '0', 10),
        info: layers['_ws.col.Info']?.[0] || '',
        srcPort: parseInt(layers['tcp.srcport']?.[0] || layers['udp.srcport']?.[0] || '0', 10) || undefined,
        dstPort: parseInt(layers['tcp.dstport']?.[0] || layers['udp.dstport']?.[0] || '0', 10) || undefined,
        flags: layers['tcp.flags']?.[0],
        ttl: parseInt(layers['ip.ttl']?.[0] || '0', 10) || undefined
      };

      return packet;
    } catch (error) {
      console.error('Error parsing packet:', error);
      return null;
    }
  }

  // Stop packet capture
  stopCapture(): void {
    if (!this.tsharkProcess) {
      return;
    }

    this.tsharkProcess.kill('SIGTERM');
    this.tsharkProcess = null;
    this.captureStatus.isCapturing = false;
    this.emit('stopped');
  }

  // Get current capture status
  getStatus(): CaptureStatus {
    return { ...this.captureStatus };
  }

  // Check if tshark is available
  static async checkTsharkAvailability(): Promise<boolean> {
    return new Promise((resolve) => {
      const tshark = spawn('tshark', ['--version']);

      tshark.on('close', (code) => {
        resolve(code === 0);
      });

      tshark.on('error', () => {
        resolve(false);
      });
    });
  }
}

// Singleton instance
export const packetCaptureService = new PacketCaptureService();
