// WAS DIE DATEI TUT: Beute aus gewonnenen Überfällen (AT3 Schritt WS3, WAFFEN_FAHRPLAN.md): aus dem fertigen Kampfergebnis wird die Ausrüstung der Besiegten zu Stücken für die
// Waffenkammer (waffen.js). Immer schlecht gearbeitet (genau −10 %), abgenutzt auf 35–82 % wie in 1.0 (sim.js, Beute aus der Arena), ohne Geschichte und Schliff.
// Besiegt wie in 1.0 (outside-core.js endEncounter): tot, am Boden oder ergeben. Wer gewinnt, hat alle besiegt; nur nach abgelaufener Zeit zählen allein Tote und Liegende.
// Was im Kampf aus der Hand fiel, zählt mit (1.0 lootDrops): darum gilt die Ausrüstung aus der Aufstellung, der Zustand aus dem Ergebnis.
// Ablauf: Hauptkern rechnet aus() und schickt es als wk.beute mit angriffErgebnis (angriffzug.js); der Weltkern prüft mit ok(), der Trupp trägt die Stücke heim, dort gehen sie mit
// einraeumen() in die Kammer und der Schmied sieht sie an (schmied.js lerne). Kein Spielzufall: gleicher Kampf = gleiche Beute. Kosten: höchstens MAX Stücke je Überfall.
// WS8 Boss-Waffe: Die Hauptwaffe eines Berüchtigten (beruechtigte.js) behält 0 bis +10 %, Namen und Vorgeschichte (story.vor, zählt nie für Boni), src 'boss'; der Rest von ihm ist normale Beute.
// Jeder fällt nur einmal je Welt: einraeumen() führt das Verzeichnis im neuesten Eintrag weiter (Feld boss, reist mit A.beute im Spielstand); kam er doch ein zweites Mal, ist die Waffe gewöhnliche
// Beute. Das Spiel erfährt es über die Gladiatorenmeldung: Diese Datei hängt die Liste an AT3ANGRIFFZUG.kurz an (glad.ang.boss, auch was noch auf dem Heimweg ist).
// GU4: Gürtel kommen nach allem anderen dran und haben eigene Plätze (MAXGU, höchstens 12 Gegner). So bleibt die übrige Beute Stück für Stück, wie sie ohne Gürtel wäre.
// NG5: Trug der Besiegte ein Arsenal-Modell (angriff.js, schulen.js: nur das Bild), bekommt das Stück hier dessen Werte. Wer nicht gewürfelt wurde (Straße: alles außer dem Gürtel), wird hier gewürfelt; es ist überall
// derselbe Wurf aus Stück und Träger, darum bekommt niemand eine zweite Chance. Boss-Waffen nie. GU9: Gürtel auch, aber nur Zwischenstufen (0+ bis 3+ 3 %, 4+ und 5+ 1 %). Notausschalter ?ng5=0, ?ng=0, nur Gürtel ?gu9=0.
// NG6: Kommt die Waffe eines Berüchtigten zum ersten Mal heim, geht auch seine Truhe auf (truhen.js): einmalige Legendäre, im Eintrag als tr = {von, L:[Name]}. Notausschalter ?ng6=0, ?ng=0.
// Notausschalter ?gu=0 (keine Gürtel), ?ws8=0 (Boss-Waffen werden gewöhnliche Beute), ?ws3=0, ?ws=0 (keine neue Beute; was schon unterwegs ist, kommt noch an).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&](ws[03]?=0|park=1)\b/.test(root.location.search||''));
var AUS8=!!(root.location&&/[?&]ws8=0\b/.test(root.location.search||''));
var AUSGU=!!(root.location&&/[?&]gu=0(?![0-9])/.test(root.location.search||''));      // GU1: keine neuen Gürtel
var AUS5=!!(root.location&&/[?&]ng5?=0(?![0-9])/.test(root.location.search||''));      // NG5: keine neuen Arsenal-Stücke
var MAX=24,MAXGU=12,QUALITAET=-.1,ZU=[.35,.82],MAT=['leather','medium','metal'];
// Alle Sorten wie waffen.js DEF, hier eigens, weil der Hauptkern waffen.js nicht lädt
var SORTEN={weapon:'dagger short gladius long axe doubleaxe club mace hammer spear trident halberd greatsword javelin throwaxe net bow crossbow'.split(' '),shield:'buckler smallshield roundshield scutum tower'.split(' '),
 armor:'helm chestplate leftarm rightarm leftleg rightleg leftshoulder rightshoulder belt'.split(' ')};
