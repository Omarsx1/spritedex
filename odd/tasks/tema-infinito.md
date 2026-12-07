# Tema Infinito — nueva temporada (4ª generación)

## Objective
Launch the new Fortnite season interface, "Infinito", as the 4th sprite generation while keeping the Cazatesoros interface untouched on the 3rd generation. Add an epic entry transition: the screen cracks and shatters into a galactic portal. Branch: `feat/tema-infinito`. Delivery: work-unit commits on the feature branch; no push, PR, or deploy.

## Specs

- **S1.** Infinito is the 4th generation. `GENERATIONS` gains `{ id: 4, name: '4ª Generación', title: 'Infinito' }`, `GENERACIONES_VALIDAS` accepts `'4'`, and the generation menus offer it. The 4th-generation grid starts empty until its spirits exist.
- **S2.** The current Cazatesoros season stays intact on generation 3: same theme, same assets, same behaviour. Selecting generation 3 must keep showing `theme-cazatesoros` exactly as today. Selecting generation 4 must never render the parchment, the island scene, or the Halloween forest.
- **S3.** New pure config `src/config/infinito.js` owns the theme contract: class `theme-infinito`, storage key `spritedex_infinito_override`, resolver with the same precedence as the existing seasons (explicit `?infinito=0|1`, then stored override, then on), and launch flag. Production activates it because the season is live; `?infinito=0` stays as the emergency exit.
- **S4.** `index.html` applies `theme-infinito` before the first paint (no flash) and ships a `.infinito-scene` layer before the React root, mirroring the config like the existing seasonal boot does.
- **S5.** With no `gen` in the URL and the Infinito theme active, the app opens on generation 4. A `gen` in the URL always wins.
- **S6.** The theme is a deep-space layer: nebula gradients, star field, violet/cyan glow, glass surfaces for the page, cards, navbar, filters, and mobile bar. Brand structure stays untouched: the SPRITEDEX line remains and generation 4 swaps the FORTNITE line for the supplied Infinito wordmark (S10), with only the seasonal accent colour changing.
- **S7.** The first entry in a browser shows an epic transition once: a bright spark grows at the centre, the screen shatters into shards, and a luminous infinity symbol draws itself across the centre before revealing the interface. It runs only when the Infinito theme is active, never on generation 3, and respects `prefers-reduced-motion`, the app animation setting, and `?infinito-intro=0`. `localStorage` keeps it to once per browser until site data is cleared.
- **S8.** The transition never blocks the app after it ends, leaves no timers or listeners behind, and is `aria-hidden` (decorative only).
- **S9.** Tests pin the new resolver, the generation contract, the boot mirror in `index.html`, and the unchanged Cazatesoros precedence. `npm test`, `npm run lint`, and `npm run build` stay green.
- **S10.** Generation 4 renders the supplied Infinito wordmark instead of the FORTNITE text: `public/Infinito/infinito-es.webp` for Spanish/Portuguese and `public/Infinito/infinito-en.webp` for English. SPRITEDEX stays below it.
- **S11.** The new season catalogue comes from fortnite.gg: 10 families (Nox, Specks, Stitchup, Fixem, Burdie, Durrry, Maddival, Cammo, Dirk, Fin), 21 spirits, variants Basic/Infinite/Out of Time, assigned to generation 4 with real art, thumbnails, Spanish/English catalogues and translated game text.
- **S12.** The "¡N nuevos espíritus!" coachmark uses the Infinito glass palette (violet border, violet VER pill, violet arrow), not the previous gold/navy treatment.
- **S13.** Modals adopt the reference recap-card style: deep-space glass, violet border and glow, rounded 24 px, violet inner panels, and violet primary actions. Cazatesoros modals keep their parchment style.
- **S14.** The Infinito navbar has no background bar: transparent surface, no border, shadow, or blur. The chest counter page, its route, its nav shortcut, the Pirate Token asset, and their tests are removed.
- **S15.** The Infinito detail modal follows the SpriteHelp recap reference more closely: cosmic blue/violet hero, lavender glass inner panels, translucent variant tiles, rounded 26 px shell, and soft bottom fade into the body.
- **S16.** On generation 4 the filter bar sits above the card container and outside it: status pills, search and controls float over the galaxy with no extra aura behind them, while the glass panel below holds only the cards with a 44 px gap. Cazatesoros keeps its filters inside the parchment.
- **S17.** A mastered generation-4 spirit replaces the five stars with a galactic infinity icon (46 px grid, 30 px list, 52 px mobile) surrounded by a static cosmic aura. Colours follow the Infinito Magisterial reference: electric blue on the left loop, violet in the middle, vivid magenta on the right loop. No particles and no animation.
- **S18.** Generation-4 level markers use celestial bodies instead of stars: star (1), shooting star (2), comet (3), spiral galaxy (4) and black hole (5). Each icon uses gradient fills, highlights and a coloured glow so it reads with volume rather than as line art; inactive markers stay faint. Generations 1-3 keep their stars, Sonic rings and gems.
- **S19.** The fixed background is continuous and carries the nebula plus the non-repeating scattered star field generated as `public/estrellas-infinito.svg`. The hero paints no aura or edge of its own, so no divider appears where it ends; the card panel keeps subtle corner auras and the filter strip none.
- **S20.** The mobile filter sheet uses the Infinito glass language: violet gradient surface, violet borders, violet active chips and lavender APPLY button, instead of the grey/teal generic sheet.
- **S21.** On generation 4 the mobile bottom bar shows the galactic infinity icon in the Inicio slot instead of the Cazatesoros skull. Generation 3 keeps the skull.
- **S22.** The temporary development replay control was removed before launch: no sparkle button or manual replay event ships in production. The transition only plays from the session logic in S7.
- **S23.** The transition centrepiece is the infinity itself, not a circular portal: broad, soft pearl-white bands draw with a blue → violet → pink iridescence, a wide blurred aura, pastel blue/violet/pink filaments, a subtle hot core, a central starburst, coloured orbs inside each loop and a star halo. Colours follow the Infinito wordmark rather than the saturated red/magenta key art, and the sequence fully unmounts at the end.
- **S24.** On screens up to 768 px the transition keeps the same silhouette with fewer GPU layers: the extra filaments are hidden, the SVG keeps one drop-shadow instead of three, the aura/orb/stage blurs are reduced, the star halo stops spinning, and the shards drop their filters. The GSAP timeline also skips the hidden strand tweens.
- **S25.** The internal pages follow the Infinito language: Amigos (violet tabs, radar panel, inputs and send button), Ajustes (violet glass blocks, lavender titles, violet primary rows) and Compartir (violet control groups, segmented buttons, dropdowns, preview frame and actions, with the gold house palette overridden).
- **S26.** The desktop and mobile search bars use the exact Flow `border-beam` package (`size="line"`, `colorVariant="colorful"`, `duration=3.1`, `theme="dark"`) inside a violet translucent capsule (not black): 42/50 px, backdrop blur, subtle violet inner edge, and the package's bottom-only travelling glow, breathe and spike animation.
- **S27.** A maxed generation-4 card is visually distinct: `is-infinito-mastered` replaces the gold classic finish with cosmic violet glass, scattered star dots, a cyan → violet → pink aurora border, an outer violet glow, a violet MAX badge and the galactic infinity icon. The list row receives the same treatment. Generations 1-3 keep their existing maxed finishes.
- **S28.** The app no longer plays sounds: the audio manager, its synthesizer, the two MP3 assets and every `sounds.*` call were removed. Toggles, levels, filters, backups and install actions are silent.
- **S29.** The admin CMS counts generation 4: Usuarios & Cuentas defaults to the 4th generation, reads `?gen=4` and session state, and offers a 4ª Gen scope with its own 21-spirit pool, KPIs and progress. Catálogo de Espíritus exposes a 4ª Gen filter with dynamic counts for every generation and the full catalogue.

