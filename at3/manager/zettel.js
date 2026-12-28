// WAS DIE DATEI TUT: Musterstück Quintus Suggests (AT3 Schritt MA1, MANAGER_FAHRPLAN.md): der Tageszettel mit null bis drei Karten. Nur Anzeige, rechnet und befiehlt nichts. window.AT3ZETTEL. Im Spiel seit MA5 (ludus/kampfzettel.js).
//  zeige(ziel, rat, o) → {weg(), blatt}      rat = AT3KAMPFRAT.rat(z) → {tag, karten:[Paarung], hurt:[{id, naechte}], leer:null|'key'}, genau wie in der Schnittstelle des Fahrplans
//  o = {texte, wurzel, v, wer(id) → {name, bild()}, gegner(Bild, Nummer) → {name, bild()} (echtes Gesicht des Gegners), arena({k, name}|null) → Element mit dem echten Arenabild, tu(was, wert)}
//   was: 'zurueck' | 'zu' | 'schick' (Paarung) | 'aendern' (Paarung, Tipp aufs Bild: Kampf wählen mit dieser Auswahl) | 'kalender' | 'selbst' | 'waffen' | 'training' | 'medicus' | 'markt'
// Seit MA5 (alles freiwillig): rat.laedt (Quintus zählt noch), rat.unb (Zahl der Männer mit unbekannten Werten: Zeile „Nobody knows“ mit Sprung zum Medicus), Paarung.weg (losgeschickt: Stempel statt Knopf),
//   Paarung.plan ({termin, tag, name, sieg}: Keep him home für einen gebuchten Termin, Knopf 'plan'), o.still (MA7, Schalter, was 'still'), Paarung.nein (Satz, warum es nicht ging), o.kalender === false (Knopf What's On fehlt, solange es die Seite nicht gibt), o.kann(sprung) → ob es den Sprung gibt.
// Reihenfolge und Zahl der Karten bestimmt der Rat, hier wird nichts sortiert. Ohne Karten steht Quintus selbst vor einer leeren Arena, darunter der ehrliche Grund und der Sprung, der hilft.
// Kosten: Aufbau einmal je Seite, danach keine Uhr, keine Bewegung, kein Zeichnen.
(function(root){
'use strict';
var D=root.document;
function el(n,k,t){var e=D.createElement(n);if(k)e.className=k;if(t!=null)e.textContent=t;return e}
function dazu(e){for(var i=1;i<arguments.length;i++)if(arguments[i])e.appendChild(arguments[i]);return e}
function zahl(n){return Math.round(n).toLocaleString('en-US')}
function prozent(x){return '~'+Math.max(1,Math.min(99,Math.round(x*100)))+' %'}
function satz(o,k,w,tag){var s=o.texte[k];if(s==null)return k;if(Array.isArray(s))s=s[(((tag||0)%s.length)+s.length)%s.length];return s.replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function kurz(n){return String(n).split(' ')[0]}
function pfad(o,f){return o.wurzel+f+(o.v?'?v='+o.v:'')}
function bild(src,b,h,k){var i=el('img',k);i.src=src;i.width=b;i.height=h;i.alt='';return i}
function toten(o,n){var e=el('span','mq-toten');e.setAttribute('role','img');e.setAttribute('aria-label','Danger '+(n||'unknown')+' of 5');for(var i=1;i<=5;i++)e.appendChild(n?bild(pfad(o,'kampfwahl/schaedel'+(i<=n?'':'-leer')+'.png'),16.5,15,i<=n?'':'leer'):el('b','','?'));return e}
function gold(o,n,s){var e=el('span','mq-gold');e.setAttribute('aria-label',satz(o,'gold',{n:zahl(n)}));return dazu(e,bild(pfad(o,'kampfwahl/muenze.png'),s||18,s||18),el('b','',zahl(n)))}
function knopf(k,t,f){var b=el('button',k,t);b.type='button';b.onclick=f;return b}
function plakette(w,k){return dazu(el('div','mq-kopf '+k),w.bild(),el('span','',kurz(w.name)))}
function kopf(o,t,r){var x=knopf('mq-k schmal','×',function(){o.tu('zu')});x.setAttribute('aria-label',satz(o,'zu'));return dazu(el('div','mq-leiste'),knopf('mq-k','‹ '+satz(o,'zurueck'),function(){o.tu('zurueck')}),el('h1','',t),el('span','r',r),x)}
function quintus(o,n){var e=el('div','mq-q'),i=el('i');e.setAttribute('role','img');e.setAttribute('aria-label',satz(o,'quintus'));i.style.backgroundImage='url('+pfad(o,'manager/quintus.png')+')';i.style.backgroundPosition=-84*n+'px 0';return dazu(e,i)}

function kampf(o,R,p){var n=p.wir.length,k=el('article','mq-pap mq-karte '+p.sinn),oben=el('div','o'),d=el('button','duell n'+n),a=el('div','a'),i,h=p.heim-R.tag;
 dazu(oben,el('h2','',satz(o,'sinn.'+p.sinn)),el('span','ort',p.arena.name));
 d.type='button';d.setAttribute('aria-label',p.arena.name+', '+p.sie.name);d.onclick=function(){o.tu('aendern',p)};
 var wir=el('div','seite'),sie=el('div','seite');p.wir.forEach(function(id){dazu(wir,plakette(o.wer(id),'blau'))});for(i=0;i<n;i++)dazu(sie,plakette(o.gegner(p.sie.bild,i),'rot'));
 dazu(a,o.arena(p.arena),dazu(el('div','mq-preis'),gold(o,p.preis*(p.mal||1),18),p.mal>1?el('small','',satz(o,'zet.doppelt')):null));
 dazu(d,wir,bild(pfad(o,'kampfwahl/schwerter.png'),26,26,'mq-z'),sie,a);
 var u=el('div','u'),z=el('div','z'),un=p.sieg==null;dazu(z,dazu(el('div'),toten(o,un?0:p.skulls),el('b','',un?satz(o,'nichtwissen'):satz(o,'zet.sieg',{n:prozent(p.sieg)}))),
  el('span','blass',(p.tod==null?satz(o,'gefahr.offen'):p.tod===0&&o.texte['zet.tod.0']?satz(o,'zet.tod.0'):satz(o,n>1?'zet.tod.n':'zet.tod',{n:prozent(p.tod)}))+', '+satz(o,h<=1?'zet.heim.'+Math.max(0,h):'zet.heim',{n:p.heim})));
 dazu(u,z,p.weg?el('div','mq-stempel',satz(o,'zet.weg')):knopf('mq-k rot',n>1?satz(o,'zet.los.n',{n:n}):satz(o,'zet.los.1',{name:kurz(o.wer(p.wir[0]).name).toUpperCase()}),function(){o.tu('schick',p)}));
 return dazu(k,oben,d,el('p','spruch','“'+satz(o,n>1&&o.texte[p.satz[0]+'.n']?p.satz[0]+'.n':p.satz[0],p.satz[1],R.tag)+'”'),p.nein?el('p','mq-nein',p.nein):null,u)}
function daheim(o,R,p){var w=p.satz[1]||{},m=el('div','m');dazu(m,el('h2','',satz(o,'sinn.home')),el('p','spruch','“'+satz(o,p.satz[0],w,R.tag)+'”'));if(w.von!=null&&w.auf!=null)dazu(m,el('span','blass',satz(o,'zet.ueben',{n:w.tage,a:'~'+w.von+' %',b:'~'+w.auf+' %'})));
 var q=p.plan;if(q){dazu(m,el('span','blass',satz(o,q.sieg==null?'zet.plan.unb':'zet.plan',{n:q.tag,name:satz(o,q.name),p:q.sieg==null?'':prozent(q.sieg)})));return dazu(el('article','mq-pap mq-karte home'),plakette(o.wer(p.wir[0]),'blau'),m,knopf('mq-k',satz(o,'zet.plan.auf'),function(){o.tu('plan',q.termin)}))}
 return dazu(el('article','mq-pap mq-karte home'),plakette(o.wer(p.wir[0]),'blau'),m)}
var HILFE={'leer.niemand':['markt'],'leer.unbekannt':['medicus'],'leer.drinnen':['waffen','training'],'leer.fort':['medicus'],'leer.arena':['training'],'leer.zuege':['training']};
function leer(o,R){var b=el('div','mq-buehne hoch'),q=el('i','ganz'),f=el('div','mq-pap mq-leer'),k=el('div','k');q.style.backgroundImage='url('+pfad(o,'manager/quintus.png')+')';
 dazu(b,o.arena(null),q,el('div','blase','“'+satz(o,'zet.leer',null,R.tag)+'”'));dazu(f,el('h2','',satz(o,'leer.titel')),el('p','',satz(o,R.leer||'leer.drinnen')));
 (HILFE[R.leer]||[]).filter(function(h){return !o.kann||o.kann(h)}).forEach(function(h){dazu(k,knopf('mq-k',satz(o,'tat.'+h),function(){o.tu(h)}))});if(k.firstChild)dazu(f,k);return[b,f]}
// MA7: Schalter Just tell me how it went (o.still 0|1, fehlt er, gibt es ihn nicht)
function schalter(o){var b=knopf('mq-pap mq-schalter'+(o.still?' an':''),null,function(){o.tu('still')});b.setAttribute('role','switch');b.setAttribute('aria-checked',o.still?'true':'false');return dazu(b,dazu(el('span','t'),el('b','',satz(o,'still.name')),el('span','blass',satz(o,'still.satz.'+(o.still?1:0)))),dazu(el('span','hebel'),el('i','',satz(o,o.still?'still.an':'still.aus'))))}
function zeige(ziel,R,o){var B=el('section','mq mq-zet'),W=el('div','mq-rolle'),K=R.karten||[],F=K.filter(function(p){return p.sinn!=='home'}),E;B.setAttribute('role','dialog');B.setAttribute('aria-label',satz(o,'zet.titel'));
 dazu(B,kopf(o,satz(o,'zet.titel'),satz(o,'tag',{n:R.tag})),W);
 if(R.laedt)dazu(W,dazu(el('div','mq-pap mq-sagt'),quintus(o,7),dazu(el('div','t'),el('p','s','“'+satz(o,'zet.laedt')+'”'))));
 else if(F.length){E=dazu(el('div','mq-pap mq-sagt'),quintus(o,F.length>1?0:7),dazu(el('div','t'),el('p','s','“'+satz(o,'zet.spruch',null,R.tag)+'”')));dazu(W,E,el('p','mq-hinweis',satz(o,'zet.klein')))}
 else{B.className+=' ohne';leer(o,R).forEach(function(e){W.appendChild(e)})}
 var G=el('div','mq-karten');K.forEach(function(p){dazu(G,p.sinn==='home'?daheim(o,R,p):kampf(o,R,p))});
 (R.hurt||[]).slice(0,3).forEach(function(h){var w=o.wer(h.id);dazu(G,dazu(el('div','mq-pap mq-krank'),dazu(el('div','mq-mini'),w.bild()),dazu(el('p'),el('b','',satz(o,'zet.verletzt',{name:kurz(w.name)})),D.createTextNode(' '+satz(o,h.naechte==null?'zet.schwach':h.naechte===1?'zet.naechte.1':'zet.naechte',{n:h.naechte})))))});
 if(R.unb&&F.length)dazu(G,dazu(el('div','mq-pap mq-krank'),el('p','',satz(o,R.unb===1?'zet.unb.1':'zet.unb',{n:R.unb})),knopf('mq-k',satz(o,'tat.medicus'),function(){o.tu('medicus')})));dazu(W,G);if(o.still!=null&&!R.laedt)dazu(W,schalter(o));
 dazu(B,dazu(el('div','mq-fuss'),o.kalender===false?null:knopf('mq-k',satz(o,'zet.kalender'),function(){o.tu('kalender')}),knopf('mq-k',satz(o,'zet.selbst'),function(){o.tu('selbst')})));ziel.appendChild(B);
 return{blatt:B,weg:function(){B.remove()}}}
root.AT3ZETTEL={zeige:zeige};
})(window);
