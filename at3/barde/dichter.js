// WAS DIE DATEI TUT: Der Dichter des Barden (AT3 Schritt BD2, BARDE_FAHRPLAN.md): macht aus einer Meldung ein englisches Spottlied. Reine Rechnung, auch in Node.
// lied(meldung, seed, alt) → {format:'astra-lyrics/1', titel, zeilen:[{text, silben, schlag, teil, reim, takte, betont, gesungen, teilung}], paare:[Kennung], melodie, bpm, warnungen}; null bei ?bd=0 / ?bd2=0.
// silben: Silben klein geschrieben; schlag: Viertel ab Zeilenbeginn je Silbe (0 = erster Schlag, 4 Schläge je Takt), wie syllables[].beat in Astra G07; betont: 1/0 je Silbe; takte: 2, mit langem Namen 3.
// teil: 'verse' | 'wit' | 'chorus' (wie G07), reim: 'A' | 'B' | 'C', gesungen/teilung: wie spoken/split in G07 (dort heißt eine Silbengrenze '-'). melodie: 'spott' | 'trauer' | 'marsch' | 'klage'.
// Aufbau: Strophe (belegtes Ergebnis), Strophe (belegte Tat, eigener Toter oder Kommentar), Refrain = 6 Zeilen; kleine Ereignisse 4 Zeilen. 8 Zeilen wären bei 100 Schlägen 38 s, erlaubt sind 35 s = 14 Takte.
// Texte: sprache/barde-lieder-en.json; im Browser zuerst texte(json) oder lade(). Verfahren (Seed, Silbenraster, Format) aus „Astra Stimmengenerator/gesang/vers.js“ G07, Stand Commit ea33791d.
// Platzhalter: $A eigener, $B Gegner, $T Täter, $O Opfer, $W Waffe (eine Silbe). Fehlt einer, fällt das Reimpaar aus. Es kommen höchstens zwei Namen vor; Tiere werden nie beim Namen genannt.
// Bedingungen (alle müssen gelten): duell (1 gegen 1), solo (ein Eigener), A+ A- B+ B- (lebt, tot), a3 b3 (mindestens drei auf der Seite), ohne (kein Eigener tot), keintot, tot (Opfer tot), mann (Wortlaut passt nur auf Männer),
//   sieg niederlage unentschieden, Todesarten, Waffengruppen, Ereignisse und die Lage: knapp haushoch rache serie pech aussen leicht.
// Lage aus der Meldung: aussen = ab 4 Totenköpfen, leicht = 1 bis 2; haushoch = ab 3 Gegnern alle tot und kein Eigener (oder umgekehrt). Optional in meldung.w: knapp, haushoch, rache (Wahrheitswert), serie (Zahl: ab 3 Siege,
//   ab −3 Niederlagen in Folge), tier (Wahrheitswert), frau: [Kennungen] (dann she/her). Nichts davon ist Pflicht; ohne Angabe wird nichts behauptet.
// meldung.art: jeder Kampf hat sieg 0|1|2. Ereignisse (sieg null): gefallen, waffenname, rekrut, annaehen, kopfverkauf, hahn, verkauf, kasse, leer; ähnliche Wörter siehe ART. Unbekannt → neutrales Lied mit Warnung.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&!!module.exports,TX=null,LADT=null,ZEILEN={},BPM=100,MAXTAKTE=14;
var GRUPPE={short:'schwert',gladius:'schwert',long:'schwert',greatsword:'schwert',dagger:'dolch',axe:'axt',doubleaxe:'axt',throwaxe:'axt',club:'wucht',mace:'wucht',hammer:'wucht',spear:'stange',trident:'stange',halberd:'stange',javelin:'stange',bow:'schuss',crossbow:'schuss',net:'netz','':'faust'};
var WORT={club:'club',mace:'mace',hammer:'maul'};
var WERT={geteilt:100,kopf:90,kehle:80,schaedel:70,kill:60,verblutet:50,glied:40,umgehauen:10};
var ART=[['hahn',/hahn|rooster/],['gefallen',/gefallen|toter|fallen|^tot$/],['waffenname',/waffe(?!n?(stand|verk))|named?.*weapon/],['annaehen',/ann(ä|ae)h|naht|sewn/],['kopfverkauf',/kopf.*verk|koepfe|head.*s(ale|old)/],['verkauf',/verkauf|stand|sale/],['rekrut',/rekrut|neuer|gladiator|recruit/],['kasse',/kasse|leergold|broke/],['leer',/leer|nichts|langeweile|wetter|ruhe/]];
function aus(){return /[?&]bd2?=0(?![0-9])/.test(root.location&&root.location.search||'')}
function texte(t){if(!t||!t.paare||!t.silben)throw new Error('barde-lieder-en.json passt nicht');TX=t;ZEILEN={};return t}
function lade(basis){if(TX)return Promise.resolve(TX);return LADT||(LADT=fetch((basis||'')+'sprache/barde-lieder-en.json').then(function(r){if(!r.ok)throw new Error('barde-lieder-en.json: '+r.status);return r.json()}).then(texte).catch(function(e){LADT=null;throw e}))}
function daten(){if(!TX&&NODE)texte(require('../sprache/barde-lieder-en.json'));if(!TX)throw new Error('AT3DICHTER: erst texte() oder lade()');return TX}

