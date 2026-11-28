# App financiera personal

## Objetivo

Aplicación web para registrar y analizar los ingresos y gastos de una persona, entender cómo administra su dinero y generar informes financieros.

## Tecnología

- El proyecto se desarrollará con Angular.
- La interfaz debe adaptarse a computador y celular (diseño responsive).
- La primera versión será para una sola persona, pero la arquitectura debe permitir ampliar el sistema a varias personas o cuentas en el futuro.

## Alcance funcional inicial

- Registrar, consultar, editar y eliminar movimientos financieros.
- Registrar tanto ingresos como gastos.
- Usar COP (pesos colombianos) como moneda inicial.
- Incluir en cada movimiento: tipo (ingreso o gasto), valor, fecha, categoría, descripción opcional y medio de pago opcional (efectivo, tarjeta, transferencia u otro).
- Permitir filtrar movimientos por periodo y categoría.
- Permitir crear y administrar presupuestos por categoría y comparar el presupuesto con el gasto real.
- Mostrar resúmenes semanales y mensuales con ingresos, gastos, balance y desglose de gastos por categoría.
- Las semanas comienzan el lunes y terminan el domingo.
- Permitir descargar los informes como PDF.

## Criterios de producto

- Presentar los valores en formato COP de forma clara y consistente.
- Mantener una experiencia sencilla para registrar movimientos y revisar informes.
- Evitar acoplar los datos a una sola persona para que la expansión futura sea viable.
- Antes de implementar funcionalidades no definidas aquí, aclarar el alcance o proponer una decisión explícita.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
