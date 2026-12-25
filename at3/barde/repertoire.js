// WAS DIE DATEI TUT: Das eigene Liederbuch der Skeleton Crew (AT3 Schritt BD10, BARDE_FAHRPLAN.md): fertige Lieder über Lanista, Freiheit, Hunger, Schlaf und den Pfahl, verteilt auf T (Tullius), G (Gluttonius), D (Dormius). Reine Rechnung, auch in Node.
// lied(id, seed, lage?) → wie AT3DICHTER.lied, dazu id, thema, ernst und je Zeile wer:['T','G','D'], art:'solo'|'ruf'|'zusammen' (ruf = antwortet dem Sänger davor). Nur mit lage kommt manchmal ein Einschub dazu, seine Kennung steht in paare. Unbekannte id → null.
// waehle(lage, seed) → id oder null. lage = {gold, serie, gefallen, abend, zuletzt:[id, das neueste am Ende]}, alles freiwillig: was fehlt, wird nicht behauptet. Fremde Kennungen in zuletzt zählen nicht mit.
//   Die letzten fünf verschiedenen eigenen Lieder sind gesperrt, länger nicht gesungene kommen eher. Freiwillig dazu: sk (Totenköpfe des letzten Kampfs), rekrut, frau (die Gefallene ist eine Frau), paare ([zuletzt gesungene Einschübe]), stimmen: 1|2|3 (Besetzung, wenn eine frei ist). BD9: ruhe (so viele der letzten eigenen Lieder sind gesperrt statt SPERRE), bunt (seltene Lieder zählen immer und halb so viel wie gewöhnliche, sonst kämen sie zu dritt kaum dran; Abendlieder am Abend deutlich zuerst), ohne ([id], die nicht drankommen).
// besetze(lied, wer) → Kopie mit wer und art; wer = 'TGD' oder ['T','G']. Kampflied: Strophe der Erste (Tullius, wenn er dabei ist), zweite Strophe mit Zwischenruf der anderen, Refrain gemeinsam. Eigenes Lied: Zeilen eines Fehlenden (schläft) übernimmt der Erste. Der Wortlaut ändert sich nie.
// kampfshanty(lied, meldung, seed, immer?) → Shanty über genau diesen Kampf oder null. lied = AT3DICHTER.lied(meldung, …): seine vier Tatsachenzeilen bleiben Wort für Wort (Tullius ruft, die anderen antworten), dazu Seemannsgarn und Refrain zu dritt.
//   Ohne immer nur bei etwa jedem fünften Kampf, sonst null; nie bei Trauerliedern (eigener Toter im Mittelpunkt) und Ereignissen ohne Kampf. Sieg und Unentschieden flott (seemann), Niederlage betrunken (seemann-blau). Gleicher Seed, gleiche Meldung, gleiches Lied.
// kampflied(lied, meldung, seed, zuletzt) → Lied über diese Meldung in einem besonderen Stil oder null (dann besetze). Entscheidet als einzige Stelle, wer drankommt, damit sich nie zwei um denselben Kampf streiten.
//   Neuer Stil: Eintrag in KAMPFSTILE mit teil (wie viele von 24 Meldungen, auch 0 je nach Meldung) und mach; eigene Datei in MODULE, dann lädt lade() sie mit. Neue hinten anfügen, dann bleibt jede bisherige Wahl gleich. Frei sind noch 11 von 24, nach einem eigenen Toten 6.
//   Shanty 4 von 24 (nur Kämpfe ohne Trauer), Latein (BD19, kampflatein.js) 3 von 24, Grabinschrift 6 von 24, Techno (BD16, kampftechno.js) nur 1 von 24 (Thomas, 22.12.2026: ganz selten), nie bei Trauer oder eigenem Toten, Mönchsgesang (BD18a, kampfchoral.js) 4 von 24, nach einem eigenen Toten 8 (Totenmesse), Hip-Hop (BD17, kampfrap.js) 1 von 24, nie bei Trauer oder eigenem Toten. zuletzt = [{stil, melodie, paare}], das neueste am Ende.
// wechsel(lied, seed, immer?) → Kopie mit den Ersatzinstrumenten (Melodie im Klangstil spielleute oder, seit BD21, notmusik) oder null; ohne immer etwa jedes sechste Lied. Der Wortlaut bleibt. Shantys und Lieder, die schon wechseln, geben null.
// liste() → [{id, titel, thema, melodie, wer:[…], bed, ernst}] für Liederbuch und Regie. teil und reim wie in dichter.js, silben auf den Schlägen 0 bis 6, immer 2 Takte. Tempo je Melodie wie melodien.json; freiheit und wiege kommen mit BD12.
// Texte: sprache/barde-repertoire-en.json, im Browser zuerst texte(json) oder lade(). Lied: bed (Bedingungen), ein (Zeile, vor der ein Einschub stehen darf), kehr (Nummer des Refrainpaars oder Liste davon, sonst das letzte), selten (kommt nur ab und zu dran, höchstens ein Viertel so oft wie ein gewöhnliches Lied, mit 2 noch seltener), takt (je Zeile die Schläge der Silben, auch gebrochen), ereignis (kommt nur als Zufallsereignis aus auftritt.js, nie über waehle), ernst (kein Witz dazwischen, nur Einschübe für Gefallene).
// Freie Lieder (frei, Techno, Rock, Punk, Heavy Metal und Death Metal mit Melodie wild-…): z = [wer, Zeile, teil, reim], beliebig lange Zeilen, eigene Schlagzahl, Noten und Ablauf in wild.json, nie ein Einschub. waehle nimmt sie selten: jedes SELTEN-te Mal, nur wenn alle drei singen dürfen und keines in zuletzt steht.
// Raps (rap = Beat und Ablauf für kampfrap.js, Melodie rap-…): frei wie oben, z = [wer, Zeile mit * und -, teil, reim, Takt der ersten Eins, fx]. Ohne kampfrap.js oder mit ?bd17=0 stehen sie nicht im Liederbuch.
// Ausgeschriebene mehrstimmige Lieder (BD22 bis BD24, Melodie satz-…): satz = Länge jeder Zeile in Viertelschlägen, beliebig viele Silben je Zeile, Noten in satz.json, nie ein Einschub, nie andere Instrumente. spieler = was sie dabei in den Händen haben, für L4BARDETRIO.spielt (fehlt: die gewohnten).
//   Englische Sätze (Melodie satz-synth-… und satz-reggae-…) haben keinen Sinn darunter, dafür laut am Lied: Lautschrift für Wörter, die Astra nicht kennt.
// singt = höchstens so viele Schläge verteilen sich die Silben ohne Ton (der Rest der Zeile gehört dem Wolf aus „Brother Wolf“).
// Nordische Lieder (Melodie satz-nord-…) und Geisterballaden (satz-geist-…): dasselbe auf Englisch, also ohne Trennung und Sinn je Zeile; mehrsilbige Wörter stehen in silben.
// Lateinische Zeile: [wer, Text, Trennung mit betonten Silben groß, englischer Sinn], im Lied dann laut (Lautschrift je Wort für den Gesang) und sinn.
// Ereignis (ereignis, BD25, coldballad): waehle nimmt es nie, auftritt.js entscheidet selbst, wann es drankommt. ab = Schlag, an dem jede Zeile beginnt (sonst Zeile an Zeile), für auftritt.js ohne Ton. wer darf dann 'M' (Doktor Hirnhammer) sein, tanz = [[Schlag, Figur], …] für L4DOKTANZ.
// nickt = [Zeile, Zeile]: in diesen Zeilen schläft Dormius sichtbar (BD21, der Dudelsack jault dazu aus), auftritt.js lässt ihn dafür keinen Einsatz verschlafen.
// Bedingungen: leer (gold ≤ 0 wie barde.js), reich (gold ab REICH), serie (≥ 3), pech (≤ −3), gefallen, mann, schwer (sk ab 4), rekrut, abend; ! davor = darf nicht gelten.
// Notausschalter ?bd21=0: ohne die vier Lieder aus BD21 (bd21 am Lied) und ohne ihre Instrumente beim Wechseln.
// Notausschalter ?bd=0, ?bd10=0: lied und waehle geben null, besetze gibt das Lied unverändert zurück.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&!!module.exports,TX=null,LADT=null,SPERRE=5,SELTEN=25,REICH=5000,MAXZEILEN=10,BPM={spott:112,marsch:120,klage:100,trauer:88,freiheit:88,wiege:88,tausch:130,vinum:138,quid:112,via:88,seemann:152,'seemann-blau':106,'see-helm':146,'see-wal':150,'see-nixe':108,'see-muschel':108,'see-tau':120,vogel:118,bowlblues:144,poleswing:168,sausagetango:122,'ballade-cold':76,blase:118,maul:116,fidel:108,wunsch:114,western:86,choral:72,'choral-loeffel':74,'choral-gebote':90,'choral-fasten':88,'choral-wunder':88,'choral-beichte':90,'satz-luna':111,'satz-vox':69,'satz-cras':132,'satz-synth-torchlight':104,'satz-nord-wolves':88,'satz-nord-brother':92,'satz-geist-lantern':102,'satz-reggae-nohurry':76},ALLE=['T','G','D'];
function aus(){return /[?&]bd(10)?=0(?![0-9])/.test(root.location&&root.location.search||'')}
function texte(t){if(!t||!t.lieder||!t.einschuebe||!t.silben)throw new Error('barde-repertoire-en.json passt nicht');TX=t;return t}
// Dateien der Kampfstile: lädt lade() mit, fehlt eine, gibt es nur diesen Stil nicht
var MODULE=[['kampflatein.js','AT3KAMPFLATEIN'],['kampftechno.js','AT3KAMPFTECHNO'],['kampfchoral.js','AT3KAMPFCHORAL'],['kampfrap.js','AT3KAMPFRAP']],SKRIPT=root.document&&root.document.currentScript&&root.document.currentScript.src||'';
function modul(n,g,basis){return(root[g]?Promise.resolve():new Promise(function(ok,no){if(!SKRIPT)return no(new Error(n));var s=root.document.createElement('script');s.src=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+n+(SKRIPT.match(/\?v=[^&#]+/)||[''])[0];s.onload=ok;s.onerror=function(){s.remove();no(new Error(n))};root.document.head.appendChild(s)})).then(function(){return root[g].lade(basis)}).catch(function(e){root[g]=null;if(root.console)console.warn('Barde, Kampfstil:',e)})}
function lade(basis){if(TX)return LADT||Promise.resolve(TX);return LADT||(LADT=Promise.all([buch(basis)].concat(MODULE.map(function(m){return modul(m[0],m[1],basis)}))).then(function(a){return a[0]}).catch(function(e){LADT=null;throw e}))}
function buch(basis){return fetch((basis||'')+'sprache/barde-repertoire-en.json').then(function(r){if(!r.ok)throw new Error('barde-repertoire-en.json: '+r.status);return r.json()}).then(texte)}
function daten(){if(!TX&&NODE)texte(require('../sprache/barde-repertoire-en.json'));if(!TX)throw new Error('AT3REPERTOIRE: erst texte() oder lade()');return TX}
// Zufall aus Text, wie dichter.js: auf jedem Gerät gleich
function wuerfel(s){var x=2166136261;for(var i=0;i<s.length;i++)x=Math.imul(x^s.charCodeAt(i),16777619);return function(n){x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x/4294967296*n)}}

function flaggen(l){l=l||{};var f={},g=typeof l.gold==='number'&&l.gold===l.gold,s=+l.serie||0;
 if(g&&l.gold<=0)f.leer=1;if(g&&l.gold>=REICH)f.reich=1;if(s>=3)f.serie=1;if(s<=-3)f.pech=1;
 if(l.gefallen){f.gefallen=1;if(!l.frau)f.mann=1}if(+l.sk>=4)f.schwer=1;if(l.rekrut)f.rekrut=1;if(l.abend)f.abend=1;return f}
function gilt(bed,f){return !bed||bed.split(' ').every(function(b){return b[0]==='!'?!f[b.slice(1)]:!!f[b]})}
function saenger(l){return ALLE.filter(function(k){return l.z.some(function(z){return z[0].indexOf(k)>=0})})}
function finde(id){return daten().lieder.filter(function(l){return l.id===id})[0]||null}
function letztes(v){return v.match(/[A-Za-z']+/g).pop().toLowerCase()}
function einschuebe(l,f){      // was in dieses Lied passt: Sänger dabei, Bedingung gilt, kein Reimwort doppelt
 if(l.frei||l.ein==null||l.z.length+2>MAXZEILEN)return[];var da=saenger(l),enden=l.z.map(function(z){return letztes(z[1])});
 return TX.einschuebe.filter(function(e){return gilt(e[1],f)&&(!l.ernst||/gefallen/.test(e[1]))&&(e[2]+e[4]).split('').every(function(k){return da.indexOf(k)>=0})&&enden.indexOf(letztes(e[3]))<0&&enden.indexOf(letztes(e[5]))<0})}

// Latein für Astra: Lautschrift aus der Trennung, betonte Silbe groß. Aussprache schlicht: c = k, qu = kw, i vor Vokal am Wortanfang = j, au = Doppellaut
function lautschrift(t){var L={};t.split(' ').forEach(function(w){var S=w.split('-'),st=S.length>1?Math.max(0,S.map(function(x){return x===x.toUpperCase()}).lastIndexOf(true)):0;
 L[S.join('').toLowerCase()]=S.map(function(x,i){var k=x.toLowerCase(),end=i===S.length-1;if(!i)k=k.replace(/^i(?=[aeou])/,'j');
  k=k.replace(/qu/g,'kw').replace(/x/g,'ks').replace(/c/g,'k').replace(/au/g,'W').replace(/n(?=[kg])/g,'N').replace(/([lr])$/,function(x){return !end&&S[i+1][0].toLowerCase()===x?'':x}).replace(/a/g,'A');
  k=k.replace(/o(?=s$)/,'%').replace(/o$/,'%').replace(/o/g,'O').replace(/%/g,'o');
  k=k.replace(/e$/,end?'%':'E').replace(/e/g,'E').replace(/%/g,'e');
  k=k.replace(/i(?=[a-zA-Z])/g,'I').replace(/u(?=[a-zA-Z])/g,'U');
  return i===st?k.replace(/([AEIOUWeiou])/,"'$1"):k}).join('')});return L}
function lateinisch(z,t,sinn){var T=t.split(' ');z.silben=[];z.betont=[];T.forEach(function(w){w.split('-').forEach(function(s){z.silben.push(s.toLowerCase());z.betont.push(z.silben.length%2)})});
 z.schlag=z.silben.map(function(s,i){return i});z.teilung=t.toLowerCase();z.gesungen=z.teilung.replace(/-/g,'');z.laut=lautschrift(t);z.sinn=sinn;return z}
function zeile(wer,v,teil,reim){
 var silben=[],betont=[],gesungen=[],teilung=[];
 (v.match(/[A-Za-z']+/g)||[]).forEach(function(w){var d=TX.silben[w.toLowerCase()],t=d?d.split('-'):[w];gesungen.push(w.toLowerCase());teilung.push(t.join('-').toLowerCase());
  t.forEach(function(s){betont.push(t.length>1?(s===s.toUpperCase()?1:0):silben.length%2?0:1);silben.push(s.toLowerCase())})});
 return{text:v,silben:silben,schlag:silben.map(function(s,i){return i}),teil:teil,reim:reim,takte:2,betont:betont,gesungen:gesungen.join(' '),teilung:teilung.join(' '),wer:wer.split(''),art:''}}
function mach(z,teil,reim){var y=zeile(z[0],z[1],teil,reim);return z[2]?lateinisch(y,z[2],z[3]):y}
function arten(Z){Z.forEach(function(z,i){var v=Z[i-1];z.art=z.wer.length>1?'zusammen':v&&v.reim===z.reim&&v.wer.join()!==z.wer.join()?'ruf':'solo'});return Z}

// Feste Raps (rap, Melodie rap-…, BD17): Rhythmus und Ablauf rechnet kampfrap.js; fehlt die Datei oder ist sie aus, gibt es diese Lieder nicht
function rap(){var K=root.AT3KAMPFRAP||(NODE?require('./kampfrap.js'):null);return K&&!K.aus()?K:null}
// BD21: die Lieder mit Dudelsack, Maultrommel und Fidel, Notausschalter ?bd21=0
function ohne21(){return /[?&]bd21=0(?![0-9])/.test(root.location&&root.location.search||'')}
function da(l){return l.bd21?!ohne21():!l.rap||!!rap()}
function lied(id,seed,lage){
 if(aus())return null;daten();var l=finde(id);if(!l||!da(l)&&l.bd21)return null;
 if(l.rap)return rap()?rap().fest(l,seed):null;
 if(l.frei)return{format:'astra-lyrics/1',id:l.id,thema:l.thema,ernst:false,frei:true,titel:l.titel,zeilen:arten(l.z.map(function(z){return zeile(z[0],z[1],z[2],z[3])})),paare:[],melodie:l.melodie,bpm:l.bpm,warnungen:[],...(l.ab?{ab:l.ab.slice()}:{})};
 var P=[],kehr=[].concat(l.kehr==null?l.z.length/2-1:l.kehr),rnd=wuerfel(String(seed)+'|'+id),paare=[],i,E,alt;
 for(i=0;i<l.z.length;i+=2)P.push([l.z[i],l.z[i+1],kehr.indexOf(i/2)>=0?'chorus':'verse']);
 E=lage?einschuebe(l,flaggen(lage)):[];
 if(E.length&&rnd(3)){alt=Array.isArray(lage.paare)?lage.paare:[];
  var min=Math.min.apply(null,E.map(function(e){return alt.lastIndexOf(e[0])}));E=E.filter(function(e){return alt.lastIndexOf(e[0])===min});      // zuerst nie gesungene, sonst der älteste
  var e=E[rnd(E.length)];P.splice(l.ein/2,0,[[e[2],e[3]],[e[4],e[5]],'wit']);paare.push(e[0])}
 var Z=[];P.forEach(function(p,n){var r='ABCDEFG'[n];Z.push(mach(p[0],p[2],r),mach(p[1],p[2],r))});
 if(l.satz)Z.forEach(function(z,i){var b=l.satz[i],d=Math.min(b,l.singt||b),n=z.silben.length;z.takte=b/4;z.schlag=z.silben.map(function(s,j){return Math.round(100*j*(d-1.5)/n)/100})});      // ohne Ton: Silben gleichmäßig über die Zeile
 if(l.laut)Z.forEach(function(z){z.laut=l.laut});      // Aussprache einzelner Wörter, die Astra nicht kennt
 if(l.takt)Z.forEach(function(z,i){z.schlag=l.takt[i].slice()});      // eigener Rhythmus, auch auf halben Schlägen (Melodie mit "frei")
 if(l.schlag)Z.forEach(function(z,i){if(l.schlag[i])z.schlag=l.schlag[i].slice()});      // einzelne Zeile mit eigenen Schlägen, sonst Silbe auf Schlag
 var A={format:'astra-lyrics/1',id:l.id,thema:l.thema,ernst:!!l.ernst,titel:l.titel,zeilen:arten(Z),paare:paare,melodie:l.melodie,bpm:BPM[l.melodie]||100,warnungen:[]};if(l.spieler)A.spieler=l.spieler;if(l.ab)A.ab=l.ab.slice();if(l.nickt)A.nickt=l.nickt.slice();return A}

function waehle(lage,seed){
 if(aus())return null;daten();lage=lage||{};
 var f=flaggen(lage),alt=(Array.isArray(lage.zuletzt)?lage.zuletzt:[]).filter(finde),gesperrt=[],i,sperre=lage.ruhe>0?lage.ruhe:SPERRE;
 for(i=alt.length-1;i>=0&&gesperrt.length<sperre;i--)if(gesperrt.indexOf(alt[i])<0)gesperrt.push(alt[i]);
 var n=+lage.stimmen,F=!n||n===3?TX.lieder.filter(function(l){return l.frei&&!l.ereignis&&da(l)&&gilt(l.bed,f)}):[];
 if(F.length&&!alt.some(function(id){return finde(id).frei})&&wuerfel(String(seed)+'|frei|'+alt.slice(-12).join())(SELTEN)===0)return F[wuerfel(String(seed)+'|welches')(F.length)].id;
 var rar=!!lage.bunt||wuerfel(String(seed)+'|selten')(3)===0,L=TX.lieder.filter(function(l){return !l.frei&&!l.ereignis&&(rar||!(l.selten>1))&&da(l)&&gilt(l.bed,f)&&gesperrt.indexOf(l.id)<0&&!(lage.ohne&&lage.ohne.indexOf(l.id)>=0)}),B=n?L.filter(function(l){return saenger(l).length===n}):[];
 if(B.length)L=B;if(!L.length)return null;
 var summe=0,G=L.map(function(l){var g=4;
  if(f.leer||f.pech||f.reich)g+=l.thema==='lanista'?4:0;if(f.leer&&l.thema==='hunger')g+=4;
  if(f.gefallen)g+=l.ernst?10:0;if(f.abend)g+=/abend/.test(l.bed||'')?8:l.thema==='schlaf'||l.melodie==='wiege'?3:0;
  if(einschuebe(l,f).length)g+=2;if(alt.indexOf(l.id)>=0)g=Math.ceil(g/4);if(lage.bunt&&f.abend&&/(^| )abend/.test(l.bed||''))g=24;else if(l.selten)g=l.satz&&f.abend&&/abend/.test(l.bed||'')?4:lage.bunt?(alt.indexOf(l.id)>=0?1:2):1;summe+=g;return g});
 var w=wuerfel(String(seed)+'|'+alt.slice(-12).join())(summe);for(i=0;w>=G[i];i++)w-=G[i];return L[i].id}

function besetze(l,wer){
 if(!l||!Array.isArray(l.zeilen)||aus())return l;
 var W=ALLE.filter(function(k){return(wer||'T').indexOf(k)>=0});if(!W.length)W=['T'];
 var andere=W.slice(1),Z=l.zeilen.map(function(z){var y={},k;for(k in z)y[k]=z[k];return y}),eigen=Z.every(function(z){return Array.isArray(z.wer)&&z.wer.length})&&l.id,paar=0;
 Z.forEach(function(z,i){
  if(i&&Z[i-1].reim!==z.reim)paar=0;
  if(eigen){z.wer=z.wer.filter(function(k){return W.indexOf(k)>=0});if(!z.wer.length)z.wer=[W[0]]}
  else if(z.teil==='chorus')z.wer=W.slice();
  else if(z.teil==='wit'&&andere.length)z.wer=[andere.length>1?andere[paar%2]:paar%2?andere[0]:W[0]];
  else z.wer=[W[0]];
  paar++});
 // Lied ohne zweite Strophe (kleine Ereignisse): der Zwischenruf ist die letzte Zeile vor dem Refrain
 if(!eigen&&andere.length&&!Z.some(function(z){return z.teil==='wit'}))for(var i=Z.length-1;i>0;i--)if(Z[i].teil!=='chorus'){Z[i].wer=[andere[Z[i].silben.length%andere.length]];break}
 arten(Z);
 if(!eigen)Z.forEach(function(z){if(z.art==='solo'&&z.wer[0]!==W[0])z.art='ruf'});
 var neu={};for(var k in l)neu[k]=l[k];neu.zeilen=Z;return neu}

function kampfshanty(l,m,seed,immer){
 if(aus()||!l||!m||!(m.sieg===0||m.sieg===1||m.sieg===2)||l.melodie==='trauer')return null;daten();
 var K=TX.kampfshanty,rnd=wuerfel(String(seed)+'|shanty|'+(m.id!=null?m.id:m.nr)),f={},T=l.zeilen.filter(function(z){return z.teil!=='chorus'}),blau=m.sieg===0,ids=[],Z=[],enden=T.map(function(z){return letztes(z.text)}),n=0;
 if(!K||T.length!==4||rnd(5)&&!immer)return null;
 f[['niederlage','sieg','unentschieden'][m.sieg]]=1;
 function nimm(L,eigen){L=L.filter(function(p){return gilt(p[1],f)&&ids.indexOf(p[0])<0&&enden.indexOf(letztes(p[2]))<0&&enden.indexOf(letztes(p[3]))<0});
  var V=eigen?L.filter(function(p){return p[1]}):[];if(V.length)L=V;var p=L[rnd(L.length)];ids.push(p[0]);enden.push(letztes(p[2]),letztes(p[3]));return p}
 function tat(i){var r='ABCDEFG'[n++];[T[i],T[i+1]].forEach(function(z,j){var y={},k;for(k in z)y[k]=z[k];y.teil='verse';y.reim=r;y.wer=j?['G','D']:['T'];y.art='';Z.push(y)})}
 function dazu(p,teil){var r='ABCDEFG'[n++],c=teil==='chorus';Z.push(zeile(c?'TGD':'T',p[2],teil,r),zeile(c?'TGD':'GD',p[3],teil,r))}
 tat(0);dazu(nimm(K.see,1),'verse');dazu(nimm(K.refrain,1),'chorus');tat(2);if(!blau)dazu(nimm(K.see),'verse');dazu(nimm(K.refrain),'chorus');
 var mel=blau?'seemann-blau':'seemann';
 return{format:'astra-lyrics/1',titel:K.titel.replace('$',function(){return l.titel}),stil:'shanty',zeilen:arten(Z),paare:l.paare.slice(0,2).concat(ids),melodie:mel,bpm:BPM[mel],warnungen:(l.warnungen||[]).slice()}}

var KAMPFSTILE=[
 {stil:'shanty',teil:function(){return 4},mach:function(l,m,seed){return kampfshanty(l,m,seed,true)}},
 {stil:'latein',teil:function(l,m){return(m.wir||[]).some(function(p){return p[2]})?6:3},mach:function(l,m,seed,zuletzt){var K=root.AT3KAMPFLATEIN||(NODE?require('./kampflatein.js'):null);return K?K.lied(l,m,seed,Array.isArray(zuletzt)?zuletzt.slice(-12):zuletzt):null}},
 {stil:'techno',teil:function(l,m){return l.melodie==='trauer'||(m.wir||[]).some(function(p){return p[2]})?0:1},mach:function(l,m,seed,zuletzt){var K=root.AT3KAMPFTECHNO||(NODE?require('./kampftechno.js'):null);return K?K.lied(l,m,seed,zuletzt):null}},
 {stil:'moench',teil:function(l,m){return l.melodie==='trauer'||(m.wir||[]).some(function(p){return p[2]})?8:4},mach:function(l,m,seed,zuletzt){var K=root.AT3KAMPFCHORAL||(NODE?require('./kampfchoral.js'):null);return K?K.lied(l,m,seed,zuletzt):null}},
 {stil:'rap',teil:function(l,m){return l.melodie==='trauer'||(m.wir||[]).some(function(p){return p[2]})?0:1},mach:function(l,m,seed,zuletzt){var K=rap();return K?K.lied(l,m,seed,zuletzt):null}}];
function kampflied(l,m,seed,zuletzt){if(aus()||!l||!m)return null;daten();var x=wuerfel(String(seed)+'|kampflied|'+(m.id!=null?m.id:m.nr))(24),i;
 for(i=0;i<KAMPFSTILE.length;i++){x-=KAMPFSTILE[i].teil(l,m);if(x<0)return KAMPFSTILE[i].mach(l,m,seed,zuletzt)||null}return null}

function wechsel(l,seed,immer){if(aus()||!l||l.stil)return null;var W={spott:['tausch','vinum'],marsch:['quid','tausch'],klage:['via','vinum'],trauer:['via'],freiheit:['via'],wiege:['via']}[l.melodie],r=wuerfel(String(seed)+'|wechsel|'+l.titel),k,n={};
 if(!W||r(6)&&!immer)return null;for(k in l)n[k]=l[k];n.melodie=W[r(W.length)];n.stil='spielleute';
 var N={spott:['maul','blase','fidel'],marsch:['blase','maul'],klage:['fidel']}[l.melodie];if(N)N=N.filter(function(m){return l.zeilen.some(function(z){return(z.wer||['T']).indexOf({blase:'D',maul:'G',fidel:'T'}[m])>=0})});if(N&&N.length&&!ohne21()&&r(2)){n.melodie=N[r(N.length)];n.stil='notmusik'}      // BD21: die Hälfte davon mit Dudelsack, Maultrommel oder Fidel
 n.bpm=BPM[n.melodie];return n}

function liste(){return daten().lieder.filter(da).map(function(l){return{id:l.id,titel:l.titel,thema:l.thema,melodie:l.melodie,wer:saenger(l),bed:l.bed||'',ernst:!!l.ernst,frei:!!l.frei,ereignis:!!l.ereignis}})}
var R={lied:lied,waehle:waehle,besetze:besetze,kampfshanty:kampfshanty,kampflied:kampflied,wechsel:wechsel,liste:liste,texte:texte,lade:lade,aus:aus,SPERRE:SPERRE,SELTEN:SELTEN,REICH:REICH};
root.AT3REPERTOIRE=R;if(NODE)module.exports=R;
})(typeof self!=='undefined'?self:globalThis);
