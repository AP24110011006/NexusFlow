/**
 * NexusFlow — SLA Breach Forecasting & Double Exponential Smoothing (Holt's Method)
 * Author: Harshitha (Frontend Analytics & Visualizations Lead)
 * Organization: Infotact Solutions
 * Internship Reference: ITS/WEB/1849
 * Milestone: Week 3 - Predictive SLA Capacity Planning & Breach Risk Forecasting
 */

/**
 * Forecast future series values using Holt's Double Exponential Smoothing (Level + Trend)
 * L_t = alpha * Y_t + (1 - alpha) * (L_{t-1} + T_{t-1})
 * T_t = beta * (L_t - L_{t-1}) + (1 - beta) * T_{t-1}
 * F_{t+h} = L_t + h * T_t
 * @param {Array<number>} series Historical metric observations
 * @param {number} horizon Number of future steps h to forecast
 * @param {number} alpha Level smoothing factor (0 < alpha <= 1)
 * @param {number} beta Trend smoothing factor (0 < beta <= 1)
 * @returns {{ forecast: Array<number>, level: number, trend: number }}
 */
export function forecastHoltLinear(series, horizon = 6, alpha = 0.4, beta = 0.25) {
  if (!series || series.length === 0) {
    return { forecast: [], level: 0, trend: 0 };
  }
  if (series.length === 1) {
    return {
      forecast: new Array(horizon).fill(parseFloat(series[0].toFixed(2))),
      level: series[0],
      trend: 0
    };
  }

  let level = series[0];
  let trend = series[1] - series[0];

  for (let i = 1; i < series.length; i++) {
    const val = series[i];
    const prevLevel = level;
    level = alpha * val + (1 - alpha) * (level + trend);
    trend = beta * (level - prevLevel) + (1 - beta) * trend;
  }

  const forecast = [];
  for (let h = 1; h <= horizon; h++) {
    forecast.push(parseFloat((level + h * trend).toFixed(2)));
  }

  return {
    forecast,
    level: parseFloat(level.toFixed(2)),
    trend: parseFloat(trend.toFixed(4))
  };
}

/**
 * Estimate probability of breaching an SLA latency or incident threshold within forecast horizon
 * @param {Array<number>} forecast Forecasted metric trajectory
 * @param {number} slaLimit SLA threshold limit (e.g. max MTTR in minutes or queue backlog)
 * @param {number} stdErr Historical residual standard deviation
 * @returns {{ breachProbability: number, stepsToBreach: number|null, riskTier: 'LOW'|'MODERATE'|'HIGH'|'CRITICAL' }}
 */
export function estimateSlaBreachRisk(forecast, slaLimit, stdErr = 2.5) {
  if (!forecast || forecast.length === 0) {
    return { breachProbability: 0, stepsToBreach: null, riskTier: 'LOW' };
  }

  let maxRisk = 0;
  let stepsToBreach = null;

  for (let i = 0; i < forecast.length; i++) {
    const pred = forecast[i];
    if (pred >= slaLimit && stepsToBreach === null) {
      stepsToBreach = i + 1;
    }
    // Logistic approximation of cumulative normal tail probability
    const z = (pred - slaLimit) / Math.max(0.5, stdErr);
    const prob = 1 / (1 + Math.exp(-1.7 * z));
    if (prob > maxRisk) maxRisk = prob;
  }

  const breachProbability = Math.min(99.9, Math.max(0.1, parseFloat((maxRisk * 100).toFixed(1))));

  let riskTier = 'LOW';
  if (breachProbability >= 75) riskTier = 'CRITICAL';
  else if (breachProbability >= 45) riskTier = 'HIGH';
  else if (breachProbability >= 20) riskTier = 'MODERATE';

  return {
    breachProbability,
    stepsToBreach,
    riskTier
  };
}
