import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  Download,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Receipt,
  Search,
  ShieldCheck,
  Smartphone,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import {
  AdminSection,
  DailySalesPoint,
  MatchItem,
  OrderItem,
  TribunKey,
} from '../../types';
import {
  formatCompactJuta,
  formatNumberId,
  formatRupiah,
  shortTribunLabel,
} from '../../data/seedData';
import { SoccerBallIcon } from '../Icons';

interface AdminDashboardProps {
  matches: MatchItem[];
  orders: OrderItem[];
  weeklySales: DailySalesPoint[];
  todayTicketsBase: number;
  todayRevenueBase: number;
  onAddMatch: (match: MatchItem) => void;
  onDeleteMatch: (matchId: string) => void;
  onUpdateTribun: (
    matchId: string,
    tribunKey: TribunKey,
    updates: { price: number; remaining: number; quota: number }
  ) => void;
  onVerifyOrder: (orderId: string, approve: boolean) => void;
  onSwitchToSupporter: () => void;
  onLogout: () => void;
}

export function AdminDashboard({
  matches,
  orders,
  weeklySales,
  todayTicketsBase,
  todayRevenueBase,
  onAddMatch,
  onDeleteMatch,
  onUpdateTribun,
  onVerifyOrder,
  onSwitchToSupporter,
  onLogout,
}: AdminDashboardProps) {
  const [section, setSection] = useState<AdminSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Orders filter
  const [orderSearch, setOrderSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('Semua');

  // Add Match Modal state
  const [showAddMatch, setShowAddMatch] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('Minggu, 3 Jan 2027');
  const [newTime, setNewTime] = useState('19.00 WIB');
  const [newStadium, setNewStadium] = useState('Stadion Nusantara');

  // Tribun & Kuota editor state
  const [selectedMatchId, setSelectedMatchId] = useState<string>(matches[0]?.id ?? '');
  const [savedTribunMsg, setSavedTribunMsg] = useState<string | null>(null);

  const pendingOrders = useMemo(
    () => orders.filter((o) => o.status === 'Menunggu Pembayaran'),
    [orders]
  );

  const pendingCount = pendingOrders.length;
  const maxSales = useMemo(
    () => Math.max(...weeklySales.map((d) => d.tickets), 1),
    [weeklySales]
  );
  const totalWeeklyTickets = useMemo(
    () => weeklySales.reduce((acc, d) => acc + d.tickets, 0),
    [weeklySales]
  );

  const sectionTitles: Record<AdminSection, string> = {
    dashboard: 'Dashboard',
    pertandingan: 'Data Pertandingan',
    tribun: 'Tribun & Kuota',
    pemesanan: 'Data Pemesanan',
    verifikasi: 'Verifikasi Pembayaran',
    laporan: 'Laporan Penjualan',
  };

  const navItems: Array<{
    id: AdminSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'pertandingan', label: 'Data Pertandingan', icon: Calendar },
    { id: 'tribun', label: 'Tribun & Kuota', icon: Landmark },
    { id: 'pemesanan', label: 'Data Pemesanan', icon: Receipt },
    {
      id: 'verifikasi',
      label: 'Verifikasi Pembayaran',
      icon: ShieldCheck,
      badge: pendingCount,
    },
    { id: 'laporan', label: 'Laporan Penjualan', icon: BarChart3 },
  ];

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      const matchesQ =
        q === '' ||
        o.id.toLowerCase().includes(q) ||
        o.buyerName.toLowerCase().includes(q) ||
        o.matchTitle.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'Semua' ||
        (statusFilter === 'Menunggu' && o.status === 'Menunggu Pembayaran') ||
        o.status === statusFilter;
      return matchesQ && matchesStatus;
    });
  }, [orders, orderSearch, statusFilter]);

  const activeEditMatch = useMemo(
    () => matches.find((m) => m.id === selectedMatchId) ?? matches[0],
    [matches, selectedMatchId]
  );

  const salesByTribun = useMemo(() => {
    const summary: Record<TribunKey, { name: string; tickets: number; revenue: number }> = {
      vip: { name: 'Tribun VIP', tickets: 0, revenue: 0 },
      timur: { name: 'Tribun Timur', tickets: 0, revenue: 0 },
      utara: { name: 'Tribun Utara', tickets: 0, revenue: 0 },
      selatan: { name: 'Tribun Selatan', tickets: 0, revenue: 0 },
    };
    orders
      .filter((o) => o.status === 'Lunas' || o.status === 'Selesai')
      .forEach((o) => {
        if (summary[o.tribunKey]) {
          summary[o.tribunKey].tickets += o.quantity;
          summary[o.tribunKey].revenue += o.totalAmount;
        }
      });
    return Object.values(summary);
  }, [orders]);

  const handleCreateMatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const id = `match-${Date.now()}`;
    const short = newDate.replace(/Minggu|Sabtu|Senin|Selasa|Rabu|Kamis|Jumat/i, (m) =>
      m.slice(0, 3)
    );
    onAddMatch({
      id,
      title: newTitle.trim(),
      league: 'Liga Nusantara',
      fullDate: newDate.trim(),
      shortDate: short,
      compactDate: short,
      time: newTime.trim(),
      stadium: newStadium.trim(),
      featured: false,
      tribuns: {
        vip: {
          key: 'vip',
          name: 'Tribun VIP',
          shortName: 'VIP',
          price: 150000,
          remaining: 150,
          quota: 250,
          gate: 'Pintu VIP',
        },
        timur: {
          key: 'timur',
          name: 'Tribun Timur',
          shortName: 'TIMUR',
          price: 75000,
          remaining: 1500,
          quota: 2000,
          gate: 'Pintu Timur',
        },
        utara: {
          key: 'utara',
          name: 'Tribun Utara',
          shortName: 'UTARA',
          price: 50000,
          remaining: 1800,
          quota: 2000,
          gate: 'Pintu Utara',
        },
        selatan: {
          key: 'selatan',
          name: 'Tribun Selatan',
          shortName: 'SELATAN',
          price: 50000,
          remaining: 1800,
          quota: 2000,
          gate: 'Pintu Selatan',
        },
      },
    });
    setNewTitle('');
    setShowAddMatch(false);
  };

  const handleExportCsv = () => {
    const header = 'Kode,Penonton,Pertandingan,Tribun,Jumlah,Total,Status\n';
    const rows = orders
      .map(
        (o) =>
          `${o.id},"${o.buyerName}","${o.matchTitle}",${shortTribunLabel(o.tribunName)},${o.quantity},${o.totalAmount},${o.status}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'laporan-penjualan-tiketbola.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const renderStatusBadge = (status: OrderItem['status']) => {
    if (status === 'Lunas') {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-status-lunas-bg text-status-lunas-text font-label text-label-sm">
          Lunas
        </span>
      );
    }
    if (status === 'Menunggu Pembayaran') {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-status-menunggu-bg text-status-menunggu-text font-label text-label-sm">
          Menunggu
        </span>
      );
    }
    if (status === 'Ditolak') {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-status-habis-bg text-status-habis-text font-label text-label-sm">
          Ditolak
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-surface-container-high text-light-on-surface-variant font-label text-label-sm">
        Selesai
      </span>
    );
  };

  const SidebarContent = () => (
    <div className="h-full flex flex-col justify-between p-gutter-md bg-stadium-dark text-light-on-primary">
      <div className="flex flex-col gap-gutter-lg">
        <div className="px-3 pt-2 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <SoccerBallIcon className="w-6 h-6 text-light-secondary-container shrink-0" />
            <span className="font-headline text-headline-md text-light-on-primary">TiketBola</span>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Tutup menu"
            className="lg:hidden p-1.5 rounded text-light-inverse-primary hover:text-light-on-primary"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav aria-label="Menu pengelola">
          <ul className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = section === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => {
                      setSection(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded transition-colors duration-150 ${
                      isActive
                        ? 'bg-light-primary-container text-light-on-primary-container font-label text-label-lg'
                        : 'text-light-inverse-primary hover:bg-light-primary-container hover:text-light-on-primary-container font-body text-body-md'
                    }`}
                  >
                    <span className="flex items-center gap-3 whitespace-nowrap">
                      <Icon className="w-[18px] h-[18px] shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="inline-flex items-center justify-center min-w-6 h-5 px-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm tabular-nums">
                        {item.badge}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="pt-4 border-t border-light-primary flex flex-col gap-1">
        <button
          type="button"
          onClick={onSwitchToSupporter}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded text-light-inverse-primary hover:bg-light-primary-container hover:text-light-on-primary-container font-body text-body-md transition-colors duration-150"
        >
          <Smartphone className="w-[18px] h-[18px] shrink-0" />
          <span>Aplikasi Penonton</span>
        </button>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded text-light-inverse-primary hover:bg-light-primary-container hover:text-light-on-primary-container font-body text-body-md transition-colors duration-150"
        >
          <LogOut className="w-[18px] h-[18px] shrink-0" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full flex bg-light-background text-light-on-background">
      {/* Persistent Desktop Sidebar (matches Desktop___Dashboard.html) */}
      <aside className="hidden lg:block w-60 shrink-0 min-h-screen bg-stadium-dark">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-50">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-md lg:px-gutter-lg py-gutter-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu pengelola"
              className="lg:hidden w-10 h-10 rounded border border-light-outline-variant flex items-center justify-center text-light-on-surface"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {sectionTitles[section]}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onSwitchToSupporter}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-high transition-colors duration-150"
            >
              <Smartphone className="w-3.5 h-3.5 text-light-primary" />
              <span>Lihat Tampilan Penonton</span>
            </button>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-status-lunas-bg text-status-lunas-text font-label text-label-sm">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin</span>
            </span>
          </div>
        </header>

        {/* Main Content */}
        <main className="p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-lg">
          {section === 'dashboard' && (
            <>
              {/* 4 Summary Metric Cards */}
              <section
                aria-label="Ringkasan hari ini"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch"
              >
                <article className="h-full p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-2">
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Tiket terjual hari ini
                  </p>
                  <p className="font-display text-display-lg text-light-primary tabular-nums">
                    {formatNumberId(todayTicketsBase)}
                  </p>
                </article>

                <article className="h-full p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-2">
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Pendapatan hari ini
                  </p>
                  <p className="font-display text-display-lg text-light-primary tabular-nums">
                    {formatCompactJuta(todayRevenueBase)}
                  </p>
                </article>

                <article className="h-full p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-2">
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Menunggu verifikasi
                  </p>
                  <p className="font-display text-display-lg text-light-secondary tabular-nums">
                    {pendingCount}
                  </p>
                </article>

                <article className="h-full p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-2">
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Laga mendatang
                  </p>
                  <p className="font-display text-display-lg text-light-primary tabular-nums">
                    {matches.length}
                  </p>
                </article>
              </section>

              {/* 7-Day Sales Chart */}
              <section
                aria-label="Tren penjualan 7 hari"
                className="p-gutter-lg rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-md"
              >
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-headline text-title-lg text-light-on-surface">
                    Penjualan 7 Hari Terakhir (tiket)
                  </h2>
                  <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    Total {formatNumberId(totalWeeklyTickets)} tiket
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-gutter-sm sm:gap-gutter-md items-end h-52 pt-4">
                  {weeklySales.map((point) => {
                    const heightPct = Math.max(8, Math.round((point.tickets / maxSales) * 100));
                    const isPeak = point.tickets === maxSales;
                    return (
                      <div
                        key={point.day}
                        className="flex flex-col items-center justify-end gap-2 h-full"
                      >
                        <span className="font-label text-label-sm text-light-on-surface tabular-nums">
                          {point.tickets}
                        </span>
                        <div className="w-full flex-1 flex items-end justify-center">
                          <div
                            style={{ height: `${heightPct}%` }}
                            className={`w-full max-w-[44px] rounded-t transition-all duration-200 ${
                              isPeak ? 'bg-light-primary' : 'bg-light-primary-container'
                            }`}
                          />
                        </div>
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          {point.day}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Recent Orders Table */}
              <section aria-label="Pesanan terbaru" className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-title-lg text-light-on-surface">
                    Pesanan Terbaru
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSection('pemesanan')}
                    className="font-label text-label-md text-light-primary hover:underline"
                  >
                    Lihat Semua
                  </button>
                </div>

                <div className="w-full overflow-x-auto rounded-md border border-light-outline-variant bg-light-surface-container-lowest">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                        <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                          Kode
                        </th>
                        <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                          Penonton
                        </th>
                        <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                          Tribun
                        </th>
                        <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                          Total
                        </th>
                        <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant">
                      {orders.slice(0, 5).map((order) => (
                        <tr
                          key={order.id}
                          className="hover:bg-light-surface-container-low transition-colors duration-150"
                        >
                          <td className="px-4 py-3.5 font-mono text-mono-md text-light-on-surface">
                            {order.id}
                          </td>
                          <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface">
                            {order.buyerName}
                          </td>
                          <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface-variant">
                            {shortTribunLabel(order.tribunName)}
                          </td>
                          <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface tabular-nums">
                            {formatRupiah(order.totalAmount)}
                          </td>
                          <td className="px-4 py-3.5">{renderStatusBadge(order.status)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {section === 'pertandingan' && (
            <section className="flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Kelola jadwal pertandingan resmi Liga Nusantara.
                </p>
                <button
                  type="button"
                  onClick={() => setShowAddMatch(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Pertandingan</span>
                </button>
              </div>

              {showAddMatch && (
                <form
                  onSubmit={handleCreateMatch}
                  className="p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant grid grid-cols-1 md:grid-cols-2 gap-gutter-md"
                >
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label text-label-md text-light-on-surface">
                      Judul Pertandingan
                    </label>
                    <input
                      type="text"
                      required
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="contoh: Macan FC vs Singa FC"
                      className="min-h-[42px] px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label text-label-md text-light-on-surface">
                      Tanggal
                    </label>
                    <input
                      type="text"
                      required
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                      className="min-h-[42px] px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label text-label-md text-light-on-surface">
                      Waktu Kick-off
                    </label>
                    <input
                      type="text"
                      required
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                      className="min-h-[42px] px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-label text-label-md text-light-on-surface">
                      Stadion
                    </label>
                    <input
                      type="text"
                      required
                      value={newStadium}
                      onChange={(e) => setNewStadium(e.target.value)}
                      className="min-h-[42px] px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
                    />
                  </div>
                  <div className="md:col-span-2 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddMatch(false)}
                      className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                    >
                      Simpan Jadwal
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
                {matches.map((match) => {
                  const totalRemaining = Object.values(match.tribuns).reduce(
                    (s, t) => s + t.remaining,
                    0
                  );
                  return (
                    <article
                      key={match.id}
                      className="p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-3"
                    >
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-label text-label-sm text-light-primary">
                            {match.league}
                          </span>
                          {match.featured && (
                            <span className="px-2.5 py-0.5 rounded-full bg-status-menunggu-bg text-status-menunggu-text font-label text-label-sm">
                              Laga Utama
                            </span>
                          )}
                        </div>
                        <h3 className="font-headline text-title-lg text-light-on-surface">
                          {match.title}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                          {match.fullDate} · {match.time}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {match.stadium}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between">
                        <span className="font-label text-label-md text-light-primary tabular-nums">
                          Sisa {formatNumberId(totalRemaining)} kursi
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedMatchId(match.id);
                              setSection('tribun');
                            }}
                            className="px-3 py-1.5 rounded bg-light-surface-container-low hover:bg-light-surface-container-high font-label text-label-sm text-light-on-surface"
                          >
                            Atur Kuota
                          </button>
                          {matches.length > 1 && (
                            <button
                              type="button"
                              onClick={() => onDeleteMatch(match.id)}
                              aria-label={`Hapus ${match.title}`}
                              className="p-1.5 rounded text-light-error hover:bg-light-error-container"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {section === 'tribun' && activeEditMatch && (
            <section className="flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <label htmlFor="select-match-quota" className="font-label text-label-md">
                    Pertandingan:
                  </label>
                  <select
                    id="select-match-quota"
                    value={activeEditMatch.id}
                    onChange={(e) => setSelectedMatchId(e.target.value)}
                    className="min-h-[40px] px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
                  >
                    {matches.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.title}
                      </option>
                    ))}
                  </select>
                </div>
                {savedTribunMsg && (
                  <span className="px-3 py-1 rounded-full bg-status-lunas-bg text-status-lunas-text font-label text-label-sm">
                    {savedTribunMsg}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                {(['vip', 'timur', 'utara', 'selatan'] as TribunKey[]).map((key) => {
                  const t = activeEditMatch.tribuns[key];
                  return (
                    <TribunQuotaCard
                      key={`${activeEditMatch.id}-${key}`}
                      name={t.name}
                      price={t.price}
                      remaining={t.remaining}
                      quota={t.quota}
                      onSave={(updates) => {
                        onUpdateTribun(activeEditMatch.id, key, updates);
                        setSavedTribunMsg(`${t.name} diperbarui`);
                        setTimeout(() => setSavedTribunMsg(null), 2500);
                      }}
                    />
                  );
                })}
              </div>
            </section>
          )}

          {section === 'pemesanan' && (
            <section className="flex flex-col gap-gutter-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-md px-3 py-2 w-full sm:max-w-xs">
                  <Search className="w-4 h-4 text-light-on-surface-variant shrink-0" />
                  <input
                    type="search"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Cari kode atau nama penonton"
                    className="w-full border-0 bg-transparent p-0 font-body text-body-md focus:outline-none focus:ring-0"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1 p-1 rounded bg-light-surface-container">
                  {['Semua', 'Lunas', 'Menunggu', 'Selesai', 'Ditolak'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-sm font-label text-label-sm transition-colors duration-150 ${
                        statusFilter === st
                          ? 'bg-light-surface-container-lowest text-light-primary'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="w-full overflow-x-auto rounded-md border border-light-outline-variant bg-light-surface-container-lowest">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                      <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                        Kode
                      </th>
                      <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                        Penonton
                      </th>
                      <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                        Pertandingan
                      </th>
                      <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                        Tribun
                      </th>
                      <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                        Total
                      </th>
                      <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-4 py-8 text-center font-body text-body-md text-light-on-surface-variant"
                        >
                          Tidak ada data pemesanan yang cocok.
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((order) => (
                        <tr
                          key={order.id}
                          className="hover:bg-light-surface-container-low transition-colors duration-150"
                        >
                          <td className="px-4 py-3.5 font-mono text-mono-md text-light-on-surface">
                            {order.id}
                          </td>
                          <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface">
                            {order.buyerName}
                          </td>
                          <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface-variant">
                            {order.matchTitle}
                          </td>
                          <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface-variant tabular-nums">
                            {shortTribunLabel(order.tribunName)} ({order.quantity})
                          </td>
                          <td className="px-4 py-3.5 font-body text-body-md text-light-on-surface tabular-nums">
                            {formatRupiah(order.totalAmount)}
                          </td>
                          <td className="px-4 py-3.5">{renderStatusBadge(order.status)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {section === 'verifikasi' && (
            <section className="flex flex-col gap-gutter-md">
              <p className="font-body text-body-md text-light-on-surface-variant">
                Periksa pembayaran masuk dan konfirmasi penerbitan E-Ticket penonton.
              </p>

              {pendingOrders.length === 0 ? (
                <div className="p-gutter-lg rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-center">
                  <p className="font-title text-title-md text-light-on-surface">
                    Semua pembayaran telah diverifikasi
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                    Tidak ada antrean verifikasi saat ini.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  {pendingOrders.map((order) => (
                    <article
                      key={order.id}
                      className="p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-between gap-4"
                    >
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-mono-md text-light-on-surface">
                            {order.id}
                          </span>
                          <span className="px-3 py-1 rounded-full bg-status-menunggu-bg text-status-menunggu-text font-label text-label-sm">
                            Menunggu
                          </span>
                        </div>
                        <h3 className="font-headline text-title-lg text-light-on-surface">
                          {order.buyerName}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {order.matchTitle} · {order.tribunName} · {order.quantity} Tiket
                        </p>
                        <p className="font-title text-title-md text-light-primary tabular-nums">
                          {formatRupiah(order.totalAmount)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-light-outline-variant">
                        <button
                          type="button"
                          onClick={() => onVerifyOrder(order.id, true)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-150"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Verifikasi Lunas</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onVerifyOrder(order.id, false)}
                          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-error font-label text-label-md hover:bg-light-error-container transition-colors duration-150"
                        >
                          <XCircle className="w-4 h-4" />
                          <span>Tolak</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {section === 'laporan' && (
            <section className="flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Rekapitulasi penjualan tiket lunas per kategori tribun.
                </p>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh CSV</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
                {salesByTribun.map((item) => (
                  <article
                    key={item.name}
                    className="p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-2"
                  >
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      {item.name}
                    </span>
                    <p className="font-display text-headline-lg text-light-primary tabular-nums">
                      {formatRupiah(item.revenue)}
                    </p>
                    <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      {item.tickets} tiket terverifikasi
                    </span>
                  </article>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

function TribunQuotaCard({
  name,
  price,
  remaining,
  quota,
  onSave,
}: {
  name: string;
  price: number;
  remaining: number;
  quota: number;
  onSave: (updates: { price: number; remaining: number; quota: number }) => void;
}) {
  const [editPrice, setEditPrice] = useState(String(price));
  const [editRemaining, setEditRemaining] = useState(String(remaining));
  const [editQuota, setEditQuota] = useState(String(quota));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      price: Math.max(0, Number(editPrice) || 0),
      remaining: Math.max(0, Number(editRemaining) || 0),
      quota: Math.max(0, Number(editQuota) || 0),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-3"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-headline text-title-lg text-light-on-surface">{name}</h3>
        <span
          className={`px-3 py-1 rounded-full font-label text-label-sm ${
            remaining === 0
              ? 'bg-status-habis-bg text-status-habis-text'
              : 'bg-status-lunas-bg text-status-lunas-text'
          }`}
        >
          {remaining === 0 ? 'Habis' : `Sisa ${formatNumberId(remaining)}`}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div className="flex flex-col gap-1">
          <label className="font-label text-label-sm text-light-on-surface-variant">
            Harga (Rp)
          </label>
          <input
            type="number"
            min={0}
            step={5000}
            value={editPrice}
            onChange={(e) => setEditPrice(e.target.value)}
            className="min-h-[40px] px-2.5 py-1.5 rounded border border-light-outline-variant font-mono text-mono-md tabular-nums"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="font-label text-label-sm text-light-on-surface-variant">
            Sisa Kursi
          </label>
          <input
            type="number"
            min={0}
            value={editRemaining}
            onChange={(e) => setEditRemaining(e.target.value)}
            className="min-h-[40px] px-2.5 py-1.5 rounded border border-light-outline-variant font-mono text-mono-md tabular-nums"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="font-label text-label-sm text-light-on-surface-variant">
            Total Kuota
          </label>
          <input
            type="number"
            min={0}
            value={editQuota}
            onChange={(e) => setEditQuota(e.target.value)}
            className="min-h-[40px] px-2.5 py-1.5 rounded border border-light-outline-variant font-mono text-mono-md tabular-nums"
          />
        </div>
      </div>

      <button
        type="submit"
        className="min-h-[40px] px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-150"
      >
        Simpan Kuota
      </button>
    </form>
  );
}
