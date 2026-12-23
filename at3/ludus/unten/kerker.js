// WAS DIE DATEI TUT: „The Encore Wing“, das Gefängnis der Bosse (Schritt BG3, GEFAENGNIS_FAHRPLAN.md): self.L4KERKER. Eigene Karte 'kerker' unter Tage (L4U) hinter der Eisentür rechts neben den
// Holding Cells der Kaserne (tuer(K), gerufen von kaserne.js). Oben die Torhalle mit fünf Flügeltoren (ein bis fünf Totenköpfe), darunter der gewählte Flügel mit 18 Zellen in drei Reihen.
// · Immer nur ein Flügel steht im Speicher. Ein Flügel ohne Insassen ist vernagelt; sitzt noch niemand irgendwo, ist der erste zur Besichtigung offen.
// · Jeder der 90 Berüchtigten hat seine feste Zelle (Reihenfolge aus daten/beruechtigte.json). Belegt: Namensschild, Schloss zu, Kerze, voller Napf und ein Stück von ihm (Trophäen aus 1.0 relics.js,
//   gebacken von tools/bg-kerker.cjs nach kerker-kram.webp daneben). Leer: Tür offen, Schild „Vacant“.
// · Reihenfolge des Zeichnens: Rückwand, Pritsche, Kette ('hinten') < Figur (fy = zelle.y) < Gitter mit Pfeilern und Sturz ('sortiert', fy = zelle.y + 18). Figuren: kerker-leute.js (BG6).
// Schnittstelle: fluegel() → [{stufe, offen, belegt, plaetze, hier}] · gehe(stufe) → true/false (vernagelt) · zelle(id) → {x, y, stufe, nr, liege:{x,y}, gitter, belegt} (Fußpunkt der Figur; liege = Kopfende links, Unterkante des Liegenden) ·
//   anmelden(fn): fn(K, {stufe, zellen:[{id, nr, x, y, liege, gitter, belegt, eintrag}], pfahl}) bei jedem Aufbau und bei jeder neuen Meldung aus dem Kerkerbuch (Einzug, neuer Tag, Tausch) · setze(daten) für Werkzeuge (null = wieder aus dem Spiel).
// Antippen: Ereignis ludus4u:tap, karte 'kerker', id 'kerker-zelle-<Kennung>' (auch die leere Zelle heißt nach ihrem künftigen Gast; belegt sagt zelle(id)).
// Daten: kern.zustand.kerker = AT3KERKER.daten(z) aus BG2 (at3/kerker.js), Ereignis at3:kerker: {L:[{id, …}], pfahl, unterwegs:[id]}. Fehlt das Feld, ist der Kerker leer. Wer unterwegs ist, sitzt noch nicht.
// Nichts im Spielstand, kein Spielzufall. Texte sprache/unten-kerker-en.json. Notausschalter ?bg3=0 und ?bg=0: keine Tür, keine Karte, Kaserne wie vorher.
(function(root){
'use strict';
var U=root.L4U,L4=root.L4,B=root.L4UBAU,D=root.document;if(!U||!B||!L4)return;
if(/[?&](bg|bg3)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VQ=V?'?v='+V:'';
var hs=B.hs,P=B.P,MASS=L4.MASS,SCHR='"AT3 Text",monospace',O='#1a120c',EI=['#17181b','#33343a','#55565e','#85878f','#b9bcc4'],ME=['#3a2a10','#7a5c20','#a8842c','#d2ae4c','#f0d888'],STROH=['#a08c52','#8a7a4a','#b59f60','#6f6138'],HO=['#83633b','#6b4d2c','#5e4426'],KNO='#e8dfc6';
var KW=800,KH=1024,TOR=150,REIHE=[382,636,890],ZX=136,ZW=104,OB=78,UN=52,N=18,TX=null,LISTE=null,PLATZ={},IMG=null,KK=null,STUFE=0,HOERER=[],DATEN=null,SIG='';
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function T(k){return TX&&TX[k]!=null?TX[k]:k}
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(a,k){return o[k]!=null?o[k]:''})}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function text(g,t,x,y,px,c,mb,al){g.font=px+'px '+SCHR;g.textAlign=al||'center';g.textBaseline='middle';g.fillStyle=c;if(mb)g.fillText(t,x,y,mb);else g.fillText(t,x,y)}
function scheibe(g,x,y,r,c,ry){ry=ry||r;for(var d=-ry;d<=ry;d++){var b=Math.round(r*Math.sqrt(Math.max(0,1-d*d/((ry+.4)*(ry+.4)))));if(b>0)R(g,x-b,y+d,2*b,1,c)}}
function niete(g,x,y){R(g,x,y,2,2,EI[0]);R(g,x,y,1,1,EI[4])}
function stroh(g,x,y,w,h,n,s){for(var i=0;i<n;i++)R(g,x+(hs(i,1,s)*(w-5)|0),y+(hs(i,2,s)*(h-1)|0),3+(i&3),1,STROH[i&3])}
function brett(g,x,y,w,h,s){for(var q=0;q<w;q+=7){var a=hs(q,1,s)*3|0,u=hs(q,2,s)*3|0,b=Math.min(7,w-q);R(g,x+q,y+a,b,h-a-u,O);R(g,x+q,y+a+1,b,h-a-u-2,HO[(hs(q>>3,3,s)*2)|0]);R(g,x+q,y+a+1,b,1,'rgba(255,225,170,.18)')}
 for(q=0;q<w/9;q++)R(g,x+3+(hs(q,4,s)*(w-14)|0),y+5+(hs(q,5,s)*(h-10)|0),8,1,'rgba(30,16,8,.3)');niete(g,x+3,y+5);niete(g,x+w-5,y+5)}
var SCH=['.#####.','#######','#..#..#','#..#..#','###.###','.#####.','.#.#.#.'];
function schaedel(g,x,y,c){R(g,x-1,y,9,6,O);R(g,x,y-1,7,9,O);SCH.forEach(function(z,j){for(var i=0;i<7;i++)if(z[i]==='#')R(g,x+i,y+j,1,1,c||KNO)})}
function schaedelReihe(g,mx,y,n,c){for(var i=0;i<n;i++)schaedel(g,Math.round(mx-(n*10-3)/2)+i*10,y,c)}

// ══════ Belegung ══════
function daten(){if(DATEN)return DATEN;var A=root.AT3SPIEL,k=A&&A.kern&&A.kern(),d=k&&k.zustand&&k.zustand.kerker;return d&&Array.isArray(d.L)?d:null}
function drin(){var d=daten(),o={},w={};if(!d)return o;(d.unterwegs||[]).forEach(function(i){w[i]=1});d.L.forEach(function(e){if(e&&PLATZ[e.id]&&!w[e.id])o[e.id]=e});return o}
function zahl(dr){var z=[0,0,0,0,0,0],id;for(id in dr)z[PLATZ[id].stufe]++;return z}
function offenIn(z,s){return z[s]>0||s===1&&!(z[1]+z[2]+z[3]+z[4]+z[5])}
function fluegel(){var z=zahl(drin());return[1,2,3,4,5].map(function(s){return{stufe:s,offen:offenIn(z,s),belegt:z[s],plaetze:N,hier:!!KK&&s===STUFE}})}
function ort(nr){var x=ZX+(nr%6)*ZW,y=REIHE[nr/6|0];return{x:x+79,y:y+34,liege:{x:x+12,y:y+12},gitter:y+UN}}
function zelle(id){var p=PLATZ[id];if(!p)return null;var o=ort(p.nr);return{x:o.x,y:o.y,stufe:p.stufe,nr:p.nr,liege:o.liege,gitter:o.gitter,belegt:!!drin()[id]}}
function waehle(){var F=fluegel();if(!STUFE||!F[STUFE-1].offen)STUFE=(F.filter(function(f){return f.offen})[0]||F[0]).stufe}
function gehe(s){s=s|0;if(!LISTE||s<1||s>5||!fluegel()[s-1].offen)return false;if(U.offen()==='kerker'&&STUFE===s)return true;STUFE=s;return U.oeffne('kerker')}
function kram(){if(IMG||!root.Image)return;IMG=new root.Image();IMG.onload=function(){if(da())zellenAn()};IMG.src=BASIS+'kerker-kram.webp'+VQ}
function da(){return KK&&U.offen()==='kerker'&&U.instanz()===KK}

// ══════ Grundriss und Boden ══════
var G=B.grundriss({w:KW,h:KH,seed:307,hallen:[{x:16,y:TOR,w:768,h:104}].concat(REIHE.map(function(y){return{x:122,y:y,w:662,h:124}})),
 gaenge:[{p:[[80,164],[79,250],[70,330],[66,470],[70,720],[80,974]],b:60},{p:[[80,206],[260,210],[470,204],[760,208]],b:46}].concat(REIHE.map(function(y,i){return{p:[[70,y+88],[240,y+92-i*2],[460,y+87],[620,y+92],[762,y+88]],b:46}}))});
var NETZ={knoten:[['oben',80,172],['t1',80,210],['t2',420,206],['t3',752,208]].concat(REIHE.reduce(function(a,y,i){return a.concat([['a'+i,72,y+88],['b'+i,440,y+88],['c'+i,756,y+88]])},[])).map(function(k){return{id:k[0],x:k[1],y:k[2]}}),
 kanten:[['oben','t1'],['t1','t2'],['t2','t3'],['t1','a0'],['a0','a1'],['a1','a2'],['a0','b0'],['b0','c0'],['a1','b1'],['b1','c1'],['a2','b2'],['b2','c2']]};
var LICHT=[[150,166,60],[640,166,70],[70,320,40]],ABFLUSS=[448,REIHE[0]+88];
REIHE.forEach(function(y){LICHT.push([230,y+70,90],[450,y+70,90],[670,y+70,90])});
var platten=B.bodenMaler(G,{stufen:{x:52,w:56,y:TOR,n:3},licht:LICHT,pfuetzen:[[300,236,7],[62,560,6],[690,REIHE[1]+104,8],[250,REIHE[2]+106,7]],knochen:[[590,REIHE[0]+108],[150,REIHE[2]+76]]});
function boden(g,x,y,w,h){platten(g,x,y,w,h);var a=ABFLUSS,i;
 if(a[1]+34>y&&a[1]-16<y+h){for(i=5;i>0;i--)scheibe(g,a[0],a[1],16+i*5,'rgba(0,0,0,.06)',8+i*2);scheibe(g,a[0],a[1],20,'#201914',11);scheibe(g,a[0],a[1],18,'#07060a',9);for(i=-14;i<=14;i+=5)R(g,a[0]+i,a[1]-8+Math.abs(i>>2),2,16-2*Math.abs(i>>2),EI[2]);R(g,a[0]-17,a[1]-1,34,2,EI[3]);
  R(g,a[0]+8,a[1]-3,5,3,'#d9cfae');R(g,a[0]-10,a[1]+2,4,3,'#d9cfae');text(g,T('abfluss.kreide'),a[0],a[1]+19,9,'rgba(226,220,204,.8)')}
 REIHE.forEach(function(r,j){if(r+100<y||r+56>y+h)return;for(var k=0;k<6;k++){var q=ZX+k*ZW+20;text(g,String(j*6+k+1),q,r+63,9,'rgba(226,220,204,.38)')}})}

// ══════ Torhalle ══════
var TX0=186,TA=92,TW=58,TH=72;
function torMalen(g,f){var x=13,y=36,b=TW,h=TH,i,k,z=T('fluegel')[f.stufe-1];
 R(g,x-7,y-4,b+14,h+4,P.wfuge);for(i=0;i<8;i++){R(g,x-6,y+i*9,6,8,i&1?'#6e604f':'#7a6a5a');R(g,x+b,y+i*9,6,8,i&1?'#7a6a5a':'#6e604f')}R(g,x-6,y-4,b+12,5,'#8a7864');
 if(f.hier){      // offen: Stufen hinab, Licht von unten, Gitter hochgezogen
  R(g,x,y,b,h,'#0a0807');for(i=0;i<7;i++){var e=i/7;R(g,x+i*2,y+h-8-i*7,b-i*4,7,'rgb('+Math.round(96-60*e)+','+Math.round(76-50*e)+','+Math.round(56-38*e)+')');R(g,x+i*2,y+h-3-i*7,b-i*4,2,'rgba(0,0,0,.4)')}R(g,x+12,y+14,b-24,14,'rgba(255,170,80,.12)');
  for(i=4;i<b;i+=8){R(g,x+i,y,3,9,EI[2]);R(g,x+i,y,1,8,EI[4]);R(g,x+i+1,y+9,1,2,EI[3])}}
 else{for(i=0;i<b;i+=10){R(g,x+i,y,10,h,f.offen?EI[1]:'#2d2723');R(g,x+i,y,1,h,f.offen?EI[2]:'#40372f');R(g,x+i+9,y,1,h,EI[0])}
  [6,30,58].forEach(function(q){R(g,x,y+q,b,6,EI[0]);R(g,x,y+q,b,4,f.offen?EI[2]:'#453b33');R(g,x,y+q,b,1,f.offen?EI[3]:'#5a4e43');for(k=3;k<b;k+=13)niete(g,x+k,y+q+1)});
  if(f.offen){R(g,x+17,y+14,24,13,EI[0]);R(g,x+18,y+15,22,11,'#c98a3a');R(g,x+18,y+20,22,6,'#7a4a20');for(k=0;k<4;k++)R(g,x+22+k*5,y+14,2,13,EI[2]);R(g,x+b-17,y+38,12,14,ME[0]);R(g,x+b-16,y+39,10,12,ME[2]);R(g,x+b-16,y+39,10,2,ME[4]);R(g,x+b-12,y+43,3,6,O)}
  else{[[8,6,3],[33,-7,-3],[54,5,2]].forEach(function(q,j){for(k=0;k<b+8;k+=6){var yy=y+q[0]+Math.round(q[1]*k/b);R(g,x-4+k,yy,6,10,O);R(g,x-4+k,yy+1,6,8,HO[j%3]);R(g,x-4+k,yy+1,6,1,'rgba(255,225,170,.2)')}niete(g,x-1,y+q[0]+4);niete(g,x+b-2,y+q[0]+4+q[1])});
   R(g,x+12,y+20,34,15,O);R(g,x+13,y+21,32,13,'#d8cba2');text(g,T('zu.zettel'),x+29,y+28,9,'#4a1a10',30)}}
 R(g,x,y+h-1,b,1,'rgba(0,0,0,.5)');brett(g,0,0,TA-8,33,f.stufe+20);schaedelReihe(g,(TA-8)/2,6,f.stufe,f.offen?KNO:'#8f8570');text(g,z.kurz,(TA-8)/2+1,24,9,'#24130a',TA-16);text(g,z.kurz,(TA-8)/2,23,9,'#fbe9bd',TA-16)}
function toreAn(){var K=KK;fluegel().forEach(function(f,i){var x=TX0+i*TA-13,z=T('fluegel')[i];K.bild({id:'kerker-tor-'+f.stufe,x:x,y:TOR-TH-36,w:TA-8,h:TH+36,ebene:'hinten',flach:true,male:function(g){torMalen(g,f)}});
  K.ort({id:'kerker-fluegel-'+f.stufe,name:'☠'.repeat(f.stufe)+' '+z.name,sub:f.offen?z.witz+' '+fuell(T(f.belegt?'tor.zahl':'tor.leer'),{n:f.belegt}):T('zu.text'),platzhalter:false,rect:{x:x,y:TOR-TH-36,w:TA-8,h:TH+36},tuer:{x:x+42,y:TOR+20},anker:{x:x+42,y:TOR-TH-36}})})}
function schiefer(K,id,x,y,w,h,zeilen){K.bild({id:id,x:x,y:y,w:w,h:h,ebene:'hinten',flach:true,male:function(g){R(g,2,3,w-2,h-3,'rgba(0,0,0,.4)');R(g,0,0,w-2,h-2,O);R(g,1,1,w-4,h-4,HO[1]);R(g,1,1,w-4,1,'#9b7848');R(g,4,4,w-10,h-10,'#23282a');for(var i=0;i<14;i++)R(g,6+(hs(i,1,w)*(w-30)|0),6+(hs(i,2,w)*(h-16)|0),14,1,'rgba(216,210,196,.07)');
 zeilen.forEach(function(z){text(g,z[0],w/2-1,z[1],z[2],z[3]||'#d8d2c4',w-16)})}})}
function halleAn(){var K=KK,t=T('tafel');schiefer(K,'kerker-tafel',656,50,120,58,[[t[0],14,9],[t[1],31,18,'#f3e2b8'],[t[2],47,9]]);
 K.ort({id:'kerker-ort-tafel',name:T('ort.tafel').name,sub:T('ort.tafel').sub,platzhalter:false,rect:{x:656,y:50,w:120,h:58},tuer:{x:716,y:TOR+20},anker:{x:716,y:50}});
 // Pult des Wärters: Gästebuch, Glocke, Schlüsselbrett dahinter
 K.bild({id:'kerker-pult',x:676,y:112,w:78,h:70,fy:182,fuss:{x:680,y:170,w:70,h:12},male:function(g){R(g,2,67,74,3,'rgba(0,0,0,.4)');R(g,4,34,70,34,O);for(var i=0;i<6;i++){R(g,5+i*11.4|0,35,11,32,HO[i%3]);R(g,5+i*11.4|0,35,1,32,'rgba(255,225,170,.14)')}R(g,0,28,78,8,O);R(g,1,29,76,5,'#8f6d40');R(g,1,29,76,1,'#b58a50');
   R(g,16,21,34,9,O);R(g,17,22,15,7,'#e6dcc0');R(g,33,22,16,7,'#d8cba2');for(i=0;i<3;i++){R(g,19,23+i*2,11,1,'#8a7a5a');R(g,35,23+i*2,9-i*2,1,'#8a7a5a')}R(g,46,12,2,11,'#e8dfc6');R(g,45,12,1,6,'#fff');scheibe(g,62,25,6,ME[0],5);scheibe(g,62,25,5,ME[3],4);R(g,59,22,2,3,ME[4]);R(g,61,18,3,3,ME[1]);R(g,55,28,15,2,ME[1]);
   text(g,T('pult'),39,51,9,'#1a0d05',66)}});K.gehkarte.setze({x:654,y:162,w:122,h:26},2);
 K.ort({id:'kerker-ort-pult',name:T('ort.pult').name,sub:T('ort.pult').sub,platzhalter:false,rect:{x:676,y:122,w:78,h:60},tuer:{x:716,y:196},anker:{x:716,y:120}});
 K.ort({id:'kerker-ort-abfluss',name:T('ort.abfluss').name,sub:T('ort.abfluss').sub,flach:true,platzhalter:false,rect:{x:ABFLUSS[0]-22,y:ABFLUSS[1]-12,w:44,h:38},tuer:{x:ABFLUSS[0],y:ABFLUSS[1]+24},anker:{x:ABFLUSS[0],y:ABFLUSS[1]-14}});
 K.ort({id:'kerker-treppe',name:T('ort.treppe').name,sub:T('ort.treppe').sub,platzhalter:false,rect:{x:52,y:TOR-78,w:56,h:88},tuer:{x:80,y:TOR+24},anker:{x:80,y:TOR-90}})}

// ══════ Zellen: Rückwand mit Pritsche ('hinten'), davor Gitter mit Pfeilern und Sturz ('sortiert') ══════
function teile(name){var m=/ (the|of|No-|Grin|Wallop|Beak|Glass|Hook|Frost|Red)/.exec(name),i=m?m.index:name.lastIndexOf(' ');return i>0?[name.slice(0,i),name.slice(i+1)]:[name,'']}
function pritsche(g,x,b,s,voll){var i;[x+4,x+50].forEach(function(q){for(var k=0;k<9;k++)R(g,q+(k&1),b-47+k*3,2,2,EI[k&1?3:2])});      // hängt an zwei Ketten
 R(g,x,b-21,58,14,O);R(g,x+1,b-20,56,12,voll?'#8f8468':'#5c4327');
 if(voll){for(i=0;i<9;i++)R(g,x+16+(hs(i,1,s)*36|0),b-19+(hs(i,2,s)*10|0),4,1,i&1?'#a3977a':'#776c53');R(g,x+2,b-20,13,11,'#6f6650');R(g,x+3,b-19,11,9,'#b7ac8c');R(g,x+3,b-12,11,2,'#978c6e');var c=['#6b4a3a','#4f5a4a','#4d5566','#7a6a44','#6a3b34'][hs(s,3,9)*5|0];R(g,x+34,b-20,22,12,c);R(g,x+34,b-20,22,2,'rgba(255,255,255,.14)');R(g,x+38,b-9,16,5,c);R(g,x+40,b-4,4,1,c);R(g,x+48,b-4,3,2,c)}
 else for(i=0;i<5;i++){R(g,x+1,b-18+i*2.4|0,56,1,'rgba(0,0,0,.28)');R(g,x+6+i*9,b-19+(i&1)*5,5,1,'rgba(255,225,170,.12)')}
 R(g,x,b-8,58,8,O);R(g,x+1,b-7,56,6,HO[1]);R(g,x+1,b-7,56,1,'#94703f');R(g,x+2,b,56,3,'rgba(0,0,0,.35)')}
function rueckwand(g,nr,b,e){var s=nr*7+STUFE*31,w=ZW+8,y=20,r=0,x,i;R(g,0,16,w,OB-16,P.wfuge);
 for(;y<OB;r++){var rh=Math.min(OB-y,10+(hs(r,1,s)*4|0));for(x=-(hs(r,2,s)*12|0),i=0;x<w;i++){var sw=14+(hs(r,i,s+1)*13|0),a=Math.max(0,x)+1,z=Math.min(w,x+sw)-1;if(z>a){R(g,a,y+1,z-a,rh-2,P.wand[hs(r,i,s+2)*5|0]);R(g,a,y+1,z-a,1,'rgba(255,235,200,.07)')}x+=sw}y+=rh}
 R(g,0,20,w,7,'rgba(0,0,0,.35)');R(g,0,27,w,5,'rgba(0,0,0,.16)');R(g,0,OB,w,UN,'#2a221c');for(i=0;i<14;i++)R(g,(hs(i,3,s)*w)|0,OB+4+(hs(i,4,s)*40|0),10+(i&7),1,'rgba(0,0,0,.25)');R(g,0,OB-2,w,5,'rgba(0,0,0,.4)');
 var n=1+(hs(s,5,3)*3|0);for(i=0;i<n*4+(b?3:0);i++)R(g,74+(i%5)*3,29+(i/5|0)*8,1,6,P.kreide);if(hs(s,6,3)>.5)text(g,T('wand')[hs(s,7,3)*T('wand').length|0],82,60,9,'rgba(216,210,196,.65)',34);
 // Ring und Kette rechts hinten
 R(g,95,OB-26,5,5,EI[0]);R(g,96,OB-25,3,3,EI[3]);for(i=0;i<9;i++)R(g,96+(i&1),OB-20+i*4,2,3,EI[i&1?2:3]);for(i=0;i<6;i++)R(g,92-i*4,OB+16+(i&1),3,2,EI[i&1?2:3]);R(g,66,OB+14,8,6,EI[0]);R(g,67,OB+15,6,4,'#2a221c');R(g,67,OB+15,6,1,EI[3]);
 stroh(g,12,OB+14,84,32,b?62:16,s);
 // Wandbrett: sein Stück und eine Kerze; leer: Spinnweben
 R(g,11,55,46,2,'rgba(0,0,0,.35)');R(g,11,51,46,4,O);R(g,11,51,46,3,HO[0]);R(g,11,51,46,1,'#a98048');R(g,15,55,3,4,O);R(g,49,55,3,4,O);
 if(b){for(i=4;i>0;i--)scheibe(g,52,42,i*6,'rgba(255,180,90,.07)');var k=PLATZ[e.id].i;if(IMG&&IMG.complete&&IMG.naturalWidth)g.drawImage(IMG,(k%10)*52,(k/10|0)*52,52,52,13,25,26,26);
  R(g,50,45,4,6,'#e6dcc0');R(g,50,45,1,6,'#fff6da');R(g,49,49,6,2,ME[1]);R(g,51,41,2,4,'#f6c24a');R(g,51,42,1,2,'#fff2b0')}
 else{for(i=0;i<6;i++){R(g,11+i*2,28+i*3,1,1,'rgba(220,220,220,.35)');R(g,11+i*3,28+i,1,1,'rgba(220,220,220,.35)');R(g,11,28+i*4,1,2,'rgba(220,220,220,.25)')}R(g,14,33,5,1,'rgba(220,220,220,.3)');R(g,18,30,1,4,'rgba(220,220,220,.3)')}
 pritsche(g,12,98,s,b);
 // Napf
 scheibe(g,24,116,8,'rgba(0,0,0,.35)',4);scheibe(g,23,113,8,O,5);scheibe(g,23,112,7,'#8a6a44',4);scheibe(g,23,112,5,b?['#8a7a3c','#7a5a34','#6a7040'][nr%3]:'#2c2018',2);if(b){R(g,20,111,2,1,'#c9b070');R(g,25,112,3,1,'#c9b070');R(g,28,105,2,7,'#b08f55')}}
function gitter(g,nr,b,e){var w=ZW+8,h=OB+UN,s=nr*7+STUFE*31,i,x,y,t0=60,t1=98,GO=50;
 function stab(x){R(g,x,GO,3,h-GO-2,EI[0]);R(g,x,GO,2,h-GO-2,EI[2]);R(g,x,GO,1,h-GO-2,EI[3]);R(g,x,GO-4,2,4,EI[3]);R(g,x,GO-5,1,1,EI[4])}
 for(x=16;x<(b?94:t0-4);x+=10)if(Math.abs(x-t0)>5)stab(x);[GO+1,72,h-9].forEach(function(y,k){var bis=b?98:t0-2;R(g,8,y,bis-6,4,EI[0]);R(g,8,y,bis-6,3,EI[2]);R(g,8,y,bis-6,1,EI[4])});
 [t0-3].forEach(function(x){R(g,x,GO-6,5,h-GO+4,EI[0]);R(g,x+1,GO-5,3,h-GO+3,EI[2]);R(g,x+1,GO-5,1,h-GO+3,EI[4])});
 if(b){      // Tür zu, Schloss dicker als nötig
  R(g,t1-4,GO-6,4,h-GO+4,EI[0]);R(g,t1-3,GO-6,2,h-GO+4,EI[2]);[60,100].forEach(function(y){R(g,t1-4,y,8,6,EI[0]);R(g,t1-3,y+1,6,3,EI[3])});
  R(g,t0-7,76,3,9,EI[4]);R(g,t0+3,76,3,9,EI[4]);R(g,t0-7,74,13,3,EI[4]);R(g,t0-10,82,19,18,EI[0]);R(g,t0-9,83,17,16,ME[2]);R(g,t0-9,83,17,2,ME[4]);R(g,t0-9,96,17,3,ME[1]);scheibe(g,t0,89,3,O);R(g,t0-1,90,2,6,O)}
 else{      // Tür steht offen: Flügel von der Seite, Schloss hängt am Riegel
  R(g,t1-5,GO-4,9,h-GO+6,EI[0]);[0,3,6].forEach(function(k){R(g,t1-4+k,GO-6,2,h-GO+7,EI[2]);R(g,t1-4+k,GO-6,1,h-GO+7,EI[4])});[GO+2,74,h-6].forEach(function(y){R(g,t1-5,y,9,3,EI[3])});R(g,t0-3,72,8,3,EI[4]);R(g,t0+1,74,2,5,EI[3]);R(g,t0-3,79,9,9,EI[0]);R(g,t0-2,80,7,7,ME[2]);R(g,t0-2,80,7,1,ME[4])}
 [0,ZW].forEach(function(x){R(g,x,18,8,h-18,P.wfuge);for(y=19,i=0;y<h-2;y+=11,i++){R(g,x+1,y,6,Math.min(10,h-y-1),hs(i,nr+(x?1:0),4)>.5?'#7a6a5a':'#6e604f');R(g,x+1,y,1,Math.min(10,h-y-1),'rgba(255,235,200,.1)')}});
 // Sturz mit Namensschild
 R(g,0,20,w,4,'rgba(0,0,0,.4)');R(g,0,1+(hs(s,8,1)*2|0),w,20,P.wfuge);for(x=0,i=0;x<w;i++){var sw=16+(hs(i,s,5)*12|0),q=Math.min(sw,w-x),o=hs(i,s,6)*3|0;R(g,x+1,1+o,q-2,18-o,P.wand[1+(hs(i,s,7)*3|0)]);R(g,x+1,1+o,q-2,1,'rgba(255,235,200,.12)');x+=sw}
 var pl=b?'#d8cba2':'#6b4d2c',n;R(g,7,1,w-14,24,O);R(g,8,2,w-16,22,b?ME[2]:HO[2]);R(g,9,3,w-18,20,pl);if(!b)R(g,9,3,w-18,1,'#94703f');niete(g,9,11);niete(g,w-11,11);
 if(b){n=teile(PLATZ[e.id].name);text(g,n[0],w/2,8.5,9,'#2a160a',w-26);text(g,n[1],w/2,17.5,9,'#5a3218',w-26)}
 else{n=T('leer.schild');text(g,n[hs(nr,STUFE,15)*n.length|0],w/2,13,9,'#d8c49a',w-26)}
 R(g,8,h-2,ZW,2,'rgba(0,0,0,.45)')}
function zellenInfo(){var dr=drin();return LISTE.filter(function(b){return b.stufe===STUFE}).map(function(b){var z=zelle(b.id);z.id=b.id;z.belegt=!!dr[b.id];z.eintrag=dr[b.id]||null;return z})}
function zellenAn(){var K=KK;zellenInfo().forEach(function(z){var X=ZX+(z.nr%6)*ZW,Y=REIHE[z.nr/6|0],P0=PLATZ[z.id],e={id:z.id};
  K.bild({id:'kerker-raum-'+z.nr,x:X,y:Y-OB,w:ZW+8,h:OB+UN,ebene:'hinten',male:function(g){rueckwand(g,z.nr,z.belegt,e)}});
  K.bild({id:'kerker-gitter-'+z.nr,x:X,y:Y-OB,w:ZW+8,h:OB+UN,fy:z.gitter,fuss:{x:X,y:z.gitter-8,w:ZW+8,h:8},male:function(g){gitter(g,z.nr,z.belegt,e)}});
  var kr=T('kram')[z.id]||['',''];
  K.ort({id:'kerker-zelle-'+z.id,name:z.belegt?P0.name:fuell(T('leer.name'),{n:z.nr+1}),sub:z.belegt?fuell(T('zelle.kram'),{ding:kr[0],witz:kr[1]}):T('leer.text')[z.nr%T('leer.text').length],platzhalter:false,rect:{x:X+4,y:Y-OB,w:ZW,h:OB+UN},tuer:{x:X+56,y:z.gitter+16},anker:{x:X+56,y:Y-OB}})})}
function titelAn(){var z=T('fluegel')[STUFE-1],w=340;KK.bild({id:'kerker-titel',x:453-w/2,y:REIHE[0]-132,w:w,h:42,ebene:'hinten',flach:true,male:function(g){[22,w-24].forEach(function(x){for(var i=0;i<5;i++)R(g,x+(i&1),i*3,2,2,EI[i&1?2:3])});R(g,4,38,w-6,3,'rgba(0,0,0,.35)');g.save();g.translate(0,9);brett(g,0,0,w,31,STUFE+3);text(g,z.name,w/2,10,14,'#3a1f0e',w-140);text(g,z.name,w/2,9,14,'#fbe9bd',w-140);text(g,z.witz,w/2+1,23,9,'#24130a',w-136);text(g,z.witz,w/2,22,9,'#f0d9a4',w-136);g.restore();
  schaedelReihe(g,38,15,STUFE);schaedelReihe(g,w-38,15,STUFE)}})}

// ══════ Aufbau ══════
function sig(){var d=drin();return Object.keys(d).sort().join()}
function info(){var d=daten();return{stufe:STUFE,zellen:zellenInfo(),pfahl:d&&d.pfahl||[]}}      // pfahl: wer gerade bei den Barden steht (BG6)
function melden(){var i=info();HOERER.forEach(function(f){try{f(KK,i)}catch(e){if(root.console)console.warn('BG3:',e)}})}
function anmeldenKarte(K){KK=K;waehle();kram();SIG=sig();B.gehkarte(K,G,[{x:68,y:TOR-58,w:24,h:66}]);
 B.gewoelbe(K,{id:'kerker-wand-tor',x:16,w:768,fy:TOR,hoch:118,seed:71,treppe:{x:52,w:56,hoehe:Math.round(MASS*1.5),stufen:9},fackeln:[150,640],kreide:[],loecher:[30]});
 REIHE.forEach(function(y,i){K.gehkarte.setze({x:ZX-6,y:y-4,w:6*ZW+20,h:UN+8},2);B.gewoelbe(K,{id:'kerker-wand-'+i,x:122,w:662,fy:y,hoch:104,seed:73+i*4,fackeln:[],kreide:[],loecher:[776]})});
 toreAn();halleAn();titelAn();zellenAn();REIHE.forEach(function(y,i){B.fackel(K,{id:'kerker-licht-'+i,x:129,y:y-20,fy:y+UN+.5,fps:6})});B.ratte(K,{id:'kerker-ratte',x0:170,x1:740,fy:REIHE[1]+UN+4,seed:8,periode:19});K.wegnetz(NETZ);
 var hoch=D.querySelector('#ludus4 .l4u[data-karte="kerker"] .l4u-hoch');if(hoch)hoch.onclick=zurueck;melden()}
function neuBelegt(){if(!da())return;var s=sig();if(s!==SIG){SIG=s;toreAn();zellenAn()}melden()}
var kommt=false;function zurueck(){kommt=true;U.oeffne('kaserne')}

// ══════ Eisentür in der Kaserne, rechts neben den Holding Cells ══════
var KT={x:944,y:68,w:48,h:76};
function tuer(K){if(!TX||!LISTE)return false;kram();var q=KT,z=zahl(drin()),n=z[1]+z[2]+z[3]+z[4]+z[5];
 K.bild({id:'bg3-tuer',x:q.x-22,y:q.y-32,w:q.w+36,h:q.h+32,ebene:'hinten',flach:true,male:function(g){var x=22,y=32,i,k,b=q.w,h=q.h;R(g,x-8,y-3,b+16,h+3,P.wfuge);for(i=0;i<8;i++){R(g,x-7,y+i*9.6|0,6,8,i&1?'#7a6a5a':'#6e604f');R(g,x+b+1,y+i*9.6|0,6,8,i&1?'#6e604f':'#7a6a5a')}R(g,x-7,y-3,b+14,4,'#8a7864');
  R(g,x,y,b,h,EI[0]);for(i=0;i<4;i++){R(g,x+1+i*12,y+1,11,h-2,EI[1]);R(g,x+1+i*12,y+1,1,h-2,EI[2])}for(i=0;i<16;i++)R(g,x+2+(hs(i,1,77)*42|0),y+4+(hs(i,2,77)*66|0),3,1,i%3?'#5c3320':'#7a4325');
  [5,34,62].forEach(function(yy){R(g,x-3,y+yy,b+4,8,EI[0]);R(g,x-3,y+yy,b+4,6,EI[2]);R(g,x-3,y+yy,b+4,1,EI[4]);for(k=2;k<b;k+=9)niete(g,x+k,y+yy+2)});
  R(g,x+11,y+16,26,16,EI[0]);R(g,x+12,y+17,24,14,n?'#b87a30':'#0a0807');if(n)R(g,x+12,y+24,24,7,'#7a4a20');for(k=0;k<5;k++){R(g,x+13+k*5,y+16,2,16,EI[3]);R(g,x+15+k*5,y+16,1,16,EI[0])}
  R(g,x+30,y+42,2,8,EI[4]);R(g,x+39,y+42,2,8,EI[4]);R(g,x+30,y+41,11,2,EI[4]);R(g,x+27,y+48,17,15,EI[0]);R(g,x+28,y+49,15,13,ME[2]);R(g,x+28,y+49,15,2,ME[4]);R(g,x+28,y+60,15,2,ME[1]);R(g,x+34,y+53,3,6,O);
  schaedel(g,x+8,y+47);R(g,x+2,y+h-1,b-4,1,'rgba(0,0,0,.6)');brett(g,0,0,b+36,31,12);T('tuer.schild').forEach(function(t,j){text(g,t,(b+36)/2,10+j*11,9,j?'#5a1a10':'#1a0d05',b+22)})}});
 K.ort({id:'bg3-tuer',name:T('tuer.name'),sub:T('tuer.sub'),sign:T('tuer.schild').join(' '),platzhalter:false,rect:{x:q.x-20,y:q.y-32,w:q.w+34,h:q.h+32},tuer:{x:q.x+24,y:q.y+q.h+18},anker:{x:q.x+24,y:q.y-34}});return true}
function tuerBlatt(){var k=D.querySelector('#ludus4 .l4u .l4karte');if(!k)return;var z=zahl(drin()),n=z[1]+z[2]+z[3]+z[4]+z[5];
 k.className='l4karte';k.innerHTML='<button class="l4zu" aria-label="Close">×</button><b>'+esc(T('tuer.name'))+'</b><p class="l4schild">“'+esc(T('tuer.schild').join(' '))+'”</p><p>'+esc(n?fuell(T(n===1?'tuer.einer':'tuer.zahl'),{n:n}):T('tuer.leer'))+'</p><p><button class="knopf klein bg3-hinab">'+esc(T('tuer.knopf'))+'</button></p>';
 k.hidden=false;k.dataset.id='bg3-tuer';k.querySelector('.bg3-hinab').onclick=function(){U.oeffne('kerker')}}
if(root.addEventListener){
 root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{},m;if(d.karte==='kaserne'&&d.id==='bg3-tuer'){if(e.preventDefault)e.preventDefault();tuerBlatt();return}if(d.karte!=='kerker')return;
  if(d.id==='kerker-treppe'){if(e.preventDefault)e.preventDefault();zurueck();return}
  if((m=/^kerker-fluegel-(\d)$/.exec(d.id))&&+m[1]!==STUFE&&gehe(+m[1])&&e.preventDefault)e.preventDefault()});
 root.addEventListener('at3:kerker',neuBelegt);
 root.addEventListener('ludus4u:zu',function(e){if(e.detail&&e.detail.id==='kerker')KK=null});
 root.addEventListener('ludus4u:auf',function(e){var id=e.detail&&e.detail.id;if(id!=='kerker')KK=null;if(kommt&&id==='kaserne'){var K=U.instanz();if(K)K.fokus({x:KT.x-20,y:190})}kommt=false})}

