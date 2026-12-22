from lib import *
from concurrent.futures import ProcessPoolExecutor
from collections import Counter,defaultdict
exec(open('instruments.py').read())
SAMPLES=os.environ['SAMPLES']  # holds phil/, vsco/ and vcsl/, one folder per library
TREES={d:[os.path.relpath(os.path.join(a,f),f'{SAMPLES}/{d}') for a,_,fs in os.walk(f'{SAMPLES}/{d}') for f in fs if f.endswith(('.wav','.mp3'))] for d in('phil','vsco','vcsl')}
def one(a):
    inst,d,p=a; b=os.path.basename(p)
    ms=re.findall(r'(?:^|_|\s)([A-G])(s|#)?(-?\d)(?=[_.])',b)
    if not ms: return None
    g=ms[0]; lab=12*(int(g[2])+1)+N[g[0]]+(1 if g[1] else 0)
    x=load(f'{SAMPLES}/{d}/{p}')
    if len(x)<4000: return None
    a0,a1=onset(x); x=x[a0:a1]; dur=len(x)/SR
    if dur>6: x=np.concatenate([x[:int(3.2*SR)],x[-int(1.2*SR):]])
    fr,oc=f0(x,440*2**((lab-69)/12))
    return dict(inst=inst,d=d,p=p,name=b,lab=lab,raw=float(midi(fr)),oc=oc,dur=dur,rms=float(20*np.log10(np.sqrt((x[:SR]**2).mean())+1e-9)),x=x.astype(np.float32))
jobs=[]
for n,(d,rx) in I.items():
    for p in TREES[d]:
        if p and re.search(rx,p): jobs.append((n,d,p))
if __name__=='__main__':
    with ProcessPoolExecutor(8) as ex: R=[r for r in ex.map(one,jobs,chunksize=16) if r]
    by=defaultdict(list)
    for r in R: by[r['inst']].append(r)
    for n,v in by.items():
        oc=Counter(r['oc'] for r in v).most_common(1)[0][0]; bad=0
        for r in v:
            dev=(r['raw']-r['lab']-12*oc+6)%12-6; r['m']=r['lab']+12*oc+dev; r['bad']=abs(dev)>.7; bad+=r['bad']
        v2=[r for r in v if not r['bad']]
        print(f"{n:24} n{len(v):3} oct{oc:+d} bad{bad} range {min(r['m'] for r in v2):.0f}-{max(r['m'] for r in v2):.0f} dur {np.median([r['dur'] for r in v2]):.1f} notes {len(set(round(r['m']) for r in v2))}")
    pickle.dump([r for r in R if not r['bad']],open('scan.pkl','wb'))
