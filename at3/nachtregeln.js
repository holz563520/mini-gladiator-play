// WAS DIE DATEI TUT: Die Wette der Nachtarbeit (AT3 Schritt NA0, NACHTARBEIT_FAHRPLAN.md): Chancen, Gehör des Hauses, Uhr, Truhen, Flucht, Automatik, Vorschau und Lernen als reine Rechnung (Weltkern, Seite, Node).
//   start(g) → {s, l, k, f} (Schloss, leise, Klinge, Flucht) aus den Werten von 1.0 · werte(g) → g.na (Zehntel) oder start(g), Assassine +10, Metallrüstung −15 auf l und f
//   neu(haus, team, seed[, {morgen:0}]) → Nacht N (reine Daten, speicherbar) oder null; team = [{id, w:{s,l,k,f}}], 1 bis 5 Mann
//   wege(N[, {id: wer}]) → höchstens vier {id, p, min, wer, grund, laut}; „raus“ steht immer hinten (und allein, wenn nichts mehr zu tun ist), sobald das Haus wach ist stehen stattdessen „kampf“ und die Fluchtwege da.
//     p = Prozent (100 = sicher, null = Kampf). grund = [[Schlüssel, Zahl]…]: grund, schwer, koennen, langsam, horcht, leute, alarm, fenster, dach (Texte in der Sprachdatei der Oberfläche).
//   tu(N, id[, wer]) → {N, folge:[{was, raum, wer, stufe}], gut, wurf} oder null, wenn die Wahl gerade nicht geht. N wird nie verändert. N.n zählt die Entscheidungen.
//     was: offen, laut, wach, tot, beute, alarm, gestellt, entwischt, morgen, dazu weiter (nächster Raum), ruhig, klemmt (Truhe bleibt zu), verloren (Beute zurückgelassen), sturz (vom Dach), raus
//   vorschau(haus, team, wie) → {unbemerkt, entwischt, gestellt, ziel, truhen} in Prozent (truhen = Zahl im Mittel), genau gerechnet, nicht gewürfelt · allein(N, wie) → Wahl der Automatik, wie ziel|vorsichtig|gierig
//   nachKampf(N, {sieg, ids, flucht}) → N nach einem Kampf (aus „sieg“, „verloren“ oder mit flucht „entwischt“: mitten im Kampf davongekommen, NA11, sie behalten, was sie tragen) · beute(N) → mitgenommene Einträge aus haus.beute · lerne(N) → {id: {s, l, k, f}} Zuwachs in Punkten, schon gebremst, auf Zehntel
//   gegner(N) → wie viele im Haus kämpfen würden, samt Stadtwache nach der Glocke (−1 = unbekannt: Nacht ohne den zweiten Teil oder aus einem Stand vor NA14b)
//   NA14b: Ein Sieg im Haus bringt nur noch die erste Truhe (D().sieg.truhen) zu dem, was sie schon trugen, dann ist die Straße wach. gierig und alle kämpfen, wenn sie mindestens so viele sind wie die Gegner, sonst fliehen sie. Notausschalter ?na14b=0.
//   zweige, rechne: dieselbe Rechnung als Baum, für vorschau, tools/na-wuerfel.cjs und den Test.
// Regeln: Chance = 65 + 0,8 × (Können − Schwere) + Umstände, 5 bis 95. Misslingt etwas, steigt das Gehör um 1, im schlimmsten Fünftel um 2 (0 still, 1 dreht sich um, 2 horcht, 3 wach, 4 Glocke).
//   N.z: r Raum (−1 vor der Haustür), q 1 = an der nächsten Tür, g Gehör, u Uhr in Minuten seit Mitternacht, kl Versuche am Bett, fe mit dem Bett fertig, tot, tn Truhen versucht, tb welche offen (Bits), tw je Raum versucht,
//   st Räume, in denen schon stillgestanden wurde (Bits), w Haus wach, ue 1 = Tür eingetreten: das Haus ist überrascht (Vorteil im Kampf, NA11), vb Beute zurückgelassen, aus ''|raus|entwischt|gestellt|kampf|sieg|verloren, ort raum|gasse.
//   Jede Truhe hat einen Versuch. Türen hinter dem Schlafzimmer zählen in der Schwere der Truhe mit. Bei der Flucht zählt der Langsamste, sonst macht es der Beste.
// ── Zweiter Teil (NA15): das ganze Haus, wache Leute, Überraschungen ──
//   Nur wenn der Datensatz haus mindestens eines der Felder beutel, ue, wetter oder raeume[i].wach hat (N.h.ganz = 1). Ohne sie ist alles Bit für Bit wie vorher, auch die Gestalt von N.
//   haus dazu: raeume[i].wach:[{nr, art[, nach]}] (Arten in nachtregeln.json wach.arten; mehrere cards im selben Raum sitzen zusammen) · beutel:{nr: Gold} · ue:[{id, raum[, wer, nr, nach]}] (raum −1 = vor der Haustür,
//     wer = der Mann aus dem Trupp, um den es geht, nr = der Bewohner, nach = kommt nur, wenn diese Überraschung oder wache Art schon da war) · wetter 'gewitter'|'klar'|'nebel'|'wind'|'regen'.
//   wege(N, wahl, wen), tu(N, id, wer, wen): wen = angetippter Schläfer. klinge trägt wen und lohn:{gold, kampf (Gegner, die ohne ihn noch bleiben), ohren (um so viel leichter wird der Raum), letzter 1 = danach hört niemand mehr}.
//     leise:1 am Eintrag = ein Fehler wäre jetzt nicht zu hören (Donner, Schlaftrunk, stilles Haus). Neue Gründe: ereignis, art, fest (Say something: fest 50 %).
//   Wartet N.z.er = {art:'wach'|'ue'|'zeuge', id, raum, nr, nrs, wer, x}, gibt wege nur dessen Antworten (warten, vorhang, messer, sandsack, reden oder e1, e2, e3) und raus.
//   folge dazu: ereignis {id, nr}, vorueber, matt {nr}, zeuge {nr}, frist, gedeckt, still_haus; tot trägt nr.
//   N.z dazu: tote alle Getöteten samt Ziel · fort lebt, ist aber heute Nacht aus dem Spiel (Sandsack, weggelaufen), kämpft nicht · er · frist Minute der Glocke, 0 = keine · bv Versuche je Bett · wf Wache, die weitergingen ·
//     ug Überraschungen dieser Nacht in ihrer Reihe · rd schon geredet · vo Ziel absichtlich liegen gelassen · pl Vor- und Nachteile {f, d, r Raum oder 99 = Nacht, n 1 = eine Probe, m Mann, weg} · si was sicher klappt · fs Räume lang
//     schläft das Haus fest · dn Zähler des Donners · lm bis dahin Lärm nebenan · hh hellhöriger Raum · zh hier schläft das Ziel wirklich · tz zugesperrte Tür · tl Truhen, die ausfallen · gb Gold nebenbei · sk Stück ohne Truhe ·
//     ws Stadt danach wachsam 1 oder sicher nicht −1 · nh Nachspiele am nächsten Tag · wn unterwegs Geweckte · nat Ziel starb von selbst · sh stilles Haus · tr je Truhenversuch Raum × 8 + Nummer der Truhe (NA17, nur fürs Bild).
//   Hauswachen hören nichts, solange niemand ruft: Das stille Haus zählt die Betten und wer wach herumläuft, nicht die Wachen vor der Tür. Im Kampf sind sie da.
//   feinde(N) → [{art, nr}] wer im Haus kämpfen würde (ohne Stadtwache, höchstens 12). NA16 und NA17 nehmen genau diese Liste, dann stimmt „3 v 5“. · betten(N) → [nr…], die man gerade antippen kann.
//   vorschau dazu bewohner (Tote im Mittel, mit Ziel) und wachChance (je Hausart aus der Tabelle). wie 'alle' = Leave nobody.
//   katalog() → daten/nachtueberraschung.json · wachIn(N, raum) → [{nr, art}] wer dort gerade wach ist · bettRaum(N, nr) → Raum seines Betts oder −1 (beide für den Bildschirm, NA17) · passt(N, id, raum) → kann diese Überraschung in diesem Raum vorkommen (nur, was die Rechnung weiß; wenn.welt prüft NA16).
// Neu laden hilft nicht: Der Wurf hängt nur an Seed und Zahl der bisherigen Proben, nicht an der Wahl, dem Mann oder dem Stillstehen.
// Kosten: nur beim Antippen und beim Zielblatt, nie je Tick oder Bild, unabhängig von der Weltgröße (Regel 14). Zahlen in daten/nachtregeln.json sind Vorschläge (Regel 11).
// Wiederverwendet: Werte der Gladiatoren und Lernbremse aus 1.0 (data.js learn). Notausschalter ?na=0 oder ?na0=0 (AUS; die Rechnung selbst bleibt aufrufbar, die Aufrufer fragen AUS), ?na15=0 = die neuen Felder zählen nicht.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',DAT=null,AUS=/[?&]na0?=0(?![0-9])/.test(Q),AUS15=/[?&]na15=0(?![0-9])/.test(Q),AUS14=/[?&]na14b=0(?![0-9])/.test(Q),UDAT=null,UNR=null,FK=['s','l','k','f'];
function D(){if(DAT)return DAT;if(NODE)return DAT=require('./daten/nachtregeln.json');var x=new XMLHttpRequest();x.open('GET','daten/nachtregeln.json'+Q,false);x.send();return DAT=JSON.parse(x.responseText)}
// Katalog der Überraschungen, erst wenn eine Nacht welche hat. Fehlt eine Kennung (alter Stand, neue Daten), gibt es statt ihrer nur ein Schulterzucken
function katalog(){if(UDAT)return UDAT;if(NODE)UDAT=require('./daten/nachtueberraschung.json');else try{var x=new XMLHttpRequest();x.open('GET','daten/nachtueberraschung.json'+Q,false);x.send();UDAT=JSON.parse(x.responseText)}catch(e){return[]}return UDAT}
var NICHTS={wahl:[{id:'e1',min:0,gut:[]}]};
function eintrag(id){if(!UNR){var K=katalog();if(!K.length)return null;UNR={};K.forEach(function(e){UNR[e.id]=e})}return UNR[id]||null}
function klemme(v,a,b){return v<a?a:v>b?b:v}
function zahl(v,s){v=Number(v);return isFinite(v)?v:s}

