# Sistema de diseño de Inclip

Verdad visual compartida por la landing y la web app. La verdad de producto vive en
[PRODUCT.md](PRODUCT.md); este archivo solo decide cómo se ve y cómo se comporta.

**Para el chat de desarrollo de la app: pega este archivo completo junto a
`PROMPT-WEBAPP-MVP-EDITORES.md`.** El brief define qué construir; esto define cómo se ve.

> **Cambio de paleta, julio 2026.** La identidad anterior era cian `#00E5FF` + violeta `#7C5CFF`
> sobre azul-negro frío. Se retiró: cian y violeta sobre oscuro es la paleta por defecto de
> las herramientas de IA, y hacía que Inclip pareciera una startup de IA más en vez de un
> mercado donde circula dinero real. **Cualquier referencia a la paleta vieja en briefs
> anteriores queda anulada por este archivo.**

> **Terminología, agosto 2026.** El usuario que edita es **editor**. "Clipero" dejó de ser un tipo
> de usuario y pasó a ser una de sus dos **modalidades**: Clipero (volumen, muchos clips de un
> mismo material) y Edición (menos piezas, más trabajadas). Un editor puede tener las dos.

> **Rediseño de la landing, septiembre 2026.** La landing pasó a un portón con dos lados y un
> sistema de movimiento propio. **La app no cambia.** Todo lo de la landing vive en la
> sección 11; el resto del archivo sigue aplicando a las dos.

---

## 1. Paleta

Un solo acento en todo el producto. Sin degradados de marca, sin segundo color decorativo.
(Única excepción, solo en la landing: el naranja comportándose como luz. Ver sección 11.)

```css
:root {
  /* Superficies. Negro cálido, nunca negro puro. */
  --ink:     #0B0907;   /* fondo de la app */
  --ink-2:   #131110;   /* tarjetas, paneles, barra lateral */
  --ink-3:   #1C1917;   /* elevado: menús, modales, filas en hover */
  --line:    rgba(247,245,243,.09);   /* divisores */
  --line-2:  rgba(247,245,243,.18);   /* bordes de control */

  /* Tinta */
  --paper:   #F7F5F3;   /* texto primario */
  --muted:   #A39D98;   /* texto secundario, etiquetas */

  /* Acento único */
  --flame:   #FF5A1F;
  --flame-2: #FF7A45;   /* hover */
  --flame-t: rgba(255,90,31,.10);   /* fondo tintado */
  --flame-b: rgba(255,90,31,.34);   /* borde tintado */
}
```

### Semáforo de precio, y solo de precio

`PRODUCT.md` reserva el verde y el ámbar exclusivamente para señalar diferencias de precio
frente al presupuesto publicado. **No los uses para éxito, error, ni estado general.**

```css
--verde: #4ADE80;   /* la oferta es igual o menor a tu presupuesto */
--ambar: #FBBF24;   /* la oferta lo supera */
```

Ambos verificados sobre `--ink`: verde 11.4:1, ámbar 12.6:1.

### Estados del trabajo

Los seis estados de `trabajos` usan tinta, no color propio. El acento se reserva para lo que
requiere acción del usuario.

| Estado | Tratamiento |
|---|---|
| `abierto` | chip naranja sólido, texto `--ink` |
| `asignado` | chip contorneado `--line-2`, texto `--paper` |
| `en_progreso` | chip contorneado, texto `--muted` |
| `entregado` | chip naranja tintado (`--flame-t` + `--flame-b`), texto `--flame` |
| `completado` | chip plano `rgba(247,245,243,.07)`, texto `--muted` |
| `cancelado` / `en_disputa` | chip plano, texto `--muted`, más un icono |

### Contraste verificado

