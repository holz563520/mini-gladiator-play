// WAS DIE DATEI TUT: Assessment Center, Stationen 1 bis 4 (MEDICUS_FAHRPLAN.md, Schritt KH7): Waage, Sarg, Korridor und Nagelhocker auf der Etage −1 des Krankenhauses. self.L4KHSTATIONEN.
// · Wer: jeder Gladiator mit Fragezeichen, den das Assessment Center gerade prüft (AT3SPIEL.glad.per[id].u, .ua aus assessment.js). Wird er fertig, ohne dass jemand zugesehen hat, bleibt er bis zu
//   MERKEN Mann vorgemerkt und tritt beim nächsten Besuch auf. Nur Anzeige: gerechnet, verändert und gespeichert wird hier nichts, die Werte deckt der Weltkern nach seiner Spielstunde auf.
// · Ablauf: alle vier Stationen laufen im selben Takt (SZENE Sekunden Szene, dann rücken alle gleichzeitig nach rechts weiter), höchstens einer je Station, wer wartet, steht in der Schlange vor Station 1.
//   Die Laufwege (Schlange vorn, Weiterrücken dahinter) kreuzen sich nie gleichzeitig. Nach Station 4 geht es durch den Bogen hinab zu 5 bis 8 (KH8: nachher(fn) oder Ereignis kh:station4 {id}).
// · Verläufe: gut, mäßig, peinlich aus AT3ASSESS.lauf(g, id), also aus echten Werten und derselben Zahl wie auf der Ergebniskarte. Jede Szene ist eine reine Funktion der Zeit (SZ[i].haltung(ausgang, t)):
//   Skip kann nichts verändern, Prüfbilder zeigen jeden Augenblick. Danach klappt die Schiefertafel der Station auf, Ist → Soll.
// · Figuren: Grundstreifen aus leute.js und ein einziger Übungsstreifen 'pruefling' aus kampfkern.js (tragen, ziehen, hängen, erschrecken, Kopf schützen). Valeria trinkt Tee: Originalfigur aus
//   ludus/medicus-leute.png, nur vier Zellen; valeria(false) nimmt sie weg (KH9a).
// · Tafel am oberen Rand: wer dran ist, seine Werte, Follow (Kamera geht mit), Next man, Skip (Ergebnis sofort). Auf der Karte eines Gladiators der Knopf Watch.
// · Kosten: ein drawImage je Figur, kleine Dinge, nichts ohne offene Etage (außer alle 2 s ein Vergleich, ob sich die Übersicht geändert hat). Beim Verlassen ist alles frei.
// · KH8 (kh-stationen-2.js, dann gehen sie auch oben schneller: 190 statt 128 Punkte je Sekunde) hängt mit unten(o) die Stationen 5 bis 8 an: dann laufen alle acht, die Ergebniskarte kommt am Schluss, und wem oben nichts fehlt, der geht gleich hinunter. Ohne KH8 bleibt es bei vier.
// Texte sprache/kh-stationen-en.json und assessment-en.json. Notausschalter ?kh7=0 (auch ?kh=0, ?kh1=0, ?kh2=0).
(function(root){
'use strict';
function pk7(u){var F=self.AT3FELDFIGUR;return F?F.pfad(u):u}/* PK7a (feldfigur.js): neue Köpfe und Körper */
var X=root.L4KRANKENHAUS,U=root.L4U,L4=root.L4,B=root.L4UBAU,D=root.document;if(!X||!U||!B||!D)return;
if(/[?&]kh[27]?=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var SZENE=4.2,TEMPO=128,MERKEN=12,SICHT=4,P2=Math.PI/2,O='#1a110b',HOLZ=['#7a5a34','#5e4426','#3a2616','#94703f'],EISEN=['#3a3a3e','#6a6b71','#a3a5ac'],hs=B.hs;
var ID4=['weights','coffin','corridor','stool','exam','catch','pick','verdict'],UNTEN=null,DIREKT=null,GUT={gut:2,maessig:1,peinlich:0};
var TX=null,AX=null,K=null,LAUFNR=0,LISTE=new Map(),GESEHEN={},PERALT=null,SEED=null,PROBE=null,NACH=[],VAL=true;
var S=[null,null,null,null],Q=[],GEHT=[],phase='leer',zeit=0,uhr=0,letzterEin=-9,wen=null,folgt=false,KAM=null,DINGE=[],TAF=[],LETZT=[null,null,null,null],PNG=null,VB=null,BL=null,EL=null,ELS='';
var M={szenen:0,fertig:0,uebersprungen:0,fehler:'',takt:0};
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(a,k){return o[k]!=null?o[k]:a})}
function klemm(x,a,b){return x<a?a:x>b?b:x}
function anteil(t,a,b){return klemm((t-a)/(b-a),0,1)}
function weich(u){return u*u*(3-2*u)}
// Zwischenwert aus Stützstellen [[Zeit, Wert], …]
function bahn(L,t){if(t<=L[0][0])return L[0][1];for(var i=1;i<L.length;i++)if(t<L[i][0])return L[i-1][1]+(L[i][1]-L[i-1][1])*(t-L[i-1][0])/(L[i][0]-L[i-1][0]);return L[L.length-1][1]}
function schritt8(w){return Math.floor(w/5)&7}
function bis(){return UNTEN?8:4}
function vorname(n){return String(n||'').split(' ')[0]}

// ══════ Wer ist dran ══════
function betroffen(u){var A=root.AT3ASSESS;if(!A||!u)return[];return[0,1,2,3,4,5,6,7].slice(0,bis()).filter(function(i){return u===1||A.STATIONEN[i].werte.some(function(p){return!A.kennt(u,p)||p==='body'&&Array.isArray(u)&&u.some(function(q){return q.split(':')[0]==='body'})})})}
function uebersicht(){if(PROBE)return PROBE;var G=root.AT3SPIEL&&root.AT3SPIEL.glad;return G||null}
// Übersicht gegen die eigene Liste halten: neu Unbekannte dazu, Verschwundene weg, fertig Geprüfte vormerken
function pflegen(){var G=uebersicht();if(!G||!G.per||!root.AT3ASSESS)return;if(G.per===PERALT)return;PERALT=G.per;if(SEED!==(G.wseed|0)){SEED=G.wseed|0;LISTE.clear();GESEHEN={}}
 for(var w in GESEHEN)if(!G.per[w]||JSON.stringify(G.per[w].u||0)!==GESEHEN[w])delete GESEHEN[w];      // wer schon durch ist, kommt erst mit neuen Fragezeichen wieder
 var id,p,e;for(id in G.per){p=G.per[id];if(!p||!p.u||GESEHEN[id])continue;e=LISTE.get(+id);var st=betroffen(p.u);if(!st.length)continue;if(!e)LISTE.set(+id,e={id:+id});if(!e.r){e.st=st;e.alles=p.u===1}e.name=p.name;e.dran=!!p.ua;e.fertig=false}
 LISTE.forEach(function(e,id){var p=G.per[id];if(!p){LISTE.delete(id);if(e.r)raus(e.r);return}if(!p.u&&!e.fertig){e.fertig=true;e.dran=true}});
 var alt=[];LISTE.forEach(function(e){if(e.fertig&&!e.r)alt.push(e.id)});while(alt.length>MERKEN)LISTE.delete(alt.shift())}
function wartende(){var a=[];LISTE.forEach(function(e){if(e.dran&&!e.r&&!e.laedt)a.push(e)});return a.sort(function(p,q){return(q.zuerst|0)-(p.zuerst|0)||(q.fertig?1:0)-(p.fertig?1:0)})}
function daten(id){if(PROBE)return Promise.resolve(PROBE.g[id]);var Z=root.AT3SPIEL,k=Z&&Z.kern&&Z.kern();return k&&k.glaDaten?k.glaDaten({person:id}).then(function(r){return r&&r.g||null}):Promise.resolve(null)}
function kurz(g,i,r){if(i>3)return UNTEN?UNTEN.kurz(g,i,r):[];var A=root.AT3ASSESS,W=A.werte(g,A.STATIONEN[i]),n=[0,0,0],a=[0,0,0],b=[0,0,0];if(i)return W.map(function(w,j){return{n:TX.werte[w[0]]||w[0],i:Math.round(w[1]),s:w[2]==null?null:Math.round(w[2])}});
 W.forEach(function(w){var j=['strength','agility','robust'].indexOf(w[0].split('.')[1]);if(j<0)return;n[j]++;a[j]+=w[1];b[j]+=w[2]==null?w[1]:w[2]});return n.map(function(c,j){return{n:TX.koerper[j],i:c?Math.round(a[j]/c):0,s:c?Math.round(b[j]/c):0}})}

// ══════ Die vier Szenen ══════ haltung(ausgang, t) → {x, y, c Spalte, p 1 = Streifen pruefling, m gespiegelt, hoch, sitz, rot, haken {x, y, a, kopf}, stern, zitter, blitz [x, y, alter], schweiss}
var WX=180,HY=184,SY=230,SAX=60,SAY=22,KY=132,BALKEN=[0,1,2,3,4].map(function(i){return{x:786+i*32,l:i===4?84:70}}),TB=1.2,AB=.42;
function balkenW(t){return AB*Math.sin(2*Math.PI*t/TB)}
function gehX(L,t,o){var x=bahn(L,t),v=bahn(L,t+.03)-bahn(L,t-.03);o.x=x;o.c=Math.abs(v)<.05?8:schritt8(x);if(v<-.05)o.m=1;return o}
function geladen(t,l){for(var i=0;i<l.length;i++)if(t>=l[i][0]&&t<l[i][0]+.16)return[l[i][1],l[i][2],t-l[i][0]];return null}
var SZ=[
 {id:'weights',ein:[158,242],aus:[204,244],haltung:function(a,t){var o={x:178,y:242,c:8};if(t<.35)return gehX([[0,158],[.35,178]],t,o);
   if(a==='peinlich'){if(t<.6){o.p=1;o.c=10;return o}if(t<.9){var u=weich(anteil(t,.6,.9));o.x=WX;o.hoch=u*(242-HY-5);o.rot=Math.PI*u;o.pf=0;return o}
     if(t<3){o.haken={x:WX,y:HY+4,a:.34*Math.sin((t-.9)*4.4)*(1-.22*(t-.9)),kopf:1};o.c=t%1.1<.5?10:8;return o}
     if(t<3.18){o.x=WX;o.hoch=(1-anteil(t,3,3.18))*8;o.rot=P2+P2*(1-anteil(t,3,3.18));return o}o.x=186;if(t<3.8){o.rot=P2;o.stern=1;return o}o.rot=P2*(1-anteil(t,3.8,4.05));return gehX([[4.05,186],[4.2,204]],t,o)}
   if(t<.55){o.p=1;o.c=10;o.x=WX;o.hoch=14*anteil(t,.35,.55);return o}var ende=a==='gut'?3.3:3.1;
   if(t<ende){o.p=1;var z=a==='gut'?((t-.9)%.8)/.8:0;o.c=a==='gut'&&t>.9&&z>.25&&z<.75?9:8;o.haken={x:WX,y:HY+(a==='gut'?4:1),a:a==='gut'?.03*Math.sin(t*6):.26*Math.sin((t-.55)*4.2)*Math.exp(-(t-.55)*.35)};return o}
   if(t<ende+.15){o.x=WX;o.p=1;o.c=10;o.hoch=14*(1-anteil(t,ende,ende+.15));return o}
   if(a==='maessig'&&t<ende+.4){o.x=WX;o.sitz=.6*(1-anteil(t,ende+.15,ende+.4));return o}if(t<3.75){o.x=WX;o.c=t<3.55?10:11;return o}return gehX([[3.75,WX],[4.2,204]],t,o)}},
 {id:'coffin',ein:[360,256],aus:[498,252],haltung:function(a,t){var o={x:360,y:256,c:8};if(t<.3)return gehX([[0,360],[.3,376]],t,o);var an=anteil(t,.3,.42);
   if(a==='gut'){var h=anteil(t,.35,.7),w=weich(anteil(t,.7,3.35)),ph=(140-420*w)*Math.PI/180,ab=anteil(t,3.35,3.7);o.p=1;o.c=0;
     if(t<.7){o.x=376;o.y=256-4*an;o.sarg={kopf:1,hoch:-56*(1-h)};if(h<.4)o.c=11;return o}
     var ub=weich(anteil(t,.7,1.05));o.x=376+(432+SAX*Math.cos(ph)-376)*ub;o.y=252+(SY+SAY*Math.sin(ph)-252)*ub;o.m=Math.sin(ph)<0&&t<3.35?1:0;o.c=t<3.35?Math.floor(w*406/11)&3:0;
     if(t<3.7){o.sarg={kopf:1,hoch:-56*ab};return o}o.p=0;o.c=t<3.9?10:8;if(t<3.9)return o;var xe=o.x;return gehX([[3.9,xe],[4.2,498]],t,o)}
   if(a==='maessig'){var w2=anteil(t,.45,3.5),p2=(118-238*w2)*Math.PI/180,p3=p2+38*Math.PI/180,ru=Math.abs(Math.sin(t*5))*.012;p2-=ru;var a1=anteil(t,.3,.6),a2=weich(anteil(t,.45,1.1));o.x=376+(432+SAX*Math.cos(p2)-376)*a1;o.y=256+(SY+SAY*Math.sin(p2)-256)*a1;if(t<.45){o.c=t*12&1?2:4;return o}o.p=1;o.m=Math.sin(p2)<-.12?1:0;o.c=4+(Math.floor(w2*240/9)&3);
     o.zug={x:376+(432+SAX*Math.cos(p3)*1.04-376)*a2,y:252+(SY+SAY*Math.sin(p3)-252)*a2,deckel:t>2.1?1:0,ab:anteil(t,2.1,2.4)};if(t<3.5)return o;o.p=0;o.c=11;o.schweiss=1;var xs=432+SAX*Math.cos(-120*Math.PI/180),ys=SY+SAY*Math.sin(-120*Math.PI/180);o.x=xs;o.y=ys;o.m=0;o.zug={x:432+SAX*Math.cos(-82*Math.PI/180)*1.04,y:SY+SAY*Math.sin(-82*Math.PI/180),deckel:1,ab:1};
     return o}
   if(t<1.35){var z=anteil(t,.35,.95);o.x=376;o.y=256-2*an;o.p=1;o.c=z<.3?11:0;o.zitter=z>.3?1:0;o.sitz=z>.3?.55:.2;o.sarg={kopf:1,hoch:-56+38*weich(z),schief:.09*Math.sin(t*17)*z};return o}
   var f=anteil(t,1.35,1.6);o.x=376-4*f;o.y=254;if(t<3.35){o.rot=-P2*f;o.sarg={auf:1,dx:21*f,hoch:18*(1-f)*(f>0?1:0)+(f===1&&t%.62<.16?3:0),deckel:t>2.3&&t<2.95?1:0};o.pf=1;if(f===1)o.zitter=t%.62<.2?1:0;return o}
   o.rot=-P2*(1-anteil(t,3.35,3.7));o.stern=1;o.vor=6;return t<3.7?o:gehX([[3.7,372],[4.2,404]],t,Object.assign(o,{y:264}))}},
 {id:'corridor',ein:[752,252],aus:[948,252],haltung:function(a,t){var o={x:752,y:252,c:8};
   if(a==='gut'){if(t<2.3){gehX([[0,752],[.3,766],[2.3,886]],t,o);o.sitz=t<.3?0:.95;return o}if(t<3.05){var s=anteil(t,2.3,2.95);o.x=886+58*(1-(1-s)*(1-s));o.rot=-P2*anteil(t,2.3,2.42);o.staub=t<2.85?1:0;return o}
     o.x=946;if(t<3.35){o.rot=-P2*(1-anteil(t,3.05,3.3));return o}o.m=t<3.95?1:0;o.c=t<3.6?8:t<3.95?10:8;return o}
   if(a==='maessig'){if(t<2.95){gehX([[0,752],[.3,766],[2.6,898]],t,o);o.sitz=t<.3?0:.95*(1-anteil(t,2.55,2.75));if(t>2.62)o.c=11;return o}o.x=bahn([[3,898],[3.2,878]],t);o.blitz=geladen(t,[[3,906,210]]);
     if(t<3.65){o.p=1;o.c=11;o.stern=1;o.rot=-.28*(1-anteil(t,3.3,3.6));return o}gehX([[3.65,878],[4.2,948]],t,o);o.sitz=.95;o.stern=1;if(t<4.05){o.x=bahn([[3.65,878],[3.8,890],[4.05,934]],t)}return o}
   var L=[[0,752],[.55,770],[.6,770],[.75,756],[1.1,800],[1.2,801],[1.35,824],[1.8,836],[1.95,822],[2.4,834],[2.55,858],[2.95,868],[3,868],[3.15,852],[3.6,896],[3.8,934],[4.2,944]];gehX(L,t,o);o.m=0;o.blitz=geladen(t,[[.6,778,204],[1.2,794,204],[1.8,844,204],[2.4,826,204],[3,876,204],[3.6,890,204]]);
   var hit=[.6,1.2,1.8,2.4,3].filter(function(h){return t>=h&&t<h+.42})[0];if(hit!=null){var vo=hit===1.2||hit===2.4,u2=anteil(t,hit,hit+.42);o.p=1;o.c=vo?10:11;o.rot=(vo?.5:-.5)*Math.sin(Math.PI*u2)}if(t>.6)o.stern=1;
   if(t>=3.6){o.p=1;o.c=10;var f3=anteil(t,3.6,3.85);o.rot=P2*f3;o.hoch=22*f3*(1-f3)*2;o.staub=t>3.82&&t<4?1:0}return o}},
 {id:'stool',ein:[1056,246],aus:[1112,252],haltung:function(a,t){var o={x:1056,y:246,c:8};if(t<.4)return gehX([[0,1056],[.4,1090]],t,Object.assign(o,{y:246-4*anteil(t,0,.4)}));o.x=1090;o.y=242;
   if(a==='gut'){if(t<.55){o.sitz=.5;return o}if(t<3.6){o.c=9;return o}o.y=246;if(t<3.95){o.c=10;return o}return gehX([[3.95,1090],[4.2,1112]],t,o)}
   if(a==='maessig'){if(t<.55){o.sitz=.5;return o}if(t<3.1){var w=(t-.55)%.85;if(t>1.2&&w<.22){o.sitz=.45;o.zitter=1;o.c=10;return o}o.c=9;o.zitter=t>.9?1:0;o.schweiss=t>.9?1:0;return o}
     o.y=246;o.p=1;o.c=t<3.35?10:11;o.hoch=t<3.35?16*Math.sin(Math.PI*anteil(t,3.1,3.35)):0;o.schweiss=1;if(t<3.7)return o;o.p=0;return gehX([[3.7,1090],[4.2,1112]],t,o)}
   if(t<.55){o.sitz=.8;return o}var J=t<1.3?[.55,1.3,44]:t>=1.95&&t<2.85?[1.95,2.85,62]:null;if(J){var u=anteil(t,J[0],J[1]);o.p=1;o.c=10;o.hoch=4*J[2]*u*(1-u);o.y=242+4*u;o.blitz=geladen(t,[[J[0],1090,226]]);return o}
   if(t<1.5){o.y=246;o.c=11;o.schweiss=1;return o}if(t<1.95){o.y=246-4*anteil(t,1.5,1.7);o.sitz=.8*anteil(t,1.6,1.95);o.zitter=1;return o}
   o.y=246;o.stern=t<3.4?1:0;o.p=1;o.c=(t*8|0)&1?10:11;o.hoch=Math.abs(Math.sin((t-2.85)*9))*7;var x9=bahn([[2.85,1090],[3.3,1090],[4.2,1112]],t);o.x=x9;return o}}];
// Wo die Dinge einer Station stehen, wenn niemand (oder jemand) sie benutzt
function zeiger(a,t){if(!a||t<.55)return 0;if(a==='peinlich')return t<3?.05+.03*Math.sin(t*19):0;var e=a==='gut'?3.3:3.1;if(t>e)return Math.max(0,(a==='gut'?1:.5)-(t-e)*4);var z=a==='gut'?1:.5;return z*Math.min(1,(t-.55)*5)+.05*Math.sin(t*15)*Math.exp(-(t-.55))}

// ══════ Dinge ══════
function leinwand(w,h){return U.leinwand(w,h)}
var SARG=null,DECKEL=null,STAMM=null;
function sargMalen(){SARG=leinwand(66,22);var g=SARG.getContext('2d'),i,Z=root.L4MARKT&&root.L4MARKT.werk;
 for(i=0;i<16;i++){var e=i<8?Math.max(0,3-(i>>1)):Math.max(0,(i-8)>>1);R(g,e,5+i,66-2*e,1,O);if(i>0&&i<15)R(g,e+1,5+i,64-2*e,1,i<4?'#8a6238':i<11?'#6f4c2a':'#553820')}
 for(i=0;i<5;i++)R(g,5+i*13+(hs(i,1,7)*4|0),8+(hs(i,2,7)*10|0),8,1,'rgba(30,16,8,.45)');[9,54].forEach(function(x){R(g,x,5,3,16,EISEN[0]);R(g,x,6,1,14,EISEN[1])});R(g,22,16,8,2,EISEN[1]);R(g,38,16,8,2,EISEN[1]);R(g,14,8,38,7,'#d8caa0');R(g,14,8,38,1,'#efe0b4');if(Z)Z.klein(g,'HE TRIED',33,9,'#5a1712');
 DECKEL=leinwand(66,7);g=DECKEL.getContext('2d');for(i=0;i<6;i++){e=5-i;R(g,e,i,66-2*e,1,O);if(i&&i<6)R(g,e+1,i,64-2*e,1,i<2?'#a87c48':'#8a6238')}R(g,30,1,6,1,'#d9a93a');R(g,32,0,2,4,'#d9a93a');
 STAMM=leinwand(18,18);g=STAMM.getContext('2d');for(i=-9;i<9;i++){var w=Math.round(Math.sqrt(81-(i+.5)*(i+.5)));R(g,9-w,9+i,2*w,1,O);if(w>1)R(g,10-w,9+i,2*w-2,1,'#6a4a2a')}for(i=-6;i<6;i++){w=Math.round(Math.sqrt(36-(i+.5)*(i+.5)));R(g,9-w,9+i,2*w,1,'#c9a26a')}for(i=-4;i<4;i++){w=Math.round(Math.sqrt(16-(i+.5)*(i+.5)));R(g,9-w,9+i,2*w,1,'#a87c48')}R(g,7,7,4,4,'#c9a26a');R(g,8,8,2,2,'#7a5530');R(g,2,11,3,3,'#7a2018');R(g,4,13,2,3,'#5a1712')}
function sarg(g,x,y,o){o=o||{};g.save();g.translate(Math.round(x),Math.round(y));if(o.schief)g.rotate(o.schief);g.drawImage(SARG,-33,-22);var a=o.ab==null?1:o.ab;if(o.deckel){g.save();g.translate(-30,-17);g.rotate(-.3*a);g.drawImage(DECKEL,-3,-6);g.restore();R(g,-20,-17,46,2,'#0a0605')}else g.drawImage(DECKEL,-33,-23);g.restore()}
function ding(id,o){K.gehkarte.setze(o.fuss,2);return K.bild({id:'khs-'+id,x:o.x,y:o.y,w:o.w,h:o.h,fy:o.fy,fuss:o.fuss,male:o.male})}
function leben(id,r,fps,fy,male,ebene){var l=K.leben({id:'khs-'+id,rect:r,fps:fps,ebene:ebene||'sortiert',fy:fy,male:male});DINGE.push(l);return l}
function aktiv(i){return phase==='szene'&&S[i]&&S[i].dran?S[i]:null}
function ausgang(i){var r=aktiv(i);return r?r.L[i].ausgang:null}
function pfahl(g,x,y,h){R(g,x,y,8,h,O);R(g,x+1,y+1,6,h-2,HOLZ[1]);R(g,x+1,y+1,2,h-2,HOLZ[3]);for(var i=0;i<h/17;i++)R(g,x+3+(hs(i,x,3)*2|0),y+4+i*16,2,6,HOLZ[2])}
function kette(g,x,y0,y1){for(var y=y0,i=0;y<y1;y+=3,i++){R(g,x-1,y,3,3,O);R(g,x-(i&1?0:1),y,i&1?1:2,2,EISEN[2])}}
function dingeAn(){sargMalen();var i;
 // 1 Fleischwaage: Galgen, Zifferblatt, Kette, Haken; am Ausleger hängt noch der Schinken des Vormieters
 ding('galgen',{x:128,y:118,w:92,h:122,fy:236,fuss:{x:130,y:230,w:14,h:6},male:function(g){R(g,0,117,22,5,O);R(g,1,118,20,3,HOLZ[2]);pfahl(g,6,6,112);R(g,2,2,88,9,O);R(g,3,3,86,7,HOLZ[0]);R(g,3,3,86,2,HOLZ[3]);for(var q=0;q<22;q++){R(g,13+q,33-q,4,3,O);R(g,14+q,33-q,2,2,HOLZ[0])}
   kette(g,82,11,24);R(g,76,24,13,20,O);R(g,77,25,11,16,'#a85a4a');R(g,77,25,4,14,'#c97a62');R(g,79,38,7,5,'#e6d6b8');R(g,80,42,5,3,'#d8c8a8');R(g,10,60,22,15,O);R(g,11,61,20,13,'#d8caa0');var Z=root.L4MARKT&&root.L4MARKT.werk;if(Z){Z.klein(g,'PER',21,62,'#5a1712');Z.klein(g,'POUND',21,68,'#5a1712')}}});
 leben('waage',{x:158,y:128,w:44,h:70},20,239,function(g){var a=ausgang(0),z=zeiger(a,zeit),w=-2.3+4.6*z,dy=a&&z>.02?Math.round(z*4):0,q;kette(g,WX,128,134);for(q=-13;q<=13;q++){var h=Math.round(Math.sqrt(169-q*q));R(g,WX-h,147+q,2*h,1,O);h=Math.round(Math.sqrt(Math.max(0,121-q*q)));if(Math.abs(q)<11)R(g,WX-h,147+q,2*h,1,'#e9dcb6')}
   for(q=-5;q<=5;q++){var v=q*.46-P2;R(g,Math.round(WX+Math.cos(v)*9)-1,Math.round(147+Math.sin(v)*9)-1,2,2,q>3?'#a8322c':'#3a2616')}for(q=0;q<9;q++)R(g,Math.round(WX+Math.cos(w-P2)*q)-1,Math.round(147+Math.sin(w-P2)*q)-1,2,2,'#7a2018');R(g,WX-2,145,4,4,EISEN[0]);
   kette(g,WX,160,175+dy);haken(g,WX,175+dy)});
 // 2 Säule, an der jeder Sarg schon einmal angeeckt ist
 ding('saeule',{x:417,y:168,w:30,h:70,fy:236,fuss:{x:418,y:224,w:28,h:12},male:function(g){R(g,1,60,28,10,O);R(g,2,61,26,8,'#8a7f6c');R(g,2,61,26,2,'#b3a78f');R(g,5,8,20,53,O);for(var x=0;x<18;x++)R(g,6+x,9+(hs(x>>2,1,9)*7|0),1,52-(hs(x>>2,1,9)*7|0),x%5===0?'#6b6153':x<6?'#b3a78f':x<13?'#968a75':'#7a6f5d');for(var i=0;i<7;i++)R(g,7+(hs(i,2,9)*13|0),22+(hs(i,3,9)*30|0),4,2,'#5e4426');R(g,8,26,1,9,'#5d5345');R(g,9,34,1,6,'#5d5345');R(g,17,40,5,3,'#7a2018')}});
 K.gehkarte.setze({x:344,y:238,w:64,h:12},2);
 // 3 Der Korridor: Gestell mit fünf Balken an Ketten
 ding('gestell-l',{x:758,y:KY-6,w:16,h:118,fy:243,fuss:{x:759,y:238,w:14,h:5},male:function(g){pfahl(g,4,2,114);R(g,0,112,16,6,O);R(g,1,113,14,4,HOLZ[2])}});
 ding('gestell-r',{x:926,y:KY-6,w:16,h:118,fy:243,fuss:{x:927,y:238,w:14,h:5},male:function(g){pfahl(g,4,2,114);R(g,0,112,16,6,O);R(g,1,113,14,4,HOLZ[2])}});
 leben('balken',{x:752,y:KY-8,w:196,h:102},30,244,function(g,t){var w=balkenW(phase==='szene'?zeit:uhr);R(g,756,KY-7,188,9,O);R(g,757,KY-6,186,7,HOLZ[0]);R(g,757,KY-6,186,2,HOLZ[3]);BALKEN.forEach(function(b,i){var x=b.x+Math.sin(w)*b.l,y=KY+Math.cos(w)*b.l,n=Math.floor(b.l/4)-2;for(var j=0;j<n;j++){var u=(j+.5)/(n+2);R(g,Math.round(b.x+(x-b.x)*u)-1,Math.round(KY+2+(y-KY)*u),2,3,j&1?EISEN[1]:EISEN[2])}g.drawImage(STAMM,Math.round(x)-9,Math.round(y)-9);if(i===4)R(g,Math.round(x)-1,Math.round(y)-5,2,2,'#c04a38')})});
 // 4 Nagelhocker und Valerias Teetisch
 leben('hocker',{x:1074,y:216,w:32,h:28},8,240,function(g){var r=aktiv(3),krumm=r&&r.L[3].ausgang==='gut'&&zeit>1.4;[1077,1097].forEach(function(x){R(g,x,229,5,14,O);R(g,x+1,229,3,13,HOLZ[1])});R(g,1075,223,30,7,O);R(g,1076,224,28,5,HOLZ[0]);R(g,1076,224,28,1,HOLZ[3]);R(g,1083,226,6,2,'#7a2018');for(var q=0;q<9;q++){var x=1077+q*3;if(krumm){R(g,x,222,3,1,EISEN[2]);R(g,x+2,221,1,1,EISEN[1])}else{R(g,x,218,1,6,'#d3d6da');R(g,x+1,219,1,5,EISEN[0])}}});
 ding('tisch',{x:1118,y:208,w:22,h:34,fy:241,fuss:{x:1120,y:236,w:18,h:5},male:function(g){R(g,9,15,4,17,O);R(g,10,15,2,16,HOLZ[1]);R(g,5,30,12,3,O);R(g,0,11,22,5,O);R(g,1,12,20,3,'#e9dcb6');R(g,3,15,2,3,'#e9dcb6');R(g,16,15,2,4,'#e9dcb6');R(g,5,2,11,9,O);R(g,6,3,9,7,'#8fa9b0');R(g,6,3,9,2,'#c3d6da');R(g,9,0,3,2,O);R(g,16,4,3,2,O);R(g,2,5,3,4,O);R(g,18,9,3,3,'#c9a26a')}});
 ding('stuhl',{x:1138,y:200,w:26,h:42,fy:239,fuss:{x:1140,y:234,w:22,h:5},male:function(g){R(g,18,0,7,40,O);R(g,19,1,5,38,HOLZ[1]);R(g,19,1,2,38,HOLZ[3]);R(g,2,20,20,6,O);R(g,3,21,18,4,'#8e2a1c');R(g,3,25,4,15,O);R(g,4,25,2,14,HOLZ[1]);R(g,1,19,20,3,'#e8dfc8')}});      // das Kissen gehörte einem Patienten
 leben('valeria',{x:1124,y:176,w:44,h:74},6,240.5,valeriaMalen);
 // Schiefertafeln an der Wand
 [[226,106],[390,106],[948,106],[1046,106]].forEach(function(p,i){var T={x:p[0],y:p[1],c:leinwand(168,76),auf:-9,l:null};T.l=leben('tafel-'+i,{x:p[0],y:p[1],w:84,h:38},.2,145,function(g){var u=uhr-T.auf,s=u<.34?Math.abs(Math.cos(u/.34*Math.PI)):1,h=Math.max(1,Math.round(38*s));g.drawImage(T.c,0,0,168,76,T.x,T.y+((38-h)>>1),84,h)});TAF.push(T);tafel(i,null)})}
function haken(g,x,y){R(g,x-1,y,3,5,O);R(g,x,y,1,5,EISEN[2]);[[0,5],[1,6],[2,7],[2,8],[2,9],[1,10],[0,11],[-1,11],[-2,10],[-3,9],[-3,8]].forEach(function(q){R(g,x+q[0]-1,y+q[1]-1,3,3,O)});[[0,5],[1,6],[2,7],[2,8],[2,9],[1,10],[0,11],[-1,11],[-2,10],[-3,9],[-3,8]].forEach(function(q){R(g,x+q[0],y+q[1],1,1,EISEN[2])})}
function tafel(i,r){var T=TAF[i];if(!T)return;var g=T.c.getContext('2d'),W=r?kurz(r.g,i):[0,1,2].map(function(j){return{n:i?TX.werte[Object.keys(TX.werte)[(i-1)*3+j]]:TX.koerper[j],i:null}});g.setTransform(1,0,0,1,0,0);R(g,0,0,168,76,O);R(g,2,2,164,72,HOLZ[0]);R(g,6,6,156,64,'#27332d');g.font='16px "AT3 Text",monospace';g.textBaseline='top';
 W.slice(0,3).forEach(function(w,j){var y=8+j*21;g.fillStyle='#d8d2c4';g.textAlign='left';g.fillText(w.n,11,y);g.textAlign='right';g.fillStyle=w.i==null?'#8f9a8c':w.s>=70?'#a8d68a':w.s>=50?'#f0dfa0':'#e89a80';g.fillText(w.i==null?'?':w.i+'→'+(w.s==null?'–':w.s),158,y)});if(r)T.auf=uhr;T.wer=r?r.id:null;T.l._fi=-1}
// Valeria: vier Zellen aus dem Bild vom Spielfeld (steht, blinzelt, Hand oben zweimal), nach links gewandt; sitzen wie die Gladiatoren (Beine gestaucht)
function valeriaHolen(){var nr=LAUFNR,im=new root.Image();im.onload=function(){if(nr!==LAUFNR||!K)return;var c=leinwand(48*4,94),g=c.getContext('2d');[8,18,14,15].forEach(function(s,i){g.drawImage(im,s*48,3*94,48,94,i*48,0,48,94)});PNG=c};im.src=pk7(BASIS+'../medicus-leute.png'+(V?'?v='+V:''))}
function valeriaMalen(g,t){if(!VAL)return;if(root.L4VALBILD&&teeNeu(g,t)||!PNG)return;var a=ausgang(3),u=(uhr+.9)%2.6,trinkt=u<1&&!(VB&&uhr<VB),c=trinkt?2+(u*4&1):t%3.4<.2?1:0,X0=1150,Y=241,h=52,b=86-h;      // Oberkörper bis zur Hüfte, dann die Beine kurz
 g.drawImage(PNG,c*48,0,48,b+18,X0-24,Y-86+17,48,b+18);g.drawImage(PNG,c*48,b+18,48,94-b-18,X0-24,Y-86+17+b+18,48,94-b-18-17);
 var tx=trinkt?1140:1137,ty=trinkt?191:210;R(g,tx-3,ty,7,5,O);R(g,tx-2,ty+1,5,3,'#f1ecdc');R(g,tx-2,ty+1,5,1,'#8a5a2c');if(!trinkt)for(var i=0;i<3;i++)R(g,tx-2+i*2,ty-3-((t*5+i*3)%6|0),1,2,'rgba(230,230,220,.5)')}

// KH6d3: neuer Pixelstil, Tasse fest in der Hand; Zellen 20 (Schoß) und 19, 20 der zweiten Zeile (Mund, blinzelt)
function teeNeu(g,t){var B=root.L4VALBILD,u=(uhr+.9)%2.6,trinkt=u<1&&!(VB&&uhr<VB);if(!B.tee(g,trinkt?19:20,1150,241,trinkt||t%3.4<.2?1:0))return false;if(!trinkt)for(var i=0;i<3;i++)R(g,1135+i*2,211-((t*5+i*3)%6|0),1,2,'rgba(230,230,220,.5)');return true}

// ══════ Figuren ══════
function neu(e,g){var id=e.id,r={id:id,e:e,name:e.name||g.name||'',g:g,st:e.st,alles:e.alles,L:null,x:640,y:172,row:0,c:8,h:null,w:0,slot:-1,platz:-1,weg:null,offen:{},dran:false};r.L=root.AT3ASSESS.lauf(g,id).slice(0,bis());if(e.aus)e.aus.forEach(function(a,i){if(a&&r.L[i])r.L[i]=Object.assign({},r.L[i],{ausgang:a})});e.r=r;
 r.f=K.figur({id:'khs-mann-'+id,x:-999,y:-999,fy:-999,bw:26,bh:62,tw:14,th:L4.MASS,name:r.name,pid:id,male:function(g){malen(g,r)},tippen:function(){waehle(r)}});return r}
function bilder(r){var LL=root.L4LEUTE;if(!LL)return;r.b=LL.bild(r.id);if(r.slot>=0||r.unten||r.platz>=0&&r.platz<2){var s=LL.uebung&&LL.uebung(r.id,'pruefling',0);r.p=s&&s.bild?s:null}}
function zelle(g,b,c,row,x,y,schnitt){var k=b.k||1,h=schnitt?Math.min(b.ch,Math.ceil(b.ay)+(schnitt===2?0:1)):b.ch;g.drawImage(b.bild,c*b.cw,row*b.ch,b.cw,h,x-b.ax*k,y-b.ay*k,b.cw*k,h*k)}
function kopfPunkt(r,h){var y=r.y-(h&&h.hoch||0);if(h&&h.haken)return[h.haken.x-Math.sin(h.haken.a)*(h.haken.kopf?52:-4),h.haken.kopf?h.haken.y+52*Math.cos(h.haken.a):h.haken.y-4];if(h&&Math.abs(h.rot||0)>1)return[r.x+(h.rot>0?24:-24),y-12];return[r.x+Math.sin(h&&h.rot||0)*24,y-L4.MASS+(h&&h.sitz||0)*13+(h&&h.c===9&&!h.p?13:0)]}
function malen(g,r){var h=r.h,x=Math.round(r.x),y=Math.round(r.y),b=h&&h.p&&r.p&&r.p.bild?r.p:r.b,row=0,c,i;
 if(!b||!b.bild){R(g,x-5,y-34,10,20,'#6f8a86');R(g,x-4,y-46,8,11,'#b58a5e');R(g,x-4,y-14,3,14,'#7a5a3a');R(g,x+1,y-14,3,14,'#7a5a3a');return}
 if(!h){if(r.tief>0){var k=b.k||1,sh=Math.floor((b.ay*k-r.tief)/k);if(sh>0)g.drawImage(b.bild,r.c*b.cw,r.row*b.ch,b.cw,sh,x-b.ax*k,y-b.ay*k+r.tief,b.cw*k,sh*k);return}zelle(g,b,r.c,r.row,x,y);if(r.unten&&UNTEN)UNTEN.malen(g,r,null,x,y);return}
 c=b===r.p?h.c:h.p?(h.c===10?10:h.c<8?h.c:8):h.c;if(h.zitter)x+=(uhr*30|0)&1?1:-1;var hoch=Math.round(h.hoch||0);if(b!==r.p&&h.m){row=1;h=Object.assign({},h,{m:0})}
 if(hoch>2)R(g,x-8,y-1,17,3,'rgba(0,0,0,.25)');if(h.sarg&&h.sarg.auf&&h.rot)R(g,x-34,y-2,74,4,'rgba(0,0,0,.3)');
 g.save();if(h.clip){g.beginPath();g.rect(h.clip[0],h.clip[1],h.clip[2],h.clip[3]);g.clip()}
 if(h.haken){R(g,WX-9,y-1,18,3,'rgba(0,0,0,.25)');g.translate(h.haken.x,h.haken.y);g.rotate(h.haken.a+(h.haken.kopf?Math.PI:0));if(h.haken.kopf)zelle(g,b,c,row,0,2,2);else{var hd=b===r.p&&b.hand&&b.hand[c]||[2,-48];zelle(g,b,c,row,-hd[0],-hd[1]-1,1)}}
 else if(Math.abs(h.rot||0)>.015){var mi=h.pf===0?0:24,u=Math.min(1,Math.abs(h.rot)/P2);g.translate(x,y-hoch-mi+u*(mi?15:0));g.rotate(h.rot);if(h.m)g.scale(-1,1);zelle(g,b,c,row,0,mi,1)}
 else{g.translate(x,y-hoch);if(h.m)g.scale(-1,1);if(h.sitz>.05){var k2=b.k||1,hu=Math.round(17/k2),v=Math.round(hu*k2*.76*h.sitz),o=Math.floor(b.ay)-hu;g.drawImage(b.bild,c*b.cw,row*b.ch,b.cw,o,-b.ax*k2,-b.ay*k2+v,b.cw*k2,o*k2);g.drawImage(b.bild,c*b.cw,row*b.ch+o,b.cw,b.ch-o,-b.ax*k2,-b.ay*k2+o*k2+v,b.cw*k2,(b.ch-o)*k2-v)}else zelle(g,b,c,row,0,0,hoch>2?1:0)}
 g.restore();
 if(h.haken&&h.haken.kopf)haken(g,WX,h.haken.y-9);
 if(h.sarg){if(h.sarg.auf)sarg(g,x+h.sarg.dx,y-2-(h.sarg.hoch||0),{deckel:h.sarg.deckel});else{var s=h.sitz?Math.round(13*h.sitz):0;sarg(g,x+(h.sarg.hoch<-20?6*(-h.sarg.hoch-20)/36:0),y-L4.MASS+3+s-h.sarg.hoch,{schief:h.sarg.schief})}}
 var ko=kopfPunkt(r,h);if(h.stern)for(i=0;i<3;i++){var a=uhr*5+i*2.1;R(g,Math.round(ko[0]+Math.cos(a)*11),Math.round(ko[1]-3+Math.sin(a)*3),2,2,i?'#f0d878':'#fff6d0')}
 if(h.schweiss)for(i=0;i<3;i++){var q=(uhr*1.6+i/3)%1;R(g,Math.round(ko[0]+(i-1)*9+(i-1)*q*4),Math.round(ko[1]+4+q*q*13),1,3,'#a9d3e6')}
 if(h.staub)for(i=0;i<5;i++){q=(uhr*2+i/5)%1;R(g,Math.round(x-10-q*18+i*3),Math.round(y-2-q*7),3,2,'rgba(200,186,160,'+(.6*(1-q)).toFixed(2)+')')}
 if(h.blitz){var bx=Math.round(h.blitz[0]),by=Math.round(h.blitz[1]),w=h.blitz[2]<.08?9:6;R(g,bx-w,by,2*w+1,1,'#fff3c4');R(g,bx,by-w,1,2*w+1,'#fff3c4');R(g,bx-3,by-3,2,2,'#ffc850');R(g,bx+3,by+2,2,2,'#ffc850');R(g,bx-1,by-1,3,3,'#fff')}if(r.unten&&UNTEN)UNTEN.malen(g,r,h,x,y)}
function setze(r){var f=r.f,h=r.h,gross=!!(h&&(h.haken||h.sarg||h.rot||h.hoch>2||h.staub||h.blitz));f.x=Math.round(r.x);f.y=f.fy=Math.round(r.y)+(h&&h.vor||0);f.bw=gross?64:28;f.bh=gross?78+Math.ceil(h.hoch||0)+(h.haken?20:0):64+(h&&h.vor||0);f.unten=gross?24:10;f.th=L4.MASS;if(r.unten&&UNTEN)UNTEN.kasten(r,f)}
// Der Sarg, wenn ihn keiner trägt: liegt links vor der Säule; wer ihn liegen lässt, dem hüpft er von selbst zurück (der Insasse kennt den Weg)
var SG={x:376,y:252,hx:376,hy:252,f:null};
function sargAn(){SG.x=SG.hx=376;SG.y=SG.hy=252;SG.hoch=0;SG.weg=false;SG.f=K.figur({id:'khs-sarg',x:376,y:252,fy:252,bw:44,bh:40,tw:33,th:24,male:function(g){if(SG.weg)return;R(g,SG.x-31,SG.y-1,62,3,'rgba(0,0,0,.35)');sarg(g,SG.x,SG.y-SG.hoch,{deckel:SG.deckel,ab:SG.ab,schief:SG.schief})},tippen:function(){U.hinweis(TX.sarg[Math.floor(uhr)%TX.sarg.length])}})}
function sargTakt(){var r=aktiv(1),h=r&&r.h;SG.weg=false;SG.hoch=0;SG.schief=0;SG.deckel=0;SG.ab=1;
 if(h&&h.sarg){SG.weg=true;SG.x=r.x+(h.sarg.dx||0);SG.y=r.y}else if(h&&h.zug){SG.x=h.zug.x;SG.y=h.zug.y;SG.deckel=h.zug.deckel;SG.ab=h.zug.ab}
 else if(Math.hypot(SG.x-SG.hx,SG.y-SG.hy)>2&&!(r&&zeit>3)){var dx=SG.hx-SG.x,dy=SG.hy-SG.y,zx=dx,zy=dy;if(SG.y<240&&Math.abs(SG.x-432)<62){zx=-1;zy=SG.x<374?1:0;if(SG.x>432){zx=1}}var d=Math.hypot(zx,zy)||1,w=Math.min(Math.hypot(dx,dy),170*M.dt);SG.x+=zx/d*w;SG.y+=zy/d*w;SG.hoch=Math.abs(Math.sin(uhr*13))*6;SG.schief=.08*Math.sin(uhr*13)}else if(!r){SG.x=SG.hx;SG.y=SG.hy}
 var f=SG.f;f.x=Math.round(SG.x);f.y=f.fy=Math.round(SG.y)+(SG.y>236?-2:0)}

// ══════ Takt ══════
var KOPF=[120,318],AB_=36;
function platzXY(i){return[KOPF[0]+i*AB_,KOPF[1]]}
function lauf(r,w,v){r.weg=w;r.v=v||(UNTEN?190:TEMPO);r.h=null}
function laufe(r,dt){if(!r.weg)return true;var w=r.v*dt,z;while(r.weg.length&&w>0){z=r.weg[0];var dx=z[0]-r.x,dy=z[1]-r.y,d=Math.hypot(dx,dy);if(Math.abs(dx)>1)r.row=dx<0?1:0;if(d<=w){r.x=z[0];r.y=z[1];r.weg.shift();w-=d;r.w+=d}else{r.x+=dx/d*w;r.y+=dy/d*w;r.w+=w;w=0}}r.c=schritt8(r.w);if(!r.weg.length){r.weg=null;r.c=8;return true}return false}
function raus(r){if(!r)return;if(K)K.entferne(r.f.id);var LL=root.L4LEUTE;if(LL&&LL.uebungFrei)LL.uebungFrei(r.id);var i=S.indexOf(r);if(i>=0)S[i]=null;i=Q.indexOf(r);if(i>=0){Q.splice(i,1);ruecken()}i=GEHT.indexOf(r);if(i>=0)GEHT.splice(i,1);if(DIREKT===r)DIREKT=null;if(UNTEN)UNTEN.raus(r);r.tot=true;if(r.e.r===r)r.e.r=null;if(wen===r)waehle(alle()[0]||null)}
function ruecken(){Q.forEach(function(r,i){if(r.platz===i)return;r.platz=i;var p=platzXY(i),da=r.weg&&r.y<KOPF[1]-6;lauf(r,da?[[640,KOPF[1]],p]:[p],110)})}
function erledigt(r){var p=PERALT&&PERALT[r.id];if(p&&p.u)GESEHEN[r.id]=JSON.stringify(p.u);LISTE.delete(r.id);M.fertig++}
// Nächster aus der Liste kommt die Treppe herunter; nur wenn die Szene noch lange genug läuft, damit er die Laufbahn frei findet
function einlass(){var W=wartende();if(!W.length||Q.length>=SICHT||uhr-letzterEin<1.1||phase==='gehen'||phase==='szene'&&zeit>SZENE-2.4)return;var e=W[0];if(nurUnten(e)&&DIREKT){e=W.filter(function(x){return !nurUnten(x)})[0];if(!e)return}holen(e)}
function nurUnten(e){return !!UNTEN&&!e.st.some(function(i){return i<4})}
// KH8: Wem oben nichts fehlt, der geht vorn an den Stationen vorbei zum Bogen und wartet dort, bis er frei ist
function direktTakt(dt){var r=DIREKT;if(!r)return;bilder(r);if(r.sinkt!=null){r.sinkt+=dt;r.tief=r.sinkt*70;r.y=316+r.sinkt*8;r.c=schritt8(r.w+=dt*60);if(r.tief>54){DIREKT=null;hinab(r)}}else if(laufe(r,dt)){if(r.amBogen){r.sinkt=0;r.row=0}else if(!GEHT.some(function(q){return q.geht})&&(!S[3]||phase==='szene'&&zeit<SZENE-1.4)){r.amBogen=1;lauf(r,[[1198,316]])}else r.row=0}if(!r.tot)setze(r)}
function hinab(r){r.tief=0;r.sinkt=null;r.geht=false;r.h=null;r.unten=true;r.f.x=r.f.y=r.f.fy=-999;r.x=r.y=-999;UNTEN.nimm(r)}
function holen(e,sofort){e.laedt=true;var nr=LAUFNR;letzterEin=uhr;return daten(e.id).then(function(g){e.laedt=false;if(nr!==LAUFNR||!K||e.r)return;if(!g){LISTE.delete(e.id);return}
  if(!sofort&&(phase==='gehen'||phase==='szene'&&zeit>SZENE-2.3))return;var r=neu(e,g);if(nurUnten(e)){if(DIREKT){raus(r);return}DIREKT=r;r.y=318;r.platz=-1;if(sofort){r.x=1160;r.row=0}else{r.y=172;lauf(r,[[640,318],[1160,318]])}if(!wen){waehle(r);folge(true)}return}r.platz=Q.length;Q.push(r);var p=platzXY(r.platz);if(sofort){r.x=p[0];r.y=p[1];r.row=1}else lauf(r,[[640,KOPF[1]],p],110);if(!wen){waehle(r);folge(true)}},function(x){e.laedt=false;M.fehler=String(x&&x.message||x)})}
function naechster(r,i){for(var j=i+1;j<4;j++)if(r.st.indexOf(j)>=0){var frei=true;for(var k=i+1;k<=j;k++)if(S[k])frei=false;return frei?j:i+1}return 4}
function weiter(){phase='gehen';zeit=0;GEHT=[];var alt=S.slice(),ziel=[null,null,null,null],i,r;
 for(i=3;i>=0;i--){r=alt[i];if(!r)continue;var n=naechster(r,i),w=[[r.x+(n===4?14:22),r.y<240?Math.max(r.y,250):272],[r.x+(n===4?26:40),n===4?292:286]];if(r.y<236)w.unshift([500,226],[512,250]),w[2]=[520,272],w[3]=[532,286];
  if(n===4){w.push([1198,298],[1198,316]);r.geht=true}else{var e=SZ[n].ein;w.push([e[0]-34,286],[e[0],e[1]]);ziel[n]=r}lauf(r,w);r.slot=n<4?n:3;GEHT.push(r)}
 S=ziel;r=Q[0];if(r&&!r.weg&&!S[0]&&bereit(r)){Q.shift();var z=naechster(r,-1);if(z>3)z=0;for(i=0;i<=z;i++)if(S[i])z=0;S[z]=r;r.platz=-1;r.slot=z;lauf(r,z?[[150,286],[SZ[z].ein[0]-34,286],SZ[z].ein.slice()]:[[122,270],SZ[0].ein.slice()]);GEHT.push(r);ruecken()}
 if(!GEHT.length)phase='leer'}
function bereit(r){if(r.p&&r.b)return true;r.seit=r.seit||uhr;return uhr-r.seit>6}
function beginnen(){phase='szene';zeit=0;for(var i=0;i<4;i++){var r=S[i];if(!r)continue;r.dran=r.st.indexOf(i)>=0;M.szenen+=r.dran?1:0}}
function szenenEnde(){for(var i=0;i<4;i++){var r=S[i];if(!r||!r.dran)continue;r.offen[i]=1;r.dran=false;tafel(i,r)}tafelNeu()}
function takt(dt){if(!K)return;var t0=root.performance.now();M.dt=dt;uhr+=dt;if((M.n=(M.n|0)+1)%30===1){pflegen();var ids=alle().map(function(r){return r.id});if(ids.length&&root.L4LEUTE&&root.L4LEUTE.nahe)root.L4LEUTE.nahe(ids)}
 var A=S.concat(Q,GEHT.filter(function(r){return r.geht})).filter(Boolean),i,r;A.forEach(bilder);einlass();Q.forEach(function(r){if(laufe(r,dt)&&!r.weg)r.row=r.platz?1:1});
 if(phase==='leer'){if(S.some(Boolean)||Q[0]&&!Q[0].weg&&bereit(Q[0]))weiter()}
 else if(phase==='gehen'){var da=true;for(i=GEHT.length-1;i>=0;i--){r=GEHT[i];if(r.sinkt!=null){r.sinkt+=dt;r.tief=r.sinkt*70;r.y=316+r.sinkt*8;r.c=schritt8(r.w+=dt*60);if(r.tief>54)fort(r);else da=false}else if(!laufe(r,dt))da=false;else if(r.geht){r.sinkt=0;r.row=0;da=false}}
  if(da){GEHT=[];if(S.some(Boolean))beginnen();else phase='leer'}}
 else{zeit+=dt;if(zeit>=SZENE){zeit=SZENE;stellen();szenenEnde();weiter()}}
 stellen();sargTakt();A.forEach(function(r){if(!r.tot&&!r.unten)setze(r)});direktTakt(dt);if(UNTEN)UNTEN.takt(dt,uhr);kamera(dt);blaseTakt();tafelNeu();M.takt=M.takt*.95+(root.performance.now()-t0)*.05}
function stellen(){if(phase!=='szene')return;for(var i=0;i<4;i++){var r=S[i];if(!r)continue;var h=r.dran||r.offen[i]&&zeit>=SZENE?SZ[i].haltung(r.L[i].ausgang,zeit):{x:SZ[i].ein[0]+8,y:SZ[i].ein[1]+6,c:zeit%2<1?10:11};r.h=h;r.x=h.x;r.y=h.y;r.row=0}}
function fort(r){var id=r.id,e=r.e;if(UNTEN){var j=GEHT.indexOf(r);if(j>=0)GEHT.splice(j,1);S.forEach(function(q,i){if(q===r)S[i]=null});hinab(r);melden(r);return}erledigt(r);var war=wen===r;raus(r);melden(r);if(war&&!wen)karte(r)}
function melden(r){NACH.forEach(function(f){try{f(r)}catch(x){M.fehler=String(x)}});var ev;try{ev=new root.CustomEvent('kh:station4',{detail:{id:r.id}})}catch(x){return}root.dispatchEvent(ev)}

// ══════ Kamera, Valerias Blase ══════
function folge(an){folgt=!!an&&!!wen;KAM=null;KSTILL=-1;ELS='';if(folgt&&K){var c=K.kamera();if(c.z<1)KZ=Math.min(c.zmax||3,1.5);else KZ=c.z}}
var KZ=1.2,KSTILL=-1;
function kamera(dt){if(!folgt||!wen||wen.tot)return;var c=K.kamera();if(KAM&&(Math.abs(c.x-KAM.x)>1.5||Math.abs(c.y-KAM.y)>1.5||Math.abs(c.z-KAM.z)>.02)){folgt=false;KAM=null;ELS='';return}      // der Spieler schiebt selbst
 var r=wen,un=r.unten,i=un?UNTEN.blick(r):phase==='szene'&&r!==DIREKT?r.slot:-1,zx=un?i<0&&r.x<0?1150:i>=0?[0,0,0,0,1052,800,424,196][i]:r.x:i>=0?[190,432,848,1098][i]:r.x,yo=un?i===7&&c.cw<600?292:336:0,u=KAM?Math.min(1,dt*3.5):1,n={x:c.x+(zx-c.x)*u,y:c.y+((c.cw<600?172:214)+yo-c.y)*u,z:c.z+(KZ-c.z)*u};if(Math.abs(n.x-c.x)<.12&&Math.abs(n.y-c.y)<.12&&Math.abs(n.z-c.z)<.002){KAM=c;return}if(i>=0&&KSTILL===i&&KAM)return;KAM=K.kamera(n);KSTILL=i>=0&&Math.abs(KAM.x-c.x)+Math.abs(KAM.y-c.y)+Math.abs(KAM.z-c.z)*50<.1?i:-1}      // am Kartenrand kommt die Kamera nicht weiter: dann ruht sie
function blaseTakt(){if(!BL)return;if(phase==='szene'&&S[3]&&S[3].dran&&VAL&&PNG&&BL.fuer!==S[3]&&zeit>1.5){BL.fuer=S[3];var l=TX.valeria[S[3].L[3].ausgang];sprich(l[S[3].L[3].spruch%l.length],1150,176,2.6)}if(BL.rect.w&&uhr>BL.bis){blaseWeg();BL.rect.x=BL.rect.y=-99;BL.rect.w=BL.rect.h=0;VB=null}}
// SPR4b: neue Blase (X.rede); BL ist dann nur noch der Merker
function blaseWeg(){if(BL&&BL.h){BL.h.zu();BL.h=null}}
function sprich(t,x,y,s){if(!BL.c){blaseWeg();var h=X.rede.sag('khs',function(){return{x:x,y:y+(x===1150?22:28)}},t,{ms:s*1000});if(h){BL.h=h;BL.rect.w=1;BL.bis=uhr+Math.max(s,h.dauer/1000);VB=x===1150?BL.bis:null}return}var g=BL.c.getContext('2d'),z=[''],mx=0;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,300,96);g.font='18px "AT3 Text",monospace';t.split(' ').forEach(function(w){var v=z[z.length-1]?z[z.length-1]+' '+w:w;if(g.measureText(v).width>250&&z[z.length-1])z.push(w);else z[z.length-1]=v});z=z.slice(0,3);z.forEach(function(q){mx=Math.max(mx,g.measureText(q).width)});
 var w=Math.ceil(mx/2)+12,h=z.length*11+8,lx=x===1150?1236-w:klemm(Math.round(x-w/2),44,1236-w),m=klemm(x-lx,8,w-8);g.scale(2,2);R(g,1,0,w-2,h,'#3a2616');R(g,0,1,w,h-2,'#3a2616');R(g,2,1,w-4,h-2,'#f3e2b8');R(g,1,2,w-2,h-4,'#f3e2b8');m=Math.min(m,w-6);R(g,m-3,h-1,6,2,'#3a2616');R(g,m-1,h+1,2,3,'#3a2616');R(g,m-2,h-2,4,2,'#f3e2b8');g.setTransform(1,0,0,1,0,0);g.font='18px "AT3 Text",monospace';g.textBaseline='top';g.fillStyle='#2a1a10';z.forEach(function(q,i){g.fillText(q,12,8+i*22)});
 BL.rect.w=w;BL.rect.h=h+5;BL.rect.x=x===1150?Math.min(x-m,1236-w):lx;BL.rect.y=y-h-5;BL.bis=uhr+s;VB=x===1150?BL.bis:null;BL.l._fi=-1}

