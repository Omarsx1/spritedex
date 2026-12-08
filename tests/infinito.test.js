// Infinito es la temporada nueva (4ª generacion). Estos contratos rompen en
// silencio: produccion encendida con salida de emergencia, overrides locales,
// y la generacion 4 ofrecida por los menus y la URL.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

import {
  resolveInfinitoState,
  INFINITO_CLASS,
  INFINITO_STORAGE_KEY,
  INFINITO_INTRO_KEY
} from '../src/config/infinito.js';
import { GENERATIONS } from '../src/data/generaciones.js';
import { GENERACIONES_VALIDAS } from '../src/utils/vistaUrl.js';

test('production activates the launched season and keeps the escape hatch', () => {
  assert.equal(resolveInfinitoState({ isDev: false }), true);
  assert.equal(resolveInfinitoState({ isDev: false, search: '?infinito=1' }), true);
  assert.equal(resolveInfinitoState({ isDev: false, search: '?infinito=0' }), false);
  assert.equal(resolveInfinitoState({ isDev: false, search: '?infinito=false' }), false);
  assert.equal(resolveInfinitoState({ isDev: false, storedOverride: 'false' }), false);
});

test('development honours the query flag before the stored override', () => {
  assert.equal(resolveInfinitoState({ isDev: true, search: '?infinito=0', storedOverride: 'true' }), false);
  assert.equal(resolveInfinitoState({ isDev: true, search: '?infinito=1', storedOverride: 'false' }), true);
  assert.equal(resolveInfinitoState({ isDev: true, storedOverride: 'false' }), false);
  assert.equal(resolveInfinitoState({ isDev: true }), true);
});

test('the theme contract exposes stable class and storage identifiers', () => {
  assert.equal(INFINITO_CLASS, 'theme-infinito');
  assert.equal(INFINITO_STORAGE_KEY, 'spritedex_infinito_override');
  assert.equal(INFINITO_INTRO_KEY, 'spritedex_infinito_intro');
});

test('the 4th generation is Infinito and the view accepts it', () => {
  const gen4 = GENERATIONS.find((gen) => gen.id === 4);
  assert.ok(gen4, 'GENERATIONS debe incluir la 4ª generacion');
  assert.equal(gen4.title, 'Infinito');
  assert.equal(gen4.name, '4ª Generación');
  assert.ok(GENERACIONES_VALIDAS.includes('4'));
});

test('the hero uses the Spanish and English Infinito wordmarks on generation 4', () => {
  assert.ok(existsSync(new URL('../public/Infinito/infinito-es.webp', import.meta.url)));
  assert.ok(existsSync(new URL('../public/Infinito/infinito-en.webp', import.meta.url)));

  const header = readFileSync(new URL('../src/components/Header.jsx', import.meta.url), 'utf8');
  assert.match(header, /genActual === 4/);
  assert.match(header, /\/Infinito\/infinito-en\.webp/);
  assert.match(header, /\/Infinito\/infinito-es\.webp/);
});

test('the share template paints the Infinito art and wordmark', () => {
  assert.ok(existsSync(new URL('../public/Infinito/share_bg.webp', import.meta.url)));

  const exporter = readFileSync(new URL('../src/utils/canvasExporter.js', import.meta.url), 'utf8');
  assert.match(exporter, /\/Infinito\/share_bg\.webp/, 'el fondo de la lona');
  assert.match(exporter, /\/Infinito\/infinito-en\.webp/, 'el wordmark ingles');
  assert.match(exporter, /\/Infinito\/infinito-es\.webp/, 'el wordmark español');
});
