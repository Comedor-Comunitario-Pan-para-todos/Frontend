import { RotateCw, WifiOff } from 'lucide-react'
import { AvisoCentrado } from '@/shared/ui/AvisoCentrado.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'

interface RetencionNoDisponibleProps {
  readonly reintentando: boolean
  alReintentar(): void
}

export function RetencionNoDisponible({ reintentando, alReintentar }: RetencionNoDisponibleProps) {
  return (
    <AvisoCentrado
      icono={WifiOff}
      tono="peligro"
      titulo="No se pudo cargar la retención de datos"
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
      Revise la conexión y vuelva a intentarlo.
    </AvisoCentrado>
  )
}
