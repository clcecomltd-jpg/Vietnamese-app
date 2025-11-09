// Types for network traffic monitoring

export interface PacketData {
  id: string;
  timestamp: number;
  source: string;
  destination: string;
  protocol: string;
  length: number;
  info: string;
  srcPort?: number;
  dstPort?: number;
  flags?: string;
  ttl?: number;
  payload?: string;
}

export interface NetworkStats {
  totalPackets: number;
  totalBytes: number;
  packetsPerSecond: number;
  bytesPerSecond: number;
  protocolDistribution: Record<string, number>;
  topSources: Array<{ ip: string; packets: number; bytes: number }>;
  topDestinations: Array<{ ip: string; packets: number; bytes: number }>;
  connectionsByProtocol: Record<string, number>;
}

export interface CaptureStatus {
  isCapturing: boolean;
  interface: string;
  startTime?: number;
  packetCount: number;
  filter?: string;
}

export interface CaptureConfig {
  interface?: string;
  filter?: string;
  maxPackets?: number;
  promiscuous?: boolean;
}

export interface NetworkInterface {
  name: string;
  description: string;
  addresses: string[];
}
