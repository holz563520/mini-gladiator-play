// WAS DIE DATEI TUT: Wilde Tiere im Kampf von Arena Theory 3.0, der Kern (Schritt TF2a, TIERFANG_FAHRPLAN.md; self.AT3FANGTIER). Die Tierklassen melden sich in fangtier/<klasse>.js an.
// Hier steht, was die Wildnis anders macht als die Arena: eckiges Feld ohne Fässer, Startplätze und Hindernisse von fangplatz.js (spec.platz.hindernisse; auch Tiere laufen nicht hindurch), kein Urteil der Menge, Ergebnis je Einheit
// in der Form von kampfkern.js, und der Ausgang je Tier (gefangen, tot, entkommen). Die Kampfdateien aus 1.0 und den Editoren bleiben unverändert.
// Läuft im Kampfkern (kampfkern.js KK.fang, „nur Ergebnis“) und im Kampffenster (TF4b: Dateien laden, S.battle=bau(spec,seed), M.fixedStep, bis b.ende steht, dann ergebnis(b,id)).
// Im Hauptkern reicht diese Datei allein für vonTier() und ausgang().
//
// Klasse anmelden: (self.AT3FANGART=self.AT3FANGART||{}).baer = {
//  art:'bear' (Einheit im Auftrag; Daten unter D), dateien:{kern:[], bild:[]} (Namen in dist/ ohne .js, in Ladereihenfolge; bild nur fürs Kampffenster), sorten:{Kennung im Tierkatalog: Rasse},
//  erzeuge({sorte, seed, stufe}) → Tierdaten D, bau(spec) → Kampf, fang:{netz, ohne} (Chance, ein Tier zu halten, das aufgegeben hat),
//  wahlweise: fertig() → Dateien da?, um(f) → f() mit Schaltern der Wildnis, danach wie vorher, schritt(b) nach jedem Kampfschritt, ergebnis(b) → {Kennung: Felder} je Tier }
// Namen: hund (Streuner, wilde Hunde), wolf, baer, rind, katze.
//
// Schnittstelle:
//  erzeuge({klasse, sorte, seed, stufe 0–6}) → Kämpfer für kampfanschluss.js. sorte = Kennung im Tierkatalog oder Rasse. Gleiches Tier = gleicher Kämpfer. Was stufe heißt, steht bei der Klasse.
//  vonTier(klasse, art, tier, seed) → {klasse, sorte, seed, stufe, skulls} aus einem Tier der Welt (tiere.js: Art mit werte und gefahr, Tier mit w und hp; Hunde kämpfen als ihre rasse)
//  bau(spec, seed), ergebnis(b, id), rechne(auftrag) · ausgang(erg, {net, stumpf, q}) → {a, tiere:[{key, a, ko}]}, a = fang|tot|flucht|niederlage|totmann|zeit. Ohne Spielzufall.
// Kosten: nichts, bis das erste Tier kämpft; dann je Klasse einmal nachladen. Nichts je Tick, nichts je Weltgröße. Notausschalter ?tf2=0 und ?tf=0.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]tf2?=0(?![0-9])/.test(root.location.search||''));
var NAME={streuner:'hund',wildhund:'hund',hund:'hund',wolf:'wolf',baer:'baer',rind:'rind',katze:'katze'},      // Klassen aus wildnis.js und kurz
 DATEI={hund:'wolf',wolf:'wolf',baer:'baer',rind:'rind',katze:'katze'},                                        // fangtier/<…>.js; Hund und Wolf teilen sich eine
 VONART={dog:'hund',bear:'baer',bull:'rind',cat:'katze'};
