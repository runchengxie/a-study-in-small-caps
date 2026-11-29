/** Explicit chart bindings: geometry and displayed values share one finite timeline. */
export function barGeometry(x:number,width:number,zero:number,value:number,progress:number){
 const p=Math.max(0,Math.min(1,progress));
 return {x:zero+(x-zero)*p,width:width*p,value:value*p};
}
export function observedIndex(count:number,progress:number){
 if(!Number.isInteger(count)||count<1)throw new Error('line requires observations');
 return Math.min(count-1,Math.max(0,Math.floor(progress*(count-1))));
}
type Point={x:number;y:number;label:string};
type Line={points:Point[];clip:SVGRectElement;dot:SVGCircleElement;label:SVGTextElement;left:number;width:number};
const lines=new WeakMap<SVGSVGElement,Line>();
let identity=0;
export function bindLineGrowth(svg:SVGSVGElement,path:SVGPathElement,points:Point[],left:number,width:number){
 if(!points.length)return;
 const ns='http://www.w3.org/2000/svg',id=`chart-growth-${++identity}`;
 const defs=document.createElementNS(ns,'defs'),clipPath=document.createElementNS(ns,'clipPath'),clip=document.createElementNS(ns,'rect');
 clipPath.id=id;clip.setAttribute('x',String(left));clip.setAttribute('y','-10000');clip.setAttribute('height','20000');clip.setAttribute('width',String(width));clipPath.append(clip);defs.append(clipPath);svg.append(defs);path.setAttribute('clip-path',`url(#${id})`);path.dataset.growthLine='true';
 const dot=document.createElementNS(ns,'circle');dot.setAttribute('r','4');dot.setAttribute('fill','var(--accent)');
 const label=document.createElementNS(ns,'text');label.setAttribute('x',String(left));label.setAttribute('y','20');label.setAttribute('fill','currentColor');label.setAttribute('font-size','13');label.setAttribute('aria-hidden','true');label.dataset.growthLineLabel='true';
 dot.style.display=label.style.display='none';svg.append(dot,label);lines.set(svg,{points,clip,dot,label,left,width});
}
export function startGrowth(svg:SVGSVGElement,format:(value:number,style:string,digits:number)=>string){
 const bars=[...svg.querySelectorAll<SVGGElement>('[data-growth-item]')].flatMap(group=>{
  const bar=group.querySelector<SVGRectElement>('rect[data-growth-zero]'),label=group.querySelector<SVGTextElement>('[data-growth-value]');
  if(!bar||!label)return [];
  const x=Number(bar.getAttribute('x')),width=Number(bar.getAttribute('width')),zero=Number(bar.dataset.growthZero),value=Number(label.dataset.growthValue);
  if(![x,width,zero,value].every(Number.isFinite))return [];
  bar.dataset.growthFinalX=String(x);bar.dataset.growthFinalWidth=String(width);
  return [{bar,label,x,width,zero,value,final:label.textContent??'',style:label.dataset.growthFormat??'decimal',digits:Number(label.dataset.growthDigits??4)}];
 });
 const line=lines.get(svg);if(!bars.length&&!line)return;
 let handle=0,start:number|undefined,cancelled=false;
 const paint=(p:number)=>{
  svg.dataset.growthProgress=String(p);
  for(const b of bars){const frame=barGeometry(b.x,b.width,b.zero,b.value,p);b.bar.setAttribute('x',String(frame.x));b.bar.setAttribute('width',String(frame.width));b.label.textContent=p===1?b.final:format(Object.is(frame.value,-0)?0:frame.value,b.style,b.digits);}
  if(line){const point=line.points[observedIndex(line.points.length,p)];line.clip.setAttribute('width',String(Math.max(0,point.x-line.left)));line.dot.setAttribute('cx',String(point.x));line.dot.setAttribute('cy',String(point.y));line.label.textContent=point.label;line.dot.style.display=line.label.style.display='';}
 };
 paint(0);
 const tick=(time:number)=>{if(cancelled)return;start??=time;const linear=Math.min(1,(time-start)/900);paint(1-(1-linear)**3);if(linear<1)handle=requestAnimationFrame(tick);};
 handle=requestAnimationFrame(tick);
 return ()=>{cancelled=true;cancelAnimationFrame(handle);paint(1);if(line){line.clip.setAttribute('width',String(line.width));line.dot.style.display=line.label.style.display='none';}};
}
