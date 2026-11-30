/** Render reviewed entry results; do not re-estimate recovery or replace missing dates. */
export interface EntryRow {entry_date:string;breakeven_date:string|null;observed_until:string;calendar_days:number;trading_sessions:number;censored:boolean;worst_return_before_breakeven:number;trough_date:string;trough_calendar_days:number;trough_trading_sessions:number;}
export interface NavRow {date:string;nav:number;}
export function selectEntry(entries:EntryRow[],date:string){
 const row=entries.find(r=>r.entry_date===date);if(!row)throw new Error('Entry date absent from frozen observations');return row;
}
export function entryPath(nav:NavRow[],entry:EntryRow){
 const start=nav.findIndex(r=>r.date===entry.entry_date),end=nav.findIndex(r=>r.date===entry.observed_until);
 if(start<0||end<start||!Number.isFinite(nav[start].nav)||nav[start].nav<=0)throw new Error('Unaligned NAV endpoints');
 return nav.slice(start,end+1).map(r=>{if(!Number.isFinite(r.nav)||r.nav<=0)throw new Error('Invalid observed NAV');return {date:r.date,value:r.nav/nav[start].nav-1};});
}
export function pathGeometry(points:{date:string;value:number}[]){
 if(!points.length)throw new Error('No observed path');
 const low=Math.min(-.1,...points.map(p=>p.value)),high=Math.max(.1,...points.map(p=>p.value));
 const min=Math.floor(low*10)/10,max=Math.ceil(high*10)/10;
 const start=Date.parse(points[0].date),end=Date.parse(points.at(-1)!.date);
 const x=(date:string)=>65+(end===start?0:(Date.parse(date)-start)/(end-start))*580;
 const y=(value:number)=>325-(value-min)/(max-min)*270;
 return {min,max,zero:y(0),points:points.map(p=>({...p,x:x(p.date),y:y(p.value)})),path:points.map((p,i)=>`${i?'L':'M'}${x(p.date)},${y(p.value)}`).join(' ')};
}
export function entryPage(entries:EntryRow[],filter:string,page:number,size=50){
 if(!['all','completed','censored'].includes(filter)||!Number.isInteger(page)||page<0||size<1)throw new Error('Invalid table selection');
 const rows=entries.filter(r=>filter==='all'||r.censored===(filter==='censored'));
 const pages=Math.max(1,Math.ceil(rows.length/size)),current=Math.min(page,pages-1);
 return {rows:rows.slice(current*size,(current+1)*size),total:rows.length,pages,page:current};
}
