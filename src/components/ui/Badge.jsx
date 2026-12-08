import { infoEstadoTrabajo, ESTADOS_POSTULACION, ESTADOS_EDITOR, ESTADOS_RETIRO } from '../../lib/estados';

/* Dos registros, y ninguno es pastilla:
   · ESTADO: marca cuadrada de 7px más la palabra (.tag). La marca dice
     cuánto te toca; la palabra, qué pasa.
   · DATO del trabajo (tipo, "Incluye publicación"): casillero reglado
     (.chip). Es información, no estado, y no compite con él. */

const FALLBACK = 'tag-cerrado';

export default function Badge({ children, className = '' }) {
  return <span className={`chip ${className}`}>{children}</span>;
}

function Estado({ info }) {
  return <span className={`tag ${info.clase}`}>{info.etiqueta}</span>;
}

export function BadgeEstadoTrabajo({ estado, vista = 'cliente' }) {
  const info = infoEstadoTrabajo(estado);
  return <Estado info={vista === 'editor' && info.claseEditor ? { ...info, clase: info.claseEditor } : info} />;
}

export function BadgeEstadoPostulacion({ estado }) {
  return <Estado info={ESTADOS_POSTULACION[estado] || { etiqueta: estado, clase: FALLBACK }} />;
}

export function BadgeEstadoEditor({ estado }) {
  return <Estado info={ESTADOS_EDITOR[estado] || { etiqueta: estado, clase: FALLBACK }} />;
}

export function BadgeEstadoRetiro({ estado }) {
  return <Estado info={ESTADOS_RETIRO[estado] || { etiqueta: estado, clase: FALLBACK }} />;
}

/** Dato destacado (la especialidad de un editor). Casillero con más tinta,
    no naranja: el naranja es para lo que se toca y para la línea. */
export function BadgeAcento({ children }) {
  return <span className="chip chip-fuerte">{children}</span>;
}

/** Dato neutro: tipo de trabajo, "Incluye publicación". */
export function BadgeInfo({ children }) {
  return <span className="chip">{children}</span>;
}
