// WAS DIE DATEI TUT: Arbeiter der Außenposten im Sichtbereich (AT3 Schritt N8b, 29.11.2026): gehen aus der Hütte zur Arbeit und zurück, verschwinden im Stollen
// der Mine und kommen mit Erz heraus, Holzfäller schlagen an Bäumen neben dem Lager, Jäger streifen durch den Wald des Postens und kommen mit Fleisch zurück.
// Zwei Teile: wege(o) rechnet im Bildkern einmal je Posten, der ins Fenster kommt, aus dem Postenplan (stadtbild.js postenPlan: P.posten.haus, ziel, begeh
// 'f'/'p' begehbar) die Wege je Arbeiter (Breitensuche im Plan, höchstens 18 × 18 Felder, unter 0,1 ms). lage(r, a, tick) rechnet auf der Karte die Lage
// jetzt, nur aus Spielzeit und Weg (kein Zustand, kein Takt im Weltkern, nichts gespeichert): gleicher Seed + gleicher Posten + gleiche Zeit = gleiches Bild.
// Kosten (Regel 14): nur Posten, die der Bildkern gerade hält (Fenster um den Blick); Karte je sichtbarem Arbeiter ein paar Rechenschritte. Fern bleibt der
// Posten eine Zahl in der Ortsbilanz. Kerne: Wege im Bildkern, Lage und Zeichnen auf dem Hauptkern (nur Gleiten wie die Arbeiter G7, Regel 13).
// Zahlen sind Vorschläge (Regel 11): höchstens SICHT Leute je Posten sichtbar, TF Ticks je Feld, Arbeitszeiten ZEIT, Pause in der Hütte RUHE.
// Notausschalter ?n8b=0 (keine Postenarbeiter). Wiederverwendet: Postenplan und Begehbarkeit (N6b4b4), Figurenblätter der Besuchertypen mit Axt und Lasten (F1b, AR2b).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n8b=0/.test(root.location.search||''));
var SICHT=6, TF=12, RUHE=360, MAXP=24;
// je Anlage: Art der Arbeit (innen = im Stollen verschwunden, axt = Schlag-Haltung, stehen), Dauer in Ticks, Last beim Rückweg (Index in figurbild.js WAREN + 1)
var ZEIT={mine:['innen',720,2],bruch:['axt',480,2],holz:['axt',480,5],koehler:['axt',420,5],jagd:['stehen',240,6],fischer:['stehen',900,6],
 ufer:['axt',420,0],wasch:['axt',420,2],salz:['axt',420,0]};
var TYPEN=[0,1,2,3,4,20,21,22,23,24,40,41,42,43,44];   // Besuchertypen mit Stand 0 (figurbild.js STAND: Typ % 20 < 5): einfache Leute
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
// Breitensuche im Plan (4 Nachbarn) von s aus über begehbare Felder; gibt Vorgänger und Abstand
function suche(B,W,s){var N=W*W,d=new Int16Array(N).fill(-1),v=new Int16Array(N).fill(-1),q=[s];d[s]=0;
 for(var h=0;h<q.length;h++){var c=q[h],i=c%W,j=(c/W)|0,nb=[i>0?c-1:-1,i<W-1?c+1:-1,j>0?c-W:-1,j<W-1?c+W:-1];
  for(var n=0;n<4;n++){var e=nb[n];if(e<0||d[e]>=0||!B[e])continue;d[e]=d[c]+1;v[e]=c;q.push(e)}}return{d:d,v:v}}
