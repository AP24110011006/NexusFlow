/**
 * NexusFlow — NotificationCenter UI Component (Escalations, Silences & Ledger Feed)
 * Author: Likhitha (Frontend Core & UI/UX Lead)
 * Organization: Infotact Solutions
 * Internship Reference: ITS/WEB/1849
 * Milestone: Week 3 - Real-Time Operator Notification Center
 */

import React, { useState } from 'react';
import Drawer from './Drawer';

const SAMPLE_NOTIFICATIONS = [
  {
    id: 'notif_1',
    severity: 'critical',
    title: 'Escalation Level 2 Dispatched',
    description: 'BLOWER-04 vibration RMS breached 4.5 mm/s. Notified plant_supervisor.',
    timestamp: '2 mins ago',
    unread: true
  },
  {
    id: 'notif_2',
    severity: 'warning',
    title: 'Maintenance Silence Created',
    description: 'Operator Likhitha silenced PUMP-02 for 30m (Bearing lubrication).',
    timestamp: '18 mins ago',
    unread: true
  },
  {
    id: 'notif_3',
    severity: 'info',
    title: 'Audit Ledger Verified',
    description: 'SHA-256 chain integrity verified across all blocks (0 mismatches).',
    timestamp: '1 hour ago',
    unread: false
  }
];

const SEVERITY_DOT = {
  critical: 'bg-rose-500',
  warning: 'bg-amber-400',
  info: 'bg-sky-400'
};

export const NotificationCenter = ({
  notifications = SAMPLE_NOTIFICATIONS,
  onMarkAllRead,
  onSelectNotification
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [items, setItems] = useState(notifications);

  const unreadCount = items.filter((n) => n.unread).length;

  const handleMarkAllRead = () => {
    setItems((prev) => prev.map((item) => ({ ...item, unread: false })));
    if (onMarkAllRead) onMarkAllRead();
  };

  return (
    <>
      {/* Trigger Bell Button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={`Open notifications (${unreadCount} unread)`}
        className="relative p-2 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 px-1.5 py-0.5 text-[10px] font-bold bg-rose-500 text-white rounded-full shadow">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Slide-Over Notification Drawer */}
      <Drawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Governance Notification Center"
        subtitle={`${unreadCount} unread operational alerts`}
        footer={
          <div className="flex items-center justify-between w-full">
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="text-xs font-medium text-sky-400 hover:text-sky-300 transition-colors"
            >
              Mark all as read
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 border border-slate-700"
            >
              Close
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectNotification && onSelectNotification(item)}
              className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                item.unread
                  ? 'bg-slate-800/80 border-sky-500/30 hover:border-sky-500/60'
                  : 'bg-slate-900/50 border-slate-800 hover:border-slate-700 opacity-80'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center space-x-2">
                  <span className={`w-2 h-2 rounded-full ${SEVERITY_DOT[item.severity] || 'bg-slate-400'}`} />
                  <span className="text-xs font-semibold text-slate-100">{item.title}</span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono">{item.timestamp}</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{item.description}</p>
            </button>
          ))}
        </div>
      </Drawer>
    </>
  );
};

export default NotificationCenter;
