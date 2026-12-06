// Metadatos de las generaciones. Vive aparte de spritesData.js para que sea un
// modulo puro: los tests de Node pueden leerlo sin arrastrar los JSON del catalogo.
export const GENERATIONS = [
  { id: 1, name: '1ª Generación', title: 'Runners', badgeColor: '#3b82f6' },
  { id: 2, name: '2ª Generación', title: 'Override', badgeColor: '#ec4899' },
  // Temporada Buscatesoros: los espiritus que llegan con ella forman la 3ª.
  { id: 3, name: '3ª Generación', title: 'Buscatesoros', badgeColor: '#f59e0b' },
  // Temporada Infinito: la 4ª generacion nace vacia y se llena con sus espiritus.
  { id: 4, name: '4ª Generación', title: 'Infinito', badgeColor: '#8b5cf6' }
];
