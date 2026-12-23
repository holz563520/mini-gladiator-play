// WAS DIE DATEI TUT: Die sechs Rätsel der Boss-Geschichte „The Ten Creditors“ (Schritt BO5, BOSSE_FAHRPLAN.md; self.AT3RAETSEL). Nur Rechnung, ohne Bild und Text, gedacht für den Weltkern.
// Jedes Rätsel entsteht fest aus (art, seed), hat genau eine Lösung und braucht jeden Hinweis: fehlt einer, bleiben mindestens zwei Antworten möglich. Gleicher Seed, gleiches Rätsel, für immer
// (die Kennzahl in tests/at3-bo5.cjs hält das fest; wer hier Würfel ändert, ändert laufende Spielstände).
//
// Schnittstelle (fest, siehe Fahrplan):
//  baue(art, seed, {hinweise}) → {art, frage, tafel, saetze, antworten}, ohne Lösung und ohne Seed, darf so ins Fenster. Alles Kennungen, die Texte stehen in sprache/raetsel-en.json.
//   saetze = [{id, von, w}]: von = wer es sagt (Becher, Zeuge), w = Werte für den Satz · antworten = [{id, weg}]: weg = durch einen Hinweis gestrichen
//   hinweise = Zahl geschenkter Hilfen (Molar, Crispins Bettler): je Hilfe eine falsche Antwort gestrichen, zwei bleiben immer übrig. Melodie: die ersten Töne stehen schon da (tafel.fest), höchstens drei.
//  pruefe(art, seed, antwort) → true/false. antwort = Kennung aus antworten; Melodie: fünf Töne als Liste oder Text („GADCE“)
//  loesungen(art, seed, ohne) nur unter Node für Tests: alle möglichen Antworten, wahlweise ohne den Hinweis Nummer „ohne“ (Reihenfolge wie saetze; Melodie: 2 = der Zettel selbst)
//  arten = ['bettler','melodie','becher','faehrten','lieferbuch','zeugen']
// Im Spielfenster nie laden: Dort kommt nur das Ergebnis von baue() an, geprüft wird im Weltkern (die Tafel ludus/raetsel-tafel.js kennt weder Seed noch Lösung).
// Kosten: nur beim Öffnen gerechnet, nichts je Tick oder Bild, nichts wächst mit der Welt. Notausschalter ?bo5=0 und ?bo=0: das Modul fehlt dann, übrig bleibt der gerade Weg.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';
if(/[?&]bo5?=0(?![0-9])/.test(Q))return;

