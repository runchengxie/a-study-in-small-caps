"""Project reviewed public aggregates; reject all unreviewed source editions."""
import argparse
import hashlib
import json
from pathlib import Path

HASHES={'expansion':'e68777bd001874ed56271a1b2eb3d146a25425eeba742ad2cd2c1452a459604d','replay':'613314598d5c00fa1144db9cfaf6009c5a6a0f357bb00e4ab8f428041b1b5212'}
REV='4daf84e8a3f830e527a9119d5d8d823e9fe770a1'
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--expansion',type=Path,required=True)
p.add_argument('--replay',type=Path,required=True)
p.add_argument('--output',type=Path,required=True)
a=p.parse_args();sources={};raw={}
for key in HASHES:
 raw[key]=getattr(a,key).read_bytes()
 if hashlib.sha256(raw[key]).hexdigest()!=HASHES[key]:raise ValueError('unreviewed '+key+' edition')
 sources[key]=json.loads(raw[key])
e=sources['expansion'];r=sources['replay'];s=r['simulation']
if e['permission']['status']!='confirmed_by_owner' or not r['publication_permission']['confirmed_by_owner']:raise ValueError('missing public aggregate permission')
static=[{'side':x['side'],'notionalCNY':x['reference_notional_cny'],'coverage':x['full_coverage_rate'],'cost':{k:x['full_order_cost_bp'][k] for k in ['count','p50','p90','p95']}} for x in e['pooled']['cost_surface']]
events=[{k:x[k] for k in ['side','mode','paths','full_fill_paths','median_fill_fraction','costs']}for x in s['aggregate_results']]
if len(static)!=8 or len(events)!=6:raise ValueError('unexpected aggregate grid')
result={'schema':'smallcap.execution-cost-evidence.v1','reviewedOn':'2026-11-29','upstream':{key:{'url':f'https://github.com/runchengxie/quant-market-research/blob/{REV}/web/public/data/execution-costs/{key}.json','sha256':HASHES[key]}for key in HASHES},'static':{'days':[x['day']for x in e['audit']],'books':e['pooled']['snapshots'],'securityDays':e['pooled']['security_days'],'feesIncluded':False,'actualOrderCalibrated':False,'causalImpactIdentified':False,'rows':static},'events':{'day':s['day'],'securities':s['sample_paths'],'requestedShares':s['requested_quantity_share'],'horizonSeconds':s['horizon_seconds'],'buyBudgetCNY':s['buy_budget_cny'],'feesIncluded':False,'actualOrderCalibrated':False,'causalImpactIdentified':False,'rows':events}}
a.output.write_text(json.dumps(result,indent=2,allow_nan=False)+'\n')
for key in HASHES:
 if getattr(a,key).read_bytes()!=raw[key]:raise ValueError('source changed during import')
