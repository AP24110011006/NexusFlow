/**
 * NexusFlow — Week 3 Cross-Service End-to-End Governance Integration Tests
 * Author: Koneti Manikanth (Backend Lead & Architect)
 * Organization: Infotact Solutions
 * Internship Reference: ITS/WEB/1849
 * Milestone: Week 3 - Multi-Service Governance & Resilience Integration
 */

const assert = require('assert');
const escalationService = require('../services/escalationService');
const rbacService = require('../services/rbacService');
const auditService = require('../services/auditService');
const { dlqService } = require('../services/dlqService');
const { silenceService } = require('../services/silenceService');
const { websocketHub } = require('../services/websocketService');

console.log('🧪 Starting NexusFlow Week 3 Cross-Service Integration Tests...\n');

let testsPassed = 0;
const totalTests = 6;

async function runTest(description, testFn) {
  try {
    await testFn();
    console.log(`  ✅ PASS: ${description}`);
    testsPassed++;
  } catch (err) {
    console.error(`  ❌ FAIL: ${description}`);
    console.error(`     Error: ${err.message}`);
    process.exitCode = 1;
  }
}

async function runAllTests() {
  // Test 1: Silence window suppresses escalation dispatch and writes audit block
  await runTest('Silence window suppresses alert escalation and records governance block in SHA-256 ledger', () => {
    auditService.clear();
    silenceService.clear();

    const silence = silenceService.createSilence({
      matchers: { deviceId: 'SEN-BOILER-09', severity: 'critical' },
      durationMs: 1800000,
      reason: 'Scheduled boiler nozzle purge',
      createdBy: 'usr_operator_01'
    });

    const alert = { id: 'ALT-E2E-1', deviceId: 'SEN-BOILER-09', severity: 'critical', value: 99.1 };
    const silenceResult = silenceService.shouldSilence(alert);

    assert.strictEqual(silenceResult.silenced, true);
    assert.strictEqual(silenceResult.silenceId, silence.id);

    auditService.logAction({
      userId: 'system_governance',
      userRole: 'system',
      action: 'ALERT_SILENCED',
      resourceType: 'alert',
      resourceId: alert.id,
      details: { silenceId: silence.id }
    });

    assert.strictEqual(auditService.verifyLedgerIntegrity().valid, true);
  });

  // Test 2: Unsilenced critical alert triggers escalation + broadcasts to WebSocket channel
  await runTest('Unsilenced critical alert triggers Level 1 escalation and streams to subscribed WebSocket clients', () => {
    silenceService.clear();
    websocketHub.clear();

    const deliveredPayloads = [];
    const mockSocket = { send: (msg) => deliveredPayloads.push(JSON.parse(msg)), terminate: () => {} };
    const client = websocketHub.registerClient(mockSocket, { ip: '10.10.2.15' });
    websocketHub.subscribe(client.id, 'alerts:critical');

    const alert = { id: 'ALT-E2E-2', deviceId: 'BLOWER-04', severity: 'critical' };
    assert.strictEqual(silenceService.shouldSilence(alert).silenced, false);

    const escalation = escalationService.triggerEscalation(alert);
    assert.strictEqual(escalation.currentLevel, 1);

    const sentCount = websocketHub.broadcastToChannel('alerts:critical', {
      alertId: alert.id,
      escalationLevel: escalation.currentLevel,
      target: escalation.timeline[0].target
    });

    assert.strictEqual(sentCount, 1);
    assert.strictEqual(deliveredPayloads[0].data.alertId, 'ALT-E2E-2');
    escalationService.resolve('ALT-E2E-2', 'test_cleanup');
  });

  // Test 3: Webhook dispatch failure routes to DLQ and recovers on replay
  await runTest('Failed dispatch enters Dead Letter Queue with backoff and resolves upon async handler replay', async () => {
    dlqService.clear();

    const dlqEntry = dlqService.enqueue(
      { alertId: 'ALT-E2E-3', webhookUrl: 'https://ops.example.com/hook' },
      new Error('ECONNREFUSED'),
      { destination: 'ops_pager' }
    );

    assert.strictEqual(dlqEntry.status, 'pending_retry');

    const replayOutcome = await dlqService.replayMessage(dlqEntry.id, async (payload) => {
      assert.strictEqual(payload.alertId, 'ALT-E2E-3');
      return { status: 202, accepted: true };
    });

    assert.strictEqual(replayOutcome.success, true);
    assert.strictEqual(dlqService.getMessage(dlqEntry.id).status, 'resolved');
  });

  // Test 4: RBAC middleware enforces viewer read-only vs operator escalation acknowledgment
  await runTest('RBAC enforcement denies viewer role with 403 and permits operator role on escalation:acknowledge', () => {
    const middleware = rbacService.requirePermission('escalation:acknowledge');

    let viewerStatus = 200;
    const viewerRes = {
      status(code) { viewerStatus = code; return this; },
      json() { return this; }
    };
    let viewerNextCalled = false;
    middleware({ headers: { 'x-user-role': 'viewer' } }, viewerRes, () => { viewerNextCalled = true; });

    assert.strictEqual(viewerStatus, 403);
    assert.strictEqual(viewerNextCalled, false);

    let operatorNextCalled = false;
    middleware({ headers: { 'x-user-role': 'operator' } }, viewerRes, () => { operatorNextCalled = true; });
    assert.strictEqual(operatorNextCalled, true);
  });

  // Test 5: Audit ledger detects block tampering across multi-step governance trail
  await runTest('Cryptographic audit ledger preserves integrity across multi-step workflow and detects tampering', () => {
    auditService.clear();
    auditService.logAction({ userId: 'manikanth', userRole: 'admin', action: 'RBAC_UPDATED', resourceId: 'usr_2' });
    auditService.logAction({ userId: 'likhitha', userRole: 'operator', action: 'SILENCE_CREATED', resourceId: 'sil_9' });
    auditService.logAction({ userId: 'harshitha', userRole: 'auditor', action: 'REPORT_EXPORTED', resourceId: 'rep_w3' });

    const cleanCheck = auditService.verifyLedgerIntegrity();
    assert.strictEqual(cleanCheck.valid, true);
    assert.strictEqual(cleanCheck.totalBlocks, 4);

    // Simulate tampering on block 2
    auditService.ledger[2].action = 'TAMPERED_ACTION';
    const tamperedCheck = auditService.verifyLedgerIntegrity();
    assert.strictEqual(tamperedCheck.valid, false);
    assert.strictEqual(tamperedCheck.compromisedIndex, 2);

    auditService.clear();
  });

  // Test 6: End-to-end cleanup and metric isolation check across services
  await runTest('Service state clears cleanly without leaking cross-service metrics', () => {
    silenceService.clear();
    dlqService.clear();
    websocketHub.clear();
    auditService.clear();

    assert.strictEqual(silenceService.getMetrics().activeSilences, 0);
    assert.strictEqual(dlqService.getMetrics().activeQueueSize, 0);
    assert.strictEqual(websocketHub.getMetrics().activeClients, 0);
    assert.strictEqual(auditService.getLedgerStats().totalBlocks, 1);
  });

  console.log(`\n========================================`);
  console.log(`Week 3 E2E Integration Results: ${testsPassed}/${totalTests} Tests Passed`);
  console.log(`========================================\n`);

  if (testsPassed !== totalTests) {
    process.exit(1);
  }
}

runAllTests();
