/**
 * NexusFlow — Governance API Controller & RBAC Route Integration Unit Tests
 * Author: Koneti Manikanth (Backend Lead & Architect)
 * Organization: Infotact Solutions
 * Internship Reference: ITS/WEB/1849
 * Milestone: Week 3 - Governance Controller & Multi-Service Integration Verification
 */

const assert = require('assert');
const governanceController = require('../controllers/governanceController');
const escalationService = require('../services/escalationService');
const auditService = require('../services/auditService');
const { silenceService } = require('../services/silenceService');

console.log('🧪 Starting NexusFlow Governance API Controller Unit Tests...\n');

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

function createMockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    }
  };
  return res;
}

// Test 1: Escalation controller lists active escalations and acknowledges with audit logging
runTest('Escalation controller returns active escalations and logs acknowledgment to audit ledger', () => {
  auditService.clear();
  const alert = { id: 'ALT-GOV-01', deviceId: 'SEN-TEMP-01', severity: 'critical' };
  escalationService.triggerEscalation(alert);

  const listRes = createMockRes();
  governanceController.getActiveEscalations({ query: {} }, listRes);
  assert.strictEqual(listRes.statusCode, 200);
  assert.ok(listRes.body.escalations.some((e) => e.alertId === 'ALT-GOV-01'));

  const ackRes = createMockRes();
  governanceController.acknowledgeEscalation(
    { params: { alertId: 'ALT-GOV-01' }, body: { operator: 'manikanth' }, headers: { 'x-user-role': 'operator' }, ip: '10.0.0.1' },
    ackRes
  );
  assert.strictEqual(ackRes.statusCode, 200);
  assert.strictEqual(ackRes.body.escalation.status, 'acknowledged');

  const trail = auditService.getAuditTrail({ action: 'ESCALATION_ACKNOWLEDGED' });
  assert.strictEqual(trail.length, 1);
  assert.strictEqual(trail[0].resourceId, 'ALT-GOV-01');
  escalationService.resolve('ALT-GOV-01', 'cleanup');
});

// Test 2: RBAC controller retrieves role permissions and rejects unknown roles with 404
runTest('RBAC controller returns permissions for valid role and returns 404 for unknown role', () => {
  const validRes = createMockRes();
  governanceController.getRolePermissions({ params: { role: 'auditor' } }, validRes);
  assert.strictEqual(validRes.statusCode, 200);
  assert.ok(validRes.body.permissions.includes('audit:read'));

  const invalidRes = createMockRes();
  governanceController.getRolePermissions({ params: { role: 'superguest' } }, invalidRes);
  assert.strictEqual(invalidRes.statusCode, 404);
});

// Test 3: RBAC role assignment updates user permissions and appends audit block
runTest('RBAC controller assigns role dynamically and appends cryptographic audit entry', () => {
  auditService.clear();
  const res = createMockRes();
  governanceController.assignUserRole(
    { body: { userId: 'usr_temp_99', role: 'operator' }, headers: { 'x-user-id': 'admin_root', 'x-user-role': 'admin' }, ip: '127.0.0.1' },
    res
  );

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(res.body.role, 'operator');

  const integrityRes = createMockRes();
  governanceController.verifyAuditIntegrity({}, integrityRes);
  assert.strictEqual(integrityRes.body.valid, true);
  assert.strictEqual(integrityRes.body.totalBlocks, 2); // Genesis + assignment
});

// Test 4: Silence controller creates maintenance window with 201 and cancels it cleanly
runTest('Silence controller creates maintenance silence window (201) and cancels cleanly', () => {
  silenceService.clear();
  const createRes = createMockRes();
  governanceController.createSilence(
    {
      body: { matchers: { deviceId: 'PUMP-02' }, durationMs: 1800000, reason: 'Bearing lubrication' },
      headers: { 'x-user-id': 'likhitha', 'x-user-role': 'operator' },
      ip: '127.0.0.1'
    },
    createRes
  );

  assert.strictEqual(createRes.statusCode, 201);
  const silenceId = createRes.body.silence.id;
  assert.ok(silenceId.startsWith('sil_'));

  const cancelRes = createMockRes();
  governanceController.cancelSilence({ params: { id: silenceId } }, cancelRes);
  assert.strictEqual(cancelRes.statusCode, 200);
  assert.strictEqual(cancelRes.body.status, 'cancelled');
});

// Test 5: DLQ controller returns entries and metrics snapshot
runTest('DLQ controller returns query results and aggregate metrics', () => {
  const res = createMockRes();
  governanceController.getDlqEntries({ query: {} }, res);
  assert.strictEqual(res.statusCode, 200);
  assert.ok(Array.isArray(res.body.entries));
  assert.strictEqual(typeof res.body.metrics.activeQueueSize, 'number');
});

// Test 6: WebSocket metrics controller returns real-time hub statistics
runTest('WebSocket hub controller exposes active client and channel metrics', () => {
  const res = createMockRes();
  governanceController.getWebSocketMetrics({}, res);
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(res.body.hub, 'NexusFlow Realtime Pub/Sub');
  assert.strictEqual(typeof res.body.metrics.activeClients, 'number');
});

console.log(`\n========================================`);
console.log(`Governance Controller Results: ${testsPassed}/${totalTests} Tests Passed`);
console.log(`========================================\n`);

if (testsPassed !== totalTests) {
  process.exit(1);
}
