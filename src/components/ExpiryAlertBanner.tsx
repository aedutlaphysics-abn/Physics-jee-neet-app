import { useState } from 'react';
import { getStoredLicense, isLicenseExpired } from '../utils/accessControl';
import { AlertTriangle, ChevronRight, Mail } from 'lucide-react';

interface ExpiryAlertBannerProps {
  onOpenModal: () => void;
  onOpenContactModal?: () => void;
}

export function ExpiryAlertBanner({ onOpenModal, onOpenContactModal }: ExpiryAlertBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  const license = getStoredLicense();
  const status = isLicenseExpired(license);

  // Show banner if remaining days are between 1 and 10 days
  if (dismissed || status.expired || status.daysRemaining > 10) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-amber-500/20 via-orange-500/15 to-amber-500/20 border border-amber-500/40 rounded-2xl p-4 mb-6 text-amber-200 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-300 shrink-0">
          <AlertTriangle className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <h4 className="font-heading font-semibold text-sm text-amber-100 flex items-center gap-2">
            Subscription Expiry Alert: {status.daysRemaining} {status.daysRemaining === 1 ? 'Day' : 'Days'} Remaining
          </h4>
          <p className="text-xs text-amber-200/80 mt-0.5">
            Your {license?.durationMonths}-month access period for <span className="font-medium text-white">{license?.studentName}</span> will conclude on <span className="font-semibold text-amber-300">{status.expiryDateStr}</span>.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 self-end sm:self-center shrink-0">
        {onOpenContactModal ? (
          <button
            type="button"
            onClick={onOpenContactModal}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#181C24] hover:bg-[#202733] border border-amber-400/40 text-amber-300 font-semibold text-xs rounded-xl shadow transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-amber-400" />
            <span>Contact Developer</span>
          </button>
        ) : (
          <a
            href="mailto:aedutla.physics@gmail.com?subject=ABN%20Physics%20License%20Extension%20Request&body=Hello%20Developer,%0A%0AMy%20access%20period%20is%20expiring%20soon.%20I%20would%20like%20to%20request%20an%20extension.%0A%0AStudent%20Name:%20%0AThank%20you!"
            className="flex items-center gap-1.5 px-3 py-2 bg-[#181C24] hover:bg-[#202733] border border-amber-400/40 text-amber-300 font-semibold text-xs rounded-xl shadow transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-amber-400" />
            <span>Contact Developer</span>
          </a>
        )}
        <button
          type="button"
          onClick={onOpenModal}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs rounded-xl shadow transition-colors"
        >
          <span>Renew</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="px-3 py-2 bg-slate-800/60 hover:bg-slate-800 text-slate-300 text-xs font-medium rounded-xl transition-colors"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}