| Par | Ratio | Uso |
|---|---|---|
| `--paper` sobre `--ink` | 18.3:1 | cuerpo |
| `--muted` sobre `--ink` | 7.4:1 | secundario |
| `--muted` sobre `--ink-2` | 7.0:1 | secundario en tarjeta |
| `--flame` sobre `--ink` | 6.4:1 | acento en texto |
| `--ink` sobre `--flame` | 6.4:1 | **texto de botón primario** |

**Blanco sobre naranja da 3.1:1 y no pasa AA.** El botón primario lleva texto casi negro.
Es lo contrario de lo que hace casi todo el mundo, y es lo correcto.

---

## 2. Tipografía

**Satoshi**, una sola familia en tres pesos. Nada de emparejar dos sans parecidas.

```
Display / títulos    900, tracking -0.03em, line-height 1.03
Subtítulos           700, tracking -0.02em
Cuerpo               500, line-height 1.6
```

Números: `font-variant-numeric: tabular-nums` **siempre**. Precios, calificaciones, contadores,
fechas. Sin esto las columnas de precio bailan al actualizarse y el producto se siente barato.

Se carga desde la API de Fontshare con `preconnect` a `api.` y `cdn.fontshare.com`. **No la
autoalojes ni la instales desde npm**: la EULA lo prohíbe, el razonamiento está en la sección 10.

### Escala

```
display   clamp(2.05rem, 3.7vw, 2.7rem)
h1 app    1.5rem
h2        1.25rem
h3        1.0625rem
cuerpo    1rem
pequeño   0.9375rem
etiqueta  0.8125rem
micro     0.75rem
```

---

## 3. Forma y espacio

**Radio de 4px en todo.** Botones, tarjetas, inputs, modales. Única excepción: los chips de
estado son pastilla (`999px`). Esa es la regla completa; no hay un tercer radio.

El radio pequeño es deliberado. Las esquinas de 16px o más son la firma visual del SaaS de IA;
4px lee comercial, como un mercado, que es lo que Inclip es.

Escala de espaciado en múltiplos de 4px. Densidad de app diaria: `py-16` a `py-24` entre bloques,
`gap-3` a `gap-4` dentro de un grupo.

**Sombras: ninguna.** La jerarquía se construye con las tres superficies (`--ink`, `--ink-2`,
`--ink-3`) y con `--line`. Nada de halos de color: un `box-shadow` naranja difuso detrás de una
tarjeta es exactamente el tell que estamos evitando.

---

## 4. Componentes

### PriceDisplay
El componente más importante del producto. Regla de `PRODUCT.md`: **el total va grande y
protagónico, el precio por clip va debajo, pequeño y gris.**

```
Bs 1.400          ← 2.25rem, peso 900, tracking -0.04em, tabular
70 Bs por clip · 20 clips   ← 0.875rem, --muted
```

En listados de trabajos el total es lo que engancha al editor. No lo empates en tamaño con
el precio unitario, y no inviertas la jerarquía nunca.

### Button
```
primario    bg --flame, texto --ink, peso 700, radio 4px
            hover: bg --flame-2
secundario  borde 1px --line-2, texto --paper
            hover: borde --flame, texto --flame
peligro     borde 1px, texto --muted; confirmación en modal, nunca botón rojo suelto
:active     transform: scale(.985)
```
Etiquetas de 1 a 3 palabras. Una etiqueta por intención en toda la app: si "Publicar trabajo"
es la acción, no aparece también como "Crear trabajo" en otra pantalla.

### Chip de estado
Pastilla, `0.6875rem`, peso 700, `letter-spacing .04em`, mayúsculas. Ver tabla de estados.

### Card / Panel
`--ink-2`, borde 1px `--line`, radio 4px. **Sin sombra.** Hover en filas interactivas: fondo a
`--ink-3`, no elevación.

Las tarjetas cuestan atención. Para agrupar contenido que no compite por jerarquía usa
`border-top` y espacio en blanco, no una caja.

