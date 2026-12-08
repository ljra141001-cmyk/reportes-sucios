const STORAGE_KEY = "reporta_limpio_v3";
const seed = [
  {id:"RL-0001",location:"Calle principal",type:"Basura doméstica",level:"Alto",description:"Acumulación frecuente de bolsas.",date:"2026-12-08",time:"08:30",status:"Pendiente",lat:19.4508,lng:-70.6972,photo:null},
  {id:"RL-0002",location:"Canaleta del sector",type:"Plástico",level:"Medio",description:"Botellas y fundas acumuladas.",date:"2026-12-08",time:"10:10",status:"En proceso",lat:19.4560,lng:-70.7040,photo:null}
];

let reports = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || seed;
let map;
let markers = [];
let userMarker;

function save(){localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));}
function nextId(){
  const n = reports.reduce((m,r)=>Math.max(m, parseInt((r.id||"").replace("RL-",""))||0),0)+1;
  return "RL-"+String(n).padStart(4,"0");
}

function initMap(){
  map = L.map("map").setView([19.451, -70.697], 14);

  // CAMBIO PRINCIPAL DE V3:
  // Ya no usamos tiles de OpenStreetMap que estaban devolviendo 403.
  // Usamos Esri World Street Map como mapa base.
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 19,
    attribution: '&copy; Esri, HERE, Garmin, Intermap, increment P Corp., GEBCO, USGS, FAO, NPS, NRCAN, GeoBase, IGN, Kadaster NL, Ordnance Survey, Esri Japan, METI, Esri China (Hong Kong), (c) OpenStreetMap contributors, GIS User Community'
  }).addTo(map);

  drawMarkers();
}

function drawMarkers(){
  markers.forEach(m=>m.remove()); markers=[];
  reports.filter(r=>Number.isFinite(r.lat)&&Number.isFinite(r.lng)).forEach(r=>{
    const marker=L.marker([r.lat,r.lng]).addTo(map);
    marker.bindPopup(`<b>${r.id}</b><br>${escapeHtml(r.location)}<br>${escapeHtml(r.type)}<br>Estado: ${escapeHtml(r.status)}`);
    markers.push(marker);
  });
}

function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));}

