// WAS DIE DATEI TUT: Der Karren des Suchtrupps auf der Weltkarte (AT3 Schritt TF5, TIERFANG_FAHRPLAN.md). Zeichnet den Trupp aus suchtrupp.js (TF3a): vorn der Lockvogel, dann Kämpfer,
// der Ochsenkarren mit Käfig, Septimus Rabies neben dem Ochsen, dahinter der Rest; im Suchgebiet Tierspuren vor und Radspuren hinter dem Karren, auf dem Heimweg die Tiere im Käfig,
// Rinder am Strick hinterher. Antippen: Karte mit Stand, Ziel, Trupp, „Follow“ und „Turn back“ (zweimal tippen). In den Fernstufen ein Punkt mit Wimpel, damit man den Trupp findet.
// Anschluss: weltkarte.js lädt diese Datei erst, wenn ein Trupp unterwegs ist (Ereignis at3:suche), und ruft meld(m), boden(…) (Spuren, unter allem), malen(…), bei(x, y), folge(), ziehen().
//   Für spiel.js (TF8): KARTE.suchtrupp() → {trupp(), ort(), folgen(an), folgt(), zeige(), liste(), mess}.
// Lage: genau die Rechnung aus suchtrupp.js lage() (x0, y0, ab → zx, zy, an), nur mit Kommazahlen, aus der Weltuhr. Der Weltkern meldet nur den Wechsel des Stands; ist eine Teilstrecke zu
//   Ende (beim Suchen alle 300 Ticks), fragt die Karte höchstens einmal je FRAGE_MS nach (kern.suche()). Beim Fund hält der Zug HALT Felder vor dem Tier, statt auf ihm zu stehen.
// Bilder (Regel 17, 22, Originalfiguren): Gladiatoren = ihre eigenen Kartenblätter (figurbild.js), Rabies = Originalfigur aus 1.0 (daten/suchkarte-rabies.json, tools/tf5-rabies.cjs), Karren von
//   Rabies = karren-ochse, eigenes Rind = stier-<rasse>-<bull|ox>-gespann, Tiere = Blätter der Wildtiere (wildblatt.js) und Rinder der Kartei. Neu ist nur der Käfig (Palette A, einmal je Ladung). In der neuen Nahansicht seit NK12c5 neue Figuren und Käfigwagen (malenNeu, ?nk12c5=0).
// Kosten (Regel 14, 20): ein Trupp, höchstens rund 20 Bilder und 130 Spurpunkte je Bild, nichts wächst mit der Welt. Eigener Zeitgeber (BILD_MS, nur wenn der Trupp nahe am Bild ist oder
//   verfolgt wird und die Uhr läuft, sonst RUHE_MS ohne Zeichnen); „fertig“ der Karte bleibt unberührt. Kein Spielstand. Notausschalter ?tf5=0, ?tf=0 (weltkarte.js lädt die Datei nicht).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports;
var HIN=1,SUCHT=2,FUND=3,KAMPF=4,HEIM=5,TAG=12000,STD=500;
// Vorschläge (Regel 11, Empfehlung ohne Rückfrage): Abstände in Feldern
var HALT=4,VORN=1.75,REIHE=.42,SEITE=.27,NACH=.95,RIND_AB=1.35,RIND_JE=1.05,BILD_MS=50,RUHE_MS=500,FRAGE_MS=700,GLEIT_MS=700,SPUR=.8,RAD=.3;
// Rassen ohne eigenes Kartenbild (zu groß für AT3-64, ST11, oder noch Skizze) bekommen das ähnlichste vorhandene
var AEHNLICH={hungrey:'brahman',maremmana:'brahman',chianina:'brahman',watusi:'lidia',longhorn:'lidia',highland:'camargue',aurochs:'lidia',gaur:'cape',pelorovis:'cape',latifrons:'bison',bison:'camargue',wisent:'camargue',yak:'camargue'};
var DATEI={wolf:'hund',wildhund:'hund',baer:'baer',katze:'katze'};

// ── Reine Rechnung (auch in Node, tests/at3-tf5.cjs) ──
function dxW(a,b,WX){var d=b-a;return d>WX/2?d-WX:d<-WX/2?d+WX:d}
function lage(t,tick,WX){var T=Math.max(1,t.an-t.ab),e=Math.max(0,Math.min(T,tick-t.ab)),x=t.x0+dxW(t.x0,t.zx,WX)*e/T;return[((x%WX)+WX)%WX,t.y0+(t.zy-t.y0)*e/T]}
// Fahrtrichtung als Einheitsvektor; steht die Strecke, bleibt die alte
function richtung(t,alt,WX){var dx=dxW(t.x0,t.zx,WX),dy=t.zy-t.y0,d=Math.hypot(dx,dy);return d>.5?[dx/d,dy/d]:alt||[1,0]}
function bildRicht(u){return Math.abs(u[0])>=Math.abs(u[1])?(u[0]>0?0:3):(u[1]>0?1:2)}      // wie karren.js: 0 +x, 1 +y, 2 −y, 3 −x
// Wo der Karren zu sehen ist: wie lage(), beim Fund HALT Felder vor dem Tier
function ort(t,tick,WX){var L=lage(t,tick,WX);if(t.st!==FUND&&t.st!==KAMPF||!t.fund)return L;var dx=dxW(L[0],t.zx,WX),dy=t.zy-L[1],r=Math.hypot(dx,dy);if(r>=HALT)return L;
 var gx=dxW(t.x0,t.zx,WX),gy=t.zy-t.y0,g=Math.hypot(gx,gy);if(g<.5)return[(L[0]-HALT*.7+WX)%WX,L[1]-HALT*.7];var h=Math.min(HALT,g);return[((t.zx-gx/g*h)%WX+WX)%WX,t.zy-gy/g*h]}
// Plätze im Zug um den Karren (Felder): t 'mann' (id), 'rabies', 'karren', 'rind' (Nummer i in der Ladung); nach Tiefe sortiert (hinten zuerst)
function plaetze(ids,bait,rinder,u){var qx=-u[1],qy=u[0],L=[],M=ids.filter(function(i){return i!==bait});if(qx+qy<0){qx=-qx;qy=-qy}      // Rabies auf der Seite zum Betrachter
 function dazu(t,a,s,id){var x=u[0]*a+qx*s,y=u[1]*a+qy*s;L.push({t:t,id:id,x:x,y:y})}
 dazu('karren',0,0,0);var hoch=u[0]+u[1]<-.01;dazu('rabies',hoch?-.05:.5,hoch?.58:.5,0);if(ids.indexOf(bait)>=0)dazu('mann',VORN,0,bait);
 M.slice(0,2).forEach(function(id,i){dazu('mann',VORN-REIHE,i?-SEITE:SEITE,id)});
 var ab=NACH;for(var r=0;r<rinder;r++)dazu('rind',-(RIND_AB+r*RIND_JE),0,r);if(rinder)ab=RIND_AB+rinder*RIND_JE;
 M.slice(2).forEach(function(id,i){dazu('mann',-(ab+Math.floor(i/2)*REIHE),i&1?-SEITE:SEITE,id)});
 return L.sort(function(a,b){return(a.x+a.y)-(b.x+b.y)})}
