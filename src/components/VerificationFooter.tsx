import { ShieldCheck } from 'lucide-react';
import { OFFICIAL_COMPANY_NAME } from '../types/certificate';

interface VerificationFooterProps {
  /**
   * True ONLY when an active certificate record is verified AND issuerAuthorized === true.
   */
  isIssuerConfirmed?: boolean;
}

export function VerificationFooter({ isIssuerConfirmed = false }: VerificationFooterProps) {
  return (
    <footer className="bg-[#0B1528] text-slate-300 mt-auto border-t border-slate-800/80">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-9 text-center">
        <div className="inline-flex items-center gap-2 text-white font-semibold text-sm tracking-wide mb-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{OFFICIAL_COMPANY_NAME}</span>
        </div>

        <p className="text-sm text-slate-200 font-medium leading-relaxed">
          Certificate information is available in the registered certificate records.
        </p>

        {isIssuerConfirmed && (
          <p className="mt-1.5 text-xs text-emerald-300/90 leading-relaxed">
            Record authenticity is confirmed by the registered issuing authority.
          </p>
        )}

        <p className="mt-5 pt-5 border-t border-slate-800 text-xs text-slate-400">
          &copy; {new Date().getFullYear()} {OFFICIAL_COMPANY_NAME}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
