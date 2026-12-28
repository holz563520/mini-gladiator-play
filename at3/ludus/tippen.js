// WAS DIE DATEI TUT: Spielfeld 4.0, Schritt SF8 (SPIELFELD_FAHRPLAN.md): Antippen und Tutorial-Anker im eigenen Ludus. Gebäude leuchten beim Antippen kurz auf
// (ihr eigenes vorgezeichnetes Bild noch einmal aufgehellt, in derselben Ebene direkt über dem Gebäudeteil, also nie über Figuren davor), die Karte zeigt Namensschild,
// Schildspruch und öffnet die passende AT3-Ansicht (Sklavenmarkt, Medicus, Waren/Waffenkammer, Weltkarte, Gladiatorenliste) oder die Namenskarte mit Spruch.
// Abgänge über L4.unten(id) (Ereignis ludus4:unten). Tutorial-Schnittstelle: L4.fokus, L4.anker, L4.zeige(id|{x,y}, text, {ms}) (Sprechblase am Anker, einmal
// vorgezeichnet), L4.sperre(ids|null) (nur bestimmte Orte und Figuren antippbar). Alle Texte englisch in sprache/ludus-en.json. Notausschalter ?sf8=0.
// Leistung: je Bild nichts, solange nichts leuchtet; Aufleuchten 0,6 s als Leben mit 30 Bildern je Sekunde (nur drawImage, keine Objekte je Bild).
(function(root){
'use strict';
var L4=root.L4;if(!L4)return;
if(root.location&&/[?&]sf8=0\b/.test(root.location.search||''))return;
var D=root.document,MASS=L4.MASS||52,DAUER=.6;
var jetzt=root.performance&&root.performance.now?function(){return root.performance.now()}:function(){return Date.now()};
var TX=null,SPERRE=null,stat={glanz:0,karten:0,blasen:0};
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function tx(pfad,ers){var o=TX;pfad.split('.').forEach(function(k){o=o&&o[k]});return o==null?ers||'':o}
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(m,k){return o[k]!=null?o[k]:m})}

// Welches 1.0-Tutorial kommt später an welches Gebäude (eigener Fahrplan nach SF9, steht auch in SPIELFELD_FAHRPLAN.md)
var TUTORIALS=[
 {ort:'gate',datei:'outside.js',was:'outside world, first mission'},
 {ort:'slave-market',datei:'trader.js',was:'buying gladiators'},
 {ort:'forge',datei:'forge-intro.js',was:'meeting the smith, forging'},
 {ort:'forge',datei:'smith-wrath.js',was:'vagrants demand free weapons'},
 {ort:'hall-of-dead',datei:'hall.js',was:'managing the dead (story tutorial)'},
 {ort:'beastrium',datei:'beast-crypt.js',was:'crypt of fallen beasts',unten:true},
 {ort:'beastrium',datei:'lion.js',was:'the lion chapter'},
 {ort:'bowyer',datei:'bogner.js',was:'Orontes and ranged weapons'},
 {ort:'bowyer',datei:'archer-plot.js',was:'arrow in the back of the head'},
 {ort:'training-cellar',datei:'box-game.js',was:'boxing'},
 {ort:'training-cellar',datei:'practice-yard.js',was:'sparring'},
 {ort:'medicus',datei:'medic.js',was:'the Medicus chapter'},
 {ort:'medicus',datei:'doktor.js',was:'the Doctor chapter'},
 {ort:'troop-yard',datei:'aufstellung-game.js',was:'formation before a fight'},
 {ort:'ludus',datei:'lesson.js',was:'the lanista’s most expensive lesson'},
 {ort:'chicken-woman',datei:'huehnerschule.js',was:'the chicken school of horror'}];

// ── Texte laden (relativ zu diesem Skript: ../sprache/ludus-en.json). Bis sie da sind, zeigt der Kern seine eigene Namenskarte. ──
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'';
function laden(){if(!SKRIPT||!root.fetch)return;var basis=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),v=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
 root.fetch(basis+'../sprache/ludus-en.json'+(v?'?v='+v:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j}).catch(function(e){if(root.console)console.warn('SF8 texts:',e)})}

