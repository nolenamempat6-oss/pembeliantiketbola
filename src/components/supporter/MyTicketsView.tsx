import React, { useMemo, useState } from 'react';
import { OrderItem, UserProfile } from '../../types';
import { formatRupiah } from '../../data/seedData';

interface MyTicketsViewProps {
  user: UserProfile;
  orders: OrderItem[];
  onViewETicket: (orderId: string) => void;
  onPayOrder: (orderId: string) => void;
  onBrowseMatches: () => void;
}

export function MyTicketsView({
  user,
  orders,
  onViewETicket,
  onPayOrder,
  onBrowseMatches,
}: MyTicketsViewProps) {
  const [tab, setTab] = useState<'aktif' | 'riwayat'>('aktif');

  const userOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.buyerEmail.toLowerCase() === user.email.toLowerCase() ||
          o.buyerName.toLowerCase() === user.name.toLowerCase()
      ),
    [orders, user.email, user.name]
  );

  const activeOrders = useMemo(
    () =>
      userOrders.filter(
        (o) => o.status === 'Lunas' || o.status === 'Menunggu Pembayaran'
      ),
    [userOrders]
  );

  const historyOrders = useMemo(
    () =>
      userOrders.filter((o) => o.status === 'Selesai' || o.status === 'Ditolak'),
    [userOrders]
  );

  return (
    <div className="w-full">
      {/* Mobile Header */}
      <header className="md:hidden bg-light-primary-container text-light-on-primary-container px-page-margin py-gutter-lg">
        <h1 className="font-headline text-headline-lg text-light-on-primary-container">
          Tiket Saya
        </h1>
      </header>

      {/* Desktop Header */}
      <div className="hidden md:block bg-light-primary-container text-light-on-primary-container">
        <div className="max-w-4xl mx-auto px-6 py-7">
          <h1 className="font-headline text-display-lg text-light-on-primary-container">
            Tiket Saya
          </h1>
          <p className="font-body text-body-md text-light-inverse-primary mt-1">
            Kelola tiket pertandingan aktif, pembayaran tertunda, dan riwayat kehadiran Anda.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-page-margin md:px-6 py-gutter-md md:py-8 flex flex-col gap-gutter-md">
        {/* Tabs: Aktif & Riwayat */}
        <div
          role="tablist"
          aria-label="Filter tiket"
          className="grid grid-cols-2 gap-1 p-1 rounded bg-light-surface-container max-w-md md:max-w-sm"
        >
          <button
            id="tab-aktif"
            role="tab"
            aria-selected={tab === 'aktif'}
            type="button"
            onClick={() => setTab('aktif')}
            className={`min-h-[40px] rounded-sm font-label text-label-lg transition-colors duration-150 ${
              tab === 'aktif'
                ? 'bg-light-surface-container-lowest text-light-primary'
                : 'bg-transparent text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Aktif ({activeOrders.length})
          </button>
          <button
            id="tab-riwayat"
            role="tab"
            aria-selected={tab === 'riwayat'}
            type="button"
            onClick={() => setTab('riwayat')}
            className={`min-h-[40px] rounded-sm font-label text-label-lg transition-colors duration-150 ${
              tab === 'riwayat'
                ? 'bg-light-surface-container-lowest text-light-primary'
                : 'bg-transparent text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Riwayat ({historyOrders.length})
          </button>
        </div>

        {/* Panel Aktif */}
        {tab === 'aktif' && (
          <section
            role="tabpanel"
            aria-labelledby="tab-aktif"
            className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4"
          >
            {activeOrders.length === 0 ? (
              <div className="md:col-span-2 p-gutter-lg rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-center flex flex-col items-center gap-3">
                <p className="font-title text-title-md text-light-on-surface">
                  Belum ada tiket aktif
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Pilih pertandingan dari jadwal untuk memesan tiket resmi stadion.
                </p>
                <button
                  type="button"
                  onClick={onBrowseMatches}
                  className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
                >
                  Cari Pertandingan
                </button>
              </div>
            ) : (
              activeOrders.map((order) => {
                const isPaid = order.status === 'Lunas';
                return (
                  <article
                    key={order.id}
                    className="p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-3"
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-mono text-mono-md text-light-on-surface-variant">
                            {order.id}
                          </span>
                          <h2 className="font-headline text-title-lg text-light-on-surface">
                            {order.matchTitle}
                          </h2>
                        </div>
                        <span
                          role="status"
                          className={`inline-flex items-center px-3 py-1 rounded-full font-label text-label-sm shrink-0 ${
                            isPaid
                              ? 'bg-status-lunas-bg text-status-lunas-text'
                              : 'bg-status-menunggu-bg text-status-menunggu-text'
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        {order.matchDate.split(' · ')[0]} · {order.tribunName} · {order.quantity} Tiket
                      </p>
                    </div>

                    <footer className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
                      <span className="font-title text-title-md text-light-primary tabular-nums">
                        {formatRupiah(order.totalAmount)}
                      </span>
                      {isPaid ? (
                        <button
                          type="button"
                          onClick={() => onViewETicket(order.id)}
                          className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap"
                        >
                          Lihat E-Ticket
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onPayOrder(order.id)}
                          className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded bg-light-secondary-container text-light-on-secondary-container font-label text-label-lg hover:opacity-90 transition-opacity duration-150 whitespace-nowrap"
                        >
                          Bayar
                        </button>
                      )}
                    </footer>
                  </article>
                );
              })
            )}
          </section>
        )}

        {/* Panel Riwayat */}
        {tab === 'riwayat' && (
          <section
            role="tabpanel"
            aria-labelledby="tab-riwayat"
            className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4"
          >
            {historyOrders.length === 0 ? (
              <div className="md:col-span-2 p-gutter-lg rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-center">
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Belum ada riwayat pertandingan sebelumnya.
                </p>
              </div>
            ) : (
              historyOrders.map((order) => (
                <article
                  key={order.id}
                  className="p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-3 opacity-90"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-mono text-mono-md text-light-on-surface-variant">
                        {order.id}
                      </span>
                      <h2 className="font-headline text-title-lg text-light-on-surface">
                        {order.matchTitle}
                      </h2>
                    </div>
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full font-label text-label-sm shrink-0 ${
                        order.status === 'Ditolak'
                          ? 'bg-status-habis-bg text-status-habis-text'
                          : 'bg-light-surface-container-high text-light-on-surface-variant'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    {order.matchDate} · {order.tribunName} · {order.quantity} Tiket
                  </p>
                </article>
              ))
            )}
          </section>
        )}
      </main>
    </div>
  );
}
