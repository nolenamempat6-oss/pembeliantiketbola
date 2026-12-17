import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { MatchItem, TribunKey } from '../../types';
import { formatNumberId, formatRupiah } from '../../data/seedData';

interface SelectTribunViewProps {
  match: MatchItem;
  selectedTribun: TribunKey;
  onSelectTribun: (key: TribunKey) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function SelectTribunView({
  match,
  selectedTribun,
  onSelectTribun,
  onBack,
  onContinue,
}: SelectTribunViewProps) {
  const tribunOrder: TribunKey[] = ['vip', 'timur', 'utara', 'selatan'];
  const activeTribun = match.tribuns[selectedTribun];
  const canContinue = activeTribun && activeTribun.remaining > 0;

  const handleMapSelect = (key: TribunKey) => {
    if (match.tribuns[key].remaining > 0) {
      onSelectTribun(key);
    }
  };

  return (
    <div className="min-h-screen w-full bg-light-background flex flex-col justify-between">
      <div>
        {/* Contextual Header */}
        <header className="bg-light-primary-container text-light-on-primary-container px-page-margin md:px-6 py-gutter-md">
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBack}
              aria-label="Kembali ke Beranda"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-stadium-dark text-light-on-primary-container hover:opacity-90 transition-opacity duration-150 shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="font-headline text-headline-md text-light-on-primary-container">
              Pilih Tribun
            </h1>
            <div className="w-11 h-11 shrink-0" aria-hidden="true" />
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-5xl mx-auto px-page-margin md:px-6 py-gutter-md md:py-8 flex flex-col gap-gutter-md md:gap-6">
          {/* Match Info */}
          <section className="flex flex-col gap-0.5">
            <h2 className="font-headline text-title-lg md:text-headline-md text-light-on-surface">
              {match.title}
            </h2>
            <p className="font-body text-body-sm md:text-body-md text-light-on-surface-variant tabular-nums">
              {match.compactDate} · {match.time} · {match.stadium}
            </p>
          </section>

          <div className="flex flex-col md:grid md:grid-cols-12 gap-gutter-md md:gap-6 items-start">
            {/* Stadium Map (Denah Stadion) */}
            <section
              aria-label="Denah Stadion"
              className="w-full md:col-span-6 p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface">Denah Stadion</span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Ketuk area tribun
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2 items-stretch">
                {/* VIP */}
                <div className="col-span-4 flex justify-center">
                  <button
                    type="button"
                    disabled={match.tribuns.vip.remaining === 0}
                    onClick={() => handleMapSelect('vip')}
                    className={`w-3/5 py-2.5 rounded font-label text-label-md transition-all duration-150 ${
                      match.tribuns.vip.remaining === 0
                        ? 'bg-light-surface-container-high text-light-on-surface-variant opacity-60 cursor-not-allowed'
                        : 'bg-light-secondary-container text-light-on-secondary-container'
                    } ${selectedTribun === 'vip' ? 'ring-2 ring-light-primary ring-offset-2' : ''}`}
                  >
                    VIP
                  </button>
                </div>

                {/* UTARA */}
                <button
                  type="button"
                  disabled={match.tribuns.utara.remaining === 0}
                  onClick={() => handleMapSelect('utara')}
                  className={`col-span-1 flex items-center justify-center rounded py-8 font-label text-label-sm transition-all duration-150 ${
                    match.tribuns.utara.remaining === 0
                      ? 'bg-light-surface-container-high text-light-on-surface-variant opacity-60 cursor-not-allowed'
                      : 'bg-tribun-utara text-light-on-primary'
                  } ${selectedTribun === 'utara' ? 'ring-2 ring-light-primary ring-offset-2' : ''}`}
                >
                  UTARA
                </button>

                {/* FIELD */}
                <div className="col-span-2 rounded bg-stadium-field flex items-center justify-center relative min-h-[112px] md:min-h-[150px] overflow-hidden">
                  <div className="w-12 h-12 rounded-full border-2 border-light-on-primary" />
                  <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-0.5 bg-light-on-primary" />
                </div>

                {/* SELATAN */}
                <button
                  type="button"
                  disabled={match.tribuns.selatan.remaining === 0}
                  onClick={() => handleMapSelect('selatan')}
                  className={`col-span-1 flex items-center justify-center rounded py-8 font-label text-label-sm transition-all duration-150 ${
                    match.tribuns.selatan.remaining === 0
                      ? 'bg-tribun-selatan/60 text-light-on-primary opacity-65 cursor-not-allowed'
                      : 'bg-tribun-selatan text-light-on-primary'
                  } ${selectedTribun === 'selatan' ? 'ring-2 ring-light-primary ring-offset-2' : ''}`}
                >
                  SELATAN
                </button>

                {/* TIMUR */}
                <div className="col-span-4 flex justify-center">
                  <button
                    type="button"
                    disabled={match.tribuns.timur.remaining === 0}
                    onClick={() => handleMapSelect('timur')}
                    className={`w-3/5 py-2.5 rounded font-label text-label-md transition-all duration-150 ${
                      match.tribuns.timur.remaining === 0
                        ? 'bg-light-surface-container-high text-light-on-surface-variant opacity-60 cursor-not-allowed'
                        : 'bg-light-primary-container text-light-on-primary-container'
                    } ${selectedTribun === 'timur' ? 'ring-2 ring-light-primary ring-offset-2' : ''}`}
                  >
                    TIMUR
                  </button>
                </div>
              </div>
            </section>

            {/* Tribun List */}
            <section
              aria-label="Daftar Kategori Tribun"
              className="w-full md:col-span-6 flex flex-col gap-2.5"
            >
              {tribunOrder.map((key) => {
                const tribun = match.tribuns[key];
                const isSoldOut = tribun.remaining <= 0;
                const isSelected = selectedTribun === key && !isSoldOut;
                const isLow = tribun.remaining > 0 && tribun.remaining <= 50;

                if (isSoldOut) {
                  return (
                    <div
                      key={key}
                      role="button"
                      aria-disabled="true"
                      className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-4 opacity-75 cursor-not-allowed"
                    >
                      <div className="flex flex-col gap-0.5">
                        <h3 className="font-title text-title-md text-light-on-surface">
                          {tribun.name}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                          {formatRupiah(tribun.price)}
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-status-habis-bg text-status-habis-text font-label text-label-sm">
                        Habis
                      </span>
                    </div>
                  );
                }

                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectTribun(key)}
                    className={`w-full text-left p-gutter-md rounded-md flex items-center justify-between gap-4 transition-colors duration-150 ${
                      isSelected
                        ? 'bg-status-lunas-bg border-2 border-light-primary'
                        : 'bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary'
                    }`}
                  >
                    <div className="flex flex-col gap-0.5">
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {tribun.name}
                      </h3>
                      <p className="font-body text-body-sm text-light-primary tabular-nums">
                        {formatRupiah(tribun.price)}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full font-label text-label-sm tabular-nums ${
                        isSelected
                          ? 'bg-light-surface-container-lowest text-status-lunas-text'
                          : isLow
                          ? 'bg-status-menunggu-bg text-status-menunggu-text'
                          : 'bg-status-lunas-bg text-status-lunas-text'
                      }`}
                    >
                      Sisa {formatNumberId(tribun.remaining)}
                    </span>
                  </button>
                );
              })}
            </section>
          </div>
        </main>
      </div>

      {/* Primary CTA Footer */}
      <footer className="px-page-margin md:px-6 pb-gutter-lg pt-gutter-sm bg-light-background">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="hidden sm:flex flex-col">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Kategori dipilih
            </span>
            <span className="font-title text-title-md text-light-on-surface tabular-nums">
              {activeTribun.name} · {formatRupiah(activeTribun.price)} / tiket
            </span>
          </div>
          <button
            type="button"
            disabled={!canContinue}
            onClick={onContinue}
            className="w-full sm:w-auto sm:min-w-[240px] inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-150"
          >
            Lanjut Pesan
          </button>
        </div>
      </footer>
    </div>
  );
}
