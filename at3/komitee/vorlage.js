// WAS DIE DATEI TUT: Vorlage zum Kopieren für eine Phase, die sich beim Komitee anhängt (AT3 Schritt KO10, KOMITEE_FAHRPLAN.md, „So meldet sich eine Phase an“). Vom Spiel nicht geladen: Sie steht nicht in komitee-liste.js.
// So benutzen: 1 kopieren nach komitee/<name>.js · 2 ID, Schlüssel (xx.) und Thema ersetzen · 3 den Block TEXTE ganz unten nach sprache/komitee-<name>-en.json verschieben · 4 eine Zeile in komitee-liste.js · 5 node tools/ko-pruef.cjs <ID> bilder
// Beispiel „The Suggestion Box“ zeigt alles, was eine Phase darf: eine Wahl mit zwei Wegen (einer davon „nichts tun“), Gold nur über AT3KOMITEE.buche, ein gebundener Mann, das Kleine am Tag, ein Zwischenstand zur Halbzeit, der Zettel.
// Ohne Wahl, nur Zwischenstände: siehe das kleinere Beispiel komitee/kasse.js.
// Regeln, die der Prüfer abweist: Gold außerhalb von buche · BOOKED (ehr:'b') für etwas, das buche nicht gebucht hat · Weg ohne Gewinn, Preis oder Verzicht · mehr als drei Tafeln · ein Weg allein · Text ohne Zeile in der Sprachdatei · themen über 1 ms.
(function(root){
'use strict';
var KO=root.AT3KOMITEE;if(!KO)return;
var ID='XX',TAG=12000,TAGE=8,HALB=4,KISTE=30,PAPIER=2,JE_MANN=3;      // Vorschläge (Regel 11). Der Preis auf dem Weg ist immer die ganze Summe: KISTE + PAPIER × TAGE
function heute(z){return Math.floor(z.tick/TAG)}
function lebt(z,i){var p=z.gla&&z.gla.per[i];return !!(p&&p.g&&!p.g.dead&&!(p.zustand&&p.zustand.tot))}
function freie(z){var L=[];if(z.gla)Object.keys(z.gla.per).map(Number).sort(function(a,b){return a-b}).forEach(function(i){if(lebt(z,i)&&!z.gla.per[i].tb&&!KO.gebunden(z,i))L.push(i)});return L}      // nie jemand mit Spielerbefehl oder aus einem anderen Ziel
function po(k,n,e,ehr){return{k:'xx.box.'+k,n:n,e:e,ehr:ehr}}      // Posten: e = gold | men | days | pct | wert, ehr = b BOOKED | w MEASURED | s OUR GUESS

// ── 1 themen: einmal je Spieltag, höchstens 1 ms. Eine Wahl jeden Tag nennen, solange sie gilt. Den Schlussvortrag legt das Komitee selbst auf ──
function themen(z){var L=[];
 KO.offen(z).forEach(function(Z){if(Z.phase===ID&&Z.thema==='box'&&Z.n===HALB)L.push({id:'box',art:'stand',rang:1,ziel:Z.id,titel:'xx.box.titel'})});
 if(freie(z).length>=1)L.push({id:'box',art:'wahl',rang:2,titel:'xx.box.titel'});
 return L}

// ── 2 vortrag: erst beim Öffnen. Tafel 1 ist die Kurzfassung, dann höchstens drei Tafeln, dann null, zwei oder drei Wege ──
function wahl(z){var n=freie(z).length,preis=KISTE+PAPIER*TAGE;
 return{titel:'xx.box.titel',kurz:['xx.box.kurz',{n:preis}],
  tafeln:[{d:{art:'balken',titel:'xx.box.t1',einheit:'gold',werte:[{k:'xx.box.purse',n:z.bau?z.bau.gold:0,ehr:'w'},{k:'xx.box.cost',n:preis,ehr:'w'},{k:'xx.box.guess',n:n*JE_MANN,ehr:'s'}]},satz:['xx.box.s1',{}],zeig:2,rufe:[['greasepalm','xx.box.r1']]}],
  wege:[{id:'box',name:'xx.box.w.box',tage:TAGE,gewinn:[po('g.box',n*JE_MANN,'gold','s')],preis:[po('p.gold',preis,'gold','w'),po('p.men',1,'men','w')],verzicht:[po('v.box',0,'wert','s')]},
   {id:'none',name:'xx.box.w.none',tage:TAGE,gewinn:[po('g.none',0,'gold','w')],preis:[po('p.none',0,'gold','w')],verzicht:[po('v.none',TAGE,'days','w')]}]}}
function bericht(z,Z,ende){var s=ende&&Z.stand?Z.stand:stand(z,Z),g=s.wirkung[0],T=[{d:{art:'vergleich',titel:'xx.box.b1',einheit:'gold',paare:s.wirkung.map(function(x){return{k:x.k,vor:x.vor,nach:x.nach,ehr:x.ehr}})},satz:['xx.box.bs1',{}],zeig:0}];
 if(Z.lauf&&Z.lauf.p.length>=3)T.push({d:{art:'verlauf',titel:'xx.box.b2',einheit:'gold',reihen:[{k:Z.lauf.k,p:Z.lauf.p,ehr:Z.lauf.ehr}]},satz:['xx.box.bs2',{}],zeig:0});
 return{titel:'xx.box.titel',kurz:[ende?'xx.box.ende':'xx.box.halb',{n:g.nach,r:Math.max(0,Z.tage-Z.n)}],tafeln:T,wege:[]}}
function vortrag(z,t){if(t.art==='wahl')return wahl(z);var Z=KO.ziel(z,t.ziel);if(!Z)throw new Error('Ziel fehlt: '+t.ziel);return bericht(z,Z,t.art==='ende')}

// ── 3 start: Der Weg ist angenommen. Preis buchen, Männer binden. {ok:1} · {ok:0, grund} (alles Gebuchte und Gebundene ist dann wieder weg) · {ok:1, ohne:1} = angenommen ohne Zettel ──
function start(z,weg,Z){if(weg==='none')return{ok:1,ohne:1};
 if(!KO.buche(z,Z.id,'kiste',-KISTE,'xx.box.q.wood'))return{ok:0,grund:'gold'};      // q je Ziel einmalig: doppelter Befehl, Speichern und Laden zählen nie zweimal
 var L=KO.binde(z,Z.id,freie(z).slice(0,1));if(!L.length)return{ok:0,grund:'nobody'};
 Z.d={m:L[0],fund:0};return{ok:1}}      // Z.d: das eigene kleine Gedächtnis, höchstens 2.000 Zeichen. Sonst nichts im Spielstand anfassen

// ── 4 tag: einmal je Spieltag, die Figur tut das Kleine selbst. Nie mehr Gold, als auf dem Weg stand. Rückgabe: nichts · 'fertig' · 'hinfaellig' ──
function tag(z,Z){var d=Z.d;if(!d||!lebt(z,d.m))return'hinfaellig';
 KO.buche(z,Z.id,'papier'+Z.n,-PAPIER,'xx.box.q.paper');
 var f=(Z.start+Z.n)%3+1;if(KO.buche(z,Z.id,'fund'+Z.n,f,'xx.box.q.found'))d.fund+=f}

// ── 5 stand: ändert nichts. BOOKED ist nur, was buche gebucht hat (hier die Summe der Zeilen). vorher friert das Komitee beim Annehmen ein ──
function stand(z,Z){var g=KO.gebucht(z,Z.id),d=Z.d,rest=Math.max(0,Z.tage-Z.n),k='xx.box.purse',gold=z.bau?z.bau.gold:0,p=d&&z.gla.per[d.m],F=[{art:'wert',id:'gold',k:k}];
 if(p)F.push({art:'person',id:String(d.m),k:String(p.g.name||'?').split(' ')[0].slice(0,14)});
 return{teil:Z.tage?Z.n/Z.tage:0,schritt:!Z.n?['xx.box.s.start',{}]:rest<=1?['xx.box.s.letzt',{}]:['xx.box.s.mitte',{n:rest}],spieler:null,faeden:F,      // höchstens 5 Fäden, 4 Wirkungen
  wirkung:[{k:'xx.box.net',vor:0,nach:g.ein-g.aus,e:'gold',ehr:'b',quelle:'xx.box.q.all'},{k:k,vor:typeof Z.vor[k]==='number'?Z.vor[k]:gold,nach:gold,e:'gold',ehr:'w',quelle:'xx.box.q.purse'}]}}

// ── 6 ende: 'fertig' | 'abgenommen' | 'hinfaellig'. Aufräumen, was die Phase selbst gesetzt hat. Gebundene Männer gibt das Komitee frei ──
function ende(z,Z,wie){}

KO.melde({id:ID,themen:themen,vortrag:vortrag,start:start,tag:tag,stand:stand,ende:ende});
})(typeof self!=='undefined'?self:globalThis);
/*TEXTE
{
 "_info": "Texte der Vorlage. Beim Kopieren nach sprache/komitee-<name>-en.json verschieben und diesen Block löschen. Spiel nur Englisch. {n} wird aus den Zahlen gefüllt.",
 "xx.box.titel": "The Suggestion Box",
 "xx.box.kurz": "The men have opinions. For {n} gold we give them a box to put them in. They will miss and drop coins.",
 "xx.box.t1": "What it costs, what falls in",
 "xx.box.s1": "The red bar is a guess. I guessed it with great confidence.",
 "xx.box.r1": "A box that eats paper and coughs up copper. I approve of half of it.",
 "xx.box.purse": "Gold in the purse",
 "xx.box.cost": "Box and paper",
 "xx.box.guess": "Coins dropped by mistake",
 "xx.box.net": "The box, all in all",
 "xx.box.w.box": "Nail up the box",
 "xx.box.w.none": "Let them shout",
 "xx.box.g.box": "About {n} gold in stray coins. And silence.",
 "xx.box.g.none": "Nothing. Loudly.",
 "xx.box.p.gold": "{n} gold for wood and paper, all of it up front or day by day.",
 "xx.box.p.men": "{n} man guards the box. From the box.",
 "xx.box.p.none": "No gold.",
 "xx.box.v.box": "The carpenter builds a box. He does not build a bunk.",
 "xx.box.v.none": "{n} days until I ask again.",
 "xx.box.halb": "Half time. The box stands at {n} gold, {r} days to go. Nobody has suggested anything.",
 "xx.box.ende": "The box is closed. It ends at {n} gold. One note inside. It says: bigger box.",
 "xx.box.b1": "Before and after",
 "xx.box.bs1": "Booked to the coin. The purse beside it is merely counted.",
 "xx.box.b2": "The box, day by day",
 "xx.box.bs2": "It goes down by paper and up by accident.",
 "xx.box.s.start": "The carpenter is measuring. Twice, he says.",
 "xx.box.s.mitte": "{n} days left. The guard reads the notes aloud.",
 "xx.box.s.letzt": "Last day. Somebody suggested a second box.",
 "xx.box.q.wood": "Wood for the box",
 "xx.box.q.paper": "Paper",
 "xx.box.q.found": "Coins found in the box",
 "xx.box.q.all": "Wood, paper and stray coins",
 "xx.box.q.purse": "Counted in the purse"
}
TEXTE*/
