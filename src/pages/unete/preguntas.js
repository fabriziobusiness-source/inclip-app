import { PAIS, MODALIDADES, ESPECIALIDADES } from '../../config';
import { normalizarUrl } from '../../lib/formato';

/* ══════════════════════════════════════════════════════════════
   Formulario de campaña para editores: /unete

   Una pregunta por pantalla. Este archivo es la única fuente de las
   preguntas: el formulario las recorre y el panel de admin las usa
   para mostrar las respuestas con su texto. Cambiar una etiqueta
   aquí la cambia en los dos lados.

   Cada opción guarda un `valor` corto y estable. En la base se
   guarda el valor, no la etiqueta: así una etiqueta se puede
   reescribir sin romper las respuestas que ya llegaron. Por eso un
   `valor` nunca se renombra; si una opción cambia de sentido, se
   agrega una nueva.

   Tipos: texto, telefono, foto, eleccion, multiple, links, parrafo,
   numero, correo, clave. `corto` es el nombre que ve el admin.
   ══════════════════════════════════════════════════════════════ */

const SI_DUDAS_NO = [
  { valor: 'si', etiqueta: 'Sí' },
  { valor: 'dudas', etiqueta: 'Tengo dudas' },
  { valor: 'no', etiqueta: 'No' },
];

