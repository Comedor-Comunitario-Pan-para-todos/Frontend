import { RotateCw } from 'lucide-react'
import type { ComponentProps } from 'react'
import type { Autorizador } from '@/shared/domain/Autorizador.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { CampoSeleccion } from '@/shared/ui/CampoSeleccion.tsx'

interface ConsultaDeAutorizadores {
  readonly data: readonly Autorizador[] | undefined
  readonly isPending: boolean
  readonly isFetching: boolean
  refetch(): unknown
}

interface CampoAutorizadorProps extends Omit<ComponentProps<'select'>, 'children' | 'value'> {
  readonly consulta: ConsultaDeAutorizadores
  readonly value: string
  /** La Coordinadora que está registrando, si es una. */
  readonly idPropio: string | null
  readonly error?: string
}

const ETIQUETA = 'Coordinadora que autorizó'

function opcionDe({ id, nombreCompleto }: Autorizador, idPropio: string | null) {
  return { valor: id, etiqueta: id === idPropio ? `${nombreCompleto} (usted)` : nombreCompleto }
}

/** Lista cerrada: solo se elige entre las Coordinadoras activas (HU-19). */
export function CampoAutorizador({
  consulta,
  value,
  idPropio,
  error,
  ...resto
}: CampoAutorizadorProps) {
  const { data: autorizadores, isPending, isFetching } = consulta

  if (isPending) {
    return (
      <CampoSeleccion
        etiqueta={ETIQUETA}
        disabled
        opciones={[{ valor: '', etiqueta: 'Cargando Coordinadoras…' }]}
      />
    )
  }

  if (!autorizadores) {
    return (
      <div className="flex flex-col gap-3">
        <Alerta tipo="peligro" titulo="No cargó la lista de Coordinadoras">
          Sin elegir quién autorizó no se guarda.
        </Alerta>
        <Boton variante="secundario" cargando={isFetching} onClick={() => void consulta.refetch()}>
          {!isFetching && <RotateCw aria-hidden="true" className="size-5" />}
          Reintentar
        </Boton>
      </div>
    )
  }

  if (autorizadores.length === 0) {
    return (
      <Alerta tipo="aviso" titulo="No hay Coordinadoras activas">
        Se necesita la autorización de una Coordinadora con cuenta activa.
      </Alerta>
    )
  }

  return (
    <CampoSeleccion
      {...resto}
      etiqueta={ETIQUETA}
      value={value}
      ayuda={
        value !== '' && value === idPropio
          ? 'Se eligió su nombre porque usted está registrando.'
          : undefined
      }
      error={error}
      opciones={[
        { valor: '', etiqueta: 'Elija a la Coordinadora' },
        ...autorizadores.map((autorizador) => opcionDe(autorizador, idPropio)),
      ]}
    />
  )
}
