// WAS DIE DATEI TUT: Spielfeld 4.0, zweiter Teil (SPIELFELD2_FAHRPLAN.md, Schritt SL8): Beastrium unter Tage, self.L4BEAST. Karte 'beastrium' am Ort beastrium.
// · Drei Gewölbe: oben die Treppe mit 4 großen Käfigen und einem kleinen, Mitte Tafel, 4 mittlere und 3 kleine, unten 6 kleine und der Seitengang Gruft der Tiere.
//   18 Käfige an festen Plätzen (Nummer in Kreide), Klassen und erlaubte Arten wie das Beastrium oben (tierschau-plaetze.js, Lage beastrium-vorn: groß Bär/Stier/Katze,
//   mittel Katze/Hund, klein Hund; klein 96 breit, damit auch große Hunderassen samt Laufweg hineinpassen), 4 + 4 + 10 = so viele, wie AT3 höchstens hält (12 aus dem Wildfang, 6 im Zwinger).
// · Belegung nur mit eigenen gefangenen Tieren (Regel 24: nur fangen, nie kaufen): Hunde aus dem Zwinger (AT3SPIEL.glad.zw = z.dwi.zw), Wildfang und Beastmaster
//   (glaDaten wf = z.gla.wf.tiere), verteilt mit AT3TIERSCHAU.belegung (kleinster passender Käfig, feste Reihenfolge nach Kennung). Kampfbilanz, Seed und Leittier
//   kommen aus der Frage 'tierschau', wenn der Park eine Tierschau hat, sonst Seed aus der Kennung.
// · Tiere als echte Figuren aus den 1.0-Zeichnern (hund.js, katze.js mit Löwe wie loewenblatt.js, baer.js, stier.js, dort unverändert), gezeichnet in einem eigenen
//   Hintergrundkern (Blob-Worker, OffscreenCanvas, Zeichner per importScripts erst bei Bedarf): je Tier ein Bildstreifen mit 6 Bildern Gehen, Stehen, Liegen, nach rechts;
//   nach links gespiegelt. Bis der Streifen da ist, steht ein Ersatzbild (Regel 20). Ohne Worker zeichnet der Hauptkern einen Streifen je Takt.
// · Bewegung: ein Tier je Käfig, liegt, steht oder geht im Käfig auf und ab, nur wenn sein Käfig im Bildausschnitt liegt (sonst ruht es ohne Rechnung).
//   Tier = L4-Leben 'sortiert' (eigene Bildrate: 10 beim Gehen, sonst fast 0), Gitter = vorderer Teil des Käfigs mit späterer Fußlinie: das Gitter liegt immer vor dem Tier.
// · Antippen eines Käfigs: Tierkarte (Name, Art, Stufe, Herkunft, Kampfbilanz, Wert) und die vorhandenen Knöpfe: Verkaufen für Wildfang (Befehl wfVerkauf wie das Fallenbrett),
//   Hunde nur am Zwinger (Septimus); Tierkämpfe wählt die Kampfgrube selbst, es gibt keinen Knopf dafür. Leere Käfige: Kreidezahl und welche Arten passen.
// · CE5: Die Tierkarte nennt Rasse und Geschlecht (Album: Namen, tieralbum.js: Rasse eines Zwingerhunds) und einen Fakt (tierfakten.js); „More“ blättert, „Show on the list“ öffnet die
//   Liste beim Tier (L4ALBUM). Geladen beim ersten Antippen eines Tiers. Notausschalter ?ce=0, ?ce5=0. 
// · CE7: Im Käfig steht die echte Art, Rasse und das echte Geschlecht (Angabe „sorte“ und „rasse“ aus dem Wildfang, Zwingerhunde aus tieralbum.js hund). Keine Liste hier: eine neue Art kommt
//   von selbst. Was nicht in die Bildzelle passt, wird etwas kleiner gezeichnet. Alte Tiere ohne Angaben bleiben wie in SL8. Notausschalter ?ce7=0.
// · HU6b: Hahnenkisten an der freien Wand neben der Treppe kommen aus hahn/kaefige.js (anmelden/abmelden), Notausschalter ?hu=0, ?hu6=0.
// · BT3: Das Tor am Ende des unteren Gangs (Sandgrube The Nursery) kommt aus unten/tiergrube.js, Notausschalter ?bt=0, ?bt3=0.
// · TK14: Die Tierkarte hat den Knopf „The Bite Book“ und zeigt den Titel am Namen; ein Tier mit Titel hat statt des Holzbretts eine goldene Plakette (beides aus tierring/buch.js, L4BISSBUCH). Notausschalter ?tk=0, ?tk14=0.
// · TK13: Darunter der Knopf „The Beast Fair“: Quintus rät zu genau diesem Tier (tierring/rat.js, L4TIERTURNIER). Notausschalter ?tk=0, ?tk13=0.
// · BT4: Ein Tier, das Placida gerade in der Sandgrube hat (L4PLACIDA.fort), fehlt im Käfig; die Karte sagt es.
// · HR6: Ein Hund, der gerade im Laufrad ist (L4LAUFRAD.fort), fehlt im Käfig; auf seiner Karte steht der Block „Send to the Wheel“ (unten/laufrad.js). Die Startmeute hat ihre Käfige von Anfang an. Notausschalter ?hr=0, ?hr6=0.
// · Gruft der Tiere: AT3 führt keine gefallenen Tiere, darum leere Nischen, leere Täfelchen und „Waiting list: long“ (ehrlich gemeldet).
// · HR11: Auf der Karte eines Hunds der Knopf „The Form Book“ mit dem Renntitel (rennen/formbuch.js, L4FORMBUCH); den Hund mit Titel malt dieselbe Datei mit goldenem Halsband. Notausschalter ?hr=0, ?hr11=0.
// · Kosten: Boden, Wände, Käfige einmal vorgezeichnet, je Bild nur drawImage; Tierbilder im Worker; Daten alle 5 s nur solange die Karte offen ist; alles beim Verlassen frei.
// Texte sprache/unten-beastrium-en.json. Notausschalter ?sl8=0 (Abgang zeigt wieder den Spruch aus SF8). Werkzeug tools/sl8-beastrium.cjs.
(function(root){
'use strict';
var L4=root.L4,U=root.L4U,B=root.L4UBAU,D=root.document;if(!L4||!U||!B)return;
if(/[?&]sl8=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var ID='beastrium',MASS=L4.MASS,KW=1024,KH=920,FA=150,FB=480,FC=790,TX0=40,TW=64,hs=B.hs,P=B.P,HOLZ=P.holz,EISEN=P.eisen,KREIDE=P.kreide,SCHR='"AT3 Text",monospace',TX=null;
var RP=1.15,BILDER=8,GEH=6;                                   // Tierbilder: Bildpunkte je Weltpunkt, Bilder je Streifen (0–5 gehen, 6 stehen, 7 liegen)
var STROH=['#7c6c40','#6a5c38','#8a7848','#564a2c'];
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function T(k){return TX&&TX[k]!=null?TX[k]:k}
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(a,k){return o[k]!=null?o[k]:''})}
function ESC(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function hh(s){var h=2166136261,i;s=String(s);for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h>>>0}
var M={fehler:null,bilder:0,bildMs:0,worker:false,takt:0,daten:0};

// ══════ Käfigklassen (Maße in Figurenhöhen, Regel 9: klein 0,8, groß 1,7) und feste Plätze ══════
// w, h, t = Breite, Höhe, Tiefe in Weltpunkten; zw, zh = Bildzelle eines Tiers in Weltpunkten (Anker unten Mitte)
var KL={gross:{w:144,h:88,t:44,zw:96,zh:50,boden:30},mittel:{w:120,h:64,t:38,zw:106,zh:44,boden:24},klein:{w:96,h:42,t:30,zw:72,zh:46,boden:18}};
var ARTEN0={gross:['baer','stier','katze'],mittel:['katze','hund'],klein:['hund']};          // Rückfall, falls tierschau-plaetze.js fehlt (gleich wie beastrium-vorn)
var PL=[['gross',264,FA],['gross',420,FA],['gross',576,FA],['gross',732,FA],['klein',904,FA],
 ['mittel',136,FB],['mittel',266,FB],['mittel',396,FB],['mittel',526,FB],['klein',676,FB],['klein',780,FB],['klein',884,FB],
 ['klein',136,FC],['klein',240,FC],['klein',344,FC],['klein',448,FC],['klein',552,FC],['klein',656,FC]];
var KAEFIGE=PL.map(function(p,i){var k=KL[p[0]];return{id:'k'+(i+1),nr:i+1,klasse:p[0],x:p[1],fy:p[2],w:k.w,h:k.h,t:k.t,arten:ARTEN0[p[0]].slice()}});
function artenAusPlaetzen(){var S=root.AT3TIERSCHAU_PLAETZE,L=S&&S['beastrium-vorn'];if(!L)return;var A={};
 L.kaefige.forEach(function(c){var a=A[c.klasse]||(A[c.klasse]=[]);c.arten.forEach(function(x){if(a.indexOf(x)<0)a.push(x)})});
 KAEFIGE.forEach(function(c){if(A[c.klasse])c.arten=A[c.klasse].slice()})}
var GRUFT={x:768,w:240},TAFEL={x:113,y:FB-74};

// ══════ Grundriss ══════
var G=B.grundriss({w:KW,h:KH,seed:88,hallen:[{x:16,y:FA,w:1000,h:180},{x:112,y:FB,w:896,h:150},{x:112,y:FC,w:896,h:110}],gaenge:[
 {p:[[72,FA+36],[70,228],[300,232],[560,226],[820,232],[990,228]],b:58},
 {p:[[70,228],[60,330],[54,450],[58,566],[62,700],[70,850]],b:56},
 {p:[[58,566],[200,570],[480,566],[760,572],[1000,568]],b:56},
 {p:[[70,850],[300,854],[600,848],[990,852]],b:54}]});
var NETZ={knoten:[['treppe',TX0+TW/2,FA+22],['a0',70,228],['a1',300,232],['a2',560,226],['a3',820,232],['a4',990,228],['m0',58,450],['b0',58,566],['b1',300,568],['b2',600,568],['b3',990,568],['c0',70,850],['c1',300,854],['c2',600,848],['c3',990,852]].map(function(k){return{id:k[0],x:k[1],y:k[2]}}),
 kanten:[['treppe','a0'],['a0','a1'],['a1','a2'],['a2','a3'],['a3','a4'],['a0','m0'],['m0','b0'],['b0','b1'],['b1','b2'],['b2','b3'],['b0','c0'],['c0','c1'],['c1','c2'],['c2','c3']]};

// ══════ Käfig zeichnen: hinterer Teil (Rückwand, Höhle, Tafel mit Kreidezahl) und vorderer Teil (Gitter, Dach, Pfosten, Schloss) ══════
function schrift(g,t,x,y,px,c){g.font=px+'px '+SCHR;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x,y)}
function hinten(g,c){var w=c.w,h=c.h,s=c.nr*13,i;                                   // Bild: x … x+w, y = fy−h … fy+2
 for(var x=0;x<w;){var b=Math.min(w-x,9+Math.floor(hs(x,1,s)*6)),ob=Math.floor(hs(x,2,s)*5);R(g,x,ob,b,h-ob,HOLZ[2]);R(g,x+1,ob+1,b-2,h-ob-1,hs(x,3,s)<.5?'#4a3420':'#553c25');
  R(g,x+1,ob+1,1,h-ob-1,'rgba(255,225,170,.07)');if(hs(x,4,s)>.6)R(g,x+3,ob+10+Math.floor(hs(x,5,s)*30),1,8,'rgba(0,0,0,.3)');x+=b}
 R(g,0,h-4,w,6,'rgba(0,0,0,.45)');
 for(i=0;i<5+(c.klasse==='gross'?6:0);i++){var kx=4+Math.floor(hs(i,6,s)*(w-14)),ky=10+Math.floor(hs(i,7,s)*(h*.6));for(var q=0;q<4;q++)R(g,kx+q*2,ky+q,1,6+(q&1),'rgba(220,200,160,.22)')}   // Kratzspuren
 if(c.klasse!=='klein'){var hw=c.klasse==='gross'?34:26,hx=w-hw-12,hy=h-Math.round(hw*.95);R(g,hx,hy+6,hw,h-hy-6,'#0b0806');   // Höhle in der Rückwand (Rückzug wie oben)
  for(var dy=0;dy<8;dy++){var r=Math.round(Math.sqrt(64-dy*dy)/8*hw/2);R(g,hx+hw/2-r,hy+6-dy,r*2,1,'#0b0806')}R(g,hx-2,hy-3,hw+4,2,HOLZ[1])}
 var tx=c.klasse==='klein'?w/2-9:16,ty=c.klasse==='klein'?6:14;R(g,tx,ty,18,13,'#2b2b2a');R(g,tx+1,ty+1,16,11,'#343633');R(g,tx,ty,18,1,HOLZ[1]);   // Schiefer mit Kreidezahl
 schrift(g,String(c.nr),tx+9,ty+7,10,KREIDE)}
function vorne(g,c){var w=c.w,h=c.h,t=c.t,H=h+t,s=c.nr*31,top=0,st=c.klasse==='klein'?6:8,i;   // Bild: x−2 … x+w+2, y = fy−h … fy+t+3
 g.translate(2,0);
 R(g,0,top,w,3,EISEN[0]);R(g,0,top,w,1,EISEN[1]);                                   // Dach: hintere Kante, Querstäbe, vordere Kante
 for(i=0;i<w;i+=st*2)R(g,i,top,2,t,'rgba(40,40,44,.85)');
 R(g,0,t-3,w,3,EISEN[0]);R(g,0,t-3,w,1,EISEN[1]);
 for(i=st;i<w-2;i+=st){var kr=hs(i,1,s)>.88?1:0;R(g,i,t-1,2,h+1,EISEN[0]);R(g,i,t-1,1,h+1,EISEN[1]);if(kr)R(g,i+1,t+h*.4,1,6,'#2a2a2e')}   // Gitterstäbe vorn
 R(g,-2,0,4,H+2,EISEN[0]);R(g,w-2,0,4,H+2,EISEN[0]);R(g,-1,0,1,H+2,EISEN[1]);R(g,w-1,0,1,H+2,EISEN[1]);   // Eckpfosten (Seitenwände von vorn)
 R(g,0,H-6,w,6,HOLZ[2]);R(g,0,H-6,w,2,HOLZ[0]);R(g,0,H,w,3,'rgba(0,0,0,.35)');       // Schwelle
 R(g,0,t+Math.round(h*.45),w,2,EISEN[0]);                                           // Querstrebe
 var dw=Math.min(w-8,c.klasse==='klein'?40:54),dx=c.klasse==='gross'?w-dw-10:4;R(g,dx,t+2,2,h-6,'#2e2e32');R(g,dx+dw,t+2,2,h-6,'#2e2e32');   // Tür im Gitter
 var lx=dx+dw-3,ly=t+Math.round(h*.45)-4;R(g,lx,ly,7,8,'#5a4a2a');R(g,lx+1,ly+1,5,6,'#7a6334');R(g,lx+2,ly-3,3,3,'#3a3a3e');R(g,lx+3,ly+4,1,2,'#1a1208');   // Vorhängeschloss
 for(i=0;i<3;i++){var wx=6+Math.floor(hs(i,2,s)*(w-20)),wy=t+8+Math.floor(hs(i,3,s)*(h-24));      // mit Draht geflickt (Humor nach Tabelle)
  for(var q=0;q<9;q++)R(g,wx+q,wy+((q*3)%4),1,1,'#9a8a6a');R(g,wx-1,wy+1,1,3,'#9a8a6a');R(g,wx+9,wy,1,3,'#9a8a6a')}
 if(hs(1,9,s)>.5){var bx=6+Math.floor(hs(2,9,s)*(w-24));R(g,bx,t+h-14,12,2,'#5a1c14');R(g,bx+2,t+h-12,1,3,'#5a1c14')}}   // alter Fleck an der Schwelle
function namensbrett(g,n,w){R(g,0,0,w,11,HOLZ[2]);R(g,1,1,w-2,9,HOLZ[0]);R(g,2,-4,1,4,'#3a3a3e');R(g,w-3,-4,1,4,'#3a3a3e');g.font='8px '+SCHR;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#24160c';g.fillText(n,w/2,6,w-4)}

// ══════ Gruft der Tiere (Seitengang unten rechts): leere Nischen, Knochenhaufen, Tafel ══════
function gruftWand(g){var w=GRUFT.w,H=120,i,j;                                         // Bild über der Wand der Halle C: x = GRUFT.x, y = FC−120 … FC
 for(j=0;j<2;j++)for(i=0;i<3;i++){var nx=16+i*74+(j?10:0),ny=30+j*44,nw=46,nh=26;if(nx+nw>w-8)continue;
  R(g,nx-3,ny-3,nw+6,nh+6,P.wfuge);R(g,nx-2,ny-2,nw+4,nh+4,'#6e604f');R(g,nx,ny,nw,nh,'#0e0b09');for(var a=0;a<5;a++)R(g,nx+a*10,ny-3-((a*7)%3),9,2,'#7a6a5a');
  R(g,nx+nw/2-9,ny+nh+4,18,7,'#8a8070');R(g,nx+nw/2-8,ny+nh+5,16,5,'#a59a86');
  if(i===1&&j===1){g.font='5px '+SCHR;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#3a3026';g.fillText(T('gruft.platz'),nx+nw/2,ny+nh+7.5,16)}}
 var tx=65,ty=6;R(g,tx,ty,110,15,HOLZ[2]);R(g,tx+1,ty+1,108,13,'#2b2b2a');R(g,tx+1,ty+1,108,1,HOLZ[1]);schrift(g,T('gruft.tafel'),tx+55,ty+8,8,KREIDE)}
function knochen(g){var s=7,i;R(g,4,30,92,6,'rgba(0,0,0,.35)');                     // Haufen: 100 × 36, Fußlinie unten
 for(i=0;i<46;i++){var x=6+Math.floor(hs(i,1,s)*84),y=8+Math.floor(hs(i,2,s)*24)+Math.floor(Math.abs(x-48)/6),l=4+Math.floor(hs(i,3,s)*10),c=hs(i,4,s)<.5?'#d8ccb0':'#b9ac90';
  if(y>32)continue;R(g,x,y,l,2,c);R(g,x-1,y-1,2,3,c);R(g,x+l-1,y-1,2,3,c);R(g,x,y+2,l,1,'rgba(0,0,0,.25)')}
 R(g,40,12,12,9,'#d8ccb0');R(g,42,14,3,3,'#2a2018');R(g,47,14,3,3,'#2a2018');R(g,44,19,4,2,'#2a2018');R(g,62,20,9,7,'#c9bca0');R(g,63,22,2,2,'#2a2018');R(g,67,22,2,2,'#2a2018')}   // zwei Schädel

// ══════ Tierbilder: Hintergrundkern (Blob-Worker), Zeichner aus 1.0 unverändert ══════
// Auftrag {art:'tier', id, a (Art), sorte, seed, weib, stufe, cw, ch (Bildpunkte je Zelle), rp} → {id, bild (ImageBitmap), ms} oder {id, fehler}
function zeichnerQuelle(){return 'self.window=self;var BASE='+JSON.stringify(new URL('../../../',SKRIPT||root.location.href).href)+',VV='+JSON.stringify(V)+',DA={},CMPT=180/52;\n'+
 'self.MG=self.MG||{s:{},clamp:function(v,a,b){return v<a?a:v>b?b:v},dist:function(a,b){return Math.hypot(a.x-b.x,a.y-b.y)},angle:function(a,b){return Math.atan2(b.y-a.y,b.x-a.x)}};\n'+
 'function lade(n){if(DA[n])return;importScripts(BASE+n+".js"+(VV?"?v="+VV:""));DA[n]=1}\n'+
 'function sicher(a){if(a==="hund")lade("hund");else if(a==="baer"){lade("baer");lade("baer-koepfe")}else if(a==="katze"){lade("katze");lade("katze-koepfe")}else if(a==="stier"){lade("stier");lade("stier-koepfe")}}\n'+
 '('+zeichnerKern.toString()+')(self);\n'+
 'onmessage=function(e){var d=e.data;if(!d||d.art!=="tier")return;var t0=performance.now();try{sicher(d.a);var c=self.SL8Z.streifen(d,new OffscreenCanvas(d.cw*d.n,d.ch));var b=c.transferToImageBitmap();postMessage({id:d.id,bild:b,ms:performance.now()-t0},[b])}catch(x){postMessage({id:d.id,fehler:String(x&&x.message||x)})}}'}
// Läuft im Worker oder (Rückfall) im Hauptkern: G = globales Objekt mit DOG, BAER, KATZE, STIER
function zeichnerKern(G){
 var CMPT=180/52;
 function rasse(d){var DG=G.DOG;if(d.sorte)return d.sorte;var B=DG.BREEDS,q=Math.max(0,Math.min(6,d.stufe|0)),pool=B.filter(function(b){return DG.targetQ&&Math.abs(DG.targetQ(b.soll)-q)<=1.2});if(!pool.length)pool=B;return pool[(d.seed>>>0)%pool.length].id}
 function schritte(X,a,n,dt,t){for(var i=0;i<n;i++){t+=dt;X.step(a,dt,t)}return t}
 function streifen(d,c){var g=c.getContext('2d'),n=d.n,cw=d.cw,ch=d.ch,rp=d.rp,fy=ch-Math.round(3*rp),geh=n-2,i,t=0;g.imageSmoothingEnabled=false;
  var malen=function(i,fn){g.save();g.beginPath();g.rect(i*cw,0,cw,ch);g.clip();try{fn(i*cw+cw/2)}catch(x){}g.restore()};
  if(d.a==='hund'){var DG=G.DOG,Dh=DG.create(rasse(d),d.seed>>>0),k=rp/CMPT*(180/81)*(d.kl||1);
   var a={dog:Dh,P:DG.params(Dh),id:null,g:{dead:false,name:Dh.name},team:0,mode:'stand',clock:1,duration:1,cyc:0,moveSpeed:0,wounds:[],gore:{},bleed:{},mouthBlood:0,energy:100,hit:0,z:0,spray:[],a:0,down:false,raceStretch:1};
   for(i=0;i<geh;i++)malen(i,function(x){a.mode='stand';a.moveSpeed=38*a.P.sz;a.cyc=i/geh;DG.draw(g,a,x,fy,k,1,{time:i*.07,noShadow:true,pool:false})});
   malen(geh,function(x){a.moveSpeed=0;a.cyc=0;a.mode='stand';DG.draw(g,a,x,fy,k,1,{time:0,noShadow:true,pool:false})});
   malen(geh+1,function(x){a.mode='rest';DG.draw(g,a,x,fy,k,1,{time:0,noShadow:true,pool:false})});return c}
  var X=d.a==='baer'?G.BAER:d.a==='stier'?G.STIER:G.KATZE,Dt;
  if(d.a==='katze'&&(!d.sorte||d.sorte==='masai')){Dt=X.create('masai',d.seed>>>0);var A=Dt.appearance;      // Löwe wie loewenblatt.js (L3b3/L3b4): Löwin ohne Mähne, etwas kleiner
   if(d.weib){A.mane=.01;Dt.height=Math.round(Dt.height*.88);Dt.length=Math.round(Dt.length*.9);Dt.sex='Female'}else A.mane=.8+((d.seed>>>0)%41)/100}
  else{Dt=X.create(d.sorte||undefined,d.seed>>>0);var A2=Dt.appearance||{};if(d.a==='katze'&&A2.mane>.1){if(d.weib){A2.mane=.01;Dt.height=Math.round(Dt.height*.88);Dt.length=Math.round(Dt.length*.9);Dt.sex='Female'}else A2.mane=Math.max(A2.mane,1)}}      // CE7: Weiße Löwen
  var kk=rp/CMPT*X.CM*(d.kl||1),b=X.actor(Dt,'stand');b.facing=1;
  X.go(b,'walk');t=schritte(X,b,150,1/30,t);var c0=b.cyc||0;
  for(i=0;i<geh;i++)malen(i,function(x){b.cyc=c0+i/geh;X.draw(g,b,x,fy,kk,1,{time:t+i*.08,noShadow:true})});
  X.go(b,null);t=schritte(X,b,150,1/30,t);malen(geh,function(x){X.draw(g,b,x,fy,kk,1,{time:t,noShadow:true})});
  X.pose(b,'lie');t=schritte(X,b,240,1/30,t);malen(geh+1,function(x){X.draw(g,b,x,fy,kk,1,{time:t,noShadow:true})});
  return c}
 // CE7: Stößt ein Tier an den Rand seiner Bildzelle, noch einmal etwas kleiner (höchstens achtmal). Gelesen wird nur im Hintergrundkern, einmal je Tier
 function rand(c,d){var p=c.getContext('2d').getImageData(0,0,c.width,c.height).data,w=c.width,x,y,i;for(i=0;i<d.n;i++){for(x=0;x<d.cw;x++)if(p[(i*d.cw+x)*4+3]>60)return true;for(y=0;y<d.ch;y++)if(p[(y*w+i*d.cw)*4+3]>60||p[(y*w+i*d.cw+d.cw-1)*4+3]>60)return true}return false}
 function passend(d,c){streifen(d,c);if(!d.eng||G.document)return c;for(var i=0;i<8&&rand(c,d);i++){d.kl=(d.kl||1)*.92;c.getContext('2d').clearRect(0,0,c.width,c.height);streifen(d,c)}return c}
 G.SL8Z={streifen:passend,rasse:rasse}}
var WK=null,WK_AUS=false,AUFTRAG={},WARTE=[],LAUF=0,HAUPT=false;
function worker(){if(WK||WK_AUS)return WK;try{var u=URL.createObjectURL(new Blob([zeichnerQuelle()],{type:'text/javascript'}));WK=new Worker(u);URL.revokeObjectURL(u);
  WK.onmessage=function(e){var d=e.data||{},A=AUFTRAG[d.id];LAUF=Math.max(0,LAUF-1);if(!A)return;delete AUFTRAG[d.id];if(d.bild){if(K&&A.gen===GEN)bildDa(A,d.bild,d.ms);else if(d.bild.close)d.bild.close()}else{A.fehler=d.fehler;M.fehler=d.fehler;A.T.bildFehler=1}weiter()};
  WK.onerror=function(e){if(e&&e.preventDefault)e.preventDefault();M.fehler='worker: '+(e&&e.message||'?');WK_AUS=true;try{WK.terminate()}catch(x){}WK=null;LAUF=0;WARTE=Object.keys(AUFTRAG).map(function(k){return AUFTRAG[k]}).concat(WARTE);AUFTRAG={};weiter()};
  M.worker=true}catch(x){WK_AUS=true;WK=null}return WK}
function dateiFuer(a){return a==='hund'?['hund']:a==='baer'?['baer','baer-koepfe']:a==='katze'?['katze','katze-koepfe']:['stier','stier-koepfe']}
function bildDa(A,b,ms){var T=A.T;T.streifen={bild:b,cw:A.cw,ch:A.ch};M.bilder++;M.bildMs+=ms||0;STREIFEN.push(b);if(T.leben)T.leben._fi=-1;if(K)K.neuZeichnen()}
var GEN=0,STREIFEN=[];
function bestellen(T){if(T.streifen||T.bestellt)return;T.bestellt=1;var k=KL[T.kl]||KL.klein,A={T:T,id:T.id+'#'+GEN,gen:GEN,cw:Math.round(k.zw*RP),ch:Math.round(k.zh*RP)};
 A.auftrag={art:'tier',id:A.id,a:T.art,sorte:T.sorte||null,seed:(T.art==='hund'&&HRSEED[T.id]!=null?HRSEED[T.id]:T.seed)>>>0,weib:T.weib?1:0,stufe:T.stufe|0,eng:T.echt?1:0,cw:A.cw,ch:A.ch,n:BILDER,rp:RP};WARTE.push(A);weiter()}
function weiter(){while(WARTE.length&&LAUF<2){var A=WARTE.shift();if(A.gen!==GEN||!K)continue;if(worker()){AUFTRAG[A.id]=A;LAUF++;WK.postMessage(A.auftrag);continue}
  WARTE.unshift(A);HAUPT=true;break}}                                                   // Rückfall: Hauptkern, ein Streifen je Takt (hauptZeichnen)
var HAUPT_LADE={};
function hauptZeichnen(){if(!HAUPT||!WARTE.length)return;var A=WARTE[0];if(A.gen!==GEN){WARTE.shift();return}var fehlt=dateiFuer(A.T.art).filter(function(n){return !HAUPT_LADE[n]});
 if(fehlt.length){var n=fehlt[0];if(HAUPT_LADE[n]===undefined){if(n==='hund'&&!root.MG){HAUPT_LADE[n]=1;M.fehler='hund.js braucht 1.0 (MG)';A.T.bildFehler=1;WARTE.shift();return}HAUPT_LADE[n]=0;var s=D.createElement('script');s.src=BASIS+'../../../'+n+'.js'+(V?'?v='+V:'');s.onload=function(){HAUPT_LADE[n]=1};s.onerror=function(){HAUPT_LADE[n]=1;M.fehler='load '+n};D.head.appendChild(s)}return}
 WARTE.shift();if(!root.SL8Z)zeichnerKern(root);var t0=root.performance.now(),c=U.leinwand(A.cw*BILDER,A.ch);try{root.SL8Z.streifen(A.auftrag,c);bildDa(A,c,root.performance.now()-t0)}catch(x){M.fehler=String(x);A.T.bildFehler=1}}
var EIGENE=[];
// Ersatzbild je Klasse (Regel 20): dunkle Gestalt im Stroh, einmal gezeichnet
var ERSATZ={};
function ersatz(kl){if(ERSATZ[kl])return ERSATZ[kl];var k=KL[kl],w=Math.round(k.zw*.55),h=Math.round(k.zh*.42),c=U.leinwand(w,h),g=c.getContext('2d');
 g.fillStyle='#2a2018';g.beginPath();g.ellipse(w/2,h*.62,w/2-1,h*.36,0,0,7);g.fill();g.fillStyle='#3a2c20';g.beginPath();g.ellipse(w*.78,h*.42,w*.14,h*.22,0,0,7);g.fill();
 R(g,Math.round(w*.84),Math.round(h*.36),2,1,'#c8a040');return ERSATZ[kl]={c:c,w:w,h:h}}

// ══════ Daten: eigene gefangene Tiere ══════
var PROBE=null,TIERE=[],BELEG={},OHNE=[],ZUSATZ={},HOLT=false,LETZT_DATEN=0,ARMIERT='',MELD='';
function spielKern(){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();return k&&k.glaDaten?k:null}
var CE7=!/[?&]ce7?=0(?![0-9])/.test(root.location&&root.location.search||''),HUNDE=null;
// CE7: Rasse eines Zwingerhunds wie im Kampf; ohne Album bleibt die alte Auswahl nach Stufe
function hundeLaden(){if(!CE7||root.AT3TIERALBUM&&HUNDE===true)return Promise.resolve();return HUNDE||(HUNDE=new Promise(function(ok){if(root.AT3TIERALBUM)return ok();var s=D.createElement('script');s.src=BASIS+'../../tieralbum.js'+(V?'?v='+V:'');s.onload=ok;s.onerror=function(){s.remove();ok()};D.head.appendChild(s)})
 .then(function(){return root.fetch(BASIS+'../../daten/hunderassen.json'+(V?'?v='+V:''))}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){root.AT3TIERALBUM.setzeRassen(j.rassen);HUNDE=true}).catch(function(e){M.fehler='CE7 '+e;HUNDE=null}))}
// {sorte, weib} des echten Tiers oder null (alte Tiere ohne Angaben, Notausschalter)
function echtes(t){if(!CE7)return null;if(t.hr)return{sorte:t.hr,weib:0};if(t.quelle==='zwinger')return HUNDE===true?{sorte:root.AT3TIERALBUM.hund(t.seed,t.stufe).rasse,weib:0}:null;var s=t.art==='stier'?t.rasse:t.art==='hund'?t.rasse||t.sorte0:t.sorte0;
 return s?{sorte:s,weib:t.art==='katze'?(t.gw===0||t.gw===1?t.gw:t.leit?0:1):0}:null}
function sorteVon(t){var n=String(t.waName||'').toLowerCase();if(t.art==='baer')return 'brown';if(t.art==='katze')return 'masai';
 if(t.art==='hund'){if(/wolf/.test(n))return 'wolf';var R5=['alaunt','molosser','presa','dogo','fila','boerboel','owtscharka','dogge','tosa'];if(t.quelle==='fang')return R5[(t.seed>>>0)%R5.length];return null}
 if(t.art==='stier'&&t.rasse)return t.rasse;      // MV7a: echte Rasse aus dem Wildfang
 return t.sorte||null}
// HR6: Solange nie ein Hund gefangen oder verkauft wurde, steht die Startmeute nicht im Spielstand (z.dwi.zw leer). Der Rennstall kennt sie trotzdem, also wohnt sie auch hier: gleiche Hunde, gleiche Kennungen.
// Und jeder Hund sieht im Käfig aus wie im Laufrad, im Rennen und im Kampf: gezeichnet wird mit seinem Seed aus dem Rennstall (HRSEED)
var HRHUNDE=[],HRSEED={},START=null;
function rennstallHunde(){var G0=root.AT3SPIEL&&root.AT3SPIEL.glad,k=spielKern(),neuling=!!G0&&!Array.isArray(G0.zw);if(!root.L4LAUFRAD||!k||!k.rennstall){HRHUNDE=[];HRSEED={};return Promise.resolve()}
 return Promise.all([k.rennstall(),!neuling?[]:START||(START=root.fetch(BASIS+'../../daten/handlungen.json'+(V?'?v='+V:'')).then(function(r){return r.json()}).then(function(j){return j.hunde&&j.hunde.spiel&&j.hunde.spiel.start||[]}).catch(function(){START=null;return[]}))]).then(function(r){var st={},H=r[0]&&r[0].hunde||[];r[1].forEach(function(d){st[d.id]=d.stufe|0});HRSEED={};H.forEach(function(h){HRSEED[h.id.slice(2)]=h.seed>>>0});
  HRHUNDE=!neuling?[]:H.filter(function(h){return h.id.slice(0,2)==='h:'}).map(function(h){var id=h.id.slice(2);return{id:id,art:'hund',name:h.name,seed:h.seed>>>0,stufe:st[id]|0,hatz:0,biss:0,quelle:'zwinger',waName:'Dog',hr:h.rasse}})}).catch(function(){HRHUNDE=[]})}
function liste(wf){var L=HRHUNDE.map(function(h){return Object.assign({},h)}),G0=root.AT3SPIEL&&root.AT3SPIEL.glad,zw=G0&&Array.isArray(G0.zw)?G0.zw:[];if(zw.length)L=[];
 zw.forEach(function(e){if(Array.isArray(e)&&typeof e[0]==='string'&&e[0])L.push({id:e[0],art:'hund',name:String(e[1]||'').slice(0,40),seed:e[2]>>>0,stufe:e[3]|0,hatz:e[4]|0,biss:e[5]|0,quelle:'zwinger',waName:'Dog'})});
 ((wf&&wf.tiere)||[]).forEach(function(t){if(!t||typeof t.id!=='string'||t.wo)return;      // MV7a: Rinder im Stall oder auf einer Fuhre wohnen nicht hier
  var x=ZUSATZ[t.id]||{};L.push({id:t.id,art:t.art,gw:t.weib,wa:t.wa,waName:t.waName,rasse:t.rasse||null,sorte0:t.sorte||null,name:String(t.name||'').slice(0,40),seed:x.seed!=null?x.seed>>>0:hh(t.id),stufe:t.stufe|0,preis:t.preis|0,raub:t.raub?1:0,wert:t.wert|0,quelle:'fang',leit:x.leit?1:0,kb:x.kb||null})});
 L.forEach(function(t){var e=echtes(t);t.echt=e?1:0;t.sorte=e?e.sorte:sorteVon(t);t.weib=e?e.weib:t.art==='katze'?(t.leit?0:1):0});return L}
function holen(){if(PROBE||HOLT)return;var k=spielKern();if(!k){neuBelegen([]);return}HOLT=true;M.daten++;
 var z=k.leute?k.leute({frage:'tierschau'}).then(function(d){var S=d&&d.tierschau;if(S&&S.L)S.L.forEach(function(e){for(var c in e.p){var t=e.p[c];ZUSATZ[t.id]={seed:t.seed,leit:t.leit,kb:t.kb}}})},function(){}):Promise.resolve();
 Promise.all([k.glaDaten({wf:1}).catch(function(){return null}),z,hundeLaden(),rennstallHunde()]).then(function(r){HOLT=false;LETZT_DATEN=Date.now();if(K)neuBelegen(liste(r[0]))},function(){HOLT=false})}
function belegung(L){var TS=root.AT3TIERSCHAU,lage={kaefige:KAEFIGE.map(function(c){return{id:c.id,klasse:c.klasse,arten:c.arten}})};
 if(TS&&TS.belegung){var Rb=TS.belegung(lage,L,{});return{p:Rb.plaetze,ohne:Rb.ohne}}
 var KLN={klein:0,mittel:1,gross:2},MIN={hund:0,katze:1,baer:2,stier:2},p={},ohne=[];                    // Rückfall: gleiche Regel wie tierschau.js belegung
 var Kz=lage.kaefige.slice().sort(function(a,b){return KLN[a.klasse]-KLN[b.klasse]||(a.id<b.id?-1:1)});
 L.slice().sort(function(a,b){return a.id<b.id?-1:a.id>b.id?1:0}).forEach(function(t){var k=null;for(var i=0;i<Kz.length;i++){var c=Kz[i];if(p[c.id]||c.arten.indexOf(t.art)<0||KLN[c.klasse]<(MIN[t.art]|0))continue;k=c;break}if(k)p[k.id]=t;else ohne.push(t)});
 return{p:p,ohne:ohne}}
function neuBelegen(L){var Bz=belegung(L),alt=BELEG;BELEG={};OHNE=Bz.ohne;TIERE=[];
 KAEFIGE.forEach(function(c){var t=Bz.p[c.id];if(!t){if(alt[c.id])tierWeg(alt[c.id]);namensbrettSetzen(c,null);return}
  var a=alt[c.id];if(a&&a.id===t.id&&a.art===t.art){for(var k in t)if(k!=='streifen')a[k]=t[k];BELEG[c.id]=a;TIERE.push(a);return}
  if(a)tierWeg(a);t.kl=c.klasse;t.c=c;BELEG[c.id]=t;TIERE.push(t);tierAn(t);namensbrettSetzen(c,t)});
 if(K)K.neuZeichnen();karteNeu()}

// ══════ Tiere auf der Karte ══════
var K=null,UHR=0,SICHT=null,FORTUHR=0;
var TEMPO={hund:24,katze:18,baer:14,stier:12},SCHRITT={hund:5,katze:7,baer:8,stier:9};
function tierAn(t){var c=t.c,k=KL[c.klasse],z=hs(hh(t.id),1,c.nr);
 var rd=k.zw*.5+3;t.x=c.w>2*rd?c.x+rd+z*(c.w-2*rd):c.x+c.w/2;t.fy=c.fy+Math.round(c.t*.55);t.face=z<.5?1:-1;t.st='lie';t.bis=UHR+2+z*6;t.weg=0;t.ziel=t.x;t.fort=fortVon()[t.id]||0;
 var bw=Math.round(k.zw/2)+2,bh=k.zh+2;
 t.leben=K.leben({id:'sl8-tier-'+c.id,rect:{x:Math.round(t.x-bw),y:t.fy-bh+3,w:bw*2,h:bh+2},ebene:'sortiert',fy:t.fy,fps:.05,male:function(g){tierMalen(g,t)}});
 bestellen(t)}
// Wer ist gerade nicht im Käfig? 1 bei Placida in der Sandgrube (BT4), 2 im Laufrad (HR6)
function fortVon(){var o={},k,F=root.L4LAUFRAD?root.L4LAUFRAD.fort():{};for(k in F)o[k]=2;F=root.L4PLACIDA?root.L4PLACIDA.fort():{};for(k in F)o[k]=1;return o}
function tierWeg(t){if(K&&t.c)K.entferne('sl8-tier-'+t.c.id);t.leben=null}
function bild(t){return t.st==='walk'?Math.floor(t.weg/(SCHRITT[t.art]||6))%GEH:t.st==='stand'?GEH:GEH+1}
function tierMalen(g,t){if(t.fort)return;var S=t.streifen,x=Math.round(t.x),y=t.fy;
 if(!S){var E=ersatz(t.kl);if(t.face<0){g.transform(-1,0,0,1,2*x,0)}g.drawImage(E.c,x-E.w/2,y-E.h+2,E.w,E.h);return}
 var i=bild(t),w=S.cw/RP,h=S.ch/RP,ay=h-3;if(t.face<0)g.transform(-1,0,0,1,2*x,0);
 g.drawImage(S.bild,i*S.cw,0,S.cw,S.ch,x-w/2,y-ay,w,h)}
function sichtbar(){var c=K.kamera&&K.kamera();if(!c)return null;var hw=c.cw/2/c.z,hh2=c.ch/2/c.z;return[c.x-hw-20,c.y-hh2-20,c.x+hw+20,c.y+hh2+120]}
function takt(dt,ts){if(!K)return;UHR+=dt;M.takt++;hauptZeichnen();var V2=sichtbar();
 if(Date.now()-LETZT_DATEN>5000&&!HOLT)holen();
 if((FORTUHR-=dt)<=0){FORTUHR=.4;var F4=fortVon();TIERE.forEach(function(t){var f=F4[t.id]||0;if(f!==(t.fort||0)){t.fort=f;if(t.leben)t.leben._fi=-1;K.neuZeichnen();if(OFFEN_KARTE===t.c.id)karteNeu()}})}      // BT4: am Seil oder in der Sandgrube, Käfig leer
 for(var i=0;i<TIERE.length;i++){var t=TIERE[i],c=t.c;if(!t.leben)continue;
  if(V2&&(c.x+c.w<V2[0]||c.x>V2[2]||c.fy+c.t<V2[1]||c.fy-c.h>V2[3]))continue;            // Käfig nicht im Bild: das Tier ruht ohne Rechnung
  var alt=bild(t),ax=t.x;
  if(t.st==='walk'){var v=(TEMPO[t.art]||16)*dt,d=t.ziel-t.x;if(Math.abs(d)<=v){t.x=t.ziel;t.st='stand';t.bis=UHR+1+hs(hh(t.id),3,Math.floor(UHR))*3}else{t.x+=d>0?v:-v;t.face=d>0?1:-1;t.weg+=v}}
  else if(UHR>=t.bis){var r=hs(hh(t.id),5,Math.floor(UHR*3)),k=KL[c.klasse],rand=k.zw*.5+3,lo=c.x+rand,hi=c.x+c.w-rand;
   if(t.st==='lie'||r<.6){t.st='walk';t.ziel=hi>lo?lo+hs(hh(t.id),6,Math.floor(UHR*7))*(hi-lo):(lo+hi)/2;if(Math.abs(t.ziel-t.x)<8)t.ziel=t.x<(lo+hi)/2?hi:lo}
   else{t.st='lie';t.bis=UHR+6+r*10}}
  var L=t.leben;L.fps=t.st==='walk'?10:.05;
  if(t.x!==ax||bild(t)!==alt){var bw=L.rect.w/2;L.rect.x=Math.round(t.x-bw);L._fi=-1}}}

// ══════ Antippen: Tierkarte, leerer Käfig, Tafel, Gruft ══════
function kartEl(){return D.querySelector('#ludus4 .l4u .l4karte')||(K&&K._cv&&K._cv().parentNode&&K._cv().parentNode.parentNode.querySelector('.l4karte'))}
var OFFEN_KARTE=null;
function zeigen(id,h){var k=kartEl();if(!k)return null;k.className='l4karte';k.innerHTML='<button class="l4zu" aria-label="Close">×</button>'+h;k.hidden=false;k.dataset.id=id;k.scrollTop=0;OFFEN_KARTE=id;return k}
function artName(t){if(t.art==='katze'&&!(CE7&&t.waName&&t.waName!=='Lion'))return t.weib?'Lioness':'Lion';return t.waName||({hund:'Dog',baer:'Bear',stier:'Bull'})[t.art]||t.art}
// CE5: Rasse, Geschlecht und Fakt. NAMEN = {id:{Schlüssel:Name}, art:{Artname:Schlüssel}, wolf:{Rasse:Schlüssel}}
var CE5=!/[?&]ce5?=0(?![0-9])/.test(root.location&&root.location.search||''),NAMEN=null,CE5L=null,BLATT={};
function ce5Laden(){var k=spielKern();if(!CE5||CE5L||!k||!k.album)return;var A3=BASIS+'../../',q=V?'?v='+V:'',json=function(n){return root.fetch(A3+n+q).then(function(r){if(!r.ok)throw new Error(n+' '+r.status);return r.json()})},
  skript=function(n,g){return root[g]?Promise.resolve():new Promise(function(ok){var s=D.createElement('script');s.src=A3+n+q;s.onload=ok;s.onerror=function(){s.remove();ok()};D.head.appendChild(s)})};
 CE5L=Promise.all([k.album(),json('daten/tiere.json'),json('daten/tierkatalog.json'),skript('tieralbum.js','AT3TIERALBUM').then(function(){return json('daten/hunderassen.json')}).then(function(j){if(root.AT3TIERALBUM)root.AT3TIERALBUM.setzeRassen(j.rassen)}),
   skript('ludus/tierfakten.js','L4TIERFAKTEN').then(function(){return root.L4TIERFAKTEN&&root.L4TIERFAKTEN.laden()})]).then(function(r){if(!r[0])throw new Error('no album');var N={id:{},art:{},wolf:{}};
   r[0].arten.forEach(function(a){N.id[a.id]=a.name;if(!/^hund\./.test(a.id))N.art[a.name]=a.id});[r[1],r[2]].forEach(function(d){d.arten.forEach(function(a){if(a.quelle&&a.quelle.rasse)N.wolf[a.quelle.rasse]=a.id})});NAMEN=N;karteNeu()})
  .catch(function(e){M.fehler='CE5 '+e;root.setTimeout(function(){CE5L=null},4000)})}
// {k: Schlüssel der Liste, name, g: 'm' | 'w' | 'bulle' | ''} oder null, solange die Namen fehlen oder die Rasse nicht feststeht (alte Tiere)
function steckbrief(t){if(!CE5||!NAMEN)return null;var g=t.gw,k=NAMEN.art[t.waName];
 if(t.quelle==='zwinger'){var A=root.AT3TIERALBUM,h=t.hr?{rasse:t.hr}:A&&A.hund?A.hund(t.seed,t.stufe):null;if(!h)return null;g=h.weib;k=NAMEN.wolf[h.rasse]||'hund.'+h.rasse}else if(!k&&t.art==='hund'&&t.rasse)k='hund.'+t.rasse;
 return k&&NAMEN.id[k]?{k:k,name:NAMEN.id[k],g:t.art==='stier'?'bulle':g===0?'m':g===1?'w':''}:null}
function faktBlock(t,s){var A=root.L4ALBUM,F=root.L4TIERFAKTEN;if(!NAMEN||!F)return '';if(!s)return '<div class="ce5"><p>'+ESC(T('ce5.unbekannt'))+'</p></div>';
 var L=F.fakten(s.k),n=L.length,i=BLATT[t.id];if(i==null)i=BLATT[t.id]=n?hh(t.id)%n:0;if(n)i%=n;
 return '<div class="ce5"><b>'+ESC(T('ce5.fakten'))+(n>1?' <span class="leise">'+(i+1)+'/'+n+'</span>':'')+'</b><p>'+ESC(n?L[i]:T('ce5.leer'))+'</p>'+(n>1?'<button class="knopf klein" data-ce5="mehr">'+ESC(T('ce5.mehr'))+'</button> ':'')+
  (A&&A.bereit()?'<button class="knopf klein" data-ce5="liste">'+ESC(T('ce5.liste'))+'</button>':'')+'</div>'}
function ce5Stil(){if(D.getElementById('ce5Css'))return;var c=D.createElement('style');c.id='ce5Css';c.textContent='#ludus4 .ce5{margin:6px 0;padding:5px 0 7px;border-top:1px dotted var(--rand);border-bottom:1px dotted var(--rand)}#ludus4 .ce5 b{font-weight:normal;color:var(--blut)}#ludus4 .ce5 p{margin:2px 0 6px}#ludus4 .ce5 .knopf{min-height:44px}';D.head.appendChild(c)}
// BT5: Schalter „Send to training“ und Knopf je Sorte (tierfreigabe.js), geladen beim ersten Öffnen
var BT5L=0;function bt5(){return root.L4TIERFREIGABE||null}
function bt5Laden(){if(bt5()){bt5().holen();return}if(BT5L||/[?&]bt[125]?=0(?![0-9])/.test(root.location&&root.location.search||''))return;BT5L=1;var s=D.createElement('script');s.src=BASIS+'tierfreigabe.js'+(V?'?v='+V:'');s.onerror=function(){s.remove();BT5L=0;if(root.console)console.warn('BT5: tierfreigabe.js')};D.head.appendChild(s)}
var TK14L=0;function bb(){var X=root.L4BISSBUCH;return X&&!X.AUS?X:null}      // TK14: The Bite Book
function hr11(){var X=root.L4FORMBUCH;return X&&!X.AUS?X:null}      // HR11: The Form Book, geladen von spiel.js
function bf(){var X=root.L4TIERTURNIER;return X&&!X.AUS?X:null}      // TK13: The Beast Fair, geladen von spiel.js
function tk14Laden(){if(bb()){bb().holen();return}if(TK14L||/[?&]tk(14)?=0(?![0-9])/.test(root.location&&root.location.search||''))return;TK14L=1;var s=D.createElement('script');s.src=BASIS+'../../tierring/buch.js'+(V?'?v='+V:'');s.onerror=function(){s.remove();TK14L=0;if(root.console)console.warn('TK14: buch.js')};D.head.appendChild(s)}
function kaefigKarte(c){var t=BELEG[c.id],h='<b>'+ESC(fuell(T('kaefig.name'),{nr:c.nr}))+'</b> <span class="leise">'+ESC(T('kaefig.'+c.klasse))+'</span><br>';
 if(!t){h+=ESC(fuell(T('kaefig.leer'),{nr:c.nr}))+'<br><span class="leise">'+ESC(fuell(T('kaefig.leer2'),{arten:c.arten.map(function(a){return T('art.'+a)}).join(', ')}))+'</span>';zeigen(c.id,h);return true}
 ce5Laden();ce5Stil();var s=steckbrief(t),kv=kartEl(),alt=kv&&!kv.hidden&&kv.dataset.id===c.id&&kv.dataset.tier===t.id,oben=alt?kv.scrollTop:0,fo=alt&&D.activeElement&&kv.contains(D.activeElement)?D.activeElement.getAttribute('data-ce5'):null;
 h='<b>'+ESC(t.name||artName(t))+'</b> <span class="leise">'+ESC(fuell(T('tier.kurz'),{art:s?s.name+(s.g?', '+T('ce5.g.'+s.g):''):artName(t),stufe:t.stufe|0,kaefig:fuell(T('kaefig.name'),{nr:c.nr})}))+'</span><br>';
 var hr6=root.L4LAUFRAD,tun=t.fort===2&&hr6?hr6.text('tun'):T('tun.'+(t.fort?'fort':t.st));h+=ESC(tun.charAt(0).toUpperCase()+tun.slice(1))+'.<br>'+(hr11()&&hr11().titel(t)?hr11().knopf(t)+(bb()?bb().knopf(t):''):(bb()?bb().knopf(t):'')+(hr11()?hr11().knopf(t):''))+(bf()?bf().knopf(t):'')+(bt5()?hr6?hr6.lage5(bt5().block(t),t):bt5().block(t):'')+(hr6?hr6.block(t):'')+faktBlock(t,s);
 if(t.kb)h+=ESC(fuell(T('tier.kb'),{s:t.kb[0]|0,n:t.kb[1]|0}))+'<br>';
 if(t.quelle==='zwinger'){h+=ESC(fuell(T('tier.hatz'),{h:t.hatz|0,b:t.biss|0}))+'<br><span class="leise">'+ESC(T('tier.zwinger'))+'</span><br><span class="leise">'+ESC(T('tier.hundVerkauf'))+'</span><br>'}
 else{h+='<span class="leise">'+ESC(T(t.raub?'tier.raub.her':'tier.fang'))+'</span><br>'+ESC(fuell(T('tier.wert'),{p:t.wert||t.preis|0}))+' ';
  if(!PROBE&&spielKern())h+='<button class="knopf klein'+(ARMIERT===t.id?' an':'')+'" data-sl8-vk="'+ESC(t.id)+'">'+ESC(ARMIERT===t.id?T('tier.wirklich'):fuell(T('tier.verkaufen'),{p:t.preis|0}))+'</button>';h+='<br>'+(t.raub?'<i>'+ESC(T('tier.raub.'+hh(t.id)%3))+'</i><br>':'')}      // WL13: Rabies sagt, warum er für Geraubtes so wenig zahlt

 h+='<span class="leise">'+ESC(T('tier.kampf'))+'</span>';if(!t.streifen&&!t.bildFehler)h+='<br><span class="leise">'+ESC(T('tier.bild'))+'</span>';if(MELD)h+='<br><span class="leise">'+ESC(MELD)+'</span>';
 var k=zeigen(c.id,h);if(!k)return true;k.dataset.tier=t.id;k.scrollTop=oben;if(bt5())bt5().an(k);if(hr6)hr6.an(k);if(bb())bb().an(k,t);if(hr11())hr11().an(k);if(bf())bf().an(k);      // dieselbe Karte neu (alle 5 s): Stelle und Knopf bleiben
 [].forEach.call(k.querySelectorAll('[data-ce5]'),function(x){var w=x.getAttribute('data-ce5');if(w===fo)x.focus({preventScroll:true});x.onclick=function(){if(w==='liste'){root.L4ALBUM.auf({art:s.k});return}BLATT[t.id]++;x.focus({preventScroll:true});kaefigKarte(c)}});
 var b=k.querySelector('[data-sl8-vk]');
 if(b)b.onclick=function(){var id=b.getAttribute('data-sl8-vk');if(ARMIERT!==id){ARMIERT=id;kaefigKarte(c);return}ARMIERT='';var kk=spielKern();if(!kk)return;kk.befehl('wfVerkauf',{id:id});MELD=T(t.raub?'tier.raub.verkauft':'tier.verkauft');
  LETZT_DATEN=0;setTimeout(function(){MELD=''},6000);kaefigKarte(c)};
 return true}
function tafelKarte(){var kv=kartEl(),oben=kv&&!kv.hidden&&kv.dataset.id==='sl8-tafel'?kv.scrollTop:0,n=TIERE.length,h='<b>'+ESC(T('tafel.name'))+'</b><br><span class="leise">'+ESC(T('tafel.sub'))+'</span><br>'+ESC(fuell(T('tafel.zahl'),{n:n,k:KAEFIGE.length}))+'<br>';
 if(!n)h+=ESC(T('tafel.keine'))+'<br>';KAEFIGE.forEach(function(c){var t=BELEG[c.id];if(t)h+='· '+ESC(fuell(T('tafel.zeile'),{nr:c.nr,name:t.name||artName(t),art:artName(t)}))+'<br>'});
 if(OHNE.length)h+='<span class="schlecht">'+ESC(fuell(T('tafel.ohne'),{l:OHNE.map(function(t){return t.name||artName(t)}).join(', ')}))+'</span><br>';
 if(PROBE)h+='<span class="leise">'+ESC(T('tafel.probe'))+'</span><br>';h+='<span class="leise">'+ESC(T('tafel.regel'))+'</span>'+(bt5()?bt5().sorten(OHNE):'');var k=zeigen('sl8-tafel',h);if(k){k.scrollTop=oben;if(bt5())bt5().an(k)}return true}
function gruftKarte(){zeigen('sl8-gruft','<b>'+ESC(T('gruft.name'))+'</b><br><i>'+ESC(T('gruft.sub'))+'</i><br><span class="leise">'+ESC(T('gruft.text'))+'</span>');return true}
function karteNeu(){if(!OFFEN_KARTE)return;var k=kartEl();if(!k||k.hidden||k.dataset.id!==OFFEN_KARTE){OFFEN_KARTE=null;return}
 if(OFFEN_KARTE==='sl8-tafel')tafelKarte();else{var c=kaefigVon(OFFEN_KARTE);if(c)kaefigKarte(c)}}
function kaefigVon(id){for(var i=0;i<KAEFIGE.length;i++)if(KAEFIGE[i].id===id)return KAEFIGE[i];return null}
if(root.addEventListener)root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{};if(d.karte!==ID||!K)return;var c=kaefigVon(d.id);
 if(c){e.preventDefault();kaefigKarte(c)}else if(d.id==='sl8-tafel'){e.preventDefault();tafelKarte()}else if(d.id==='sl8-gruft'){e.preventDefault();gruftKarte()}});

// ══════ Anmelden (beim Öffnen) ══════
var NAMENSBRETT={};
function namensbrettSetzen(c,t){if(!K)return;var id='sl8-brett-'+c.id;K.entferne(id);if(!t)return;var w=Math.min(c.w-12,Math.max(30,String(t.name||'').length*5+10)),x=c.x+Math.round((c.w-w)/2),y=c.fy+c.t-6;
 K.bild({id:id,x:x,y:y-4,w:w,h:16,fy:c.fy+c.t+1,ebene:'sortiert',male:function(g){g.translate(0,4);if(bb()&&bb().titel(t))bb().plakette(g,t.name||artName(t),w);else namensbrett(g,t.name||artName(t),w)}})}
function anmelden(Kk){K=Kk;GEN++;UHR=0;TIERE=[];BELEG={};OHNE=[];ERSATZ={};OFFEN_KARTE=null;ARMIERT='';STREIFEN=[];EIGENE=[];WARTE=[];HAUPT=false;
 B.gehkarte(K,G,[{x:TX0+18,y:FA-58,w:28,h:66}]);K.wegnetz(NETZ);artenAusPlaetzen();
 B.gewoelbe(K,{id:'bs-wand-a',x:16,w:1000,fy:FA,seed:41,treppe:{x:TX0,w:TW,hoehe:Math.round(MASS*1.55),stufen:9},fackeln:[255,890],schild:{x:116,text:T('spruch')},loecher:[24,1006]});
 B.gewoelbe(K,{id:'bs-wand-b',x:112,w:896,fy:FB,seed:42,fackeln:[660,994],loecher:[1000]});
 B.gewoelbe(K,{id:'bs-wand-c',x:112,w:896,fy:FC,seed:43,fackeln:[760,1000],kreide:[124],loecher:[120,996]});
 KAEFIGE.forEach(function(c){var x=c.x,fy=c.fy;K.gehkarte.setze({x:x-L4.RAND-6,y:fy-8,w:c.w+2*L4.RAND+12,h:c.t+10},2);
  K.bild({id:'sl8-hinten-'+c.id,x:x,y:fy-c.h,w:c.w,h:c.h+2,fy:fy+1,ebene:'sortiert',fuss:{x:x,y:fy-2,w:c.w,h:3},male:function(g){hinten(g,c)}});
  K.bild({id:'sl8-vorn-'+c.id,x:x-2,y:fy-c.h,w:c.w+4,h:c.h+c.t+3,fy:fy+c.t,ebene:'sortiert',fuss:{x:x,y:fy+c.t-6,w:c.w,h:6},male:function(g){vorne(g,c)}});
  K.ort({id:c.id,name:fuell(T('kaefig.name'),{nr:c.nr}),sub:T('kaefig.'+c.klasse),rect:{x:x,y:fy-c.h,w:c.w,h:c.h+c.t},tuer:{x:x+c.w/2,y:fy+c.t+8},anker:{x:x+c.w/2,y:fy-c.h-6},platzhalter:false})});
 if(root.AT3HAHNKAEFIG)root.AT3HAHNKAEFIG.anmelden(K);      // HU6b: zwölf Hahnenkisten neben der Treppe
 // Tafel: Kreidestriche „Keepers this month“ (Mitte, links vor den mittleren Käfigen)
 K.bild({id:'sl8-tafel-bild',x:TAFEL.x,y:TAFEL.y,w:22,h:30,fy:FB+1,ebene:'sortiert',male:function(g){R(g,0,0,22,30,HOLZ[2]);R(g,1,1,20,28,'#2b2b2a');R(g,0,0,22,1,HOLZ[1]);
  g.font='4px '+SCHR;g.textAlign='center';g.textBaseline='middle';g.fillStyle=KREIDE;g.fillText(T('tafel.kopf'),11,5,20);g.fillText(T('tafel.monat'),11,10,20);
  for(var q=0;q<3;q++){for(var l=0;l<4;l++)R(g,3+q*6+l,14,1,6,KREIDE);R(g,2+q*6,17,6,1,KREIDE)}for(var l2=0;l2<2;l2++)R(g,4+l2*2,23,1,5,KREIDE)}});
 K.ort({id:'sl8-tafel',name:T('tafel.name'),sub:T('tafel.sub'),rect:{x:TAFEL.x-2,y:TAFEL.y-2,w:26,h:34},tuer:{x:TAFEL.x+11,y:FB+40},platzhalter:false});
 // Gruft der Tiere
 K.bild({id:'sl8-gruft-wand',x:GRUFT.x,y:FC-120,w:GRUFT.w,h:120,fy:FC+1,ebene:'sortiert',male:gruftWand});
 K.bild({id:'sl8-knochen',x:840,y:FC+16,w:100,h:36,fy:FC+50,ebene:'sortiert',fuss:{x:844,y:FC+40,w:92,h:10},male:knochen});K.gehkarte.setze({x:840-L4.RAND-6,y:FC+30,w:100+2*L4.RAND+12,h:24},2);
 K.ort({id:'sl8-gruft',name:T('gruft.name'),sub:T('gruft.sub'),rect:{x:GRUFT.x,y:FC-110,w:GRUFT.w,h:110},tuer:{x:GRUFT.x+40,y:FC+56},platzhalter:false,flach:false});
 if(root.L4TIERGRUBE)root.L4TIERGRUBE.tor(K);      // BT3
 B.ratte(K,{id:'sl8-ratte-a',x0:30,x1:250,fy:FA+1,seed:9});B.ratte(K,{id:'sl8-ratte-c',x0:770,x1:1000,fy:FC+1,seed:4,periode:17});
 U.takt(takt);bt5Laden();tk14Laden();
 if(PROBE)neuBelegen(PROBE.slice());else{neuBelegen([]);LETZT_DATEN=0;holen()}}
function frei(){if(root.AT3HAHNKAEFIG)root.AT3HAHNKAEFIG.abmelden();GEN++;for(var i=0;i<STREIFEN.length;i++){var b=STREIFEN[i];if(b&&b.close)try{b.close()}catch(x){}}STREIFEN=[];WARTE=[];AUFTRAG={};LAUF=0;
 TIERE.forEach(function(t){t.streifen=null;t.bestellt=0;t.leben=null});TIERE=[];BELEG={};K=null;if(WK){try{WK.terminate()}catch(x){}WK=null}}
if(root.addEventListener)root.addEventListener('ludus4u:zu',function(e){if(e.detail&&e.detail.id===ID)frei()});
if(root.addEventListener)root.addEventListener('ludus4u:auf',function(e){if(K&&e.detail&&e.detail.id!==ID)frei()});      // BT3: durchs Tor hinunter statt hinauf

function bodenMaler(){var platten=B.bodenMaler(G,{pfuetzen:[[470,300,8],[320,600,7],[860,612,9],[640,872,6]],licht:[[255,FA+18,44],[890,FA+18,40],[660,FB+18,40],[994,FB+18,34],[760,FC+18,40],[1000,FC+18,34]],
  stufen:{x:TX0,w:TW,y:FA,n:3},knochen:[[980,884],[600,620],[180,320]]});
 return function(g,x,y,w,h){platten(g,x,y,w,h);KAEFIGE.forEach(function(c){var k=KL[c.klasse];if(c.fy+c.t<y||c.fy>y+h||c.x>x+w||c.x+c.w<x)return;var s=c.nr*7,i;   // Stroh im Käfig, festgetreten
  R(g,c.x,c.fy,c.w,c.t,'rgba(40,30,18,.55)');for(i=0;i<k.boden*c.w/28;i++){var sx=c.x+Math.floor(hs(i,1,s)*(c.w-4)),sy=c.fy+Math.floor(hs(i,2,s)*(c.t-2));R(g,sx,sy,3+(i%4),1,STROH[i&3])}
  for(i=0;i<3;i++)R(g,c.x+4+Math.floor(hs(i,3,s)*(c.w-12)),c.fy+4+Math.floor(hs(i,4,s)*(c.t-8)),4,2,'rgba(0,0,0,.35)');
  if(c.klasse!=='klein'){R(g,c.x+6,c.fy+c.t-12,14,6,'#3a3a3e');R(g,c.x+7,c.fy+c.t-11,12,3,'#4e6a74')}})}}     // Wassertrog
var KARTE=null;
function karteAn(){artenAusPlaetzen();KARTE=U.karte({id:ID,ort:'beastrium',name:T('karte'),sign:T('spruch'),w:KW,h:KH,zoom:1.2,fokus:{x:360,y:200},grund:[],
 treppe:{rect:{x:TX0,y:FA-80,w:TW,h:92},tuer:{x:TX0+TW/2,y:FA+22},anker:{x:TX0+TW/2,y:FA-96},text:T('treppe')},boden:bodenMaler(),anmelden:anmelden})}
// Tierschau-Dateien (nur gelesen): Klassen der Käfige und die Belegungsregel. Ohne sie gelten die gleichen Werte von hier.
function tsLaden(){var lade=function(n,g){return new Promise(function(ok){if(root[g])return ok();var s=D.createElement('script');s.src=BASIS+'../../'+n+(V?'?v='+V:'');s.onload=ok;s.onerror=ok;D.head.appendChild(s)})};
 return lade('tierschau-plaetze.js','AT3TIERSCHAU_PLAETZE').then(function(){return lade('tierschau.js','AT3TIERSCHAU')}).then(function(){return/[?&]hu[236]?=0(?![0-9])/.test(root.location.search||'')?0:lade('hahn/handel.js','AT3HAHNHANDEL').then(function(){return lade('hahn/kaefige.js','AT3HAHNKAEFIG')}).then(function(){return root.AT3HAHNKAEFIG&&root.AT3HAHNKAEFIG.bereit})})}      // HU6b
root.L4BEAST={KAEFIGE:KAEFIGE,TAFEL:TAFEL,GRUFT:GRUFT,KL:KL,G:G,NETZ:NETZ,mess:M,belegung:belegung,sorteVon:sorteVon,
 probe:function(L){PROBE=L?L.map(function(t,i){return Object.assign({id:'probe-'+i,name:'Sample '+(i+1),stufe:2,preis:40,quelle:'fang',seed:hh('p'+i)},t)}):null;if(PROBE)PROBE.forEach(function(t){t.sorte=t.sorte||sorteVon(t);if(t.weib==null)t.weib=t.art==='katze'?1:0});if(K)neuBelegen(PROBE?PROBE.slice():[]);return PROBE},
 tiere:function(){return TIERE.map(function(t){return{id:t.id,art:t.art,sorte:t.sorte,echt:t.echt|0,name:t.name,kaefig:t.c.nr,x:t.x,fy:t.fy,st:t.st,bild:!!t.streifen,fehler:!!t.bildFehler}})},ohne:function(){return OHNE.slice()},
 zustand:function(t){var x=TIERE.filter(function(q){return q.id===t})[0];return x},
 setze:function(id,o){var x=TIERE.filter(function(q){return q.id===id})[0];if(!x)return false;for(var k in o)x[k]=o[k];if(x.leben){x.leben.rect.x=Math.round(x.x-x.leben.rect.w/2);x.leben._fi=-1}if(K)K.neuZeichnen();return true},
 bilder:function(){return TIERE.map(function(t){return{name:t.name,streifen:t.streifen,n:BILDER,steht:GEH}})},      // CE7: nur für Tests (at3-ce7)
 karteNeu:karteNeu,holen:holen,schilder:function(){if(!K)return;KAEFIGE.forEach(function(c){namensbrettSetzen(c,BELEG[c.id]||null)});K.neuZeichnen()},      // TK14: Namensbretter neu, wenn ein Titel dazukommt
speicher:function(){var b=0;TIERE.forEach(function(t){if(t.streifen)b+=t.streifen.cw*BILDER*t.streifen.ch*4});return b},
 bereit:Promise.all([root.fetch?root.fetch(BASIS+'../../sprache/unten-beastrium-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error('unten-beastrium-en.json '+r.status);return r.json()}):Promise.reject(new Error('fetch')),tsLaden()])
  .then(function(r){TX=r[0];karteAn()}).catch(function(e){M.fehler=String(e);if(root.console)console.warn('SL8 texts:',e)})};
})(typeof self!=='undefined'?self:this);
