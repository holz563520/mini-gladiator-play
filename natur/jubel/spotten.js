// WAS DIE DATEI TUT: JB4 (JUBEL_FAHRPLAN.md): zwölf Arten, den Besiegten am Boden zu verspotten und ihm zu drohen, dazu die Rufe als Sprechblase. Nur Bild, seit JB7 eingeschaltet, aus mit ?jb4=0.
// lach (Bauch halten) · affen (nachäffen, wie er umfiel) · sand (Sand auf ihn scharren) · gaehn · ohr (Hand ans Ohr) · wink (hinunterbeugen, winken) · fuss (Fuß auf die Brust) · nase (Faust unter die Nase) · klinge (Waffe neben den Kopf in den Sand, ohne Waffe die Faust) · hand (aufhelfen und wegziehen) · staub (Hände abklopfen, abwinken) · schlaf (Schlaflied)
// Aufbau siehe kern.js daneben. Alles im Figurenmaß, Blick nach rechts, Boden 0, Schulterhöhe −49, der Arm reicht 26 Punkte weit. Rufe: at3/sprache/jubel-en.json, höchstens vier Wörter.
(()=>{
const M=window.MG,N=M&&M.natur,J=N&&N.jubel;if(!J)return;const{sanft,rollen,schulter}=J,K=N.kern,PI=Math.PI,kl=(x,a,b)=>x<a?a:x>b?b:x,auf=(v,a,d)=>sanft((v-a)/d),zwischen=(v,a,b,d=.2)=>auf(v,a,d)*(1-auf(v,b-d,d)),welle=(v,f)=>Math.sin(2*PI*f*v);
// Eine Station: zeigende Hand h, andere Hand q, der Rest wie im Kern. Fehlendes = ruhiger Stand
const st=o=>Object.assign({t:1.5,l:1,n:0,x:0,k:[0,0,0],s:0,r:[9,0,0],f:[-9,0,.03],m:[14,-36],o:[-12,-35]},o);
const reihe=L=>L.map(([s,o])=>[s*1000,st(o)]),bahn=(R,v)=>{const p=K.kurve(R,v*1000),o={};for(const k in p)o[k]=Array.isArray(p[k])?p[k].slice():p[k];return o};
// Anfänger übertreibt, der Veteran spart
const wild=z=>1.2-.045*kl(z.koennen&&z.koennen.eigen||5,1,10);
// In den Stationen ist m die Hand, die spottet, o die andere. Hier kommen beide an den richtigen Arm, dazu Waffe und Schild.
// w = Winkel der Waffe, falls sie in der spottenden Hand liegt (mit Schild) · beide = die andere Hand spottet mit, wenn sie leer ist
function fertig(z,P,{w=-1.25,beide=false,vorn=true}={}){const j=z.J,zeig=P.m,l=P.l,t=P.t;let rest=P.o;delete P.o;delete P.m;
 if(j.waffe&&j.frei){const q=schulter(z);rest=[q.h[0]+l*.75,q.h[1]+t*.85];P.w=q.w+(j.bogen?0:Math.max(0,l)*.012)}
 else if(j.schild)rest=[7+l*.45,-41+t*.7];
 else if(!beide&&!j.waffe)rest=P.ruht||[-13+l*.5,-35+t*.6];
 delete P.ruht;if(j.waffe&&!j.frei)P.w=w;const s=P.s;rollen(z,zeig,rest,P,vorn);if(vorn&&s!==P.s&&!P.vorn)P.s=s;
 if(beide&&j.hand==='nah'&&!j.schild&&!j.waffe)P.vorn=true;return P}
// Wo liegt er? Kopf, Brust und Hand des Liegenden im Figurenmaß des Siegers, einmal je Auftritt gemessen, damit nichts zittert
const ORT=new WeakMap();
function ort(z){const S=J.von(z.a);let q=S&&ORT.get(S);if(q)return q;q={head:[27,-8],chest:[42,-9]};if(S&&S.g){const X=z.a.x+S.v0[0]+S.dx,Y=z.a.y+S.v0[1]+S.dy;for(const k in q){const p=K.stelle(S.g,k);if(p&&isFinite(p.x))q[k]=[(p.x-X)/S.gross*S.blick,(p.y-Y)/S.gross]}ORT.set(S,q)}return q}
const art=(id,q)=>J.melde(id,Object.assign({boden:true},q));

// ══════ Bauch halten vor Lachen ══════ krümmt sich, wirft sich zurück, schlägt sich aufs Knie
const LA=reihe([[0,{}],[.35,{l:-3,n:-.04,k:[-.2,0,0],m:[13,-41],o:[9,-37]}],[.8,{t:5,l:8,n:.08,k:[.3,1,1],m:[14,-34],o:[9,-32]}],[1.7,{t:6,l:9,n:.09,k:[.32,1,1],m:[14,-33],o:[9,-31]}],[2.1,{t:3,l:-7,n:-.11,x:3,k:[-.42,0,0],m:[7,-37],o:[4,-34]}],[2.75,{t:3,l:-7,n:-.1,x:3,k:[-.42,0,0],m:[7,-37],o:[4,-34]}],[3.1,{t:7,l:12,n:.1,k:[.34,1,1],m:[19,-27],o:[9,-31]}],[3.9,{t:7,l:12,n:.1,k:[.32,1,1],m:[19,-27],o:[9,-31]}],[4.4,{t:2,l:2,k:[.05,0,0],m:[12,-37],o:[5,-36]}]]);
art('lach',{titel:'Bauch halten vor Lachen',dauer:4.5,ruf:[2.0,3.9],miene:v=>v<.3?'happy':'laugh',haltung(z){const v=z.v,P=bahn(LA,v),a=zwischen(v,.4,4.2,.3)*wild(z),h=Math.abs(welle(v,2.45)),kn=zwischen(v,3.1,3.95,.15)*Math.max(0,welle(v-3.1,2.4));P.t+=2.2*a*h;P.l+=1.4*a*(h-.5);P.k[0]+=.08*a*(h-.5);P.k[2]+=1.4*a*h;P.m[1]+=a*h*1.6-kn*9;P.o[1]+=a*h*1.6;P.r[1]=0;return fertig(z,P,{beide:true,w:z.J.lang?-1.4:-1.05})}});

// ══════ Nachäffen, wie er umfiel ══════ fasst sich getroffen an die Brust, rudert, kippt fast nach hinten, fängt sich, grinst und zeigt auf ihn
const AF=reihe([[0,{}],[.3,{t:3,l:6,n:.05,k:[.1,0,0],m:[12,-46],o:[8,-41]}],[.75,{t:2,l:-2,n:-.03,k:[-.3,0,-.5],m:[9,-46],o:[6,-41]}],[1.15,{t:1,l:-8,n:-.13,x:4,k:[-.45,-1,0],r:[13,-7,-.4],m:[8,-72],o:[-24,-61]}],[1.55,{t:3,l:7,n:.09,x:-3,k:[.3,1,1],r:[13,0,0],f:[-12,-7,.6],m:[27,-50],o:[-15,-66]}],[2.0,{t:2,l:-9,n:-.17,x:5,k:[-.55,-1,0],r:[16,-11,-.5],m:[15,-70],o:[-26,-57]}],[2.45,{t:2,l:-9,n:-.19,x:5,k:[-.6,-1,0],r:[17,-13,-.5],m:[13,-72],o:[-26,-60]}],[2.8,{t:6,l:3,n:.02,k:[.1,0,1],r:[13,0,0],m:[20,-41],o:[-16,-39]}],[3.15,{t:2,l:5,n:.03,k:[.2,0,0],m:[29,-40],o:[5,-37]}],[4.05,{t:2,l:5,n:.03,k:[.2,0,0],m:[29,-40],o:[5,-37]}],[4.5,{t:1.5,l:0,m:[14,-36],o:[-12,-35]}]]);
art('affen',{titel:'Nachäffen, wie er umfiel',beine:true,dauer:4.6,ruf:[.95,2.85],staub:[[2.78,.8]],finger:v=>v>3&&v<4.15?'zeig':null,miene:v=>v<.25?'happy':v<1?'pain':v<2.7?'shout':'laugh',haltung(z){const v=z.v,P=bahn(AF,v),r=zwischen(v,1,2.75,.2)*wild(z),l=zwischen(v,3.1,4.3,.2);P.m[0]+=3*r*welle(v,2.6);P.m[1]+=4*r*Math.cos(2*PI*2.6*v);P.o[0]+=3*r*welle(v+.2,2.6);P.o[1]+=4*r*Math.cos(2*PI*2.6*(v+.2));P.k[0]+=.08*r*welle(v,3.1);P.t+=1.5*l*Math.abs(welle(v,2.4));P.k[2]+=l*Math.abs(welle(v,2.4));return fertig(z,P,{beide:true,w:v>3&&v<4.2?.12:-1.3})}});

// ══════ Sand auf ihn scharren ══════ dreht ihm den Rücken zu und scharrt wie ein Kater, schaut über die Schulter nach
const S0=.45,ST=.46,SN=5,SE=S0+SN*ST;
art('sand',{titel:'Sand auf ihn scharren',beine:true,kopf:true,ab:24,dauer:4.6,ruf:[2.6,4.4],blick:v=>v>.18&&v<SE+.3?-1:1,miene:v=>v<SE?'focused':'laugh',haltung(z){const v=z.v,b=(v-S0)/ST,i=kl(Math.floor(b),0,SN-1),u=kl(b-i,0,1),an=zwischen(v,S0-.2,SE+.12,.2),hieb=u<.4?sanft(u/.4):u<.62?1-2.2*sanft((u-.4)/.22):-1.2+1.2*sanft((u-.62)/.38),am=b>=0&&b<SN?1:0;
 // f scharrt: Fuß vor bis unter den Bauch, dann mit Schwung nach hinten
 const P=st({t:2.5+3*an,l:1+7*an-2.5*am*hieb,n:.07*an-.03*am*hieb,x:3*an,k:[.05*an,0,0],r:[9+1*an,0,0],f:[-10+am*(hieb>0?10*hieb:13*hieb),am*(hieb>0?-4.5*Math.sin(PI*Math.min(1,u/.4)):9*hieb),am*(hieb<0?-.8*hieb:.25*hieb)],m:[15,-37],o:[-14,-39]});
 const n=auf(v,SE+.35,.3)*(1-auf(v,4.25,.3));P.l+=5*n;P.k[0]+=.24*n;P.k[2]+=n;P.t+=1.4*n*Math.abs(welle(v,2.3));P.m[1]-=2*n;return fertig(z,P,{w:-1.25})}});
// Sandwurf: rein aus der Uhr gerechnet, nichts wird gemerkt
function wurf(c,a,S){const v=J.seit(S);if(v<S0||v>4.6)return;const e=K.von(a),X=a.x+(e&&e.vx||0),Y=a.y+(e&&e.vy||0),q=S.gross,ziel=ort({a}),weit=ziel.head[0]+4;for(let i=0;i<SN;i++){const ab=S0+i*ST+ST*.5,t=v-ab;if(t<0)continue;for(let k=0;k<26;k++){const r=zufall(i*31+k),r2=zufall(i*57+k*3+7),r3=zufall(i*13+k*11+3),T=.34+.2*r,u=Math.min(1,t/T),x0=9,x1=weit*(.62+.95*r2),hoch=(14+20*r3)*4*u*(1-u),end=ziel.head[1]+4-8*r3*(r2>.2?1:0),g=1.7+2.1*r3,al=kl((4.6-v)/.5,0,1);c.globalAlpha=.95*al;c.fillStyle=r3>.5?'#e2c894':'#b99762';c.fillRect(X+S.blick*q*(x0+(x1-x0)*u)-g/2,Y+q*(-2*(1-u)+end*u-hoch)-g/2,g,g)}}c.globalAlpha=1}
const zufall=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)};

