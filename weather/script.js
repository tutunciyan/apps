let _instId=new URLSearchParams(location.search).get('id')||'';
const cfgKey=()=>`wu_cfg_${_instId}`;
const histKey=()=>`wu_hist_${_instId}`;
function assignId(){
  if(!_instId){
    _instId=(crypto.randomUUID?.()?.replace(/-/g,'').slice(0,8))||Math.random().toString(16).slice(2,10);
    history.replaceState(null,'',`?id=${_instId}`);
  }
  _showInstId();
}
function _showInstId(){
  const el=$('instId');if(el)el.textContent=_instId;
  const w=$('instRow');if(w)w.classList.toggle('h',!_instId);
}
function copyInstUrl(){
  navigator.clipboard?.writeText(location.origin+location.pathname+'?id='+_instId).catch(()=>{});
}

const WMO_ICONS={
  0:'☀️',1:'🌤️',2:'⛅',3:'☁️',
  45:'🌫️',48:'🌫️',
  51:'🌦',53:'🌦',55:'🌦',56:'🌧',57:'🌧',
  61:'🌧',63:'🌧',65:'🌧',66:'🌧',67:'🌧',
  71:'❄️',73:'❄️',75:'❄️',77:'❄️',
  80:'🌦',81:'🌦',82:'🌦',85:'🌨',86:'🌨',
  95:'⛈',96:'⛈',99:'⛈'
};
const WMO_COND={
  0:'Clear Sky',1:'Mainly Clear',2:'Partly Cloudy',3:'Overcast',
  45:'Fog',48:'Freezing Fog',
  51:'Light Drizzle',53:'Moderate Drizzle',55:'Heavy Drizzle',
  56:'Light Freezing Drizzle',57:'Freezing Drizzle',
  61:'Light Rain',63:'Moderate Rain',65:'Heavy Rain',
  66:'Light Freezing Rain',67:'Freezing Rain',
  71:'Light Snow',73:'Moderate Snow',75:'Heavy Snow',77:'Snow Grains',
  80:'Light Rain Showers',81:'Rain Showers',82:'Heavy Rain Showers',
  85:'Light Snow Showers',86:'Snow Showers',
  95:'Thunderstorm',96:'Thunderstorm & Hail',99:'Thunderstorm & Heavy Hail'
};
const DIRS=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
const dirOf=d=>DIRS[Math.round(d/22.5)%16];
const $=id=>document.getElementById(id);
const st=(id,v)=>{const e=$(id);if(e)e.textContent=v;};
const f1=v=>v!=null?Number(v).toFixed(1):'—';
const f0=v=>v!=null?Math.round(Number(v)).toString():'—';

// ── CONFIG ──
let cfg={stationId:'',apiKey:'',units:'m',refresh:300,days:16};
function loadCfg(){if(!_instId)return;try{const s=localStorage.getItem(cfgKey());if(s)cfg={...cfg,...JSON.parse(s)};}catch(e){}}
function saveCfg(){if(!_instId)return;try{localStorage.setItem(cfgKey(),JSON.stringify(cfg));}catch(e){}}

// ── HISTORY (pressure trend + daily peaks) ──
let hist=[];
function loadHist(){if(!_instId){hist=[];return;}try{hist=JSON.parse(localStorage.getItem(histKey())||'[]');}catch(e){hist=[];}}
function saveHist(){
  if(!_instId)return;
  const cut=Date.now()-25*3600*1000;
  hist=hist.filter(r=>r.ts>cut);
  try{localStorage.setItem(histKey(),JSON.stringify(hist));}catch(e){}
}
function pushReading(ts,pres,wind,solar){
  hist.push({ts,pres:+pres||0,wind:+wind||0,solar:+solar||0});
  saveHist();
}
function pressTrend(curPres,nowTs){
  const target=nowTs-3*3600*1000;
  const old=[...hist].filter(r=>r.ts<=target).sort((a,b)=>b.ts-a.ts)[0];
  if(!old)return{txt:'—',ch:null};
  const d=curPres-old.pres;
  return{txt:d>0.3?'Rising':d<-0.3?'Falling':'Steady',ch:d};
}
function dayPeak(field,cur,nowTs){
  const mn=new Date(nowTs);mn.setHours(0,0,0,0);
  const vals=hist.filter(r=>r.ts>=mn.getTime()).map(r=>r[field]);
  vals.push(+cur||0);
  return Math.max(0,...vals);
}

