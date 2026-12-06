import React, { useState, useRef, useMemo, useCallback, useEffect, memo } from 'react';
import { fireConfetti } from '../utils/confetti';
import { ChevronsLeft } from 'lucide-react';
import { GemaNivel } from './icons/GemaNivel';
import { InfinitoMax } from './icons/InfinitoMax';
import { AstroNivel } from './icons/AstroNivel';
import { cofreMaxDe } from '../utils/cofreMax';
import { Lock } from 'lucide-react';
import { getSpriteCardStyle, getRarityInfo, pickName, tinteInterior, tinteDeTemporada } from '../data/spritesData';
import { prioridadVariante } from '../utils/ordenVariantes';
import { t } from '../i18n';
import { sounds } from '../utils/audio';
import { rutaBasicoFamilia, rutaFallbackEspiritu } from '../utils/spriteAssets';
import { SonicRing } from './SonicRing';
import spriteMobileScale from '../data/sprite_mobile_scale.json';
import { safeStorage } from '../utils/safeStorage';
import { trackEvent } from '../utils/telemetry';


// Dimensiones fijas coleccionables exactas
const W_ACTIVE = 205;
const CARD_HEIGHT = 284;
const W_INACTIVE = 56;
const GAP = 8;
// Filas que se montan de entrada. Montar las 21 familias de golpe (101 tarjetas) era
// el atasco al abrir la app; el resto entra en el primer hueco libre y, como se agrega
// al final, nada de lo que el usuario ya esta viendo se mueve de sitio.
const FILAS_PRIMERA_TANDA = 4;

// Cache de estilos por sprite: evita recalcular gradientes, rareza y colores
// en cada render de la fila.
const cardStyleCache = new Map();

function getCachedCardStyle(sprite) {
  if (!sprite) return getSpriteCardStyle(sprite);
  const cached = cardStyleCache.get(sprite.id);
  if (cached) return cached;
  const style = getSpriteCardStyle(sprite);
  cardStyleCache.set(sprite.id, style);
  return style;
}

// Pista de swipe: se enseña una sola vez por dispositivo. Sube la versión para
// volver a mostrarla a todos tras un rediseño.
const SWIPE_HINT_KEY = 'spritedex_swipe_hint_seen_v1';
const SWIPE_HINT_FADE_MS = 260;

/**
 * Fila individual por familia de espíritus con Spotlight Carousel estilo Apple.
 * - Mantiene las dimensiones originales exactas de las tarjetas (205px x 284px).
 * - Si tiene 1 variante: tarjeta centrada limpia.
 * - Si tiene >1 variantes: riel Spotlight fluido con re-crop elástico, peeks laterales y soporte táctil/mouse.
 */
