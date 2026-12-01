# Libro Diario - Sistema contable

Aplicación local hecha con HTML, CSS y JavaScript. Para funcionar no necesita npm ni paquetes externos; npm solo se usa para ejecutar el QA (ver «QA desde VS Code»).

## Módulos

- `index.html`: centro de control con selector mensual; `partida_manual.html`: captura e importación CSV.
- `catalogo_cuentas.html`: catálogo organizado como DAG.
- `inventario.html`: compras, ventas, existencias y costo promedio conectados al Libro Diario.
- `reportes.html`: Balanza de comprobación, Balance general y Estado de resultados.
- `js/base_datos.js`: almacenamiento en IndexedDB.
- `js/motor_contable.js`: partida doble, saldos y naturaleza contable.
- `js/inventario/inventario_costos.js`: existencias y valuación por promedio ponderado perpetuo.
- `js/inventario/inventario_ui.js`: interfaz y orquestación contable automática de compras/ventas.
- `js/eventos/`: comunicación EDA e historial de eventos.
- `docs/procesos/`: contrato A-H de cada archivo JavaScript.
- `tests/`: pruebas de las reglas principales.
- `scripts/qa.cjs`: lanzador del QA (sintaxis, pruebas, cobertura y reporte HTML).

## Ejecución

1. Desde la raíz ejecute `python3 -m http.server 8000 --bind 127.0.0.1` o use Live Server.
2. Abra `index.html` mediante el servidor HTTP.
3. Use siempre el mismo origen y puerto para conservar IndexedDB. Para acceso remoto use HTTPS: las mutaciones usan Web Locks. No abra los archivos mediante `file://`.

## Verificación
Las pruebas unitarias están en `tests/unit/contabilidad.test.cjs` y las de integración en `tests/integracion.cjs`; ejecución y requisitos en `tests/README.md`. Las de integración usan Chromium e IndexedDB real con perfiles temporales.

Los cambios de integridad están documentados en `docs/verificaciones/VERIFICACION_CORRECCIONES_INTEGRIDAD.md`; las instrucciones por archivo están en `docs/INSTRUCCIONES_INTERVENCION_ERP.md`.

## Inventario
Las unidades se registran dentro de las partidas del Libro Diario o del importador CSV. `inventario.html` es únicamente un reporte derivado; no registra operaciones.

## Módulo de depreciación
- `depreciacion.html`: matriz anual de activos fijos y comando **Contabilizar al corte**.
- `js/depreciacion/depreciacion.js`: línea recta, primer mes prorrateado, acumulada, valor en libros y generación idempotente de partidas automáticas `620x / 130x`.
- `js/depreciacion/depreciacion_ui.js`: reporte derivado del Libro Diario y ejecución explícita de la contabilización automática de períodos cerrados.
- Cuentas PPE: `1201` Edificios, `1202` Maquinaria, `1203` Automóviles, `1204` Otros bienes muebles.


### Actualización de captura y reportería
El Libro Diario permite editar partidas manuales e importadas por CSV con persistencia verificada y rollback de seguridad. Las partidas automáticas de depreciación no se editan manualmente. La página de Reportes usa un contenedor de escritorio ampliado y tablas con mayor ancho para Balanza, Balance General y Estado de Resultados.

## Refactor SRP del módulo de depreciación — septiembre 2026
El módulo de depreciación separa validación, cálculo, verificación, construcción contable, planificación, persistencia y renderizado. La fórmula de línea recta se mantiene en un único punto, las fechas se pasan como snapshot para obtener resultados deterministas y cada cálculo debe superar tres verificaciones matemáticas antes de renderizarse o utilizarse para contabilización.

## Navegación web y consulta por cuenta
La carátula `index.html` queda reservada al dashboard/resumen contable. La captura de partidas manuales se conserva en `partida_manual.html` con las mismas funciones de registro manual, importación CSV, edición y eliminación ya existentes.

En `reportes.html`, las cuentas de Balanza de comprobación, Balance general y Estado de resultados son seleccionables. Al seleccionar una cuenta se despliegan únicamente las líneas del Libro Diario cuyo `codigo` coincide con esa cuenta y cuya fecha pertenece al mismo período del reporte; no se muestran las contrapartidas de otras cuentas.

## Compras, Ventas e IVA / F07

La versión actual incorpora captura individual e importación CSV de compras y ventas. Una compra genera inventario, IVA Crédito Fiscal y Cuentas por pagar; una venta genera ingreso, IVA Débito Fiscal, cobro/cuenta por cobrar, salida de inventario y costo de ventas por promedio ponderado.

