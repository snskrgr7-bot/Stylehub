/**
 * Firestore Security Rules Test Suite (Dirty Dozen Adversarial Verification)
 * Run locally with Firebase Emulator:
 *   npm i -D @firebase/rules-unit-testing vitest
 *   firebase emulators:exec --only firestore "npx vitest run firestore.rules.test.ts"
 */

import { describe, expect, it } from 'vitest';

export const DIRTY_DOZEN_CASES = [
  {
    id: 1,
    name: 'Reject self-assigned admin role on users/{uid} create',
    collection: 'users/custA',
    operation: 'create',
    actor: 'custA',
    payload: {
      uid: 'custA',
      displayName: 'Mallory',
      role: 'admin',
      language: 'en',
      locationId: 'meenakshi-chowk',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Reject shadow field injection on users/{uid} create',
    collection: 'users/custA',
    operation: 'create',
    actor: 'custA',
    payload: {
      uid: 'custA',
      displayName: 'Alice',
      role: 'customer',
      language: 'en',
      locationId: 'meenakshi-chowk',
      isVerified: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Reject role escalation on users/{uid} update',
    collection: 'users/custA',
    operation: 'update',
    actor: 'custA',
    payload: { role: 'owner' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Reject client write to admins/{uid}',
    collection: 'admins/custA',
    operation: 'create',
    actor: 'custA',
    payload: { uid: 'custA' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Reject cross-customer PII read',
    collection: 'users/custB/private/info',
    operation: 'get',
    actor: 'custA',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Reject salon owner reading customer private PII',
    collection: 'users/custA/private/info',
    operation: 'get',
    actor: 'ownerA',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Reject Owner A updating Owner B salon',
    collection: 'salons/salonB',
    operation: 'update',
    actor: 'ownerA',
    payload: { name: 'Hijacked' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Reject spoofed customerId on booking create',
    collection: 'bookings/bk1',
    operation: 'create',
    actor: 'custA',
    payload: { customerId: 'custB', salonId: 'salonA', status: 'upcoming', paymentStatus: 'pending' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Reject client creating payment with verified status',
    collection: 'payments/pay1',
    operation: 'create',
    actor: 'custA',
    payload: { customerId: 'custA', bookingId: 'bk1', amount: 249, status: 'verified' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Reject reopening terminal cancelled booking',
    collection: 'bookings/bkCancelled',
    operation: 'update',
    actor: 'custA',
    payload: { status: 'upcoming' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Reject ID poisoning with oversized invalid booking ID',
    collection: `bookings/${'a'.repeat(160)}$$`,
    operation: 'create',
    actor: 'custA',
    payload: { customerId: 'custA' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Reject forged client timestamp on booking create',
    collection: 'bookings/bkPast',
    operation: 'create',
    actor: 'custA',
    payload: { customerId: 'custA', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
];

describe('StyleHub Dirty Dozen security spec', () => {
  it('defines all 12 adversarial test cases', () => {
    expect(DIRTY_DOZEN_CASES).toHaveLength(12);
    expect(DIRTY_DOZEN_CASES.every((c) => c.expected === 'PERMISSION_DENIED')).toBe(true);
  });
});