// ══════ Tafel am Rand, Ergebnis ══════
function stil(){if(D.getElementById('khsStil'))return;var s=D.createElement('style');s.id='khsStil';s.textContent='#ludus4 .khsTafel{position:absolute;left:6px;top:6px;width:min(400px,calc(100% - 76px));box-sizing:border-box;padding:6px 8px;border:3px solid var(--rand);background:var(--papier);color:var(--tinte);z-index:1;line-height:1.15}#ludus4 .khsTafel b{font-size:18px}#ludus4 .khsTafel small{display:block;font-size:14px;color:var(--tinte2)}#ludus4 .khsTafel p{margin:3px 0;font-size:15px}'+
 '#ludus4 .khsW{display:flex;gap:4px;margin:4px 0}#ludus4 .khsW span{flex:1;min-width:0;padding:2px 3px;background:var(--papier2);font-size:13px;text-align:center}#ludus4 .khsW span b{display:block;font-size:16px}#ludus4 .khsW span.auf{animation:khsAuf .45s}@keyframes khsAuf{0%{transform:scaleY(0)}100%{transform:scaleY(1)}}@media (prefers-reduced-motion:reduce){#ludus4 .khsW span.auf{animation:none}}'+
 '#ludus4 .khsK{display:flex;gap:6px}#ludus4 .khsK button{flex:1;min-height:44px;margin:0;padding:2px 4px}#ludus4 .khsE{border-top:1px dotted var(--rand);padding:4px 0}#ludus4 .khsE i{color:var(--tinte2)}@media (max-width:700px){#ludus4 .khsTafel{width:calc(100% - 12px)}}';D.head.appendChild(s)}
