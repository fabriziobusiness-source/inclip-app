import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { faltaConfiguracion } from './lib/supabase';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { ToastProvider } from './components/ui/Toast';
import Layout from './components/Layout';

import Registro from './pages/auth/Registro';
import Login from './pages/auth/Login';
import Bienvenida from './pages/auth/Bienvenida';
import NuevaClave from './pages/auth/NuevaClave';
import NoEncontrado from './pages/NoEncontrado';

/* ── Carga por rol ───────────────────────────────────────────
   Cada rol baja solo sus pantallas: un editor en el celular no
   descarga el admin, las del emprendedor ni el formulario de
   /unete. Cada rol tiene un index.js que junta sus pantallas en
   un solo pedazo.

   Tras un deploy nuevo, una pestaña que quedó abierta pide pedazos
   que ya no existen. Recargar una vez trae el index nuevo; si
   vuelve a fallar (sin internet), el error sigue su curso.       */
const CLAVE_RECARGA = 'inclip-recarga-pedazo';
function perezosa(importar) {
  return lazy(() =>
    importar().then(
      (modulo) => {
        sessionStorage.removeItem(CLAVE_RECARGA);
        return modulo;
      },
      (error) => {
        if (sessionStorage.getItem(CLAVE_RECARGA)) throw error;
        sessionStorage.setItem(CLAVE_RECARGA, '1');
        window.location.reload();
        return new Promise(() => {});
      }
    )
  );
}

const Unete = perezosa(() => import('./pages/unete/Unete'));

// Una carga por rol: navegar dentro del rol no vuelve a pedir nada.
const delRol = (cargar) => (nombre) => perezosa(() => cargar().then((m) => ({ default: m[nombre] })));
const cliente = delRol(() => import('./pages/cliente'));
const editor = delRol(() => import('./pages/editor'));
const admin = delRol(() => import('./pages/admin'));

const ClienteTrabajos = cliente('Trabajos');
const ClientePublicar = cliente('Publicar');
const ClienteDetalle = cliente('DetalleTrabajo');
const ClientePerfil = cliente('Perfil');

const EditorTrabajos = editor('Trabajos');
const EditorDetalle = editor('DetalleTrabajo');
const EditorPostulaciones = editor('Postulaciones');
const EditorMisTrabajos = editor('MisTrabajos');
const EditorEntregar = editor('Entregar');
const EditorSaldo = editor('Saldo');
const EditorPerfil = editor('Perfil');

const AdminMetricas = admin('Metricas');
const AdminEditores = admin('Editores');
const AdminEmprendedores = admin('Emprendedores');
const AdminTrabajos = admin('Trabajos');
const AdminRetiros = admin('Retiros');

const PerfilPublico = perezosa(() => import('./pages/perfil/PerfilPublico'));

/* ── Pantalla de configuración faltante ──────────────────────
   Sin las variables de entorno la app no puede hablar con nadie.
   Mejor decirlo con letras que dejar una pantalla negra.        */
function FaltanVariables() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-5">
      <div className="card max-w-md p-6">
        <h1 className="text-h3 font-bold tight">Falta configurar Supabase</h1>
        <p className="mt-2 text-chico leading-relaxed text-muted">
          Crea un archivo <code className="text-flame">.env</code> a partir de{' '}
          <code className="text-flame">.env.example</code> con{' '}
          <code className="text-flame">VITE_SUPABASE_URL</code> y{' '}
          <code className="text-flame">VITE_SUPABASE_ANON_KEY</code>, y vuelve a arrancar el servidor.
        </p>
        <p className="mt-3 text-etiqueta text-muted">
          En Netlify van en <strong className="text-paper">Site settings → Environment variables</strong>.
        </p>
      </div>
    </main>
  );
}

function Cargando() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-5" aria-busy="true">
      <div className="w-full max-w-md space-y-3">
        <div className="skeleton h-8 w-40" />
        <div className="skeleton h-28 w-full" />
        <div className="skeleton h-28 w-full" />
      </div>
    </div>
  );
}

/* ── Puerta de entrada ───────────────────────────────────────
   Decide en un solo sitio qué ve cada persona según su sesión,
   su rol y lo que le falta del perfil. Si esta lógica se
   repartiera por las pantallas, cada nueva pantalla sería otra
   oportunidad de olvidarse una comprobación.                   */