// ══════ Gähnen ══════ Hand vor den Mund, dann recken, dann kratzt er sich müde
const GA=reihe([[0,{}],[.5,{t:2,l:-2,n:-.02,k:[-.15,0,0],m:[12,-50],o:[-14,-40]}],[1.0,{t:1,l:-5,n:-.07,k:[-.4,0,-.5],m:[7,-59],o:[-15,-42]}],[1.95,{t:1,l:-5,n:-.08,k:[-.45,0,-.5],m:[7,-59],o:[-15,-42]}],[2.45,{t:-1,l:-6,n:-.1,k:[-.35,0,-1],r:[10,0,0],m:[8,-75],o:[-20,-70]}],[3.0,{t:-1,l:-7,n:-.11,k:[-.38,0,-1],r:[10,0,0],m:[7,-75],o:[-21,-70]}],[3.5,{t:4,l:4,n:.03,k:[.3,1,2],m:[15,-32],o:[-10,-31]}],[4.3,{t:3.5,l:4,n:.03,k:[.32,1,2],m:[14,-33],o:[-10,-32]}]]);
art('gaehn',{titel:'Gähnen',dauer:4.4,ruf:[2.5,4.3],finger:v=>v>.7&&v<2.1?'offen':null,miene:v=>v<.55?'tired':v<3.2?'laugh':'tired',haltung(z){const v=z.v,P=bahn(GA,v),p=zwischen(v,1,1.95,.12);P.m[0]+=2.6*p*Math.abs(welle(v,2.2));if(v>2.4&&v<3.2)P.k[0]+=.03*welle(v,5);return fertig(z,P,{beide:true,w:z.J.lang?-1.5:-1.9})}});

