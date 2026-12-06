import React from 'react';

// Marcadores de nivel de la temporada Infinito: astros en vez de estrellas.
// Cada nivel es un cuerpo distinto para que la progresion se lea de un vistazo.
function Base({ size, children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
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
  if (nivel === 1) {
    return (
      <Base size={size}>
        <path d="M12 2.6l2.6 6.8 6.8 2.6-6.8 2.6L12 21.4l-2.6-6.8L2.6 12l6.8-2.6z" fill="currentColor" stroke="none" />
      </Base>
    );
  }

  if (nivel === 2) {
    return (
      <Base size={size}>
        <path d="M16.2 3.2l1.3 3.3 3.3 1.3-3.3 1.3-1.3 3.3-1.3-3.3-3.3-1.3 3.3-1.3z" fill="currentColor" stroke="none" />
        <path d="M9.6 9.6L3.4 15.8M11.6 12.4l-4.8 4.8M6.8 7.2l-3.6 3.6" />
      </Base>
    );
  }

  if (nivel === 3) {
    return (
      <Base size={size}>
        <circle cx="16" cy="8" r="2.5" fill="currentColor" stroke="none" />
        <path d="M13.7 10.2C10.2 11.8 6.8 14.8 4.2 20" strokeWidth="1.8" />
        <path d="M15.2 12.2c-3.2 1.9-6 4.8-7.8 8.3" strokeWidth="1.4" opacity="0.75" />
        <path d="M11.2 8.8C8.8 9.6 6.4 11 4.4 13" strokeWidth="1.2" opacity="0.5" />
      </Base>
    );
  }

  if (nivel === 4) {
    return (
      <Base size={size}>
        <path d="M12 12c-2.6 0-4.6 1.8-4.6 4 0 1.9 1.6 3.2 3.6 3.2 2.4 0 4.4-1.6 4.4-4 0-2.8-2.2-4.8-5.2-4.8-3.6 0-6.4 2.6-6.4 6 0 4.1 3.3 7.2 7.9 7.2 5.6 0 9.8-4.2 9.8-9.6" />
        <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
      </Base>
    );
  }

  // Nivel 5: horizonte de un agujero negro. Nunca se enciende porque el
  // maxeo cambia toda la fila por el infinito, pero completa la progresion.
  return (
    <Base size={size}>
      <circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none" />
      <ellipse cx="12" cy="12" rx="9.2" ry="3.5" transform="rotate(-22 12 12)" />
      <circle cx="12" cy="12" r="6.4" opacity="0.45" />
    </Base>
  );
}
