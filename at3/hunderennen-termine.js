// WAS DIE DATEI TUT: Kalender der Hunderennen (Schritt HR2, HUNDERENNEN_FAHRPLAN.md; self.AT3RENNTERMINE): welches Rennen an welchem Tag, in welcher Stadt, in welcher Liga, mit welchem Preis.
// Nur Rechnung, keine Oberfläche, nichts wird gespeichert. Den Tag vergibt der Terminkalender aus MANAGER_FAHRPLAN.md fest: nur die Startplätze 3, 14 und 26 im 30-Tage-Kreis. Diese Datei wählt Ort, Liga und Ablauf, nie den Tag.
//
//  Tag  3: ein Rennen, acht Hunde                               · Kreis 1, 3, 5 …: The Alley Dash    · Kreis 2, 4, 6 …: The Dead Weight
//  Tag 14: 3 Vorläufe und Finale, 24 Hunde, ein Tag             · Kreis 1, 3, 5 …: The Market Mile   · Kreis 2, 4, 6 …: The Long Way Home
//  Tag 26: 4 Vorläufe, 2 Halbfinals, Finale, 32 Hunde, zwei Tage · Kreis 1, 3, 5 …: The Long Way Home · Kreis 2, 4, 6 …: The Market Mile
//  Kreis 1 = Spieltag 1 bis 29, Kreis 2 = 30 bis 59 (wie tierturnier-termine.js). Tag 26 belegt auch den Tag danach (Finale), ein eigener Termin ist das nicht.
//
// Schnittstelle:
//  platz(tag) → {tag, kreis, nr, form:'einzel'|'tag'|'gross', art:'dash'|'mile'|'long'|'weight', n Hunde, runden, tage, mal} oder null · naechster(tag) → nächster Renntag ab tag · vorher(tag) → der Renntag davor oder -1
//  rechne(w, heim, tag, liga, meide, fest) → Termin oder null. w = {seed, A} wie arenapark.js, heim = {k, m} wie turnierkalender.js, liga 1–5, meide = Ort k des Rennens davor (-1 = egal), fest = Ort k, der schon angesagt ist
//   Termin im Format von AT3TERMINE: {id:'HR:<tag>', ph:'HR', art:'race', name:'hr.<rennart>', tag, tage, k, ort:'', arena, stufe, weg, los, ansage, fest:0, min:1, max:2, preis, zug:0, einlass:null},
//   dazu rennart, titel (englischer Name), liga, form, runden, n, kreis, nr, strecke, arenaStufe. stufe = Liga des Rennens (so schwer ist es), arenaStufe = echte Stufe der Arena am Ort.
//   weg = Reise hin in Ticks · los = letzter Tag, an dem der Hund noch rechtzeitig losläuft · ansage = Tag, ab dem der Ort feststeht (drei Tage vorher, bei Tag 26 fünf, bei weitem Weg früher) · preis = Sieg im Finale
//  preise(liga, form) → [Gold für Platz 1, 2, 3] · darf(ligaHund, ligaRennen) → 1, wenn der Hund in seiner Liga, darüber oder höchstens eine darunter startet
//  Für AT3TERMINE.melde (MA2): id 'HR', termin, wesen, chance (tod immer 0), ueben, meldeAn, stand, tagesrat = null. Die Zeile {id:'HR', art:'race', datei:'hunderennen-termine.js', aus:'hr'} steht in termine-liste.js,
//   die Datei meldet sich beim Laden selbst an. Ohne MA ruft rennturnier.js sie direkt auf.
// Ort: alle Städte mit Arena in zwei Tagesreisen (turnierkalender.js umkreis), Stufe passend zur Liga, sonst die nächstniedrigere, sonst höher; reihum in fester Mischung je Heimatort, nie zweimal nacheinander dieselbe, wenn es zwei gibt.
//  Gibt es so nah keine, wird bis 4 und 8 Tagesreisen gesucht (Empfehlung ohne Rückfrage, sonst hätte mancher Ludus nie ein Rennen); gar keine = kein Termin.
// Kosten: eine Frage an umkreis (je Heimatort einmal gesucht, dann gemerkt) und eine Mischung, weit unter 1 ms; nichts wächst mit der Welt (Regel 14). Kein Math.random. Alle Zahlen sind Vorschläge (Regel 11).
// Notausschalter ?hr2=0 und ?hr=0: kein Termin.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';
var AUS=/[?&]hr2?=0(?![0-9])/.test(Q),TAG=12000,KREIS=30,PLAETZE=[3,14,26],WEIT=[2,4,8],VOR=3,VOR_GROSS=5,BEGINN=4000,WX=614400,SALZ=0x4d06e7,UEB_MIN=4,UEB_MAX=10;
var ARTEN=['dash','mile','long','weight'],STRECKE={dash:200,mile:400,long:800,weight:150},TITEL={dash:'The Alley Dash',mile:'The Market Mile',long:'The Long Way Home',weight:'The Dead Weight'};
var GRUND=[60,120,220,400,700],ANTEIL=[1,.4,.2];      // Grundpreis je Liga wie 1.0 (rennwerte.js PREIS), Zweiter 40 %, Dritter 20 %
// n = Hunde · runden · mal = Vielfaches des Grundpreises für den Sieg · art = [ungerader Kreis, gerader Kreis]
var FORMEN={einzel:{n:8,runden:1,tage:1,mal:1,art:['dash','weight']},tag:{n:24,runden:2,tage:1,mal:2,art:['mile','long']},gross:{n:32,runden:3,tage:2,mal:4,art:['long','mile']}};
var FORM=['einzel','tag','gross'],UEBUNG={dash:'sprint',mile:'both',long:'distance',weight:'weight'};
var GEH={},FEHLT={};
function mod(g,f){if(root[g])return root[g];if(NODE){if(FEHLT[g])return null;try{var m=require('./'+f);return root[g]||m}catch(e){FEHLT[g]=1;return null}}if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function KAL(){return mod('AT3TURNIERKAL','turnierkalender.js')}
function FA(){return mod('AT3FREMDARENA','fremdarena.js')}
function GLA(){return mod('AT3GLAD','gladiatoren.js')}
function TU(){return mod('AT3RENNTURNIER','rennturnier.js')}
function RS(){return mod('AT3RENNSTALL','rennstall.js')}      // HR3, fehlt er, gibt es keine eigenen Hunde
function RW(){return mod('AT3RENNWERTE','rennwerte.js')}
function mix(a){a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return(a^a>>>16)>>>0}
function zz(seed,a,b){return mix(mix((seed>>>0)^SALZ^Math.imul(a+1,0x9e3779b1))^Math.imul(b+1,0x85ebca77))}

// ── Tag ──
function platz(tag){tag=Math.floor(tag);if(!(tag>0))return null;var i=PLAETZE.indexOf(tag%KREIS);if(i<0)return null;
 var kreis=Math.floor(tag/KREIS)+1,form=FORM[i],F=FORMEN[form];return{tag:tag,kreis:kreis,nr:3*(kreis-1)+i,form:form,art:F.art[kreis%2?0:1],n:F.n,runden:F.runden,tage:F.tage,mal:F.mal}}
function naechster(tag){tag=Math.max(1,Math.floor(tag)||0);for(var i=0;i<KREIS;i++)if(platz(tag+i))return tag+i;return -1}
function vorher(tag){tag=Math.floor(tag)||0;for(var i=1;i<KREIS&&tag-i>0;i++)if(platz(tag-i))return tag-i;return -1}

// ── Welt und Heimat wie tierturnier-termine.js (parknächster Ort, erste Meile vom Tor des Ludus) ──
function welt(z){return z&&z.wg&&z.wg.ans&&z.wg.ans.kopf&&z.wg.ans.orte?{seed:z.wg.seed>>>0,A:z.wg.ans}:null}
function heimat(z){var a=z&&z.gla,F=a&&FA(),p=F&&F._parkKn(z,a);if(!p)return null;var G=GLA(),h=G&&G.ludTor&&G.ludTor(z)||[a.sx,a.sy],d=Math.abs(h[0]-p.x);if(d>WX/2)d=WX-d;return{k:p.k,m:F.meile(Math.max(d,Math.abs(h[1]-p.y)))}}

// ── Ort ──
function arenen(w,h){var L=[];for(var i=0;i<WEIT.length&&!L.length;i++)L=KAL().umkreis(w,h,WEIT[i]);return L}
function ort(w,h,nr,liga,meide,fest){var L=arenen(w,h),P=[],s,o,pass=function(x){return L.filter(function(a){return a.stufe===x})};if(!L.length)return null;
 if(fest!=null&&fest>=0){o=L.filter(function(a){return a.k===fest})[0];if(o)return o}
 for(s=liga;s>=1&&!P.length;s--)P=pass(s);for(s=liga+1;s<=5&&!P.length;s++)P=pass(s);if(!P.length)return null;
 P=P.map(function(a){return[zz(w.seed,h.k,a.k),a]}).sort(function(a,b){return a[0]-b[0]||a[1].k-b[1].k}).map(function(x){return x[1]});
 o=P[nr%P.length];if(o.k===meide){if(P.length>1)o=P[(nr+1)%P.length];else{      // nur eine Arena dieser Stufe: lieber eine andere Stufe als zweimal dieselbe Stadt
   var A=L.filter(function(a){return a.k!==meide}).map(function(a){return[Math.abs(a.stufe-liga),zz(w.seed,h.k,a.k),a]}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1]||a[2].k-b[2].k});if(A.length)o=A[0][2]}}
 return o}

