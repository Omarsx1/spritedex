import { FAMILY_NAMES_MAP as FAMILY_NAMES_ES, THEME_NAMES_ES } from '../src/data/nombresEspiritus.js';
export { FAMILY_NAMES_ES, THEME_NAMES_ES };
// Catálogos de nombres y temas de espíritus compartidos por los sincronizadores.
// Familias de 1ra Generación
export const GEN_1_FAMILIES = new Set([
  'water', 'earth', 'fire', 'air', 'duck', 'ghost', 'dream', 'demon', 'punk', 'king',
  'zeropoint', 'theburntpeanut', 'fishy', 'striker', 'aura', 'boss', 'grim', 'seven',
  'batman', 'pollo', 'vini', 'wick', 'peely', 'llama', 'ironmouse'
]);

// Familias que llegan con la temporada Buscatesoros: forman la 3ª generacion.
export const GEN_3_FAMILIES = new Set([
  'peelybones', 'parrot', 'barreloffish', 'treasurechest', 'treasuremap', 'compass',
  'unbotheredfish', 'starlight', 'squibbly', 'playmakerbrewery', 'rookgecko',
  'coinpile', 'feedjet',
  // Anunciadas en fortnite.gg el 13 de noviembre de 2026.
  'piratecalamari', 'whitetiger', 'daffodilchurn', 'yortmelee'
]);

// Familias que llegan con la temporada Infinito (Chapter 8 Season 1): 4ª generacion.
export const GEN_4_FAMILIES = new Set([
  'nox', 'bookwyrm', 'triage', 'motorhead', 'burdee',
  'forageable', 'knight', 'commando', 'assassin', 'infinity',
  'habanero', 'cheer', 'snowman', 'glitch'
]);

export const PARENT_TO_FAMILY = {
  water: 'water',
  earth: 'earth',
  spitfire: 'fire',
  duck: 'duck',
  ghost: 'ghost',
  sleepy: 'dream',
  punk: 'punk',
  king: 'king',
  zeropoint: 'zeropoint',
  demon: 'demon',
  burntpeanut: 'theburntpeanut',
  air: 'air',
  boss: 'boss',
  seven: 'seven',
  fishy: 'fishy',
  soccer: 'striker',
  drifter: 'aura',
  grim: 'grim',
  overshield: 'overshield',
  improvedslide: 'megaman',
  winnerb: 'xray',
  winnerc: 'onigiri',
  cosmicthunderdoublejump: 'jackrabbit',
  narrowfleamonkey: 'tails',
  reloadovertime: 'shadow',
  bushranger: 'bush',
  killswitch: 'killswitch',
  dwarf: 'adventure',
  klombo: 'klombo',
  jonesy: 'jonesy',
  narrowflea: 'sonic',
  crown: 'crown',
  '8bitblaster': '8bit',
  eightbitblaster: '8bit',
  stormscout: 'stormscout',
  ghostdamage: 'blinky',
  birthday: 'birthday',
  bodyslam: 'crash',
  fillergrunt: 'pollo',
  batman: 'batman',
  winnera: 'pond',
  companystargazer: 'ironmouse',
  cokeparmesan: 'vini',
  pedicureantacid: 'wick',
  llama: 'llama',
  peely: 'peely',
  increaseheals: 'morgana',
  phasedash: 'spookydash',
  healthsiphon: 'vampire',
  increasedmelee: 'deer',
  winnerd: 'dumpsterdive',
  // fortnite.gg los publica con estos codenames; ya existen como honey_* y obsession_* (spritehelp).
  winnere: 'honey',
  cargolying: 'obsession',
  // Familias de la temporada Buscatesoros anunciadas el 13 de noviembre de 2026.
  piratecalamari: 'piratecalamari',
  whitetiger: 'whitetiger',
  daffodilchurn: 'daffodilchurn',
  yortmelee: 'yortmelee',
  // Familias de la temporada Infinito (Chapter 8 Season 1).
  nox: 'nox',
  bookwyrm: 'bookwyrm',
  triage: 'triage',
  motorhead: 'motorhead',
  burdee: 'burdee',
  // fortnite.gg escribe el parent "Burdie" (con i) para el Infinito de esta familia.
  // Sin este mapeo el sync creaba una familia nueva con nombre mal escrito y un
  // duplicado de burdee_infinite cada vez que corria.
  burdie: 'burdee',
  forageable: 'forageable',
  knight: 'knight',
  commando: 'commando',
  assassin: 'assassin',
  infinity: 'infinity',
  habanero: 'habanero',
  cheer: 'cheer',
  snowman: 'snowman',
  glitch: 'glitch',
  // Codename de Batman que fortnite.gg usa en la temporada Infinito.
  fossilmeal: 'batman'
};

export const VARIANT_TO_THEME = {
  base: 'Basic',
  basic: 'Basic',
  gold: 'Gold',
  cheatmaster: 'Cheatmaster',
  'cheat master': 'Cheatmaster',
  'loot hacker': 'Loot Hacker',
  loothacker: 'Loot Hacker',
  hacker: 'Loot Hacker',
  'bounty hunter': 'Bounty Hunter',
  bountyhunter: 'Bounty Hunter',
  reaper: 'Bounty Hunter',
  tricktreat: 'Trick or Treat',
  'trick or treat': 'Trick or Treat',
  trickortreat: 'Trick or Treat',
  candy: 'Candy',
  gummy: 'Candy',
  galaxy: 'Galaxy',
  cube: 'Cube',
  holofoil: 'Holofoil',
  gem: 'Gem',
  quack: 'Quack',
  cursed: 'cursed',
  jeweled: 'jeweled',
  i: 'Infinite',
  infinite: 'Infinite',
  specialevent: 'Out of Time',
  'out of time': 'Out of Time',
  frozen: 'Frozen'
};





export const VARIANT_ORDER = [
  'Basic',
  'Gold',
  'Cheatmaster',
  'Quack',
  'Loot Hacker',
  'Bounty Hunter',
  'Trick or Treat',
  'Candy',
  'Galaxy',
  'Cube',
  'Holofoil',
  'Gem',
  'jeweled',
  'cursed'
];

// La 3ª generación sigue el orden de Fortnite: Dorado al final.
export const VARIANT_ORDER_GEN_3 = ['Basic', 'jeweled', 'cursed', 'Gold'];

// La 4ª generación (Infinito): Básico, Congelado, Infinito y el evento Fuera del Tiempo.
export const VARIANT_ORDER_GEN_4 = ['Basic', 'Frozen', 'Infinite', 'Out of Time'];

export function ordenDeVariantes(familiaId) {
  if (GEN_4_FAMILIES.has(familiaId)) return VARIANT_ORDER_GEN_4;
  return GEN_3_FAMILIES.has(familiaId) ? VARIANT_ORDER_GEN_3 : VARIANT_ORDER;
}

export function normalizeKey(str) {
  return (str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}
