// WAS DIE DATEI TUT: Besucher als echte Figuren im Lasttest mit Originalgrafik (Schritt N12e0b, Hauptkern, nur ?nosave&lasttest=K). Die Rechnung bleibt der
// Pixeltest-Kern besucherlast.js (eigener Hintergrundkern, 10 Schritte/s, feste Zahlenfelder) auf dem Lauffeld der Probewelt (lastpark.js liefert lauf, x0, y0:
// gleiche Lage wie die gebauten Wege). Hier wird nur gezeichnet, über den Haken KARTE.lastMaler in weltkarte.js: Lage zwischen zwei Meldungen gleitend,
// nur wer im Bild ist, Figuren mit den Kartenblättern der 60 Besuchertypen aus 2.0 (dieselben wie die Arena-Zuschauer AR2b/F1b: KA.kfiguren btypen,
// KARTE.besucherBlaetter), Gehen 8 je Blickrichtung aus der Bewegung, Stehen ohne Bewegung; fehlt ein Blatt, Ersatzbild und Meldung (opt.beiFehlt).
// Fernstufen (Zoom ab PUNKT_Z) und mehr als GR_BILD Sichtbare: Punkte in der Farbe des Typs (nach Farbe gebündelt, ein fillStyle je Typ). Regler 500–50.000
// unter der Karte, dazu Anzeige Sichtbare, Figuren, Punkte, Bilder/s, Zeichenzeit, Kernzeit. Zahlen Vorschläge (Regel 11), Grenzen aus N12e0c (gemessen):
// höchstens 600 Figuren je Bild, darüber Punkte; höchstens 8.000 Punkte, darüber nur jeder n-te Besucher (fest nach Nummer).
// Nur Test: kein Spielstand, kein Gameplay. Notausschalter ?n12e0b=0 (Park ohne Besucher wie N12e0a). Kerne: Rechnung im eigenen Kern, Hauptkern malt nur.
// Kosten je Bild: eine Schleife über alle Besucher (Lage und Bildprüfung), Zeichnen nur für Sichtbare; wächst mit der Besucherzahl, nie mit der Welt (Regel 14).
(function(root){
'use strict';
var GR_BILD=600, PUNKT_Z=4, PUNKT_MAX=8000, MIN=500, MAX=50000, STANDARD=5000;      // Vorschläge (Regel 11); N12e0c gemessen: Figuren bis 600 je Bild, Punkte ab Stufe 2, höchstens 8.000 Punkte
var N12E0C=!/[?&]n12e0c=0/.test(location.search);      // N12e0c-Grenzen; ?n12e0c=0 = Grenzen aus N12e0b (1.500 Figuren, Punkte unbegrenzt)
if(!N12E0C){GR_BILD=1500;PUNKT_MAX=1e9}
var FACH=16, KW=null, E=null, KARTE=null, OPT=null, prev=null, cur=null, FA=null, tCur=0, dt=100, typ=null, n=0, kernMs=0, an=false;
var VX=new Float32Array(0), VY=new Float32Array(0), VI=new Int32Array(0), VR=new Uint8Array(0), FARBE={}, fehltL=[], fehltS={}, meldT=0;
var ST={n:0,schleifeMs:0,sicht:0,figuren:0,punkte:0,malMs:0,maxMalMs:0,kernMs:0,fps:0,fehlt:0}, fpsN=0, fpsT=0, h0=null, leiste=null, anzT=0;
function typ60(i){return typ&&i<typ.length?((typ[i]*3+i%3)%60):i%60}      // Kern kennt 20 Typen, die Karte 60: fest aus Typ und Nummer
function platz(k){if(VX.length>=k)return;var m=Math.max(k,VX.length*2,2048);VX=new Float32Array(m);VY=new Float32Array(m);VI=new Int32Array(m);VR=new Uint8Array(m)}
function farbe(A,ty){var f=FARBE[ty];if(f&&f.echt)return f.s;var F=A.fig(ty);
 if(F&&F.c){try{var K=A.FK,x=F.c.getContext('2d'),d=x.getImageData(K.stehen*K.w,0,K.w,K.h).data,r=0,g=0,b=0,m=0;for(var i=0;i<d.length;i+=4)if(d[i+3]){r+=d[i];g+=d[i+1];b+=d[i+2];m++}
  if(m){FARBE[ty]={s:'rgb('+Math.round(r/m)+','+Math.round(g/m)+','+Math.round(b/m)+')',echt:1};return FARBE[ty].s}}catch(e){}}
 if(!f)f=FARBE[ty]={s:'hsl('+(ty*47%360)+',35%,'+(42+ty%3*8)+'%)'};return f.s}
// ── Zeichnen (über KARTE.lastMaler, nach den Arena-Zuschauern) ──
function malen(A,CX,CY,Z,W,H){if(!cur||!n)return false;var t0=performance.now(),c=A.cam(),g=A.g,f=Math.min(1,Math.max(0,(t0-tCur)/dt)),i,k=0;
 var bx=E.x0+Math.round((c.x-(E.x0+E.w/2))/A.WX)*A.WX,y0=E.y0;
 if(h0==null){var hh=A.hoeheBei(A.umX(Math.floor(E.mx)),Math.floor(E.my));if(hh!=null)h0=hh}var hz=(h0==null?c.z:h0)*8;
 // Park ganz außerhalb des Bilds: nichts tun
 var ex=[[0,0],[E.w,0],[0,E.h],[E.w,E.h]].map(function(p){var x=bx+p[0],y=y0+p[1];return[((x-y)*32-CX)/Z+W/2,((x+y)*16-hz-CY)/Z+H/2]});
 if(Math.max.apply(null,ex.map(function(p){return p[0]}))<-64||Math.min.apply(null,ex.map(function(p){return p[0]}))>W+64||Math.max.apply(null,ex.map(function(p){return p[1]}))<-64||Math.min.apply(null,ex.map(function(p){return p[1]}))>H+96){ST.sicht=ST.figuren=ST.punkte=0;zaehl(t0);return true}
 platz(n);var P=prev&&prev.length>=2*n?prev:null,mL=-48,mR=W+48,mO=-64,mU=H+96,kx=32/Z,ky=16/Z,ox=W/2-CX/Z+bx*kx-y0*kx,oy=H/2-(CY+hz)/Z+bx*ky+y0*ky;
 function eins(i){var qx=cur[2*i],qy=cur[2*i+1],px=qx,py=qy,r=0;if(P){var ax=P[2*i],ay=P[2*i+1];px=ax+(qx-ax)*f;py=ay+(qy-ay)*f;var dx=qx-ax,dy=qy-ay;if(dx||dy)r=(dx-dy)>=0?1:2}else r=1;
  var X=px/16,Y=py/16,sx=(X-Y)*kx+ox,sy=(X+Y)*ky+oy;if(sx<mL||sx>mR||sy<mO||sy>mU)return;VX[k]=sx;VY[k]=sy;VI[k]=i;VR[k]=r;k++}
 if(FA&&FA.ord.length===n){      // nur Blöcke im Bild: Bildecken zurück in Parkfelder (X−Y aus sx, X+Y aus sy), Rand 1 Block
  var u0=(mL-ox)/kx,u1=(mR-ox)/kx,v0=(mO-oy)/ky,v1=(mU-oy)/ky,C=FA.C,bx0=Math.max(0,Math.floor((u0+v0)/2/C)-1),bx1=Math.min(FA.bw-1,Math.floor((u1+v1)/2/C)+1),
   by0=Math.max(0,Math.floor((v0-u1)/2/C)-1),by1=Math.min(FA.bh-1,Math.floor((v1-u0)/2/C)+1),O=FA.ord,FF=FA.fach,bb=0;
  for(var by=by0;by<=by1;by++)for(var bx2=bx0;bx2<=bx1;bx2++){var b=by*FA.bw+bx2,e2=FF[b+1];for(var j0=FF[b];j0<e2;j0++)eins(O[j0]);bb++}ST.bloecke=bb}
 else for(i=0;i<n;i++)eins(i);
 ST.schleifeMs=performance.now()-t0;var punkte=Z>=PUNKT_Z||k>GR_BILD;ST.sicht=k;
 if(punkte){var pw=Math.max(1,Math.round(6/Z)),ph=Math.max(2,Math.round(14/Z)),cnt=new Int32Array(61),o=new Int32Array(61),ord=new Int32Array(k);
  for(i=0;i<k;i++)cnt[typ60(VI[i])+1]++;for(i=1;i<61;i++)cnt[i]+=cnt[i-1];o.set(cnt);for(i=0;i<k;i++)ord[o[typ60(VI[i])]++]=i;
  var sch=Math.ceil(k/PUNKT_MAX),gm=0;      // N12e0c: über PUNKT_MAX nur jeder sch-te Besucher (fest nach Nummer, flackert nicht), Rest zeigt die Dichte
  for(var ty=0;ty<60;ty++){if(cnt[ty+1]===cnt[ty])continue;g.fillStyle=farbe(A,ty);for(var j=cnt[ty];j<cnt[ty+1];j++){var q=ord[j];if(sch>1&&VI[q]%sch)continue;gm++;g.fillRect(Math.round(VX[q]-pw/2),Math.round(VY[q]-ph),pw,ph)}}
  ST.figuren=0;ST.punkte=gm}
 else{var K=A.FK,ord2=new Array(k);for(i=0;i<k;i++)ord2[i]=i;ord2.sort(function(a,b){return VY[a]-VY[b]});var dw=Math.max(1,Math.round(K.w/Z)),dh=Math.max(1,Math.round(K.h/Z)),PB=A.pbild();
  for(i=0;i<k;i++){var q2=ord2[i],id=VI[q2],ty2=typ60(id),F=A.fig(ty2),sx2=VX[q2],sy2=VY[q2];
   if(F){var re=VR[q2]===2?1:0,fr=VR[q2]?K.gehen+((Math.floor(t0/110)+id)%8):K.stehen;g.drawImage(F.c,fr*K.w,re*K.h,K.w,K.h,Math.round(sx2-K.ax/Z),Math.round(sy2-K.ay/Z),dw,dh);continue}
   if(!fehltS[ty2]){fehltS[ty2]=1;fehltL.push(ty2)}
   var B=PB&&PB[VR[q2]===2?1:0];if(B)g.drawImage(B.c,Math.round(sx2-B.ax/Z),Math.round(sy2-B.ay/Z),Math.max(1,Math.round(B.w/Z)),Math.max(1,Math.round(B.h/Z)));
   else{g.fillStyle=A.ersatz;g.fillRect(Math.round(sx2-3/Z),Math.round(sy2-20/Z),Math.max(2,Math.round(6/Z)),Math.max(3,Math.round(20/Z)))}}
  ST.figuren=k;ST.punkte=0;if(fehltL.length&&OPT&&OPT.beiFehlt&&t0-meldT>250){meldT=t0;setTimeout(OPT.beiFehlt,0)}}
 ST.fehlt=fehltL.length;ST.malMs=performance.now()-t0;if(ST.malMs>ST.maxMalMs)ST.maxMalMs=ST.malMs;zaehl(t0);return true}
function zaehl(t){fpsN++;if(!fpsT)fpsT=t;if(t-fpsT>=1000){ST.fps=Math.round(fpsN*1000/(t-fpsT));fpsN=0;fpsT=t;anzeige()}}
// ── Regler und Anzeige unter der Karte ──
function zahl(v){return String(v).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
function anzeige(){if(!leiste||!OPT)return;var T=OPT.t;leiste.querySelector('#lastZahl').textContent=zahl(ST.n);
 leiste.querySelector('#lastMess').textContent=T('probe.lastMess',{s:zahl(ST.sicht),f:zahl(ST.figuren),p:zahl(ST.punkte),fps:ST.fps,ms:ST.malMs.toFixed(1),k:ST.kernMs.toFixed(1)})}
function leisteBauen(el){if(!el||!el.parentNode||document.getElementById('lastLeiste'))return;var T=OPT.t,d=document.createElement('div');d.id='lastLeiste';d.className='karte';
 d.innerHTML='<label for="lastRegler">'+T('probe.lastRegler')+' <b id="lastZahl"></b></label><input id="lastRegler" type="range" min="'+MIN+'" max="'+MAX+'" step="500" value="'+ST.n+'" style="width:100%"><br><span id="lastMess" class="leise"></span>';
 el.parentNode.insertBefore(d,el.nextSibling);leiste=d;var R=d.querySelector('#lastRegler');
 R.addEventListener('input',function(){ST.n=+R.value;anzeige();clearTimeout(anzT);anzT=setTimeout(function(){anzahl(+R.value)},120)});anzeige()}
// ── Start, Anzahl, Stopp ──
function start(erg,karte,opt){if(an||!erg||!erg.lauf||!karte||!karte.lastMaler)return false;E=erg;KARTE=karte;OPT=opt||{};an=true;
 var q=/[?&]besucher=(\d+)/.exec(location.search),N=Math.max(MIN,Math.min(MAX,+(OPT.n||(q&&q[1])||STANDARD)));ST.n=N;
 KW=new Worker('besucherlast.js'+(OPT.v?'?v='+OPT.v:''));
 KW.onmessage=function(e){var d=e.data,t=performance.now();if(d.art==='typ'){typ=d.typ;return}if(d.art!=='pos')return;
  if(tCur){var s=t-tCur;if(s>20&&s<500)dt=dt*.7+s*.3}prev=cur;cur=d.xy;FA=d.ord?{ord:d.ord,fach:d.fach,C:d.C,bw:d.bw,bh:d.bh}:null;tCur=t;n=d.n;ST.kernMs=d.ms;if(KARTE)KARTE.plan()};
 KW.postMessage({art:'start',w:erg.w,h:erg.h,lauf:erg.lauf,n:N,seed:7,faecher:FACH});karte.lastMaler(malen);leisteBauen(OPT.el);return true}
function anzahl(N){N=Math.max(MIN,Math.min(MAX,N|0));ST.n=N;if(KW)KW.postMessage({art:'anzahl',n:N});if(leiste)leiste.querySelector('#lastRegler').value=N;anzeige();return N}
function stopp(){if(KW){KW.postMessage({art:'stopp'});KW.terminate();KW=null}if(KARTE)KARTE.lastMaler(null);an=false;cur=prev=null;n=0;if(leiste){leiste.remove();leiste=null}}
// Fehlende Blätter: fehlt() gibt die Typen einmal heraus (gelten dann als bestellt), nochmal(L) nach einem gescheiterten Auftrag
function fehlt(){return fehltL.splice(0)}
function nochmal(L){(L||[]).forEach(function(ty){fehltS[ty]=0})}
root.AT3LASTBES={start:start,anzahl:anzahl,stopp:stopp,fehlt:fehlt,nochmal:nochmal,stats:function(){var s={};for(var k in ST)s[k]=ST[k];s.an=an;return s},
 GR_BILD:GR_BILD,PUNKT_Z:PUNKT_Z,PUNKT_MAX:PUNKT_MAX,MIN:MIN,MAX:MAX,STANDARD:STANDARD,_typ60:typ60};
})(typeof self!=='undefined'?self:this);
