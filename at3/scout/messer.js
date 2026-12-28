// WAS DIE DATEI TUT: TS1 (TALENTSCOUT_FAHRPLAN.md): Fabians Arztplan „Under the Knife“ (AT3SCOUTUI.messer): höchstens drei Vorschläge mit Gewinn und Risiko in gleicher Größe, allen Ausgängen als Balken, Folgen und einem Knopf mit Namen (rot nur, wo er zurät). Braucht scout/kader.js und scout/mann.js.
//  AT3SCOUTUI.messer(el, plan, o) → {weg()}; plan = KK.arztplan(…) aus scoutmed.js. Gezeigt werden zuerst rat 'go', dann 'wait' mit Gewinn; danach höchstens EIN Abgeratenes an zwei Männern unter „What I would not do“.
//  o wie in kader.js, dazu name(id) → Name, nur (id) = Vorschläge dieses Manns zuerst. Hier wird nichts ausgeführt: los('schnitt', Vorschlag) ist erst die Bitte um das eigene Ja (TS10).
//  Dazu seit TS10 zwei weitere Seiten, auch sie zeigen nur an (Texte sprache/scout-messer-en.json):
//  AT3SCOUTUI.frage(el, f, o) → {weg()}: die Rückfrage vor jedem Schnitt. f = {titel, rechts, leute:[{id, farbe}], name, unter, aus:[{c:'gut'|'gleich'|'schlecht'|'schaden', p, kopf, text}], fest:[Satz], folge, rat, satz, nein, ja, klein, anlass}; los('ja' | 'nein').
//  AT3SCOUTUI.perfekt(el, d, o) → {weg()}: The Perfect Man. d = {titel, rechts, anlass, melde:{c, kopf, text}|null, kand:[{id, name}], id, name, unter, zeilen:[{nr, titel, p, oben, unten, c, links, rechts, haken, jetzt}], schluss, knoepfe:[{t, klein, was, w, rot, aus}]}; los('kand', id) und los(was, w).
//  messer: o.nachher {c, kopf, text} = Ausgang des letzten Eingriffs oben auf der Seite, o.perfekt 1 = Knopf „The Perfect Man“ (los 'perfekt'), o.nurText = Satz, wenn es für den angefragten Mann nichts gibt. AT3SCOUTUI.warte(el, titel, o): Seite, solange gerechnet wird.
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

