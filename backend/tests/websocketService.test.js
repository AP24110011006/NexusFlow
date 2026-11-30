/**
 * NexusFlow — Real-Time WebSocket Hub Service Unit Tests
 * Author: Koneti Manikanth (Backend Lead & Architect)
 * Organization: Infotact Solutions
 * Internship Reference: ITS/WEB/1849
 * Milestone: Week 3 - Sub-Second Telemetry Streaming & WebSocket Hub
 */

const assert = require('assert');
const { WebSocketHubService } = require('../services/websocketService');

console.log('🧪 Starting NexusFlow WebSocket Hub Service Unit Tests...\n');

let testsPassed = 0;
const totalTests = 6;

function runTest(description, testFn) {
  try {
    testFn();
    console.log(`  ✅ PASS: ${description}`);
    testsPassed++;
  } catch (err) {
    console.error(`  ❌ FAIL: ${description}`);
    console.error(`     Error: ${err.message}`);
    process.exitCode = 1;
  }
}

// Mock socket factory
function createMockSocket() {
  const sentMessages = [];
  return {
    sentMessages,
    send: (msg) => sentMessages.push(msg),
    terminate: () => {}
  };
}

const hub = new WebSocketHubService({ clientTimeoutMs: 5000 });

// Test 1: Register client socket
runTest('Registers new client socket with unique connection ID and active state', () => {
  hub.clear();
  const socket = createMockSocket();
  const client = hub.registerClient(socket, { ip: '192.168.1.105' });

  assert.ok(client.id.startsWith('ws_'));
  assert.strictEqual(client.ip, '192.168.1.105');
  assert.strictEqual(client.isAlive, true);
  assert.strictEqual(hub.getMetrics().activeClients, 1);
});

// Test 2: Channel subscription
runTest('Subscribes client to specific topic channel and tracks channel members', () => {
  hub.clear();
  const socket = createMockSocket();
  const client = hub.registerClient(socket);

  const subResult = hub.subscribe(client.id, 'telemetry:SEN-TEMP-01');
  assert.strictEqual(subResult, true);
  assert.ok(client.channels.has('telemetry:SEN-TEMP-01'));
  assert.strictEqual(hub.getMetrics().activeChannels, 1);
});

// Test 3: Selective broadcast to channel
runTest('Broadcasts message selectively to clients subscribed to target channel', () => {
  hub.clear();
  const sock1 = createMockSocket();
  const sock2 = createMockSocket();

  const client1 = hub.registerClient(sock1);
  const client2 = hub.registerClient(sock2);

  // client1 subscribes to temperature; client2 subscribes to vibration
  hub.subscribe(client1.id, 'telemetry:temperature');
  hub.subscribe(client2.id, 'telemetry:vibration');

  const delivered = hub.broadcastToChannel('telemetry:temperature', { temp: 42.5 });

  assert.strictEqual(delivered, 1);
  assert.strictEqual(sock1.sentMessages.length, 1);
  assert.strictEqual(sock2.sentMessages.length, 0);

  const parsed = JSON.parse(sock1.sentMessages[0]);
  assert.strictEqual(parsed.channel, 'telemetry:temperature');
  assert.strictEqual(parsed.data.temp, 42.5);
});

// Test 4: Unsubscribe client from channel
runTest('Unsubscribes client from channel and prevents further message delivery', () => {
  hub.clear();
  const sock = createMockSocket();
  const client = hub.registerClient(sock);

  hub.subscribe(client.id, 'alerts:critical');
  assert.strictEqual(hub.broadcastToChannel('alerts:critical', { alert: 'overheat' }), 1);

  hub.unsubscribe(client.id, 'alerts:critical');
  assert.strictEqual(hub.broadcastToChannel('alerts:critical', { alert: 'overheat' }), 0);
  assert.strictEqual(sock.sentMessages.length, 1); // Only initial message
});

// Test 5: Prunes dead connections on heartbeat timeout
runTest('Prunes inactive/dead clients during heartbeat sweep if timeout exceeded', () => {
  hub.clear();
  const sock = createMockSocket();
  const client = hub.registerClient(sock);

  const now = Date.now();
  // Simulate client lastSeen 10 seconds ago (timeout is 5000ms)
  client.lastSeen = now - 10000;

  const pruned = hub.sweepDeadConnections(now);
  assert.strictEqual(pruned, 1);
  assert.strictEqual(hub.getMetrics().activeClients, 0);
  assert.strictEqual(hub.getMetrics().totalPruned, 1);
});

// Test 6: Aggregates metrics accurately
runTest('Aggregates real-time connection and message metrics accurately', () => {
  hub.clear();
  const sockA = createMockSocket();
  const sockB = createMockSocket();

  const cA = hub.registerClient(sockA);
  const cB = hub.registerClient(sockB);

  hub.subscribe(cA.id, 'telemetry:all');
  hub.subscribe(cB.id, 'telemetry:all');

  hub.broadcastToChannel('telemetry:all', { msg: 'ping' });
  hub.broadcastToAll({ system: 'restart_notice' });

  hub.unregisterClient(cB.id);

  const metrics = hub.getMetrics();
  assert.strictEqual(metrics.totalConnections, 2);
  assert.strictEqual(metrics.totalDisconnections, 1);
  assert.strictEqual(metrics.activeClients, 1);
  assert.strictEqual(metrics.totalBroadcasts, 2);
  assert.strictEqual(metrics.totalMessagesDelivered, 4); // 2 to channel + 2 to all
});

console.log(`\n========================================`);
console.log(`WebSocket Hub Results: ${testsPassed}/${totalTests} Tests Passed`);
console.log(`========================================\n`);

if (testsPassed !== totalTests) {
  process.exit(1);
}