// ── UV ──
function uvInfo(u){
  if(u>=11)return{lv:'Extreme',  col:'#c040c0',pr:'SPF 50+, avoid sun'};
  if(u>=8) return{lv:'Very High',col:'#c040c0',pr:'SPF 50+, avoid 10am–4pm'};
  if(u>=6) return{lv:'High',     col:'#f06030',pr:'SPF 30+, seek shade'};
  if(u>=3) return{lv:'Moderate', col:'#f0c030',pr:'SPF 15+ recommended'};
  if(u>=1) return{lv:'Low',      col:'var(--green)',pr:'No protection needed'};
  return   {lv:'None',           col:'var(--green)',pr:'No protection needed'};
}

// ── UNITS ──
const isM=()=>cfg.units==='m';
function windU(){return isM()?' km/h':' mph';}
function presU(){return isM()?' hPa':' inHg';}
function precU(){return isM()?' mm':' in';}
function presAngle(p){
  const lo=isM()?960:28.4,hi=isM()?1060:31.3;
  return Math.max(-90,Math.min(90,((p-lo)/(hi-lo))*180-90));
}
function presLabels(){return isM()?['960','1060']:['28.4','31.3'];}

// ── RENDER OBS ──
function renderObs(obs,fc){
  const m=isM()?obs.metric:obs.imperial;
  if(!m)return;
  const ts=obs.obsTimeUtc?new Date(obs.obsTimeUtc).getTime():Date.now();

  pushReading(ts, m.pressure, m.windSpeed, obs.solarRadiation??0);
  const pt=pressTrend(+m.pressure||0,ts);
  const wPk=dayPeak('wind',m.windSpeed,ts);
  const sPk=dayPeak('solar',obs.solarRadiation??0,ts);

  // Header
  st('stnId',obs.stationID||cfg.stationId);
  st('stnLoc',obs.neighborhood||'');
  lastObsTs=ts; st('obsAgo','just now');
  $('connDot').className='dot on'; st('connTxt','CONNECTED');

  // Temperature
  const temp=m.temp!=null?+m.temp:null;
  if(temp!=null){
    const tStr=temp.toFixed(1);
    const dot=tStr.indexOf('.');
    st('tInt',tStr.slice(0,dot));
    st('tDec',tStr.slice(dot));
  }
  st('tUnit',isM()?'°C':'°F');
  const fl=temp!=null?(temp<10?(m.windChill??temp):temp>26?(m.heatIndex??temp):temp):null;
  st('tFl',fl!=null?f0(fl):'—');

  // Condition from Open-Meteo forecast day[0]
  let icon='🌡️',cname='';
  if(fc?.daily?.weathercode?.[0]!=null){
    const wc=fc.daily.weathercode[0];
    icon=WMO_ICONS[wc]||'🌡️';
    cname=WMO_COND[wc]||'';
  }
  if(!cname){
    const sol=+(obs.solarRadiation??0);
    cname=sol>500?'Sunny':sol>100?'Partly Cloudy':sol>0?'Mostly Cloudy':'Cloudy';
  }
  $('cIcon').textContent=icon; st('cName',cname); st('cDesc','');

  // Lo/Hi
  const tlo=fc?.daily?.temperature_2m_min?.[0];
  const thi=fc?.daily?.temperature_2m_max?.[0];
  st('tLo',tlo!=null?f0(tlo)+'°':'—');
  st('tHi',thi!=null?f0(thi)+'°':'—');
  if(tlo!=null&&thi!=null&&thi>tlo&&temp!=null){
    $('thumb').style.left=Math.max(2,Math.min(98,(temp-tlo)/(thi-tlo)*100))+'%';
  }

  // Humidity ring
  const hum=+obs.humidity||0;
  st('vHum',hum); st('vDew',f1(m.dewpt));
  $('hArc').setAttribute('stroke-dashoffset',(169.6*(1-hum/100)).toFixed(1));

  // Wind
  st('vWind',f1(m.windSpeed)); $('vWindU').textContent=windU();
  st('vWDir',dirOf(obs.winddir||0)); st('vWDeg',obs.winddir||0);
  st('vGust',f1(m.windGust)); $('vGustU').textContent=windU();
  st('vWPk',f1(wPk)); $('vWPkU').textContent=windU();
  $('wNeedle').setAttribute('transform',`rotate(${obs.winddir||0} 34 34)`);

  // Pressure
  const pres=+(m.pressure||0);
  st('vPres',isM()?f0(pres):f1(pres)); $('vPresU').textContent=presU();
  st('vPTrend',pt.txt);
  $('vPArrow').textContent=pt.ch===null?'—':pt.ch>0?'▲':'▼';
  if(pt.ch!==null){
    const c=pt.ch,abs=Math.abs(c).toFixed(isM()?2:3);
    st('vPCh',(c>=0?'+':'−')+abs);
  } else st('vPCh','—');
  $('vPChU').textContent=presU();
  $('pNeedle').setAttribute('transform',`rotate(${presAngle(pres).toFixed(1)} 33 44)`);
  const [plo,phi]=presLabels(); st('pLo',plo); st('pHi',phi);

  // Precip
  const prec=+(m.precipTotal??0);
  const rate=+(m.precipRate??0);
  st('vPrec',f1(prec)); $('vPrecU').textContent=precU().trim();
  st('vRate',f1(rate)); $('vRateU').textContent=isM()?' mm/hr':' in/hr';
  st('v7d','—'); $('v7dU').textContent=precU();
  const maxP=isM()?50:2;
  const rh=Math.min(42,prec/maxP*42);
  $('rCol').setAttribute('y',62-rh); $('rCol').setAttribute('height',rh);

  // UV
  const uv=+(obs.uv??0); const ui=uvInfo(uv);
  st('vUV',uv); $('vUVLv').textContent=ui.lv; $('vUVLv').style.color=ui.col;
  st('vUVPr',ui.pr);
  [['uvL',1],['uvM',3],['uvH',6],['uvVH',8],['uvX',11]].forEach(([id,th])=>{
    $(id).style.opacity=uv>=th?'0.8':'0';
  });

  // Solar
  const sol=+(obs.solarRadiation??0);
  st('vSol',f1(sol)); st('vSolPk',f0(sPk));
  const frac=sPk>0?Math.min(1,sol/sPk):sol>0?0.5:0;
  const rc=Math.round(100+frac*155), gc=Math.round(80+frac*110);
  const col=`rgb(${rc},${gc},40)`;
  $('sDisc').setAttribute('fill',col); $('sDisc').setAttribute('opacity',(0.18+frac*.72).toFixed(2));
  $('sRays').setAttribute('stroke',col); $('sRays').setAttribute('opacity',(0.18+frac*.62).toFixed(2));
}

