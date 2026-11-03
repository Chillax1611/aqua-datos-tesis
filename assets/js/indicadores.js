/** Panel de consulta. Datos y cálculos se cargan antes de este archivo. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const dataset = window.AQUA_DATA;
  const model = window.AquaIndicators;
  if (!dataset || !model) { $('data-load-error').hidden = false; return; }
  const records = dataset.records;
  const format = (value, digits=2) => value === null || !Number.isFinite(value) ? '—' : value.toLocaleString('es-EC',{minimumFractionDigits:digits,maximumFractionDigits:digits});
  const hourLabel = hour => 'H'+String(hour).padStart(2,'0');
  const escape = value => String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const sorted = values => [...new Set(values)].sort((a,b)=>a.localeCompare(b,'es'));
  const options = (element,items,placeholder) => {
    element.replaceChildren();
    if(placeholder) element.add(new Option(placeholder,''));
    items.forEach(item=>element.add(new Option(item.label,item.value)));
  };
  const controls = {province:$('province-filter'),canton:$('canton-filter'),population:$('population-filter'),start:$('hour-start'),end:$('hour-end'),compare:$('compare-population'),metric:$('compare-metric'),guides:$('show-guides')};
  let visible = records;
  let selected = records[0];

  function refreshCantons() {
    const previous=controls.canton.value;
    const list=model.select(records,controls.province.value);
    options(controls.canton,sorted(list.map(r=>r.canton)).map(name=>({label:name,value:name})),'Todos los cantones');
    if([...controls.canton.options].some(o=>o.value===previous))controls.canton.value=previous;
    refreshPopulations();
  }
  function refreshPopulations() {
    const previous=controls.population.value;
    visible=model.select(records,controls.province.value,controls.canton.value);
    options(controls.population,visible.map(r=>({value:r.id,label:r.name+' · '+r.canton})),null);
    if(visible.some(r=>r.id===previous))controls.population.value=previous;
    update();
  }
  function refreshComparison() {
    const previous=controls.compare.value;
    options(controls.compare,records.filter(r=>r.id!==selected.id).map(r=>({value:r.id,label:r.name+' · '+r.canton+' · '+r.province})),'Sin comparación');
    if(records.some(r=>r.id===previous&&r.id!==selected.id))controls.compare.value=previous;
  }

  /** SVG con ejes y puntos accesibles; los valores también están en la tabla. */
  function chart(target,series,start,end,title,guides=false) {
    const usable=series.filter(s=>s.values);
    if(!usable.length) { target.innerHTML='<div class="chart-empty">No hay una serie disponible para esta selección.</div>';return; }
    const left=57,right=24,top=22,bottom=46,w=640,h=270;
    const points=usable.flatMap(s=>s.values.slice(start-1,end)).filter(Number.isFinite);
    const highest=Math.max(...points,...(guides?[2.3]:[0]));
    const ymax=(highest||1)*1.18;
    const x=hour=>left+(hour-start)/Math.max(1,end-start)*(w-left-right);
    const y=value=>h-bottom-value/ymax*(h-top-bottom);
    let svg=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${escape(title)}"><title>${escape(title)}. Valores accesibles en la tabla horaria.</title>`;
    for(let i=0;i<=4;i++) {
      const value=ymax*i/4,yy=y(value);
      svg+=`<path d="M${left} ${yy}H${w-right}" class="plot-grid"/><text x="${left-9}" y="${yy+4}" text-anchor="end" class="plot-label">${format(value,value<10?2:0)}</text>`;
    }
    const ticks=[...new Set([start,...Array.from({length:end-start+1},(_,i)=>i+start).filter(hour=>(hour-start)%Math.max(1,Math.ceil((end-start)/5))===0),end])];
    for(const hour of ticks)svg+=`<text x="${x(hour)}" y="${h-16}" text-anchor="middle" class="plot-label">${hourLabel(hour)}</text>`;
    if(guides)for(const [value,color]of [[2,'#A86D0A'],[2.3,'#A6474D']]) svg+=`<path d="M${left} ${y(value)}H${w-right}" stroke="${color}" stroke-width="1.5" stroke-dasharray="6 5" fill="none"><title>Referencia Kh ${format(value)}</title></path>`;
    for(const s of usable) {
      let d='';
      for(let hour=start;hour<=end;hour++) {
        const value=s.values[hour-1];
        if(!Number.isFinite(value))continue;
        d+=(d?'L':'M')+x(hour)+' '+y(value)+' ';
      }
      svg+=`<path d="${d}" stroke="${s.color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
      for(let hour=start;hour<=end;hour++) {
        const value=s.values[hour-1];if(!Number.isFinite(value))continue;
        svg+=`<circle cx="${x(hour)}" cy="${y(value)}" r="3.5" fill="${s.color}" tabindex="0" role="img" aria-label="${escape(s.name)} ${hourLabel(hour)}: ${format(value)}"><title>${escape(s.name)} · ${hourLabel(hour)}: ${format(value)}</title></circle>`;
      }
    }
    svg+='</svg>';
    if(guides)svg+='<div class="guide-legend"><span>┄ Referencia 2,00</span><span>┄ Referencia 2,30</span></div>';
    target.innerHTML=svg;
  }

  function renderHeatmap(start,end) {
    const list=visible.filter(r=>r.kh);
    if(!list.length){$('heatmap').innerHTML='<p class="chart-empty">No hay curvas Kh en este ámbito.</p>';return;}
    const maximum=Math.max(...list.flatMap(r=>r.kh.slice(start-1,end)));
    let html='<table><caption class="sr-only">Valores de Kh por localidad y hora</caption><thead><tr><th scope="col">Localidad / red</th>';
    for(let hour=start;hour<=end;hour++)html+=`<th scope="col">${hourLabel(hour)}</th>`;
    html+='</tr></thead><tbody>';
    for(const record of list){
      html+=`<tr${record.id===selected.id?' class="selected-heat-row"':''}><th scope="row">${escape(record.name)}<small>${escape(record.canton)}</small></th>`;
      for(let hour=start;hour<=end;hour++){
        const value=record.kh[hour-1],intensity=value/maximum;
        html+=`<td style="background:rgba(11,131,159,${(0.06+intensity*.82).toFixed(3)});color:${intensity>.58?'#fff':'#073D59'}" title="${escape(record.name)} · ${hourLabel(hour)}: ${format(value)}">${format(value)}</td>`;
      }
      html+='</tr>';
    }
    $('heatmap').innerHTML=html+'</tbody></table>';
  }

  function update() {
    selected=records.find(r=>r.id===controls.population.value)||visible[0];
    if(!selected)return;
    let start=Number(controls.start.value),end=Number(controls.end.value);
    if(start>end){end=start;controls.end.value=String(end);}
    refreshComparison();
    const consumption=model.statistics(selected.consumption,start,end),kh=model.statistics(selected.kh,start,end);
    $('selected-name').textContent=selected.name;
    $('selected-location').textContent=selected.province+' / '+selected.canton;
    $('series-coverage').textContent=[selected.consumption?'Consumo disponible':null,selected.kh?'Kh disponible':null].filter(Boolean).join(' · ');
    $('selection-summary').textContent=`${visible.length} localidades o redes en el ámbito · ${hourLabel(start)}–${hourLabel(end)} · ${end-start+1} intervalos horarios. KPIs de la localidad seleccionada.`;
    $('record-notes').hidden=!selected.notes.length;
    $('record-notes').textContent=selected.notes.join(' ');
    $('kpi-mean').textContent=format(consumption.mean);
    $('kpi-max').textContent=format(consumption.max);
    $('kpi-hour').textContent=consumption.peakHours.length?consumption.peakHours.map(hourLabel).join(', '):'—';
    $('kpi-kh').textContent=format(kh.max);
    chart($('consumption-chart'),[{name:selected.name,values:selected.consumption,color:'#0B839F'}],start,end,'Consumo horario de '+selected.name);
    chart($('kh-chart'),[{name:selected.name,values:selected.kh,color:'#035F84'}],start,end,'Kh original de '+selected.name,controls.guides.checked);
    $('consumption-note').textContent=selected.consumption?'L/h según el archivo. No se interpreta todavía como consumo total de la población ni como consumo por habitante.':'No se ha vinculado una serie de consumo a esta subred.';
    const compared=records.find(r=>r.id===controls.compare.value),metric=controls.metric.value;
    const unit=metric==='kh'?'Kh original':'Consumo registrado (L/h)';
    if(compared){
      chart($('comparison-chart'),[{name:selected.name,values:selected[metric],color:'#0B839F'},{name:compared.name,values:compared[metric],color:'#B96C30'}],start,end,unit+' de dos localidades',metric==='kh'&&controls.guides.checked);
      $('comparison-legend').innerHTML=`<span><i style="background:#0B839F"></i>${escape(selected.name)} · ${escape(selected.canton)}</span><span><i style="background:#B96C30"></i>${escape(compared.name)} · ${escape(compared.canton)}</span>`;
      const a=model.statistics(selected[metric],start,end),b=model.statistics(compared[metric],start,end);
      $('comparison-note').textContent=`${unit}. Máximo seleccionado: ${format(a.max)} · Máximo comparado: ${format(b.max)}. ${!selected[metric]||!compared[metric]?'Una de las localidades no tiene esta variable; no se representa como cero. ':''}${compared.notes.join(' ')}`;
    }else{
      $('comparison-chart').innerHTML='<div class="chart-empty">Elige una segunda localidad para superponer sus curvas.</div>';
      $('comparison-legend').replaceChildren();$('comparison-note').textContent='Puedes comparar redes de distintos cantones o provincias.';
    }
    let html='<table><caption class="sr-only">Valores horarios de la selección y de la comparación</caption><thead><tr><th scope="col">Hora</th><th scope="col">Consumo (L/h)</th><th scope="col">Kh original</th>'+(compared?`<th scope="col">${escape(compared.name)} · ${unit}</th>`:'')+'</tr></thead><tbody>';
    for(let hour=start;hour<=end;hour++)html+=`<tr><th scope="row">${hourLabel(hour)}</th><td>${format(selected.consumption?.[hour-1]??null)}</td><td>${format(selected.kh?.[hour-1]??null)}</td>${compared?`<td>${format(compared[metric]?.[hour-1]??null)}</td>`:''}</tr>`;
    $('hourly-table').innerHTML=html+'</tbody></table>';
    $('source-note').textContent=`${dataset.sourceName} · ${selected.sourceConsumption?'Consumo: '+selected.sourceConsumption.sheet+'!'+selected.sourceConsumption.range:'Consumo: sin serie vinculada'} · ${selected.sourceKh?'Kh: '+selected.sourceKh.sheet+'!'+selected.sourceKh.range:'Kh: sin serie vinculada'}. — indica que no hay dato disponible.`;
    renderHeatmap(start,end);
  }

  options(controls.province,sorted(records.map(r=>r.province)).map(name=>({label:name,value:name})),'Todas las provincias');
  for(const control of [controls.start,controls.end])options(control,Array.from({length:24},(_,i)=>({label:hourLabel(i+1),value:String(i+1)})),null);
  controls.start.value='1';controls.end.value='24';
  controls.province.addEventListener('change',()=>{controls.canton.value='';refreshCantons();});
  controls.canton.addEventListener('change',refreshPopulations);
  for(const control of [controls.population,controls.start,controls.end,controls.compare,controls.metric,controls.guides])control.addEventListener('change',update);
  $('reset-filters').addEventListener('click',()=>{controls.province.value='';controls.canton.value='';controls.population.value='';controls.start.value='1';controls.end.value='24';controls.compare.value='';controls.metric.value='kh';controls.guides.checked=true;refreshCantons();});
  $('download-data').addEventListener('click',()=>{
    const blob=new Blob([model.csv(selected,Number(controls.start.value),Number(controls.end.value))],{type:'text/csv;charset=utf-8'});
    const url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download=`aqua-datos-${selected.id}-${controls.start.value}-${controls.end.value}.csv`;link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  refreshCantons();
})();
