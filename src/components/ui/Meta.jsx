import { Children } from 'react';

/* Línea de datos separados por punto medio. Cada dato lleva su punto
   pegado adelante, así al partir la línea el punto nunca queda
   colgando al final. Los hijos vacíos (false, null) se saltan. */
export default function Meta({ className = '', children }) {
  const items = Children.toArray(children).filter(Boolean);
  return (
    <p className={`flex flex-wrap items-center gap-y-1 ${className}`}>
      {items.map((it, i) => (
        <span key={i} className="inline-flex items-center whitespace-nowrap">
          {i > 0 && (
            <span aria-hidden="true" className="px-2 opacity-60">
              ·
            </span>
          )}
          {it}
        </span>
      ))}
    </p>
  );
}
