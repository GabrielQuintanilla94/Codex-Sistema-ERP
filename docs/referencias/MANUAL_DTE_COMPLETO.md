# Manual básico de DTE — documento completo

Versión completa del manual de normativas del sistema: Documentos Tributarios Electrónicos (DTE), NIIF para las PYMES y legislación tributaria de El Salvador. Para una lectura rápida, ver el [resumen](MANUAL_DTE_RESUMEN.md).

Verificado contra el Decreto Legislativo No. 487 (Diario Oficial No. 175, Tomo 436, 20 de septiembre de 2022), el texto del art. 239 del Código Tributario y el Manual F-07 V14 de la DGII, aportados por el usuario.

## Nota de alcance

Este documento es un borrador técnico-académico. Las estructuras de cada DTE deben validarse siempre contra la versión vigente del JSON Schema, manuales y normativa publicados por la Dirección General de Impuestos Internos (DGII).

Las secciones sobre NIIF para las PYMES y legislación tributaria resumen las disposiciones aplicables a diciembre de 2026 con fines académicos. Antes de usarlas en un caso real, deben contrastarse con los textos oficiales consolidados y con las resoluciones vigentes del CVPCPA y de la DGII.

## Objetivo

Explicar de forma sencilla qué es un Documento Tributario Electrónico (DTE), cómo se documentan las donaciones de efectivo, bienes y servicios, cómo funciona la Factura de Exportación Electrónica y qué procedimiento general debe seguirse para incorporar un nuevo tipo de DTE dentro de un sistema informático.

## ¿Qué es un DTE?

Los Documentos Tributarios Electrónicos son documentos fiscales emitidos en formato electrónico conforme al Código Tributario y a las especificaciones técnicas establecidas por la Administración Tributaria.

El Ministerio de Hacienda informó que el Decreto Legislativo No. 487, de 30 de agosto de 2022, incorporó al Código Tributario los artículos 119-A al 119-H y otras reformas relacionadas con la Facturación Electrónica y los DTE.

> «Los Documentos Tributarios Electrónicos deberán cumplir con los siguientes requisitos» — Código Tributario, art. 119-G.

La normativa de la DGII reconoce, entre otros, la Factura Electrónica, el Comprobante de Crédito Fiscal Electrónico, la Factura de Exportación Electrónica y el Comprobante de Donación Electrónico.

## Elementos generales de un DTE

| **Elemento**         | **Función**                                                                                         |
|----------------------|-----------------------------------------------------------------------------------------------------|
| Código de generación | Identifica de forma única el DTE.                                                                   |
| Número de control    | Identificador consecutivo definido conforme a las especificaciones de la Administración Tributaria. |
| Emisor               | Datos del contribuyente que genera el documento.                                                    |
| Receptor             | Datos de quien recibe el documento, cuando corresponda.                                             |
| Cuerpo del documento | Detalle de bienes, servicios u operación documentada.                                               |
| Resumen              | Totales y datos económicos del documento.                                                           |
| Sello de recepción   | Dato asociado a la recepción del DTE por la Administración Tributaria.                              |

## Comprobante de Donación Electrónico (CDE)

El Comprobante de Donación Electrónico documenta las donaciones recibidas por las entidades que corresponda. El artículo 119-G del Código Tributario contiene requisitos específicos para este DTE.

> «Incluir el código de generación único del documento electrónico» — Código Tributario, art. 119-G, literal j).

> «Número de control consecutivo del documento conforme lo establezca la Administración Tributaria» — art. 119-G, literal j).

### 1 Información del donatario y del donante

El documento debe identificar a la entidad que recibe la donación y a la persona o entidad que la realiza. La norma contempla datos como nombre o razón social, actividad, dirección e identificación tributaria o personal, según corresponda.

### 2 Donación de efectivo

Cuando la donación consiste en dinero, debe registrarse el monto efectivo de la donación.

**Ejemplo: Donación en efectivo por \$500.00.**

### 3 Donación de bienes o productos

Cuando la donación consiste en bienes, deben describirse los productos y consignarse los valores requeridos.

| **Producto**         | **Cantidad** | **Valor unitario** | **Valor total** |
|----------------------|--------------|--------------------|-----------------|
| Paquete de alimentos | 20           | \$10.00            | \$200.00        |

### 4 Donación de servicios

Cuando la donación consiste en un servicio, debe describirse el servicio y registrarse el costo en que haya incurrido el donante.

