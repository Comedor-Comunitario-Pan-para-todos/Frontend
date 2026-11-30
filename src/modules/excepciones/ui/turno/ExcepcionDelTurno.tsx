import { CirclePlus } from 'lucide-react'
import { excepcionDelTurno } from '@/modules/excepciones/domain/excepcionesDelDia.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { useExcepcionesDeHoy } from '../excepcion/useExcepcionesDeHoy.ts'
import { RegistrarExcepcionDialog } from '../registro/RegistrarExcepcionDialog.tsx'
import type { TurnoPorRegistrar } from '../registro/TurnoPorRegistrar.ts'
import { useRegistrarExcepcion } from '../registro/useRegistrarExcepcion.ts'
import { TarjetaExcepcion } from './TarjetaExcepcion.tsx'

/**
 * La excepción de un turno (RF-07, CU-11): el botón para registrarla o la que ya tiene, porque
 * se permite una por turno.
 */
export function ExcepcionDelTurno({ turno }: { readonly turno: TurnoPorRegistrar }) {
  const consulta = useExcepcionesDeHoy()
  const registro = useRegistrarExcepcion(turno)
  const registrada = excepcionDelTurno(consulta.data ?? [], turno.id)

  // Hasta saber si ya tiene una no se ofrece registrarla. Si no se pudo saber, el servidor lo frena.
  if (consulta.isPending) return null

  return (
    <>
      {registro.yaTenia && (
        <Alerta tipo="aviso" titulo="Este turno ya tiene una excepción">
          Otra persona la registró antes. Solo se permite una por turno, así que la suya no se
          guardó.
        </Alerta>
      )}
      {registrada && <TarjetaExcepcion excepcion={registrada} />}
      {!registrada && !registro.yaTenia && (
        <Boton variante="suave" cargando={registro.guardando} onClick={registro.abrir}>
          {!registro.guardando && <CirclePlus aria-hidden="true" className="size-5" />}
          Registrar excepción
        </Boton>
      )}
      <RegistrarExcepcionDialog
        abierta={registro.abierta}
        turno={turno}
        inicial={registro.borrador}
        idPropio={registro.idPropio}
        guardando={registro.guardando}
        rechazo={registro.rechazo}
        alGuardar={registro.guardar}
        alEditar={registro.alEditar}
        alCancelar={registro.cerrar}
      />
    </>
  )
}