// ── Zufall aus Seed und Meldung (wie G07), auf jedem Gerät gleich ──
function wuerfel(s){var x=2166136261;for(var i=0;i<s.length;i++)x=Math.imul(x^s.charCodeAt(i),16777619);return function(n){x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x/4294967296*n)}}

// ── Namen: erster Name, Silben und Betonung ──
function sauber(n){return String(n==null?'':n).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[Ææ]/g,'ae').replace(/ß/g,'ss').replace(/[Øø]/g,'o').replace(/[Łł]/g,'l').split(/[^A-Za-z]+/).filter(Boolean)}
function silbenVon(w){var k=w.toLowerCase(),f=TX.namen[k];if(f)return{t:f.split('-'),sicher:true};
 var g=k.match(/[^aeiouy]*(?:qu)?(?:i(?=[aeou])[aeou]+|[aeiouy]+)(?:[^aeiouy]+$)?|[^aeiouy]+/g)||[k],c;
 if(g.length>1&&!/[aeiouy]/.test(g[0]))g.splice(0,2,g[0]+g[1]);
 if(g.length>1&&/[^aeiouyl]e(s)?$/.test(k)){c=g.pop();g[g.length-1]+=c}      // stummes e am Ende
 for(var i=1;i<g.length;i++){c=/^([^aeiouy]+)([aeiouy].*)$/.exec(g[i]);if(c&&c[1].length>1&&!/^(th|sh|ch|ck|ph|br|cr|dr|gr|tr|pr|qu)$/.test(c[1])){g[i-1]+=c[1][0];g[i]=c[1].slice(1)+c[2]}}
 return{t:g.map(function(s,j){return j?s:s.toUpperCase()}),sicher:g.length===1}}
function brauchbar(w){return w&&w.length>1&&w.length<15&&/[aeiouy]/i.test(w)&&!/[^aeiouy]{5}/i.test(w)&&silbenVon(w).t.length<5&&!/^(the|der|die|das|von|van|of|and|sir|a|an|men|man|others?|he|she|his|her|him)$/i.test(w)}
function rufname(p,belegt){var L=sauber(p[1]).filter(brauchbar);for(var i=0;i<L.length;i++){var n=L[i][0].toUpperCase()+L[i].slice(1).toLowerCase();if(belegt.indexOf(n)<0)return n}return null}

