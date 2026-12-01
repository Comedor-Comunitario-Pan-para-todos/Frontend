import { ConPermiso } from '@/modules/auth/ui/ConPermiso.tsx'
import { PaginaConvocatorias } from '@/modules/convocatorias/ui/lista/PaginaConvocatorias.tsx'
import { PaginaConvocatoriasVoluntario } from '@/modules/convocatorias/ui/voluntario/PaginaConvocatoriasVoluntario.tsx'

/** La Coordinadora publica y ve quién va; el voluntario confirma y cancela lo suyo. */
export function PaginaConvocatoriasSegunRol() {
  return (
    <ConPermiso permiso="convocatorias.publicar" alternativa={<PaginaConvocatoriasVoluntario />}>
      <PaginaConvocatorias />
    </ConPermiso>
  )
}
