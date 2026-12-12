"""Finite four-node component census; no statistical models are fitted."""
import hashlib
import itertools
import json
import sys
from collections import deque
from pathlib import Path
from types import SimpleNamespace
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'vendor'))
from tisane_checks import check_design_ivs, check_design_dv
NODES = 'ABCD'
PAIRS = list(itertools.permutations(NODES, 2))
def path(edges, source, target, causal_only=False):
    adjacency = {v: [] for v in NODES}
    for a, b, kind in edges:
        if kind == 'causes' or not causal_only:
            adjacency[a].append(b)
            if kind == 'associates': adjacency[b].append(a)
    queue = deque([[source]])
    visited = {source}
    while queue:
        p = queue.popleft()
        for v in sorted(adjacency[p[-1]]):
            if v == target: return p + [v]
            if v not in visited:
                visited.add(v)
                queue.append(p + [v])
    return None
def review(edges, iv, dv):
    forward = path(edges, iv, dv)
    reverse = path(edges, dv, iv, True)
    return {'accepted': bool(forward and not reverse), 'forward': forward, 'reverse': reverse}
class DirectGraph:
    def __init__(self, edges): self.edges = edges
    def has_edge(self, start, end, edge_type):
        return any(kind == edge_type and ((a == start.name and b == end.name) or
                    (kind == 'associates' and a == end.name and b == start.name))
                   for a, b, kind in self.edges)
def baseline(edges, iv, dv):
    design = SimpleNamespace(ivs=[SimpleNamespace(name=iv)], dv=SimpleNamespace(name=dv), graph=DirectGraph(edges))
    try:
        check_design_ivs(design)
        check_design_dv(design)
        return {'accepted': True, 'error': None}
    except ValueError as e:
        return {'accepted': False, 'error': str(e)}
def acyclic(edges):
    # Kahn elimination, independent from the simple-path contract oracle.
    todo = set(NODES)
    while todo:
        roots = {v for v in todo if not any(a in todo and b == v for a,b,_ in edges)}
        if not roots: return False
        todo -= roots
    return True
def cohorts():
    for bits in range(1 << len(PAIRS)):
        causal = [[a,b,'causes'] for i,(a,b) in enumerate(PAIRS) if bits & (1 << i)]
        if not acyclic(causal): continue
        yield 'primary', causal
        for a,b in itertools.combinations(NODES, 2):
            if not any({x,y} == {a,b} for x,y,_ in causal):
                yield 'secondary', causal + [[a,b,'associates']]
def run():
    from oracle import accept
    records = []
    for cohort, edges in cohorts():
        key = hashlib.sha256(json.dumps(edges, separators=(',',':')).encode()).hexdigest()[:12]
        for iv,dv in PAIRS:
            records.append({'id': f'{cohort}-{key}-{iv}{dv}', 'cohort':cohort, 'edges':edges,
                'iv':iv,'dv':dv,'oracle':accept(edges,iv,dv), 'baseline':baseline(edges,iv,dv), 'extension':review(edges,iv,dv)})
    return records
def canonical(value): return (json.dumps(value,sort_keys=True,separators=(',',':'))+'\n').encode()
if __name__ == '__main__':
    target = Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'results/first-records.json'
    if target.exists(): raise SystemExit('Refusing to overwrite existing results')
    target.write_bytes(canonical(run()))
    print(target, target.stat().st_size)
