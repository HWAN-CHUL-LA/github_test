"""그림체 시안 4종을 글꼴까지 담은 HTML 한 장으로 만든다.
사용: python3 build.py <node_modules 경로>   (@fontsource/jua, black-han-sans, nanum-pen-script, ibm-plex-sans-kr)"""
import base64,math,pathlib,random,re,sys
NM=pathlib.Path(sys.argv[1])/'@fontsource';OUT=pathlib.Path(__file__).parent/'index.html';R=random.Random(3)
P=lambda pts,close=False:'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+('Z' if close else '')

# ---------- A. 종이 오려 붙이기 ----------
def torn(x0,x1,y,amp,bottom,step=9):
    pts=[(x,y+math.sin(x*.021+y)*amp+R.uniform(-2.2,2.2)) for x in range(x0,x1+step,step)];return P(pts+[(x1,bottom),(x0,bottom)],True)
def pcloud(x,y,s,c,cls=''):
    return f'<g class="{cls}"><g transform="translate({x} {y}) scale({s})" filter="url(#sh)"><path fill="{c}" d="M-70 24L-74 4L-56 -14L-40 -14L-30 -36L-4 -44L18 -34L26 -18L48 -22L68 -4L70 22Z"/></g></g>'
A=f'''<svg viewBox="0 0 360 640"><defs><filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#5a2a12" flood-opacity=".38"/></filter>
<filter id="pp"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .22  0 0 0 0 .12  0 0 0 .5 -.17"/></filter></defs>
<rect width="360" height="640" fill="#f6b73c"/><circle cx="292" cy="196" r="62" fill="#e8472b" filter="url(#sh)"/>
{pcloud(70,214,.8,'#fff3dc','drift')}{pcloud(306,262,.62,'#ffe2b0','drift2')}
<g class="fly"><g filter="url(#sh)"><path fill="#1d5c63" d="M-60 300L300 292L346 330L352 372L318 412L-60 420Z"/></g>
<g filter="url(#sh)"><path fill="#f7efe0" d="M-60 306L292 299L330 332L336 366L306 398L-60 404Z"/></g>
<g filter="url(#sh)"><path fill="#1d5c63" d="M294 318L322 336L326 352L292 351Z"/></g>
<g filter="url(#sh)"><path fill="#e8472b" d="M-60 384L306 379L302 398L-60 404Z"/></g>
<g filter="url(#sh)"><path fill="#1d5c63" d="M34 324L104 322L106 376L35 378Z"/></g><path fill="#8fd0cf" d="M41 331L98 329L99 369L42 371Z"/>
<g class="crack" stroke="#e8472b" stroke-width="5" fill="none" stroke-linejoin="bevel"><path d="M104 322L116 314L118 304L132 299"/><path d="M34 324L24 316L20 306L8 303"/></g>
<g filter="url(#sh)"><ellipse cx="172" cy="349" rx="27" ry="33" fill="#1d5c63"/></g><ellipse cx="172" cy="349" rx="20" ry="26" fill="#8fd0cf"/>
<g filter="url(#sh)"><ellipse cx="240" cy="348" rx="27" ry="33" fill="#1d5c63"/></g><ellipse cx="240" cy="348" rx="20" ry="26" fill="#8fd0cf"/><g filter="url(#sh)"><path fill="#8fd0cf" d="M96 386L214 384L120 446L62 448Z"/></g></g>
<path d="{torn(-10,370,470,16,650)}" fill="#fff3dc" filter="url(#sh)"/><path d="{torn(-10,370,520,12,650)}" fill="#8fd0cf" filter="url(#sh)"/><path d="{torn(-10,370,572,9,650)}" fill="#1d5c63" filter="url(#sh)"/>
<g font-family="Black Han Sans" font-size="37"><g transform="rotate(-3 180 80)"><path filter="url(#sh)" fill="#fff3dc" d="M26 52L252 47L255 97L28 101Z"/><text x="42" y="89" fill="#1d2a2c">비행기 창문은</text></g><g transform="rotate(2 200 134)"><path filter="url(#sh)" fill="#e8472b" d="M112 106L330 103L328 154L115 157Z"/><text x="128" y="144" fill="#fff3dc">왜 둥글까?</text></g></g>
<g transform="rotate(-1.5 180 480)"><path filter="url(#sh)" fill="#1d2a2c" d="M52 456L308 452L310 494L50 498Z"/><text x="180" y="484" text-anchor="middle" font-family="Black Han Sans" font-size="24" fill="#f6b73c">모서리에 힘이 몰려요!</text></g>
<rect width="360" height="640" filter="url(#pp)" opacity=".5"/></svg>'''

