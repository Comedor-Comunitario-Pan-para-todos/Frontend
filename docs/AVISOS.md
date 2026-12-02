# Avisos de vencimiento — SIG-CCPT

Avisos de los lotes que vencen pronto o que ya vencieron (RF-09, CU-07 y HU-10). Cómo los
usa el frontend y qué espera del módulo `alertas-caducidad` del backend
([Backend#106](https://github.com/Comedor-Comunitario-Pan-para-todos/Backend/pull/106)).

---

## 1. Qué es

El servidor revisa los lotes del inventario y deja un aviso cuando uno **vence en 7 días o
menos** o cuando **ya venció**. Al lote vencido además lo pasa a `BLOQUEADO`, sin
descartarlo: la decisión de usarlo o descartarlo sigue siendo de una persona (HU-10.2).

* **Campana en la cabecera**, con el número de lotes por revisar: rojo si alguno venció,
  ámbar si solo hay por vencer. En el teléfono va a la derecha; en el portátil, encima de
  «Salir», y dice «Avisos».
* **Hoja «Avisos de vencimiento»** con dos grupos:
  * **Vencidos y bloqueados:** los que el servidor bloqueó o cuya fecha ya pasó.
  * **Por vencer:** el resto, primero el que vence antes (FEFO).
* **Cada lote** muestra el insumo, el código y la misma etiqueta del inventario
  («Vence mañana», «Bloqueado: venció hace 2 días»), con dos acciones:
  * **Marcar como leído:** deja de salir en la campana.
  * **Ver en inventario:** cierra la hoja y abre `/inventario?buscar=<insumo>`, sin filtros.
* **Solo la Coordinadora** (permiso `inventario.verAvisos`): el backend no deja consultar a
  nadie más (ver 6).
* **Fuera de alcance:** cambiar los días de aviso (no hay dónde guardarlos), ver los avisos
  ya leídos y «descartar» un aviso, que solo pedía la issue. Descartar el alimento es de
  RF-05: ver `DESCARTES.md`.

---

## 2. Reglas de la hoja

| Regla | Por qué |
| :--- | :--- |
| Un lote sale **una sola vez**, aunque tenga los dos avisos («por vencer» y «bloqueado»). Al marcarlo se marcan los dos. | El servidor crea un aviso por lote y tipo, y el de «por vencer» no se borra cuando llega el de bloqueo. |
| Los días se cuentan con la fecha de hoy en Bogotá, no con `diasRestantes`. | El servidor escribe `diasRestantes` y `mensaje` al crear el aviso y no los actualiza. |
| Un aviso «por vencer» cuya fecha ya pasó va a «Vencidos y bloqueados». | El servidor revisa cada 12 horas: puede no haberlo bloqueado todavía. |
| La campana cuenta lotes, no avisos. | Por la primera regla. |
| Se vuelven a pedir cada 5 minutos y al regresar a la pestaña. | RNF-14: actualización periódica en el cliente. |

---

## 3. `GET /notificaciones`

El frontend pide `leida=false&page=N&limit=100` y junta todas las páginas.

```json
{
  "data": [
    {
      "id": "8a1f0c2e-5b7d-4e3a-9c6f-2d4b8e0a1c3f",
      "loteId": "5b0e3c1a-8f2d-4e6a-9b7c-1d2e3f4a5b6c",
      "codigoLote": "LOT-2026-POLL-0001",
      "nombreInsumo": "Pollo en presas",
      "tipo": "PROXIMO_A_VENCER",
      "mensaje": "Alerta preventiva: el lote LOT-2026-POLL-0001 (Pollo en presas) vence en 3 día(s). …",
      "fechaVencimiento": "2026-12-02T00:00:00.000Z",
      "diasRestantes": 3,
      "rolDestino": "COORDINADORA",
      "leida": false,
      "leidaPorId": null,
      "leidaEn": null,
      "createdAt": "2026-11-29T15:00:00.000Z",
      "updatedAt": "2026-11-29T15:00:00.000Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 100,
  "totalPages": 1
}
```

| Campo | Regla |
| :--- | :--- |
| `tipo` | `PROXIMO_A_VENCER` o `LOTE_BLOQUEADO`. Con otro, la respuesta no se puede leer. |
| `fechaVencimiento` | Se toman los 10 primeros caracteres (`AAAA-MM-DD`). |
| `mensaje`, `diasRestantes` | No se leen (ver 2). |

Si no carga, la hoja dice «No se pudieron cargar los avisos» con «Reintentar», y la campana
se queda sin número.

---

## 4. `PATCH /notificaciones/:id/leida`

Sin cuerpo. Se envía uno por cada aviso del lote, al mismo tiempo.

| Estado | Qué hace el frontend |
| :--- | :--- |
| 200 | Saca el lote de la lista sin esperar a la siguiente consulta y dice «Leche entera quedó marcado como leído.». |
| 404 | El aviso ya no existe: se toma como marcado. |
| 403, 5xx o sin conexión | Alerta «No se pudo marcar como leído» **dentro de la tarjeta del lote**; el botón sigue ahí para intentarlo otra vez. |

---

## 5. Cómo lo usa el frontend

| Pieza | Dónde |
| :--- | :--- |
| Aviso, unión por lote y separación en grupos | `src/modules/avisos/domain/` |
| Casos de uso (`consultarAvisosPendientes`, `marcarLoteLeido`) | `src/modules/avisos/application/` |
| Peticiones y lectura de respuestas | `src/modules/avisos/infrastructure/http/` |
| Campana de la cabecera | `src/modules/avisos/ui/campana/` |
| Hoja, grupos y tarjeta de cada lote | `src/modules/avisos/ui/hoja/` |
| Consulta periódica y marcado | `src/modules/avisos/ui/pendientes/` |
| Etiqueta de vencimiento y días para vencer | `src/modules/inventario/index.ts` |

---

## 6. Pendiente del backend

| Pedido | Por qué |
| :--- | :--- |
| Dejar consultar y marcar al Voluntario. | HU-10 nombra al cocinero, CU-07 al voluntario de cocina y RNF-07 a los roles de cocina y bodega; hoy el `@Roles` solo tiene `COORDINADORA` y les responde 403. |
| Días de aviso configurables, por categoría. | HU-10.1 habla de «días de alerta parametrizados» y el MER los pone en `CategoriaInsumo`; hoy son 7 fijos. El semáforo del inventario usa 3 y 15 (ver `INVENTARIO.md`). |
| Comparar fechas con el día de Bogotá. | `estaVencido` compara la fecha (medianoche UTC) con la hora actual: bloquea el lote desde las 7 p. m. de la víspera, y desde esa hora `diasRestantes` sale un día corto. |
| Revisar también al registrar un lote. | Con un ciclo cada 12 horas, un lote que llega vencido o por vencer puede tardar medio día en avisar. |
| Actualizar o no guardar `diasRestantes` y `mensaje`. | Quedan como estaban el día en que se creó el aviso. |
| Cerrar los avisos de un lote agotado o descartado. | Hoy siguen sin leer hasta que alguien los marque. |

---

## 7. Mocks

`src/mocks/avisos.ts` usa el contrato de este documento. Vive en memoria: al recargar
vuelve al inicio.

* Revisa los lotes de `src/mocks/inventario.ts` **en cada consulta** (el backend, cada 12
  horas), con 7 días de aviso y un aviso por lote y tipo, aunque ya esté leído. Así, un lote
  recién registrado que vence pronto aparece de una vez.
* Al empezar: la leche, vencida hace 2 días, tiene sus dos avisos; el pollo, el tomate y el
  pan están por vencer.
* Marcar **Pan tajado** falla una vez con 500, para probar el error.
* Responde 404 si el aviso no existe. Solo la Coordinadora consulta y marca; los demás
  reciben 403.
