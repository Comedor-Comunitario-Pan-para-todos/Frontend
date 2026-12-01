# Descartes de alimentos — SIG-CCPT

Contrato del frontend para dar de baja alimentos de un lote y consultar lo descartado
(RF-05). El backend todavía no tiene el módulo `descartes`
([Backend#36](https://github.com/Comedor-Comunitario-Pan-para-todos/Backend/issues/36)):
este documento es la propuesta del frontend para acordarlo.

---

## 1. Qué es

Cuando un alimento ya no sirve, se descuenta del lote en que está y queda anotado por qué,
quién lo revisó y quién lo autorizó.

* **Se descarta desde el lote**, en el menú de acciones de cada fila del inventario
  («Descartar»). Un lote sin existencia no lo ofrece.
* **Cantidad, motivo y Coordinadora obligatorios** (RF-05, RNF-07). La Coordinadora se
  elige de una lista cerrada con las que tienen la cuenta activa.
* **«Evaluado por» es opcional y de texto libre:** es el criterio de quien revisó el
  alimento, por ejemplo el cocinero, que no tiene cuenta en el sistema.
* **Lo puede registrar** el Voluntario o la Coordinadora (permiso `inventario.descartar`).
  Si registra la Coordinadora, aparece ya elegida como quien autoriza y lo puede cambiar.
* **El historial** está en `/inventario/descartes`, con el enlace «Ver descartes» en la
  pantalla del inventario. Muestra quién autorizó y quién registró cada descarte (RNF-09).

### Motivos

Los del MER. La pantalla los muestra con palabras de cocina:

| Valor | Se ve |
| :--- | :--- |
| `VENCIMIENTO_FECHA` | Se venció |
| `DESCOMPOSICION_FISICA` | Está dañado o descompuesto |
| `FALLO_CADENA_FRIO` | Falló la nevera o el congelador |
| `CONTAMINACION_CRUZADA` | Se contaminó con otro alimento |
| `ROTURA_EMPAQUE` | Empaque roto o abierto |

---

## 2. `GET /descartes`

`?page=1&limit=10&motivo=VENCIMIENTO_FECHA&desde=2026-11-01&hasta=2026-11-30`

| Parámetro | Lo envía el frontend |
| :--- | :--- |
| `page`, `limit` | Siempre; 10 descartes por página. |
| `motivo` | Si se filtra; uno de los valores de la tabla de motivos. |
| `desde`, `hasta` | Si se filtra, como `AAAA-MM-DD`. Cubren los días completos en hora de Colombia. Si vienen al revés, el frontend los ordena antes de enviar. |

```json
{
  "data": [
    {
      "id": "c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f",
      "lote": {
        "id": "5b0e3c1a-8f2d-4e6a-9b7c-1d2e3f4a5b6c",
        "codigoLote": "LOT-2026-POLL-0001",
        "nombreInsumo": "Pollo en presas",
        "unidadMedida": "KG"
      },
      "cantidad": "4.25",
      "motivo": "FALLO_CADENA_FRIO",
      "evaluadoPor": "Don Jairo, cocinero",
      "autorizadoPorUsuario": {
        "id": "e5f6a7b8-c9d0-1e2f-3a4b-5c6d7e8f9a0b",
        "nombreCompleto": "Lucía Rivera"
      },
      "registradoPorUsuario": {
        "id": "f6a7b8c9-d0e1-2f3a-4b5c-6d7e8f9a0b1c",
        "nombreCompleto": "Marta Gómez"
      },
      "fechaHora": "2026-11-30T15:20:00.000Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 10,
  "totalPages": 1
}
```

| Campo | Regla |
| :--- | :--- |
| `cantidad` | Número o texto (las columnas `decimal` llegan como texto). |
| `motivo` | Uno de los cinco valores. Con otro la lista no se puede leer. |
| `unidadMedida` | `KG`, `G`, `L`, `ML` o `UNIDAD`, como en el inventario. |
| `evaluadoPor` | Opcional; si falta o es `null`, no se muestra. |
| Usuarios | Solo el `id` y el nombre. |
| `fechaHora` | Fecha y hora ISO 8601 con zona. |

El orden lo da el servidor: primero el más reciente.

---

## 3. `POST /descartes`

```json
{
  "loteId": "5b0e3c1a-8f2d-4e6a-9b7c-1d2e3f4a5b6c",
  "cantidad": 4.25,
  "motivo": "FALLO_CADENA_FRIO",
  "evaluadoPor": "Don Jairo, cocinero",
  "autorizadoPorUsuarioId": "e5f6a7b8-c9d0-1e2f-3a4b-5c6d7e8f9a0b"
}
```

`evaluadoPor` se omite si está vacío. Quien registra lo saca el servidor del token.
Responde **201** con el descarte, con la misma forma que en `data`, y descuenta la
cantidad del lote; si el lote queda en cero, pasa a `DESCARTADO`.

Antes de enviar, el formulario valida:

| Campo | Regla |
| :--- | :--- |
| Cantidad | Mayor que cero, hasta 2 decimales, con coma o punto (`4,25` = `4.25`). No puede superar lo que queda en el lote (RNF-16). |
| Motivo | Uno de la lista. |
| Evaluado por | Hasta 100 caracteres, sin espacios sobrantes. |
| Coordinadora que autorizó | Una de la lista de Coordinadoras activas. |

Si falta un dato o no cumple, no se llama al servidor.

| Estado | Cuándo | Qué hace el frontend |
| :--- | :--- | :--- |
| **409** | La cantidad supera lo que queda: otra persona descontó antes. | Error debajo de la cantidad, con el foco ahí, y recarga el inventario. |
| 400, 403, 404, 5xx o sin conexión | — | Alerta en la hoja; lo escrito se conserva. |

Al guardar se muestra la Constancia con el insumo, la cantidad, el motivo y quién
autorizó, se cierra la hoja y se recargan el inventario y el historial.

---

## 4. Coordinadoras que autorizan

Se usa la misma lista que en las excepciones de entrega,
`GET /excepciones-entrega/autorizadores` (ver `EXCEPCIONES.md`, sección 3). Sin esta
lista no se puede guardar: la hoja lo explica y ofrece «Reintentar».

---

## 5. Pendiente del backend

Por acordar en Backend#36:

| Pedido | Por qué |
| :--- | :--- |
| `GET` y `POST /descartes` con el contrato de las secciones 2 y 3. | Hoy no existen: con el backend real, el historial no carga y no se puede descartar. |
| Descontar del lote en la misma transacción y responder 409 si no alcanza. | Dos personas pueden descartar del mismo lote a la vez (RNF-16). |
| Que el autorizador sea una Coordinadora activa; si no, 400. | RF-05: «autorizado por» no puede ser ambiguo. |
| Registrar y consultar: Coordinadora y Voluntario. El Presidente de la JAC solo consulta. | Igual que el inventario. |
| Que `desde` y `hasta` cubran los días completos en hora de Colombia. | Si no, un descarte de la noche queda fuera del día en que se hizo. |
| Una consulta de autorizadores que no dependa de las excepciones. | Hoy se reusa `/excepciones-entrega/autorizadores` (Backend#40). |

---

## 6. Cómo lo usa el frontend

| Pieza | Dónde |
| :--- | :--- |
| Motivos y reglas: cantidad, existencia, «Evaluado por» | `src/modules/descartes/domain/` |
| Casos de uso | `src/modules/descartes/application/` |
| Peticiones y lectura de respuestas | `src/modules/descartes/infrastructure/http/` |
| Hoja y formulario de descarte | `src/modules/descartes/ui/registro/` |
| Historial, filtros y paginación, en `/inventario/descartes` | `src/modules/descartes/ui/historial/` |
| Nombres de los motivos | `src/modules/descartes/ui/descarte/textosDeDescarte.ts` |
| Selector de Coordinadora, compartido con las excepciones | `src/shared/ui/CampoAutorizador.tsx` |

Estados del historial: cargando, no se pudo cargar (con «Reintentar»), sin descartes y
filtros sin resultados (con «Quitar filtros»). Cambiar un filtro vuelve a la página 1.

---

## 7. Mocks

`src/mocks/descartes.ts` usa el contrato de este documento. Vive en memoria: al recargar
vuelve al inicio.

* Empieza con 3 descartes de hace 1, 3 y 12 días (leche, tomate y atún), para probar los
  filtros. No le restan existencia a los lotes.
* Filtra por motivo y por fechas, ordena del más reciente al más antiguo y pagina como el
  backend. Valida el cuerpo y responde 400 con el formato de NestJS.
* Descuenta del lote en `src/mocks/inventario.ts` y responde 409 si la cantidad supera lo
  que queda.
* El Presidente de la JAC puede consultar, pero no registrar (403). Para el Donante, 403.
