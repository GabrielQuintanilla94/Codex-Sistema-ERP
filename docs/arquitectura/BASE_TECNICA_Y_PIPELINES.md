# Base técnica y pipeline de cada lógica de negocio

Documento de referencia técnica del sistema contable. Las secciones 1 y 2 describen la base técnica y el pipeline de cada proceso de negocio. El anexo (sección 3) se genera a partir de los marcadores `// Inicio fase N` del código y lista el pipeline de cada archivo JavaScript.

Documentos relacionados:
- `docs/arquitectura/ARQUITECTURA_PROCESOS.md`: módulos por proceso, qué va con EDA y principios aplicados.
- `docs/arquitectura/EDA.md`: router y conciliación.
- `docs/diseno/VISUALIZACION_BI.md`: interfaz y reportes.
- `docs/calidad/QA_PRACTICO.md`: pruebas.

## 1. Base técnica

### 1.1 Tecnología y ejecución

| Elemento | Decisión |
|---|---|
| Aplicación | Web estática: HTML5, CSS y JavaScript clásico (sin frameworks ni backend) |
| Persistencia | IndexedDB en el navegador (una base por origen) |
| Concurrencia | Web Locks (`ejecutarConBloqueoContable`): una sola mutación contable a la vez |
| Comunicación entre pestañas | `BroadcastChannel` (`libro-diario-eventos`) |
| Trabajo pesado | Web Worker para analizar CSV de partidas sin bloquear la interfaz |
| Calidad (solo desarrollo) | Node.js 24.8+, `node:test`, Playwright 1.64.1 y html-validate 11.16.4 |
| Ejecución | Servidor estático (Live Server o `python -m http.server`); no abrir con `file://` |

### 1.2 Capas

| Capa | Responsabilidad | Archivos |
|---|---|---|
| Presentación | DOM, formularios, tablas y gráficos | `*_ui.js`, `dashboard.js`, `operaciones_resumen.js`, `reportes/reportes.js`, `graficos/graficos.js`, `nav.js` |
| Orquestación por proceso | Coordinar las fases, persistir, verificar y publicar | `diario/libro_diario.js`, `compras/compras.js`, `ventas/ventas.js`, `depreciacion/depreciacion.js`, `inventario/inventario_costos.js`, `impuestos/f07.js`, `importacion/importador_partidas.js`, `catalogo/algoritmia_cuentas.js` |
| Dominio puro | Contratos, validadores y cálculos sin DOM ni IndexedDB | `*_contrato.js`, `*_validador.js`, `depreciacion/depreciacion_calculo.js`, `motor_contable.js`, `impuestos/iva.js`, `catalogo/grafo_cuentas.js`, `reportes/reportes_estructura.js` |
| Infraestructura | Base de datos, operaciones comerciales compartidas y telemetría | `base_datos.js`, `comercial/operaciones.js`, `comercial/terceros.js`, `comercial/importador_csv.js`, `eventos/telemetria.js` |
| Integración EDA | Contratos de eventos, bus, router y proyección | `eventos/tipos_eventos.js`, `eventos/bus_eventos.js`, `eventos/routing_eventos.js`, `eventos/proyeccion_contable.js` |

**Regla de dependencia:**
- La presentación llama al orquestador, y el orquestador usa el dominio y la infraestructura.
- El dominio no depende de nada que tenga efectos.
- Ningún módulo de dominio publica eventos.

### 1.3 Persistencia

Base `LibroDiarioDAG_v3`, versión 7:

| Almacén | Clave | Contenido |
|---|---|---|
| `cuentas` | `codigo` | Catálogo de cuentas (DAG padre–hijo) |
| `movimientos` | `id` | Partidas del Libro Diario: manuales, CSV, compras, ventas, depreciación y cierre de IVA |
| `eventos` | `id` | Historial de eventos publicados |
| `proyecciones` | `id` | Balanza proyectada y trazas del router (`routing:<página>:<evento>`) |
| `inventario` | `sku` | Estado por producto (proyección recalculada desde el Libro Diario) |
| `terceros` | `nrc` | Proveedores y clientes contribuyentes |
| `compras` | `id` | Registro fiscal de compras |
| `ventas` | `id` | Registro fiscal de ventas |

- Los importes se calculan en **centavos enteros** para evitar diferencias por decimales.
- Cada cambio contable se aplica en **una sola transacción** (`aplicarCambioContableBD`), que incluye la partida, el registro y el inventario.

### 1.4 Arquitectura orientada a eventos (EDA)

**Regla central:** un evento se publica solo después de guardar y volver a leer lo guardado para comprobarlo. Si la verificación falla, se revierte el cambio y el evento no sale.

| Evento | Publicador | Consumidores |
|---|---|---|
| `CuentaCreada`, `CuentaEliminada` | `catalogo/catalogo_ui.js` | proyección contable, reportes, Inicio |
| `PartidaRegistrada`, `PartidaEditada`, `PartidaEliminada` | `diario/libro_diario.js` | proyección, reportes, Inicio, inventario, depreciación |
| `PartidasImportadas` | `importacion/importador_partidas.js` | proyección, reportes, Inicio, inventario, depreciación |
| `CompraRegistrada`, `CompraEditada` | `compras/compras.js` | proyección, reportes, Inicio, inventario, operaciones |
| `VentaRegistrada`, `VentaEditada` | `ventas/ventas.js` | proyección, reportes, Inicio, inventario, operaciones |
| `CompraEliminada`, `VentaEliminada` | `comercial/operaciones.js` | proyección, reportes, Inicio, inventario, operaciones |
| `IVACerrado` | `impuestos/f07.js` | proyección, reportes, Inicio, operaciones |
| `DepreciacionSincronizada` | `depreciacion/depreciacion.js` | proyección, reportes, Inicio, depreciación |

**Funcionamiento del router:**
- **Consumidores por página:** cada página solo ejecuta los consumidores que tiene abiertos. Por ejemplo, Reportes tiene proyección y reportes; Inicio tiene el panel.
- **Orden sin ciclos (DAG):** la proyección contable se ejecuta antes que Reportes.
- **Resiliencia:**
  - Hasta 2 reintentos, con espera creciente y una variación aleatoria pequeña, para errores transitorios de IndexedDB.
  - Si un consumidor falla 2 veces seguidas, se lo deja de llamar durante 1 segundo y después se lo vuelve a probar con un evento nuevo (protección ante fallos repetidos).
  - Las trazas quedan guardadas en `proyecciones`.

### 1.5 Telemetría, observabilidad y trazabilidad

- **Registro único:** `eventos/telemetria.js` lleva un registro por proceso: `libro_diario`, `compras`, `ventas`, `depreciacion` e `inventario`. Guarda la fase actual, el resultado, cuántas operaciones se procesaron y cuántas se rechazaron, y un historial de 50 entradas.
- **Correlación:** cada entrada lleva un identificador para seguir la operación de punta a punta: `movimiento:<id>`, `compras:<id>`, `ventas:<id>` o `depreciacion:<corte>`.
- **Consulta:** `obtenerEstadoTelemetria()` para la telemetría; `obtenerEstadoRoutingEventos()` para las rutas y trazas EDA.
- **Pureza:** la telemetría se registra solo en los orquestadores. El cálculo y la validación no la escriben, para seguir siendo puros.

### 1.6 Convención del pipeline

Cada archivo agrupa su código en bloques marcados con `// Inicio fase N` y `// Fin fase N`:

