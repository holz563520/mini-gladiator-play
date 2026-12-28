// WAS DIE DATEI TUT: Dinner Theatre der Tierturniere (Schritt TK7, TIERTURNIER_FAHRPLAN.md): ein Tier gegen fremde Gladiatoren, eine Leiter mit drei Gängen. Nur Rechnung, keine Oberfläche.
// Zwei Teile: 1. AT3TIERRING.art.mann, der Kampf selbst (tierring.js lädt diese Datei im Kampfkern und im Kampffenster von allein, sobald form 'mann' gefragt ist).
//             2. self.AT3TIERMANN, wer im Gang steht (im Weltkern oder Hauptkern allein ladbar, ohne Kampfdateien).
//
// Kampf (Auftrag wie im Fahrplan): {seed, sorte, form:'mann', a:{key, klasse, sorte, seed, stufe, hp}, b:[Kämpfer aus maenner()], tuch:[a], halt}
//  → {sieger:0 Tier|1 Männer|-1 keiner, zeit, ende:'aufgabe'|'tuch'|'tot'|'zeit', a:{hp, tot, lern:null}, b:{maenner:[{key, hp, tot}]}}
//  aufgabe = wer aufgibt oder liegen bleibt, scheidet aus, ohne Urteil der Menge (Regeln der Wildnis, fangtier.js) · tot = das Tier ist tot · zeit = nach 180 s hat das Tier nicht gewonnen (sieger -1)
//  Das Handtuch des Tiers gilt wie im Ring, schützt hier aber NICHT sicher: Eine Klinge kann von 40 auf 0 gehen (Fahrplan, Entscheidung 3). Männer haben keines.
//  Kein Mann verliert ein Körperteil oder das Gesicht: Die Schalter der Tierdateien dafür stehen nur während eines solchen Kampfs auf 0, sonst wie immer.
//
// Schnittstelle AT3TIERMANN:
//  klasse(sorte, kg) → 'snack'|'meal'|'feast'|'banquet' ('' = kämpft nicht gegen Männer, also auch der Hahn)
//  gaenge(sorte, kg, stufe) → [{maenner:[Stufe je Mann, auch Viertel], sieg, tot, mann, uhr, ab}] × 3 oder null = diese Paarung gibt es nicht. Prozent mit Handtuch 35, gesundem Tier und je 100 Kämpfen oder mehr (tools/tk-messen.cjs mann);
//   ab = kleinstes erlaubtes Handtuch (0, 15, 25, 35): Darunter stürben mehr als 25 % der Tiere, mehr als 30 % der Männer oder liefe die Uhr ab, die Wahl darf hier nicht angeboten werden
//  maenner(w, k, stufe, gaenge, i, seed, tot) → Kämpfer für Gang i (0–2) aus einer Schule der Arena, in keinem Gang derselbe Mann. w = {seed, A}, tot = {Schule s: [Nummern]} oder nichts. Vorher SCHULE.laden wie in arenaturnier.js
//  TK10b, damit der Weltkern keine Schulen laden muss: verweise(w, k, stufe, gaenge, i, seed, tot) → dieselben Männer als Verweise [{k, s, nr, stufe, gr, ws, ort}] (rund 70 Zeichen je Mann, keine Texte, kein Arsenal, kein Verzeichnis der Welt).
//   Im Auftrag stehen sie als b. Gebaut wird der Mann erst dort, wo gekämpft wird (bau unten ruft mann(v)): im Kampfkern und im Kampffenster, mit denselben Werten und derselben Kennung wie aus maenner().
//   mann(v) → Kämpfer {id, name, g, stufe, herkunft …} ohne Schule, Besitzer und Geburtsort (die brauchen die Welt; für die Oberfläche liefert sie weiter maenner() im Hauptkern).
// Zahlen: daten/tierring-gaenge.json, je Paarung gemessen, alle sind Vorschläge (Regel 11).
// Kosten: nichts, bis jemand fragt. Kein Math.random außerhalb des Kampfs. Notausschalter ?tk7=0, ?tk2=0 und ?tk=0.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';
var AUS=/[?&]tk[27]?=0(?![0-9])/.test(Q);
var EINHEIT={hund:'dog',katze:'cat',baer:'bear',rind:'bull'},KLASSEN={hund:['hund','wolf'],katze:['katze'],baer:['baer'],rind:['rind']};
var BLOCK=4096;      // Figuren je Schule, wie schulen.js
var NAMEN=['snack','meal','feast','banquet'],GRENZE={hund:[15,30,50],katze:[30,80,160],baer:[110,200,350],rind:[500,800,1100]};      // Gewichtsklassen aus dem Fahrplan
var SEK=180;      // so lange lassen auch baer-kampf.js, katze-kampf.js und stier-kampf.js kämpfen (TMAX); mit 120 s wie im Ring liefen schwere Tiere gegen drei Mann zu 30 bis 60 % in die Uhr
function hat(o,k){return Object.prototype.hasOwnProperty.call(o,k)}

