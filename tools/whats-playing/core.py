from lib import *
import itertools
R=pickle.load(open('scan.pkl','rb'))
MF=None
def mel(x):
    global MF
    n=2048
    if len(x)<n: x=np.pad(x,(0,n-len(x)))
    fr=np.lib.stride_tricks.sliding_window_view(x,n)[::512]*np.hanning(n)
    P=np.abs(np.fft.rfft(fr))**2
    if MF is None:
        f=np.fft.rfftfreq(n,1/SR); m=2595*np.log10(1+f/700); c=np.linspace(2595*np.log10(1+100/700),2595*np.log10(1+9000/700),42)
        MF=np.array([np.maximum(0,np.minimum((m-c[i])/(c[i+1]-c[i]),(c[i+2]-m)/(c[i+2]-c[i+1]))) for i in range(40)])
    return P@MF.T
def spec(x):
    p=mel(x).mean(0); d=10*np.log10(p/p.sum()+1e-5); return d
def tspec(x,nf):
    p=mel(x)[:nf]; p=np.pad(p,((0,max(0,nf-len(p))),(0,0))); return 10*np.log10(p/p.sum()*nf+1e-4)
def env(x,w): 
    return np.sqrt(np.convolve(x**2,np.hanning(w)/np.hanning(w).sum(),'same'))
def flat(x,w=2205):
    e=env(x,w); return x/np.maximum(e,e.max()*.03)
def at(r,target):
    return sinc(r['x'].astype(float),np.arange(int(len(r['x'])/2**((target-r['m'])/12))-1)*2**((target-r['m'])/12))

def norm(x,db=-19,w=None):
    s=x if w is None else x[:int(w*SR)]
    # gated rms
    e=env(s,2205); g=e>e.max()*.1
    r=np.sqrt((s[g]**2).mean()); y=x*10**(db/20)/r
    p=np.abs(y).max(); return np.tanh(y*1.0)/1.0 if p>.95 else y
def fade(x,a=.012,b=.03):
    x=x.copy(); n=int(a*SR); m=int(b*SR); x[:n]*=np.sin(np.linspace(0,np.pi/2,n))**2; x[-m:]*=np.cos(np.linspace(0,np.pi/2,m))**2; return x
def hp(x):
    F=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); F*=1/(1+(35/np.maximum(f,.1))**8); return np.fft.irfft(F,len(x))
def join(a,b,x=.09):
    n=int(x*SR); b=b*np.sqrt((a[-3*n:]**2).mean()/(b[:3*n]**2).mean()); w=np.linspace(0,1,n); return np.concatenate([a[:-n],a[-n:]*np.sqrt(1-w)+b[:n]*np.sqrt(w),b[n:]])
