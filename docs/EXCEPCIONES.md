# Excepciones de entrega — SIG-CCPT

Contrato del frontend para registrar una entrega por fuera de lo normal (RF-07, HU-19 y
CU-11). El backend ya tiene el módulo `excepciones-entrega`; las diferencias con él, que
se pidieron en Backend#40, están en la sección 5.

---

## 1. Qué es

En plena fila, el voluntario o la Coordinadora anota que a una persona se le dio algo de
más, por qué y quién lo autorizó.

* **Dos tipos:** ración extra y mercado para llevar (RF-07, HU-19). La ración para un
  familiar que no puede venir es una ración extra, con el motivo en la justificación.
* **Justificación y Coordinadora obligatorias** (HU-19). La Coordinadora se elige de una
  lista cerrada con las que tienen la cuenta activa. Solo ella autoriza.
* **Una por turno.** La excepción pertenece al turno del día de la persona, no a la
  persona (MER).
* **La puede registrar** el Voluntario o la Coordinadora (permiso `turnos.ver`). Si
  registra la Coordinadora, aparece ya elegida como quien autoriza y lo puede cambiar.

---

## 2. `GET /excepciones-entrega`

El frontend pide las de hoy en la hora de Colombia, de a 100 por página, y recorre las
páginas que haya.

`?desde=2026-11-29&hasta=2026-11-29&page=1&limit=100`

```json
{
  "data": [
    {
      "id": "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
      "turno": {
        "id": "b1a2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
        "numeroTurno": 12,
        "beneficiario": { "nombres": "Rosa", "apellidos": "Martínez" }
      },
      "tipoExcepcion": "RACION_EXTRA",
      "cantidadRaciones": 1,
      "justificacion": "Cuida a su esposo, que no puede venir hasta la sede.",
      "autorizadoPorUsuario": {
        "id": "e5f6a7b8-c9d0-1e2f-3a4b-5c6d7e8f9a0b",
        "nombreCompleto": "Lucía Rivera"
      },
      "fechaHora": "2026-11-29T17:20:00.000Z"
    }
  ],
  "meta": { "total": 1, "page": 1, "limit": 100, "totalPages": 1 }
}
```

| Campo | Regla |
| :--- | :--- |
| `tipoExcepcion` | `RACION_EXTRA` o `MERCADO_LLEVAR`. Con otro valor la lista no se puede leer. |
| `cantidadRaciones` | Entero ≥ 1. En un mercado es el número de mercados. |
| `turno.beneficiario` | Solo el nombre. El documento que manda hoy el backend se descarta (RNF-07). |
| `autorizadoPorUsuario` | Solo el `id` y el nombre. El correo se descarta. |
| `fechaHora` | Fecha y hora ISO 8601 con zona. |

El orden no importa: el frontend pone primero la última registrada.

---

## 3. `GET /excepciones-entrega/autorizadores`

Las Coordinadoras activas, para Voluntario y Coordinadora. Es la consulta que se le pidió
al backend: `GET /usuarios` es solo para la Coordinadora, así que el voluntario no tiene de
dónde sacar la lista.

```json
[{ "id": "e5f6a7b8-c9d0-1e2f-3a4b-5c6d7e8f9a0b", "nombreCompleto": "Lucía Rivera" }]
```

Sin esta lista no se puede guardar: la ventana lo explica y ofrece «Reintentar».

---

## 4. `POST /excepciones-entrega`

```json
{
  "turnoId": "b1a2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
  "autorizadoPorUsuarioId": "e5f6a7b8-c9d0-1e2f-3a4b-5c6d7e8f9a0b",
  "tipoExcepcion": "RACION_EXTRA",
  "justificacion": "Cuida a su esposo, que no puede venir hasta la sede.",
  "cantidadRaciones": 1
}
```

La justificación llega hasta 255 caracteres y viaja sin los espacios de los extremos.

Respuesta **201**. El frontend solo lee `id` y `fechaHora`, porque el backend no devuelve
los nombres al guardar: la tarjeta se completa con lo que la pantalla ya sabe.

| Estado | Cuándo | Qué hace el frontend |
| :--- | :--- | :--- |
| **409** | El turno ya tiene una excepción. | Cierra la ventana, avisa que otra persona la registró antes y vuelve a pedir la lista. |
| 400 y 404 | El servidor no acepta los datos: por ejemplo, la Coordinadora quedó inactiva. | Muestra el motivo en la ventana. No ofrece reintentar. |
| 5xx o sin conexión | — | Cierra la ventana y muestra la Constancia de fallo. «Reintentar» guarda lo mismo; si se vuelve a abrir la ventana, lo escrito sigue ahí. |

Si falta un dato, no se llama al servidor.

---

## 5. Pendiente del backend

Lo pedido en [Backend#40](https://github.com/Comedor-Comunitario-Pan-para-todos/Backend/issues/40#issuecomment-7266719692).
Mientras no esté, con el backend real:

| Pedido | Qué pasa hoy |
| :--- | :--- |
| `GET /excepciones-entrega/autorizadores` | No existe: no carga la lista de Coordinadoras y no se puede registrar. |
| Que `desde` y `hasta` cubran los días completos en hora de Colombia | `hasta` se toma como las 00:00 UTC: la lista de hoy sale vacía. |
| Rechazar los turnos cancelados o de otro día (CU-11) | Se aceptan. El frontend solo ofrece el botón en un turno de hoy. |
| Descontar la excepción del consolidado de raciones (CU-11) | Todavía no existe `JornadaAtencion`. |
| No mandar el documento ni el correo (RNF-07) | Llegan en la respuesta y el frontend los descarta. |

---

## 6. Cómo lo usa el frontend

| Pieza | Dónde |
| :--- | :--- |
| Reglas: qué falta para guardar, cantidad y justificación | `src/modules/excepciones/domain/reglasDeExcepcion.ts` |
| Botón o tarjeta de la excepción de un turno | `src/modules/excepciones/ui/turno/ExcepcionDelTurno.tsx` |
| Ventana y formulario | `src/modules/excepciones/ui/registro/` |
| Lista de hoy | `src/modules/excepciones/ui/lista/` |
| Selector entre turnos y excepciones | `src/modules/turnos/ui/fila/RegistrosDeHoy.tsx` |

* El botón aparece al buscar a quien ya tiene turno hoy, debajo de su tiquete. En el turno
  recién entregado no, para no estorbar en la reja.
* La cantidad se cambia con los botones − y +: así nunca queda vacía ni en cero.
* La ayuda de la justificación pide no anotar datos de salud ni documentos (RNF-11).
* El módulo `turnos` importa de `excepciones` (`src/modules/excepciones/index.ts`), y no al
  revés.

---

## 7. Mocks

`src/mocks/excepciones.ts` guarda las excepciones en memoria (al recargar vuelven al
inicio), con los turnos de `src/mocks/turnos.ts` y las Coordinadoras de
`src/mocks/cuentas.ts`.

* Luz Dary Cardona Marín (#003) ya tiene una excepción.
* La primera vez que se registra la de José Aníbal Ospina Giraldo (#002) falla con 500,
  para probar «Reintentar». El segundo intento funciona.
