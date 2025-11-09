# Network Traffic Monitor

A comprehensive real-time network traffic monitoring application built with Next.js and Wireshark/tshark integration.

## Features

### Real-Time Packet Capture
- Live capture of network packets using tshark (Wireshark's CLI)
- Support for all network interfaces
- Berkeley Packet Filter (BPF) support for targeted captures
- Real-time packet streaming via Server-Sent Events (SSE)

### User-Friendly Dashboard
The dashboard provides a complete view of network traffic with:

1. **Control Panel**
   - Select network interface (any, eth0, wlan0, etc.)
   - Apply BPF capture filters
   - Start/Stop capture controls
   - Real-time capture status indicator

2. **Statistics Overview**
   - Total packets captured
   - Total data volume
   - Current packet rate (packets/second)
   - Current bandwidth (bytes/second)

3. **Visualizations**
   - **Bandwidth History**: Real-time line chart showing bandwidth over time
   - **Protocol Distribution**: Pie chart of packet distribution by protocol
   - **Top Sources**: List of top packet source IP addresses
   - **Top Destinations**: List of top packet destination IP addresses

4. **Packet List**
   - Detailed table of captured packets
   - Displays: timestamp, source, destination, protocol, length, info
   - Color-coded protocol badges
   - Search functionality across all packet fields
   - Filter by protocol type
   - Shows up to 1000 most recent packets

### Traffic Analysis
- Protocol distribution statistics
- Connection counting by protocol
- Top talkers (sources and destinations)
- Bandwidth and packet rate calculations
- Support for TCP, UDP, HTTP, HTTPS, and more protocols

## Requirements

### System Requirements
1. **Wireshark/tshark** must be installed:
   ```bash
   # Ubuntu/Debian
   sudo apt-get install tshark

   # macOS
   brew install wireshark

   # Verify installation
   tshark --version
   ```

2. **Permissions**:
   - Root/Administrator privileges required for packet capture
   - On Linux, you can allow non-root capture:
     ```bash
     sudo setcap cap_net_raw,cap_net_admin=eip /usr/bin/tshark
     ```

### Application Dependencies
All dependencies are automatically installed:
- `ws` - WebSocket support
- `recharts` - Chart visualization
- `date-fns` - Date formatting

## Usage

### Starting the Application
```bash
npm run dev
```

### Accessing the Network Monitor
Navigate to: `http://localhost:3000/network-monitor`

### Capturing Traffic

1. **Select Interface**
   - Choose "Any Interface" to capture from all interfaces
   - Or select a specific interface (eth0, wlan0, etc.)

2. **Apply Filters (Optional)**
   - Use BPF syntax for targeted captures
   - Examples:
     - `tcp port 80` - HTTP traffic
     - `host 192.168.1.1` - Specific host
     - `tcp and port 443` - HTTPS traffic
     - `udp` - All UDP traffic
     - `net 192.168.1.0/24` - Specific network

3. **Start Capture**
   - Click "Start Capture" button
   - Packets will stream in real-time
   - Statistics update every second

4. **Search and Filter**
   - Use search box to find specific packets
   - Filter by protocol using dropdown
   - Search works across all packet fields

5. **Stop Capture**
   - Click "Stop Capture" when done
   - View captured data for analysis

## Architecture

### Backend Components

#### Packet Capture Service (`src/lib/packet-capture.ts`)
- Manages tshark subprocess
- Parses JSON packet data from tshark
- Emits packet events for real-time streaming
- Handles interface enumeration

#### Network Statistics (`src/lib/network-stats.ts`)
- Calculates real-time network statistics
- Tracks protocol distribution
- Identifies top sources and destinations
- Computes bandwidth and packet rates

#### API Routes
- `/api/network/interfaces` - List available network interfaces
- `/api/network/capture/start` - Start packet capture
- `/api/network/capture/stop` - Stop packet capture
- `/api/network/capture/status` - Get capture status
- `/api/network/stream` - SSE endpoint for real-time packets

### Frontend Components

#### Dashboard (`src/app/network-monitor/page.tsx`)
- React component with real-time updates
- Integrates with SSE for packet streaming
- Responsive charts using Recharts
- Advanced filtering and search

## Packet Data Structure

```typescript
interface PacketData {
  id: string;              // Unique packet identifier
  timestamp: number;       // Capture timestamp (ms)
  source: string;          // Source IP address
  destination: string;     // Destination IP address
  protocol: string;        // Protocol (TCP, UDP, HTTP, etc.)
  length: number;          // Packet length in bytes
  info: string;            // Packet information
  srcPort?: number;        // Source port (if applicable)
  dstPort?: number;        // Destination port (if applicable)
  flags?: string;          // TCP flags (if TCP)
  ttl?: number;            // Time to live
}
```

## Performance Considerations

1. **Memory Management**
   - Statistics calculator keeps last 10,000 packets in memory
   - UI displays last 1,000 packets
   - Older packets are automatically discarded

2. **Update Frequency**
   - Statistics update every 1 second
   - Bandwidth history maintains last 20 data points
   - Real-time packet streaming via SSE

3. **Browser Performance**
   - Large captures may impact browser performance
   - Use BPF filters to capture only relevant traffic
   - Consider stopping capture during intensive analysis

## Security Considerations

1. **Privileges**
   - Packet capture requires elevated privileges
   - Only run on trusted networks
   - Be aware of privacy implications

2. **Data Sensitivity**
   - Captured packets may contain sensitive information
   - Do not capture on production networks without authorization
   - Comply with organizational security policies

3. **Network Impact**
   - Promiscuous mode captures all network traffic
   - May impact network performance
   - Use responsibly

## Troubleshooting

### tshark not found
```
Error: tshark is not installed or not accessible
```
**Solution**: Install Wireshark/tshark as described in Requirements

### Permission denied
```
Error: You don't have permission to capture on that device
```
**Solution**: Run with sudo or set capabilities (see Requirements)

### No packets captured
**Possible causes**:
- Wrong interface selected
- Restrictive BPF filter
- No network activity
- Firewall blocking capture

**Solution**: Try "Any Interface" with no filter first

### Browser disconnects
**Possible causes**:
- SSE connection timeout
- Network issues
- Server restart

**Solution**: Refresh page and restart capture

## BPF Filter Examples

### Common Filters
```
# HTTP traffic
tcp port 80

# HTTPS traffic
tcp port 443

# DNS queries
udp port 53

# Specific host
host 192.168.1.1

# Specific network
net 192.168.0.0/16

# TCP only
tcp

# UDP only
udp

# Exclude host
not host 192.168.1.1

# Multiple conditions
tcp and (port 80 or port 443)

# Source filter
src host 192.168.1.100

# Destination filter
dst host 192.168.1.1
```

## API Reference

### Start Capture
```
POST /api/network/capture/start
Content-Type: application/json

{
  "interface": "any",
  "filter": "tcp port 80",
  "promiscuous": true
}
```

### Stop Capture
```
POST /api/network/capture/stop
```

### Get Status
```
GET /api/network/capture/status
```

### Stream Packets (SSE)
```
GET /api/network/stream
```

## Future Enhancements

Potential features for future development:
- Packet payload inspection
- Export to PCAP format
- Historical capture playback
- Deep packet inspection
- Geolocation of IP addresses
- Network topology mapping
- Alerts and notifications
- Custom protocol parsers
- Flow analysis
- Integration with threat intelligence

## License

Part of the Vietnamese Learning App project.
