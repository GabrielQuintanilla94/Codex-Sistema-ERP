# Sistema contable — ERP académico

Aplicación web local hecha con HTML, CSS y JavaScript, con datos guardados en el navegador (IndexedDB). Para funcionar no necesita npm ni un servidor propio; npm solo se usa para ejecutar el QA.

## Estructura del proyecto

```text
├── index.html                Inicio: indicadores y gráficos del mes
├── operaciones.html          Compras, ventas e IVA/F07
├── inventario.html           Existencias y costo promedio (solo consulta)
├── depreciacion.html         Activos fijos y contabilización al corte
├── matriz_depreciacion.html  Detalle mensual de depreciación
├── reportes.html             Balanza, estado de resultados y balance general
├── catalogo_cuentas.html     Catálogo de cuentas
├── partida_manual.html       Partidas manuales e importación CSV
├── compras.html · ventas.html · impuestos.html   Redirecciones antiguas a Operaciones
├── css/                      Estilos (componentes.css = apariencia común)
├── datos/                    Catálogo inicial, terceros y plantillas CSV
├── js/
│   ├── infraestructura/      Base de datos IndexedDB
│   ├── contabilidad/         Motor contable (partida doble, saldos, estados)
│   ├── eventos/              Contratos de eventos, bus, router EDA, proyección y telemetría
│   ├── diario/               Libro Diario (orquestador, contrato, validador, interfaz, estado)
│   ├── compras/ · ventas/    Orquestador, contrato, validador e interfaz de cada proceso
│   ├── comercial/            Operaciones comerciales compartidas, terceros, CSV y resumen de Operaciones
│   ├── depreciacion/         Orquestador, contrato, validador, cálculo e interfaz
│   ├── inventario/           Contrato, validador, motor de costeo e interfaz
│   ├── impuestos/            IVA, cierre mensual y anexos F07
│   ├── importacion/          Importación de partidas (con Web Worker)
│   ├── catalogo/             Catálogo de cuentas como grafo (DAG)
│   ├── reportes/             Visor de reportes y estructura de los estados
│   ├── inicio/               Panel de Inicio
│   ├── graficos/             Gráficos SVG compartidos
│   └── interfaz/             Menú de navegación
├── docs/                     Documentación (ver docs/README.md)
├── scripts/                  Lanzador del QA y reporte HTML
└── tests/                    Pruebas unitarias, estáticas y de integración
```

Las carpetas `node_modules/` y `reportes-qa/` se generan en tu equipo y no forman parte del repositorio. `reportes-qa/` conserva las últimas 5 ejecuciones del QA.

## Ejecución

1. Abrí la carpeta con Live Server, o desde la raíz ejecutá `python3 -m http.server 8000 --bind 127.0.0.1`.
2. Entrá a `index.html` desde el servidor. No abras los archivos con `file://`.
3. Usá siempre el mismo origen y puerto: IndexedDB guarda los datos por origen.

## QA desde VS Code

Con Node.js 24.8 o posterior, en PowerShell:

```powershell
npm.cmd ci        # una vez, o cuando cambie package-lock.json
npm.cmd run qa    # ejecuta todas las pruebas y abre el reporte HTML
npm.cmd run qa:html   # solo la prueba estática del HTML5 (nota 1–10 por pantalla)
```

Guía y criterios: [QA práctico](docs/calidad/QA_PRACTICO.md) · [QA estático HTML5](docs/calidad/QA_ESTATICO_HTML5.md).

## Arquitectura en breve

- **Procesos desacoplados:** Libro Diario, Compras, Ventas, Depreciación e Inventario se dividen en orquestador, contrato, validador e interfaz.
- **Pipeline en cada archivo:** entrada → validación → procesamiento → escritura → verificación, marcado con `// Inicio fase N` / `// Fin fase N`. Una prueba exige que los marcadores estén completos.
- **EDA:** el evento se publica solo después de guardar y volver a leer lo guardado. Un único router (`js/eventos/routing_eventos.js`) lo entrega a proyección, reportes, Inicio, inventario, depreciación y operaciones.
- **Telemetría:** `js/eventos/telemetria.js` registra cada fase con un identificador de correlación. Para consultarla, usá `obtenerEstadoTelemetria()` en la consola.

Detalle: [Base técnica y pipelines](docs/arquitectura/BASE_TECNICA_Y_PIPELINES.md) · [Arquitectura de procesos](docs/arquitectura/ARQUITECTURA_PROCESOS.md) · [EDA](docs/arquitectura/EDA.md).

## Funcionalidades

- **Compras y ventas:**
  - Captura individual o por CSV (`datos/plantilla_compras.csv`, `datos/plantilla_ventas.csv`).
  - Una compra registra inventario, IVA crédito y cuentas por pagar.
  - Una venta registra ingreso, IVA débito, cobro, salida de inventario y costo por promedio ponderado.
- **IVA y F07:**
  - Resumen mensual, libros de compras y ventas, cierre del período y anexos 1, 2 y 3.
  - La identidad del DTE (código de generación, número de control y sello) se captura aparte de la referencia interna.
  - Fuente: [manual aportado](docs/referencias/F07_MANUAL_APORTADO.md).
- **Inventario:** se recalcula desde las partidas del Libro Diario; la página solo consulta.
- **Depreciación:**
  - Línea recta con primer mes prorrateado.
  - Una partida consolidada por mes cerrado, sin duplicados.
  - Cuentas 1201–1204.
- **Reportes:**
  - Visor con pestañas, período predefinido y comparación con otro período.
  - Estados con subtotales y control de cuadre.
  - Libro de cada cuenta con saldo acumulado.
  - Descargar en Excel (.xlsx): el reporte visible o los tres en un solo libro, una hoja por reporte, con cifras numéricas y el mismo período y comparación.
  - Exportar CSV e imprimir / guardar como PDF.
- **Inicio:** indicadores con variación contra el mes anterior, tendencia de 6 meses, resultado del mes e IVA.
- **Apariencia común:** las ocho vistas comparten `css/componentes.css` ([estilos](docs/diseno/ESTILOS_COMPARTIDOS.md) · [visualización BI](docs/diseno/VISUALIZACION_BI.md)).

## Documentación

Todo está en [`docs/`](docs/README.md), ordenado por propósito: arquitectura, calidad, diseño, documentación por archivo JavaScript, referencias e historial.