function tafelAn(){var f=D.querySelector('#ludus4 .l4u .l4u-feld');if(!f)return;stil();EL=D.createElement('div');EL.className='khsTafel';EL.setAttribute('role','group');EL.setAttribute('aria-label',TX.titel);f.appendChild(EL);ELS='';EL.onclick=function(ev){var b=ev.target.closest&&ev.target.closest('[data-khs]');if(!b)return;ev.stopPropagation();var k=b.dataset.khs;if(k==='skip')skip();else if(k==='folge')folge(!folgt);else if(k==='naechster'){var A=alle(),i=A.indexOf(wen);waehle(A[(i+1)%A.length]);folge(true)}}}
function alle(){return S.concat(Q,UNTEN?UNTEN.leute():[],DIREKT).filter(Boolean).sort(function(a,b){return(b.slot+1)*10-b.platz-(a.slot+1)*10+a.platz})}
function werteHtml(r,i,an){return'<div class="khsW">'+kurz(r.g,i,r).map(function(w){return'<span'+(an?' class="auf"':'')+'>'+esc(w.n)+'<b>'+(an?w.t!=null?esc(w.t):w.i+' → '+(w.s==null?'–':w.s):w.t!=null?'?':'? → ?')+'</b></span>'}).join('')+'</div>'}
function spruch(r,i){var l=AX&&AX.station[ID4[i]]&&AX.station[ID4[i]][r.L[i].ausgang]||[];return l.length?l[r.L[i].spruch%l.length]:''}
function stationName(i){return X.texte().stationen[i].name}
// Zeigt die Station, an der er steht; ist sie geschafft, bleiben Werte und Urteil stehen, bis die nächste beginnt
function tafelNeu(){if(!EL)return;var r=wen&&!wen.tot?wen:null,n=alle().length,W=wartende().length,i=-1,an=false,s;if(r&&r.unten){i=UNTEN.station(r);an=!!r.offen[i]}else if(r&&r===DIREKT)i=-1;else if(r){i=r.slot;if(phase==='gehen'&&!r.geht&&i>0&&!r.offen[i]){for(var j=i-1;j>=0;j--)if(r.offen[j]){i=j;break}}an=i>=0&&!!r.offen[i]}
 s=r?[r.id,i,an,folgt,n>1,W].join('|'):'leer'+W;if(s===ELS)return;ELS=s;
 if(!r){EL.innerHTML='<b>'+esc(TX.titel)+'</b><small>'+esc(W?TX.kommt:TX.leer)+'</small>';return}
 EL.innerHTML='<b>'+esc(r.name)+'</b><small>'+esc(i<0?r===DIREKT?UNTEN.tx().direkt:fuell(TX.schlange,{n:r.platz+1}):(i+1)+'/'+bis()+' · '+stationName(i))+(W?' · '+esc(fuell(TX.draussen,{n:W})):'')+'</small>'+(i>=0&&r.st.indexOf(i)>=0?werteHtml(r,i,an):'')+'<p aria-live="polite">'+(i>=0&&r.st.indexOf(i)<0?esc(TX.schon):an?'“'+esc(spruch(r,i))+'”':esc(i<0?r===DIREKT?UNTEN.tx().direktText:TX.wartet:i>3?UNTEN.tx().laeuft[i-4]:TX.laeuft[i]))+'</p>'+
  '<div class="khsK"><button class="knopf klein" data-khs="folge" aria-pressed="'+folgt+'">'+esc(folgt?TX.knopf.bleib:TX.knopf.folge)+'</button>'+(n>1?'<button class="knopf klein" data-khs="naechster">'+esc(TX.knopf.naechster)+'</button>':'')+'<button class="knopf klein" data-khs="skip">'+esc(TX.knopf.skip)+'</button></div>'}
