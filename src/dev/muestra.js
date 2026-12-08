/* ══════════════════════════════════════════════════════════════
   Modo muestra. SOLO en desarrollo (npm run dev).

   Reemplaza el cliente de Supabase por uno falso con datos
   inventados, para poder ver y revisar las pantallas con sesión
   iniciada sin entrar con una cuenta real.

   Se activa con ?muestra=cliente | editor | admin en la URL y se
   apaga con ?muestra=salir. En el build de producción este archivo
   no entra: supabase.js solo lo llama detrás de import.meta.env.DEV.

   Las escrituras (insert, update, rpc) no hacen nada y responden ok.
   ══════════════════════════════════════════════════════════════ */

const CLAVE = 'inclip-muestra';

export function rolMuestra() {
  const p = new URLSearchParams(window.location.search).get('muestra');
  if (p === 'salir') sessionStorage.removeItem(CLAVE);
  else if (['cliente', 'editor', 'admin'].includes(p)) sessionStorage.setItem(CLAVE, p);
  return sessionStorage.getItem(CLAVE);
}

// Todo dentro de una función: sin efectos al importar, así el build de producción lo descarta.
function crearDatos() {
  const hace = (horas) => new Date(Date.now() - horas * 3600000).toISOString();
  const enDias = (d) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);

  // Foto de muestra: una silueta plana, para que el editor de muestra tenga el perfil listo.
  const FOTO = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#2a2420"/><circle cx="32" cy="25" r="11" fill="#6b625b"/><rect x="14" y="40" width="36" height="24" rx="12" fill="#6b625b"/></svg>')}`;

  /* ── Personas ─────────────────────────────────────────────── */
  const PERFILES = [
    { id: 'c1', rol: 'cliente', nombre: 'Valeria Rojas', foto_url: null, ciudad: 'Santa Cruz', tipo_negocio: 'Tienda de ropa', handle_redes: '@valeria.store', descripcion: 'Vendo ropa por TikTok e Instagram.', creado_en: hace(900) },
    { id: 'c2', rol: 'cliente', nombre: 'Diego Mamani', foto_url: null, ciudad: 'La Paz', tipo_negocio: 'Café', handle_redes: '@cafe.altura', descripcion: null, creado_en: hace(500) },
    { id: 'c3', rol: 'cliente', nombre: 'Lucía Fernández', foto_url: null, ciudad: 'Cochabamba', tipo_negocio: 'Coach de finanzas', handle_redes: null, descripcion: null, creado_en: hace(30) },
    { id: 'a1', rol: 'admin', nombre: 'Fabrizio', foto_url: null, ciudad: 'Santa Cruz', creado_en: hace(3000) },
    { id: 'e1', rol: 'editor', nombre: 'Mateo Quispe', foto_url: FOTO, ciudad: 'La Paz', handle_redes: '@mateo.cuts', descripcion: 'Edito clips para creadores y marcas. Ritmo rápido, subtítulos limpios, ganchos en los primeros dos segundos.', pais: 'Bolivia', creado_en: hace(2000) },
    { id: 'e2', rol: 'editor', nombre: 'Camila Vargas', foto_url: null, ciudad: 'Santa Cruz', creado_en: hace(1500) },
    { id: 'e3', rol: 'editor', nombre: 'Andrés Choque', foto_url: null, ciudad: 'El Alto', creado_en: hace(1200) },
    { id: 'e4', rol: 'editor', nombre: 'Sofía Gutiérrez', foto_url: null, ciudad: 'Cochabamba', creado_en: hace(800) },
    { id: 'e5', rol: 'editor', nombre: 'Joaquín Rivero', foto_url: null, ciudad: 'Sucre', creado_en: hace(300) },
    { id: 'e6', rol: 'editor', nombre: 'Nicole Arce', foto_url: null, ciudad: 'Tarija', creado_en: hace(20) },
  ];
  const perfil = (id) => PERFILES.find((p) => p.id === id);

  const EDITORES = [
    { perfil_id: 'e1', estado: 'aprobado', modalidades: ['volumen', 'pieza'], especialidad: 'podcast', verificado: true, certificado_ia: true, certificado_url: null, estado_verificacion: 'aprobada', trabajos_completados: 14, entregas_a_tiempo: 13, calificacion_promedio: 4.8, total_calificaciones: 11, whatsapp: '70000000', creado_en: hace(2000) },
    { perfil_id: 'e2', estado: 'aprobado', modalidades: ['volumen'], especialidad: 'anuncios', verificado: true, certificado_ia: false, estado_verificacion: 'aprobada', trabajos_completados: 6, entregas_a_tiempo: 6, calificacion_promedio: 4.9, total_calificaciones: 5, creado_en: hace(1500) },
    { perfil_id: 'e3', estado: 'aprobado', modalidades: ['volumen'], especialidad: 'entrevistas', verificado: false, certificado_ia: true, estado_verificacion: 'no_solicitada', trabajos_completados: 2, entregas_a_tiempo: 2, calificacion_promedio: 4.5, total_calificaciones: 2, creado_en: hace(1200) },
    { perfil_id: 'e4', estado: 'aprobado', modalidades: ['pieza'], especialidad: 'gaming', verificado: false, certificado_ia: false, estado_verificacion: 'solicitada', solicitada_en: hace(10), trabajos_completados: 0, entregas_a_tiempo: 0, calificacion_promedio: 0, total_calificaciones: 0, creado_en: hace(800) },
    { perfil_id: 'e5', estado: 'en_revision', modalidades: ['volumen'], especialidad: 'podcast', verificado: false, certificado_ia: false, estado_verificacion: 'no_solicitada', trabajos_completados: 0, entregas_a_tiempo: 0, calificacion_promedio: 0, total_calificaciones: 0, creado_en: hace(300) },
    { perfil_id: 'e6', estado: 'pendiente', modalidades: ['volumen'], especialidad: null, verificado: false, certificado_ia: false, estado_verificacion: 'no_solicitada', trabajos_completados: 0, entregas_a_tiempo: 0, calificacion_promedio: 0, total_calificaciones: 0, creado_en: hace(20) },
  ].map((e) => ({ ...e, perfiles: perfil(e.perfil_id) }));
  const editor = (id) => EDITORES.find((e) => e.perfil_id === id);

  const PORTAFOLIO = [
    { id: 'pf1', editor_id: 'e1', titulo: 'Podcast Emprende BO, clip 4', url_externa: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', miniatura_url: null, plataforma: 'youtube', orden: 0 },
    { id: 'pf2', editor_id: 'e1', titulo: 'Lanzamiento de colección', url_externa: 'https://www.instagram.com/reel/abc', miniatura_url: null, plataforma: 'instagram', orden: 1 },
    { id: 'pf3', editor_id: 'e1', titulo: 'Recetas en 30 segundos', url_externa: 'https://www.tiktok.com/@x/video/1', miniatura_url: null, plataforma: 'tiktok', orden: 2 },
  ];
  EDITORES[0].portafolio = PORTAFOLIO;

  /* ── Ofertas ─────────────────────────────────────────────── */
  const oferta = (id, trabajo, ed, total, clips, extra = {}) => ({
    id, trabajo_id: trabajo, editor_id: ed, tipo: 'contraoferta', estado: 'pendiente',
    precio_total: total, precio_por_clip: Math.round((total / clips) * 100) / 100,
    mensaje: null, plazo_dias: null, creado_en: hace(5), expira_en: hace(-60),
    editores: editor(ed), ...extra,
  });

  const OFERTAS_T1 = [
    oferta('o1', 't1', 'e2', 1650, 20, { mensaje: 'Incluyo subtítulos animados y 2 versiones del gancho por clip.', plazo_dias: 3, creado_en: hace(2) }),
    oferta('o2', 't1', 'e4', 1500, 20, { plazo_dias: 5, creado_en: hace(9) }),
    oferta('o3', 't1', 'e1', 1400, 20, { tipo: 'acepta_precio', mensaje: 'Ya edité para tiendas de ropa, te paso ejemplos en mi perfil.', plazo_dias: 2, creado_en: hace(1) }),
    oferta('o4', 't1', 'e3', 1250, 20, { plazo_dias: 4, creado_en: hace(20) }),
    oferta('o5', 't1', 'e5', 1100, 20, { mensaje: 'Primer trabajo en Inclip, precio especial.', plazo_dias: 6, creado_en: hace(30) }),
  ];

  /* ── Trabajos ─────────────────────────────────────────────── */
  const trabajo = (id, cliente, extra) => ({
    id, cliente_id: cliente, tipo: 'clips', modalidad: 'volumen', estado: 'abierto', editor_id: null,
    titulo: '', descripcion: 'Tengo 3 horas de lives de TikTok. Necesito los mejores momentos cortados en vertical, con subtítulos grandes y el logo de la tienda al final. Tono alegre, nada de música con copyright.',
    cantidad_clips: 20, precio_total: 1400, fecha_limite: enDias(6), requiere_publicacion: false, plataformas_publicacion: [],
    url_material_fuente: 'https://drive.google.com/drive/folders/muestra', url_referencias: 'https://www.tiktok.com/@referencia',
    precio_acordado: null, precio_acordado_clip: null, deposito_confirmado: false, rondas_ajuste: 0,
    creado_en: hace(26), perfiles: perfil(cliente), postulaciones: [], entregas: [], calificaciones: [], editor: null,
    ...extra,
    get precio_por_clip() { return Math.round((this.precio_total / this.cantidad_clips) * 100) / 100; },
  });
  const asignado = (ed, total, clips) => ({ editor_id: ed, editor: editor(ed), precio_acordado: total, precio_acordado_clip: Math.round((total / clips) * 100) / 100, deposito_confirmado: true });

  const TRABAJOS = [
    trabajo('t1', 'c1', { titulo: '20 clips de mis lives para TikTok', postulaciones: OFERTAS_T1, requiere_publicacion: true, plataformas_publicacion: ['TikTok', 'Instagram'] }),
    trabajo('t2', 'c1', { titulo: 'Anuncio de lanzamiento de temporada', tipo: 'anuncios', modalidad: 'pieza', cantidad_clips: 3, precio_total: 900, estado: 'entregado', fecha_limite: enDias(1), creado_en: hace(200), ...asignado('e1', 900, 3),
      entregas: [{ id: 'en1', version: 1, estado: 'enviada', url_entrega: 'https://drive.google.com/drive/folders/entrega', nota: 'Van 3 versiones del anuncio: 15, 30 y 45 segundos. El de 15 funciona mejor para historias.', links_publicaciones: [], creado_en: hace(3), revisiones: [] }] }),
    trabajo('t3', 'c1', { titulo: 'Clips semanales del podcast', cantidad_clips: 12, precio_total: 720, estado: 'en_progreso', fecha_limite: enDias(0), creado_en: hace(120), ...asignado('e2', 720, 12), deposito_confirmado: false }),
    trabajo('t4', 'c1', { titulo: 'Reels de productos nuevos', cantidad_clips: 8, precio_total: 560, estado: 'completado', fecha_limite: enDias(-10), creado_en: hace(600), ...asignado('e1', 520, 8),
      entregas: [{ id: 'en2', version: 2, estado: 'aprobada', url_entrega: 'https://drive.google.com/v2', nota: null, links_publicaciones: [], creado_en: hace(300), revisiones: [] },
                 { id: 'en3', version: 1, estado: 'ajustes_solicitados', url_entrega: 'https://drive.google.com/v1', nota: 'Primera versión.', links_publicaciones: [], creado_en: hace(330), revisiones: [{ id: 'r1', comentario: 'Los subtítulos tapan el producto en los clips 3 y 5. Súbelos un poco.' }] }] }),
    trabajo('t5', 'c1', { titulo: 'Video para el día de la madre', estado: 'cancelado', cantidad_clips: 1, precio_total: 150, creado_en: hace(1000) }),
    trabajo('t6', 'c2', { titulo: 'Clips de recetas para Instagram', cantidad_clips: 15, precio_total: 600, fecha_limite: enDias(1), creado_en: hace(3), postulaciones: [oferta('o6', 't6', 'e2', 650, 15)] }),
    trabajo('t7', 'c3', { titulo: 'Shorts de mi curso de finanzas', modalidad: 'pieza', cantidad_clips: 6, precio_total: 1200, fecha_limite: enDias(9), creado_en: hace(8), requiere_publicacion: true, plataformas_publicacion: ['YouTube'] }),
    trabajo('t8', 'c2', { titulo: 'Promo de apertura del local nuevo', tipo: 'anuncios', modalidad: 'volumen', cantidad_clips: 4, precio_total: 280, fecha_limite: enDias(3), creado_en: hace(30), url_material_fuente: null }),
  ];
  // La oferta propia del editor de muestra (e1) en t1, para su lista y el detalle.
  TRABAJOS[0].postulaciones.forEach((o) => { o.trabajos = TRABAJOS[0]; });

  const POSTULACIONES = [
    { ...OFERTAS_T1[2], trabajos: TRABAJOS[0] },
    oferta('o7', 't7', 'e1', 1500, 6, { estado: 'pendiente', plazo_dias: 7, creado_en: hace(4), trabajos: TRABAJOS[6] }),
    oferta('o8', 't3', 'e1', 800, 12, { estado: 'rechazada', creado_en: hace(118), trabajos: TRABAJOS[2] }),
    oferta('o9', 't4', 'e1', 520, 8, { estado: 'aceptada', creado_en: hace(590), trabajos: TRABAJOS[3] }),
    oferta('o10', 't5', 'e1', 150, 1, { estado: 'expirada', creado_en: hace(990), trabajos: TRABAJOS[4] }),
  ];

  const CALIFICACIONES = [
    { id: 'k1', trabajo_id: 't4', de_perfil_id: 'c1', para_perfil_id: 'e1', estrellas: 5, comentario: 'Rápido y entendió el tono de la marca a la primera.', creado_en: hace(250), autor: perfil('c1') },
    { id: 'k2', trabajo_id: 'tx', de_perfil_id: 'c2', para_perfil_id: 'e1', estrellas: 4, comentario: null, creado_en: hace(700), autor: perfil('c2') },
  ];

  const MOVIMIENTOS = [
    { id: 'm1', perfil_id: 'e1', trabajo_id: 't4', tipo: 'liberacion', monto: 520, detalle: 'Pago liberado', creado_en: hace(240), trabajos: { titulo: 'Reels de productos nuevos' } },
    { id: 'm2', perfil_id: 'e1', trabajo_id: 't4', tipo: 'comision', monto: -52, detalle: 'Comisión Inclip (10%)', creado_en: hace(240), trabajos: { titulo: 'Reels de productos nuevos' } },
    { id: 'm3', perfil_id: 'e1', trabajo_id: null, tipo: 'retiro', monto: -300, detalle: 'Retiro a QR', creado_en: hace(100), trabajos: null },
  ];

  const RETIROS = [
    { id: 'rt1', editor_id: 'e1', monto: 300, metodo: 'QR', datos_cobro: 'Banco Unión · 1234', estado: 'pagado', creado_en: hace(100), procesado_en: hace(90), editores: editor('e1') },
    { id: 'rt2', editor_id: 'e2', monto: 450, metodo: 'Transferencia', datos_cobro: 'BNB · 98765', estado: 'solicitado', creado_en: hace(6), editores: editor('e2') },
  ];

  const TABLAS = {
    perfiles: PERFILES.map((p) => ({ ...p, trabajos: TRABAJOS.filter((t) => t.cliente_id === p.id) })),
    editores: EDITORES,
    trabajos: TRABAJOS,
    postulaciones: POSTULACIONES,
    portafolio: PORTAFOLIO,
    calificaciones: CALIFICACIONES,
    movimientos: MOVIMIENTOS,
    retiros: RETIROS,
  };

  const RPC = {
    mi_saldo: [{ disponible: 168, en_tramite: 0, retenido: 900 }],
    admin_metricas: {
      trabajos_por_estado: { abierto: 3, en_progreso: 1, entregado: 1, completado: 1, cancelado: 1 },
      editores_por_estado: { pendiente: 1, en_revision: 1, aprobado: 4 },
      clientes: 3, clips_entregados: 8, precio_clip_promedio: 65, entregas_a_tiempo_pct: 100,
      retiros_pendientes: 1, comision_acumulada: 52,
    },
  };

  return { TABLAS, RPC };
}

