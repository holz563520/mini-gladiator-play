// WAS DIE DATEI TUT: Der Weg durch die Nacht (AT3 Schritte NA9 und NA9b, NACHTARBEIT_FAHRPLAN.md). Zeichnet den Trupp der Nachtarbeit (nachtzug.js, NA2) auf der Weltkarte: im Gänsemarsch in Mänteln und Kapuzen
// auf den echten Straßen bis zum Stadtrand, dort verschwinden sie. Solange sie in der Stadt warten oder im Haus sind, steht nur der Mondwimpel darüber, danach geht es auf derselben Straße heim. In den Fernstufen ein
// Punkt mit Mondwimpel (mit und ohne ?gk=1). Antippen: Karte mit Stand, Leuten, „Follow“ und „Turn back“ (zweimal tippen, bis zur ersten Entscheidung). Was vor dem Haus geschieht, zeigt nachtszene.js in nachthaus.js.
// Licht: Solange der Trupp im Bild ist, liegt nachts ein blauer Schleier über der Karte (sonst kennt die Karte keine Nacht), dazu ein Fleck Mondlicht um den Trupp. Über dem Meer fährt das Boot aus B12 (schiff.js).
// Anschluss: weltkarte.js lädt diese Datei beim ersten Ereignis at3:nacht mit Trupp und ruft meld(m), malen(…), bei(x, y), folge(), ziehen().
//   Für NA12: KARTE.nachtweg() → {trupp(), ort(), wo(), folgen(an), folgt(), zeige(), pfad(), mess}; wo().wo = land|stadt.
// Lage: Den Straßenlauf rechnet der Weltkern einmal je Strecke (nachtpfad.js, Frage {nachtPfad:{q}}). Anteil der Zeit (ab bis an aus nachtzug.js) = Anteil der Länge, alles aus der Weltuhr: neu laden oder später hinschauen zeigt
//   dieselbe Stelle. Die Rechnung des Weltkerns, Reisezeit und Ankunft bleiben unberührt. Fehlt der Lauf (oder ?na9b=0), gilt die gerade Linie.
// Bilder (Regel 17, 22): die eigenen Kartenblätter der Gladiatoren (figurbild.js), der Mantel wird einmal je Mann darübergelegt. Wimpel und Mondlicht je einmal vorgezeichnet.
// Kosten (Regel 14, 20): höchstens 5 Figuren, nichts wächst mit der Welt. Eigener Zeitgeber (BILD_MS) nur, wenn der Trupp im Bild ist. Kein Spielstand. Notausschalter ?na9b=0 (gerade Linie, keine Szene), ?na9=0, ?na=0.
// Vorschau bis NA12: Mit ?na8=1 öffnet sich um 02:00 „Im Haus“ (nachthaus.js) samt Szene von selbst. Sobald es nachtlauf.js (AT3NACHTLAUF) gibt, macht das NA12.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports;
var HIN=1,WARTET=2,TUER=3,HAUS=4,KAMPF=5,GASSE=6,HEIM=7,TAG=12000,STD=500,SUCH=root.location&&root.location.search||'',GERADE=/[?&]na9b=0(?![0-9])/.test(SUCH),VORSCHAU=/[?&]na8=1(?![0-9])/.test(SUCH)&&!GERADE;
// Vorschläge (Regel 11, Empfehlung ohne Rückfrage): Abstand im Gänsemarsch, Felder, auf denen sie am Stadtrand verschwinden, so lange wird auf den Straßenlauf gewartet, höchste Strecke, die weich geglitten wird
var ABST=.88,RAND=5,WARTE_MS=1500,GLEIT_WEIT=1500,BILD_MS=50,RUHE_MS=500,GLEIT_MS=700,NAH=45,FERN=95;

