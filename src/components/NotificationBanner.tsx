import React from 'react';
import { Bell, CheckCircle2, X } from 'lucide-react';
import { useFocusTimer } from '../context/FocusTimerContext';

export const NotificationBanner: React.FC = () => {
  const { notificationMessage, dismissNotification } = useFocusTimer();

  if (!notificationMessage) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md w-full p-4 rounded-xl bg-white dark:bg-neutral-900 border border-emerald-500/40 shadow-2xl shadow-emerald-950/40 animate-in slide-in-from-bottom-5 duration-300">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 shrink-0">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <div className="flex-1 pr-2">
          <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-0.5">
            FlowState Notification
          </div>
          <p className="text-sm text-slate-800 dark:text-neutral-200">{notificationMessage}</p>
        </div>
        <button
          onClick={dismissNotification}
          className="text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:text-white p-1 rounded-md hover:bg-slate-100 dark:bg-neutral-800 transition-colors"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
