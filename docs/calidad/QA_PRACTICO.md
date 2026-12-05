# QA desde VS Code

Requisito: Node.js 24.8 o posterior. No requiere otro IDE ni pegar código en la consola del navegador.

En la terminal PowerShell de VS Code, ubicada en la carpeta del proyecto:

```powershell
npm.cmd ci
npm.cmd run qa
```

`ci` instala las dependencias fijadas en `package-lock.json`; se repite al cambiar esas dependencias. Para las siguientes demostraciones basta `npm.cmd run qa`. En Linux/macOS se puede usar `npm`.

El comando comprueba la sintaxis, ejecuta 85 pruebas unitarias sobre los archivos reales de IVA, motor contable, gráficos, cálculos del panel, estructura y descarga en Excel de reportes, los cinco procesos (Libro Diario, Compras, Ventas, Depreciación e Inventario) y la estructura del pipeline de cada archivo, 17 pruebas estáticas del HTML5 (una por pantalla, nota global y controles del evaluador; ver [QA estático HTML5](QA_ESTATICO_HTML5.md)) y 52 pruebas de integración y flujos funcionales en navegador: 154 en total. Después abre `reportes-qa/index.html` en el navegador predeterminado. No necesitás abrir Live Server. Usa un servidor temporal y bases IndexedDB aisladas de tus datos.

Utiliza Chromium instalado o Edge/Chrome detectado. Si falta navegador, descarga Chromium mediante Playwright; esa primera preparación requiere conexión. También puede prepararse con `npm.cmd run qa:preparar`. Para elegir un ejecutable, definir `CHROMIUM_PATH` con su ruta completa.

## Qué mostrar

1. Ejecutar `npm.cmd run qa` y mostrar el resultado de la terminal.
2. Mostrar los casos aprobados/fallidos y la cobertura en el HTML.
3. Mostrar fecha, identificador de ejecución y commit para identificar la evidencia.
4. Desplegar los casos y la explicación de cobertura; guardar el reporte como PDF si necesitás evidencia.

El HTML incluye enlaces a JSON y registros. Cada ejecución conserva su propia carpeta (se guardan las últimas 5; las más antiguas se eliminan solas); el último reporte se actualiza incluso si la ejecución queda bloqueada. `npm.cmd run qa:abrir` vuelve a abrir el último reporte. `npm.cmd test` ejecuta lo mismo sin abrir el navegador.

## Criterios de aprobación automática

- Sintaxis válida en todos los archivos `js/**/*.js`.
- Al menos 83 casos unitarios, 17 estáticos HTML5 y 52 de integración; ninguno fallido, omitido o pendiente.
- HTML5: 0 defectos críticos y 0 mayores por archivo, y nota global ≥ 9,0.
- Por cada archivo medido: líneas ≥90%, ramas ≥90% y funciones 100%.
- El proceso devuelve código 0 si aprueba; devuelve 1 ante fallo, prerrequisito ausente, cobertura insuficiente o salida inválida.

La cobertura solo mide `js/impuestos/iva.js` y `js/contabilidad/motor_contable.js`, mediante V8 y las pruebas unitarias; no significa que todo el ERP tenga esa cobertura. La regresión es la repetición de los casos existentes. El reporte muestra únicamente pruebas automáticas con datos de ejemplo, sin formulario de evaluación manual. La conciliación de tus documentos reales no forma parte de esas pruebas. Estos umbrales son criterios del proyecto, no una garantía de calificación ni un estándar universal.

Para comprobar el mecanismo del reporte ante fallos:

```powershell
node --test tests/qa.test.cjs
```

Este control provoca fallos y omisiones dentro de procesos aislados y comprueba que sean rechazados. No modifica el sistema. El reporte HTML es estático y no depende de servicios externos. Las carpetas `node_modules/` y `reportes-qa/` quedan fuera de Git. La aplicación sigue funcionando sin npm en producción.

Si PowerShell muestra un bloqueo de `npm.ps1`, usá los comandos `npm.cmd` indicados. Si no se abre el reporte automáticamente, abrí `reportes-qa/index.html` desde el explorador de archivos. No borres los datos del navegador para ejecutar estas pruebas.
