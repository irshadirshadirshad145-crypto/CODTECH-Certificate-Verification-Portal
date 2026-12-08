import { Check, Copy, Download, QrCode } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  downloadCertificateQrPng,
  generateQrDataUrl,
  getVerificationUrl,
} from '../lib/qrcode';

interface QrCodeCardProps {
  certificateId: string;
  studentName?: string;
  idLabel?: string;
  compact?: boolean;
}

export function QrCodeCard({
  certificateId,
  studentName,
  idLabel = 'Certificate ID',
  compact = false,
}: QrCodeCardProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrError, setQrError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const verificationUrl = getVerificationUrl(certificateId);

  useEffect(() => {
    let active = true;
    setQrError(null);
    generateQrDataUrl(certificateId, compact ? 220 : 280)
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrError('Unable to generate QR code preview.');
      });

    return () => {
      active = false;
    };
  }, [certificateId, compact]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(verificationUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadCertificateQrPng(certificateId, studentName, idLabel);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7">
      <div
        className={`flex flex-col ${
          compact ? 'items-center text-center gap-4' : 'sm:flex-row items-center gap-6 sm:gap-8'
        }`}
      >
        <div className="shrink-0 bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-center">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`Verification QR code for ${idLabel} ${certificateId}`}
              width={compact ? 164 : 184}
              height={compact ? 164 : 184}
              className="block rounded-md"
            />
          ) : (
            <div
              className={`${
                compact ? 'w-[164px] h-[164px]' : 'w-[184px] h-[184px]'
              } flex flex-col items-center justify-center bg-slate-50 rounded-md text-slate-400`}
            >
              <QrCode className="w-8 h-8 mb-2" aria-hidden="true" />
              <span className="text-xs">{qrError ?? 'Generating QR...'}</span>
            </div>
          )}
        </div>

        <div className={`min-w-0 flex-1 ${compact ? 'w-full' : ''}`}>
          <h3 className="text-base font-bold text-slate-900">
            Certificate Verification QR Code
          </h3>
          <p className="mt-1 text-sm text-slate-600 leading-relaxed">
            Scan with any smartphone camera to open this exact verification record directly.
          </p>

          <div className="mt-4 flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
            <span className="font-mono text-xs text-slate-700 truncate flex-1 select-all">
              {verificationUrl}
            </span>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-indigo-700 hover:bg-indigo-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  <span className="text-emerald-700">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy URL</span>
                </>
              )}
            </button>
          </div>

          <div className={`mt-4 flex flex-wrap gap-3 ${compact ? 'justify-center' : ''}`}>
            <button
              type="button"
              disabled={downloading || !qrDataUrl}
              onClick={() => void handleDownload()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{downloading ? 'Preparing PNG...' : 'Download QR Code'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
