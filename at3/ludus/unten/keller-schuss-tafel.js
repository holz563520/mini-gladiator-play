// WAS DIE DATEI TUT: Die Schießbahn zeigt es (AT3 Phase BS, Schritt BS9, BOGENTURNIER_FAHRPLAN.md): self.L4KSCHUSSTAFEL. Nur Bild auf der vorhandenen Bahn „The Long Regret“ (keller-schuss.js), am Lernen ändert sich nichts.
// · Zielwert: Kreidezahl 0–100 unter der Bahnnummer (Pfeil = noch Luft bis zur Obergrenze), Antippen des Schützen oder der Zahl nennt Obergrenze und was am meisten bringt; dieselbe Zahl als eine Zeile
//   im Gladiatormenü auf der Seite Man (hört auf ludus4:gmperson, mann.js bleibt unverändert), aufgeklappt die sechs Werte und sein Rekord. Die Zahl kommt allein aus AT3BOGEN.zielwert (bogenkern.js, BS2).
// · Übungsziel: steht ein Treffen in höchstens WOCHE Tagen an, steht auf Bahn I das Ding zur Spezialität der Stadt: Apfel auf der Strohpuppe (orchard), Steuerpuppe am Seil (taxman), Untertasse am Faden (drop),
//   Wegweiser ins Nachbardorf (village). Pfeile fliegen weiter auf die Scheibe dahinter.
// · Tafel „The Core Club“ an der Rückwand: die drei weitesten Äpfel mit Kreide, Antippen öffnet das Blatt mit allen zehn (club aus der Meldung at3:bogenturnier, BS5). Tote Träger stehen kleiner darunter.
// · Andenken auf dem Bord daneben: Kerngehäuse (erster Apfel, ab 30 Schritten auf Bronze, 55 versilbert, 100 vergoldet, 170 mit Krone), Topf mit der Delle (hundert Äpfel), Vitos alter Verband (zehnmal getroffen),
//   Federn im Becher (federn), goldener Köcher (ein Titel auf der Ehrentafel). Alles folgt aus der Meldung, hier wird nichts gespeichert.
// · Kosten: sieben kleine Leinwände, neu gemalt nur bei neuer Meldung oder Schichtwechsel (K.neuStelle); das hängende Übungsziel pendelt mit 6 Bildern je Sekunde in einem kleinen Kasten, sonst nichts je Bild.
//   Geladen von keller-schuss.js nach dessen Texten. Texte sprache/unten-keller-bogen-en.json. Notausschalter ?bs9=0 oder ?bs=0 (Bahn wie vor BS9).
(function(root){
'use strict';
var KE=root.L4KELLER,U=root.L4U,B=root.L4UBAU,KS=root.L4KSCHUSS,D=root.document;if(!KE||!U||!B||!KS||!D)return;
if(/[?&](bs|bs9)=0\b/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VS=V?'?v='+V:'';
var hs=B.hs,r=KE.rect('range'),TX={},BK=null,MELD=null,PROBE=null,K=null,C=null,WOCHE=7,TAG=12000,SCHRITTE=[10,15,20,30,40,55,75,100,130,170];
var HOLZ=['#94693b','#7a5630','#5c3e21','#33220f'],STROH=['#e2c56a','#c9a24a','#a47d34','#7d5c26'],KREIDE='#cfc9ba',ROT='#e8b7a4',GOLD=['#fff3b0','#f0cf5a','#c99a2c','#8a6416'],SILBER=['#f1f3f4','#cfd3d6','#8f959a','#5b6166'],
 BRONZE=['#d9a066','#b0763c','#7d4f24','#4d2f14'],KERN=['#f1e8c2','#d9c68a','#a8793a','#6b4a22'],EISEN=['#8f8f92','#6a6b71','#3f4046','#1b1c1f'],LEINEN=['#efe6cf','#d8ccae','#b9ae92','#8d8468'];
var TEILE=['precision','bow','dexterity','will','balance','strength'],ROEM=['I','II','III','IV','V','VI'],FONT='9px "AT3 Text",monospace';
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function T(k){return TX[k]!=null?TX[k]:''}
function t(k,o){var s=String(T(k));if(o)for(var n in o)s=s.split('{'+n+'}').join(o[n]);return s}
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};

// ══════ Woher die Zahlen kommen ══════
function spiel(){return root.AT3SPIEL||null}
function kern(){var s=spiel();return s&&s.kern?s.kern():null}
function per(id){var s=spiel();return s&&s.glad&&s.glad.per&&s.glad.per[id]||null}
function meld(){if(PROBE&&'meld' in PROBE)return PROBE.meld;if(MELD)return MELD;var k=kern(),Z=k&&k.zustand;return Z&&Z.bogenturnier||null}
function heute(){if(PROBE&&PROBE.tag!=null)return PROBE.tag;var k=kern(),Z=k&&k.zustand;return Z?Math.floor((Z.tick|0)/TAG):0}
function bekannt(id){if(PROBE)return !(PROBE.unbekannt&&PROBE.unbekannt[id]);var A=root.AT3ASSESS,p=per(id);return A&&A.bekannt?!!A.bekannt(id,'talent'):!(p&&p.u)}
function lebt(id){return PROBE?!(PROBE.fort&&PROBE.fort[id]):!spiel()||!!per(id)}
// volle Daten eines Mannes, je Mann und Stand (gv) einmal geholt
var GD={};
function hole(id){if(PROBE&&PROBE.g)return Promise.resolve(PROBE.g[id]||PROBE.g['*']||null);var k=kern(),p=per(id),key=p?p.gv:0,e=GD[id];if(!k||!k.glaDaten)return Promise.resolve(null);
 if(e&&e.key===key)return e.p;e=GD[id]={key:key,p:k.glaDaten({person:id}).then(function(x){return x&&x.g||null},function(){delete GD[id];return null})};return e.p}
function fuehr(g){var w=g&&g.enemyGear&&g.enemyGear.weapon;return w&&w.def==='crossbow'?'crossbow':'bow'}
function fern(g){var w=g&&g.enemyGear&&g.enemyGear.weapon;return !!(w&&(w.def==='bow'||w.def==='crossbow'))||!!(g&&g.role==='Fernkämpfer')}
// Zielwert, Obergrenze und der Wert, der bis zu seiner Obergrenze am meisten bringt: alles über AT3BOGEN.zielwert, keine eigene Formel
function aim(g){if(!BK||!g)return null;var z=BK.zielwert(g),f=fuehr(g),c=g.caps,best=null;
 TEILE.forEach(function(k){var v=+z.teile[k]||0,ziel=c?k==='bow'?+(c.weapons&&c.weapons[f])||0:+(c.stats&&c.stats[k])||0:v+10;if(!(ziel>v))return;
  var h={stats:Object.assign({},g.stats),mastery:Object.assign({},g.mastery),enemyGear:g.enemyGear};if(k==='bow')h.mastery[f]=ziel;else h.stats[k]=ziel;var d=BK.zielwert(h).wert-z.wert;if(d>.05&&(!best||d>best.d))best={k:k,d:d}});
 var w=Math.round(z.wert),gr=z.grenze==null?null:Math.round(z.grenze);return{wert:w,grenze:gr,teile:z.teile,mehr:best,auf:gr==null?!!best:gr>w,f:f}}
function teilName(k,f){return T('teil')[k==='bow'?f==='crossbow'?'crossbow':'bow':k]||k}
function mehrText(a){if(!a.mehr)return T('mehr.nichts');return t(a.mehr.k==='strength'?'mehr.kraft':'mehr',{k:teilName(a.mehr.k,a.f),n:Math.max(1,Math.round(a.mehr.d))})}
function aimSatz(a,ok){return !ok?T('aim.unbekannt'):a.grenze==null?t('aim.ohne',{a:a.wert}):a.auf?t('aim.satz',{a:a.wert,b:a.grenze}):t('aim.voll',{a:a.wert})}

// ══════ Was das Haus erreicht hat (nur aus der Meldung) ══════
function stand(){var M=meld()||{},club=Array.isArray(M.club)?M.club:[],rek=M.rek||{},fe=M.federn||{},n=0,weit=0,fs=0,fp=0,id;
 for(id in rek){n+=rek[id].n|0;weit=Math.max(weit,rek[id].s|0)}club.forEach(function(c){weit=Math.max(weit,c.s|0)});for(id in fe){fs+=fe[id][0]|0;fp+=fe[id][1]|0}
 var p=weit?SCHRITTE[weit-1]:0;return{club:club,weit:p,aepfel:n,kern:p>=170?5:p>=100?4:p>=55?3:p>=30?2:p||n?1:0,topf:n>=100,verband:(M.vito|0)>=10,koecher:!!(M.ehre&&M.ehre.length),fs:fs,fp:fp,plan:M.plan||null}}
function naechstes(s){var z=[30,55,100,170].filter(function(x){return x>s.weit})[0];return!s.kern?T('regal.erst'):z?t('regal.weiter',{n:z}):T('regal.alles')}

// ══════ Zeichnen: Tafel ══════
function schrift(g,s,x,y,c,a,mw){g.font=FONT;g.textBaseline='top';g.textAlign=a||'left';g.fillStyle=c;g.fillText(s,x,y,mw||999)}
// Name für die Kreidezeile: ganz, sonst nur der erste Teil, sonst abgeschnitten; nie gequetscht
function kurz(g,nm,w){nm=String(nm||'?');g.font=FONT;if(g.measureText(nm).width<=w)return nm;nm=nm.split(' ')[0];while(nm.length>1&&g.measureText(nm).width>w)nm=nm.slice(0,-1);return nm}
function clubMale(){var c=C.club,g=c.getContext('2d'),s=stand(),L=s.club,i;g.clearRect(0,0,c.width,c.height);
 R(g,2,3,60,43,'rgba(0,0,0,.35)');R(g,0,0,61,45,HOLZ[3]);R(g,1,1,59,43,HOLZ[2]);R(g,1,1,59,1,HOLZ[0]);R(g,1,2,59,1,HOLZ[1]);
 for(i=0;i<9;i++)R(g,3+(hs(i,1,921)*52|0),3+(hs(i,2,921)*8|0),3+(hs(i,3,921)*6|0),1,i&1?HOLZ[1]:HOLZ[3]);                                      // Maserung
 [[2,2],[57,2],[2,41],[57,41]].forEach(function(n){R(g,n[0],n[1],2,2,EISEN[3]);R(g,n[0],n[1],1,1,EISEN[0])});
 schrift(g,T('club.titel'),30,2,GOLD[1],'center',54);R(g,4,12,53,30,'#0f100e');R(g,4,13,53,29,'#20211f');R(g,30,35,22,4,'rgba(207,201,186,.06)');R(g,7,16,9,3,'rgba(207,201,186,.05)');
 if(!L.length){(T('club.leer')||[]).forEach(function(q,k){schrift(g,q,30,16+k*11,k?'#8f8a7d':KREIDE,'center',50)})}
 else{L.slice(0,3).forEach(function(e,k){var y=14+k*9;schrift(g,String(SCHRITTE[e.s-1]||0),19,y,k?KREIDE:GOLD[1],'right');schrift(g,kurz(g,e.nm,e.tot?27:33),22,y,KREIDE);
   if(e.tot){R(g,53,y+1,1,6,ROT);R(g,52,y+3,3,1,ROT)}});                                                                                       // Kreuz: der Träger hat es nicht überstanden
  if(L.length>3)for(i=0;i<3;i++)R(g,27+i*3,41,1,1,KREIDE)}
 R(g,44,42,8,2,'#e8e2d2');R(g,45,42,3,1,'#fff')}                                                                                               // Kreidestück auf der Leiste

// ══════ Zeichnen: Bord mit Andenken ══════
function kernMale(g,x,y,stufe){var F=stufe>=4?GOLD:stufe===3?SILBER:KERN;                                                                     // Kerngehäuse 9 × 13, Fuß bei y
 if(stufe===2){R(g,x-2,y-2,13,2,BRONZE[3]);R(g,x-1,y-3,11,2,BRONZE[1]);R(g,x-1,y-3,11,1,BRONZE[0]);y-=3}
 if(stufe===5){R(g,x-3,y-3,15,3,'#5a1810');R(g,x-2,y-4,13,3,'#8e2a1c');R(g,x-2,y-4,13,1,'#b9483a');R(g,x-3,y-2,1,2,GOLD[1]);R(g,x+11,y-2,1,2,GOLD[1]);y-=4}
 R(g,x+1,y-12,7,3,F[2]);R(g,x+1,y-12,7,2,F[1]);R(g,x+2,y-12,5,1,F[0]);R(g,x+3,y-9,3,5,F[2]);R(g,x+3,y-9,2,5,F[1]);R(g,x+3,y-8,1,3,F[0]);R(g,x+1,y-4,7,4,F[2]);R(g,x+1,y-4,7,3,F[1]);R(g,x+2,y-4,3,1,F[0]);
 R(g,x,y-11,1,2,F[3]);R(g,x+8,y-11,1,2,F[3]);R(g,x,y-3,1,3,F[3]);R(g,x+8,y-3,1,3,F[3]);R(g,x+4,y-7,1,1,F[3]);R(g,x+4,y-5,1,1,F[3]);R(g,x+4,y-14,1,2,stufe>=3?F[2]:'#3a2616');R(g,x+5,y-15,2,1,stufe>=3?F[1]:'#5d7a2e');
 if(stufe===5){R(g,x+2,y-18,5,2,GOLD[1]);R(g,x+2,y-20,1,2,GOLD[0]);R(g,x+4,y-20,1,2,GOLD[0]);R(g,x+6,y-20,1,2,GOLD[0]);R(g,x+2,y-17,5,1,GOLD[2])}
 if(stufe<3){R(g,x,y-12,2,2,'#b23c2a');R(g,x+7,y-12,2,2,'#8e2a1c');R(g,x,y-2,2,2,'#b23c2a');R(g,x+7,y-2,2,2,'#8e2a1c');R(g,x+1,y-12,1,1,'#e06a4c');R(g,x+5,y-8,1,2,KERN[3]);R(g,x+3,y-1,4,1,KERN[2])}
 if(stufe>=4){R(g,x+10,y-13,1,1,'#fff');R(g,x-1,y-6,1,1,GOLD[0])}}
function regalMale(){var c=C.regal,g=c.getContext('2d'),s=stand(),i,leer=!s.kern&&!s.topf&&!s.verband&&!s.koecher&&!s.fs&&!s.fp;g.clearRect(0,0,c.width,c.height);
 R(g,3,35,62,2,'rgba(0,0,0,.35)');[9,53].forEach(function(x){for(i=0;i<6;i++)R(g,x,33+i,4-(i*2/3|0),1,i&1?HOLZ[2]:HOLZ[3])});                // Schatten, Winkel
 R(g,1,30,64,4,HOLZ[3]);R(g,2,30,62,2,HOLZ[1]);R(g,2,30,62,1,HOLZ[0]);for(i=0;i<7;i++)R(g,4+(hs(i,4,922)*56|0),32,2+(hs(i,5,922)*5|0),1,HOLZ[2]);
 if(leer){R(g,23,14,40,12,'rgba(0,0,0,.35)');R(g,22,13,40,12,'#2a1a0e');R(g,23,14,38,10,'#94703f');R(g,23,14,38,1,'rgba(255,225,170,.25)');R(g,41,11,2,3,EISEN[0]);schrift(g,T('regal.schild'),42,15,'#2a1a0e','center',36);
  [[10,18],[12,17],[15,17],[17,18],[13,20],[14,22],[13,24],[10,26],[17,26],[12,28],[15,28]].forEach(function(p){R(g,p[0],p[1],1,1,'rgba(207,201,186,.55)')});                                 // Kreideumriss: hier steht einmal etwas
  for(i=0;i<5;i++)R(g,24+(hs(i,6,922)*30|0),29,2,1,'rgba(207,201,186,.18)');return}
 if(s.kern)kernMale(g,9,30,s.kern);
 if(s.topf){R(g,25,20,14,10,EISEN[3]);R(g,26,20,12,9,EISEN[2]);R(g,26,20,12,2,EISEN[1]);R(g,27,21,2,6,EISEN[0]);R(g,24,19,16,2,EISEN[3]);R(g,25,19,14,1,EISEN[0]);                           // Topf mit Delle
  R(g,33,23,4,4,EISEN[3]);R(g,34,24,3,2,'#0f1012');R(g,33,23,2,1,EISEN[1]);R(g,39,22,2,1,EISEN[3]);R(g,40,22,1,5,EISEN[3]);R(g,39,26,2,1,EISEN[3]);R(g,27,28,3,1,'#6b3a1e');R(g,35,29,2,1,'#6b3a1e')}
 if(s.fs||s.fp){var n=Math.min(5,s.fs+s.fp),pv=Math.min(s.fp,n);R(g,45,23,10,7,'#5e3a22');R(g,46,23,8,6,'#a8683c');R(g,46,23,8,1,'#c98a58');R(g,47,24,1,4,'#c98a58');R(g,45,22,10,2,'#7d4a2a');     // Becher mit Federn
  for(i=0;i<n;i++){var fx=46+i*2-(n>3?1:0),hh=10+(hs(i,7,922)*4|0),blau=i<pv,ne=i-(n-1)/2;for(var k=0;k<hh;k++){var x=Math.round(fx+ne*k*.18);R(g,x,22-k,1,1,'#efe6cf');if(k>3)R(g,x+(ne<0?-1:1),22-k,1,1,blau?k>hh-4?GOLD[1]:'#3c62a8':k>hh-4?'#b23c2a':'#d8ccae')}}}
 if(s.verband){R(g,14,34,1,2,EISEN[0]);var by=[0,0,1,1,0,-1,-1,0,1,1,0,0,1,1];for(i=0;i<14;i++){R(g,13+by[i],36+i,3,1,i%4===3?LEINEN[2]:LEINEN[0]);R(g,15+by[i],36+i,1,1,LEINEN[3])}               // Vitos alter Verband
  R(g,13,41,2,3,'#8e2a1c');R(g,14,43,2,2,'#6d1f15');R(g,12,50,1,2,LEINEN[1]);R(g,14,50,1,3,LEINEN[2]);R(g,16,50,1,1,LEINEN[1])}
 if(s.koecher){R(g,46,34,1,2,EISEN[0]);R(g,45,36,1,5,'#5c3e21');R(g,47,36,1,5,'#5c3e21');                                                                                                    // goldener Köcher
  for(i=0;i<15;i++){var q=44+(i/5|0);R(g,q,40+i,7,1,GOLD[2]);R(g,q+1,40+i,5,1,GOLD[1]);R(g,q+1,40+i,1,1,GOLD[0]);R(g,q+6,40+i,1,1,GOLD[3])}R(g,44,40,7,1,GOLD[3]);R(g,45,46,7,1,GOLD[3]);R(g,46,54,7,1,GOLD[3]);
  [[45,'#b23c2a'],[47,'#efe6cf'],[49,'#b23c2a']].forEach(function(p,j){R(g,p[0],36-j%2,1,4+j%2,'#d2ab72');R(g,p[0]-1,35-j%2,3,2,p[1])});R(g,52,38,1,1,'#fff');R(g,43,47,1,1,GOLD[0])}}

// ══════ Zeichnen: Übungsziele auf Bahn I ══════
var ZX=r.x+548,ZFY=KS.bahnY(0)-1.5;
function leinen(w,h,m){var c=U.leinwand(w,h);m(c.getContext('2d'));return c}
function strohmann(g){var i;R(g,3,43,22,3,'rgba(0,0,0,.32)');R(g,12,18,3,26,HOLZ[3]);R(g,13,18,1,26,HOLZ[1]);R(g,7,42,13,3,HOLZ[3]);R(g,8,42,11,1,HOLZ[1]);                                // 28 × 46, Fuß bei (14, 45)
 R(g,2,21,24,3,HOLZ[3]);R(g,3,21,22,1,HOLZ[1]);for(i=0;i<14;i++){var w=i<3?5+i:i<10?8:8-(i-10);R(g,14-w,20+i,2*w,1,STROH[i&1?1:2]);R(g,14-w,20+i,2,1,STROH[3]);R(g,13+w-1,20+i,1,1,STROH[3]);R(g,14-w+2+(hs(i,1,923)*w|0),20+i,2,1,STROH[0])}
 R(g,6,26,16,1,'#5e4426');R(g,6,30,16,1,'#5e4426');[[1,20],[0,23],[26,20],[27,24],[9,35],[18,36],[13,37]].forEach(function(p){R(g,p[0],p[1],1,3,STROH[1])});
 R(g,9,9,10,11,'#5e4426');R(g,10,9,8,10,'#b89a62');R(g,10,9,8,2,'#d2b67e');R(g,16,11,2,8,'#8d7443');R(g,9,19,10,1,'#3a2616');                                                              // Sackkopf: zwei Kreuze, ein gerader Mund
 [[11,12],[15,12]].forEach(function(p){R(g,p[0],p[1],1,1,'#2a1a0e');R(g,p[0]+1,p[1]+1,1,1,'#2a1a0e');R(g,p[0]+1,p[1],1,1,'#6b5632');R(g,p[0],p[1]+1,1,1,'#6b5632')});R(g,12,16,4,1,'#2a1a0e');
 R(g,12,4,5,5,'#6d1f15');R(g,12,4,5,4,'#b23c2a');R(g,13,4,2,2,'#e06a4c');R(g,13,5,1,1,'#fff');R(g,14,2,1,2,'#3a2616');R(g,15,2,2,1,'#5d7a2e');                                               // der Apfel
 R(g,20,12,1,1,'#0c0908');R(g,5,30,1,1,'#0c0908');R(g,21,31,1,1,'#0c0908')}                                                                                                                 // alte Löcher
function eintreiber(g){var i;R(g,5,0,8,2,'#1d1622');R(g,2,2,14,2,'#1d1622');R(g,3,2,12,1,'#4a3a58');R(g,6,0,6,1,'#4a3a58');R(g,11,0,1,2,GOLD[1]);                                          // 18 × 36: Steuerpuppe, hängt am Hut
 R(g,5,4,8,6,'#5e4426');R(g,6,4,6,6,'#d9b98a');R(g,6,4,6,1,'#eed2a6');R(g,7,6,1,1,'#2a1a0e');R(g,10,6,1,1,'#2a1a0e');R(g,7,8,4,1,'#8e2a1c');R(g,6,7,1,1,'#8e2a1c');R(g,11,7,1,1,'#8e2a1c');
 for(i=0;i<16;i++){var w=i<2?4:i<12?5:6;R(g,9-w,10+i,2*w,1,'#2c2238');R(g,9-w+1,10+i,2*w-2,1,i%5===4?'#3a2d4a':'#4a3a5e');R(g,9-w+1,10+i,1,1,'#6a5682')}R(g,8,10,2,16,'#1d1622');R(g,8,12,1,1,GOLD[1]);R(g,8,16,1,1,GOLD[1]);R(g,8,20,1,1,GOLD[1]);
 R(g,1,12,3,9,'#2c2238');R(g,2,12,1,8,'#4a3a5e');R(g,14,12,3,7,'#2c2238');R(g,15,12,1,6,'#4a3a5e');R(g,14,19,3,2,'#d9b98a');
 R(g,13,21,5,6,GOLD[3]);R(g,13,22,5,4,GOLD[2]);R(g,14,22,2,2,GOLD[1]);R(g,15,20,1,2,'#5e4426');R(g,14,24,1,1,'#3a2616');R(g,16,23,1,1,'#3a2616');                                           // der Beutel
 R(g,5,26,3,8,'#1d1622');R(g,6,26,1,7,'#3a2d4a');R(g,10,26,3,7,'#1d1622');R(g,11,26,1,6,'#3a2d4a');R(g,4,33,4,2,'#33220f');R(g,10,32,4,2,'#33220f');
 R(g,4,15,1,1,'#0c0908');R(g,12,23,1,1,'#0c0908');for(i=0;i<3;i++)R(g,2+i*5,25,1,2,STROH[1])}
function untertasse(g){R(g,1,1,9,5,'#5a6b8a');R(g,0,2,11,3,'#5a6b8a');R(g,1,2,9,3,'#efe6cf');R(g,2,1,7,5,'#efe6cf');R(g,3,2,5,3,'#d8ccae');R(g,4,3,3,1,'#b9ae92');R(g,2,1,3,1,'#fff');           // 11 × 7, ein Stück fehlt
 R(g,8,5,2,1,'#3c62a8');R(g,1,5,2,1,'#3c62a8');R(g,9,1,2,2,'rgba(0,0,0,0)');g.clearRect(9,0,2,2);R(g,5,0,1,1,'#3a2616')}
function wegweiser(g){var i;R(g,5,41,20,3,'rgba(0,0,0,.32)');R(g,13,6,4,37,HOLZ[3]);R(g,14,6,2,36,HOLZ[1]);R(g,14,6,1,36,HOLZ[0]);R(g,9,41,12,3,HOLZ[3]);R(g,10,41,10,1,HOLZ[1]);             // 36 × 44, Fuß bei (15, 43)
 R(g,2,10,29,10,'#2a1a0e');R(g,3,11,27,8,'#94703f');R(g,3,11,27,1,'rgba(255,225,170,.25)');for(i=0;i<5;i++){R(g,31+i,11+i,1,8-2*i>0?8-2*i:1,'#94703f');R(g,31+i,10+i,1,1,'#2a1a0e');R(g,31+i,19-i,1,1,'#2a1a0e')}
 schrift(g,T('ziel.schild'),17,11,'#2a1a0e','center',26);R(g,5,24,22,8,'#2a1a0e');R(g,6,25,20,6,'#7a5630');schrift(g,T('ziel.schild2'),16,24,'#e3d3a6','center',19);
 R(g,15,0,1,6,'#d2ab72');R(g,16,0,6,4,'#b23c2a');R(g,16,0,6,1,'#e06a4c');R(g,20,3,2,1,'#74231a');R(g,22,1,1,2,'#b23c2a');R(g,8,21,1,3,EISEN[0]);R(g,24,20,1,4,EISEN[0])}
function zielWeg(){['bs9-ziel','bs9-ziel-seil'].forEach(function(id){K.entferne(id)});if(C.zb){C.zb.width=C.zb.height=0;C.zb=null}C.spez=''}
function zielSetzen(){if(!K)return;var p=stand().plan,d=p?p.tag-heute():99,spez=p&&d>=0&&d<=WOCHE?p.spez:'';if(PROBE&&PROBE.spez!=null)spez=PROBE.spez;if(spez===C.spez)return;zielWeg();C.spez=spez;
 var o=K.ortVon('bs9-ziel'),name=T('ziel.'+spez)||[];if(o){o.rect={x:-999,y:-999,w:1,h:1};o.poly=[-999,-999,-998,-999,-998,-998,-999,-998];o.box=o.rect}
 if(spez==='orchard'){C.zb=leinen(28,46,strohmann);K.bild({id:'bs9-ziel',x:ZX-14,y:Math.round(ZFY)-45,w:28,h:46,fy:ZFY,img:C.zb})}
 else if(spez==='village'){C.zb=leinen(36,44,wegweiser);K.bild({id:'bs9-ziel',x:ZX-15,y:Math.round(ZFY)-43,w:36,h:44,fy:ZFY,img:C.zb})}
 else if(spez==='taxman'||spez==='drop'){var tax=spez==='taxman',bw=tax?18:11,bh=tax?36:7,oben=r.y-96,lang=tax?ZFY-40-oben:ZFY-24-oben,tempo=tax?1.3:2.1,aus=tax?3:2,bx=Math.round(ZX-bw/2);C.zb=leinen(bw,bh,tax?eintreiber:untertasse);
  K.bild({id:'bs9-ziel',x:ZX-9,y:Math.round(ZFY)-2,w:18,h:4,fy:ZFY-.2,male:function(g){R(g,1,1,16,2,'rgba(0,0,0,.3)');R(g,4,0,10,4,'rgba(0,0,0,.18)')}});                                    // Schatten am Boden steht still
  K.leben({id:'bs9-ziel-seil',rect:{x:ZX-13,y:oben,w:26,h:Math.round(lang)+bh+2},fps:6,ebene:'sortiert',fy:ZFY,male:function(g,zeit){var a=Math.sin(zeit*tempo)*aus,i,n=8;
   for(i=0;i<n;i++){var u=i/n,x=Math.round(ZX+a*u*u);R(g,x,Math.round(oben+lang*u),1,Math.ceil(lang/n)+1,tax?'#8d7443':'#b9ae92')}g.drawImage(C.zb,bx+Math.round(a),Math.round(oben+lang))}})}
 if(spez&&name.length){var h=spez==='drop'?34:50,q={x:ZX-18,y:Math.round(ZFY)-h,w:36,h:h+4};if(!o)K.ort({id:'bs9-ziel',name:name[0],sub:'',platzhalter:false,rect:q,tuer:{x:ZX,y:ZFY+10},anker:{x:ZX,y:ZFY-h-4}});
  o=K.ortVon('bs9-ziel');o.name=name[0];o.sub=name[1]+(p&&!PROBE?' '+t(d?d===1?'ziel.morgen':'ziel.in':'ziel.heute',{n:d,ort:p.ort}):'');o.rect=q;o.poly=[q.x,q.y,q.x+q.w,q.y,q.x+q.w,q.y+q.h,q.x,q.y+q.h];o.box=q}
 if(K.neuZeichnen)K.neuZeichnen()}

// ══════ Zielwert an der Bahn ══════
function aimMale(i){var a=C.aim[i],g=a.c.getContext('2d');g.clearRect(0,0,26,9);if(!a.txt)return;schrift(g,a.txt,1,0,KREIDE);var x=2+Math.round(g.measureText(a.txt).width);
 if(a.auf){R(g,x+1,1,1,6,KREIDE);R(g,x,2,3,1,KREIDE);R(g,x-1,3,1,1,KREIDE);R(g,x+3,3,1,1,KREIDE)}}
function aimSetze(i,txt,auf,sub){var a=C.aim[i];if(!a)return;var o=K.ortVon('bs9-aim-'+i);if(o)o.sub=sub;if(a.txt===txt&&a.auf===auf)return;a.txt=txt;a.auf=auf;aimMale(i);K.neuStelle('bs9-aim-'+i)}
var INFO={};      // pid → {a, ok, name}: was beim Antippen des Schützen gesagt wird
function leute(){if(!K||!C)return;var S=KS.stand(),nr=++C.nr,da={};if(!S)return;S.leute.forEach(function(s){if(s.platz>=0&&s.platz<6&&!s.wartet&&!s.geht)da[s.platz]=s});
 for(var i=0;i<6;i++)(function(i,s){if(!s){aimSetze(i,'',false,T('bahn.leer'));return}var id=s.w.id,nm=s.w.name;
  hole(id).then(function(g){if(nr!==C.nr||!K)return;var a=aim(g);if(!a){aimSetze(i,'',false,T('bahn.leer'));return}var ok=bekannt(id);INFO[id]={a:a,ok:ok,name:nm};
   aimSetze(i,ok?String(a.wert):'?',ok&&a.auf,nm+': '+aimSatz(a,ok)+(ok?' '+mehrText(a):''))})})(i,da[i])}
function tipp(id){var e=INFO[id];return e?' '+aimSatz(e.a,e.ok)+(e.ok?' '+mehrText(e.a):''):''}

// ══════ Blatt: The Core Club ══════
function css(){if(D.getElementById('bs9Css'))return;var e=D.createElement('style');e.id='bs9Css';
 e.textContent='#ludus4 .bs9f{position:absolute;z-index:5;left:8px;right:8px;bottom:8px;max-width:460px;max-height:calc(100% - 16px);box-sizing:border-box;display:flex;flex-direction:column;background:var(--papier);color:var(--tinte);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px var(--papier2),0 3px 0 var(--nacht);padding:8px 10px;line-height:1.2}'+
  '#ludus4 .bs9f>b{padding-right:44px;color:var(--blut);font-size:22px}#ludus4 .bs9f .l4zu{position:absolute;right:0;top:0;font:inherit;font-size:24px;line-height:1;background:none;border:0;color:var(--tinte);min-width:44px;min-height:44px;cursor:pointer}'+
  '#ludus4 .bs9f p{margin:4px 0}#ludus4 .bs9t{flex:1 1 auto;min-height:0;overflow:auto;padding-right:4px}#ludus4 .bs9l{list-style:none;margin:6px 0;padding:0}'+
  '#ludus4 .bs9l li{display:grid;grid-template-columns:28px 52px 1fr;gap:0 6px;align-items:baseline;border-bottom:1px dotted var(--rand);padding:3px 0 4px}#ludus4 .bs9l li>i{font-style:normal;color:var(--tinte2);text-align:right}'+
  '#ludus4 .bs9l li>b{font-size:24px;text-align:right;color:var(--blut)}#ludus4 .bs9l li>b small{display:block;font-size:13px;color:var(--tinte2);margin-top:-3px}#ludus4 .bs9l li>span{min-width:0;overflow-wrap:anywhere}'+
  '#ludus4 .bs9l li span small{display:block;font-size:15px;color:var(--tinte2)}#ludus4 .bs9l li em{display:block;font-style:normal;font-size:14px;color:var(--tinte2)}#ludus4 .bs9l li:first-child>b{font-size:28px}'+
  '#ludus4 .bs9a{border-top:3px double var(--rand);margin-top:6px;padding-top:4px}#ludus4 .bs9a h4{margin:0 0 2px;font:inherit;color:var(--blut)}#ludus4 .bs9a p{margin:2px 0;padding-left:14px;text-indent:-14px}#ludus4 .bs9a p::before{content:"· "}#ludus4 .bs9a p.leise::before{content:""}'+
  '.bs9z{margin:4px 0}.bs9z>button{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;min-height:44px;box-sizing:border-box;font:inherit;color:inherit;background:none;border:0;border-bottom:1px dotted currentColor;padding:2px 0;cursor:pointer;text-align:left;touch-action:manipulation}'+
  '.bs9z>button b{font-size:1.25em;white-space:nowrap}.bs9z>button small{display:block;opacity:.75}.bs9z>button span:last-child{text-align:right}.bs9d{padding:2px 0 6px}.bs9d p{margin:4px 0}'+
  '.bs9b{display:grid;grid-template-columns:auto 1fr 2.5em;gap:2px 8px;align-items:center}.bs9b i{display:block;height:8px;background:rgba(0,0,0,.18);position:relative;font-style:normal}.bs9b i u{position:absolute;left:0;top:0;bottom:0;background:currentColor;text-decoration:none}.bs9b i s{position:absolute;top:-2px;bottom:-2px;width:2px;background:currentColor;opacity:.6}.bs9b em{font-style:normal;text-align:right}.bs9b .mehr{font-weight:normal;text-decoration:underline}';D.head.appendChild(e)}
var BL={an:false,auf:0};
function blatt(){return D.querySelector('#ludus4 .l4u .bs9f')}
function zu(){BL.an=false;var e=blatt();if(e)e.remove()}
function wer(tr,nm){return tr==='vito'?T('blatt.vito'):nm||'?'}
function clubHtml(){var s=stand(),L=s.club,h='<p class="leise">'+ESC(T(L.length?'blatt.kopf':'blatt.leer'))+'</p>';
 if(L.length)h+='<ol class="bs9l">'+L.map(function(e,i){var fort=!lebt(e.pid);return'<li><i>'+(i+1)+'.</i><b>'+(SCHRITTE[e.s-1]||0)+'<small>'+ESC(T('blatt.schritte'))+'</small></b><span>'+(fort?'† ':'')+ESC(e.nm)+
   '<small>'+ESC(t('blatt.tag',{n:e.tag}))+' · '+ESC(e.ort)+'</small><em>'+ESC((T('waffe')||{})[e.w]||e.w)+' · '+ESC(t(e.tot?'blatt.unterTot':'blatt.unter',{n:wer(e.tr,e.trn)}))+' · '+ESC(T(e.topf?'blatt.topf':'blatt.ohne'))+'</em></span></li>'}).join('')+'</ol>';
 var A=[];if(s.kern)A.push((T('regal.kern')||[])[s.kern]);if(s.topf)A.push(T('regal.topf'));if(s.verband)A.push(T('regal.verband'));if(s.fs||s.fp)A.push(t('regal.federn',{a:s.fs,b:s.fp}));if(s.koecher)A.push(T('regal.koecher'));
 return h+'<div class="bs9a"><h4>'+ESC(T('regal.name'))+'</h4>'+(A.length?A.map(function(x){return'<p>'+ESC(x)+'</p>'}).join(''):'')+'<p class="leise">'+ESC(naechstes(s))+'</p></div>'}
function zeige(){var f=D.querySelector('#ludus4 .l4u .l4u-feld');if(!f)return false;css();if(K&&K.karteZu)K.karteZu();var e=blatt();
 if(!e){BL.auf=root.performance.now();e=D.createElement('div');e.className='bs9f';e.setAttribute('role','dialog');e.setAttribute('aria-label',T('club.name'));f.appendChild(e);e.addEventListener('click',function(x){if(x.target.closest&&x.target.closest('[data-bs9=zu]')&&root.performance.now()-BL.auf>250)zu()})}
 BL.an=true;e.innerHTML='<button class="l4zu" data-bs9="zu" aria-label="Close">×</button><b>'+ESC(T('club.name'))+'</b><div class="bs9t">'+clubHtml()+'</div>';return true}

// ══════ Gladiatormenü: eine Zeile auf der Seite Man ══════
function balken(a){return'<div class="bs9b">'+TEILE.map(function(k){var v=Math.round(+a.teile[k]||0),m=a.mehr&&a.mehr.k===k;return'<span'+(m?' class="mehr"':'')+'>'+ESC(teilName(k,a.f))+'</span><i><u style="width:'+Math.max(0,Math.min(100,v))+'%"></u></i><em>'+v+'</em>'}).join('')+'</div>'}
function rekHtml(id){var M=meld()||{},q=M.rek&&M.rek[id],fe=M.federn&&M.federn[id],h='';if(!q&&!fe)return'<p class="leise">'+ESC(T('gm.keiner'))+'</p>';
 if(q&&q.s)h+='<p>'+ESC(T('gm.rek'))+': <b>'+ESC(t('gm.rekText',{s:SCHRITTE[q.s-1]||0,tag:q.tag,tr:q.tr==='vito'?T('blatt.vito'):T('gm.mann'),topf:T(q.topf?'blatt.topf':'blatt.ohne')}))+'</b></p>';
 if(q)h+='<p>'+ESC(t('gm.zahlen',{n:q.n|0,t:q.tot|0}))+(q.st&&q.st[0]?' '+ESC(t('gm.stroh',{s:SCHRITTE[q.st[0]-1]||0})):'')+'</p>';if(fe&&(fe[0]||fe[1]))h+='<p>'+ESC(t('regal.federn',{a:fe[0]|0,b:fe[1]|0}))+'</p>';return h||'<p class="leise">'+ESC(T('gm.keiner'))+'</p>'}
var AUF={};
function gmZeile(d){if(!d||!d.karte||!d.g||!TX||!TX['gm.titel'])return;var b=d.karte,id=d.id,g=d.g,M=meld()||{},q=M.rek&&M.rek[id],e=b.querySelector('.bs9z');if(!fern(g)&&!q){if(e)e.remove();return}var a=aim(g);if(!a)return;css();
 if(!e){e=D.createElement('div');e.className='bs9z';e.dataset.gms='man';b.appendChild(e)}var ok=bekannt(id),auf=!!AUF[id]&&ok;
 var h='<button type="button" aria-expanded="'+auf+'"'+(ok?'':' disabled')+'><span>'+ESC(T('gm.titel'))+'<small>'+ESC(ok?q&&q.s?t('gm.kurz',{s:SCHRITTE[q.s-1]||0}):T('gm.text'):T('gm.unbekannt'))+'</small></span><span><b>'+(ok?a.wert+(a.auf?' ↑':''):'?')+'</b>'+
  (ok&&a.grenze!=null?'<small>'+ESC(t('gm.grenze',{n:a.grenze}))+'</small>':'')+'</span></button>'+(auf?'<div class="bs9d">'+balken(a)+'<p>'+ESC(mehrText(a))+'</p>'+rekHtml(id)+'</div>':'');
 if(e._h!==h){e._h=h;e.innerHTML=h;e.firstChild.onclick=function(){AUF[id]=!AUF[id];gmZeile(d)}}}
root.addEventListener('ludus4:gmperson',function(e){var d=e.detail;bereit.then(function(){gmZeile(d)})});

// ══════ Anlegen und Hören ══════
function male(K0){K=K0;C={nr:0,spez:'',zb:null,aim:[],club:U.leinwand(63,47),regal:U.leinwand(67,57)};INFO={};var fy=r.y,i;
 K.bild({id:'bs9-club',x:r.x+215,y:fy-51,w:63,h:47,ebene:'hinten',flach:true,img:C.club});K.ort({id:'bs9-club',name:T('club.name'),sub:T('club.sub'),platzhalter:false,rect:{x:r.x+213,y:fy-53,w:66,h:51},tuer:{x:r.x+246,y:fy+12},anker:{x:r.x+246,y:fy-55}});
 K.bild({id:'bs9-regal',x:r.x+367,y:fy-64,w:67,h:57,ebene:'hinten',flach:true,img:C.regal});K.ort({id:'bs9-regal',name:T('regal.name'),sub:'',platzhalter:false,rect:{x:r.x+367,y:fy-60,w:66,h:56},tuer:{x:r.x+400,y:fy+12},anker:{x:r.x+400,y:fy-62}});
 for(i=0;i<6;i++){var c=U.leinwand(26,9),y=KS.bahnY(i)+2;C.aim.push({c:c,txt:'',auf:false});K.bild({id:'bs9-aim-'+i,x:r.x+149,y:y,w:26,h:9,ebene:'hinten',flach:true,img:c});
  K.ort({id:'bs9-aim-'+i,name:t('bahn.name',{n:ROEM[i]}),sub:T('bahn.leer'),platzhalter:false,rect:{x:r.x+147,y:y-11,w:30,h:24},tuer:{x:r.x+160,y:y+10},anker:{x:r.x+160,y:y-12}})}
 neu();leute()}
function neu(){if(!K||!C)return;clubMale();regalMale();K.neuStelle('bs9-club');K.neuStelle('bs9-regal');var o=K.ortVon('bs9-regal'),s=stand();if(o)o.sub=naechstes(s);zielSetzen();if(BL.an)zeige()}
root.addEventListener('at3:bogenturnier',function(e){MELD=e.detail||null;neu()});
root.addEventListener('at3:tagesbericht',function(){if(K)zielSetzen()});
root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{};if(d.karte!=='keller'||!K)return;if(d.id==='bs9-club'||d.id==='bs9-regal'){if(e.preventDefault)e.preventDefault();zeige()}else if(BL.an&&root.performance.now()-BL.auf>250)zu()});
root.addEventListener('ludus4u:zu',function(){zu();K=null;C=null;INFO={}});