# ---------- B. 노트 손그림 ----------
def wob(pts,j=1.5):return P([(x+R.uniform(-j,j),y+R.uniform(-j,j)) for x,y in pts])
def line(x0,y0,x1,y1,n=9):return [(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n) for i in range(n+1)]
def rr(cx,cy,w,h,r,over=5):
    pts=[]
    for sx,sy,a in((1,-1,-90),(1,1,0),(-1,1,90),(-1,-1,180)):
        for k in range(6):t=math.radians(a+18*k);pts.append((cx+sx*(w-r)+r*math.cos(t),cy+sy*(h-r)+r*math.sin(t)))
    return pts+pts[:over]
def pen(d,i,c='#26324d',w=2.6):return f'<path class="pen" pathLength="1" style="animation-delay:{i*.22:.2f}s" d="{d}" stroke="{c}" stroke-width="{w}"/>'
def dense(p):
    q=[]
    for a,b in zip(p,p[1:]):q+=line(*a,*b,4)[:-1]
    return q+[p[-1]]
i=0;b=[]
def add(d,**k):
    global i;b.append(pen(d,i,**k));i+=1
sq=dense([(48,232),(152,232),(152,344),(48,344),(48,229)]);add(wob(sq,1.2));add(wob(dense([(60,244),(140,244),(140,332),(60,332),(60,242)]),1.2),w=1.6)
add(wob(rr(262,288,50,60,46),.9));add(wob(rr(262,288,38,48,36),.9),w=1.6)
for (x,y) in((152,232),(48,232),(152,344),(48,344)):add(wob([(x+17*math.cos(t*.5),y+15*math.sin(t*.5)) for t in range(15)],1.3),c='#e2402f',w=3)
for x0,y0,x1,y1 in((186,196,160,222),(14,196,40,222),(186,380,160,354),(14,380,40,354)):
    a=math.atan2(y1-y0,x1-x0);add(wob(line(x0,y0,x1,y1,4),.7)+'M'+' '.join(f'{x1-10*math.cos(a+s):.1f} {y1-10*math.sin(a+s):.1f} L{x1} {y1} '+('M' if s<0 else '') for s in(-.55,.55)).strip(),c='#e2402f')
for k,rx in((0,64),(1,76)):add(wob([(262+rx*math.cos(t),288+(rx+10)*math.sin(t)) for t in [math.pi*(.72+.56*u/9) for u in range(10)]],.7),c='#2f7ad1',w=2);add(wob([(262+rx*math.cos(t),288+(rx+10)*math.sin(t)) for t in [math.pi*(-.28+.56*u/9) for u in range(10)]],.7),c='#2f7ad1',w=2)
grid=''.join(f'<path d="M{x} 0V640" stroke="#b9d3e6" stroke-width=".7"/>' for x in range(0,361,20))+''.join(f'<path d="M0 {y}H360" stroke="#b9d3e6" stroke-width=".7"/>' for y in range(0,641,20))
B=f'''<svg viewBox="0 0 360 640"><rect width="360" height="640" fill="#fbf8ee"/>{grid}<path d="M34 0V640" stroke="#eb9a9a" stroke-width="1.4"/>
<path d="M52 158Q120 149 208 156" stroke="#ffe04a" stroke-width="20" opacity=".75" fill="none"/>
<g font-family="Nanum Pen Script" fill="#26324d"><text x="50" y="112" font-size="50">비행기 창문은</text><text x="50" y="164" font-size="54">왜 둥글까?</text>
<g text-anchor="middle" font-size="29"><text x="100" y="418">네모 창문</text><text x="262" y="418">둥근 창문</text><text x="100" y="447" fill="#e2402f" font-size="27">힘이 콕! 몰림</text><text x="262" y="447" fill="#2f7ad1" font-size="27">힘이 슥~ 퍼짐</text></g></g>
<g fill="none" stroke-linecap="round" stroke-linejoin="round">{''.join(b)}</g>
<text x="180" y="516" text-anchor="middle" font-family="Nanum Pen Script" font-size="36" fill="#e2402f">모서리에 힘이 몰려요!</text><path class="pen" pathLength="1" style="animation-delay:3.4s" d="{wob(line(62,527,300,524,16),1.4)}" stroke="#e2402f" stroke-width="3" fill="none"/></svg>'''

