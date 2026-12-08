import { useAuth } from '../hooks/useAuth';
import { inicioDe } from '../App';
import Button from '../components/ui/Button';

export default function NoEncontrado() {
  const { rol, sesion } = useAuth();
  return (
    <main className="flex min-h-dvh items-center px-5 sm:px-10">
      <div className="mx-auto w-full max-w-content">
        <p className="cifra text-[clamp(6rem,22vw,14rem)] leading-[0.85] text-paper">404</p>
        <div className="linea-ref mt-6 max-w-xl" aria-hidden="true">
          <span className="linea-ref-regla" />
        </div>
        <h1 className="mt-6 text-h1 font-black">Esta página no existe</h1>
        <p className="mt-2 text-chico text-muted">Puede que el link esté mal o que la hayamos movido.</p>
        <div className="mt-6">
          <Button to={sesion ? inicioDe(rol) : '/entrar'} tamano="lg">
            Volver al inicio
          </Button>
        </div>
      </div>
    </main>
  );
}