// ── Preis und Liga ──
function preise(liga,form){var g=GRUND[Math.max(1,Math.min(5,liga|0||1))-1]*(FORMEN[form]?FORMEN[form].mal:1);return ANTEIL.map(function(a){return Math.round(g*a)})}
function darf(ligaHund,ligaRennen){return ligaRennen>=ligaHund-1?1:0}

function rechne(w,h,tag,liga,meide,fest){var p=platz(tag);if(AUS||!p||!w||!h||!KAL())return null;liga=Math.max(1,Math.min(5,liga|0||1));
 var o=ort(w,h,p.nr,liga,meide==null?-1:meide,fest);if(!o)return null;var AP=mod('AT3ARENAPARK','arenapark.js'),ar=AP&&AP.von(w,o.k),vor=Math.max(p.form==='gross'?VOR_GROSS:VOR,Math.ceil(o.t/TAG)+1);
 return{id:'HR:'+tag,ph:'HR',art:'race',name:'hr.'+p.art,tag:tag,tage:p.tage,k:o.k,ort:'',arena:ar&&ar.name||'',stufe:liga,weg:o.t,los:Math.max(0,Math.floor((tag*TAG+BEGINN-o.t)/TAG)),ansage:Math.max(0,tag-vor),fest:0,min:1,max:2,
  preis:preise(liga,p.form)[0],zug:0,einlass:null,rennart:p.art,titel:TITEL[p.art],liga:liga,form:p.form,runden:p.runden,n:p.n,kreis:p.kreis,nr:p.nr,strecke:STRECKE[p.art],arenaStufe:o.stufe}}

