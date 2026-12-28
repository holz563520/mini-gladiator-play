// WAS DIE DATEI TUT: Antreten in fremden Arenen, Weltkern-Teil (AT3 Schritt N18c5a; Oberfläche und Kampf im Hauptkern: fremdarena-ui.js, N18c5b). Aufbau wie angriffzug.js.
// Befehl fremdKampf {q, k, ort, gr, x, y, ids, seed}: bis zu MAXT eigene Gladiatoren gehen zum Parkausgang und sind fort (personen.js A_FORT, Person bleibt in z.per, Arbeit ruht).
// Reise wie parkreise.js (N18c2a): erste Meile vom Park zum parknächsten Ort, echte Reise zu Fuß durch das Ortsnetz (reisen.js anlegen, Art 0, ohne Merkmal; im „Traffic“,
// verkehr.js info fragt hier nach) bis zum Ort der Stadt; keine letzte Meile, die Town Arena steht in der Stadt. Ohne Netz oder Knoten (oder Park und Stadt am selben Ort)
// gilt die geschätzte Zeit wie angriffzug.js reise. Ortskennung k = Knotenindex im Ortsnetz (z.wg.ans.orte[k], wie ORT.k der Stadtansicht und w.k von angriffzug).
// Bei der Ankunft ist der Kampf fällig (zu=1); Befehl fremdErgebnis schreibt die eigenen über kampfanschluss.js KA.zurueckschreiben GENAU EINMAL zurück (Buch), Tote landen in
// der Halle der Gefallenen, Sieg bringt Preisgeld und Schulruhm, Ruf und tote Stadtgladiatoren je Stadt werden gebucht (ein toter Stadtgladiator ist ersetzt: kaderNr).
// Heimweg auf demselben Weg rückwärts (Reise Stadt → parknächster Ort, letzte Meile zum Park), daheim arbeiten sie wieder.
// Spielstand z.gla.fa, Fingerabdruck. Kerne: nur Weltkern (Regel 13). Kosten: je Sekunde ein Blick auf höchstens MAXZ Züge, Knotensuche einmal je Park (gemerkt);
// nichts wächst mit der Weltgröße oder der Zahl der Parks (Regel 14). Kein Zufall im Weltkern (Gegnerwahl gegnerNr fest aus dem Seed des Befehls).
// Vorschläge (Regel 11): MAXZ 3 Züge, MAXT 3 je Zug, KADER 6 je Stadtarena, Preis je Sieg 100 × Kämpfer × (Ortsgröße − 4), RUHM_SIEG 3, Ruf höchstens 64 Städte,
// Tote höchstens KADER × 4 je Stadt. Keine Gebühr, keine Reisekosten (Empfehlung ohne Rückfrage). Notausschalter ?n18c5=0 (Befehle tun nichts, kurz meldet aus).
// AP6 (ARENAPARK_FAHRPLAN.md, 21.12.2026): Zug zu einem Arena-Park, erkennbar am Feld s (Schule 0–2; fehlt es, gilt alles wie oben). Weitere Felder: gk (Heimat der Gegner, sonst k),
// spieltag (dort sein und auf diesen Kampftag warten), tor (Feld vor dem Tor der Arena), stufe (nur 0 zählt: ?ap11=0, sonst rechnet der Weltkern sie selbst), dazu fertige Namen arena,
// schule, gort (Heimatort), bes (Besitzer), hn (Hausschule). Start und Heimkehr am Tor des Ludus, letzte Meile von der Stadt (x, y) zum Tor der Arena. Erst bei der Ankunft steht fest,
// ob Kampftag ist (dop: doppeltes Preisgeld); wer die Gastschule verpasst, kämpft gegen die Hausschule. Preis je Stufe (arenastufe.js). Tote stehen bei der Heimat der Schule als
// s × BLOCK + Nummer (schulen.js), F.td merkt den Todestag dazu, F.rs den Ruf je Schule („gk.s“), F.log die letzten Kämpfe für den Tagesbericht (alle drei optional, alte Stände laden). MA2 (28.12.2026): jeder Eintrag in F.log merkt dazu q, die Kennung seines Zugs (fehlt in alten Ständen), damit termine-tr.js das Ergebnis eines Zugs wiederfindet.
// TR1 (TURNIER_FAHRPLAN.md, 22.12.2026): Zug zu einem Turnier, erkennbar an tr=1. Reise und Heimkehr wie bei AP6, ist er da (zu=1), führt arenaturnier.js das Turnier; fremdErgebnis und daten lassen
// ihn in Ruhe, und kurz meldet zu=3 statt 1, damit das alte Fenster „Watch the fight“ nicht aufgeht. Dafür nach außen: zugLos (losschicken), buchen (ein Kampf genau einmal in Buch, Halle, Totenlisten und Ruf), zugHeim (Heimreise).
// AP12 (23.12.2026): Feld hf = Nummer der angenommenen Herausforderung (herausforderung.js prüft sie und schließt sie): Preisgeld × HF_FAKTOR (am Kampftag zusätzlich doppelt), Sieg bringt HF_RUHM Ruhm mehr. Fehlt es, gilt alles wie vorher.
// AP8b (23.12.2026): Feld hr = Hausregel der Arena (hausregel.js, 1–9), wie sie beim Losschicken zu sehen war. Der Weltkern merkt sie nur und gibt sie an den Kampf weiter. Fehlt es, wird ohne Hausregel gekämpft.
// P3 (25.12.2026): Feld kf = gekaufter Gegner {a: Angebot, p: bezahltes Gold, d: Preis für Spiele} aus kampfkauf.js. Bezahlt wird genau einmal, wenn der Zug losgeht; fehlt Gold oder stimmt der Preis nicht, geht niemand los.
// PM2: kf.vor = Kennung eines Auftrags „kampfkauf“ des Intrigenplaners (komitee/intrigen/buch.js), beim Anheften schon bezahlt: Der Zug zieht nichts mehr ab und löst den Auftrag genau einmal ein. Preis und Regeln bleiben, die Kennung kommt nie an den Zug.
//  Danach hängt der Kauf am Zug (Spielstand), der Kampf liest ihn. Nur für Arena-Parks mit Stufe, nie im Turnier (tr) oder bei einer Herausforderung (hf). Fehlt es, gilt alles wie vorher.
// BS5 (BOGENTURNIER_FAHRPLAN.md, 27.12.2026): Zug zu einem Bogenturnier, erkennbar an bs=1 statt tr=1. Reise und Heimkehr wie bei TR1, alles dort führt bogenturnier.js. buchen schreibt für ihn verletzte und tote Träger zurück
//  (Halle, Totenbuch, Bett), aber keinen Kampf: Buch, Chronik, Barde, Waffengeschichte, Köpfe, Ruf und Ruhm bleiben, wie sie sind.
// Wiederverwendet: angriffzug.js (Befehl, Zurückschreiben, Halle, Heimkehr, Schätzung), parkreise.js (knoten, lebt, meile, Verkehrsauskunft), reisen.js, personen.js.
(function(root){
'use strict';
function SMH(z,id){var S=z.smi&&(root.AT3SCHMIED||(typeof module!=='undefined'&&module.exports?require('./schmied.js'):null));return !!S&&S.hilft(z,id)}      // WS9b: wer Grom in der Schmiede hilft, ist nicht frei
var AUS=!!(root.location&&/[?&]n18c5=0/.test(root.location.search||''));
var STAND=1, TAG=12000, WX=614400, A_ARENA=11, A_FORT=14, MAXZ=3, MAXT=3, KADER=6, BUCH=32, UMWEG=13, TEMPO=20, MIN_T=1200, MAX_GEF=60, RUHM_SIEG=3, HF_FAKTOR=1.5, HF_RUHM=2, MAX_RUF=64, M31=2147483647, BLOCK=4096, SCHULEN=3, MAX_LOG=12, LOG_TAGE=8, HR_MAX=9;
function lade(g,f){if(root[g])return root[g];if(typeof module!=='undefined'&&module.exports)return require('./'+f);if(typeof root.importScripts==='function'){try{root.importScripts(f+((root.location&&root.location.search)||''))}catch(e){return null}return root[g]}return null}
function PERS(){return root.AT3PERS||(typeof module!=='undefined'&&module.exports?require('./personen.js'):null)}
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}
function KA(){return lade('AT3Kampf','kampfanschluss.js')}
function TOB(){return root.AT3TOTENBUCH||(typeof module!=='undefined'&&module.exports?require('./totenbuch.js'):null)}      // TH0: Totenbuch, im Weltkern lädt es kern.js mit den Gladiatoren
function KPF(){return root.AT3KOEPFE||(typeof module!=='undefined'&&module.exports?require('./koepfe.js'):null)}      // MV13a: Köpfe sammeln, im Weltkern lädt es kern.js mit den Gladiatoren
function WAF(){return root.AT3WAFFEN||(typeof module!=='undefined'&&module.exports?require('./waffen.js'):null)}      // WS4
function GLA(){return root.AT3GLAD||(typeof module!=='undefined'&&module.exports?require('./gladiatoren.js'):null)}
function PR(){return lade('AT3PARKREISE','parkreise.js')}
function RS(){return root.AT3REISEN||(typeof module!=='undefined'&&module.exports?require('./reisen.js'):null)}      // nur, wenn die Reisen schon laufen
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length<=n}
function ARP(){return lade('AT3ARENAPARK','arenapark.js')}      // AP6: Größe und Kampftage
function HFO(){return lade('AT3FORDERUNG','herausforderung.js')}      // AP12
function PMB(){return lade('AT3PMBUCH','komitee/intrigen/buch.js')}      // PM2
function KFK(){return lade('AT3KAMPFKAUF','kampfkauf.js')}      // P3
function kfOk(k){return !!k&&typeof k==='object'&&!Array.isArray(k)&&ganz(k.a,1,3)&&ganz(k.d,0,1)&&ganz(k.p,1,1e6)&&(k.vor==null||txt(k.vor,40)&&!!k.vor)}
function STU(){return lade('AT3ARENASTUFE','arenastufe.js')}      // AP6: Stufe und Preisgeld
function istG(g){return !!g&&typeof g==='object'&&!Array.isArray(g)&&typeof g.name==='string'&&!!g.stats&&typeof g.stats==='object'}
function tagVon(t){return Math.floor(t/TAG)}
function ab(a,b){var d=Math.abs(a-b);return d>WX/2?WX-d:d}
function weit(x,y,x2,y2){return Math.max(ab(x,x2),Math.abs(y-y2))}
function schaetz(d){return Math.max(MIN_T,Math.ceil(d*UMWEG/TEMPO))}      // wie angriffzug.js ticks
function meile(d){var P=PR();return P&&P.meile?P.meile(d):Math.max(1,Math.ceil(d*UMWEG/TEMPO))}