# ---------- C. 설계도 ----------
def flow(cx,cy,r,n):
    """초타원 구멍을 비켜 가는 힘의 흐름선(설명용 모식도, 수치 해석 아님)"""
    o=[]
    for s in [k/2 for k in range(-9,10)]:
        if abs(s)<.2:continue
        psi=s*17;pts=[]
        for X in range(-190,191,5):
            sg=1 if psi>0 else -1;lo,hi=0.0,260.0
            f=lambda y:y*(1-(r/max(r*.5,(abs(X)**n+y**n)**(1/n)))**2)
            for _ in range(36):
                m=(lo+hi)/2
                if f(m)<abs(psi):lo=m
                else:hi=m
            pts.append((cx+X,cy+sg*hi))
        near=abs(s)<=1.5;o.append(f'<path class="flow" d="{P(pts)}" stroke="{"#7ff0ff" if near else "#3b8fc4"}" stroke-width="{1.7 if near else 1}"/>')
    return ''.join(o)
gC=''.join(f'<path d="M{x} 0V640" stroke="#1b4a75" stroke-width="{1 if x%100==0 else .4}"/>' for x in range(0,361,20))+''.join(f'<path d="M0 {y}H360" stroke="#1b4a75" stroke-width="{1 if y%100==0 else .4}"/>' for y in range(0,641,20))
hot=''.join(f'<circle class="hot" cx="{180+a*41}" cy="{252+c*41}" r="25" fill="url(#h)"/>' for a in(-1,1) for c in(-1,1))
C=f'''<svg viewBox="0 0 360 640"><defs><radialGradient id="h"><stop offset="0" stop-color="#fff2c4"/><stop offset=".25" stop-color="#ff7a3c"/><stop offset="1" stop-color="#ff3c3c" stop-opacity="0"/></radialGradient><clipPath id="c1"><rect x="20" y="166" width="320" height="172"/></clipPath><clipPath id="c2"><rect x="20" y="356" width="320" height="172"/></clipPath></defs>
<rect width="360" height="640" fill="#0a2540"/>{gC}
<g fill="none" clip-path="url(#c1)">{flow(180,252,43,9)}</g><g fill="none" clip-path="url(#c2)">{flow(180,442,46,2)}</g>
<rect x="138" y="210" width="84" height="84" rx="6" fill="#0a2540" stroke="#e8f6ff" stroke-width="2.6"/><circle cx="180" cy="442" r="45" fill="#0a2540" stroke="#e8f6ff" stroke-width="2.6"/>{hot}
<g fill="none" stroke="#5aa9d8"><rect x="20" y="166" width="320" height="172"/><rect x="20" y="356" width="320" height="172"/></g>
<g font-family="IBM Plex Sans KR" fill="#e8f6ff"><text x="22" y="98" font-size="33" font-weight="700">비행기 창문은</text><text x="22" y="140" font-size="33" font-weight="700" fill="#7ff0ff">왜 둥글까?</text>
<g font-size="13" font-weight="700" text-anchor="middle"><text x="180" y="257">네모</text><text x="180" y="447">둥근 창</text></g>
<rect x="28" y="174" width="86" height="22" fill="#ff7a3c"/><text x="71" y="190" font-size="13" font-weight="700" text-anchor="middle" fill="#0a2540">힘이 몰림</text><rect x="28" y="364" width="98" height="22" fill="#7ff0ff"/><text x="77" y="380" font-size="13" font-weight="700" text-anchor="middle" fill="#0a2540">힘이 비켜 감</text>
<text x="180" y="566" font-size="24" font-weight="700" text-anchor="middle">모서리에 힘이 몰려요</text></g></svg>'''