// ── Für den gemeinsamen Terminkalender (MA2). Der Kalender gibt nur die festen Felder weiter, darum wird der volle Termin hier neu geholt ──
function termin(z,tag){var T=TU();return T?T.termin(z,tag):null}
function voll(z,t){return t&&t.rennart?t:t&&t.tag?termin(z,t.tag):null}
function hundWerte(x){var W=RW();return W?W.werte(x):null}
// Wer könnte? unfit = Liga nicht erlaubt (mehr als eine unter der eigenen); sonst wie der Rennstall
function wesen(z,t){var S=RS(),W=RW();t=voll(z,t);if(AUS||!S||!W||!t)return[];return S.hunde(z).map(function(x){if(!darf(W.liga(W.werte(x),t.rennart),t.liga))return{id:x.id,ok:0,grund:'unfit',bis:t.tag+1};var f=S.frei(z,x.id);
  return f&&f.ok?{id:x.id,ok:1}:{id:x.id,ok:0,grund:f&&f.grund||'busy',bis:f&&f.bis!=null?f.bis:null}})}
// sieg = ganzes Turnier, tod immer 0 (niemand stirbt beim Rennen). Zwei Hunde: die bessere Aussicht. plus = Übungstage bis dahin: dann die Prognose des Rennstalls
function chance(z,t,ids,plus){var S=RS(),W=RW(),r=null;t=voll(z,t);if(AUS||!S||!W||!t||!ids||!ids.length)return{unbekannt:1};var L=S.hunde(z);
 ids.forEach(function(id){var x=L.filter(function(a){return a.id===id})[0],w,hp,p,c;if(!x)return;w=W.werte(x);hp=Math.min(x.hp==null?100:x.hp,x.frische==null?100:x.frische);
  if(plus>0&&S.prognose){p=S.prognose(z,id,t.tag,plus);if(p&&p.werte){w=p.werte;hp=p.hp}}
  c=W.chance(w,t.rennart,t.liga,{hp:hp,runden:t.runden});if(!c)return;if(!r||c.sieg>r.sieg)r={sieg:c.sieg,tod:0,wort:c.wort,skulls:c.skulls,finale:c.finale}});
 return r||{unbekannt:1}}
