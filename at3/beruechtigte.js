// WAS DIE DATEI TUT: Die Berüchtigten als Anführer (AT3 Schritt WS8, WAFFEN_FAHRPLAN.md): Manche Außenposten und Karawanen führt einer der 90 Berüchtigten aus 1.0, fest aus dem Seed,
// vor dem Überfall angekündigt, Stärke 1–5 Totenköpfe. Er trägt seine benannte Waffe mit Vorgeschichte (0 bis +10 % Arbeitsqualität); nach einem Sieg kommt sie in die Waffenkammer (beute.js).
//  fuer(seed, art, id, gefallen) → kleiner Datensatz des Anführers oder null · kaempfer(B, p, ort, SF) → Kämpfer für KA.auftrag · satz(B) → Ankündigung · gefallene() → wer schon fiel
// Ablauf: angriff.js hängt den Datensatz beim Vorschlag an das Ziel der kleinen Welt (obj.boss). Er reist im Abzug mit dem Trupp, darum kämpft genau der, der angekündigt war.
// Jeder fällt nur einmal je Welt: Fiel er irgendwo, haben auch seine übrigen Posten keinen Anführer mehr. Das Verzeichnis führt beute.js im Spielstand (Meldung glad.ang.boss).
// Nachbarn: Die Nummer folgt aus der Lage der Zelle (Gitter 1, 9 über 90), darum liegen zwei Posten desselben Manns immer mindestens neun Zellen auseinander.
// Figur: die Originalfigur aus 1.0. g.notorious zeichnet sie im Kampffenster von selbst (outside-notorious.js, bosses-1…5.js), Maße und Stärken stehen in daten/beruechtigte.json; das
// Kennzeichen in der Großaufnahme meldet diese Datei beim Öffnen des Fensters an (1.0 registerFace). Ausrüstung nach 1.0 D.leader (outside-core.js), Stoff nach Klasse (waffen.js MAT).
// Kerne: reine Rechnung ohne Zufall, nur Hauptkern, einmal je geöffnetem Ziel, nie je Weltgröße. Zahlen sind Vorschläge (Regel 11). Texte: sprache/beruechtigte-en.json.
// BG1 (GEFAENGNIS_FAHRPLAN.md): kaempfer() setzt g.lebt3 = 1. Damit schlägt der Kampf (sim.js) ihn nieder, statt ihn zu töten; er behält Kopf und Glieder. Notausschalter ?bg1=0, ?bg=0.
// NG6 (ARSENAL_FAHRPLAN.md): Ab vier Totenköpfen hütet er eine Truhe mit Einmaligem (truhen.js); satz() sagt nur, dass es sie gibt, nie, was darin liegt. Notausschalter ?ng6=0, ?ng=0.
// Bessere Wachen (Rückmeldung zu NG9): Ab vier Totenköpfen stehen T.wachen (mindestens so viele Wachen) und T.wguete (deren Güten) im Datensatz; betriebe.js und angriff.js halten sich daran. Notausschalter ?wachen=0.
// Notausschalter ?ws8=0, ?ws3=0, ?ws=0: keine Anführer (wer schon unterwegs ist, kämpft noch wie angekündigt).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&](ws[038]?=0|park=1)\b/.test(root.location.search||''));
var AUS1=!!(root.location&&/[?&]bg1?=0(?![0-9])/.test(root.location.search||''));      // BG1
var AUSGU=!!(root.location&&/[?&]gu=0(?![0-9])/.test(root.location.search||''));      // GU4: keine neuen Gürtel
var AUS6=!!(root.location&&/[?&]ng6?=0(?![0-9])/.test(root.location.search||''));      // NG6
var AUSW=!!(root.location&&/[?&]wachen=0(?![0-9])/.test(root.location.search||''));      // Bessere Wachen
var GW=600,SCHRITT=9,DA=null,TX=null,letzter=null;
var FERN={bow:['Fernkämpfer','dagger'],crossbow:['Fernkämpfer','dagger'],javelin:['Assassine','gladius'],throwaxe:['Assassine','axe'],net:['Soldat','trident']},STOFF={'Fernkämpfer':'leather','Assassine':'medium','Soldat':'metal'};      // 1.0 LEADER_KIT
var ZWEI=['hammer','doubleaxe','halberd','greatsword','bow','crossbow','net'];
function hash(s){s=String(s);for(var h=0x811c9dc5,i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);return(h^h>>>16)>>>0}
function kl(x,a,b){return Math.max(a,Math.min(b,x))}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function setzeDaten(D,T){DA=D;TX=T}
function an(){return !AUS&&!!DA&&!!TX}
function gefallene(){var G=root.AT3SPIEL&&root.AT3SPIEL.glad,L=G&&G.ang&&G.ang.boss||[],Z=vergeben();return Z.length?L.concat(Z.filter(function(id){return L.indexOf(id)<0})):L}
// BO0: Solange die Geschichte der zehn Bosse läuft, führt keiner von ihnen einen Posten oder eine Karawane (Liste sperre aus bossquest.js)
function vergeben(){try{var S=root.AT3SPIEL,K=S&&S.kern&&S.kern(),q=K&&K.zustand&&K.zustand.bossquest;return q&&Array.isArray(q.sperre)?q.sperre:[]}catch(e){return[]}}

