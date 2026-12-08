/* Un color por estado, decidido en un solo lugar. Si el badge de un estado se
   ve distinto en dos pantallas, el usuario cree que son dos cosas distintas.

   Regla del sistema (DESIGN.md): el naranja marca lo que necesita tu atención
   ahora. Lo que avanza solo va en tinta neutra. Lo cerrado va plano.

   Verde y ámbar NO aparecen aquí. Están reservados a la diferencia de precio
   contra el presupuesto publicado. En la lista de postulaciones conviven los
   dos significados, y si el verde dijera además "aceptada", el editor no
   sabría cuál de las dos cosas está leyendo. */

/* Tratamientos, para que ningún estado invente el suyo. Cada uno es una
   clase .tag-* de index.css: marca cuadrada más palabra. */
const ACCION   = 'tag-accion';    // requiere tu acción ya: marca naranja llena
const ESPERA   = 'tag-espera';    // te toca a ti, sin urgencia: contorno naranja
const EN_CURSO = 'tag-curso';     // avanza, tú no haces nada: contorno gris
const ACTIVO   = 'tag-activo';    // vivo y confirmado: marca papel llena
const CERRADO  = 'tag-cerrado';   // terminado: marca apagada
const PROBLEMA = 'tag-problema';  // excepción real: rojo

/* El mismo estado pide cosas distintas según quién mira: "Entregado" es
   "revisa ya" para el cliente y "espera" para el editor. `clase` es la
   vista del cliente (y del admin); `claseEditor`, la del editor. */
export const ESTADOS_TRABAJO = {
  abierto: {
    etiqueta: 'Abierto',
    clase: ESPERA,
    claseEditor: ESPERA,
    descripcionCliente: 'Recibiendo ofertas de editores.',
    descripcionEditor: 'Puedes ofertar en este trabajo.',
  },
  asignado: {
    etiqueta: 'Asignado',
    clase: ACTIVO,
    claseEditor: ACCION,
    descripcionCliente: 'Ya elegiste editor. Espera la entrega.',
    descripcionEditor: 'Es tuyo. Ponte a editar.',
  },
  en_progreso: {
    etiqueta: 'En progreso',
    clase: EN_CURSO,
    claseEditor: ESPERA,
    descripcionCliente: 'El editor está trabajando.',
    descripcionEditor: 'En curso.',
  },
  entregado: {
    etiqueta: 'Entregado',
    clase: ACCION,
    claseEditor: EN_CURSO,
    descripcionCliente: 'Revisa la entrega y apruébala o pide ajustes.',
    descripcionEditor: 'Entregado. Esperando la revisión del cliente.',
  },
  en_ajustes: {
    etiqueta: 'En ajustes',
    clase: EN_CURSO,
    claseEditor: ACCION,
    descripcionCliente: 'Pediste ajustes. El editor está corrigiendo.',
    descripcionEditor: 'El cliente pidió ajustes. Vuelve a entregar.',
  },
  completado: {
    etiqueta: 'Completado',
    clase: CERRADO,
    claseEditor: CERRADO,
    descripcionCliente: 'Trabajo cerrado.',
    descripcionEditor: 'Cerrado. El monto está en tu saldo.',
  },
  cancelado: {
    etiqueta: 'Cancelado',
    clase: CERRADO,
    claseEditor: CERRADO,
    descripcionCliente: 'Cerraste este trabajo sin elegir a nadie.',
    descripcionEditor: 'El cliente cerró este trabajo.',
  },
  en_disputa: {
    etiqueta: 'En disputa',
    clase: PROBLEMA,
    claseEditor: PROBLEMA,
    descripcionCliente: 'Lo estamos revisando. Te escribimos.',
    descripcionEditor: 'Lo estamos revisando. Te escribimos.',
  },
};

export const ESTADOS_POSTULACION = {
  pendiente: { etiqueta: 'Pendiente',  clase: ESPERA },
  aceptada:  { etiqueta: 'Aceptada',   clase: ACCION },
  rechazada: { etiqueta: 'No elegida', clase: CERRADO },
  expirada:  { etiqueta: 'Expirada',   clase: CERRADO },
  retirada:  { etiqueta: 'Retirada',   clase: CERRADO },
};

export const ESTADOS_EDITOR = {
  pendiente:   { etiqueta: 'Perfil incompleto', clase: ESPERA },
  en_revision: { etiqueta: 'En revisión',       clase: EN_CURSO },
  aprobado:    { etiqueta: 'Aprobado',          clase: ACTIVO },
  pausado:     { etiqueta: 'Pausado',           clase: PROBLEMA },
};

export const ESTADOS_RETIRO = {
  solicitado: { etiqueta: 'Solicitado', clase: ESPERA },
  procesando: { etiqueta: 'Procesando', clase: EN_CURSO },
  pagado:     { etiqueta: 'Pagado',     clase: ACTIVO },
  rechazado:  { etiqueta: 'Rechazado',  clase: PROBLEMA },
};

/** Estados en los que el trabajo ocupa un cupo de la capacidad del editor. */
export const ESTADOS_ACTIVOS = ['asignado', 'en_progreso', 'entregado', 'en_ajustes'];

export function infoEstadoTrabajo(estado) {
  return ESTADOS_TRABAJO[estado] || { etiqueta: estado, clase: CERRADO };
}
