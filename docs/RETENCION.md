# Retención de datos — SIG-CCPT

Cuánto tiempo se guardan los datos personales de quienes dejan de venir al comedor
(RF-22, HU-23 del SRS, CU-14). Cómo lo usa el frontend y qué espera del módulo
`retencion` del backend (Backend#70).

---

## 1. Qué es

La Coordinadora define dos plazos, que se cuentan desde la última actividad de la
persona (una visita, un cambio en sus datos o una autorización):

| Plazo | Datos que cubre |
| :--- | :--- |
| **Básicos** | Nombre, fecha de nacimiento y barrio. |
| **Sensibles** | Documento, teléfono y Sisbén. |

* **No borra datos.** Cada día el servidor cuenta las personas cuyos datos
  cumplieron el plazo y las deja «en verificación», el paso previo a la eliminación
  que pide la HU-23. La eliminación todavía no existe en el backend, así que la
  pantalla nunca dice que algo se borró.
* **Solo la Coordinadora** (permiso `retencion.gestionar`). Los demás roles ven «sin
  acceso» y el servidor les responde 403.
* **Sin contraseña.** La HU-23, el CU-14 y los RNF no la piden: basta con la sesión
  de la Coordinadora (RNF-07). Se confirma comparando los plazos de antes y de ahora.

---

## 2. Reglas

| Regla | Detalle |
| :--- | :--- |
| Valores | Número entero, mayor que cero y hasta 36 500 días (100 años). Los demás se rechazan sin llamar al servidor: la política anterior queda intacta. |
| Unidades | Se escribe en días, meses (30 días) o años (365 días). Se envía siempre en días. |
| Lectura | Se muestra la unidad más grande que dé un número exacto: 730 → «2 años», 540 → «18 meses», 45 → «45 días». |
| Sensibles más largos que básicos | Se avisa, pero se deja guardar. |
| Sin cambios | Se avisa y no se abre la confirmación. |
| Revisión anterior al último cambio | Se ocultan sus conteos: se hicieron con otros plazos. |

12 meses (360 días) y 1 año (365 días) son plazos distintos.

---

## 3. `GET /retencion`

```json
{
  "politica": {
    "diasBasicos": 730,
    "diasSensibles": 365,
    "actualizadaPorId": "0b7d5c1e-3f2a-4c8d-9e6f-1a2b3c4d5e6f",
    "actualizadaPorNombre": "Lucía Rivera",
    "actualizadaEn": "2026-11-14T14:20:00.000Z"
  },
  "historial": [
    {
      "id": "6f1c2a7e-0d4b-4a59-9b4e-2f7d1c3a8b90",
      "evento": "VERIFICACION",
      "operadorId": null,
      "operadorNombre": null,
      "registradoEn": "2026-11-28T07:00:00.000Z",
      "anterior": null,
      "vigente": { "diasBasicos": 730, "diasSensibles": 365 },
      "basicosPendientes": 6,
      "sensiblesPendientes": 11
    },
    {
      "id": "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d",
      "evento": "CAMBIO_POLITICA",
      "operadorId": "0b7d5c1e-3f2a-4c8d-9e6f-1a2b3c4d5e6f",
      "operadorNombre": "Lucía Rivera",
      "registradoEn": "2026-11-14T14:20:00.000Z",
      "anterior": { "diasBasicos": 1095, "diasSensibles": 365 },
      "vigente": { "diasBasicos": 730, "diasSensibles": 365 },
      "basicosPendientes": null,
      "sensiblesPendientes": null
    }
  ]
}
```

| Campo | Regla |
| :--- | :--- |
| `politica` | `null` hasta que se definan los plazos por primera vez. |
| `actualizadaPorNombre`, `operadorNombre` | Opcionales. Si faltan, se muestra «Coordinadora». |
| `evento` | `CAMBIO_POLITICA` o `VERIFICACION`. Cualquier otro se rechaza como respuesta inválida. |
| `anterior` | `null` cuando los plazos se definieron por primera vez. |
| `basicosPendientes`, `sensiblesPendientes` | Enteros en una `VERIFICACION`. |
| Fechas | ISO 8601 con zona (`Z` u `-05:00`). El orden no importa: el frontend pone primero lo último. |

---

## 4. `PUT /retencion`

```json
{ "diasBasicos": 730, "diasSensibles": 365 }
```

Responde **200** con la política guardada, con la misma forma que `politica`.

| Estado | Cuándo | Qué hace el frontend |
| :--- | :--- | :--- |
| 400 | Un plazo no es válido o llega un campo que no conoce. | Alerta en la pantalla, sin «Reintentar»: el formulario ya valida los plazos, así que repetirlo no lo arregla. El mensaje técnico del servidor no se muestra. |
| 403 | El rol no puede. | Constancia de fallo. No cierra la sesión. |
| 5xx o sin conexión | — | Constancia de fallo con «Reintentar» (`DESIGN.md`, 6.1). Lo escrito se conserva. |

«Reintentar» guarda lo que ya se confirmó. Por eso el aviso se retira si se edita el
formulario o se sale de la pantalla.

---

## 5. Ajustes pedidos al backend

Están en [Backend#70](https://github.com/Comedor-Comunitario-Pan-para-todos/Backend/issues/70#issuecomment-7249535048).

| Ajuste | Mientras no esté |
| :--- | :--- |
| Quitar `password` de `PUT /retencion` | **Guardar responde 400** y se ve esa alerta. Consultar sí funciona. |
| Enviar `actualizadaPorNombre` y `operadorNombre` | Se muestra «Coordinadora». |
| Que las revisiones diarias no saquen los cambios del historial (hoy son 100 eventos en total) | En unos tres meses los cambios antiguos dejan de verse. |
| Eliminación o desvinculación de lo que está en verificación (HU-23) | No afecta la pantalla. |

---

## 6. Cómo lo usa el frontend

| Pieza | Dónde |
| :--- | :--- |
| Entrada desde Reportes | `src/modules/retencion/ui/acceso/` |
| Pantalla principal, en `/reportes/retencion` | `src/modules/retencion/ui/principal/` |
| Cambiar o definir los plazos, en `/reportes/retencion/cambiar` | `src/modules/retencion/ui/cambiar/` |
| Conversión y validación de los plazos | `src/modules/retencion/domain/plazo.ts` |
| Orden y filtro del historial, última revisión | `src/modules/retencion/domain/historial.ts` |
| Lectura de las respuestas | `src/modules/retencion/infrastructure/http/respuestasRetencion.ts` |

Estados de la pantalla principal: cargando, no se pudo cargar (con «Reintentar»), sin
plazos definidos, sin revisiones y plazos cambiados después de la última revisión.

---

## 7. Mocks

`src/mocks/retencion.ts` usa el contrato de este documento, con los ajustes ya hechos.
Vive en memoria: al recargar vuelve al inicio.

* Empieza con 2 años para los básicos y 1 año para los sensibles, 2 cambios y 12
  revisiones diarias, con fechas contadas desde hoy.
* Guardar los datos básicos por **30 meses** falla la primera vez con 500, para probar
  «Reintentar». El segundo intento funciona.
* Solo `coordinadora@comedor.test` tiene acceso; los demás roles reciben 403.
