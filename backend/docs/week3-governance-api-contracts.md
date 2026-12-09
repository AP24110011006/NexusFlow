# NexusFlow — Week 3 Governance & Compliance API Contracts
**Document Reference:** NF-API-W3-GOV-001  
**Author:** Koneti Manikanth (Backend Lead & Architect)  
**Organization:** Infotact Solutions (Electronic City, Bengaluru, Karnataka, PIN 560100)  
**Project:** NexusFlow: Visual IoT Telemetry & Rule Engine  
**Internship ID:** ITS/WEB/1849  
**Review Date:** 09 December 2026  
**Base URL:** `/api/governance`  

---

## 1. Overview

The `/api/governance` router (`backend/routes/governanceRoutes.js`) exposes RESTful operational controls for all Week 3 enterprise subsystems, guarded by declarative RBAC middleware (`rbacService.requirePermission` / `requireRole`) and recorded in the SHA-256 tamper-evident audit ledger.

---

## 2. Endpoint Reference Matrix

| Method | Endpoint | Required Permission / Role | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/governance/escalations` | `escalation:read` | List active multi-tier SLA escalations and severity breakdown |
| `POST` | `/api/governance/escalations/:alertId/acknowledge` | `escalation:acknowledge` | Acknowledge an escalating alert and write a ledger block |
| `GET` | `/api/governance/rbac/roles/:role` | Public / Authenticated | Inspect permission capabilities for `admin`, `operator`, `auditor`, `viewer` |
| `POST` | `/api/governance/rbac/assign` | Role: `admin` | Dynamically reassign user role and audit action |
| `GET` | `/api/governance/audit` | `audit:read` | Query cryptographic ledger blocks by `userId`, `action`, `resourceType` |
| `GET` | `/api/governance/audit/verify` | `audit:read` | Run full SHA-256 chain validation across all ledger blocks |
| `GET` | `/api/governance/dlq` | Role: `admin`, `operator` | Inspect Dead Letter Queue items (`pending_retry`, `poisoned`, `resolved`) |
| `DELETE` | `/api/governance/dlq/purge` | Role: `admin` | Purge resolved or poisoned DLQ records |
| `GET` | `/api/governance/silences` | `alert:read` | List scheduled maintenance silence windows |
| `POST` | `/api/governance/silences` | `alert:acknowledge` | Create regex/wildcard silence window and log to audit trail |
| `DELETE` | `/api/governance/silences/:id` | `alert:resolve` | Manually revoke an active maintenance silence window |
| `GET` | `/api/governance/websocket/metrics` | Public / Authenticated | Retrieve active WebSocket clients, subscribed channels, and delivery counts |

---

## 3. Sample Responses

### `GET /api/governance/audit/verify`
```json
{
  "valid": true,
  "totalBlocks": 14,
  "latestHash": "8f29e0c1a4b67..."
}
```

Signed: Koneti Manikanth, Backend Lead & Architect, Infotact Solutions
