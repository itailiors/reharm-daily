import subprocess, numpy as np, re, os, pickle
SR=44100
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def load(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True)
    return np.frombuffer(r.stdout,np.float32).astype(float)
def onset(x):
    e=np.sqrt(np.convolve(x**2,np.ones(220)/220,'same')); pk=e.max()
    i=np.argmax(e>pk*0.03); j=len(e)-np.argmax(e[::-1]>pk*0.004)
    return max(0,i-88),min(len(x),j)
def f0(x,guess):
    s=x[int(.12*SR):int(.12*SR)+16384]
    if len(s)<8192: s=x[:16384]
    s=s*np.hanning(len(s)); F=np.fft.rfft(s,1<<17); f=np.fft.rfftfreq(1<<17,1/SR); m=np.abs(F)
    best=None
    for oc in(-1,0,1):
        g=guess*2.0**oc
        c=g*2**(np.linspace(-1.2,1.2,481)/12)
        sc=sum(np.interp(c*k,f,m)/k**.3 for k in(1,2,3,4,5))
        # penalise missing odd harmonics
        i=sc.argmax(); od=np.interp(c[i],f,m)+np.interp(3*c[i],f,m)
        v=sc[i]*(1 if od>0.05*m.max() else .4)
        if best is None or v>best[0]: best=(v,c[i],oc)
    return best[1],best[2]
def midi(fr): return 69+12*np.log2(fr/440)
def resamp(x,ratio):
    n=int(len(x)/ratio); t=np.arange(n)*ratio
    return sinc(x,t)
def sinc(x,t,W=16):
    i=np.floor(t).astype(int); fr=t-i; y=np.zeros(len(t)); xp=np.pad(x,(W,W+1))
    for k in range(-W+1,W+1):
        d=fr-k; y+=xp[i+k+W]*np.sinc(d)*np.cos(np.pi*d/(2*W))**2
    return y
