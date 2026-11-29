"""Project only reviewed aggregate fields from the source-hash-bound exposure CSV."""
import argparse
import csv
import hashlib
import json
import math
from pathlib import Path

SOURCE_SHA='bf172ed6743606234af7f9e568756bed7bee8058ba2acc2fc76d6b18a3f23b43'
FACTORS=['size_score','lowvol_score','activity_20d_score','illiquidity_20d_score','momentum_126_21d_score','reversal_21d_score']
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--summary',type=Path,required=True)
p.add_argument('--output',type=Path,required=True)
a=p.parse_args()
raw=a.summary.read_bytes()
if hashlib.sha256(raw).hexdigest()!=SOURCE_SHA:
    raise ValueError('reviewed source edition does not match')
keys=['scope','signal','k','gamma','selected_count','effective_holdings','max_weight','industry_missing_weight','shortfall','formation_dates']
keys += [f+suffix for f in FACTORS for suffix in ['_coverage','_vs_all','_vs_local','_vs_all_valid_dates','_vs_local_valid_dates']]
rows=[]
for row in csv.DictReader(raw.decode().splitlines()):
    out={k:row[k] if k in ['scope','signal'] else float(row[k]) if row[k] else None for k in keys}
    if any(isinstance(v,float) and not math.isfinite(v) for v in out.values()):
        raise ValueError('nonfinite aggregate')
    rows.append(out)
if len(rows)!=56 or len({(r['scope'],r['signal'],r['k'],r['gamma']) for r in rows})!=56 or any(r['formation_dates']!=134 for r in rows):
    raise ValueError('unexpected reviewed grid or sample')
result={'schema':'smallcap.style-exposures-reviewed.v1','reviewedOn':'2026-11-29','upstreamReport':'https://github.com/runchengxie/quant-market-research/blob/79a063109a8bb602f5f78e5b93116b1dd797a771/docs/research/factors/smallcap-style-attribution.md','upstreamSummarySha256':SOURCE_SHA,'inputPanelSha256':'8dc7c10c3483163703dd1c0bf5cf03b82249d2ce471f676095ca7f2101efa3e5','formations':134,'formationStart':'2015-06-30','formationEnd':'2026-07-31','unit':'full_cross_section_population_sd','returnsComputed':False,'riskForecast':False,'pitCertified':False,'scope':'Shared formation dates across signals/scopes, not identical finite-score security support. Original archive cohorts; no later observed-eligibility filter.','missingPolicy':'Unknown exposures remain null; date counts and mean selected-weight coverage accompany each factor.','factors':FACTORS,'rows':rows}
a.output.write_text(json.dumps(result,indent=2,allow_nan=False)+'\n')
if a.summary.read_bytes()!=raw:
    raise ValueError('source changed during import')
