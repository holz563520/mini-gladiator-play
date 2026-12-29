// WAS DIE DATEI TUT: Operationstisch und freie Plätze im Operationssaal (MEDICUS_FAHRPLAN.md, Schritt KH6b): self.L4KHOP, hängt sich mit L4KRANKENHAUS.anmelden('hall') an die Etage −2.
// · Kennt keine Operation mit Namen: Jeder Eintrag in AT3EINGRIFF.ARTEN (eingriff.js) mit leute 1 und ort 'other', 'frei1' oder 'frei2' läuft hier. Hat ein freier Platz einen Eintrag, liegt dort statt des
//   Tuchs ein Tisch, Schild und Karte tragen seinen Namen. Ohne Eintrag bleibt das Tuch, Antippen bringt einen Spruch. Anleitung im Fahrplan, „Neue Operation eintragen“.
// · Tisch antippen: Patient → Stelle → Rückfrage mit Chancen und Folgen → Do it. Gerechnet und gebucht wird nur über AT3EINGRIFF (info, mache; KH3), hier steht keine Regel und keine Zahl aus 1.0.
// · Szene (rund 20 s): hinlegen, Holzhammer, Säge, Zange, Fundstück, Nähen, Ausgang: besser (Fund klirrt in den Eimer), gleich (Fund kommt wieder hinein), schlimmer (die Zange bleibt drin).
//   Erst wird gebucht, dann gespielt: Verlassen, Neuladen und Skip ändern nichts. Der Liegende ist die echte 1.0-Figur (liegebild.js aus KH6a), vorher und nachher aus seinen echten Daten.
// · Doktor und Valeria gibt es nur einmal: Für die Szene kommen sie vom Annähtisch herüber (L4KHTISCH.leute(false)) und gehen danach zurück. leute(false): KH9a führt sie selbst, Ereignis kh:op {an, ort, x}.
// · oeffne(pid, art) springt aus der Krankenakte hierher, angebote(g) nennt ihr die passenden Operationen, quelle({…}) und film(o) sind für Werkzeuge und Tests.
// Kosten: ohne Szene nur gebackene Bilder, nichts je Bild; alles Vorgezeichnete in L4U.leinwand, beim Verlassen der Etage frei. Nichts im Spielstand.
// Texte sprache/kh-op-en.json. Notausschalter ?kh6b=0, ?kh=0. Werkzeug tools/kh6b-op.cjs, Test tests/at3-kh6b.cjs.
(function(root){
'use strict';
function pk7(u){var F=self.AT3FELDFIGUR;return F?F.pfad(u):u}/* PK7a (feldfigur.js): neue Köpfe und Körper */
var D=root.document,U=root.L4U,B=root.L4UBAU,Q=root.L4KRANKENHAUS,L4=root.L4;if(!U||!B||!Q||!L4)return;
if(/[?&](kh|kh1|kh3|kh6b)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var FY=288,OBEN=234,AY=251,HF=262,HEIM=158,HEIMV=270,hs=B.hs,TX=null,SCHR='"AT3 Text",monospace';      // HF = Fußlinie des Doktors hinter den Tischen, HEIM = seine Stelle am Annähtisch (KH6a)
var O='#1a110b',HOLZ=['#7a5a3e','#6b4d34','#4b3727','#9a7a52'],EISEN=['#5f686a','#a9b2b4','#e2e8e6'],BLUT=['#5a1712','#7a2018','#8f2a24','#c43a46'];
var STELLE={head:[-37,-4],neck:[-30,-4],chest:[-22,-4],belly:[-13,-4],ls:[-26,1],lua:[-24,4],lfa:[-19,7],lh:[-14,10],rs:[-28,-9],rua:[-29,-12],rfa:[-29,-17],rh:[-25,-15],lt:[-5,4],lsh:[0,8],lf:[6,10],rt:[-4,-5],rsh:[4,-9],rf:[9,-7]};      // am Liegenden, für 180 cm
var ORTE=Q.PLAETZE.hall.saal.slice(1).map(function(p,i){return{id:p.id,i:i,x:p.x,y:p.y,w:p.w,h:p.h,c:p.x+p.w/2,ort:'kh-saal-'+p.id}});
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function linie(g,x0,y0,x1,y1,w,c){var n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(var i=0;i<=n;i++)R(g,x0+(x1-x0)*i/n-w/2,y0+(y1-y0)*i/n-w/2,w,w,c)}
function ESC(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(a,k){return o[k]!=null?o[k]:a})}
function wahl(a){return a[Math.floor(Math.random()*a.length)]}      // nur Sprüche und Teilchen
function vorname(n){return String(n||'').split(' ')[0]||'He'}
function lerp(a,b,k){return a+(b-a)*k}
function weich(v){v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
function r1(v){return Math.round(v*10)/10}
function gold(v){return Math.round(v).toLocaleString('en-US')}

// ══════ Quelle: Spiel (AT3EINGRIFF über beide Kerne) oder Werkzeug ══════
var QU=null;
function S(){return root.AT3SPIEL}
function per(){var G=S()&&S().glad;return G&&G.per||{}}
function skriptEin(){if(root.AT3EINGRIFF)return Promise.resolve(root.AT3EINGRIFF);return new Promise(function(ok,nein){var s=D.createElement('script');s.src=BASIS+'../../eingriff.js'+(V?'?v='+V:'');s.onload=function(){root.AT3EINGRIFF?ok(root.AT3EINGRIFF):nein(new Error('eingriff.js'))};s.onerror=function(){nein(new Error('eingriff.js'))};D.head.appendChild(s)})}
var SPIEL={
 liste:function(art){var ids=Object.keys(per()).map(Number),K=S()&&S().kern&&S().kern();if(!ids.length||!K)return Promise.resolve([]);return K.glaDaten({eingriff:{art:art,pids:ids}}).then(function(d){return d?d.liste:[]})},
 info:function(o){return root.AT3EINGRIFF.info(o)},
 mache:function(o){return root.AT3EINGRIFF.mache(o)},
 person:function(pid){return S().kern().glaDaten({person:pid}).then(function(r){if(!r||!r.g)throw new Error('gone');return r.g})},
 liegebild:function(w){return S().lf.anschluss().then(function(KA){return KA.liegebild(w,'',S().lf.V)})}};
function q(){return QU||SPIEL}

// ══════ Einträge der Liste ══════ Texte: alle ← arten.<art> ← ARTEN[art].text
function ART(a){var E=root.AT3EINGRIFF;return E&&E.ARTEN[a]||null}
function artenAn(ort){var E=root.AT3EINGRIFF,o=[];if(E&&!E.AUS)for(var a in E.ARTEN)if(E.ARTEN[a].ort===ort&&E.ARTEN[a].leute===1)o.push(a);return o}
function platzVon(id){return ORTE.filter(function(p){return p.id===id})[0]}
function misch(a,b){var o={},k;for(k in a)o[k]=a[k];for(k in b||{})o[k]=b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])?misch(a[k]&&typeof a[k]==='object'?a[k]:{},b[k]):b[k];return o}
var TT={};
function T(a){return TT[a]||(TT[a]=misch(misch(TX.alle,TX.arten[a]),ART(a)&&ART(a).text))}
function stellen(a,g){var A=ART(a);if(!A.passt)return[];var r=A.passt(g);return r===true?[]:Array.isArray(r)?r.length?r:null:r?[]:null}      // null = kommt nicht in Frage
function angebote(g){var o=[];if(TX&&g)ORTE.forEach(function(p){if(p.id!=='other')artenAn(p.id).forEach(function(a){if(ART(a).passt&&stellen(a,g))o.push({art:a,name:T(a).name})})});return o}
function optionen(I){if(I.teile)return I.teile.map(function(t){return{id:t.teil,name:TX.koerper[t.teil]||t.teil,n:r1(t.dauer)}});if(I.werte)return I.werte.map(function(w){return{id:w.key,name:w.key,zeile:w.ist+' → '+w.soll}});return I.wahlen||null}

// ══════ Tische ══════ je Platz ein anderer: Schlachtplatte aus Stein, Tür auf zwei Fässern, Bohlen mit Kurbel
function tischMalen(p,text){return function(g){var X=p.c-66,w=132,i,x,a=p.i;g.translate(-(p.c-70),-(OBEN-6));R(g,X+3,FY-3,w-6,5,'rgba(0,0,0,.45)');
 if(a===1)[X+10,X+w-34].forEach(function(b,n){R(g,b-1,OBEN+30,26,FY-OBEN-30,O);R(g,b,OBEN+30,24,FY-OBEN-31,HOLZ[1]);for(i=0;i<4;i++)R(g,b+i*6,OBEN+30,1,FY-OBEN-31,HOLZ[2]);[36,48].forEach(function(y){R(g,b-1,OBEN+y,26,2,EISEN[0]);R(g,b-1,OBEN+y,26,1,EISEN[1])});if(n)R(g,b+9,OBEN+42,5,5,'#0c0807')});
 else{[X+4,X+w-12].forEach(function(b){R(g,b,OBEN+30,8,FY-OBEN-30,O);R(g,b+1,OBEN+30,6,FY-OBEN-31,a?HOLZ[1]:'#59616a');R(g,b+1,OBEN+30,2,FY-OBEN-31,a?HOLZ[0]:'#7d878c')});R(g,X+12,FY-11,w-24,4,O);R(g,X+12,FY-10,w-24,2,a?HOLZ[2]:EISEN[0])}
 R(g,X-1,OBEN-1,w+2,38,O);
 if(!a){R(g,X,OBEN,w,28,'#8f958c');for(i=0;i<70;i++)R(g,X+hs(i,3,31)*(w-8),OBEN+hs(i,3,32)*27,2+hs(i,3,33)*8,1,['#a3a99f','#7d837b','#b3b8ac'][i%3]);R(g,X,OBEN,w,1,'#c4c9bd');R(g,X+5,OBEN+4,w-10,1,'#6d736b');R(g,X+5,OBEN+24,w-10,1,'#6d736b');R(g,X+5,OBEN+4,1,21,'#6d736b');R(g,X+w-6,OBEN+4,1,21,'#6d736b');R(g,X+w-12,OBEN+13,5,3,'#2a2a28')}      // Blutrinne und Ablauf
 else if(a===1){R(g,X,OBEN,w,28,'#5d6b4a');[[6,4,54,20],[70,4,54,20]].forEach(function(f){R(g,X+f[0],OBEN+f[1],f[2],f[3],'#48543a');R(g,X+f[0]+1,OBEN+f[1]+1,f[2]-2,f[3]-2,'#66754f');R(g,X+f[0]+1,OBEN+f[1]+1,f[2]-2,1,'#48543a')});R(g,X,OBEN,w,1,'#8a9a6e');R(g,X+63,OBEN+12,5,5,O);R(g,X+64,OBEN+13,3,3,'#c9b26a')}      // die Klinke ist noch dran
 else{R(g,X,OBEN,w,28,HOLZ[0]);for(i=0;i<5;i++)R(g,X,OBEN+5+i*5,w,1,HOLZ[2]);R(g,X,OBEN,w,1,HOLZ[3]);for(i=0;i<20;i++)R(g,X+hs(i,5,41)*(w-10),OBEN+2+hs(i,5,42)*24,3+hs(i,5,43)*6,1,HOLZ[1])}
 R(g,X,OBEN+28,w,8,a===1?'#3f4a33':a?'#5b4330':'#6b716c');R(g,X,OBEN+28,w,1,a===1?'#7a8a60':a?'#8a6a46':'#9aa09a');
 for(i=0;i<12;i++)R(g,X+7+hs(i,p.i,51)*(w-22),OBEN+3+hs(i,p.i,52)*21,3+hs(i,p.i,53)*8,2+hs(i,p.i,54)*3,BLUT[i%2]);for(i=0;i<6;i++){x=X+8+hs(i,p.i,55)*(w-16);R(g,x,OBEN+28,2,3+hs(i,p.i,56)*(i%3?7:18),BLUT[1+(i&1)])}
 var z=root.L4MARKT&&root.L4MARKT.werk;if(z&&text){var b=z.kleinB(text)+8;if(b<w){R(g,p.c-b/2,OBEN+29,b,9,O);R(g,p.c-b/2+1,OBEN+30,b-2,7,'#d8caa0');z.klein(g,text,Math.round(p.c),OBEN+31,'#7a2018')}}}}
// Hackklotz mit Besteck rechts, Eimer links: beides hinter bzw. vor dem Fundstück, das hineinfällt
function beiwerk(p){var x=p.c+70,y=FY-4;K.bild({id:'kh-op-klotz-'+p.id,x:x-2,y:y-42,w:30,h:45,fy:y,fuss:{x:x,y:y-8,w:26,h:8},male:function(g){g.translate(-(x-2),-(y-42));R(g,x,y-2,27,4,'rgba(0,0,0,.4)');R(g,x+1,y-24,24,24,O);R(g,x+2,y-23,22,22,HOLZ[1]);for(var i=0;i<5;i++)R(g,x+4+i*4,y-17,1,15,HOLZ[2]);R(g,x+1,y-26,24,8,O);R(g,x+2,y-25,22,6,'#a8855a');R(g,x+5,y-23,14,1,'#8a6a46');R(g,x+8,y-21,9,1,'#8a6a46');
  R(g,x+4,y-24,6,3,BLUT[1]);R(g,x+18,y-37,5,13,O);R(g,x+19,y-34,3,9,'#4f6b4a');R(g,x+19,y-36,3,2,'#c9b26a');R(g,x+20,y-33,1,6,'#86a07c');      // Schnaps, für den Doktor
  R(g,x+12,y-34,3,10,O);R(g,x+13,y-33,1,9,EISEN[2]);R(g,x+5,y-39,2,16,O);R(g,x+4,y-41,4,4,O);R(g,x+5,y-40,2,2,EISEN[1]);R(g,x+6,y-36,1,12,EISEN[1])}});
 var ex=p.c-92,ey=FY+3;K.bild({id:'kh-op-eimer-'+p.id,x:ex-2,y:ey-19,w:26,h:22,fy:ey,fuss:{x:ex,y:ey-6,w:20,h:6},male:function(g){g.translate(-(ex-2),-(ey-19));R(g,ex-1,ey-2,23,3,'rgba(0,0,0,.4)');R(g,ex,ey-15,20,15,O);R(g,ex+1,ey-14,18,13,'#59656a');R(g,ex+1,ey-14,18,2,'#8b979b');R(g,ex+2,ey-12,16,2,'#2a1210');R(g,ex+1,ey-5,18,1,'#3a4246');R(g,ex+4,ey-9,3,8,'#6c797e');R(g,ex+13,ey-12,2,7,BLUT[1])}})}
function tischAn(p){var A=artenAn(p.id),t=T(A[0]||'operation');if(p.id!=='other')K.entferne('kh-tuch-'+p.id);K.bild({id:'kh-op-'+p.id,x:p.c-70,y:OBEN-6,w:140,h:FY-OBEN+9,fy:FY,fuss:{x:p.c-66,y:FY-24,w:132,h:24},male:tischMalen(p,t.schild)});beiwerk(p);
 K.ort({id:p.ort,name:t.name,sub:t.sub,sign:t.sign,rect:{x:p.c-70,y:OBEN-30,w:140,h:FY-OBEN+34},platzhalter:false,tuer:{x:p.c,y:302},anker:{x:p.c,y:OBEN-60}})}

// ══════ Doktor und Valeria ══════ nur einmal im Saal: von KH6a geliehen, solange hier operiert wird
var K=null,LAUF=0,DOK=null,VAL=null,MIT=true,LEIH=false,PNG=null,uhr=0,SZ=null,F=null,WARTE=false;
var BLATT={fw:48,fh:94,ax:24,ay:86};
function blatt(){var N=root.L4NPC,p=N&&N.personen?N.personen().filter(function(x){return x.id==='medicus'&&x.bild&&x.bild.img&&x.spec.blatt})[0]:null;if(p)return p.bild.img;
 if(!PNG){PNG=new root.Image();PNG.onload=function(){PNG.da=1;if(K)K.neuZeichnen()};PNG.src=pk7(BASIS+'../medicus-leute.png'+(V?'?v='+V:''))}return PNG.da?PNG:null}
function mensch(id,x,fy,z){var p={x:x,ziel:x,fy:fy,z:z,dir:1,pose:'stehen',ph:0,v:80};p.l=K.leben({id:'kh-op-'+id,rect:{x:Math.round(x)-24,y:fy-86,w:48,h:92},fps:2,ebene:'sortiert',fy:fy,male:function(g,t){var b=blatt(),n=z===2&&root.L4VALBILD;if(!b&&!n)return;var c=p.pose==='gehen'?Math.floor(p.ph)%8:p.pose==='hammer'?18+(uhr*6.4|0)%4:p.pose==='winken'?14+(uhr*7.6|0)%4:p.pose==='schauen'?12+(t|0)%2:8+Math.floor(t*2)%4;if(n&&n.malt(g,c>17?8:c,p.dir,p.x,p.fy)||!b)return;      // KH6d3
  g.drawImage(b,c*BLATT.fw,(p.z+(p.dir<0?1:0))*BLATT.fh,BLATT.fw,BLATT.fh,Math.round(p.x)-BLATT.ax,p.fy-BLATT.ay,BLATT.fw,BLATT.fh)}});return p}
function stelle(id){var l=K.lebendes().filter(function(l){return l.id===id})[0];return l?l.rect.x+24:null}
function leihe(p){if(!MIT)return;if(!DOK){var H=root.L4KHTISCH,d=stelle('kh-tisch-doktor'),v=stelle('kh-tisch-valeria');LEIH=d!=null;if(LEIH)H.leute(false);DOK=mensch('doktor',d==null?640:d,HF,0);if(v!=null){VAL=mensch('valeria',v,300,2);VAL.dir=p.c>v?1:-1}}
 DOK.ziel=p.c-4;DOK.v=Math.max(80,Math.abs(DOK.ziel-DOK.x)/3.8);DOK.heim=false}
function heim(){if(!DOK)return;DOK.pose='stehen';DOK.heim=true;DOK.ziel=LEIH?HEIM:640;DOK.v=Math.max(60,Math.abs(DOK.ziel-DOK.x)/6)}
function zurueck(){if(!DOK)return;leutWeg();if(LEIH&&root.L4KHTISCH)root.L4KHTISCH.leute(true);LEIH=false}
function leutWeg(){[DOK,VAL].forEach(function(p){if(p&&K)K.entferne(p.l.id)});DOK=VAL=null;if(K)K.neuZeichnen()}
function gang(p,dt){if(!p)return;var d=p.ziel-p.x,v=p.v*dt;if(Math.abs(d)>.5){p.dir=d<0?-1:1;p.x+=Math.abs(d)<v?d:v*p.dir;p.ph+=dt*Math.max(8,p.v/8);p.geht=1;p.pose='gehen'}else if(p.geht){p.geht=0;p.pose='stehen'}p.l.fps=F?15:p.geht?12:2;p.l.rect.x=Math.round(p.x)-24}
function melde(an,p){try{root.dispatchEvent(new root.CustomEvent('kh:op',{detail:{an:an,ort:p.id,x:p.c}}))}catch(e){}}

// ══════ Szene: ein bewegtes Bild vor dem Tisch ══════ SZ = {p (Platz), a {pid, x, da, zeigt, vor, nach, weh, schlaf}, saege, zange, fund, naht, fx, flecken}
function blattAus(r){var c=U.leinwand(r.cw*r.n,r.ch);c.getContext('2d').drawImage(r.bild,0,0);if(r.bild.close)r.bild.close();return{c:c,cw:r.cw,ch:r.ch,ax:r.ax,ay:r.ay,k:r.k}}
function blattFrei(b){if(b)b.c.width=b.c.height=0}
function liegBild(pid,g){var l=LAUF;return q().liegebild({id:pid,g:g}).then(function(r){if(l!==LAUF||!K){if(r.bild&&r.bild.close)r.bild.close();throw new Error('weg')}return blattAus(r)})}
function wunde(){var a=SZ.a,c=STELLE[F&&F.w]||STELLE.belly,b=a.vor||a.nach,k=b&&b.k||1;return{x:a.x+c[0]*k,y:AY+c[1]*k}}
var FUND={spoon:function(g,x,y){R(g,x-5,y-1,7,3,O);R(g,x+1,y-3,6,6,O);R(g,x-4,y,6,1,EISEN[1]);R(g,x+2,y-2,4,4,EISEN[1]);R(g,x+3,y-1,2,2,EISEN[2])},
 nail:function(g,x,y){R(g,x-5,y-1,11,3,O);R(g,x-6,y-3,3,7,O);R(g,x-4,y,9,1,'#a0725a');R(g,x-5,y-2,1,5,'#c08a6a')},
 tooth:function(g,x,y){R(g,x-3,y-4,7,8,O);R(g,x-2,y-3,5,4,'#efe6c8');R(g,x-2,y+1,2,2,'#efe6c8');R(g,x+1,y+1,2,2,'#d8caa0')}},FUNDE=['spoon','nail','tooth'];      // gleiche Reihenfolge wie z.fund
function zangeMalen(g,p){var c=Math.cos(p.w),s=Math.sin(p.w),au=p.auf||0;function pt(l,q){return[p.x+c*l-s*q,p.y+s*l+c*q]}[-1,1].forEach(function(d){var a=pt(0,d*(1+au)),b=pt(7,d*2.4),m=pt(9,0),e=pt(24,-d*(3+au*1.6));linie(g,a[0],a[1],b[0],b[1],3,O);linie(g,b[0],b[1],m[0],m[1],3,O);linie(g,m[0],m[1],e[0],e[1],3,O)});
 [-1,1].forEach(function(d){var a=pt(0,d*(1+au)),b=pt(7,d*2.4),m=pt(9,0),e=pt(24,-d*(3+au*1.6)),h=pt(17,-d*(1.7+au*.8));linie(g,a[0],a[1],b[0],b[1],1,EISEN[2]);linie(g,b[0],b[1],m[0],m[1],1,EISEN[1]);linie(g,m[0],m[1],h[0],h[1],1,EISEN[1]);linie(g,h[0],h[1],e[0],e[1],1,'#8a3a2c')})}
function szeneMalen(g,t){if(!SZ)return;var i,p,a=SZ.a,b=a&&a.da&&(a.zeigt==='nach'?a.nach||a.vor:a.vor);SZ.flecken.forEach(function(s){R(g,s[0],s[1],s[2],s[3],'#6e2621')});
 if(b){var c=a.weh?2+(Math.floor(t*9)%3):Math.floor(t*.8+a.x)&1;g.drawImage(b.c,c*b.cw,0,b.cw,b.ch,a.x-b.ax,AY-b.ay,b.cw,b.ch);R(g,a.x-27,AY-8,2,13,O);R(g,a.x-26,AY-8,1,13,'#5a4028');if(!a.weh){R(g,a.x-6,AY-7,2,13,O);R(g,a.x-5,AY-7,1,13,'#5a4028')}}      // Riemen; wer sich windet, hat einen schon gesprengt
 if(SZ.offen){p=SZ.offen;R(g,p.x-4,p.y-2,9,4,BLUT[0]);R(g,p.x-3,p.y-1,7,2,BLUT[2]);R(g,p.x-1,p.y-1,3,1,BLUT[3])}
 if(SZ.naht&&!(a&&a.weh))for(i=0;i<SZ.faeden;i++){p=SZ.naht;R(g,p.x+(i-2.5)*1.6,p.y+(i&1?1:-1),1,1,'#1a1010');R(g,p.x+(i-2.5)*1.6+1,p.y+(i&1?2:0),1,1,BLUT[3])}
 if(SZ.fund)FUND[SZ.fund.art](g,SZ.fund.x,SZ.fund.y);
 if(SZ.saege){p=SZ.saege;var o=Math.sin(uhr*22)*5;R(g,p.x-11+o,p.y-3,22,6,O);R(g,p.x-10+o,p.y-2,20,4,EISEN[1]);R(g,p.x-10+o,p.y-2,20,1,EISEN[2]);for(i=0;i<20;i+=2)R(g,p.x-10+o+i,p.y+2,1,1,EISEN[0]);R(g,p.x+10+o,p.y-5,8,9,O);R(g,p.x+11+o,p.y-4,6,7,HOLZ[0]);R(g,p.x+13+o,p.y-2,2,3,'#3a2a1c');R(g,p.x-6+o,p.y-1,6,2,BLUT[2])}
 if(SZ.zange)zangeMalen(g,SZ.zange);
 if(SZ.nadel){p=SZ.nadel;var nx=p.x+Math.cos(uhr*9)*3,ny=p.y-Math.max(0,Math.sin(uhr*9))*9;linie(g,nx,ny,nx+2,ny-6,1,EISEN[2]);linie(g,nx+2,ny-6,p.x-3,p.y+1,1,BLUT[3])}
 SZ.fx.forEach(function(p){R(g,p.x,p.y-p.z,p.z>0?2:1,p.z>0?2:1,p.c)});
 if(a&&a.da&&a.schlaf)for(i=0;i<3;i++){var u=(t*.5+i/3)%1,x=a.x-38+u*9,y=AY-22-u*16;if(u>.9)continue;R(g,x-1,y-1,6,6,'rgba(20,12,8,.6)');R(g,x,y,4,1,'#e8dcc0');R(g,x+2,y+1,1,1,'#e8dcc0');R(g,x+1,y+2,1,1,'#e8dcc0');R(g,x,y+3,4,1,'#e8dcc0')}}
function szeneNeu(p){szeneWeg();SZ={p:p,a:null,flecken:[],fx:[],faeden:0};SZ.l=K.leben({id:'kh-op-szene',rect:{x:p.c-96,y:200,w:192,h:112},fps:3,ebene:'sortiert',fy:FY+.3,male:szeneMalen});return SZ}
function szeneWeg(){if(!SZ)return;if(SZ.a){blattFrei(SZ.a.vor);blattFrei(SZ.a.nach)}if(K){K.entferne('kh-op-szene');K.neuZeichnen()}SZ=null}
function blut(p,n,v){for(var i=0;i<n&&SZ.fx.length<60;i++)SZ.fx.push({x:p.x,y:p.y+4,z:3,vx:(Math.random()-.5)*v,vy:Math.random()*8,vz:20+Math.random()*v,l:.7+Math.random()*.5,c:BLUT[1+(i%3)]})}
function teilchen(dt){var a=SZ.fx;for(var i=a.length-1;i>=0;i--){var p=a[i];p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vz-=140*dt;p.z+=p.vz*dt;if(p.z<=0){p.z=0;p.vx=p.vy=p.vz=0;if(!p.b){p.b=1;if(SZ.flecken.length<40&&p.y>OBEN&&p.y<OBEN+27&&Math.abs(p.x-SZ.p.c)<62)SZ.flecken.push([p.x,p.y,2,1])}}if(p.l<=0)a.splice(i,1)}}

// ══════ Sprechblase und Knallwort ══════ zwei Leinwände, erst bei der ersten Szene
var BL=null,WB=null;
// SPR4b: neue Blase (L4BLASE). BL ist dann nur noch der Merker: h = Blase, bis = so lange steht sie, lese = bis dahin gelesen
var REDE=Q.rede;
// Während der Operation steht kein Kasten über Tisch, Doktor und Eimer: Der Doktor redet darüber, wer liegt, darunter
function zone(){return ZONE}
function quer(){var c=K.kamera();return c.cw>c.ch}      // Handy quer: Platz ist nur neben dem Tisch
function neuSag(kopf,text,sek,unten){zu(WB);zu(BL);var d=sek||Math.max(2.2,1+String(text).length*.05),h;if(F)ZONE=[{x:SZ.p.c-96,y:174,w:170,h:120}];h=REDE.sag('kh-op',kopf,text,{ms:d*1000,weit:!!F,unten:!!F&&unten,breit:F&&quer()?196:0,meiden:F?zone:null});if(!h)return;BL.h=h;BL.rect.w=1;BL.bis=uhr+Math.max(d,h.dauer/1000);BL.lese=uhr+h.dauer/1000-.3}
var ZONE=[];
function blaseAn(){if(BL)return;if(REDE.an())BL={rect:{x:-99,y:-99,w:0,h:0},bis:0,h:null,lese:0};else{var c=U.leinwand(340,130);BL={c:c,rect:{x:-99,y:-99,w:0,h:0},bis:0};K.leben({id:'kh-op-blase',rect:BL.rect,fps:3,ebene:'oben',male:function(g){var r=BL.rect,i,x,y;if(!r.w)return;g.drawImage(c,0,0,r.w*2,r.h*2,r.x,r.y,r.w,r.h);x=Math.max(r.x+9,Math.min(r.x+r.w-9,Math.round(BL.mit.x)));y=r.y+BL.h;for(i=0;i<6;i++){R(g,x-6+i,y-1+i,12-2*i,1,'#3a2616');if(i<5)R(g,x-4+i,y-1+i,8-2*i,1,'#f3e2b8')}}})}
 var d=U.leinwand(300,64);WB={c:d,rect:{x:-99,y:-99,w:0,h:0},bis:0};K.leben({id:'kh-op-wort',rect:WB.rect,fps:3,ebene:'oben',male:function(g){var r=WB.rect;if(r.w)g.drawImage(d,0,0,r.w*2,r.h*2,r.x,r.y,r.w,r.h)}})}
function sag(x,y,text,sek,mit,kopf,unten){if(BL&&!BL.c){if(text)neuSag(kopf,text,sek,unten);return}zu(WB);if(!BL||!text)return;var g=BL.c.getContext('2d'),z=[''],mx=0,m=SZ?SZ.p.c:x;g.setTransform(1,0,0,1,0,0);g.font='18px '+SCHR;String(text).split(' ').forEach(function(w){var v=z[z.length-1]?z[z.length-1]+' '+w:w;if(g.measureText(v).width>300&&z[z.length-1])z.push(w);else z[z.length-1]=v});z=z.slice(0,4);z.forEach(function(s){mx=Math.max(mx,g.measureText(s).width)});
 var w=Math.ceil(mx/2)+12,h=z.length*11+8,r=BL.rect;g.clearRect(0,0,340,130);R(g,2,0,w*2-4,h*2,'#3a2616');R(g,0,2,w*2,h*2-4,'#3a2616');R(g,4,2,w*2-8,h*2-4,'#f3e2b8');R(g,2,4,w*2-4,h*2-8,'#f3e2b8');
 r.x=Math.round(Math.max(m-98,Math.min(m+98-w,x-w/2)));r.y=Math.round(y-h-6);r.w=w;r.h=h+6;
 g.fillStyle='#2a1a10';g.textBaseline='top';g.textAlign='left';z.forEach(function(t,i){g.fillText(t,12,8+i*22)});BL.mit=mit||{x:x};BL.h=h;BL.bis=uhr+(sek||Math.max(2.2,1+String(text).length*.05));K.neuZeichnen()}
function sagDok(t,s){if(DOK&&t)sag(DOK.x,HF-68,t,s,DOK,function(){return DOK?{x:DOK.x,y:HF-REDE.STEHT}:null})}
function sagVal(t,s){if(VAL&&t)sag(VAL.x,VAL.fy-66,t,s,null,function(){return VAL?{x:VAL.x,y:VAL.fy-(root.L4VALBILD?51:REDE.STEHT)}:null})}
function sagLieg(t,s){if(SZ&&t)sag(SZ.a.x-34,AY-24,t,s,null,function(){return SZ&&SZ.a?liegKopf(SZ.a):null},true)}
function liegKopf(a){var b=a.zeigt==='nach'?a.nach||a.vor:a.vor||a.nach,k=b&&b.k||1;return{x:a.x+STELLE.head[0]*k,y:AY+(STELLE.head[1]-9)*k,rx:8*k,ry:6*k,welt:true}}
function knall(k,c){if(!WB)return;zu(BL);var g=WB.c.getContext('2d'),t=T(F.art).wort&&T(F.art).wort[k]||TX.wortbild[k]||String(k).toUpperCase();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,300,64);g.font='44px '+SCHR;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#120b08';[[-4,0],[4,0],[0,-4],[0,4],[4,6]].forEach(function(o){g.fillText(t,150+o[0],32+o[1],280)});g.fillStyle=c;g.fillText(t,150,32,280);
 WB.rect.x=SZ.p.c-75;WB.rect.y=148;WB.rect.w=150;WB.rect.h=32;WB.bis=uhr+1.5;K.neuZeichnen()}
