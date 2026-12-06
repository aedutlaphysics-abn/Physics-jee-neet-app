import { useState } from 'react';
import { Mail, Send, CheckCircle2, User, Phone, BookOpen, Clock, X, AlertCircle } from 'lucide-react';

interface ContactDeveloperModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAlertSent?: () => void;
}

export function ContactDeveloperModal({ isOpen, onClose, onAlertSent }: ContactDeveloperModalProps) {
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [durationMonths, setDurationMonths] = useState<number>(6);
  const [examTrack, setExamTrack] = useState<'JEE Main' | 'NEET UG' | 'Both'>('JEE Main');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!studentName.trim() || !studentEmail.trim()) {
      setErrorMsg('Please enter your name and email address.');
      return;
    }

    setIsSending(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/contact-developer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: studentName.trim(),
          studentEmail: studentEmail.trim(),
          phone: phone.trim(),
          durationMonths,
          examTrack,
          message: message.trim() || `Requesting ${durationMonths} Months access for ${examTrack}.`,
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to send developer alert.');
      }

      setIsSuccess(true);
      if (onAlertSent) {
        onAlertSent();
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to dispatch alert. Please try emailing directly.');
    } finally {
      setIsSending(false);
    }
  }

  const mailtoBody = encodeURIComponent(
    `Hello Developer,\n\nI am contacting you to request access to the ABN Physics workspace.\n\n` +
      `Student Name: ${studentName || '[Your Name]'}\n` +
      `Email: ${studentEmail || '[Your Email]'}\n` +
      `Phone/WhatsApp: ${phone || '[Optional]'}\n` +
      `Requested Access Duration: ${durationMonths} Months\n` +
      `Exam Track: ${examTrack}\n` +
      `Note: ${message || 'Please grant access.'}\n\nThank you!`,
  );
  const directMailtoUrl = `mailto:aedutla.physics@gmail.com?subject=ABN%20Physics%20Access%20Request%20-%20${encodeURIComponent(
    studentName || 'Student',
  )}&body=${mailtoBody}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md overflow-y-auto">
      <div className="bg-[#181C24] border border-[#2A3241] rounded-2xl shadow-2xl max-w-lg w-full p-6 text-white relative animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#2A3241] mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold font-heading text-white">Contact Developer</h2>
              <p className="text-xs text-slate-400">
                Direct alert to <span className="text-amber-300 font-medium">aedutla.physics@gmail.com</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#12151B] border border-[#2E394D] text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isSuccess ? (
          <div className="py-6 flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shadow-lg">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Alert Sent to Developer!</h3>
              <p className="text-sm text-slate-300 mt-1 max-w-sm">
                Your request has been received by <strong className="text-amber-300">aedutla.physics@gmail.com</strong>. The developer has been alerted in real time.
              </p>
            </div>

            <div className="w-full bg-[#12151B] border border-[#232B38] rounded-xl p-4 text-xs text-slate-400 space-y-2 text-left">
              <div className="flex justify-between">
                <span>Candidate:</span>
                <strong className="text-white">{studentName}</strong>
              </div>
              <div className="flex justify-between">
                <span>Requested Duration:</span>
                <strong className="text-amber-300">{durationMonths} Months</strong>
              </div>
              <div className="flex justify-between">
                <span>Exam Track:</span>
                <strong className="text-blue-300">{examTrack}</strong>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2 w-full pt-2">
              <a
                href={directMailtoUrl}
                className="w-full sm:flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow"
              >
                <Mail className="w-4 h-4" /> Open In Email Client Too
              </a>
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto py-2.5 px-4 rounded-xl bg-[#232B38] hover:bg-[#2E394D] text-slate-300 font-semibold text-xs transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-amber-400" /> Your Full Name *
              </label>
              <input
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="e.g. Rahul Sharma"
                className="w-full bg-[#12151B] border border-[#2E394D] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-amber-400" /> Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full bg-[#12151B] border border-[#2E394D] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-amber-400" /> Mobile / WhatsApp
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full bg-[#12151B] border border-[#2E394D] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-400" /> Access Duration
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDurationMonths(3)}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                      durationMonths === 3
                        ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                        : 'bg-[#12151B] border-[#2E394D] text-slate-400 hover:text-white'
                    }`}
                  >
                    3 Months
                  </button>
                  <button
                    type="button"
                    onClick={() => setDurationMonths(6)}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                      durationMonths === 6
                        ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                        : 'bg-[#12151B] border-[#2E394D] text-slate-400 hover:text-white'
                    }`}
                  >
                    6 Months
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-amber-400" /> Exam Target
                </label>
                <select
                  value={examTrack}
                  onChange={(e) => setExamTrack(e.target.value as 'JEE Main' | 'NEET UG' | 'Both')}
                  className="w-full bg-[#12151B] border border-[#2E394D] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="JEE Main">JEE Main Track</option>
                  <option value="NEET UG">NEET UG Track</option>
                  <option value="Both">Both (JEE &amp; NEET)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Message / Request Note (Optional)
              </label>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="I am preparing for upcoming exams and need access to the question bank and 3-hour mocks."
                className="w-full bg-[#12151B] border border-[#2E394D] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400 resize-none"
              />
            </div>

            {errorMsg && (
              <div className="flex items-center gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl p-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#2A3241]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-[#232B38] hover:bg-[#2E394D] text-slate-300 text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSending}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg transition-colors disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSending ? 'Alerting Developer...' : 'Send Alert & Request'}</span>
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