function skript(u){return new Promise(function(ok,nein){var s=D.createElement('script');s.src=u;s.onload=ok;s.onerror=function(){nein(new Error(u))};D.head.appendChild(s)})}
var bereit=Promise.all([root.fetch(BASIS+'../../sprache/unten-keller-bogen-en.json'+VS).then(function(x){if(!x.ok)throw new Error(x.status);return x.json()}),root.AT3BOGEN?null:skript(BASIS+'../../bogenkern.js'+VS)]).then(function(x){TX=x[0];BK=root.AT3BOGEN||null;
 var S=KS.stand();if(S&&S.K&&!K)male(S.K);return true}).catch(function(e){if(root.console)console.warn('BS9:',e);return false});
root.L4KSCHUSSTAFEL={bereit:bereit,male:function(K0){if(TX&&TX['club.name'])male(K0)},leute:leute,tipp:tipp,neu:neu,zeige:zeige,zu:zu,aim:aim,stand:stand,gmZeile:gmZeile,WOCHE:WOCHE,
 // Prüfseiten und Tests: {meld, tag, spez, g:{pid|'*': g}, unbekannt:{pid:1}, fort:{pid:1}} ersetzt die Quellen, null stellt das Spiel wieder her
 probe:function(p){PROBE=p||null;GD={};neu();leute()},lage:function(){return{offen:!!K,blatt:BL.an,spez:C?C.spez:'',aim:C?C.aim.map(function(a){return a.txt+(a.auf?'^':'')}):[],info:INFO}}};
})(typeof self!=='undefined'?self:this);
