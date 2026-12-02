import type { Asignacion } from '@/modules/convocatorias/domain/Asignacion.ts'
import type { Disponibilidad } from '@/modules/convocatorias/domain/Disponibilidad.ts'
import { puestoDe, sinPuesto } from '@/modules/convocatorias/domain/puestosDelTurno.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { DATOS_DE_PUESTO, textoDeSinPuesto } from './textosDePuesto.ts'

interface AvisoDePuestosProps {
  readonly confirmadas: readonly Disponibilidad[]
  readonly asignaciones: readonly Asignacion[] | undefined
  readonly noCargaron: boolean
  readonly reintentando: boolean
  /** A quién le dieron puesto desde otro teléfono justo antes de guardar. */
  readonly yaTenia: Disponibilidad | null
  /** En un turno pasado los puestos solo se muestran: no se avisa ni se asigna. */
  readonly admitePuestos: boolean
  alReintentar(): void
}

/** Encima de la lista: cuántos faltan por puesto, o por qué no se ven (SRS HU-16). */
export function AvisoDePuestos({
  confirmadas,
  asignaciones,
  noCargaron,
  reintentando,
  yaTenia,
  admitePuestos,
  alReintentar,
}: AvisoDePuestosProps) {
  if (noCargaron) {
    return (
      <Alerta tipo="peligro" titulo="No se pudieron cargar los puestos">
        <div className="flex flex-col gap-3">
          <p>Revise su conexión a internet e inténtelo de nuevo.</p>
          <Boton variante="secundario" cargando={reintentando} onClick={alReintentar}>
            Reintentar
          </Boton>
        </div>
      </Alerta>
    )
  }
  if (!asignaciones) return null

  if (yaTenia) {
    const puesto = puestoDe(yaTenia, asignaciones)
    const cual = puesto
      ? `Le asignaron ${DATOS_DE_PUESTO[puesto].nombre.toLowerCase()}`
      : 'Le asignaron puesto'
    return (
      <Alerta tipo="aviso" titulo={`${yaTenia.voluntario.nombreCompleto} ya tenía puesto`}>
        {cual} desde otro teléfono. La lista ya está al día.
      </Alerta>
    )
  }
  if (!admitePuestos || confirmadas.length === 0) return null

  const faltan = sinPuesto(confirmadas, asignaciones).length
  if (faltan === 0) {
    return (
      <Alerta tipo="exito" titulo="Todos tienen puesto">
        Cada voluntario ya sabe qué le toca.
      </Alerta>
    )
  }
  return (
    <Alerta tipo="aviso" titulo={textoDeSinPuesto(faltan)}>
      Toque «Asignar» en cada voluntario.
    </Alerta>
  )
}
