# NexusFlow — Frontend Governance API Client & Notification Integration Guide
**Document Reference:** NF-UX-W3-API-001  
**Author:** Likhitha (Frontend Core & UI/UX Lead)  
**Organization:** Infotact Solutions (Electronic City, Bengaluru, Karnataka, PIN 560100)  
**Project:** NexusFlow: Visual IoT Telemetry & Rule Engine  
**Internship ID:** ITS/WEB/1849 (Koneti Manikanth)  
**Review Date:** 23 December 2026  

---

## 1. API Client Bindings (`frontend/src/api/client.js`)

Week 3 extends the Axios service layer with two enterprise clients:
1. **`webhookAPI`:** CRUD and live signature-verified dispatch testing against `/api/webhooks`.
2. **`governanceAPI`:** Complete frontend bindings for `/api/governance/*`:
   - `getEscalations()` / `acknowledgeEscalation(alertId, operator)`
   - `getRolePermissions(role)` / `assignRole(userId, role)`
   - `getAuditTrail(params)` / `verifyAuditIntegrity()`
   - `getDlqEntries(params)` / `purgeDlq(status)`
   - `getSilences(params)` / `createSilence(data)` / `cancelSilence(id)`
   - `getWebSocketMetrics()`

---

## 2. Operator Notification Center (`NotificationCenter.jsx`)

Reuses the accessible `Drawer.jsx` component to display real-time escalation, maintenance silence, and audit integrity notifications with unread count badging and one-click "Mark all as read" state management.

Signed: Likhitha, Frontend Core Lead, Infotact Solutions