// ── Reine Rechnung (auch in Node, tests/at3-na9.cjs) ──
function dxW(a,b,WX){var d=b-a;return d>WX/2?d-WX:d<-WX/2?d+WX:d}
function klemm(v){return v<0?0:v>1?1:v}
// Wie dunkel ist es (0 Tag, 1 Nacht)? Dämmerung 19 bis 21 und 4:30 bis 6:30 Uhr
function dunkel(tick){var h=(((tick%TAG)+TAG)%TAG)/STD;return h>=19?klemm((h-19)/2):h<=6.5?klemm((6.5-h)/2):0}
// Neues Häppchen Wasser anhängen, Nahtstellen verbinden
function dazuNass(P,L){L.forEach(function(q){var e=P.nass[P.nass.length-1];if(e&&q[0]-e[1]<=6)e[1]=q[1];else P.nass.push(q.slice())})}
// Straßenlauf aus nachtpfad.js {x, y, quer, see, anteil} → dazu s (Länge bis Punkt) und len
function pfad(a){if(!a||!a.x||a.x.length<2)return null;var s=[0],i;for(i=1;i<a.x.length;i++)s.push(s[i-1]+Math.hypot(a.x[i]-a.x[i-1],a.y[i]-a.y[i-1]));if(!(s[i-1]>0))return null;return{q:a.q,x:a.x,y:a.y,s:s,len:s[i-1],see:a.see||[],nass:[],quer:a.quer|0,anteil:a.anteil==null?1:a.anteil}}
// Stelle nach v Feldern ab dem Ludus: [x (entfaltet), y, Richtung x, Richtung y (Einheit, zur Stadt hin), auf einem Seeweg oder offenem Wasser?]
function stelle(P,v){var S=P.s,lo=0,hi=S.length-1;v=v<0?0:v>P.len?P.len:v;while(hi-lo>1){var m=(lo+hi)>>1;if(S[m]<=v)lo=m;else hi=m}var d=S[hi]-S[lo]||1,f=(v-S[lo])/d;
 return[P.x[lo]+(P.x[hi]-P.x[lo])*f,P.y[lo]+(P.y[hi]-P.y[lo])*f,(P.x[hi]-P.x[lo])/d,(P.y[hi]-P.y[lo])/d,P.see.some(function(q){return lo>=q[0]&&hi<=q[1]})||P.nass.some(function(q){return v>=q[0]&&v<=q[1]&&q[1]-q[0]>=3})]}
// Wo ist der Trupp? P = Straßenlauf oder null (gerade Linie). → {wo, x, y, geht, r Richtung, s Felder ab dem Ludus (−1 ohne Lauf), v 1 hin, −1 heim, see}
//   wo: 'land' unterwegs, 'stadt' in der Stadt (x, y = Ortsmitte, dort steht der Wimpel)
function lage(b,tick,WX,P){var st=b.st,heim=st===HEIM,um=function(x){return((x%WX)+WX)%WX};
 if(!heim&&(st!==HIN||tick>=b.an))return{wo:'stadt',x:b.x,y:b.y,geht:false,r:[1,0],s:-1,v:0,see:false};
 var e=klemm((tick-b.ab)/Math.max(1,b.an-b.ab));
 if(!P){var dx=dxW(b.x0,b.x,WX),dy=b.y-b.y0,l=Math.hypot(dx,dy)||1;return{wo:'land',x:um(b.x0+dx*e),y:b.y0+dy*e,geht:e>0&&e<1&&l>1,r:[dx/l,dy/l],s:-1,v:heim?-1:1,see:false}}
 var s=heim?P.len*P.anteil*(1-e):P.len*e,p=stelle(P,s),v=heim?-1:1;return{wo:'land',x:um(p[0]),y:p[1],geht:e>0&&e<1,r:[p[2]*v,p[3]*v],s:s,v:v,see:p[4]}}
// Gehör des Hauses 0 bis 4, wie es von außen gilt
function gehoer(b){var z=b.N&&b.N.z;return Math.max(b.st===KAMPF?3:b.st===GASSE?4:0,z?z.sh?0:z.g|0:0)}
function zeit(tx,ticks){var h=Math.max(0,ticks)/STD;return h<.75?tx('zeit.std0'):h<1.5?tx('zeit.std1'):h<36?tx('zeit.std',{n:Math.round(h)}):tx('zeit.tag',{n:Math.round(h/24)})}
// Zeilen der Karte (reiner Text). o {name(id)}
function zeilen(b,tick,tx,o){var w={name:b.name,ort:b.ort,zeit:zeit(tx,(b.st===WARTET?b.nacht:b.an)-tick)},g=gehoer(b),R=[tx('titel',w)];
 R.push(tx(b.st===HAUS?'st.4.'+g:b.st===HEIM&&!b.ids.length?'st.7leer':'st.'+b.st,w));if(b.st===HEIM&&b.ids.length&&g>=3)R.push(tx('laut'));
 if(b.ids.length)R.push(tx(b.ids.length>1?'leute':'leute1',{n:b.ids.length,namen:b.ids.map(function(i){return o.name(i)||'#'+i}).join(', ')}));return R}
function zurueckGeht(b){return b.st>0&&b.st<=TUER&&!(b.N&&b.N.n>0)}

