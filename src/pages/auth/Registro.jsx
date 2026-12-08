import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { mensajeDeError } from '../../lib/supabase';
import { MARCA, REGLAS } from '../../config';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Aviso from '../../components/ui/Aviso';
import MarcoAuth from './MarcoAuth';

/* ══════════════════════════════════════════════════════════════
   PASO 1 del perfilado progresivo: correo y contraseña. Nada más.

   Contrato con la landing:
     /registro?tipo=cliente   → emprendedor
     /registro?tipo=editor   → editor
   Si el parámetro viene, no se vuelve a preguntar: la persona ya
   lo dijo con el clic. Si falta o es inválido, se pregunta aquí.
   ══════════════════════════════════════════════════════════════ */

const TIPOS_VALIDOS = ['cliente', 'editor'];

const COPY = {
  cliente: {
    titulo: 'Publica tu primer trabajo',
    bajada: 'Dices cuánto pagas, los editores ofertan y tú eliges. Sin cotizaciones por WhatsApp.',
  },
  editor: {
    titulo: 'Empieza a recibir trabajos',
    bajada: 'Ves el presupuesto antes de ofertar. Aceptas el precio o pones el tuyo.',
  },
};

export default function Registro() {
  const [params] = useSearchParams();
  const navegar = useNavigate();
  const { registrar } = useAuth();

  const tipoUrl = params.get('tipo');
  const [tipo, setTipo] = useState(TIPOS_VALIDOS.includes(tipoUrl) ? tipoUrl : null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [listo, setListo] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('La contraseña necesita al menos 8 caracteres.');
      return;
    }

    setEnviando(true);
    try {
      const data = await registrar({ email: email.trim(), password, tipo });
      // Con confirmación de correo desactivada, Supabase devuelve sesión al
      // instante y el enrutador ya lleva al paso 2.
      if (data.session) navegar('/bienvenida', { replace: true });
      else setListo(true);
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  }

  if (listo) {
    return (
      <MarcoAuth titulo="Revisa tu correo" bajada={`Te enviamos un link a ${email} para confirmar tu cuenta.`}>
        <Aviso tipo="info">
          Si no lo ves en unos minutos, mira la carpeta de spam. El link te trae de vuelta aquí y sigues
          desde donde quedaste.
        </Aviso>
        <p className="mt-6 text-chico text-muted">
          <Link to="/entrar" className="enlace font-bold">
            Ya confirmé, quiero entrar
          </Link>
        </p>
      </MarcoAuth>
    );
  }

  /* Sin `?tipo=` válido: se elige el rol como primer paso. */
  if (!tipo) {
    return (
      <MarcoAuth titulo={`Crea tu cuenta en ${MARCA.NOMBRE}`} bajada="¿Qué vienes a hacer?">
        <div className="grid gap-3">
          <button
            type="button"
            onClick={() => setTipo('cliente')}
            className="group flex items-center justify-between gap-5 border border-line2 p-5 text-left transition-colors duration-[140ms] hover:border-paper hover:bg-ink3"
          >
            <span>
              <span className="block text-h3 font-black">Necesito clips</span>
              <span className="mt-1.5 block text-chico leading-relaxed text-muted">
                Publicas tu presupuesto, recibes ofertas y eliges. Entregas en {REGLAS.PLAZO_ENTREGA_HORAS} horas.
              </span>
            </span>
            <Flecha />
          </button>

          <button
            type="button"
            onClick={() => setTipo('editor')}
            className="group flex items-center justify-between gap-5 border border-line2 p-5 text-left transition-colors duration-[140ms] hover:border-paper hover:bg-ink3"
          >
            <span>
              <span className="block text-h3 font-black">Edito video</span>
              <span className="mt-1.5 block text-chico leading-relaxed text-muted">
                Ves trabajos con el presupuesto a la vista. Aceptas el precio o pones el tuyo.
              </span>
            </span>
            <Flecha />
          </button>
        </div>

        <p className="mt-6 text-chico text-muted">
          ¿Ya tienes cuenta?{' '}
          <Link to="/entrar" className="enlace font-bold">
            Inicia sesión
          </Link>
        </p>
      </MarcoAuth>
    );
  }

  const copy = COPY[tipo];

  return (
    <MarcoAuth titulo={copy.titulo} bajada={copy.bajada}>
      <form onSubmit={enviar} className="space-y-4" noValidate>
        <Input
          etiqueta="Correo"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@correo.com"
        />
        <Input
          etiqueta="Contraseña"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Mínimo 8 caracteres"
          ayuda="Con esto entras. El resto de tu perfil lo completas después."
        />

        {error && <Aviso tipo="error">{error}</Aviso>}

        <Button type="submit" tamano="lg" cargando={enviando} className="w-full">
          Crear cuenta
        </Button>
      </form>

      <p className="mt-6 text-chico text-muted">
        ¿Ya tienes cuenta?{' '}
        <Link to="/entrar" className="enlace font-bold">
          Inicia sesión
        </Link>
      </p>

      {!TIPOS_VALIDOS.includes(tipoUrl) && (
        <p className="mt-3 text-etiqueta text-muted">
          <button type="button" onClick={() => setTipo(null)} className="hover:text-paper hover:underline">
            Me equivoqué, quiero la otra opción
          </button>
        </p>
      )}
    </MarcoAuth>
  );
}

function Flecha() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0 text-muted transition-transform duration-[220ms] ease-salida group-hover:translate-x-1 group-hover:text-paper"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