La navegación principal ya no expone el Libro Diario: los movimientos contables siguen persistiendo internamente y se consultan por cuenta desde los reportes. `impuestos.html` presenta el resumen mensual, los libros de compras/ventas y exporta CSV sin encabezados para los anexos 1, 2 y 3 del F07 del MVP.

Plantillas disponibles:
- `datos/plantilla_compras.csv`
- `datos/plantilla_ventas.csv`


## Afinación técnica

La revisión integral se documenta en `docs/revisiones/AFINACION_GENERAL.md` y las pruebas manuales en `docs/PRUEBAS_AFINACION_COMPLETA.md`.

## Identificación fiscal y F07
La referencia `documento` no sustituye Código de Generación, Número de Control ni Sello de Recepción. Captúrelos por separado en Operaciones o mediante las nuevas columnas opcionales de las plantillas CSV. Los documentos históricos sin identificación fiscal no se exportan como DTE automáticamente.
Los anexos DTE 01/03 usan punto y coma; consumidor final se agrupa por día e incluye IVA en las ventas gravadas. Para varias facturas del día, complete la hora de emisión. Fuente y alcance: `docs/referencias/F07_MANUAL_APORTADO.md`.

## Routing EDA
`js/eventos/routing_eventos.js` centraliza publicadores y consumidores. Consultá `obtenerEstadoRoutingEventos()` en la consola para ver rutas y conexiones de la página actual. Mapa, límites y conciliación reproducible en `docs/EDA.md`; instrucciones del archivo en `docs/instrucciones/js/eventos/routing_eventos.md`.

## Procesos desacoplados
Los cinco procesos (Libro Diario, Compras, Ventas, Depreciación e Inventario) se dividen en orquestador, contrato, validador e interfaz (Depreciación agrega un módulo de cálculo; el Libro Diario usa `movimientos.js` para el estado), con telemetría compartida en `js/eventos/telemetria.js` y el router EDA existente. Patrón, principios y cómo replicarlo: [Arquitectura de procesos](docs/procesos/ARQUITECTURA_PROCESOS.md).

## Base técnica y pipelines
Stack, capas, persistencia, eventos, telemetría y el pipeline de 5 fases de cada lógica de negocio y de cada archivo JavaScript: [Base técnica y pipelines](docs/procesos/BASE_TECNICA_Y_PIPELINES.md).

## Reportes financieros
`reportes.html` funciona como visor de reportes de ERP: pestañas, período predefinido, comparación con el período anterior o el año anterior, estados con subtotales (utilidad bruta, de operación y neta), control de cuadre, libro de cada cuenta con saldo acumulado, Exportar CSV e Imprimir / PDF. Detalle: [Visualización BI §9](docs/diseno/VISUALIZACION_BI.md).

## Visualización BI
Inicio muestra indicadores con variación contra el mes anterior y mini tendencia, ventas y compras de los últimos 6 meses con tooltip y tabla, resultado del mes con margen bruto, ranking de costos y gastos e IVA. Los gráficos salen de `js/graficos/graficos.js` (SVG sin dependencias, render atómico). Principios, paleta validada y fuentes: [Visualización BI](docs/diseno/VISUALIZACION_BI.md).

## Apariencia común
Las ocho vistas usan `css/componentes.css` para compartir las mismas reglas visuales. Distribuciones y mantenimiento: `docs/diseno/ESTILOS_COMPARTIDOS.md`. La matriz de depreciación solo usa adquisiciones de activo fijo con datos completos; una base vacía muestra instrucciones de registro y las adquisiciones incompletas generan un aviso.

## Consulta mensual en Operaciones
El selector **Período de consulta** filtra indicadores, compras, ventas e IVA/F07. La elección explícita se recuerda al recargar; sin preferencia se muestra el mes más reciente con operaciones. Un mes vacío muestra ceros y mensajes sin eliminar datos. La fecha de captura permanece independiente.

## QA desde VS Code
Con Node.js 24.8 o posterior, ejecutar una vez `npm.cmd ci` y después `npm.cmd run qa` en la terminal PowerShell. Ejecuta las pruebas y abre el reporte HTML con resultados y cobertura. Guía de demostración, criterios y límites: [QA práctico](docs/QA_PRACTICO.md).

`npm.cmd run qa:html` ejecuta solo la prueba estática del HTML5 (nota 1–10 por pantalla). Prompt, reglas, métricas ISTQB, diagnósticos y fuentes: [QA estático HTML5](docs/QA_ESTATICO_HTML5.md).
