// WAS DIE DATEI TUT: Lateinlieder über echte Kämpfe und Ereignisse (AT3 Schritt BD19, BARDE_FAHRPLAN.md): self.AT3KAMPFLATEIN. Reine Rechnung, auch in Node.
// lied(l, meldung, seed, zuletzt) → fertiges Lied wie AT3REPERTOIRE.lied (astra-lyrics/1, je Zeile wer, art, sinn, bei Latein laut) oder null. l = AT3DICHTER.lied(meldung, …), davon nur der Titel.
//   Tullius verkündet auf Latein, was in der Meldung steht (sinn = wahre Bedeutung für die Untertitel), die anderen beiden übersetzen es falsch, der Refrain zu dritt ist wieder lateinisch.
//   Ist ein eigener Mann gefallen: Grabinschrift, ganz lateinisch, nur Leier und Knochenflöte, ohne falsche Übersetzung, ernst:true.
//   zuletzt (freiwillig) = [{paare:[Kennung]}, …] der letzten Lieder: was dort steht, kommt erst wieder dran, wenn nichts anderes passt. null bei unbekanntem Anlass („stille“), dann singt Tullius wie gewohnt.
// Wie oft das vorkommt, entscheidet AT3REPERTOIRE.kampflied. Gelesen wird die Meldung vom Dichter (AT3DICHTER.hilfe), damit beide dasselbe für wahr halten.
// Texte: sprache/barde-latein-en.json (Aufbau dort im Kopf), im Browser zuerst texte(json) oder lade(basis). Platzhalter: $A eigener, $B Gegner, $T Täter, $O Opfer, immer Nominativ. Fehlt einer, fällt die Zeile aus.
// Bedingungen: duell, solo, gruppe, mensch (Gegner ist kein Tier), tier, tot (Opfer tot), A+ A- B+ B- T+ O+ (lebt, tot), alletot (alle Gegner tot), Todesarten, Waffen, Ereignisse, Lage wie in dichter.js.
// Takt: betonte Silben auf die Schläge 0 und 2 jedes Takts, davor notfalls eine Pause; mit langem Namen drei Takte statt zwei, länger nie.
// Namen: römisch klingende bekommen eine lateinische Lautschrift (name), alle anderen spricht Astra wie in den englischen Liedern.
// Notausschalter ?bd19=0 (auch ?bd=0).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&!!module.exports,TX=null,LADT=null,MAXTAKTE=3;
var WAFFE={spear:'speer',javelin:'speer',trident:'dreizack'};
function aus(){return /[?&]bd(19)?=0(?![0-9])/.test(root.location&&root.location.search||'')}
function texte(t){if(!t||!t.zeilen||!t.silben)throw new Error('barde-latein-en.json passt nicht');TX=t;return t}
function lade(basis){if(TX)return Promise.resolve(TX);return LADT||(LADT=fetch((basis||'')+'sprache/barde-latein-en.json').then(function(r){if(!r.ok)throw new Error('barde-latein-en.json: '+r.status);return r.json()}).then(texte).catch(function(e){LADT=null;throw e}))}
function daten(){if(!TX&&NODE)texte(require('../sprache/barde-latein-en.json'));if(!TX)throw new Error('AT3KAMPFLATEIN: erst texte() oder lade()');return TX}
function dichter(){return root.AT3DICHTER||(NODE?require('./dichter.js'):null)}
// Zufall aus Text, wie dichter.js: auf jedem Gerät gleich
function wuerfel(s){var x=2166136261;for(var i=0;i<s.length;i++)x=Math.imul(x^s.charCodeAt(i),16777619);return function(n){x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x/4294967296*n)}}

