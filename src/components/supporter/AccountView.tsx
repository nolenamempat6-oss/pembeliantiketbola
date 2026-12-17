import React, { useState } from 'react';
import { LogOut, ShieldCheck, Ticket, UserCheck } from 'lucide-react';
import { UserProfile } from '../../types';

interface AccountViewProps {
  user: UserProfile;
  totalTickets: number;
  onUpdateProfile: (updated: UserProfile) => void;
  onOpenAdmin: () => void;
  onGoToTickets: () => void;
  onLogout: () => void;
}

export function AccountView({
  user,
  totalTickets,
  onUpdateProfile,
  onOpenAdmin,
  onGoToTickets,
  onLogout,
}: AccountViewProps) {
  const [name, setName] = useState(user.name);
  const [nik, setNik] = useState(user.nik);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...user,
      name: name.trim() || user.name,
      nik: nik.trim() || user.nik,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="w-full">
      <header className="md:hidden bg-light-primary-container text-light-on-primary-container px-page-margin py-gutter-lg">
        <h1 className="font-headline text-headline-lg text-light-on-primary-container">Akun Saya</h1>
      </header>

      <main className="max-w-3xl mx-auto px-page-margin md:px-6 py-gutter-md md:py-8 flex flex-col gap-gutter-md">
        <section className="p-gutter-lg rounded-md bg-stadium-dark text-light-on-primary flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-full bg-light-primary-container flex items-center justify-center text-light-secondary-container font-headline text-headline-md shrink-0">
              {user.name
                .split(' ')
                .slice(0, 2)
                .map((w) => w[0])
                .join('')
                .toUpperCase()}
            </div>
            <div className="flex flex-col gap-0.5">
              <h2 className="font-headline text-title-lg text-light-on-primary">{user.name}</h2>
              <p className="font-body text-body-sm text-light-inverse-primary">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoToTickets}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-sm tabular-nums shrink-0 hover:opacity-90"
          >
            <Ticket className="w-4 h-4" />
            <span>{totalTickets} Tiket</span>
          </button>
        </section>

        <form
          onSubmit={handleSave}
          className="p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-title text-title-md text-light-on-surface">Identitas Penonton</h3>
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-status-lunas-text font-label text-label-sm">
                <UserCheck className="w-4 h-4" />
                Tersimpan
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="acc-name" className="font-label text-label-md text-light-on-surface">
              Nama Lengkap
            </label>
            <input
              id="acc-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="acc-nik" className="font-label text-label-md text-light-on-surface">
              Nomor Identitas (NIK / KTP)
            </label>
            <input
              id="acc-nik"
              type="text"
              inputMode="numeric"
              value={nik}
              onChange={(e) => setNik(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>

          <button
            type="submit"
            className="min-h-[44px] px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150"
          >
            Simpan Perubahan
          </button>
        </form>

        <section className="p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-3">
          <div className="flex flex-col gap-0.5">
            <h3 className="font-title text-title-md text-light-on-surface">Mode Pengelola Stadion</h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Buka Dashboard Admin untuk mengelola jadwal, kuota tribun, dan verifikasi pembayaran.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded bg-light-secondary-container text-light-on-secondary-container font-label text-label-lg hover:opacity-90 transition-opacity duration-150"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Buka Dashboard Admin</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-high transition-colors duration-150"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
