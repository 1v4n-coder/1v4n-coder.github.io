const USERS = [
  { id: 'V1ct0r', initials: 'V1', inside: false, lastTime: null },
  { id: 'Nur14', initials: 'N1', inside: false, lastTime: null },
  { id: 'Ju4n M1gu3l', initials: 'JM', inside: false, lastTime: null },
  { id: 'L0urd3s', initials: 'L0', inside: false, lastTime: null },
];

let log = [];
let activeFilter = 'all';

function loadState(){
 try{
  const saved = localStorage.getItem('presencia_v2');
  if(saved){
   const data = JSON.parse(saved);

   data.users.forEach(su=>{
    const u = USERS.find(x=>x.id===su.id);
    if(u){
     u.inside = su.inside;
     u.lastTime = su.lastTime;
    }
   });

   log = data.log || [];
  }
 }catch(e){}
}

function saveState(){
 localStorage.setItem('presencia_v2',JSON.stringify({
  users:USERS.map(u=>({
   id:u.id,
   inside:u.inside,
   lastTime:u.lastTime
  })),
  log
 }));
}

function updateClock(){
 const now = new Date();

 const h = String(now.getHours()).padStart(2,'0');
 const m = String(now.getMinutes()).padStart(2,'0');
 const s = String(now.getSeconds()).padStart(2,'0');

 document.getElementById('clock').textContent = `${h}:${m}:${s}`;

 const days=['DOM','LUN','MAR','MIÉ','JUE','VIE','SÁB'];
 const months=['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'];

 document.getElementById('dateLine').textContent =
 `${days[now.getDay()]} ${String(now.getDate()).padStart(2,'0')} ${months[now.getMonth()]} ${now.getFullYear()}`;
}

function formatTs(ts){
 const d = new Date(ts);
 return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`;
}

function formatDate(ts){
 const d = new Date(ts);
 const months=['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'];
 return `${String(d.getDate()).padStart(2,'0')} ${months[d.getMonth()]}`;
}

function toggle(userId){

 const u = USERS.find(x=>x.id===userId);

 u.inside = !u.inside;

 const ts = Date.now();

 u.lastTime = ts;

 const entry={
  user:userId,
  type:u.inside ? 'in':'out',
  ts
 };

 log.unshift(entry);

 saveState();

 renderUsers();
 renderLog();
 updateStats();
}

function renderUsers(){

 const grid=document.getElementById('usersGrid');

 grid.innerHTML='';

 USERS.forEach(u=>{

  const card=document.createElement('div');

  card.className=`user-card ${u.inside?'inside':'outside'}`;

  card.id='card-'+u.id.replace(' ','-');

  const timeLabel=u.lastTime
  ? `${u.inside?'ENTRADA:':'SALIDA:'} ${formatTs(u.lastTime)} · ${formatDate(u.lastTime)}`
  : 'SIN REGISTROS AÚN';

  card.innerHTML=`

  <div class="card-top">
   <div class="avatar">${u.initials}<span class="status-dot"></span></div>

   <div class="user-info">
    <div class="user-name">${u.id}</div>
    <div class="user-status">${u.inside?'● DENTRO':'○ FUERA'}</div>
   </div>
  </div>

  <div class="card-time">${timeLabel}</div>

  <button class="card-btn ${u.inside?'btn-out':''}" onclick="toggle('${u.id}')">
   <span>${u.inside?'→ REGISTRAR SALIDA':'→ REGISTRAR ENTRADA'}</span>
  </button>
  `;

  grid.appendChild(card);

 });

}

function renderLog(){

 const container=document.getElementById('logContainer');

 const filtered = activeFilter==='all'
  ? log
  : log.filter(e=>e.user===activeFilter);

 if(filtered.length===0){
  container.innerHTML='<div class="empty-log">— SIN ACTIVIDAD REGISTRADA —</div>';
  return;
 }

 const rows = filtered.map((e,i)=>`
 <tr>
  <td>${String(filtered.length-i).padStart(3,'0')}</td>
  <td>${e.user}</td>
  <td>
   <span class="badge ${e.type==='in'?'badge-in':'badge-out'}">
   ${e.type==='in'?'ENTRADA':'SALIDA'}
   </span>
  </td>
  <td>${formatTs(e.ts)}</td>
  <td>${formatDate(e.ts)}</td>
 </tr>
 `).join('');

 container.innerHTML=`
 <table>
 <thead>
 <tr>
  <th>#</th>
  <th>Usuario</th>
  <th>Tipo</th>
  <th>Hora</th>
  <th>Fecha</th>
 </tr>
 </thead>
 <tbody>
 ${rows}
 </tbody>
 </table>
 `;
}

function updateStats(){

 const inside=USERS.filter(u=>u.inside).length;

 document.getElementById('statInside').textContent=inside;
 document.getElementById('statOutside').textContent=4-inside;
 document.getElementById('statTotal').textContent=log.length;

 if(log.length>0){

  const l=log[0];

  document.getElementById('statLast').textContent =
  `${l.user} · ${formatTs(l.ts)}`;
 }
}

function setFilter(filter,btn){

 activeFilter=filter;

 document.querySelectorAll('.filter-btn')
 .forEach(b=>b.classList.remove('active'));

 btn.classList.add('active');

 renderLog();
}

function clearLog(){

 if(!confirm('¿Borrar todo el historial de registros?')) return;

 log=[];

 saveState();

 renderLog();

 updateStats();
}

loadState();
renderUsers();
renderLog();
updateStats();
updateClock();

setInterval(updateClock,1000);