// ══════ Hand ans Ohr ══════ beugt sich vor und lauscht, schüttelt den Kopf, lauscht noch näher
const OH=reihe([[0,{}],[.45,{t:3,l:8,n:.05,k:[.12,1,0],m:[13,-65]}],[1.6,{t:3.5,l:9,n:.06,k:[.15,1,0],m:[14,-65]}],[2.0,{t:1.5,l:1,n:0,k:[0,0,0],m:[13,-47]}],[2.35,{t:1.5,l:1,n:0,k:[0,0,0],m:[13,-47]}],[2.75,{t:8,l:14,n:.14,x:-3,k:[.3,2,2],r:[13,0,0],m:[21,-59]}],[4.0,{t:8.5,l:14,n:.15,x:-3,k:[.32,2,2],r:[13,0,0],m:[21,-59]}],[4.5,{}]]);
art('ohr',{titel:'Hand ans Ohr',dauer:4.6,ruf:[.5,2.4],finger:v=>v>.3&&v<1.8||v>2.55&&v<4.2?'offen':null,miene:v=>v<1.8?'focused':v<2.5?'laugh':v<4?'happy':'laugh',haltung(z){const v=z.v,P=bahn(OH,v),nein=zwischen(v,1.75,2.55,.15);P.k[1]+=2.2*nein*welle(v,3)*wild(z);P.k[0]+=.07*nein*welle(v,3)+.03*zwischen(v,2.8,4)*welle(v,1.4);return fertig(z,P,{w:-2.1})}});

