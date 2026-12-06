import React, { useId } from 'react';

// Marcadores de nivel de la temporada Infinito: astros con volumen, no linea.
// Cada nivel tiene su propio cuerpo y su propia paleta.
function Base({ size, children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export function AstroNivel({ nivel = 1, size = 20 }) {
  const uid = useId().replace(/:/g, '');
  const id = (nombre) => `${nombre}-${uid}`;

  if (nivel === 1) {
    const grad = id('astro-star');
    return (
      <Base size={size}>
        <defs>
          <radialGradient id={grad} cx="48%" cy="42%" r="62%">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.32" stopColor="#e0f2fe" />
            <stop offset="0.66" stopColor="#7dd3fc" />
            <stop offset="1" stopColor="#2563eb" />
          </radialGradient>
        </defs>
        <path d="M12 2.6l2.6 6.8 6.8 2.6-6.8 2.6L12 21.4l-2.6-6.8L2.6 12l6.8-2.6z" fill={`url(#${grad})`} />
        <path d="M12 6.2l.9 4.9 4.9.9-4.9.9-.9 4.9-.9-4.9L6.2 12l4.9-.9z" fill="#ffffff" opacity="0.55" />
      </Base>
    );
  }

  if (nivel === 2) {
    const head = id('astro-shoot-head');
    const tail = id('astro-shoot-tail');
    return (
      <Base size={size}>
        <defs>
          <linearGradient id={tail} x1="3" y1="21" x2="14" y2="10" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#60a5fa" stopOpacity="0" />
            <stop offset="0.55" stopColor="#93c5fd" stopOpacity="0.75" />
            <stop offset="1" stopColor="#ffffff" />
          </linearGradient>
          <radialGradient id={head} cx="45%" cy="40%" r="60%">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.5" stopColor="#dbeafe" />
            <stop offset="1" stopColor="#3b82f6" />
          </radialGradient>
        </defs>
        <path d="M3 21L13 11" stroke={`url(#${tail})`} strokeWidth="3" />
        <path d="M6.5 21l5-5M10 21l3-3" stroke={`url(#${tail})`} strokeWidth="1.4" opacity="0.8" />
        <path d="M16.4 3.2l1.4 3.6 3.6 1.4-3.6 1.4-1.4 3.6-1.4-3.6-3.6-1.4 3.6-1.4z" fill={`url(#${head})`} />
        <circle cx="16.4" cy="8.2" r="1.1" fill="#ffffff" opacity="0.9" />
      </Base>
    );
  }

  if (nivel === 3) {
    const head = id('astro-comet-head');
    const tail = id('astro-comet-tail');
    const halo = id('astro-comet-halo');
    return (
      <Base size={size}>
        <defs>
          <linearGradient id={tail} x1="4" y1="21" x2="16" y2="8" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#22d3ee" stopOpacity="0" />
            <stop offset="0.45" stopColor="#67e8f9" stopOpacity="0.55" />
            <stop offset="0.8" stopColor="#bfdbfe" stopOpacity="0.9" />
            <stop offset="1" stopColor="#ffffff" />
          </linearGradient>
          <radialGradient id={head} cx="42%" cy="38%" r="62%">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.4" stopColor="#dbeafe" />
            <stop offset="0.78" stopColor="#60a5fa" />
            <stop offset="1" stopColor="#1d4ed8" />
          </radialGradient>
          <radialGradient id={halo} cx="50%" cy="50%" r="50%">
            <stop offset="0.4" stopColor="#93c5fd" stopOpacity="0.45" />
            <stop offset="1" stopColor="#93c5fd" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d="M3.4 21c4.8-1.6 9-5.4 12.2-11-0.2 4-2.6 8.2-6.6 10.4-1.8 1-3.8 1.4-5.6 0.6z" fill={`url(#${tail})`} />
        <circle cx="16.2" cy="7.8" r="5.6" fill={`url(#${halo})`} />
        <circle cx="16.2" cy="7.8" r="3.4" fill={`url(#${head})`} />
        <circle cx="15.2" cy="6.8" r="1.15" fill="#ffffff" opacity="0.92" />
      </Base>
    );
  }

  if (nivel === 4) {
    const halo = id('astro-galaxy-halo');
    const arm = id('astro-galaxy-arm');
    const core = id('astro-galaxy-core');
    return (
      <Base size={size}>
        <defs>
          <radialGradient id={halo} cx="50%" cy="50%" r="55%">
            <stop offset="0" stopColor="#c4b5fd" stopOpacity="0.55" />
            <stop offset="0.55" stopColor="#7c3aed" stopOpacity="0.25" />
            <stop offset="1" stopColor="#7c3aed" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={arm} x1="4" y1="18" x2="20" y2="6" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#60a5fa" stopOpacity="0.25" />
            <stop offset="0.5" stopColor="#c4b5fd" />
            <stop offset="1" stopColor="#f9a8d4" />
          </linearGradient>
          <radialGradient id={core} cx="45%" cy="42%" r="60%">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.45" stopColor="#f5d0fe" />
            <stop offset="1" stopColor="#a855f7" />
          </radialGradient>
        </defs>
        <ellipse cx="12" cy="12" rx="10" ry="7.4" fill={`url(#${halo})`} />
        <path d="M12 12c-2.6 0-4.6 1.8-4.6 4 0 1.9 1.6 3.2 3.6 3.2 2.4 0 4.4-1.6 4.4-4 0-2.8-2.2-4.8-5.2-4.8-3.6 0-6.4 2.6-6.4 6 0 4.1 3.3 7.2 7.9 7.2 5.6 0 9.8-4.2 9.8-9.6" stroke={`url(#${arm})`} strokeWidth="2" />
        <path d="M9.2 15.2c2.6-3.4 7-4.2 10.6-2.2" stroke={`url(#${arm})`} strokeWidth="1.2" opacity="0.65" />
        <circle cx="12" cy="12" r="2.4" fill={`url(#${core})`} />
        <circle cx="11.5" cy="11.4" r="0.75" fill="#ffffff" />
      </Base>
    );
  }

  const disk = id('astro-hole-disk');
  const halo = id('astro-hole-halo');
  return (
    <Base size={size}>
      <defs>
        <linearGradient id={disk} x1="3" y1="16" x2="21" y2="8" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#f97316" stopOpacity="0.15" />
          <stop offset="0.35" stopColor="#fb7185" />
          <stop offset="0.65" stopColor="#e879f9" />
          <stop offset="1" stopColor="#60a5fa" stopOpacity="0.25" />
        </linearGradient>
        <radialGradient id={halo} cx="50%" cy="50%" r="50%">
          <stop offset="0.35" stopColor="#f0abfc" stopOpacity="0.45" />
          <stop offset="1" stopColor="#f0abfc" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="12" cy="12" rx="11" ry="8.4" fill={`url(#${halo})`} />
      <ellipse cx="12" cy="12" rx="9.2" ry="3.2" transform="rotate(-22 12 12)" stroke={`url(#${disk})`} strokeWidth="2.6" />
      <circle cx="12" cy="12" r="4.2" fill="#05030f" stroke="#a855f7" strokeWidth="0.9" />
      <circle cx="12" cy="12" r="2.1" fill="#020108" />
    </Base>
  );
}
