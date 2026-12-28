// WAS DIE DATEI TUT: Der Kampfrat von Quintus (AT3 Schritt MA3, MANAGER_FAHRPLAN.md): wer heute gegen wen antreten sollte und ob Warten sich lohnt. Nur Rechnung. self.AT3KAMPFRAT.
//  rat(z) → {tag, karten:[Paarung], hurt:[{id:'m:<pid>', naechte}], leer:null|'key'}   höchstens drei Karten, jede mit anderem Sinn: safe, challenge, try, home (Format Paarung im Fahrplan, Schnittstelle Teil 1)
//   safe = beste Rechnung ab 80 % Siegchance mit genau einem Mann und höchstens TOD_SAFE Todesgefahr. Immer erlaubt ist die heutige Vorauswahl von „Kampf wählen“ selbst (stärkster freier Mann, sicherste
//    der drei Arenen, kampfwahl.js drei): gefährlicher als das, was das Spiel ohnehin vorschlägt, ist safe sonst nie. Gruppen stehen nie auf safe: gemessen starben dort bis zu zwölfmal so viele, wie
//    kampfchance.js rechnet (MANAGER_MESSUNG.md) · try = beste Rechnung von 40 bis 79 %, auch zu zweit und zu dritt, mit anderen Leuten · challenge = offene Herausforderung (herausforderung.js), wenn sie 40 % erreicht ·
//   home = der Mann, dem Üben am meisten bringt. leer = warum heute kein Kampf dasteht (leer.aus, .niemand, .fort, .unbekannt, .zuege, .arena, .drinnen), sonst null.
//   tat = {art:'fremdKampf', wahl:{k, s, gk, stufe, ids, spieltag|null, hf?}}: nur die Auswahl. Den fertigen Befehl baut MA5 mit kampfwahl.js befehl() aus der Arenakarte des Bildkerns (Tor und Namen
//   kennt der Weltkern nicht). tat ist null bei home.
//  wann(z, termin, ids) → {heute:chance, danach:chance, tage, rat:'now'|'wait'|'skip'}   termin = Termin aus AT3TERMINE oder {stufe[, los]}; ids = 'm:<pid>' oder pid, 1 bis 3.
//   Mit los (letzter Losschicktag) sind tage die Übungstage bis dahin (höchstens 20). Ohne los sucht er den ersten Tag, an dem 80 % erreicht sind (sonst 20).
//   now = heute schon ab 80 % oder Üben bringt unter 5 Punkte · wait = Üben bringt mindestens 5 Punkte und danach sind es mindestens 40 % · skip = auch danach unter 40 %.
//  nach(g, tage) → Gladiatordaten, wie sie nach so vielen Übungstagen voraussichtlich aussehen (Vorhersage „After this plan“). g bleibt unverändert, Ausrüstung, Wunden und Erschöpfung auch.
//  chance(gs, stufe, plus) → wie kampfchance.js schaetze, plus = Übungstage vorher · wert(g) → Rechengröße „Wert des Manns“ in Gold (nie anzeigen) · rechnung(chance, preis, mal, werte) → Gold
// Rechnung je Karte (Fahrplan, „Der Tageszettel“): Siegchance × Preisgeld − Todesgefahr × Wert des Manns, für jeden Mann einzeln. Vorgeschlagen wird nur, was über null liegt.
//  Wert = Kaufpreis + HORIZONT × das Beste, was er heute allein im Mittel je Kampf holt (Siegchance × Preisgeld der günstigsten Stufe). So steigt er mit den Übungstagen, ohne dass sie gezählt werden müssen.
// Vorhersage: gemessen mit echtem Training (tools/ma-messen.cjs ueben, 60 Marktleute, 80 Tage tägliche Übungskämpfe wie training.js). Jeder Wert schließt je Übungstag einen festen Anteil der Lücke bis zu
//  seiner Obergrenze (g.caps, nach dem Assessment bekannt). LERN = dieser Anteil je Tag für Grundwerte, Körper, Kampfzüge und Waffenführung. Messwerte und Fehler stehen bei MA3 im Fahrplan.
//  Die Zahlen gelten für Übungskämpfe im Keller. Bereichsbefehle (glaTraining) und Schießübungen sind nicht eingemessen.
// Keine eigene Kampfregel: Chancen kampfchance.js (AW1), Vorauswahl kampfwahl.js (AW2), Umkreis turnierkalender.js, Stufen und Preise arenastufe.js, Kampftage arenapark.js, Hausregeln hausregel.js, frei oder nicht fremdarena.js (dazu, sobald geladen, AT3KOMITEE.gebunden und AT3TERMINE.frei),
//  Bettruhe krankenhaus.js, Fragezeichen assessment.js. Gegner ist die Hausschule der Arena; die Chance gilt für einen durchschnittlichen Mann der Stufe (Punkt 9 im Befund).
// Arenen mit Hausregel schlägt er nicht vor: dort ist die Todesgefahr nicht eingemessen, seine Rechnung ginge nicht auf. Bestechung (kampfkauf.js) schlägt er nie vor.
// Kerne: Weltkern oder Node, kein Zufall, kein Spielstand, nichts je Bild. Kosten: je Aufruf alle freien Leute × fünf Stufen, die Arenen der Umgebung einmal je Heimatort gemerkt; nichts wächst mit der Welt.
// Zahlen sind Vorschläge (Regel 11): HORIZONT, TOD_SAFE, WEIT, WARTEN, GESUND, MIN_GEWINN, UEB_MAX, HEIM_TAGE. LERN ist gemessen. Notausschalter ?ma=0, ?ma3=0 (rat meldet leer.aus, wann und chance rechnen ohne Vorhersage).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]ma3?=0(&|$)/.test(root.location.search||''));
var TAG=12000, WX=614400, MAXT=3, MAXZ=3, WEIT=2, WARTEN=1, GESUND=70, KAUF=100, HORIZONT=10, SICHER=.8, VERSUCH=.4, MIN_GEWINN=.05, UEB_MAX=20, HEIM_MIN=.1, HEIM_TAGE=10, TOD_SAFE=.02;
// ── gemessen 27.12.2026 (tools/ma-messen.cjs kurve): Anteil der Lücke bis zur Obergrenze, den ein Übungstag schließt ──
var LERN={stats:0.0197,body:0.11,moves:0.008,weapons:0.0643};

