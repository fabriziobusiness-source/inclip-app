import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { supabase, mensajeDeError } from '../../lib/supabase';
import { useDatos } from '../../hooks/useDatos';
import { useToast } from '../../components/ui/Toast';
import { dinero, dineroUnitario, fecha, textoPlazo, dominioDe, tiempoRelativo } from '../../lib/formato';
import { REGLAS, TIPOS_TRABAJO, infoModalidad } from '../../config';

import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import Meta from '../../components/ui/Meta';
import FilaEnlace from '../../components/ui/FilaEnlace';
import PriceDisplay, { DiferenciaPrecio } from '../../components/ui/PriceDisplay';
import Modal from '../../components/ui/Modal';
import Input, { Textarea } from '../../components/ui/Input';
import Aviso from '../../components/ui/Aviso';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonFilas } from '../../components/ui/Skeleton';
import { BadgeEstadoPostulacion } from '../../components/ui/Badge';

/* ══════════════════════════════════════════════════════════════
   La pantalla que define la app.

   Dos botones, no un formulario:
     · "Aceptar precio"       → se postula al precio publicado
     · "Hacer contraoferta"   → escribe SU precio por clip, y mientras
                                escribe ve en vivo cuánto cobraría en total
   ══════════════════════════════════════════════════════════════ */