// ── Aufleuchten: alle Bilder eines Orts (b.ort, Schichten id-sN, Platzhalter ph-id) werden als Leben in ihrer eigenen Ebene noch einmal aufgehellt ──
function teileVon(id){var B=L4.bilder(),a=[],stamm=[id+'-'],i,b;
 for(i=0;i<B.length;i++){b=B[i];if(b.ort===id||b.id==='ph-'+id){a.push(b);stamm.push(b.id+'-')}}
 for(i=0;i<B.length;i++){b=B[i];if(a.indexOf(b)>=0)continue;for(var k=0;k<stamm.length;k++)if(b.id.indexOf(stamm[k])===0){a.push(b);break}}   // Schichten und Teile: id-s1, id-vorn, id-tisch …
 return a}
var GLANZ=[],glanzUhr=0;
function glanzWeg(){clearTimeout(glanzUhr);for(var i=0;i<GLANZ.length;i++)L4.entferne(GLANZ[i]);GLANZ.length=0}
function leuchten(id){glanzWeg();var o=L4.ortVon(id);if(!o||o.flach)return 0;var t0=jetzt()/1000,T=teileVon(id),n=0;
 T.forEach(function(b){if(!b.img||b.ebene==='boden')return;var lid='sf8-glanz-'+n++;GLANZ.push(lid);
  L4.leben({id:lid,rect:{x:b.x,y:b.y,w:b.w,h:b.h},fy:b.fy,ebene:b.ebene==='sortiert'?'sortiert':'oben',fps:30,male:function(g,t){var a=t-t0;if(a<0||a>DAUER)return;
   var k=a<.12?a/.12:1-(a-.12)/(DAUER-.12);g.globalCompositeOperation='lighter';g.globalAlpha=.32*k;g.drawImage(b.img,b.x,b.y,b.w,b.h);g.globalAlpha=1;g.globalCompositeOperation='source-over'}})});
 if(n){stat.glanz++;glanzUhr=setTimeout(glanzWeg,DAUER*1000+80)}return n}

// ── Was ein Ort öffnet: im Feld (Liste, Händler) oder als Knopf zur vorhandenen AT3-Ansicht; sonst nur die Namenskarte ──
function S(){return root.AT3SPIEL||null}
function brueke(){var s=S();return s&&s.ludus4||null}
function el(id){return D&&D.getElementById(id)}
function haendler(){var N=root.L4NPC;if(!N||!N.personen)return null;var L=N.personen();for(var i=0;i<L.length;i++){var p=L[i];if(p&&p.spec&&p.spec.rolle==='haendler'&&p.fig&&p.fig.tippen)return p}return null}
function lager(){var G=root.AT3LAGER;return G&&!G.AUS&&G.bereit&&G.bereit()?G:null}   // LB3 (lagerhaus.js)
function warenDa(){var k=el('warenKnopf');return !!(k&&!k.disabled)}
var OEFFNE={
 kauf:function(){var p=haendler();if(p)return{knopf:'kauf',tun:function(){p.fig.tippen(p.fig)}};var B=brueke();return B&&B.markt?{knopf:'kauf',tun:function(){B.markt();zeigeAT3('karte')}}:null},   // Händler im Feld: Kandidatenkarte von npc.js an Ort und Stelle
 heilung:function(){var B=brueke();return B&&B.medicus?{knopf:'heilung',tun:function(){B.medicus();zeigeAT3('karte')}}:null},
 waren:function(){var G=lager();if(G)return{knopf:'lager',text:G.t('knopf.lager'),tun:function(){G.zeige('lager')}};return warenDa()?{knopf:'waren',tun:waren}:null},   // LB3: Lagerhaus aus Überfällen
 verkauf:function(){var G=lager();return G?{knopf:'verkauf',text:G.t('knopf.verkauf'),tun:function(){G.zeige('stand')}}:null},   // LB3: Marktstand verkauft aus dem Lager
 ausruestung:function(){var G=root.L4SCHMIEDLADEN;if(G&&G.bereit())return{knopf:'ausruestung',text:G.knopfText(),tun:function(){G.zeige({sofort:true})}};return warenDa()?{knopf:'ausruestung',tun:waren}:null},   // WS5: Laden des Schmieds (schmiede-laden.js)
 waffenkammer:function(){var L=root.AT3WAFFENLISTE;if(L&&L.bereit())return{knopf:'waffenkammer',tun:L.zeige};return warenDa()?{knopf:'waffenkammer',tun:waren}:null},   // WK4: Listen aller Stücke (waffenliste.js)
 tierschau:function(){var A=root.L4ALBUM;return A&&A.bereit()?{knopf:'album',text:A.t('knopf'),tun:function(){A.auf()}}:null},   // CE4: Liste „Cage 'Em All“ (tieralbum-ui.js)
 welt:function(){return el('welt')?{knopf:'welt',klasse:'l4welt'}:null},
 gladiatoren:function(){return{liste:true}},
 haehne:function(){var N=root.L4NPC,w=N&&N.wagen&&N.wagen();return w&&w.fig&&w.fig.tippen?{knopf:'haehne',tun:function(){L4.fokus({x:w.x,y:w.fy-30});w.fig.tippen(w.fig)}}:null}};   // npc.js übernimmt das Antippen sonst selbst