function pfad(S,z){var L=[];if(S.d[z]<0)return null;for(var c=z;c>=0;c=S.v[c])L.push(c);return L.reverse()}
// nächstes erreichbares Feld zu (i, j)
function naechst(S,W,i,j){var b=-1,bd=1e9;for(var c=0;c<W*W;c++){if(S.d[c]<0)continue;var di=c%W-i,dj=((c/W)|0)-j,dd=di*di+dj*dj;if(dd<bd||dd===bd&&S.d[c]<S.d[b]){bd=dd;b=c}}return b}
// Wege eines Postens aus dem Eintrag des Bildkerns (ortsflaeche.js: k, x0, y0, W, P). null: kein Posten mit Arbeit (Gehöft, fehlende Daten, aus).
function wege(o){if(AUS||!o||!o.P||!o.P.posten)return null;var P=o.P,Q=P.posten,an=Q.anlage,Z=ZEIT[an];if(!Z||!Q.haus||!Q.haus.tuer||!Q.begeh||!Q.ziel)return null;
 var W=P.W,B=new Uint8Array(W*W),k,i,j;for(k=0;k<W*W;k++){var ch=Q.begeh.charAt(k);B[k]=ch==='f'||ch==='p'?1:0}
 var tu=Q.haus.tuer,ti=tu[0]+tu[2],tj=tu[1]+tu[3];if(ti<0||tj<0||ti>=W||tj>=W)return null;
 var s=tj*W+ti;if(!B[s]){B[s]=1}var S=suche(B,W,s),zi=Q.ziel.i,zj=Q.ziel.j;
 var z=zi>=0&&zj>=0&&zi<W&&zj<W&&S.d[zj*W+zi]>=0?zj*W+zi:naechst(S,W,zi,zj);if(z<0)return null;
 var n=Math.max(1,Math.min(SICHT,P.einw|0||4)),A=[],sd=mix((o.k*2654435761)^0x51ed),ziele=[],blick=[];
 if(an==='holz'||an==='koehler'){   // Bäume des Plans (baum-…) mit begehbarem Nachbarn, nächste am Waldrand zuerst
  var BA=[];(P.dinge||[]).forEach(function(d){if(!/^baum-/.test(d.id))return;var best=-1,bd2=1e9;[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(q){var a=d.i+q[0],b=d.j+q[1];
    if(a<0||b<0||a>=W||b>=W)return;var c=b*W+a;if(S.d[c]<0||c===s)return;var sc=S.d[c]+(q[0]+q[1]>0?0:100);if(sc<bd2){bd2=sc;best=c}});   // vor dem Baum (Süd, Ost) zuerst, sonst verdeckt er den Holzfäller
   if(best>=0){var di=d.i-zi,dj=d.j-zj;BA.push({c:best,b:[d.i-best%W,d.j-((best/W)|0)],r:di*di+dj*dj})}});
  BA.sort(function(a,b){return a.r-b.r});for(k=0;k<BA.length&&ziele.length<n;k++){if(ziele.indexOf(BA[k].c)>=0)continue;ziele.push(BA[k].c);blick.push(BA[k].b)}}
 if(an==='fischer'){var far=z;for(k=0;k<W*W;k++)if(S.d[k]>=0&&P.zellen.charAt(k)==='y'&&S.d[k]>S.d[far])far=k;z=far}   // Fischer gehen bis ans Ende des Stegs
 for(var a=0;a<n;a++){var h=mix(sd+a*0x9e37),zz=ziele.length?ziele[a%ziele.length]:z,L,R=null,bl=ziele.length?blick[a%ziele.length]:null;
  if(an==='jagd'){   // Streifen: drei Punkte im Wald des Postens (begehbar, weit weg von der Hütte), dann Lauern, dann direkt zurück
   if(!A.C){var TB=new Uint8Array(W*W);(P.dinge||[]).forEach(function(d){if(/^baum-/.test(d.id)&&d.i>=0&&d.j>=0&&d.i<W&&d.j<W)TB[d.j*W+d.i]=1});A.C=[];
    for(k=0;k<W*W;k++){i=k%W;j=(k/W)|0;if(S.d[k]>=4&&(i>0&&TB[k-1]||i<W-1&&TB[k+1]||j>0&&TB[k-W]||j<W-1&&TB[k+W]))A.C.push(k)}}var C=A.C.slice();
   if(C.length<3)for(k=0;k<W*W;k++)if(S.d[k]>=3)C.push(k);
   L=[s];for(var p=0;p<3&&C.length;p++){var c2=C[mix(h+p*977)%C.length],S2=suche(B,W,L[L.length-1]),w2=pfad(S2,c2);if(w2)L=L.concat(w2.slice(1))}
   if(L.length>MAXP*3)L=L.slice(0,MAXP*3);var Sb=suche(B,W,L[L.length-1]);R=pfad(Sb,s)}
  else{L=pfad(S,zz);if(!L)continue}
  if(an==='mine'){var st=null;(P.bauten||[]).forEach(function(b){if(b.rolle==='stollen')st=b});   // in den Stollen hinein (Feld des Tors), dort verschwinden
   if(st){var e=L[L.length-1],ei=e%W,ej=(e/W)|0,bi=Math.max(st.i,Math.min(st.i+st.w-1,ei)),bj=Math.max(st.j,Math.min(st.j+st.h-1,ej));if(Math.abs(bi-ei)+Math.abs(bj-ej)===1)L.push(bj*W+bi)}}
  var F=[],q2;for(q2=0;q2<L.length;q2++)F.push(o.x0+L[q2]%W+.5,o.y0+((L[q2]/W)|0)+.5);
  var G=null;if(R){G=[];for(q2=0;q2<R.length;q2++)G.push(o.x0+R[q2]%W+.5,o.y0+((R[q2]/W)|0)+.5)}
  var T1=(F.length/2-1)*TF,T3=((G?G.length:F.length)/2-1)*TF,T2=Z[1]+(h%5)*30,T4=RUHE+((h>>>8)%7)*40;
  A.push({typ:TYPEN[(h>>>4)%TYPEN.length],hin:new Float32Array(F),rueck:G?new Float32Array(G):null,art:Z[0],last:Z[2],blick:bl,t:[T1,T2,T3,T4],T:T1+T2+T3+T4,off:h%(T1+T2+T3+T4)})}
 delete A.C;if(!A.length)return null;return{k:o.k,an:an,art:o.art,x0:o.x0,y0:o.y0,W:W,leute:A}}
