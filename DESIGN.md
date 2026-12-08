# Sistema de diseño de Inclip

Verdad visual compartida por la landing y la web app. La verdad de producto vive en
[PRODUCT.md](PRODUCT.md); este archivo solo decide cómo se ve y cómo se comporta.

**Para el chat de desarrollo de la app: pega este archivo completo junto a
`PROMPT-WEBAPP-MVP-EDITORES.md`.** El brief define qué construir; esto define cómo se ve.

> **Rediseño de la app, diciembre 2026: "Mesa de cotizaciones".** La web app dejó de ser una
> rejilla de tarjetas y pasó a leerse como una mesa donde se cotiza: el presupuesto que publica el
> emprendedor es una **línea de referencia** naranja y cada oferta se lee encima o debajo de ella.
> Esquinas rectas, listas como filas regladas, cifras a escala de cartel, estado como marca
> cuadrada más palabra. **La paleta no cambió.** Las secciones 1 a 10 describen la app tal como
> quedó; la landing conserva su forma propia (radio 4px, chips pastilla) y vive en la sección 11.

> **Cambio de paleta, julio 2026.** La identidad anterior era cian `#00E5FF` + violeta `#7C5CFF`
> sobre azul-negro frío. Se retiró: cian y violeta sobre oscuro es la paleta por defecto de
> las herramientas de IA, y hacía que Inclip pareciera una startup de IA más en vez de un
> mercado donde circula dinero real. **Cualquier referencia a la paleta vieja en briefs
> anteriores queda anulada por este archivo.**

> **Terminología, agosto 2026.** El usuario que edita es **editor**. "Clipero" dejó de ser un tipo
> de usuario y pasó a ser una de sus dos **modalidades**: Clipero (volumen, muchos clips de un
> mismo material) y Edición (menos piezas, más trabajadas). Un editor puede tener las dos.

---

## 0. La idea en una línea

**Inclip es una mesa de cotizaciones.** El emprendedor ve su presupuesto como una línea y entiende
de un vistazo quién cobra menos, quién más y por cuánto, y elige. El editor ve dónde cae su precio
contra esa línea mientras lo escribe. El admin ve una cola de lo que espera su acción.

Lo que se rechaza a propósito: la rejilla de tarjetas del mercado de freelancers y el tablero de
tarjetas de estadísticas.

### Gen Z, pero serio

El público es joven y vive en TikTok e Instagram. La app no puede parecer un SaaS gris, pero por
ella pasa plata real. La regla para tener las dos cosas:

- **Lo que le da energía:** cifras enormes y seguras (Satoshi Black a 40-72 px), caras primero
  (avatares de 48 px en cada oferta, 96 px en el perfil), el bloque naranja sólido del presupuesto,
  movimiento nítido en los tres momentos que importan, copy corto y directo, tuteo.
- **Lo que lo mantiene profesional:** columnas alineadas, reglas finas, cifras tabulares, un solo
  color de acción, cero emojis, cero degradados, cero stickers. La energía la pone la escala, no la
  decoración.

---

## 1. Paleta

Un solo acento en todo el producto. Sin degradados de marca, sin segundo color decorativo.
(Única excepción, solo en la landing: el naranja comportándose como luz. Ver sección 11.)

```css
:root {
  /* Superficies. Negro cálido, nunca negro puro. */
  --ink:    #0B0907;   /* la mesa: fondo de la app */
  --ink2:   #131110;   /* paneles */
  --ink3:   #1C1917;   /* elevado: modales, toasts, fila en hover */

  /* Reglas finas. Son las que construyen la mesa. */
  --line:   rgba(247,245,243,.09);   /* divisores entre filas */
  --line2:  rgba(247,245,243,.18);   /* bordes de control */
  --line3:  rgba(247,245,243,.32);   /* hover, regla fuerte */

  /* Tinta */
  --paper:  #F7F5F3;   /* texto primario; también la selección invertida */
  --muted:  #A39D98;   /* texto secundario, rótulos */

  /* Acento único */
  --flame:  #FF5A1F;
  --flame2: #FF7A45;   /* hover */

  /* Funcionales, con uso cerrado (abajo) */
  --verde:  #4ADE80;
  --ambar:  #FBBF24;
  --rojo:   #F87171;
}
```

