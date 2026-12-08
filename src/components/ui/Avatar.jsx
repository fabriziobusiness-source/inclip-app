import { iniciales } from '../../lib/formato';

const TAMANOS = {
  xs: 'h-7 w-7 text-micro',
  sm: 'h-8 w-8 text-micro',
  md: 'h-10 w-10 text-etiqueta',
  ml: 'h-12 w-12 text-chico',
  lg: 'h-16 w-16 text-h3',
  xl: 'h-24 w-24 text-h2',
};

export default function Avatar({ url, nombre, tamano = 'md', className = '' }) {
  const clases = `${TAMANOS[tamano] || TAMANOS.md} shrink-0 rounded-full object-cover ${className}`;

  if (url) {
    return (
      <img
        src={url}
        alt={nombre ? `Foto de ${nombre}` : ''}
        loading="lazy"
        decoding="async"
        className={`${clases} border border-line bg-ink3`}
      />
    );
  }

  return (
    <div
      className={`${clases} flex items-center justify-center border border-line bg-ink3 font-bold text-muted`}
      aria-hidden={nombre ? undefined : 'true'}
      title={nombre || undefined}
    >
      {iniciales(nombre)}
    </div>
  );
}