// ---------- 1. Der Kampf ----------
// Abreißen, Kopfbiss und Gesicht: Vielfache in den Tierdateien (0 = aus). Gelesen wird in diesem Kampf 0, geschrieben wird dann nichts; außerhalb ist alles wie vorher
var AUSBAU={BAER:['tear','head','brei','skalp'],KATZE:['tear','skalp']};
function meiner(){var b=root.MG&&root.MG.s.battle;return !!(b&&b.ring&&b.ring.form==='mann')}
function zahm(o,k){var d=Object.getOwnPropertyDescriptor(o,k),v;if(!d||d.get&&d.get.tk7)return;v=o[k];var g=function(){return meiner()?0:v};g.tk7=1;
 Object.defineProperty(o,k,{configurable:true,enumerable:true,get:g,set:function(x){if(!meiner())v=x}})}
function schalter(){for(var n in AUSBAU){var K=root[n]&&root[n].K;if(K&&K.OPT)AUSBAU[n].forEach(function(k){zahm(K.OPT,k)})}if(root.DOG)zahm(root.DOG,'skalp')}
function ganz(p){Object.defineProperty(p,'missing',{configurable:true,enumerable:true,get:function(){return false},set:function(){}})}
function weg(m){return !!(m.g.dead||m.down||m.surrendered||m.fled)}
function tierWeg(a){return !!(a.submit||a.fled||a.fleeing||a.aufgabe||a.surrendered)}
function kopie(x){return JSON.parse(JSON.stringify(x))}

function bau(w){var F=root.AT3FANGTIER,M=root.MG,t=w.a,L=w.b;if(!F)throw new Error('tierring/mann: fangtier.js fehlt');
 if(!hat(KLASSEN,w.sorte)||KLASSEN[w.sorte].indexOf(F.NAME[t.klasse])<0)throw new Error('tierring/mann: '+t.klasse+' passt nicht zur Sorte');
 if(!Array.isArray(L)||!L.length||L.length>6)throw new Error('tierring/mann: 1 bis 6 Männer, nicht '+(L&&L.length));schalter();
 var D=F.erzeuge({klasse:t.klasse,sorte:t.sorte,seed:t.seed,stufe:t.stufe}).g,K={};D.id=String(D.id||'t')+'-a';
 var rot=L.map(function(m){if(!m.g&&m.nr!=null)m=mann(m);var id=String(m.id);if(!m.g||id==='a'||K[id])throw new Error('tierring/mann: Mann ohne Daten oder doppelt: '+id);K[id]=1;var g=kopie(m.g);g.enemy=true;if(!g.appearance&&M.ensureIdentity)M.ensureIdentity(g);return{kind:'human',key:id,row:'front',g:g}});
 var b=F.bau({blue:[{kind:EINHEIT[w.sorte],key:'a',row:'front',D:D}],red:rot,title:'Dinner Theatre'},w.seed>>>0),a=b.actors.find(function(x){return x.unitKey==='a'}),h=t.hp==null?100:Math.max(1,Math.min(100,+t.hp||0));
 if(h<100)for(var p in a.max)a.tissue[p]=a.max[p]*h/100;b.tk7=rot.map(function(r){return r.key});return b}
function start(b){var R=b.ring;R.maenner=b.tk7.map(function(id){return b.actors.find(function(x){return x.unitKey===id})});R.maenner.forEach(function(m){for(var p in m.g.body)ganz(m.g.body[p])})}
// Damit kein Kampf steht, ohne eine Kampfdatei zu ändern (gemessen: Rinder liefen sonst zu 30 bis 50 % in die Uhr, Bären zu 5 bis 20 %):
// 1. Wer LIEGT Sekunden kampfunfähig liegt, hat aufgegeben (dasselbe Merkmal wie liegt3 in sim.js): Das Tier lässt ihn los und geht zum nächsten. Sonst stieß ein Rind bis zum Ablauf der Uhr auf den Liegenden ein
//    (Groll in chooseTarget, stier-kampf.js), während der zweite Mann es von hinten bearbeitete. Es kostet auch weniger Männer. Verbluten kann er trotzdem.
// 2. Wer außerhalb des Laufbereichs der großen Tiere steht (110 bis 930, 190 bis 605), wird sacht hineingeschoben: Bis in die Ecke kamen sie nicht und liefen dort auf der Stelle.
// 3. Kopftritt des Rinds: tödlich bleibt er, der Kopf bleibt dran.
var LIEGT=1.5,FELD=[140,900,195,598],SCHUB=45/60;
function los(a,m){if(a.dog){if(a.victim===m.id)root.DOG.release(a);return}
 if(a.victim===m.id){['pinnedBy','grabbedBy','heldBy'].forEach(function(k){if(m[k]===a.id)delete m[k]});delete m.lieChain;delete m.beinLock;a.victim=null;a.interrupt=0;if(a.held)a.held=false}}
