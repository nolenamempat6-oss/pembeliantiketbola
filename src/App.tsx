import React, { useEffect, useMemo, useState } from 'react';
import {
  DailySalesPoint,
  MatchItem,
  OrderItem,
  PaymentMethodId,
  SupporterScreen,
  TribunKey,
  UserProfile,
} from './types';
import {
  DEFAULT_USER,
  INITIAL_MATCHES,
  INITIAL_ORDERS,
  INITIAL_WEEKLY_SALES,
} from './data/seedData';
import { LoginView } from './components/supporter/LoginView';
import { SupporterShell } from './components/supporter/SupporterShell';
import { HomeView } from './components/supporter/HomeView';
import { SelectTribunView } from './components/supporter/SelectTribunView';
import { BookingView } from './components/supporter/BookingView';
import { PaymentView } from './components/supporter/PaymentView';
import { MyTicketsView } from './components/supporter/MyTicketsView';
import { ETicketView } from './components/supporter/ETicketView';
import { AccountView } from './components/supporter/AccountView';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminAuthModal } from './components/admin/AdminAuthModal';

const STORAGE_KEY = 'tiketbola_app_state_v1';

interface PersistedState {
  user: UserProfile;
  screen: SupporterScreen;
  matches: MatchItem[];
  orders: OrderItem[];
  weeklySales: DailySalesPoint[];
  todayTicketsBase: number;
  todayRevenueBase: number;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.matches && parsed.orders && parsed.user) {
        return {
          user: { ...parsed.user, role: 'supporter' },
          screen: parsed.screen ?? 'beranda',
          matches: parsed.matches,
          orders: parsed.orders,
          weeklySales: parsed.weeklySales ?? INITIAL_WEEKLY_SALES,
          todayTicketsBase: parsed.todayTicketsBase ?? 126,
          todayRevenueBase: parsed.todayRevenueBase ?? 8_900_000,
        };
      }
    }
  } catch {
    // Ignore storage read errors and fall back to seed state
  }
  return {
    user: DEFAULT_USER,
    screen: 'beranda',
    matches: INITIAL_MATCHES,
    orders: INITIAL_ORDERS,
    weeklySales: INITIAL_WEEKLY_SALES,
    todayTicketsBase: 126,
    todayRevenueBase: 8_900_000,
  };
}

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);

  const [user, setUser] = useState<UserProfile>(initial.user);
  // Admin session token is stored strictly in React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [appMode, setAppMode] = useState<'supporter' | 'admin'>('supporter');
  const [showAdminAuth, setShowAdminAuth] = useState(false);

  const [screen, setScreen] = useState<SupporterScreen>(initial.screen);
  const [matches, setMatches] = useState<MatchItem[]>(initial.matches);
  const [orders, setOrders] = useState<OrderItem[]>(initial.orders);
  const [weeklySales, setWeeklySales] = useState<DailySalesPoint[]>(initial.weeklySales);
  const [todayTicketsBase, setTodayTicketsBase] = useState<number>(initial.todayTicketsBase);
  const [todayRevenueBase, setTodayRevenueBase] = useState<number>(initial.todayRevenueBase);

  // Active booking flow state
  const [selectedMatchId, setSelectedMatchId] = useState<string>(
    initial.matches[0]?.id ?? 'match-1'
  );
  const [selectedTribun, setSelectedTribun] = useState<TribunKey>('timur');
  const [quantity, setQuantity] = useState<number>(2);
  const [activeOrderId, setActiveOrderId] = useState<string>(
    initial.orders[0]?.id ?? 'PSN-001'
  );

  useEffect(() => {
    try {
      const payload: PersistedState = {
        user: { ...user, role: 'supporter' },
        screen,
        matches,
        orders,
        weeklySales,
        todayTicketsBase,
        todayRevenueBase,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    user,
    screen,
    matches,
    orders,
    weeklySales,
    todayTicketsBase,
    todayRevenueBase,
  ]);

  const activeMatch = useMemo(
    () => matches.find((m) => m.id === selectedMatchId) ?? matches[0],
    [matches, selectedMatchId]
  );

  const activeOrder = useMemo(
    () => orders.find((o) => o.id === activeOrderId) ?? orders[0],
    [orders, activeOrderId]
  );

  const requestAdminAccess = async () => {
    if (adminToken) {
      try {
        const res = await fetch('/api/admin/verify-session', {
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        if (res.ok) {
          setAppMode('admin');
          return;
        }
      } catch {
        // Fall through to prompt login
      }
      setAdminToken(null);
    }
    setShowAdminAuth(true);
  };

  const authorizeAdminMutation = async (type: string): Promise<boolean> => {
    if (!adminToken) {
      setAppMode('supporter');
      setShowAdminAuth(true);
      return false;
    }
    try {
      const res = await fetch('/api/admin/action', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ type }),
      });
      if (!res.ok) {
        setAdminToken(null);
        setAppMode('supporter');
        setShowAdminAuth(true);
        return false;
      }
      return true;
    } catch {
      return false;
    }
  };

  const handleAdminLogout = async () => {
    if (adminToken) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
      } catch {
        // Ignore network errors on logout
      }
    }
    setAdminToken(null);
    setAppMode('supporter');
    setScreen('login');
  };

  const handleSelectMatch = (matchId: string) => {
    const match = matches.find((m) => m.id === matchId);
    setSelectedMatchId(matchId);
    if (match) {
      if (match.tribuns.timur.remaining > 0) {
        setSelectedTribun('timur');
      } else {
        const firstAvailable = (['vip', 'timur', 'utara', 'selatan'] as TribunKey[]).find(
          (k) => match.tribuns[k].remaining > 0
        );
        setSelectedTribun(firstAvailable ?? 'timur');
      }
    }
    setQuantity(2);
    setScreen('pilih-tribun');
  };

  const handleCreatePendingOrder = (buyerName: string, buyerNik: string) => {
    if (!activeMatch) return;
    const tribun = activeMatch.tribuns[selectedTribun];
    const nextNum = orders.length + 1;
    const padded = String(nextNum).padStart(3, '0');
    const orderId = `PSN-${padded}`;
    const ticketCode = `TKT-2026-${padded}`;

    const newOrder: OrderItem = {
      id: orderId,
      ticketCode,
      matchId: activeMatch.id,
      matchTitle: activeMatch.title,
      league: activeMatch.league,
      matchDate: `${activeMatch.fullDate} · ${activeMatch.time}`,
      stadium: activeMatch.stadium,
      tribunKey: selectedTribun,
      tribunName: tribun.name,
      gate: tribun.gate,
      quantity,
      unitPrice: tribun.price,
      totalAmount: quantity * tribun.price,
      buyerName,
      buyerNik,
      buyerEmail: user.email,
      status: 'Menunggu Pembayaran',
      paymentMethod: 'qris',
      createdAt: new Date().toISOString(),
      expiresAt: Date.now() + 14 * 60 * 1000 + 58 * 1000,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setActiveOrderId(orderId);
    setScreen('pembayaran');
  };

  const handleSelectPaymentMethod = (method: PaymentMethodId) => {
    if (!activeOrder) return;
    setOrders((prev) =>
      prev.map((o) => (o.id === activeOrder.id ? { ...o, paymentMethod: method } : o))
    );
  };

  const handleConfirmPayment = (method: PaymentMethodId) => {
    if (!activeOrder) return;
    const wasPending = activeOrder.status !== 'Lunas';

    setOrders((prev) =>
      prev.map((o) =>
        o.id === activeOrder.id
          ? { ...o, status: 'Lunas', paymentMethod: method }
          : o
      )
    );

    if (wasPending) {
      setMatches((prev) =>
        prev.map((m) => {
          if (m.id !== activeOrder.matchId) return m;
          const targetTribun = m.tribuns[activeOrder.tribunKey];
          return {
            ...m,
            tribuns: {
              ...m.tribuns,
              [activeOrder.tribunKey]: {
                ...targetTribun,
                remaining: Math.max(0, targetTribun.remaining - activeOrder.quantity),
              },
            },
          };
        })
      );
      setTodayTicketsBase((t) => t + activeOrder.quantity);
      setTodayRevenueBase((r) => r + activeOrder.totalAmount);
      setWeeklySales((prev) =>
        prev.map((pt, idx) =>
          idx === prev.length - 1
            ? { ...pt, tickets: pt.tickets + activeOrder.quantity }
            : pt
        )
      );
    }

    setScreen('e-ticket');
  };

  const handleVerifyOrder = async (orderId: string, approve: boolean) => {
    if (!(await authorizeAdminMutation('verify_order'))) return;
    const target = orders.find((o) => o.id === orderId);
    if (!target) return;

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, status: approve ? 'Lunas' : 'Ditolak' }
          : o
      )
    );

    if (approve && target.status !== 'Lunas') {
      setMatches((prev) =>
        prev.map((m) => {
          if (m.id !== target.matchId) return m;
          const tr = m.tribuns[target.tribunKey];
          return {
            ...m,
            tribuns: {
              ...m.tribuns,
              [target.tribunKey]: {
                ...tr,
                remaining: Math.max(0, tr.remaining - target.quantity),
              },
            },
          };
        })
      );
      setTodayTicketsBase((t) => t + target.quantity);
      setTodayRevenueBase((r) => r + target.totalAmount);
    }
  };

  const handleUpdateTribun = async (
    matchId: string,
    tribunKey: TribunKey,
    updates: { price: number; remaining: number; quota: number }
  ) => {
    if (!(await authorizeAdminMutation('update_tribun'))) return;
    setMatches((prev) =>
      prev.map((m) =>
        m.id === matchId
          ? {
              ...m,
              tribuns: {
                ...m.tribuns,
                [tribunKey]: {
                  ...m.tribuns[tribunKey],
                  ...updates,
                },
              },
            }
          : m
      )
    );
  };

  const handleAddMatch = async (m: MatchItem) => {
    if (!(await authorizeAdminMutation('add_match'))) return;
    setMatches((prev) => [...prev, m]);
  };

  const handleDeleteMatch = async (id: string) => {
    if (!(await authorizeAdminMutation('delete_match'))) return;
    setMatches((prev) => prev.filter((m) => m.id !== id));
  };

  const renderContent = () => {
    if (appMode === 'admin' && adminToken) {
      return (
        <AdminDashboard
          matches={matches}
          orders={orders}
          weeklySales={weeklySales}
          todayTicketsBase={todayTicketsBase}
          todayRevenueBase={todayRevenueBase}
          onAddMatch={handleAddMatch}
          onDeleteMatch={handleDeleteMatch}
          onUpdateTribun={handleUpdateTribun}
          onVerifyOrder={handleVerifyOrder}
          onSwitchToSupporter={() => {
            setAppMode('supporter');
            setScreen('beranda');
          }}
          onLogout={handleAdminLogout}
        />
      );
    }

    if (screen === 'login') {
      return (
        <LoginView
          defaultUser={DEFAULT_USER}
          onLoginSuccess={(loggedInUser, goToAdmin) => {
            if (goToAdmin) {
              void requestAdminAccess();
            } else {
              setUser(loggedInUser);
              setAppMode('supporter');
              setScreen('beranda');
            }
          }}
        />
      );
    }

    if (screen === 'pilih-tribun' && activeMatch) {
      return (
        <SelectTribunView
          match={activeMatch}
          selectedTribun={selectedTribun}
          onSelectTribun={setSelectedTribun}
          onBack={() => setScreen('beranda')}
          onContinue={() => setScreen('pemesanan')}
        />
      );
    }

    if (screen === 'pemesanan' && activeMatch) {
      return (
        <BookingView
          match={activeMatch}
          tribunKey={selectedTribun}
          quantity={quantity}
          user={user}
          onChangeQuantity={setQuantity}
          onBack={() => setScreen('pilih-tribun')}
          onSubmitOrder={handleCreatePendingOrder}
        />
      );
    }

    if (screen === 'pembayaran' && activeOrder) {
      return (
        <PaymentView
          order={activeOrder}
          onSelectMethod={handleSelectPaymentMethod}
          onBack={() => setScreen('tiket-saya')}
          onConfirmPayment={handleConfirmPayment}
        />
      );
    }

    if (screen === 'e-ticket' && activeOrder) {
      return (
        <ETicketView
          order={activeOrder}
          onBack={() => setScreen('tiket-saya')}
        />
      );
    }

    const activeTab: 'beranda' | 'jadwal' | 'tiket-saya' | 'akun' =
      screen === 'jadwal'
        ? 'jadwal'
        : screen === 'tiket-saya'
        ? 'tiket-saya'
        : screen === 'akun'
        ? 'akun'
        : 'beranda';

    const userTicketsCount = orders.filter(
      (o) =>
        o.buyerEmail.toLowerCase() === user.email.toLowerCase() ||
        o.buyerName.toLowerCase() === user.name.toLowerCase()
    ).length;

    return (
      <SupporterShell
        activeTab={activeTab}
        onNavigate={(next) => setScreen(next)}
        onOpenAdmin={() => void requestAdminAccess()}
      >
        {(activeTab === 'beranda' || activeTab === 'jadwal') && (
          <HomeView
            mode={activeTab}
            user={user}
            matches={matches}
            orders={orders}
            onSelectMatch={handleSelectMatch}
            onGoToTickets={() => setScreen('tiket-saya')}
          />
        )}

        {activeTab === 'tiket-saya' && (
          <MyTicketsView
            user={user}
            orders={orders}
            onViewETicket={(orderId) => {
              setActiveOrderId(orderId);
              setScreen('e-ticket');
            }}
            onPayOrder={(orderId) => {
              setActiveOrderId(orderId);
              setScreen('pembayaran');
            }}
            onBrowseMatches={() => setScreen('beranda')}
          />
        )}

        {activeTab === 'akun' && (
          <AccountView
            user={user}
            totalTickets={userTicketsCount}
            onUpdateProfile={setUser}
            onOpenAdmin={() => void requestAdminAccess()}
            onGoToTickets={() => setScreen('tiket-saya')}
            onLogout={() => setScreen('login')}
          />
        )}
      </SupporterShell>
    );
  };

  return (
    <>
      {renderContent()}
      <AdminAuthModal
        isOpen={showAdminAuth}
        onClose={() => setShowAdminAuth(false)}
        onAuthenticated={(token) => {
          setAdminToken(token);
          setShowAdminAuth(false);
          setAppMode('admin');
        }}
      />
    </>
  );
}
