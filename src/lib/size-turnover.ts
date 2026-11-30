type Cell={window:string;size_bucket:number;turnover_bucket:number;mean_return:number|null;mean_coverage?:number;minimum_coverage?:number;mean_members?:number;return_periods?:number};
type Leg={window:string;size_bucket:number;low_mean:number;high_mean:number;periods?:number;ci_low?:number;ci_high?:number};
type Contrast={window:string;mean:number|null;periods?:number;ci_low?:number|null;ci_high?:number|null};
type Data={samples:Record<string,{cells:Cell[];legs:Leg[];contrasts:Contrast[]}>};
export function selectSizeTurnover(data:Data,sample:string,window:string){
 if(!Object.hasOwn(data.samples,sample)||!['1d','20d','60d'].includes(window))throw new Error('Unsupported size/turnover selection');
 const selected=data.samples[sample];return {cells:selected.cells.filter(r=>r.window===window),legs:selected.legs.filter(r=>r.window===window),contrast:selected.contrasts.find(r=>r.window===window)};
}
export function sizeTurnoverBound(data:Data){
 const values=Object.values(data.samples).flatMap(s=>[...s.cells.map(r=>r.mean_return),...s.legs.flatMap(r=>[r.low_mean,r.high_mean])]).filter((v):v is number=>v!=null&&Number.isFinite(v));
 return Math.max(.01,Math.ceil(Math.max(0,...values.map(Math.abs))*100)/100);
}