| Fase | Contenido |
|---|---|
| 0 | Referencias, constantes, estado y telemetría |
| 1 | Entrada: lectura y normalización sin confiar en los datos (Zero-Trust) |
| 2 | Validación: reglas que detienen la operación ante el primer error (Fail-Fast) |
| 3 | Procesamiento: cálculo y transformación puros |
| 4 | Escritura y salida: persistencia, interfaz y publicación |
| 5 | Verificación y recuperación: relectura, controles y reversión |
| 6 | Orquestación y arranque: casos de uso, conexión de eventos e inicio |

- **Archivos con numeración propia:** los que se reorganizaron antes (por ejemplo `graficos.js` o `reportes.js`) conservan su numeración y su título de bloque. En el anexo cada bloque aparece con su título original.
- **Cobertura:** la prueba unitaria «Pipeline: cada archivo JavaScript declara sus fases con Inicio y Fin balanceados» exige que los **47 archivos** tengan fases y que cada `Inicio` cierre con su `Fin`.
- **Cómo se reorganizaron 22 archivos:** se agruparon por fase moviendo funciones completas, sin cambiar su contenido. Un verificador comparó cada archivo con su versión anterior: mismas declaraciones y mismos comentarios, y el mismo orden relativo de las sentencias ejecutables.

### 1.7 Calidad

`npm.cmd run qa` ejecuta:
- 85 pruebas unitarias;
- 17 revisiones estáticas del HTML5;
- 52 pruebas de integración en Chromium con IndexedDB real.

En total son **154 casos**. Los controles del lanzador se ejecutan aparte con `node --test tests/qa.test.cjs`.

## 2. Pipeline de cada lógica de negocio

### 2.1 Libro Diario — partida manual
- **Disparador:** formulario «Nueva partida» → `registrarMovimiento` (UI) → `ejecutarRegistroPartida` (orquestador, con bloqueo contable).

| Fase | Qué ocurre | Funciones |
|---|---|---|
| 1 Entrada | Lee el formulario y normaliza textos e importes a centavos | `recibirDatosMovimiento`, `normalizarEntradaPartida` |
| 2 Validación | Fecha real, número y referencia únicos, cuentas auxiliares, inventario, activo fijo, Debe/Haber y balance | `validarDatosMovimiento` → `validarPartidaManual` |
| 3 Procesamiento | Construye la partida (fecha e id como parámetros) y le agrega el costo de inventario y los datos del activo fijo | `construirNuevoMovimiento`, `construirPartidaContable`, `prepararMovimientoConInventario`, `prepararMovimientoConDepreciacion` |
| 4 Escritura | Vuelve a validar la partida doble y guarda la partida y el inventario en una sola transacción | `fase4DecidirMovimiento`, `aplicarCambioContableBD` |
| 5 Verificación | Relee la partida y el inventario; si no coinciden, revierte | `fase5VerificarMovimiento`, `verificarInventarioDesdeMovimientos`, `verificarORevertir` |
| Evento | `PartidaRegistrada` (o `PartidaEditada` / `PartidaEliminada`) | `publicarEventoPartida` |

### 2.2 Importación de partidas por CSV
- **Disparador:** arrastrar o seleccionar un archivo → confirmar.

| Fase | Qué ocurre | Funciones |
|---|---|---|
| 1 Entrada | Recibe el archivo y extrae sus metadatos | `recibirArchivoCSV`, `fase1EntradaImportacion` |
| 2 Validación | Rechaza archivos incompatibles antes de leerlos | `fase2ValidarImportacion` |
| 3 Procesamiento | Envía el texto al Web Worker: este detecta el separador, analiza la estructura, agrupa por partida y valida cada grupo | `fase3ProcesarImportacion`; worker: `fase1EntradaWorker` … `fase5VerificarWorker` |
| 4 Escritura | Asigna identificadores y guarda el lote de forma atómica | `fase4DecidirImportacion` |
| 5 Verificación | Compara cada partida nueva con lo guardado | `fase5VerificarImportacion` |
| Evento | `PartidasImportadas` | `importarPartidasConfirmadas` |

### 2.3 Compras
- **Disparador:** formulario de compra o importación CSV → `registrarCompra` / `editarCompra` (con bloqueo contable y `trazarProcesoTelemetria`).

| Fase | Qué ocurre | Funciones |
|---|---|---|
| 1 Entrada | Normaliza fecha, documento, identidad fiscal y líneas | `fase1EntradaCompra` → `normalizarEntradaCompra` |
| 2 Validación | Proveedor registrado, período de IVA abierto, documento no duplicado e invariantes del resumen | `fase2ValidarCompra` → `validarCompraContraEstado`, `validarLineaCompra` |
| 3 Procesamiento | Calcula el resumen con IVA y construye el registro y la partida (inventario, IVA crédito y cuentas por pagar), con verificación triple | `fase3ProcesarCompra` → `construirCompra`, `calcularResumenCompra`, `verificarCompraConstruidaTresNiveles` |
| 4 Escritura | Guarda el registro, la partida y el inventario de forma atómica, con reversión | `fase4PersistirCompra` → `persistirOperacionComercial` |
| 5 Verificación | Relectura completa; si algo no coincide, recupera el estado anterior | `fase5VerificarCompra` → `verificarEstadoComercialPersistido`, `recuperarVerificacionComercial` |
| Evento | `CompraRegistrada` / `CompraEditada` | `publicarEventoComercialSeguro` |

### 2.4 Ventas
- **Disparador:** formulario de venta o CSV → `registrarVenta` / `editarVenta`.

| Fase | Qué ocurre | Funciones |
|---|---|---|
| 1 Entrada | Normaliza los datos y el tipo de cliente; el DTE es 01 o 03 | `fase1EntradaVenta` → `normalizarEntradaVenta`, `tipoDTEVenta` |
| 2 Validación | Cliente contribuyente registrado, período abierto, documento no duplicado y stock acumulado suficiente | `fase2ValidarVenta` → `validarVentaContraEstado`, `validarExistenciaVenta` |
| 3 Procesamiento | Calcula el resumen con IVA y construye el cobro, el ingreso, el IVA débito, la salida de inventario y el costo por promedio ponderado | `fase3ProcesarVenta` → `construirVenta`, `calcularResumenVenta`, `verificarResumenVentaTresNiveles` |
| 4 Escritura | Guardado atómico con reversión | `fase4PersistirVenta` → `persistirOperacionComercial` |
| 5 Verificación | Relectura completa y recuperación | `fase5VerificarVenta` |
| Evento | `VentaRegistrada` / `VentaEditada` | `publicarEventoComercialSeguro` |

### 2.5 Eliminación de compras y ventas
- **Disparador:** botón «Eliminar» (Operaciones, IVA/F07 o el libro de una cuenta en Reportes) → `eliminarOperacionComercial`.

| Fase | Funciones |
|---|---|
| 1 Entrada | `fase1EntradaEliminacionComercial` |
| 2 Validación | `fase2ValidarEliminacionComercial`, `validarEliminacionComercial`, `validarPeriodosEditablesIVA` |
| 3 Procesamiento | `fase3ProcesarEliminacionComercial`, `cambiosInventarioComercial` |
| 4 Escritura | `fase4PersistirEliminacionComercial` |
| 5 Verificación | `fase5VerificarEliminacionComercial`, `restaurarOperacionComercialEliminada` |
| Evento | `CompraEliminada` / `VentaEliminada` |