// ── Können ──
function start(g){var o={},st=g&&g.stats||{};FK.forEach(function(k){var L=D().start[k];o[k]=klemme(Math.round((zahl(st[L[0]],10)+zahl(st[L[1]],10))/2),1,100)});return o}
function metall(g){var A=g&&(g.enemyGear||{}).armor||{};for(var k in A)if(A[k]&&A[k].material==='metal')return true;return false}
function werte(g){var a=g&&g.na,o=Array.isArray(a)&&a.length===4?{s:zahl(a[0],10)/10,l:zahl(a[1],10)/10,k:zahl(a[2],10)/10,f:zahl(a[3],10)/10}:start(g),d=D(),as=g&&g.role==='Assassine'?d.assassine:0,m=metall(g)?d.metall:0;
 FK.forEach(function(k){o[k]=klemme(o[k]+as+(k==='l'||k==='f'?m:0),1,100)});return o}

// ── Nacht ──
function neu(haus,team,seed,opt){var d=D();if(!haus||!Array.isArray(haus.raeume)||!haus.raeume.length||!Array.isArray(team)||!team.length||team.length>d.maxLeute)return null;
 var h={schloss:(haus.schloss||[]).slice(),ohren:zahl(haus.ohren,0),gasse:zahl(haus.gasse,0),wachsam:haus.wachsam?1:0,ziel:klemme(haus.ziel|0,0,haus.raeume.length-1),
  raeume:haus.raeume.map(function(r){return{art:r.art,tuer:r.tuer?1:0,truhen:r.truhen|0}}),beute:haus.beute||[]};
 var z={r:-1,q:1,g:0,u:d.uhr,kl:0,fe:0,tot:0,tn:0,tb:0,tw:h.raeume.map(function(){return 0}),st:0,w:0,ue:0,vb:0,aus:'',ort:''};if(!h.raeume[0].tuer){z.r=0;z.q=0}
 var N={v:1,h:h,t:team.map(function(m){return{id:m.id,w:{s:m.w.s,l:m.w.l,k:m.w.k,f:m.w.f}}}),sd:seed>>>0,mo:opt&&opt.morgen===0?0:d.morgen,n:0,wn:0,p:[],z:z};if(!AUS15&&hatNeues(haus)){ganzesHaus(N,haus);ankunft(N,z,null)}return N}
function kop(z){if(z.tote)return kopG(z);return{r:z.r,q:z.q,g:z.g,u:z.u,kl:z.kl,fe:z.fe,tot:z.tot,tn:z.tn,tb:z.tb,tw:z.tw,st:z.st,w:z.w,ue:z.ue,vb:z.vb,aus:z.aus,ort:z.ort}}
function schlossNr(h,r){var n=-1;for(var i=0;i<=r&&i<h.raeume.length;i++)if(h.raeume[i].tuer)n++;return h.schloss[Math.min(Math.max(n,0),h.schloss.length-1)]||0}
// Nächste Truhe: im eigenen Raum, nach dem Bett auch dahinter, zuletzt auf dem Rückweg
function truhenRaum(h,z){var i,R=h.raeume;function frei(i){return R[i].truhen>z.tw[i]}if(z.r<0)return-1;if(!z.fe)return z.r!==h.ziel&&frei(z.r)?z.r:-1;
 for(i=z.r;i<R.length;i++)if(frei(i))return i;for(i=z.r-1;i>=0;i--)if(frei(i))return i;return-1}
function hoch(h){return h.raeume.some(function(r){return D().dachArten.indexOf(r.art)>=0})}

// ══════ Zweiter Teil (NA15): das ganze Haus, wache Leute, Überraschungen ══════
// Listen in z werden nie verändert, immer ersetzt
function kopG(z){return{r:z.r,q:z.q,g:z.g,u:z.u,kl:z.kl,fe:z.fe,tot:z.tot,tn:z.tn,tb:z.tb,tw:z.tw,st:z.st,w:z.w,ue:z.ue,vb:z.vb,aus:z.aus,ort:z.ort,
 tote:z.tote,fort:z.fort,er:z.er,frist:z.frist,bv:z.bv,wf:z.wf,ug:z.ug,rd:z.rd,vo:z.vo,pl:z.pl,si:z.si,fs:z.fs,dn:z.dn,lm:z.lm,hh:z.hh,zh:z.zh,tz:z.tz,tl:z.tl,gb:z.gb,sk:z.sk,ws:z.ws,nh:z.nh,wn:z.wn,nat:z.nat,sh:z.sh,tr:z.tr||[]}}
