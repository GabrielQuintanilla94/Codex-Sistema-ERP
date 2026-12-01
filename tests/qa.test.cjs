'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const {ejecutarArchivo,evaluarEtapa,evaluarCobertura}=require('../scripts/qa-motor.cjs');
const {informe}=require('../scripts/qa-informe.cjs');
test('QA detecta fallo real, omisión y ausencia de pruebas',async()=>{
const dir=await fs.mkdtemp(path.join(os.tmpdir(),'erp-qa-'));
try{for(const [nombre,texto,estado] of [
['pasa',"require('node:test').test('caso',()=>{});",'aprobada'],
['falla',"require('node:test').test('caso',()=>{throw Error('fallo intencional');});",'fallida'],
['omite',"require('node:test').test('caso',{skip:true},()=>{});",'omitida']]){
const archivo=path.join(dir,nombre+'.cjs');await fs.writeFile(archivo,texto);const r=await ejecutarArchivo(archivo,'Control');assert.equal(r.casos[0].estado,estado);assert.equal(evaluarEtapa(r,1).length===0,estado==='aprobada');}
const inexistente=await ejecutarArchivo(path.join(dir,'inexistente.cjs'),'Control');assert.ok(inexistente.errores.some(e=>e.includes('Could not find')));
const vacio=path.join(dir,'vacio.cjs');await fs.writeFile(vacio,'');const r=await ejecutarArchivo(vacio,'Control');assert.ok(evaluarEtapa(r,2).length>0);
}finally{await fs.rm(dir,{recursive:true,force:true});}
});
test('QA rechaza cobertura ausente o insuficiente',()=>{
assert.equal(evaluarCobertura(null).errores.length,2);
const files=['js/impuestos/iva.js','js/contabilidad/motor_contable.js'].map(f=>({path:path.resolve(__dirname,'..',f),coveredLinePercent:100,coveredBranchPercent:89,coveredFunctionPercent:100,lines:[]}));
assert.equal(evaluarCobertura({files}).errores.length,2);
});
test('Reporte escapa contenido y elimina el formulario manual',()=>{
const r={estado:'fallida',id:'prueba',fecha:'hoy',commit:'abc',node:'24',plataforma:'linux',duracionMs:1,sintaxis:{archivos:1},errores:['<script>alert(1)</script>'],cobertura:{archivos:[]},etapas:[]};
const html=informe(r);assert.ok(!html.includes('<script>'));assert.ok(html.includes('&lt;script&gt;'));assert.ok(!html.includes('Aceptación manual'));assert.ok(html.includes('Problemas encontrados'));assert.ok(!html.includes('Evaluador:'));
});

test('Reportero usa URL file portable y conserva la ruta original',()=>{
const {reporteroURL}=require('../scripts/qa-motor.cjs');
const {fileURLToPath}=require('node:url');
assert.ok(reporteroURL.startsWith('file:'));
assert.equal(fileURLToPath(reporteroURL),path.resolve(__dirname,'../scripts/qa-reportero.cjs'));
});

test('Reporte explica rechazo de datos y cobertura sin alterar resultados',()=>{
const r={estado:'aprobada',id:'casos',fecha:'2026-11-03T12:00:00Z',commit:'abc',node:'24',plataforma:'win32',duracionMs:1000,sintaxis:{archivos:31},errores:[],cobertura:{archivos:[{archivo:'js/impuestos/iva.js',lineas:100,ramas:96.55,funciones:100}]},etapas:[{categoria:'Unitarias',casos:[{nombre:'[UNIT] IVA rechaza base inválida NaN',estado:'aprobada',duracionMs:1,error:null}]}]};
const html=informe(r,'ejecucion/');
assert.ok(html.includes('IVA rechaza base inválida valor no numérico'));
assert.ok(html.includes('lo esperado es que el sistema lo rechace'));
assert.ok(html.includes('1/1 pasaron'));assert.ok(html.includes('96.55%'));
assert.ok(html.includes('ejecucion/resultado.json'));assert.ok(html.includes('ejecucion/etapa-1.log'));
assert.ok(html.includes('No revisan las operaciones que cargaste'));
});
test('Historial del QA conserva solo las últimas ejecuciones y no toca otros archivos',async()=>{
const {limpiarHistorialQA}=require('../scripts/qa-motor.cjs');const dir=await fs.mkdtemp(path.join(os.tmpdir(),'erp-historial-'));
try{const nombres=['2026-11-01T10-00-00-000Z-a','2026-11-02T10-00-00-000Z-b','2026-11-03T10-00-00-000Z-c','2026-11-04T10-00-00-000Z-d'];for(const n of nombres)await fs.mkdir(path.join(dir,n));await fs.writeFile(path.join(dir,'index.html'),'x');await fs.mkdir(path.join(dir,'otra-carpeta'));
const eliminadas=await limpiarHistorialQA(dir,2);assert.deepEqual(eliminadas,nombres.slice(0,2));assert.deepEqual((await fs.readdir(dir)).sort(),[nombres[2],nombres[3],'index.html','otra-carpeta'].sort());assert.deepEqual(await limpiarHistorialQA(dir,5),[]);
}finally{await fs.rm(dir,{recursive:true,force:true});}
});