// ── Gegner der Stadtarena: KADER fortlaufende Nummern, Tote fallen heraus und werden durch die nächste Nummer ersetzt ──
function kaderNr(k,tot){var T=Array.isArray(tot)?tot:[],L=[];for(var i=0;L.length<KADER;i++)if(T.indexOf(i)<0)L.push(i);return L}
function gegnerNr(seed,k,tot,n){var L=kaderNr(k,tot),m=Math.max(0,Math.min(L.length,n|0)),v=((seed>>>0)^Math.imul((k|0)+1,0x9E3779B1))>>>0||1,R=[];
 for(var i=0;i<m;i++){v^=v<<13;v>>>=0;v^=v>>>17;v^=v<<5;v>>>=0;var j=i+v%(L.length-i),x=L[i];L[i]=L[j];L[j]=x;R.push(L[i])}return R}
// AP6: Tote einer Schule als Nummern 0–4095 aus der Liste ihrer Heimatstadt; ohne Schule (alter Zug) die Liste, wie sie ist
function totVon(T,s){T=T||[];return s==null?T.slice():T.filter(function(v){return Math.floor(v/BLOCK)===s}).map(function(v){return v%BLOCK})}
function heimat(t){return t.s==null||t.gk==null?t.k:t.gk}
function preisZug(t){if(t.tr||t.bs)return 0;if(t.s==null)return preis(t.gr,t.n0);var K=ARP()&&ARP().KLASSEN[t.gr-3],g=t.stufe&&STU()?STU().STUFEN[t.stufe].preis*t.n0:(K?K.preis:0)*t.n0;return Math.round(g*(t.dop?2:1)*(t.hf?HF_FAKTOR:1))}
function preis(gr,n){return 100*Math.max(0,n|0)*Math.max(0,(gr|0)-4)}

