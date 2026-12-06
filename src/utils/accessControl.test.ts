import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyAdminPin, isLicenseExpired } from './accessControl';
import { normalizePhysicsInput } from './normalizePhysicsSpeech';

test('verifyAdminPin accepts 1947 and 2026, rejects other pins', () => {
  assert.equal(verifyAdminPin('1947'), true);
  assert.equal(verifyAdminPin('2026'), true);
  assert.equal(verifyAdminPin('0000'), false);
  assert.equal(verifyAdminPin('1234'), false);
  assert.equal(verifyAdminPin(''), false);
});

test('isLicenseExpired returns expired=true when null license is passed', () => {
  const result = isLicenseExpired(null);
  assert.equal(result.expired, true);
  assert.equal(result.daysRemaining, 0);
  assert.equal(result.expiryDateStr, 'Expired');
});

test('isLicenseExpired returns active status for future license', () => {
  const futureLicense = {
    studentName: 'Test Student',
    studentEmail: 'student@example.com',
    startDate: new Date().toISOString(),
    durationMonths: 6,
    assignedBy: 'Admin',
  };
  const result = isLicenseExpired(futureLicense);
  assert.equal(result.expired, false);
  assert.ok(result.daysRemaining >= 170 && result.daysRemaining <= 185);
});

test('isLicenseExpired flags past license as expired', () => {
  const oldDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString();
  const expiredLicense = {
    studentName: 'Past Student',
    studentEmail: 'past@example.com',
    startDate: oldDate,
    durationMonths: 3,
    assignedBy: 'Admin',
  };
  const result = isLicenseExpired(expiredLicense);
  assert.equal(result.expired, true);
  assert.equal(result.daysRemaining, 0);
});

test('normalizePhysicsInput normalizes spoken naught and trigonometric notations', () => {
  assert.equal(normalizePhysicsInput('omega naught'), 'ω_0');
  assert.equal(normalizePhysicsInput('mu not is constant'), 'μ_0 is constant');
  assert.equal(normalizePhysicsInput('I not'), 'I_0');
  assert.equal(normalizePhysicsInput('sin squared theta'), 'sin^2 theta');
  assert.equal(normalizePhysicsInput('tan inverse x'), 'tan^{-1} x');
});
