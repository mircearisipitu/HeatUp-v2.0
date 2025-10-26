// HeatUp v2 PWA prototype
const LANG = {"en": {"slogan": "Real People. Real Moments.", "hero_title": "Find your match, your vibe, or your next big idea \u2014 across Europe.", "nearby_title": "Nearby Matches / Services", "btn_scan": "Scan Nearby", "notify": "Enable Notifications"}, "ro": {"slogan": "Oameni reali. Conexiuni reale.", "hero_title": "G\u0103se\u0219te-\u021bi potrivirea, vibra\u021bia sau urm\u0103toarea mare idee \u2014 \u00een toat\u0103 Europa.", "nearby_title": "Potriviri / Servicii din apropiere", "btn_scan": "Scanare", "notify": "Activeaz\u0103 notific\u0103ri"}, "fr": {"slogan": "Des personnes r\u00e9elles. Des moments r\u00e9els.", "hero_title": "Trouvez votre match, votre vibe, ou votre prochaine grande id\u00e9e \u2014 \u00e0 travers l'Europe.", "nearby_title": "Correspondances / Services \u00e0 proximit\u00e9", "btn_scan": "Scanner", "notify": "Activer notifications"}, "de": {"slogan": "Echte Menschen. Echte Momente.", "hero_title": "Finde dein Match, deine Stimmung oder deine n\u00e4chste gro\u00dfe Idee \u2014 in ganz Europa.", "nearby_title": "Nahe Matches / Dienste", "btn_scan": "Scannen", "notify": "Benachrichtigungen"}, "it": {"slogan": "Persone reali. Momenti reali.", "hero_title": "Trova la tua corrispondenza, il tuo vibe, o la tua prossima grande idea \u2014 in tutta Europa.", "nearby_title": "Match / Servizi vicini", "btn_scan": "Scansiona", "notify": "Attiva notifiche"}, "es": {"slogan": "Personas reales. Momentos reales.", "hero_title": "Encuentra tu match, tu vibra, o tu pr\u00f3xima gran idea \u2014 por toda Europa.", "nearby_title": "Matches / Servicios cercanos", "btn_scan": "Escanear", "notify": "Activar notificaciones"}};
let currentLang = 'en';

const langSelect = document.getElementById('lang');
const sloganEl = document.getElementById('slogan');
const heroTitle = document.getElementById('hero-title');
const nearbyTitle = document.getElementById('nearby-title');
const btnScan = document.getElementById('btn-scan');
const btnPerm = document.getElementById('btn-perm');
const matchesEl = document.getElementById('matches');
const rangeSelect = document.getElementById('range');
const customRangeLabel = document.getElementById('custom-range-label');
const customRangeInput = document.getElementById('custom-range');
const modeEl = document.getElementById('mode');

// populate language selector
for(const k of Object.keys(LANG)){
  const o = document.createElement('option'); o.value=k; o.textContent = k.toUpperCase(); langSelect.appendChild(o);
}
langSelect.value = currentLang;

// switch language
function applyLang(l){
  currentLang = l;
  const t = LANG[l] || LANG['en'];
  sloganEl.textContent = t.slogan;
  heroTitle.textContent = t.hero_title;
  nearbyTitle.textContent = t.nearby_title;
  btnScan.textContent = t.btn_scan;
  btnPerm.textContent = t.notify;
}
langSelect.addEventListener('change', ()=> applyLang(langSelect.value));
applyLang(currentLang);

// map init
let map, userPos=null, marker=null, circle=null;
function initMap(){
  map = L.map('map').setView([46.0, 14.0], 5);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom:19}).addTo(map);
}
function showUser(lat,lng, setView=true){
  if(marker){ map.removeLayer(marker); }
  marker = L.marker([lat,lng]).addTo(map).bindPopup('You');
  if(circle){ map.removeLayer(circle); }
  const km = getEffectiveRangeKm();
  circle = L.circle([lat,lng], {radius: km*1000, color:'#FF7A66', fillOpacity:0.06}).addTo(map);
  if(setView) map.setView([lat,lng], determineZoom(km));
}
function determineZoom(km){
  if(km<=1) return 15;
  if(km<=5) return 13;
  if(km<=20) return 11;
  if(km<=100) return 8;
  if(km<=500) return 6;
  return 5;
}
function getEffectiveRangeKm(){
  const range = rangeSelect.value;
  if(range==='nearby') return 50;
  if(range==='country') return 800;
  if(range==='europe') return 2500;
  if(range==='custom') return Math.max(1, parseFloat(customRangeInput.value)||200);
  return 50;
}

// haversine
function haversine(lat1, lon1, lat2, lon2){
  const toRad = v=>v*Math.PI/180;
  const R=6371;
  const dLat = toRad(lat2-lat1);
  const dLon = toRad(lon2-lon1);
  const a = Math.sin(dLat/2)*Math.sin(dLat/2)+Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dLon/2)*Math.sin(dLon/2);
  return R*2*Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}
function randomOffset(maxKm){
  const r = Math.random()*maxKm;
  const angle = Math.random()*2*Math.PI;
  const dx = r*Math.cos(angle)/111;
  const dy = r*Math.sin(angle)/111;
  return [dx,dy];
}