// ══════ Hinunterbeugen und winken ══════
const WI=reihe([[0,{}],[.55,{t:9,l:14,n:.17,x:-4,k:[.3,2,2],r:[12,0,0],f:[-11,0,.1],m:[33,-37],ruht:[2,-26]}],[2.6,{t:9.5,l:14,n:.18,x:-4,k:[.32,2,2],r:[12,0,0],f:[-11,0,.1],m:[33,-37],ruht:[2,-26]}],[3.0,{t:4,l:5,n:.04,k:[.15,1,1],m:[23,-52],ruht:[0,-30]}],[3.9,{t:2,l:-2,n:-.03,k:[-.05,0,0],m:[20,-62],ruht:[-12,-35]}],[4.4,{ruht:[-12,-35]}]]);
for(const q of WI)if(!q[1].ruht)q[1].ruht=[-13,-35];
art('wink',{titel:'Hinunterbeugen und winken',kopf:true,ab:33,dauer:4.5,ruf:[.7,2.7],finger:v=>v>.35&&v<4.1?'offen':null,miene:v=>v<2.6?'happy':'laugh',haltung(z){const v=z.v,P=bahn(WI,v),w=zwischen(v,.55,4,.2)*wild(z)*welle(v,2.6);P.m[0]+=4.6*w;P.m[1]-=1.6*Math.abs(w);P.k[0]+=.04*w;return fertig(z,P,{w:-1.35+.25*w})}});

