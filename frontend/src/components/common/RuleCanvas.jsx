/**
 * NexusFlow — RuleCanvas Visual Orchestrator
 * Author: Likhitha (Frontend Core & UI/UX Lead)
 * Organization: Infotact Solutions
 * Internship Reference: ITS/WEB/1849
 * Milestone: Week 3 - Visual Rule Builder Canvas & Flow Orchestration
 */

import React, { useState } from 'react';
import RuleCanvasNode from './RuleCanvasNode';
import FlowConnector from './FlowConnector';

const INITIAL_NODES = [
  {
    id: 'node_trigger',
    type: 'trigger',
    title: 'IoT Sensor Stream',
    subtitle: 'High-frequency telemetry stream',
    x: 40,
    y: 80,
    status: 'active',
    data: { event: 'telemetry_packet', device: 'BLOWER-04' }
  },
  {
    id: 'node_condition',
    type: 'condition',
    title: 'Threshold Comparator',
    subtitle: 'Vibration RMS > 4.5 mm/s',
    x: 340,
    y: 80,
    status: 'breached',
    data: { operator: '>', threshold: 4.5, metric: 'vibration' }
  },
  {
    id: 'node_action',
    type: 'action',
    title: 'Escalation Dispatcher',
    subtitle: 'Dispatch Level 1 PagerDuty & Webhook',
    x: 640,
    y: 80,
    status: 'triggered',
    data: { target: 'webhook_pagerduty', severity: 'critical' }
  }
];

export const RuleCanvas = ({
  initialNodes = INITIAL_NODES,
  onSaveRule,
  className = ''
}) => {
  const [nodes, setNodes] = useState(initialNodes);
  const [zoom, setZoom] = useState(1);
  const [selectedNodeId, setSelectedNodeId] = useState('node_condition');

  const handleZoomIn = () => setZoom((z) => Math.min(1.5, z + 0.1));
  const handleZoomOut = () => setZoom((z) => Math.max(0.6, z - 0.1));
  const handleResetZoom = () => setZoom(1);

  return (
    <div className={`relative w-full h-[450px] rounded-2xl border border-slate-700 bg-slate-950/90 overflow-hidden shadow-2xl backdrop-blur-md select-none ${className}`}>
      {/* Canvas Grid Background */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, #38bdf8 1px, transparent 1px)',
          backgroundSize: '24px 24px'
        }}
      />

      {/* Floating Toolbar */}
      <div className="absolute top-3 left-3 z-20 flex items-center space-x-2 bg-slate-900/90 border border-slate-700/80 rounded-xl p-1.5 shadow-lg backdrop-blur-md">
        <span className="text-xs font-semibold text-slate-300 px-2">Flow Canvas</span>
        <div className="h-4 w-px bg-slate-700" />
        <button
          type="button"
          onClick={handleZoomIn}
          title="Zoom In"
          className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          title="Zoom Out"
          className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4" />
          </svg>
        </button>
        <button
          type="button"
          onClick={handleResetZoom}
          className="px-2 py-0.5 rounded text-[11px] font-mono text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          {Math.round(zoom * 100)}%
        </button>
      </div>

      {/* Canvas Viewport */}
      <div
        className="relative w-full h-full transform origin-top-left transition-transform duration-100"
        style={{ transform: `scale(${zoom})` }}
      >
        {/* Dynamic Connectors */}
        <FlowConnector
          startX={260}
          startY={135}
          endX={340}
          endY={135}
          color="#38bdf8"
          strokeWidth={3}
          animated={true}
        />
        <FlowConnector
          startX={560}
          startY={135}
          endX={640}
          endY={135}
          color="#f43f5e"
          strokeWidth={3}
          animated={true}
        />

        {/* Nodes */}
        {nodes.map((node) => (
          <div
            key={node.id}
            style={{ position: 'absolute', left: `${node.x}px`, top: `${node.y}px` }}
            onClick={() => setSelectedNodeId(node.id)}
            className="cursor-pointer"
          >
            <RuleCanvasNode
              type={node.type}
              title={node.title}
              subtitle={node.subtitle}
              status={node.status}
              selected={selectedNodeId === node.id}
            />
          </div>
        ))}
      </div>

      {/* Status Footer */}
      <div className="absolute bottom-3 right-3 z-20 flex items-center space-x-3 bg-slate-900/90 border border-slate-700/80 rounded-xl px-3 py-1.5 text-xs text-slate-400 shadow-lg backdrop-blur-md">
        <span className="flex items-center space-x-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Pipeline Valid</span>
        </span>
        <div className="h-3 w-px bg-slate-700" />
        <span className="font-mono text-slate-300">3 Nodes · 2 Links</span>
      </div>
    </div>
  );
};

export default RuleCanvas;