var MOD={};
function lade(g,f){if(root[g])return root[g];if(typeof module!=='undefined'&&module.exports){try{return MOD[g]||(MOD[g]=require('./'+f))}catch(e){return null}}
 if(typeof root.importScripts==='function'){try{root.importScripts(f+((root.location&&root.location.search)||''))}catch(e){return null}}return root[g]||null}
function CH(){return lade('AT3CHANCE','kampfchance.js')}
function KAL(){return lade('AT3TURNIERKAL','turnierkalender.js')}
function AS(){return lade('AT3ARENASTUFE','arenastufe.js')}
function AP(){return lade('AT3ARENAPARK','arenapark.js')}
function FA(){return lade('AT3FREMDARENA','fremdarena.js')}
function HR(){return lade('AT3HAUSREGEL','hausregel.js')}
function SU(){return lade('AT3SCHULE','schulen.js')}
function GLA(){return lade('AT3GLAD','gladiatoren.js')}
function KW(){return lade('AT3KAMPFWAHL','kampfwahl.js')}
function KH(){return root.AT3KH||(typeof module!=='undefined'&&module.exports?lade('AT3KH','krankenhaus.js'):null)}
function ASSESS(){return root.AT3ASSESS||(typeof module!=='undefined'&&module.exports?lade('AT3ASSESS','assessment.js'):null)}
function heute(z){return Math.floor((z.tick||0)/TAG)}
function pidVon(id){var m=/^m:(\d+)$/.exec(String(id));return m?+m[1]:typeof id==='number'&&id===(id|0)?id:+id===(+id|0)&&String(id)!==''?+id:null}

