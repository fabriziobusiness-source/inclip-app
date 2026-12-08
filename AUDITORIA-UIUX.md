# Auditoría UI/UX de Inclip (web app)

Diciembre 2026. Hecha con **unslop** (señales de UI genérica), **impeccable audit** (calidad técnica) y **find-animation-opportunities** (movimiento). DESIGN.md manda: cuando unslop sugiere otra cosa por defecto (radios de 8 a 16 px, pesos 400 a 500, neutros grises), gana DESIGN.md, porque Inclip ya tiene una marca real y unslop mismo dice que se respeta.

**Qué vi:** admin (métricas, editores, emprendedores) y perfil público de un editor, en producción, en escritorio y en 375 px. Las pantallas de editor y emprendedor con sesión iniciada las revisé **en el código**, no en pantalla, porque no puedo entrar con esas cuentas.

---

## Veredicto

**Slop leve. Modo pulido, no rediseño.** La base es buena y propia: negro cálido, un solo naranja, Satoshi, radio de 4 px, botón primario con texto oscuro (contraste correcto), estados vacíos con acción, skeletons con la forma del contenido, foco visible global, trampa de foco en los modales. No hay degradados, halos, emojis ni brillos. Lo que falla es **coherencia**: el sistema está escrito en DESIGN.md pero el código se fue desviando pantalla por pantalla.

### Dirección (sale de DESIGN.md, no se inventa)

- **Producto.** Un mercado donde emprendedores bolivianos publican trabajos de edición con el precio a la vista y editores ofertan.
- **Carácter.** Comercial, directo, con plata real en juego.
- **Mundo.** La feria y la sala de edición de noche: negro cálido, una sola luz naranja.
- **Momentos.** El precio (`PriceDisplay`) y el portafolio del editor. Son lo único que debería verse rico.
- **Firma.** El total grande en naranja con el precio por clip debajo, chico y gris. Ya existe. La regla es que sea **lo único naranja grande** de cada pantalla.

---

## Puntaje técnico (impeccable)

| # | Dimensión | Puntaje | Hallazgo clave |
|---|---|---|---|
| 1 | Accesibilidad | 3/4 | Botones `sm` de ~38 px de alto en móvil, por debajo de 44 px |
| 2 | Rendimiento | 2/4 | Un solo bundle de 584 KB para todos, editores con datos móviles incluidos |
| 3 | Responsive | 3/4 | En móvil el portafolio sin miniatura llena la pantalla de cajas vacías |
| 4 | Theming | 3/4 | 23 radios fuera de la regla de 4 px, alias de color heredados (`cy`) |
| 5 | Integridad | 2/4 | 20 tamaños de letra contra 8 de la escala; mayúsculas con tracking en casi todas las pantallas |
| | **Total** | **13/20** | **Aceptable: trabajo de coherencia, no de base** |

El detector automático solo encontró 1 problema (animar `width`). Todo lo demás salió de la revisión a mano.

---

## Hallazgos por prioridad

### P1: afectan una decisión o informan mal

**1. El portafolio sin miniatura se ve roto.** `pages/perfil/PerfilPublico.jsx:167-190`
Cada pieza sin miniatura se dibuja como una caja vertical 9:16 vacía con "instagram.com" en el centro. En el celular, dos de esas cajas llenan la pantalla entera. Es la pantalla donde el emprendedor decide a quién contratar, y lo primero que ve es un hueco.
*Arreglo:* sin miniatura, la pieza es una fila compacta (icono de plataforma, título, dominio); el marco 9:16 queda solo para las que tienen imagen. Para links de YouTube, la miniatura sale gratis de `img.youtube.com` sin API.

**2. El perfil público muestra jerga interna.** `PerfilPublico.jsx:124`
El chip "APROBADO" es vocabulario de admin. El emprendedor no sabe qué significa ni en qué se diferencia del check de verificado. Y como solo un editor aprobado puede ofertar, cualquiera que llegue a ese perfil desde una oferta ya está aprobado: el chip no aporta nada.
*Arreglo:* quitarlo del perfil público. En el admin se queda.

**3. Métricas inventa ceros que parecen datos.** `pages/admin/Metricas.jsx:59,64`
"Entregas a tiempo 0%" se lee como "todos entregaron tarde", cuando en realidad todavía no hay entregas. Lo mismo "Bs 0" de precio promedio. DESIGN.md: métricas reales o ninguna. El perfil público ya lo hace bien con "-" y "Sin trabajos cerrados todavía".
*Arreglo:* "-" con la razón debajo, igual que el perfil.

### P2: coherencia del sistema

**4. Escala tipográfica rota.** 20 tamaños distintos en las pantallas (11, 11.5, 12, 12.5, 13, 13.5, 14, 14.5, 15, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 44 px). DESIGN.md §2 define 8. Los medios píxeles (12.5, 13.5) son la marca típica de UI generada. Los más usados: `13px` ×77, `12.5px` ×74, `15px` ×45.
*Arreglo:* declarar la escala de DESIGN.md como tokens de Tailwind (`micro`, `etiqueta`, `pequeño`, `cuerpo`, `h3`, `h2`, `h1`, `display`) y migrar cada valor al más cercano.

**5. Etiquetas en mayúsculas con tracking por todos lados.** 17 usos (Saldo ×5, PerfilPublico ×4, cada tarjeta de Métricas). DESIGN.md §7: como mucho una por pantalla. Los chips de estado sí van en mayúscula (lo pide §4), esos se quedan.
*Arreglo:* "Trabajos completados" en vez de "TRABAJOS COMPLETADOS", en etiquetas de cifras y secciones.

