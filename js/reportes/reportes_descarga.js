// Inicio fase 0: descarga de reportes en Excel (.xlsx) sin librerías externas
// Convierte la estructura de reportes_estructura.js en un libro de Excel real (Office Open XML).
// Las fases 1 a 4 son puras (sin DOM): reciben datos y devuelven bytes, por eso se prueban con node:test.
const TIPO_MIME_XLSX_REPORTE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const ESTILOS_XLSX_REPORTE = Object.freeze({ texto: 0, titulo: 1, encabezado: 2, importe: 3, negrita: 4, subtotal: 5, total: 6, resultado: 7, porcentaje: 8, puntos: 9, nota: 10 });
const TABLA_CRC32_REPORTE = (function() {
    const tabla = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
        tabla[n] = c >>> 0;
    }
    return tabla;
})();
// Fin fase 0
// Inicio fase 1: validación de entrada (nombre de hoja, texto XML y estructura)
function escaparXMLReporte(texto) {
    return String(texto ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function nombreHojaXLSXReporte(nombre, usados) {
    const base = String(nombre || "Reporte").replace(/[\[\]:*?\/\\]/g, " ").trim().slice(0, 31) || "Reporte";
    let candidato = base, n = 2;
    while (usados.has(candidato.toLowerCase())) { const sufijo = " (" + n++ + ")"; candidato = base.slice(0, 31 - sufijo.length) + sufijo; }
    usados.add(candidato.toLowerCase());
    return candidato;
}
function validarHojasXLSXReporte(hojas) {
    if (!Array.isArray(hojas) || hojas.length === 0) throw new Error("No hay reportes para descargar.");
    hojas.forEach(function(hoja) {
        if (!hoja || !hoja.estructura || !Array.isArray(hoja.estructura.columnas) || !Array.isArray(hoja.estructura.renglones)) throw new Error("La estructura del reporte no es válida para Excel.");
    });
    return true;
}
// Fin fase 1
// Inicio fase 2: celdas y hoja (cifras como números, no como texto, para que Excel pueda sumar)
function letraColumnaReporte(indice) {
    let letra = "", n = indice + 1;
    while (n > 0) { const r = (n - 1) % 26; letra = String.fromCharCode(65 + r) + letra; n = Math.floor((n - 1) / 26); }
    return letra;
}
function celdaTextoXLSXReporte(ref, texto, estilo) {
    if (texto === "" || texto === undefined || texto === null) return estilo ? `<c r="${ref}" s="${estilo}"/>` : "";
    return `<c r="${ref}" t="inlineStr"${estilo ? ` s="${estilo}"` : ""}><is><t xml:space="preserve">${escaparXMLReporte(texto)}</t></is></c>`;
}
function celdaNumeroXLSXReporte(ref, valor, estilo) {
    return `<c r="${ref}" s="${estilo}"><v>${valor}</v></c>`;
}
function estiloImporteXLSXReporte(tipo) {
    if (tipo === "subtotal") return ESTILOS_XLSX_REPORTE.subtotal;
    if (tipo === "final") return ESTILOS_XLSX_REPORTE.total;
    if (tipo === "resultado") return ESTILOS_XLSX_REPORTE.resultado;
    return ESTILOS_XLSX_REPORTE.importe;
}
function valorNumericoXLSXReporte(renglonActual, columna) {
    const valor = renglonActual.valores ? renglonActual.valores[columna.clave] : undefined;
    if (valor === undefined || valor === null || !Number.isFinite(Number(valor))) return null;
    const porcentaje = columna.formato === "porcentaje" || renglonActual.formato === "porcentaje";
    if (porcentaje) return { valor: Math.round(Number(valor) * 10) / 10, estilo: renglonActual.formato === "porcentaje" && columna.clave === "variacion" ? ESTILOS_XLSX_REPORTE.puntos : ESTILOS_XLSX_REPORTE.porcentaje };
    return { valor: Math.round(Number(valor) * 100) / 100, estilo: estiloImporteXLSXReporte(renglonActual.tipo) };
}
function hojaXLSXReporte(hoja) {
    const columnas = hoja.estructura.columnas, filas = [];
    const fila = (numero, celdas) => filas.push(`<row r="${numero}">${celdas.join("")}</row>`);
    fila(1, [celdaTextoXLSXReporte("A1", hoja.titulo, ESTILOS_XLSX_REPORTE.titulo)]);
    fila(2, [celdaTextoXLSXReporte("A2", hoja.periodo, 0)]);
    fila(3, [celdaTextoXLSXReporte("A3", "Cifras en dólares estadounidenses (USD)", ESTILOS_XLSX_REPORTE.nota)]);
    fila(5, ["Código", "Cuenta"].concat(columnas.map(c => c.titulo)).map((t, i) => celdaTextoXLSXReporte(letraColumnaReporte(i) + "5", t, ESTILOS_XLSX_REPORTE.encabezado)));
    let numero = 6;
    hoja.estructura.renglones.forEach(function(r) {
        const etiqueta = r.tipo === "cuenta" ? ESTILOS_XLSX_REPORTE.texto : ESTILOS_XLSX_REPORTE.negrita;
        const celdas = [celdaTextoXLSXReporte("A" + numero, r.codigo || "", 0), celdaTextoXLSXReporte("B" + numero, r.etiqueta, etiqueta)];
        columnas.forEach(function(c, i) {
            const v = valorNumericoXLSXReporte(r, c);
            if (v) celdas.push(celdaNumeroXLSXReporte(letraColumnaReporte(i + 2) + numero, v.valor, v.estilo));
        });
        fila(numero++, celdas);
    });
    if (hoja.estructura.control && hoja.estructura.control.etiqueta) {
        numero++;
        fila(numero, [celdaTextoXLSXReporte("A" + numero, (hoja.estructura.control.cuadra ? "Cuadrado: " : "Descuadre: ") + hoja.estructura.control.etiqueta, ESTILOS_XLSX_REPORTE.nota)]);
    }
    const anchos = `<cols><col min="1" max="1" width="10" customWidth="1"/><col min="2" max="2" width="44" customWidth="1"/>${columnas.length ? `<col min="3" max="${columnas.length + 2}" width="18" customWidth="1"/>` : ""}</cols>`;
    const vista = '<sheetViews><sheetView workbookViewId="0"><pane ySplit="5" topLeftCell="A6" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>';
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>${vista}${anchos}<sheetData>${filas.join("")}</sheetData><pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup orientation="${columnas.length > 2 ? "landscape" : "portrait"}" fitToWidth="1" fitToHeight="0"/></worksheet>`;
}
// Fin fase 2
// Inicio fase 3: libro de Excel (partes del paquete Office Open XML)
function estilosXLSXReporte() {
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        + '<numFmts count="3"><numFmt numFmtId="164" formatCode="#,##0.00;(#,##0.00);&quot;-&quot;"/><numFmt numFmtId="165" formatCode="0.0&quot; %&quot;"/><numFmt numFmtId="166" formatCode="+0.0&quot; pp&quot;;-0.0&quot; pp&quot;"/></numFmts>'
        + '<fonts count="5"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="14"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><i/><sz val="10"/><color rgb="FF595959"/><name val="Calibri"/></font></fonts>'
        + '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1F4E78"/><bgColor indexed="64"/></patternFill></fill></fills>'
        + '<borders count="3"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top style="thin"/><bottom/><diagonal/></border><border><left/><right/><top style="thin"/><bottom style="double"/><diagonal/></border></borders>'
        + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
        + '<cellXfs count="11">'
        + '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
        + '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>'
        + '<xf numFmtId="0" fontId="2" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>'
        + '<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>'
        + '<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/>'
        + '<xf numFmtId="164" fontId="3" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1"/>'
        + '<xf numFmtId="164" fontId="3" fillId="0" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1"/>'
        + '<xf numFmtId="164" fontId="3" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/>'
        + '<xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>'
        + '<xf numFmtId="166" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>'
        + '<xf numFmtId="0" fontId="4" fillId="0" borderId="0" xfId="0" applyFont="1"/>'
        + '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
}
function construirArchivosXLSXReporte(hojas) {
    validarHojasXLSXReporte(hojas);
    const usados = new Set(), nombres = hojas.map(h => nombreHojaXLSXReporte(h.nombre || h.titulo, usados));
    const cabecera = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
    const archivos = [
        { nombre: "[Content_Types].xml", contenido: cabecera + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
            + hojas.map((h, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("") + "</Types>" },
        { nombre: "_rels/.rels", contenido: cabecera + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
        { nombre: "xl/workbook.xml", contenido: cabecera + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'
            + nombres.map((n, i) => `<sheet name="${escaparXMLReporte(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("") + "</sheets></workbook>" },
        { nombre: "xl/_rels/workbook.xml.rels", contenido: cabecera + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            + hojas.map((h, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")
            + `<Relationship Id="rId${hojas.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>` },
        { nombre: "xl/styles.xml", contenido: estilosXLSXReporte() }
    ];
    hojas.forEach((h, i) => archivos.push({ nombre: `xl/worksheets/sheet${i + 1}.xml`, contenido: hojaXLSXReporte(h) }));
    return archivos;
}
// Fin fase 3
// Inicio fase 4: empaquetado ZIP sin compresión (método "store") con CRC-32
function crc32Reporte(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) c = TABLA_CRC32_REPORTE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
}
function empaquetarZIPReporte(archivos) {
    const codificador = new TextEncoder(), partes = [], central = [];
    let desplazamiento = 0;
    const encabezado = (firma, campos) => { const b = new Uint8Array(campos.reduce((t, c) => t + c[1], 4)), v = new DataView(b.buffer); v.setUint32(0, firma, true); let p = 4; campos.forEach(c => { if (c[1] === 2) v.setUint16(p, c[0], true); else v.setUint32(p, c[0], true); p += c[1]; }); return b; };
    archivos.forEach(function(archivo) {
        const nombre = codificador.encode(archivo.nombre), datos = typeof archivo.contenido === "string" ? codificador.encode(archivo.contenido) : archivo.contenido;
        const crc = crc32Reporte(datos), fecha = 0x21;
        const local = encabezado(0x04034B50, [[20, 2], [0x0800, 2], [0, 2], [0, 2], [fecha, 2], [crc, 4], [datos.length, 4], [datos.length, 4], [nombre.length, 2], [0, 2]]);
        central.push(encabezado(0x02014B50, [[20, 2], [20, 2], [0x0800, 2], [0, 2], [0, 2], [fecha, 2], [crc, 4], [datos.length, 4], [datos.length, 4], [nombre.length, 2], [0, 2], [0, 2], [0, 2], [0, 2], [0, 4], [desplazamiento, 4]]), nombre);
        partes.push(local, nombre, datos);
        desplazamiento += local.length + nombre.length + datos.length;
    });
    const tamanoCentral = central.reduce((t, b) => t + b.length, 0);
    const fin = encabezado(0x06054B50, [[0, 2], [0, 2], [archivos.length, 2], [archivos.length, 2], [tamanoCentral, 4], [desplazamiento, 4], [0, 2]]);
    const todo = partes.concat(central, [fin]), salida = new Uint8Array(todo.reduce((t, b) => t + b.length, 0));
    let p = 0;
    todo.forEach(b => { salida.set(b, p); p += b.length; });
    return salida;
}
function construirXLSXReporte(hojas) { return empaquetarZIPReporte(construirArchivosXLSXReporte(hojas)); }
// Fin fase 4
// Inicio fase 5: escritura (descarga en el navegador) y verificación del paquete
function nombreArchivoReporte(titulo, fecha, extension) {
    return String(titulo).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") + "_" + fecha + "." + extension;
}
function verificarXLSXReporte(bytes) {
    const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (bytes.length < 22 || v.getUint32(0, true) !== 0x04034B50 || v.getUint32(bytes.length - 22, true) !== 0x06054B50) throw new Error("El archivo de Excel generado está incompleto.");
    return true;
}
function descargarXLSXReporte(nombre, hojas) {
    const bytes = construirXLSXReporte(hojas);
    verificarXLSXReporte(bytes);
    const url = URL.createObjectURL(new Blob([bytes], { type: TIPO_MIME_XLSX_REPORTE }));
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = nombre;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
    return bytes.length;
}
// Fin fase 5
