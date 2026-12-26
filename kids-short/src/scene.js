// 구름이 몽이 1화 — 모든 그림을 t(초)의 함수로 그린다. 1080x1920.
const W=1080,H=1920,DUR=64;
const cv=document.getElementById('c'),g=cv.getContext('2d');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
const ss=(a,b,t)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k)};
const back=(a,b,t)=>{const k=clamp((t-a)/(b-a));if(k<=0)return 0;const c=1.9;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
const rnd=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const mix=(a,b,k)=>{const p=hex(a),q=hex(b);return '#'+p.map((v,i)=>Math.round(lerp(v,q[i],clamp(k))).toString(16).padStart(2,'0')).join('')};
const keys=(t,ks)=>{if(t<=ks[0][0])return ks[0][1];for(let i=1;i<ks.length;i++)if(t<=ks[i][0]){const k=ss(ks[i-1][0],ks[i][0],t),a=ks[i-1][1],b=ks[i][1];return Array.isArray(a)?a.map((v,j)=>lerp(v,b[j],k)):lerp(a,b,k)}return ks[ks.length-1][1]};
const ell=(x,y,rx,ry,f,r=0)=>{g.beginPath();g.ellipse(x,y,Math.abs(rx),Math.abs(ry),r,0,7);if(f){g.fillStyle=f;g.fill()}};
const at=(x,y,s,r,fn)=>{g.save();g.translate(x,y);g.rotate(r||0);Array.isArray(s)?g.scale(s[0],s[1]):g.scale(s,s);fn();g.restore()};
const grad=(x0,y0,x1,y1,...st)=>{const q=g.createLinearGradient(x0,y0,x1,y1);st.forEach((c,i)=>q.addColorStop(i/(st.length-1),c));return q};

// 누가 언제 말하는지 (입 모양·자막·목소리 공용)
const LINES=[
 [0.3,2.8,'','목마른 새싹이 있어요'],[3.0,5.8,'sprout','물… 물 좀 주세요…'],
 [6.6,9.0,'cloud','안녕! 나는 구름 몽이야'],[9.3,11.8,'cloud','내가 비를 내려 줄게!'],
 [12.4,15.4,'cloud','으으응… 차!'],[16.6,19.6,'cloud','어? 한 방울뿐이야…'],
 [20.8,23.8,'frog','개굴! 연못 물을 줄게!'],[24.2,27.6,'cloud','근데 어떻게 하늘로 올리지?'],
 [28.8,31.8,'sun','내가 따뜻하게 해 줄게!'],[32.2,35.6,'','물이 김이 되어 올라가요'],
 [36.4,38.8,'cloud','뭉게뭉게~'],[39.1,41.7,'cloud','와, 내가 커졌어!'],
 [42.5,45.6,'cloud','주룩주룩 쏴아아!'],[46.0,49.6,'sprout','꿀꺽꿀꺽, 시원해!'],
 [51.0,53.8,'','활짝! 꽃이 피었어요'],[54.2,57.6,'sprout','고마워, 친구들아!'],
 [58.4,61.0,'','함께하면 할 수 있어요'],[61.3,63.8,'cloud','다음엔 누구를 도와줄까?']];
const talking=(who,t)=>LINES.some(l=>l[2]===who&&t>l[0]&&t<l[1]-.5);
const mouthOpen=(who,t)=>talking(who,t)?.35+.65*Math.abs(Math.sin(t*15)*Math.cos(t*4.3)):0;
const blink=(t,o)=>{const p=(t+o)%3.4;return p<.16?1-Math.sin(p/.16*Math.PI)*.93:1};

function face(t,o){ // mood: happy, sad, strain, wow
 const {dx=62,r=17,who,mood='happy',cheek='#ff9d9d',off=0,lookX=0,lookY=0}=o,ink='#3b2f45';
 for(const s of [-1,1]){
  if(mood==='strain'){g.strokeStyle=ink;g.lineWidth=r*.55;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(s*(dx+r),-r*.8);g.lineTo(s*(dx-r*.7),0);g.lineTo(s*(dx+r),r*.8);g.stroke()}
  else{const k=mood==='wow'?1.25:1;at(s*dx,0,[k,k*blink(t,off)],0,()=>{ell(0,0,r,r*1.25,ink);ell(-r*.3+lookX*4,-r*.45+lookY*4,r*.4,r*.42,'#fff');ell(r*.32,r*.45,r*.18,r*.18,'#ffffffbb')})}
  if(mood==='sad'){g.strokeStyle=ink;g.lineWidth=r*.38;g.lineCap='round';g.beginPath();g.moveTo(s*(dx-r*.9),-r*2.35);g.lineTo(s*(dx+r*.9),-r*1.75);g.stroke()}
  g.globalAlpha=.6;ell(s*(dx+r*1.9),r*1.7,r*1.15,r*.72,cheek);g.globalAlpha=1}
 const m=mouthOpen(who,t),y=r*1.7;
 if(m>0||mood==='wow'){const q=Math.max(m,mood==='wow'?.6:0);g.save();ell(0,y+r*.4,r*.95,r*(.3+q*.95),'#8a2f48');g.clip();ell(0,y+r*(.75+q),r*.75,r*.7,'#ff7f8f');g.restore()}
 else{g.strokeStyle=ink;g.lineWidth=r*.4;g.lineCap='round';g.beginPath();if(mood==='sad'||mood==='strain')g.arc(0,y+r*1.1,r*.75,Math.PI*1.2,Math.PI*1.8);else g.arc(0,y-r*.2,r*.8,Math.PI*.15,Math.PI*.85);g.stroke()}
}
function cloud(t){
 const x=keys(t,[[5.8,1450],[7.4,640],[12,620],[13,470],[20,470],[21.5,560],[29,600],[36,640],[41.6,640],[42.6,440],[49,440],[51,745],[64,745]]);
 const y=keys(t,[[5.8,760],[7.4,860],[12,860],[13,840],[20,840],[21.5,900],[29,830],[36,850],[41.6,850],[42.8,700],[49,700],[51,800],[64,800]])+Math.sin(t*1.9)*16;
 let s=keys(t,[[0,.8],[33,.8],[41,1.32],[43,1.32],[50.5,.92],[64,.92]]);
 const strain=t>12.4&&t<15.2,wet=ss(34,41,t)*(1-ss(44,50,t));
 const sq=strain?1+.1*Math.sin(t*34)*ss(12.4,14.5,t):1;
 const pop=1+.1*Math.sin(clamp((t-15.2)/.5)*Math.PI);
 const dance=t>58?Math.sin((t-58)*Math.PI*2)*.07:0;
 const mood=strain?'strain':t>15.9&&t<20.6?'sad':t>24&&t<28?'sad':t>38.8&&t<41.8?'wow':'happy';
 at(x+(strain?Math.sin(t*60)*5:0),y,[s*pop/sq,s*pop*sq],dance,()=>{
  const top=mix('#ffffff','#c9d8f2',wet),low=mix('#d9e8fb','#8fa9d8',wet);
  const B=[[-175,30,92],[-95,-55,112],[30,-92,130],[140,-25,108],[205,45,78],[0,45,140],[-90,60,95],[110,60,95]];
  g.save();g.shadowColor='rgba(60,90,150,.28)';g.shadowBlur=36;g.shadowOffsetY=22;g.beginPath();for(const [a,b,r] of B){g.moveTo(a+r,b);g.arc(a,b,r,0,7)}g.fillStyle=grad(0,-210,0,190,top,top,low);g.fill();g.restore();
  g.globalAlpha=.75;ell(-60,-105,46,22,'#fff',-.5);g.globalAlpha=1;
  at(0,10,1,0,()=>face(t,{who:'cloud',dx:74,r:22,mood,off:.4,lookX:t<20?-.6:0,lookY:.6}));
  const wave=t>6.6&&t<9?Math.sin(t*14)*.5:t>58?Math.sin(t*12.56)*.45:0;
  at(218,40,1,-.5+wave,()=>ell(42,0,50,30,low));at(-190,50,1,.5-wave,()=>ell(-42,0,50,30,low));
 });
 return {x,y,s};
}
function sprout(t){
 const d=keys(t,[[0,1],[15.9,1],[16.4,.72],[19,1],[43,1],[48,0],[64,0]]),gr=keys(t,[[0,1],[43,1],[50,1.55],[64,1.55]]),bl=back(50.4,52,t);
 const h=250*gr,sway=Math.sin(t*2.1)*.04+(t>58?Math.sin((t-58)*Math.PI*2)*.13:0),bend=d*105+sway*170;
 g.save();g.translate(300,1405);
 g.globalAlpha=.2;ell(0,8,95,20,'#2b4a2e');g.globalAlpha=1;
 const hx=bend,hy=-h+d*85,stem=mix('#4fb35a','#b3ab55',d);
 g.strokeStyle=stem;g.lineWidth=24;g.lineCap='round';g.beginPath();g.moveTo(0,6);g.bezierCurveTo(-6,-h*.5,hx*.15,hy-20,hx,hy);g.stroke();
 for(const s of [-1,1])at(hx*.1,-h*.36,[s*gr*.8,gr*.8],0,()=>{g.rotate(-.5+d*1.05+Math.sin(t*2.4)*.05);g.fillStyle=mix(s>0?'#6fd06f':'#5fc266','#c9bd68',d);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(60,-62,135,-8);g.quadraticCurveTo(65,42,0,0);g.fill();g.strokeStyle='#ffffff66';g.lineWidth=5;g.beginPath();g.moveTo(14,-3);g.quadraticCurveTo(60,-18,105,-9);g.stroke()});
 at(hx,hy-34,.95+.1*gr,sway+d*.28,()=>{
  if(bl>0)for(let i=0;i<9;i++)at(0,0,bl,i/9*Math.PI*2+Math.sin(t*1.4)*.05,()=>{ell(0,-122,45,66,i%2?'#ff8fb8':'#ffa9c9');ell(0,-108,20,38,'#ffffff40')});
  const col=mix(mix('#8be07f','#d5c877',d),'#ffd65c',clamp(bl));
  if(bl<.5)for(const s of [-1,1])at(0,-70,[s,1],-.55+d*.7,()=>{g.fillStyle=mix('#62c86a','#bdb25f',d);g.beginPath();g.moveTo(0,8);g.quadraticCurveTo(18,-70,88,-52);g.quadraticCurveTo(72,8,0,8);g.fill()});
  ell(0,0,90,84,col);g.globalAlpha=.4;ell(-34,-46,26,14,'#fff',-.5);g.globalAlpha=1;
  face(t,{who:'sprout',dx:38,r:14,mood:t<43?'sad':t<50?'happy':t<52?'wow':'happy',off:1.7});
  if(d>.6&&t<16){const p=(t*.7)%1;g.globalAlpha=1-p;ell(92,-30+p*60,9,13,'#7cc6f2');g.globalAlpha=1}
 });
 g.restore();
}
function sun(t){
 const y=keys(t,[[27.6,-260],[29.4,600],[41.3,600],[42.4,-260],[50,-260],[52,560],[64,560]]),x=215;if(y<-250)return;
 const heat=ss(29,31,t)*(1-ss(36,38,t));
 if(heat>0){g.save();g.globalAlpha=.34*heat;g.fillStyle=grad(x,y,760,1480,'#fff2a0','#fff2a000');g.beginPath();g.moveTo(x-40,y+60);g.lineTo(480,1500);g.lineTo(1040,1470);g.lineTo(x+80,y-20);g.fill();g.restore()}
 at(x,y,.95+.05*Math.sin(t*3),0,()=>{const r=g.createRadialGradient(0,0,80,0,0,300);r.addColorStop(0,'#fff0a0cc');r.addColorStop(1,'#fff0a000');ell(0,0,300,300,r);
  for(let i=0;i<12;i++)at(0,0,1,i/12*Math.PI*2+t*.35,()=>{g.fillStyle=i%2?'#ffc23d':'#ffd766';g.beginPath();g.moveTo(-24,-122);g.quadraticCurveTo(0,-205-(i%2)*14,24,-122);g.fill()});
  ell(0,0,125,125,grad(0,-125,0,125,'#ffe677','#ffbe3b'));g.globalAlpha=.5;ell(-48,-66,32,17,'#fff',-.6);g.globalAlpha=1;face(t,{who:'sun',dx:46,r:17,off:.9,cheek:'#ff8a5c'})});
}
function pond(t){
 const low=ss(31,37,t)*.16*(1-ss(43,49,t)),px=760,py=1490;
 ell(px,py+8,268,80,'#8b7a55');at(px,py,[1-low,1-low],0,()=>{ell(0,0,250,68,grad(0,-68,0,68,'#8fdcf5','#3f9fd8'));g.strokeStyle='#ffffff88';g.lineWidth=5;for(let i=0;i<3;i++){const p=(t*.35+i/3)%1;g.globalAlpha=(1-p)*.8;ell(-20,4,60+p*170,14+p*46);g.stroke()}g.globalAlpha=1});
 const up=back(20.2,21,t);if(up<=0)return;
 g.save();g.beginPath();g.rect(400,900,680,600);g.clip();
 const hop=t>58?Math.abs(Math.sin((t-58)*Math.PI*2))*40:t<24?Math.abs(Math.sin(t*5))*14:0;
 at(785,1432+(1-up)*230-hop,1,Math.sin(t*2)*.03,()=>{ell(0,20,120,92,'#57b957');ell(0,48,78,56,'#d9f2b0');for(const s of [-1,1]){ell(s*62,-66,43,43,'#57b957');ell(s*62,-68,30,31,'#fff');at(s*62,-66,[1,blink(t,2.3)],0,()=>{ell(-4,0,18,20,'#3b2f45');ell(-10,-8,7,7,'#fff')});g.globalAlpha=.55;ell(s*86,-4,20,12,'#ff9d9d');g.globalAlpha=1}
  const m=mouthOpen('frog',t);g.strokeStyle='#2f6b38';g.lineWidth=7;g.lineCap='round';if(m>0){g.save();ell(0,6,40,8+m*24,'#8a2f48');g.clip();ell(0,24+m*14,28,18,'#ff7f8f');g.restore()}else{g.beginPath();g.arc(0,-24,44,Math.PI*.2,Math.PI*.8);g.stroke()}});
 g.restore();ell(785,1500,150,22,'#5bb4e3');g.globalAlpha=.6;ell(760,1497,90,7,'#d8f4ff');g.globalAlpha=1;
}
function world(t){
 const dry=1-ss(43,50,t),rain=ss(41.5,43.5,t)*(1-ss(48.5,51,t));
 g.fillStyle=grad(0,0,0,1300,mix(mix('#63c3f5','#a9d8e6',dry),'#7488b4',rain),mix(mix('#d9f5ff','#fff0cf',dry),'#b7c6dd',rain));g.fillRect(-400,-500,W+800,H+1000);
 for(let i=0;i<4;i++){const x=((i*430+t*13)%1700)-300,y=[560,700,480,900][i];g.globalAlpha=.42;ell(x,y,95,30,'#fff');ell(x+44,y-22,54,30,'#fff');ell(x-36,y-14,42,24,'#fff');g.globalAlpha=1}
 const rb=ss(50.2,53,t);if(rb>0){g.lineWidth=30;g.lineCap='butt';['#ff7a7a','#ffb05c','#ffe26b','#7fdc84','#6fc3f7','#a68bf0'].forEach((c,i)=>{g.globalAlpha=.75;g.strokeStyle=c;g.beginPath();g.arc(560,1320,610-i*29,Math.PI,Math.PI*(1+rb));g.stroke()});g.globalAlpha=1}
 const hill=(y,a,f,p,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(-400,H+500);for(let x=-400;x<=W+400;x+=30)g.lineTo(x,y+Math.sin(x*f+p)*a);g.lineTo(W+400,H+500);g.fill()};
 hill(1190,46,.0052,1,mix('#a6e3a0','#e2d79a',dry));
 for(let i=0;i<5;i++){const x=[60,190,820,930,1040][i],y=1175+(i%2)*16;g.fillStyle='#a07a55';g.fillRect(x-8,y,16,60);ell(x,y-28,46,58,mix('#6cc77a','#c3bd72',dry));ell(x-12,y-46,18,20,'#ffffff30')}
 hill(1275,28,.0068,3,mix('#7fd282','#d3c67e',dry));hill(1360,16,.009,0,mix('#63c06b','#bfb56b',dry));
 if(dry>.02){g.globalAlpha=dry*.5;g.strokeStyle='#8c7a45';g.lineWidth=5;g.lineCap='round';for(let i=0;i<9;i++){const x=rnd(i)*470+20,y=1440+rnd(i+20)*160;g.beginPath();g.moveTo(x,y);g.lineTo(x+28,y+14);g.lineTo(x+44,y+4);g.moveTo(x+28,y+14);g.lineTo(x+34,y+32);g.stroke()}g.globalAlpha=1}
 const fl=clamp((t-51)/2);for(let i=0;i<16;i++){const k=back(0,1,fl*2-rnd(i+5));if(k<=0)continue;const x=rnd(i+50)*1060+10,y=1590+rnd(i+80)*180;at(x,y,k*.9,Math.sin(t*2+i)*.1,()=>{for(let j=0;j<5;j++)at(0,0,1,j*1.257,()=>ell(0,-16,10,14,['#fff','#ffe16b','#ff9fc4','#b9a4ff'][i%4]));ell(0,0,8,8,'#ffb73d')})}
 g.lineCap='round';g.lineWidth=9;for(let i=0;i<46;i++){const x=i*26-40+rnd(i)*14,y=1800+rnd(i+9)*60;g.strokeStyle=mix(i%2?'#4da75a':'#58b765','#a89f55',dry);g.beginPath();g.moveTo(x,y+90);g.quadraticCurveTo(x,y+30,x+Math.sin(t*1.6+i)*9,y-10);g.stroke()}
}
function fx(t,c){
 if(t>15.1&&t<17){const k=clamp((t-15.1)/.8),y=lerp(c.y+150,1190,k*k);if(k<1){g.fillStyle='#4fb4ee';g.beginPath();g.moveTo(c.x-90,y-48);g.quadraticCurveTo(c.x-58,y,c.x-90,y+22);g.quadraticCurveTo(c.x-122,y,c.x-90,y-48);g.fill()}else{const p=(t-15.9)/1.1;for(let i=0;i<7;i++){const a=Math.PI*(1+i/6);g.globalAlpha=1-p;ell(c.x-90+Math.cos(a)*110*p,1200+Math.sin(a)*90*p+120*p*p,10,12,'#4fb4ee')}g.globalAlpha=1}}
 if(t>30.5&&t<40)for(let i=0;i<34;i++){const st=30.5+i*.2,p=(t-st)/3;if(p<0||p>1)continue;const x=lerp(620+rnd(i)*290,c.x+(rnd(i+7)-.5)*190,p)+Math.sin(p*9+i)*26,y=lerp(1470,c.y+120,p);g.globalAlpha=Math.sin(p*Math.PI)*.85;const r=20+rnd(i+3)*20;ell(x,y,r,r,'#ffffff');ell(x-r*.3,y-r*.3,r*.4,r*.4,'#e2f6ff');g.globalAlpha=1}
 const rain=ss(42.3,43,t)*(1-ss(48.5,50,t));if(rain>0){g.lineCap='round';for(let i=0;i<110;i++){const p=(t*1.5+rnd(i))%1,x=c.x+(rnd(i+200)-.5)*640,y=lerp(c.y+130,1420+rnd(i+90)*110,p);g.globalAlpha=rain*.85;g.strokeStyle=i%3?'#5db9ee':'#bfe8ff';g.lineWidth=8;g.beginPath();g.moveTo(x,y);g.lineTo(x-4,y+36);g.stroke();if(p>.93){g.lineWidth=4;ell(x,1450+rnd(i+90)*110,(p-.93)*420,(p-.93)*120);g.stroke()}}g.globalAlpha=1}
}
function sparkle(t){
 if(t>50.4)for(let i=0;i<30;i++){const p=((t-50.4)*.3+rnd(i))%1,x=rnd(i+33)*W,y=520+rnd(i+61)*800-p*130,s=Math.sin(p*Math.PI)*(9+rnd(i)*13);at(x,y,1,t+i,()=>{g.fillStyle=['#fff6b0','#fff','#ffd0e4'][i%3];g.beginPath();for(let k=0;k<8;k++){const r=k%2?s*.35:s,a=k*Math.PI/4;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill()})}
}
function caption(t){
 const L=LINES.find(l=>t>=l[0]&&t<l[1]);if(!L)return;
 const col={cloud:'#2f7fd6',sprout:'#2f9a4b',frog:'#3d8f2f',sun:'#e07a10'}[L[2]]||'#5b4570';
 let fs=92;g.font=`${fs}px Jua`;while(g.measureText(L[3]).width>900){fs-=2;g.font=`${fs}px Jua`}
 const words=L[3].split(' '),sp=g.measureText(' ').width,w=g.measureText(L[3]).width;let x=(W-w)/2;
 g.textBaseline='middle';g.textAlign='center';g.lineJoin='round';
 words.forEach((wd,i)=>{const ww=g.measureText(wd).width,k=back(L[0]+i*.16,L[0]+i*.16+.3,t);if(k>0)at(x+ww/2,285,k,0,()=>{g.globalAlpha=clamp((L[1]-t)/.15);g.strokeStyle='#fff';g.lineWidth=26;g.strokeText(wd,0,0);g.fillStyle=col;g.fillText(wd,0,0)});x+=ww+sp});
}
const CAM=[[0,[330,1200,1.75]],[5.4,[360,1180,1.6]],[7.2,[540,1000,1.12]],[12,[540,1000,1.12]],[13.2,[470,860,1.45]],[15.1,[470,880,1.5]],[15.9,[440,1080,1.35]],[19.8,[440,1060,1.35]],[21,[690,1130,1.3]],[24,[690,1130,1.3]],[25,[560,980,1.12]],[28,[540,960,1]],[31.5,[540,960,1]],[33,[580,1080,1.12]],[36,[560,980,1.1]],[38,[540,850,1.3]],[41.6,[520,860,1.2]],[43,[500,960,1.04]],[46,[430,960,1.16]],[49.8,[430,960,1.16]],[51.5,[430,970,1.22]],[54,[440,970,1.2]],[56.5,[540,960,1]],[64,[540,960,1.04]]];
function render(t){
 const [cx,cy,z]=keys(t,CAM);g.setTransform(1,0,0,1,0,0);g.save();g.translate(W/2,H/2);g.scale(z,z);g.translate(-cx,-cy);
 world(t);sparkle(t);sun(t);pond(t);sprout(t);
 const c={x:0,y:0};g.save();Object.assign(c,cloud(t));g.restore();fx(t,c);g.restore();caption(t);
}
