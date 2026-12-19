import React, { useState, useEffect, useRef, useMemo } from 'react';
import { User, UserPlus, LogOut, ShieldCheck, Menu, X, Layers, Sparkles, Settings, AlertTriangle, Mail, BookOpen, Globe } from 'lucide-react';
import { Google } from './ui/Google';
import { getSupabase } from '../utils/supabase';
import { getMyFriendCode } from '../utils/friendCode';
import { usuarioDeSesion, esCorreoSintetico } from '../utils/usuario';
import { GENERATIONS } from '../data/spritesData';
import { t, conIdioma, getLang } from '../i18n';
import { RUTA_GUIA } from '../utils/rutaGuia.js';
import { safeStorage } from '../utils/safeStorage';

// Aviso unico que senala el menu hamburguesa como puerta a las demas generaciones.
// Vive por navegador para no repetirse tras la primera vez.
const CLAVE_HINT_GENERACIONES = 'spritedex_hint_generaciones_v1';
const RETRASO_HINT_GENERACIONES_MS = 3200;

// Un clic normal: boton izquierdo, sin modificadores y sin target. Cualquier otra cosa
// (cmd/ctrl-clic, clic central, "abrir en pestaña nueva") deja que el navegador siga el href
// real del enlace, que es lo que mantiene vivos los enlaces del menu.
function esClicDeNavegacion(evento) {
  return evento.button === 0
    && !evento.metaKey && !evento.ctrlKey && !evento.shiftKey && !evento.altKey
    && !evento.currentTarget.target;
}

