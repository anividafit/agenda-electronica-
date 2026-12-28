const DIAS=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
let rutina=JSON.parse(localStorage.getItem('af_rutina')||'{}');
let registros=JSON.parse(localStorage.getItem('af_registros')||'{}');
let datos=JSON.parse(localStorage.getItem('af_datos')||'{}');
let mediciones=JSON.parse(localStorage.getItem('af_mediciones')||'{}');
let descargas=JSON.parse(localStorage.getItem('af_descargas')||'[]');
let mesActual=new Date();
let diaSeleccionado=null;

function irA(p){
  document.querySelectorAll('.pantalla').forEach(x=>x.classList.remove('activa'));
  const el=document.getElementById('pantalla-'+p);
  if(el)el.classList.add('activa');
  window.scrollTo(0,0);
  if(p==='rutina')renderRutina();
  if(p==='calendario')renderCalendario();
  if(p==='estadisticas')renderStats();
  if(p==='datos')cargarDatos();
}
function toggleOscuro(){
  document.body.classList.toggle('oscuro');
  localStorage.setItem('af_oscuro',document.body.classList.contains('oscuro')?'1':'0');
}
if(localStorage.getItem('af_oscuro')==='1')document.body.classList.add('oscuro');

function cargarDatos(){
  for(const k in datos){
    const el=document.getElementById('d-'+k);
    if(el)el.value=datos[k];
  }
}
function guardarDatos(){
  datos={};
  document.querySelectorAll('#pantalla-datos input,#pantalla-datos select').forEach(el=>{
    datos[el.id.replace('d-','')]=el.value;
  });
  localStorage.setItem('af_datos',JSON.stringify(datos));
  alert('Datos guardados');
}

function renderRutina(){
  const cont=document.getElementById('rutina-contenedor');
  cont.innerHTML='';
  DIAS.forEach(dia=>{
    const div=document.createElement('div');
    div.className='dia-rutina';
    div.innerHTML='<div class="dia-rutina-titulo">'+dia+'</div>';
    const ejercicios=rutina[dia]||[];
    ejercicios.forEach((ej,i)=>{
      const item=document.createElement('div');
      item.className='ejercicio-item';
      item.innerHTML='<div class="fila"><b>'+ej.nombre+'</b><button class="btn-eliminar" onclick="eliminarEjercicio(\''+dia+'\','+i+')">X</button></div>'+
        '<div class="plan">Plan: <input type="number" value="'+(ej.series||3)+'" onchange="editarPlan(\''+dia+'\','+i+',\'series\',this.value)"> series x <input type="number" value="'+(ej.reps||8)+'" onchange="editarPlan(\''+dia+'\','+i+',\'reps\',this.value)"> reps, RIR <input type="number" value="'+(ej.rir||2)+'" onchange="editarPlan(\''+dia+'\','+i+',\'rir\',this.value)"></div>';
      div.appendChild(item);
    });
    const btn=document.createElement('button');
    btn.className='btn-agregar';
    btn.textContent='+ Agregar ejercicio';
    btn.onclick=function(){agregarEjercicio(dia);};
    div.appendChild(btn);
    cont.appendChild(div);
  });
}
function agregarEjercicio(dia){
  const nombre=prompt('Nombre del ejercicio:');
  if(!nombre)return;
  if(!rutina[dia])rutina[dia]=[];
  rutina[dia].push({nombre:nombre.trim(),series:3,reps:8,rir:2});
  guardarRutina(false);
  renderRutina();
}
function eliminarEjercicio(dia,i){
  rutina[dia].splice(i,1);
  guardarRutina(false);
  renderRutina();
}
function editarPlan(dia,i,campo,valor){
  rutina[dia][i][campo]=+valor;
  guardarRutina(false);
}
function guardarRutina(mostrar){
  localStorage.setItem('af_rutina',JSON.stringify(rutina));
  if(mostrar!==false)alert('Rutina guardada');
}

