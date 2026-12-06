// WAS DIE DATEI TUT: Reden beim Antippen (AT3 Schritt N14a, wie 2.0 welt-saetze.js/welt-leben.js). Parkgäste (parkgaeste.js), Arena-Zuschauer (besucher.js) und
// Reisende (verkehr.js) sagen beim Antippen einen Satz, gesprochen mit der Stimme des Spiels; Knopf „Talk more“ = noch ein Satz (2.0: „noch ein Satz“).
// Sätze aus 2.0 übernommen (welt-saetze.js: Allgemeines, Tageszeit, Herkunft, Charakter, Tätigkeit; zuschauer.js: Rufe der Ränge), englisch mit schwarzem Humor
// neu gefasst, in sprache/gerede-en.json (erst beim ersten Antippen geladen). Auswahl wie 2.0: alle passenden Sätze mit Gewicht, zufällig gezogen, die letzten
// (bis 8) je Person werden nicht wiederholt. Reine Rechnung im Hauptkern, nur beim Antippen; ändert keinen Spielstand, kein Gameplay. Notausschalter ?n14a=0.
//   AT3GEREDE.laden(json) → Promise · alle(k) → [{art,t,w}] · satz(k) → Text · knopf() → Beschriftung
//   k: {key, art:'zuschauer'|'gast'|'reise'|'soldat'|'probe', st, stand (0–6), stunde, ort, nach, von, glad:[Namen], grund, rueck, p, sart, zug, rng}
(function(root){
'use strict';
var D=null, L=null, recent=new Map();
var AUS=!!(root.location&&/[?&]n14a=0/.test(root.location.search||''));
function laden(json){if(D)return Promise.resolve(true);if(L)return L;return L=json('sprache/gerede-en.json').then(function(d){D=d;return true},function(x){L=null;throw x})}
function setze(d){D=d}      // Tests
function gruppe(n){var g=D&&D.saetze&&D.saetze[n];return Array.isArray(g)?g:[]}
function alle(k){var out=[],rng=k.rng||Math.random,glad=(k.glad||[]).filter(Boolean);if(!D)return out;
 function fuell(t){if(t.indexOf('{glad}')>=0){if(!glad.length)return null;t=t.split('{glad}').join(String(glad[Math.floor(rng()*glad.length)]).split(' ')[0])}
  if(t.indexOf('{ort}')>=0&&!k.ort)return null;if(t.indexOf('{nach}')>=0&&!k.nach)return null;if(t.indexOf('{von}')>=0&&!k.von)return null;
  return t.split('{ort}').join(k.ort||'').split('{nach}').join(k.nach||'').split('{von}').join(k.von||'')}
 function add(art,n,w){gruppe(n).forEach(function(s){var m=/\|(\d+)$/.exec(s),t=fuell(m?s.slice(0,m.index):s);if(t)out.push({art:art,t:t,w:w*(m?+m[1]:1)})})}
 // Lage (am stärksten): Zuschauer je Zustand, Parkgast, Reisende je Grund und Gefährt, Soldaten je Auftrag
 if(k.art==='zuschauer')add('lage','zuschauer.'+k.st,k.st===4?5:4);
 else if(k.art==='gast'&&k.halle)add('lage','halle.'+k.halle,6);      // N12k5c: Hall of the Fallen (Trauernde, Neugierige, Priester)
 else if(k.art==='gast'&&k.bad)add('lage','bad.'+k.bad,6);      // N12k4c1: Arena Baths und Oil & Massage (Becken, Bank, Massagebank, Personal)
 else if(k.art==='gast')add('lage','gast.'+(k.st===1?1:2),4);
 else if(k.art==='reise'){add('lage',k.rueck?'reise.rueck':'reise.'+k.grund,4);if(k.p)add('lage','reise.p.'+k.p,3)}
 else if(k.art==='soldat'){add('lage','soldat.'+k.sart,4);add('lage','soldat',3)}
 else if(k.art==='probe')add('lage','probe',4);
 if(k.art==='zuschauer'&&k.st===4)return out;      // auf den Rängen wird gerufen, nicht geplaudert (zuschauer.js)
 if(k.stand!=null&&k.art!=='soldat')add('stand','stand.'+k.stand,2);
 if(k.zug!=null&&D.saetze.zug&&D.saetze.zug[k.zug])D.saetze.zug[k.zug].forEach(function(t){var f=fuell(t);if(f)out.push({art:'charakter',t:f,w:2})});
 if(k.ort)add('herkunft','herkunft',1);
 var h=k.stunde;if(h!=null){if(h>=21||h<5)add('zeit','zeit.nacht',2);else if(h<8)add('zeit','zeit.morgen',2);else if(h>=12&&h<13.5)add('zeit','zeit.mittag',2);else if(h>=18)add('zeit','zeit.abend',2)}
 add('allgemein','allgemein',1);
 return out}
function pick(list,key,rng){var last=recent.get(key)||[],pool=list.filter(function(x){return last.indexOf(x.t)<0}),sum=0,i,r,hit;if(!pool.length)pool=list;
 for(i=0;i<pool.length;i++)sum+=pool[i].w;r=rng()*sum;hit=pool[pool.length-1];for(i=0;i<pool.length;i++){r-=pool[i].w;if(r<=0){hit=pool[i];break}}
 last.push(hit.t);while(last.length>Math.min(8,list.length-1))last.shift();recent.set(key,last);if(recent.size>200)recent.delete(recent.keys().next().value);return hit}
function satz(k){if(AUS||!D)return'';var l=alle(k);return l.length?pick(l,String(k.key),k.rng||Math.random).t:''}
function knopf(){return D&&D.knopf||'Talk more'}
var G={laden:laden,setze:setze,alle:alle,satz:satz,knopf:knopf,get aus(){return AUS},get bereit(){return!!D}};
if(typeof module!=='undefined'&&module.exports)module.exports=G;else root.AT3GEREDE=G;
})(typeof self!=='undefined'?self:this);
