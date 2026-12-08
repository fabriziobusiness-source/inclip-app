import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import { useDatos } from '../../hooks/useDatos';
import { dinero, dineroUnitario, fecha, textoPlazo, diasRestantes } from '../../lib/formato';
import { infoEstadoTrabajo, ESTADOS_ACTIVOS } from '../../lib/estados';
import { Encabezado } from '../../components/Layout';
import Meta from '../../components/ui/Meta';
import Button from '../../components/ui/Button';
import { BadgeEstadoTrabajo } from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import Aviso from '../../components/ui/Aviso';
import { SkeletonFilas } from '../../components/ui/Skeleton';
import ModalCalificar from '../../components/ModalCalificar';

export default function MisTrabajos() {
  const { usuario } = useAuth();
  const [calificando, setCalificando] = useState(null);

  const { datos, cargando, error, recargar } = useDatos(
    () =>
      supabase
        .from('trabajos')
        .select('*, perfiles!trabajos_cliente_id_fkey(nombre), entregas(id, version, estado, revisiones(comentario)), calificaciones(de_perfil_id)')
        .eq('editor_id', usuario.id)
        .order('creado_en', { ascending: false }),
    [usuario.id]
  );

  const lista = datos || [];
  const activos = lista.filter((t) => ESTADOS_ACTIVOS.includes(t.estado));
  const cerrados = lista.filter((t) => !ESTADOS_ACTIVOS.includes(t.estado));

  function Fila({ t }) {
    const info = infoEstadoTrabajo(t.estado);
    const dias = diasRestantes(t.fecha_limite);
    const urgente = dias !== null && dias <= 1;
    const yaCalifique = (t.calificaciones || []).some((c) => c.de_perfil_id === usuario.id);
    const ultimaRevision = (t.entregas || [])
      .flatMap((e) => e.revisiones || [])
      .slice(-1)[0];

    return (
      <article className="fila grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-4 px-3 py-5 sm:px-4">
        <div className="min-w-0">
          <div className="mb-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
            <BadgeEstadoTrabajo estado={t.estado} vista="editor" />
            <span className="text-etiqueta text-muted">{info.descripcionEditor}</span>
          </div>

          <h3 className="truncate text-cuerpo font-bold">{t.titulo}</h3>
          <Meta className="num mt-1 text-etiqueta text-muted">
            <span>{t.perfiles?.nombre || 'Cliente'}</span>
            <span>
              {t.cantidad_clips} clip{t.cantidad_clips === 1 ? '' : 's'}
            </span>
            {t.requiere_publicacion && <span>Incluye publicación</span>}
            {ESTADOS_ACTIVOS.includes(t.estado) && (
              <span className={urgente ? 'font-bold text-flame' : ''}>
                {textoPlazo(t.fecha_limite)}, entrega {fecha(t.fecha_limite, { corto: true })}
              </span>
            )}
          </Meta>

          {t.estado === 'en_ajustes' && ultimaRevision && (
            <p className="mt-3 max-w-[65ch] border-l-2 border-flame pl-3 text-chico leading-relaxed text-muted">
              <strong className="font-bold text-paper">Te pidieron: </strong>
              {ultimaRevision.comentario}
            </p>
          )}

          {t.url_material_fuente && ESTADOS_ACTIVOS.includes(t.estado) && (
            <a
              href={t.url_material_fuente}
              target="_blank"
              rel="noopener noreferrer"
              className="enlace mt-3 inline-block text-etiqueta"
            >
              Abrir el material en bruto
            </a>
          )}
        </div>

        <div className="text-right">
          <p className={`cifra text-cifra-s ${ESTADOS_ACTIVOS.includes(t.estado) ? 'text-paper' : 'text-muted'}`}>
            {dinero(t.precio_acordado || t.precio_total)}
          </p>
          <p className="num mt-1 text-micro text-muted">
            {dineroUnitario(t.precio_acordado_clip || t.precio_por_clip)} por clip
          </p>
          {t.comision_monto > 0 && (
            <p className="num mt-1 text-micro text-muted">Recibes {dinero(t.monto_editor)} tras comisión</p>
          )}
          {Number(t.comision_monto) === 0 && t.precio_acordado && (
            <p className="mt-1 text-micro font-bold text-paper">Sin comisión</p>
          )}
        </div>

        {(['asignado', 'en_progreso', 'en_ajustes'].includes(t.estado) || (t.estado === 'completado' && !yaCalifique)) && (
          <div className="col-span-2 flex flex-wrap gap-2">
            {['asignado', 'en_progreso', 'en_ajustes'].includes(t.estado) && (
              <Button tamano="sm" to={`/editor/entregar/${t.id}`}>
                {t.estado === 'en_ajustes' ? 'Volver a entregar' : 'Entregar'}
              </Button>
            )}
            {t.estado === 'completado' && !yaCalifique && (
              <Button variante="ghost" tamano="sm" onClick={() => setCalificando(t)}>
                Calificar al cliente
              </Button>
            )}
          </div>
        )}
      </article>
    );
  }

  return (
    <>
      <Encabezado titulo="Trabajos en curso" bajada="Lo que te asignaron y lo que ya cerraste." />

      {error && <Aviso tipo="error" className="mb-4">{error}</Aviso>}

      {cargando ? (
        <SkeletonFilas cantidad={3} />
      ) : lista.length === 0 ? (
        <EmptyState
          titulo="Todavía no te asignaron nada"
          mensaje="Cuando un cliente acepte una de tus ofertas, el trabajo aparece aquí con el material y la fecha límite."
          accion="Ver trabajos disponibles"
          accionTo="/editor/trabajos"
        />
      ) : (
        <div className="space-y-10">
          {activos.length > 0 && (
            <section>
              <h2 className="mb-3 text-h3 font-bold">
                Activos <span className="num text-muted">{activos.length}</span>
              </h2>
              <div className="border-y border-line">
                {activos.map((t) => (
                  <Fila key={t.id} t={t} />
                ))}
              </div>
            </section>
          )}

          {cerrados.length > 0 && (
            <section>
              <h2 className="mb-3 text-h3 font-bold">
                Cerrados <span className="num text-muted">{cerrados.length}</span>
              </h2>
              <div className="border-y border-line">
                {cerrados.map((t) => (
                  <Fila key={t.id} t={t} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <ModalCalificar
        abierto={Boolean(calificando)}
        onCerrar={() => setCalificando(null)}
        trabajoId={calificando?.id}
        nombreDestino={calificando?.perfiles?.nombre}
        onListo={recargar}
      />
    </>
  );
}
