// WAS DIE DATEI TUT: KD4b (KAMPF3D_FAHRPLAN.md): was sich am 3D-Mann immer bewegt: Atem, Zittern, Stand, Blick, Blinzeln, Schlucken, Schweiß, Blässe, Schwung von Haar, Bart, Helmbusch und Rock. Vorlage sind haltung.js (FS34), gang.js (FS18) und kampfschritt.js (KS12) aus 2D, dazu arena.js (Atem, Blinzeln, Schweiß).
// Zwei Hälften. WILLEN (KD4LEBEN.willen, gerufen aus muskeln.js) rechnet mit der Physik: Gewicht von Bein zu Bein, Nachtrippeln, gebeugt stehen, Hände auf den Knien, Wunde halten, hängender Arm. Gleicher Startwert, gleicher Ablauf, darf im Kampf mitentscheiden.
// BILD (KD4LEBEN.bild) kommt danach und ändert nur, was man sieht: Brustkorb, Lider, Pupillen, Tropfen, Zittern, Haar. Die Physik weiß davon nichts, also darf es bei kleinen Figuren wegfallen (ID2) und bei Bewusstlosen allein weiterlaufen (ID3).
// zustand (alles darf fehlen und sich jederzeit ändern): {muede 0..1, angst 0..1, stolz 0..1, blut 0..100, wunde {ort 'bauch'|'brust'|'kopf'|'armR'|'armL'|'beinR'|'beinL', schwere 0..1}, atem 'flach' (Lungenstich), dick 0..1, waffe true, schau [x,y,z] (dorthin blickt er: Gegner, Kamerad), tot, nur (Name eines kleinen Dings, für die Prüfseite)}
// Alle Zahlen stehen in werte.js (leben). Keine Uhr, kein Zufall von außen, kein Browser.
(function(W){'use strict';
const cl=(v,a,b)=>v<a?a:v>b?b:v,zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=cl(u,0,1);return u*u*(3-2*u)},P2=Math.PI*2,SV=[-1,1];
const wuerfel=(n,s)=>{const x=Math.sin(n*127.1+s*311.7)*43758.5453;return x-Math.floor(x)};
const huegel=(t,auf,l,ab)=>sanft(t/auf)*(1-sanft((t-l+ab)/ab));// weich hinein, halten, weich hinaus
// Atemkurve aus FS18: ein in 38 % der Zeit, aus in 62 %. −1 leer, 1 voll
const zug=u=>u<.38?-Math.cos(Math.PI*u/.38):Math.cos(Math.PI*(u-.38)/.62);
const wanke=(t,s)=>[.6*Math.sin(t*1.13+s)+.4*Math.sin(t*1.87+s*2.3),.55*Math.sin(t*.83+s*1.7)+.45*Math.sin(t*1.51+s),.6*Math.sin(t*.97+s*.6-.5)+.4*Math.sin(t*2.1+s*1.9)];// FS18

// ══════════════ WILLEN ══════════════
// kleine Dinge zwischendurch: [Dauer, geht das gerade?]. Umsehen, Waffe wiegen, Fuß ausschütteln, Schultern kreisen und durchatmen wie in FS18, dazu Stirn wischen und nach der Wunde sehen
const KLEIN={umsehen:[2.3,q=>q.angst<.5],wiegen:[1.7,q=>q.waffe&&q.muede<.5],fuss:[.7,q=>!q.lahm&&q.muede<.5&&q.alt<.7],schultern:[1.7,q=>q.muede<.6&&!q.arm],atmen:[2.6,q=>q.angst<.6],wischen:[2.1,q=>q.schweiss>.45&&!q.arm&&q.wo!=='bauch'],wunde:[1.7,q=>!!q.wo&&q.wo!=='kopf']};
function willen(M,o,P){const{T,G,lies}=P,WE=M.WE.leben,GR=M.WE.griff,u=((o.stufe??5)-1)/9,st=o.stufe??5,s0=((o.saat||1)*.7391)%6.283,neu=sanft((4.6-st)/3.4),alt=sanft((st-6.2)/3),S=['R','L'];let nr=0;const wurf=()=>wuerfel(++nr,s0+2.7);
 // KD4d: Hat er ein Innenleben (innen.js), sagt das, wie es ihm geht. innen.js führt: Blut, Luft, Atemzüge, Schmerz und die Hand auf der Wunde. leben.js zeigt: Haltung, Blässe, Zittern, Miene
 const ORT={head:'kopf',neck:'kopf',chest:'brust',ls:'brust',rs:'brust',belly:'bauch',lua:'armL',lfa:'armL',lh:'armL',rua:'armR',rfa:'armR',rh:'armR',lt:'beinL',lsh:'beinL',lf:'beinL',rt:'beinR',rsh:'beinR',rf:'beinR'},fuehlt=z=>{const I=M.innen;if(!I)return;let b=null;for(const w of I.wunden)if(!b||w.schmerz>b.schmerz)b=w;z.wunde=b&&{ort:ORT[b.teil],schwere:cl(I.schmerz*2.2,0,1)};z.blut=I.blut;z.atem=I.kollaps[0]+I.kollaps[1]>.3||b&&/^rib|lung/.test(b.kind)?'flach':null;z.luft=1-I.luft;z.tot=I.tot;z.waffe=!!(M.K.waffe&&M.K.waffe.greift)};
 const L={z:o.zustand,sieht:null/* KF03: Orte aller Körperteile des Gegners (K.X), setzt schlacht.js. Nur für die Augen im BILD, die Physik liest es nie */,beide:false/* KF04: BILD gibt zusätzlich den Zufallsblick von vorher mit (leben.blickVor) */,ort:null,k:0,puste:0,schwach:{},t:0,at:0,ph:wuerfel(1,s0),strain:0,ding:null,dt:0,q:null,
  w:{g:0,wo:[0,0],tief:0,becken:0,hueft:0,vor:0,kipp:0,gier:0,kopf:[0,0,0],hand:[null,null],griff:[null,null],ferse:[0,0],tritt:null}};
 let lastU=wuerfel(2,s0)*4,trip=zw(WE.trippeln[0],WE.trippeln[1],u)*(.3+.7*wurf()),kl=1.2+wurf()*zw(WE.klein[1],WE.klein[0],neu),lage=wuerfel(3,s0)*3;const W0=L.w,weich={};
 const zu=(k,v,r)=>{const a=weich[k]??v;return weich[k]=a+(v-a)*(1-Math.exp(-r*L.dt))};
 L.schritt=(dt,lauf)=>{const z=L.z,w=W0,IN=M.innen;fuehlt(z);L.dt=dt;L.t+=dt;const t=L.t,mo=M.modus;
  // außer Atem kommen und sich erholen
  L.puste=cl(L.puste+dt*(mo==='geht'?WE.puste.rennt*M.tempo/44:mo==='steht'||mo==='liegt'?-WE.puste.steht:WE.puste.faellt),0,1);
  const wu=z.wunde&&z.wunde.schwere>0?z.wunde:null,q=L.q={muede:Math.max(z.muede||0,L.puste,z.luft||0),angst:z.angst||0,stolz:z.stolz||0,blut:sanft((76-(z.blut??100))/40),wo:wu?wu.ort:'',sw:wu?wu.schwere:0,dick:z.dick||0,waffe:!!z.waffe,neu,alt,koennen:u};
  q.lahm=/^bein/.test(q.wo)?(q.wo==='beinR'?-1:1)*q.sw:0;/* −1 rechts krank */q.arm=/^arm/.test(q.wo);q.schweiss=Math.max(q.muede,q.angst*.8,q.dick*.6,q.sw*.6);
  // ── Atem ── Tempo und Tiefe nach Anstrengung (arena.js breathing), Schmerz, Blutverlust und Angst
  const an=L.strain=zu('an',cl(Math.max(q.muede,(100-(z.blut??100))/85,q.sw*.6,q.angst*.55,q.dick*.32),0,1),1.5),fl=z.atem==='flach'||q.wo==='brust';let zeit=zw(WE.atem.zug[0],WE.atem.zug[1],an)*(1-WE.atem.neuling*neu);if(fl)zeit*=.62;if(M.ohne)zeit=4.4;if(IN)zeit=Math.min(zeit,60/Math.max(6,IN.atem.takt));L.ph=(L.ph+dt/zeit)%1;
  L.weit=zw(WE.atem.weit[0],WE.atem.weit[1],an)*(fl?WE.atem.flach:1)*(M.ohne?.8:1);L.at=zug(L.ph);
  // Wirkt nur im ruhigen Stand voll, beim Gestoßenwerden und Gehen gehört der Körper der Physik
  L.k+=cl((mo==='steht'?M.kampf?.3:1:0)-L.k,-dt/.12,dt/.7);
  for(const s of[0,1]){const e=S[s];if(q.wo==='arm'+e&&!IN){const f=zw(1,.03,q.sw);L.schwach[G['schulter'+e]]=f;L.schwach[G['ellbogen'+e]]=f}else{delete L.schwach[G['schulter'+e]];delete L.schwach[G['ellbogen'+e]]}}
  if(mo!=='steht'){w.tritt=null;w.griff[0]=w.griff[1]=null;if(mo!=='faengt')L.ding=null;return}
  // ── Gewicht ── wandert von Bein zu Bein (FS18 last), das kranke Bein wird geschont, der Ängstliche steht hinten
  lastU+=dt/(zw(WE.last[0],WE.last[1],alt)*zw(1,.8,q.muede));const i=Math.floor(lastU),seite=n=>(n%2?1:-1)*(.7+.3*wuerfel(n,s0)),T1=zw(WE.last[0],WE.last[1],alt),la=Math.abs(q.lahm);let g=zw(seite(i-1),seite(i),sanft((lastU-i)*T1/zw(.55,1.1,alt)));g=g*(1-.85*la)*(1-.5*q.angst)-Math.sign(q.lahm)*.95*la;w.g=zu('g',g,6)*WE.weg;
  const wa=wanke(t,s0),B=q.blut;w.wo[0]=B*WE.wanken*wa[1]*.7;w.wo[1]=-1.6*q.angst+.5*q.stolz+B*WE.wanken*.55*wa[0];
  // ── Kleine Dinge ──
  if(!L.ding&&!lauf&&(kl-=dt)<0){const N=Object.keys(KLEIN).filter(n=>KLEIN[n][1](q)&&(!z.nur||z.nur===n)&&(z.nur||n!==L.zuletzt));if(N.length){const n=N[Math.min(N.length-1,wurf()*N.length|0)];L.ding={n,t:0,l:KLEIN[n][0],s:g>0?0:1,re:wurf()<.5?-1:1};L.zuletzt=n;if(n==='fuss')w.tritt={s:L.ding.s,vor:0,quer:0,dauer:.62,hub:6.5}}kl=zw(WE.klein[1],WE.klein[0],neu)*(.7+.6*wurf())}
  const d=L.ding;if(d&&(d.t+=dt)>d.l)L.ding=null;const D=n=>L.ding&&L.ding.n===n?L.ding:null;let a;
  // ── Nachtrippeln ── der Fuß ohne Gewicht setzt neu auf, beim Anfänger und beim Ängstlichen dauernd
  if(!lauf&&!w.tritt&&!D('fuss')&&!D('wischen')&&(trip-=dt)<0){const nerv=Math.max(neu,q.angst);if(q.muede<.7&&la<.3&&!q.sw)w.tritt={s:w.g>0?0:1,vor:(wurf()-.5)*zw(3,5.5,nerv),quer:(wurf()-.5)*3,dauer:zw(.4,.24,nerv),hub:zw(2.2,3.4,nerv)};trip=zw(WE.trippeln[1],WE.trippeln[0],nerv)*(.6+.8*wurf())}
  // ── Haltung ── at = Atem, der den ganzen Oberkörper mitnimmt, je schwerer, desto mehr
  const at=L.at,ge=w.g/WE.weg,bu=sanft((q.muede-.72)/.16);lage+=dt/7.5;const stuetz=zu('stuetz',bu*(((lage%3)+3)%3<2.15?1:0),3.2),mu=q.muede*(1-stuetz),bauch=q.wo==='bauch'?q.sw:0,kopfw=q.wo==='kopf'?q.sw:0;
  const durch=(a=D('atmen'))?Math.sin(P2*cl(a.t/a.l,0,1)):0,duk=(a=D('atmen'))?huegel(a.t,.3,a.l,.4):0;L.tiefzug=durch*duk;
  w.tief=zu('tief',zw(WE.tief[0],WE.tief[1],u)*(1-.7*q.stolz)+.55*Math.abs(ge)+1.9*q.angst+.9*mu+1.4*B+1.5*bauch+1.2*la+3.4*stuetz+.5*q.dick,4)+zw(.12,.7,an)*-at*.5-1*Math.max(0,L.tiefzug);
  w.becken=zu('becken',.05*mu+.33*stuetz+.13*bauch-.03*q.stolz-.05*q.dick+.03*B,4);
  w.hueft=zu('hueft',-ge*zw(.05,.075,alt)*(1-.6*q.angst)-.05*q.lahm,5);
  w.vor=zu('vor',.11*mu+.42*stuetz+.26*bauch+.1*q.angst-.075*q.stolz-.05*q.dick+.07*B+.06*kopfw+(q.arm?.1*q.sw:0)+.04*neu,4)-at*zw(.006,.05,an)-.09*L.tiefzug+B*.09*wa[0];
  w.kipp=zu('kipp',ge*zw(.045,.07,alt)+.05*q.lahm+(q.arm?(q.wo==='armR'?-.09:.09)*q.sw:0),5)+B*.09*wa[1];w.gier=.05*Math.sin(t*.42+s0)*(1-q.angst);
  if(a=D('schultern')){const h=huegel(a.t,.28,a.l,.35),x=P2*a.t/a.l*2;w.vor+=.07*h*Math.sin(x);L.kreis=[h*(1+Math.cos(x))*1.2,h*Math.sin(x)*1.5]}else L.kreis=null;
  // ── Kopf ── müde hängt er, ängstlich springt er, stolz ist das Kinn oben. Wohin er schaut, sagt blick()
  const bl=blick(q,dt,t);w.kopf[0]=bl[0];w.kopf[1]=zu('kn',.3*mu+(stuetz?-.62*stuetz+.5*stuetz*sanft(Math.sin(t*.9+s0)*1.6):0)+.12*bauch-.12*q.stolz-.05*q.angst+.22*B+.2*kopfw,4)+bl[1]-at*zw(.01,.07,an)-.12*Math.max(0,L.tiefzug)+B*.12*wa[2];w.kopf[2]=bl[2]+B*.14*wa[1]-w.kipp*.5;
  // ── Hände ── Stelle vom Schultergelenk aus (x zu seiner Linken, y nach unten, z nach vorn), griff = Stelle an einem Körperteil
  const H=(s,p,pol,r)=>({p:[SV[s]*p[0],p[1],p[2]],pol:[SV[s]*pol[0],pol[1],pol[2]],r}),R=(s,teil,p,pol,fest,r)=>({teil,p,pol:[SV[s]*pol[0],pol[1],pol[2]],fest,r}),wo=q.wo;
  for(const s of[0,1]){const e=S[s];let h=null,gr=null;const lok=[2.1+.9*q.dick+.5*alt,25.7,3.2+1.2*u+.6*Math.sin(t*.7+s0+s*2)];
   h=H(s,lok,[.4,0,-1],6);if(neu>.3)h=H(s,[1.2,zw(25.8,21.5,neu),zw(3.5,9.5,neu)],[.55,.1,-.9],6);
   if(mu>.3)h=H(s,[.6,26.4,3+7*mu],[.35,0,-1],5);
   if(q.angst>.25)h=H(s,[zw(1,-5.2,q.angst),zw(24,10.5,q.angst)+(s?1.6:0),zw(5,11.5,q.angst)+(s?-1.4:0)],[.55,.65,-.35],7);
   if(q.stolz>.4&&!(q.waffe&&!s)&&(q.waffe||s||alt>.5))gr=R(s,T.becken,[SV[s]*(10.6+q.dick*1.5),-2.5,1.5],[1,-.05,-.55],0,6);
   if(q.waffe&&!s&&mu<.5)h=H(0,[zw(2.6,-1.5,q.angst),zw(24.6,19,q.angst),zw(5,14,q.angst)],[.45,zw(0,.5,q.angst),-1],6);/* der Ängstliche streckt sie weit vor (FS34) */
   if(stuetz>.45)gr=R(s,T['schenkel'+e],[SV[s]*1.4,11.6,5.8],[.9,-.1,-.4],GR.knie,5);
   if(bauch>.2)gr=s===0?R(0,T.brust,[1.5,12.5,10.4],[.9,.35,-.5],GR.wunde,8):bauch>.75?R(1,T.brust,[1,8.6,11.4],[.95,.3,-.45],0,7):gr;
   if(wo==='brust')gr=s===0?R(0,T.brust,[4.5,5.5,10.8],[.8,.6,-.3],GR.wunde,8):gr;
   if(kopfw>.2&&s===0)gr=R(0,T.kopf,[-8.6,-2.6,4.6],[.9,.3,.2],GR.wunde*.4,8);
   if(q.arm){if(wo==='arm'+e){h=null;gr=null}else gr=R(s,T['oberarm'+S[1-s]],[-SV[1-s]*1.5,9.5,5.8],[.9,.6,.1],GR.wunde*.5,8),gr.um=true}
   if(la>.35&&(q.lahm<0?0:1)===s)gr=R(s,T['schenkel'+e],[SV[s]*1.6,8.4,6],[.9,0,-.5],GR.wunde,6);
   if((a=D('wischen'))&&s===(q.waffe?1:0)){const f=a.t/a.l;/* mit dem Unterarm über die Stirn, dann abschütteln */if(f<.72)gr=R(s,T.kopf,[SV[s]*zw(-3,9.5,sanft((f-.22)/.42)),-5.6,10.6-3*sanft((f-.3)/.4)],[1,-.35,.1],0,10);else{gr=null;h=H(s,[4,23,9+3*Math.sin(a.t*26)],[.5,0,-1],14)}}
   if((a=D('wiegen'))&&!s){const f=huegel(a.t,.3,a.l,.35);h=H(0,[3.5,zw(23.8,17.5,f),zw(6.5,11,f)],[.45,0,-1],9);gr=null;L.wieg=f*Math.sin(P2*a.t/a.l*1.5)}else if(!s)L.wieg=0;
   if(IN&&q.wo&&!stuetz&&!L.ding)gr=null;w.hand[s]=h;w.griff[s]=gr}
  for(const s of[0,1])w.ferse[s]=zu('f'+s,la>.3&&(q.lahm<0?0:1)===s?.22*la:.13*sanft((s?-ge:ge)*1.3-.25)*(1-q.angst)*(1-stuetz),6)};
 // ── Blick ── ein Ziel nach dem anderen: Augen zuerst (L.auge für das Bild), der Kopf kommt nach, wenn es weit ist. Der Ängstliche springt, der Sichere hält
 let bz={x:0,y:0,bis:.8+wurf()};const blick=(q,dt,t)=>{const z=L.z;let zi=null,a;if(z.schau){const h=lies.bezug(M.K,T.kopf),d=[z.schau[0]-h[0],z.schau[1]-h[1],z.schau[2]-h[2]],r=P.ein(Math.atan2(d[0],d[2])-M.blick);zi=[cl(r,-1.25,1.25),cl(Math.atan2(d[1],Math.hypot(d[0],d[2])),-.6,.7)]}
  else if((a=L.ding)&&a.n==='umsehen'){const f=huegel(a.t,.25,a.l,.3)*Math.sin(P2*a.t/a.l)*a.re;zi=[f*1.05,-.05]}
  else if((a=L.ding)&&a.n==='wunde')zi=[q.wo.endsWith('R')?-.35:q.wo.endsWith('L')?.35:0,.75*huegel(a.t,.2,a.l,.3)];
  else if((a=L.ding)&&a.n==='wischen')zi=[0,.12];
  if(!zi){if((bz.bis-=dt)<0){const n=q.angst,B=n>.35?WE.blick.angst:WE.blick.ruhig;bz.bis=zw(B[0],B[1],wurf())*(1+.8*q.stolz);const fern=n>.35?(wurf()<.4?1:.45):wurf()<.3?.55:.16;bz.x=(wurf()*2-1)*fern;bz.y=(wurf()-.45)*(n>.35?.3:.22);if(q.stolz>.5){bz.x*=.5}if(q.muede>.6)bz.y+=.12}zi=[bz.x,bz.y]}
  L.ziel=zi;const r=zw(5.5,13,q.angst)*(1-.35*q.muede),x=zu('bx',zi[0]*.86,r),y=zu('by',zi[1]*.7,r);/* Schlucken: der Kopf nickt kurz (FS34) */const sl=((t+s0*1.3)%4.3)/.42,sk=sl<1?Math.sin(Math.PI*sl)*Math.max(q.angst,.35*q.neu):0;L.schluckt=sk;L.auge=[zi[0]-x,zi[1]-y];return[x,y+.09*sk,-x*.12]};
 return L}

// ══════════════ BILD ══════════════ reines Zeigen. haengt = was am Kopf hängt (aus aussehen.js): [{n Knochen, p Angel am Kopf, d Richtung in Ruhe, l Länge, art, vor, rueck, seit: Grenzen in Bogenmaß}]
const add=(a,b,f=1)=>[a[0]+b[0]*f,a[1]+b[1]*f,a[2]+b[2]*f],sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(a[0],a[1],a[2]),norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mal=(R,v)=>[0,1,2].map(i=>R[0][i]*v[0]+R[1][i]*v[1]+R[2][i]*v[2]),um=(R,v)=>[dot(R[0],v),dot(R[1],v),dot(R[2],v)];
const drehung=(e,w)=>{const c=Math.cos(w),s=Math.sin(w),d=1-c,[x,y,z]=e;return[[c+x*x*d,y*x*d+z*s,z*x*d-y*s],[x*y*d-z*s,c+y*y*d,z*y*d+x*s],[x*z*d+y*s,y*z*d-x*s,c+z*z*d]]};
function bild(M,o={}){const L=M.leben,WE=M.WE.leben,B0=M.WE.welt.boden,s0=((o.saat||1)*1.317)%6.283,koennen=((M.stufe||5)-1)/9;let t=0,nr=0,lid={t:0,naechst:.6+2*wuerfel(1,s0),dauer:.12,noch:0},rock=null,tuch=o.haengt?.umhang?.()/* KD8g0: Umhang, ruestung/umhang.js */,tr=[],trT=.4,hautton=0;const wurf=()=>wuerfel(++nr,s0+7.3),F={};
 // KF03: Augen zum Gegner. Gemessen am wirklich erreichten Kopf, von Kopfmitte zu Kopfmitte (das Gesicht ist ruhiger als die Brust, und bei der Brust blickte er immer zu Boden). Gewechselt wird erst, wenn die neue Richtung eine Weile gilt, sonst flackern die Pupillen im Pixelraster. Kein Zufall, nichts geht zurück an die Physik
 const AU=WE.augen,au3={x:0,y:0,neu:0},KO=6/* Kopf in K.X */,stufe=(v,b,hoch)=>v>(b>0?AU.ab:AU.an)?1:v<-(b<0?AU.ab:AU.an)-hoch?-1:0,fern=(v,neu,b)=>neu===b?0:Math.abs(v-b*.26),zumGegner=(X,G,Rk)=>{const dx=G[KO]-X[KO],dy=G[KO+1]-X[KO+1],dz=G[KO+2]-X[KO+2],l=i=>Rk[i][0]*dx+Rk[i][1]*dy+Rk[i][2]*dz,q=l(0),h=l(1),v=l(2),a=Math.atan2(q,v),b=Math.atan2(h,Math.hypot(q,v)),weg=Math.abs(a)>AU.hinten,x=weg?0:stufe(a,au3.x,0),y=weg?0:stufe(b,au3.y,AU.tief);if(x===au3.x&&y===au3.y)au3.neu=0;else if((au3.neu+=1/60/(Math.max(fern(a,x,au3.x),fern(b,y,au3.y))>AU.weit?AU.rasch:AU.ruhe))>=1){au3.x=x;au3.y=y;au3.neu=0}};
 // Feder: eine Masse am Ende, die an ihrer Angel hängt, zurück in die Ruhelage will und nachschwingt
 const feder=(n,A,ruhe,l,[k,d],w)=>{let q=F[n];const Z=add(A,ruhe,l);if(!q||len(sub(q.p,Z))>l*2.5)q=F[n]={p:Z,v:[0,0,0]};const H=2,h=1/60/H;for(let i=0;i<H;i++)for(let c=0;c<3;c++){q.v[c]+=h*(k*(Z[c]-q.p[c])-d*q.v[c]+w[c]);q.p[c]+=h*q.v[c]}const e=sub(q.p,A),f=l/(len(e)||1);q.p=add(A,e,f);if(q.p[1]>B0-1)q.p[1]=B0-1;return norm(sub(q.p,A))};
 return(s,miene)=>{const dt=1/60;t+=dt;const q=L.q||{angst:0,muede:0,blut:0,sw:0,stolz:0,schweiss:0,neu:0,dick:0},ohne=M.ohne,tot=!!L.z.tot,wach=!ohne&&!tot,R={...s.R},O={...s.O},A={...s.A},up=R.brust[1].map(v=>-v),st=M.modus==='steht'||M.modus==='faengt'?1:.6,at=tot?0:L.at,voll=(at+1)/2+Math.max(0,L.tiefzug||0)*.8,atem=tot?0:voll*L.weit*(1+.35*q.dick);
  // Schultern heben sich mit dem Atem, Angst zieht sie hoch, Erschöpfung lässt sie fallen
  const hoch=tot?0:(L.weit*.95*voll+(1-L.k)*0+L.k*(2.9*q.angst+.7*q.neu-.8*q.stolz-1.1*q.muede*(1-voll)));
  for(let i=0;i<2;i++){const e=i?'L':'R',f=M.K.griff[i]?0:1,kr=L.kreis?L.kreis:[0,0],v=add(up.map(c=>c*(hoch+kr[0])),R.brust[2],kr[1]);for(const[n,g]of[['oberarm',1],['unterarm',zw(.45,1,f)],['hand',f]]){O[n+e]=add(O[n+e],v,g)}A['schulter'+e]=O['oberarm'+e];A['ellbogen'+e]=O['unterarm'+e];A['hand'+e]=O['hand'+e]}
  // Kopf: hebt sich ein wenig mit, bei Angst steckt er zwischen den Schultern
  const Zi=WE.zittern,zi=wach?(Zi.angst*q.angst+Zi.muede*q.muede+Zi.blut*q.blut+Zi.neuling*q.neu)*(1-Zi.koennen*koennen)*(.65+.35*Math.sin(t*1.7+s0)):0;
  {const v=up.map(c=>c*(atem*.32-L.k*1.7*q.angst));v[0]+=.34*zi*Math.sin(t*49+s0*2);O.kopf=add(O.kopf,v);A.kopf=O.kopf}
  // Zittern (FS34): schnell und klein, stoßweise, beim Könner weniger. Der Unterarm zittert um den Ellbogen
  if(zi>.02)for(let i=0;i<2;i++){const e=i?'L':'R',f=M.K.griff[i]?.35:1,D=drehung(norm([Math.sin(t*3.1+i),.2,Math.cos(t*2.7+i*2)]),zi*f*Math.sin(t*57+s0+i*1.9)/14);const X=R['unterarm'+e].map(v=>mal(D,v));O['hand'+e]=add(O['unterarm'+e],mal(D,sub(O['hand'+e],O['unterarm'+e])));R['unterarm'+e]=X;R['hand'+e]=X;A['hand'+e]=O['hand'+e]}
  // Fuß ohne Gewicht: die Ferse geht hoch, der Ballen bleibt, das Knie wird locker. Nur Bild: in der Physik drückte sich das Bein dabei vom Boden ab und warf ihn um
  if(L.k>.01&&M.modus==='steht')for(let i=0;i<2;i++){const e=i?'L':'R',f=L.w.ferse[i]*L.k*(M.K.anker[i]?1:0);if(f<.02)continue;const Rf=R['fuss'+e],Ba=add(O['fuss'+e],mal(Rf,[0,2.9,4.6])),N=drehung([1,0,0],-f),R2=N.map(v=>mal(Rf,v)),kn=sub(Ba,mal(R2,[0,2.9,4.6])),h=O['schenkel'+e],d=sub(kn,h),w=len(d),E0=norm(d),l=15.2;if(w>=2*l)continue;let n=sub(O['wade'+e],add(h,d,.5));n=add(n,E0,-dot(n,E0));if(len(n)<.5)n=add(R['fuss'+e][2],E0,-dot(R['fuss'+e][2],E0));const k=add(add(h,d,.5),norm(n),Math.sqrt(Math.max(0,l*l-w*w/4))),ra=(p,q,z)=>{const E=norm(sub(q,p)),Z=norm(add(z,E,-dot(z,E)));return[kreuz(E,Z),E,Z]};
   R['schenkel'+e]=ra(h,k,R['schenkel'+e][2]);R['wade'+e]=ra(k,kn,R['wade'+e][2]);R['fuss'+e]=R2;O['wade'+e]=k;O['fuss'+e]=kn;A['knie'+e]=k;A['fuss'+e]=kn}
  // ── Wind und Schwung ──
  const wi=tot||WE.wind===0?[0,0,0]:(b=>[b*.9,-b*.12,b*.45])(WE.wind*(.6+.4*Math.sin(t*.53+s0*.2))*(1+.7*Math.sin(t*1.9+s0)*Math.sin(t*3.7+s0*.5))),strang={};let behang=null,traege=null,koecher=null,koecherTraege=null;
  for(const h of o.haengt||[]){if(h.koecher){/* KD6k: der Köcher wippt um seine Öffnung */koecherTraege={S:F.koecherT??={},nr:F.koecherNr=(F.koecherNr||0)+1};const Rk=R[h.teil],ru=mal(Rk,h.d),wt=WE.schwung.koecherWeit,An=add(h.teil==='brust'?add(O.brust,mal(Rk,[0,49.6,0])):add(O.becken,mal(Rk,[0,30,0])),mal(Rk,h.an)),e=um(Rk,sub(feder('koecher',An,ru,h.l,WE.schwung.koecher,[0,0,0]),ru)),w=len(e);koecher=e.map(v=>w>.001?v*h.l*wt*Math.tanh(w/wt)/w:0);continue}if(h.behang){/* KD8f0: Riemen und Netze am Gürtel, zwölf Ketten. Schwingen höchstens so weit aus, wie WE.schwung.weit sagt */const Rb=R.becken,sw=h.schwer*(.45+.55*cl(Rb[1][1]*1.5,0,1)),ru=norm(add(Rb[1].map(v=>v*(1-sw)),[0,1,0],sw)),fe=WE.schwung[h.art],wt=WE.schwung.weit;traege={S:F.traege??={da:0},nr:F.traege.nr=(F.traege.nr||0)+1};behang=h.an.map((a,i)=>{const e=sub(feder('gu'+i,add(O.becken,mal(Rb,a)),ru,h.l,fe,wi.map(v=>v*.35)),ru),w=len(e);return norm(add(ru,e,w>.001?wt*Math.tanh(w/wt)/w:0))});continue}const Rk=R.kopf,An=add(O.kopf,mal(Rk,h.p)),ru=mal(Rk,h.d),fe=WE.schwung[h.art],zi1=h.schwer?norm(add(ru.map(v=>v*(1-h.schwer)),[0,1,0],h.schwer)):ru;let d=um(Rk,feder(h.n,An,zi1,h.l,fe,wi.map(v=>v*fe[0]/62)));
   // Grenzen am Kopf: nicht in den Schädel, nicht durch den Nacken
   const r0=h.d,ax=kreuz(r0,d),w=Math.asin(cl(len(ax),0,1))*(dot(r0,d)<0?-1:1);let vor=Math.atan2(d[2],Math.hypot(d[0],d[1]))-Math.atan2(r0[2],Math.hypot(r0[0],r0[1])),sei=Math.atan2(d[0],Math.abs(d[1])+.2)-Math.atan2(r0[0],Math.abs(r0[1])+.2);if(dot(r0,d)<0||w<-1)vor=vor>0?h.vor:-h.rueck;vor=cl(vor,-h.rueck,h.vor);sei=cl(sei,-h.seit[0],h.seit[1]);const D=[[1,0,0],[0,Math.cos(vor),Math.sin(vor)],[0,-Math.sin(vor),Math.cos(vor)]],E=[[Math.cos(sei),-Math.sin(sei),0],[Math.sin(sei),Math.cos(sei),0],[0,0,1]],up1=r0[1]<0?-1:1;
   const X=up1<0?[[[1,0,0],[0,Math.cos(vor),-Math.sin(vor)],[0,Math.sin(vor),Math.cos(vor)]],[[Math.cos(sei),Math.sin(sei),0],[-Math.sin(sei),Math.cos(sei),0],[0,0,1]]]:[D,E];strang[h.n]={R:X[0].map(v=>mal(X[1],v)),p:h.p}}
  // Rocksaum: hängt am Gürtel und bleibt bei jeder Drehung und jedem Schritt etwas zurück
  {const An=O.becken,Rb=R.becken,ru=mal(Rb,[0,1,0]),zi1=norm(add(ru.map(v=>v*.55),[0,1,0],.45)),d=um(Rb,feder('rock',An,zi1,12,WE.schwung.rock,wi.map(v=>v*1.7)));rock=[cl(d[0]*12,-3.6,3.6),cl(d[2]*12,-3.6,3.6)]}
  // ── Lider ── alle paar Sekunden, manchmal doppelt; Ängstliche reißen die Augen auf und blinzeln kaum, Müden fallen sie zu
  let zuL=0;if(wach){lid.t+=dt;if(lid.t>lid.naechst){lid.dauer=zw(WE.lid.zu,WE.lid.schwer,Math.max(q.muede,q.blut));lid.t=0;lid.an=true;lid.noch=!lid.noch&&wurf()<WE.lid.doppelt?1:0;lid.naechst=lid.noch?lid.dauer+.13:zw(WE.lid.pause[0],WE.lid.pause[1],wurf())*(1+.6*q.angst)*(1-.3*q.muede)}if(lid.an){if(lid.t<lid.dauer)zuL=lid.t<.03||lid.t>lid.dauer-.035?1:2;else lid.an=false}if(!zuL&&(q.blut>.35||q.muede>.8)&&Math.sin(t*.61+s0)>-.35)zuL=1}
  // Der Gegner geht vor, der Zufallsblick und das Umsehen rechnen still weiter (der Kampf braucht dieselbe Folge). Schaut er ins Publikum (z.schau), gilt das
  const an3=wach&&L.sieht&&!L.z.schau;if(an3)zumGegner(M.K.X,L.sieht,s.R.kopf);const au=L.auge||[0,0],zl=L.ziel||[0,0],ex=au[0]+zl[0]*.35,ey=au[1]+zl[1]*.45,zufall=()=>[ex>.13?1:ex<-.13?-1:0,ey>.13?1:ey<-.17?-1:0],blick=an3?[au3.x,au3.y]:zufall();
  // ── Schweiß ── Tropfen laufen an der Schläfe herunter und fallen vom Kinn (arena.js: Angst, Schmerz, erschöpft)
  if(wach&&(trT-=dt)<0&&q.schweiss>.35){tr.push({s:wurf()<.5?-1:1,y:-2.5+wurf()*1.5,v:2+wurf()*2.5,w:52+wurf()*16});trT=zw(2.6,.55,q.schweiss)*(.6+.8*wurf())}for(const x of tr){x.y+=x.v*dt;x.v+=5*dt}tr=tr.filter(x=>x.y<10.5);
  // ── Hautton ── −1 kreidebleich (Blutverlust, Angst), +1 rot vor Anstrengung. Wechselt langsam
  const ht=cl((tot?-1:0)+q.muede*.8*(1-q.blut)+q.dick*.1-Math.max(q.blut,.55*q.angst,(q.sw||0)*.35),-1,1);hautton=t<.1?ht:hautton+(ht-hautton)*dt*.6;
  // Mund: wer keucht, atmet durch den offenen Mund; Ängstlichen klappern die Zähne
  const mund=!wach?0:q.angst>.6?(Math.sin(t*38)>0&&Math.sin(t*1.3+s0)>-.2?1:0):L.strain>.55&&at>-.25?1:0;
  // Waffe liegt in der Hand und geht mit ihr
  const Rh=R.handR,ww=zw(.42,1.35,q.angst)+(L.wieg||0)*.5,ri=norm(add(Rh[1].map(v=>v*Math.cos(ww)),Rh[2],Math.sin(ww)));
  return{s:{R,O,A,beuge:s.beuge},waffe:{ri,flach:Rh[0]},miene,leben:{atem,strang,rock,behang,traege,...(koecher&&{koecher,koecherTraege}),lid:zuL,blick,...(L.beide&&{blickVor:zufall()}),mund,tropfen:tr.map(x=>({...x})),haut:Math.round(hautton*6)/6,...(tuch&&{umhang:tuch.schritt({R,A,rock},dt,wi,B0)})}}}}
const mieneVon=M=>{const q=M.leben&&M.leben.q;if(M.leben&&M.leben.z.tot)return'dead';if(M.ohne)return'unconscious';if(M.modus==='faengt')return'fear';if(M.modus==='faellt'||M.modus==='liegt')return'pain';if(M.modus==='stehtAuf')return M.miss?'pain':'tired';if(!q)return'focused';if(M.wank>.3||q.angst>.45)return'fear';if(q.sw>.3){const t=M.leben.t;return Math.sin(t*.9+q.sw*5)>-.1?'pain':'tired'}if(q.muede>.6||q.blut>.35)return'tired';return'focused'};
const API={willen,bild,mieneVon,KLEIN,zug};W.KD4LEBEN=API;if(typeof module==='object'&&module.exports)module.exports=API;
})(typeof self!=='undefined'?self:globalThis);
