# Cadena de frío — SIG-CCPT

Reporte de fallas de neveras y congeladores (RF-10, CU-08 y HU-11). Cómo lo usa el
frontend y qué espera del módulo `cadena-frio` del backend
([Backend#86](https://github.com/Comedor-Comunitario-Pan-para-todos/Backend/pull/86)).

---

## 1. Qué es

Quien encuentra un equipo de frío fallando lo reporta desde el teléfono: qué temperatura
marca, hace cuánto falla, qué alimentos estaban dentro y qué hizo para protegerlos.

* **Se entra desde el inventario**, con el botón «Reportar falla de frío», que lleva a
  `/inventario/frio`. Ahí se elige el equipo y se abre la hoja con el formulario.
* **Lo puede reportar** el Voluntario o la Coordinadora (permiso
  `inventario.reportarFrio`), como dice CU-08. El Presidente de la JAC y el Donante no ven
  la entrada y, si abren la dirección, ven la página de sin acceso.
* **Los equipos fuera de servicio** se muestran, pero no se pueden elegir.
* **Los insumos afectados son texto libre:** el backend no los relaciona con lotes ni con
  el equipo. El formulario sugiere nombres del inventario para escribir menos.
* **No hay historial de incidentes:** el backend no tiene cómo consultarlos. Después de
  reportar solo queda la Constancia.
* **Fuera de alcance:** marcar en riesgo los lotes que estaban en el equipo, que piden
  CU-08 y HU-11 (ver 6).

---

## 2. `GET /equipos-refrigeracion`

```json
[
  {
    "id": "3b0f6a52-1c4e-4f7a-9d2b-000000000001",
    "nombre": "Nevera de la cocina",
    "tipo": "NEVERA",
    "activo": true
  }
]
```

| Campo | Regla |
| :--- | :--- |
| `tipo` | `NEVERA` o `CONGELADOR`. Con otro la lista no se puede leer. |
| `activo` | Obligatorio. Si es `false`, la tarjeta dice «fuera de servicio» y no se puede tocar. |

El frontend los ordena: primero los activos y, en cada grupo, por nombre.

---

## 3. `POST /incidentes-cadena-frio`

```json
{
  "equipoId": "3b0f6a52-1c4e-4f7a-9d2b-000000000001",
  "temperaturaObservada": 12.5,
  "minutosTranscurridos": 90,
  "insumosAfectados": ["Leche entera", "Queso campesino"],
  "accionCorrectiva": "Se pasó todo a la nevera de bebidas."
}
```

Quien reporta lo saca el servidor del token. Responde **201** con el incidente:

```json
{
  "id": "9c1d2e3f-4a5b-6c7d-8e9f-0a1b2c3d4e5f",
  "equipoId": "3b0f6a52-1c4e-4f7a-9d2b-000000000001",
  "temperaturaObservada": 12.5,
  "minutosTranscurridos": 90,
  "insumosAfectados": ["Leche entera", "Queso campesino"],
  "accionCorrectiva": "Se pasó todo a la nevera de bebidas.",
  "reportadoPorId": "f6a7b8c9-d0e1-2f3a-4b5c-6d7e8f9a0b1c",
  "registradoEn": "2026-12-01T14:30:00.000Z"
}
```

| Campo de la respuesta | Regla |
| :--- | :--- |
| `temperaturaObservada` | Número (la columna es `double`). Como texto, la respuesta no se puede leer. |
| `minutosTranscurridos` | Número entero. |
| `registradoEn` | Fecha y hora ISO 8601 con zona. |

### Lo que valida el formulario

| Campo | Regla |
| :--- | :--- |
| Temperatura que marca | Obligatoria, en °C, de −50 a 60, con un decimal como máximo, con coma o punto (`8,5` = `8.5`). Bajo cero se escribe el signo menos. |
| Hace cuánto está fallando | Horas y minutos por separado; al menos uno escrito (si acaba de pasar, 0 minutos). Horas con hasta 4 cifras; minutos de 0 a 59. Se envían sumados en minutos. |
| Insumos afectados | Opcional, hasta 100, de hasta 255 caracteres. Sin espacios sobrantes ni repetidos (no distingue mayúsculas). Lo que quede escrito sin tocar «Agregar» también se envía. |
| Qué hizo para proteger los alimentos | Obligatoria, hasta 1000 caracteres, sin espacios al inicio ni al final. |

Si falta un dato o no cumple, no se llama al servidor.

| Estado | Cuándo | Qué hace el frontend |
| :--- | :--- | :--- |
| **404** | El equipo no existe o lo desactivaron mientras se llenaba. | Alerta «Este equipo ya no recibe reportes» y recarga la lista de equipos. |
| 400, 403, 5xx o sin conexión | — | Alerta «No se envió el reporte»; lo escrito se conserva. |

Al guardar se muestra la Constancia con el equipo, la temperatura, el tiempo y cuántos
insumos se anotaron, y se cierra la hoja. Por ejemplo: «Nevera de la cocina: 12,5 °C desde
hace 1 h 30 min. 2 insumos afectados.».

---

## 4. Sugerencias de insumos

Mientras se escribe un insumo, el formulario busca en el inventario con el mismo caso de
uso de la lista (`GET /inventario/lotes?nombreInsumo=…`, ver `INVENTARIO.md`):

* Busca desde 2 letras y espera 300 ms sin escribir.
* Muestra hasta 5 nombres, sin repetidos y sin los que ya están anotados.
* Tocar una sugerencia la agrega. Si el inventario no responde, simplemente no hay
  sugerencias: se puede seguir escribiendo a mano.

---

## 5. Cómo lo usa el frontend

| Pieza | Dónde |
| :--- | :--- |
| Equipo, reporte, reglas y errores | `src/modules/cadenaFrio/domain/` |
| Casos de uso (`consultarEquipos`, `reportarIncidente`) | `src/modules/cadenaFrio/application/` |
| Peticiones y lectura de respuestas | `src/modules/cadenaFrio/infrastructure/http/` |
| Página de equipos, en `/inventario/frio` | `src/modules/cadenaFrio/ui/equipos/` |
| Hoja y formulario del reporte | `src/modules/cadenaFrio/ui/reporte/` |
| Nombres de los tipos, temperatura y duración | `src/modules/cadenaFrio/ui/equipo/textosDeEquipo.ts` |

Estados de la página: cargando, no se pudieron cargar los equipos (con «Reintentar») y sin
equipos registrados.

---

## 6. Pendiente del backend

| Pedido | Por qué |
| :--- | :--- |
| Cargar el catálogo de equipos (subtarea 3 de Backend#46). | La migración de Backend#86 crea `equipos_refrigeracion` vacía y nada la llena: con el backend real la página dice «No hay equipos registrados». |
| Dejar reportar a la Coordinadora en `POST /incidentes-cadena-frio`. | CU-08 y HU-11 la nombran; hoy el `@Roles` solo tiene `VOLUNTARIO` y le responde 403. |
| Marcar en riesgo los lotes del equipo hasta que se verifiquen. | Lo piden CU-08 y HU-11. Requiere relacionar los insumos con lotes; está por decidir. |

---

## 7. Mocks

`src/mocks/cadenaFrio.ts` usa el contrato de este documento. Vive en memoria: al recargar
vuelve al inicio.

* Tiene 4 equipos fijos: «Nevera de la cocina», «Congelador horizontal», «Nevera de
  bebidas» y «Nevera vieja de la bodega», que está inactiva para probar ese caso.
* Valida el cuerpo como el backend (UUID, número, entero entre 0 y 2147483647, hasta 100
  insumos de hasta 255 caracteres, acción obligatoria de hasta 1000) y responde 400 con
  el formato de NestJS.
* Responde 404 si el equipo no existe o está inactivo.
* Coordinadora y Voluntario consultan y reportan; para el Presidente de la JAC y el
  Donante, 403.
