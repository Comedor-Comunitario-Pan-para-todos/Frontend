import { EncabezadoConvocatorias } from '../convocatoria/EncabezadoConvocatorias.tsx'
import { VolverAConvocatorias } from '../convocatoria/VolverAConvocatorias.tsx'
import { FormularioConvocatoria } from './FormularioConvocatoria.tsx'

/** La Coordinadora publica un turno para que los voluntarios confirmen (RF-13, HU-14). */
export function PaginaPublicar() {
  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-4">
      <VolverAConvocatorias />
      <EncabezadoConvocatorias
        titulo="Publicar convocatoria"
        descripcion="Los voluntarios la ven apenas usted la publica."
      />
      <FormularioConvocatoria />
    </div>
  )
}
