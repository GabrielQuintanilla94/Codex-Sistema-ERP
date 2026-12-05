# Documentación por archivo JavaScript

Cada archivo de `js/` puede tener hasta tres documentos:

| Carpeta | Contenido |
|---|---|
| `instrucciones/` | Instrucciones de intervención: fase 0 con rutas y referencias reales, y cuatro fases con los literales A–H. |
| `tecnica/` | Documentación técnica V3: qué es el archivo, propósito y fases A–H aplicadas. |
| `contratos/` | Contrato de 5 fases (entrada, validación, procesamiento, decisión y verificación) de los procesos originales. |

Las rutas reflejan la carpeta del archivo en `js/`. El pipeline real de cada archivo, leído desde sus marcadores `// Inicio fase N`, está en [Base técnica y pipelines](../arquitectura/BASE_TECNICA_Y_PIPELINES.md#3-anexo-pipeline-de-cada-archivo-generado-desde-el-código).

## Índice (47 archivos)

### `js/catalogo/`

| Archivo | Instrucciones (fases A–H) | Técnica (V3) | Contrato de 5 fases |
|---|---|---|---|
| `algoritmia_cuentas.js` | [ver](instrucciones/catalogo/algoritmia_cuentas.md) | [ver](tecnica/catalogo/algoritmia_cuentas.v3.md) | [ver](contratos/catalogo/algoritmia_cuentas.md) |
| `catalogo_ui.js` | [ver](instrucciones/catalogo/catalogo_ui.md) | [ver](tecnica/catalogo/catalogo_ui.v3.md) | [ver](contratos/catalogo/catalogo_ui.md) |
| `grafo_cuentas.js` | [ver](instrucciones/catalogo/grafo_cuentas.md) | [ver](tecnica/catalogo/grafo_cuentas.v3.md) | [ver](contratos/catalogo/grafo_cuentas.md) |

### `js/comercial/`

| Archivo | Instrucciones (fases A–H) | Técnica (V3) | Contrato de 5 fases |
|---|---|---|---|
| `importador_csv.js` | [ver](instrucciones/comercial/importador_csv.md) | [ver](tecnica/comercial/importador_csv.v3.md) | — |
| `operaciones.js` | [ver](instrucciones/comercial/operaciones.md) | [ver](tecnica/comercial/operaciones.v3.md) | — |
| `operaciones_resumen.js` | [ver](instrucciones/comercial/operaciones_resumen.md) | — | — |
| `terceros.js` | [ver](instrucciones/comercial/terceros.md) | [ver](tecnica/comercial/terceros.v3.md) | — |

### `js/compras/`

| Archivo | Instrucciones (fases A–H) | Técnica (V3) | Contrato de 5 fases |
|---|---|---|---|
| `compras.js` | [ver](instrucciones/compras/compras.md) | [ver](tecnica/compras/compras.v3.md) | — |
| `compras_contrato.js` | [ver](instrucciones/compras/compras_contrato.md) | [ver](tecnica/compras/compras_contrato.v3.md) | — |
| `compras_ui.js` | [ver](instrucciones/compras/compras_ui.md) | [ver](tecnica/compras/compras_ui.v3.md) | — |
| `compras_validador.js` | [ver](instrucciones/compras/compras_validador.md) | [ver](tecnica/compras/compras_validador.v3.md) | — |

### `js/contabilidad/`

| Archivo | Instrucciones (fases A–H) | Técnica (V3) | Contrato de 5 fases |
|---|---|---|---|
| `motor_contable.js` | [ver](instrucciones/contabilidad/motor_contable.md) | [ver](tecnica/contabilidad/motor_contable.v3.md) | [ver](contratos/contabilidad/motor_contable.md) |

### `js/depreciacion/`

| Archivo | Instrucciones (fases A–H) | Técnica (V3) | Contrato de 5 fases |
|---|---|---|---|
| `depreciacion.js` | [ver](instrucciones/depreciacion/depreciacion.md) | [ver](tecnica/depreciacion/depreciacion.v3.md) | [ver](contratos/depreciacion/depreciacion.md) |
| `depreciacion_calculo.js` | [ver](instrucciones/depreciacion/depreciacion_calculo.md) | [ver](tecnica/depreciacion/depreciacion_calculo.v3.md) | — |
| `depreciacion_contrato.js` | [ver](instrucciones/depreciacion/depreciacion_contrato.md) | [ver](tecnica/depreciacion/depreciacion_contrato.v3.md) | — |
| `depreciacion_ui.js` | [ver](instrucciones/depreciacion/depreciacion_ui.md) | [ver](tecnica/depreciacion/depreciacion_ui.v3.md) | [ver](contratos/depreciacion/depreciacion_ui.md) |
| `depreciacion_validador.js` | [ver](instrucciones/depreciacion/depreciacion_validador.md) | [ver](tecnica/depreciacion/depreciacion_validador.v3.md) | — |

### `js/diario/`

| Archivo | Instrucciones (fases A–H) | Técnica (V3) | Contrato de 5 fases |
|---|---|---|---|
| `libro_diario.js` | [ver](instrucciones/diario/libro_diario.md) | [ver](tecnica/diario/libro_diario.v3.md) | [ver](contratos/diario/libro_diario.md) |
| `libro_diario_contrato.js` | [ver](instrucciones/diario/libro_diario_contrato.md) | [ver](tecnica/diario/libro_diario_contrato.v3.md) | — |
| `libro_diario_ui.js` | [ver](instrucciones/diario/libro_diario_ui.md) | [ver](tecnica/diario/libro_diario_ui.v3.md) | — |
| `libro_diario_validador.js` | [ver](instrucciones/diario/libro_diario_validador.md) | [ver](tecnica/diario/libro_diario_validador.v3.md) | — |
| `movimientos.js` | [ver](instrucciones/diario/movimientos.md) | [ver](tecnica/diario/movimientos.v3.md) | [ver](contratos/diario/movimientos.md) |

### `js/eventos/`

| Archivo | Instrucciones (fases A–H) | Técnica (V3) | Contrato de 5 fases |
|---|---|---|---|
| `bus_eventos.js` | [ver](instrucciones/eventos/bus_eventos.md) | [ver](tecnica/eventos/bus_eventos.v3.md) | [ver](contratos/eventos/bus_eventos.md) |
| `proyeccion_contable.js` | [ver](instrucciones/eventos/proyeccion_contable.md) | [ver](tecnica/eventos/proyeccion_contable.v3.md) | [ver](contratos/eventos/proyeccion_contable.md) |
| `routing_eventos.js` | [ver](instrucciones/eventos/routing_eventos.md) | — | — |
| `telemetria.js` | [ver](instrucciones/eventos/telemetria.md) | [ver](tecnica/eventos/telemetria.v3.md) | — |
| `tipos_eventos.js` | [ver](instrucciones/eventos/tipos_eventos.md) | [ver](tecnica/eventos/tipos_eventos.v3.md) | [ver](contratos/eventos/tipos_eventos.md) |

### `js/graficos/`

| Archivo | Instrucciones (fases A–H) | Técnica (V3) | Contrato de 5 fases |
|---|---|---|---|
| `graficos.js` | [ver](instrucciones/graficos/graficos.md) | [ver](tecnica/graficos/graficos.v3.md) | — |

### `js/importacion/`

| Archivo | Instrucciones (fases A–H) | Técnica (V3) | Contrato de 5 fases |
|---|---|---|---|
| `importador_partidas.js` | [ver](instrucciones/importacion/importador_partidas.md) | [ver](tecnica/importacion/importador_partidas.v3.md) | [ver](contratos/importacion/importador_partidas.md) |
| `partidas_worker.js` | [ver](instrucciones/importacion/partidas_worker.md) | [ver](tecnica/importacion/partidas_worker.v3.md) | [ver](contratos/importacion/partidas_worker.md) |

### `js/impuestos/`

| Archivo | Instrucciones (fases A–H) | Técnica (V3) | Contrato de 5 fases |
|---|---|---|---|
| `f07.js` | [ver](instrucciones/impuestos/f07.md) | [ver](tecnica/impuestos/f07.v3.md) | — |
| `impuestos_ui.js` | [ver](instrucciones/impuestos/impuestos_ui.md) | [ver](tecnica/impuestos/impuestos_ui.v3.md) | — |
| `iva.js` | [ver](instrucciones/impuestos/iva.md) | [ver](tecnica/impuestos/iva.v3.md) | — |

### `js/infraestructura/`

| Archivo | Instrucciones (fases A–H) | Técnica (V3) | Contrato de 5 fases |
|---|---|---|---|
| `base_datos.js` | [ver](instrucciones/infraestructura/base_datos.md) | [ver](tecnica/infraestructura/base_datos.v3.md) | [ver](contratos/infraestructura/base_datos.md) |

### `js/inicio/`

| Archivo | Instrucciones (fases A–H) | Técnica (V3) | Contrato de 5 fases |
|---|---|---|---|
| `dashboard.js` | [ver](instrucciones/inicio/dashboard.md) | [ver](tecnica/inicio/dashboard.v3.md) | — |

### `js/interfaz/`

| Archivo | Instrucciones (fases A–H) | Técnica (V3) | Contrato de 5 fases |
|---|---|---|---|
| `nav.js` | [ver](instrucciones/interfaz/nav.md) | — | — |

### `js/inventario/`

| Archivo | Instrucciones (fases A–H) | Técnica (V3) | Contrato de 5 fases |
|---|---|---|---|
| `inventario_contrato.js` | [ver](instrucciones/inventario/inventario_contrato.md) | [ver](tecnica/inventario/inventario_contrato.v3.md) | — |
| `inventario_costos.js` | [ver](instrucciones/inventario/inventario_costos.md) | [ver](tecnica/inventario/inventario_costos.v3.md) | [ver](contratos/inventario/inventario_costos.md) |
| `inventario_ui.js` | [ver](instrucciones/inventario/inventario_ui.md) | [ver](tecnica/inventario/inventario_ui.v3.md) | [ver](contratos/inventario/inventario_ui.md) |
| `inventario_validador.js` | [ver](instrucciones/inventario/inventario_validador.md) | [ver](tecnica/inventario/inventario_validador.v3.md) | — |

### `js/reportes/`

| Archivo | Instrucciones (fases A–H) | Técnica (V3) | Contrato de 5 fases |
|---|---|---|---|
| `reportes.js` | [ver](instrucciones/reportes/reportes.md) | [ver](tecnica/reportes/reportes.v3.md) | [ver](contratos/reportes/reportes.md) |
| `reportes_descarga.js` | [ver](instrucciones/reportes/reportes_descarga.md) | [ver](tecnica/reportes/reportes_descarga.v3.md) | — |
| `reportes_estructura.js` | [ver](instrucciones/reportes/reportes_estructura.md) | [ver](tecnica/reportes/reportes_estructura.v3.md) | — |

### `js/ventas/`

| Archivo | Instrucciones (fases A–H) | Técnica (V3) | Contrato de 5 fases |
|---|---|---|---|
| `ventas.js` | [ver](instrucciones/ventas/ventas.md) | [ver](tecnica/ventas/ventas.v3.md) | — |
| `ventas_contrato.js` | [ver](instrucciones/ventas/ventas_contrato.md) | [ver](tecnica/ventas/ventas_contrato.v3.md) | — |
| `ventas_ui.js` | [ver](instrucciones/ventas/ventas_ui.md) | [ver](tecnica/ventas/ventas_ui.v3.md) | — |
| `ventas_validador.js` | [ver](instrucciones/ventas/ventas_validador.md) | [ver](tecnica/ventas/ventas_validador.v3.md) | — |
