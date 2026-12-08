import { Suspense } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { MARCA } from '../config';
import Avatar from './ui/Avatar';
import { SkeletonEncabezado, SkeletonTarjetas } from './ui/Skeleton';

/* Barra superior de 56px en escritorio, navegación inferior en móvil.
   La barra superior deja todo el ancho a las columnas de la mesa: una
   lista de trabajos con precio, plazo y estado necesita ancho, no un
   costado ocupado por la navegación.
   Mobile-first no es un adorno: los editores entran desde el celular.

   La navegación inferior admite 4 destinos como máximo. Con cinco, cada
   uno queda en 75px en una pantalla de 375px y el texto empieza a
   partirse. Lo que no entra lleva `movil: false` y se alcanza desde otro
   lado: "Mi perfil" cuelga del avatar de la barra superior. */

const IC = {
  trabajos: 'M3 7h18M3 12h18M3 17h12',
  publicar: 'M12 5v14M5 12h14',
  ofertas: 'M4 6h16M4 12h10M4 18h7',
  entregas: 'M4 4h16v12H4zM8 20h8',
  perfil: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',
  saldo: 'M3 7h18v12H3zM3 11h18',
  admin: 'M12 3l8 4v5c0 4.5-3.2 7.9-8 9-4.8-1.1-8-4.5-8-9V7l8-4z',
  metricas: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
};

function Icono({ d }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const MENUS = {
  cliente: [
    { to: '/cliente/trabajos', etiqueta: 'Mis trabajos', icono: IC.trabajos },
    { to: '/cliente/publicar', etiqueta: 'Publicar', icono: IC.publicar },
    { to: '/cliente/perfil', etiqueta: 'Mi perfil', icono: IC.perfil },
  ],
  editor: [
    { to: '/editor/trabajos', etiqueta: 'Trabajos', icono: IC.trabajos },
    { to: '/editor/postulaciones', etiqueta: 'Mis ofertas', icono: IC.ofertas },
    { to: '/editor/mis-trabajos', etiqueta: 'En curso', icono: IC.entregas },
    { to: '/editor/saldo', etiqueta: 'Saldo', icono: IC.saldo },
    // Se llega tocando el avatar de la barra superior.
    { to: '/editor/perfil', etiqueta: 'Mi perfil', icono: IC.perfil, movil: false },
  ],
  admin: [
    { to: '/admin/metricas', etiqueta: 'Resumen', icono: IC.metricas },
    { to: '/admin/editores', etiqueta: 'Editores', icono: IC.perfil },
    { to: '/admin/emprendedores', etiqueta: 'Emprendedores', icono: IC.perfil, movil: false },
    { to: '/admin/trabajos', etiqueta: 'Trabajos', icono: IC.trabajos },
    { to: '/admin/retiros', etiqueta: 'Retiros', icono: IC.saldo },
  ],
};

export default function Layout() {
  const { perfil, rol, salir } = useAuth();
  const menu = MENUS[rol] || [];
  const menuMovil = menu.filter((item) => item.movil !== false).slice(0, 4);
  const inicio = menu[0]?.to || '/';
  const rutaPerfil =
    rol === 'editor' ? '/editor/perfil' : rol === 'cliente' ? '/cliente/perfil' : '/admin/metricas';
  const nombreRol = rol === 'cliente' ? 'Emprendedor' : rol === 'editor' ? 'Editor' : 'Admin';

  return (
    <div className="min-h-dvh">
      {/* ── Barra superior ──────────────────────────────────── */}
      <header className="sticky top-0 z-30 border-b border-line bg-ink/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-content items-center gap-6 px-4 sm:px-6 lg:px-8">
          <Link to={inicio} className="flex shrink-0 items-center gap-2" aria-label={`${MARCA.NOMBRE}, inicio`}>
            <img src="/logo-inclip.webp" alt="" width="28" height="22" className="h-6 w-auto" />
            <span className="text-h3 font-black tracking-[-0.03em]">{MARCA.NOMBRE}</span>
          </Link>

          <nav className="hidden h-full flex-1 items-stretch gap-1 lg:flex" aria-label="Navegación principal">
            {menu.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative flex items-center px-3 text-chico font-bold transition-colors duration-150 ${
                    isActive
                      ? 'text-paper after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-flame'
                      : 'text-muted hover:text-paper'
                  }`
                }
              >
                {item.etiqueta}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <Link
              to={rutaPerfil}
              className="flex items-center gap-2.5 rounded-sm py-1 pl-1 pr-2 transition-colors hover:bg-paper/5"
              aria-label="Mi perfil"
            >
              <Avatar url={perfil?.foto_url} nombre={perfil?.nombre} tamano="sm" />
              <span className="hidden min-w-0 text-left lg:block">
                <span className="block max-w-[160px] truncate text-etiqueta font-bold leading-tight">
                  {perfil?.nombre || 'Sin nombre'}
                </span>
                <span className="block text-micro text-muted">{nombreRol}</span>
              </span>
            </Link>
            <button type="button" onClick={salir} className="btn btn-quiet btn-sm hidden lg:inline-flex">
              Salir
            </button>
          </div>
        </div>
      </header>

      {/* ── Contenido ───────────────────────────────────────── */}
      <main className="mx-auto w-full max-w-content px-4 pb-32 pt-6 sm:px-6 lg:px-8 lg:pb-16 lg:pt-10">
        {/* Mientras llega el pedazo del rol, la barra y la navegación
            quedan quietas y solo el contenido muestra su esqueleto. */}
        <Suspense
          fallback={
            <>
              <SkeletonEncabezado />
              <SkeletonTarjetas />
            </>
          }
        >
          <Outlet />
        </Suspense>
      </main>

      {/* ── Navegación inferior en móvil ────────────────────── */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink/95 backdrop-blur-md lg:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        aria-label="Navegación principal"
      >
        <div className="flex">
          {menuMovil.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative flex min-h-[60px] flex-1 flex-col items-center justify-center gap-1 text-micro font-bold transition-colors duration-150 ${
                  isActive
                    ? 'text-paper before:absolute before:inset-x-5 before:top-0 before:h-0.5 before:bg-flame'
                    : 'text-muted'
                }`
              }
            >
              <Icono d={item.icono} />
              <span className="leading-none">{item.etiqueta}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}

/** Encabezado estándar de página: título grande, bajada corta, una acción. */
export function Encabezado({ titulo, bajada, accion, className = '' }) {
  return (
    <div className={`mb-6 flex flex-wrap items-end justify-between gap-4 lg:mb-8 ${className}`}>
      <div className="min-w-0">
        <h1 className="text-h1 sm:text-titular">{titulo}</h1>
        {bajada && <p className="mt-2 max-w-[60ch] text-chico leading-relaxed text-muted">{bajada}</p>}
      </div>
      {accion}
    </div>
  );
}
