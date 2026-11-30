/**
 * NexusFlow — RootCauseAnalysisWidget UI Component
 * Author: Harshitha (Frontend Analytics & Visualizations Lead)
 * Organization: Infotact Solutions
 * Internship Reference: ITS/WEB/1849
 * Milestone: Week 3 - Root Cause Analysis (RCA) & Fault Tree Synthesis
 */

import React, { useMemo, useState } from 'react';
import {
  calculateOrGateProbability,
  calculateBirnbaumImportance,
  calculateRPN
} from '../../utils/faultTreeMath';

const INITIAL_FAILURE_MODES = [
  { id: 'FM-COOL-01', name: 'Coolant Flow Loss', probability: 0.18, severity: 8, detection: 4 },
  { id: 'FM-BEAR-02', name: 'Bearing Mechanical Jam', probability: 0.12, severity: 9, detection: 3 },
  { id: 'FM-ELEC-03', name: 'Overcurrent Winding Heat', probability: 0.08, severity: 7, detection: 2 },
  { id: 'FM-VENT-04', name: 'Ventilation Shroud Clog', probability: 0.25, severity: 6, detection: 5 }
];

export const RootCauseAnalysisWidget = ({ className = '' }) => {
  const [modes, setModes] = useState(INITIAL_FAILURE_MODES);

  // Top event failure probability: P(Motor Overheat) = OR gate of failure modes
  const topProbability = useMemo(() => {
    return calculateOrGateProbability(modes.map((m) => m.probability));
  }, [modes]);

  // Birnbaum ranking
  const bimRanking = useMemo(() => {
    return calculateBirnbaumImportance(modes);
  }, [modes]);

  // Leading root cause
  const leadingCause = bimRanking[0] || null;

  const topRpn = useMemo(() => {
    if (!leadingCause) return { rpn: 0, riskLevel: 'LOW' };
    const mode = modes.find((m) => m.id === leadingCause.id);
    return calculateRPN(mode ? mode.severity : 7, Math.round(leadingCause.probability * 10), mode ? mode.detection : 4);
  }, [leadingCause, modes]);

  return (
    <div className={`p-5 rounded-2xl border border-slate-700 bg-slate-900/90 text-slate-100 shadow-xl backdrop-blur-md ${className}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-2">
        <div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400 animate-pulse" />
            <h3 className="font-semibold text-base text-slate-100">Root Cause Analysis & Fault Tree Synthesis</h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            IEC 61025 Fault Tree Analysis & Birnbaum Importance Ranking
          </p>
        </div>

        {/* Top Event Probability Pill */}
        <div className="flex items-center space-x-2 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400">P(Top Event):</span>
          <span className="font-mono text-sm font-bold text-rose-400">
            {(topProbability * 100).toFixed(1)}%
          </span>
        </div>
      </div>

      {/* Main KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 my-4">
        {/* Leading Root Cause */}
        <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60">
          <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
            Primary Root Cause
          </div>
          <div className="mt-1 font-semibold text-sm text-sky-300">
            {leadingCause ? leadingCause.name : 'None'}
          </div>
          <div className="text-[11px] text-slate-500 mt-1 font-mono">
            Birnbaum Index: {leadingCause ? leadingCause.bim : 0}
          </div>
        </div>

        {/* Risk Priority Number (RPN) */}
        <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60">
          <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
            Risk Priority (FMEA)
          </div>
          <div className="mt-1 flex items-baseline space-x-2">
            <span className="text-2xl font-bold font-mono text-amber-400">{topRpn.rpn}</span>
            <span className="text-xs text-slate-500">/ 1000 max</span>
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            Classification: <strong className="text-amber-300">{topRpn.riskLevel}</strong>
          </div>
        </div>

        {/* Mitigation Priority */}
        <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60">
          <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
            Cut Set Reliability
          </div>
          <div className="mt-1 text-2xl font-bold font-mono text-emerald-400">
            {((1 - topProbability) * 100).toFixed(1)}%
          </div>
          <div className="text-[10px] text-slate-500 mt-1">4 Parallel Failure Modes</div>
        </div>
      </div>

      {/* Birnbaum Contribution Ranking */}
      <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/40 space-y-3">
        <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
          Failure Mode Sensitivity Ranking (Birnbaum Structural Importance)
        </div>

        <div className="space-y-2.5">
          {bimRanking.map((item, idx) => (
            <div key={item.id} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">
                  #{idx + 1} {item.name}
                </span>
                <span className="font-mono text-slate-300">
                  {item.relativeContribution}% impact (P = {(item.probability * 100).toFixed(0)}%)
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    idx === 0 ? 'bg-rose-500' : idx === 1 ? 'bg-amber-400' : 'bg-sky-400'
                  }`}
                  style={{ width: `${item.relativeContribution}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Prescriptive RCA Mitigation Card */}
      <div className="mt-4 p-3 rounded-lg border border-rose-500/20 bg-rose-950/20 flex items-start space-x-2.5 text-xs">
        <svg className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <div className="text-slate-300">
          <strong className="text-rose-300 font-semibold">Automated RCA Prescriptive Guidance:</strong> Inspection
          shows <span className="text-white font-semibold">{leadingCause ? leadingCause.name : 'primary subsystem'}</span> accounts
          for <span className="text-rose-400 font-bold">{leadingCause ? leadingCause.relativeContribution : 0}%</span> of total
          overheat risk. Prioritize cleaning blower inlet filters to restore air permeability.
        </div>
      </div>
    </div>
  );
};

export default RootCauseAnalysisWidget;
