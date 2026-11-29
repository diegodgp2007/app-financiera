# Plan del proyecto — Cuenta Clara

Este documento registra el avance observado en el código y organiza el trabajo pendiente según el alcance de `AGENTS.md`. Actualizar las casillas y el registro cuando se completen cambios.

## Estado general

- **Base técnica:** Angular, Express, Prisma y SQLite.
- **Avance:** base de datos, API y flujos iniciales de movimientos implementados; gestión de categorías y medios de pago también disponible.
- **Pendiente principal:** presupuestos, informes semanales y mensuales, y descarga de informes en PDF.
- **Nota de verificación:** este estado se elaboró mediante inspección de archivos, sin ejecutar la aplicación.

## Cambios y avances registrados

### Base y arquitectura

- [x] Aplicación Angular y servidor Express separados en `frontend/` y `backend/`.
- [x] Persistencia SQLite con Prisma y migraciones versionadas.
- [x] Modelos de cuenta, categoría, movimiento, medio de pago y presupuesto.
- [x] Cuenta personal inicial y categorías y medios de pago sugeridos.
- [x] Valores de movimiento almacenados como enteros COP.
- [x] Datos relacionados con `account_id` para facilitar una futura expansión a varias cuentas.
- [ ] Autenticación y gestión de usuarios/cuentas: fuera del alcance de la primera versión.

### Movimientos

- [x] API para crear, listar, editar y eliminar movimientos.
- [x] Validación de tipo, valor positivo, fecha, categoría y medio de pago.
- [x] Campos de tipo, valor, fecha, categoría, descripción y medio de pago.
- [x] Formulario Angular para registrar y editar ingresos y gastos.
- [x] Historial con filtros por fechas y categoría.
- [x] Totales de ingresos y gastos para los movimientos cargados.
- [ ] Revisar integralmente el flujo en ejecución, incluidos errores y estados vacíos.

### Categorías y medios de pago

- [x] API y pantallas para crear, renombrar, archivar y restaurar categorías.
- [x] API y pantallas para crear, renombrar, archivar y restaurar medios de pago.
- [x] Catálogos asociados a la cuenta.
- [ ] Revisar comportamiento cuando se archiva una categoría o medio ya utilizado.

### Presupuestos

- [x] Modelo de datos para presupuestos mensuales por cuenta, categoría y periodo.
- [x] API para consultar presupuestos por mes, crear/actualizar por categoría y eliminar.
- [x] Pantalla para elegir mes y administrar montos por categoría de gasto.
- [x] Comparación por categoría con gasto real, saldo disponible y porcentaje utilizado.
- [x] Indicador visual y valor excedido cuando se supera un presupuesto.
- [ ] Revisar el flujo en ejecución cuando el entorno permita compilar y probar la aplicación.

### Informes

- [x] API para consultar resúmenes semanales (lunes a domingo) y mensuales por fecha de referencia.
- [x] Calcular ingresos, gastos, balance y desglose de gastos por categoría en el backend.
- [x] Conectar la pantalla de informes con el endpoint.
- [x] Crear controles para elegir periodo y revisar periodos anteriores.
- [x] Mostrar ingresos, gastos, balance y desglose de gastos por categoría en la pantalla.
- [ ] Verificar endpoint y pantalla en ejecución.
- [x] Implementar descarga del informe seleccionado como PDF.
- [ ] Verificar que cálculos, límites de fechas y cifras coincidan con los movimientos.

### Experiencia y entrega

- [x] Hay navegación por las áreas principales y estilos globales responsive.
- [ ] Revisar diseño y uso en computador y celular en las pantallas funcionales.
- [ ] Completar idioma español y metadatos de la aplicación (por ejemplo, título y `lang="es-CO"`).
- [ ] Documentar cómo instalar, configurar y ejecutar frontend y backend.
- [ ] Hacer una revisión manual de los flujos principales antes de considerar lista la primera versión.

## Orden de trabajo propuesto

1. Terminar presupuestos: API, administración mensual y comparación con gasto real.
2. **Informes — Parte 1:** agregar y conectar la API de resúmenes semanales y mensuales. La API ya está implementada; falta verificarla en ejecución.
3. **Informes — Parte 2:** construir la pantalla y los controles de periodo. Implementada; falta verificación en ejecución.
4. **Informes — Parte 3:** añadir exportación a PDF del informe seleccionado. Implementada; falta verificación en ejecución.
5. Revisar responsive, idioma, estados de carga/error/vacío y recorridos completos de la aplicación.
6. Actualizar este documento y la documentación de ejecución con los cambios finales.

## Registro de cambios

| Fecha | Cambio |
| --- | --- |
| 2026-11-22 | Se creó este plan tras revisar la estructura, el estado documentado, los modelos, las rutas de API y las pantallas Angular existentes. |
| 2026-11-22 | Se implementó la administración de presupuestos mensuales y su comparación con gastos reales por categoría. No fue posible ejecutar la compilación porque el entorno rechazó el inicio de los procesos locales. |
| 2026-11-22 | El resumen de presupuestos muestra el saldo y porcentaje por categoría, y el valor exacto excedido cuando se rebasa el límite. |
| 2026-11-27 | Informes, parte 1: se agregó `GET /api/reports/summary` para resúmenes semanales y mensuales, y su método tipado en Angular. La verificación en ejecución queda pendiente. |
| 2026-11-27 | Informes, parte 2: se conectó la pantalla a la API con selector semanal/mensual, navegación entre periodos, totales y desglose visual por categoría. Falta verificación en ejecución. |
| 2026-11-28 | Informes, parte 3: se añadió la descarga del informe visible como PDF con resumen COP, periodo y detalle de gastos por categoría. Falta verificación en ejecución. |

> Mantener este registro en cada avance: anotar fecha, funcionalidades completadas y cualquier decisión de alcance acordada.
