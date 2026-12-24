/**
 * NexusFlow — Week 4 Governance State Bootstrapper
 * Author: Koneti Manikanth (Backend Lead & Architect)
 * Organization: Infotact Solutions
 * Internship Reference: ITS/WEB/1849
 * Milestone: Week 4 - End-to-End Server Integration & Live Demo Seeding
 */

const store = require('../models/store');
const escalationService = require('./escalationService');
const auditService = require('./auditService');
const { silenceService } = require('./silenceService');
const { dlqService } = require('./dlqService');

let initialized = false;

function initializeGovernanceState() {
  if (initialized) return;
  initialized = true;

  // 1. Seed initial audit trail records if only genesis block exists
  if (auditService.getLedgerStats().totalBlocks === 1) {
    auditService.logAction({
      userId: 'usr_admin_01',
      userRole: 'admin',
      action: 'GOVERNANCE_SUBSYSTEM_BOOT',
      resourceType: 'system',
      resourceId: 'nexusflow_v1',
      details: { refNo: 'ITS/WEB/1849', modules: ['escalation', 'rbac', 'audit', 'dlq', 'silence', 'ws'] },
      clientIp: '127.0.0.1'
    });

    auditService.logAction({
      userId: 'usr_operator_01',
      userRole: 'operator',
      action: 'SLA_POLICY_VERIFIED',
      resourceType: 'policy',
      resourceId: 'policy_critical_standard',
      details: { tiers: 3 },
      clientIp: '127.0.0.1'
    });
  }

  // 2. Sync active alerts from data store into live escalation chains
  const activeAlerts = store.find('alerts').filter((a) => a.status === 'active');
  for (const alert of activeAlerts.slice(0, 3)) {
    if (!escalationService.getEscalation(alert.id)) {
      escalationService.triggerEscalation({
        id: alert.id,
        deviceId: alert.deviceId,
        severity: alert.severity || 'warning'
      });
    }
  }

  // 3. Seed one demonstration maintenance silence if none active
  if (silenceService.listSilences().length === 0) {
    silenceService.createSilence({
      matchers: { deviceId: 'SEN-CALIB-99', severity: 'warning' },
      durationMs: 7200000,
      reason: 'Scheduled thermal probe calibration window',
      createdBy: 'likhitha'
    });
  }

  // 4. Seed one resolved DLQ sample entry for metrics visibility
  if (dlqService.query().length === 0) {
    const sample = dlqService.enqueue(
      { alertId: 'ALT-INIT-01', channel: 'webhook_slack' },
      new Error('Transient ETIMEDOUT during cold start'),
      { destination: 'webhook_slack', attempts: 1 }
    );
    sample.status = 'resolved';
    sample.resolvedAt = new Date().toISOString();
    dlqService.metrics.totalReplayed++;
  }
}

module.exports = {
  initializeGovernanceState
};
