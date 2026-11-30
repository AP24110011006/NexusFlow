# NexusFlow — Real-Time WebSocket Telemetry Streaming Architecture
**Document Reference:** NF-ARCH-W3-WS-001  
**Author:** Koneti Manikanth (Backend Lead & Architect)  
**Organization:** Infotact Solutions (Electronic City, Bengaluru, Karnataka, PIN 560100)  
**Project:** NexusFlow: Visual IoT Telemetry & Rule Engine  
**Internship ID:** ITS/WEB/1849  
**Review Date:** 30 November 2026  
**Status:** Approved & Merged into `main`  

---

## 1. Executive Summary & Purpose

In mission-critical industrial IoT monitoring, polling-based HTTP mechanisms create unsustainable server load and latency jitter exceeding $500\text{ ms}$. NexusFlow's **Real-Time WebSocket Streaming & Subscription Hub** (`backend/services/websocketService.js`) delivers sub-50ms telemetry fanout and event notifications to operator consoles with:
1. **Topic-Based Pub/Sub Channel Architecture:** Fine-grained subscriptions (`telemetry:<deviceId>`, `alerts:<severity>`, `escalation:<id>`).
2. **Channel-Isolated Broadcasts:** O(1) subscriber lookup preventing broadcast storms.
3. **Heartbeat & Dead Connection Sweepers:** Active ping-pong monitoring and automated pruning of ungracefully terminated TCP sockets.

---

## 2. Topic Taxonomy & Broadcast Mechanics

```
                             [ Ingestion Pipeline ]
                                       │
                                       ▼
                         [ WebSocket Hub Dispatcher ]
                                       │
             ┌─────────────────────────┼─────────────────────────┐
             ▼                         ▼                         ▼
   Channel: telemetry:SEN-01    Channel: alerts:critical   Channel: escalations
             │                         │                         │
             ▼                         ▼                         ▼
     [ Frontend Gauges ]        [ Incident Scorecard ]     [ Operator Console ]
```

### Supported Channel Formats:
- `telemetry:<deviceId>`: High-frequency sub-second sensor packets for a specific hardware target.
- `alerts:<severity>`: Real-time broadcast of newly evaluated rule breaches (`critical`, `warning`, `info`).
- `escalations:active`: State transitions for multi-tier SLA progression and operator acknowledgments.
- `broadcast`: Global system-wide notices (maintenance alerts, firmware updates).

---

## 3. Connection Lifecycle & Fault Resilience

1. **Registration:** Generates an opaque `clientId` (`ws_<epoch>_<hex>`), records client IP, initializes channel set, and updates connection metrics.
2. **Heartbeat Protocol:** Client sends periodic heartbeat pings; server updates `lastSeen`.
3. **Dead Connection Sweeping:** Background timer calls `sweepDeadConnections()`. Any client exceeding `clientTimeoutMs` (default $60\text{ s}$) is automatically terminated, unsubscribed from all channels, and removed from memory.

---

## 4. Verification & Automated Test Matrix

Validated via 6 automated unit tests (`backend/tests/websocketService.test.js`):
1. Client registration and ID generation.
2. Channel subscription management and membership tracking.
3. Selective channel message delivery and isolation.
4. Channel unsubscription and suppression of further messages.
5. Inactive client timeout sweeping and TCP termination.
6. Real-time metric accounting (active clients, active channels, total delivered).

Signed: Koneti Manikanth, Backend Lead & Architect, Infotact Solutions
