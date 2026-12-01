# Convocatorias de voluntarios — SIG-CCPT

Contrato del frontend para publicar turnos de voluntariado y que los voluntarios confirmen
(RF-13, HU-14, HU-15 y CU-12). El backend tiene el módulo `voluntariado` en Backend#100, que
todavía no está fusionado; lo que falta para que coincidan está en la sección 7.

---

## 1. Qué es

La Coordinadora publica un turno y los voluntarios dicen si van.

* **Un turno** tiene fecha, franja, hora de inicio, hora de fin y cupos. El SRS (HU-14) pide
  la hora; las tres franjas vienen del MER.
* **Una por fecha y franja** (MER). Solo se publica de hoy en adelante, en hora de Colombia.
* **El voluntario confirma la franja completa** con un toque y puede confirmar varios turnos.
* **Cancelar exige un motivo** de hasta 200 caracteres. Libera el cupo y la Coordinadora lo
  ve (MER, `cancelarDisponibilidad`).
* **No se edita ni se cancela una convocatoria publicada:** la HU no lo pide y el backend no
  tiene cómo. Por eso se revisa en una ventana antes de publicar.
* **Sin calendario:** lo menciona la issue, pero no el SRS. Las convocatorias van en una lista
  por día.

| Rol | Puede |
| :--- | :--- |
| Coordinadora | Publicar y ver quién confirmó y quién canceló (`convocatorias.publicar`). |
| Voluntario | Ver, confirmar y cancelar lo suyo (`convocatorias.responder`). |

---

## 2. `GET /voluntariado/convocatorias`

`?desde=2026-12-01&page=1&limit=100`

```json
{
  "data": [
    {
      "id": "b1a2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
      "fecha": "2026-12-05",
      "franjaHoraria": "MANANA_PREPARACION",
      "horaInicio": "08:00",
      "horaFin": "11:00",
      "cuposTotales": 6,
      "cuposAsignados": 4,
      "estado": "ABIERTA"
    }
  ],
  "meta": { "total": 1, "page": 1, "limit": 100, "totalPages": 1 }
}
```

| Campo | Regla |
| :--- | :--- |
| `franjaHoraria` | `MANANA_PREPARACION`, `MEDIODIA_SERVICIO` o `TARDE_CIERRE_LAVADO`. |
| `horaInicio`, `horaFin` | `HH:mm` en 24 horas, en hora de Colombia. Si llegan con segundos se descartan. Sin ellas la lista no se puede leer. |
| `cuposTotales` | Entero ≥ 1. |
| `cuposAsignados` | Cuántos van confirmados. |
| `estado` | `ABIERTA`, `COMPLETA`, `CERRADA` o `CANCELADA`. Las canceladas no se muestran. |

El orden no importa: el frontend las ordena y las reúne por día. Se vuelven a pedir cada 15
segundos, al volver a la aplicación y después de cada cambio.

`GET /voluntariado/convocatorias/:id` devuelve una sola, con los mismos campos.

---

## 3. `POST /voluntariado/convocatorias`

```json
{
  "fecha": "2026-12-05",
  "franjaHoraria": "MANANA_PREPARACION",
  "horaInicio": "08:00",
  "horaFin": "11:00",
  "cuposTotales": 6
}
```

Respuesta **201** con la convocatoria.

| Estado | Cuándo | Qué hace el frontend |
| :--- | :--- | :--- |
| **409** | Ya hay una para esa fecha y franja. | Lo avisa en el formulario. |
| 400 | El servidor no acepta los datos. | Lo avisa en el formulario, sin reintentar: ya se habían validado. |
| 5xx o sin conexión | — | Conserva lo escrito y muestra la Constancia de fallo con «Reintentar». |

---

## 4. `GET /voluntariado/disponibilidad`

Con `?convocatoriaId=` la Coordinadora ve quiénes respondieron a un turno. Sin él, el
voluntario recibe solo lo suyo.

```json
[
  {
    "id": "f1a2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    "convocatoriaId": "b1a2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    "estado": "CANCELADO",
    "observaciones": "Cancelado: Ese día me cambiaron el turno en el trabajo.",
    "fechaRegistro": "2026-11-30T14:20:00.000Z",
    "actualizadoEn": "2026-12-01T15:05:00.000Z",
    "voluntario": { "id": "d1e2f3a4-b5c6-7d8e-9f0a-1b2c3d4e5f6a", "nombreCompleto": "Elena Torres" }
  }
]
```