### Input
```
fondo    rgba(247,245,243,.03)
borde    1px --line-2
foco     borde --flame, outline 2px --flame con offset 2px
```
Etiqueta **arriba** del campo, siempre. Texto de ayuda debajo. Error debajo del ayuda.
Nunca placeholder como etiqueta. El placeholder debe pasar 4.5:1 contra su fondo: usa
`--muted`, no un gris más claro.

### StarRating
Estrella rellena en `--flame`, número tabular al lado en `--paper`. No pintes cinco estrellas
huecas: ocupan espacio y no aportan. Una estrella y el número basta.

### EmptyState
Obligatorio en: trabajos disponibles sin resultados, mis postulaciones vacío, sin entregas,
portafolio vacío, sin calificaciones. Cada uno con una frase de qué pasa y **una acción
sugerida**. Nunca una ilustración genérica ni un icono gigante centrado.

### Skeleton
Bloques con la forma del contenido final, `rgba(247,245,243,.05)`, brillo que recorre en 1.4s.
Nunca un spinner a pantalla completa.

---

## 5. Estructura

- **Escritorio:** barra lateral fija de 220px en `--ink-2`, contenido a la derecha.
- **Móvil:** navegación inferior fija, 4 destinos máximo, misma superficie.
- **Mobile-first obligatorio.** `PRODUCT.md` lo registra como restricción de producto: los
  editores entran casi siempre desde el celular. Diseña la pantalla del editor en 375px
  primero y expándela después.
- Altura de la barra superior: 64px máximo.
- Usa `min-h-[100dvh]`, nunca `h-screen`. En Safari iOS la barra de direcciones rompe `h-screen`.

---

## 6. Movimiento

La app es modo **operar**, no modo **persuadir**. Aquí el movimiento sirve al feedback y a la
continuidad, no a la voz de marca. La landing puede permitirse una secuencia coreografiada;
la app no.

```
100-150 ms   feedback inmediato (pulsación, hover)
150-300 ms   cambio de estado rutinario
300-500 ms   transición de layout, modal, cambio de vista
```

Curva: `cubic-bezier(.16, 1, .3, 1)`. Sin rebote, sin elástico.

Reglas duras:
- Anima solo `transform` y `opacity`. Nunca `width`, `height`, `top`, `left`.
- Nada de `window.addEventListener('scroll')`. Usa `IntersectionObserver` o
  animaciones dirigidas por scroll de CSS.
- Toda animación necesita su alternativa bajo `@media (prefers-reduced-motion: reduce)`.
- **El contenido nunca puede depender de JavaScript para ser visible.** Nada de `opacity: 0`
  esperando un observer: en un renderizador headless o una pestaña en segundo plano ese
  evento no llega y la pantalla se publica en blanco.
- Ningún bucle infinito decorativo. Si añades uno, debe pausarse fuera de pantalla.

Momentos que sí merecen movimiento en la app:
1. La oferta aceptada al elegir un editor (cambio de estado, y es la decisión más importante).
2. La previsualización en vivo del total mientras el editor escribe su contraoferta.
3. La entrada de una postulación nueva en la lista.

---

## 7. Lo que no se hace

Estos patrones están prohibidos en la app, no solo en la landing. Son las firmas que hacen
que un producto se lea como generado, y el objetivo declarado del rediseño es lo contrario.

- **Texto con degradado.** `background-clip: text` no se usa. El énfasis viene del peso o del color sólido.
- **Halos de color.** Un `box-shadow` naranja difuso detrás de una tarjeta o un precio.
- **Negro puro** `#000000` y blanco puro `#FFFFFF`. Matan la profundidad.
- **Rejilla decorativa de fondo.** Líneas de 1px en dos ejes solo si la superficie es un lienzo real.
- **Tarjetas idénticas repetidas** con icono, título y texto como estructura de una pantalla.
- **Etiqueta en mayúsculas con tracking encima de cada sección.** Como mucho una por pantalla.
- **Numeración decorativa** `01 / 02 / 03` salvo que el orden cargue información que el usuario necesita.
- **Em-dash** (`—`) en cualquier texto visible. Usa punto, coma, paréntesis o guion normal.
- **Nombres genéricos** en datos de ejemplo. Usa nombres bolivianos reales y verosímiles
  (Camila Rojas, Diego Peñaranda, Mariana Ortuño), nunca "Juan Pérez" ni "Usuario 1".
