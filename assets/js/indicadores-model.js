/** Cálculos puros compartidos entre la interfaz y las comprobaciones. */
(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.AquaIndicators = model;
})(typeof window === 'undefined' ? globalThis : window, function () {
  'use strict';
  function statistics(values, start = 1, end = 24) {
    if (!values) return {count:0, mean:null, max:null, min:null, peakHours:[]};
    const points = values.map((value,index)=>({value,hour:index+1})).filter(p=>p.hour>=start&&p.hour<=end&&Number.isFinite(p.value));
    if (!points.length) return {count:0, mean:null, max:null, min:null, peakHours:[]};
    const max = Math.max(...points.map(p=>p.value));
    return {count:points.length,mean:points.reduce((sum,p)=>sum+p.value,0)/points.length,max,min:Math.min(...points.map(p=>p.value)),peakHours:points.filter(p=>p.value===max).map(p=>p.hour)};
  }
  function select(records, province='', canton='') {
    return records.filter(r=>(!province||r.province===province)&&(!canton||r.canton===canton));
  }
  function csv(record, start=1, end=24) {
    const escape = value => '"'+String(value??'').replace(/"/g,'""')+'"';
    const rows=[['Provincia','Cantón','Población o red','Hora del archivo','Consumo registrado (L/h)','Kh original','Origen consumo','Origen Kh']];
    for(let hour=start;hour<=end;hour++) rows.push([record.province,record.canton,record.name,'H'+String(hour).padStart(2,'0'),record.consumption?.[hour-1]??'',record.kh?.[hour-1]??'',record.sourceConsumption?.range??'',record.sourceKh?.range??'']);
    return '\ufeff'+rows.map(row=>row.map(escape).join(';')).join('\r\n');
  }
  return {statistics,select,csv};
});