var SICHER={langsam:'schloss',schnell:'schloss',truhe:'truhe',vorhang:'vorhang'},NACHT=99;
function hatNeues(h){return !!h.beutel||!!h.ue||!!h.wetter||h.raeume.some(function(r){return !!r.wach})}
function ganzesHaus(N,haus){var h=N.h,z=N.z,da={},L=[];h.ganz=1;h.nr=zahl(haus.nr,0);h.id=haus.id||'';h.wetter=haus.wetter||'';h.beutel=haus.beutel||{};h.wachen=haus.wachen|0;if(!AUS14)h.sw=haus.stadtwache|0;h.wache=(haus.wache||[]).slice();
 h.ue=(haus.ue||[]).filter(function(u){return u&&u.id});function auf(nr,r){if(nr!=null&&!da[nr]){da[nr]=1;L.push([nr,r])}}auf(h.nr,h.ziel);
 haus.raeume.forEach(function(r,i){(r.schlaefer||[]).forEach(function(nr){auf(nr,i)})});haus.raeume.forEach(function(r,i){var w=(r.wach||[]).filter(function(w){return w&&w.nr!=null&&D().wach.arten[w.art]});h.raeume[i].wach=w;w.forEach(function(w){auf(w.nr,-1)})});
 h.wacht=h.raeume.some(function(r){return r.wach.length})?1:0;h.leute=L;      // [[Person, Raum ihres Betts oder −1]], das Ziel zuerst
 Object.assign(z,{tote:[],fort:[],er:null,frist:0,bv:{},wf:[],ug:[],rd:0,vo:0,pl:[],si:[],fs:0,dn:-1,lm:0,hh:-1,zh:-1,tz:-1,tl:0,gb:0,sk:-1,ws:0,nh:[],wn:[],nat:0,sh:0,tr:[]})}
function ohneNr(L,i){return L.slice(0,i).concat(L.slice(i+1))}
function drin(L,x){for(var i=0;i<L.length;i++)if(L[i]===x)return true;return false}
function raus_(z,nr){return drin(z.tote,nr)||drin(z.fort,nr)}
function tuerVor(h,z,i){return i<h.raeume.length&&(h.raeume[i].tuer||z.tz===i)?1:0}

// ── Wer liegt wo, wer ist wach ──
var KEINER=[];
function wachIn(N,z,r){return r<0||!N.h.wacht&&!z.wn.length?KEINER:N.h.raeume[r].wach.concat(z.wn.filter(function(w){return w.raum===r})).filter(function(w){return !drin(z.wf,w.nr)&&!raus_(z,w.nr)&&(!w.nach||drin(z.ug,w.nach))})}
function istWach(N,z,nr){if(!N.h.wacht&&!z.wn.length)return false;for(var i=0;i<N.h.raeume.length;i++)if(N.h.raeume[i].wach.length||z.wn.length)if(wachIn(N,z,i).some(function(w){return w.nr===nr}))return true;return false}
function bettRaum(N,z,nr){if(nr===N.h.nr&&z.zh>=0)return z.zh;var L=N.h.leute;for(var i=0;i<L.length;i++)if(L[i][0]===nr)return L[i][1];return-1}
function betten1(N,z,r){var L=[],m=D().bettVersuche,h=N.h,P=h.leute,i,nr;for(i=0;i<P.length;i++){nr=P[i][0];if((nr===h.nr&&z.zh>=0?z.zh:P[i][1])===r&&!raus_(z,nr)&&(nr===h.nr?z.kl:z.bv[nr]|0)<m&&!istWach(N,z,nr))L.push(nr)}return L}
// Vor dem Ziel nur der eigene Raum; danach das ganze Haus: erst hier, dann dahinter, zuletzt der Rückweg (wie bei den Truhen)
// Gleiche Lage, gleiche Antwort: die letzte wird aufgehoben, weil jede Wahl mehrmals danach fragt
var MZ=null,ML=null,MB=0;
function wahlBetten(N,z){if(MZ!==z){ML=wahlNeu(N,z);MB=bettVor(N,z,ML);MZ=z}return ML}
function wahlNeu(N,z){var L=[],i,n=N.h.raeume.length;if(z.aus||z.w||z.er||z.r<0||z.q)return L;L=betten1(N,z,z.r);if(!z.fe||z.tote.length+z.fort.length>=N.h.leute.length)return L;for(i=z.r+1;i<n;i++)L.push.apply(L,betten1(N,z,i));for(i=z.r-1;i>=0;i--)L.push.apply(L,betten1(N,z,i));return L}
function bettWahl(N,z,wen){var L=wahlBetten(N,z);return wen!=null&&drin(L,wen)?wen:MB}
function bettVor(N,z,L){var h=N.h,b=-1,r;if(!L.length)return-1;if(drin(L,h.nr)&&!z.vo)return h.nr;
 for(var i=0,nr;i<L.length;i++){nr=L[i];if(nr===h.nr)continue;if(b<0){b=nr;r=bettRaum(N,z,nr)}else if(bettRaum(N,z,nr)===r&&(h.beutel[nr]|0)>(h.beutel[b]|0))b=nr}return b<0?h.nr:b}
function totImRaum(N,z,r){var n=0;if(r>=0)z.tote.forEach(function(nr){if(bettRaum(N,z,nr)===r)n++});return n}
function still(N,z,r){var n=0;if(r>=0&&(z.tote.length||z.fort.length))N.h.leute.forEach(function(p){if(raus_(z,p[0])&&bettRaum(N,z,p[0])===r)n++});return n}
function niemand(N,z){return z.tote.length+z.fort.length>=N.h.leute.length&&N.h.leute.every(function(p){return raus_(z,p[0])})}
function feinde(N,ohne){var h=N.h,z=N.z,da={},L=[];if(!h.ganz)return L;function auf(art,nr){if(nr!=null){if(da[nr]||raus_(z,nr)||nr===ohne)return;da[nr]=1}L.push({art:art,nr:nr==null?null:nr})}
 auf('ziel',h.nr);for(var i=0;i<h.wachen;i++)auf('wache',h.wache[i]);h.leute.slice(1).sort(function(a,b){return(a[1]<0?99:a[1])-(b[1]<0?99:b[1])}).forEach(function(p){auf('haus',p[0])});return L.slice(0,D().ganz.gegner)}
function lohn(N,z,nr){var o={gold:N.h.beutel[nr]|0,kampf:feinde({h:N.h,z:z},nr).length,ohren:D().ganz.ohr};if(N.h.leute.every(function(p){return p[0]===nr||raus_(z,p[0])}))o.letzter=1;return o}

// ── Der Trupp: wer gerade fehlt, wer heute besser oder schlechter ist ──
function gilt(z,e){return e.r===NACHT||e.r===z.r}
function dabei(N,z){if(!z.pl.length)return N.t;var A=N.t.filter(function(m){return !z.pl.some(function(e){return e.weg&&e.m===m.id&&gilt(z,e)})});return A.length?A:N.t}
function punkte(z,f,id){var n=0;z.pl.forEach(function(e){if(!e.weg&&(e.f==='*'||e.f===f)&&gilt(z,e)&&(e.m==null||e.m===id))n+=e.d});return n}
function mannG(N,f,wer,langsamster,z){var T=langsamster?N.t:dabei(N,z),b=null,bw=0;T.forEach(function(m){if(!langsamster&&m.id===wer)b=m});if(b)return b;T.forEach(function(m){var w=m.w[f]+punkte(z,f,m.id)/D().chance.jePunkt;if(!b||(langsamster?w<bw:w>bw)){b=m;bw=w}});return b}
function verbrauch(z,id,p){var i=SICHER[id]?z.si.indexOf(SICHER[id]):-1;if(i>=0)z.si=ohneNr(z.si,i);if(p&&p.f){if(z.dn>=0)z.dn=(z.dn+1)%3;if(z.pl.length)z.pl=z.pl.filter(function(e){return !(e.n&&(e.f==='*'||e.f===p.f)&&(e.m==null||e.m===p.m.id))})}}