**6. Naranja y rojo en controles que no son la acción principal.**
- Especialidad ("ANUNCIOS") como chip naranja en perfil y admin (`BadgeAcento`). No es una acción, es un dato.
- "Pausar" en contorno rojo en cada editor aprobado del admin (`Editores.jsx:249`): nueve botones rojos en pantalla para una acción reversible. El rojo queda para errores.
- El filtro activo en naranja compite con el botón "Aprobar".
*Arreglo:* especialidad como chip neutro; "Pausar" como botón secundario, con la confirmación en el modal como ya está.

**7. Radios fuera de la regla.** 23 usos de `rounded-lg/xl/2xl` en 12 archivos (portafolio, filas de entregas en el detalle del cliente, modal, Bienvenida, Retiros). DESIGN.md §3: 4 px en todo, pastilla solo en chips.

**8. Métricas es una rejilla de 8 tarjetas idénticas.** 4×2, misma forma, mismo peso, la cifra naranja es un 0. Es la señal de plantilla que DESIGN.md §7 prohíbe ("tarjetas idénticas repetidas").
*Arreglo:* una cifra protagonista arriba, la que importa hoy (con 0 trabajos publicados el cuello de botella es "4 emprendedores, ninguno publicó"), y el resto como filas compactas.

**9. Botones chicos para dedo.** `index.css:121`, `.btn-sm` mide ~38 px de alto. Los editores entran desde el celular (DESIGN.md §5).
*Arreglo:* `min-height: 44px` en móvil.

**10. Un solo bundle de 584 KB.** Un editor en el celular descarga también el admin, el formulario de /unete y las pantallas del emprendedor.
*Arreglo:* `React.lazy` por rol (admin, cliente, unete). Es el cambio de rendimiento con más retorno.

### P3: pulido

- `index.css:266`: la barra de progreso de /unete anima `width`. Pasar a `transform: scaleX()`.
- `index.css:311`: `prefers-reduced-motion` mata toda animación a 0.01 ms, incluida la que confirma una acción. Aceptable hoy porque hay poca; revisar si se agrega movimiento.
- `StarRating.jsx:80`: `hover:scale-110` en estrellas; solo tiene sentido donde se califica.
- Rojo (`--rojo`) existe para errores pero DESIGN.md no lo define: documentarlo para que no se use como acento.

---

## Movimiento

La app ya es sobria y eso está bien: modo operar. DESIGN.md pide tres momentos con movimiento y **ninguno está hecho**. Filtrados por frecuencia, propósito, duración y función:

| # | Dónde | Hoy | Propósito | Frecuencia | Propuesta |
|---|---|---|---|---|---|
| 1 | Elegir editor, `cliente/DetalleTrabajo.jsx` | La oferta elegida cambia de estado de golpe | Indicar estado | Rara (una vez por trabajo) | La tarjeta elegida se queda, las demás bajan a `opacity .45` en 250 ms, el chip cambia con un fundido de 150 ms. Curva `cubic-bezier(.16,1,.3,1)` |
| 2 | Nueva oferta en la lista, `ListaPostulaciones.jsx:60` | Las ofertas aparecen todas juntas | Evitar un cambio brusco | Ocasional | Reusar `.rise` con 40 ms de escalón, solo en la primera carga |
| 3 | Total en vivo de la contraoferta, `editor/DetalleTrabajo.jsx:354` | El bloque del total aparece de golpe al escribir el primer número | Feedback | Ocasional | Fundido y subida de 200 ms **una sola vez**, cuando aparece. El número no se anima con cada tecla: atrasaría la escritura |
| 4 | Cierre de modales, `ui/Modal.jsx:52` | Entra con `.rise` pero desaparece de golpe | Coherencia espacial | Ocasional | Salida de 150 ms, `opacity` y `translateY(8px)`, simétrica a la entrada |

**Descartados a propósito:** transiciones entre rutas y en la navegación (se usan cientos de veces al día, el movimiento las vuelve lentas); elevación de tarjetas al pasar el mouse (el cambio de fondo actual es lo correcto); contador animado en Métricas (son datos que se leen, la decoración estorba).

---

## Lo que ya está bien y hay que cuidar

- Botón primario con texto oscuro sobre naranja (6.4:1), que es lo correcto y lo raro.
- Foco visible global en naranja, trampa de foco y Escape en los modales, toasts con `aria-live`.
- Estados vacíos con una frase y una acción, en todas las pantallas que DESIGN.md exige.
- Skeletons con la forma del contenido, nunca spinner a pantalla completa.
- `.rise` anima de visible a visible: si la animación no corre, el contenido igual se ve.
- Verde y ámbar respetados: solo en la diferencia de precio.
- Cero emojis, cero degradados, cero halos.

---

## Plan propuesto, por tandas

1. **Perfil público** (P1 1-2 + chip de especialidad): el mayor impacto en la decisión del emprendedor.
2. **Barrido de coherencia** (P2 4-7, 9): escala tipográfica como tokens, mayúsculas, radios, acento en secundarios, tamaño táctil. Toca casi todos los archivos, pero sin cambiar estructura.
3. **Métricas del admin** (P1 3 + P2 8).
4. **Movimiento** (los 4 de la tabla).
5. **Rendimiento** (P2 10 + barra de /unete).

---

*unslop es de Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0.*
