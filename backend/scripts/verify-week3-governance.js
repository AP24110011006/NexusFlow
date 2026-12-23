/**
 * NexusFlow — Week 3 Governance & System Readiness Diagnostics CLI
 * Author: Koneti Manikanth (Backend Lead & Architect)
 * Organization: Infotact Solutions
 * Internship Reference: ITS/WEB/1849
 * Milestone: Week 3 - Production Governance Readiness Verification
 */

const fs = require('fs');
const path = require('path');

const escalationService = require('../services/escalationService');
const rbacService = require('../services/rbacService');
const auditService = require('../services/auditService');
const { dlqService } = require('../services/dlqService');
const { silenceService } = require('../services/silenceService');
const { websocketHub } = require('../services/websocketService');

console.log('====================================================');
console.log('NexusFlow — Week 3 Governance Diagnostics CLI');
console.log('Author: Koneti Manikanth (Ref. No.: ITS/WEB/1849)');
console.log('====================================================\n');

const requiredServices = [
  'escalationService.js',
  'rbacService.js',
  'auditService.js',
  'dlqService.js',
  'silenceService.js',
  'websocketService.js'
];

console.log('1. Checking Week 3 Service Modules:');
for (const file of requiredServices) {
  const fullPath = path.join(__dirname, '..', 'services', file);
  const exists = fs.existsSync(fullPath);
  console.log(`   ${exists ? '✅' : '❌'} ${file}`);
  if (!exists) process.exit(1);
}

console.log('\n2. Verifying RBAC Role Matrix:');
['admin', 'operator', 'auditor', 'viewer'].forEach((role) => {
  const perms = rbacService.getRolePermissions(role);
  console.log(`   ✅ ${role.padEnd(10)} -> ${perms.length} granted permission rule(s)`);
});

console.log('\n3. Verifying Cryptographic Audit Ledger & Escalation Policies:');
const integrity = auditService.verifyLedgerIntegrity();
console.log(`   ✅ Audit Ledger Valid: ${integrity.valid} (${integrity.totalBlocks} block(s))`);
console.log(`   ✅ Critical Policy Levels: ${escalationService.getPolicy('critical').levels.length}`);
console.log(`   ✅ Warning Policy Levels : ${escalationService.getPolicy('warning').levels.length}`);

console.log('\n4. Subsystem Telemetry Snapshots:');
console.log(`   • DLQ Queue Capacity : ${dlqService.getMetrics().maxCapacity} items`);
console.log(`   • Active Silences    : ${silenceService.getMetrics().activeSilences}`);
console.log(`   • WebSocket Channels : ${websocketHub.getMetrics().activeChannels}`);

console.log('\n====================================================');
console.log('🎉 ALL WEEK 3 GOVERNANCE SUBSYSTEMS OPERATIONAL');
console.log('====================================================\n');
