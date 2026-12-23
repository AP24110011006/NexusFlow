# NexusFlow — Week 3 Frontend Analytics Deliverables Comprehensive Report
**Project Name:** NexusFlow: Visual IoT Telemetry & Rule Engine  
**Internship Role:** Frontend Analytics & Visualizations Lead  
**Author:** Harshitha (Analytics Lead)  
**Client / Evaluator:** Infotact Solutions (Electronic City, Bengaluru, Karnataka, PIN 560100)  
**Milestone Period:** Week 3 (24 November 2026 – 09 December 2026)  
**Supervisor / HR:** Ms. Jyotirmayee Behera (HR Manager)

---

## 1. Executive Summary

During **Week 3**, the Frontend Analytics & Data Visualizations track transformed NexusFlow from descriptive telemetry charts into a full **Industrial Prognostics, Diagnostics & Sustainability Suite**. Seven statistical and engineering mathematical modules were implemented alongside seven interactive dashboard widgets and scientific methodology whitepapers.

---

## 2. Delivered Week 3 Mathematical Libraries & Widgets

| Mathematical Utility (`frontend/src/utils/`) | Visualization Widget (`frontend/src/components/widgets/`) | Industrial Standard / Formulation |
| :--- | :--- | :--- |
| `incidentMetricsMath.js` | `IncidentResponseScorecard.jsx` | MTTA, MTTR, SLA compliance funnel, escalation latency |
| `spectralMath.js` | `VibrationSpectrogramWidget.jsx` | Discrete Fourier Transform (DFT), ISO 10816 vibration zones |
| `energyAnalyticsMath.js` | `EnergySustainabilityWidget.jsx` | AC power ($P = V \cdot I \cdot \cos\theta$), CEA carbon factor ($0.82\text{ kg/kWh}$), ToD tariff |
| `predictiveRulMath.js` | `PredictiveMaintenanceWidget.jsx` | OLS linear degradation RUL, Weibull 2-parameter hazard $F(t)$, ISO 13374 |
| `sensorFusionMath.js` | `SensorFusionWidget.jsx` | Multivariate covariance matrix, PCA power iteration ($\lambda_1$), RMS divergence |
| `faultTreeMath.js` | `RootCauseAnalysisWidget.jsx` | IEC 61025 Boolean AND/OR gates, Birnbaum structural importance, FMEA RPN |
| `slaForecastingMath.js` | `SlaForecastWidget.jsx` | Holt Double Exponential Smoothing ($L_t, T_t$), SLA breach probability |

---

## 3. Technical Whitepapers Authored

- [`frontend/docs/week3-incident-response-and-sla-analytics.md`](file:///c:/NexusFlow/frontend/docs/week3-incident-response-and-sla-analytics.md)
- [`frontend/docs/week3-vibration-spectral-analysis-methodology.md`](file:///c:/NexusFlow/frontend/docs/week3-vibration-spectral-analysis-methodology.md)
- [`frontend/docs/week3-energy-and-carbon-analytics-methodology.md`](file:///c:/NexusFlow/frontend/docs/week3-energy-and-carbon-analytics-methodology.md)
- [`frontend/docs/week3-predictive-maintenance-and-rul-analytics-methodology.md`](file:///c:/NexusFlow/frontend/docs/week3-predictive-maintenance-and-rul-analytics-methodology.md)
- [`frontend/docs/week3-multivariate-sensor-fusion-and-pca-methodology.md`](file:///c:/NexusFlow/frontend/docs/week3-multivariate-sensor-fusion-and-pca-methodology.md)
- [`frontend/docs/week3-fault-tree-analysis-and-rca-methodology.md`](file:///c:/NexusFlow/frontend/docs/week3-fault-tree-analysis-and-rca-methodology.md)
- [`frontend/docs/week3-sla-forecasting-and-capacity-planning.md`](file:///c:/NexusFlow/frontend/docs/week3-sla-forecasting-and-capacity-planning.md)

---

## 4. Verification & Build Sign-Off

- All utilities and widgets are cleanly unified in `frontend/src/utils/index.js` and `frontend/src/components/widgets/index.js`, and mounted live inside `frontend/src/pages/Analytics.jsx`.
- Verified via Vite v5.4.21 production build (**0 errors, 0 warnings**).

*Prepared and Submitted by:*  
**Harshitha**  
Frontend Analytics & Visualizations Lead  
Infotact Solutions  
Date: 23 December 2026
