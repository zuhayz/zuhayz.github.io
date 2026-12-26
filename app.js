'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const prefs=matchMedia('(prefers-reduced-motion: reduce)');
const root=document.documentElement;
function motion(on){
 root.classList.toggle('paused',!on);
 $('#motion').setAttribute('aria-pressed',String(on));
 $('#motion span:last-child').textContent=on?'Motion on':'Motion off';
 $('#motion').setAttribute('aria-label',on?'Pause animations':'Play animations');
 $('#motion path').setAttribute('d',on?'M9 5v14m6-14v14':'M7 5l11 7-11 7Z');
 window.dispatchEvent(new Event('motionchange'));
}
motion(!prefs.matches);
$('#motion').onclick=()=>motion(root.classList.contains('paused'));
prefs.addEventListener('change',()=>motion(!prefs.matches));
function menu(v){$('#menu').setAttribute('aria-expanded',String(v));$('#nav').classList.toggle('open',v)}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').classList.contains('open')){menu(false);$('#menu').focus()}});
function scrollNav(){
 $('header').classList.toggle('stuck',scrollY>30);
 let links=$$('#nav a'),active=links.filter(a=>$(a.hash).getBoundingClientRect().top<=innerHeight*.4).pop()||links[0];
 if($('#contact').getBoundingClientRect().top<innerHeight*.65)active=null;
 for(const a of links){a.classList.toggle('active',a===active);if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}
}
addEventListener('scroll',scrollNav,{passive:true});addEventListener('resize',scrollNav);
const fmtTime=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function clock(){$('#clock').textContent=fmtTime.format(new Date())+' IST'}
clock();setInterval(clock,15000);
const projects=[
 {id:'churn',name:'Customer churn prediction',tags:['Python','Power BI','Classification'],glow:'#154446',accent:'#42cebf',image:'Churn-Overview.png',pages:['Churn-Overview.png','Churn-Predictions.png'],tabs:['Overview','Predictions'],lead:'Which customers are most likely to leave, and how reliable are the predictions?',body:'I explored over 7,000 customer records, engineered features and compared logistic regression with a random forest. I used Power BI to examine churn by contract, service and risk group. The interactive report below covers 1,407 scored customers.',insight:'Month-to-month contracts accounted for 326 of the 374 departures. I would test a retention offer with that group first. The model ranks risk well (ROC-AUC 0.832), but its average prediction of 41.6% exceeds the observed 26.6%. I would recalibrate the probabilities before using them to forecast losses.'},
 {id:'gym',name:'Fitness performance',tags:['Power BI','Power Query','DAX'],glow:'#344321',accent:'#b3ef52',image:'gym.png',pages:['gym.png'],tabs:['Dashboard'],lead:'How did I distribute 277 sets across 24 days of training?',body:'For one month I logged exercises, weights, sets, reps and perceived effort (RPE). I used Power Query to clean and load the data and DAX to calculate key metrics. Slicers and custom tooltips let me compare training frequency, volume by muscle group and progression over time.',insight:'Shoulders received the most sets (60), while back exercises accounted for the most training volume (39,509 kg). Set count and total load tell different stories. For progression, I compare the same exercise across sessions.'},
 {id:'fifa',name:'FIFA World Cup 2022',tags:['Power BI','DAX','Sports analytics'],glow:'#592336',accent:'#ec7b96',image:'FIFA-Overview.jpg',pages:['FIFA-Overview.jpg','FIFA-Match-Analysis.jpg'],tabs:['Overview','Match analysis'],lead:'Which had a closer relationship with goals, possession or shots on target?',body:'I compared both sides of all 64 matches in Qatar. Each match contributes two team observations when comparing goals with possession and shots on target. Penalty shootout goals are excluded.',insight:'Across the tournament, shots on target had a stronger correlation with goals (r = 0.58) than possession did (r = 0.13). This describes the matches in this tournament. It does not establish that giving up possession helps a team score.'},
 {id:'kanoon',name:'Indian Kanoon archive',tags:['Python','Playwright','aiohttp'],glow:'#163145',accent:'#71dbcf',image:'Indian-Kanoon-Portfolio.webp',pages:['Indian-Kanoon-Portfolio.webp','Indian-Kanoon-Full-Code.webp'],tabs:['Workflow','Code image'],lead:'How can dated court judgments be collected into a searchable folder structure?',body:'I wrote a Python workflow for archiving Jaipur court judgments by year, month and day. The script searches one date at a time, removes duplicate links and saves each PDF by document ID.',insight:'A limit of five simultaneous downloads controls how much work runs at once. The script checks existing files before downloading again. The 2025 date range describes the configuration, not a verified count of archived judgments.'},
 {id:'instagram',name:'Instagram engagement',tags:['Power BI','Social analytics'],glow:'#39234c',accent:'#dba9ff',image:'instagram.webp',pages:['instagram.webp'],tabs:['Dashboard'],lead:'Where did the most engagement come from across 100 posts?',body:'This report breaks down post formats, engagement, shares and follower growth across five US cities. The dashboard snapshot covers 1 January to 9 April 2024.',insight:'Los Angeles had the highest engagement total in the snapshot. April covers only nine days, so the monthly chart alone cannot tell us whether follower growth slowed.'},
 {id:'field',name:'Education and employment',tags:['Research','Surveys','Interviews'],glow:'#28495b',lead:'How did employment vary by education level in two Mumbai neighbourhoods?',body:'Local news reports prompted me to investigate the relationship between education and employment in Andheri and Vile Parle. I collected primary data directly from residents.',insight:'I used surveys and interviews to gather information about educational qualifications and employment status. I then compared employment across education levels and reviewed the patterns alongside what residents had told me.',tabs:[]}
];
const projectsNode=$('#cards');
projectsNode.innerHTML=projects.map(p=>`<button class="work" aria-haspopup="dialog" data-key="${p.id}" style="--glow:${p.glow}"><span class="frame"><span class="scenery"></span><canvas aria-hidden="true"></canvas>${p.image?'<span class="screen"><span class="stack"><img alt="" loading="lazy" src="'+p.image+'"></span></span>':''}</span><span class="tags">${p.tags.join(' &nbsp;/&nbsp; ')}</span><h3>${p.name}<b aria-hidden="true">↗</b></h3><p>${p.lead}</p></button>`).join('');
const dlg=$('#case'),detail=$('#detail'),zoom=$('#zoom');
const num=v=>v.toLocaleString('en-US'),pct=v=>(v*100).toFixed(1)+'%',sum=(a,k)=>a.reduce((s,r)=>s+r[k],0),unique=a=>[...new Set(a)],opts=(label,arr,i)=>`<label>${label}<select id="filter${i}">${arr.map((a,j)=>`<option value="${j?a:''}">${a}</option>`).join('')}</select></label>`;
function controls(id){
 let r=DATA[id];
 if(id==='churn')return opts('Contract',['All contracts',...unique(r.map(x=>x[0]))],0)+opts('Internet service',['All services',...unique(r.map(x=>x[1]))],1)+opts('Breakdown',['Risk group','Payment method','Tenure'],2);
 if(id==='gym')return opts('Muscle group',['All muscles',...unique(r.map(x=>x[1])).sort()],0)+opts('Exercise',['All exercises',...unique(r.map(x=>x[2])).sort()],1)+opts('Measure',['Training volume','Sets','Reps'],2);
 if(id==='fifa')return opts('Stage',['All rounds',...unique(r.map(x=>x[1]))],0)+opts('Team',['All teams',...unique(r.flatMap(x=>x.slice(2,4))).sort()],1)+opts('Sort matches by',['Match number','Most goals','Most shots on target'],2);
 return '';
}
function stats(list){return '<div class="stats">'+list.map(([name,value])=>`<span><b>${value}</b>${name}</span>`).join('')+'</div>'}
function bars(a,max,fmt=num){return a.map(([name,value])=>`<div class="rowbar"><span>${name}</span><div><i style="display:block;width:${max?value*100/max:0}%"></i></div><b>${fmt(value)}</b></div>`).join('')}
function subset(id,u,v,w){
 let r=DATA[id],html='',points=[];
 if(id==='churn'){
  const rows=r.filter(x=>(!u||x[0]===u)&&(!v||x[1]===v));
  if(!rows.length)return {html:'No matching customers. Try another selection.'};
  const group=x=>w==='Payment method'?x[6]:w==='Tenure'?(x[2]<13?'0–12 months':x[2]<37?'13–36 months':'37+ months'):x[5];
  const groups=unique(rows.map(group)),chart=groups.map(g=>{let s=rows.filter(x=>group(x)===g);return [g,sum(s,4)/s.length]}).sort((a,b)=>b[1]-a[1]);
  html=stats([['Customers',num(rows.length)],['Actual churn',pct(sum(rows,4)/rows.length)],['Avg. risk',pct(sum(rows,3)/rows.length)]])+'<h4>Observed churn rate</h4>'+bars(chart,1,pct)+'<div class="switch clusterTitle"><h4>Predicted risk clusters</h4><button id="combine">Combine groups</button></div><canvas class="cluster" role="img" aria-label="One dot per customer, grouped into low, medium and high risk"></canvas><div class="clusters">'+['Low Risk','Medium Risk','High Risk'].map((label,j)=>`<span style="color:${['#78d9c8','#a4beff','#ff98b6'][j]}">${label}<br>${num(rows.filter(x=>x[5]===label).length)}</span>`).join('')+'</div><p class="note">Each dot represents one customer. Drag to rotate. Positions within each risk group are illustrative.</p>';
  points=rows;
 }else if(id==='gym'){
  let rows=r.filter(x=>(!u||x[1]===u)&&(!v||x[2]===v));
  const measure=w==='Sets'?3:w==='Reps'?4:7;
  const chart=unique(rows.map(x=>x[0])).map(g=>[new Date(g).toLocaleDateString('en-GB',{month:'short',day:'numeric'}),sum(rows.filter(x=>x[0]===g),measure)]);
  html=stats([['Volume (kg)',num(sum(rows,7))],['Total sets',sum(rows,3)],['Training days',chart.length]])+'<h4>'+(w||'Training volume (kg)')+' by training day</h4><div class="daybars">'+bars(chart,Math.max(...chart.map(x=>x[1])))+'</div><p class="note">Training volume is the sum of sets × reps × weight. Only days with matching exercises appear.</p>';
 }else{
  let rows=r.filter(x=>(!u||x[1]===u)&&(!v||x[2]===v||x[3]===v));
  const total=sum(rows,4)+sum(rows,5);
  if(!rows.length)return {html:'No matches for this selection. Try a different team or round.'};
  if(w) {let x=w==='Most goals'?4:8;rows.sort((a,b)=>b[x]+b[x+1]-a[x]-a[x+1])}
  html=stats([['Matches',rows.length],['Match goals',total],['Goals per match',(total/rows.length).toFixed(2)]])+'<h4>Match results</h4><div class="matches" tabindex="0">'+rows.map(r=>`<details><summary><span>${r[2]}</span><b>${r[4]} – ${r[5]}</b><span>${r[3]}</span></summary><div class="matchsub">Match ${r[0]} · ${r[1]}</div>${['Possession','Shots on target','Assists'].map((a,j)=>`<div><b>${r[6+2*j]}${j?'':'%'}</b>${a}<b>${r[7+2*j]}${j?'':'%'}</b></div>`).join('')}</details>`).join('')+'</div><p class="note">Select a match to compare the teams. Possession excludes time in contest.</p>';
 }
 return {html,points};
}
let current,opener;
function refresh(ev){
 const id=current.id,a=$('#filter0'),b=$('#filter1');
 if(ev?.target===a&&id!=='churn'){
 const names=unique(DATA[id].filter(x=>!a.value||x[1]===a.value).flatMap(x=>id==='gym'?[x[2]]:x.slice(2,4))).sort();
 b.replaceChildren(new Option(id==='gym'?'All exercises':'All teams',''),...names.map(n=>new Option(n,n)))}
 const {html,points}=subset(id,a.value,b.value,$('#filter2').value);$('#metrics').innerHTML=html;
 if(points?.length)window.drawRisk?.(points);
}
function showCase(p,trigger){
 opener=trigger;current=p;
 const has=!!DATA[p.id];
 detail.innerHTML=`<h2 id="caseTitle">${p.name}</h2><p>${p.body}</p>
 ${has?`<div class="switch"><b>Explore the data</b><a class="cta" href="${p.id}.pbix" download="Zuhayz-Moiden-${p.id}.pbix">Download Power BI file</a></div><div id="viz"><div class="controls">${controls(p.id)}</div><div id="metrics" aria-live="polite"></div></div>`:''}
 ${p.id==='field'?'<div role="img" aria-label="Illustration of a Mumbai suburban train" class="train"></div><h3>Fieldwork and analysis</h3><p>'+p.insight+'</p><h3>Scope</h3><p>The study focused on people surveyed in these two neighbourhoods. Their responses cannot establish a citywide employment rate or show that education alone caused an outcome.</p>':`<h3>${p.id==='kanoon'?'Implementation':'What I found'}</h3><p>${p.insight}</p><div class="switch"><b>${p.id==='kanoon'?'Project images':'Report preview'}</b>${p.tabs.length>1?`<div class="pills" id="pages">${p.tabs.map((x,i)=>`<button aria-pressed="${i===0}">${x}</button>`).join('')}</div>`:''}</div>
 <button class="shot" aria-label="Enlarge preview"><img src="${p.image}" alt="${p.name} preview"><span><svg><use href="#expand"/></svg></span></button>
 <p class="small">${has?'This preview shows the full dataset. Use the filters above for the interactive web view.':p.id==='kanoon'?'Select the code image to inspect the script.':'This dashboard is available as a snapshot.'}</p>`}<button class="outlined" id="back">Back to projects</button>`;
 dlg.showModal();dlg.scrollTop=0;$('#closeCase').focus({preventScroll:true});
 if(has){$('.controls').onchange=refresh;refresh()}
 $$('#pages button').forEach((b,i)=>b.onclick=()=>{
  $$('#pages button').forEach(el=>el.setAttribute('aria-pressed',el===b));const img=$('.shot img');img.src=''+p.pages[i];img.alt=p.name+' '+p.tabs[i];img.id=p.id==='kanoon'&&i?'codepreview':'';
 });
 if($('.shot'))$('.shot').onclick=()=>{const img=$('.shot img'),b=$('#zoom img');b.src=img.src;b.alt=img.alt;zoom.showModal();$('#zoom>div').scrollTo(0,0)};
 $('#back').onclick=()=>dlg.close()
}
$('#closeCase').onclick=()=>dlg.close();
dlg.onclose=()=>{detail.replaceChildren();opener?.focus({preventScroll:true})};
zoom.onclick=()=>zoom.close();
dlg.addEventListener('click',e=>{if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});
$$('.work').forEach((el,i)=>el.onclick=()=>showCase(projects[i],el));
$$('#projectFilters button').forEach(b=>b.onclick=()=>{
 $$('#projectFilters button').forEach(el=>el.setAttribute('aria-pressed',el===b));
 $$('.work').forEach((el,i)=>el.hidden=!(b.innerText==='All'||projects[i].tags.includes(b.innerText)));
 window.dispatchEvent(new Event('resize'))
});
scrollNav();

$('#archive').onclick=()=>showCase(projects.find(p=>p.id==='kanoon'),$('#archive'));
