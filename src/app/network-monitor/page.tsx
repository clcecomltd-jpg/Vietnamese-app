'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { PacketData, NetworkStats, CaptureStatus, NetworkInterface } from '@/lib/network-types';
import { NetworkStatsCalculator, formatBytes, formatPacketsPerSecond } from '@/lib/network-stats';
import { format } from 'date-fns';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

export default function NetworkMonitorPage() {
  const [isCapturing, setIsCapturing] = useState(false);
  const [packets, setPackets] = useState<PacketData[]>([]);
  const [stats, setStats] = useState<NetworkStats | null>(null);
  const [interfaces, setInterfaces] = useState<NetworkInterface[]>([]);
  const [selectedInterface, setSelectedInterface] = useState<string>('any');
  const [filter, setFilter] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [protocolFilter, setProtocolFilter] = useState<string>('all');
  const [error, setError] = useState<string>('');
  const [bandwidthHistory, setBandwidthHistory] = useState<Array<{ time: string; bandwidth: number }>>([]);

  const statsCalculator = useRef(new NetworkStatsCalculator());
  const eventSourceRef = useRef<EventSource | null>(null);

  // Load available interfaces on mount
  useEffect(() => {
    loadInterfaces();
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  // Update stats every second
  useEffect(() => {
    const interval = setInterval(() => {
      if (isCapturing) {
        const newStats = statsCalculator.current.getStats();
        setStats(newStats);

        // Update bandwidth history
        setBandwidthHistory(prev => {
          const newHistory = [
            ...prev,
            {
              time: format(new Date(), 'HH:mm:ss'),
              bandwidth: newStats.bytesPerSecond
            }
          ];
          return newHistory.slice(-20); // Keep last 20 data points
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isCapturing]);

  const loadInterfaces = async () => {
    try {
      const response = await fetch('/api/network/interfaces');
      const data = await response.json();
      if (data.interfaces) {
        setInterfaces(data.interfaces);
      }
    } catch (error) {
      console.error('Failed to load interfaces:', error);
      setError('Failed to load network interfaces');
    }
  };

  const startCapture = async () => {
    try {
      setError('');
      const response = await fetch('/api/network/capture/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interface: selectedInterface,
          filter: filter || undefined,
          promiscuous: true
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to start capture');
      }

      setIsCapturing(true);
      statsCalculator.current.clear();
      setPackets([]);
      setBandwidthHistory([]);

      // Connect to event stream
      const eventSource = new EventSource('/api/network/stream');
      eventSourceRef.current = eventSource;

      eventSource.onmessage = (event) => {
        const message = JSON.parse(event.data);

        if (message.type === 'packet') {
          const packet = message.packet;
          statsCalculator.current.addPacket(packet);
          setPackets(prev => [...prev.slice(-999), packet]); // Keep last 1000 packets in UI
        } else if (message.type === 'error') {
          setError(message.error);
        } else if (message.type === 'stopped') {
          setIsCapturing(false);
          eventSource.close();
        }
      };

      eventSource.onerror = () => {
        console.error('EventSource error');
        eventSource.close();
        setIsCapturing(false);
      };
    } catch (error: any) {
      setError(error.message);
      setIsCapturing(false);
    }
  };

  const stopCapture = async () => {
    try {
      await fetch('/api/network/capture/stop', { method: 'POST' });
      setIsCapturing(false);

      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
    } catch (error: any) {
      setError(error.message);
    }
  };

  // Filter packets based on search and protocol
  const filteredPackets = useMemo(() => {
    return packets.filter(packet => {
      const matchesSearch = searchTerm === '' ||
        packet.source.includes(searchTerm) ||
        packet.destination.includes(searchTerm) ||
        packet.info.toLowerCase().includes(searchTerm.toLowerCase()) ||
        packet.protocol.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesProtocol = protocolFilter === 'all' || packet.protocol === protocolFilter;

      return matchesSearch && matchesProtocol;
    });
  }, [packets, searchTerm, protocolFilter]);

  // Get unique protocols for filter
  const uniqueProtocols = useMemo(() => {
    const protocols = new Set(packets.map(p => p.protocol));
    return Array.from(protocols).sort();
  }, [packets]);

  // Prepare protocol distribution data for pie chart
  const protocolChartData = useMemo(() => {
    if (!stats) return [];
    return Object.entries(stats.protocolDistribution)
      .map(([protocol, count]) => ({ name: protocol, value: count }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8); // Top 8 protocols
  }, [stats]);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Network Traffic Monitor</h1>
          <p className="text-gray-600">Real-time network packet capture and analysis using Wireshark/tshark</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {/* Control Panel */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Control Panel</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Network Interface
              </label>
              <select
                value={selectedInterface}
                onChange={(e) => setSelectedInterface(e.target.value)}
                disabled={isCapturing}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              >
                <option value="any">Any Interface</option>
                {interfaces.map((iface) => (
                  <option key={iface.name} value={iface.name}>
                    {iface.name} - {iface.description}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Capture Filter (BPF)
              </label>
              <input
                type="text"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                disabled={isCapturing}
                placeholder="e.g., tcp port 80"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              />
            </div>

            <div className="flex items-end">
              {!isCapturing ? (
                <button
                  onClick={startCapture}
                  className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  Start Capture
                </button>
              ) : (
                <button
                  onClick={stopCapture}
                  className="w-full px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  Stop Capture
                </button>
              )}
            </div>
          </div>

          {isCapturing && (
            <div className="flex items-center text-green-600">
              <div className="animate-pulse mr-2 h-3 w-3 bg-green-600 rounded-full"></div>
              <span className="font-medium">Capturing...</span>
            </div>
          )}
        </div>

        {/* Statistics Overview */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">Total Packets</h3>
              <p className="text-3xl font-bold text-blue-600">{stats.totalPackets.toLocaleString()}</p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">Total Data</h3>
              <p className="text-3xl font-bold text-green-600">{formatBytes(stats.totalBytes)}</p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">Packet Rate</h3>
              <p className="text-3xl font-bold text-purple-600">{formatPacketsPerSecond(stats.packetsPerSecond)}</p>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">Bandwidth</h3>
              <p className="text-3xl font-bold text-orange-600">{formatBytes(stats.bytesPerSecond)}/s</p>
            </div>
          </div>
        )}

        {/* Charts */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Bandwidth History Chart */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Bandwidth Over Time</h3>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={bandwidthHistory}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(value: number) => formatBytes(value)} />
                  <Line type="monotone" dataKey="bandwidth" stroke="#3b82f6" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Protocol Distribution Chart */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Protocol Distribution</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={protocolChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {protocolChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Top Sources */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Top Sources</h3>
              <div className="space-y-2">
                {stats.topSources.slice(0, 5).map((source, index) => (
                  <div key={source.ip} className="flex justify-between items-center">
                    <span className="text-sm text-gray-700 truncate flex-1">{source.ip}</span>
                    <span className="text-sm font-medium text-blue-600 ml-2">{source.packets} pkts</span>
                    <span className="text-sm text-gray-500 ml-2">{formatBytes(source.bytes)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Destinations */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Top Destinations</h3>
              <div className="space-y-2">
                {stats.topDestinations.slice(0, 5).map((dest, index) => (
                  <div key={dest.ip} className="flex justify-between items-center">
                    <span className="text-sm text-gray-700 truncate flex-1">{dest.ip}</span>
                    <span className="text-sm font-medium text-green-600 ml-2">{dest.packets} pkts</span>
                    <span className="text-sm text-gray-500 ml-2">{formatBytes(dest.bytes)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Packet List */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Packet List ({filteredPackets.length})</h3>

            <div className="flex gap-4">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search packets..."
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <select
                value={protocolFilter}
                onChange={(e) => setProtocolFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Protocols</option>
                {uniqueProtocols.map(protocol => (
                  <option key={protocol} value={protocol}>{protocol}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Time
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Source
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Destination
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Protocol
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Length
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Info
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredPackets.slice().reverse().map((packet) => (
                  <tr key={packet.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                      {format(new Date(packet.timestamp), 'HH:mm:ss.SSS')}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 font-mono">
                      {packet.source}
                      {packet.srcPort && `:${packet.srcPort}`}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 font-mono">
                      {packet.destination}
                      {packet.dstPort && `:${packet.dstPort}`}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        packet.protocol === 'TCP' ? 'bg-blue-100 text-blue-800' :
                        packet.protocol === 'UDP' ? 'bg-green-100 text-green-800' :
                        packet.protocol === 'HTTP' ? 'bg-purple-100 text-purple-800' :
                        packet.protocol === 'HTTPS' ? 'bg-indigo-100 text-indigo-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {packet.protocol}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                      {packet.length} bytes
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 max-w-md truncate">
                      {packet.info}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredPackets.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                {isCapturing ? 'Waiting for packets...' : 'No packets captured yet. Start capture to begin.'}
              </div>
            )}
          </div>
        </div>

        {/* Info Note */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-semibold text-blue-900 mb-2">Requirements:</h4>
          <ul className="list-disc list-inside text-sm text-blue-800 space-y-1">
            <li>Wireshark/tshark must be installed on the system</li>
            <li>Root/Administrator privileges may be required for packet capture</li>
            <li>Use BPF filters to capture specific traffic (e.g., "tcp port 80", "host 192.168.1.1")</li>
            <li>Large packet captures may impact browser performance</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
