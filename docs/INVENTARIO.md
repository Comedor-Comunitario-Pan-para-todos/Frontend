# Inventario — SIG-CCPT

Los insumos que entran a bodega, por lotes con fecha de recepción y de vencimiento
(RF-08). Cómo lo usa el frontend y qué espera del módulo `inventario` del backend
([Backend#99](https://github.com/Comedor-Comunitario-Pan-para-todos/Backend/pull/99)).

---

## 1. Qué es

Cada entrada a bodega es un **lote**: un insumo, una cantidad, una unidad y dos fechas
obligatorias. La lista se ordena **FEFO** (primero en vencer, primero en salir) y cada
lote muestra cuánto le falta para vencer.

* **Ver y registrar:** Coordinadora y Voluntario (permisos `inventario.ver` e
  `inventario.registrar`). El backend también deja consultar al Presidente de la JAC,
  pero el frontend no le muestra la pantalla.
* **Fuera de alcance:** descontar lo que se consume (`PATCH /inventario/lotes/:id/consumo`)
  es de RF-17.
* **Los avisos** de lotes vencidos o por vencer son de RF-09: ver `AVISOS.md`. Desde ahí,
  «Ver en inventario» abre `/inventario?buscar=<insumo>`: la lista empieza buscando ese
  insumo y sin filtros.
* **Descartar** alimentos de un lote y ver el historial es de RF-05: ver `DESCARTES.md`.
* **Reportar una falla** de nevera o congelador es de RF-10: ver `CADENA_FRIO.md`.
* La issue nombraba `/insumos`; el frontend sigue el contrato de Backend#99, `/inventario/lotes`.

---

## 2. Indicador de vencimiento

Se calcula en el frontend con la fecha de vencimiento y la fecha de hoy en Bogotá, no con
el `estado` del servidor (ver 6).

| Días para vencer | Nivel | Se ve |
| :--- | :--- | :--- |
| Menos de 0 | Vencido | `danger` · «Venció hace N días» o «Venció ayer» |
| 0 a 3 | Crítico | `danger` · «Vence hoy», «Vence mañana», «Vence en N días» |
| 4 a 15 | Próximo | `warning` · «Vence en N días» |
| Más de 15 | Seguro | `success` · «Vence en N días» |

Un lote `AGOTADO` o `DESCARTADO` dice solo «Agotado» o «Descartado», en gris. Un lote
`BLOQUEADO` (el servidor lo bloqueó por vencido, RF-09) dice «Bloqueado: venció hace N días»,
siempre en rojo y con candado. Todos los niveles llevan ícono y texto, nunca solo color.

Los umbrales viven en `src/modules/inventario/domain/vencimiento.ts` (`DIAS_CRITICOS`,
`DIAS_DE_ALERTA`). No se pueden cambiar desde la aplicación: el backend no tiene dónde
guardarlos, y sus avisos usan otro número, 7 días (ver `AVISOS.md`).

---

## 3. `GET /inventario/lotes`

| Parámetro | Lo envía el frontend |
| :--- | :--- |
| `page`, `limit` | Siempre; 10 lotes por página. |
| `nombreInsumo` | Si hay búsqueda, sin espacios sobrantes y 300 ms después de dejar de escribir. |
| `estado` | Si se filtra: `DISPONIBLE`, `AGOTADO`, `BLOQUEADO` o `DESCARTADO`. |
| `proximoAVencerDias` | `15` con «Vencen en 15 días». No incluye los ya vencidos. |

```json
{
  "data": [
    {
      "id": "5b0e3c1a-8f2d-4e6a-9b7c-1d2e3f4a5b6c",
      "codigoLote": "LOT-2026-ARRO-0001",
      "nombreInsumo": "Arroz Diana",
      "categoria": "Granos y cereales",
      "cantidadInicial": "50.000",
      "cantidadActual": "50.000",
      "unidadMedida": "KG",
      "fechaRecepcion": "2026-11-28T00:00:00.000Z",
      "fechaVencimiento": "2027-05-30T00:00:00.000Z",
      "estado": "DISPONIBLE",
      "nombreDonante": "Tienda del barrio",
      "observaciones": null
    }
  ],
  "total": 11,
  "page": 1,
  "limit": 10,
  "totalPages": 2
}
```

| Campo | Regla |
| :--- | :--- |
| Cantidades | Número o texto (las columnas `decimal` llegan como texto). |
| Fechas | Se toman los 10 primeros caracteres (`AAAA-MM-DD`) y se ignora la hora. |
| `nombreDonante`, `observaciones` | Opcionales; si faltan, `null`. |
| `unidadMedida` | `KG`, `G`, `L`, `ML` o `UNIDAD`. Otra cosa es respuesta inválida. |
| `estado` | `DISPONIBLE`, `AGOTADO`, `VENCIDO`, `BLOQUEADO` o `DESCARTADO`. Otra cosa es respuesta inválida. |

El orden lo da el servidor; el frontend no reordena.

---

## 4. `POST /inventario/lotes`

```json
{
  "nombreInsumo": "Fríjol cargamanto",
  "categoria": "Granos y cereales",
  "cantidadInicial": 25.5,
  "unidadMedida": "KG",
  "fechaRecepcion": "2026-11-29",
  "fechaVencimiento": "2026-12-03",
  "codigoLote": "LOT-PRUEBA-01"
}
```

`codigoLote`, `nombreDonante` y `observaciones` se omiten si están vacíos; sin código,
el servidor genera uno. Responde **201** con el lote, con la misma forma que en `data`.

Antes de enviar, el formulario valida:

| Campo | Regla |
| :--- | :--- |
| Insumo | Al menos 2 letras, hasta 150. |
| Categoría | Una de la lista fija: Granos y cereales, Enlatados, Lácteos, Cárnicos, Frutas y verduras, Aseo, Otros. |
| Cantidad | Mayor que cero, hasta 3 decimales, con coma o punto (`12,5` = `12.5`). |
| Fecha de recepción | Empieza en hoy; no puede ser futura. |
| Fecha de vencimiento | Posterior a la recepción. Un lote ya vencido sí se puede registrar. |
| Código, donante | Hasta 60 y 150 caracteres. |
| Observaciones | Hasta 500 caracteres. |

| Estado | Cuándo | Qué hace el frontend |
| :--- | :--- | :--- |
| 409 | El código ya existe. | Error debajo del campo del código, con el foco ahí. |
| 400, 403, 5xx o sin conexión | — | Alerta en el formulario; lo escrito se conserva. |

Al guardar se muestra la Constancia con el insumo, la cantidad, el código y el
vencimiento, se cierra la hoja y se recarga la lista.

---

## 5. Cómo lo usa el frontend

| Pieza | Dónde |
| :--- | :--- |
| Lista, búsqueda, filtros y paginación, en `/inventario` | `src/modules/inventario/ui/lista/` |
| Indicador de vencimiento y textos del lote | `src/modules/inventario/ui/lote/` |
| Formulario de registro | `src/modules/inventario/ui/registro/` |
| Niveles de vencimiento y validación de fechas | `src/modules/inventario/domain/` |
| Casos de uso | `src/modules/inventario/application/` |
| Peticiones y lectura de respuestas | `src/modules/inventario/infrastructure/http/` |

Estados de la lista: cargando, no se pudo cargar (con «Reintentar»), bodega vacía,
búsqueda sin resultados y filtros sin resultados (con «Quitar filtros»).

---

## 6. Diferencias con el backend

Por reportar en Backend#99.

| Diferencia | Mientras no se arregle |
| :--- | :--- |
| Desde Backend#106 el lote vencido pasa a `BLOQUEADO` (cada 12 horas) y `VENCIDO` ya no se usa. | El filtro ofrece «Bloqueados» y no «Vencidos», que saldría vacío. Mientras el servidor no lo revise, un lote vencido sigue `DISPONIBLE`, pero el indicador usa la fecha y dice bien que venció. |
| `proximoAVencerDias` compara con la hora actual. | Un lote que vence hoy puede no salir en «Vencen en 15 días». |
| No rechaza una fecha de recepción futura. | La valida el formulario. |

---

## 7. Mocks

`src/mocks/inventario.ts` usa el contrato de este documento. Vive en memoria: al recargar
vuelve al inicio.

* Empieza con 11 lotes, con fechas contadas desde hoy para que haya uno en cada nivel:
  leche vencida hace 2 días (`BLOQUEADO`, como lo deja el backend), pollo que vence mañana,
  avena agotada y jabón que vence en 500 días.
* Filtra, ordena FEFO y pagina como el backend. Valida el cuerpo y responde 400 con el
  formato de NestJS.
* Responde 409 si el código ya existe y genera códigos como `LOT-2026-FRIJ-0001`.
* El Presidente de la JAC puede consultar, pero no registrar (403), como en el backend.
