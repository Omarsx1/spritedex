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
      const portal = root.querySelector('.infinito-intro__portal');
      const flash = root.querySelector('.infinito-intro__flash');
      const ancho = window.innerWidth || 1200;
      const alto = window.innerHeight || 800;

      gsap.set(esquirlas, { autoAlpha: 0 });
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
          portal,
          { autoAlpha: 0, scale: 0.2, rotate: -28 },
          { autoAlpha: 1, scale: 1.08, rotate: 0, duration: 1.1, ease: 'power3.out' },
          0.82
        )
        .fromTo(
          flash,
          { opacity: 0 },
          { opacity: 0.95, duration: 0.1, yoyo: true, repeat: 1, ease: 'power2.inOut' },
          0.76
        )
        .to(portal, { scale: 1.24, duration: 0.75, ease: 'power2.in' }, 2.0)
        .to(root, { autoAlpha: 0, duration: 0.55, ease: 'power2.inOut' }, 2.36);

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
      <div className="infinito-intro__portal">
        <span className="infinito-intro__stars" />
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