// ── Zustand ──
function neu(){return{n:1,zug:[],buch:{erledigt:{}},letzt:null,ruf:{},ro:[],tot:{},meld:null}}
function melde(a,m){var F=a.fa||(a.fa=neu());if(!a.meld)a.meld=[];m.fa=1;a.meld.push(m);if(a.meld.length>8)a.meld.shift();F.meld=m;a.zaehler++}
function imZug(F,id){return !!F&&F.zug.some(function(t){return t.ids.indexOf(id)>=0})}
function weg(z,id){var a=z.gla;return !!a&&imZug(a.fa,id)}
function imTermin(a,id){var t=a.ar&&a.ar.termin;return !!t&&t.ids.indexOf(id)>=0}
function aufAngriff(a,id){var A=a.ang;return !!A&&A.zug.some(function(t){return t.ids.indexOf(id)>=0})}
function frei(z,a,id){var P=PERS(),r=a.per[id],c=z.per&&P.finde(z.per,id);if(SMH(z,id)||!r||!c||!r.g||r.g.dead||(r.zustand&&r.zustand.tot)||r.ruht)return false;
 if(c.auf===A_FORT||c.auf===A_ARENA)return false;return !imTermin(a,id)&&!aufAngriff(a,id)&&!imZug(a.fa,id)}
// Stadt in Ruf und Totenliste vorn halten; ältere fallen heraus (höchstens MAX_RUF Städte)
function stadt(F,k){var s=String(k),i=F.ro.indexOf(k);if(i>=0)F.ro.splice(i,1);F.ro.push(k);if(!F.ruf[s])F.ruf[s]=[0,0];
 while(F.ro.length>MAX_RUF){var o=String(F.ro.shift());delete F.ruf[o];delete F.tot[o];if(F.td)delete F.td[o];if(F.rs)for(var j=0;j<SCHULEN;j++)delete F.rs[o+'.'+j]}return s}

// WL10: Gladiatoren einer Gastschule, die auf der Straße gefallen sind ([[Stadt, Nummer]] aus wegbeute.js zeugen().schule): eintragen wie nach einem Gastspiel, jeden nur einmal
function gefallen(z,L){var F=z.gla.fa||(z.gla.fa=neu());L.forEach(function(e){var h=stadt(F,e[0]),T=F.tot[h]||(F.tot[h]=[]),TD=F.td||(F.td={}),D=TD[h]||(TD[h]=T.map(function(){return -1})),sn=Math.floor(e[1]/BLOCK),i;if(T.indexOf(e[1])>=0)return;T.push(e[1]);D.push(tagVon(z.tick));
 if(T.filter(function(v){return Math.floor(v/BLOCK)===sn}).length>KADER*4)for(i=0;i<T.length;i++)if(Math.floor(T[i]/BLOCK)===sn){T.splice(i,1);D.splice(i,1);break}})}

// ── Knoten: parknächster Ort (parkreise.js knoten, ohne Parkliste wie dort um den Startplatz gesucht, gemerkt) und Ort der Stadt (k = Knotenindex) ──
var KN={};
function parkKn(z,a){var P=PR();if(z.prk&&P&&P.knoten)return P.knoten(z,0);var A=z.wg&&z.wg.ans;if(!A||!A.kopf||!A.orte)return null;
 var key=(z.wg.seed>>>0)+':'+(z.wg.gen|0)+':'+a.sx+':'+a.sy;if(KN[key])return KN[key];var O=GLA()&&GLA().orteUm?GLA().orteUm(z,a.sx,a.sy,6,1):[];if(!O.length)return null;
 for(var j=0,n=A.kopf[0];j<n;j++)if((A.orte[j]&0xFFFFFF)===O[0][0])return KN[key]={k:j,x:O[0][2],y:O[0][3],name:O[0][4]};return null}
function stadtKn(z,k){var A=z.wg&&z.wg.ans;return A&&A.kopf&&A.orte&&k<A.kopf[0]?k:-1}
// Reise hin (Park → Stadt) oder heim (Stadt → Park, mit letzter Meile); liefert die geschätzte Ankunft, die echte kommt mit der Route (folgen)
// AP6: Züge mit Schule beginnen und enden am Tor des Ludus und gehen von der Stadt noch bis zum Tor der Arena (mt)
function plan(z,a,t,hin){var S=RS(),neu=t.s!=null,h=neu&&GLA()&&GLA().ludTor&&GLA().ludTor(z)||[a.sx,a.sy],zi=neu&&t.tor?t.tor:[t.x,t.y],mt=neu&&t.tor?meile(weit(t.x,t.y,zi[0],zi[1])):0,
  pk=parkKn(z,a),sk=stadtKn(z,t.k),ende=z.tick+schaetz(weit(h[0],h[1],zi[0],zi[1]));t.ri=-1;t.rk=0;t.ep=0;t.m2=0;
 if(pk&&sk>=0&&pk.k!==sk&&S&&z.rei&&S.netzWeltkern(z)){var m=meile(weit(h[0],h[1],pk.x,pk.y)),ri=hin?S.anlegen(z,pk.k,sk,0,z.tick+m,0,false,0):S.anlegen(z,sk,pk.k,0,z.tick+mt,0,false,0);
  if(ri>=0){t.ri=ri;t.rk=z.rei.kenn[ri];t.ep=z.rei.ep;t.m2=hin?mt:m}}
 return ende}
function lebt(z,t){var P=PR();return !!P&&P.lebt(z,t)}
function folgen(z,t,f){if(t.ri<0)return;if(lebt(z,t)){var g=z.rei;if(((g.info[t.ri]>>2)&3)>=2)t[f]=g.an[t.ri]+t.m2;return}t.ri=-1;t.rk=0;t.ep=0}
function los(z,ids){var P=PERS(),g=z.per;if(!g)return;ids.forEach(function(id){var c=P.finde(g,id);if(c&&c.auf===A_FORT)P.los(g,c)})}

