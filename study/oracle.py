"""Independent brute-force simple-path contract, without BFS/runner imports."""
from itertools import permutations

def accept(edges, iv, dv):
    def exists(a,b,only_causal):
        middle = [v for v in 'ABCD' if v not in (a,b)]
        for length in range(len(middle)+1):
            for p in permutations(middle,length):
                chain = (a,*p,b)
                if all(any((x==u and y==v and (kind=='causes' or not only_causal)) or
                           (not only_causal and kind=='associates' and y==u and x==v)
                           for x,y,kind in edges) for u,v in zip(chain,chain[1:])):
                    return True
        return False
    return exists(iv,dv,False) and not exists(dv,iv,True)
