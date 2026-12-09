/**
 * NexusFlow — ConfirmDialog UI Component
 * Author: Likhitha (Frontend Core & UI/UX Lead)
 * Organization: Infotact Solutions
 * Internship Reference: ITS/WEB/1849
 * Milestone: Week 3 - Destructive Governance Action Safeguards
 */

import React, { useEffect } from 'react';

const VARIANT_STYLES = {
  danger: {
    iconBg: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    confirmBtn: 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-500/20'
  },
  warning: {
    iconBg: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    confirmBtn: 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-500/20'
  },
  info: {
    iconBg: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    confirmBtn: 'bg-sky-600 hover:bg-sky-500 text-white shadow-sky-500/20'
  }
};

export const ConfirmDialog = ({
  isOpen = false,
  title = 'Confirm Critical Action',
  message = 'Are you sure you want to proceed with this governance operation?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  isProcessing = false,
  onConfirm,
  onCancel
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !isProcessing && onCancel) {
        onCancel();
      }
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, isProcessing, onCancel]);

  if (!isOpen) return null;

  const theme = VARIANT_STYLES[variant] || VARIANT_STYLES.danger;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-desc"
      onClick={() => !isProcessing && onCancel && onCancel()}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start space-x-4">
          <div className={`p-2.5 rounded-xl border shrink-0 ${theme.iconBg}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div className="flex-1">
            <h3 id="confirm-dialog-title" className="text-base font-semibold text-slate-100">
              {title}
            </h3>
            <p id="confirm-dialog-desc" className="mt-1.5 text-xs leading-relaxed text-slate-400">
              {message}
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end space-x-3">
          <button
            type="button"
            disabled={isProcessing}
            onClick={onCancel}
            className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={isProcessing}
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg text-xs font-semibold shadow-lg transition-all disabled:opacity-50 ${theme.confirmBtn}`}
          >
            {isProcessing ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
