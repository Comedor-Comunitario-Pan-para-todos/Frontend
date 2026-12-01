import type { DatosDeConvocatoria } from '@/modules/convocatorias/domain/Convocatoria.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { HojaInferior } from '@/shared/ui/HojaInferior.tsx'
import { NOMBRE_DE_FRANJA, textoDeFecha, textoDeHorario } from '../convocatoria/textos.ts'

interface ConfirmarPublicacionDialogProps {
  /** Lo que se va a publicar. Con `null` la hoja está cerrada. */
  readonly datos: DatosDeConvocatoria | null
  alConfirmar(): void
  alCancelar(): void
}

interface DatoProps {
  readonly nombre: string
  readonly valor: string
  readonly enCifras?: boolean
}

function Dato({ nombre, valor, enCifras = false }: DatoProps) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="shrink-0 text-label text-ink-secondary">{nombre}</dt>
      <dd
        className={`text-right text-ink ${enCifras ? 'font-mono text-label font-medium' : 'text-body font-semibold'}`}
      >
        {valor}
      </dd>
    </div>
  )
}

/** Una convocatoria publicada no se puede cambiar: se revisa antes de que la vean. */
export function ConfirmarPublicacionDialog({
  datos,
  alConfirmar,
  alCancelar,
}: ConfirmarPublicacionDialogProps) {
  return (
    <HojaInferior
      abierta={datos !== null}
      titulo="¿Publicar esta convocatoria?"
      alCerrar={alCancelar}
    >
      {datos && (
        <dl className="flex flex-col gap-3 rounded-md bg-surface-subtle p-4">
          <Dato nombre="Fecha" valor={textoDeFecha(datos.fecha)} />
          <Dato nombre="Franja" valor={NOMBRE_DE_FRANJA[datos.franja]} />
          <Dato nombre="Horario" valor={textoDeHorario(datos)} enCifras />
          <Dato
            nombre="Cupos"
            valor={datos.cupos === 1 ? '1 voluntario' : `${datos.cupos} voluntarios`}
          />
        </dl>
      )}
      <Alerta tipo="aviso" titulo="Revise antes de publicar">
        Después no se puede cambiar ni cancelar.
      </Alerta>
      <div className="flex flex-col gap-3 md:flex-row-reverse">
        <Boton onClick={alConfirmar} className="md:flex-1">
          Publicar convocatoria
        </Boton>
        <Boton variante="secundario" onClick={alCancelar} className="md:flex-1">
          Volver a revisar
        </Boton>
      </div>
    </HojaInferior>
  )
}