function renderForecast(daily){
  const row=$('fRow'); row.innerHTML='';
  if(!daily?.time) return;
  const n=Math.min(cfg.days||16,daily.time.length);
  st('fcastTitle',`${n}-Day Forecast`);
  for(let i=0;i<n;i++){
    const c=document.createElement('div');
    c.className='fc'+(i===0?' td':'');
    const d=new Date(daily.time[i]+'T12:00:00');
    const dow=d.toLocaleDateString('en-US',{weekday:'short'}).toUpperCase();
    const day=i===0?'TODAY':dow;
    const dt=d.toLocaleDateString('en-US',{month:'short',day:'numeric'});
    const wc=daily.weathercode?.[i];
    const icon=WMO_ICONS[wc]||'🌤️';
    const hi=daily.temperature_2m_max?.[i];
    const lo=daily.temperature_2m_min?.[i];
    const pct=daily.precipitation_probability_max?.[i]??0;
    c.innerHTML=`<div class="fcd">${day}</div><div class="fcdt">${dt}</div>`+
      `<div class="fcic">${icon}</div>`+
      `<div class="fct"><span class="fchi">${hi!=null?Math.round(hi)+'°':'—'}</span> `+
      `<span class="fclo">${lo!=null?Math.round(lo)+'°':'—'}</span></div>`+
      `<div class="fcp">💧 ${pct}%</div>`+
      `<div class="fcbar"><div class="fcbf" style="width:${pct}%"></div></div>`;
    row.appendChild(c);
  }
}

// ── AGO TICKER ──
let lastObsTs=null;
function fmtAgo(ts){
  const s=Math.round((Date.now()-ts)/1000);
  if(s<30)  return 'just now';
  if(s<90)  return `${s} sec ago`;
  if(s<3600)return `${Math.round(s/60)} min ago`;
  return `${Math.floor(s/3600)}h ago`;
}
function tickAgo(){if(lastObsTs)st('obsAgo',fmtAgo(lastObsTs));}
setInterval(tickAgo,10000);

// ── FETCH ──
let timer=null;