function locate(successMessage=true){
  if(!navigator.geolocation){alert("Este navegador no permite geolocalización.");return;}
  navigator.geolocation.getCurrentPosition(pos=>{
    const lat=pos.coords.latitude,lng=pos.coords.longitude;
    document.getElementById("lat").value=lat;
    document.getElementById("lng").value=lng;
    document.getElementById("gpsStatus").textContent=`GPS obtenido: ${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    if(userMarker) userMarker.remove();
    userMarker=L.marker([lat,lng]).addTo(map).bindPopup("Tu ubicación actual").openPopup();
    map.setView([lat,lng],16);
    if(successMessage) alert("Ubicación GPS obtenida correctamente.");
  },err=>{
    document.getElementById("gpsStatus").textContent="No se pudo obtener el GPS. Revisa el permiso del navegador.";
    alert("No se pudo obtener la ubicación. Verifica que el navegador tenga permiso de ubicación y que estés usando Live Server.");
  },{enableHighAccuracy:true,timeout:15000,maximumAge:0});
}

document.getElementById("gpsBtn").addEventListener("click",()=>locate(true));
document.getElementById("locateMapBtn").addEventListener("click",()=>locate(false));

document.getElementById("photo").addEventListener("change",e=>{
  const file=e.target.files[0];
  if(!file)return;
  const reader=new FileReader();
  reader.onload=()=>{document.getElementById("preview").src=reader.result;document.getElementById("preview").classList.remove("hidden");};
  reader.readAsDataURL(file);
});

document.getElementById("form").addEventListener("submit",e=>{
  e.preventDefault();
  const lat=parseFloat(document.getElementById("lat").value);
  const lng=parseFloat(document.getElementById("lng").value);
  const file=document.getElementById("photo").files[0];

  const finish=(photo=null)=>{
    const now=new Date();
    reports.push({
      id:nextId(),
      location:document.getElementById("location").value.trim(),
      type:document.getElementById("type").value,
      level:document.getElementById("level").value,
      description:document.getElementById("description").value.trim(),
      date:now.toISOString().slice(0,10),
      time:now.toLocaleTimeString("es-DO",{hour:"2-digit",minute:"2-digit"}),
      status:"Pendiente",
      lat:Number.isFinite(lat)?lat:null,
      lng:Number.isFinite(lng)?lng:null,
      photo
    });
    save(); e.target.reset();
    document.getElementById("lat").value="";document.getElementById("lng").value="";
    document.getElementById("gpsStatus").textContent="Todavía no se ha obtenido la ubicación.";
    document.getElementById("preview").classList.add("hidden");
    render();
    alert("Reporte guardado correctamente.");
  };

  if(file){
    const reader=new FileReader();
    reader.onload=()=>finish(reader.result);
    reader.readAsDataURL(file);
  }else finish(null);
});

function statusClass(s){return s==="Resuelto"?"green":s==="En proceso"?"yellow":"red";}
function render(){
  const text=document.getElementById("filterText").value.toLowerCase();
  const type=document.getElementById("filterType").value;
  const status=document.getElementById("filterStatus").value;
  const filtered=reports.filter(r=>{
    const hay=(r.location+" "+r.description).toLowerCase().includes(text);
    return hay&&(!type||r.type===type)&&(!status||r.status===status);
  });

  const tbody=document.getElementById("tbody");
  tbody.innerHTML=filtered.map(r=>`
    <tr>
      <td><b>${r.id}</b></td><td>${r.date}<br>${r.time}</td>
      <td>${escapeHtml(r.location)}</td><td>${escapeHtml(r.type)}</td>
      <td><span class="badge ${r.level==="Alto"?"red":r.level==="Medio"?"yellow":"green"}">${r.level}</span></td>
      <td><span class="badge ${statusClass(r.status)}">${r.status}</span></td>
      <td>${Number.isFinite(r.lat)?"Sí":"No"}</td>
      <td><select onchange="changeStatus('${r.id}',this.value)">
        ${["Pendiente","En proceso","Resuelto"].map(s=>`<option ${s===r.status?"selected":""}>${s}</option>`).join("")}
      </select></td>
    </tr>`).join("");

  document.getElementById("statTotal").textContent=reports.length;
  document.getElementById("statPending").textContent=reports.filter(r=>r.status==="Pendiente").length;
  document.getElementById("statProcess").textContent=reports.filter(r=>r.status==="En proceso").length;
  document.getElementById("statSolved").textContent=reports.filter(r=>r.status==="Resuelto").length;
  document.getElementById("highCount").textContent=reports.filter(r=>r.level==="Alto").length;
  document.getElementById("gpsCount").textContent=reports.filter(r=>Number.isFinite(r.lat)).length;

  const counts=(key)=>reports.reduce((a,r)=>(a[r[key]]=(a[r[key]]||0)+1,a),{});
  const top=(obj)=>Object.entries(obj).sort((a,b)=>b[1]-a[1])[0]?.[0]||"—";
  document.getElementById("topType").textContent=top(counts("type"));
  document.getElementById("topLocation").textContent=top(counts("location"));

  const gps=reports.filter(r=>Number.isFinite(r.lat)).length;
  document.getElementById("analysisText").textContent=reports.length
    ? `El análisis muestra ${reports.length} reporte(s). Se identifican ${reports.filter(r=>r.level==="Alto").length} de prioridad alta y ${gps} con GPS. Estos datos permiten comparar evidencias, detectar patrones y priorizar las zonas que requieren atención.`
    : "Registra varios reportes para identificar patrones, causas y puntos críticos.";

  if(map) drawMarkers();
}

function changeStatus(id,value){
  const r=reports.find(x=>x.id===id); if(!r)return;
  r.status=value; save(); render();
}

["filterText","filterType","filterStatus"].forEach(id=>document.getElementById(id).addEventListener("input",render));
document.getElementById("filterType").innerHTML='<option value="">Todos los tipos</option>'+
  [...new Set(reports.map(r=>r.type))].map(t=>`<option>${escapeHtml(t)}</option>`).join("");

initMap();
render();
