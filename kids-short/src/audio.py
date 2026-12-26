"""음악·효과음·옹알이 목소리를 전부 numpy로 합성한다. 사용: python3 audio.py out.wav"""
import sys,re,wave,numpy as np
SR=44100;DUR=64;N=SR*DUR;rng=np.random.default_rng(7)
mus=np.zeros((N,2));sfx=np.zeros((N,2));vox=np.zeros((N,2))
def put(b,x,t,g=1,pan=0):
    i=int(t*SR)
    if i>=N:return
    x=x[:N-i];b[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2);b[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)
T=lambda d:np.arange(int(d*SR))/SR
f=lambda m:440*2**((m-69)/12)
def mar(m,d=.7):t=T(d);w=2*np.pi*f(m)*t;return (np.sin(w)*np.exp(-t*6)+.35*np.sin(4*w)*np.exp(-t*16)+.12*np.sin(9.2*w)*np.exp(-t*34))*np.minimum(1,t*400)
def bell(m,d=1.4):t=T(d);w=2*np.pi*f(m)*t;return (np.sin(w)+.5*np.sin(2.76*w)*np.exp(-t*5)+.25*np.sin(5.4*w)*np.exp(-t*9))*np.exp(-t*3.2)*np.minimum(1,t*500)*.6
def bass(m,d=.45):t=T(d);w=2*np.pi*f(m)*t;return (np.sin(w)+.3*np.sin(2*w))*np.exp(-t*4)*np.minimum(1,t*200)*np.minimum(1,(d-t)*60)
def pad(ms,d):
    t=T(d);e=np.minimum(1,t/.35)*np.minimum(1,(d-t)/.35);return sum(np.sin(2*np.pi*f(m)*t+.6*np.sin(2*np.pi*4*t)*.3)+.3*np.sin(4*np.pi*f(m)*t) for m in ms)*e/len(ms)
def noise(d,lo,hi):
    n=int(d*SR);X=np.fft.rfft(rng.standard_normal(n));q=np.fft.rfftfreq(n,1/SR);X*=np.exp(-(np.maximum(0,lo-q)/(lo*.3+1))**2)*np.exp(-(np.maximum(0,q-hi)/(hi*.3))**2);x=np.fft.irfft(X,n);return x/np.abs(x).max()
# 120bpm, 한 마디 2초, 32마디. 마른 장면은 단조, 해결 뒤에는 장조
C,G,Am,F,Dm,Em=[48,60,64,67],[43,59,62,67],[45,60,64,69],[41,60,65,69],[50,62,65,69],[52,59,64,67]
prog=[Am,F,C, C,F,G, Dm,G, Am,Em, F,G,C,G, C,Am,F,G, C,F,G, C,Am,F,G, C,G,F,G, C,F,C]
mel=[[69,0,72,0,71,69,0,0],[65,0,69,0,67,65,0,0],[64,0,0,0,67,0,0,0],
 [72,0,76,79,0,76,72,0],[77,0,76,74,72,0,69,0],[71,0,74,79,0,0,0,0],[74,74,76,76,77,77,79,79],[80,0,0,0,0,0,0,0],[69,0,0,64,0,0,60,0],[67,0,64,0,0,0,0,0],
 [69,0,72,69,0,72,77,0],[74,0,71,74,79,0,0,0],[76,0,72,0,67,0,72,0],[74,0,71,0,67,0,0,0],
 [72,74,76,0,79,0,76,0],[72,0,76,0,81,0,79,0],[77,76,77,0,81,0,84,0],[83,0,79,0,83,0,86,0],
 [84,0,79,0,76,0,79,0],[81,0,77,0,81,0,84,0],[83,0,86,0,91,0,0,0],
 [79,76,72,76,79,76,72,76],[81,76,72,76,81,76,72,76],[81,77,72,77,81,77,72,77],[83,79,74,79,83,0,0,0],
 [84,0,88,0,91,0,88,0],[86,0,83,0,79,0,83,0],[84,81,77,81,84,0,81,0],[83,0,86,0,83,79,0,0],
 [84,84,88,0,91,0,88,0],[89,0,88,86,84,0,86,0],[84,0,79,0,84,0,0,0]]
for b,(ch,m) in enumerate(zip(prog,mel)):
    t0=b*2;full=b>=3 and b not in(7,8,9);put(mus,pad(ch[1:],2.3),t0,.10)
    for k in(0,1) if full else(0,):put(mus,bass(ch[0]-0,.8),t0+k,.32)
    for k in range(4):
        if full:put(mus,mar(ch[1+k%3],.4),t0+k*.5+.25,.10,.35)
    for k,n in enumerate(m):
        if n:put(mus,mar(n),t0+k*.25,.26,-.2);(b>=25)and put(mus,bell(n+12,.8),t0+k*.25,.05,.4)
    if full:
        for k in range(8):put(mus,noise(.05,6000,12000)*np.exp(-T(.05)*70),t0+k*.25,.05 if k%2 else .03,.5)
        if b>=14:
            for k in(1,3):c=noise(.12,1200,5000)*np.exp(-T(.12)*32);put(mus,c,t0+k*.5,.13)
