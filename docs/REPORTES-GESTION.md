# Informe de gestión — SIG-CCPT

Las cifras del comedor, mes a mes, para la Junta de Acción Comunal (RF-16, Frontend#16).
Cómo lo usa el frontend y qué responde el backend, que ya lo tiene
([Backend#98](https://github.com/Comedor-Comunitario-Pan-para-todos/Backend/pull/98),
issue Backend#58).

---

## 1. Qué es

* **Está en `/reportes/gestion`.** Se entra desde la tarjeta «Informe de gestión» en
  Reportes.
* **Lo ven** la Coordinadora y el Presidente de la JAC (permiso `reportes.verGestion`). El
  Voluntario y el Donante ven «Esta sección no está habilitada para su perfil» y no tienen
  la tarjeta.
* **Se elige el mes** entre los últimos 12, empezando por el actual. Al cambiarlo, las
  cifras anteriores se quedan atenuadas mientras llegan las nuevas.
* **Solo cifras (Ley 1581, RNF-08).** No hay nombres, documentos ni fotos de las personas
  atendidas, y la pantalla lo dice en un aviso fijo.

### Qué muestra

| Bloque | Dato |
| :--- | :--- |
| Raciones entregadas (cifra principal) | `turnosAtendidos`, con «De N turnos entregados (P %)». |
| Días de atención | `diasAtencion`: días con al menos una ración entregada. |
| Descartes registrados | `descartesRegistrados`. |
| Actas autorizadas | `actasAutorizadas`. |
| Raciones entregadas por día | Una barra por día de `asistenciaDiaria`. Arriba, el día con más raciones; al pasar o tocar una barra, ese día. Para lectores de pantalla, una tabla con día, raciones y turnos. |
| Lo descartado en el mes | `descartesPorUnidad`, una cantidad por unidad (`7,5 kg`, `6 L`). |

Si el mes no tiene turnos, descartes ni actas, en lugar de las cifras aparece «Sin
actividad en {mes}».

### Impresión

«Imprimir informe» abre primero una hoja que recuerda que el informe es de uso confidencial
de la JAC y solo trae cifras. Al confirmar, se imprime sin el menú, la cabecera, el selector
ni los botones, con el gráfico completo y una nota de confidencialidad al pie.

---

## 2. `GET /reportes/gestion`

`?periodo=2026-11`

* `periodo` es `AAAA-MM`. El frontend no consulta meses inválidos ni posteriores al actual
  (`PeriodoInvalido`); el backend responde 400 si el formato no sirve.
* Roles: `COORDINADORA` y `PRESIDENTE_JAC`. Los demás reciben 403.
* El backend guarda cada consulta (quién, qué mes y cuándo) y responde con
  `Cache-Control: no-store`.

```json
{
  "periodo": "2026-11",
  "turnosEmitidos": 543,
  "turnosAtendidos": 525,
  "diasAtencion": 12,
  "descartesRegistrados": 3,
  "actasAutorizadas": 0,
  "asistenciaDiaria": [
    { "fecha": "2026-11-03", "turnosEmitidos": 43, "turnosAtendidos": 41 }
  ],
  "descartesPorUnidad": [
    { "unidadMedida": "KG", "cantidad": 1.5 },
    { "unidadMedida": "L", "cantidad": 6 }
  ],
  "fotos": []
}
```

| Campo | Cómo lo calcula el backend |
| :--- | :--- |
| `turnosEmitidos`, `turnosAtendidos` | Suma de `asistenciaDiaria`. Atendido = turno en estado `ATENDIDO`. |
| `diasAtencion` | Días de `asistenciaDiaria` con al menos un turno atendido. |
| `asistenciaDiaria` | Una fila por día que tuvo turnos, en orden de fecha. Un día con turnos y ninguno atendido también sale. |
| `descartesRegistrados` | Descartes del mes en hora de Colombia, de todas las unidades. |
| `descartesPorUnidad` | Suma por unidad. Solo salen `KG`, `G`, `L`, `ML` y `UNIDAD`: un descarte con otra unidad cuenta en `descartesRegistrados`, pero no aparece aquí. |
| `actasAutorizadas` | Actas en estado `AUTORIZADA` con fecha de autorización en el mes. |
| `fotos` | Siempre vacía: el backend aún no tiene fotos verificadas para publicar. |

El frontend valida la respuesta con zod (`respuestasReporteGestion.ts`): conteos enteros no
negativos, fechas de calendario reales, unidades de la lista cerrada y `cantidad` como
número o texto numérico. `fotos` se ignora.

---

## 3. Pendiente

| Qué | Por qué |
| :--- | :--- |
| Galería de fotos | Se dejó fuera hasta que el backend llene `fotos` con imágenes autorizadas (RF-21: nunca menores sin autorización). |
| Cobertura por barrio, aprovechamiento de alimentos y descartes por categoría | Están en el diseño de Figma (apartado JAC), pero el endpoint no los entrega. Hay que pedirlos al backend antes de construirlos. |
| Exportar el informe como archivo | Hoy solo se imprime desde el navegador (o «Guardar como PDF»). |

---

## 4. Cómo lo usa el frontend

| Pieza | Dónde |
| :--- | :--- |
| Periodos, reporte y porcentaje de atención | `src/modules/reportes/domain/` |
| Caso de uso `consultarReporteGestion` | `src/modules/reportes/application/` |
| Petición y lectura de la respuesta | `src/modules/reportes/infrastructure/http/` |
| Página, cifras, gráfico, descartes e impresión | `src/modules/reportes/ui/gestion/` |
| Tarjeta de acceso en Reportes | `src/modules/reportes/ui/acceso/InformeGestionCard.tsx` |

* El gráfico es SVG propio, sin librerías. Usa una sola serie (las raciones) en `primary`;
  los turnos de cada día van en el detalle y en la tabla. En teléfono se desplaza dentro de
  su caja, nunca la página.
* Estados: cargando, no se pudo cargar (con «Reintentar»), sin actividad y con datos.

---

## 5. Mocks

`src/mocks/reporteGestion.ts` responde como el backend.

* Los días pasados se inventan con una regla fija: el comedor atiende martes, jueves y
  sábado, con unos 38 a 52 turnos por día y de 0 a 3 sin atender.
* Hoy cuenta los turnos del mock de turnos, todavía sin atender. Por eso el mes actual
  puede mostrar 0 raciones.
* Los descartes salen del mock de descartes del mismo mes. Las actas siempre son 0.
* 400 si el periodo no es `AAAA-MM`; 403 para el Voluntario y el Donante.
