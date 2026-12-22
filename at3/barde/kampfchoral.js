// WAS DIE DATEI TUT: Mönchsgesänge über echte Kämpfe und Ereignisse (AT3 Schritt BD18a, BARDE_FAHRPLAN.md): self.AT3KAMPFCHORAL. Reine Rechnung, auch in Node.
// lied(l, meldung, seed, zuletzt) → fertiges Lied (astra-lyrics/1, je Zeile wer und art, stil:'moench', gesang) oder null. l = AT3DICHTER.lied(meldung, …).
//   Jedes Lied ist eine kleine, zusammenhängende Geschichte: Anfang, Tatsachen des Dichters (Wort für Wort), eine Antwort darauf, Refrain mit dem Ende der Geschichte. Acht oder zehn Zeilen.
//   Fünf Gesänge: sieg (Loblied, auch Unentschieden als „remis“), niederlage (Buße, die Rübe fehlte), messe (eigener Toter: nur eigene, würdige Zeilen, ohne Beat, ernst:true), wunden (Führung durch die Reliquien: Tat des Dichters, Körperteil, Waffe), ludus (alles ohne Kampf).
//   Reine Kommentare des Dichters (Kennung ko…) sind keine Tatsachen und fallen weg, wenn schon eine da ist: Das hält die Geschichte zusammen und das Lied langsam.
//   zuletzt (freiwillig) = [{stil, melodie, paare:[Kennung]}, …], das neueste am Ende: keine Geschichte aus den letzten sechs Mönchsgesängen, solange eine andere passt, und möglichst nicht zweimal dieselbe Melodie.
//   null bei unbekanntem Anlass („stille“) und wenn beim eigenen Toten kein Name singbar ist.
// Texte: sprache/barde-choral-en.json (Aufbau dort im Kopf), im Browser zuerst texte(json) oder lade(basis). $A = ein Eigener: wen der Dichter besingt, sonst irgendeiner.
// Bedingungen: name ($A ist da), A+ ($A lebt), mehr (mehrere eigene Tote), unser (das Opfer ist einer von uns), waffe (Waffengruppe bekannt), sieg, niederlage, unentschieden, Todesarten, Waffen, Ereignisse und Lage wie in dichter.js; ! davor = darf nicht gelten.
// Der Seed wählt Geschichte, Antwort, Vorsänger und wer antwortet. Klang: Melodien choral-lob, -pracht, -busse, -messe, -reliquien, -chronik in melodien.json, gerechnet von stil/choral.js; den Einsatz des Beats wählt dort derselbe Seed.
// Wie oft das vorkommt, entscheidet AT3REPERTOIRE.kampflied. Notausschalter ?bd18=0 (auch ?bd=0).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&!!module.exports,TX=null,LADT=null,SPERRE=6,MAXTAKTE=20,FOLGEN=['TGD','TDG','GTD','GDT','DTG','DGT'];
var MEL={sieg:'lob',remis:'chronik',niederlage:'busse',messe:'messe',wunden:'reliquien',ludus:'chronik'},BPM={lob:76,pracht:84,busse:72,messe:70,reliquien:80,chronik:78},TAUSCH={lob:'pracht',pracht:'lob',chronik:'lob'};
function aus(){return /[?&]bd(18)?=0(?![0-9])/.test(root.location&&root.location.search||'')}
function texte(t){if(!t||!t.geschichten||!t.reliquie1||!t.silben)throw new Error('barde-choral-en.json passt nicht');TX=t;return t}
function lade(basis){if(TX)return Promise.resolve(TX);return LADT||(LADT=fetch((basis||'')+'sprache/barde-choral-en.json').then(function(r){if(!r.ok)throw new Error('barde-choral-en.json: '+r.status);return r.json()}).then(texte).catch(function(e){LADT=null;throw e}))}
function daten(){if(!TX&&NODE)texte(require('../sprache/barde-choral-en.json'));if(!TX)throw new Error('AT3KAMPFCHORAL: erst texte() oder lade()');return TX}
function dichter(){return root.AT3DICHTER||(NODE?require('./dichter.js'):null)}
// Zufall aus Text, wie dichter.js: auf jedem Gerät gleich
function wuerfel(s){var x=2166136261;for(var i=0;i<s.length;i++)x=Math.imul(x^s.charCodeAt(i),16777619);return function(n){x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x/4294967296*n)}}
function ende(t){return t.match(/[A-Za-z']+/g).pop().toLowerCase()}

// Eigene Zeile: jede Silbe ein Schlag, betonte auf 0, 2, 4, 6. Nur vor und nach einem Namen darf eine Pause stehen (wie beim Dichter), dann drei Takte
function zeile(v,name,teil,reim,wer){var S=[],b=[],be=[],g=[],t=[],pos=0,takt=0;
 (v.match(/\$A|[A-Za-z']+/g)||[]).forEach(function(w){var N=w==='$A',k=N?name:w,d=TX.silben[k.toLowerCase()],T=N?dichter().hilfe.silbenVon(name).t:d?d.split('-'):[w];g.push(k.toLowerCase());t.push(T.join('-').toLowerCase());
  T.forEach(function(s,i){var x=N||T.length>1?(T.length===1||s===s.toUpperCase()?1:0):takt%2?0:1;if(x&&pos%2||!x&&N&&!i&&pos%2===0)pos++;S.push(s.toLowerCase());b.push(pos++);be.push(x);if(!N)takt++});if(N)takt+=2});
 return{text:v.replace('$A',function(){return name}),silben:S,schlag:b,teil:teil,reim:reim,takte:Math.max(2,Math.ceil(pos/4)),betont:be,gesungen:g.join(' '),teilung:t.join(' '),wer:wer.split(''),art:''}}

function lied(l,m,seed,zuletzt){
 if(aus()||!l||!m||!Array.isArray(l.zeilen))return null;daten();
 var H=dichter()&&dichter().hilfe;if(!H)return null;
 var F=H.lies(m,[]),f={},k,rnd=wuerfel(String(seed)+'|moench|'+(m.id!=null?m.id:m.nr)),tot=F.wir.filter(function(p){return p[2]}),messe=F.art==='gefallen'||tot.length>0,P=[],i;
 for(k in F.flag)f[k]=F.flag[k];
 if(!messe&&F.art==='kommentar')return null;      // „stille“ und Taten ohne Kampf: dafür gibt es hier keine Geschichte
 // ── Tatsachen des Dichters: Paare aus seinen Strophen, ohne Refrain und ohne bloße Kommentare ──
 for(i=0;i+1<l.zeilen.length;i+=2)if(l.zeilen[i].teil!=='chorus')P.push({id:String(l.paare[i/2]),z:[l.zeilen[i],l.zeilen[i+1]]});
 var K=P.filter(function(p){return!/^ko/.test(p.id)});if(K.length)P=K;
 var gesagt=' '+P.map(function(p){return p.z[0].gesungen+' '+p.z[1].gesungen}).join(' ')+' ';
 function genannt(p){var n=H.rufname(p,[]);return!!n&&gesagt.indexOf(' '+n.toLowerCase()+' ')>=0}
 // ── Die Tat, von der der Dichter singt (sonst keine Führung durch die Reliquien) ──
 var tp=P.filter(function(p){return/^(ta|wa)/.test(p.id)})[0],tat=null;
 if(tp&&!messe){var T=F.taten.filter(function(t){return t.art!=='umgehauen'&&(genannt(t.o)||t.t&&genannt(t.t))}).sort(function(a,b){return(genannt(b.o)+!!(b.t&&genannt(b.t)))-(genannt(a.o)+!!(a.t&&genannt(a.t)))||H.WERT[b.art]-H.WERT[a.art]});tat=T[0]||null}
 var gesang=messe?'messe':!F.kampf?'ludus':tat&&rnd(2)?'wunden':F.art==='unentschieden'?'remis':F.art;
 if(tat&&gesang==='wunden'){f[tat.art]=1;if(tat.wir)f.unser=1;var gr=tat.waffe!==null&&H.GRUPPE[tat.waffe];if(gr){f[gr]=1;f.waffe=1}}
 // ── Wer ist $A? Beim eigenen Toten einer der Toten, sonst wen der Dichter nennt ──
 var L=messe&&tot.length?tot:F.wir,G=L.filter(function(p){return H.rufname(p,[])}),nah=G.filter(genannt);if(nah.length)G=nah;
 var a=G.length?G[rnd(G.length)]:null,name=a?H.rufname(a,[]):null;if(messe&&!name)return null;
 if(name)f.name=1;if(a&&!a[2])f['A+']=1;if(tot.length>1)f.mehr=1;
 // ── Die Geschichte: erst frische, dann meist die mit der genaueren Bedingung ──
 var alt=(Array.isArray(zuletzt)?zuletzt:[]).filter(function(x){return x&&x.stil==='moench'}),frueher={},eben={};
 alt.forEach(function(x,i){(x.paare||[]).forEach(function(p){frueher[p]=1;if(i>=alt.length-SPERRE)eben[p]=i+1})});
 function gilt(b){return!b||b.split(' ').every(function(x){return x[0]==='!'?!f[x.slice(1)]:!!f[x]})}
 function nimm(L,siebe){siebe.forEach(function(g){var V=g?L.filter(g):[];if(V.length)L=V});return L[rnd(L.length)]}
 function neu(p){return!frueher[p[0]]}
 function eigen(p){return p[p.length===5?1:2].replace(/\bname\b|A\+/g,'').trim()!==''}
 var anlass=gesang==='remis'||gesang==='ludus'?F.art:gesang,Q=TX.geschichten.filter(function(p){return p[1]===anlass&&gilt(p[2])}),enden={};
 if(!Q.length)return null;
 P.forEach(function(p){p.z.forEach(function(z){enden[ende(z.text)]=1})});
 function reimtNeu(t){return t.every(function(v){return!enden[ende(v)]})}
 var aelteste=Math.min.apply(null,Q.map(function(p){return eben[p[0]]||0}));      // 0 = keine der letzten sechs; waren alle dran, die am längsten nicht gesungene
 var g=nimm(Q,[function(p){return(eben[p[0]]||0)===aelteste},neu,function(p){return gesang==='messe'||reimtNeu(p[4].concat(p[6]))},rnd(3)?eigen:null]),ids=[g[0]],W=FOLGEN[rnd(6)],V=W[0],X=W[1],Y=W[2],Z=[],n=0,einzug=rnd(3);
 g[4].concat(g[6]).forEach(function(v){enden[ende(v)]=1});
 // ── Zeilen ──
 function paar(v,teil,wer){var r='ABCDEFGH'[n++];v.forEach(function(t,i){Z.push(zeile(t,name,teil,r,wer[i]))})}
 function fakt(p,wer){var r='ABCDEFGH'[n++];p.z.forEach(function(z,i){var y={},k;for(k in z)y[k]=z[k];y.teil='verse';y.reim=r;y.wer=wer[i].split('');y.art='';Z.push(y)});ids.push(p.id)}
 function antwort(L){var p=nimm(L.filter(function(p){return gilt(p[1])}),[neu,function(p){return reimtNeu([p[2],p[3]])}]);ids.push(p[0]);enden[ende(p[2])]=enden[ende(p[3])]=1;paar([p[2],p[3]],'wit',[p[4][0],p[4][1]])}
 paar(g[4],'verse',einzug===0?['TGD','TGD']:einzug===1?[V,'TGD']:[V,X+Y]);
 if(gesang==='messe'){antwort(g[5].slice(0,1));antwort(g[5].slice(1))}
 else if(gesang==='wunden'){fakt(tp,[V,X+Y]);antwort(TX.reliquie1);antwort(TX.reliquie2)}
 else{fakt(P[0],[V,X+Y]);
  // Mit sehr langen Namen bliebe das Lied nicht getragen: dann fällt die zweite Tatsache weg
  if(P[1]&&10+P[0].z[0].takte+P[0].z[1].takte+P[1].z[0].takte+P[1].z[1].takte<=MAXTAKTE)fakt(P[1],[X,Y]);antwort(g[5])}
 paar(g[6],'chorus',['TGD','TGD']);
 Z.forEach(function(z,i){var v=Z[i-1];z.art=z.wer.length>1?'zusammen':v&&v.reim===z.reim&&v.wer.join()!==z.wer.join()?'ruf':'solo'});
 var mel=MEL[gesang];if(gesang==='sieg'&&(f.aussen||f.haushoch||f.serie))mel='pracht';
 if(alt.length&&alt[alt.length-1].melodie==='choral-'+mel&&TAUSCH[mel])mel=TAUSCH[mel];
 return{format:'astra-lyrics/1',titel:g[3].replace('$A',function(){return name}),stil:'moench',gesang:gesang,ernst:messe,zeilen:Z,paare:ids,melodie:'choral-'+mel,bpm:BPM[mel],warnungen:(l.warnungen||[]).slice()}}

var R={lied:lied,texte:texte,lade:lade,aus:aus,_zeile:function(v,n){daten();return zeile(v,n,'verse','A','T')},SPERRE:SPERRE};
root.AT3KAMPFCHORAL=R;if(NODE)module.exports=R;
})(typeof self!=='undefined'?self:globalThis);