// MV13a: Köpfe beider Seiten. Nur Stadtgladiatoren, die laut gtot gestorben sind und heute im Kader standen; die Ortskennung wird wie bei allen anderen die der Weltkarte
function kopfKampf(z,a,F,t,w,id,wo){var K=KPF();if(!K)return;var hk=heimat(t),sn=t.s|0,L=kaderNr(hk,totVon(F.tot[String(hk)],t.s)).map(function(v){return sn*BLOCK+v}),O=z.wg&&z.wg.ans&&z.wg.ans.orte,her={ortId:O&&hk<O.length?O[hk]&0xFFFFFF:0,name:t.gort||t.ort},da={};
 K.kampf(z,{id:id,ort:t.ort,kampf:wo,skulls:0,sieger:w.sieger,e:w.einheiten,leute:t.ids.map(function(id){return{pid:id,r:a.per[id]}}),
  gegner:(w.koepfe||[]).filter(function(e){var m=/^f:(\d+)$/.exec(e.key),v=m?+m[1]:-1,ok=L.indexOf(v)>=0&&w.gtot.indexOf(v)>=0&&!da[v];da[v]=1;return ok}).map(function(e){return{key:e.key,g:e.g,e:Object.assign({},e,{tot:true,kopf:1}),her:her}})})}

// AP6: die optionalen Felder eines Zugs zum Arena-Park (Befehl und Spielstand); ohne s darf keines davon da sein
var NAMEN=['arena','schule','gort','bes','hn'];
function zusatz(w){if(w.kf!=null&&!(w.s!=null&&w.hf==null&&kfOk(w.kf)))return false;      // P3
 if(w.s==null)return w.gk==null&&w.spieltag==null&&w.tor==null&&w.hf==null&&w.hr==null;
 return ganz(w.s,0,SCHULEN-1)&&(w.hf==null||ganz(w.hf,1,M31))&&(w.hr==null||ganz(w.hr,1,HR_MAX))&&(w.gk==null||ganz(w.gk,0,16777215))&&(w.spieltag==null||ganz(w.spieltag,0,1e9))&&(w.stufe==null||ganz(w.stufe,0,5))&&
  (w.tor==null||Array.isArray(w.tor)&&w.tor.length===2&&ganz(w.tor[0],0,WX-1)&&ganz(w.tor[1],0,1e9))&&NAMEN.every(function(f){return w[f]==null||txt(w[f],120)})}
function welt(z){return z.wg&&z.wg.ans?{seed:z.wg.seed>>>0,A:z.wg.ans}:null}

// Einen Kampf genau einmal zurückschreiben: Kämpfer, Halle, Totenbuch, Waffen, Köpfe, Tote und Ruf der Schule. t2 = Zug (oder im Turnier eine Kopie mit Gegnerschule gk, s und den Kämpfern ids).
// o (nur Turnier) = {id, kampf, art, sieg, eigen (beide Seiten eigene Leute)}. null = schon gebucht, sonst {tote (Namen), gt (tote Gegner), wb}
function buchen(z,a,F,t2,w,o){o=o||{};if(t2.bs)return ohneKampf(z,a,t2,w,o);var P=PERS(),id=o.id||t2.q,wo=o.kampf||'Town Arena of '+t2.ort;
  var k={};t2.ids.forEach(function(id){var p=a.per[id];if(p&&p.g&&p.g.id!=null)k[String(p.g.id)]=p});
  var erg={auftrag:id,sieger:w.sieger,zeit:0,einheiten:w.einheiten.filter(function(e){return k[e.key]}).map(function(e){return{key:e.key,g:e.g,tot:!!e.tot,unten:!!e.unten,leben:+e.leben||0,
   verletzt:!!e.verletzt,schwer:!!e.schwer,verletzungen:Array.isArray(e.verletzungen)?e.verletzungen:[],ursache:txt(e.ursache,120)?e.ursache:''}})};
  if(!KA().zurueckschreiben(F.buch,{id:id,ch:{z:z,art:o.art||'fremd',sg:w.sieger,w:w.einheiten,tag:tagVon(z.tick),kampf:wo,skulls:0,sieg:o.sieg||w.sieger===0}},erg,k))return null;
  kopfKampf(z,a,F,t2,w,id,wo);      // MV13a: vor dem Streichen der Toten
  var ks=Object.keys(F.buch.erledigt);if(ks.length>BUCH)ks.slice(0,ks.length-BUCH).forEach(function(x){delete F.buch.erledigt[x]});
  var wb=WAF()?WAF().ausErgebnis(z,t2.ids,w,{ort:t2.ort}):null;      // WS4: Kills, Träger und Kämpfe je Stück, vor dem Streichen der Toten
  var tote=[],r=a.ar,gt=[];t2.ids.slice().forEach(function(id){var p=a.per[id];if(!p||!p.g)return;var zs=p.zustand||{};p.gv=(p.gv|0)+1;
   if(zs.tot||p.g.dead){var name=String(p.g.name||'?').slice(0,80);if(z.per&&P.finde(z.per,id))P.weg(z,id);delete a.per[id];tote.push(name);
    if(TOB())TOB().eintragen(z,{g:p.g,r:p,pid:id,e:w.einheiten.filter(function(e){return e.key===String(p.g.id)})[0],ursache:zs.ursache,ort:t2.ort,kampf:wo});
    if(r&&r.gef){r.gef.push({name:name,ursache:String(zs.ursache||'').slice(0,120),tag:tagVon(z.tick),kampf:wo,skulls:0});if(r.gef.length>MAX_GEF)r.gef.shift()}return}
   var hp=Math.round(+zs.leben);p.hp=hp>=0&&hp<=100?hp:100;p.ruht=zs.schwer?1:0});
  t2.ids=t2.ids.filter(function(id){return !!a.per[id]});
  if(o.eigen)return{tote:tote,gt:gt,wb:wb};
  var hk2=heimat(t2),sn=t2.s|0,s=stadt(F,t2.k),h=hk2===t2.k?s:stadt(F,hk2),K0=kaderNr(hk2,totVon(F.tot[h],t2.s));
  w.gtot.forEach(function(v){if(Math.floor(v/BLOCK)===sn&&K0.indexOf(v%BLOCK)>=0&&gt.indexOf(v)<0)gt.push(v)});      // nur Nummern des heutigen Kaders zählen
  if(gt.length){var T=F.tot[h]||(F.tot[h]=[]),TD=F.td||(F.td={}),D=TD[h]||(TD[h]=T.map(function(){return -1}));gt.forEach(function(v){T.push(v);D.push(tagVon(z.tick))});      // AP6: Todestag dazu
   for(var i0=0,zv=T.filter(function(v){return Math.floor(v/BLOCK)===sn}).length-KADER*4;zv>0&&i0<T.length;)if(Math.floor(T[i0]/BLOCK)===sn){T.splice(i0,1);D.splice(i0,1);zv--}else i0++}
  if(t2.s!=null&&(w.sieger===0||w.sieger===1)){var RS2=F.rs||(F.rs={}),rk=h+'.'+t2.s;(RS2[rk]||(RS2[rk]=[0,0]))[w.sieger]++}      // AP6: Ruf je Schule
  if(w.sieger===0||w.sieger===1)F.ruf[s][w.sieger]++;var au=r&&r.auf;if(w.sieger===0&&au&&typeof au.fame==='number'&&isFinite(au.fame))au.fame+=RUHM_SIEG+(t2.hf?HF_RUHM:0);
  return{tote:tote,gt:gt,wb:wb}}