// Tot geschlagen, aber nur bewusstlos: wie 1.0 (hundefang.js koCheck). hund: Vorgabe, wenn das Ergebnis keine Fangchance mitbringt (Losreißen ohne Netz wie 1.0)
var KO={blut:.2,stumpf:.75,sonst:.4},FANG={netz:1,ohne:.5};
var AUSGANG=['fang','tot','flucht','niederlage','totmann','zeit'];
function hash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(s){var x=(s>>>0)||1;return function(){x=(x+0x6D2B79F5)>>>0;var t=x;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}      // wie hundfang.js
function kopie(o){return JSON.parse(JSON.stringify(o))}
function klasse(k){var n=Object.prototype.hasOwnProperty.call(NAME,k)?NAME[k]:null;if(!n)throw new Error('fangtier: Klasse '+k+' gibt es nicht');var A=(root.AT3FANGART||{})[n];if(!A)throw new Error('fangtier: Klasse '+n+' ist nicht geladen');return A}

// ---------- Tier erzeugen ----------
function erzeuge(w){var A=klasse(w.klasse),seed=(w.seed>>>0)||1,id=A.sorten&&Object.prototype.hasOwnProperty.call(A.sorten,w.sorte)?A.sorten[w.sorte]:w.sorte,
  D=kopie(A.erzeuge({sorte:id,seed:seed,stufe:Math.max(0,Math.min(6,+w.stufe||0))}));
 return{id:'t:'+id+'-'+seed.toString(36),name:D.name,art:A.art,klasse:w.klasse,sorte:id,herkunft:{art:'wildnis',ortId:0,name:'the wilds'},geburtsort:{ortId:0,name:'the wilds'},rolle:D.breedName||'',g:D}}
// Rasse prüfen und würfeln (W = DOG, BAER, STIER, KATZE)
function wuerfle(W,id,seed){if(!W)throw new Error('fangtier: Tierdateien fehlen');if(!W.BREEDS.some(function(b){return b.id===id}))throw new Error('fangtier: Sorte '+id+' gibt es nicht');return kopie(W.create(id,seed))}
// Stufe 0 = frisch gewürfelt (so ist die ☠ der Sorten eingemessen), 6 = volle Anlage des Tiers, dazwischen gleichmäßig
function reife(D,stufe){for(var k in D.stats)if(D.caps[k]>D.stats[k])D.stats[k]=Math.round(D.stats[k]+(D.caps[k]-D.stats[k])*stufe/6);return D}
// ☠ und Stufe wie beastmaster.js schaedel: Gefahr der Art, dazu 0–2 nach Kraft und Wildheit innerhalb der Art, verletzte Tiere weniger. Hund und Wolf bekommen die Stufe ihrer ☠
var STUFE=[[0],[1],[2,3],[4],[5,6]];
function vonTier(kl,s,t,seed){var n0=NAME[kl];if(!n0)return null;
 var V=s.werte||{},kr=(Array.isArray(V)?V[0]:V.kraft)||[0,100],wi=(Array.isArray(V)?V[3]:V.wild)||[0,100],lo=kr[0]+wi[0],sp=Math.max(1,kr[1]+wi[1]-lo),x=Math.max(0,Math.min(sp,(t.w[0]|0)+(t.w[3]|0)-lo)),
  n=Math.max(1,Math.min(5,(s.gefahr|0)+Math.min(2,Math.floor(x*3/(sp+1)))-Math.floor((100-(t.hp==null?100:t.hp))/34))),S=STUFE[n-1];
 return{klasse:kl,sorte:n0==='hund'&&t.rasse||s.id,seed:(seed>>>0)||1,stufe:DATEI[n0]==='wolf'?S[x*2>=sp?S.length-1:0]:Math.round(x*6/sp),skulls:n}}

// ---------- Kampf ----------
var huellen={},drin=false,LEER=function(){};
// welche Klasse kämpft (Name in AT3FANGART), aus den Einheiten des Auftrags
function artVon(spec){var A={};[].concat(spec.blue||[],spec.red||[]).forEach(function(u){if(u.kind!=='human')A[u.kind]=1});var K=Object.keys(A);
 if(K.length!==1||!VONART[K[0]])throw new Error('fangtier: genau eine Tierart je Kampf, nicht '+(K.join('+')||'keine'));return VONART[K[0]]}
// Solange ein Kampf in der Wildnis gebaut oder gerechnet wird: eckiges Feld (1.0: M.missionBackdrop gesetzt) und die Schalter der Klasse. Danach steht alles wieder wie vorher.
function wildnis(A,f,b){var M=root.MG,alt=M.missionBackdrop;if(typeof alt!=='function')M.missionBackdrop=LEER;try{return A.um?A.um(f,b):f()}finally{if(M.missionBackdrop===LEER)M.missionBackdrop=alt}}
// Je nachgeladener Klasse einmal: deren Kampfdatei legt sich außen um M.fixedStep, die Regeln der Wildnis müssen darüber liegen
function start(){var M=root.MG,n=['BAER','STIER','KATZE'].map(function(k){return root[k]&&root[k].K?1:0}).join('');if(!M)throw new Error('fangtier: Spielkern fehlt');
 if(huellen[n])return;huellen[n]=1;
 var innen=M.fixedStep;M.fixedStep=function(dt){var b=M.s.battle,s=this,w=arguments;if(!b||!b.wild||drin)return innen.apply(s,w);if(b.paused)return;
  var A=klasse(b.wild);if(A.haltAmEnde&&b.ende)return;
  drin=true;try{return wildnis(A,function(){var r=innen.apply(s,w);if(A.schritt)A.schritt(b);hindern(b);return r},b)}finally{drin=false}}}
// Die Tierkerne kennen keine Hindernisse. Nach jedem Schritt: aus Baum oder Fels hinaus und um denselben Weg seitlich daran vorbei, zur Platzmitte hin (dort ist nach fangplatz.js immer frei).
// Ohne das Vorbeigleiten rennt ein Rind sekundenlang auf der Stelle gegen den Stamm. Wer ein Opfer festhält, bleibt bei ihm und wird nur hinausgeschoben. Zum Schluss schieb aus fangplatz.js, damit niemand in zwei engen Hindernissen steckt.
function istTier(a){return !!(a.dog||a.bear||a.stier||a.katze)}
function hindern(b){var P=root.AT3FANGPLATZ,L=b.obstacles,G=b.view||1,MITTE=402*G,QUER=520*G;if(!P||!L.length)return;b.actors.forEach(function(a){if(!istTier(a)||a.g.dead||b.time<(a.durch||0))return;
 if(!a.victim)L.forEach(function(o){if(!(o.hp>0))return;var dx=a.x-o.x,dy=a.y-o.y,d=Math.hypot(dx,dy)||1,m=o.r+a.r;if(d>=m)return;var nx=dx/d,ny=dy/d,t=m-d,U=a.umweg;
  if(!U||U.o!==o||b.time>U.bis)U=a.umweg={o:o,s:(Math.abs(nx)>.15?nx*(MITTE-o.y):ny*(QUER-o.x))<0?-1:1,seit:b.time,an:b.time,x:a.x,y:a.y};U.bis=b.time+.6;
  if(b.time-U.seit>.6){if(Math.hypot(a.x-U.x,a.y-U.y)<12)U.s=-U.s;U.seit=b.time;U.x=a.x;U.y=a.y}      // kommt es auf dieser Seite nicht voran, die andere versuchen
  // Der Gegner steht genau am Stamm und der Platz daneben ist versperrt: nach 1,5 s bricht es für einen Moment durchs Gehölz, sonst käme es nie heran
  if(b.time-U.an>1.5){a.durch=b.time+1.5;a.umweg=null;return}
  var w=Math.min(4,t)*U.s;a.x+=nx*t-ny*w;a.y+=ny*t+nx*w});
 P.schieb(L,a,a.r);P.schieb(L,a,a.r)})}
// Große Karten (KF0): platz.g wie groesse(b) in fangplatz.js. Das Feld wächst wie die Arena (b.width, b.height, b.view): Menschen und Hunde rechnen damit, der Bär über b.bx und b.by, Rind und Katze in um(f, b)
function weite(b,spec){var g=spec.platz&&spec.platz.g||1;if(g===1)return;b.view=g;b.width=Math.round(1040*g);b.height=Math.round(720*g);if(b.bx){b.bx=b.bx.map(function(v){return v*g});b.by=b.by.map(function(v){return v*g})}}
// Laufbereich einer Klasse mit festen Grenzen für die Dauer von f auf das Feld dieses Kampfs stellen. X, Y = die Felder der Kampfdatei (1040 × 720)
function grenzen(X,Y,b,f){var g=b&&b.view||1;if(g===1)return f();var x=X.slice(),y=Y.slice();function setz(a,c){a[0]=c[0];a[1]=c[1]}setz(X,[x[0]*g,x[1]*g]);setz(Y,[y[0]*g,y[1]*g]);try{return f()}finally{setz(X,x);setz(Y,y)}}
// Startplätze von fangplatz.js (dort steht nie ein Hindernis): der Erste im Trupp ist der Lockvogel und steht vorn, bis 10 Mann und 3 Tiere
function stelle(b,spec){var P=root.AT3FANGPLATZ;if(!P)return;var S=P.start(spec.platz),W=b.width||1040;[[spec.blue,0],[spec.red,1]].forEach(function(t){t[0].forEach(function(u,i){var a=b.actors.find(function(x){return x.unitKey===u.key&&x.team===t[1]}),n=u.kind==='human'?S.trupp:S.tiere,p=n[i];
 if(!a||!p)return;a.x=t[1]===(u.kind==='human'?0:1)?p.x:W-p.x;a.y=p.y;if(a._px!=null){a._px=a.x;a._py=a.y}})})}
// spec wie AN.build ({blue, red, title}), dazu platz:{hindernisse:[{x, y, r, type, hp}], g: Größe der Karte, ohne = 1} (fangplatz.js). Die Daten in spec werden benutzt, nicht kopiert. S.battle setzt der Aufrufer
function bau(spec,seed){var n=artVon(spec),A=klasse(n),M=root.MG,MS=root.AT3MITSCHRIFT;if(A.fertig&&!A.fertig())throw new Error('fangtier: Kampfdateien für '+n+' fehlen');start();
 var b,f=function(){return wildnis(A,function(){return A.bau({blue:spec.blue,red:spec.red,title:spec.title||'The wilds',small:true})})};
 b=MS&&seed!=null?MS.bau(M,seed>>>0,f):f();b.wild=n;b.spec=spec;
 b.obstacles=((spec.platz&&spec.platz.hindernisse)||[]).map(function(o){return{x:+o.x,y:+o.y,r:+o.r||17,type:o.type||'rock',hp:o.hp==null?60:+o.hp}});
 weite(b,spec);stelle(b,spec);if(MS&&seed!=null)MS.start(M,b,{seed:seed>>>0,stoss:true});
 return b}

// ---------- Ergebnis je Einheit (Form wie kampfkern.js KK.rechne, dazu aufgabe, weg und fang bei Tieren) ----------
// Tiere, die arena-core.js nicht kennt (Bär, Rind, Katze): Baustein für ergebnis(b) der Klasse. K = Kampfdatei mit K.health, D = Tierdaten am Kämpfer
function tier(b,a,K,D,ist){var M=root.MG,tot=!!a.g.dead,hp=tot?0:Math.round(K.health(a)),k=tot&&b.actors.find(function(x){return x.id===(a.lastAttackerId||a.lastAttacker)});
 // kampftoeter.js zählt nur Hund, Löwe und Hahn als Tier: Töter und Waffe hier merken, eingetragen wird dort
 if(k&&k!==a&&!a.at3Toeter)a.at3Toeter={key:k.unitKey,waffe:k.dog||ist(k)?'':(M.weapon(k).item||{}).id||''};
 return{key:a.unitKey,art:a.unit.kind,name:a.g.name,team:a.team,tot:tot,unten:tot||!!a.fled,leben:hp,verletzt:hp<92,schwer:tot||hp<55,verletzungen:[],kills:a.kills||0,ursache:tot?a.g.cause||'':'',toeter:tot?a.g.killer||'':'',
  verlust:tot?1:a.fled?.85:(1-hp/100)*.8,aufgabe:!!a.aufgabe&&!tot,weg:false,g:D}}
function ergebnis(b,id){var A=klasse(b.wild),E=b.ende||{winner:-1,timeout:false},T=A.ergebnis?A.ergebnis(b):{},O={};
 // Menschen (und Hunde) über das Ergebnis von 1.0
 root.AN.outcome(Object.assign({},b,{actors:b.actors.filter(function(a){return !T[a.unitKey]||T[a.unitKey].zusatz})}),E.winner).units.forEach(function(u){O[u.key]=u});
 var ersetze=function(x){var g=JSON.parse(JSON.stringify(x).split(JSON.stringify(b.id)).join(JSON.stringify('at3:'+id)));delete g.faceFlayed;return g};      // abgezogenes Gesicht nicht in den Spielstand (Narbengesicht: SK3), Kampfkennung ohne Uhrzeit
 return{auftrag:id,sieger:E.winner,zeit:Math.round((b.time-b.startTime)*10)/10,zeitAus:!!E.timeout,haengt:!b.ende,wild:b.wild,einheiten:b.actors.map(function(a){var t=T[a.unitKey],u=O[a.unitKey],e;
  if(!u)e=t;else{e={key:u.key,art:u.kind,name:u.name,team:u.team,tot:!!u.dead,unten:!!u.down,leben:u.health,verletzt:!!u.injured,schwer:!!u.severe,verletzungen:u.injuries||[],kills:u.kills||0,ursache:u.cause||'',toeter:u.killer||'',verlust:u.loss,g:a.unit.g||a.unit.D};
   if(t){e.aufgabe=t.aufgabe;e.weg=t.weg}}
  e.g=ersetze(e.g);if(t)e.fang=[A.fang.netz,A.fang.ohne];return e})}}
// Ganzer Kampf ohne Bild (Kampfkern)
function rechne(auftrag){var M=root.MG,S=M.s,b=bau(kopie(auftrag.spec),auftrag.seed>>>0),dt=1/60,n=0,max=300*60;S.battle=b;M.stains=[];M.limbs=[];M.swings=[];M.floaters=[];M.shake=0;
 try{while(!b.ende&&n++<max)M.fixedStep(dt);var e=ergebnis(b,auftrag.id);e.seed=auftrag.seed>>>0;return{erg:e,kampf:b}}finally{S.battle=null;S.records=[];S.inventory=[]}}

// ---------- Ausgang je Tier ----------
function ausgang(erg,o){var r=rng(hash(o.q)),T=erg.einheiten.filter(function(u){return u.team===1}),H=erg.einheiten.filter(function(u){return u.team===0}),alle=function(a){return{a:a,tiere:T.map(function(u){return{key:u.key,a:a,ko:0}})}};
 if(erg.sieger===1)return alle(H.every(function(h){return h.tot})?'totmann':'niederlage');
 if(erg.sieger!==0)return alle('zeit');
 var L=T.map(function(u){var F=u.fang||[FANG.netz,FANG.ohne];
  if(u.tot){var p=/Verblutet|verendet|bled/i.test(u.ursache||'')?KO.blut:o.stumpf?KO.stumpf:KO.sonst;return r()<p?{key:u.key,a:'fang',ko:1}:{key:u.key,a:'tot',ko:0}}
  if(u.weg)return{key:u.key,a:'flucht',ko:0};
  var c=F[o.net?0:1];return c<1&&r()<1-c?{key:u.key,a:'flucht',ko:0}:{key:u.key,a:'fang',ko:0}});
 var hat=function(a){return L.some(function(x){return x.a===a})};
 return{a:hat('fang')?'fang':hat('flucht')?'flucht':'tot',tiere:L}}

var FT={AUS:AUS,NAME:NAME,DATEI:DATEI,VONART:VONART,KO:KO,AUSGANG:AUSGANG,vonTier:vonTier,erzeuge:erzeuge,artVon:artVon,bau:bau,ergebnis:ergebnis,rechne:rechne,ausgang:ausgang,
 _wuerfle:wuerfle,_reife:reife,_tier:tier,_grenzen:grenzen};      // Bausteine für die Klassendateien
root.AT3FANGTIER=FT;if(typeof module!=='undefined'&&module.exports)module.exports=FT;
})(typeof self!=='undefined'?self:globalThis);
