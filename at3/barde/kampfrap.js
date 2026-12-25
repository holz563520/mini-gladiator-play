// WAS DIE DATEI TUT: Hip-Hop der Skeleton Crew (AT3 Schritt BD17, BARDE_FAHRPLAN.md): self.AT3KAMPFRAP. Reine Rechnung, auch in Node. Den Klang rechnet rap.js im Hintergrundkern.
// lied(l, meldung, seed, zuletzt) → Rap über genau diese Meldung (astra-lyrics/1, je Zeile wer und art, stil:'rap', frei:true) oder null. l = AT3DICHTER.lied(meldung, …): seine Tatsachenzeilen (alles außer dem Refrain) bleiben Wort für Wort.
//   Dazu Auftakt, Zwischenrufe, je Strophe ein eigenes Reimpaar, der Refrain zur Lage und ein Schlusswort ohne Beat. Nie bei Trauer und nie, wenn ein eigener Mann gestorben ist, auch nicht bei unbekanntem Anlass („stille“).
//   Drei Beats: sieg, niederlage, alltag (Unentschieden und Ereignisse). Nie zweimal derselbe hintereinander: dann kommt ein anderer, der Text bleibt bei der Wahrheit.
//   zuletzt (freiwillig) = [{stil, melodie, paare:[Kennung]}, …], das neueste am Ende: kein Refrain aus den letzten sechs Raps, alles andere möglichst nicht aus den letzten.
// fest(eintrag) → eines der festen Lieder (barde-repertoire-en.json, Eintrag mit rap): z = [Sänger, Zeile, teil, reim, Takt der ersten Eins, fx]. Ruft AT3REPERTOIRE.lied.
// stueck (geht durch gesang.js in den Hintergrundkern): {klang, ton (Halbtöne), riff 0|1, takte, teile:[[Name, erster Takt]], spieler, schlaeft (Dormius spielt nicht mit), zeilen:[{ab, b, ende, fx}]}. ab = Schlag seit Anfang, b = Schlag je Silbe ab Zeilenbeginn.
//   BD27 dazu: gast {name, role, hoch} = fester Gast statt eines gewürfelten Passanten; drop [[Schlag, Stille davor, Stärke]], laute [[Schlag, Laut, Länge]] für stil/prophet.js; plan {…} = Schläge der Wunder für ludus/barde-prophet.js.
//   Terrible Tully dazu: z[6] = Zeichen: y = Tullius' böses zweites Ich, h = der höfliche Tullius (beide geben zeilen[i].art im stueck, das böse auch ich am Text), e = das letzte Wort endet eng (Sechzehntel) und lässt Luft. dicht = Auftakt nach einem weiblichen Reim nur ein Sechzehntel lang. stille [[von, bis]], laute für stil/tully.js.
//   Teile: intro, strophe, refrain, schnarch (verpasster Einsatz), stopp (nur die Stimme), schluss.
// Schreibweise der Zeilen (* = Silbe auf dem Schlag, - = Silbengrenze) steht im Kopf von sprache/barde-rap-en.json. Im Browser zuerst texte(json) oder lade(basis). Wie oft das vorkommt, entscheidet AT3REPERTOIRE.kampflied.
// Notausschalter ?bd17=0 (auch ?bd=0).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&!!module.exports,TX=null,LADT=null,SPERRE=6,MAXS=59.5;
var LUECKE=[[],[.5],[.5,.75],[.25,.5,.75]];                             // Silben zwischen zwei Schlägen
function aus(){return /[?&]bd(17)?=0(?![0-9])/.test(root.location&&root.location.search||'')}
function texte(t){if(!t||!t.klaenge||!t.refrain||!t.paar)throw new Error('barde-rap-en.json passt nicht');TX=t;return t}
function lade(basis){if(TX)return Promise.resolve(TX);return LADT||(LADT=fetch((basis||'')+'sprache/barde-rap-en.json').then(function(r){if(!r.ok)throw new Error('barde-rap-en.json: '+r.status);return r.json()}).then(texte).catch(function(e){LADT=null;throw e}))}
function daten(){if(!TX&&NODE)texte(require('../sprache/barde-rap-en.json'));if(!TX)throw new Error('AT3KAMPFRAP: erst texte() oder lade()');return TX}
function dichter(){return root.AT3DICHTER||(NODE?require('./dichter.js'):null)}
// Zufall aus Text, wie dichter.js: auf jedem Gerät gleich
function wuerfel(s){var x=2166136261;for(var i=0;i<s.length;i++)x=Math.imul(x^s.charCodeAt(i),16777619);return function(n){x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x/4294967296*n)}}
function ende(t){return t.replace(/[*-]/g,'').match(/[A-Za-z']+/g).pop().toLowerCase()}

// Zeile mit Zeichen lesen → {z: fertige Zeile, b: Schlag je Silbe, die erste Eins ist 0, Auftakt negativ}
function lies(v,teil,reim,wer){
 var S=[],be=[],g=[],t=[],b=[],i,j,k,eins;
 (v.match(/[A-Za-z'*-]+/g)||[]).forEach(function(w){var T=w.split('-');g.push(w.replace(/[*-]/g,'').toLowerCase());t.push(w.replace(/\*/g,'').toLowerCase());T.forEach(function(s){be.push(s[0]==='*'?1:0);S.push(s.replace('*','').toLowerCase())})});
 eins=be.indexOf(1);if(eins<0||eins>2)throw new Error('Auftakt: '+v);
 for(i=0;i<eins;i++)b.push(eins===1?-.5:i?-.25:-.5);
 for(i=eins,k=0;i<S.length;i=j,k++){for(j=i+1;j<S.length&&!be[j];j++);var L=LUECKE[j-i-1];if(!L)throw new Error('zu viele Silben zwischen zwei Schlägen: '+v);b.push(k);L.forEach(function(x){b.push(k+x)})}
 return{z:{text:v.replace(/[*-]/g,''),silben:S,schlag:[],teil:teil,reim:reim,takte:1,betont:be,gesungen:g.join(' '),teilung:t.join(' '),wer:wer.split(''),art:''},b:b}}
// Tatsachenzeile des Dichters: betonte Silben stehen dort auf geraden Stellen, hier auf jedem Schlag. art 1 zieht unbetonte Silben ein Sechzehntel nach hinten
function lauf(P,art){return P.map(function(p){return p%2?(p-1)/2+(art&&p%4===1?.75:.5):p/2})}

// Zeilen mit ihrem Takt → stueck.zeilen und fertige Zeilen. L = [{z, b, ab: Schlag der ersten Eins, fx}]
function setze(L){
 var Q=L.map(function(x){var a=x.ab+Math.min(0,x.b[0]);return{ab:a,b:x.b.map(function(y){return x.ab+y-a})}});
 Q.forEach(function(q,i){var n=Q[i+1];q.ende=Math.min(q.b[q.b.length-1]+1,n?n.ab-q.ab:99);if(L[i].fx)q.fx=L[i].fx;L[i].z.takte=((n?n.ab:q.ab+q.ende)-q.ab)/4;L[i].z.schlag=q.b.slice()});
 var Z=L.map(function(x){return x.z});Z.forEach(function(z,i){var v=Z[i-1];z.art=z.wer.length>1?'zusammen':v&&v.wer.join()!==z.wer.join()&&v.reim===z.reim?'ruf':'solo'});
 return{q:Q,z:Z}}

// Passanten des Rap-Battles auf dem Marktplatz: Reihenfolge wie im Bildbogen barde-battle-passant.png (tools/bd-battle-bild.cjs), dazu die Stimme. Der Seed würfelt, wer vorbeikommt
var PASSANTEN=[{name:'Milo the Baker',role:'orontes',hoch:1.5},{name:'Odo the Farmhand',role:'hauptmann',hoch:2},{name:'Old Hob the Cobbler',role:'medicus',hoch:2},{name:'Silas the Clerk',role:'schreiber',hoch:1},{name:'Rufio the Potter',role:'rekrut',hoch:1.5},{name:'Cato the Ploughman',role:'spaeher',hoch:2}];
// Zeichen e: Silben nach dem letzten Schlag als Sechzehntel. dicht: Endet die Zeile davor weiblich, kommt der Auftakt erst ein Sechzehntel vor der Eins
function eng(x){var i=x.z.betont.lastIndexOf(1),k=x.b[i];for(var j=i+1;j<x.b.length;j++)x.b[j]=k+(j-i)*.25}
function verdichte(L){L.forEach(function(x,i){var v=L[i-1];if(v&&x.b[0]===-.5&&x.b[1]===0&&v.ab+v.b[v.b.length-1]>=x.ab-.5)x.b[0]=-.25});return L}
function fest(e,seed){if(aus()||!e||!e.rap)return null;
 var r=e.rap,X=setze((r.dicht?verdichte:Object)(e.z.map(function(z){var x=lies(z[1],z[2],z[3],z[0]);x.ab=z[4]*4;x.fx=z[5]||'';x.wie=z[6]||'';if(/e/.test(x.wie))eng(x);return x})));
 var A={format:'astra-lyrics/1',id:e.id,thema:e.thema,ernst:false,frei:true,titel:e.titel,zeilen:X.z,paare:[],melodie:e.melodie,bpm:e.bpm,warnungen:[],
  stueck:{klang:r.klang,ton:0,riff:0,takte:r.takte,teile:r.teile,spieler:r.spieler||{},zeilen:X.q}};if(r.schlaeft)A.stueck.schlaeft=1;if(r.hammer)A.stueck.hammer=r.hammer;if(r.lang)A.stueck.lang=r.lang;if(r.box)A.stueck.box=r.box;if(r.hund)A.stueck.hund=r.hund;if(r.passant){var pn=wuerfel(String(seed)+'|passant')(PASSANTEN.length),pp=PASSANTEN[pn];A.passant=pn;A.passantName=pp.name;A.stueck.passant={role:pp.role,hoch:pp.hoch}}if(r.gast){A.passant=0;A.passantName=r.gast.name;A.stueck.passant={role:r.gast.role,hoch:r.gast.hoch}}['drop','laute','plan','stille'].forEach(function(k){if(r[k])A.stueck[k]=r[k]});e.z.forEach(function(z,i){var a=(z[6]||'').replace('e','');if(a){X.q[i].art=a;if(a==='y')X.z[i].ich='Terrible Tully'}if(e.laut)X.z[i].laut=e.laut});if(e.tanz){A.medicus=true;A.tanz=e.tanz}if(r.spieler)A.spieler=r.spieler;return A}

function klangVon(f){return f.sieg?'sieg':f.niederlage?'niederlage':'alltag'}
function lied(l,m,seed,zuletzt){
 if(aus()||!l||!m||l.melodie==='trauer')return null;daten();
 var H=dichter()&&dichter().hilfe;if(!H)return null;
 var F=H.lies(m,[]),f={},k,T=l.zeilen.filter(function(z){return z.teil!=='chorus'});for(k in F.flag)f[k]=F.flag[k];
 if(F.wir.some(function(p){return p[2]})||F.art==='gefallen'||F.art==='kommentar'&&!F.taten.length||T.length<2)return null;
 if(f.sieg&&(f.aussen||f.haushoch||f.serie))f.gross=1;
 var rnd=wuerfel(String(seed)+'|rap|'+(m.id!=null?m.id:m.nr)),alt=(Array.isArray(zuletzt)?zuletzt:[]).filter(function(x){return x&&x.stil==='rap'}),letzt=alt.length?String(alt[alt.length-1].melodie).slice(4):'',weg6={},frueher={};
 alt.slice(-SPERRE).forEach(function(x){(x.paare||[]).forEach(function(p){weg6[p]=1})});alt.forEach(function(x){(x.paare||[]).forEach(function(p){frueher[p]=1})});
 var klang=klangVon(f);if(klang===letzt)klang=klang!=='alltag'?'alltag':f.kasse||f.leer||f.unentschieden?'niederlage':'sieg';
 var K=TX.klaenge[klang],ids=[],reimt={};T.forEach(function(z){reimt[ende(z.text)]=1});
 function gilt(p){return !p[1]||p[1].split(' ').every(function(b){return f[b]})}
 // Passende Einträge: hart gesperrte nie, dann möglichst frische, ohne schon benutztes Reimwort, dann meist solche mit eigener Bedingung
 function nimm(L,hart,zusatz){L=L.filter(function(p){return gilt(p)&&ids.indexOf(p[0])<0&&!(hart&&weg6[p[0]])});
  [zusatz,function(p){return !frueher[p[0]]},function(p){return !reimt[ende(p[p.length-1])]},rnd(4)?function(p){return !!p[1]}:null].forEach(function(g){var V=g?L.filter(g):[];if(V.length)L=V});
  var p=L[rnd(L.length)];ids.push(p[0]);reimt[ende(p[p.length-1])]=1;return p}
 // ── Was der Seed tauscht ──
 var ton=rnd(5)-2,riff=rnd(2),art=rnd(2),zweite=['G','D'][rnd(2)],dritte=zweite==='G'?'D':'G',R=nimm(TX.refrain,true);
 var P1=nimm(TX.paar,false,function(p){return p[2]===zweite}),P2=nimm(TX.paar,false,function(p){return p[2]!==P1[2]}),U1=nimm(TX.ruf),U2=nimm(TX.ruf),A=nimm(TX.auftakt),E=nimm(TX.schluss,false,function(p){return p[2]!==P2[2]}),zwei=T.length>=4;
 function laenge(j){return T[j].schlag[T[j].schlag.length-1]>7?2:1}
 var fakten=T.slice(0,zwei?4:2).reduce(function(a,z,j){return a+laenge(j)},0),hoechst=Math.floor(MAXS*K.bpm/240);
 // Fest: Auftakt 2, Reimpaare 4, Refrain 2 + 4, Schluss 2. Wird es mit langen Namen zu lang, fallen zuerst die Zwischenrufe weg, dann die Wiederholung des Refrains
 var takte=14+fakten,rufe=2,doppelt=true;if(!zwei)rufe=2;while(takte+rufe>hoechst&&rufe)rufe--;if(takte+rufe>hoechst){doppelt=false;takte-=2}takte+=rufe;
 var L=[],teile=[],takt=0,n=0;function buch(){return 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[n++]}
 function neu(v,teil,r,wer,ab,fx){var x=lies(v,teil,r,wer);x.ab=ab;x.fx=fx||'';L.push(x)}
 function teil(name){teile.push([name,takt])}
 function tat(j,wer){var r=buch();[T[j],T[j+1]].forEach(function(z,i){var y={},k;for(k in z)y[k]=z[k];y.reim=r;y.wer=[wer[i]];L.push({z:y,b:lauf(z.schlag,art),ab:takt*4,fx:''});takt+=laenge(j+i)})}
 function ruf(U,a,b){var r=buch();neu(U[2],'wit',r,a,takt*4);neu(U[3],'wit',r,b,takt*4+2);takt++}
 function paar(P){var r=buch();neu(P[3],'verse',r,P[2],takt*4);neu(P[4],'verse',r,P[2],takt*4+4,'echo');takt+=2}
 function refrain(){var W=K.spieler.D==='floete'&&klang==='alltag'?'TG':'TGD';neu(R[2],'chorus','R',W,takt*4);neu(R[3],'chorus','R',W,takt*4+4);takt+=2}
 teil('intro');takt=1;neu(A[3],'build',buch(),A[2],4);takt=2;
 teil('strophe');tat(0,['T','T']);if(rufe)ruf(U1,zweite,dritte);else ids.splice(ids.indexOf(U1[0]),1);paar(P1);
 teil('refrain');refrain();
 teil('strophe');if(zwei)tat(2,['T',P2[2]==='T'?'G':'T']);if(rufe>1)ruf(U2,dritte,zweite);else ids.splice(ids.indexOf(U2[0]),1);paar(P2);
 teil('refrain');refrain();if(doppelt)refrain();
 teil('stopp');neu(E[3],'break',buch(),E[2],takt*4);takt++;teil('schluss');takt++;
 // Alle drei sollen vorkommen: wer noch fehlt, übernimmt den Auftakt
 var X=setze(L),spieler={};['T','G','D'].forEach(function(w){if(K.spieler[w])spieler[w]=K.spieler[w]});
 ['D','G','T'].forEach(function(w){if(!X.z.some(function(z){return z.wer.indexOf(w)>=0}))X.z[0].wer=[w]});
 return{format:'astra-lyrics/1',titel:K.titel.replace('$',function(){return l.titel}),stil:'rap',frei:true,zeilen:X.z,paare:ids,melodie:'rap-'+klang,bpm:K.bpm,spieler:spieler,warnungen:(l.warnungen||[]).slice(),
  stueck:{klang:klang,ton:ton,riff:riff,takte:takt,teile:teile,spieler:spieler,zeilen:X.q}}}

var R={lied:lied,PASSANTEN:PASSANTEN,fest:fest,lies:lies,lauf:lauf,texte:texte,lade:lade,aus:aus,klangVon:klangVon,SPERRE:SPERRE};
root.AT3KAMPFRAP=R;if(NODE)module.exports=R;
})(typeof self!=='undefined'?self:globalThis);