### 2.6 Cierre de IVA y anexos F07
- **Disparador:** «Cerrar IVA» o exportar anexos.

| Fase | Funciones |
|---|---|
| 1 Entrada | `fase1EntradaCierreIVA` (período `AAAA-MM`) |
| 2 Validación | `fase2ValidarCierreIVA`, `validarDatosDTEF07` |
| 3 Procesamiento | `fase3ProcesarCierreIVA`, `resumirIVA`, `generarCSVF07Compras`, `generarCSVF07VentasContribuyentes`, `generarCSVF07VentasConsumidorFinal` |
| 4 Escritura | `fase4PersistirCierreIVA` |
| 5 Verificación | `fase5VerificarCierreIVA`, `verificarFilaF07`, `verificarImportesF07`, `verificarCalculoIVATresNiveles` |
| Evento | `IVACerrado` (`contabilizarCierreIVA`) |

### 2.7 Depreciación de activos fijos
- **Disparador:** «Contabilizar al corte» → `sincronizarDepreciacionAutomatica` (con bloqueo contable).

| Fase | Qué ocurre | Funciones |
|---|---|---|
| 1 Entrada | Corte efectivo: el menor entre la fecha de corte y la fecha del sistema | `fase1EntradaSincronizacionDepreciacion`, `resolverFechaCorteEfectiva` |
| 2 Validación | Reconstruye los activos desde el Libro Diario y verifica cada cálculo en 3 niveles | `fase2ValidarSincronizacionDepreciacion`, `calcularDepreciacionAFecha`, `verificarCalculoDepreciacionTresNiveles` |
| 3 Procesamiento | Planifica una partida consolidada por mes cerrado sin duplicar las ya contabilizadas | `fase3ProcesarSincronizacionDepreciacion`, `planificarDepreciacionesPendientes`, `construirPartidaDepreciacionConsolidada` |
| 4 Escritura | Guarda, reemplazando las partidas antiguas si cambió el cálculo | `fase4PersistirSincronizacionDepreciacion` |
| 5 Verificación | Relee todas las partidas consolidadas; si algo falla, revierte | `fase5VerificarSincronizacionDepreciacion`, `verificarPersistenciaConsolidada`, `revertirSincronizacionDepreciacion` |
| Evento | `DepreciacionSincronizada` | — |

### 2.8 Inventario (proyección)
- **Disparador:** cualquier partida con líneas en la cuenta 1104. No tiene un caso de uso propio ni publica eventos.

| Fase | Funciones |
|---|---|
| 1 Entrada | `normalizarSKU`, `normalizarTipoInventario` (contrato) |
| 2 Validación | `validarCantidadInventario`, `verificarEstadoInventarioTresNiveles` (validador) |
| 3 Procesamiento | `calcularEntradaPorValor`, `calcularSalidaPorCantidad`, `construirMapaInventarioDesdeMovimientos`, `prepararMovimientoConInventario` (promedio ponderado perpetuo) |
| 4 Escritura | `cambiosInventarioDesdeMovimientos` (dentro de la transacción del proceso que lo llama), `reconstruirInventarioDesdeMovimientos` |
| 5 Verificación | `verificarInventarioDesdeMovimientos` (con telemetría del proceso `inventario`) |

### 2.9 Catálogo de cuentas

| Caso | Fases |
|---|---|
| Crear cuenta | `fase1EntradaCuenta` → `fase2ValidarCuenta` (`validarCuentaNueva`, `detectarCiclo`) → `fase3ProcesarCuenta` (`construirGrafo`) → `fase4DecidirYPersistir` → `fase5VerificarCuenta`; evento `CuentaCreada` |
| Eliminar cuenta | `fase1EntradaEliminacionCuenta` → `fase2ValidarEliminacionCuenta` (que no sea cuenta inicial, no tenga hijas ni se use en partidas) → `fase3ProcesarEliminacionCuenta` → `fase4DecidirEliminacionCuenta` → `fase5VerificarEliminacionCuenta`; evento `CuentaEliminada` |

### 2.10 Reportes financieros (consulta)

| Fase | Funciones |
|---|---|
| 1 Entrada | `aplicarPresetReporte`, `rangoPresetReporte`, `rangoComparativoReporte` |
| 2 Validación | `validarPeriodoReporte`, `verificarReporteAntesDeRender` (incluido el comparativo) |
| 3 Procesamiento | `generarBalanzaComprobacion`, `generarEstadoResultados`, `generarBalanceGeneral` (motor) y `estructurar…Reporte` (estructura) |
| 4 Salida | `renderizarDocumentoReporte`, `exportarReporteCSV`, impresión |
| 5 Control | Insignia de cuadre (`control.cuadra`) y el número de solicitud, que descarta respuestas desactualizadas |

Es el consumidor `reportes` del router: se recalcula cuando llega cualquier evento contable.

### 2.11 Inicio y BI (consulta)

| Fase | Funciones |
|---|---|
| 1 Entrada | `dashboardCargarDatos`, `dashboardElegirPeriodoInicial` |
| 3 Procesamiento | `dashboardSerieMensual`, `dashboardComposicionResultado`, `graficoVariacion` |
| 4 Salida | `dashboardRenderKPI`, `dashboardRenderTendencia`, `dashboardRenderResultado`, `dashboardRenderIVA` |
| 6 Orquestación | `dashboardRefrescarDesdeBD` (consumidor `dashboard`) |

## 3. Anexo: pipeline de cada archivo (generado desde el código)

### `js/infraestructura/base_datos.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | referencias, constantes, estado y telemetría | `registrarTelemetriaBD` |
| 1 | entrada (lectura y normalización Zero-Trust) | `fase1EntradaBD`, `obtenerCuentasBD`, `obtenerCuentaBD`, `obtenerMovimientosBD`, `obtenerMovimientoBD`, `obtenerEventosBD`, `obtenerProyeccionBD`, `obtenerInventarioBD`, `obtenerInventariosBD`, `obtenerTercerosBD`, `obtenerComprasBD`, `obtenerVentasBD` |
| 2 | validación (reglas Fail-Fast) | `fase2ValidarBD` |
| 3 | procesamiento (cálculo y transformación) | `fase3ProcesarBD`, `estadoPersistidoCoincide` |
| 4 | escritura y salida (persistencia, interfaz y eventos) | `fase4DecidirBD`, `guardarCuentaBD`, `guardarCuentasBD`, `eliminarCuentaBD`, `guardarMovimientoBD`, `actualizarMovimientoBD`, `guardarMovimientosBD`, `eliminarMovimientoBD`, `guardarEventoBD`, `guardarProyeccionBD`, `guardarInventarioBD`, `eliminarInventarioBD`, `guardarTerceroBD`, `guardarTercerosBD`, `guardarCompraBD`, `eliminarCompraBD`, `guardarVentaBD`, `eliminarVentaBD`, `aplicarCambioContableBD` |
| 5 | verificación y recuperación (relectura, controles y reversión) | `fase5VerificarBD` |
| 6 | orquestación y arranque (casos de uso, conexión de eventos e inicio) | `ejecutarOperacionBD`, `abrirBaseDatos`, `ejecutarConBloqueoContable` |

