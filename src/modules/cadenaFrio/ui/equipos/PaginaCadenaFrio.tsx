import { ArrowLeft, Refrigerator } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import type { EquipoDeFrio } from '@/modules/cadenaFrio/domain/EquipoDeFrio.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { AvisoCentrado } from '@/shared/ui/AvisoCentrado.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { HojaInferior } from '@/shared/ui/HojaInferior.tsx'
import { mensajeDeError } from '@/shared/ui/mensajeDeError.ts'
import { FormularioIncidente } from '../reporte/FormularioIncidente.tsx'
import { EsperaDeEquipos } from './EsperaDeEquipos.tsx'
import { TarjetaEquipo } from './TarjetaEquipo.tsx'
import { useEquipos } from './useEquipos.ts'

export function PaginaCadenaFrio() {
  const equipos = useEquipos()
  const [elegido, setElegido] = useState<EquipoDeFrio | null>(null)
  const cerrar = () => setElegido(null)

  return (
    <div className="mx-auto flex w-full max-w-wide flex-col gap-6">
      <Link
        to="/inventario"
        className="-ml-2 inline-flex min-h-touch items-center gap-2 self-start rounded-md px-2 text-body font-medium text-ink transition duration-150 ease-press hover:bg-surface-hover"
      >
        <ArrowLeft aria-hidden="true" className="size-5 text-primary" />
        Volver al inventario
      </Link>

      <header className="flex flex-col gap-2">
        <h1 className="text-heading font-semibold text-ink">Fallas de frío</h1>
        <p className="text-body text-ink-secondary">
          Elija la nevera o el congelador que está fallando.
        </p>
      </header>

      <section aria-label="Equipos de frío" className="flex flex-col gap-4">
        {equipos.isPending && (
          <>
            <p role="status" className="sr-only">
              Cargando equipos…
            </p>
            <EsperaDeEquipos />
          </>
        )}

        {equipos.isError && (
          <>
            <Alerta tipo="peligro" titulo="No se pudieron cargar los equipos">
              {mensajeDeError(equipos.error)}
            </Alerta>
            <Boton onClick={() => void equipos.refetch()} className="md:self-start">
              Reintentar
            </Boton>
          </>
        )}

        {equipos.isSuccess && equipos.data.length === 0 && (
          <AvisoCentrado icono={Refrigerator} tono="neutro" titulo="No hay equipos registrados">
            Pida a coordinación que registre las neveras y los congeladores.
          </AvisoCentrado>
        )}

        {equipos.isSuccess && equipos.data.length > 0 && (
          <ul className="flex flex-col gap-3 md:grid md:grid-cols-2 xl:grid-cols-3">
            {equipos.data.map((equipo) => (
              <TarjetaEquipo key={equipo.id} equipo={equipo} alElegir={() => setElegido(equipo)} />
            ))}
          </ul>
        )}
      </section>

      <HojaInferior abierta={elegido !== null} titulo="Reportar falla de frío" alCerrar={cerrar}>
        {elegido && <FormularioIncidente equipo={elegido} alTerminar={cerrar} />}
      </HojaInferior>
    </div>
  )
}