### El naranja va en tres lugares y en nada más

1. **La línea de referencia** (el presupuesto publicado).
2. **La cifra que pide acción**: el precio de un trabajo abierto en la lista del editor, el total
   del presupuesto en el detalle que ve el editor.
3. **Lo que se toca primero**: el botón primario. Uno por pantalla, o uno por fila en el libro de
   ofertas ("Elegir").

Todo lo demás es papel o gris. En particular:

- **Lo seleccionado no es naranja.** El filtro activo, la modalidad elegida, la plataforma marcada:
  se invierten a papel con texto `--ink`. El naranja es de la acción, no de la vista elegida.
- **Un precio acordado o una oferta van en papel**, no en naranja: ya no piden nada.
- **Los links dentro de un texto van en papel subrayado** (`.enlace`), no en naranja.
- En la lista del emprendedor, sus propios trabajos muestran el total en papel (`acento={false}`):
  él no tiene que "tomar" ese precio.

### Verde y ámbar: solo diferencia de precio

`PRODUCT.md` los reserva para la diferencia entre una oferta y el presupuesto publicado. Verde:
igual o menor. Ámbar: mayor. **Nunca para éxito, error ni estado.** El texto dice siempre lo mismo
que el color ("−200 menos que tu presupuesto"); en las filas del libro el texto queda para lector
de pantalla (`corto`) porque la línea de referencia ya dice contra qué se compara.

Verificados sobre `--ink`: verde 11.4:1, ámbar 12.6:1.

### Rojo: solo error real

Disputa, fallo de subida, campo con error, cancelar un trabajo con editor asignado. **Las acciones
reversibles no son rojas**: "Pausar", "Rechazar", "Cerrar trabajo" son botones discretos
(`quiet`) y la confirmación va en el modal.

### Contraste verificado

| Par | Ratio | Uso |
|---|---|---|
| `--paper` sobre `--ink` | 18.3:1 | cuerpo |
| `--muted` sobre `--ink` | 7.4:1 | secundario |
| `--muted` sobre `--ink2` | 7.0:1 | secundario en panel |
| `--flame` sobre `--ink` | 6.4:1 | acento en texto |
| `--ink` sobre `--flame` | 6.4:1 | **texto de botón primario y del bloque de presupuesto** |
| `--ink` sobre `--paper` | 18.3:1 | selección invertida |

**Blanco sobre naranja da 3.1:1 y no pasa AA.** El botón primario lleva texto casi negro.

---

## 2. Tipografía

**Satoshi**, una sola familia. Texto en 500, títulos en 700, cifras y `h1` en 900.

```
h1             900, tracking -0.03em, text-wrap: balance
h2, h3         700, tracking -0.02em
cuerpo         500
.cifra         900, tabular, tracking -0.04em   ← todo total en Bs
.num           tabular                         ← calificaciones, conteos, fechas
```

`font-variant-numeric: tabular-nums` **siempre** en números. Sin esto las columnas del libro de
ofertas bailan y la mesa se siente barata.

Se carga desde la API de Fontshare con `preconnect` a `api.` y `cdn.fontshare.com`. **No la
autoalojes ni la instales desde npm**: la EULA lo prohíbe, el razonamiento está en la sección 10.

### Escala (tokens de Tailwind, en rem fijos)

| Token | Tamaño | Uso |
|---|---|---|
| `text-micro` | 12 | meta, fechas, precio por clip en filas |
| `text-etiqueta` | 13 | rótulos, estados, controles segmentados |
| `text-chico` | 14 | texto secundario, mensajes |
| `text-cuerpo` | 16 | texto, nombres |
| `text-h3` | 18 | título de panel, título de fila |
| `text-h2` | 22 | título de sección |
| `text-h1` | 28 | título de página en el celular |
| `text-titular` | 40 | título de página desde `sm` |
| `text-display` | clamp(36-56) | pantallas de entrada (login, registro) |

Las cifras tienen su propia escala, más grande, porque son el protagonista:

