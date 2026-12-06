/**
 * Security Rules Verification Suite Specification (Dirty Dozen Payloads)
 * Intended for execution with @firebase/rules-unit-testing against the Firestore Emulator.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

const VALID_BASE_CERT = {
  certificateId: 'CT68242',
  studentName: 'MOHAMED ASHFAK M',
  programType: 'Internship',
  courseName: 'Web Development',
  category: 'Web Development',
  duration: '6 Weeks',
  domain: 'WEB DEVELOPMENT',
  companyName: 'CODTECH IT SOLUTIONS PRIVATE LIMITED',
  startDate: '05 August 2026',
  endDate: '20 September 2026',
  certificateStatus: 'Successfully Completed',
  verificationStatus: 'VERIFIED',
  issuerAuthorized: true,
  remarks: 'Demonstrated strong technical and analytical skills.',
  createdBy: 'admin_uid_1',
};

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Public Write Injection',
    operation: 'create',
    path: '/certificates/CT99999',
    auth: null,
    payload: { ...VALID_BASE_CERT, certificateId: 'CT99999' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Public Bulk List Scraping',
    operation: 'list',
    path: '/certificates',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unverified Email Spoof Attack',
    operation: 'create',
    path: '/certificates/CT99999',
    auth: { uid: 'spoof_uid', email: 'pradeepsakthivel2008@gmail.com', email_verified: false },
    payload: { ...VALID_BASE_CERT, certificateId: 'CT99999', createdBy: 'spoof_uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Self-Assigned Admin Role Escalation',
    operation: 'create',
    path: '/admins/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: {
      uid: 'attacker_uid',
      email: 'attacker@example.com',
      displayName: 'Attacker',
      role: 'super_admin',
      addedBy: 'attacker_uid',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow Ghost Field Injection',
    operation: 'create',
    path: '/certificates/CT88888',
    auth: { uid: 'admin_uid_1', email: 'pradeepsakthivel2008@gmail.com', email_verified: true },
    payload: { ...VALID_BASE_CERT, certificateId: 'CT88888', shadowOverride: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'ID Poisoning & Mismatch',
    operation: 'create',
    path: '/certificates/' + 'A'.repeat(200),
    auth: { uid: 'admin_uid_1', email: 'pradeepsakthivel2008@gmail.com', email_verified: true },
    payload: { ...VALID_BASE_CERT, certificateId: 'CT00001' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Unauthorized VERIFIED Status Bypass',
    operation: 'create',
    path: '/certificates/CT77777',
    auth: { uid: 'admin_uid_1', email: 'pradeepsakthivel2008@gmail.com', email_verified: true },
    payload: {
      ...VALID_BASE_CERT,
      certificateId: 'CT77777',
      verificationStatus: 'VERIFIED',
      issuerAuthorized: false,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Client Timestamp Forgery',
    operation: 'create',
    path: '/certificates/CT77776',
    auth: { uid: 'admin_uid_1', email: 'pradeepsakthivel2008@gmail.com', email_verified: true },
    payload: {
      ...VALID_BASE_CERT,
      certificateId: 'CT77776',
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Identity Spoofing in createdBy',
    operation: 'create',
    path: '/certificates/CT77775',
    auth: { uid: 'admin_uid_1', email: 'pradeepsakthivel2008@gmail.com', email_verified: true },
    payload: {
      ...VALID_BASE_CERT,
      certificateId: 'CT77775',
      createdBy: 'forged_other_admin',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Immutable Field Tampering on Update',
    operation: 'update',
    path: '/certificates/CT68242',
    auth: { uid: 'admin_uid_1', email: 'pradeepsakthivel2008@gmail.com', email_verified: true },
    payload: {
      ...VALID_BASE_CERT,
      createdBy: 'different_uid',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Value Poisoning Oversized String on Update',
    operation: 'update',
    path: '/certificates/CT68242',
    auth: { uid: 'admin_uid_1', email: 'pradeepsakthivel2008@gmail.com', email_verified: true },
    payload: {
      ...VALID_BASE_CERT,
      studentName: 'X'.repeat(500),
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'PII Blanket Read on Admin Profile & Certificate Record Deletion',
    operation: 'delete',
    path: '/certificates/CT68242',
    auth: { uid: 'admin_uid_1', email: 'pradeepsakthivel2008@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
];