export const PREGUNTAS = [
  /* ── Quién eres ─────────────────────────────────────────── */
  {
    id: 'nombre',
    corto: 'Nombre',
    seccion: 'Quién eres',
    tipo: 'texto',
    titulo: '¿Cómo te llamas?',
    ayuda: 'Nombre y apellido. Así te van a ver los clientes.',
    placeholder: 'Nombre y apellido',
    autocompletar: 'name',
    validar: (v) => {
      const t = String(v || '').trim();
      if (t.length < 2) return 'Escribe tu nombre.';
      if (t.length > 60) return 'Máximo 60 caracteres.';
      return null;
    },
  },
  {
    id: 'whatsapp',
    corto: 'WhatsApp',
    seccion: 'Quién eres',
    tipo: 'telefono',
    titulo: '¿Cuál es tu WhatsApp?',
    ayuda: 'Por aquí te avisamos cuando tu perfil quede aprobado.',
    validar: (v) => (/^[67]\d{7}$/.test(String(v || '')) ? null : 'Son 8 dígitos y empiezan con 6 o 7.'),
  },
  {
    id: 'ciudad',
    corto: 'Ciudad',
    seccion: 'Quién eres',
    tipo: 'eleccion',
    titulo: '¿En qué ciudad vives?',
    columnas: 2,
    opciones: PAIS.CIUDADES.map((c) => ({ valor: c, etiqueta: c })),
  },
  {
    id: 'redes',
    corto: 'Instagram o TikTok',
    seccion: 'Quién eres',
    tipo: 'texto',
    opcional: true,
    titulo: '¿Cuál es tu Instagram o TikTok?',
    ayuda: 'Opcional. Ayuda a que los clientes te conozcan.',
    placeholder: '@tuusuario',
    validar: (v) => (String(v || '').trim().length > 60 ? 'Máximo 60 caracteres.' : null),
  },
  {
    id: 'foto',
    seccion: 'Quién eres',
    tipo: 'foto',
    opcional: true,
    titulo: 'Sube una foto tuya',
    ayuda: 'Es lo primero que mira un cliente. Tu cara, con buena luz. La necesitas para poder ofertar.',
  },

  /* ── Cómo editas ────────────────────────────────────────── */
  {
    id: 'experiencia',
    corto: 'Experiencia',
    seccion: 'Cómo editas',
    tipo: 'eleccion',
    titulo: '¿Hace cuánto editas video?',
    opciones: [
      { valor: 'menos_6m', etiqueta: 'Menos de 6 meses' },
      { valor: '6m_1a', etiqueta: 'Entre 6 meses y 1 año' },
      { valor: '1a_3a', etiqueta: 'Entre 1 y 3 años' },
      { valor: 'mas_3a', etiqueta: 'Más de 3 años' },
    ],
  },
  {
    id: 'quien_edita',
    corto: 'Quién edita',
    seccion: 'Cómo editas',
    tipo: 'eleccion',
    titulo: '¿Quién edita tu trabajo?',
    opciones: [
      { valor: 'yo', etiqueta: 'Edito yo, siempre' },
      { valor: 'yo_y_otros', etiqueta: 'Edito yo y a veces paso trabajo a otra persona' },
      { valor: 'equipo', etiqueta: 'Tengo un equipo que edita' },
      { valor: 'agencia', etiqueta: 'Soy una agencia' },
    ],
  },
  {
    id: 'modalidades',
    corto: 'Modalidades',
    seccion: 'Cómo editas',
    tipo: 'multiple',
    titulo: '¿Qué modalidad quieres trabajar?',
    ayuda: 'Puedes marcar las dos y cambiarlas cuando quieras.',
    opciones: MODALIDADES.map((m) => ({ valor: m.valor, etiqueta: m.apodo, descripcion: m.paraEditor })),
  },
  {
    id: 'especialidad',
    corto: 'Contenido más fuerte',
    seccion: 'Cómo editas',
    tipo: 'eleccion',
    titulo: '¿En qué tipo de contenido eres más fuerte?',
    opciones: ESPECIALIDADES.map((e) => ({ valor: e.valor, etiqueta: e.etiqueta })),
  },
  {
    id: 'software',
    corto: 'Programas',
    seccion: 'Cómo editas',
    tipo: 'multiple',
    titulo: '¿Qué programas usas?',
    columnas: 2,
    opciones: [
      { valor: 'premiere', etiqueta: 'Premiere Pro' },
      { valor: 'after_effects', etiqueta: 'After Effects' },
      { valor: 'davinci', etiqueta: 'DaVinci Resolve' },
      { valor: 'capcut', etiqueta: 'CapCut' },
      { valor: 'final_cut', etiqueta: 'Final Cut' },
      { valor: 'otro', etiqueta: 'Otro' },
    ],
  },
  {
    id: 'multicamara',
    corto: 'Multicámara y audio',
    seccion: 'Cómo editas',
    tipo: 'eleccion',
    titulo: '¿Sabes sincronizar varias cámaras y el audio?',
    ayuda: 'Los podcasts casi siempre se graban con dos o tres cámaras.',
    opciones: [
      { valor: 'si', etiqueta: 'Sí' },
      { valor: 'no', etiqueta: 'Todavía no' },
    ],
  },
  {
    id: 'ia',
    corto: 'IA en su flujo',
    seccion: 'Cómo editas',
    tipo: 'multiple',
    titulo: '¿Qué herramientas de IA usas en tu flujo?',
    // Marcar "ninguna" desmarca las demás, y al revés.
    exclusiva: 'ninguna',
    opciones: [
      { valor: 'subtitulos', etiqueta: 'Subtítulos automáticos' },
      { valor: 'transcripcion', etiqueta: 'Corte por transcripción' },
      { valor: 'reencuadre', etiqueta: 'Reencuadre vertical automático' },
      { valor: 'audio', etiqueta: 'Limpieza de audio' },
      { valor: 'separacion', etiqueta: 'Separación de voz y música' },
      { valor: 'ninguna', etiqueta: 'No uso ninguna' },
    ],
  },

  /* ── Tu trabajo ─────────────────────────────────────────── */
  {
    id: 'portafolio',
    corto: 'Trabajos',
    seccion: 'Tu trabajo',
    tipo: 'links',
    titulo: 'Pega el link de 1 a 3 trabajos tuyos',
    ayuda: 'YouTube, TikTok, Instagram o una carpeta de Drive abierta para cualquiera con el enlace.',
    validar: (v) => {
      const lista = (v || []).map((x) => String(x || '').trim()).filter(Boolean);
      if (!lista.length) return 'Pega al menos un link.';
      if (lista.some((x) => !normalizarUrl(x))) return 'Uno de los links no se ve bien. Revísalo.';
      return null;
    },
  },
  {
    id: 'aporte',
    corto: 'Qué hizo en esos trabajos',
    seccion: 'Tu trabajo',
    tipo: 'parrafo',
    titulo: 'De esos trabajos, ¿qué hiciste tú exactamente?',
    ayuda: 'Por ejemplo: elegí los momentos, hice los cortes, los subtítulos y el color.',
    validar: (v) => {
      const t = String(v || '').trim();
      if (t.length < 10) return 'Cuéntanos un poco más.';
      if (t.length > 600) return 'Máximo 600 caracteres.';
      return null;
    },
  },

  /* ── Tu ritmo ───────────────────────────────────────────── */
  {
    id: 'capacidad',
    corto: 'Trabajos por semana',
    seccion: 'Tu ritmo',
    tipo: 'eleccion',
    titulo: '¿Cuántos trabajos puedes entregar por semana sin atrasarte?',
    ayuda: 'No te van a llegar más trabajos de los que marques.',
    columnas: 3,
    opciones: [
      { valor: '1', etiqueta: '1' },
      { valor: '2', etiqueta: '2' },
      { valor: '3', etiqueta: '3' },
      { valor: '4', etiqueta: '4' },
      { valor: '5', etiqueta: '5' },
      { valor: '6', etiqueta: '6 o más' },
    ],
  },
  {
    id: 'horas',
    corto: 'Horas al día',
    seccion: 'Tu ritmo',
    tipo: 'eleccion',
    titulo: '¿Cuántas horas al día le puedes dedicar?',
    opciones: [
      { valor: 'menos_2', etiqueta: 'Menos de 2' },
      { valor: '2_4', etiqueta: 'Entre 2 y 4' },
      { valor: '4_8', etiqueta: 'Entre 4 y 8' },
      { valor: 'mas_8', etiqueta: 'Más de 8, estoy a tiempo completo' },
    ],
  },
  {
    id: 'entrega_48h',
    corto: '20 clips en 48 h',
    seccion: 'Tu ritmo',
    tipo: 'eleccion',
    titulo: '¿Puedes entregar 20 clips verticales con subtítulos en 48 horas?',
    ayuda: 'Es el plazo de la modalidad Clipero, desde que te eligen.',
    // Solo tiene sentido para quien va a trabajar volumen. Cuenta desde el
    // principio y desaparece si elige solo Edición: que el total baje se
    // siente bien; que suba a mitad de camino, no.
    cuando: (r) => !r.modalidades?.length || r.modalidades.includes('volumen'),
    opciones: [
      { valor: 'si', etiqueta: 'Sí, sin problema' },
      { valor: 'si_libre', etiqueta: 'Sí, si no tengo otro trabajo encima' },
      { valor: 'no', etiqueta: 'No, necesito más tiempo' },
    ],
  },
  {
    id: 'equipo',
    corto: 'Computadora',
    seccion: 'Tu ritmo',
    tipo: 'eleccion',
    titulo: '¿Qué aguanta tu computadora?',
    opciones: [
      { valor: 'hd', etiqueta: '1080p y proyectos livianos', descripcion: 'Equipo de gama media' },
      { valor: '4k', etiqueta: '4K y proyectos pesados', descripcion: 'Equipo potente' },
    ],
  },
  {
    id: 'internet',
    corto: 'Internet',
    seccion: 'Tu ritmo',
    tipo: 'eleccion',
    titulo: '¿Qué velocidad tiene tu internet?',
    ayuda: 'El material en bruto suele pesar varios GB.',
    opciones: [
      { valor: 'menos_10', etiqueta: 'Menos de 10 Mbps' },
      { valor: '10_50', etiqueta: 'Entre 10 y 50 Mbps' },
      { valor: '50_150', etiqueta: 'Entre 50 y 150 Mbps' },
      { valor: 'mas_150', etiqueta: 'Más de 150 Mbps' },
      { valor: 'no_se', etiqueta: 'No sé' },
    ],
  },

  /* ── Tu precio ──────────────────────────────────────────── */
  {
    id: 'precio_clip',
    corto: 'Cobraría por clip (podcast de 1 h, 20 clips)',
    seccion: 'Tu precio',
    tipo: 'numero',
    titulo: 'Un podcast de 1 hora convertido en 20 clips verticales con subtítulos. ¿Cuánto cobrarías por clip?',
    ayuda: 'Solo el número. No hay respuesta correcta: queremos saber cómo se mueve el precio en Bolivia.',
    sufijo: 'Bs por clip',
    validar: validarPrecio,
  },
  {
    id: 'precio_minimo',
    corto: 'Mínimo por clip',
    seccion: 'Tu precio',
    tipo: 'numero',
    titulo: '¿Y lo mínimo que aceptarías por clip?',
    ayuda: 'Por debajo de esto no tomarías el trabajo.',
    sufijo: 'Bs por clip',
    validar: validarPrecio,
  },
  {
    id: 'presupuesto_bajo',
    corto: 'Si el presupuesto es más bajo',
    seccion: 'Tu precio',
    tipo: 'eleccion',
    titulo: 'Si un cliente publica un presupuesto más bajo que tu precio, ¿qué haces?',
    opciones: [
      { valor: 'acepto', etiqueta: 'Lo acepto si el trabajo me conviene' },
      { valor: 'contraoferta', etiqueta: 'Mando una contraoferta con mi precio' },
      { valor: 'depende', etiqueta: 'Depende del material y del plazo' },
      { valor: 'no_tomo', etiqueta: 'No tomo trabajos por debajo de mi precio' },
    ],
  },

  /* ── Cómo trabajamos ────────────────────────────────────── */
  {
    id: 'cobro',
    corto: 'Cómo prefiere cobrar',
    seccion: 'Cómo trabajamos',
    tipo: 'multiple',
    titulo: '¿Cómo prefieres cobrar?',
    columnas: 2,
    opciones: [
      { valor: 'transferencia', etiqueta: 'Transferencia bancaria' },
      { valor: 'qr', etiqueta: 'QR Simple' },
      { valor: 'tigo_money', etiqueta: 'Tigo Money' },
      { valor: 'otro', etiqueta: 'Otro' },
    ],
  },
  {
    id: 'pago_retenido',
    corto: 'Pago retenido hasta aprobar',
    seccion: 'Cómo trabajamos',
    tipo: 'eleccion',
    titulo: 'El pago del cliente queda retenido y pasa a tu saldo cuando aprueba la entrega. ¿Te parece bien?',
    ayuda: 'Desde tu saldo pides el retiro cuando quieras.',
    opciones: SI_DUDAS_NO,
  },
  {
    id: 'ajustes',
    corto: 'Una ronda de ajustes',
    seccion: 'Cómo trabajamos',
    tipo: 'eleccion',
    titulo: 'Cada trabajo incluye una sola ronda de ajustes. ¿Te parece bien?',
    opciones: SI_DUDAS_NO,
  },
  {
    id: 'verificacion',
    corto: 'Videollamada de verificación',
    seccion: 'Cómo trabajamos',
    tipo: 'eleccion',
    titulo: '¿Harías una videollamada corta por WhatsApp para verificarte?',
    ayuda: 'Es gratis. Confirmamos que editas tú y te llevas el check de verificado en tu perfil.',
    opciones: [
      { valor: 'si', etiqueta: 'Sí' },
      { valor: 'no', etiqueta: 'Prefiero no hacerla por ahora' },
    ],
  },
  {
    id: 'prueba',
    corto: 'Prueba de edición',
    seccion: 'Cómo trabajamos',
    tipo: 'eleccion',
    titulo: '¿Te interesa hacer una prueba de edición?',
    ayuda: 'Es voluntaria y no es pagada. Si te interesa, al final te damos el material. No la usamos con fines comerciales ni la publicamos.',
    opciones: [
      { valor: 'si', etiqueta: 'Sí, me interesa' },
      { valor: 'no', etiqueta: 'No por ahora' },
    ],
  },

  /* ── Para cerrar ────────────────────────────────────────── */
  {
    id: 'dificultad',
    corto: 'Lo más difícil de conseguir clientes',
    seccion: 'Para cerrar',
    tipo: 'parrafo',
    titulo: '¿Qué es lo más difícil de conseguir clientes hoy?',
    ayuda: 'Una o dos frases bastan.',
    validar: (v) => {
      const t = String(v || '').trim();
      if (t.length < 3) return 'Cuéntanos aunque sea en pocas palabras.';
      if (t.length > 600) return 'Máximo 600 caracteres.';
      return null;
    },
  },
  {
    id: 'permiso_whatsapp',
    corto: 'Permiso para escribirle por WhatsApp',
    seccion: 'Para cerrar',
    tipo: 'eleccion',
    titulo: '¿Podemos escribirte por WhatsApp sobre trabajos y novedades de Inclip?',
    opciones: [
      { valor: 'si', etiqueta: 'Sí' },
      { valor: 'no', etiqueta: 'No' },
    ],
  },

  /* ── Tu cuenta ──────────────────────────────────────────────
     Solo para quien llega sin sesión. Ninguna de las dos se
     guarda en el borrador del navegador ni en la solicitud. */
  {
    id: 'correo',
    seccion: 'Tu cuenta',
    tipo: 'correo',
    cuenta: true,
    titulo: '¿Con qué correo vas a entrar?',
    ayuda: 'Con este correo entras a Inclip y recuperas tu contraseña si la olvidas.',
    validar: (v) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim()) ? null : 'Ese correo no se ve bien. Revísalo.',
  },
  {
    id: 'clave',
    seccion: 'Tu cuenta',
    tipo: 'clave',
    cuenta: true,
    titulo: 'Crea tu contraseña',
    ayuda: 'Con tu correo y esta contraseña entras a Inclip.',
  },
];

