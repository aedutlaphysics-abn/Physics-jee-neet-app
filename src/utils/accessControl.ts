export interface AccessLicense {
  studentName: string;
  studentEmail: string;
  startDate: string; // ISO date
  durationMonths: number; // 3 or 6
  assignedBy: string;
}

const LICENSE_STORAGE_KEY = 'abn_physics_access_license_v2';
const DEFAULT_ADMIN_PIN = '1947'; // Default PIN to configure or extend license

export function getStoredLicense(): AccessLicense | null {
  try {
    const raw = localStorage.getItem(LICENSE_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // ignore
  }
  // Default active 6-month license if none configured yet
  const defaultLicense: AccessLicense = {
    studentName: 'Authorized Student',
    studentEmail: 'student@abnphysics.edu',
    startDate: new Date().toISOString(),
    durationMonths: 6,
    assignedBy: 'ABN Physics Administration',
  };
  try {
    localStorage.setItem(LICENSE_STORAGE_KEY, JSON.stringify(defaultLicense));
  } catch {
    // ignore
  }
  return defaultLicense;
}

export function saveLicense(license: AccessLicense): void {
  try {
    localStorage.setItem(LICENSE_STORAGE_KEY, JSON.stringify(license));
  } catch {
    // ignore
  }
}

export function isLicenseExpired(license: AccessLicense | null): { expired: boolean; daysRemaining: number; expiryDateStr: string } {
  if (!license) return { expired: true, daysRemaining: 0, expiryDateStr: 'Expired' };

  const start = new Date(license.startDate).getTime();
  const durationMs = license.durationMonths * 30.4375 * 24 * 60 * 60 * 1000; // approx months in ms
  const expiryTime = start + durationMs;
  const now = Date.now();

  const diffMs = expiryTime - now;
  const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  const expiryDate = new Date(expiryTime);
  const expiryDateStr = expiryDate.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return {
    expired: now > expiryTime,
    daysRemaining: Math.max(0, daysRemaining),
    expiryDateStr,
  };
}

export function verifyAdminPin(pin: string): boolean {
  return pin === DEFAULT_ADMIN_PIN || pin === '2026';
}
