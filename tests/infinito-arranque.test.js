// El arranque de Infinito vive en index.html para pintar el tema antes del
// primer fotograma. Estas pruebas impiden que el HTML y el contrato de
// src/config/infinito.js se separen en silencio.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles/infinito.css', import.meta.url), 'utf8');
const arranque = html.match(/<script>([\s\S]*?)<\/script>/g)?.find((s) => s.includes('theme-infinito'));

test('index.html enciende el tema antes del primer pintado', () => {
  assert.ok(arranque, 'falta el arranque de theme-infinito en index.html');
  assert.ok(
    html.indexOf(arranque) < html.indexOf('<div id="root">'),
    'el arranque de Infinito tiene que ir antes del root'
  );
});

test('el arranque usa el contrato de infinito.js', () => {
  assert.match(arranque, /spritedex_infinito_override/);
  assert.match(arranque, /params\.get\('infinito'\)/);
  assert.match(arranque, /genPedida !== '4'/);
});

test('la escena de Infinito viaja en el armazon, antes del root', () => {
  const escenas = [...html.matchAll(/class="infinito-scene"/g)];
  assert.equal(escenas.length, 1, 'debe haber una sola capa de escena Infinito');
  assert.ok(
    html.indexOf('class="infinito-scene"') < html.indexOf('<div id="root">'),
    'la escena tiene que existir antes del root'
  );
});

test('sin la clase del tema la escena se queda oculta', () => {
  const regla = css.match(/\.infinito-scene \{([^}]*)\}/);
  assert.ok(regla, 'falta la regla base de .infinito-scene');
  assert.match(regla[1], /opacity:\s*0/);
});