function waren(){var k=el('warenKnopf'),l=el('warenLeiste');if(k&&l&&l.hidden&&!k.disabled)k.click();zeigeAT3('warenLeiste')}
function zeigeAT3(id){var e=el(id);if(e&&e.scrollIntoView)try{e.scrollIntoView({block:'center',behavior:'smooth'})}catch(x){e.scrollIntoView()}}
function oeffner(id){var o=L4.ortVon(id);if(!o||!o.oeffne||!OEFFNE[o.oeffne])return null;try{return OEFFNE[o.oeffne]()}catch(e){return null}}

// ── Gladiatorenliste (Kaserne, Ludus): aus den Figuren von SF5, Gesundheit aus dem AT3-Spielstand ──
function gladiatoren(){var L=root.L4LEUTE&&root.L4LEUTE.liste?root.L4LEUTE.liste():[],G=S()&&S().glad,per=G&&G.per||{},a=[];
 L.forEach(function(f){var z=per[f.id]||{};a.push({id:f.id,name:f.name,x:f.x,fy:f.fy,hp:z.hp,ruht:z.ruht})});
 if(!a.length)for(var id in per){var z=per[id];if(z)a.push({id:+id,name:z.name||('#'+id),hp:z.hp,ruht:z.ruht})}
 a.sort(function(p,q){return String(p.name)<String(q.name)?-1:1});return a}
function listeHtml(id){var a=gladiatoren(),GM=root.AT3MEN;if(GM&&GM.da()&&a.length){AKTIV.m={tun:function(){GM.auf({heim:function(){karte(id,false)}})}};var F=id==='ludus'&&root.AT3SCOUTSEITE;if(F&&F.da())AKTIV.f={tun:function(){F.auf({heim:function(){karte(id,false)}})}};      // TS5: Ask Fabian (scout.js)
 return GM.knopf(a.length,'data-sf8="m"')+(AKTIV.f?F.knopf('data-sf8="f"'):'')}      // GM6: The Men (men.js) statt der Namensliste
 if(a.length&&root.AT3GM8&&root.AT3GM8.warte(function(){var e=kartEl();if(e&&!e.hidden&&e.dataset.id===id)karte(id,false)}))return '<p class="leise">…</p>';      // GM8: das Menü lädt noch
 if(!a.length)return '<p class="leise">'+ESC(tx('gladiatoren.leer'))+'</p>';
 var h='<p class="leise">'+ESC(a.length===1?tx('gladiatoren.kopf1'):fuell(tx('gladiatoren.kopf'),{n:a.length}))+' '+ESC(tx('gladiatoren.tippen'))+'</p><div class="sf8liste">';
 a.forEach(function(p){h+='<button class="sf8gl" data-sf8gl="'+ESC(p.id)+'"><span>'+ESC(p.name)+'</span><span class="leise">'+(p.hp!=null?ESC(fuell(tx('gladiatoren.hp'),{p:Math.round(p.hp)})):'')+(p.ruht?' · '+ESC(tx('gladiatoren.liegt')):'')+'</span></button>'});
 return h+'</div>'}
function zumGladiator(id){var L=root.L4LEUTE;if(!L||!L.liste)return;var f=L.liste().filter(function(x){return String(x.id)===String(id)})[0];if(!f)return;
 L4.fokus({x:f.x,y:f.fy-MASS/2});if(L.karte)L.karte(f.id)}

