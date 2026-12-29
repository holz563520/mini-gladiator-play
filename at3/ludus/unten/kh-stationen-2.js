// WAS DIE DATEI TUT: Assessment Center, Stationen 5 bis 8 mit Stempel (MEDICUS_FAHRPLAN.md, Schritt KH8): Prüfung, Fangen, Waffen und Urteil auf der Etage −1 des Krankenhauses. self.L4KHSTATIONEN2.
// · Hängt an kh-stationen.js (KH7): wer durch den Bogen hinabsteigt, kommt hier unten heraus. Wem oben nichts fehlt (Stuhl: nur ein neuer Wert), der geht oben gleich vorbei. Nur Anzeige, gerechnet wird nichts.
// · Ablauf: Jeder hat seine eigene Uhr, höchstens einer je Station (SLOT), weiter geht er erst, wenn die nächste frei ist. Laufweg vorn (y 606), Heimweg hinten an der Wand entlang (y 512), sie kreuzen sich nie.
// · Der Doktor (Originalfigur aus ludus/medicus-leute.png) steht an Station 8 und wirft von dort bis zu Station 6. Er kann nur eins von beidem: DR sagt, wer ihn gerade hat, der andere wartet.
// · Verläufe wie in KH7 aus AT3ASSESS.lauf: gut, mäßig, peinlich. Szenen sind reine Funktionen der Zeit (SZ[i].haltung, was Dinge tun: ding…(ausgang, t)), Skip ändert nichts.
// · Station 8: klopfen, horchen, Stempel (Vorschlag des Doktors aus der Talentstufe, AT3ASSESS.vorschlag). Danach geht er die Treppe hinab, oder ein Seil zieht ihn: „Carried Out“ heißt mindestens vier
//   Stationen und mindestens die Hälfte davon peinlich. Beides zählt auf der Strichliste, gespeichert nur zur Anzeige: AT3SPIELSTAND.untenLage('kh-stationen') = [['n', bestanden, getragen, 0]] (optional).
// · Ergebniskarte: alle Werte Ist → Soll, Seltenheit und Einordnung wie auf Results (AT3ASSESS.ergebnis), auf der Probeseite eine einfache eigene.
// · Kosten: ein drawImage je Figur, sieben kleine bewegte Dinge, nichts ohne offene Etage. doktor(false) nimmt den Doktor weg, solange niemand geprüft wird (KH9a, KH9b).
// Texte sprache/kh-stationen-2-en.json. Notausschalter ?kh8=0 (es bleibt bei vier Stationen wie in KH7), auch ?kh7=0, ?kh=0. Werkzeug tools/kh-stationen-2.cjs, Test tests/at3-kh8.cjs.
(function(root){
'use strict';
function pk7(u){var F=self.AT3FELDFIGUR;return F?F.pfad(u):u}/* PK7a (feldfigur.js): neue Köpfe und Körper */
var X=root.L4KRANKENHAUS,U=root.L4U,L4=root.L4,S1=root.L4KHSTATIONEN,D=root.document;if(!X||!U||!S1||!S1.werk||!D)return;
if(/[?&]kh8=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var W=S1.werk,R=W.R,O=W.O,HOLZ=W.HOLZ,EISEN=W.EISEN,anteil=W.anteil,weich=W.weich,esc=W.esc,P2=Math.PI/2,SPUR='kh-stationen',ALT=[2,23];
var SZENE=2.9,TEMPO=220,GANG=606,HEIM=512,ID=['exam','catch','pick','verdict'];
var TX=null,K=null,LT=[],SLOT=[null,null,null,null],DR=null,uhr=0,PNG=null,LAUFNR=0,DOK=true,WU=[],WL=null,TAF=[],L={},SEIL=null,BUCH=null,M={szenen:0,fertig:0,getragen:0,doktorDoppelt:0};
function bahn(B,t){if(t<=B[0][0])return B[0][1];for(var i=1;i<B.length;i++)if(t<B[i][0])return B[i-1][1]+(B[i][1]-B[i-1][1])*(t-B[i-1][0])/(B[i][0]-B[i-1][0]);return B[B.length-1][1]}
function geh(BX,BY,t,o){var x=bahn(BX,t),v=bahn(BX,t+.03)-x;o.x=x;o.y=bahn(BY,t);o.c=Math.abs(v)<.05?8:W.schritt8(x);o.m=v>.05?0:1;return o}

// ══════ Die vier Szenen ══════ haltung(ausgang, t) wie in kh-stationen.js, dazu waffe {a Winkel, n Art, um verkehrt herum}; doktor(ausgang) = so lange braucht er den Doktor (0 = gar nicht)
var AN=[.85,1.4,1.95],FLUG=.6,DX=162,DY=568,FX=852,FY=572,QX=396,QY=566;
var SZ=[
 {id:'exam',ein:[1112,580],doktor:function(){return 0},haltung:function(a,t){var o={x:1074,y:564,c:9,m:1};if(t<.3)return geh([[0,1112],[.3,1074]],[[0,580],[.3,564]],t,o);if(t>2.55)return geh([[2.55,1074],[2.6,1074],[2.9,1070]],[[2.55,566],[2.9,588]],t,o);
   if(a==='maessig')o.rot=-.24*weich(anteil(t,.8,1.1))*(1-weich(anteil(t,1.9,2.2)));
   if(a==='peinlich'){if(t>.75&&t<2)o.zitter=1;if(t>1.4)o.schweiss=1}return o}},
 {id:'catch',ein:[876,580],doktor:function(a){return a==='gut'?2.75:1.4},haltung:function(a,t){var o={x:FX,y:FY,c:8,m:1},i;if(t<.25)return geh([[0,876],[.25,FX]],[[0,580],[.25,FY]],t,o);
   if(t>2.6&&a!=='peinlich'){geh([[2.6,FX],[2.9,832]],[[2.6,FY],[2.9,588]],t,o);if(a==='maessig')o.stern=1;return o}
   if(a==='gut'){if(t<.55){o.c=10;return o}for(i=0;i<3;i++)if(t>AN[i]-.2&&t<AN[i]+.2){o.p=1;o.c=0;if(t>AN[i])o.blitz=[FX-2,FY-50,t-AN[i]];if(t>AN[i]+.13)o.blitz=null;return o}if(t>2.15&&t<2.45){o.p=1;o.c=10;o.rot=-.16*Math.sin(Math.PI*anteil(t,2.15,2.45))}return o}
   if(a==='maessig'){if(t>AN[0]-.2&&t<AN[0]+.2){o.p=1;o.c=0;if(t>AN[0]&&t<AN[0]+.12)o.blitz=[FX-2,FY-50,t-AN[0]];return o}
     if(t>=AN[1]&&t<AN[2]){o.p=1;o.c=11;o.stern=1;o.rot=.34*Math.sin(Math.PI*anteil(t,AN[1],AN[1]+.4));if(t<AN[1]+.13)o.blitz=[FX-8,FY-44,t-AN[1]];return o}
     if(t>=AN[2]){o.p=1;o.c=11;o.stern=1;o.rot=-.4*Math.sin(Math.PI*anteil(t,AN[2],AN[2]+.55));if(t<AN[2]+.13)o.blitz=[FX-10,FY-26,t-AN[2]];return o}if(t>AN[1]-.15){o.p=1;o.c=10}return o}
   if(t<AN[0]){if(t>.55){o.p=1;o.c=10}return o}var f=anteil(t,AN[0],AN[0]+.25);o.x=FX+4*f;o.stern=1;if(t<AN[0]+.13)o.blitz=[FX-7,FY-46,t-AN[0]];
   if(t<2.35){o.rot=P2*f*f;o.pf=1;o.zitter=t>=AN[1]&&t<AN[1]+.2||t>=AN[2]&&t<AN[2]+.2?1:0;o.staub=t>AN[0]+.2&&t<AN[0]+.4?1:0;return o}if(t<2.6){o.rot=P2*(1-anteil(t,2.35,2.6));return o}geh([[2.6,FX+4],[2.9,832]],[[2.6,FY],[2.9,588]],t,o);return o}},
 {id:'pick',ein:[470,590],doktor:function(){return 0},haltung:function(a,t){var o={x:440,y:572,c:8,m:1},i;if(t<.25)return geh([[0,470],[.25,440]],[[0,590],[.25,572]],t,o);
   if(t<1.15){i=Math.floor((t-.25)/.15);o.p=1;o.c=i&1;o.waffe={n:i%6,a:.12*Math.sin(t*22),um:a==='peinlich'&&i&1};return o}
   if(a==='gut'){for(i=0;i<3;i++){var h=[1.35,1.7,2.05][i];if(t<h+.17){var q=anteil(t,h-.13,h);o.p=1;o.c=q>.3?1:0;o.waffe={n:0,a:-1.75*q*(1-anteil(t,h+.06,h+.17))};o.rot=-.2*q*(1-anteil(t,h+.06,h+.17));if(t>=h&&t<h+.12)o.blitz=[QX+14,526,t-h];return o}}if(t<2.6){o.p=1;o.c=0;o.waffe={n:0,a:.1*Math.sin(t*14)};return o}
     return geh([[2.6,440],[2.9,446]],[[2.6,572],[2.9,588]],t,o)}
   if(a==='maessig'){var H=[1.4,2.1],Z=[1.75,2.4];for(i=0;i<2;i++)if(t<Z[i]+.25){if(t>=Z[i]){o.p=1;o.c=11;o.stern=1;o.rot=.36*Math.sin(Math.PI*anteil(t,Z[i],Z[i]+.25));if(t<Z[i]+.12)o.blitz=[434,530,t-Z[i]];return o}var q2=anteil(t,H[i]-.14,H[i]),r2=1-anteil(t,H[i]+.06,H[i]+.2);o.p=1;o.c=q2>.3?1:0;o.waffe={n:1,a:-1.75*q2*r2};o.rot=-.2*q2*r2;if(t>=H[i]&&t<H[i]+.12)o.blitz=[QX+14,528,t-H[i]];if(i)o.stern=1;return o}
     o.stern=1;return geh([[2.65,440],[2.9,446]],[[2.65,572],[2.9,588]],t,o)}
   if(t<1.85){o.p=1;var tr=t>=1.3&&t<1.5?1.3:t>=1.6&&t<1.8?1.6:0;o.c=tr?11:10;if(!tr&&t<1.3)o.waffe={n:2,a:0,um:1};if(tr){o.rot=.3*Math.sin(Math.PI*anteil(t,tr,tr+.2));if(t<tr+.12)o.blitz=[434,532,t-tr]}o.stern=t>1.3?1:0;return o}
   var w=anteil(t,1.85,2.1);o.x=440+8*w;o.stern=1;if(t<1.97)o.blitz=[437,526,t-1.85];if(t<2.4){o.rot=P2*w;o.hoch=26*w*(1-w);o.staub=t>2.08&&t<2.25?1:0;return o}if(t<2.65){o.rot=P2*(1-anteil(t,2.4,2.65));return o}return geh([[2.65,448],[2.9,446]],[[2.65,572],[2.9,588]],t,o)}},
 {id:'verdict',ein:[214,590],doktor:function(){return 2.3},haltung:function(a,t){var o={x:188,y:572,c:8,m:1},i;if(t<.2)return geh([[0,214],[.2,188]],[[0,590],[.2,572]],t,o);for(i=0;i<3;i++){var k=KLOPF[i];if(t>=k&&t<k+.12){o.sitz=.22;o.blitz=[188,519,(t-k)];o.c=10;return o}}
   if(t>.95&&t<1.7){o.c=11;if(a==='peinlich'&&t>1.2)o.c=10;return o}if(t>=1.9&&t<2.3){o.sitz=.75*(1-anteil(t,2.1,2.3));o.p=t<2.1?0:0;if(t<2.02)o.blitz=[188,516,t-1.9];return o}if(t>2.3&&a!=='gut')o.schweiss=1;return o}}];
var KLOPF=[.4,.62,.84],STAMPF=1.9;

// ══════ Dinge der Stationen ══════
function aktiv(i){var r=SLOT[i];return r&&r.modus==='szene'?r:null}
function stand(i){var r=aktiv(i);return r&&r.los?{a:r.L[4+i].ausgang,t:r.t}:null}
// 5: Pult, Schiefer mit der Frage, gegenüber der Nachbar (ein Gerippe, das seit dem Frühjahr überlegt)
function kaestchen(g,x,y,an){R(g,x,y,7,7,'#d8d2c4');R(g,x+1,y+1,5,5,'#27332d');if(an>0){for(var i=0;i<Math.min(5,an*5);i++)R(g,x+1+i,y+1+i,1,1,'#fff6d8');if(an>.5)for(i=0;i<Math.min(5,(an-.5)*10);i++)R(g,x+5-i,y+1+i,1,1,'#fff6d8')}}
function gerippe(g,t,s){var B='#e2d8ba',S='#a89a74',dreh=s&&s.a==='maessig'&&s.t>1&&s.t<2.3,kiefer=s&&(s.a==='gut'&&s.t>1.7||s.a==='peinlich'&&s.t>1)?3:0,x=1000,y=570,i;
 R(g,x-10,y-20,5,20,O);R(g,x-9,y-19,3,18,HOLZ[1]);R(g,x-10,y-42,4,24,O);R(g,x-9,y-41,2,22,HOLZ[3]);R(g,x-9,y-21,20,5,O);R(g,x-8,y-20,18,3,HOLZ[0]);R(g,x+6,y-17,4,17,O);R(g,x+7,y-17,2,16,HOLZ[1]);
 R(g,x-5,y-24,15,5,O);R(g,x-4,y-23,14,2,B);R(g,x+8,y-22,4,20,O);R(g,x+9,y-21,2,18,B);R(g,x+8,y-4,8,4,O);R(g,x+9,y-3,6,2,B);      // Becken, Bein
 R(g,x-2,y-41,4,19,O);R(g,x-1,y-40,2,17,S);for(i=0;i<4;i++){R(g,x-5,y-39+i*4,12,3,O);R(g,x-4,y-38+i*4,10,1,B)}R(g,x+4,y-37,12,3,O);R(g,x+5,y-36,11,1,B);R(g,x+14,y-36,4,9,O);R(g,x+15,y-35,2,7,B);R(g,x+15,y-29,8,3,O);R(g,x+16,y-28,7,1,B);R(g,x+21,y-34,2,7,'#d8b48a');      // Rippen, Arm, Griffel
 var kx=x-5+(dreh?-2:0),ky=y-56;R(g,kx,ky,14,11,O);R(g,kx+1,ky+1,12,9,B);R(g,kx+1,ky+1,12,2,'#f3ead0');R(g,kx+(dreh?2:5),ky+4,3,3,'#1a0f0a');R(g,kx+(dreh?7:9),ky+4,3,3,'#1a0f0a');R(g,kx+2,ky+10+kiefer,10,4,O);R(g,kx+3,ky+10+kiefer,8,3,B);for(i=0;i<4;i++)R(g,kx+3+i*2,ky+10+kiefer,1,2,O);
 if((t*.2|0)%3===0&&!s){R(g,kx+15,ky-6,2,2,B);R(g,kx+18,ky-10,3,3,B)}for(i=0;i<3;i++)R(g,x-10+i*3,y-43-i*4,5,1,'rgba(230,230,220,.35)')}      // Spinnweben zur Lehne
function pultMalen(g,t){var s=stand(0),a=s&&s.a,q=s?s.t:0,i;gerippe(g,t,s);
 R(g,1024,570,46,2,'rgba(0,0,0,.35)');[1026,1056].forEach(function(x){R(g,x,548,5,23,O);R(g,x+1,548,3,22,HOLZ[1])});R(g,1021,543,44,7,O);R(g,1022,544,42,5,HOLZ[0]);R(g,1022,544,42,1,HOLZ[3]);R(g,1032,550,20,5,O);R(g,1033,550,18,4,HOLZ[2]);
 // Schiefer: ONE + ONE LION = ? Kästchen 1 und 3
 g.save();g.translate(-6,-6);var biss=a==='peinlich'&&q>1.15?q>1.6?2:1:0,Z=root.L4MARKT&&root.L4MARKT.werk;if(biss)for(i=0;i<34;i++){var br=54-Math.max(0,Math.round((biss*8-i)*1.3)-(i%4>1?2:0));if(br>54)br=54;R(g,1016,503+i,br,1,O);if(i>0&&i<33)R(g,1017,503+i,br-2,1,i<3||i>30?HOLZ[0]:'#27332d')}else{R(g,1016,503,54,34,O);R(g,1017,504,52,32,HOLZ[0]);R(g,1019,506,48,28,'#27332d')}R(g,1040,537,6,7,O);R(g,1041,537,4,6,HOLZ[2]);
 if(Z){Z.klein(g,'1',1023,508,'#d8d2c4','left');R(g,1028,510,3,1,'#d8d2c4');R(g,1029,509,1,3,'#d8d2c4');Z.klein(g,'1 LION?',1034,508,'#d8d2c4','left');Z.klein(g,'1',1025,518,'#d8d2c4');Z.klein(g,'3',1045,518,'#d8d2c4')}
 kaestchen(g,1029,517,a==='maessig'?anteil(q,1.2,1.5):0);kaestchen(g,1050,517,a==='maessig'?anteil(q,1.6,1.9):0);
 if(a==='gut'){var u=anteil(q,.6,1);for(i=0;i<42*u;i++)R(g,1022+i,521-(i>>3)%2,1,2,'#fff6d8');if(q>1.1&&Z)Z.klein(g,q>1.55?'2. FED ONE.':q>1.3?'2. FED':'2.',1043,527,'#a8d68a')}
 if(a==='maessig'&&q>1.95)kaestchen(g,1046,549,1);
 // Kreide in seiner Hand; wer nicht schreiben kann, isst sie
 if(s&&q>.3&&q<2.5){if(a==='gut'&&q<1.7)R(g,1050+Math.sin(q*26)*4,526+Math.cos(q*19)*3,4,2,'#fff');else if(a==='maessig'&&q>1.1&&q<2)R(g,(q<1.55?1033:1054)+Math.sin(q*30)*2,520,4,2,'#fff');else if(a==='peinlich'){var e=weich(anteil(q,.4,.75));if(q<1.5)R(g,1060+12*e,546-15*e,Math.max(1,5-Math.floor(anteil(q,.75,1.5)*5)),2,'#fff');if(q>.8&&q<2.05)for(i=0;i<4;i++){var z=(q*3+i/4)%1;R(g,1070-z*7+i,537+z*z*16,1+(i&1),1,'#fff')}
   if(q>2.05)for(i=0;i<5;i++){z=anteil(q,2.05,2.6);R(g,1068-z*(7+i*8),541-(i&1)*3-z*3,5-z*3,4-z*2,'rgba(255,255,255,'+(.95*(1-z*.8)).toFixed(2)+')')}}}g.restore()}
// 6: Geschosse. Ort als Funktion der Zeit; liegt danach, bis der Nächste dran ist
var ART=['apfel','stiefel','hocker'];
function wurfOrt(a,j,t){var ab=AN[j]-FLUG,u=(t-ab)/FLUG,T=a==='peinlich'?[[FX-6,FY-46],[FX+26,FY-14],[FX+12,FY-16]][j]:a==='maessig'?[[FX-2,FY-50],[FX-8,FY-44],[FX-10,FY-26]][j]:[FX-2,FY-50];if(u<0)return null;
 if(u<1)return{x:184+(T[0]-184)*u,y:496+(T[1]-496)*u-4*72*u*(1-u),d:u*9,flug:1};var n=t-AN[j],fang=a==='gut'||a==='maessig'&&!j;
 if(fang&&a==='gut'&&j===2&&t>=2.15){u=(t-2.3)/.5;if(u<0)return{x:FX-2,y:FY-52,d:0};if(u<1)return{x:FX-8+(DX+2-FX+8)*u,y:FY-52+(508-FY+52)*u-4*50*u*(1-u),d:-u*9,flug:1};u=anteil(t,2.8,2.89);return{x:DX+2-22*u,y:508+66*u,d:u<1?u*3:0,fuss:u===1}}
 if(fang){if(n<.2)return{x:T[0],y:T[1],d:0};u=anteil(n,.2,.36);return{x:T[0]+(20+j*13)*u,y:T[1]+(FY+3-T[1])*u*u,d:0,fuss:u===1}}
 u=anteil(n,0,.4);var zx=T[0]+(a==='peinlich'?[-40,20,26][j]:[0,42,60][j]),zy=FY+4;return{x:T[0]+(zx-T[0])*u,y:T[1]+(zy-T[1])*u-4*13*u*(1-u),d:u<1?u*5:0,fuss:u===1}}
function wurfMalen(g,j,d){var q=ART[j];g.rotate(d);
 if(q==='apfel'){R(g,-4,-4,8,8,O);R(g,-3,-5,6,10,O);R(g,-3,-3,6,6,'#b8322a');R(g,-2,-4,4,8,'#b8322a');R(g,-2,-3,2,2,'#e8806a');R(g,0,-7,1,3,HOLZ[2]);R(g,1,-7,2,1,'#5a8a3a')}
 else if(q==='stiefel'){R(g,-5,-8,8,12,O);R(g,-5,1,13,7,O);R(g,-4,-7,6,10,'#7a4a30');R(g,-4,2,11,4,'#7a4a30');R(g,-4,6,11,1,'#2a1a10');R(g,-4,-7,6,2,'#a87048');R(g,-3,-9,3,2,'#e6dcc0')}      // der Fuß steckt noch
 else{R(g,-8,-6,16,5,O);R(g,-7,-5,14,3,HOLZ[0]);R(g,-7,-5,14,1,HOLZ[3]);R(g,-7,-1,4,9,O);R(g,-6,-1,2,8,HOLZ[1]);R(g,3,-1,4,9,O);R(g,4,-1,2,8,HOLZ[1])}}
// 7: Strohmann am Drehkreuz. w = Drehwinkel der Arme, kopf = {x, y} wenn er fliegt
function puppeStand(s){var o={w:.25*Math.sin(uhr*.9),kipp:0,kopf:null,froh:0};if(!s)return o;var t=s.t,a=s.a,i;function dreh(z){if(t>=z)o.w=Math.PI*2*(1-Math.pow(1-anteil(t,z,z+.35),2))}function stoss(z){if(t>=z)o.kipp-=.3*Math.exp(-(t-z)*7)*Math.cos((t-z)*20)}
 o.w=0;if(a==='gut'){[1.35,1.7,2.05].forEach(stoss);if(t>=2.05){var u=anteil(t,2.05,2.65);o.kopf={x:-26*Math.sin(Math.PI*u)*.8,y:-4*30*u*(1-u),d:-u*6.28}}if(t>2.65)o.froh=-1}
 else if(a==='maessig'){stoss(1.4);stoss(2.1);if(t<2)dreh(1.42);else dreh(2.12)}else{if(t<1.5)dreh(1.12);else if(t<1.72)dreh(1.42);else dreh(1.62);if(t>2.05)o.froh=1}return o}
function puppeMalen(g){var o=puppeStand(stand(2)),c=Math.cos(o.w),i;R(g,QX-15,QY+1,30,3,'rgba(0,0,0,.35)');R(g,QX-13,QY-4,26,6,O);R(g,QX-12,QY-3,24,4,HOLZ[2]);R(g,QX-12,QY-3,24,1,HOLZ[0]);R(g,QX-3,QY-22,6,20,O);R(g,QX-2,QY-22,4,19,HOLZ[1]);
 g.save();g.translate(QX,QY-14);g.rotate(o.kipp);g.translate(-QX,-(QY-14));
 function arm(v,h){var x=QX,l=Math.round(27*v),y=QY-38;if(o.froh>0){R(g,h>0?x+8:x-12,y-26,4,28,O);R(g,h>0?x+9:x-11,y-25,2,26,HOLZ[3]);R(g,(h>0?x+10:x-10)-5,y-34,10,10,O);R(g,(h>0?x+10:x-10)-4,y-33,8,8,'#a8322c');R(g,(h>0?x+10:x-10)-3,y-32,3,3,'#d8685a');return}
  R(g,Math.min(x,x+l),y-2,Math.abs(l)+1,5,O);R(g,Math.min(x,x+l),y-1,Math.abs(l)+1,3,HOLZ[3]);R(g,x+l-5,y-5,10,11,O);R(g,x+l-4,y-4,8,9,'#a8322c');R(g,x+l-3,y-3,3,3,'#d8685a')}
 var vorn=Math.sin(o.w)>=0;arm(vorn?-c:c,vorn?-1:1);
 for(i=0;i<24;i++){var b=Math.round(8+3*Math.sin(i/24*Math.PI));R(g,QX-b-1,QY-46+i,2*b+2,1,O);R(g,QX-b,QY-46+i,2*b,1,i%5===4?'#8a7238':'#c0a456');R(g,QX-b,QY-46+i,3,1,'#d8c078')}for(i=0;i<9;i++)R(g,QX-9+i*2,QY-23+(i*5%4),1,4,'#c0a456');R(g,QX-10,QY-30,20,3,'#5a3a1c');
 R(g,QX-5,QY-43,10,10,'#e8dfc8');R(g,QX-4,QY-42,8,8,'#a8322c');R(g,QX-2,QY-40,4,4,'#e8dfc8');      // Zielscheibe auf der Brust
 var k=o.kopf||{x:0,y:0,d:0};g.save();g.translate(QX+k.x,QY-54+k.y);g.rotate(k.d);R(g,-8,-8,16,16,O);R(g,-7,-9,14,18,O);R(g,-7,-7,14,14,'#b59a68');R(g,-6,-8,12,2,'#cdb584');R(g,-7,5,14,2,'#8a7046');R(g,-4,-3,3,3,O);R(g,2,-3,3,3,O);if(o.froh<0){R(g,-3,4,7,1,O)}else{R(g,-4,2,9,1,O);R(g,-5,1,1,1,O);R(g,5,1,1,1,O);for(i=0;i<4;i++)R(g,-3+i*2,3,1,1,O)}g.restore();
 arm(vorn?c:-c,vorn?1:-1);if(o.froh>0){R(g,QX-13,QY-32,26,7,O);R(g,QX-12,QY-31,24,5,'#d9a93a');R(g,QX-3,QY-32,6,7,'#fbe490')}      // Meistergürtel
 if(o.froh<0){R(g,QX+10,QY-66,2,30,HOLZ[1]);R(g,QX+12,QY-66,13,9,O);R(g,QX+12,QY-65,12,7,'#f1ecdc')}g.restore()}
function waffeMalen(g,w){var i;g.save();g.rotate(w.a+(w.um?Math.PI:0));R(g,-2,-4,4,14,O);R(g,-1,-3,2,12,HOLZ[0]);
 if(w.n===0){R(g,-5,-7,10,4,O);R(g,-4,-6,8,2,'#c9a640');R(g,-3,-30,6,24,O);R(g,-2,-29,4,23,EISEN[2]);R(g,-2,-29,1,23,'#e6e8ec')}
 else if(w.n===1){R(g,-2,-26,4,24,O);R(g,-1,-25,2,23,HOLZ[0]);R(g,-11,-28,12,13,O);R(g,-10,-27,10,11,EISEN[2]);R(g,-10,-27,2,11,'#e6e8ec')}
 else if(w.n===2){R(g,-3,-26,6,24,O);R(g,-4,-28,8,14,O);R(g,-3,-27,6,12,HOLZ[1]);for(i=0;i<3;i++){R(g,-6,-26+i*4,3,2,EISEN[2]);R(g,3,-24+i*4,3,2,EISEN[2])}}
 else if(w.n===3){R(g,-2,-34,4,34,O);R(g,-1,-33,2,33,HOLZ[3]);R(g,-4,-40,8,10,O);R(g,-3,-37,6,6,EISEN[2]);R(g,-1,-39,2,3,EISEN[2])}
 else if(w.n===4){R(g,-2,-30,4,30,O);R(g,-1,-29,2,29,HOLZ[3]);R(g,-7,-32,14,4,O);R(g,-6,-31,12,2,EISEN[2]);[-7,-2,3].forEach(function(x){R(g,x,-40,4,10,O);R(g,x+1,-39,2,8,EISEN[2])})}
 else{R(g,-2,-20,4,20,O);R(g,-1,-19,2,19,HOLZ[0]);R(g,-7,-30,14,12,O);R(g,-6,-29,12,10,EISEN[1]);R(g,-6,-29,12,2,EISEN[2])}g.restore()}
// 8: Doktor, Hörrohr, Stempel an der Kette
function doktorHaltung(){var r=DR,i=r?r.u2:-1,t=r?r.t:0,a=r?r.L[4+i].ausgang:'';if(!r||!r.los)return[8+(Math.floor(uhr*2)%4),0];
 if(i===1){for(var j=0;j<3;j++){var ab=AN[j]-FLUG;if(t>ab-.22&&t<ab+.16)return[t<ab?18:15,1]}if(a==='gut'&&t>2.6)return[t>2.8?21:12,1];return[12+(Math.floor(t*3)&1),0]}
 if(t<.95){for(j=0;j<3;j++)if(t>=KLOPF[j]-.02&&t<KLOPF[j]+.1)return[20+(j&1),1];return[18+(Math.floor(t*9)&1),1]}if(t<1.75)return[12,1];if(t<2.3)return[14+(Math.floor(t*10)&3),1];return[8,0]}
function doktorMalen(g){if(!PNG||!DOK&&!DR)return;var h=doktorHaltung(),r=DR,horcht=r&&r.los&&r.u2===3&&r.t>.95&&r.t<1.72,z=horcht?4:0;g.drawImage(PNG,(h[0]-8)*48,0,48,94,DX-24+z,DY-86,48,94);
 if(horcht){R(g,DX+12,518,4,4,O);R(g,DX+15,517,4,6,O);R(g,DX+18,515,3,10,O);R(g,DX+13,519,3,2,'#c9a640');R(g,DX+16,518,3,4,'#d9b850');R(g,DX+19,516,1,8,'#fbe490')}}
function stempelMalen(g){var s=stand(3),t=s?s.t:0,ab=s?t<1.75?0:t<STAMPF?Math.pow(anteil(t,1.75,STAMPF),2):t<2.08?1:1-anteil(t,2.08,2.5):0,y=Math.round(449+ab*52),i,q;g.save();g.translate(3,0);R(g,158,430,40,6,O);R(g,159,431,38,4,HOLZ[0]);R(g,159,431,38,1,HOLZ[3]);R(g,183,436,5,3,EISEN[0]);
 for(q=438,i=0;q<y;q+=3,i++){R(g,184,q,3,3,O);R(g,i&1?184:185,q,1,2,EISEN[2])}R(g,181,y,9,8,O);R(g,182,y+1,7,6,HOLZ[3]);R(g,183,y+7,5,4,O);R(g,184,y+7,3,4,HOLZ[0]);R(g,174,y+10,23,8,O);R(g,175,y+11,21,4,HOLZ[1]);R(g,175,y+11,21,1,HOLZ[3]);R(g,175,y+15,21,2,'#a8221c');g.restore();
 if(!s)return;
 // Was der Schädel antwortet: gut = es klopft zurück, mäßig = Echo, peinlich = eine Motte
 if(t>1.05&&t<1.75){q=anteil(t,1.05,1.75);if(s.a==='gut'){var Z=root.L4MARKT&&root.L4MARKT.werk;if(Z){Z.klein(g,'TOK',208,514-q*4,'#f0d878');if(q>.4)Z.klein(g,'TOK',214,506-q*4,'#fff6d0')}}
  else if(s.a==='maessig')for(i=0;i<3;i++){var rr=6+((q*2+i/3)%1)*15,al=(.7*(1-(rr-6)/15)).toFixed(2);for(var w=-3;w<=3;w++)R(g,Math.round(190+Math.cos(w*.22)*rr),Math.round(522+Math.sin(w*.22)*rr),1,2,'rgba(232,226,210,'+al+')')}
  else{var mx=Math.round(196+q*22),my=Math.round(520-q*34+Math.sin(q*22)*4),fl=(q*24|0)&1;R(g,mx,my,2,5,O);if(fl){R(g,mx-5,my-1,5,4,'#c9bfa4');R(g,mx+2,my-1,5,4,'#c9bfa4')}else{R(g,mx-3,my-4,3,5,'#a89a7c');R(g,mx+2,my-4,3,5,'#a89a7c')}}}}
function schildMalen(g,r,x,y){var Z=root.L4MARKT&&root.L4MARKT.werk;if(!Z||!r.stempel)return;var s=TX.stempel[r.stempel],b=Z.kleinB(s)+6,l=Math.round(x-b/2),f=r.stempel==='muell'?'#7a2018':r.stempel==='talent'?'#2f4a26':'#8a5a00';
 R(g,x-6,y-35,1,5,'#5a4028');R(g,x+5,y-35,1,5,'#5a4028');R(g,l,y-31,b,10,O);R(g,l+1,y-30,b-2,8,r.stempel==='super'?'#fbe490':'#e9dcb6');Z.klein(g,s,x,y-28,f)}

// ══════ Schiefertafeln, Strichliste ══════
var TORT=[[1052,428,84,52],[846,442,84,38],[336,442,84,38],[206,442,84,38]];
function wertZahl(w,j){return w.t!=null?w.t:w.i==null?'–':w.i+'→'+(w.s==null?'–':w.s)}
function tafel(i,r){var T=TAF[i];if(!T)return;var g=T.c.getContext('2d'),w=T.p[2]*2,h=T.p[3]*2,A=root.AT3ASSESS,Z=r?kurz(r.g,4+i,r):namen(i).map(function(n){return{n:n,t:'?'}}),zh=i?21:17.5;R(g,0,0,w,h,O);R(g,2,2,w-4,h-4,HOLZ[0]);R(g,6,6,w-12,h-12,'#27332d');g.font='16px "AT3 Text",monospace';g.textBaseline='top';
 Z.forEach(function(q,j){var y=8+j*zh;g.fillStyle='#d8d2c4';g.textAlign='left';g.fillText(q.n,11,y);g.textAlign='right';g.fillStyle=!r?'#8f9a8c':q.s==null?'#f0dfa0':q.s>=70?'#a8d68a':q.s>=50?'#f0dfa0':'#e89a80';g.fillText(wertZahl(q),w-10,y)});if(r)T.auf=uhr;T.l._fi=-1}
function namen(i){return i<2?Object.keys(TX.werte).slice(i?5:0,i?8:5).map(function(p){return TX.werte[p]}):i===2?[TX.werte.weapons,TX.werte.moves,TX.werte.boxing]:[TX.urteil.talent,TX.urteil.klasse,TX.urteil.wert]}
// Werte einer Station: [{n, i, s}], Station 7 als Mittel je Gruppe, Station 8 als Text {n, t}
function kurz(g,i,r){var A=root.AT3ASSESS;if(!A)return[];if(i===7){var k=r&&r.k||{};return[{n:TX.urteil.talent,t:k.talent==null?'–':String(k.talent)},{n:TX.urteil.klasse,t:k.best?TX.klassen[k.best]||k.best:'–'},{n:TX.urteil.wert,t:k.kw==null?'–':String(Math.round(k.kw))}]}
 var L0=A.werte(g,A.STATIONEN[i]);if(i<6)return L0.map(function(w){return{n:TX.werte[w[0]]||w[0],i:Math.round(w[1]),s:w[2]==null?null:Math.round(w[2])}});
 return['weapons','moves','boxing'].map(function(gr){var l=L0.filter(function(w){return w[0].split(':')[0]===gr}),n=l.length;return{n:TX.werte[gr],i:n?Math.round(l.reduce(function(s,w){return s+w[1]},0)/n):null,s:n?Math.round(l.reduce(function(s,w){return s+(w[2]==null?w[1]:w[2])},0)/n):null}}).filter(function(w){return w.i!=null})}
function buch(){if(BUCH)return BUCH;var S=root.AT3SPIELSTAND,l=!W.probe()&&S&&S.untenLage?S.untenLage(SPUR):null,e=Array.isArray(l)&&l[0];function z(v){return typeof v==='number'&&v>=0&&v<1e7?Math.floor(v):0}return BUCH=e&&e[0]==='n'?[z(e[1]),z(e[2])]:[0,0]}
function getragen(r){var n=r.st.length,p=r.st.filter(function(i){return r.L[i].ausgang==='peinlich'}).length;return n>=4&&p*2>=n}
function zaehle(r){if(r.gezaehlt)return;r.gezaehlt=1;var b=buch(),S=root.AT3SPIELSTAND,c=getragen(r);b[c?1:0]++;M.fertig++;if(c)M.getragen++;if(!W.probe()&&S&&S.untenLage)S.untenLage(SPUR,[['n',b[0],b[1],0]]);strichText();if(L.strich)L.strich._fi=-1}
function strichText(){if(!K||!K.ortVon)return;var o=K.ortVon('kh-strichliste'),b=buch();if(o)o.sub=W.fuell(TX.strich,{p:ALT[0]+b[0],c:ALT[1]+b[1],a:ALT[0]+ALT[1]})}
function strichMalen(g){var b=buch(),KR='#d8d2c4';[[582,ALT[0]+b[0]],[642,ALT[1]+b[1]]].forEach(function(q,s){var x=q[0],n=q[1],i,z,y=434;R(g,x,y,s?55:56,24,'#27332d');if(n>30){g.font='18px "AT3 Text",monospace';g.textAlign='center';g.textBaseline='top';g.fillStyle=KR;g.fillText(String(n),x+28,y+3);return}
  for(i=0;i<n;i++){z=i/15|0;var k=i%15,f=k/5|0,j=k%5;if(j<4)R(g,x+5+f*17+j*3,y+1+z*12,1,9,KR);else for(var d=0;d<13;d++)R(g,x+3+f*17+d,y+8+z*12-(d>>1),1,1,KR)}})}

// ══════ Figuren: was KH7 beim Malen und beim Kasten fragt ══════
function malen(g,r,h,x,y){if(h&&h.waffe&&r.p){var d=r.p.hand&&r.p.hand[h.c]||[2,-46],k=h.rot||0;g.save();g.translate(x+Math.sin(k)*24-d[0],y-24-Math.cos(k)*24+(d[1]+48));waffeMalen(g,h.waffe);g.restore()}
 if(r.stempel&&!(h&&Math.abs(h.rot||0)>.05)&&!r.tief)schildMalen(g,r,x,y+(h&&h.sitz?Math.round(10*h.sitz):0))}
function kasten(r,f){if(r.h&&r.h.waffe){f.bw=64;f.bh=96;f.unten=24}else if(r.stempel&&f.bw<34)f.bw=34}
function seilMalen(g){var r=SEIL;if(!r||r.x>556)return;var x0=Math.round(r.x+26),y0=Math.round(r.y-8),x1=566,y1=522,n=Math.max(1,(x1-x0)/3|0),d=r.sz<.75?10*(1-anteil(r.sz,.4,.75)):0;for(var i=0;i<=n;i++){var u=i/n;R(g,Math.round(x0+(x1-x0)*u),Math.round(y0+(y1-y0)*u+Math.sin(u*3.14)*d)-1,3,3,O);R(g,Math.round(x0+(x1-x0)*u),Math.round(y0+(y1-y0)*u+Math.sin(u*3.14)*d),2,1,i&1?'#c9b27a':'#a08850')}R(g,x0-3,y0-3,4,8,O);R(g,x0-2,y0-2,2,6,'#c9b27a')}

// ══════ Takt ══════
function urteil(r){if(r.k||r.fragt)return;r.fragt=1;var P=W.probe(),s=root.AT3SPIEL,A=root.AT3ASSESS;if(P){var t=Math.round(+r.g.potential||50),T=[50,57,63,69,75,81,85,88,91];r.k={talent:t,stufe:1+T.filter(function(m){return t>=m}).length,best:null,kw:null};if(P.k&&P.k[r.id])r.k=P.k[r.id];return}
 if(!s||!s.lf)return;var nr=LAUFNR;s.lf.anschluss().then(function(KA){return KA.karten({lot:[r.g],ohneBild:true},'',s.lf.V)}).then(function(x){(x.bilder||[]).forEach(function(b){if(b&&b.close)b.close()});var k=x.karten&&x.karten[0];if(nr===LAUFNR&&k){r.k={talent:k.talent,stufe:k.stufe,best:k.best,kw:k.kw};W.tafelNeu()}}).catch(W.fehler)}
function sorte(r){return root.AT3ASSESS.vorschlag(r.k?r.k.stufe:1)}
function nimm(r){r.u2=-1;r.modus='wartet';r.slot=4;r.tief=0;LT.push(r);urteil(r)}
function noetig(r,i){return r.st.indexOf(4+i)>=0}
function hin(r,i){SLOT[i]=r;r.u2=i;r.slot=4+i;r.modus='geht';r.los=false;r.t=0;var e=SZ[i].ein,w=noetig(r,i)?[e.slice()]:[[e[0],GANG]];if(i)w.unshift([r.x-8,GANG],[e[0]+16,GANG]);else w.unshift([1198,566]);W.lauf(r,w,TEMPO)}
function weiter(r){var i=r.u2;if(i<3){if(SLOT[i+1]){r.modus='steht';r.h=null;r.c=8;r.row=1;return}SLOT[i]=null;hin(r,i+1);return}
 SLOT[3]=null;r.h=null;r.p=null;if(root.L4LEUTE&&root.L4LEUTE.uebungFrei)root.L4LEUTE.uebungFrei(r.id);r.modus=getragen(r)?'seil':'heim';r.sz=0;zaehle(r);if(r.modus==='heim')W.lauf(r,[[206,540],[232,HEIM],[536,HEIM],[556,526]],TEMPO);else SEIL=r;W.fertig(r)}
function braucht(r){return r.u2===1||r.u2===3?SZ[r.u2].doktor(r.L[4+r.u2].ausgang):0}
function szene(r,dt){var i=r.u2,a=r.L[4+i].ausgang,b=braucht(r);if(!r.los){if(b&&DR&&DR!==r||i===3&&!r.k&&(r.seit2=(r.seit2||0)+dt)<4||!r.p&&(r.seit3=(r.seit3||0)+dt)<6){r.h=null;r.c=uhr%2<1?8:10;r.row=1;return}r.los=true;if(b)DR=r;M.szenen++}
 r.t+=dt;var t=Math.min(r.t,SZENE);if(b&&DR===r&&t>=b)DR=null;var h=SZ[i].haltung(a,t);r.h=h;r.x=h.x;r.y=h.y;r.row=h.m?1:0;
 if(i===3&&t>=STAMPF&&!r.stempel){r.stempel=sorte(r);var l=TX.doktor[getragen(r)?'raus':r.stempel];W.sprich(l[r.L[7].spruch%l.length],DX,478,2.4)}
 if(r.t>=SZENE){r.offen[4+i]=1;tafel(i,r);if(DR===r)DR=null;weiter(r)}}
function abgang(r,dt){r.sz+=dt;var u;if(r.modus==='heim'){if(W.laufe(r,dt)){r.modus='treppe';r.sz=0}}
 else if(r.modus==='treppe'){u=anteil(r.sz,0,.9);r.x=556+74*u;r.y=526+34*Math.min(1,u*1.8);r.tief=56*u;r.row=0;r.c=W.schritt8(r.w+=dt*70);if(u>=1)return fort(r)}
 else if(r.sz<.4){u=anteil(r.sz,0,.35);r.h={rot:-P2*u*u,c:8,m:1,pf:1,stern:1,x:188,y:572};r.x=188;r.y=572}
 else{u=r.sz-.75;var x=188+(u>0?Math.min(1,u*3)*175*u:0),y=572-60*weich(anteil(x,190,260));if(x<556){r.x=x;r.y=y;r.h={rot:-P2,c:8,m:1,pf:1,stern:1,staub:u>0?1:0,hoch:u>0&&u%.5<.1?2:0}}else{u=(x-556)/40;r.x=556+30*u;r.y=HEIM+70*u*u;r.h={rot:-P2,c:8,m:1,pf:1,clip:[540,430,170,132]};if(u>=1.6)return fort(r)}}}
function fort(r){if(SEIL===r)SEIL=null;W.weg(r)}
function takt(dt,u){uhr=u;if(!K)return;var i,r,l=LT.slice();for(i=0;i<l.length;i++){r=l[i];if(r.tot)continue;if(!r.durch)W.bilder(r);
  if(r.modus==='wartet'){if(!SLOT[0]){r.x=1198;r.y=510;r.row=0;hin(r,0)}}else if(r.modus==='geht'){if(W.laufe(r,dt)){if(noetig(r,r.u2)){r.modus='szene';szene(r,0)}else weiter(r)}}
  else if(r.modus==='szene')szene(r,dt);else if(r.modus==='steht')weiter(r);else abgang(r,dt);
  if(!r.tot&&r.modus!=='wartet')W.setze(r)}
 // Geschosse
 r=aktiv(1);if(r&&r.los)WL={a:r.L[5].ausgang,t:Math.min(r.t,SZENE)};for(i=0;i<WU.length;i++){var f=WU[i],o=WL?wurfOrt(WL.a,i,WL.t):null;f.o=o;if(o){f.x=Math.round(o.x);f.y=Math.round(o.y);f.fy=o.fuss?f.y+4:FY+5;f.bh=f.fy-f.y+14;f.unten=Math.max(12,f.y-f.fy+14)}else{f.x=f.y=f.fy=-999}}
 // Bewegtes nur so schnell, wie es sich lohnt
 L.pult.fps=aktiv(0)?15:.6;L.puppe.fps=aktiv(2)?24:4;L.doktor.fps=DR?12:2;L.stempel.fps=aktiv(3)?24:.2;
 var s=L.seil;if(SEIL&&SEIL.sz>.4&&SEIL.x<556){s.fps=24;s.rect.x=Math.round(SEIL.x)+20;s.rect.y=505;s.rect.w=Math.max(8,572-s.rect.x);s.rect.h=70;s.fy=555}else if(s.rect.w){s.rect.x=s.rect.y=-99;s.rect.w=s.rect.h=0;s.fps=.2}
 for(i=0;i<4;i++)TAF[i].l.fps=uhr-TAF[i].auf<.6?15:.2}

// ══════ Etage auf und zu, Karten ══════
function auf(k){K=k;LAUFNR++;var nr=LAUFNR,i;LT=[];SLOT=[null,null,null,null];DR=null;SEIL=null;WL=null;WU=[];TAF=[];BUCH=null;uhr=0;
 L.pult=W.leben('pult',{x:984,y:486,w:92,h:90},.6,569,pultMalen);K.gehkarte.setze({x:992,y:546,w:74,h:26},2);
 L.puppe=W.leben('puppe',{x:356,y:482,w:80,h:90},4,569,puppeMalen);K.gehkarte.setze({x:380,y:560,w:32,h:10},2);
 L.doktor=W.leben('doktor',{x:DX-24,y:DY-86,w:56,h:94},2,DY,doktorMalen);L.stempel=W.leben('stempel',{x:156,y:428,w:70,h:112},.2,600,stempelMalen);
 L.strich=W.leben('strich',{x:580,y:432,w:120,h:28},.2,481.5,strichMalen);L.seil=W.leben('seil',{x:-99,y:-99,w:0,h:0},.2,560,seilMalen);
 W.ding('sitz',{x:1062,y:550,w:26,h:20,fy:562,fuss:{x:1064,y:560,w:22,h:4},male:function(g){R(g,2,18,22,2,'rgba(0,0,0,.35)');[3,19].forEach(function(x){R(g,x,4,4,15,O);R(g,x+1,4,2,14,HOLZ[1])});R(g,0,0,26,6,O);R(g,1,1,24,4,HOLZ[0]);R(g,1,1,24,1,HOLZ[3])}});
 // Waffenwand hinter Station 7: von jeder Sorte eine, dazu ein leerer Haken mit Umriss
 K.bild({id:'khs-waffenwand',x:432,y:440,w:92,h:42,fy:481,male:function(g){R(g,0,14,92,6,O);R(g,1,15,90,4,HOLZ[0]);R(g,1,15,90,1,HOLZ[3]);[8,22,37,52,68,83].forEach(function(x,n){g.save();g.translate(x,30);g.scale(.72,.72);waffeMalen(g,{n:n,a:0});g.restore();R(g,x-1,17,3,3,EISEN[2])})}});
 for(i=0;i<3;i++)(function(j){WU.push(K.figur({id:'khs-wurf-'+j,x:-999,y:-999,fy:-999,bw:13,bh:24,unten:12,tw:1,th:1,male:function(g){var f=WU[j],o=f&&f.o;if(!o)return;if(!o.fuss&&o.x>FX-60)R(g,Math.round(o.x)-6,FY+4,12,2,'rgba(0,0,0,.22)');g.save();g.translate(Math.round(o.x),Math.round(o.y)-(o.fuss?3:0));wurfMalen(g,j,o.d||0);g.restore()}}))})(i);
 TORT.forEach(function(p,i){var T={p:p,c:U.leinwand(p[2]*2,p[3]*2),auf:-9,l:null};T.l=W.leben('tafel-'+(4+i),{x:p[0],y:p[1],w:p[2],h:p[3]},.2,481,function(g){var u=uhr-T.auf,s=u<.34?Math.abs(Math.cos(u/.34*Math.PI)):1,h=Math.max(1,Math.round(p[3]*s));g.drawImage(T.c,p[0],p[1]+((p[3]-h)>>1),p[2],h)});TAF.push(T);tafel(i,null)});
 var im=new root.Image();im.onload=function(){if(nr!==LAUFNR||!K)return;var c=U.leinwand(48*14,94),g=c.getContext('2d');g.drawImage(im,8*48,0,48*14,94,0,0,48*14,94);PNG=c;L.doktor._fi=-1};im.src=pk7(BASIS+'../medicus-leute.png'+(V?'?v='+V:''));
 [5,6,7,8].forEach(function(n){var o=K.ortVon('kh-station-'+n);if(o)o.sub=TX.orte[n-5]});strichText();
 [['nachbar',{x:984,y:512,w:32,h:58}],['puppe',{x:366,y:502,w:60,h:66}]].forEach(function(q){var t=TX[q[0]],r=q[1];K.ort({id:'khs-'+q[0],name:t.name,sub:t.sub[LAUFNR%t.sub.length],rect:r,platzhalter:false,tuer:{x:r.x+r.w/2,y:r.y+r.h+6},anker:{x:r.x+r.w/2,y:r.y-4}})})}
function zu(){LAUFNR++;K=null;LT=[];SLOT=[null,null,null,null];DR=null;SEIL=null;WL=null;WU=[];TAF=[];L={};PNG=null;BUCH=null}
function stempelHtml(r,s){var c=getragen(r),l=TX.karte[c?'getragen':'bestanden'];return'<div class="khsUrteil khsU-'+s+'"><b>'+esc(TX.stempel[s])+'</b></div><p class="leise">'+esc(l[r.L[7].spruch%l.length])+' '+esc(TX.karte.rat)+'</p>'}
function stil(){W.stil();if(D.getElementById('khs2Stil'))return;var e=D.createElement('style');e.id='khs2Stil';e.textContent='#ludus4 .khsUrteil{margin:6px 0 4px}#ludus4 .khsUrteil b{display:inline-block;padding:3px 12px;border:3px solid currentColor;transform:rotate(-3deg);font-size:24px;letter-spacing:1px;color:#8e1f18}#ludus4 .khsU-talent b{color:#2f5a26}#ludus4 .khsU-super b{color:#8a5a00}#ludus4 .khsW{flex-wrap:wrap}#ludus4 .khsW span{min-width:28%}';D.head.appendChild(e)}
function karte(r){stil();var A=root.AT3ASSESS,s=root.AT3SPIEL;if(!r.k)urteil(r);var so=sorte(r);
 if(!W.probe()&&root.AT3TALENT&&root.AT3TALENT.zeige(r.id,{offen:true,kopf:stempelHtml(r,so)}))return D.getElementById('gm');      // GM4: Results im Gladiatormenü, Seite Talent, mit dem Stempel obenauf
 function einfach(){return X.karte('khs-ergebnis','<b>'+esc(r.name)+'</b>'+stempelHtml(r,so)+'<span class="leise">'+esc(TX.karte.ergebnis)+'</span>'+r.st.map(function(i){return'<div class="khsE"><b>'+(i+1)+'. '+esc(W.stationName(i))+'</b><br><i>“'+esc(W.spruch(r,i))+'”</i>'+W.werteHtml(r,i,true)+'</div>'}).join('')+'<p class="leise">'+esc(TX.karte.rest)+'</p>')}
 var k=einfach();if(!k||W.probe()||!s||!s.kandidat||!s.lf)return k;var id=r.id;
 // Im Spiel die volle Karte aus KH2: alle Werte, Seltenheit, Einordnung zum Antippen
 A.ergebnis(id,{el:k,offen:true,kopf:function(b){r.k={talent:b.talent,stufe:b.stufe,best:b.best,kw:b.kw};return stempelHtml(r,sorte(r))}}).then(function(ok){if(!ok&&K&&!k.hidden&&k.dataset.id==='assessment')einfach()});return k}
root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{};if(!K||!TX)return;if(d.id==='kh-strichliste')strichText()});
root.addEventListener('at3:l4u',function(){BUCH=null;if(K){strichText();if(L.strich)L.strich._fi=-1}});

root.L4KHSTATIONEN2={SZENE:SZENE,SZ:SZ,mess:M,doktor:function(an){DOK=!!an;if(L.doktor)L.doktor._fi=-1},getragen:getragen,wurfOrt:wurfOrt,buch:function(){return buch().slice()},
 stand:function(){return{slots:SLOT.map(function(r){return r?r.id:null}),leute:LT.map(function(r){return{id:r.id,modus:r.modus,u2:r.u2,t:r.t,los:!!r.los,x:r.x,y:r.y,stempel:r.stempel||null}}),doktor:DR?[DR.id,DR.u2]:null}},
 // Für Werkzeuge: Augenblick t der Station i (0–3) anhalten
 szene:function(i,t){var r=SLOT[i];if(!r)return false;r.modus='szene';r.los=true;r.t=t;r.stempel=i===3&&t>=STAMPF?sorte(r):null;if(braucht(r)>t)DR=r;else if(DR===r)DR=null;r.h=SZ[i].haltung(r.L[4+i].ausgang,t);r.x=r.h.x;r.y=r.h.y;W.setze(r);if(i===1)WL={a:r.L[5].ausgang,t:t};var j;for(j=0;j<3;j++){var o=WL&&wurfOrt(WL.a,j,WL.t),f=WU[j];f.o=o;if(o){f.x=Math.round(o.x);f.y=Math.round(o.y);f.fy=o.fuss?f.y+4:FY+5;f.bh=90;f.unten=40}else f.x=f.y=f.fy=-999}return true},
 bereit:Promise.all([root.fetch(BASIS+'../../sprache/kh-stationen-2-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error('kh-stationen-2-en.json '+r.status);return r.json()}),S1.bereit]).then(function(j){TX=j[0];
  S1.unten({kurz:kurz,malen:malen,kasten:kasten,nimm:nimm,takt:takt,auf:auf,zu:zu,karte:karte,zaehle:zaehle,tx:function(){return TX},leute:function(){return LT.filter(function(r){return !r.durch})},gehende:function(){return LT.filter(function(r){return r.durch&&!r.tot})},
   raus:function(r){var i=LT.indexOf(r);if(i<0)return;LT.splice(i,1);i=SLOT.indexOf(r);if(i>=0)SLOT[i]=null;if(DR===r)DR=null;if(SEIL===r)SEIL=null},blick:function(r){return r.modus==='szene'?r.slot:-1},
   station:function(r){if(r.modus==='szene')return r.slot;for(var i=7;i>=3;i--)if(r.offen[i])return i;return r.u2<0?4:r.slot}})}).catch(function(e){if(root.console)console.warn('KH8:',e)})};
})(typeof self!=='undefined'?self:this);
