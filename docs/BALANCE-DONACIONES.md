# Balance de donaciones — SIG-CCPT

Lo recibido, lo usado en cocina y lo descartado, mes a mes (RF-17, HU-21, Frontend#17).
Cómo lo usa el frontend y qué responde el backend, que lo tiene en el
[PR Backend#110](https://github.com/Comedor-Comunitario-Pan-para-todos/Backend/pull/110)
(issue Backend#60), todavía sin fusionar.

---

## 1. Qué es

* **La Coordinadora y el Presidente de la JAC** entran desde la tarjeta «Balance de
  donaciones» en Reportes (`/reportes/balance`). Ven el balance de todo el comedor.
* **El Donante** lo ve directamente en Reportes (`/reportes`), porque es su único reporte, con
  el título «Balance de sus donaciones». Solo ve lo que entregó él.
* **El Voluntario** no lo ve: «Esta sección no está habilitada para su perfil».
* El permiso es `reportes.verBalance`. Lo que se muestra lo decide el `alcance` que responde
  el servidor, no el rol del frontend.
* **Se elige el mes** entre los últimos 12, con el mismo selector del informe de gestión
  («Mes del balance»). Al cambiarlo, las cifras anteriores quedan atenuadas mientras llegan
  las nuevas.
* **Solo cifras (Ley 1581, RNF-10).** No muestra a quién se entregó cada alimento ni la marca
  de quien donó lo descartado. La pantalla lo dice en un aviso fijo.
* **Sin gráficos ni exportación.** Ninguna documentación pide exportar este reporte, y los
  gráficos, el desglose por categoría y el filtro semanal o anual solo los pedía la issue.

### Qué muestra

| Bloque | Comedor (Coordinadora y JAC) | Donante |
| :--- | :--- | :--- |
| Cifras | Donaciones recibidas, kilos recibidos, usos en cocina y descartes registrados. | Donaciones entregadas y kilos entregados. |
| Tabla «Por unidad de medida» | Unidad, Recibido, Usado y Descartado. | Unidad y Recibido. |
| Nota bajo la tabla | Lo usado y lo descartado cuenta todo el inventario del mes, no solo lo donado. | Lo usado y lo descartado todavía no se separa por donante. |

* La tabla solo lleva las unidades con movimiento, en el orden del inventario (kilos, gramos,
  litros, mililitros, unidades).
* Si el mes no tuvo movimiento, en lugar de ceros aparece «Sin movimientos en {mes}» (o «No
  entregó donaciones en {mes}» para el Donante).
* Estados: cargando, no se pudo cargar (con «Reintentar»), sin movimientos y con datos.

---

## 2. `GET /reportes/trazabilidad`

`?periodo=2026-11`

* `periodo` es `AAAA-MM`. El frontend no consulta meses inválidos ni posteriores al actual
  (`PeriodoInvalido`).
* Roles: `COORDINADORA` y `PRESIDENTE_JAC` reciben `alcance: "GLOBAL"`; `DONANTE` recibe
  `alcance: "PROPIO_DONANTE"`. Los demás, 403.

```json
{
  "periodo": "2026-11",
  "alcance": "GLOBAL",
  "totalDonacionesRecibidas": 14,
  "pesoTotalRecibidoKg": 865.5,
  "totalMovimientosUso": 46,
  "totalDescartesRegistrados": 7,
  "resumenPorUnidad": [
    { "unidadMedida": "KG", "recibido": 840.5, "usado": 612, "descartado": 18.5 }
  ]
}
```

| Campo | De dónde sale en el backend |
| :--- | :--- |
| `totalDonacionesRecibidas`, `pesoTotalRecibidoKg` | Donaciones con `fechaRecepcion` en el mes (hora de Colombia). |
| `recibido` | Ítems de esas donaciones, por unidad. |
| `usado`, `totalMovimientosUso` | Consumos registrados con `PATCH /inventario/lotes/:id/consumo`, de cualquier lote. |
| `descartado`, `totalDescartesRegistrados` | Descartes del mes. |

El frontend valida la respuesta con zod (`respuestasBalanceDonaciones.ts`): conteos enteros no
negativos y cantidades como número o texto numérico. Una fila con una unidad que el frontend no
conoce se deja por fuera en vez de romper la pantalla.

---

## 3. Lo que el backend todavía no da

Se maneja tal como lo responde el backend; no se le pidieron cambios.

| Qué | Efecto en la pantalla |
| :--- | :--- |
| Al Donante le llegan `usado` y `descartado` siempre en 0. | El Donante solo ve lo recibido, con una nota que lo explica. HU-21 y CU-15 piden también lo usado y lo descartado de sus aportes. |
| Lo usado sale de los consumos, y el frontend no tiene pantalla para registrarlos. | Con el backend real, «Usado» y «Usos en cocina» quedan en 0 hasta que exista esa pantalla. |
| Lo recibido sale de las donaciones de RF-11, que aún no tienen pantallas. | Los lotes cargados directo en el inventario no cuentan como recibido. |
| Agrupa por unidad, no por categoría. | La tabla va por unidad. |
| Solo mensual. | El selector solo tiene meses. |

---

## 4. Cómo lo usa el frontend

| Pieza | Dónde |
| :--- | :--- |
| Balance, filas a mostrar y «sin movimientos» | `src/modules/reportes/domain/BalanceDonaciones.ts`, `balanceDelMes.ts` |
| Caso de uso `consultarBalanceDonaciones` | `src/modules/reportes/application/` |
| Petición y lectura de la respuesta | `src/modules/reportes/infrastructure/http/` |
| Página, cifras y tabla | `src/modules/reportes/ui/balance/` |
| Tarjeta de acceso en Reportes | `src/modules/reportes/ui/acceso/BalanceDonacionesCard.tsx` |
| Reportes del Donante | `src/app/paginas/PaginaReportesSegunRol.tsx` |

Diseño en Figma: página COORDINADORA, sección «RF-17 · Balance de donaciones».

---

## 5. Mocks

`src/mocks/balanceDonaciones.ts` responde como el backend.

* Lo recibido y lo usado se inventan con una regla fija por mes, del mes actual a seis meses
  atrás; los meses anteriores salen vacíos.
* Lo descartado sale del mock de descartes del mismo mes, así que un descarte nuevo se ve
  enseguida.
* El Donante solo tiene donaciones de uno a cinco meses atrás: el mes actual le sale vacío.
* El mes de hace dos meses responde 500 las tres primeras veces. La app reintenta sola dos
  veces, así que se ve «No se pudo cargar el balance» y «Reintentar» ya lo trae.
* 400 si el periodo no es `AAAA-MM`; 403 para el Voluntario.