// ── Karte ──
function kartEl(){return D&&D.querySelector('#ludus4 .l4karte')}
var KLICK=false;
function klickAn(){var e=kartEl();if(KLICK||!e)return;KLICK=true;e.addEventListener('click',function(ev){var b=ev.target&&ev.target.closest?ev.target.closest('[data-sf8],[data-sf8gl]'):null;if(!b)return;
 if(b.dataset.sf8gl!=null){zumGladiator(b.dataset.sf8gl);return}var z=AKTIV[b.dataset.sf8];if(z&&z.tun)z.tun()})}
var AKTIV={};
function karte(id,unten){var e=kartEl(),o=L4.ortVon(id);if(!e||!o||!TX)return false;klickAn();AKTIV={};stat.karten++;
 var T=tx('orte.'+id)||{},z=unten?null:oeffner(id),h='<button class="l4zu" aria-label="Close">×</button><b>'+ESC(o.name)+'</b>'+(o.sub?'<br><span class="leise">'+ESC(o.sub)+'</span>':'')+
  (o.sign?'<p class="l4schild">“'+ESC(o.sign)+'”</p>':'')+(o.tafel?'<p class="l4tafel">'+ESC(o.tafel)+'</p>':'');
 if(unten)h+='<p class="leise">'+ESC(T.unten||tx('untenZu','The way down is still boarded up.'))+'</p>';
 else if(z&&z.liste)h+=listeHtml(id);
 else{var zeile=z?T.offen:(o.oeffne&&tx('zu.'+o.oeffne))||T.bald;if(zeile)h+='<p class="leise">'+ESC(zeile)+'</p>'}   // offen: Ansicht da; sonst Grund oder Spruch
 var kn='';if(z&&z.knopf){AKTIV.a=z;kn+='<button class="knopf klein '+(z.klasse||'')+'"'+(z.klasse?'':' data-sf8="a"')+'>'+ESC(z.text||tx('knopf.'+z.knopf))+'</button> '}
 if(o.unten&&!unten)kn+='<button class="knopf klein l4unten">'+ESC(T.hinein||tx('knopf.unten'))+'</button>';
 var tu=root.L4TUT&&root.L4TUT.fuer(id);if(tu&&!unten){AKTIV.t={tun:function(){root.L4TUT.erklaere(id)}};kn+=' <button class="knopf klein" data-sf8="t">'+ESC(tx('tutorial.erklaeren','Explain this place'))+'</button>'}      // VB7 (tutorial.js)
 if(kn)h+='<p>'+kn+'</p>';
 e.innerHTML=h;e.hidden=false;e.dataset.id=id;return true}
function karteText(text){var e=kartEl();if(!e)return;e.innerHTML='<button class="l4zu" aria-label="Close">×</button><p class="leise">'+ESC(text)+'</p>';e.hidden=false;e.dataset.id=''}

// ── Antippen und Abgänge (Ereignisse aus kern.js; andere Schritte, z. B. npc.js für die Hühnerfrau, können vorher übernehmen) ──
function beiTap(e){var id=e.detail&&e.detail.id,eig=id&&L4.ortVon&&L4.ortVon(id);if(eig&&eig.tippen){if(e.preventDefault)e.preventDefault();eig.tippen();return}      // BD8: Ort mit eigener Antwort (der Topf des Barden)
 if(!id||e.defaultPrevented||!TX)return;
 if(e.preventDefault)e.preventDefault();leuchten(id);karte(id,false);if(id==='forge'&&root.L4SCHMIEDLADEN)root.L4SCHMIEDLADEN.zeige()}      // WS5: die Schmiede öffnet gleich den Laden, die Karte liegt darunter
function beiUnten(e){var id=e.detail&&e.detail.id;if(!id||e.defaultPrevented||!TX)return;if(e.preventDefault)e.preventDefault();leuchten(id);
 var o=L4.ortVon(id),z=null;if(o&&o.unten){if(id==='barracks')z={liste:true};else if(id==='armoury')z=OEFFNE.waffenkammer()}
 if(z&&z.liste){karte(id,false);return}
 if(z&&z.tun){z.tun();karte(id,true);return}
 karte(id,true)}

