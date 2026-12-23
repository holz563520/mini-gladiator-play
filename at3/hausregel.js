// WAS DIE DATEI TUT: Hausregeln der Arena-Parks (AT3 Schritt AP8b, ARENAPARK_FAHRPLAN.md). Manche Arenen haben eine feste Regel, abhängig von der Kultur des Orts und vom Besitzer. self.AT3HAUSREGEL.
//  von(w,k) → 0 (keine) oder Nummer 1–9 aus REGELN, fest aus Seed und Ort; w = {seed, A} wie arenapark.js · grund(w,k,regel) → 'l<Laster>' oder 'k<Lieblingskampf>' oder '' (Text hr.grund.<…>)
//  anlegen(g, regel, stufe, kennung) ändert NUR die übergebene Kopie eines Kämpfers: legt ab, was die Regel verbietet, gibt ihm die Leihwaffe des Hauses
//  trupps(T, regel, stufe, tiere) → Mannschaften {blau, rot} für KA.auftrag als Kopien nach der Regel, mit einem Tier je Seite bei Hunden und Löwen · tierWunsch(regel, stufe, seed) → Auftrag für KA.erzeuge oder null
//  zurueck(erg, kader) → Ergebnis ohne Tiere, jeder eigene Mann hat danach wieder genau seine eigene Ausrüstung (was er nicht trug, ist unverändert; was er trug, kommt so zurück, wie 1.0 es hinterließ)
//  Chance: kampfchance.js schaetze(eigene, stufe, regel) rechnet mit anlegen und den hier eingemessenen SCHWELLEN und STEIL
//  laden(json) → Texte (sprache/hausregel-en.json) · text(regel) → {name, satz} · zeichen(basis, v, regel) → HTML des Zeichens · brett(…) → HTML des Regelbretts für Arenakarte und „Kampf wählen“
// Der Kampf aus 1.0 bleibt unverändert: Eine Hausregel ist nur, was die Kämpfer in den Händen und am Leib haben und wer mit ihnen antritt. Geprüft an echten Kämpfen (tools/at3-ap8b-messen.cjs, Messwerte im Fahrplan):
//  nicht dabei: Bogen für alle (die Hälfte läuft in die Uhr von 240 s), Fäuste unter Stufe 4 (ebenso), Löwen unter Stufe 3 und auf Stufe 5 (dort starben 86 % der eigenen Leute), Aufgabe und „bis zum ersten Blut“ (1.0 kennt nur das Urteil der Menge und den Rückzug der ganzen Schule).
// Keine Regel macht einen Kampf ungefährlich (Entscheidung Thomas): Das Urteil der Menge gilt immer. Turniere haben ihre eigenen Regeln, dort gilt keine Hausregel.
// Die Regel reist mit dem Zug (fremdarena.js, Feld hr): Wer vor AP8b oder ohne sichtbare Regel losging, kämpft ohne. Nichts sonst im Spielstand, kein Math.random.
// Kosten: von() einmal je gezeigter Arena, nichts je Bild oder Tick, nie eine Schleife über alle Arenen. Zahlen sind Vorschläge (Regel 11). Notausschalter ?ap8b=0 (auch ?ap=0, ?ap6=0, ?ap11=0).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]ap(8b|6|11)?=0(&|$)/.test(root.location.search||''));
var REGELN=[null,
 {id:'fists',ab:4,leer:['weapon','secondary','shield','armor']},
 {id:'clubs',ab:1,leer:['weapon','secondary'],leih:['club']},
 {id:'daggers',ab:1,leer:['weapon','secondary'],leih:['dagger']},
 {id:'spears',ab:1,leer:['weapon','secondary','shield'],leih:['spear']},
 {id:'nets',ab:1,leer:['weapon','secondary','shield'],leih:['net','trident']},
 {id:'noarmour',ab:1,leer:['armor']},
 {id:'noshields',ab:1,leer:['shield']},
 {id:'dogs',ab:1,leer:[],tier:'dog'},
 {id:'lions',ab:3,bis:4,leer:[],tier:'lion'}];
