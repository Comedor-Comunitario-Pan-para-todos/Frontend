import { describe, expect, it, vi } from 'vitest'
import { crearConsultarDetalle } from '@/modules/convocatorias/application/consultarDetalle.ts'
import {
  CONVOCATORIA_SABADO,
  DISPONIBILIDAD_CARLOS,
  DISPONIBILIDAD_ELENA,
  DISPONIBILIDAD_MARTA,
} from '../datosDePrueba.ts'
import { repositorioDePrueba } from './repositorioDePrueba.ts'

describe('consultarDetalle', () => {
  it('separa a quienes confirmaron de quienes cancelaron', async () => {
    const repositorio = repositorioDePrueba({
      consultar: vi.fn().mockResolvedValue(CONVOCATORIA_SABADO),
      consultarRespuestas: vi
        .fn()
        .mockResolvedValue([DISPONIBILIDAD_ELENA, DISPONIBILIDAD_MARTA, DISPONIBILIDAD_CARLOS]),
    })

    await expect(crearConsultarDetalle({ repositorio })(CONVOCATORIA_SABADO.id)).resolves.toEqual({
      convocatoria: CONVOCATORIA_SABADO,
      confirmadas: [DISPONIBILIDAD_CARLOS, DISPONIBILIDAD_MARTA],
      canceladas: [DISPONIBILIDAD_ELENA],
    })
    expect(repositorio.consultarRespuestas).toHaveBeenCalledWith(CONVOCATORIA_SABADO.id)
  })
})
