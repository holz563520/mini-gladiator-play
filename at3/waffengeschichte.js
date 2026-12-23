// WAS DIE DATEI TUT: Geschichte der Waffen (AT3 Schritt WS1, WAFFEN_FAHRPLAN.md): Träger, Opfer, fünf Stufen mit Boni, englischer Name, Chronik, Rang für „beste Waffe“.
// Reine Rechnung ohne Math.random, Uhr und Bildschirm, auf jedem Kern gleich. Ein Stück ist ein unveränderter 1.0-Gegenstand (Felder: Abschnitt „Schnittstelle“ im Fahrplan).
// Ändern das Stück selbst und setzen die Boni gleich mit (rufen darf sie nur, wem das Stück gehört, im Spiel der Weltkern):
//  traeger(s,{id,name}|null,tag) → s; null = zurück in die Waffenkammer · gefallen(s,{tag,durch,ort}) → s, der jetzige Träger ist tot, der nächste erbt
//  kampf(s,{tag,sieg,opfer:[{name,art,ort}],seed,belegt}) → {von,zu,name}: Stufe vorher und nachher, name nur, wenn gerade vergeben. Je Kampf genau einmal rufen, nie für Übungskämpfe.
//  beginne(s,tag) → s mit leerer Geschichte, damit die Chronik seine Herkunft nennt (NG7: Turnierpreis, src 'prize', von = Sieger)
//  anwenden(s) → s mit Boni; beliebig oft, die Grundwerte stehen in s.grund. Wer up oder rolls eines Stücks mit s.grund ändert, ändert auch s.grund.
// Lesen nur: stufe(kills) → 0–5 · boni(s) → {up,rolls} · name(s,seed,belegt) · rang(s) → 0 = keine Geschichte · laden(json) und chronik(s) → englische Zeilen, älteste zuerst.
// Boni nur über Felder, die 1.0 in itemStats (data.js, world.js) selbst rechnet: Schaden über up.sharp (0,5 % je Punkt; nicht rolls.damage, das ist bei Bögen die lesbare Fertigung),
// Vorteil der Waffenart über rolls. Auf Stufe 5 kommt der Schaden aus story.stage = 2 (1.0-Legende II: +10 % und ihr Aussehen), sonst ist story.stage immer 0.
// Die AT3-Stufe folgt allein aus story.kills. story.vor (Kills vor unserer Zeit) zählt für Chronik und Rang, nie für Boni. story.alt = Zahl der Träger, die nicht mehr in der Liste stehen.
// Schilde, Rüstung und Netze sammeln Träger und Kämpfe, keine Kills. Vorbild: weaponHistory, legendaryName und addWeaponKill in world.js, Gewichte von rang() aus moderator.js (wScore).
// MV6 (MARKT_FAHRPLAN.md): Träger seit MV6 zählen f = Kämpfe und k = Kills mit dem Stück (souvenirs.js, Echtheitszettel); ältere Träger haben die Felder nicht (unbekannt).
// Kosten: je Aufruf fest, höchstens MAX_T Träger und MAX_E Ereignisse je Stück (Regel 14). Zahlen sind Vorschläge (Regel 11). Texte: sprache/waffengeschichte-en.json.
// Notausschalter ?ws=0 oder ?ws1=0: nichts wird gezählt, anwenden() stellt die Grundwerte her.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]ws1?=0(&|$)/.test(root.location.search||''));
var MAX_T=12, MAX_E=24, SCHARF=.005;
// ab = Kills (seit 20.12.2026 nach Thomas 5, 10, 20, 40, 100; vorher 3, 10, 25, 50, 100), scharf = Punkte up.sharp (4 = +2 % Schaden), s10 = Stufe der 1.0-Legende, vorteil = Spalte in ARTEN
var STUFEN=[{name:'',ab:0,scharf:0,s10:0,vorteil:-1},{name:'Blooded',ab:5,scharf:4,s10:0,vorteil:-1},{name:'Named',ab:10,scharf:8,s10:0,vorteil:-1},
 {name:'Feared',ab:20,scharf:8,s10:0,vorteil:0},{name:'Dreaded',ab:40,scharf:12,s10:0,vorteil:1},{name:'Legendary',ab:100,scharf:0,s10:2,vorteil:2}];
