/* ══════════════════════════════════════════════════════════════
   INCLIP — configuración de negocio
   Edita solo este archivo para cambiar moneda, comisión y límites.

   La comisión real la aplica la base de datos (tabla `app_config`).
   Lo de aquí es lo que se le muestra al usuario: si cambias el
   porcentaje, cámbialo también en Supabase o la pantalla dirá una
   cosa y el cobro hará otra.
   ══════════════════════════════════════════════════════════════ */

export const MARCA = {
  NOMBRE: 'Inclip',
  // Sin dominio propio todavía: la landing vive en el subdominio de Netlify.
  // Cuando compres el dominio, cámbialo aquí y en el og:url de la landing.
  URL_LANDING: 'https://inclip.netlify.app',
  // WhatsApp operativo, formato internacional sin + ni espacios. 591 = Bolivia.
  WHATSAPP: '59176697094',
  // Sin correo de dominio todavía. El soporte va por WhatsApp. No pongas un
  // correo que nadie lee: un mensaje sin respuesta es peor que no ofrecerlo.
  EMAIL_SOPORTE: null,
};

/* ── Comunidad oficial de editores ─────────────────────────────
   Comunidad de WhatsApp. La ven al terminar el formulario de /unete
   y en su panel. Si URL es null, el botón no aparece y el formulario
   termina llevando al panel.                                     */
export const GRUPO_EDITORES = {
  NOMBRE: 'Editores Inclip Bolivia',
  URL: 'https://chat.whatsapp.com/BaWhUCcxQ6QKMv448ZfpaU',
};

/* ── Prueba de edición voluntaria ──────────────────────────────
   Solo la ve quien respondió en /unete que le interesa hacerla.
   El link de Drive va sin "/u/1/": esa parte es de la sesión de
   Google de quien lo copió, y a otra persona le puede fallar.
   La carpeta tiene que estar compartida con "cualquiera con el
   enlace".                                                       */
export const PRUEBA_EDICION = {
  URL_MATERIAL: 'https://drive.google.com/drive/folders/1OKN4TGmT0nlTvojCH37S3VJys6mp_3Dm',
  MENSAJE_WHATSAPP: 'Hola Fabrizio, ya tengo lista la prueba de edición y te la quiero mostrar. Te mando el video a continuación.',
};

/* ── Moneda ────────────────────────────────────────────────────
   Bolivia, bolivianos. Está como constante y no escrito a mano en
   las pantallas para que abrir otro país sea cambiar esto y no
   buscar "Bs" por todo el código.                               */
export const MONEDA = {
  SIMBOLO: 'Bs',
  CODIGO: 'BOB',
  LOCALE: 'es-BO',
  DECIMALES: 2,
};

export const PAIS = {
  NOMBRE: 'Bolivia',
  CIUDADES: [
    'Santa Cruz', 'La Paz', 'Cochabamba', 'El Alto', 'Sucre',
    'Oruro', 'Tarija', 'Potosí', 'Trinidad', 'Cobija', 'Otra',
  ],
};

/* ── Comisión ──────────────────────────────────────────────────
   Se descuenta del pago al editor al aprobarse el trabajo.
   El primer trabajo completado de cada editor va sin comisión.  */
export const COMISION = {
  PORCENTAJE: 15,
  PRIMER_TRABAJO_GRATIS: true,
};

/* ── Reglas de la negociación ──────────────────────────────────
   Duplicadas a propósito: la base las impone, el frontend las
   explica. Si cambias una, cambia la otra.                       */
export const REGLAS = {
  HORAS_EXPIRACION_OFERTA: 72,
  RONDAS_AJUSTE: 1,
  DIAS_HASTA_DESTAPAR_CALIFICACION: 7,
  MAX_CARACTERES_MENSAJE: 200,
  PLAZO_ENTREGA_HORAS: 48, // la promesa de la landing
};

/* ── Imágenes ──────────────────────────────────────────────────
   No se aloja video. Portafolio y entregas son links externos.
   FUTURO: migrar a hosting de video propio.                      */