| Token | Tamaño | Uso |
|---|---|---|
| `text-cifra-s` | 24 | total en filas (celular), ofertas del libro, bloque del presupuesto |
| `text-cifra-f` | 32 | total en filas desde `sm` |
| `text-cifra-m` | 40 | total protagonista de un trabajo |
| `text-cifra-l` | 56 | cifra de pantalla (detalle desde `sm`) |
| `text-cifra-xl` | 72 | el saldo disponible, el 404 |

Nada fuera de esta escala en la app (la página `/unete` es superficie de campaña y conserva sus
tamaños propios). **Prohibido** el medio píxel (`text-[12.5px]`) y la etiqueta en mayúsculas con
tracking: la jerarquía la da el tamaño.

---

## 3. Forma y espacio

**Esquinas rectas.** Paneles, filas, modales y toasts: `0`. Controles (botones, campos, chips,
controles segmentados): `2px`. `rounded-full` queda solo para avatares. El config de Tailwind
aplasta `rounded-lg/xl/2xl` a 2px para que nada se escape.

**Sin sombras ni halos.** La jerarquía la construyen las tres superficies y las reglas finas.

**Las listas son filas regladas, no tarjetas.** Contenedor con `border-y border-line`, cada fila
separada por `border-top: 1px solid var(--line)` (`.fila`). Hover: el fondo sube a `--ink3`, nada
flota. Un panel (`.card`) solo cuando el contenido es un módulo aparte: el precio en la columna
lateral, un formulario dentro de un modal.

**Rejilla de datos con rayitas.** Para cifras lado a lado (métricas, saldo):
`grid gap-px bg-line` con celdas `bg-ink`. La rayita de 1px sale del hueco, sin bordes dobles.

Espaciado en múltiplos de 4px. Entre secciones de una página `mt-10` a `mt-14`; dentro de una fila
`py-4` a `py-5`. Texto corrido con `max-w-[60ch]`.

---

## 4. La mesa: la firma del producto

### La línea de referencia (`LineaReferencia`, `.linea-ref`)

Un bloque naranja sólido con el presupuesto ("Tu presupuesto · Bs 1.400 · 70 Bs/clip") clavado
sobre una regla naranja de 2px que corre hasta el borde. A la derecha, opcional, una nota en
naranja ("3 de 5 entran"). Texto del bloque en `--ink`, cifra en `text-cifra-s`.

Aparece donde un precio se compara contra lo publicado:

- **Libro de ofertas** del emprendedor (detalle del trabajo).
- **Publicar**: la línea se dibuja en vivo mientras el emprendedor escribe su presupuesto.
- **Contraoferta del editor** como escala: una pista con el presupuesto en el centro (tick
  naranja) y un marcador en rombo que se desplaza a izquierda (más barato) o derecha (más caro)
  mientras escribe su precio, con su diferencia en verde o ámbar debajo.

### El libro de ofertas (`ListaPostulaciones`)

Ordenado por precio de mayor a menor. Arriba quedan las ofertas más caras que el presupuesto;
la línea se inserta **antes de la primera oferta que entra** (≤ presupuesto); debajo, las que
entran. Mientras más cerca de la línea, más cerca de lo que se publicó. Si no hay ofertas más caras,
la línea va arriba; si ninguna entra, va al final.

Orden alternativo por calificación o por fecha (`OrdenOfertas`, control segmentado): la línea
queda arriba como referencia y cada fila dice su diferencia.

Cada fila (`FilaOferta`), en escritorio cuatro columnas `48px | 1fr | 9.5rem | 13rem`:

1. Avatar de 48px (la cara primero).
2. Nombre, sello de verificado, sello IA; debajo una línea de meta: estrellas, trabajos hechos,
   **"Entrega en N días" en papel y negrita**, cuándo ofertó. El mensaje del editor debajo, con
   una regla a la izquierda.
3. La cifra, alineada a la derecha con ancho fijo: se comparan bajando la vista por una sola
   columna. Debajo el precio por clip y la diferencia (−200 / +250).
4. "Ver perfil" (secundario) y "Elegir" (primario).

En el celular la cifra queda a la derecha del nombre y los botones bajan a una fila de dos.

### Filas de trabajo (`TrabajoCard`, `ListaTrabajos`)

