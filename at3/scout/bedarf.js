// WAS DIE DATEI TUT: TS1 und TS7 (TALENTSCOUT_FAHRPLAN.md): Fabians Bedarf „Who We Need“ (AT3SCOUTUI.bedarf): wie viele Neue mit der Rechnung in einem Satz, welche Art, was er über die fünf Gesichter am Markt denkt, Trefferliste und Kaufknopf. Braucht scout/kader.js.
//  AT3SCOUTUI.bedarf(el, d, o) → {weg(), neu(d)}; d = {b: AT3SCOUTRAT.bedarf(z, linie), linie: null|'stars'|'crowd'|'bows', markt: [{g, name, alter, cm, kg, wort (AT3SCOUTRAT.blickMarkt), preis}], treffer: [richtig, geprüft, wartet, voll]}. o wie in kader.js.
//   TS7 dazu, alles freiwillig: d.tag, d.gold (Kasse, sonst wird nicht geprüft), d.lage 'weg' (ausverkauft) | 'unterwegs' (der neue Tag hat noch keine Männer) | 'zu' (es gibt noch keinen Markt), d.meld {art:'ok'|'full'|'gone'|'no_gold'|'still', name}, d.kauft 1 = der Befehl läuft.
//   neu(d) malt nur die Blätter neu: Fabian, sein Spruch, der Gewählte und die Stelle beim Wischen bleiben. Antippen eines Gesichts: Er sagt etwas zu genau diesem Mann (Sprüche m.good, m.hard, m.no aus scout-markt-en.json), jedes Mal dasselbe.
//  Am Markt nie eine Zahl, nie Klasse oder Waffe (Regel 3): nur drei Worte, und daneben steht, dass er nur Gesichter sieht. Antippen wählt einen Kandidaten, der rote Knopf nennt Namen und Preis.
(function(root){
'use strict';
var U=root.AT3SCOUTUI,H=U._,el=H.el,dazu=H.dazu,satz=H.satz,WORT={good:'plus',hard:'',no:'minus'},PREIS=100;
function bedarf(z,d,o){var P=H.seite(z,o,satz(o,'bedarf.titel'),satz(o,'bedarf.tag',{n:d.tag!=null?d.tag:o.tag})),R=P.rolle,wahl='',kauf,Z=[],SAGT={},A,M,S,SAAL=null;
 function wer(m){return m?m.name+'|'+m.alter:''}
 function platz(){for(var i=0;i<d.markt.length;i++)if(wer(d.markt[i])===wahl)return i;return-1}
 function anlass(){var a=d.meld&&d.meld.art==='ok'?'m.kauf':d.lage==='weg'?'m.weg':d.b.neu&&d.gold!=null&&d.gold<PREIS&&d.markt.length?'m.arm':'';return a&&o.S[a]?a:d.b.neu?'bedarf':'niemand'}
 // Sein Satz: zum Anlass der Seite oder zu dem Gesicht, das man antippt
 function sprich(art){var e=S.querySelector('.s'),t=H.spruch(o,art);if(e&&t)e.textContent='“'+t+'”'}
 function zu(m){var k=wer(m),e=S.querySelector('.s'),t=SAGT[k]||(SAGT[k]=H.spruch(o,'m.'+m.wort));if(e&&t)e.textContent='“'+t+'”'}
 function knopf(){var i=platz(),m=d.markt[i],arm=m&&d.gold!=null&&d.gold<m.preis;Z.forEach(function(e,j){e.setAttribute('aria-pressed',j===i)});kauf.disabled=!m||arm||!!d.kauft;
  kauf.textContent=d.kauft?satz(o,'knopf.kauft'):arm?satz(o,'knopf.arm',{gold:m.preis}):m?satz(o,'knopf.kauf',{name:H.vor(m.name),gold:m.preis}):satz(o,d.markt.length||d.gold==null?'knopf.keiner':'knopf.leer')}
 function neuBlatt(){var b=d.b,neu=b.neu,w=b.satz[1],a=el('div','ts-pap ts-neu'),k=el('div','kopf'),t=el('div');dazu(t,el('b','',satz(o,neu?neu===1?'bedarf.neu1':'bedarf.neu':'bedarf.null',{gold:neu*PREIS})),el('p','k',satz(o,neu&&!w.verlust?'need.null':b.satz[0],w)));dazu(k,el('b','gross',(neu?'~':'')+neu),t);a.appendChild(k);
  b.arten.forEach(function(x){var e=el('div','art');dazu(e,el('b','',x.n+' × '+satz(o,'art.'+x.art)),el('span','k r',satz(o,x.tage===1?'art.tag':'art.tage',{n:x.tage})),el('span','k u',satz(o,'art.'+x.art+'.u')));a.appendChild(e)});return a}
 function marktBlatt(){var m=el('div','ts-pap ts-markt'),mk=el('div','zw'),T=d.treffer||[0,0],n=d.meld,x;Z=[];dazu(mk,el('h2','',satz(o,'markt.titel')),el('span','k',d.markt.length?satz(o,'markt.frage'):''));m.appendChild(mk);
  if(n){x=el('p','ts-meld '+(n.art==='ok'?'gut':'nein'),satz(o,'kauf.'+n.art,{name:H.vor(n.name)}));x.setAttribute('role','status');m.appendChild(x)}
  d.markt.forEach(function(q){var e=el('button','kand'),nn=el('span','n');e.type='button';e.onclick=function(){wahl=wer(q);if(o.S['m.'+q.wort])zu(q);knopf()};dazu(nn,el('b','',H.vor(q.name)),el('span','k',satz(o,'markt.u',q)));dazu(e,P.gesicht(null,null,'mittel',q),nn,el('b','wort '+WORT[q.wort],satz(o,'wort.'+q.wort)));Z.push(e);m.appendChild(e)});
  if(!d.markt.length)m.appendChild(el('p','ts-leer',satz(o,d.lage?'lage.markt.'+d.lage:'markt.leer')));
  var f=el('div','treffer'),ft=el('div');dazu(ft,el('p','',satz(o,'markt.gesicht')),el('p','',T[1]?satz(o,T[3]?'markt.zuletzt':'markt.treffer',{r:T[0],n:T[1]}):satz(o,'markt.ohne')),T[2]?el('p','k',satz(o,T[2]===1?'markt.wartet1':'markt.wartet',{n:T[2]})):null);dazu(f,ft,T[1]?el('b','stempel',satz(o,'stempel.gemessen')):null);m.appendChild(f);return m}
 function vorwahl(){if(platz()>=0)return;wahl='';if(d.b.neu)for(var i=0;i<d.markt.length;i++)if(d.markt[i].wort==='good'){wahl=wer(d.markt[i]);return}}
 // Bleibt unten Platz, steht er ganz da, wie in der Übersicht
 function saal(){var leer=d.gold!=null&&d.markt.length<2;R.classList.toggle('ts-voll',leer);if(leer&&!SAAL)R.appendChild(SAAL=H.fabian(P,o,1));if(SAAL)SAAL.style.display=leer?'':'none'}
 S=H.sagt(P,o,anlass(),satz(o,'bedarf.fuer',{linie:satz(o,'linie.'+(d.linie||'ohne'))}));S.classList.add('ts-fest');R.appendChild(S);R.appendChild(A=neuBlatt());R.appendChild(M=marktBlatt());
 P.fuss.appendChild(H.knopf(o,satz(o,'knopf.markt'),function(){o.los('markt')}));kauf=H.knopf(o,'',function(){var i=platz();if(i>=0)o.los('kauf',i)},'rot');P.fuss.appendChild(kauf);
 vorwahl();knopf();saal();P.male();
 return{weg:P.weg,neu:function(n){if(!P.lebt())return;var alt=anlass(),y=P.el.querySelector('.ts-rolle'),oben=y.scrollTop,a,r=P.el.querySelector('.ts-leiste .r');d=n;a=neuBlatt();A.replaceWith(a);A=a;a=marktBlatt();M.replaceWith(a);M=a;if(r)r.textContent=satz(o,'bedarf.tag',{n:d.tag!=null?d.tag:o.tag});
  if(anlass()!==alt)sprich(anlass());vorwahl();knopf();saal();y.scrollTop=oben;P.male()}}}
U.bedarf=bedarf;
})(self);
