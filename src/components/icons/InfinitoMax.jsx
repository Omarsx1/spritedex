import React, { useId } from 'react';

// Icono de infinito para los espíritus maxeados de la temporada Infinito.
// Sustituye a las cinco estrellas: trazo con gradiente galactico y brillo.
export function InfinitoMax({ size = 28, className = '' }) {
  const id = useId().replace(/:/g, '');
  const gradiente = 'infinito-max-grad-' + id;
  const brillo = 'infinito-max-glow-' + id;

  return (
    <span className={('infinito-max-wrap ' + className).trim()} aria-hidden="true">
      <svg
        className="infinito-max"
        width={size}
        height={Math.round(size * 0.52)}
        viewBox="0 0 58 30"
        role="img"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id={gradiente} x1="0" y1="0" x2="58" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#67e8f9" />
            <stop offset="0.45" stopColor="#a78bfa" />
            <stop offset="1" stopColor="#f9a8d4" />
          </linearGradient>
          <filter id={brillo} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="1.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          d="M15.5 6C9.7 6 5 9.8 5 15s4.7 9 10.5 9c4.6 0 8.8-2.9 13.5-9 4.7-6.1 8.9-9 13.5-9C48.3 6 53 9.8 53 15s-4.7 9-10.5 9c-4.6 0-8.8-2.9-13.5-9C24.3 8.9 20.1 6 15.5 6Z"
          fill="none"
          stroke={`url(#${gradiente})`}
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={`url(#${brillo})`}
        />
        <circle cx="44.5" cy="6.5" r="1.15" fill="#ffffff" opacity="0.92" />
        <circle cx="8" cy="23.5" r="0.85" fill="#a5f3fc" opacity="0.9" />
      </svg>
      <span className="infinito-max-dust" />
    </span>
  );
}