// ══ Vorhersage: so sieht er nach tage Übungstagen aus ══
function hin(v,cap,f){v=+v||0;cap=+cap;return cap===cap&&cap>v?v+(cap-v)*f:v}
function nach(g,tage){tage=Math.max(0,Math.min(UEB_MAX,Math.floor(+tage||0)));var C=g&&g.caps;if(AUS||!tage||!C)return g;
 var f={},k,p,n=Object.assign({},g);for(k in LERN)f[k]=1-Math.pow(1-LERN[k],tage);
 n.stats={};for(k in g.stats)n.stats[k]=k==='morale'||!C.stats?g.stats[k]:hin(g.stats[k],C.stats[k],f.stats);
 n.moves={};for(k in g.moves)n.moves[k]=C.moves?hin(g.moves[k],C.moves[k],f.moves):g.moves[k];
 n.mastery=Object.assign({},g.mastery);if(C.weapons){var e=g.enemyGear||{};[e.weapon,e.secondary].forEach(function(i){if(i&&i.def&&g.mastery[i.def]!=null)n.mastery[i.def]=hin(g.mastery[i.def],C.weapons[i.def],f.weapons)})}      // geübt wird nur die Waffe, die er trägt
 n.body={};for(p in g.body){var b=g.body[p],c=C.body&&C.body[p];n.body[p]=c&&!b.missing?Object.assign({},b,{strength:hin(b.strength,c.strength,f.body),agility:hin(b.agility,c.agility,f.body),robust:hin(b.robust,c.robust,f.body)}):b}
 return n}
function daten(x){return x&&x.g&&typeof x.g==='object'&&!x.stats?x.g:x}
function chance(gs,stufe,plus){var C=CH();if(!C||!Array.isArray(gs))return{unbekannt:1};return C.schaetze(plus>0?gs.map(function(x){var g=daten(x);return x===g?nach(g,plus):Object.assign({},x,{g:nach(g,plus)})}):gs,stufe)}

// ══ Rechnung ══
function preisVon(stufe,n){var E=AS();return E?E.preis(stufe,n):0}
// je[s] = Chance allein auf Stufe s (1 bis 5), wie sie rat ohnehin rechnet
function wertAus(je){var b=0,s;for(s=1;s<=5;s++)if(je[s]&&!je[s].unbekannt)b=Math.max(b,je[s].sieg*preisVon(s,1));return KAUF+HORIZONT*b}
function wert(g){var je=[],s;for(s=1;s<=5;s++)je[s]=chance([g],s,0);return wertAus(je)}
function rechnung(c,preis,mal,werte){var r=c.sieg*preis*(mal||1),i;for(i=0;i<werte.length;i++)r-=(c.tod||0)*werte[i];return r}

// ══ Welt: Heimat und Arenen der Umgebung ══
function welt(z){return z.wg&&z.wg.ans&&z.wg.ans.kopf&&z.wg.ans.orte?{seed:z.wg.seed>>>0,A:z.wg.ans}:null}
// wie arenaturnier.js heimat (dort nicht nach außen gegeben)
function heimat(z){var F=FA(),a=z.gla,p=F&&F._parkKn?F._parkKn(z,a):null;if(!p)return null;var G=GLA(),h=G&&G.ludTor&&G.ludTor(z)||[a.sx,a.sy],d=Math.abs(h[0]-p.x);if(d>WX/2)d=WX-d;return{k:p.k,m:F.meile(Math.max(d,Math.abs(h[1]-p.y)))}}
// Arenen in WEIT Tagesreisen ohne Hausregel, nächste zuerst; je Heimatort einmal gemerkt (ändert sich nie)
var UM=null;
function umgebung(w,h){var q=w.seed+'|'+h.k+'|'+h.m;if(UM&&UM.q===q&&UM.A===w.A)return UM.L;var K=KAL(),H=HR(),L=[];if(!K||!K.umkreis)return L;
 K.umkreis(w,h,WEIT).forEach(function(a){if(a.stufe>=1&&a.stufe<=5&&!(H&&H.von&&H.von(w,a.k)))L.push({k:a.k,t:a.t,stufe:a.stufe})});L.sort(function(a,b){return a.t-b.t||a.k-b.k});UM={q:q,A:w.A,L:L};return L}