// BS5: Träger eines Bogenturniers. Genau einmal, weil die Leiter mit dem Treffer endet; wer schon tot ist, zählt nicht noch einmal
function ohneKampf(z,a,t2,w,o){var P=PERS(),tote=[],r=a.ar;t2.ids.forEach(function(id){var p=a.per[id],e=p&&p.g&&!p.g.dead?w.einheiten.filter(function(x){return x.key===String(p.g.id)&&x.g})[0]:null;if(!e)return;
  p.g=JSON.parse(JSON.stringify(e.g));p.gv=(p.gv|0)+1;if(!e.tot&&!p.g.dead){p.hp=Math.max(0,Math.min(100,Math.round(+e.leben)||0));p.ruht=e.schwer?1:0;return}
  p.g.dead=true;var name=String(p.g.name||'?').slice(0,80);if(z.per&&P.finde(z.per,id))P.weg(z,id);delete a.per[id];tote.push(name);
  if(TOB())TOB().eintragen(z,{g:p.g,r:p,pid:id,e:e,ursache:e.ursache,ort:t2.ort,kampf:o.kampf});
  if(r&&r.gef){r.gef.push({name:name,ursache:String(e.ursache||'').slice(0,120),tag:tagVon(z.tick),kampf:o.kampf,skulls:0});if(r.gef.length>MAX_GEF)r.gef.shift()}});
 a.zaehler++;return{tote:tote,gt:[],wb:null}}
// Heimreise eines Zugs antreten; wer keinen Lebenden mehr hat, verschwindet mit dem nächsten Schritt
function zugHeim(z,a,t,erg){t.zu=2;t.erg=erg;t.heim=t.ids.length?plan(z,a,t,false):z.tick}
function zugLos(z,w,feld){var F=z.gla&&z.gla.fa;feld=feld==='bs'?'bs':'tr';befehl(z,'fremdKampf',w,feld);F=z.gla&&z.gla.fa;return F&&F.zug.filter(function(t){return t.q===w.q&&t[feld]})[0]||null}

// ── Befehle ──
var ARTEN={
 fremdKampf:function(w){return !AUS&&!!w&&txt(w.q,40)&&!!w.q&&ganz(w.k,0,16777215)&&txt(w.ort,80)&&ganz(w.gr,w.s==null?5:4,7)&&ganz(w.x,0,WX-1)&&ganz(w.y,0,1e9)&&zusatz(w)&&
  Array.isArray(w.ids)&&w.ids.length>=1&&w.ids.length<=MAXT&&w.ids.every(function(i,j){return ganz(i,1,M31)&&w.ids.indexOf(i)===j})&&ganz(w.seed,0,4294967295)},
 fremdErgebnis:function(w){return !AUS&&!!w&&txt(w.q,40)&&ganz(w.sieger,-1,2)&&Array.isArray(w.einheiten)&&w.einheiten.length<=MAXT&&KA().killsOk(w.wk)&&
  w.einheiten.every(function(e){return !!e&&txt(e.key,40)&&(e.g===null||istG(e.g))})&&Array.isArray(w.gtot)&&w.gtot.length<=KADER&&w.gtot.every(function(v){return ganz(v,0,SCHULEN*BLOCK-1)})&&
  (w.koepfe===undefined||Array.isArray(w.koepfe)&&w.koepfe.length<=KADER&&w.koepfe.every(function(e){return !!e&&txt(e.key,40)&&istG(e.g)}))}};      // MV13a: geköpfte Stadtgladiatoren mit allen Daten
