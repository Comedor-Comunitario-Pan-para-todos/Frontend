/** Coordinadora que puede autorizar una excepción o un descarte: solo lo que se muestra al elegirla. */
export interface Autorizador {
  readonly id: string
  readonly nombreCompleto: string
}
