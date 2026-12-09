/**
 * NexusFlow — Week 3 Governance, Compliance & Fault-Tolerance API Controller
 * Author: Koneti Manikanth (Backend Lead & Architect)
 * Organization: Infotact Solutions
 * Internship Reference: ITS/WEB/1849
 * Milestone: Week 3 - Escalation, RBAC, Audit Ledger, DLQ, Silences & WebSocket APIs
 */

const escalationService = require('../services/escalationService');
const rbacService = require('../services/rbacService');
const auditService = require('../services/auditService');
const { dlqService } = require('../services/dlqService');
const { silenceService } = require('../services/silenceService');
const { websocketHub } = require('../services/websocketService');

// ==================== ESCALATION ENDPOINTS ====================

exports.getActiveEscalations = (req, res) => {
  try {
    const escalations = escalationService.getActiveEscalations();
    const stats = escalationService.getStats();
    return res.json({ escalations, stats });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.acknowledgeEscalation = (req, res) => {
  try {
    const { alertId } = req.params;
    const actor = req.body.operator || req.headers['x-user-id'] || 'operator';
    const result = escalationService.acknowledge(alertId, actor);
    if (!result) {
      return res.status(404).json({ error: `Active escalation for alert ${alertId} not found` });
    }
    auditService.logAction({
      userId: actor,
      userRole: req.headers['x-user-role'] || 'operator',
      action: 'ESCALATION_ACKNOWLEDGED',
      resourceType: 'escalation',
      resourceId: alertId,
      clientIp: req.ip || '127.0.0.1'
    });
    return res.json({ message: 'Escalation acknowledged', escalation: result });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// ==================== RBAC ENDPOINTS ====================

exports.getRolePermissions = (req, res) => {
  try {
    const { role } = req.params;
    const permissions = rbacService.getRolePermissions(role);
    if (!permissions.length) {
      return res.status(404).json({ error: `Role '${role}' not found` });
    }
    return res.json({ role: role.toLowerCase(), permissions });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.assignUserRole = (req, res) => {
  try {
    const { userId, role } = req.body;
    if (!userId || !role) {
      return res.status(400).json({ error: 'Both userId and role are required' });
    }
    rbacService.assignRole(userId, role);
    auditService.logAction({
      userId: req.headers['x-user-id'] || 'admin',
      userRole: req.headers['x-user-role'] || 'admin',
      action: 'RBAC_ROLE_ASSIGNED',
      resourceType: 'user',
      resourceId: userId,
      details: { assignedRole: role },
      clientIp: req.ip || '127.0.0.1'
    });
    return res.json({ message: 'Role updated successfully', userId, role: rbacService.getUserRole(userId) });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// ==================== CRYPTOGRAPHIC AUDIT LEDGER ====================

exports.getAuditTrail = (req, res) => {
  try {
    const { userId, action, resourceType, limit } = req.query;
    const records = auditService.getAuditTrail({ userId, action, resourceType, limit });
    const stats = auditService.getLedgerStats();
    return res.json({ records, count: records.length, stats });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.verifyAuditIntegrity = (req, res) => {
  try {
    const integrity = auditService.verifyLedgerIntegrity();
    return res.json(integrity);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// ==================== DEAD LETTER QUEUE (DLQ) ====================

exports.getDlqEntries = (req, res) => {
  try {
    const { status, destination } = req.query;
    const entries = dlqService.query({ status, destination });
    const metrics = dlqService.getMetrics();
    return res.json({ entries, metrics });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.purgeDlqResolved = (req, res) => {
  try {
    const status = req.query.status || 'resolved';
    const removedCount = dlqService.purge(status);
    return res.json({ message: `Purged ${removedCount} ${status} DLQ entries`, removedCount });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

// ==================== ALERT SILENCING WINDOWS ====================

exports.listSilences = (req, res) => {
  try {
    const { status, deviceId } = req.query;
    const silences = silenceService.listSilences({ status, deviceId });
    const metrics = silenceService.getMetrics();
    return res.json({ silences, metrics });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.createSilence = (req, res) => {
  try {
    const { matchers, startTime, endTime, durationMs, reason } = req.body;
    const createdBy = req.body.createdBy || req.headers['x-user-id'] || 'operator';
    const silence = silenceService.createSilence({
      matchers,
      startTime,
      endTime,
      durationMs,
      reason,
      createdBy
    });
    auditService.logAction({
      userId: createdBy,
      userRole: req.headers['x-user-role'] || 'operator',
      action: 'SILENCE_CREATED',
      resourceType: 'silence',
      resourceId: silence.id,
      details: { matchers, reason },
      clientIp: req.ip || '127.0.0.1'
    });
    return res.status(201).json({ message: 'Maintenance silence window created', silence });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

exports.cancelSilence = (req, res) => {
  try {
    const { id } = req.params;
    const result = silenceService.cancelSilence(id);
    return res.json({ message: 'Silence window cancelled', ...result });
  } catch (err) {
    return res.status(404).json({ error: err.message });
  }
};

// ==================== WEBSOCKET HUB METRICS ====================

exports.getWebSocketMetrics = (req, res) => {
  try {
    const metrics = websocketHub.getMetrics();
    return res.json({ hub: 'NexusFlow Realtime Pub/Sub', metrics });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
