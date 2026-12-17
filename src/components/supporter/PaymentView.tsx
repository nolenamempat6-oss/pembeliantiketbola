import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock,
  Landmark,
  QrCode,
  Wallet,
} from 'lucide-react';
import { OrderItem, PaymentMethodId } from '../../types';
import { formatRupiah } from '../../data/seedData';

interface PaymentViewProps {
  order: OrderItem;
  onSelectMethod: (method: PaymentMethodId) => void;
  onBack: () => void;
  onConfirmPayment: (method: PaymentMethodId) => void;
}

export function PaymentView({
  order,
  onSelectMethod,
  onBack,
  onConfirmPayment,
}: PaymentViewProps) {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodId>(
    order.paymentMethod || 'qris'
  );
  const [secondsLeft, setSecondsLeft] = useState<number>(() => {
    if (order.expiresAt) {
      const diff = Math.max(0, Math.floor((order.expiresAt - Date.now()) / 1000));
      return diff > 0 ? diff : 14 * 60 + 58;
    }
    return 14 * 60 + 58;
  });

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const methods: Array<{
    id: PaymentMethodId;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: 'qris',
      title: 'QRIS',
      subtitle: 'Scan instan semua aplikasi',
      icon: QrCode,
    },
    {
      id: 'bank_transfer',
      title: 'Transfer Bank',
      subtitle: 'BCA, Mandiri, BRI, BNI',
      icon: Landmark,
    },
    {
      id: 'ewallet',
      title: 'E-Wallet',
      subtitle: 'GoPay, OVO, DANA, ShopeePay',
      icon: Wallet,
    },
  ];

  const handleChoose = (method: PaymentMethodId) => {
    setSelectedMethod(method);
    onSelectMethod(method);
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
              aria-label="Kembali ke Pemesanan Tiket"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-stadium-dark text-light-on-primary-container hover:opacity-90 transition-opacity duration-150 shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="font-headline text-headline-md text-light-on-primary-container">
              Pembayaran
            </h1>
            <div className="w-11 h-11 shrink-0" aria-hidden="true" />
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-3xl mx-auto px-page-margin md:px-6 py-gutter-md md:py-8 flex flex-col gap-gutter-md">
          {/* Kartu Total */}
          <section
            aria-label="Total Tagihan"
            className="p-gutter-lg rounded-md bg-stadium-dark text-light-on-primary flex flex-col gap-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-body text-body-sm text-light-inverse-primary">
                Total Pembayaran
              </span>
              <span className="font-mono text-mono-md text-light-secondary-container">
                {order.id}
              </span>
            </div>
            <p className="font-display text-display-lg-mobile text-light-on-primary tabular-nums">
              {formatRupiah(order.totalAmount)}
            </p>
            <div className="pt-1 flex items-center gap-1.5 text-light-secondary-container">
              <Clock className="w-4 h-4 shrink-0" />
              <span className="font-label text-label-sm tabular-nums">
                Batas bayar: {mins}:{secs}
              </span>
            </div>
          </section>

          {/* Metode Pembayaran */}
          <section aria-label="Pilih Metode Pembayaran" className="flex flex-col gap-2.5">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Metode Pembayaran
            </h2>

            {methods.map((method) => {
              const Icon = method.icon;
              const isSelected = selectedMethod === method.id;
              return (
                <button
                  key={method.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleChoose(method.id)}
                  className={`w-full text-left p-gutter-md rounded-md flex items-center justify-between gap-3 transition-colors duration-150 ${
                    isSelected
                      ? 'bg-status-lunas-bg border-2 border-light-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded flex items-center justify-center text-light-primary shrink-0 ${
                        isSelected
                          ? 'bg-light-surface-container-lowest'
                          : 'bg-light-surface-container-low'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col">
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {method.title}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {method.subtitle}
                      </p>
                    </div>
                  </div>
                  {isSelected ? (
                    <CheckCircle2 className="w-6 h-6 text-light-primary shrink-0" />
                  ) : (
                    <Circle className="w-6 h-6 text-light-outline-variant shrink-0" />
                  )}
                </button>
              );
            })}
          </section>

          {/* Contextual Payment Instruction */}
          <section className="p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {selectedMethod === 'qris'
                  ? 'Kode QRIS Siap Dipindai'
                  : selectedMethod === 'bank_transfer'
                  ? 'Virtual Account BCA'
                  : 'Tautan Pembayaran Instan'}
              </span>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                {selectedMethod === 'qris'
                  ? `QRIS-${order.id}-STADION`
                  : selectedMethod === 'bank_transfer'
                  ? '8808 0012 3456 7890'
                  : 'GOPAY / OVO · 0812-8800-2026'}
              </span>
            </div>
            <span className="font-body text-body-sm text-light-primary font-semibold">
              {order.matchTitle}
            </span>
          </section>
        </main>
      </div>

      {/* Primary CTA Footer */}
      <footer className="px-page-margin md:px-6 pb-gutter-lg pt-gutter-sm bg-light-background">
        <div className="max-w-3xl mx-auto">
          <button
            type="button"
            onClick={() => onConfirmPayment(selectedMethod)}
            className="w-full inline-flex items-center justify-center min-h-[48px] px-5 py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-150"
          >
            Bayar Sekarang
          </button>
        </div>
      </footer>
    </div>
  );
}
