// WAS DIE DATEI TUT: Fünf Karren, höchstens fünf Fuhren zwischen dem Ludus und den Märkten anderer Orte (AT3 Schritt MV2, MARKT_FAHRPLAN.md). Nur Rechnung; Platz und Bedienung kommen mit MV5.
// Befehl fuhreLos {karre 1–5, zieher:{art:'mensch', ids}, ladung:[{id, m} | {stueck}], ort, art}: art 'bringen' (Ware aus dem Lagerhaus z.lag und Stücke vom Waffenstand z.wv auf den Karren, am
// Ziel verkaufen) oder 'holen' (Wunschliste, am Ziel einkaufen, daheim ins Lagerhaus). MV9 'beute' (beutezug.js): ladung leer, dazu bz = Betrieb mit Bestand; am Ziel räumen die Zieher
// aus, was auf den Karren passt (f.cap), daheim ins Lagerhaus als Beute; der Hauptkern nimmt die Ware dem Markt des Orts weg (Marktkern sabotage weg). Wegnahmen in z.fu.bz. Seit MV7a zieher {art:'ochse', ids}: ein oder zwei Rinder
// aus dem Stall (ochsenstall.js, ids = Nummer n aus der Kennung 'w<n>'); Last und Tempo aus ST19, die echte Reise wird im Verhältnis schneller (f.za 1, f.tf Promille). fuhreZurueck {karre}: umkehren, am nächsten Ort der Straße.
// Nie doppelt, nie verloren: Ware liegt im Lagerhaus, am Stand oder auf dem Karren (f.w, f.s), beim Beladen wird sie dort abgezogen. Was der Markt nicht nimmt, kommt wieder heim. Ist daheim kein
// Platz, bleibt sie auf dem Karren, und er bleibt belegt. Ohne Straße, bei gesperrtem Ort oder Fehde (marktreise.js haelt) fährt niemand los; wird unterwegs gesperrt, kehrt der Karren am Ziel um.
// Gold: erst bei der Ankunft am Ziel. Der Weltkern meldet die Ankunft (meld().frage), der Hauptkern lässt den Marktkern verkaufen oder einkaufen (marktkern.js Hebel verkauf, kauf: Preis des Orts,
// der mit der Menge fällt oder steigt, Vorrat dort ändert sich) und schickt fuhreMarkt {nr, q, l:[[Ware, Menge, Gold]], wf}. Jede Antwort gilt genau einmal (Kennung q, nur im Stand „am Ziel“).
// Antwortet kein Markt (D.warten Ticks), kommt die Ware unverkauft zurück. Waffen: Listenpreis × Zustand × Arbeitsqualität × waffenPct × Waffenpreis des Orts, ohne Aufschlag für Geschichte.
// Reise: echte Reise in reisen.js (Art 1 Karren, Merkmal EK_BIT mit wer 1 hin, 2 heim) samt letzter Meile bis zum Tor (marktreise.js meile); fällt sie aus, gilt die vorher gerechnete Zeit.
// Zieher: eigene Gladiatoren, solange fort (personen.js A_FORT, wie Angriff und fremde Arena): kein Kampf, keine Arbeit, keine Mission, kein Training (training.js, auch nicht am Tag der Abfahrt und der Heimkehr: Feld fut). Stirbt einer, kommt der Karren später an; sterben alle, bringen ihn
// Leute aus der Gegend (D.verwaist). Spielstand z.fu (optional). Daten: daten/fuhren.json und die von marktreise.js; der Weltkern wartet einmal, bis sie da sind (vorab).
// Kerne: Rechnung im Weltkern, alle 20 Ticks ein Blick auf höchstens fünf Karren. Hauptkern: nur bedienen() (Marktkern fragen), von kernstart.js geladen, wenn der erste Karren am Ziel steht.
// Notausschalter ?mv=0 und ?mv2=0: niemand fährt mehr los; wer unterwegs ist, handelt zu Ende und kommt heim. z.fu bleibt gespeichert.
(function(root){
'use strict';
function SMH(z,id){var S=z.smi&&(root.AT3SCHMIED||(typeof module!=='undefined'&&module.exports?require('./schmied.js'):null));return !!S&&S.hilft(z,id)}      // WS9b: wer Grom in der Schmiede hilft, ist nicht frei
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',GEH={};
function mod(g,f){if(root[g])return root[g];if(NODE)return require('./'+f);if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function RS(){return root.AT3REISEN||(NODE?require('./reisen.js'):null)}      // nur, wenn die Reisen schon laufen
function MR(){return mod('AT3MARKTREISE','marktreise.js')}
function MGR(){return /[?&]mv8?=0\b/.test(Q)?null:mod('AT3MARKTGEREDE','marktgerede.js')}      // MV8: Bestellungen per Karren
function LAG(){return mod('AT3LAGER','lagerhaus.js')}
function STD(){return mod('AT3STAND','waffenstand.js')}
function PERS(){return mod('AT3PERS','personen.js')}
function BAU(){return mod('AT3BAU','bau.js')}
function OST(){return mod('AT3OCHSENSTALL','ochsenstall.js')}      // MV7a
function raubKarre(z,nr){var R=z&&z.gla&&z.gla.rz?mod('AT3RAUBZUG','raubzug.js'):null;return R?R.karre(z,nr):null}      // RZ1: Karren beim Raubzug (Eintrag wie fuhren(z)) oder null
function BZ(){return mod('AT3BEUTEZUG','beutezug.js')}      // MV9: Beute mit dem eigenen Karren
var AUS=/[?&]mv2?=0\b/.test(Q);
var STAND=1,TAG=12000,KARREN=5,A_FORT=14,A_ARENA=11,EK_BIT=128,HIN=1,HEIM=2,M31=2147483647,MAXG=10000000,MAXM=1000000,MAXL=24,MAXS=240,MAXZ=8,MAX_LOG=20,MAX_WART=20;
// Stand eines Karrens: 0 steht daheim, 1 wird beladen, 2 unterwegs zum Ziel, 3 am Ziel, 4 auf dem Heimweg
var FREI=0,LAEDT=1,WEG=2,ZIEL=3,RUECK=4;
var GRUND=['','blocked','no_market','recalled','no_loot'];      // MV9: no_loot = nichts mehr da

function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length>0&&s.length<=n}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function tagVon(z){return Math.floor(z.tick/TAG)}
function neu(){return{z:0,q:1,f:[],wart:[],meld:null,log:[],zahl:{los:0,heim:0,vk:0,gold:0,ek:0,aus:0}}}

// ── Daten ──
var D=null,LADEN=null,FEHL=0;
function laden(){if(LADEN)return LADEN;var eig=NODE?Promise.resolve(require('./daten/fuhren.json')):root.fetch('daten/fuhren.json'+Q).then(function(r){if(!r.ok)throw new Error('fuhren '+r.status);return r.json()});
 LADEN=Promise.all([eig,MR().laden()]).then(function(r){D=r[0]});LADEN.then(null,function(){LADEN=null});return LADEN}
// Weltkern, vor jedem Tick: true = weiterrechnen. Sonst wird geladen, fertig() danach gerufen. Nach drei Fehlversuchen geht es ohne neue Fuhren weiter
function vorab(z,fertig){if(D||FEHL>2||!z.fu)return true;if(LADEN)return false;var P;try{P=laden()}catch(e){P=Promise.reject(e)}
 P.then(fertig,function(e){LADEN=null;if(++FEHL>2&&root.console)console.warn('Carts:',e);(root.setTimeout||function(f){f()})(fertig,500*FEHL)});return false}

// ── Zieher ──
function karreVon(z,id){var F=z.fu?z.fu.f:[];for(var i=0;i<F.length;i++)if(!F[i].za&&F[i].ids.indexOf(id)>=0)return F[i].nr;return 0}      // MV7a: Ochsen sind keine Gladiatoren
function weg(z,id){return karreVon(z,+id)>0}
function frei(z,id){var a=z.gla,r=a&&a.per[id],c=z.per&&PERS().finde(z.per,id),T=a&&a.ar&&a.ar.termin;if(SMH(z,id)||!r||!c||!r.g||r.g.dead||r.zustand&&r.zustand.tot||r.ruht||weg(z,id))return false;
 if(c.auf===A_FORT||c.auf===A_ARENA||T&&T.ids.indexOf(id)>=0)return false;      // A_FORT: Angriff, fremde Arena, Turnier
 return !['ang','fa'].some(function(k){var A=a[k];return A&&A.zug&&A.zug.some(function(t){return t.ids&&t.ids.indexOf(id)>=0})})}
function fortSchicken(z,ids){var P=PERS();ids.forEach(function(id){var c=P.finde(z.per,id);P.los(z.per,c);c.auf=A_FORT;P.geh(z,c,z.gla.sx,z.gla.sy);z.gla.per[id].fut=tagVon(z)});z.gla.zaehler++}
// MV7a: Ochsen zurück in den Stall, Zeit im Joch ohne das Warten am Markt
function heimHolen(z,f){if(f.za){if(OST())OST().heim(z,f.ids,f.ab>z.tick?0:Math.max(0,z.tick-f.ab-(f.ha>f.an?f.ha-f.an:0)));f.ids=[];return}var P=PERS();f.ids.forEach(function(id){var c=z.per&&P.finde(z.per,id);if(c&&c.auf===A_FORT)P.los(z.per,c);if(z.gla&&z.gla.per[id])z.gla.per[id].fut=tagVon(z)});f.ids=[];if(z.gla)z.gla.zaehler++}
// Einmal nach dem Laden (kern.js): Fehlt in einem beschädigten Stand die Fahrt, kämen Zieher und Rinder nie heim. Wer fort ist (A_FORT), aber zu keiner Fahrt, keinem Angriff und keinem anderen Einsatz
// gehört (unterwegs = gladiatoren.js), ist wieder daheim; ebenso Rinder am Karren 1 bis 5 ohne Fuhre und ohne Raubzug. Heile Stände bleiben, wie sie sind. → [Zieher, Rinder]
function fehltFahrt(z){var o=z.ost&&z.ost.t,k;if(z.per&&z.per.p.some(function(c){return c.auf===A_FORT}))return true;for(k in o)if(o[k].k>0&&o[k].k<=KARREN)return true;return false}
function heimrufen(z,unterwegs){var P=PERS(),a=z.gla,A=a&&a.ang&&a.ang.zug||[],n=[0,0],da={},nr,e;if(!a||!fehltFahrt(z))return n;
 if(z.per&&unterwegs)z.per.p.slice().forEach(function(c){if(c.auf!==A_FORT||!a.per[c.id]||unterwegs(z,c.id)||A.some(function(t){return t.ids&&t.ids.indexOf(c.id)>=0}))return;P.los(z.per,c);n[0]++});
 if(z.ost){if(z.fu)z.fu.f.forEach(function(f){if(f.za)f.ids.forEach(function(i){da['w'+i]=1})});for(nr=1;nr<=KARREN;nr++){e=raubKarre(z,nr);if(e&&e.zieher&&e.zieher.art==='ochse')e.zieher.ids.forEach(function(i){da['w'+i]=1})}
  for(nr in z.ost.t){e=z.ost.t[nr];if(e.k>0&&e.k<=KARREN&&!da[nr]){e.k=0;n[1]++}}}
 if(n[0])a.zaehler++;if(n[1])z.ost.q++;return n}
// Wer unterwegs stirbt, fehlt an der Deichsel: der Rest der Strecke dauert im Verhältnis länger
function pruefeZieher(z,f){var L=f.ids.filter(function(id){if(f.za)return !OST()||OST().lebt(z,id);var r=z.gla&&z.gla.per[id];return !!r&&!!r.g&&!r.g.dead&&!(r.zustand&&r.zustand.tot)});if(L.length===f.ids.length)return false;
 var n0=f.ids.length,bis=f.st<=WEG?f.an:f.zu,rest=Math.max(0,bis+f.vz-z.tick);f.ids=L;f.tot+=n0-L.length;
 if(f.st!==ZIEL)f.vz+=L.length?Math.ceil(rest*(n0/L.length-1)):D?D.verwaist:TAG;return true}

// ── Ladung ──
function last(w,s){var n=0;w.forEach(function(e){n+=e[1]});return n+s.length*(D?D.waffe:1)}
function standStueck(z,id){var L=z.wv?z.wv.teile:[];for(var i=0;i<L.length;i++)if(L[i].s.id===id)return i;return -1}
// Alles vom Karren nach Hause. true = leer. Lagerhaus voll (zu viele Sorten) oder Stand voll: der Rest bleibt auf dem Karren
function abladen(z,f){var L=LAG(),S=STD(),bt=f.art==='beute';f.w=f.w.filter(function(e){var x=L?L.zugang(z,e[0],e[3],e[1],e[2],f.art==='holen'?'her':bt?'ein':'zur',f.art==='holen'?{art:'k',ort:f.ort}:bt?{art:'r',ort:f.ort}:null):0;e[1]-=x;
  if(bt&&x&&z.lag){var b=z.lag.b||(z.lag.b={});b[e[0]]=Math.min(z.lag.w[e[0]][0],(b[e[0]]|0)+x)}return e[1]>0});      // MV9: Beute bleibt Beute (Fenced Goods)
 if(f.s.length&&S){if(!z.wv)z.wv=S.neu();var n=f.s.length;f.s=f.s.filter(function(p){if(z.wv.teile.length>=S.MAX)return true;z.wv.teile.push(p);return false});if(f.s.length<n)z.wv.z++}
 return !f.w.length&&!f.s.length}

// ── Straße ──
function heimKnoten(z){var N=D&&MR().nah(z);return N&&N.k>=0?N.k:-1}
function strecke(z,von,nach){var S=RS();if(!S||!S.netzWeltkern(z))return null;var d=S.dauer(von,nach,1);return d&&d.p===1?d:null}      // Karren fahren nie auf Pfaden
function meile(z,k){var P=RS().netz().pkt;return MR().meile(z,P[k*2],P[k*2+1],1)}
function lebt(z,f){var g=z.rei;return f.ri>=0&&!!g&&g.ep===f.ep&&f.ri<g.hoch&&g.kenn[f.ri]===f.rk&&!!(g.info[f.ri]&EK_BIT)&&g.wer[f.ri]>0}
// MV7a: Zeit mit Ochsen (tf Promille gegen vier Menschen)
function zt(f,t){return f.za?Math.max(1,Math.ceil(t*1000/f.tf)):t}
function reise(z,f,von,nach,ab,wer){f.ri=-1;f.rk=0;f.ep=0;f.sk=0;if(!z.rei)return;var i=RS().anlegen(z,von,nach,1,ab,wer,false,EK_BIT);if(i<0)return;f.ri=i;f.rk=z.rei.kenn[i];f.ep=z.rei.ep}
// Ankunft folgt der echten Reise, sobald sie ihre Route hat; ist sie vorbei oder ausgefallen, gilt die zuletzt bekannte Zeit
function folgen(z,f,feld){if(f.ri<0)return;if(lebt(z,f)){var S=RS(),s=S._stand(z.rei,f.ri);
  if(f.za&&!f.sk&&s>=S.WARTET){if(s===S.WARTET){var g=z.rei;g.an[f.ri]=g.ab[f.ri]+zt(f,g.an[f.ri]-g.ab[f.ri]);f.sk=1}      // MV7a: Ochsengespann fährt im Verhältnis schneller
   else{S.abbrechen(z,f.ri);f.ri=-1;f.rk=0;f.ep=0;return}}      // Route kam erst nach der Abfahrt: ohne Reise, nach der eigenen Zeit
  if(s>=S.WARTET)f[feld]=z.rei.an[f.ri];return}f.ri=-1;f.rk=0;f.ep=0}
function heimfahrt(z,f,von,ab){var d=strecke(z,von,f.nk);f.st=RUECK;f.vz=0;f.um=0;f.ha=ab;f.zu=ab+(d?zt(f,d.t+meile(z,f.nk)):f.weg);reise(z,f,von,f.nk,ab,HEIM);z.fu.z++}
function umkehren(z,f){var S=RS(),L=lebt(z,f)?S.lage(z,f.ri,z.tick):null;f.gr=3;
 if(L&&L.d>0){f.uk=L.nach;f.um=z.tick+Math.max(1,Math.ceil(L.d*(1000-L.teil)/1000))}      // bis zum nächsten Ort der Straße, dort drehen
 else{if(lebt(z,f))S.abbrechen(z,f.ri);f.ri=-1;f.st=RUECK;f.ha=z.tick;f.zu=z.tick+Math.max(1,z.tick-f.ab);f.vz=0}z.fu.z++}

// ── Befehle ──
function okL(e){return !!e&&typeof e==='object'&&(e.stueck!=null?txt(e.stueck,60)&&e.id==null:txt(e.id,40)&&G(e.m,1,MAXM))}
var ARTEN={
 fuhreLos:function(w){if(!w||typeof w!=='object'||!G(w.karre,1,KARREN)||!G(w.ort,0,65535)||['bringen','holen','beute'].indexOf(w.art)<0)return false;var Z=w.zieher;
  if(!Z||typeof Z!=='object'||(Z.art!=='mensch'&&Z.art!=='ochse')||!Array.isArray(Z.ids)||Z.ids.length<1||Z.ids.length>MAXZ||!Z.ids.every(function(i,j){return G(i,1,M31)&&Z.ids.indexOf(i)===j}))return false;
  if(w.art==='beute')return Array.isArray(w.ladung)&&!w.ladung.length&&!!BZ()&&BZ().okZiel(w.bz)&&w.bz.k===w.ort;      // MV9
  if(!Array.isArray(w.ladung)||!w.ladung.length||w.ladung.length>MAXL+MAXS||!w.ladung.every(okL))return false;var da={},n=0;
  return w.ladung.every(function(e){var k=e.stueck!=null?'s:'+e.stueck:'w:'+e.id;if(e.stueck==null)n++;if(da[k])return false;return da[k]=true})&&n<=MAXL},
 fuhreZurueck:function(w){return !!w&&G(w.karre,1,KARREN)},
 fuhreMarkt:function(w){return !!w&&G(w.nr,1,KARREN)&&G(w.q,1,M31)&&(w.wf==null||G(w.wf,0,100000))&&Array.isArray(w.l)&&w.l.length<=MAXL&&w.l.every(function(e){return Array.isArray(e)&&e.length===3&&txt(e[0],40)&&G(e[1],0,MAXM)&&G(e[2],0,MAXG)})}};
function karre(z,nr){var F=z.fu?z.fu.f:[];for(var i=0;i<F.length;i++)if(F[i].nr===nr)return F[i];return null}
function melde(z,art,nr,grund){var u=z.fu;u.meld={n:((u.meld&&u.meld.n)|0)+1,tick:z.tick,art:art,karre:nr,ok:grund?0:1,grund:grund};u.z++}
function befehl(z,art,w){if(!ARTEN[art]||!ARTEN[art](w))return;if(!z.fu){if(art!=='fuhreLos')return;z.fu=neu()}
 if(!D&&FEHL<=2){if(z.fu.wart.length<MAX_WART)z.fu.wart.push([art,kopie(w)]);return}ausfuehren(z,art,w)}      // Daten noch unterwegs: gilt mit dem nächsten Tick (vorab hält die Weltuhr so lange an)
function ausfuehren(z,art,w){
 if(art==='fuhreLos')melde(z,art,w.karre,los(z,w));
 else if(art==='fuhreZurueck')melde(z,art,w.karre,zurueck(z,w.karre));
 else markt(z,w)}
// Warum geht es nicht? '' = fährt. Erst alles prüfen, dann alles auf einmal umbuchen
function los(z,w){if(AUS)return 'off';if(!D)return 'not_ready';var bt=w.art==='beute';if(bt&&BZ().AUS)return 'off';      // MV9
 if(!z.gla||!z.gla.platz||!z.per)return 'no_ludus';if(karre(z,w.karre)||raubKarre(z,w.karre))return 'busy';
 var ids=w.zieher.ids,ox=w.zieher.art==='ochse',T=null,g0='';
 if(ox){var O=OST();if(!O||O.AUS)return 'later';if(ids.length>2)return 'too_many';ids.some(function(id){return !!(g0=O.frei(z,id))});if(g0)return g0;      // MV7a: ein oder zwei Rinder aus dem Stall
  T=O.team(z,ids);if(!T)return 'gone';if(!T.tf)return 'too_weak'}
 else{if(ids.length>D.zieher)return 'too_many';if(!ids.every(function(id){return frei(z,id)}))return 'nobody'}
 var W=w.ladung.filter(function(e){return e.stueck==null}),S=w.ladung.filter(function(e){return e.stueck!=null}),hol=w.art==='holen',L=z.lag;
 if(hol&&(S.length||W.some(function(e){return D.nie.indexOf(e.id)>=0})))return 'not_for_sale';
 var n=S.length*D.waffe;W.forEach(function(e){n+=e.m});var cap=ox?T.last:ids.length*D.jeKopf;if(n>cap)return 'heavy';
 if(bt&&!BZ().rest(z.fu.bz,w.bz,z.tick).length)return 'nothing_left';      // MV9: eigene Karren haben schon alles geholt
 if(!hol&&!bt&&(W.some(function(e){return !L||!L.w[e.id]||LAG().frei(z,e.id)<e.m})||S.some(function(e){return standStueck(z,e.stueck)<0})))return 'missing';
 var k=heimKnoten(z);if(k<0)return 'no_town';if(w.ort>=RS().netz().nO)return 'no_place';if(MR().haelt(z,k,w.ort,tagVon(z)))return 'blocked';
 var d=strecke(z,k,w.ort);if(!d)return 'no_road';var m=meile(z,k),zf={za:ox?1:0,tf:ox?T.tf:1000},wg=zt(zf,d.t+m);if(wg>D.weit)return 'too_far';var O=MR().ortVon(z,w.ort);if(!O)return 'no_place';
 // ab hier geht alles
 var u=z.fu,f={nr:w.karre,q:u.q++,art:w.art,k:w.ort,ort:O.name,nk:k,ids:ids.slice(),n0:ids.length,tot:0,st:LAEDT,w:[],s:[],wu:hol?W.map(function(e){return[e.id,e.m]}):[],los:z.tick,ab:z.tick+D.laden,an:0,ha:0,zu:0,weg:wg,vz:0,um:0,uk:0,gold:0,gr:0,ri:-1,rk:0,ep:0,za:zf.za,tf:zf.tf,sk:0};if(bt){f.bz=BZ().kopieZiel(w.bz);f.cap=cap}
 if(!hol){W.forEach(function(e){var x=LAG().abgang(z,e.id,e.m);f.w.push([e.id,e.m,x[0],x[1]])});S.forEach(function(e){f.s.push(z.wv.teile.splice(standStueck(z,e.stueck),1)[0])});if(S.length)z.wv.z++}
 f.an=f.ab+f.weg;f.zu=f.an+D.aufenthalt+f.weg;u.f.push(f);u.f.sort(function(a,b){return a.nr-b.nr});if(ox)OST().los(z,ids,w.karre);else fortSchicken(z,ids);reise(z,f,k,w.ort,f.ab,HIN);u.zahl.los++;return ''}
function zurueck(z,nr){var f=karre(z,nr);if(!f)return 'not_out';if(f.st>=ZIEL||f.um||f.uk)return 'too_late';
 if(f.st===LAEDT){if(wartetRoute(z,f)){f.uk=1;z.fu.z++}else abbruch(z,f)}else if(wartetRoute(z,f))return 'not_yet';else umkehren(z,f);return ''}
function wartetRoute(z,f){return lebt(z,f)&&RS()._stand(z.rei,f.ri)===RS().ROUTE}
// Noch beim Beladen abgesagt: alles zurück an seinen Platz (f.uk = 1: sobald die Reise ihre Route hat, vorher lässt sie sich nicht streichen)
function abbruch(z,f){if(lebt(z,f))RS().abbrechen(z,f.ri);f.ri=-1;f.uk=0;f.gr=3;f.st=RUECK;f.ha=f.zu=z.tick;f.vz=0;fertig(z,f)}

// ── Am Ziel ──
// Antwort des Marktkerns: l = [[Ware, Menge, Gold]] wirklich gehandelt, wf = Waffenpreis des Orts in Promille. Gilt genau einmal
function markt(z,w){var f=karre(z,w.nr),u=z.fu;if(!f||f.q!==w.q||f.st!==ZIEL)return;var g=0;if(f.art==='beute'){heimfahrt(z,f,f.k,Math.max(z.tick,f.an+(D?D.aufenthalt:0)));return}      /* MV9: Markt weiß Bescheid */if(!z.bau&&BAU())z.bau=BAU().neu();if(!z.bau)return;
 if(f.art==='bringen'){
  w.l.forEach(function(e){f.w.forEach(function(x){if(x[0]!==e[0]||!(e[1]>0)||!x[1])return;var m=Math.min(x[1],e[1]);g+=m===e[1]?e[2]:Math.floor(e[2]*m/e[1]);x[2]-=m===x[1]?x[2]:Math.round(x[2]*m/x[1]);x[1]-=m;u.zahl.vk+=m})});f.w=f.w.filter(function(x){return x[1]>0});
  if(w.wf>0&&f.s.length&&STD()&&D){var p=Math.min(D.waffenMax,D.waffenPct*w.wf/1000);f.s.forEach(function(x){g+=STD().zahl(x.s,p,false)});u.zahl.vk+=f.s.length;f.s=[]}
  z.bau.gold+=g;u.zahl.gold+=g;f.gold+=g}
 else{w.l.forEach(function(e){var i=-1;f.wu.forEach(function(x,j){if(x[0]===e[0])i=j});if(i<0||!(e[1]>0))return;var m=Math.min(e[1],f.wu[i][1]),k=m===e[1]?e[2]:Math.ceil(e[2]*m/e[1]),kasse=Math.max(0,z.bau.gold|0);
   if(k>kasse){var m2=Math.floor(m*kasse/k);k=m2?Math.ceil(k*m2/m):0;m=m2}if(!m)return;f.wu.splice(i,1);z.bau.gold-=k;g+=k;f.w.push([e[0],m,k,LAG().huebsch(e[0]).slice(0,40)]);u.zahl.ek+=m});f.gold-=g;u.zahl.aus+=g}
 if(g)z.bau.zaehler++;heimfahrt(z,f,f.k,Math.max(z.tick,f.an+(D?D.aufenthalt:0)))}
function ankommen(z,f){f.an=z.tick;f.st=ZIEL;f.ri=-1;if(MR().haelt&&D&&MR().haelt(z,f.nk,f.k,tagVon(z))){f.gr=1;heimfahrt(z,f,f.k,z.tick)}
 else if(f.art==='beute'){var L=BZ().nehmen(z.fu,f,z.tick,f.cap,function(id){return LAG().huebsch(id)});f.w=L;if(!L.length){f.gr=4;heimfahrt(z,f,f.k,z.tick+(D?D.aufenthalt:0))}}      // MV9: ausräumen, was passt; der Hauptkern meldet es dem Markt
 else if(f.art==='bringen'&&MGR())MGR().liefern(z,f);z.fu.z++}      // MV8: Bestellungen nehmen zuerst, was ihnen zusteht
// Daheim: Zieher frei, Karren leer räumen; erst dann ist er wieder zu haben
function fertig(z,f){var u=z.fu;if(f.ids.length)heimHolen(z,f);if(!abladen(z,f)){if(!f.voll){f.voll=1;u.z++}return}
 u.f.splice(u.f.indexOf(f),1);u.zahl.heim++;u.log.unshift({tag:tagVon(z),karre:f.nr,art:f.art,ort:f.k,name:f.ort,gold:f.gold,grund:GRUND[f.gr],tot:f.tot});if(u.log.length>MAX_LOG)u.log.pop();u.z++}

// ── Weltkern, je Tick (kern.js): alle 20 Ticks ein Blick auf die Karren ──
function schritt(z){var u=z.fu;if(u.wart.length&&(D||FEHL>2)){var L=u.wart;u.wart=[];L.forEach(function(b){ausfuehren(z,b[0],b[1])})}
 if(z.tick%20||!u.f.length)return;u.f.slice().forEach(function(f){if(f.ids.length&&pruefeZieher(z,f))u.z++;
  if(f.st===LAEDT){folgen(z,f,'an');if(f.uk&&!wartetRoute(z,f))abbruch(z,f);else if(z.tick>=f.ab){f.st=WEG;u.z++}}
  else if(f.st===WEG){folgen(z,f,'an');if(f.um&&z.tick>=f.um&&z.tick<f.an){if(lebt(z,f))RS().abbrechen(z,f.ri);heimfahrt(z,f,f.uk,z.tick)}else if(z.tick>=f.an+f.vz&&f.ri<0){if(f.um){f.an=z.tick;heimfahrt(z,f,f.k,z.tick)}else ankommen(z,f)}}
  else if(f.st===ZIEL){if(z.tick>=f.an+(D?D.warten:6000)){if(f.art!=='beute')f.gr=2;heimfahrt(z,f,f.k,z.tick)}}
  else{folgen(z,f,'zu');if(z.tick>=f.zu+f.vz&&f.ri<0)fertig(z,f)}})}

// ── Auskunft ──
function ladungKurz(f){var H=function(id){return LAG().huebsch(id)};return f.w.map(function(e){return{id:e[0],name:e[3],m:e[1]}}).concat(f.s.map(function(p){return{stueck:p.s.id,def:p.s.def,q:p.s.q|0,name:p.s.story&&p.s.story.name||''}}),
 f.st<RUECK?f.wu.map(function(e){return{id:e[0],name:H(e[0]),m:e[1],wunsch:1}}):[])}
// Fünf Einträge, einer je Karren. an und zurueck mit Verspätung, ab = Abfahrt, gold = Erlös (minus = ausgegeben)
function fuhren(z){var R=[];for(var nr=1;nr<=KARREN;nr++){var f=z&&karre(z,nr);if(!f){R.push(raubKarre(z,nr)||{nr:nr,stand:FREI,art:'',ort:-1,ortName:'',ladung:[],zieher:null,ab:0,an:0,zurueck:0,gold:0,grund:'',tot:0,voll:0,platz:-1,kenn:0});continue}
  var A=D?D.aufenthalt:0,hin=f.st<ZIEL,an=f.an+(hin?f.vz:0);
  R.push({nr:nr,stand:f.st,art:f.art,ort:f.k,ortName:f.ort,ladung:ladungKurz(f),zieher:{art:f.za?'ochse':'mensch',ids:f.ids.slice(),namen:f.ids.map(function(id){if(f.za)return OST()?OST().name(z,id):'?';var r=z.gla&&z.gla.per[id];return String(r&&r.g&&r.g.name||'?').slice(0,60)})},tempo:f.tf||1000,
   ab:f.ab,an:an,zurueck:f.st===RUECK?f.zu+f.vz:f.um?f.um+Math.max(1,f.um-f.ab):an+A+f.weg,gold:f.gold,grund:GRUND[f.gr],tot:f.tot,voll:f.voll?1:0,platz:lebt(z,f)?f.ri:-1,kenn:f.rk,bz:f.bz?{art:f.bz.art,id:f.bz.id,name:f.bz.name,platz:f.cap|0}:null})}return R}
// Ziele für MV5: Orte ringsum, zu denen ein Karren fahren kann, nächste zuerst. t = Ticks in eine Richtung, offen 0 = gesperrt oder Fehde
var ZL=null;
function ziele(z){if(AUS||!D||!z)return[];var N=MR().nah(z);if(!N||N.k<0)return[];if(!ZL||ZL.key!==N.key){var L=[],m=meile(z,N.k);N.L.forEach(function(e){var d=strecke(z,N.k,e[0]);if(d&&d.t+m<=D.weit)L.push({ort:e[0],t:d.t+m})});
  L.sort(function(a,b){return a.t-b.t||a.ort-b.ort});L=L.slice(0,D.ziele);L.forEach(function(e){var O=MR().ortVon(z,e.ort);e.name=O?O.name:'?'});ZL={key:N.key,L:L}}
 var t=tagVon(z);return ZL.L.map(function(e){return{ort:e.ort,name:e.name,t:e.t,offen:MR().haelt(z,N.k,e.ort,t)?0:1}})}
function grenzen(){return D?{karren:KARREN,zieher:D.zieher,jeKopf:D.jeKopf,waffe:D.waffe,nie:D.nie.slice(),ochsen:2}:null}      // MV7a: ein oder zwei Rinder je Karren
function reisen(z){var L=[];if(z.fu)z.fu.f.forEach(function(f){if(lebt(z,f))L.push(f.ri)});return L}
function verkehr(z,i,kenn){var F=z.fu?z.fu.f:[];for(var j=0;j<F.length;j++)if(F[j].ri===i&&F[j].rk===kenn&&lebt(z,F[j]))return fuhren(z)[F[j].nr-1];return null}
// Kurze Meldung an den Hauptkern, nur bei Änderung (z). frage = Karren, die am Ziel auf den Markt warten
function meld(z){var u=z.fu;if(!u)return null;return{z:u.z,n:u.f.length,max:KARREN,q:u.meld,f:fuhren(z),log:kopie(u.log),zahl:kopie(u.zahl),bz:u.bz&&BZ()?BZ().meld(u,z.tick):null,      // MV9
 frage:u.f.filter(function(f){return f.st===ZIEL&&(f.art!=='beute'||f.w.length)}).map(function(f){return{nr:f.nr,q:f.q,ort:f.k,art:f.art,l:f.art==='holen'?f.wu.map(function(e){return e.slice()}):f.w.map(function(e){return[e[0],e[1]]}),waffen:f.s.length,kasse:Math.max(0,z.bau?z.bau.gold|0:0)}})}}

// ── Hauptkern: den Marktkern handeln lassen. Läuft je Ankunft (q) nur einmal; antwortet er noch nicht, alle zwei Sekunden neu ──
var LM=null,LK=null,IM_GANG={},ERG={},UHR=0;
function bedienen(m,kern){LM=m;LK=kern;lauf()}
function lauf(){if(LM)(LM.frage||[]).forEach(function(q){if(IM_GANG[q.q])return;IM_GANG[q.q]=1;handeln(q).then(function(e){if(e&&LK){LK.befehl('fuhreMarkt',e);delete ERG[q.q]}else{delete IM_GANG[q.q];spaeter()}},function(){delete IM_GANG[q.q];spaeter()})})}
function spaeter(){if(UHR)return;UHR=root.setTimeout(function(){UHR=0;lauf()},2000)}
function hebel(o){var S=root.AT3SPIEL,K=S&&S.karte&&S.karte();if(!K||!K.hebel)return Promise.resolve(null);
 return Promise.race([K.hebel(o),new Promise(function(ok){root.setTimeout(function(){ok(null)},10000)})]).then(function(a){return a?{heb:a.heb||null}:null})}
// Was schon gehandelt ist, steht in ERG: bricht es mittendrin ab, wird beim nächsten Versuch nichts zweimal verkauft
function handeln(q){if(q.art==='beute')return beuteMarkt(q);var E=ERG[q.q]||(ERG[q.q]={w:{},wf:null}),kasse=q.kasse;
 return hebel({op:'info',k:q.ort}).then(function(a){if(!a||!a.heb)return null;      // Marktkern rechnet noch
  var P=Promise.resolve(true);q.l.forEach(function(e){P=P.then(function(ok){if(!ok)return false;if(E.w[e[0]]){kasse-=E.w[e[0]][1];return true}
    var o=q.art==='holen'?{op:'kauf',k:q.ort,w:e[0],m:e[1],gmax:Math.max(0,kasse)}:{op:'verkauf',k:q.ort,w:e[0],m:e[1]};
    return hebel(o).then(function(b){if(!b)return false;var h=b.heb;E.w[e[0]]=h&&h.m>0?[Math.floor(h.m),Math.floor(h.gold)]:[0,0];if(q.art==='holen')kasse-=E.w[e[0]][1];return true})})});
  if(q.waffen)P=P.then(function(ok){if(!ok)return false;if(E.wf!=null)return true;return hebel({op:'dazu',k:q.ort,w:'gladius',m:q.waffen}).then(function(b){if(!b)return false;E.wf=b.heb?Math.max(0,Math.round((b.heb.p+b.heb.ziel)*500)):0;return true})});
  return P.then(function(ok){return ok?{nr:q.nr,q:q.q,l:q.l.map(function(e){return[e[0],E.w[e[0]][0],E.w[e[0]][1]]}),wf:E.wf||0}:null})})}

// MV9: Die Beute fehlt auch im Markt des Orts (wie der Überfall am Außenposten, marktkern.js sabotage weg). Ohne Marktkern fährt der Karren trotzdem heim
function beuteMarkt(q){var S=root.AT3SPIEL,K=S&&S.karte&&S.karte(),ack={nr:q.nr,q:q.q,l:q.l.map(function(e){return[e[0],e[1],0]}),wf:0};
 if(!K||!K.sabotage)return Promise.resolve(ack);return Promise.race([Promise.resolve(K.sabotage(q.ort,[{weg:q.l.map(function(e){return[e[0],e[1]]})}])),new Promise(function(ok){root.setTimeout(ok,10000)})]).then(function(){return ack},function(){return ack})}

// ── Fingerabdruck und Spielstand ──
function txF(f,s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);f(h|0)}
var ZF=['nr','q','k','nk','n0','tot','st','los','ab','an','ha','zu','weg','vz','um','uk','gr','ri','rk','ep'];
function abdruck(u,f){f(-7702);f(u.q);f(u.f.length);u.f.forEach(function(x){ZF.forEach(function(k){f(x[k])});f(x.gold);txF(f,x.art);x.ids.forEach(f);f(x.w.length);x.w.forEach(function(e){txF(f,e[0]);f(e[1]);f(e[2])});f(x.s.length);x.s.forEach(function(p){txF(f,p.s.id)});
  x.wu.forEach(function(e){txF(f,e[0]);f(e[1])});if(x.za){f(-7703);f(x.tf);f(x.sk)}if(x.bz){f(-7708);txF(f,BZ().schluessel(x.bz));f(x.cap|0)}});if(u.bz&&BZ())BZ().abdruck(u.bz,f);f(u.wart.length);f(u.zahl.los);f(u.zahl.heim);f(u.zahl.vk);f(u.zahl.gold);f(u.zahl.ek);f(u.zahl.aus)}
function stand(u){var s=kopie({format:STAND,q:u.q,f:u.f,wart:u.wart,log:u.log,zahl:u.zahl});if(u.bz&&BZ())s.bz=BZ().stand(u.bz);return s}
function okW(e){return Array.isArray(e)&&e.length===4&&txt(e[0],40)&&G(e[1],1,MAXM)&&G(e[2],0,MAXG)&&txt(e[3],40)}
function okS(p){return !!p&&!!p.s&&txt(p.s.id,60)&&txt(p.s.kind,20)&&txt(p.s.def,40)&&G(p.preis,1,M31)&&G(p.seit,0,M31)}
// Kaputtes fällt einzeln weg. Ist nur die Fahrt unlesbar, kommt der Karren mit allem, was lesbar ist, sofort heim
function ausStand(d){if(!d||d.format!==STAND||!Array.isArray(d.f))return null;var u=neu(),da={},st={};u.q=G(d.q,1,M31)?d.q:1;
 d.f.forEach(function(x){if(!x||!G(x.nr,1,KARREN)||da[x.nr])return;da[x.nr]=1;var gut=ZF.every(function(k){return G(x[k],-1,M31)})&&x.st>=LAEDT&&x.st<=RUECK&&x.gr>=0&&x.gr<GRUND.length&&(x.art==='bringen'||x.art==='holen'||x.art==='beute'&&!!BZ()&&BZ().okZiel(x.bz))&&G(x.gold,-M31,M31),f={};
  ZF.forEach(function(k){f[k]=gut?x[k]:0});f.nr=x.nr;f.art=x.art==='holen'?'holen':x.art==='beute'&&gut?'beute':'bringen';if(f.art==='beute'){f.bz=BZ().kopieZiel(x.bz);f.cap=G(x.cap,0,MAXM)?x.cap:0}      /* MV9; unlesbare Beutefahrt kommt als gewöhnliche heim */f.ort=String(x.ort||'?').slice(0,80);f.gold=G(x.gold,-M31,M31)?x.gold:0;if(x.voll)f.voll=1;if(!gut){f.st=RUECK;f.ri=-1}
  f.za=x.za===1?1:0;f.tf=f.za&&G(x.tf,1,100000)?x.tf:1000;f.sk=x.sk===1?1:0;      // MV7a: ohne Feld (alte Stände) ziehen Menschen
  f.ids=Array.isArray(x.ids)?x.ids.filter(function(i,j){return G(i,1,M31)&&x.ids.indexOf(i)===j}).slice(0,MAXZ):[];f.w=Array.isArray(x.w)?x.w.filter(okW).map(function(e){return e.slice()}):[];
  f.s=Array.isArray(x.s)?x.s.filter(function(p){if(!okS(p)||st[p.s.id])return false;return st[p.s.id]=true}).map(kopie):[];f.wu=Array.isArray(x.wu)?x.wu.filter(function(e){return Array.isArray(e)&&txt(e[0],40)&&G(e[1],1,MAXM)}).map(function(e){return[e[0],e[1]]}):[];
  u.q=Math.max(u.q,f.q+1);u.f.push(f)});
 if(Array.isArray(d.wart))d.wart.slice(0,MAX_WART).forEach(function(b){if(Array.isArray(b)&&ARTEN[b[0]]&&ARTEN[b[0]](b[1]))u.wart.push([b[0],kopie(b[1])])});
 if(Array.isArray(d.log))u.log=kopie(d.log.slice(0,MAX_LOG));if(d.bz&&BZ()){var b=BZ().ausStand(d.bz);if(b)u.bz=b}      /* MV9 */if(d.zahl)for(var k in u.zahl)if(G(d.zahl[k],0,9e15))u.zahl[k]=d.zahl[k];return u}

var FU={KARREN:KARREN,ARTEN:ARTEN,neu:neu,laden:laden,vorab:vorab,befehl:befehl,schritt:schritt,fuhren:fuhren,ziele:ziele,grenzen:grenzen,meld:meld,weg:weg,heimrufen:heimrufen,karreVon:karreVon,frei:frei,reisen:reisen,verkehr:verkehr,bedienen:bedienen,handeln:handeln,last:last,
 abdruck:abdruck,stand:stand,ausStand:ausStand,daten:function(){return D},get AUS(){return AUS},aus:function(v){AUS=!!v}};
if(NODE)module.exports=FU;else root.AT3FUHREN=FU;
})(typeof self!=='undefined'?self:this);
