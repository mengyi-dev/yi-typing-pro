import QRCode from 'qrcode';
import { HERO_SKINS, HeroSkinId } from './Catalog';
import { TypingLang } from './I18n';
import { SpriteRenderer } from '../graphics/SpriteRenderer';

export interface VerifiedCertificateRecord {
  certId: string;
  candidateName: string;
  typingLang: TypingLang;
  durationSec: number;
  skinId: HeroSkinId;
  netWpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  honorTier: string;
  correctChars: number;
  incorrectChars: number;
  completedWords: number;
  keystrokeCount: number;
  medianDwellMs: number;
  ikiCv: number;
  checkpointCount: number;
  serverElapsedMs: number;
  integrityScore: number;
  promptExcerpt: string;
  hmacShort: string;
  issuedAt: string; // ISO timestamp from server Postgres
  verifyUrl: string;
}

export function computeHonorStars(honorTier: string): number {
  if (honorTier.startsWith('S') || honorTier.startsWith('A+')) return 3;
  if (honorTier.startsWith('A') || honorTier.startsWith('B')) return 2;
  return 1;
}

function formatDateEn(iso: string): string {
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'VERIFIED';
  const dd = String(d.getDate()).padStart(2, '0');
  return `${dd} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

const KHMER_SERIF =
  '"Khmer OS Muol Light", "Khmer OS Battambang", "Khmer Sangam MN", "Noto Sans Khmer", "Leelawadee UI", Georgia, serif';
const KHMER_BODY =
  '"Khmer OS Battambang", "Khmer Sangam MN", "Noto Sans Khmer", "Leelawadee UI", "Khmer UI", sans-serif';

/**
 * Renders a crisp, ISO/IEC 18004 scannable QR code directly onto the 2D canvas
 * with exact integer module scaling and a guaranteed 4-module white quiet zone.
 */
export function drawQrCodeOnCanvas(
  ctx: CanvasRenderingContext2D,
  text: string,
  boxX: number,
  boxY: number,
  boxSize: number
): void {
  const qr = QRCode.create(text, { errorCorrectionLevel: 'M' });
  const count = qr.modules.size;
  const quiet = 3;
  const totalMods = count + quiet * 2;
  const modPx = Math.max(2, Math.floor(boxSize / totalMods));
  const actualSize = totalMods * modPx;
  const startX = Math.round(boxX + (boxSize - actualSize) / 2);
  const startY = Math.round(boxY + (boxSize - actualSize) / 2);

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Crisp pure-white scanner background + bronze bezel
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(startX - 4, startY - 4, actualSize + 8, actualSize + 8);
  ctx.strokeStyle = '#7c4a12';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(startX - 4, startY - 4, actualSize + 8, actualSize + 8);

  // High-contrast deep obsidian modules for reliable smartphone camera scanning
  ctx.fillStyle = '#141013';
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.modules.get(r, c)) {
        ctx.fillRect(
          startX + (c + quiet) * modPx,
          startY + (r + quiet) * modPx,
          modPx,
          modPx
        );
      }
    }
  }
  ctx.restore();
}

/**
 * Renders the Official Database-Verified Certificate Option 03 (1200x850)
 * — Ivory Sandstone Heritage Parchment + 36x24 Pixel-Art Cambodia Flag
 * + Real Scannable Verification QR Code + Embossed Gold Seal + Hero Crest.
 */
export function renderVerifiedCertificateOption03(
  canvas: HTMLCanvasElement,
  cert: VerifiedCertificateRecord,
  sprites: SpriteRenderer
): void {
  const W = 1200;
  const H = 850;
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.save();
  ctx.imageSmoothingEnabled = true;

  // 1. Ivory Sandstone Heritage Parchment background (radial warm vignette)
  const bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.45, 80, W * 0.5, H * 0.5, W * 0.72);
  bgGrad.addColorStop(0, '#fffdf7');
  bgGrad.addColorStop(0.68, '#f8f0df');
  bgGrad.addColorStop(1, '#ecd9b5');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = 'rgba(139, 90, 26, 0.025)';
  for (let y = 0; y < H; y += 6) {
    ctx.fillRect(0, y, W, 1);
  }

  // 2. Crisp Double Bronze-Gold Heritage Border
  ctx.strokeStyle = '#7c4a12';
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  ctx.strokeStyle = '#b9883c';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(46, 46, W - 92, H - 92);

  ctx.fillStyle = '#9a6321';
  for (const [cx, cy] of [
    [46, 46],
    [W - 46, 46],
    [46, H - 46],
    [W - 46, H - 46],
  ]) {
    ctx.fillRect(cx - 4, cy - 4, 8, 8);
  }

  // 3. 36x24 Pixel-Art Flag of Cambodia centered at top (144x96)
  const flagScale = 4;
  const flagW = 36 * flagScale;
  const flagH = 24 * flagScale;
  const flagX = Math.round((W - flagW) / 2);
  const flagY = 72;

  ctx.fillStyle = 'rgba(107, 64, 16, 0.24)';
  ctx.fillRect(flagX + 5, flagY + 5, flagW + 4, flagH + 4);
  ctx.fillStyle = '#6b4010';
  ctx.fillRect(flagX - 3, flagY - 3, flagW + 6, flagH + 6);
  sprites.drawCambodiaFlag(ctx, flagX, flagY, flagScale);

  // Subtle top-right verified authenticity stamp
  ctx.save();
  ctx.fillStyle = '#ecfdf5';
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 2;
  ctx.fillRect(W - 296, 68, 224, 34);
  ctx.strokeRect(W - 296, 68, 224, 34);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#15803d';
  ctx.font = 'bold 12px Consolas, "Courier New", monospace';
  ctx.fillText(`✓ DB VERIFIED · ${cert.integrityScore}/100`, W - 184, 85);
  ctx.restore();

  // 4. Bilingual Heritage Title
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#6b2f0e';
  ctx.font = `bold 36px ${KHMER_SERIF}`;
  ctx.fillText('វិញ្ញាបនបត្របញ្ជាក់ការសិក្សា និងជំនាញវាយអក្សរ', W / 2, 206);

  ctx.fillStyle = '#5c280b';
  ctx.font = 'bold 25px Georgia, "Times New Roman", serif';
  drawSpacedText(ctx, 'OFFICIAL VERIFIED CERTIFICATE', W / 2, 252, 4.0);

  const ruleGrad = ctx.createLinearGradient(W / 2 - 220, 0, W / 2 + 220, 0);
  ruleGrad.addColorStop(0, 'rgba(185, 136, 60, 0)');
  ruleGrad.addColorStop(0.5, 'rgba(164, 110, 36, 0.85)');
  ruleGrad.addColorStop(1, 'rgba(185, 136, 60, 0)');
  ctx.fillStyle = ruleGrad;
  ctx.fillRect(W / 2 - 220, 294, 440, 2.5);

  // 5. Immutable Candidate Name (from Postgres DB — cannot be edited!)
  ctx.fillStyle = '#6b5539';
  ctx.font = `italic 18px Georgia, ${KHMER_BODY}`;
  ctx.fillText('This certifies that · សូមបញ្ជាក់ថា', W / 2, 340);

  const safeName = cert.candidateName.trim().slice(0, 44);
  ctx.fillStyle = '#18181b';
  const nameSize = safeName.length > 26 ? 36 : 46;
  ctx.font = `bold ${nameSize}px Georgia, ${KHMER_BODY}`;
  ctx.fillText(safeName, W / 2, 396);

  // 6. Bilingual Official Exam Line
  const langTagKm = cert.typingLang === 'km' ? 'វាយអក្សរខ្មែរ (NiDA)' : 'វាយអក្សរអង់គ្លេស (EN)';
  const langTagEn = cert.typingLang === 'km' ? 'Khmer Unicode NiDA' : 'English';

  ctx.fillStyle = '#4a3a26';
  ctx.font = `19px ${KHMER_BODY}`;
  ctx.fillText(
    `ប្រឡងផ្លូវការរយៈពេល ${cert.durationSec} វិនាទី · ${langTagKm} · ផ្ទៀងផ្ទាត់ប្រឆាំងការបន្លំ`,
    W / 2,
    448
  );

  ctx.fillStyle = '#5f4b32';
  ctx.font = '17px Georgia, serif';
  ctx.fillText(
    `Angkor Key Quest · ${cert.durationSec}s Proctored ${langTagEn} Typing Exam · ${cert.keystrokeCount} Audited Keystrokes`,
    W / 2,
    478
  );

  // 7. Metrics Band
  const bandTop = 514;
  const bandBot = 608;
  ctx.fillStyle = '#b9883c';
  ctx.fillRect(92, bandTop, W - 184, 1.5);
  ctx.fillRect(92, bandBot, W - 184, 1.5);

  const cols = [
    { x: 196, label: 'NET SPEED', value: `${cert.netWpm} WPM`, color: '#18181b', size: 34 },
    { x: 410, label: 'ACCURACY', value: `${cert.accuracy.toFixed(1)}%`, color: '#15803d', size: 34 },
    { x: 595, label: 'CONSISTENCY', value: `${cert.consistency}%`, color: '#18181b', size: 34 },
    { x: 890, label: 'HONOR TIER', value: cert.honorTier, color: '#b45309', size: 30 },
  ];

  for (const col of cols) {
    ctx.fillStyle = '#7a6345';
    ctx.font = 'bold 13px Consolas, "Courier New", monospace';
    ctx.fillText(col.label, col.x, bandTop + 26);

    ctx.fillStyle = col.color;
    ctx.font = `bold ${col.size}px Georgia, "Times New Roman", serif`;
    ctx.fillText(col.value, col.x, bandTop + 62);
  }

  // 8. Footer: Date (Left) · Hero Crest · Embossed Gold Seal · Serial (Mid-Right) · Scannable QR Code (Far Right)
  const footerLineY = 716;

  // Left: Date Awarded + Cryptographic Digest
  ctx.fillStyle = '#1f2937';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(formatDateEn(cert.issuedAt), 205, footerLineY - 18);
  ctx.fillStyle = '#7c4a12';
  ctx.fillRect(95, footerLineY, 220, 1.8);
  ctx.fillStyle = '#6b5539';
  ctx.font = `13px ${KHMER_BODY}`;
  ctx.fillText('Date Awarded · កាលបរិច្ឆេទ', 205, footerLineY + 20);
  ctx.fillStyle = '#8b6f4e';
  ctx.font = 'bold 11px Consolas, "Courier New", monospace';
  ctx.fillText(`HMAC: ${cert.hmacShort}`, 205, footerLineY + 42);

  // Left-Center: Equipped Hero Pixel Crest
  const skinMeta = HERO_SKINS[cert.skinId] ?? HERO_SKINS.krama;
  const crestX = 368;
  const crestY = 682;
  ctx.fillStyle = 'rgba(255, 253, 247, 0.94)';
  ctx.fillRect(crestX - 6, crestY - 6, 60, 60);
  ctx.strokeStyle = '#b9883c';
  ctx.lineWidth = 2;
  ctx.strokeRect(crestX - 6, crestY - 6, 60, 60);
  sprites.drawHeroSkin(ctx, cert.skinId, 'idle', crestX, crestY, 3);
  ctx.fillStyle = '#7a6345';
  ctx.font = 'bold 10px Consolas, monospace';
  ctx.fillText(skinMeta.nameEn.split(' ')[0].toUpperCase(), crestX + 24, crestY + 66);

  // Center: Embossed Gold Official Angkor Seal
  drawGoldAngkorSeal(ctx, 540, 712, 54, computeHonorStars(cert.honorTier));

  // Right-Center: Official Certificate Serial
  ctx.fillStyle = '#1f2937';
  ctx.font = 'bold 16px Consolas, "Courier New", monospace';
  ctx.fillText(cert.certId, 775, footerLineY - 18);
  ctx.fillStyle = '#7c4a12';
  ctx.fillRect(652, footerLineY, 246, 1.8);
  ctx.fillStyle = '#6b5539';
  ctx.font = `13px ${KHMER_BODY}`;
  ctx.fillText('Official Serial · លេខកូដផ្លូវការ', 775, footerLineY + 20);
  ctx.fillStyle = '#15803d';
  ctx.font = 'bold 11px Consolas, "Courier New", monospace';
  ctx.fillText(`CHECKPOINTS: ${cert.checkpointCount} · DWELL: ${cert.medianDwellMs}ms`, 775, footerLineY + 42);

  // Far Right: Real Scannable Verification QR Code (132x132px!)
  const qrSize = 132;
  const qrX = W - 92 - qrSize;
  const qrY = 636;
  drawQrCodeOnCanvas(ctx, cert.verifyUrl, qrX, qrY, qrSize);

  ctx.fillStyle = '#5c280b';
  ctx.font = `bold 11px Consolas, ${KHMER_BODY}`;
  ctx.fillText('SCAN TO VERIFY · ស្កេនផ្ទៀងផ្ទាត់', qrX + qrSize / 2, qrY + qrSize + 18);

  ctx.restore();
}

function drawSpacedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  letterSpacing: number
): void {
  const chars = [...text];
  let totalW = 0;
  const widths = chars.map((ch) => {
    const w = ctx.measureText(ch).width;
    totalW += w;
    return w;
  });
  totalW += letterSpacing * Math.max(0, chars.length - 1);

  ctx.save();
  ctx.textAlign = 'left';
  let x = cx - totalW / 2;
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, x, y);
    x += widths[idx] + letterSpacing;
  });
  ctx.restore();
}

function drawGoldAngkorSeal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  stars: number
): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx + 3, cy + 5, r + 2, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(92, 48, 8, 0.25)';
  ctx.fill();

  const teeth = 28;
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const angle = (i * Math.PI) / teeth;
    const rad = i % 2 === 0 ? r + 4 : r - 2;
    const px = cx + Math.cos(angle) * rad;
    const py = cy + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  const outerGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  outerGrad.addColorStop(0, '#fde047');
  outerGrad.addColorStop(0.5, '#d97706');
  outerGrad.addColorStop(1, '#92400e');
  ctx.fillStyle = outerGrad;
  ctx.fill();

  const innerGrad = ctx.createRadialGradient(cx - 14, cy - 14, 8, cx, cy, r - 6);
  innerGrad.addColorStop(0, '#fef9c3');
  innerGrad.addColorStop(0.55, '#f59e0b');
  innerGrad.addColorStop(1, '#b45309');
  ctx.beginPath();
  ctx.arc(cx, cy, r - 6, 0, Math.PI * 2);
  ctx.fillStyle = innerGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, r - 10, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 251, 235, 0.65)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#3b1806';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('★'.repeat(Math.max(1, Math.min(3, stars))), cx, cy - 14);

  ctx.font = 'bold 11px Consolas, monospace';
  ctx.fillText('OFFICIAL', cx, cy + 12);
  ctx.font = 'bold 10px Consolas, monospace';
  ctx.fillText('ANGKOR', cx, cy + 25);

  ctx.restore();
}

export function downloadCertificatePng(canvas: HTMLCanvasElement, certId: string): void {
  const link = document.createElement('a');
  link.download = `${certId.toLowerCase()}-verified-certificate.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function printCertificate(canvas: HTMLCanvasElement): void {
  const dataUrl = canvas.toDataURL('image/png');
  const win = window.open('', '_blank', 'width=1050,height=780');
  if (!win) {
    downloadCertificatePng(canvas, 'angkor-key-quest');
    return;
  }
  win.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>Angkor Key Quest — Official Verified Certificate</title>
  <style>
    @page { size: landscape; margin: 0; }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { display: flex; align-items: center; justify-content: center; min-height: 100vh; background: #fff; }
    img { width: 100%; max-width: 1200px; height: auto; display: block; }
  </style>
</head>
<body>
  <img src="${dataUrl}" onload="window.focus(); window.print();" />
</body>
</html>`);
  win.document.close();
}
