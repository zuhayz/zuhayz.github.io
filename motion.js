'use strict';
(()=>{
const TAU=2*Math.PI, {sin,cos,exp,sqrt,min,max}=Math;
const home=$('#home'), photo=$('#photo'),cloud=$('#cloud'),terrain=$('#terrain'),view=$('#view');
let time=0,last=0,frameId=0,paused=root.classList.contains('paused'),risk=null;
const onScreen=el=>{const r=el.getBoundingClientRect();return r.width&&r.bottom>0&&r.top<innerHeight};
const pixel=()=>min(devicePixelRatio||1,2);
function fit(c){
 const w=c.clientWidth,h=c.clientHeight,d=pixel(),ctx=c.getContext('2d');
 if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);return [ctx,w,h];
}
const dot=(c,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
let dx=0,dy=0,px=0,py=0,focus=null,points=[],mode=false;
$('#specks').innerHTML=Array.from({length:16},(_,i)=>'<circle fill="currentColor" stroke="none" r="'+(i%3?1.5:1)+'" cx="'+(3+6*(i%4))+'" cy="'+(3+6*(i>>2))+'"/>').join('');
function sample(){
 const src=document.createElement('canvas'),w=src.width=photo.naturalWidth,h=src.height=photo.naturalHeight;
 if(!w)return;
 const c=src.getContext('2d');c.drawImage(photo,0,0);const buf=c.getImageData(0,0,w,h),data=buf.data;
 // Only sample foreground points for the optional 3D view. The photo itself is unmodified.
 for(let y=0;y<h;y+=6)for(let x=0;x<w;x+=6){
   const i=(y*w+x)*4,r=data[i],g=data[i+1],b=data[i+2],v=min(r,g,b);
   const X=x/w-.5,Y=y/h-.5;
   if(!(Math.abs(X)<.137&&Y>-.27&&Y<.013)&&v>83&&max(r,g,b)-v<38){
      const edge=Y<-.28||Math.abs(X)>.212||Y>.06;
      data[i+3]=edge?min(255,max(0,(175-v)*2.9)):min(255,max(0,(219-v)*4.15));
   }
   if(data[i+3]>160){
    const l=(r+g+b)/765,z=.11*exp(-16*X*X-11*(Y+.16)**2)+l*.056-.06*X*X;
    const col='rgb('+[r*.9+31,g*.93+54,b*.88+47].map(v=>min(255,Math.round(v))).join(',')+')';
    points.push([X,Y,z,col,l]);
   }
 }
 draw();
}
function init(){try{sample()}catch(e){view.hidden=true}}
if(location.protocol==='file:')photo.src=window.localPhoto;
if(photo.complete)initSoon();else photo.addEventListener('load',initSoon,{once:true});
function initSoon(){requestAnimationFrame(init)}
function drawPortrait(){
 const [c,w,h]=fit(cloud),a=.21*sin(time*.63)+px*.8,b=py*.33,ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);
 for(const [x,y,z,col,l] of points){
  const u=x*ca+z*sa,v=z*ca-x*sa,q=y*cb-v*sb,depth=v*cb+y*sb,mag=1/(1-depth*.42);
  let X=w*(.5+u*mag),Y=h*(.5+q*mag);
  if(focus){
   const fx=X-focus[0],fy=Y-focus[1],r=(fx*fx+fy*fy)/(w*w*.008),push=2.75*exp(-r);
   X+=fx*push;Y+=fy*push;
  }
  const size=w*.004*(.96+l*.26)*mag;
  c.fillStyle=col;c.fillRect(X,Y,size,size)
 }
}
home.onpointermove=e=>{
 const r=cloud.getBoundingClientRect();dx=(e.clientX/innerWidth-.5)*2;dy=e.clientY/innerHeight-.5;
 if(mode){const x=e.clientX-r.left,y=e.clientY-r.top;focus=x>=0&&x<r.width&&y>=0&&y<r.height?[x,y]:null;if(focus){dx=x/r.width-.5;dy=y/r.height-.5}if(paused){px=dx;py=dy;drawPortrait()}}
}
home.onpointerleave=()=>{dx=dy=0;focus=null;if(mode&&paused){px=py=0;drawPortrait()}};
view.onclick=()=>{
 mode=!mode;view.setAttribute('aria-pressed',String(mode));view.querySelector('span').textContent=mode?'View photo':'View data portrait';
 home.classList.toggle('data',mode);px=py=dx=dy=0;focus=null;if(mode)drawPortrait();
};
// A perspective grid sampled from moving Gaussian densities.
function surface(){
 const [c,w,h]=fit(terrain),t=time*.48,rows=38,n=Math.ceil(w/6);
 const peak1=.28+.08*sin(t*.53)+px*.04,peak2=.86+.075*cos(t*.72),peak3=.035+.07*sin(t*.8);
 for(let j=0;j<rows;j++){
  let z=j/(rows-1),y0=.57+.59*z,sc=1+z*.23;
  const alpha=.13+.52*sin(z*3.1)**2;
  c.lineWidth=.62;c.strokeStyle='rgba(120,230,193,'+(alpha*.59)+')';c.fillStyle='rgba(179,255,215,'+(alpha+.12)+')';c.beginPath();
  let arr=[];
  for(let i=0;i<=n;i++){
   const u=i/n,X=(u-.5)*sc+.5;
   const m=.31*exp(-50*(u-peak1)**2-6*(z-.48)**2)+.64*exp(-36*(u-peak2)**2-8*(z-.33)**2)+.59*exp(-72*(u-peak3)**2-5*(z-.18)**2);
   const Y=h*(y0-m-.095*sin(12*u-4*z+t)-.043*cos(u*20+z*5+t*.8));
   c.lineTo(X*w,Y);if(i%2===0)arr.push([X*w,Y]);
  }
  c.stroke();for(const [x,y] of arr)c.fillRect(x,y,1.15,1.15);
 }
}
const stages=$$('.work').map((el,i)=>{
 const screen=el.querySelector('.screen'),canvas=el.querySelector('canvas'),stage={el,canvas,key:el.dataset.key,x:0,y:0,accent:projects[i].accent};
 el.onpointermove=e=>{
  if(paused||e.pointerType==='touch')return;
  let r=canvas.getBoundingClientRect();stage.x=(e.clientX-r.left)/r.width-.5;stage.y=(e.clientY-r.top)/r.height-.5;
  if(screen){screen.style.setProperty('--ax',(-stage.y*18)+'deg');screen.style.setProperty('--ay',(stage.x*27)+'deg')}
 };
 el.onpointerleave=()=>{if(screen)screen.removeAttribute('style');stage.x=stage.y=0};return stage;
});
function scene(s){
 const [c,w,h]=fit(s.canvas),t=time*.52,field=s.key==='field',social=s.key==='instagram';
 c.fillStyle=s.accent;c.strokeStyle=s.accent;
 c.translate(w*(.5+s.x*.045),h*(.5+s.y*.04));c.lineWidth=.85;
 if(field){
  c.fillStyle='#011c2266';c.fillRect(-w,-h,w*2,h*2);
  const x0=-w*.26,y0=h*.15,x1=w*.205,y1=-h*.18;
  c.beginPath();c.moveTo(x0,y0);c.bezierCurveTo(-w*.1,-h*.23,w*.09,h*.21,x1,y1);c.strokeStyle='#c8f3e6';c.lineWidth=2;c.setLineDash([5,6]);c.lineDashOffset=-time*12;c.stroke();c.setLineDash([]);
  c.font='700 '+max(15,w*.039)+'px Manrope';c.textAlign='center';c.fillStyle='#fff';c.shadowBlur=8;c.shadowColor='#022';
  for(const [x,y,label] of [[x0,y0,'Andheri'],[x1,y1,'Vile Parle']]){
    dot(c,x,y,5);c.fillText(label,x,y+32);
    c.globalAlpha=.5;c.beginPath();c.ellipse(x,y,10+t%1*14,7+t%1*8,0,0,TAU);c.stroke();c.globalAlpha=1;
  }return
 }
 if(s.key==='gym'){
  for(let i=0;i<35;i++){
   const v=.22+.64*(.5+.5*sin(i*.61+t*2)*cos(i*.13-t));c.globalAlpha=.18+.22*v;
   c.fillRect((i/35-.49)*w,(.5-v*.63)*h,w*.012,h*v*.63)
  }return
 }
 if(s.key==='kanoon'){
  c.globalAlpha=.32;c.fillStyle='#fff4da';c.font='12px monospace';
  for(let i=0;i<12;i++)c.fillText(('0'+(i+1)).slice(-2)+'/2025',i%2?w*.355:-w*.475,((i/12-time*.025%1+1)%1-.5)*h);
  return
 }
 const a=t*.23,ca=cos(a),sa=sin(a),nodes=[];
 for(let i=0;i<84;i++){
  const u=i*2.4+t*.27,v=sin(i*72.1+t*.2),x=.49*cos(u),z=.38*sin(u),k=1/(1-(z*ca+x*sa)*.36);
  let X=(x*ca-z*sa)*w*k,Y=.46*v*h*k;
  c.globalAlpha=.5*k;
  if(s.key==='fifa'){
   X=(((i*.379+t*.07)%1)-.5)*w;Y=((i*.61+t*.12)%1-.5)*h;
   c.fillStyle=i%2?'#fff3cd':'#fbb0b7';c.fillRect(X,Y,3,3+k);
  } else {
   dot(c,X,Y,(social?3:1.6)*k);
   c.globalAlpha=social?.35:.21;c.beginPath();for(const [x1,y1] of nodes)if((X-x1)**2+(Y-y1)**2<w*w*.018){c.moveTo(X,Y);c.lineTo(x1,y1)}c.stroke();nodes.push([X,Y])
  }
 }
}
window.drawRisk=rows=>{
 const canvas=$('.cluster'),btn=$('#combine'),colors=['#78d9c8','#a4beff','#ff98b6'];
 const points=rows.map((row,i)=>{
  const g=['Low Risk','Medium Risk','High Risk'].indexOf(row[5]),az=i*2.39996,h=2*((i*.754877666)%1)-1,q=Math.cbrt((.37+i*.31415926)%1),f=q*sqrt(1-h*h);
  return [g,cos(az)*f,h*q,sin(az)*f]
 });
 risk={canvas,points,colors,gap:paused?1:0,target:1,offset:0};let start;
 canvas.onpointerdown=e=>{start=e.clientX;canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(start!==undefined){risk.offset+=(e.clientX-start)*.017;start=e.clientX;if(paused)plot()}};
 canvas.onlostpointercapture=()=>{start=undefined};
 btn.onclick=()=>{risk.target=1-risk.target;btn.textContent=risk.target?'Combine groups':'Separate by risk';if(paused){risk.gap=risk.target;plot()}};
 plot()
};
function plot(){
 const {canvas,points,colors,offset}=risk,[c,w,h]=fit(canvas),a=time*.34+offset,ca=cos(a),sa=sin(a),R=min(w*.136,h*.42);
 const gap=risk.gap+=(risk.target-risk.gap)*.073;
 for(const [g,x,y,z] of points){
  const d=x*sa+z*ca,k=1/(1-d*.26),X=w*(.5+(g-1)*gap/3)+(x*ca-z*sa)*R*k,Y=h*.5+y*R*k;
  c.globalAlpha=.58+.36*d;c.fillStyle=colors[g];dot(c,X,Y,(w<510?1.55:2.25)*k)
 }
 c.globalAlpha=1
}
function draw(){
 if(dlg.open){if(risk&&risk.canvas.isConnected&&onScreen(risk.canvas))plot();return}
 px+=(dx-px)*.075;py+=(dy-py)*.075;
 if(onScreen(home)){surface();if(mode)drawPortrait()}
 for(const s of stages)if(onScreen(s.canvas))scene(s)
}
function tick(now){
 frameId=0;if(document.hidden||paused)return;
 if(now-last>=32){time+=min(.05,(now-last)*.001);last=now;draw()}
 if(!dlg.open||risk?.canvas.isConnected)frameId=requestAnimationFrame(tick)
}
function kick(){if(!frameId&&!document.hidden&&!paused)frameId=requestAnimationFrame(tick)}
new MutationObserver(()=>{kick();draw()}).observe(dlg,{attributes:true,attributeFilter:['open']});
addEventListener('resize',draw);addEventListener('motionchange',()=>{paused=root.classList.contains('paused');stages.forEach(s=>s.el.onpointerleave());draw();kick()});
document.addEventListener('visibilitychange',kick);new IntersectionObserver(()=>draw()).observe(home);
const io=new IntersectionObserver(()=>draw());stages.forEach(s=>io.observe(s.canvas));
draw();kick()
})();
