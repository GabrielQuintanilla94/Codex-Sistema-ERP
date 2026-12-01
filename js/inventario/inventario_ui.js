// Inicio fase 0: referencias, constantes, estado y telemetría
let productosInventarioUI = [];
// Fin fase 0
// Inicio fase 1: entrada (lectura y normalización Zero-Trust)
async function cargarResumenInventarioUI() {
    const movimientos = await obtenerMovimientosBD();
    const reconstruccion = construirMapaInventarioDesdeMovimientos(movimientos);
    productosInventarioUI = Array.from(reconstruccion.estados.values()).sort(function(a, b) {
        return String(a.sku).localeCompare(String(b.sku), "es", { numeric: true });
    });
    const totalUnidades = productosInventarioUI.reduce(function(total, producto) { return total + Number(producto.cantidad || 0); }, 0);
    const valorTotalCentavos = productosInventarioUI.reduce(function(total, producto) { return total + Number(producto.valorInventarioCentavos || 0); }, 0);
    verificarTotalesInventarioUI(productosInventarioUI, totalUnidades, valorTotalCentavos);
    document.getElementById("inventario-total-skus").textContent = String(productosInventarioUI.length);
    document.getElementById("inventario-total-unidades").textContent = totalUnidades.toLocaleString("en-US", { maximumFractionDigits: 4 });
    document.getElementById("inventario-valor-total").textContent = dineroInventarioUI(inventarioADolares(valorTotalCentavos));
    document.getElementById("cuerpo-inventario").innerHTML = productosInventarioUI.map(function(producto) {
        const valor = Number(producto.valorInventarioCentavos || 0);
        const participacion = valorTotalCentavos > 0 ? valor / valorTotalCentavos * 100 : 0;
        return '<tr><td><strong>' + escaparInventarioUI(producto.sku) + '</strong></td>' +
            '<td>' + escaparInventarioUI(producto.descripcion) + '</td>' +
            '<td class="numero">' + Number(producto.cantidad || 0).toLocaleString("en-US", { maximumFractionDigits: 4 }) + '</td>' +
            '<td class="numero">' + dineroInventarioUI(inventarioADolares(producto.costoPromedioCentavos)) + '</td>' +
            '<td class="numero"><strong>' + dineroInventarioUI(inventarioADolares(valor)) + '</strong></td>' +
            '<td><div class="participacion-cell"><div class="participacion-track"><i style="width:' + participacion.toFixed(2) + '%"></i></div><span>' + participacion.toFixed(1) + '%</span></div></td></tr>';
    }).join("");
    graficoRanking(document.getElementById("inventario-ranking"), productosInventarioUI.map(p => ({ nombre: p.descripcion || p.sku, valor: inventarioADolares(Number(p.valorInventarioCentavos || 0)) })), { maximo: 6, vacio: "Sin inventario disponible." });
    document.getElementById("inventario-sin-registros").style.display = productosInventarioUI.length ? "none" : "block";
}
// Fin fase 1
// Inicio fase 3: procesamiento (cálculo y transformación)
function dineroInventarioUI(valor) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(valor || 0));
}
function escaparInventarioUI(valor) {
    return String(valor ?? "")
        .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;").replaceAll("'", "&#039;");
}
// Fin fase 3
// Inicio fase 4: escritura y salida (persistencia, interfaz y eventos)
async function actualizarInventarioUI(propagarError) {
    const boton = document.getElementById("actualizar-inventario");
    boton.disabled = true;
    boton.setAttribute("aria-busy", "true");
    try {
        await cargarResumenInventarioUI();
        const mensaje = document.getElementById("mensaje-inventario-reporte");
        mensaje.textContent = "Inventario actualizado desde los movimientos contables.";
        mensaje.className = "mensaje-movimiento exito";
    } catch (error) {
        const mensaje = document.getElementById("mensaje-inventario-reporte");
        mensaje.textContent = "No se pudo reconstruir el inventario: " + error.message;
        mensaje.className = "mensaje-movimiento error";
        if (propagarError === true) throw error;
    } finally {
        boton.disabled = false;
        boton.setAttribute("aria-busy", "false");
    }
}
// Fin fase 4
// Inicio fase 5: verificación y recuperación (relectura, controles y reversión)
function verificarTotalesInventarioUI(productos, totalUnidades, valorTotalCentavos) {
    const unidadesRecalculadas = (productos || []).reduce(function(total, p) { return total + Number(p.cantidad || 0); }, 0);
    const valorRecalculado = (productos || []).reduce(function(total, p) { return total + Number(p.valorInventarioCentavos || 0); }, 0);
    const nivel1 = Math.abs(unidadesRecalculadas - totalUnidades) < 1e-9;
    const nivel2 = valorRecalculado === valorTotalCentavos;
    const nivel3 = (productos || []).every(function(p) {
        return verificarEstadoInventarioTresNiveles(p, "Render " + p.sku).valido;
    });
    if (!(nivel1 && nivel2 && nivel3)) throw new Error("El resumen de inventario no superó la triple verificación.");
    return true;
}
// Fin fase 5
// Inicio fase 6: orquestación y arranque (casos de uso, conexión de eventos e inicio)
function refrescarInventarioDesdeEvento() {return actualizarInventarioUI(true);}
registrarConsumidorContable("inventario",refrescarInventarioDesdeEvento);
async function iniciarInventarioUI() {
    await abrirBaseDatos();
    await actualizarInventarioUI();
}
document.getElementById("actualizar-inventario").addEventListener("click", actualizarInventarioUI);
iniciarInventarioUI().catch(function(error) {
    const mensaje = document.getElementById("mensaje-inventario-reporte");
    mensaje.textContent = "No se pudo iniciar Inventario: " + error.message;
    mensaje.className = "mensaje-movimiento error";
});
// Fin fase 6
