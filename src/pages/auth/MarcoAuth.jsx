import { MARCA } from '../../config';

/** Contenedor visual compartido por registro, login y bienvenida.
    En escritorio, a la izquierda va la mecánica en una frase y la línea
    de referencia: es lo primero que hay que entender de Inclip. El monto
    es de ejemplo y lo dice. En el celular solo queda el formulario. */
export default function MarcoAuth({ titulo, bajada, children }) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <aside className="hidden flex-col justify-between border-r border-line bg-ink2 p-12 lg:flex xl:p-16">
        <Logo />

        <div>
          <p className="text-[clamp(3rem,5.2vw,4.75rem)] font-black leading-[0.95] tracking-[-0.045em]">
            Publicas el precio.
            <br />
            <span className="text-muted">Te ofertan.</span>
            <br />
            Eliges.
          </p>

          <div className="linea-ref mt-12 max-w-md" aria-hidden="true">
            <span className="linea-ref-etiqueta">
              <span className="text-etiqueta">Tu presupuesto</span>
              <span className="cifra text-cifra-s">Bs 1.400</span>
            </span>
            <span className="linea-ref-regla" />
          </div>
          <p className="mt-5 max-w-md text-chico leading-relaxed text-muted">
            Los editores aceptan tu precio o ponen el suyo. Ves cada oferta arriba o abajo de lo que publicaste, con
            su calificación y su plazo.
          </p>
        </div>

        <p className="text-micro text-muted">{MARCA.NOMBRE} · Bolivia</p>
      </aside>

      <div className="flex flex-col justify-center px-5 py-10 sm:px-10">
        <div className="mx-auto w-full max-w-[400px]">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>

          <h1 className="text-h1 font-black">{titulo}</h1>
          {bajada && <p className="mt-2 text-chico leading-relaxed text-muted">{bajada}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </main>
  );
}

function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <img src="/logo-inclip.webp" alt="" width="28" height="22" className="h-7 w-auto" />
      <span className="text-h3 font-black">{MARCA.NOMBRE}</span>
    </span>
  );
}
