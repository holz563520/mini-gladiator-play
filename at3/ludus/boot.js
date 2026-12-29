// WAS DIE DATEI TUT: SK28 (SEKTE_FAHRPLAN.md): das Boot „Unsinkable I“ am Weg zum Markt (self.L4BOOT). Musterstück: Die Datei tut von selbst nichts, erst L4BOOT.start() stellt es auf das Spielfeld (Prüfseite ../kult/boot-probe.html).
// · Platz: Wiese südlich von Karrenplatz V, Weltpunkt ORT. Bug nach links zur Pfütze, Heck und Steg zur Straße. Geprüft gegen Karrenbahnen, Ochsen, Kunden, Schaulustige und Schilder (tests/at3-sk28-browser.cjs).
// · Ablauf: Ein Gast kommt, Bung setzt ihm den Deckel auf, er steigt über den Steg ein. Bei sechs Leuten oder um 18 Uhr schiebt Bung das Boot vier Schritte in die See und wieder zurück, danach gehen alle mit Hut nach Hause.
//   Dazwischen zwölf kleine Szenen (SZENEN), Marotten und Sprüche aus gemischten Stapeln. Refund und die Krähe werden aus marktleben.js geliehen; sind sie nicht frei, fällt nur ihre Szene aus.
// · Bilder: boot.png und boot.json (tools/sk-boot-bild.cjs), Sandor unverändert aus ../komitee/bliss.*. Alles fertig vorgezeichnet; je Bild nur drawImage kleiner Zellen (beim Laden in Häppchen herausgeschnitten, danach wird der Bogen freigegeben), Lagen auf ganzen Bildpunkten.
// · Reihenfolge: Boden → See, Schilder, Steg → wer auf dem Steg geht → Mast, Segel → hintere Bordwand → hintere und vordere Bank → Sandor, Steuerrad → Bordwand, Räder, Ruder → alle davor nach ihrer Fußlinie.
// · Feste Schnittstelle: L4BOOT.lage() → {an:[Gäste], dx, faehrt}, dx in Weltpunkten (0 bis 46, so weit ist es in die See geschoben). Gäste sind hier noch Beispiele aus dem Bogen, echte kommen mit SK29 (gast(), aussteigen()).
// · Leistung: 20 Bilder je Sekunde, nur im Bildausschnitt; außer Sicht steht alles still. „Bewegung reduzieren“: Standbild. Nichts im Spielstand, kein Spielzufall. Texte sprache/kult-boot-en.json.
(function(root){
'use strict';
var L4=root.L4,D=root.document;if(!L4||!D||root.L4BOOT)return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VQ=V?'?v='+V:'';
var ORT={x:535,y:2018},RECT={x:360,y:1874,w:380,h:174},SPERRE={x:372,y:1996,w:344,h:44},WEG=92,PLAETZE=6,HAEPPCHEN=3,RUHE=64,LOSE=11;
// Bänke: [x, y der Füße, hintere Reihe]. Reihenfolge = in dieser Folge wird besetzt
var BANK=[[-52,-31,1],[62,-28,0],[-18,-28,0],[14,-31,1],[-84,-28,0],[92,-32,1]];
// Lichter für ludus/nacht.js, relativ zu ORT in Weltpunkten
var LICHT=[['sk28-boot','o',84,-62,58,48,1,'255,170,70',.3],['sk28-boot','o',-88,-78,40,30,.95,'255,190,90',.3],['sk28-boot','o',-38,-26,12,10,.9,'255,170,70',.2]];
var B=null,J=null,BL=null,BJ=null,TX=null,S=null,LT=-1,AN=false,VERSTECKT=false,MESS={bereit:false,fehler:'',n:0,ms:0,max:0,teile:0,zellen:0,szenen:{},sprueche:0,bytes:0},TAU=Math.PI*2;
var jetzt=function(){return root.performance.now()};
function stunde(){var G=root.L4GEB;return G&&G.stunde?G.stunde():12}
// ══════ Zellen: jedes Bild wird beim Laden einmal klein herausgeschnitten, höchstens HAEPPCHEN ms am Stück. Danach fasst niemand mehr die großen Bögen an (MF1) ══════
var ZE={b:[],s:[]};
function zelle(bogen,i){var c=ZE[bogen][i];if(c)return c;var b=(bogen==='b'?J:BJ).b[i],o=b[0]+','+b[1]+','+bogen;c=ZE[o];if(!c){c=ZE[o]=L4._leinwand(b[2],b[3]);c.getContext('2d').drawImage(bogen==='b'?B:BL,b[0],b[1],b[2],b[3],0,0,b[2],b[3]);MESS.bytes+=b[2]*b[3]*4;MESS.zellen++}return ZE[bogen][i]=c}
function schneiden(){var L=[],k,n=0;J.b.forEach(function(b,i){L.push(['b',i])});['stehen','reden','ruf','zuhoeren'].concat(MAR.sandor).forEach(function(f){BJ.folgen[f].b.forEach(function(i){L.push(['s',i])})});
 return new Promise(function(ok){(function weiter(){var t0=jetzt();while(n<L.length&&jetzt()-t0<HAEPPCHEN){k=L[n++];zelle(k[0],k[1])}MESS.bauMax=Math.max(MESS.bauMax||0,jetzt()-t0);if(n<L.length)root.setTimeout(weiter,8);else{B=BL=null;ok(true)}})()})}
function leg(g,bogen,i,x,y,li){var b=(bogen==='b'?J:BJ).b[i],c=zelle(bogen,i);x=Math.round(x);y=Math.round(y);MESS.teile++;if(li){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(c,-b[4],y-b[5]);g.restore()}else g.drawImage(c,x-b[4],y-b[5])}
function teil(g,n,k,x,y,li){var T=J.teile[n];leg(g,'b',T[((k|0)%T.length+T.length)%T.length],x,y,li)}
function schatten(g,x,y,rx,ry){g.fillStyle='rgba(20,12,6,.3)';x=Math.round(x);y=Math.round(y);for(var j=-ry;j<=ry;j++){var w=Math.round(rx*Math.sqrt(1-j*j/(ry*ry+.1)));g.fillRect(x-w,y+j,w*2,1)}}
// ══════ Leute ══════ a = {n: Figur, x, y (Bildpunkte ab ORT), li, f: Folge, t, einmal, hut}
function folge(a){return a.n==='sandor'?BJ.folgen[a.f]:J.fig[a.n][a.f]}
function nr(a){var F=folge(a),k=a.bild!=null?a.bild:Math.floor(a.t*F.fps);return F.b[a.einmal?Math.min(k,F.b.length-1):((k%F.b.length)+F.b.length)%F.b.length]}
function dauer(a,f){var F=a.n==='sandor'?BJ.folgen[f]:J.fig[a.n][f];return F.b.length/F.fps}
function male1(g,a,x,y,ohneSchatten){var i=nr(a),b=(a.n==='sandor'?BJ:J).b[i];if(!ohneSchatten)schatten(g,x,y,a.n==='bung'?34:22,5);leg(g,a.n==='sandor'?'s':'b',i,x,y,a.li);
 if(a.hut&&b[7])teil(g,'hut',0,x+(a.li?-1:1)*b[7][0],y+b[7][1]+12-(a.hutHoch||0))}
function kopf(a){var i=nr(a),b=(a.n==='sandor'?BJ:J).b[i],k=b[7]||[0,-110],p=ort(a);return{x:ORT.x+(p[0]+(a.li?-k[0]:k[0]))/2,y:ORT.y+(p[1]+k[1])/2-(a.hut?6:0)}}
// Wer an Bord ist, fährt mit
function ort(a){return a.bord?[a.x+S.dx,a.y+S.wipp]:[a.x,a.y]}

// ══════ Abläufe ══════ function*, yield = nächster Takt
function*warte(s){var t=S.t+s;while(S.t<t)yield}
function pose(a,f,o){a.f=f;a.t=0;a.bild=null;a.einmal=!!(o&&o.einmal)}
function*spiel(a,f,mal,o){pose(a,f,o);yield*warte(dauer(a,f)*(mal||1))}
function*geh(a,x,y,v,o){var F=J.fig[a.n]||{};v=v||F.v||60;pose(a,'gehen');if(!(o&&o.li!=null))a.li=x<a.x-2?true:x>a.x+2?false:a.li;else a.li=o.li;for(;;){var dx=x-a.x,dy=y-a.y,d=Math.hypot(dx,dy*1.3),s=v*S.dt;if(d<=s||d<.6){a.x=x;a.y=y;break}a.x+=dx/d*s;a.y+=dy/d*s;yield}pose(a,'stehen')}
function sage(a,s,ms){if(!s)return 0;ms=ms||1300+s.length*46;S.rede(a,s,ms);return ms/1000}
function*sagt(a,s,o){var d=sage(a,s);yield*warte(d*(o||.92))}
// Alle Läufe eines Schritts nebeneinander, bis der letzte fertig ist
function*zusammen(L){var n=L.length;while(n){n=0;for(var i=0;i<L.length;i++)if(L[i]){if(L[i].next().done)L[i]=null;else n++}if(n)yield}}
function*nach(s,l){yield*warte(s);yield*l}
function an(){return S.bank.filter(Boolean)}
function einer(L){return L.length?L[Math.floor(S.zf()*L.length)]:null}
function spritz(x,y,n,vx,hoch){n=Math.min(n,LOSE-S.lose.length);for(var i=0;i<n;i++)S.lose.push({n:'tropfen',k:i%3,x:x+(S.zf()-.5)*14,y:y,vx:(vx||0)*(.6+S.zf()*.6)+(S.zf()-.5)*40,vy:-(hoch||90)*(.5+S.zf()*.7),b:y+20+S.zf()*22,bis:S.t+1.4})}
// Bilge schöpft links aus der See und wirft nach rechts an die Bordwand
function*wurf(leise){var a=S.bilge;if(Math.abs(a.x-S.heimI[0])>2)yield*geh(a,S.heimI[0],S.heimI[1]);a.li=true;yield*spiel(a,'schoepfen',1,{einmal:1});a.li=false;pose(a,'werfen',{einmal:1});yield*warte(.3);spritz(a.x+44,a.y-64,leise?5:15,150,leise?60:130);yield*warte(.5);pose(a,'stehen')}
function alle(f,o){an().forEach(function(p,i){pose(p,f,o);p.t=i*.11})}
var SZENEN={
 welle:function*(){yield*wurf();sage(S.sandor,TX.szenen.welle[0]);pose(S.sandor,'ruf',{einmal:1});alle('halten');yield*wurf();var g=einer(an());if(g)yield*sagt(g,TX.szenen.welle[1]);else yield*warte(1);alle('stehen');pose(S.bilge,'reden');yield*sagt(S.bilge,TX.szenen.welle[2])},
 deckel:function*(){S.klapper=1;yield*warte(.7);pose(S.sandor,'zuhoeren');S.sandor.li=true;pose(S.bung,'vergessen',{einmal:1});sage(S.sandor,TX.szenen.deckel[0]);yield*warte(2);S.klapper=2;yield*sagt(S.bung,TX.szenen.deckel[1]);pose(S.sandor,'segen',{einmal:1});yield*sagt(S.sandor,TX.szenen.deckel[2]);S.klapper=1;yield*warte(1);S.klapper=0;pose(S.bung,'nicken');yield*sagt(S.sandor,TX.szenen.deckel[3])},
 schnarchen:function*(){var i=S.bilge;pose(S.bung,'schnarchen');S.zzz=1;yield*warte(1.6);yield*sagt(S.sandor,TX.szenen.schnarchen[0]);var g=einer(an())||i;yield*sagt(g,TX.szenen.schnarchen[1]);yield*geh(i,S.bung.x-94,S.bung.y+8,120);pose(i,'werfen',{einmal:1});yield*warte(.3);spritz(i.x+40,i.y-64,16,120,110);yield*warte(.25);S.zzz=0;pose(S.bung,'jubeln');yield*sagt(S.bung,TX.szenen.schnarchen[2]);pose(S.bung,'stehen');sage(S.sandor,TX.szenen.schnarchen[3]);yield*geh(i,S.heimI[0],S.heimI[1])},
 steuer:function*(){S.dreht=9;pose(S.sandor,'ruf',{einmal:1});S.sandor.li=false;yield*sagt(S.sandor,TX.szenen.steuer[0]);while(S.dreht>.2)yield;pose(S.sandor,'reden');yield*sagt(S.sandor,TX.szenen.steuer[1]);var g=einer(an());if(g){pose(g,'fragen');yield*sagt(g,TX.szenen.steuer[2]);pose(g,'stehen');yield*sagt(S.sandor,TX.szenen.steuer[3]);pose(S.bung,'nicken');yield*warte(1.4)}},
 polieren:function*(){pose(S.bung,'polieren');yield*warte(1.6);yield*sagt(S.bung,TX.szenen.polieren[0]);S.sandor.li=false;yield*sagt(S.sandor,TX.szenen.polieren[1]);pose(S.bung,'nicken');yield*sagt(S.bung,TX.szenen.polieren[2]);pose(S.sandor,'schale');yield*sagt(S.sandor,TX.szenen.polieren[3])},
 stolpern:function*(){var i=S.bilge;yield*geh(i,-70,42,90);pose(i,'stolpern',{einmal:1});spritz(i.x+36,i.y-24,12,130,60);yield*warte(.3);alle('halten');pose(S.sandor,'ruf',{einmal:1});yield*sagt(S.sandor,TX.szenen.stolpern[0]);pose(i,'reden');yield*sagt(i,TX.szenen.stolpern[1]);yield*sagt(einer(an())||S.bung,TX.szenen.stolpern[2]);alle('stehen');pose(i,'drehen');yield*warte(1.2);yield*geh(i,S.heimI[0],S.heimI[1])},
 trinken:function*(){var i=S.bilge;pose(i,'trinken',{einmal:1});yield*warte(1.8);yield*sagt(S.bung,TX.szenen.trinken[0]);yield*sagt(i,TX.szenen.trinken[1]);yield*sagt(S.bung,TX.szenen.trinken[2]);pose(i,'lueften',{einmal:1});yield*sagt(i,TX.szenen.trinken[3]);pose(i,'stehen')},
 frage:function*(){var g=einer(an());if(!g)return;pose(g,'fragen');yield*sagt(g,TX.szenen.frage[0]);S.sandor.li=false;pose(S.sandor,'umarmen',{einmal:1});yield*sagt(S.sandor,TX.szenen.frage[1]);pose(g,'stehen');yield*sagt(g,TX.szenen.frage[2]);pose(S.sandor,'laecheln',{einmal:1});yield*sagt(S.sandor,TX.szenen.frage[3])},
 kraehe:function*(){var M=root.L4MARKTLEBEN,X=ORT.x-83,Y=ORT.y-36,da=0,L=M&&M.leih?M.leih({n:'sk28-kraehe',braucht:['kraehe'],f:function*(Q,W){var k=W.kraehe();if(!k)return;yield*W.flug(k,X,Y,ORT.y+6,150,30);da=1;for(var i=0;i<5;i++){k.tut='pickt';yield*W.warte(.8);k.tut='';yield*W.warte(.5)}}}):null;if(!L)return;S.leih=L;S.frei=1;while(!da&&!L.zuende)yield;S.frei=0;if(!da){S.leih=null;return}S.sandor.li=true;pose(S.sandor,'ruf',{einmal:1});yield*sagt(S.sandor,TX.szenen.kraehe[0]);yield*sagt(S.bilge,TX.szenen.kraehe[1]);yield*sagt(S.sandor,TX.szenen.kraehe[2]);while(!L.zuende)yield;S.leih=null},
 hund:function*(){var M=root.L4MARKTLEBEN,da=0,L=M&&M.leih?M.leih({n:'sk28-hund',braucht:['hund'],f:function*(Q,W){var h=W.hund();h.k='';var oben=ORT.y-66,li=ORT.x-190;/* außen herum, nie durch das Boot */if(h.x>li&&(!(yield*W.lauf(h,Math.max(h.x,ORT.x+190),oben,74))||!(yield*W.lauf(h,li,oben,74))))return;if(!(yield*W.lauf(h,ORT.x-169,ORT.y+2,60)))return;da=1;h.li=false;h.tut='graben';yield*W.warte(7);h.tut='';yield*W.lauf(h,li,oben,60)}}):null;if(!L)return;S.leih=L;var t=S.t;S.frei=1;while(!da&&!L.zuende&&S.t<t+26)yield;S.frei=0;if(!da){M.beende(L);S.leih=null;return}S.bilge.li=true;pose(S.bilge,'reden');yield*sagt(S.bilge,TX.szenen.hund[0]);pose(S.sandor,'ruf',{einmal:1});alle('halten');yield*sagt(S.sandor,TX.szenen.hund[1]);alle('stehen');yield*sagt(S.bilge,TX.szenen.hund[2]);S.frei=1;while(!L.zuende)yield;S.frei=0;S.leih=null},
 gluehen:function*(){var b=S.bung,x=b.x;yield*geh(b,-150,40,110);b.li=true;yield*sagt(b,TX.szenen.gluehen[0]);S.klapper=2;yield*sagt(S.bilge,TX.szenen.gluehen[1]);S.klapper=0;pose(b,'nicken');yield*sagt(b,TX.szenen.gluehen[2]);yield*geh(b,x,S.heimB[1],110);b.li=false},
 schlaf:function*(){S.zzz=2;yield*sagt(S.bilge,TX.szenen.schlaf[0]);yield*wurf(1);yield*sagt(S.bilge,TX.szenen.schlaf[1]);yield*warte(1);pose(S.sandor,'schale');yield*sagt(S.sandor,TX.szenen.schlaf[2]);S.zzz=0}};
var NACHTS={gluehen:1,schlaf:1};
// Ein Gast kommt von der Straße, bekommt den Deckel und steigt ein
function freierPlatz(){for(var i=0;i<PLAETZE;i++)if(!S.bank[i])return i;return-1}
function*einsteigen(k){var p=freierPlatz();if(p<0)return;var t=TX.gast[k%TX.gast.length],a=S.gast={n:'gast'+k,k:k,x:352,y:170,f:'gehen',t:0,li:true,hut:0},b=S.bung,q=BANK[p];b.li=false;pose(b,'stehen');yield*geh(a,346,34);yield*geh(a,340,33);a.li=true;
 yield*sagt(a,t[0]);pose(b,'reden');yield*sagt(b,t[1]);pose(b,'stehen');pose(a,'fragen');yield*sagt(a,t[2]);pose(b,'reden');yield*sagt(b,t[3]);pose(a,'stehen');yield*geh(b,280,S.heimB[1],90);pose(b,'geben',{einmal:1});yield*warte(.62);a.hut=1;a.hutHoch=3;yield*warte(.12);a.hutHoch=0;pose(a,'hut',{einmal:1});yield*warte(.4);sage(a,t[4]);S.sandor.li=false;pose(S.sandor,'segen',{einmal:1});yield*zusammen([geh(b,S.heimB[0],S.heimB[1],90,{li:false}),warte(1.5)]);yield*sagt(S.sandor,t[5],.7);
 yield*geh(a,262,6);a.steg=1;yield*geh(a,186,-60,46);a.steg=0;a.bord=1;a.innen=1;a.li=true;S.gast=null;S.bank[p]=a;a.y=q[1];yield*geh(a,q[0],q[1],80);a.li=S.zf()<.4;pose(a,'jubeln');yield*warte(.9);pose(a,'stehen')}
// Vier Schritte in die See und zurück. S.dx läuft von 0 bis −WEG
function*schub(von,bis,s){var t=S.t;while(S.t<t+s){var u=(S.t-t)/s;S.dx=von+(bis-von)*u*u*(3-2*u);yield}S.dx=bis}
function*fahrt(abend){var b=S.bung,i=S.bilge,L=an();S.faehrt=true;S.fahrten++;pose(S.sandor,'ruf',{einmal:1});S.sandor.li=true;sage(S.sandor,abend?TX.fahrt.abend[0]:S.zieh('voll',TX.fahrt.voll));alle('jubeln');L.forEach(function(p){p.li=true});yield*geh(b,222,14);b.li=true;alle('halten');pose(b,'schieben');b.schiebt=1;S.dreht=3;
 for(var k=0;k<4;k++){sage(b,TX.fahrt.ruck[k],760);if(k===0)S.spur=1;yield*schub(-WEG*k/4,-WEG*(k+1)/4,.75);if(k===1||k===3){i.li=false;pose(i,'werfen',{einmal:1});spritz(i.x+44,i.y-64,18,110,140)}if(k===2){spritz(-262,20,16,-60,120);sage(S.sandor,S.zieh('see',TX.fahrt.see))}yield*warte(.3)}
 spritz(-270,18,22,-50,150);b.schiebt=0;pose(b,'jubeln');alle('jubeln');pose(i,'jubeln');yield*warte(1);var g=L[Math.floor(S.zf()*L.length)]||i;alle('stehen');yield*sagt(g,S.zieh('fg',TX.fahrt.gast),.8);sage(S.sandor,S.zieh('zu',TX.fahrt.zurueck));pose(i,'stehen');alle('halten');b.zieht=1;pose(b,'schieben');yield*schub(-WEG,0,2.6);b.zieht=0;S.dx=0;S.spur=0;pose(b,'stehen');alle('stehen');S.faehrt=false;
 pose(S.sandor,'umarmen',{einmal:1});yield*zusammen([sagt(S.sandor,TX.fahrt.ende[0],.7),geh(b,S.heimB[0],S.heimB[1])]);b.li=false;yield*heim()}
// Alle gehen über den Steg nach Hause, mit Hut
function*einerHeim(a,p,mit){yield*geh(a,176,a.y,80);S.bank[p]=null;a.bord=0;a.steg=1;a.x=184;a.y=-60;S.wegG.push(a);yield*geh(a,262,6,56);a.steg=0;if(mit)sage(a,mit);yield*geh(a,346,34);yield*geh(a,352,176);S.wegG.splice(S.wegG.indexOf(a),1)}
function*heim(){var L=S.bank.map(function(a,p){return a&&[a,p]}).filter(Boolean).sort(function(m,n){return n[0].x-m[0].x}),T=S.misch(TX.heim);pose(S.bung,'nicken');yield*zusammen(L.map(function(e,k){return nach(k*1.7,einerHeim(e[0],e[1],k%2===0?T[k%T.length]:null))}));pose(S.bung,'stehen')}

// ══════ Bühne ══════
function neu(o){var saat=o.saat||20261229,stapel={},zf=function(){saat=saat*16807%2147483647;return saat/2147483647};
 S={t:0,dt:0,stunde:12,zf:zf,dx:0,wipp:0,faehrt:false,fahrten:0,bank:[null,null,null,null,null,null],gast:null,wegG:[],lose:[],klapper:0,dreht:0,rad:0,zzz:0,spur:0,leih:null,lauf:null,name:'',pause:1.2,letzte:{},naechster:0,abendTag:false,redet:[],marotte:{},
  sandor:{n:'sandor',x:-122,y:-38,f:'stehen',t:0,li:false,bord:1},bung:{n:'bung',x:264,y:30,f:'stehen',t:0,li:false},bilge:{n:'bilge',x:-206,y:40,f:'stehen',t:.4,li:false},heimB:[264,30],heimI:[-206,40]};
 S.misch=function(A){A=A.slice();for(var i=A.length-1;i>0;i--){var j=Math.floor(zf()*(i+1)),q=A[i];A[i]=A[j];A[j]=q}return A};
 // gemischter Stapel: nichts kommt wieder, bevor alles andere dran war, und nie gleich nach dem Mischen
 S.zieh=function(k,L){var s=stapel[k];if(!s)s=stapel[k]={l:[],z:null};if(!s.l.length){s.l=S.misch(L);if(L.length>1&&s.l[s.l.length-1]===s.z)s.l.unshift(s.l.pop())}return s.z=s.l.pop()};
 S.rede=function(a,s,ms){MESS.sprueche++;S.redet=S.redet.filter(function(r){if(r.a===a&&L4.zeige)L4.zeige(r.wo,null);return r.bis>S.t&&r.a!==a});if(S.redet.length>1){var alt=S.redet.shift();if(L4.zeige)L4.zeige(alt.wo,null)}var k=kopf(a),wo={x:k.x,y:k.y-6};S.redet.push({a:a,s:s,bis:S.t+ms/1000,wo:wo});if(L4.zeige)L4.zeige(wo,'“'+s+'”',{ms:ms,wer:function(){var q=kopf(a);return{x:q.x,y:q.y-2}}})};
 for(var i=0;i<(o.an==null?0:o.an);i++){var q=BANK[i];S.bank[i]={n:'gast'+((i+2)%8),k:(i+2)%8,x:q[0],y:q[1],f:'stehen',t:i*.7,li:i%3===1,hut:1,bord:1,innen:1}}S.naechster=0;return S}
function nacht(){return S.stunde>=19.6||S.stunde<6.3}
function frischerGast(){var da={},i;an().concat(S.wegG).forEach(function(a){da[a.k]=1});for(i=0;i<8;i++){var k=(S.naechster+i)%8;if(!da[k]){S.naechster=k+1;return k}}return 0}
function starte(n,k){if(S.lauf)abbruch();S.name=n;MESS.szenen[n]=(MESS.szenen[n]||0)+1;S.letzte[n]=S.t;S.lauf=n==='gast'?einsteigen(k==null?frischerGast():k):n==='fahrt'?fahrt(k):SZENEN[n]();return true}
function abbruch(){if(S.leih&&root.L4MARKTLEBEN){try{root.L4MARKTLEBEN.beende(S.leih)}catch(e){}}S.leih=null;S.lauf=null;S.name='';S.klapper=S.zzz=S.frei=0;S.dx=0;S.faehrt=false;S.spur=0;S.gast=null;S.wegG=[];S.bung.schiebt=S.bung.zieht=0;S.bung.x=S.heimB[0];S.bung.y=S.heimB[1];S.bung.li=false;S.bilge.x=S.heimI[0];S.bilge.y=S.heimI[1];S.bank.forEach(function(a,p){if(a&&!a.bord)S.bank[p]=null;else if(a){a.x=BANK[p][0];a.y=BANK[p][1];pose(a,'stehen')}});[S.sandor,S.bung,S.bilge].forEach(function(a){pose(a,'stehen')})}
// Was als Nächstes geschieht: volles Boot fährt, sonst wechseln Gast, Szene und Spruch
function naechstes(){var n=an().length,na=nacht();if(!na&&n>=PLAETZE)return starte('fahrt');if(S.stunde>=18&&S.stunde<19.6&&!S.abendTag&&n){S.abendTag=true;return starte('fahrt',true)}if(S.stunde<18)S.abendTag=false;
 var seitGast=S.letzte.gast===undefined?1e9:S.t-S.letzte.gast;if(!na&&S.stunde<18&&seitGast>34&&n<PLAETZE)return starte('gast');
 var K=Object.keys(SZENEN).filter(function(k){return!!NACHTS[k]===na&&(S.letzte[k]===undefined||S.t-S.letzte[k]>RUHE)&&!(k==='frage'&&!n)});if(K.length&&S.zf()<.62){K.sort(function(a,b){return(S.letzte[a]===undefined?-1:S.letzte[a])-(S.letzte[b]===undefined?-1:S.letzte[b])});var f=K.filter(function(k){return S.letzte[k]===undefined});return starte(f.length?f[Math.floor(S.zf()*f.length)]:K[0])}
 S.name='spruch';S.lauf=spruch(na,n)}
var MAR={sandor:['draht','segen','schale','sand','glanz','umarmen','laecheln','schweben'],bung:['vergessen','polieren','bauch','nicken'],bilge:['lueften','drehen','trinken','stolpern']};
function*spruch(na,n){var w=S.zieh('wer',n?['sandor','bung','bilge','g','sandor','g']:['sandor','bung','bilge']),a=w==='g'?einer(an()):S[w],L=na&&S.zf()<.7?'n':w==='sandor'?'s':w==='bung'?'b':w==='bilge'?'i':'g';if(!a)return;pose(a,w==='g'?'fragen':w==='sandor'&&S.zf()<.5?S.zieh('ms',MAR.sandor):'reden');yield*sagt(a,S.zieh('sp'+L,TX.sprueche[L]));pose(a,'stehen')}
// Nebenher: Wer gerade nichts zu tun hat, zeigt eine Marotte, niemand steht je ganz still
function nebenher(){['sandor','bung','bilge'].forEach(function(w){var a=S[w],m=S.marotte[w]||(S.marotte[w]={ab:S.t+1+S.zf()*4});if(a.f==='gehen'||a.schiebt||a.zieht)return;if(a.einmal&&a.t>dauer(a,a.f)+.5||!S.lauf&&a.f!=='stehen'&&a.t>dauer(a,a.f)*2.5)pose(a,'stehen');if(S.t>m.ab&&a.f==='stehen'&&!S.faehrt&&(!S.lauf||S.frei||S.name==='spruch'||S.name==='gast'&&w!=='bung')){pose(a,S.zieh('m'+w,MAR[w]),{einmal:1});if(nacht()&&w==='bung')pose(a,'schnarchen');if(a.f==='stolpern')spritz(a.x+30,a.y-24,8,110,50);m.ab=S.t+4+S.zf()*5}});
 S.bank.forEach(function(a){if(!a||a.f!=='stehen')return;if(!S.faehrt&&S.zf()<.0022*S.dt*20)a.li=!a.li;if(nacht())a.bild=3;else a.bild=null})}
function takt(dt){dt=Math.min(dt,.1);S.dt=dt;S.t+=dt;S.stunde=stunde();[S.sandor,S.bung,S.bilge,S.gast].concat(S.bank,S.wegG).forEach(function(a){if(a)a.t+=dt});
 if(S.lauf){if(S.lauf.next().done){S.lauf=null;S.name='';S.pause=.5+S.zf()*1.1;S.klapper=0;S.zzz=0;[S.bung,S.bilge].forEach(function(a){if(a.f==='reden')pose(a,'stehen')});S.bung.li=false}}else{S.pause-=dt;if(S.pause<=0)naechstes()}nebenher();
 if(S.dreht>0){S.rad+=S.dreht*dt*14;S.dreht=Math.max(0,S.dreht-dt*2.6)}S.wipp=Math.round(Math.sin(S.t*2.2)*(S.faehrt?2:1));
 if(S.bung.schiebt||S.bung.zieht){S.bung.x=222+S.dx;S.bung.bild=Math.floor((-S.dx)/7)%8}
 if(!S.lauf&&S.zf()<dt*.05&&!nacht())S.dreht=1.2;
 S.lose=S.lose.filter(function(q){if(S.t>q.bis)return false;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=330*dt;return q.y<q.b})}

// ══════ Malen ══════ alles in Bildpunkten ab ORT
function male0(g){var t=S.t,dx=S.dx,w=S.wipp,na=S.stunde>=18.4||S.stunde<6.6,P,i;MESS.teile=0;g.imageSmoothingEnabled=false;
 teil(g,'boden',0,0,0);teil(g,'see',t*5,-246,16);teil(g,'seeschild',0,-304,-4);teil(g,'tafel',0,220,-6);teil(g,'steg',0,174,0);
 P=[S.gast].concat(S.wegG).filter(function(a){return a&&a.steg});P.forEach(function(a){male1(g,a,a.x,a.y,1)});
 g.fillStyle='rgba(20,12,6,.34)';for(i=0;i<9;i++){var b=164-Math.abs(i-4)*(i<4?9:5);g.fillRect(Math.round(-b*.92+dx),-3+i,Math.round(b*1.92),1)}
 teil(g,'mast',0,dx,w);teil(g,'segel',t*(S.faehrt?11:7),dx,w);teil(g,'wimpel',t*8,dx,w);for(i=0;i<3;i++)teil(g,'leine',i,130+i*4+dx,-226+i*25+w+Math.round(Math.sin(t*2+i)*1.2));
 teil(g,'innen',0,dx,w);
 g.save();g.beginPath();g.rect(-400,-400,900,336+w);g.clip();      // Füße an Bord bleiben hinter der Bordwand, auch am hochgezogenen Bug
 for(var r=1;r>=0;r--)S.bank.forEach(function(a,p){if(a&&BANK[p][2]===r){male1(g,a,a.x+dx,a.y+w+(a.f==='stehen'?Math.round(Math.sin(t*2.6+p*1.3)*.7):0),1);if(S.zzz===2||nacht())zzz(g,a.x+dx+8,a.y+w-126,t+p)}});
 male1(g,S.sandor,S.sandor.x+dx,S.sandor.y+w,1);g.restore();
 teil(g,'steuerfuss',0,132+dx,-114+w);teil(g,'steuer',Math.floor(S.rad),132+dx,-120+w);
 teil(g,na?'laterne':'laterneaus',t*9,160+dx,-152+w);
 // Topf auf dem Bug: Deckel klappert, darunter scheint etwas
 var kl=S.klapper?Math.round(Math.abs(Math.sin(t*(S.klapper>1?23:15)))*(S.klapper>1?5:3)):0,tx=-180+dx,ty=-176+w;teil(g,'topf',0,tx,ty);if(na||kl)teil(g,'schimmer',t*8,tx,ty+1);teil(g,'topfdeckel',0,tx+(kl?Math.round(Math.sin(t*31)):0),ty-2-kl-(na?1:0));
 teil(g,'rumpf',0,dx,w);teil(g,'front',0,-134+dx,-94+w);teil(g,'anker',0,-164+dx+Math.round(Math.sin(t*1.9)*2),-98+w);
 if(na){g.fillStyle='#ffcf5a';g.fillRect(-79+dx,-55+w,7,2);g.fillStyle='#fff6c8';g.fillRect(-77+dx,-54+w,2,1)}
 for(i=0;i<3;i++){var h=S.faehrt?Math.round(Math.sin(t*6+i*2)*6):Math.round(Math.sin(t*1.5+i*2)*2);teil(g,'ruder',i,[-60,-2,70][i]+dx+Math.round(h*.4),[-76,-74,-74][i]+w+h)}
 [['rad0',-100,-21,21,7],['rad1',4,-16,16,4],['rad2',112,-18,18,4]].forEach(function(q){teil(g,q[0],Math.floor((dx/q[3])/(TAU/q[4])*8+800),q[1]+dx,q[2])});
 // davor, nach der Fußlinie
 P=[[S.bung.y,S.bung],[S.bilge.y,S.bilge],[26,0],[44,1]];[S.gast].concat(S.wegG).forEach(function(a){if(a&&!a.steg)P.push([a.y,a])});P.sort(function(a,b){return a[0]-b[0]});P.forEach(function(q){var a=q[1];if(a===0)teil(g,'fass',0,-150,26);else if(a===1)teil(g,'kiste',0,158,44);else{male1(g,a,a.x,a.y);if(a===S.bung&&(S.zzz===1||a.f==='schnarchen'))zzz(g,a.x+18,a.y-128,t)}});
 S.lose.forEach(function(q){teil(g,q.n,q.k,q.x,q.y)});if(S.faehrt&&Math.abs(dx)>4&&S.dx>-WEG)for(i=0;i<3;i++)teil(g,'staub',(t*6+i)%3,[-80,24,132][i]+dx,0)}
function zzz(g,x,y,t){var u=t*.5%1;teil(g,'zzz',0,x+u*16+Math.sin(u*9)*3,y-u*24)}
function male(g,t){if(VERSTECKT||!S)return;var a=jetzt();if(t!==LT){var d=t-LT;LT=t;if(d>0&&d<.6&&!RUHIG())takt(d)}
 g.save();g.beginPath();g.rect(RECT.x,RECT.y,RECT.w,RECT.h);g.clip();g.translate(ORT.x,ORT.y);g.scale(.5,.5);male0(g);g.restore();var e=jetzt()-a;MESS.n++;MESS.ms+=e;if(e>MESS.max)MESS.max=e}
var ruhig=null;function RUHIG(){if(ruhig==null)ruhig=!!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches);return ruhig}

// ══════ Laden und Aufstellen ══════
function json(u){return root.fetch(BASIS+u+VQ).then(function(r){if(!r.ok)throw new Error(u+' '+r.status);return r.json()})}
function bild(u){return new Promise(function(ok,no){var i=new Image();i.onload=function(){(i.decode?i.decode().catch(function(){}):Promise.resolve()).then(function(){ok(i)})};i.onerror=function(){no(new Error(u))};i.src=BASIS+u+VQ})}
var LAD=null;function laden(){return LAD||(LAD=Promise.all([json('boot.json'),bild('boot.png'),json('../komitee/bliss.json'),bild('../komitee/bliss.png'),json('../sprache/kult-boot-en.json')]).then(function(r){J=r[0];B=r[1];BJ=r[2];BL=r[3];TX=r[4];return schneiden()}))}
// Antippen: unsichtbare Flächen, jede hat eine Antwort. [Kennung, x, y, halbe Breite, Höhe] in Weltpunkten ab ORT, wer antwortet
var TIPP=[['rumpf',0,1,86,58,'sandor'],['topf',-90,-52,14,34,'sandor'],['steuer',66,-42,16,34,'sandor'],['anker',-82,-14,8,34,'bilge'],['see',-123,18,36,16,'bilge'],['fass',-75,13,12,40,'bilge'],['kiste',79,23,16,20,'bung'],['sandor',-61,-20,18,64,'sandor'],['bilge',-103,21,14,50,'bilge'],['bung',132,16,20,66,'bung']];
function antwort(n,wer){if(!S)return;var a=S[wer];if(n==='topf'){S.klapper=2;root.setTimeout(function(){if(S.name!=='deckel')S.klapper=0},900)}if(n==='steuer')S.dreht=5;sage(a,S.zieh('t'+n,TX.tipp[n]))}
function start(o){o=o||{};return laden().then(function(){if(AN)return API;AN=true;neu(o);S.stunde=stunde();if(L4.gehkarte)L4.gehkarte.setze(SPERRE,2);
 L4.leben({id:'sk28-boot',ebene:'sortiert',fy:ORT.y+1,fps:20,rect:RECT,male:male});
 TIPP.forEach(function(q){var y=ORT.y+q[2],f=/^(rumpf)$/.test(q[0])?ORT.y+1:ORT.y+2+(q[2]>0?q[2]:0);L4.figur({id:'sk28-tipp-'+q[0],art:'markt',x:ORT.x+q[1],y:y,fy:y,bw:1,bh:1,tw:q[3],th:q[4],male:function(){},tippen:function(){antwort(q[0],q[5])}})});
 var N=root.L4NACHT;if(N&&N.LICHT)LICHT.forEach(function(l){var e=l.slice();e[2]+=ORT.x;e[3]+=ORT.y;N.LICHT.push(e)});
 MESS.bereit=true;L4.neuStelle(RECT);return API})['catch'](function(e){MESS.fehler=String(e&&e.message||e);if(root.console)root.console.warn('SK28:',e);return null})}
var API=root.L4BOOT={ort:ORT,rect:RECT,sperre:SPERRE,mess:MESS,start:start,
 lage:function(){return{an:S?S.bank.filter(Boolean).map(function(a){return J.gaeste[a.k]}):[],dx:S?Math.abs(Math.round(S.dx))/2:0,faehrt:!!(S&&S.faehrt)}},
 // Für Prüfseite und Werkzeuge
 szenen:Object.keys(SZENEN),nachts:NACHTS,starte:function(n,k){return S&&starte(n,k)},voll:function(n){if(S){var o={an:n,saat:Math.floor(S.zf()*1e9)+1};if(S.lauf)abbruch();S.redet.forEach(function(r){if(L4.zeige)L4.zeige(r.wo,null)});neu(o);S.stunde=stunde()}},buehne:function(){return S},takt:takt,nimmWeg:function(an){VERSTECKT=!!an},texte:function(){return TX},
 // Fußpunkte von allem, was vor oder neben dem Boot steht, in Weltpunkten (Prüfung gegen Kunden, Karren, Ochsen)
 leute:function(){return S?[S.bung,S.bilge,S.gast].concat(S.wegG).filter(Boolean).map(function(a){return{n:a.n,x:ORT.x+a.x/2,y:ORT.y+a.y/2}}):[]}};
})(typeof self!=='undefined'?self:this);
