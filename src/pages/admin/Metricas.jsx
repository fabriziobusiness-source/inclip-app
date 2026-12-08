import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useDatos } from '../../hooks/useDatos';
import { dinero, numero } from '../../lib/formato';
import { ESTADOS_TRABAJO, ESTADOS_EDITOR } from '../../lib/estados';
import { COMISION } from '../../config';

import { Encabezado } from '../../components/Layout';
import Aviso from '../../components/ui/Aviso';
import Skeleton from '../../components/ui/Skeleton';

/* El resumen arranca por lo que te toca hacer hoy, no por un tablero de
   cifras. Las cifras van después, en una sola franja reglada. Una cifra
   que todavía no existe se muestra como "-" con su razón: un 0% se lee
   como "todos entregaron tarde" cuando en realidad no entregó nadie.

   Todo sale de admin_metricas(), una sola consulta en el servidor. Traer
   las tablas al navegador para contarlas sería lento y, con RLS de por
   medio, además incorrecto. */

export default function Metricas() {
  const { datos, cargando, error } = useDatos(() => supabase.rpc('admin_metricas'), []);

  const m = datos || {};
  const porEstado = m.trabajos_por_estado || {};
  const editores = m.editores_por_estado || {};
  const totalTrabajos = Object.values(porEstado).reduce((a, b) => a + Number(b), 0);
  const completados = Number(porEstado.completado || 0);

  const pendientes = [
    {
      n: Number(editores.en_revision || 0),
      texto: (n) => `editor${n === 1 ? '' : 'es'} esperando aprobación`,
      to: '/admin/editores',
      accion: 'Revisar',
    },
    {
      n: Number(m.retiros_pendientes || 0),
      texto: (n) => `retiro${n === 1 ? '' : 's'} por transferir`,
      to: '/admin/retiros',
      accion: 'Transferir',
    },
    {
      n: Number(porEstado.en_disputa || 0),
      texto: (n) => `trabajo${n === 1 ? '' : 's'} en disputa`,
      to: '/admin/trabajos',
      accion: 'Ver',
    },
  ].filter((p) => p.n > 0);

  return (
    <>
      <Encabezado titulo="Resumen" bajada="Lo que te toca hoy y el estado real de la plataforma." />

      {error && <Aviso tipo="error" className="mb-4">{error}</Aviso>}

      {cargando ? (
        <div className="space-y-3" aria-busy="true" aria-label="Cargando resumen">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="mt-8 h-28 w-full" />
        </div>
      ) : (
        <div className="space-y-12">
          {/* ── Te toca ── */}
          <section aria-labelledby="te-toca">
            <h2 id="te-toca" className="mb-3 text-h3 font-bold">
              Te toca
            </h2>
            {pendientes.length === 0 ? (
              <p className="border-y border-line py-5 text-chico text-muted">Nada pendiente. Todo al día.</p>
            ) : (
              <div className="border-y border-line">
                {pendientes.map((p, i) => (
                  <Link
                    key={p.to}
                    to={p.to}
                    className="fila entra group flex items-center justify-between gap-4 px-3 py-4 sm:px-4"
                    style={{ '--i': i }}
                  >
                    <span className="flex items-baseline gap-3">
                      <span className="cifra text-cifra-s text-flame">{p.n}</span>
                      <span className="text-cuerpo font-bold">{p.texto(p.n)}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-chico font-bold text-muted transition-colors group-hover:text-paper">
                      {p.accion}
                      <span aria-hidden="true">→</span>
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* ── La plataforma ── */}
          <section aria-labelledby="plataforma">
            <h2 id="plataforma" className="mb-3 text-h3 font-bold">
              La plataforma
            </h2>
            <dl className="grid grid-cols-2 gap-px border-y border-line bg-line lg:grid-cols-4">
              <Cifra
                etiqueta="Trabajos publicados"
                valor={numero(totalTrabajos)}
                nota={totalTrabajos === 0 && m.clientes ? `${numero(m.clientes)} emprendedores, ninguno publicó` : undefined}
              />
              <Cifra etiqueta="Emprendedores" valor={numero(m.clientes || 0)} />
              <Cifra etiqueta="Editores aprobados" valor={numero(editores.aprobado || 0)} />
              <Cifra
                etiqueta="Comisión acumulada"
                valor={dinero(m.comision_acumulada || 0)}
                nota={`${COMISION.PORCENTAJE}% por trabajo${COMISION.PRIMER_TRABAJO_GRATIS ? ', el primero gratis' : ''}`}
              />
              <Cifra
                etiqueta="Clips entregados"
                valor={completados ? numero(m.clips_entregados || 0) : '-'}
                nota={completados ? 'De trabajos completados' : 'Sin trabajos completados'}
              />
              <Cifra
                etiqueta="Precio por clip"
                valor={m.precio_clip_promedio ? dinero(m.precio_clip_promedio) : '-'}
                nota={m.precio_clip_promedio ? 'Promedio de lo acordado' : 'Sin precios acordados'}
              />
              <Cifra
                etiqueta="Entregas a tiempo"
                valor={completados ? `${m.entregas_a_tiempo_pct ?? 0}%` : '-'}
                nota={completados ? 'Sobre trabajos completados' : 'Sin trabajos completados'}
              />
              <Cifra etiqueta="Editores en total" valor={numero(Object.values(editores).reduce((a, b) => a + Number(b), 0))} />
            </dl>
          </section>

          {/* ── Distribución ── */}
          <div className="grid gap-12 lg:grid-cols-2">
            <section aria-labelledby="por-estado">
              <h2 id="por-estado" className="mb-3 text-h3 font-bold">
                Trabajos por estado
              </h2>
              {totalTrabajos === 0 ? (
                <p className="border-y border-line py-5 text-chico text-muted">Todavía no se publicó ningún trabajo.</p>
              ) : (
                <Barras
                  filas={Object.entries(ESTADOS_TRABAJO).map(([clave, info]) => ({
                    clave,
                    etiqueta: info.etiqueta,
                    n: Number(porEstado[clave] || 0),
                  }))}
                  total={totalTrabajos}
                />
              )}
            </section>

            <section aria-labelledby="editores-estado">
              <h2 id="editores-estado" className="mb-3 text-h3 font-bold">
                Editores por estado
              </h2>
              <Barras
                filas={Object.entries(ESTADOS_EDITOR).map(([clave, info]) => ({
                  clave,
                  etiqueta: info.etiqueta,
                  n: Number(editores[clave] || 0),
                }))}
                total={Math.max(1, Object.values(editores).reduce((a, b) => a + Number(b), 0))}
              />
            </section>
          </div>
        </div>
      )}
    </>
  );
}

function Cifra({ etiqueta, valor, nota }) {
  return (
    // Las reglas entre celdas son el fondo `bg-line` asomando por el gap de 1px.
    <div className="flex flex-col bg-ink px-4 py-5">
      <dt className="order-2 mt-2 text-etiqueta text-muted">{etiqueta}</dt>
      <dd className="cifra order-1 text-cifra-s sm:text-cifra-f">{valor}</dd>
      {nota && <dd className="order-3 mt-0.5 text-micro text-muted">{nota}</dd>}
    </div>
  );
}

/* Barras horizontales en papel. Datos que se leen: sin animación. */
function Barras({ filas, total }) {
  return (
    <div className="border-y border-line">
      {filas.map((f) => (
        <div key={f.clave} className="fila grid grid-cols-[8.5rem_minmax(0,1fr)_2.5rem] items-center gap-3 py-2.5">
          <span className={`text-etiqueta ${f.n ? 'text-paper' : 'text-muted'}`}>{f.etiqueta}</span>
          <span className="h-2 bg-paper/[0.06]">
            <span className="block h-full bg-paper/70" style={{ width: `${Math.round((f.n / total) * 100)}%` }} />
          </span>
          <span className={`num text-right text-etiqueta font-bold ${f.n ? 'text-paper' : 'text-muted'}`}>{f.n}</span>
        </div>
      ))}
    </div>
  );
}