### `js/catalogo/algoritmia_cuentas.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | referencias, constantes, estado y telemetría | `actualizarTelemetria` |
| 1 | entrada (lectura y normalización Zero-Trust) | `fase1EntradaCuenta` |
| 2 | validación (reglas Fail-Fast) | `fase2ValidarCuenta` |
| 3 | procesamiento (cálculo y transformación) | `fase3ProcesarCuenta` |
| 4 | escritura y salida (persistencia, interfaz y eventos) | `fase4DecidirYPersistir` |
| 5 | verificación y recuperación (relectura, controles y reversión) | `fase5VerificarCuenta` |
| 6 | orquestación y arranque (casos de uso, conexión de eventos e inicio) | `ejecutarAlgoritmiaCuenta` |

### `js/catalogo/catalogo_ui.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | referencias, constantes, estado y telemetría | (declaraciones y sentencias) |
| 1 | entrada (lectura y normalización Zero-Trust) | `fase1EntradaEliminacionCuenta`, `cargarCuentasIniciales` |
| 2 | validación (reglas Fail-Fast) | `fase2ValidarEliminacionCuenta` |
| 3 | procesamiento (cálculo y transformación) | `escapar`, `crearFilaCuenta`, `crearFilasJerarquia`, `fase3ProcesarEliminacionCuenta` |
| 4 | escritura y salida (persistencia, interfaz y eventos) | `cargarSelectores`, `mostrarArbol`, `actualizarInterfazCatalogo`, `mostrarMensaje`, `abrirFormularioCuenta`, `cerrarFormularioCuenta`, `fase4DecidirEliminacionCuenta` |
| 5 | verificación y recuperación (relectura, controles y reversión) | `fase5VerificarEliminacionCuenta` |
| 6 | orquestación y arranque (casos de uso, conexión de eventos e inicio) | `activarEliminacionCuentas`, `eliminarCuentaCreada`, `registrarCuenta`, `iniciarAplicacionCatalogo` |

### `js/catalogo/grafo_cuentas.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | referencias, constantes, estado y telemetría | `actualizarTelemetriaGrafo` |
| 1 | entrada (lectura y normalización Zero-Trust) | `fase1EntradaGrafo` |
| 2 | validación (reglas Fail-Fast) | `fase2ValidarGrafo`, `detectarCiclo`, `validarCuentaNueva` |
| 3 | procesamiento (cálculo y transformación) | `fase3ProcesarGrafo`, `construirGrafo`, `buscarCuenta`, `recorrerBFS`, `obtenerCuentasAuxiliares` |
| 5 | verificación y recuperación (relectura, controles y reversión) | `fase5VerificarGrafo` |
| 6 | orquestación y arranque (casos de uso, conexión de eventos e inicio) | `agregarCuenta` |

### `js/comercial/importador_csv.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 1 | entrada (lectura y normalización Zero-Trust) | `parsearCSV`, `parsearCSVConSeparador` |
| 3 | procesamiento (cálculo y transformación) | `convertirCSVAObjetos`, `agruparPorDocumento` |

### `js/comercial/operaciones.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 1 | entrada (lectura y normalización Zero-Trust) | `normalizarDocumento`, `normalizarFechaComercial`, `fase1EntradaEliminacionComercial`, `normalizarIdentificadoresFiscales` |
| 2 | validación (reglas Fail-Fast) | `validarPartidaComercial`, `validarPeriodosEditablesIVA`, `validarEliminacionComercial`, `fase2ValidarEliminacionComercial`, `validarIdentidadFiscalDuplicada` |
| 3 | procesamiento (cálculo y transformación) | `comercialACentavos`, `comercialADolares`, `siguienteIdMovimientoComercial`, `crearIdOperacion`, `fechaComercialReal`, `obtenerPeriodoComercial`, `obtenerCierreIVAPeriodo`, `prepararPlanEdicionComercial`, `fase3ProcesarEliminacionComercial`, `cambiosInventarioComercial`, `identificadoresFiscalesDesdeCSV` |
| 4 | escritura y salida (persistencia, interfaz y eventos) | `publicarEventoComercialSeguro`, `persistirOperacionComercial`, `persistirEdicionComercial`, `fase4PersistirEliminacionComercial` |
| 5 | verificación y recuperación (relectura, controles y reversión) | `compararInventarioPersistidoConEsperado`, `verificarEstadoComercialPersistido`, `restaurarOperacionComercialEliminada`, `fase5VerificarEliminacionComercial`, `recuperarVerificacionComercial` |
| 6 | orquestación y arranque (casos de uso, conexión de eventos e inicio) | `eliminarOperacionComercial`, `eliminarCompra`, `eliminarVenta`, `eliminarOperacionComercialPorMovimiento` |

### `js/comercial/terceros.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 1 | entrada (lectura y normalización Zero-Trust) | `cargarCatalogoTerceros` |
| 3 | procesamiento (cálculo y transformación) | `buscarTerceroPorNRC` |

### `js/compras/compras.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | orquestador del proceso Compras (docs/arquitectura/ARQUITECTURA_PROCESOS.md) | (declaraciones y sentencias) |
| 1 | las 5 fases del proceso | `fase1EntradaCompra`, `fase2ValidarCompra`, `fase3ProcesarCompra`, `fase4PersistirCompra`, `fase5VerificarCompra` |
| 2 | casos de uso (bloqueo contable + trazado de telemetría) | `registrarCompra`, `editarCompra`, `importarCompras` |

### `js/compras/compras_contrato.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | contrato de la compra (cuentas, normalización, resumen y construcción determinista). Sin DOM ni IndexedDB. | (declaraciones y sentencias) |
| 1 | normalización Zero-Trust de la entrada | `normalizarEntradaCompra`, `normalizarLineaCompraParaVista` |
| 2 | resumen matemático y construcción de registro + partida | `calcularResumenCompra`, `construirCompra` |

### `js/compras/compras_ui.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | referencias, constantes, estado y telemetría | (declaraciones y sentencias) |
| 1 | entrada (lectura y normalización Zero-Trust) | `obtenerLineasCompraUI` |
| 3 | procesamiento (cálculo y transformación) | `dineroCompra`, `ordenarComprasParaUI`, `fechaLocalISOCompra` |
| 4 | escritura y salida (persistencia, interfaz y eventos) | `nuevaFilaCompra`, `actualizarTotalesCompra`, `llenarProveedores`, `actualizarProveedor`, `refrescarCompras`, `bloquearBotonCompra`, `restablecerFormularioCompra`, `iniciarEdicionCompraUI` |
| 6 | orquestación y arranque (casos de uso, conexión de eventos e inicio) | `eliminarCompraUI`, `guardarCompraUI`, `importarComprasUI`, `iniciarCompras` |

### `js/compras/compras_validador.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | validador de compras (reglas puras; lanza Error con el mismo mensaje de siempre) | (declaraciones y sentencias) |
| 1 | reglas de línea y verificaciones triples | `validarLineaCompra`, `verificarResumenCompraTresNiveles`, `verificarCompraConstruidaTresNiveles` |
| 2 | validación contra el estado leído (tercero, período IVA, duplicados e invariantes) | `validarCompraContraEstado` |

