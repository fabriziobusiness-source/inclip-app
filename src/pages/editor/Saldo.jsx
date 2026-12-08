import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { supabase, mensajeDeError } from '../../lib/supabase';
import { useDatos } from '../../hooks/useDatos';
import { useToast } from '../../components/ui/Toast';
import { dinero, fecha } from '../../lib/formato';
import { METODOS_COBRO, MARCA } from '../../config';

import { Encabezado } from '../../components/Layout';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input, { Select, Textarea } from '../../components/ui/Input';
import Aviso from '../../components/ui/Aviso';
import EmptyState from '../../components/ui/EmptyState';
import { BadgeEstadoRetiro } from '../../components/ui/Badge';
import { SkeletonFilas } from '../../components/ui/Skeleton';

/* ══════════════════════════════════════════════════════════════
   Escrow modelado en base de datos desde el día uno; la salida
   real del dinero la hace el admin a mano y la marca aquí.

   Las tres cifras dicen cosas distintas y por eso van separadas:
     · Disponible → ya es suyo, puede pedirlo
     · En trámite → ya lo pidió, estamos transfiriendo
     · Retenido   → hay trabajo en curso, todavía no es suyo
   ══════════════════════════════════════════════════════════════ */

export default function Saldo() {
  const { usuario } = useAuth();
  const toast = useToast();

  const [modal, setModal] = useState(false);
  const [monto, setMonto] = useState('');
  const [metodo, setMetodo] = useState(METODOS_COBRO[0]);
  const [datosCobro, setDatosCobro] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const { datos, cargando, error: errorCarga, recargar } = useDatos(async () => {
    const [saldo, movimientos, retiros] = await Promise.all([
      supabase.rpc('mi_saldo'),
      supabase
        .from('movimientos')
        .select('*, trabajos(titulo)')
        .eq('perfil_id', usuario.id)
        .order('creado_en', { ascending: false })
        .limit(50),
      supabase
        .from('retiros')
        .select('*')
        .eq('editor_id', usuario.id)
        .order('creado_en', { ascending: false }),
    ]);

    const err = saldo.error || movimientos.error || retiros.error;
    if (err) return { data: null, error: err };

    return {
      data: {
        saldo: saldo.data?.[0] || { disponible: 0, en_tramite: 0, retenido: 0 },
        movimientos: movimientos.data || [],
        retiros: retiros.data || [],
      },
      error: null,
    };
  }, [usuario.id]);

  const s = datos?.saldo || { disponible: 0, en_tramite: 0, retenido: 0 };
  const retirable = Math.max(0, Number(s.disponible) - Number(s.en_tramite));

  async function pedirRetiro(e) {
    e.preventDefault();
    setError('');
    const m = parseFloat(monto);
    if (!m || m <= 0) {
      setError('Escribe cuánto quieres retirar.');
      return;
    }
    if (m > retirable) {
      setError(`Solo tienes ${dinero(retirable)} disponibles.`);
      return;
    }
    if (datosCobro.trim().length < 5) {
      setError('Escribe a qué cuenta te transferimos.');
      return;
    }

    setEnviando(true);
    try {
      const { error: err } = await supabase.rpc('solicitar_retiro', {
        p_monto: m,
        p_metodo: metodo,
        p_datos: datosCobro.trim(),
      });
      if (err) throw err;
      toast.exito('Retiro solicitado. Te transferimos y lo marcamos aquí.');
      setModal(false);
      setMonto('');
      setDatosCobro('');
      await recargar();
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <Encabezado titulo="Mi saldo" bajada="Lo que ganaste, lo que está en camino y lo que todavía está en curso." />

      {errorCarga && <Aviso tipo="error" className="mb-4">{errorCarga}</Aviso>}

      {cargando ? (
        <SkeletonFilas cantidad={3} />
      ) : (
        <>
          {/* ── La cifra: lo que ya es tuyo ── */}
          <section className="border-b border-line pb-8">
            <p className="rotulo">Disponible para retirar</p>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
              <p className="cifra text-cifra-l sm:text-cifra-xl">
                {dinero(retirable)}
              </p>
              <Button tamano="lg" onClick={() => setModal(true)} disabled={retirable <= 0}>
                Retirar
              </Button>
            </div>
            <p className="mt-3 max-w-md text-chico text-muted">
              {retirable > 0
                ? 'Ya es tuyo. Pídelo cuando quieras y te lo transferimos.'
                : 'Aparece cuando un cliente aprueba tu entrega.'}
            </p>

            <dl className="mt-8 grid max-w-xl grid-cols-2 border-t border-line">
              <div className="border-r border-line py-4 pr-4">
                <dt className="rotulo">En trámite</dt>
                <dd className="cifra mt-1.5 text-cifra-s">{dinero(s.en_tramite)}</dd>
                <dd className="mt-1 text-micro text-muted">Ya lo pediste, estamos transfiriendo.</dd>
              </div>
              <div className="py-4 pl-4">
                <dt className="rotulo">Retenido</dt>
                <dd className="cifra mt-1.5 text-cifra-s">{dinero(s.retenido)}</dd>
                <dd className="mt-1 text-micro text-muted">De trabajos en curso. Se libera al aprobar.</dd>
              </div>
            </dl>
          </section>

          {/* ── Retiros ── */}
          {datos?.retiros?.length > 0 && (
            <section className="mt-10">
              <h2 className="mb-3 text-h3 font-bold">Retiros</h2>
              <div className="border-y border-line">
                {datos.retiros.map((r) => (
                  <div key={r.id} className="fila grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 px-3 py-4 sm:px-4">
                    <div className="min-w-0">
                      <BadgeEstadoRetiro estado={r.estado} />
                      <p className="mt-1.5 text-etiqueta text-muted">
                        {r.metodo} · pedido el {fecha(r.creado_en)}
                      </p>
                      {r.nota_admin && <p className="mt-1 text-etiqueta text-muted">{r.nota_admin}</p>}
                    </div>
                    <p className="cifra text-h2">{dinero(r.monto)}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ── Libro de movimientos ── */}
          <section className="mt-10">
            <h2 className="mb-3 text-h3 font-bold">Movimientos</h2>
            {datos?.movimientos?.length ? (
              <div className="border-y border-line">
                {datos.movimientos.map((m) => {
                  const sale = Number(m.monto) < 0;
                  return (
                    <div
                      key={m.id}
                      className="fila grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 px-3 py-3.5 sm:grid-cols-[7rem_minmax(0,1fr)_auto] sm:px-4"
                    >
                      <p className="num hidden text-etiqueta text-muted sm:block">{fecha(m.creado_en, { corto: true })}</p>
                      <div className="min-w-0">
                        <p className="truncate text-chico font-bold">{m.detalle || m.tipo}</p>
                        <p className="truncate text-micro text-muted">
                          <span className="sm:hidden">{fecha(m.creado_en, { corto: true })} · </span>
                          {m.trabajos?.titulo || 'Sin trabajo asociado'}
                        </p>
                      </div>
                      <p className={`num shrink-0 text-cuerpo font-bold ${sale ? 'text-muted' : 'text-paper'}`}>
                        {sale ? '−' : '+'}
                        {dinero(Math.abs(Number(m.monto)), { conSimbolo: false })}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                titulo="Sin movimientos todavía"
                mensaje="Aquí aparece cada pago liberado y cada retiro, con su fecha. Es tu libro de cuentas."
                accion="Ver trabajos disponibles"
                accionTo="/editor/trabajos"
              />
            )}
          </section>
        </>
      )}

      <Modal
        abierto={modal}
        onCerrar={() => setModal(false)}
        titulo="Solicitar retiro"
        descripcion={`Tienes ${dinero(retirable)} disponibles.`}
      >
        <form onSubmit={pedirRetiro} className="space-y-4" noValidate>
          <Input
            etiqueta="Monto"
            type="number"
            inputMode="decimal"
            min={1}
            step="1"
            max={retirable}
            value={monto}
            onChange={(e) => setMonto(e.target.value)}
            placeholder={String(Math.floor(retirable))}
            requerido
            autoFocus
          />

          <Select
            etiqueta="Método"
            value={metodo}
            onChange={(e) => setMetodo(e.target.value)}
            opciones={METODOS_COBRO}
          />

          <Textarea
            etiqueta="¿A dónde te transferimos?"
            rows={3}
            requerido
            value={datosCobro}
            onChange={(e) => setDatosCobro(e.target.value)}
            placeholder="Banco, número de cuenta y nombre del titular tal como figura."
            ayuda="Copia el dato exacto: un número mal escrito nos hace devolver la transferencia."
          />

          <Aviso tipo="info">
            Las transferencias las hacemos a mano. Si algo no llega, escríbenos por WhatsApp al{' '}
            {MARCA.WHATSAPP}.
          </Aviso>

          {error && <Aviso tipo="error">{error}</Aviso>}

          <div className="flex gap-2">
            <Button type="button" variante="ghost" className="flex-1" onClick={() => setModal(false)}>
              Cancelar
            </Button>
            <Button type="submit" className="flex-1" cargando={enviando}>
              Solicitar
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
