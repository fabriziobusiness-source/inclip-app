import { PREGUNTAS, etiquetaRespuesta } from '../pages/unete/preguntas';
import { fecha, normalizarUrl, dominioDe } from '../lib/formato';

/* La solicitud que el editor mandó desde /unete, dentro de su tarjeta en
   Admin → Editores. Cerrada muestra lo que decide una aprobación rápida;
   abierta, todas las respuestas con su texto.

   "Quién edita" va en naranja cuando la respuesta no es "Edito yo": el
   check de verificado promete justamente que no terceriza sin decirlo. */

const PREGUNTA_QUIEN = PREGUNTAS.find((q) => q.id === 'quien_edita');
const VISIBLES = PREGUNTAS.filter((q) => !q.cuenta && q.tipo !== 'foto');

export default function SolicitudIngreso({ solicitud }) {
  // PostgREST devuelve la relación 1 a 1 como objeto; por las dudas, también
  // se acepta una lista.
  const s = Array.isArray(solicitud) ? solicitud[0] : solicitud;
  if (!s) return null;

  const r = s.respuestas || {};
  const quien = etiquetaRespuesta(PREGUNTA_QUIEN, r.quien_edita);
  const terceriza = r.quien_edita && r.quien_edita !== 'yo';

  const resumen = [];
  if (s.precio_clip_esperado != null) {
    resumen.push(
      `Bs ${Number(s.precio_clip_esperado)} por clip` +
        (s.precio_clip_minimo != null ? ` · mínimo Bs ${Number(s.precio_clip_minimo)}` : '')
    );
  }
  if (s.quiere_prueba) resumen.push('Quiere hacer la prueba');
  if (!s.acepta_whatsapp) resumen.push('No quiere mensajes por WhatsApp');

  const origen = Object.entries(s.origen || {})
    .map(([k, v]) => `${k.replace(/^utm_/, '')}: ${v}`)
    .join(' · ');

  return (
    <details className="group mt-3 border border-line bg-paper/[0.02]">
      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2.5 text-etiqueta [&::-webkit-details-marker]:hidden">
        <span className="font-bold text-paper">Solicitud del formulario</span>
        <span className="text-muted">{fecha(s.creado_en)}</span>
        {quien && <span className={terceriza ? 'font-bold text-flame' : 'text-muted'}>{quien}</span>}
        {resumen.map((t) => (
          <span key={t} className="num text-muted">
            {t}
          </span>
        ))}
        <span className="ml-auto font-bold text-paper underline decoration-line3 underline-offset-4 group-open:hidden">Ver respuestas</span>
        <span className="ml-auto hidden text-muted group-open:inline">Ocultar</span>
      </summary>

      <dl className="grid gap-x-6 gap-y-3 border-t border-line px-3 py-3 text-etiqueta sm:grid-cols-2">
        {VISIBLES.map((q) => {
          const texto = etiquetaRespuesta(q, r[q.id]);
          if (!texto) return null;
          return (
            <div key={q.id} className={q.tipo === 'parrafo' || q.tipo === 'links' ? 'sm:col-span-2' : ''}>
              <dt className="text-muted">{q.corto || q.titulo}</dt>
              <dd className="mt-0.5 whitespace-pre-line break-words text-paper">
                <Respuesta pregunta={q} valor={r[q.id]} texto={texto} />
              </dd>
            </div>
          );
        })}
        {origen && (
          <div className="sm:col-span-2">
            <dt className="text-muted">Vino desde</dt>
            <dd className="mt-0.5 break-words text-paper">{origen}</dd>
          </div>
        )}
      </dl>
    </details>
  );
}

function Respuesta({ pregunta, valor, texto }) {
  if (pregunta.tipo === 'links') {
    return (
      <span className="flex flex-col gap-1">
        {(Array.isArray(valor) ? valor : [valor]).map((v) => {
          const url = normalizarUrl(v);
          return url ? (
            <a key={v} href={url} target="_blank" rel="noopener noreferrer" className="enlace">
              {dominioDe(url)} · abrir
            </a>
          ) : (
            <span key={v}>{v}</span>
          );
        })}
      </span>
    );
  }
  if (pregunta.tipo === 'telefono') {
    return (
      <a href={`https://wa.me/591${valor}`} target="_blank" rel="noopener noreferrer" className="enlace num">
        {texto} · abrir WhatsApp
      </a>
    );
  }
  return texto;
}