function Privado({ rolesPermitidos }) {
  const { sesion, perfil, rol, cargando, perfilBasicoListo } = useAuth();
  const location = useLocation();

  if (cargando) return <Cargando />;

  if (!sesion) {
    return <Navigate to="/entrar" replace state={{ desde: location.pathname }} />;
  }

  // El perfil lo crea un trigger; en el primer parpadeo puede no haber llegado.
  if (!perfil) return <Cargando />;

  // Paso 2 pendiente: nombre y rol.
  if (!perfilBasicoListo) {
    return <Navigate to="/bienvenida" replace />;
  }

  if (rolesPermitidos && !rolesPermitidos.includes(rol)) {
    return <Navigate to={inicioDe(rol)} replace />;
  }

  return <Layout />;
}

export function inicioDe(rol) {
  if (rol === 'editor') return '/editor/trabajos';
  if (rol === 'admin') return '/admin/metricas';
  if (rol === 'cliente') return '/cliente/trabajos';
  return '/entrar';
}

function RaizRedirigida() {
  const { sesion, rol, cargando, perfilBasicoListo } = useAuth();
  if (cargando) return <Cargando />;
  if (!sesion) return <Navigate to="/entrar" replace />;
  if (!perfilBasicoListo) return <Navigate to="/bienvenida" replace />;
  return <Navigate to={inicioDe(rol)} replace />;
}

/* Registro y login no se le muestran a quien ya entró. */
function SoloInvitados({ children }) {
  const { sesion, cargando, rol, perfilBasicoListo } = useAuth();
  if (cargando) return <Cargando />;
  if (sesion) return <Navigate to={perfilBasicoListo ? inicioDe(rol) : '/bienvenida'} replace />;
  return children;
}

function PasoBienvenida() {
  const { sesion, cargando, rol, perfilBasicoListo } = useAuth();
  if (cargando) return <Cargando />;
  if (!sesion) return <Navigate to="/entrar" replace />;
  if (perfilBasicoListo) return <Navigate to={inicioDe(rol)} replace />;
  return <Bienvenida />;
}

export default function App() {
  if (faltaConfiguracion) return <FaltanVariables />;

  return (
    <AuthProvider>
      <ToastProvider>
        {/* Las pantallas con barra cargan dentro del Layout, que tiene su
            propio Suspense; este cubre /unete. */}
        <Suspense fallback={<Cargando />}>
        <Routes>
          <Route path="/" element={<RaizRedirigida />} />

          <Route path="/registro" element={<SoloInvitados><Registro /></SoloInvitados>} />
          <Route path="/entrar" element={<SoloInvitados><Login /></SoloInvitados>} />
          <Route path="/bienvenida" element={<PasoBienvenida />} />
          <Route path="/nueva-clave" element={<NuevaClave />} />

          {/* Formulario de campaña para editores. Sin guardia: decide solo
              qué mostrar según haya sesión, rol y solicitud enviada. */}
          <Route path="/unete" element={<Unete />} />

          {/* ── Emprendedor ── */}
          <Route element={<Privado rolesPermitidos={['cliente']} />}>
            <Route path="/cliente/trabajos" element={<ClienteTrabajos />} />
            <Route path="/cliente/publicar" element={<ClientePublicar />} />
            <Route path="/cliente/trabajos/:id" element={<ClienteDetalle />} />
            <Route path="/cliente/perfil" element={<ClientePerfil />} />
          </Route>

          {/* ── Editor ── */}
          <Route element={<Privado rolesPermitidos={['editor']} />}>
            <Route path="/editor/trabajos" element={<EditorTrabajos />} />
            <Route path="/editor/trabajos/:id" element={<EditorDetalle />} />
            <Route path="/editor/postulaciones" element={<EditorPostulaciones />} />
            <Route path="/editor/mis-trabajos" element={<EditorMisTrabajos />} />
            <Route path="/editor/entregar/:id" element={<EditorEntregar />} />
            <Route path="/editor/saldo" element={<EditorSaldo />} />
            <Route path="/editor/perfil" element={<EditorPerfil />} />
          </Route>

          {/* ── Admin ── */}
          <Route element={<Privado rolesPermitidos={['admin']} />}>
            <Route path="/admin/metricas" element={<AdminMetricas />} />
            <Route path="/admin/editores" element={<AdminEditores />} />
            <Route path="/admin/emprendedores" element={<AdminEmprendedores />} />
            <Route path="/admin/trabajos" element={<AdminTrabajos />} />
            <Route path="/admin/retiros" element={<AdminRetiros />} />
          </Route>

          {/* ── Perfil público: lo abre cualquiera con sesión ── */}
          <Route element={<Privado />}>
            <Route path="/editor/perfil/:id" element={<PerfilPublico />} />
          </Route>

          <Route path="*" element={<NoEncontrado />} />
        </Routes>
        </Suspense>
      </ToastProvider>
    </AuthProvider>
  );
}
