import { Fragment, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase, mensajeDeError, URL_APP } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { subirImagen } from '../../lib/imagenes';
import { normalizarUrl, dominioDe } from '../../lib/formato';
import { GRUPO_EDITORES, IMAGENES, MARCA, PRUEBA_EDICION } from '../../config';
import Button from '../../components/ui/Button';
import Aviso from '../../components/ui/Aviso';
import { PREGUNTAS, REQUISITOS_CLAVE, claveValida, sugerenciaCorreo } from './preguntas';

/* ══════════════════════════════════════════════════════════════
   /unete · formulario de campaña para editores

   Una pregunta por pantalla, y al final se crea la cuenta con el
   perfil completo. Decisiones que no conviene deshacer sin pensar:

   · La contraseña la elige la persona en la última pregunta. Nada
     de contraseñas genéricas: quien conociera la genérica entraría
     a la cuenta de cualquiera sabiendo su correo.
   · Primero se crea la cuenta y se guarda el perfil; recién después
     aparece el botón del grupo. Si la persona se va a WhatsApp, su
     cuenta ya existe.
   · Las respuestas se guardan en este navegador mientras avanza.
     Si se cae el internet o cierra la pestaña, sigue donde quedó.
     La contraseña y la foto nunca se guardan ahí.
   · El formulario vive en la app y no en la landing porque la
     sesión de Supabase se guarda por dominio: creada en la landing,
     la persona llegaría a la app sin sesión.
   ══════════════════════════════════════════════════════════════ */

const CLAVE_BORRADOR = 'inclip:solicitud-ingreso:v1';
const CLAVE_GRUPO = 'inclip:grupo-editores:unido';
const LETRAS = 'ABCDEFGHIJKLMNOP';

const PARAMS_ORIGEN = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'ref'];

function leerBorrador() {
  try {
    const b = JSON.parse(localStorage.getItem(CLAVE_BORRADOR) || 'null');
    if (b && typeof b === 'object' && b.r && typeof b.r === 'object') return b;
  } catch {
    /* sin almacenamiento: se empieza de cero */
  }
  return null;
}

function guardarBorrador(b) {
  try {
    localStorage.setItem(CLAVE_BORRADOR, JSON.stringify(b));
  } catch {
    /* modo privado o almacenamiento lleno: el formulario sigue igual */
  }
}

function borrarBorrador() {
  try {
    localStorage.removeItem(CLAVE_BORRADOR);
  } catch {
    /* nada que borrar */
  }
}

function leerOrigen() {
  const params = new URLSearchParams(window.location.search);
  const origen = {};
  PARAMS_ORIGEN.forEach((k) => {
    const v = params.get(k);
    if (v) origen[k] = v.slice(0, 120);
  });
  return origen;
}

const reduceMovimiento = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Deja solo los 8 dígitos del celular, aunque peguen "+591 7xx xx xxx". */
function soloCelular(valor) {
  let d = String(valor || '').replace(/\D/g, '');
  if (d.length > 8 && d.startsWith('591')) d = d.slice(3);
  return d.slice(0, 8);
}

function montoLimpio(valor) {
  const n = Number(String(valor || '').replace(',', '.'));
  return Number.isFinite(n) ? String(Math.round(n * 100) / 100) : null;
}

function plataformaDe(url) {
  const u = normalizarUrl(url);
  if (!u) return null;
  if (/youtube\.com|youtu\.be/i.test(u)) return 'YouTube';
  if (/tiktok\.com/i.test(u)) return 'TikTok';
  if (/instagram\.com/i.test(u)) return 'Instagram';
  if (/drive\.google\.com/i.test(u)) return 'Google Drive';
  return dominioDe(u);
}

/* ── Piezas de texto animado ─────────────────────────────────── */

/** Divide un texto en palabras que suben una tras otra. El texto sigue
    siendo texto: el lector de pantalla lo lee entero y normal. */
function Palabras({ texto, desde = 0 }) {
  return String(texto)
    .split(' ')
    .map((palabra, k) => (
      <Fragment key={k}>
        <span className="unete-palabra" style={{ '--i': desde + k }}>
          {palabra}
        </span>{' '}
      </Fragment>
    ));
}

function Eslabones({ className = '' }) {
  return (
    <svg viewBox="0 0 100 77.36" className={className} aria-hidden="true">
      <path
        className="eslabon-a"
        fill="currentColor"
        d="M33.68 0L46.74 13.07L39.08 20.73L33.88 15.53L10.71 38.7L33.9 61.89L57.2 38.59L53.24 34.63L60.72 27.16L72.29 38.73L33.68 77.34L0 43.66L0 33.68Z"
      />
      <path
        className="eslabon-b"
        fill="currentColor"
        d="M66.32 77.36L53.26 64.3L60.92 56.63L66.12 61.83L89.29 38.66L66.1 15.47L42.8 38.77L46.76 42.73L39.28 50.2L27.71 38.63L66.32 0.02L100 33.7L100 43.68Z"
      />
    </svg>
  );
}

const IconoCheck = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.2 4.2L19 7" />
  </svg>
);

const IconoFlecha = ({ atras = false, className = '' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={atras ? 'M19 12H5M11 6l-6 6 6 6' : 'M5 12h14M13 6l6 6-6 6'} />
  </svg>
);

const IconoOjo = ({ abierto }) => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
    {!abierto && <path d="M4 4l16 16" />}
  </svg>
);

const IconoChat = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 11.5a8.4 8.4 0 01-12.3 7.5L3 21l2-5.4A8.5 8.5 0 1121 11.5z" />
  </svg>
);

