// WAS DIE DATEI TUT: Der Weg durch die Nacht (AT3 Schritt NA9, NACHTARBEIT_FAHRPLAN.md). Zeichnet den Trupp der Nachtarbeit (nachtzug.js, NA2) auf der Weltkarte: im Gänsemarsch in Mänteln und
// Kapuzen über Land, am Stadttor warten, dann im Dunkeln von Ecke zu Ecke durch die echten Gassen bis zur echten Haustür, nach dem Einsatz denselben Weg zurück und heim. In den Fernstufen ein
// Punkt mit Mondwimpel (mit und ohne ?gk=1). Antippen: Karte mit Stand, Leuten, „Follow“ und „Turn back“ (zweimal tippen, bis zur ersten Entscheidung).
// Licht: Solange der Trupp im Bild ist, liegt nachts ein blauer Schleier über der Karte (sonst kennt die Karte keine Nacht). Im Haus des Ziels hat jeder Raum ein Fenster (licht()): abends gehen sie nacheinander aus,
//   wo jemand wach ist (raeume[i].wach aus nachtziel.js), brennt schon vorher Licht; Gehör 1 eine schwache Kerze, 2 dazu ein zweites Fenster, 3 alle, 4 alle hell und die Tür offen.
// Anschluss: weltkarte.js lädt diese Datei beim ersten Ereignis at3:nacht mit Trupp und ruft meld(m), malen(…), bei(x, y), folge(), ziehen(). Gassen und Tür sagt stadtleben.js gassen(…) (Wegnetz aus LW5/LW6).
//   Für NA12: KARTE.nachtweg() → {trupp(), ort(), wo(), folgen(an), folgt(), zeige(), fenster(), mess}.
// Lage: Über Land genau die Strecke aus nachtzug.js (x0, y0, ab → x, y, an), am Ende zum Tor statt zur Stadtmitte gebogen. Der Gang durch die Gassen endet genau um b.nacht (02:00) an der Tür, alles aus der Weltuhr:
//   neu laden oder später hinschauen zeigt dieselbe Stelle. Die Rechnung des Weltkerns bleibt unberührt.
// Bilder (Regel 17, 22): die eigenen Kartenblätter der Gladiatoren (figurbild.js), der Mantel wird einmal je Mann darübergelegt. Fenster, Schein und Wimpel je einmal vorgezeichnet.
// Kosten (Regel 14, 20): höchstens 5 Figuren und 12 Fenster, nichts wächst mit der Welt. Eigener Zeitgeber (BILD_MS) nur, wenn der Trupp oder sein Haus im Bild ist. Kein Spielstand. Notausschalter ?na9=0, ?na=0.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports;
var HIN=1,WARTET=2,TUER=3,HAUS=4,KAMPF=5,GASSE=6,HEIM=7,TAG=12000,STD=500;
// Vorschläge (Regel 11, Empfehlung ohne Rückfrage): Ticks je Feld beim Schleichen und beim Verschwinden, längster Gang, Felder je Husch, Anteil Laufen, Abstand im Gänsemarsch
var LEISE=8.5,FORT=4,RENNT=2,GANG_MAX=1500,HUSCH=7,LAUF=.68,ABST=.8,BILD_MS=50,LICHT_MS=130,RUHE_MS=500,GLEIT_MS=700,NAH=45,FERN=95,FENSTER=12;

