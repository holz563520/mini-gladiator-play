// WAS DIE DATEI TUT: Beute aus gewonnenen Überfällen (AT3 Schritt WS3, WAFFEN_FAHRPLAN.md): aus dem fertigen Kampfergebnis wird die Ausrüstung der Besiegten zu Stücken für die
// Waffenkammer (waffen.js). Immer schlecht gearbeitet (genau −10 %), abgenutzt auf 35–82 % wie in 1.0 (sim.js, Beute aus der Arena), ohne Geschichte und Schliff.
// Besiegt wie in 1.0 (outside-core.js endEncounter): tot, am Boden oder ergeben. Wer gewinnt, hat alle besiegt; nur nach abgelaufener Zeit zählen allein Tote und Liegende.
// Was im Kampf aus der Hand fiel, zählt mit (1.0 lootDrops): darum gilt die Ausrüstung aus der Aufstellung, der Zustand aus dem Ergebnis.
// Ablauf: Hauptkern rechnet aus() und schickt es als wk.beute mit angriffErgebnis (angriffzug.js); der Weltkern prüft mit ok(), der Trupp trägt die Stücke heim, dort gehen sie mit
// einraeumen() in die Kammer und der Schmied sieht sie an (schmied.js lerne). Kein Spielzufall: gleicher Kampf = gleiche Beute. Kosten: höchstens MAX Stücke je Überfall.
// Notausschalter ?ws3=0, ?ws=0 (keine neue Beute; was schon unterwegs ist, kommt noch an).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&](ws[03]?=0|park=1)\b/.test(root.location.search||''));
var MAX=24,QUALITAET=-.1,ZU=[.35,.82],MAT=['leather','medium','metal'];
// Alle Sorten wie waffen.js DEF, hier eigens, weil der Hauptkern waffen.js nicht lädt
var SORTEN={weapon:'dagger short gladius long axe doubleaxe club mace hammer spear trident halberd greatsword javelin throwaxe net bow crossbow'.split(' '),shield:'buckler smallshield roundshield scutum tower'.split(' '),
 armor:'helm chestplate leftarm rightarm leftleg rightleg leftshoulder rightshoulder'.split(' ')};
var FELDER=['id','kind','def','q','material','lb','rolls','durability','maxDurability','up','forgeQuality','src','von','ort','forgedDay'];
function WAF(){return root.AT3WAFFEN||(typeof module!=='undefined'&&module.exports?require('./waffen.js'):null)}
function SMI(){return root.AT3SCHMIED||(typeof module!=='undefined'&&module.exports?require('./schmied.js'):null)}
function hash(s){var h=0x811c9dc5;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);return(h^h>>>16)>>>0}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function zahl(v,a,b){return typeof v==='number'&&isFinite(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length<=n}
function stuecke(g){var e=g&&g.enemyGear;return e?[e.weapon,e.secondary,e.shield].concat(Object.keys(e.armor||{}).map(function(k){return e.armor[k]})).filter(Boolean):[]}

// Hauptkern: Ergebnis (kampfanschluss.js) → Stücke. o = {sieger, seed, q: Kampfkennung, ort, tag, gegner: Kämpfer der Aufstellung [{id, g}]}; ohne gegner zählt, was sie am Ende tragen
function aus(erg,o){var L=[],G={};if(AUS||o.sieger!==0)return L;(o.gegner||[]).forEach(function(k){G[k.id]=k.g});
 erg.einheiten.forEach(function(u){if(u.team!==1||!(u.tot||u.unten||!erg.zeitAus))return;var am={};stuecke(u.g).forEach(function(i){am[i.id]=i});
  stuecke(G[u.key]||u.g).forEach(function(i){if(L.length>=MAX)return;var m=i.maxDurability,z=Math.min(i.durability,am[i.id]?am[i.id].durability:m),r=hash((o.seed>>>0)+':'+o.q+':'+L.length)/4294967296;
   var s={id:'b'+hash(String(o.q)).toString(36)+'.'+L.length,kind:i.kind,def:i.def,q:i.q,durability:Math.max(1,Math.round(Math.min(z,m*(ZU[0]+(ZU[1]-ZU[0])*r)))),maxDurability:m,up:{sharp:0,durable:0,balance:0,penetration:0},
    forgeQuality:QUALITAET,src:'loot',von:String(u.name||'').slice(0,80),ort:String(o.ort||'').slice(0,80),forgedDay:o.tag|0};
   if(i.kind==='armor')s.material=i.material||'leather';if(i.lb!=null)s.lb=i.lb;if(i.rolls)s.rolls=JSON.parse(JSON.stringify(i.rolls));if(okS(s))L.push(s)})});return L}

// Weltkern: Form prüfen. Ein Stück hat nur bekannte Felder, genau −10 % und keine Vorteile
function okS(s){if(!s||typeof s!=='object'||Array.isArray(s)||!Object.keys(s).every(function(k){return FELDER.indexOf(k)>=0}))return false;
 return txt(s.id,60)&&!!s.id&&Object.prototype.hasOwnProperty.call(SORTEN,s.kind)&&SORTEN[s.kind].indexOf(s.def)>=0&&ganz(s.q,0,6)&&zahl(s.maxDurability,1,1000)&&zahl(s.durability,1,s.maxDurability)&&s.forgeQuality===QUALITAET&&s.src==='loot'&&txt(s.von,80)&&txt(s.ort,80)&&ganz(s.forgedDay,0,1e9)&&
  (s.kind==='armor'?MAT.indexOf(s.material)>=0:s.material==null)&&(s.lb==null||zahl(s.lb,1,400))&&!!s.up&&Object.keys(s.up).every(function(k){return s.up[k]===0})&&
  (s.rolls==null||typeof s.rolls==='object'&&Object.keys(s.rolls).every(function(k){return zahl(s.rolls[k],.5,1.5)}))}
function ok(wk){return !wk||wk.beute==null||Array.isArray(wk.beute)&&wk.beute.length<=MAX&&wk.beute.every(okS)}
// Daheim: jedes Stück in die Kammer, der Schmied sieht es an (wenn er da ist). Rückgabe für den Tagesbericht: {tick, ort, n, teile:[[Sorte, Zahl]], rez:[Rezeptkennung]}
function einraeumen(z,L,ort){var W=WAF(),S=z.smi?SMI():null,Z={},R={tick:z.tick,ort:ort,n:L.length,teile:[],rez:[]};
 L.forEach(function(s){if(S)R.rez=R.rez.concat(S.lerne(z,s));W.rein(z,s);if(!Z[s.def]){Z[s.def]=[s.def,0];R.teile.push(Z[s.def])}Z[s.def][1]++});return R}
// Spielstand: Kaputtes fällt einzeln weg
function ausStand(L){return Array.isArray(L)?L.slice(0,MAX).filter(okS):[]}
function okEintrag(e){return !!e&&ganz(e.tick,0,4e15)&&txt(e.ort,80)&&ganz(e.n,1,MAX)&&Array.isArray(e.teile)&&e.teile.length<=MAX&&e.teile.every(function(t){return Array.isArray(t)&&t.length===2&&txt(t[0],20)&&ganz(t[1],1,MAX)})&&Array.isArray(e.rez)&&e.rez.length<=MAX&&e.rez.every(function(r){return txt(r,60)})}

var B={MAX:MAX,aus:aus,ok:ok,einraeumen:einraeumen,ausStand:ausStand,okEintrag:okEintrag,get AUS(){return AUS},schalter:function(v){AUS=!!v}};
if(typeof module!=='undefined'&&module.exports)module.exports=B;else root.AT3BEUTE=B;
})(typeof self!=='undefined'?self:this);