// ── Meldung lesen: nur was dort steht, wird später gesungen ──
function lies(m,warn){
 var F={flag:{},A:null,B:null,tat:null,wir:[],die:[],w:m&&m.w&&typeof m.w==='object'?m.w:{}},f=F.flag,sieg=m&&m.sieg;
 function leute(L){return(Array.isArray(L)?L:[]).filter(function(p){return Array.isArray(p)&&p.length>1}).map(function(p){return[p[0],String(p[1]==null?'':p[1]),p[2]?1:0]})}
 F.wir=leute(m&&m.wir);F.die=leute(m&&m.die);
 var art=String(m&&m.art||'').toLowerCase(),titel=String(m&&m.titel||'');
 F.kampf=sieg===0||sieg===1||sieg===2;
 if(!F.kampf){F.art=(ART.filter(function(a){return a[1].test(art)})[0]||[''])[0];if(!F.art){F.art='kommentar';F.fremd=art}}
 else F.art=['niederlage','sieg','unentschieden'][sieg];
 f[F.art]=1;
 F.tier=F.kampf&&(!!F.w.tier||/tier|hund|beast|dog|wild|fang|jagd/.test(art)||/^(dog catching|beast hunt|search party)/i.test(titel));
 var tw=F.wir.filter(function(p){return p[2]}).length,td=F.die.filter(function(p){return p[2]}).length,nw=F.wir.length,nd=F.die.length,sk=+(m&&m.sk)||0,W=F.w;
 if(F.kampf){
  if(nw===1)f.solo=1;if(nw===1&&nd===1&&!F.tier)f.duell=1;if(nw>=3)f.a3=1;if(nd>=3&&!F.tier)f.b3=1;
  F.gruppe=nw>1;
  if(nw&&!tw)f.ohne=1;if(nw&&nd&&!tw&&!td)f.keintot=1;
  if(W.knapp)f.knapp=1;if(W.rache)f.rache=1;
  if(W.haushoch||sieg===1&&nd>=3&&td===nd&&!tw||sieg===0&&nw>=3&&tw===nw&&!td)f.haushoch=1;
  if(f.haushoch)delete f.knapp;
  if(sieg===1&&+W.serie>=3)f.serie=1;if(sieg===0&&+W.serie<=-3)f.pech=1;
  if(sk>=4)f.aussen=1;else if(sk>=1&&sk<=2)f.leicht=1}
 F.taten=[];var alle=F.wir.concat(F.die);
 function finde(x){var i,L=alle.filter(function(p){return p[0]===x});if(L.length)return L[0];var s=String(x==null?'':x);L=s?alle.filter(function(p){return String(p[0])===s}):[];if(L.length)return L[0];L=s?alle.filter(function(p){return p[1]===s}):[];return L.length===1?L[0]:null}
 (m&&Array.isArray(m.taten)?m.taten:[]).forEach(function(t){if(!Array.isArray(t)||!WERT[t[2]]){warn.push('Tat unklar, weggelassen');return}
  var o=finde(t[1]),v=finde(t[0]);if(!o){warn.push('Opfer unbekannt, Tat weggelassen');return}
  var leb=t[2]==='glied'||t[2]==='umgehauen';
  if(leb?o[2]:t[2]!=='schaedel'&&!o[2]){warn.push('Tat widerspricht dem Bericht, weggelassen');return}
  if(t[2]==='schaedel'&&!o[2])return;      // überlebter Schädelbruch: kein Reim auf Tod
  if(v===o)v=null;
  var ow=F.wir.indexOf(o)>=0,vw=v?F.wir.indexOf(v)>=0:null;
  if(v&&vw===ow){warn.push('Tat in den eigenen Reihen, weggelassen');return}
  if(F.tier&&!ow)return;      // Tiere haben keinen Namen
  if(F.tier&&!vw)v=null;
  F.taten.push({t:v,o:o,art:t[2],waffe:v?String(t[3]==null?'':t[3]):null,wir:ow})});
 return F}

