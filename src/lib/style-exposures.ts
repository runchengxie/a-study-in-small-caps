export type ExposureRow = Record<string, number|string|null>;
interface ExposureData {rows:ExposureRow[];factors:string[];}
export function selectStylePair(data:ExposureData,scope:string,k:number,gamma:number){
 return ['signal_low_turnover','signal_low_turnover_residual_size_lowvol_liquidity_returns'].map(signal=>{
 const row=data.rows.find(r=>r.scope===scope&&r.k===k&&r.gamma===gamma&&r.signal===signal);
 if(!row)throw new Error('Unsupported exposure selection');return row;
 });
}
export function styleBound(data:ExposureData){return Math.ceil(Math.max(1,...data.rows.flatMap(r=>data.factors.flatMap(f=>['all','local'].map(b=>Math.abs(Number(r[`${f}_vs_${b}`]??0))))))*2)/2;}
