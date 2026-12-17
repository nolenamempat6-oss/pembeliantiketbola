import React from 'react';

export function SoccerBallIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.5" />
      <polygon points="12,7.4 16,10.3 14.5,15 9.5,15 8,10.3" fill="currentColor" fillOpacity="0.22" />
      <line x1="12" y1="2.5" x2="12" y2="7.4" />
      <line x1="21" y1="9" x2="16" y2="10.3" />
      <line x1="17.6" y1="19.6" x2="14.5" y2="15" />
      <line x1="6.4" y1="19.6" x2="9.5" y2="15" />
      <line x1="3" y1="9" x2="8" y2="10.3" />
    </svg>
  );
}
