exec(open('bank.py').read().split("if __name__")[0])
import wave
OUTD='clips'; os.makedirs(OUTD,exist_ok=True)
for f in os.listdir(OUTD): os.remove(OUTD+'/'+f)
B=pickle.load(open('bank.pkl','rb'))
RNG={}
for r in R: RNG.setdefault(r['inst'],[]).append(r)
def take(inst,n,mx=3.4):
    c=[r for r in RNG[inst] if abs(r['m']-n)<=mx]
    return max(c,key=lambda r:r['rms']-5*abs(r['m']-n)) if c else None
PENT=[0,2,4,7,9]
def scale(t): return [t+o*12+p for o in range(-4,4) for p in PENT]
def run(inst,t,k):
    lo=min(r['m'] for r in RNG[inst]); hi=max(r['m'] for r in RNG[inst])
    S=[n for n in scale(t) if take(inst,n) and lo-.6<=n<=hi+.6]
    dn=[n for n in S if max(lo-.6,t-(40 if inst=='Cellos' else 26))<=n<=t][::-1]; up=[n for n in S if t<=n<=t+19]
    seq=dn if len(dn)>=4 else up
    if len(seq)<3: seq=(dn[::-1]+up)
    ix=[round(i*(len(seq)-1)/4) for i in range(5)]
    return [seq[i] for i in ix],('down' if seq is dn else 'up')
ROLL={'Guitar':lambda t:[(i*.22,n) for i,n in enumerate([64,67,71])]+[(.75+i*.035,n) for i,n in enumerate([40,47,52,56,59,64])],
'Harp':lambda t:[(i*.085,n) for i,n in enumerate([41,45,53,57,60,65,69,72,77,81,84,89,93])],
'Banjo':lambda t:[(i*.12,n) for i,n in enumerate([55,67,59,62,67,55,59,67,62,59,67,62,55,67])],
'Mandolin':lambda t:[(i*.085,67) for i in range(9)]+[(.8+i*.085,71) for i in range(8)]+[(1.5+i*.085,74) for i in range(9)],
'Dan tranh':lambda t:[(i*.09,n) for i,n in enumerate([79,76,74,71,69,67,64,62,59,57,55,52])]+[(1.3,55),(1.6,62)],
'Plucked violin':lambda t:[(i*.2,n) for i,n in enumerate([79,76,72,67,64,60,57,55])],
'Upright piano':lambda t:[(0,36),(0,48),(.35,64),(.35,67),(.35,72),(.8,41),(.8,53),(1.15,65),(1.15,69),(1.15,72),(1.6,36),(1.6,60),(1.6,64),(1.6,67),(1.6,72)],
'Harpsichord, lute stop':lambda t:[(i*.11,n) for i,n in enumerate([72,71,72,67,64,67,60,64,55,60,52,55,48])],
'Kalimba':lambda t:[(i*.17,n) for i,n in enumerate([72,79,76,84,79,72,76,67,72])],
'Hand chimes':lambda t:[(i*.32,n) for i,n in enumerate([84,79,76,72,67,64])],
'Vibraphone':lambda t:[(i*.16,n) for i,n in enumerate([77,74,72,67,65,60])]+[(1.1,n) for n in(53,60,67,71)],
}
ROLL['Grand piano']=ROLL['Electric piano']=ROLL['Upright piano']
CALL={'French horn':[(48,.26),(55,.26),(60,.5),(55,.26),(60,1.2)]}
def phrase(inst,t,k):
    if inst in ROLL:
        ev=ROLL[inst](t); info='roll'; ring=1.6
        if inst=='Plucked violin': ring=1.0
        y=np.zeros(int((max(a for a,_ in ev)+ring)*SR)); cnt={}
        for a,n in ev:
            r=take(inst,n,4.2); assert r,(inst,n)
            x=at(r,n); e0=env(x,441); x=x[max(0,int(np.argmax(e0>e0.max()*.12))-200):]
            x=norm(x,-22,.5); i=int(a*SR); x=x[:len(y)-i]; y[i:i+len(x)]+=x
        y=norm(y,-19); return fade(y,.002,.4),info,[n for _,n in ev]
    ns,info=run(inst,t,k); ds=[.3,.3,.3,.3,1.15]
    if inst in CALL: ns=[n for n,_ in CALL[inst]]; ds=[d for _,d in CALL[inst]]; info='call'
    T=0; y=np.zeros(int(3.2*SR))
    slow=inst in('Wine glasses','Pipe organ','Ocarina','Recorder')
    if slow: ds=[.42,.42,.42,.42,1.1]
    for n,d in zip(ns,ds):
        r=take(inst,n); x=at(r,n); e0=env(x,441); x=x[max(0,int(np.argmax(e0>e0.max()*(.3 if slow else .12)))-200):]
        L=int((d+(.05 if k in'sl' else 1.4))*SR); x=fade(norm(x[:L],-19),.006,.07 if k in'sl' else .3); i=int(T*SR); x=x[:len(y)-i]; y[i:i+len(x)]+=x; T+=d
    return fade(norm(y[:int((T+.1)*SR)]),.002,.1),info,ns
def mp3(x,name):
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-ar','44100','-b:a','64k',f'{OUTD}/{name}.mp3'],input=(np.clip(x,-1,1)*32767).astype('<i2').tobytes(),check=True)
d=lambda u,v:float(np.sqrt(((u-v)**2).mean()))
def one(g):
    gid,k,ins,o=g; notes=[]; info={}
    ph=[]
    for a,i in enumerate(ins):
        y,inf,ns=phrase(i,o[0][0],k); info[i]=(inf,ns); mp3(y,f'{gid}-p{a}'); ph.append((round(len(y)/SR,3),spec(y)))
    for j,(t,c,D) in enumerate(o):
        row=[]
        for a,(r,b) in enumerate(c):
            m,full=b; pad=np.zeros(int(.25*SR)); mp3(np.concatenate([m,pad,full,np.zeros(int(.1*SR))]),f'{gid}-{j}{a}')
            A,Bb=AB[k]; n=56; pk=[float(np.abs(s).max()) for s in np.array_split(full,100)]; mx=max(pk)
            row.append(dict(m=round(len(m)/SR,3),f=round(len(full)/SR,3),a=round(A*SR/len(full),3),b=round(Bb*SR/len(full),3),pk=''.join(chr(48+min(9,int(v/mx*9.99))) for v in pk),src=[r['d'],r['p']]))
        notes.append(dict(gap=[min(D[0],D[1]),min(D[0],D[2]),min(D[1],D[2])],s=row))
    P=[round(d(ph[a][1],ph[b][1]),1) for a,b in((0,1),(0,2),(1,2))]
    return dict(id=gid,ins=ins,ph=[p[0] for p in ph],notes=notes),info,P
if __name__=='__main__':
    with ProcessPoolExecutor(8) as ex: X=list(ex.map(one,B))
    json.dump([x[0] for x in X],open('bank.json','w'))
    for g,info,P in X: print(g['id'],[n['gap'] for n in g['notes']],'last clue',P,{i:(v[0],v[1]) for i,v in info.items() if v[0]!='roll'})
    print(sum(os.path.getsize('clips/'+f) for f in os.listdir('clips'))/1e6,'MB',len(os.listdir('clips')))