// Punkt bei Anteil f (Felder ab Anfang) auf einem Weg [x0,y0,x1,y1,…]; gibt [x, y, dx, dy]
function aufWeg(F,f){var n=F.length/2-1;if(n<=0)return[F[0],F[1],0,0];if(f<0)f=0;if(f>n)f=n;var a=Math.min(n-1,Math.floor(f)),u=f-a,x0=F[a*2],y0=F[a*2+1],x1=F[a*2+2],y1=F[a*2+3];
 return[x0+(x1-x0)*u,y0+(y1-y0)*u,x1-x0,y1-y0]}
// Lage eines Arbeiters jetzt: {x, y, geht, arbeit (Schlag-Haltung), last (0 keine, sonst Ware + 1), re (0 rechts, 1 links)} oder null (in der Hütte oder im Stollen)
function lage(r,a,tick){var t=a.t,p=((tick+a.off)%a.T+a.T)%a.T,R=a.rueck||a.hin,q,re;
 if(p<t[0]){q=aufWeg(a.hin,p/TF);re=(q[2]-q[3])>=0?0:1;return{x:q[0],y:q[1],geht:true,arbeit:false,last:0,re:re}}
 p-=t[0];if(p<t[1]){if(a.art==='innen')return null;var e=a.hin.length;q=aufWeg(a.hin,e/2-1);var b=a.blick;re=b?((b[0]-b[1])>=0?0:1):(q[2]-q[3])>=0?0:1;
  return{x:q[0],y:q[1],geht:false,arbeit:a.art==='axt',last:0,re:re}}
 p-=t[1];if(p<t[2]){var n=R.length/2-1,f=a.rueck?p/TF:n-p/TF;q=aufWeg(R,f);var dx=a.rueck?q[2]:-q[2],dy=a.rueck?q[3]:-q[3];re=(dx-dy)>=0?0:1;return{x:q[0],y:q[1],geht:true,arbeit:false,last:a.last,re:re}}
 return null}
var PL={AUS:AUS,wege:wege,lage:lage,TYPEN:TYPEN,SICHT:SICHT,TF:TF,ZEIT:ZEIT,RUHE:RUHE};
if(typeof module!=='undefined'&&module.exports)module.exports=PL;else root.AT3POSTENLEBEN=PL;
})(typeof self!=='undefined'?self:this);