**Ejemplo: Servicio de mantenimiento de equipo; costo incurrido: \$300.00.**

> «El monto efectivo de la donación, la descripción de los bienes o servicios donados...» — Código Tributario, art. 119-G, literal j).

La DGII también dispone de procedimientos y formatos específicos para la información de donaciones. En el caso de documentos electrónicos, sus manuales utilizan el Código de Generación y el Sello de Recepción como identificadores relevantes para la declaración o carga de información.

## Factura de Exportación Electrónica (FEXE)

La Factura de Exportación Electrónica documenta operaciones de exportación y forma parte de los DTE reconocidos por la normativa de la DGII.

### 1 Datos del receptor extranjero

Debido a que el receptor puede encontrarse fuera de El Salvador, el documento debe permitir información de identificación extranjera, como pasaporte, documento de identificación o registro fiscal del país de domicilio.

> «El número de pasaporte o documento de identificación personal» — Código Tributario, art. 119-G.

### 2 Detalle de los bienes o servicios

El detalle debe permitir identificar claramente los bienes o servicios exportados, así como su cantidad, precio unitario y total de la operación.

> «el precio unitario, cantidad y monto total de la operación» — Código Tributario, art. 119-G.

### 3 Información comercial y tributaria

La Factura de Exportación puede contener información adicional exigida por la operación internacional, la normativa aduanera y las especificaciones de la DGII. Por ello, la implementación técnica debe basarse en la versión vigente del esquema correspondiente.

## Procedimiento para incorporar un nuevo DTE al sistema

**1. Identificar el tipo de DTE.** Determinar qué documento se desea incorporar y para qué operación se utilizará.

**2. Revisar la base legal.** Consultar el Código Tributario y las disposiciones específicas aplicables al documento.

**3. Obtener la estructura técnica.** Usar el JSON Schema y manual técnico vigente publicado por la DGII.

**4. Crear el modelo interno.** Representar en el sistema las secciones y campos exigidos por el esquema.

**5. Validar datos.** Comprobar campos obligatorios, tipos de datos, totales y reglas particulares del DTE.

**6. Generar el JSON.** Construir el documento electrónico conforme al esquema vigente.

**7. Firmar y transmitir.** Aplicar el procedimiento técnico definido por la Administración Tributaria.

**8. Procesar la respuesta.** Guardar estado, sello de recepción y demás datos de trazabilidad.

**9. Conservar el documento.** Mantener el DTE disponible para consulta e integridad documental.

## Flujo general

```text
Identificar operación
   ↓
Seleccionar tipo de DTE
   ↓
Validar requisitos legales
   ↓
Aplicar JSON Schema
   ↓
Generar DTE
   ↓
Firmar y transmitir
   ↓
Recibir respuesta / sello
   ↓
Conservar y consultar
```

## Conservación y trazabilidad

El sistema debe conservar los elementos necesarios para demostrar la existencia, integridad y trazabilidad del DTE.

> «Los Documentos Tributarios Electrónicos deberán conservarse por los contribuyentes» — Código Tributario, art. 147 reformado.

Como mínimo, conviene conservar:

- JSON del DTE

- Código de generación

- Número de control

- Fecha y hora

- Estado

- Sello de recepción

- Representación gráfica, cuando corresponda

El Ministerio de Hacienda permite verificar un DTE ya transmitido en la opción «Consulte su DTE» del sitio de Facturación Electrónica, con dos datos: la fecha de generación y el código de generación (Manual F-07 V14, sección XV). Por eso el sistema debe guardar ambos datos exactamente como figuran en el DTE.

## Marco contable: NIIF para las PYMES

En El Salvador, el Consejo de Vigilancia de la Profesión de Contaduría Pública y Auditoría (CVPCPA) estableció la NIIF para las PYMES como marco para preparar los estados financieros de las entidades que no cotizan en bolsa, con aplicación obligatoria desde los ejercicios iniciados el 1 de enero de 2011. Con la Resolución No. 462 (marzo de 2021) ratificó la versión 2015 de la norma en español.

El IASB publicó en febrero de 2025 la tercera edición de la NIIF para las PYMES, vigente para los períodos que inicien a partir del 1 de enero de 2027 y con aplicación anticipada permitida. Su uso en el país depende de lo que resuelva el CVPCPA.