// Vorteil je Waffenart ab Stufe 3: ein 1.0-Feld in rolls und sein Faktor auf Stufe 3, 4, 5
var ARTEN={
 klinge:{feld:'speed',f:[1.01,1.02,1.03],namen:['Verdict','Grudge','Promise','Last Word','Regret','Smile','Apology','Whisper']},
 axt:{feld:'crit',f:[1.03,1.06,1.10],namen:['Divorce','Opinion','Firewood','Goodbye','Splitter','Short Cut','Argument','Haircut']},
 speer:{feld:'range',f:[1.01,1.02,1.03],namen:['Point','Long Reach','Needle','Distance','Sting','Introduction','Toothpick','Reminder']},
 stumpf:{feld:'pen',f:[1.04,1.07,1.10],namen:['Lullaby','Headache','Bedtime','Thunder','Persuasion','Knock','Dentist','Silence']},
 bogen:{feld:'range',f:[1.02,1.03,1.05],namen:['Late Letter','Rain','Whistle','Harp','Wink','Farewell','Rumour','Long Goodbye']},
 armbrust:{feld:'range',f:[1.02,1.03,1.05],namen:['Invoice','Receipt','Short Speech','Hail','Final Notice','Thunderclap','Answer','Deadline']}};
var ENDEN=['of the Third Day','of Quiet Widows','of the Unpaid Bill','of Empty Sandals','of the Last Row','of Cold Breakfast','of the Loud Crowd','of Mild Regret','of Closed Eyes','of the Wet Sand','of Spare Coffins','of the Early Grave',
 'of Good Manners','of the Slow Learner','of Broken Teeth','of the Cheap Seats','of Nine Orphans','of the Hungry Crow','of Bad Timing','of the Red Evening','of Borrowed Time','of the Patient Priest','of Final Offers','of the Narrow Door'];
var ART={dagger:'klinge',short:'klinge',gladius:'klinge',long:'klinge',greatsword:'klinge',axe:'axt',doubleaxe:'axt',throwaxe:'axt',spear:'speer',trident:'speer',halberd:'speer',javelin:'speer',
 club:'stumpf',mace:'stumpf',hammer:'stumpf',bow:'bogen',crossbow:'armbrust'};
var TIER={hund:'dog',dog:'dog',loewe:'lion',lion:'lion',baer:'bear',bear:'bear',stier:'bull',bull:'bull',katze:'cat',cat:'cat',hahn:'rooster',rooster:'rooster'};
// Was bei voller Ereignisliste zuerst geht: Alltag (0), Trägerwechsel (1), Tod und Erbe (2); erstes Blut und Stufen (3) bleiben
var WERT={kill:0,beast:0,many:0,start:1,pass:1,fallen:2,heir:2};

function hash(t){for(var h=2166136261,i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);return(h^h>>>16)>>>0}
function art(s){return s&&s.kind==='weapon'?ARTEN[ART[s.def]]||null:null}
function rund(x){return Math.round(x*1e6)/1e6}
function kopie(o){return o?Object.assign({},o):null}

// ── Stufen und Boni ──
function stufe(kills){for(var i=5;i>0;i--)if(kills>=STUFEN[i].ab)return i;return 0}
function stufeVon(s){return !AUS&&art(s)&&s.story?stufe(s.story.kills):0}
function boni(s){var T=STUFEN[stufeVon(s)],A=art(s),b={up:{},rolls:{}};if(T.scharf)b.up.sharp=T.scharf;if(T.vorteil>=0)b.rolls[A.feld]=A.f[T.vorteil];return b}
function anwenden(s){if(!s||!art(s))return s;var n=stufeVon(s),g=s.grund,b,f;
 if(s.story)s.story.stage=STUFEN[n].s10;
 if(!g){if(!n)return s;g=s.grund={up:kopie(s.up)||{},rolls:kopie(s.rolls)}}
 s.up=kopie(g.up);if(g.rolls)s.rolls=kopie(g.rolls);else delete s.rolls;
 b=boni(s);
 if(b.up.sharp){var sch=s.up.sharp||0;s.up.sharp=rund(sch+b.up.sharp*(1+SCHARF*sch))}      // vorhandene Schärfe mitgerechnet, damit genau +2/4/6 % herauskommen
 for(f in b.rolls){var r=s.rolls||(s.rolls={}),v=r[f]==null?1:r[f];r[f]=rund(f==='speed'&&s.forgeRange?2-(2-v)/b.rolls[f]:v*b.rolls[f])}      // forgeRange: 1.0 rechnet das Tempo dort als 2 − Wert
 return s}

