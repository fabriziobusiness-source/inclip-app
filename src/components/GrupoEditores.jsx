import { useState } from 'react';
import { GRUPO_EDITORES } from '../config';
import Button from './ui/Button';

/* Invitación a la comunidad oficial de WhatsApp, para quien no se unió al
   terminar el formulario de /unete. Desaparece cuando toca "Unirme"
   o "Ya estoy", y no vuelve en ese navegador.

   WhatsApp no avisa quién entró a la comunidad, así que no hay forma de
   saberlo de verdad: se confía en lo que la persona tocó. */

const CLAVE = 'inclip:grupo-editores:unido';

function yaCerrado() {
  try {
    return localStorage.getItem(CLAVE) === '1';
  } catch {
    return false;
  }
}

export default function GrupoEditores({ className = '' }) {
  const [cerrado, setCerrado] = useState(yaCerrado);

  if (!GRUPO_EDITORES.URL || cerrado) return null;

  const cerrar = () => {
    try {
      localStorage.setItem(CLAVE, '1');
    } catch {
      /* sin almacenamiento: vuelve a aparecer la próxima vez, nada más */
    }
    setCerrado(true);
  };

  return (
    <div className={`card flex flex-wrap items-center gap-4 p-4 sm:p-5 ${className}`}>
      <div className="min-w-0 flex-1 basis-64">
        <p className="text-[15px] font-bold">Únete a la comunidad {GRUPO_EDITORES.NOMBRE}</p>
        <p className="mt-1 text-[13.5px] leading-relaxed text-muted">
          Ahí publicamos comunicados y trabajos especiales.
        </p>
      </div>
      <div className="flex gap-2">
        <Button variante="ghost" tamano="sm" onClick={cerrar}>
          Ya estoy
        </Button>
        <Button tamano="sm" href={GRUPO_EDITORES.URL} onClick={cerrar}>
          Unirme a la comunidad
        </Button>
      </div>
    </div>
  );
}
