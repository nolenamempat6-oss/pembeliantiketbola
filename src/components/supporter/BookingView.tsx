import React, { useState } from 'react';
import { ArrowLeft, Minus, Plus } from 'lucide-react';
import { MatchItem, TribunKey, UserProfile } from '../../types';
import { formatRupiah } from '../../data/seedData';

interface BookingViewProps {
  match: MatchItem;
  tribunKey: TribunKey;
  quantity: number;
  user: UserProfile;
  onChangeQuantity: (qty: number) => void;
  onBack: () => void;
  onSubmitOrder: (buyerName: string, buyerNik: string) => void;
}

export function BookingView({
  match,
  tribunKey,
  quantity,
  user,
  onChangeQuantity,
  onBack,
  onSubmitOrder,
}: BookingViewProps) {
  const tribun = match.tribuns[tribunKey];
  const maxAllowed = Math.min(4, Math.max(1, tribun.remaining));
  const [buyerName, setBuyerName] = useState(user.name);
  const [buyerNik, setBuyerNik] = useState(user.nik);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const totalAmount = quantity * tribun.price;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!buyerName.trim()) {
      setErrorMsg('Nama lengkap wajib diisi sesuai identitas.');
      return;
    }
    const cleanNik = buyerNik.replace(/\s+/g, '');
    if (cleanNik.length < 12 || !/^\d+$/.test(cleanNik)) {
      setErrorMsg('Nomor identitas (NIK / KTP) harus berupa angka minimal 12 digit.');
      return;
    }
    onSubmitOrder(buyerName.trim(), cleanNik);
  };

  return (
    <div className="min-h-screen w-full bg-light-background flex flex-col justify-between">
      <div>
        {/* Contextual Header */}
        <header className="bg-light-primary-container text-light-on-primary-container px-page-margin md:px-6 py-gutter-md">
          <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBack}
              aria-label="Kembali ke Pilih Tribun"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-stadium-dark text-light-on-primary-container hover:opacity-90 transition-opacity duration-150 shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="font-headline text-headline-md text-light-on-primary-container">
              Pemesanan Tiket
            </h1>
            <div className="w-11 h-11 shrink-0" aria-hidden="true" />
          </div>
        </header>

        {/* Main Content */}
        <form
          id="booking-form"
          onSubmit={handleSubmit}
          className="max-w-3xl mx-auto px-page-margin md:px-6 py-gutter-md md:py-8 flex flex-col gap-gutter-md"
        >
          {/* Ringkasan Pesanan */}
          <section
            aria-label="Ringkasan Pesanan"
            className="p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Ringkasan Pesanan
                </span>
                <h2 className="font-headline text-title-lg text-light-on-surface text-balance">
                  {match.title}
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-status-lunas-bg text-status-lunas-text font-label text-label-sm shrink-0">
                {tribun.name}
              </span>
            </div>
            <div className="pt-2 border-t border-light-outline-variant flex items-center justify-between gap-2">
              <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                {match.shortDate} · {match.time}
              </span>
              <span className="font-title text-title-md text-light-primary tabular-nums">
                {formatRupiah(tribun.price)}
              </span>
            </div>
          </section>

          {/* Pengatur Jumlah */}
          <section
            aria-label="Jumlah Tiket"
            className="p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-between gap-4"
          >
            <div className="flex flex-col gap-0.5">
              <h2 className="font-title text-title-md text-light-on-surface">Jumlah Tiket</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Maksimal {maxAllowed} tiket per transaksi
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Kurangi jumlah tiket"
                disabled={quantity <= 1}
                onClick={() => onChangeQuantity(Math.max(1, quantity - 1))}
                className="w-11 h-11 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface flex items-center justify-center hover:bg-light-surface-container-high disabled:opacity-40 transition-colors duration-150"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-headline text-headline-md text-light-on-surface min-w-[24px] text-center tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Tambah jumlah tiket"
                disabled={quantity >= maxAllowed}
                onClick={() => onChangeQuantity(Math.min(maxAllowed, quantity + 1))}
                className="w-11 h-11 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface flex items-center justify-center hover:bg-light-surface-container-high disabled:opacity-40 transition-colors duration-150"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </section>

          {/* Data Pemesan */}
          <section
            aria-label="Data Pemesan"
            className="p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md"
          >
            <div className="flex flex-col gap-0.5">
              <h2 className="font-title text-title-md text-light-on-surface">Data Pemesan</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Digunakan untuk verifikasi saat masuk stadion
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="px-3.5 py-2.5 rounded bg-light-error-container text-light-on-error-container font-body text-body-sm"
              >
                {errorMsg}
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label htmlFor="buyer-name" className="font-label text-label-md text-light-on-surface">
                Nama Lengkap
              </label>
              <input
                id="buyer-name"
                type="text"
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="buyer-nik" className="font-label text-label-md text-light-on-surface">
                Nomor Identitas (NIK / KTP)
              </label>
              <input
                id="buyer-nik"
                type="text"
                inputMode="numeric"
                value={buyerNik}
                onChange={(e) => setBuyerNik(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>
          </section>
        </form>
      </div>

      {/* Total & Primary CTA */}
      <footer className="px-page-margin md:px-6 pb-gutter-lg pt-gutter-md bg-light-surface-container-lowest border-t border-light-outline-variant">
        <div className="max-w-3xl mx-auto flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <span className="font-body text-body-md text-light-on-surface-variant">
              Total Pembayaran
            </span>
            <span className="font-display text-display-lg-mobile text-light-primary tabular-nums">
              {formatRupiah(totalAmount)}
            </span>
          </div>
          <button
            type="submit"
            form="booking-form"
            className="w-full inline-flex items-center justify-center min-h-[48px] px-5 py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-150"
          >
            Lanjut ke Pembayaran
          </button>
        </div>
      </footer>
    </div>
  );
}