function waehle(r){wen=r||null;ELS='';if(!wen)folgt=false;KAM=null;KSTILL=-1}
function ergebnis(r){return r.st.map(function(i){return{station:ID4[i],ausgang:r.L[i].ausgang,gut:r.L[i].gut,spruch:spruch(r,i),werte:kurz(r.g,i,r)}})}
function karte(r){return UNTEN?UNTEN.karte(r):X.karte('khs-ergebnis','<b>'+esc(r.name)+'</b><br><span class="leise">'+esc(TX.ergebnis)+'</span>'+r.st.map(function(i){return'<div class="khsE"><b>'+(i+1)+'. '+esc(stationName(i))+'</b><br><i>“'+esc(spruch(r,i))+'”</i>'+werteHtml(r,i,true)+'</div>'}).join('')+'<p class="leise">'+esc(TX.rest)+'</p>')}
function skip(){var r=wen;if(!r||r.tot)return null;var e=ergebnis(r);if(UNTEN)UNTEN.zaehle(r);erledigt(r);M.uebersprungen++;raus(r);karte(r);tafelNeu();return e}

// ══════ Etage auf und zu ══════
function auf(k){zu();if(!TX)return;K=k;      /* assessment.js lädt das Spiel erst mit dem ersten Gladiator: die Stationen stehen trotzdem */
 LAUFNR++;uhr=0;letzterEin=-9;M.n=0;phase='leer';PERALT=null;pflegen();dingeAn();sargAn();valeriaHolen();if(X.rede.an())BL={rect:{x:-99,y:-99,w:0,h:0},bis:-1,h:null};else{BL={c:leinwand(300,96),rect:{x:-99,y:-99,w:0,h:0},bis:-1};BL.l=K.leben({id:'khs-blase',rect:BL.rect,fps:.2,ebene:'oben',male:function(g){var r=BL.rect;if(r.w)g.drawImage(BL.c,0,0,r.w*2,r.h*2,r.x,r.y,r.w,r.h)}})}tafelAn();
 [1,2,3,4].forEach(function(n){var o=K.ortVon('kh-station-'+n);if(o)o.sub=TX.orte[n-1]});
 // Wer schon wartet, steht schon da: der Erste ist sofort dran
 if(UNTEN)UNTEN.auf(k);
 var W=wartende().slice(0,SICHT),kette2=Promise.resolve();W.forEach(function(e){e.laedt=true;kette2=kette2.then(function(){e.laedt=false;return holen(e,true)})});U.takt(takt)}