| Campo | Regla |
| :--- | :--- |
| `estado` | `POSTULADO` y `SELECCIONADO` cuentan como confirmado; `CANCELADO`, no. |
| `observaciones` | El motivo es lo que va después del último `Cancelado: `, que es como lo guarda el backend. |
| `fechaRegistro`, `actualizadoEn` | Cuándo confirmó y cuándo canceló. |
| `voluntario` | Solo el `id` y el nombre. El correo que manda hoy el backend se descarta (RNF-07). |

---

## 5. `POST /voluntariado/disponibilidad`

```json
{ "convocatoriaId": "b1a2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d", "observaciones": "" }
```

Las observaciones van vacías para borrar el motivo de quien había cancelado y vuelve a
confirmar.

| Estado | Cuándo | Qué hace el frontend |
| :--- | :--- | :--- |
| **400** | Se llenó o ya no recibe personas (HU-15). | Avisa «Ya no hay cupo» en la tarjeta y vuelve a pedir la lista. |
| **409** | Ya estaba confirmado. | Lo da por hecho: es lo que se quería. |
| 5xx o sin conexión | — | Constancia de fallo con «Reintentar». |

---

## 6. `PATCH /voluntariado/disponibilidad/:id/cancelar`

```json
{ "motivo": "Ese día me cambiaron el turno en el trabajo." }
```

El motivo viaja sin los espacios de los extremos. Sin motivo no se llama al servidor.

| Estado | Cuándo | Qué hace el frontend |
| :--- | :--- | :--- |
| 400 y 404 | El servidor no acepta la cancelación. | Lo avisa en la ventana, sin reintentar. |
| 5xx o sin conexión | — | Cierra la ventana y muestra la Constancia de fallo. «Reintentar» manda el mismo motivo. |

---

## 7. Pendiente del backend

Para [Backend#52](https://github.com/Comedor-Comunitario-Pan-para-todos/Backend/issues/52).
Con lo que hay hoy en Backend#100:

| Falta | Qué pasa hoy |
| :--- | :--- |
| `horaInicio` y `horaFin` (HU-14, subtarea 3 de la issue) | No existen: la lista no se puede leer y publicar se rechaza. |
| Motivo obligatorio al cancelar | Es opcional. El frontend lo exige. |
| Rechazar fechas pasadas | Se aceptan. El frontend no deja elegirlas. |
| No pasarse de los cupos si varios confirman a la vez | Los cupos se leen y se suman sin una transacción. |
| No mandar los correos (RNF-07) | Llegan en la respuesta y el frontend los descarta. |
| Migración de las tablas (subtarea 2 de la issue) | Backend#100 no la trae. |
| Cancelar una convocatoria y liberar su fecha y franja (MER, estado `CANCELADA`) | No hay cómo corregir una publicada por error. |

---

## 8. Cómo lo usa el frontend

| Pieza | Dónde |
| :--- | :--- |
| Reglas para publicar, cupos y motivo | `src/modules/convocatorias/domain/` |
| Lista y detalle de la Coordinadora | `src/modules/convocatorias/ui/lista/` y `ui/detalle/` |
| Publicar, con la ventana de confirmación | `src/modules/convocatorias/ui/publicar/` |
| Lista del voluntario y confirmar | `src/modules/convocatorias/ui/voluntario/` |
| Cancelar con motivo | `src/modules/convocatorias/ui/cancelar/` |
| Tarjeta del Inicio | `src/modules/convocatorias/ui/acceso/ConvocatoriasCard.tsx` |

* Se entra por «Convocatorias» en el menú ☰ (grupo «Más» en portátil). El voluntario además
  tiene la tarjeta de su Inicio.
* `/convocatorias` muestra una página distinta según el rol
  (`src/app/paginas/PaginaConvocatoriasSegunRol.tsx`). `/convocatorias/nueva` y
  `/convocatorias/:id` son solo de la Coordinadora.
* Las reglas del día se miden por fecha: un turno de hoy se puede confirmar o cancelar aunque
  su hora ya haya pasado.
* La ayuda del motivo pide no incluir datos de salud (RNF-11).

---

## 9. Mocks

`src/mocks/convocatorias.ts` guarda todo en memoria (al recargar vuelve al inicio), con fechas
contadas desde hoy.

* Publicar con 13 cupos falla la primera vez con 500, para probar «Reintentar».
* En el turno de dentro de 6 días, otra persona toma el último cupo al confirmarlo.
* Luz Dary Henao canceló el turno de la mañana de dentro de 4 días.
