# Análisis de procesos: AS-IS y TO-BE

## Contexto

La aplicación se entrega a bibliotecas escolares renovadas por el programa, en
colegios de bajos recursos. Estos colegios no suelen tener un bibliotecólogo:
la biblioteca la atiende un docente o un encargado, con ayudantes que cambian
de un año a otro. Muchos no tienen internet estable.

## AS-IS: cómo se trabaja sin la aplicación

Sin un sistema, la biblioteca se lleva con un cuaderno o una planilla.

```mermaid
flowchart TD
    A[Estudiante pide un libro] --> B[Encargado busca el libro en los estantes]
    B --> C{¿Lo encuentra?}
    C -- No --> D[Revisa el cuaderno para ver si está prestado]
    C -- Sí --> E[Anota nombre, curso, título y fecha en el cuaderno]
    E --> F[Entrega el libro]
    F --> G[Al volver, busca la fila y la tacha]
    G --> H[Devuelve el libro a cualquier estante libre]
```

### Problemas detectados

| # | Problema | Consecuencia |
|---|---|---|
| P1 | No hay un plazo ni un límite definidos | Cada encargado decide distinto; hay lectores con muchos libros por meses |
| P2 | Para saber qué está vencido hay que leer todo el cuaderno | Los atrasos se descubren tarde o nunca |
| P3 | No hay historial por lector | No se distingue a quien siempre devuelve de quien pierde libros |
| P4 | Los libros no tienen una ubicación fija | Se pierde tiempo buscando y los libros parecen perdidos cuando solo están mal guardados |
| P5 | Las altas y bajas no quedan registradas | No se sabe cuántos ejemplares hay ni por qué faltan |
| P6 | Cualquier persona puede modificar el registro | No hay responsables de los cambios |
| P7 | Cuando el ayudante cambia, se pierde lo que sabía | Cada año se empieza de nuevo |

## TO-BE: proceso con la aplicación

### Préstamo

```mermaid
flowchart TD
    A[Visitante pide libros] --> B[Auxiliar busca al visitante]
    B --> C{¿Tiene 3 o más vencidos?}
    C -- Sí --> X[Préstamo bloqueado hasta que devuelva]
    C -- No --> D[Busca los ejemplares]
    D --> E{¿Supera 5 ejemplares?}
    E -- Sí --> Y[El sistema indica cuántos puede llevar]
    E -- No --> F{¿Todos están disponibles?}
    F -- No --> Z[Muestra cuáles no se pueden prestar]
    F -- Sí --> G[Registra el préstamo con vencimiento a 7 o 10 días]
```

Resuelve P1 (RN-01, RN-02), P2 (RN-03 y el panel principal) y P6 (cada préstamo
queda a nombre de la cuenta que lo hizo).

### Devolución

```mermaid
flowchart TD
    A[Visitante devuelve] --> B[Auxiliar marca el resultado de cada ejemplar]
    B --> C{Resultado}
    C -- Devuelto --> D[Vuelve a estar disponible]
    C -- Deteriorado --> E[Disponible y marcado como deteriorado]
    C -- Descartado o perdido --> F[Baja automática firmada]
    D & E & F --> G[Se actualiza la reputación del lector]
```

Resuelve P3 (RN-04, RN-05) y P5 (RN-07).

### Entrada de inventario

```mermaid
flowchart TD
    A[Llegan libros por compra o donación] --> B{¿Cuántos?}
    B -- Pocos --> C[Bibliotecario los registra uno por uno]
    B -- Muchos --> D[Completa la plantilla Excel]
    D --> E[El sistema revisa la plantilla y muestra los errores]
    E --> C2[Se corrigen y se vuelve a cargar]
    C & C2 --> F[Se crean los ejemplares numerados]
    F --> G[Se generan los tejuelos en PDF]
    G --> H[Se pegan y se ubican en su estante]
```

Resuelve P4 (RN-08, RN-09) y P5 (RN-15, RN-16). Los permisos por rol (RN-12)
resuelven P6. Como la aplicación guarda el historial y prioriza procesos que se
entienden solos, cuando el ayudante cambia no se pierde lo que se hizo (P7).

## Mejoras propuestas

Estas mejoras salen del análisis y de las pruebas. Todavía no están
implementadas.

| # | Mejora | Problema que resuelve | Prioridad |
|---|---|---|---|
| M1 | Validar el rol también en los servicios de catálogo | H-01: hoy el permiso para catalogar depende solo de la interfaz | Alta |
| M2 | Respaldo completo de la base de datos, no solo del catálogo | Si la tableta se pierde o se daña, se pierden los préstamos y el historial | Alta |
| M3 | Avisar cuando la fecha de la tableta no parece correcta | Vencimientos y bloqueos dependen de la fecha del dispositivo | Media |
| M4 | Enviar un resumen al programa cuando haya conexión, guardando los envíos pendientes mientras no la haya | Hoy el equipo del programa no puede ver el estado de las bibliotecas sin visitarlas | Media |
| M5 | Registro de errores que se pueda exportar | Facilita diagnosticar problemas reportados desde colegios lejanos | Baja |
