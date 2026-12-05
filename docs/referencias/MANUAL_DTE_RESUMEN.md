# Manual DTE — versión resumida

Resumen del *Manual básico de DTE* (borrador técnico-académico), ampliado con NIIF para las PYMES y legislación tributaria de El Salvador. Versión completa: [MANUAL_DTE_COMPLETO.md](MANUAL_DTE_COMPLETO.md). Es material de estudio: antes de aplicarlo a un caso real, contrastalo con los textos oficiales vigentes y con los esquemas JSON de la DGII.

## 1. Qué es un DTE

Un Documento Tributario Electrónico es el documento tributario **generado, firmado y transmitido** electrónicamente a la Administración Tributaria que **cuenta con sello de recepción** (Código Tributario, art. 119-B). Los arts. 119-A al 119-H se incorporaron con el **Decreto Legislativo No. 487** (30 de agosto de 2022; Diario Oficial No. 175, Tomo 436, 20 de septiembre de 2022).

- **Emisión** (art. 119-C): generación y firma, transmisión para obtener el sello y entrega al receptor. El DTE se tiene por emitido cuando recibe el sello.
- **Sello de recepción** (art. 119-D): confirma la recepción, no valida la operación.
- **Invalidación** (art. 119-E): los errores que no afectan la operación se corrigen con un evento de invalidación y un documento nuevo; los ajustes de monto, con notas de crédito o débito.
- **Contingencia** (art. 119-F): si no se puede transmitir por fuerza mayor, se informa con un evento de contingencia y luego se transmiten los documentos.
- **Identificación:** cada DTE se individualiza por su **código de generación**; no necesita autorización de numeración correlativa.

### Elementos generales

| Elemento | Función |
|---|---|
| Código de generación | Identifica de forma única el DTE |
| Número de control | Consecutivo definido por la Administración Tributaria |
| Emisor y receptor | Datos de quien emite y de quien recibe |
| Cuerpo y resumen | Detalle de la operación y totales |
| Sello de recepción | Constancia de recepción de la Administración Tributaria |

## 2. DTE del manual

### Comprobante de Donación Electrónico (CDE), art. 119-G literal j)
Debe incluir:
- código de generación y número de control;
- datos del donatario, con su **número de resolución de calificación como sujeto excluido del Impuesto sobre la Renta**;
- datos del donante;
- monto donado, descripción de bienes o servicios, y valor unitario y total (en servicios, el costo en que incurrió el donante);
- fecha y hora de generación.

Ejemplos: efectivo $500.00; bienes 20 × $10.00 = $200.00; servicio con costo de $300.00.

### Factura de Exportación Electrónica (FEXE), art. 119-G literal c)
- Identificación del adquirente extranjero: pasaporte, documento de identidad o registro fiscal de su país.
- Descripción de bienes o servicios, precio unitario, cantidad y total.
- Tasa del impuesto aplicable a exportaciones (0 %) y demás datos que exija el comercio internacional y la normativa aduanera.

### Otros
- **CCF:** a contribuyentes inscritos (art. 107).
- **Factura:** a consumidores finales; si el monto es igual o mayor a tres salarios mínimos mensuales, debe identificar al adquirente.

## 3. Procedimiento para incorporar un DTE al sistema

1. Identificar el tipo de DTE.
2. Revisar la base legal.
3. Obtener el JSON Schema y el manual técnico vigentes.
4. Crear el modelo interno.
5. Validar los datos.
6. Generar el JSON.
7. Firmar y transmitir.
8. Procesar la respuesta y guardar el sello.
9. Conservar el documento.

## 4. Conservación y trazabilidad

- Los DTE se conservan **diez años** desde su generación, garantizando consulta e integridad, y también sus representaciones gráficas (art. 147). Hacienda no está obligada a guardarlos.
- Conviene guardar: JSON del DTE, código de generación, número de control, fecha y hora, estado, sello de recepción y representación gráfica.
- Hacienda verifica un DTE en «Consulte su DTE» con la **fecha de generación** y el **código de generación** (Manual F-07 V14, enero de 2025).

## 5. Marco contable: NIIF para las PYMES

Obligatoria en El Salvador desde 2011 (CVPCPA; versión 2015 ratificada con la Resolución No. 462 de 2021). La tercera edición del IASB (2025) rige desde el 1 de enero de 2027, sujeta a lo que resuelva el CVPCPA. El DTE es la evidencia; la NIIF dice cuándo y por cuánto se registra.

| Sección | Aplicación |
|---|---|
| 2 | Devengo: se registra cuando ocurre la operación, no cuando se cobra |
| 3 | Estados financieros con presentación razonable |
| 10 | Políticas contables documentadas; las correcciones tributarias se hacen con DTE de ajuste |
| 11 | Cuentas por cobrar y por pagar al precio de la transacción |
| 13 | Inventarios: PEPS o promedio ponderado (no UEPS); el IVA crédito fiscal no es costo |
| 17 | Depreciación según vida útil y valor residual |
| 23 | Ingreso sin IVA (2015: riesgos y ventajas; 2025: transferencia del control) |
| 24 | Solo subvenciones del gobierno; las donaciones privadas se tratan por política contable |
| 29 | Diferencias entre la base contable y la fiscal |
| 30 | Exportaciones en otra moneda al tipo de cambio de la fecha |