// Die Übung zur Strecke, vier bis zehn Tage, der Tag vor der Abreise ist Ruhe. Bleiben weniger als vier Tage, bringt Ruhen mehr
function ueben(z,t,id){t=voll(z,t);if(AUS||!t||!z)return null;var tage=Math.min(UEB_MAX,t.los-1-Math.floor(z.tick/TAG));if(tage<UEB_MIN)return null;return{bereiche:[UEBUNG[t.rennart]],tage:tage,satz:'hr.ueben.'+UEBUNG[t.rennart]}}
function meldeAn(z,o){var T=TU();return T?T.meldeAn(z,o):{ok:0,grund:'off'}}
function stand(z,q){var T=TU();return T?T.standFuer(z,q):null}

var P={id:'HR',AUS:AUS,TAG:TAG,KREIS:KREIS,PLAETZE:PLAETZE,BEGINN:BEGINN,ARTEN:ARTEN,STRECKE:STRECKE,TITEL:TITEL,FORMEN:FORMEN,GRUND:GRUND,ANTEIL:ANTEIL,UEBUNG:UEBUNG,platz:platz,naechster:naechster,vorher:vorher,welt:welt,heimat:heimat,
 rechne:rechne,preise:preise,darf:darf,termin:termin,wesen:wesen,chance:chance,ueben:ueben,meldeAn:meldeAn,stand:stand,tagesrat:function(){return null}};
if(NODE)module.exports=P;else root.AT3RENNTERMINE=P;
// Anmelden beim gemeinsamen Kalender, wenn er da ist (im Weltkern lädt er diese Datei selbst; in Node nur, wenn termine.js schon geladen ist). Geladen wird er von hier aus nie
var KA=root.AT3TERMINE||null;if(!KA&&NODE)try{var kf=require.resolve('./termine.js');if(require.cache[kf])KA=require.cache[kf].exports}catch(e){}
if(KA&&typeof KA.melde==='function')try{P.gemeldet=KA.melde(P)}catch(e){}
})(typeof self!=='undefined'?self:this);
