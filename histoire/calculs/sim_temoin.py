# Simulation du tri de « Le témoin » (bible v2 : 11 mots, sans « journal » ni « gant »). python3 sim_temoin.py
# Règle : un mot arrive à 2 ; envoyé, il repart à 3 ; non envoyé, il perd 1 ; à 0 il meurt en fin de tour.
# « sas » et « MNÉMÉ » sont permanents (objet devant toi ; index de ses propres actes, tenu dans son cœur).
# Tours 1 à 4 : on envoie 1 à 3 mots (questions). Tour 5 : on envoie 1 à 3 mots vivants, qui entrent au rapport.
import random
from collections import Counter
from itertools import combinations
PERM=['sas','MNEME']
ARR={1:['Aube','Iakov','Sun','quarante'],2:['attends','cuve'],3:['somnifere','cabine','Mira'],4:[]}
def fin(F):
    if 'MNEME' in F and 'attends' in F: return 'E1 verite'
    if 'MNEME' in F: return 'E2 protocole'
    if 'attends' in F: return 'E3 dernier mot'
    return 'E4 cuve'
def tri(choisir):
    v={}
    for t in (1,2,3,4):
        for w in ARR[t]: v[w]=2
        S=choisir(t,sorted(v)+PERM)
        for w in list(v):
            if w in S: v[w]=3
            else:
                v[w]-=1
                if v[w]==0: del v[w]
    return sorted(v)
def hasard(t,nuage):
    return random.sample(nuage,random.randint(1,3))
random.seed(1); N=200000
fins=Counter(); possibles=Counter(); nviv=Counter(); viv=Counter()
for _ in range(N):
    v=tri(hasard); nuage=v+PERM
    nviv[len(v)]+=1
    for w in v: viv[w]+=1
    F=random.sample(nuage,random.randint(1,min(3,len(nuage))))
    fins[fin(F)]+=1
    acc=set(fin(set(c)) for n in (1,2,3) for c in combinations(nuage,n))
    possibles[len(acc)]+=1
    for e in acc: possibles[e]+=1
print("Tri au hasard, tours 1-4 ; composition au hasard au tour 5 :")
for e in sorted(k for k in fins): print(f"  {e}: {100*fins[e]/N:.1f} %")
print("Fins encore accessibles au tour 5 (tri au hasard) :")
for e in ['E1 verite','E2 protocole','E3 dernier mot','E4 cuve']: print(f"  {e}: {100*possibles[e]/N:.0f} % des parties")
print("  nombre de fins accessibles :", {k:f'{100*possibles[k]/N:.0f}%' for k in (1,2,3,4)})
print("  mots perissables vivants au tour 5 :", {k:f'{100*n/N:.0f}%' for k,n in sorted(nviv.items())})
print("  chaque mot vivant au tour 5 :", {w:f'{100*viv[w]/N:.0f}%' for w in sorted(viv,key=lambda w:-viv[w])})
# Au mieux : combien de mots périssables (11) vivants au tour 5 ?
def best():
    b=0; ex=None
    def rec(t,v,h):
        nonlocal b,ex
        if t==5:
            if len(v)>b: b=len(v); ex=(h,sorted(v))
            return
        v=dict(v)
        for w in ARR[t]: v[w]=2
        for S in combinations(sorted(v),min(3,len(v))):
            nv={w:(3 if w in S else x-1) for w,x in v.items()}
            rec(t+1,{w:x for w,x in nv.items() if x>0},h+[S])
    rec(1,{},[]); return b,ex
b,ex=best()
print(f"Au mieux {b} mots perissables sur 9 vivants au tour 5 ; exemple : {ex}")
# Joueur attentif : questions tours 1-2 selon la curiosité, puis protège attends/journal après la révélation.
plans={
 'enqueteur':{1:['MNEME','sas','quarante'],2:['attends','MNEME','quarante'],3:['attends','cabine','MNEME'],4:['somnifere','Mira','quarante']},
 'protecteur':{1:['Iakov','quarante','Aube'],2:['cuve','Iakov','quarante'],3:['quarante','cabine','somnifere'],4:['Mira','cuve','Iakov']},
 'proches':{1:['Aube','Iakov','Sun'],2:['attends','Aube','cuve'],3:['Mira','somnifere','attends'],4:['Mira','Aube','somnifere']},
}
for nom,p in plans.items():
    v=tri(lambda t,n: [w for w in p[t] if w in n][:3])
    acc=sorted(set(fin(set(c)) for k in (1,2,3) for c in combinations(v+PERM,k)))
    print(f"{nom}: vivants au tour 5 = {v} ; fins accessibles = {acc}")
