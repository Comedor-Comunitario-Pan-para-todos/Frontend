import { FormProvider } from 'react-hook-form'
import type { PoliticaRetencion } from '@/modules/retencion/domain/Retencion.ts'
import { DATOS_BASICOS, DATOS_SENSIBLES } from '@/modules/retencion/ui/retencion/textos.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { CampoPlazo } from './CampoPlazo.tsx'
import { ConfirmarPlazosDialog } from './ConfirmarPlazosDialog.tsx'
import { useCambiarPlazos } from './useCambiarPlazos.ts'

export function FormularioPlazos({ politica }: { readonly politica: PoliticaRetencion | null }) {
  const cambio = useCambiarPlazos(politica)

  return (
    <FormProvider {...cambio.formulario}>
      <form
        noValidate
        onSubmit={(evento) => void cambio.enviar(evento)}
        onChange={cambio.alEditar}
        className="flex flex-col gap-4"
      >
        <CampoPlazo
          {...DATOS_BASICOS}
          nombre="basicos"
          diasVigentes={politica?.diasBasicos ?? null}
        />
        <CampoPlazo
          {...DATOS_SENSIBLES}
          nombre="sensibles"
          diasVigentes={politica?.diasSensibles ?? null}
        />

        {cambio.avisarSensibles && (
          <Alerta tipo="aviso" titulo="Revise los plazos">
            Los datos sensibles se guardarían más tiempo que los básicos. Lo usual es guardarlos
            menos.
          </Alerta>
        )}
        {cambio.avisarSinCambios && (
          <Alerta tipo="aviso" titulo="No hay cambios por guardar">
            Estos plazos son los mismos que están vigentes.
          </Alerta>
        )}

        {cambio.avisarRechazo && (
          <Alerta tipo="peligro" titulo="No se guardó el cambio">
            Los plazos siguen como estaban. El servidor no aceptó los datos; avísele a quien
            administra la aplicación.
          </Alerta>
        )}

        <Boton type="submit" cargando={cambio.guardando} className="w-full md:w-auto md:self-end">
          {politica ? 'Revisar cambio' : 'Revisar plazos'}
        </Boton>
      </form>

      <ConfirmarPlazosDialog
        nuevos={cambio.porConfirmar}
        vigentes={politica}
        alConfirmar={cambio.confirmar}
        alCancelar={cambio.cancelar}
      />
    </FormProvider>
  )
}