// ── Lärm ──
function gedeckt(z){return z.sh||z.fs>0||z.dn===2}
function laut(z,n,F,alt){if(gedeckt(alt||z)){if(F)F.push(['gedeckt',z.r]);return}if(z.lm>z.u)n=Math.min(n,1);if(z.hh>=0&&z.hh===z.r)n++;z.g=Math.min(4,z.g+n);if(F)F.push(['laut',z.r])}
function toeten(N,z,nr,F){if(drin(z.tote,nr))return;z.tote=z.tote.concat(nr);if(z.bv[nr]){z.bv=Object.assign({},z.bv);delete z.bv[nr]}if(nr===N.h.nr){z.tot=1;z.fe=1;if(z.q)z.q=0}if(F)F.push(['tot',z.r,{nr:nr}])}
function fort(z,nr,F){if(raus_(z,nr))return;z.fort=z.fort.concat(nr);if(F)F.push(['matt',z.r,{nr:nr}])}

// ── Antworten auf das, was gerade wartet ──
function antwortVon(z,id){var e=z.er,W=D().wach,a;if(e.art==='wach'){if(!W.antwort[id])return null;a=W.arten[e.id];return Object.assign({},W.antwort[id],id==='warten'?{min:a.warten}:null,a.plus&&a.plus[id]?{plus:a.plus[id]}:null)}
 if(e.art==='zeuge')return W.zeuge[id]||null;var L=(eintrag(e.id)||NICHTS).wahl;for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null}
function antworten(z){var e=z.er;if(e.art==='wach')return D().wach.arten[e.id].wahl.filter(function(id){return !drin(e.x,id)&&!(id==='reden'&&z.rd)});if(e.art==='zeuge')return Object.keys(D().wach.zeuge);return(eintrag(e.id)||NICHTS).wahl.map(function(w){return w.id})}
function dauer(N,z,id,wen){var m=D().minuten[id],e;if(z.er&&id!=='raus')return(e=antwortVon(z,id))?e.min|0:0;if(id==='klinge'&&bettRaum(N,z,bettWahl(N,z,wen))!==z.r)m+=D().ganz.hin;return m}
function antwort(N,z,id,teil,F,alt){var e=z.er,gut=teil===0,W=D().wach,w,a;
 function geht(){z.wf=z.wf.concat(e.nrs);z.er=null}
 if(e.art==='ue'){w=antwortVon(z,id);z.er=null;baue(N,z,(gut?w.gut:w.schief)||[],e,F,!gut,alt);return}
 if(e.art==='zeuge'){z.er=null;if(id!=='e1')return;if(!gut){if(F)F.push(['laut',z.r]);return}z.frist=0;if(F)F.push(['vorueber',z.r,{nr:e.nr}]);if(e.nr===N.h.nr){z.fort=z.fort.filter(function(x){return x!==e.nr});toeten(N,z,e.nr,F)}return}
 a=W.arten[e.id];if(id==='reden')z.rd=1;
 if(gut){if(id==='messer'){z.er=null;toeten(N,z,e.nr,F)}else if(id==='sandsack'){z.er=null;fort(z,e.nr,F)}else{geht();if(F)F.push(['vorueber',z.r,{nr:e.nr}])}if(a.gut&&a.gut[id])baue(N,z,a.gut[id],e,F,false,alt);return}
 // Im schlimmsten Fünftel schreit er nicht, er läuft: Dann tickt die Frist bis zur Glocke
 if(teil===2&&W.antwort[id].laeuft&&!gedeckt(alt)){z.fort=z.fort.concat(e.nr);z.frist=z.frist?Math.min(z.frist,z.u+W.frist):z.u+W.frist;z.er={art:'zeuge',id:'zeuge',raum:z.r,nr:e.nr};if(F)F.push(['zeuge',z.r,{nr:e.nr}]);return}
 laut(z,a.leise&&a.leise[id]!=null?a.leise[id]:W.antwort[id].laut,F,alt);z.er={art:e.art,id:e.id,raum:e.raum,nr:e.nr,nrs:e.nrs,x:e.x.concat(id)};if(!antworten(z).length)geht()}

// ── Der Baukasten: jede Wirkung einer Überraschung ist eine Zeile [Name, Werte …]. Lauter als „jemand horcht“ macht nur, was schiefgeht ──
function spanne(z,d){return d==='nacht'||d==='probe'?NACHT:z.r}
function anderer(N,z,r){var L=betten1(N,z,r).filter(function(nr){return nr!==N.h.nr});return L.length?L[0]:null}
var STEIN={
 gehoer:function(N,z,b,e,F,schief,alt){var v=b[1],g;if(z.w||z.sh)return;if(v>0&&schief){laut(z,v,F,alt);return}if(z.g>2)return;g=klemme(z.g+v,0,2);if(F&&g!==z.g)F.push([g>z.g?'laut':'ruhig',z.r]);z.g=g},
 uhr:function(N,z,b){z.u+=b[1]},
 frist:function(N,z,b,e,F){var t=z.u+b[1];if(!z.frist||t<z.frist)z.frist=t;if(F)F.push(['frist',z.r])},
 leichter:function(N,z,b){z.pl=z.pl.concat({f:b[1],d:b[2],r:spanne(z,b[3]),n:b[3]==='probe'?1:0})},
 mann:function(N,z,b,e){z.pl=z.pl.concat({f:b[1],d:b[2],r:spanne(z,b[3]),n:b[3]==='probe'?1:0,m:e.wer})},
 ohne:function(N,z,b,e){z.pl=z.pl.concat({weg:1,r:spanne(z,b[1]),m:e.wer})},
 sicher:function(N,z,b){if(!drin(z.si,b[1]))z.si=z.si.concat(b[1])},
 tuer:function(N,z,b,e,F){if(!b[1]){if(!z.fe&&!z.q&&z.r<N.h.ziel)z.tz=z.r+1}else if(z.q){if(F)F.push(['offen',z.r+1]);rein(N.h,z,F)}else STEIN.sicher(N,z,['sicher','tuer'])},
 weiter:function(N,z,b,e,F){if(!z.fe&&z.r<N.h.ziel)rein(N.h,z,F)},
 truhe:function(N,z){for(var i=Math.max(0,z.r),R=N.h.raeume;i<R.length;i++)if(R[i].truhen>z.tw[i]){z.tw=z.tw.slice();z.tw[i]++;z.tl++;return}},
 gold:function(N,z,b){z.gb+=Math.round(N.h.beute.reduce(function(s,x){return s+(x.gold|0)},0)*b[1]/100)},
 kosten:function(N,z,b){z.gb-=b[1]},
 stueck:function(N,z){for(var i=0;i<N.h.beute.length;i++)if(N.h.beute[i].stueck){z.sk=i;return}},
 fest:function(N,z,b){z.fs=b[1]},
 donner:function(N,z){z.dn=0},
 laerm:function(N,z,b){z.lm=b[1]},
 hell:function(N,z){z.hh=z.r},
 ziel:function(N,z,b,e,F){if(z.tot||raus_(z,N.h.nr))return;if(b[1]==='tot'){z.nat=1;toeten(N,z,N.h.nr,F)}else if(z.r>=0)z.zh=z.r},
 stirbt:function(N,z,b,e,F){var nr=b[1]==='ziel'?N.h.nr:e.nr;if(nr!=null)toeten(N,z,nr,F)},
 fort:function(N,z,b,e,F){if(e.nr!=null)fort(z,e.nr,F)},
 weckt:function(N,z,b){for(var i=0,r,nr;i<2;i++){r=z.r+1-i;if(r<0||r>=N.h.raeume.length)continue;nr=anderer(N,z,r);if(nr!=null){z.wn=z.wn.concat({nr:nr,art:b[1],raum:r});return}}},
 schlaeft:function(N,z){for(var r=z.r+1;r<N.h.raeume.length;r++){var L=wachIn(N,z,r).filter(function(w){return bettRaum(N,z,w.nr)>=0});if(L.length){z.wf=z.wf.concat(L[0].nr);return}}},
 wachsam:function(N,z,b){z.ws=b[1]},
 nachher:function(N,z,b){if(!drin(z.nh,b[1]))z.nh=z.nh.concat(b[1])}};
