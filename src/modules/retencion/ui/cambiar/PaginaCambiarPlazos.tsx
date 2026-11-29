import { CargaDeRetencion } from '@/modules/retencion/ui/retencion/CargaDeRetencion.tsx'
import { EncabezadoRetencion } from '@/modules/retencion/ui/retencion/EncabezadoRetencion.tsx'
import { useRetencion } from '@/modules/retencion/ui/retencion/useRetencion.ts'
import { FormularioPlazos } from './FormularioPlazos.tsx'

/** Define o cambia cuánto tiempo se guardan los datos (RF-22, HU-23). */
export function PaginaCambiarPlazos() {
  const retencion = useRetencion()
  const primeraVez = retencion.data?.politica === null

  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-4">
      <EncabezadoRetencion
        titulo={primeraVez ? 'Definir plazos' : 'Cambiar plazos'}
        descripcion="El plazo se cuenta desde la última visita de la persona o el último cambio en sus datos."
        volver={{ ruta: '/reportes/retencion', texto: 'Volver a Retención de datos' }}
      />
      <CargaDeRetencion consulta={retencion}>
        {({ politica }) => <FormularioPlazos politica={politica} />}
      </CargaDeRetencion>
    </div>
  )
}
