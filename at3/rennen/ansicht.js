// WAS DIE DATEI TUT: Zusehen beim Hunderennen (HR4, HUNDERENNEN_FAHRPLAN.md): self.L4RENNEN. Im Spiel lädt es rennen/turnier-ui.js (HR7), dazu die Prüfseite rennen/probe.html.
//  zeige({feld, art, seed, ort, eigene, lauf, titel, tafel, start}) → Promise {order, platz:[je Hund], zeit:[je Hund], foto, abbruch}. Endet mit „Done“ auf der Ergebnistafel (tafel:0 = gleich mit dem Ziel bzw. mit „Just the result“).
//    feld = [{id, name, rasse, seed, besitzer, werte, macke, hp, tempo}] genau wie aus AT3RENNFELD.feld und für AT3RENNWERTE.lauf · art 'dash'|'mile'|'long'|'weight' · seed des Laufs · eigene = ids oder Spurnummern (0–7)
//    vor = function(el, v) (HR7): Die Bühne steht schon und lebt, die Hunde warten in den Kästen, darunter gehört el dem Aufrufer (Vorstellung des Felds). v.zeige(i) hebt einen Hund hervor, v.zu() schließt (Ergebnis {vorher:1}),
//      v.los(feld, soll) → Promise true: rechnet mit Frische und Tempo aus feld, vergleicht mit dem gebuchten Lauf soll = {t:[Sekunden je Bahn], p:[Platz je Bahn]} und startet nur, wenn beides Zahl für Zahl stimmt, sonst false.
//  rechne(feld, art, seed) → derselbe Lauf ohne Bild · gleich(lauf, soll) → stimmt er mit dem gebuchten überein? · hundebild(hund, bahn) → Promise {bild, w, h, ax, ay, steh, trab} ein einzelner Bogen (HR7: Zettel und Tafel)
//    ort = {name, klima:'dorf'|'kueste'|'schnee'|'wueste', zeit:'tag'|'abend'|'nacht'} · lauf = fertiges Ergebnis von AT3RENNWERTE.lauf, sonst rechnet der Hintergrundkern genau dieses Rennen (gleicher Seed, gleiches Ergebnis)
// Zwei Teile in einer Datei wie rennen/rat.js:
//  1. Hintergrundkern (new Worker('rennen/ansicht.js')): rechnet den Lauf mit rennwerte.js, zeichnet je Hund einen Bogen mit dem Zeichner aus 1.0 (hund.js DOG.draw, unverändert: halbe Größe, harte Kanten, Umriss,
//     Startdecke) und für The Dead Weight die Karren aus ludus/karrenbau.js samt Sarg aus demselben Baukasten. Danach ist er wieder weg.
//  2. Ansicht (Hauptkern): zeigt nur fertige Bilder. Stadt aus rennen/stadt.js, Leute aus rennen/publikum.js, Töne aus 1.0 (hunderennen.js SFX nachgebaut, Bellen aus hund-sound.js).
// Jedes Bild rechnet sich allein aus der Rennzeit t: Kamera, Lauftakt, Ansagen, Publikum. Darum zeigt es immer genau das Rennen, das gebucht ist, auch nach Abbruch oder bei doppeltem Tempo.
// The Dead Weight läuft in halbem Tempo (ein Karren mit 17 m/s sähe falsch aus); Uhr und Ergebnis zeigen die echte Rennzeit. Die letzten Meter laufen in Zeitlupe, unter 0,12 s Abstand gibt es ein Fotofinish.
// „Bewegung reduzieren“: nur das Zielbild und das Ergebnis. Notausschalter ?hr4=0 und ?hr=0 (zeige() liefert dann sofort das Ergebnis ohne Bild). Prüfen: tools/hr4-bild.cjs, tests/at3-hr4.cjs.
(function(root){
'use strict';
var D=root.document,Q=root.location&&root.location.search||'',WORKER=!D&&typeof root.importScripts==='function',NODE=typeof module!=='undefined'&&module.exports;
var FPS=30,STRECKE={dash:200,mile:400,long:800,weight:150},PXM=36,SEIL=652,BODEN=1008,FOTO=.12,JACK=['#c8302a','#2f7fc0','#efe9da','#2a2a2a','#e2781e','#7a3f8a','#2e8a3e','#e6c23a'];
function spurY(i){return 712+i*34}
function groesse(i){return 1.2+i*.04}

// ══════ 1. Hintergrundkern ══════
if(WORKER){(function(){var ORIG=root.importScripts,drauf=function(u){return/^([a-z]+:|\/)/.test(u)?u:'../'+u};root.importScripts=function(){return ORIG.apply(root,[].map.call(arguments,drauf))};      // Dateien des Weltkerns nennen ihre Nachbarn ab at3/
 var XH=root.XMLHttpRequest;root.XMLHttpRequest=function(){var x=new XH(),o=x.open;x.open=function(m,u,a){return o.call(x,m,drauf(u),a)};return x};
 function zeichner(){root.window=root;root.MG={s:{},clamp:function(v,a,b){return v<a?a:v>b?b:v},dist:function(a,b){return Math.hypot(a.x-b.x,a.y-b.y)},angle:function(a,b){return Math.atan2(b.y-a.y,b.x-a.x)}};root.importScripts('../hund.js'+Q)}
 root.onmessage=function(e){var d=e.data,t0=root.performance.now();try{if(d.nurBild){zeichner();var nb=bogen(d.nurBild,d.i|0,false,null);root.postMessage({was:'bild',b:nb},[nb.bild]);return}var R=d.lauf;if(!R){root.importScripts('rennen.js'+Q,'rennwerte.js'+Q,'rennfeld.js'+Q);R=root.AT3RENNWERTE.lauf(d.feld,d.art,d.seed)}
   root.postMessage({was:'lauf',lauf:{dist:R.dist,order:R.order,lanes:R.lanes.map(function(l){return{trace:Float32Array.from(l.trace),time:l.time,place:l.place,stumble:l.stumble?1:0,zeichen:l.zeichen||[]}})},ms:Math.round(root.performance.now()-t0)});if(d.nurLauf)return root.postMessage({was:'ende'});
   zeichner();d.feld.forEach(function(h,i){var b=bogen(h,i,d.art==='weight',d.licht);root.postMessage({was:'hund',i:i,b:b},[b.bild])});
   if(d.art==='weight'){root.importScripts('ludus/karrenbau.js'+Q);var K=karren(d.sarg||[],d.licht,d.feld.length);root.postMessage({was:'karren',K:K},K.map(function(k){return k.bild}))}
   root.postMessage({was:'ende',ms:Math.round(root.performance.now()-t0)})}catch(x){root.postMessage({was:'fehler',text:String(x&&x.stack||x)})}};
 var ZIF=['010110010010111','111001111100111','111001011001111','101101111001001','111100111001111','111100111101111','111001010010010','111101111101111'],BW=190,BH=130,FX=95,FY=112;
 function licht(g,w,h,L){if(!L)return;g.globalCompositeOperation='source-atop';g.globalCompositeOperation='multiply';var c=new OffscreenCanvas(w,h),q=c.getContext('2d');q.drawImage(g.canvas,0,0);g.fillStyle='rgb('+L.map(function(v){return Math.round(v*255)}).join(',')+')';g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';g.drawImage(c,0,0);g.globalCompositeOperation='source-over'}
 // Bogen eines Hunds in halber Größe: Galopp 12, Trab 6 (Anlauf, Auslauf, Karren), Stehen 6, Straucheln 6. ax, ay = Fuß im Bild
 function bogen(h,i,zieht,L){var X=root.DOG,T=X.create(h.rasse,h.seed>>>0),a={dog:T,P:X.params(T),id:'hr'+i,g:{dead:false,name:h.name},team:0,mode:'stand',clock:1,duration:1,cyc:0,moveSpeed:0,wounds:[],gore:{},bleed:{},mouthBlood:0,energy:100,hit:0,z:0,spray:[],a:0,down:false,raceStretch:1},k=groesse(i)/2,
   c=new OffscreenCanvas(BW,BH),g=c.getContext('2d',{willReadFrequently:true}),B=[],x0=BW,x1=0,y0=BH,y1=0,F=[],n,kopf=BH;
  for(n=0;n<(zieht?0:12);n++)F.push(['race',n/12,1,n*.05]);for(n=0;n<(zieht?10:6);n++)F.push(['race',n/(zieht?10:6),zieht?.34:.4,n*.06]);for(n=0;n<6;n++)F.push(['stand',.2,1,n*.37]);for(n=0;n<6;n++)F.push(['race',[.05,.3,.5,.62,.8,.95][n],.5,n*.05,[.2,.44,.6,.5,.28,.1][n],[2,6,9,8,4,1][n]]);
  F.forEach(function(f){a.mode=f[0];a.cyc=f[1];a.raceStretch=f[2];a.moveSpeed=f[0]==='race'?200*f[2]:0;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,BW,BH);if(f[4]){g.translate(FX,FY);g.rotate(f[4]);g.translate(-FX,-FY+f[5]*k*.6)}
   X.draw(g,a,FX,FY,k,1,{time:f[3],noShadow:true,pool:false});
   try{var r=X.rig(a,f[3]),LL=r.L,sz=a.P.sz,p=function(x,y){var q=r.body(x,y);return[FX+k*sz*q.x,FY+k*sz*q.y]},P=[p(LL*.2,-5.2),p(LL*.8,-5.4),p(LL*.76,2.4),p(LL*.24,2.6)];g.fillStyle='#24140a';g.beginPath();P.forEach(function(q,j){g[j?'lineTo':'moveTo'](q[0]+[-1,1,1,-1][j]*.8,q[1]+[-1,-1,1,1][j]*.8)});g.fill();g.fillStyle=JACK[i];g.beginPath();P.forEach(function(q,j){g[j?'lineTo':'moveTo'](q[0],q[1])});g.fill();
    var cx=Math.round((P[0][0]+P[1][0]+P[2][0]+P[3][0])/4)-1,cy=Math.round((P[0][1]+P[1][1]+P[2][1]+P[3][1])/4)-2;g.fillStyle=i===2||i===7?'#1a1a1a':'#fff';ZIF[i].split('').forEach(function(z,j){if(z==='1')g.fillRect(cx+j%3,cy+(j/3|0),1,1)})}catch(x){}
   g.setTransform(1,0,0,1,0,0);var im=g.getImageData(0,0,BW,BH),d=im.data,A=new Uint8Array(BW*BH),q,x,y;for(q=0;q<A.length;q++){A[q]=d[q*4+3]>100?1:0;if(A[q]){for(x=0;x<3;x++)d[q*4+x]=Math.min(255,Math.round(d[q*4+x]/10)*10);d[q*4+3]=255}else d[q*4+3]=0}
   for(q=BW;q<A.length-BW;q++)if(!A[q]&&(A[q-1]||A[q+1]||A[q-BW]||A[q+BW])){d[q*4]=34;d[q*4+1]=21;d[q*4+2]=12;d[q*4+3]=255}
   for(q=0;q<A.length;q++)if(d[q*4+3]){x=q%BW;y=(q/BW)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(!f[4]&&f[0]==='race'&&y<kopf)kopf=y}B.push(im)});
  var w=x1-x0+1,hh=y1-y0+1,s=new OffscreenCanvas(w*6,hh*Math.ceil(B.length/6)),sg=s.getContext('2d');B.forEach(function(im,j){sg.putImageData(im,(j%6)*w-x0,Math.floor(j/6)*hh-y0,x0,y0,w,hh)});licht(sg,s.width,s.height,L);
  var gal=zieht?0:12,tr=zieht?10:6,kl=X.BREEDS.filter(function(b){return b.id===T.breed})[0]||{};return{bild:s.transferToImageBitmap(),w:w,h:hh,ax:FX-x0,ay:FY-y0,hoch:FY-kopf,gal:[0,gal],trab:[gal,tr],steh:[gal+tr,6],fall:[gal+tr+6,6],sz:a.P.sz,klang:{id:T.breed,sound:kl.sound||null,kg0:kl.kg0||80,weight:T.weight||80}}}
 // Karren in Feldgröße (ein Bildpunkt je Karrenpunkt), hintere und vordere Lage mit dem Sarg dazwischen; die Räder einzeln in sechs Drehungen. Der Sarg ist ein weiterer Kasten desselben Baukastens
 function karren(SARG,L,N){var K=root.AT3KARRENBAU,rgb=function(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]},aus=[],HOLZ=['#8f5a32','#7a4a2c','#94602f','#6d4a30','#a06a38','#7f5030','#5d4028','#8a6a3a'];
  for(var i=0;i<N;i++){var nr=[5,1,3,2,5,4,3,1][i],ka=function(a0,a1,b0,b1,c0,c1,f,o){return Object.assign({a0:a0,a1:a1,b0:b0,b1:b1,c0:c0,c1:c1,f:rgb(f),s:a0*3+b0*7+c0},o||{})},f=HOLZ[i];
   K.BAU.push({rad:[0,0],r:17,teile:[ka(-30,30,-9,9,27,53,f,{w:'b+',t:String(SARG[i%Math.max(1,SARG.length)]||'EMPTY').replace(/[^AC-IK-PR-WY& ]/g,' '),tf:'#f0e2b8'}),ka(-37,-30,-6,6,27,53,f,{}),ka(30,36,-7,7,27,53,f,{}),ka(-38,37,-10,10,53,57,'#5d3a1e',{l:'h'}),ka(-28,28,-6,6,57,60,'#6b4527',{l:'h'}),ka(-20,-12,9,10.6,34,36,'#c99a30',{w:'b+',eisen:1}),ka(12,20,9,10.6,34,36,'#c99a30',{w:'b+',eisen:1})]});
   var S=K.malKarren(K.BAU.length,0,false);K.BAU.pop();var B=K.malKarren(nr,0,false),bau=K.BAU[nr-1],y0=Math.min(B.oy,S.oy),x0=Math.min(B.ox,S.ox),w=Math.max(B.ox+B.w,S.ox+S.w)-x0,RG=K.RG,h=Math.max(18,B.oy+B.hh)-y0,c=new OffscreenCanvas(w,h+RG*2),g=c.getContext('2d');
   // Fernes Rad, hintere Lage, Sarg, vordere Lage; darunter im Bild sechs nahe Räder
   var r=new OffscreenCanvas(RG,RG);K.radMalen(r,0,0,bau.rad[1],true,bau.r);g.drawImage(r,-x0-RG/2,-y0-bau.r-RG/2-Math.round(15*K.K));g.drawImage(B.h,B.ox-x0,B.oy-y0);g.drawImage(S.h,S.ox-x0,S.oy-y0);g.drawImage(S.v,S.ox-x0,S.oy-y0);g.drawImage(B.v,B.ox-x0,B.oy-y0);
   var rc=new OffscreenCanvas(RG*3,RG*2),rg=rc.getContext('2d');for(var j=0;j<6;j++){K.radMalen(r,0,j/6*Math.PI/(bau.rad[0]===0||bau.rad[0]===4?4:.5),bau.rad[0],false,bau.r);rg.drawImage(r,(j%3)*RG,(j/3|0)*RG)}
   var z=new OffscreenCanvas(Math.max(w,RG*3),h+RG*2),zg=z.getContext('2d');zg.drawImage(c,0,0,w,h,0,0,w,h);zg.drawImage(rc,0,h);licht(zg,z.width,z.height,L);aus.push({bild:z.transferToImageBitmap(),w:w,h:h,ox:x0,oy:y0,RG:RG,r:bau.r,q:Math.round(15*K.K),takt:bau.rad[0]===0||bau.rad[0]===4?Math.PI/4:Math.PI*2})}
  return aus}
 })();return}

// ══════ 2. Rechnen für die Ansicht (auch Node, für Tests) ══════
function ortVon(tr,t){var f=t*FPS-1;if(f<=-1)return 0;var a=Math.floor(f),n=tr.length,u=a<0?0:tr[Math.min(a,n-1)],v=tr[Math.min(a+1,n-1)];return u+(v-u)*(f-a)}
// Stolpern: rennen.js sagt nur, dass es geschah; wann, steht im Lauf selbst (stärkster Einbruch der Geschwindigkeit nach dem Anlauf)
function sturzZeit(l){if(!l.stumble)return null;var tr=l.trace,best=0,wo=null,ende=Math.floor((l.time||99)*FPS)-4,f;for(f=40;f<ende-10&&f+10<tr.length;f++){var v0=tr[f]-tr[f-2],v1=tr[f+10]-tr[f+8],d=(v0-v1)/Math.max(.05,v0);if(d>best){best=d;wo=f}}return wo==null||best<.18?null:wo/FPS}
function rangListe(R,t,S){var i,L=R.lanes.map(function(l,j){return j});for(i=0;i<L.length;i++)S[i]=ortVon(R.lanes[i].trace,t);return L.sort(function(a,b){var x=R.lanes[a],y=R.lanes[b],fa=x.time!=null&&t>=x.time,fb=y.time!=null&&t>=y.time;if(fa||fb)return fa&&fb?x.place-y.place:fa?-1:1;return S[b]-S[a]||a-b})}
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(m,k){return o[k]!=null?o[k]:m})}
// Fahrplan der Ansagen für das ganze Rennen: [{t, a, b, rang}], im Voraus gerechnet. Wichtiges verdrängt Nebensachen, nie zwei Sätze in 2,3 Sekunden
function ansagen(R,F,ich,art,T,TF,seed){var L=[],S=[],zahl={},Z=R.lanes.map(function(l){return l.time}),w=R.order[0],T1=Z[w],T2=Z[R.order[1]],M=R.dist,foto=T2!=null&&T2-T1<FOTO,own=ich.length?ich[0]:-1,tempo=art==='weight'?.5:1;
 function kurz(i){return F[i]?String(F[i].besitzer||'').split(',')[0]||'The owner':''}
 function sag(t,p,G,o){if(G&&G.length)L.push({t:t,p:p,G:G,o:o||{}})}
 // Erst wenn feststeht, was gesagt wird, kommt der Satz dazu: so wiederholt sich keiner, bevor die Liste durch ist, und Namen und Plätze stimmen in dem Augenblick, in dem sie dastehen
 function satz(e){if(!e.G)return e;var o=e.o,r=rangListe(R,Math.max(0,Math.min(T1,e.t+.3)),S),G=e.G;if(G===T.ruhig&&ich.indexOf(r[0])>=0)G=T.ruhigIch;var k=G[0][0],n=zahl[k]=(zahl[k]==null?(seed>>>0)%G.length:zahl[k]+1),z=G[n%G.length];
  o.lead=o.lead||F[r[0]].name;o.zwei=F[r[1]!=null?r[1]:r[0]].name;if(!o.owner)o.owner=kurz(o.i!=null?o.i:r[0]);if(own>=0){o.own=o.own||F[own].name;o.pl=T.platz[r.indexOf(own)]}return{t:e.t,p:e.p,a:fuell(z[0],o),b:fuell(z[1],o)}}
 function platzBei(t){return rangListe(R,Math.min(T1,t),S).indexOf(own)}
 var i,t,vor=-1,meinP=-1,seit=0,neu=-1,neuT=0;
 sag(-4,9,art==='weight'?T.bereitWeight:T.bereit);
 for(i=0;i<2;i++){var h=F[R.order.length>2?(i?ich.length&&ich[0]!==0?0:1:R.order[2]):i];if(i===0&&h&&TF&&TF.ansager&&/^f:/.test(h.id||'')&&TF.ansager.vor[h.id.slice(2)]){var y=fuell(TF.ansager.vor[h.id.slice(2)],{lane:F.indexOf(h)+1}),ky=/^(.*?[.!?])\s+(.*)$/.exec(y);L.push({t:-2,p:8,a:ky?ky[1]:y,b:ky?ky[2]:''})}}
 sag(0,10,art==='weight'?T.losWeight:T.los);
 for(t=1.6;t<T1-.2;t+=.1){var r=rangListe(R,t,S),d=S[r[0]]-S[r[1]];
  if(r[0]!==vor){if(neu!==r[0]){neu=r[0];neuT=t}else if(t-neuT>.45||d>.8){var mein=ich.indexOf(r[0])>=0;if(vor>=0||t>3)sag(t,mein?7:5,mein?T.ichFuehrt:T.fuehrt,{own:F[r[0]].name});vor=r[0];if(mein)meinP=1}}else neu=-1;
  if(own>=0){var p=r.indexOf(own)+1;if(meinP<0)meinP=p;if(p!==meinP){if(!seit)seit=t;if(t-seit>.6){if(p>1&&platzBei(t+.3)===p-1&&platzBei(t+1.8)===p-1)sag(t,4,p<meinP?T.ichVor:T.ichZurueck);meinP=p;seit=0}}else seit=0}}
 R.lanes.forEach(function(l,i){var s=l.sturz;if(s!=null){var mein=ich.indexOf(i)>=0;sag(s+.12,mein?9:8,mein?T.sturzIch:T.sturz,{name:F[i].name,own:mein?F[i].name:null,i:i})}
  (l.zeichen||[]).slice(0,1).forEach(function(z){var x=TF&&TF.ansager&&TF.ansager.macke[z.typ];if(x&&z.t<T1-.5){var k=/^(.*?[.!?])\s+(.*)$/.exec(x);L.push({t:Math.max(1.4,z.t),p:7,a:k?k[1]:x,b:k?k[2]:'',macke:1})}})});
 function bei(m){var t=0;while(t<T1&&Math.max.apply(0,R.lanes.map(function(l){return ortVon(l.trace,t)}))<m)t+=.05;return t}
 sag(bei(M/2),8,T.halb[art]);if(art==='long')[.62,.76].forEach(function(u,i){sag(bei(M*u),6,T.long)});if(art==='weight')[.25,.68].forEach(function(u){sag(bei(M*u),6,T.weightMehr)});
 sag(bei(M-(art==='weight'?30:50)),9,art==='weight'?T.schlussWeight:T.schluss);if(foto||T2-T1<.35)sag(T1-1.1*tempo,9,T.eng);
 var sieg=ich.indexOf(w)>=0,o={lead:F[w].name,own:F[w].name,owner:kurz(w)};if(foto)sag(T1,12,T.foto,o);sag(T1+(foto?1.6*tempo:0),11,sieg?T.siegIch:T.sieg,o);
 for(t=4;t<T1-3;t+=1.7)sag(t,1,own>=0?T.ruhig:T.fuehrt);
 // Auswahl: erst das Wichtige, dann füllen; Abstand in gezeigter Zeit
 var A=[];L.sort(function(a,b){return b.p-a.p||a.t-b.t}).forEach(function(e){var ab=e.p>=9?1.05:e.macke?2.6:2.3;if(A.every(function(x){return Math.abs(x.t-e.t)>=ab*(e.p>=9&&x.p>=9?1:Math.max(1,x.p>=11?1:1))*tempo}))A.push(e)});
 return A.sort(function(a,b){return a.t-b.t}).map(satz)}
