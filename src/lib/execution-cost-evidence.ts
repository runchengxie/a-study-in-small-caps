interface StaticCost {side:string;notionalCNY:number;coverage:number;cost:{count:number;p50:number|null;p90:number|null;p95:number|null};}
interface EventCost {side:string;mode:string;paths:number;full_fill_paths:number;median_fill_fraction:number;costs:Record<string,{observed_paths:number;conditional_p50:number|null}>;}
interface Evidence {static:{rows:StaticCost[]};events:{rows:EventCost[]};}
export function selectCostEvidence(data:Evidence,side:string){
 if(!['buy','sell'].includes(side))throw new Error('Unsupported order side');
 return {static:data.static.rows.filter(r=>r.side===side).sort((a,b)=>a.notionalCNY-b.notionalCNY),events:data.events.rows.filter(r=>r.side===side)};
}
export function costAxisBound(data:Evidence){return Math.ceil(Math.max(1,...data.static.rows.flatMap(r=>[r.cost.p50,r.cost.p90,r.cost.p95].filter((v):v is number=>v!==null)))/10)*10;}
