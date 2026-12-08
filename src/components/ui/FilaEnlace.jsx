/* Un link externo (carpeta de Drive, referencias, entrega) como fila
   entera tocable: qué es arriba, a dónde lleva abajo, flecha a la
   derecha. Se abre en otra pestaña porque es material del trabajo. */
export default function FilaEnlace({ href, titulo, detalle, destacado = false, className = '' }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`group flex min-h-[56px] items-center justify-between gap-4 border px-4 py-3 transition-colors duration-[140ms] ${
        destacado ? 'border-line3 bg-ink3 hover:border-paper' : 'border-line2 hover:border-line3 hover:bg-ink3'
      } ${className}`}
    >
      <span className="min-w-0">
        <span className="block text-chico font-bold">{titulo}</span>
        {detalle && <span className="block truncate text-micro text-muted">{detalle}</span>}
      </span>
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4 shrink-0 text-muted transition-transform duration-[140ms] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-paper"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M7 17L17 7M17 7H8M17 7v9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="sr-only">(se abre en otra pestaña)</span>
    </a>
  );
}