## Tasks

| ID | Specs | Route | Status | Commit |
|----|-------|-------|--------|--------|
| T1 | S1, S3, S9 | inline | done | 5df6029 |
| T2 | S2, S5, S9 | inline | done | 5df6029 |
| T3 | S4, S6, S9 | inline | done | 5df6029 |
| T4 | S7, S8, S9 | inline | done | 5df6029 |
| T5 | S10, S9 | inline | done | 5df6029 |
| T6 | S11, S9 | inline | done | 61d1ec0 |
| T7 | S12, S9 | inline | done | 5df6029 |
| T8 | S13, S9 | inline | done | 5df6029 |
| T9 | S14, S9 | inline | done | 8ebd758 |
| T10 | S15, S9 | inline | done | 8ebd758 |
| T11 | S16, S9 | inline | done | 3107550 |
| T12 | S17, S9 | inline | done | 9d29359 |
| T13 | S18, S9 | inline | done | 061281f |
| T14 | S19, S9 | inline | done | a267e94 |
| T15 | S20-S22, S9 | inline | done | d09de62 |
| T16 | S23, S9 | inline | done | — |
| T17 | S24, S9 | inline | done | — |
| T18 | S7, S9 | inline | done | — |
| T19 | S25, S9 | inline | done | — |
| T20 | S26, S9 | inline | done | — |
| T21 | S27, S9 | inline | done | — |
| T22 | S28, S9 | inline | done | — |
| T23 | S29, S9 | inline | done | — |

