import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';

import { INFINITO_CLASS, INFINITO_INTRO_KEY } from '../config/infinito';
import { leerAnimaciones } from '../utils/animaciones';

// La grieta se dibuja en un viewBox 0..100 estirado a pantalla completa.
const GRIETAS = [
  'M50 50 L44 32 L47 18 L41 4',
  'M50 50 L62 38 L70 26 L84 18',
  'M50 50 L68 56 L82 52 L98 60',
  'M50 50 L58 68 L54 82 L64 98',
  'M50 50 L36 62 L22 58 L4 66',
  'M50 50 L32 42 L18 44 L2 34',
  'M50 50 L52 34 L64 10',
  'M50 50 L46 66 L28 84 L18 98'
];

// Esquirlas: ocho triangulos que cubren la pantalla y salen despedidos.
const ESQUIRLAS = [0, 1, 2, 3, 4, 5, 6, 7];

// Trazo del infinito que se dibuja en el centro de la transicion.
const INFINITO_PATH = 'M15.5 6C9.7 6 5 9.8 5 15s4.7 9 10.5 9c4.6 0 8.8-2.9 13.5-9 4.7-6.1 8.9-9 13.5-9C48.3 6 53 9.8 53 15s-4.7 9-10.5 9c-4.6 0-8.8-2.9-13.5-9C24.3 8.9 20.1 6 15.5 6Z';

function puedeReproducirIntro() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (!document.documentElement.classList.contains(INFINITO_CLASS)) return false;
  if (!leerAnimaciones()) return false;
  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  } catch {
    return false;
  }
  return true;
}

function introHabilitada() {
  if (!puedeReproducirIntro()) return false;

  const params = new URLSearchParams(window.location.search || '');
  if (params.get('infinito-intro') === '0') return false;

  // Una sola vez por sesion: recargar no repite la cinematica.
  try {
    if (sessionStorage.getItem(INFINITO_INTRO_KEY) === '1') return false;
    sessionStorage.setItem(INFINITO_INTRO_KEY, '1');
  } catch {
    // Storage bloqueado: se permite una vez por montaje.
  }
  return true;
}

/**
 * Entrada epica de Infinito: la pantalla se quiebra, las esquirlas salen
 * volando y detras se abre un portal galactico. Decorativa y efimera: no
 * captura foco, no deja listeners y se desmonta al terminar.
 */
