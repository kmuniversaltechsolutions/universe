import React from 'react';

export const UniVerseLogo: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="40" height="40" rx="10" fill="url(#universe_bg)" />
    <path
      d="M11 14.5C11 13.6716 11.6716 13 12.5 13H18.5C19.3284 13 20 13.6716 20 14.5V27C20 27 17.5 25.5 12.5 26C11.6716 26.0828 11 25.3284 11 24.5V14.5Z"
      fill="white"
      fillOpacity="0.95"
    />
    <path
      d="M29 14.5C29 13.6716 28.3284 13 27.5 13H21.5C20.6716 13 20 13.6716 20 14.5V27C20 27 22.5 25.5 27.5 26C28.3284 26.0828 29 25.3284 29 24.5V14.5Z"
      fill="white"
      fillOpacity="0.85"
    />
    <circle cx="20" cy="10" r="2.2" fill="#FBBF24" />
    <defs>
      <linearGradient id="universe_bg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
        <stop stopColor="#10B981" />
        <stop offset="1" stopColor="#2563EB" />
      </linearGradient>
    </defs>
  </svg>
);
