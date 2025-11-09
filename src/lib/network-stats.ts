// Network statistics calculator
import { PacketData, NetworkStats } from './network-types';

export class NetworkStatsCalculator {
  private packets: PacketData[] = [];
  private startTime: number = Date.now();
  private lastStatsTime: number = Date.now();
  private lastPacketCount: number = 0;
  private lastByteCount: number = 0;

  addPacket(packet: PacketData): void {
    this.packets.push(packet);

    // Keep only last 10000 packets in memory
    if (this.packets.length > 10000) {
      this.packets.shift();
    }
  }

  clear(): void {
    this.packets = [];
    this.startTime = Date.now();
    this.lastStatsTime = Date.now();
    this.lastPacketCount = 0;
    this.lastByteCount = 0;
  }

  getStats(): NetworkStats {
    const now = Date.now();
    const totalPackets = this.packets.length;
    const totalBytes = this.packets.reduce((sum, p) => sum + p.length, 0);

    // Calculate per-second rates
    const timeDelta = (now - this.lastStatsTime) / 1000;
    const packetDelta = totalPackets - this.lastPacketCount;
    const byteDelta = totalBytes - this.lastByteCount;

    const packetsPerSecond = timeDelta > 0 ? packetDelta / timeDelta : 0;
    const bytesPerSecond = timeDelta > 0 ? byteDelta / timeDelta : 0;

    // Update last values
    this.lastStatsTime = now;
    this.lastPacketCount = totalPackets;
    this.lastByteCount = totalBytes;

    // Calculate protocol distribution
    const protocolDistribution: Record<string, number> = {};
    for (const packet of this.packets) {
      protocolDistribution[packet.protocol] = (protocolDistribution[packet.protocol] || 0) + 1;
    }

    // Calculate top sources
    const sourceStats = new Map<string, { packets: number; bytes: number }>();
    for (const packet of this.packets) {
      if (packet.source !== 'N/A') {
        const stats = sourceStats.get(packet.source) || { packets: 0, bytes: 0 };
        stats.packets++;
        stats.bytes += packet.length;
        sourceStats.set(packet.source, stats);
      }
    }

    const topSources = Array.from(sourceStats.entries())
      .map(([ip, stats]) => ({ ip, ...stats }))
      .sort((a, b) => b.packets - a.packets)
      .slice(0, 10);

    // Calculate top destinations
    const destStats = new Map<string, { packets: number; bytes: number }>();
    for (const packet of this.packets) {
      if (packet.destination !== 'N/A') {
        const stats = destStats.get(packet.destination) || { packets: 0, bytes: 0 };
        stats.packets++;
        stats.bytes += packet.length;
        destStats.set(packet.destination, stats);
      }
    }

    const topDestinations = Array.from(destStats.entries())
      .map(([ip, stats]) => ({ ip, ...stats }))
      .sort((a, b) => b.packets - a.packets)
      .slice(0, 10);

    // Count connections by protocol
    const connectionsByProtocol: Record<string, number> = {};
    const connections = new Set<string>();

    for (const packet of this.packets) {
      if (packet.source !== 'N/A' && packet.destination !== 'N/A') {
        const connKey = `${packet.source}:${packet.srcPort || 0}-${packet.destination}:${packet.dstPort || 0}`;
        if (!connections.has(connKey)) {
          connections.add(connKey);
          connectionsByProtocol[packet.protocol] = (connectionsByProtocol[packet.protocol] || 0) + 1;
        }
      }
    }

    return {
      totalPackets,
      totalBytes,
      packetsPerSecond: Math.round(packetsPerSecond),
      bytesPerSecond: Math.round(bytesPerSecond),
      protocolDistribution,
      topSources,
      topDestinations,
      connectionsByProtocol
    };
  }

  getPackets(): PacketData[] {
    return [...this.packets];
  }
}

// Format bytes to human-readable string
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';

  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Format packets per second
export function formatPacketsPerSecond(pps: number): string {
  if (pps < 1000) return `${pps} pkt/s`;
  if (pps < 1000000) return `${(pps / 1000).toFixed(2)}K pkt/s`;
  return `${(pps / 1000000).toFixed(2)}M pkt/s`;
}
