import { Link } from 'react-router-dom';

/** Panel de la mesa: superficie un escalón arriba, regla fina, sin esquinas. */
export default function Card({ hover = false, to, className = '', children, ...props }) {
  const clases = `card ${hover ? 'card-hover' : ''} ${className}`.trim();

  if (to) {
    return (
      <Link to={to} className={`block ${clases}`} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <div className={clases} {...props}>
      {children}
    </div>
  );
}

/** Cabecera de panel: título a la izquierda, dato o acción a la derecha, sobre una regla. */
export function CardHeader({ titulo, subtitulo, accion, className = '' }) {
  return (
    <div className={`panel-cab ${className}`}>
      <div className="min-w-0">
        <h2 className="text-h3 font-bold">{titulo}</h2>
        {subtitulo && <p className="mt-1 text-chico text-muted">{subtitulo}</p>}
      </div>
      {accion}
    </div>
  );
}
