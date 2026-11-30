const CIFRAS_MINIMAS = 3

/** El número como se dice en la reja: «#043». Con tres cifras para que se lea igual de lejos. */
export function formatearNumeroTurno(numero: number): string {
  return `#${String(numero).padStart(CIFRAS_MINIMAS, '0')}`
}