// ── Sperre für geführte Tutorials: nur diese Orte und Figuren antippbar ──
var trefferAlt=L4.treffer;
L4.treffer=function(x,y){var t=trefferAlt(x,y),mk=root.L4MALERKARTE,fk=root.L4FUNDKARTE;if(mk)t=mk.treffer(x,y,t)||t;if(fk)t=fk.treffer(x,y,t)||t;if(!SPERRE||!t)return t;var id=t.ort?t.ort.id:t.figur.id;if(SPERRE.has(id))return t;
 if(!root.L4TUT||!root.L4TUT.laeuft())setTimeout(function(){karteText(tx('gesperrt','Not now.'))},0);return null};
L4.sperre=function(ids){SPERRE=ids&&ids.length?new Set(ids):null;return SPERRE?Array.from(SPERRE):null};

// MV12: opt.breit = Zeilenbreite, opt.bei = Stelle der Spitze von links (0 bis 1, sonst Mitte), damit zwei Leute nebeneinander reden können
// ── Sprechblasen am Anker (L4.zeige): einmal vorgezeichnet je Aufruf, gezeichnet als stilles Leben (2 Bilder je Sekunde) über allem ──
var BLASEN={},bn=0;
function blaseBacken(text,breit,bei){var S2=3,c=L4._leinwand?L4._leinwand(10,10):D.createElement('canvas'),g=c.getContext('2d'),F=11;g.font=(F*S2)+'px "AT3 Text",monospace';
 var w=String(text).split(/\s+/),zl=[''];for(var k=0;k<w.length;k++){var v=zl[zl.length-1]?zl[zl.length-1]+' '+w[k]:w[k];if(g.measureText(v).width>(breit||190)*S2&&zl[zl.length-1])zl.push(w[k]);else zl[zl.length-1]=v}
 zl=zl.slice(0,5);var mx=0;for(k=0;k<zl.length;k++)mx=Math.max(mx,g.measureText(zl[k]).width);
 var bw=Math.ceil(mx/S2)+14,bh=zl.length*(F+2)+10,sp=7;c.width=bw*S2;c.height=(bh+sp)*S2;g=c.getContext('2d');g.imageSmoothingEnabled=false;
 g.fillStyle='#3a2616';g.fillRect(S2,0,(bw-2)*S2,bh*S2);g.fillRect(0,S2,bw*S2,(bh-2)*S2);g.fillStyle='#f3e2b8';g.fillRect(2*S2,S2,(bw-4)*S2,(bh-2)*S2);g.fillRect(S2,2*S2,(bw-2)*S2,(bh-4)*S2);
 var tx2=bei==null?Math.round(bw/2):Math.max(sp+3,Math.min(bw-sp-3,Math.round(bw*bei)));for(var s=0;s<sp;s++){var hb=Math.max(1,sp-s-1);g.fillStyle='#3a2616';g.fillRect((tx2-hb-1)*S2,(bh-1+s)*S2,(2*hb+2)*S2,S2);if(hb>1){g.fillStyle='#f3e2b8';g.fillRect((tx2-hb+1)*S2,(bh-1+s)*S2,(2*hb-2)*S2,S2)}}
 g.fillStyle='#2a1a10';g.font=(F*S2)+'px "AT3 Text",monospace';g.textBaseline='top';g.textAlign='left';for(k=0;k<zl.length;k++)g.fillText(zl[k],7*S2,(5+k*(F+2))*S2);
 return{c:c,w:bw,h:bh+sp,tx:tx2}}