// #rrggbb -> "r,g,b", para poder usar el color de cada generacion con transparencia
// (rgba) sin depender de color-mix, que aun no esta en todos los navegadores.
const rgbDe = (hex) => {
  const limpio = String(hex || '').replace('#', '');
  if (limpio.length !== 6) return '0, 240, 232';
  const n = parseInt(limpio, 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
};

export function Navbar({
  user,
  activeGen = 2,
  mostrarHintGeneraciones = false,
  onGenChange,
  onNavegar,
  onOpenAuthModal,
  onLinkGoogle,
  onSignOut,
}) {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNavMenuOpen, setIsNavMenuOpen] = useState(false);
  const [showGenHint, setShowGenHint] = useState(false);

  // Sesion anonima (acceso rapido 1-clic): su progreso solo vive en este dispositivo.
  // Debe verlo claro y tener a mano el camino para vincular su cuenta.
  const esAnonimo = Boolean(user?.is_anonymous);

  // Las opciones del menu, con el nombre del tema y el color de cada generacion.
  const opcionesGen = useMemo(() => {
    const gen1 = GENERATIONS.find((g) => g.id === 1);
    const gen2 = GENERATIONS.find((g) => g.id === 2);
    const gen3 = GENERATIONS.find((g) => g.id === 3);
    const gen4 = GENERATIONS.find((g) => g.id === 4);
    return [
      { id: 4, badge: '4', nombre: gen4?.title || 'Infinito', detalle: '4ª Generación', color: gen4?.badgeColor || '#8b5cf6' },
      { id: 3, badge: '3', nombre: gen3?.title || 'Buscatesoros', detalle: '3ª Generación', color: gen3?.badgeColor || '#f59e0b' },
      { id: 2, badge: '2', nombre: gen2?.title || 'Override', detalle: '2ª Generación', color: gen2?.badgeColor || '#ec4899' },
      { id: 1, badge: '1', nombre: gen1?.title || 'Runners', detalle: '1ª Generación', color: gen1?.badgeColor || '#3b82f6' },
      { id: 0, badge: <Globe size={16} strokeWidth={2.4} aria-hidden="true" />, nombre: t('nav.todas'), detalle: 'Catálogo completo', color: '#00f0e8' }
    ];
  }, []);
  const myFriendCode = useMemo(() => getMyFriendCode(user?.id), [user]);
  const userDropdownRef = useRef(null);
  const navMenuRef = useRef(null);
  // Disparadores de cada desplegable: a donde vuelve el foco cuando Escape lo cierra.
  const userTriggerRef = useRef(null);
  const navTriggerRef = useRef(null);

  // Los dos enlaces de ayuda son enlaces de verdad; el clic normal ademas navega dentro de la
  // app. La ruta viaja sin el prefijo de idioma: conIdioma lo pone al armar el href.
  const navegarEnApp = (evento, ruta) => {
    setIsNavMenuOpen(false);
    if (!onNavegar || !esClicDeNavegacion(evento)) return;
    evento.preventDefault();
    onNavegar(ruta);
  };

  const fullName = useMemo(() => {
    if (!user) return null;
    if (user.user_metadata?.full_name) return user.user_metadata.full_name;
    if (user.user_metadata?.name) return user.user_metadata.name;
    if (user.email) return user.email.split('@')[0];
    if (user.is_anonymous) return t('nav.invitado');
    return t('nav.miCuenta');
  }, [user]);

  // Solo el primer nombre y el primer apellido: el nombre completo puede traer dos
  // apellidos o nombres compuestos y desbordar el menu. El correo no se muestra.
  const nombreCorto = useMemo(() => {
    if (!fullName) return null;
    return fullName.trim().split(/\s+/).slice(0, 2).join(' ');
  }, [fullName]);

  const initialLetter = useMemo(() => {
    if (!user) return '';
    const raw = user.user_metadata?.given_name ||
                user.user_metadata?.full_name ||
                user.user_metadata?.name ||
                user.email ||
                'U';
    return raw.trim().charAt(0).toUpperCase();
  }, [user]);

  const avatarUrl = user?.user_metadata?.avatar_url || user?.user_metadata?.picture;

  // Linea de identidad: el usuario con @ cuando la cuenta tiene uno, si no el correo real.
  // El alias sintetico <usuario>@spritedex.gg no se muestra nunca como si fuera un correo.
  const identidad = useMemo(() => {
    const usuario = usuarioDeSesion(user);
    if (usuario) return '@' + usuario;
    if (user && user.email && !esCorreoSintetico(user.email)) return user.email;
    return '';
  }, [user]);

  // Aviso unico de generaciones: espera a que termine la intro de Infinito y otros
  // avisos de primer arranque, se marca como visto al mostrarse y se retira al
  // interactuar con el menu o fuera de el.
  useEffect(() => {
    if (!mostrarHintGeneraciones || isNavMenuOpen || isUserMenuOpen) {
      setShowGenHint(false);
      return undefined;
    }
    if (safeStorage.getItem(CLAVE_HINT_GENERACIONES)) return undefined;
    const timer = setTimeout(() => {
      if (document.querySelector('.privacy-panel-overlay, .install-prompt-overlay')) return;
      setShowGenHint(true);
      safeStorage.setItem(CLAVE_HINT_GENERACIONES, '1');
    }, RETRASO_HINT_GENERACIONES_MS);
    return () => clearTimeout(timer);
  }, [mostrarHintGeneraciones, isNavMenuOpen, isUserMenuOpen]);

  useEffect(() => {
    if (!showGenHint) return undefined;
    const cerrarFuera = (event) => {
      if (navMenuRef.current && !navMenuRef.current.contains(event.target)) {
        setShowGenHint(false);
      }
    };
    const cerrarEscape = (event) => {
      if (event.key === 'Escape') setShowGenHint(false);
    };
    document.addEventListener('mousedown', cerrarFuera);
    document.addEventListener('keydown', cerrarEscape);
    return () => {
      document.removeEventListener('mousedown', cerrarFuera);
      document.removeEventListener('keydown', cerrarEscape);
    };
  }, [showGenHint]);

  // Click outside listener to close dropdowns
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
      if (navMenuRef.current && !navMenuRef.current.contains(event.target)) {
        setIsNavMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Escape cierra el desplegable abierto y devuelve el foco a su disparador. Antes solo
  // se cerraban con clic fuera, asi que por teclado no habia salida (lo cubria el pie).
  useEffect(() => {
    if (!isUserMenuOpen && !isNavMenuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      if (isUserMenuOpen) {
        setIsUserMenuOpen(false);
        userTriggerRef.current?.focus();
      }
      if (isNavMenuOpen) {
        setIsNavMenuOpen(false);
        navTriggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isUserMenuOpen, isNavMenuOpen]);

  const handleAvatarClick = () => {
    if (user) {
      setIsUserMenuOpen((prev) => !prev);
      setIsNavMenuOpen(false);
    } else {
      onOpenAuthModal();
    }
  };

  const handleSignOutClick = async (e) => {
    e.stopPropagation();
    setIsUserMenuOpen(false);
    try {
      const supabase = await getSupabase();
      if (supabase) {
        await supabase.auth.signOut();
      }
    } catch (err) {
      console.error('Error during sign out:', err);
    }
    if (onSignOut) onSignOut();
  };

  // El logo hace las dos cosas que se esperan de un logo: es un enlace al inicio (convencion que
  // da por hecha cualquiera, y camino de vuelta desde la guia) y ademas trae la ultima version,
  // que era su unico trabajo antes. Recarga de verdad: limpiar los caches sin recargar no cambia
  // lo que ya esta cargado en memoria.
  const handleLogoClick = async (evento) => {
    // Cmd/clic central o "abrir en pestaña nueva": manda el navegador y no se toca nada.
    if (!esClicDeNavegacion(evento)) return;
    evento.preventDefault();
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((key) => caches.delete(key)));
      }
    } catch (err) {
      console.warn('Error al limpiar caché:', err);
    }
    // Al inicio del idioma activo, no a la ruta donde estuviera: eso es lo que promete el logo.
    const destino = new URL(conIdioma('/', getLang()), window.location.origin);
    destino.searchParams.set('v', Date.now().toString());
    window.location.replace(destino.toString());
  };

  return (
    <nav className="app-navbar">
      {/* Logo: vuelve al inicio y de paso trae la ultima version. Es un enlace de verdad, para
          que cmd/clic central sigan funcionando como en cualquier otro enlace. */}
      <div className="app-navbar__left">
        <a
          className="app-navbar__logo-mark"
          href={conIdioma('/', getLang())}
          onClick={handleLogoClick}
          title={t('nav.inicioAyuda')}
          aria-label={t('nav.inicio')}
        >
          <img className="app-navbar__logo-img" src="/logoSF.webp" alt="" draggable="false" />
        </a>
      </div>

      {/* Acciones derechas: Avatar + Menú Hamburguesa. El idioma vive en Ajustes:
          un ajuste, una puerta. El interruptor de animaciones, igual. */}
      <div className="app-navbar__right">
        {/* Avatar / Usuario (Solo Foto o Inicial Circular) */}
        <div ref={userDropdownRef} style={{ position: 'relative' }}>
          <button
            ref={userTriggerRef}
            className={`app-navbar__avatar ${user ? 'is-logged' : ''} ${isUserMenuOpen ? 'is-active' : ''}`}
            onClick={handleAvatarClick}
            title={user ? t('nav.conectadoComo', { nombre: nombreCorto }) : t('nav.iniciarSesionTitulo')}
            aria-label={user ? t('nav.cuentaUsuario') : t('nav.iniciarSesion')}
            aria-expanded={user ? isUserMenuOpen : undefined}
          >
            {user ? (
              avatarUrl ? (
                <img src={avatarUrl} alt="" className="app-navbar__avatar-img" />
              ) : (
                <span className="app-navbar__avatar-initial">{initialLetter}</span>
              )
            ) : (
              <User size={15} strokeWidth={2.2} />
            )}

            {user && <span className="app-navbar__avatar-dot" />}
          </button>

          {/* Dropdown Menu (cuando el usuario está conectado) */}
          {user && isUserMenuOpen && (
            <div className="app-navbar__dropdown glass-panel">
              <div className="app-navbar__dropdown-header">
                <div className="app-navbar__dropdown-user">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="" className="app-navbar__dropdown-avatar-img" />
                  ) : (
                    <div className="app-navbar__dropdown-avatar-placeholder">
                      <User size={18} />
                    </div>
                  )}
                  <div className="app-navbar__dropdown-meta">
                    <span className="app-navbar__dropdown-name">{nombreCorto}</span>
                    {/* El @usuario y el correo comparten la linea secundaria del menu: el
                        estilo de --email ya era exactamente eso (una linea corta y tenue). */}
                    {identidad && <span className="app-navbar__dropdown-email">{identidad}</span>}
                    <span className="app-navbar__dropdown-code">{myFriendCode}</span>
                  </div>
                </div>

                {esAnonimo ? (
                  <div className="app-navbar__dropdown-status app-navbar__dropdown-status--aviso">
                    <AlertTriangle size={13} color="#fbbf24" />
                    <span>{t('nav.soloEnEsteDispositivo')}</span>
                  </div>
                ) : (
                  <div className="app-navbar__dropdown-status">
                    <ShieldCheck size={13} color="#10b981" />
                    <span>{t('nav.sincronizadoEnLaNube')}</span>
                  </div>
                )}

              </div>

              <div className="app-navbar__dropdown-divider" />

              {esAnonimo && (
                <>
                  <button
                    onClick={() => { setIsUserMenuOpen(false); onOpenAuthModal(); }}
                    className="app-navbar__dropdown-item app-navbar__dropdown-item--crear"
                  >
                    <UserPlus size={15} />
                    <span>{t('nav.entrarOCrearUsuario')}</span>
                  </button>
                  <p className="app-navbar__dropdown-nota">
                    {t('nav.notaAnonimo')}
                  </p>
                  <div className="app-navbar__vincular-row">
                  <button
                    onClick={() => { setIsUserMenuOpen(false); onLinkGoogle(); }}
                    className="app-navbar__vincular-btn"
                    title={t('nav.vincularGoogle')}
                    aria-label={t('nav.vincularGoogle')}
                  >
                    <Google width={18} height={18} />
                  </button>
                  <button
                    onClick={() => { setIsUserMenuOpen(false); onOpenAuthModal(); }}
                    className="app-navbar__vincular-btn"
                    title={t('nav.vincularCorreo')}
                    aria-label={t('nav.vincularCorreo')}
                  >
                    <Mail size={18} />
                  </button>
                  </div>
                </>
              )}

              <button
                onClick={handleSignOutClick}
                className="app-navbar__dropdown-item app-navbar__dropdown-item--danger"
              >
                <LogOut size={15} />
                <span>{t('nav.cerrarSesion')}</span>
              </button>
            </div>
          )}
        </div>

        {/* Botón Menú Hamburguesa */}
        <div ref={navMenuRef} style={{ position: 'relative' }}>
          <button
            ref={navTriggerRef}
            className={`app-navbar__menu-btn ${isNavMenuOpen ? 'is-active' : ''}`}
            onClick={() => { setIsNavMenuOpen((prev) => !prev); setIsUserMenuOpen(false); }}
            title={t('nav.menu')}
            aria-label={t('nav.menuNavegacion')}
            aria-expanded={isNavMenuOpen}
          >
            {isNavMenuOpen ? <X size={17} strokeWidth={2.4} /> : <Menu size={17} strokeWidth={2.4} />}
          </button>

          {/* Coachmark unico: senala el menu como puerta a las otras generaciones */}
          {showGenHint && !isNavMenuOpen && (
            <div className="gen-hint" role="status" aria-live="polite">
              <span className="gen-hint__arrow" aria-hidden="true" />
              <div className="gen-hint__head">
                <span className="gen-hint__icon" aria-hidden="true">
                  <Layers size={14} />
                </span>
                <p className="gen-hint__title">{t('nav.hintGeneracionesTitulo')}</p>
                <button
                  type="button"
                  className="gen-hint__close"
                  onClick={() => setShowGenHint(false)}
                  aria-label={t('nav.hintGeneracionesCerrar')}
                >
                  <X size={13} />
                </button>
              </div>
              <p className="gen-hint__text">{t('nav.hintGeneracionesTexto')}</p>
              <div className="gen-hint__foot">
                <div className="gen-hint__gens" aria-hidden="true">
                  {opcionesGen.slice(0, 4).map((op) => (
                    <span
                      key={op.id}
                      className="gen-hint__gen"
                      style={{ '--gen-rgb': rgbDe(op.color) }}
                    >
                      {op.badge}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  className="gen-hint__cta"
                  onClick={() => {
                    setShowGenHint(false);
                    setIsNavMenuOpen(true);
                    setIsUserMenuOpen(false);
                  }}
                >
                  {t('nav.hintGeneracionesCta')}
                </button>
              </div>
            </div>
          )}

          {/* Menú Desplegable Hamburguesa */}
          {isNavMenuOpen && (
            <div className="app-navbar__menu-dropdown glass-panel">
              {/* Sección Generaciones */}
              <div className="app-navbar__menu-section">
                <div className="app-navbar__menu-section-label">
                  <Layers size={13} />
                  <span>{t('nav.generaciones')}</span>
                </div>

                <div className="app-navbar__menu-options">
                  {opcionesGen.map((op) => {
                    const activa = activeGen === op.id;
                    return (
                      <button
                        key={op.id}
                        data-gen={op.id}
                        className={`app-navbar__gen-option ${activa ? 'selected' : ''}`}
                        style={{ '--gen-rgb': rgbDe(op.color) }}
                        onClick={() => { if (onGenChange) onGenChange(op.id); setIsNavMenuOpen(false); }}
                      >
                        <span className="gen-option-badge">{op.badge}</span>
                        <span className="gen-option-content">
                          <span className="gen-option-title">{op.nombre}</span>
                        </span>
                        {activa && <span className="gen-option-check">✓</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="app-navbar__dropdown-divider" />

              {/* Sección Ayuda y legal. Los tres enlaces ya no viven en un pie: los lleva
                  el menu, que existe en ambos breakpoints. El enlazado rastreable de las
                  paginas prerenderizadas lo sigue dando el pie estatico de seo/plantilla.js. */}
              <div className="app-navbar__menu-section">
                <div className="app-navbar__menu-section-label">
                  <Sparkles size={13} />
                  <span>{t('nav.navegacion')}</span>
                </div>

                <a
                  className="app-navbar__menu-action-btn"
                  href={conIdioma(RUTA_GUIA, getLang())}
                  onClick={(evento) => navegarEnApp(evento, RUTA_GUIA)}
                >
                  <div className="action-btn-left">
                    <BookOpen size={15} color="var(--nav-accent, #00F0E8)" />
                    <span>{t('nav.guiaEspiritus')}</span>
                  </div>
                </a>

                {/* Al catalogo y no al listado estatico: dentro de la app un indice sin
                    filtros repetiria la rejilla que el usuario ya tiene. El listado
                    prerenderizado sigue enlazado desde el pie de las paginas estaticas. */}
                <a
                  className="app-navbar__menu-action-btn"
                  href={conIdioma('/', getLang())}
                  onClick={(evento) => navegarEnApp(evento, '/')}
                >
                  <div className="action-btn-left">
                    <Layers size={15} color="var(--nav-accent, #00F0E8)" />
                    <span>{t('nav.todosLosEspiritus')}</span>
                  </div>
                </a>

                {/* Ajustes es la casa de las preferencias y del respaldo; el menu solo
                    navega. En escritorio es la unica entrada: la barra inferior no se ve. */}
                <a
                  className="app-navbar__menu-action-btn app-navbar__menu-ajustes"
                  href={conIdioma('/ajustes', getLang())}
                  onClick={(evento) => navegarEnApp(evento, '/ajustes')}
                >
                  <div className="action-btn-left">
                    <Settings size={15} color="var(--nav-accent, #00F0E8)" />
                    <span>{t('nav.tabAjustes')}</span>
                  </div>
                </a>

              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