- **Cifras falsamente precisas.** Sin datos reales detrás, no inventes porcentajes ni promedios.
  `PRODUCT.md` lo registra como principio: métricas reales o ninguna.

---

## 8. Copy

Español latino neutro, tuteo, frases cortas. Un solo registro en todo el producto.

Los controles nombran su acción: "Aceptar oferta", no "Continuar". Los errores nombran el
problema y la salida: "No pudimos subir el archivo. Pesa más de 500 KB, comprímelo e intenta
de nuevo", no "Ocurrió un error".

No prometas ingresos concretos a los editores, en ninguna pantalla.

---

## 9. Referencia viva

La landing en `landing-cliperos/index.html` usa estos mismos tokens en CSS plano, más GSAP para
el movimiento (sección 11). Sirve como referencia ejecutable: el simulador del hero, el panel
de estados del trabajo, los chips y el `PriceDisplay` ya están construidos y verificados en
contraste. Cuando dudes de cómo se ve algo, ábrela.

---

## 10. Estado de la migración de la app

**No empieces la migración de cero: la capa de tokens ya está hecha.** Esto se aplicó
directamente sobre `app-cliperos/` el 29 de julio. Verificado: cero hex de la paleta retirada,
cero clases violeta, cero degradados de marca en `src/`.

### Ya está hecho, no lo repitas

| Archivo | Qué se hizo |
|---|---|
| `tailwind.config.js` | Tokens nuevos + alias heredados + radio aplastado a 4px + Satoshi |
| `src/index.css` | Sistema completo reescrito. Mismos nombres de clase, valores nuevos |
| `src/lib/estados.js` | Seis tratamientos nombrados. Verde y ámbar retirados de los estados |
| `index.html` | theme-color, favicon, fondo, noscript y carga de Satoshi |
| 3 componentes | Degradados cian a violeta cambiados por naranja sólido |

### Cómo funcionan los alias

Las clases que ya existen en `src/` (`bg-base`, `bg-surf`, `text-mut`, `text-cy`, `bg-cy/10`)
**siguen funcionando y ya pintan los colores nuevos**, porque el config las redefine:

```
base → ink #0B0907      surf → ink2 #131110     surf2 → ink3 #1C1917
mut  → muted #A39D98    cy   → flame #FF5A1F    vi    → muted (no hay segundo acento)
ok   → verde #4ADE80    warn → ambar #FBBF24    bad   → rojo  #F87171
```

Quedan unas 262 apariciones de estos alias. **No hagas un reemplazo masivo**: renómbralas al
nombre nuevo solo cuando toques ese archivo por otra razón. Cuando no quede ninguna, borra el
bloque de alias del config. Un barrido global de 262 puntos sin motivo es riesgo sin ganancia.

### Lo que faltaba, y cómo quedó

Cerrado el 29 de julio de 2026. El build compila limpio en 123 módulos.

1. **`npm install`.** Resuelto.
2. **Forma de los componentes de `src/components/ui/`.** Revisada contra la sección 4.
   `StarRating` era el peor caso: pintaba cinco estrellas y además en ámbar, que es color
   reservado al precio. Ahora es una estrella naranja y el número tabular. `PriceDisplay` pasó
   a `2.25rem` peso 900 con el unitario en `0.875rem` gris. `Skeleton` espeja las medidas
   reales del contenido. `EmptyState` perdió el icono centrado. `Button` ya estaba bien.
