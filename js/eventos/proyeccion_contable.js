// Inicio fase 0: referencias, constantes, estado y telemetría
const ID_PROYECCION_BALANZA = "balanza-comprobacion";
const EVENTOS_QUE_AFECTAN_BALANZA = Object.keys(RUTAS_EVENTOS_CONTABLES).filter(function(tipo) {return RUTAS_EVENTOS_CONTABLES[tipo].consumidores.includes("proyeccionContable");});
// Fin fase 0
// Inicio fase 1: entrada (lectura y normalización Zero-Trust)
async function obtenerBalanzaProyectada() {
const proyeccion = await obtenerProyeccionBD(ID_PROYECCION_BALANZA);
return proyeccion || reconstruirProyeccionContable();
}
// Fin fase 1
// Inicio fase 4: escritura y salida (persistencia, interfaz y eventos)
async function reconstruirProyeccionContable(evento) {
const cuentas = await obtenerCuentasBD();
const movimientos = await obtenerMovimientosBD();
const balanza = generarBalanzaComprobacion(cuentas, movimientos);
const estadoResultados = generarEstadoResultados(cuentas, movimientos);
const balanceGeneral = generarBalanceGeneral(cuentas, movimientos);
const proyeccion = {
id: ID_PROYECCION_BALANZA,
actualizadaEn: new Date().toISOString(),
ultimoEventoId: evento && evento.id ? evento.id : null,
ultimoEventoTipo: evento && evento.tipo
? evento.tipo
: "ReconstruccionInicial",
balanza: balanza,
estadoResultados: estadoResultados,
balanceGeneral: balanceGeneral
};
await guardarProyeccionBD(proyeccion);
document.dispatchEvent(new CustomEvent("proyeccion:actualizada", {
detail: proyeccion
}));
return proyeccion;
}
// Fin fase 4
// Inicio fase 6: orquestación y arranque (casos de uso, conexión de eventos e inicio)
function iniciarProyeccionContable() {
return registrarConsumidorContable("proyeccionContable",reconstruirProyeccionContable);
}
iniciarProyeccionContable();
// Fin fase 6
