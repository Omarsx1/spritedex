// Clave canonica del progreso local y su migracion.
//
// Vive en su propio modulo por dos razones:
// 1. El nombre de la clave es contrato: App la lee y la escribe en tres sitios y las
//    herramientas de desarrollo la siembran. Un literal repetido se desincroniza en silencio
//    y la coleccion "desaparece" (se lee una clave vacia y la otra se queda huerfana).
// 2. El proyecto nacio con otro nombre, con una marca de otra franquicia dentro. Ese nombre
//    no debe quedar en ninguna parte, pero borrarlo sin migrar vaciaria la coleccion de todo
//    el que ya la tenia guardada.
import { safeStorage } from './safeStorage.js';
import { mergeCollections } from './mergeCollections.js';

export const CLAVE_COLECCION = 'spritedex_collection_v1';

// Nombre anterior del proyecto. Se lee UNA vez para no perder lo guardado y se borra en
// cuanto se copia; nunca se vuelve a escribir. Es el unico sitio donde puede aparecer.
export const CLAVE_COLECCION_LEGACY = 'fortnite_sprites_pokedex_v3';

function parsear(texto) {
  try {
    const valor = JSON.parse(texto);
    return valor && typeof valor === 'object' ? valor : null;
  } catch {
    return null;
  }
}

/**
 * Pasa la coleccion del nombre viejo al nuevo y borra la clave vieja del navegador.
 *
 * Reglas:
 * - Sin la clave vieja no hace nada (el caso de todo el que llega despues del cambio).
 * - Si solo esta la vieja, se copia tal cual: es la mudanza normal.
 * - Si estan las dos, se FUSIONAN con la regla de siempre (nunca se pierde un espiritu
 *   atrapado). Puede pasar cuando una pestaña quedo abierta durante el despliegue y siguio
 *   escribiendo con el nombre viejo; tirar lo suyo seria borrarle marcas al usuario.
 * - Si la nueva esta corrupta y la vieja no, gana la vieja: es la unica copia usable.
 * - Con el almacenamiento bloqueado (Brave, iframe, incognito de Safari) no revienta.
 *
 * @param {{ getItem: Function, setItem: Function, removeItem: Function }} storage
 * @returns {boolean} true si escribio en la clave nueva.
 */
export function migrarColeccionLocal(storage = safeStorage) {
  try {
    const crudoViejo = storage.getItem(CLAVE_COLECCION_LEGACY);
    if (!crudoViejo) return false;
    const crudoNuevo = storage.getItem(CLAVE_COLECCION);

    if (!crudoNuevo) {
      storage.setItem(CLAVE_COLECCION, crudoViejo);
      storage.removeItem(CLAVE_COLECCION_LEGACY);
      return true;
    }

    const estadoNuevo = parsear(crudoNuevo);
    const estadoViejo = parsear(crudoViejo);

    if (!estadoNuevo && estadoViejo) {
      storage.setItem(CLAVE_COLECCION, crudoViejo);
      storage.removeItem(CLAVE_COLECCION_LEGACY);
      return true;
    }

    if (estadoNuevo && estadoViejo) {
      // El perfil no es un espiritu y mergeCollections lo descarta; si venia en la clave
      // nueva se conserva, para no perder metadatos en la fusion.
      const fusionado = mergeCollections(estadoNuevo, estadoViejo);
      if (estadoNuevo._profile) fusionado._profile = estadoNuevo._profile;
      storage.setItem(CLAVE_COLECCION, JSON.stringify(fusionado));
      storage.removeItem(CLAVE_COLECCION_LEGACY);
      return true;
    }

    // La nueva es la unica copia usable (o ninguna de las dos lo es): la vieja no aporta.
    storage.removeItem(CLAVE_COLECCION_LEGACY);
    return false;
  } catch {
    return false;
  }
}
