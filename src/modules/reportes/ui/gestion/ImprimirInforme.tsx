import { Printer } from 'lucide-react'
import { useState } from 'react'
import { Boton } from '@/shared/ui/Boton.tsx'
import { HojaInferior } from '@/shared/ui/HojaInferior.tsx'

export function ImprimirInforme({ mes }: { readonly mes: string }) {
  const [abierta, setAbierta] = useState(false)

  function imprimir() {
    setAbierta(false)
    // Espera a que la hoja se cierre para que no salga en la impresión.
    requestAnimationFrame(() => window.print())
  }

  return (
    <>
      <Boton variante="secundario" onClick={() => setAbierta(true)}>
        <Printer aria-hidden="true" className="size-5 shrink-0" />
        Imprimir informe
      </Boton>
      <HojaInferior abierta={abierta} titulo="Antes de imprimir" alCerrar={() => setAbierta(false)}>
        <p className="text-body text-ink-secondary">
          El informe de {mes} es de uso confidencial de la Junta de Acción Comunal. Solo trae cifras
          del comedor: no tiene nombres, documentos ni fotos de las personas atendidas (Ley 1581).
        </p>
        <p className="text-body text-ink-secondary">
          Entregue la copia solo a quien la necesite y no la deje a la vista.
        </p>
        <div className="flex flex-col gap-3">
          <Boton onClick={imprimir}>
            <Printer aria-hidden="true" className="size-5 shrink-0" />
            Imprimir
          </Boton>
          <Boton variante="secundario" onClick={() => setAbierta(false)}>
            Cancelar
          </Boton>
        </div>
      </HojaInferior>
    </>
  )
}
