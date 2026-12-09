/**
 * NexusFlow — Week 3 Governance, Compliance & Fault-Tolerance API Routes
 * Author: Koneti Manikanth (Backend Lead & Architect)
 * Organization: Infotact Solutions
 * Internship Reference: ITS/WEB/1849
 * Milestone: Week 3 - Escalation, RBAC, Audit Ledger, DLQ, Silences & WebSocket Routes
 */

const express = require('express');
const router = express.Router();
const governanceController = require('../controllers/governanceController');
const rbacService = require('../services/rbacService');

// Escalation Chain Management
router.get('/escalations', rbacService.requirePermission('escalation:read'), governanceController.getActiveEscalations);
router.post('/escalations/:alertId/acknowledge', rbacService.requirePermission('escalation:acknowledge'), governanceController.acknowledgeEscalation);

// Role-Based Access Control (RBAC)
router.get('/rbac/roles/:role', governanceController.getRolePermissions);
router.post('/rbac/assign', rbacService.requireRole(['admin']), governanceController.assignUserRole);

// Cryptographic Audit Ledger
router.get('/audit', rbacService.requirePermission('audit:read'), governanceController.getAuditTrail);
router.get('/audit/verify', rbacService.requirePermission('audit:read'), governanceController.verifyAuditIntegrity);

// Dead Letter Queue (DLQ)
router.get('/dlq', rbacService.requireRole(['admin', 'operator']), governanceController.getDlqEntries);
router.delete('/dlq/purge', rbacService.requireRole(['admin']), governanceController.purgeDlqResolved);

// Alert Silencing & Maintenance Windows
router.get('/silences', rbacService.requirePermission('alert:read'), governanceController.listSilences);
router.post('/silences', rbacService.requirePermission('alert:acknowledge'), governanceController.createSilence);
router.delete('/silences/:id', rbacService.requirePermission('alert:resolve'), governanceController.cancelSilence);

// Real-Time WebSocket Streaming Hub Telemetry
router.get('/websocket/metrics', governanceController.getWebSocketMetrics);

module.exports = router;
