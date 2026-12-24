// WAS DIE DATEI TUT: Betriebe außerhalb der Städte als Ziel eines Raubzugs (AT3 Schritt RZ0, RAUBZUG_FAHRPLAN.md): self.AT3BETRIEBE. Welche der 28 Arten bewacht ist, was dort liegt, wer dort kämpft.
//  wachen(seed, p, {tag, raub, nacht, auffall}) → {stufe 0–3, n} · ziel(seed, p, k, ort, o) → das ganze Ziel (die Wahrheit) · sicht(ziel, bericht, tag) → was der Spieler weiß, Unbekanntes null
//  bericht(ziel, tag) → kleiner Datensatz fürs Speichern · gegner(ziel, seed, o) → Seite rot für KA.auftrag, leer bei Stufe 0 · letzterRaub(bz, log, schl, raub) → Tag des letzten Raubs oder null
// p = Posten aus aussenposten.js, ort = {id, name} oder Name. schl wie beutezug.js ('k/aussenposten/a<Zelle>.<Art>'), damit beide denselben Vorrat sehen.
// Fest aus dem Seed: derselbe Betrieb ist immer gleich bewacht, von außen sieht man es ihm nicht an (kein Zusammenhang mit Größe, Leuten oder Lage, nur mit der Klasse arm, mittel, reich).
// Nach einem Raub sieben Tage eine Stufe mehr. Nachts sind die Arbeiter fort und eine Wache schläft, eine bleibt immer wach. Aufgefallen: eine Wache mehr; wo keine Wache ist, ruft auch keiner eine.
// Berüchtigte (beruechtigte.js) führen weiter jeden 8. Posten, aber nie einen unbewachten: Ihre Posten werden nur auf die Stufen 1 bis 3 verteilt, die übrigen entsprechend öfter auf 0. Die Anteile
// aus daten/betriebe.json stimmen darum genau. Ob ein Posten einen hat, rechnet diese Datei selbst nach, damit Weltkern und Hauptkern auch ohne beruechtigte.js dieselben Wachen sehen.
// Drei Zustände in boss: Datensatz = er ist da · false = sicher keiner · null = unbekannt (nicht ausgespäht, oder beruechtigte.js fehlt in diesem Kern). Die Anzeige macht aus null ein „?“.
// Der volle Vorrat ist der aus sabotagefolgen.js/MV9. Der Steinbruch hat alle Gesteinsarten: Marktkern und MV9 unterscheiden den Fels nicht, hier darf nichts anderes liegen als dort.
// gegner braucht angriff.js, stadtfigur.js, angriffziel.js, bei Anführern beruechtigte.js, dazu handlungen.json (o.H, sonst Deal with it) und angriffziel.json (o.C). Fehlt etwas, kommt ein Fehler, nie ein falscher Kampf.
// Kerne: reine Rechnung ohne Zufall in Weltkern, Hauptkern und Node, nichts je Tick, nichts je Weltgröße. Daten: Hauptkern lädt sie beim Laden der Datei (bereit), Weltkern bei der ersten Frage.
// Bessere Wachen (Rückmeldung zu NG9, ARSENAL_FAHRPLAN.md): wachenGuete = Güten je Stufe (Watched 1, Guarded 2, Locked down 3). Führt ein Berüchtigter mit Truhe (vier oder fünf Totenköpfe), stehen dort nie weniger als vier oder
//  sieben Wachen (boss.T.wachen), auch nachts, und die Stufe steigt mit; ist er besiegt, gilt wieder die gewöhnliche Bewachung. Felder mind (diese Mindestzahl, sonst 0) und schlaf (1 = nachts schläft wirklich eine). Notausschalter ?wachen=0.
// Notausschalter ?rz0=0, ?rz=0: wachen gibt null, angriffziel.js rechnet die Wachen wie vorher.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]rz0?=0\b/.test(root.location.search||'')),NODE=typeof module!=='undefined'&&!!module.exports;
var AUSW=!!(root.location&&/[?&]wachen=0(?![0-9])/.test(root.location.search||''));
var DA=null,ART=null;
function hash(s){s=String(s);for(var h=0x811c9dc5,i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);return(h^h>>>16)>>>0}      // wie beruechtigte.js
function u01(s){return hash(s)/4294967296}
function setzeDaten(d){DA=d;ART={};d.betriebe.forEach(function(b){ART[b.id]=b});return d}
function daten(){if(DA||AUS)return DA;if(NODE)return setzeDaten(require('./daten/betriebe.json'));if(root.document||!root.XMLHttpRequest)return null;
 var x=new XMLHttpRequest();x.open('GET','daten/betriebe.json'+(root.location&&root.location.search||''),false);x.send();return setzeDaten(JSON.parse(x.responseText))}      // Weltkern: synchron wie tiere.js