Una fila por trabajo. Escritorio: `10.5rem | 1fr | auto`. La cifra a la izquierda (`cifra-s`,
`cifra-f` desde `sm`), naranja si el trabajo está abierto y el que mira es el editor; título, meta
(clips · modalidad · tipo · "Incluye publicación"); a la derecha el plazo ("Faltan 2 días" en
naranja solo si es urgente, rojo si venció). Un pie opcional para estado ("3 ofertas por revisar",
"Ya ofertaste").

### Control segmentado (`.segmento`)

Filtros, orden y elecciones de una opción. Caja con regla `--line2`, 4px de relleno, botones de
32px (40px en pantallas táctiles). El activo (`aria-pressed="true"` o `aria-current="page"`) se
invierte a papel. Con conteo cuando aporta ("Abiertos 2").

En la lista del editor, los filtros viven en un `<details>` que en el celular arranca cerrado
("Filtrar y ordenar", con el número de filtros activos): el primer trabajo tiene que verse en la
primera pantalla.

---

## 5. Componentes

### PriceDisplay
**El total va grande y protagónico, el precio por clip va debajo, chico y gris.**

```
Bs 1.400                       ← .cifra, cifra-m (md) o cifra-m → cifra-l (lg)
70 Bs por clip · 20 clips      ← text-chico, --muted
```

`acento` decide naranja o papel (sección 1). La jerarquía no se invierte ni se empata nunca.

### DiferenciaPrecio
`−200 menos que tu presupuesto` en verde, `+250 más que tu presupuesto` en ámbar, "Acepta tu
precio" cuando es igual. `quien="el"` para la vista del editor ("el presupuesto"). `corto` deja
la cifra visible y el resto para lector de pantalla.

### Button
```
primario    bg --flame, texto --ink, 700, radio 2px. hover --flame2
secundario  borde --line2, texto --paper. hover borde --line3 (nunca naranja)
quiet       solo texto --muted. hover --paper. Para lo reversible y lo que no compite
peligro     borde rojo al 40%, texto --rojo. Solo destructivo de verdad
alto        44px mínimo; sm 36px (44px en táctil); lg 52px
:active     scale(.97)
```
Etiquetas de 1 a 3 palabras. Una etiqueta por intención en toda la app.

### Estado (`.tag-*`, `BadgeEstadoTrabajo`)
**Marca cuadrada de 7px más la palabra.** Nunca pastilla, nunca mayúsculas. La marca dice cuánto
te toca:

| Clase | Marca | Significa |
|---|---|---|
| `tag-accion` | naranja llena | actúa ya |
| `tag-espera` | contorno naranja | te toca, sin apuro |
| `tag-activo` | papel llena | vivo y confirmado |
| `tag-curso` | contorno gris | avanza solo, no haces nada |
| `tag-cerrado` | gris apagada | terminado |
| `tag-problema` | roja | excepción real |

El mismo estado pide cosas distintas según quién mira, así que `estados.js` tiene `clase` (vista
del emprendedor y del admin) y `claseEditor`:

| Estado | Emprendedor | Editor |
|---|---|---|
| `abierto` | espera | espera |
| `asignado` | activo | **acción** (ponte a editar) |
| `en_progreso` | en curso | espera |
| `entregado` | **acción** (revisa) | en curso |
| `en_ajustes` | en curso | **acción** (vuelve a entregar) |
| `completado`, `cancelado` | cerrado | cerrado |
| `en_disputa` | problema | problema |

`BadgeEstadoTrabajo` recibe `vista="editor"` en las pantallas del editor.

### Chip
Dato del trabajo (tipo, modalidad, especialidad): caja de 24px con regla `--line2`, radio 2px,
texto gris en caja normal. `.chip-fuerte` para el dato principal. **Nunca naranja**: un chip es un
dato, no una acción.

### Meta (`Meta`)
Una línea de datos separados por "·". Cada dato lleva su punto adelante y el punto se envuelve con
él, así que nunca queda un "·" colgando al final de un renglón en el celular.

### FilaEnlace
Fila para un link externo (carpeta de entrega, material, certificado): título, dominio debajo,
flecha a la derecha, "(se abre en otra pestaña)" para lector de pantalla.