function zu(b){if(b&&b.h){b.h.zu();b.h=null}if(b&&b.rect.w){b.rect.x=b.rect.y=-99;b.rect.w=b.rect.h=0;if(K)K.neuZeichnen()}}

// ══════ Ablauf ══════ F = {art, w (Stelle), r (Ergebnis), t, gut: ok | same | worse}. ZEIT = Ende jedes Abschnitts in Sekunden; ein Eintrag mit szene:['zange','naht'] lässt die anderen weg
var ZEIT={hammer:6.4,saege:9.2,zange:12,fund:14.6,naht:16.6};
function einmal(k,fn){if(F.ein[k]||F.pause>0)return;var r=BL.h?BL.lese-uhr:0;if(r>.05){F.pause=Math.min(2.5,r);return}F.ein[k]=1;fn()}      // SPR4b: Erst ist der letzte Satz gelesen, dann geht es weiter; so lange steht die Uhr der Szene
function zeile(k,i){var a=T(F.art).z[k];return a&&a.length?fuell(i==null?wahl(a):a[i%a.length],F.namen):''}
function geher(pid,x,ziel,name){var b=root.L4LEUTE&&L4.laeuft&&root.L4LEUTE.bild(pid),f=U.figur({id:'kh-op-geher',x:x,fy:302,bild:b||null,name:name,tippen:null});f.tippen=null;f.row=1;f.px=x;f.ziel=ziel;f.v=(x>ziel?-1:1)*Math.max(78,Math.abs(x-ziel)/3.4);return f}      // von der Treppe, hinter den Körben vorbei
function geht(f,dt){if(!f||f.an)return true;f.px+=f.v*dt;f.ph=(f.ph||0)+dt*Math.abs(f.v)/8.7;if((f.ziel-f.px)*f.v<=0){f.px=f.ziel;f.an=true;K.entferne(f.id);return true}f.x=Math.round(f.px);f.col=Math.floor(f.ph)%8;f.row=f.v<0?1:0;return false}
// o = {art, w, r:{ausgang}, pat:{pid, name, vor, nach}, fertig}; vor und nach sind Versprechen auf Blätter
function film(o){if(!K)return;REDE.still();var A=ART(o.art),p=platzVon(A.ort),s;blaseAn();s=szeneNeu(p);F={art:o.art,w:o.w,r:o.r,t:0,ein:{},fertig:o.fertig,warte:0,nur:A.szene||null,gut:/^(ok|fixed)$/.test(o.r.ausgang)?'ok':o.r.ausgang==='same'?'same':'worse',fund:Math.random()*3|0};
 var st=TX.koerper[o.w]||o.w||'';F.namen={E:vorname(o.pat.name),p:st,P:st.charAt(0).toUpperCase()+st.slice(1)};
 var a=SZ.a={pid:o.pat.pid,x:p.c+12,zeigt:'vor',da:false};['vor','nach'].forEach(function(k){Promise.resolve(o.pat[k]).then(function(b){if(SZ===s)a[k]=b;else blattFrei(b)},function(){a.fehlt=1})});
 F.g=geher(o.pat.pid,640,p.c,o.pat.name);leihe(p);melde(true,p);SZ.l.fps=15;var k=karteEl();if(k)k.hidden=true;var c=K.kamera();K.kamera({x:p.c,y:226,z:Math.max(c.zmin,Math.min(c.zmax,c.cw/204,c.ch/200))});knopfAn()}
