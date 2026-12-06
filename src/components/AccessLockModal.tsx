import { useState } from 'react';
import { getStoredLicense, isLicenseExpired, saveLicense, verifyAdminPin } from '../utils/accessControl';
import type { AccessLicense } from '../utils/accessControl';
import { Calendar, Clock, Lock, ShieldCheck, UserCheck, AlertTriangle, KeyRound, Minus, Plus, Mail, MessageSquare } from 'lucide-react';

interface AccessLockModalProps {
  onLicenseUpdated: () => void;
  isForcedModal?: boolean;
  onClose?: () => void;
  onOpenContactModal?: () => void;
}

export function AccessLockModal({ onLicenseUpdated, isForcedModal, onClose, onOpenContactModal }: AccessLockModalProps) {
  const [license, setLicense] = useState<AccessLicense>(() => getStoredLicense() || {
    studentName: 'Student User',
    studentEmail: 'student@abnphysics.edu',
    startDate: new Date().toISOString(),
    durationMonths: 6,
    assignedBy: 'ABN Admin',
  });

  const [studentNameInput, setStudentNameInput] = useState(license.studentName);
  const [studentEmailInput, setStudentEmailInput] = useState(license.studentEmail);
  const [duration, setDuration] = useState<number>(license.durationMonths);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const status = isLicenseExpired(license);

  function handleSaveLicense(e: React.FormEvent) {
    e.preventDefault();
    if (!verifyAdminPin(adminPin)) {
      setPinError('Invalid Admin PIN. Please enter correct PIN (e.g. 1947 or 2026) to modify license.');
      return;
    }

    const updated: AccessLicense = {
      studentName: studentNameInput.trim() || 'Student User',
      studentEmail: studentEmailInput.trim() || 'student@abnphysics.edu',
      startDate: new Date().toISOString(), // resets start date for the new duration
      durationMonths: Math.max(1, duration),
      assignedBy: 'ABN Physics Admin',
    };

    saveLicense(updated);
    setLicense(updated);
    setSuccessMsg(`Successfully renewed access for ${duration} Months!`);
    setPinError('');
    setTimeout(() => {
      onLicenseUpdated();
      if (onClose) onClose();
    }, 1000);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
      <div className="bg-[#181C24] border border-[#2A3241] rounded-2xl shadow-2xl max-w-lg w-full p-6 text-white relative overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Header */}
        <div className="flex items-center space-x-3 mb-5 border-b border-[#2A3241] pb-4">
          <div className={`p-3 rounded-xl ${status.expired ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-300'}`}>
            {status.expired ? <AlertTriangle className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
          </div>
          <div>
            <h2 className="text-xl font-bold font-heading">
              {status.expired ? 'Access Period Expired' : 'ABN Physics Access & License'}
            </h2>
            <p className="text-xs text-slate-400">
              {status.expired
                ? 'Your allotted utilization period has concluded.'
                : `Active license for ${license.studentName}`}
            </p>
          </div>
        </div>

        {/* Status Card */}
        <div className="bg-[#12151B] border border-[#232B38] rounded-xl p-4 mb-4 space-y-3">
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-400 flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-amber-400" /> Assigned Student:
            </span>
            <span className="font-medium text-slate-200">{license.studentName}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-amber-400" /> License Duration:
            </span>
            <span className="font-semibold text-amber-300 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
              {license.durationMonths} Months Access
            </span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-400" /> Expiry Date:
            </span>
            <span className="font-medium text-slate-200">{status.expiryDateStr}</span>
          </div>
          <div className="flex justify-between items-center text-sm pt-2 border-t border-[#232B38]">
            <span className="text-slate-400">Remaining Time:</span>
            <span className={`font-bold ${status.expired ? 'text-red-400' : 'text-emerald-400'}`}>
              {status.expired ? '0 Days (Expired)' : `${status.daysRemaining} Days Left`}
            </span>
          </div>
        </div>

        {/* Contact Developer to Request or Renew Access */}
        <div className="bg-gradient-to-br from-[#12151B] to-[#171C26] border border-amber-500/30 rounded-xl p-4 mb-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5 uppercase tracking-wider">
              <Mail className="w-4 h-4 text-amber-400" /> Contact Developer for Access
            </span>
            <span className="text-[10px] font-mono text-slate-400">Response within 24h</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Individual users can request an active 3-month or 6-month access key by contacting the administrator &amp; developer directly:
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-1">
            {onOpenContactModal && (
              <button
                type="button"
                onClick={() => {
                  if (onClose) onClose();
                  onOpenContactModal();
                }}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all shadow-md"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Send Direct Alert to Developer</span>
              </button>
            )}
            <a
              href="mailto:aedutla.physics@gmail.com?subject=ABN%20Physics%20Access%20Request&body=Hello%20Developer,%0A%0AI%20would%20like%20to%20request%20access%20to%20ABN%20Physics%20Workspace.%0A%0AStudent%20Name:%20%0APreferred%20Duration:%203%20Months%20/%206%20Months%0AExam%20Track:%20JEE%20Main%20/%20NEET%20UG%0A%0AThank%20you!"
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400 text-amber-300 text-xs font-bold transition-all shadow-xs"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email: aedutla.physics@gmail.com</span>
            </a>
          </div>
        </div>

        {status.expired && !isAdminMode && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3.5 mb-4 text-center space-y-1">
            <p className="text-xs text-red-200 font-semibold">
              Utilization period has concluded for this account.
            </p>
            <p className="text-[11px] text-slate-400">
              Please email the developer above or enter the administrator PIN below to reactivate.
            </p>
          </div>
        )}

        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3 mb-4 text-emerald-300 text-sm text-center font-medium">
            {successMsg}
          </div>
        )}

        {/* Admin Renewal / Extension Form */}
        {!isAdminMode ? (
          <div className="flex items-center justify-between pt-2 border-t border-[#2A3241]">
            {!isForcedModal && onClose && (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-[#232B38] hover:bg-[#2E394D] text-slate-300 text-sm font-medium rounded-xl transition-colors"
              >
                Close
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsAdminMode(true)}
              className="ml-auto flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm rounded-xl shadow-lg transition-colors"
            >
              <KeyRound className="w-4 h-4" /> Admin PIN Renewal
            </button>
          </div>
        ) : (
          <form onSubmit={handleSaveLicense} className="space-y-4 pt-2 border-t border-[#2A3241]">
            <h3 className="text-sm font-semibold text-amber-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> Set Access Duration & Student Details
            </h3>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Student Name / User</label>
              <input
                type="text"
                value={studentNameInput}
                onChange={(e) => setStudentNameInput(e.target.value)}
                required
                className="w-full bg-[#12151B] border border-[#2E394D] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                placeholder="Enter student name"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Student Email / ID</label>
              <input
                type="email"
                value={studentEmailInput}
                onChange={(e) => setStudentEmailInput(e.target.value)}
                required
                className="w-full bg-[#12151B] border border-[#2E394D] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                placeholder="student@example.com"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Access Period (Months) with Minus / Plus controls</label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setDuration((prev) => Math.max(1, prev - 1))}
                  className="p-2.5 bg-[#12151B] hover:bg-[#232B38] border border-[#2E394D] rounded-xl text-amber-300 transition-colors flex items-center justify-center"
                  title="Decrease 1 Month"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <div className="flex-1 bg-[#12151B] border border-[#2E394D] rounded-xl py-2 text-center text-sm font-bold text-amber-300">
                  {duration} Months
                </div>
                <button
                  type="button"
                  onClick={() => setDuration((prev) => prev + 1)}
                  className="p-2.5 bg-[#12151B] hover:bg-[#232B38] border border-[#2E394D] rounded-xl text-amber-300 transition-colors flex items-center justify-center"
                  title="Increase 1 Month"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setDuration(3)}
                  className={`flex-1 py-1.5 px-3 rounded-lg border text-xs font-medium transition-all ${
                    duration === 3
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                      : 'bg-[#12151B] border-[#2E394D] text-slate-400 hover:text-white'
                  }`}
                >
                  3 Months
                </button>
                <button
                  type="button"
                  onClick={() => setDuration(6)}
                  className={`flex-1 py-1.5 px-3 rounded-lg border text-xs font-medium transition-all ${
                    duration === 6
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                      : 'bg-[#12151B] border-[#2E394D] text-slate-400 hover:text-white'
                  }`}
                >
                  6 Months
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Admin Security PIN (Default: 1947)</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  value={adminPin}
                  onChange={(e) => setAdminPin(e.target.value)}
                  placeholder="Enter admin PIN"
                  required
                  className="w-full bg-[#12151B] border border-[#2E394D] rounded-xl pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>
              {pinError && <p className="text-xs text-red-400 mt-1">{pinError}</p>}
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setIsAdminMode(false)}
                className="px-4 py-2 bg-[#232B38] hover:bg-[#2E394D] text-slate-300 text-sm font-medium rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm rounded-xl shadow-lg transition-colors"
              >
                Apply & Activate License
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