var NR={};REGELN.forEach(function(r,i){if(r)NR[r.id]=i});
// Lieblingskämpfe je Kultur 1–24 (wie daten/kulturen.json, tests/at3-ap8b.cjs vergleicht) und die Regeln, die dazu passen. Wagenrennen und Bogenschießen kann der Kampf nicht: dort nichts bzw. Speere
var KAEMPFE=['duel chariot-race mass-battle','naval-battle duel','duel boxing','chariot-race beast-hunt','beast-hunt duel','beast-hunt chariot-race','archery chariot-race','archery mass-battle','boxing chariot-race','boxing beast-hunt','archery beast-hunt','dog-fight beast-hunt',
 'duel mass-battle','beast-hunt archery','boxing dog-fight','dog-fight duel','beast-hunt mass-battle','boxing chariot-race','beast-hunt duel','naval-battle archery','dog-fight boxing','naval-battle duel','duel mass-battle','boxing archery'];
var PASST={'duel':['noshields','noarmour'],'boxing':['fists','fists','clubs'],'dog-fight':['dogs'],'beast-hunt':['lions','nets'],'archery':['spears'],'naval-battle':['nets','daggers'],'mass-battle':['spears','clubs'],'chariot-race':[]};
// Laster des Besitzers 0–11 (herrscher.js) und was er deshalb verlangt; Rang des Besitzers und was er sich leisten kann
var LASTER=['','dogs','fists','noarmour','noshields','daggers','clubs','daggers','nets','noarmour','spears','lions'],RANG={reich:'lions',fuerst:'nets',graf:'spears',vorsteher:'clubs'};
var ANTEIL=[0,20,25,33,40,50];      // Prozent der Arenen mit Regel nach der Arenaliebe des Besitzers (1 verabscheut sie, 5 besessen)
var GUETE=[0,0,0,1,2,3];            // Güte der Leihwaffen je Stufe, wie die Waffen der Gegner dort (arenastufe.js)
var HUNDE=['Usher','Late Fee','Refund','Encore','Row Seven','Small Print'],LOEWEN=['Management','The Landlord','Intermission','Season Ticket'];
// ── eingemessen (tools/at3-ap8b-messen.cjs): Schwelle je Regel und Stufe statt SCHWELLE in kampfchance.js, dazu die Steilheit ──
var SCHWELLEN={1:[null,null,null,null,17.67,20.45],2:[null,11.83,14.14,17.35,20.23,24.05],3:[null,12.47,14.44,17.43,20.61,23.59],4:[null,12.99,16.38,19.01,22.01,26.03],5:[null,14.71,16.42,18.83,22.19,25.81],6:[null,12.69,14.56,17.05,20.29,22.65],7:[null,13.83,15.4,18.11,21.19,24.47],8:[null,12.85,15.02,18.03,21.07,24.49],9:[null,null,null,18.03,21.23,null]},
 STEIL={1:0.45,2:1.25,3:1,4:1.25,5:1.25,6:1.25,7:1.25,8:1.1,9:0.75};

function lade(g,f){if(root[g])return root[g];if(typeof module!=='undefined'&&module.exports)return require('./'+f);
 if(typeof root.importScripts==='function'){try{root.importScripts(f+((root.location&&root.location.search)||''))}catch(e){return null}return root[g]||null}return null}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function wurf(seed,zelle,salz){return mix(mix((seed>>>0)^Math.imul(zelle+1,0x9e3779b1)^0x8b40e5)^Math.imul(salz+1,0xc2b2ae35))}
function kopie(x){return x==null?x:JSON.parse(JSON.stringify(x))}

// ── Welche Arena welche Regel hat ──
function erlaubt(r,stufe){return stufe>=REGELN[r].ab&&stufe<=(REGELN[r].bis||5)}
function lage(w,k){var P=lade('AT3ARENAPARK','arenapark.js'),S=lade('AT3ARENASTUFE','arenastufe.js'),O=lade('AT3ORTE','orte.js'),v,s,r;if(AUS||!P||!S||!O||!(v=P.von(w,k))||!(s=S.von(w,k)))return null;
 r=O.roh(w.seed>>>0,w.A,k,lade('AT3ORTSNAMEN','ortsnamen.js'));return{v:v,stufe:s,kultur:r.kultur,b:v.besitzer&&v.besitzer.person}}