export const IMAGENES = {
  MAX_BYTES: 512 * 1024, // 500 KB después de comprimir en el cliente
  MAX_LADO_PX: 1280,
  CALIDAD_JPEG: 0.82,
  TIPOS: ['image/jpeg', 'image/png', 'image/webp'],
};

/* ── Certificado del Método Editor IA ──────────────────────────
   Lo descarga el propio alumno en PDF y lo adjunta en su perfil.
   Es evidencia para la videollamada, no el distintivo: el check de
   IA lo sigue dando el admin.                                   */
export const CERTIFICADO = {
  MAX_BYTES: 2 * 1024 * 1024,
  NOMBRE_METODO: 'Método Editor IA',
};

export const TIPOS_TRABAJO = [
  { valor: 'clips', etiqueta: 'Clips cortos' },
  { valor: 'anuncios', etiqueta: 'Anuncios' },
  { valor: 'reels', etiqueta: 'Reels / Shorts' },
];

/* ── Modalidades ───────────────────────────────────────────────
   Cómo se trabaja, no quién eres. Un editor puede ofrecer las dos
   y el trabajo declara cuál busca.

   Ninguna de las dos es la versión barata de la otra, y el copy no
   debe sugerirlo: son encargos distintos. "Sacrificar calidad" no
   aparece en ninguna pantalla, porque nadie quiere contratar la
   opción peor ni figurar en ella.                                */
export const MODALIDADES = [
  {
    valor: 'volumen',
    etiqueta: 'Volumen',
    // La palabra de marca vive aquí, como modalidad, no como persona.
    apodo: 'Clipero',
    resumen: 'Muchos clips, entrega rápida',
    paraCliente: 'Necesito muchos clips de un mismo material, rápido y con un precio por clip bajo.',
    paraEditor: 'Cortas mucho volumen en poco tiempo. El precio por clip es menor y lo compensas con cantidad.',
  },
  {
    valor: 'pieza',
    etiqueta: 'Pieza',
    apodo: 'Edición',
    resumen: 'Menos piezas, más trabajo en cada una',
    paraCliente: 'Necesito pocas piezas pero bien trabajadas: ritmo, gráficos, color, sonido.',
    paraEditor: 'Trabajas menos piezas y cobras más por cada una. El plazo es más largo.',
  },
];

export function infoModalidad(valor) {
  return MODALIDADES.find((m) => m.valor === valor) || MODALIDADES[0];
}

/* ── Verificación ──────────────────────────────────────────────
   El check confirma dos cosas que el cliente no puede comprobar
   solo: que quien aparece en el perfil es quien edita, y que no
   terceriza sin decirlo. Por eso es videollamada y no formulario.

   La certificación de IA sale de la misma llamada, y es la única
   forma en que la IA aparece en el producto: como una habilidad
   verificada de una persona, nunca como algo que hace la app.    */
export const VERIFICACION = {
  GRATIS: true,
  CANAL: 'WhatsApp',
};

export const ESPECIALIDADES = [
  { valor: 'podcast', etiqueta: 'Podcast' },
  { valor: 'gaming', etiqueta: 'Gaming' },
  { valor: 'entrevistas', etiqueta: 'Entrevistas' },
  { valor: 'anuncios', etiqueta: 'Anuncios' },
];

export const PLATAFORMAS_PUBLICACION = ['TikTok', 'Instagram', 'YouTube', 'Facebook', 'X'];

export const PLATAFORMAS_PORTAFOLIO = [
  { valor: 'youtube', etiqueta: 'YouTube' },
  { valor: 'tiktok', etiqueta: 'TikTok' },
  { valor: 'instagram', etiqueta: 'Instagram' },
  { valor: 'drive', etiqueta: 'Drive' },
  { valor: 'otro', etiqueta: 'Otro' },
];

export const METODOS_COBRO = ['Transferencia bancaria', 'QR Simple', 'Tigo Money', 'Otro'];