// je Stufe höchstens zwei: die nächste Arena und die nächste, in der bei der Ankunft Spiele sind (doppeltes Preisgeld, höchstens WARTEN Tage warten). Ankunft und Heimkehr wie kampfwahl.js
function arenen(z,w,h){var L=umgebung(w,h),P=AP(),E=[],hat={},i,a,tage,an,sp,dop,key,t0=(z.tick||0)/TAG;
 for(i=0;i<L.length;i++){a=L[i];tage=a.t/TAG;an=Math.max(heute(z),Math.floor(t0+tage+.1));sp=P&&P.naechster?P.naechster(w,a.k,an):-1;dop=sp>=0&&sp-an<=WARTEN;key=a.stufe+(dop?'d':'e');
  if(hat[key])continue;hat[key]=1;E.push({k:a.k,stufe:a.stufe,tage:tage,mal:dop?2:1,sp:dop?sp:null,heim:heute(z)+Math.max(1,Math.ceil(2*tage+(dop?sp-an:0)))})}
 return E}

// ══ Leute ══
function leute(z){var a=z.gla,F=FA(),K=KH(),A=ASSESS(),KO=root.AT3KOMITEE,T=root.AT3TERMINE,C=CH(),tag=heute(z),R={alle:0,frei:[],unb:0,fort:0,hurt:[]},id,p,n,x,s;
 for(id in a.per){p=a.per[id];if(!p||!p.g||p.g.dead||(p.zustand&&p.zustand.tot))continue;R.alle++;id=+id;
  n=K&&K.bettruhe?K.bettruhe(z,id):0;if(p.ruht||n>0||(p.hp!=null&&p.hp<GESUND)){R.hurt.push({id:'m:'+id,naechte:n>0?n:null});continue}
  if(!F||!F.frei(z,a,id)||(KO&&KO.gebunden&&KO.gebunden(z,id))){R.fort++;continue}
  if(T&&T.frei){x=T.frei(z,'m:'+id,tag,tag);if(x&&x.ok===0){R.fort++;continue}}
  if(A&&A.bekannt&&!A.bekannt(id,'kampfwert',z)){R.unb++;continue}
  x={id:id,g:p.g,st:C.staerke(p.g),je:[]};for(s=1;s<=5;s++)x.je[s]=C.schaetze([p.g],s);if(x.je[1].unbekannt){R.unb++;continue}x.wert=wertAus(x.je);R.frei.push(x)}
 R.frei.sort(function(a,b){return b.st-a.st||a.id-b.id});return R}
// Gruppen: jeder allein, dazu Nachbarn in der Reihenfolge der Stärke zu zweit und zu dritt (gemischte Gruppen bringen nichts: es zählt der Mittelwert)
function gruppen(M){var G=[],i;for(i=0;i<M.length;i++){G.push([M[i]]);if(i+1<M.length)G.push([M[i],M[i+1]]);if(i+2<M.length)G.push([M[i],M[i+1],M[i+2]])}return G}

// Stufe der heutigen Vorauswahl von „Kampf wählen“ für den stärksten freien Mann: je Stufe die nächste Arena, davon die erste aus kampfwahl.js drei() (die sicherste der drei gezeigten); 0 = keine
function heutige(m,A){var K=KW(),hat={},W=[],s,i;if(!K||!K.drei)return 0;for(i=0;i<A.length;i++){s=A[i].stufe;if(!hat[s]&&!m.je[s].unbekannt){hat[s]=1;W.push({stufe:s,p:m.je[s].sieg})}}
 W.sort(function(a,b){return a.stufe-b.stufe});i=K.drei(W,-1)[0];return i==null?0:W[i].stufe}
// ══ Der Rat des Tages ══
function gegner(z,w,k){var S=SU(),F=FA(),T=z.gla.fa&&z.gla.fa.tot,o=null,nr=0;try{o=S&&S.schule?S.schule(w,k,0):null}catch(e){}try{nr=F.kaderNr(k,F.totVon(T&&T[String(k)],0))[0]|0}catch(e){}
 return{name:o?o.name:'',ort:o?o.ort:'',bild:{art:'gladiator',k:k,s:0,nr:nr}}}
