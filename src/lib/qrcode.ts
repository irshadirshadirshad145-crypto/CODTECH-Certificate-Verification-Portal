import QRCode from 'qrcode';
import { OFFICIAL_COMPANY_NAME, normalizeCertificateId } from '../types/certificate';

export function getVerificationBaseUrl(): string {
  const configured = import.meta.env.VITE_PUBLIC_APP_URL as string | undefined;
  if (configured && configured.trim().length > 0) {
    return configured.trim().replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && window.location.origin) {
    return window.location.origin.replace(/\/+$/, '');
  }
  return '';
}

export function getVerificationUrl(certificateId: string): string {
  const normalized = normalizeCertificateId(certificateId);
  const base = getVerificationBaseUrl();
  return `${base}/verify/${encodeURIComponent(normalized)}`;
}

export async function generateQrDataUrl(certificateId: string, width = 320): Promise<string> {
  const url = getVerificationUrl(certificateId);
  return QRCode.toDataURL(url, {
    width,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#0F172A',
      light: '#FFFFFF',
    },
  });
}

/**
 * Generates a high-resolution PNG containing the scannable QR code with clean branding
 * and triggers a browser PNG download.
 */
export async function downloadCertificateQrPng(
  certificateId: string,
  studentName?: string,
  idLabel = 'Certificate ID'
): Promise<void> {
  const normalized = normalizeCertificateId(certificateId);
  const url = getVerificationUrl(normalized);

  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, url, {
    width: 720,
    margin: 3,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#0F172A',
      light: '#FFFFFF',
    },
  });

  const canvasWidth = 880;
  const canvasHeight = 1080;
  const outputCanvas = document.createElement('canvas');
  outputCanvas.width = canvasWidth;
  outputCanvas.height = canvasHeight;

  const ctx = outputCanvas.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to initialize canvas context for PNG export.');
  }

  // Crisp white card background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Top purple-blue gradient header strip
  const gradient = ctx.createLinearGradient(0, 0, canvasWidth, 0);
  gradient.addColorStop(0, '#4F46E5');
  gradient.addColorStop(0.5, '#6D28D9');
  gradient.addColorStop(1, '#2563EB');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvasWidth, 148);

  // Header typography
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(OFFICIAL_COMPANY_NAME, canvasWidth / 2, 66);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.font = '500 20px "DM Sans", system-ui, sans-serif';
  ctx.fillText('Certificate Verification QR Code', canvasWidth / 2, 108);

  // QR Code centered
  const qrX = (canvasWidth - qrCanvas.width) / 2;
  const qrY = 186;
  ctx.drawImage(qrCanvas, qrX, qrY);

  // Subtle divider line
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 932);
  ctx.lineTo(canvasWidth - 80, 932);
  ctx.stroke();

  // Identifier + optional Student Name footer
  ctx.fillStyle = '#0F172A';
  ctx.font = '700 30px "JetBrains Mono", monospace';
  ctx.fillText(`${idLabel}: ${normalized}`, canvasWidth / 2, 982);

  if (studentName) {
    ctx.fillStyle = '#475569';
    ctx.font = '500 21px "DM Sans", system-ui, sans-serif';
    ctx.fillText(studentName.slice(0, 48), canvasWidth / 2, 1020);
  }

  ctx.fillStyle = '#64748B';
  ctx.font = '400 16px "DM Sans", system-ui, sans-serif';
  ctx.fillText('Scan with any mobile camera to verify authenticity', canvasWidth / 2, 1054);

  const dataUrl = outputCanvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `CODTECH-QR-${normalized}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
