import { useEffect, useState } from 'react';
import { Mail, CheckCircle2, XCircle, Clock, User, Phone, BookOpen, X, RefreshCw, ShieldCheck, Bell } from 'lucide-react';
import { saveLicense } from '../utils/accessControl';
import type { AccessLicense } from '../utils/accessControl';

interface DeveloperAlert {
  id: string;
  studentName: string;
  studentEmail: string;
  phone: string;
  durationMonths: number;
  examTrack: string;
  message: string;
  timestamp: string;
  status: 'pending' | 'approved' | 'dismissed';
}

interface DeveloperAlertsInboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLicenseGranted?: () => void;
}

export function DeveloperAlertsInboxModal({ isOpen, onClose, onLicenseGranted }: DeveloperAlertsInboxModalProps) {
  const [alerts, setAlerts] = useState<DeveloperAlert[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [actionMsg, setActionMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      void fetchAlerts();
    }
  }, [isOpen]);

  async function fetchAlerts() {
    setIsLoading(true);
    try {
      const res = await fetch('/api/developer-alerts');
      if (res.ok) {
        const data = await res.json();
        setAlerts(Array.isArray(data.alerts) ? data.alerts : []);
      }
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }

  async function handleApproveAndGrant(alert: DeveloperAlert) {
    try {
      // Update status on server
      await fetch(`/api/developer-alerts/${alert.id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'approved' }),
      });

      // Grant student license
      const newLicense: AccessLicense = {
        studentName: alert.studentName,
        studentEmail: alert.studentEmail,
        startDate: new Date().toISOString(),
        durationMonths: alert.durationMonths || 6,
        assignedBy: 'ABN Physics Developer (aedutla.physics@gmail.com)',
      };
      saveLicense(newLicense);

      setActionMsg(`Granted ${alert.durationMonths}-Month access to ${alert.studentName}!`);
      setAlerts((prev) =>
        prev.map((a) => (a.id === alert.id ? { ...a, status: 'approved' } : a)),
      );

      if (onLicenseGranted) {
        onLicenseGranted();
      }

      setTimeout(() => setActionMsg(''), 4000);
    } catch {
      // ignore
    }
  }

  async function handleDismiss(alertId: string) {
    try {
      await fetch(`/api/developer-alerts/${alertId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'dismissed' }),
      });
      setAlerts((prev) =>
        prev.map((a) => (a.id === alertId ? { ...a, status: 'dismissed' } : a)),
      );
    } catch {
      // ignore
    }
  }

  if (!isOpen) return null;

  const pendingCount = alerts.filter((a) => a.status === 'pending').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md overflow-y-auto">
      <div className="bg-[#181C24] border border-[#2A3241] rounded-2xl shadow-2xl max-w-2xl w-full p-6 text-white relative animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#2A3241] mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold font-heading text-white">Developer Alert Inbox</h2>
                {pendingCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-500 text-slate-950">
                    {pendingCount} New
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Incoming student access requests sent to <span className="text-amber-300 font-medium">aedutla.physics@gmail.com</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchAlerts}
              disabled={isLoading}
              title="Refresh alerts"
              className="w-8 h-8 rounded-lg bg-[#12151B] border border-[#2E394D] text-slate-400 hover:text-white flex items-center justify-center transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-[#12151B] border border-[#2E394D] text-slate-400 hover:text-white flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {actionMsg && (
          <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{actionMsg}</span>
          </div>
        )}

        {/* Alerts List */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {alerts.length === 0 ? (
            <div className="py-12 text-center text-slate-400 space-y-2">
              <Mail className="w-8 h-8 mx-auto opacity-40 text-amber-400" />
              <p className="text-sm">No incoming student contact alerts right now.</p>
              <p className="text-xs text-slate-500">
                When candidates contact the developer via the app, real-time alerts will appear here.
              </p>
            </div>
          ) : (
            alerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 rounded-xl border transition-all flex flex-col gap-3 ${
                  alert.status === 'approved'
                    ? 'bg-emerald-500/5 border-emerald-500/20 opacity-80'
                    : alert.status === 'dismissed'
                      ? 'bg-[#12151B] border-[#2A3241] opacity-50'
                      : 'bg-[#12151B] border-amber-500/30 shadow-md'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-amber-500/20 text-amber-300 font-bold text-xs flex items-center justify-center">
                      {alert.studentName.charAt(0) || 'S'}
                    </div>
                    <span className="font-bold text-sm text-white">{alert.studentName}</span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20">
                      {alert.examTrack}
                    </span>
                  </div>

                  <span className="text-[11px] font-mono text-slate-400">
                    {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })},{' '}
                    {new Date(alert.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-300 bg-[#181C24] p-2.5 rounded-lg border border-[#232B38]">
                  <div className="flex items-center gap-1.5 truncate">
                    <Mail className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="truncate">{alert.studentEmail}</span>
                  </div>
                  {alert.phone && (
                    <div className="flex items-center gap-1.5 truncate">
                      <Phone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>{alert.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="font-semibold text-amber-300">{alert.durationMonths} Months Requested</span>
                  </div>
                </div>

                {alert.message && (
                  <p className="text-xs text-slate-300 bg-[#181C24]/60 p-2 rounded-lg border border-[#232B38]/60 italic">
                    "{alert.message}"
                  </p>
                )}

                {/* Actions */}
                <div className="flex items-center justify-between pt-1 border-t border-[#232B38]">
                  <div className="text-[11px]">
                    Status:{' '}
                    <span className={`font-bold uppercase ${
                      alert.status === 'approved'
                        ? 'text-emerald-400'
                        : alert.status === 'dismissed'
                          ? 'text-slate-400'
                          : 'text-amber-400'
                    }`}>
                      {alert.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`mailto:${alert.studentEmail}?subject=ABN%20Physics%20Access%20Granted&body=Hello%20${encodeURIComponent(
                        alert.studentName,
                      )},%0A%0AYour%20access%20to%20ABN%20Physics%20has%20been%20approved%20for%20${
                        alert.durationMonths
                      }%20Months.%0A%0AHappy%20studying!`}
                      className="px-3 py-1.5 rounded-lg bg-[#232B38] hover:bg-[#2E394D] text-slate-300 text-xs font-medium transition-colors flex items-center gap-1"
                    >
                      <Mail className="w-3 h-3 text-amber-400" /> Reply Email
                    </a>

                    {alert.status !== 'approved' && (
                      <button
                        type="button"
                        onClick={() => handleApproveAndGrant(alert)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors flex items-center gap-1 shadow"
                      >
                        <ShieldCheck className="w-3 h-3" /> Approve &amp; Activate
                      </button>
                    )}

                    {alert.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => handleDismiss(alert.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#232B38] hover:bg-red-500/20 text-slate-400 hover:text-red-400 text-xs transition-colors"
                      >
                        Dismiss
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-[#2A3241] mt-4 flex items-center justify-between">
          <span className="text-[11px] text-slate-400">
            Total Contact Alerts: <strong>{alerts.length}</strong>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#232B38] hover:bg-[#2E394D] text-slate-300 text-xs font-semibold transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