// ══════ Fuß auf die Brust ══════ tritt auf ihn, drückt zweimal nach, reckt die Hand, nimmt den Fuß wieder herunter
const F0=.55,F1=3.75;
art('fuss',{titel:'Fuß auf die Brust',beine:true,kopf:true,ab:9,dauer:4.6,ruf:[.8,2.3],miene:v=>v<F0?'focused':v<1.7?'angry':v<F1?'laugh':'happy',haltung(z){const v=z.v,q=ort(z).chest,zx=kl(q[0]-1,16,37),zy=kl(q[1]-8.5,-19,-9),an=auf(v,.12,F0-.12)*(1-auf(v,F1,.45)),steht=zwischen(v,F0,F1,.12),dr=steht*Math.max(zwischen(v,.95,1.35,.2),zwischen(v,1.5,1.9,.2)),bogen=(an>0&&an<1?Math.sin(PI*an)*7:0),stolz=zwischen(v,2.15,F1,.35);
 const P=st({t:3+2.5*an+1.8*dr,l:1+7*an+3*dr-7*stolz,n:.01*an-.03*stolz,x:9*an+1.5*dr,k:[.2*an-.33*stolz,0,dr],r:[9+(zx-9)*an,(zy+1.2*dr)*an-bogen,-.12*an],f:[-9+2*an,0,.03+.14*an],m:[14,-36],ruht:[-14,-36]});
 // eine Hand stützt sich aufs Knie, dann geht sie zur Siegerpose hoch
 const kn=[22+P.l*.2,-34+dr*1.8],hoch=[15+P.l*.5,-73+1.8*welle(v,1.6)];P.m=[14,-36].map((x,i)=>{const a=x+(kn[i]-x)*an;return a+(hoch[i]-a)*stolz});return fertig(z,P,{w:-1.25-.2*stolz})}});

// ══════ Faust unter die Nase ══════ geht in die Hocke, schüttelt sie, lässt ihn dran riechen, zwei angedeutete Hiebe
const NB=reihe([[0,{}],[.55,{t:13,l:14,n:.14,x:-5,k:[.3,2,2],r:[14,0,0],f:[-15,0,.75],m:[22,-34]}],[3.7,{t:13,l:14,n:.15,x:-5,k:[.32,2,2],r:[14,0,0],f:[-15,0,.75],m:[22,-34]}],[4.4,{}]]);
art('nase',{titel:'Faust unter die Nase',beine:true,kopf:true,ab:30,dauer:4.5,ruf:[.8,2.7],miene:v=>v<2.7?'angry':v<3.6?'shout':'laugh',haltung(z){const v=z.v,P=bahn(NB,v),q=ort(z).head,an=auf(v,.35,.35)*(1-auf(v,3.65,.4)),zi=zwischen(v,.75,2.4,.2)*welle(v,3.6),stich=zwischen(v,2.55,3.55,.1)*Math.max(0,welle(v-2.55,2)),T=z.J.waffe&&!z.J.frei?z.J.T:0;let w=-1.25;
 let hx=q[0]-8.5,hy=q[1]-6;if(T){/* mit Schild hält ihm die Spitze die Nase hoch */w=T>50?.42:.62;hx=q[0]-8-Math.cos(w)*T;hy=q[1]-6-Math.sin(w)*T;w=-1.25+(w+1.25)*an}
 P.m=[P.m[0]+(hx-P.m[0])*an+zi*1.1-stich*7,P.m[1]+(hy-P.m[1])*an+zi*1.6-stich*5];P.l-=2.5*stich;P.k[0]+=.03*zi;return fertig(z,P,{w})}});

