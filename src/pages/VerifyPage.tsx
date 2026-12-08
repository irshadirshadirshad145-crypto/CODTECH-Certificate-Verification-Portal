import {
  AlertCircle,
  Award,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  RefreshCw,
  Search,
  ServerOff,
  ShieldAlert,
  ShieldCheck,
  User,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { QrCodeCard } from '../components/QrCodeCard';
import { VerificationFooter } from '../components/VerificationFooter';
import {
  fetchCertificateById,
  type VerificationLookupResult,
} from '../services/certificateService';
import {
  isValidCertificateIdFormat,
  normalizeCertificateId,
  OFFICIAL_COMPANY_NAME,
} from '../types/certificate';

export function VerifyPage() {
  const { certificateId: routeParam = 'CT68261' } = useParams<{ certificateId: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<VerificationLookupResult | null>(null);
  const [searchId, setSearchId] = useState('');
  const [searchError, setSearchError] = useState<string | null>(null);

  const runVerification = useCallback(async (id: string) => {
    setLoading(true);
    const lookup = await fetchCertificateById(id);
    setResult(lookup);
    setLoading(false);
  }, []);

  useEffect(() => {
    const decoded = decodeURIComponent(routeParam || 'CT68261');
    setSearchId(normalizeCertificateId(decoded));
    setSearchError(null);
    void runVerification(decoded);
  }, [routeParam, runVerification]);

  const handleLookupSubmit = (e: FormEvent) => {
    e.preventDefault();
    const normalized = normalizeCertificateId(searchId);
    if (!isValidCertificateIdFormat(normalized)) {
      setSearchError('Enter a valid ID (3–32 letters or numbers, e.g. CT68248).');
      return;
    }
    setSearchError(null);
    if (normalized === normalizeCertificateId(decodeURIComponent(routeParam || ''))) {
      void runVerification(normalized);
      return;
    }
    navigate(`/verify/${encodeURIComponent(normalized)}`);
  };

  const isStrictlyVerified =
    result?.status === 'found' &&
    result.record.verificationStatus === 'VERIFIED' &&
    result.record.issuerAuthorized === true;

  const isRevoked =
    result?.status === 'found' && result.record.verificationStatus === 'REVOKED';

  const isPending =
    result?.status === 'found' && !isStrictlyVerified && !isRevoked;

  const recordIdLabel =
    result?.status === 'found' ? result.record.idLabel || 'Certificate ID' : 'Certificate ID';
  const isInternIdRecord = recordIdLabel === 'Intern ID';

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Minimal Single-Page Brand Header with Inline Lookup */}
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2.5 text-slate-900 font-bold text-sm sm:text-base tracking-tight whitespace-nowrap shrink-0">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#4F46E5] via-[#6D28D9] to-[#2563EB] flex items-center justify-center text-white shrink-0">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            </span>
            <span>{OFFICIAL_COMPANY_NAME}</span>
          </div>

          <form
            onSubmit={handleLookupSubmit}
            className="w-full sm:w-auto flex items-center gap-2"
            noValidate
          >
            <div className="relative flex-1 sm:w-44">
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                aria-label="Search by Certificate or Intern ID"
                value={searchId}
                onChange={(e) => {
                  setSearchId(e.target.value.toUpperCase());
                  if (searchError) setSearchError(null);
                }}
                placeholder="Enter ID (e.g. CT68248)"
                autoComplete="off"
                spellCheck={false}
                className="w-full h-9 pl-8 pr-2.5 font-mono text-xs font-semibold text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
              />
            </div>
            <button
              type="submit"
              className="h-9 px-3.5 text-xs font-semibold text-white bg-gradient-to-r from-[#4F46E5] to-[#2563EB] hover:opacity-95 rounded-lg transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              Verify
            </button>
          </form>
        </div>
        {searchError && (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 pb-2.5">
            <p role="alert" className="text-xs text-red-600 font-medium text-right">
              {searchError}
            </p>
          </div>
        )}
      </header>

      <main className="flex-1 py-10 sm:py-14">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          {/* Loading Skeleton */}
          {loading && (
            <div
              className="space-y-6 animate-pulse"
              aria-busy="true"
              aria-label="Verifying certificate record"
            >
              <div className="flex flex-col items-center text-center py-4">
                <div className="w-16 h-16 rounded-full bg-slate-100 mb-4" />
                <div className="h-7 w-64 bg-slate-100 rounded-lg mb-3" />
                <div className="h-7 w-28 bg-slate-100 rounded-lg" />
              </div>
              <div className="h-36 rounded-2xl bg-slate-100" />
              <div className="h-36 rounded-2xl bg-slate-100" />
              <div className="h-52 rounded-2xl bg-slate-100" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="h-28 rounded-2xl bg-slate-100" />
                <div className="h-28 rounded-2xl bg-slate-100" />
              </div>
            </div>
          )}

          {/* STATE 1: VALID & ISSUER-AUTHORIZED VERIFIED RECORD */}
          {!loading && result?.status === 'found' && isStrictlyVerified && (
            <div className="space-y-7">
              {/* 1. Verification Status */}
              <section className="text-center pt-1">
                <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-9 h-9" strokeWidth={2.25} aria-hidden="true" />
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Valid Certificate Verified
                </h1>

                <div className="mt-3.5 inline-flex items-center gap-2 px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs sm:text-sm font-bold tracking-wider">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>VERIFIED</span>
                </div>
              </section>

              {/* 2. Identifier Gradient Card (Accurately displays Intern ID vs Certificate ID) */}
              <section
                aria-label={recordIdLabel}
                className="rounded-2xl bg-gradient-to-r from-[#4F46E5] via-[#6D28D9] to-[#2563EB] px-6 py-9 sm:py-10 text-center text-white shadow-lg shadow-indigo-900/10"
              >
                <p className="text-sm font-medium text-indigo-100 tracking-wide">
                  {recordIdLabel}
                </p>
                <p className="mt-2 font-mono text-3xl sm:text-5xl font-bold tracking-wider tabular-nums">
                  {result.record.certificateId}
                </p>
              </section>

              {/* 3. Student Information */}
              <section aria-labelledby="student-info-heading">
                <div className="flex items-center gap-2.5 mb-3">
                  <User className="w-5 h-5 text-indigo-600" aria-hidden="true" />
                  <h2
                    id="student-info-heading"
                    className="text-lg font-bold text-slate-900"
                  >
                    Student Information
                  </h2>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-6">
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        {isInternIdRecord ? 'Intern Name' : 'Student Name'}
                      </dt>
                      <dd className="mt-1.5 text-lg font-bold text-slate-900">
                        {result.record.studentName}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">{recordIdLabel}</dt>
                      <dd className="mt-1.5 font-mono text-lg font-bold text-indigo-700 tabular-nums">
                        {result.record.certificateId}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Certificate Status</dt>
                      <dd className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                        <Award className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                        <span>{result.record.certificateStatus}</span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Program Type</dt>
                      <dd className="mt-1.5 text-sm font-semibold text-slate-900">
                        {result.record.programType}
                      </dd>
                    </div>
                  </dl>

                  {result.record.remarks && (
                    <div className="mt-5 pt-4 border-t border-slate-100">
                      <p className="text-xs font-medium text-slate-500">Remarks</p>
                      <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                        {result.record.remarks}
                      </p>
                    </div>
                  )}
                </div>
              </section>

              {/* 4. Course Details */}
              <section aria-labelledby="course-details-heading">
                <div className="flex items-center gap-2.5 mb-3">
                  <BookOpen className="w-5 h-5 text-indigo-600" aria-hidden="true" />
                  <h2
                    id="course-details-heading"
                    className="text-lg font-bold text-slate-900"
                  >
                    Course Details
                  </h2>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-6">
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Course Name</dt>
                      <dd className="mt-1.5 text-base font-bold text-slate-900">
                        {result.record.courseName}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Category</dt>
                      <dd className="mt-1.5 text-base font-semibold text-slate-900">
                        {result.record.category}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Domain</dt>
                      <dd className="mt-1.5 text-sm font-semibold text-slate-900">
                        {result.record.domain}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Duration</dt>
                      <dd className="mt-1.5 inline-flex items-center gap-1.5 text-base font-semibold text-slate-900 tabular-nums">
                        <Clock className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                        <span>{result.record.duration}</span>
                      </dd>
                    </div>
                    <div className="sm:col-span-2 pt-4 border-t border-slate-100">
                      <dt className="text-xs font-medium text-slate-500">Company Name</dt>
                      <dd className="mt-1.5 inline-flex items-center gap-2 text-base font-bold text-slate-900">
                        <Building2 className="w-4 h-4 text-indigo-600 shrink-0" aria-hidden="true" />
                        <span>{result.record.companyName}</span>
                      </dd>
                    </div>
                  </dl>
                </div>
              </section>

              {/* 5. Internship Period (Separate Start Date & End Date Cards) */}
              <section aria-labelledby="internship-period-heading">
                <div className="flex items-center gap-2.5 mb-3">
                  <Calendar className="w-5 h-5 text-indigo-600" aria-hidden="true" />
                  <h2
                    id="internship-period-heading"
                    className="text-lg font-bold text-slate-900"
                  >
                    Internship Period
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white border border-slate-200 rounded-2xl p-6">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                      <Calendar className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                      <span>Start Date</span>
                    </div>
                    <p className="mt-2.5 text-lg font-bold text-slate-900 tabular-nums">
                      {result.record.startDate}
                    </p>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-2xl p-6">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                      <Calendar className="w-4 h-4 text-blue-600" aria-hidden="true" />
                      <span>End Date</span>
                    </div>
                    <p className="mt-2.5 text-lg font-bold text-slate-900 tabular-nums">
                      {result.record.endDate}
                    </p>
                  </div>
                </div>
              </section>

              {/* 6. Direct Verification QR Code */}
              <section aria-label="Verification QR Code">
                <QrCodeCard
                  certificateId={result.record.certificateId}
                  studentName={result.record.studentName}
                  idLabel={recordIdLabel}
                />
              </section>
            </div>
          )}

          {/* STATE 2: CERTIFICATE REVOKED */}
          {!loading && result?.status === 'found' && isRevoked && (
            <div className="space-y-7">
              <section className="text-center pt-2">
                <div className="w-16 h-16 rounded-full bg-red-50 border border-red-200 text-red-600 flex items-center justify-center mx-auto mb-4">
                  <ShieldAlert className="w-9 h-9" strokeWidth={2.2} aria-hidden="true" />
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-red-700 tracking-tight">
                  CERTIFICATE REVOKED
                </h1>

                <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-lg mx-auto leading-relaxed">
                  This certificate record has been revoked by the issuing authority and is no
                  longer valid.
                </p>
              </section>

              <section className="rounded-2xl bg-slate-900 px-6 py-8 text-center text-white">
                <p className="text-sm font-medium text-slate-400">Revoked {recordIdLabel}</p>
                <p className="mt-2 font-mono text-3xl sm:text-4xl font-bold tracking-wider tabular-nums line-through decoration-red-400/80">
                  {result.record.certificateId}
                </p>
              </section>

              <div className="bg-red-50/70 border border-red-200 rounded-2xl p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h2 className="text-base font-bold text-red-900">Revocation Notice</h2>
                    <p className="mt-1 text-sm text-red-800 leading-relaxed">
                      {result.record.revocationReason ||
                        'This credential has been withdrawn from active verified status.'}
                    </p>
                  </div>
                </div>

                <dl className="pt-4 border-t border-red-200/80 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-xs font-medium text-red-700">
                      {isInternIdRecord ? 'Intern Name' : 'Student Name'}
                    </dt>
                    <dd className="mt-1 font-semibold text-slate-900">
                      {result.record.studentName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-red-700">Company Name</dt>
                    <dd className="mt-1 font-semibold text-slate-900">
                      {result.record.companyName}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          )}

          {/* STATE 3: REGISTERED RECORD PENDING ISSUER AUTHORIZATION */}
          {!loading && result?.status === 'found' && isPending && (
            <div className="space-y-7">
              <section className="text-center pt-2">
                <div className="w-16 h-16 rounded-full bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-9 h-9" strokeWidth={2.2} aria-hidden="true" />
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Verification Pending Authorization
                </h1>

                <p className="mt-3 text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                  This record exists in the registry, but issuer authorization has not been
                  confirmed.
                </p>
              </section>

              <section className="rounded-2xl bg-slate-800 px-6 py-8 text-center text-white">
                <p className="text-sm font-medium text-slate-300">{recordIdLabel}</p>
                <p className="mt-2 font-mono text-3xl sm:text-4xl font-bold tracking-wider tabular-nums">
                  {result.record.certificateId}
                </p>
              </section>
            </div>
          )}

          {/* STATE 4: INVALID CERTIFICATE (Unknown ID or Malformed ID) */}
          {!loading &&
            (result?.status === 'not_found' || result?.status === 'invalid_format') && (
              <section className="text-center py-10">
                <div className="w-16 h-16 rounded-full bg-red-50 border border-red-200 text-red-600 flex items-center justify-center mx-auto mb-4">
                  <XCircle className="w-9 h-9" strokeWidth={2.2} aria-hidden="true" />
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-red-700 tracking-tight">
                  INVALID CERTIFICATE
                </h1>

                <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-md mx-auto leading-relaxed">
                  {result.status === 'invalid_format'
                    ? 'The lookup ID in the URL is not in a valid format.'
                    : `No registered certificate record matching "${result.normalizedId}" was found in the database.`}
                </p>
              </section>
            )}

          {/* STATE 5: DATABASE / SERVICE UNAVAILABLE (Never hidden, never fake VERIFIED) */}
          {!loading && result?.status === 'service_unavailable' && (
            <section className="text-center py-10">
              <div className="w-16 h-16 rounded-full bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto mb-4">
                <ServerOff className="w-9 h-9" strokeWidth={2} aria-hidden="true" />
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                VERIFICATION SERVICE UNAVAILABLE
              </h1>

              <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-md mx-auto leading-relaxed">
                Unable to reach the certificate verification database. Verification cannot be
                completed until the database connection is available.
              </p>

              <p className="mt-3 font-mono text-xs text-slate-500 max-w-md mx-auto break-words">
                {result.code ? `${result.code}: ` : ''}
                {result.message}
              </p>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => void runVerification(decodeURIComponent(routeParam || 'CT68261'))}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  <span>Retry Verification</span>
                </button>
              </div>
            </section>
          )}
        </div>
      </main>

      <VerificationFooter isIssuerConfirmed={isStrictlyVerified} />
    </div>
  );
}
