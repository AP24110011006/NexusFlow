/**
 * NexusFlow — Fault Tree Analysis (FTA) & Root Cause Analysis (RCA) Mathematical Library
 * Author: Harshitha (Frontend Analytics & Visualizations Lead)
 * Organization: Infotact Solutions
 * Internship Reference: ITS/WEB/1849
 * Milestone: Week 3 - Prognostics, Fault Tree & Root Cause Analytics
 */

/**
 * Calculate AND gate probability for independent basic failure events
 * P(AND) = Product(P_i)
 * @param {Array<number>} probabilities Probabilities of input events (0 to 1)
 * @returns {number} Probability of gate output
 */
export function calculateAndGateProbability(probabilities) {
  if (!probabilities || probabilities.length === 0) return 0;
  const p = probabilities.reduce((acc, val) => acc * Math.max(0, Math.min(1, val)), 1);
  return parseFloat(p.toFixed(5));
}

/**
 * Calculate OR gate probability for independent basic failure events
 * P(OR) = 1 - Product(1 - P_i)
 * @param {Array<number>} probabilities Probabilities of input events (0 to 1)
 * @returns {number} Probability of gate output
 */
export function calculateOrGateProbability(probabilities) {
  if (!probabilities || probabilities.length === 0) return 0;
  const complementProduct = probabilities.reduce(
    (acc, val) => acc * (1 - Math.max(0, Math.min(1, val))),
    1
  );
  const p = 1 - complementProduct;
  return parseFloat(p.toFixed(5));
}

/**
 * Calculate Birnbaum Importance Measure (BIM) for each input event
 * I_B(i) = P(Top | event_i occurs) - P(Top | event_i does not occur)
 * For an OR gate of independent events: I_B(i) = Product_{j != i} (1 - P_j)
 * @param {Array<{id: string, name: string, probability: number}>} events
 * @returns {Array<{id: string, name: string, bim: number, relativeContribution: number}>}
 */
export function calculateBirnbaumImportance(events) {
  if (!events || events.length === 0) return [];

  const n = events.length;
  const results = [];

  for (let i = 0; i < n; i++) {
    let bim = 1;
    for (let j = 0; j < n; j++) {
      if (j !== i) {
        bim *= (1 - events[j].probability);
      }
    }
    results.push({
      id: events[i].id,
      name: events[i].name,
      probability: events[i].probability,
      bim: parseFloat(bim.toFixed(4))
    });
  }

  // Calculate normalized relative contribution percentage
  const totalBim = results.reduce((sum, r) => sum + r.bim, 0);
  return results.map((r) => ({
    ...r,
    relativeContribution: totalBim > 0 ? Math.round((r.bim / totalBim) * 100) : Math.round(100 / n)
  })).sort((a, b) => b.bim - a.bim);
}

/**
 * Compute Risk Priority Number (RPN) for Failure Modes and Effects Analysis (FMEA)
 * RPN = Severity * Occurrence * Detection
 * @param {number} severity 1 (negligible) to 10 (hazardous)
 * @param {number} occurrence 1 (unlikely) to 10 (almost certain)
 * @param {number} detection 1 (almost certain detection) to 10 (undetectable)
 * @returns {{ rpn: number, riskLevel: 'LOW'|'MEDIUM'|'HIGH'|'CRITICAL' }}
 */
export function calculateRPN(severity, occurrence, detection) {
  const s = Math.max(1, Math.min(10, Math.round(severity || 1)));
  const o = Math.max(1, Math.min(10, Math.round(occurrence || 1)));
  const d = Math.max(1, Math.min(10, Math.round(detection || 1)));

  const rpn = s * o * d;
  let riskLevel = 'LOW';
  if (rpn >= 200) riskLevel = 'CRITICAL';
  else if (rpn >= 120) riskLevel = 'HIGH';
  else if (rpn >= 50) riskLevel = 'MEDIUM';

  return { rpn, riskLevel };
}