function befehl(z,art,w,tr){var a=z.gla;if(AUS||!a||!a.platz)return;var F=a.fa||(a.fa=neu()),P=PERS();
 if(art==='fremdKampf'){
  if(F.zug.length>=MAXZ){melde(a,{tick:z.tick,ok:0,grund:'busy',q:w.q});return}
  if(F.zug.some(function(t){return t.q===w.q})||stadtKn(z,w.k)<0&&z.wg&&z.wg.ans&&z.wg.ans.kopf){melde(a,{tick:z.tick,ok:0,grund:'invalid',q:w.q});return}
  var wl=welt(z),hk=w.gk==null?w.k:w.gk;if(w.s!=null&&!(wl&&ARP()&&ARP().hat(wl,w.k)&&ARP().hat(wl,hk))){melde(a,{tick:z.tick,ok:0,grund:'invalid',q:w.q});return}      // AP6: dort steht kein Arena-Park
  if(!z.per||!w.ids.every(function(id){return frei(z,a,id)})){melde(a,{tick:z.tick,ok:0,grund:'nobody',q:w.q});return}
  if(w.hf!=null&&!(HFO()&&HFO().gilt(z,w))){melde(a,{tick:z.tick,ok:0,grund:'invalid',q:w.q});return}      // AP12: verfallen, abgelehnt oder falsche Zahl
  if(w.kf!=null){var nk=tr||!STU()||w.stufe===0||!KFK()||(w.spieltag!=null?1:0)!==w.kf.d||!KFK().gueltig(w.kf,STU().von(wl,w.k),w.ids.length,w.hr||0)?'price':w.kf.vor!=null?PMB()&&PMB().loese(z,w.kf.vor,w)?'':'price':!z.bau||(z.bau.gold|0)<w.kf.p?'gold':'';if(nk){melde(a,{tick:z.tick,ok:0,grund:nk,q:w.q});return}
   if(w.kf.vor==null){z.bau.gold=(z.bau.gold|0)-w.kf.p;z.bau.zaehler=(z.bau.zaehler|0)+1}}      // P3: hier und nur hier wird bezahlt, der Zug geht im selben Schritt los
  var ab0=w.s!=null&&GLA().ludTor(z)||[a.sx,a.sy];w.ids.forEach(function(id){var c=P.finde(z.per,id);P.los(z.per,c);c.auf=A_FORT;P.geh(z,c,ab0[0],ab0[1])});           // zum Parkausgang (AP6: zum Tor des Ludus), dann fort
  var t={q:w.q,k:w.k,ort:w.ort,gr:w.gr,x:w.x,y:w.y,seed:w.seed>>>0,ids:w.ids.slice(),n0:w.ids.length,ab:z.tick,an:0,heim:0,zu:0,ri:-1,rk:0,ep:0,m2:0,erg:null};
  if(w.s!=null){t.s=w.s;t.gk=hk;t.stufe=w.stufe===0||!STU()?0:STU().von(wl,w.k);t.dop=w.spieltag!=null?1:0;if(w.spieltag!=null)t.sp=w.spieltag;if(w.tor)t.tor=w.tor.slice();NAMEN.forEach(function(f){if(w[f])t[f]=w[f]})}
  if(w.hr!=null&&!tr)t.hr=w.hr;      // AP8b; Turniere kennen keine Hausregel
  if(w.kf!=null)t.kf={a:w.kf.a,p:w.kf.p,d:w.kf.d};      // P3
  if(tr){t[tr]=1;t.dop=0}      // tr = 'tr' oder 'bs' (BS5)
  if(w.hf!=null&&!tr){t.hf=w.hf;HFO().angenommen(z)}      // AP12
  t.an=plan(z,a,t,true);F.zug.push(t);melde(a,{tick:z.tick,ok:1,q:w.q,an:t.an});return}
 if(art==='fremdErgebnis'){var t2=null;F.zug.forEach(function(x){if(x.q===w.q&&x.zu===1&&!x.tr&&!x.bs)t2=x});if(!t2)return;
  var b=buchen(z,a,F,t2,w);if(!b)return;var geld=0,r=a.ar;
  if(w.sieger===0){geld=preisZug(t2);if(!z.bau&&BAU())z.bau=BAU().neu();if(z.bau){z.bau.gold=(z.bau.gold|0)+geld;z.bau.zaehler=(z.bau.zaehler|0)+1}else geld=0}
  var LG=F.log||(F.log=[]),tg=tagVon(z.tick);LG.push({q:t2.q,hf:t2.hf?1:undefined,tag:tg,ort:t2.ort,arena:t2.arena||'',schule:t2.schule||'',gort:t2.gort||'',n:t2.n0,sieger:w.sieger,preis:geld,dop:t2.dop?1:0,tote:b.tote.slice(),gtot:b.gt.length});      // AP6: für den Tagesbericht
  while(LG.length>MAX_LOG||LG[0].tag<tg-LOG_TAGE)LG.shift();
  var er={sieger:w.sieger,tote:b.tote,gtot:b.gt.length,preis:geld};if(b.wb)er.wk=b.wb;zugHeim(z,a,t2,er);
  melde(a,{tick:z.tick,ok:1,q:t2.q,ende:1,preis:geld})}}
// AP6: Der Kampf ist fällig. Kampftag heute? Gastschule verpasst (nach ihrem Spieltag angekommen)? Dann stellt sich die Hausschule, niemand reist umsonst
function da(z,t){if(t.s==null||t.tr||t.bs)return;var w=welt(z),d=tagVon(z.tick);if(t.sp!=null&&d>t.sp&&t.gk!==t.k){t.s=0;t.gk=t.k;t.spaet=1;t.schule=t.hn||'';t.gort=t.ort;t.bes=''}
 t.dop=w&&ARP()&&ARP().kampftag(w,t.k,d)?1:0;if(t.dop&&t.kf&&!t.kf.d){t.dop=0;t.kf.f=1}}      // P3: zum einfachen Preis gekauft und zufällig an einem Kampftag da: das doppelte Preisgeld behält der Freund (sonst lohnte sich der Kauf als Geschäft)
// alle 20 Ticks: Ankunft (Kampf fällig), Heimkehr (wieder an die Arbeit)
function schritt(z){var a=z.gla,F=a&&a.fa;if(AUS||!F||!F.zug.length||z.tick%20)return;
 for(var i=0;i<F.zug.length;i++){var t=F.zug[i];
  if(t.zu===0){folgen(z,t,'an');if(t.ri<0&&z.tick>=t.an&&(t.sp==null||tagVon(z.tick)>=t.sp)){da(z,t);t.zu=1;a.zaehler++}}
  else if(t.zu===2){folgen(z,t,'heim');if(t.ri<0&&z.tick>=t.heim){los(z,t.ids);F.zug.splice(i,1);i--;var e=t.erg||{};
   F.letzt={q:t.q,ort:t.ort,k:t.k,sieger:e.sieger==null?-1:e.sieger,tote:e.tote||[],gtot:e.gtot|0,preis:e.preis|0,heim:t.ids.length,tag:tagVon(z.tick)};a.zaehler++}}}}

// ── AP6: ein Satz je Kampf für den Tagesbericht (ludus/bericht.js), Eigennamen und Zahlen aus dem Eintrag, Spruch fest aus Tag und Ort ──
var SPRUCH=[['The crowd threw flowers. Some were still in their pots.','The judges looked for a reason to refuse. They are still looking.','Somebody carved your name into a bench. Spelled wrong, but with feeling.'],
 ['The judges were very fair to their nephews.','The crowd sang. It was not a kind song.','The arena sent a bill for the sand.'],
 ['Both sides claim they were winning.','The purse went to the man who rakes the sand.','The crowd wants its turnips back.']];
