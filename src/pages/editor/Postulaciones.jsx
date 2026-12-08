import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import { useDatos } from '../../hooks/useDatos';
import { dinero, dineroUnitario, fecha, tiempoRelativo } from '../../lib/formato';
import { Encabezado } from '../../components/Layout';
import Meta from '../../components/ui/Meta';
import { DiferenciaPrecio } from '../../components/ui/PriceDisplay';
import { BadgeEstadoPostulacion } from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import Aviso from '../../components/ui/Aviso';
import { SkeletonFilas } from '../../components/ui/Skeleton';

export default function Postulaciones() {
  const { usuario } = useAuth();

  const { datos, cargando, error } = useDatos(async () => {
    await supabase.rpc('expirar_postulaciones');
    return supabase
      .from('postulaciones')
      .select('*, trabajos(id, titulo, estado, cantidad_clips, precio_total, fecha_limite)')
      .eq('editor_id', usuario.id)
      .order('creado_en', { ascending: false });
  }, [usuario.id]);

  const lista = datos || [];

  return (
    <>
      <Encabezado titulo="Mis ofertas" bajada="Todo lo que enviaste, con su estado." />

      {error && <Aviso tipo="error" className="mb-4">{error}</Aviso>}

      {cargando ? (
        <SkeletonFilas cantidad={4} />
      ) : lista.length === 0 ? (
        <EmptyState
          titulo="Todavía no ofertaste"
          mensaje="Mira los trabajos abiertos: el presupuesto está a la vista antes de que decidas nada."
          accion="Ver trabajos disponibles"
          accionTo="/editor/trabajos"
        />
      ) : (
        <div className="border-y border-line">
          {lista.map((p, i) => {
            const t = p.trabajos;
            const ganada = p.estado === 'aceptada';
            const viva = p.estado === 'pendiente';
            return (
              <article
                key={p.id}
                className="fila entra grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 px-3 py-5 sm:px-4"
                style={{ '--i': i }}
              >
                <div className="min-w-0">
                  <div className="mb-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <BadgeEstadoPostulacion estado={p.estado} />
                    <span className="text-etiqueta text-muted">
                      {p.tipo === 'contraoferta' ? 'Pusiste tu precio' : 'Aceptaste su precio'}
                    </span>
                  </div>

                  {t ? (
                    <Link
                      to={ganada ? '/editor/mis-trabajos' : `/editor/trabajos/${t.id}`}
                      className="block truncate text-cuerpo font-bold decoration-line3 underline-offset-4 hover:underline"
                    >
                      {t.titulo}
                    </Link>
                  ) : (
                    <p className="text-cuerpo font-bold text-muted">Trabajo no disponible</p>
                  )}

                  <Meta className="num mt-1 text-etiqueta text-muted">
                    <span>Ofertaste {tiempoRelativo(p.creado_en)}</span>
                    {viva && <span>Vence {fecha(p.expira_en, { corto: true })}</span>}
                  </Meta>

                  {p.mensaje && (
                    <p className="mt-2 line-clamp-2 max-w-[60ch] text-etiqueta leading-relaxed text-muted">{p.mensaje}</p>
                  )}

                  {ganada && (
                    <Link to="/editor/mis-trabajos" className="mt-3 inline-flex items-center gap-1.5 text-chico font-bold text-flame hover:underline">
                      Te eligieron. Ir a entregar
                      <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </div>

                <div className="text-right">
                  <p className={`cifra text-cifra-s ${ganada ? 'text-flame' : viva ? 'text-paper' : 'text-muted'}`}>
                    {dinero(p.precio_total)}
                  </p>
                  <p className="num mt-1 text-micro text-muted">{dineroUnitario(p.precio_por_clip)} por clip</p>
                  {t && viva && (
                    <p className="mt-1">
                      <DiferenciaPrecio oferta={p.precio_total} presupuesto={t.precio_total} quien="el" corto />
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
