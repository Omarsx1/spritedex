// Datos extraidos de fortnite.gg para la temporada Infinito (4ª generacion).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

import { ordenDeVariantes } from '../src/utils/ordenVariantes.js';

test('Infinito sorts Basic, Infinite and Out of Time in that order', () => {
  assert.deepEqual(ordenDeVariantes(4), ['Basic', 'Infinite', 'Out of Time']);
  assert.deepEqual(ordenDeVariantes(3), ['Basic', 'jeweled', 'cursed', 'Gold']);
});

test('the extracted 4th generation carries its 21 spirits and real art', () => {
  const oficial = JSON.parse(
    readFileSync(new URL('../src/data/official_sprites.json', import.meta.url), 'utf8')
  );
  const gen4 = oficial.filter((s) => s.gen === 4);
  assert.equal(gen4.length, 21);
  assert.ok(gen4.some((s) => s.id === 'nox_basic' && s.name === 'Nox'));
  assert.ok(gen4.some((s) => s.id === 'nox_infinite' && s.theme === 'Infinite'));
  assert.ok(gen4.some((s) => s.id === 'nox_outoftime' && s.theme === 'Out of Time'));

  for (const sprite of gen4) {
    assert.ok(
      existsSync(new URL(`../public/sprites/${sprite.id}.webp`, import.meta.url)),
      `falta el arte de ${sprite.id}`
    );
  }
});