// ══════ Waffe dicht neben den Kopf in den Sand ══════ hoch ausholen, zustoßen, daran rütteln, unschuldig schauen. Ohne Waffe schlägt die Faust ein
const KA=.75,KB=.92,KC=3.5;
art('klinge',{titel:'Waffe neben den Kopf in den Sand',beine:true,kopf:true,ab:30,dauer:4.5,ruf:[1.4,3.4],staub:[[KB,1.2]],miene:v=>v<KB+.25?'shout':v<2?'happy':'laugh',haltung(z){const v=z.v,j=z.J,q=ort(z).head,mitW=j.waffe&&!j.bogen,T=mitW?j.T:0,hol=auf(v,.1,.5)*(1-auf(v,KA,KB-KA)),ein=v<KA?0:kl((v-KA)/(KB-KA),0,1)**2,raus=auf(v,KC,.45),im=ein*(1-raus),fed=v>KB?Math.exp(-6*(v-KB))*Math.sin((v-KB)*34):0,un=zwischen(v,1.5,KC,.4);
 const sx=q[0]-13,w1=1.36,tief=mitW?Math.max(0,34-T)*.25+4:15.5;
 const P=st({t:1.5+tief*im-2.2*hol,l:1-5*hol+(mitW?8:14)*im-(mitW?6*un:0),n:-.05*hol+(mitW?.05:.16)*im-(mitW?.05*un:0),x:0,k:[-.15*hol+.22*im-(.4*un)+.03*welle(v,1.5)*un,im,im],r:[9+5*im,0,0],f:[-9-(mitW?2:6)*im,0,.03+(mitW?.1:.6)*im],m:[14,-36]});
 const oben=[10,-74],unten=mitW?[kl(sx-Math.cos(w1)*T,10,33),Math.max(-72,3.5-Math.sin(w1)*T)]:[sx+2,-3],m=[14,-36].map((x,i)=>{let a=x+(oben[i]-x)*hol;return a+(unten[i]-a)*im});m[0]+=fed*(mitW?1.4:.5);
 if(!mitW){P.m=m;P.t+=fed*.8;return fertig(z,P,{w:-1.25})}
 // Hier stößt immer die Waffenhand, die andere stützt sich in die Hüfte
 const w=-1.2-.3*hol+(w1+1.2+.3*hol)*Math.min(1,im*1.15)+fed*.05,rest=j.schild?[6+P.l*.3,-41]:[-14+P.l*.5,-34];delete P.m;delete P.o;P.w=Math.min(w,w1+.06);if(j.links){P.o=m;P.m=[14,-35];P.vorn=true}else{P.m=m;P.o=rest}return P}});