function zu(){blaseWeg();var M0=UNTEN?UNTEN.gehende():[];LISTE.forEach(function(e){e.r=null;e.laedt=false});var LL=root.L4LEUTE;alle().concat(M0).forEach(function(r){if(r&&LL&&LL.uebungFrei)LL.uebungFrei(r.id)});if(UNTEN)UNTEN.zu();DIREKT=null;K=null;S=[null,null,null,null];Q=[];GEHT=[];DINGE=[];TAF=[];wen=null;folgt=false;PNG=null;BL=null;VB=null;EL=null;ELS='';SARG=DECKEL=STAMM=null;LAUFNR++}
root.addEventListener('kh:etage',function(e){if(e.detail.id!=='assess')zu()});
root.addEventListener('ludus4u:zu',function(){if(K)zu()});
function zusehen(id){id=+id;pflegen();var e=LISTE.get(id);if(!e||!X)return false;LISTE.forEach(function(x){x.zuerst=0});e.zuerst=1;if(K){if(e.r){waehle(e.r);folge(true)}return true}if(U.offen())return false;X.gehe('assess');return L4.unten('medicus')}
// Knopf Watch auf der Karte eines Gladiators (oben im Ludus), solange er geprüft wird oder sein Rundgang noch keiner gesehen hat
root.addEventListener('ludus4:gladiator',function(ev){var d=ev.detail||{},e;if(!TX||!d.karte||U.offen())return;pflegen();e=LISTE.get(+d.id);if(!e||!e.dran||d.karte.querySelector('.khsSehen'))return;stil();var b=D.createElement('button');b.type='button';b.className='knopf klein khsSehen';b.style.minHeight='44px';b.textContent=TX.knopf.sehen;b.onclick=function(x){x.stopPropagation();zusehen(d.id)};d.karte.appendChild(b)});
function lade(n){return root.fetch(BASIS+'../../sprache/'+n+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(n+' '+r.status);return r.json()})}
if(root.setInterval)root.setInterval(function(){if(!K&&TX)try{pflegen()}catch(e){M.fehler=String(e)}},2000);