El DTE y la NIIF cumplen funciones distintas: el DTE prueba la operación ante la Administración Tributaria; la NIIF indica cuándo y por qué monto se reconoce en la contabilidad. Un DTE válido no reemplaza el juicio contable, y un registro contable correcto no sustituye los requisitos tributarios del documento.

| **Sección**                                                  | **Aplicación a los DTE y al sistema**                                                                                                                                                                                                                                                                                                            |
|--------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Sección 2 — Conceptos y principios generales**             | Base de acumulación (devengo): la operación se registra cuando ocurre, con el DTE como evidencia, y no cuando se cobra o se paga.                                                                                                                                                                                                                |
| **Sección 3 — Presentación de estados financieros**          | Presentación razonable. La balanza, el estado de resultados y el balance general se generan desde partidas respaldadas por documentos.                                                                                                                                                                                                           |
| **Sección 10 — Políticas contables, estimaciones y errores** | La entidad documenta sus políticas (método de costo de inventarios, vidas útiles). Una operación ya documentada se corrige con los DTE de ajuste previstos en la normativa (por ejemplo, nota de crédito o nota de débito), sin alterar el DTE original.                                                                                         |
| **Sección 11 — Instrumentos financieros básicos**            | Las cuentas por cobrar y por pagar que nacen de un CCF, una Factura o una FEXE se miden al precio de la transacción.                                                                                                                                                                                                                             |
| **Sección 13 — Inventarios**                                 | El costo incluye el precio de compra, aranceles y otros impuestos no recuperables; el IVA crédito fiscal recuperable no forma parte del costo. Fórmulas permitidas: PEPS o costo promedio ponderado; no se permite UEPS. Los inventarios se miden al menor entre el costo y el precio de venta estimado menos los costos de terminación y venta. |
| **Sección 17 — Propiedades, planta y equipo**                | Costo menos depreciación acumulada. La depreciación se calcula según la vida útil y el valor residual estimados, empieza cuando el activo está disponible para su uso, y ambos se revisan si hay indicios de cambio.                                                                                                                             |
| **Sección 23 — Ingresos de actividades ordinarias**          | Versión 2015: la venta de bienes se reconoce cuando se transfieren los riesgos y ventajas. Tercera edición (2025): modelo de cinco pasos basado en la transferencia del control. En ambos casos el ingreso se mide sin IVA, porque el débito fiscal es una obligación con el Estado.                                                             |
| **Sección 24 — Subvenciones del gobierno**                   | Solo aplica a ayudas del gobierno. Las donaciones privadas no tienen una sección específica: la entidad define su política con la Sección 10 y los conceptos de la Sección 2.                                                                                                                                                                    |
| **Sección 29 — Impuesto a las ganancias**                    | Reconoce las diferencias entre la base contable y la fiscal; por ejemplo, depreciación contable distinta de los porcentajes del art. 30 de la Ley de Renta, o donaciones que exceden el límite deducible.                                                                                                                                        |
| **Sección 30 — Conversión de la moneda extranjera**          | La moneda funcional en El Salvador es normalmente el dólar. Si una exportación se factura en otra moneda, se registra al tipo de cambio de la fecha de la operación, y la diferencia al cobrar va a resultados.                                                                                                                                  |

## Código Tributario y leyes tributarias relacionadas

Además de los artículos 119-A al 119-H, otras disposiciones del Código Tributario (CT), de la Ley del IVA (LIVA) y de la Ley de Impuesto sobre la Renta (LISR) determinan cómo se emiten, registran y conservan los DTE.

