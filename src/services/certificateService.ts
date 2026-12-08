import { doc, getDoc, type DocumentData } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  isValidCertificateIdFormat,
  normalizeCertificateId,
  type CertificateRecord,
} from '../types/certificate';

export type VerificationLookupResult =
  | { status: 'found'; record: CertificateRecord }
  | { status: 'not_found'; normalizedId: string }
  | { status: 'invalid_format'; normalizedId: string }
  | { status: 'service_unavailable'; message: string; code?: string };

function mapDocToCertificate(id: string, data: DocumentData): CertificateRecord {
  return {
    certificateId: typeof data.certificateId === 'string' ? data.certificateId : id,
    idLabel: data.idLabel === 'Intern ID' ? 'Intern ID' : 'Certificate ID',
    studentName: String(data.studentName ?? ''),
    programType: String(data.programType ?? ''),
    courseName: String(data.courseName ?? ''),
    category: String(data.category ?? ''),
    duration: String(data.duration ?? ''),
    domain: String(data.domain ?? ''),
    companyName: String(data.companyName ?? ''),
    startDate: String(data.startDate ?? ''),
    endDate: String(data.endDate ?? ''),
    certificateStatus: String(data.certificateStatus ?? ''),
    verificationStatus:
      data.verificationStatus === 'VERIFIED' ||
      data.verificationStatus === 'REVOKED' ||
      data.verificationStatus === 'PENDING'
        ? data.verificationStatus
        : 'PENDING',
    issuerAuthorized: Boolean(data.issuerAuthorized),
    remarks: typeof data.remarks === 'string' ? data.remarks : '',
    revocationReason: typeof data.revocationReason === 'string' ? data.revocationReason : '',
    createdBy: String(data.createdBy ?? ''),
    createdAt: data.createdAt ?? null,
    updatedAt: data.updatedAt ?? null,
  };
}

/**
 * Queries Firestore directly by exact Certificate ID.
 * Never fabricates VERIFIED statuses and never hides database errors.
 */
export async function fetchCertificateById(rawId: string): Promise<VerificationLookupResult> {
  const normalizedId = normalizeCertificateId(rawId);
  if (!isValidCertificateIdFormat(normalizedId)) {
    return { status: 'invalid_format', normalizedId };
  }

  const docPath = `certificates/${normalizedId}`;
  try {
    const snap = await getDoc(doc(db, 'certificates', normalizedId));
    if (!snap.exists()) {
      return { status: 'not_found', normalizedId };
    }
    return {
      status: 'found',
      record: mapDocToCertificate(snap.id, snap.data()),
    };
  } catch (error) {
    const code = (error as { code?: string }).code;
    const rawMessage =
      error instanceof Error
        ? error.message
        : 'Unable to reach the certificate verification database.';
    try {
      handleFirestoreError(error, OperationType.GET, docPath);
    } catch {
      return {
        status: 'service_unavailable',
        message: rawMessage,
        code,
      };
    }
  }
}
