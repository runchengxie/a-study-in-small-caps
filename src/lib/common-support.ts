export type SupportMarket = 'US' | 'A-share';
export type SupportCell = {market: string; cap_bucket:number; adv_bucket:number; min_daily_count:number; median_daily_count:number; empty_days:number};
export type SupportData = {common_date_count:number; cells:SupportCell[]; period?:{common_start:string; common_end:string}};
export function supportGrid(data:SupportData, threshold:number) {
 if (![1,50,150].includes(threshold)) throw new Error('Unsupported observation threshold');
 if (!Number.isInteger(data.common_date_count)||data.common_date_count<=0||data.cells.length!==18) throw new Error('Incomplete common-date grid');
 const keyed=new Map<string,SupportCell>();
 for(const cell of data.cells){
  if(!['US','A-share'].includes(cell.market)||![0,1,2].includes(cell.cap_bucket)||![0,1,2].includes(cell.adv_bucket)) throw new Error('Unknown cell');
  if(!Number.isInteger(cell.min_daily_count)||cell.min_daily_count<0||!Number.isFinite(cell.median_daily_count)||cell.median_daily_count<cell.min_daily_count||!Number.isInteger(cell.empty_days)||cell.empty_days<0||cell.empty_days>data.common_date_count) throw new Error('Invalid count');
  if ((cell.min_daily_count===0)!==(cell.empty_days>0)) throw new Error('Contradictory zero-day count');
  const key=`${cell.market}:${cell.cap_bucket}:${cell.adv_bucket}`;
  if(keyed.has(key))throw new Error('Duplicate cell');
  keyed.set(key,cell);
 }
 return Array.from({length:9},(_,i)=>{
  const cap=Math.floor(i/3),adv=i%3;
  const us=keyed.get(`US:${cap}:${adv}`),a=keyed.get(`A-share:${cap}:${adv}`);
  if(!us||!a)throw new Error('Missing market cell');
  return {cap_bucket:cap,adv_bucket:adv,supported:us.min_daily_count>=threshold&&a.min_daily_count>=threshold,markets:{US:us,'A-share':a}};
 });
}
