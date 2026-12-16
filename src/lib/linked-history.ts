import type {NavPoint} from './visual-math.ts';

/** Last matching high and first subsequent recovery, in calendar days. */
export function linkedHistory(rows:NavPoint[]) {
 let high=0, trough=0;
 const points=rows.map(({date,nav},i)=>{
  if(nav>=rows[high].nav) high=i;
  return {date,time:Date.parse(date),multiple:nav/rows[0].nav,loss:nav/rows[high].nav-1,high,recovery:-1};
 });
 let next=-1;
 for(let i=points.length-1;i>=0;i--){
  const p=points[i];
  if(p.high===i) next=i;
  p.recovery=next;
  if(p.loss<=points[trough].loss) trough=i;
 }
 const logs=points.map(p=>Math.log10(p.multiple));
 const floor=Math.min(...logs),span=Math.max(...logs)-floor;
 const first=points[0].time,elapsed=points.at(-1)!.time-first;
 // Shared geometry for the server paths and both client markers.
 const x=(i:number)=>1000*(points[i].time-first)/(elapsed||1);
 const navY=(i:number)=>198-185*(logs[i]-floor)/(span||1);
 const lossY=(i:number)=>222+100*points[i].loss/(points[trough].loss||-1);
 return {points,trough,x,navY,lossY};
}