function mod(name,datei){return root[name]||(NODE?require('./'+datei):null)}
function idVon(p){return 'a'+p.zelle+'.'+p.nr}
function schluessel(k,id){return (k|0)+'/aussenposten/'+id}
function kopie(x){return x==null?x:JSON.parse(JSON.stringify(x))}

// ── Wachen ──
function hatBoss(seed,id){return hash((seed>>>0)+':'+id+':an')%DA.bossJe===0}
function stufe0(seed,p,id){var A=DA.anteile[ART[p.id].klasse],b=1/DA.bossJe,boss=hatBoss(seed,id),x=u01((seed>>>0)+':'+id+':rz0'),s,w,rest=100-A[0];
 for(s=0;s<3;s++){w=boss?(s?A[s]/rest:0):s?(A[s]-b*100*A[s]/rest)/100/(1-b):A[0]/100/(1-b);if(x<w)return s;x-=w}
 return 3}
function zahl(seed,id,s){var g=DA.stufen[s];return g[0]+hash((seed>>>0)+':'+id+':rz0:'+s)%(g[1]-g[0]+1)}
function aufDerHut(raub,tag){return raub===true||typeof raub==='number'&&(tag|0)>=raub&&(tag|0)-raub<DA.hutTage}
function wachen(seed,p,o){if(AUS||!daten()||!p||!ART[p.id])return null;o=o||{};var id=idVon(p),s=stufe0(seed,p,id),m=o.mind|0,n,r={};
 while(s<3&&DA.stufen[s][1]<m)s++;n=Math.max(m,zahl(seed,id,s));
 if(aufDerHut(o.raub,o.tag)){if(s<3)n=Math.max(m,zahl(seed,id,++s));else n++}
 if(n&&o.auffall)n++;n=Math.min(n,DA.wachenMax);if(n>Math.max(1,m)&&o.nacht){n--;r.schlaf=1}
 r.stufe=s;r.n=n;return r}
// Mindestzahl der Wachen: nur, wo ein Berüchtigter mit Truhe das Kommando hat
function mindest(boss){return boss&&boss.T&&boss.T.wachen|0||0}
function chef(seed,id,gefallen){var BR=mod('AT3BERUECHTIGT','beruechtigte.js');return !BR?null:BR.aus&&BR.aus()?false:BR.an&&!BR.an()?null:BR.fuer(seed>>>0,'aussenposten',id,gefallen||BR.gefallene())||false}
// Letzter Raub: eigene Raubzüge (raub = {schl: Tag} aus raubzug.js), eigene Karren (Stand oder Meldung bz aus beutezug.js) und bezahlte Räuber (Protokoll von Deal with it). schl → Tag oder null
function letzterRaub(bz,log,schl,raub){var t=null,id=String(schl).split('/')[2];function nimm(x){x=x|0;if(t==null||x>t)t=x}
 if(raub&&raub[schl]!=null)nimm(raub[schl]);(bz&&bz.log||[]).forEach(function(e){if(e.k+'/'+e.art+'/'+e.id===schl)nimm(e.tag)});(bz&&bz.t||[]).forEach(function(e){if(e.z===schl)nimm(e.tag)});
 (log||[]).forEach(function(e){if(e.h==='ueberfall'&&e.ok&&e.ziel==='aussenposten:'+id)nimm(e.tag)});return t}