### Avatar
`sm 32 · md 40 · ml 48 · lg 64 · xl 96`. Iniciales sobre `--ink3` cuando no hay foto. `ml` en el
libro de ofertas, `xl` en el perfil público.

### Panel (`.card`), cabecera de panel (`.panel-cab`), rótulo (`.rotulo`)
Panel: `--ink2`, regla `--line`, radio 0. Cabecera: título y dato sobre una regla, como la cabeza
de una columna. Rótulo: 13px gris en caja normal.

### Input (`.field`)
48px de alto, 16px de letra (con menos el iPhone hace zoom), regla `--line2`, foco en borde
naranja. Etiqueta **arriba**, ayuda debajo, error debajo de la ayuda, todos con `max-w-[60ch]`.
Nunca placeholder como etiqueta.

### StarRating
Una estrella naranja y el número tabular. Sin calificaciones: estrella apagada y "Sin
calificaciones". Nunca cinco estrellas huecas.

### EmptyState
Obligatorio en toda lista que puede estar vacía. Título, una frase de qué pasa y **una acción**.
Alineado a la izquierda, sin icono gigante.

### Skeleton
Con la forma exacta de la fila final (`SkeletonTarjetas` espeja la fila de trabajo,
`SkeletonFilas` la de oferta, con su avatar). Nunca un spinner a pantalla completa.

---

## 6. Estructura

- **Barra superior de 56px** (`h-14`), pegada arriba, `--ink` al 95% con desenfoque: logo,
  secciones (desde `lg`), cuenta y "Salir".
- **Celular y tablet (< `lg`):** navegación inferior fija con la sección activa marcada por una
  regla naranja arriba. 4 destinos máximo.
- Contenido hasta 1280px (`max-w-content`). Título de página con `Encabezado`: `h1` de 28px,
  40px desde `sm`, bajada gris de hasta 60 caracteres.
- **Detalles:** contenido a la izquierda y una columna de 320-360px a la derecha con el precio y la
  acción, pegada al hacer scroll. En el celular la columna va debajo, **salvo en el detalle del
  editor**, donde el precio y "Aceptar precio / Poner mi precio" van primero: es lo que vino a
  decidir.
- **Mobile-first obligatorio.** Los editores entran casi siempre desde el celular: las pantallas
  del editor se diseñan en 375px primero.
- `min-h-dvh`, nunca `h-screen`.

---

## 7. Movimiento

La app es modo **operar**: el movimiento sirve al feedback y a la continuidad.

```css
--salida: cubic-bezier(.16, 1, .3, 1);   /* la única curva */
--rapido: 140ms;   /* hover, pulsación, cambio de color */
--normal: 220ms;   /* cambio de estado */
--entra:  320ms;   /* algo aparece */
```

Lo que se mueve, y nada más:

1. **Filas que llegan** (`.entra`): suben 8px y aparecen, con 40ms de escalón por índice, tope en 8.
   Solo en la carga; la fila se puede tocar desde el primer frame.
2. **Elegir una oferta:** mientras se confirma, las demás bajan a 40% de opacidad en 220ms. Queda
   claro cuál se va.
3. **Contraoferta:** el marcador se desplaza sobre la escala mientras el editor escribe.
4. **Modales** entran con `.rise` y salen con `.sale` (160ms), simétricos. Los toasts entran con `.rise`.
5. **Botones:** `scale(.97)` al presionar.

Reglas duras:
- Solo `transform` y `opacity`. Nunca `width`, `height`, `top`, `left`.
- Todo anima de visible a visible (`both`): si la animación no corre, el contenido igual se ve.
- `prefers-reduced-motion`: el desplazamiento vale 0 y las entradas quedan como fundido. No se
  apaga todo: el cambio de estado se tiene que seguir viendo.
- Sin transiciones entre rutas ni en la navegación: se usan cientos de veces al día.
- Ningún bucle decorativo. El único bucle es `.dot-live`, sobre estado real.

---

## 8. Lo que no se hace

- **Texto con degradado**, **halos de color**, **sombras**.
- **Negro puro** `#000000` y **blanco puro** `#FFFFFF`.
- **Tarjetas idénticas repetidas** como estructura de una pantalla. Una lista es filas.
- **Rejilla de tarjetas de estadísticas.** Las métricas van en una rejilla reglada con una cola
  de "Te toca" arriba.
