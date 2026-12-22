# פסקול מקורי לסרטון "הסידור הראשון שחרטתי". כל צליל מסונתז כאן בקוד, בלי דגימות ובלי הקלטות של אחרים.
import numpy as np, wave
SR=48000;D=22.0;N=int(SR*D);rng=np.random.default_rng(7);L=np.zeros(N+SR*6);R=L.copy()
f=lambda m:440*2**((m-69)/12)
def add(x,t,g,pan=0):
    i=int(t*SR);n=min(len(x),len(L)-i);L[i:i+n]+=x[:n]*g*np.cos((pan+1)*np.pi/4);R[i:i+n]+=x[:n]*g*np.sin((pan+1)*np.pi/4)
def piano(m,dur=3.6,v=.7):
    n=int(dur*SR);t=np.arange(n)/SR;f0=f(m);x=np.zeros(n)
    for k in range(1,11):
        fk=f0*k*np.sqrt(1+.0004*k*k)
        if fk>9000:break
        for d in(-.35,.35): x+=np.sin(2*np.pi*(fk+d*k*.5)*t+rng.random()*6.28)*np.exp(-t*(.75+.42*k)*(f0/262)**.35)*(v**(k*.35))/k**1.5
    a=int(.006*SR);x[:a]*=np.linspace(0,1,a);h=rng.normal(0,1,int(.03*SR));h=np.convolve(h,np.ones(40)/40,'same')*np.exp(-np.arange(len(h))/300);x[:len(h)]+=h*.25
    x[-2400:]*=np.linspace(1,0,2400);return x*.5
def pad(ms,dur):
    n=int(dur*SR);t=np.arange(n)/SR;x=np.zeros(n)
    for m in ms:
        for d in(-.12,0,.11):
            for k in range(1,6): x+=np.sin(2*np.pi*f(m+d*.6)*k*t+rng.random()*6.28+.25*np.sin(2*np.pi*4.6*t+d*9))/k**2.1
    e=np.minimum(1,t/1.1)*np.minimum(1,(dur-t)/1.3);return x*e/len(ms)*.33
bar=2.9;T=[1.5+bar*i for i in range(7)]
ch=[(38,[50,57,62,65]),(34,[46,53,58,62]),(41,[53,57,60,65]),(36,[48,55,60,64]),(43,[50,55,58,62]),(34,[46,53,58,65]),(38,[50,57,62,66])]
add(pad([50,57],3.0),0,.5);add(piano(74,3,.5),.25,.35,.2)
for i,(t,(b,c)) in enumerate(zip(T,ch)):
    lift=.8+.05*i if i<6 else .8
    add(pad(c,bar+1.3 if i<6 else 4),t-.35,.62*lift,(-.15,.15)[i%2]);add(piano(b,4.5,.75),t,.62*lift,-.15);add(piano(b+12,4,.6),t,.3*lift,-.1)
    if i<6:
        pat=[c[1],c[2],c[3],c[2],c[1]+12,c[3]];
        for j,m in enumerate(pat):
            tt=t+bar/6*j+rng.normal(0,.007)
            if tt<21:add(piano(m,2.6,.55),tt,(.26 if j else .16)*lift,-.3+.12*j)
mel=[(0,0,77),(0,1.45,76),(0,2.15,74),(1,0,74),(1,1.45,77),(2,0,81),(2,1.45,79),(2,2.15,77),(3,0,79),(3,1.45,76),(4,0,82),(4,.97,81),(4,1.93,79),(5,0,81),(5,1.45,77),(5,2.15,76),(6,0,78),(6,.7,81),(6,1.45,86)]
for i,o,m in mel:add(piano(m,3.4,.72),T[i]+o,.46 if i!=4 else .54,.18)
def rev(x,seed):
    r=np.random.default_rng(seed);n=int(2.4*SR);h=r.normal(0,1,n)*np.exp(-np.arange(n)/SR*2.9);h=np.convolve(h,np.ones(14)/14,'same');h[:int(.018*SR)]=0
    M=len(x)+n;y=np.fft.irfft(np.fft.rfft(x,M)*np.fft.rfft(h,M),M)[:len(x)];return y/np.sqrt((h**2).sum())
l,r=L+.27*rev(L,1),R+.27*rev(R,2);x=np.stack([l,r],1)[:N];t=np.arange(N)/SR
x*=(np.minimum(1,t/.15)*np.clip((D-t)/1.6,0,1)**1.3)[:,None];x=np.tanh(x/np.abs(x).max()*1.25)*.82
w=wave.open('music.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes());w.close()
