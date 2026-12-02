import { useState } from 'react'
import type { Puesto } from '@/modules/convocatorias/domain/Puesto.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { NOMBRE_DE_FRANJA, textoDeFecha } from '../convocatoria/textos.ts'
import { OpcionesDePuesto } from './OpcionesDePuesto.tsx'
import { DATOS_DE_PUESTO } from './textosDePuesto.ts'
import type { PorAsignar } from './useAsignarPuesto.ts'

interface FormularioPuestoProps {
  readonly porAsignar: PorAsignar
  readonly asignando: boolean
  alAsignar(puesto: Puesto): void
  alCancelar(): void
}

/** Elegir el puesto. El aviso antes del botón hace de confirmación: después no se cambia. */
export function FormularioPuesto({
  porAsignar: { respuesta, convocatoria },
  asignando,
  alAsignar,
  alCancelar,
}: FormularioPuestoProps) {
  const [elegido, setElegido] = useState<Puesto | null>(null)
  const [revisado, setRevisado] = useState(false)
  const nombrePila = respuesta.voluntario.nombreCompleto.split(' ')[0]

  return (
    <form
      noValidate
      onSubmit={(evento) => {
        evento.preventDefault()
        setRevisado(true)
        if (elegido) alAsignar(elegido)
      }}
      className="flex flex-col gap-4"
    >
      <p className="text-body text-ink-secondary">
        {textoDeFecha(convocatoria.fecha)} · {NOMBRE_DE_FRANJA[convocatoria.franja]}
      </p>
      <OpcionesDePuesto
        elegido={elegido}
        error={revisado && !elegido ? `Elija el puesto de ${nombrePila}.` : undefined}
        alElegir={setElegido}
      />
      <Alerta tipo="aviso" titulo="Revise antes de asignar">
        Después no se puede cambiar el puesto.
      </Alerta>
      <div className="flex flex-col gap-3 md:flex-row-reverse">
        <Boton type="submit" cargando={asignando} className="md:flex-1">
          {elegido ? `Asignar ${DATOS_DE_PUESTO[elegido].nombre.toLowerCase()}` : 'Asignar puesto'}
        </Boton>
        <Boton
          variante="secundario"
          disabled={asignando}
          onClick={alCancelar}
          className="md:flex-1"
        >
          Cancelar
        </Boton>
      </div>
    </form>
  )
}