- **Mayúsculas con tracking** en rótulos, estados o secciones.
- **Pastillas.** El estado es marca cuadrada; el chip es caja recta.
- **Naranja en lo seleccionado, en chips o en links.** Ver sección 1.
- **Rojo en acciones reversibles.**
- **Numeración decorativa.** Solo cuando el orden es información (los pasos 01 a 05 de Publicar
  sí lo son).
- **Em-dash** (`—`) en texto visible.
- **Emojis, stickers, ilustraciones genéricas.** La energía viene de la escala.
- **Nombres genéricos** en datos de ejemplo. Nombres bolivianos verosímiles.
- **Cifras falsamente precisas.** Sin datos, "-" con la razón debajo.
  Métricas reales o ninguna.

---

## 9. Copy

Español latino neutro, tuteo, frases cortas. Un solo registro en todo el producto.

Los controles nombran su acción: "Elegir", "Aceptar precio", "Poner mi precio", "Aprobar y liberar
pago". Los errores nombran el problema y la salida.

No prometas ingresos concretos a los editores, en ninguna pantalla.

---

## 10. Referencia viva y decisiones que no se reabren

### Ver las pantallas sin cuenta: modo muestra

`src/dev/muestra.js` es un cliente de Supabase falso con datos de ejemplo, **solo en desarrollo**
(`import.meta.env.DEV`; no entra al build de producción, verificado buscando sus datos en `dist/`).

```
npm run dev
http://localhost:5173/?muestra=cliente    → Valeria Rojas, emprendedora, con 5 trabajos
http://localhost:5173/?muestra=editor     → Mateo Quispe, editor aprobado
http://localhost:5173/?muestra=admin      → panel de admin
http://localhost:5173/?muestra=salir      → vuelve al Supabase real
```

El modo queda guardado en la pestaña (`sessionStorage`). Las escrituras no se guardan. Sirve para
revisar diseño; no prueba permisos (RLS) ni flujos reales.

### La landing

`landing-cliperos/index.html` usa la misma paleta y Satoshi en CSS plano, más GSAP (sección 11).
Su forma es distinta a propósito: radio de 4px y chips pastilla.

### Satoshi se queda en el CDN. No la autoalojes

La EULA de Fontshare (Indian Type Foundry, cláusula 02) lista subir la fuente a un servidor
público entre las formas de distribución prohibidas, y exige consentimiento escrito para
transmitirla por Internet en font serving. La misma licencia describe la API de Fontshare como
la vía por la que el archivo viaja desde los servidores de ITF sin que nosotros lo alojemos: la
ruta que ya usamos es la única sin zona gris.

La redacción se contradice (el paquete trae una carpeta `WEB/` con instrucciones de
autoalojamiento), y ante esa ambigüedad, en un producto por el que pasa dinero real, no vale la
pena ganar unos cientos de milisegundos. `preconnect` a **los dos** hosts (`api.` y
`cdn.fontshare.com`). Si algún día se quiere el rendimiento sin la duda, pedir consentimiento
escrito a ITF lo resuelve.

### Verde y ámbar no vuelven a los estados

`estados.js` usó una vez verde para `completado` y ámbar para `entregado`. En el libro de ofertas
conviven estados y diferencias de precio: si el verde significa dos cosas, nadie sabe cuál está
leyendo. El naranja marca lo que necesita atención ahora, la tinta neutra lo que avanza solo, lo
apagado lo cerrado.

### Los alias de la paleta vieja ya no existen

`bg-base`, `text-cy`, `text-mut` y compañía se migraron y se borraron del config en diciembre de
2026. Usa `ink`, `ink2`, `ink3`, `paper`, `muted`, `flame`, `line`, `line2`, `line3`.

---

## 11. Landing: portón y dos lados

Rediseño de septiembre de 2026. Esta sección aplica solo a `landing-cliperos/`. La paleta, la
tipografía, las prohibiciones y el copy de arriba siguen vigentes; **la forma no**: la landing usa
radio de 4px en todo y chips de estado en pastilla, no las esquinas rectas de la app.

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