function baue(N,z,L,e,F,schief,alt){L.forEach(function(b){if(STEIN[b[0]])STEIN[b[0]](N,z,b,e,F,schief,alt)})}

// ── Wer oder was wartet im Raum, den man gerade betreten hat? Immer erst jetzt, vor der nächsten Wahl ──
function kann(N,z,e){var h=N.h,w=e.wenn||{},r=z.r,B,g=betten1(N,z,Math.max(r,0));if(!drin(e.raeume,'*')&&!drin(e.raeume,r<0?'aussen':h.raeume[r].art)||r<0&&!drin(e.raeume,'aussen')||!drin(e.haeuser,'*')&&!drin(e.haeuser,h.id))return false;B=g.filter(function(nr){return nr!==h.nr}).length;
 return !(w.ziel&&(z.fe||!drin(g,h.nr))||w.vorher&&z.fe||w.schlaefer&&B<w.schlaefer||w.truhe&&!(r>=0&&h.raeume[r].truhen>z.tw[r])||w.beute&&!h.raeume.some(function(x,i){return i>=r&&x.truhen>z.tw[i]})||w.schloss&&!(z.fe?0:z.q||r<h.ziel&&tuerVor(h,z,r+1))||
  w.weiter&&!(r<h.ziel&&!z.fe)||w.wachen&&h.wachen<w.wachen||w.leute&&N.t.length<w.leute||w.stueck&&!(z.sk<0&&h.beute.some(function(b,i){return b.stueck&&i>=z.tn}))||w.wetter&&!drin(w.wetter,h.wetter)||w.ab&&z.u<w.ab||w.bis&&z.u>w.bis||w.horcht&&!z.g)}
function passt(N,id,raum){var e=eintrag(id),z;if(!e||!N||!N.h.ganz)return false;z=kop(N.z);z.er=null;z.r=raum;z.q=raum<0?1:0;return kann(N,z,e)}
function ankunft(N,z,F){var h=N.h,r=z.r,L,i,u,e;if(z.er||z.w||z.aus)return;L=wachIn(N,z,r);
 if(L.length){u=L[0];L=u.art==='cards'?L.filter(function(w){return w.art==='cards'}):[u];z.er={art:'wach',id:u.art,raum:r,nr:u.nr,nrs:L.map(function(w){return w.nr}),x:[]};z.ug=z.ug.concat(u.art);if(F)F.push(['ereignis',r,{id:u.art,nr:u.nr}]);return}
 for(i=0;i<h.ue.length;i++){u=h.ue[i];if(u.raum!==r||drin(z.ug,u.id)||u.nach&&!drin(z.ug,u.nach))continue;e=eintrag(u.id);if(e&&!kann(N,z,e))continue;
  z.er={art:'ue',id:u.id,raum:r,nr:u.nr!=null&&!raus_(z,u.nr)?u.nr:anderer(N,z,Math.max(r,0)),wer:N.t.some(function(m){return m.id===u.wer})?u.wer:N.t[(e&&e.nr|0)%N.t.length].id};z.ug=z.ug.concat(u.id);if(F)F.push(['ereignis',r,{id:u.id,nr:z.er.nr}]);if(e&&e.sofort)baue(N,z,e.sofort,z.er,F,false,z);return}}
// Nach jeder Entscheidung: Raum gewechselt? Ist das Haus still? Glocke, Morgen, und wer jetzt wartet
function schluss(N,alt,z,F){var neuer=z.r!==alt.r;if(z.aus)return z;if(neuer){if(z.fs>0&&z.fs===alt.fs)z.fs--;if(z.pl.length)z.pl=z.pl.filter(function(e){return gilt(z,e)})}
 if(!z.sh&&z.g<3&&niemand(N,z)){z.sh=1;z.g=0;if(F)F.push(['still_haus',z.r])}
 if(!z.w&&z.frist&&z.u>=z.frist){z.g=4;z.frist=0}wecke(z,F);
 if(N.mo&&z.u>=N.mo&&!z.w){if(z.sh){if(alt.u<N.mo&&F)F.push(['morgen',z.r]);z.er=null;return z}z.g=Math.max(z.g,3);if(F)F.push(['morgen',z.r]);wecke(z,F)}
 if(z.w)z.er=null;else ankunft(N,z,F);return z}
// Beutel der Toten, Gold und Stücke, die nicht in einer Truhe lagen. Schulden aus der Nacht gehen vom Gold in den Truhen ab, nie unter null
function nebenbei(N,z,L){var h=N.h,g=z.gb,s=z.sk>=0&&!(z.sk<z.tn&&z.tb&1<<z.sk)?h.beute[z.sk].stueck:null;z.tote.forEach(function(nr){g+=h.beutel[nr]|0});
 if(g<0)L=L.map(function(e){var n=Math.min(-g,e.gold|0);g+=n;return n?Object.assign({},e,{gold:e.gold-n}):e});if(g>0||s)L=L.concat({gold:Math.max(0,g),waren:[],stueck:s});return L}

// ── Welche Wege gibt es gerade ──
function liste(N,z,wen){var h=N.h,L=[],B=-1;if(z.aus)return L;
 if(z.w){L.push('kampf','flucht');if(z.tb&&!z.vb)L.push('fenster');if(z.g>=4&&z.r>=0&&hoch(h))L.push('dach');return L}
 if(h.ganz){if(z.er)return antworten(z).concat('raus');if(z.sh&&N.mo&&z.u>=N.mo)return['raus'];B=bettWahl(N,z,wen)}
 var still=z.g>=1&&z.g<=2&&!(z.st&1<<z.r+1);
 if(z.fe){if(truhenRaum(h,z)>=0)L.push('truhe');if(B>=0)L.push('klinge');if(still)L.push('still')}
 else if(z.q){L.push('langsam','schnell',still?'still':'treten')}
 else if(z.r===h.ziel){if(h.ganz?B>=0:z.kl<D().bettVersuche)L.push('klinge');L.push('vorbei');if(still)L.push('still')}
 else{L.push('schleichen');if(B>=0)L.push('klinge');if(truhenRaum(h,z)>=0&&!(B>=0&&still&&z.g===2))L.push('truhe');if(still&&L.length<3)L.push('still')}
 L.push('raus');return L}

// ── Proben: Fähigkeit, Schwere, Umstände. null = sicher ──
function mann(N,f,wer,langsamster,z){var T=N.t,b=T[0],i;if(z.pl&&z.pl.length)return mannG(N,f,wer,langsamster,z);if(langsamster){for(i=1;i<T.length;i++)if(T[i].w[f]<b.w[f])b=T[i];return b}
 if(wer!=null)for(i=0;i<T.length;i++)if(T[i].id===wer)return T[i];for(i=1;i<T.length;i++)if(T[i].w[f]>b.w[f])b=T[i];return b}
