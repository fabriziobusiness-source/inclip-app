import { dinero, dineroUnitario, numero } from '../../lib/formato';

/* ══════════════════════════════════════════════════════════════
   El componente más importante del producto.

   El total va grande y protagónico; el precio por clip va debajo,
   chico y gris. "Bs 1.400" es una oferta, "70 Bs" es un tarifario:
   el número grande es lo que hace que el editor abra el trabajo.
   La jerarquía no se invierte ni se empata nunca.

   Naranja solo cuando la cifra es la referencia (el presupuesto
   publicado) o la que pide acción. Un precio acordado o una oferta
   van en papel.
   ══════════════════════════════════════════════════════════════ */

const TAMANOS = {
  sm: 'text-cifra-s',
  md: 'text-cifra-m',
  lg: 'text-cifra-m sm:text-cifra-l',
};

export default function PriceDisplay({
  total,
  cantidadClips,
  porClip,
  tamano = 'md',
  acento = true,
  etiqueta,
  className = '',
}) {
  const unitario = porClip ?? (cantidadClips > 0 ? total / cantidadClips : null);

  return (
    <div className={className}>
      {etiqueta && <p className="rotulo mb-1.5">{etiqueta}</p>}

      <p className={`cifra ${TAMANOS[tamano] || TAMANOS.md} ${acento ? 'text-flame' : 'text-paper'}`}>
        {dinero(total)}
      </p>

      {unitario != null && (
        <p className="num mt-2 text-chico text-muted">
          {dineroUnitario(Math.round(unitario * 100) / 100)} por clip
          {cantidadClips ? ` · ${numero(cantidadClips)} clip${cantidadClips === 1 ? '' : 's'}` : ''}
        </p>
      )}
    </div>
  );
}

/**
 * Diferencia entre una oferta y el presupuesto publicado.
 *
 * Único lugar del producto donde se usan el verde y el ámbar. Están
 * reservados a esto: en el libro de ofertas conviven los estados y
 * las diferencias de precio, y si el verde significara además
 * "aceptada" el cliente no sabría cuál está leyendo.
 *
 * El texto dice lo mismo que el color. El color solo nunca basta.
 * `corto` deja solo la cifra ("−200"), para filas donde la línea de
 * referencia ya dice contra qué se compara.
 */
export function DiferenciaPrecio({ oferta, presupuesto, corto = false, quien = 'tu' }) {
  const delta = Number(oferta) - Number(presupuesto);
  if (!Number.isFinite(delta)) return null;

  if (Math.abs(delta) < 0.01) {
    return (
      <span className="text-etiqueta font-bold text-verde">
        {quien === 'tu' ? 'Acepta tu precio' : 'Igual al presupuesto'}
      </span>
    );
  }

  const menor = delta < 0;
  const cifra = `${menor ? '−' : '+'}${dinero(Math.abs(delta), { conSimbolo: false })}`;
  return (
    <span className={`num text-etiqueta font-bold ${menor ? 'text-verde' : 'text-ambar'}`}>
      {cifra}
      <span className={corto ? 'sr-only' : ''}>
        {' '}
        {menor ? 'menos' : 'más'} que {quien === 'tu' ? 'tu' : 'el'} presupuesto
      </span>
    </span>
  );
}

/**
 * La línea de referencia: el presupuesto clavado en un bloque naranja
 * sobre una regla. Es la firma de la mesa. Todo precio que se compara
 * contra lo publicado se lee arriba o abajo de esta línea.
 */
export function LineaReferencia({ total, porClip, etiqueta = 'Tu presupuesto', nota, className = '' }) {
  return (
    <div className={`linea-ref ${className}`}>
      <span className="linea-ref-etiqueta">
        <span className="text-etiqueta">{etiqueta}</span>
        <span className="cifra text-cifra-s">{dinero(total)}</span>
        {porClip != null && (
          <span className="num hidden text-etiqueta font-bold opacity-70 sm:inline">
            {dineroUnitario(porClip)}/clip
          </span>
        )}
      </span>
      <span className="linea-ref-regla" aria-hidden="true" />
      {nota && <span className="shrink-0 text-etiqueta font-bold text-flame">{nota}</span>}
    </div>
  );
}