export function InfinitoIntro() {
  const [visible, setVisible] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (introHabilitada()) setVisible(true);
  }, []);

  // Boton de pruebas del navbar: relanza la cinematica aunque ya se haya visto.
  useEffect(() => {
    const alPedirIntro = () => {
      if (puedeReproducirIntro()) setVisible(true);
    };
    window.addEventListener('spritedex:play-infinito-intro', alPedirIntro);
    return () => window.removeEventListener('spritedex:play-infinito-intro', alPedirIntro);
  }, []);

  useEffect(() => {
    if (!visible || !rootRef.current) return undefined;

    const root = rootRef.current;
    const ctx = gsap.context(() => {
      const grietas = root.querySelectorAll('.infinito-intro__crack');
      grietas.forEach((trazo) => {
        const largo = typeof trazo.getTotalLength === 'function' ? trazo.getTotalLength() : 160;
        trazo.style.strokeDasharray = String(largo);
        trazo.style.strokeDashoffset = String(largo);
      });

      const esquirlas = root.querySelectorAll('.infinito-intro__shard');
      const infinito = root.querySelector('.infinito-intro__infinity-stage');
      const trazos = [...root.querySelectorAll('.infinito-intro__infinity-trazo')]
        .filter((trazo) => getComputedStyle(trazo).display !== 'none');
      const trazoCaliente = root.querySelector('.infinito-intro__infinity-hot');
      const estallido = root.querySelector('.infinito-intro__infinity-burst');
      const flash = root.querySelector('.infinito-intro__flash');
      const ancho = window.innerWidth || 1200;
      const alto = window.innerHeight || 800;

      trazos.forEach((trazo) => {
        const largo = typeof trazo.getTotalLength === 'function' ? trazo.getTotalLength() : 220;
        trazo.style.strokeDasharray = String(largo);
        trazo.style.strokeDashoffset = String(largo);
      });
      if (trazoCaliente) {
        const largo = typeof trazoCaliente.getTotalLength === 'function' ? trazoCaliente.getTotalLength() : 220;
        trazoCaliente.style.strokeDasharray = String(largo);
        trazoCaliente.style.strokeDashoffset = String(largo);
      }

      gsap.set(esquirlas, { autoAlpha: 0 });
      gsap.set(infinito, { autoAlpha: 0 });
      gsap.set(estallido, { autoAlpha: 0, scale: 0.3 });
      gsap.set(root, { autoAlpha: 0 });

      const lineaLuz = gsap.timeline({
        onComplete: () => setVisible(false)
      });

      lineaLuz
        .to(root, { autoAlpha: 1, duration: 0.12, ease: 'none' }, 0)
        .to(grietas, { strokeDashoffset: 0, duration: 0.5, stagger: 0.035, ease: 'power2.out' }, 0.05)
        // El golpe: la pantalla entera vibra cuando la grieta llega al borde.
        .to(root, { x: 7, y: -6, duration: 0.055, repeat: 5, yoyo: true, ease: 'none' }, 0.62)
        .set(root, { x: 0, y: 0 })
        .set(esquirlas, { autoAlpha: 1 }, 0.8)
        .to(
          esquirlas,
          {
            x: (i) => Math.cos((i / ESQUIRLAS.length) * Math.PI * 2) * ancho * 0.72,
            y: (i) => Math.sin((i / ESQUIRLAS.length) * Math.PI * 2) * alto * 0.72,
            rotation: (i) => (i % 2 === 0 ? 1 : -1) * (18 + i * 5),
            scale: 1.18,
            duration: 0.98,
            stagger: 0.012,
            ease: 'power3.in'
          },
          0.8
        )
        .to(
          esquirlas,
          { autoAlpha: 0, duration: 0.5, stagger: 0.008, ease: 'power2.in' },
          0.88
        )
        .fromTo(
          infinito,
          { autoAlpha: 0, scale: 0.5, rotate: -18 },
          { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.95, ease: 'power3.out' },
          0.82
        )
        .to(
          [...trazos, trazoCaliente].filter(Boolean),
          { strokeDashoffset: 0, duration: 1.25, stagger: 0.1, ease: 'power2.inOut' },
          0.92
        )
        .fromTo(
          estallido,
          { autoAlpha: 0, scale: 0.3 },
          { autoAlpha: 1, scale: 1, duration: 0.8, ease: 'power2.out' },
          1.05
        )
        .fromTo(
          flash,
          { opacity: 0 },
          { opacity: 0.95, duration: 0.1, yoyo: true, repeat: 1, ease: 'power2.inOut' },
          0.76
        )
        .to(infinito, { scale: 1.12, duration: 0.75, ease: 'power2.in' }, 2.15)
        .to(root, { autoAlpha: 0, duration: 0.55, ease: 'power2.inOut' }, 2.5);

      return lineaLuz;
    }, root);

    return () => ctx.revert();
  }, [visible]);

  if (!visible || typeof document === 'undefined') return null;

  return createPortal(
    <div className="infinito-intro" ref={rootRef} aria-hidden="true" role="presentation">
      {ESQUIRLAS.map((i) => (
        <span className="infinito-intro__shard" key={`esquirla-${i}`} />
      ))}
      <div className="infinito-intro__infinity">
        <div className="infinito-intro__infinity-stage">
          <span className="infinito-intro__infinity-stars" aria-hidden="true" />
          <svg
            className="infinito-intro__infinity-svg"
            viewBox="0 0 58 30"
            aria-hidden="true"
            focusable="false"
          >
            <defs>
              <linearGradient id="infinito-intro-grad" x1="0" y1="0" x2="58" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#93c5fd" />
                <stop offset="0.28" stopColor="#c4b5fd" />
                <stop offset="0.5" stopColor="#ffffff" />
                <stop offset="0.72" stopColor="#fbcfe8" />
                <stop offset="1" stopColor="#a5f3fc" />
              </linearGradient>
              <filter id="infinito-intro-glow" x="-40%" y="-60%" width="180%" height="220%">
                <feGaussianBlur stdDeviation="1.4" />
              </filter>
            </defs>
            <path className="infinito-intro__infinity-glow" d={INFINITO_PATH} />
            <path
              className="infinito-intro__infinity-trazo infinito-intro__infinity-strand infinito-intro__infinity-strand--red"
              d={INFINITO_PATH}
              transform="translate(0 1.15)"
            />
            <path
              className="infinito-intro__infinity-trazo infinito-intro__infinity-strand infinito-intro__infinity-strand--pink"
              d={INFINITO_PATH}
              transform="translate(0 0.6)"
            />
            <path
              className="infinito-intro__infinity-trazo infinito-intro__infinity-strand infinito-intro__infinity-strand--blue"
              d={INFINITO_PATH}
              transform="translate(0 -0.6)"
            />
            <path
              className="infinito-intro__infinity-trazo infinito-intro__infinity-strand infinito-intro__infinity-strand--red"
              d={INFINITO_PATH}
              transform="translate(0 -1.15)"
            />
            <path className="infinito-intro__infinity-trazo" d={INFINITO_PATH} />
            <path className="infinito-intro__infinity-hot" d={INFINITO_PATH} />
          </svg>
          <span className="infinito-intro__infinity-orb infinito-intro__infinity-orb--left" aria-hidden="true" />
          <span className="infinito-intro__infinity-orb infinito-intro__infinity-orb--right" aria-hidden="true" />
          <span className="infinito-intro__infinity-burst" aria-hidden="true" />
        </div>
      </div>
      <svg
        className="infinito-intro__cracks"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        focusable="false"
      >
        {GRIETAS.map((d, i) => (
          <path
            key={`grieta-${i}`}
            className={
              'infinito-intro__crack' + (i % 3 === 0 ? ' infinito-intro__crack--hot' : '')
            }
            d={d}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      <span className="infinito-intro__flash" />
    </div>,
    document.body
  );
}
