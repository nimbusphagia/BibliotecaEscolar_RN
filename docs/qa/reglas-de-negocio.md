# Reglas de negocio y trazabilidad

Cada regla tiene un identificador `RN-xx` que se repite en el nombre de los
tests que la prueban. Así, al buscar `RN-03` en `test/` aparecen todos los casos
de esa regla.

## Catálogo de reglas

### Préstamos

| ID | Regla |
|---|---|
| RN-01 | El plazo del préstamo depende del rol: 7 días para estudiantes y 10 para docentes. El vencimiento se calcula desde la fecha del préstamo. |
| RN-02 | Un visitante puede tener como máximo 5 ejemplares prestados a la vez, sumando todos sus préstamos abiertos. |
| RN-03 | Quien tiene 3 o más ejemplares vencidos no puede pedir más hasta devolver. Un préstamo que vence hoy todavía no está vencido. |
| RN-06 | Solo se prestan ejemplares disponibles (no prestados, perdidos ni descartados) y solo a visitantes activos. Si un ejemplar no se puede prestar, no se presta ninguno. |
| RN-07 | Al devolver se registra el resultado: devuelto, deteriorado, descartado o perdido. Uno deteriorado vuelve disponible y queda marcado; uno descartado o perdido sale del inventario con una baja firmada por quien la registró. |

### Reputación de lectores

| ID | Regla |
|---|---|
| RN-04 | La reputación se calcula con los préstamos resueltos de los últimos 12 meses. Cada incidente suma puntos (retraso 1, deterioro 2, descarte 3, pérdida 4) y el puntaje es puntos ÷ préstamos. Con menos de 3 préstamos es *nuevo*; con puntaje desde 0,5 es *regular*; si no, *confiable*. Con 3 incidentes graves (descarte o pérdida), o con 2 y puntaje desde 1,5, queda *con incidencias*. |
| RN-05 | Una devolución cuenta como retraso solo si llega más de 3 días después del vencimiento. |

### Catálogo, tejuelos e inventario

| ID | Regla |
|---|---|
| RN-08 | El tejuelo se arma con la categoría, el autor, la subcategoría y el título (`800-GAR-CUE-DOC`). Los códigos usan las 3 primeras letras sin tildes y saltan palabras como "el", "la" o "de". |
| RN-09 | Dos libros no pueden tener el mismo tejuelo. Si chocan, el sistema propone omitir palabras del título. |
| RN-13 | Solo el Administrador y el Bibliotecario pueden catalogar libros y editar mantenedores. |
| RN-15 | Los ejemplares de un libro se numeran de forma correlativa. Una entrada con varios libros se guarda completa o no se guarda. |
| RN-16 | No se puede dar de baja un ejemplar prestado. Cada baja queda firmada por quien la hizo. |
| RN-17 | Un ejemplar perdido se puede recuperar solo si nadie ocupó su número ni su tejuelo. |
| RN-18 | Si se edita un libro que ya tiene tejuelos pegados, sus ejemplares quedan marcados como desactualizados. |
| RN-19 | La plantilla Excel de entrada se revisa completa y se muestran sus errores antes de guardar. |
| RN-20 | Los mantenedores (autores, editoriales, colecciones, series, visitantes) no admiten nombres repetidos, aunque cambien mayúsculas o tildes. Los registros del sistema (como el autor "Anónimo") no se editan y lo que está en uso no se borra. |
| RN-23 | El catálogo se puede exportar e importar entre tabletas, pero solo en una tableta sin préstamos y con la misma versión de la aplicación. |

### Cuentas y accesos

| ID | Regla |
|---|---|
| RN-10 | Hay tres cuentas: Administrador > Bibliotecario > Auxiliar. Cada una puede restablecer la contraseña de las que están por debajo y de ninguna otra. |
| RN-11 | Si se olvida la contraseña del Administrador, se recupera con el código entregado en la configuración inicial. Cada código sirve una sola vez y se reemplaza por uno nuevo. |
| RN-12 | Solo el Administrador y el Bibliotecario registran entradas, bajas, recuperaciones y movimientos de estante. El Auxiliar presta, devuelve y etiqueta. |
| RN-14 | Quien entra con la contraseña inicial debe elegir una nueva antes de usar la aplicación. La nueva tiene entre 6 y 128 caracteres y no puede ser la inicial. |
| RN-21 | La configuración inicial se hace una sola vez. |

### Integridad de datos

| ID | Regla |
|---|---|
| RN-22 | La base de datos rechaza datos inválidos aunque se salten las validaciones de la aplicación: estados y roles desconocidos, números fuera de rango, un ejemplar en dos préstamos abiertos, referencias a registros que no existen. |

## Matriz de trazabilidad

**Unitario:** `test/unit`. **Integración:** `test/integration`, sobre SQLite
con las migraciones reales.

| Regla | Unitario | Integración | Cobertura |
|---|---|---|---|
| RN-01 | `dates` | `loans` | Completa |
| RN-02 | `loanRules`, `loanSchemas` | `loans` | Completa |
| RN-03 | `loanRules` | `loans` | Completa |
| RN-04 | `reputation` | `reputation` | Completa |
| RN-05 | — | `reputation` | Completa |
| RN-06 | — | `loans` | Completa |
| RN-07 | `loanSchemas` | `loans` | Completa |
| RN-08 | `labelCodes` | — | Completa |
| RN-09 | — | `inventory` | Parcial: falta la sugerencia de palabras a omitir |
| RN-10 | `roles` | `accounts` | Completa |
| RN-11 | `accountSchemas` | `accounts` | Completa |
| RN-12 | `roles` | `inventory` | Parcial: faltan recuperaciones y movimientos de estante |
| RN-13 | — | — | **Sin cobertura.** Ver hallazgo H-01 |
| RN-14 | `accountSchemas` | `accounts`, `loans` | Completa |
| RN-15 | — | `inventory` | Completa |
| RN-16 | — | `inventory` | Completa |
| RN-17 | — | — | Sin cobertura |
| RN-18 | — | — | Sin cobertura |
| RN-19 | — | — | Sin cobertura |
| RN-20 | — | `constraints` | Parcial: faltan registros protegidos y registros en uso |
| RN-21 | — | `accounts` | Completa |
| RN-22 | — | `constraints` | Completa |
| RN-23 | — | — | Sin cobertura |

## Hallazgos

| ID | Regla | Descripción | Severidad |
|---|---|---|---|
| H-01 | RN-13 | Crear y editar libros y mantenedores no recibe la cuenta que hace la acción, así que el servicio no puede validar el rol. La regla se cumple solo porque la interfaz oculta esas opciones al Auxiliar. En cambio, el inventario sí valida el rol en el servicio (RN-12). | Media |
