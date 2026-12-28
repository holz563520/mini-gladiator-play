// WAS DIE DATEI TUT: Taschendiebe, Schritt TD2 (TASCHENDIEB_FAHRPLAN.md): die Figur. Der echte Gladiator in sechs Verkleidungen und zwölf Haltungen, dazu Verfolger und Schläger als echte Reisende.
// · Kampfkern (self.L4DIEBKERN, gerufen von KK.diebbild und KK.verfolgerbild): 1.0-Figurenzeichner, Haltungen über den Anschluss skillMoves, Kleidung über figureDecor und layerTap wie bei den Malern (ML3).
//   Seine Ausrüstung fehlt nur im Bild. Beim Griff liegt die Hand genau auf Beutelhöhe (GRIFFHOEHE); abst sagt, wie weit der Fuß des Diebs vom Beutel weg steht. Einarmige nehmen die andere Hand,
//   wer keine hat, nimmt die Zähne. Das Holzbein des Bettlers wechselt täglich die Seite (tag); beim Rennen trägt er es in der Hand.
// · Überall (Hauptkern und Node: L4DIEBFIGUR bzw. module.exports): HALT, VERF (Bilder, Zeiten, Weg je Runde), bildVon(haltung, ms, ausgang, verfolger), male(g, bild, haltung, i, x, y, links).
// Je Haltung ein eigenes, eng zugeschnittenes Bild: Rennen und Prügel lassen sich einzeln laden und wieder freigeben. Gezeichnet wird nur nach rechts, nach links gespiegelt (wie 1.0 selbst);
// nur der beschriftete Sack hat eine zweite Zeile, damit NOT A THIEF lesbar bleibt.
// Nichts im Spielstand, kein Spielzufall. Notausschalter ?td2=0, ?td=0 (dann null statt Bildern).
(function(root){
'use strict';
var GRIFFHOEHE=-21;
// n Bilder, d Dauer je Bild (ms), weg = Weltpunkte je Runde bei 180 cm (× mass im Ergebnis, sonst rutschen die Füße), treffer = Bild des Kontakts, ein = läuft einmal und bleibt stehen
var HALT={gehen:{n:8,d:[95,95,95,95,95,95,95,95],weg:25},stehen:{n:4,d:[700,260,620,300]},schleichen:{n:8,d:[130,110,110,150,130,110,110,150],weg:22},
 greifen:{n:8,d:[420,190,330,130,240,900,420,1100],treffer:2,ein:1,folge:{ok:[0,1,2,3,4,5],leer:[0,1,2,6,7]}},zaehlen:{n:6,d:[420,340,620,700,360,420]},rennen:{n:8,d:[60,60,60,60,60,60,60,60],weg:53},
 rutschen:{n:3,d:[90,110,150],ein:1},verstecken:{n:4,d:[1300,500,600,420]},geschlagen:{n:6,d:[110,130,110,130,110,130]},liegen:{n:4,d:[620,620,150,150],folge:{ruhig:[0,1],windet:[2,3]}},
 humpeln:{n:8,d:[150,130,120,150,110,90,90,110],weg:15},ueben:{n:6,d:[500,340,620,300,900,420],treffer:3}};
var VERF={rennen:{n:8,d:[66,66,66,66,66,66,66,66],weg:51},schlagen:{n:6,d:[90,110,120,90,110,120],treffer:2,treffer2:5},treten:{n:4,d:[180,150,150,140],treffer:2},schnaufen:{n:4,d:[320,260,320,260]},drohen:{n:4,d:[130,130,130,130]}};
function bildVon(h,ms,aus,verfolger){var H=(verfolger?VERF:HALT)[h];if(!H)return 0;var F=H.folge?H.folge[aus]||H.folge.ok||H.folge.ruhig:null,n=F?F.length:H.n,i,s=0;for(i=0;i<n;i++)s+=H.d[F?F[i]:i];ms=Math.max(0,ms||0);
 if(H.ein&&ms>=s)return F?F[n-1]:n-1;ms%=s;for(i=0;i<n;i++){ms-=H.d[F?F[i]:i];if(ms<0)break}i=Math.min(i,n-1);return F?F[i]:i}
// Ein Bild zeichnen: b = Ergebnis von diebbild oder verfolgerbild (ein Eintrag aus bilder), i = Bildnummer (bildVon), x, y = Fußpunkt. true = gezeichnet
function male(g,b,h,i,x,y,links){var s=b&&b.halt&&b.halt[h];if(!s||!s.bild)return false;var z=links&&s.zeilen>1?1:0;x=Math.round(x);y=Math.round(y);
 if(links&&!z){g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(s.bild,i*s.cw,0,s.cw,s.ch,-s.ax,-s.ay,s.cw,s.ch);g.restore()}else g.drawImage(s.bild,i*s.cw,z*s.ch,s.cw,s.ch,x-(z?s.cw-s.ax:s.ax),y-s.ay,s.cw,s.ch);return true}
function frei(b){if(b&&b.halt)Object.keys(b.halt).forEach(function(h){var s=b.halt[h];if(s.bild&&s.bild.close)s.bild.close();s.bild=null})}
var API={HALT:HALT,VERF:VERF,GRIFFHOEHE:GRIFFHOEHE,bildVon:bildVon,male:male,frei:frei};

// ═══════════════════════════════ Kampfkern: Haltungen, Verkleidung ═══════════════════════════════
var O='#22150c',P=Math.PI;
var GLY={N:'101 111 111 111 101',O:'111 101 101 101 111',T:'111 010 010 010 010',A:'010 101 111 101 101',H:'101 101 111 101 101',I:'1 1 1 1 1',E:'111 100 110 100 111',F:'111 100 110 100 100',' ':'0 0 0 0 0'};
function breite(s){return s.split('').reduce(function(a,c){return a+GLY[c].split(' ')[0].length+1},-1)}
// Fußbahn: Stützpunkte [Anteil, x, y, Zehe], weich dazwischen
function bahn(K,p){p=(p%1+1)%1;for(var i=0;i<K.length-1;i++)if(p<=K[i+1][0]){var a=K[i],b=K[i+1],u=(p-a[0])/(b[0]-a[0]);return[1,2,3].map(function(k){return a[k]+(b[k]-a[k])*u})}return K[0].slice(1)}
var LAUF=[[0,15,0,-.22],[.18,-1,0,0],[.36,-17,0,.5],[.5,-20,-14,.95],[.64,-4,-19,.5],[.8,14,-14,-.05],[.92,20,-4,-.3],[1,15,0,-.22]],
 ZEHEN=[[0,12,0,.35],[.6,-11,0,.45],[.72,-10,-12,.6],[.86,6,-19,.3],[1,12,0,.35]],
 KRANK=[[0,7,0,0],[.35,-3,0,0],[.6,-6,-1,.25],[1,7,0,0]],GUT=[[0,-8,0,.2],[.2,2,-7,0],[.4,12,0,0],[1,-8,0,.2]];
function rad(n,f){var a=[];for(var i=0;i<n;i++)a.push(f(i/n,i));return a}
function rennBild(p,dick){var s=Math.cos(2*P*p),r=bahn(LAUF,p),f=bahn(LAUF,p+.5);r[0]+=2;f[0]-=2;return{t:.6+3.6*Math.cos(4*P*(p-.17)),l:dick?8:14,n:dick?.06:.12,r:r,f:f,m:[16-19*s,-46-9*-s],o:[14+17*s,-46-9*s],weh:.75+.25*Math.sin(4*P*p),k:[-.06,1,0],rennt:1}}
// Haltung: t tiefer, l Vorlage, n Neigung, r/f rechter und linker Fuß [x, y, Zehe], m vordere Hand, o hintere Hand, v Unterarm hinten vor dem Rumpf, k [Kopf drehen, x, y], a Augen zu, w Gesicht (weh, wut, ruf),
// d Ding in der Hand, b Blick (−1 zurück, 1 vor, 2 hoch), blau Beulen, weh Umhang flattert
var W0={t:0,l:0,n:0,r:[7,0,0],f:[-7,0,0],m:[13,-31],o:[-10,-31],v:0,k:[0,0,0],b:1,weh:0};
function H(o){return Object.assign({},W0,o)}
var POSEN={
 stehen:[H({m:[12,-24],o:[-13,-33],k:[-.1,0,0],b:2,pfeif:1}),H({m:[12,-24],o:[-13,-33],k:[-.14,0,0],b:2,pfeif:2,r:[9,0,-.3]}),H({m:[12,-24],o:[-13,-33],k:[.04,1,0],b:1}),H({m:[12,-24],o:[-13,-33],k:[-.02,-2,0],b:-1})],
 schleichen:rad(8,function(p,i){var r=bahn(ZEHEN,p),f=bahn(ZEHEN,p+.5);return H({t:4+1.6*Math.cos(4*P*p),l:10,n:.07,r:r,f:f,m:[27,-57-(i&1)*2],o:[23,-61+(i&1)*2],v:1,k:[.05,3,1],b:i===3||i===4?-1:1,pfote:1})}),
 greifen:[H({l:3,m:[14,-36],o:[-12,-35],k:[-.12,0,0],b:2,pfeif:1}),H({l:8,n:.04,t:1,m:[24,-40],o:[-13,-36],r:[11,0,0],f:[-9,0,.2],k:[-.06,0,0],b:-1}),H({l:9,n:.05,t:1.5,ziel:1,o:[-14,-37],r:[12,0,0],f:[-9,0,.3],k:[-.2,-1,0],b:2,segen:1}),
  H({l:2,m:[17,-37],o:[-13,-36],r:[9,0,0],k:[-.12,0,0],b:2,d:'beutel'}),H({l:-2,m:[-7,-34],o:[-13,-34],k:[-.05,0,0],b:-1,d:'beutel'}),H({m:[-8,-30],o:[-13,-34],k:[-.16,0,0],b:2,pfeif:2,d:'beutel'}),
  H({l:-4,n:-.05,m:[20,-50],o:[-15,-50],k:[-.1,-1,0],w:'weh',d:'falle',r:[9,-3,0]}),H({l:1,m:[9,-60],o:[-3,-34],k:[.1,1,2],a:1,mund:1})],
 zaehlen:[H({l:7,n:.03,t:1,m:[17,-42],o:[15,-37],v:1,k:[.24,2,2],d:'offen'}),H({l:7,n:.03,t:1,m:[21,-52],o:[15,-37],v:1,k:[.12,2,1],d:'muenze'}),H({l:6,t:1,m:[14,-59],o:[15,-37],v:1,k:[.05,2,1],a:1,d:'biss'}),
  H({l:5,t:.5,m:[24,-60],o:[15,-37],v:1,k:[-.06,1,0],d:'zahn'}),H({l:7,n:.03,t:2,m:[13,-40],o:[14,-37],v:1,k:[0,-3,1],b:-1,d:'offen'}),H({l:7,n:.03,t:2,m:[13,-40],o:[14,-37],v:1,k:[.02,3,1],b:1,d:'offen'})],
 rennen:rad(8,function(p){return H(rennBild(p))}),
 rutschen:[H({t:5,l:-6,n:-.1,r:[19,0,-.35],f:[-6,0,.2],m:[21,-60],o:[-16,-58],k:[.05,0,0],w:'weh',weh:.4}),H({t:9,l:-9,n:-.16,r:[25,0,-.4],f:[-2,0,.1],m:[12,-76],o:[-22,-52],k:[.1,0,0],w:'weh',weh:.1}),H({t:8,l:-2,n:-.05,r:[23,0,-.3],f:[-5,0,.2],m:[25,-46],o:[-20,-64],k:[.05,0,0],w:'weh',weh:.1})],
 verstecken:[H({t:17,l:9,n:.05,r:[9,0,0],f:[-6,0,.35],m:[15,-36],o:[12,-38],v:1,k:[.12,1,4],b:1}),H({t:13,l:8,n:.02,r:[9,0,0],f:[-6,0,.3],m:[17,-40],o:[13,-42],v:1,k:[-.04,2,0],b:1}),H({t:13,l:6,r:[9,0,0],f:[-6,0,.3],m:[17,-40],o:[13,-42],v:1,k:[-.06,-2,0],b:-1}),H({t:16,l:9,n:.05,r:[9,0,0],f:[-6,0,.35],m:[14,-61],o:[12,-38],v:1,k:[0,1,3],b:1,psst:1})],
 geschlagen:rad(6,function(p,i){var s=i&1?1:-1;return H({t:6+(i%3)*2,l:(i&1?10:-5),n:s*.09,r:[10+(i%3),0,0],f:[-9,0,.2],m:[13+s*2+(i&1?6:0),-70+i%3*2],o:[(i&1?6:-9),-69],v:1,k:[s*.16,s*2,3],w:'weh',a:i%3===1,blau:1,stern:i+1})}),
 liegen:[0,1,2,3].map(function(i){return{liegt:1,wind:i>1,i:i,blau:1,k:[0,0,0],b:1,weh:0,stern:i<2?i*3+1:0,a:i<2}}),
 humpeln:rad(8,function(p,i){var krank=p<.4,x=Math.sin(p*2*P);return H({t:3+(krank?3.4*Math.sin(p/.4*P):0),l:9+(krank?3:0),n:.05+(krank?.05:0),r:bahn(KRANK,p),f:bahn(GUT,p),m:[13,-34+x],o:[-9,-35],v:0,k:[.14,2,2+(krank?1:0)],blau:1,w:krank?'weh':'',halten:1})}),
 ueben:[H({t:2,l:5,m:[19,-50],o:[14,-52],v:1,b:1,pfote:1}),H({t:3,l:9,n:.04,m:[27,-46],o:[-12,-40],r:[10,0,0],f:[-9,0,.2],b:1}),H({t:4,l:13,n:.07,m:[35,-42],o:[-14,-42],r:[12,0,0],f:[-10,0,.35],k:[.05,2,0],zunge:1}),
  H({t:-1,l:-7,n:-.1,m:[17,-80],o:[-19,-78],r:[9,-4,.3],f:[-8,-2,.3],k:[-.05,-1,0],w:'weh',bimm:1}),H({t:1,l:5,m:[14,-61],o:[-10,-36],b:1,psst:1}),H({l:2,m:[13,-33],o:[-11,-33],b:-1})]
};
var VPOSEN={
 rennen:rad(8,function(p){return H(Object.assign(rennBild(p,1),{w:'wut',faust:1}))}),
 schlagen:[H({t:2,l:3,m:[17,-56],o:[13,-54],v:1,r:[9,0,0],f:[-9,0,0],w:'wut'}),H({t:4,l:-5,n:-.05,m:[-9,-58],o:[17,-54],v:1,r:[9,0,0],f:[-10,0,0],w:'wut'}),H({t:4,l:13,n:.1,m:[38,-52],o:[8,-52],v:1,r:[13,0,0],f:[-10,0,.4],w:'ruf',ziel2:1}),
  H({t:2,l:5,m:[18,-55],o:[14,-55],v:1,r:[11,0,0],f:[-9,0,.2],w:'wut'}),H({t:4,l:-2,m:[15,-52],o:[-14,-62],r:[9,0,0],f:[-10,0,0],w:'wut'}),H({t:5,l:14,n:.12,m:[3,-46],o:[35,-44],v:1,r:[12,0,0],f:[-10,0,.4],w:'ruf'})],
 treten:[H({t:2,l:2,m:[16,-52],o:[-12,-52],r:[8,0,0],f:[-7,0,0],w:'wut'}),H({t:3,l:5,n:.04,m:[19,-54],o:[-15,-56],r:[-14,-9,.6],f:[-4,0,0],w:'wut'}),H({t:1,l:-7,n:-.1,m:[-6,-54],o:[19,-58],r:[30,-15,-.4],f:[-4,0,0],w:'ruf'}),H({t:2,l:0,m:[8,-50],o:[8,-54],r:[17,-7,-.2],f:[-5,0,0],w:'wut'})],
 schnaufen:rad(4,function(p,i){var h=i&1;return H({t:5+h*1.6,l:15+h,n:.1,r:[9,0,0],f:[-8,0,0],m:[17,-23+h*1.5],o:[7,-23+h*1.5],k:[.16+h*.05,2,2+h*1.5],a:i===3,keuch:i+1})}),
 drohen:rad(4,function(p,i){return H({l:5+(i&1)*2,n:.03,m:[[22,-78],[27,-70],[21,-80],[29,-68]][i],o:[-9,-36],r:[9,0,0],f:[-9,0,.1],w:'ruf',k:[(i&1)*.05,1,0]})})
};
var HUT={strohhut:'stroh',reisehut:'stroh',stirnband:'band',stirnreif:'band',priesterbinde:'band',krone:'krone','kranz-blumen':'kranz',lorbeer:'kranz',kapuze:'kapuze',schleier:'tuch',kopftuch:'kapuze',lappen:'kappe',filzkappe:'kappe',lederkappe:'kappe',wollmuetze:'kappe',peruecke:'kappe'};      // Hutformen wie ludus/kunden.js
var ZW=140,ZH=124,AX=70,AY=102,SS=3;
function hell(c,k){var z=k<0?0:255,h=/^#[0-9a-f]{6}$/i.test(c||'')?c:'#7e5836';k=Math.abs(k);return'#'+[1,3,5].map(function(i){var v=parseInt(h.slice(i,i+2),16);return Math.round(v+(z-v)*k).toString(16).padStart(2,'0')}).join('')}

function eine(M,e,verf,K){
 var lk=e.leute&&K.leute?K.leute(e.g,M):e.kleid?{g:JSON.parse(JSON.stringify(e.g)),kleid:e.kleid}:null,g=lk?lk.g:JSON.parse(JSON.stringify(e.g)),b=g.body||{},bk,kl=verf?-1:Math.max(0,Math.min(5,e.stufe|0)),T=verf?VPOSEN:POSEN,META=verf?VERF:HALT;
 for(bk in b)if(b[bk]){b[bk].fracture=false}
 var weg=function(k){return!!(b[k]&&b[k].missing)},ohneR=weg('rs')||weg('rua')||weg('rfa')||weg('rh'),ohneL=weg('ls')||weg('lua')||weg('lfa')||weg('lh'),hand=!ohneR?'r':!ohneL?'l':'m';
 var ruest=verf&&g.enemyGear&&g.enemyGear.armor||{};g.equipment={weapon:null,secondary:null,shield:null,armor:{}};g.enemyGear={weapon:null,secondary:null,shield:null,armor:ruest};
 var RUND=M.koepfeRund===true;
 var mantel=/^#[0-9a-f]{6}$/i.test(e.mantel||'')?e.mantel:'#6b4a7a';
 if(!verf)g.appearance=Object.assign({},g.appearance,{cloth:['#6e5a3c','#3f6d6a','#5d5240','#75644a','#26364f','#b59a6c'][kl]});
 var ap=g.appearance,haut=ap.skin||'#b89066',dunkel=ap.shade||'#7a5a3a';
 // Holzbein: fehlt wirklich eines, dann dort; sonst täglich die andere Seite. Beim Rennen und Liegen hat er plötzlich zwei gesunde Beine
 var echt=weg('rt')||weg('rsh')||weg('rf')?'r':weg('lt')||weg('lsh')||weg('lf')?'l':'',holz=kl===2?echt||((e.tag|0)&1?'l':'r'):'';
 var ce=new root.OffscreenCanvas(ZW*SS,ZH*SS),x=ce.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=false;
 var R=function(a,y,w,h,f){x.fillStyle=f;x.fillRect(a,y,w,h)},poly=function(Q,f,rand){x.beginPath();Q.forEach(function(p,i){x[i?'lineTo':'moveTo'](p[0],p[1])});x.closePath();x.fillStyle=f;x.fill();if(rand!==0){x.strokeStyle=rand||O;x.lineWidth=1.7;x.lineJoin='round';x.stroke()}},
  strich=function(a,c,d,f,h,w){x.strokeStyle=h;x.lineWidth=w;x.lineCap='butt';x.beginPath();x.moveTo(a,c);x.lineTo(d,f);x.stroke()};
 function ellb(s,h){var dx=h.x-s.x,dy=h.y-s.y,l=Math.hypot(dx,dy);if(l>=27.8)return{x:(s.x+h.x)/2,y:(s.y+h.y)/2};var a=Math.atan2(dy,dx)+Math.acos(Math.min(1,l/28));return{x:s.x+Math.cos(a)*14,y:s.y+Math.sin(a)*14}}
 var I=null,F=null,name='',nr=0,hR=null,hL=null,done=0,kopfAn=0,links=0,merk=null,abst=0,sackB=16,tief=0;
 function rumpf(b0,b1,y1,f){var c=I.chest,z=F.rennt?-3*F.weh:0;return poly([[c.x-b0,c.y-5],[c.x-4,c.y-8],[c.x+4,c.y-8],[c.x+b0,c.y-5],[c.x*.6+b0+.5,c.y+9],[b1+1+z*.3,y1],[-b1-1+z,y1],[c.x*.6-b0-.5,c.y+9]],f)}
 function text(s,ux,uy,f){var m=x.getTransform(),w=breite(s),px,py;x.save();
  if(Math.abs(m.b)>.55){x.translate(ux,uy);var k=1/Math.hypot(m.a,m.b)*SS;x.scale(links?-k:k,k);px=-w/2;py=0}else{px=Math.round((m.a*ux+m.c*uy+m.e)/SS-w/2);py=Math.round((m.b*ux+m.d*uy+m.f)/SS);x.setTransform(SS,0,0,SS,0,0)}
  x.fillStyle=f;for(var i=0;i<s.length;i++){var Z=GLY[s[i]].split(' ');Z.forEach(function(q,r){for(var j=0;j<q.length;j++)if(q[j]==='1')x.fillRect(px+j,py+r,1,1)});px+=Z[0].length+1}x.restore()}
 function kopfDreh(){var h=I.head,k=F&&F.k||[0,0,0];x.translate(h.x+k[1],h.y+10+k[2]);x.rotate(k[0]);x.translate(-h.x,-h.y-10)}
 // ── hinter dem Körper: Umhang (Kunde), Lumpen (Bettler) ──
 function hinten(){var c=I.chest,w=F.weh||0,u=c.x-9;
  if(kl===5){poly([[c.x-6,c.y-6],[c.x+6,c.y-6],[6,-10],[-9-w*14,-7-w*12],[-17-w*20,-9-w*19],[-13-w*8,-27-w*9]],hell(mantel,-.35))}
  else if(kl===2)poly([[c.x-9,c.y-3],[c.x,c.y-3],[-3,-13],[-10-w*9,-9-w*8],[-13-w*13,-15-w*9],[-12,-28]],'#3e3528');
  else if(kl===4)poly([[c.x-9,c.y-4],[c.x+2,c.y-4],[2,-14],[-9-w*10,-12-w*9],[-15-w*15,-15-w*13],[u-3,-30]],'#6e1f2c')}
 // ── Kleid ──
 function kleid(){var c=I.chest,i,h=I.head;
  if(kl===0){return}
  if(kl===1){rumpf(11,13,-15,'#3f7a74');R(c.x-10,c.y-1,2.2,24,'#5fa098');for(i=-9;i<11;i+=4)R(c.x*.3+i,-24,1.7,8,'#2d5a56');R(-12,-18,25,2.2,'#d9b45a');poly([[c.x-10,c.y-4],[c.x-5,c.y-7],[10,-30],[11,-25],[4,-25]],'#d9b45a');R(-11.5,-31,24,3.6,'#a8742c');R(3,-32,4,6,'#7d5320')}
  else if(kl===2){rumpf(11,13,-15,'#6b5d45');for(i=-12;i<13;i+=4)poly([[i-1,-17],[i+3.4,-17],[i+1.4,-11-((i*7)&3)]],'#6b5d45',0);R(c.x-10,c.y,2,22,'#857558');
   [[-6,8,6,6,'#8f5a3a'],[2,14,7,5,'#4f6a5a'],[-3,20,5,5,'#9a8a4a']].forEach(function(q){R(c.x*.6+q[0],c.y+q[1],q[2],q[3],q[4]);R(c.x*.6+q[0]-1,c.y+q[1]+2,1.7,1.7,'#e0d2a8');R(c.x*.6+q[0]+q[2]-1,c.y+q[1]+1,1.7,1.7,'#e0d2a8')});R(-11.5,-31,24,2.2,'#c9b07a');R(6,-31,2,7,'#c9b07a');
   if(!F.rennt){poly([[2,-27],[12,-27],[10,-21],[4,-21]],'#8a5f35');R(4,-26,6,1.7,'#5d3d20')}}      // Bettelschale am Strick
  else if(kl===3){rumpf(12,14,F.rennt?-14:-6,'#7d6a4c');R(c.x-10.5,c.y+1,2.4,36,'#97835f');[-6,-1,5].forEach(function(a){strich(c.x*.5+a*.8,c.y+12,a*1.4,F.rennt?-15:-7,'#5e4e36',1.4)});R(-11.5,-30,24,2.2,'#d8c79a');strich(6,-29,7,-14,'#d8c79a',2);R(5.6,-22,3.2,2.4,'#b9a678');R(5.8,-15,3.2,2.4,'#b9a678');
   poly([[c.x-12,c.y-5],[c.x-5,c.y-9],[c.x+6,c.y-9],[c.x+12,c.y-5],[c.x+9,c.y+4],[c.x,c.y+7],[c.x-10,c.y+4]],'#66553a');poly([[c.x-1,c.y-3],[c.x+7,c.y-3],[c.x+6,c.y+2],[c.x+3,c.y+5],[c.x,c.y+2]],'#efe3c4');R(c.x+1,c.y-2,1.2,4,'#b9a07a');R(c.x+3.6,c.y-2,1.2,5,'#b9a07a')}      // Muschel der Pilger
  else if(kl===4){rumpf(11.5,14,-17,'#2f4a72');R(c.x-10,c.y,2.2,20,'#4c6e9e');R(-14,-19.4,28.5,2.4,'#e0b84a');R(c.x+1,c.y-4,1.8,18,'#e0b84a');for(i=0;i<4;i++)R(c.x*(1-i*.14)-3,c.y-1+i*5,2.6,2,'#f3e2a0');R(-11.5,-31,24,3,'#7a1f2c');R(1,-32,5,5,'#e0b84a');
   poly([[c.x-9,c.y-4],[c.x-7,c.y-10],[c.x+8,c.y-10],[c.x+10,c.y-4],[c.x+5,c.y-2],[c.x,c.y-3.4],[c.x-5,c.y-2]],'#f3ecd8');for(i=0;i<4;i++)R(c.x-6+i*3.8,c.y-8,1.4,5,'#c8bd9c');for(i=0;i<7;i++){var t=i/6;R(c.x-7+t*14,c.y+Math.sin(t*P)*8,2.2,2.2,i%2?'#f6d873':'#c8952c')}R(c.x-1.5,c.y+7,5,5,O);R(c.x-.7,c.y+7.7,3.4,3.4,'#c23a2c')}
  else if(kl===5){rumpf(11,13,-15,'#b59a6c');R(c.x-10,c.y+4,2,20,'#cdb488');R(-11.5,-31,24,2.4,'#5d4028');R(2,-32,4,4.4,'#c9ced0');
   poly([[c.x-13,c.y-3],[c.x-6,c.y-9],[c.x+7,c.y-9],[c.x+12,c.y-4],[c.x+9,c.y+1],[c.x+3,c.y+2],[c.x-3,c.y+8],[-10,-24],[-14-(F.weh||0)*9,-13-(F.weh||0)*8],[-16-(F.weh||0)*8,-20-(F.weh||0)*7]],mantel);R(c.x-9,c.y-3,2.2,14,hell(mantel,.25));R(c.x+3,c.y-5,5,5,O);R(c.x+3.9,c.y-4.2,3.2,3.2,'#e0b84a')}}
 // Sack über Kopf und Rumpf, zwei Löcher; die Schrift steht immer lesbar
 function sack(){var c=I.chest,h=I.head,k=F&&F.k||[0,0,0],hx=h.x+k[1]+k[0]*-8,hy=h.y+k[2],B=sackB,s=F.rennt?-2:0;
  var oben=RUND?[[hx-10,hy+9],[hx-11,hy-4],[hx-9.4,hy-9.6],[hx-12.4,hy-13],[hx-7,hy-12.6],[hx-3,hy-14.6],[hx+3,hy-14.6],[hx+7,hy-12.6],[hx+12,hy-13.6],[hx+9.4,hy-9.6],[hx+11,hy-4],[hx+11,hy+9]]      // KR5: der Sack sitzt auf dem runden Kopf, die Zipfel bleiben
   :[[hx-10,hy+9],[hx-11,hy-7],[hx-14,hy-13],[hx-8,hy-11.5],[hx,hy-12.5],[hx+8,hy-11.5],[hx+13,hy-14],[hx+11,hy-7],[hx+11,hy+9]];
  poly(oben.concat([[c.x+B,c.y],[c.x*.6+B+.5,c.y+14],[B-1+s*.3,-20],[-B+1+s,-20],[c.x*.6-B-.5,c.y+14],[c.x-B,c.y]]),'#b2965c');
  R(hx-8.5,hy-(RUND?6:8),2.2,RUND?13:15,'#cdb27a');R(c.x-B+1.5,c.y+3,2.2,22,'#cdb27a');for(var i=0;i<20;i++){var v=(i*13%20)/20,u=(i*7%20)/20*2-1;R(c.x*(1-v)+u*(B-3),c.y+1+v*(-24-c.y),1.7,1.7,i%3?'#9c8049':'#cbb078')}for(i=-B+1;i<B-1;i+=3.4)R(i+s*.5,-21,1.7,2+(i*7&3),'#8f7543');strich(hx-9,hy+9.6,hx+10,hy+9.6,'#8f7543',1.5);
  [-3.4,5.6].forEach(function(a,j){var bx=hx+a,by=hy-(j?0:.8);R(bx-3.6,by-3.4,7,7,'#1b120b');if(F.a){R(bx-2.4,by,4.6,1.7,haut)}else{R(bx-2.4,by-2.2,4.8,4.6,'#f8f0dc');var q=F.b<0?-2.2:F.b>1?-.6:.6;R(bx+q,by+(F.b>1?-2.2:-.8),2.2,2.4,'#1b120b')}});
  if(F.w==='weh')R(hx-1,hy+6,5,1.8,'#1b120b')}
 function sackText(){var c=I.chest,y=F.liegt?c.y+4:c.y+4;text('NOT A',c.x*.55-1.5,y,'#4a1c12');text('THIEF',c.x*.4-1.5,y+11,'#4a1c12')}
 // ── Kopf ──
 function kopf(){var h=I.head,X=h.x,Y=h.y,i;if(weg('head')||kl===0)return;
  if(F.w!=='weh'&&F.w!=='ruf'&&F.w!=='wut'&&!F.a&&kl>0){R(X-1.4,Y-.4,2,2.6,'#f8f0dc');R(X+3.6,Y-.4,2,2.6,'#f8f0dc');var q=F.b<0?0:F.b>1?.5:1;R(X-1.4+q,Y+(F.b>1?-.6:.6),1.2,1.6,'#2a1c14');R(X+3.6+q,Y+(F.b>1?-.6:.6),1.2,1.6,'#2a1c14')}
  if(F.pfeif){R(X+3,Y+6.4,3.4,3,'#7a3a2c');R(X+4,Y+7.2,1.6,1.6,'#2a1210')}
  if(F.zunge){R(X+4,Y+7,4,2.4,'#c8504a')}
  if(kl===1){var s=nr>=0&&['stehen','greifen','rennen','geschlagen','verstecken','ueben'].indexOf(name)>=0?1:-1;if(name==='zaehlen'&&nr>2)s=1;      // hängt mal am einen, mal am anderen Ohr
   if(RUND){poly([[X-8,Y-4],[X-7.4,Y-7],[X-4.6,Y-9.6],[X+5.4,Y-9.6],[X+8,Y-7],[X+8.8,Y-4]],'#a8742c');R(X-4.6,Y-8.6,7,1.6,'#c99648')}/* KR5 */else{R(X-8.6,Y-9,17.6,5.4,O);R(X-7.6,Y-8.4,15.6,4,'#a8742c');R(X-7,Y-8.4,9,1.6,'#c99648')}R(X-1,Y-10.6,3,2.4,'#d9b45a');
   var w=F.rennt?-.75:0;x.save();x.translate(X+(s>0?7.5:-6),Y+3);strich(0,-2,0,3,'#e8dcc0',1.4);x.rotate((s>0?-.16:.2)+w*(s>0?1:.8));poly([[-6,1],[-2,3],[3,1],[6.4,3],[7,9],[4,16],[1,20],[-3,16],[-7,9]],'#c8641e');R(-4.4,5,1.7,8,'#e8893a');R(-.6,6,1.7,10,'#e8893a');R(3,5,1.7,7,'#9a4612');R(-2.4,3.4,5,1.7,'#7a3208');x.restore();
   strich(X+(s>0?-7:7.6),Y+4,X+(s>0?-9:10),Y+11,'#e8dcc0',1.3)}
  else if(kl===2){poly([[X-9,Y-2],[X-9.6,Y-7],[X-5,Y-11],[X+3,Y-11.4],[X+8.5,Y-7.5],[X+9,Y-3.4]],'#544a38');R(X-7,Y-9,7,1.7,'#6e624b');R(X+2,Y-9,4,3,'#8f5a3a');poly([[X-9,Y-4],[X-12,Y+7],[X-8,Y+12],[X-5,Y+3]],'#544a38');R(X+1.8,Y-2,6.2,5,O);strich(X+8,Y-1,X-8,Y-5,O,1.5)}      // Augenklappe, auch sie echt nur dienstags
  else if(kl===3){poly([[X-8,Y+12],[X-12,Y+5],[X-12,Y-5],[X-7,Y-12],[X+2,Y-14],[X+9,Y-9.5],[X+10,Y-3.4],[X+5,Y-6],[X-2,Y-6],[X-5,Y],[X-5,Y+8],[X-2,Y+13]],'#66553a');R(X-9.6,Y-4,2.2,11,'#7f6c4b');R(X-5,Y-11,8,1.8,'#7f6c4b')}
  else if(kl===4){poly([[X-13,Y-4],[X-14,Y-7.5],[X-7,Y-8],[X-6,Y-14],[X+5,Y-14.5],[X+7,Y-8.5],[X+14,Y-8],[X+13,Y-4.4]],'#26364f');R(X-6,Y-9,13,2.2,'#e0b84a');R(X-4,Y-13,6,1.7,'#4c6e9e');var fw=F.rennt?5:0,D=[[-3,-12],[-7,-18],[-12-fw,-21+fw*.6],[-17-fw,-20+fw],[-21-fw,-16+fw]];[6,3.6].forEach(function(br,j){for(i=1;i<D.length;i++)strich(X+D[i-1][0],Y+D[i-1][1],X+D[i][0],Y+D[i][1],j?(i&1?'#f3ecd8':'#d4574a'):O,br-i*.4)});
   R(X+1,Y+5.6,6.6,1.7,ap.hair||'#3a2a1c');R(X-.4,Y+4.4,1.7,1.7,ap.hair||'#3a2a1c');R(X+7,Y+4.4,1.7,1.7,ap.hair||'#3a2a1c')}
  else if(kl===5)strohhut('#c9a659','#e0c37c','#7a3a22');
  else if(verf&&lk&&lk.kleid){var f=HUT[lk.kleid.kopf]||'',A=lk.kleid.farben&&lk.kleid.farben[0]||'#7e5836',B=lk.kleid.farben&&lk.kleid.farben[1]||hell(A,.22);
   if(f==='stroh')strohhut(A,B,'#7a3a22');else if(f==='band'){R(X-8,Y-4.6,17,3.4,A);R(X-8,Y-4.6,17,1.6,B)}else if(f==='kranz')for(i=0;i<8;i++)R(X-8.5+i*2.2,Y-6+(i&1)*1.7,2.4,2.8,i&1?A:B);
   else if(f==='krone'){R(X-8,Y-7,17,4.6,A);R(X-8,Y-7,17,1.6,B);for(i=0;i<5;i++)R(X-8+i*3.8,Y-11,1.8,4.4,B)}else if(f==='kappe'){poly([[X-9,Y-3],[X-9,Y-8],[X-4,Y-11.5],[X+5,Y-11.5],[X+9.6,Y-8],[X+9.6,Y-3]],A);R(X-5,Y-10.4,9,1.7,B)}
   else if(f){poly([[X-8,Y+12+(f==='tuch'?5:0)],[X-11.6,Y+5],[X-11,Y-5],[X-6,Y-11.5],[X+3,Y-12],[X+9,Y-8],[X+9.6,Y-4],[X-3,Y-5.4],[X-5,Y+1],[X-4.6,Y+10]],A);R(X-9.4,Y-4,2,12,B)}}
  beulen()}
 function strohhut(a,c,d){var X=I.head.x,Y=I.head.y;poly([[X-17,Y-3.4],[X-15,Y-6.4],[X-8,Y-7],[X-6,Y-13],[X+6,Y-13],[X+8.4,Y-7],[X+15,Y-6.4],[X+17,Y-3.4]],a);R(X-14,Y-6,28,1.6,c);R(X-5,Y-12,9,1.6,c);R(X-7,Y-8.4,15,2.2,d)}
 function beulen(){if(!F.blau)return;var X=I.head.x,Y=I.head.y;if(kl!==0){x.globalAlpha=.8;R(X+1.8,Y-1.6,6.4,5.4,'#5b3a6e');x.globalAlpha=1;R(X+3,Y+.6,4,1.6,'#2a1626');R(X-5,Y+5,4.4,2.6,'#b0565e');R(X-6,Y+1.4,5.4,1.8,'#eadfc4');R(X-4.4,Y-.4,1.8,5.4,'#eadfc4')}
  if(kl===0){var kk=F.k||[0,0,0];X+=kk[1]-kk[0]*8;Y+=kk[2]}var y=[-11,-9.4,-10,-12.4,-13,-12][kl];x.beginPath();x.arc(X-2,Y+y,4.2,P,0);x.closePath();x.fillStyle='#d0605a';x.fill();x.strokeStyle=O;x.lineWidth=1.5;x.stroke();R(X-3.4,Y+y-3,2,1.4,'#f0a090')}
 // ── Ärmel und Hände ──
 var ARM=[null,['#3f7a74','#5fa098','#d9b45a',4.8,.42],['#6b5d45','#857558','#4f4432',5,.62],['#7d6a4c','#97835f','#5e4e36',6,.8],['#2f4a72','#4c6e9e','#e0b84a',5.6,.78],['#b59a6c','#cdb488','#8a7048',4.8,.45]][kl];
 // PK5 (KOERPER_FAHRPLAN.md): auf dem neuen Körper (?pk=1) sitzen Schulter und Ellbogen, wo der Maler sie hat
 function neuerArm(){var N=M.koerperNeu&&M.koerperNeu.gerade;return N&&N.F.wurzel?N.F:null}
 function aermel(seite,s,h,fern){if(!ARM||weg(seite+'s')||weg(seite+'ua'))return;var N5=neuerArm();if(N5)s=N5.wurzel[seite];var e2=N5?M.figurTeile.ellbogen({root:s,target:h,seite:seite,winkel:N5.th}):ellb(s,h),kurz=weg(seite+'fa'),f=fern?hell(ARM[0],-.28):ARM[0],seg=function(p,q,a,c){var dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;poly([[p.x+nx*a,p.y+ny*a],[q.x+nx*c,q.y+ny*c],[q.x-nx*c,q.y-ny*c],[p.x-nx*a,p.y-ny*a]],f)},k=ARM[4],m={x:e2.x+(h.x-e2.x)*k,y:e2.y+(h.y-e2.y)*k};
  if(!kurz)seg(e2,m,4.2,kl===3?6.4:4.7);seg(s,e2,ARM[3],4.6);if(kurz){R(e2.x-3,e2.y+1,6,1.8,ARM[2]);return}if(!fern)R(s.x-3,s.y-3,5,2,ARM[1]);
  x.save();x.translate(m.x,m.y);x.rotate(Math.atan2(h.y-e2.y,h.x-e2.x));if(kl===4){R(-1.6,-5.2,3.2,10.4,'#f3ecd8')}else R(-1.6,kl===3?-6:-4.6,2.2,kl===3?12:9.2,ARM[2]);x.restore()}
 function faust(h,fern){R(h.x-3.4,h.y-3,6.8,6,O);R(h.x-2.4,h.y-2,4.8,4,fern?dunkel:haut);R(h.x-2.4,h.y-2,4.8,1.2,'#eac39a');if(kl===4){R(h.x+.8,h.y-2.6,1.8,2,'#f6d873');R(h.x-2,h.y-2.6,1.8,2,'#4fd0c0');R(h.x-.6,h.y+.4,1.7,1.7,'#d8433a')}}
 function beutel(p,offen){poly([[p.x-2.6,p.y+1],[p.x+2.6,p.y+1],[p.x+5.4,p.y+7],[p.x+3.4,p.y+11],[p.x-3.4,p.y+11],[p.x-5.4,p.y+7]],'#8a4f2a');R(p.x-3.4,p.y+5,1.8,4,'#b8753e');R(p.x-3,p.y+1.4,6,1.8,offen?'#f0c64e':'#e0c98a');if(offen){R(p.x-1,p.y-.6,2.4,2,'#fff0a0')}}
 function falle(p){R(p.x-1,p.y-1,13,7,O);R(p.x,p.y,11,5,'#b98a4a');R(p.x,p.y,11,1.6,'#d8b06a');strich(p.x+2,p.y+.6,p.x+9,p.y+.6,'#d6dcdc',1.6);strich(p.x+9,p.y,p.x+9,p.y+5,'#d6dcdc',1.6);R(p.x+3,p.y+2,3,2.4,'#f0c64e')}
 function peg(q){R(q.x-4.6,q.y-4,9.2,7,O);R(q.x-3.6,q.y-3,7.2,5,'#7a4a28');R(q.x-3.6,q.y-3,7.2,1.6,'#a8703e')}
 function holzbein(an){var a=an[holz+'_kn'],f=an[holz+'f'];if(!a||!f)return;strich(a.x,a.y,f.x,f.y+2.4,O,5.4);strich(a.x,a.y,f.x,f.y+1.6,'#c89a5a',3);strich(a.x-.6,a.y,f.x-.6,f.y+1.6,'#e6c084',1.1);R(f.x-3,f.y+.6,6,2.6,O);peg(a)}
 function stock(h,w){x.save();x.translate(h.x,h.y);x.rotate(w);R(-2.4,-7,4.8,26,O);R(-1.4,-6,2.8,24,'#c89a5a');R(-1.4,-6,1,24,'#e6c084');R(-4.6,-11,9.2,6.4,O);R(-3.6,-10,7.2,4.4,'#7a4a28');x.restore()}
 // ── Haltung an den Zeichner ──
 function zielHand(s){var t=I.m,det=t.a*t.d-t.b*t.c,L=26,best=null;      // Punkt auf Beutelhöhe, so weit vorn, wie der Arm reicht
  for(var wx=46;wx>4;wx-=.25){var X=(links?-wx:wx)+merk.ax-t.e,Y=GRIFFHOEHE+merk.ay-t.f,q={x:(X*t.d-Y*t.c)/det,y:(Y*t.a-X*t.b)/det};if(Math.hypot(q.x-s.x,q.y-s.y)<=L){best=q;abst=wx;break}}return best||{x:s.x+18,y:s.y+18}}
 function figur(ax,ay){I=null;done=0;kopfAn=0;hR=hL=null;merk={ax:ax,ay:ay,hand:null};var maul=hand==='m'&&F.ziel;
  if(maul)F=Object.assign({},F,{t:13,l:17,n:.3+tief*.07,r:[17+tief*2,0,0],f:[-7,0,.4],k:[.5,3,5]});
  var liegt=!!F.liegt,extra=liegt?{down:true,fallSide:-1,state:'idle',seed:F.wind?(F.i-2)*2.09:F.i*2.4,agony:F.wind?{pose:1,part:'arm',rate:7,live:1,lie:1.35}:null,shoutTimer:F.wind?1:0,kneeDuration:99,kneeTimer:0,noNav:true}:
   F.gang!=null?{state:'move',moveSpeed:40,phase:F.gang*2*P}:{state:'guard',practice:true,closeCombat:true,armFront:!!F.v,eyesClosed:!!F.a,facePain:F.w==='weh'?1:0,shoutTimer:F.w==='ruf'?1:0,wut:F.w==='wut'};
  M.skillMoves=liegt||F.gang!=null?null:{active:true,motion:function(a,q,r){r.lean+=F.l;r.tilt+=F.n;return r},evade:function(){return{lift:F.t-1.5,feet:{r:{x:F.r[0]-14,y:F.r[1],toe:F.r[2]||0},l:{x:F.f[0]+13,y:F.f[1],toe:F.f[2]||0}}}},
   pose:function(a,q){var m=F.m.slice(),o=F.o.slice(),h;
    if(kl===3&&F.segen){if(hand==='r'){o=[-14,-73]}}if(F.ziel&&I&&hand!=='m'){h=zielHand(M.koerperNeu&&!M.koerperNeu.aus?{x:I.chest.x,y:I.shoulders[hand].y}/* PK5: er dreht die Schulter zum Beutel vor */:I.shoulders[hand]);m=[h.x,h.y]}
    if(F.halten&&kl!==0)m=[14,-33];if(kl===0&&name==='stehen')m=[24,-30+(nr&1)];if((F.psst||F.mund||F.d==='biss')&&I){m=[I.head.x+7+F.k[1],I.head.y+(F.psst?6:8)+F.k[2]]}
    if(F.rennt&&!verf){if(kl===0)o=[I.chest.x+3,I.chest.y-2];else if(kl===4)m=[I.head.x+7,I.head.y-6]}      // Sack und Federhut hält man beim Rennen fest
    if(hand==='l'){var z=o;o=m;m=z}hR={x:m[0],y:m[1]};hL={x:o[0],y:o[1]};var A={x:hR.x,y:hR.y},B={x:hL.x,y:hL.y};return q.hand==='l'?{main:B,off:A,angle:0}:{main:A,off:B,angle:0}}};
  function anziehen(){if(done||!I)return;done=1;if(kl===0){sack();sackText();beulen()}else{kleid();x.save();kopfDreh();kopf();x.restore()}}
  M.layerTap=function(art){if(kopfAn&&art!=='head'){x.restore();kopfAn=0}if(!I)return;if(art==='head'){x.save();kopfDreh();kopfAn=1}else if(art==='armLF')anziehen();
   else if(art==='armR'){anziehen();if(done===1){done=2;if(F.v&&hL){aermel('l',I.shoulders.l,merk.lim||hL,1);if(!ohneL){if((F.d==='offen'||F.d==='muenze'||F.d==='biss'||F.d==='zahn')&&hand==='r')beutel(hL,1);faust(hL,1)}}}}};
  M.figureDecor=function(a,p){
   if(p.layer==='back'){var t=p.ctx.getTransform();I={head:{x:p.head.x,y:p.head.y},chest:{x:p.chest.x,y:p.chest.y},shoulders:{r:{x:p.shoulders.r.x,y:p.shoulders.r.y},l:{x:p.shoulders.l.x,y:p.shoulders.l.y}},m:{a:t.a/SS,b:t.b/SS,c:t.c/SS,d:t.d/SS,e:t.e/SS,f:t.f/SS}};
    sackB=Math.max(15,10.8/Math.hypot(I.m.a,I.m.b));hinten();return}
   if(p.layer==='far'&&p.offHand){aermel('l',p.shoulders.l,p.offHand,1);if(!ohneL){faust(p.offHand,1);if(F.rennt&&holz&&!echt&&hand==='r')stock(p.offHand,.5);if(kl===3&&F.segen&&hand==='r'){R(p.offHand.x-1.6,p.offHand.y-8,2,6,dunkel);R(p.offHand.x+1,p.offHand.y-8,2,6,dunkel)}}return}
   if(p.layer!=='front'||!I)return;
   var vh=hand==='r'?p.mainHand:hand==='l'?p.offHand:null,X=p.head.x,Y=p.head.y,k=F.k||[0,0,0],mu={x:X+4+k[1]+(hand==='m'&&F.ziel?4:0),y:Y+8+k[2]};
   if(holz&&(echt||!F.rennt&&!liegt)&&p.anchors)holzbein(p.anchors);
   aermel('r',p.shoulders.r,p.mainHand,0);if(hand==='l'&&(F.v||F.ziel||F.d||F.psst||F.mund))aermel('l',p.shoulders.l,p.offHand,0);
   var h=vh||mu;
   if(F.d==='beutel')beutel(h);else if(F.d==='falle')falle(h);else if(F.d==='muenze'||F.d==='zahn'){R(h.x+1,h.y-7.4,5.4,5.4,O);R(h.x+2,h.y-6.4,3.4,3.4,F.d==='zahn'?'#f8f0dc':'#f6d045');if(F.d==='zahn')R(h.x+2.8,h.y-4.4,1.7,1.6,O);else R(h.x+2,h.y-6.4,1.7,1.7,'#fff3b0')}
   else if(F.d==='biss')R(h.x+1.4,h.y-3.8,3,3,'#f6d045');
   if((F.d==='offen'||F.d==='muenze')&&hand!=='r')beutel(hand==='l'?{x:h.x,y:h.y+2}:mu,1);
   if(!ohneR)faust(p.mainHand);if(hand==='l'&&(F.v||F.ziel||F.d||F.psst))faust(p.offHand);
   if(F.psst&&vh){R(vh.x-1.4,vh.y-8,3.4,6,O);R(vh.x-.6,vh.y-7.2,1.8,5.4,haut)}
   if(F.pfote&&!ohneR){R(p.mainHand.x+2,p.mainHand.y+1,2,4,haut);R(p.mainHand.x-1,p.mainHand.y+2,2,4,haut)}
   if(e.stock&&verf&&(name==='drohen'||name==='schlagen'||name==='rennen')&&vh){var wi=name==='drohen'?.5+(nr&1)*.4:name==='schlagen'?[2.6,1.9,4.5,3,2.2,3.4][nr]:2.5;x.save();x.translate(vh.x,vh.y);x.rotate(wi);R(-2,-4,4,30,O);R(-1.1,-3,2.2,28,'#a8763e');R(-3.4,-6,6.8,4.4,O);R(-2.4,-5,4.8,2.4,'#d9b45a');x.restore();faust(vh)}
   zeichen(X+k[1],Y+k[2]);
   // Handmitte (oder Mund) in Weltpunkten vom Fußpunkt, nach rechts gerechnet
   var tm=I.m,wx=tm.a*h.x+tm.c*h.y+tm.e-ax,wy=tm.b*h.x+tm.d*h.y+tm.f-ay;merk.hand=[Math.round((links?-wx:wx)*10)/10,Math.round(wy*10)/10];if(F.ziel&&hand==='m')abst=Math.abs(wx)};
  function zeichen(X,Y){var i;
   if(F.pfeif){var a=X+13+F.pfeif*3,c=Y-4-F.pfeif*5;R(a,c,1.8,8,O);R(a-3,c+6,4.6,3.4,O);R(a,c,5,1.8,O)}
   if(F.stern)for(i=0;i<3;i++){var w=(F.stern/6+i/3)*2*P,sx=X+(liegt?-9:0)+Math.cos(w)*13,sy=Y-(kl===4||kl===5?20:17)+Math.sin(w)*3.6;R(sx-2.6,sy-.9,5.2,1.8,'#f6d045');R(sx-.9,sy-2.6,1.8,5.2,'#f6d045')}
   if(F.keuch){R(X+12+F.keuch*2,Y+7,4,3,'#e8eef0');R(X+15+F.keuch*2,Y+5,2.4,2.4,'#cfd8dc');R(X-11,Y-4+F.keuch*2,2.2,3.4,'#7fb8d8')}
   if(F.bimm)[[-15,-8,-20,-12],[-13,-14,-16,-20],[16,-14,20,-20],[18,-7,24,-10]].forEach(function(q){strich(X+q[0],Y+q[1],X+q[2],Y+q[3],'#f6d045',2)})}
  try{M.renderLudusActors(x,[Object.assign({g:g,team:0,ammo:0,energy:100,index:0,seed:0,baseX:0,baseY:0,x:0,y:0,a:links?P:0,down:false,fallSide:-1,id:'td-'+e.id,cool:0,phase:0,moveSpeed:0,dressings:{},bloodMarks:{},embedded:[],hit:0,stagger:0,fallTimer:0},extra)])}
  finally{if(kopfAn){x.restore();kopfAn=0}}return merk.hand}
 // dreifach groß gezeichnet, je Bildpunkt die häufigste Farbe seiner neun (wie ML3): scharfe Punkte
 var Z9=new Int32Array(9);
 function zelle(ziel,n,zeile,cols){var h,F0=F,um=hand==='m'&&F.ziel?9:0;tief=0;
  do{F=F0;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,ZW*SS,ZH*SS);x.save();x.setTransform(SS,0,0,SS,AX*SS,AY*SS);try{h=figur(AX,AY)}finally{x.restore()}}while(tief++<um&&h&&h[1]<GRIFFHOEHE-1.5);      // ohne Hände: verbeugen, bis die Zähne auf Beutelhöhe sind
  var q=new Int32Array(x.getImageData(0,0,ZW*SS,ZH*SS).data.buffer),W=ZW*SS,u,v,i,j,k,m,c;
  for(v=0;v<ZH;v++)for(u=0;u<ZW;u++){k=v*SS*W+u*SS;var c0=q[k],gl=1,leer=0;for(i=0;i<9;i++){c=q[k+(i/3|0)*W+i%3];Z9[i]=c;if(c!==c0)gl=0;if(!(c>>>24))leer++}if(leer>4)continue;m=c0;if(!gl){var best=0;for(i=0;i<9;i++){if(!(Z9[i]>>>24))continue;var z=0;for(j=0;j<9;j++)if(Z9[j]===Z9[i])z++;if(z>best||z===best&&i===4){best=z;m=Z9[i]}}}
   var al=m>>>24;if(al<255&&!((m&255)<60&&(m>>16&255)<60&&al<90)){if(al<=120)continue;m=m|0xff000000}ziel[(zeile*ZH+v)*cols*ZW+n*ZW+u]=m}return h}
 var aus={},bytes=0,mass=(g.height||180)/180,alt={sm:M.skillMoves,fd:M.figureDecor,lt:M.layerTap},namen=(Array.isArray(e.nur)&&e.nur.length?e.nur:Object.keys(META)).filter(function(h){return META[h]});
 try{namen.forEach(function(h){var N=META[h].n,zeilen=kl===0?2:1,c=new root.OffscreenCanvas(ZW*N,ZH*zeilen),cx=c.getContext('2d',{willReadFrequently:true}),id=cx.createImageData(c.width,c.height),d=new Int32Array(id.data.buffer),hd=[],bg=b.rsh,bl=b.lsh,sz=holz&&!echt&&h!=='rennen'&&h!=='liegen'?b[holz+'sh']:null;name=h;
   if(sz)sz.missing=true;try{for(var z=0;z<zeilen;z++)for(var i=0;i<N;i++){links=z;nr=i;F=h==='gehen'?H({gang:i/N,m:null,k:[0,0,0]}):T[h][i];var q=zelle(d,i,z,N);if(!z)hd.push(q)}}finally{if(sz)sz.missing=false}
   cx.putImageData(id,0,0);var s=zuschnitt(c,d,N,zeilen);s.n=N;s.zeilen=zeilen;s.hand=hd;s.dauer=META[h].d;if(META[h].weg)s.weg=Math.round(META[h].weg*mass*10)/10;if(META[h].treffer!=null)s.treffer=META[h].treffer;if(META[h].folge)s.folge=META[h].folge;if(h==='greifen')s.abst=Math.round(abst*10)/10;bytes+=s.bytes;aus[h]=s})}
 finally{M.skillMoves=alt.sm;M.figureDecor=alt.fd;M.layerTap=alt.lt}
 return{id:e.id,stufe:verf?undefined:kl,handArt:hand,holz:holz||undefined,mass:Math.round(mass*1000)/1000,halt:aus,bytes:bytes}}
// Eng zuschneiden: gleicher Kasten für alle Bilder einer Haltung, zweite Zeile (nach links) spiegelbildlich gleich breit
function zuschnitt(c,d,N,Z){var W=N*ZW,l=AX-1,r=AX+1,t=AY-1,u=AY,x,y,q,z;for(z=0;z<Z;z++)for(y=0;y<ZH;y++)for(x=0;x<W;x++)if(d[(z*ZH+y)*W+x]){q=x%ZW;if(z)q=2*AX-1-q;if(q<l)l=q;if(q>r)r=q;if(y<t)t=y;if(y>u)u=y}
 l=Math.max(0,l);r=Math.min(ZW-1,r);var w=r-l+1,h=u-t+1,o=new root.OffscreenCanvas(w*N,h*Z),g=o.getContext('2d');for(z=0;z<Z;z++)for(x=0;x<N;x++)g.drawImage(c,x*ZW+(z?2*AX-1-r:l),z*ZH+t,w,h,x*w,z*h,w,h);
 return{bild:o.transferToImageBitmap(),cw:w,ch:h,ax:AX-l,ay:AY-t,bytes:w*N*h*Z*4}}
// BD7: Auftrag mit platz:'gast' (HM6b1: und die Leute im Hauptmenü, id hm3…) braucht die Haltungen aus platzleben/figur.js (spucken, knopf, meckern …); erst dann geladen. Hier statt in kampfkern.js, damit die Prüfsumme der aufgezeichneten Kämpfe (KK.stand) gleich bleibt
function kern(M,w,verf,K){if(w&&(w.platz==='gast'||/^hm3/.test(w.id||''))&&!VPOSEN.spucken&&root.importScripts){root.importScripts('ludus/platzleben/figur.js?v='+((String(root.location&&root.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||''));if(API.kern!==kern)return API.kern(M,w,verf,K)}
 var L=Array.isArray(w&&w.gs)?w.gs:[w],mr=Math.random,s=7;try{Math.random=function(){s=s*16807%2147483647;return s/2147483647};return{bilder:L.slice(0,4).map(function(e){return e&&e.g?eine(M,e,verf,K||{}):null})}}finally{Math.random=mr}}
API.kern=kern;API.POSEN=POSEN;API.VPOSEN=VPOSEN;
if(typeof module!=='undefined'&&module.exports){module.exports=API;return}
if(!root.document||!root.L4){root.L4DIEBKERN=API;return}
root.L4DIEBFIGUR=API;
})(typeof self!=='undefined'?self:globalThis);
