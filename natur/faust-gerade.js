// WAS DIE DATEI TUT: FS5 (NATUERLICH_FAHRPLAN.md): federnde Deckung mit den Fäusten und der Kopfschlag (gerade Faust), das Muster für alle Faustschläge. Links und rechts, drei Ausführungen, Stufe 1 bis 10. Nur Bild, nur im Kampffenster von AT3, seit FS10 für Faustkämpfer eingeschaltet, aus mit ?fs5=0.
// Deckung: Knie federn, das Gewicht wandert von Fuß zu Fuß, die Fäuste kreisen gegeneinander. Dem Anfänger sinken die Hände und er reißt sie wieder hoch, der Veteran steht tief und ruhig und pendelt mit dem Kopf. Ein Treffer drückt ihn kurz zurück, er federt wieder vor (nur das Nötigste, richtig antwortet er mit FS8).
// Kopfschlag: Die Faust kommt gerade vom Kinn, nicht im Bogen. Erst drückt der hintere Fuß, dann geht die Hüfte vor, dann die Schulter, zuletzt streckt sich der Arm, die andere Faust bleibt am Kinn. Sofort zurück in die Deckung.
// Links schlägt der hintere Arm: Seine Schulter ist weiter weg, darum dreht der Mann sie dafür nach vorn (DREH) und geht weiter hinein (HINEIN). Der Arm bleibt hinter dem eigenen Körper (Regel 3). Nach einer Faust kommt gern die andere (wahl).
// Für die anderen Faustschläge (FS6, FS7): M.natur.faust.deckung ist Anfang und Ende jedes Schlags. Schlägt er etwas anderes als die Gerade, macht die Deckung Platz.
// Liest nur. Kein Kampfzufall, kein Spielstand, keine Merker am Kämpfer.
(()=>{
const M=window.MG,N=M&&M.natur;if(!N||!N.kern||N.faust)return;const{mische,kurve,schlagzeit,zug}=N.kern,TAU=Math.PI*2;
const kl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)};
// Ohne koennen.js (?fs4=0) bewegt sich jeder wie Stufe 6
const OHNE={stufe:6,s:5/9,b:4/9,ausholen:.94,verrat:1,kraft:.84,fuss:.66,nach:1.02,zurueck:.96,offen:.38,trippeln:.1,getroffen:.95},regler=l=>N.koennen?N.koennen.regler(l):OHNE;

// ══════ Deckung ══════ m vordere Faust weiter vorn und tiefer, o hintere am Kinn. Die hintere ragt vor dem Kinn heraus, der Arm selbst bleibt hinter dem Körper (Regel 3)
const G={t:3,l:3,n:.005,x:0,r:[9,0,0],f:[-9,0,.06],m:[25,-53],o:[18,-61],k:[0,0,.4]},P=o=>Object.assign({},G,o);
// Tölpel: schmal und steif, Hände tief und weit weg, Kinn vorgestreckt. Legende: breit und tief, Fäuste am Kinn, Kinn auf der Brust
const TOELPEL=P({t:1,l:5.5,n:.03,r:[5.5,0,0],f:[-6,0,0],m:[26,-43],o:[17,-49],k:[.05,1.6,.6]}),LEGENDE=P({t:5.5,l:4,n:.02,r:[12,0,0],f:[-12,0,.16],m:[27,-55],o:[19,-63],k:[-.05,.2,1.6]}),DECK=[];
const deckung=l=>DECK[l]||(DECK[l]=(s=>s<.5?mische(TOELPEL,G,s*2):mische(G,LEGENDE,s*2-1))((l-1)/9));
const zufall=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
function stand(t,l,s=0){const r=regler(l),D=deckung(l),p=mische(D,{},0),w=t*TAU*zw(1.5,.95,r.s)+s,k=zw(1.35,.8,r.s),c=Math.sin(w)*k,q=Math.sin(w*2+.4),b=(q+.28*Math.cos(w*4+.8))*k;      // schnell hinunter, weich herauf
 p.t+=1.1+b*1.6;p.l+=c*1.9;p.n+=c*.017;p.x+=c*1.3;p.f=[D.f[0],0,D.f[2]+.16*Math.max(0,c)];p.r=[D.r[0],0,D.r[2]+.05*Math.max(0,-c)];
 // Die Fäuste hängen den Knien etwas nach und kreisen gegeneinander
 const h=Math.sin(w*2-.7)*k,e=w*.5;p.m=[D.m[0]+Math.cos(e)*1.7+c*.8,D.m[1]+Math.sin(e)*1.4+h*1.3];p.o=[D.o[0]-Math.cos(e)*1.6+c*.8,D.o[1]-Math.sin(e)*1.4+h*1.1];
 p.k=[D.k[0]-c*.025,D.k[1]+c*.6,D.k[2]+Math.sin(w*2-.3)*.45*k];
 // Müde Hände: sie sinken über drei Sekunden und werden mit einem Ruck hochgerissen
 const off=r.offen;if(off>.05){const u=(t/2.9+s)%1,z=(u<.86?sanft(u/.86):1-sanft((u-.86)/.14))*off;p.m[1]+=6*z;p.o[1]+=5*z;p.m[0]-=2*z;p.k[1]+=.8*z}
 // Der Könner pendelt ab und zu mit Kopf und Schulter aus der Linie
 if(r.s>.5){const u=t/2.3+s*.7,i=Math.floor(u),v=(u-i)/.42;if(v<1&&zufall(i+s)<.62){const g=Math.sin(Math.PI*v)**2*(r.s-.5)*2,ri=zufall(i+s+9)<.5?-1:1;p.t+=3.2*g;p.l+=2.6*g*ri;p.k=[p.k[0]+.05*g*ri,p.k[1]+1.2*g*ri,p.k[2]+.8*g];p.m[1]+=1.5*g;p.o[1]+=1.5*g}}
 // Trippeln: unnötige kleine Schritte, den Schritt selbst macht der Bewegungskern
 if(r.trippeln>0){const u=t*1.5+s,i=Math.floor(u);p.r=[p.r[0]+(zufall((i>>1)+s)*11-6)*r.trippeln,0,p.r[2]];p.f=[p.f[0]+(zufall((i+1>>1)+71+s)*11-4)*r.trippeln,0,p.f[2]]}
 return p}