// ── Wer führt? id wie in angriffziel.js: 'a'+Zelle+'.'+Art (Außenposten), 'k'+Platz+'.'+Kennung (Karawane) ──
function fuer(seed,art,id,weg){var je=an()&&DA.je[art],m=/^[ak](\d+)\.(\d+)$/.exec(String(id));if(!je||!m||typeof seed!=='number')return null;
 seed=seed>>>0;var k=seed+':'+id,L=DA.liste,z=+m[1],n=L.length;if(hash(k+':an')%je)return null;
 // Außenposten: Gitter, damit Nachbarn verschieden sind; dann eine feste Mischung je Welt (Schritt teilerfremd zu 90)
 var i=art==='aussenposten'?(z%GW+Math.floor(z/GW)*SCHRITT)%n:hash(k+':wer')%n,Q=[7,11,13,17,19,23,29,31];i=(i*Q[hash(seed+':q')%8]+hash(seed+':r')%n)%n;
 var e=L[i];if((weg||[]).indexOf(e.id)>=0)return null;
 var K=DA.kills[e.stufe-1],B={id:e.id,stufe:e.stufe,name:e.name,bande:e.bande,satz:e.satz,def:e.waffe,waffe:e.waffen[hash(seed+':'+e.id+':w')%e.waffen.length],vor:K[0]+hash(seed+':'+e.id+':k')%(K[1]-K[0]+1),
  fq:hash(seed+':'+e.id+':q')%11/100,figur:kopie(e.figur),T:kopie(DA.stufen[e.stufe])};if(AUSW){delete B.T.wachen;delete B.T.wguete}      // Arbeitsqualität in ganzen Prozent
 if(DA.zug[e.waffe])B.lb=DA.zug[e.waffe][e.stufe-1];['staerken','koerper','fehlt','ohneHelm','einhand'].forEach(function(f){if(e[f])B[f]=kopie(e[f])});return B}

