/** @type {import('tailwindcss').Config} */

/* Tokens de DESIGN.md. La paleta anterior (cian #00E5FF + violeta #7C5CFF sobre
   azul-negro frío) quedó retirada: era la paleta por defecto de las herramientas
   de IA y hacía que Inclip pareciera una startup de IA más en vez de un mercado
   donde circula dinero.

   Los alias de la paleta vieja (base, surf, mut, cy, vi, ok, warn, bad) ya no
   tienen usos y se borraron. Usa solo los nombres de abajo. */

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        /* ── Superficies. Negro cálido, nunca negro puro. ── */
        ink:   '#0B0907',   // fondo de la app
        ink2:  '#131110',   // tarjetas, paneles, barra lateral
        ink3:  '#1C1917',   // elevado: menús, modales, filas en hover

        /* ── Tinta ── */
        paper: '#F7F5F3',   // texto primario   18.3:1 sobre ink
        muted: '#A39D98',   // texto secundario  7.4:1 sobre ink

        /* ── Acento único. No hay segundo color de marca. ── */
        flame:  '#FF5A1F',  // 6.4:1 sobre ink
        flame2: '#FF7A45',  // hover

        /* ── Semáforo de precio. SOLO para la diferencia contra el
              presupuesto publicado, nunca para éxito ni estado general. ── */
        verde: '#4ADE80',   // la oferta iguala o baja tu presupuesto
        ambar: '#FBBF24',   // la oferta lo supera

        /* ── Rojo funcional. Solo destructivo y error real: disputa,
              cancelación, fallo de subida. Nunca decorativo. ── */
        rojo:  '#F87171',   // 7.2:1 sobre ink

        /* ── Reglas finas: divisores, controles, regla fuerte ── */
        line:  'rgba(247,245,243,0.09)',
        line2: 'rgba(247,245,243,0.18)',
        line3: 'rgba(247,245,243,0.32)',
      },

      borderColor: {
        line:  'rgba(247,245,243,0.09)',   // divisores
        line2: 'rgba(247,245,243,0.18)',   // bordes de control
        line3: 'rgba(247,245,243,0.32)',   // borde en hover, regla fuerte
      },

      /* Mesa de cotizaciones: esquinas rectas. Paneles y filas en 0,
         controles en 2px. `full` queda solo para avatares y puntos.
         Las escalas viejas (lg, xl, 2xl) se aplastan a 2px a propósito,
         para que las clases que ya existen queden dentro del sistema. */
      borderRadius: {
        none: '0',
        DEFAULT: '2px',
        sm: '2px',
        md: '2px',
        lg: '2px',
        xl: '2px',
        '2xl': '2px',
        '3xl': '2px',
        full: '9999px',
      },

      /* Escala de la app. Fija en rem: en una herramienta un título que se
         encoge con la ventana se lee peor, no mejor. Las cifras son aparte:
         son el protagonista y van a escala de cartel. */
      fontSize: {
        micro:    ['0.75rem',   { lineHeight: '1.35' }],          // 12  meta, fechas
        etiqueta: ['0.8125rem', { lineHeight: '1.4' }],           // 13  rótulos, cabeceras de columna
        chico:    ['0.875rem',  { lineHeight: '1.5' }],           // 14  texto secundario, celdas
        cuerpo:   ['1rem',      { lineHeight: '1.55' }],          // 16  texto
        h3:       ['1.125rem',  { lineHeight: '1.3' }],           // 18  título de panel
        h2:       ['1.375rem',  { lineHeight: '1.2' }],           // 22  título de sección
        h1:       ['1.75rem',   { lineHeight: '1.1' }],           // 28  título de página
        titular:  ['2.5rem',    { lineHeight: '1.02' }],          // 40  título de página desde sm
        'cifra-s': ['1.5rem',   { lineHeight: '1' }],             // 24  total en filas (móvil)
        'cifra-f': ['2rem',     { lineHeight: '1' }],             // 32  total en filas (escritorio)
        'cifra-m': ['2.5rem',   { lineHeight: '0.95' }],          // 40  total protagonista
        'cifra-l': ['3.5rem',   { lineHeight: '0.92' }],          // 56  cifra de pantalla
        'cifra-xl': ['4.5rem',  { lineHeight: '0.9' }],           // 72  el saldo, el 404
        display:  ['clamp(2.25rem, 6vw, 3.5rem)', { lineHeight: '1' }], // pantallas de entrada
      },

      maxWidth: { content: '1280px' },

      fontFamily: {
        sans: ['Satoshi', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },

      transitionTimingFunction: {
        salida: 'cubic-bezier(.16, 1, .3, 1)',
      },
    },
  },
  plugins: [],
};
