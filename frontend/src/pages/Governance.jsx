import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  BellOff,
  Inbox,
  Radio,
  CheckCircle2,
  RefreshCw,
  Plus,
  Trash2,
} from 'lucide-react';
import { governanceAPI } from '../api/client';
import {
  SegmentedControl,
  Timeline,
  ConfirmDialog,
  EmptyState,
} from '../components/common';

export default function Governance() {
  const [activeTab, setActiveTab] = useState('escalations');
  const [escalations, setEscalations] = useState([]);
  const [escStats, setEscStats] = useState({});
  const [wsMetrics, setWsMetrics] = useState({});
  const [auditRecords, setAuditRecords] = useState([]);
  const [auditIntegrity, setAuditIntegrity] = useState(null);
  const [silences, setSilences] = useState([]);
  const [dlqEntries, setDlqEntries] = useState([]);
  const [dlqMetrics, setDlqMetrics] = useState({});
  const [selectedRbacRole, setSelectedRbacRole] = useState('operator');
  const [rbacPermissions, setRbacPermissions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Quick Silence creation form
  const [silenceDevice, setSilenceDevice] = useState('SEN-TEMP-01');
  const [silenceReason, setSilenceReason] = useState('Scheduled sensor recalibration');

  // Confirm Dialog state
  const [confirmState, setConfirmState] = useState({ open: false, action: null, id: null, title: '', message: '' });

  const loadGovernanceData = async () => {
    try {
      setLoading(true);
      const [escRes, wsRes, auditRes, silRes, dlqRes, rbacRes] = await Promise.all([
        governanceAPI.getEscalations(),
        governanceAPI.getWebSocketMetrics(),
        governanceAPI.getAuditTrail({ limit: 25 }),
        governanceAPI.getSilences(),
        governanceAPI.getDlqEntries(),
        governanceAPI.getRolePermissions(selectedRbacRole),
      ]);

      setEscalations(escRes.data.escalations || []);
      setEscStats(escRes.data.stats || {});
      setWsMetrics(wsRes.data.metrics || {});
      setAuditRecords(auditRes.data.records || []);
      setSilences(silRes.data.silences || []);
      setDlqEntries(dlqRes.data.entries || []);
      setDlqMetrics(dlqRes.data.metrics || {});
      setRbacPermissions(rbacRes.data.permissions || []);
    } catch (err) {
      console.error('Error loading governance state:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGovernanceData();
  }, [selectedRbacRole]);

  const handleVerifyAudit = async () => {
    try {
      const res = await governanceAPI.verifyAuditIntegrity();
      setAuditIntegrity(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAcknowledgeEscalation = async (alertId) => {
    try {
      await governanceAPI.acknowledgeEscalation(alertId, 'Koneti Manikanth');
      await loadGovernanceData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateSilence = async (e) => {
    e.preventDefault();
    try {
      await governanceAPI.createSilence({
        matchers: { deviceId: silenceDevice },
        durationMs: 3600000,
        reason: silenceReason,
        createdBy: 'likhitha',
      });
      await loadGovernanceData();
    } catch (err) {
      console.error(err);
    }
  };

  const executeConfirmAction = async () => {
    try {
      if (confirmState.action === 'cancel_silence' && confirmState.id) {
        await governanceAPI.cancelSilence(confirmState.id);
      } else if (confirmState.action === 'purge_dlq') {
        await governanceAPI.purgeDlq('resolved');
      }
      setConfirmState({ open: false, action: null, id: null, title: '', message: '' });
      await loadGovernanceData();
    } catch (err) {
      console.error(err);
    }
  };

  const timelineEvents = auditRecords
    .slice()
    .reverse()
    .map((rec) => ({
      id: rec.index,
      title: rec.action,
      description: `Resource: ${rec.resourceType} (${rec.resourceId}) · Hash: ${rec.hash?.slice(0, 14)}...`,
      timestamp: new Date(rec.timestamp).toLocaleString(),
      status: rec.action.includes('SILENCE') ? 'warning' : rec.action.includes('ESCALATION') ? 'danger' : 'success',
      actor: rec.userId,
      role: rec.userRole,
    }));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-cyan-400" />
            Governance, RBAC & Resilience Console
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Enterprise SLA escalation tracking, SHA-256 cryptographic audit ledger, maintenance silence windows, and Dead Letter Queue controls.
          </p>
        </div>

        <button
          type="button"
          onClick={loadGovernanceData}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 self-start md:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh State
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel rounded-2xl p-4 border border-slate-800">
          <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Active Escalations</div>
          <div className="mt-1 text-2xl font-bold font-mono text-rose-400">{escStats.totalActive ?? escalations.length}</div>
          <div className="text-[11px] text-slate-500 mt-1">Critical: {escStats.criticalCount ?? 0}</div>
        </div>
        <div className="glass-panel rounded-2xl p-4 border border-slate-800">
          <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Audit Ledger Blocks</div>
          <div className="mt-1 text-2xl font-bold font-mono text-emerald-400">{auditRecords.length + 1}</div>
          <div className="text-[11px] text-slate-500 mt-1">SHA-256 Linked Chain</div>
        </div>
        <div className="glass-panel rounded-2xl p-4 border border-slate-800">
          <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Maintenance Silences</div>
          <div className="mt-1 text-2xl font-bold font-mono text-amber-400">
            {silences.filter((s) => s.status === 'active').length}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Total Tracked: {silences.length}</div>
        </div>
        <div className="glass-panel rounded-2xl p-4 border border-slate-800">
          <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">DLQ / WS Hub</div>
          <div className="mt-1 text-2xl font-bold font-mono text-cyan-400">{dlqMetrics.activeQueueSize ?? 0} queued</div>
          <div className="text-[11px] text-slate-500 mt-1">WS Clients: {wsMetrics.activeClients ?? 0}</div>
        </div>
      </div>

      {/* Section Switcher */}
      <SegmentedControl
        value={activeTab}
        onChange={setActiveTab}
        options={[
          { id: 'escalations', label: 'Escalations & WS', badge: escalations.length },
          { id: 'audit', label: 'Audit Ledger', badge: auditRecords.length },
          { id: 'resilience', label: 'Silences & DLQ', badge: silences.length },
          { id: 'rbac', label: 'RBAC Matrix' },
        ]}
      />

      {/* Tab 1: Escalations & WebSocket Metrics */}
      {activeTab === 'escalations' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 glass-panel rounded-2xl p-5 border border-slate-800 space-y-4">
            <h2 className="text-base font-bold text-white">Active SLA Escalation Chains</h2>
            {escalations.length === 0 ? (
              <EmptyState title="No Active Escalations" description="All SLA incident chains are currently resolved." />
            ) : (
              <div className="space-y-3">
                {escalations.map((esc) => (
                  <div key={esc.alertId} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-white">{esc.alertId}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-500/20 text-rose-300 border border-rose-500/30">
                          Level {esc.currentLevel} / {esc.maxLevel}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">{esc.deviceId}</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        Policy: {esc.policyId} · Status: <strong className="text-slate-200">{esc.status}</strong>
                      </p>
                    </div>
                    {esc.status === 'escalating' && (
                      <button
                        type="button"
                        onClick={() => handleAcknowledgeEscalation(esc.alertId)}
                        className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold"
                      >
                        Acknowledge SLA
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass-panel rounded-2xl p-5 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
              <Radio className="w-4 h-4" />
              <span>WebSocket Pub/Sub Hub</span>
            </div>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-slate-400">Active Clients</span>
                <span className="text-white font-bold">{wsMetrics.activeClients ?? 0}</span>
              </div>
              <div className="flex justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-slate-400">Active Channels</span>
                <span className="text-white font-bold">{wsMetrics.activeChannels ?? 0}</span>
              </div>
              <div className="flex justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-slate-400">Total Delivered</span>
                <span className="text-emerald-400 font-bold">{wsMetrics.totalMessagesDelivered ?? 0}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: SHA-256 Cryptographic Audit Ledger */}
      {activeTab === 'audit' && (
        <div className="glass-panel rounded-2xl p-5 border border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-white">Tamper-Evident Audit Ledger</h2>
              <p className="text-xs text-slate-400">SHA-256 cryptographically linked governance activity blocks.</p>
            </div>
            <button
              type="button"
              onClick={handleVerifyAudit}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-600/20"
            >
              <CheckCircle2 className="w-4 h-4" />
              Verify SHA-256 Chain
            </button>
          </div>

          {auditIntegrity && (
            <div className={`p-3 rounded-xl border text-xs ${auditIntegrity.valid ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-rose-500/10 border-rose-500/30 text-rose-300'}`}>
              Chain Integrity: <strong>{auditIntegrity.valid ? 'VERIFIED VALID' : 'COMPROMISED'}</strong> · Total Blocks: {auditIntegrity.totalBlocks}
            </div>
          )}

          {timelineEvents.length === 0 ? (
            <EmptyState title="No Audit Blocks" description="No governance events logged yet." />
          ) : (
            <Timeline events={timelineEvents} />
          )}
        </div>
      )}

      {/* Tab 3: Alert Silences & DLQ */}
      {activeTab === 'resilience' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Maintenance Silences */}
          <div className="glass-panel rounded-2xl p-5 border border-slate-800 space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <BellOff className="w-4 h-4 text-amber-400" />
              Alert Silencing & Maintenance Windows
            </h2>

            <form onSubmit={handleCreateSilence} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={silenceDevice}
                onChange={(e) => setSilenceDevice(e.target.value)}
                placeholder="Device ID or Regex"
                className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white"
              />
              <input
                type="text"
                value={silenceReason}
                onChange={(e) => setSilenceReason(e.target.value)}
                placeholder="Maintenance reason"
                className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Silence (1h)
              </button>
            </form>

            <div className="space-y-2.5">
              {silences.map((sil) => (
                <div key={sil.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-mono text-white font-semibold">
                      {JSON.stringify(sil.matchers)}
                      <span className={`ml-2 px-1.5 py-0.5 rounded text-[10px] uppercase ${sil.status === 'active' ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-slate-400'}`}>
                        {sil.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">{sil.reason}</p>
                  </div>
                  {sil.status === 'active' && (
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmState({
                          open: true,
                          action: 'cancel_silence',
                          id: sil.id,
                          title: 'Revoke Maintenance Silence?',
                          message: `Alerts matching ${JSON.stringify(sil.matchers)} will immediately resume dispatching notifications.`,
                        })
                      }
                      className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-rose-500/10"
                      title="Cancel silence"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Dead Letter Queue */}
          <div className="glass-panel rounded-2xl p-5 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Inbox className="w-4 h-4 text-cyan-400" />
                Dead Letter Queue (DLQ)
              </h2>
              <button
                type="button"
                onClick={() =>
                  setConfirmState({
                    open: true,
                    action: 'purge_dlq',
                    id: null,
                    title: 'Purge Resolved DLQ Entries?',
                    message: 'Resolved replay records will be cleared from the in-memory Dead Letter Queue.',
                  })
                }
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-600/20 text-xs text-rose-300 border border-slate-700"
              >
                Purge Resolved
              </button>
            </div>

            {dlqEntries.length === 0 ? (
              <EmptyState title="DLQ Buffer Clean" description="No failed webhook or telemetry messages queued." />
            ) : (
              <div className="space-y-2">
                {dlqEntries.map((entry) => (
                  <div key={entry.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs">
                    <div className="flex items-center justify-between font-mono">
                      <span className="text-white font-semibold">{entry.id}</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] uppercase">
                        {entry.status}
                      </span>
                    </div>
                    <div className="text-slate-400 mt-1">
                      Destination: {entry.destination} · Error: {entry.error?.message}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: RBAC Matrix */}
      {activeTab === 'rbac' && (
        <div className="glass-panel rounded-2xl p-5 border border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-cyan-400" />
              Role-Based Access Control (RBAC) Matrix
            </h2>
            <SegmentedControl
              value={selectedRbacRole}
              onChange={setSelectedRbacRole}
              options={[
                { id: 'admin', label: 'Admin' },
                { id: 'operator', label: 'Operator' },
                { id: 'auditor', label: 'Auditor' },
                { id: 'viewer', label: 'Viewer' },
              ]}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {rbacPermissions.map((perm) => (
              <span
                key={perm}
                className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 font-mono text-xs text-cyan-300"
              >
                {perm === '*' ? '* (Unrestricted Wildcard)' : perm}
              </span>
            ))}
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        variant="danger"
        onConfirm={executeConfirmAction}
        onCancel={() => setConfirmState({ open: false, action: null, id: null, title: '', message: '' })}
      />
    </div>
  );
}
