import { ConPermiso } from '@/modules/auth/ui/ConPermiso.tsx'
import { ConvocatoriasCard } from '@/modules/convocatorias/ui/acceso/ConvocatoriasCard.tsx'
import { PuestoDeHoyCard } from '@/modules/convocatorias/ui/acceso/PuestoDeHoyCard.tsx'
import { GuiaInduccionCard } from '@/modules/induccion/ui/acceso/GuiaInduccionCard.tsx'
import { PaginaProximamente } from './PaginaProximamente.tsx'

/**
 * El Inicio todavía no tiene contenido propio. Mientras tanto muestra la guía de inducción
 * (RF-15) con su avance, y a los voluntarios su puesto de hoy (RF-14) y las
 * convocatorias (RF-13).
 */
export function PaginaInicio() {
  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-6">
      <PaginaProximamente modulo="Inicio" />
      <ConPermiso permiso="convocatorias.responder">
        <PuestoDeHoyCard />
      </ConPermiso>
      <ConPermiso permiso="induccion.ver">
        <GuiaInduccionCard />
      </ConPermiso>
      <ConPermiso permiso="convocatorias.responder">
        <ConvocatoriasCard />
      </ConPermiso>
    </div>
  )
}