function arenaName(w,k){var P=AP(),o=null;try{o=P&&P.von?P.von(w,k):null}catch(e){}return{k:k,name:o?o.name:''}}
function karte(z,w,tag,sinn,o){var c=o.c,ids=o.G.map(function(m){return m.id});
 return{id:'MA:'+tag+':'+sinn,ph:'MA',sinn:sinn,wir:ids.map(function(i){return'm:'+i}),sie:gegner(z,w,o.gk==null?o.A.k:o.gk),arena:arenaName(w,o.A.k),sieg:c.sieg,tod:c.tod==null?null:c.tod,skulls:c.skulls,
  preis:o.preis,mal:o.A.mal,heim:o.A.heim,satz:[sinn==='safe'?'rat.safe':sinn==='try'?'rat.try':'rat.challenge',{n:ids.length,stufe:o.A.stufe,gold:Math.round(o.r)}],rechnung:o.r,
  tat:{art:'fremdKampf',wahl:Object.assign({k:o.A.k,s:o.s|0,gk:o.gk==null?o.A.k:o.gk,stufe:o.A.stufe,ids:ids,spieltag:o.A.sp},o.hf?{hf:o.hf}:{})}}}
function rat(z){var tag=z?heute(z):0,R={tag:tag,karten:[],hurt:[],leer:null};if(AUS||!z||!z.gla||!z.gla.per||!CH()||CH().AUS){R.leer='leer.aus';return R}
 var a=z.gla,w=welt(z),h=w&&heimat(z),L=leute(z),M=L.frei,zuege=MAXZ-((a.fa&&a.fa.zug||[]).length),A=h?arenen(z,w,h):[],G=gruppen(M),C=CH(),weg={},best={safe:null,try:null},i,j,g,c,r,o,per={};
 R.hurt=L.hurt;
 function frei(Gr){return Gr.every(function(m){return!weg[m.id]})}
 function suche(sinn,lo,hi,todMax,vor){var b=null;for(i=0;i<G.length;i++){g=G[i];if(!frei(g))continue;var gs=g.map(function(m){return m.g}),ws=g.map(function(m){return m.wert}),key=i;
   for(var s=1;s<=5;s++){c=g.length===1?g[0].je[s]:(per[key+'.'+s]||(per[key+'.'+s]=C.schaetze(gs,s)));if(c.unbekannt||c.sieg<lo||c.sieg>=hi||c.skulls>=5||(todMax!=null&&(g.length>1||(c.tod>todMax&&!(g[0]===M[0]&&s===vor)))))continue;
    for(j=0;j<A.length;j++){if(A[j].stufe!==s)continue;var pr=preisVon(s,g.length);r=rechnung(c,pr,A[j].mal,ws);
     if(r>0&&(!b||r>b.r+1e-9||(Math.abs(r-b.r)<=1e-9&&(A[j].heim<b.A.heim||(A[j].heim===b.A.heim&&g.length<b.G.length)))))b={r:r,G:g,A:A[j],c:c,preis:pr}}}}
  return b}
 if(zuege>0&&M.length&&A.length){o=suche('safe',SICHER,2,TOD_SAFE,heutige(M[0],A));if(o){R.karten.push(karte(z,w,tag,'safe',o));o.G.forEach(function(m){weg[m.id]=1});zuege--}}
 // offene Herausforderung: genau so viele, wie sie verlangt, die Stärksten, die noch frei sind
 var H=z.hf&&z.hf.offen;if(zuege>0&&H&&!H.st&&tag<=H.frist&&H.stufe>=1&&H.stufe<=5){var Hg=M.filter(function(m){return!weg[m.id]}).slice(0,H.n);
  if(Hg.length===H.n&&H.n>=1&&H.n<=MAXT){c=C.schaetze(Hg.map(function(m){return m.g}),H.stufe);if(!c.unbekannt&&c.sieg>=VERSUCH){var t=0;for(i=0;i<A.length;i++)if(A[i].k===H.k)t=A[i].tage;
    r=rechnung(c,H.preis,1,Hg.map(function(m){return m.wert}));R.karten.push(karte(z,w,tag,'challenge',{r:r,G:Hg,A:{k:H.k,stufe:H.stufe,mal:1,sp:null,heim:tag+Math.max(1,Math.ceil(2*t))},c:c,preis:H.preis,s:H.s,gk:H.gk,hf:H.id}));
    Hg.forEach(function(m){weg[m.id]=1});zuege--}}}
 if(zuege>0&&M.length&&A.length){o=suche('try',VERSUCH,SICHER);if(o){R.karten.push(karte(z,w,tag,'try',o));o.G.forEach(function(m){weg[m.id]=1})}}
 // bleib daheim: wem Üben am meisten bringt (nächste Stufe, auf der er heute noch nicht sicher ist)
 if(R.karten.length<3){var hb=null;M.forEach(function(m){if(weg[m.id])return;for(var s=1;s<=5;s++)if(m.je[s].sieg<SICHER){var d=chance([m.g],s,HEIM_TAGE);if(!d.unbekannt&&d.sieg-m.je[s].sieg>=HEIM_MIN&&d.sieg>=VERSUCH&&(!hb||d.sieg-m.je[s].sieg>hb.d.sieg-hb.v.sieg))hb={m:m,s:s,v:m.je[s],d:d};break}});
  if(hb)R.karten.push({id:'MA:'+tag+':home',ph:'MA',sinn:'home',wir:['m:'+hb.m.id],sie:null,arena:null,sieg:hb.d.sieg,tod:hb.d.tod,skulls:hb.d.skulls,preis:0,mal:1,heim:tag+HEIM_TAGE,
   satz:['rat.home',{tage:HEIM_TAGE,stufe:hb.s,von:Math.round(100*hb.v.sieg),auf:Math.round(100*hb.d.sieg)}],rechnung:0,tat:null})}
 if(!R.karten.some(function(k){return k.sinn!=='home'}))R.leer=!L.alle?'leer.niemand':!M.length?(L.unb?'leer.unbekannt':'leer.fort'):MAXZ-((a.fa&&a.fa.zug||[]).length)<=0?'leer.zuege':!A.length?'leer.arena':'leer.drinnen';
 return R}

