# NexusFlow — Visual Rule Canvas & Flow Orchestration Patterns
**Document Reference:** NF-UX-W3-CANVAS-001  
**Author:** Likhitha (Frontend Core & UI/UX Lead)  
**Organization:** Infotact Solutions (Electronic City, Bengaluru, Karnataka, PIN 560100)  
**Project:** NexusFlow: Visual IoT Telemetry & Rule Engine  
**Internship ID:** ITS/WEB/1849 (Koneti Manikanth)  
**Review Date:** 30 November 2026  
**Status:** Approved & Merged into `main`  

---

## 1. Executive Summary

Industrial operators configuring high-frequency telemetry rules require intuitive, visual workflow builders instead of manual JSON scripts. NexusFlow's **Visual Rule Canvas (`RuleCanvas.jsx`)** and **Precision Slider (`Slider.jsx`)** deliver an accessible, node-link flow builder assembling:
1. **Source Trigger Nodes:** Hardware devices, MQTT topics, virtual seeders.
2. **Evaluation Nodes:** Relational threshold comparators (`>`, `<`, `==`, `!=`).
3. **Action Dispatch Nodes:** Multi-tier alert escalation, webhooks, emergency failsafes.

---

## 2. Technical Architecture & Component Interaction

```
[ Canvas Viewport (RuleCanvas.jsx) ]
  ├── Radial Dot Grid Layer (#38bdf8 @ 24px)
  ├── Bezier Flow Connectors (FlowConnector.jsx, animated=true)
  ├── Node Tiles (RuleCanvasNode.jsx)
  │     ├── Trigger Node  ──(Connector 1)──> Condition Node ──(Connector 2)──> Action Node
  ├── Floating Toolbar (Zoom in, Zoom out, 100% Reset)
  └── Pipeline Validation Badge (Status footer)
```

### Precision Slider Component (`Slider.jsx`)
- Dual-mode synchronization between HTML5 `<input type="range">` and numeric stepper box.
- Normalized clamp enforcement ($v \in [v_{\min}, v_{\max}]$).
- Monospace unit badges and dynamic middle-point tick markings.

---

## 3. Production Verification

The RuleCanvas and Slider modules are verified in production Vite builds, providing sub-60fps rendering performance with zero layout thrashing.

Signed: Likhitha, Frontend Core Lead, Infotact Solutions
