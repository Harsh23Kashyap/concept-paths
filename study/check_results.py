"""Check coverage, path certificates, source identity, seals and saved arithmetic."""
import ast
import hashlib
import itertools
import json
from pathlib import Path
from oracle import accept
ROOT=Path(__file__).resolve().parents[1]
for name,digest in json.loads((ROOT/'FREEZE.json').read_text()).items():
    assert hashlib.sha256((ROOT/name).read_bytes()).hexdigest()==digest,name
records=json.loads((ROOT/'results/first-records.json').read_text())
assert len({r['id'] for r in records})==len(records)
primary=[r for r in records if r['cohort']=='primary']
assert len(primary)==543*12
# Reconstruct all DAG edge sets using explicit permutation-order membership,
# a separate acyclicity check from the runner's Kahn elimination.
allpairs=list(itertools.permutations('ABCD',2))
orders=[{v:i for i,v in enumerate(p)} for p in itertools.permutations('ABCD')]
expected=set()
for bits in range(4096):
    es=tuple((a,b) for i,(a,b) in enumerate(allpairs) if bits & (1<<i))
    if any(all(order[a]<order[b] for a,b in es) for order in orders): expected.add(es)
observed={tuple((a,b) for a,b,_ in r['edges']) for r in primary}
assert observed==expected
seen={}
for r in records:
    edges=r['edges'];causal=tuple((a,b) for a,b,k in edges if k=='causes')
    assert causal in expected
    seen.setdefault((r['cohort'],tuple(map(tuple,edges))),set()).add((r['iv'],r['dv']))
    truth=accept(edges,r['iv'],r['dv']);assert truth==r['oracle']
    assert r['extension']['accepted']==truth
    # Independent direct-edge expression reproduces the baseline boolean.
    def direct(a,b,k):
        return any(z==k and ((x==a and y==b) or (k=='associates' and x==b and y==a)) for x,y,z in edges)
    assert r['baseline']['accepted']==((direct(r['iv'],r['dv'],'causes') or direct(r['iv'],r['dv'],'associates')) and not direct(r['dv'],r['iv'],'causes'))
    for field,causal_only,start,end in [('forward',False,r['iv'],r['dv']),('reverse',True,r['dv'],r['iv'])]:
        p=r['extension'][field]
        if p:
            assert p[0]==start and p[-1]==end and len(set(p))==len(p)
            assert all(direct(a,b,'causes') or (not causal_only and direct(a,b,'associates')) for a,b in zip(p,p[1:]))
for queries in seen.values():assert queries==set(allpairs)
expected_secondary={(causal,(a,b)) for causal in expected for a,b in itertools.combinations('ABCD',2) if (a,b) not in causal and (b,a) not in causal}
observed_secondary={(tuple((a,b) for a,b,k in r['edges'] if k=='causes'),tuple(next((a,b) for a,b,k in r['edges'] if k=='associates'))) for r in records if r['cohort']=='secondary'}
assert observed_secondary==expected_secondary
summary={}
for cohort in ['primary','secondary']:
    rows=[r for r in records if r['cohort']==cohort]
    out={'cases':len(rows),'graphs':len({tuple(map(tuple,r['edges'])) for r in rows}),'contract_accepts':sum(r['oracle'] for r in rows)}
    for arm in ['baseline','extension']:
        out[arm]={'accepted':sum(r[arm]['accepted'] for r in rows),'false_accepts':sum(r[arm]['accepted'] and not r['oracle'] for r in rows),'false_rejects':sum(not r[arm]['accepted'] and r['oracle'] for r in rows)}
    out['corrections']=sum(r['baseline']['accepted']!=r['oracle'] and r['extension']['accepted']==r['oracle'] for r in rows)
    out['regressions']=sum(r['baseline']['accepted']==r['oracle'] and r['extension']['accepted']!=r['oracle'] for r in rows)
    summary[cohort]=out
print(json.dumps(summary,indent=2))
(ROOT/'results/summary.json').write_text(json.dumps(summary,indent=2)+'\n')
