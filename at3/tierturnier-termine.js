// WAS DIE DATEI TUT: Kalender der Tierturniere (Schritt TK10, TIERTURNIER_FAHRPLAN.md; self.AT3TIERTERMINE): welches Tierturnier an welchem Tag, in welcher Arena, auf welcher Stufe, mit welchen Ringen und Preisen.
// Nur Rechnung, keine Oberfläche, nichts wird gespeichert. Den Tag vergibt der Terminkalender aus MANAGER_FAHRPLAN.md fest: nur die Startplätze 16 und 28 im 30-Tage-Kreis. Diese Datei wählt Ort, Stufe und Ablauf, nie den Tag.
//
//  Tag 16 jedes Kreises: Last Beast Standing (K.-o. mit acht) · Tag 28 in Kreis 1, 3, 5 …: Dinner Theatre (drei Gänge gegen Gladiatoren) · Tag 28 in Kreis 2, 4, 6 …: The Ark (16, zwei Tage, nur mit Einladung)
//  Immer daneben: One Bite (Einzelkampf). Jede Tierart hat an jedem Termin ihren Ring; im Dinner Theatre steht für Hähne nur One Bite offen.
//  Kreis 1 = Spieltag 1 bis 30. The Ark belegt auch den Tag danach (zweiter Tag), ein eigener Termin ist das nicht.
//
// Schnittstelle:
//  platz(tag) → {tag, kreis, nr, form, tage} oder null · naechster(tag) → nächster Turniertag ab tag
//  rechne(w, heim, tag, stufe, meide) → Termin oder null. w = {seed, A} wie arenapark.js, heim = {k, m} wie turnierkalender.js, stufe = gewünschte Stufe 1–5, meide = Ort k des Termins davor (-1 = egal)
//   Termin im Format von AT3TERMINE (MANAGER_FAHRPLAN.md): {id:'TK:<tag>', ph:'TK', art:'beast', name, tag, tage, k, ort, arena, stufe, weg, los, ansage, fest, min:1, max:2, preis, zug:0, einlass},
//   dazu form, kreis, nr, liebling (Lieblingsart der Arena) und ringe:[{sorte, formen:[{form, preis:[Gold je Sieg in Runde r]}]}]. arena = Name der Arena (arenapark.js), ort bleibt leer: den Ortsnamen liefert die Oberfläche (wie bei trMeld).
//   stufe = echte Stufe der Arena · weg = Reise hin in Ticks · los = letzter Tag, an dem der Karren noch rechtzeitig losfährt · ansage = Tag, ab dem das Schild hängt (drei Tage vorher, bei The Ark fünf, bei weitem Weg früher)
//   preis = voller Sieg im Hauptring ohne Zuschlag · Rinder bekommen 60 %, der Ring der Lieblingsart ein Drittel mehr (steht schon in ringe)
//  Für AT3TERMINE.melde (MA2): id 'TK', termin(z, tag), wesen(z, termin), chance(z, termin, ids, plus), ueben(z, termin, id), meldeAn(z, {q, termin, ids}), stand(z, q), tagesrat(z) = null.
//   Steht MA2 auf main, genügt die Zeile {id:'TK', art:'beast', datei:'tierturnier-termine.js', aus:'tk'} in termine-liste.js: die Datei meldet sich beim Laden selbst an. Ohne MA2 ruft tierturnier.js sie direkt auf.
//  gaengeVon(f): schaltet den Ring des Dinner Theatre ein. f = AT3TIERMANN.gaenge aus tierring/mann.js (TK7): f(sorte, kg, stufe) → drei Gänge [{maenner:[Stufe je Mann], ab: kleinstes erlaubtes Handtuch, …}] oder null.
//   Ohne f gibt es keinen Dinner-Ring: an diesem Termin steht für jede Art nur One Bite offen. Seit TK10b schaltet tierturnier.js den Ring beim ersten Blick in den Kalender selbst ein (Notausschalter ?tk10b=0).
//   gaenge(sorte, kg, stufe) fragt f; kg 0 = irgendeine Gewichtsklasse der Art.
// Ort: alle Arenen in WEIT Tagesreisen (turnierkalender.js umkreis), passend zur Stufe, sonst die nächstniedrigere, sonst höher; reihum in fester Mischung je Heimatort, nie zweimal nacheinander dieselbe, wenn es zwei gibt.
//  Gibt es so nah keine Arena, wird bis 4 und 8 Tagesreisen gesucht; gar keine = kein Termin.
// Kosten: eine Frage an umkreis (je Heimatort einmal gesucht, dann gemerkt) und eine Mischung, weit unter 1 ms; nichts wächst mit der Welt (Regel 14). Kein Math.random. Alle Zahlen sind Vorschläge (Regel 11).
// Notausschalter ?tk10=0 und ?tk=0: kein Termin.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';
var AUS=/[?&]tk(10)?=0(?![0-9])/.test(Q),TAG=12000,KREIS=30,PLAETZE=[16,28],WEIT=[2,4,8],VOR=3,VOR_GROSS=5,BEGINN=4000,WX=614400,SALZ=0x7b10a5,RIND=.6,LIEB=4/3,RUHE=3;
var ARTEN=['hund','katze','baer','rind','hahn'];
// form = Ablauf in arenaturnier.js ablauf(H) · preis = Vielfache des Preises der Arenastufe je gewonnener Runde · n = Plätze · nacht = Runde, vor der die Nacht liegt
var FORMEN={bite:{form:'baum',preis:[1],n:2,name:'One Bite'},last:{form:'baum',preis:[1,1,4],n:8,name:'Last Beast Standing'},dinner:{form:'leiter',preis:[1,2,3],n:4,name:'Dinner Theatre'},
 ark:{form:'baum',preis:[1,2,4,8],n:16,nacht:2,tage:2,name:'The Ark'}};