## 6. Normativa tributaria relevante

| Disposición | Resumen |
|---|---|
| CT art. 107 | Emitir CCF a contribuyentes y Factura a consumidores finales |
| CT arts. 139–140 | Contabilidad formal con documentación de respaldo (atraso máximo de dos meses) y registros especiales |
| CT art. 141 | Libros de IVA diarios y cronológicos (atraso máximo de 10 días hábiles), con el código de generación |
| CT arts. 142–143 | Registro de inventarios y métodos de valuación; cambiar de método requiere autorización |
| CT art. 147 | Conservación por diez años, incluidos los DTE |
| CT arts. 199 y 206 | Solo se deduce con DTE con sello de recepción; los documentos no transmitidos se presumen ingresos gravados |
| CT art. 239 | a) No emitir o no entregar: 50 % (mínimo 2 salarios mínimos mensuales). b) Emitir sin requisitos formales: 30 % (mínimo 2) |
| CT art. 239-A | DTE: no emitir, 50 %; sin requisitos del art. 119-G o mal transmitido, 30 %; **no transmitir, 100 % (mínimo 9)**; representación gráfica omitida o mal hecha, 30 %; eventos de contingencia o invalidación y normativa, 9 salarios mínimos mensuales |
| LIVA arts. 54 y 64 | Tasa del 13 %; impuesto = débito fiscal − crédito fiscal |
| LIVA arts. 74–76 | Exportaciones con tasa 0 %; el crédito fiscal se deduce o se pide su reintegro |
| LIVA art. 94 | Declarar y pagar en los primeros 10 días hábiles del mes siguiente |
| LISR arts. 30 y 30-A | Depreciación máxima: edificaciones 5 %, maquinaria 20 %, vehículos 25 %, otros bienes muebles 50 %, software 25 % |
| LISR art. 32 num. 4 | Donaciones deducibles hasta el 20 % de la renta neta, a entidades calificadas |

## 7. Registro contable por tipo de DTE

| DTE | Registro sugerido |
|---|---|
| CCF emitido | Debe cuentas por cobrar $113.00 / Haber ventas $100.00 e IVA débito $13.00 |
| CCF recibido | Debe inventario o gasto e IVA crédito / Haber proveedores |
| Factura | Se separa el ingreso sin IVA y el débito fiscal incluido en el precio |
| FEXE | Debe cuentas por cobrar del exterior / Haber ventas de exportación (sin débito fiscal) |
| CDE donante | Debe gasto por donación / Haber caja o inventario (al costo); deducible hasta el límite legal |
| CDE donatario | Registra lo recibido según su política contable |

## 8. Diferencias entre NIIF y normativa tributaria

- **Inventarios:** la NIIF solo admite PEPS o promedio ponderado; el art. 143 del CT admite más métodos. El promedio ponderado sirve para ambos.
- **Depreciación:** la NIIF usa la vida útil; la LISR fija tasas máximas. El exceso se ajusta en la declaración de renta.
- **Donaciones:** la NIIF reconoce todo el gasto; la LISR limita la deducción al 20 %.
- **Ingresos:** el devengo y el hecho generador del IVA suelen coincidir, pero pueden diferir (por ejemplo, con anticipos).

## 9. Relación con este sistema

| Regla | Dónde se aplica |
|---|---|
| IVA 13 % en centavos | `js/impuestos/iva.js` |
| Libros de IVA, cierre y anexos F07 | Operaciones › IVA ([decisiones F07](F07_MANUAL_APORTADO.md)) |
| Código de generación, número de control y sello | Capturados aparte de la referencia interna |
| Promedio ponderado | `js/inventario/inventario_costos.js` |
| Tasas máximas de depreciación (5/20/25/50 %) | `js/depreciacion/depreciacion_contrato.js` |
| Estados financieros, Excel y CSV | Reportes |

Los datos viven en el navegador (IndexedDB): para cumplir los diez años del art. 147 hace falta un respaldo externo.

## Fuentes

- Decreto Legislativo No. 487, Diario Oficial No. 175, Tomo 436, 20 de septiembre de 2022 (copia aportada por el usuario).
- Código Tributario (DL 230, 2000) y sus reformas; art. 239 según el texto aportado por el usuario.
- DGII, Manual F-07 V14 (enero de 2025), `700-DGII-MN-2021-26031.pdf`.
- Ley del IVA (DL 296, 1992) y Ley de Impuesto sobre la Renta (DL 134, 1991), con sus reformas.
- IASB, NIIF para las PYMES (2015 y tercera edición de 2025); CVPCPA, Resolución No. 462 (2021).