var RECHNEN={ortVon:ortVon,sturzZeit:sturzZeit,rangListe:rangListe,ansagen:ansagen,FOTO:FOTO,STRECKE:STRECKE};
if(NODE){module.exports=RECHNEN;return}

// ══════ 3. Ansicht ══════
var AT3=(D.currentScript&&D.currentScript.src||'').replace(/rennen\/[^/]*$/,''),V='?v=5f24f9d9',AUS=/[?&]hr4?=0(&|$)/.test(Q),TX=null,OFFEN=null;
function json(f){return root.fetch(AT3+'sprache/'+f+V).then(function(r){if(!r.ok)throw new Error(f);return r.json()})}
function skript(f,da){return da()?Promise.resolve():new Promise(function(ok,no){var s=D.createElement('script');s.src=AT3+'rennen/'+f+V;s.onload=ok;s.onerror=function(){no(new Error(f))};D.head.appendChild(s)})}
function texte(){return TX?Promise.resolve(TX):Promise.all([json('rennansage-en.json'),json('rennhunde-en.json').catch(function(){return null})]).then(function(a){return TX={T:a[0],F:a[1]}})}
function stil(){return D.getElementById('hr4css')?Promise.resolve():new Promise(function(ok){var l=D.createElement('link');l.id='hr4css';l.rel='stylesheet';l.href=AT3+'rennen/rennen.css'+V;l.onload=l.onerror=ok;D.head.appendChild(l)})}
function ruhig(){return !!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

// ── Töne: dieselben wie auf der Rennbahn in 1.0 (hunderennen.js SFX: Fanfare, Boxen, Menge, Klatschen, Ooh, Pfoten, Hecheln, Fahrtwind), Bellen und Klangkette aus hund-sound.js in einem eigenen kleinen Fenster ──
var STUMM=false;try{STUMM=root.localStorage.getItem('at3-rennton')==='0'}catch(e){}
function toene(klang){var AU=null,a=null,B=null,crowd=null,run=null,cheerT=-9,LAUT=1;
 function start(){if(AU||STUMM)return;root.fetch(AT3+'../hund-sound.js'+V).then(function(r){return r.text()}).then(function(q){if(AU)return;var DOG={BREEDS:klang()};new Function('window','performance',q)({DOG:DOG,MG:{clamp:function(v,a,b){return Math.max(a,Math.min(b,v))}},AudioContext:root.AudioContext||root.webkitAudioContext},root.performance);AU=DOG.audio;if(!AU)return;a=AU.ac();if(!a){AU=null;return}B=AU.bus(a)}).catch(function(){})}
 function an(){return a&&!STUMM&&!D.hidden}
 function tone(f0,f1,dur,g,type,delay){if(!an())return;var t0=a.currentTime+.01+(delay||0),o=a.createOscillator(),e=a.createGain(),f=a.createBiquadFilter();o.type=type||'sawtooth';o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(f1,t0+dur);f.type='lowpass';f.frequency.value=2400;e.gain.setValueAtTime(.0001,t0);e.gain.exponentialRampToValueAtTime(g,t0+.02);e.gain.setValueAtTime(g,t0+dur*.7);e.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(f).connect(e).connect(B.dry);e.connect(B.rev);o.start(t0);o.stop(t0+dur+.05)}
 function noise(dur,freq,g,q,delay){if(!an())return;var t0=a.currentTime+.01+(delay||0),s=a.createBufferSource();s.buffer=AU.noiseBuf(a,dur);var f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;f.Q.value=q||.7;var e=a.createGain();e.gain.setValueAtTime(.0001,t0);e.gain.exponentialRampToValueAtTime(g,t0+Math.min(.08,dur*.2));e.gain.exponentialRampToValueAtTime(.0001,t0+dur);s.connect(f).connect(e).connect(B.dry);e.connect(B.rev);s.start(t0)}
 function menge(v){if(!an())return;if(!crowd){var s=a.createBufferSource();s.buffer=AU.noiseBuf(a,2);s.loop=true;var f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=900;f.Q.value=.6;var e=a.createGain();e.gain.value=.0001;s.connect(f).connect(e).connect(B.dry);e.connect(B.rev);s.start();crowd={s:s,e:e}}crowd.e.gain.setTargetAtTime(Math.max(.0001,v),a.currentTime,.3)}
 var rb=null,cb=null;
 function runBufs(){if(rb)return rb;var sr=a.sampleRate,len=Math.floor(sr*2),paws=new Float32Array(len),pant=new Float32Array(len),wind=new Float32Array(len),seed=7,rn=function(){return(seed=(seed*16807)%2147483647)/2147483647},i,n,tt,P;
  for(var dog=0;dog<5;dog++){P=.25+rn()*.06;var ph=rn()*P,amp=.5+rn()*.5,f=62+rn()*40;for(var st=ph;st<2;st+=P)[[0,1],[.045,.75],[.12,.9],[.16,.7]].forEach(function(q){var t0=Math.floor((st+q[0]+(rn()-.5)*.008)*sr),lp=0;for(i=0;i<sr*.07&&t0+i<len;i++){tt=i/sr;n=rn()*2-1;lp+=(n-lp)*.18;paws[t0+i]+=(Math.sin(2*Math.PI*f*tt)*.6+lp*1.6)*Math.exp(-tt*55)*q[1]*amp*.35}})}
  P=.27;for(st=0;st<2;st+=P){var t0=Math.floor(st*sr),b1=0,b2=0;for(i=0;i<sr*.11&&t0+i<len;i++){n=rn()*2-1;b1+=(n-b1)*.5;b2+=(b1-b2)*.5;pant[t0+i]+=(b1-b2)*Math.pow(Math.sin(Math.PI*i/sr/.11),2)*.5}}
  var lp=0;for(i=0;i<len;i++){n=rn()*2-1;lp+=(n-lp)*.08;wind[i]=(n-lp)*.25*(1+.3*Math.sin(i/sr*2.1))}
  [paws,pant,wind].forEach(function(b){var x=Math.floor(sr*.05);for(i=0;i<x;i++){var f=i/x;b[i]=b[i]*f+b[len-x+i]*(1-f)}});function mk(d){var b=a.createBuffer(1,len,sr);b.getChannelData(0).set(d);return b}return rb={paws:mk(paws),pant:mk(pant),wind:mk(wind)}}
 function lauf(v,nah){if(!an())return;if(!run){var b=runBufs(),mk=function(buf,ziel){var s=a.createBufferSource();s.buffer=buf;s.loop=true;var g=a.createGain();g.gain.value=.0001;s.connect(g).connect(ziel);s.start();return{s:s,g:g}},wf=a.createBiquadFilter();wf.type='highpass';wf.frequency.value=700;wf.connect(B.dry);run={paws:mk(b.paws,B.dry),pant:mk(b.pant,B.dry),wind:mk(b.wind,wf)}}
  var k=Math.min(1,v/16),t=a.currentTime;run.paws.s.playbackRate.setTargetAtTime(.75+.45*k,t,.15);run.paws.g.gain.setTargetAtTime(Math.max(.0001,.55*k),t,.15);run.pant.s.playbackRate.setTargetAtTime(.8+.4*k,t,.2);run.pant.g.gain.setTargetAtTime(Math.max(.0001,.22*nah),t,.2);run.wind.g.gain.setTargetAtTime(Math.max(.0001,.3*k*k),t,.25)}
 function klatsch(g,dur){if(!an())return;if(!cb){var sr=a.sampleRate,len=Math.floor(sr*4),d=new Float32Array(len),sd=11,rn=function(){return(sd=(sd*16807)%2147483647)/2147483647};for(var k=0;k<30;k++){var P=.2+rn()*.12,amp=.3+rn()*.7;for(var st=rn()*P;st<4;st+=P*(.9+rn()*.2)){var t1=Math.floor(st*sr),pr=0;for(var i=0;i<sr*.012&&t1+i<len;i++){var n=rn()*2-1;d[t1+i]+=(n-pr)*Math.exp(-i/sr*420)*amp*.18;pr=n}}}cb=a.createBuffer(1,len,sr);cb.getChannelData(0).set(d)}
  var s=a.createBufferSource();s.buffer=cb;s.playbackRate.value=.92+Math.random()*.16;var e=a.createGain(),t0=a.currentTime+.02;e.gain.setValueAtTime(.0001,t0);e.gain.exponentialRampToValueAtTime(g*.55,t0+.35);e.gain.setValueAtTime(g*.55,t0+Math.max(.4,dur-1.2));e.gain.exponentialRampToValueAtTime(.0001,t0+dur);s.connect(e).connect(B.dry);e.connect(B.rev);s.start(t0,Math.random()*1.5);s.stop(t0+dur+.1)}
 function roar(g,dur){noise(dur,700,g,.5);noise(dur*.8,1600,g*.5,.6,.1)}
 return{start:start,menge:menge,lauf:lauf,klatsch:klatsch,roar:roar,fanfare:function(){[[392,0],[523,.18],[659,.36],[784,.54],[659,.86],[784,1.02]].forEach(function(f,i){tone(f[0],f[0]*1.01,i===5?.7:.2,.13,'sawtooth',f[1])})},boxen:function(){noise(.18,900,.5,1.2);noise(.25,300,.4,.8,.03);tone(880,880,.5,.12,'square')},piep:function(){tone(440,440,.16,.12,'square')},
  jubel:function(g){var n=root.performance.now()/1000;if(n-cheerT<1.1)return;cheerT=n;roar(.18*g+.08,1.6+g);klatsch(.35+.4*g,1.8+g*1.5)},
  ooh:function(g){if(!an())return;var t0=a.currentTime+.02,s=a.createBufferSource(),f1=a.createBiquadFilter(),f2=a.createBiquadFilter(),e=a.createGain();s.buffer=AU.noiseBuf(a,1.6);f1.type=f2.type='bandpass';f1.frequency.setValueAtTime(420,t0);f1.frequency.linearRampToValueAtTime(330,t0+1.4);f1.Q.value=6;f2.frequency.value=820;f2.Q.value=8;e.gain.setValueAtTime(.0001,t0);e.gain.exponentialRampToValueAtTime(g*.9,t0+.25);e.gain.exponentialRampToValueAtTime(.0001,t0+1.5);s.connect(f1).connect(e);s.connect(f2).connect(e);e.connect(B.dry);e.connect(B.rev);s.start(t0);s.stop(t0+1.6)},
  bell:function(k,v){if(!an()||!k)return;try{AU.playFor('bark',{breed:k.id,weight:k.weight},v)}catch(e){}},
  leise:function(){try{if(crowd)crowd.e.gain.setTargetAtTime(.0001,a.currentTime,.2);if(run)['paws','pant','wind'].forEach(function(k){run[k].g.gain.setTargetAtTime(.0001,a.currentTime,.2)})}catch(e){}},laeuft:function(){return !!a&&!STUMM},
  aus:function(){var x=a;a=null;AU=AU||1;if(x)setTimeout(function(){try{x.close()}catch(e){}},900);if(crowd&&x)try{crowd.e.gain.setTargetAtTime(.0001,x.currentTime,.2)}catch(e){}if(run&&x)['paws','pant','wind'].forEach(function(k){try{run[k].g.gain.setTargetAtTime(.0001,x.currentTime,.15)}catch(e){}})}}}

function zeige(o){if(OFFEN)OFFEN.schluss(true);o=o||{};var feld=(o.feld||[]).slice(0,8).map(function(h){return{id:String(h.id),name:h.name,rasse:h.rasse,seed:h.seed>>>0,besitzer:h.besitzer||'',werte:h.werte,macke:h.macke||null,hp:h.hp,tempo:h.tempo}}),art=STRECKE[o.art]?o.art:'mile',seed=o.seed>>>0,ich=(o.eigene||[]).map(function(e){return typeof e==='number'?e:feld.findIndex(function(h){return h.id===String(e)})}).filter(function(i){return i>=0&&i<feld.length});
 var HR={feld:feld,ich:ich,art:art,M:STRECKE[art]},EL=null,cv=null,g=null,R=null,BUEHNE=null,LEUTE=null,TON=null,KERN=null,HUNDE=[],KARREN=null,AN=[],T=null,raf=0,weg=false,fertig,abbruch=0,t=-4,tempo=o.tempo===2?2:1,W=780,H=1000,Y0=0,SK=2,T1=0,ENDE=0,foto=false,bereit=false,letzt=0,S=[],RG=[],still=ruhig(),gesagt=null,laut={},GEMESSEN={n:0,sum:0,max:0,l:[]},halt=false,fotoAuf=0,tafel=false,gebellt=0,VORHER=!!o.vor,RUH=VORHER?0:null,ZEIG=-1,klar,KLAR=new Promise(function(ok){klar=ok}),startet=false;
 var P=new Promise(function(ok){fertig=ok});
 function ergebnis(){return R?{order:R.order.slice(),platz:R.lanes.map(function(l){return l.place}),zeit:R.lanes.map(function(l){return l.time}),foto:foto,abbruch:!!abbruch}:null}
 function schluss(ab){if(weg)return;weg=true;if(ab)abbruch=1;OFFEN=null;if(raf)root.cancelAnimationFrame(raf);root.removeEventListener('resize',mass);D.removeEventListener('keydown',taste,true);D.removeEventListener('visibilitychange',sicht);if(KERN)KERN.terminate();if(TON)TON.aus();if(BUEHNE)BUEHNE.frei();if(LEUTE)LEUTE.frei();HUNDE.forEach(function(h){if(h&&h.bild.close)h.bild.close()});HUNDE=[];if(KARREN)KARREN.forEach(function(k){k.bild.close()});KARREN=null;if(cv)cv.width=cv.height=1;if(EL)EL.remove();EL=null;
  if(VORHER){fertig({vorher:1});return}
  if(R||!ab)fertig(ergebnis());else nurRechnen(feld,art,seed,o.lauf).then(function(r){R=r;fertig(ergebnis())},function(){fertig(null)})}
 HR.schluss=schluss;OFFEN=HR;
 if(AUS){nurRechnen(feld,art,seed,o.lauf).then(function(r){lese(r);weg=true;OFFEN=null;fertig(ergebnis())},function(){OFFEN=null;fertig(null)});return P}
 function lese(r){R=r;R.lanes.forEach(function(l){l.sturz=sturzZeit(l)});T1=R.lanes[R.order[0]].time;var T2=R.order.length>1?R.lanes[R.order[1]].time:99;foto=T2-T1<FOTO;var mein=ich.length?Math.min.apply(0,ich.map(function(i){return R.lanes[i].time||T1})):T1;ENDE=Math.max(T1+3.4,Math.min(mein,T1+9)+1.6)}

 // ── Aufbau der Seite ──
 function seite(){var N=T.arten[art],u=T.ui;EL=D.createElement('div');EL.id='hr4';EL.setAttribute('role','dialog');EL.setAttribute('aria-label',N[0]);
  EL.innerHTML='<header><h1>'+esc(o.titel||N[0])+'</h1><span class="uhr">'+esc(u.bereit)+'</span><button type="button" class="kn ton" data-tu="ton" aria-label="'+esc(STUMM?u.tonAus:u.ton)+'"><i class="lp'+(STUMM?' aus':'')+'"></i></button><button type="button" class="kn zu" data-tu="zu" aria-label="'+esc(u.zu)+'">×</button></header>'+
   '<div class="bu"><canvas></canvas><div class="weit"></div><div class="mein"></div><div class="laden"><p>'+esc(u.laden[seed%u.laden.length])+'</p><i></i></div></div>'+
   '<div class="re"><div class="an" aria-live="polite"><b></b><span></span></div><div class="bahn"></div><div class="rang"></div><div class="fu"><button type="button" class="kn" data-tu="tempo">'+esc(tempo===2?u.doppelt:u.einfach)+'</button><button type="button" class="kn rot" data-tu="ergebnis">'+esc(u.ergebnis)+'</button></div></div>';
  (o.in||D.body).appendChild(EL);if(VORHER){EL.classList.add('vor');var vo=D.createElement('div');vo.className='vo';EL.appendChild(vo);o.vor(vo,{los:los,zu:function(){schluss(true)},zeige:function(i){ZEIG=i;if(still&&bereit)male(t)}})}cv=EL.querySelector('canvas');g=cv.getContext('2d',{alpha:false});
  EL.querySelector('.bahn').innerHTML=feld.map(function(h,i){return'<i class="'+(ich.indexOf(i)>=0?'ich':'')+'" style="background:'+JACK[i]+'"></i>'}).join('');
  EL.querySelector('.rang').innerHTML=feld.map(function(h,i){return'<div class="'+(ich.indexOf(i)>=0?'ich':'')+'"><span class="pl">'+(i+1)+'</span>'+nummer(i)+'<span class="na">'+esc(h.name)+'</span></div>'}).join('');
  EL.addEventListener('click',klick);D.addEventListener('keydown',taste,true);root.addEventListener('resize',mass);D.addEventListener('visibilitychange',sicht);EL.tabIndex=-1;EL.focus({preventScroll:true});mass()}
 function nummer(i){return'<span class="nr" style="background:'+JACK[i]+';color:'+(i===2||i===7?'#1a1a1a':'#fff')+'">'+(i+1)+'</span>'}
 function mass(){if(!EL)return;var b=EL.querySelector('.bu'),w=b.clientWidth,h=b.clientHeight;SK=(root.devicePixelRatio||1)>=1.5?2:1;W=Math.max(320,Math.round(w*SK/2)*2);H=Math.max(300,Math.round(h*SK/2)*2);if(H>BODEN){SK=SK*BODEN/H;H=BODEN;W=Math.round(w*SK/2)*2}
  Y0=(BODEN-H)&~1;cv.width=W;cv.height=H;raster();if(bereit)male(t)}
 function raster(){var r=EL.querySelector('.rang'),n=feld.length,quer=getComputedStyle(r).getPropertyValue('--spalten').trim()==='1';HR.quer=quer;RG=[];reihen(rangListe(R||{lanes:feld.map(function(){return{trace:[0],time:null,place:0}})},-1,S),true)}
 function reihen(L,sofort){var r=EL.querySelector('.rang'),K=r.children,n=feld.length,halb=HR.quer?n:Math.ceil(n/2);for(var p=0;p<n;p++){var i=L[p];if(RG[p]===i&&!sofort)continue;var e=K[i];e.style.transform='translate('+(p>=halb?'calc(100% + 3px)':'0')+','+(100*(p%halb))+'%)';e.firstChild.textContent=p+1}RG=L.slice()}
 function klick(e){var b=e.target.closest('[data-tu]'),tu=b&&b.getAttribute('data-tu');if(TON)TON.start();
  if(VORHER){if(tu==='zu')schluss(true);else if(tu==='ton')tonUm(b);return}
  if(tu==='ergebnis'||tu==='zu'){if(tafel||o.tafel===0){schluss(!tafel&&t<ENDE);return}if(t<ENDE)abbruch=1;ergebnisTafel()}
  else if(tu==='fertig')schluss();
  else if(tu==='tempo'){tempo=tempo===1?2:1;b.textContent=tempo===2?T.ui.doppelt:T.ui.einfach}
  else if(tu==='ton')tonUm(b);
  else if(e.target===cv&&bereit){var r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height,L=lage(t),i,b2=null;for(i=0;i<feld.length;i++){var X=S[i]*PXM-L.cam,Y=spurY(i)-Y0;if(Math.abs(x-X)<80&&y<Y+16&&y>Y-60)b2=i}
   if(b2!=null){var q=T.tipp[(b2+Math.floor(t+9))%T.tipp.length],B=String(feld[b2].besitzer||'').split(',')[0]||T.ui.dein.toLowerCase(),z=fuell(q,{lane:b2+1,name:feld[b2].name,owner:B});gesagt={a:feld[b2].name,b:z,bis:t+2.4};ansage()}else LEUTE.antippen(x,y,L)}}
 function tonUm(b){STUMM=!STUMM;try{root.localStorage.setItem('at3-rennton',STUMM?'0':'1')}catch(x){}b.setAttribute('aria-label',STUMM?T.ui.tonAus:T.ui.ton);b.firstChild.className='lp'+(STUMM?' aus':'');if(TON){if(STUMM)TON.leise();else TON.start()}}
 function taste(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(VORHER)schluss(true);else if(tafel)schluss();else{if(t<ENDE)abbruch=1;if(R&&o.tafel!==0)ergebnisTafel();else schluss(true)}}}
 function sicht(){letzt=0;if(D.hidden&&TON)TON.leise()}

 // ── Lage der Kamera: folgt der Spitze und dem eigenen Hund; der eigene bleibt immer im Bild. Nur aus der Zeit gerechnet ──
 function kamera(t){var i,s=[],M=HR.M;for(i=0;i<feld.length;i++)s.push(ortVon(R.lanes[i].trace,t));var L=s.slice().sort(function(a,b){return b-a}),lang=art==='weight'?-90:40,m;
  if(ich.length){m=(L[0]*2+s[ich[0]]*1.4+L[Math.min(4,L.length-1)])/4.4}else m=(L[0]*2+L[Math.min(4,L.length-1)])/3;m=Math.min(M+2.5,m)*PXM+lang;
  if(ich.length){var e=s[ich[0]]*PXM,rl=art==='weight'?300:120;m=Math.min(e+W/2-rl,Math.max(e-W/2+150,m));var vorn=Math.min(M+2,L[0])*PXM;/* Zieleinlauf: die Linie bleibt im Bild */if(L[0]>=M)m=Math.max(m,Math.min(e+W/2-rl,M*PXM+lang-W*.1))}
  return Math.round(m-W/2)&~1}
 var LG={};
 function lage(t){var i;for(i=0;i<feld.length;i++)S[i]=ortVon(R.lanes[i].trace,t);var f=Math.max.apply(0,S.slice(0,feld.length)),kam=kamera(t);LG.cam=kam;LG.W=W;LG.H=H;LG.y0=Y0;LG.t=RUH!=null?RUH:t;LG.front=f*PXM;LG.phase=t<0?0:t<T1?1:2;LG.stuerze=RUH!=null?[]:HR.stuerze;LG.ziel=HR.M*PXM;LG.sieg=T1;LG.still=still;LG.seed=seed%1e9;LG.oben=Math.max(8,60*SK/2-0);LG.camBei=function(q){return kamera(Math.max(-4,Math.min(ENDE,q)))};return LG}
 function kachel(b,f,x,y){g.drawImage(b.bild,(f%6)*b.w,Math.floor(f/6)*b.h,b.w,b.h,(Math.round(x/2)-b.ax)*2,(Math.round(y/2)-b.ay)*2,b.w*2,b.h*2)}
 function hash(n){return root.L4RENNSTADT.hash(n|0)}
 function male(t){var L=lage(t),cam=L.cam,i,x,y,M=HR.M,yS=SEIL-Y0,zx=M*PXM-cam;BUEHNE.voraus(L.front);BUEHNE.male(g,cam,W,Y0,H,still?0:L.t);LEUTE.hinten(g,L);
  // Meterschilder am Seil
  for(i=50;i<M;i+=50){x=i*PXM-cam;if(x>-90&&x<W+90){var c=HR.meter[i];g.fillStyle='#24140a';g.fillRect((x&~1)-4,yS-70,8,84);g.fillStyle='#825d3a';g.fillRect((x&~1)-2,yS-70,4,82);LEUTE.ganz(g,c,x-c.width,yS-76-c.height)}}
  if(zx>-300&&zx<W+300){LEUTE.ziel(g,zx,Y0);for(y=0;y<17;y++)for(i=0;i<3;i++){g.fillStyle=(y+i)%2?'#f7f0de':'#24140a';g.fillRect((zx+i*10+y*1.5)&~1,yS+36+y*18,10,18)}}
  LEUTE.boden(g,L);
  // Startkästen, bei The Dead Weight nur eine Schnur
  if(-cam>-320&&-cam<W+200){var auf=Math.min(1,Math.max(0,t*4));for(i=0;i<feld.length;i++){y=spurY(i)-Y0;x=(-cam+72+i*2)&~1;if(art==='weight'){if(auf<1){g.fillStyle='#24140a';g.fillRect(x+20,y-40+auf*40,2,40)}continue}
    g.fillStyle='#24140a';g.fillRect(x-150,y-38,150,12);g.fillStyle='#7a5632';g.fillRect(x-148,y-36,146,8);g.fillStyle='#a07a4c';g.fillRect(x-148,y-36,146,2);g.fillStyle='#5d4028';for(var k=0;k<5;k++)g.fillRect(x-140+k*29+(hash(i*5+k)*12&~1),y-32,8+(hash(i+k*3)*8&~1),2);      // Bande zwischen den Spuren
    g.fillStyle='#24140a';g.fillRect(x-156,y-58,12,62);g.fillStyle='#68482c';g.fillRect(x-154,y-56,8,58);g.fillStyle='#8a6440';g.fillRect(x-154,y-56,2,58);g.fillStyle='#4d361f';g.fillRect(x-150,y-44,2,12)}}
  // Hase aus Holz am Seil; nach dem Ziel fährt er gegen den Pfosten und verliert den Kopf
  var spitze=L.front/PXM,ha=art==='weight'?7:5.5,hs=t>0?Math.min(M+11,Math.max(spitze+ha+Math.sin(t*3)*.5,Math.min(M+11,t*(art==='weight'?18:12.6)))):4+Math.sin(t*2)*.1;if(art==='weight')hs=Math.min(M+11,spitze+ha+Math.sin(t*3)*.4);x=hs*PXM-cam;if(x>-80&&x<W+80){var kap=hs>=M+11?1:0;g.fillStyle='#24140a';g.fillRect(x,yS+40,W-x+80,2);if(kap&&HR.krach==null){var q=T1;while(q>0&&ortVon(R.lanes[R.order[0]].trace,q)+ha<M+11&&q<T1+6)q+=.05;HR.krach=q}LEUTE.hase(g,x,yS+46,still?0:L.t,kap?Math.max(.01,(t-HR.krach)*2.4):0)}
  for(i=0;i<feld.length;i++)hund(i,t,S[i]*PXM-cam,spurY(i)-Y0);
  // HR7 Vorstellung: ein Schild mit dem Namen über dem Hund, von dem gerade die Rede ist
  if(RUH!=null&&ZEIG>=0&&HUNDE[ZEIG]){HR.namen=HR.namen||{};var ns=HR.namen[ZEIG]||(HR.namen[ZEIG]=LEUTE.schild([feld[ZEIG].name.toUpperCase()],{f:JACK[ZEIG],c:ZEIG===2||ZEIG===7?'#1a1a1a':'#fff4d8'})),nx=Math.round(S[ZEIG]*PXM-cam)&~1,ny=Math.max(6,spurY(ZEIG)-Y0-HUNDE[ZEIG].hoch*2-(ich.indexOf(ZEIG)>=0?56:40)+(still?0:Math.round(Math.sin(RUH*4))*2));g.fillStyle='#24140a';g.fillRect(nx-4,ny+ns.height*2-4,8,18);g.fillStyle='#825d3a';g.fillRect(nx-2,ny+ns.height*2-4,4,16);LEUTE.ganz(g,ns,Math.max(6,Math.min(W-ns.width*2-6,nx-ns.width)),ny)}
  if(zx>-300&&zx<W+300)LEUTE.zielVorn(g,zx,Y0);LEUTE.vorn(g,L)}
 function hund(i,t,x,y){var B=HUNDE[i],l=R.lanes[i],v,f,q,lang=B&&B.w||60;if(x<-lang*2-(KARREN?260:60)||x>W+lang*2)return;v=Math.max(0,(ortVon(l.trace,t+.05)-ortVon(l.trace,t-.05))/.1);if(!B)return;var lauf=v>(KARREN?1:1.2)&&t>0,sw=Math.round(44*B.sz*groesse(i)),sturz=l.sturz,faellt=sturz!=null&&t>=sturz-.04&&t<sturz+.72,cyc=S[i]/((2.4+1.8*B.sz)*(KARREN?.62:1))+hash(i*7+1);cyc-=Math.floor(cyc);
  // Schatten
  x=Math.round(x)&~1;y&=~1;if(ich.indexOf(i)>=0&&!HR.ohneMarke){g.fillStyle='#1c527c';g.fillRect(x-sw+4,y-10,2*sw-8,18);g.fillRect(x-sw-6,y-6,2*sw+12,10);g.fillStyle='#4fa8e8';g.fillRect(x-sw+4,y-8,2*sw-8,14);g.fillRect(x-sw-4,y-4,2*sw+8,6);g.fillStyle='#b8935c';g.fillRect(x-sw+8,y-4,2*sw-16,6)}g.fillStyle='rgba(40,24,10,.32)';g.fillRect(x-sw+8,y-6,2*sw-16,2);g.fillRect(x-sw,y-4,2*sw,6);g.fillRect(x-sw+8,y+2,2*sw-16,2);
  var KA=KARREN&&KARREN[i];if(KA)karren(KA,i,t,x,y,B,lauf);
  if(lauf&&!still){var n=KARREN?7:v>9?10:6;for(q=0;q<n;q++){var u=t*2.6+q/n+i*.13,al=u-Math.floor(u),z=hash(q*31+i*7+Math.floor(u)*97);if(al>.35+z*.65)continue;var gr=(4+al*16*z)&~1;g.fillStyle=['#e3c68e','#d6b67b','#b8935c','#a5814f'][Math.floor(z*4)];g.fillRect((x-(KA?230:sw*.8)-al*(70+v*7)*(.5+z))&~1,(y-4-al*32*z)&~1,gr+2,gr)}
   if(v>11&&!KARREN){g.fillStyle='rgba(255,248,232,.5)';for(q=0;q<3;q++)g.fillRect((x-sw-26-hash(q+Math.floor(t*12)*3+i)*50)&~1,(y-16-q*14)&~1,(18+v*1.6)&~1,2)}}
  if(faellt){q=Math.min(5,Math.floor((t-sturz+.04)/.76*6));f=B.fall[0]+q;for(var j=0;j<12&&!still;j++){var e=t-sturz,z2=hash(j*17+i);g.fillStyle=['#e3c68e','#b8935c','#d6b67b'][j%3];g.fillRect((x+30+(z2-.3)*150*Math.min(1,e*3))&~1,(y-Math.max(0,Math.sin(Math.min(1,e*1.5)*3.14))*(20+50*hash(j*5+i)))&~1,8-((j&1)<<1),6)}}
  else if(lauf)f=v>8&&B.gal[1]?B.gal[0]+Math.floor(cyc*B.gal[1]):B.trab[0]+Math.floor(cyc*B.trab[1]);else f=B.steh[0]+(still?0:Math.floor((LG.t+9)*3.2+i*1.7)%B.steh[1]);
  kachel(B,f,x,y);
  // Klappe vor dem Hund, hebt sich beim Start
  if(!KARREN&&-(S[i]*PXM-x)>-400){var k=(x-S[i]*PXM),bx=(Math.round(-LG.cam)+72+i*2)&~1,auf=Math.min(1,Math.max(0,t*4));if(bx>-20&&bx<W+20&&t<9){g.fillStyle='#24140a';g.fillRect(bx,y-64-36*auf,12,48);g.fillStyle='#9b744b';g.fillRect(bx+2,y-62-36*auf,8,44);g.fillStyle='#c39a66';g.fillRect(bx+2,y-62-36*auf,2,44);g.fillStyle=JACK[i];g.fillRect(bx+2,y-62-36*auf,8,14);g.fillStyle='#24140a';g.fillRect(bx,y-66,4,68)}}
  if(faellt&&HR.autsch)LEUTE.ganz(g,HR.autsch,x-HR.autsch.width-(ich.indexOf(i)>=0?46:0),y-B.hoch*2-50);
  if(ich.indexOf(i)>=0&&!HR.ohneMarke){var ty=(y-B.hoch*2-12+(still?0:Math.round(Math.sin(LG.t*6))*2))&~1;[[0,16],[2,12],[4,8],[6,4]].forEach(function(e){g.fillStyle='#24140a';g.fillRect(x-e[1]-4,ty+e[0]*1.5-2,2*e[1]+8,8)});[[0,16],[2,12],[4,8],[6,4]].forEach(function(e,n){g.fillStyle=n?'#4fa8e8':'#a8dcff';g.fillRect(x-e[1],ty+e[0]*1.5,2*e[1],3)})}}
 function karren(K,i,t,x,y,B,lauf){var ax=x-Math.round(B.ax*2*.82)-96,ru=lauf&&!still?Math.round(Math.abs(Math.sin(S[i]*1.9+i))*2):0,j;g.fillStyle='rgba(40,24,10,.32)';g.fillRect(ax-52,y-6,108,8);g.fillRect(ax-40,y+2,84,2);
  g.drawImage(K.bild,0,0,K.w,K.h,ax+K.ox,y+K.oy-ru,K.w,K.h);var dr=S[i]*PXM/K.r;j=Math.floor(((dr%K.takt)+K.takt)%K.takt/K.takt*6)%6;g.drawImage(K.bild,(j%3)*K.RG,K.h+(j/3|0)*K.RG,K.RG,K.RG,ax-K.RG/2,y-K.r-K.RG/2+K.q-8,K.RG,K.RG);
  // Zugstränge vom Querholz zum Hund
  var x1=ax+86,y1=y-20-ru,x2=x+Math.round(B.w*.2),y2=y-Math.round(B.ay*.95),n=Math.max(6,Math.round((x2-x1)/4)),q;for(q=0;q<=n;q++){var u=q/n,X=Math.round(x1+(x2-x1)*u)&~1,Y=Math.round(y1+(y2-y1)*u+Math.sin(u*Math.PI)*(lauf?1:6))&~1;g.fillStyle='#24140a';g.fillRect(X,Y,4,4);g.fillStyle=q%3?'#c9a562':'#8f6a36';g.fillRect(X,Y,4,2)}}

 // ── Anzeige neben dem Bild ──
 function ansage(){var e=EL.querySelector('.an'),A=null,i;for(i=0;i<AN.length&&AN[i].t<=t+.001;i++)A=AN[i];if(gesagt&&t<gesagt.bis&&t>=gesagt.bis-2.5)A=gesagt;if(!A||HR.steht===A)return;HR.steht=A;e.firstChild.textContent=A.a;e.lastChild.textContent=A.b;var kl='an'+(A.a.length+A.b.length>84||A.b.length>78?' lang':'');e.className=kl;if(!still){void e.offsetWidth;e.className=kl+' neu'}}
 function anzeige(){var L=rangListe(R,Math.max(0,t),S),M=HR.M,fr=Math.max.apply(0,S.slice(0,feld.length)),u=EL.querySelector('.uhr'),b=EL.querySelector('.bahn').children,i;
  var uz=t<0?T.ui.bereit:fuell(T.ui.zeit,{s:Math.min(t,T1).toFixed(1)});if(u.textContent!==uz)u.textContent=uz;reihen(L);
  for(i=0;i<feld.length;i++)b[i].style.transform='translateX('+(Math.min(1,S[i]/M)*(HR.bahnW||0)).toFixed(1)+'px)';
  var w=EL.querySelector('.weit'),wt=(o.runde?o.runde+' · ':'')+(fr>=M?T.ui.ziel:fuell(T.ui.noch,{m:Math.max(0,Math.ceil(M-fr))}));if(w.textContent!==wt)w.textContent=wt;
  if(ich.length){var m=EL.querySelector('.mein'),p=L.indexOf(ich[0]),r=L[0]===ich[0]?0:S[L[0]]-S[ich[0]],mt=t<=0?fuell(T.ui.spur,{n:ich[0]+1}):T.kurz[p]+(r>=1&&t>1&&t<T1?' −'+Math.round(r)+' m':'');if(m._t!==mt){m._t=mt;m.innerHTML='<small>'+esc(T.ui.dein)+'</small>'+esc(mt)}}ansage()}
 function klaenge(v){if(!TON||!TON.laeuft())return;function einmal(k,b,f){if(b&&!laut[k]){laut[k]=1;f()}}einmal('fan',t>-3.7,TON.fanfare);[-2.1,-1.4,-.7].forEach(function(x){einmal('p'+x,t>x&&t<0,TON.piep)});einmal('los',t>0&&t<1.5,function(){TON.boxen();TON.roar(.3,2.6);TON.klatsch(.5,3)});
  R.lanes.forEach(function(l,i){if(l.sturz!=null)einmal('s'+i,t>=l.sturz&&t<l.sturz+1,function(){TON.ooh(ich.indexOf(i)>=0?.6:.4)})});AN.forEach(function(a,i){if(a.p===7||a.p===5)einmal('a'+i,t>=a.t&&t<a.t+1&&t<T1,function(){TON.jubel(a.p===7?.6:.4)})});
  einmal('ziel',t>=T1-3&&t<T1,function(){TON.roar(.35,3);TON.klatsch(.7,4)});einmal('sieg',t>=T1&&t<T1+2,function(){TON.roar(.45,3.5);TON.klatsch(1,6)});
  TON.menge(t<0?.04:t<T1?.06+Math.min(1,t/T1)*.08:.13);TON.lauf(t>0&&t<ENDE?v:0,t>0&&t<T1?.6:0);if(t>gebellt){gebellt=t+(t<0?1.6:t<T1?6:2.4)*(.7+Math.random()*.8);var h=HUNDE[Math.floor(Math.random()*feld.length)];if(h)TON.bell(h.klang,t<0||t>T1?.45:.3)}}

 // ── Lauf der Zeit ──
 function rate(t){var r=art==='weight'?.5:1;if(t>=T1-.55&&t<T1+.3)r*=.35;return r}
 function schritt(jetzt){if(weg||tafel)return;raf=root.requestAnimationFrame(schritt);if(D.hidden||halt){letzt=0;return}if(!letzt){letzt=jetzt;return}var dt=Math.min(.1,(jetzt-letzt)/1000);letzt=jetzt;if(!bereit)return;if(VORHER){RUH=(RUH+dt)%60;var a0=root.performance.now();male(t);var b0=root.performance.now()-a0;GEMESSEN.n++;GEMESSEN.sum+=b0;GEMESSEN.max=Math.max(GEMESSEN.max,b0);return}if(fotoAuf){fotoAuf-=dt*tempo;if(fotoAuf>0)return;fotoAuf=0;var f=EL.querySelector('.foto');if(f)f.remove()}
  t=Math.min(ENDE,t+dt*tempo*(t<0?1:rate(t)));var a=root.performance.now();bild();var b=root.performance.now()-a;GEMESSEN.n++;GEMESSEN.sum+=b;if(b>GEMESSEN.max){GEMESSEN.max=b;GEMESSEN.wann=t}if(GEMESSEN.l.length<4000)GEMESSEN.l.push(b);if(foto&&!HR.foto&&t>=T1+.02)fotoZeigen();if(t>=ENDE){if(o.tafel===0)schluss();else ergebnisTafel()}}
 function bild(){male(t);anzeige();klaenge(LG.phase===1?12:4)}
 // Fotofinish: das Zielbild genau im Augenblick des Siegs, doppelt so groß, in Tinte auf Pergament
 function fotoZeigen(){HR.foto=1;var w=Math.min(W,640)&~1,h=300,L,c=D.createElement('canvas'),q=c.getContext('2d'),alt=t;HR.ohneMarke=1;male(T1);HR.ohneMarke=0;L=LG;var zx=HR.M*PXM-L.cam,y0=Math.min(...R.order.slice(0,2).map(function(i){return spurY(i)}))-90-Y0;y0=Math.max(0,Math.min(H-h,y0));c.width=w/2;c.height=h/2;q.imageSmoothingEnabled=false;q.drawImage(cv,Math.max(0,Math.min(W-w,zx-w*.62)),y0,w,h,0,0,w/2,h/2);
  var im=q.getImageData(0,0,c.width,c.height),d=im.data;for(var i=0;i<d.length;i+=4){var v=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255;v=Math.max(0,Math.min(1,(v-.12)*1.25));v=Math.round(v*6)/6;d[i]=52+v*186;d[i+1]=32+v*182;d[i+2]=18+v*150}q.putImageData(im,0,0);
  var e=D.createElement('div');e.className='foto';e.innerHTML='<b>'+esc(T.ui.foto)+'</b><p>'+esc(fuell(T.ui.fotoZeile,{gap:(R.lanes[R.order[1]].time-T1).toFixed(2)}))+'</p>';e.insertBefore(c,e.lastChild);EL.querySelector('.bu').appendChild(e);t=alt;male(t);if(!still&&!halt)fotoAuf=3.4}
 function ergebnisTafel(){if(tafel||!R)return;tafel=true;if(raf)root.cancelAnimationFrame(raf);raf=0;if(TON)TON.leise();var alt=EL.querySelector('.foto');if(alt)alt.remove();if(bereit){t=Math.max(T1+(abbruch?.05:1.2),abbruch?0:t);male(t);anzeige()}else{var l=EL.querySelector('.laden');if(l)l.remove()}
  var w=R.order[0],mein=ich.length?ich.slice().sort(function(a,b){return R.lanes[a].place-R.lanes[b].place})[0]:-1,fz=mein>=0?T.fazitIch[R.lanes[mein].place-1]:fuell(T.fazitFremd,{lead:feld[w].name}),e=D.createElement('div');e.className='erg';
  e.innerHTML='<h2>'+esc(T.ui.zurueck)+'</h2><p class="fz">'+esc(fz)+'</p><ol>'+R.order.map(function(i,p){var l=R.lanes[i];return'<li class="'+(ich.indexOf(i)>=0?'ich':'')+'"><span class="pl">'+(p+1)+'</span>'+nummer(i)+'<span class="na">'+esc(feld[i].name)+(feld[i].besitzer?'<small>'+esc(feld[i].besitzer)+'</small>':'')+'</span><span class="ze">'+(l.time!=null?esc(fuell(T.ui.zeit,{s:l.time.toFixed(2)})):esc(T.ui.nicht))+'</span></li>'}).join('')+'</ol>'+(foto?'<p class="hz">'+esc(T.ui.foto)+' · '+esc(fuell(T.ui.fotoZeile,{gap:(R.lanes[R.order[1]].time-T1).toFixed(2)}))+'</p>':'<p class="hz">'+esc(T.ui.hase)+'</p>')+'<button type="button" class="kn rot" data-tu="fertig">'+esc(T.ui.fertig)+'</button>';EL.appendChild(e);e.querySelector('button').focus({preventScroll:true})}

 // Was aus dem Lauf folgt: Stolperstellen und Ansagen
 function richten(){HR.stuerze=R.lanes.map(function(l){return l.sturz!=null?{t0:l.sturz,x:ortVon(l.trace,l.sturz)*PXM}:null}).filter(Boolean);AN=ansagen(R,feld,ich,art,T,TX.F,seed)}
 // HR7: aus der Vorstellung ins Rennen. Gerechnet wird mit Frische und Tempo, wie sie gebucht sind; gezeigt wird nur, was mit der Buchung übereinstimmt
 function los(f2,soll){if(!VORHER||startet)return Promise.resolve(false);startet=true;(f2||[]).forEach(function(h,i){if(!feld[i])return;feld[i].hp=h.hp;feld[i].tempo=h.tempo;if(h.werte)feld[i].werte=h.werte});
  return nurRechnen(feld,art,seed).then(function(r){if(weg)return false;if(soll&&!gleich(r,soll)){startet=false;return false}return KLAR.then(function(){if(weg)return false;lese(r);VORHER=false;RUH=null;letzt=0;EL.classList.remove('vor');EL.querySelector('.vo').remove();
   if(HR.kaputt){ergebnisTafel();return true}richten();HR.bahnW=EL.querySelector('.bahn').clientWidth-14;t=-3.2;mass();if(TON)TON.start();if(still){t=T1+.02;male(t);anzeige();ergebnisTafel()}else bild();return true})})}

 // ── Laden: Seite sofort, dann Lauf, Hunde, Stadt und Leute nebeneinander ──
 function balken(n){var b=EL&&EL.querySelector('.laden i');if(b)b.style.width=Math.round(n*100)+'%'}
 HR.zeiten={start:root.performance.now()};
 Promise.all([texte(),stil(),skript('stadt.js',function(){return root.L4RENNSTADT}).then(function(){return skript('publikum.js',function(){return root.L4RENNLEUTE})}),D.fonts?D.fonts.load('16px "AT3 Text"').catch(function(){}):0]).then(function(a){if(weg)return;T=TX.T;seite();letzt=0;balken(.1);
  TON=toene(function(){return HUNDE.map(function(h){return h&&h.klang}).filter(Boolean)});if(root.navigator.userActivation&&root.navigator.userActivation.hasBeenActive)HR.tonGleich=1;
  var linien=[];for(var i=0;i<=8;i++)linien.push((spurY(i)-30-SEIL)>>1);
  return root.L4RENNSTADT.buehne({art:art,ort:o.ort,seed:o.ort&&o.ort.seed||seed%5+1,linien:linien,pixel:HR.M*PXM}).then(function(B){if(weg){B.frei();return}BUEHNE=B;balken(.4);
   return Promise.all([kern(B.licht()),root.L4RENNLEUTE.laden({seed:seed%1e9,/* echte Seeds gehen bis 2^32, publikum.js rechnet mit Vorzeichen */licht:B.licht(),texte:T,zahl:art==='weight'?11:12}).then(function(P){if(weg){P.frei();return}LEUTE=P;balken(.8)}),B.ganz().catch(function(){})])})}).then(function(){if(weg||!R)return;richten();HR.meter={};for(var m=50;m<HR.M;m+=50)HR.meter[m]=LEUTE.schild([fuell(T.ui.noch,{m:HR.M-m}).toUpperCase()],{f:'#8e1f2a',c:'#f0cc5a'});HR.autsch=LEUTE.schild(['?!'],{f:'#f0cc5a'});
   HR.bahnW=EL.querySelector('.bahn').clientWidth-14;HR.zeiten.bereit=Math.round(root.performance.now()-HR.zeiten.start);var l=EL.querySelector('.laden');bereit=true;if(o.start!=null)t=o.start;if(HR.tonGleich)TON.start();if(VORHER){male(t);if(l)l.remove();klar();if(!still)raf=root.requestAnimationFrame(schritt);return}
   if(still){if(l)l.remove();t=T1+.02;male(t);anzeige();ergebnisTafel();return}bild();/* die ersten Bilder kosten am meisten, sie laufen noch hinter der Ladetafel */raf=root.requestAnimationFrame(function(){if(weg)return;male(t);raf=root.requestAnimationFrame(function(){if(weg)return;if(l)l.remove();if(!tafel)raf=root.requestAnimationFrame(schritt)})})}).catch(function(e){if(weg)return;if(root.console)console.warn('HR4:',e&&e.message||e);if(VORHER){var lp=EL&&EL.querySelector('.laden p');if(lp)lp.textContent=T?T.ui.fehler:'';HR.kaputt=1;klar();return}if(R&&EL)ergebnisTafel();else if(EL)nurRechnen(feld,art,seed,o.lauf).then(function(r){lese(r);ergebnisTafel()},function(){EL.querySelector('.laden p').textContent=T.ui.fehler})});
 function kern(licht){return new Promise(function(ok,no){KERN=new root.Worker(AT3+'rennen/ansicht.js'+V);KERN.onerror=function(e){no(new Error(e.message||'ansicht.js'))};KERN.onmessage=function(e){var d=e.data;if(d.was==='lauf'){lese(d.lauf);HR.zeiten.lauf=d.ms;raster()}else if(d.was==='hund'){HUNDE[d.i]=d.b;balken(.4+.05*d.i)}else if(d.was==='karren')KARREN=d.K;else if(d.was==='fehler'){KERN.terminate();KERN=null;no(new Error(d.text))}else if(d.was==='ende'){HR.zeiten.hunde=d.ms;KERN.terminate();KERN=null;ok()}};KERN.postMessage({feld:feld,art:art,seed:seed,lauf:o.lauf||null,licht:licht,sarg:T.sarg})})}
 // Für Prüfseite, Bildwerkzeug und Tests: Zeit stellen, Bild malen, messen
 HR.pruef={bereit:function(){return bereit},halt:function(x){halt=!!x},stelle:function(x){t=Math.min(ENDE,x);bild();if(foto&&!HR.foto&&t>=T1+.02&&t<T1+2.5)fotoZeigen();if((t>=T1+2.4||t<T1)&&HR.foto){var f=EL.querySelector('.foto');if(f)f.remove();if(t<T1)HR.foto=0}},t:function(){return t},T1:function(){return T1},ENDE:function(){return ENDE},rate:rate,lauf:function(){return R},ansagen:function(){return AN},foto:function(){return foto},cam:function(){return LG},messung:function(){return GEMESSEN},ergebnis:ergebnisTafel,vorher:function(){return VORHER},ruhe:function(x){RUH=x;male(t)},
  mb:function(){var h=0,k=0;HUNDE.forEach(function(b){h+=b.bild.width*b.bild.height*4});if(KARREN)KARREN.forEach(function(b){k+=b.bild.width*b.bild.height*4});return{stadt:+BUEHNE.mb().toFixed(1),leute:+LEUTE.mb().toFixed(1),hunde:+(h/1048576).toFixed(1),karren:+(k/1048576).toFixed(1),flaeche:+(cv.width*cv.height*4/1048576).toFixed(1)}},streifen:function(){return BUEHNE.streifen()},zeiten:HR.zeiten};
 return P}