function satz(e){var wo=e.arena||'the Town Arena of '+e.ort,geg=e.schule?e.schule+(e.gort&&e.gort!==e.ort?' of '+e.gort:''):'the locals',i=e.sieger===0?0:e.sieger===1?1:2,L=SPRUCH[i];
 return(i===0?'Won at '+wo+' against '+geg+': '+e.preis+' gold'+(e.dop?', double purse for the games':'')+(e.hf?', half again for answering the challenge':'')+'.':i===1?'Lost at '+wo+' against '+geg+'.':'No winner at '+wo+' against '+geg+'.')+
  (e.tote.length?' Fallen: '+e.tote.join(', ')+'.':'')+(e.gtot?' '+(e.gtot===1?'One of theirs':e.gtot+' of theirs')+' will not fight again.':'')+' '+L[(e.tag+e.ort.length+e.n)%L.length]}

// ── An das Spiel ──
function park(t){var r={s:t.s,gk:t.gk,stufe:t.stufe,dop:t.dop};if(t.tr)r.tr=1;if(t.bs)r.bs=1;if(t.hf)r.hf=t.hf;if(t.hr)r.hr=t.hr;if(t.kf)r.kf={a:t.kf.a,p:t.kf.p,d:t.kf.d,f:t.kf.f?1:0};['sp','spaet'].concat(NAMEN).forEach(function(f){if(t[f]!=null)r[f]=t[f]});return r}      // AP6
function kurz(z){if(AUS)return{aus:true};var F=z.gla&&z.gla.fa,r={maxt:MAXT,maxz:MAXZ,kader:KADER,zug:[],letzt:F?F.letzt:null,ruf:{},tot:{},rs:{},log:[],meld:F?F.meld:null};if(!F)return r;
 F.zug.forEach(function(t){r.zug.push(Object.assign({q:t.q,k:t.k,ort:t.ort,gr:t.gr,ids:t.ids.slice(),ab:t.ab,an:t.an,heim:t.heim,zu:(t.tr||t.bs)&&t.zu===1?3:t.zu,preis:preisZug(t),erg:t.erg,echt:t.ri>=0?1:0},t.s==null?null:park(t)))});for(var s3 in F.rs||{})r.rs[s3]=F.rs[s3].slice();(F.log||[]).forEach(function(e){r.log.push({tag:e.tag,text:satz(e)})});
 for(var s in F.ruf)r.ruf[s]=F.ruf[s].slice();for(var s2 in F.tot)r.tot[s2]=F.tot[s2].slice();return r}
// volle Daten für den Kampf (nur auf Nachfrage, nur ein fälliger Zug): Kämpfer mit 1.0-Daten und Herkunft, tote Stadtgladiatoren
function daten(z,q){var a=z.gla,F=a&&a.fa;if(AUS||!F)return null;var t=null;F.zug.forEach(function(x){if(x.q===q&&x.zu===1&&!x.tr&&!x.bs)t=x});if(!t)return null;
 return JSON.parse(JSON.stringify({zug:Object.assign({q:t.q,k:t.k,ort:t.ort,gr:t.gr,seed:t.seed,ids:t.ids},t.s==null?null:Object.assign({preis:preisZug(t)},park(t))),
  kader:t.ids.map(function(id){var p=a.per[id];return p&&p.g?{pid:id,g:p.g,her:p.her,geb:p.geb}:null}).filter(Boolean),tot:totVon(F.tot[String(heimat(t))],t.s)}))}
// verkehr.js info: ist Platz i mit Kennung kenn ein Zug zur fremden Arena? Dann Auskunft (Park ohne Namen: verkehr.js setzt PARK)
function verkehr(z,i,kenn){var a=z.gla,F=a&&a.fa;if(AUS||!F)return null;for(var j=0;j<F.zug.length;j++){var t=F.zug[j];if(t.ri===i&&t.rk===kenn&&lebt(z,t)){
  var p0=z.prk&&z.prk.n&&z.prk.n[0],pn=t.s!=null?'your ludus':p0?p0.name||'your first arena':'',ziel=t.arena||t.ort,heim=t.zu===2;
  return{park:pn,vonName:heim?ziel:pn,nachName:heim?pn:ziel,ankunft:heim?t.heim:t.an,rueck:heim,ort:t.ort,namen:t.ids.map(function(id){var p=a.per[id];return String(p&&p.g&&p.g.name||'?').slice(0,60)})}}}return null}

// ── Fingerabdruck und Spielstand ──
function abdruck(F,f){if(!F)return;f(-1855);f(F.n);f(F.zug.length);F.zug.forEach(function(t){f(t.k);f(t.gr);f(t.an);f(t.heim);f(t.zu);f(t.ri);f(t.m2);f(t.ids.length);t.ids.forEach(f)});
 f(Object.keys(F.buch.erledigt).length);f(F.ro.length);F.ro.forEach(function(k){var s=String(k),R=F.ruf[s]||[0,0],T=F.tot[s]||[];f(k);f(R[0]);f(R[1]);f(T.length);T.forEach(f)});
 F.zug.forEach(function(t){if(t.tr)f(-8);if(t.bs)f(-12);if(t.hf){f(-9);f(t.hf)}if(t.hr){f(-10);f(t.hr)}if(t.kf){f(-11);f(t.kf.a);f(t.kf.p);f(t.kf.f|0)}if(t.s!=null){f(-6);f(t.s);f(t.gk);f(t.stufe);f(t.dop);f(t.sp==null?-1:t.sp);f(t.spaet|0)}});if(F.log&&F.log.length){f(-7);f(F.log.length);F.log.forEach(function(e){f(e.tag);f(e.preis)})}
 Object.keys(F.rs||{}).sort().forEach(function(k){f(F.rs[k][0]);f(F.rs[k][1])})}