3. **Estados vacíos.** Los cinco, hechos. El de "todavía nadie ofertó" prometía una acción que
   no existía, así que se construyó: un modal para corregir precio y material mientras el
   trabajo sigue abierto, que son las dos causas reales de una publicación sin ofertas.
4. **Verde y ámbar.** Una auditoría encontró 18 usos fuera de la diferencia de precio (éxito en
   toasts, depósito confirmado, plazos urgentes, "sin comisión"). Todos reasignados. Ver la
   regla al final de esta sección.

### Satoshi se queda en el CDN. No la autoalojes

Estaba anotado como mejora pendiente y **se decidió en contra tras leer la licencia.**

La EULA de Fontshare (Indian Type Foundry, cláusula 02) lista subir la fuente a un servidor
público entre las formas de distribución prohibidas, y exige consentimiento escrito para
transmitirla por Internet en font serving. La misma licencia, en cambio, describe la API de
Fontshare como la vía por la que el archivo viaja desde los servidores de ITF sin que nosotros
lo alojemos: es decir, la ruta que ya usamos es la única sin zona gris.

La redacción se contradice, porque el paquete de descarga trae una carpeta `WEB/` con
instrucciones de autoalojamiento firmadas por ITF. Ante esa ambigüedad, en un producto por el
que va a pasar dinero real no vale la pena ganar unos cientos de milisegundos.

Lo que sí se hizo: `preconnect` a **los dos** hosts (`api.` y `cdn.fontshare.com`). El CSS sale
del primero y el `.woff2` del segundo, y ese salto no arranca hasta que vuelve el primero;
faltaba la mitad. Está aplicado en la app y en la landing, con la nota larga en
`app-cliperos/index.html`.

Si algún día quieres el rendimiento sin la duda, la cláusula pide consentimiento escrito del
licenciante: pedirlo a ITF lo resuelve de raíz.

Los `.otf` y `.ttf` del paquete sí se pueden instalar y usar para diseñar sin discusión alguna.

### Una regla que ya se rompió una vez

`estados.js` usaba verde para `completado` y ámbar para `entregado`. En la lista de
postulaciones conviven los estados y las diferencias de precio: si el verde significa dos cosas,
el editor no sabe cuál está leyendo. **Verde y ámbar no vuelven a los estados.** El naranja
marca lo que necesita atención ahora, la tinta neutra lo que avanza solo, lo plano lo cerrado.

---

## 11. Landing: portón y dos lados

Rediseño de septiembre de 2026. **La app no cambia**: esta sección aplica solo a
`landing-cliperos/`. Todo lo anterior (paleta, tipografía, forma, prohibiciones, copy) sigue vigente.

### Arquitectura

- Son **dos páginas completas en un solo documento**: `#clientes` (quien busca editores) y
  `#editores` (quien quiere trabajar). No se mezclan: cada lado tiene su hero, sus secciones, su
  FAQ y su cierre. Lo único compartido es el footer.
- **Portón** al entrar, con dos botones **tocables desde el primer frame**. La animación del logo
  ocurre alrededor de los botones, nunca antes: nada retiene a quien ya sabe a qué vino.
- Elegir un lado no cambia de página. El lado sube como telón sobre el portón.
- **Enlaces directos** `#clientes` y `#editores` saltan el portón. Las anclas internas llevan el
  prefijo de su lado (`#editores-faq`) y abren ese lado. Cada anuncio apunta al hash de su público.
- **Atrás** vuelve al portón con `history.pushState`; no saca del sitio.
- **Cambiar de lado** está siempre disponible en la píldora de navegación.
- **Sin JS** los dos lados se muestran apilados y los botones del portón son anclas.

### Una etiqueta por intención

| Intención | Etiqueta |
|---|---|
| Elegir el lado cliente | Busco editores |
| Elegir el lado editor | Soy editor |
| Registrarse como cliente | Publicar mi trabajo |
| Registrarse como editor | Crear mi perfil |

