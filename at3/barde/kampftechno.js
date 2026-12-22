// WAS DIE DATEI TUT: Techno über echte Kämpfe und Ereignisse (AT3 Schritt BD16, BARDE_FAHRPLAN.md): self.AT3KAMPFTECHNO. Reine Rechnung, auch in Node.
// lied(l, meldung, seed, zuletzt) → fertiges Lied (astra-lyrics/1, je Zeile wer und art, stil:'techno', frei:true) oder null. l = AT3DICHTER.lied(meldung, …): seine Tatsachenzeilen (alles außer dem Refrain) bleiben Wort für Wort.
//   Dazu kommen Rufe im Aufbau, ein Spruch in der Pause, der Refrain zur Lage im Drop und ein Schlusswort. Nie bei Trauer und nie, wenn ein eigener Mann gestorben ist, auch nicht bei unbekanntem Anlass („stille“).
//   Fünf Klänge: sieg, gross (Sieg gegen Übermacht, haushoch oder in Serie), niederlage, alltag (Unentschieden, Ereignisse), langeweile (leere Kasse, nichts los). Nie zweimal derselbe hintereinander: dann kommt der Ersatz aus ERSATZ, der Text bleibt bei der Wahrheit.
//   zuletzt (freiwillig) = [{stil, melodie, paare:[Kennung]}, …], das neueste am Ende: kein Refrain aus den letzten sechs Techno-Liedern, alles andere möglichst nicht aus den letzten.
// stueck (geht durch gesang.js in den Hintergrundkern): {klang, bpm, ton (Halbtöne), mel, folge, bass, riff (je 0|1), rollen:{bass, fuehrung}, spieler, weg, wegAb, takte, teile:[[Name, erster Takt]], zeilen:[{ab, b, ende, form, fx, kraft}]}.
//   ab = Schlag seit Anfang, b = Schlag je Silbe ab Zeilenbeginn, ende = wo der letzte Ton aufhört, form = welche Tonfolge aus wild.json. Jede Silbe hat genau einen Platz, auch bei langen Namen (drei Takte des Dichters). Die Töne sucht erst wild.js.
// Der Seed wählt Melodie, Akkorde, Bass, führendes Instrument, Tonart, den Weg zum Drop (wirbel, stille, schnarchen, falsch) und wer die Pause bekommt.
// Texte und Aufbau je Klang: sprache/barde-techno-en.json, im Browser zuerst texte(json) oder lade(basis). Wie oft das vorkommt, entscheidet AT3REPERTOIRE.kampflied.
// Notausschalter ?bd16=0 (auch ?bd=0).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&!!module.exports,TX=null,LADT=null,WEGE=['wirbel','stille','schnarchen','falsch'],SPERRE=6,ANDERE={T:'GD',G:'TD',D:'TG'};
var ERSATZ={sieg:'alltag',gross:'sieg',niederlage:'langeweile',alltag:'langeweile',langeweile:'alltag'};
function aus(){return /[?&]bd(16)?=0(?![0-9])/.test(root.location&&root.location.search||'')}
function texte(t){if(!t||!t.klaenge||!t.refrain||!t.silben)throw new Error('barde-techno-en.json passt nicht');TX=t;return t}
function lade(basis){if(TX)return Promise.resolve(TX);return LADT||(LADT=fetch((basis||'')+'sprache/barde-techno-en.json').then(function(r){if(!r.ok)throw new Error('barde-techno-en.json: '+r.status);return r.json()}).then(texte).catch(function(e){LADT=null;throw e}))}
function daten(){if(!TX&&NODE)texte(require('../sprache/barde-techno-en.json'));if(!TX)throw new Error('AT3KAMPFTECHNO: erst texte() oder lade()');return TX}
function dichter(){return root.AT3DICHTER||(NODE?require('./dichter.js'):null)}
// Zufall aus Text, wie dichter.js: auf jedem Gerät gleich
function wuerfel(s){var x=2166136261;for(var i=0;i<s.length;i++)x=Math.imul(x^s.charCodeAt(i),16777619);return function(n){x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x/4294967296*n)}}
function ende(t){return t.match(/[A-Za-z']+/g).pop().toLowerCase()}

// ── Rhythmus ── Schlag je Silbe ab Zeilenbeginn. Raster des Dichters (betont = gerade Stelle) auf Achtel und Viertel: betonte Silben fallen immer auf einen Schlag
function lauf(P,art){var lang=P[P.length-1]>7;return P.map(function(p){return lang?p<8?p/2:p-4:art?p<2?p:p<6?1+p/2:p-2:p<4?p/2:p-2})}
function eigene(v,b,takte,teil,reim,wer,art){var S=[],be=[],g=[],t=[];(v.match(/[A-Za-z']+/g)||[]).forEach(function(w){var k=w.toLowerCase(),d=TX.silben[k],T=d?d.split('-'):[w];g.push(k);t.push(T.join('-').toLowerCase());T.forEach(function(s){be.push(T.length>1?(s===s.toUpperCase()?1:0):S.length%2?0:1);S.push(s.toLowerCase())})});
 return{text:v,silben:S,schlag:b,teil:teil,reim:reim,takte:takte,betont:be,gesungen:g.join(' '),teilung:t.join(' '),wer:wer.split(''),art:art}}
var VIER=[0,1,2,3],ACHT=[0,.5,1,1.5,2,2.5,3],SPRUCH=[0,.5,1,1.5,2,3,4];

function klangVon(f){return f.sieg?(f.aussen||f.haushoch||f.serie?'gross':'sieg'):f.niederlage?'niederlage':f.kasse||f.leer?'langeweile':'alltag'}

function lied(l,m,seed,zuletzt){
 if(aus()||!l||!m||l.melodie==='trauer')return null;daten();
 var H=dichter()&&dichter().hilfe;if(!H)return null;
 var F=H.lies(m,[]),f={},k,i,T=l.zeilen.filter(function(z){return z.teil!=='chorus'});for(k in F.flag)f[k]=F.flag[k];
 if(F.wir.some(function(p){return p[2]})||F.art==='gefallen'||F.art==='kommentar'&&!F.taten.length||T.length<2)return null;
 var rnd=wuerfel(String(seed)+'|techno|'+(m.id!=null?m.id:m.nr)),alt=(Array.isArray(zuletzt)?zuletzt:[]).filter(function(x){return x&&x.stil==='techno'}),letzt=alt.length?String(alt[alt.length-1].melodie).slice(5):'',weg6={},frueher={};
 alt.slice(-SPERRE).forEach(function(x){(x.paare||[]).forEach(function(p){weg6[p]=1})});alt.forEach(function(x){(x.paare||[]).forEach(function(p){frueher[p]=1})});
 var klang=klangVon(f);if(klang==='gross')f.gross=1;if(klang===letzt)klang=ERSATZ[klang];
 var K=TX.klaenge[klang],ids=[],enden=T.map(function(z){return ende(z.text)}),Z=[],Q=[],n=0;
 function gilt(p){return !p[1]||p[1].split(' ').every(function(b){return f[b]})}
 // Passende Einträge: hart gesperrte nie, dann möglichst frische, dann meist solche mit eigener Bedingung
 function nimm(L,hart,zusatz){L=L.filter(function(p){return gilt(p)&&ids.indexOf(p[0])<0&&!(hart&&weg6[p[0]])});if(zusatz&&L.some(zusatz))L=L.filter(zusatz);
  [function(p){return !frueher[p[0]]},function(p){return enden.indexOf(ende(p[p.length-1]))<0},rnd(4)?function(p){return !!p[1]}:null].forEach(function(g){var V=g?L.filter(g):[];if(V.length)L=V});
  var p=L[rnd(L.length)];ids.push(p[0]);return p}
 // ── Was der Seed tauscht ──
 var B=K.besetzung[rnd(K.besetzung.length)],mel=rnd(2),folge=rnd(2),bass=rnd(2),riff=rnd(2),ton=rnd(5)-2,art=rnd(2),weg=WEGE[rnd(4)],paus=['T','G','D'][rnd(3)],zweite=['G','D'][rnd(2)],spieler={},R=nimm(TX.refrain,true),wegAb=0;
 ['T','G','D'].forEach(function(w){if(B[w])spieler[w]=B[w]});
 function dazu(z,ab,b,bis,form,fx,kraft){Z.push(z);var q={ab:ab,b:b,ende:bis,form:form};if(fx)q.fx=fx;if(kraft)q.kraft=kraft;Q.push(q)}
 function satz(v,ab,b,bis,form,teil,reim,wer,fx,kraft){dazu(eigene(v,b,bis>4?2:1,teil,reim,wer,wer.length>1?'zusammen':Z.length&&Z[Z.length-1].wer.join('')!==wer?'ruf':'solo'),ab,b,bis,form,fx,kraft)}
 function buch(){return 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[n++]}
 function tat(ab,j){var r=buch();[T[j],T[j+1]].forEach(function(z,i){var y={},k,b=lauf(z.schlag,art);for(k in z)y[k]=z[k];y.reim=r;y.wer=[j?i?ANDERE.T.replace(zweite,''):zweite:i?zweite:'T'];y.art=i||j?'ruf':'solo';dazu(y,ab+8*i,b,Math.min(7.75,b[b.length-1]+1.5),i?'b':'a')})}
 function refrain(ab){var r='R',W=spieler.D==='floete'?'TG':'TGD';      // wer Flöte spielt, kann nicht zugleich singen: Dormius führt dann den Drop mit der Flöte an
  satz(R[2],ab,VIER,4,'ruf4','chorus',r,W,'menge','strong');satz(R[3],ab+4,ACHT,4,'lang','chorus',r,W,'menge','strong')}
 // ── Aufbau ── Teil für Teil, der Takt zählt mit
 var takt=0,teile=[],zuruf=null;
 K.teile.forEach(function(t){
  var name=t[0],len=t[1],ab=takt*4,p,x,r;
  if(t[2]==='B'&&T.length<4){name='zwischen';len=2}                       // kleine Ereignisse haben nur zwei Tatsachenzeilen: dafür spielen sie kurz allein
  else if(t[2])tat(ab,t[2]==='A'?0:2);
  if(name==='aufbau'){for(i=0;i<len/2;i++){if(!i||rnd(2))p=nimm(TX.rufe);r=buch();x=i?zweite:zweite==='G'?'D':'G';satz(p[2],ab+8*i,VIER.slice(0,3),3.75,'ruf3','build',r,x);satz(p[3],ab+8*i+4,VIER,4,'antwort','build',r,ANDERE[x])}}
  else if(name==='pause'){p=nimm(TX.pause,false,function(p){return p[2]===paus});satz(p[3],ab,SPRUCH,5.5,'spruch','break',buch(),p[2]);wegAb=6;
   if(TX.weck[weg]){x=TX.weck[weg];satz(x[rnd(x.length)],ab+4*len-2.5,[0,1],1.75,'weck','break',buch(),weg==='schnarchen'?'TG':ANDERE[p[2]],'','strong')}}
  else if(name==='drop'){for(i=0;i<len;i+=2){if(i%6===4){zuruf=nimm(TX.zuruf);satz(zuruf[3],ab+4*i+2,VIER.slice(0,3),3.75,'zuruf','break',buch(),zuruf[2],'echo')}else if(len<12||i!==8)refrain(ab+4*i)}}
  else if(name==='schluss'){p=nimm(TX.schluss,false,f.niederlage?function(p){return p[1]==='niederlage'}:null);satz(p[3],ab+4*(len-2),SPRUCH,5.5,'spruch','wit',buch(),p[2])}
  teile.push([name,takt]);takt+=len});
 return{format:'astra-lyrics/1',titel:K.titel.replace('$',function(){return l.titel}),stil:'techno',frei:true,zeilen:Z,paare:ids,melodie:'wild-'+klang,bpm:K.bpm,spieler:spieler,warnungen:(l.warnungen||[]).slice(),
  stueck:{klang:klang,bpm:K.bpm,ton:ton,mel:mel,folge:folge,bass:bass,riff:riff,rollen:{bass:B.bass,fuehrung:B.fuehrung},spieler:spieler,weg:weg,wegAb:wegAb,takte:takt,teile:teile,zeilen:Q}}}

var R={lied:lied,texte:texte,lade:lade,aus:aus,klangVon:klangVon,lauf:lauf,WEGE:WEGE,SPERRE:SPERRE};
root.AT3KAMPFTECHNO=R;if(NODE)module.exports=R;
})(typeof self!=='undefined'?self:globalThis);