function FamilySpotlightRow({
  familyName,
  variants,
  userState,
  friendState,
  isFriendView,
  onToggleOwned,
  onSetLevel,
  onOpenDetail,
  showHint = false,
  isDismissing = false,
  onSwipeLearned
}) {
  const [activeIdx, setActiveIdx] = useState(0);

  const count = variants ? variants.length : 0;
  const safeActiveIdx = Math.min(Math.max(0, activeIdx), Math.max(0, count - 1));

  // Reset al cambiar filtros o variantes
  const variantsKey = useMemo(() => {
    return (variants || []).map((v) => v.id).join(',');
  }, [variants]);

  const prevKeyRef = useRef(variantsKey);
  if (prevKeyRef.current !== variantsKey) {
    prevKeyRef.current = variantsKey;
    if (activeIdx >= count) {
      setActiveIdx(0);
    }
  }

  // Refs de gestos
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const startTimeRef = useRef(0);
  const isPointerDownRef = useRef(false);
  const hasMovedRef = useRef(false);
  const dragOffsetRef = useRef(0);
  const trackRef = useRef(null);
  const rafRef = useRef(0);
  const rowRef = useRef(null);
  const prefetchedRef = useRef(false);

  const goTo = useCallback((nextIdx) => {
    const target = Math.min(Math.max(0, nextIdx), count - 1);
    if (target !== safeActiveIdx) {
      setActiveIdx(target);
    }
  }, [count, safeActiveIdx]);

  // Cancela el frame pendiente si la fila se desmonta a mitad de un gesto.
  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  // Precarga las miniaturas de la fila antes de que entre en pantalla.
  useEffect(() => {
    const el = rowRef.current;
    if (!el || prefetchedRef.current || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      prefetchedRef.current = true;
      variants.forEach((v) => {
        const src = v.thumb || v.image;
        if (!src) return;
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
      });
      io.disconnect();
    }, { rootMargin: '250% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [variants]);

  // Aplica el desplazamiento sin re-renderizar: un solo rAF escribe el transform.
  const applyDrag = (diffX, diffY, moveThreshold) => {
    if (!isPointerDownRef.current) return;

    // Si el usuario desliza verticalmente para hacer scroll en la página, liberar control
    if (!hasMovedRef.current && diffY !== 0 && Math.abs(diffY) > Math.abs(diffX) && Math.abs(diffY) > 8) {
      isPointerDownRef.current = false;
      return;
    }

    if (Math.abs(diffX) <= moveThreshold) return;
    hasMovedRef.current = true;

    // Resistencia elástica en extremos
    let offset = diffX;
    if (safeActiveIdx === 0 && diffX > 0) {
      offset = diffX * 0.25;
    } else if (safeActiveIdx === count - 1 && diffX < 0) {
      offset = diffX * 0.25;
    }
    dragOffsetRef.current = offset;

    const track = trackRef.current;
    if (!track) return;
    track.classList.add('is-dragging');
    if (rafRef.current) return;

    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      const el = trackRef.current;
      if (el) {
        el.style.transform = 'translate3d(' + (-centerOffset + dragOffsetRef.current) + 'px, 0, 0)';
      }
    });
  };

  const endDrag = () => {
    if (!isPointerDownRef.current) return;
    isPointerDownRef.current = false;

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }

    const offset = dragOffsetRef.current;
    dragOffsetRef.current = 0;

    const track = trackRef.current;
    if (track) track.classList.remove('is-dragging');

    let target = safeActiveIdx;
    if (hasMovedRef.current) {
      const elapsed = Date.now() - startTimeRef.current;
      const isQuickFlick = elapsed < 260 && Math.abs(offset) > 20;
      const isDistanceSwipe = Math.abs(offset) > 36;

      if (isQuickFlick || isDistanceSwipe) {
        if (offset < 0 && safeActiveIdx < count - 1) {
          target = safeActiveIdx + 1;
        } else if (offset > 0 && safeActiveIdx > 0) {
          target = safeActiveIdx - 1;
        }
      }
    }
    hasMovedRef.current = false;

    if (target !== safeActiveIdx) {
      goTo(target);
      // Solo el gesto que cambia de variante marca la pista como aprendida.
      if (onSwipeLearned) onSwipeLearned();
    } else if (track) {
      // Sin cambio de variante: vuelve al centro con la transición CSS.
      track.style.transform = 'translate3d(' + (-centerOffset) + 'px, 0, 0)';
    }
  };

  // Touch handlers
  const handleTouchStart = (e) => {
    if (count <= 1) return;
    const touch = e.touches[0];
    startXRef.current = touch.clientX;
    startYRef.current = touch.clientY;
    startTimeRef.current = Date.now();
    isPointerDownRef.current = true;
    hasMovedRef.current = false;
  };

  const handleTouchMove = (e) => {
    const touch = e.touches[0];
    applyDrag(touch.clientX - startXRef.current, touch.clientY - startYRef.current, 6);
  };

  const handleTouchEnd = () => {
    endDrag();
  };

  // Mouse handlers
  const handleMouseDown = (e) => {
    if (count <= 1 || e.button !== 0) return;
    startXRef.current = e.clientX;
    startYRef.current = e.clientY;
    startTimeRef.current = Date.now();
    isPointerDownRef.current = true;
    hasMovedRef.current = false;
  };

  const handleMouseMove = (e) => {
    applyDrag(e.clientX - startXRef.current, 0, 5);
  };

  const handleMouseUp = () => {
    endDrag();
  };

  if (count === 0) return null;

  // Cálculo matemático del riel centrado:
  // centerOffset = k * (W_INACTIVE + GAP) + W_ACTIVE / 2
  const centerOffset = safeActiveIdx * (W_INACTIVE + GAP) + W_ACTIVE / 2;
  const trackTransform = `translate3d(${-centerOffset}px, 0, 0)`;

  const renderCard = (sprite, idx, isActive) => {
    const spriteState = isFriendView
      ? (friendState?.[sprite.id] || { owned: false, level: 1 })
      : (userState[sprite.id] || { owned: false, level: 1 });

    const isOwned = spriteState.owned;
    const level = spriteState.level || 1;
    const isMastered = isOwned && level === 5;
    const rarityInfo = getRarityInfo(sprite.rarity);
    const styleInfo = getCachedCardStyle(sprite);
    // El tinte de temporada de gen 3 no pinta cartas cuya rareza se identifica por su color.
    const tinte3 = tinteDeTemporada(sprite);

    const cardWidth = isActive ? W_ACTIVE : W_INACTIVE;

    const handleToggleBadgeClick = (e) => {
      e.stopPropagation();
      if (sprite.unreleased) return;
      // La vista de amigo es solo lectura: ahi nunca se toca el Dex propio.
      if (isFriendView) return;
      const nextOwned = !isOwned;
      onToggleOwned(sprite.id);
      sounds.playToggle(nextOwned, sprite.gen);
      if (nextOwned) fireConfetti({ particleCount: 30, spread: 50, origin: { y: 0.8 } });
    };

    const handleLevelClick = (e, newLevel) => {
      e.stopPropagation();
      if (sprite.unreleased) return;
      if (isFriendView) return;
      if (!isOwned) {
        onToggleOwned(sprite.id);
        onSetLevel(sprite.id, newLevel);
        sounds.playToggle(true, sprite.gen);
        sounds.playLevelUp(newLevel, sprite.gen);
        if (newLevel === 5) fireConfetti({ particleCount: 60, spread: 70, origin: { y: 0.7 }, maxeo: true });
        else fireConfetti({ particleCount: 30, spread: 50, origin: { y: 0.8 } });
      } else if (level === 1 && newLevel === 1) {
        onToggleOwned(sprite.id);
        sounds.playToggle(false, sprite.gen);
      } else {
        onSetLevel(sprite.id, newLevel);
        sounds.playLevelUp(newLevel, sprite.gen);
        if (newLevel === 5) fireConfetti({ particleCount: 60, spread: 70, origin: { y: 0.7 }, maxeo: true });
      }
    };

    return (
      <div
        key={sprite.id}
        className={`ms-spotlight-card ${isActive ? 'is-active' : 'is-inactive'} sprite-card ${isOwned ? 'is-owned' : ''} ${isMastered ? ('is-mastered ' + (sprite.gen === 2 ? 'is-glitch-mastered' : sprite.gen === 4 ? 'is-infinito-mastered' : 'is-classic-mastered')) : ''} ${tinte3 ? 'is-gen3' : ''}`}
        data-familia={String(sprite?.id || '').split('_')[0]}
        style={{
          width: `${cardWidth}px`,
          height: `${CARD_HEIGHT}px`,
          // La ficha MAXEADA no lleva el degradado del tema (va EN LINEA y el shorthand pisa el
          // background-color #161b22 que fuerzan las reglas de maestria: quedaba un sombreado
          // calido cortado en seco por el borde). Pero tampoco puede quedar sin su color: el
          // diseno pide que una maxeada siga leyendose del color de su carta. Por eso el color
          // del tema entra teñido por DENTRO, con la misma forma de resplandor interior que ya
          // usa el acabado de temporada, y asi no hay nada que los contenedores del swiper
          // puedan recortar.
          background: isMastered ? undefined : styleInfo.background,
          borderColor: styleInfo.borderColor,
          // Tinte de la 3ª generacion (mismas variables que la carta de escritorio).
          ...(tinte3 ? {
            '--g3-h': tinte3.h,
            '--g3-s': `${tinte3.s}%`,
            '--g3-l': `${tinte3.l}%`,
            '--g3-ring': styleInfo.borderColor
          } : {}),
          // El halo de color de fuera se retiro a proposito (se veia como un aro de luz
          // alrededor de la carta); la activa ya se distingue por tamaño, opacidad y z-index.
          // Aqui solo queda: una sombra de apoyo PEQUENA para la normal, y el tinte del tema
          // por dentro para la maxeada. Las dos viven dentro de la ficha o cerca, de modo que
          // los contenedores que recortan del swiper no las cortan.
          boxShadow: isActive
            ? (isMastered
              // Dos capas del MISMO color del tema: un halo corto que agarra el borde y un velo
              // amplio que da profundidad. Es la forma de recuperar el degradado del tema por
              // dentro (que es lo que pedia el diseno) sin que nada salga de la ficha.
              ? `inset 0 0 24px ${tinteInterior(styleInfo.borderColor, 0.22)}, inset 0 0 64px ${tinteInterior(styleInfo.borderColor, 0.1)}`
              : '0 3px 8px rgba(0, 0, 0, 0.4)')
            : undefined
        }}
        onClick={() => {
          if (!isActive) {
            goTo(idx);
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={t('swiper.verEspiritu', { nombre: pickName(sprite) })}
      >
        {/* Contenedor interior fijo (205px x 284px) para re-encuadre perfecto sin deformación */}
        <div
          className="ms-spotlight-card__inner"
          style={{ width: `${W_ACTIVE}px`, height: `${CARD_HEIGHT}px` }}
        >
          {/* Cyber FX para Gen 2 Mastered */}
          {isMastered && sprite.gen === 2 && (
            <div className="cyber-fx-overlay" aria-hidden="true">
              <div className="scan-line" />
              <div className="cyber-lines"><span /><span /><span /><span /></div>
              <div className="corner-elements"><span /><span /><span /><span /></div>
              <div className="glowing-elements"><div className="glow-1" /><div className="glow-2" /><div className="glow-3" /></div>
              <div className="card-particles"><span /><span /><span /><span /><span /><span /></div>
            </div>
          )}

          {/* Badge de rareza */}
          <div
            className={`card-rarity-tag sprite-pill rarity-badge ms-spotlight-fade ${rarityInfo.classKey ? `sprite-rarity-${rarityInfo.classKey}` : ''}`}
          >
            {rarityInfo.name}
          </div>

          {/* Badge de nivel o amigo */}
          {!sprite.unreleased && (
            isFriendView ? (
              isOwned ? (
                <div className="ms-level-tag ms-level-tag--friend ms-spotlight-fade">
                  {t('swiper.amigo')}
                </div>
              ) : null
            ) : isOwned ? (
              <div
                className={`ms-level-tag ${isMastered ? 'ms-level-tag--mastered' : ''} ms-spotlight-fade`}
                onClick={handleToggleBadgeClick}
                title={t('swiper.tocaDesmarcarCambiar')}
              >
                {isMastered ? 'MAX' : `LVL.${level}`}
              </div>
            ) : null
          )}

          {/* Imagen del Sprite */}
          <div
            className="ms-card__image"
            onClick={(e) => {
              if (isActive) {
                e.stopPropagation();
                onOpenDetail(sprite);
              }
            }}
          >
            {isMastered && (
              <img
                src="/img/x/sprites/crown.webp"
                alt={t('swiper.corona')}
                className="ms-card__crown ms-spotlight-fade"
                decoding="async"
                loading="lazy"
                width="32"
                height="32"
              />
            )}
            <img
              src={sprite.thumb || sprite.image}
              alt={pickName(sprite)}
              loading="lazy"
              decoding="async"
              width={W_ACTIVE}
              height={CARD_HEIGHT}
              draggable={false}
              style={{
                filter: !isOwned ? 'grayscale(55%)' : 'drop-shadow(0 6px 14px rgba(0,0,0,0.5))',
                opacity: !isOwned ? 0.68 : 1,
                cursor: isActive ? 'pointer' : 'default',
                '--sprite-scale': spriteMobileScale[sprite.id] ?? 1
              }}
              onError={(e) => {
                if (!e.target.dataset.triedBase) {
                  e.target.dataset.triedBase = 'true';
                  const baseId = sprite.id ? sprite.id.split('_')[0] : 'water';
                  e.target.src = rutaBasicoFamilia(baseId);
                } else {
                  e.target.onerror = null;
                  e.target.src = rutaFallbackEspiritu(sprite.gen);
                }
              }}
            />
          </div>

          {/* Footer: Nombre + Acción */}
          <div className="ms-card__footer ms-spotlight-fade">
            <div className="ms-card__info">
              <div className={`card-name ${pickName(sprite) && pickName(sprite).length > 18 ? 'card-name--long' : ''}`}>
                {pickName(sprite)}
              </div>
            </div>

            <div className="ms-card__action">
              {sprite.unreleased ? (
                <div className="card-unreleased-pill" onClick={(e) => e.stopPropagation()}>
                  <Lock size={13} />
                  <span>{t('swiper.noLanzado')}</span>
                </div>
              ) : isOwned && isMastered && sprite.gen === 3 ? (
                <button
                  type="button"
                  className="card-level-cofre ms-cofre"
                  onClick={(e) => handleLevelClick(e, 4)}
                  title={t('carta.bajarANivel', { n: 4 })}
                  aria-label={t('carta.bajarANivel', { n: 4 })}
                  style={isFriendView ? { pointerEvents: 'none' } : {}}
                >
                  <img src={cofreMaxDe(sprite.id)} alt={t('carta.maxeado')} width={48} height={48} decoding="async" />
                </button>
              ) : isOwned && isMastered && sprite.gen === 4 ? (
                <button
                  type="button"
                  className="card-level-infinito ms-infinito"
                  onClick={(e) => handleLevelClick(e, 4)}
                  title={t('carta.bajarANivel', { n: 4 })}
                  aria-label={t('carta.bajarANivel', { n: 4 })}
                  style={isFriendView ? { pointerEvents: 'none' } : {}}
                >
                  <InfinitoMax size={52} />
                </button>
              ) : isOwned ? (
                <div
                  className="card-level-stars ms-stars"
                  onClick={(e) => e.stopPropagation()}
                >
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      className={`star-btn ${level >= num ? 'active' : ''} ${isMastered && num === 5 ? 'mastered-star' : ''} ${sprite.gen === 2 ? 'is-sonic-ring-btn' : ''} ${sprite.gen === 3 ? 'is-gema gema-' + num : ''} ${sprite.gen === 4 ? 'is-astro astro-' + num : ''}`}
                      onClick={(e) => handleLevelClick(e, num)}
                      style={isFriendView ? { pointerEvents: 'none' } : {}}
                      title={level === 1 && num === 1 ? t('swiper.tocaDesmarcar') : t('swiper.nivel', { n: num })}
                    >
                      {sprite.gen === 4 ? (
                        <AstroNivel nivel={num} size={22} />
                      ) : sprite.gen === 2 ? (
                        <SonicRing active={level >= num} mastered={isMastered && num === 5} size={20} />
                      ) : sprite.gen === 3 ? (
                        <GemaNivel nivel={num} size={22} />
                      ) : (
                        '★'
                      )}
                    </button>
                  ))}
                </div>
              ) : isFriendView ? (
                <div className="card-owned-btn is-readonly">
                  <span className="btn-text">{t('swiper.noLoTiene')}</span>
                </div>
              ) : (
                <button
                  className="card-owned-btn"
                  onClick={handleToggleBadgeClick}
                >
                  <span className="btn-text">{t('swiper.sinAtrapar')}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="ms-family-row" ref={rowRef}>
      {/* Header con hint de variantes centrado encima de la tarjeta (solo si hay más de 1 variante) */}
      {count > 1 && showHint && (
        <div className="ms-family-header">
          <span className={'ms-family-hint' + (isDismissing ? ' is-dismissing' : '')}>
            {t('swiper.deslizaVariantes', { n: count })}
          </span>
        </div>
      )}

      {/* Escenario de navegación */}
      {count === 1 ? (
        <div className="ms-family-single-stage">
          {renderCard(variants[0], 0, true)}
        </div>
      ) : (
        <div
          className="ms-spotlight-stage"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <div
            ref={trackRef}
            className="ms-spotlight-track"
            style={{ transform: trackTransform }}
          >
            {variants.map((v, i) => renderCard(v, i, i === safeActiveIdx))}
          </div>

          {/* Al llegar al final, una flecha lleva de vuelta a la primera variante. */}
          {safeActiveIdx >= count - 1 && (
            <button
              type="button"
              className="ms-loop-btn"
              onClick={(e) => { e.stopPropagation(); goTo(0); }}
              onPointerDown={(e) => e.stopPropagation()}
              aria-label={t('swiper.volverAlPrincipio')}
              title={t('swiper.volverAlPrincipio')}
            >
              <ChevronsLeft size={30} strokeWidth={2.4} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// Memoizado: alternar una tarjeta no debe re-renderizar el resto de las filas.
const MemoizedFamilySpotlightRow = memo(FamilySpotlightRow);

/**
 * MobileSpriteSwiper principal.
 * Agrupa los espíritus por familia manteniendo el orden vertical y renderiza
 * cada familia con su propio Spotlight Carousel fluido para sus variantes.
 */
export function MobileSpriteSwiper({
  sprites,
  userState,
  friendState,
  isFriendView,
  onToggleOwned,
  onSetLevel,
  onOpenDetail
}) {
  // Agrupar sprites por familyId manteniendo el orden de aparición
  const families = useMemo(() => {
    const familyMap = new Map();
    (sprites || []).forEach((sprite) => {
      const fId = sprite.familyId || sprite.id;
      if (!familyMap.has(fId)) {
        familyMap.set(fId, {
          familyId: fId,
          familyName: sprite.familyName || sprite.fullName,
          variants: []
        });
      }
      familyMap.get(fId).variants.push(sprite);
    });

    // Ordenar variantes canónicamente dentro de cada familia
    return Array.from(familyMap.values()).map((family) => ({
      ...family,
      variants: [...family.variants].sort((a, b) => prioridadVariante(a.variant, a.gen) - prioridadVariante(b.variant, b.gen))
    }));
  }, [sprites]);

  // La pista se apaga en todas las filas a la vez, la primera vez que el usuario
  // cambia de variante con un deslizamiento.
  const [showSwipeHint, setShowSwipeHint] = useState(() => safeStorage.getItem(SWIPE_HINT_KEY) !== 'true');
  const [isDismissingHint, setIsDismissingHint] = useState(false);
  const hintDismissedRef = useRef(false);
  const hintTimerRef = useRef(0);

  const handleSwipeLearned = useCallback(() => {
    if (hintDismissedRef.current) return;
    hintDismissedRef.current = true;
    safeStorage.setItem(SWIPE_HINT_KEY, 'true');
    setIsDismissingHint(true);
    trackEvent('swipe_hint_dismissed');
    hintTimerRef.current = setTimeout(() => {
      hintTimerRef.current = 0;
      setShowSwipeHint(false);
      setIsDismissingHint(false);
    }, SWIPE_HINT_FADE_MS);
  }, []);

  useEffect(() => () => {
    if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
  }, []);

  // Montaje en dos tandas. Una sola vez por visita: despues de la primera tanda el
  // resto entra entero, asi que filtrar o buscar no vuelve a dejar huecos. El segundo
  // tramo espera solo a que el navegador haya pintado el primero (dos frames), asi que
  // el usuario nunca ve la lista cortada: ve contenido antes y el resto un frame despues.
  const [montajeCompleto, setMontajeCompleto] = useState(false);
  useEffect(() => {
    if (montajeCompleto || families.length <= FILAS_PRIMERA_TANDA) return undefined;
    let cancelado = false;
    const completar = () => { if (!cancelado) setMontajeCompleto(true); };
    let temporizador = 0;
    let frame1 = 0;
    let frame2 = 0;
    if (typeof window.requestAnimationFrame === 'function') {
      frame1 = window.requestAnimationFrame(() => { frame2 = window.requestAnimationFrame(completar); });
    } else {
      temporizador = setTimeout(completar, 32);
    }
    return () => {
      cancelado = true;
      if (temporizador) clearTimeout(temporizador);
      if (frame1) window.cancelAnimationFrame(frame1);
      if (frame2) window.cancelAnimationFrame(frame2);
    };
  }, [families.length, montajeCompleto]);

  if (!families || families.length === 0) return null;

  const familiasMontadas = montajeCompleto || families.length <= FILAS_PRIMERA_TANDA
    ? families
    : families.slice(0, FILAS_PRIMERA_TANDA);

  return (
    <div className="mobile-swiper">

      <div className="mobile-swiper__content">
        {familiasMontadas.map((family) => (
          <MemoizedFamilySpotlightRow
            key={family.familyId}
            familyName={family.familyName}
            variants={family.variants}
            userState={userState}
            friendState={friendState}
            isFriendView={isFriendView}
            onToggleOwned={onToggleOwned}
            onSetLevel={onSetLevel}
            onOpenDetail={onOpenDetail}
            showHint={showSwipeHint || isDismissingHint}
            isDismissing={isDismissingHint}
            onSwipeLearned={handleSwipeLearned}
          />
        ))}
      </div>
    </div>
  );
}
