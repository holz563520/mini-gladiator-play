// WAS DIE DATEI TUT: Gladiatorenschulen der Städte und ihre Kämpfer mit Herkunft (AT3 Schritt AP2, ARENAPARK_FAHRPLAN.md). Jede Stadt ab Ortsgröße G4 hat 1 bis 3 Schulen,
// jede Schule einen Besitzer (Herrscher, Vorsteher oder reicher Bürger) und 6 Gladiatoren; jeder Gladiator hat Heimatstadt, Schule, Besitzer und Geburtsort.
// Alles entsteht aus Welt-Seed, Ortsnummer k (Knotenindex, wie fremdarena.js), Schule s (0–2) und Kader-Nummer nr, ohne Math.random, nichts wird gespeichert.
// Wiederverwendet: der Kämpfer selbst kommt unverändert aus fremdarena-ui.js kaempfer (Schule 0 ab G5 ist darum derselbe Kämpfer wie seit N18c5, alte Rufe und Totenlisten gelten
// weiter), Kader und Nachrücken aus fremdarena.js kaderNr, Besitzer aus herrscher.js/herrschaften.js (k = −(Einheit+1), nr 0 wie reichsleute.js; Vorsteher = Person 0 der Stadt)
// und stadtleute.js (reicher Bürger = Person 1 der Stadt: Leiter des ersten Amts, dieselbe Person wie in der Rangordnung), Größe aus orte.js, Namen aus ortsnamen.js.
// Vorschläge (Regel 11): G4/G5 1 Schule, G6 2, G7 3; im Herrschersitz gehört Schule 0 dem Herrscher, sonst der Stadt, jede dritte einem reichen Bürger (PRIVAT); Schule 1 der Stadt
// (im G6 jede zweite privat), Schule 2 privat. G4: Grundwert 32 (wie G5 minus 8), Güte 0, Leder. Geburtsort: ein Ort der Kultur, aus der sein Name stammt, der nächste von
// WURF zufälligen. Schule s zählt ihre Figuren ab s × 4096, die Kennung „f:<nummer>“ trägt darum die Schule mit (schuleVon), für Schule 0 ist sie wie bisher.
// NG5: Ihre Kämpfer tragen Arsenal-Modelle (nur das Feld modell, also nur das Bild; Werte wie bisher), derselbe Wurf wie in angriff.js und beute.js. In der Arena baut arenastufe.js die Ausrüstung neu, dort
// fällt das Modell noch weg. Notausschalter ?ng5=0, ?ng=0.
// Kerne: reine Rechnung ohne Bildschirm, auf jedem Kern gleich, sobald die Texte geladen sind (laden: Beinamen stehen in der Sprachdatei). Kosten: ein Verzeichnis je Welt beim ersten
// Aufruf (Sitze und Orte je Kultur, ein Durchlauf), danach wenige Mikrosekunden je Schule und Kämpfer, nie eine Schleife über alle Orte (Regel 14).
// Braucht vorher geladen: orte, ortsnamen, herrschaften, herrscher, stadtleute, stadtfigur, fremdarena, fremdarena-ui. Notausschalter ?ap=0 oder ?ap2=0 (keine Schulen).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]ap2?=0/.test(root.location.search||''));
var AUS5=!!(root.location&&/[?&]ng5?=0(?![0-9])/.test(root.location.search||''));      // NG5: keine neuen Arsenal-Stücke
var MIN_G=4, ZAHL=[0,0,0,0,1,1,2,3], BLOCK=4096, PRIVAT=3, WURF=8, GW=600, KULTUREN=24, G4_AB=8, SALZ=0x5c4a7e;
var NAMEN={herrscher:6,stadt:10,privat:8}, WITZ=12;   // Zahl der Texte sch.name.<art>.<n> und sch.witz.<n> in sprache/schulen-en.json
function req(f){if(typeof module!=='undefined'&&module.exports&&typeof require==='function')return require(f);return null}
function OR(){return root.AT3ORTE||req('./orte.js')}
function ON(){return root.AT3ORTSNAMEN||req('./ortsnamen.js')}
function HR(){return root.AT3HERRSCHAFT||req('./herrschaften.js')}
function HE(){return root.AT3HERRSCHER||req('./herrscher.js')}
function SL(){return root.AT3LEUTE||req('./stadtleute.js')}
function FA(){return root.AT3FREMDARENA||req('./fremdarena.js')}
function FU(){return root.AT3FREMDARENAUI||req('./fremdarena-ui.js')}
function mix(a){a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return(a^a>>>16)>>>0}
function zz(seed,k,s,q){return mix(mix((seed>>>0)^SALZ^Math.imul((k|0)+1,0x9e3779b1))^mix(Math.imul(s+1,0x85ebca77)+Math.imul(q+1,0xc2b2ae3d)))}

