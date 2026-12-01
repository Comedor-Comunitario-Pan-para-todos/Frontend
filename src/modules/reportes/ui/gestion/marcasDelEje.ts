const PASOS = [1, 2, 5]
const MAXIMO_DE_MARCAS = 4

function pasoRedondo(maximo: number): number {
  for (let potencia = 1; ; potencia *= 10) {
    const paso = PASOS.map((base) => base * potencia).find(
      (candidato) => Math.ceil(maximo / candidato) <= MAXIMO_DE_MARCAS,
    )
    if (paso) return paso
  }
}

export function marcasDelEje(maximo: number): number[] {
  if (maximo <= 0) return [0]
  const paso = pasoRedondo(maximo)
  const marcas = Math.ceil(maximo / paso)
  return Array.from({ length: marcas + 1 }, (_, indice) => indice * paso)
}
