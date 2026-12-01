import type { ConvocatoriasRepository } from './ports/ConvocatoriasRepository.ts'

interface Dependencias {
  readonly repositorio: ConvocatoriasRepository
}

export type ConfirmarTurno = (idConvocatoria: string) => Promise<void>

/** El voluntario confirma que va. Lanza `SinCupo` si el último cupo ya se ocupó (HU-15). */
export function crearConfirmarTurno({ repositorio }: Dependencias): ConfirmarTurno {
  return (idConvocatoria) => repositorio.confirmar(idConvocatoria)
}
