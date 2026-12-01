import { RotateCw, WifiOff } from 'lucide-react'
import { AvisoCentrado } from '@/shared/ui/AvisoCentrado.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'

interface ConvocatoriasNoDisponiblesProps {
  readonly titulo: string
  readonly reintentando: boolean
  alReintentar(): void
}

export function ConvocatoriasNoDisponibles({
  titulo,
  reintentando,
  alReintentar,
}: ConvocatoriasNoDisponiblesProps) {
  return (
    <AvisoCentrado
      icono={WifiOff}
      tono="peligro"
      titulo={titulo}
      accion={
        <Boton
          variante="secundario"
          cargando={reintentando}
          onClick={alReintentar}
          className="w-full"
        >
          {!reintentando && <RotateCw aria-hidden="true" className="size-5" />}
          Reintentar
        </Boton>
      }
    >
      Revise su conexión a internet e inténtelo de nuevo.
    </AvisoCentrado>
  )
}
