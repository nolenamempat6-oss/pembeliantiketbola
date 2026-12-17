import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { UserProfile } from '../../types';
import { SoccerBallIcon } from '../Icons';

interface LoginViewProps {
  defaultUser: UserProfile;
  onLoginSuccess: (user: UserProfile, goToAdmin?: boolean) => void;
}

export function LoginView({ defaultUser, onLoginSuccess }: LoginViewProps) {
  const [mode, setMode] = useState<'masuk' | 'daftar'>('masuk');
  const [loginEmail, setLoginEmail] = useState(defaultUser.email);
  const [loginPassword, setLoginPassword] = useState('••••••••');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [forgotNotice, setForgotNotice] = useState(false);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmedEmail = loginEmail.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg('Masukkan alamat email yang valid.');
      return;
    }
    if (loginPassword.trim().length < 6) {
      setErrorMsg('Kata sandi minimal 6 karakter.');
      return;
    }

    const isDefault = trimmedEmail.toLowerCase() === defaultUser.email.toLowerCase();
    onLoginSuccess(
      {
        name: isDefault ? defaultUser.name : trimmedEmail.split('@')[0].replace(/[._]/g, ' '),
        email: trimmedEmail,
        nik: defaultUser.nik,
        role: 'supporter',
      },
      false
    );
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!regName.trim()) {
      setErrorMsg('Nama lengkap wajib diisi sesuai KTP/identitas.');
      return;
    }
    if (!regEmail.trim() || !regEmail.includes('@')) {
      setErrorMsg('Masukkan alamat email yang valid.');
      return;
    }
    if (regPassword.trim().length < 8) {
      setErrorMsg('Kata sandi minimal 8 karakter.');
      return;
    }

    onLoginSuccess(
      {
        name: regName.trim(),
        email: regEmail.trim(),
        nik: '3674011205980003',
        role: 'supporter',
      },
      false
    );
  };

  return (
    <div className="min-h-screen w-full bg-light-background text-light-on-background flex flex-col justify-between md:justify-center md:p-6">
      <div className="w-full max-w-[430px] md:max-w-4xl mx-auto flex-1 md:flex-initial flex flex-col md:grid md:grid-cols-12 md:rounded-xl md:overflow-hidden md:border md:border-light-outline-variant md:bg-light-surface-container-lowest">
        {/* Brand Hero Header */}
        <header className="md:col-span-5 bg-stadium-dark text-light-on-primary px-page-margin md:p-8 pt-gutter-xl pb-gutter-xl md:pb-8 rounded-b-xl md:rounded-none flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded bg-light-primary-container flex items-center justify-center">
                <SoccerBallIcon className="w-6 h-6 text-light-secondary-container" />
              </div>
              <span className="font-headline text-headline-md text-light-on-primary">TiketBola</span>
            </div>

            <div className="flex flex-col gap-2">
              <h1 className="font-display text-display-lg-mobile md:text-[32px] md:leading-[40px] text-light-on-primary text-balance">
                Masuk ke Stadion Lebih Cepat
              </h1>
              <p className="font-body text-body-md text-light-inverse-primary text-pretty">
                Pesan tiket resmi pertandingan tanpa antre di loket.
              </p>
            </div>
          </div>

          <div className="hidden md:flex flex-col gap-2 pt-6 border-t border-light-primary/60 text-body-sm text-light-inverse-primary">
            <p className="font-label text-label-md text-light-on-primary">Akses Cepat</p>
            <p>Pilih tribun langsung dari denah stadion dan simpan E-Ticket ber-QR resmi di ponsel Anda.</p>
          </div>
        </header>

        {/* Auth Card */}
        <main className="md:col-span-7 px-page-margin -mt-5 md:mt-0 pb-gutter-xl md:p-8 flex flex-col justify-center">
          <section className="p-gutter-lg md:p-0 rounded-md md:rounded-none bg-light-surface-container-lowest border md:border-0 border-light-outline-variant flex flex-col gap-gutter-lg">
            {/* Tabs: Masuk & Daftar */}
            <div
              role="tablist"
              aria-label="Pilih mode akun"
              className="grid grid-cols-2 gap-1 p-1 rounded bg-light-surface-container"
            >
              <button
                id="tab-masuk"
                role="tab"
                aria-selected={mode === 'masuk'}
                type="button"
                onClick={() => {
                  setMode('masuk');
                  setErrorMsg(null);
                  setForgotNotice(false);
                }}
                className={`min-h-[40px] rounded-sm font-label text-label-lg transition-colors duration-150 ${
                  mode === 'masuk'
                    ? 'bg-light-surface-container-lowest text-light-primary'
                    : 'bg-transparent text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Masuk
              </button>
              <button
                id="tab-daftar"
                role="tab"
                aria-selected={mode === 'daftar'}
                type="button"
                onClick={() => {
                  setMode('daftar');
                  setErrorMsg(null);
                  setForgotNotice(false);
                }}
                className={`min-h-[40px] rounded-sm font-label text-label-lg transition-colors duration-150 ${
                  mode === 'daftar'
                    ? 'bg-light-surface-container-lowest text-light-primary'
                    : 'bg-transparent text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Daftar
              </button>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="px-3.5 py-2.5 rounded bg-light-error-container text-light-on-error-container font-body text-body-sm"
              >
                {errorMsg}
              </div>
            )}

            {forgotNotice && (
              <div
                role="status"
                className="px-3.5 py-2.5 rounded bg-status-lunas-bg text-status-lunas-text font-body text-body-sm"
              >
                Tautan atur ulang kata sandi telah dikirim ke email Anda.
              </div>
            )}

            {mode === 'masuk' ? (
              <form onSubmit={handleLoginSubmit} className="flex flex-col gap-gutter-md">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="login-email" className="font-label text-label-md text-light-on-surface">
                    Email
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="contoh: budi.santoso@email.com"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="login-password" className="font-label text-label-md text-light-on-surface">
                      Kata Sandi
                    </label>
                    <button
                      type="button"
                      onClick={() => setForgotNotice(true)}
                      className="font-label text-label-sm text-light-primary hover:underline"
                    >
                      Lupa kata sandi?
                    </button>
                  </div>
                  <input
                    id="login-password"
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Minimal 8 karakter"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>

                <div className="pt-2 flex flex-col gap-2.5">
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center min-h-[48px] px-5 py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-150"
                  >
                    Masuk
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onLoginSuccess(
                        {
                          name: 'Admin Pengelola',
                          email: 'admin@tiketbola.id',
                          nik: '0000000000000001',
                          role: 'admin',
                        },
                        true
                      )
                    }
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-md hover:bg-light-surface-container-high transition-colors duration-150"
                  >
                    <ShieldCheck className="w-4 h-4 text-light-primary" />
                    <span>Masuk sebagai Admin Pengelola</span>
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-gutter-md">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="reg-name" className="font-label text-label-md text-light-on-surface">
                    Nama Lengkap
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Sesuai KTP/identitas"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="reg-email" className="font-label text-label-md text-light-on-surface">
                    Email
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="contoh: budi.santoso@email.com"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="reg-password" className="font-label text-label-md text-light-on-surface">
                    Kata Sandi
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Minimal 8 karakter"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center min-h-[48px] px-5 py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-150"
                  >
                    Daftar Akun
                  </button>
                </div>
              </form>
            )}
          </section>
        </main>
      </div>

      <footer className="px-page-margin pb-gutter-lg pt-4 text-center">
        <p className="font-body text-body-sm text-light-on-surface-variant">
          TiketBola · Sistem Informasi Pemesanan Tiket Stadion
        </p>
      </footer>
    </div>
  );
}
