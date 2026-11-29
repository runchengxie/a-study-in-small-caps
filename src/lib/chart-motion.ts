import {startGrowth} from './chart-growth';
import {format} from './i18n';
/** Shared, finite chart enhancement. Data geometry and existing readouts stay owned by charts. */
export function initializeChartMotion(root: ParentNode = document) {
 if (!('IntersectionObserver' in window) || !('animate' in SVGElement.prototype)) return;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const states=new Map<SVGSVGElement,{visible:boolean;animations:Animation[];growthStop?:()=>void}>();
 const stop=(svg:SVGSVGElement)=>{const state=states.get(svg);state?.animations.forEach(a=>a.cancel());state?.growthStop?.();if(state){state.animations=[];state.growthStop=undefined;}};
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){
  const svg=entry.target as SVGSVGElement,state=states.get(svg);if(!state)continue;
  const visible=entry.isIntersecting&&entry.intersectionRatio>=.05;
  svg.dataset.chartVisible=String(visible);
  if(visible&&!state.visible&&!media.matches&&!document.hidden&&!svg.matches(':hover,:focus-within')){
   stop(svg);svg.dataset.chartReplays=String(Number(svg.dataset.chartReplays??0)+1);
   state.growthStop=startGrowth(svg,(value,style,digits)=>format(value,{style:style as 'decimal'|'percent',maximumFractionDigits:digits}));
   state.animations.push(svg.animate([{opacity:.55,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:450,easing:'cubic-bezier(.2,.7,.3,1)'}));
   svg.querySelectorAll<SVGPathElement>('path').forEach((path,i)=>{
    if(path.dataset.growthLine||svg.closest('[data-scroll-chapter]')||i>=24||path.closest('defs')||getComputedStyle(path).fill!=='none'||getComputedStyle(path).stroke==='none'||path.hasAttribute('stroke-dasharray'))return;
    const length=path.getTotalLength();if(!Number.isFinite(length)||length<=0)return;
    state.animations.push(path.animate([{strokeDasharray:`${length} ${length}`,strokeDashoffset:length},{strokeDasharray:`${length} ${length}`,strokeDashoffset:0}],{duration:650,easing:'ease-out'}));
   });
  }
  if(!visible)stop(svg);state.visible=visible;
 }},{threshold:[0,.05]});
 const enroll=(svg:SVGSVGElement)=>{
  if(states.has(svg)||!svg.matches('main svg[role="img"]'))return;
  states.set(svg,{visible:false,animations:[]});
  svg.dataset.chartMotion=media.matches?'reduced':'ready';svg.dataset.chartReplays='0';
  observer.observe(svg);
 };
 const scan=()=>{
  root.querySelectorAll<SVGSVGElement>('main svg[role="img"]').forEach(enroll);
  for(const svg of states.keys())if(!svg.isConnected){stop(svg);observer.unobserve(svg);states.delete(svg);}
 };
 scan();
 const mutations=new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===Node.ELEMENT_NODE)))scan();});
 mutations.observe(root as Node,{childList:true,subtree:true});
 const surface=(event:Event)=>(event.target as Element)?.closest?.<SVGSVGElement>('svg[data-chart-motion]');
 const over=(event:Event)=>{const svg=surface(event);if(svg){svg.dataset.chartHover='true';stop(svg);}};
 const out=(event:Event)=>{const svg=surface(event);if(svg&&!svg.contains((event as PointerEvent).relatedTarget as Node))svg.dataset.chartHover='false';};
 root.addEventListener('pointerover',over);root.addEventListener('pointerout',out);
 root.addEventListener('focusin',over);root.addEventListener('focusout',out);
 const reduced=()=>{for(const svg of states.keys()){stop(svg);svg.dataset.chartMotion=media.matches?'reduced':'ready';}};
 media.addEventListener('change',reduced);
 const hidden=()=>{if(document.hidden)for(const svg of states.keys())stop(svg);};
 document.addEventListener('visibilitychange',hidden);
 return ()=>{observer.disconnect();mutations.disconnect();media.removeEventListener('change',reduced);document.removeEventListener('visibilitychange',hidden);root.removeEventListener('pointerover',over);root.removeEventListener('pointerout',out);root.removeEventListener('focusin',over);root.removeEventListener('focusout',out);for(const svg of states.keys()){stop(svg);delete svg.dataset.chartMotion;delete svg.dataset.chartHover;delete svg.dataset.chartVisible;delete svg.dataset.chartReplays;}states.clear();};
}