function validarPrecio(v) {
  const n = Number(String(v || '').replace(',', '.'));
  if (!String(v || '').trim() || !Number.isFinite(n) || n <= 0) return 'Escribe un monto en bolivianos.';
  if (n > 100000) return 'Ese monto se ve muy alto. Revísalo.';
  return null;
}

/* ── Contraseña ────────────────────────────────────────────── */
export const REQUISITOS_CLAVE = [
  { id: 'largo', texto: 'Mínimo 8 caracteres', cumple: (c) => c.length >= 8 },
  { id: 'mayuscula', texto: 'Una mayúscula', cumple: (c) => /\p{Lu}/u.test(c) },
  { id: 'especial', texto: 'Un carácter especial, como ! ? # o *', cumple: (c) => /[^\p{L}\p{N}\s]/u.test(c) },
];

export function claveValida(c) {
  return REQUISITOS_CLAVE.every((r) => r.cumple(String(c || '')));
}

/* ── Correos mal escritos ──────────────────────────────────────
   Con este correo la persona entra a su cuenta. Un "gmial.com" es una
   cuenta que no va a poder recuperar nunca. */
const DOMINIOS_TIPICOS = {
  'gmial.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.con': 'gmail.com',
  'gmail.cm': 'gmail.com',
  'hotmial.com': 'hotmail.com',
  'hotmail.con': 'hotmail.com',
  'hotmai.com': 'hotmail.com',
  'outlok.com': 'outlook.com',
  'outlook.con': 'outlook.com',
  'yahoo.con': 'yahoo.com',
  'yaho.com': 'yahoo.com',
};

export function sugerenciaCorreo(correo) {
  const [usuario, dominio] = String(correo || '').trim().toLowerCase().split('@');
  if (!usuario || !dominio) return null;
  const arreglo = DOMINIOS_TIPICOS[dominio];
  return arreglo ? `${usuario}@${arreglo}` : null;
}

/* ── Lectura para el admin ─────────────────────────────────── */
export function etiquetaRespuesta(pregunta, valor) {
  if (valor === undefined || valor === null || valor === '') return null;
  if (pregunta.tipo === 'eleccion') {
    return pregunta.opciones.find((o) => o.valor === valor)?.etiqueta || String(valor);
  }
  if (pregunta.tipo === 'multiple') {
    const lista = Array.isArray(valor) ? valor : [valor];
    return lista.map((v) => pregunta.opciones.find((o) => o.valor === v)?.etiqueta || v).join(', ') || null;
  }
  if (pregunta.tipo === 'links') {
    return (Array.isArray(valor) ? valor : [valor]).filter(Boolean).join('\n') || null;
  }
  if (pregunta.tipo === 'telefono') return `+591 ${valor}`;
  if (pregunta.tipo === 'numero') return `${valor} ${pregunta.sufijo || ''}`.trim();
  return String(valor);
}
