/**
 * NexusFlow — Week 4 Frontend Mathematical & Analytics Automated Verification Suite
 * Author: Harshitha (Frontend Analytics & Visualizations Lead)
 * Organization: Infotact Solutions
 * Internship Reference: ITS/WEB/1849
 * Milestone: Week 4 - Analytical Precision & Final QA Verification
 */

import assert from 'node:assert/strict';
import {
  calculateMTTA,
  calculateMTTR,
  calculateSLACompliance
} from '../src/utils/incidentMetricsMath.js';
import {
  computeDFT,
  evaluateVibrationSeverity
} from '../src/utils/spectralMath.js';
import {
  calculateACPower,
  calculateEnergyKWh
} from '../src/utils/energyAnalyticsMath.js';
import {
  calculateLinearDegradationSlope,
  calculateLinearRUL,
  calculateWeibullFailureProbability
} from '../src/utils/predictiveRulMath.js';
import {
  calculateCovarianceMatrix,
  calculateFirstPrincipalComponent,
  calculateSensorFusionHealth
} from '../src/utils/sensorFusionMath.js';
import {
  calculateAndGateProbability,
  calculateOrGateProbability,
  calculateBirnbaumImportance,
  calculateRPN
} from '../src/utils/faultTreeMath.js';
import {
  forecastHoltLinear,
  estimateSlaBreachRisk
} from '../src/utils/slaForecastingMath.js';

console.log('🧪 Starting NexusFlow Week 4 Frontend Analytics Mathematical Verification...\n');

let passed = 0;
const total = 7;

function verify(name, fn) {
  try {
    fn();
    console.log(`  ✅ PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ❌ FAIL: ${name}`);
    console.error(`     ${err.message}`);
    process.exitCode = 1;
  }
}

// 1. Incident Metrics (MTTA, MTTR, SLA)
verify('Incident Kinetics (MTTA, MTTR, SLA Compliance) compute accurately', () => {
  const base = Date.UTC(2026, 11, 24, 10, 0, 0);
  const incidents = [
    { createdAt: base, acknowledgedAt: base + 10 * 60000, resolvedAt: base + 20 * 60000 },
    { createdAt: base, acknowledgedAt: base + 20 * 60000, resolvedAt: base + 40 * 60000 }
  ];
  assert.equal(calculateMTTA(incidents).mttaMinutes, 15.0);
  assert.equal(calculateMTTR(incidents).mttrMinutes, 30.0);
  assert.equal(calculateSLACompliance(incidents, 30).complianceRate, 50.0);
});

// 2. DFT Spectral Math & ISO 10816 Vibration
verify('DFT Spectrum & ISO 10816 Vibration zones match expected engineering bounds', () => {
  const signal = Array.from({ length: 32 }, (_, i) => Math.sin((2 * Math.PI * 4 * i) / 32));
  const dft = computeDFT(signal, 320);
  assert.ok(dft.frequencies.length > 0 && dft.peakFrequency > 0);
  assert.equal(evaluateVibrationSeverity(0.5, 'class_2').zone, 'A');
  assert.equal(evaluateVibrationSeverity(9.5, 'class_2').zone, 'D');
});

// 3. AC Power & Energy Metering
verify('AC Active/Apparent/Reactive Power & kWh equations match IEEE 1459 definitions', () => {
  const power = calculateACPower(400, 10, 0.9);
  assert.equal(power.apparentPowerKva, 4.0);
  assert.equal(power.activePowerKw, 3.6);
  assert.ok(power.reactivePowerKvar > 1.7);
  assert.equal(calculateEnergyKWh(3.6, 5), 18.0);
});

// 4. Predictive RUL & Weibull Hazard
verify('OLS Linear RUL regression & Weibull cumulative hazard evaluate properly', () => {
  const ols = calculateLinearDegradationSlope([
    { time: 0, degradation: 1.0 },
    { time: 10, degradation: 2.0 },
    { time: 20, degradation: 3.0 }
  ]);
  assert.equal(ols.slope, 0.1);
  assert.equal(ols.rSquared, 1);

  const rul = calculateLinearRUL(4.0, 7.0, 0.1);
  assert.equal(rul.rulHours, 30);

  const risk = calculateWeibullFailureProbability(10000, 10000, 2.5);
  assert.ok(Math.abs(risk - 0.6321) < 0.001);
});

// 5. Multivariate Sensor Fusion & PCA
verify('Covariance Matrix, PC1 Power Iteration & RMS Health Index compute consistently', () => {
  const cov = calculateCovarianceMatrix([
    [10, 20],
    [20, 40],
    [30, 60]
  ]);
  const pca = calculateFirstPrincipalComponent(cov);
  assert.equal(pca.eigenvector.length, 2);
  assert.ok(pca.eigenvalue > 0);

  const fusion = calculateSensorFusionHealth([52, 1.8], [52, 1.8], [10, 2]);
  assert.equal(fusion.healthScore, 100);
  assert.equal(fusion.isAnomaly, false);
});

// 6. Fault Tree Analysis (FTA) & FMEA RPN
verify('Boolean Fault Tree gates (AND/OR), Birnbaum importance & RPN bounds validate cleanly', () => {
  assert.equal(calculateAndGateProbability([0.5, 0.2]), 0.1);
  assert.equal(calculateOrGateProbability([0.2, 0.2]), 0.36);

  const bim = calculateBirnbaumImportance([
    { id: 'A', name: 'Mode A', probability: 0.2 },
    { id: 'B', name: 'Mode B', probability: 0.5 }
  ]);
  assert.equal(bim[0].id, 'B');
  assert.equal(calculateRPN(8, 5, 5).rpn, 200);
  assert.equal(calculateRPN(8, 5, 5).riskLevel, 'CRITICAL');
});

// 7. Holt Double Exponential Smoothing SLA Forecast
verify('Holt Linear Trend forecast & SLA breach risk estimation operate monotonically', () => {
  const holt = forecastHoltLinear([10, 12, 14, 16, 18, 20], 4);
  assert.equal(holt.forecast.length, 4);
  assert.ok(holt.trend > 1.5);
  assert.ok(holt.forecast[3] > 20);

  const risk = estimateSlaBreachRisk(holt.forecast, 21, 1.5);
  assert.ok(risk.stepsToBreach !== null);
  assert.ok(risk.breachProbability > 50);
});

console.log(`\n========================================`);
console.log(`Frontend Math Verification: ${passed}/${total} Suites Passed`);
console.log(`========================================\n`);

if (passed !== total) {
  process.exit(1);
}