function dauer(tx,ticks){var h=Math.max(0,ticks)/STD;return h<.75?tx('zeit.std0'):h<1.5?tx('zeit.std1'):h<36?tx('zeit.std',{n:Math.round(h)}):tx('zeit.tag',{n:Math.round(h/24)})}
function himmel(tx,dx,dy){return tx('wohin').split('|')[(Math.round(Math.atan2(dx,-dy)/(Math.PI/4))+8)%8]}
function zahl(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
function kopfe(n){return new Array((n|0)+1).join('☠')}
function liste(L){var n={},R=[];L.forEach(function(e){if(!n[e.name]){n[e.name]=0;R.push(e.name)}n[e.name]++});return R.map(function(k){return n[k]>1?n[k]+' × '+k:k}).join(', ')}
// Zeilen der Karte (reiner Text): Titel, Stand, Ladung, Zugtier, Leute. o {artName(nr), name(id), ochse}
function zeilen(t,tick,WX,tx,o){var L=lage(t,tick,WX),dx=dxW(L[0],t.zx,WX),dy=t.zy-L[1],w={zeit:dauer(tx,t.an-tick),f:zahl(Math.hypot(dx,dy)),wohin:himmel(tx,dx,dy)},R=[tx('titel',{was:tx('klasse.'+t.klasse)})],f=t.fund;
 if(f)w={n:f.ids.length,art:o.artName(f.art)||tx('klasse.'+t.klasse),k:kopfe(f.skulls),zeit:dauer(tx,t.frist-tick)};if(t.st===SUCHT)w.n=t.nr;
 var leer=!t.ids.length;R.push(tx(t.st===FUND&&f&&f.ids.length>1?'st.3n':t.st===HEIM&&leer?'st.5leer':'st.'+t.st,w));
 if(t.st===HEIM&&!leer&&!t.ladung.length&&/^(recalled|none|range|spared|passed|fought)$/.test(t.grund))R.push(tx('grund.'+t.grund));
 if(t.ladung.length){var r=t.ladung.filter(function(e){return e.klasse==='rind'}).length;R.push(tx(!r?'ladung':r===t.ladung.length?'ladung.rind':'ladung.beides',{was:liste(t.ladung)}))}
 R.push(t.ochse?tx('ochse.eigen',{name:o.ochse||'#'+t.ochse}):tx('ochse.rabies'));
 if(!leer)R.push(tx('leute',{n:t.ids.length,namen:t.ids.map(function(i){var n=o.name(i)||'#'+i;return i===t.bait?tx('koeder',{name:n}):n}).join(', ')}));return R}

// ── Hauptkern: Bilder, Zeichnen, Karte ──
function start(A){
 var S=A.S,g=A.g,WX=A.WX,T=null,U=null,AUS=[0,0],ausT=0,letztT=-1,frT=0,offen=false,uhrN=0,tot=false,TX=null,RAB=null,FOLGT=false,KARTE='',FRAGT=false,HTML='',OCHSE=null,OXQ=null,TEILE=[],ALT=[],NAMEN={},LETZT=null,WB={},KF={},BO={},ob0=null;
 var M={ms:0,maxMs:0,bodenMs:0,teile:0,spuren:0,fragen:0,bilder:0,fern:0};
 // NK15: Zeigt die neue Nahansicht (?nk=1), geht alles in ihre Schicht (gk/nah/trupps.js) statt auf weltCv: PI = Pinsel, solange gemalt wird. Neben Stadtbildern und alten Ausschnitten, die noch auf weltCv liegen, bleibt der alte Weg
 var WEICH=3/1024,DREHT=-1e9,PI=null,FEST=null,SCHWAR=false,STK=new Map();
 function schicht(){var N=root.AT3TRUPPS;if(!N||!N.an()||!T)return null;var L=hier(),j=N.frei(L[0],L[1]);if(j!==SCHWAR){SCHWAR=j;N.neu();A.plan()}return j?N:null}
 function rufe(){if(schicht()&&!FOLGT)root.AT3TRUPPS.neu();else A.plan()}
 function tx(k,w){var s=TX&&TX[k];if(s==null)return k;return s.replace(/\{(\w+)\}/g,function(a,b){return w&&w[b]!=null?w[b]:a})}
 function json(u){return fetch(A.BASIS+u+'?v='+A.V).then(function(r){if(!r.ok)throw new Error(u+' '+r.status);return r.json()})}
 json('sprache/suchkarte-en.json').then(function(j){TX=j;karte()},function(e){console.warn('TF5',e)});
 json('daten/suchkarte-rabies.json').then(function(j){var W=j.fw*j.n,H=j.fh*2,px=new Uint8Array(W*H).fill(255);
  j.bilder.forEach(function(z,i){z.forEach(function(r,y){for(var x=0;x<j.fw;x++){var c=S.ZEICHEN.indexOf(r[x]);if(c>=0)px[(((i/j.n)|0)*j.fh+y)*W+(i%j.n)*j.fw+x]=c}})});var c=nummern(W,H,px);RAB={c:c,p:A.punkt(c),K:{w:j.fw,h:j.fh,ax:j.ax,ay:j.ay,gehen:j.gehen,stehen:j.stehen}};A.plan()},function(e){console.warn('TF5',e)});
 var PAL=A.pal(),NAH={};
 function farbe(r,gg,b){var k=r<<16|gg<<8|b;return NAH[k]!==undefined?NAH[k]:(NAH[k]=S.naechste(r,gg,b,S.PALETTE))}
 function rgb(r,gg,b){return'rgb('+PAL[farbe(r,gg,b)].slice(0,3).join(',')+')'}
 function leinen(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;var q=c.getContext('2d');q.imageSmoothingEnabled=false;return q}
 function nummern(w,h,px){var q=leinen(w,h),im=q.createImageData(w,h),d=im.data;for(var i=0;i<px.length;i++){var v=px[i];if(v===255)continue;var f=PAL[v];d[i*4]=f[0];d[i*4+1]=f[1];d[i*4+2]=f[2];d[i*4+3]=255}q.putImageData(im,0,0);return q.canvas}
 function paar(b){return{c:b.c,p:b.p||A.punkt(b.c),w:b.w,h:b.h,ax:b.ax,ay:b.ay}}
 // Kartei-Objekt in vier Richtungen, dazu die zwei Schrittbilder (wie tierwelt-karte.js); null, wenn es fehlt
 function objekt(id){var ob=A.objekte();if(ob0!==ob){ob0=ob;BO={};KF={}}if(BO[id]!==undefined)return BO[id];var o=ob[id];if(!o||!o.bild)return BO[id]=null;function b(x){return paar({c:S.zuCanvas(x,S.PALETTE),w:x.w,h:x.h,ax:x.ax,ay:x.ay})}
  var R=[0,1,2,3].map(function(r){return b(S.richtungsBild(o,r)||o.bild)}),P=o.fp&&o.fp.posen,s=null;if(P&&P.length>=2&&P.slice(0,2).every(function(e){return e&&e.vorn&&e.hinten}))s=P.slice(0,2).map(function(e){return[b(e.vorn),b(S.spiegelBild(e.vorn)),b(e.hinten),b(S.spiegelBild(e.hinten))]});
  return BO[id]={stand:R,schritt:s}}
 function erstes(L){for(var i=0;i<L.length;i++){var o=objekt(L[i]);if(o)return o}return null}
 function rind(sorte){var a=AEHNLICH[sorte]||'lidia';return erstes(['stier-'+sorte+'-bull','stier-'+sorte+'-bull-zug','stier-'+a+'-bull','stier-lidia-bull'])}
 // Blatt eines Tiers (rechts, links): das der Wildtiere auf der Karte; fehlt es, einmal im Kampfkern bestellen (wildblatt.js, dieselbe Art = dasselbe Bild)
 function tierBlatt(e){var id=A.arten()[e.art]||'su-'+e.sorte,B=A.blatt(id);if(B&&B.length)return B;if(!WB[id]&&DATEI[e.klasse]&&e.sorte){WB[id]=1;
   kampf().then(function(K){return K.wblatt({arten:[{id:id,datei:DATEI[e.klasse],sorte:e.sorte}]},'',A.V)}).then(function(R){var b=R&&R.blaetter&&R.blaetter[0];if(!b||!b.bilder)throw new Error(b&&b.fehler||'leer');if(!A.blatt(id))A.wildBlatt(id,b.bilder);A.plan()}).catch(function(x){console.warn('TF5 Blatt',id,x)})}
  return null}
 function kampf(){return new Promise(function(ok,no){if(root.AT3Kampf)return ok(root.AT3Kampf);var s=document.createElement('script');s.src=A.BASIS+'kampfanschluss.js?v='+A.V;s.onload=function(){ok(root.AT3Kampf)};s.onerror=no;document.head.appendChild(s)})}
 // Karren: Rabies oder eigenes Rind, mit Käfig (außer bei Rindern); fertig zusammengesetzt je Richtung und Ladung
 function wagen(){if(T&&T.ochse&&OCHSE){var a=AEHNLICH[OCHSE.rasse]||'lidia',f=OCHSE.form==='ox'?'ox':'bull';var o=erstes(['stier-'+OCHSE.rasse+'-'+f+'-gespann','stier-'+a+'-'+f+'-gespann','stier-lidia-'+f+'-gespann']);if(o)return{o:o,flach:false,id:OCHSE.rasse+f}}
  var k=objekt('karren-ochse');return k?{o:k,flach:true,id:'k'}:null}
 function zug(dir){var w=wagen();if(!w)return null;var B=w.o.stand[dir];if(T.klasse==='rind')return B;var L=T.ladung.filter(function(e){return e.klasse!=='rind'}).slice(0,3),tb=L.map(tierBlatt),k=w.id+':'+dir+':'+L.map(function(e,i){return e.id+(tb[i]?'+':'-')}).join();
  if(KF[k])return KF[k];
  // Käfig auf der Ladefläche, Lage zum Ankerpunkt des Karrens: flacher Karren (karren-ochse) breit, Gespanne schräg und kürzer
  var li=dir===1||dir===3,kw=w.flach?29:23,kh=w.flach?20:18,kx=w.flach?(li?-14:-15):li?1:-24,ky=w.flach?-11:dir<2?-15:-11,oben=Math.max(B.ay,kh-ky)+1,q=leinen(B.w+8,B.h+Math.max(0,oben-B.ay)),dy=oben-B.ay,ax=B.ax+4;
  q.drawImage(B.c,4,dy);var X=ax+kx,Y=oben+ky-kh,holz=rgb(92,58,30),hell=rgb(150,104,58),eisen=rgb(52,50,54),licht=rgb(120,120,128),stroh=rgb(196,164,84),i,x;
  q.fillStyle=rgb(138,115,73);q.fillRect(X+1,Y+2,kw-2,kh-3);q.fillStyle=rgb(90,74,48);q.fillRect(X+1,Y+2,kw-2,2);q.fillStyle=stroh;q.fillRect(X+1,Y+kh-3,kw-2,1);for(x=X+2;x<X+kw-2;x+=3)q.fillRect(x,Y+kh-4,1,1);
  var n=L.length,in1=kw-4,in2=kh-3;tb.forEach(function(V,j){if(!V)return;var b=V[li?1:0]||V[0],f=Math.min(1,in1/(1+.45*(n-1))/b.w,(in2-(n>1?n-1:0))/b.h),bw=Math.max(1,Math.round(b.w*f)),bh=Math.max(1,Math.round(b.h*f)),h=leinen(bw,bh);h.imageSmoothingEnabled=f<1;h.imageSmoothingQuality='high';h.drawImage(b.c,0,0,bw,bh);
   var im=h.getImageData(0,0,bw,bh),d=im.data;for(var p=0;p<d.length;p+=4){if(d[p+3]<110){d[p+3]=0;continue}var c=PAL[farbe(d[p],d[p+1],d[p+2])];d[p]=c[0];d[p+1]=c[1];d[p+2]=c[2];d[p+3]=255}h.putImageData(im,0,0);
   q.drawImage(h.canvas,X+2+Math.round(n>1?(in1-bw)*j/(n-1):(in1-bw)/2),Y+kh-2-bh-(n>1?n-1-j:0))});
  for(x=X+(w.flach?4:5);x<X+kw-2;x+=w.flach?5:6){q.fillStyle=eisen;q.fillRect(x,Y+2,1,kh-3);q.fillStyle=licht;q.fillRect(x,Y+3,1,1)}
  q.fillStyle=holz;q.fillRect(X,Y+1,1,kh-1);q.fillRect(X+kw-1,Y+1,1,kh-1);q.fillRect(X,Y+kh-1,kw,1);q.fillRect(X,Y+1,kw,1);q.fillStyle=hell;q.fillRect(X+1,Y,kw-2,1);
  var R=paar({c:q.canvas,w:q.canvas.width,h:q.canvas.height,ax:ax,ay:oben});R.kaefig=n;M.bilder++;if(Object.keys(KF).length>24)KF={};return KF[k]=R}
 // Wimpel (rotbraun mit Knochen), Punkt für die Fernstufen, Rufzeichen beim Fund, Spuren: je einmal
 var Z0={};
 function klein(n){if(Z0[n])return Z0[n];var q,dun=rgb(36,20,10),rot=rgb(140,44,24),bein=rgb(236,226,198),x;
  if(n==='wimpel'){q=leinen(11,15);q.fillStyle=dun;q.fillRect(0,0,1,15);q.fillStyle=rot;q.fillRect(1,1,9,6);q.clearRect(8,3,2,2);q.fillStyle=bein;q.fillRect(2,3,1,2);q.fillRect(6,3,1,2);q.fillRect(3,4,3,1);q.fillStyle=dun;q.fillRect(1,7,7,1)}
  else if(n==='punkt'){q=leinen(9,6);q.fillStyle=dun;q.fillRect(0,0,9,6);q.fillStyle=rgb(150,104,58);q.fillRect(1,1,4,4);q.fillStyle=rgb(120,84,52);q.fillRect(6,2,2,3)}
  else if(n==='ruf'||n==='kampf'){q=leinen(9,12);q.fillStyle=dun;q.fillRect(0,0,9,10);q.fillRect(3,10,3,2);q.fillStyle=bein;q.fillRect(1,1,7,8);q.fillStyle=rot;if(n==='ruf'){q.fillRect(4,2,1,4);q.fillRect(4,7,1,1)}else for(x=0;x<5;x++){q.fillRect(2+x,2+x,1,1);q.fillRect(6-x,2+x,1,1)}}
  else if(n==='pfote'){q=leinen(5,4);q.fillStyle=rgb(46,32,20);q.fillRect(1,2,3,2);q.fillRect(0,1,1,1);q.fillRect(2,0,1,1);q.fillRect(4,1,1,1)}
  else{q=leinen(5,3);q.fillStyle=rgb(46,32,20);q.fillRect(0,0,2,3);q.fillRect(3,0,2,3)}
  return Z0[n]=q.canvas}

 // ── Meldungen und Nachfragen ──
 function meld(m){if(tot)return;var t=m&&m.trupp||null;if(T&&!t){if(m&&m.letzt&&m.letzt.q===T.q)LETZT=m.letzt;FOLGT=false;T=null;ALT=[];TEILE=[];daheim();A.plan();return}if(t)neu(t)}
 function neu(t){var j=performance.now(),w=jetzt();if(T&&T.q===t.q&&T.st===HIN&&t.st===HEIM&&strasse())aufWeg(),WEGV={q:T.q,l:WEG.l,s:WEG.s,x0:T.x0,y0:T.y0};else if(T&&T.q!==t.q)WEGV=null;if(!T||T.q!==t.q){U=null;ALT=[];AUS=[0,0];OCHSE=null;FRAGT=false;LETZT=null}
  else if(T.ab!==t.ab||T.zx!==t.zx||T.zy!==t.zy||T.st!==t.st){if(T.st===SUCHT&&T.ab!==t.ab){ALT.push([T.x0,T.y0,t.x0,t.y0]);while(ALT.length>2)ALT.shift()}else if(T.st!==SUCHT&&t.st!==FUND)ALT=[]
   var alt=ort(T,A.tick(),WX),o=ort(t,A.tick(),WX),dx=dxW(o[0],alt[0]+w[0],WX),dy=alt[1]+w[1]-o[1];if(Math.hypot(dx,dy)<12){AUS=[dx,dy];ausT=j}else AUS=[0,0]}      // kleine Sprünge (Halt vor dem Tier) weich auslaufen
  T=t;U=richtung(t,U,WX);if(A.strassen)strasse();if(t.ochse&&!OCHSE&&OXQ!==t.q&&A.kern.ochsen){OXQ=t.q;A.kern.ochsen().then(function(r){(r&&r.tiere||[]).forEach(function(e){if(T&&e.id==='w'+T.ochse)OCHSE=e});karte();A.plan()},function(){})}
  if(t.fund&&!NAMEN[t.fund.art])frage();karte();wecken();A.plan()}
 function frage(){var j=performance.now();if(offen||!T||j-frT<FRAGE_MS)return;offen=true;frT=j;M.fragen++;var q=T.q;A.kern.suche().then(function(r){offen=false;if(!T||!r||r.q!==q||T.q!==q)return;if(r.fund&&r.fund.tiere)r.fund.tiere.forEach(function(e){NAMEN[e.art]=e.name});neu(r)},function(){offen=false})}
 function jetzt(){var f=1-(performance.now()-ausT)/GLEIT_MS;return f>0?[AUS[0]*f,AUS[1]*f]:[0,0]}
 // GK42: Hin- und Heimweg laufen mit der neuen Weltkarte über die gemalten Straßen (gk/reisende.js strecke), auf jeder Stufe gleich. Zeit und Ankunft bleiben: Anteil der Zeit = Anteil der Länge. Gesucht wird weiter
 // querfeldein. Kehrt der Trupp unterwegs um, geht er denselben Weg zurück. Ohne ?gk=1 oder mit ?gk42=0 gilt die gerade Strecke wie im Weltkern.
 var WEG=null,WEGV=null;
 function strasse(){var R=T&&(T.st===HIN||T.st===HEIM)&&A.strassen?A.strassen():null;if(!R)return null;var k=[T.q,T.st,T.x0,T.y0,T.zx,T.zy].join();if(WEG&&WEG.k===k)return WEG;var l=null;
  if(T.st===HEIM&&WEGV&&WEGV.q===T.q&&Math.hypot(dxW(WEGV.x0,T.zx,WX),WEGV.y0-T.zy)<8)return WEG={k:k,l:WEGV.l,a:WEGV.s,b:0,R:R};
  l=R.strecke(T.x0/1024,T.y0/1024,T.zx/1024,T.zy/1024);if(!l)return null;return WEG={k:k,l:l,a:0,b:l.len,R:R}}
 function aufWeg(){var w=strasse();if(!w)return null;var f=Math.max(0,Math.min(1,(A.tick()-T.ab)/Math.max(1,T.an-T.ab))),p=w.R.punkt(w.l,w.a+(w.b-w.a)*f),v=w.b<w.a?-1:1,d=Math.hypot(p[2],p[3])||1;
  if(root.AT3TRUPPS&&root.AT3TRUPPS.an()){var s0=w.a+(w.b-w.a)*f,p1=w.R.punkt(w.l,Math.max(0,s0-WEICH)),p2=w.R.punkt(w.l,Math.min(w.l.len,s0+WEICH)),gx=p2[0]-p1[0],gy=p2[1]-p1[1],gd=Math.hypot(gx,gy);if(gd>1e-6&&gd<1)p=[p[0],p[1],gx,gy],d=gd}      // NK15: Richtung über ein paar Felder gemittelt, sonst springt der Zug an jedem Knick der Straße
  var un=[p[2]*v/d,p[3]*v/d],jt=performance.now();if(root.AT3TRUPPS&&root.AT3TRUPPS.an()&&U&&jt-DREHT<500){var df=Math.min(1,(jt-DREHT)/200),ux=U[0]+(un[0]-U[0])*df,uy=U[1]+(un[1]-U[1])*df,ul=Math.hypot(ux,uy);if(ul>.2)un=[ux/ul,uy/ul]}DREHT=jt;U=un;      // NK15: der Zug schwenkt, statt zu springen
  w.s=w.a+(w.b-w.a)*f;return[((p[0]*1024)%WX+WX)%WX,p[1]*1024]}
 function hier(){if(PI&&FEST)return FEST;var L=aufWeg()||ort(T,A.tick(),WX),a=jetzt();return[((L[0]+a[0])%WX+WX)%WX,L[1]+a[1]]}
 function faehrt(){var tk=A.tick();return A.laeuft()&&tk<T.an&&tk>=T.ab&&(T.zx!==T.x0||T.zy!==T.y0)&&!(T.st>=FUND&&T.st<=KAMPF&&T.fund&&Math.hypot(dxW(lage(T,tk,WX)[0],T.zx,WX),lage(T,tk,WX)[1]-T.zy)<HALT)}
 // Eigener Zeitgeber: nur nahe am Bild (oder verfolgt) wird neu gezeichnet, und nur wenn die Uhr läuft
 function wecken(){if(!uhrN&&!tot)uhrN=setTimeout(uhr,BILD_MS)}
 function uhr(){uhrN=0;if(tot||!T)return;var tk=A.tick(),nah=false;if(!document.hidden&&!A.cv.hidden){if(tk>=T.an+10&&(T.st<FUND||T.st===HEIM)&&A.laeuft())frage();
   if(tk!==letztT||jetzt()[0]||jetzt()[1]){nah=FOLGT||imBild();if(nah)rufe()}letztT=tk;if(KARTE&&performance.now()-kT>1000)karte()}
  uhrN=setTimeout(uhr,nah?BILD_MS:RUHE_MS)}
 function imBild(){if(A.globus())return false;if(A.gkSicht&&A.gkSicht())return !!A.strassen().imAusschnitt(hier());var c=A.cam(),L=hier(),dx=dxW(c.x,L[0],WX),dy=L[1]-c.y,Z=A.zf();return Math.abs((dx-dy)*32)/Z<A.cv.width/2+320&&Math.abs((dx+dy)*16)/Z<A.cv.height/2+900/Z+160}

 // ── Zeichnen ──
 function punkt(x,y,CX,CY,Z,W,H,nah){var cam=A.cam();x+=Math.round((cam.x-x)/WX)*WX;var h=nah?A.hoeheBei(A.umX(Math.floor(x)),Math.floor(y)):0;if(h==null)h=cam.z;return[((x-y)*32-CX)/Z+W/2,((x+y)*16-h*8-CY)/Z+H/2]}
 function mal(c,B,sx,sy,Z,id,o){if(PI){PI.ding(id||'zug',c,0,0,B.w,B.h,sx,sy,B.ax,B.ay,1,o);return}g.drawImage(c,Math.round(sx-B.ax/Z),Math.round(sy-B.ay/Z),Math.max(1,Math.round(B.w/Z)),Math.max(1,Math.round(B.h/Z)))}
 function malBlatt(F,K,sp,re,sx,sy,Z,vd,id){if(PI){PI.ding(id,F.c,sp*K.w,re*K.h,K.w,K.h,sx,sy,K.ax,K.ay,1);return}g.drawImage(vd?F.p:F.c,sp*K.w,re*K.h,K.w,K.h,Math.round(sx-K.ax/Z),Math.round(sy-K.ay/Z),Math.max(1,Math.round(K.w/Z)),Math.max(1,Math.round(K.h/Z)))}
 // Boden: Radspuren hinter dem Karren, davor die Spur des Tiers (nur beim Suchen und am Fund, nur bis ½)
 function boden(CX,CY,Z,W,H){M.spuren=0;if(!T||Z>2||T.st<SUCHT||T.st>KAMPF||schicht())return;var t0=performance.now(),L=hier(),P=klein(T.klasse==='rind'?'huf':'pfote'),n=0,rad=rgb(60,42,26);
  function lauf(x0,y0,x1,y1,schritt,f){var dx=dxW(x0,x1,WX),dy=y1-y0,d=Math.hypot(dx,dy);if(d<.3)return;var ux=dx/d,uy=dy/d;for(var s=schritt/2,i=0;s<d&&i<200;s+=schritt,i++)f(x0+ux*s,y0+uy*s,-uy,ux,i,Math.min(1,(d-s)/3))}
  function setz(x,y,f){var p=punkt(x,y,CX,CY,Z,W,H,true);if(p[0]<-8||p[1]<-8||p[0]>W+8||p[1]>H+8||A.meerBei(A.umX(Math.floor(x)),Math.floor(y)))return;f(p);n++}
  function rille(x,y,qx,qy){[-.2,.2].forEach(function(s){setz(x+qx*s,y+qy*s,function(p){g.fillRect(Math.round(p[0]),Math.round(p[1]),Math.max(1,Math.round(4/Z)),Math.max(1,Math.round(2/Z)))})})}
  g.fillStyle=rad;g.globalAlpha=.3;ALT.forEach(function(a){lauf(a[0],a[1],a[2],a[3],RAD*2,rille)});g.globalAlpha=.6;lauf(T.x0,T.y0,L[0],L[1],RAD,rille);
  g.globalAlpha=.9;lauf(L[0]+U[0]*2.2,L[1]+U[1]*2.2,T.zx,T.zy,SPUR,function(x,y,qx,qy,i,e){var s=(i&1?.16:-.16)+Math.sin(i*.55)*.5*e;setz(x+qx*s,y+qy*s,function(p){g.drawImage(P,Math.round(p[0]),Math.round(p[1]),Math.max(1,Math.round(P.width/Z)),Math.max(1,Math.round(P.height/Z)))})});
  g.globalAlpha=1;M.spuren=n;M.bodenMs=performance.now()-t0}
 // NK15: Spuren der Schicht: kurze vorgezeichnete Stücke, je Richtung einmal. Radspuren 3 Felder lang (Rest 0,6), Tierspur 2,4 Felder (drei Tritte, vier Stücke im Wechsel, dazu das letzte vor dem Tier). Kein Halbdurchsichtig: ältere Spuren haben Lücken
 function stueck(art,u,len,nr,alt){var k=[art,Math.round(u[0]*500),Math.round(u[1]*500),len,nr,alt].join(),b=STK.get(k);if(b)return b;var ux=(u[0]-u[1])*32,uy=(u[0]+u[1])*16,qx=(-u[1]-u[0])*32,qy=(-u[1]+u[0])*16,w=Math.ceil(Math.abs(ux)*len+Math.abs(qx)*1.6)+12,h=Math.ceil(Math.abs(uy)*len+Math.abs(qy)*1.6)+12,
   ax=Math.round(w/2-ux*len/2),ay=Math.round(h/2-uy*len/2),q=leinen(w,h),n=0,B=art==='rad'?null:klein(art),tief=rgb(60,42,26),hell=rgb(92,68,42);
  if(art==='rad'){var pxl=Math.hypot(ux,uy)*len,wk=Math.abs(ux)>Math.abs(uy)*2;[-.2,.2].forEach(function(v,j){for(n=0;n<pxl;n++){var e=n/pxl*len,h2=Math.abs(Math.sin((n>>2)*12.9+j*31+nr*7.3)*43758)%1,x=Math.round(ax+ux*e+qx*v),y=Math.round(ay+uy*e+qy*v);if(h2<(alt?.62:.16))continue;q.fillStyle=alt||h2<.4?hell:tief;q.fillRect(x-1,y,wk?2:3,wk?2:1);if(!alt&&h2>.86){q.fillStyle=hell;q.fillRect(x+2,y,1,1)}}})}
  else for(;n<3;n++){var z=(n+.5)*SPUR,i=nr*3+n,sw=(i&1?.16:-.16)+Math.sin(i*Math.PI/6)*.5*(nr>3?0:1);q.drawImage(B,Math.round(ax+ux*z+qx*sw),Math.round(ay+uy*z+qy*sw))}
  if(STK.size>60)STK.clear();b={c:q.canvas,ax:ax,ay:ay};STK.set(k,b);return b}
 function bodenNah(p){M.spuren=0;if(!schicht()||p.Z>2.2||T.st<SUCHT||T.st>KAMPF)return;var L=FEST||hier(),n=0,t0=performance.now();
  function lauf(x0,y0,x1,y1,f){var dx=dxW(x0,x1,WX),dy=y1-y0,d=Math.hypot(dx,dy);if(d>.3)f(x0,y0,[dx/d,dy/d],d)}
  function setz(art,x,y,u,len,nr,alt){var mx=x+u[0]*len/2,my=y+u[1]*len/2,m=punkt(mx,my,p.CX,p.CY,p.Z,p.W,p.H,true);if(!p.drin(m[0],m[1],80)||n>58||A.meerBei(A.umX(Math.floor(mx)),Math.floor(my)))return;var b=stueck(art,u,len,nr,alt),q=punkt(x,y,p.CX,p.CY,p.Z,p.W,p.H,true);p.unten('spur',b.c,q[0],q[1],b.ax,b.ay);n++}
  function raeder(alt){return function(x,y,u,d){var s=0,i=0;for(;s+3<=d&&i<400;s+=3,i++)setz('rad',x+u[0]*s,y+u[1]*s,u,3,i&3,alt);for(i=0;s+.6<=d;s+=.6,i++)setz('rad',x+u[0]*s,y+u[1]*s,u,.6,i&3,alt)}}
  lauf(T.x0,T.y0,L[0],L[1],raeder(0));ALT.forEach(function(a){lauf(a[0],a[1],a[2],a[3],raeder(1))});
  // vom Tier aus rückwärts gelegt: Die Tritte liegen fest, der Karren rollt darüber
  var art=T.klasse==='rind'?'huf':'pfote';lauf(L[0]+U[0]*2.2,L[1]+U[1]*2.2,T.zx,T.zy,function(x,y,u,d){for(var s=2.4,i=0;s<=d&&i<400;s+=2.4,i++)setz(art,x+u[0]*(d-s),y+u[1]*(d-s),u,2.4,i?i&3:4,0)});M.spuren=n;M.bodenMs=performance.now()-t0}
 // NK12c5: derselbe Zug mit den neuen Figuren, dem neuen Ochsen und dem Käfigwagen (gk/nah/kaefig.js). Reihenfolge und Abstände wie in plaetze(), nur steht der Ochse jetzt als eigenes Ding vor dem Wagen; bis 1× strecken sich die Abstände (N.strecke()). Auf der Straße steht jeder für sich auf dem Lauf, der Zug biegt also mit
 var OX_AB=.575;
 function malenNeu(p,N){TEILE.length=0;M.teile=0;M.fern=0;if(!T)return;var t0=performance.now(),G=N.strecke(),Z=p.Z,L=hier(),R=T.ladung.filter(function(e){return e.klasse==='rind'}).slice(0,2),geht=faehrt(),w=strasse(),v=w&&w.b<w.a?-1:1,k=G*(N.fern()?.85:1);
  function platz(a,q){var x,y,ux=U[0],uy=U[1];a*=k;if(w&&w.s!=null){var s=Math.max(0,Math.min(w.l.len,w.s+v*a/1024)),e=w.s+v*a/1024-s,b=w.R.punkt(w.l,s),b1=w.R.punkt(w.l,Math.max(0,s-WEICH)),b2=w.R.punkt(w.l,Math.min(w.l.len,s+WEICH)),dx=b2[0]-b1[0],dy=b2[1]-b1[1],d=Math.hypot(dx,dy);if(a&&d>1e-7&&d<1){ux=dx/d*v;uy=dy/d*v}var o=w.R.punkt(w.l,w.s),jx=dxW(o[0]*1024,b[0]*1024,WX),jy=(b[1]-o[1])*1024;if(Math.hypot(jx,jy)<Math.abs(a)*2+2){x=L[0]+jx+ux*e*1024*v;y=L[1]+jy+uy*e*1024*v}}
   if(x==null){x=L[0]+U[0]*a;y=L[1]+U[1]*a;ux=U[0];uy=U[1]}var qx=-uy,qy=ux;if(qx+qy<0){qx=-qx;qy=-qy}q*=N.fern()?k*.7:k;var h=punkt(x+qx*q,y+qy*q,p.CX,p.CY,Z,p.W,p.H,true);return{sx:h[0],sy:h[1],ux:ux,uy:uy}}
  var ka=platz(0,0);if(!p.drin(ka.sx,ka.sy,260*k/Z))return;PI=p;try{
  function teil(o){TEILE.push([o.sx,o.sy-10*G/Z])}
  function mann(id,i,a,q){var o=platz(a,q);teil(o);if(N.mann(p,id,{i:i,ux:o.ux,uy:o.uy,geht:geht},o.sx,o.sy))return;var F=A.fig(id),K=A.FK,re=bildRicht([o.ux,o.uy]);if(F)p.ding(id,F.c,(geht?K.gehen+(Math.floor(t0/110)+i*3)%8:K.stehen)*K.w,(re===0||re===2?0:1)*K.h,K.w,K.h,o.sx,o.sy,K.ax,K.ay,G)}
  var tiere=T.klasse==='rind'?[]:T.ladung.filter(function(e){return e.klasse!=='rind'&&DATEI[e.klasse]&&e.sorte}).slice(0,3).map(function(e){var t={id:A.arten()[e.art]||'su-'+e.sorte,datei:DATEI[e.klasse],sorte:e.sorte};N.tier(t);return t});
  var weg=w&&w.s!=null?w.s*1024:Math.hypot(dxW(T.x0,L[0],WX),L[1]-T.y0),ox=platz(OX_AB,0),hoch=N.gespann(p,'karren',{ux:ka.ux,uy:ka.uy,oux:ox.ux,ouy:ox.uy,takt:N.schritt('suche',weg,t0),faehrt:geht,fell:T.ochse&&OCHSE?N.fell(OCHSE.rasse):0,ware:T.klasse==='rind'?6:'cage',tiere:tiere},[ox.sx,ox.sy],[ka.sx,ka.sy]);teil(ka);teil(ox);
  // Rabies führt den Ochsen auf der Seite zum Betrachter, ein Stück vor ihm, die Kämpfer gehen vor ihm, damit alle zu sehen sind
  var ra=platz(OX_AB+.72,.24);teil(ra);N.rabies(p,{ux:ra.ux,uy:ra.uy,geht:geht},ra.sx,ra.sy);
  var ids=T.ids.filter(function(i){return i!==T.bait}),ab=NACH;if(T.ids.indexOf(T.bait)>=0)mann(T.bait,0,VORN+.55,0);ids.slice(0,2).forEach(function(id,i){mann(id,i+1,VORN-REIHE+.55,i?-SEITE:SEITE)});
  R.forEach(function(e,r){var a=-(RIND_AB+r*RIND_JE),o=platz(a,0),O=rind(e.sorte),f=Math.floor(t0/110),sf=[0,1,0,2][(f>>1)+r&3];teil(o);seilNah({id:r,sx:o.sx,sy:o.sy},ka,Z,G);if(O){var d=bildRicht([o.ux,o.uy]),b=geht&&O.schritt&&sf?O.schritt[sf-1][d]:O.stand[d];p.ding('rind'+r,b.c,0,0,b.w,b.h,o.sx,o.sy,b.ax,b.ay,G,{schatten:30*G})}});
  if(R.length)ab=RIND_AB+R.length*RIND_JE;ids.slice(2).forEach(function(id,i){mann(id,i+3,-(ab+Math.floor(i/2)*REIHE),i&1?-SEITE:SEITE)});
  hoch=hoch||20*G/Z;var w2=klein('wimpel');oben(w2,Math.round(ka.sx),Math.round(ka.sy-hoch-w2.height+2));if(T.st===FUND||T.st===KAMPF){var r=klein(T.st===FUND?'ruf':'kampf');oben(r,Math.round(ka.sx-4),Math.round(ka.sy-hoch-r.height-14))}
  }finally{PI=null}M.teile=TEILE.length;M.ms=performance.now()-t0;if(M.ms>M.maxMs)M.maxMs=M.ms;
  if(p.D.length&&(geht||jetzt()[0]||jetzt()[1]))root.AT3TRUPPS.neu();if(p.f!==1)TEILE.forEach(function(q){q[0]*=p.f;q[1]*=p.f})}
 function malenNah(p){if(!schicht())return;var N=root.AT3TRUPPS.neue(p);if(N){malenNeu(p,N);return}PI=p;try{malen(p.CX,p.CY,p.Z,p.W,p.H,0,true);if(p.D.length&&(faehrt()||jetzt()[0]||jetzt()[1]))root.AT3TRUPPS.neu();if(p.f!==1)TEILE.forEach(function(q){q[0]*=p.f;q[1]*=p.f})}finally{PI=null}}
 function malen(CX,CY,Z,W,H,lod,nah){if(nah&&!PI&&schicht())return;TEILE.length=0;M.teile=0;M.fern=0;if(!T)return;var t0=performance.now(),L=hier(),m=punkt(L[0],L[1],CX,CY,Z,W,H,nah);
  if(!nah){if(KARTE&&T.st!==FUND&&T.st!==KAMPF)strecke(L,CX,CY,Z,W,H);if(m[0]<-20||m[1]<-20||m[0]>W+20||m[1]>H+20)return;var P=klein('punkt'),w=klein('wimpel'),px=Math.round(m[0]),py=Math.round(m[1]);g.drawImage(P,px-4,py-3);g.drawImage(w,px,py-3-w.height);
   if(T.st===FUND||T.st===KAMPF)g.drawImage(klein(T.st===FUND?'ruf':'kampf'),px-13,py-16);TEILE.push([m[0],m[1]-4]);M.fern=1;M.ms=performance.now()-t0;return}
  if(m[0]<-320/Z-60||m[1]<-220/Z-60||m[0]>W+320/Z+60||m[1]>H+220/Z+60)return;
  var geht=faehrt(),dir=bildRicht(U),re=dir===0||dir===2?0:1,f=Math.floor(t0/110),R=T.ladung.filter(function(e){return e.klasse==='rind'}).slice(0,2),PL=plaetze(T.ids,T.bait,R.length,U),B=zug(dir),strick=[],i,ka=PL.filter(function(p){return p.t==='karren'})[0];
  PL.forEach(function(p){var q=punkt(L[0]+p.x,L[1]+p.y,CX,CY,Z,W,H,true);p.sx=q[0];p.sy=q[1];TEILE.push([q[0],q[1]-10/Z])});
  function karren(p){if(!B)return;var vd=A.verdeckt(L[0],L[1],B.ay);mal(vd?B.p:B.c,B,p.sx,p.sy,Z,'karren',PI&&{schatten:46})}
  for(i=0;i<PL.length;i++){var p=PL[i];if(p.t==='karren'){karren(p);if(!PI&&U[0]+U[1]<0)seile(PL,Z)}      // Stricke hängen hinten am Karren: fährt er nach hinten weg, liegen sie davor
   else if(p.t==='rind'){if(PI)seilNah(p,ka,Z);else if(U[0]+U[1]>=0&&!strick.length){strick.push(1);seile(PL,Z)}var e=R[p.id],O=rind(e.sorte),sf=[0,1,0,2][(f>>1)+p.id&3];if(O){var b=geht&&O.schritt&&sf?O.schritt[sf-1][dir]:O.stand[dir];mal(A.verdeckt(L[0]+p.x,L[1]+p.y,b.ay)?b.p:b.c,b,p.sx,p.sy,Z,'rind'+p.id,PI&&{schatten:30})}}
   else{var F=p.t==='rabies'?RAB:A.fig(p.id),K=p.t==='rabies'?RAB&&RAB.K:A.FK,vd=A.verdeckt(L[0]+p.x,L[1]+p.y,22);var nr=p.t==='rabies'?7:p.id|0,um=PI&&!geht&&blickt(t0,nr)?1-re:re;if(F)malBlatt(F,K,geht?K.gehen+((f+(p.id|0)*3)%8):K.stehen,um,p.sx,p.sy,Z,vd,p.t+nr);else if(p.t==='mann'){var E=A.pbild();if(E)mal(vd?E[dir].p:E[dir].c,E[dir],p.sx,p.sy,Z)}}}
  var hoch=(B?B.ay:20)/Z,w2=klein('wimpel');oben(w2,Math.round(ka.sx+(re?10:-10)/Z),Math.round(ka.sy-hoch-w2.height+2));
  if(T.st===FUND||T.st===KAMPF){var r=klein(T.st===FUND?'ruf':'kampf');oben(r,Math.round(ka.sx-4),Math.round(ka.sy-hoch-r.height-14))}
  M.teile=PL.length;M.ms=performance.now()-t0;if(M.ms>M.maxMs)M.maxMs=M.ms}
 // Wimpel und Rufzeichen; in der Schicht liegen sie über den Bäumen, der Wimpel weht
 function oben(b,x,y){if(!PI)g.drawImage(b,x,y);else PI.oben('wimpel',b.width===11?root.AT3TRUPPS.wehe(b,performance.now()):b,x,y)}
 // Wer steht, sieht sich ab und zu um
 function blickt(t,nr){return !root.AT3TRUPPS.still()&&Math.floor(t/1300+nr*1.7)%5===0}
 // Strick vom Karren zum Rind als kleines Bild, je Richtung (48) und Rind einmal
 function seilNah(p,ka,Z,G){G=G||1;var wi=Math.round(Math.atan2(U[1],U[0])/Math.PI*24),k='seil'+wi+':'+p.id,b=STK.get(k),a=wi*Math.PI/24,ux=Math.cos(a),uy=Math.sin(a),dx=(ux-uy)*32,dy=(ux+uy)*16,n=Math.hypot(dx,dy)||1,l=RIND_AB+p.id*RIND_JE;
  if(!b){var x0=-dx*.4,y0=-dy*.4-9,x1=-dx*l+dx/n*12,y1=-dy*l+dy/n*12-13,xm=-dx*l/2,ym=-dy*l/2-5,li=Math.floor(Math.min(x0,x1,xm))-2,ob=Math.floor(Math.min(y0,y1,ym))-2,q=leinen(Math.ceil(Math.max(x0,x1,xm))-li+3,Math.ceil(Math.max(y0,y1,ym))-ob+3);q.fillStyle=rgb(150,104,58);for(var i=0;i<=80;i++){var e=i/80,h=1-e;q.fillRect(Math.round(h*h*x0+2*h*e*xm+e*e*x1-li),Math.round(h*h*y0+2*h*e*ym+e*e*y1-ob),1,1)}
   b={c:q.canvas,ax:-li,ay:-ob};STK.set(k,b)}
  var vorn=Math.max(ka.sy,p.sy)+1/Z;PI.ding('seil',b.c,0,0,b.c.width,b.c.height,ka.sx,vorn,b.ax,b.ay+(vorn-ka.sy)*Z/G,G,{umriss:0,rand:0,schatten:0,zu:1})}
 // GK42: auf der neuen Karte von 1/512 bis 1/16: der vorhandene Karren mit Käfig als ein Bild, vorn der Lockvogel, darüber der Wimpel. K = Anzeige der Globuskarte
 var KB={};
 function malenGK(K,W,H){TEILE.length=0;M.teile=0;M.fern=0;if(!T)return;var t0=performance.now(),R=K.reisende,L=hier(),f=(A.cv.clientWidth||W)/W,p=K.lage.aufZ(L[0]/1024,L[1]/1024);if(KARTE&&(T.st===HIN||T.st===HEIM))streckeGK(K,f);if(!p||p[0]<-30||p[1]<-30||p[0]>K.B+30||p[1]>K.H+40)return;
  var n=K.lage.ansicht(),dir=R.dirVon(n.a*U[0]+n.b*U[1],n.c*U[0]+n.d*U[1],M.dir==null?-1:M.dir),B=zug(dir),w=wagen(),k=dir+':'+(w?w.id:'')+':'+T.ids.length+':'+T.ladung.length+':'+(B?B.kaefig|0:'-'),b=KB[k],q=[[32,16],[-32,16],[32,-16],[-32,-16]][dir],S2=1/f,x=p[0]/f,y=p[1]/f;M.dir=dir;
  if(!b&&B){var E=A.pbild(),F=E&&T.ids.length?E[dir]:null,X=[{b:B,x:0,y:0}];if(F)X.push({b:F,x:q[0]*1.05,y:q[1]*1.05});if(F&&T.ids.length>2)X.push({b:F,x:-q[0]*1.2,y:-q[1]*1.2});X.sort(function(a,c){return a.y-c.y});b=KB[k]=R.klein(X)}
  var wipp=faehrt()&&!K.still?Math.floor(t0/190)&1:0;if(b)g.drawImage(b.c,Math.round(p[0]-b.ax)*S2,Math.round(p[1]-b.ay-wipp)*S2,b.w*S2,b.h*S2);else{var P=klein('punkt');g.drawImage(P,Math.round(x-4),Math.round(y-3))}
  var h=b?b.h*S2:6,fw=klein('wimpel');g.drawImage(fw,Math.round(x),Math.round(y-h-fw.height*1.5+6),fw.width*1.5,fw.height*1.5);if(T.st===FUND||T.st===KAMPF)g.drawImage(klein(T.st===FUND?'ruf':'kampf'),Math.round(x-22),Math.round(y-h-14),13,18);TEILE.push([x,y-h/2]);M.fern=1;M.ms=performance.now()-t0}
 // gepunktet der restliche Weg, solange die Karte des Trupps offen ist
 function streckeGK(K,f){var w=strasse();if(!w)return;var s=w.s==null?w.a:w.s,v=w.b<s?-1:1,d=8/K.lage.k.z;g.fillStyle=rgb(140,44,24);for(var i=1;i<400&&(w.b-s-v*i*d)*v>0;i++){var p=w.R.punkt(w.l,s+v*i*d),q=K.lage.aufZ(p[0],p[1]);if(q)g.fillRect(Math.round(q[0]/f)-1,Math.round(q[1]/f)-1,3,3)}
  var e=w.R.punkt(w.l,w.b),z=K.lage.aufZ(e[0],e[1]);if(z){g.fillRect(Math.round(z[0]/f)-5,Math.round(z[1]/f)-1,11,3);g.fillRect(Math.round(z[0]/f)-1,Math.round(z[1]/f)-5,3,11)}}
 function seile(PL,Z){var ka=PL.filter(function(p){return p.t==='karren'})[0];g.strokeStyle=rgb(120,84,46);g.lineWidth=1;PL.forEach(function(p){if(p.t!=='rind')return;var dx=(U[0]-U[1])*32/Z,dy=(U[0]+U[1])*16/Z,n=Math.hypot(dx,dy)||1,l=12/Z;g.beginPath();g.moveTo(Math.round(ka.sx-dx*.4)+.5,Math.round(ka.sy-dy*.4-9/Z)+.5);g.quadraticCurveTo((ka.sx+p.sx)/2,(ka.sy+p.sy)/2-5/Z,Math.round(p.sx+dx/n*l)+.5,Math.round(p.sy+dy/n*l-13/Z)+.5);g.stroke()})}
 // Fernstufen: gepunktete Linie zum Ziel, solange die Karte des Trupps offen ist
 function strecke(L,CX,CY,Z,W,H){var dx=dxW(L[0],T.zx,WX),dy=T.zy-L[1],a=punkt(L[0],L[1],CX,CY,Z,W,H,false),b=[a[0]+(dx-dy)*32/Z,a[1]+(dx+dy)*16/Z],n=Math.min(80,Math.floor(Math.hypot(b[0]-a[0],b[1]-a[1])/7));g.fillStyle=rgb(140,44,24);
  for(var i=2;i<=n;i++){var x=a[0]+(b[0]-a[0])*i/n,y=a[1]+(b[1]-a[1])*i/n;if(x>-4&&y>-4&&x<W+4&&y<H+4)g.fillRect(Math.round(x)-1,Math.round(y)-1,2,2)}if(n>3){g.fillRect(Math.round(b[0])-4,Math.round(b[1])-1,9,2);g.fillRect(Math.round(b[0])-1,Math.round(b[1])-4,2,9)}}

 // ── Antippen und Karte ──
 function bei(cx,cy){if(!T||!TEILE.length)return false;var r=A.cv.getBoundingClientRect(),f=A.cv.width/(r.width||1),x=(cx-r.left)*f,y=(cy-r.top)*f,w=20*f;if(!TEILE.some(function(p){return Math.hypot(p[0]-x,p[1]-y)<w}))return false;zeige();return true}
 var kT=0;
 function el(){return document.getElementById('karte')}
 function mein(){return !!KARTE&&root.AT3SPIEL&&root.AT3SPIEL.angetippt===KARTE&&!!document.getElementById('suKarte')}
 function zeige(){if(!T)return false;KARTE='suche:'+T.q;FRAGT=false;HTML='';if(root.AT3SPIEL)root.AT3SPIEL.angetippt=KARTE;karte(true);A.plan();return true}
 function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function name(i){var G=root.AT3SPIEL&&root.AT3SPIEL.glad,p=G&&G.per&&G.per[i];return p&&p.name}
 function karte(neu){kT=performance.now();if(!KARTE||!TX)return;if(!neu&&HTML&&!mein()){KARTE='';FRAGT=false;A.plan();return}var e=el();if(!e||!T)return;
  var Z=zeilen(T,A.tick(),WX,tx,{artName:function(a){return NAMEN[a]},name:name,ochse:OCHSE&&(OCHSE.name||OCHSE.rasse)}),h='<div id="suKarte"><b>'+esc(Z[0])+'</b><br>'+esc(Z[1])+Z.slice(2).map(function(s){return'<br><span class="leise">'+esc(s)+'</span>'}).join('')+'<br><button type="button" class="knopf klein'+(FOLGT?' an':'')+'" data-su="folgen">'+esc(tx(FOLGT?'nichtfolgen':'folgen'))+'</button>'+
   (T.st<KAMPF?' <button type="button" class="knopf klein" data-su="zurueck">'+esc(tx(FRAGT===2?'zurueck.los':FRAGT?'zurueck.sicher':'zurueck'))+'</button>':'')+'</div>';
  if(h===HTML&&mein())return;HTML=h;e.innerHTML=h;e.querySelectorAll('[data-su]').forEach(function(b){b.onclick=function(){if(b.dataset.su==='folgen'){folgen(!FOLGT);return}if(!T||T.st>=KAMPF||FRAGT===2)return;if(!FRAGT){FRAGT=1;karte();return}FRAGT=2;A.kern.befehl('suchZurueck',{q:T.q});karte()}})}
 function daheim(){if(!mein()){KARTE='';return}KARTE='';HTML='';var l=LETZT,f=l&&l.fang&&l.fang.length?liste(l.fang):'',e=el();if(e)e.innerHTML='<b>'+esc(f?tx('daheim.fang',{was:f}):tx(l&&l.leer?'daheim.leer':'daheim'))+'</b>'}
 // Folgen: die Karte rückt je Bild auf den Karren, Ziehen beendet es
 function folgen(an){FOLGT=!!an&&!!T;if(FOLGT){A.folgeAus();letztT=-1;wecken()}karte();A.plan();return FOLGT}
 function folge(nah){var N=root.AT3TRUPPS;if(!nah&&N&&N.an())return;FEST=null;if(FOLGT&&T){var L=hier();A.blick(L[0],L[1]);if(nah)FEST=L}}      // NK15: in der neuen Nahansicht rückt die Kamera vor jedem Bild (gk/nah/trupps.js), der Karren steht darin genau dort (FEST)
 function ziehen(){if(FOLGT){FOLGT=false;karte()}}
 (root.AT3TRUPPQ=root.AT3TRUPPQ||{}).suche={nah:malenNah,boden:bodenNah,tipp:zeige,folge:folge,folgt:function(){return FOLGT}};
 return{meld:meld,boden:boden,malen:malen,malenGK:malenGK,weg:function(){return T&&strasse()?WEG:null},bei:bei,folge:folge,ziehen:ziehen,folgen:folgen,folgt:function(){return FOLGT},zeige:zeige,trupp:function(){return T},ort:function(){return T?hier():null},liste:function(){return TEILE.map(function(p){return p.slice()})},ende:function(){tot=true;clearTimeout(uhrN)},
  bild:function(dir){return T?zug(dir):null},mess:M}}

var SK={start:start,lage:lage,ort:ort,richtung:richtung,bildRicht:bildRicht,plaetze:plaetze,zeilen:zeilen,dauer:dauer,himmel:himmel,HALT:HALT,AEHNLICH:AEHNLICH};
if(NODE)module.exports=SK;else root.AT3SUCHKARTE=SK;
})(typeof window!=='undefined'?window:globalThis);
