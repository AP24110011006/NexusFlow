/**
 * NexusFlow — SlaForecastWidget UI Component
 * Author: Harshitha (Frontend Analytics & Visualizations Lead)
 * Organization: Infotact Solutions
 * Internship Reference: ITS/WEB/1849
 * Milestone: Week 3 - SLA Risk & Incident Capacity Forecasting
 */

import React, { useMemo, useState } from 'react';
import { forecastHoltLinear, estimateSlaBreachRisk } from '../../utils/slaForecastingMath';

const WORKLOAD_STREAMS = [
  {
    id: 'mttr_line_a',
    name: 'Plant Line A — Incident MTTR (min)',
    slaLimit: 18,
    unit: 'min',
    history: [9.2, 10.4, 11.1, 12.6, 13.8, 15.2]
  },
  {
    id: 'dlq_backlog',
    name: 'Webhook Dispatcher DLQ Depth (msgs)',
    slaLimit: 120,
    unit: 'msgs',
    history: [28, 35, 44, 58, 72, 86]
  },
  {
    id: 'ingest_latency',
    name: 'Broker P95 Ingestion Latency (ms)',
    slaLimit: 50,
    unit: 'ms',
    history: [18.5, 20.1, 21.0, 22.4, 23.1, 24.0]
  }
];

export const SlaForecastWidget = ({ className = '' }) => {
  const [selectedId, setSelectedId] = useState('mttr_line_a');

  const stream = useMemo(
    () => WORKLOAD_STREAMS.find((s) => s.id === selectedId) || WORKLOAD_STREAMS[0],
    [selectedId]
  );

  const model = useMemo(() => forecastHoltLinear(stream.history, 6), [stream]);
  const risk = useMemo(() => estimateSlaBreachRisk(model.forecast, stream.slaLimit), [model, stream]);

  const badgeStyle = useMemo(() => {
    if (risk.riskTier === 'CRITICAL') return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
    if (risk.riskTier === 'HIGH') return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    if (risk.riskTier === 'MODERATE') return 'bg-sky-500/20 text-sky-300 border-sky-500/40';
    return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
  }, [risk.riskTier]);

  const maxBar = Math.max(stream.slaLimit * 1.15, ...model.forecast);

  return (
    <div className={`p-5 rounded-2xl border border-slate-700 bg-slate-900/90 text-slate-100 shadow-xl backdrop-blur-md ${className}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
            <h3 className="font-semibold text-base text-slate-100">Predictive SLA Breach & Capacity Forecast</h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Holt Double Exponential Smoothing Horizon (+6 Intervals)
          </p>
        </div>

        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          aria-label="Select Workload Stream"
          className="bg-slate-800 text-xs text-slate-200 border border-slate-700 rounded-lg px-3 py-1.5 focus:outline-none focus:border-amber-500"
        >
          {WORKLOAD_STREAMS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Top KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 my-4">
        <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60">
          <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">SLA Breach Probability</div>
          <div className="mt-1 flex items-center space-x-2.5">
            <span className="text-2xl font-bold font-mono text-amber-400">{risk.breachProbability}%</span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${badgeStyle}`}>
              {risk.riskTier}
            </span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60">
          <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Trend Velocity</div>
          <div className="mt-1 text-2xl font-bold font-mono text-sky-400">
            {model.trend >= 0 ? `+${model.trend.toFixed(2)}` : model.trend.toFixed(2)}
            <span className="text-xs text-slate-500 font-normal ml-1">{stream.unit} / step</span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60">
          <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Estimated Breach ETA</div>
          <div className="mt-1 text-2xl font-bold font-mono text-slate-200">
            {risk.stepsToBreach ? `T + ${risk.stepsToBreach} steps` : 'No Breach'}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">SLA Ceiling: {stream.slaLimit} {stream.unit}</div>
        </div>
      </div>

      {/* Forecast Bars */}
      <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/40">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
          <span className="font-semibold uppercase tracking-wider text-slate-300">6-Step Forward Projection</span>
          <span className="font-mono text-rose-400">SLA Threshold: {stream.slaLimit} {stream.unit}</span>
        </div>

        <div className="grid grid-cols-6 gap-2 items-end h-28 pt-2">
          {model.forecast.map((val, idx) => {
            const pct = Math.min(100, Math.round((val / maxBar) * 100));
            const breached = val >= stream.slaLimit;
            return (
              <div key={idx} className="flex flex-col items-center h-full justify-end space-y-1">
                <span className={`text-[10px] font-mono ${breached ? 'text-rose-400 font-bold' : 'text-slate-400'}`}>
                  {val}
                </span>
                <div className="w-full bg-slate-800/70 rounded-t-md h-20 flex items-end overflow-hidden">
                  <div
                    className={`w-full transition-all duration-300 rounded-t-md ${
                      breached ? 'bg-rose-500' : 'bg-sky-500/80'
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <span className="text-[10px] text-slate-500 font-mono">+{idx + 1}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SlaForecastWidget;
