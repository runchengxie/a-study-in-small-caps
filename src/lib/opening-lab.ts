import {initializeTerrain} from './terrain';
import {format,text} from './i18n';
import {settings,readSettings,orbit} from './opening-model';
import {drawTide,type Ripple} from './tide';
import {linkedHistory} from './linked-history';
import evidence from '../data/evidence.json';
import type {Study} from '../vendor/enrichr/particle-wave.js';

export function startLab(){
 const root=document.querySelector<HTMLElement>('#opening-lab')!;
 const get=<T extends HTMLElement=HTMLElement>(selector:string)=>root.querySelector<T>(selector)!;
 const tools=get('.lab-tools'),panel=get('#knobs'),tune=get<HTMLButtonElement>('#tune');
 const baseline=get('#particle-wave-root'),stage=get('#tide-stage'),galaxy=get('#orbit');
 const pause=get('#tide-pause'),copy=get('.tide-copy');
 const wave=get<HTMLCanvasElement>('#tide canvas'),sky=get<HTMLCanvasElement>('#orbit canvas');
 const year=get<HTMLSelectElement>('#orbit-year'),slider=get<HTMLInputElement>('#orbit-date');
 const play=get<HTMLButtonElement>('#orbit-play');
 let timer:number|undefined;
 function playback(run:boolean){
  if(timer!==undefined&&mode==='D')save();
  window.clearInterval(timer);timer=undefined;
  if(run&&!reduced.matches){
   if(slider.valueAsNumber===points.length-1)selectDate(0);
   timer=window.setInterval(()=>{
    if(!visible||document.hidden||slider.valueAsNumber===points.length-1){playback(false);return;}
    selectDate(slider.valueAsNumber+1);
   },100);
  }
  play.textContent=text(timer===undefined?'labPlay':'labStop');
  play.setAttribute('aria-pressed',String(timer!==undefined));
 }
 play.addEventListener('click',()=>playback(timer===undefined));
 const linked=get<HTMLInputElement>('#history input');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const url=new URL(location.href);
 const modes=[...root.querySelectorAll<HTMLButtonElement>('[data-mode-choice]')];
 const variants=[...root.querySelectorAll<HTMLButtonElement>('[data-wave]')];
 const requestedMode=url.searchParams.get('v')?.toUpperCase()??'B';
 let variant=(variants.find(b=>b.dataset.wave===requestedMode)?.dataset.wave??'A1') as Study;
 let mode=requestedMode===variant?'A':requestedMode;
 let setStudy:ReturnType<typeof initializeTerrain>;
 if(!modes.some(b=>b.dataset.modeChoice===mode))mode='B';
 let tuning=readSettings(url.searchParams);
 let paused=false,frame=0,previous=0,time=0,phase=0,visible=true;
 let pulses:Ripple[]=[];
 const {points,trough}=linkedHistory(evidence.microcap.series[0].rows);
 const first=Number(points[0].date.slice(0,4)),last=Number(points.at(-1)!.date.slice(0,4));
 const dots=points.map(p=>orbit(p.date,first,last));
 for(let n=first;n<=last;n++)year.add(new Option(String(n),String(n)));
 const isTide=()=>mode==='B'||mode==='C';
 const animated=()=>!paused&&!reduced.matches;
 function save(){
  url.searchParams.set('v',mode==='A'?variant:mode);
  if(mode==='D')url.searchParams.set('date',points[slider.valueAsNumber].date);
  else url.searchParams.delete('date');
  for(const {key,initial} of settings){
   if(tuning[key]===initial)url.searchParams.delete(key);
   else url.searchParams.set(key,String(tuning[key]));
  }
  if(tuning.color==='#ae6137')url.searchParams.delete('color');
  else url.searchParams.set('color',tuning.color.slice(1));
  url.hash='';
  history.replaceState(history.state,'',url);
 }
 function drawOrbit(ctx:CanvasRenderingContext2D,size:number){
  const style=getComputedStyle(root);
  const color=(key:string)=>style.getPropertyValue('--'+key).trim();
  const half=size/2,selected=slider.valueAsNumber;
  ctx.translate(half,half);
  ctx.strokeStyle=color('line');
  ctx.beginPath();
  ctx.moveTo(0,-half);ctx.lineTo(0,-half*.17);
  ctx.stroke();
  const current=dots[selected];
  const accent=color('accent'),ink=color('ink');
  for(const [i,d] of dots.entries()){
   const active=d.year===current.year;
   const loss=points[i].loss/points[trough].loss;
   ctx.fillStyle=active?accent:ink;
   ctx.globalAlpha=active ? .95 : .25+.36*loss;
   ctx.beginPath();
   ctx.arc(d.x*half,d.y*half,Math.max(.7,size/510)*(1+loss*2.2)*(active?1.32:1),0,Math.PI*2);
   ctx.fill();
  }
  ctx.globalAlpha=1;
  ctx.fillStyle=color('ink');ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='italic '+Math.max(16,size*.047)+'px Georgia,serif';
  ctx.fillText(String(current.year),0,0);
  ctx.strokeStyle=color('accent');ctx.lineWidth=1.8;
  ctx.beginPath();ctx.arc(current.x*half,current.y*half,7,0,Math.PI*2);ctx.stroke();
 }
 function paint(now:number){
  frame=0;
  if(mode==='A'||document.hidden||!visible){previous=0;return;}
  const surface=mode==='D'?sky:wave;
  const w=surface.clientWidth,h=surface.clientHeight;
  const ctx=surface.getContext('2d');
  if(!ctx||!w||!h)return;
  const scale=Math.min(devicePixelRatio,1.6);
  if(surface.width!==Math.round(w*scale)||surface.height!==Math.round(h*scale)){
   surface.width=Math.round(w*scale);surface.height=Math.round(h*scale);
  }
  ctx.setTransform(scale,0,0,scale,0,0);
  ctx.clearRect(0,0,w,h);
  if(mode==='D'){drawOrbit(ctx,w);return;}
  const dt=previous?Math.min(.07,(now-previous)/1000):0;
  previous=now;
  if(animated()){
   time+=dt;phase+=dt*tuning.speed/100;
   pulses=pulses.filter(p=>time-p.born<1.7);
  }
  const progress=mode==='C'&&animated()
   ?Math.max(0,Math.min(1,(tools.offsetHeight-stage.getBoundingClientRect().top)/Math.max(1,h*.9)))
   :0;
  if(progress===1){previous=0;return;}
  copy.style.opacity=String(Math.max(0,1-progress*1.65));
  copy.style.transform='translateY('+(-progress*55)+'px)';
  drawTide(ctx,w,h,time,phase,tuning,progress,pulses,document.documentElement.dataset.theme==='dark');
  if(animated()&&(tuning.speed||pulses.length))request();
 }
 function request(){
  if(!frame&&visible&&!document.hidden&&mode!=='A')frame=requestAnimationFrame(paint);
 }
 function selectDate(i:number){
  const p=points[i];
  slider.value=String(i);
  year.value=String(dots[i].year);
  const value=p.date+' · '+text('historyNav')+' '+format(p.multiple,{maximumFractionDigits:2})+'× · '+text('historyLoss')+' '+format(p.loss,{style:'percent',maximumFractionDigits:2});
  get('#orbit-value').textContent=value;
  slider.setAttribute('aria-valuetext',value);
  linked.value=String(i);
  linked.dispatchEvent(new Event('input'));
  request();
 }
 function pointAt(event:PointerEvent){
  const r=sky.getBoundingClientRect();
  const x=(event.clientX-r.left)/r.width*2-1,y=(event.clientY-r.top)/r.height*2-1;
  let best=.08**2,index=-1;
  dots.forEach((d,i)=>{
   const distance=(d.x-x)**2+(d.y-y)**2;
   if(distance<best){best=distance;index=i;}
  });
  if(index>=0){
   playback(false);selectDate(index);
   if(event.type==='pointerdown')save();
  }
 }
 sky.addEventListener('pointerdown',e=>{sky.setPointerCapture(e.pointerId);pointAt(e);});
 sky.addEventListener('pointerup',save);
 sky.addEventListener('pointermove',event=>{if(event.buttons)pointAt(event);});
 slider.max=String(points.length-1);const requested=points.findIndex(p=>p.date===url.searchParams.get('date'));
 slider.value=String(requested<0?trough:requested);
 slider.addEventListener('change',save);
 slider.addEventListener('input',()=>{playback(false);selectDate(slider.valueAsNumber);});
 year.addEventListener('change',()=>{playback(false);selectDate(dots.findIndex(d=>d.year===Number(year.value)));save();});
 function ripple(event:PointerEvent){
  if(!animated()||!tuning.ripple)return;
  const r=wave.getBoundingClientRect();
  if(event.type==='pointermove'&&time-(pulses.at(-1)?.born??-1)<.11)return;
  pulses=[...pulses.slice(-3),{x:event.clientX-r.left,y:event.clientY-r.top,born:time}];
  request();
 }
 wave.addEventListener('pointerdown',ripple);
 wave.addEventListener('pointermove',ripple);
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(entry.target!==(mode==='D'?sky:wave))continue;
   visible=entry.isIntersecting;previous=0;request();
  }
 });
 function togglePanel(open:boolean){
  panel.hidden=!open;tune.setAttribute('aria-expanded',String(open));
 }
 function syncMotion(){
  play.hidden=reduced.matches;
  playback(false);
  root.dataset.animate=String(animated());
  pause.hidden=reduced.matches;get('#still').hidden=!reduced.matches;
  pause.textContent=text(paused?'resumeMotion':'pauseMotion');
  pause.setAttribute('aria-pressed',String(paused));
  if(reduced.matches)pulses=[];
  previous=0;request();
 }
 function switchMode(next:string){
  mode=next;root.dataset.mode=mode;
  for(const b of modes)b.setAttribute('aria-pressed',String(b.dataset.modeChoice===mode));
  baseline.hidden=mode!=='A';stage.hidden=!isTide();galaxy.hidden=mode!=='D';
  tune.disabled=!isTide();if(tune.disabled)togglePanel(false);
  observer.disconnect();visible=true;pulses=[];
  get('#wave-options').hidden=mode!=='A';
  tune.hidden=mode==='A';
  if(mode==='A'){
   root.dataset.waveStudy=variant;
   for(const b of variants)b.setAttribute('aria-pressed',String(b.dataset.wave===variant));
   if(setStudy)setStudy(variant);
   else setStudy=initializeTerrain(variant);
  }
  if(mode!=='A')observer.observe(mode==='D'?sky:wave);
  if(mode==='D')selectDate(slider.valueAsNumber);
  syncMotion();
 }
 variants.forEach(button=>button.addEventListener('click',()=>{
  variant=button.dataset.wave as Study;
  switchMode('A');save();
  if(baseline.getBoundingClientRect().bottom<tools.offsetHeight)window.scrollTo({top:0,behavior:'instant'});
 }));
 modes.forEach(button=>button.addEventListener('click',()=>{
  switchMode(button.dataset.modeChoice!);save();window.scrollTo({top:0,behavior:'instant'});
 }));
 pause.addEventListener('click',()=>{paused=!paused;syncMotion();});
 tune.addEventListener('click',()=>togglePanel(!!panel.hidden));
 get('#done').addEventListener('click',()=>{togglePanel(false);tune.focus();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){togglePanel(false);tune.focus();}});
 function fill(){
  for(const {key} of settings){
   get<HTMLInputElement>('#lab-'+key).value=String(tuning[key]);
   get('output[for=lab-'+key+']').textContent=tuning[key]+'%';
  }
  get<HTMLInputElement>('#lab-color').value=tuning.color;
 }
 for(const {key} of settings){
  const input=get<HTMLInputElement>('#lab-'+key);
  input.addEventListener('input',()=>{
   tuning[key]=input.valueAsNumber;
   get('output[for=lab-'+key+']').textContent=input.value+'%';request();
  });
 }
 get('#lab-color').addEventListener('input',e=>{tuning.color=(e.target as HTMLInputElement).value;request();});
 panel.addEventListener('change',save);
 get('#reset').addEventListener('click',()=>{tuning=readSettings(new URLSearchParams());fill();save();request();});
 reduced.addEventListener('change',syncMotion);
 new ResizeObserver(request).observe(root);
 new MutationObserver(request).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 document.addEventListener('research:locale',()=>{syncMotion();if(mode==='D')selectDate(slider.valueAsNumber);});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)playback(false);previous=0;request();});
 window.addEventListener('scroll',()=>{if(mode==='C')request();},{passive:true});
 window.addEventListener('pageshow',request);
 tools.hidden=false;fill();switchMode(mode);
}
