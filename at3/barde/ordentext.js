// WAS DIE DATEI TUT: Die Mönche in der Halle der Toten (MOENCHE_FAHRPLAN.md, Schritt MO3): welches Lied wann über welchen Toten und an welchen Besucher, und mit welchen Strophen. self.AT3ORDENTEXT, auch in Node und im
// Weltkern. Reine Rechnung: nichts zu hören, nichts zu sehen, keine Uhr, kein Math.random, nichts im Spielstand. Alle Tatsachen kommen aus dem Totenbuch (totenbuch.js) und der Besucherliste (totenfans.js gaeste()).
// · tag(seed, tag, eintraege, gaeste) → [{lied, sorte, nr, gast, stunde, seed}], nach Stunde geordnet, höchstens acht. Braucht keine Texte. nr = Grab oder null (silentium), gast = {nr, i} wie in der Besucherliste oder null.
//   lied: candles, who, shoes, purse, silentium · sorte: lob, spott, geist, noetigung, stumm, ernst. Gleiche Eingabe = gleicher Tag. Stirbt mittags jemand, ändert sich die Eingabe: ab da gilt der stille Tag.
//   Todestag (irgendein Eintrag mit t === tag): nur das ernste Lied, einmal je Totem von heute, zwischen 18 und 22 Uhr, sonst nichts. Bittlieder nie an eine Witwe.
//   Der angesungene Besucher steht zu dieser Stunde wirklich am Grab (Ankunft wie totenhalle-fans.js); nur beim Geisterlied am Abend ist er schon wieder gegangen, dort redet der Tote über ihn.
// · fuer(seed, tag, eintrag, stunde, gast) → ein Auftrag für genau dieses Grab (Knopf „Sing for this grave“, MO5) oder null, wenn der Name nicht singbar ist.
// · gastVon(auftrag, gaeste) → der Besucher dazu oder null.
// · lied(auftrag, eintrag, gast, zuletzt) → {lied:{melodie:'orden-<lied>', titel, ernst, werte, strophen:[{teil, id, zeilen:[{wer, text, laut?, sinn?}]}]}, seed, ids} oder null. teil: eingang, strophe, refrain.
//   wer: L Lucrus, G Gravamen, P Pius, X Geist, mehrere zugleich „LG“, C alle. laut = {Wort: Lautschrift} wie in kampflatein.js, sinn = wahre Bedeutung.
//   candles, who und shoes haben zwei Strophen, purse drei (jede eine Stimme mehr), das ernste Lied nur eine.
//   zuletzt = die letzten Ergebnisse, neuestes am Ende (merke(zuletzt, ergebnis) führt die Liste): Keine Strophe kommt innerhalb von zwölf Liedern wieder; reicht der Vorrat nicht, wird das Lied kürzer.
// Bedingungen der Strophen: star (Stufe 4, 5), st1 … st5 · k0 k1 kn k100 Kills, s0 s1 sn Siege, f1 fn Kämpfe (n = zwei und mehr) · Todesart kopf geteilt kehle tier blood pfeil stich schaedel mercy, dazu brust ·
//   m Mörder bekannt, waffe (seine Waffe, nur wenn sie zur Todesart passt), blade · tag, alter, heimat · gast, ort, geiz (sein Besuch bringt nach TH8 kein Gold), tour (Reisegruppe), Art des Besuchers (falsch heißt lost) · mann · erst, letzt (Platz im Lied).
// Texte: sprache/orden-en.json, im Browser zuerst texte(json) oder lade(basis). Kosten: ein Tag mit 1.000 Toten wenige Millisekunden. Notausschalter ?mo=0, ?mo3=0 (tag gibt [], lied gibt null).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&!!module.exports,TX=null,LADT=null,MERKE=12,EINMAL_MAX=360;
var LEHNT=/^(a|an)$/i,TITEL=/^(the|old|big|little|mad|black|red|grey|gray|white|young|one|two|sir|lord|lady|captain|sergeant|iron|poor|fat|blind|widow)$/i;
function aus(){return /[?&]mo3?=0(?![0-9])/.test(root.location&&root.location.search||'')}
function texte(t){if(!t||!t.strophen||!t.latein)throw new Error('orden-en.json passt nicht');TX=t;return t}
function lade(basis){if(TX)return Promise.resolve(TX);return LADT||(LADT=fetch((basis||'')+'sprache/orden-en.json').then(function(r){if(!r.ok)throw new Error('orden-en.json: '+r.status);return r.json()}).then(texte).catch(function(e){LADT=null;throw e}))}
function daten(){if(!TX&&NODE)texte(require('../sprache/orden-en.json'));if(!TX)throw new Error('AT3ORDENTEXT: erst texte() oder lade()');return TX}
function ganz(v){return typeof v==='number'&&isFinite(v)&&v>0?Math.floor(v):0}
// wie totenhalle-fans.js, damit die Ankunft dieselbe ist
function hash(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);return(h^h>>>13)>>>0}