### `js/inicio/dashboard.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 1 | utilidades de período y formato | `dashboardDinero`, `dashboardEscapar`, `dashboardFechaActual`, `dashboardPeriodoActual`, `dashboardPeriodoValido`, `dashboardDiasMes`, `dashboardRangoPeriodo`, `dashboardFormatearMes`, `dashboardEtiquetaPeriodo`, `dashboardEtiquetaCorta`, `dashboardEnRango`, `dashboardSumar`, `dashboardDesplazarPeriodo`, `dashboardPeriodoPrevio`, `dashboardPeriodoSiguiente`, `dashboardVariacion` |
| 2 | cálculo puro de la serie mensual (sin DOM) | `dashboardDisponibilidad`, `dashboardSerieMensual`, `dashboardComposicionResultado` |
| 3 | renderizado de cada bloque (solo cambia lo que recibió datos nuevos) | `dashboardTexto`, `dashboardRenderTendencia`, `dashboardRenderRanking`, `dashboardRenderActividad`, `dashboardActualizarVariacion`, `dashboardRenderKPI`, `dashboardRenderResultado`, `dashboardRenderIVA` |
| 4 | orquestación del período, datos y suscripción EDA | `dashboardElegirPeriodoInicial`, `dashboardCargarDatos`, `dashboardRenderPeriodo`, `dashboardRefrescarDesdeBD`, `dashboardSuscribirEDA`, `iniciarDashboard` |

### `js/depreciacion/depreciacion.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | orquestador del proceso Depreciación (docs/arquitectura/ARQUITECTURA_PROCESOS.md) | `registrarTelemetriaDepreciacion`, `registrarVerificacionDepreciacion` |
| 1 | servicio para otros procesos (Libro Diario e importación): metadatos PPE de una partida | `prepararMovimientoConDepreciacion` |
| 2 | contexto, persistencia y reversión | `crearContextoDepreciacion`, `eliminarDepreciacionesParaReemplazo`, `revertirSincronizacionDepreciacion` |
| 3 | las 5 fases de la sincronización | `fase1EntradaSincronizacionDepreciacion`, `fase2ValidarSincronizacionDepreciacion`, `fase3ProcesarSincronizacionDepreciacion`, `fase4PersistirSincronizacionDepreciacion`, `fase5VerificarSincronizacionDepreciacion` |
| 4 | caso de uso (bloqueo contable + telemetría) | `sincronizarDepreciacionAutomatica` |

### `js/depreciacion/depreciacion_calculo.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | cálculo de depreciación por línea recta (puro: no toca DOM, IndexedDB, eventos ni telemetría) | (declaraciones y sentencias) |
| 1 | calendario de línea recta | `calcularCuotaMensualCentavos`, `calcularCuotaPrimerPeriodoCentavos`, `construirCalendarioLineaRecta`, `generarCalendarioDepreciacion` |
| 2 | cálculo a fecha de corte (puro si fechaSistema se suministra) | `calcularDepreciacionAFecha` |
| 3 | partida consolidada por período y planificación idempotente | `obtenerCuotaVerificadaPorPeriodo`, `construirDetalleDepreciacionActivo`, `construirPartidaDepreciacionConsolidada`, `construirPeriodosEsperados`, `planificarDepreciacionesPendientes` |

### `js/depreciacion/depreciacion_contrato.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | contrato de depreciación (configuración PPE, fechas, metadatos del activo e identificación de partidas automáticas). Puro. | (declaraciones y sentencias) |
| 1 | configuración, conversión y fechas deterministas | `obtenerConfiguracionDepreciacion`, `esCuentaActivoFijo`, `depreciacionACentavos`, `depreciacionADolares`, `fechaDepreciacionValida`, `fechaUTCDesdeISO`, `ultimoDiaMesUTC`, `periodoISO`, `fechaSistemaLocalISO`, `resolverFechaCorteEfectiva`, `fechaCorteEfectivaDepreciacion`, `ultimoDiaPeriodoISO`, `periodoCerradoAFecha` |
| 2 | metadatos del activo y auxiliar PPE reconstruido desde movimientos | `construirMetadataActivoFijo`, `activoDesdeLineaMovimiento`, `extraerActivosFijosDesdeMovimientos` |
| 3 | identificación e idempotencia de partidas automáticas | `claveDepreciacionAutomatica`, `detallesDepreciacionMovimiento`, `movimientoCorrespondeDepreciacion`, `esMovimientoDepreciacionAutomatica`, `periodoDepreciacionMovimiento`, `numeroPartidaDepreciacion` |

### `js/depreciacion/depreciacion_ui.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | referencias, constantes, estado y telemetría | (declaraciones y sentencias) |
| 1 | entrada (lectura y normalización Zero-Trust) | `cargarActivosDepreciacion` |
| 3 | procesamiento (cálculo y transformación) | `dineroDepreciacion`, `fechaLocalDepreciacion`, `escaparDepreciacion`, `calcularFilasDepreciacionParaRender`, `calcularTotalesDepreciacion`, `construirHtmlFilaDepreciacion` |
| 4 | escritura y salida (persistencia, interfaz y eventos) | `prepararAniosDepreciacion`, `renderizarFilasDepreciacion`, `renderizarPortafolioDepreciacion`, `renderizarTotalesDepreciacion`, `renderizarDepreciacion` |
| 6 | orquestación y arranque (casos de uso, conexión de eventos e inicio) | `actualizarDepreciacionUI`, `contabilizarDepreciacionAlCorte`, `iniciarDepreciacionUI`, `refrescarDepreciacionDesdeEvento` |

### `js/depreciacion/depreciacion_validador.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | validador de depreciación (reglas y verificaciones triples puras; lanza Error con los mensajes de siempre) | (declaraciones y sentencias) |
| 1 | adquisición y datos mínimos para calcular | `validarDatosAdquisicionActivo`, `validarActivoParaCalculo` |
| 2 | triple verificación matemática independiente | `verificarNivel1FormulaDepreciacion`, `verificarNivel2InvariantesCalendario`, `verificarNivel3CorteDepreciacion`, `verificarCalculoDepreciacionTresNiveles` |
| 3 | cuentas, idempotencia y persistencia consolidada | `validarCuentasDepreciacion`, `firmaDetallesDepreciacion`, `movimientoConsolidadoCoincide`, `verificarPersistenciaConsolidada` |

### `js/diario/libro_diario.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | orquestador del proceso Libro Diario (docs/arquitectura/ARQUITECTURA_PROCESOS.md) | `actualizarTelemetriaMovimiento` |
| 1 | estado del proceso (edición en curso, catálogo y colección compartida) | `siguienteIdMovimiento`, `sugerirNumeroPartida`, `ordenarMovimientos`, `establecerPartidaEnEdicion`, `obtenerMovimientoEnEdicion`, `mapaCuentasDisponibles`, `esMovimientoAutomatico`, `obtenerPartidaActualizada`, `cargarJSON`, `prepararCuentas`, `prepararMovimientos` |
| 2 | validación y construcción (delegadas al validador y al contrato) | `validarDatosMovimiento`, `construirNuevoMovimiento` |
| 3 | persistencia, verificación redundante (relectura) y reversión | `fase4DecidirMovimiento`, `fase5VerificarMovimiento`, `verificarORevertir` |
| 4 | casos de uso; el evento EDA se publica solo después de verificar lo persistido | `publicarEventoPartida`, `guardarYVerificarMovimiento`, `actualizarYVerificarMovimiento`, `eliminarYVerificarMovimiento` |
| 5 | puntos de entrada del proceso (serializados con Web Locks; errores contenidos y trazados) | `ejecutarRegistroPartida`, `ejecutarEliminacionPartida`, `iniciarLibroDiario` |

