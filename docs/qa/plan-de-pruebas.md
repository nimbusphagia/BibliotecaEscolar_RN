# Plan de pruebas

## Objetivo

Comprobar que las reglas de negocio de la aplicación se cumplen y que siguen
cumpliéndose después de cada cambio. La prioridad son los procesos que el
personal de la biblioteca usa todos los días: préstamos, devoluciones, entradas
y bajas de inventario, y el acceso de cada cuenta.

## Alcance

**Incluido**

- Reglas de préstamo, devolución y reputación.
- Tejuelos: generación de códigos y conflictos.
- Entradas, bajas y permisos de inventario.
- Cuentas: configuración inicial, contraseñas, recuperación y jerarquía.
- Integridad de la base de datos y migraciones.

**Fuera de alcance por ahora**

- Diseño visual de las pantallas.
- Rendimiento con catálogos muy grandes.
- iOS: la aplicación se usa solo en tabletas Android.

Las reglas y su cobertura están en [reglas-de-negocio.md](reglas-de-negocio.md).

## Niveles de prueba

| Nivel | Qué prueba | Herramienta | Estado |
|---|---|---|---|
| Unitario | Reglas puras: límites, reputación, códigos, validaciones | Jest | Hecho |
| Integración | Servicios completos sobre SQLite con las migraciones reales: transacciones, restricciones, permisos | Jest + better-sqlite3 | Hecho |
| End-to-end | Flujos completos en la tableta: préstamo, devolución, entrada con Excel | Maestro | Pendiente |
| Manual y exploratorio | Casos de uso reales, textos, orientación vertical y horizontal | Kiwi TCMS | Pendiente |

## Técnicas de diseño

- **Valores límite:** 5 y 6 ejemplares, 2 y 3 vencidos, retrasos de 3 y 4 días,
  contraseñas de 5, 6, 128 y 129 caracteres.
- **Clases de equivalencia:** roles de cuenta, roles de visitante y resultados de
  devolución.
- **Tablas de decisión:** reputación (RN-04) y permisos por rol (RN-10, RN-12).
- **Transición de estados:** ejemplar disponible → prestado → devuelto,
  deteriorado, descartado o perdido → recuperado.
- **Pruebas negativas:** acciones sin permiso, datos inválidos y escrituras
  directas en la base que se saltan la aplicación.

## Entorno

- Pruebas automatizadas: Node 24, sin dispositivo. La base de datos se crea en
  memoria antes de cada test con las mismas migraciones que usa la tableta.
- Pruebas manuales y end-to-end: tableta Android o emulador, en horizontal y
  vertical, sin conexión a internet.

```
pnpm test               # todo
pnpm test:unit          # solo unitarios
pnpm test:integration   # solo integración
pnpm typecheck
pnpm lint
```

## Criterios

**Para empezar a probar un cambio:** la aplicación compila y los tests
existentes pasan.

**Para dar un cambio por terminado:**

- Pasan todos los tests automatizados, la revisión de tipos y el lint.
- Las reglas que toca el cambio tienen al menos un test.
- No quedan incidencias abiertas de severidad alta o crítica.

## Gestión de incidencias

Cada incidencia se registra como issue con: pasos para reproducirla, resultado
esperado, resultado obtenido, regla afectada (`RN-xx`), evidencia (captura o
`adb logcat`), versión y dispositivo.

| Severidad | Criterio | Ejemplo |
|---|---|---|
| Crítica | Pérdida o corrupción de datos, o la aplicación no abre | Una migración borra préstamos |
| Alta | Una regla de negocio no se cumple o un flujo principal no se puede completar | Se presta un sexto ejemplar |
| Media | La regla se cumple, pero con un riesgo o un rodeo | Un permiso validado solo en la interfaz (H-01) |
| Baja | Textos, presentación o casos poco frecuentes | Un mensaje de error en inglés |

## Riesgos

| Riesgo | Por qué importa | Cómo se cubre |
|---|---|---|
| Pérdida de datos al actualizar | Las tabletas se actualizan solas al iniciar y no hay servidor con copia | Tests sobre las migraciones reales; falta probar la migración con datos existentes |
| Fecha de la tableta incorrecta | Vencimientos, bloqueos y reputación dependen de la fecha del dispositivo | Pendiente: casos manuales con la fecha cambiada |
| Operaciones a medias | Un corte en medio de una entrada o un préstamo podría dejar datos inconsistentes | Tests de transacciones que fallan a mitad de camino |
| Personal sin formación técnica que rota | Los errores tienen que entenderse y ser difíciles de cometer | Pruebas exploratorias con usuarios reales |
| Permisos validados solo en la interfaz | Una pantalla nueva podría saltarse la regla | Hallazgo H-01 |