// ══════ Aufhelfen wollen und die Hand wegziehen ══════ reicht sie ihm freundlich, zieht sie weg, streicht sich durchs Haar
const HB=reihe([[0,{}],[.6,{t:7,l:13,n:.12,x:-2,k:[.25,1,1],r:[13,0,0],m:[34,-29],ruht:[4,-28]}],[1.75,{t:7.5,l:14,n:.13,x:-2,k:[.27,1,1],r:[13,0,0],m:[35,-28],ruht:[4,-28]}],[1.98,{t:1,l:-5,n:-.07,k:[-.15,0,0],r:[13,0,0],m:[11,-52],ruht:[-8,-34]}],[2.35,{t:1,l:-5,n:-.07,k:[-.24,0,0],m:[13,-74],ruht:[-12,-35]}],[3.1,{t:1.5,l:-6,n:-.07,k:[-.28,0,0],m:[-3,-73],ruht:[-12,-35]}],[3.7,{t:2,l:2,n:.02,k:[.1,0,0],m:[15,-39],ruht:[-12,-35]}],[4.4,{}]]);
for(const q of HB)if(!q[1].ruht)q[1].ruht=[-13,-35];
art('hand',{titel:'Aufhelfen und Hand wegziehen',kopf:true,ab:33,dauer:4.5,ruf:[2.0,3.8],finger:v=>v>.3&&v<3.3?'offen':null,miene:v=>v<1.8?'happy':'laugh',haltung(z){const v=z.v,P=bahn(HB,v),lo=zwischen(v,.75,1.75,.2);P.m[1]-=2.2*lo*Math.abs(welle(v,1.7));P.k[2]+=lo*Math.abs(welle(v,1.7));const la=zwischen(v,3.3,4.4,.2);P.t+=1.6*la*Math.abs(welle(v,2.4));return fertig(z,P,{w:z.J.lang?-1.4:-1.3-.5*zwischen(v,2.1,3.4)})}});

// ══════ Hände abklopfen und abwinken ══════ dreht sich halb weg, klopft den Staub ab, wirft die Hand nach ihm
const SB=reihe([[0,{}],[.45,{t:2,l:3,k:[.15,0,0],m:[21,-46],o:[17,-42]}],[1.75,{t:2,l:3,k:[.12,0,0],m:[21,-46],o:[17,-42]}],[2.1,{t:1,l:-4,n:-.05,k:[-.1,0,0],m:[6,-62],o:[-12,-36]}],[2.4,{t:4,l:9,n:.07,k:[.2,1,1],m:[32,-41],o:[-13,-37]}],[2.75,{t:1.5,l:-3,n:-.04,k:[-.05,0,0],m:[7,-61],o:[-12,-36]}],[3.05,{t:4,l:9,n:.07,k:[.2,1,1],m:[32,-41],o:[-13,-37]}],[3.5,{t:1.5,l:-3,n:-.03,k:[-.25,0,-1],m:[14,-38],o:[-12,-36]}],[4.2,{}]]);
art('staub',{titel:'Hände abklopfen, abwinken',dauer:4.3,ruf:[2.05,3.95],finger:v=>v>2&&v<3.3?'offen':null,blick:v=>v>3.45&&v<4.25?-1:1,miene:v=>v<1.8?'focused':v<3.2?'angry':'happy',haltung(z){const v=z.v,P=bahn(SB,v),k=zwischen(v,.45,1.8,.15)*welle(v,2.7);P.m[1]+=5.5*k;P.o[1]-=5.5*k;P.m[0]+=Math.abs(k)*1.5;P.k[2]+=.6*Math.abs(k);return fertig(z,P,{beide:true,w:v>1.95&&v<3.2?-1.1:-1.3})}});

// ══════ Schlaflied ══════ Finger auf die Lippen, dann beide Hände an die Wange, er wiegt sich
const SL=reihe([[0,{}],[.4,{t:3,l:6,n:.05,k:[.15,1,0],m:[19,-57]}],[1.25,{t:3.5,l:7,n:.06,k:[.17,1,0],m:[20,-57]}],[1.75,{t:3,l:0,n:0,k:[.35,0,1],m:[13,-57],o:[9,-55]}],[3.9,{t:3,l:0,n:0,k:[.37,0,1],m:[13,-57],o:[9,-55]}],[4.6,{}]]);
art('schlaf',{titel:'Schlaflied',dauer:4.7,ruf:[1.7,3.9],finger:v=>v>.2&&v<1.4?'zeig':null,miene:v=>v<1.5?'focused':v<4?'happy':'laugh',haltung(z){const v=z.v,P=bahn(SL,v),w=zwischen(v,1.6,4.1,.4)*Math.sin(2*PI*.85*(v-1.6));P.x+=4.5*w;P.l-=3.4*w;P.n+=.025*w;P.k[0]+=.1*w;P.m[0]+=-2*w;P.o[0]+=-2*w;P.t+=1.4*Math.abs(w);P.r[1]=-2.4*Math.max(0,-w);P.f[1]=-2.4*Math.max(0,w);P.f[2]=.03+.2*Math.max(0,w);return fertig(z,P,{beide:true,w:-1.75})}});