// ── Reine Rechnung (auch in Node, tests/at3-na9.cjs) ──
function dxW(a,b,WX){var d=b-a;return d>WX/2?d-WX:d<-WX/2?d+WX:d}
function klemm(v){return v<0?0:v>1?1:v}
// Wie dunkel ist es (0 Tag, 1 Nacht)? Dämmerung 19 bis 21 und 4:30 bis 6:30 Uhr
function dunkel(tick){var h=(((tick%TAG)+TAG)%TAG)/STD;return h>=19?klemm((h-19)/2):h<=6.5?klemm((6.5-h)/2):0}
// Nacht, in der es losgeht, solange der Weltkern sie noch nicht festgelegt hat (02:00 wie nachtzug.js nachtAb)
function naechste(t){var d=Math.floor(t/TAG)*TAG+2*STD;return d>=t?d:d+TAG}
// Von Ecke zu Ecke: laufen, lauschen, laufen. f 0 bis 1 der Zeit → 0 bis 1 des Wegs, n Husche; [Anteil, läuft gerade]
function husch(f,n){if(f<=0)return[0,false];if(f>=1)return[1,false];var a=f*n,i=Math.floor(a),r=(a-i)/LAUF;return r>=1?[(i+1)/n,false]:[(i+r*r*(3-2*r))/n,true]}
function dauer(felder,je,platz){return Math.max(1,Math.min(felder*je,GANG_MAX,Math.max(1,platz)))}
// Wo ist der Trupp? G = {felder, warte, punkt(s), tuer:[x, y]} aus den echten Gassen oder null (Stadtplan noch nicht da). → {wo, x, y, u (Anteil Gasse 0 Tor bis 1 Tür), geht, r Richtung}
//   wo: 'land' unterwegs, 'tor' wartet am Tor, 'gasse' in den Gassen, 'tuer' vor der Tür, 'haus' drinnen
function lage(b,tick,WX,G){var st=b.st;
 function strecke(x0,y0,x1,y1,t0,t1){var e=klemm((tick-t0)/Math.max(1,t1-t0)),dx=dxW(x0,x1,WX),dy=y1-y0,l=Math.hypot(dx,dy)||1;return{wo:'land',x:(((x0+dx*e)%WX)+WX)%WX,y:y0+dy*e,u:-1,geht:e>0&&e<1&&l>1,r:[dx/l,dy/l]}}
 function gang(u,geht,r){return{wo:'gasse',x:0,y:0,u:u,geht:geht,r:[r,0]}}
 function an(wo,p,u){if(u>=0&&u<1&&G)p=G.punkt(u*G.felder);return{wo:wo,x:p[0],y:p[1],u:u,geht:false,r:[1,0]}}
 var mitte=st===HEIM?[b.x0,b.y0]:[b.x,b.y],tor=G?G.punkt(0):mitte,wart=G?G.warte/G.felder:0,tuer=G?G.tuer:mitte;
 if(st===HIN){if(tick>=b.an)return an('tor',tor,wart);var ein=G?Math.min(G.warte*LEISE,(b.an-b.ab)*.2):0;if(tick>b.an-ein)return gang(wart*(1-(b.an-tick)/ein),true,1);return strecke(b.x0,b.y0,tor[0],tor[1],b.ab,b.an-ein)}
 if(st===WARTET){if(!G)return an('tor',tor,0);var d=dauer(G.felder-G.warte,LEISE,b.nacht-b.an),t0=b.nacht-d;if(tick<t0)return an('tor',tor,wart);if(tick>=b.nacht)return an('tuer',tuer,1);
  var h=husch((tick-t0)/d,Math.max(1,Math.round(G.felder/HUSCH)));return gang(wart+(1-wart)*h[0],h[1],1)}
 if(st===TUER||st===GASSE)return an('tuer',tuer,1);
 if(st===HAUS||st===KAMPF)return an('haus',tuer,1);
 // Heimweg: war er schon in der Stadt (b.N), dann erst durch die Gassen zum Tor. Laut: rennen
 if(b.N&&G){var f=dauer(G.felder,gehoer(b)>=3?RENNT:FORT,(b.an-b.ab)*.5);if(tick<b.ab+f)return gang(1-klemm((tick-b.ab)/f),true,-1);return strecke(tor[0],tor[1],b.x,b.y,b.ab+f,b.an)}
 return strecke(b.x0,b.y0,b.x,b.y,b.ab,b.an)}
// Gehör des Hauses 0 bis 4, wie es von außen gilt
function gehoer(b){var z=b.N&&b.N.z;return Math.max(b.st===KAMPF?3:b.st===GASSE?4:0,z?z.sh?0:z.g|0:0)}
// Licht je Raum: 0 dunkel, 1 schwache Kerze, 2 hell. haus aus dem Trupp oder vorab von nachtziel.js
function licht(b,tick,haus){var R=haus&&haus.raeume||[],n=R.length,L=[],z=b.N&&b.N.z,g=gehoer(b),d=dunkel(tick),h=(tick%TAG)/STD,i;if(d<=0)return R.map(function(){return 0});
 for(i=0;i<n;i++){var w=(R[i].wach||[]).some(function(e){return !(z&&((z.tote||[]).indexOf(e.nr)>=0||(z.fort||[]).indexOf(e.nr)>=0))});
  L.push(w?2:h>=19&&h<22+((i*5+n*3)%7)*.25?2:0)}      // abends sind alle noch auf, zwischen 22:00 und 23:30 geht ein Raum nach dem anderen zu Bett
 if(b.st<TUER||!n)return L;if(g>=3)return L.map(function(){return 2});
 var r=Math.max(0,Math.min(n-1,z&&z.r>=0?z.r:0)),zi=Math.max(0,Math.min(n-1,haus.ziel|0));if(g>=1)L[r]=Math.max(L[r],g);if(g>=2){var q=zi!==r?zi:(r+1)%n;L[q]=Math.max(L[q],1)}return L}
