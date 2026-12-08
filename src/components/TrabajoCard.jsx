import { Link } from 'react-router-dom';
import { BadgeEstadoTrabajo } from './ui/Badge';
import Meta from './ui/Meta';
import { dinero, dineroUnitario, textoPlazo, diasRestantes, fecha } from '../lib/formato';
import { TIPOS_TRABAJO, infoModalidad } from '../config';

function etiquetaTipo(tipo) {
  return TIPOS_TRABAJO.find((t) => t.valor === tipo)?.etiqueta || tipo;
}

/**
 * Fila de trabajo. La usan el listado del editor y el del cliente.
 *
 * La cifra va primero y a la izquierda, con ancho fijo: bajando la vista
 * por esa columna se comparan todos los trabajos sin leer nada más. Para
 * el editor es naranja porque es lo que le pide abrir el trabajo; para el
 * cliente es su propio presupuesto y va en papel.
 *
 * Se pone dentro de <ListaTrabajos>, que da las reglas de arriba y abajo.
 */
export default function TrabajoCard({ trabajo, to, mostrarEstado = false, acento = true, pie, i = 0 }) {
  const dias = diasRestantes(trabajo.fecha_limite);
  const urgente = dias !== null && dias <= 2 && dias >= 0;
  const vencido = dias !== null && dias < 0;
  const cerrado = ['completado', 'cancelado'].includes(trabajo.estado);

  const total = trabajo.precio_acordado || trabajo.precio_total;
  const porClip = trabajo.precio_acordado_clip || trabajo.precio_por_clip;

  return (
    <Link
      to={to}
      className="fila entra group grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-3 px-3 py-5 sm:grid-cols-[10.5rem_minmax(0,1fr)_auto] sm:items-center sm:gap-x-8 sm:px-4"
      style={{ '--i': i }}
    >
      <div>
        <p className={`cifra text-cifra-s sm:text-cifra-f ${acento && !cerrado ? 'text-flame' : 'text-paper'}`}>
          {dinero(total)}
        </p>
        <p className="num mt-1.5 text-micro text-muted">
          {dineroUnitario(porClip)} por clip
        </p>
      </div>

      <div className="col-span-2 row-start-2 min-w-0 sm:col-span-1 sm:col-start-2 sm:row-start-1">
        {mostrarEstado && (
          <div className="mb-1.5">
            <BadgeEstadoTrabajo estado={trabajo.estado} />
          </div>
        )}
        <h2 className="line-clamp-2 text-cuerpo font-bold leading-snug decoration-line3 underline-offset-4 group-hover:underline">
          {trabajo.titulo}
        </h2>
        <Meta className="num mt-1 text-etiqueta text-muted">
          <span>
            {trabajo.cantidad_clips} clip{trabajo.cantidad_clips === 1 ? '' : 's'}
          </span>
          {trabajo.modalidad && <span>{infoModalidad(trabajo.modalidad).apodo}</span>}
          <span>{etiquetaTipo(trabajo.tipo)}</span>
          {trabajo.requiere_publicacion && <span>Incluye publicación</span>}
        </Meta>
        {pie && <div className="mt-2.5">{pie}</div>}
      </div>

      <div className="text-right">
        <p
          className={`text-etiqueta font-bold ${
            cerrado ? 'text-muted' : vencido ? 'text-rojo' : urgente && acento ? 'text-flame' : 'text-paper'
          }`}
        >
          {cerrado ? fecha(trabajo.fecha_limite, { corto: true }) : textoPlazo(trabajo.fecha_limite)}
        </p>
        {!cerrado && (
          <p className="num mt-1 text-micro text-muted">Entrega {fecha(trabajo.fecha_limite, { corto: true })}</p>
        )}
      </div>
    </Link>
  );
}

/** Contenedor de filas: reglas arriba y abajo, nada de caja. */
export function ListaTrabajos({ children, className = '' }) {
  return <div className={`border-y border-line ${className}`}>{children}</div>;
}
