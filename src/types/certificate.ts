import type { Timestamp } from 'firebase/firestore';

export type VerificationStatus = 'VERIFIED' | 'REVOKED' | 'PENDING';
export type IdentifierLabel = 'Certificate ID' | 'Intern ID';

export interface CertificateRecord {
  certificateId: string;
  idLabel?: IdentifierLabel;
  studentName: string;
  programType: string;
  courseName: string;
  category: string;
  duration: string;
  domain: string;
  companyName: string;
  startDate: string;
  endDate: string;
  certificateStatus: string;
  verificationStatus: VerificationStatus;
  issuerAuthorized: boolean;
  remarks?: string;
  revocationReason?: string;
  createdBy: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface CertificateFormInput {
  certificateId: string;
  studentName: string;
  programType: string;
  courseName: string;
  category: string;
  duration: string;
  domain: string;
  companyName: string;
  startDate: string;
  endDate: string;
  certificateStatus: string;
  verificationStatus: VerificationStatus;
  issuerAuthorized: boolean;
  remarks: string;
  revocationReason?: string;
}

export interface AdminProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'admin' | 'super_admin';
  addedBy: string;
  createdAt: Timestamp | null;
}

/**
 * Synchronized verbatim with firebase-blueprint.json and firestore.rules
 */
export const CERTIFICATE_CONSTRAINTS = {
  certificateId: { minLength: 3, maxLength: 32, pattern: /^[A-Z0-9_-]+$/ },
  studentName: { minLength: 2, maxLength: 120 },
  programType: { minLength: 2, maxLength: 60 },
  courseName: { minLength: 2, maxLength: 150 },
  category: { minLength: 2, maxLength: 80 },
  duration: { minLength: 2, maxLength: 60 },
  domain: { minLength: 2, maxLength: 100 },
  companyName: { minLength: 2, maxLength: 150 },
  startDate: { minLength: 4, maxLength: 40 },
  endDate: { minLength: 4, maxLength: 40 },
  certificateStatus: { minLength: 2, maxLength: 60 },
  remarks: { maxLength: 1000 },
  revocationReason: { maxLength: 500 },
} as const;

export const OFFICIAL_COMPANY_NAME = 'CODTECH IT SOLUTIONS PRIVATE LIMITED';

export const REQUIRED_RECORD_CT68242: CertificateFormInput = {
  certificateId: 'CT68242',
  studentName: 'MOHAMED ASHFAK M',
  programType: 'Internship',
  courseName: 'Web Development',
  category: 'Web Development',
  duration: '6 Weeks',
  domain: 'WEB DEVELOPMENT',
  companyName: OFFICIAL_COMPANY_NAME,
  startDate: '05 August 2026',
  endDate: '20 September 2026',
  certificateStatus: 'Successfully Completed',
  verificationStatus: 'VERIFIED',
  issuerAuthorized: true,
  remarks:
    'Demonstrated strong technical and analytical skills, and a positive learning attitude throughout the internship.',
  revocationReason: '',
};

export function normalizeCertificateId(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

export function isValidCertificateIdFormat(id: string): boolean {
  const normalized = normalizeCertificateId(id);
  return (
    normalized.length >= CERTIFICATE_CONSTRAINTS.certificateId.minLength &&
    normalized.length <= CERTIFICATE_CONSTRAINTS.certificateId.maxLength &&
    CERTIFICATE_CONSTRAINTS.certificateId.pattern.test(normalized)
  );
}

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof CertificateFormInput, string>>;
  sanitized: CertificateFormInput;
}

export function validateCertificateInput(input: CertificateFormInput): ValidationResult {
  const sanitized: CertificateFormInput = {
    certificateId: normalizeCertificateId(input.certificateId),
    studentName: input.studentName.trim(),
    programType: input.programType.trim(),
    courseName: input.courseName.trim(),
    category: input.category.trim(),
    duration: input.duration.trim(),
    domain: input.domain.trim(),
    companyName: input.companyName.trim(),
    startDate: input.startDate.trim(),
    endDate: input.endDate.trim(),
    certificateStatus: input.certificateStatus.trim(),
    verificationStatus: input.verificationStatus,
    issuerAuthorized: Boolean(input.issuerAuthorized),
    remarks: (input.remarks || '').trim().slice(0, CERTIFICATE_CONSTRAINTS.remarks.maxLength),
    revocationReason: (input.revocationReason || '')
      .trim()
      .slice(0, CERTIFICATE_CONSTRAINTS.revocationReason.maxLength),
  };

  const errors: Partial<Record<keyof CertificateFormInput, string>> = {};

  if (!isValidCertificateIdFormat(sanitized.certificateId)) {
    errors.certificateId =
      'Certificate ID must be 3–32 characters using uppercase letters, numbers, hyphens, or underscores (e.g. CT68242).';
  }

  const checkLen = (
    key: Exclude<
      keyof typeof CERTIFICATE_CONSTRAINTS,
      'certificateId' | 'remarks' | 'revocationReason'
    >,
    label: string
  ) => {
    const val = sanitized[key];
    const { minLength, maxLength } = CERTIFICATE_CONSTRAINTS[key];
    if (val.length < minLength || val.length > maxLength) {
      errors[key] = `${label} must be between ${minLength} and ${maxLength} characters.`;
    }
  };

  checkLen('studentName', 'Student Name');
  checkLen('programType', 'Program Type');
  checkLen('courseName', 'Course Name');
  checkLen('category', 'Category');
  checkLen('duration', 'Duration');
  checkLen('domain', 'Domain');
  checkLen('companyName', 'Company Name');
  checkLen('startDate', 'Start Date');
  checkLen('endDate', 'End Date');
  checkLen('certificateStatus', 'Certificate Status');

  if (!['VERIFIED', 'REVOKED', 'PENDING'].includes(sanitized.verificationStatus)) {
    errors.verificationStatus = 'Verification Status must be VERIFIED, REVOKED, or PENDING.';
  }

  if (sanitized.verificationStatus === 'VERIFIED' && !sanitized.issuerAuthorized) {
    errors.issuerAuthorized =
      'Issuer authorization must be confirmed before setting status to VERIFIED.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized,
  };
}