// ── Vorrat: voll minus Geraubtes, das noch nicht nachgewachsen ist (Rechnung aus MV9; ist beutezug.js in diesem Kern nicht da, dieselbe Formel hier) ──
function fehlt(bz,schl,tag){if(!bz||!bz.t||!bz.t.length)return{};var B=mod('AT3BEUTEZUG','beutezug.js'),t=DA.vorratTage;if(B)return B.fehlt(bz,schl,tag,t);
 var R={};bz.t.forEach(function(e){if(e.z!==schl)return;var f=1-(tag-e.tag)/t;if(f>0)e.w.forEach(function(x){R[x[0]]=(R[x[0]]||0)+Math.ceil(x[1]*f)})});return R}
function vorrat(L,F,platz){return(L||[]).map(function(e){var r={w:e[0],name:e[1],voll:e[2],jetzt:Math.max(0,e[2]-(F[e[0]]|0)),preis:e[3]};if(platz)r.platz=platz;return r})}

// ── Das Ziel. o: {name (Anzeigename), tag, bz, log, raub (Tag, true oder die Liste {schl: Tag} aus raubzug.js; Liste, bz und log zählen zusammen), nacht, auffall, gefallen (Berüchtigte)} ──
function ziel(seed,p,k,ort,o){o=o||{};if(AUS||!daten()||!p||!ART[p.id])return null;var id=idVon(p),schl=schluessel(k,id),tag=o.tag|0,B=ART[p.id],
  raub=o.raub===undefined||o.raub&&typeof o.raub==='object'?letzterRaub(o.bz,o.log,schl,o.raub):o.raub,boss=hatBoss(seed,id)&&chef(seed,id,o.gefallen),M=mindest(boss),W=wachen(seed,p,{tag:tag,raub:raub,nacht:o.nacht,auffall:o.auffall,mind:M}),F=fehlt(o.bz,schl,tag),
  O=ort&&typeof ort==='object'?ort:{name:ort};
 return{schl:schl,id:id,k:k|0,typ:p.id,klasse:B.klasse,hof:!!p.hof,name:String(o.name||p.name||p.id),ort:{id:O.id!=null?O.id:'o'+(k|0),name:String(O.name||'?')},x:p.x|0,y:p.y|0,tag:tag,
  posten:{id:p.id,nr:p.nr|0,zelle:p.zelle|0,arb:p.arb|0,hof:!!p.hof},bekannt:true,
  stufe:W.stufe,n:W.n,arbeiter:o.nacht?0:1+(p.arb|0),helfer:!!(W.stufe&&!o.nacht&&hash((seed>>>0)+':'+id+':rz0:vor')%100<DA.vorarbeiterHilft),nacht:!!o.nacht,hut:aufDerHut(raub,tag),
  boss:boss,mind:M,schlaf:W.schlaf|0,waren:vorrat(B.waren,F),tiere:vorrat(B.tiere,F,DA.tierPlatz)}}

// ── Was der Spieler weiß. Vorher: wo, was für ein Betrieb, was er herstellt und wie viel ein volles Lager fasst. Erst danach: Wachen, Leute, Anführer, echter Bestand ──
function menge(L){return L.map(function(e){return[e.w,e.jetzt]})}
function bericht(z,tag){return{schl:z.schl,tag:tag==null?z.tag:tag|0,stufe:z.stufe,n:z.n,arbeiter:z.arbeiter,helfer:z.helfer,nacht:z.nacht,hut:z.hut,boss:kopie(z.boss),mind:z.mind,schlaf:z.schlaf,waren:menge(z.waren),tiere:menge(z.tiere)}}
// bericht: einer, eine Liste oder null. Gültig berichtTage Tage. Er zeigt den Stand beim Ausspähen; fehlt ihm ein Wert (nur {schl, tag}), gilt der von heute.
function sicht(z,b,tag){tag=tag==null?z.tag:tag|0;var r=kopie(z),e=null;(Array.isArray(b)?b:b?[b]:[]).forEach(function(x){
  if(x&&(x.schl==null||x.schl===z.schl)&&tag>=x.tag&&tag-x.tag<daten().berichtTage&&(!e||x.tag>=e.tag))e=x});
 r.bekannt=!!e;r.berichtTag=r.tag=e?e.tag:null;      // tag: ausgespäht am (so liest es raubwahl.js)
 ['stufe','n','arbeiter','helfer','nacht','hut','boss','mind','schlaf'].forEach(function(f){r[f]=!e?null:e[f]!==undefined?kopie(e[f]):r[f]});
 if(e&&e.boss&&e.mind===undefined&&z.mind&&r.n<z.mind){r.stufe=z.stufe;r.n=z.n}      // Bericht von vor den besseren Wachen: Die Zahl von heute zählt
 ['waren','tiere'].forEach(function(f){var M=null;if(e&&e[f]){M={};e[f].forEach(function(x){if(Array.isArray(x))M[x[0]]=x[1];else if(x)M[x.w]=x.jetzt})}
  r[f].forEach(function(l){if(!e)l.jetzt=null;else if(M)l.jetzt=M[l.w]==null?0:M[l.w]})});
 return r}