// Nur das Ergebnis, ohne Bild: derselbe Lauf im Hintergrundkern
function nurRechnen(feld,art,seed,lauf){if(lauf)return Promise.resolve(lauf);return new Promise(function(ok,no){var w=new root.Worker(AT3+'rennen/ansicht.js'+V);w.onmessage=function(e){if(e.data.was==='lauf')ok(e.data.lauf);if(e.data.was==='fehler')no(new Error(e.data.text));if(e.data.was!=='lauf')w.terminate()};w.onerror=function(){no(new Error('ansicht.js'))};w.postMessage({feld:feld,art:art,seed:seed,nurLauf:1})})}
// Stimmt ein gerechneter Lauf mit dem gebuchten überein? soll = {t:[Sekunden], p:[Plätze]} je Bahn, Zeiten auf die Tausendstel wie im Spielstand
function gleich(R,soll){return !!R&&!!soll&&R.lanes.length===soll.p.length&&R.lanes.every(function(l,i){return l.place===soll.p[i]&&Math.abs(Math.round((l.time||0)*1000)-Math.round(soll.t[i]*1000))<1})}
function hundebild(h,i){return new Promise(function(ok,no){var w=new root.Worker(AT3+'rennen/ansicht.js'+V);w.onmessage=function(e){w.terminate();if(e.data.was==='bild')ok(e.data.b);else no(new Error(e.data.text))};w.onerror=function(){w.terminate();no(new Error('ansicht.js'))};w.postMessage({nurBild:{rasse:h.rasse,seed:h.seed>>>0,name:h.name},i:i|0})})}
function leute(){return skript('stadt.js',function(){return root.L4RENNSTADT}).then(function(){return skript('publikum.js',function(){return root.L4RENNLEUTE})}).then(function(){return root.L4RENNLEUTE})}
root.L4RENNEN={gleich:gleich,rechne:function(f,a,s){return nurRechnen(f,a,s)},hundebild:hundebild,leute:leute,texte:texte,zeige:zeige,offen:function(){return OFFEN},aus:function(){return AUS},RECHNEN:RECHNEN};
})(typeof self!=='undefined'?self:this);