// ── Hauptkern ──
function start(A){
 var S=A.S,g=A.g,WX=A.WX,T=null,TX=null,tot=false,uhrN=0,letztT=-1,FOLGT=false,KARTE='',HTML='',FRAGT=0,TEILE=[],AUS=[0,0],ausT=0,LETZT=null,P=null,Pkey='',Pda=true,Pt=0,ZUL=null,ZWO='',imB=false,kT=0,RICHT=[],NEU=0,HAUSD=false;
 var M={ms:0,maxMs:0,teile:0,fern:0,dunkel:0,schleier:0,pfad:0,boot:0,verdeckt:0};
 // NK15: Zeigt die neue Nahansicht (?nk=1), geht alles in ihre Schicht (gk/nah/trupps.js) statt auf weltCv: PI = Pinsel, solange gemalt wird. Neben Stadtbildern, die noch auf weltCv liegen, bleibt der alte Weg
 var PI=null,FEST=null,SCHWAR=false;
 function schicht(){var N=root.AT3TRUPPS;if(!N||!N.an()||!T)return null;var l=hier(),j=N.frei(l[0],l[1]);if(j!==SCHWAR){SCHWAR=j;N.neu();A.plan()}return j?N:null}
 function malenNah(p){if(!schicht())return;PI=p;try{malen(p.CX,p.CY,p.Z,p.W,p.H,0,true);if(p.D.length&&(T.st===HIN||T.st===HEIM||jetzt()[0]||jetzt()[1]))root.AT3TRUPPS.neu();if(p.f!==1)TEILE.forEach(function(q){q[0]*=p.f;q[1]*=p.f})}finally{PI=null}}
 function tx(k,w){var s=TX&&TX[k];if(s==null)return k;return s.replace(/\{(\w+)\}/g,function(a,b){return w&&w[b]!=null?w[b]:a})}
 fetch(A.BASIS+'sprache/nachtweg-en.json?v='+A.V).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j;karte()}).catch(function(e){console.warn('NA9',e)});
 var PAL=A.pal();function rgb(r,gg,b){return'rgb('+PAL[S.naechste(r,gg,b,S.PALETTE)].slice(0,3).join(',')+')'}
 function leinen(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;var q=c.getContext('2d',{willReadFrequently:true});q.imageSmoothingEnabled=false;return q}

 // ── Mantel: Kapuze und Umhang über dem eigenen Blatt des Mannes, Beine und Waffen bleiben zu sehen. Je Blatt einmal, rund 2 ms ──
 var STOFF=[[58,54,76],[62,52,44],[48,60,52],[70,48,56],[46,56,74]],MAN=new Map();
 function mantel(F,id,i){var e=MAN.get(id);if(e&&e.von===F.c)return e;if(NEU){A.plan();return e||F}NEU=1;var K=A.FK,W=F.c.width,H=F.c.height,q=leinen(W,H);q.drawImage(F.c,0,0);var im=q.getImageData(0,0,W,H),d=im.data,s=STOFF[i%STOFF.length],zs=Math.floor(H/K.h);
  function ton(f){return s.map(function(v){return Math.min(255,Math.round(v*f))})}var hell=ton(1.75),mitt=ton(1.15),dun=ton(.62),rand=[18,16,24];
  function o(x,y){return(y*W+x)*4}
  for(var z=0;z<zs;z++)for(var sp=0;(sp+1)*K.w<=W;sp++){var X=sp*K.w,Y=z*K.h,li=Math.max(0,K.ax-4),re=Math.min(K.w-1,K.ax+3),x,y,oben=-1,unten=-1;
   for(y=0;y<K.h;y++){var n=0;for(x=li;x<=re;x++)if(d[o(X+x,Y+y)+3]>40)n++;if(n>1){if(oben<0)oben=y;unten=y}}if(oben<0||unten-oben<8)continue;
   var ho=unten-oben+1,kopf=oben+Math.round(ho*.3),saum=oben+Math.round(ho*.8),vorn=z===0?1:-1;
   for(y=oben;y<=saum;y++){var a=K.w,b=-1;for(x=li;x<=re;x++)if(d[o(X+x,Y+y)+3]>40){a=Math.min(a,x);b=Math.max(b,x)}if(b<0)continue;
    if(y>oben+1&&y<=kopf){a=Math.max(0,Math.min(a,K.ax-3));b=Math.min(K.w-1,Math.max(b,K.ax+2))}
    if(y>kopf){var br=Math.min(5,3+Math.floor((y-kopf)/4));a=Math.max(0,Math.min(a,K.ax-br));b=Math.min(K.w-1,Math.max(b,K.ax+br-1))}
    for(x=a;x<=b;x++){var p=o(X+x,Y+y),lum=d[p+3]>40?(d[p]*3+d[p+1]*6+d[p+2])/10:70,vx=vorn>0?b-x:x-a,c;
     if(y>oben+2&&y<kopf&&vx>=1&&vx<=3){c=vx<3&&d[p+3]>40&&lum>60?[d[p]*.85,d[p+1]*.8,d[p+2]*.8]:[14,12,18]}      // Gesicht im Schatten der Kapuze
     else if(y>oben&&(x===a||x===b||y===saum))c=x===a&&y<saum?hell:rand;else c=y===oben?hell:(x-a)<(b-a)*.35?mitt:lum>120?mitt:dun;
     if(y>kopf&&y<saum&&x===K.ax&&(y&1))c=dun;d[p]=c[0];d[p+1]=c[1];d[p+2]=c[2];d[p+3]=255}}}
  q.putImageData(im,0,0);e={von:F.c,c:q.canvas,p:A.punkt(q.canvas)};MAN.set(id,e);return e}

 // ── Kleine Bilder, je einmal: Mondwimpel, Punkt, Mondlicht ──
 var Z0={};
 function klein(n){if(Z0[n])return Z0[n];var q,dun=rgb(24,20,30),blau=rgb(44,52,92),mond=rgb(244,232,180);
  if(n==='wimpel'){q=leinen(12,16);q.fillStyle=dun;q.fillRect(0,0,1,16);q.fillStyle=blau;q.fillRect(1,1,10,7);q.clearRect(9,4,2,1);q.fillStyle=mond;q.fillRect(4,2,2,1);q.fillRect(3,3,2,3);q.fillRect(4,6,2,1);q.fillStyle=dun;q.fillRect(1,8,8,1)}
  else if(n==='punkt'){q=leinen(9,7);q.fillStyle=dun;q.fillRect(0,1,9,6);q.fillRect(1,0,7,7);q.fillStyle=blau;q.fillRect(1,2,2,4);q.fillRect(4,1,2,5);q.fillRect(7,2,1,4)}
  else{q=leinen(64,64);var v=q.createRadialGradient(32,32,2,32,32,32);['rgba(120,150,220,.5)','rgba(100,130,210,.3)','rgba(80,110,200,0)'].forEach(function(f,i){v.addColorStop([0,.35,1][i],f)});q.fillStyle=v;q.fillRect(0,0,64,64)}
  return Z0[n]=q.canvas}

 // ── Meldungen ──
 function meld(m){if(tot)return;if(!m||!m.st){if(T){LETZT=m&&m.letzt||null;T=null;TEILE=[];P=null;Pkey='';ZUL=null;FOLGT=false;daheim();A.plan()}return}
  var alt=T;if(!alt||alt.q!==m.q){P=null;Pkey='';ZUL=null;ZWO='';AUS=[0,0];FRAGT=0;LETZT=null;MAN.clear();RICHT=[]}
  if(alt&&alt.st!==m.st&&m.st>TUER)FRAGT=0;if(alt&&alt.q===m.q)hier();T=m;strasse();if(Pda)hier();imHaus();karte();wecken();A.plan()}
 // Straßenlauf holen: einmal je Strecke (hin, heim). Bis er da ist (höchstens WARTE_MS), bleibt der Trupp, wo er zuletzt war
 function strasse(){var k=T.q+(T.st===HEIM?':heim:'+T.ab:':hin');if(k===Pkey||T.st!==HEIM&&T.st!==HIN)return;Pkey=k;P=null;M.pfad=0;if(GERADE||!A.kern.glaDaten){Pda=true;return}Pda=false;Pt=performance.now();
  A.kern.glaDaten({nachtPfad:{q:T.q}}).then(function(a){if(!T||Pkey!==k)return;P=pfad(a);M.pfad=P?P.x.length:0;Pda=true;ZWO='';hier();A.plan();if(P)wasser(k,P,0)},function(){if(Pkey===k)Pda=true})}
 // Wo die Strecke über offenes Wasser führt (für das Boot), nach und nach
 function wasser(k,R,v){A.kern.glaDaten({nachtPfad:{q:T.q,nass:v}}).then(function(a){if(!T||Pkey!==k||P!==R||!a)return;dazuNass(R,a.nass);R.gefragt=a.bis;if(a.nass.length)A.plan();if(!a.fertig&&a.bis>v)setTimeout(function(){if(T&&P===R)wasser(k,R,a.bis)},30);else R.fertig=true},function(){})}
 // Vorschau bis NA12 (?na8=1): Szene und „Im Haus“ öffnen, sobald der Trupp vor der Tür steht. Bei der Automatik nur, wenn man ihm folgt
 function imHaus(){if(HAUSD||!VORSCHAU||root.AT3NACHTLAUF||T.st!==TUER&&T.st!==HAUS||T.wie&&!FOLGT)return;HAUSD=true;function los(){if(!root.AT3NACHTLAUF&&root.AT3NACHTHAUS)root.AT3NACHTHAUS.verbinde(A.kern,{fertig:zu}).catch(zu)}function zu(){HAUSD=false;if(root.AT3NACHTHAUS)root.AT3NACHTHAUS.loesen()}
  if(root.AT3NACHTHAUS){los();return}var s=document.createElement('script');s.src=A.BASIS+'nachthaus.js?v='+A.V;s.onload=los;s.onerror=function(){HAUSD=false};document.head.appendChild(s)}

 function jetzt(){var f=1-(performance.now()-ausT)/GLEIT_MS;return f>0?[AUS[0]*f*f*(3-2*f),AUS[1]*f*f*(3-2*f)]:[0,0]}
 function L0(){return lage(T,A.tick(),WX,P)}
 // Wo ist er gerade zu sehen? [x, y, Lage]. Wechselt die Strecke oder der Ort (Straße, Stadt), gleitet er in GLEIT_MS hinüber statt zu springen
 function hier(){if(PI&&FEST)return FEST;if(!Pda){if(performance.now()-Pt>WARTE_MS)Pda=true;else if(ZUL)return ZUL;else{var L9=L0();return[L9.x,L9.y,L9,[0,0]]}}
  var L=L0(),k=Pkey+L.wo+(P?1:0),a;if(k!==ZWO){if(ZUL){var dx=dxW(L.x,ZUL[0],WX),dy=ZUL[1]-L.y,d=Math.hypot(dx,dy);AUS=d<GLEIT_WEIT?[dx,dy]:[0,0];ausT=performance.now()}ZWO=k}
  a=jetzt();return ZUL=[((L.x+a[0])%WX+WX)%WX,L.y+a[1],L,a]}
 // Eigener Zeitgeber: nahe am Bild (oder verfolgt) wird nachgezeichnet, wenn die Uhr läuft
 function wecken(){if(!uhrN&&!tot)uhrN=setTimeout(uhr,BILD_MS)}
 function uhr(){uhrN=0;if(tot||!T)return;var ms=RUHE_MS;if(!document.hidden&&!A.cv.hidden){var tk=A.tick(),nah=FOLGT||imB||imBild();if(nah&&(tk!==letztT&&A.laeuft()&&(T.st===HIN||T.st===HEIM)||jetzt()[0]||jetzt()[1])){if(!FOLGT&&schicht())root.AT3TRUPPS.neu();else A.plan();ms=BILD_MS}letztT=tk;if(KARTE&&performance.now()-kT>1000)karte()}
  uhrN=setTimeout(uhr,ms)}
 function imBild(){if(A.globus())return false;var c=A.cam(),l=hier(),dx=dxW(c.x,l[0],WX),dy=l[1]-c.y,Z=A.zf();return Math.abs((dx-dy)*32)/Z<A.cv.width/2+200&&Math.abs((dx+dy)*16)/Z<A.cv.height/2+500/Z+160}

 // ── Zeichnen ──
 function punkt(x,y,CX,CY,Z,W,H,nah){var c=A.cam(),h=0;var V=!nah&&A.lage&&A.lage();if(V)return V.p(x,y);x+=Math.round((c.x-x)/WX)*WX;if(nah){h=A.hoeheBei(A.umX(Math.floor(x)),Math.floor(y));if(h==null)h=c.z}return[((x-y)*32-CX)/Z+W/2,((x+y)*16-h*8-CY)/Z+H/2]}
 function malen(CX,CY,Z,W,H,lod,nah){if(nah&&!PI&&schicht())return;TEILE.length=0;M.teile=M.fern=M.schleier=M.verdeckt=M.boot=0;imB=false;if(!T||!Pda&&!ZUL&&performance.now()-Pt<=WARTE_MS)return;var t0=performance.now(),l=hier(),L=l[2],m=punkt(l[0],l[1],CX,CY,Z,W,H,nah),w=klein('wimpel');
  if(!nah){if(m[0]<-20||m[1]<-20||m[0]>W+20||m[1]>H+20)return;var B=klein('punkt'),px=Math.round(m[0]),py=Math.round(m[1]);g.drawImage(B,px-4,py-3);g.drawImage(w,px,py-3-w.height);TEILE.push([m[0],m[1]-5]);M.fern=1;imB=true;M.ms=performance.now()-t0;return}
  var c=A.cam(),ab=Math.hypot(dxW(c.x,l[0],WX),l[1]-c.y),D=dunkel(A.tick());M.dunkel=D;var sl=D*klemm((FERN-ab)/(FERN-NAH));
  if(sl>.01&&!(root.AT3TRUPPS&&root.AT3TRUPPS.an())){schleier(sl,W,H);M.schleier=sl}
  imB=m[0]>-120&&m[1]>-120&&m[0]<W+120&&m[1]<H+160;
  if(imB){if(L.wo==='stadt'){var hy=m[1]-64/Z,f=Z<1.5?2:1;if(PI)PI.oben('wimpel',root.AT3TRUPPS.wehe(w,t0),Math.round(m[0]),Math.round(hy-w.height*f),{k:f});else g.drawImage(w,Math.round(m[0]),Math.round(hy-w.height*f),w.width*f,w.height*f);TEILE.push([m[0]+5*f,hy-8*f],[m[0],m[1]])}else leute(l,L,CX,CY,Z,W,H,D)}
  M.ms=performance.now()-t0;if(M.ms>M.maxMs)M.maxMs=M.ms}
 // Nacht über allem, was schon gemalt ist. Liegt die Globuskarte darunter (?gk=1, Kartenstücke fehlen noch), ist die Fläche durchsichtig: dort deckend statt malnehmend
 function schleier(a,W,H){g.save();if(A.unter()){g.fillStyle='rgba(12,18,48,'+(.5*a).toFixed(3)+')'}else{g.globalCompositeOperation='multiply';g.fillStyle='rgb('+[104,120,182].map(function(v){return Math.round(255-(255-v)*a)}).join(',')+')'}g.fillRect(0,0,W,H);g.restore()}
 function leute(l,L,CX,CY,Z,W,H,D){var ids=T.ids,n=ids.length,t=performance.now(),PL=[],i,K=A.FK,w=klein('wimpel'),a=l[3]||[0,0],N5=PI&&root.AT3TRUPPS.neue(PI),G5=N5?N5.strecke():1,AB5=ABST*G5*(N5&&N5.fern()?.8:1);if(!n)return;
  if(D>0&&PI){if(D>.15){var mk=mondNah(D),m0=punkt(l[0]-L.r[0]*(n-1)*AB5/2,l[1]-L.r[1]*(n-1)*AB5/2,CX,CY,Z,W,H,true);PI.unten('mond',mk,m0[0],m0[1],mk.width/2,mk.height/2,{leuchtet:1,m:G5})}}
  else if(D>0){var mp=punkt(l[0],l[1],CX,CY,Z,W,H,true),mb=klein('mond');g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.55*D;g.drawImage(mb,Math.round(mp[0]-120/Z),Math.round(mp[1]-72/Z),Math.round(240/Z),Math.round(130/Z));g.restore()}
  // Übers Meer: das Boot, kein Fußgänger
  if(A.schiff&&(L.see&&(!P||P.nass.length&&P.nass.some(function(q){return L.s>=q[0]&&L.s<=q[1]})||A.meerBei(A.umX(Math.floor(l[0])),Math.floor(l[1])))||!P&&A.meerBei(A.umX(Math.floor(l[0])),Math.floor(l[1])))){var SH=A.schiff(),b0=SH&&SH.bild(Math.abs(L.r[0])>=Math.abs(L.r[1])?L.r[0]>0?0:3:L.r[1]>0?1:2,A.schiffFarbe),sp0=punkt(l[0],l[1],CX,CY,Z,W,H,true);TEILE.push([sp0[0],sp0[1]-10/Z]);if(b0&&PI){M.boot=1;M.teile=n;PI.ding('boot',b0.c,0,0,b0.w,b0.h,sp0[0],sp0[1],b0.ax,b0.ay,1,{schatten:0});PI.oben('wimpel',root.AT3TRUPPS.wehe(w,t),Math.round(sp0[0]),Math.round(sp0[1]-(b0.ay-2)/Z-w.height));return}if(b0){M.boot=1;M.teile=n;g.drawImage(b0.c,Math.round(sp0[0]-b0.ax/Z),Math.round(sp0[1]-b0.ay/Z),Math.round(b0.w/Z),Math.round(b0.h/Z));g.drawImage(w,Math.round(sp0[0]),Math.round(sp0[1]-(b0.ay-2)/Z-w.height))}return}
  for(i=0;i<n;i++){var x,y,u=L.r,al=1;if(P&&L.s>=0){var s=L.s-L.v*i*AB5,q;if(s<0)continue;if(s>P.len)continue;q=stelle(P,s);if(PI){var q1=stelle(P,s-5),q2=stelle(P,s+5),qd=Math.hypot(q2[0]-q1[0],q2[1]-q1[1])||1;q[2]=(q2[0]-q1[0])/qd;q[3]=(q2[1]-q1[1])/qd}u=[q[2]*L.v,q[3]*L.v];if(PI)u=weich(i,u,t);x=q[0]+a[0];y=q[1]+a[1];if(P.len>4*RAND)al=klemm((P.len-s)/RAND+.05)}      // am Stadtrand verschwindet einer nach dem anderen
   else{x=l[0]-u[0]*AB5*i;y=l[1]-u[1]*AB5*i}
   var ve=.2*(i&1?1:-1);x-=u[1]*ve;y+=u[0]*ve;var r=Math.abs(u[0]-u[1])<.12&&RICHT[i]!=null?RICHT[i]:u[0]-u[1]>=0?0:1;RICHT[i]=r;PL.push({x:x,y:y,r:r,u:u,g:L.geht,id:ids[i],i:i,al:al})}
  PL.sort(function(a,b){return dxW(b.x,a.x,WX)+a.y-b.y});NEU=0;var f=Math.floor(t/105);
  PL.forEach(function(e){if(PI){mannNah(e,punkt(e.x,e.y,CX,CY,Z,W,H,true),K,f,Z,N5,G5);return}var p=punkt(e.x,e.y,CX,CY,Z,W,H,true),F=A.fig(e.id),vd=A.verdeckt(A.umX(e.x),e.y,22),x=Math.round(p[0]),y=Math.round(p[1]);TEILE.push([p[0],p[1]-10/Z]);if(vd)M.verdeckt++;if(e.al<1)g.globalAlpha=e.al;
   var sb=Math.max(2,Math.round(10/Z));g.fillStyle='rgba(8,8,20,.35)';g.fillRect(x-(sb>>1),y-Math.max(1,Math.round(1/Z)),sb,Math.max(1,Math.round(3/Z)));
   if(F){var B=mantel(F,e.id,e.i),sp=e.g?K.gehen+((f+e.i*3)&7):K.stehen;g.drawImage(vd?B.p:B.c,sp*K.w,e.r*K.h,K.w,K.h,Math.round(p[0]-K.ax/Z),Math.round(p[1]-K.ay/Z),Math.max(1,Math.round(K.w/Z)),Math.max(1,Math.round(K.h/Z)))}
   else{g.fillStyle='#2c283a';g.fillRect(x-Math.round(4/Z),y-Math.round(18/Z),Math.max(2,Math.round(8/Z)),Math.max(3,Math.round(18/Z)))}g.globalAlpha=1});
  M.teile=PL.length;var vp=punkt(l[0],l[1],CX,CY,Z,W,H,true);TEILE.push([vp[0],vp[1]-10/Z]);if(PI){PI.oben('wimpel',root.AT3TRUPPS.wehe(w,t),Math.round(vp[0]),Math.round(vp[1]-26*G5/Z-w.height));return}g.drawImage(w,Math.round(vp[0]),Math.round(vp[1]-26/Z-w.height))}
 // NK15: Richtung je Mann, die sich über rund 0,2 Sekunden dreht: In Spitzkehren wechselte er sonst in einem Bild die Straßenseite
 var DREH=[];function weich(i,u,t){var e=DREH[i],f,x,y,l;if(!e||t-e[2]>500||t<e[2]){DREH[i]=[u[0],u[1],t];return u}f=Math.min(1,(t-e[2])/200);x=e[0]+(u[0]-e[0])*f;y=e[1]+(u[1]-e[1])*f;e[0]=x;e[1]=y;e[2]=t;l=Math.hypot(x,y);return[x,y,l]}
 // NK15: ein Mann in der Schicht; am Stadtrand löst er sich Punkt für Punkt auf
 function mannNah(e,p,K,f,Z,N5,G5){var F=A.fig(e.id),s=e.al>=.99?4:Math.floor(e.al*4),B,sp;TEILE.push([p[0],p[1]-10*G5/Z]);if(N5&&s>0&&N5.mann(PI,e.id,{i:e.i,ux:e.u[0],uy:e.u[1],geht:e.g,mantel:e.i%5+1},p[0],p[1],s<4?function(c){return root.AT3TRUPPS.koernig(c,s)}:null))return;/* NK12c5: neue Figur im Mantel (gk/nah/kaefig.js) */if(!F||s<1)return;B=mantel(F,e.id,e.i);sp=e.g?K.gehen+((f+e.i*3)&7):K.stehen;PI.ding(e.id,s<4?root.AT3TRUPPS.koernig(B.c,s):B.c,sp*K.w,e.r*K.h,K.w,K.h,p[0],p[1],K.ax,K.ay,G5,s<4?{rand:0,umriss:0,schatten:0}:null)}
 // Mondlicht am Boden, gepunktet, in drei Stärken; gemalt in Farben der Palette
 var MOND=[];function mondNah(D){var s=D>.8?2:D>.45?1:0;if(MOND[s])return MOND[s];var q=leinen(176,88),a=[rgb(64,84,140),rgb(104,132,190)],x,y;for(y=0;y<88;y++)for(x=0;x<176;x++){var d=Math.hypot((x-87.5)/88,(y-43.5)/44),b=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5][(y&3)*4+(x&3)]/16;if((1-d)*(.22+.14*s)>b+.02){q.fillStyle=a[d<.5&&(x^y)&4?1:0];q.fillRect(x,y,1,1)}}return MOND[s]=q.canvas}

 // ── Antippen und Karte (wie suchkarte.js) ──
 function bei(cx,cy){if(!T||!TEILE.length)return false;var r=A.cv.getBoundingClientRect(),f=A.cv.width/(r.width||1),x=(cx-r.left)*f,y=(cy-r.top)*f,w=20*f;if(!TEILE.some(function(p){return Math.hypot(p[0]-x,p[1]-y)<w}))return false;zeige();return true}
 function el(){return document.getElementById('karte')}
 function mein(){return !!KARTE&&root.AT3SPIEL&&root.AT3SPIEL.angetippt===KARTE&&!!document.getElementById('nwKarte')}
 function zeige(){if(!T)return false;KARTE='nacht:'+T.q;FRAGT=0;HTML='';if(root.AT3SPIEL)root.AT3SPIEL.angetippt=KARTE;karte(true);A.plan();return true}
 function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function name(i){var X=root.AT3SPIEL&&root.AT3SPIEL.glad,p=X&&X.per&&X.per[i];return p&&p.name}
 function karte(neu){kT=performance.now();if(!KARTE||!TX)return;if(!neu&&HTML&&!mein()){KARTE='';FRAGT=0;return}var e=el();if(!e||!T)return;
  var Z=zeilen(T,A.tick(),tx,{name:name}),h='<div id="nwKarte"><b>'+esc(Z[0])+'</b><br>'+esc(Z[1])+Z.slice(2).map(function(s){return'<br><span class="leise">'+esc(s)+'</span>'}).join('')+'<br><button type="button" class="knopf klein'+(FOLGT?' an':'')+'" data-nw="folgen">'+esc(tx(FOLGT?'nichtfolgen':'folgen'))+'</button>'+
   (zurueckGeht(T)?' <button type="button" class="knopf klein" data-nw="zurueck">'+esc(tx(FRAGT===2?'zurueck.los':FRAGT?'zurueck.sicher':'zurueck'))+'</button>':'')+'</div>';
  if(h===HTML&&mein())return;HTML=h;e.innerHTML=h;e.querySelectorAll('[data-nw]').forEach(function(b){b.onclick=function(){if(b.dataset.nw==='folgen'){folgen(!FOLGT);return}if(!T||!zurueckGeht(T)||FRAGT===2)return;if(!FRAGT){FRAGT=1;karte();return}FRAGT=2;A.kern.befehl('naHeim',{q:T.q});karte()}})}
 function daheim(){if(!mein()){KARTE='';return}KARTE='';HTML='';var e=el();if(e)e.innerHTML='<b>'+esc(tx(LETZT&&LETZT.heim===0?'daheim.leer':'daheim'))+'</b>'}
 function folgen(an){FOLGT=!!an&&!!T;if(FOLGT){A.folgeAus();letztT=-1;wecken();imHaus()}karte();A.plan();return FOLGT}
 function folge(nah){var N=root.AT3TRUPPS;if(!nah&&N&&N.an())return;FEST=null;if(FOLGT&&T){var l=hier();A.blick(l[0],l[1]);if(nah)FEST=l}}      // NK15: wie in suchkarte.js
 function ziehen(){if(FOLGT){FOLGT=false;karte()}}
 (root.AT3TRUPPQ=root.AT3TRUPPQ||{}).nacht={nah:malenNah,tipp:zeige,folge:folge,folgt:function(){return FOLGT}};
 return{meld:meld,malen:malen,bei:bei,folge:folge,ziehen:ziehen,folgen:folgen,folgt:function(){return FOLGT},zeige:zeige,trupp:function(){return T},ort:function(){return T?hier().slice(0,2):null},wo:function(){return T?L0():null},pfad:function(){return P},bereit:function(){return Pda},
  liste:function(){return TEILE.map(function(p){return p.slice()})},ende:function(){tot=true;clearTimeout(uhrN)},mess:M}}

var NW={start:start,lage:lage,pfad:pfad,stelle:stelle,dazuNass:dazuNass,dunkel:dunkel,gehoer:gehoer,zeilen:zeilen,zurueckGeht:zurueckGeht,GERADE:GERADE};
if(NODE)module.exports=NW;else root.AT3NACHTWEG=NW;
})(typeof window!=='undefined'?window:globalThis);