// Ein Treffer drückt die Deckung ein, sie federt zurück und einmal leicht nach vorn
function federt(p,T,r){const s=T.seit;if(s>.62)return p;const g=Math.exp(-6.5*s)*Math.sin(Math.min(s*15,Math.PI*1.5+(s*15-Math.PI*1.5)*.5))*kl(.55+(T.schaden||0)/30,.55,1.15)*(T.geblockt?.45:1)*zw(.8,1.15,kl((r.getroffen-.55)/.9,0,1)),kopf=T.stelle==='head'||T.stelle==='neck'||T.geblockt;
 if(kopf){p.l-=9*g;p.n-=.09*g;p.x-=2*g;p.t+=1.5*Math.abs(g);p.k=[p.k[0]-(T.geblockt?.06:.42)*g,p.k[1]-3*g,p.k[2]];p.m[0]-=6*g;p.o[0]-=6*g}
 else{p.l+=5*g;p.n+=.05*g;p.x-=5*g;p.t+=5*Math.max(0,g);p.k=[p.k[0]+.12*g,p.k[1]+1.5*g,p.k[2]+2*g];p.m[1]+=7*g;p.o[1]+=7*g;p.m[0]-=5*g}return p}

// Steht der Gegner sehr nah, bleibt der vordere Fuß auf der eigenen Seite. Sonst stünden die Schienbeine ineinander, und die Beine hielten fest, wessen Faust vorn liegt
function fussfrei(p,ab){const max=Math.max(3,ab/2-10),d=p.r[0]-max;if(d>0){p.r=[max,p.r[1],p.r[2]];p.x-=d*.5}return p}
// FS6: Schlägt der Gegner gerade mit der hinteren Faust, nimmt dieser die vordere. Sonst kreuzten sich zwei hintere Arme, und jeder müsste zugleich vor dem Körper des anderen und hinter dem eigenen liegen
const kreuzt=z=>{const t=z.a.target,g=t!=null&&M.s.battle.actors.find(x=>x.id===(t.id||t));return!!g&&g.fsHand==='l'&&z.arm.r};
const faust=z=>z.w.id==='fist'&&z.a.target!=null&&!z.a.surrendered;
// Ein anderer Schlag, den es noch nicht neu gibt (im heutigen Bild): Platz machen, bis der Schwung vorbei ist. Wer ihn baut, meldet ihn aus seiner eigenen Datei an: N.faust.gebaut.add('slash') (FS6)
const GEBAUT=new Set(['thrust']);
const andererSchlag=z=>{const s=z.schlag;return!!s&&!GEBAUT.has(s.art)&&!(N.tief&&s.art==='spin')/* FS7: faust-tief.js */&&(!s.traf||s.rest>0)};
zug('faust-deckung',{rang:0,weich:.22,lauf:true,ellbogen:true,gilt:z=>faust(z)&&!andererSchlag(z)?1:false,
 haltung:z=>{const l=z.koennen?z.koennen.eigen:6,p=stand(z.t,l,z.wurf(1)*6);return fussfrei(z.treffer&&(z.treffer.geblockt||!N.getroffen)/* FS8: alles Ungeblockte in faust-treffer.js */?federt(p,z.treffer,regler(l)):p,z.abstand)}});