function stand(F){return F?JSON.parse(JSON.stringify({format:STAND,n:F.n,zug:F.zug,buch:F.buch,letzt:F.letzt,ruf:F.ruf,ro:F.ro,tot:F.tot,td:F.td,rs:F.rs,log:F.log})):null}
// AP6: Züge mit Schule brauchen gültige Zusatzfelder; Todestage, Ruf je Schule und Kampfliste sind Beiwerk: was davon kaputt ist, fällt weg, der Stand lädt trotzdem
function parkOk(t){return t.s==null?t.tr==null&&t.bs==null:(t.tr==null||t.tr===1)&&(t.bs==null||t.bs===1&&t.tr==null)&&zusatz({hf:t.hf,hr:t.hr,kf:t.kf,s:t.s,gk:t.gk,spieltag:t.sp,tor:t.tor,stufe:t.stufe,arena:t.arena,schule:t.schule,gort:t.gort,bes:t.bes,hn:t.hn})&&t.gk!=null&&t.stufe!=null&&ganz(t.dop,0,1)}
function logOk(e){return !!e&&(e.q==null||txt(e.q,40))&&ganz(e.tag,0,1e9)&&txt(e.ort,80)&&['arena','schule','gort'].every(function(f){return txt(e[f],120)})&&ganz(e.n,1,MAXT)&&ganz(e.sieger,-1,2)&&ganz(e.preis,0,1e9)&&ganz(e.dop,0,1)&&ganz(e.gtot,0,KADER)&&
 Array.isArray(e.tote)&&e.tote.length<=MAXT&&e.tote.every(function(s){return txt(s,80)})}
function dazu(F,d){var k,L;if(d.td&&typeof d.td==='object')for(k in d.td){L=d.td[k];if(F.tot[k]&&Array.isArray(L)&&L.length===F.tot[k].length&&L.every(function(v){return ganz(v,-1,1e9)}))(F.td||(F.td={}))[k]=L.slice()}
 if(d.rs&&typeof d.rs==='object')for(k in d.rs){L=d.rs[k];if(/^\d+\.[0-2]$/.test(k)&&F.ro.indexOf(parseInt(k,10))>=0&&Array.isArray(L)&&L.length===2&&L.every(function(v){return ganz(v,0,M31)}))(F.rs||(F.rs={}))[k]=L.slice()}
 if(Array.isArray(d.log)&&d.log.length&&d.log.length<=MAX_LOG){L=d.log.filter(logOk);if(L.length)F.log=JSON.parse(JSON.stringify(L))}return F}
// null = fehlt (älterer Stand), false = kaputt
function ausStand(d){if(d==null)return null;if(!d||d.format!==STAND||!Array.isArray(d.zug)||d.zug.length>MAXZ||!d.buch||typeof d.buch.erledigt!=='object'||!d.buch.erledigt||
  !Array.isArray(d.ro)||d.ro.length>MAX_RUF||!d.ruf||typeof d.ruf!=='object'||!d.tot||typeof d.tot!=='object')return false;
 d.zug.forEach(function(t){if(t&&t.kf!=null&&(t.s==null||t.tr||t.bs||t.hf!=null||!kfOk(t.kf)))delete t.kf});      // P3: ein kaputter Kauf fällt weg, der Stand lädt trotzdem
 var ok=d.zug.every(function(t){return !!t&&txt(t.q,40)&&ganz(t.k,0,16777215)&&txt(t.ort,80)&&ganz(t.gr,t.s==null?5:4,7)&&parkOk(t)&&ganz(t.x,0,WX-1)&&ganz(t.y,0,1e9)&&ganz(t.seed,0,4294967295)&&
  Array.isArray(t.ids)&&t.ids.length<=MAXT&&t.ids.every(function(i){return ganz(i,1,M31)})&&ganz(t.n0,1,MAXT)&&ganz(t.ab,0,4e15)&&ganz(t.an,0,4e15)&&ganz(t.heim,0,4e15)&&ganz(t.zu,0,2)&&
  ganz(t.ri,-1,M31)&&ganz(t.rk,-M31-1,4294967295)&&ganz(t.ep,0,4294967295)&&ganz(t.m2,0,4e15)});if(!ok)return false;
 if(!d.ro.every(function(k){return ganz(k,0,16777215)}))return false;
 for(var s in d.ruf){var R=d.ruf[s];if(d.ro.indexOf(+s)<0||!Array.isArray(R)||R.length!==2||!R.every(function(v){return ganz(v,0,M31)}))return false}
 for(var s2 in d.tot){var T=d.tot[s2];if(d.ro.indexOf(+s2)<0||!Array.isArray(T)||T.length>KADER*4*SCHULEN||!T.every(function(v){return ganz(v,0,SCHULEN*BLOCK-1)}))return false}
 return dazu({n:d.n|0||1,zug:JSON.parse(JSON.stringify(d.zug)),buch:{erledigt:Object.assign({},d.buch.erledigt)},letzt:d.letzt&&typeof d.letzt==='object'?JSON.parse(JSON.stringify(d.letzt)):null,
  ruf:JSON.parse(JSON.stringify(d.ruf)),ro:d.ro.slice(),tot:JSON.parse(JSON.stringify(d.tot)),meld:null},d)}

var FA={gefallen:gefallen,STAND:STAND,MAXZ:MAXZ,MAXT:MAXT,KADER:KADER,TAG:TAG,RUHM_SIEG:RUHM_SIEG,HF_FAKTOR:HF_FAKTOR,HF_RUHM:HF_RUHM,A_FORT:A_FORT,ARTEN:ARTEN,neu:neu,befehl:befehl,schritt:schritt,kurz:kurz,daten:daten,abdruck:abdruck,stand:stand,ausStand:ausStand,
 weg:weg,verkehr:verkehr,preis:preis,kaderNr:kaderNr,gegnerNr:gegnerNr,totVon:totVon,preisZug:preisZug,satz:satz,zugLos:zugLos,zugHeim:zugHeim,buchen:buchen,meile:meile,frei:frei,_parkKn:parkKn,BLOCK:BLOCK,
 aus:function(v){if(v!=null)AUS=!!v;FA.AUS=AUS;return AUS}};
FA.AUS=AUS;
if(typeof module!=='undefined'&&module.exports)module.exports=FA;else root.AT3FREMDARENA=FA;
})(typeof self!=='undefined'?self:this);