### `js/diario/libro_diario_contrato.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | contrato de la partida del Libro Diario (funciones puras, sin DOM ni IndexedDB) | (declaraciones y sentencias) |
| 1 | tipos primitivos del contrato | `valorACentavos`, `fechaEsValida`, `calcularTotal`, `siguienteIdDe`, `esOrigenEditable`, `esOrigenAutomatico`, `lineaTieneContenido` |
| 2 | normalización de entrada (Zero-Trust: todo llega como texto) | `normalizarEntradaPartida`, `normalizarMovimientoExistente` |
| 3 | construcción determinista de la partida (misma entrada = mismo objeto) | `construirPartidaContable` |

### `js/diario/libro_diario_ui.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | capa de presentación del Libro Diario (DOM, formularios y mensajes). Sin reglas contables ni IndexedDB. | (declaraciones y sentencias) |
| 1 | formato y escape para la vista | `escaparTexto`, `escaparAtributo`, `convertirDinero`, `centavosADinero`, `mostrarFecha` |
| 2 | listado de partidas | `crearLineasPartida`, `crearMovimiento`, `actualizarResumen`, `filtrarMovimientos`, `mostrarMovimientos`, `activarAcordeones`, `eliminarPartida` |
| 3 | formulario de captura y edición | `opcionesCuentas`, `agregarLineaFormulario`, `numerarFilas`, `obtenerTotalesFormulario`, `actualizarTotalesFormulario`, `fechaLocalActual`, `configurarModoEdicionFormulario`, `reiniciarFormularioPartida`, `abrirFormularioMovimiento`, `cargarMovimientoEnFormulario`, `editarPartida`, `cerrarFormularioMovimiento`, `mostrarErrorFormulario` |
| 4 | entrada del usuario y respuesta visual | `recibirDatosMovimiento`, `registrarMovimiento`, `bloquearAccionesLibroDiario`, `mostrarErrorCargaLibroDiario` |

### `js/diario/libro_diario_validador.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | validador de partidas manuales (puro; dependencias inyectadas por contexto) | (declaraciones y sentencias) |
| 1 | composición Fail-Fast (la primera regla que falla detiene la evaluación) | `primerErrorPartida` |
| 2 | reglas de encabezado y unicidad | `validarEncabezadoPartida`, `validarUnicidadPartida` |
| 3 | reglas por línea (inventario, activo fijo, importes) | `validarLineaInventario`, `validarLineaActivoFijo`, `validarImportesLinea`, `validarLineaPartida` |
| 4 | balance y punto de entrada del validador | `validarBalancePartida`, `validarPartidaManual` |

### `js/diario/movimientos.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | referencias, constantes, estado y telemetría | (declaraciones y sentencias) |
| 1 | entrada (lectura y normalización Zero-Trust) | `fase1EntradaMovimientos` |
| 2 | validación (reglas Fail-Fast) | `fase2ValidarMovimientos` |
| 3 | procesamiento (cálculo y transformación) | `fase3ProcesarMovimientos` |
| 4 | escritura y salida (persistencia, interfaz y eventos) | `fase4DecidirMovimientos` |
| 5 | verificación y recuperación (relectura, controles y reversión) | `fase5VerificarMovimientos` |
| 6 | orquestación y arranque (casos de uso, conexión de eventos e inicio) | `sincronizarMovimientos` |

### `js/eventos/bus_eventos.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | referencias, constantes, estado y telemetría | (declaraciones y sentencias) |
| 4 | escritura y salida (persistencia, interfaz y eventos) | `despacharEventoContable`, `publicarEventoContable` |
| 6 | orquestación y arranque (casos de uso, conexión de eventos e inicio) | `suscribirEventoContable` |

### `js/eventos/proyeccion_contable.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | referencias, constantes, estado y telemetría | (declaraciones y sentencias) |
| 1 | entrada (lectura y normalización Zero-Trust) | `obtenerBalanzaProyectada` |
| 4 | escritura y salida (persistencia, interfaz y eventos) | `reconstruirProyeccionContable` |
| 6 | orquestación y arranque (casos de uso, conexión de eventos e inicio) | `iniciarProyeccionContable` |

### `js/eventos/routing_eventos.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | Contratos y paths del enrutamiento local. | (declaraciones y sentencias) |
| 1 | Entrada defensiva sin ejecutar consumidores. | `fase1EntradaRouting`, `paginaRoutingActual` |
| 2 | Contratos, cobertura y DAG: rechazo inmediato de configuración inválida. | `validarDAGRouting`, `visitar`, `verificarEnlacesRoutingEventos`, `fase2ValidarRouting` |
| 3 | Plan puro e inmutable: dependencias antes de consumidores. | `fase3ProcesarRouting`, `obtenerEstadoRoutingEventos` |
| 4 | Enlaces, ejecución serial, resiliencia y trazas persistidas. | `registrarConsumidorContable`, `errorTransitorioRouting`, `ejecutarConsumidorRouting`, `fase4EjecutarRouting`, `enrutarEventoContable`, `iniciarRoutingEventos` |

### `js/eventos/telemetria.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | telemetría, observabilidad y trazabilidad compartidas por los procesos (docs/arquitectura/ARQUITECTURA_PROCESOS.md) | (declaraciones y sentencias) |
| 1 | registro por proceso (una sola fuente de verdad en memoria) | `obtenerRegistroTelemetria` |
| 2 | registrar una fase; rechazada=true cuenta rechazo, false cuenta éxito, undefined solo avance | `registrarTelemetria` |
| 3 | observabilidad de solo lectura (copias; consultar en consola con obtenerEstadoTelemetria()) | `obtenerEstadoTelemetria` |
| 4 | trazado de un caso de uso completo (cuenta un éxito o un rechazo y relanza el error sin ocultarlo) | `trazarProcesoTelemetria` |

### `js/eventos/tipos_eventos.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | referencias, constantes, estado y telemetría | (declaraciones y sentencias) |
| 1 | entrada (lectura y normalización Zero-Trust) | `copiarDatosEvento` |
| 2 | validación (reglas Fail-Fast) | `validarEventoContable` |
| 3 | procesamiento (cálculo y transformación) | `crearIdEvento`, `crearEventoContable` |

### `js/graficos/graficos.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | referencias del módulo de visualización (docs/diseno/VISUALIZACION_BI.md) | (declaraciones y sentencias) |
| 1 | cálculos puros (escala, formato, variación y geometría) | `graficoRedondear`, `graficoNumeroAgradable`, `graficoEscala`, `graficoFormatoMoneda`, `graficoFormatoCompacto`, `graficoFormatoEje`, `graficoVariacion`, `graficoGeometriaColumnas`, `graficoRutaBarra`, `graficoPuntosSparkline` |
| 2 | renderizado atómico (solo se redibuja si cambian los datos o el ancho) | `graficoNodo`, `graficoRender`, `graficoLeyenda`, `graficoTabla` |
| 3 | componentes (columnas con tooltip, sparkline y ranking) | `graficoColumnas`, `graficoSparkline`, `graficoRanking` |

### `js/importacion/importador_partidas.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | referencias, constantes, estado y telemetría | `actualizarTelemetriaImportacion` |
| 1 | entrada (lectura y normalización Zero-Trust) | `fase1EntradaImportacion`, `recibirArchivoCSV` |
| 2 | validación (reglas Fail-Fast) | `fase2ValidarImportacion` |
| 3 | procesamiento (cálculo y transformación) | `fase3ProcesarImportacion` |
| 4 | escritura y salida (persistencia, interfaz y eventos) | `abrirImportador`, `cerrarImportador`, `mostrarMensajeImportacion`, `fase4DecidirImportacion`, `renderizarVistaPrevia` |
| 5 | verificación y recuperación (relectura, controles y reversión) | `fase5VerificarImportacion` |
| 6 | orquestación y arranque (casos de uso, conexión de eventos e inicio) | `importarPartidasConfirmadas` |

