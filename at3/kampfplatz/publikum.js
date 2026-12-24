// WAS DIE DATEI TUT: Publikum der Kampfplätze als Spielfiguren (KP7, KAMPFPLATZ_FAHRPLAN.md): Zuschauer mit Köpfen, Haaren, Bärten, Kleidern und Umrandung der Kämpfer statt der Klötzchen aus 1.0.
// Gemalt wird mit dem Figurenzeichner aus 1.0 (arena.js drawGladiator); kampfplatz.js setzt dafür kleine Anschlüsse in den Text von arena.js ein (STELLEN7). Verhalten aus 1.0: crowdPose und crowdContext, unverändert.
// Drei Schritte: (1) Hauptkern malt jede Figur einmal, ein bis zwei je Häppchen, und schickt Streifen an den Publikumskern. (2) Der Kern schneidet sie zu und legt sie auf einen Bildbogen (fein) und einen halb so großen (weit weg).
// (3) Danach nur noch Kopieren: Der Kern legt die Zuschauer des sichtbaren Ausschnitts in ein Bild, 1 Bildpunkt je Feldpunkt. Ruhiger Kampf: ein Standbild, neu nur, wenn die Kamera hinausläuft. Bis alles fertig ist, stehen die alten Zuschauer da.
// Spielregeln: keine Wirkung. Aussehen und Plätze fest aus dem Seed; die Würfel von 1.0 (M.s.rng) werden nach dem Anlegen der Vorlage zurückgestellt. Zahlen sind Vorschläge (Regel 11). Notausschalter ?kp7=0.
(function(G){
'use strict';
var KERN=typeof G.importScripts==='function'&&typeof G.document==='undefined',TAU=Math.PI*2;
var BREIT=2080,HOCH=1940,OBEN=260,RAND=96,NAH=36,NAHT=40,DECKEL=1.2e6;      // Bildgröße der Kulisse; Rand um den Ausschnitt (ruhig; lebend NAH wie 1.0, denn ein kleines Bild kopiert sich billiger); größtes feines Bild in Punkten (4,8 MB), darüber die halbe Fassung
var ZB=112,ZH=150,ZX=46,ZY=138,JE=4;                         // Malzelle in Feldpunkten, Füße bei (ZX,ZY), Zellen je Streifen
var KOERPER=1.14;                                            // so groß malt 1.0 einen Kämpfer von 180 cm (drawGladiator)
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function hs(x,y,s){return mix(Math.imul(x|0,0x27d4eb2d)^Math.imul(y|0,0x165667b1)^Math.imul((s|0)+1,0x9e3779b9))/4294967296}

// ── Wer zuschaut: 20 Neutrale, je 6 Anhänger. Stände, Farben, Größen und Gewichte wie die Besucher aus 2.0 (at3/figurbild.js STAND) ──
var STAND=[{n:'Bauer',tuch:['#8a6f4a','#7a7446','#6f5a3c','#93805a','#5f6a44'],h:[160,182],w:[62,92]},{n:'Bauerntölpel',tuch:['#9a7d4f','#6d6a3a','#84603e'],h:[156,176],w:[95,128]},{n:'Tagelöhner',tuch:['#77705f','#665a4a','#8a8370'],h:[162,186],w:[58,78]},
 {n:'Handwerker',tuch:['#7d8a8c','#a08a52','#6a7f5e','#8c6f5a'],h:[164,188],w:[70,100]},{n:'Händler',tuch:['#3f6f8f','#c27a2e','#4f8a6a','#b0553a'],h:[162,186],w:[78,118]},{n:'Bürger',tuch:['#c9b99a','#b8a27c','#d8cdb4','#a9b0a0'],h:[164,190],w:[66,96]},{n:'Edelmann',tuch:['#f1ead8','#7a3f8c','#a32f2a','#e8dcc0','#5a3a8a'],h:[172,190],w:[66,94]}];
var WER=[0,1,3,5,2,4,6,0,1,5,3,2,4,0,6,3,1,5,2,4],TEAM=[['#3f6fa8','#5a86c0','#35609a'],['#a8473f','#c0605a','#96392f']],NEUTRAL=20,FANS=6,LEUTE=NEUTRAL+2*FANS;
// Kopfbedeckungen der alten Zuschauer (Kopftuch, Strohhut, Lorbeer), sonst nichts Neues am Körper
var HUT=['','stroh','','','tuch','','','','stroh','','tuch','','','stroh','lorbeer','','tuch','','',''];
function leute(M,seed){var f=besetzung(M,seed),A=[];for(var i=0;i<LEUTE;i++)A.push(f(i));return A}
// Vorlage einmal würfeln (Würfelstand zurück), jede Person erst anlegen, wenn sie gemalt wird: hält die Häppchen klein
function besetzung(M,seed){var rng=M.s.rng,v;try{v=JSON.parse(JSON.stringify(M.makeGladiator(0)))}finally{M.s.rng=rng}
 v.equipment={weapon:null,secondary:null,shield:null,armor:{}};delete v.enemyGear;v.scars=[];v.zuschauer=true;v.fame=v.highest=0;v.fatigue=0;v.blood=100;
 v=JSON.stringify(v);return function(i){var fan=i<NEUTRAL?-1:i<NEUTRAL+FANS?0:1,st=STAND[fan<0?WER[i]:[0,3,1,5,2,4][(i-NEUTRAL)%FANS]],r=function(k){return hs(i,k,seed^0x4b37)},g=JSON.parse(v);
  g.id='kp7-'+seed+'-'+i;delete g.appearance;g.origin=['Gallien','Italien','Numidien','Griechenland','Dakien','Nubien','Hispanien'][Math.floor(r(1)*7)];
  if(M.ensureIdentity)M.ensureIdentity(g);var a=g.appearance;a.style=(i*5+(seed%12))%12;if(a.style===5)a.style=6;if(a.style===8||a.style===4)a.style=r(8)<.5?a.style:1;a.beard=(i*3+(seed>>>4)%8)%8;     // kein Irokese im Bauernvolk, Frisuren gleichmäßig verteilt
  var S=M.skinPalette&&M.skinPalette[(i*3+(seed>>>7))%M.skinPalette.length],Q=M.hairPalette&&M.hairPalette[(i*7+(seed>>>9))%M.hairPalette.length];if(S){a.skin=S[0];a.shade=S[1]}if(Q)a.hair=Q;
  g.age=Math.round(18+r(2)*50);g.height=Math.round(st.h[0]+r(3)*(st.h[1]-st.h[0]));g.weight=Math.round(st.w[0]+r(4)*(st.w[1]-st.w[0]));g.fat=st.n==='Bauerntölpel'?25+r(5)*8:st.n==='Händler'?20+r(5)*8:11+r(5)*8;
  g.stats.strength=18+r(6)*28;g.stats.morale=80;g.potential=Math.round((st.n==='Edelmann'?70:st.n==='Bauerntölpel'?18:42)+r(7)*22);a.cloth=fan<0?st.tuch[Math.floor(r(9)*st.tuch.length)]:TEAM[fan][i%3];
  if(i%4===2&&st.n!=='Bauerntölpel'){g.sex='female';a.beard=0;a.style=[2,3,11,8][(i>>2)%4];a.silhouette=1;g.height=Math.round(g.height*.95)}
  return{g:g,fan:fan,hut:fan<0?HUT[i]:'',edel:st.n==='Edelmann'}}}

// ── Haltungen in Figurenmaß (Blick nach rechts; Schultern bei −49, Armlänge 27 wie in 1.0): m vordere Hand, o hintere, vor Vorlage, st steht auf ──
var HALT={sit:{m:[13,-26],o:[-9,-25],mi:'focused',ruhe:1},lean:{m:[16,-28],o:[4,-27],vor:7,mi:'happy',ruhe:1},clapO:{m:[21,-49],o:[4,-47],mi:'happy',ruhe:1,vorn:1},clapC:{m:[14,-53],o:[11,-52],mi:'happy',ruhe:1,vorn:1},
 up1:{m:[24,-68],o:[-21,-68],mi:'shout'},up2:{m:[14,-77],o:[-12,-77],mi:'laugh'},fistU:{m:[17,-76],o:[-13,-30],mi:'shout'},fistD:{m:[24,-61],o:[-13,-30],mi:'shout'},
 booU:{m:[23,-57],o:[-11,-27],mi:'angry',ruhe:1,daumen:1},booD:{m:[24,-50],o:[-11,-27],mi:'angry',ruhe:1,daumen:1},thumb:{m:[22,-64],o:[-11,-27],mi:'happy',ruhe:1,daumen:-1},head:{m:[9,-70],o:[-7,-70],mi:'fear',ruhe:1},
 flagA:{m:[20,-56],o:[-13,-30],mi:'shout',fahne:1},flagB:{m:[20,-59],o:[-13,-30],mi:'shout',fahne:2}};
var VORN=['sit','lean','clapO','clapC','up1','up2','fistU','booU','thumb','head'],RUECK=['sit','clapO','clapC','up1','up2','fistU','head'];
// Was kein eigenes Bild hat, nimmt ein vorhandenes; Faust und Daumen gehen im Takt 3 Punkte auf und ab (NICK) statt mit zwei Bildern
var STATT={sway:'sit',wave:'up2',fistD:'fistU',booD:'booU'},STATT_F={sway:'sit',wave:'up2',lean:'sit',fistD:'fistU',booU:'fistU',booD:'fistU',thumb:'fistU'},STATT_R={sway:'sit',wave:'up2',lean:'sit',fistD:'fistU',booU:'fistU',booD:'fistU',thumb:'fistU'},NICK={fistD:3,booD:3};
// Zonen: Ansicht, Größe, Besetzung. Vorne wie ein Kämpfer, Seiten 90 %, hinten 80 %, oberste Ränge 72 %
var ZONE=[{r:1,k:1,wer:[0,1,2,3,4,5,8,9,10,12,13,14,17],fan:[0,1]},{r:0,k:.9,wer:[4,7,8,11,12,14,15,17,19],fan:[0,3,4,5]},{r:0,k:.8,wer:[0,2,3,5,6,8,10,13,15,16,18],ohne:{lean:1,thumb:1}},{r:0,k:.72,wer:[1,4,7,9,11,14,17,18],ohne:{lean:1,thumb:1,booU:1}}];
function anhaenger(f,j){return NEUTRAL+f*FANS+j}
function liste(benutzt){var L=[];ZONE.forEach(function(Z,z){var W=Z.wer.slice();if(Z.fan)[0,1].forEach(function(f){Z.fan.forEach(function(j){W.push(anhaenger(f,j))})});
  W.forEach(function(w){(Z.r?RUECK:VORN).concat(w>=NEUTRAL&&(w-NEUTRAL)%FANS===Z.fan[0]?['flagA','flagB']:[]).forEach(function(h){if(Z.ohne&&Z.ohne[h]||w>=NEUTRAL&&h==='lean')return;var k=z+'|'+w+'|'+h;if(!benutzt||benutzt[z+'|'+w])L.push({k:k,z:z,w:w,h:h})})})});return L}
// Anschlüsse im Figurenzeichner (Text: kampfplatz.js STELLEN7), wirken nur bei Figuren mit a.publ
function bein(a,side,hip,foot,knee){var P=a.publ,r=side==='r';if(!P.sitz){foot.x=hip.x+(r?2:-2);return}
 if(P.rueck){knee.x=hip.x+(r?3:-3);knee.y=-20;foot.x=hip.x+(r?2:-2);foot.y=-P.tief;return}
 knee.x=hip.x+(r?12:10);knee.y=-26+(r?1:-1);foot.x=hip.x+(r?11:8);foot.y=-P.tief}
function deko(a,D){var P=a.publ,R=D.rect,h=D.head,x,y;if(D.layer!=='front')return;
 if(P.hut==='stroh'){R(h.x-13,h.y-7,27,4,'#33372b');R(h.x-12,h.y-7,25,3,'#c9a24e');R(h.x-12,h.y-5,25,1,'#94702f');R(h.x-7,h.y-13,15,7,'#33372b');R(h.x-6,h.y-12,13,5,'#d8b661');R(h.x-6,h.y-8,13,2,'#7a4a2c');R(h.x-4,h.y-11,4,1,'#eed48a')}
 else if(P.hut==='tuch'){var c=P.tuch;R(h.x-9,h.y-11,18,7,'#33372b');R(h.x-8,h.y-10,16,6,c);R(h.x-6,h.y-9,7,1,'#ffffff44');if(D.back){R(h.x-8,h.y-5,16,14,c);R(h.x-3,h.y-3,1,11,'#00000033');R(h.x-3,h.y+8,7,6,c)}else{R(h.x-10,h.y-5,4,14,'#33372b');R(h.x-9,h.y-5,3,13,c);R(h.x-8,h.y-5,16,1,'#00000033')}}
 else if(P.hut==='lorbeer'){R(h.x-8,h.y-6,16,2,'#4d6a34');for(x=-8;x<8;x+=3)R(h.x+x,h.y-7+(x&1),2,2,'#7f9c4c')}
 var m=D.mainHand;if(m&&P.daumen){y=P.daumen>0?m.y+3:m.y-6;R(m.x-2,y,4,4,'#29332d');R(m.x-1,y,2,3,a.g.appearance.skin)}
 if(m&&P.fahne){var F=TEAM[P.fan<0?0:P.fan],u=P.fahne===2?2:0;R(m.x-2,m.y-50,4,62,'#33291c');R(m.x-1,m.y-49,2,60,'#8a673f');R(m.x-2,m.y-3,5,5,'#29332d');R(m.x-1,m.y-2,3,3,a.g.appearance.skin);
  for(x=0;x<26;x+=2){y=m.y-48+Math.round(Math.sin(x/5+u*1.6)*2);R(m.x+2+x,y-1,2,20,'#2a2622');R(m.x+2+x,y,2,18,x>20?F[1]:F[0]);R(m.x+2+x,y+7,2,4,'#e2d3a4')}R(m.x+28,m.y-49,1,20,'#2a2622')}}
function arme(a,m,o,head){var H=a.publ.H;m.x=H.m[0];m.y=H.m[1];o.x=H.o[0];o.y=H.o[1];if(H.vor){m.x+=2;head.y+=1.5}if(a.publ.h==='head')head.y+=2}
function akteur(P,e,steht){var H=HALT[e.h],Z=ZONE[e.z],sitz=!steht&&!!H.ruhe,ruhe=e.h==='sit'&&e.w%3===1?'happy':H.mi;
 return{g:P.g,x:0,y:0,z:0,a:Z.r?-Math.PI/2+.001:0,state:'idle',team:0,energy:100,ammo:0,phase:0,moveSpeed:0,index:0,baseX:0,baseY:0,seed:1,armFront:H.vorn?1:0,
  publ:{H:H,h:e.h,miene:ruhe,sitz:sitz,tief:sitz?13:0,rueck:Z.r,vor:H.vor||0,hut:P.hut,tuch:P.g.appearance.cloth,daumen:H.daumen,fahne:H.fahne,fan:P.fan}}}
// Edle tragen den Umhang aus 1.0
function umhang(P){return P.edel&&{tier:9,length:26,color:P.g.appearance.style%2?'#6a3a72':'#7c2f2b',trim:'#c9a85e',pattern:0,name:''}}

// Niemand steht im anderen: wer einem schon Stehenden zu nahe käme, fällt weg
function luft(L){var A=[];L.forEach(function(p){for(var i=A.length-1;i>=0&&p.y-A[i].y<8;i--)if(Math.abs(p.x-A[i].x)<(p.back?14:12)&&Math.abs(p.x-A[i].x)*.6+(p.y-A[i].y)<10)return;A.push(p)});return A}

// ── Hauptkern ──
// o: {M, w (Auftrag des Kampfplatzes), plaetze (für Figuren gesetzt), besetzen, steht, url} → Regler; .bereit wird wahr, wenn alles vorgezeichnet ist
function starte(o){var M=o.M,w=o.w,R={bereit:false,ms:0,groesste:0,n:0,liste:luft(o.besetzen(o.plaetze,w))},W=null,aus=false,url=null,bild=null,busy=0,fertig=null,takt=-1,vis=300,gross=null,warte={},nr=0;
 function ab(t){if(t)console.warn('Publikum:',t);if(!aus){aus=true;frei()}}
 function frei(){aus=true;R.bereit=false;if(W){W.terminate();W=null}if(url){URL.revokeObjectURL(url);url=null}if(bild){bild.bmp.close();bild=null}if(gross){gross.width=1;gross=null}warte={};if(fertig)fertig(false)}
 R.frei=frei;R.mb=function(){return bild?bild.bmp.width*bild.bmp.height*4/1048576:0};
 R.fertig=new Promise(function(g){fertig=g});
 if(!M.publMalen||!M.publQuelle||!R.liste.length){fertig(false);return R}
 try{url=URL.createObjectURL(new Blob(['"use strict";const TAU=Math.PI*2;\n'+M.publQuelle()+'\nself.PUBL_HALTUNG=crowdPose;importScripts('+JSON.stringify(o.url)+');'],{type:'text/javascript'}));W=new Worker(url)}catch(e){ab(e);fertig(false);return R}
 W.onerror=function(e){ab(e.message);fertig(false)};
 W.onmessage=function(e){var m=e.data;if(aus){if(m.bmp)m.bmp.close();return}
  if(m.fehler){ab(m.fehler);fertig(false);return}
  if(m.brauche){male(m.brauche);return}
  if(m.fertig){R.bogenMB=m.mb;R.figuren=m.n;R.boegen=m.boegen;hol(null,true,true).then(function(b){if(aus){b.close();return}R.grob(b);b.close();R.bereit=true;if(M.publAltFrei)M.publAltFrei();fertig(true)});return}
  if(warte[m.nr]){var f=warte[m.nr],q=m.halb?2:1,C=new OffscreenCanvas(m.b/q,m.h/q);delete warte[m.nr];C.getContext('2d').drawImage(m.bmp,(m.r[0]-m.x)/q,(m.r[1]-m.y)/q);m.bmp.close();f(C.transferToImageBitmap());return}
  busy=0;vis=m.vis;if(m.ruhig&&!m.halb&&R.unter){var c=new OffscreenCanvas(m.b,m.h),g=c.getContext('2d',{alpha:false});g.imageSmoothingEnabled=false;R.unter(g,m.x,m.y,m.b,m.h);g.drawImage(m.bmp,m.r[0]-m.x,m.r[1]-m.y);m.bmp.close();m.bmp=c.transferToImageBitmap();m.r=[m.x,m.y,m.b,m.h];m.voll=1}
  if(bild)bild.bmp.close();bild=m};
 // auf Bestellung ein Bild (halbe Fassung der ganzen Arena, Prüfbilder); a = [x,y,b,h] in Feldpunkten oder null
 function hol(a,halb,ruhig,C){return new Promise(function(g){warte[++nr]=g;W.postMessage({bild:1,nr:nr,a:a,halb:halb,ruhig:ruhig,C:C||null})})}
 R.hol=hol;R.grob=function(){};
 // Malen in Häppchen: mindestens eine Figur, höchstens rund 2 ms, im Leerlauf des Browsers bis 5 ms
 function male(L){var A=[],neu,v0=performance.now();try{neu=besetzung(M,w.seed);R.vorlage=performance.now()-v0}catch(e){ab(e);fertig(false);return}
  gross=new OffscreenCanvas(ZB*JE,ZH);var g=gross.getContext('2d'),i=0,z=[],nutzen=typeof requestIdleCallback==='function'?function(f){requestIdleCallback(f,{timeout:25})}:function(f){setTimeout(f,12)};
  function happen(D){if(aus)return;var frei=D&&D.timeRemaining?function(){return D.timeRemaining()>3}:function(){return false},t0=performance.now(),t;try{do{var e=L[i],P=A[e.w]||(A[e.w]=neu(e.w)),n=z.length,s=ZONE[e.z].k;g.save();g.beginPath();g.rect(n*ZB,0,ZB,!o.steht&&ZONE[e.z].r&&HALT[e.h].ruhe?ZY-3:ZH);g.clip();g.translate(n*ZB+ZX,ZY);g.scale(s,s);g.imageSmoothingEnabled=false;
    M.publMalen(g,akteur(P,e,o.steht),{bein:bein,arme:arme,deko:deko,mantel:umhang(P)});g.restore();z.push(e.k);i++;
    if(z.length===JE||i===L.length){var b=gross.transferToImageBitmap();W.postMessage({streifen:b,k:z},[b]);z=[]}t=performance.now()-t0}while(i<L.length&&(t<1.2||t<5&&frei()))}catch(x){ab(x&&x.stack||x);fertig(false);return}
   R.ms+=t;R.groesste=Math.max(R.groesste,t);R.n++;if(i<L.length)nutzen(happen);else{gross.width=1;gross=null;W.postMessage({ende:1})}}
  nutzen(happen)}
 W.postMessage({leute:R.liste,seed:w.seed,steht:!!o.steht});
 function deckt(b,v){return b.x<=Math.max(0,v[0])&&b.y<=Math.max(-OBEN,v[1])&&b.x+b.b>=Math.min(BREIT,v[2])&&b.y+b.h>=Math.min(HOCH-OBEN,v[3])}
 function male1(c,b,r){c.drawImage(b,r[0]/2,r[1]/2,r[2]/2,r[3]/2)}
 // Ausschnitt mit Rand; zu groß (Rechner, weit offen): ohne Rand, sonst null = halbe Fassung; 0 = nichts zu sehen
 function ausschnitt(v,rand){for(var q=rand;q>=0;q-=rand){var x0=Math.max(0,Math.floor(v[0]-q)),y0=Math.max(-OBEN,Math.floor(v[1]-q)),x1=Math.min(BREIT,Math.ceil(v[2]+q)),y1=Math.min(HOCH-OBEN,Math.ceil(v[3]+q));if(x1<=x0||y1<=y0)return 0;if((x1-x0)*(y1-y0)<=DECKEL)return[x0,y0,x1-x0,y1-y0]}return null}
 function schicke(a,ruhig){if(busy&&performance.now()-busy<3000)return;busy=performance.now();W.postMessage({bild:1,a:a,halb:!a,ruhig:ruhig,C:ruhig?null:M.publLage()})}
 function bestelle(v,ruhig){var a=ausschnitt(v,RAND);if(a&&deckt({x:a[0],y:a[1],b:a[2],h:a[3]},[v[0]-RAND,v[1]-RAND,v[2]+RAND,v[3]+RAND]))schicke(a,ruhig)}      // ohne Rand (großes Fenster) brächte ein neues Bild nichts
 // Ruhiger Kampf von nah: ein deckendes Bild aus Boden und Zuschauern (einmal zusammengelegt, danach nur kopiert). Kommt die Kamera seinem Rand nahe, wird das nächste rechtzeitig bestellt
 R.standbild=function(c,v){if(R.pruef||!v||!bild||!bild.voll||!deckt(bild,v))return false;if(!deckt(bild,[v[0]-NAHT,v[1]-NAHT,v[2]+NAHT,v[3]+NAHT]))bestelle(v,true);male1(c,bild.bmp,bild.r);return true};
 // Zuschauer ins Bild c legen (auf 1040 × 720 je Feld gestellt), v = Ausschnitt in Feldpunkten. false: noch nichts Passendes da, der Aufrufer nimmt die halbe Fassung
 R.zeichne=function(c,v,ruhig,fein){if(R.pruef){c.drawImage(R.pruef,0,-OBEN/2,1040,970);return true}
  if(!v)v=[0,-OBEN,BREIT,HOCH-OBEN];var a=fein?ausschnitt(v,ruhig?RAND:NAH):null;if(a===0)return true;
  var halb=!a,da=bild&&bild.halb===halb&&(halb||deckt(bild,v)),neu;
  if(ruhig)neu=!da||!bild.ruhig;
  else{var k=Math.max(2,Math.min(8,4200/Math.max(1,vis))),t=Math.floor(performance.now()/1000*k);neu=t!==takt||!da;if(neu&&!busy)takt=t}      // Haushalt wie 1.0: höchstens rund 4200 Bildchen je Sekunde
  if(neu)schicke(a,ruhig);
  if(!da)return false;
  male1(c,bild.bmp,bild.r);return true};
 R.leeren=function(){if(bild&&!busy){bild.bmp.close();bild=null}};
 return R}

// ── Publikumskern ──
function kern(){var L=[],S=new Map(),roh=[],B=null,BK=null,seed=1,steht=false,c=null,g=null,ck=null,gk=null,zs=null,zg=null;
 function ruheLage(){return{now:100+seed%997,E:.3,vote:null,end:false,ev:null,chant:null,wave:null,ax:null,ay:null}}
 // Fahne nur, wo sie nicht übers Kampffeld ragt
 function imFeld(p){var s=p.fan?-1:1,x=(p.X+s*62-1040)/930,y=(p.Y-60-784)/542,u=(p.X-1040)/930,v=(p.Y-90-784)/542;return x*x+y*y<1||u*u+v*v<1}
 // Wer sitzt wo: Zone nach Ort und Ansicht, dieselbe Person nie nah beieinander
 function verteile(){var voll={};L.forEach(function(p,n){p.X=Math.round(p.x*2);p.Y=Math.round(p.y*2);if(p.flag&&imFeld(p))p.flag=false;p.z=p.back?0:p.fan>=0||p.Y>430?1:p.k7>=1||p.Y<-40?3:2;var Z=ZONE[p.z],W=p.fan>=0?(p.flag?Z.fan.slice(0,1):Z.fan).map(function(j){return anhaenger(p.fan,j)}):Z.wer,best=null,bw=-1;
   for(var q=0;q<W.length;q++){var w=W[q],nah=1e9;for(var j=n-1;j>=0;j--){var m=L[j];if(p.Y-m.Y>190)break;if(m.wer===w){var d=Math.hypot((p.X-m.X),(p.Y-m.Y)*1.5);if(d<nah)nah=d}}var wert=Math.min(nah,260)+hs(p.i,q,seed)*70-(WER[w]===6?80:0);if(wert>bw){bw=wert;best=w}}
   p.wer=best;p.sp=p.sp7/* FS41: Blick zum Ring */||(p.X<620?1:p.X>1460?-1:hs(p.i,31,seed)<.5?1:-1);if(p.flag)p.sp=p.fan?-1:1;voll[p.z+'|'+p.wer]=1});return voll}
 function streifen(m){if(!zs){zs=new OffscreenCanvas(ZB*JE,ZH);zg=zs.getContext('2d',{willReadFrequently:true})}zg.clearRect(0,0,ZB*JE,ZH);zg.drawImage(m.streifen,0,0);m.streifen.close();
  m.k.forEach(function(k,n){var I=zg.getImageData(n*ZB,0,ZB,ZH),d=I.data,x0=ZB,y0=ZH,x1=-1,y1=-1;for(var y=0,i=3;y<ZH;y++)for(var x=0;x<ZB;x++,i+=4)if(d[i]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;y1=y}
   if(x1<0)return;x0&=~1;y0&=~1;roh.push({k:k,x:x0-ZX,y:y0-ZY,b:x1-x0+1,h:y1-y0+1,I:zg.getImageData(n*ZB+x0,y0,x1-x0+1,y1-y0+1)})})}
 // ein Bogen fein, einer halb so groß: Regale nach Höhe
 function packe(){roh.sort(function(a,b){return b.h-a.h||b.b-a.b});var F=0;roh.forEach(function(r){F+=(r.b+2)*(r.h+2)});var W=Math.max(512,Math.min(2048,Math.ceil(Math.sqrt(F)/64)*64)),x=0,y=0,z=0;
  roh.forEach(function(r){var b=r.b+2&~1,h=r.h+2&~1;if(x+b>W){x=0;y+=z;z=0}r.sx=x;r.sy=y;x+=b;z=Math.max(z,h)});var H=y+z;
  var A=new OffscreenCanvas(W,H),a=A.getContext('2d'),K=new OffscreenCanvas(W/2,H/2),k=K.getContext('2d'),T=new OffscreenCanvas(ZB+4,ZH+4),t=T.getContext('2d');k.imageSmoothingEnabled=true;k.imageSmoothingQuality='high';
  roh.forEach(function(r){a.putImageData(r.I,r.sx,r.sy);t.clearRect(0,0,ZB+4,ZH+4);t.putImageData(r.I,0,0);var b=r.b+1&~1,h=r.h+1&~1;k.drawImage(T,0,0,b,h,r.sx/2,r.sy/2,b/2,h/2);S.set(r.k,{x:r.x,y:r.y,b:r.b,h:r.h,sx:r.sx,sy:r.sy,kb:b/2,kh:h/2})});
  B=A.transferToImageBitmap();BK=K.transferToImageBitmap();var n=roh.length;roh=[];zs=zg=null;return{n:n,mb:+((W*H+W*H/4)*4/1048576).toFixed(2),boegen:[W+' × '+H,W/2+' × '+H/2]}}
 // Bild für den Ausschnitt a, zugeschnitten auf die Fläche mit Leuten (leere Fläche mitzukopieren kostet im Hauptkern Zeit)
 function lege(m){var h=m.halb,a=m.a||[0,-OBEN,BREIT,HOCH],q=h?2:1,C=m.C||ruheLage(),vis=0,x0=a[0],y0=a[1],x1=x0+a[2],y1=y0+a[3],Z=[],u0=x1,v0=y1,u1=x0,v1=y0;
  for(var i=0;i<L.length;i++){var p=L[i];if(p.X<x0-70||p.X>x1+70||p.Y<y0-8||p.Y>y1+130)continue;var o=self.PUBL_HALTUNG(p,C),pose=o[0],dx=pose==='sway'?2*p.sp:0,dy=NICK[pose]||0;
   if(!(p.flag&&p.fan>=0&&(pose==='flagA'||pose==='flagB'))){pose=(p.z?STATT:STATT_R)[pose]||pose;if(!S.has(p.z+'|'+p.wer+'|'+pose))pose=STATT_F[pose]||'sit'}
   var s=S.get(p.z+'|'+p.wer+'|'+pose)||S.get(p.z+'|'+p.wer+'|sit');if(!s)continue;var X=p.X+dx,Y=p.Y+p.tief7+dy-o[1]*2,l=p.sp>0?X+s.x:X-s.x-s.b,e=Y+s.y;if(l>=x1||l+s.b<=x0||e>=y1||e+s.h<=y0)continue;
   vis++;u0=Math.min(u0,l);v0=Math.min(v0,e);u1=Math.max(u1,l+s.b);v1=Math.max(v1,e+s.h);Z.push(p.sp,X,Y,s)}
  if(!vis){u0=x0;v0=y0;u1=x0+2;v1=y0+2}u0=Math.max(x0,Math.floor(u0/2)*2);v0=Math.max(y0,Math.floor(v0/2)*2);u1=Math.min(x1,Math.ceil(u1/2)*2);v1=Math.min(y1,Math.ceil(v1/2)*2);
  var b=Math.ceil((u1-u0)/q),z=Math.ceil((v1-v0)/q);if(!c){c=new OffscreenCanvas(b,z);g=c.getContext('2d')}else if(c.width!==b||c.height!==z){c.width=b;c.height=z}
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,b,z);g.imageSmoothingEnabled=false;var Q=h?BK:B;
  for(i=0;i<Z.length;i+=4){s=Z[i+3];var sx=s.sx,sy=s.sy,sb=s.b,sh=s.h,ox=s.x,oy=s.y;X=Z[i+1]-u0;Y=Z[i+2]-v0;if(h){X=Math.round(X/2);Y=Math.round(Y/2);sx/=2;sy/=2;sb=s.kb;sh=s.kh;ox/=2;oy/=2}
   if(Z[i]>0)g.drawImage(Q,sx,sy,sb,sh,X+ox,Y+oy,sb,sh);else{g.setTransform(-1,0,0,1,X,Y);g.drawImage(Q,sx,sy,sb,sh,ox,oy,sb,sh);g.setTransform(1,0,0,1,0,0)}}
  var bmp=c.transferToImageBitmap();self.postMessage({bmp:bmp,nr:m.nr||0,x:x0,y:y0,b:a[2],h:a[3],r:[u0,v0,b*q,z*q],halb:h,ruhig:m.ruhig,vis:vis},[bmp])}
 self.onmessage=function(e){var m=e.data;try{
  if(m.leute){L=m.leute;seed=m.seed;steht=m.steht;L.forEach(function(p){p.tief7=steht?0:8});self.postMessage({brauche:liste(verteile())})}
  else if(m.streifen)streifen(m);else if(m.ende){var r=packe();r.fertig=1;self.postMessage(r)}else if(m.bild)lege(m)}catch(x){self.postMessage({fehler:String(x&&x.stack||x)})}}}
if(KERN&&G.PUBL_HALTUNG)kern();
var API={starte:starte,leute:leute,liste:liste,akteur:akteur,HALT:HALT,ZONE:ZONE,LEUTE:LEUTE,bein:bein,arme:arme,deko:deko,umhang:umhang,KOERPER:KOERPER};
if(typeof module!=='undefined'&&module.exports)module.exports=API;G.AT3PUBLIKUM=API;
})(typeof self!=='undefined'?self:this);