// SPR3b (SPRECHBLASEN_FAHRPLAN.md): Alle Rufe über L4.zeige stehen als L4BLASE (sprechblase.js) über dem Feld. Die Stelle der Aufrufer liegt knapp über dem Scheitel, bei Häusern (Name statt Stelle) am Anker.
// opt.wer = Sprecher für L4BLASE.sag (Funktion oder 'figur:<id>', dann hängt der Zipfel an der Figur, SPR3c), opt.ton = Tonlage. breit und bei gelten nur für die alte Blase. Notausschalter ?spr3b=0, ?spr=0
var SPR3B=!/[?&]spr(3b)?=0(?![0-9])/.test(root.location&&root.location.search||''),NEU={},LUFT=8;
// SPR3c: Wer beim Reden läuft, gibt L4.zeige opt.wer=L4.sprecher(o,wo): o = der Sprecher (dasselbe Objekt = derselbe Mund, ein neuer Satz löst seinen alten ab), wo() → Stelle knapp über dem Scheitel wie bei L4.zeige, in jedem Bild gelesen
// (null oder weit draußen geparkt = er ist weg, die Blase blendet aus). Statt o auch 'figur:<id>' (Kopfhöhe aus f.kopf). Notausschalter ?spr3c=0: alle Rufe bleiben an ihrer Stelle, die Paare haben die alte Blase
var SPR3C=!/[?&]spr(3c)?=0(?![0-9])/.test(root.location&&root.location.search||''),MUND=new WeakMap();
L4.sprecher=function(o,wo){if(!SPR3C||!o)return undefined;if(typeof o==='string')return o;var m=MUND.get(o);if(!m){m=function(){var p=m.wo(o);return p&&p.x>-5000?{x:Math.round(p.x),y:Math.round(p.y)+LUFT}:null};MUND.set(o,m)}m.wo=wo;return m};
function neuWeg(k){if(NEU[k]){NEU[k].h.zu();delete NEU[k]}}
function neuZeige(wo,text,opt){var k;if(wo==null){for(k in NEU)neuWeg(k);return true}for(k in NEU)if(!NEU[k].h.lebt)delete NEU[k];
 var haus=typeof wo==='string',key=haus?wo:'p'+Math.round(wo.x)+','+Math.round(wo.y);neuWeg(key);if(!text)return true;var a=haus?L4.anker(wo):wo;if(!a)return false;
 if(!(root.L4TUT&&root.L4TUT.still&&root.L4TUT.still())){var h=root.L4BLASE.sag(opt.wer||(haus?{x:a.x,y:a.y,rx:0,ry:0}:{x:a.x,y:a.y+LUFT}),text,{ms:opt.ms>0?opt.ms:0,ton:opt.ton,wo:L4,ruf:true});if(h){NEU[key]={h:h,text:text,x:a.x,y:a.y};stat.blasen++}}      // SPR3a: im Tutorial redet nur die Blase dort
 if(opt.fokus)L4.fokus(wo,opt.zoom);return true}
L4.zeige=function(wo,text,opt){opt=opt||{};if(SPR3B&&root.L4BLASE)return neuZeige(wo,text,opt);
 if(wo==null){Object.keys(BLASEN).forEach(function(k){L4.entferne(BLASEN[k].lid);clearTimeout(BLASEN[k].uhr)});BLASEN={};return true}
 var key=typeof wo==='string'?wo:'p'+Math.round(wo.x)+','+Math.round(wo.y),alt=BLASEN[key];if(alt){L4.entferne(alt.lid);clearTimeout(alt.uhr);delete BLASEN[key]}
 if(!text)return true;var a=typeof wo==='string'?L4.anker(wo):wo;if(!a)return false;
 var B=blaseBacken(text,opt.breit,opt.bei),x=Math.max(2,Math.min(L4.W-B.w-2,Math.round(a.x-(opt.bei==null?B.w/2:B.tx)))),y=Math.max(2,Math.round(a.y-B.h)),r={x:x,y:y,w:B.w,h:B.h},lid='sf8-blase-'+(bn++);
 L4.leben({id:lid,rect:r,ebene:'oben',fps:2,male:function(g){if(root.L4TUT&&root.L4TUT.still&&root.L4TUT.still())return;g.drawImage(B.c,r.x,r.y,r.w,r.h)}});stat.blasen++;      // SPR3a: im Tutorial redet nur die Blase dort
 var o={lid:lid,rect:r,text:text,uhr:0};BLASEN[key]=o;if(opt.ms>0)o.uhr=setTimeout(function(){if(BLASEN[key]===o){L4.entferne(lid);delete BLASEN[key]}},opt.ms);
 if(opt.fokus)L4.fokus(typeof wo==='string'?wo:wo,opt.zoom);return true};

// ── Stil der Liste (eigene Datei, ludus.css bleibt bei SF0) ──
if(D&&D.head&&!D.getElementById('sf8Css')){var st=D.createElement('style');st.id='sf8Css';
 st.textContent='#ludus4 .sf8liste{max-height:34vh;overflow:auto;margin:4px 0}#ludus4 .sf8gl{display:flex;justify-content:space-between;gap:8px;width:100%;font:inherit;text-align:left;background:none;border:0;border-bottom:1px dotted var(--rand);color:var(--tinte);padding:6px 2px;min-height:36px;cursor:pointer}#ludus4 .sf8gl:hover{background:var(--papier2)}';
 D.head.appendChild(st)}

