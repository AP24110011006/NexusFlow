/**
 * NexusFlow — Week 4 Live Express HTTP Server Smoke & Contract Test Suite
 * Author: Koneti Manikanth (Backend Lead & Architect)
 * Organization: Infotact Solutions
 * Internship Reference: ITS/WEB/1849
 * Milestone: Week 4 - Full-Stack End-to-End API Verification
 */

const assert = require('assert');
const http = require('http');
const { server } = require('../server');
const auditService = require('../services/auditService');

console.log('🧪 Starting NexusFlow Week 4 Live Express HTTP API Smoke Tests...\n');

let testsPassed = 0;
const totalTests = 6;

function requestJson(port, method, reqPath, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: reqPath,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...headers
        }
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: data ? JSON.parse(data) : {} });
          } catch (err) {
            reject(err);
          }
        });
      }
    );

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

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

async function runSuite() {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    // Test 1: Root health endpoint returns online & ITS/WEB/1849
    await runTest('GET /api/health returns 200 online status with internship reference', async () => {
      const res = await requestJson(port, 'GET', '/api/health');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.status, 'online');
      assert.strictEqual(res.body.refNo, 'ITS/WEB/1849');
    });

    // Test 2: Core devices, rules, and analytics endpoints return valid JSON
    await runTest('GET /api/devices, /api/rules, and /api/analytics/trends respond 200 with structured collections', async () => {
      const devRes = await requestJson(port, 'GET', '/api/devices');
      const ruleRes = await requestJson(port, 'GET', '/api/rules');
      const trendRes = await requestJson(port, 'GET', '/api/analytics/trends');

      assert.strictEqual(devRes.status, 200);
      assert.ok(Array.isArray(devRes.body.devices));
      assert.strictEqual(ruleRes.status, 200);
      assert.ok(Array.isArray(ruleRes.body.rules));
      assert.strictEqual(trendRes.status, 200);
      assert.ok(Array.isArray(trendRes.body.data));
    });

    // Test 3: Governance audit verify endpoint validates SHA-256 chain
    await runTest('GET /api/governance/audit/verify validates cryptographic SHA-256 ledger integrity', async () => {
      const res = await requestJson(port, 'GET', '/api/governance/audit/verify', null, {
        'x-user-role': 'auditor'
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.valid, true);
      assert.ok(res.body.totalBlocks >= 1);
    });

    // Test 4: Governance escalation and RBAC endpoints respond properly
    await runTest('GET /api/governance/escalations & /api/governance/rbac/roles/operator return 200', async () => {
      const escRes = await requestJson(port, 'GET', '/api/governance/escalations', null, {
        'x-user-role': 'operator'
      });
      const rbacRes = await requestJson(port, 'GET', '/api/governance/rbac/roles/operator');

      assert.strictEqual(escRes.status, 200);
      assert.ok(Array.isArray(escRes.body.escalations));
      assert.strictEqual(rbacRes.status, 200);
      assert.ok(rbacRes.body.permissions.includes('rule:create'));
    });

    // Test 5: Create & cancel silence window via live HTTP calls
    await runTest('POST & DELETE /api/governance/silences creates and revokes maintenance silence window', async () => {
      const createRes = await requestJson(
        port,
        'POST',
        '/api/governance/silences',
        { matchers: { deviceId: 'SEN-SMOKE-1' }, durationMs: 600000, reason: 'HTTP smoke test silence' },
        { 'x-user-role': 'operator', 'x-user-id': 'manikanth' }
      );
      assert.strictEqual(createRes.status, 201);
      const silenceId = createRes.body.silence.id;

      const delRes = await requestJson(port, 'DELETE', `/api/governance/silences/${silenceId}`, null, {
        'x-user-role': 'operator'
      });
      assert.strictEqual(delRes.status, 200);
      assert.strictEqual(delRes.body.status, 'cancelled');
    });

    // Test 6: RBAC enforcement blocks viewer and allows admin on /api/governance/rbac/assign
    await runTest('RBAC middleware enforces 403 for viewer and 200 for admin on /api/governance/rbac/assign', async () => {
      const denied = await requestJson(
        port,
        'POST',
        '/api/governance/rbac/assign',
        { userId: 'usr_smoke', role: 'operator' },
        { 'x-user-role': 'viewer' }
      );
      assert.strictEqual(denied.status, 403);

      const allowed = await requestJson(
        port,
        'POST',
        '/api/governance/rbac/assign',
        { userId: 'usr_smoke', role: 'operator' },
        { 'x-user-role': 'admin', 'x-user-id': 'usr_admin_01' }
      );
      assert.strictEqual(allowed.status, 200);
      assert.strictEqual(allowed.body.role, 'operator');
      auditService.clear();
    });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }

  console.log(`\n========================================`);
  console.log(`Live HTTP Smoke Results: ${testsPassed}/${totalTests} Tests Passed`);
  console.log(`========================================\n`);

  if (testsPassed !== totalTests) {
    process.exit(1);
  }
  process.exit(0);
}

runSuite();