root.L4KHSTATIONEN={SZENE:SZENE,SZ:SZ,mess:M,nachher:function(f){NACH.push(f)},valeria:function(an){VAL=!!an},zusehen:zusehen,skip:skip,waehle:function(id){var r=alle().filter(function(r){return r.id===+id})[0];if(r)waehle(r);return!!r},folge:folge,ergebnis:function(id){var r=alle().filter(function(r){return r.id===+id})[0];return r?ergebnis(r):null},
 liste:function(){pflegen();var a=[];LISTE.forEach(function(e){a.push({id:e.id,dran:!!e.dran,fertig:!!e.fertig,st:e.st.slice()})});return a},
 stand:function(){return{phase:phase,zeit:zeit,uhr:uhr,slots:S.map(function(r){return r?r.id:null}),schlange:Q.map(function(r){return r.id}),leute:alle().concat(GEHT.filter(function(r){return r.geht&&!r.tot&&S.indexOf(r)<0}),UNTEN?UNTEN.gehende():[]).map(function(r){return{id:r.id,x:r.x,y:r.y,slot:r.slot,platz:r.platz,geht:!!r.geht,unten:!!r.unten,streifen:!!r.p,bild:!!r.b,offen:Object.keys(r.offen).map(Number),L:r.L}}),wen:wen&&wen.id,folgt:folgt}},
 // Für Werkzeuge: erfundene Prüflinge {per:{id:{name, u, ua}}, g:{id: Gladiator}, aus:{id:[Ausgang je Station]}}; szene(t) hält die Zeit an und zeigt einen Augenblick; lauf(s) rechnet Sekunden vor
 probe:function(o){PROBE=o||null;PERALT=null;SEED=null;LISTE.clear();GESEHEN={};pflegen();if(o&&o.aus)LISTE.forEach(function(e){e.aus=o.aus[e.id]});return LISTE.size},
 szene:function(t){if(t==null)return zeit;zeit=t;stellen();sargTakt();S.forEach(function(r){if(r)setze(r)})},vor:function(s){for(var i=0;i<s*30;i++)takt(1/30)},tafel:tafel,
 // KH8: o = {kurz, malen, kasten, raus, nimm, takt, blick, leute, station, tx, karte, zaehle, auf, zu}; werk = was die Stationen 5 bis 8 von hier brauchen
 unten:function(o){UNTEN=o;PERALT=null;LISTE.clear();if(K)X.gehe('assess',{neu:true})},
 werk:{R:R,esc:esc,fuell:fuell,klemm:klemm,anteil:anteil,weich:weich,schritt8:schritt8,geladen:geladen,vorname:vorname,bilder:bilder,setze:setze,laufe:laufe,lauf:lauf,sprich:sprich,ergebnis:ergebnis,stationName:stationName,spruch:spruch,werteHtml:werteHtml,stil:stil,HOLZ:HOLZ,EISEN:EISEN,O:O,
  probe:function(){return PROBE},wen:function(){return wen},fertig:function(r){erledigt(r);var war=wen===r;r.durch=1;if(r.e.r===r)r.e.r=null;if(war){waehle(alle().filter(function(q){return !q.durch})[0]||null);karte(r)}},weg:raus,fehler:function(x){M.fehler=String(x&&x.message||x)},ding:ding,leben:leben,tafelNeu:function(){ELS=''}},
 bereit:Promise.all([lade('kh-stationen-en.json'),lade('assessment-en.json')]).then(function(j){TX=j[0];AX=j[1];X.anmelden('assess',auf)}).catch(function(e){if(root.console)console.warn('KH7:',e)})};
})(typeof self!=='undefined'?self:this);
