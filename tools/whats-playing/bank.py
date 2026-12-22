exec(open('core.py').read())
import json,sys
from concurrent.futures import ProcessPoolExecutor
G=[ # id, kind, instruments (bank key -> shown), pitches
('plucked','d',['Guitar','Harp','Plucked violin'],[60,67,70]),
('slide','s',['French horn','Trombone','Bassoon'],[60,53,62]),
('bright','s',['Trumpet','Saxophone','English horn'],[60,64,67]),
('bars','m',['Marimba','Vibraphone','Xylophone'],[72,79,67]),
('sections','l',['Violins','Violas','Cellos'],[72,69,64]),
('deep','s',['Cello','Double bass','Tenor sax'],[55,48,52]),
('hollow','s',['Clarinet','Bass clarinet','Flute'],[67,63,65]),
('air','l',['Flute (VSCO)','Pipe organ','Recorder'],[72,74,69]),
('reeds','s',['Oboe','Soprano sax','Clarinet'],[79,76,71]),
('glass','l',['Wine glasses','Ocarina','Pipe organ'],[79,82,84]),
('keys','d',['Upright piano','Harp','Harpsichord, lute stop'],[67,55,62]),
('chimes','m',['Hand chimes','Vibraphone','Kalimba'],[67,72,70]),
('twang','d',['Banjo','Mandolin','Dan tranh'],[60,64,67]),
('pianos','d',['Grand piano','Upright piano','Electric piano'],[60,67,72]),
('odd','s',['Violin','Bassoon','English horn'],[72,74,73]),
('mute','s',['Muted trumpet','Oboe','Soprano sax'],[70,67,74]),
('low','s',['Tuba','French horn','Trombone'],[46,50,53]),
]
AB={'l':(.8,1.25),'s':(.22,.64),'d':(.11,.5),'m':(.05,.38)}
def near(inst,t,mx): return [r for r in R if r['inst']==inst and abs(r['m']-t)<=mx]
def body(r,t,k):
    x=hp(at(r,t)); e0=env(x,441); x=x[max(0,int(np.argmax(e0>e0.max()*.12))-260):]
    c=midi(f0(x,440*2**((t-69)/12))[0])-t
    if .02<abs(c)<.6: q=2**(-c/12); x=sinc(x,np.arange(int(len(x)/q)-1)*q)
    A,B=[int(v*SR) for v in AB[k]]
    if k in'sl':
        e=env(x,2205); x=x[:min(len(x),int(len(e)-np.argmax(e[::-1]>e.max()*.03)+.03*SR))]
        if len(x)>2.4*SR: x=join(x[:int((1.25 if k=='s' else 1.5)*SR)],x[-int(.75*SR):])
        if len(x)<B+int(.12*SR): return None
        st=env(x,2205)[A:B]; 
        if st.min()/st.max()<(.42 if k=='s' else .25): return None
    else: x=x[:int(2.3*SR)]
    if len(x)<B+900: return None
    full=norm(x,-19,B/SR); m=full[A:B]
    if k not in'sl': m=flat(m,1500 if k=='m' else 2600)
    return fade(norm(m)),fade(full,.002,.06 if k in'sl' else .3)
def choose(g):
    gid,k,ins,ps=g; out=[]
    for t in ps:
        C=[]
        for i in ins:
            c=[r for r in near(i,t,3.3)]; c.sort(key=lambda r:abs(r['m']-t)); c=[r for r in c if abs(r['m']-t)<=max(1.6,abs(c[0]['m']-t)+.3)][:7]
            c=[(r,b) for r in c if (b:=body(r,t,k)) is not None]; C.append(c)
        if not all(C): out.append((t,None,[i for i,c in zip(ins,C) if not c])); continue
        S=[[spec(b[0]) for r,b in c] for c in C]; d=lambda u,v:float(np.sqrt(((u-v)**2).mean()))
        ix=min(itertools.product(*[range(len(c)) for c in C]),key=lambda q:sum(d(S[a][q[a]],S[b][q[b]])**2 for a,b in((0,1),(0,2),(1,2)))+sum(abs(C[a][q[a]][0]['m']-t) for a in range(3)))
        D=[round(d(S[a][ix[a]],S[b][ix[b]]),1) for a,b in((0,1),(0,2),(1,2))]
        out.append((t,[C[a][ix[a]] for a in range(3)],D))
    return gid,k,ins,out
if __name__=='__main__':
    with ProcessPoolExecutor(8) as ex: B=list(ex.map(choose,G))
    pickle.dump(B,open('bank.pkl','wb'))
    for gid,k,ins,o in B:
        for t,c,D in o: print(f"{gid:9} {t} {D}",'MISSING' if c is None else ' | '.join(f"{r['name'][:30]} {r['m']-t:+.1f} {len(b[1])/SR:.1f}s" for r,b in c))
