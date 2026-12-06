import type { NavSection } from '../types/physics';
import { getStoredLicense, isLicenseExpired } from '../utils/accessControl';
import { ShieldCheck, Clock, Mail, Bell } from 'lucide-react';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  class11Progress: number;
  class12Progress: number;
  savedCount: number;
  onOpenLicenseModal: () => void;
  onOpenContactModal: () => void;
  onOpenDeveloperAlertsModal: () => void;
  pendingAlertsCount: number;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: string }[] = [
  { id: 'hub', label: 'Study Hub', icon: 'dashboard' },
  { id: 'curriculum', label: 'Curriculum', icon: 'menu_book' },
  { id: 'formulas', label: 'Formula Sheets', icon: 'functions' },
  { id: 'solver', label: 'Question Banks', icon: 'quiz' },
  { id: 'mock-tests', label: 'Mock Tests', icon: 'timer' },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  class11Progress,
  class12Progress,
  savedCount,
  onOpenLicenseModal,
  onOpenContactModal,
  onOpenDeveloperAlertsModal,
  pendingAlertsCount,
}: SidebarProps) {
  const license = getStoredLicense();
  const status = isLicenseExpired(license);

  return (
    <aside className="lg:w-64 shrink-0 bg-dark-surface-container-lowest text-dark-on-surface-variant border-b lg:border-b-0 lg:border-r border-dark-outline-variant flex flex-col justify-between p-gutter-lg lg:min-h-screen">
      <div className="flex flex-col gap-gutter-xl">
        {/* Brand Mark */}
        <button
          type="button"
          onClick={() => onSelectSection('solver')}
          className="flex items-center gap-gutter-sm text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary rounded"
        >
          {/* Static, High-Brightness Logo Matching User Photo */}
          <div className="w-11 h-11 rounded-full bg-white shadow-md border-2 border-amber-400 flex items-center justify-center shrink-0 overflow-hidden p-0.5">
            <svg
              viewBox="0 0 100 100"
              className="w-full h-full"
              aria-hidden="true"
            >
              <defs>
                <path id="curve" d="M 15 54 A 35 35 0 0 1 85 54" />
                <linearGradient id="bright-sun" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FFF9A6" />
                  <stop offset="30%" stopColor="#FFE600" />
                  <stop offset="100%" stopColor="#FFC700" />
                </linearGradient>
                <linearGradient id="bright-ray" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FFF275" />
                  <stop offset="50%" stopColor="#FFD700" />
                  <stop offset="100%" stopColor="#F59E0B" />
                </linearGradient>
              </defs>

              {/* Pure White Background Disk */}
              <circle cx="50" cy="50" r="48" fill="#FFFFFF" />

              {/* Arched Red Motto Text */}
              <text fontSize="5.3" fontWeight="900" fill="#DC2626" fontFamily="system-ui, -apple-system, sans-serif" letterSpacing="0.2px">
                <textPath href="#curve" startOffset="50%" textAnchor="middle">
                  THE EDUCATION BRINGS SUNRISE IN YOUR LIFE
                </textPath>
              </text>

              {/* Static High-Brightness Golden Sunbeams (Fan-like rays as in photo) */}
              <g stroke="url(#bright-ray)" strokeWidth="2.8" strokeLinecap="round">
                <line x1="50" y1="21" x2="50" y2="48" strokeWidth="3.4" />
                <line x1="43" y1="23" x2="47" y2="48" />
                <line x1="57" y1="23" x2="53" y2="48" />
                <line x1="36" y1="27" x2="44" y2="50" />
                <line x1="64" y1="27" x2="56" y2="50" />
                <line x1="29" y1="33" x2="40" y2="52" />
                <line x1="71" y1="33" x2="60" y2="52" />
                <line x1="23" y1="41" x2="38" y2="54" />
                <line x1="77" y1="41" x2="62" y2="54" />
                <line x1="19" y1="50" x2="35" y2="56" />
                <line x1="81" y1="50" x2="65" y2="56" />
              </g>

              {/* Static Bright Rising Sun Semicircle */}
              <path
                d="M 27 61 A 23 23 0 0 1 73 61 Z"
                fill="url(#bright-sun)"
                stroke="#EAB308"
                strokeWidth="1.5"
              />

              {/* Bold Italic Capital Red N Centered Inside the Sun */}
              <text
                x="50"
                y="59"
                textAnchor="middle"
                fill="#DC2626"
                fontSize="17.5"
                fontWeight="900"
                fontStyle="italic"
                fontFamily="Georgia, 'Times New Roman', serif"
              >
                N
              </text>

              {/* Golden Horizon Base Bar with Steps */}
              <line x1="21" y1="62" x2="79" y2="62" stroke="#EAB308" strokeWidth="3.2" strokeLinecap="round" />
              <line x1="17" y1="66" x2="83" y2="66" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </div>

          <div className="flex flex-col min-w-0">
            <span className="font-headline text-title-md text-dark-on-surface whitespace-nowrap">
              ABN Physics
            </span>
            <span className="font-label text-label-md heatmap-text whitespace-nowrap">
              NEET &amp; JEE Mains
            </span>
          </div>
        </button>

        {/* Primary Navigation */}
        <nav aria-label="Primary study navigation" className="flex flex-row lg:flex-col gap-gutter-xs overflow-x-auto pb-1 lg:pb-0">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded font-label text-label-lg transition-colors duration-150 whitespace-nowrap shrink-0 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary ${
                  isActive
                    ? 'heatmap-gradient text-dark-surface-container-lowest'
                    : 'text-dark-on-surface-variant hover:bg-dark-surface-container hover:text-dark-on-surface'
                }`}
              >
                <span
                  className="material-symbols-outlined text-title-lg"
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Grade Quick Jump / Syllabus Progress */}
        <div className="hidden lg:flex flex-col gap-gutter-sm pt-gutter-md border-t border-dark-outline-variant">
          <span className="font-label text-label-md text-dark-on-surface-variant px-gutter-sm">
            Syllabus Progress
          </span>
          <div className="flex flex-col gap-gutter-sm px-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-md text-dark-on-surface">Class 11</span>
              <span className="font-mono text-mono-md heatmap-text tabular-nums">
                {class11Progress}%
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-dark-surface-container-high overflow-hidden">
              <div
                className="h-full rounded-full heatmap-gradient-horizontal transition-all duration-200"
                style={{ width: `${class11Progress}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs">
              <span className="font-body text-body-md text-dark-on-surface">Class 12</span>
              <span className="font-mono text-mono-md heatmap-text tabular-nums">
                {class12Progress}%
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-dark-surface-container-high overflow-hidden">
              <div
                className="h-full rounded-full heatmap-gradient-horizontal transition-all duration-200"
                style={{ width: `${class12Progress}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Student Exam Target & License Footer */}
      <div className="hidden lg:flex flex-col pt-gutter-lg border-t border-dark-outline-variant gap-2.5">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <div className="w-9 h-9 rounded-full bg-dark-surface-container-high border border-dark-outline text-dark-on-surface flex items-center justify-center shrink-0">
              <span className="font-label text-label-md">AR</span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-label text-label-lg text-dark-on-surface truncate">
                {license?.studentName || 'Student'}
              </span>
              <span className="font-label text-label-md text-dark-on-surface-variant truncate">
                {license?.durationMonths || 6}-Month Access
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelectSection('hub')}
            title="View saved notebook entries"
            className="font-mono text-mono-md heatmap-text tabular-nums px-gutter-xs py-0.5 rounded bg-dark-surface-container border border-dark-outline-variant hover:border-dark-outline transition-colors shrink-0"
          >
            {savedCount} saved
          </button>
        </div>

        {/* License status & renewal button */}
        <button
          type="button"
          onClick={onOpenLicenseModal}
          className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
            status.expired
              ? 'bg-red-500/10 border-red-500/30 text-red-300 hover:bg-red-500/20'
              : 'bg-[#181C24] border-[#2A3241] text-amber-300 hover:bg-[#202733]'
          }`}
        >
          <span className="flex items-center gap-1.5 truncate">
            {status.expired ? <Clock className="w-3.5 h-3.5 shrink-0 text-red-400" /> : <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-amber-400" />}
            <span className="truncate">{status.expired ? 'License Expired' : `${status.daysRemaining}d Left (${license?.durationMonths}M)`}</span>
          </span>
          <span className="text-[11px] underline opacity-80 hover:opacity-100 shrink-0">Manage</span>
        </button>

        {/* Contact Developer Modal Trigger */}
        <button
          type="button"
          onClick={onOpenContactModal}
          className="w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-dark-surface-container hover:bg-dark-surface-container-high border border-dark-outline-variant text-slate-300 hover:text-white transition-colors"
        >
          <Mail className="w-3.5 h-3.5 text-amber-400" />
          <span>Contact Developer</span>
        </button>

        {/* Developer Real-Time Alerts Inbox Trigger */}
        <button
          type="button"
          onClick={onOpenDeveloperAlertsModal}
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#12151B] hover:bg-[#1A202C] border border-[#2A3241] text-amber-300 hover:border-amber-400 transition-colors"
        >
          <span className="flex items-center gap-1.5">
            <Bell className="w-3.5 h-3.5 text-amber-400" />
            <span>Developer Alerts</span>
          </span>
          {pendingAlertsCount > 0 ? (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950 animate-pulse">
              {pendingAlertsCount}
            </span>
          ) : (
            <span className="text-[10px] font-mono text-slate-500">Inbox</span>
          )}
        </button>
      </div>
    </aside>
  );
}