def sweep(a,b,d,h=.2):t=T(d);q=a*(b/a)**(t/d);p=2*np.pi*np.cumsum(q)/SR;return (np.sin(p)+h*np.sin(2*p))*np.minimum(1,t*150)*np.minimum(1,(d-t)*40)
put(sfx,sweep(300,900,.45),6.5,.22,.5);put(sfx,sweep(180,620,2.4,.5)*(1+.4*np.sin(2*np.pi*13*T(2.4))),12.6,.12)
put(sfx,sweep(500,1400,.12),15.05,.35);put(sfx,sweep(1500,500,.16),15.9,.4);put(sfx,sweep(420,150,.8),16.5,.2)
put(sfx,sweep(200,800,.2),20.2,.35,.3);put(sfx,noise(.4,600,3500)*np.exp(-T(.4)*9),20.25,.28,.3)
for i,n in enumerate([72,76,79,84,88]):put(sfx,bell(n),28+i*.12,.16,-.4)
for i in range(22):q=300+rng.random()*500;put(sfx,sweep(q,q*1.9,.1),30.7+i*.27,.10,rng.random()-.3)
put(sfx,sweep(130,420,4.5,.4),36.3,.10)
d=8.0;t=T(d);r=noise(d,700,7500)*np.minimum(1,t/1)*np.minimum(1,(d-t)/2)*(1+.12*np.sin(2*np.pi*.9*t));put(sfx,r,42.2,.26)
for i in range(60):q=900+rng.random()*1400;put(sfx,sweep(q,q*1.5,.05),42.8+rng.random()*6.2,.07,rng.random()*1.6-.8)
for i in range(3):put(sfx,sweep(260,480,.13,.5),46.3+i*.5,.22,-.3)
for i,n in enumerate([72,76,79,84,88,91,96]):put(sfx,bell(n,2),50.4+i*.08,.17,i*.2-.6)
for k in range(5):put(sfx,bell(84+[0,4,7,12,16][k],1),58+k*.1,.09)
# 옹알이 목소리: 글자의 모음에 맞춘 포먼트, 캐릭터마다 다른 높이
src=open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'scene.js'),encoding='utf8').read()
lines=[(float(a),float(b),c,d) for a,b,c,d in re.findall(r"\[([\d.]+),([\d.]+),'(\w*)','([^']+)'\]",src)]
assert len(lines)==18
FM={**{i:(850,1500) for i in(0,2,9)},**{i:(600,2000) for i in(1,3,5,7,10,15)},**{i:(620,1100) for i in(4,6,14)},**{i:(480,900) for i in(8,11,12)},**{i:(380,1000) for i in(13,16,17)},18:(420,1500),19:(400,2100),20:(340,2500)}
P={'cloud':(330,1.15),'sprout':(440,1.35),'frog':(170,.85),'sun':(235,1.0)}
def syl(p,fm,sc,d):
    t=T(d);q=p*(1+.05*np.sin(np.pi*t/d));ph=2*np.pi*np.cumsum(q)/SR;x=np.zeros_like(t)
    for h in range(1,24):
        w=p*h
        if w>7000:break
        a=sum(k*np.exp(-((w-c*sc)/bw)**2) for c,bw,k in((fm[0],190,1),(fm[1],260,.55),(3000,500,.15)))+.05/h;x+=a*np.sin(h*ph)
    return x*np.minimum(1,t/.018)*np.minimum(1,(d-t)/.04)
for a,b,who,txt in lines:
    if not who:continue
    p,sc=P[who];S=[c for c in txt if '가'<=c<='힣' or c in' …,'];step=min(.19,(b-a-.7)/len(S));up=txt[-1]=='?'
    for i,c in enumerate(S):
        if not '가'<=c<='힣':continue
        v=(ord(c)-0xAC00)//28%21;q=p*2**((rng.integers(-2,3)+(5*(i/len(S))**3 if up else -2*i/len(S)))/12)
        put(vox,syl(q,FM[v],sc,step*.92),a+.12+i*step,.20,{'cloud':0,'sprout':-.25,'frog':.3,'sun':-.35}[who])
# 말할 때 음악을 살짝 낮춘다
e=np.abs(vox).sum(1);k=int(.25*SR);cs=np.cumsum(np.r_[np.zeros(k),e,np.zeros(k)]);e=(cs[2*k:]-cs[:-2*k])[:N]/(2*k);duck=1-.42*np.clip(e/(e.max()*.35),0,1)
mix=mus*duck[:,None]+sfx*.9+vox
for dl,gn in((.031,.12),(.067,.09),(.113,.06)):n=int(dl*SR);mix[n:]+=mix[:-n,::-1]*gn
mix[-int(.25*SR):]*=np.linspace(1,0,int(.25*SR))[:,None]
mix=np.tanh(mix/np.percentile(np.abs(mix),99.9)*.8)
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*30000).astype('<i2').tobytes());w.close()
for n,x in(('music',mus),('sfx',sfx),('voice',vox)):print(n,'rms',round(float(np.sqrt((x**2).mean())),4),'peak',round(float(np.abs(x).max()),3))
