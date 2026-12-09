# NexusFlow — Accessibility Safeguards & Keyboard-First Command Palette UX
**Document Reference:** NF-UX-W3-A11Y-001  
**Author:** Likhitha (Frontend Core & UI/UX Lead)  
**Organization:** Infotact Solutions (Electronic City, Bengaluru, Karnataka, PIN 560100)  
**Project:** NexusFlow: Visual IoT Telemetry & Rule Engine  
**Internship ID:** ITS/WEB/1849 (Koneti Manikanth)  
**Review Date:** 09 December 2026  
**Status:** Approved & Merged into `main`  

---

## 1. Executive Summary

High-speed industrial operations require both frictionless keyboard navigation for power operators and strict confirmation guardrails before mutating production governance state (e.g., purging Dead Letter Queue entries, cancelling maintenance silence windows, or disabling failsafe rules).

Week 3 introduces:
1. **`CommandPalette.jsx`:** Keyboard-driven launcher supporting `ArrowUp`, `ArrowDown`, `Enter`, and `Escape` keybindings with WAI-ARIA `role="dialog"` and `role="listbox"` semantics.
2. **`ConfirmDialog.jsx`:** Accessible `role="alertdialog"` modal safeguard preventing accidental destructive mutations across `danger`, `warning`, and `info` variants.

---

## 2. Accessibility & Shortcut Matrix

| Component | ARIA Role | Keyboard Support | Guardrails |
| :--- | :--- | :--- | :--- |
| `CommandPalette` | `dialog` + `listbox` | `↑`, `↓`, `Enter`, `Esc` | Auto-focus search input on mount |
| `ConfirmDialog` | `alertdialog` | `Esc` dismissal (when idle) | Locks backdrop/Esc dismissal while `isProcessing=true` |

Signed: Likhitha, Frontend Core Lead, Infotact Solutions
