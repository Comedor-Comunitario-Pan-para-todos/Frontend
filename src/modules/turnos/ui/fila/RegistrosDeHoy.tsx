import { useId, useState } from 'react'
import { ListaExcepcionesHoy, useExcepcionesDeHoy } from '@/modules/excepciones/index.ts'
import { SelectorOpciones } from '@/shared/ui/SelectorOpciones.tsx'
import { ListaTurnosHoy } from './ListaTurnosHoy.tsx'
import type { useTurnosDeHoy } from './useTurnosDeHoy.ts'

type Lista = 'TURNOS' | 'EXCEPCIONES'

/** El conteo aparece cuando la lista carga: «Turnos (43)». */
function conConteo(nombre: string, lista: readonly unknown[] | undefined): string {
  return lista ? `${nombre} (${lista.length})` : nombre
}

/** Lo que va del día: los turnos entregados o las excepciones (RF-07), una lista a la vez. */
export function RegistrosDeHoy({ turnos }: { readonly turnos: ReturnType<typeof useTurnosDeHoy> }) {
  const idTitulo = useId()
  const nombreLista = useId()
  const excepciones = useExcepcionesDeHoy()
  const [lista, setLista] = useState<Lista>('TURNOS')

  return (
    <section aria-labelledby={idTitulo} className="flex flex-col gap-3">
      <h2 id={idTitulo} className="text-title font-semibold text-ink">
        Registros de hoy
      </h2>
      <SelectorOpciones
        etiqueta="Mostrar"
        name={nombreLista}
        opciones={[
          { valor: 'TURNOS', etiqueta: conConteo('Turnos', turnos.data) },
          { valor: 'EXCEPCIONES', etiqueta: conConteo('Excepciones', excepciones.data) },
        ]}
        value={lista}
        onChange={(evento) => setLista(evento.target.value === 'TURNOS' ? 'TURNOS' : 'EXCEPCIONES')}
      />
      {lista === 'TURNOS' ? (
        <ListaTurnosHoy consulta={turnos} />
      ) : (
        <ListaExcepcionesHoy consulta={excepciones} />
      )}
    </section>
  )
}