function schritt(b){var R=b.ring,a=R.a;if(b.stampPulp)b.stampPulp.length=0;R.maenner.forEach(function(m){if(m.headCrushed)m.headCrushed=false;if(m.g.dead)return;
 if(m.down){if(m.tk7liegt==null)m.tk7liegt=R.n;else if(!m.surrendered&&R.n-m.tk7liegt>=LIEGT*60){m.surrendered=true;los(a,m)}return}
 if(!a.dog&&a.victim!==m.id&&!m.horn&&!m.fly){if(m.x<FELD[0])m.x+=SCHUB;else if(m.x>FELD[1])m.x-=SCHUB;if(m.y<FELD[2])m.y+=SCHUB;else if(m.y>FELD[3])m.y-=SCHUB}})}
function gesund(a){return a.dog?root.DOG.health(a):a.bear?root.BAER.K.health(a):a.katze?root.KATZE.K.health(a):root.STIER.K.health(a)}
function ende(b){var R=b.ring,a=R.a;
 if(a.g.dead)return{ende:'tot',sieger:1};
 if(R.maenner.every(weg))return{ende:'aufgabe',sieger:0};      // liegt der letzte Mann, ist Schluss, auch wenn das Tier im selben Schritt genug hat
 if(tierWeg(a))return{ende:'aufgabe',sieger:1};
 if(gesund(a)<R.tuch[0])return{ende:'tuch',sieger:1};return null}
function ergebnis(b,e){e.b={maenner:b.ring.maenner.map(function(m){var t=m.g.dead?1:0;return{key:m.unitKey,hp:t?0:Math.max(1,Math.min(100,Math.round(root.MG.health(m.g)))),tot:t}})};return e}
var ART={kann:function(sorte){return hat(KLASSEN,sorte)},bau:bau,klassen:['hund','wolf','katze','baer','rind'],gesund:gesund,sek:SEK,start:start,schritt:schritt,ende:ende,ergebnis:ergebnis};
if(root.AT3TIERRING&&!AUS)root.AT3TIERRING.art.mann=ART;

// ---------- 2. Die Leiter ----------
var DAT=null;
function daten(){if(DAT)return DAT;if(NODE)return DAT=require('../daten/tierring-gaenge.json');var x=new XMLHttpRequest();x.open('GET','daten/tierring-gaenge.json'+Q,false);x.send();return DAT=JSON.parse(x.responseText)}
function mod(g,f){if(root[g])return root[g];if(NODE)return require('../'+f);if(typeof root.importScripts==='function')try{root.importScripts(f+Q)}catch(e){}return root[g]||null}      // in Weltkern und Kampfkern von selbst (importScripts gibt es nur dort), im Hauptkern lädt die Oberfläche
function klasse(sorte,kg){if(!hat(GRENZE,sorte)||!(kg>0))return'';var G=GRENZE[sorte],i=0;while(i<3&&kg>G[i])i++;return NAMEN[i]}
function gaenge(sorte,kg,stufe){var k=klasse(sorte,kg),D;if(AUS||!k)return null;D=daten().gaenge[sorte];D=D&&D[k]&&D[k][stufe];
 return D?D.map(function(g){return{maenner:g[0].slice(),sieg:g[1],tot:g[2],mann:g[3],uhr:g[4],ab:g[5]}}):null}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
// Viertel und halbe Stufen: Werte, Körper, Waffenführung und Züge anteilig zwischen zwei Arenastufen, Ausrüstung der unteren. Gegen einen Hund steht nur ein Mann, da ist eine ganze Stufe ein Sprung von 85 auf 20 % Siegchance
function aufStufe(A,K,s){var u=Math.floor(s),f=s-u,a=A.anwenden(K,u),b,g,h,x,y;if(s===u)return a;b=A.anwenden(K,u+1).g;g=a.g;h=function(p,q,n){p[n]=Math.round(p[n]+(q[n]-p[n])*f)};
 for(x in g.stats)h(g.stats,b.stats,x);for(x in g.moves)if(b.moves[x]!=null)h(g.moves,b.moves,x);for(x in g.mastery)if(b.mastery[x]!=null)h(g.mastery,b.mastery,x);for(x in g.body)for(y in{strength:1,agility:1,robust:1})h(g.body[x],b.body[x],y);
 a.stufe=s;return a}
