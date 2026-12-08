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
    // Secundario a propósito: en la lista de trabajos el naranja es de los precios.
    <div className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border border-line2 px-4 py-3 ${className}`}>
      <div className="min-w-0">
        <p className="text-chico font-bold">Comunidad {GRUPO_EDITORES.NOMBRE}</p>
        <p className="text-etiqueta text-muted">Comunicados y trabajos especiales, por WhatsApp.</p>
      </div>
      <div className="flex gap-1">
        <Button variante="quiet" tamano="sm" onClick={cerrar}>
          Ya estoy
        </Button>
        <Button variante="ghost" tamano="sm" href={GRUPO_EDITORES.URL} onClick={cerrar}>
          Unirme
        </Button>
      </div>
    </div>
  );
}