// ── Aussprache ── wie die Lautschrift in repertoire.js, dazu ae und oe, ai, y, ph, th, ch und nasales n vor der nächsten Silbe
function laut(S,st){return S.map(function(x,i){var k=x.toLowerCase(),end=i===S.length-1,n=end?'':S[i+1].toLowerCase();
 k=k.replace(/^i(?=[aeou])/,'j').replace(/y/g,'i').replace(/ph/g,'f').replace(/th/g,'t').replace(/ch/g,'k').replace(/qu/g,'kw').replace(/ngu(?=[aeio])/g,'ngw').replace(/x/g,'ks').replace(/c/g,'k');
 if(i&&/n$/i.test(S[i-1])&&/^gu[aeio]/.test(k))k='gw'+k.slice(2);
 k=k.replace(/ae|oe/g,end&&/[ao]e$/.test(k)?'%':'&').replace(/ai/g,'Y').replace(/au/g,'W').replace(/n(?=[kg])/g,'N');
 if(/^[cgkqx]/.test(n))k=k.replace(/n$/,'N');
 if(/[lr]$/.test(k)&&n[0]===k.slice(-1))k=k.slice(0,-1);
 k=k.replace(/a/g,'A').replace(/o(?=s$)|o$/,'#').replace(/o/g,'O').replace(/e$/,end?'%':'E').replace(/e/g,'E').replace(/i(?=[a-zA-Z])/g,'I').replace(/u(?=[a-zA-Z])/g,'U').replace(/#/g,'o').replace(/%/g,'e').replace(/&/g,'E');
 return i===st?k.replace(/([AEIOUWYeiou])/,"'$1"):k}).join('')}
// Klingt der Name römisch? Endung und nur Buchstaben, die Latein kennt. Sonst liest ihn Astra (Finn, Rook, Hawk)
function roemisch(k){return !/[jkw]|ee|oo|sh|gh|ck|[^aeiouy]{4}/.test(k.replace(/^j/,'i'))&&/[aeiouy].*(us|a|o|ix|ax|ex|ox|is|as|es|os|or|er|on|ens|ans)$/.test(k)}
// Silben nach lateinischer Regel: ein Mitlaut gehört zur nächsten Silbe, von mehreren der letzte (Verschlusslaut mit l oder r bleibt zusammen)
function trenne(k){var V=[],r=/qu(?=[aeiouy])|ae|au|oe|ai|[aeiouy]/g,m;while(m=r.exec(k)){if(m[0]==='qu')continue;if(m[0]==='i'&&m.index===0&&/[aeou]/.test(k[1]||''))continue;V.push([m.index,m.index+m[0].length])}
 if(!V.length)return[k];var S=[],ab=0;for(var i=0;i<V.length-1;i++){var c=k.slice(V[i][1],V[i+1][0]),n=/(qu|ch|th|ph|[bcdfgpt][lr])$/.test(c)?2:c.length?1:0;if(c==='x')n=0;var z=V[i+1][0]-n;S.push(k.slice(ab,z));ab=z}S.push(k.slice(ab));return S}
// Lange vorletzte Silbe ohne Wörterbuch: nur an der Endung zu erkennen (Hadrianus, Theodorus), sonst betont Latein die drittletzte (Romulus)
var LANG=/([aeiou]n(us|a|o)|[au]t(us|a)|[ai]v(us|a)|os(us|a)|a[lr]is|[ou]r(us|a))$/;
function name(n){var k=n.toLowerCase();if(!roemisch(k)){var s=dichter().hilfe.silbenVon(n);return{t:s.t,laut:null}}
 var S=trenne(k),f=dichter().hilfe.namen()[k],st=0,i,p=0;
 if(f){var F=f.split('-'),o=0;for(i=0;i<F.length&&!(F[i]===F[i].toUpperCase());i++)o+=F[i].length;o+=(F[i]||'').search(/[AEIOUY]/);for(i=0;i<S.length;i++){if(o>=p&&o<p+S[i].length)st=i;p+=S[i].length}}
 else if(S.length>2)st=/[^aeiouy]$|ae|au|oe/.test(S[S.length-2])||LANG.test(k)?S.length-2:S.length-3;
 return{t:S.map(function(x,j){return j===st?x.toUpperCase():x}),laut:laut(S,st)}}

// ── Zeilen ──
function gross(s){return s===s.toUpperCase()}
function setze(z,W){      // W = [{w: Wort, t: Silben, st: betonte Silben}]; betont auf 0, 2, 4 …
 var pos=0;z.silben=[];z.schlag=[];z.betont=[];
 W.forEach(function(w){w.t.forEach(function(s,i){var be=w.st[i];if(be&&pos%2)pos++;else if(!be&&i===0&&w.t.length>1&&pos%2===0)pos++;z.silben.push(s.toLowerCase());z.schlag.push(pos);z.betont.push(be?1:0);pos++})});
 z.takte=Math.max(2,Math.ceil(pos/4));z.gesungen=W.map(function(w){return w.w}).join(' ');z.teilung=W.map(function(w){return w.t.join('-').toLowerCase()}).join(' ');return z}
function fuelle(s,slots){return s.replace(/\$([ABTO])/g,function(x,k){return slots[k]})}
function latein(text,teilung,sinn,slots,teil,reim,wer){var L={},z={text:fuelle(text,slots),teil:teil,reim:reim,wer:wer.split(''),art:'',sinn:fuelle(sinn,slots)};
 setze(z,teilung.split(' ').map(function(w){var S,n;if(w[0]==='$'){n=name(slots[w[1]]);var k=slots[w[1]].toLowerCase();if(n.laut)L[k]=n.laut;return{w:k,t:n.t,st:n.t.map(function(s){return n.t.length===1||gross(s)})}}
  S=w.split('-');L[S.join('').toLowerCase()]=laut(S,Math.max(0,S.map(gross).indexOf(true)));return{w:S.join('').toLowerCase(),t:S,st:S.map(gross)}}));
 z.laut=L;return z}
function englisch(text,teil,reim,wer){var n=0;return setze({text:text,teil:teil,reim:reim,wer:wer.split(''),art:''},(text.match(/[A-Za-z']+/g)||[]).map(function(w){var k=w.toLowerCase(),t=(TX.silben[k]||k).split('-'),st=t.length>1?t.map(gross):[n%2===0];n+=t.length;return{w:k,t:t,st:st}}))}
function ende(t){return t.match(/[A-Za-z']+/g).pop().toLowerCase()}

function lied(l,m,seed,zuletzt){
 if(aus()||!l||!m)return null;daten();
 var H=dichter()&&dichter().hilfe;if(!H)return null;
 var F=H.lies(m,[]),f={},k,rnd=wuerfel(String(seed)+'|latein|'+(m.id!=null?m.id:m.nr)),tot=F.wir.filter(function(p){return p[2]}),slots={},belegt=[],tat=null;
 for(k in F.flag)f[k]=F.flag[k];
 function ruf(p,s){var n=p&&H.rufname(p,belegt);if(n){belegt.push(n);slots[s]=n}return n}
 var grab=F.art==='gefallen'||tot.length>0;
 if(!grab&&F.art==='kommentar'&&!F.taten.length)return null;
 if(F.taten.length){var T=F.taten.slice().sort(function(a,b){return H.WERT[b.art]-H.WERT[a.art]}).filter(function(t,i,a){return H.WERT[t.art]>=H.WERT[a[0].art]-20});tat=T[rnd(T.length)]}
 // ── Wer kommt vor? Höchstens zwei Namen. Täter und Opfer der Tat, sonst irgendwer ──
 var a,b;
 if(grab)a=(tot.length?tot:F.wir)[rnd((tot.length?tot:F.wir).length||1)];
 else{a=tat&&(tat.wir?tat.o:tat.t)||F.wir[rnd(F.wir.length||1)];b=tat&&(tat.wir?tat.t:tat.o)||F.die[rnd(F.die.length||1)]}
 ruf(a,'A');if(b&&!F.tier)ruf(b,'B');
 if(a)f[a[2]?'A-':'A+']=1;if(b)f[b[2]?'B-':'B+']=1;
 if(F.kampf){f.kampf=1;f[F.tier?'tier':'mensch']=1;if(F.wir.length>1)f.gruppe=1;if(F.die.length>1&&F.die.every(function(p){return p[2]}))f.alletot=1}
 if(tat&&!grab){var t=tat.wir?slots.B:slots.A,o=tat.wir?slots.A:slots.B;if(tat.t&&t)slots.T=t;if(o)slots.O=o;f[tat.art]=1;f[tat.o[2]?'tot':'O+']=1;if(tat.t&&!tat.t[2])f['T+']=1;
  if(tat.waffe!==null){var g=H.GRUPPE[tat.waffe];if(g)f[g]=1;if(WAFFE[tat.waffe])f[WAFFE[tat.waffe]]=1}}
 if(slots.A)f.name=1;

 // ── Zeilen wählen: erst solche, die lange nicht dran waren und kein Endwort wiederholen ──
 var alt={},enden={},benutzt={},ids=[],Z=[],n=0;(Array.isArray(zuletzt)?zuletzt:[]).forEach(function(x){(x&&x.paare||[]).forEach(function(p){alt[p]=1})});
 function passt(p){return (!p[1]||p[1].split(' ').every(function(x){return f[x]}))&&(p.join(' ').match(/\$[ABTO]/g)||[]).every(function(s){return slots[s[1]]})}
 function bau(p,teil,wer){var r='ABCDEFG'[n],c=teil==='chorus',y=[latein(p[2],p[3],p[4],slots,teil,r,wer[0])];
  y.push(p.length>6?latein(p[5],p[6],p[7],slots,teil,r,wer[1]):englisch(p[5],teil,r,wer[1]));return y}
 // Listen der Reihe nach; vorzug = Einträge mit eigener Bedingung zuerst (sie passen genauer)
 function nimm(L,teil,wer,vorzug){var K=L.filter(function(p){return !benutzt[p[0]]&&passt(p)}).map(function(p){return{p:p,z:bau(p,teil,wer)}}).filter(function(x){return x.z[0].takte<=MAXTAKTE&&x.z[1].takte<=MAXTAKTE});if(!K.length)return false;
  [function(x){return !x.z.some(function(z){return enden[ende(z.text)]})},function(x){return !alt[x.p[0]]},vorzug&&rnd(4)?function(x){return !!x.p[1]}:null].forEach(function(g){var V=g?K.filter(g):[];if(V.length)K=V});
  var w=K[rnd(K.length)];benutzt[w.p[0]]=1;ids.push(w.p[0]);w.z.forEach(function(z){enden[ende(z.text)]=1;Z.push(z)});n++;return true}
 var X=TX.zeilen,mel,titel,E=['GD','G','D','GD'];function antwort(){return['T',E[rnd(4)]]}
 if(grab){mel=TX.melodien.grab;
  nimm(X.grab_anfang,'verse',['T','T'],true);nimm(X.grab_mitte,'verse',['D','D']);nimm(X.grab_refrain,'chorus',['TGD','TGD']);nimm(X.grab_mitte,'verse',['T','T'],true);nimm(X.grab_schluss,'verse',['D','TGD']);
  titel=slots.A?TX.titel.grab:TX.titel.grab_ohne}
 else{var erst=F.kampf?X[F.art]:F.art==='kommentar'?X.tat:X.ereignis,zwei=F.kampf&&tat?X.tat:F.kampf?X.kommentar:F.art==='kommentar'?X.tat:X.ereignis,REF=['TGD','TGD'];mel=TX.melodien[F.art]||TX.melodien.anderes;
  if(!nimm(erst,'verse',antwort(),true)&&F.art==='kommentar')return null;
  if(!nimm(zwei,'verse',antwort()))nimm(X.kommentar,'verse',antwort());
  nimm(X.refrain,'chorus',REF,true);nimm(X.kommentar,'verse',antwort());if(F.art!=='niederlage')nimm(X.kommentar,'verse',antwort());nimm(X.refrain,'chorus',REF);
  titel=TX.titel[F.kampf?'kampf':'ereignis']}
 Z.forEach(function(z,i){z.art=z.wer.length>1&&(z.teil==='chorus'||z.laut)?'zusammen':z.laut?'solo':'ruf'});
 titel=titel[rnd(titel.length)].replace(/\$A/,function(){return slots.A}).replace(/\$(?!A)/,function(){return l.titel});
 return{format:'astra-lyrics/1',titel:titel,stil:'latein',ernst:grab,zeilen:Z,paare:ids,melodie:mel[0],bpm:mel[1],warnungen:(l.warnungen||[]).slice()}}

var R={lied:lied,name:name,_zeile:{latein:function(){daten();return latein.apply(null,arguments)},englisch:function(){daten();return englisch.apply(null,arguments)}},texte:texte,lade:lade,aus:aus,MAXTAKTE:MAXTAKTE};
root.AT3KAMPFLATEIN=R;if(NODE)module.exports=R;
})(typeof self!=='undefined'?self:globalThis);