// ══ Jetzt oder später ══
function wann(z,termin,ids){var a=z&&z.gla,C=CH(),un={unbekannt:1},R={heute:un,danach:un,tage:0,rat:'skip'},st=termin&&termin.stufe|0,gs=[],i,p,pid,A=ASSESS();if(!a||!C||!Array.isArray(ids)||ids.length<1||ids.length>MAXT||st<1||st>5)return R;
 for(i=0;i<ids.length;i++){pid=pidVon(ids[i]);p=pid==null?null:a.per[pid];if(!p||!p.g||p.g.dead||(A&&A.bekannt&&!A.bekannt(pid,'kampfwert',z)))return R;gs.push(p.g)}
 var h=C.schaetze(gs,st),d,t;R.heute=h;if(h.unbekannt)return R;
 if(termin.los!=null){t=Math.max(0,Math.min(UEB_MAX,(termin.los|0)-heute(z)));d=t?chance(gs,st,t):h}
 else{for(t=1;t<=UEB_MAX;t++){d=chance(gs,st,t);if(d.sieg>=SICHER)break}if(t>UEB_MAX)t=UEB_MAX}
 R.danach=d;R.tage=t;R.rat=h.sieg>=SICHER||(d.sieg-h.sieg<MIN_GEWINN&&h.sieg>=VERSUCH)?'now':d.sieg<VERSUCH?'skip':d.sieg-h.sieg>=MIN_GEWINN?'wait':'now';if(R.rat==='now'&&termin.los==null){R.tage=0;R.danach=h}return R}

var P={rat:rat,wann:wann,nach:nach,chance:chance,wert:wert,rechnung:rechnung,LERN:LERN,HORIZONT:HORIZONT,WEIT:WEIT,WARTEN:WARTEN,GESUND:GESUND,UEB_MAX:UEB_MAX,TOD_SAFE:TOD_SAFE,SICHER:SICHER,VERSUCH:VERSUCH,_arenen:arenen,_leute:leute,_heimat:heimat,aus:function(v){if(v!=null)AUS=!!v;P.AUS=AUS;return AUS}};
P.AUS=AUS;
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3KAMPFRAT=P;
})(typeof self!=='undefined'?self:this);
