# `reportes_descarga.js` — documentación técnica V3

Descarga de los reportes financieros en Excel (.xlsx) sin librerías externas. Convierte la estructura de `reportes_estructura.js` en un libro de Office Open XML y lo empaqueta en un ZIP sin compresión.

## Qué descarga
- **Descargar Excel:** el reporte visible, con el mismo período y la misma comparación que se ven en pantalla.
- **Descargar los 3 (Excel):** un solo libro con tres hojas: Balanza de comprobación, Estado de resultados y Balance general.

## Formato del archivo
- Encabezado: título, período y moneda; la fila de títulos queda fija al desplazarse.
- Importes guardados como números (no como texto), formato `#,##0.00;(#,##0.00)`; Excel puede sumarlos y graficarlos.
- Subtotales en negrita con línea superior; total final con doble subrayado; porcentajes `0.0 %`; variación del margen en puntos porcentuales.
- El control de cuadre del reporte se copia al pie de la hoja.
- Impresión ajustada al ancho de la página (horizontal si hay comparación).

## Verificación
- `crc32Reporte` se prueba contra el valor de referencia de "123456789" (`CBF43926`).
- `verificarXLSXReporte` revisa las firmas de inicio y fin del ZIP antes de descargar.
- Pruebas: `tests/unit/contabilidad.test.cjs` («Reportes Excel: …») y `tests/integracion.cjs` (descarga real con Playwright y revisión de las tres hojas).

Guía: `docs/diseno/VISUALIZACION_BI.md` §9.
