// WAS DIE DATEI TUT: TS1 (TALENTSCOUT_FAHRPLAN.md): Fabians Bedarf „Who We Need“ (AT3SCOUTUI.bedarf): wie viele Neue mit der Rechnung in einem Satz, welche Art, was er über die fünf Gesichter am Markt denkt, Trefferliste und Kaufknopf. Braucht scout/kader.js.
//  AT3SCOUTUI.bedarf(el, d, o) → {weg()}; d = {b: AT3SCOUTRAT.bedarf(z, linie), linie: null|'stars'|'crowd'|'bows', markt: [{g, name, alter, cm, kg, wort (AT3SCOUTRAT.blickMarkt), preis}], treffer: [richtig, geprüft]}. o wie in kader.js.
//  Am Markt nie eine Zahl, nie Klasse oder Waffe (Regel 3): nur drei Worte, und daneben steht, dass er nur Gesichter sieht. Antippen wählt einen Kandidaten, der rote Knopf nennt Namen und Preis.
(function(root){
'use strict';
var U=root.AT3SCOUTUI,H=U._,el=H.el,dazu=H.dazu,satz=H.satz,WORT={good:'plus',hard:'',no:'minus'},PREIS=100;
function bedarf(z,d,o){var P=H.seite(z,o,satz(o,'bedarf.titel'),satz(o,'bedarf.tag',{n:o.tag})),R=P.rolle,b=d.b,neu=b.neu,w=b.satz[1],wahl=-1,kauf,Z=[];
 R.appendChild(H.sagt(P,o,neu?'bedarf':'niemand',satz(o,'bedarf.fuer',{linie:satz(o,'linie.'+(d.linie||'ohne'))})));
 var A=el('div','ts-pap ts-neu'),k=el('div','kopf'),t=el('div');dazu(t,el('b','',satz(o,neu?neu===1?'bedarf.neu1':'bedarf.neu':'bedarf.null',{gold:neu*PREIS})),el('p','k',satz(o,neu&&!w.verlust?'need.null':b.satz[0],w)));dazu(k,el('b','gross',(neu?'~':'')+neu),t);A.appendChild(k);
 b.arten.forEach(function(x){var e=el('div','art');dazu(e,el('b','',x.n+' × '+satz(o,'art.'+x.art)),el('span','k r',satz(o,x.tage===1?'art.tag':'art.tage',{n:x.tage})),el('span','k u',satz(o,'art.'+x.art+'.u')));A.appendChild(e)});R.appendChild(A);
 var M=el('div','ts-pap ts-markt'),mk=el('div','zw');dazu(mk,el('h2','',satz(o,'markt.titel')),el('span','k',d.markt.length?satz(o,'markt.frage'):''));M.appendChild(mk);
 function waehle(i){wahl=i;Z.forEach(function(e,j){e.setAttribute('aria-pressed',j===i)});var m=d.markt[i];kauf.disabled=!m;kauf.textContent=m?satz(o,'knopf.kauf',{name:H.vor(m.name),gold:m.preis}):satz(o,'knopf.keiner')}
 d.markt.forEach(function(m,i){var e=el('button','kand'),n=el('span','n');e.type='button';e.onclick=function(){waehle(i)};dazu(n,el('b','',H.vor(m.name)),el('span','k',satz(o,'markt.u',m)));dazu(e,P.gesicht(null,null,'mittel',m),n,el('b','wort '+WORT[m.wort],satz(o,'wort.'+m.wort)));Z.push(e);M.appendChild(e)});
 if(!d.markt.length)M.appendChild(el('p','k',satz(o,'markt.leer')));
 var T=d.treffer||[0,0],f=el('div','treffer'),ft=el('div');dazu(ft,el('p','',satz(o,'markt.gesicht')),el('p','',T[1]?satz(o,'markt.treffer',{r:T[0],n:T[1]}):satz(o,'markt.ohne')));dazu(f,ft,T[1]?el('b','stempel',satz(o,'stempel.gemessen')):null);M.appendChild(f);R.appendChild(M);
 P.fuss.appendChild(H.knopf(o,satz(o,'knopf.markt'),function(){o.los('markt')}));kauf=H.knopf(o,'',function(){if(wahl>=0)o.los('kauf',wahl)},'rot');P.fuss.appendChild(kauf);
 var gut=-1;if(neu)d.markt.forEach(function(m,i){if(gut<0&&m.wort==='good')gut=i});waehle(gut);P.male();return{weg:P.weg}}
U.bedarf=bedarf;
})(self);