/* ── Constructor de consultas falso ────────────────────────
   Acepta cualquier cadena de métodos; solo .eq e .in filtran, y
   solo si la fila tiene esa columna. */
function consulta(filasBase, { escritura = false } = {}) {
  const filtros = [];
  let unico = false;
  let limite = null;
  let esEscritura = escritura;

  const especiales = {
    eq: (c, v) => (filtros.push((r) => !(c in r) || r[c] === v), q),
    in: (c, vs) => (filtros.push((r) => !(c in r) || vs.includes(r[c])), q),
    limit: (n) => ((limite = n), q),
    maybeSingle: () => ((unico = true), q),
    single: () => ((unico = true), q),
    insert: () => ((esEscritura = true), q),
    update: () => ((esEscritura = true), q),
    upsert: () => ((esEscritura = true), q),
    delete: () => ((esEscritura = true), q),
    then: (ok, mal) => {
      let filas = Array.isArray(filasBase) ? filasBase.filter((r) => filtros.every((f) => f(r))) : filasBase;
      if (limite && Array.isArray(filas)) filas = filas.slice(0, limite);
      const data = esEscritura ? null : unico && Array.isArray(filas) ? filas[0] ?? null : filas;
      return new Promise((r) => setTimeout(r, 250)).then(() => ({ data, error: null, count: Array.isArray(filas) ? filas.length : null })).then(ok, mal);
    },
  };

  const q = new Proxy({}, { get: (_, k) => especiales[k] ?? (() => q) });
  return q;
}

export function clienteMuestra(rol) {
  const id = { cliente: 'c1', editor: 'e1', admin: 'a1' }[rol];
  const session = { user: { id, email: `${rol}@muestra.test` }, access_token: 'muestra' };
  const ok = async () => ({ data: { session, user: session.user }, error: null });
  const { TABLAS, RPC } = crearDatos();

  return {
    auth: {
      getSession: async () => ({ data: { session }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      signOut: async () => {
        sessionStorage.removeItem(CLAVE);
        window.location.assign('/entrar');
        return { error: null };
      },
      signInWithPassword: ok,
      signUp: ok,
      updateUser: ok,
      resetPasswordForEmail: ok,
    },
    from: (tabla) => consulta(TABLAS[tabla] || []),
    rpc: (nombre) => consulta(RPC[nombre] ?? null),
    storage: {
      from: () => ({
        upload: async () => ({ data: {}, error: null }),
        remove: async () => ({ data: {}, error: null }),
        getPublicUrl: () => ({ data: { publicUrl: '' } }),
      }),
    },
  };
}