// ══════ Kopfschlag: Schlüsselbilder [ms, Haltung], Treffer bei hit ══════ m = schlagende Faust, o = die andere, für rechts gezeichnet
const GERADE=[
 // Die volle Gerade: Faust zur Schulter, Hüfte und Schulter hinterher
 {name:'Gerade aus der Schulter',hit:300,K:[[0,G],
  [105,P({t:5,l:0,n:-.01,x:-1,m:[12,-49],o:[19,-61],r:[10,0,0],f:[-10,0,.05],k:[.02,-.3,.4]})],
  [190,P({t:6.5,l:-4,n:-.04,x:-2.5,m:[-4,-44],o:[22,-61],r:[13,-2,-.15],f:[-12,0,.05],k:[.04,-.5,.6]})],
  [246,P({t:5.5,l:3,n:.01,x:3,m:[8,-51],o:[19,-60],r:[17,-.4,-.05],f:[-12,0,.4],k:[.01,-.5,.4]})],
  [300,P({t:3,l:10,n:.06,x:5,m:[43,-66],o:[14,-58],r:[17,0,0],f:[-12,0,.65],k:[-.05,-1,.6]})],
  [338,P({t:3,l:11,n:.07,x:6,m:[44,-66],o:[13,-58],r:[17,0,0],f:[-12,0,.68],k:[-.05,-1,.6]})],
  [430,P({t:4,l:7,n:.035,x:4,m:[25,-59],o:[16,-59],r:[16,0,0],f:[-11,0,.35],k:[-.02,-.3,.5]})],
  [600,P({t:4,l:4,n:.01,x:1.5,m:[22,-55],r:[12,0,0],f:[-10,0,.12]})],[800,G]]},
 // Kurz aus der Deckung, kaum ausgeholt, gleich wieder zurück
 {name:'kurze Gerade',hit:300,K:[[0,G],
  [140,P({t:4,l:2,n:0,x:-.5,m:[21,-55],o:[18,-61]})],
  [212,P({t:5,l:.5,n:-.01,x:-1,m:[13,-56],o:[20,-61],r:[11,-.8,-.08],f:[-10,0,.1],k:[.02,0,.5]})],
  [256,P({t:4.5,l:4,n:.02,x:3,m:[18,-58],o:[18,-61],r:[14,-.4,-.04],f:[-10,0,.3],k:[0,-.3,.5]})],
  [300,P({t:3.2,l:8,n:.04,x:5,m:[42,-66],o:[16,-60],r:[14,0,0],f:[-10,0,.45],k:[-.03,-.6,.6]})],
  [328,P({t:3.2,l:8.5,n:.045,x:5.5,m:[42.5,-66],o:[16,-60],r:[14,0,0],f:[-10,0,.45],k:[-.03,-.6,.6]})],
  [395,P({t:3.6,l:5.5,n:.025,x:3,m:[25,-59],o:[17,-61],r:[13,0,0],f:[-10,0,.25]})],
  [520,P({t:3.6,l:3.5,n:.01,x:1,m:[24,-54],r:[11,0,0]})],[660,G]]},
 // Tief in die Knie, dann mit langem Schritt schräg nach oben ins Gesicht
 {name:'Gerade aus der Tiefe',hit:300,K:[[0,G],
  [110,P({t:8,l:4,n:.02,x:-.5,m:[15,-49],o:[20,-60],r:[11,0,0],f:[-10,0,.1],k:[-.03,.6,1.4]})],
  [195,P({t:12.5,l:1.5,n:0,x:-1.5,m:[2,-45],o:[22,-60],r:[14,0,0],f:[-12,0,.22],k:[-.05,.8,2]})],
  [248,P({t:9.5,l:6,n:.02,x:4,m:[13,-51],o:[19,-59],r:[19,-1.6,-.1],f:[-13,0,.5],k:[-.05,.2,1.2]})],
  [300,P({t:3.5,l:12,n:.075,x:7.5,m:[45,-65],o:[14,-57],r:[20,0,0],f:[-13,0,.8],k:[-.06,-1,.6]})],
  [345,P({t:3.5,l:13,n:.085,x:8.5,m:[46,-65],o:[13,-57],r:[20,0,0],f:[-13,0,.82],k:[-.06,-1,.6]})],
  [455,P({t:6,l:8.5,n:.05,x:6,m:[25,-56],o:[15,-58],r:[19,0,0],f:[-12,0,.45],k:[-.03,0,.6]})],
  [660,P({t:5,l:5,n:.015,x:2.5,m:[22,-53],r:[14,0,0],f:[-11,0,.16]})],[880,G]]}];