function knopfAn(){knopfWeg();var f=D.querySelector('#ludus4 .l4u .l4u-feld');if(!f)return;stil();var b=D.createElement('button');b.type='button';b.id='koSkip';b.className='knopf klein';b.textContent=TX.skip;b.onclick=function(e){e.stopPropagation();skip()};f.appendChild(b)}
function knopfWeg(){var b=D.getElementById('koSkip');if(b)b.remove()}
function skip(){if(F)F.skip=true}
function ende(){var f=F,p=SZ.p;F=null;knopfWeg();zu(BL);zu(WB);if(!f.g.an)K.entferne(f.g.id);SZ.saege=SZ.nadel=SZ.fund=SZ.offen=null;SZ.zange=f.gut==='worse'&&!f.nur?steckt(f.w):null;SZ.fx=[];SZ.l.fps=3;SZ.a.da=true;SZ.a.zeigt='nach';SZ.a.weh=false;SZ.a.schlaf=true;SZ.bis=uhr+45;heim();melde(false,p);K.neuZeichnen();if(f.fertig)f.fertig()}
function steckt(w){var c=STELLE[w]||STELLE.belly,b=SZ.a.nach||SZ.a.vor,k=b&&b.k||1;return{x:SZ.a.x+c[0]*k,y:AY+c[1]*k,w:-1.15,auf:0}}      // die Zange bleibt drin
function warteAuf(k,dt){var a=SZ.a;if(a[k]||a.fehlt||F.warte>12)return false;F.warte+=dt;return true}      // Bild noch im Hintergrundkern: die Uhr der Szene steht so lange
function dran(k){if(!F.nur||F.nur.indexOf(k)>=0)return true;F.t=ZEIT[k];return false}
function schritt(dt){if(F.skip){if(!warteAuf('nach',dt))ende();return}if(F.pause>0){F.pause-=dt;return}
 var t=F.t,a=SZ.a,c=wunde(),gut=F.gut,G,k;function steh(){if(DOK&&!DOK.geht)DOK.pose='stehen'}
 if(t<4.4){if(geht(F.g,dt)&&!a.da){if(warteAuf('vor',dt))return;a.da=true;K.neuZeichnen()}if(!DOK||Math.abs(DOK.ziel-DOK.x)<90)einmal('kommt',function(){sagDok(zeile('kommt'),2.2)});if(a.da&&!(BL.c&&BL.rect.w&&F.ein.kommt&&!F.ein.pa&&BL.bis-uhr>1))einmal('pa',function(){sagLieg(zeile('patient'),1.7);F.pause=1.5});if(t>4.2&&(!a.da||DOK&&DOK.geht))return}
 else if(t<ZEIT.hammer){if(!dran('hammer'))return;if(DOK)DOK.ziel=c.x-8;einmal('tz',function(){sagDok(zeile('tock'),1.5)});if(t>5.4&&DOK&&!DOK.geht)DOK.pose='hammer';if(t>5.8)einmal('tock',function(){knall('tock','#f4d37a');a.schlaf=true})}
 else if(t<ZEIT.saege){if(!dran('saege'))return;steh();SZ.saege={x:c.x+2,y:c.y};einmal('sz',function(){sagDok(zeile('saege'),2)});F.bl=(F.bl||0)+dt;if(F.bl>.28){F.bl=0;blut(c,4,28)}if(t>7.4)SZ.offen=c;if(t>8.3)einmal('wach',function(){a.schlaf=false;a.weh=true;sagLieg(zeile('wach'),1.6)})}
 else if(t<ZEIT.zange){if(!dran('zange'))return;SZ.saege=null;steh();einmal('zg',function(){SZ.offen=c;sagDok(zeile('zange'),2)});k=weich((t-9.2)/.5);var zug=t>10.2?Math.sin(t*13)*2.2:0;SZ.zange={x:c.x+zug,y:c.y-14*(1-k)-Math.abs(zug)*.6,w:-1.35+zug*.05,auf:1.6*(1-k)};F.bl=(F.bl||0)+dt;if(t>10.2&&F.bl>.3){F.bl=0;blut(c,3,24)}if(t>11.5)a.weh=false,a.schlaf=true}      // ohnmächtig
 else if(t<ZEIT.fund){if(!dran('fund'))return;steh();
  if(gut==='worse')einmal('wg',function(){SZ.zange=F.nur?null:steckt(F.w);knall('weg','#e2626c');blut(c,18,60)});
  else{einmal('fu',function(){SZ.fund={art:FUNDE[F.fund],x:c.x,y:c.y};knall('plopp','#f4d37a');blut(c,8,40)});G=SZ.fund;k=weich((t-12)/.7);
   if(G&&gut==='ok'){if(t<13.2){G.x=c.x+2;G.y=c.y-15*k}else{k=Math.min(1,(t-13.2)/.75);G.x=lerp(c.x+2,SZ.p.c-82,k);G.y=lerp(c.y-15,FY-8,k)-Math.sin(k*3.14)*22;if(k>=1){SZ.fund=null;knall('kling','#cfe0e4')}}if(G!==null&&SZ.fund){SZ.zange=t<13.2?{x:G.x+1,y:G.y-2,w:-1.35,auf:.4}:null}}
   else if(G){k=t<13.4?k:1-weich((t-13.4)/.8);G.x=c.x+2*k;G.y=c.y-15*k;SZ.zange={x:G.x+1,y:G.y-2,w:-1.35,auf:.4};if(t>14.3){SZ.fund=null;SZ.zange=null}}}
  if(t>12.9)einmal('fz',function(){sagDok(gut==='worse'?zeile('weg'):gut==='same'?zeile('zurueck'):zeile('fund',F.fund),1.6)});if(t>14.4&&warteAuf('nach',dt))return}
 else if(t<ZEIT.naht){if(!dran('naht'))return;SZ.fund=null;if(gut!=='worse')SZ.zange=null;SZ.naht=c;SZ.offen=null;SZ.nadel={x:c.x+1,y:c.y};F.st=(F.st||0)+dt;if(F.st>.3&&SZ.faeden<6){F.st=0;SZ.faeden++}einmal('n',function(){(VAL&&SZ.p.id==='other'&&F.fund===1)?sagVal(zeile('valeria'),1.8):sagDok(zeile('naht'),1.8)})}
 else{einmal('da',function(){SZ.nadel=null;SZ.offen=null;SZ.fund=null;SZ.saege=null;if(gut!=='worse')SZ.zange=null;a.zeigt='nach';a.schlaf=false;a.weh=gut!=='same';knall(F.r.ausgang,gut==='ok'?'#9fd48a':gut==='same'?'#f4d37a':'#e2626c');if(gut==='worse')blut(c,12,40);if(DOK&&gut==='ok')DOK.pose='winken'});
  if(t>16.7&&warteAuf('nach',dt))return;if(t>17.9){a.weh=false;steh();einmal('e',function(){sagLieg(zeile(gut+'E'),2.2)})}if(t>20.1)einmal('d',function(){sagDok(zeile(gut),2.8)});if(t>22.6)F.skip=true}
 if(!(F.pause>0))F.t+=dt}
