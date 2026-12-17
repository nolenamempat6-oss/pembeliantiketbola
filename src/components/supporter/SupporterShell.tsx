import React from 'react';
import { Calendar, Home, Ticket, User } from 'lucide-react';
import { SupporterScreen } from '../../types';
import { SoccerBallIcon } from '../Icons';

interface SupporterShellProps {
  activeTab: 'beranda' | 'jadwal' | 'tiket-saya' | 'akun';
  onNavigate: (screen: SupporterScreen) => void;
  onOpenAdmin: () => void;
  children: React.ReactNode;
}

export function SupporterShell({
  activeTab,
  onNavigate,
  onOpenAdmin,
  children,
}: SupporterShellProps) {
  const navItems: Array<{
    id: 'beranda' | 'jadwal' | 'tiket-saya' | 'akun';
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }> = [
    { id: 'beranda', label: 'Beranda', icon: Home },
    { id: 'jadwal', label: 'Jadwal', icon: Calendar },
    { id: 'tiket-saya', label: 'Tiket Saya', icon: Ticket },
    { id: 'akun', label: 'Akun', icon: User },
  ];

  return (
    <div className="min-h-screen w-full bg-light-background text-light-on-background flex flex-col">
      {/* Desktop Top Navigation Bar (hidden on mobile to preserve Stitch 390px mobile layout) */}
      <header className="hidden md:block bg-stadium-dark text-light-on-primary border-b border-light-primary sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary-container rounded"
          >
            <SoccerBallIcon className="w-6 h-6 text-light-secondary-container shrink-0" />
            <span className="font-headline text-headline-md text-light-on-primary whitespace-nowrap shrink-0">
              TiketBola
            </span>
          </button>

          <nav aria-label="Navigasi utama desktop" className="flex items-center gap-6">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`font-label text-label-lg py-1 border-b-2 transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-light-secondary-container border-light-secondary-container'
                      : 'text-light-inverse-primary border-transparent hover:text-light-on-primary'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="px-4 py-2 rounded bg-light-secondary-container text-light-on-secondary-container font-label text-label-lg hover:opacity-90 transition-opacity duration-150 whitespace-nowrap shrink-0"
            >
              Dashboard Admin
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Content */}
      <div className="flex-1 w-full pb-24 md:pb-12">{children}</div>

      {/* Mobile Bottom Navigation (matches Mobile___Beranda.html & Mobile___Tiket_Saya.html) */}
      <nav
        aria-label="Navigasi utama"
        className="md:hidden fixed bottom-0 left-0 right-0 bg-light-surface-container-lowest border-t border-light-outline-variant px-2 py-2 z-20"
      >
        <ul className="grid grid-cols-4 items-center max-w-[430px] mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex flex-col items-center justify-center gap-1 py-1 min-h-[44px] transition-colors duration-150 ${
                    isActive
                      ? 'text-light-primary'
                      : 'text-light-on-surface-variant hover:text-light-primary'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 ${isActive ? 'fill-light-primary/15' : ''}`}
                    strokeWidth={isActive ? 2.4 : 1.9}
                  />
                  <span className="font-label text-label-sm whitespace-nowrap">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