// Raum i von n → Fenster von m: möglichst jeder sein eigenes, über die ganze Front verteilt
function fensterVon(i,n,m){return m<1?-1:n<=m?Math.floor((i+.5)*m/n):i%m}
function zeit(tx,ticks){var h=Math.max(0,ticks)/STD;return h<.75?tx('zeit.std0'):h<1.5?tx('zeit.std1'):h<36?tx('zeit.std',{n:Math.round(h)}):tx('zeit.tag',{n:Math.round(h/24)})}
// Zeilen der Karte (reiner Text). o {name(id)}
function zeilen(b,tick,wo,tx,o){var w={name:b.name,ort:b.ort,zeit:zeit(tx,(b.st===WARTET?b.nacht:b.an)-tick)},g=gehoer(b),R=[tx('titel',w)];
 R.push(tx(b.st===WARTET?wo==='gasse'?'st.2g':'st.2':b.st===HAUS?'st.4.'+g:b.st===HEIM&&!b.ids.length?'st.7leer':'st.'+b.st,w));if(b.st===HEIM&&b.ids.length&&g>=3)R.push(tx('laut'));
 if(b.ids.length)R.push(tx(b.ids.length>1?'leute':'leute1',{n:b.ids.length,namen:b.ids.map(function(i){return o.name(i)||'#'+i}).join(', ')}));return R}
function zurueckGeht(b){return b.st>0&&b.st<=TUER&&!(b.N&&b.N.n>0)}

