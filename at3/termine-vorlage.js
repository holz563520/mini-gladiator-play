// WAS DIE DATEI TUT: Vorlage zum Kopieren für eine Turnierart im gemeinsamen Terminkalender (AT3 Schritt MA10, MANAGER_FAHRPLAN.md, „So meldet sich eine Turnierart an“). Vom Spiel nicht geladen: Sie steht nicht in termine-liste.js.
// So benutzen: 1 Teil A kopieren nach <name>-termine.js, ID, FELD und die Schlüssel (xx.) ersetzen · 2 Teil B löschen, KERN auf den eigenen Turnierkern zeigen lassen · 3 eine Zeile in termine-liste.js · 4 node tools/ma-pruef.cjs <ID>
// Beispiel „The Bean Counting Cup“: ein Wettbewerb für Männer ohne Tote auf den Plätzen von BS (9 und 21). Tiere (HR, TK) machen es genauso mit 'h:' und 't:' und zug:0, siehe hunderennen-termine.js.
// Regeln, die der Prüfer abweist: fremder Tag · los, bei dem der Weg nicht mehr reicht · Ort oder Stufe ändern sich, obwohl fest 1 ist · termin über 1 ms · falsche Kennung · wer liegt, fort oder tot ist, mit ok:1 · Chance in Prozent statt 0 bis 1 ·
//  eine Frage ändert den Spielstand · dasselbe q wirkt zweimal · stand sagt nie 'fertig' · Merker außerhalb von z (nach dem Laden weg).
// Der Kalender gibt nur die festen Felder des Termins weiter. Wer mehr braucht, holt seinen vollen Termin über termin.tag neu.
(function(root){
'use strict';
var ID='BS',FELD='xx',TAG=12000,VOR=4,WEIT=[2,4,8],PREIS=150,WX=614400,NODE=typeof module!=='undefined'&&!!module.exports;      // Vorschläge (Regel 11)
function lade(g,f){if(root[g])return root[g];if(NODE)return require('./'+f);try{root.importScripts(f+((root.location&&root.location.search)||''))}catch(e){}return root[g]||null}
function heute(z){return Math.floor(z.tick/TAG)}
function pid(w){return +String(w).slice(2)}

// ══ Teil A: der Anschluss ══
function welt(z){return z.wg&&z.wg.ans&&z.wg.ans.orte?{seed:z.wg.seed>>>0,A:z.wg.ans}:null}
function heimat(z){var F=lade('AT3FREMDARENA','fremdarena.js'),p=F._parkKn(z,z.gla);if(!p)return null;var d=Math.abs(z.gla.sx-p.x);if(d>WX/2)d=WX-d;return{k:p.k,m:F.meile(Math.max(d,Math.abs(z.gla.sy-p.y)))}}
function leute(z){return Object.keys(z.gla.per).filter(function(i){var p=z.gla.per[i];return p&&p.g&&!p.g.dead})}
function stufe(z){var A=lade('AT3ARENATURNIER','arenaturnier.js');return leute(z).reduce(function(s,i){return Math.max(s,A.schildStufe(z.gla.per[i].g))},1)}

// 1 termin: nur für eigene Startplätze gefragt, höchstens 1 ms (umkreis merkt sich die Orte selbst). Nie den Tag wählen, nur Ort und Stufe
function termin(z,tag){var w=z.gla&&welt(z),h=w&&heimat(z),K=lade('AT3TURNIERKAL','turnierkalender.js'),L=[],i,o,S=z[FELD],P=S&&S.plan&&S.plan.tag===tag?S.plan:null;if(!h)return null;
 for(i=0;i<WEIT.length&&!L.length;i++)L=K.umkreis(w,h,WEIT[i]);if(!L.length)return null;
 o=P&&L.filter(function(a){return a.k===P.k})[0]||L[tag%L.length];var s=P?P.stufe:stufe(z),A=lade('AT3ARENAPARK','arenapark.js').von(w,o.k);
 return{name:'xx.cup',tag:tag,tage:1,k:o.k,ort:'',arena:A&&A.name||'',stufe:s,weg:o.t,los:Math.max(0,Math.floor(((tag+1)*TAG-1-o.t)/TAG)-1),ansage:Math.max(0,tag-VOR-Math.ceil(o.t/TAG)),fest:P?1:0,
  min:1,max:2,preis:PREIS*s,zug:1,einlass:null}}
// 2 wesen: alle, die es gibt, mit Grund, wenn einer nicht kann. frei prüft Bett, Reise, Ziele, Pläne und Spielerbefehl
function wesen(z,t){var T=lade('AT3TERMINE','termine.js'),von=Math.max(heute(z),t.los),bis=t.tag+t.tage-1+Math.ceil(t.weg/TAG);
 return leute(z).map(function(i){var f=T.frei(z,'m:'+i,von,bis);return f.ok?{id:'m:'+i,ok:1}:{id:'m:'+i,ok:0,grund:f.grund,bis:f.bis}})}
// 3 chance: für das ganze Turnier, 0 bis 1, mit plus Übungstagen. Weiß man es nicht: {unbekannt:1}, nie eine heimlich genaue Zahl
function chance(z,t,ids,plus){var R=lade('AT3KAMPFRAT','kampfrat.js'),b=null;ids.forEach(function(w){var p=z.gla.per[pid(w)],c=p&&p.g&&!p.g.dead?R.chance([p.g],t.stufe,plus):null;if(c&&!c.unbekannt&&(!b||c.sieg>b.sieg))b=c});
 return b?{sieg:b.sieg,tod:0,wort:b.wort,skulls:b.skulls}:{unbekannt:1}}
// 4 ueben: Bereiche des Trainingskellers (höchstens zwei) und wie viele Tage bis zum Losschicken bleiben, sonst null. Tiere üben nicht über Quintus, das macht ihr Stall selbst
function ueben(z,t,id){var n=t.los-heute(z);return n>0?{bereiche:['range'],tage:Math.min(30,n),satz:'xx.ueben.range'}:null}
// 5 meldeAn und 6 stand: reicht an den Turnierkern weiter. Der Kalender hat Frist, Einlass, Zahl, frei und Züge schon geprüft
function meldeAn(z,o){return KERN.meldeAn(z,o)}
function stand(z,q){return KERN.stand(z,q)}
// 7 freiwillig: höchstens eine Karte am Tag, sonst null. HR und TK liefern immer null
function tagesrat(z){var T=lade('AT3TERMINE','termine.js'),d=heute(z),P=z[FELD]&&z[FELD].plan,t=P&&P.tag>d&&T.termin(z,ID+':'+P.tag),b=null;if(!t||d!==t.los)return null;
 wesen(z,t).forEach(function(e){var c=e.ok&&chance(z,t,[e.id],0);if(c&&!c.unbekannt&&c.skulls<5&&(!b||c.sieg>b.c.sieg))b={id:e.id,c:c}});if(!b||b.c.sieg<.4)return null;
 return{id:ID+':rat:'+d,ph:ID,sinn:b.c.sieg>=.8?'safe':'try',wir:[b.id],sie:{name:'xx.rivals',ort:t.ort,bild:{art:'field',n:7}},arena:{k:t.k,name:t.arena},sieg:b.c.sieg,tod:0,skulls:b.c.skulls,preis:t.preis,mal:1,
  heim:t.tag+t.tage-1+Math.ceil(t.weg/TAG),satz:['xx.rat',{}],tat:{art:'maPlan',wahl:{termin:t.id,ids:[b.id],ersatz:[]}}}}

// ══ Teil B: Ersatz für den eigenen Turnierkern, nur damit die Vorlage läuft. Beim Kopieren löschen ══
// Merkt alles in z (hier z.xx), nie im Modul. Zug der Männer: im Spiel legt ihn fremdarena.js an (wie tr und bs), hier genügt der Eintrag. schritt ruft im Spiel kern.js auf.
function feld(z){return z[FELD]||(z[FELD]={v:1,plan:null,t:{}})}
var KERN={
 schritt:function(z){var S=feld(z),d=heute(z),T=lade('AT3TERMINE','termine.js'),L,q,x;
  if(S.d!==d){S.d=d;if(!S.plan||S.plan.tag<d){S.plan=null;L=T.liste(z,d,30).filter(function(t){return t.ph===ID&&d>=t.ansage})[0];if(L)S.plan={tag:L.tag,k:L.k,stufe:L.stufe}}}
  for(q in S.t){x=S.t[q];if(d>x.tag&&!x.erg){x.erg={q:q,sieg:x.gut?1:0,platz:x.gut?1:3,kaempfe:3,siege:x.gut?3:1,gold:x.gut?x.preis:0,ruhm:x.gut?9:3,tot:[],schwer:[]};if(z.bau)z.bau.gold+=x.erg.gold}
   if(d>=x.heim)z.gla.fa.zug=z.gla.fa.zug.filter(function(e){return e.q!==q})}},
 meldeAn:function(z,o){var S=feld(z),t=o.termin,c;if(S.t[o.q])return{ok:1};if(!t.fest)return{ok:0,grund:'early'};c=chance(z,t,o.ids,0);
  S.t[o.q]={ids:o.ids.slice(),tag:t.tag,heim:t.tag+Math.max(1,Math.ceil(t.weg/TAG)),preis:t.preis,gut:!c.unbekannt&&c.sieg>=.5?1:0};z.gla.fa.zug.push({q:o.q,ids:o.ids.map(pid),k:t.k,xx:1});return{ok:1}},
 stand:function(z,q){var x=z[FELD]&&z[FELD].t[q],d=heute(z);return x?{zu:d<x.tag?'hin':d===x.tag?'da':d<x.heim?'heim':'fertig',heim:x.heim,erg:x.erg||null}:null}};

// Anmelden: genau ein melde beim Laden, der Kalender lädt diese Datei selbst
var P={id:ID,termin:termin,wesen:wesen,chance:chance,ueben:ueben,meldeAn:meldeAn,stand:stand,tagesrat:tagesrat,schritt:KERN.schritt};
if(NODE)module.exports=P;else root.AT3VORLAGETERMINE=P;
var T=lade('AT3TERMINE','termine.js');if(T)P.gemeldet=T.melde(P);
})(typeof self!=='undefined'?self:globalThis);