// ── Geschichte ──
function geschichte(s,tag){return s.story||(s.story={acquired:s.forgedDay!=null?s.forgedDay:tag|0,owners:[],owner:null,fights:0,wins:0,kills:0,stage:0,name:null,events:[]})}
function beginne(s,tag){if(!AUS&&s)geschichte(s,tag);return s}
function wert(e){var w=WERT[e.key];return w==null?3:w}
function merke(h,tag,key,w){var E=h.events,i,k;E.unshift({day:tag|0,key:key,w:w});
 while(E.length>MAX_E){for(k=E.length-1,i=k-1;i>=0;i--)if(wert(E[i])<wert(E[k]))k=i;E.splice(k,1)}}
function finde(h,id){for(var i=0;i<h.owners.length;i++)if(h.owners[i].id===id)return h.owners[i];return null}
function traeger(s,p,tag){if(AUS||!s)return s;var h=geschichte(s,tag);
 if(!p){if(h.owner!=null)h.lastOwner=h.owner;h.owner=null;return s}
 if(h.owner===p.id)return s;
 var vor=finde(h,h.owner!=null?h.owner:h.lastOwner),o=finde(h,p.id);
 if(o){h.owners.splice(h.owners.indexOf(o),1);h.owners.push(o)}
 else{h.owners.push({id:p.id,name:p.name,day:tag|0,f:0,k:0});while(h.owners.length>MAX_T){h.owners.shift();h.alt=(h.alt|0)+1}}
 h.owner=p.id;
 if(!vor)merke(h,tag,'start',{t:p.name});else if(vor.id!==p.id)merke(h,tag,vor.dead?'heir':'pass',{von:vor.name,t:p.name});
 return s}
function gefallen(s,o){var h=!AUS&&s&&s.story,t=h&&h.owner!=null?finde(h,h.owner):null;if(!t)return s;o=o||{};
 t.dead=o.tag|0||true;h.lastOwner=t.id;h.owner=null;var w={t:t.name};if(o.durch)w.durch=o.durch;if(o.ort)w.ort=o.ort;merke(h,o.tag,'fallen',w);return s}
function tier(a){return a==null||a==='mensch'||a==='human'?null:TIER[a]||'beast'}
function opferWort(h,L,t){var v=L[0],a=tier(v.art),w={};if(t)w.t=t;if(v.ort)w.ort=v.ort;
 if(L.length>1){w.n=L.length;return{key:'many',w:w}}
 if(v.name)w.o=v.name;if(a)w.a=a;return{key:a?'beast':'kill',w:w}}
function kampf(s,o){if(AUS||!s)return null;o=o||{};var h=geschichte(s,o.tag),von=stufeVon(s),zu,i,e,neu=null,t=finde(h,h.owner);
 h.fights++;if(o.sieg)h.wins++;
 var L=art(s)&&Array.isArray(o.opfer)?o.opfer.filter(function(v){return v&&typeof v==='object'}):[];
 if(t&&t.f!=null){t.f++;t.k=(t.k|0)+L.length}      // MV6: Kämpfe und Kills je Träger, nur für Träger seit MV6 (sonst unbekannt)
 if(L.length){t=t&&t.name;
  if(!h.kills){e=opferWort(h,[L[0]],t);merke(h,o.tag,'first',e.w)}
  var R=h.kills?L:L.slice(1);if(R.length){e=opferWort(h,R,t);merke(h,o.tag,e.key,e.w)}
  h.kills+=L.length}
 zu=stufeVon(s);
 for(i=von+1;i<=zu;i++){if(i===2&&!h.name)neu=h.name=name(s,o.seed,o.belegt);merke(h,o.tag,'stage.'+i,{n:h.kills})}
 anwenden(s);return{von:von,zu:zu,name:neu}}