// Wer steht: Schule s der Arena und die Kader-Nummern für Gang i. Eine Rechnung für maenner() und verweise()
function wahl(S,w,k,G,i,seed,tot){var n=S?S.zahl(w,k):0;if(!n||!G||!G[i])return null;
 var h=mix((seed>>>0)^0x7c7),s=h%n,fort=(tot&&tot[s]||[]).slice(),j,L,q;
 for(j=0;j<=i;j++){q=mix(h+j+1);L=S.kader(w,k,s,fort);L=L.slice(q%L.length).concat(L.slice(0,q%L.length)).slice(0,G[j].maenner.length);fort=fort.concat(L)}      // wer schon dran war, sitzt; die Schule rückt nach
 return{s:s,nr:L}}
function maenner(w,k,stufe,G,i,seed,tot){var S=mod('AT3SCHULE','schulen.js'),A=mod('AT3ARENASTUFE','arenastufe.js'),W=wahl(S,w,k,G,i,seed,tot);if(!W)return[];var V=S.schule(w,k,W.s);
 return W.nr.map(function(nr,x){return aufStufe(A,S.kaempfer(w,k,W.s,nr,V),G[i].maenner[x])})}

// ---------- 3. Verweise (TK10b): gewählt im Weltkern, gebaut beim Kampf ----------
// Der Weltkern braucht dafür nur schulen.js (wie viele Schulen, wer im Kader steht, Ortsname; ohne Texte) und orte.js (Größe). Gemessen: die ganzen Schulen im Weltkern wären sieben Dateien (120 KB) und drei Textdateien (98 KB),
// beim ersten Gang 8 ms für das Verzeichnis der Welt und 22 KB je Auftrag mit vier Mann; so sind es eine Datei (12 KB) und 0,3 KB je Auftrag.
function verweise(w,k,stufe,G,i,seed,tot){if(AUS||!w||!w.A)return[];mod('AT3FREMDARENA','fremdarena.js');var S=mod('AT3SCHULE','schulen.js'),O=mod('AT3ORTE','orte.js'),W=wahl(S,w,k,G,i,seed,tot);if(!W||!O)return[];
 var gr=O.groesse(w.seed>>>0,w.A,k),ort=String(S.ortName(w,k)||'').slice(0,60);return W.nr.map(function(nr,x){return{k:k,s:W.s,nr:nr,stufe:G[i].maenner[x],gr:gr,ws:w.seed>>>0,ort:ort}})}
// Beinamen der Kämpfer stehen in der Sprachdatei (fremdarena-ui.js laden). Hier einmal je Kern und sofort, denn der Kampf wartet nicht: liegt sie schon da, geschieht nichts
var TXT=0;function fest(d){return{then:function(f){return Promise.resolve(f(d))}}}
function texte(U){if(TXT||!U.laden)return;TXT=1;try{U.laden(function(f){if(NODE)return fest(require('../'+f));var x=new XMLHttpRequest();x.open('GET',f+Q,false);x.send();return fest(JSON.parse(x.responseText))})}catch(e){}}
function zahl(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
// Derselbe Kämpfer wie schulen.js kaempfer (fremdarena-ui.js kaempfer aus Welt-Seed, Ort und Nummer, wie dort ausSchule), dann auf die Stufe des Gangs. Die leichteren Werte der Orte G4 setzt die Stufe ohnehin neu
function mann(v){if(!v||!zahl(v.k,0,16777215)||!zahl(v.s,0,2)||!zahl(v.nr,0,BLOCK-1)||!zahl(v.gr,4,7)||!zahl(v.ws,0,4294967295)||!(v.stufe>=1&&v.stufe<=5))throw new Error('tierring/mann: Verweis unlesbar');
 mod('AT3HERRSCHER','herrscher.js');mod('AT3STADTFIGUR','stadtfigur.js');var U=mod('AT3FREMDARENAUI','fremdarena-ui.js'),A=mod('AT3ARENASTUFE','arenastufe.js');if(!U||!A||A.AUS)throw new Error('tierring/mann: Schulen fehlen');texte(U);
 var K=U.kaempfer(v.k,typeof v.ort==='string'?v.ort:'',v.gr,v.s*BLOCK+v.nr,v.ws);K.nr=v.nr;K.s=v.s;K.herkunft.k=v.k;return aufStufe(A,K,v.stufe)}
var P={AUS:AUS,NAMEN:NAMEN,GRENZE:GRENZE,klasse:klasse,gaenge:gaenge,maenner:maenner,verweise:verweise,mann:mann};
root.AT3TIERMANN=P;if(NODE)module.exports=P;
})(typeof self!=='undefined'?self:globalThis);