// ══════ Rufe ══════ Sprechblase über dem Kopf, in Bildpunkten gemalt, damit sie auf dem Handy lesbar bleibt und nie aus dem Bild ragt
let TX={};fetch('sprache/jubel-en.json?v='+(typeof BUILD!=='undefined'?BUILD:'')).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(j=>{TX=j}).catch(e=>console.warn('JB4 Rufe',e));
try{const f=new FontFace('AT3 Text','url(fonts/at3-text-vt323.woff)');f.load().then(()=>document.fonts.add(f)).catch(()=>{})}catch(e){}
const nr=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return(h^h>>>15)>>>0};
// eigener Darstellungszufall aus Kennungen, kein Kampfzufall
const satz=(a,S)=>{const L=TX[S.q.id];return Array.isArray(L)&&L.length?L[nr(M.s.battle.id+'|'+a.id+'|ruf|'+S.q.id+'|'+J.stand0().key)%L.length]:null};
function blase(c,a,S){const v=J.seit(S),r=S.q.ruf;if(!r||v<r[0]||v>r[1])return;const text=satz(a,S);if(!text)return;const e=K.von(a),p=K.stelle(a,'head'),m=c.getTransform(),q=S.gross,X=p&&isFinite(p.x)?p.x:a.x+(e&&e.vx||0),Y=(p&&isFinite(p.y)?p.y:a.y-66*q)-17*q,W=c.canvas.width,H=c.canvas.height,s=Math.hypot(m.a,m.b),auf=kl((v-r[0])/.12,0,1),zu=kl((r[1]-v)/.15,0,1);
 let sx=m.a*X+m.c*Y+m.e,sy=m.b*X+m.d*Y+m.f;const g=Math.round(kl(13*s,W*.04,W*.066)),u=Math.max(1,Math.round(g/11));c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=Math.min(auf,zu);c.font=g+'px "AT3 Text",ui-monospace,monospace';c.textAlign='center';c.textBaseline='middle';
 const b=Math.ceil(c.measureText(text).width/2)*2+g,h=Math.round(g*1.45),x=Math.round(kl(sx-b/2+S.blick*b*.12,4,W-b-4)),y=Math.round(Math.max(H*.1,sy-h-u*4-(1-auf)*-u*3)),zx=Math.round(kl(sx,x+u*5,x+b-u*5));
 const R=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};R(x+u,y-u,b-2*u,h+2*u,'#22150c');R(x-u,y+u,b+2*u,h-2*u,'#22150c');R(x,y,b,h,'#22150c');for(let i=0;i<4;i++)R(zx-u*(4-i),y+h+i*u,u*(8-2*i),u,'#22150c');R(x+u,y,b-2*u,h,'#f6ecd0');R(x,y+u,b,h-2*u,'#f6ecd0');for(let i=0;i<3;i++)R(zx-u*(3-i),y+h+(i-1)*u+(i?0:0),u*(6-2*i),u,'#f6ecd0');c.fillStyle='#24140a';c.fillText(text,x+b/2,y+h/2+u*.4);c.restore();J.spott.zuletzt=[text,x-u,W-x-b-u,y-u]/* für tests/jb4.cjs */}
{const o0=M.battleOverlay;M.battleOverlay=function(c){const r=o0&&o0.apply(this,arguments);try{const Z=J.stand0();if(Z&&Z.b===M.s.battle&&Z.key)for(const[a,S]of Z.S){if(S.q.id==='sand'){c.save();wurf(c,a,S);c.restore()}blase(c,a,S)}}catch(e){if(!J.blasenfehler){J.blasenfehler=e;console.error('JB4 Ruf',e)}}return r}}
J.spott={ort,satz,texte:()=>TX};
})();