| **Disposición**              | **Qué exige y cómo se relaciona con los DTE**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
|------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **CT, art. 107**             | Obligación de emitir y entregar documentos: Comprobante de Crédito Fiscal a contribuyentes inscritos y Factura a consumidores finales. Con la facturación electrónica, estos documentos se emiten como DTE.                                                                                                                                                                                                                                                                                                                  |
| **CT, arts. 119-A al 119-H** | Régimen de los DTE. El DTE se tiene por emitido cuando la Administración Tributaria otorga el sello de recepción (art. 119-C); el sello no valida la operación, solo su recepción (art. 119-D). Los errores que no afectan la operación se corrigen con un evento de invalidación y un nuevo documento (art. 119-E); los ajustes de monto, con notas de crédito o débito. El art. 119-F regula la contingencia y el art. 119-G los requisitos de cada DTE.                                                                   |
| **CT, art. 139**             | Contabilidad formal: libros autorizados, método generalmente aceptado y documentación de respaldo, con un atraso máximo de dos meses. Los DTE emitidos y recibidos son esa documentación.                                                                                                                                                                                                                                                                                                                                    |
| **CT, art. 140**             | Registros especiales exigidos por la ley, llevados de forma independiente de la contabilidad formal.                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **CT, art. 141**             | Libros de Compras y de Ventas para el control del IVA. Según la reforma del Decreto 487, las anotaciones son diarias y en orden cronológico, con un atraso máximo de diez días hábiles, y deben incluir el Código de Generación de los DTE emitidos o recibidos.                                                                                                                                                                                                                                                             |
| **CT, arts. 142 y 142-A**    | Registro de control de inventarios para quienes transfieren bienes muebles, con inventario físico al inicio y al cierre del ejercicio. El art. 142-A detalla los requisitos del registro.                                                                                                                                                                                                                                                                                                                                    |
| **CT, art. 143**             | Métodos de valuación de inventarios: costo de adquisición, costo según última compra, promedio de las últimas cinco compras, costo promedio, PEPS y reglas especiales para el sector agropecuario. Cambiar de método requiere autorización previa de la Administración Tributaria.                                                                                                                                                                                                                                           |
| **CT, art. 147**             | Conservación de la documentación durante diez años. Los DTE se conservan por ese plazo desde su generación, garantizando su consulta e integridad, y sus representaciones gráficas en el formato en que se entregaron. La Administración Tributaria no está obligada a almacenarlos: es responsabilidad del contribuyente.                                                                                                                                                                                                   |
| **CT, arts. 199 y 206**      | Las deducciones respaldadas con DTE solo se admiten si el documento cumple los requisitos y tiene sello de recepción; una representación gráfica de un DTE invalidado no ampara deducciones. Se presume que los documentos no transmitidos amparan ingresos gravados (art. 199).                                                                                                                                                                                                                                             |
| **CT, art. 239**             | Sanciones por incumplir la obligación de emitir y entregar documentos. Literal a): omitir la emisión o la entrega, multa del 50 % del monto de la operación por cada documento, no inferior a dos salarios mínimos mensuales. Literal b): emitirlos sin uno o más de los requisitos formales, multa del 30 % del monto por cada documento, no inferior a dos salarios mínimos mensuales. También sanciona, entre otros, la numeración duplicada y no declarada (literal d).                                                  |
| **CT, art. 239-A**           | Incumplimientos especiales de los DTE (Decreto 487): omitir la emisión o la entrega, 50 % del monto (mínimo dos salarios mínimos mensuales); emitirlos sin los requisitos del art. 119-G o transmitirlos sin la estructura exigida, 30 % (mínimo dos); omitir su transmisión, 100 % (mínimo nueve); omitir o entregar mal la representación gráfica, 30 % (mínimo dos); omitir, retrasar o transmitir mal los eventos de contingencia o invalidación, o incumplir la normativa de la DGII, nueve salarios mínimos mensuales. |
| **LIVA, art. 54**            | Tasa del impuesto: 13 %.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **LIVA, art. 64**            | Impuesto a pagar del período = débito fiscal − crédito fiscal.                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **LIVA, arts. 74 al 76**     | Exportaciones: hay exportación cuando el uso y consumo ocurren fuera del país; se gravan con tasa 0 %, y el crédito fiscal vinculado puede deducirse o solicitarse su reintegro.                                                                                                                                                                                                                                                                                                                                             |
| **LIVA, art. 94**            | Declaración y pago dentro de los diez primeros días hábiles del mes siguiente.                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **LISR, art. 30**            | Depreciación deducible con porcentajes máximos anuales: edificaciones 5 %, maquinaria 20 %, vehículos 25 % y otros bienes muebles 50 %. El terreno no se deprecia.                                                                                                                                                                                                                                                                                                                                                           |
| **LISR, art. 30-A**          | Programas informáticos: hasta el 25 % anual.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **LISR, art. 32, num. 4**    | Donaciones a entidades del art. 6 calificadas previamente: deducibles hasta el 20 % de la renta neta del donante, calculada después de restar la donación. Los bienes y servicios se valoran al costo para el donante. El CDE es el soporte.                                                                                                                                                                                                                                                                                 |

> «Los Documentos Tributarios Electrónicos deberán conservarse por los contribuyentes» — Código Tributario, art. 147 reformado.

## Tratamiento contable y tributario por tipo de DTE

