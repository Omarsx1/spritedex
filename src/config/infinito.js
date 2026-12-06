/**
 * Infinito (4ª generación) — tema de la temporada nueva.
 *
 * Contrato gemelo al de Cazatesoros: una clase en <html> y en <body> decide el
 * tema visual, y un resolvedor puro decide si toca encenderlo. La temporada ya
 * esta lanzada, asi que produccion la enciende por defecto y `?infinito=0`
 * queda como salida de emergencia.
 *
 * Precedencia entre temporadas: Infinito manda sobre Cazatesoros y sobre
 * Fortnitemares. Cada tema viste una generacion distinta, asi que nunca deben
 * convivir dos clases a la vez (ver resolveSeasonalTheme en cazatesoros.js).
 */

export const INFINITO_LAUNCHED = true;

export const INFINITO_CLASS = 'theme-infinito';
export const INFINITO_STORAGE_KEY = 'spritedex_infinito_override';
// Marca de sesion: la intro epica se ve una vez por pestaña/sesion, no en cada
// navegacion interna ni al volver de un enlace compartido.
export const INFINITO_INTRO_KEY = 'spritedex_infinito_intro';

/**
 * Pure resolver: no globals, so it can be unit tested directly.
 *
 * Orden: flag explicita, luego el override guardado, luego encendido.
 */
export function resolveInfinitoState({ isDev = false, search = '', storedOverride = null } = {}) {
  if (!isDev && !INFINITO_LAUNCHED) return false;

  const flag = new URLSearchParams(search || '').get('infinito');
  if (flag === '0' || flag === 'false') return false;
  if (flag === '1' || flag === 'true') return true;
  if (storedOverride === 'true') return true;
  if (storedOverride === 'false') return false;
  return true;
}

/**
 * Whether the theme class is on <html> right now.
 */
export function isInfinitoActive() {
  if (typeof document === 'undefined') return false;
  return document.documentElement.classList.contains(INFINITO_CLASS);
}

/**
 * Applies or removes the theme class on <html> and <body>.
 */
export function applyInfinitoTheme(active) {
  if (typeof document === 'undefined') return;

  const html = document.documentElement;
  const body = document.body;

  if (active) {
    html.classList.add(INFINITO_CLASS);
    body?.classList.add(INFINITO_CLASS);
  } else {
    html.classList.remove(INFINITO_CLASS);
    body?.classList.remove(INFINITO_CLASS);
  }
}

/**
 * Reproduce la transicion a mano. Es la puerta que usa el boton de pruebas del
 * navbar; ignora la marca de sesion pero la intro sigue respetando el movimiento
 * reducido y el ajuste de animaciones.
 */
export function playInfinitoIntro() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('spritedex:play-infinito-intro'));
}
