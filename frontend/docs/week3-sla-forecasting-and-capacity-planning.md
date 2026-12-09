# NexusFlow — Predictive SLA Breach & Capacity Forecasting Methodology
**Document Reference:** NF-DOC-W3-SLA-FORE-001  
**Author:** Harshitha (Frontend Analytics & Visualizations Lead)  
**Organization:** Infotact Solutions (Electronic City, Bengaluru, Karnataka, PIN 560100)  
**Project:** NexusFlow: Visual IoT Telemetry & Rule Engine  
**Internship ID:** ITS/WEB/1849 (Koneti Manikanth)  
**Review Date:** 09 December 2026  
**Status:** Approved & Merged into `main`  

---

## 1. Executive Summary

Reactive SLA alerts notify operations teams only *after* a response time or queue backlog threshold has already failed. NexusFlow integrates **Holt's Double Exponential Smoothing** (`slaForecastingMath.js`) with **logistic tail-risk scoring** (`SlaForecastWidget.jsx`) to forecast impending SLA breaches up to 6 operational intervals in advance.

---

## 2. Mathematical Formulations

### 2.1 Holt's Linear Trend Equations
Given historical observations $\{Y_1, Y_2, \dots, Y_t\}$ with level smoothing $\alpha = 0.4$ and trend smoothing $\beta = 0.25$:
$$L_t = \alpha Y_t + (1 - \alpha)(L_{t-1} + T_{t-1})$$
$$T_t = \beta (L_t - L_{t-1}) + (1 - \beta) T_{t-1}$$
$$\hat{Y}_{t+h} = L_t + h \cdot T_t, \quad h \in \{1, \dots, 6\}$$

### 2.2 SLA Breach Probability
Using standardized residual distance $z_h = \frac{\hat{Y}_{t+h} - L_{\text{SLA}}}{\sigma_{\text{err}}}$:
$$P_{\text{breach}}(h) = \frac{1}{1 + \exp(-1.7 \cdot z_h)}$$

---

## 3. UI Integration

`SlaForecastWidget.jsx` visualizes the 6-interval forward trajectory against the SLA threshold ceiling, highlighting breached horizons in rose and classifying workload streams into `LOW`, `MODERATE`, `HIGH`, or `CRITICAL` risk tiers.

Signed: Harshitha, Frontend Analytics Lead, Infotact Solutions
