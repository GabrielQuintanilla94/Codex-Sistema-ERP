# `telemetria.js` — documentación técnica V3

Telemetría, observabilidad y trazabilidad compartidas: `registrarTelemetria(proceso, fase, resultado, rechazada, correlacion)`, `obtenerEstadoTelemetria(proceso?)`. Memoria acotada a 50 entradas por proceso; las trazas persistentes siguen en el router EDA.

Arquitectura: `docs/arquitectura/ARQUITECTURA_PROCESOS.md`.
