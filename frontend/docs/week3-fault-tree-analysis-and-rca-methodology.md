# NexusFlow — Fault Tree Analysis (FTA) & Root Cause Analysis Methodology
**Document Reference:** NF-DOC-W3-RCA-001  
**Author:** Harshitha (Frontend Analytics & Visualizations Lead)  
**Organization:** Infotact Solutions (Electronic City, Bengaluru, Karnataka, PIN 560100)  
**Project:** NexusFlow: Visual IoT Telemetry & Rule Engine  
**Internship ID:** ITS/WEB/1849 (Koneti Manikanth)  
**Review Date:** 30 November 2026  
**Status:** Approved & Merged into `main`  

---

## 1. Executive Summary & Regulatory Purpose

When an industrial threshold breach occurs (e.g. Primary Blower Motor Overheat), identifying the root cause quickly is essential to prevent secondary component failures. NexusFlow integrates **Quantitative Fault Tree Analysis (FTA)** conforming to:
1. **IEC 61025:** Fault tree analysis (FTA).
2. **SAE ARP4761:** Guidelines and Methods for Conducting Safety Assessment.
3. **MIL-STD-1629A:** Procedures for Performing a Failure Mode, Effects and Criticality Analysis (FMECA).

---

## 2. Mathematical Formulations

### 2.1 Boolean Gate Probability Calculus
For independent basic events $\{E_1, E_2, \dots, E_n\}$ with probabilities $P(E_i)$:
- **OR Gate (Any failure causes top event):**
  $$P(\text{OR}) = 1 - \prod_{i=1}^n (1 - P(E_i))$$
- **AND Gate (All failures required concurrently):**
  $$P(\text{AND}) = \prod_{i=1}^n P(E_i)$$

### 2.2 Birnbaum Importance Measure (BIM)
The Birnbaum structural importance of event $i$ measures the sensitivity of the system top event probability to the occurrence of component $i$:
$$I_B(i) = \frac{\partial P_{\text{Top}}}{\partial P(E_i)} = P(\text{Top} \mid E_i \text{ occurs}) - P(\text{Top} \mid E_i \text{ does not occur})$$
For an OR gate structure:
$$I_B(i) = \prod_{j \neq i}^n (1 - P(E_j))$$

### 2.3 Risk Priority Number (RPN)
$$\text{RPN} = \text{Severity} \times \text{Occurrence} \times \text{Detection}$$
Where each scale is scored from $1$ to $10$.

---

## 3. UI Widget Integration: `RootCauseAnalysisWidget.jsx`

1. **Top Event Probability:** Real-time synthesis of cumulative failure risk.
2. **Birnbaum Sensitivity Ranking:** Sorted visual bars showing the highest-leverage maintenance targets.
3. **FMEA Risk Priority Scoring:** Normalized categorization (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`).
4. **Prescriptive Guidance Banner:** Generates actionable remediation steps for OCC technicians.

Signed: Harshitha, Frontend Analytics Lead, Infotact Solutions