// ── UG5a (UNTERGRUND_FAHRPLAN.md): Klassenwahl auf der Gladiatorkarte (../klassenwahl.js, erst beim ersten Antippen eines Gladiators geladen). Notausschalter ?ug5a=0, ?ug=0 ──
var KLW=null,KLW_AUS=/[?&](ug5a|ug)=0\b/.test(root.location&&root.location.search||'');
function klassenwahl(){if(root.AT3KLASSE)return Promise.resolve(root.AT3KLASSE);return KLW||(KLW=new Promise(function(ok,no){var s=D.createElement('script'),v=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1];
 s.src=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+'../klassenwahl.js'+(v?'?v='+v:'');s.onload=function(){ok(root.AT3KLASSE)};s.onerror=function(){KLW=null;s.remove();no(new Error('klassenwahl.js'))};D.head.appendChild(s)}))}
// ── UG5b: Zeile „Training“ darunter (../ludus/einteilung.js, erst beim ersten Antippen eines Gladiators oder eines Bereichs unten geladen). Notausschalter ?ug5b=0, ?ug=0 ──
var TRN=null,TRN_AUS=/[?&](ug5b|ug)=0\b/.test(root.location&&root.location.search||'');
function einteilung(){if(TRN_AUS)return Promise.resolve(null);if(root.L4EINTEILUNG)return Promise.resolve(root.L4EINTEILUNG);return TRN||(TRN=new Promise(function(ok,no){var s=D.createElement('script'),v=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1];
 s.src=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+'einteilung.js'+(v?'?v='+v:'');s.onload=function(){ok(root.L4EINTEILUNG)};s.onerror=function(){TRN=null;s.remove();no(new Error('einteilung.js'))};D.head.appendChild(s)}))}
