import { CalendarCheck, CalendarDays } from 'lucide-react'
import { useState } from 'react'
import type { ConvocatoriasDelVoluntario } from '@/modules/convocatorias/application/consultarConvocatoriasDelVoluntario.ts'
import { situacionDelVoluntario } from '@/modules/convocatorias/domain/cupos.ts'
import { miPuestoEn } from '@/modules/convocatorias/domain/puestosDelTurno.ts'
import { respuestaA, turnosConfirmados } from '@/modules/convocatorias/domain/respuestasDelTurno.ts'
import { AvisoCentrado } from '@/shared/ui/AvisoCentrado.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { SelectorOpciones } from '@/shared/ui/SelectorOpciones.tsx'
import { CancelarTurnoDialog } from '../cancelar/CancelarTurnoDialog.tsx'
import { useCancelarTurno } from '../cancelar/useCancelarTurno.ts'
import { ListaPorDia } from '../convocatoria/ListaPorDia.tsx'
import { useMisPuestos } from '../puestos/usePuestosDelVoluntario.ts'
import { TarjetaDelVoluntario } from './TarjetaDelVoluntario.tsx'
import { useConfirmarTurno } from './useConfirmarTurno.ts'

type Vista = 'todas' | 'mias'

interface TurnosDelVoluntarioProps {
  readonly datos: ConvocatoriasDelVoluntario
}

export function TurnosDelVoluntario({ datos }: TurnosDelVoluntarioProps) {
  const { convocatorias, misRespuestas } = datos
  const [vista, setVista] = useState<Vista>('todas')
  const confirmacion = useConfirmarTurno()
  const cancelacion = useCancelarTurno()
  const misPuestos = useMisPuestos().data
  const mias = turnosConfirmados(convocatorias, misRespuestas)
  const visibles = vista === 'todas' ? convocatorias : mias

  return (
    <>
      <SelectorOpciones
        etiqueta="Mostrar"
        name="vista"
        value={vista}
        opciones={[
          { valor: 'todas', etiqueta: 'Todas' },
          { valor: 'mias', etiqueta: `Mis turnos (${mias.length})` },
        ]}
        onChange={(evento) => setVista(evento.target.value === 'mias' ? 'mias' : 'todas')}
      />

      {convocatorias.length === 0 && vista === 'todas' && (
        <AvisoCentrado icono={CalendarDays} tono="primario" titulo="No hay convocatorias por ahora">
          Cuando la Coordinadora publique un turno, lo verá aquí.
        </AvisoCentrado>
      )}
      {mias.length === 0 && vista === 'mias' && (
        <AvisoCentrado
          icono={CalendarCheck}
          tono="primario"
          titulo="Todavía no ha confirmado turnos"
          accion={
            <Boton variante="secundario" onClick={() => setVista('todas')} className="w-full">
              Ver convocatorias
            </Boton>
          }
        >
          Mire las convocatorias y confirme en las que pueda ayudar.
        </AvisoCentrado>
      )}

      <ListaPorDia convocatorias={visibles}>
        {(convocatoria) => {
          const { id } = convocatoria
          const respuesta = respuestaA(misRespuestas, id)

          return (
            <TarjetaDelVoluntario
              convocatoria={convocatoria}
              situacion={situacionDelVoluntario(convocatoria, respuesta)}
              confirmando={confirmacion.idConfirmando === id}
              enEspera={confirmacion.idConfirmando !== null && confirmacion.idConfirmando !== id}
              seLleno={confirmacion.idSinCupo === id}
              puesto={misPuestos && miPuestoEn(id, misPuestos)}
              alConfirmar={() => confirmacion.confirmar(convocatoria)}
              alCancelar={() => {
                if (respuesta) cancelacion.abrir({ convocatoria, idDisponibilidad: respuesta.id })
              }}
            />
          )
        }}
      </ListaPorDia>

      <CancelarTurnoDialog cancelacion={cancelacion} />
    </>
  )
}