function lose(L){var G=REGELN.map(function(){return 0}),b=L.b;function zu(id,n){var r=NR[id];if(r&&erlaubt(r,L.stufe))G[r]+=n}
 (KAEMPFE[L.kultur-1]||'').split(' ').forEach(function(f,i){(PASST[f]||[]).forEach(function(id){zu(id,i?3:4)})});if(b)zu(LASTER[b.laster],4);if(L.v.besitzer)zu(RANG[L.v.besitzer.art],2);return G}
function von(w,k){var L=lage(w,k),z,G,s=0,i,h;if(!L)return 0;z=w.A.orte[k]&0xffffff;if(wurf(w.seed,z,1)%100>=ANTEIL[L.b?L.b.arena:3])return 0;
 G=lose(L);G.forEach(function(n){s+=n});if(!s)return 0;h=wurf(w.seed,z,2)%s;for(i=1;i<G.length;i++){h-=G[i];if(h<0)return i}return 0}
// Warum: zuerst der Besitzer, sonst die Leute im Ort
function grund(w,k,regel){var L=lage(w,k),id=REGELN[regel]&&REGELN[regel].id,F;if(!L||!id)return'';if(L.b&&LASTER[L.b.laster]===id)return'l'+L.b.laster;
 F=(KAEMPFE[L.kultur-1]||'').split(' ').filter(function(f){return(PASST[f]||[]).indexOf(id)>=0});return F.length?'k.'+F[0]:'r.'+(L.v.besitzer&&L.v.besitzer.art)}

// ── Die Regel an den Kämpfern ──
function gueltig(r){return !AUS&&!!REGELN[r]}
function anlegen(g,regel,stufe,kenn){var R=REGELN[regel],e,q;if(!R||!g)return g;e=g.enemyGear||(g.enemyGear={weapon:null,secondary:null,shield:null,armor:{}});q=GUETE[stufe]||0;
 R.leer.forEach(function(p){e[p]=p==='armor'?{}:null});
 (R.leih||[]).forEach(function(d,i){e[i?'secondary':'weapon']={id:'hr:'+kenn+':'+d,kind:'weapon',def:d,q:q,durability:100+q*10,maxDurability:100+q*10,up:{sharp:0,durable:0,balance:0,penetration:0}}});return g}
function tierWunsch(regel,stufe,seed){var R=REGELN[regel];if(!R||!R.tier)return null;var t={art:R.tier,n:1,stufe:Math.max(0,(stufe|0)-1)};return{seed:seed>>>0,teams:{blau:t,rot:t}}}
function tier(E,seite,regel,seed){var k=E[seite][0].kaempfer,N=REGELN[regel].tier==='dog'?HUNDE:LOEWEN,g=kopie(k.g);g.name=N[(mix(seed>>>0)+(seite==='rot'?1:0))%N.length];
 return{kaempfer:{id:'hr:'+seite,name:g.name,art:k.art,herkunft:k.herkunft,geburtsort:null,g:g},reihe:'front'}}
// Aussehen eines Fremden fest aus seiner Kennung wie ensureIdentity in data.js (1.0, leere Herkunft; tests/at3-ap8b.cjs vergleicht). Bei Löwen malt das Kampffenster die Leute schon vor dem ersten Rechenschritt und bliebe sonst stehen
var HAUT=[['#edc9a4','#b88b69'],['#d9ac82','#9c7353'],['#c19169','#875e43'],['#a97851','#735036'],['#8d5b3f','#593d2e'],['#d3a08a','#a17561']],HAAR=['#201c1b','#443025','#6d4930','#a86e39','#d3b76e','#943f27','#b1a592','#d5d0ba','#2e2a33','#5a3b2b','#c4804a','#8f8a86'];
function aussehen(g){if(!g||g.appearance)return g;var s=2166136261,id=String(g.id),i,h;for(i=0;i<id.length;i++)s=Math.imul(s^id.charCodeAt(i),16777619);function r(){s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}
 h=HAUT[Math.floor(r()*HAUT.length)];g.appearance={skin:h[0],shade:h[1],hair:HAAR[Math.floor(r()*HAAR.length)],style:Math.floor(r()*12),beard:Math.floor(r()*8),voice:.82+r()*.4};return g}
