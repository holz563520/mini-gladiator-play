// WAS DIE DATEI TUT: Die Band im Trainingskeller (KELLERMUSIK_FAHRPLAN.md, Schritt KM3): welches Stück jetzt passt und über wen gesungen wird. Reine Rechnung (self.AT3KELLERTEXT, auch in Node): nichts zu hören,
// nichts zu sehen, keine Uhr, kein Math.random, nichts wird gespeichert oder geladen. Die Texte bekommt sie einmal mit texte(json) aus der englischen Textdatei der Band.
// · waehle(leute, bereich, seed, gesagt, zuletzt) → {lied, art: mut|mann|spiel, mann, strophe} oder null = jetzt nichts (Nacht, früh, Mittag, für heute alles gespielt).
//   mann = der Eintrag aus leute (mann.bereich = dort wird gesungen), dazu ruf = gesungener Name; strophe = vier fertige Zeilen. Beide null, wenn das Lied nicht von einem Mann handelt.
//   bereich: Halle aus L4KPLAN, in der die Band steht, oder null = sie ist auf ihrer Runde und darf sich den Mann in jeder Halle suchen. zuletzt = voriges Ergebnis oder null.
// · leute: [{id, name, bereich, platz, zuschauer, partner, befehl, hp, ruht, alter, klasse, str, sta, waffe, kampf:{sieg 1|0|2, knapp}, uebung: 1|0, neu, trauer}]. Nur id, name und bereich sind Pflicht:
//   Was fehlt, wird nicht besungen, dann kommt eine neutrale Strophe. leute(per, verteilung, tag, meldungen, berichte) baut die Liste aus vorhandenen Daten: Übersicht der Gladiatoren (gladiatoren.js kurz),
//   L4KPLAN.verteile, Meldungen des Barden (barde.js) und Tagesberichte des Trainings (k: Übungskämpfe). waffe steht dort nicht, KM4 darf sie nachtragen (Sorte aus 1.0).
// · Nie besungen: schwer verletzt (ruht oder Gesundheit unter 50) in der Nachtschule (eigene Karte) oder trauer = in den letzten drei Tagen ist im selben Kampf ein Kamerad gefallen. Angeschlagene (unter 70) bekommen nur freundliche Strophen.
// · gesagt = Tagesgedächtnis: neu(tag, altes) am Tagesanfang, uhr (Minute des Tages, fehlt = Tag) und gefallen (heute ist jemand gestorben) setzt der Aufrufer, merke(gesagt, ergebnis) → neues Gedächtnis.
//   Kein Stück und keine Strophe zweimal am Tag. arten zählt über die Tage weiter, daraus kommen die Anteile 3, 3 und 4 von 10. da = Liste der schon gebauten Stücke, fehlt = alle.
// · Tageszeit: früh (bis 7 Uhr) nur aufwärmen, Mittag und Nacht nichts, vormittags und nachmittags am liebsten über jemanden (abends singt niemand über Leute, das holen sie am Tag auf), abends (ab 17 Uhr) nur die ruhigen Stücke, eines bleibt dafür immer übrig.
// · Tote: am Todestag erst Requies, danach nur die ruhigen Stücke ohne Gesang.
// Name: zwei bis fünf Silben auf zwei Schlägen. Heißen zwei gleich, kommt der Beiname dazu; einsilbige werden zweimal gerufen („Bo, Bo“); längere oder leere werden nicht besungen.
(function(root){
'use strict';
var TX=null,ARTEN=['mut','mann','spiel'],ANTEIL=[3,3,4],KRAFT=['stein','stange','zieht','gewicht'];
// nur: Strophen, die in dieses Lied passen; ruhig: auch abends; verlierer: tagsüber nur, wenn jemand da ist, der gerade verloren hat
var LIEDER={onemore:{art:'mut'},tomorrow:{art:'mut'},slowly:{art:'mut',ruhig:1,verlierer:1},
 middle:{art:'mann'},six:{art:'mann',bereich:'wall',nur:['wand']},pride:{art:'mann',bereich:'strength',nur:KRAFT},
 iterum:{art:'spiel'},three:{art:'spiel'},
 ashiron:{art:'spiel'},ninthbell:{art:'spiel'},shakestone:{art:'mut'},undersand:{art:'spiel'},
 beneath:{art:'mut'},norest:{art:'mut'},vigil:{art:'mut'},ironbell:{art:'mut'},current:{art:'mut'},fjord:{art:'mut'},deep:{art:'mut'},giants:{art:'mut'},siren:{art:'mut'},hangar:{art:'mut'},oath:{art:'mut'},rift:{art:'mut'},abyss:{art:'mut'},arc:{art:'mut'},empire:{art:'spiel'},
 lament:{art:'spiel',ruhig:1},goodbye:{art:'spiel',ruhig:1},requies:{art:'mut',anlass:'gefallen'}};
function in_(b,von,bis){return function(p){return p.bereich===b&&!p.zuschauer&&(von==null||p.platz!=null&&p.platz>=von&&p.platz<=bis)}}
function ab(f,n){return function(p){return typeof p[f]==='number'&&p[f]>=n}}
function kampf(s){return function(p){return !!p.kampf&&p.kampf.sieg===s}}
function waffe(l){return function(p){return !!p.waffe&&l.indexOf(p.waffe)>=0}}
// Jeder Anlass: [stimmt er?, wie gern er genommen wird]. Plätze wie in keller-kraft.js und kellerplan.js
var ANLASS={puppe:[in_('dummies'),2],bogen:[in_('range',0,3),2],armbrust:[in_('range',4,5),2],wartet:[in_('range',6,7),2],
 stein:[in_('strength',4,9),2],stange:[in_('strength',0,1),2],zieht:[in_('strength',2,2),2],gewicht:[in_('strength',3,3),3],
 grube:[function(p){return p.bereich==='pit'&&!p.zuschauer&&p.partner!=null},2],zuschauer:[function(p){return p.bereich==='pit'&&!!p.zuschauer},2],
 wand:[in_('wall'),2],lauf:[in_('course'),2],balken:[in_('beam'),2],faust:[in_('fists'),2],bank:[in_('benches',0,15),2],
 sieg:[kampf(1),4],niederlage:[kampf(0),4],remis:[kampf(2),4],knapp:[function(p){return !!p.kampf&&p.kampf.sieg===1&&!!p.kampf.knapp},6],
 uebsieg:[function(p){return p.uebung===1},2],uebnieder:[function(p){return p.uebung===0},2],
 alt:[ab('alter',35),2],jung:[function(p){return typeof p.alter==='number'&&p.alter>0&&p.alter<=20},2],neu:[function(p){return !!p.neu},4],befehl:[function(p){return p.befehl===true},2],
 stark:[ab('str',70),2],ausdauer:[ab('sta',70),2],schatten:[function(p){return p.klasse==='Assassine'},1],angeschlagen:[function(p){return p.hp!=null&&p.hp<70},9],
 axt:[waffe(['axe','doubleaxe','throwaxe']),1],speer:[waffe(['spear','trident','halberd','javelin']),1],schwert:[waffe(['short','gladius','long','greatsword']),1],egal:[function(){return true},.25]};

function texte(t){if(!t||!Array.isArray(t.strophen)||!t.titel)throw new Error('Texte der Kellerband passen nicht');
 TX=t.strophen.map(function(s){var r=s.regel.split(' ');r.forEach(function(k){if(!ANLASS[k])throw new Error('Unbekannter Anlass: '+k)});return{r:r,z:s.z,k:s.z[3],w:r.reduce(function(a,k){return a+ANLASS[k][1]},0)}});return t}
function daten(){if(!TX)throw new Error('AT3KELLERTEXT: erst texte(json)');return TX}

// ── Zufall aus Seed, Tag und Nummer des Stücks, überall gleich ──
function wuerfel(){var x=2166136261,s=Array.prototype.join.call(arguments,'/');for(var i=0;i<s.length;i++)x=Math.imul(x^s.charCodeAt(i),16777619);
 return function(){x=(x+0x6D2B79F5)|0;var t=Math.imul(x^(x>>>15),1|x);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
function nimm(l,gewicht,z){var s=0,i,g=l.map(function(e){var w=Math.max(0,gewicht(e));s+=w;return w}),r=z()*s;if(!s)return null;for(i=0;i<l.length;i++){if(g[i]&&r<g[i])return l[i];r-=g[i]}for(i=l.length-1;!g[i];i--);return l[i]}

// ── Namen ──
function woerter(n){return String(n==null?'':n).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[Ææ]/g,'ae').replace(/[Øø]/g,'o').replace(/[Łł]/g,'l').replace(/[ßẞ]/g,'ss').split(/[^A-Za-z]+/).filter(function(w){return /[aeiouy]/i.test(w)})}
// Silben wie im Wörterbuch der Stimme: Va-le-ri-us, Cas-si-us, Au-re-li-us; stummes e am Ende zählt nicht
function silben(n){return woerter(n).reduce(function(s,w){w=w.toLowerCase().replace(/qu/g,'q').replace(/([^aeiouyl])e$/,'$1');
 return s+Math.max(1,(w.replace(/i(?=[aou])/g,'i-').match(/[aeiouy]+/g)||[]).length)},0)}
function rufname(p,leute){var W=woerter(p.name);if(!W.length)return null;
 var doppelt=(leute||[]).some(function(q){return q!==p&&q.id!==p.id&&(woerter(q.name)[0]||'').toLowerCase()===W[0].toLowerCase()}),voll=W.slice(0,2).join(' '),kand=doppelt?[voll,W[1]]:[W[0],voll],i,n;
 for(i=0;i<kand.length;i++)if(kand[i]){n=silben(kand[i]);if(n>=2&&n<=(kand[i]===voll&&W[1]?4:5))return kand[i]}
 return !doppelt&&silben(W[0])===1?W[0]+', '+W[0]:null}

// ── Wer darf besungen werden, und womit? ──
var NACHTSCHULE=/^n(locks|floor|beds|roof)$/;      // eigene Karte, dorthin geht die Band nicht
function besingbar(p){return !!p&&!NACHTSCHULE.test(p.bereich)&&!p.ruht&&!p.trauer&&!(p.hp!=null&&p.hp<50)}
function stimmt(p,s){if(p.hp!=null&&p.hp<70&&s.r.indexOf('angeschlagen')<0)return false;return s.r.every(function(k){return ANLASS[k][0](p)})}
function passende(p,lied){if(!besingbar(p))return[];var L=LIEDER[lied]||{};return daten().filter(function(s){return stimmt(p,s)&&(!L.nur||s.r.some(function(k){return L.nur.indexOf(k)>=0}))})}

function zeit(uhr){if(uhr==null)return'tag';var m=((uhr%1440)+1440)%1440;return m<360||m>=1290?'nacht':m<420?'frueh':m<660?'vormittag':m<780?'mittag':m<1020?'nachmittag':'abend'}
function neu(tag,alt){return{tag:tag|0,uhr:null,gefallen:false,lieder:[],strophen:[],leute:[],gestern:alt&&alt.lieder?alt.lieder.slice():[],arten:alt&&alt.arten?alt.arten.slice():[0,0,0],da:alt&&alt.da||null}}
function merke(g,e){var n=Object.assign(neu(g&&g.tag,g),g);['lieder','strophen','leute','arten'].forEach(function(k){n[k]=(n[k]||[]).slice()});if(!e)return n;
 n.lieder.push(e.lied);if(e.strophe){n.strophen.push(e.strophe[3]);n.leute.push(e.mann.id)}
 if(!LIEDER[e.lied].anlass)n.arten[ARTEN.indexOf(e.art)]++;return n}

function waehle(leute,bereich,seed,gesagt,zuletzt){
 var G=merke(gesagt,null),t=zeit(G.uhr),z=wuerfel(seed|0,G.tag,G.lieder.length,bereich||''),alle=(leute||[]).filter(Boolean),hier=alle.filter(function(p){return !bereich||p.bereich===bereich});
 if(t==='nacht'||t==='frueh'||t==='mittag')return null;      // vor 7 Uhr ist noch niemand unten: Ein Stück um 6 würde bei Tempo 1 den ganzen Vormittag verbrauchen
 function da(k){return(!G.da||G.da.indexOf(k)>=0)&&G.lieder.indexOf(k)<0&&!(zuletzt&&zuletzt.lied===k)}
 function fertig(k,m,s){return{lied:k,art:LIEDER[k].art,mann:m||null,strophe:s||null}}
 if(G.gefallen&&da('requies'))return fertig('requies');
 var ruhe=Object.keys(LIEDER).filter(function(k){return LIEDER[k].ruhig&&da(k)}).length,verloren=hier.some(function(p){return ANLASS.niederlage[0](p)});
 var K={mut:[],mann:[],spiel:[]};
 Object.keys(LIEDER).forEach(function(k){var L=LIEDER[k];if(L.anlass||!da(k))return;
  if(G.gefallen&&!(L.ruhig&&L.art==='spiel'))return;
  if(t==='abend'?!L.ruhig:L.ruhig&&!G.gefallen&&(ruhe<2||L.verlierer&&!verloren))return;
  if(L.art!=='mann'){K[L.art].push({k:k});return}
  if(L.bereich&&bereich&&L.bereich!==bereich)return;
  var P=[];hier.forEach(function(p){if(G.leute.indexOf(p.id)>=0)return;var ruf=rufname(p,alle);if(!ruf)return;
   var S=passende(p,k).filter(function(s){return G.strophen.indexOf(s.k)<0});if(S.length)P.push({p:p,ruf:ruf,S:S,w:Math.max.apply(null,S.map(function(s){return s.w}))})});
  if(P.length)K.mann.push({k:k,P:P})});
 // Welche Sorte? Wer am weitesten hinter seinem Anteil liegt, ist am ehesten dran; nie zweimal dieselbe Sorte Gesang
 var n=G.arten[0]+G.arten[1]+G.arten[2]+4,art=nimm([0,1,2],function(i){var a=ARTEN[i];if(!K[a].length||a!=='spiel'&&zuletzt&&zuletzt.art===a)return 0;
  return Math.max(.04,ANTEIL[i]/10*n-G.arten[i])*(a==='mann'?t==='nachmittag'?8:4:1)},z);
 if(art==null)return null;
 var w=nimm(K[ARTEN[art]],function(e){return(LIEDER[e.k].ruhig&&t!=='abend'?.3:1)*((G.gestern||[]).indexOf(e.k)>=0?.2:1)},z);      // tagsüber lieber laut, lieber nicht dasselbe wie gestern
 if(!w.P)return fertig(w.k);
 var m=nimm(w.P,function(e){return e.w},z),s=nimm(m.S,function(e){return e.w},z);
 return fertig(w.k,Object.assign({},m.p,{ruf:m.ruf}),s.z.map(function(x){return x.replace('{name}',m.ruf)}))}

// ── Liste der Leute aus vorhandenen Daten ──
var KEINKAMPF={tierjagd:1,hundefang:1},FRISCH=3;
function leute(per,V,tag,meldungen,berichte){var A={},id;
 for(id in V||{}){var p=per&&per[id],e=V[id];if(!p||!e||NACHTSCHULE.test(e.bereich))continue;var w=p.werte||{};
  A[id]={id:+id,name:p.name,bereich:e.bereich,platz:e.platz,zuschauer:!!e.zuschauer,partner:e.partner==null?null:e.partner,befehl:e.befehl===true,hp:p.hp==null?100:p.hp,ruht:p.ruht|0,alter:p.alter|0,klasse:p.klasse,str:w.str,sta:w.sta}}
 // Meldungen nach Tag, die jüngste zuletzt: sie gewinnt
 (meldungen||[]).slice().sort(function(a,b){return a.tag-b.tag||(a.nr|0)-(b.nr|0)}).forEach(function(m){var alt=tag-m.tag,wir=m.wir||[],die=m.die||[],w=m.w||{};if(alt<0||alt>FRISCH)return;
  if(m.art==='rekrut'){wir.forEach(function(x){if(A[x[0]])A[x[0]].neu=true});return}
  var eigene=w.eigene?wir.concat(die):wir,tot=eigene.some(function(x){return x[2]});
  if(m.sieg==null)return;
  eigene.forEach(function(x){var a=A[x[0]];if(!a||x[2])return;if(tot)a.trauer=true;if(w.tier||KEINKAMPF[m.art])return;
   a.kampf={sieg:w.eigene&&m.sieg!==2?(wir.indexOf(x)>=0?1:0):m.sieg,knapp:!!w.knapp&&wir.length===1}})});
 // Übungskampf: nur der jüngste; [einer, der andere, nur für den ersten, Kennung des Siegers oder 0]
 (berichte||[]).slice().sort(function(a,b){return a.t-b.t}).forEach(function(b){if(b.t>tag||tag-b.t>FRISCH)return;(b.k||[]).forEach(function(k){(k[2]?[k[0]]:[k[0],k[1]]).forEach(function(i){if(!A[i])return;if(k[3])A[i].uebung=k[3]===i?1:0;else delete A[i].uebung})})});
 return Object.keys(A).map(function(i){return A[i]})}
function gefallen(meldungen,tag){return(meldungen||[]).some(function(m){return m.art==='gefallen'&&m.tag===tag})}

var X={waehle:waehle,texte:texte,neu:neu,merke:merke,leute:leute,gefallen:gefallen,zeit:zeit,silben:silben,rufname:rufname,passende:passende,besingbar:besingbar,LIEDER:LIEDER,ANLASS:ANLASS};
if(typeof module!=='undefined'&&module.exports)module.exports=X;else root.AT3KELLERTEXT=X;
})(typeof self!=='undefined'?self:this);