# ---------- D. 캐릭터 ----------
def face(cx,cy,sad):
    e='#33283f'
    ey=''.join(f'<path d="M{cx+s*24+s*9} {cy-8}L{cx+s*24-s*7} {cy}L{cx+s*24+s*9} {cy+8}" stroke="{e}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' if sad else f'<g class="blink"><ellipse cx="{cx+s*22}" cy="{cy}" rx="7.5" ry="9.5" fill="{e}"/><circle cx="{cx+s*22-2}" cy="{cy-4}" r="3" fill="#fff"/></g>' for s in(-1,1))
    m=f'<ellipse cx="{cx}" cy="{cy+20}" rx="10" ry="8" fill="#8a2f48"/>' if sad else f'<path d="M{cx-9} {cy+13}Q{cx} {cy+24} {cx+9} {cy+13}" stroke="{e}" stroke-width="4" fill="none" stroke-linecap="round"/>'
    return ey+m+''.join(f'<ellipse cx="{cx+s*38}" cy="{cy+15}" rx="8" ry="5" fill="#ff8f8f" opacity=".6"/>' for s in(-1,1))
wind=''.join(f'<g transform="translate({x} {y}) rotate({r})"><path class="push" d="M0 0H22M22 0L13 -8M22 0L13 8" stroke="#ff6a4d" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' for x,y,r in((16,238,40),(168,238,140),(16,376,-40),(168,376,-140)))
D=f'''<svg viewBox="0 0 360 640"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#62c0f5"/><stop offset="1" stop-color="#d8f3ff"/></linearGradient><linearGradient id="gl" x2="0" y2="1"><stop stop-color="#c9f0ff"/><stop offset="1" stop-color="#7cc9ee"/></linearGradient></defs>
<rect width="360" height="640" fill="url(#s)"/><g fill="#fff" opacity=".7" class="drift"><ellipse cx="60" cy="186" rx="44" ry="15"/><ellipse cx="78" cy="174" rx="25" ry="17"/></g><g fill="#fff" opacity=".7" class="drift2"><ellipse cx="316" cy="206" rx="40" ry="13"/><ellipse cx="300" cy="196" rx="22" ry="15"/></g>
<path d="M-10 222H370V470H-10Z" fill="#f7f9fc"/><path d="M-10 222H370V232H-10Z" fill="#fff"/><path d="M-10 432H370V470H-10Z" fill="#ff8a5c"/><path d="M-10 424H370V432H-10Z" fill="#dfe6ef"/>
<g class="shake"><rect x="46" y="250" width="110" height="116" rx="9" fill="#ccd6e2"/><rect x="55" y="259" width="92" height="98" rx="5" fill="url(#gl)"/>{face(101,300,True)}</g>{wind}
<g class="bob"><rect x="206" y="244" width="108" height="128" rx="52" fill="#ccd6e2"/><rect x="215" y="253" width="90" height="110" rx="44" fill="url(#gl)"/>{face(260,302,False)}<ellipse cx="236" cy="274" rx="12" ry="7" fill="#fff" opacity=".7" transform="rotate(-35 236 274)"/></g>
<g font-family="Jua" text-anchor="middle"><g font-size="20" fill="#33283f"><text x="101" y="408">아야야!</text><text x="260" y="408">난 편안해~</text></g>
<g stroke="#fff" stroke-width="9" stroke-linejoin="round" paint-order="stroke"><g font-size="42"><text x="180" y="98" fill="#2f6fd0">비행기 창문은</text><text x="180" y="146" fill="#f0592b">왜 둥글까?</text></g><text x="180" y="516" font-size="30" fill="#33283f">모서리에 힘이 몰려요!</text></g></g></svg>'''