// ── Wer kämpft: Anführer, Vorarbeiter mit Werkzeug (nur bei Tag, etwa jeder zweite), Wachen. o: {H, C, tot (Personen des Orts, die schon tot sind: Liste oder {Nr: Tag})} ──
function gegner(z,seed,o){o=o||{};if(z.stufe==null||z.boss===null)throw new Error('betriebe.js: gegner braucht das echte Ziel, nicht die Sicht des Spielers');if(!z.stufe)return[];
 var AG=mod('AT3ANGRIFF','angriff.js'),AZ=mod('AT3ANGRIFFZIEL','angriffziel.js'),D=root.AT3DWI,H=o.H||(D&&D._ui&&D._ui.H)||(NODE?require('./daten/handlungen.json'):null),C=o.C||(AZ&&AZ._ui.C)||(NODE?require('./daten/angriffziel.json'):null),P=[];
 if(!AG||!H||z.helfer&&(!AZ||!C))throw new Error('betriebe.js: angriff.js, angriffziel.js oder ihre Daten fehlen');
 if(z.helfer){var v=AZ.leutePosten(C,seed,z.posten)[0],T=o.tot||[];if(Array.isArray(T)?T.indexOf(v.nr)<0:T[v.nr]==null)P.push(Object.assign({},v,{id:'p'+v.nr}))}
 var ob={id:z.id,wachen:z.n,guete:AUSW?null:DA.wachenGuete[z.stufe],leute:P.map(function(q){return q.id})};if(z.boss)ob.boss=z.boss;
 var H2=Object.assign({},H,{angreifen:Object.assign({},H.angreifen,{gegnerMax:DA.wachenMax+2})}),W={seed:seed>>>0,tag:z.tag|0,personen:P};
 return AG.gegner(H2,W,{art:'aussenposten',id:z.id,obj:ob}).map(function(q){var f=AG.kaempfer(H2,W,q,z.ort);return{kaempfer:f,reihe:f.reihe||'front'}})}

var bereit=null;
if(root.document&&root.fetch&&!AUS){var src=root.document.currentScript&&root.document.currentScript.src||'',ver=(/[?&]v=([^&#]+)/.exec(src)||[])[1];
 bereit=root.fetch(src.replace(/[^/?#]*([?#].*)?$/,'')+'daten/betriebe.json'+(ver?'?v='+ver:'')).then(function(r){if(!r.ok)throw new Error('betriebe.json '+r.status);return r.json()}).then(setzeDaten)}

var X={get AUS(){return AUS},aus:function(v){AUS=!!v},bereit:bereit||Promise.resolve(),daten:daten,setzeDaten:setzeDaten,idVon:idVon,schluessel:schluessel,ausW:function(v){if(v!=null)AUSW=!!v;return AUSW},mindest:function(seed,p,gefallen){var id=idVon(p);return daten()&&ART[p.id]&&hatBoss(seed,id)?mindest(chef(seed,id,gefallen)):0},hatBoss:function(seed,p){return !!daten()&&hatBoss(seed,idVon(p))},
 wachen:wachen,letzterRaub:letzterRaub,ziel:ziel,bericht:bericht,sicht:sicht,gegner:gegner};
if(NODE)module.exports=X;else root.AT3BETRIEBE=X;
})(typeof self!=='undefined'?self:this);
