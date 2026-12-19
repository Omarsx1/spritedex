// Datos extraidos de fortnite.gg para la temporada Infinito (4ª generacion).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

import { ordenDeVariantes } from '../src/utils/ordenVariantes.js';

test('Infinito sorts Basic, Frozen, Infinite and Out of Time in that order', () => {
  assert.deepEqual(ordenDeVariantes(4), ['Basic', 'Frozen', 'Infinite', 'Out of Time']);
  assert.deepEqual(ordenDeVariantes(3), ['Basic', 'jeweled', 'cursed', 'Gold']);
});

test('the extracted 4th generation carries its 43 spirits and real art', () => {
  const oficial = JSON.parse(
    readFileSync(new URL('../src/data/official_sprites.json', import.meta.url), 'utf8')
  );
  const gen4 = oficial.filter((s) => s.gen === 4);
  assert.equal(gen4.length, 43);
  assert.ok(gen4.some((s) => s.id === 'nox_basic' && s.name === 'Nox'));
  assert.ok(gen4.some((s) => s.id === 'nox_infinite' && s.theme === 'Infinite'));
  assert.ok(gen4.some((s) => s.id === 'nox_outoftime' && s.theme === 'Out of Time'));
  assert.ok(gen4.some((s) => s.id === 'nox_frozen' && s.theme === 'Frozen' && s.name === 'Nox Congelado'));
  assert.ok(gen4.some((s) => s.id === 'habanero_basic' && s.name === 'Pepp'));
  assert.ok(gen4.some((s) => s.id === 'cheer_infinite' && s.name === 'Chiri Infinito'));
  assert.ok(gen4.some((s) => s.id === 'snowman_basic' && s.name === 'Snowbud'));
  assert.ok(gen4.some((s) => s.id === 'glitch_basic' && s.name === 'Glitch'));

  for (const sprite of gen4) {
    assert.ok(
      existsSync(new URL(`../public/sprites/${sprite.id}.webp`, import.meta.url)),
      `falta el arte de ${sprite.id}`
    );
  }
});