function renderCalendario(){
  const grid=document.getElementById('calendario-grid');
  const titulo=document.getElementById('mes-titulo');
  const año=mesActual.getFullYear(),mes=mesActual.getMonth();
  titulo.textContent=mesActual.toLocaleDateString('es-ES',{month:'long',year:'numeric'});
  grid.innerHTML='';
  ['L','M','M','J','V','S','D'].forEach(d=>{
    const el=document.createElement('div');
    el.className='dia-semana';
    el.textContent=d;
    grid.appendChild(el);
  });
  const primerDia=new Date(año,mes,1).getDay();
  const offset=(primerDia+6)%7;
  for(let i=0;i<offset;i++)grid.appendChild(document.createElement('div'));
  const diasEnMes=new Date(año,mes+1,0).getDate();
  for(let d=1;d<=diasEnMes;d++){
    const fecha=año+'-'+String(mes+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
    const el=document.createElement('div');
    el.className='dia';
    el.textContent=d;
    const diaSemana=DIAS[(new Date(año,mes,d).getDay()+6)%7];
    if(rutina[diaSemana]&&rutina[diaSemana].length)el.classList.add('toca');
    if(registros[fecha])el.classList.add('hecho');
    if(descargas.indexOf(fecha)>=0)el.classList.add('descarga');
    el.onclick=function(){abrirRegistro(fecha);};
    grid.appendChild(el);
  }
}
function cambiarMes(delta){
  mesActual.setMonth(mesActual.getMonth()+delta);
  renderCalendario();
}

function abrirRegistro(fecha){
  diaSeleccionado=fecha;
  const partes=fecha.split('-').map(Number);
  const a=partes[0],m=partes[1],d=partes[2];
  const diaSemana=DIAS[(new Date(a,m-1,d).getDay()+6)%7];
  document.getElementById('registro-titulo').textContent=diaSemana+' '+d+'/'+m;
  const cont=document.getElementById('registro-contenedor');
  cont.innerHTML='';
  const ejercicios=rutina[diaSemana]||[];
  const reg=registros[fecha]||{};
  if(!ejercicios.length){
    cont.innerHTML='<p style="color:#666;font-size:14px;">No hay ejercicios en tu rutina para este día.</p>';
  }else{
    ejercicios.forEach((ej,i)=>{
      const data=(reg.ejercicios&&reg.ejercicios[i])||{};
      const card=document.createElement('div');
      card.className='ejercicio-card';
      let seriesHtml='';
      const nSeries=data.series&&data.series.length?data.series.length:ej.series;
      for(let s=0;s<nSeries;s++){
        const sd=(data.series&&data.series[s])||{};
        seriesHtml+='<div class="serie-fila"><span class="num">S'+(s+1)+'</span>'+
          '<input type="number" placeholder="kg" data-serie="'+s+'" data-campo="peso" value="'+(sd.peso||'')+'">'+
          '<input type="number" placeholder="reps" data-serie="'+s+'" data-campo="reps" value="'+(sd.reps||'')+'">'+
          '<input type="number" placeholder="RIR" data-serie="'+s+'" data-campo="rir" value="'+(sd.rir||'')+'">'+
          '</div>';
      }
      card.innerHTML='<div class="ejercicio-nombre">'+ej.nombre+'</div>'+seriesHtml;
      card.dataset.ejercicio=ej.nombre;
      cont.appendChild(card);
    });
  }
  document.getElementById('reg-notas').value=reg.notas||'';
  const foto=document.getElementById('foto-preview');
  if(reg.foto){
    foto.src=reg.foto;
    foto.classList.remove('oculto');
    foto.dataset.data=reg.foto;
  }else{
    foto.classList.add('oculto');
    foto.dataset.data='';
  }
  document.querySelectorAll('.pantalla').forEach(x=>x.classList.remove('activa'));
  document.getElementById('pantalla-registro').classList.add('activa');
  window.scrollTo(0,0);
}

function previewFoto(e){
  const file=e.target.files[0];
  if(!file)return;
  const reader=new FileReader();
  reader.onload=function(ev){
    const foto=document.getElementById('foto-preview');
    foto.src=ev.target.result;
    foto.classList.remove('oculto');
    foto.dataset.data=ev.target.result;
  };
  reader.readAsDataURL(file);
}

function guardarRegistro(){
  if(!diaSeleccionado)return;
  const cont=document.getElementById('registro-contenedor');
  const ejercicios=[];
  cont.querySelectorAll('.ejercicio-card').forEach(card=>{
    const nombre=card.dataset.ejercicio;
    const series=[];
    card.querySelectorAll('.serie-fila').forEach(fila=>{
      const obj={};
      fila.querySelectorAll('input').forEach(inp=>obj[inp.dataset.campo]=inp.value);
      series.push(obj);
    });
    ejercicios.push({nombre:nombre,series:series});
  });
  const fotoEl=document.getElementById('foto-preview');
  const fotoData=(fotoEl&&fotoEl.dataset&&fotoEl.dataset.data)?fotoEl.dataset.data:'';
  registros[diaSeleccionado]={
    ejercicios:ejercicios,
    notas:document.getElementById('reg-notas').value,
    foto:fotoData
  };
  localStorage.setItem('af_registros',JSON.stringify(registros));
  alert('Entrenamiento guardado');
  irA('calendario');
}

function marcarDescarga(){
  if(!diaSeleccionado)return;
  if(descargas.indexOf(diaSeleccionado)>=0){
    descargas=descargas.filter(function(f){return f!==diaSeleccionado;});
  }else{
    descargas.push(diaSeleccionado);
  }
  localStorage.setItem('af_descargas',JSON.stringify(descargas));
  alert('Día marcado como descarga');
  irA('calendario');
}

function fechaSemana(d){
  const lunes=new Date(d);
  const day=d.getDay()||7;
  lunes.setDate(d.getDate()-day+1);
  return lunes.toISOString().slice(0,10);
}

function abrirMedicionSemanal(){
  const hoy=new Date();
  const semana=fechaSemana(hoy);
  const m=mediciones[semana]||{};
  document.getElementById('m-peso').value=m.peso||'';
  document.getElementById('m-brazos').value=m.brazos||'';
  document.getElementById('m-cintura').value=m.cintura||'';
  document.getElementById('m-busto').value=m.busto||'';
  document.getElementById('m-gluteos').value=m.gluteos||'';
  document.getElementById('m-muslos').value=m.muslos||'';
  irA('medicion');
}

function guardarMedicion(){
  const hoy=new Date();
  const semana=fechaSemana(hoy);
  mediciones[semana]={
    peso:document.getElementById('m-peso').value,
    brazos:document.getElementById('m-brazos').value,
    cintura:document.getElementById('m-cintura').value,
    busto:document.getElementById('m-busto').value,
    gluteos:document.getElementById('m-gluteos').value,
    muslos:document.getElementById('m-muslos').value
  };
  localStorage.setItem('af_mediciones',JSON.stringify(mediciones));
  alert('Medición guardada');
  irA('calendario');
}

function renderStats(){
  const cont=document.getElementById('stats-contenedor');
  cont.innerHTML='';
  const fechas=Object.keys(registros).sort();
  if(!fechas.length){
    cont.innerHTML='<p style="color:#666;">Aún no hay entrenamientos registrados.</p>';
    return;
  }
  const ultimos=fechas.slice(-8);
  const volumenes=ultimos.map(function(f){
    let total=0;
    (registros[f].ejercicios||[]).forEach(function(e){
      (e.series||[]).forEach(function(s){total+=(+s.peso||0)*(+s.reps||0);});
    });
    return {fecha:f,vol:total};
  });
  let maxVol=1;
  volumenes.forEach(function(v){if(v.vol>maxVol)maxVol=v.vol;});
  const card=document.createElement('div');
  card.className='stat-card';
  let barrasHtml='';
  volumenes.forEach(function(v){
    barrasHtml+='<div class="barra" style="height:'+(v.vol/maxVol*100)+'%;"><span>'+Math.round(v.vol)+'</span></div>';
  });
  card.innerHTML='<b>Volumen total por sesión</b><div class="barras">'+barrasHtml+'</div><div class="barra-label">'+volumenes.map(function(v){return v.fecha.slice(5);}).join(' &nbsp; ')+'</div>';
  cont.appendChild(card);

  const mejores={};
  fechas.forEach(function(f){
    (registros[f].ejercicios||[]).forEach(function(e){
      (e.series||[]).forEach(function(s){
        if(!mejores[e.nombre]||(+s.peso||0)>mejores[e.nombre])mejores[e.nombre]=+s.peso||0;
      });
    });
  });
  const card2=document.createElement('div');
  card2.className='stat-card';
  let prHtml='';
  Object.keys(mejores).forEach(function(k){
    prHtml+='<div class="alerta">'+k+': <b>'+mejores[k]+' kg</b></div>';
  });
  card2.innerHTML='<b>Mejores marcas (PRs)</b>'+prHtml;
  cont.appendChild(card2);

  if(Object.keys(mediciones).length){
    const ms=Object.entries(mediciones).sort();
    const card3=document.createElement('div');
    card3.className='stat-card';
    let medHtml='';
    ms.forEach(function(par){
      const k=par[0],m=par[1];
      medHtml+='<div class="medicion-card">'+k+': Peso '+(m.peso||'-')+' · Brazos '+(m.brazos||'-')+' · Cintura '+(m.cintura||'-')+' · Glúteos '+(m.gluteos||'-')+'</div>';
    });
    card3.innerHTML='<b>Evolución de medidas</b>'+medHtml;
    cont.appendChild(card3);
  }

  const card4=document.createElement('div');
  card4.className='stat-card';
  card4.innerHTML='<b>Aviso</b>'+(volumenes.length>=3?'<div class="alerta">Revisa tu volumen semanal. Si llevas 3 semanas subiendo, considera descarga.</div>':'<div class="alerta">Aún no hay suficientes datos para avisarte.</div>');
  cont.appendChild(card4);
}

function abrirGaleria(){
  const cont=document.getElementById('galeria-contenedor');
  cont.innerHTML='';
  const conFoto=Object.entries(registros).filter(function(par){return par[1].foto;}).sort();
  if(!conFoto.length){
    cont.innerHTML='<p style="color:#666;">Aún no hay fotos guardadas.</p>';
  }else{
    conFoto.forEach(function(par){
      const f=par[0],r=par[1];
      const img=document.createElement('img');
      img.src=r.foto;
      img.title=f;
      img.onclick=function(){document.getElementById('comp-antes').value=f;};
      cont.appendChild(img);
    });
  }
  const selA=document.getElementById('comp-antes');
  const selB=document.getElementById('comp-despues');
  selA.innerHTML='';
  selB.innerHTML='';
  conFoto.forEach(function(par){
    const f=par[0];
    selA.innerHTML+='<option value="'+f+'">'+f+'</option>';
    selB.innerHTML+='<option value="'+f+'">'+f+'</option>';
  });
  if(conFoto.length)selB.selectedIndex=conFoto.length-1;
  irA('galeria');
}

function compararFotos(){
  const a=document.getElementById('comp-antes').value;
  const b=document.getElementById('comp-despues').value;
  const cont=document.getElementById('comparar-contenedor');
  cont.innerHTML='';
  if(registros[a]&&registros[a].foto){
    cont.innerHTML+='<div><img src="'+registros[a].foto+'"><div class="comp-label">Antes: '+a+'</div></div>';
  }
  if(registros[b]&&registros[b].foto){
    cont.innerHTML+='<div><img src="'+registros[b].foto+'"><div class="comp-label">Después: '+b+'</div></div>';
  }
}

function exportarDatos(){
  const data={rutina:rutina,registros:registros,datos:datos,mediciones:mediciones,descargas:descargas};
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='anividafit-backup.json';
  a.click();
}

function importarDatos(){
  const input=document.createElement('input');
  input.type='file';
  input.accept='.json';
  input.onchange=function(e){
    const file=e.target.files[0];
    const reader=new FileReader();
    reader.onload=function(ev){
      try{
        const data=JSON.parse(ev.target.result);
        if(data.rutina)rutina=data.rutina;
        if(data.registros)registros=data.registros;
        if(data.datos)datos=data.datos;
        if(data.mediciones)mediciones=data.mediciones;
        if(data.descargas)descargas=data.descargas;
        localStorage.setItem('af_rutina',JSON.stringify(rutina));
        localStorage.setItem('af_registros',JSON.stringify(registros));
        localStorage.setItem('af_datos',JSON.stringify(datos));
        localStorage.setItem('af_mediciones',JSON.stringify(mediciones));
        localStorage.setItem('af_descargas',JSON.stringify(descargas));
        alert('Datos importados');
        irA('inicio');
      }catch(e){alert('Archivo inválido');}
    };
    reader.readAsText(file);
  };
  input.click();
}

if('serviceWorker' in navigator){
  navigator.serviceWorker.register('sw.js');
}