function trupps(T,regel,stufe,tiere,seed){if(!gueltig(regel))return T;var R={};['blau','rot'].forEach(function(s){R[s]=T[s].map(function(e){var K={},x;for(x in e.kaempfer)K[x]=e.kaempfer[x];K.g=aussehen(anlegen(kopie(K.g),regel,stufe,K.id));return{kaempfer:K,reihe:e.reihe}});
  if(REGELN[regel].tier){if(!tiere)throw new Error('no animals');R[s].push(tier(tiere,s,regel,seed))}});return R}
function zurueck(erg,kader,regel){var R=REGELN[regel],E={},x,O={};if(!R||!erg)return erg;kader.forEach(function(k){O[String(k.g.id)]=k.g.enemyGear});for(x in erg)E[x]=erg[x];
 E.einheiten=erg.einheiten.filter(function(u){return !(u.team===0&&String(u.key).indexOf('hr:')===0)}).map(function(u){if(u.team!==0||!u.g||!(String(u.key) in O))return u;var U={},a=O[String(u.key)],e,y;for(y in u)U[y]=u[y];U.g=kopie(u.g);
  if(!a){delete U.g.enemyGear;return U}e=U.g.enemyGear||(U.g.enemyGear={});R.leer.forEach(function(p){e[p]=kopie(a[p])});return U});return E}

// ── Texte und Regelbrett ──
var T=null,L=null;
function laden(json){return L||(L=json('sprache/hausregel-en.json').then(function(d){T=d.texte;return true},function(e){L=null;throw e}))}
function tx(k){return T&&T[k]!=null?T[k]:k}
function text(r){var R=REGELN[r];return R&&T?{name:tx('hr.'+R.id+'.name'),satz:tx('hr.'+R.id+'.satz')}:null}
function es(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function zeichen(basis,v,r,alt){return REGELN[r]?'<img src="'+es(basis)+'hausregel/'+REGELN[r].id+'.png?v='+es(v)+'" alt="'+es(alt||'')+'" draggable="false">':''}
function brett(basis,v,r){var x=text(r);return x?'<div class="hr-brett" role="note">'+zeichen(basis,v,r)+'<div><b>'+es(tx('hr.kopf'))+' '+es(x.name)+'</b><small>'+es(x.satz)+'</small></div></div>':''}
function stil(){var D=root.document;if(!D||D.getElementById('hrStil'))return;var s=D.createElement('style');s.id='hrStil';
 s.textContent='.hr-brett{display:flex;align-items:center;gap:10px;box-sizing:border-box;width:100%;padding:6px 12px;background:#6a0c06;border-top:4px solid #f2c14e;color:#fff3d2;text-align:left}.hr-brett img{width:40px;height:40px;flex:none;image-rendering:pixelated}.hr-brett>div{min-width:0}.hr-brett b{display:block;color:#fff3d2!important;font-weight:normal;font-size:23px;line-height:23px}.hr-brett small{display:block;color:#f0d9a8!important;font-size:18px;line-height:18px}'+
  '@media (max-height:340px),(max-height:600px) and (orientation:portrait){.hr-brett small{display:none}.hr-brett img{width:26px;height:26px}.hr-brett{padding:3px 12px}}';D.head.appendChild(s)}
// Schickt eine Anzeige diese Zahl mit der Frage „arena“ mit, nennt der Bildkern die Regel; sonst gilt keine. So gibt es nie eine Regel, die niemand sehen konnte
function zeigt(){return !AUS&&!!T?1:0}

var P={REGELN:REGELN,NR:NR,KAEMPFE:KAEMPFE,PASST:PASST,LASTER:LASTER,RANG:RANG,ANTEIL:ANTEIL,SCHWELLEN:SCHWELLEN,STEIL:STEIL,von:von,grund:grund,gueltig:gueltig,erlaubt:erlaubt,anlegen:anlegen,tierWunsch:tierWunsch,trupps:trupps,aussehen:aussehen,zurueck:zurueck,laden:laden,tx:tx,text:text,zeichen:zeichen,brett:brett,stil:stil,zeigt:zeigt,
 aus:function(v){if(v!=null)AUS=!!v;P.AUS=AUS;return AUS}};
P.AUS=AUS;
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3HAUSREGEL=P;
})(typeof self!=='undefined'?self:this);