function takt(dt){if(!K)return;uhr+=dt;gang(DOK,dt);gang(VAL,dt);if(BL&&BL.rect.w&&uhr>BL.bis)zu(BL);if(WB&&WB.rect.w&&uhr>WB.bis)zu(WB);if(AUGEN&&uhr>AUGEN.bis)augenWeg();
 if(F){schritt(dt);if(SZ)teilchen(dt);return}if(DOK&&DOK.heim&&!DOK.geht&&Math.abs(DOK.x-DOK.ziel)<=.5)zurueck();if(SZ&&SZ.bis&&uhr>SZ.bis&&!W)szeneWeg()}

// ══════ Freie Plätze ══════ Spruch, und unter dem Saum schaut etwas heraus
var AUGEN=null,SPRUCH={};
function augenWeg(){if(AUGEN&&K){K.entferne('kh-op-augen');K.neuZeichnen()}AUGEN=null}
function augen(p){augenWeg();var x=p.c-30+Math.random()*60|0,y=p.y+p.h-7;AUGEN={bis:uhr+3.4};K.leben({id:'kh-op-augen',rect:{x:x-8,y:y-5,w:18,h:10},fps:6,ebene:'sortiert',fy:p.y+p.h+.2,male:function(g){var r=AUGEN?AUGEN.bis-uhr:0,z=r%1.3<.16||r>3.2||r<.2;R(g,x-7,y-4,16,8,'#0b0706');R(g,x-5,y-5,12,1,'#0b0706');if(!z){var b=r>1.6?0:1;R(g,x-4+b,y-1,2,2,'#e8c04a');R(g,x+3+b,y-1,2,2,'#e8c04a')}}});K.neuZeichnen()}
function freiKarte(p){var L=TX.frei[p.id],n=SPRUCH[p.id]=((SPRUCH[p.id]==null?-1:SPRUCH[p.id])+1)%L.length,t=Q.texte().saal[p.i+1];augen(p);Q.karte(p.ort,'<b>'+ESC(t.name)+'</b><br><span class="leise">'+ESC(t.sign)+'</span><p class="l4schild">'+ESC(L[n])+'</p>',[[TX.frei.knopf,function(){if(K)freiKarte(p)}]])}

