// WAS DIE DATEI TUT: Valeria kümmert sich, nur nicht um Patienten, und Grom kommt sie besuchen (MEDICUS_FAHRPLAN.md, Schritt KH9a): self.L4KHVALERIA.
// · Valeria ist immer an genau einem Ort: auf dem Feld (npc.js führt sie), auf der offenen Etage, auf der Treppe dazwischen oder in der Wäschekammer. Auf der offenen Etage spielt sie Szenen (SZENEN), dazwischen
//   geht sie an Patienten vorbei. Am Tisch (KH6a) und beim Tee (KH7) steht weiter die Figur von dort (Modus 'heim'); geht sie los, wird sie dort abgeräumt (tischV, L4KHSTATIONEN.valeria). Wird operiert (KH6a, KH6b) oder sitzt ein Prüfling neben ihr, bleibt sie.
// · Szene = Liste von Schritten {g: Knoten} gehen, {t: Sekunden, …} stehen. Dieselbe Szene und derselbe Satz kommen frühestens nach PAUSE Sekunden wieder; ist nichts frei, geht sie kurz von der Etage.
//   Sie gibt nie etwas, sie nimmt nur: jede Übergabe steht in TAUSCH {was, von, an}, an ist immer sie (Test at3-kh9a).
// · Groms Besuch ist eine Kette von Strecken (LEGS): Hof, Haus, −1, −2, −3, Kammer und zurück. Er ist immer auf genau einer Strecke, darum nie an zwei Orten. Zu sehen ist er, wenn gerade diese Etage oder das Feld
//   offen ist; ungesehene Strecken dauern UNGESEHEN Sekunden. Die Figur gehört solange dieser Datei (L4.schmiede.grom.fort / daheim), der Lehrling ist allein. Ein- bis dreimal je Spieltag (stunden), nie bei offener Karte.
// · Doktor: oben am Tresen, im Saal am Tisch (KH6a), bei den Betten nur, wenn er an der Kammer horcht. Im Assessment Center zeichnet ihn KH8.
// · Kosten: höchstens drei Figuren, vier kleine Dinge an der Wand, zwei Sprechblasen aus zwei festen Leinwänden. Auf dem Feld läuft nur während eines Besuchs etwas je Bild. Nichts im Spielstand.
// · Schnittstelle: besuch(art), szene(id), pause(an) (für Filme, die Doktor und Valeria selbst zeigen; die Vorstellung aus KH10 erkennt filmAn()), stand(), probe({zeit, per}) und _vor(s) für Werkzeuge.
// Texte sprache/kh-valeria-en.json. Notausschalter ?kh9a=0, ?kh=0, ?kh1=0. Werkzeug tools/kh-valeria.cjs, Test tests/at3-kh9a.cjs.
(function(root){
'use strict';
function pk7(u){var F=self.AT3FELDFIGUR;return F?F.pfad(u):u}/* PK7a (feldfigur.js): neue Köpfe und Körper */
var L4=root.L4,U=root.L4U,X=root.L4KRANKENHAUS,B=root.L4UBAU,D=root.document;if(!L4||!U||!X||!B||!D)return;
if(/[?&]kh9a=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V0=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var PAUSE=300,TEMPO=34,GTEMPO=42,UNGESEHEN=4,TAG=12000,STUNDE=500,hs=B.hs,O='#1a110b',HAUT='#f6d3bb',HAUT2='#e2b093',RAND='#1c2f30',HOLZ=['#7a5a34','#5e4426','#3a2616','#94703f'],EISEN=['#3a3a3e','#6a6b71','#a3a5ac'];
var TX=null,K=null,ETAGE='',uhr=0,LAUF=0,PROBE=null,PAUS=false,M={szenen:0,besuche:0,fehler:'',takt:0};
var LOG=[],TAUSCH=[],WANN={},SATZ={},ZZ=0;
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function K2(g,x,y,w,h,c){R(g,x-1,y-1,w+2,h+2,O);R(g,x,y,w,h,c)}      // Kästchen mit dunklem Rand
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function rnd(){ZZ++;return hs(ZZ,uhr*10|0,907)}
function wahl(a){return a[Math.min(a.length-1,rnd()*a.length|0)]}
function klein(g,s,x,y,c){var Z=root.L4MARKT&&root.L4MARKT.werk;if(Z&&Z.klein)Z.klein(g,s,x,y,c)}
function kleinB(s){var Z=root.L4MARKT&&root.L4MARKT.werk;return Z&&Z.kleinB?Z.kleinB(s):s.length*4}
function fern(){return K&&K.kamera().z<.5}
// Ein Satz, der in den letzten fünf Minuten nicht gefallen ist; sind alle verbraucht, schweigt sie
function frisch(L){var f=(L||[]).filter(function(s){return SATZ[s]==null||uhr-SATZ[s]>=PAUSE});if(!f.length)return'';var s=wahl(f);SATZ[s]=uhr;return s}

// ══════ Wer liegt wo ══════
function per(){var G=PROBE&&PROBE.per?PROBE:root.AT3SPIEL&&root.AT3SPIEL.glad;return G&&G.per||{}}
function liegende(){var A=root.L4KHBETTEN;if(!A||!K||!/^wards/.test(ETAGE))return[];return A.plaetze().filter(function(s){return s.pid&&s.liegt&&!s.umzug})}
function bett(i){return X.PLAETZE.wards.betten[i]}

// ══════ Wege ══════ Netz der Etage (KH1) mit eigenen Punkten: Gang an der Wand, Plätze neben den Betten
var EXTRA={
 shop:{regal:[150,436,['empfang']],glas:[322,436,['treppab','stuhl']]},
 assess:{sitz:[1172,264,['ecke','station-4']]},
 hall:{heimT:[270,300,['l','table']],spiegelS:[474,334,['t1','other']]},
 wards:{'w-m':[704,176,['sr','treppauf']],w1:[800,176,['w-m']],stuhlV:[908,176,['w1']],glocken:[1012,176,['stuhlV']],gwart:[1100,176,['glocken']],kwart:[1156,176,['gwart']],ktuer:[1190,154,['kwart','kammer']],
  'w-l':[574,176,['sl','treppauf']],w2:[430,176,['w-l']],wettV:[316,176,['w2']],triageV:[724,258,['sr','r0']]}};
var NETZ=null;
function netzAn(id){var a=/^wards/.test(id)?'wards':id,N=K.netz(),E=EXTRA[a]||{},G={};N.knoten.forEach(function(k){G[k.id]={x:k.x,y:k.y,n:(N.nach[k.id]||[]).map(function(e){return e[0]})}});
 function dazu(k,x,y,L){G[k]={x:x,y:y,n:[]};L.forEach(function(q){if(G[q]){G[k].n.push(q);G[q].n.push(k)}})}
 for(var k in E)dazu(k,E[k][0],E[k][1],E[k][2]);
 if(a==='wards')X.PLAETZE.wards.betten.forEach(function(b,i){var q=G['bett-'+i],l=['bett-'+i];if(!q)return;if(i%4<3)l.push('bett-'+(i+1));dazu('neben-'+i,b.x+97,q.y-4,l)});NETZ=G}
function nahKnoten(x,y){var b='',d=1e9,k,q;for(k in NETZ){q=Math.hypot(NETZ[k].x-x,NETZ[k].y-y);if(q<d){d=q;b=k}}return b}
function weg(a,b){var W={},vor={},zu={},k,c,d;if(!NETZ[a]||!NETZ[b])return null;W[a]=0;for(;;){c=null;for(k in W)if(!zu[k]&&(c===null||W[k]<W[c]))c=k;if(c===null)return null;if(c===b)break;zu[c]=1;NETZ[c].n.forEach(function(n){d=W[c]+Math.hypot(NETZ[n].x-NETZ[c].x,NETZ[n].y-NETZ[c].y);if(W[n]==null||d<W[n]){W[n]=d;vor[n]=c}})}
 var P=[b];while(P[0]!==a)P.unshift(vor[P[0]]);return P}

// ══════ Figuren ══════
var PNG=null,BLATT={fw:48,fh:94,ax:24,ay:86};
function blatt(){var N=root.L4NPC,p=N&&N.personen?N.personen().filter(function(x){return x.id==='valeria'&&x.bild&&x.spec.blatt})[0]:null;if(p)return p.bild.img;
 if(!PNG){PNG=new root.Image();PNG.onload=function(){PNG.da=1;if(K)K.neuZeichnen()};PNG.src=pk7(BASIS+'../medicus-leute.png'+(V0?'?v='+V0:''))}return PNG.da?PNG:null}
function person(id,z){return{id:id,z:z,x:0,y:0,dir:1,pose:'stehen',ph:0,kn:'',W:null,fig:null}}
var V=person('valeria',2),DOK=person('doktor',0),GR=person('grom',0);
V.modus='feld';V.t=0;V.gesehen=-99;V.vonE='';V.Q=[];V.st=null;V.n=0;V.ruf=false;V.da=0;DOK.modus='';DOK.gesehen=-99;DOK.t=0;
function zelle(p,t){return p.pose==='gehen'?(Math.floor(p.ph)%8+8)%8:p.pose==='hammer'?18+(uhr*6.4|0)%4:p.pose==='winken'?14+(uhr*7.6|0)%4:p.pose==='schauen'?12+(t|0)%2:p===V&&uhr%4.3<.12?18:8+Math.floor(uhr*2)%4}
function leuteMalen(g,p,t){if(p===V&&neuV(g,t))return;var b=blatt();if(!b)return;var x=Math.round(p.x),y=Math.round(p.y),s=p.st,tr=p===V&&s&&s.trag||'',c=zelle(p,t)*48,r=(p.z+(p.dir<0?1:0))*94,X0=x-24,Y0=y-86;
 if(!tr){g.drawImage(b,c,r,48,94,X0,Y0,48,94);return}
 if(tr==='sitz'||s.sitzt){var h=52,q=86-h;g.drawImage(b,c,r,48,q+18,X0,Y0+17,48,q+18);g.drawImage(b,c,r+q+18,48,94-q-18,X0,Y0+35+q,48,94-q-35)}      // sitzen wie in KH7: Beine kurz
 else{var l=p.dir<0?18:0;g.drawImage(b,c,r,48,49,X0,Y0,48,49);g.drawImage(b,c+l,r+49,30,16,X0+l,Y0+49,30,16);g.drawImage(b,c,r+65,48,29,X0,Y0+65,48,29)}      // vorderer Arm fehlt, er wird mit dem Ding gemalt
 tragen(g,x,y+(s.sitzt?17:0),p.dir,tr,uhr)}
// KH6d3: im neuen Pixelstil (valeria-bild.js), was sie hält, sitzt wieder in der Hand
function neuV(g,t){var B=root.L4VALBILD,s=V.st,tr=s&&s.trag||'',sitz=tr==='sitz'||s&&s.sitzt;return !!B&&B.malt(g,zelle(V,t),V.dir,V.x,V.y,{sitzt:sitz&&tr,trag:tr==='sitz'?'':tr,ding:tr&&tr!=='sitz'?function(x,y){tragen(g,x,y,V.dir,tr,uhr,1)}:null})}
function einblenden(p,tippen){if(p.fig||!K)return;p.fig=K.figur({id:'khv-'+p.id,x:Math.round(p.x),y:Math.round(p.y),fy:Math.round(p.y),bw:p===V?34:p===GR?50:26,bh:92,tw:16,th:78,male:p===GR?function(g,t){L4.schmiede.grom.male(g,GF,t)}:function(g,t){leuteMalen(g,p,t)},tippen:tippen})}
function ausblenden(p){if(p.fig&&K)K.entferne(p.fig.id);p.fig=null}
function setzen(p){var f=p.fig;if(f){f.x=Math.round(p.x);f.y=f.fy=Math.round(p.y)}}
function stelle(p,k){var n=NETZ[k];p.kn=k;p.x=n.x;p.y=n.y;p.W=null;setzen(p)}
function losZu(p,k){if(!p.kn||!NETZ[p.kn])p.kn=nahKnoten(p.x,p.y);var W=weg(p.kn,k);p.W=W&&W.length?W.slice(Math.hypot(NETZ[W[0]].x-p.x,NETZ[W[0]].y-p.y)<1?1:0):[];if(!W)M.fehler='Weg '+p.kn+' → '+k;return p.W.length>0}
// Ein Stück gehen; wahr, wenn er da ist
function gehen(p,v,dt){var r=v*dt,z,d,dx;while(p.W&&p.W.length&&r>0){z=NETZ[p.W[0]];dx=z.x-p.x;d=Math.hypot(dx,z.y-p.y);if(Math.abs(dx)>1.5)p.dir=dx<0?-1:1;if(d<=r){p.x=z.x;p.y=z.y;p.kn=p.W.shift();r-=d;p.ph+=d/2}else{p.x+=dx/d*r;p.y+=(z.y-p.y)/d*r;p.ph+=r/2;r=0}}
 var da=!p.W||!p.W.length;p.pose=da?'stehen':'gehen';if(da)p.W=null;setzen(p);return da}

// ══════ Dinge in der Hand ══════ x, y = Fuß, d = Blick; der vordere Arm kommt mit
function tragen(g,x,y,d,art,t,neu){function q(a,b,w,h,c){R(g,d>0?x+a:x-a-w,y+b,w,h,c)}function k(a,b,w,h,c){q(a-1,b-1,w+2,h+2,O);q(a,b,w,h,c)}
 function arm(b,l){if(neu)return;q(4,-38,6,4,RAND);q(5,-37,4,b+38,RAND);q(5,-37,4,3,HAUT);q(5,b-1,l+3,6,RAND);q(5,-35,3,b+37,HAUT);q(6,b,l,4,HAUT);q(6,b+3,l,1,HAUT2);q(5+l,b-1,4,6,RAND);q(5+l,b,3,4,HAUT)}
 var i,w;
 if(art==='lack'){arm(-41,7);w=t%1.4<.7?0:1;k(12,-47,5,7,'#c01f2c');q(12,-47,2,5,'#ff7a80');k(13,-51,3,3,'#3a2a2a');for(i=0;i<3;i++)q(11+i*2,-40,1,2,'#e02434');if(!neu)k(-13,-38+w*2,3,3,HAUT);q(-14+w,-39+w*2,1,2,'#e02434');q(-11-w,-40+w*2,1,2,'#e02434')}
 else if(art==='spiegel'){arm(-46,6);k(13,-51,2,9,'#6b3a24');k(10,-67,9,16,'#c3d2d8');q(10,-67,2,16,'#eef7fa');q(17,-66,1,14,'#8b9aa2');for(i=0;i<4;i++)q(19,-66+i*4,1,2,'#8b9aa2');w=t%2.6;if(w<.3){q(13,-64,1,7,'#fff');q(10,-61,7,1,'#fff')}q(12,-55,3,2,'#8a1f1a')}
 else if(art==='glocke'){arm(-40,8);w=p5(t);k(12+w,-50,7,3,'#e8cf6a');k(11+w,-47,9,6,'#d9a93a');q(12+w,-46,2,4,'#f7e39a');k(10+w,-41,11,2,'#a87a20');k(14+w,-54,3,3,HOLZ[0])}
 else if(art==='suppe'||art==='essen'){arm(-39,8);k(5,-43,15,6,'#8a5a34');q(5,-43,15,2,'#c98a3a');q(8,-43,4,1,'#f0c060');q(14,-43,2,1,'#7aa04a');q(5,-38,15,1,'#5e3a1e');for(i=0;i<4;i++){w=(t*.7+i*.25)%1;q(7+i*3+Math.round(Math.sin(t*3+i*2)*1.5),-45-Math.round(w*17),2,3,'rgba(236,232,218,'+(.7-w*.6).toFixed(2)+')')}
  if(art==='essen'&&t%1.5<.75){k(4,-61,7,2,'#b9c3c8');q(3,-62,3,3,'#c98a3a')}}
 else if(art==='brief'){arm(-44,6);k(9,-59,13,16,'#f3e6c2');for(i=0;i<5;i++)q(11,-57+i*2+(i>2?1:0),i%2?7:9,1,'#8a7452');q(16,-46,3,2,'#c0263a');q(17,-44,1,1,'#c0263a')}
 else if(art==='kissen'){k(3,-45,19,11,'#f1ecdc');q(3,-45,19,2,'#fffdf2');q(3,-36,19,2,'#cfc7ae');q(8,-42,5,3,'rgba(150,110,40,.55)');q(16,-40,2,2,'#8a1f1a');if(!neu){q(6,-38,7,5,RAND);q(6,-37,6,3,HAUT)}}
 else if(art==='muenzen'){arm(-39,7);k(9,-45,11,7,'#6b3a24');q(9,-45,11,1,'#94573a');for(i=0;i<4;i++)q(10+i*2,-47-(i&1),3,2,i&1?'#ffe08a':'#e0ac3a');w=t%1.6;if(w<.5)q(14,Math.round(-47-Math.sin(w*6.28)*12),2,2,'#ffe08a')}
 else if(art==='kreide'){w=Math.round(Math.sin(t*11)*2);arm(-53+w,6);q(neu?11:12,(neu?-52:-55)+w,4,2,'#f4f0e4')}
 else if(art==='nagel'){arm(-41,6);k(12,-48,2,9,EISEN[1]);k(10,-50,6,2,EISEN[2])}}
function p5(t){return Math.round(Math.sin(t*14))}

// ══════ Sprechblasen ══════ zwei feste Leinwände, nie mehr als zwei zugleich
var BL=[],BLALT=[],REDE=X.rede;
function blasenAn(){if(REDE.an()){BL=[0,1].map(function(){return{r:{x:-99,y:-99,w:0,h:0},bis:-1,wer:null,h:null}});BLALT=[];return}BL=[0,1].map(function(i){var b={c:U.leinwand(300,96),r:{x:-99,y:-99,w:0,h:0},bis:-1,wer:null};b.l=K.leben({id:'khv-blase-'+i,rect:b.r,fps:.2,ebene:'oben',male:function(g){if(b.r.w)g.drawImage(b.c,0,0,b.r.w*2,b.r.h*2,b.r.x,b.r.y,b.r.w,b.r.h)}});return b});BLALT=BL}
function sag(wer,x,y,t,s){if(!t||!K||fern())return false;var b=BL.filter(function(q){return q.r.w&&q.wer===wer})[0]||BL.filter(function(q){return!q.r.w})[0];if(!b)return false;if(!b.c)return neuSag(b,wer,x,y,t,s);var g=b.c.getContext('2d'),z=[''],mx=0;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,300,96);g.font='18px "AT3 Text",monospace';
 t.split(' ').forEach(function(w){var v=z[z.length-1]?z[z.length-1]+' '+w:w;if(g.measureText(v).width>250&&z[z.length-1])z.push(w);else z[z.length-1]=v});z=z.slice(0,3);z.forEach(function(q){mx=Math.max(mx,g.measureText(q).width)});
 var w=Math.ceil(mx/2)+12,h=z.length*11+8,bx=Math.round(Math.max(4,Math.min(K.W-w-4,x-w/2))),m=Math.max(6,Math.min(w-6,Math.round(x-bx)));g.scale(2,2);R(g,1,0,w-2,h,'#3a2616');R(g,0,1,w,h-2,'#3a2616');R(g,2,1,w-4,h-2,'#f3e2b8');R(g,1,2,w-2,h-4,'#f3e2b8');R(g,m-3,h-1,6,2,'#3a2616');R(g,m-1,h+1,2,3,'#3a2616');R(g,m-2,h-2,4,2,'#f3e2b8');
 g.setTransform(1,0,0,1,0,0);g.font='18px "AT3 Text",monospace';g.textBaseline='top';g.fillStyle='#2a1a10';z.forEach(function(q,i){g.fillText(q,12,8+i*22)});
 var by=Math.max(2,y-h-5),o=BL[b===BL[0]?1:0];if(o.r.w&&bx<o.r.x+o.r.w&&o.r.x<bx+w&&by<o.r.y+o.r.h&&o.r.y<by+h+5)by=Math.max(2,o.r.y-h-6);      // nie übereinander
 b.r.x=bx;b.r.y=by;b.r.w=w;b.r.h=h+5;b.wer=wer;b.bis=uhr+(s||2+t.length*.05);b.l._fi=-1;LOG.push({t:uhr,satz:t,wer:wer});return true}
// SPR4b: L4BLASE hängt am Kopf (Valeria sitzt beim Essen tiefer). Im Saal redet der Doktor vom Annähtisch (KH6a), hinter der Kammertür (t) sieht man niemanden: Der Zipfel zeigt oben auf die Tür
function kopfVon(wer,x,y){var f=wer==='v'?V:wer==='d'?DOK:wer==='g'?GR:null,l,i;if(f&&f.fig)return{x:f.x,y:f.y-(f===GR?REDE.GROM:f===V&&root.L4VALBILD?f.st&&f.st.sitzt?47:51:f.st&&f.st.sitzt?REDE.SITZT:REDE.STEHT)};
 if(wer==='d'&&ETAGE==='hall'){l=K&&K.lebendes().filter(function(q){return/^kh-(tisch|op)-doktor$/.test(q.id)})[0];return l?{x:l.rect.x+24,y:l.fy-REDE.STEHT}:null}
 if(wer==='t')return{x:x,y:72,rx:0,ry:0};if(f)return null;i=+wer.slice(1);l=liegende().filter(function(s){return s.i===i})[0];return l?REDE.bett(i,l.guete):null}
function neuSag(b,wer,x,y,t,s){if(b.h)stumm(b);var d=s||2+t.length*.05,h=REDE.sag('khv',function(){return kopfVon(wer,x,y)},t,{ms:d*1000});if(!h)return false;b.h=h;b.r.x=x;b.r.y=y;b.r.w=b.r.h=1;b.wer=wer;b.bis=uhr+Math.max(d,h.dauer/1000);LOG.push({t:uhr,satz:t,wer:wer});return true}
function stumm(b){if(b.h){b.h.zu();b.h=null}b.r.x=b.r.y=-99;b.r.w=b.r.h=0;b.wer=null}
function blasenTakt(){BL.forEach(function(b){if(b.r.w&&uhr>b.bis)stumm(b)})}
function sagV(t,s){return sag('v',V.x,V.y-(V.st&&V.st.sitzt?72:90),t,s)}
function sagP(i,t){var b=bett(i);return sag('p'+i,b.x+12,b.y-40,t)}
function redet(w){return BL.some(function(b){return b.r.w&&(!w||b.wer===w)})}

// ══════ Dinge auf der Bettenetage ══════ Wettafel, Glocken, Stuhl, Vase, Kammertür. Zählen nur, was in dieser Sitzung geschah
var GL=3,KI=1,WETT=[],WETTK='',VASE=0,ZU=0,DINGL={};
function ding(id,r,fy,male,fps){DINGL[id]=K.leben({id:'khv-'+id,rect:r,fps:fps||.2,ebene:'sortiert',fy:fy,male:male});return DINGL[id]}
function neuMalen(id){if(DINGL[id])DINGL[id]._fi=-1}
function ort(id,T,r){K.ort({id:'khv-'+id,name:T.name,sub:T.sub,rect:r,platzhalter:false,tuer:{x:r.x+r.w/2,y:178},anker:{x:r.x+r.w/2,y:r.y-4}})}
function glockeMalen(g,x,y,i){R(g,x+2,y-5,1,5,EISEN[1]);K2(g,x,y,5,5,i%3===1?'#b9c3c8':'#d9a93a');R(g,x,y,2,4,i%3===1?'#eef7fa':'#f7e39a');K2(g,x-1,y+5,7,1,i%3===1?'#6a6b71':'#a87a20')}
function dingeAn(){DINGL={};var T=TX.dinge;
 ding('wett',{x:196,y:72,w:108,h:58},144.4,function(g){R(g,197,75,107,55,'rgba(0,0,0,.4)');K2(g,197,73,104,54,HOLZ[0]);R(g,197,73,104,1,HOLZ[3]);R(g,200,76,98,48,'#27332d');klein(g,TX.tafel[0],249,79,'#e6c96a');R(g,204,86,90,1,'rgba(216,210,196,.4)');if(!WETT.length)klein(g,TX.tafel[1],249,99,'#d8d2c4');WETT.forEach(function(w,i){klein(g,w,249,90+i*8,'#e8e2d2')});klein(g,TX.tafel[2],249,116,'#e89a80')});ort('wett',T.wett,{x:196,y:72,w:108,h:56});
 ding('glocken',{x:1026,y:84,w:88,h:30},144.4,function(g){K2(g,1028,86,84,5,HOLZ[0]);R(g,1028,86,84,1,HOLZ[3]);for(var i=0;i<Math.min(8,GL);i++)glockeMalen(g,1033+i*10,97+(i&1),i)});ort('glocken',T.glocken,{x:1026,y:84,w:88,h:30});
 ding('stuhl',{x:926,y:104,w:34,h:68},169,function(g){R(g,928,167,30,4,'rgba(0,0,0,.4)');K2(g,950,124,5,44,HOLZ[1]);R(g,950,124,1,44,HOLZ[3]);K2(g,930,152,24,4,HOLZ[0]);K2(g,932,156,3,12,HOLZ[1]);K2(g,948,156,3,12,HOLZ[1]);for(var i=0;i<Math.min(6,KI);i++){var x=930+(i%2)*2,y=145-i*6;K2(g,x,y,20,5,['#f1ecdc','#d8cdaa','#e2d8c4'][i%3]);R(g,x,y,20,1,'#fffdf2');R(g,x+6+i*2,y+2,4,2,'rgba(150,110,40,.6)')}});ort('stuhl',T.stuhl,{x:926,y:104,w:34,h:66});K.gehkarte.setze({x:924,y:158,w:36,h:11},2);
 ding('vase',{x:1118,y:112,w:34,h:54},162,function(g){var u=VASE?uhr-VASE:0,i;K2(g,1131,141,11,3,HOLZ[0]);K2(g,1135,144,3,17,HOLZ[1]);K2(g,1131,160,11,2,HOLZ[1]);
   if(!VASE||u<.7){var y=VASE?129+Math.round(u*u*60):129,x=1132-(VASE?Math.round(u*12):0);K2(g,x+2,y,5,3,'#4a7fa0');K2(g,x,y+3,9,9,'#4a7fa0');R(g,x+1,y+4,2,6,'#9cc7dc');R(g,x+4,y-7,1,7,'#5a7a3a');R(g,x+6,y-5,1,5,'#5a7a3a');R(g,x+3,y-10,3,3,'#c0263a');R(g,x+6,y-7,3,3,'#e6c96a')}
   else for(i=0;i<9;i++){R(g,1119+Math.round(hs(i,1,5)*22),160+Math.round(hs(i,2,5)*4),3,2,i%3?'#4a7fa0':'#9cc7dc');if(i<2)R(g,1121+i*9,159,5,1,'#5a7a3a')}},4);ort('vase',T.vase,{x:1120,y:114,w:28,h:50});K.gehkarte.setze({x:1130,y:154,w:14,h:9},2);
 ding('tuer',{x:1162,y:62,w:56,h:84},144.6,function(g){if(!ZU)return;var w=G&&G.wackel>uhr?((uhr*22|0)&1)*2-1:0,x=1168+w,i;R(g,1167,69,46,75,'#0a0605');for(i=0;i<6;i++){R(g,x+i*7+(i>3?1:0),70,i===5?8:7,74,['#7a5a34','#6a4d2c','#83633b'][i%3]);R(g,x+i*7+(i>3?1:0),70,1,74,HOLZ[3])}R(g,x,81,43,3,EISEN[0]);R(g,x,123,43,3,EISEN[0]);K2(g,x+12,91,19,13,'#e9dcb6');klein(g,'BUSY',x+22,95,'#7a2018');K2(g,x+37,103,3,4,'#d9a93a');
   K2(g,x+36,108,5,10,'#a8322c');R(g,x+36,110,5,1,'#e9dcb6');K2(g,x+33,116,8,3,'#a8322c');      // eine Socke am Griff
   for(i=0;i<5;i++)if(hs(i,uhr*5|0,7)>.35)R(g,x+3+i*8,143,6,1,'#f0b050');if(G&&G.wackel>uhr)for(i=0;i<5;i++){var u=(uhr*1.7+i*.2)%1;R(g,1164+Math.round(hs(i,3,9)*48),Math.round(64+u*20),2,2,'rgba(200,188,160,'+(.8-u*.7).toFixed(2)+')')}},.2);wettNeu()}
function wettNeu(){if(!DINGL.wett)return;var P=per(),k=WETTK;WETT=k?k.split('|').map(function(i){var p=P[i];return p&&p.bett?String(p.name||'').split(' ')[0].toUpperCase().slice(0,11)+' '+Math.max(1,Math.round((100-p.hp)/Math.max(5,p.hp)))+':1':''}).filter(Boolean):[];neuMalen('wett')}      // Quote aus der echten Gesundheit

// Zutat am Bett: läutende Glocke, Hand, die nach dem Besteck greift, fliegende Münze
var ZU_=null;
function zutat(art,x,y,s){zutatWeg();ZU_={art:art,x:x,y:y,t0:uhr,bis:uhr+(s||60)};K.leben({id:'khv-zutat',rect:{x:x-24,y:y-34,w:60,h:46},fps:15,ebene:'sortiert',fy:y+60,male:function(g){var z=ZU_;if(!z)return;var t=uhr-z.t0,i,w;
  if(art==='klingel'){w=t%1.8<1.1?Math.round(Math.sin(t*26)*2):0;K2(g,x-1+w,y-12,3,12,HAUT2);K2(g,x-3+w,y-21,7,7,'#d9a93a');R(g,x-2+w,y-20,2,5,'#f7e39a');K2(g,x-4+w,y-14,9,1,'#a87a20');if(w)for(i=0;i<2;i++){R(g,x+9+i*3,y-20+i,1,5,'#f4e6b0');R(g,x-10-i*3,y-20+i,1,5,'#f4e6b0')}}
  else if(art==='hand'){w=Math.round(Math.sin(t*3)*3);K2(g,x+w,y-16+Math.abs(w),4,16,HAUT2);for(i=0;i<4;i++)R(g,x-1+w+i*2,y-20+Math.abs(w)-(i%2),1,4,HAUT2)}
  else if(art==='muenze'){w=Math.min(1,t/.6);R(g,Math.round(x+w*22),Math.round(y-10-Math.sin(w*3.14)*18),4,4,O);R(g,Math.round(x+w*22)+1,Math.round(y-9-Math.sin(w*3.14)*18),2,2,'#ffe08a')}}})}
function zutatWeg(){if(ZU_&&K)K.entferne('khv-zutat');ZU_=null}
function nimm(was,i){TAUSCH.push({t:uhr,was:was,von:'p'+i,an:'valeria'})}

// ══════ Die Szenen ══════ je Etage eine Funktion, die Schritte liefert oder null, wenn etwas fehlt
function S(id){return TX.szene[id]}
function rede(k,i){return function(){if(i==null)sagV(frisch(k));else sagP(i,frisch(k))}}
function blickZu(i){return function(){V.dir=bett(i).x+28<V.x?-1:1}}
function einer(f){var L=liegende().filter(f||function(){return true});return L.length?wahl(L).i:-1}
var SZENEN={
 naegel:{shop:function(){return[{g:'regal'},{t:5,trag:'lack',dir:1,an:rede(S('naegel').v)},{t:4,trag:'lack'}]},assess:function(){return[{g:'l1'},{t:5,trag:'lack',dir:1,an:rede(S('naegel').v)},{t:4,trag:'lack'}]},hall:function(){return[{g:'frei1'},{t:5,trag:'lack',dir:-1,an:rede(S('naegel').v)},{t:4,trag:'lack'}]},
  wards:function(){var i=einer(function(s){return s.i%4<3||s.i>11});if(i<0)return null;return[{g:'neben-'+i},{t:4.5,trag:'lack',an:function(){blickZu(i)();rede(S('naegel').v)()}},{t:3.5,trag:'lack',an:rede(S('naegel').p,i)},{t:3,trag:'lack'}]}},
 spiegel:{shop:function(){return[{g:'glas'},{t:4.5,trag:'spiegel',dir:1,an:rede(S('spiegel').v)},{t:3,pose:'winken'}]},
  hall:function(){return[{g:'spiegelS'},{t:4.5,trag:'spiegel',dir:-1,an:rede(S('spiegel').v)},{t:4.5,trag:'spiegel',an:function(){if(root.L4KHTISCH)sag('d',162,172,frisch(S('spiegel').d))}},{t:2.5,pose:'winken'}]},
  wards:function(){var i=einer(function(s){return s.i===3||s.i===12||s.i===2||s.i===13});return[{g:'triageV'},{t:4.5,trag:'spiegel',dir:-1,an:function(){rede(S('spiegel').v)();if(i>=0)zutat('hand',bett(i).x+34,bett(i).y-24)}},{t:4,trag:'spiegel',an:i<0?null:rede(S('spiegel').p,i)},{t:2.5,pose:'winken',an:zutatWeg}]}},
 glocke:{wards:function(){var i=einer();if(i<0)return null;var b=bett(i);return[{t:2.5,an:function(){zutat('klingel',b.x+58,b.y-22,90);sagP(i,frisch(S('glocke').p.slice(0,2)))}},{g:'neben-'+i},{t:2.5,an:function(){blickZu(i)();rede(S('glocke').v)()}},{t:1.6,trag:'glocke',an:function(){zutatWeg();nimm('bell',i)}},{g:'glocken',trag:'glocke',an:rede(S('glocke').p.slice(2),i)},{t:2.2,trag:'glocke',dir:1},{t:1.5,pose:'winken',an:function(){GL++;neuMalen('glocken')}}]}},
 suppe:{wards:function(){var n=[0,0,0,0,0,0],L=liegende(),r;if(L.length<2)return null;L.forEach(function(s){n[(s.i/12|0)*3+((s.i%12)>>2)]++});r=n.indexOf(Math.max.apply(null,n));var i0=(r/3|0)*12+(r%3)*4,innen=r<3?i0+3:i0,aussen=r<3?i0:i0+3,da=L.filter(function(s){return s.i>=i0&&s.i<i0+4}),a=da[0].i,z=da[da.length-1].i;
   return[{g:'bett-'+innen,trag:'suppe'},{t:.6,trag:'suppe',an:rede(S('suppe').p.slice(0,1).concat(S('suppe').p.slice(2,3)),a)},{g:'bett-'+aussen,trag:'suppe'},{t:1.4,trag:'suppe',an:rede(S('suppe').v)},{g:'bett-'+innen,trag:'suppe',an:rede([S('suppe').p[1],S('suppe').p[3]],z)},{g:'stuhlV',trag:'suppe'},{t:7,trag:'essen',sitzt:true,auf:[940,173],dir:-1,an:rede(S('suppe').v)}]}},
 wetten:{wards:function(){var L=liegende();if(L.length<2)return null;var a=wahl(L).i,r=L.filter(function(s){return s.i!==a}),b=wahl(r).i;function kassieren(i,k){return[{g:'neben-'+i,trag:'muenzen'},{t:2.6,trag:'muenzen',an:function(){blickZu(i)();zutat('muenze',bett(i).x+52,bett(i).y-24,1);nimm('coin',i);k()}}]}
   return kassieren(a,rede(S('wetten').v)).concat(kassieren(b,rede(S('wetten').p,b)),[{g:'wettV'},{t:3.6,trag:'kreide',dir:-1,an:function(){var P=per(),A=liegende().filter(function(s){return P[s.pid]&&P[s.pid].hp!=null}).sort(function(x,y){return P[x.pid].hp-P[y.pid].hp}).slice(0,3);WETTK=A.map(function(s){return s.pid}).join('|');wettNeu()}},{t:2,an:rede(S('wetten').v)}])}},
 kissen:{wards:function(){var i=einer(function(s){return s.guete>=2});if(i<0)return null;return[{g:'neben-'+i},{t:2.6,an:function(){blickZu(i)();rede(S('kissen').v)()}},{t:1.6,trag:'kissen',an:function(){nimm('pillow',i);rede(S('kissen').p,i)()}},{g:'stuhlV',trag:'kissen'},{t:1.2,trag:'kissen',dir:1},{t:3,pose:'schauen',dir:1,an:function(){KI++;neuMalen('stuhl')}}]}},
 lesen:(function(){function L(k,i){var B0=S('lesen').v.filter(function(b){return SATZ[b[0]]==null||uhr-SATZ[b[0]]>=PAUSE});if(!B0.length)return null;var b=wahl(B0);SATZ[b[0]]=SATZ[b[1]]=uhr;return[{g:k},{t:4,trag:'brief',an:function(){sagV(b[0],3.8)}},{t:4,trag:'brief',an:function(){sagV(b[1],3.8)}},{t:3,trag:'brief',an:i<0?null:rede(S('lesen').p,i)}]}
  return{shop:function(){return L('regal',-1)},assess:function(){return L('r1',-1)},hall:function(){return L('r',-1)},wards:function(){var i=einer();return L(i<0?'m1':'neben-'+i,i)}}})()
};
// Welche Szenen gerade gehen: auf dieser Etage vorhanden, fünf Minuten nicht gespielt. Die am längsten nicht gesehene zuerst
function naechste(){var a=/^wards/.test(ETAGE)?'wards':ETAGE,L=Object.keys(SZENEN).filter(function(k){return SZENEN[k][a]&&(WANN[k]==null||uhr-WANN[k]>=PAUSE)}),i,Q;L.sort(function(x,y){return(WANN[x]==null?-1:WANN[x])-(WANN[y]==null?-1:WANN[y])||hs(x.length,uhr|0,3)-hs(y.length,uhr|0,5)});if(L.length>1&&WANN[L[0]]==null&&WANN[L[1]]==null){var neu=L.filter(function(k){return WANN[k]==null});L=[wahl(neu)].concat(L)}
 for(i=0;i<L.length;i++){Q=SZENEN[L[i]][a]();if(Q){spiele(L[i],Q);return true}}return false}
function spiele(id,Q){WANN[id]=uhr;LOG.push({t:uhr,szene:id,etage:ETAGE});M.szenen++;V.sz=id;V.Q=Q;V.st=null;V.n++}

// ══════ Valeria: wo ist sie ══════
var N4=function(){return root.L4NPC&&root.L4NPC.haus?root.L4NPC:null};
function heimat(){return ETAGE==='hall'&&root.L4KHTISCH?'hall':ETAGE==='assess'&&root.L4KHSTATIONEN?'assess':''}
var TV=null;      // Valeria aus KH6a, solange sie nicht am Tisch ist; der Doktor bleibt dort (KH6a, KH6b)
function tischV(an){if(ETAGE!=='hall'||!K)return;var l=K.lebendes().filter(function(q){return q.id==='kh-tisch-valeria'})[0];if(an){if(!l&&TV){TV.weg=false;K.leben(TV)}TV=null}else if(l){l.weg=true;TV=l;K.entferne(l.id)}}
function fremd(an){tischV(an);if(root.L4KHSTATIONEN)root.L4KHSTATIONEN.valeria(ETAGE==='assess'?an:true)}      // die Figuren von KH6a und KH7
// Gebraucht? Im Saal, sobald ein Fenster oder die Szene von KH6a läuft; im Assessment Center, sobald Rekruten da sind
function gebraucht(){var s;if(ETAGE==='hall'&&(s=root.L4KHTISCH)){s=s.stand();var o=root.L4KHOP?root.L4KHOP.stand():{};return s.film||s.wartet||o.film||o.wartet||o.leiht?2:s.fenster||o.fenster?1:0}if(ETAGE==='assess'&&(s=root.L4KHSTATIONEN)){s=s.stand();return s.slots[3]!=null&&s.phase==='szene'?2:s.leute.length?1:0}return 0}
function heim(){ausblenden(V);V.modus='heim';V.t=ETAGE==='hall'?12+rnd()*10:9+rnd()*6;V.Q=[];V.st=null;V.W=null;zutatWeg();fremd(true)}
function losVonHeim(){fremd(false);V.modus='frei';V.sz='';V.Q=[];V.st=null;V.n=0;V.pose='stehen';if(ETAGE==='hall'){stelle(V,'heimT');V.dir=-1}else{stelle(V,'sitz');V.dir=1}einblenden(V,tippV)}
function wohin(){return /^wards./.test(ETAGE)?'treppauf':ETAGE==='wards'?'treppauf':'treppab'}
function gehWeg(sek){V.modus='gehtweg';V.t=sek;V.Q=[];V.st=null;zutatWeg();losZu(V,wohin())}
function kommt(k){stelle(V,NETZ[k]?k:NETZ.treppauf?'treppauf':'treppab');V.modus='frei';V.Q=[];V.st=null;V.n=0;V.sz='';einblenden(V,tippV)}
// Gerufen: Grom ist da. Sie lässt alles fallen
function rufen(){if(V.modus==='ruf'||V.modus==='wartet'||V.modus==='kammer'||V.modus==='zurkammer')return;zutatWeg();V.Q=[];V.st=null;V.sz='';
 if(!K){var n=N4();if(n&&V.modus==='feld')n.haus('valeria',true,!L4.laeuft());V.modus='ruf';V.t=6;return}
 if(V.modus==='heim'||heimat()&&V.fig){if(gebraucht()===2)return}if(V.modus==='heim')losVonHeim();if(!V.fig){V.modus='ruf';V.t=3;return}
 sagV(frisch(TX.ruf));if(ETAGE==='wards'){V.modus='zurkammer';losZu(V,'kwart')}else{V.modus='ruf';V.t=99;losZu(V,wohin())}}
function valTakt(dt){var s;if(V.modus!=='heim')tischV(false);
 if(V.modus==='feld'||V.modus==='kammer')return;
 if(V.modus==='wartet'){if(V.fig&&!V.W)V.pose='stehen';return}
 if(V.modus==='ruf'){if(V.fig){if(gehen(V,TEMPO*1.5,dt)){ausblenden(V);V.gesehen=uhr;V.t=5}return}V.t-=dt;if(V.t<=0){if(K&&ETAGE==='wards'){stelle(V,'treppauf');einblenden(V,tippV);V.modus='zurkammer';losZu(V,'kwart')}else V.modus='wartet'}return}
 if(!K)return;
 if(V.modus==='zurkammer'){if(gehen(V,TEMPO*1.5,dt)){V.modus='wartet';V.dir=-1}return}
 if(V.modus==='weg'){V.t-=dt;if(V.t<=0){if(heimat()&&gebraucht()){heim();return}kommt(V.vonE||'treppauf');V.vonE=''}return}
 if(V.modus==='gehtweg'){if(heimat()&&gebraucht()===2){heim();return}if(gehen(V,TEMPO,dt)){ausblenden(V);V.gesehen=uhr;V.modus='weg';V.vonE=V.kn}return}
 if(V.modus==='heim'){if(gebraucht()){V.t=Math.max(V.t,8);return}V.t-=dt;if(V.t<=0)losVonHeim();return}
 // frei
 var br=heimat()?gebraucht():0;if(br===2){heim();return}
 if(br===1&&V.sz!=='heim'){zutatWeg();V.sz='heim';V.Q=[{g:ETAGE==='hall'?'heimT':'sitz'}];V.st=null}
 s=V.st;if(!s){if(!V.Q.length){if(V.sz==='heim'){heim();return}V.sz='';V.st=null;auswahl();return}s=V.st=V.Q.shift();s.u=0;if(s.dir)V.dir=s.dir;if(s.auf){V.x=s.auf[0];V.y=s.auf[1];setzen(V)}if(s.g)losZu(V,s.g);else V.pose=s.pose||'stehen';if(s.an)s.an()}
 s.u+=dt;if(s.g){if(gehen(V,V.sz==='heim'?TEMPO*1.6:TEMPO,dt))V.st=null}else if(s.u>=s.t){V.st=null;if(s.auf)stelle(V,V.kn)}}
function auswahl(){var h=heimat();if(V.warte>0){V.warte--;runde();return}if(naechste()){V.warte=rnd()<.4?1:0;return}
 if(h&&V.n){V.sz='heim';V.Q=[{g:ETAGE==='hall'?'heimT':'sitz'}];return}gehWeg(9+rnd()*8)}      // nichts frei: kurz weg, kommt gleich wieder
// Dazwischen: an jemandem vorbeigehen, der ruft. Sie bleibt nicht stehen
function runde(){var L=Object.keys(NETZ).filter(function(k){return !/^(treppa|kammer|ktuer|sitz|tuer|table|other|station|neben)/.test(k)&&k!==V.kn&&!(ETAGE==='shop'&&k==='empfang')}),i=einer();V.sz='runde';V.Q=[{g:i>=0?'bett-'+i:wahl(L),an:i>=0&&rnd()<.6?rede(TX.ruhe,i):null}]}
function tippV(){var t=wahl(TX.valeria.zeilen);X.karte('khv-valeria','<b>'+esc(TX.valeria.name)+'</b><br><span class="leise">'+esc(TX.valeria.sub)+'</span><p class="l4schild">“'+esc(t)+'”</p>')}

// ══════ Doktor ══════
function tippD(){var N=root.L4NPC,z=N&&N.TX&&N.TX.doktor&&N.TX.doktor.zeilen;X.karte('khv-doktor','<b>'+esc(TX.doktor.name)+'</b><br><span class="leise">'+esc(TX.doktor.sub)+'</span>'+(z&&z.length?'<p class="l4schild">“'+esc(wahl(z))+'”</p>':''))}
function dokAn(x,y,dir){DOK.x=x;DOK.y=y;DOK.dir=dir||1;DOK.pose='stehen';DOK.kn='';DOK.W=null;DOK.modus='steht';DOK.t=3;einblenden(DOK,tippD);setzen(DOK)}
function dokWeg(){if(DOK.fig){ausblenden(DOK);DOK.gesehen=uhr}DOK.modus='';DOK.W=null}
function dokTakt(dt){var N=root.L4NPC,z;if(DOK.modus==='kommt'){DOK.t-=dt;if(DOK.t<=0){stelle(DOK,DOK.vonE||'tuer');einblenden(DOK,tippD);DOK.modus='geht';losZu(DOK,'empfang')}return}
 if(!DOK.fig)return;if(DOK.modus==='geht'){if(gehen(DOK,TEMPO,dt)){DOK.modus='steht';DOK.dir=1;DOK.t=4}return}
 if(DOK.modus==='hin'){if(gehen(DOK,TEMPO*1.35,dt)){DOK.modus='horcht';DOK.dir=1;DOK.pose='schauen';DOK.t=0}return}
 if(DOK.modus==='horcht'){var a=DOK.t;DOK.t+=dt;if(a<1.5&&DOK.t>=1.5)sag('d',DOK.x,DOK.y-90,frisch(TX.besuch.horcht));if(a<5&&DOK.t>=5){DOK.pose='stehen';sag('d',DOK.x,DOK.y-90,frisch(TX.besuch.notiert))}if(DOK.t>=8.5){DOK.modus='ab';losZu(DOK,'treppauf')}return}
 if(DOK.modus==='ab'){if(gehen(DOK,TEMPO*1.35,dt))dokWeg();return}
 DOK.t-=dt;if(DOK.t>0)return;if(DOK.pose!=='stehen'){DOK.pose='stehen';DOK.t=5+rnd()*6;return}
 DOK.pose=rnd()<.5?'hammer':'schauen';DOK.t=2.4;z=N&&N.TX&&N.TX.doktor&&N.TX.doktor.zeilen;var S5=root.L4KHSTUHL;if(z&&rnd()<.5&&!redet()&&!(S5&&S5.fenster()))sag('d',DOK.x,DOK.y-90,frisch(z))}

// ══════ Grom ══════
var LEGS=['feld','shop','assess','hall','wards','reden','kammer','wards','hall','assess','shop','feld'],STR={shop:['tuer','treppab'],assess:['treppauf','treppab'],hall:['treppauf','treppab'],wards:['treppauf','gwart']};
var G=null,GF={wer:'schmied',dir:1,lauf:0,haltung:'stand',verkehrt:false,x:0,fy:0},BESUCHT={tag:-1,n:0,ab:[]},LETZTER=-999,ARTEN=['kammer','splitter','lauscher'];
function schmiede(){return L4.schmiede&&L4.schmiede.grom||null}
function karteOffen(){var S=schmiede(),k=D.querySelector('#ludus4 .l4karte');return!!(S&&S.redet()||k&&!k.hidden&&/^(grom|forge)$/.test(k.dataset.id||'')||root.L4GROM&&root.L4GROM.filmLaeuft())}
function besuch(art){var S=schmiede();if(G||!S||!S.da()||karteOffen())return false;art=art&&TX.besuch[art]?art:ARTEN.filter(function(a){return WANN['besuch-'+a]==null||uhr-WANN['besuch-'+a]>=PAUSE}).sort(function(a,b){return(WANN['besuch-'+a]||-1)-(WANN['besuch-'+b]||-1)})[0];if(!art)return false;
 WANN['besuch-'+art]=uhr;LETZTER=uhr;LOG.push({t:uhr,szene:'besuch-'+art,etage:ETAGE||'feld'});M.besuche++;G={art:art,i:0,u:0,len:0,P:null,f:S.fort(),wackel:-1,merk:{},hin:true,l1:uhr+3,l2:uhr+17};GF.verkehrt=false;GF.lauf=0;strecke();return true}
function laenge(P){var l=0;for(var i=1;i<P.length;i++)l+=Math.hypot(P[i].x-P[i-1].x,P[i].y-P[i-1].y);return l}
function auf(P,d){for(var i=1;i<P.length;i++){var l=Math.hypot(P[i].x-P[i-1].x,P[i].y-P[i-1].y);if(d<=l||i===P.length-1){var u=l?Math.min(1,d/l):1;return{x:P[i-1].x+(P[i].x-P[i-1].x)*u,y:P[i-1].y+(P[i].y-P[i-1].y)*u,dx:P[i].x-P[i-1].x}}d-=l}return{x:P[0].x,y:P[0].y,dx:0}}
function hofweg(){var S=schmiede(),h=L4.schmiede.heiz,t={x:449,y:984};if(G.hin){var a=S.hofweg(G.f.x,G.f.fy);return[{x:G.f.x,y:G.f.fy}].concat(a||[],L4.weg('forge','medicus')||[],[t])}return[t].concat((L4.weg('medicus','forge')||[]),S.hofweg(h.x,h.y).reverse(),[{x:h.x,y:h.y}])}
function strecke(){var e=LEGS[G.i];G.u=0;G.P=null;G.hin=G.i<6;if(e==='feld'){G.P=hofweg();G.len=laenge(G.P)}else if(e==='reden'||e==='kammer')G.P=[]}
function etageVon(){var e=LEGS[G.i];return e==='reden'||e==='kammer'?'wards':e}
function gromTakt(dt){var S=schmiede(),e=LEGS[G.i],hier=etageVon()==='feld'?!K&&L4.laeuft():!!K&&ETAGE===etageVon(),q,W;
 if(e==='feld'){if(!hier){S.zeig(true);G.u+=dt/UNGESEHEN}else{if(S.redet())return;G.u+=GTEMPO*dt/G.len;q=auf(G.P,G.u*G.len);G.f.lauf+=GTEMPO*dt;G.f.haltung='walk';G.f.x=q.x;G.f.y=G.f.fy=q.y;if(Math.abs(q.dx)>1)G.f.dir=q.dx<0?-1:1;S.zeig(true)}
   lehrling();if(G.hin&&G.u>.72)rufen();if(G.u>=1){if(G.hin){S.zeig(false);weiter()}else fertig()}return}
 S.zeig(false);
 if(e==='reden'){redenTakt(dt,hier);return}if(e==='kammer'){kammerTakt(dt,hier);return}
 if(!hier){ausblenden(GR);G.P=null;G.u+=dt/UNGESEHEN}
 else{if(!G.P){W=weg(STR[e][0],e==='wards'&&!G.hin?'ktuer':STR[e][1])||[];G.P=W.map(function(k){return{x:NETZ[k].x,y:NETZ[k].y}});if(!G.hin)G.P.reverse();G.len=laenge(G.P)}
  G.u+=GTEMPO*dt/G.len;q=auf(G.P,G.u*G.len);zeigG(q.x,q.y,Math.abs(q.dx)>1?(q.dx<0?-1:1):GF.dir,'walk');GF.lauf+=GTEMPO*dt;
  if(e==='wards'&&!G.hin&&G.u>.06)einmal('p',function(){var i=einer(function(s){return s.i>11&&s.i<16});if(i<0)i=einer();if(i>=0)sagP(i,frisch(TX.besuch.danach.p))})}
 if(G.hin)rufen();if(G.u>=1)weiter()}
function einmal(k,f){if(G.merk[k])return;G.merk[k]=1;f()}
function weiter(){G.i++;if(LEGS[G.i]!=='reden'&&LEGS[G.i]!=='kammer')ausblenden(GR);strecke()}
function zeigG(x,y,d,h){GR.x=x;GR.y=y;GF.x=x;GF.fy=y;GF.dir=d;GF.haltung=h;einblenden(GR,function(){var t=wahl(TX.grom.zeilen);X.karte('khv-grom','<b>'+esc(TX.grom.name)+'</b><br><span class="leise">'+esc(TX.grom.sub)+'</span><p class="l4schild">“'+esc(t)+'”</p>')});setzen(GR)}
// Vor der Tür: Ausrede und Antwort
function redenTakt(dt,hier){if(hier)zeigG(NETZ.gwart.x,NETZ.gwart.y,1,'stand');else ausblenden(GR);if(V.modus!=='wartet'){rufen();return}G.u+=dt;if(hier){if(!V.fig){stelle(V,'kwart');V.dir=-1;einblenden(V,tippV)}
  if(G.u>.4)einmal('g',function(){sag('g',GR.x,GR.y-74,frisch(TX.besuch[G.art].g),2.8)});if(G.u>3.2)einmal('v',function(){sagV(frisch(TX.besuch[G.art].v),2.8)})}if(G.u>=(hier?6.2:3)){if(V.fig)losZu(V,'ktuer');weiter()}}
// In der Kammer: Tür zu, sie wackelt, die Vase fällt, ein Patient ruft vergeblich. Mehr sieht man nicht
function dauer(){return G.art==='lauscher'?34:G.art==='splitter'?20:26}
function kammerTakt(dt,hier){var t=G.u,T=dauer(),n;G.u+=dt;t=G.u;
 if(t<2.6){V.modus='kammer';if(hier){if(V.fig){if(gehen(V,TEMPO*1.3,dt)){ausblenden(V)}}if(t>.8){n=Math.min(1,(t-.8)/1.7);zeigG(NETZ.gwart.x+(NETZ.ktuer.x-NETZ.gwart.x)*n,NETZ.gwart.y+(NETZ.ktuer.y-NETZ.gwart.y)*n,1,'walk');GF.lauf+=GTEMPO*dt}}else{ausblenden(V);ausblenden(GR)}return}
 if(t<T-1.2){ausblenden(V);ausblenden(GR);if(!ZU){ZU=1;neuMalen('tuer')}if(!hier)return;if(DINGL.tuer)DINGL.tuer.fps=G.wackel>uhr?20:3;
  if(!(G.wackel>uhr)&&t>4&&hs(uhr*2|0,3,71)<.3)G.wackel=uhr+.5+rnd()*.7;
  if(t>5)einmal('t1',function(){tuerSatz()});if(t>9)einmal('vase',function(){VASE=uhr;if(DINGL.vase)DINGL.vase.fps=20;G.wackel=uhr+1});if(t>9.8&&DINGL.vase)DINGL.vase.fps=.2;if(t>12)einmal('ruf',function(){n=einer();if(n>=0)sagP(n,frisch(TX.besuch.rufen))});if(t>15.5)einmal('t2',function(){tuerSatz()});
  if(G.art==='lauscher'&&t>3)einmal('dok',function(){stelle(DOK,'treppauf');einblenden(DOK,tippD);DOK.modus='hin';losZu(DOK,'gwart')});
  if(G.art!=='lauscher'&&t>18.5)einmal('kom',function(){n=einer();if(n>=0)sagP(n,frisch(TX.besuch.kommentar))});return}
 if(ZU){ZU=0;neuMalen('tuer')}if(DINGL.tuer)DINGL.tuer.fps=.2;if(t<T)return;
 GF.verkehrt=true;G.f.verkehrt=true;if(hier){stelle(V,'ktuer');V.dir=1;einblenden(V,tippV);V.modus='frei';V.sz='danach';V.st=null;V.Q=[{g:'kwart'},{g:'glocken'},{t:3.4,pose:'winken',an:function(){sagV(frisch(TX.besuch.danach.v))}}]}
 else if(K){V.modus='weg';V.t=6+rnd()*4;V.vonE='treppauf'}else V.modus='drin';weiter()}
function tuerSatz(){sag('t',1190,60,frisch(TX.besuch.tuer),2.4)}
// Allein in der Schmiede
function lehrling(){var S=schmiede(),l=S.lehrling&&S.lehrling();if(!l||K||!L4.zeige||!L4.laeuft())return;if(G.l1&&uhr>G.l1){G.l1=0;ruf(l,frisch(TX.lehrling.allein))}else if(G.l2&&uhr>G.l2){G.l2=uhr+20;ruf(l,frisch(TX.lehrling.allein))}
 if(!G.hin&&V.modus==='drin'&&G.u>.12){var n=N4();if(n)n.haus('valeria',false);V.modus='feld'}}
function ruf(p,t){if(t)L4.zeige({x:p.x,y:p.fy-72},t,{ms:3600,wer:L4.sprecher&&L4.sprecher(p,function(){return{x:p.x,y:p.fy-72}})})      /* SPR3c */}
function fertig(){var S=schmiede(),f=G.f,h=L4.schmiede.heiz,l=S.lehrling();f.x=h.x;f.y=f.fy=h.y;f.lauf=0;S.daheim();if(!K&&L4.laeuft()&&L4.zeige){ruf(f,frisch(TX.besuch.zurueck));setTimeout(function(){if(!K&&L4.laeuft())ruf(l,frisch(TX.lehrling.erwischt))},2600)}
 if(V.modus==='drin'){var n=N4();if(n)n.haus('valeria',false,!L4.laeuft());V.modus='feld'}G=null;LETZTER=uhr;VASE_NEU=uhr+60}
var VASE_NEU=0;
// Wann: je Spieltag ein bis drei Stunden aus Weltsaat und Tag. Verpasste zählen zusammen als einer
function zeit(){if(PROBE&&PROBE.zeit)return PROBE.zeit();var S=root.AT3SPIEL,k=S&&S.kern&&S.kern(),z=k&&k.zustand;return z&&z.tick>=0?z.tick:null}
function stunden(tag){var sd=root.AT3SPIEL&&root.AT3SPIEL.glad&&root.AT3SPIEL.glad.wseed|0||0,n=1+Math.min(2,hs(tag,sd%9973,61)*3|0),L=[];for(var i=0;i<n;i++)L.push(8+(i+.15+hs(tag,i,sd%997+5)*.6)*11/n);return L}
function besuchPruefen(){var z=zeit();if(z==null||G||PAUS)return;var t=Math.floor(z/TAG),h=z%TAG/STUNDE;if(BESUCHT.tag!==t){BESUCHT={tag:t,n:0,ab:stunden(t)}}if(!BESUCHT.ab.length||h<BESUCHT.ab[0]||h>21||uhr<20||uhr-LETZTER<100)return;if(besuch()){while(BESUCHT.ab.length&&BESUCHT.ab[0]<=h)BESUCHT.ab.shift();BESUCHT.n++}}

// ══════ Takt ══════ unten im Takt der Karte, oben nur während eines Besuchs je Bild
var pruef=0;
function filmAn(){var F=root.L4KHINTRO;return!!(F&&F.laeuft&&F.laeuft())}      // Vorstellung des Doktors (KH10): eigene Darsteller, darum ruht hier alles
function pause(an,film){an=!!an;if(an===PAUS)return;PAUS=an;FILM=an&&!!film;if(!K)return;if(an){zutatWeg();ausblenden(V);ausblenden(DOK);ausblenden(GR);blasenWeg();BL=[];fremd(false);if(root.L4KHTISCH)root.L4KHTISCH.leute(false)}
 else{if(root.L4KHTISCH)root.L4KHTISCH.leute(true);abbau();V.gesehen=DOK.gesehen=-99;aufbau2()}}
var FILM=false;
function takt(dt){if(K||PAUS){var f=filmAn();if(f&&!PAUS)pause(true,true);else if(!f&&PAUS&&FILM)pause(false)}if(PAUS)return;var t0=performance.now();uhr+=dt;pruef-=dt;if(pruef<=0){pruef=1;besuchPruefen();if(VASE&&!G&&uhr>VASE_NEU&&K&&fernVon(1136)){VASE=0;neuMalen('vase')}if(LOG.length>4000)LOG.splice(0,2000);if(TAUSCH.length>2000)TAUSCH.splice(0,1000)}
 if(G)gromTakt(dt);valTakt(dt);if(K){dokTakt(dt);blasenTakt();if(ZU_&&uhr>ZU_.bis)zutatWeg()}M.takt+=(performance.now()-t0-M.takt)*.02}
function fernVon(x){return Math.abs(V.x-x)>150||!V.fig}
var raf=0,letzt=0;
function oben(ts){raf=0;if(K){letzt=0;return}if(!L4.laeuft()){letzt=0;root.setTimeout(planen,500);return}var dt=letzt?Math.min(1.2,(ts-letzt)/1000):0;letzt=ts;takt(G?Math.min(.1,dt):dt);if(G||V.modus==='ruf')planen();else root.setTimeout(planen,900)}
function planen(){if(!raf&&!K&&root.requestAnimationFrame)raf=root.requestAnimationFrame(oben)}

// ══════ Etage auf und zu ══════
function aufbau(k){LAUF++;var id=X.etage(),neu=!K,von=ETAGE;K=k;ETAGE=id;V.fig=DOK.fig=GR.fig=null;ZU_=null;DINGL={};netzAn(id);if(!PAUS&&filmAn()){PAUS=FILM=true}if(!PAUS)blasenAn();if(/^wards/.test(id)){dingeAn();ZU=G&&id==='wards'&&LEGS[G.i]==='kammer'&&G.u>2.6&&G.u<dauer()-1.2?1:0}if(G)G.P=LEGS[G.i]==='feld'?G.P:null;
 V.W=null;V.st=null;V.Q=[];V.sz='';V.warte=0;V.n=0;if(PAUS){fremd(false);if(id==='hall'&&root.L4KHTISCH)root.L4KHTISCH.leute(false);U.takt(takt);return}
 if(neu&&V.modus==='feld')V.gesehen=uhr;var frischGesehen=uhr-V.gesehen<5,b=V.modus==='ruf'||V.modus==='wartet'||V.modus==='kammer';fremd(false);
 if(b){if(id==='wards'&&V.modus==='wartet'){stelle(V,'kwart');V.dir=-1;einblenden(V,tippV)}}
 else if(neu&&frischGesehen){V.modus='weg';V.t=1.6;V.vonE=id==='shop'?'tuer':'treppauf'}
 else if(frischGesehen){V.modus='weg';V.t=2.5+rnd()*2;V.vonE=X.nr(von)<X.nr(id)?'treppauf':'treppab';if(!NETZ[V.vonE])V.vonE='treppauf'}
 else if(heimat()){V.modus='frei';heim()}
 else{V.modus='frei';stelle(V,id==='shop'?'stuhl':wahl(['m1','l1','r1','sr','w1']));einblenden(V,tippV)}
 // Doktor: oben am Tresen; im Saal am Tisch, auch wenn sie nicht dort ist; sonst nirgends
 DOK.modus='';if(id==='shop'){if(neu||uhr-DOK.gesehen<5){DOK.modus='kommt';DOK.t=neu?4:3;DOK.vonE=neu?'tuer':'treppab'}else dokAn(NETZ.empfang.x,NETZ.empfang.y,1)}
 U.takt(takt);planen()}
function abbau(){if(V.fig||V.modus==='heim')V.gesehen=uhr;if(DOK.fig||ETAGE==='hall')DOK.gesehen=uhr;if(V.modus==='zurkammer'){V.modus='ruf';V.t=3}else if(V.modus==='ruf'&&V.t>90)V.t=5;K=null;TV=null;V.fig=DOK.fig=GR.fig=null;BL.forEach(function(b){if(b.h)stumm(b)});BL=[];DINGL={};ZU_=null}
root.addEventListener('ludus4u:zu',function(e){if(!e.detail||e.detail.id!=='krankenhaus'||!K)return;abbau();ETAGE='';var n=N4();LAUF++;
 if(n){n.haus('medicus',true,true);n.haus('valeria',true,true);var l=LAUF;root.setTimeout(function(){if(l===LAUF)n.haus('medicus',false)},2500);root.setTimeout(function(){if(l!==LAUF)return;if(!G&&V.modus!=='ruf'){n.haus('valeria',false);V.modus='feld'}},5000)}
 if(V.modus!=='ruf'&&V.modus!=='wartet'&&V.modus!=='kammer')V.modus='drin';if(PAUS&&FILM){PAUS=FILM=false;if(root.L4KHTISCH)root.L4KHTISCH.leute(true)}letzt=0;planen()});
root.addEventListener('ludus4u:auf',function(e){if(e.detail&&e.detail.id==='krankenhaus'){var n=N4();LAUF++;if(n){n.haus('medicus',true,true);n.haus('valeria',true,true)}}});
root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{};if(d.karte!=='krankenhaus'||!K||!TX)return;if(d.id==='kh-kammer'&&ZU){if(e.preventDefault)e.preventDefault();kammerKarte('')}});
function kammerKarte(z){X.karte('khv-kammer','<b>'+esc(TX.kammer.name)+'</b><p class="leise">'+esc(TX.kammer.sub)+'</p>'+(z?'<p class="l4schild">'+esc(z)+'</p>':''),[[TX.kammer.knopf,function(){if(G)G.wackel=uhr+.6;kammerKarte(wahl(TX.klopfen))}]])}
function an(id){X.anmelden(id,function(k){if(K&&K!==k)abbau();aufbau(k)})}