### `js/importacion/partidas_worker.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | referencias, constantes, estado y telemetría | `actualizarTelemetriaWorker` |
| 1 | entrada (lectura y normalización Zero-Trust) | `normalizarNombre`, `detectarSeparadorCSV`, `fase1EntradaWorker` |
| 2 | validación (reglas Fail-Fast) | `validarGrupo`, `fase2ValidarWorker` |
| 3 | procesamiento (cálculo y transformación) | `analizarCSVConSeparador`, `analizarCSV`, `fechaCalendarioValida`, `convertirFecha`, `convertirCentavos`, `agruparPorPartida`, `fase3ProcesarWorker` |
| 4 | escritura y salida (persistencia, interfaz y eventos) | `fase4DecidirWorker` |
| 5 | verificación y recuperación (relectura, controles y reversión) | `fase5VerificarWorker` |
| 6 | orquestación y arranque (casos de uso, conexión de eventos e inicio) | (declaraciones y sentencias) |

### `js/impuestos/f07.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 1 | entrada (lectura y normalización Zero-Trust) | `fase1EntradaCierreIVA` |
| 2 | validación (reglas Fail-Fast) | `validarDatosDTEF07`, `fase2ValidarCierreIVA` |
| 3 | procesamiento (cálculo y transformación) | `filtrarPorPeriodo`, `identificadorTributarioF07`, `importeF07`, `clasificacionRentaF07`, `filaF07Compra`, `filaF07VentaContribuyente`, `filaF07VentaConsumidorFinal`, `agruparVentasConsumidorFinalF07`, `generarCSVF07Verificado`, `generarCSVF07Compras`, `generarCSVF07VentasContribuyentes`, `generarCSVF07VentasConsumidorFinal`, `fase3ProcesarCierreIVA` |
| 4 | escritura y salida (persistencia, interfaz y eventos) | `fase4PersistirCierreIVA` |
| 5 | verificación y recuperación (relectura, controles y reversión) | `verificarImportesF07`, `verificarFilaF07`, `fase5VerificarCierreIVA` |
| 6 | orquestación y arranque (casos de uso, conexión de eventos e inicio) | `contabilizarCierreIVA` |

### `js/impuestos/impuestos_ui.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | referencias, constantes, estado y telemetría | (declaraciones y sentencias) |
| 1 | entrada (lectura y normalización Zero-Trust) | `recargarDatosImpuestos` |
| 3 | procesamiento (cálculo y transformación) | `dineroImpuesto`, `escaparImpuesto`, `periodoActual` |
| 4 | escritura y salida (persistencia, interfaz y eventos) | `bloquearBotonImpuesto`, `renderLibroCompras`, `renderLibroVentas`, `refrescarImpuestos` |
| 6 | orquestación y arranque (casos de uso, conexión de eventos e inicio) | `exportar`, `activarPestanaOperacion`, `editarCompraDesdeImpuestos`, `editarVentaDesdeImpuestos`, `eliminarCompraDesdeImpuestos`, `eliminarVentaDesdeImpuestos`, `cerrarIVA`, `iniciarImpuestos` |

### `js/impuestos/iva.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | referencias, constantes, estado y telemetría | (declaraciones y sentencias) |
| 1 | entrada (lectura y normalización Zero-Trust) | `normalizarFechaF07` |
| 3 | procesamiento (cálculo y transformación) | `ivaACentavos`, `ivaADolares`, `calcularIVACentavos`, `calcularIVA`, `resumirIVA`, `soloAlfanumerico`, `numeroF07`, `escaparCSVF07`, `construirCSVSinEncabezados` |
| 4 | escritura y salida (persistencia, interfaz y eventos) | `descargarTexto` |
| 5 | verificación y recuperación (relectura, controles y reversión) | `verificarCalculoIVATresNiveles`, `verificarResumenIVATresNiveles` |

### `js/inventario/inventario_contrato.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | contrato del inventario (método, cuentas, conversiones y forma del estado por SKU). Puro. | (declaraciones y sentencias) |
| 1 | conversión y normalización | `inventarioACentavos`, `inventarioADolares`, `normalizarSKU`, `normalizarTipoInventario` |
| 2 | forma del estado por SKU | `crearEstadoInventarioVacio`, `clonarEstadoInventario` |

### `js/inventario/inventario_costos.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | motor de costeo y orquestador de la proyección de inventario (docs/arquitectura/ARQUITECTURA_PROCESOS.md) | (declaraciones y sentencias) |
| 1 | costeo por promedio ponderado perpetuo (puro) | `calcularEntradaPorValor`, `calcularSalidaPorCantidad`, `ordenarMovimientosInventario`, `construirMapaInventarioDesdeMovimientos`, `prepararMovimientoConInventario` |
| 2 | proyección persistida (reconstrucción y resumen) | `reconstruirInventarioDesdeMovimientos`, `obtenerResumenInventario` |
| 4 | Inventario y partidas comparten la transacción del orquestador. | `cambiosInventarioDesdeMovimientos` |
| 5 | Relectura independiente del inventario completo. | `verificarInventarioDesdeMovimientos` |

### `js/inventario/inventario_ui.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | referencias, constantes, estado y telemetría | (declaraciones y sentencias) |
| 1 | entrada (lectura y normalización Zero-Trust) | `cargarResumenInventarioUI` |
| 3 | procesamiento (cálculo y transformación) | `dineroInventarioUI`, `escaparInventarioUI` |
| 4 | escritura y salida (persistencia, interfaz y eventos) | `actualizarInventarioUI` |
| 5 | verificación y recuperación (relectura, controles y reversión) | `verificarTotalesInventarioUI` |
| 6 | orquestación y arranque (casos de uso, conexión de eventos e inicio) | `refrescarInventarioDesdeEvento`, `iniciarInventarioUI` |

### `js/inventario/inventario_validador.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | validador del inventario (cantidades y triple verificación del estado; lanza Error con los mensajes de siempre) | (declaraciones y sentencias) |
| 1 | reglas y verificación | `validarCantidadInventario`, `verificarEstadoInventarioTresNiveles` |

### `js/contabilidad/motor_contable.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 2 | validación (reglas Fail-Fast) | `validarPartidaDoble` |
| 3 | procesamiento (cálculo y transformación) | `convertirACentavos`, `convertirADolares`, `obtenerClasificacionCuenta`, `calcularSaldoNatural`, `estaDentroDelPeriodo`, `generarSaldos`, `generarBalanzaComprobacion`, `sumarSaldoNaturalCentavos`, `generarEstadoResultados`, `generarBalanceGeneral` |
| 5 | verificación y recuperación (relectura, controles y reversión) | `verificarBalanzaTresNiveles`, `verificarEstadoResultadosTresNiveles`, `verificarBalanceGeneralTresNiveles` |

### `js/interfaz/nav.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 1 | entrada (contenedor del menú y página actual) | (declaraciones y sentencias) |
| 3 | procesamiento (íconos SVG estáticos y enlaces; sin datos externos) | (declaraciones y sentencias) |
| 4 | salida (menú con el enlace activo marcado con aria-current) | (declaraciones y sentencias) |