function lied(m,seed,alt){
 if(aus())return null;daten();
 var warn=[],F=lies(m,warn),f=F.flag,rnd=wuerfel(String(seed)+'|'+(m&&(m.id!=null?m.id:m.nr)!=null?(m.id!=null?m.id:m.nr):'')),alt_=(Array.isArray(alt)?alt:[]).slice(-40),frau=(Array.isArray(F.w.frau)?F.w.frau:[]).map(String);
 var P=TX.paare,takte=0,benutzt=[],enden={},slots={},plan=[];
 function weiblich(p){return !!p&&frau.indexOf(String(p[0]))>=0}

 if(F.fremd!=null&&!F.taten.length)warn.push('Unbekannte Art „'+F.fremd+'“, neutrales Lied');      // mit belegter Tat (z. B. „geköpft“ als eigenes Ereignis) singt er davon
 // ── Wer kommt vor? Höchstens zwei Namen ──
 var tot=F.wir.filter(function(p){return p[2]}),tat=null,modus='';
 if(F.taten.length){var L=F.taten.slice().sort(function(a,b){return WERT[b.art]-WERT[a.art]}),top=L.filter(function(t){return WERT[t.art]>=WERT[L[0].art]-20});tat=top[rnd(top.length)]}
 if(F.art==='gefallen')modus='toter';else if(F.fremd!=null&&tat)modus='tat';
 else if(F.kampf){var r=rnd(100);if(tat&&(!tot.length||tat.wir||r<50))modus=tat.wir&&r>=60?'toter':'tat';else if(tot.length)modus='toter'}
 var a=null,b=null;
 if(modus==='tat'){a=tat.wir?tat.o:tat.t;b=tat.wir?tat.t:tat.o;if(!a&&F.wir.length===1)a=F.wir[0]}
 else{a=modus==='toter'?(tat&&tat.wir&&tat.o[2]?tat.o:tot[rnd(tot.length||1)]||F.wir[0]):F.wir[rnd(F.wir.length||1)];
  if(F.kampf&&F.die.length)b=F.die[rnd(F.die.length)]}
 if(modus==='toter'&&(!a||!a[2]&&F.kampf))modus='';
 if(F.tier)b=null;
 var na=a?rufname(a,[]):null,nb=b?rufname(b,na?[na]:[]):null;
 if(a&&!na)warn.push('Name nicht singbar: '+String(a[1]).slice(0,40));if(b&&!nb)warn.push('Name nicht singbar: '+String(b[1]).slice(0,40));
 if(na)slots.A=na;if(nb)slots.B=nb;
 if(a)f[a[2]?'A-':'A+']=1;if(b)f[b[2]?'B-':'B+']=1;
 if(!weiblich(a)&&!weiblich(b))f.mann=1;
 var lage=['knapp','haushoch','rache','serie','pech','aussen','leicht'],zf={};
 if(modus==='tat'){if(tat.t){var nt=tat.wir?nb:na;if(nt)slots.T=nt}var no=tat.wir?na:nb;if(no)slots.O=no;
  zf[tat.art]=1;if(tat.o[2])zf.tot=1;
  if(tat.waffe!==null){var g=GRUPPE[tat.waffe];if(g)zf[g]=1;if(tat.waffe==='bow')zf.bogen=1;if(WORT[tat.waffe])slots.W=WORT[tat.waffe]}}

 // ── Reimpaar wählen: erst frische, dann die am längsten nicht gesungenen ──
 function er(s){      // Pronomen für Frauen; gemischte Paare nur ohne Pronomen (passt() sortiert sie aus)
  return s.replace(/\bhis(?=[,.!?]| is\b)/g,'hers').replace(/\b(he|his|him)\b/gi,function(x){var y={he:'she',his:'her',him:'her'}[x.toLowerCase()];return x[0]==='H'?y[0].toUpperCase()+y.slice(1):y})}
 function bau(p,teil,reim){
  var q=p[2]+' '+p[3],S=q.match(/\$[A-Z]/g)||[],i,bed=p[1]?p[1].split(' '):[];
  for(i=0;i<S.length;i++)if(!slots[S[i][1]])return null;
  for(i=0;i<bed.length;i++)if(!f[bed[i]]&&!zf[bed[i]])return null;
  if(/\b(he|his|him)\b/i.test(q)&&S.length){var wa=weiblich(a),wb=weiblich(b);if(wa||wb){var beide=/\$[AB]/.test(q)?/\$A/.test(q)&&/\$B/.test(q):true;      // Taten nennen immer beide Beteiligten
    if(beide&&a&&b&&wa!==wb)return null;if(beide?(wa||!a)&&(wb||!b):/\$A/.test(q)?wa:wb)p=[p[0],p[1],er(p[2]),er(p[3])]}}
  var z=[zeile(p[2],teil,reim),zeile(p[3],teil,reim)];return{id:p[0],z:z,t:z[0].takte+z[1].takte,bed:bed,namen:S.length}}
 // Zeilen ohne Namen sind immer gleich: einmal zerlegt gemerkt (BD9), nimm() macht aus der gewählten eine eigene Kopie
 function zeile(v,teil,reim){
  var m=ZEILEN[v];if(m)return{text:m.text,silben:m.silben,schlag:m.schlag,teil:teil,reim:reim,takte:m.takte,betont:m.betont,gesungen:m.gesungen,teilung:m.teilung};
  var silben=[],schlag=[],betont=[],gesungen=[],teilung=[],pos=0,takt=0;
  (v.match(/\$[A-Z]|[A-Za-z']+/g)||[]).forEach(function(w){
   var t,name=null;if(w[0]==='$'){name=slots[w[1]];t=w[1]==='W'?[name]:silbenVon(name).t}else{var d=TX.silben[w.toLowerCase()];t=d?d.split('-'):[w]}
   if(w[0]==='$'&&w[1]==='W')name=null;
   var kl=t.map(function(s){return s.toLowerCase()});gesungen.push((name||w[0]!=='$'?(name||w):t[0]).toLowerCase());teilung.push(kl.join('-'));
   t.forEach(function(s,i){var be=name||t.length>1?(t.length===1||s===s.toUpperCase()&&/[A-Z]/.test(s)?1:0):takt%2===0?1:0;
    if(be&&pos%2)pos++;      // betont immer auf den schweren Schlag, davor Pause
    else if(!be&&name&&i===0&&pos%2===0)pos++;      // Auftakt eines Namens (mar-CEL-lus) auf den leichten
    silben.push(kl[i]);schlag.push(pos);betont.push(be);pos++;if(!name)takt++});
   if(name)takt+=2});
  var text=v.replace(/\$([A-Z])/g,function(x,k){return slots[k]});
  var z={text:text,silben:silben,schlag:schlag,teil:teil,reim:reim,takte:Math.max(2,Math.ceil(pos/4)),betont:betont,gesungen:gesungen.join(' '),teilung:teilung.join(' ')};if(v.indexOf('$')<0)ZEILEN[v]=z;return z}
 function ende(z){return z.gesungen.split(' ').pop()}
 function waehle(L,teil,reim,max,vorzug){
  var K=(L||[]).map(function(p){return bau(p,teil,reim)}).filter(function(k){return k&&k.t<=max&&benutzt.indexOf(k.id)<0});
  if(!K.length)return null;
  var frisch=K.filter(function(k){return alt_.indexOf(k.id)<0&&!enden[ende(k.z[0])]&&!enden[ende(k.z[1])]});if(!frisch.length)frisch=K.filter(function(k){return alt_.indexOf(k.id)<0});
  if(!frisch.length)return{alt:Math.min.apply(null,K.map(function(k){return alt_.lastIndexOf(k.id)})),k:K.sort(function(x,y){return alt_.lastIndexOf(x.id)-alt_.lastIndexOf(y.id)})[0]};
  if(vorzug){var V=frisch.filter(vorzug);if(V.length)frisch=V}
  return{alt:-1,k:frisch[rnd(frisch.length)]}}
 // Listen der Reihe nach: die erste mit einem frischen Paar gewinnt, sonst das älteste überhaupt
 function aus_(listen,teil,reim,max){var best=null;for(var i=0;i<listen.length;i++){var e=waehle(listen[i][0],teil,reim,max,listen[i][1]);if(!e)continue;if(e.alt<0){best=e;break}if(!best||e.alt<best.alt)best=e}
  return best&&best.k}
 function nimm(k){if(!k)return;k.z=k.z.map(function(z){var y={},q;for(q in z)y[q]=Array.isArray(z[q])?z[q].slice():z[q];return y});benutzt.push(k.id);takte+=k.t;enden[ende(k.z[0])]=enden[ende(k.z[1])]=1;return k}
 function istLage(k){return k.bed.some(function(x){return lage.indexOf(x)>=0})}
 function mitNamen(k){return k.namen>0}

 var s1=null,s2=null,rest=MAXTAKTE-4;
 var art=F.art,erg=F.kampf?P[art]:null;
 if(F.kampf){
  // Die Tat zuerst (sie braucht die Namen), dann das Ergebnis in den Rest der Takte
  var zwei=[];
  if(modus==='tat'){var ta=[P.todesart,function(k){return k.bed.indexOf(tat.art)>=0}],wa=[P.waffe,rnd(2)?function(k){return k.bed.indexOf(tat.art)>=0}:null];zwei=rnd(100)<35?[wa,ta]:[ta,wa]}
  else if(modus==='toter')zwei=[[P.toter]];
  zwei.push([P.kommentar]);
  s2=nimm(aus_(zwei,'wit','B',6));
  var eins=[],wuerf=rnd(100),nam=s2&&s2.namen?0:1,alleLage=erg.filter(function(p){return p[1].split(' ').some(function(x){return lage.indexOf(x)>=0})});
  if(wuerf<55)eins.push([alleLage]);
  if(F.tier)eins.push([P.tier]);else if(F.gruppe&&(wuerf>=55||nam))eins.push([P.gruppe,nam?mitNamen:null]);
  eins.push([erg,nam||rnd(100)<60?mitNamen:null]);if(F.gruppe&&!F.tier)eins.push([P.gruppe]);
  s1=nimm(aus_(eins,'verse','A',rest-(s2?s2.t:0)));
 }else if(art==='gefallen'){
  s1=nimm(aus_([[P.toter],[P.kommentar]],'verse','A',5));s2=nimm(aus_([[P.toter],[P.kommentar]],'wit','B',5));
 }else if(art==='kommentar'){if(modus==='tat'){s1=nimm(aus_([[P.todesart],[P.waffe]],'verse','A',6));s2=nimm(aus_([[P.kommentar]],'wit','B',4))}else s1=nimm(aus_([[P.kommentar]],'verse','A',4))}
 else{
  s1=nimm(aus_([[P.ereignis.filter(function(p){return p[1]===art}),rnd(3)?mitNamen:null]],'verse','A',6));
  if(['waffenname','rekrut','annaehen'].indexOf(art)>=0)s2=nimm(aus_([[P.kommentar]],'wit','B',4))}
 if(!s1)s1=nimm(aus_([[P.kommentar]],'verse','A',4));
 var s3=nimm(aus_([[P.refrain]],'chorus','C',4));
 [s1,s2,s3].forEach(function(k){if(k)plan=plan.concat(k.z)});

 // ── Titel, Melodie ──
 var ton=modus==='toter'?'toter':art,TI=TX.titel.filter(function(t){var S=t[1].match(/\$[A-Z]/g)||[];if(S.some(function(x){return !slots[x[1]]}))return false;
  return t[0].split(' ').every(function(x){return f[x]||zf[x]||x==='toter'&&modus==='toter'||x==='gruppe'&&F.gruppe&&!F.tier||x==='tier'&&F.tier})});
 var eng=TI.filter(function(t){return modus==='toter'?/^toter/.test(t[0]):modus==='tat'&&t[0].split(' ').indexOf(tat.art)>=0});if(eng.length&&rnd(100)<60)TI=eng;
 var titel=TI.length?TI[rnd(TI.length)][1].replace(/\$([A-Z])/g,function(x,k){return slots[k]}):'Last Man Singing';
 var melodie=ton==='toter'?'trauer':art==='sieg'?(f.haushoch||f.aussen||f.serie||rnd(2)?'marsch':'spott'):art==='niederlage'?(rnd(3)?'klage':'spott'):art==='kasse'||art==='leer'?'klage':'spott';
 [slots.A,slots.B].forEach(function(n){if(n&&!silbenVon(n).sicher&&plan.some(function(z){return z.text.indexOf(n)>=0}))warn.push('Aussprache geschätzt: '+n)});
 return{format:'astra-lyrics/1',titel:titel,zeilen:plan,paare:[s1,s2,s3].filter(Boolean).map(function(k){return k.id}),melodie:melodie,bpm:BPM,warnungen:warn}}

// hilfe: Meldung lesen und Namen zerlegen auch für andere Lieder über Kämpfe (kampflatein.js, BD19); erst nach texte() oder lade()
var D={lied:lied,texte:texte,lade:lade,aus:aus,BPM:BPM,MAXTAKTE:MAXTAKTE,hilfe:{lies:lies,rufname:function(p,b){daten();return rufname(p,b)},silbenVon:function(n){daten();return silbenVon(n)},namen:function(){return daten().namen},WERT:WERT,GRUPPE:GRUPPE}};
root.AT3DICHTER=D;if(NODE)module.exports=D;
})(typeof self!=='undefined'?self:globalThis);