// ── Hauptkern ──
function start(A){
 var S=A.S,g=A.g,WX=A.WX,T=null,TX=null,tot=false,uhrN=0,letztT=-1,FOLGT=false,KARTE='',HTML='',FRAGT=0,TEILE=[],AUS=[0,0],ausT=0,LETZT=null,U=[1,0],G=null,Gkey='',HF=null,HFT=0,HD=null,HDt=-1,FE=[],FEk='',ALT=null,imB=false,scheint=false,kT=0,RICHT=[],NEU=0;
 var M={ms:0,maxMs:0,teile:0,fern:0,fenster:0,hell:0,dunkel:0,schleier:0,gasse:false,verdeckt:0};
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

 // ── Kleine Bilder, je einmal: Mondwimpel, Punkt, Fenster (Wand 0 fällt nach rechts, Wand 1 steigt), Schein ──
 var Z0={};
 function klein(n){if(Z0[n])return Z0[n];var q,x,y,dun=rgb(24,20,30),blau=rgb(44,52,92),mond=rgb(244,232,180);
  if(n==='wimpel'){q=leinen(12,16);q.fillStyle=dun;q.fillRect(0,0,1,16);q.fillStyle=blau;q.fillRect(1,1,10,7);q.clearRect(9,4,2,1);q.fillStyle=mond;q.fillRect(4,2,2,1);q.fillRect(3,3,2,3);q.fillRect(4,6,2,1);q.fillStyle=dun;q.fillRect(1,8,8,1)}
  else if(n==='punkt'){q=leinen(9,7);q.fillStyle=dun;q.fillRect(0,1,9,6);q.fillRect(1,0,7,7);q.fillStyle=blau;q.fillRect(1,2,2,4);q.fillRect(4,1,2,5);q.fillRect(7,2,1,4)}
  else if(n==='schein'||n==='mond'){q=leinen(64,64);var v=q.createRadialGradient(32,32,2,32,32,32);(n==='mond'?['rgba(120,150,220,.5)','rgba(100,130,210,.3)','rgba(80,110,200,0)']:['rgba(255,190,90,.85)','rgba(255,150,50,.34)','rgba(255,120,30,0)']).forEach(function(f,i){v.addColorStop([0,.35,1][i],f)});q.fillStyle=v;q.fillRect(0,0,64,64)}
  else{var w=+n.charAt(1),st=+n.charAt(2),B=14,Hh=17;q=leinen(B,Hh+B/2+1);var holz=rgb(58,36,20),glas=st===2?rgb(255,214,120):rgb(214,130,50),kern=st===2?rgb(255,242,196):rgb(244,176,84),tief=st===2?rgb(226,140,52):rgb(140,68,28);
   for(x=0;x<B;x++){var s=Math.floor((w?B-1-x:x)/2);q.fillStyle=holz;q.fillRect(x,s,1,Hh);if(x>1&&x<B-2){q.fillStyle=glas;q.fillRect(x,s+2,1,Hh-4);q.fillStyle=tief;q.fillRect(x,s+Hh-4,1,2);if(x>3&&x<B-4){q.fillStyle=kern;q.fillRect(x,s+(st===2?4:8),1,st===2?6:4)}q.fillStyle=holz;q.fillRect(x,s+Math.floor(Hh/2)-1,1,1)}if(x===6||x===7&&st===2&&0){q.fillStyle=holz;q.fillRect(x,s,1,Hh)}}}
  return Z0[n]=q.canvas}

 // ── Meldungen ──
 function meld(m){if(tot)return;if(!m||!m.st){if(T){LETZT=m&&m.letzt||null;T=null;TEILE=[];G=null;HF=HD=null;FE=[];FOLGT=false;daheim();A.plan()}return}
  var alt=T;if(!alt||alt.q!==m.q){G=null;Gkey='';HF=HD=null;HDt=-1;FE=[];FEk='';AUS=[0,0];FRAGT=0;LETZT=null;MAN.clear();RICHT=[];ALT=null}
  if(alt&&alt.st!==m.st&&m.st>TUER)FRAGT=0;T=m;if(m.haus)HD=m.haus;hausFragen();karte();wecken();A.plan()}
 // Das Haus schon vor der Tür (wer ist wach?): einmal je Nacht beim Weltkern (NA1)
 function hausFragen(){var tag=T?Math.floor((T.nacht||naechste(T.an))/TAG):-1;if(!T||T.haus||T.st>WARTET||HDt===tag||!A.kern.leute)return;HDt=tag;var q=T.q;A.kern.leute({frage:'nachthaus',k:T.k,nr:T.nr,tag:tag}).then(function(a){if(T&&T.q===q&&!T.haus&&a&&a.haus&&a.haus.raeume){HD=a.haus;A.plan()}},function(){HDt=-1})}
 // Echte Gassen (stadtleben.js, sobald die Stadt im Bild war) und das Haus im Stadtplan (Bildkern, „Show home“)
 function gassen(){var L=root.AT3STADTLEBEN,h=HD;if(!T||!h||!h.id||!L||!L.gassen)return;var hin=T.st!==HEIM,rx=hin?T.x0:T.x,ry=hin?T.y0:T.y,sx=hin?T.x:T.x0,sy=hin?T.y:T.y0;
  if(G&&G.steht&&G.steht())return;var r=L.gassen(T.k,h,dxW(sx,rx,WX),ry-sy);if(!r)return;if(r.key===Gkey&&G)return;
  var v=G||T.st===HIN&&T.an-A.tick()>3000?null:hier();G=r;Gkey=r.key;M.gasse=true;FEk='';if(v){var n=lageHier();if(n){var dx=dxW(n[0],v[0],WX),dy=v[1]-n[1];if(Math.hypot(dx,dy)<30&&T.st<TUER){AUS=[dx,dy];ausT=performance.now()}}}}
 function hausFeld(){var h=HD,j=performance.now();if(!T||!h||!h.id||HF&&HF.q===T.q||j-HFT<700)return;HFT=j;var q=T.q;A.frage('haus',{k:T.k,hid:h.id,q:h.q|0,n:h.n|0}).then(function(a){if(a&&a.haus&&T&&T.q===q){HF=a.haus;HF.q=q;FEk='';A.plan()}},function(){})}
 // Fenster des Hauses: je Feld der beiden Wände zum Betrachter eins im Erdgeschoss (Mitte 26 Bildpunkte über dem Boden), nicht an der Tür, nicht hinter einem Nachbarhaus
 function fensterBauen(){var k=HF?HF.x+':'+HF.y+':'+Gkey:'';if(k===FEk)return;FEk=k;FE=[];if(!HF)return;var x=HF.x,y=HF.y,w=HF.w,h=HF.h,D=G&&G.feld,i;
  function dazu(wx,wy,wand,fx,fy){if(D&&Math.abs(dxW(fx,D[0],WX))<.6&&Math.abs(fy-D[1])<.6)return;if(G&&G.verdeckt(wx+(wand?.05:0),wy+(wand?0:.05))>18)return;FE.push({x:wx,y:wy,w:wand})}
  for(i=0;i<w;i++)dazu(x+i+.5,y+h,0,x+i+.5,y+h-.5);for(i=h-1;i>=0;i--)dazu(x+w,y+i+.5,1,x+w-.5,y+i+.5);
  if(FE.length>FENSTER)FE=FE.filter(function(e,j){return j%Math.ceil(FE.length/FENSTER)===0})}

 function jetzt(){var f=1-(performance.now()-ausT)/GLEIT_MS;return f>0?[AUS[0]*f,AUS[1]*f]:[0,0]}
 function L0(){return lage(T,A.tick(),WX,G)}
 function lageHier(){var L=L0();if(L.wo==='gasse'){var p=G.punkt(L.u*G.felder);return[p[0],p[1],L]}return[L.x,L.y,L]}
 function hier(){var l=lageHier(),a=jetzt();return[((l[0]+a[0])%WX+WX)%WX,l[1]+a[1],l[2]]}
 // Eigener Zeitgeber: nahe am Bild (oder verfolgt) wird nachgezeichnet, wenn die Uhr läuft; steht der Trupp und brennt Licht, langsamer (Flackern)
 function wecken(){if(!uhrN&&!tot)uhrN=setTimeout(uhr,BILD_MS)}
 function uhr(){uhrN=0;if(tot||!T)return;var ms=RUHE_MS;if(!document.hidden&&!A.cv.hidden){var tk=A.tick(),nah=FOLGT||imB||imBild();if(nah){if(tk!==letztT&&A.laeuft()||jetzt()[0]||jetzt()[1]){A.plan();ms=T.st===HAUS||T.st===KAMPF?LICHT_MS:BILD_MS}else if(scheint){A.plan();ms=LICHT_MS}}letztT=tk;if(KARTE&&performance.now()-kT>1000)karte()}
  uhrN=setTimeout(uhr,ms)}
 function imBild(){if(A.globus())return false;var c=A.cam(),l=hier(),dx=dxW(c.x,l[0],WX),dy=l[1]-c.y,Z=A.zf();return Math.abs((dx-dy)*32)/Z<A.cv.width/2+200&&Math.abs((dx+dy)*16)/Z<A.cv.height/2+500/Z+160}

 // ── Zeichnen ──
 function punkt(x,y,CX,CY,Z,W,H,nah,stadt){var c=A.cam(),h=0;x+=Math.round((c.x-x)/WX)*WX;if(nah){h=stadt&&G?A.hoeheBei(A.umX(Math.floor(G.mitte[0])),Math.floor(G.mitte[1])):A.hoeheBei(A.umX(Math.floor(x)),Math.floor(y));if(h==null)h=c.z}return[((x-y)*32-CX)/Z+W/2,((x+y)*16-h*8-CY)/Z+H/2]}
 function bild(c,x,y,Z,f){f=f||1;g.drawImage(c,Math.round(x),Math.round(y),Math.max(1,Math.round(c.width*f/Z)),Math.max(1,Math.round(c.height*f/Z)))}
 function malen(CX,CY,Z,W,H,lod,nah){TEILE.length=0;M.teile=M.fern=M.fenster=M.hell=M.schleier=M.verdeckt=0;imB=scheint=false;if(!T)return;var t0=performance.now();
  if(nah){gassen();hausFeld();fensterBauen()}
  var tk=A.tick(),l=hier(),L=l[2],m=punkt(l[0],l[1],CX,CY,Z,W,H,nah,L.wo!=='land');
  if(!nah){if(m[0]<-20||m[1]<-20||m[0]>W+20||m[1]>H+20)return;var P=klein('punkt'),w=klein('wimpel'),px=Math.round(m[0]),py=Math.round(m[1]);g.drawImage(P,px-4,py-3);g.drawImage(w,px,py-3-w.height);TEILE.push([m[0],m[1]-5]);M.fern=1;imB=true;M.ms=performance.now()-t0;return}
  var c=A.cam(),ab=Math.hypot(dxW(c.x,l[0],WX),l[1]-c.y),D=dunkel(tk);M.dunkel=D;var sl=D*klemm((FERN-ab)/(FERN-NAH));
  if(sl>.01){schleier(sl,W,H);M.schleier=sl}
  if(sl>.05&&HF)haus(sl,tk,CX,CY,Z,W,H);
  imB=m[0]>-120&&m[1]>-120&&m[0]<W+120&&m[1]<H+160;
  if(!imB){M.ms=performance.now()-t0;return}
  if(L.wo==='haus'){var wi=klein('wimpel'),hm=HF?punkt(HF.x+HF.w/2,HF.y+HF.h/2,CX,CY,Z,W,H,true,true):m,hy=hm[1]-(HF?(HF.w+HF.h)*4+58:40)/Z;g.drawImage(wi,Math.round(hm[0]),Math.round(hy-wi.height));TEILE.push([hm[0]+5,hy-6],[m[0],m[1]-10/Z]);fertig(t0);return}
  leute(l,L,CX,CY,Z,W,H,D);fertig(t0)}
 function fertig(t0){M.ms=performance.now()-t0;if(M.ms>M.maxMs)M.maxMs=M.ms}
 // Nacht über allem, was schon gemalt ist. Liegt die Globuskarte darunter (?gk=1, Kartenstücke fehlen noch), ist die Fläche durchsichtig: dort deckend statt malnehmend
 function schleier(a,W,H){g.save();if(A.unter()){g.fillStyle='rgba(12,18,48,'+(.5*a).toFixed(3)+')'}else{g.globalCompositeOperation='multiply';g.fillStyle='rgb('+[104,120,182].map(function(v){return Math.round(255-(255-v)*a)}).join(',')+')'}g.fillRect(0,0,W,H);g.restore()}
 function haus(a,tk,CX,CY,Z,W,H){var L=licht(T,tk,HD),n=L.length,hell=[],i,t=performance.now(),gh=gehoer(T);if(!n)return;
  for(i=0;i<n;i++){var j=fensterVon(i,n,FE.length);if(L[i]&&j>=0)hell[j]=Math.max(hell[j]||0,L[i])}
  if(gh>=3&&T.st>=TUER)for(i=0;i<FE.length;i++)hell[i]=2;var an=0;M.fenster=FE.length;
  function schein(x,y,b,h,al){g.globalAlpha=al;g.drawImage(klein('schein'),Math.round(x-b/2),Math.round(y-h/2),Math.round(b),Math.round(h))}
  g.save();g.imageSmoothingEnabled=false;
  for(i=0;i<FE.length;i++){if(!hell[i])continue;var e=FE[i],p=punkt(e.x,e.y,CX,CY,Z,W,H,true,true);if(p[0]<-90/Z||p[1]<-60/Z||p[0]>W+90/Z||p[1]>H+90/Z)continue;an++;
   var st=hell[i],fl=.88+.12*Math.sin(t/(st===1?90:170)+i*2.1)*Math.sin(t/61+i),b=klein('w'+e.w+st);g.globalAlpha=Math.min(1,a*1.6);bild(b,p[0]-7/Z,p[1]-(26+12)/Z,Z);
   g.globalCompositeOperation='lighter';var q=st===2?1:.55;schein(p[0],p[1]-26/Z,74*q/Z,66*q/Z,a*.62*fl*q);var o=punkt(e.x+(e.w?1:0),e.y+(e.w?0:1),CX,CY,Z,W,H,true,true);if(!G||!G.haus(e.x+(e.w?.8:0),e.y+(e.w?0:.8)))schein(o[0],o[1],96*q/Z,46*q/Z,a*.5*fl*q);g.globalCompositeOperation='source-over'}
  // Alle Wände verdeckt oder ohne Platz für ein Fenster: Schein über dem Dach, damit man trotzdem sieht, dass jemand wach ist
  if(!FE.length&&L.some(Boolean)){var d=punkt(HF.x+HF.w/2,HF.y+HF.h/2,CX,CY,Z,W,H,true,true);g.globalCompositeOperation='lighter';schein(d[0],d[1]-48/Z,120/Z,70/Z,a*(gh>=3?.8:.45));an=1}
  // Glocke und offene Tür
  if(gh>=4&&T.st>=TUER&&G&&G.verdeckt(G.tuer[0],G.tuer[1])<12){var tp=punkt(G.tuer[0],G.tuer[1],CX,CY,Z,W,H,true,true);g.globalCompositeOperation='lighter';schein(tp[0],tp[1]-6/Z,130/Z,80/Z,a*(.6+.25*Math.sin(t/140)))}
  g.restore();M.hell=an;scheint=an>0}
 function leute(l,L,CX,CY,Z,W,H,D){var ids=T.ids,n=ids.length,t=performance.now(),PL=[],i,K=A.FK,st=L.wo!=='land';if(!n)return;
  if(L.wo==='land'&&L.geht)U=L.r;
  for(i=0;i<n;i++){var x=l[0],y=l[1],r=RICHT[i]||0,geht=L.geht,s,p,q;
   if(L.wo==='gasse'){var hinab=T.st===HEIM;s=L.u*G.felder+(hinab?1:-1)*i*ABST;p=G.punkt(s);q=G.punkt(s+(hinab?-.4:.4));x=p[0]+(l[0]-p[0])*0;y=p[1];var a=jetzt();x+=a[0];y+=a[1];if(Math.abs(q[0]-p[0]-(q[1]-p[1]))>.05)r=q[0]-p[0]-(q[1]-p[1])>0?0:1}
   else if(L.wo==='land'){x-=U[0]*ABST*1.1*i-(-U[1])*.22*(i&1?1:-1);y-=U[1]*ABST*1.1*i-U[0]*.22*(i&1?1:-1);r=U[0]-U[1]>=0?0:1}
   else if(L.wo==='tuer'&&G){p=G.punkt(G.felder-i*ABST);x=p[0];y=p[1];q=G.feld;r=q[0]-x-(q[1]-y)>=0?0:1}
   else{var w=[[0,0],[.75,.35],[-.6,.55],[.25,-.75],[-.7,-.45]][i%5];x+=w[0];y+=w[1];r=w[0]>w[1]?1:0}
   RICHT[i]=r;PL.push({x:x,y:y,r:r,g:geht,id:ids[i],i:i})}
  PL.sort(function(a,b){return dxW(b.x,a.x,WX)+a.y-b.y});NEU=0;var f=Math.floor(t/(L.wo==='gasse'&&T.st!==HEIM?125:105));
  if(D>0){var mp=punkt(l[0],l[1],CX,CY,Z,W,H,true,st),mb=klein('mond');g.save();g.globalCompositeOperation='lighter';g.globalAlpha=(st&&G&&G.verdeckt(l[0],l[1])>=12?.22:.55)*D;g.drawImage(mb,Math.round(mp[0]-120/Z),Math.round(mp[1]-72/Z),Math.round(240/Z),Math.round(130/Z));g.restore()}      // ein Fleck Mondlicht wandert mit, damit man sie in der Gasse findet
  PL.forEach(function(e){var p=punkt(e.x,e.y,CX,CY,Z,W,H,true,st),F=A.fig(e.id),ho=st&&G?Math.round(G.verdeckt(e.x,e.y)/Z):0,vd=A.verdeckt(e.x,e.y,22),x,y;if(ho>0)vd=1;x=Math.round(p[0]);y=Math.round(p[1]);TEILE.push([p[0],p[1]-10/Z]);if(vd)M.verdeckt++;
   g.fillStyle='rgba(8,8,20,.35)';if(ho<=0){var sb=Math.max(2,Math.round(10/Z));g.fillRect(x-(sb>>1),y-Math.max(1,Math.round(1/Z)),sb,Math.max(1,Math.round(3/Z)))}
   if(F){var B=mantel(F,e.id,e.i),sp=e.g?K.gehen+((f+e.i*3)&7):K.stehen,b=Math.max(1,Math.round(K.w/Z)),h=Math.max(1,Math.round(K.h/Z)),duck=!e.g&&L.wo!=='land'?Math.round(2/Z):0;
    var bx=Math.round(p[0]-K.ax/Z),by=Math.round(p[1]-K.ay/Z)+duck;if(ho>0&&ho*Z<12){g.save();g.beginPath();g.rect(bx,by-1,b,y-ho-by+1);g.clip();vd=0}      // nur unten vom Dach davor verdeckt: Oberkörper ganz
    g.drawImage(vd?B.p:B.c,sp*K.w,e.r*K.h,K.w,K.h,bx,by,b,h-duck);if(ho>0&&!vd)g.restore()}
   else{g.fillStyle='#2c283a';g.fillRect(x-Math.round(4/Z),y-Math.round(18/Z),Math.max(2,Math.round(8/Z)),Math.max(3,Math.round(18/Z)))}});
  M.teile=PL.length;var w=klein('wimpel'),v=PL.filter(function(e){return !e.i})[0],vp=punkt(v.x,v.y,CX,CY,Z,W,H,true,st);if(L.wo!=='gasse'||Z>1)g.drawImage(w,Math.round(vp[0]),Math.round(vp[1]-26/Z-w.height))}

 // ── Antippen und Karte (wie suchkarte.js) ──
 function bei(cx,cy){if(!T||!TEILE.length)return false;var r=A.cv.getBoundingClientRect(),f=A.cv.width/(r.width||1),x=(cx-r.left)*f,y=(cy-r.top)*f,w=20*f;if(!TEILE.some(function(p){return Math.hypot(p[0]-x,p[1]-y)<w}))return false;zeige();return true}
 function el(){return document.getElementById('karte')}
 function mein(){return !!KARTE&&root.AT3SPIEL&&root.AT3SPIEL.angetippt===KARTE&&!!document.getElementById('nwKarte')}
 function zeige(){if(!T)return false;KARTE='nacht:'+T.q;FRAGT=0;HTML='';if(root.AT3SPIEL)root.AT3SPIEL.angetippt=KARTE;karte(true);A.plan();return true}
 function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function name(i){var X=root.AT3SPIEL&&root.AT3SPIEL.glad,p=X&&X.per&&X.per[i];return p&&p.name}
 function karte(neu){kT=performance.now();if(!KARTE||!TX)return;if(!neu&&HTML&&!mein()){KARTE='';FRAGT=0;return}var e=el();if(!e||!T)return;
  var Z=zeilen(T,A.tick(),L0().wo,tx,{name:name}),h='<div id="nwKarte"><b>'+esc(Z[0])+'</b><br>'+esc(Z[1])+Z.slice(2).map(function(s){return'<br><span class="leise">'+esc(s)+'</span>'}).join('')+'<br><button type="button" class="knopf klein'+(FOLGT?' an':'')+'" data-nw="folgen">'+esc(tx(FOLGT?'nichtfolgen':'folgen'))+'</button>'+
   (zurueckGeht(T)?' <button type="button" class="knopf klein" data-nw="zurueck">'+esc(tx(FRAGT===2?'zurueck.los':FRAGT?'zurueck.sicher':'zurueck'))+'</button>':'')+'</div>';
  if(h===HTML&&mein())return;HTML=h;e.innerHTML=h;e.querySelectorAll('[data-nw]').forEach(function(b){b.onclick=function(){if(b.dataset.nw==='folgen'){folgen(!FOLGT);return}if(!T||!zurueckGeht(T)||FRAGT===2)return;if(!FRAGT){FRAGT=1;karte();return}FRAGT=2;A.kern.befehl('naHeim',{q:T.q});karte()}})}
 function daheim(){if(!mein()){KARTE='';return}KARTE='';HTML='';var e=el();if(e)e.innerHTML='<b>'+esc(tx(LETZT&&LETZT.heim===0?'daheim.leer':'daheim'))+'</b>'}
 function folgen(an){FOLGT=!!an&&!!T;if(FOLGT){A.folgeAus();letztT=-1;wecken()}karte();A.plan();return FOLGT}
 function folge(){if(FOLGT&&T){var l=hier();A.blick(l[0],l[1])}}
 function ziehen(){if(FOLGT){FOLGT=false;karte()}}
 return{meld:meld,malen:malen,bei:bei,folge:folge,ziehen:ziehen,folgen:folgen,folgt:function(){return FOLGT},zeige:zeige,trupp:function(){return T},ort:function(){return T?hier().slice(0,2):null},wo:function(){return T?L0():null},gasse:function(){return G},haus:function(){return HF},
  fenster:function(){return FE.slice()},licht:function(){return T&&HD?licht(T,A.tick(),HD):[]},liste:function(){return TEILE.map(function(p){return p.slice()})},ende:function(){tot=true;clearTimeout(uhrN)},mess:M}}

var NW={start:start,lage:lage,dunkel:dunkel,husch:husch,dauer:dauer,gehoer:gehoer,licht:licht,fensterVon:fensterVon,zeilen:zeilen,zurueckGeht:zurueckGeht,LEISE:LEISE,GANG_MAX:GANG_MAX};
if(NODE)module.exports=NW;else root.AT3NACHTWEG=NW;
})(typeof window!=='undefined'?window:globalThis);