function holen(p){return root.fetch(BASIS+p+VQ).then(function(r){if(!r.ok)throw new Error(p+' '+r.status);return r.json()})}
root.L4KERKER={fluegel:fluegel,gehe:gehe,zelle:zelle,anmelden:function(fn){if(typeof fn!=='function')return;HOERER.push(fn);if(da())fn(KK,info())},
 setze:function(d){DATEN=d&&Array.isArray(d.L)?d:null;neuBelegt()},text:T,tuer:tuer,bereitDa:function(){return !!(TX&&LISTE)},KT:KT,G:G,NETZ:NETZ,stand:function(){return{stufe:STUFE,offen:!!da(),bild:!!(IMG&&IMG.complete&&IMG.naturalWidth)}},
 bereit:(root.fetch?Promise.all([holen('../../sprache/unten-kerker-en.json'),holen('../../daten/beruechtigte.json')]).then(function(a){TX=a[0];var n=[0,0,0,0,0,0];LISTE=a[1].liste.map(function(b,i){PLATZ[b.id]={i:i,nr:n[b.stufe]++,stufe:b.stufe,name:b.name};return{id:b.id,stufe:b.stufe}});
  U.karte({id:'kerker',ort:'kerker',name:T('karte'),sign:T('spruch'),w:KW,h:KH,zoom:.95,fokus:{x:290,y:300},bandAb:4,boden:boden,anmelden:anmeldenKarte})}):Promise.reject(new Error('fetch'))).catch(function(e){if(root.console)console.warn('BG3 texts:',e)})};
})(typeof self!=='undefined'?self:this);
