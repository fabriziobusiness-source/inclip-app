import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { supabase, mensajeDeError } from '../../lib/supabase';
import { useDatos } from '../../hooks/useDatos';
import { useToast } from '../../components/ui/Toast';
import { dinero, dineroUnitario, fecha, textoPlazo, dominioDe, normalizarUrl } from '../../lib/formato';
import { infoEstadoTrabajo } from '../../lib/estados';
import { REGLAS } from '../../config';

import Button from '../../components/ui/Button';
import { BadgeEstadoTrabajo } from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import StarRating from '../../components/ui/StarRating';
import PriceDisplay, { LineaReferencia } from '../../components/ui/PriceDisplay';
import FilaEnlace from '../../components/ui/FilaEnlace';
import Meta from '../../components/ui/Meta';
import Modal from '../../components/ui/Modal';
import Input, { Textarea } from '../../components/ui/Input';
import Aviso from '../../components/ui/Aviso';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonFilas } from '../../components/ui/Skeleton';
import ListaPostulaciones, { OrdenOfertas } from '../../components/ListaPostulaciones';
import { SelloVerificado } from '../../components/Distintivos';
import ModalCalificar from '../../components/ModalCalificar';

export default function DetalleTrabajo() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const navegar = useNavigate();
  const toast = useToast();

  const [aceptando, setAceptando] = useState(null);
  const [orden, setOrden] = useState('precio');
  const [accion, setAccion] = useState(null); // 'ajustes' | 'cancelar' | 'calificar' | 'editar'
  const [comentario, setComentario] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [errorAccion, setErrorAccion] = useState('');
  const [edicion, setEdicion] = useState({ precio_total: '', url_material_fuente: '' });

  const { datos, cargando, error, recargar } = useDatos(
    () =>
      supabase
        .from('trabajos')
        .select(
          `*,
           editor:editores!trabajos_editor_id_fkey(
             perfil_id, calificacion_promedio, total_calificaciones, trabajos_completados,
             verificado, certificado_ia, modalidades,
             perfiles(nombre, foto_url, ciudad)
           ),
           postulaciones(
             *, editores(perfil_id, calificacion_promedio, total_calificaciones, trabajos_completados,
             verificado, certificado_ia, modalidades,
                         perfiles(nombre, foto_url, ciudad))
           ),
           entregas(*, revisiones(*)),
           calificaciones(*)`
        )
        .eq('id', id)
        .maybeSingle(),
    [id]
  );

  const t = datos;

  async function aceptarOferta(p) {
    setAceptando(p.id);
    try {
      const { error: err } = await supabase.rpc('aceptar_postulacion', { p_postulacion: p.id });
      if (err) throw err;
      toast.exito(`Oferta aceptada. El precio quedó congelado en ${dinero(p.precio_total)}.`);
      await recargar();
    } catch (err) {
      toast.error(mensajeDeError(err));
    } finally {
      setAceptando(null);
    }
  }

  async function aprobar(entregaId) {
    setOcupado(true);
    try {
      const { error: err } = await supabase.rpc('aprobar_entrega', { p_entrega: entregaId });
      if (err) throw err;
      toast.exito('Trabajo aprobado. El monto pasó al saldo del editor.');
      await recargar();
      setAccion('calificar');
    } catch (err) {
      toast.error(mensajeDeError(err));
    } finally {
      setOcupado(false);
    }
  }

  async function pedirAjustes(entregaId) {
    setErrorAccion('');
    if (comentario.trim().length < 5) {
      setErrorAccion('Explica qué hay que ajustar.');
      return;
    }
    setOcupado(true);
    try {
      const { error: err } = await supabase.rpc('solicitar_ajustes', {
        p_entrega: entregaId,
        p_comentario: comentario.trim(),
      });
      if (err) throw err;
      toast.exito('Le pedimos los ajustes al editor.');
      setAccion(null);
      setComentario('');
      await recargar();
    } catch (err) {
      setErrorAccion(mensajeDeError(err));
    } finally {
      setOcupado(false);
    }
  }

  /* Mientras el trabajo sigue abierto, el cliente puede corregir las dos cosas
     que explican casi todas las publicaciones sin ofertas: el precio y la falta
     de material. La política RLS solo permite editar en estado `abierto`, que es
     exactamente hasta donde nadie se comprometió con un precio. */
  function abrirEdicion() {
    setErrorAccion('');
    setEdicion({
      precio_total: String(t.precio_total ?? ''),
      url_material_fuente: t.url_material_fuente || '',
    });
    setAccion('editar');
  }

  async function guardarEdicion() {
    setErrorAccion('');
    const nuevoPrecio = parseFloat(edicion.precio_total);
    if (!nuevoPrecio || nuevoPrecio <= 0) {
      setErrorAccion('Escribe cuánto estás dispuesto a pagar por todo el proyecto.');
      return;
    }
    if (edicion.url_material_fuente.trim() && !normalizarUrl(edicion.url_material_fuente)) {
      setErrorAccion('El link del material no parece una dirección válida.');
      return;
    }

    setOcupado(true);
    try {
      const { error: err } = await supabase
        .from('trabajos')
        .update({
          precio_total: nuevoPrecio,
          url_material_fuente: normalizarUrl(edicion.url_material_fuente),
        })
        .eq('id', id);
      if (err) throw err;
      toast.exito('Trabajo actualizado.');
      setAccion(null);
      await recargar();
    } catch (err) {
      setErrorAccion(mensajeDeError(err));
    } finally {
      setOcupado(false);
    }
  }

  async function cancelar() {
    setOcupado(true);
    try {
      const { error: err } = await supabase.rpc('cancelar_trabajo', { p_trabajo: id });
      if (err) throw err;
      toast.info('Trabajo cerrado.');
      navegar('/cliente/trabajos', { replace: true });
    } catch (err) {
      toast.error(mensajeDeError(err));
      setOcupado(false);
      setAccion(null);
    }
  }

  if (cargando) {
    return (
      <>
        <div className="skeleton mb-5 h-8 w-64" />
        <SkeletonFilas cantidad={3} />
      </>
    );
  }

  if (error || !t) {
    return (
      <EmptyState
        titulo="No encontramos ese trabajo"
        mensaje={error || 'Puede que lo hayas borrado o que el link esté mal.'}
        accion="Volver a mis trabajos"
        accionTo="/cliente/trabajos"
      />
    );
  }

  const pendientes = (t.postulaciones || []).filter((p) => p.estado === 'pendiente');
  const entregas = [...(t.entregas || [])].sort((a, b) => b.version - a.version);
  const ultimaEntrega = entregas[0];
  const yaCalifique = (t.calificaciones || []).some((c) => c.de_perfil_id === usuario.id);
  const editor = t.editor;
  const info = infoEstadoTrabajo(t.estado);
  const abierto = t.estado === 'abierto';
  const porClipPublicado = t.precio_por_clip ?? (t.cantidad_clips ? Math.round((t.precio_total / t.cantidad_clips) * 100) / 100 : null);

  return (
    <>
      <Link to="/cliente/trabajos" className="volver mb-3">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Mis trabajos
      </Link>

      {/* ── Cabecera: estado, título y la línea de datos ── */}
      <header className="mb-8 lg:mb-10">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <BadgeEstadoTrabajo estado={t.estado} />
          <span className="text-etiqueta text-muted">{info.descripcionCliente}</span>
        </div>

        <div className="mt-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <h1 className="min-w-0 max-w-3xl text-h1 sm:text-titular">{t.titulo}</h1>
          {abierto && (
            <div className="flex flex-wrap gap-2">
              <Button variante="ghost" tamano="sm" onClick={abrirEdicion}>
                Ajustar
              </Button>
              <Button variante="quiet" tamano="sm" onClick={() => setAccion('cancelar')}>
                Cerrar trabajo
              </Button>
            </div>
          )}
        </div>

        <Meta className="num mt-4 text-chico text-muted">
          <span className="font-bold text-paper">
            {t.cantidad_clips} clip{t.cantidad_clips === 1 ? '' : 's'}
          </span>
          <span>
            Entrega {fecha(t.fecha_limite, { corto: true })}, {textoPlazo(t.fecha_limite).toLowerCase()}
          </span>
          <span>Publicado {fecha(t.creado_en, { corto: true })}</span>
          {t.requiere_publicacion && <span>Incluye publicación</span>}
        </Meta>
      </header>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-12">
        <div className="min-w-0 space-y-12">
          {/* ── Entrega pendiente de revisar: lo único que pide acción ── */}
          {t.estado === 'entregado' && ultimaEntrega && (
            <section aria-labelledby="revisar" className="rise border-t-2 border-flame pt-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="revisar" className="text-h2">
                  Te entregaron los clips
                </h2>
                <span className="num text-etiqueta text-muted">
                  Versión {ultimaEntrega.version} · {fecha(ultimaEntrega.creado_en, { corto: true })}
                </span>
              </div>

              <div className="mt-5 space-y-3">
                <FilaEnlace
                  href={ultimaEntrega.url_entrega}
                  titulo="Abrir la carpeta con los clips"
                  detalle={dominioDe(ultimaEntrega.url_entrega)}
                  destacado
                />

                {ultimaEntrega.nota && (
                  <p className="border-l-2 border-line3 pl-3 text-chico leading-relaxed text-muted">
                    {ultimaEntrega.nota}
                  </p>
                )}

                {ultimaEntrega.links_publicaciones?.length > 0 && (
                  <div className="pt-2">
                    <p className="rotulo mb-1.5">Publicaciones</p>
                    <ul className="space-y-1">
                      {ultimaEntrega.links_publicaciones.map((l) => (
                        <li key={l} className="truncate">
                          <a href={l} target="_blank" rel="noopener noreferrer" className="enlace text-chico">
                            {l}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                <Button tamano="lg" onClick={() => aprobar(ultimaEntrega.id)} cargando={ocupado}>
                  Aprobar y liberar pago
                </Button>
                {t.rondas_ajuste < REGLAS.RONDAS_AJUSTE && (
                  <Button variante="ghost" tamano="lg" onClick={() => setAccion('ajustes')}>
                    Pedir ajustes
                  </Button>
                )}
              </div>
              <p className="mt-3 max-w-[60ch] text-etiqueta text-muted">
                {t.rondas_ajuste < REGLAS.RONDAS_AJUSTE
                  ? `Tienes ${REGLAS.RONDAS_AJUSTE} ronda de ajustes. Junta todo lo que quieras cambiar en un solo pedido.`
                  : 'Ya usaste tu ronda de ajustes en este trabajo.'}
              </p>
            </section>
          )}

          {/* ── El libro de ofertas ── */}
          {abierto && (
            <section aria-labelledby="ofertas">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <h2 id="ofertas" className="text-h2">
                  Ofertas <span className="num text-muted">{pendientes.length}</span>
                </h2>
                {pendientes.length > 1 && <OrdenOfertas orden={orden} onCambiar={setOrden} />}
              </div>

              {pendientes.length === 0 ? (
                <>
                  <LineaReferencia total={t.precio_total} porClip={porClipPublicado} />
                  <EmptyState
                    variante="plano"
                    className="mt-6"
                    titulo="Todavía nadie ofertó"
                    mensaje="Los editores ven tu trabajo apenas lo publicas. Si en un día no llega nada, casi siempre es el precio o que falta el link del material."
                    accion={t.url_material_fuente ? 'Ajustar el precio' : 'Agregar el material'}
                    accionOnClick={abrirEdicion}
                  />
                </>
              ) : (
                <ListaPostulaciones
                  postulaciones={pendientes}
                  presupuesto={t.precio_total}
                  porClip={porClipPublicado}
                  orden={orden}
                  onAceptar={aceptarOferta}
                  aceptando={aceptando}
                />
              )}

              <p className="mt-6 max-w-[60ch] text-etiqueta text-muted">
                Las ofertas vencen a las {REGLAS.HORAS_EXPIRACION_OFERTA} horas si no respondes. Si ninguna te
                convence, puedes cerrar el trabajo sin elegir a nadie.
              </p>
            </section>
          )}

          {/* ── Sin entregas todavía ── */}
          {entregas.length === 0 && ['asignado', 'en_progreso'].includes(t.estado) && (
            <section aria-labelledby="entregas">
              <h2 id="entregas" className="mb-4 text-h2">
                Entregas
              </h2>
              <EmptyState
                variante="plano"
                titulo="Todavía no hay entregas"
                mensaje={`${editor?.perfiles?.nombre || 'Tu editor'} está editando. Cuando suba los clips los vas a ver aquí y podrás aprobarlos o pedir ajustes. La fecha límite es el ${fecha(t.fecha_limite)}.`}
                accion={t.url_material_fuente ? 'Revisar el material que enviaste' : undefined}
                accionHref={t.url_material_fuente || undefined}
              />
            </section>
          )}

          {/* ── Historial de entregas ── */}
          {entregas.length > 0 && t.estado !== 'entregado' && (
            <section aria-labelledby="entregas">
              <h2 id="entregas" className="mb-2 text-h2">
                Entregas
              </h2>
              <div>
                {entregas.map((e) => (
                  <div key={e.id} className="fila py-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-chico font-bold">Versión {e.version}</span>
                      <span className="num text-micro text-muted">{fecha(e.creado_en)}</span>
                    </div>
                    <a
                      href={e.url_entrega}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="enlace mt-1.5 block truncate text-chico"
                    >
                      {dominioDe(e.url_entrega)}
                    </a>
                    {e.nota && <p className="mt-2 text-chico leading-relaxed text-muted">{e.nota}</p>}
                    {e.revisiones?.map((r) => (
                      <p key={r.id} className="mt-3 border-l-2 border-line3 pl-3 text-chico leading-relaxed text-muted">
                        <strong className="font-bold text-paper">Ajustes que pediste: </strong>
                        {r.comentario}
                      </p>
                    ))}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ── Descripción ── */}
          <section aria-labelledby="pedido">
            <h2 id="pedido" className="mb-3 text-h2">
              Lo que pediste
            </h2>
            <p className="max-w-[60ch] whitespace-pre-wrap text-cuerpo leading-relaxed text-muted">{t.descripcion}</p>

            {(t.url_material_fuente || t.url_referencias) && (
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {t.url_material_fuente && (
                  <FilaEnlace
                    href={t.url_material_fuente}
                    titulo="Material en bruto"
                    detalle={dominioDe(t.url_material_fuente)}
                  />
                )}
                {t.url_referencias && (
                  <FilaEnlace href={t.url_referencias} titulo="Referencias" detalle={dominioDe(t.url_referencias)} />
                )}
              </div>
            )}
          </section>
        </div>

        {/* ── Ficha del trabajo ── */}
        <aside className="space-y-8 lg:sticky lg:top-24">
          <div className="card p-5">
            <PriceDisplay
              etiqueta={t.precio_acordado ? 'Precio acordado' : 'Tu presupuesto'}
              total={t.precio_acordado || t.precio_total}
              cantidadClips={t.cantidad_clips}
              porClip={t.precio_acordado_clip || t.precio_por_clip}
              acento={false}
            />

            {t.precio_acordado && Number(t.precio_acordado) !== Number(t.precio_total) && (
              <p className="num mt-2 text-etiqueta text-muted">Tu presupuesto era {dinero(t.precio_total)}</p>
            )}

            <dl className="mt-5 border-t border-line text-chico">
              <FilaDato etiqueta="Fecha límite" valor={fecha(t.fecha_limite)} />
              <FilaDato etiqueta="Plazo" valor={textoPlazo(t.fecha_limite)} />
              <FilaDato etiqueta="Publicado" valor={fecha(t.creado_en)} />
              {t.requiere_publicacion && t.plataformas_publicacion?.length > 0 && (
                <FilaDato etiqueta="Publicar en" valor={t.plataformas_publicacion.join(', ')} />
              )}
              {t.precio_acordado && (
                <FilaDato
                  etiqueta="Depósito"
                  valor={
                    <span className={`tag ${t.deposito_confirmado ? 'tag-activo' : 'tag-espera'}`}>
                      {t.deposito_confirmado ? 'Confirmado' : 'Pendiente'}
                    </span>
                  }
                />
              )}
            </dl>
          </div>

          {/* ── Editor asignado ── */}
          {editor && (
            <div>
              <p className="rotulo mb-3">Tu editor</p>
              <Link to={`/editor/perfil/${editor.perfil_id}`} className="group flex items-center gap-3">
                <Avatar url={editor.perfiles?.foto_url} nombre={editor.perfiles?.nombre} tamano="lg" />
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-h3 font-bold group-hover:underline">
                    <span className="truncate">{editor.perfiles?.nombre}</span>
                    {editor.verificado && <SelloVerificado tamano={16} />}
                  </p>
                  <StarRating
                    valor={editor.calificacion_promedio}
                    total={editor.total_calificaciones}
                    className="mt-1"
                  />
                </div>
              </Link>
            </div>
          )}

          {/* ── Calificación ── */}
          {t.estado === 'completado' && (
            <div className="border-t border-line pt-6">
              <h2 className="text-h3 font-bold">Calificación</h2>
              {yaCalifique ? (
                <p className="mt-2 text-chico leading-relaxed text-muted">
                  Ya calificaste. Se destapa cuando el editor también lo haga o pasen{' '}
                  {REGLAS.DIAS_HASTA_DESTAPAR_CALIFICACION} días.
                </p>
              ) : (
                <>
                  <p className="mt-2 text-chico leading-relaxed text-muted">
                    Cuenta cómo te fue. Es lo que ayuda al próximo emprendedor a elegir.
                  </p>
                  <Button tamano="sm" className="mt-4 w-full" onClick={() => setAccion('calificar')}>
                    Calificar al editor
                  </Button>
                </>
              )}
            </div>
          )}
        </aside>
      </div>

      {/* ── Modales ── */}
      <Modal
        abierto={accion === 'ajustes'}
        onCerrar={() => {
          setAccion(null);
          setErrorAccion('');
        }}
        titulo="Pedir ajustes"
        descripcion={`Es tu única ronda. Junta todo lo que quieras cambiar en un solo pedido.`}
      >
        <div className="space-y-4">
          <Textarea
            etiqueta="Qué hay que ajustar"
            rows={5}
            maxLength={1000}
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
            placeholder="Los clips 3 y 7 necesitan otro corte al inicio. Los subtítulos van más arriba."
            autoFocus
          />
          {errorAccion && <Aviso tipo="error">{errorAccion}</Aviso>}
          <div className="flex gap-2">
            <Button variante="ghost" className="flex-1" onClick={() => setAccion(null)}>
              Cancelar
            </Button>
            <Button className="flex-1" cargando={ocupado} onClick={() => pedirAjustes(ultimaEntrega.id)}>
              Enviar
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        abierto={accion === 'editar'}
        onCerrar={() => {
          setAccion(null);
          setErrorAccion('');
        }}
        titulo="Ajustar el trabajo"
        descripcion="Puedes cambiarlo mientras siga abierto. Una vez que aceptes una oferta, el precio queda congelado."
      >
        <div className="space-y-4">
          <Input
            etiqueta="Precio total del proyecto"
            type="number"
            inputMode="decimal"
            min={1}
            step="1"
            value={edicion.precio_total}
            onChange={(e) => setEdicion((p) => ({ ...p, precio_total: e.target.value }))}
            requerido
            autoFocus
          />

          <div className="border border-line bg-paper/[0.03] px-4 py-3" aria-live="polite">
            {parseFloat(edicion.precio_total) > 0 ? (
              <p className="num text-chico text-muted">
                Queda en{' '}
                <strong className="font-bold text-paper">
                  {dineroUnitario(Math.round((parseFloat(edicion.precio_total) / t.cantidad_clips) * 100) / 100)}
                </strong>{' '}
                por clip, sobre {t.cantidad_clips} clips.
              </p>
            ) : (
              <p className="text-chico text-muted">Escribe el total y te decimos cuánto sale cada clip.</p>
            )}
          </div>

          <Input
            etiqueta="Link del material en bruto"
            value={edicion.url_material_fuente}
            onChange={(e) => setEdicion((p) => ({ ...p, url_material_fuente: e.target.value }))}
            placeholder="drive.google.com/…"
            ayuda="Deja el acceso abierto para quien tenga el link. Un trabajo sin material recibe muchas menos ofertas."
          />

          {errorAccion && <Aviso tipo="error">{errorAccion}</Aviso>}

          <div className="flex gap-2">
            <Button variante="ghost" className="flex-1" onClick={() => setAccion(null)}>
              Cancelar
            </Button>
            <Button className="flex-1" cargando={ocupado} onClick={guardarEdicion}>
              Guardar cambios
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        abierto={accion === 'cancelar'}
        onCerrar={() => setAccion(null)}
        titulo="¿Cerrar este trabajo?"
        descripcion="Se rechazan las ofertas que hayas recibido y el trabajo deja de aparecer. No se puede reabrir."
      >
        <div className="flex gap-2">
          <Button variante="ghost" className="flex-1" onClick={() => setAccion(null)}>
            Mejor no
          </Button>
          <Button variante="danger" className="flex-1" cargando={ocupado} onClick={cancelar}>
            Sí, cerrar
          </Button>
        </div>
      </Modal>

      <ModalCalificar
        abierto={accion === 'calificar'}
        onCerrar={() => setAccion(null)}
        trabajoId={t.id}
        nombreDestino={editor?.perfiles?.nombre}
        onListo={recargar}
      />
    </>
  );
}

/* Una fila de la ficha: dato a la izquierda, valor a la derecha. */
function FilaDato({ etiqueta, valor }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line py-2.5 last:border-b-0">
      <dt className="text-muted">{etiqueta}</dt>
      <dd className="num text-right font-bold">{valor}</dd>
    </div>
  );
}