const HINEIN={l:2,x:2,n:.01},DREH=[-4,13,4,-4];      // so viel weiter, wenn die hintere Faust schlägt · Schulterdrehung (s im Kern) beim Ausholen und im Treffer, erst links, dann rechts

// ══════ Dieselben Schlüsselbilder für jede Stufe ══════ Der Treffer bleibt nach Zeit und Hand gleich
const MERK=new WeakMap(),deckel=(x,ab,max)=>x<=ab?x:ab+(max-ab)*(1-Math.exp(-(x-ab)/(max-ab))),tausch=p=>Object.assign({},p,{m:p.o,o:p.m});
function setze(p,D,E,g){const o={},plus=(k,w)=>Array.isArray(D[k])?D[k].map((v,i)=>v+(p[k][i]-G[k][i])*w):D[k]+(p[k]-G[k])*w;for(const k of['t','l','n','x','k'])o[k]=plus(k,g.koerper);for(const k of['r','f'])o[k]=plus(k,g.fuesse??1);
 o.m=[zw(E.m[0],p.m[0],g.hand),zw(E.m[1],p.m[1],g.hand)];o.o=[E.o[0]+(p.o[0]-G.o[0])*.8,E.o[1]+(p.o[1]-G.o[1])*.8];return o}
// li: die hintere Faust schlägt. Der Kern tauscht die Hände danach, darum steht hier auch die Deckung getauscht
function forme(S,stufe,li=false){const k=stufe+(li?20:0);let m=MERK.get(S);if(!m)MERK.set(S,m={});if(m[k])return m[k];
 const r=regler(stufe),D=deckung(stufe),E=li?tausch(D):D,{K,hit}=S,letzt=K[K.length-1][0]-hit,off=r.offen,R=[[0,Object.assign({},E,{s:0})]];
 for(let i=1;i<K.length-1;i++){const[ms,p]=K[i],d=ms-hit,u=ms/hit;let o,T;
  if(d<0){// Ausholen: Der Tölpel reißt die Faust weit zurück und steht früh so da, der Veteran nimmt sie kaum vom Kinn
   const e=1-u**5;T=Math.min(hit*Math.pow(u,1/zw(1,r.verrat,.8)),hit-(hit-ms)*.55);o=setze(p,D,E,{koerper:1+(r.ausholen-1)*e,hand:1+(kl(r.ausholen,.5,1.3)-1)*e});o.o=[o.o[0]-9*off*u,o.o[1]+9*off*u]}
  else if(!d){T=hit;o=setze(p,D,E,{koerper:r.kraft,hand:1});o.f[2]=zw(D.f[2],p.f[2],Math.min(1,r.fuss));o.o=[o.o[0]-11*off,o.o[1]+10*off]}
  else{const v=sanft(d/190),b=Math.sin(Math.PI*kl(d/letzt,0,1)**.7);T=hit+d*zw(1,r.zurueck,v);o=setze(p,D,E,{koerper:zw(r.kraft,r.nach,v),hand:1-.4*r.s*v});o.f[2]=zw(D.f[2],p.f[2],Math.min(1,r.fuss));
   // Der Anfänger fällt der Faust hinterher, fängt sich mit einem Schritt, beide Hände hängen
   o.x=deckel(o.x+5*off*b,8,12);o.l=deckel(o.l+4*off*b,12,17);o.n=deckel(o.n+.05*off*b,.09,.15);o.t=deckel(o.t+2*off*b,8,11);o.r=[o.r[0]+6*off*b,o.r[1],o.r[2]];o.m=[o.m[0]-2*off*b,o.m[1]+12*off*b];o.o=[o.o[0]-9*off*b,o.o[1]+5*off*b];o.k=[o.k[0]+.06*off*b,o.k[1]+1.5*off*b,o.k[2]+off*b]}
  // Schultern: erst mit der Faust zurück, dann mit ihr nach vorn. Wer nur aus dem Arm schlägt, dreht sie weniger
  {const a=DREH[li?0:2]*kl(r.ausholen,.5,1.2),h=DREH[li?1:3]*zw(.8,1.05,r.s);o.s=d<0?(u<.62?a*sanft(u/.62):zw(a,h,sanft((u-.62)/.38))):h*(1-sanft((d-35)/230))}
  if(li){const h=d<0?sanft((u-.62)/.38):1-sanft((d-30)/190);o.l+=HINEIN.l*h;o.x+=HINEIN.x*h;o.n+=HINEIN.n*h;/* die vordere Faust deckt vor der Brust, die schlagende geht darüber hinweg */o.o=[o.o[0]+3*h,o.o[1]+9*h*(1-off*.6)]}
  if(T>R[R.length-1][0]+4)R.push([T,o])}
 R.push([hit+letzt*r.zurueck,R[0][1]]);return m[k]=R}

