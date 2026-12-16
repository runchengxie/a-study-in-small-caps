import type {Tuning} from './opening-model';
type Pulse={x:number,y:number,born:number};
export function drawTide(ctx:CanvasRenderingContext2D,w:number,h:number,t:number,phase:number,
 tuning:Tuning,progress:number,pulses:Pulse[],dark:boolean){
 const lift=tuning.height/100;
 const distance=tuning.camera/100;
 const zoom=1+progress*.48;
 const rows=Math.round((w<650?42:62)*Math.sqrt(tuning.density/100));
 const cols=Math.round((w<650?84:155)*Math.sqrt(tuning.density/100));
 ctx.fillStyle=tuning.color;
 // Project a receding grid. Use fixed row and column seeds to avoid frame noise.
 for(let r=0;r<rows;r++){
  const depth=r/rows;
  const perspective=zoom/(distance+3.6*(1-depth));
  const z=depth*15+progress*3;
  const swell=Math.sin(z*1.32+phase)*.55;
  const size=Math.min(3.8,(.52+2.15*depth*depth)*Math.sqrt(perspective));
  ctx.globalAlpha=(dark ? .94 : .82)*(.28+.72*depth)*(1-progress);
  ctx.beginPath();
  for(let c=0;c<cols;c++){
   const seed=(r*783+c*137)%113/113;
   const u=((c+.48*seed)/cols-.5)*(1.3+.65*depth)*zoom;
   const x=u*10+Math.sin(z*.56+phase*.46)*.6;
   const wave=Math.sin(x*1.34+z*.67-phase)+swell+.43*Math.cos(x*2.6-z+phase*.64)+.16*Math.sin(x*4+z*1.6+phase);
   const px=w*(.5+u);
   let py=h*(.43-progress*.40+perspective*(.29+lift*.098*wave+.014*(seed-.5)));
   for(const pulse of pulses){
    const age=t-pulse.born;
    const radius=Math.hypot(px-pulse.x,(py-pulse.y)*1.6);
    const delta=radius-age*190;
    if(Math.abs(delta)<115)py+=Math.cos(delta*.074)*Math.exp(-delta*delta/3400-2.1*age)*tuning.ripple*.24;
   }
   if(px<0||px>w||py<0||py>h)continue;
   const radius=size*(.53+seed*.47);
   ctx.moveTo(px+radius,py);
   ctx.arc(px,py,radius,0,Math.PI*2);
  }
  ctx.fill();
 }
 ctx.globalAlpha=1;
}
export type Ripple=Pulse;
