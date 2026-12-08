import { supabase } from '../../lib/supabase';
import { useDatos } from '../../hooks/useDatos';
import { dinero, fecha } from '../../lib/formato';

import { Encabezado } from '../../components/Layout';
import Avatar from '../../components/ui/Avatar';
import Aviso from '../../components/ui/Aviso';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonFilas } from '../../components/ui/Skeleton';

/* El emprendedor no tiene tabla propia: es un perfil con rol `cliente`.
   Tampoco tiene estados ni aprobación, así que esta pantalla solo mira. */
export default function Emprendedores() {
  const { datos, cargando, error } = useDatos(
    () =>
      supabase
        .from('perfiles')
        .select('*, trabajos:trabajos!trabajos_cliente_id_fkey(id, estado, precio_total)')
        .eq('rol', 'cliente')
        .order('creado_en', { ascending: false }),
    []
  );

  const lista = datos || [];
  const sinPublicar = lista.filter((p) => (p.trabajos || []).length === 0).length;

  return (
    <>
      <Encabezado
        titulo="Emprendedores"
        bajada="Quiénes se registraron para contratar. Sin trabajos publicados no hay nada que ofertar del otro lado."
      />

      {!cargando && lista.length > 0 && (
        <p className="rotulo mb-3">
          {lista.length} registrado{lista.length === 1 ? '' : 's'}
          {sinPublicar > 0 && ` · ${sinPublicar} todavía sin publicar nada`}
        </p>
      )}

      {error && <Aviso tipo="error" className="mb-4">{error}</Aviso>}

      {cargando ? (
        <SkeletonFilas cantidad={4} />
      ) : lista.length === 0 ? (
        <EmptyState titulo="Todavía nadie" mensaje="Cuando alguien se registre como emprendedor, aparece aquí." />
      ) : (
        <div className="border-y border-line">
          {lista.map((p, i) => {
            const trabajos = p.trabajos || [];
            const abiertos = trabajos.filter((t) => t.estado === 'abierto').length;
            const gastado = trabajos
              .filter((t) => t.estado === 'completado')
              .reduce((s, t) => s + Number(t.precio_total || 0), 0);

            return (
              <article key={p.id} className="fila entra px-3 py-5 sm:px-4" style={{ '--i': i }}>
                <div className="flex flex-wrap items-start gap-4">
                  <Avatar url={p.foto_url} nombre={p.nombre} tamano="ml" />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-cuerpo font-bold">{p.nombre || 'Sin nombre'}</p>

                    <p className="mt-1 text-etiqueta text-muted">
                      {[p.ciudad, p.tipo_negocio, p.handle_redes].filter(Boolean).join(' · ') || 'Sin datos'} ·
                      registrado {fecha(p.creado_en)}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-etiqueta text-muted">
                      <span>
                        {trabajos.length} trabajo{trabajos.length === 1 ? '' : 's'} publicado
                        {trabajos.length === 1 ? '' : 's'}
                      </span>
                      {abiertos > 0 && <span>{abiertos} abierto{abiertos === 1 ? '' : 's'}</span>}
                      {gastado > 0 && <span>{dinero(gastado)} en trabajos cerrados</span>}
                    </div>

                    {p.descripcion && (
                      <p className="mt-1.5 whitespace-pre-wrap text-etiqueta leading-relaxed text-muted">
                        {p.descripcion}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