La tabla resume el registro contable sugerido para cada DTE y su efecto tributario. Los montos de los ejemplos coinciden con los del sistema contable (IVA del 13 % calculado en centavos).

| **DTE**                                 | **Registro contable sugerido y efecto tributario**                                                                                                                                                                                                                                                                                           |
|-----------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **CCF emitido (venta a contribuyente)** | Debe: cuentas por cobrar o caja por el total. Haber: ventas (base) e IVA débito fiscal. Ejemplo: \$100.00 + \$13.00 = \$113.00. Se anota en el Libro de Ventas a Contribuyentes; al receptor le da derecho a crédito fiscal.                                                                                                                 |
| **CCF recibido (compra)**               | Debe: inventario o gasto (base) e IVA crédito fiscal. Haber: proveedores o caja. Se anota en el Libro de Compras y se deduce en la declaración del mes.                                                                                                                                                                                      |
| **Factura (consumidor final)**          | El precio incluye el IVA. Se separa el ingreso sin IVA y el débito fiscal; el consumidor no deduce crédito. Si el monto es igual o superior a tres salarios mínimos mensuales, debe identificar al adquirente (art. 119-G, literal b). Se anota en el Libro de Ventas a Consumidor Final.                                                    |
| **FEXE (exportación)**                  | Debe: cuentas por cobrar del exterior. Haber: ventas de exportación, sin débito fiscal (tasa 0 %). El crédito fiscal de las compras vinculadas puede deducirse o solicitarse su reintegro. Si se factura en otra moneda, aplica la Sección 30.                                                                                               |
| **CDE — donante**                       | Debe: gasto por donación. Haber: caja, inventario (al costo) o la cuenta del costo del servicio donado. Deducible solo hasta el límite del art. 32 de la LISR; el exceso no es deducible.                                                                                                                                                    |
| **CDE — donatario**                     | Emite el CDE al recibir la donación, con su número de resolución de calificación como sujeto excluido del Impuesto sobre la Renta (art. 119-G, literal j, romano III). Registra el efectivo o los bienes recibidos según su política contable (Secciones 2 y 10) y verifica que conserva la calificación como entidad del art. 6 de la LISR. |

### Ejemplo: donación de bienes

Con el caso de este manual (20 paquetes de alimentos con valor de \$10.00 cada uno), el donante registra:

- Debe: Gasto por donaciones, \$200.00.

- Haber: Inventario de mercadería, \$200.00 (al costo).

En la declaración de renta, el donante deduce la donación solo si la entidad está calificada y hasta el 20 % de su renta neta. Si la donación supera ese límite, el exceso es una diferencia entre la contabilidad y la base fiscal (Sección 29).

## Diferencias entre NIIF y normativa tributaria

| **Tema**         | **NIIF para las PYMES frente a la normativa tributaria**                                                                                                                                                                                       |
|------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Inventarios**  | La NIIF solo permite PEPS o costo promedio ponderado. El art. 143 del CT admite más métodos (última compra, promedio de las últimas cinco compras). Elegir un método aceptado por ambas normas, como el promedio ponderado, evita diferencias. |
| **Depreciación** | La NIIF usa la vida útil y el valor residual estimados. La LISR fija porcentajes máximos. Si la tasa contable supera la fiscal, el exceso se ajusta en la declaración de renta (diferencia temporaria, Sección 29).                            |
| **Donaciones**   | La NIIF reconoce todo el gasto. La LISR lo admite como deducible hasta el 20 % de la renta neta y solo a entidades calificadas.                                                                                                                |
| **Ingresos**     | La NIIF reconoce el ingreso por devengo (riesgos y ventajas o control). El IVA nace con el hecho generador y la emisión del documento. Normalmente coinciden, pero pueden diferir, por ejemplo con anticipos recibidos.                        |

## Relación con el sistema contable

El sistema académico aplica estas reglas así:

- IVA del 13 %, crédito y débito fiscal calculados en centavos: js/impuestos/iva.js (LIVA, arts. 54 y 64).

- Libros de Compras y Ventas, cierre mensual y anexos del F07: Operaciones › IVA (CT, art. 141; LIVA, art. 94).

- Identidad del DTE (código de generación, número de control y sello de recepción) capturada aparte de la referencia interna (CT, arts. 119-A al 119-H).

- Costo promedio ponderado de inventarios: js/inventario/inventario_costos.js (NIIF, Sección 13; CT, arts. 142 y 143).