// ══════ Fenster ══════ W = {p, art, pid, info, w, alle}
var W=null,LISTE=null,NR=0;
function karteEl(){return D.querySelector('#ludus4 .l4u .l4karte')}
function stil(){if(D.getElementById('koStil'))return;var s=D.createElement('style'),k=ORTE.map(function(p){return'#ludus4 .l4karte.khKarte[data-id="'+p.ort+'"]'});s.id='koStil';s.textContent='#ludus4 .koListe{display:flex;flex-direction:column;gap:5px;margin-top:6px}#ludus4 .koListe button{display:block;width:100%;min-height:48px;margin:0;padding:6px 8px;border:2px solid var(--rand);background:var(--papier2,#e6d3a6);color:var(--tinte);font:inherit;text-align:left;cursor:pointer;line-height:1.2}#ludus4 .koListe button:disabled{opacity:.6;cursor:default}#ludus4 .koListe small{display:block;font-size:14px}#ludus4 .koListe .koR{float:right;margin-left:8px}'+
 '#ludus4 .koChance{margin:8px 0;padding:0;list-style:none}#ludus4 .koChance li{display:flex;gap:8px;margin:4px 0;line-height:1.2}#ludus4 .koChance b{flex:none;min-width:46px;text-align:right}'+k.join(',')+'{max-height:84%;padding-right:10px}'+k.map(function(x){return x+'>b:first-of-type'}).join(',')+'{display:block;margin-right:44px}'+k.map(function(x){return x+' p'}).join(',')+'{margin:5px 0}#ludus4 .l4karte.khKarte .l4zu{min-width:44px;min-height:44px}#ludus4 .l4karte.khKarte .khKnoepfe button{min-height:44px}#koSkip{position:absolute;right:8px;top:8px;min-height:44px;min-width:72px;z-index:2}';D.head.appendChild(s)}