// ── Kämpfer. Kennungen fest, damit Kampf, Beute und Neuberechnung dieselben Stücke meinen ──
function kaempfer(B,p,ort,SF){var T=B.T,h=hash(B.id),f=B.figur,kit=FERN[B.def]||['Soldat',''],id='boss:'+B.id,
  g=SF.gladiator({k:0,nr:h%1000000,alter:f.age,stand:2,kultur:1},B.name),x,k;
 for(k in f)if(k!=='appearance')g[k]=kopie(f[k]);g.appearance=kopie(f.appearance);g.id=id;g.role=kit[0];g.traits=['Aggressiv'];g.notorious=B.id;g.notoriousKills=g.kills=g.wins=g.fights=B.vor;delete g.stadtperson;
 Object.keys(g.stats).forEach(function(k){var s=T.basis+hash(id+':'+k)%9-4;g.stats[k]=kl(Math.round(s*(B.staerken&&B.staerken[k]||1)),5,95)});
 for(x in g.body){var b=g.body[x];b.strength=b.agility=b.robust=T.koerper;b.strength=kl(Math.round(T.koerper*(B.koerper||1)),5,95)}
 (B.fehlt||[]).forEach(function(x){if(g.body[x]){g.body[x].missing=true;g.body[x].hp=0}});
 for(k in g.moves)g.moves[k]=T.zuege;g.mastery[B.def]=T.kunst;if(kit[1])g.mastery[kit[1]]=Math.round(T.kunst*.75);
 function st(kind,def,q,n){return{id:id+':'+n,kind:kind,def:def,q:q,durability:100+q*10,maxDurability:100+q*10,up:{sharp:0,durable:0,balance:0,penetration:0}}}
 var E=g.enemyGear={weapon:st('weapon',B.def,T.guete,'w'),secondary:kit[1]?st('weapon',kit[1],Math.max(0,T.guete-1),'z'):null,shield:null,armor:{}},w=E.weapon;
 if(B.lb){w.lb=B.lb;w.rolls={damage:1}}
 w.forgeQuality=B.fq;w.src='boss';w.boss=B.id;w.story={acquired:0,owners:[],owner:null,fights:0,wins:0,kills:0,stage:0,name:B.waffe,events:[],vor:B.vor};
 if(kit[0]==='Soldat'&&ZWEI.indexOf(B.def)<0&&!B.einhand)E.shield=st('shield',h&1?'roundshield':'smallshield',Math.max(0,T.guete-1),'s');
 T.teile.forEach(function(n){if(n==='helm'&&B.ohneHelm||n==='belt'&&AUSGU)return;var r=st('armor',n,Math.max(0,T.guete-1),n);r.material=STOFF[kit[0]];E.armor[n]=r});
 if(!AUS1)g.lebt3=1;      // BG1
 letzter=g;
 return{id:'r:'+p.id,name:B.name,art:'human',person:'',wache:true,boss:B.id,stand:B.stufe,zweig:'underworld',waffe:B.def,reihe:kit[0]==='Soldat'?'front':'back',
  herkunft:{art:'stadt',ortId:ort.id,name:ort.name},geburtsort:{ortId:ort.id,name:ort.name},g:g}}

// ── Ankündigung ──
function koepfe(n){return new Array(n+1).join('☠')}
function satz(B){if(!TX)return '';var w={k:koepfe(B.stufe),wort:B.T.wort,name:B.name,bande:B.bande,satz:B.satz,w:B.waffe,art:TX['art.'+B.def],n:B.vor};
 var T=TX['br.vor.'+(hash(B.id)%3+1)],x=!AUS6&&B.stufe>=4&&TX['br.truhe.'+(hash(B.id+':t')%3+1)];if(x)T+=' '+x;      // NG6
 return T.replace(/\{(\w+)\}/g,function(_,k){return w[k]})}

// Kurz für Listen: „☠☠☠ Name“, leer, wenn er schon gefallen ist (ein alter Spähbericht weiß das noch nicht)
function zeile(B){return B&&B.name&&gefallene().indexOf(B.id)<0?koepfe(B.stufe)+' '+B.name:''}

// ── Browser: Daten laden (scheitert nie laut: dann gibt es keinen Anführer), Großaufnahme im Kampffenster ──
var bereit=null;
if(root.document&&root.fetch&&!AUS){var v=(/[?&]v=([^&]*)/.exec(root.document.currentScript&&root.document.currentScript.src||'')||[])[1]||'',
  json=function(f){return root.fetch(f+'?v='+v).then(function(r){if(!r.ok)throw new Error(f+' '+r.status);return r.json()})};
 bereit=Promise.all([json('daten/beruechtigte.json'),json('sprache/beruechtigte-en.json')]).then(function(r){setzeDaten(r[0],r[1].texte)}).catch(function(e){console.warn('WS8',e)})}
if(root.document&&root.addEventListener)root.addEventListener('message',function(e){var d=e.data,F=root.AT3Kampf&&root.AT3Kampf.offen;if(!d||!d.kf||d.art!=='bereit'||!letzter||!F||e.source!==F.rahmen.contentWindow)return;
 try{e.source.DebtNotorious.registerFace(kopie(letzter))}catch(x){console.warn('WS8',x)}});

var P={ausW:function(x){if(x!=null)AUSW=!!x;return AUSW},fuer:fuer,kaempfer:kaempfer,aus6:function(x){if(x!=null)AUS6=!!x;return AUS6},aus1:function(x){if(x!=null)AUS1=!!x;return AUS1},satz:satz,zeile:zeile,gefallene:gefallene,setzeDaten:setzeDaten,bereit:bereit,an:an,aus:function(x){if(x!=null)AUS=!!x;return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3BERUECHTIGT=P;
})(typeof self!=='undefined'?self:this);
