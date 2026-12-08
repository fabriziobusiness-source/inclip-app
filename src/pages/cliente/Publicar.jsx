import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { supabase, mensajeDeError } from '../../lib/supabase';
import { useToast } from '../../components/ui/Toast';
import { TIPOS_TRABAJO, PLATAFORMAS_PUBLICACION, REGLAS, MODALIDADES, infoModalidad } from '../../config';
import { dinero, dineroUnitario, normalizarUrl } from '../../lib/formato';
import { Encabezado } from '../../components/Layout';
import Meta from '../../components/ui/Meta';
import { LineaReferencia } from '../../components/ui/PriceDisplay';
import Button from '../../components/ui/Button';
import Input, { Textarea, Select, Checkbox } from '../../components/ui/Input';
import Aviso from '../../components/ui/Aviso';

/* ══════════════════════════════════════════════════════════════
   El cliente pone el TOTAL que está dispuesto a pagar.
   La app deriva el precio por clip y se lo muestra mientras
   escribe. Nunca al revés: pensar "1.400 por el proyecto" es más
   fácil que pensar "70 por clip", y el total es lo que engancha
   al editor cuando ve la tarjeta.
   ══════════════════════════════════════════════════════════════ */

function enNDias(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

export default function Publicar() {
  const { usuario } = useAuth();
  const navegar = useNavigate();
  const toast = useToast();

  const [f, setF] = useState({
    titulo: '',
    descripcion: '',
    tipo: 'clips',
    modalidad: 'volumen',
    cantidad_clips: '20',
    precio_total: '',
    fecha_limite: enNDias(7),
    requiere_publicacion: false,
    plataformas_publicacion: [],
    url_material_fuente: '',
    url_referencias: '',
  });
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const set = (campo) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setF((prev) => ({ ...prev, [campo]: v }));
  };

  const cantidad = Math.max(0, parseInt(f.cantidad_clips, 10) || 0);
  const total = Math.max(0, parseFloat(f.precio_total) || 0);
  const porClip = cantidad > 0 && total > 0 ? total / cantidad : null;

  const hoy = new Date().toISOString().slice(0, 10);

  const togglePlataforma = (p) => {
    setF((prev) => ({
      ...prev,
      plataformas_publicacion: prev.plataformas_publicacion.includes(p)
        ? prev.plataformas_publicacion.filter((x) => x !== p)
        : [...prev.plataformas_publicacion, p],
    }));
  };

  const problemas = useMemo(() => {
    const p = [];
    if (f.titulo.trim().length < 5) p.push('El título necesita al menos 5 caracteres.');
    if (f.descripcion.trim().length < 20) p.push('Describe el trabajo con al menos 20 caracteres.');
    if (cantidad < 1) p.push('Indica cuántos clips necesitas.');
    if (total <= 0) p.push('Indica cuánto estás dispuesto a pagar en total.');
    if (!f.fecha_limite || f.fecha_limite < hoy) p.push('La fecha límite tiene que ser de hoy en adelante.');
    if (f.requiere_publicacion && f.plataformas_publicacion.length === 0) {
      p.push('Elige en qué plataformas quieres que publique.');
    }
    if (f.url_material_fuente.trim() && !normalizarUrl(f.url_material_fuente)) {
      p.push('El link del material no parece una dirección válida.');
    }
    if (f.url_referencias.trim() && !normalizarUrl(f.url_referencias)) {
      p.push('El link de referencias no parece una dirección válida.');
    }
    return p;
  }, [f, cantidad, total, hoy]);

  async function enviar(e) {
    e.preventDefault();
    setError('');
    if (problemas.length) {
      setError(problemas[0]);
      return;
    }

    setEnviando(true);
    try {
      const { data, error: err } = await supabase
        .from('trabajos')
        .insert({
          cliente_id: usuario.id,
          titulo: f.titulo.trim(),
          descripcion: f.descripcion.trim(),
          tipo: f.tipo,
          modalidad: f.modalidad,
          cantidad_clips: cantidad,
          precio_total: total,
          fecha_limite: f.fecha_limite,
          requiere_publicacion: f.requiere_publicacion,
          plataformas_publicacion: f.requiere_publicacion ? f.plataformas_publicacion : [],
          url_material_fuente: normalizarUrl(f.url_material_fuente),
          url_referencias: normalizarUrl(f.url_referencias),
        })
        .select('id')
        .single();

      if (err) throw err;
      toast.exito('Tu trabajo ya está publicado. Los editores empiezan a ofertar.');
      navegar(`/cliente/trabajos/${data.id}`, { replace: true });
    } catch (err) {
      setError(mensajeDeError(err));
      setEnviando(false);
    }
  }

  return (
    <>
      <Encabezado
        titulo="Publicar un trabajo"
        bajada="Di cuánto pagas por todo el proyecto. Los editores aceptan tu precio o te contraofertan, y tú eliges."
      />

      <form onSubmit={enviar} className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-12" noValidate>
        <div className="min-w-0 space-y-10">
          {/* ── Modalidad ──
              Va primero porque cambia todo lo demás: quién ve el trabajo,
              qué precio es razonable y qué plazo tiene sentido pedir. */}
          <section className="space-y-5 border-t border-line pt-6">
            <h2 className="flex items-baseline gap-3 text-h2">
              <span className="num text-chico font-bold text-muted">01</span>
              Qué tipo de trabajo es
            </h2>

            <div className="grid gap-2 sm:grid-cols-2">
              {MODALIDADES.map((m) => {
                const activa = f.modalidad === m.valor;
                return (
                  <button
                    key={m.valor}
                    type="button"
                    onClick={() => setF((p) => ({ ...p, modalidad: m.valor }))}
                    aria-pressed={activa}
                    className={`border p-4 text-left transition-colors duration-[140ms] ${
                      activa ? 'border-paper bg-ink3' : 'border-line2 hover:border-line3'
                    }`}
                  >
                    <span className="block text-h3 font-black">
                      {m.etiqueta}
                    </span>
                    <span className="mt-1 block text-etiqueta text-muted">{m.resumen}</span>
                    <span className="mt-2 block text-etiqueta leading-relaxed text-muted">
                      {m.paraCliente}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="max-w-[60ch] text-etiqueta leading-relaxed text-muted">
              Solo lo ven los editores que trabajan esa modalidad. Elegir la que no es te deja sin ofertas.
            </p>
          </section>

          {/* ── Qué necesitas ── */}
          <section className="space-y-5 border-t border-line pt-6">
            <h2 className="flex items-baseline gap-3 text-h2">
              <span className="num text-chico font-bold text-muted">02</span>
              Qué necesitas
            </h2>

            <Input
              etiqueta="Título"
              requerido
              value={f.titulo}
              onChange={set('titulo')}
              maxLength={120}
              placeholder="20 clips verticales de mi podcast de negocios"
            />

            <Textarea
              etiqueta="Descripción"
              requerido
              rows={5}
              value={f.descripcion}
              onChange={set('descripcion')}
              maxLength={4000}
              placeholder="Duración de cada clip, estilo de subtítulos, si quieres hook al inicio, qué NO quieres…"
              ayuda="Mientras más claro seas, menos ajustes vas a pedir después."
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Select etiqueta="Tipo" value={f.tipo} onChange={set('tipo')} opciones={TIPOS_TRABAJO} />
              <Input
                etiqueta="Fecha límite"
                type="date"
                requerido
                min={hoy}
                value={f.fecha_limite}
                onChange={set('fecha_limite')}
                ayuda={`Los editores suelen entregar en ${REGLAS.PLAZO_ENTREGA_HORAS} horas.`}
              />
            </div>
          </section>

          {/* ── Precio ── */}
          <section className="space-y-5 border-t border-line pt-6">
            <h2 className="flex items-baseline gap-3 text-h2">
              <span className="num text-chico font-bold text-muted">03</span>
              Cuánto pagas
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                etiqueta="Cantidad de clips"
                type="number"
                inputMode="numeric"
                requerido
                min={1}
                max={500}
                value={f.cantidad_clips}
                onChange={set('cantidad_clips')}
              />
              <Input
                etiqueta="Precio total del proyecto"
                type="number"
                inputMode="decimal"
                requerido
                min={1}
                step="1"
                value={f.precio_total}
                onChange={set('precio_total')}
                placeholder="1400"
                ayuda="En bolivianos, por todo el proyecto."
              />
            </div>

            {/* Cálculo en vivo: mientras escribe, ve la línea que van a ver
                todas las ofertas. Aparece una vez; no se anima con cada tecla. */}
            <div aria-live="polite">
              {porClip ? (
                <div className="rise">
                  <LineaReferencia total={total} porClip={Math.round(porClip * 100) / 100} />
                  <p className="mt-3 max-w-[60ch] text-etiqueta leading-relaxed text-muted">
                    Esta es tu línea. Cada oferta se va a ver arriba (más cara) o abajo (más barata) de ella.
                  </p>
                </div>
              ) : (
                <p className="border border-dashed border-line2 px-4 py-4 text-etiqueta text-muted">
                  Escribe la cantidad y el total, y aquí ves tu línea de presupuesto y cuánto sale cada clip.
                </p>
              )}
            </div>
          </section>

          {/* ── Publicación en cuentas del editor ── */}
          <section className="space-y-5 border-t border-line pt-6">
            <h2 className="flex items-baseline gap-3 text-h2">
              <span className="num text-chico font-bold text-muted">04</span>
              Publicación
            </h2>

            <Checkbox
              etiqueta="¿Quieres que el editor también publique los clips en sus propias cuentas?"
              ayuda="Por defecto no: el editor solo te entrega los archivos y tú publicas."
              checked={f.requiere_publicacion}
              onChange={set('requiere_publicacion')}
            />

            {f.requiere_publicacion && (
              <div className="rise">
                <p className="mb-2 text-etiqueta font-bold">¿En cuáles?</p>
                <div className="flex flex-wrap gap-2">
                  {PLATAFORMAS_PUBLICACION.map((p) => {
                    const activa = f.plataformas_publicacion.includes(p);
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => togglePlataforma(p)}
                        aria-pressed={activa}
                        className={`min-h-[40px] border px-3.5 text-etiqueta font-bold transition-colors duration-[140ms] ${
                          activa ? 'border-paper bg-paper text-ink' : 'border-line2 text-muted hover:border-line3 hover:text-paper'
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 max-w-[60ch] text-etiqueta leading-relaxed text-muted">
                  Este trabajo llevará un badge de <strong className="text-paper">Incluye publicación</strong>. Cambia
                  el alcance, así que el editor debe verlo antes de ofertar.
                </p>
              </div>
            )}
          </section>

          {/* ── Material ── */}
          <section className="space-y-5 border-t border-line pt-6">
            <h2 className="flex items-baseline gap-3 text-h2">
              <span className="num text-chico font-bold text-muted">05</span>
              Material
            </h2>
            {/* FUTURO: migrar a hosting de video propio. Hoy se guarda el link,
                no los archivos: alojar video es el costo más alto de la app. */}
            <Input
              etiqueta="Link del material en bruto"
              value={f.url_material_fuente}
              onChange={set('url_material_fuente')}
              placeholder="drive.google.com/…"
              ayuda="Una carpeta de Drive, Dropbox o WeTransfer. Deja el acceso abierto para quien tenga el link."
            />
            <Input
              etiqueta="Link de referencias"
              value={f.url_referencias}
              onChange={set('url_referencias')}
              placeholder="Un video de ejemplo del estilo que buscas"
              ayuda="Opcional, pero es lo que más reduce los ajustes."
            />
          </section>
        </div>

        {/* ── Vista previa y reglas, pegajoso ── */}
        <aside className="space-y-6 lg:sticky lg:top-24">
          <div>
            <p className="rotulo mb-2">Así lo ven los editores</p>
            <div className="border border-line2 bg-ink2 p-5">
              <p className={`cifra text-cifra-m ${total ? 'text-flame' : 'text-muted'}`}>{total ? dinero(total) : 'Bs -'}</p>
              <p className="num mt-2 text-micro text-muted">
                {porClip ? `${dineroUnitario(Math.round(porClip * 100) / 100)} por clip` : 'Precio por clip'}
              </p>
              <p className={`mt-4 line-clamp-2 text-cuerpo font-bold ${f.titulo.trim() ? '' : 'text-muted'}`}>
                {f.titulo.trim() || 'El título de tu trabajo'}
              </p>
              <Meta className="num mt-1 text-etiqueta text-muted">
                <span>
                  {cantidad || 0} clip{cantidad === 1 ? '' : 's'}
                </span>
                <span>{infoModalidad(f.modalidad).apodo}</span>
                <span>{TIPOS_TRABAJO.find((x) => x.valor === f.tipo)?.etiqueta}</span>
                {f.requiere_publicacion && <span>Incluye publicación</span>}
              </Meta>
            </div>
          </div>

          <ul className="space-y-2 border-t border-line pt-5 text-etiqueta text-muted">
            <li>Las ofertas vencen a las {REGLAS.HORAS_EXPIRACION_OFERTA} horas si no respondes.</li>
            <li>Cada editor oferta una sola vez.</li>
            <li>Al aceptar una oferta, ese precio queda congelado.</li>
            <li>Tienes {REGLAS.RONDAS_AJUSTE} ronda de ajustes sobre la entrega.</li>
            <li>Puedes cerrar el trabajo sin elegir a nadie.</li>
          </ul>

          {error && <Aviso tipo="error">{error}</Aviso>}

          <div>
            <Button type="submit" tamano="lg" cargando={enviando} className="w-full">
              Publicar trabajo
            </Button>
            <p className="mt-2 text-micro text-muted">Publicar es gratis. Pagas cuando aceptas una oferta.</p>
          </div>
        </aside>
      </form>
    </>
  );
}
