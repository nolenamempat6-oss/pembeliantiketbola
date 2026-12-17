import React, { useMemo, useState } from 'react';
import { Bell, Search } from 'lucide-react';
import { MatchItem, OrderItem, UserProfile } from '../../types';
import { formatRupiah } from '../../data/seedData';

interface HomeViewProps {
  mode: 'beranda' | 'jadwal';
  user: UserProfile;
  matches: MatchItem[];
  orders: OrderItem[];
  onSelectMatch: (matchId: string) => void;
  onGoToTickets: () => void;
}

export function HomeView({
  mode,
  user,
  matches,
  orders,
  onSelectMatch,
  onGoToTickets,
}: HomeViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [leagueFilter, setLeagueFilter] = useState<string>('Semua');
  const [showNotif, setShowNotif] = useState(false);

  const featuredMatch = useMemo(
    () => matches.find((m) => m.featured) ?? matches[0],
    [matches]
  );

  const leagues = useMemo(() => {
    const unique = Array.from(new Set(matches.map((m) => m.league)));
    return ['Semua', ...unique];
  }, [matches]);

  const scheduleMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base = mode === 'beranda' ? matches.filter((m) => m.id !== featuredMatch?.id) : matches;
    return base.filter((m) => {
      const matchesQuery =
        q.length === 0 ||
        m.title.toLowerCase().includes(q) ||
        m.stadium.toLowerCase().includes(q) ||
        m.league.toLowerCase().includes(q);
      const matchesLeague = leagueFilter === 'Semua' || m.league === leagueFilter;
      return matchesQuery && matchesLeague;
    });
  }, [matches, featuredMatch, mode, searchQuery, leagueFilter]);

  const pendingUserOrders = useMemo(
    () => orders.filter((o) => o.buyerEmail === user.email && o.status === 'Menunggu Pembayaran'),
    [orders, user.email]
  );

  const getMinPrice = (match: MatchItem) => {
    const available = Object.values(match.tribuns).filter((t) => t.remaining > 0);
    if (available.length === 0) return 50000;
    return Math.min(...available.map((t) => t.price));
  };

  return (
    <div className="w-full">
      {/* Mobile Header (matches Mobile___Beranda.html) */}
      <div className="md:hidden">
        <header className="bg-light-primary-container text-light-on-primary-container px-page-margin pt-gutter-lg pb-gutter-xl rounded-b-lg relative">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="font-body text-body-sm text-light-on-primary-container">
                {mode === 'beranda' ? 'Halo,' : 'Jadwal Resmi'}
              </span>
              <h1 className="font-headline text-headline-lg text-light-on-primary-container">
                {mode === 'beranda' ? user.name : 'Pertandingan'}
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setShowNotif((prev) => !prev)}
              aria-label="Notifikasi"
              className="w-11 h-11 rounded-full bg-stadium-dark flex items-center justify-center text-light-on-primary-container relative"
            >
              <Bell className="w-5 h-5" />
              {pendingUserOrders.length > 0 && (
                <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-light-secondary-container" />
              )}
            </button>
          </div>

          {showNotif && (
            <div className="mt-3 p-3 rounded-md bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant flex items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <p className="font-label text-label-md text-light-on-surface">
                  {pendingUserOrders.length > 0
                    ? `${pendingUserOrders.length} pesanan menunggu pembayaran`
                    : 'Semua tiket Anda aktif'}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Ketuk untuk melihat daftar tiket Anda.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowNotif(false);
                  onGoToTickets();
                }}
                className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm shrink-0"
              >
                Buka
              </button>
            </div>
          )}
        </header>

        {/* Search Bar overlapping header bottom */}
        <div className="px-page-margin -mt-6">
          <label htmlFor="search-match-mobile" className="sr-only">
            Cari tim atau pertandingan
          </label>
          <div className="flex items-center gap-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-md px-3.5 py-2.5">
            <Search className="w-5 h-5 text-light-on-surface-variant shrink-0" />
            <input
              id="search-match-mobile"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari tim atau pertandingan"
              className="w-full border-0 bg-transparent p-0 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0"
            />
          </div>
        </div>
      </div>

      {/* Desktop Hero & Search Header */}
      <div className="hidden md:block bg-light-primary-container text-light-on-primary-container">
        <div className="max-w-6xl mx-auto px-6 py-8 flex items-center justify-between gap-8">
          <div className="flex flex-col gap-1">
            <span className="font-body text-body-md text-light-inverse-primary">
              {mode === 'beranda' ? `Halo, ${user.name}` : 'Musim 2026'}
            </span>
            <h1 className="font-headline text-display-lg text-light-on-primary-container">
              {mode === 'beranda' ? 'Pesan Tiket Pertandingan Resmi' : 'Jadwal Pertandingan Liga Nusantara'}
            </h1>
          </div>

          <div className="w-full max-w-sm">
            <label htmlFor="search-match-desktop" className="sr-only">
              Cari tim atau pertandingan
            </label>
            <div className="flex items-center gap-2.5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md px-4 py-3">
              <Search className="w-5 h-5 text-light-on-surface-variant shrink-0" />
              <input
                id="search-match-desktop"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari tim atau pertandingan"
                className="w-full border-0 bg-transparent p-0 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-page-margin md:px-6 pt-gutter-lg flex flex-col gap-gutter-lg">
        {/* Featured Match Card (Laga Terdekat) - shown on Beranda when no search filter hides it */}
        {mode === 'beranda' &&
          featuredMatch &&
          (searchQuery.trim() === '' ||
            featuredMatch.title.toLowerCase().includes(searchQuery.trim().toLowerCase())) && (
            <section aria-label="Laga Terdekat">
              <article className="p-gutter-lg md:p-8 rounded-md bg-stadium-dark text-light-on-primary flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between md:justify-start gap-3">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-status-menunggu-bg text-status-menunggu-text font-label text-label-sm">
                      LAGA TERDEKAT
                    </span>
                    <span className="font-body text-body-sm text-light-inverse-primary">
                      {featuredMatch.stadium}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <h2 className="font-headline text-headline-md md:text-headline-lg text-light-on-primary text-balance">
                      {featuredMatch.title}
                    </h2>
                    <p className="font-body text-body-md text-light-inverse-primary tabular-nums">
                      {featuredMatch.fullDate} · {featuredMatch.time}
                    </p>
                  </div>
                </div>
                <div className="pt-1 md:pt-0 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectMatch(featuredMatch.id)}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded bg-light-secondary-container text-light-on-secondary-container font-label text-label-lg hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary-container transition-opacity duration-150 whitespace-nowrap"
                  >
                    Beli Tiket
                  </button>
                </div>
              </article>
            </section>
          )}

        {/* Match Schedule List */}
        <section aria-label="Jadwal Pertandingan" className="flex flex-col gap-3 md:gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-headline text-title-lg md:text-headline-md text-light-on-surface">
              Jadwal Pertandingan
            </h2>
            {mode === 'jadwal' && leagues.length > 2 ? (
              <div className="flex items-center gap-1 p-1 rounded bg-light-surface-container">
                {leagues.map((lg) => (
                  <button
                    key={lg}
                    type="button"
                    onClick={() => setLeagueFilter(lg)}
                    className={`px-3 py-1.5 rounded-sm font-label text-label-sm transition-colors duration-150 ${
                      leagueFilter === lg
                        ? 'bg-light-surface-container-lowest text-light-primary'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {lg}
                  </button>
                ))}
              </div>
            ) : (
              <span className="font-label text-label-md text-light-primary">Liga Nusantara</span>
            )}
          </div>

          {scheduleMatches.length === 0 ? (
            <div className="p-gutter-lg rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-center flex flex-col items-center gap-2">
              <p className="font-title text-title-md text-light-on-surface">
                Pertandingan tidak ditemukan
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Coba kata kunci tim lain atau hapus filter pencarian.
              </p>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-2 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Reset Pencarian
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
              {scheduleMatches.map((match) => (
                <article
                  key={match.id}
                  className="p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-3"
                >
                  <div className="flex flex-col gap-3">
                    <header className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {match.league}
                      </span>
                      <h3 className="font-headline text-title-lg text-light-on-surface">
                        {match.title}
                      </h3>
                    </header>
                    <div>
                      <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        {match.compactDate} · {match.stadium}
                      </p>
                    </div>
                  </div>
                  <footer className="flex items-center justify-between pt-1">
                    <span className="font-title text-title-md text-light-primary tabular-nums">
                      Mulai {formatRupiah(getMinPrice(match))}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectMatch(match.id)}
                      className="inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary transition-colors duration-150 whitespace-nowrap"
                    >
                      Pilih
                    </button>
                  </footer>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