function kopf(u){return'<b>'+ESC(T(W.art).name)+'</b>'+(u?'<p>'+ESC(u)+'</p>':'')}
function zeig(h,kn){stil();var k=Q.karte(W.p.ort,h,kn||[]);if(!k)return null;k.onclick=function(e){var b=e.target.closest&&e.target.closest('[data-ko]');if(e.target.closest&&e.target.closest('.l4zu')){W=null;NR++;return}if(!b||b.disabled||!W)return;e.stopPropagation();druck(b.dataset.ko)};return k}
function grundText(g,pid){var t=TX.grund[g]||TX.grund[''],p=per()[pid],n=p&&p.bett&&p.bett.ruhe;return g==='bed'&&n?t+' ('+n+(n===1?' day)':' days)'):t}
function warten(p,nr){return p.then(function(r){if(nr!==NR||!K)throw new Error('alt');return r})}
function fehl(p,art,e){if(e&&(e.message==='alt'||e.message==='weg'))return;if(root.console&&e)console.warn('KH6b:',e);if(!K)return;W={p:p,art:art};zeig(kopf(e&&e.message==='timeout'?TX.grund.timeout:TX.fehler),[[TX.zurueck,function(){oeffnen(p,0,art)}]])}
function belegt(){var s=root.L4KHTISCH&&root.L4KHTISCH.stand();return!!(s&&(s.film||s.wartet))}
function oeffnen(p,pid,art){if(F||WARTE)return;var A=artenAn(p.id),nr=++NR;if(!A.length){W=null;if(p.id!=='other')freiKarte(p);return}
 W={p:p,art:art||A[0]};if(belegt()){zeig(kopf(TX.besetzt));return}if(!art&&A.length>1){zeig('<b>'+ESC(TX.welche)+'</b><div class="koListe">'+A.map(function(a){return'<button type="button" data-ko="art:'+a+'"><b>'+ESC(T(a).name)+'</b><small>'+ESC(T(a).sub)+'</small></button>'}).join('')+'</div>');return}
 art=W.art;zeig(kopf(TX.laedt));warten(q().liste(art),nr).then(function(L){LISTE={};(L||[]).forEach(function(e){var s=!e.g||e.g.dead||e.grund==='gone'?null:stellen(art,e.g),k=root.AT3ASSESS;if(s)LISTE[e.pid]={pid:e.pid,name:e.g.name,grund:e.grund,st:s,schwer:s.reduce(function(n,x){return n+(e.g.body[x]&&e.g.body[x].chronic||0)},0),talent:!e.u||k&&k.kennt&&k.kennt(e.u,'talent')?Math.round(e.g.potential||0):null}});if(pid&&LISTE[pid])patient(pid);else werListe()}).catch(function(e){fehl(p,art,e)})}