Los botones del portón nunca registran a nadie, y los de registro nunca cambian de lado.

### El logo es la pregunta

Dos eslabones idénticos entrelazados: los dos lados del mercado. `img/logo-inclip.svg` trae cada
eslabón como path propio (`#eslabon-a`, `#eslabon-b`); uno es exactamente el otro rotado 180°.

En el portón, **cada eslabón pertenece a un botón**. Al enfocar o pasar sobre un botón, su eslabón
se enciende y el otro se atenúa. Al elegir, el eslabón elegido avanza. Toda animación del logo en la
landing parte de esa relación.

### Tono: oscuro, con un solo telón claro por lado

El sitio vive en `--ink`. **Una sola sección por lado sube en claro**: la que explica la mecánica
en cuatro pasos. No se alterna más, para que la landing se siga leyendo como la misma marca que la
app oscura.

```css
/* Telón claro. Solo dentro de .telon-claro */
--papel:       #F7F5F3;   /* fondo (el mismo --paper) */
--papel-2:     #ECE8E3;   /* tarjetas sobre claro */
--tinta:       #0B0907;   /* texto   18.28:1 sobre papel, 16.30:1 sobre tarjeta */
--gris-tinta:  #6B6560;   /* secundario  5.28:1 / 4.71:1 */
--flame-tinta: #B8360A;   /* naranja como TEXTO  5.41:1 / 4.82:1 */
--linea-tinta: rgba(11,9,7,.10);
```

**El naranja de marca no se usa como texto sobre claro: da 2,87:1.** Para texto naranja en el
telón va `--flame-tinta`. El naranja de marca sigue sirviendo como relleno de botón con texto
oscuro (6,37:1).

### La luz como material

En la landing, y solo ahí, el naranja puede comportarse como **luz**: el resplandor de amanecer
del cierre y los pulsos que viajan por pistas. Es la única excepción a "sin degradados".
Nunca sobre texto, nunca en botones, nunca como halo detrás de una tarjeta o un precio.

### Motor y límites del movimiento

- **GSAP 3.15.0** (núcleo, ScrollTrigger, SplitText) por CDN con versión fijada. Licencia estándar
  gratuita. Unos 50 KB gzip.
- **Si el CDN falla, la página funciona igual.** Portón, cambio de lado, simuladores y CTAs son JS
  propio que no depende de GSAP.
- **Máximo dos secciones fijadas por lado, y solo en escritorio.** En móvil nada se fija.
- Palabra por palabra solo en titulares de hasta ~8 palabras. Nunca en párrafos.
- `prefers-reduced-motion`: sin fijados, sin scrub, sin palabra por palabra. Estado final visible.
- Los pulsos se pausan fuera de pantalla y con la pestaña oculta.
- Nada invisible por defecto: el estado oculto solo existe bajo una clase que pone el propio JS,
  con red de seguridad por tiempo.

### Vocabulario de movimiento

Cada movimiento significa algo del producto. Si no se puede decir qué, no va.

| Nombre | Qué hace | Qué significa | Dónde |
|---|---|---|---|
| Telón | un panel sube desde abajo y cubre lo anterior | cambias de contexto | portón a lado, cambio de lado, entrada del telón claro |
| Eslabones | cada eslabón responde a su botón | los dos lados del mercado | portón |
| Palabra por palabra | cada palabra nace unos px abajo y tenue, sube y se aclara | se lee a ritmo de voz | titulares |
| Punto a píldora | la navegación nace como punto y se estira | ya elegiste, ahora puedes moverte | al entrar a un lado |
| Pulsos | luz viaja por pistas hasta una tarjeta de trabajo | las ofertas llegan a tu trabajo | lado clientes |
| Rebanado | una franja de video se corta en clips verticales | un material, muchos clips | lado editores, modalidad Clipero |
| Amanecer | el cierre crece con luz desde el borde inferior | el último paso | cierre de cada lado |

