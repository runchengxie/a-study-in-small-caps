interface Row {scenario:string;capital_cny:number;transaction_cost_cny:number;target_notional_completion:number;arrival_shortfall_p90_bp:number|null;cost_unavailable_orders:number;}
interface Window {id:string;start:string;end:string;sessions:number;scenarios:Row[];}
interface Data {windows:Window[];}
export const HOME_COST_CASES=['fees_10m','weekly_10m','buffer_10m'] as const;
export function selectHomeCosts(data:Data,id:string){
 const window=data.windows.find(w=>w.id===id);if(!window)throw new Error('Unsupported reviewed window');
 const rows=HOME_COST_CASES.map(id=>{const row=window.scenarios.find(r=>r.scenario===id);if(!row||row.capital_cny!==10000000)throw new Error('Missing same-capital comparison');return row;});return {window,rows};
}
export function homeCostBound(data:Data){return Math.ceil(Math.max(...data.windows.flatMap(w=>selectHomeCosts(data,w.id).rows.map(r=>r.transaction_cost_cny/r.capital_cny)))/.0025)*.0025;}