function werListe(){W.pid=W.w=null;var t=T(W.art),L=Object.keys(LISTE).map(function(i){return LISTE[i]}).sort(function(a,b){return(a.grund?1:0)-(b.grund?1:0)||b.schwer-a.schwer||(b.talent||0)-(a.talent||0)||a.pid-b.pid}),Z=W.alle?L:L.slice(0,20);
 zeig(kopf(L.length?t.wer:t.keiner)+(L.length?'<div class="koListe">'+Z.map(function(e){var u=[];if(t.hat&&e.st.length)u.push(fuell(t.hat,{p:e.st.map(function(x){return TX.koerper[x]||x}).join(', ')}));if(e.grund)u.push(grundText(e.grund,e.pid));return'<button type="button" data-ko="pat:'+e.pid+'"'+(e.grund?' disabled':'')+'><span class="koR">'+(e.talent==null?'':ESC(fuell(TX.talent,{n:e.talent})))+'</span><b>'+ESC(e.name)+'</b><small>'+ESC(u.join(' · '))+'</small></button>'}).join('')+(L.length>Z.length?'<button type="button" data-ko="alle">'+ESC(fuell(TX.mehr,{n:L.length-Z.length}))+'</button>':'')+'</div>':''),artenAn(W.p.id).length>1?[[TX.zurueck,function(){oeffnen(W.p)}]]:[])}
function patient(pid){W.pid=pid;W.w=null;W.opt=null;var nr=++NR,p=W.p,art=W.art;try{root.L4LEUTE&&root.L4LEUTE.nahe([pid])}catch(e){}      // Bildstreifen für den Weg zum Tisch (SF5)
 zeig(kopf(TX.laedt));warten(q().info({art:art,pid:pid}),nr).then(function(I){W.info=I;if(I.grund){zeig(kopf(LISTE[pid].name+': '+grundText(I.grund,pid)),[[TX.zurueck,werListe]]);return}W.opt=optionen(I);if(W.opt&&W.opt.length>1)stellenListe();else{if(W.opt&&W.opt[0])W.w=W.opt[0].id;frage()}}).catch(function(e){fehl(p,art,e)})}
function namen(){var o=(W.opt||[]).filter(function(x){return String(x.id)===String(W.w)})[0]||{};return{E:LISTE[W.pid]?vorname(LISTE[W.pid].name):'',p:o.name||'',P:o.name||'',a:o.n!=null?o.n:'',b:'',n:W.info.tage,k:gold(W.info.kosten),g:gold(W.info.gold||0)}}
function stellenListe(){W.w=null;var t=T(W.art);zeig(kopf(fuell(t.was,namen()))+'<div class="koListe">'+W.opt.map(function(o){return'<button type="button" data-ko="stelle:'+ESC(o.id)+'"><b>'+ESC(o.name)+'</b><small>'+ESC(o.zeile||(t.stelle?fuell(t.stelle,{n:o.n}):''))+'</small></button>'}).join('')+'</div>',[[TX.zurueck,werListe]])}
function prozent(c){var s=0,k=Object.keys(c);return k.map(function(x,i){var v=i===k.length-1?100-s:Math.round(c[x]*100);s+=v;return[x,v]})}      // zusammen immer 100
function frage(){var t=T(W.art),n=namen(),I=W.info,arm=I.kosten>I.gold;
 zeig('<b>'+ESC(fuell(t.titel,n))+'</b><p>'+ESC(fuell(t.text,n))+'</p><ul class="koChance">'+prozent(I.chance||{ok:1}).map(function(c){return'<li><b>'+c[1]+'%</b><span>'+ESC(fuell(t.chance[c[0]]||c[0],n))+'</span></li>'}).join('')+'</ul><p>'+ESC(fuell(t.bett,n))+'</p>'+(I.kosten?'<p>'+ESC(fuell(t.preis,n))+(arm?' '+ESC(TX.grund.no_gold):'')+'</p>':''),
  (arm?[]:[[t.ja,los]]).concat([[fuell(t.nein,n),W.opt&&W.opt.length>1?stellenListe:werListe]]))}
