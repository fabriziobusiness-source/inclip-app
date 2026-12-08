import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useDatos } from '../../hooks/useDatos';
import { fecha, dominioDe, miniaturaYoutube } from '../../lib/formato';
import { ESPECIALIDADES, REGLAS, CERTIFICADO } from '../../config';

import Avatar from '../../components/ui/Avatar';
import StarRating from '../../components/ui/StarRating';
import { SelloVerificado, SelloIA, ChipModalidad } from '../../components/Distintivos';
import Meta from '../../components/ui/Meta';
import FilaEnlace from '../../components/ui/FilaEnlace';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonFilas } from '../../components/ui/Skeleton';

/* Perfil público del editor. Se abre desde cualquier oferta.
   Es la pantalla con la que el cliente decide, así que lo primero
   que se ve son las tres cosas que pesan: calificación, trabajos
   completados y puntualidad. */

export default function PerfilPublico() {
  const { id } = useParams();
  const navegar = useNavigate();

  const { datos, cargando, error } = useDatos(async () => {
    const [ficha, resenas] = await Promise.all([
      supabase
        .from('editores')
        .select('*, perfiles(nombre, foto_url, descripcion, ciudad, pais, handle_redes, creado_en), portafolio(*)')
        .eq('perfil_id', id)
        .maybeSingle(),
      // Solo llegan las calificaciones ya destapadas: la regla anti-represalia
      // vive en la política RLS, no en este filtro.
      supabase
        .from('calificaciones')
        .select('*, autor:perfiles!calificaciones_de_perfil_id_fkey(nombre, foto_url)')
        .eq('para_perfil_id', id)
        .order('creado_en', { ascending: false })
        .limit(10),
    ]);

    if (ficha.error) return { data: null, error: ficha.error };
    return { data: { ficha: ficha.data, resenas: resenas.data || [] }, error: null };
  }, [id]);

  if (cargando) {
    return (
      <>
        <div className="mb-8 flex items-center gap-5">
          <div className="skeleton h-24 w-24 shrink-0 rounded-full" />
          <div className="flex-1">
            <div className="skeleton h-9 w-56 max-w-full" />
            <div className="skeleton mt-3 h-4 w-40" />
          </div>
        </div>
        <SkeletonFilas cantidad={3} />
      </>
    );
  }

  const c = datos?.ficha;
  if (error || !c) {
    return (
      <EmptyState
        titulo="No encontramos ese perfil"
        mensaje={error || 'Puede que la cuenta ya no exista.'}
        accion="Volver"
        accionOnClick={() => navegar(-1)}
      />
    );
  }

  const p = c.perfiles;
  const piezas = [...(c.portafolio || [])]
    .sort((a, b) => a.orden - b.orden)
    .map((x) => ({ ...x, mini: x.miniatura_url || miniaturaYoutube(x.url_externa) }));
  // Con imagen van en mosaico vertical; sin imagen, como filas: una caja vacía no muestra nada.
  const conImagen = piezas.filter((x) => x.mini);
  const sinImagen = piezas.filter((x) => !x.mini);
  const resenas = datos.resenas;

  const puntual =
    c.trabajos_completados > 0 ? Math.round((c.entregas_a_tiempo / c.trabajos_completados) * 100) : null;

  const especialidad = ESPECIALIDADES.find((e) => e.valor === c.especialidad)?.etiqueta;

  return (
    <>
      <button type="button" onClick={() => navegar(-1)} className="volver mb-4">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Volver
      </button>

      {/* ── Quién es: la cara primero ── */}
      <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7">
        <Avatar url={p?.foto_url} nombre={p?.nombre} tamano="xl" className="sm:h-28 sm:w-28" />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="text-h1 sm:text-titular">{p?.nombre || 'Editor'}</h1>
            {c.verificado && <SelloVerificado tamano={24} conTexto />}
          </div>

          <Meta className="mt-2 text-chico text-muted">
            <span>{[p?.ciudad, p?.pais].filter(Boolean).join(', ') || 'Ubicación no indicada'}</span>
            {p?.handle_redes && <span>{p.handle_redes}</span>}
            <StarRating valor={c.calificacion_promedio} total={c.total_calificaciones} tamano={15} />
          </Meta>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {(c.modalidades || []).map((m) => (
              <ChipModalidad key={m} valor={m} conApodo />
            ))}
            {especialidad && <span className="chip">{especialidad}</span>}
            {c.certificado_ia && <SelloIA />}
          </div>
        </div>
      </header>

      {c.verificado && (
        <p className="mt-5 max-w-[60ch] text-etiqueta text-muted">
          Verificado: confirmamos en videollamada que edita él mismo y no terceriza el trabajo.
        </p>
      )}

      {p?.descripcion && (
        <p className="mt-5 max-w-[60ch] whitespace-pre-wrap text-cuerpo leading-relaxed text-paper/90">{p.descripcion}</p>
      )}

      {/* ── Las tres cifras con las que se decide ── */}
      <dl className="mt-8 grid grid-cols-3 border-y border-line">
        <Cifra etiqueta="Trabajos completados" valor={c.trabajos_completados ?? 0} />
        <Cifra
          etiqueta="Entregas a tiempo"
          valor={puntual === null ? '-' : `${puntual}%`}
          nota={puntual === null ? 'Sin trabajos cerrados' : undefined}
        />
        <Cifra etiqueta="Calificaciones" valor={c.total_calificaciones ?? 0} />
      </dl>

      <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <div className="min-w-0 space-y-12">
          {/* ── Portafolio ── */}
          <section aria-labelledby="portafolio">
            <h2 id="portafolio" className="mb-4 text-h2">
              Portafolio
            </h2>

            {piezas.length === 0 ? (
              <EmptyState
                variante="plano"
                titulo="Todavía no subió piezas"
                mensaje={
                  c.link_portafolio
                    ? 'No cargó clips en Inclip, pero dejó un portafolio externo con su trabajo.'
                    : 'Aún no cargó clips aquí. Mira sus calificaciones para decidir, o pregúntale por su trabajo antes de aceptar su oferta.'
                }
                accion={c.link_portafolio ? 'Ver portafolio externo' : undefined}
                accionHref={c.link_portafolio || undefined}
              />
            ) : (
              <>
                {conImagen.length > 0 && (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {conImagen.map((pieza) => (
                      <a
                        key={pieza.id}
                        href={pieza.url_externa}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block border border-line bg-ink3 transition-colors duration-[140ms] hover:border-line3"
                      >
                        <div className="aspect-[9/16] overflow-hidden">
                          <img
                            src={pieza.mini}
                            alt={pieza.titulo}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <p className="truncate px-2.5 py-2 text-etiqueta font-bold">{pieza.titulo}</p>
                      </a>
                    ))}
                  </div>
                )}
                {sinImagen.length > 0 && (
                  <div className={`grid gap-2 sm:grid-cols-2 ${conImagen.length ? 'mt-3' : ''}`}>
                    {sinImagen.map((pieza) => (
                      <FilaEnlace
                        key={pieza.id}
                        href={pieza.url_externa}
                        titulo={pieza.titulo}
                        detalle={dominioDe(pieza.url_externa)}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </section>

          {/* ── Reseñas ── */}
          <section aria-labelledby="resenas">
            <h2 id="resenas" className="mb-2 text-h2">
              Reseñas
            </h2>

            {resenas.length === 0 ? (
              <EmptyState
                variante="plano"
                className="mt-4"
                titulo="Todavía sin reseñas visibles"
                mensaje={`Las calificaciones se destapan cuando ambas partes califican o pasan ${REGLAS.DIAS_HASTA_DESTAPAR_CALIFICACION} días. Así nadie escribe pensando en la represalia.`}
              />
            ) : (
              <div className="border-b border-line">
                {resenas.map((r) => (
                  <div key={r.id} className="fila py-5">
                    <div className="flex items-center gap-3">
                      <Avatar url={r.autor?.foto_url} nombre={r.autor?.nombre} tamano="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-chico font-bold">{r.autor?.nombre || 'Cliente'}</p>
                        <p className="num text-micro text-muted">{fecha(r.creado_en)}</p>
                      </div>
                      <StarRating valor={r.estrellas} tamano={14} />
                    </div>
                    {r.comentario && (
                      <p className="mt-3 max-w-[65ch] text-cuerpo leading-relaxed text-paper/90">“{r.comentario}”</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* ── Lo demás ── */}
        <aside className="space-y-6 lg:sticky lg:top-24">
          {c.trabajos_completados === 0 && (
            <p className="border-l-2 border-paper pl-4 text-chico leading-relaxed">
              Es su primer trabajo en Inclip. Todavía no tiene historial: su portafolio es lo que muestra lo que sabe
              hacer.
            </p>
          )}

          {c.herramientas_ia && (
            <div>
              <p className="rotulo">Herramientas de IA</p>
              <p className="mt-1.5 text-chico leading-relaxed">{c.herramientas_ia}</p>
            </div>
          )}

          {/* El PDF lo sube el propio editor: mientras no tenga el sello de IA,
              se dice que nadie lo revisó todavía. */}
          {c.certificado_url && (
            <FilaEnlace
              href={c.certificado_url}
              titulo={`Certificado del ${CERTIFICADO.NOMBRE_METODO}`}
              detalle={c.certificado_ia ? 'PDF, revisado por Inclip' : 'PDF, lo subió el editor y todavía no lo revisamos'}
            />
          )}

          {c.link_portafolio && piezas.length > 0 && (
            <FilaEnlace href={c.link_portafolio} titulo="Portafolio externo" detalle={dominioDe(c.link_portafolio)} />
          )}

          <p className="border-t border-line pt-4 text-etiqueta text-muted">En Inclip desde {fecha(p?.creado_en)}</p>
        </aside>
      </div>
    </>
  );
}

function Cifra({ etiqueta, valor, nota }) {
  return (
    // dt antes que dd en el DOM (como pide <dl>); la cifra se ve primero con `order`.
    <div className="flex flex-col border-l border-line py-5 pl-4 first:border-l-0 first:pl-0 sm:pl-6">
      <dt className="order-2 mt-2 text-micro text-muted sm:text-etiqueta">{etiqueta}</dt>
      <dd className="cifra order-1 text-cifra-s sm:text-cifra-m">{valor}</dd>
      {nota && <dd className="order-3 mt-0.5 text-micro text-muted">{nota}</dd>}
    </div>
  );
}