### `js/comercial/operaciones_resumen.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | referencias, constantes, estado y telemetría | (declaraciones y sentencias) |
| 1 | entrada (lectura y normalización Zero-Trust) | `opsObtenerPeriodoConsulta` |
| 2 | validación (reglas Fail-Fast) | `opsPeriodoValido` |
| 3 | procesamiento (cálculo y transformación) | `opsDinero`, `opsPeriodoActual`, `opsElegirPeriodo` |
| 4 | escritura y salida (persistencia, interfaz y eventos) | `opsCambiarTab`, `opsMostrarError`, `opsRefrescarListados` |
| 6 | orquestación y arranque (casos de uso, conexión de eventos e inicio) | `opsRefrescarResumen`, `opsSeleccionarPeriodo`, `opsRefrescarConsultas` |

### `js/reportes/reportes.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | visor de reportes financieros (interfaz y orquestación). La estructura vive en reportes_estructura.js. | (declaraciones y sentencias) |
| 1 | utilidades de la vista | `bloquearGeneracionReporte`, `verificarReporteAntesDeRender`, `formatearDineroReporte`, `escaparTextoReporte`, `hoyReporte`, `nombresCuentasReporte`, `cargarJSONReporte`, `asegurarDatosReportes` |
| 2 | documento del reporte (tabla con jerarquía, subtotales y doble subrayado final) | `crearCeldaImporteReporte`, `crearFilaReporte`, `renderizarDocumentoReporte` |
| 3 | detalle por cuenta (Libro Diario de la cuenta seleccionada) | `movimientoEnPeriodoReporte`, `obtenerLineasCuentaReporte`, `cerrarDetalleCuentaReporte`, `crearDetalleCuentaReporte`, `alternarDetalleCuentaReporte`, `eliminarOperacionDesdeReporte`, `activarDetalleCuentaReporte` |
| 4 | cifras clave, período y cada reporte | `actualizarResumenReporte`, `detalleComparativoReporte`, `actualizarPeriodoReporte`, `validarPeriodoReporte`, `prepararVistaEstado`, `mostrarMensajeReporte`, `titulosColumnasReporte`, `estructurarReporteSegunTipo`, `mostrarBalanza`, `mostrarEstadoResultados`, `mostrarBalanceGeneral` |
| 5 | filtros, generación y acciones (descargar Excel o CSV, imprimir) | `configurarInterfazReporte`, `aplicarPresetReporte`, `rangoComparativoActualReporte`, `generarReporteConDatos`, `mostrarReporteCalculado`, `mostrarReporteDesdeProyeccion`, `generarReporteActualizado`, `seleccionarReporte`, `exportarReporteCSV`, `hojaReporteParaDescarga`, `descargarReporteExcel`, `iniciarReportes`, `refrescarReportesDesdeEvento` |

### `js/reportes/reportes_descarga.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | descarga de reportes en Excel (.xlsx) sin librerías externas | (constantes: tipo MIME, estilos, tabla CRC-32) |
| 1 | validación de entrada (nombre de hoja, texto XML y estructura) | `escaparXMLReporte`, `nombreHojaXLSXReporte`, `validarHojasXLSXReporte` |
| 2 | celdas y hoja (cifras como números) | `letraColumnaReporte`, `celdaTextoXLSXReporte`, `celdaNumeroXLSXReporte`, `estiloImporteXLSXReporte`, `valorNumericoXLSXReporte`, `hojaXLSXReporte` |
| 3 | libro de Excel (partes del paquete Office Open XML) | `estilosXLSXReporte`, `construirArchivosXLSXReporte` |
| 4 | empaquetado ZIP sin compresión con CRC-32 | `crc32Reporte`, `empaquetarZIPReporte`, `construirXLSXReporte` |
| 5 | escritura (descarga) y verificación del paquete | `nombreArchivoReporte`, `verificarXLSXReporte`, `descargarXLSXReporte` |

### `js/reportes/reportes_estructura.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | estructura de presentación de los reportes financieros (pura: sin DOM, IndexedDB ni eventos) | (declaraciones y sentencias) |
| 1 | fechas, períodos predefinidos y período comparativo | `centavosReporte`, `fechaUTCReporte`, `isoReporte`, `finDeMesReporte`, `inicioDeMesReporte`, `restarAniosReporte`, `rangoPresetReporte`, `rangoComparativoReporte`, `fechaLargaReporte`, `etiquetaRangoReporte`, `etiquetaColumnaReporte` |
| 2 | formato contable y variaciones | `formatoContableReporte`, `formatoPorcentajeReporte`, `variacionReporte` |
| 3 | renglones por grupo del catálogo (cuenta padre XX00) y comparación | `renglon`, `renglonesCuentasReporte`, `completarComparacionReporte` |
| 4 | estados financieros | `estructurarEstadoResultadosReporte`, `estructurarBalanceGeneralReporte`, `estructurarBalanzaReporte`, `columnasComparativasReporte` |
| 5 | exportación CSV (separador ; con encabezados, cifras sin formato de moneda) | `valorCeldaReporte`, `estructuraACSVReporte` |

### `js/ventas/ventas.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | orquestador del proceso Ventas (docs/arquitectura/ARQUITECTURA_PROCESOS.md) | (declaraciones y sentencias) |
| 1 | las 5 fases del proceso | `fase1EntradaVenta`, `fase2ValidarVenta`, `fase3ProcesarVenta`, `fase4PersistirVenta`, `fase5VerificarVenta` |
| 2 | casos de uso (bloqueo contable + trazado de telemetría) | `registrarVenta`, `editarVenta`, `importarVentas` |

### `js/ventas/ventas_contrato.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | contrato de la venta (cuentas, tipo de cliente, normalización, resumen y construcción determinista). Sin DOM ni IndexedDB. | (declaraciones y sentencias) |
| 1 | normalización Zero-Trust de la entrada | `normalizarTipoCliente`, `tipoDTEVenta`, `normalizarEntradaVenta`, `normalizarLineaVentaParaVista` |
| 2 | resumen matemático y construcción de registro + partida | `calcularResumenVenta`, `construirVenta` |

### `js/ventas/ventas_ui.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | referencias, constantes, estado y telemetría | (declaraciones y sentencias) |
| 1 | entrada (lectura y normalización Zero-Trust) | `obtenerLineasVentaUI` |
| 3 | procesamiento (cálculo y transformación) | `dineroVenta`, `escaparVenta`, `fechaLocalISOVenta` |
| 4 | escritura y salida (persistencia, interfaz y eventos) | `bloquearBotonVenta`, `llenarClientes`, `llenarProductos`, `actualizarCliente`, `nuevaFilaVenta`, `actualizarTotalesVenta`, `refrescarInventarioVenta`, `refrescarVentas`, `restablecerFormularioVenta`, `iniciarEdicionVentaUI` |
| 6 | orquestación y arranque (casos de uso, conexión de eventos e inicio) | `eliminarVentaUI`, `guardarVentaUI`, `importarVentasUI`, `iniciarVentas` |

### `js/ventas/ventas_validador.js`

| Fase | Bloque | Funciones |
|---|---|---|
| 0 | validador de ventas (reglas puras; lanza Error con el mismo mensaje de siempre) | (declaraciones y sentencias) |
| 1 | reglas de línea, existencias y verificaciones triples | `validarLineaVenta`, `validarExistenciaVenta`, `verificarResumenVentaTresNiveles`, `verificarVentaConstruidaTresNiveles` |
| 2 | validación contra el estado leído (cliente, período IVA, duplicados, stock e invariantes) | `validarVentaContraEstado` |