/* ══════════════════════════════════════════════════════════════ */

export default function Unete() {
  const { sesion, perfil, editor, rol, cargando, refrescar, salir } = useAuth();

  const [borradorInicial] = useState(leerBorrador);
  const [r, setR] = useState(() => borradorInicial?.r || {});
  const [indice, setIndice] = useState(() => borradorInicial?.indice || 0);
  const [origen] = useState(() => ({ ...(borradorInicial?.origen || {}), ...leerOrigen() }));
  const [fase, setFase] = useState('cargando');
  const [dir, setDir] = useState('adelante');
  const [error, setError] = useState('');

  const [foto, setFoto] = useState(null);
  const [fotoVista, setFotoVista] = useState(null);
  const [clave, setClave] = useState('');
  const [verClave, setVerClave] = useState(false);
  const [cuentaExistente, setCuentaExistente] = useState(false);
  const [trampa, setTrampa] = useState('');

  const [pasoEnvio, setPasoEnvio] = useState('');
  const [errorEnvio, setErrorEnvio] = useState('');
  const [sinFoto, setSinFoto] = useState(false);
  const [pruebaGuardada, setPruebaGuardada] = useState(false);

  const tarjetaRef = useRef(null);
  const campoRef = useRef(null);
  const moviendo = useRef(false);
  const avanceAuto = useRef(null);
  const refrescarRef = useRef(refrescar);
  refrescarRef.current = refrescar;
  const tituloId = useId();

  useEffect(() => {
    const anterior = document.title;
    document.title = `Únete como editor · ${MARCA.NOMBRE}`;
    return () => {
      document.title = anterior;
    };
  }, []);

  /* ── ¿Quién llega? ───────────────────────────────────────────
     Sin sesión: formulario completo. Editor sin solicitud: el mismo
     formulario sin las preguntas de cuenta. Emprendedor o admin: no
     se mezcla un rol con otro. Editor que ya envió: pantalla final. */
  useEffect(() => {
    if (cargando || fase !== 'cargando') return;
    let vivo = true;
    (async () => {
      if (!sesion) return setFase('intro');
      if (rol === 'cliente' || rol === 'admin') return setFase('bloqueado');
      const { data } = await supabase
        .from('solicitudes_ingreso')
        .select('perfil_id, quiere_prueba')
        .eq('perfil_id', sesion.user.id)
        .maybeSingle();
      if (!vivo) return;
      setPruebaGuardada(Boolean(data?.quiere_prueba));
      setFase(data ? 'enviada' : 'intro');
    })();
    return () => {
      vivo = false;
    };
  }, [cargando, sesion, rol, fase]);

  const lista = useMemo(
    () => PREGUNTAS.filter((q) => (!q.cuenta || !sesion) && (!q.cuando || q.cuando(r))),
    [r, sesion]
  );
  const total = lista.length;
  const i = Math.min(indice, total - 1);
  const p = lista[i];
  const esUltima = i === total - 1;

  /* ── Borrador ─────────────────────────────────────────────── */
  useEffect(() => {
    if (fase !== 'preguntas') return;
    guardarBorrador({ v: 1, r, indice: i, origen });
  }, [r, i, origen, fase]);

  useEffect(() => () => clearTimeout(avanceAuto.current), []);

  useEffect(() => {
    if (!foto) {
      setFotoVista(null);
      return undefined;
    }
    const url = URL.createObjectURL(foto);
    setFotoVista(url);
    return () => URL.revokeObjectURL(url);
  }, [foto]);

  const actualizar = useCallback((id, valor) => {
    setR((prev) => ({ ...prev, [id]: valor }));
    setError('');
    // Otro correo es otra cuenta: vuelve a intentar crearla desde cero.
    if (id === 'correo') setCuentaExistente(false);
  }, []);

  /* ── Moverse entre preguntas ─────────────────────────────────
     La pregunta que se va sale hacia arriba; la que llega entra desde
     abajo, con el título palabra por palabra. Hacia atrás, al revés. */
  const irA = useCallback((nuevo, direccion) => {
    if (moviendo.current) return;
    clearTimeout(avanceAuto.current);
    setError('');
    const el = tarjetaRef.current;
    const cambiar = () => {
      setDir(direccion);
      setIndice(nuevo);
      moviendo.current = false;
    };
    if (!el || !el.animate || reduceMovimiento()) return cambiar();

    moviendo.current = true;
    const salida = el.animate(
      [
        { opacity: 1, transform: 'none' },
        { opacity: 0, transform: `translateY(${direccion === 'adelante' ? -28 : 28}px)` },
      ],
      { duration: 190, easing: 'cubic-bezier(.7, 0, .84, 0)', fill: 'forwards' }
    );
    let hecho = false;
    const fin = () => {
      if (hecho) return;
      hecho = true;
      cambiar();
    };
    salida.finished.then(fin, fin);
    setTimeout(fin, 400); // si la pestaña está oculta, la animación no termina nunca
  }, []);

  // Al llegar una pregunta: arriba de todo y el foco donde se escribe.
  useEffect(() => {
    if (fase !== 'preguntas') return;
    window.scrollTo(0, 0);
    const id = requestAnimationFrame(() => {
      const el = tarjetaRef.current;
      if (!el) return;
      const campo = el.querySelector('input:not([type=file]):not([tabindex="-1"]), textarea');
      (campo || el.querySelector('h1'))?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(id);
  }, [i, fase]);

  function validarActual() {
    if (!p) return null;
    if (p.tipo === 'clave') {
      if (cuentaExistente) return clave ? null : 'Escribe tu contraseña.';
      return claveValida(clave) ? null : 'Tu contraseña todavía no cumple los requisitos.';
    }
    if (p.tipo === 'foto') return null;
    const v = r[p.id];
    if (p.tipo === 'eleccion') return v ? null : 'Elige una opción.';
    if (p.tipo === 'multiple') return v?.length ? null : 'Marca al menos una.';
    if (p.opcional && !String(v ?? '').trim()) return null;
    return p.validar ? p.validar(v, r) : null;
  }

  function continuar() {
    if (moviendo.current || !p) return;
    const err = validarActual();
    if (err) {
      setError(err);
      // Sacude el campo sin volver a montarlo: así no pierde el foco y en el
      // celular no se cierra el teclado.
      if (!reduceMovimiento()) {
        campoRef.current?.animate(
          [
            { transform: 'none' },
            { transform: 'translateX(-6px)' },
            { transform: 'translateX(5px)' },
            { transform: 'translateX(-3px)' },
            { transform: 'none' },
          ],
          { duration: 360, easing: 'ease-out' }
        );
      }
      return;
    }
    if (esUltima) {
      enviar();
      return;
    }
    irA(i + 1, 'adelante');
  }

  function atras() {
    if (i === 0) {
      setFase('intro');
      return;
    }
    irA(i - 1, 'atras');
  }

  function elegir(valor) {
    actualizar(p.id, valor);
    clearTimeout(avanceAuto.current);
    // Una elección de un toque no pide un segundo toque. La última
    // pregunta sí espera el botón: ahí se crea la cuenta.
    if (esUltima) return;
    const siguiente = i + 1;
    avanceAuto.current = setTimeout(() => irA(siguiente, 'adelante'), reduceMovimiento() ? 0 : 280);
  }

  function alternar(valor) {
    const actual = r[p.id] || [];
    let nuevo;
    if (actual.includes(valor)) nuevo = actual.filter((x) => x !== valor);
    else if (p.exclusiva && valor === p.exclusiva) nuevo = [valor];
    else nuevo = [...actual.filter((x) => x !== p.exclusiva), valor];
    actualizar(p.id, nuevo);
  }

  // Teclado: Enter avanza, las letras eligen. Refs para no releer estado viejo.
  const teclado = useRef({});
  teclado.current = { continuar, elegir, alternar, p };
  useEffect(() => {
    if (fase !== 'preguntas') return undefined;
    const alTeclear = (e) => {
      const t = e.target;
      const { p: q } = teclado.current;
      if (e.key === 'Enter') {
        if (t?.tagName === 'TEXTAREA' && !(e.metaKey || e.ctrlKey)) return;
        if (t?.tagName === 'BUTTON' || t?.tagName === 'A') return;
        e.preventDefault();
        teclado.current.continuar();
        return;
      }
      const escribiendo = t?.tagName === 'INPUT' || t?.tagName === 'TEXTAREA';
      if (escribiendo || e.metaKey || e.ctrlKey || e.altKey || !q?.opciones) return;
      const op = q.opciones[LETRAS.indexOf(e.key.toUpperCase())];
      if (!op || e.key.length !== 1) return;
      e.preventDefault();
      if (q.tipo === 'eleccion') teclado.current.elegir(op.valor);
      else teclado.current.alternar(op.valor);
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [fase]);

  function empezar() {
    // Quien ya tiene sesión de editor no vuelve a escribir lo que ya dio.
    if (sesion && perfil) {
      setR((prev) => ({
        ...prev,
        nombre: prev.nombre || perfil.nombre || '',
        ciudad: prev.ciudad || perfil.ciudad || undefined,
        redes: prev.redes || perfil.handle_redes || '',
        whatsapp: prev.whatsapp || soloCelular(editor?.whatsapp),
      }));
    }
    setDir('adelante');
    setFase('preguntas');
  }

  function empezarDeNuevo() {
    borrarBorrador();
    setR({});
    setIndice(0);
    setFoto(null);
    setClave('');
    setCuentaExistente(false);
    empezar();
  }

  function volverAClave(mensaje) {
    const k = lista.findIndex((q) => q.tipo === 'clave');
    setDir('atras');
    setIndice(k >= 0 ? k : i);
    setFase('preguntas');
    setError(mensaje);
  }

  /* ── Crear la cuenta y guardar el perfil ─────────────────────── */
  async function enviar() {
    // Un bot llenó el campo invisible: se le muestra el final y no se crea nada.
    if (trampa) {
      setFase('listo');
      return;
    }

    setErrorEnvio('');
    setFase('enviando');
    try {
      const nombre = String(r.nombre || '').trim().slice(0, 60);
      let uid = sesion?.user?.id || null;

      if (!uid) {
        setPasoEnvio('Creando tu cuenta');
        const correo = String(r.correo || '').trim().toLowerCase();
        let entro = null;

        if (!cuentaExistente) {
          const { data, error: err } = await supabase.auth.signUp({
            email: correo,
            password: clave,
            options: {
              // El trigger de la base convierte esto en un perfil de editor.
              data: { tipo: 'editor', full_name: nombre },
              emailRedirectTo: `${URL_APP}/unete`,
            },
          });
          const yaExiste =
            (err && /already|registered|exists/i.test(`${err.code || ''} ${err.message || ''}`)) ||
            (!err && data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0);
          if (err && !yaExiste) throw err;

          if (!yaExiste) {
            if (!data.session) {
              // Con la confirmación de correo activa no hay sesión todavía.
              // Las respuestas quedan en este navegador hasta que vuelva.
              setFase('confirmar');
              return;
            }
            entro = data.user;
          }
        }

        if (!entro) {
          // El correo ya tenía cuenta: se prueba entrar con la contraseña
          // que escribió. Si es la suya, sigue sin volver a registrarse.
          const { data, error: err } = await supabase.auth.signInWithPassword({ email: correo, password: clave });
          if (err) {
            // La primera vez no es un error de la persona: recién ahora sabe
            // que el correo ya tenía cuenta. La pantalla cambia de pregunta.
            volverAClave(cuentaExistente ? 'Esa no es la contraseña de esa cuenta. Prueba de nuevo o usa otro correo.' : '');
            setCuentaExistente(true);
            setClave('');
            return;
          }
          entro = data.user;
        }
        uid = entro.id;
      }

      setPasoEnvio('Guardando tu perfil');

      let fotoUrl = null;
      if (foto) {
        try {
          fotoUrl = await subirImagen('avatares', uid, foto);
        } catch {
          // Sin foto igual se crea todo. La sube después desde su perfil.
        }
      }
      setSinFoto(!fotoUrl && !perfil?.foto_url);

      const preguntasGuardables = PREGUNTAS.filter(
        (q) => !q.cuenta && q.tipo !== 'foto' && (!q.cuando || q.cuando(r))
      );
      const respuestas = {};
      preguntasGuardables.forEach((q) => {
        let v = r[q.id];
        if (q.tipo === 'numero') v = montoLimpio(v);
        if (q.tipo === 'links') v = (v || []).map(normalizarUrl).filter(Boolean).slice(0, 3);
        if (typeof v === 'string') v = v.trim();
        if (v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && !v.length)) respuestas[q.id] = v;
      });
      respuestas.origen = origen;

      const preguntaIa = PREGUNTAS.find((q) => q.id === 'ia');
      const herramientas = (r.ia || [])
        .filter((v) => v !== preguntaIa.exclusiva)
        .map((v) => preguntaIa.opciones.find((o) => o.valor === v)?.etiqueta)
        .filter(Boolean)
        .join(', ');

      const { error: errRpc } = await supabase.rpc('enviar_solicitud_ingreso', {
        p_nombre: nombre,
        p_whatsapp: `+591${soloCelular(r.whatsapp)}`,
        p_ciudad: r.ciudad || null,
        p_redes: String(r.redes || '').trim() || null,
        p_modalidades: r.modalidades || [],
        p_especialidad: r.especialidad || null,
        p_herramientas: herramientas || null,
        p_capacidad: parseInt(r.capacidad, 10) || null,
        p_portafolio: respuestas.portafolio || [],
        p_foto_url: fotoUrl,
        p_respuestas: respuestas,
      });
      if (errRpc) throw errRpc;

      borrarBorrador();
      await refrescarRef.current?.();
      setFase('listo');
    } catch (err) {
      setErrorEnvio(mensajeDeError(err));
      setFase('error');
    }
  }

  async function cerrarSesion() {
    await salir();
    setFase('intro');
  }

  /* ── Pantallas ───────────────────────────────────────────── */

  if (fase === 'cargando') {
    return (
      <Marco>
        <div className="mx-auto w-full max-w-[560px] space-y-3 pt-16" aria-busy="true">
          <div className="skeleton h-4 w-32" />
          <div className="skeleton h-12 w-full" />
          <div className="skeleton h-24 w-full" />
        </div>
      </Marco>
    );
  }

  if (fase === 'intro') {
    const hayBorrador = Object.keys(r).length > 0;
    return (
      <Marco>
        <div className="unete-pregunta mx-auto w-full max-w-[560px] pt-10 sm:pt-16" data-dir="adelante">
          <Eslabones className="unete-logo h-12 w-auto text-flame" />
          <p className="unete-seccion mt-8">Convocatoria de editores · Bolivia</p>
          <h1 className="unete-titulo mt-3 text-[34px] leading-[1.05] sm:text-[44px]">
            <Palabras texto="Editas bien." />
            <span className="text-flame">
              <Palabras texto="Te falta quien te pague bien." desde={2} />
            </span>
          </h1>
          <p className="mt-5 text-[16px] leading-relaxed text-muted">
            En Inclip el cliente publica cuánto paga y tú aceptas ese precio o mandas tu contraoferta.
            {sesion
              ? ' Ya tienes cuenta: solo faltan tus respuestas para que revisemos tu perfil.'
              : ' Responde unas preguntas y al final creas tu cuenta, con tu perfil listo para que lo revisemos.'}
          </p>

          <ul className="mt-7 space-y-3 border-t border-line pt-6 text-[15px]">
            {[
              'Unos 5 minutos, una pregunta a la vez.',
              'Solo celulares de Bolivia (+591).',
              'No prometemos ingresos: dependen de los trabajos que tomes y del precio que propongas.',
            ].map((t, k) => (
              <li key={t} className="unete-opcion flex gap-3" style={{ '--i': k }}>
                <IconoCheck className="mt-0.5 h-5 w-5 shrink-0 text-flame" />
                <span>{t}</span>
              </li>
            ))}
          </ul>

          <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Button tamano="lg" onClick={empezar} className="w-full sm:w-auto">
              {hayBorrador ? 'Seguir donde quedé' : 'Empezar'}
              <IconoFlecha className="h-5 w-5" />
            </Button>
            {hayBorrador && (
              <button type="button" onClick={empezarDeNuevo} className="text-[14px] text-muted hover:text-paper hover:underline">
                Empezar de nuevo
              </button>
            )}
          </div>

          {!sesion && (
            <p className="mt-8 text-[14px] text-muted">
              ¿Ya tienes cuenta?{' '}
              <Link to="/entrar" className="font-bold text-flame hover:underline">
                Entrar
              </Link>
            </p>
          )}
        </div>
      </Marco>
    );
  }

  if (fase === 'bloqueado') {
    return (
      <Marco>
        <div className="unete-pregunta mx-auto w-full max-w-[560px] pt-16" data-dir="adelante">
          <h1 className="text-[28px] leading-tight">Tienes la sesión abierta como {rol === 'admin' ? 'admin' : 'emprendedor'}.</h1>
          <p className="mt-4 text-[16px] leading-relaxed text-muted">
            Una cuenta tiene un solo rol. Para postular como editor, cierra sesión y usa otro correo.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={cerrarSesion}>Cerrar sesión</Button>
            <Button variante="ghost" to="/">
              Ir a mi panel
            </Button>
          </div>
        </div>
      </Marco>
    );
  }

  if (fase === 'enviando') {
    return (
      <Marco>
        <div className="mx-auto flex w-full max-w-[560px] flex-col items-start pt-24" role="status" aria-live="polite">
          <Eslabones className="unete-trabajando h-12 w-auto text-flame" />
          <p className="mt-6 text-[22px] font-black tight">{pasoEnvio || 'Un momento'}…</p>
          <p className="mt-2 text-[15px] text-muted">No cierres esta pantalla.</p>
        </div>
      </Marco>
    );
  }

  if (fase === 'confirmar') {
    return (
      <Marco>
        <div className="unete-pregunta mx-auto w-full max-w-[560px] pt-16" data-dir="adelante">
          <h1 className="text-[30px] leading-tight">Revisa tu correo.</h1>
          <p className="mt-4 text-[16px] leading-relaxed text-muted">
            Te enviamos un link a <strong className="text-paper">{r.correo}</strong> para confirmar tu cuenta. Ábrelo
            desde este mismo celular: tus respuestas quedaron guardadas aquí y al volver solo tocas enviar.
          </p>
          <p className="mt-4 text-[14px] text-muted">Si no lo ves en unos minutos, busca en spam.</p>
        </div>
      </Marco>
    );
  }

  if (fase === 'error') {
    return (
      <Marco>
        <div className="unete-pregunta mx-auto w-full max-w-[560px] pt-16" data-dir="adelante">
          <h1 className="text-[28px] leading-tight">No pudimos terminar.</h1>
          <Aviso tipo="error" className="mt-5">
            {errorEnvio}
          </Aviso>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">
            Tus respuestas siguen guardadas. Si la cuenta alcanzó a crearse, reintentar no crea otra.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={enviar}>Reintentar</Button>
            <Button
              variante="ghost"
              onClick={() => {
                setDir('atras');
                setFase('preguntas');
              }}
            >
              Revisar respuestas
            </Button>
          </div>
        </div>
      </Marco>
    );
  }

  if (fase === 'listo' || fase === 'enviada') {
    return (
      <PantallaFinal
        nombre={r.nombre || perfil?.nombre}
        yaEnviada={fase === 'enviada'}
        aprobado={editor?.estado === 'aprobado'}
        sinFoto={sinFoto}
        quierePrueba={fase === 'enviada' ? pruebaGuardada : r.prueba === 'si'}
      />
    );
  }

  /* ── Preguntas ───────────────────────────────────────────── */
  const valor = r[p.id];
  const deCuentaExistente = p.tipo === 'clave' && cuentaExistente;
  const tituloPregunta = deCuentaExistente ? 'Ese correo ya tiene cuenta. Escribe su contraseña' : p.titulo;
  const idError = `${tituloId}-error`;
  const progreso = Math.round((i / total) * 100);

  let etiquetaBoton = 'Continuar';
  if (esUltima) etiquetaBoton = sesion ? 'Enviar solicitud' : cuentaExistente ? 'Entrar y enviar' : 'Crear mi cuenta';
  else if (p.tipo === 'foto') etiquetaBoton = foto ? 'Continuar' : 'Subir después';
  else if (p.opcional && !String(valor ?? '').trim()) etiquetaBoton = 'Saltar';

  return (
    <Marco
      encabezado={
        <>
          <div className="flex items-center justify-between gap-4 text-[13px]">
            <span key={p.seccion} className="unete-seccion unete-aparece">
              {p.seccion}
            </span>
            <span className="num text-muted">
              {i + 1} / {total}
            </span>
          </div>
          <div
            className="unete-progreso mt-3"
            role="progressbar"
            aria-label="Avance del formulario"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progreso}
          >
            <span style={{ width: `${Math.max(progreso, 2)}%` }} />
          </div>
        </>
      }
    >
      <div
        key={p.id}
        ref={tarjetaRef}
        className="unete-pregunta mx-auto w-full max-w-[560px] pt-8 sm:pt-14"
        data-dir={dir}
      >
        <h1 id={tituloId} tabIndex={-1} className="unete-titulo text-[27px] leading-[1.12] outline-none sm:text-[34px]">
          <Palabras texto={tituloPregunta} />
        </h1>
        {deCuentaExistente ? (
          <p className="unete-aparece mt-3 text-[15px] leading-relaxed text-muted">
            Con esa contraseña entras y se envía tu solicitud. Si no la recuerdas, recupérala desde{' '}
            <Link to="/entrar" className="font-bold text-flame hover:underline">
              Entrar
            </Link>{' '}
            y vuelve aquí: tus respuestas quedan guardadas. Si el correo no es tuyo, vuelve atrás y usa otro.
          </p>
        ) : (
          p.ayuda && <p className="unete-aparece mt-3 text-[15px] leading-relaxed text-muted">{p.ayuda}</p>
        )}

        <div ref={campoRef} className="mt-7">
          <Campo
            p={p}
            valor={valor}
            actualizar={actualizar}
            elegir={elegir}
            alternar={alternar}
            tituloId={tituloId}
            idError={error ? idError : undefined}
            foto={foto}
            fotoVista={fotoVista}
            setFoto={setFoto}
            setError={setError}
            clave={clave}
            setClave={setClave}
            verClave={verClave}
            setVerClave={setVerClave}
            cuentaExistente={cuentaExistente}
            trampa={trampa}
            setTrampa={setTrampa}
          />
        </div>

        {error && (
          <p id={idError} role="alert" className="mt-3 text-[14px] text-rojo">
            {error}
          </p>
        )}

        {/* Los botones van debajo del campo, no fijos al pie: abajo los tapa
            la marca de Netlify y, en el celular, el teclado. */}
        <div className="mt-8 flex items-center justify-between gap-3">
          <Button variante="ghost" onClick={atras} aria-label="Pregunta anterior" className="px-4">
            <IconoFlecha atras className="h-5 w-5" />
            <span className="hidden sm:inline">Atrás</span>
          </Button>
          <div className="flex items-center gap-4">
            <span className="hidden text-[12.5px] text-muted md:inline">
              o presiona <kbd className="font-bold text-paper">Enter ↵</kbd>
            </span>
            <Button onClick={continuar} className="min-w-[9.5rem]">
              {etiquetaBoton}
              {!esUltima && <IconoFlecha className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </div>
    </Marco>
  );
}

/* ── Marco de página ─────────────────────────────────────────── */
function Marco({ encabezado, pie, children }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 border-b border-line bg-ink/90 backdrop-blur-md">
        <div className="mx-auto w-full max-w-[640px] px-5 py-3.5">
          <div className={`flex items-center gap-2 ${encabezado ? 'mb-3' : ''}`}>
            <img src="/logo-inclip.webp" alt="" width="24" height="19" className="h-5 w-auto" />
            <span className="text-[15px] font-bold tight">{MARCA.NOMBRE}</span>
          </div>
          {encabezado}
        </div>
      </header>

      <main className="flex-1 px-5 pb-10">{children}</main>

      {pie && (
        <footer className="sticky bottom-0 z-20 border-t border-line bg-ink/95 backdrop-blur-md">
          <div className="mx-auto w-full max-w-[640px] px-5 py-3.5">{pie}</div>
        </footer>
      )}
    </div>
  );
}

/* ── Campos, uno por tipo de pregunta ────────────────────────── */
function Campo(props) {
  const { p, valor, actualizar, elegir, alternar, tituloId, idError } = props;
  const aria = { 'aria-labelledby': tituloId, 'aria-describedby': idError, 'aria-invalid': idError ? 'true' : undefined };

  switch (p.tipo) {
    case 'texto':
      return (
        <input
          type="text"
          className="field unete-campo"
          value={valor || ''}
          onChange={(e) => actualizar(p.id, e.target.value)}
          placeholder={p.placeholder}
          autoComplete={p.autocompletar || 'off'}
          maxLength={80}
          {...aria}
        />
      );

    case 'telefono':
      return (
        <div className="flex items-stretch">
          <span className="num flex items-center border border-r-0 border-line2 bg-ink3 px-4 text-[18px] font-bold" aria-hidden="true">
            +591
          </span>
          <input
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            className="field unete-campo num rounded-l-none"
            value={valor || ''}
            onChange={(e) => actualizar(p.id, soloCelular(e.target.value))}
            placeholder="7XXXXXXX"
            {...aria}
          />
        </div>
      );

    case 'eleccion':
    case 'multiple': {
      const multiple = p.tipo === 'multiple';
      const columnas = p.columnas === 3 ? 'grid-cols-3' : p.columnas === 2 ? 'grid-cols-2' : 'grid-cols-1';
      return (
        <div role="group" aria-labelledby={tituloId} className={`grid gap-2 ${columnas}`}>
          {p.opciones.map((o, k) => {
            const activo = multiple ? (valor || []).includes(o.valor) : valor === o.valor;
            return (
              <button
                key={o.valor}
                type="button"
                aria-pressed={activo}
                onClick={() => (multiple ? alternar(o.valor) : elegir(o.valor))}
                style={{ '--i': k }}
                className={`unete-opcion unete-eleccion flex min-h-[52px] items-center gap-3 border px-4 py-3 text-left transition-colors ${
                  activo ? 'border-flame bg-flame/10' : 'border-line2 bg-paper/[0.02] hover:border-paper/30 hover:bg-paper/[0.04]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`num hidden h-6 w-6 shrink-0 items-center justify-center border text-[11px] font-bold sm:inline-flex ${
                    activo ? 'border-flame bg-flame text-ink' : 'border-line2 text-muted'
                  }`}
                >
                  {LETRAS[k]}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15.5px] font-bold leading-snug">{o.etiqueta}</span>
                  {o.descripcion && <span className="mt-1 block text-[13.5px] leading-snug text-muted">{o.descripcion}</span>}
                </span>
                <IconoCheck className={`h-5 w-5 shrink-0 text-flame transition-opacity ${activo ? 'opacity-100' : 'opacity-0'}`} />
              </button>
            );
          })}
          {multiple && (
            <p className="col-span-full mt-1 text-[13px] text-muted">Puedes marcar varias.</p>
          )}
        </div>
      );
    }

    case 'links': {
      const lista = valor || [];
      return (
        <div className="space-y-3">
          {[0, 1, 2].map((k) => {
            const texto = lista[k] || '';
            const plataforma = texto.trim() ? plataformaDe(texto) : null;
            return (
              <div key={k}>
                <input
                  type="url"
                  inputMode="url"
                  autoComplete="off"
                  className="field unete-campo"
                  value={texto}
                  onChange={(e) => {
                    const nueva = [...lista];
                    nueva[k] = e.target.value;
                    actualizar(p.id, nueva);
                  }}
                  placeholder={k === 0 ? 'https://www.tiktok.com/@tu_usuario/video/…' : 'Otro link (opcional)'}
                  aria-label={k === 0 ? 'Link de un trabajo tuyo' : `Link ${k + 1}, opcional`}
                  aria-describedby={idError}
                />
                {texto.trim() && (
                  <p className={`unete-aparece mt-1.5 flex items-center gap-1.5 text-[13px] ${plataforma ? 'text-muted' : 'text-rojo'}`}>
                    {plataforma ? (
                      <>
                        <IconoCheck className="h-4 w-4 text-flame" />
                        {plataforma}
                      </>
                    ) : (
                      'Este link no se ve bien.'
                    )}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      );
    }

    case 'parrafo': {
      const texto = valor || '';
      return (
        <div>
          <textarea
            rows={4}
            className="field unete-campo resize-y"
            value={texto}
            onChange={(e) => actualizar(p.id, e.target.value.slice(0, 600))}
            {...aria}
          />
          <p className="num mt-1.5 text-right text-[12.5px] text-muted">{texto.length} / 600</p>
        </div>
      );
    }

    case 'numero':
      return (
        <div className="relative">
          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            className="field unete-campo num pr-32 !text-[30px] font-black"
            value={valor || ''}
            onChange={(e) => actualizar(p.id, e.target.value.replace(/[^0-9.,]/g, '').slice(0, 9))}
            placeholder="0"
            {...aria}
          />
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[14px] text-muted">
            {p.sufijo}
          </span>
        </div>
      );

    case 'foto':
      return <CampoFoto {...props} />;

    case 'correo': {
      const sugerencia = sugerenciaCorreo(valor);
      return (
        <div>
          <input
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            className="field unete-campo"
            value={valor || ''}
            onChange={(e) => actualizar(p.id, e.target.value.trim())}
            placeholder="tucorreo@gmail.com"
            {...aria}
          />
          {sugerencia && (
            <button
              type="button"
              onClick={() => actualizar(p.id, sugerencia)}
              className="unete-aparece mt-2 text-[14px] text-muted hover:text-paper"
            >
              ¿Quisiste decir <strong className="text-flame">{sugerencia}</strong>?
            </button>
          )}
        </div>
      );
    }

    case 'clave':
      return <CampoClave {...props} />;

    default:
      return null;
  }
}

function CampoFoto({ foto, fotoVista, setFoto, setError }) {
  return (
    <div className="flex items-center gap-5">
      <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line2 bg-ink3">
        {fotoVista ? (
          <img src={fotoVista} alt="Tu foto" className="h-full w-full object-cover" />
        ) : (
          <svg viewBox="0 0 24 24" className="h-10 w-10 text-muted" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0" />
          </svg>
        )}
      </div>
      <div>
        <label className="unete-archivo btn btn-ghost cursor-pointer">
          {foto ? 'Cambiar foto' : 'Elegir foto'}
          <input
            type="file"
            accept={IMAGENES.TIPOS.join(',')}
            className="sr-only"
            onChange={(e) => {
              const archivo = e.target.files?.[0];
              e.target.value = '';
              if (!archivo) return;
              if (!IMAGENES.TIPOS.includes(archivo.type)) {
                setError('Sube una imagen JPG, PNG o WebP.');
                return;
              }
              setError('');
              setFoto(archivo);
            }}
          />
        </label>
        <p className="mt-2 text-[13px] text-muted">JPG, PNG o WebP. La achicamos antes de subirla.</p>
      </div>
    </div>
  );
}

function CampoClave({ tituloId, idError, clave, setClave, verClave, setVerClave, cuentaExistente, trampa, setTrampa, setError }) {
  return (
    <div>
      <div className="relative">
        <input
          type={verClave ? 'text' : 'password'}
          autoComplete={cuentaExistente ? 'current-password' : 'new-password'}
          autoCapitalize="none"
          spellCheck={false}
          className="field unete-campo pr-14"
          value={clave}
          onChange={(e) => {
            setClave(e.target.value);
            setError('');
          }}
          aria-labelledby={tituloId}
          aria-describedby={idError}
        />
        <button
          type="button"
          onClick={() => setVerClave((v) => !v)}
          aria-pressed={verClave}
          aria-label={verClave ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2.5 text-muted transition-colors hover:text-paper"
        >
          <IconoOjo abierto={verClave} />
        </button>
      </div>

      {!cuentaExistente && (
        <ul className="mt-4 space-y-2" aria-label="Requisitos de la contraseña">
          {REQUISITOS_CLAVE.map((req) => {
            const ok = req.cumple(clave);
            return (
              <li key={req.id} className={`flex items-center gap-2.5 text-[14px] transition-colors ${ok ? 'text-paper' : 'text-muted'}`}>
                <span
                  aria-hidden="true"
                  className={`flex h-5 w-5 items-center justify-center rounded-full border transition-colors ${
                    ok ? 'border-flame bg-flame text-ink' : 'border-line2'
                  }`}
                >
                  {ok && <IconoCheck className="h-3.5 w-3.5" />}
                </span>
                {req.texto}
                <span className="sr-only">{ok ? ', cumplido' : ', pendiente'}</span>
              </li>
            );
          })}
        </ul>
      )}

      {/* Campo trampa: invisible para personas, tentador para bots. */}
      <input
        type="text"
        name="empresa"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-px w-px opacity-0"
        value={trampa}
        onChange={(e) => setTrampa(e.target.value)}
      />
    </div>
  );
}

/* ── Final ───────────────────────────────────────────────────── */
function PantallaFinal({ nombre, yaEnviada, aprobado, sinFoto, quierePrueba }) {
  const primerNombre = String(nombre || '').trim().split(/\s+/)[0];
  const saludo = yaEnviada ? 'Ya recibimos tu solicitud.' : primerNombre ? `Listo, ${primerNombre}.` : 'Listo.';
  const palabrasSaludo = saludo.split(' ').length;

  const marcarGrupo = () => {
    try {
      localStorage.setItem(CLAVE_GRUPO, '1');
    } catch {
      /* sin almacenamiento: el aviso del panel vuelve a aparecer, nada más */
    }
  };

  return (
    <Marco>
      <div className="mx-auto w-full max-w-[560px] pt-12 sm:pt-20">
        <Eslabones className="unete-logo h-16 w-auto text-flame sm:h-20" />
        {/* El título entra cuando los eslabones ya se unieron. */}
        <h1 className="unete-titulo mt-8 text-[34px] leading-[1.05] sm:text-[44px]" style={{ '--base': '820ms' }}>
          <Palabras texto={saludo} />
          <span className="text-flame">
            <Palabras texto="Ya eres parte de Inclip." desde={palabrasSaludo} />
          </span>
        </h1>
        <p className="unete-aparece mt-5 text-[16px] leading-relaxed text-muted" style={{ animationDelay: '1250ms' }}>
          {aprobado
            ? 'Tu perfil ya está aprobado: puedes ofertar en los trabajos abiertos.'
            : 'Tu cuenta está creada y tu perfil quedó en revisión. Te escribimos por WhatsApp apenas lo aprobemos.'}
        </p>

        <div className="unete-aparece mt-9" style={{ animationDelay: '1400ms' }}>
          {GRUPO_EDITORES.URL ? (
            <>
              <a
                href={GRUPO_EDITORES.URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={marcarGrupo}
                className="btn btn-primary btn-lg w-full !py-5 !text-[17px]"
              >
                <IconoChat className="h-6 w-6" />
                Unirme a la comunidad
              </a>
              <p className="mt-3 text-center text-[14px] text-muted">
                Comunidad de WhatsApp <strong className="text-paper">{GRUPO_EDITORES.NOMBRE}</strong>: comunicados y
                trabajos especiales.
              </p>
            </>
          ) : (
            <Button to="/editor/trabajos" tamano="lg" className="w-full">
              Entrar a mi panel
              <IconoFlecha className="h-5 w-5" />
            </Button>
          )}
        </div>

        {quierePrueba && <TarjetaPrueba />}

        {sinFoto && (
          <Aviso tipo="warn" className="mt-8" titulo="Te falta tu foto">
            La subes desde tu perfil. Con eso puedes ofertar apenas te aprobemos.
          </Aviso>
        )}

        {GRUPO_EDITORES.URL && (
          <p className="unete-aparece mt-10 text-center" style={{ animationDelay: '1500ms' }}>
            <Link to="/editor/trabajos" className="text-[15px] font-bold text-paper hover:text-flame hover:underline">
              Entrar a mi panel
            </Link>
          </p>
        )}
      </div>
    </Marco>
  );
}

/* Solo para quien dijo que le interesa la prueba. Dos pasos y ninguna
   promesa: es voluntaria, no es pagada y no se publica. */
function TarjetaPrueba() {
  const enviar = `https://wa.me/${MARCA.WHATSAPP}?text=${encodeURIComponent(PRUEBA_EDICION.MENSAJE_WHATSAPP)}`;
  return (
    <section className="card unete-aparece mt-8 p-5 sm:p-6" style={{ animationDelay: '1450ms' }} aria-labelledby="titulo-prueba">
      <p className="unete-seccion">Tu prueba de edición</p>
      <h2 id="titulo-prueba" className="mt-2 text-[20px] leading-tight">
        Muéstranos cómo editas.
      </h2>
      <p className="mt-2 text-[14.5px] leading-relaxed text-muted">
        Es voluntaria y no es pagada. No la usamos con fines comerciales ni la publicamos.
      </p>
      <ol className="mt-5 space-y-4">
        <li className="flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-baseline gap-3 text-[15px]">
            <span className="num font-bold text-flame">1</span>
            Descarga el video en bruto.
          </span>
          <Button variante="ghost" tamano="sm" href={PRUEBA_EDICION.URL_MATERIAL}>
            Abrir carpeta
          </Button>
        </li>
        <li className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <span className="flex items-baseline gap-3 text-[15px]">
            <span className="num font-bold text-flame">2</span>
            Cuando esté lista, mándala por WhatsApp.
          </span>
          <Button variante="ghost" tamano="sm" href={enviar}>
            Enviar prueba
          </Button>
        </li>
      </ol>
    </section>
  );
}
