const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const context={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'assets/data/indicadores-data.js'),'utf8'),context);
const records=context.window.AQUA_DATA.records;
const model=require('../assets/js/indicadores-model.js');
assert.equal(records.length,81);
assert.equal(records.filter(r=>r.kh).length,80);
assert.equal(records.filter(r=>r.consumption).length,79);
assert.equal(records.filter(r=>r.kh&&r.consumption).length,78);
assert.equal(new Set(records.map(r=>r.id)).size,records.length);
assert.equal(new Set(records.map(r=>r.province)).size,5);
records.forEach(r=>{
  for(const values of [r.kh,r.consumption]) if(values) { assert.equal(values.length,24);assert(values.every(v=>Number.isFinite(v)&&v>=0)); }
  if(r.kh)assert(r.sourceKh);
  if(r.consumption)assert(r.sourceConsumption);
});
// Celdas contrastadas con los valores originales del Excel, en distinto orden.
const carmen=records.find(r=>r.id==='kh-1');
assert.equal(carmen.name,'Red Carmen');
assert.equal(carmen.kh[0],0.19);
assert.equal(carmen.consumption[0],8);
assert.equal(carmen.sourceConsumption.range,'D8:AA8');
assert.equal(carmen.sourceKh.range,'E2:AB2');
assert(Math.abs(model.statistics(carmen.consumption).mean-42.75)<1e-9);
assert.equal(model.statistics(carmen.kh).max,2.99);
const cotopaxi=model.select(records,'COTOPAXI');
assert.equal(cotopaxi.length,3);
assert(cotopaxi.every(r=>r.sourceConsumption.province==='TUNGURAHUA'&&r.notes.length));
const montalvo=records.filter(r=>r.name.startsWith('Juan Montalvo'));
assert.equal(montalvo.length,3);
assert.equal(montalvo.filter(r=>r.consumption).length,1);
assert.equal(montalvo.filter(r=>r.kh).length,2);
assert.equal(model.statistics(null).mean,null);
assert.equal(model.statistics([0,0],1,2).mean,0);
assert.equal(model.statistics([1,9,9,3],2,3).mean,9);
assert.deepEqual(model.statistics([1,9,9,3],2,3).peakHours,[2,3]);
assert.equal(model.statistics([1,2,3],2,2).max,2);
assert.equal(model.statistics([1,2,3],10,12).max,null);
const csv=model.csv(carmen,2,3);
assert.equal(csv.split('\r\n').length,3);
assert(csv.includes('H02')&&csv.includes('H03')&&!csv.includes('H04'));
console.log('Correcto: cobertura, correspondencias, valores fuente, datos ausentes, ceros, intervalos, empates y CSV.');

// Ejecución del controlador con controles mínimos: integración de filtros.
class Control {
  constructor(id) {this.id=id;this.options=[];this.value='';this.checked=true;this.hidden=false;this.events={};this.innerHTML='';this.textContent='';}
  add(option){this.options.push(option);if(this.options.length===1)this.value=option.value;}
  replaceChildren(){this.options=[];this.value='';this.innerHTML='';}
  addEventListener(name,callback){(this.events[name]??=[]).push(callback);}
  change(value){this.value=String(value);for(const callback of this.events.change||[])callback();}
  click(){for(const callback of this.events.click||[])callback();}
}
const html=fs.readFileSync(path.join(root,'pages/indicadores.html'),'utf8');
const elements=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],new Control(m[1])]));
elements['compare-metric'].value='kh';
const ui={window:{},document:{getElementById:id=>{assert(elements[id],id);return elements[id];}},Option:class {constructor(label,value){this.label=label;this.value=value;}},setTimeout};
vm.createContext(ui);
for(const file of ['assets/data/indicadores-data.js','assets/js/indicadores-model.js','assets/js/indicadores.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ui);
assert.equal(elements['selected-name'].textContent,'Red Carmen');
assert(elements['consumption-chart'].innerHTML.includes('<svg'));
assert(elements['kh-chart'].innerHTML.includes('Referencia Kh'));
elements['province-filter'].change('COTOPAXI');
assert.equal(elements['population-filter'].options.length,3);
assert(elements['record-notes'].textContent.includes('Tungurahua'));
elements['hour-start'].change('8');elements['hour-end'].change('12');
assert(elements['selection-summary'].textContent.includes('H08–H12'));
elements['compare-population'].change('kh-1');
assert(elements['comparison-chart'].innerHTML.includes('<svg'));
elements['show-guides'].checked=false;elements['show-guides'].change('');
assert(!elements['kh-chart'].innerHTML.includes('Referencia Kh'));
elements['reset-filters'].click();
assert.equal(elements['hour-start'].value,'1');assert.equal(elements['hour-end'].value,'24');
assert.equal(elements['selected-name'].textContent,'Red Carmen');
elements['province-filter'].change('PICHINCHA');elements['population-filter'].change('kh-76');
assert(elements['consumption-chart'].innerHTML.includes('No hay una serie'));
assert.equal(elements['kpi-mean'].textContent,'—');
elements['population-filter'].change('lh-80');
assert(elements['kh-chart'].innerHTML.includes('No hay una serie'));
assert.equal(elements['kpi-kh'].textContent,'—');
console.log('Correcto: inicialización, filtros, intervalo, comparación, guías, restablecer y selecciones con una variable ausente.');
