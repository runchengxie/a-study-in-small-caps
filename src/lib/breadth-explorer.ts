/** Reader selections only: all observations are from the frozen reviewed grid. */
export const COUNTS = [10,30,50,100,150,300,400] as const;
export const FACTORS = ['size_score','lowvol_score','activity_20d_score','illiquidity_20d_score','reversal_21d_score'] as const;
export const SIGNALS = ['signal_low_turnover','signal_low_turnover_residual_size_lowvol_liquidity_returns'] as const;
export type BreadthRow = Record<string, string|number|null>;
export interface BreadthData {rows:BreadthRow[];formations:number;}
export function finiteValue(row:BreadthRow,key:string):number|null {
 const value=row[key];return typeof value==='number'&&Number.isFinite(value)?value:null;
}
export function selectBreadth(data:BreadthData,scope:string,signal:string){
 if(!['all','smallest_20pct'].includes(scope)||!SIGNALS.includes(signal as typeof SIGNALS[number]))throw new Error('Unsupported breadth selection');
 return [0,.5].map(gamma=>COUNTS.map(k=>{
  const rows=data.rows.filter(r=>r.scope===scope&&r.signal===signal&&r.gamma===gamma&&r.k===k);
  if(rows.length!==1||rows[0].formation_dates!==data.formations)throw new Error('Missing, duplicate or unmatched formation support');
  return rows[0];
 }));
}
export function exposureValue(row:BreadthRow,factor:string,basis:string):number|null {
 if(!FACTORS.includes(factor as typeof FACTORS[number])||!['all','local'].includes(basis))throw new Error('Unsupported comparable exposure');
 // Never connect means formed on different descriptor-complete subsets.
 if(row[`${factor}_vs_${basis}_valid_dates`]!==134)return null;
 return finiteValue(row,`${factor}_vs_${basis}`);
}
export function axisBound(data:BreadthData,metric:string,factor='lowvol_score'){
 if(metric==='max_weight')return .15;
 if(metric==='effective_holdings')return 400;
 if(metric!=='exposure'||!FACTORS.includes(factor as typeof FACTORS[number]))throw new Error('Unsupported breadth metric');
 const values=data.rows.flatMap(row=>FACTORS.flatMap(f=>['all','local'].map(basis=>exposureValue(row,f,basis)))).filter((v):v is number=>v!==null);
 return Math.ceil(Math.max(1,...values.map(Math.abs))*2)/2;
}
export function chartPaths(series:(number|null)[][],bound:number,signed=false){
 const x=(i:number)=>65+(COUNTS[i]-10)/390*580;
 const y=(value:number)=>signed?190-value/bound*135:325-value/bound*270;
 return series.map(values=>{
  let connected=false;
  return values.map((value,i)=>{
   if(value===null){connected=false;return '';}
   const command=connected?'L':'M';connected=true;
   return `${command}${x(i)},${y(value)}`;
  }).join(' ');
 });
}