- Depreciación en línea recta con primer mes prorrateado y tasas fiscales máximas por categoría (5 %, 20 %, 25 % y 50 %): js/depreciacion/depreciacion_contrato.js (NIIF, Sección 17; LISR, art. 30).

- Estados financieros con control de cuadre y descarga en Excel o CSV: Reportes (NIIF, Sección 3).

Los datos del sistema se guardan en el navegador. Para cumplir la conservación de diez años del art. 147 del CT se necesita un respaldo externo de los DTE y de los reportes.

## Base legal y técnica

La incorporación de DTE debe fundamentarse tanto en la legislación tributaria como en las especificaciones técnicas emitidas por la DGII.

**Código Tributario de El Salvador:** Reformas introducidas mediante Decreto Legislativo No. 487, especialmente artículos 119-A al 119-H y art. 147.

**Normativa de Cumplimiento de los Documentos Tributarios Electrónicos:** Documento de la DGII que identifica los tipos de DTE y remite a las estructuras y especificaciones tecnológicas correspondientes.

**Manuales y JSON Schema de la DGII:** Definen los campos, tipos de datos, reglas y versiones técnicas que debe respetar cada DTE.

**Ley del IVA:** Tasa del 13 %, determinación del impuesto, exportaciones con tasa 0 % y plazo de declaración (arts. 54, 64, 74 al 76 y 94).

**Ley de Impuesto sobre la Renta:** Depreciación deducible (arts. 30 y 30-A) y deducción de donaciones (art. 32, numeral 4).

**NIIF para las PYMES:** Marco contable adoptado por el CVPCPA; en especial las Secciones 2, 3, 10, 11, 13, 17, 23, 24, 29 y 30.

## Referencias

1.  Ministerio de Hacienda de El Salvador, Dirección General de Impuestos Internos. “Reformas al Código Tributario relativas a la Facturación Electrónica (Documentos Tributarios Electrónicos-DTE)”.

2.  Asamblea Legislativa / Diario Oficial. Decreto Legislativo No. 487, reformas al Código Tributario relativas a Documentos Tributarios Electrónicos, Diario Oficial No. 175, Tomo 436, 20 de septiembre de 2022.

3.  Dirección General de Impuestos Internos. “Normativa de Cumplimiento de los Documentos Tributarios Electrónicos”, documento 700-DGII-MN-2023-002.

4.  Dirección General de Impuestos Internos. “Manual de Usuario para Carga de Archivo en Informe de Donaciones”, documento 700-DGII-MN-2020-00960.

5.  Ministerio de Hacienda. Portal de Facturación Electrónica y Consulta de Documentos Electrónicos.

6.  Asamblea Legislativa. Código Tributario, Decreto Legislativo No. 230, de 14 de diciembre de 2000, y sus reformas.

7.  Asamblea Legislativa. Ley de Impuesto a la Transferencia de Bienes Muebles y a la Prestación de Servicios, Decreto Legislativo No. 296, de 1992, y sus reformas.

8.  Asamblea Legislativa. Ley de Impuesto sobre la Renta, Decreto Legislativo No. 134, de 1991, y sus reformas.

9.  International Accounting Standards Board (IASB). NIIF para las PYMES, versión 2015, y tercera edición (febrero de 2025).

10. Consejo de Vigilancia de la Profesión de Contaduría Pública y Auditoría (CVPCPA). Resolución No. 113/2009, sobre la adopción de la NIIF para las PYMES, y Resolución No. 462, de 18 de marzo de 2021.

## Enlaces oficiales de consulta

**Reformas DTE - Ministerio de Hacienda:** <https://www.mh.gob.sv/reformas-al-codigo-tributario-relativas-a-la-facturacion-electronica-documentos-tributarios-electronicos-dte/>

**Decreto Legislativo No. 487 / Diario Oficial:** <https://www.mh.gob.sv/wp-content/uploads/2022/10/Reformas-DTE-D.O.-20-09-2022.pdf>

**Portal de Facturación Electrónica:** <https://www.mh.gob.sv/facturacion-electronica/>

**Consulta de DTE - Servicios DGII:** <https://portaldgii.mh.gob.sv/ssc/consulta/fe/>

**Manual F-07 V14 (enero de 2025):** <https://transparencia.mh.gob.sv/downloads/pdf/700-DGII-MN-2021-26031.pdf>