function stil(){if(document.getElementById('ts10Stil'))return;var s=el('style');s.id='ts10Stil';s.textContent=
 '.ts .ts-melde{border-color:#24140a}.ts-melde h2{margin-bottom:3px!important}.ts-melde p{font-size:20px;line-height:20px}.ts-melde.gut{background-color:#d9dda6}.ts-melde.gut h2{color:var(--gut)}.ts-melde.schlecht{background-color:#ebc7a6}.ts-melde.schlecht h2{color:var(--rot)}'+
 '.ts-frage .kopf{display:flex;gap:9px;align-items:center}.ts-frage .kopf .t{flex:1;min-width:0}.ts-frage .kopf h2{font-size:25px;line-height:23px}.ts-frage .kopf p{font-size:20px;line-height:19px;margin-top:3px}.ts-frage .pfeil{font-size:30px;color:var(--rot)}'+
 '.ts-los{display:grid;grid-template-columns:76px minmax(0,1fr);gap:0 10px;margin-top:9px}.ts-los>*{border-top:2px dotted #a58a5c;padding:7px 0 8px}.ts-los .p{font-size:31px;line-height:27px;text-align:right;white-space:nowrap}.ts-los .x b{display:block;font-size:21px;line-height:20px}.ts-los .x{font-size:19px;line-height:18px}.ts-los .gut{color:var(--gut)}.ts-los .gleich,.ts-los .schlecht{color:#6b4c0c}.ts-los .schaden{color:var(--rot)}.ts-los .x span{color:var(--tinte)}.ts-los .x.schaden span{color:var(--rot)}'+
 '.ts-sicher h2{margin-bottom:4px!important}.ts-sicher p.z{display:flex;gap:8px;font-size:20px;line-height:20px;padding:3px 0}.ts-sicher p.z i{flex:none;width:8px;height:8px;margin-top:6px;background:var(--blut)}.ts-sicher .folge{color:var(--rot);font-size:21px;line-height:20px;margin-top:6px!important}.ts-sicher .urteil{display:flex;gap:10px;align-items:center;margin-top:9px}'+
 '.ts-fuss .ts-k.zwei{white-space:normal;line-height:19px}.ts-fuss .ts-k.zwei b,.ts-fuss .ts-k.zwei span{display:block}.ts-fuss .ts-k.zwei span{font-size:18px}'+
 '.ts-kand{display:flex;gap:6px;margin:6px 6px 0}.ts .ts-kand button{flex:1 1 0;min-width:0;display:flex;align-items:center;gap:8px;min-height:50px;padding:3px 8px 3px 4px;background:#a8906a;border:3px solid #412614;text-align:left;font-size:20px}.ts .ts-kand button[aria-pressed=true]{background:#f3e6c0;border-color:#d8b04a;box-shadow:0 0 0 1px #24140a}'+
 '.ts-kette .kopf{display:flex;gap:11px;align-items:center;padding-bottom:8px}.ts-kette .kopf h2{font-size:25px;line-height:24px}.ts-kette .kopf p{font-size:19px;line-height:18px;margin-top:3px}.ts-kette .z{border-top:2px dotted #a58a5c;padding:7px 0 8px}.ts-kette .z.jetzt{margin:0 -7px;padding:7px;background:#f3e6c0;box-shadow:inset 0 0 0 3px #d8b04a;border-top:0}.ts-kette .o{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:22px;line-height:21px}.ts-kette .o em{font-style:normal;color:var(--rot);margin-right:7px}.ts-kette .o>b:last-child{white-space:nowrap}'+
 '.ts-kette .u{display:flex;justify-content:space-between;gap:10px;font-size:18px;line-height:17px;color:var(--blass);margin-top:4px}.ts-kette .u span+span{text-align:right}.ts-kette .c-gut{color:var(--gut)}.ts-kette .c-matt{color:#6b4c0c}.ts-kette .c-schlecht{color:var(--rot)}'+
 '.ts-stand{position:relative;height:18px;background:#a08a62;border:2px solid #24140a;margin-top:5px}.ts-stand i{position:absolute;left:0;top:0;bottom:0;box-shadow:inset 0 3px 0 #ffffff38,inset 0 -3px 0 #00000040}.ts-stand .c-gut{background:#4d7a2a}.ts-stand .c-matt{background:#b58a2c}.ts-stand .c-schlecht{background:var(--rot)}.ts-stand .spanne{top:-5px;bottom:-5px;box-shadow:none;border:3px solid #24140a;border-width:0 3px;min-width:7px;background:repeating-linear-gradient(90deg,#24140a55 0 2px,#0000 2px 4px)}'+
 '.ts .ts-schluss{color:#e3cf9f;font-size:20px;line-height:20px;padding:10px 12px 4px}'+
 '@media(max-width:379px){.ts-fuss .ts-k.zwei{padding:3px 5px}.ts-los{grid-template-columns:66px minmax(0,1fr)}}';document.head.appendChild(s)}
function meldung(R,m){if(!m)return;var e=el('div','ts-pap ts-melde '+(m.c||''));dazu(e,el('h2','',m.kopf),el('p','',m.text));R.appendChild(e)}
function zweizeilig(o,k,f){var b=H.knopf(o,null,f,(k.rot?'rot ':'')+'zwei');dazu(b,el('b','',k.t),k.klein?el('span','',k.klein):null);if(k.aus)b.disabled=true;b.dataset.was=k.was;return b}

// ══════ Die Rückfrage: Namen, jeder Ausgang mit Zahl und Folge, was sicher passiert, dann erst der rote Knopf ══════
function frage(z,f,o){stil();var P=H.seite(z,o,f.titel,f.rechts),R=P.rolle,e=el('div','ts-pap ts-frage'),k=el('div','kopf'),t=el('div','t'),L=el('div','ts-los');P.el.dataset.seite='frage';
 f.leute.forEach(function(x,i){if(i)k.appendChild(el('b','pfeil','›'));k.appendChild(P.gesicht(x.id,x.farbe,'mittel'))});dazu(t,el('h2','',f.name),el('p','k',f.unter));dazu(k,t);dazu(e,k);
 f.aus.forEach(function(a){var x=el('div','x '+a.c);dazu(x,el('b','',a.kopf),el('span','',a.text));dazu(L,el('b','p '+a.c,a.p),x)});if(f.aus.length)e.appendChild(L);R.appendChild(e);
 var s=el('div','ts-pap ts-sicher');s.appendChild(el('h2','',satz(o,'frage.sicher')));f.fest.forEach(function(x){dazu(s,dazu(el('p','z'),el('i'),el('span','',x)))});if(f.folge)s.appendChild(el('p','folge',f.folge));
 if(f.rat){var u=el('div','urteil');dazu(u,el('b','stempel '+f.rat,satz(o,'rat.'+f.rat)),el('p','',f.satz));s.appendChild(u)}R.appendChild(s);R.appendChild(H.sagt(P,o,f.anlass||'frage'));
 dazu(P.fuss,zweizeilig(o,{t:f.nein,was:'nein'},function(){o.los('nein')}),zweizeilig(o,{t:f.ja,klein:f.klein,rot:1,was:'ja'},function(){o.los('ja')}));P.male();return{weg:P.weg}}

