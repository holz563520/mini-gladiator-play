// WAS DIE DATEI TUT: Spielfeld 4.0, zweiter Teil, Schritt SL2 (SPIELFELD2_FAHRPLAN.md): Missionstafel am Tor zur Welt. Vorgezeichnetes Bild links neben dem Torbau
// (Pfosten 1,3 Figurenhöhen, Tafel ab 0,6, ausgefranstes Brettdach, angenagelte Zettel, Kreide), flacher Ort 'mission-board' zum Antippen. Antippen von Tor oder Tafel
// öffnet die Tafel in der Spielfeldkarte (Rattenpergament, englisch): elf Missionsarten (TF6: Search the Wilds, WL11: Set an ambush, NA13: Night Work) in den Gruppen Raids, Beasts, Arenas & Towns, je mit Text, ob gerade möglich
// und warum nicht, Knopf Go → AT3SPIEL.ludus4.mission(art) (spiel.js: Weltkarte, nächstes passendes Ziel, vorhandener Ablauf). Knopf „To the world map“ bleibt.
// Keine neuen Regeln oder Preise: „möglich“ liest nur vorhandene Meldungen (AT3SPIEL.ludus4.missionLage). Ereignis at3:mission {art, phase 'aus'|'heim', ids, fang,
// beute, q} aus den vorhandenen Zügen der Gladiatoren-Meldung (glad.ang, glad.fa, glad.hz), geprüft einmal je Sekunde, nie je Bild. Schnittstelle: self.L4MISSION.
// Leistung: oben ein Bild mehr (einmal vorgezeichnet), Tafel-Ansicht nur beim Öffnen gebaut. Notausschalter ?sl2=0 (Tor wie in SF8, keine Tafel).
(function(root){
'use strict';
var L4=root.L4;if(!L4)return;
if(root.location&&/[?&]sl2=0\b/.test(root.location.search||''))return;
var D=root.document,MASS=L4.MASS||52;

// ── Texte (sprache/missionen-en.json, relativ zu dieser Datei wie tippen.js) ──
var TX=null,SKRIPT=D&&D.currentScript&&D.currentScript.src||'';
function laden(){if(!SKRIPT||!root.fetch)return;var basis=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),v=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
 root.fetch(basis+'../sprache/missionen-en.json'+(v?'?v='+v:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j;ortNamen()}).catch(function(e){if(root.console)console.warn('SL2 texts:',e)})}
function tx(k,w,ers){var o=TX,p=k.split('.');for(var i=0;i<p.length&&o!=null;i++)o=o[p[i]];if(typeof o!=='string')return ers!=null?ers:k;
 if(w)for(var n in w)o=o.split('{'+n+'}').join(w[n]);return o}
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};