function probe(N,z,id,wer,wen){var d=D(),h=N.h,P=d.plus,S=d.schwerer,f,s,plus=[],last=false,e,G=h.ganz?d.ganz:null,leute=N.t.length;
 if(G){leute=dabei(N,z).length;if(SICHER[id]&&z.si.indexOf(SICHER[id])>=0||z.sh&&(id==='schleichen'||id==='raus'))return null}
 if(G&&z.er&&id!=='raus'){e=antwortVon(z,id);if(!e||!e.f&&!e.fest)return null;if(e.fest)return{f:null,s:0,c:e.fest,m:mann(N,'l',wer,false,z),plus:[],fest:e.fest};f=e.f;s=(f==='s'?h.schloss[0]||0:f==='f'?h.gasse:f==='k'?h.ohren+S.bett:h.ohren)+(e.schwer|0);if(e.plus)plus.push(['art',e.plus]);if(f==='l')s-=G.ohr*still(N,z,z.r);if(f==='k')s+=G.jeWeiterer*totImRaum(N,z,z.r)}
 else if(id==='langsam'||id==='schnell'){f='s';s=schlossNr(h,z.r+1);if(id==='langsam')plus.push(['langsam',P.langsam])}
 else if(id==='schleichen'){f='l';s=h.ohren-(G?G.ohr*still(N,z,z.r):0)}
 else if(id==='raus'){if(z.g!==2||z.r<0)return null;f='l';s=h.ohren-(G?G.ohr*still(N,z,z.r):0)}
 else if(id==='klinge'){f='k';s=h.ohren+S.bett;if(G)s+=G.jeWeiterer*totImRaum(N,z,bettRaum(N,z,bettWahl(N,z,wen)))}
 else if(id==='truhe'){f='s';s=(h.schloss[0]||0)+S.truhe+S.jeTruhe*z.tn;if(G)s-=G.ohr*still(N,z,truhenRaum(h,z))}
 else if(id==='flucht'||id==='fenster'||id==='dach'){f='f';s=h.gasse;last=true;if(id==='dach')plus.push(['dach',P.dach]);else{if(z.g>=4)plus.push(['alarm',P.alarm]);if(id==='fenster')plus.push(['fenster',P.fenster])}}
 else return null;
 if(h.wachsam)s+=S.wachsam;if(!z.w&&z.g===2)plus.push(['horcht',P.horcht]);if(f==='l'&&leute>1)plus.push(['leute',P.jeMann*(leute-1)]);
 var m=mann(N,f,wer,last,z);if(G){e=punkte(z,f,m.id);if(e)plus.push(['ereignis',e])}var C=d.chance,c=C.grund+(m.w[f]-s)*C.jePunkt;for(var i=0;i<plus.length;i++)c+=plus[i][1];
 return{f:f,s:s,c:klemme(Math.round(c),C.min,C.max),m:m,plus:plus}}
function wege(N,wahl,wen){return liste(N,N.z,wen).map(function(id){var p=probe(N,N.z,id,wahl&&wahl[id],wen),d=D(),G=N.h.ganz,o={id:id,p:p?p.c:id==='kampf'?null:100,min:G?dauer(N,N.z,id,wen):d.minuten[id],wer:p?p.m.id:null,
 grund:p?p.fest?[['fest',p.fest]]:[['grund',d.chance.grund],['schwer',p.s],['koennen',p.m.w[p.f]]].concat(p.plus):[],laut:id==='treten'&&!(G&&N.z.sh)?1:0};
 if(G){if(id==='klinge'){o.wen=bettWahl(N,N.z,wen);o.lohn=lohn(N,N.z,o.wen)}if(p&&!N.z.w&&gedeckt(N.z))o.leise=1}return o})}

// ── Was daraus wird. teil: 0 gelungen, 1 misslungen, 2 schwer misslungen; F = Liste der Folgen oder null ──
function rein(h,z,F){z.r++;z.q=0;if(F)F.push(['weiter',z.r])}
function wecke(z,F){if(z.g>=3&&!z.w){z.w=1;if(F)F.push(['wach',z.r]);if(z.g>=4&&F)F.push(['alarm',z.r])}}
function danach(N,alt,id,teil,F,p,wen){var z=kop(alt),h=N.h,G=h.ganz,gut=teil===0,i;z.u+=G?dauer(N,alt,id,wen):D().minuten[id];
 if(G){verbrauch(z,id,p);if(z.er&&id!=='raus'){antwort(N,z,id,teil,F,alt);return schluss(N,alt,z,F)}z.er=null}
 if(id==='kampf'){z.aus='kampf';z.ort='raum';return z}
 if(id==='flucht'||id==='fenster'||id==='dach'){if(id==='fenster'){z.vb=1;if(F)F.push(['verloren',z.r])}
  if(gut){z.aus='entwischt';if(F)F.push(['entwischt',z.r])}else{z.aus='gestellt';z.ort='gasse';if(F){if(id==='dach')F.push(['sturz',z.r]);F.push(['gestellt',z.r])}}return z}
 if(id==='treten'){if(F)F.push(['offen',z.r+1]);rein(h,z,F);if(G&&z.sh)return schluss(N,alt,z,F);z.g=Math.max(z.g,3);z.ue=1;if(F)F.push(['laut',z.r]);if(G)return schluss(N,alt,z,F);wecke(z,F);return z}
 if(!gut&&G)laut(z,teil,F,alt);else if(!gut){z.g=Math.min(4,z.g+teil);if(F)F.push(['laut',z.r])}
 if(id==='langsam'||id==='schnell'){if(gut){if(F)F.push(['offen',z.r+1]);rein(h,z,F)}}
 else if(id==='schleichen'){if(z.g<3){if(G&&tuerVor(h,z,z.r+1)&&(i=z.si.indexOf('tuer'))>=0){z.si=ohneNr(z.si,i);rein(h,z,F)}else if(G?tuerVor(h,z,z.r+1):h.raeume[z.r+1].tuer)z.q=1;else rein(h,z,F)}}
 else if(id==='still'){z.st|=1<<z.r+1;z.g--;if(F)F.push(['ruhig',z.r])}
 else if(id==='klinge'&&G){i=bettWahl(N,alt,wen);if(bettRaum(N,z,i)!==z.r){z.r=bettRaum(N,z,i);if(F)F.push(['weiter',z.r])}if(i===h.nr)z.kl++;else{z.bv=Object.assign({},z.bv);z.bv[i]=(z.bv[i]|0)+1}if(gut)toeten(N,z,i,F)}
 else if(id==='klinge'){z.kl++;if(gut){z.tot=1;z.fe=1;if(F)F.push(['tot',z.r])}}
 else if(id==='vorbei'){z.fe=1;if(G&&betten1(N,alt,z.r).indexOf(h.nr)>=0)z.vo=1}
 else if(id==='truhe'){i=truhenRaum(h,alt);if(G)z.tr=z.tr.concat(i*8+z.tw[i]);z.tw=z.tw.slice();z.tw[i]++;if(i!==z.r){z.r=i;if(F)F.push(['weiter',i])}if(gut)z.tb|=1<<z.tn;z.tn++;if(F)F.push([gut?'beute':'klemmt',i])}
 else if(id==='raus'&&z.g<3){z.aus='raus';if(F)F.push(['raus',z.r]);return z}
 if(G)return schluss(N,alt,z,F);wecke(z,F);if(N.mo&&z.u>=N.mo&&!z.w){z.g=Math.max(z.g,3);if(F)F.push(['morgen',z.r]);wecke(z,F)}
 return z}