// ── Name: fest aus Seed und Kennung; belegt = Set oder Objekt mit schon vergebenen Namen ──
// Schrittweite 11 ist teilerfremd zu 8 × 24, so kommt jede Verbindung genau einmal dran
function name(s,seed,belegt){var A=art(s);if(!A)return null;var N=A.namen,z=N.length*ENDEN.length,i=hash((seed>>>0)+':'+s.id+':'+s.def)%z,j,r,n,
  weg=function(x){return !!belegt&&(typeof belegt.has==='function'?belegt.has(x):!!belegt[x])};
 for(r=1;;r++)for(j=0;j<z;j++){var k=(i+j*11)%z;n=N[k%N.length]+' '+ENDEN[k/N.length|0]+(r>1?' '+roemisch(r):'');if(!weg(n))return n}}
function roemisch(n){var t='',Z=[[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];Z.forEach(function(z){while(n>=z[0]){t+=z[1];n-=z[0]}});return t}

// ── Rang: Gewichte wie wScore in moderator.js, dazu Kills vor unserer Zeit einfach ──
function rang(s){var h=!AUS&&s&&s.story;if(!h||!art(s))return 0;var t=h.owners.length+(h.alt|0),v=h.vor|0;if(!h.kills&&!v&&t<2)return 0;
 return h.kills*3+v+t*4+h.fights*.5+stufeVon(s)*8+(s.q|0)*2}

// ── Chronik ──
var TX=null,ZAHL={};
function setzeTexte(T){TX=T;ZAHL={};for(var k in T){var m=/^(z\..+)\.\d+$/.exec(k);if(m)ZAHL[m[1]]=(ZAHL[m[1]]|0)+1}}
function laden(json){return TX?Promise.resolve(true):json('sprache/waffengeschichte-en.json').then(function(r){setzeTexte(r.texte);return true})}
function satz(s,key,tag,w){var n=ZAHL[key],t=TX[key+'.'+(hash(s.id+':'+tag+':'+key+':'+(w.t||w.von||'')+(w.o||''))%n+1)];
 var F={w:s.story.name||'the '+(TX['def.'+s.def]||TX['def.x']),t:w.t||TX.jemand,von:w.von,durch:w.durch,n:w.n,wer:w.wer,
  wo:w.ort?' in '+w.ort:'',o:w.a?(w.o?w.o+' the ':'a ')+TX['art.'+w.a]:w.o||TX.fremder};
 return t.replace(/\{(\w+)\}/g,function(_,k){return F[k]}).replace(/(^|[.!?] )([a-z])/g,function(_,a,b){return a+b.toUpperCase()})}
function herkunft(s){var q=s.src,w={ort:s.ort};
 if(q==='forge')return[s.maker?'z.forge':'z.forge.ohne',{wer:s.maker}];
 if(q==='loot'||q==='boss'){w.von=s.von;return['z.'+q+(s.von?'':'.ohne'),w]}
 if(q==='prize'&&s.von){w.von=s.von;return['z.prize',w]}      // NG7
 return[q==='bowyer'?'z.bowyer':'z.old',w]}
function chronik(s){var h=!AUS&&s&&s.story;if(!h||!TX)return [];
 var T=function(d){return TX.tag.replace('{n}',d|0)+' '},H=herkunft(s),Z=[T(h.acquired)+satz(s,H[0],h.acquired,H[1])];
 if(h.vor>0)Z.push(satz(s,h.vor>1?'z.before':'z.before.eins',h.acquired,{n:h.vor}));
 for(var i=h.events.length-1;i>=0;i--){var e=h.events[i],w=e.w||{},k='z.'+e.key+(e.key==='fallen'&&!w.durch?'.ohne':'');Z.push(T(e.day)+satz(s,ZAHL[k]?k:'z.sonst',e.day,w))}
 return Z}

var P={AUS:AUS,STUFEN:STUFEN,ARTEN:ARTEN,MAX_T:MAX_T,MAX_E:MAX_E,stufe:stufe,boni:boni,anwenden:anwenden,beginne:beginne,traeger:traeger,gefallen:gefallen,kampf:kampf,name:name,rang:rang,laden:laden,setzeTexte:setzeTexte,chronik:chronik};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3GESCHICHTE=P;
})(typeof self!=='undefined'?self:this);
