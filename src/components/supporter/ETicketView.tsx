import React, { useMemo, useState } from 'react';
import { ArrowLeft, BadgeCheck, Check, Download } from 'lucide-react';
import { OrderItem } from '../../types';
import { formatRupiah } from '../../data/seedData';

interface ETicketViewProps {
  order: OrderItem;
  onBack: () => void;
}

function buildQrModules(seedStr: string) {
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const modules: Array<{ x: number; y: number; w: number; h: number; accent: boolean }> = [];
  const step = 10;
  for (let row = 0; row < 14; row++) {
    for (let col = 0; col < 14; col++) {
      const inTopLeft = row < 5 && col < 5;
      const inTopRight = row < 5 && col >= 9;
      const inBottomLeft = row >= 9 && col < 5;
      if (inTopLeft || inTopRight || inBottomLeft) continue;
      hash ^= (row * 31 + col * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      if ((hash >>> 0) % 10 < 5) {
        modules.push({
          x: 10 + col * step,
          y: 10 + row * step,
          w: 8,
          h: 8,
          accent: (row === 6 && col === 5) || (row === 8 && col === 8),
        });
      }
    }
  }
  return modules;
}

export function ETicketView({ order, onBack }: ETicketViewProps) {
  const [downloaded, setDownloaded] = useState(false);

  const qrModules = useMemo(() => buildQrModules(order.ticketCode), [order.ticketCode]);

  const handleDownload = () => {
    const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="420" height="580" viewBox="0 0 420 580">
  <rect width="420" height="580" rx="16" fill="#FFFFFF" stroke="#BEC9BF" stroke-width="2"/>
  <rect width="420" height="120" rx="16" fill="#083A23"/>
  <text x="24" y="38" fill="#84D8A4" font-family="sans-serif" font-size="13" font-weight="600">${order.league}</text>
  <rect x="318" y="20" width="78" height="26" rx="13" fill="#E6F4EC"/>
  <text x="357" y="38" text-anchor="middle" fill="#00512F" font-family="sans-serif" font-size="12" font-weight="700">Lunas</text>
  <text x="24" y="74" fill="#FFFFFF" font-family="sans-serif" font-size="20" font-weight="700">${order.matchTitle}</text>
  <text x="24" y="98" fill="#84D8A4" font-family="sans-serif" font-size="13">${order.matchDate}</text>
  <g transform="translate(130, 148)">
    <rect width="160" height="160" fill="#FFFFFF" stroke="#BEC9BF"/>
    <rect x="12" y="12" width="40" height="40" fill="none" stroke="#191C1C" stroke-width="6"/>
    <rect x="24" y="24" width="16" height="16" fill="#191C1C"/>
    <rect x="108" y="12" width="40" height="40" fill="none" stroke="#191C1C" stroke-width="6"/>
    <rect x="120" y="24" width="16" height="16" fill="#191C1C"/>
    <rect x="12" y="108" width="40" height="40" fill="none" stroke="#191C1C" stroke-width="6"/>
    <rect x="24" y="120" width="16" height="16" fill="#191C1C"/>
    ${qrModules
      .map(
        (m) =>
          `<rect x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}" fill="${
            m.accent ? '#00512F' : '#191C1C'
          }"/>`
      )
      .join('')}
  </g>
  <text x="210" y="334" text-anchor="middle" fill="#3F4941" font-family="sans-serif" font-size="12">Kode Tiket</text>
  <text x="210" y="356" text-anchor="middle" fill="#191C1C" font-family="monospace" font-size="15" font-weight="600">${order.ticketCode}</text>
  <line x1="24" y1="378" x2="396" y2="378" stroke="#BEC9BF" stroke-dasharray="6 4"/>
  <text x="24" y="410" fill="#3F4941" font-family="sans-serif" font-size="12">Nama Penonton</text>
  <text x="24" y="432" fill="#191C1C" font-family="sans-serif" font-size="16" font-weight="600">${order.buyerName}</text>
  <text x="230" y="410" fill="#3F4941" font-family="sans-serif" font-size="12">Tribun</text>
  <text x="230" y="432" fill="#191C1C" font-family="sans-serif" font-size="16" font-weight="600">${order.tribunName}</text>
  <text x="24" y="472" fill="#3F4941" font-family="sans-serif" font-size="12">Jumlah</text>
  <text x="24" y="494" fill="#191C1C" font-family="sans-serif" font-size="16" font-weight="600">${order.quantity} Tiket</text>
  <text x="230" y="472" fill="#3F4941" font-family="sans-serif" font-size="12">Total</text>
  <text x="230" y="494" fill="#00512F" font-family="sans-serif" font-size="16" font-weight="700">${formatRupiah(order.totalAmount)}</text>
  <text x="24" y="534" fill="#3F4941" font-family="sans-serif" font-size="12">Stadion</text>
  <text x="24" y="556" fill="#191C1C" font-family="sans-serif" font-size="15" font-weight="600">${order.stadium} · ${order.gate}</text>
</svg>`;

    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `E-Ticket-${order.ticketCode}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3000);
  };

  return (
    <div className="min-h-screen w-full bg-light-background flex flex-col justify-between">
      <div>
        {/* Contextual Header */}
        <header className="bg-light-primary-container text-light-on-primary-container px-page-margin md:px-6 py-gutter-md">
          <div className="max-w-xl mx-auto flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBack}
              aria-label="Kembali ke Tiket Saya"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-stadium-dark text-light-on-primary-container hover:opacity-90 transition-opacity duration-150 shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="font-headline text-headline-md text-light-on-primary-container">
              E-Ticket
            </h1>
            <div className="w-11 h-11 shrink-0" aria-hidden="true" />
          </div>
        </header>

        {/* Main E-Ticket Card */}
        <main className="max-w-xl mx-auto px-page-margin md:px-6 py-gutter-lg">
          <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex flex-col">
            {/* Match Banner */}
            <div className="bg-stadium-dark text-light-on-primary p-gutter-lg flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-sm text-light-inverse-primary">
                  {order.league}
                </span>
                <span
                  role="status"
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-status-lunas-bg text-status-lunas-text font-label text-label-sm"
                >
                  <BadgeCheck className="w-3.5 h-3.5" />
                  <span>Lunas</span>
                </span>
              </div>
              <h2 className="font-headline text-headline-md text-light-on-primary">
                {order.matchTitle}
              </h2>
              <p className="font-body text-body-sm text-light-inverse-primary tabular-nums">
                {order.matchDate}
              </p>
            </div>

            {/* QR Code Area */}
            <div className="p-gutter-lg flex flex-col items-center gap-3 border-b border-dashed border-light-outline-variant">
              <div className="p-3 rounded-md bg-light-surface-container-lowest border border-light-outline-variant">
                <svg
                  width="160"
                  height="160"
                  viewBox="0 0 160 160"
                  fill="none"
                  aria-label={`QR Code Tiket ${order.ticketCode}`}
                  role="img"
                >
                  <rect width="160" height="160" fill="#FFFFFF" />
                  {/* Top-left finder */}
                  <rect x="12" y="12" width="40" height="40" stroke="#191C1C" strokeWidth="6" />
                  <rect x="24" y="24" width="16" height="16" fill="#191C1C" />
                  {/* Top-right finder */}
                  <rect x="108" y="12" width="40" height="40" stroke="#191C1C" strokeWidth="6" />
                  <rect x="120" y="24" width="16" height="16" fill="#191C1C" />
                  {/* Bottom-left finder */}
                  <rect x="12" y="108" width="40" height="40" stroke="#191C1C" strokeWidth="6" />
                  <rect x="24" y="120" width="16" height="16" fill="#191C1C" />
                  {/* Data modules */}
                  {qrModules.map((m, idx) => (
                    <rect
                      key={idx}
                      x={m.x}
                      y={m.y}
                      width={m.w}
                      height={m.h}
                      fill={m.accent ? '#00512F' : '#191C1C'}
                    />
                  ))}
                </svg>
              </div>
              <div className="flex flex-col items-center gap-0.5">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Kode Tiket
                </span>
                <span className="font-mono text-mono-md text-light-on-surface">
                  {order.ticketCode}
                </span>
              </div>
            </div>

            {/* Detail Tiket */}
            <div className="p-gutter-lg grid grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Nama Penonton
                </span>
                <span className="font-title text-title-md text-light-on-surface">
                  {order.buyerName}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Tribun
                </span>
                <span className="font-title text-title-md text-light-on-surface">
                  {order.tribunName}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Jumlah
                </span>
                <span className="font-title text-title-md text-light-on-surface tabular-nums">
                  {order.quantity} Tiket
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Total
                </span>
                <span className="font-title text-title-md text-light-primary tabular-nums">
                  {formatRupiah(order.totalAmount)}
                </span>
              </div>
              <div className="col-span-2 flex flex-col gap-0.5 pt-2 border-t border-light-outline-variant">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Stadion
                </span>
                <span className="font-title text-title-md text-light-on-surface">
                  {order.stadium} · {order.gate}
                </span>
              </div>
            </div>
          </article>
        </main>
      </div>

      {/* Download CTA Footer */}
      <footer className="px-page-margin md:px-6 pb-gutter-lg pt-gutter-sm">
        <div className="max-w-xl mx-auto">
          <button
            type="button"
            onClick={handleDownload}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-150"
          >
            {downloaded ? (
              <>
                <Check className="w-5 h-5" />
                <span>E-Ticket Diunduh</span>
              </>
            ) : (
              <>
                <Download className="w-5 h-5" />
                <span>Unduh E-Ticket</span>
              </>
            )}
          </button>
        </div>
      </footer>
    </div>
  );
}