cards=[('A','종이 오려 붙이기',A,'따뜻하고 눈에 띄는 색. 멈춘 화면에서도 채널이 구분됩니다.','힘의 흐름 같은 세밀한 설명은 단순하게 줄여야 합니다.'),
('B','노트 손그림',B,'목소리에 맞춰 선이 그려져서 설명과 가장 잘 어울립니다.','첫 화면의 색이 약해 첫 1초의 시선 끌기가 약합니다.'),
('C','설계도',C,'원리가 가장 정확하게 보입니다. 공학·기술 주제에 강합니다.','차갑고 어려워 보여 가볍게 보는 시청자가 넘길 수 있습니다.'),
('D','캐릭터',D,'사물이 직접 말해서 가장 쉽고 재미있습니다. 1화의 그림을 이어 씁니다.','아동용 영상으로 분류될 가능성이 가장 높습니다.')]
body=''.join(f'<section><h2><b>{k}</b>{n}</h2><div class="ph {k}">{s}</div><p><i>장점</i>{p}</p><p><i>약점</i>{q}</p></section>' for k,n,s,p,q in cards)
def fonts():
    want={'jua':('400',D),'black-han-sans':('400',A),'nanum-pen-script':('400',B),'ibm-plex-sans-kr':('700',C+body+'그림체 시안같은 장면을 네 가지로 그렸습니다. 마음에 드는 글자를 골라 주세요.ABCD')};css=''
    for f,(w,txt) in want.items():
        ch={ord(c) for c in txt}
        for w in ([w,'400'] if f.startswith('ibm') else [w]):
            for blk in re.findall(r'@font-face \{.*?\}',(NM/f/f'{w}.css').read_text(),re.S):
                u=re.search(r'unicode-range: (.*?);',blk)[1]
                if any(int(a,16)<=c<=int(z or a,16) for a,z in re.findall(r'U\+([0-9A-Fa-f]+)(?:-([0-9A-Fa-f]+))?',u) for c in ch):
                    p=NM/f/re.search(r'url\(\./(files/[^)]+?\.woff2)\)',blk)[1];css+=re.sub(r'src:.*?;',f"src:url(data:font/woff2;base64,{base64.b64encode(p.read_bytes()).decode()}) format('woff2');",blk,flags=re.S)
    return css
OUT.write_text(f'''<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>그림체 시안</title><style>{fonts()}
*{{box-sizing:border-box}}body{{margin:0;background:#eceef1;color:#1c222b;font-family:"IBM Plex Sans KR",sans-serif;padding:28px 20px 40px}}header{{max-width:1240px;margin:0 auto 22px}}h1{{font-size:26px;margin:0 0 4px}}header p{{margin:0;color:#4b5563}}
main{{max-width:1240px;margin:auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:24px}}h2{{font-size:18px;margin:0 0 10px;display:flex;gap:10px;align-items:center}}h2 b{{background:#1c222b;color:#fff;width:30px;height:30px;border-radius:8px;display:grid;place-items:center}}
.ph{{border-radius:18px;overflow:hidden;box-shadow:0 8px 24px #0003;background:#fff}}svg{{display:block;width:100%;height:auto}}section p{{margin:12px 0 0;font-size:15px;line-height:1.5;display:grid;grid-template-columns:42px 1fr;word-break:keep-all}}section p i{{font-style:normal;font-weight:700}}
.fly{{animation:fly 2.4s steps(6) infinite alternate}}@keyframes fly{{to{{transform:translateY(-9px) rotate(-.7deg)}}}}.crack{{animation:cr 1.2s steps(2) infinite}}@keyframes cr{{50%{{opacity:.15}}}}.drift{{animation:dr 5s ease-in-out infinite alternate}}.drift2{{animation:dr 6s ease-in-out infinite alternate-reverse}}@keyframes dr{{to{{transform:translateX(18px)}}}}
.pen{{stroke-dasharray:1.02;stroke-dashoffset:1.02;animation:pen .5s ease-out forwards}}@keyframes pen{{to{{stroke-dashoffset:0}}}}
.flow{{stroke-dasharray:12 6;animation:fl .9s linear infinite}}@keyframes fl{{to{{stroke-dashoffset:-18}}}}.hot{{animation:hot 1s ease-in-out infinite alternate}}@keyframes hot{{from{{opacity:.45}}}}
.shake{{animation:sh .25s linear infinite alternate}}@keyframes sh{{from{{transform:translateX(-1.5px)}}to{{transform:translateX(1.5px)}}}}.bob{{animation:bo 1.4s ease-in-out infinite alternate}}@keyframes bo{{to{{transform:translateY(-6px)}}}}.push{{animation:pu .5s ease-in-out infinite alternate}}@keyframes pu{{to{{transform:translateX(6px)}}}}
@media(prefers-reduced-motion:reduce){{*{{animation:none!important}}.pen{{stroke-dashoffset:0}}}}</style>
<header><h1>그림체 시안</h1><p>같은 장면을 네 가지로 그렸습니다. 마음에 드는 글자를 골라 주세요.</p></header><main>{body}</main></html>''',encoding='utf8')
print(OUT,OUT.stat().st_size)
