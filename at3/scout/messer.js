// WAS DIE DATEI TUT: TS1 (TALENTSCOUT_FAHRPLAN.md): Fabians Arztplan „Under the Knife“ (AT3SCOUTUI.messer): höchstens drei Vorschläge mit Gewinn und Risiko in gleicher Größe, allen Ausgängen als Balken, Folgen und einem Knopf mit Namen (rot nur, wo er zurät). Braucht scout/kader.js und scout/mann.js.
//  AT3SCOUTUI.messer(el, plan, o) → {weg()}; plan = KK.arztplan(…) aus scoutmed.js. Gezeigt werden zuerst rat 'go', dann 'wait' mit Gewinn; danach höchstens EIN Abgeratenes an zwei Männern unter „What I would not do“.
//  o wie in kader.js, dazu name(id) → Name, nur (id) = Vorschläge dieses Manns zuerst. Hier wird nichts ausgeführt: los('schnitt', Vorschlag) ist erst die Bitte um das eigene Ja (TS10).
//  Jedes Risiko steht dreimal vor dem Schnitt: als Kachel so groß wie der Gewinn, im Balken und auf dem Knopf selbst.
(function(root){
'use strict';
var U=root.AT3SCOUTUI,H=U._,el=H.el,dazu=H.dazu,satz=H.satz,HOECHSTENS=3,NAHT={annaehen:1,nachnaehen:1,tausch:1};
function auswahl(plan,nur){var ja=plan.filter(function(v){return v.rat==='go'||v.rat==='wait'&&v.plus>0}),nein=plan.filter(function(v){return v.rat==='no'&&v.spender!=null}).slice(0,1);
 ja.sort(function(a,b){return(b.pid===nur)-(a.pid===nur)||(b.rat==='go')-(a.rat==='go')||b.plus-a.plus});return{ja:ja.slice(0,HOECHSTENS-nein.length),nein:nein}}
function anlass(v){return v.art==='stuhl'?'stuhl':v.art==='operation'?'op':'tausch'}

function karte(P,o,v){var e=el('article','ts-pap ts-schnitt '+v.rat),k=el('div','kopf'),t=el('div','t'),zwei=v.spender!=null,n=H.vor(o.name(v.pid)),sp=zwei?H.vor(o.name(v.spender)):'',teil=H.wert(o,v.art,v.wahl),W={name:n,sp:sp,t:teil,g:satz(o,/^[lr](t|sh|f)$/.test(String(v.wahl).split(':')[0])?'glied.bein':'glied.arm'),p:H.pz(v.chance.schaden),tage:v.tage,gold:v.kosten};
 if(zwei)dazu(k,P.gesicht(v.spender,H.FARBE.spend,'mittel'),el('b','pfeil','›'));dazu(k,P.gesicht(v.pid,zwei?'#d8b04a':null,'mittel'));dazu(t,el('h2','',satz(o,'art.'+v.art,W)),el('p','k',satz(o,'art.'+v.art+'.s',W)));dazu(k,t);dazu(e,k);
 if(v.mass!=='points'){var z=el('div','ts-zeilen'),pr=v.mass==='chronic';dazu(z,el('span','',satz(o,'mass.'+v.mass)),el('b','',v.jetzt+(pr?' %':'')),el('span','',satz(o,'mass.'+v.mass+'.n')),el('b','',satz(o,pr?'mass.spannep':'mass.spanne',{e:Math.round(v.erwartet),a:Math.round(v.von),b:Math.round(v.bis)})));e.appendChild(z)}
 // Gewinn und Risiko: gleiche Kacheln, gleiche Größe
 var K=el('div','ts-kacheln');function kachel(c,gr,kl){dazu(K,dazu(el('div',c),el('b','',gr),el('span','',kl)))}
 function punkte(x,name){kachel(x>0?'gut':'schlecht','~'+H.zahl(x),satz(o,name?x>0?'kachel.gewinnt':'kachel.verliert':x>0?'kachel.gewinn':'kachel.aendert',{name:name||n}))}
 punkte(v.plus,zwei?n:'');if(zwei)punkte(v.minus,sp);if(v.chance.schaden>0)kachel('schlecht','~'+H.pz(v.chance.schaden)+' %',satz(o,'kachel.'+v.art));else kachel('ruhig','0 %',satz(o,'kachel.'+v.art));e.appendChild(K);e.appendChild(el('p','ts-kl',satz(o,'kachel.punkte')));
 // alle Ausgänge zusammen 100 %
 var c=v.chance,L=NAHT[v.art]?[['gut','naht',c.gut+c.gleich],['schlecht','naht',c.schlecht],['schaden','naht',c.schaden]]:v.art==='operation'?[['gut',v.art,c.gut],['gleich',v.art,c.gleich],['schaden',v.art,c.schaden]]:[['gut',v.art,c.gut],['gleich',v.art,c.gleich+c.schlecht],['schaden',v.art,c.schaden]];
 var s=el('div','ts-ausgang'),l=el('div','ts-legende');L.forEach(function(x){if(!(x[2]>0))return;var i=el('i',x[0]);i.style.flexGrow=x[2]*1000;s.appendChild(i);l.appendChild(el('span',x[0],satz(o,'chance.'+x[0]+'.'+x[1],{p:H.pz(x[2])})))});dazu(e,s,l);
 dazu(e,el('p','folge',satz(o,'folge.'+v.art,W)));
 var u=el('div','urteil');dazu(u,el('b','stempel '+v.rat,satz(o,'rat.'+v.rat)),el('p','',satz(o,'satz.'+v.satz[0],v.satz[1])));e.appendChild(u);
 e.appendChild(el('p','k',satz(o,'messer.kosten'+(zwei?'2':'')+(v.kosten?'gold':''),W)));
 var b=H.knopf(o,null,function(){o.los('schnitt',v)},(v.rat==='go'?'rot ':'')+'doppelt');dazu(b,el('b','',satz(o,'schnitt.'+v.art,W)),el('span','',satz(o,'schnitt.r.'+v.art,W)));e.appendChild(b);return e}

function messer(z,plan,o){var A=auswahl(plan,o.nur),n=A.ja.length,P=H.seite(z,o,satz(o,'messer.titel'),satz(o,n?n===1?'messer.idee':'messer.ideen':'messer.keine',{n:n})),R=P.rolle;
 R.appendChild(H.sagt(P,o,n?anlass(A.ja[0]):A.nein.length?'tausch':'leer',n?null:satz(o,'messer.leer')));
 A.ja.forEach(function(v){R.appendChild(karte(P,o,v))});
 if(A.nein.length){R.appendChild(el('h2','ts-trenner',satz(o,'messer.mehr')));A.nein.forEach(function(v){R.appendChild(karte(P,o,v))})}
 if(!n&&!A.nein.length){R.classList.add('ts-voll');R.appendChild(H.fabian(P,o,1))}
 P.fuss.appendChild(H.knopf(o,satz(o,'messer.niemand'),function(){o.los('keiner')}));P.male();return{weg:P.weg}}
messer.auswahl=auswahl;U.messer=messer;
})(self);
