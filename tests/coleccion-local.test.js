// La coleccion local cambio de nombre de clave: el proyecto nacio con el nombre de otra
// franquicia y ese nombre no debe quedar en el codigo. Estas pruebas fijan las dos mitades
// del trato: el nombre viejo no aparece en ninguna parte, y quien ya tenia su coleccion
// guardada no la pierde en la mudanza.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  CLAVE_COLECCION,
  CLAVE_COLECCION_LEGACY,
  migrarColeccionLocal
} from '../src/utils/coleccionLocal.js';

const RAIZ = path.resolve(import.meta.dirname, '..');
const PROGRESO = '{"nox_basic":{"owned":true,"level":3}}';

function almacen(inicial = {}) {
  const mapa = new Map(Object.entries(inicial));
  return {
    mapa,
    getItem: (clave) => (mapa.has(clave) ? mapa.get(clave) : null),
    setItem: (clave, valor) => mapa.set(clave, String(valor)),
    removeItem: (clave) => mapa.delete(clave)
  };
}

test('la coleccion guardada con el nombre viejo pasa al nombre nuevo', () => {
  const storage = almacen({ [CLAVE_COLECCION_LEGACY]: PROGRESO });
  assert.equal(migrarColeccionLocal(storage), true);
  assert.equal(storage.mapa.get(CLAVE_COLECCION), PROGRESO);
  assert.equal(storage.mapa.has(CLAVE_COLECCION_LEGACY), false, 'el nombre viejo no se queda en el navegador');
});

test('sin nada guardado no escribe ni borra nada', () => {
  const storage = almacen();
  assert.equal(migrarColeccionLocal(storage), false);
  assert.equal(storage.mapa.size, 0);
});

test('si ya hay progreso en la clave nueva, no se pierde nada: se fusionan', () => {
  const storage = almacen({
    [CLAVE_COLECCION]: '{"nox_basic":{"owned":true,"level":2},"_profile":{"nombre":"ana"}}',
    [CLAVE_COLECCION_LEGACY]: '{"nox_basic":{"owned":true,"level":4},"burdee_basic":{"owned":true,"level":1}}'
  });
  assert.equal(migrarColeccionLocal(storage), true);
  const fusionado = JSON.parse(storage.mapa.get(CLAVE_COLECCION));
  assert.equal(fusionado.nox_basic.owned, true);
  assert.equal(fusionado.nox_basic.level, 4, 'gana el nivel mas alto, nunca se baja');
  assert.equal(fusionado.burdee_basic.owned, true, 'lo que solo estaba en la clave vieja se conserva');
  assert.deepEqual(fusionado._profile, { nombre: 'ana' }, 'el perfil no se pierde en la fusion');
  assert.equal(storage.mapa.has(CLAVE_COLECCION_LEGACY), false);
});

test('si la clave nueva esta corrupta, gana la vieja', () => {
  const storage = almacen({
    [CLAVE_COLECCION]: 'no es json',
    [CLAVE_COLECCION_LEGACY]: PROGRESO
  });
  assert.equal(migrarColeccionLocal(storage), true);
  assert.equal(storage.mapa.get(CLAVE_COLECCION), PROGRESO);
  assert.equal(storage.mapa.has(CLAVE_COLECCION_LEGACY), false);
});

test('la migracion es idempotente: la segunda pasada no toca nada', () => {
  const storage = almacen({ [CLAVE_COLECCION_LEGACY]: PROGRESO });
  migrarColeccionLocal(storage);
  const despues = storage.mapa.get(CLAVE_COLECCION);
  assert.equal(migrarColeccionLocal(storage), false);
  assert.equal(storage.mapa.get(CLAVE_COLECCION), despues);
});

test('con el almacenamiento bloqueado no revienta y sigue la app', () => {
  const roto = {
    getItem: () => { throw new Error('bloqueado'); },
    setItem: () => { throw new Error('bloqueado'); },
    removeItem: () => { throw new Error('bloqueado'); }
  };
  assert.doesNotThrow(() => migrarColeccionLocal(roto));
  assert.equal(migrarColeccionLocal(roto), false);
});

test('el nombre viejo solo puede aparecer en el modulo de migracion', () => {
  const conNombreViejo = [];
  const recorrer = (dir) => {
    for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
      const ruta = path.join(dir, entrada.name);
      if (entrada.isDirectory()) { recorrer(ruta); continue; }
      if (!/\.(js|jsx|mjs|cjs)$/.test(entrada.name)) continue;
      const texto = fs.readFileSync(ruta, 'utf8').toLowerCase();
      if (texto.includes(String(CLAVE_COLECCION_LEGACY).toLowerCase())) {
        conNombreViejo.push(path.relative(RAIZ, ruta));
      }
    }
  };
  for (const carpeta of ['src', 'scripts']) recorrer(path.join(RAIZ, carpeta));
  assert.deepEqual(conNombreViejo, ['src/utils/coleccionLocal.js']);
});