export default function DetalleTrabajo() {
  const { id } = useParams();
  const { usuario, perfilEditorListo, editor } = useAuth();
  const navegar = useNavigate();
  const toast = useToast();

  const [modal, setModal] = useState(null); // 'aceptar' | 'contraoferta' | 'perfil'
  const [precioClip, setPrecioClip] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [plazo, setPlazo] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const { datos: t, cargando, error: errorCarga, recargar } = useDatos(
    () =>
      supabase
        .from('trabajos')
        .select('*, perfiles!trabajos_cliente_id_fkey(nombre, foto_url, tipo_negocio, ciudad), postulaciones(*)')
        .eq('id', id)
        .maybeSingle(),
    [id]
  );

  const miPostulacion = (t?.postulaciones || []).find((p) => p.editor_id === usuario.id);

  // Previsualización en vivo de la contraoferta.
  const precioNum = Math.max(0, parseFloat(precioClip) || 0);
  const totalContra = t && precioNum > 0 ? precioNum * t.cantidad_clips : 0;

  const puedeOfertar = perfilEditorListo && editor?.estado === 'aprobado';

  function abrirOferta(tipo) {
    setError('');
    if (!puedeOfertar) {
      setModal('perfil');
      return;
    }
    setModal(tipo);
  }

  async function enviarOferta(tipo) {
    setError('');
    if (tipo === 'contraoferta' && precioNum <= 0) {
      setError('Escribe tu precio por clip.');
      return;
    }

    setEnviando(true);
    try {
      const { error: err } = await supabase.rpc('postular', {
        p_trabajo: id,
        p_tipo: tipo,
        p_precio_por_clip: tipo === 'contraoferta' ? precioNum : null,
        p_mensaje: mensaje.trim() || null,
        p_plazo_dias: plazo ? parseInt(plazo, 10) : null,
      });
      if (err) throw err;

      toast.exito('Oferta enviada. Te avisamos si el cliente la acepta.');
      setModal(null);
      setPrecioClip('');
      setMensaje('');
      setPlazo('');
      await recargar();
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setEnviando(false);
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

  if (errorCarga || !t) {
    return (
      <EmptyState
        titulo="Este trabajo ya no está disponible"
        mensaje="Puede que el cliente lo haya cerrado o que ya se lo hayan asignado a alguien."
        accion="Ver trabajos abiertos"
        accionTo="/editor/trabajos"
      />
    );
  }

  const cliente = t.perfiles;
  const tipoEtiqueta = TIPOS_TRABAJO.find((x) => x.valor === t.tipo)?.etiqueta || t.tipo;
  const cerrado = t.estado !== 'abierto';

  return (
    <>
      <Link to="/editor/trabajos" className="volver mb-3">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Trabajos
      </Link>

      <header className="mb-8 lg:mb-10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip">{infoModalidad(t.modalidad).apodo}</span>
          <span className="chip">{tipoEtiqueta}</span>
          {cerrado && <span className="tag tag-cerrado">Ya no recibe ofertas</span>}
        </div>
        <h1 className="mt-3 max-w-3xl text-h1 sm:text-titular">{t.titulo}</h1>
        <Meta className="num mt-4 text-chico text-muted">
          <span className="font-bold text-paper">
            {t.cantidad_clips} clip{t.cantidad_clips === 1 ? '' : 's'}
          </span>
          <span>
            Entrega {fecha(t.fecha_limite, { corto: true })}, {textoPlazo(t.fecha_limite).toLowerCase()}
          </span>
          <span>Publicado {tiempoRelativo(t.creado_en)}</span>
          {t.requiere_publicacion && <span>Incluye publicación</span>}
        </Meta>
      </header>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-12">
        {/* ── Panel de oferta. En el celular va primero: es lo que vino a hacer. ── */}
        <aside className="lg:sticky lg:top-24 lg:order-2">
          <div className="card p-5 sm:p-6">
            <PriceDisplay
              etiqueta="El cliente paga"
              total={t.precio_total}
              cantidadClips={t.cantidad_clips}
              porClip={t.precio_por_clip}
              tamano="lg"
              acento={!cerrado}
            />

            {miPostulacion ? (
              <div className="mt-6 border-t border-line pt-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rotulo">Tu oferta</span>
                  <BadgeEstadoPostulacion estado={miPostulacion.estado} />
                </div>
                <p className="cifra mt-2 text-cifra-s text-paper">{dinero(miPostulacion.precio_total)}</p>
                <p className="num mt-1.5 text-etiqueta text-muted">
                  {dineroUnitario(miPostulacion.precio_por_clip)} por clip ·{' '}
                  <DiferenciaPrecio oferta={miPostulacion.precio_total} presupuesto={t.precio_total} quien="el" />
                </p>
                {miPostulacion.estado === 'pendiente' && (
                  <p className="mt-4 text-etiqueta leading-relaxed text-muted">
                    Vence {fecha(miPostulacion.expira_en)} si el cliente no responde. Es una sola oferta por
                    trabajo, así que no se puede cambiar.
                  </p>
                )}
              </div>
            ) : cerrado ? (
              <p className="mt-6 border-t border-line pt-5 text-chico text-muted">Este trabajo ya no recibe ofertas.</p>
            ) : (
              <div className="mt-6 space-y-2">
                <Button tamano="lg" className="w-full" onClick={() => abrirOferta('aceptar')}>
                  Aceptar precio
                </Button>
                <Button variante="ghost" tamano="lg" className="w-full" onClick={() => abrirOferta('contraoferta')}>
                  Poner mi precio
                </Button>
                <p className="pt-2 text-etiqueta leading-relaxed text-muted">
                  Una oferta por trabajo. Vence a las {REGLAS.HORAS_EXPIRACION_OFERTA} horas si no te responden.
                </p>
              </div>
            )}
          </div>
        </aside>

        <div className="min-w-0 space-y-12 lg:order-1">
          <section aria-labelledby="pide">
            <h2 id="pide" className="mb-3 text-h2">
              Lo que pide
            </h2>
            <p className="max-w-[60ch] whitespace-pre-wrap text-cuerpo leading-relaxed text-muted">{t.descripcion}</p>

            {t.requiere_publicacion && t.plataformas_publicacion?.length > 0 && (
              <div className="mt-6 border-l-2 border-paper pl-4">
                <p className="text-chico font-bold">Además de entregar, publicas en sus cuentas</p>
                <p className="mt-1 text-chico text-muted">
                  {t.plataformas_publicacion.join(', ')}. Vas a pegar los links de los posts en tu entrega. Cuéntalo
                  en tu precio.
                </p>
              </div>
            )}
          </section>

          <section aria-labelledby="material">
            <h2 id="material" className="mb-3 text-h2">
              Material
            </h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {t.url_material_fuente ? (
                <FilaEnlace href={t.url_material_fuente} titulo="Material en bruto" detalle={dominioDe(t.url_material_fuente)} />
              ) : (
                <p className="border border-dashed border-line2 px-4 py-3 text-chico text-muted">
                  No dejó link del material. Pídeselo en tu mensaje antes de comprometerte con un plazo.
                </p>
              )}
              {t.url_referencias && (
                <FilaEnlace href={t.url_referencias} titulo="Referencias" detalle={dominioDe(t.url_referencias)} />
              )}
            </div>
          </section>

          <section aria-labelledby="quien" className="border-t border-line pt-6">
            <p id="quien" className="rotulo mb-3">
              Quién publica
            </p>
            <div className="flex items-center gap-3">
              <Avatar url={cliente?.foto_url} nombre={cliente?.nombre} tamano="ml" />
              <div className="min-w-0">
                <p className="truncate text-cuerpo font-bold">{cliente?.nombre || 'Emprendedor'}</p>
                <p className="truncate text-etiqueta text-muted">
                  {[cliente?.tipo_negocio, cliente?.ciudad].filter(Boolean).join(' · ') || 'Sin datos adicionales'}
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* ── Aceptar el precio publicado ── */}
      <Modal
        abierto={modal === 'aceptar'}
        onCerrar={() => setModal(null)}
        titulo="Aceptar el precio"
        descripcion="Te postulas al precio que puso el cliente."
      >
        <div className="space-y-5">
          <div className="border-b border-line pb-5">
            <p className="rotulo">Si te eligen cobras</p>
            <p className="cifra mt-2 text-cifra-m text-flame">{dinero(t.precio_total)}</p>
            <p className="num mt-2 text-chico text-muted">
              {dineroUnitario(t.precio_por_clip)} × {t.cantidad_clips} clips
            </p>
          </div>

          <Textarea
            etiqueta="Mensaje para el cliente"
            rows={3}
            maxLength={REGLAS.MAX_CARACTERES_MENSAJE}
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            placeholder="Trabajo podcast a diario. Te entrego con subtítulos y reencuadre vertical."
            ayuda={`Opcional · ${mensaje.length}/${REGLAS.MAX_CARACTERES_MENSAJE}`}
          />

          <Input
            etiqueta="¿En cuántos días entregas?"
            type="number"
            inputMode="numeric"
            min={1}
            max={30}
            value={plazo}
            onChange={(e) => setPlazo(e.target.value)}
            placeholder="2"
            ayuda="Opcional. Si el precio es el mismo, el plazo corto es lo que más te diferencia."
          />

          {error && <Aviso tipo="error">{error}</Aviso>}

          <div className="flex gap-2">
            <Button variante="ghost" className="flex-1" onClick={() => setModal(null)}>
              Cancelar
            </Button>
            <Button className="flex-1" cargando={enviando} onClick={() => enviarOferta('acepta_precio')}>
              Enviar oferta
            </Button>
          </div>
        </div>
      </Modal>

      {/* ── Contraoferta con el marcador contra la línea ── */}
      <Modal
        abierto={modal === 'contraoferta'}
        onCerrar={() => setModal(null)}
        titulo="Poner mi precio"
        descripcion="Escribe tu precio por clip. Ves en vivo dónde cae tu total contra lo que publicó el cliente."
      >
        <div className="space-y-5">
          <Input
            etiqueta="Tu precio por clip"
            type="number"
            inputMode="decimal"
            min={1}
            step="1"
            value={precioClip}
            onChange={(e) => setPrecioClip(e.target.value)}
            placeholder={String(Math.round(t.precio_por_clip))}
            autoFocus
            ayuda={`El cliente publicó ${dineroUnitario(t.precio_por_clip)} por clip.`}
          />

          {/* Pensar por clip, decidir por total: el total aparece una vez
              (no se anima con cada tecla) y el marcador se desliza. */}
          <div aria-live="polite">
            {precioNum > 0 ? (
              <div className="rise">
                <p className="rotulo">Si aceptan tu oferta cobras</p>
                <p className="cifra mt-2 text-cifra-m text-paper">{dinero(totalContra)}</p>
                <p className="num mt-2 text-chico text-muted">
                  {dineroUnitario(precioNum)} × {t.cantidad_clips} clips
                </p>
                <MarcadorContraoferta total={totalContra} presupuesto={Number(t.precio_total)} />
              </div>
            ) : (
              <p className="border border-dashed border-line2 px-4 py-4 text-chico text-muted">
                Escribe tu precio y aquí ves cuánto cobrarías y dónde cae contra el presupuesto.
              </p>
            )}
          </div>

          <Textarea
            etiqueta="Por qué tu precio"
            rows={3}
            maxLength={REGLAS.MAX_CARACTERES_MENSAJE}
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            placeholder="Incluyo subtítulos, reencuadre y limpieza de audio. Entrego en 48 h."
            ayuda={`Opcional, pero sube mucho tus chances · ${mensaje.length}/${REGLAS.MAX_CARACTERES_MENSAJE}`}
          />

          <Input
            etiqueta="¿En cuántos días entregas?"
            type="number"
            inputMode="numeric"
            min={1}
            max={30}
            value={plazo}
            onChange={(e) => setPlazo(e.target.value)}
            placeholder="2"
          />

          <p className="text-etiqueta text-muted">
            Es una sola oferta por trabajo. Piensa bien tu número antes de enviarlo.
          </p>

          {error && <Aviso tipo="error">{error}</Aviso>}

          <div className="flex gap-2">
            <Button variante="ghost" className="flex-1" onClick={() => setModal(null)}>
              Cancelar
            </Button>
            <Button className="flex-1" cargando={enviando} onClick={() => enviarOferta('contraoferta')}>
              Enviar oferta
            </Button>
          </div>
        </div>
      </Modal>

      {/* ── Muro del perfilado progresivo ── */}
      <Modal
        abierto={modal === 'perfil'}
        onCerrar={() => setModal(null)}
        titulo={
          editor?.estado === 'en_revision'
            ? 'Tu perfil está en revisión'
            : editor?.estado === 'pausado'
              ? 'Tu cuenta está pausada'
              : 'Completa tu perfil para ofertar'
        }
        descripcion={
          editor?.estado === 'en_revision'
            ? 'Lo revisamos a mano. Te avisamos apenas quede aprobado.'
            : editor?.estado === 'pausado'
              ? 'Escríbenos y lo revisamos contigo.'
              : 'Los clientes eligen viendo tu portafolio y tus calificaciones. Sin eso, tu oferta compite en desventaja.'
        }
      >
        <div className="flex gap-2">
          <Button variante="ghost" className="flex-1" onClick={() => setModal(null)}>
            Seguir mirando
          </Button>
          {editor?.estado !== 'pausado' && (
            <Button className="flex-1" to="/editor/perfil">
              {editor?.estado === 'en_revision' ? 'Ver mi perfil' : 'Completar perfil'}
            </Button>
          )}
        </div>
      </Modal>
    </>
  );
}

/* ══════════════════════════════════════════════════════════════
   El marcador. Una pista con el presupuesto clavado al medio en
   naranja y tu total como una marca que se desliza: a la izquierda
   cobras menos que lo publicado, a la derecha más. Cubre de la
   mitad al doble del presupuesto; fuera de eso, queda en el borde.
   Solo se mueve con transform.
   ══════════════════════════════════════════════════════════════ */
function MarcadorContraoferta({ total, presupuesto }) {
  const razon = presupuesto > 0 ? total / presupuesto : 1;
  // 0.5× → 0%, 1× → 50%, 1.5× o más → 100%
  const pos = Math.min(100, Math.max(0, (razon - 0.5) * 100));

  return (
    <div className="mt-6">
      <div className="relative h-10">
        {/* La pista */}
        <div className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-paper/25" aria-hidden="true" />
        {/* El presupuesto: la referencia */}
        <div className="absolute left-1/2 top-0 h-full w-0.5 -translate-x-1/2 bg-flame" aria-hidden="true" />
        {/* Tu total: el ancho completo se traslada, así el % es del ancho de la pista */}
        <div
          className="absolute inset-0 transition-transform duration-[320ms] ease-salida motion-reduce:transition-none"
          style={{ transform: `translateX(${pos - 50}%)` }}
          aria-hidden="true"
        >
          <div className="absolute left-1/2 top-1/2 h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 rotate-45 border-[3px] border-ink2 bg-paper" />
        </div>
      </div>
      <div className="mt-1 flex justify-between text-micro text-muted">
        <span>Más barato</span>
        <span className="font-bold text-flame">Presupuesto {dinero(presupuesto)}</span>
        <span>Más caro</span>
      </div>
      <p className="mt-3">
        <DiferenciaPrecio oferta={total} presupuesto={presupuesto} quien="el" />
      </p>
    </div>
  );
}