// ══════ Welche Ausführung, welche Faust? ══════ Fest je Schlag, eigener Darstellungszufall
const LETZTE=new WeakMap();
function wahl(z){const s=z.schlag,q=LETZTE.get(z.a);if(q&&q.nr===s.nr&&Math.abs(q.tT-s.tT)<.5)return q;const r=regler(z.koennen?z.koennen.stufe:6),stark=z.w.hand==='l'?'l':'r',x=z.wurf(s.nr*7+3),y=z.wurf(s.nr*7+5),schnell=q&&s.t0-q.tT<1.2&&s.t0>=q.tT,F=N.faust;
 // Der Könner sticht oft kurz und setzt nach, dem Anfänger bleibt meist der volle Schlag mit der starken Faust
 let i=x<zw(.62,.3,r.s)?0:x<zw(.8,.7,r.s)?1:2;if(schnell&&q.i===i&&y<.6)i=(i+1)%3;let hand=schnell?(y<zw(.5,.85,r.s)?(q.hand==='r'?'l':'r'):q.hand):y<zw(.75,.55,r.s)?stark:stark==='r'?'l':'r';
 if(hand==='l'&&kreuzt(z))hand='r';if(F.gesund)hand=F.gesund(z,hand);/* FS10 */if(F.nur!=null)i=F.nur;if(F.hand)hand=F.hand;const e={nr:s.nr,tT:s.tT,i,hand};LETZTE.set(z.a,e);return e}
zug('faust-gerade',{rang:20,weich:.12,lauf:true,ellbogen:true,
 gilt:z=>{const s=z.schlag;if(z.w.id!=='fist'||!s||s.art!=='thrust')return false;const q=wahl(z),S=GERADE[q.i],K=forme(S,z.koennen?z.koennen.stufe:6,q.hand==='l');return s.nach*1000>K[K.length-1][0]-S.hit?false:{key:s.nr,links:q.hand==='l'}},
 haltung:z=>{const s=z.schlag,q=wahl(z),S=GERADE[q.i],ms=schlagzeit(s,S.hit),p=kurve(forme(S,z.koennen?z.koennen.stufe:6,q.hand==='l'),ms);
  // Der Schwung reißt ihn nicht in den Gegner hinein: nah dran fängt er sich früher
  if(ms>S.hit){const nah=kl((66-z.abstand)/26,0,1),u=sanft((ms-S.hit)/110),g=(v,max)=>v>max?v-(v-max)*nah*u:v;p.l=g(p.l,7);p.x=g(p.x,2);p.n=g(p.n,.035)}return fussfrei(p,z.abstand)}});
N.faust={deckung,stand,regler,federt,GERADE,forme,setze,wahl,fussfrei,kreuzt,gebaut:GEBAUT,letzte:LETZTE/* FS6: letzte Faust je Mann, damit auch Haken und Gerade sich abwechseln */,nur:null,hand:null};
})();