root.L4KHVALERIA={SZENEN:SZENEN,PAUSE:PAUSE,mess:M,log:LOG,tausch:TAUSCH,besuch:besuch,stunden:stunden,szene:function(id){var a=/^wards/.test(ETAGE)?'wards':ETAGE,Q;if(!K||!SZENEN[id]||!SZENEN[id][a]||!(Q=SZENEN[id][a]()))return false;if(V.modus==='heim')losVonHeim();if(!V.fig)kommt('treppauf');V.modus='frei';zutatWeg();spiele(id,Q);return true},
 pause:function(an){pause(an)},
 probe:function(o){PROBE=o||null;BESUCHT.tag=-1;wettNeu()},netz:function(){return NETZ},_vor:function(s,dt){dt=dt||1/30;for(var i=0;i<s/dt;i++)takt(dt)},_alles:function(){WANN={};SATZ={}},texte:function(){return TX},
 stand:function(){return{uhr:uhr,etage:ETAGE,v:{modus:V.modus,sz:V.sz||'',x:V.x,y:V.y,da:!!V.fig,trag:V.st&&V.st.trag||''},d:{modus:DOK.modus,x:DOK.x,y:DOK.y,da:!!DOK.fig},g:G?{art:G.art,i:G.i,leg:LEGS[G.i],u:G.u,x:GR.x,y:GR.y,da:!!GR.fig,verkehrt:GF.verkehrt}:null,zu:!!ZU,blasen:BL.filter(function(b){return b.r.w}).length,glocken:GL,kissen:KI,wett:WETT.slice(),vase:!!VASE}},
 bereit:Promise.all([root.fetch(BASIS+'../../sprache/kh-valeria-en.json'+(V0?'?v='+V0:'')).then(function(r){if(!r.ok)throw new Error('kh-valeria-en.json '+r.status);return r.json()}),X.bereit]).then(function(j){TX=j[0];['shop','assess','hall','wards'].forEach(an);planen()}).catch(function(e){if(root.console)console.warn('KH9a:',e)})};
function blasenWeg(){BL.forEach(function(b){if(b.h)stumm(b)});BLALT.forEach(function(b){b.c.width=0});['khv-blase-0','khv-blase-1'].forEach(function(i){var k=X.instanz();if(k)k.entferne(i)})}
function aufbau2(){var k=X.instanz();if(!k)return;var t=U.takt;U.takt=function(){};try{aufbau(k)}finally{U.takt=t}}
})(typeof self!=='undefined'?self:this);