function zweige(N,id,wer,wen){var p=probe(N,N.z,id,wer,wen),c,s;if(!p)return[[1,danach(N,N.z,id,0,null,p,wen)]];c=p.c/100;s=(1-c)*D().chance.schwerMisslungen;
 if(id==='flucht'||id==='fenster'||id==='dach'||N.z.er&&N.z.er.art!=='wach'&&id!=='raus')return[[c,danach(N,N.z,id,0,null,p,wen)],[1-c,danach(N,N.z,id,1,null,p,wen)]];
 return[[c,danach(N,N.z,id,0,null,p,wen)],[1-c-s,danach(N,N.z,id,1,null,p,wen)],[s,danach(N,N.z,id,2,null,p,wen)]]}
function wurf(sd,n){var a=(sd^Math.imul(n+1,0x9e3779b1))>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;a=Math.imul((a+0x6D2B79F5)|0,0x2545f491);a^=a>>>15;return(a>>>0)/4294967296*100}
function tu(N,id,wer,wen){if(!N||liste(N,N.z,wen).indexOf(id)<0)return null;var p=probe(N,N.z,id,wer,wen),w=p?wurf(N.sd,N.wn):null,teil=!p||w<p.c?0:w>=100-(100-p.c)*D().chance.schwerMisslungen?2:1,F=[],z=danach(N,N.z,id,teil,F,p,wen);
 var M={v:N.v,h:N.h,t:N.t,sd:N.sd,mo:N.mo,n:N.n+1,wn:N.wn+(p?1:0),p:p&&p.f?N.p.concat([[p.m.id,p.f,p.c,teil?0:1]]):N.p,z:z};
 return{N:M,folge:F.map(function(f){var o={was:f[0],raum:f[1],wer:p?p.m.id:null,stufe:z.g};return f[2]?Object.assign(o,f[2]):o}),gut:teil===0,wurf:w}}

// ── Nach dem Kampf. Sieg im Haus: das Ziel ist tot, und für die erste Truhe reicht die Zeit noch (was schon offen war, tragen sie ohnehin); in der Gasse bleibt es bei dem, was sie tragen ──
function nachKampf(N,e){if(!N||!e||(N.z.aus!=='kampf'&&N.z.aus!=='gestellt'))return null;var z=kop(N.z),n=0,M={};if(e.sieg){if(z.aus==='kampf'){z.tot=1;z.vb=0;N.h.raeume.forEach(function(r){n+=r.truhen});if(z.tl)n-=z.tl;if(z.tote){z.er=null;z.frist=0}if(AUS14){z.tn=n;z.tb=(1<<n)-1}else{n=Math.min(n,D().sieg.truhen);z.tn=Math.max(z.tn,n);z.tb|=(1<<n)-1}if(z.tote&&z.tote.indexOf(N.h.nr)<0)z.tote=z.tote.concat(N.h.nr)}z.aus='sieg'}else if(e.flucht)z.aus='entwischt';else{z.aus='verloren';z.vb=1}
 for(var k in N)M[k]=N[k];M.z=z;M.heim=(e.ids||[]).slice();return M}
function beute(N){var L=[],z=N.z;if(z.vb)return L;for(var i=0;i<z.tn;i++)if(z.tb&1<<i&&N.h.beute[i])L.push(N.h.beute[i]);return N.h.ganz?nebenbei(N,z,L):L}

// ── Automatik: ziel = höchste Chance auf das Ziel, bricht nie ab, rührt keine Truhe an · vorsichtig = seltenster Alarm, kehrt um, wenn jemand horcht · gierig = meiste Truhen ──
function rest(N,z){var h=N.h,m=D().minuten,a=0,b=0,i;if(z.fe)return[m.raus,m.raus];for(i=Math.max(z.r,0);i<h.ziel;i++)if(!(i===z.r&&z.q)){a+=m.schleichen;b+=m.schleichen}
 for(i=z.r+1;i<=h.ziel;i++)if(h.raeume[i].tuer){a+=m.langsam;b+=m.schnell}return[a+m.klinge+m.raus,b+m.klinge+m.raus]}
function hat(W,i){for(var j=0;j<W.length;j++)if(W[j].id===i)return W[j];return null}
function plan(N,W,z,wie){var m=D().minuten,b,zeit=N.mo?N.mo-z.u:1e9,r=rest(N,z);if(N.h.ganz&&!z.w){b=planG(N,W,z,wie);if(b)return b;if(z.frist)zeit=Math.min(zeit,z.frist-z.u);if(wie==='alle')wie=z.sh?'gierig':'ziel'}
 if(z.w){if((wie==='gierig'||wie==='alle')&&stark(N,z))return'kampf';b=hat(W,'flucht');['dach',wie==='gierig'?'':'fenster'].forEach(function(i){var w=hat(W,i);if(w&&w.p>b.p)b=w});return b.id}
 var still=hat(W,'still')&&zeit>r[1]+m.still,horch=wie==='gierig'?2:1;
 if(z.fe){var T=hat(W,'truhe'),will=T&&zeit>m.truhe+m.raus&&(wie==='gierig'||wie==='vorsichtig'&&z.g===0&&T.p>=65);if(z.g===2&&still)return'still';return will?'truhe':'raus'}
 if(zeit<=r[1]&&z.r<N.h.ziel)return'raus';
 if(z.g>=horch){if(still)return'still';if(wie==='vorsichtig'&&z.g===2)return'raus'}
 if(z.q)return zeit>r[0]?'langsam':'schnell';if(z.r<N.h.ziel)return'schleichen';if(hat(W,'klinge'))return'klinge';return wie==='gierig'?'vorbei':'raus'}
// Mindestens so viele wie die Gegner? Unbekannt heißt nein
function gegner(N,z){var h=N.h;if(AUS14||!h.ganz||h.sw==null)return-1;return Math.min(D().ganz.gegner,feinde({h:h,z:z}).length+(z.g>=4?h.sw:0))}
function stark(N,z){var n=gegner(N,z);return n>=0&&N.t.length>=n}
function allein(N,wie){var W=wege(N);return W.length?plan(N,W,N.z,wie||'ziel'):null}

// Das ganze Haus: alle = Leave nobody · gierig nimmt jeden mit, bei dem es sich im Mittel lohnt · vorsichtig nur, wer im Weg liegt, wenn alles schläft · ziel rührt sonst niemanden an. '' = weiter wie bisher
function planG(N,W,z,wie){var h=N.h,G=D().ganz,m=D().minuten,zeit=N.mo?N.mo-z.u:1e9,r=rest(N,z),k,st,L,b;if(W.length===1)return W[0].id;if(z.frist)zeit=Math.min(zeit,z.frist-z.u);
 if(z.er){L=W.filter(function(w){return w.id!=='raus'});b=L.filter(function(w){return w.min+r[1]<zeit});if(b.length)L=b;if(z.er.art==='wach'&&wie==='alle'&&(b=hat(L,'messer'))&&b.p>=G.messer)return'messer';
  if(z.er.art==='ue'&&wie==='gierig'&&(b=L.filter(function(w){return antwortVon(z,w.id).gier&&w.p>=G.wagen})[0]))return b.id;
  L.sort(function(a,b){return b.p-a.p||a.min-b.min});return wie==='vorsichtig'&&L[0].p<50&&hat(W,'raus').p>L[0].p?'raus':L[0].id}
 k=hat(W,'klinge');st=hat(W,'still')&&zeit>r[1]+m.still;
 if(k&&k.wen!==h.nr&&zeit>r[0]+k.min){if(wie==='alle'){if(st)return'still';if(z.g<2)return'klinge'}
  if(z.g===0&&(wie==='gierig'&&k.p>=G.gierig||wie==='vorsichtig'&&!z.fe&&z.r<h.ziel&&k.p>=G.vorsichtig))return'klinge'}
 if(k&&k.wen===h.nr&&z.fe&&z.g<2&&zeit>k.min+m.raus)return'klinge';
 if(!z.fe&&!z.q&&z.r===h.ziel&&(!k||k.wen!==h.nr))return hat(W,'still')&&z.g===2&&st?'still':wie==='gierig'||wie==='alle'||!raus_(z,h.nr)&&bettRaum(N,z,h.nr)!==z.r&&!istWach(N,z,h.nr)?'vorbei':'raus';
 return''}
