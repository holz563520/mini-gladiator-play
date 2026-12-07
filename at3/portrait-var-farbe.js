// WAS DIE DATEI TUT: Profilbild-Varianten „Farben und Muster“ (AT3 Schritt PV15, BEWEGUNG_FAHRPLAN.md): Kleidfarben je Stand und Stoffmuster (Streifen, Karo, Punkte,
// Rauten, Zweifarbig, Borte, Verblichen, Fleckig, Flicken, Stickerei, Ranke) für die Nahaufnahme, dazu die kleinen Fassungen fürs Minibild und die Kartenfigur.
// Daten in daten/portrait-var-farbe.json (Anteile sind Vorschläge, Regel 11). Meldet jede Variante bei PORTRAIT.variante an (Schnittstelle PV, feld 'farbe');
// fehlt PORTRAIT noch, landet sie in root.PV_WARTE und PV0 holt sie nach. v.tuch ist die neue Kleidfarbe (AT3-64), die mini und karte ebenfalls tragen.
// zeichne(Z): nur in der Ebene 'rumpf' (Z.q = Ebene, in der das Kleid liegt). Zeichnet Kleid, Tracht und Kleiderspuren mit den PB1-Zeichnern in einen Zahlenpuffer nach (Stoffkarte),
// malt das Muster nur auf Pixel in den Tönen der Kleidfarbe (Licht, Mitte, Schatten bleiben, Umriss, Haut und Tracht unberührt), als Läufe gleicher Farbe (fillRect).
// Kein Math.random, kein Zustand außerhalb: Flicken und Flecken kommen aus Z.zz (fest je Person). Kosten: einmal je Person und Kopfstellung (PB1 merkt die Ebene).
(function(root){
'use strict';
var NAME='farbe';
function daten(){
 try{if(typeof module!=='undefined'&&module.exports&&typeof require==='function')return JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'daten','portrait-var-farbe.json'),'utf8'))}catch(e){}
 try{var x=new root.XMLHttpRequest(),v=(root.location&&(root.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||'';x.open('GET','daten/portrait-var-farbe.json?v='+v,false);x.send();
  if(x.status===200||x.status===0&&x.responseText)return JSON.parse(x.responseText)}catch(e){}
 return null}

function rgb(h){return(parseInt(h.slice(1,3),16)<<16)|(parseInt(h.slice(3,5),16)<<8)|parseInt(h.slice(5,7),16)}
var HELLER={o:'d',d:'m',m:'l',l:'h',h:'h'},DUNKLER={h:'l',l:'m',m:'d',d:'o',o:'o'};
function kragen(y,tief){var u=(y-80)/(17+tief);return u<1&&u>=0?21*Math.sqrt(1-u*u):0}   // wie portraitbild.js kragen

// Muster: f(x, y, k) mit x relativ zur Körpermitte, y in Bildzeilen, k = Ton des Stoffpixels ('d','m','l','h') → neue Farbe (Text) oder null (Stoff bleibt).
// Gibt nur fertige Farbtexte zurück (keine neuen Listen je Pixel), damit der Durchlauf über die rund 3.000 Stoffpixel billig bleibt.
function muster(V,Z){var P=V.farbe?Z.toene(V.farbe):null,T=Z.toene(Z.aus.tuch),A=Z.aus,tief=/^toga/.test(A.kleidung)?6:A.kleidung==='kittel-eng'?-5:0,i,L=[],y,
  PD={},PH={};if(P)for(var t in HELLER){PD[t]=P[DUNKLER[t]];PH[t]=P[HELLER[t]]}var TH={};for(t in HELLER)TH[t]=T[HELLER[t]];
 switch(V.muster){
  case 'streifen':return function(x,y,k){return (x+256)%7<2?P[k]:null};
  case 'karo':return function(x,y,k){var a=(x+256)%10<2,b=y%10<2;return a&&b?PD[k]:a||b?P[k]:null};
  case 'punkte':return function(x,y,k){var c=x+256;return c%8<2&&(y+((c>>3)&1)*4)%8<2?(k==='d'?P.d:P.m):null};
  case 'rauten':return function(x,y,k){var s=Math.abs((x+256)%12-6)+Math.abs((y+6)%12-6);return s===5?P[k]:s===0?P.h:null};
  case 'zweifarbig':return function(x,y,k){return x>0?P[k]:x===0?T.o:null};
  case 'saum':return function(x,y,k){if(y===97||y===101)return P.d;if(y>97&&y<101)return y===99&&(x+256)%4===0?P.h:P[k];return null};
  case 'verblichen':return function(x,y,k){var c=x+256;return y<88+((c*7)&3)||c%13===0&&y<100?TH[k]:null};
  case 'fleckig':for(i=0;i<6;i++)L.push({x:Math.round(-44+Z.zz(510+i)*88),y:Math.round(84+Z.zz(520+i)*18),r:3+Math.round(Z.zz(530+i)*3)});
   return function(x,y,k){for(var j=0;j<6;j++){var b=L[j],dx=x-b.x,dy=(y-b.y)*1.4,d=dx*dx+dy*dy;if(d<(b.r-1)*(b.r-1)||d<b.r*b.r&&(x+y)%2)return P[k]}return null};
  case 'flicken':var F=(V.flicken||[]).map(function(c){return Z.toene(c)});if(!F.length)return null;
   for(i=0;i<5;i++)L.push({x:Math.round(-48+Z.zz(540+i)*84),y:Math.round(84+Z.zz(550+i)*14),w:7+Math.round(Z.zz(560+i)*6),h:5+Math.round(Z.zz(570+i)*4),T:F[Math.floor(Z.zz(580+i)*F.length)%F.length]});
   return function(x,y,k){for(var j=4;j>=0;j--){var b=L[j],u=x-b.x,v=y-b.y;if(u<0||v<0||u>=b.w||v>=b.h)continue;
     if(u===0||v===0||u===b.w-1||v===b.h-1)return(u+v)%2?'#d8c499':b.T.o;return b.T[k]}return null};   // grobe Stiche, wer näht schon ordentlich für Tote
  case 'stickerei':var IO=[];for(y=0;y<104;y++)IO[y]=kragen(y,tief);
   return function(x,y,k){var io=IO[y],ax=x<0?-x:x,c=x+256;
    if(io&&ax>=io&&ax<io+5)return(x+y)%3===0?P.h:ax<io+1?P.d:P.m;
    if(y===96)return P.m;if(y===95&&c%4===0||y===97&&c%4===2)return P.l;return null};
  case 'ranke':var CX=[];for(y=0;y<104;y++)CX[y]=Math.round(2.5*Math.sin(y*.55));
   return function(x,y,k){var w=CX[y],m=y%5;for(var s=-30;s<=30;s+=60){var cx=s+w;if(x===cx)return P.d;if(m===0&&(x===cx+1||x===cx+2)||m===2&&(x===cx-1||x===cx-2))return P.l}return null};
 }
 return null}

// Stoffkarte der Rumpf-Ebene (Zeilen 78–103) ohne Auslesen des Bilds: Kleid, Tracht und Spuren auf dem Kleid werden mit denselben PB1-Zeichnern (PORTRAIT._zeichner) und
// demselben Z in einen Zahlenpuffer nachgezeichnet (Rundung wie portraitbild.js vor()). Auslesen der Grafik kostet im Testbrowser 1,5–2 ms (4× gedrosselt), das hier 0,2 ms.
// Fehlen die Zeichner (fremder Aufrufer), wird ausgelesen (getImageData).
// Ersetzt eine Kleidungsvariante (PV1–PV14) das PB1-Kleid, passt die nachgezeichnete Stoffkarte nicht: dann wird ausgelesen (genau, etwas teurer)
function fremdKleid(Z){return !!(Z.aus&&Z.aus.vf&&Z.aus.vf.kleidung)}
var Y0=78,H=26,FZ={},MERK=new Map(),MERKMAX=40;
function malRechtecke(q,FL,OUT){if(!q||!OUT.length||typeof q.fillRect!=='function')return;var sv=typeof q.save==='function'&&typeof q.setTransform==='function';if(sv){q.save();q.setTransform(1,0,0,1,0,0)}var j=-1;
 for(var m=0;m<OUT.length;m+=5){if(OUT[m]!==j){j=OUT[m];q.fillStyle=FL[j]}q.fillRect(OUT[m+1],OUT[m+2],OUT[m+3],OUT[m+4])}if(sv)q.restore()}
function rgb1(c){var n=FZ[c];if(n==null)n=FZ[c]=/^#[0-9a-f]{6}$/i.test(c)?rgb(c)+1:0;return n}
function stoffkarte(Z){var P=root.PORTRAIT&&root.PORTRAIT._zeichner;if(!P||typeof P.kleid!=='function'||fremdKleid(Z))return null;
 var B=new Int32Array(160*H),Zk={};for(var k in Z)Zk[k]=Z[k];
 Zk.r=function(x,y,w,h,col){var x0=Math.round(x),y0=Math.round(y),x1=x0+Math.max(1,Math.round(w)),y1=y0+Math.max(1,Math.round(h)),n=rgb1(col);
  if(x0<0)x0=0;if(x1>160)x1=160;if(y0<Y0)y0=Y0;if(y1>Y0+H)y1=Y0+H;if(x1<=x0)return;for(var yy=y0;yy<y1;yy++){var o=(yy-Y0)*160;if(x1-x0===1)B[o+x0]=n;else B.fill(n,o+x0,o+x1)}};
 Zk.form=function(y0,y1,fn,T,o){P.form(Zk.r,y0,y1,fn,typeof T==='string'?P.toene(T):T,o)};Zk.kasten=function(x,y,w,h,T){P.kasten(Zk.r,x,y,w,h,typeof T==='string'?P.toene(T):T)};
 try{P.kleid(Zk);if(P.tracht)P.tracht(Zk);if(P.spuren)P.spuren(Zk,'kleid')}catch(e){return null}
 return B}

function zeichner(V){return function(Z){
 if(!V.muster||!Z||Z.ebene!=='rumpf'||!Z.aus||Z.aus.kleidung==='lendentuch'||typeof Z.toene!=='function')return;
 var q=Z.q,A=Z.aus;
 // Ergebnis merken, wenn es nicht von der Person abhängt (Muster ohne Z.zz, Kleid und Tracht ohne Zufallsteile, keine Kleiderspuren): dann malt die nächste Person
 // mit gleichem Kleid nur noch die gemerkten Rechtecke. Flicken, Flecken, Lumpen, Fell und Spuren werden je Person gerechnet.
 var merkbar=!!(root.PORTRAIT&&root.PORTRAIT._zeichner)&&!fremdKleid(Z)&&!/^(flicken|fleckig)$/.test(V.muster)&&A.kleidung!=='lumpen'&&A.tracht!=='fell'&&!(A.spuren||[]).some(function(s){return s.wo==='kleid'}),
  key=V.kurz+'|'+A.kleidung+'|'+(A.tracht||'')+'|'+A.tuch+'|'+Math.round(Z.x0),alt=merkbar&&MERK.get(key),OUT=[];
 if(alt){if(q)malRechtecke(q,alt.FL,alt.OUT);Z.pv15=alt.neu;Z.pv15lauf=alt.OUT.length/5;Z.pv15weg='gemerkt';if(root.performance)Z.pv15ms=[0,0,0];return}
 var f=muster(V,Z);if(!f)return;
 var PF=root.performance,t0=PF?PF.now():0,T=Z.toene(Z.aus.tuch),sx=Math.round(Z.x0),x,y,i,c,k,v,neu=0,
  Vd=rgb(T.d)+1,Vm=rgb(T.m)+1,Vl=rgb(T.l)+1,Vh=rgb(T.h)+1,B=stoffkarte(Z),U=null,d=null,LE=new Uint8Array(new Uint32Array([1]).buffer)[0]===1,F={};
 function u32(h){var n=rgb(h),r=n>>16,g=(n>>8)&255,b=n&255;return(LE?((255<<24)|(b<<16)|(g<<8)|r):((r<<24)|(g<<16)|(b<<8)|255))>>>0}
 if(!B){   // Ersatzweg: Bild auslesen
  if(!q||typeof q.getImageData!=='function')return;try{d=q.getImageData(0,Y0,160,H)}catch(e){return}
  U=new Uint32Array(d.data.buffer,d.data.byteOffset,d.data.length>>2);B=new Int32Array(160*H);var W={};W[u32(T.d)]=Vd;W[u32(T.m)]=Vm;W[u32(T.l)]=Vl;W[u32(T.h)]=Vh;
  for(i=0;i<B.length;i++){v=W[U[i]];if(v)B[i]=v}}
 var t1=PF?PF.now():0;
 // Muster als Rechtecke gleicher Farbe: ein Durchgang sammelt waagrechte Läufe je Farbe, gleiche Läufe in Folgezeilen werden zusammengelegt.
 // fillStyle einmal je Farbe, kein Bild hochladen (wenige Hundert fillRect wie PB1 selbst). Ersatzweg: zurück ins ausgelesene Bild.
 var FL=[],FN={},WL=[],lc=0,lx=0;
 for(y=0;y<H;y++){var o=y*160;lc=0;
  for(x=0;x<160;x++){i=o+x;v=B[i];var fn=0;
   if(v){k=v===Vm?'m':v===Vd?'d':v===Vl?'l':v===Vh?'h':null;if(k){c=f(x-sx,y+Y0,k);if(c){neu++;
     if(U){var n=F[c];if(n==null)n=F[c]=u32(c);U[i]=n;continue}
     fn=FN[c];if(!fn){FL.push(c);WL.push([-1,y-1]);fn=FN[c]=FL.length}}}}
   if(fn!==lc){if(lc)WL[lc-1].push(lx,x-lx);lc=fn;lx=x}
   }
  if(lc)WL[lc-1].push(lx,160-lx)
  if(!U)for(var j0=0;j0<WL.length;j0++)WL[j0].push(-1,y)}   // Zeilenmarke
 var t2=PF?PF.now():0;
 if(q&&U){if(neu)try{q.putImageData(d,0,Y0)}catch(e){}}
 else if(neu){   // Läufe derselben Lage und Länge in Folgezeilen zu Rechtecken zusammenlegen (Streifen, senkrechte Karolinien, Borten); je Farbe zwei Zeiger
    for(var j=0;j<WL.length;j++){var R=WL[j],yy=0,A0=[],A1=[],m=0;   // A0: offene Rechtecke [x, w, y0] der Vorzeile, nach x sortiert
   while(m<=R.length){var e=m;while(e<R.length&&R[e]>=0)e+=2;var p0=0;   // Läufe dieser Zeile: R[m..e)
    for(var r0=m;r0<e;r0+=2){var rx=R[r0],rw=R[r0+1];while(p0<A0.length&&A0[p0][0]<rx){var o3=A0[p0++];OUT.push(j,o3[0],o3[2]+Y0,o3[1],yy-o3[2])}
     if(p0<A0.length&&A0[p0][0]===rx&&A0[p0][1]===rw)A1.push(A0[p0++]);else A1.push([rx,rw,yy])}
    while(p0<A0.length){o3=A0[p0++];OUT.push(j,o3[0],o3[2]+Y0,o3[1],yy-o3[2])}
    var t3=A0;A0=A1;A1=t3;A1.length=0;if(e>=R.length)break;yy=R[e+1]+1;m=e+2}
   for(p0=0;p0<A0.length;p0++){o3=A0[p0];OUT.push(j,o3[0],o3[2]+Y0,o3[1],yy+1-o3[2])}}
  if(merkbar){if(MERK.size>=MERKMAX)MERK.delete(MERK.keys().next().value);MERK.set(key,{FL:FL,OUT:OUT,neu:neu})}
  malRechtecke(q,FL,OUT)}
 Z.pv15=neu;Z.pv15lauf=U?0:OUT.length/5;Z.pv15weg=U?'auslesen':'stoffkarte';if(PF)Z.pv15ms=[t1-t0,t2-t1,PF.now()-t2]}}

function variante(V){
 return {id:NAME+':'+V.kurz,stand:V.stand,feld:'farbe',anteil:V.anteil,tuch:V.tuch,muster:V.muster||null,
  zeichne:zeichner(V),
  mini:{tuch:V.tuch,hut:null,ton:null},
  karte:{tuch:V.tuch,hut:null,akzent:V.farbe||(V.flicken&&V.flicken[0])||null},
  de:V.de,witz:V.witz}}

var D=daten(),LISTE=D&&Array.isArray(D.varianten)?D.varianten.map(variante):[];
LISTE.forEach(function(v){try{if(root.PORTRAIT&&typeof root.PORTRAIT.variante==='function')root.PORTRAIT.variante(v);else(root.PV_WARTE=root.PV_WARTE||[]).push(v)}catch(e){}});
var API={varianten:LISTE,muster:muster,zeichner:zeichner,leeren:function(){MERK.clear()},gemerkt:function(){return MERK.size}};
root.PV_FARBE=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof self!=='undefined'?self:this);