var GEH={},GAENGE=null;
function mod(g,f){if(root[g])return root[g];if(NODE){try{var m=require('./'+f);return root[g]||m}catch(e){return null}}if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function KAL(){return mod('AT3TURNIERKAL','turnierkalender.js')}
function AS(){return mod('AT3ARENASTUFE','arenastufe.js')}
function FA(){return mod('AT3FREMDARENA','fremdarena.js')}
function GLA(){return mod('AT3GLAD','gladiatoren.js')}
function TF(){return mod('AT3TIERFELD','tierfeld.js')}
function TS(){return mod('AT3TIERSTALL','tierstall.js')}
function TU(){return mod('AT3TIERTURNIER','tierturnier.js')}
function WG(){return root.AT3TIERWAAGE||null}      // TK9, fehlt es, gibt es keine Zahl
function mix(a){a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return(a^a>>>16)>>>0}
function zz(seed,a,b){return mix(mix((seed>>>0)^SALZ^Math.imul(a+1,0x9e3779b1))^Math.imul(b+1,0x85ebca77))}
function summe(L){return L.reduce(function(a,b){return a+b},0)}

// ── Tag ──
function platz(tag){tag=Math.floor(tag);if(!(tag>0))return null;var c=tag%KREIS;if(PLAETZE.indexOf(c)<0)return null;
 var kreis=Math.floor(tag/KREIS)+1,form=c===PLAETZE[0]?'last':kreis%2?'dinner':'ark';return{tag:tag,kreis:kreis,nr:2*(kreis-1)+(c===PLAETZE[0]?0:1),form:form,tage:FORMEN[form].tage||1}}
function naechster(tag){tag=Math.max(1,Math.floor(tag)||0);for(var i=0;i<KREIS;i++)if(platz(tag+i))return tag+i;return -1}

// ── Welt und Heimat wie arenaturnier.js (parknächster Ort, erste Meile vom Tor des Ludus) ──
function welt(z){return z&&z.wg&&z.wg.ans&&z.wg.ans.kopf&&z.wg.ans.orte?{seed:z.wg.seed>>>0,A:z.wg.ans}:null}
function heimat(z){var a=z&&z.gla,F=a&&FA(),p=F&&F._parkKn(z,a);if(!p)return null;var G=GLA(),h=G&&G.ludTor&&G.ludTor(z)||[a.sx,a.sy],d=Math.abs(h[0]-p.x);if(d>WX/2)d=WX-d;return{k:p.k,m:F.meile(Math.max(d,Math.abs(h[1]-p.y)))}}

// ── Ort ──
function arenen(w,h){var L=[];for(var i=0;i<WEIT.length&&!L.length;i++)L=KAL().umkreis(w,h,WEIT[i]);return L}
function ort(w,h,nr,stufe,meide){var L=arenen(w,h),P=[],s,pass=function(x){return L.filter(function(a){return a.stufe===x})};if(!L.length)return null;
 for(s=stufe;s>=1&&!P.length;s--)P=pass(s);for(s=stufe+1;s<=5&&!P.length;s++)P=pass(s);if(!P.length)return null;
 P=P.map(function(a){return[zz(w.seed,h.k,a.k),a]}).sort(function(a,b){return a[0]-b[0]||a[1].k-b[1].k}).map(function(x){return x[1]});
 var o=P[nr%P.length];if(o.k===meide&&P.length>1)o=P[(nr+1)%P.length];return o}

// ── Ringe und Preise ──
var PROBE={hund:[10,25,40,60],katze:[20,60,120,200],baer:[90,150,300,400],rind:[400,700,1000,1200]};      // je Gewichtsklasse ein Gewicht, für die Frage „gibt es an diesem Termin überhaupt einen Dinner-Ring für die Art?“
function gaenge(sorte,kg,stufe){var f=GAENGE,r=null,i;if(!f||!PROBE[sorte])return null;try{if(kg>0)r=f(sorte,kg,stufe);else for(i=0;i<4&&!r;i++)r=f(sorte,PROBE[sorte][i],stufe)}catch(e){}return Array.isArray(r)&&r.length?r:null}
function grund(stufe,sorte,lieb){var S=AS().STUFEN[stufe];return(S?S.preis:0)*(sorte==='rind'?RIND:1)*(sorte===lieb?LIEB:1)}
function ringOffen(form,sorte,stufe){return form!=='dinner'||!!gaenge(sorte,0,stufe)}
function ringe(form,stufe,lieb){return ARTEN.map(function(s){var g=grund(stufe,s,lieb),F=(ringOffen(form,s,stufe)?[form]:[]).concat('bite');
  return{sorte:s,formen:F.map(function(f){return{form:f,preis:FORMEN[f].preis.map(function(m){return Math.round(g*m)})}})}})}

function rechne(w,h,tag,stufe,meide){var p=platz(tag);if(AUS||!p||!w||!h||!KAL()||!AS())return null;stufe=Math.max(1,Math.min(5,stufe|0||1));
 var o=ort(w,h,p.nr,stufe,meide==null?-1:meide);if(!o)return null;var F=FORMEN[p.form],S=AS().STUFEN[o.stufe],lieb=TF()?TF().liebling(w,o.k):'',AP=mod('AT3ARENAPARK','arenapark.js'),ar=AP&&AP.von(w,o.k),vor=Math.max(p.form==='ark'?VOR_GROSS:VOR,Math.ceil(o.t/TAG)+1);
 return{id:'TK:'+tag,ph:'TK',art:'beast',name:'tk.'+p.form,tag:tag,tage:p.tage,k:o.k,ort:'',arena:ar&&ar.name||'',stufe:o.stufe,weg:o.t,los:Math.floor((tag*TAG+BEGINN-o.t)/TAG),ansage:Math.max(0,tag-vor),fest:0,min:1,max:2,
  preis:Math.round((S?S.preis:0)*summe(F.preis)),zug:0,einlass:null,form:p.form,kreis:p.kreis,nr:p.nr,liebling:lieb,ringe:ringe(p.form,o.stufe,lieb)}}

// ── Für den gemeinsamen Terminkalender (MA2). Alles Weitere fragt tierturnier.js ──
function termin(z,tag){var T=TU();return T?T.termin(z,tag):null}
// Wer könnte? unfit = keine Einladung, kein Ring für diese Art oder passt nicht in den Karren-Rest; sonst wie der Tierstall
function wesen(z,t){var S=TS(),T=TU();if(AUS||!S||!T||!t)return[];return S.tiere(z).map(function(x){var g=T.kann(z,t,x),f;if(g)return{id:x.id,ok:0,grund:'unfit',bis:t.tag+1,warum:g};f=S.frei(z,x.id);return f.ok?{id:x.id,ok:1}:{id:x.id,ok:0,grund:f.grund,bis:f.bis}})}
// sieg = ganzes Turnier, tod mit Handtuch Fair. Zwei Tiere: die bessere Aussicht, die größere Gefahr. Ohne Waage (TK9) keine Zahl
function chance(z,t,ids,plus){var W=WG(),S=TS(),r=null;if(AUS||!W||!W.chance||!S||!t||!ids||!ids.length)return{unbekannt:1};var L=S.tiere(z),d=Math.floor(z.tick/TAG);
 ids.forEach(function(id){var x=L.filter(function(a){return a.id===id})[0],p,c;if(!x)return;
  if(plus>0){p=S.prognose(z,id,t.tag,Array.apply(null,{length:Math.min(plus,Math.max(0,t.tag-d))}).map(function(_,i){return{tag:d+i,was:'spar'}}));if(p)x=Object.assign({},x,{hp:p.hp,stufe:p.stufe})}
  c=W.chance(x,{form:t.form,stufe:t.stufe,tuch:35,hp:x.hp});if(!c||c.unbekannt)return;if(!r)r={sieg:c.sieg,tod:c.tod,wort:c.wort,skulls:c.skulls};else{if(c.sieg>r.sieg){r.sieg=c.sieg;r.wort=c.wort;r.skulls=c.skulls}r.tod=Math.max(r.tod,c.tod)}});
 return r||{unbekannt:1}}
// Üben bis RUHE Tage vor der Abfahrt, danach ruhen. null, wenn Ruhen mehr bringt: keine Zeit mehr, oder die Waage sagt, dass Üben die Aussicht nicht hebt (Katzen und Bären lernen im Ring kaum dazu)
function ueben(z,t,id){var d=Math.floor(z.tick/TAG),tage=t.los-RUHE-d,W=WG(),a,b;if(AUS||!t||tage<=0)return null;
 if(W&&W.chance){a=chance(z,t,[id],0);b=chance(z,t,[id],tage);if(!a.unbekannt&&!b.unbekannt&&b.sieg<=a.sieg)return null}
 return{bereiche:['spar'],tage:tage,satz:'tk.spar'}}
function meldeAn(z,o){var T=TU();return T?T.meldeAn(z,o):{ok:0,grund:'off'}}
function stand(z,q){var T=TU();return T?T.standFuer(z,q):null}

var P={id:'TK',AUS:AUS,TAG:TAG,KREIS:KREIS,PLAETZE:PLAETZE,BEGINN:BEGINN,ARTEN:ARTEN,FORMEN:FORMEN,platz:platz,naechster:naechster,welt:welt,heimat:heimat,rechne:rechne,gaenge:gaenge,gaengeVon:function(f){GAENGE=f||null},grund:grund,
 termin:termin,wesen:wesen,chance:chance,ueben:ueben,meldeAn:meldeAn,stand:stand,tagesrat:function(){return null}};
if(NODE)module.exports=P;else root.AT3TIERTERMINE=P;
// Anmelden beim gemeinsamen Kalender, wenn er da ist (im Weltkern lädt er diese Datei selbst; in Node nur, wenn termine.js schon geladen ist). Geladen wird er von hier aus nie
var KA=root.AT3TERMINE||null;if(!KA&&NODE)try{var kf=require.resolve('./termine.js');if(require.cache[kf])KA=require.cache[kf].exports}catch(e){}
if(KA&&typeof KA.melde==='function')try{P.gemeldet=KA.melde(P)}catch(e){}
})(typeof self!=='undefined'?self:this);
