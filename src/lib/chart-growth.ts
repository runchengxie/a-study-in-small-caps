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
type Line={points:Point[];clip:SVGRectElement;dot:SVGCircleElement;label:SVGTextElement;left:number;width:number;cursor?:SVGLineElement;readout?:HTMLElement;live:string|null;onIndex?:(index:number)=>void};
type LineOptions={clip?:SVGRectElement;cursor?:SVGLineElement;readout?:HTMLElement;onIndex?:(index:number)=>void};
const lines=new WeakMap<SVGSVGElement,Line>();
let identity=0;
export function bindLineGrowth(svg:SVGSVGElement,path:SVGPathElement,points:Point[],left:number,width:number,options:LineOptions={}){
 if(!points.length)return;
 const prior=lines.get(svg);
 if(prior){lines.set(svg,{...prior,points,left,width,...options});return;}
 const ns='http://www.w3.org/2000/svg',id=`chart-growth-${++identity}`;
 const defs=document.createElementNS(ns,'defs'),clipPath=document.createElementNS(ns,'clipPath'),clip=document.createElementNS(ns,'rect');
 clipPath.id=id;clip.setAttribute('x',String(left));clip.setAttribute('y','-10000');clip.setAttribute('height','20000');clip.setAttribute('width',String(width));clipPath.append(clip);defs.append(clipPath);if(!options.clip){svg.append(defs);path.setAttribute('clip-path',`url(#${id})`);}path.dataset.growthLine='true';
 const dot=document.createElementNS(ns,'circle');dot.setAttribute('r','4');dot.setAttribute('fill','var(--accent)');
 const label=document.createElementNS(ns,'text');label.setAttribute('x',String(left));label.setAttribute('y','20');label.setAttribute('fill','currentColor');label.setAttribute('font-size','13');label.setAttribute('aria-hidden','true');label.dataset.growthLineLabel='true';
 dot.style.display=label.style.display='none';svg.append(dot,label);lines.set(svg,{points,clip:options.clip??clip,dot,label,left,width,...options,live:options.readout?.getAttribute('aria-live')??null});
}
export function startGrowth(svg:SVGSVGElement,format:(value:number,options:Intl.NumberFormatOptions)=>string){
 const bars=[...svg.querySelectorAll<SVGGElement>('[data-growth-item]')].flatMap(group=>{
  const bar=group.querySelector<SVGRectElement>('rect[data-growth-zero]'),label=group.querySelector<SVGTextElement>('[data-growth-value]');
  if(!bar)return [];
  const axis=bar.dataset.growthAxis==='y'?'y':'x',size=axis==='y'?'height':'width';
  const x=Number(bar.getAttribute(axis)),width=Number(bar.getAttribute(size)),zero=Number(bar.dataset.growthZero),value=Number(label?.dataset.growthValue??bar.dataset.growthTarget);
  if(![x,width,zero,value].every(Number.isFinite))return [];
  bar.dataset[axis==='y'?'growthFinalY':'growthFinalX']=String(x);bar.dataset[axis==='y'?'growthFinalHeight':'growthFinalWidth']=String(width);
  return [{bar,label,x,width,zero,value,axis,size,final:label?.textContent??'',prefix:label?.dataset.growthPrefix??'',options:{style:label?.dataset.growthFormat??'decimal',maximumFractionDigits:Number(label?.dataset.growthDigits??4),notation:label?.dataset.growthNotation,signDisplay:label?.dataset.growthSign} as Intl.NumberFormatOptions}];
 });
 const line=lines.get(svg);if(!bars.length&&!line)return;
 let handle=0,start:number|undefined,cancelled=false;
 const paint=(p:number)=>{
  svg.dataset.growthProgress=String(p);
  for(const b of bars){const frame=barGeometry(b.x,b.width,b.zero,b.value,p);b.bar.setAttribute(b.axis,String(frame.x));b.bar.setAttribute(b.size,String(frame.width));if(b.label)b.label.textContent=p===1?b.final:b.prefix+format(Object.is(frame.value,-0)?0:frame.value,b.options);}
  if(line){const index=observedIndex(line.points.length,p),point=line.points[index];line.onIndex?.(index);line.clip.setAttribute('width',String(Math.max(0,point.x-line.left)));line.dot.setAttribute('cx',String(point.x));line.dot.setAttribute('cy',String(point.y));line.label.textContent=point.label;line.dot.style.display='';line.label.style.display=line.readout?'none':'';if(line.cursor){line.cursor.setAttribute('x1',String(point.x));line.cursor.setAttribute('x2',String(point.x));}if(line.readout){if(p<1)line.readout.setAttribute('aria-live','off');else if(line.live!==null)line.readout.setAttribute('aria-live',line.live);else line.readout.removeAttribute('aria-live');line.readout.textContent=point.label;}}
 };
 paint(0);
 const tick=(time:number)=>{if(cancelled)return;start??=time;const linear=Math.min(1,(time-start)/(svg.closest('[data-scroll-chapter]')?550:900));paint(1-(1-linear)**3);if(linear<1)handle=requestAnimationFrame(tick);};
 handle=requestAnimationFrame(tick);
 return ()=>{cancelled=true;cancelAnimationFrame(handle);paint(1);if(line){line.clip.setAttribute('width',String(line.width));line.dot.style.display=line.label.style.display='none';}};
}

export function bindBarGrowth(bar:SVGRectElement,options:{value:number;zero:number;label?:SVGTextElement;format?:Intl.NumberFormatOptions;prefix?:string;axis?:'x'|'y'}){
 const group=document.createElementNS('http://www.w3.org/2000/svg','g');group.dataset.growthItem='';bar.before(group);group.append(bar);bar.dataset.growthZero=String(options.zero);bar.dataset.growthTarget=String(options.value);bar.dataset.growthAxis=options.axis??'x';
 if(options.label){const label=options.label;group.append(label);label.dataset.growthValue=String(options.value);label.dataset.growthFormat=options.format?.style??'decimal';label.dataset.growthDigits=String(options.format?.maximumFractionDigits??4);if(options.format?.notation)label.dataset.growthNotation=options.format.notation;if(options.format?.signDisplay)label.dataset.growthSign=options.format.signDisplay;label.dataset.growthPrefix=options.prefix??'';label.setAttribute('aria-label',label.textContent??'');}
}