// ── Würfel: fest aus Art und Seed ──
function hash(s){var h=2166136261,i;for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function wuerfel(s){var a=hash(s);function r(){a=(a+0x6D2B79F5)|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
 return{n:function(n){return Math.floor(r()*n)},aus:function(L){return L[Math.floor(r()*L.length)]},misch:function(L){L=L.slice();for(var i=L.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=L[i];L[i]=L[j];L[j]=t}return L}}}
function zieh(R,L,n){return R.misch(L).slice(0,n)}
function bis(n){var L=[];for(var i=0;i<n;i++)L.push(i);return L}

// Jede Art: neu(R) → Rätsel oder null (nächster Wurf) · geht(T, ohne) → mögliche Antworten ohne den Hinweis Nummer „ohne“ (−1 = mit allen) · zahl(T) = wie viele Hinweise es gibt
var ART={};

// ── 1 Wer ist der König? Fünf Bettler, zwei sichtbare Merkmale, ein Satz zum Platz ──
var BETTLER=['lefty','mumbles','oldpia','crumb','soot','knuckle','gristle','nettie','wheeze','barnaby','twig','dregs'];
var MERKMAL={hands:['clean','dirty'],bowl:['full','empty'],shoes:['new','holes'],supper:['meat','bread']};   // vorn steht, was zum König passt
function platzPasst(s,i,P){var x=s.w?P.map(function(p){return p.id}).indexOf(s.w.name):-1;
 return s.id==='end'?i>0&&i<4:s.id==='middle'?i!==2:s.id==='beside'?i!==x&&Math.abs(i-x)!==1:i<x}
ART.bettler={neu:function(R){var F=Object.keys(MERKMAL),f=zieh(R,F,2).sort(function(a,b){return F.indexOf(a)-F.indexOf(b)}),N=zieh(R,BETTLER,5),S=R.misch(bis(8)),art=R.aus(['end','middle','beside','left']);
  var P=N.map(function(n,i){var w={};f.forEach(function(k){w[k]=MERKMAL[k][R.n(5)<3?0:1]});return{id:n,werte:w,spruch:S[i]}});
  var platz=art==='end'||art==='middle'?{id:art}:{id:art,w:{name:R.aus(N)}},T={frage:'bettler',tafel:{felder:f,plaetze:P},saetze:R.misch([{id:f[0]},{id:f[1]},platz]),antworten:N};
  // Der im Satz Genannte darf schon wegen seiner Merkmale nicht der König sein, sonst hinge die Lösung an einer Spitzfindigkeit
  if(platz.w){var g=P[N.indexOf(platz.w.name)];if(f.every(function(k){return g.werte[k]===MERKMAL[k][0]}))return null}
  return T},
 zahl:function(){return 3},
 geht:function(T,ohne){var P=T.tafel.plaetze;return P.filter(function(p,i){return T.saetze.every(function(s,k){return k===ohne||(MERKMAL[s.id]?p.werte[s.id]===MERKMAL[s.id][0]:platzPasst(s,i,P))})}).map(function(p){return p.id})}};

// ── 2 Die Melodie: ein angebissener Zettel mit fünf Tönen, ein Satz zum fehlenden Ton, rückwärts spielen ──
var TOENE=['C','D','E','G','A'],ALLE=null;
function folgen(){if(ALLE)return ALLE;ALLE=[];for(var n=0;n<3125;n++){var s='',m=n;for(var i=0;i<5;i++){s+=TOENE[m%5];m=Math.floor(m/5)}ALLE.push(s)}return ALLE}
function dreh(s){return s.split('').reverse().join('')}
ART.melodie={neu:function(R){var einmal=R.n(2)===0,L=einmal?R.misch(TOENE):bis(5).map(function(){return R.aus(TOENE)}),b=R.n(5),k=(b+1+R.n(4))%5;if(!einmal)L[b]=L[k];
  var s=L.join(''),v={};L.forEach(function(t){v[t]=1});if(s===dreh(s)||Object.keys(v).length<3)return null;
  return{frage:'melodie',tafel:{zettel:L.map(function(t,i){return i===b?null:t})},saetze:[{id:'back'},einmal?{id:'once'}:{id:'same',w:{platz:k+1}}],antworten:TOENE.slice()}},
 zahl:function(){return 3},
 geht:function(T,ohne){var Z=T.tafel.zettel,s=T.saetze[1],b=Z.indexOf(null);
  function passt(f){return(ohne===2||Z.every(function(t,i){return t===null||f[i]===t}))&&(ohne===1||(s.id==='once'?TOENE.every(function(t){return f.indexOf(t)>=0}):f[b]===f[s.w.platz-1]))}
  return folgen().filter(function(f){return passt(dreh(f))||ohne===0&&passt(f)})}};

// ── 3 und 6 Genau ein Spruch ist wahr: yes = a ist es · not = a ist es nicht · or = a oder b ist es ──
function wahr(s,x){return s.id==='yes'?s.w.a===x:s.id==='not'?s.w.a!==x:s.w.a===x||s.w.b===x}
function sprueche(R,N,formen){var schon={},arten={},S=[];
 for(var i=0;i<N.length;i++){var f=R.aus(formen),andere=R.misch(N.filter(function(n){return n!==N[i]})),s;
  if(f==='ich')s={id:'yes',w:{a:N[i]}};else if(f==='ichnicht')s={id:'not',w:{a:N[i]}};else if(f==='yes'||f==='not')s={id:f,w:{a:andere[0]}};
  else{var p=[andere[0],andere[1]].sort(function(a,b){return N.indexOf(a)-N.indexOf(b)});s={id:'or',w:{a:p[0],b:p[1]}}}
  var k=s.id+s.w.a+(s.w.b||'');if(schon[k])return null;schon[k]=arten[s.id]=1;s.von=N[i];S.push(s)}
 return Object.keys(arten).length>1?[{id:'one'}].concat(S):null}
// Ohne die Regel „genau einer ist wahr“ (Nummer 0) ist alles möglich. Fehlt ein Spruch, kann er wahr oder falsch gewesen sein: unter den übrigen darf dann keiner oder einer stimmen.
function eineWahr(T,ohne){if(ohne===0)return T.antworten.slice();return T.antworten.filter(function(x){var n=0;T.saetze.forEach(function(s,i){if(i&&i!==ohne&&wahr(s,x))n++});return n===1||ohne>0&&n===0})}
var BECHER=['gold','silver','clay','horn','bone','tin','glass','wood'];
ART.becher={neu:function(R){var N=zieh(R,BECHER,4),S=sprueche(R,N,['ich','ichnicht','yes','not','or']);return S&&{frage:'becher',tafel:{becher:N},saetze:S,antworten:N}},zahl:function(){return 5},geht:eineWahr};
var ZEUGEN=['baker','sexton','widow','barber','chandler','gravedigger','fishwife','clerk','cook','locksmith'];
ART.zeugen={neu:function(R){var N=zieh(R,ZEUGEN,3),S=sprueche(R,N,['ichnicht','yes','not']);return S&&{frage:'zeugen',tafel:{zeugen:N,beute:R.n(6)},saetze:S,antworten:N}},zahl:function(){return 4},geht:eineWahr};

// ── 4 Vier Fährten: drei Merkmale, jede falsche Fährte verrät sich an genau einem ──
var SPUR={depth:['deep','shallow'],hole:['yes','no'],hounds:['under','over'],stride:['long','short'],sow:['yes','no']};   // vorn steht, was zu Harl passt; hounds under = seine Stiefel stehen auf den Pfoten
ART.faehrten={neu:function(R){var K=Object.keys(SPUR),f=zieh(R,K,3).sort(function(a,b){return K.indexOf(a)-K.indexOf(b)}),L=R.misch([-1,0,1,2]);
  return{frage:'faehrten',tafel:{felder:f,spuren:L.map(function(falsch,i){var w={};f.forEach(function(k,j){w[k]=SPUR[k][j===falsch?1:0]});return{id:String(i+1),werte:w}})},saetze:R.misch(f).map(function(k){return{id:k}}),antworten:['1','2','3','4']}},
 zahl:function(){return 3},
 geht:function(T,ohne){return T.tafel.spuren.filter(function(p){return T.saetze.every(function(s,k){return k===ohne||p.werte[s.id]===SPUR[s.id][0]})}).map(function(p){return p.id})}};

// ── 5 Das Lieferbuch: In einem Keller entsteht mehr Wurst, als die Tiere hergeben ──
var KELLER=['tannery','mill','river','chapel','brewery','school','bathhouse','townhall'];
ART.lieferbuch={neu:function(R){var N=zieh(R,KELLER,4),x=R.n(4),p=60+5*R.n(5),g=20+5*R.n(4);
  var K=N.map(function(n,i){var s=1+R.n(6),z=1+R.n(6);return{id:n,pigs:s,goats:z,pounds:s*p+z*g+(i===x?30+5*R.n(9):-5*(1+R.n(4)))}});
  function groesster(f){var m=0;K.forEach(function(k,i){if(f(k)>f(K[m]))m=i});return m}
  // Weder die meiste Wurst noch die meiste Wurst je Tier darf den Keller verraten: Man muss mit beiden Zahlen rechnen
  if(groesster(function(k){return k.pounds})===x||groesster(function(k){return k.pounds/(k.pigs+k.goats)})===x)return null;
  return{frage:'lieferbuch',tafel:{keller:K},saetze:[{id:'pig',w:{zahl:p}},{id:'goat',w:{zahl:g}},{id:'more'}],antworten:N}},
 zahl:function(){return 3},
 // Fehlt eine Zahl, gilt alles als möglich, was ein Schwein (40 bis 100 Pfund) oder eine Ziege (10 bis 50) hergeben könnte
 geht:function(T,ohne){var p=ohne===0?40:T.saetze[0].w.zahl,g=ohne===1?10:T.saetze[1].w.zahl;return T.tafel.keller.filter(function(k){return ohne===2||k.pounds>k.pigs*p+k.goats*g}).map(function(k){return k.id})}};

// ── Bauen und prüfen ──
var LETZT={};
function gut(A,T){if(A.geht(T,-1).length!==1)return false;for(var i=0;i<A.zahl(T);i++)if(A.geht(T,i).length<2)return false;return true}
function hole(art,seed){if(!Object.prototype.hasOwnProperty.call(ART,art))return null;var k=art+':'+seed;if(LETZT.k===k)return LETZT.T;
 var A=ART[art],R=wuerfel('BO5:'+k),T=null;for(var i=0;i<20000&&!T;i++){T=A.neu(R);if(T&&!gut(A,T))T=null}
 if(!T)throw new Error('BO5: no puzzle for '+k);LETZT={k:k,T:T,x:A.geht(T,-1)[0]};return T}
function loesung(art,seed){return hole(art,seed)?LETZT.x:null}
function baue(art,seed,wie){var T=hole(art,seed);if(!T)return null;var x=LETZT.x,n=Math.max(0,Math.floor(wie&&+wie.hinweise||0)),E=JSON.parse(JSON.stringify(T)),weg={};
 if(art==='melodie'){if(n)E.tafel.fest=x.slice(0,Math.min(3,n)).split('')}
 else wuerfel('BO5h:'+art+':'+seed).misch(T.antworten.filter(function(a){return a!==x})).slice(0,Math.min(n,T.antworten.length-2)).forEach(function(a){weg[a]=1});
 return{art:art,frage:E.frage,tafel:E.tafel,saetze:E.saetze,antworten:E.antworten.map(function(a){return{id:a,weg:!!weg[a]}})}}
function pruefe(art,seed,antwort){var x=loesung(art,seed);if(x===null||antwort==null)return false;return(Array.isArray(antwort)?antwort.join(''):String(antwort))===x}

var API={arten:['bettler','melodie','becher','faehrten','lieferbuch','zeugen'],baue:baue,pruefe:pruefe};
if(NODE){API.loesungen=function(art,seed,ohne){return ART[art].geht(hole(art,seed),ohne==null?-1:ohne)};module.exports=API}
root.AT3RAETSEL=API;
})(typeof self!=='undefined'?self:typeof globalThis!=='undefined'?globalThis:this);
