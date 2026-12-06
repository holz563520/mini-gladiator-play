// WAS DIE DATEI TUT: Schicht „Prices“ und Preiskurve je Ort (AT3 Schritt N15d2). Doppelte Datei wie handelswege.js:
//  · Marktkern (marktkern.js): verlaufNeu/merk schreiben je Ort und Spieltag den Preis jeder Warengruppe in einen Ring der letzten TAGE Spieltage mit
//    (1 Byte je Wert, logarithmisch zwischen pMin 0,25 und pMax 4, Fehler unter 1,1 %); verlauf(k) gibt die Kurve eines Orts, schild(k, g) Preis, Ampel und
//    Wochentrend einer Gruppe für die Marktschilder (Schildart „preis:<Gruppe>“). Nicht im Spielstand: nach dem Laden beginnt die Kurve am geladenen Tag,
//    nach dem Aufholen von Tag 0 ist sie voll. Ohne Händler (?n15b=0) springen die Orte, dort wird nichts mitgeschrieben (Kurve leer, Schilder ohne Trend).
//  · Hauptkern (spiel.js lädt die Datei): start(o) setzt Knopf „Prices“ und die Wahl der Warengruppe neben „Markets“; die Weltkarte zeigt dann an jedem Ortsnamen
//    ein Schild mit Preisfaktor, Ampel und Trend der gewählten Gruppe (vorhandene Marktschilder aus weltkarte.js, nur die Schildart ist neu); kurve() malt die
//    Preiskurve als kleines SVG (Spalte in der Markttabelle der Ortsinfo, groß beim Antippen eines Preisschilds).
// Kosten: Marktkern je Ort und Spieltag 12 Bytes schreiben (unter 1 µs), Speicher Orte × 30 × 12 Bytes (Seed 563520: 4.450 Orte, 1,6 MB); Hauptkern nichts je Bild (Schilder wie „Markets“).
// Zahlen (TAGE, Trend nach 7 Tagen ab 3 %) sind Vorschläge (Regel 11). Notausschalter ?n15d2=0 (kein Knopf, keine Kurve, nichts mitgeschrieben).
(function(root){
'use strict';
var TAGE=30, TREND=7, SCHWELLE=0.03, LMIN=-2, LSPAN=4, Q=255/LSPAN;
// ── Marktkern ──
function kod(p){var c=Math.round((Math.log2(p>0?p:0.25)-LMIN)*Q);return c<0?0:c>255?255:c}
function dek(c){return Math.pow(2,c/Q+LMIN)}
function verlaufNeu(n,NG,L){L=L||TAGE;var V={n:n,NG:NG,L:L,b:new Uint8Array(n*L*NG),a:new Int32Array(n).fill(-1),z:new Int32Array(n).fill(-1)};return V}
function leeren(V){if(V){V.a.fill(-1);V.z.fill(-1)}}
// Preis aller Gruppen des Orts k für den Spieltag tag (fortlaufend; eine Lücke beginnt die Kurve neu)
function merk(V,M,k,tag){if(!V||k<0||k>=V.n)return;var G=V.NG,L=V.L,o=(k*L+tag%L)*G,p=k*G;if(V.z[k]<0||tag!==V.z[k]+1)V.a[k]=tag;V.z[k]=tag;
 for(var g=0;g<G;g++)V.b[o+g]=kod(M.p[p+g])}
function wert(V,k,tag,g){return dek(V.b[(k*V.L+tag%V.L)*V.NG+g])}
// Kurve des Orts: {von, bis (Spieltage), ids, p: je Gruppe die Preise von „von“ bis „bis“ (2 Nachkommastellen)} oder null
function verlauf(V,MD,k){if(!V||k<0||k>=V.n||V.z[k]<0)return null;var z=V.z[k],a=Math.max(V.a[k],z-V.L+1),P=[];
 for(var g=0;g<V.NG;g++){var r=[];for(var t=a;t<=z;t++)r.push(Math.round(wert(V,k,t,g)*100)/100);P.push(r)}
 return{von:a,bis:z,ids:MD.GR.map(function(x){return x.id}),p:P}}
// Schild der Schildart „preis:<Gruppe>“: [Text, Ampel, Preis]; Trend gegen TREND Tage vorher (oder den ältesten Tag), ab SCHWELLE angezeigt
function schild(V,MK,MD,M,k,g){var p=M.p[k*M.NG+g],tx=(Math.round(p*100)/100).toFixed(2),tr=trend(V,k,g,p);if(tr)tx+=' '+tr;return[tx,MK.ampel(MD.MJ,p),Math.round(p*100)/100]}
function trend(V,k,g,p){if(!V||k<0||k>=V.n||V.z[k]<0)return '';var z=V.z[k],t=Math.max(V.a[k],z-TREND);if(t>=z)return '';var d=p/wert(V,k,t,g)-1;
 if(Math.abs(d)<SCHWELLE)return '';return(d>0?'+':'−')+Math.round(Math.abs(d)*100)+'%'}

// ── Hauptkern ──
var O=null, AN_=false, GW='food', NOTAUS=false, KN=null, WAHL=null;
function tx(k,w){var s=O&&O.T&&O.T[k]!=null?O.T[k]:k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
// Farben der Ampel und Linie aus der Palette AT3-64 (wie die Marktschilder)
var FB=null;function farben(){if(FB)return FB;var A={cheap:'#4f7a2c',fair:'#a8822a',dear:'#8a2a1c',linie:'#3a2410',flaeche:'#e8d8b0'},P=typeof window!=='undefined'&&window.AT3_64;FB={};
 for(var k in A){var v=parseInt(A[k].slice(1),16),r=v>>16,gg=(v>>8)&255,bb=v&255;if(P){try{var f=P.farbe(P.PALETTEN[P.PALETTE].farben[P.naechste(r,gg,bb,P.PALETTE)]);r=f[0];gg=f[1];bb=f[2]}catch(x){}}FB[k]='rgb('+r+','+gg+','+bb+')'}return FB}
// Preiskurve als SVG. ref = {billig, teuer}: Ampelband im Hintergrund (grün unter billig, rot über teuer); gross: mit Achsenbeschriftung
function kurve(V,gid,gross,ref){if(!V||!V.p)return '';var i=V.ids.indexOf(gid);if(i<0)return '';var P=V.p[i];if(!P||!P.length)return '';
 var F=farben(),w=gross?260:64,h=gross?72:16,l=gross?34:1,r=gross?6:1,o=gross?6:2,u=gross?16:2,mn=Infinity,mx=-Infinity,j;ref=ref||{billig:0.8,teuer:1.25};
 for(j=0;j<P.length;j++){if(P[j]<mn)mn=P[j];if(P[j]>mx)mx=P[j]}var lo=Math.min(mn,1)*0.95,hi=Math.max(mx,1)*1.05;if(hi-lo<0.1){lo-=0.05;hi+=0.05}
 var Y=function(p){return o+(h-o-u)*(1-(Math.log(p)-Math.log(lo))/(Math.log(hi)-Math.log(lo)))},X=function(t){return l+(w-l-r)*(P.length>1?t/(P.length-1):0.5)},f=function(x){return Math.round(x*10)/10};
 var s='<svg class="preiskurve" style="vertical-align:middle;display:inline-block" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(tx('p.kurve.aria',{n:P.length,von:P[0].toFixed(2),bis:P[P.length-1].toFixed(2)}))+'">';
 if(gross)s+='<rect x="0" y="0" width="'+w+'" height="'+h+'" fill="'+F.flaeche+'"/>';
 var yb=Math.max(o,Math.min(h-u,Y(ref.billig))),yt=Math.max(o,Math.min(h-u,Y(ref.teuer)));
 s+='<rect x="'+l+'" y="'+f(yb)+'" width="'+(w-l-r)+'" height="'+f(Math.max(0,h-u-yb))+'" fill="'+F.cheap+'" opacity="'+(gross?.22:.14)+'"/><rect x="'+l+'" y="'+o+'" width="'+(w-l-r)+'" height="'+f(Math.max(0,yt-o))+'" fill="'+F.dear+'" opacity="'+(gross?.22:.14)+'"/>';
 if(gross){s+='<line x1="'+l+'" x2="'+(w-r)+'" y1="'+f(Y(1))+'" y2="'+f(Y(1))+'" stroke="'+F.linie+'" stroke-dasharray="2 3" stroke-width="1"/>';
  [hi/1.05,lo/0.95].forEach(function(p,q){s+='<text x="'+(l-4)+'" y="'+f(Y(p)+(q?0:8))+'" text-anchor="end" font-size="10" fill="'+F.linie+'">'+p.toFixed(2)+'</text>'});
  s+='<text x="'+l+'" y="'+(h-3)+'" font-size="10" fill="'+F.linie+'">'+esc(tx('p.kurve.vor',{n:P.length-1}))+'</text><text x="'+(w-r)+'" y="'+(h-3)+'" text-anchor="end" font-size="10" fill="'+F.linie+'">'+esc(tx('p.kurve.heute'))+'</text>'}
 var d='';for(j=0;j<P.length;j++)d+=(j?'L':'M')+f(X(j))+' '+f(Y(P[j]));
 var amp=P[P.length-1]<ref.billig?'cheap':P[P.length-1]>ref.teuer?'dear':'fair';
 s+='<path d="'+d+'" fill="none" stroke="'+F.linie+'" stroke-width="'+(gross?2.5:1.6)+'" stroke-linejoin="round"/><circle cx="'+f(X(P.length-1))+'" cy="'+f(Y(P[P.length-1]))+'" r="'+(gross?3.5:2)+'" fill="'+F[amp]+'" stroke="'+F.linie+'" stroke-width="1"/></svg>';
 return s}
function art(){return 'preis:'+GW}
function setz(an){AN_=!!an;if(!O)return;var K=O.karte;if(AN_){if(O.vorAn)O.vorAn();K.maerkteArt(art());K.maerkte(true)}else{K.maerkteArt('markt');K.maerkte(false)}
 KN.setAttribute('aria-pressed',AN_?'true':'false');WAHL.hidden=!AN_||KN.hidden;try{localStorage.setItem('at3.preise',AN_?'1':'0')}catch(x){}
 if(typeof window!=='undefined'&&window.AT3SPIEL)window.AT3SPIEL.preise={an:AN_,gruppe:GW}}
// Knopf und Wahl. o = {karte, knopfNach (Knopf „Markets“), T (Texte: p.*, kurz.<Gruppe>, ampel.<Ampel>), gruppen (Ids), vorAn()}
function start(o){NOTAUS=/[?&]n15d2=0/.test((typeof location!=='undefined'&&location.search)||'');O=o;var K=o.karte,mk=o.knopfNach;
 if(NOTAUS||!K||!K.maerkteArt||!K.maerkte||!mk||mk.dataset.aus)return null;
 KN=document.createElement('button');KN.id='preisKnopf';KN.type='button';KN.className='knopf klein';KN.textContent=tx('p.knopf');KN.hidden=mk.hidden;
 WAHL=document.createElement('select');WAHL.id='preisWahl';WAHL.className='knopf klein';WAHL.setAttribute('aria-label',tx('p.wahl'));WAHL.hidden=true;
 (o.gruppen||[]).forEach(function(g){var e=document.createElement('option');e.value=g;e.textContent=tx('kurz.'+g);WAHL.appendChild(e)});
 try{var gs=localStorage.getItem('at3.preisGruppe');if(gs&&o.gruppen.indexOf(gs)>=0)GW=gs}catch(x){}WAHL.value=GW;
 var nach=document.getElementById('hwegeKnopf')||document.getElementById('suchtKnopf')||mk;nach.insertAdjacentElement('afterend',KN);KN.insertAdjacentElement('afterend',WAHL);
 // „Markets“ oder „Addiction“ antippen schaltet „Prices“ zuerst aus (Fangphase, vor deren eigenen Klicks)
 if(mk.parentNode)mk.parentNode.addEventListener('click',function(e){if(!AN_)return;var t=e.target;if(t&&(t.id==='maerkteKnopf'||t.id==='suchtKnopf')){AN_=false;KN.setAttribute('aria-pressed','false');WAHL.hidden=true;K.maerkteArt('markt');K.maerkte(false);
  try{localStorage.setItem('at3.preise','0')}catch(x){}if(window.AT3SPIEL)window.AT3SPIEL.preise={an:false,gruppe:GW}}},true);
 KN.onclick=function(){setz(!AN_)};
 WAHL.onchange=function(){GW=WAHL.value;try{localStorage.setItem('at3.preisGruppe',GW)}catch(x){}if(AN_)K.maerkteArt(art());if(window.AT3SPIEL)window.AT3SPIEL.preise={an:AN_,gruppe:GW}};
 var an=false;try{an=localStorage.getItem('at3.preise')==='1'}catch(x){}if(an)setz(true);else KN.setAttribute('aria-pressed','false');return KN}
// Zoomstufe: Knopf wie „Markets“ sichtbar, die Wahl nur, wenn die Schicht an ist
function sicht(versteckt){if(!KN)return;KN.hidden=!!versteckt;WAHL.hidden=!!versteckt||!AN_}
// Kopfzeile beim Antippen eines Preisschilds
function kopf(name,s){return tx(s&&s.id?'p.schild':'p.leer',{ort:name,ware:tx('kurz.'+GW),p:s&&s.p!=null?(+s.p).toFixed(2):'–',ampel:s&&s.ampel?tx('ampel.'+s.ampel):''})}
var M={TAGE:TAGE,kod:kod,dek:dek,verlaufNeu:verlaufNeu,leeren:leeren,merk:merk,verlauf:verlauf,schild:schild,trend:trend,
 start:start,sicht:sicht,kurve:kurve,kopf:kopf,an:function(){return AN_},gruppe:function(){return GW},tx:tx};
root.AT3PREISE=M;if(typeof module!=='undefined'&&module.exports)module.exports=M;
})(typeof self!=='undefined'?self:this);
