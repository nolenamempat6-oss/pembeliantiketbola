import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Lock, ShieldCheck, X } from 'lucide-react';

interface AdminAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: (token: string) => void;
}

interface AdminStatusResponse {
  configured: boolean;
  needsSetup: boolean;
  usingEnvPasscode: boolean;
}

export function AdminAuthModal({
  isOpen,
  onClose,
  onAuthenticated,
}: AdminAuthModalProps) {
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setLoadingStatus(true);
    setErrorMsg(null);
    setPassword('');
    setConfirmPassword('');

    fetch('/api/admin/status')
      .then(async (res) => {
        if (!res.ok) throw new Error('Gagal memeriksa status admin.');
        return (await res.json()) as AdminStatusResponse;
      })
      .then((data) => {
        if (!active) return;
        setNeedsSetup(Boolean(data.needsSetup));
      })
      .catch(() => {
        if (!active) return;
        setErrorMsg('Tidak dapat terhubung ke server verifikasi admin.');
      })
      .finally(() => {
        if (active) setLoadingStatus(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (needsSetup) {
      if (password.trim().length < 8) {
        setErrorMsg('Kata sandi admin minimal 8 karakter.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Konfirmasi kata sandi tidak cocok.');
        return;
      }
    } else if (!password) {
      setErrorMsg('Masukkan kata sandi admin.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = needsSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        token?: string;
        error?: string;
      };

      if (!res.ok || !payload.token) {
        setErrorMsg(payload.error || 'Verifikasi kata sandi gagal.');
        if (res.status === 409 && needsSetup) {
          setNeedsSetup(false);
        }
        return;
      }

      setPassword('');
      setConfirmPassword('');
      onAuthenticated(payload.token);
    } catch {
      setErrorMsg('Gagal menghubungi server autentikasi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-auth-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
    >
      <div className="w-full max-w-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
        <div className="bg-stadium-dark text-light-on-primary px-gutter-lg py-gutter-md flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-light-secondary-container shrink-0" />
            <h2 id="admin-auth-title" className="font-headline text-title-lg text-light-on-primary">
              {needsSetup ? 'Atur Kata Sandi Admin' : 'Akses Dashboard Admin'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="w-9 h-9 rounded-full flex items-center justify-center text-light-inverse-primary hover:text-light-on-primary hover:bg-light-primary-container transition-colors duration-150"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-gutter-lg">
          {loadingStatus ? (
            <div className="py-6 text-center font-body text-body-md text-light-on-surface-variant">
              Memeriksa status akses admin...
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {needsSetup
                  ? 'Kata sandi admin belum diatur. Buat kata sandi baru untuk mengamankan akses Dashboard Pengelola.'
                  : 'Masukkan kata sandi pengelola untuk membuka Dashboard Admin TiketBola.'}
              </p>

              {errorMsg && (
                <div
                  role="alert"
                  className="px-3.5 py-2.5 rounded bg-light-error-container text-light-on-error-container font-body text-body-sm"
                >
                  {errorMsg}
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="admin-password-input"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Kata Sandi Admin
                </label>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none" />
                  <input
                    id="admin-password-input"
                    type={showPassword ? 'text' : 'password'}
                    autoFocus
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={needsSetup ? 'Minimal 8 karakter' : 'Masukkan kata sandi admin'}
                    className="w-full min-h-[44px] pl-10 pr-11 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    className="absolute right-2 w-8 h-8 flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {needsSetup && (
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="admin-password-confirm"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Konfirmasi Kata Sandi
                  </label>
                  <input
                    id="admin-password-confirm"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi kata sandi admin"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-md hover:bg-light-surface-container-high transition-colors duration-150"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[44px] px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 transition-colors duration-150"
                >
                  {submitting
                    ? 'Memverifikasi...'
                    : needsSetup
                    ? 'Simpan & Masuk'
                    : 'Masuk Admin'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