function druck(a){var i=a.indexOf(':'),k=i<0?a:a.slice(0,i),v=a.slice(i+1);if(k==='pat')patient(+v);else if(k==='stelle'){W.w=v;frage()}else if(k==='alle'){W.alle=true;werListe()}else if(k==='art')oeffnen(W.p,0,v)}
// Do it: erst das Bild von vorher holen, dann buchen, dann spielen. Ab dem Buchen gilt das Ergebnis, egal was auf dem Bildschirm passiert
function los(){if(WARTE||F||!W)return;if(belegt()){zeig(kopf(TX.besetzt));return}WARTE=true;var o={p:W.p,art:W.art,pid:W.pid,w:W.w},n=namen(),l=LAUF,name=LISTE[o.pid].name;zeig(kopf(TX.laedt));
 q().person(o.pid).then(function(g){if(l!==LAUF)throw new Error('weg');return q().mache({art:o.art,pid:o.pid,wahl:o.w}).then(function(r){WARTE=false;if(l!==LAUF||!K)return;
   if(!r.ok){W={p:o.p,art:o.art};zeig(kopf(grundText(r.grund,o.pid)),[[TX.zurueck,function(){oeffnen(o.p,0,o.art)}]]);return}
   W=null;var b={pid:o.pid,name:name,vor:liegBild(o.pid,g),nach:q().person(o.pid).then(function(g){return liegBild(o.pid,g)})};b.vor.catch(stumm);b.nach.catch(stumm);film({art:o.art,w:o.w,r:r,pat:b,fertig:function(){ergebnis(o,r,n)}})})}).catch(function(e){WARTE=false;fehl(o.p,o.art,e)})}
function stumm(){}
function ergebnis(o,r,n){var T0=T(o.art),t=T0.ergebnis,a=r.ausgang,h;if(r.vorher&&r.vorher.dauer!=null)n.a=r1(r.vorher.dauer);if(r.nachher&&r.nachher.dauer!=null)n.b=r1(r.nachher.dauer);n.n=r.tage;n.k=gold(r.kosten||0);n.P=n.p.charAt(0).toUpperCase()+n.p.slice(1);
 h='<b>'+ESC(fuell(t[a]||a+': {E}',n))+'</b>'+(t[a+'Text']?'<p>'+ESC(fuell(t[a+'Text'],n))+'</p>':'')+'<p>'+ESC(fuell(t.bett,n))+'</p>';W={p:o.p,art:o.art};zeig(h,[[t.weiter,function(){oeffnen(o.p,0,o.art)}],[t.fertig,function(){W=null;var k=karteEl();if(k)k.hidden=true}]])}

// ══════ Anschluss ══════
// Schilder und Namen der freien Plätze malt KH1 aus seinen Texten: Hat ein Platz einen Eintrag, steht dessen Name dort, bevor der Saal gebaut wird
function schilder(){var x=Q.texte();ORTE.forEach(function(p){var a=artenAn(p.id),s=x.saal[p.i+1];if(p.id!=='other'&&a.length){s.name=T(a[0]).name;s.sign=T(a[0]).sign;s.sub=T(a[0]).sub}})}
function aufbau(k){LAUF++;K=k;F=null;SZ=null;DOK=VAL=null;LEIH=false;BL=WB=null;W=null;WARTE=false;AUGEN=null;uhr=0;ORTE.forEach(function(p){if(p.id==='other'||artenAn(p.id).length)tischAn(p)});U.takt(takt);if(ZIEL){var z=ZIEL;ZIEL=null;oeffnen(z.p,z.pid,z.art)}}
function ab(){LAUF++;NR++;K=null;F=null;SZ=null;DOK=VAL=null;LEIH=false;BL=WB=null;W=null;WARTE=false;AUGEN=null;LISTE=null;knopfWeg()}
var ZIEL=null;
root.addEventListener('kh:etage',function(e){if(e.detail&&e.detail.id!=='hall')ab()});
root.addEventListener('ludus4u:zu',function(){ab()});
// zuerst gefragt (capture): Während hier operiert wird, geht nichts anderes auf; tippt man den Annähtisch an, ist der Doktor sofort wieder dort
root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{};if(d.karte!=='krankenhaus'||!K||!TX)return;if(F||WARTE){if(e.preventDefault)e.preventDefault();e.stopImmediatePropagation();return}if(d.id==='kh-saal-table')zurueck()},true);
root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{},p;if(d.karte!=='krankenhaus'||!K||!TX||F||WARTE)return;p=ORTE.filter(function(p){return p.ort===d.id})[0];if(!p){W=null;NR++;return}if(e.defaultPrevented)return;e.preventDefault();oeffnen(p)});
// Aus der Krankenakte (KH4): Etage wechseln und gleich beim Patienten weitermachen
function oeffne(pid,art){art=art||'operation';var A=ART(art),p=A&&platzVon(A.ort);if(!TX||!p||A.leute!==1)return false;if(K){oeffnen(p,pid|0,art);return true}ZIEL={p:p,pid:pid|0,art:art};if(!Q.gehe('hall')){ZIEL=null;return false}if(!Q.offen())U.oeffne('krankenhaus');return true}
// Zahl am Etagenschild: wer von selbst nie gesund wird, weil ihm ein Glied fehlt (KH6a) oder zu viel Dauerschaden bleibt
function wartende(){var P=per(),n=0,H=root.L4KHTISCH;for(var id in P){var b=P[id]&&P[id].bett;if(b&&(b.grund==='limb'?H:b.tage<0))n++}return n}
root.L4KHOP={oeffne:oeffne,angebote:angebote,artenAn:artenAn,wartende:wartende,STELLE:STELLE,quelle:function(o){QU=o||null},film:function(o){film(o)},liegBild:liegBild,skip:skip,leute:function(an){MIT=!!an;if(!an&&K)leutWeg();LEIH=false},
 stand:function(){return{an:!!K,film:F?{t:F.t,art:F.art,gut:F.gut}:null,szene:SZ?{da:SZ.a.da,zeigt:SZ.a.zeigt,vor:!!SZ.a.vor,nach:!!SZ.a.nach,zange:!!SZ.zange}:null,fenster:W?{art:W.art,pid:W.pid,w:W.w}:null,wartet:WARTE,leiht:LEIH}},
 _vor:function(t){if(!F)return;for(var i=0;i<4000&&F&&F.t<t;i++){var a=F.t;uhr+=.02;gang(DOK,.02);gang(VAL,.02);schritt(.02);if(SZ)teilchen(.02);if(BL.rect.w&&uhr>BL.bis)zu(BL);if(WB.rect.w&&uhr>WB.bis)zu(WB);if(F&&F.t===a&&F.warte&&!(F.pause>-.05)&&!(DOK&&DOK.geht))break}},      // Werkzeuge: Szene bis t vorspulen
 bereit:root.fetch(BASIS+'../../sprache/kh-op-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error('kh-op-en.json '+r.status);return r.json()}).then(function(t){return Promise.all([Q.bereit,skriptEin(),root.L4KHTISCH&&root.L4KHTISCH.bereit]).then(function(){TX=t;var x=Q.texte();if(!x)return;x['zahl.titel'].hall=t.zahl;Q.zahl('hall',wartende);schilder();Q.anmelden('hall',aufbau)})}).catch(function(e){if(root.console)console.warn('KH6b:',e)})};
})(typeof self!=='undefined'?self:this);