// ── Lage der Tafel (Weltpunkte): links neben dem Torbau (Türme ab x 700, Bild ab 692), Fuß vor der Mauerkrone (Südmauer sichtbar ab y ≈ 1267), auf der Wiese
//    zwischen dem Weg nach Nordwesten und dem Weg an der Mauer. Bild 64 × 92, Fußlinie 4 Punkte über der Unterkante. ──
var T={x:656,fy:1256},BW=64,BH=92,FL=88;
var BX=T.x-BW/2,BY=T.fy-FL;
var FUSS={x:T.x-28,y:T.fy-6,w:56,h:8};
function hash(n){var x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function maleTafel(g){var F=FL,H=Math.round(MASS*1.3),T0=Math.round(MASS*.6),T1=Math.round(MASS*1.2),i,j;
 // Schatten am Boden (einmal vorgezeichnet)
 g.globalAlpha=.2;R(g,8,F-1,48,3,'#1f1a12');R(g,12,F+2,40,1,'#1f1a12');g.globalAlpha=1;
 // Zwei Pfosten, schief eingeschlagen, Kerben und Kreidestriche (Zählung der Heimkehrer, endet abrupt)
 [[6,0],[52,1]].forEach(function(p){var x=p[0];R(g,x,F-H,5,H,'#4a3424');R(g,x,F-H,2,H,'#6a5034');R(g,x+4,F-H,1,H,'#352517');for(j=8;j<H;j+=11)R(g,x+1,F-H+j,3,1,'#352517');R(g,x-1,F-3,7,3,'#3a2a1a')});
 for(i=0;i<6;i++)R(g,58,F-28+i*3-(i===4?1:0),1+(i===4?0:3),1,i===4?'#d8d0c0':'#e8e2d0');R(g,58,F-14,5,1,'#e8e2d0');   // Kreide: 5 Striche, einer quer
 // Querlatte unter der Tafel mit Kreideschrift „back by supper“ (Regel 10)
 R(g,4,F-T0+2,56,6,'#6d4c32');R(g,4,F-T0+2,56,1,'#9a7a50');R(g,4,F-T0+7,56,1,'#3a2a1a');
 g.font='bold 5px "AT3 Text",monospace';g.textAlign='center';g.textBaseline='top';g.fillStyle='#e8e2d0';g.fillText('back by supper*',32,F-T0+3,52);
 // Tafel: dunkler Rahmen, Bretter mit Fugen
 var ty=F-T1,th=T1-T0;R(g,3,ty,58,th+1,'#3a2616');R(g,5,ty+2,54,th-3,'#7a5c3a');
 for(j=ty+2;j<ty+th-1;j+=7){R(g,5,j,54,1,'#5b4330');for(i=0;i<54;i+=9)if(hash(i*3+j)>.6)R(g,5+i,j+3,3,1,'#6a5034')}
 // Zettel übereinander: ältere vergilbt, abgerissen, einer schief; rote Nägel, rote Kreuze (Preis gestrichen, Ziel „erledigt“)
 var Z=[[7,ty+3,15,13,'#cbbd94',0],[20,ty+2,13,11,'#e8dcb8',1],[32,ty+4,16,14,'#efe6cc',2],[46,ty+3,11,12,'#d6c8a2',3],[9,ty+15,14,12,'#e2d6b4',4],[24,ty+14,12,13,'#f3ead2',5],[38,ty+17,17,11,'#d0c29e',6]];
 Z.forEach(function(p,k){var x=p[0],y=p[1],w=p[2],h=p[3];R(g,x+1,y+1,w,h,'#2e2014');R(g,x,y,w,h,p[4]);
  if(k===3){for(i=0;i<w;i+=2)R(g,x+i,y+h-1-(hash(k*7+i)*4|0),2,4,'#7a5c3a')}   // unten abgerissen
  if(k===0){R(g,x,y,3,3,'#7a5c3a');R(g,x+w-2,y+h-3,2,3,'#7a5c3a')}            // vergilbt, Ecken weg
  for(var l=3;l<h-2;l+=2)R(g,x+2,y+l,Math.max(2,w-4-hash(k*9+l)*5),1,'#8a7a5c');R(g,x+(w>>1),y,1,1,'#b8402e')});
 R(g,33,ty+6,13,1,'#b8402e');R(g,33,ty+9,9,1,'#b8402e');                     // durchgestrichener Preis
 for(i=0;i<5;i++){R(g,25+i,ty+16+i,1,1,'#b8402e');R(g,29-i,ty+16+i,1,1,'#b8402e')}   // Kreuz: Auftrag erledigt (oder der Auftragnehmer)
 for(i=0;i<7;i++)if(i%2===0)R(g,40+i*2,ty+24-(i>>1),1,1,'#3a2a1a');R(g,53,ty+21,2,2,'#b8402e');   // Weg auf einer Skizze, Ziel rot
 R(g,47,ty+2,2,2,'#2a2a2a');R(g,46,ty+3,3,2,'#e8dcb8');                      // nur ein Fetzen am Nagel
 // Kopfbrett „OPPORTUNITIES!“ schief unter dem Dach
 R(g,1,ty-7,62,7,'#8a6a44');R(g,1,ty-7,62,1,'#b08c5c');R(g,1,ty-1,62,1,'#4a3424');R(g,3,ty-5,1,1,'#2a2a2a');R(g,59,ty-4,1,1,'#2a2a2a');
 g.font='bold 6px "AT3 Text",monospace';g.fillStyle='#3a2616';g.fillText('OPPORTUNITIES!',32,ty-7,58);
 // Brettdach, ausgefranst (Regel 23): ungleiche Brettenden, ein fehlendes Brett, Schattenreihe unter der Kante
 var dy=ty-16;R(g,0,dy+6,64,2,'#2e2014');
 for(i=0;i<64;i+=5){var lang=hash(i*1.7)*3|0,fehlt=i===35;if(fehlt){R(g,i,dy+1,5,1,'#4a3424');continue}
  R(g,i,dy-(hash(i)*2|0),5,6+Math.min(lang,1),i%10?'#6a4a2c':'#7a5a36');R(g,i,dy-(hash(i)*2|0),5,1,'#9a7a54');R(g,i+4,dy,1,6+Math.min(lang,1),'#4a3424')}
 // Fortgewehte Zettel am Boden
 R(g,14,F+1,5,2,'#d6c8a2');R(g,44,F,4,2,'#c8b890');R(g,45,F+2,2,1,'#8a7a5c')}

var B=L4.bild({id:'sl2-tafel',x:BX,y:BY,w:BW,h:BH,fy:T.fy,ebene:'sortiert',fuss:FUSS,male:maleTafel});
var RAND=L4.RAND||16,ZE=L4.ZELLE||8,SPERRE={x:BX-RAND,y:FUSS.y-ZE-8,w:BW+2*RAND,h:FUSS.h+ZE+12};   // wie die Häuser (SF0): seitlich RAND breiter, niemand steht knapp neben dem Fuß
L4.gehkarte.setze(SPERRE,2);
// Flacher Ort zum Antippen (keine Tür, kein Platzhalter, nicht im Wegnetz; Flächen werden zuletzt getroffen, das Tor davor)
function ortNamen(){var o=L4.ortVon('mission-board');if(!o||!TX)return;o.name=tx('ort.name');o.sub=tx('ort.sub');o.sign=tx('ort.sign')}
L4.ort({id:'mission-board',name:'Mission Board',sub:'Work for the expendable',sign:'Opportunities! Survival Not Included.',oeffne:null,flach:true,
 rect:{x:BX,y:BY+4,w:BW,h:FL-2},anker:{x:T.x,y:BY+2},tuer:{x:T.x,y:T.fy+14}});

// ── Missionsarten ──
function S(){return root.AT3SPIEL||null}
function lage(){var s=S(),b=s&&s.ludus4;try{return b&&b.missionLage?b.missionLage():null}catch(e){return null}}
function gladGrund(L){if(!L.glad)return{ja:false,warum:tx('warum.keineGlad')};if(!L.frei)return{ja:false,warum:tx('warum.alleWeg',{n:L.glad})};return{ja:true,warum:tx('jaGlad',{frei:L.frei,n:L.glad})}}
function grund(art,L){if(!L||!L.karte)return{ja:false,warum:tx('warum.karte')};if(L.aus&&L.aus[art])return{ja:false,warum:tx('warum.aus')};return null}
var ARTEN=[],AMAP={};
function art(d){if(!d||!d.id)return null;if(AMAP[d.id])ARTEN.splice(ARTEN.indexOf(AMAP[d.id]),1);AMAP[d.id]=d;ARTEN.push(d);return d}
function raub(id){var s=S(),b=s&&s.ludus4;return id==='raid-outpost'&&!!(b&&b.raub&&b.raub())}      // RZ4: aus Raid an Outpost wird Plunder (raubwahl.js)
function oeffneArt(id){return function(){var s=S(),b=s&&s.ludus4;return b&&b.mission?b.mission(id):Promise.resolve({ok:false,warum:'karte'})}}
[['raid-caravan','raids','glad'],['raid-outpost','raids','glad'],['raid-house','raids','glad'],
 ['catch-dogs','beasts','hunde'],['set-traps','beasts','hunde'],['hunt-beasts','beasts','glad'],
 ['foreign-arena','arenas','fa'],['visit-town','arenas','']].forEach(function(e){var id=e[0],was=e[2];
 art({id:id,gruppe:e[1],name:function(){return tx('arten.'+(raub(id)?'plunder':id)+'.name')},text:function(){return tx('arten.'+(raub(id)?'plunder':id)+'.text')},
  bereit:function(){var L=lage(),g=grund(id,L);if(g)return g;
   if(was==='glad')return gladGrund(L);
   if(was==='fa'){var a=gladGrund(L);if(!a.ja)return a;var F=L.fa||{};if(F.max&&F.zug>=F.max)return{ja:false,warum:tx('warum.faVoll',{n:F.zug})};return{ja:true,warum:tx('jaFa',{n:F.zug|0,max:F.max|0})}}
   if(was==='hunde'&&L.hunde!=null)return{ja:true,warum:tx('jaHunde',{n:L.hunde})};
   return{ja:true,warum:tx('ja')}},
  oeffne:oeffneArt(id)})});
// TF6 Search the Wilds: öffnet Rabies' Karren wie catch-dogs, fangbrett.js macht dort gleich das Brett auf (Merker L4MISSION.wild). Notausschalter ?tf6=0, ?tf=0
if(!(root.location&&/[?&]tf(6|3a?)?=0(?![0-9])/.test(root.location.search||'')))art({id:'search-wilds',gruppe:'beasts',name:function(){return tx('arten.search-wilds.name')},text:function(){return tx('arten.search-wilds.text')},
 bereit:function(){var L=lage(),g=grund('catch-dogs',L),G=S()&&S().glad;if(g)return g;if(G&&G.su&&G.su.trupp)return{ja:false,warum:tx('warum.suchtrupp')};if(!G||!G.zwinger)return{ja:false,warum:tx('warum.keinZwinger')};return gladGrund(L)},
 oeffne:function(){root.L4MISSION.wild=Date.now();return Promise.resolve(oeffneArt('catch-dogs')()).then(function(r){if(!r||!r.ok)root.L4MISSION.wild=0;return r})}});
// TK13 The Beast Fair: Quintus rät zum nächsten Tierturnier (../tierring/rat.js). Ohne die Datei (?tk13=0, ?tk=0) keine Zeile. Immer möglich: Ohne passendes Tier sagt die Seite, was fehlt
art({id:'beast-fair',gruppe:'turnier',get gruppenName(){return root.L4TIERTURNIER.gruppe()},still:true,zeigt:function(){var T=root.L4TIERTURNIER;return !!T&&T.da()},name:function(){return root.L4TIERTURNIER.name()},text:function(){return root.L4TIERTURNIER.text()},
 bereit:function(){return root.L4TIERTURNIER.lage()},oeffne:function(){return Promise.resolve({ok:root.L4TIERTURNIER.auf({von:'tafel'})})}});
// HR8 The Dog Races: Quintus rät zum nächsten Hunderennen (../rennen/rat.js), Zeile gleich nach The Beast Fair. Ohne die Datei (?hr8=0, ?hr=0) keine Zeile. Immer möglich: Ohne passenden Hund sagt die Seite, was fehlt
art({id:'dog-races',gruppe:'turnier',get gruppenName(){return root.L4HUNDERENNEN.gruppe()},still:true,zeigt:function(){var T=root.L4HUNDERENNEN;return !!T&&T.da()},name:function(){return root.L4HUNDERENNEN.name()},text:function(){return root.L4HUNDERENNEN.text()},
 bereit:function(){return root.L4HUNDERENNEN.lage()},oeffne:function(){return Promise.resolve({ok:root.L4HUNDERENNEN.auf({von:'tafel'})})}});
// WL11 Set an ambush: führt zur Straßenwahl auf der Weltkarte (wegkarte.js platzieren). Eine Bande zugleich. Notausschalter ?wl11=0, ?wl=0 (auch ohne WL3 oder WL6 keine Zeile)
function bande(){var s=S(),k=s&&typeof s.kern==='function'&&s.kern();return k&&k.zustand&&k.zustand.wegelager||null}
if(!(root.location&&/[?&]wl(3|6|11)?=0(?![0-9])/.test(root.location.search||'')))art({id:'set-ambush',gruppe:'raids',name:function(){return tx('arten.set-ambush.name')},text:function(){return tx('arten.set-ambush.text')},
 bereit:function(){var L=lage(),g=grund('set-ambush',L),W=root.AT3WEGKARTE,B=bande(),n=0;if(g)return g;if(!W||!W.bereit)return{ja:false,warum:tx('warum.karte')};if(B&&B.st)return{ja:false,warum:tx('warum.bande')};
  (B&&B.traeger||[]).forEach(function(q){n+=q.ids.length});return gladGrund(n?{glad:L.glad,frei:Math.max(0,L.frei-n)}:L)},
 oeffne:function(){var V=root.AT3VB,e=D&&D.getElementById('welt');if(!(V&&V.an)&&e&&e.scrollIntoView)e.scrollIntoView({block:'start'});return Promise.resolve({ok:!!root.AT3WEGKARTE.platzieren()})}});
// NA13 Night Work: öffnet das Buch aus NA8 (nachtbuch.js), losgeschickt geht es auf der Weltkarte weiter (nachtlauf.js NA12). Ein Trupp zugleich. Notausschalter ?na13=0, ?na=0 (auch ohne NA0, NA1, NA2, NA8, NA10 oder NA12 keine Zeile)
function hol(f,glob){return root[glob]?Promise.resolve(root[glob]):new Promise(function(ja,nein){var s=D.createElement('script'),v=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';s.src=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+'../'+f+(v?'?v='+v:'');s.onload=function(){ja(root[glob])};s.onerror=function(){nein(new Error(f))};D.head.appendChild(s)})}
if(!(root.location&&/[?&]na(0|1|2|8|10|12|13)?=0(?![0-9])/.test(root.location.search||'')))art({id:'night-work',gruppe:'raids',name:function(){return tx('arten.night-work.name')},text:function(){return tx('arten.night-work.text')},
 bereit:function(){var L=lage(),g=grund('night-work',L),s=S(),k=s&&typeof s.kern==='function'&&s.kern(),N=k&&k.zustand&&k.zustand.nacht,B=bande(),n=B&&B.st&&B.ids?B.ids.length:0;if(g)return g;if(!k||!root.AT3NACHTLAUF)return{ja:false,warum:tx('warum.karte')};
  if(N&&N.st)return{ja:false,warum:tx('warum.nachttrupp',{name:N.name||'?'})};(B&&B.traeger||[]).forEach(function(q){n+=q.ids.length});return gladGrund(n?{glad:L.glad,frei:Math.max(0,L.frei-n)}:L)},
 oeffne:function(){var s=S();return Promise.all([hol('herrscher.js','AT3HERRSCHER'),hol('stadtfigur.js','AT3STADTFIGUR').catch(function(){}),hol('nachtbuch.js','AT3NACHTBUCH')]).then(function(a){return a[2].spiel({kern:s.kern(),glad:function(){return s.glad}})}).then(function(w){if(!w)return{ok:false,warum:'zu'};
  var V=root.AT3VB,e=D.getElementById('welt');if(V&&V.an){if(V.ansicht!=='welt')V.zeige('welt')}else if(e&&e.scrollIntoView)e.scrollIntoView({block:'start'});return{ok:true,ziel:w}},function(e){if(root.console)console.warn('Night work:',e);throw e})}});
var GRUPPEN=['quintus','ziele','forderung','turnier','schulden','raids','beasts','arenas'];      // MA5: quintus = „Quintus Suggests“ (ludus/kampfzettel.js), MA4 hängt „What's On“ dazu; S6: ziele = drei kleine Ziele als Zettel, meldet ludus/ziele.js an; BO3: schulden = „The Debt Book“, meldet ludus/schuldenbuch.js an (gruppenName, knopf, still); AP12: forderung = Zettel einer fremden Schule, meldet ../herausforderung-ui.js an (zeigt() = nur, solange einer hängt); TK13, HR8: turnier = das nächste Tierturnier und das nächste Hunderennen

// ── Tafel-Ansicht in der Spielfeldkarte ──
var stat={tafel:0,go:0,baueMs:0,ereignisse:0},OFFEN=null;
function kartEl(){return D&&D.querySelector('#ludus4 .l4karte')}
function weltText(){var T2=root.L4TIPPEN&&root.L4TIPPEN.texte&&root.L4TIPPEN.texte();return T2&&T2.knopf&&T2.knopf.welt||'To the world map'}
function wert(f){return typeof f==='function'?f():f}
function tafel(id){var e=kartEl();if(!e)return false;var t0=root.performance?root.performance.now():0;id=id||'mission-board';var o=L4.ortVon(id)||L4.ortVon('mission-board');stat.tafel++;
 var h='<button class="l4zu" aria-label="Close">×</button><b>'+ESC(o.name)+'</b>'+(o.sub?' <span class="leise">· '+ESC(o.sub)+'</span>':'')+(o.sign?'<p class="l4schild">“'+ESC(o.sign)+'”</p>':'');
 if(o.id!=='mission-board')h+='<p class="l4m-kopf">'+ESC(tx('kopf','Mission Board'))+' · “'+ESC(tx('ort.sign','Opportunities! Survival Not Included.'))+'”</p>';
 h+='<div class="l4m-liste">';
 GRUPPEN.forEach(function(gr){var L=ARTEN.filter(function(a){return a.gruppe===gr&&(!a.zeigt||a.zeigt())});if(!L.length)return;h+='<h4 class="l4m-gruppe">'+ESC(L[0].gruppenName||tx('gruppen.'+gr,gr))+'</h4>';
  L.forEach(function(a){var b;try{b=a.bereit()||{ja:false}}catch(x){b={ja:false,warum:String(x&&x.message||x)}}
   h+='<div class="l4m-zeile" data-l4m-art="'+ESC(a.id)+'"><div class="l4m-text"><b>'+ESC(wert(a.name))+'</b><br><span class="leise">'+ESC(wert(a.text))+'</span><br><span class="'+(b.ja&&!b.rot?'l4m-ja':'l4m-nein')+'">'+ESC(b.warum||'')+'</span></div>'+
    '<button class="knopf klein l4m-go" data-l4m="'+ESC(a.id)+'"'+(b.ja?'':' disabled')+'>'+ESC(a.knopf||tx('go','Go'))+'</button></div>'})});
 h+='</div><p class="leise l4m-kreide">'+ESC(tx('kreide',''))+'</p><p><button class="knopf klein l4welt">'+ESC(weltText())+'</button></p>';
 e.innerHTML=h;e.hidden=false;e.dataset.id=o.id;OFFEN=o.id;klickAn();
 if(root.L4TIPPEN&&root.L4TIPPEN.leuchten&&!o.flach)try{root.L4TIPPEN.leuchten(o.id)}catch(x){}
 if(t0)stat.baueMs=root.performance.now()-t0;return true}
var KLICK=false;
function klickAn(){var e=kartEl();if(KLICK||!e)return;KLICK=true;e.addEventListener('click',function(ev){var b=ev.target&&ev.target.closest?ev.target.closest('[data-l4m]'):null;if(!b||b.disabled)return;go(b.dataset.l4m)})}
function go(id){var a=AMAP[id];if(!a)return Promise.resolve({ok:false,warum:'art'});var b=a.bereit();if(!b||!b.ja)return Promise.resolve({ok:false,warum:b&&b.warum});stat.go++;
 if(L4.karteZu)L4.karteZu();OFFEN=null;if(!a.still)L4.zeige('mission-board',tx('unterwegs.los','Off you go.'),{ms:2500});
 var p;try{p=a.oeffne()}catch(x){p=Promise.reject(x)}return Promise.resolve(p).catch(function(x){return{ok:false,warum:String(x&&x.message||x)}})}
function zu(){var e=kartEl();if(e&&OFFEN&&e.dataset.id===OFFEN&&L4.karteZu)L4.karteZu();OFFEN=null}

// Antippen von Tor oder Tafel: vor tippen.js (capture), dann wie SF8 als übernommen markiert
function beiTap(e){var id=e.detail&&e.detail.id;if(!id||e.defaultPrevented)return;if(id!=='gate'&&id!=='mission-board'){OFFEN=null;return}
 if(e.preventDefault)e.preventDefault();tafel(id)}
if(root.addEventListener)root.addEventListener('ludus4:tap',beiTap,true);

// ── at3:mission aus den vorhandenen Zügen (glad.ang Angriffe/Überfälle, glad.fa fremde Arena, glad.hz Hundehatz), einmal je Sekunde ──
var ZUEGE=null;
function artVon(quelle,t){if(quelle==='f')return'foreign-arena';if(quelle==='h')return'dog-hatz';var a=t.ziel&&t.ziel.art;return a==='karawane'?'raid-caravan':a==='aussenposten'?'raid-outpost':'raid-house'}
function melde(d){stat.ereignisse++;var ev;try{ev=new root.CustomEvent('at3:mission',{detail:d})}catch(x){ev={type:'at3:mission',detail:d}}if(root.dispatchEvent)root.dispatchEvent(ev)}
function pruefen(){if(D&&D.hidden)return;var s=S(),G=s&&s.glad;if(!G)return;var neu={};
 [['a',G.ang],['f',G.fa],['h',G.hz]].forEach(function(q){var Z=q[1]&&q[1].zug;if(!Z)return;Z.forEach(function(t){var k=q[0]+t.q;
  neu[k]={art:artVon(q[0],t),q:t.q,ids:q[0]==='h'?(t.hunde||[]).map(function(x){return x[0]}):(t.ids||[]).slice(),fang:t.fang|0,beute:t.erg||null,ziel:t.ziel&&t.ziel.name||t.ort||''}})});
 var erst=!ZUEGE,k;
 for(k in neu)if(!ZUEGE||!ZUEGE[k])melde({art:neu[k].art,phase:'aus',ids:neu[k].ids,fang:neu[k].fang,beute:null,q:neu[k].q,ziel:neu[k].ziel,schon:erst});
 if(ZUEGE)for(k in ZUEGE)if(!neu[k])melde({art:ZUEGE[k].art,phase:'heim',ids:ZUEGE[k].ids,fang:ZUEGE[k].fang,beute:ZUEGE[k].beute,q:ZUEGE[k].q,ziel:ZUEGE[k].ziel});
 ZUEGE=neu}
var UHR=root.setInterval?root.setInterval(pruefen,1000):0;

// ── Stil (eigene kleine Regeln, Farben aus spiel.css; ludus.css bleibt bei SF0) ──
if(D&&D.head&&!D.getElementById('sl2Css')){var st=D.createElement('style');st.id='sl2Css';
 st.textContent='#ludus4 .l4karte:not([hidden]):has(.l4m-liste){display:flex;flex-direction:column;max-height:calc(100% - 22px);box-sizing:border-box}#ludus4 .l4karte:has(.l4m-liste)>p{margin:4px 0}'+
  '#ludus4 .l4m-liste{flex:1 1 auto;min-height:0;max-height:52vh;overflow:auto;margin:2px 0;padding-right:2px}#ludus4 .l4m-text{font-size:16px;line-height:1.15}#ludus4 .l4m-gruppe{margin:8px 0 2px;font:inherit;font-size:20px;color:var(--blut);border-bottom:1px dotted var(--rand)}'+
  '#ludus4 .l4m-zeile{display:flex;align-items:center;gap:8px;padding:4px 0;border-bottom:1px dotted var(--papier2)}#ludus4 .l4m-text{flex:1;min-width:0}#ludus4 .l4m-text b{font-weight:normal;color:var(--blut)}#ludus4 .l4m-text .leise{margin:0}'+
  '#ludus4 .l4m-ja{color:var(--gut)}#ludus4 .l4m-nein{color:var(--blut)}#ludus4 .l4m-go{min-width:56px}#ludus4 .l4m-go[disabled]{opacity:.45;cursor:default}#ludus4 .l4m-kopf{margin:4px 0;color:var(--tinte2)}#ludus4 .l4m-kreide{font-style:italic}';
 D.head.appendChild(st)}

laden();
root.L4MISSION={art:art,arten:function(){return ARTEN.slice()},tafel:tafel,zu:zu,go:go,offen:function(){return OFFEN},lage:lage,pruefen:pruefen,
 sperre:SPERRE,bild:{id:'sl2-tafel',x:BX,y:BY,w:BW,h:BH,fy:T.fy,fuss:FUSS,pfosten:Math.round(MASS*1.3),tafelAb:Math.round(MASS*.6)},texte:function(j){if(j){TX=j;ortNamen()}return TX},stat:stat};
})(typeof self!=='undefined'?self:this);