function wegeKurz(N){var z=N.z;return liste(N,z).map(function(id){var kl=id==='klinge',e=!!z.er,p=e||z.w||kl||id==='truhe'?probe(N,z,id):null;return{id:id,p:p?p.c:100,min:e||kl?dauer(N,z,id):0,wen:kl?bettWahl(N,z):-1}})}      // nur, was planG() und plan() brauchen
// Alles, woran sich zwei Lagen im zweiten Teil unterscheiden
// Stillgestanden zählt nur noch in Räumen, in die man noch einmal kommt
function stehen(N,z){var R=N.h.raeume,m=0,i;if(!z.st||z.r<0)return z.st;for(i=z.r;i<R.length;i++)m|=1<<i+1;for(i=0;i<z.r;i++)if(R[i].truhen>z.tw[i])m|=1<<i+1;N.h.leute.forEach(function(p){var r=p[1];if(r>=0&&r<z.r&&!drin(z.tote,p[0])&&!(z.bv[p[0]]>1))m|=1<<r+1});if(z.zh>=0)m|=1<<z.zh+1;return z.st&m}
// Wer sonst nichts Besonderes ist, zählt nur je Raum (tot oder zweimal verfehlt): Die Betten kommen immer in derselben Reihe dran
function schluessel(N,z){var h=N.h,s='|',i,k,c=0,einzeln=h.ue.length||z.wn.length;for(i=0;i<z.tote.length;i++){k=z.tote[i];if(einzeln||k===h.nr||h.wacht&&h.raeume.some(function(r){return r.wach.some(function(w){return w.nr===k})}))s+=k+',';else c+=Math.pow(12,bettRaum(N,z,k)+1)}s+='c'+c;c=0;if(z.ug.length||z.fort.length||z.si.length)s+='|'+z.fort.join()+'|'+z.wf.join()+'|'+z.ug.join()+'|'+z.si.join()+'|'+z.frist+','+z.rd+','+z.fs+','+z.dn+','+z.lm+','+z.hh+','+z.zh+','+z.tz+','+z.nat;if(z.vo)s+='v';if(z.sh)s+='s';if(z.er)s+='E'+z.er.id+(z.er.x||'');for(k in z.bv)if(einzeln||h.wacht||z.bv[k]<2)s+='B'+k+':'+z.bv[k];else c+=Math.pow(12,bettRaum(N,z,+k)+1);s+='x'+c;if(z.pl.length)s+=JSON.stringify(z.pl);z.wn.forEach(function(w){s+='W'+w.nr+'.'+w.raum});return s}

// ── Vorschau: alle Verläufe mit ihrer Wahrscheinlichkeit, gleiche Lagen nur einmal ──
function knapp(N){return N.h.ganz?wegeKurz(N):liste(N,N.z).map(function(id){var p=N.z.w||id==='truhe'?probe(N,N.z,id):null;return{id:id,p:p?p.c:100}})}      // nur, was plan() braucht
function rechne(haus,team,waehle,opt,kurz){var N=neu(haus,team,1,opt),memo=new Map(),sicht=kurz?knapp:wege;if(!N)return null;var ganz=N.h.ganz;
 function lage(z){var t=0;if(ganz&&z.w)return'w'+z.g+'|'+z.r+'|'+z.tb+'|'+z.tote.length+'|'+z.tot+'|'+gegner(N,z)+(z.pl.length?JSON.stringify(z.pl):'');      // wach: nur noch die Flucht zählt
 for(var i=0;i<z.tw.length;i++)t=t*8+z.tw[i];return((((((z.r+1)*2+z.q)*5+z.g)*3+(ganz&&z.tot?0:z.kl))*2+z.fe)*2+z.tot)*2+z.w+'|'+(z.u*2048+(ganz&&z.st?stehen(N,z):z.st))+'|'+(z.tb*16+z.tn)+'|'+t+(ganz?schluessel(N,z):'')}
 function geh(z){if(z.aus){var t=0,n=ganz?z.tote.length:0,b=z.vb?0:z.tb;for(;b;b>>=1)t+=b&1;return[z.aus==='raus'?100:0,z.aus==='entwischt'?100:0,z.aus==='gestellt'||z.aus==='kampf'?100:0,z.tot*100,t,n]}
  var s=lage(z),e=memo.get(s);if(e)return e;var M={h:N.h,t:N.t,mo:N.mo,z:z};e=[0,0,0,0,0,0];zweige(M,waehle(sicht(M),z,M)).forEach(function(q){if(!q[0])return;var x=geh(q[1]);for(var i=0;i<6;i++)e[i]+=q[0]*x[i]});memo.set(s,e);return e}
 var e=geh(N.z),o={unbemerkt:e[0],entwischt:e[1],gestellt:e[2],ziel:e[3],truhen:e[4]};if(ganz){o.bewohner=e[5];o.wachChance=D().wach.chance[N.h.id]|0}return o}
// Das Blatt verrät keine Überraschung: Sie stecken nicht in der Zahl (wache Leute schon, deren Licht sieht man im Fenster)
function vorschau(haus,team,wie){return rechne(haus&&haus.ue&&haus.ue.length?Object.assign({},haus,{ue:[]}):haus,team,function(W,z,M){return plan(M,W,z,wie||'ziel')},null,1)}

// ── Lernen: Schweres lehrt mehr, Misslungenes halb, nahe 100 langsamer (Kurve aus 1.0) ──
function lerne(N){var d=D().lernen,o={},W={};N.t.forEach(function(m){W[m.id]=m.w});N.p.forEach(function(p){var id=p[0],f=p[1],w=W[id][f],x=Math.max(d.min,(d.mitte-p[2])/d.teiler)*(p[3]?1:d.misslungen);
  x*=.08+.92*Math.pow(Math.max(0,100-w)/100,.65);var e=o[id]||(o[id]={s:0,l:0,k:0,f:0});e[f]+=x});
 for(var id in o)for(var f in o[id]){var v=o[id][f];if(!v){delete o[id][f];continue}v=Math.max(1,Math.round(v*10));v=Math.min(v,Math.floor((100-W[id][f])*10+1e-6));if(v>0)o[id][f]=v/10;else delete o[id][f]}return o}

var API={AUS:AUS,AUS14:AUS14,D:D,start:start,werte:werte,neu:neu,wege:wege,tu:tu,vorschau:vorschau,allein:allein,nachKampf:nachKampf,beute:beute,lerne:lerne,zweige:zweige,rechne:rechne,feinde:feinde,gegner:function(N){return gegner(N,N.z)},betten:function(N){return N.h.ganz?wahlBetten(N,N.z):[]},katalog:katalog,passt:passt,wachIn:function(N,r){return N.h.ganz?wachIn(N,N.z,r):[]},bettRaum:function(N,nr){return N.h.ganz?bettRaum(N,N.z,nr):-1},steine:Object.keys(STEIN)};
if(NODE)module.exports=API;else root.AT3NACHTREGELN=API;
})(typeof self!=='undefined'?self:globalThis);