// ══════ The Perfect Man: die Kette als Leiter, nach jedem Schritt die Siegchance auf Stufe 5 ══════
function perfekt(z,d,o){stil();var P=H.seite(z,o,d.titel,d.rechts),R=P.rolle;P.el.dataset.seite='perfekt';R.appendChild(H.sagt(P,o,d.anlass));meldung(R,d.melde);
 if(d.kand.length>1){var K=el('div','ts-kand');d.kand.forEach(function(x){var b=el('button');b.type='button';b.dataset.id=x.id;b.setAttribute('aria-pressed',x.id===d.id);b.onclick=function(){if(x.id!==d.id)o.los('kand',x.id)};dazu(b,P.gesicht(x.id,x.id===d.id?'#d8b04a':null),el('span','',x.name));K.appendChild(b)});R.appendChild(K)}
 if(d.id){var e=el('div','ts-pap ts-kette'),k=el('div','kopf'),t=el('div');dazu(t,el('h2','',d.name),el('p','k',d.unter));dazu(k,P.gesicht(d.id,'#d8b04a','mittel'),t);e.appendChild(k);
  d.zeilen.forEach(function(q){var x=el('div','z'+(q.jetzt?' jetzt':'')),a=el('div','o'),l=el('b');if(q.nr||q.haken)l.appendChild(el('em','',q.haken?'✓':q.nr));l.appendChild(document.createTextNode(q.titel));dazu(a,l,q.p!=null?el('b','c-'+q.c,q.p==='?'?'?':'~'+q.p+' %'):null);x.appendChild(a);
   if(typeof q.p==='number'){var s=el('div','ts-stand'),i=el('i','c-'+q.c);i.style.width=q.p+'%';s.appendChild(i);if(q.oben>q.unten){var sp=el('i','spanne');sp.style.left=q.unten+'%';sp.style.width=q.oben-q.unten+'%';s.appendChild(sp)}x.appendChild(s)}
   if(q.links||q.rechts)dazu(x,dazu(el('div','u'),el('span','',q.links||''),el('span','',q.rechts||'')));e.appendChild(x)});R.appendChild(e)}
 if(d.schluss)R.appendChild(el('p','ts-schluss',d.schluss));if(!d.id){R.classList.add('ts-voll');R.appendChild(H.fabian(P,o,1))}
 d.knoepfe.forEach(function(b){P.fuss.appendChild(zweizeilig(o,b,function(){o.los(b.was,b.w)}))});P.male();return{weg:P.weg}}

function warte(z,titel,o){stil();var P=H.seite(z,o,titel,null),R=P.rolle;P.el.dataset.seite='warte';R.classList.add('ts-voll');R.appendChild(el('p','ts-schluss',satz(o,'warte')));R.appendChild(H.fabian(P,o,1));P.fuss.remove();return{weg:P.weg}}

function messer(z,plan,o){stil();var A=auswahl(plan,o.nur),n=A.ja.length,P=H.seite(z,o,satz(o,'messer.titel'),satz(o,n?n===1?'messer.idee':'messer.ideen':'messer.keine',{n:n})),R=P.rolle;
 P.el.dataset.seite='messer';R.appendChild(H.sagt(P,o,n?anlass(A.ja[0]):A.nein.length?anlass(A.nein[0]):'leer',n?null:satz(o,'messer.leer')));meldung(R,o.nachher);if(o.nurText)R.appendChild(el('p','ts-schluss',o.nurText));
 A.ja.forEach(function(v){R.appendChild(karte(P,o,v))});
 if(A.nein.length){R.appendChild(el('h2','ts-trenner',satz(o,'messer.mehr')));A.nein.forEach(function(v){R.appendChild(karte(P,o,v))})}
 if(!n&&!A.nein.length){R.classList.add('ts-voll');R.appendChild(H.fabian(P,o,1))}
 P.fuss.appendChild(H.knopf(o,satz(o,'messer.niemand'),function(){o.los('keiner')}));if(o.perfekt)P.fuss.appendChild(H.knopf(o,satz(o,'knopf.perfekt'),function(){o.los('perfekt')}));P.male();return{weg:P.weg}}
messer.auswahl=auswahl;U.messer=messer;U.frage=frage;U.perfekt=perfekt;U.warte=warte;
})(self);