// ── NA5: Zeile „After dark“ mit den vier Nachtfähigkeiten (nachtlernen.js im Weltkern, Frage nachtkoennen). Zu: die beste mit Einschätzung; auf: alle vier. Notausschalter ?na5=0, ?na=0 ──
var NAK=null,NAK_AUS=/[?&]na5?=0(?![0-9])/.test(root.location&&root.location.search||'');
function nachtTexte(){return NAK||(NAK=root.fetch(SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+'../sprache/nachtlernen-en.json'+((SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]?'?v='+SKRIPT.match(/[?&]v=([^&#]+)/)[1]:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).catch(function(x){NAK=null;throw x}))}
function nachtZeile(id,karte){var K=S()&&S().kern&&S().kern();if(NAK_AUS||!karte||!K||!K.glaDaten)return;return Promise.all([nachtTexte(),K.glaDaten({nachtkoennen:{pid:id}})]).then(function(L){var T=L[0],k=L[1];
  if(!k||karte.hidden||!root.L4LEUTE||root.L4LEUTE.mess.karte!==id||karte.dataset.id!==''||karte.querySelector('.nak')||!karte.querySelector('p'))return;
  if(!D.getElementById('na5Css')){var c=D.createElement('style');c.id='na5Css';c.textContent='#ludus4 .nak{border-top:1px dotted var(--rand);margin-top:6px;padding-top:4px}#ludus4 .nakz{display:flex;justify-content:space-between;align-items:center;gap:8px}#ludus4 .nakz .knopf{flex:none}#ludus4 .nakt{display:grid;grid-template-columns:auto auto 1fr;gap:3px 10px;align-items:baseline;margin:4px 0}#ludus4 .nakt .leise{margin:0}#ludus4 .nakt b{text-align:right}#ludus4 .nak p{margin:4px 0}';D.head.appendChild(c)}
  var e=D.createElement('div'),auf=false;e.className='nak';e.dataset.pid=id;karte.appendChild(e);
  function satz(f){return T.stufen[f][k.stufen[f]]}
  function male(){if(k.u){e.innerHTML='<span>'+ESC(T.titel)+' <b>?</b></span><p class="leise">'+ESC(T.geheim)+'</p>';return}
   var h='<div class="nakz"><span>'+ESC(T.titel)+(auf?'':' <b>'+ESC(T.namen[k.best])+' '+Math.floor(k[k.best])+'</b><br><span class="leise">'+ESC(satz(k.best))+'</span>')+'</span><button class="knopf klein" data-nak aria-expanded="'+auf+'">'+ESC(auf?T.zu:T.auf)+'</button></div>';
   if(auf){h+='<div class="nakt">';['s','l','k','f'].forEach(function(f){h+='<span>'+ESC(T.namen[f])+'</span><b>'+ESC(k[f])+'</b><span class="leise">'+ESC(satz(f))+'</span>'});
    h+='</div><p class="leise">'+(k.plus?ESC(fuell(T.assassine,{n:k.plus}))+' ':'')+(k.minus?ESC(fuell(T.ruestung,{n:k.minus}))+' ':'')+ESC(fuell(T.schule,{n:60}))+'</p>'}
   e.innerHTML=h;e.querySelector('[data-nak]').onclick=function(){auf=!auf;male();if(auf&&e.scrollIntoView)e.scrollIntoView({block:'nearest'});var b=e.querySelector('[data-nak]');b.focus({preventScroll:true})}}
  male()})}
// ── ML4: Karte der Maler, Großansicht der Bilder und Zeile „Painting“ (maler-karte.js, wartet selbst auf die Staffeleien). Notausschalter ?ml4=0, ?ml=0 ──
function malerKarte(){if(root.L4MALERKARTE||!SKRIPT||/[?&](ml[134]?|mv|mv0)=0(?![0-9])/.test(root.location&&root.location.search||''))return;var s=D.createElement('script'),v=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1];
 s.src=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+'maler-karte.js'+(v?'?v='+v:'');s.onerror=function(){s.remove();if(root.console)console.warn('ML4: maler-karte.js')};D.head.appendChild(s)}
// ── TD7: Karte des Fundbüros, Regal, Sammelbuch und Zeile „Light Fingers“ (fund-karte.js, wartet selbst auf das Fundbüro). Notausschalter ?td7=0, ?td=0 ──
function fundKarte(){if(root.L4FUNDKARTE||!SKRIPT||/[?&](td[0137]?|mv|mv0)=0(?![0-9])/.test(root.location&&root.location.search||''))return;var s=D.createElement('script'),v=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1];
 s.src=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+'fund-karte.js'+(v?'?v='+v:'');s.onerror=function(){s.remove();if(root.console)console.warn('TD7: fund-karte.js')};D.head.appendChild(s)}
function beiGladiator(e){var d=e.detail;if(!d||!S()||!S().glad)return;
 (KLW_AUS?Promise.resolve():klassenwahl().then(function(W){if(W)return W.zeile(d.id,d.karte)}).catch(function(x){if(root.console)console.warn('UG5a:',x)}))
  .then(einteilung).then(function(W){if(W)return W.zeile(d.id,d.karte)}).catch(function(x){if(root.console)console.warn('UG5b:',x)}).then(function(){return nachtZeile(d.id,d.karte)}).catch(function(x){if(root.console)console.warn('NA5:',x)})
  .then(function(){return root.L4MALERKARTE&&root.L4MALERKARTE.zeile(d.id,d.karte)}).then(function(){return root.L4FUNDKARTE&&root.L4FUNDKARTE.zeile(d.id,d.karte)})}

if(root.addEventListener){root.addEventListener('ludus4:gladiator',beiGladiator);root.addEventListener('ludus4:tap',beiTap);root.addEventListener('ludus4:unten',beiUnten)}
laden();malerKarte();fundKarte();
root.L4TIPPEN={einteilung:einteilung,TUTORIALS:TUTORIALS,texte:function(j){if(j)TX=j;return TX},teileVon:teileVon,leuchten:leuchten,karte:karte,oeffner:oeffner,gladiatoren:gladiatoren,
 blasen:function(){var a=[];for(var k in BLASEN)a.push({wo:k,rect:BLASEN[k].rect,text:BLASEN[k].text});for(k in NEU)if(NEU[k].h.lebt)a.push({wo:k,rect:NEU[k].h.welt()||{x:NEU[k].x,y:NEU[k].y,w:0,h:0},text:NEU[k].text,neu:true});return a},glanz:function(){return GLANZ.slice()},stat:stat};
})(typeof self!=='undefined'?self:this);
