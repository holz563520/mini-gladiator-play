// WAS DIE DATEI TUT: Wirtschaft manipulieren, Marktkern-Teil (AT3 Schritt N16b, AT3_NEUAUSRICHTUNG.md 9a.2): Monopol über einen bestochenen Herrscher, Zoll und
// Sperre an einem Ort, Gilde bestechen (Preis, Menge, Lieferziel). Rechte als flache Liste M.r16 [Art, Ort, Gruppe, Satz, bis Tag, Kennung, Gold]* (höchstens RMAX,
// kommt mit dem Marktstand über markt.js sichern/laden). Wirkung über kleine Haken: handel.js fragt sperre() (Karawanen fahren nicht hin und nicht weg), maut()
// (Satz kommt auf den Zoll, Händler rechnen damit oder weichen aus) und mono() (Ware der Gruppe darf nicht hinein), mautZahl() sammelt die Maut des Spielers;
// marktkern.js fragt rabatt() beim Aufkaufen. Weniger Angebot (Monopol: übrige Anbieter, Gilde: Menge und Lieferziel) über die Sabotage-Liste in markt.js
// (endet von selbst, ohne eigene Rechnung je Tag). Nachricht hebel des Marktkerns mit op rinfo, mono, maut, sperre, gpreis, gmenge, gziel, einzug (an()).
// Kosten: nichts je Bild; je Fahrt ein Längenvergleich (ohne Rechte) oder ein Nachschlagen im Ortsindex. Spielerschutz (E15): kein Gegenschlag.
// Notausschalter ?n16b=0 (keine Rechte, keine Haken).
(function(root){
'use strict';
var Q=root.location&&root.location.search||'';
var AUS=/[?&]n16b=0/.test(Q);
var RL=7,RMAX=128,ARTEN={mono:1,maut:2,sperre:3,gpreis:4,gmenge:5,gziel:6},NAMEN=['','mono','maut','sperre','gpreis','gmenge','gziel'],MAXORTE=24,MAXMAUT=0.9;
function L(M){return M.r16||(M.r16=[])}
function aktiv(M,x){var R=M.r16,k=R[x+1];return(M.tag?M.tag[k]:0)<R[x+4]}
// Index Ort → Stellen in der Liste, neu nur nach einer Änderung (Version)
function idx(M){if(M.r16i&&M.r16iv===M.r16v)return M.r16i;var I=new Map(),R=M.r16||[];for(var x=0;x<R.length;x+=RL){var a=I.get(R[x+1]);if(!a)I.set(R[x+1],a=[]);a.push(x)}M.r16i=I;M.r16iv=M.r16v;return I}
function an(M,k){if(!M.r16||!M.r16.length)return null;return idx(M).get(k)||null}
// Neues Recht; Abgelaufenes fällt dabei weg
function setze(M,art,k,g,satz,bis,id){var R=L(M),N=[];for(var x=0;x<R.length;x+=RL)if(aktiv(M,x)||(R[x]===2&&R[x+6]>=1))for(var j=0;j<RL;j++)N.push(R[x+j]);   // Maut bleibt bis zum Abholen
 if(N.length>=RMAX*RL)return false;N.push(art,k,g,satz,bis,id,0);M.r16=N;M.r16v=(M.r16v|0)+1;return true}
// ── Haken für handel.js ──
function sperre(M,von,nach){if(AUS)return false;var i=an(M,von),j=an(M,nach),R=M.r16,x;
 if(i)for(x=0;x<i.length;x++)if(R[i[x]]===3&&aktiv(M,i[x]))return true;if(j)for(x=0;x<j.length;x++)if(R[j[x]]===3&&aktiv(M,j[x]))return true;return false}
function maut(M,nach){if(AUS)return 0;var j=an(M,nach),R=M.r16,s=0;if(j)for(var x=0;x<j.length;x++)if(R[j[x]]===2&&aktiv(M,j[x]))s+=R[j[x]+3];return s>MAXMAUT?MAXMAUT:s}
// Maut des Spielers aus dem Warenwert w am Ziel nach (Teil des Zolls); Rückgabe: Gold des Spielers
function mautZahl(M,nach,w){var j=an(M,nach),R=M.r16,g=0;if(!j||!(w>0))return 0;for(var x=0;x<j.length;x++){var o=j[x];if(R[o]===2&&aktiv(M,o)){var q=w*R[o+3];R[o+6]+=q;g+=q}}return g}
function mono(M,nach,g){var j=an(M,nach),R=M.r16;if(!j||AUS)return false;for(var x=0;x<j.length;x++){var o=j[x];if(R[o]===1&&R[o+2]===g&&aktiv(M,o))return true}return false}
function rabatt(M,k,g){var j=an(M,k),R=M.r16,r=0;if(!j||AUS)return 0;for(var x=0;x<j.length;x++){var o=j[x];if(R[o]===4&&R[o+2]===g&&aktiv(M,o)&&R[o+3]>r)r=R[o+3]}return r>0.9?0.9:r}
// ── Marktstand ──
function sichern(M){return M.r16&&M.r16.length?M.r16.slice():null}
function laden(M,a){M.r16=Array.isArray(a)&&a.length%RL===0&&a.length<=RMAX*RL&&a.every(function(v){return typeof v==='number'&&isFinite(v)})?a.slice():[];M.r16v=(M.r16v|0)+1;return true}
// Herrschaft des Orts (unterste Einheit) und ihre Orte (höchstens MAXORTE, der Ort selbst zuerst)
function gebiet(A,n,k){var hs=A&&A.hs,u=hs&&hs.ort?hs.ort[k]:0,O=[k];if(!u)return{low:-1,orte:O};for(var i=0;i<n&&O.length<MAXORTE;i++)if(i!==k&&hs.ort[i]===u)O.push(i);return{low:u-1,orte:O}}
function rechte(c,k){var M=c.M,R=M.r16||[],o=[];for(var x=0;x<R.length;x+=RL)if(R[x+1]===k&&(aktiv(M,x)||(R[x]===2&&R[x+6]>=1)))o.push({art:NAMEN[R[x]],g:R[x+2]>=0?c.MD.GR[R[x+2]].id:null,satz:R[x+3],bis:R[x+4],id:R[x+5],gold:Math.floor(R[x+6]),aktiv:aktiv(M,x)?1:0});return o}
// ── Nachricht hebel des Marktkerns. c = {M, MK, MD, H, HA, A, n, wPreis(k, w), fluss(k), name(k)}; d wie bei N16a (op, k, w, t, kid …) ──
var OPS={rinfo:1,mono:1,maut:1,sperre:1,gpreis:1,gmenge:1,gziel:1,einzug:1};
function tage(d){return Math.max(1,Math.min(90,d.t|0))}
function an_(c,d){if(AUS||!OPS[d.op])return null;var M=c.M,MD=c.MD,MK=c.MK,k=d.k|0,G=M.NG,t=M.tag[k],op=d.op;
 if(op==='einzug'){var R=M.r16||[],g=0;for(var x=0;x<R.length;x+=RL)if(R[x+5]===(d.kid|0)&&R[x]===2){g+=R[x+6];R[x+6]=0}return{gold:Math.floor(g)}}
 if(op==='rinfo'){var Gb=gebiet(c.A,c.n,k),I=MK.info(MD,M,k),gr=[],ein=0,em=0,o=k*G;
  if(c.H)for(var q=0;q<G;q++){var e=c.H.ein[o+q];if(e>0){ein+=e*MD.GR[q].basis*M.p[o+q];em+=e}}
  I.gruppen.forEach(function(x){var q=MD.gi[x.id],cut=Math.max(0,Math.min(1,+d.cut||0.5)),z=MK.ziel(MD.MJ,x.v,x.an*(1-cut),x.be);
   gr.push({id:x.id,name:x.name,p:Math.round(x.p*1000)/1000,wert:x.be*MD.GR[q].basis*x.p,zMono:Math.round(Math.max(x.p,z)*1000)/1000,ein:c.H?c.H.ein[o+q]:0})});
  return{k:k,tag:t,low:Gb.low,orte:Gb.orte.length,namen:Gb.orte.slice(0,6).map(c.name),einfuhr:Math.round(ein*100)/100,einfuhrMenge:Math.round(em*100)/100,
   handel:!!c.H,gruppen:gr,rechte:rechte(c,k)}}
 var kid=d.kid|0,tg=tage(d);if(!kid||k<0||k>=c.n||!M.hat[k])return null;
 if(op==='maut'){var s=Math.max(0.01,Math.min(0.5,+d.satz||0));return setze(M,2,k,-1,s,t+tg,kid)?{bis:t+tg,satz:s}:null}
 if(op==='sperre')return setze(M,3,k,-1,0,t+tg,kid)?{bis:t+tg}:null;
 if(op==='mono'){var q2=MD.gi[String(d.g)];if(q2==null)return null;var cut2=Math.max(0,Math.min(1,+d.cut||0)),Gb2=gebiet(c.A,c.n,k),n2=0;
  Gb2.orte.forEach(function(p){if(!M.hat[p])return;var tp=M.tag[p];if(!setze(M,1,p,q2,cut2,tp+tg,kid))return;n2++;if(cut2>0)MK.sabotage(M,p,q2,M.an[p*G+q2]*cut2,tp,tp+tg)});
  return n2?{bis:t+tg,orte:n2,g:MD.GR[q2].id}:null}
 var x2=d.w!=null?c.wPreis(k,String(d.w)):null;if(!x2)return null;
 if(op==='gpreis'){var r=Math.max(0.05,Math.min(0.9,+d.rabatt||0));return setze(M,4,k,x2.g,r,t+tg,kid)?{bis:t+tg,rabatt:r}:null}
 // Menge (gmenge) oder Lieferziel (gziel): Anteil des heutigen Angebots dieser Ware fehlt im Markt; beim Lieferziel geht er ins Lager des Spielers (Weltkern)
 var a=Math.max(0.05,Math.min(0.9,+d.anteil||0)),fl=c.fluss(k),wa=fl&&fl.waren[String(d.w)];if(!wa||!(wa.an>0))return{m:0};
 var mb=wa.an*a;if(!setze(M,op==='gmenge'?5:6,k,x2.g,a,t+tg,kid))return null;MK.sabotage(M,k,x2.g,mb,t,t+tg);
 return{bis:t+tg,m:Math.round(mb*M.f[k]*100)/100,ziel:Math.round(Math.max(x2.p,MK.ziel(MD.MJ,x2.v,x2.an-mb*M.f[k],x2.be))*1000)/1000}}

var API={AUS:AUS,ARTEN:ARTEN,OPS:OPS,RL:RL,RMAX:RMAX,setze:setze,sperre:sperre,maut:maut,mautZahl:mautZahl,mono:mono,rabatt:rabatt,sichern:sichern,laden:laden,gebiet:gebiet,an:an_};
root.AT3HEBEL16B=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof self!=='undefined'?self:this);