// ── Namen ──
// Silben eines Namens: Selbstlautgruppen, „ius“ und „ia“ gleiten wie in dichter.js (CAS-sius), stummes e am Ende zählt nicht
function silben(w){return String(w).split(/[\s-]+/).reduce(function(s,x){var k=x.toLowerCase().replace(/[^a-z]/g,'').replace(/^y(?=[aeiou])/,'').replace(/qu/g,'q');if(!k)return s;
 if(/[^aeioulr]e$/.test(k)&&/[aeiouy].*e$/.test(k))k=k.slice(0,-1);k=k.replace(/([^aeiouy])i(?=[aou])/g,'$1');var m=k.match(/ai|au|ae|ei|ou|oo|ee|ea|oa|oe|ie|[aeiouy]/g);return s+(m?m.length:0)},0)}
function singbar(n){var s=silben(n);return s>=1&&s<=4&&/^[A-Za-zÀ-ÿ’' -]+$/.test(n)&&!/[^aeiouy\s]{6}/i.test(n)}
// Gesungener Name: der Vorname; beginnt der Name mit einem Beiwort (Big Ugo), der ganze. '' = nicht singbar, dann wird ein anderer genommen, nie ein falscher Name
function ruf(n){n=String(n==null?'':n).trim();var w=n.split(/\s+/)[0]||'';if(LEHNT.test(w))return'';if(TITEL.test(w))w=n;return singbar(w)?w:''}
function ortname(o){o=String(o||'').trim();return o&&singbar(o)?o:''}

// ── Zahlwörter ──
var EINER='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '),ZEHNER=',,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety'.split(',');
function zahl(n){return n>=0&&n<100&&n===Math.floor(n)?n<20?EINER[n]:ZEHNER[Math.floor(n/10)]+(n%10?'-'+EINER[n%10]:''):''}
function gross(s){return s.charAt(0).toUpperCase()+s.slice(1)}

// ── Was wahr ist ──
var WAFFE={dagger:'dagger',short:'sword',gladius:'sword',long:'sword',greatsword:'sword',axe:'axe',doubleaxe:'axe',throwaxe:'axe',club:'club',mace:'mace',hammer:'hammer',spear:'spear',trident:'trident',halberd:'halberd',javelin:'javelin',bow:'bow',crossbow:'crossbow'};
var SCHARF='dagger short gladius long greatsword axe doubleaxe throwaxe halberd'.split(' '),PASST={kopf:SCHARF,kehle:SCHARF,geteilt:SCHARF.slice(2),pfeil:['bow','crossbow'],stich:'dagger short gladius long greatsword spear trident javelin halberd'.split(' '),schaedel:['club','mace','hammer']};
function todesart(e){var u=e.u||'';if(/Durchtrennung|in half|bisect/i.test(u))return'geteilt';if(/Enthauptung|behead|decapit/i.test(u)||e.a&&(e.a.f||[]).indexOf('head')>=0)return'kopf';
 if(/biss|\bbit(e|ten)\b|jaws|durchgebissen|zerfleischt|Bestien|by the lion|Kehle zerrissen/i.test(u))return'tier';if(/Pfeiltreffer/i.test(u))return'pfeil';if(/Halsschnitt|Kehle am Boden/i.test(u))return'kehle';
 if(/Blutung|verblutet|\bbled\b|bleeding|blood loss/i.test(u))return'blut';if(/Gnadensto/i.test(u))return'gnade';if(/Stich/.test(u))return'stich';if(/Sch(ä|ä)delverletzung|Kopftreffer/i.test(u))return'schaedel';return''}
// Passt die eingetragene Waffe zur Todesart? Im Buch stehen auch Zerteilte mit „bow“: dann schweigen sie über die Waffe
function waffe(e){var w=WAFFE[e.w],a=todesart(e);return w&&a!=='tier'&&(!PASST[a]||PASST[a].indexOf(e.w)>=0)?w:''}
// Kills zählen auch Tiere mit: „men“ nur, wenn die Chronik jeden als Menschen ausweist, sonst „foes“
function menschen(e){var T=e.ch&&Array.isArray(e.ch.t)?e.ch.t:[],n=T.filter(function(t){return t[8]&&!t[9]}).length;return n===ganz(e.z&&e.z[2])}
function stufe(e){return Math.max(1,Math.min(5,e.st|0))}
// Bringt dieser Besuch nach der Rechnung aus TH8 kein Gold? (Namenlose, und Einmalkämpfer nach EINMAL_MAX Besuchen; siehe totenfans.js)
function geiz(e){if(stufe(e)===1||Array.isArray(e.z)&&!ganz(e.z[0]))return true;return Array.isArray(e.z)&&e.z[0]<2&&ganz(e.b)-(e.fh?e.fh[1]:0)>=EINMAL_MAX}
function ansprechbar(g){return !!g&&g.art!=='witwe'&&!/^widow\b/i.test(g.name||'')&&!!ruf(g.name)}
var WORT={blut:'blood',gnade:'mercy',falsch:'lost'};      // Wörter, die der Sprachtest in der Textdatei für Deutsch hält
function lage(e,g){var f={},s={n:ruf(e.n)},z=Array.isArray(e.z)?e.z:null,a=todesart(e),w,x;
 f['st'+stufe(e)]=1;if(stufe(e)>3)f.star=1;f[WORT[a]||a]=1;if(/Brust/.test(e.u||''))f.brust=1;if(!/^(f|w)/i.test(e.a&&e.a.sex||''))f.mann=1;
 if(z){[['k',z[2],'kills'],['s',z[1],'wins'],['f',z[0],'fights']].forEach(function(q){var n=ganz(q[1]);f[q[0]+(n>99?'100':n>1?'n':n)]=1;if(n>1&&n<100)s[q[2]]=zahl(n)});x=menschen(e);s.foe=x?'man':'foe';s.foes=x?'men':'foes'}
 if((x=a!=='tier'&&ruf(e.m))&&x!==s.n){f.m=1;s.m=x}
 if(w=waffe(e)){f.waffe=1;s.aw=(/^[aeiou]/.test(w)?'an ':'a ')+w;if(w==='sword')f.blade=1}
 if(ganz(e.t)&&zahl(e.t)){f.tag=1;s.day=zahl(e.t)}if(ganz(e.al)&&zahl(e.al)){f.alter=1;s.age=zahl(e.al)}if(e.gb&&(x=ortname(e.gb[1]))){f.heimat=1;s.home=x}
 if(g){f.gast=1;s.g=ruf(g.name);f[WORT[g.art]||g.art]=1;if(g.gr)f.tour=1;if(x=ortname(g.ort)){f.ort=1;s.town=x}if(geiz(e))f.geiz=1}
 return{f:f,s:s}}

// ── Der Tag ──
// Ankunft in Stunden wie totenhalle-fans.js ankunft(); n = Besucher an diesem Grab heute
function ankunft(d,g,n){return g.gr?9+hash(d+'|'+g.nr+'|gr')%800/100+g.i*12/500:7+12*(g.i+.15+.7*(hash(d+'|'+g.nr+'|'+g.i)%997/997))/Math.max(1,n)}
var PLAN=[[8,'lob'],[9.7,'spott'],[11.4,'stumm'],[13.1,'noetigung'],[14.8,'lob'],[16.5,'spott'],[19.5,'lob'],[21,'geist']],LIED={lob:'candles',ernst:'candles',spott:'who',geist:'shoes',noetigung:'purse',stumm:'silentium'};
function auftrag(seed,d,sorte,e,g,h){return{lied:LIED[sorte],sorte:sorte,nr:e?e.nr:null,gast:g?{nr:g.nr,i:g.i}:null,stunde:Math.round(h*100)/100,seed:hash(seed+'|'+d+'|'+sorte+'|'+(e?e.nr:'')+'|'+Math.round(h*100))}}
function tag(seed,d,eintraege,gaeste){
 if(aus())return[];var L=(eintraege||[]).filter(function(e){return e&&e.t<=d}),heute=L.filter(function(e){return e.t===d}),E=L.filter(function(e){return ruf(e.n)}),aus_=[];
 if(heute.length){heute=heute.filter(function(e){return ruf(e.n)}).slice(0,8);return heute.map(function(e,i){return auftrag(seed,d,'ernst',e,null,18+(i+.5)*4/heute.length)})}
 if(!E.length)return[];
 var n={},G={},weg={},stunde=PLAN.map(function(p,i){return p[0]+(p[0]===19.5?0:(hash(seed+'|'+d+'|std|'+i)%51-25)/100)}),sorte=PLAN.map(function(p){return p[1]}),fertig=[];
 (gaeste||[]).forEach(function(g){n[g.nr]=(n[g.nr]||0)+1});
 E.forEach(function(e){if(e.fh&&e.fh[0]===d)n[e.nr]=e.fh[1]});
 (gaeste||[]).forEach(function(g){if(ansprechbar(g))(G[g.nr]||(G[g.nr]=[])).push({g:g,an:ankunft(d,g,n[g.nr])})});
 function los(e,was){return hash(seed+'|'+d+'|'+was+'|'+e.nr)}
 function best(K){K.sort(function(a,b){return a.r-b.r||a.z-b.z||a.e.nr-b.e.nr||a.i-b.i});return K[0]}
 function setze(i,k){fertig[i]=auftrag(seed,d,sorte[i],k&&k.e,k&&k.g,stunde[i]);if(k)weg[k.e.nr]=1}
 // Nötigung: ein Besucher, der gerade kommt. Lieber einer, der nichts gibt. Ihr Platz im Tag rückt zu seiner Ankunft
 var K=[];E.forEach(function(e){(G[e.nr]||[]).forEach(function(x){if(x.an<=18)K.push({e:e,g:x.g,an:x.an,i:x.g.i,r:geiz(e)?0:1,z:los(e,'n'+x.g.i)})})});var k=best(K);
 if(k){var h=Math.max(8,k.an+.35),b=0;for(var i=1;i<6;i++)if(Math.abs(PLAN[i][0]-h)<Math.abs(PLAN[b][0]-h))b=i;sorte[3]=sorte[b];sorte[b]='noetigung';stunde[b]=h;setze(b,k)}else sorte[3]='';
 function grab(i,ok,abend){var K=[],h=stunde[i];E.forEach(function(e){if(weg[e.nr]||!ok(e))return;var x=(G[e.nr]||[]).filter(function(x){return abend?x.an<h:x.an<h-.1&&x.an>h-(x.g.art==='falsch'?.55:1)}).pop();if(abend&&!x)return;K.push({e:e,g:x&&x.g,i:0,r:abend?stufe(e)>2?0:1:x?0:1,z:los(e,i)})});var k=best(K);if(k)setze(i,k);return !!k}
 function gut(e){return stufe(e)>2}function schwach(e){return stufe(e)<3}
 // erst je Sorte eines, damit bei wenigen Toten von allem etwas bleibt; fehlt der Ruhm, höchstens ein dritter Spott
 var lob=[],spott=[],geist=[];sorte.forEach(function(s,i){if(s==='lob')lob.push(i);else if(s==='spott')spott.push(i);else if(s==='geist')geist.push(i);else if(s==='stumm')setze(i,null)});
 var leer=[];function nimmLob(i){if(!grab(i,gut))leer.push(i)}
 nimmLob(lob.pop());grab(spott.pop(),schwach);grab(geist[0],function(){return true},1);lob.reverse().forEach(nimmLob);spott.forEach(function(i){grab(i,schwach)});
 if(leer.length){sorte[leer[0]]='spott';grab(leer[0],schwach)}
 return fertig.filter(Boolean).sort(function(a,b){return a.stunde-b.stunde})}
function fuer(seed,d,e,h,g){if(aus()||!e||!ruf(e.n))return null;return auftrag(seed,d,e.t===d?'ernst':stufe(e)>2?'lob':'spott',e,e.t!==d&&ansprechbar(g)&&g.nr===e.nr?g:null,h)}
function gastVon(a,gaeste){var q=a&&a.gast;return q&&(gaeste||[]).filter(function(g){return g.nr===q.nr&&g.i===q.i})[0]||null}

// ── Das Lied ──
var WER={candles:[['L','L','G','L'],['L','P','G','C']],who:[['P','L','L','C'],['L','P','G','C']],shoes:[['L','X','L','X'],['G','X','P','X']],purse:[['L','L','L','L'],['LG','LG','LG','LG'],['C','C','C','C']],vigil:[['L','L','G','C']]};
var MAENNLICH=/\b(he|him|his|himself|man|brother)\b/i;
function lied(a,e,g,zuletzt){
 if(aus()||!a||!a.lied)return null;var T=daten(),erg={lied:{melodie:'orden-'+a.lied,titel:T.titel[a.lied],ernst:a.sorte==='ernst',werte:{},strophen:[]},seed:a.seed>>>0,ids:[]};
 if(a.sorte==='stumm')return erg;if(!e||e.nr!==a.nr||!ruf(e.n))return null;
 g=a.gast&&ansprechbar(g)&&g.nr===a.gast.nr&&g.i===a.gast.i?g:null;if((a.lied==='shoes'||a.lied==='purse')&&!g)return null;
 var art=a.sorte==='ernst'?'vigil':a.lied,F=lage(e,g),alt={},M=T.strophen[art],W=WER[art],S=erg.lied.strophen;
 (Array.isArray(zuletzt)?zuletzt:[]).slice(-MERKE).forEach(function(x){(x&&x.ids||[]).forEach(function(k){alt[k]=1})});
 function fuelle(s){return s.replace(/\{(\w+)\}/g,function(m,k){var v=F.s[k.toLowerCase()];if(v==null)return m;erg.lied.werte[k.toLowerCase()]=v;return k!==k.toLowerCase()?gross(v):v})}
 function passt(b,text,i,n){return b.split(' ').every(function(c){return !c||(c==='erst'?i===0:c==='letzt'?i===n-1:F.f[c])})&&(text.match(/\{\w+\}/g)||[]).every(function(p){return F.s[p.slice(1,-1).toLowerCase()]})&&(F.f.mann||!MAENNLICH.test(text))}
 // Namen und Orte einer Zeile haben zusammen höchstens fünf Silben, sonst läuft sie aus der Melodie
 function kurz(t){return (t.match(/\{(n|m|g|town|home)\}/g)||[]).reduce(function(s,p){return s+silben(F.s[p.slice(1,-1)])},0)<=5}
 function zug(k){return hash(a.seed+'|'+k)}
 var EIN=T.latein.filter(function(x){return x[1]===art&&passt(x[2],x[3],0,1)}).sort(function(x,y){return zug(x[0])-zug(y[0])})[0];
 // Latein: Wörter mit Lautschrift aus der Textdatei, der Name aus kampflatein.js, wenn sie da ist (sonst liest ihn Astra)
 function latein(wer,text,sinn,laut){var z={wer:wer,text:fuelle(text),laut:Object.assign({},laut),sinn:fuelle(sinn)},K=root.AT3KAMPFLATEIN||(NODE?require('./kampflatein.js'):null),q;if(/\{n\}/.test(text)&&K)try{q=K.name(F.s.n);if(q&&q.laut)z.laut[F.s.n.toLowerCase()]=q.laut}catch(x){}return z}
 if(EIN)S.push({teil:'eingang',id:EIN[0],zeilen:[latein('L',EIN[3],EIN[4],EIN[5])]});
 // Eine Strophe über etwas, das nur ihn betrifft, kommt meist vor den allgemeinen
 var da=0;for(var i=0;i<W.length;i++){var P=M.filter(function(p){return !alt[p[0]]&&erg.ids.indexOf(p[0])<0&&passt(p[1],p.slice(2).join(' '),i,W.length)&&p.slice(2).every(kurz)});if(!P.length)continue;
  var eng=P.filter(function(p){return p[1]&&!/^(star|st\d|gast)$/.test(p[1])});if(eng.length&&hash(a.seed+'|eng|'+i)%10<(i?4:7))P=eng;
  var p=P.sort(function(x,y){return zug(x[0])-zug(y[0])})[0];erg.ids.push(p[0]);S.push({teil:'strophe',id:p[0],zeilen:p.slice(2).map(function(t,j){return{wer:W[i][j],text:fuelle(t)}})});da++}
 if(!da)return null;
 S.push({teil:'refrain',id:art==='vigil'?'vigil':'alle',zeilen:T.refrain[art==='vigil'?'vigil':'alle'].map(function(r){return latein('C',r[0],r[1],r[2])})});
 erg.lied.werte.n=F.s.n;return erg}
function merke(zuletzt,x){return (Array.isArray(zuletzt)?zuletzt:[]).concat(x?[{ids:(x.ids||[]).slice()}]:[]).slice(-MERKE)}

var P={tag:tag,fuer:fuer,gastVon:gastVon,lied:lied,merke:merke,texte:texte,lade:lade,aus:aus,MERKE:MERKE,hilfe:{silben:silben,ruf:ruf,zahl:zahl,todesart:todesart,waffe:waffe,geiz:geiz,ankunft:ankunft,lage:lage}};
root.AT3ORDENTEXT=P;if(NODE)module.exports=P;
})(typeof self!=='undefined'?self:this);
