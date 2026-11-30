/**
 * NexusFlow — Real-Time WebSocket Streaming & Subscription Hub
 * Author: Koneti Manikanth (Backend Lead & Architect)
 * Organization: Infotact Solutions
 * Internship Reference: ITS/WEB/1849
 * Milestone: Week 3 - Sub-Second Telemetry Streaming & WebSocket Hub
 */

const crypto = require('crypto');
const EventEmitter = require('events');

class WebSocketHubService extends EventEmitter {
  constructor(options = {}) {
    super();
    this.heartbeatIntervalMs = options.heartbeatIntervalMs || 30000;
    this.clientTimeoutMs = options.clientTimeoutMs || 60000;
    this.clients = new Map(); // clientId -> { id, socket, channels: Set, lastSeen, ip, connectedAt }
    this.channels = new Map(); // channelName -> Set<clientId>
    this.metrics = {
      totalConnections: 0,
      totalDisconnections: 0,
      totalBroadcasts: 0,
      totalMessagesDelivered: 0,
      totalPruned: 0
    };
  }

  /**
   * Register a new connected client
   */
  registerClient(socket, metadata = {}) {
    const clientId = metadata.id || `ws_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const client = {
      id: clientId,
      socket,
      channels: new Set(),
      lastSeen: Date.now(),
      ip: metadata.ip || '127.0.0.1',
      connectedAt: new Date().toISOString(),
      isAlive: true
    };

    this.clients.set(clientId, client);
    this.metrics.totalConnections++;
    this.emit('client:connected', { clientId, ip: client.ip });

    return client;
  }

  /**
   * Disconnect and clean up a client
   */
  unregisterClient(clientId, reason = 'client_closed') {
    const client = this.clients.get(clientId);
    if (!client) return false;

    // Remove from all subscribed channels
    for (const channel of client.channels) {
      const channelSet = this.channels.get(channel);
      if (channelSet) {
        channelSet.delete(clientId);
        if (channelSet.size === 0) {
          this.channels.delete(channel);
        }
      }
    }

    this.clients.delete(clientId);
    this.metrics.totalDisconnections++;
    this.emit('client:disconnected', { clientId, reason });

    return true;
  }

  /**
   * Subscribe a client to a specific topic channel
   */
  subscribe(clientId, channel) {
    const client = this.clients.get(clientId);
    if (!client) {
      throw new Error(`Client ${clientId} is not registered`);
    }

    if (!this.channels.has(channel)) {
      this.channels.set(channel, new Set());
    }

    this.channels.get(channel).add(clientId);
    client.channels.add(channel);
    this.emit('client:subscribed', { clientId, channel });

    return true;
  }

  /**
   * Unsubscribe a client from a specific topic channel
   */
  unsubscribe(clientId, channel) {
    const client = this.clients.get(clientId);
    if (!client) return false;

    const channelSet = this.channels.get(channel);
    if (channelSet) {
      channelSet.delete(clientId);
      if (channelSet.size === 0) {
        this.channels.delete(channel);
      }
    }

    client.channels.delete(channel);
    this.emit('client:unsubscribed', { clientId, channel });
    return true;
  }

  /**
   * Broadcast a payload to all subscribers of a specific topic channel
   */
  broadcastToChannel(channel, payload) {
    const channelSet = this.channels.get(channel);
    if (!channelSet || channelSet.size === 0) {
      return 0;
    }

    const message = {
      channel,
      data: payload,
      timestamp: new Date().toISOString()
    };

    const messageStr = typeof payload === 'string' ? payload : JSON.stringify(message);
    let deliveredCount = 0;

    for (const clientId of channelSet) {
      const client = this.clients.get(clientId);
      if (client && client.socket) {
        try {
          if (typeof client.socket.send === 'function') {
            client.socket.send(messageStr);
          }
          deliveredCount++;
        } catch (err) {
          this.emit('socket:error', { clientId, error: err.message });
        }
      }
    }

    this.metrics.totalBroadcasts++;
    this.metrics.totalMessagesDelivered += deliveredCount;
    return deliveredCount;
  }

  /**
   * Broadcast to all connected clients regardless of channel
   */
  broadcastToAll(payload) {
    const message = {
      broadcast: true,
      data: payload,
      timestamp: new Date().toISOString()
    };
    const messageStr = JSON.stringify(message);
    let deliveredCount = 0;

    for (const client of this.clients.values()) {
      if (client.socket && typeof client.socket.send === 'function') {
        try {
          client.socket.send(messageStr);
          deliveredCount++;
        } catch {
          // Socket write failed
        }
      }
    }

    this.metrics.totalBroadcasts++;
    this.metrics.totalMessagesDelivered += deliveredCount;
    return deliveredCount;
  }

  /**
   * Record client heartbeat pong
   */
  recordHeartbeat(clientId) {
    const client = this.clients.get(clientId);
    if (client) {
      client.lastSeen = Date.now();
      client.isAlive = true;
      return true;
    }
    return false;
  }

  /**
   * Sweep and prune inactive or unresponsive clients
   */
  sweepDeadConnections(now = Date.now()) {
    let pruned = 0;
    for (const [clientId, client] of this.clients.entries()) {
      const inactiveMs = now - client.lastSeen;
      if (inactiveMs > this.clientTimeoutMs) {
        if (client.socket && typeof client.socket.terminate === 'function') {
          try {
            client.socket.terminate();
          } catch {
            // Best effort termination
          }
        }
        this.unregisterClient(clientId, 'timeout_dead_connection');
        this.metrics.totalPruned++;
        pruned++;
      }
    }
    return pruned;
  }

  /**
   * Return real-time metrics
   */
  getMetrics() {
    return {
      activeClients: this.clients.size,
      activeChannels: this.channels.size,
      ...this.metrics
    };
  }

  /**
   * Reset service
   */
  clear() {
    this.clients.clear();
    this.channels.clear();
    this.metrics = {
      totalConnections: 0,
      totalDisconnections: 0,
      totalBroadcasts: 0,
      totalMessagesDelivered: 0,
      totalPruned: 0
    };
  }
}

const websocketHub = new WebSocketHubService();

module.exports = {
  WebSocketHubService,
  websocketHub
};