var FELDER=['id','kind','def','q','material','lb','rolls','durability','maxDurability','up','forgeQuality','src','von','ort','forgedDay','modell'];      // modell: NG1, arsenal.js
var FELDER8=FELDER.concat(['boss','story']),GESCH=['acquired','owners','owner','fights','wins','kills','stage','name','events','vor'];
function WAF(){return root.AT3WAFFEN||(typeof module!=='undefined'&&module.exports?require('./waffen.js'):null)}
function SMI(){return root.AT3SCHMIED||(typeof module!=='undefined'&&module.exports?require('./schmied.js'):null)}
function ARS(){if(!root.AT3ARSENAL&&typeof module!=='undefined'&&module.exports)return require('./arsenal.js');if(!root.AT3ARSENAL&&typeof root.importScripts==='function'){try{root.importScripts('arsenal.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3ARSENAL||null}      // NG5
function TRU(){if(!root.AT3TRUHEN&&typeof module!=='undefined'&&module.exports)return require('./truhen.js');if(!root.AT3TRUHEN&&typeof root.importScripts==='function'){try{root.importScripts('truhen.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3TRUHEN||null}      // NG6, erst mit dem ersten besiegten Berüchtigten
function hash(s){var h=0x811c9dc5;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);return(h^h>>>16)>>>0}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function zahl(v,a,b){return typeof v==='number'&&isFinite(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length<=n}
function stuecke(g){var e=g&&g.enemyGear;return e?[e.weapon,e.secondary,e.shield].concat(Object.keys(e.armor||{}).map(function(k){return e.armor[k]})).filter(Boolean):[]}

// Hauptkern: Ergebnis (kampfanschluss.js) → Stücke. o = {sieger, seed, q: Kampfkennung, ort, tag, gegner: Kämpfer der Aufstellung [{id, g}]}; ohne gegner zählt, was sie am Ende tragen
function aus(erg,o){var L=[],G={};if(AUS||o.sieger!==0)return L;(o.gegner||[]).forEach(function(k){G[k.id]=k.g});
 function chef(u){var e=(G[u.key]||u.g||{}).enemyGear;return e&&e.weapon&&e.weapon.src==='boss'?0:1}      // WS8: seine Waffe zuerst, damit die Grenze MAX sie nie trifft
 var GU=[];
 erg.einheiten.slice().sort(function(a,b){return chef(a)-chef(b)}).forEach(function(u){if(u.team!==1||!(u.tot||u.unten||!erg.zeitAus))return;var am={};stuecke(u.g).forEach(function(i){am[i.id]=i});
  stuecke(G[u.key]||u.g).forEach(function(i){if(i.def==='belt'){if(!AUSGU&&GU.length<MAXGU)GU.push([u,i,am])}else if(L.length<MAX)nimm(u,i,am)})});
 GU.forEach(function(e){nimm(e[0],e[1],e[2])});return L;      // GU4: Gürtel zuletzt
 function nimm(u,i,am){var m=i.maxDurability,z=Math.min(i.durability,am[i.id]?am[i.id].durability:m),r=hash((o.seed>>>0)+':'+o.q+':'+L.length)/4294967296;
   var s={id:'b'+hash(String(o.q)).toString(36)+'.'+L.length,kind:i.kind,def:i.def,q:i.q,durability:Math.max(1,Math.round(Math.min(z,m*(ZU[0]+(ZU[1]-ZU[0])*r)))),maxDurability:m,up:{sharp:0,durable:0,balance:0,penetration:0},
    forgeQuality:QUALITAET,src:'loot',von:String(u.name||'').slice(0,80),ort:String(o.ort||'').slice(0,80),forgedDay:o.tag|0};
   if(i.kind==='armor')s.material=i.material||'leather';if(i.lb!=null)s.lb=i.lb;if(i.rolls){s.rolls=JSON.parse(JSON.stringify(i.rolls));if(okM(i))s.modell=i.modell}if(!s.modell)arsenal(s,i,G[u.key]||u.g);if(i.src==='boss'&&!AUS8){s.src='boss';s.boss=i.boss;s.forgeQuality=i.forgeQuality;s.story=JSON.parse(JSON.stringify(i.story));s.story.acquired=o.tag|0}if(okS(s))L.push(s)}}

// NG5: ohne rolls ist das Modell nur ein Bild, die Werte kommen jetzt dazu. Kein Spielzufall
function arsenal(s,i,g){var A=AUS5||i.src==='boss'||i.hausrat?null:ARS();if(!A)return;
 var nr=okM(i)?i.modell:A.wuerfle({id:i.id+'|'+(g&&g.name),kind:i.kind,def:i.def,q:i.q,material:i.material},0,g&&g.notorious?'boss':'beute');if(nr)A.setze(s,nr)}
// WS8: Vorgeschichte eines Bosses: nur Name und Tote vor unserer Zeit, sonst leer. Mehr als eine Boss-Waffe je Überfall gibt es nicht
function okBoss(s){var h=s.story;return s.kind==='weapon'&&zahl(s.forgeQuality,0,.1)&&txt(s.boss,20)&&/^[a-z]+$/.test(s.boss)&&!!h&&typeof h==='object'&&Object.keys(h).every(function(k){return GESCH.indexOf(k)>=0})&&txt(h.name,40)&&!!h.name&&ganz(h.vor,1,999)&&ganz(h.acquired,0,1e9)&&
  Array.isArray(h.owners)&&!h.owners.length&&Array.isArray(h.events)&&!h.events.length&&h.owner===null&&['fights','wins','kills','stage'].every(function(k){return h[k]===0})}
function okM(s){return typeof s.modell==='string'&&/^n[wsrb]\d{3}$/.test(s.modell)&&s.modell[1]===(s.def==='belt'?'b':{weapon:'w',shield:'s',armor:'r'}[s.kind])}
// Weltkern: Form prüfen. Ein Stück hat nur bekannte Felder, genau −10 % und keine Vorteile
function okS(s){if(!s||typeof s!=='object'||Array.isArray(s)||!Object.keys(s).every(function(k){return (s.src==='boss'?FELDER8:FELDER).indexOf(k)>=0}))return false;
 return txt(s.id,60)&&!!s.id&&Object.prototype.hasOwnProperty.call(SORTEN,s.kind)&&SORTEN[s.kind].indexOf(s.def)>=0&&ganz(s.q,0,6)&&zahl(s.maxDurability,1,1000)&&zahl(s.durability,1,s.maxDurability)&&(s.src==='boss'?okBoss(s):s.forgeQuality===QUALITAET&&s.src==='loot')&&txt(s.von,80)&&txt(s.ort,80)&&ganz(s.forgedDay,0,1e9)&&
  (s.kind==='armor'?MAT.indexOf(s.material)>=0:s.material==null)&&(s.lb==null||zahl(s.lb,1,400))&&(s.modell==null||okM(s))&&!!s.up&&Object.keys(s.up).every(function(k){return s.up[k]===0})&&
  (s.rolls==null||typeof s.rolls==='object'&&Object.keys(s.rolls).every(function(k){return s.def==='belt'&&(k==='hold'||k==='glance')?zahl(s.rolls[k],-10,10):zahl(s.rolls[k],.5,1.5)}))}
function ok(wk){return !wk||wk.beute==null||Array.isArray(wk.beute)&&wk.beute.length<=MAX+MAXGU&&wk.beute.every(okS)&&wk.beute.filter(function(s){return s.src==='boss'}).length<=1}
// WS8: wer schon fiel (Einträge für den Tagesbericht, höchstens drei, jeder mit der ganzen Liste); unterwegs = auch, wessen Waffe noch heimgetragen wird
function waffen(z,unterwegs){var A=z.gla&&z.gla.ang||{zug:[]},L=[];function dazu(b){if(L.indexOf(b)<0)L.push(b)}(A.beute||[]).forEach(function(e){(e.boss||[]).forEach(dazu)});
 if(unterwegs)A.zug.forEach(function(t){(t.beute||[]).forEach(function(s){if(s.src==='boss')dazu(s.boss)})});var r=unterwegs&&z.gla.rz&&z.gla.rz.b;if(r)r.stue.forEach(function(s){if(s.src==='boss')dazu(s.boss)});return L}      /* RZ1 */
// BG2: dazu die Insassen des Kerkers und wer gefesselt unterwegs ist, auch wenn seine Waffe nicht mitkam. waffen() allein entscheidet, ob ein Stück die erste Boss-Waffe ist
function verzeichnis(z,unterwegs){var L=waffen(z,unterwegs),a=z.gla;function dazu(b){if(b&&L.indexOf(b.id)<0)L.push(b.id)}if(z.bg)z.bg.L.forEach(dazu);
 if(unterwegs&&a){(a.ang?a.ang.zug:[]).concat(a.rz&&a.rz.b||[]).forEach(function(t){if(t.ids.length)dazu(t.boss)})}return L}
// BG2 (Hauptkern): Feld boss {id, wer, waffe, wunden} für den Weltkern, nur nach einem Sieg. gegner = Kämpfer der Aufstellung [{id, g}]. wer nur, wenn es feststeht: der vermerkte Täter (kampftoeter.js), sonst der
// Einzige, von dem er in diesem Kampf Wunden hat; waffe = Waffenart des Täters. Wunden aus dem Ergebnis (arena-core.js, deutsch) als Kennungen; was ihm schon vorher fehlte, ist keine Wunde.
var TEILE={'Kopf':'head','Hals':'neck','Brust':'chest','Bauch':'belly','Linke Schulter':'ls','Rechte Schulter':'rs','Linker Oberarm':'lua','Rechter Oberarm':'rua','Linker Unterarm':'lfa','Rechter Unterarm':'rfa','Linke Hand':'lh','Rechte Hand':'rh',
 'Linker Oberschenkel':'lt','Rechter Oberschenkel':'rt','Linker Unterschenkel':'lsh','Rechter Unterschenkel':'rsh','Linker Fuß':'lf','Rechter Fuß':'rf'};
function wundart(s){return/stich|stoch|bauchwunde|bauchverletzung|innere/i.test(s)?'stab':/schnitt|schürf|sehnen|abgetrennt|durchtrenn|ausgeweidet/i.test(s)?'cut':/bruch|zertrümmert|crushed|broken/i.test(s)?'break':/prell|quetsch|bluterguss|erschütterung|gelenk/i.test(s)?'bruise':'wound'}
function bossAus(erg,gegner){if(!erg||erg.sieger!==0)return null;var G={},E={},KA=root.AT3Kampf,r=null;(gegner||[]).forEach(function(k){G[k.id]=k.g});erg.einheiten.forEach(function(u){E[u.key]=u});
 erg.einheiten.forEach(function(u){var g=G[u.key]||u.g||{},id=g.notorious;if(r||u.team!==1||!id||!(u.tot||u.unten||!erg.zeitAus))return;var wer='',waffe='',v=u.tot?u:Object.assign({},u,{tot:true,toeterKey:u.bezwinger||'',toeterWaffe:u.bezwingerWaffe||''}),t=v.toeterKey?E[v.toeterKey]:null;
  function eigen(n){return erg.einheiten.some(function(x){return x.team===0&&x.name===n})}
  if(t){if(t.team===0){wer=t.name;waffe=KA&&KA.tod?KA.tod(erg,v).waffe:''}}
  else if(u.toeter&&eigen(u.toeter))wer=u.toeter;
  else{var T={},b=u.g&&u.g.body||{},k;for(k in b)(b[k].wounds||[]).forEach(function(w){if(w.fight==='at3:'+erg.auftrag&&w.attacker)T[w.attacker]=1});k=Object.keys(T);if(k.length===1&&eigen(k[0]))wer=k[0]}
  r={id:String(id),wer:String(wer||'').slice(0,80),waffe:String(waffe||''),wunden:(u.verletzungen||[]).map(function(s){var i=String(s).indexOf(': '),p=TEILE[String(s).slice(0,i)],a=String(s).slice(i+2);
   return p&&!(g.body&&g.body[p]&&g.body[p].missing)?[p,wundart(a)]:null}).filter(Boolean).slice(0,4)}});return r}
(function(){var A=root.AT3ANGRIFFZUG||(typeof module!=='undefined'&&module.exports?require('./angriffzug.js'):null),alt=A&&A.kurz;if(!alt||alt.ws8)return;
 A.kurz=function(z){var R=alt(z),V=verzeichnis(z,true);if(V.length){if(!R)R={zug:[],letzt:null};R.boss=V}return R};A.kurz.ws8=1})();
// Daheim: jedes Stück in die Kammer, der Schmied sieht es an (wenn er da ist). Rückgabe für den Tagesbericht: {tick, ort, n, teile:[[Sorte, Zahl]], rez:[Rezeptkennung]}, dazu bw = [Waffenname, Sorte, Besitzer], wenn die Waffe eines Berüchtigten dabei ist
function einraeumen(z,L,ort){var W=WAF(),S=z.smi?SMI():null,Z={},R={tick:z.tick,ort:ort,n:L.length,teile:[],rez:[]},V=waffen(z),T=null;
 L.forEach(function(s){if(s.src==='boss'){if(V.indexOf(s.boss)>=0){s.src='loot';s.forgeQuality=QUALITAET;delete s.boss;delete s.story}else{V.push(s.boss);T=[s.boss,s.von];R.bw=[s.story.name,s.def,s.von]}}
  if(S)R.rez=R.rez.concat(S.lerne(z,s));W.rein(z,s);if(!Z[s.def]){Z[s.def]=[s.def,0];R.teile.push(Z[s.def])}Z[s.def][1]++});if(V.length)R.boss=V;if(T){T=truhe(z,T[0],T[1],ort);if(T)R.tr=T}return R}
// NG6: seine Truhe in die Kammer. Rückgabe {von, L:[Name]} oder null. Er selbst zählt hier noch als frei, sonst wären seine Stücke schon bei einem anderen
function truhe(z,id,von,ort){var X=TRU();return X?X.oeffne(z,id,{von:von,ort:ort,besiegt:verzeichnis(z,false).filter(function(b){return b!==id})}):null}
function okTr(t){return t==null||typeof t==='object'&&txt(t.von,80)&&Array.isArray(t.L)&&t.L.length>0&&t.L.length<=84&&t.L.every(function(n){return txt(n,60)})}
// Spielstand: Kaputtes fällt einzeln weg. Bessere Wachen: Grom lernt aus einem Überfall jetzt auch einmal aus jedem Stück, darum gilt für teile und rez dieselbe Grenze wie für die Beute (vorher 24: Der Eintrag und mit ihm das Verzeichnis der Besiegten fiel weg)
function ausStand(L){return Array.isArray(L)?L.slice(0,MAX+MAXGU).filter(okS):[]}
function okBw(b){return b==null||Array.isArray(b)&&b.length===3&&txt(b[0],40)&&!!b[0]&&txt(b[1],20)&&txt(b[2],80)}
function okEintrag(e){return !!e&&okBw(e.bw)&&ganz(e.tick,0,4e15)&&txt(e.ort,80)&&ganz(e.n,1,MAX+MAXGU)&&Array.isArray(e.teile)&&e.teile.length<=MAX+MAXGU&&e.teile.every(function(t){return Array.isArray(t)&&t.length===2&&txt(t[0],20)&&ganz(t[1],1,MAX+MAXGU)})&&Array.isArray(e.rez)&&e.rez.length<=MAX+MAXGU&&e.rez.every(function(r){return txt(r,60)})&&(e.boss==null||Array.isArray(e.boss)&&e.boss.length<=200&&e.boss.every(function(b){return txt(b,20)}))&&okTr(e.tr)}

var B={MAX:MAX,MAXGU:MAXGU,aus:aus,ok:ok,einraeumen:einraeumen,ausStand:ausStand,okEintrag:okEintrag,verzeichnis:verzeichnis,truhe:truhe,bossAus:bossAus,get AUS(){return AUS},schalter:function(v){AUS=!!v},schalter8:function(v){AUS8=!!v}};
if(typeof module!=='undefined'&&module.exports)module.exports=B;else root.AT3BEUTE=B;
})(typeof self!=='undefined'?self:this);