// ── Texte: T = schulen-en.json, HT(schlüssel, werte) = Haupttexte (en.json: Titel und Reichsnamen) ──
var UI={T:null,HT:null,L:null};
function fuelle(s,w){if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function tx(k,w){var s=UI.T&&UI.T[k];return s==null?k:fuelle(s,w)}
function ht(k,w){return UI.HT?UI.HT(k,w):k}
// json(datei) → Promise; t = vorhandene Textfunktion der Haupttexte (spiel.js t), ohne t wird en.json geladen
function laden(json,t){if(UI.L)return UI.L;
 return UI.L=Promise.all([json('sprache/schulen-en.json'),FU().laden(json),t?null:json('sprache/en.json')]).then(function(r){setzeTexte(r[0].texte,t||function(k,w){var s=r[2].texte[k];return s==null?k:fuelle(s,w)});return true},
  function(x){UI.L=null;throw x})}
function setzeTexte(T,t){UI.T=T;UI.HT=t}

// ── Verzeichnis je Welt: ranghöchste Einheit je Sitz, Orte je Kultur ──
var VZ=new WeakMap();
function verzeichnis(w){var A=w.A,v=VZ.get(A.orte);if(v)return v;var n=A.kopf[0],sitz=new Map(),kind=new Uint8Array(A.hs?A.hs.zahl[0]:0),hs=A.hs,N=ON(),H=HR(),i,c;
 if(hs)for(var u=0;u<hs.zahl[0];u++){var e=H.einheit(hs,A.vk,u),a=sitz.get(e.sitz);if(e.ober>=0)kind[e.ober]=1;if(e.kultur&&(a==null||e.stufe<a[1]))sitz.set(e.sitz,[u,e.stufe])}   // gleiche Regel wie arenapark.js (AP0)
 var za=new Uint32Array(KULTUREN+2),ku=new Uint8Array(n);
 for(i=0;i<n;i++){c=N.kultur(A.vk,A.orte[i]&0xffffff)|0;if(c<1||c>KULTUREN)c=0;ku[i]=c;za[c+1]++}
 for(c=0;c<=KULTUREN;c++)za[c+1]+=za[c];var p=za.slice(),ol=new Uint32Array(n);for(i=0;i<n;i++)ol[p[ku[i]]++]=i;
 v={sitz:sitz,kind:kind,za:za,ol:ol};VZ.set(A.orte,v);return v}
function ok(w,k){return !AUS&&!!w&&!!w.A&&!!w.A.orte&&k===(k|0)&&k>=0&&k<w.A.kopf[0]}
function groesse(w,k){return OR().groesse(w.seed>>>0,w.A,k)}
function ortName(w,k){var c=w.A.orte[k];return ON().name(w.seed>>>0,c&0xffffff,c>>>24,w.A.vk)}
function zahl(w,k){return ok(w,k)?ZAHL[groesse(w,k)]:0}

// ── Besitzer: {art:'reich'|'fuerst'|'graf'|'vorsteher'|'privat', einheit (−1 = herrenlos), person (mit k, nr wie Rangordnung), name, titel, amt} ──
function besitzerHerr(w,u){var A=w.A,e=HR().einheit(A.hs,A.vk,u),p=HE().herrscher(w.seed>>>0,e);p.k=-(u+1);p.nr=0;
 return{art:e.stufe===0?'reich':verzeichnis(w).kind[u]?'fuerst':'graf',einheit:u,person:p,name:HE().name(p),titel:HE().titelName(p,ht),amt:HE().amt(p,ht)}}
function einheitVon(w,k){var hs=w.A.hs;return hs&&hs.ort?hs.ort[k]-1:-1}   // −1: herrenlose Stadt (kommt in manchen dünnen Welten vor)
// Person nr (0 oder 1) der Rangordnung ohne die Gebäudeliste: Person 1 leitet in jeder Stadt ab G4 ein Amt der Verwaltung (Test at3-ap2 vergleicht mit der echten Liste)
function ausOrt(w,k,nr){var A=w.A,S=SL(),O=S.aufbau({seed:w.seed>>>0,k:k,kultur:ON().kultur(A.vk,A.orte[k]&0xffffff),einw:10,chef:null},{g:groesse(w,k),gebaeude:[{id:'amt',haupt:'administration',zweig:'administration/rule',n:1}]},{}),p=S.person(O,nr);
 delete p.geb;delete p.t;return p}
function besitzerOrt(w,k){var A=w.A,u=einheitVon(w,k),p=u<0?null:HE().vorsteher(w.seed>>>0,k,A.orte[k]>>>24,HR().einheit(A.hs,A.vk,u));
 if(!p){p=ausOrt(w,k,0);var f=tx('sch.amt.frei');return{art:'vorsteher',einheit:-1,person:p,name:HE().name(p),titel:f+' '+HE().name(p),amt:f}}   // derselbe Chef wie in der Rangordnung
 p.k=k;p.nr=0;return{art:'vorsteher',einheit:u,person:p,name:HE().name(p),titel:HE().titelName(p,ht),amt:HE().amt(p,ht)}}
// Reicher Bürger = Person 1 der Stadt
function besitzerBuerger(w,k){var p=ausOrt(w,k,1),nm=HE().name(p);return{art:'privat',einheit:einheitVon(w,k),person:p,name:nm,titel:nm,amt:''}}

// ── Schulen eines Orts: [{k, s, ort, name, art:'herrscher'|'stadt'|'privat', besitzer}] ──
function artVon(w,k,s,g){if(s===0)return verzeichnis(w).sitz.has(k)?'herrscher':zz(w.seed,k,0,1)%PRIVAT===0?'privat':'stadt';
 if(s===1)return g===6&&zz(w.seed,k,1,1)%2===0?'privat':'stadt';return 'privat'}
function eine(w,k,s,g){var art=artVon(w,k,s,g),b=art==='herrscher'?besitzerHerr(w,verzeichnis(w).sitz.get(k)[0]):art==='stadt'?besitzerOrt(w,k):besitzerBuerger(w,k),nm=b.name.split(' ');
 return{k:k,s:s,ort:ortName(w,k),name:tx('sch.name.'+art+'.'+zz(w.seed,k,s,2)%NAMEN[art],{titel:b.amt.replace(/^the /,''),vor:nm[0],fam:nm[nm.length-1]}).replace(/s's(?= )/g,"s'"),art:art,besitzer:b}}
function liste(w,k){var L=[];if(!ok(w,k))return L;var g=groesse(w,k);for(var s=0;s<ZAHL[g];s++)L.push(eine(w,k,s,g));return L}
function schule(w,k,s){if(!ok(w,k)||s!==(s|0)||s<0)return null;var g=groesse(w,k);return s<ZAHL[g]?eine(w,k,s,g):null}
// Kader: 6 Nummern, Tote (tot = Nummern dieser Schule) sind durch die nächsten ersetzt
function kader(w,k,s,tot){return s===(s|0)&&s>=0&&s<zahl(w,k)?FA().kaderNr(k,tot):[]}

// ── Kämpfer ──
// Kultur des Namens: dieselbe Rechnung wie fremdarena-ui.js kenn und kaempfer (Test at3-ap2 prüft sie am Namen)
function kultur(seed,k,n){var h=mix(mix(((k|0)+1)*0x9e3779b1^(seed>>>0))^mix(n+0x51ed27));return 1+mix(h^0x11)%KULTUREN}
// Geburtsort: von WURF zufälligen Orten seiner Kultur der nächste zur Heimatstadt (ohne Orte dieser Kultur: irgendein Ort)
function geburt(w,k,s,nr,c){var V=verzeichnis(w),A=w.A,a=V.za[c],n=V.za[c+1]-a,z0=A.orte[k]&0xffffff,x0=z0%GW,y0=(z0/GW)|0,best=k,bd=1e9;if(!n){a=0;n=A.kopf[0]}
 for(var i=0;i<WURF;i++){var o=V.ol[a+zz(w.seed,k,s*BLOCK+nr+8,i)%n],z=A.orte[o]&0xffffff,dx=Math.abs(z%GW-x0),d=Math.max(Math.min(dx,GW-dx),Math.abs(((z/GW)|0)-y0));if(d<bd){bd=d;best=o}}
 return best}
function ARS(){if(!root.AT3ARSENAL&&typeof module!=='undefined'&&module.exports)return require('./arsenal.js');if(!root.AT3ARSENAL&&typeof root.importScripts==='function'){try{root.importScripts('arsenal.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3ARSENAL||null}      // NG5
function modelle(k){var A=AUS5?null:ARS(),g=k&&k.g,e=g&&g.enemyGear;if(!A||!e)return k;[e.weapon,e.secondary,e.shield].concat(Object.keys(e.armor||{}).map(function(n){return e.armor[n]})).forEach(function(i){if(!i||i.modell||i.rolls||i.def==='belt'||i.src==='boss')return;
 var nr=A.wuerfle({id:i.id+'|'+g.name,kind:i.kind,def:i.def,q:i.q,material:i.material},0,'gegner');if(nr)i.modell=nr});return k}
// S (wahlweise) = schon gerechnete Schule aus liste
function kaempfer(w,k,s,nr,S){S=S&&S.k===k&&S.s===s?S:schule(w,k,s);if(!S||nr!==(nr|0)||nr<0||nr>=BLOCK)return null;
 var g=groesse(w,k),n=s*BLOCK+nr,K=FU().kaempfer(k,S.ort,g,n,w.seed>>>0),o=geburt(w,k,s,nr,kultur(w.seed,k,n)),on=ortName(w,o);
 if(g===4)leichter(K);
 K.nr=nr;K.s=s;K.herkunft.k=k;K.herkunft.ort=S.ort;K.geburt={k:o,ort:on};K.geburtsort={ortId:o,name:on};K.schule={k:k,s:s,name:S.name,art:S.art};K.besitzer=S.besitzer;return modelle(K)}
// G4 (Sand Pit): fremdarena-ui.js rechnet kleinere Orte wie G5; hier Grundwert 8 niedriger (32 statt 40) und Ausrüstung der Güte 0
function leichter(K){var W=FU().WERTE,E=K.g.enemyGear,su=0;W.forEach(function(x){K.g.stats[x]-=G4_AB;su+=K.g.stats[x]});K.staerke=Math.round(su/W.length);
 [E.weapon,E.shield].concat(Object.keys(E.armor).map(function(x){return E.armor[x]})).forEach(function(i){if(i){i.q=0;i.durability=i.maxDurability=100}})}
// Kennung „f:<nummer>“ → {s, nr}
function schuleVon(id){var m=/^f:(\d+)$/.exec(String(id));return m?{s:Math.floor(+m[1]/BLOCK),nr:+m[1]%BLOCK}:null}

// ── Herkunftszeilen (für AP5): [Geburtsort und Schule, Besitzer mit Reich, Spruch] ──
function zeilen(w,K){var S=K.schule,b=K.besitzer,A=w.A,L=b.einheit<0?[]:HR().info(A.hs,A.vk,A.orte,b.einheit,w.seed>>>0,ON()),i=0;while(i<L.length-1&&L[i].stufe!==0)i++;
 var reich=L.length?HR().name(L[i],ht):tx('sch.land.frei'),land=i>0?HR().name(L[0],ht)+', '+reich:reich;
 return[tx(K.geburt.k===K.herkunft.k?'sch.z.daheim.'+(S.art==='privat'?1:0):'sch.z.geboren.'+(S.art==='privat'?1:0),{geburt:K.geburt.ort,schule:S.name,ort:K.herkunft.ort}),
  tx('sch.z.besitzer.'+S.art,{wer:b.titel,land:land}),tx('sch.witz.'+zz(w.seed,K.herkunft.k,S.s*BLOCK+K.nr,40)%WITZ)]}

var P={AUS:AUS,MIN_G:MIN_G,ZAHL:ZAHL,BLOCK:BLOCK,NAMEN:NAMEN,WITZ:WITZ,laden:laden,setzeTexte:setzeTexte,tx:tx,zahl:zahl,liste:liste,schule:schule,kader:kader,kaempfer:kaempfer,kultur:kultur,
 schuleVon:schuleVon,zeilen:zeilen,ortName:ortName,_verzeichnis:verzeichnis};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3SCHULE=P;
})(typeof self!=='undefined'?self:this);