async function fetchData(firstLoad=false){
  if(firstLoad){$('spinEl').classList.remove('h');$('dash').classList.add('h');}
  $('errBar').style.display='none';
  try{
    const obsUrl=`https://api.weather.com/v2/pws/observations/current`+
      `?stationId=${encodeURIComponent(cfg.stationId)}&format=json&units=${cfg.units}`+
      `&numericPrecision=decimal&apiKey=${encodeURIComponent(cfg.apiKey)}`;
    const obsRes=await fetch(obsUrl);
    if(!obsRes.ok){
      const msg={401:'Invalid API key.',403:'Invalid API key.',404:'Station not found.'}[obsRes.status]||`Error ${obsRes.status}`;
      throw new Error(msg);
    }
    const obsJson=await obsRes.json();
    const obs=obsJson.observations?.[0];
    if(!obs) throw new Error('No data returned for this station.');

    let fc=null;
    if(obs.lat!=null&&obs.lon!=null&&cfg.days>0){
      try{
        const tUnit=isM()?'celsius':'fahrenheit';
        const pUnit=isM()?'mm':'inch';
        const fcUrl=`https://api.open-meteo.com/v1/forecast`+
          `?latitude=${obs.lat}&longitude=${obs.lon}&forecast_days=${cfg.days||16}&timezone=auto`+
          `&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max`+
          `&temperature_unit=${tUnit}&precipitation_unit=${pUnit}`;
        const fcRes=await fetch(fcUrl);
        if(fcRes.ok) fc=await fcRes.json();
      }catch(e){/* forecast optional */}
    }

    $('spinEl').classList.add('h');
    $('hdr').classList.remove('h');
    $('dash').classList.remove('h');
    $('fcastEl').classList.toggle('h',!fc?.daily||cfg.days===0);

    renderObs(obs,fc);
    if(fc?.daily&&cfg.days>0) renderForecast(fc.daily);

  }catch(e){
    $('spinEl').classList.add('h');
    if($('dash').classList.contains('h')){
      $('setupErr').textContent=e.message||'Connection failed.';
      $('overlay').classList.remove('h');
    }else{
      const b=$('errBar');
      b.textContent=`⚠ Refresh failed: ${e.message||'Network error'} — showing last data.`;
      b.style.display='block';
    }
  }
}

function startTimer(){
  clearInterval(timer);
  timer=setInterval(()=>fetchData(false),(cfg.refresh||300)*1000);
}

function manualRefresh(){
  const btn=$('refreshBtn');
  if(btn){btn.disabled=true;btn.style.opacity='.4';}
  fetchData(false).then(()=>{
    startTimer();
    if(btn){btn.disabled=false;btn.style.opacity='';}
  }).catch(()=>{
    if(btn){btn.disabled=false;btn.style.opacity='';}
  });
}

document.addEventListener('visibilitychange',()=>{
  if(!document.hidden){fetchData(false);startTimer();}
  else clearInterval(timer);
});

// ── CLOCK ──
function tickClock(){
  const n=new Date(),h=n.getHours(),m=n.getMinutes().toString().padStart(2,'0');
  const ap=h>=12?'PM':'AM',h12=h%12||12;
  $('clock').innerHTML=`${h12}:${m}<sup>${ap}</sup>`;
  const D=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const M=['January','February','March','April','May','June','July','August','September','October','November','December'];
  $('cdate').textContent=`${D[n.getDay()]}, ${M[n.getMonth()]} ${n.getDate()}`;
}
tickClock(); setInterval(tickClock,1000);

// ── CONFIG UI ──
function connect(){
  const sid=($('cfgStn').value||'').trim().toUpperCase();
  const key=($('cfgKey').value||'').trim();
  if(!sid){$('setupErr').textContent='Enter a station ID.';return;}
  if(!key){$('setupErr').textContent='Enter your API key.';return;}
  $('setupErr').textContent='';
  assignId();
  cfg={stationId:sid,apiKey:key,units:$('cfgUnits').value,refresh:+$('cfgRef').value||300,days:+$('cfgDays').value||16};
  saveCfg(); loadHist();
  $('overlay').classList.add('h');
  fetchData(true).then(()=>startTimer());
}

function openCfg(){
  $('cfgStn').value=cfg.stationId; $('cfgKey').value=cfg.apiKey;
  $('cfgUnits').value=cfg.units; $('cfgRef').value=cfg.refresh; $('cfgDays').value=cfg.days||16;
  $('setupErr').textContent=''; _showInstId(); $('overlay').classList.remove('h');
}

// ── INIT ──
loadCfg(); loadHist();
const _p=new URLSearchParams(location.search);
const _urlStn=(_p.get('station')||_p.get('stationId')||'').trim().toUpperCase();
const _urlKey=(_p.get('key')||_p.get('apiKey')||'').trim();
if(_urlStn&&_urlKey){
  if(!_instId){_instId=_urlStn.toLowerCase().replace(/[^a-z0-9]/g,'_');history.replaceState(null,'',`?id=${_instId}`);}
  cfg.stationId=_urlStn;cfg.apiKey=_urlKey;
  if(_p.get('units'))cfg.units=_p.get('units');
  if(_p.get('refresh'))cfg.refresh=+_p.get('refresh')||cfg.refresh;
  saveCfg();
  $('overlay').classList.add('h');
  fetchData(true).then(()=>startTimer());
}else if(_instId&&cfg.stationId&&cfg.apiKey){
  $('overlay').classList.add('h');
  fetchData(true).then(()=>startTimer());
}else{
  _showInstId();
}