## Log

- **L1 (user, verbatim):** "Hola, bueno es una nueva temporada en fortnite por lo que vamos a dejar intacta la interfaz de esta temporada para que cuando quieran los usuarios ver esa temporada cazatesoros las vean con su estilo de esa temporada, y ahora vamos a crear la interfaz de la nueva temporada que ahora se llama Infinito, y quiero crear una transición epica para todos los usuarios que entren vean como que se quiebra la pantalla o van por un portal galactico."
- **L2 (decision, 2026-12-06):** Scope confirmed with the user: Infinito is a new 4th generation with its own theme and menu entry. Cazatesoros stays untouched on generation 3. The 4th-generation grid starts empty until its spirits exist.
- **L3 (user, verbatim):** "ahora en esta ruta tienes el logo para colocar arriba en lugar de Fortnite colocamos /Users/omarsalazar/Documents/Astro.nosync/spritedex/public/Infinito pero hay 2 versiones una para español y la otra para ingles"
- **L4 (user, verbatim):** "ya puedes usar el script para extraer los espiritus nuevos"
- **L5 (user, verbatim):** "[Image 1] corrige el estilo para que esté a corde a la nueva interfaz" (aviso de "¡21 Nuevos espíritus!").
- **L6 (user, verbatim):** "[Image 1] ahora las modales deben tener este estilo" (tarjetas de resumen de SpriteHelp: cristal oscuro con degradado violeta, esquinas redondeadas y brillo).
- **L7 (extraction):** `npm run sync-sprites` found season code 44, Chapter 8 Season 1 ("Fortnite Infinite" / Infinito), with 21 cards in 10 families. `PARENT_TO_FAMILY`, `GEN_4_FAMILIES`, variant maps and generation sorting were extended first; the sync wrote 21 generation-4 entries, downloaded their WebP art, and `build_locale_catalog`, `generate_fortnite_index` and `thumbs` completed the catalog. A duplicate `fossilmeal` family (Batman) was folded back into `batman` before the final sync.
- **L8 (verification, 2026-12-06):** `npm test` 373/373 pass; `npm run lint` only pre-existing warnings; `npm run build` succeeds with 1110 prerendered pages. Headless Chrome at 1440×1000 and 390×844: generation 4 shows 21 cards, ES logo (`/Infinito/infinito-es.webp`) and EN logo (`/Infinito/infinito-en.webp`), the coachmark is violet, the detail modal uses the new glass shell, generation 3 still shows 59 cards with `theme-cazatesoros` and the gold logo, no console errors and no horizontal overflow.
- **L9 (user, verbatim):** "[Image 1] elimina esa barra de fondo que tiene el nabvar no me gusta y elimina la página de los cofres y token pirata y el ícono de cofre del navbar"
- **L9 (resolution):** The Infinito navbar is transparent (no background, border, shadow, or backdrop). The chest counter route, `CofresPage`, team/shared-cofre UI, cloud and manual cofre helpers, `cofres.css`, the Pirate Token assets, the nav shortcuts, the SEO route and the four cofre test files were removed. Old `/cofres` links fall back to the catalogue.
- **L10 (user, verbatim):** "[Image 1] [Image 2] dale un pocos más el estilo de la imagen 2"
- **L10 (resolution):** The Infinito detail modal now uses a cosmic blue/violet hero for every rarity, a lighter lavender glass shell with a blue top sheen, rounded 26 px corners, translucent variant tiles over the rarity colour, a soft bottom fade into the body, and lavender progress styling.
- **L12 (user, verbatim):** "[Image 1] ok ahora los filtros los colocamos encima del contenedor de las cards, tiene que estar fuera del contenedor."
- **L12 (resolution):** Generation 4 renders the filter bar in a `.filtros-fuera` wrapper before `<main class="main-content">`; the glass panel starts below it. Generations 1-3 keep the filter bar inside their own surface. Desktop 1440 px: filters bottom 856.6, panel top 874.6, no overlap; mobile 390 px has no overflow.
- **L14 (user, verbatim):** "regresa el tamaño al que estaba, pero el polvo galactico que no sea animado"
- **L14 (resolution):** The infinity icon returns to its original sizes (34 px grid, 24 px list, 40 px mobile). The surrounding star dust stays visible but static; the pulse animation and its keyframes were removed.
- **L15 (user, verbatim):** "[Image 1] mejor quita esos puntos y colocale un aura"
- **L15 (resolution):** The dust particles were removed and replaced by a static radial aura with a faint halo ring. The user then asked to grow the icon a little more, so it now renders at 46 px grid, 30 px list and 52 px mobile.
- **L16 (verification, 2026-12-06):** Headless Chrome shows zero dust nodes and the aura gradients active; the mastered Nox card renders the infinity with aura at the new sizes. `npm test` stays green and `npm run build` succeeds.
- **L17 (user, verbatim):** "[Image 1] de esos colores puede ser el infito ?"
- **L17 (resolution):** The infinity stroke now uses the reference palette (blue → violet → magenta), with blue and pink outer glow and a matching aura. Verified at 2x: left loop reads electric blue, right loop vivid magenta, no console errors.
- **L18 (user, verbatim):** "ok en lugar de estrellas para marcar el nivel, puedes colocar astros? cometas estrellas fugaces, galaxias algo así"
- **L18 (resolution):** `AstroNivel` renders five celestial markers for generation 4: star, shooting star, comet, spiral galaxy and black hole. The three star rows (grid, list, mobile spotlight) use them; active ones take the cosmic palette and inactive ones stay faint. Maxed cards still swap the whole row for the infinity icon.
- **L19 (verification, 2026-12-06):** Headless Chrome at 2x shows 20 astro markers across mastered/partial cards, the expected active colours, no stray gold stars in generation 4, and no console errors. `npm test` and `npm run build` pass.
- **L20 (user, verbatim):** "pero que se vean más realistas"
- **L20 (resolution):** The five astros were rebuilt with radial/linear gradients, bright cores, shaded tails and accretion glow. Active markers keep their per-level glow; inactive markers fade to 24% opacity. Verified at 2x on partial cards: star, shooting star, comet, spiral galaxy and black hole all read with volume.
- **L21 (user, verbatim):** "al fondo de la web colocale estos estilos de [Image 1] así como auras de colores" + "pero no en toda la web, sino por partes"
- **L21 (resolution):** The global diagonal streaks were removed. Auras now live in the hero (key-art strokes), the filter strip and the card panel; the fixed scene keeps a dark nebula. The tiled star gradients produced visible diagonal sequences, so they were replaced by a single 110-star scatter (`public/estrellas-infinito.svg`) with `background-size: cover` and no repeat.
- **L22 (verification, 2026-12-06):** Headless Chrome shows six background layers and no tiled star pattern; stars read as a random sky. Auras are confined to hero, filter strip and panel. `npm test` and `npm run build` pass.
- **L23 (user, verbatim):** "[Image 1] el aura no se que hiciste pero no se ve bien en el fondo de la web, corrige"
- **L23 (resolution):** The hard-edged diagonal bands and the horizontal cut at the hero boundary were replaced by soft radial auras with a vertical mask that fades at 0-14% and 62-100%. The hero no longer paints a visible rectangle; its colours dissolve into the page background. Verified in headless Chrome: computed mask active, no seam, no console errors.
- **L13 (verification, 2026-12-06):** `npm test` 358/358 pass and `npm run build` succeeds; headless Chrome confirms `fuera: true`, `dentro: false`, no overlap on generation 4, and generation 3 keeps `fuera: false`, `dentro: true`.
- **L11 (verification, 2026-12-06):** After the cleanup and modal refinement, `npm test` 358/358 pass (15 cofre tests removed with their feature), `npm run lint` reports only pre-existing warnings, and `npm run build` succeeds with 1110 pages and 1117 sitemap URLs (no `/cofres`). Headless Chrome: navbar computed background transparent, zero cofre links/icons, the `/cofres` URL renders the catalogue without chest UI, and the detail modal reports the cosmic hero, lavender panels, and 26 px shell with no console errors.

