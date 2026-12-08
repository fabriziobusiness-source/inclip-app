import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import { dinero, dineroUnitario, tiempoRelativo } from '../lib/formato';
import Avatar from './ui/Avatar';
import Meta from './ui/Meta';
import Button from './ui/Button';
import StarRating from './ui/StarRating';
import { BadgeEstadoPostulacion } from './ui/Badge';
import { SelloVerificado, SelloIA } from './Distintivos';
import { DiferenciaPrecio, LineaReferencia } from './ui/PriceDisplay';

/* ══════════════════════════════════════════════════════════════
   El libro de ofertas.

   Ordenado por precio, funciona como un libro de órdenes: arriba
   de la línea naranja quedan las ofertas más caras que tu
   presupuesto, debajo las que entran en él. Mientras más cerca de
   la línea, más cerca de lo que publicaste. Sin leer un número ya
   sabes cuántas te sirven.

   Por calificación o por fecha, la línea queda arriba como
   referencia y cada fila dice su diferencia.
   ══════════════════════════════════════════════════════════════ */

const ORDENES = [
  { valor: 'precio', etiqueta: 'Precio' },
  { valor: 'calificacion', etiqueta: 'Calificación' },
  { valor: 'reciente', etiqueta: 'Recientes' },
];

export function OrdenOfertas({ orden, onCambiar }) {
  return (
    <div className="segmento" role="group" aria-label="Ordenar ofertas">
      {ORDENES.map((o) => (
        <button key={o.valor} type="button" onClick={() => onCambiar(o.valor)} aria-pressed={orden === o.valor}>
          {o.etiqueta}
        </button>
      ))}
    </div>
  );
}

export function ordenarOfertas(postulaciones, orden) {
  return [...(postulaciones || [])].sort((a, b) => {
    if (orden === 'precio') return Number(b.precio_total) - Number(a.precio_total);
    if (orden === 'calificacion') {
      const ca = a.editores?.calificacion_promedio ?? 0;
      const cb = b.editores?.calificacion_promedio ?? 0;
      if (cb !== ca) return cb - ca;
      return (b.editores?.total_calificaciones ?? 0) - (a.editores?.total_calificaciones ?? 0);
    }
    return new Date(b.creado_en) - new Date(a.creado_en);
  });
}

export default function ListaPostulaciones({
  postulaciones,
  presupuesto,
  porClip,
  orden = 'precio',
  onAceptar,
  aceptando,
  editable = true,
}) {
  const lista = ordenarOfertas(postulaciones, orden);
  const ref = Number(presupuesto);

  // Dónde cae la línea: antes de la primera oferta que entra en el presupuesto.
  let corte = 0;
  if (orden === 'precio') {
    corte = lista.findIndex((p) => Number(p.precio_total) <= ref + 0.005);
    if (corte === -1) corte = lista.length;
  }

  const linea = (
    <LineaReferencia
      key="linea"
      total={presupuesto}
      porClip={porClip}
      nota={orden === 'precio' ? `${lista.length - corte} de ${lista.length} entran` : undefined}
      className={corte === 0 ? 'mb-1' : 'my-1'}
    />
  );

  return (
    <div>
      {lista.map((p, i) => (
        <Fragment key={p.id}>
          {i === corte && linea}
          <FilaOferta
            p={p}
            i={i}
            presupuesto={presupuesto}
            editable={editable}
            onAceptar={onAceptar}
            aceptando={aceptando}
            primeraDelGrupo={i === 0 || i === corte}
          />
        </Fragment>
      ))}
      {corte === lista.length && linea}
    </div>
  );
}

function FilaOferta({ p, i, presupuesto, editable, onAceptar, aceptando, primeraDelGrupo }) {
  const perfil = p.editores?.perfiles;
  const m = p.editores;
  const completados = m?.trabajos_completados ?? 0;
  // Mientras se confirma una elección, las demás se apagan: queda claro cuál se va.
  const atenuada = Boolean(aceptando) && aceptando !== p.id;

  return (
    <article
      className={`entra grid grid-cols-[48px_minmax(0,1fr)_auto] gap-x-3 py-5 transition-opacity duration-[220ms] sm:grid-cols-[48px_minmax(0,1fr)_9.5rem_13rem] sm:gap-x-5 ${
        primeraDelGrupo ? '' : 'border-t border-line'
      } ${atenuada ? 'opacity-40' : ''}`}
      style={{ '--i': i }}
      aria-label={`Oferta de ${perfil?.nombre || 'un editor'} por ${dinero(p.precio_total)}`}
    >
      <Link to={`/editor/perfil/${p.editor_id}`} className="self-start" tabIndex={-1} aria-hidden="true">
        <Avatar url={perfil?.foto_url} nombre={perfil?.nombre} tamano="ml" />
      </Link>

      {/* Quién es y por qué confiar: nombre, sellos, reputación, plazo. */}
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <Link to={`/editor/perfil/${p.editor_id}`} className="truncate text-cuerpo font-bold hover:underline">
            {perfil?.nombre || 'Editor'}
          </Link>
          {m?.verificado && <SelloVerificado tamano={16} />}
          {m?.certificado_ia && <SelloIA />}
          {p.estado !== 'pendiente' && <BadgeEstadoPostulacion estado={p.estado} />}
        </div>

        <Meta className="mt-1.5 text-etiqueta text-muted">
          <StarRating valor={m?.calificacion_promedio} total={m?.total_calificaciones} />
          <span className="num">
            {completados} trabajo{completados === 1 ? '' : 's'}
          </span>
          {p.plazo_dias && (
            <span className="num font-bold text-paper">
              Entrega en {p.plazo_dias} día{p.plazo_dias === 1 ? '' : 's'}
            </span>
          )}
          <span>{tiempoRelativo(p.creado_en)}</span>
        </Meta>
      </div>

      {/* La cifra. Alineada a la derecha y con ancho fijo en escritorio:
          las ofertas se comparan bajando la vista por una sola columna. */}
      <div className="text-right">
        <p className="cifra text-cifra-s text-paper">{dinero(p.precio_total)}</p>
        <p className="num mt-1 text-micro text-muted">{dineroUnitario(p.precio_por_clip)} por clip</p>
        <p className="mt-1">
          <DiferenciaPrecio oferta={p.precio_total} presupuesto={presupuesto} corto />
        </p>
      </div>

      {p.mensaje && (
        <p className="col-span-3 mt-3 max-w-[60ch] border-l-2 border-line2 pl-3 text-chico text-muted sm:col-span-2 sm:col-start-2 sm:row-start-2">
          {p.mensaje}
        </p>
      )}

      <div className="col-span-3 mt-4 grid grid-cols-2 gap-2 sm:col-span-1 sm:col-start-4 sm:row-start-1 sm:mt-0 sm:flex sm:items-start sm:justify-end">
        <Button variante="ghost" tamano="sm" to={`/editor/perfil/${p.editor_id}`}>
          Ver perfil
        </Button>
        {editable && p.estado === 'pendiente' && (
          <Button
            tamano="sm"
            onClick={() => onAceptar(p)}
            cargando={aceptando === p.id}
            disabled={Boolean(aceptando)}
          >
            Elegir
          </Button>
        )}
      </div>
    </article>
  );
}