let mockProfiles = [];

function generateMockProfiles(lat,lng,count=30,maxKm=1000){
  mockProfiles=[];
  const modes = ['casual','events','short_term','long_term','collab','services'];
  const names = ['Alex','Maria','Ioana','Andrei','Sergiu','Laura','Mihai','Elena','Cristi','Roxana','Luca','Sofia','Marco','Anna','Lucas','Emma'];
  for(let i=0;i<count;i++){
    const [ox,oy]=randomOffset(maxKm);
    const pLat = lat+ox; const pLon = lng+oy;
    const name = names[Math.floor(Math.random()*names.length)];
    const age = 20 + Math.floor(Math.random()*20);
    const mode = modes[Math.floor(Math.random()*modes.length)];
    const bio = ['Available now','Looking to collaborate','Travel buddy','Quick meetup','Local helper'][Math.floor(Math.random()*5)];
    mockProfiles.push({id:'p'+i,name,age,lat:pLat,lon:pLon,mode,bio});
  }
}

function renderMatches(filtered){
  matchesEl.innerHTML='';
  filtered.forEach(p=>{
    const li=document.createElement('li'); li.className='match';
    li.innerHTML=`<div class="avatar">${p.name[0]}</div>
      <div class="meta"><div class="title"><strong>${p.name}, ${p.age}</strong><small>${p.distance.toFixed(1)} km</small></div>
      <div class="subtitle">${p.mode} · ${p.bio}</div></div>
      <div><button class="btn small" onclick="openProfile('${p.id}')">Chat</button></div>`;
    matchesEl.appendChild(li);
  });
}

function openProfile(id){
  const p = mockProfiles.find(x=>x.id===id);
  alert(`${p.name}, ${p.age}\n${p.mode}\n${p.bio}\n(${p.distance.toFixed(1)} km)`);
}

function notifyDetailed(title,body){
  if(!("Notification" in window)) return;
  if(Notification.permission==="granted"){
    navigator.serviceWorker.getRegistration().then(reg=>{
      if(reg) reg.showNotification(title,{body,icon:'icons/icon-192.png',tag:'heatup-v2'});
      else alert(title+"\n"+body);
    });
  } else {
    console.log('Notify fallback:',title,body);
  }
}

// scan handler
btnScan.addEventListener('click', ()=>{
  if(!userPos){ alert('Location not set — allow location access'); return; }
  const maxKm = getEffectiveRangeKm();
  const maxGen = Math.max(20, Math.min(200, Math.round(maxKm/5)));
  generateMockProfiles(userPos.lat,userPos.lng, maxGen, Math.max(50, Math.min(3000, maxKm)));
  mockProfiles.forEach(p=> p.distance = haversine(userPos.lat,userPos.lng,p.lat,p.lon));
  const mode = modeEl.value;
  const filtered = mockProfiles.filter(p=> p.distance <= maxKm && (mode==='services' || p.mode===mode));
  renderMatches(filtered.sort((a,b)=>a.distance-b.distance));
  // add markers
  mockProfiles.forEach(p=>{
    L.circleMarker([p.lat,p.lon],{radius:6,color:'#FF6B5A'}).addTo(map).bindPopup(`${p.name}, ${p.age} — ${p.mode}`);
  });
  // detection: notify if anyone (any mode) within 1 km, show their mode in notif
  const anyNear = mockProfiles.find(p=> p.distance <= Math.min(1, maxKm));
  if(anyNear){
    notifyDetailed(`${anyNear.name}, ${anyNear.age} — ${anyNear.distance.toFixed(2)} km`, `Looking for: ${anyNear.mode}`);
  }
});

// permissions and service worker
btnPerm.addEventListener('click', async ()=>{
  if('Notification' in window) await Notification.requestPermission();
  if('serviceWorker' in navigator){
    try{ await navigator.serviceWorker.register('sw.js'); btnPerm.textContent = LANG[currentLang].notify; }
    catch(e){ console.warn(e); }
  }
});

// custom range toggle
rangeSelect.addEventListener('change', ()=>{
  if(rangeSelect.value==='custom') customRangeLabel.style.display='inline-flex';
  else customRangeLabel.style.display='none';
});

// geolocation start
function start(){
  initMap();
  if(navigator.geolocation){
    navigator.geolocation.getCurrentPosition(pos=>{
      userPos={lat:pos.coords.latitude,lng:pos.coords.longitude};
      showUser(userPos.lat,userPos.lng);
      generateMockProfiles(userPos.lat,userPos.lng,30,200);
    }, err=>{
      userPos={lat:45.1555,lng:23.3489};
      showUser(userPos.lat,userPos.lng);
      generateMockProfiles(userPos.lat,userPos.lng,30,200);
    }, {enableHighAccuracy:true});
  } else {
    userPos={lat:45.1555,lng:23.3489};
    showUser(userPos.lat,userPos.lng);
    generateMockProfiles(userPos.lat,userPos.lng,30,200);
  }
}

start();
