// WAS DIE DATEI TUT: Die Szene zum Lied „Lovely, Noble Bird“ der Skeleton Crew (BARDE_FAHRPLAN.md): ein prächtiger, gut genährter Vogel kreist über dem Pfahl, landet auf dem Arm von Tullius, singt mit und wird gefressen. self.L4BARDEVOGEL.
// Geladen erst, wenn das Lied „noblebird“ dran ist; barde/auftritt.js führt sie. Alles hängt an Zeile und Schlag des Lieds, nie an festen Sekunden: aus der Stelle im Lied folgt das ganze Bild (reine Rechnung, auch in Node),
// darum stimmt es auch nach einer Unterbrechung, ab einer Zeile im Lieder-Editor und bei jedem Tempo.
// · fuehre({t, z0, bpm, mund}) je Bild: t = Zeit im Lied in s, z0 = Anfang jeder Zeile in s, mund 0 bis 1 (die lauteste Stimme, damit singt der Vogel). ende() = Lied vorbei, nur die Feder schwebt noch zu Boden. weg() = sofort alles weg.
// · Tullius, Gluttonius und Dormius sind die Originalfiguren: sie fragen über szene(f) nach ihrem Bild (L4BARDE, L4BARDETRIO). Neue Haltungen von Tullius: barde-vogel-tullius.png aus demselben Figurenzeichner.
// · Vogel: barde-vogel.png. Beide Bögen und die Lagen in barde-vogel.json erzeugt tools/bd-vogel-bild.cjs. Er liegt über Tullius (sitzt auf dem Arm), beim Kreisen vor oder hinter dem Pfahl, beim Zuschnappen und Kauen hinter Tullius: Backen und Hand liegen davor.
// · Leistung: je Bild ein drawImage für den Vogel oder für die Feder, nie beide; die Federn beim Biss sind kleine Rechtecke. Nach dem Lied ist alles entfernt.
// Nichts im Spielstand. Notausschalter ?bdvogel=0 (dann singt er ohne Vogel wie bisher), ?bd=0.
(function(root){
'use strict';
var ORT={x:872,y:1490},PF={x:889,y:1489},ZEILEN=8,KREIS={rx:40,ry:9,h:124,takt:8},AB=1.5,LANDE=6,MUND=10.4,BISS=11.25,KAU=[12.4,13.05,13.7],SCHLUCK=14.7,RUELPS=.45,LEBT=7.2;
var W0=2-2*Math.PI*(16+AB)/KREIS.takt;      // so steht er beim Anflug vorn rechts und fliegt nach links weg
function klemm(u){return u<0?0:u>1?1:u}
function weich(u){u=klemm(u);return u*u*(3-2*u)}
// Stelle im Lied: Z.k = Zeile (−1 Vorspiel, 8 = nach dem letzten Takt), Z.b = Schlag darin (im Vorspiel negativ bis 0), Z.g = Schlag seit der ersten Zeile, solange alle Zeilen zwei Takte haben, Z.s = Sekunden je Schlag
function stelle(t,z0,bpm,Z){var s=60/bpm,k=-1;while(k+1<z0.length&&t>=z0[k+1]-1e-4)k++;Z.s=s;Z.t=t;if(k<0){Z.k=-1;Z.b=(t-z0[0])/s;Z.g=Z.b}else{Z.k=k;Z.b=(t-z0[k])/s;Z.g=k*8+Z.b;if(k===ZEILEN-1&&Z.b>=8){Z.k=ZEILEN;Z.b-=8}}return Z}
// ── Tullius ── Bild im Bogen: E = [Reihe, Nummer]. m Mundbild 0 bis 2, h Schlagbild 0 bis 3
function tullius(Z,m,h,E){var k=Z.k,b=Z.b,i;E[0]='hymne';E[1]=h*3+m;
 if(k===0&&b>=3.6||k===1&&b>=3.6){E[0]='geste';E[1]=(b>=5.8?3:0)+m}
 else if(k===2&&b>=AB){E[0]='arm';E[1]=m;if(b>=LANDE&&b<LANDE+.95){E[0]='sack';E[1]=b<LANDE+.5?0:1}}
 else if(k===3||k===4||k===5&&b<8){E[0]='arm';E[1]=(Math.floor(b)%2)*3+m}
 else if(k===5){
  if(b<BISS){E[0]='maul';E[1]=b<MUND?0:b<MUND+.25?1:b<MUND+.52?2:3}
  else if(b<12.15){E[0]='biss';E[1]=b<BISS+.24?0:1}
  else if(b<SCHLUCK){E[0]='kauen';E[1]=0;for(i=0;i<3;i++)if(b>=KAU[i]&&b<KAU[i]+.34)E[1]=1}
  else if(b<15.5){E[0]='schluck';E[1]=b<15.15?0:1}
  else{E[0]='fuesse';E[1]=0}}
 else if(k===6){E[0]='fuesse';E[1]=b>=7.55?-1:b>=7.1?3:b>=2.6&&b<2.9||b>=5.6&&b<5.9||b>=6.1&&b<6.4?1:b>=3.4&&b<5.4?2:0;if(E[1]<0){E[0]='ruelps';E[1]=2}}
 else if(k===7){E[0]='geste';E[1]=(b>=6?3:0)+m}
 else if(k>7){var e=b*Z.s;E[0]='ruelps';E[1]=e<RUELPS?e<.12?2:0:e<RUELPS+.6?1:2}
 return E}
// ── Die anderen ── Bild oder null (dann wie gewohnt). Sie staunen beim Solo, danach starren sie reglos
function andere(w,Z,m,E){var k=Z.k,b=Z.b;if(k===5&&b>=8.6||k===6){E[0]='singen';E[1]=k===6?(w==='G'?m:1):b<BISS?1:b<12.2?2:1;return E}return null}
// ── Der Vogel ── V = {da, x, y (Füße), fy, r, n, li, zu: ab hier (Weltpunkt x) steckt er im Mund}; hand und mund = Lage bei Tullius
function kreis(g,V){var w=W0+2*Math.PI*g/KREIS.takt,u=1-weich((g+8)/4.5);V.x=PF.x+KREIS.rx*Math.cos(w)-78*u;V.fy=PF.y+KREIS.ry*Math.sin(w);V.y=V.fy-KREIS.h-34*u;return V}
var A={},C={};
function anflug(u,hx,hy,V){kreis(16+AB,A);kreis(16+AB+.2,C);var p1x=A.x+(C.x-A.x)*7,p1y=A.y+(C.y-A.y)*7,p2x=hx-30,p2y=hy+4,v=1-u,a=v*v*v,b=3*v*v*u,c=3*v*u*u,d=u*u*u;V.x=a*A.x+b*p1x+c*p2x+d*hx;V.y=a*A.y+b*p1y+c*p2y+d*hy;return V}
function vogel(Z,mund,hand,mu,V){var k=Z.k,b=Z.b,t=Z.t,hx=ORT.x+hand[0]+3,hy=ORT.y+hand[1]-1.5,s=mund<.12?0:mund<.5?1:2,q,u,x;V.da=true;V.li=false;V.zu=1e9;V.r='sitzen';V.n=0;V.fy=ORT.y+.6;
 if(k<2||k===2&&b<AB){q=t*3.1;kreis(Z.g+.05,V);x=V.x;kreis(Z.g,V);V.li=x<V.x;V.r='flug';V.n=Math.floor((q-Math.floor(q))*6);V.y+=1.3*Math.sin(q*6.2832);return V}
 if(k===2&&b<LANDE){u=(b-AB)/(LANDE-AB);q=(b-AB)*Z.s;q=(-.124+Math.sqrt(.015376+.024*q))/.012;q-=Math.floor(q);      // dieselben Flügelschläge wie im Ton (stil/vogel.js)
  anflug(klemm(u+.01),hx,hy,V);x=V.x;anflug(u,hx,hy,V);V.li=x<V.x;V.r=u>.84?'landen':'flug';V.n=u>.84?(q<.5?0:1):Math.floor(q*6);return V}
 V.x=hx;V.y=hy;
 if(k===2){if(b<LANDE+.3){V.r='landen';V.n=2}else if(b>=6.6&&b<7.2){V.r='singen';V.n=2}else V.n=1}
 else if(k===3){if(b>=5.9){V.r='gurren';V.n=[0,1,2,1][Math.floor((b-5.9)*2.4)%4]}else V.n=[0,1,2,3][Math.floor(b*1.5)%4];if(b>=3&&b<3.3)V.n=4}
 else if(k===4||k===5&&b<8){V.r='singen';V.n=(Math.floor(b)%2)*3+s;V.li=k===4}
 else if(k===5&&b<BISS){V.r='triller';V.n=b<9.5?1+Math.floor((b-8)*4)%2:Math.floor(t*17)%3;if(b>=BISS-.17){V.r='schreck';V.n=0}}
 else if(k===5&&b<12.15){if(b<BISS+.24)V.fy=ORT.y-.4;V.r='kopflos';q=(b-BISS)*Z.s-.06;V.n=q<0||q>=.36?3:Math.floor(q/.06)%3}
 else if(k===5&&b<15.1){var rein=1;for(q=0;q<3;q++)rein+=8*weich((b-KAU[q])/.3);rein+=9*weich((b-SCHLUCK)/.35);V.fy=ORT.y-.4;V.r='happen';V.n=0;for(q=0;q<3;q++)if(b>=KAU[q]&&b<KAU[q]+.34)V.n=1;V.zu=ORT.x+mu[0]-2.5;V.x=V.zu-10+rein;V.y=ORT.y+mu[1]+1.5;V.da=rein<33}
 else V.da=false;
 return V}
// ── Federn ── d = Sekunden seit dem Rülpser: eine einzelne Feder schießt heraus und schaukelt zu Boden → V {x, y, n, a}
function feder(d,V){V.da=d>=0&&d<LEBT;if(!V.da)return V;var fall=3.5,u=klemm(d/fall),raus=1-Math.exp(-6*d),sch=Math.sin(d*3.1)*(1-u);V.x=ORT.x-13-15*raus+9*sch;V.y=ORT.y-46-5*raus*(1-u)+Math.max(0,d-.25)/(fall-.25)*52;if(d>=fall)V.y=ORT.y+6;V.n=d>=fall?1:Math.max(0,Math.min(3,Math.floor((Math.cos(d*3.1)+1)*2)));V.a=klemm((LEBT-d)/.8);return V}
// Biss: neun kleine Federn stieben auseinander und sinken. i = Nummer, d = Sekunden seit dem Biss → schreibt in P [x, y, a]
var FEDERN=9,FLUG=3;
function stiebt(i,d,P){var w=-2.7+i*.31,v=44+i*7%5*9,e=(1-Math.exp(-3.2*d))/3.2,bo=2+i*5%7;P[0]=ORT.x-13+Math.cos(w)*v*e*1.5+Math.sin(d*4+i)*2.2*klemm(d*2);P[1]=Math.min(ORT.y+bo,ORT.y-46+Math.sin(w)*v*e*1.6+(15+i%3*3)*d);P[2]=klemm((FLUG-d)/.6);return P}
var REIN={stelle:stelle,tullius:tullius,andere:andere,vogel:vogel,feder:feder,stiebt:stiebt,ORT:ORT,BISS:BISS,LANDE:LANDE,KAU:KAU,SCHLUCK:SCHLUCK,RUELPS:RUELPS,FEDERN:FEDERN,LEBT:LEBT};
if(typeof module!=='undefined'&&module.exports){module.exports=REIN;return}

var L4=root.L4,D=root.document;if(!L4||root.L4BARDEVOGEL||/[?&](bd|bdvogel)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var S=D.currentScript&&D.currentScript.src||'',HIER=S.replace(/[^/?#]*([?#].*)?$/,''),Q=(S.match(/\?v=[^&#]+/)||[''])[0],LAD=null,DA=null,TU=null,VO=null,FARBE=['#37a9ab','#1f7f8c','#c23b2c','#f6e7bd','#e5654a'];
var AN=false,ST={k:-1,b:-8,g:-8,s:.5,t:0},V={},FE={},E0=['',0],EA=['',0],P0=[0,0,0],F=null,FF=null,SEIT=0,ENDE=null,RAF=0,ZEIT=null,NIX=[0,0];
function jetzt(){return ZEIT!=null?ZEIT:root.performance.now()}
function blatt(n){return new Promise(function(ok,no){var i=new root.Image();i.onload=function(){var c=L4._leinwand(i.width,i.height);c.getContext('2d').drawImage(i,0,0);ok(c)};i.onerror=function(){no(new Error(n))};i.src=HIER+n+Q})}
function laden(){return LAD||(LAD=Promise.all([root.fetch(HIER+'barde-vogel.json'+Q).then(function(r){if(!r.ok)throw new Error('barde-vogel.json '+r.status);return r.json()}),blatt('barde-vogel-tullius.png'),blatt('barde-vogel.png')]).then(function(a){TU=a[0].tullius;TU.bogen=a[1];VO=a[0].vogel;VO.bogen=a[2];DA=true;return true}).catch(function(e){LAD=null;if(root.console)console.warn('BD Vogel:',e);return false}))}
function frage(an){var T=root.L4BARDETRIO;root.L4BARDE.szene(an?bildT:null);if(T){T.G.szene(an?function(E,m){return andere('G',ST,m,E)}:null);T.D.szene(an?function(E,m){return andere('D',ST,m,E)}:null)}}
function bildT(E,m,h){tullius(ST,m,h,E0);E[0]=E0[0];E[1]=E0[1];E[2]=0;return TU}
// Zwei Figuren, weil der Vogel beim Biss hinter Tullius liegt, die Federn aber davor. Beide gibt es nur, solange sie etwas zeigen
function figur(id,f,an,male){if(an&&!f)return L4.figur({id:id,name:'Noble Bird',x:ORT.x,y:ORT.y,fy:ORT.y,bw:1,bh:1,unten:1,male:male});if(!an&&f){L4.entferne(id);return null}return f}
// Kasten der Figur eng um das, was sie malt (daraus folgt, was neu gezeichnet wird)
function kasten(f,x,oben,unten,bw,fy){f.x=x;f.y=f.fy=fy;f.bw=bw;f.bh=fy-oben;f.unten=unten-fy||.01}
function lagen(){var st=SEIT>=0&&SEIT<FLUG;F=figur('bd-vogel',F,V.da,maleVogel);FF=figur('bd-vogel-federn',FF,st||FE.da,maleFedern);
 if(F)kasten(F,V.x,V.y-VO.ay,V.y+VO.fh-VO.ay,VO.ax+1,V.fy);if(FF){if(st)kasten(FF,ORT.x-14,ORT.y-92,ORT.y+12,50,ORT.y+.8);else kasten(FF,FE.x,FE.y-9,FE.y+9,11,ORT.y+.8)}}
function fuehre(o){if(!DA)return;if(!AN){AN=true;ENDE=null;frage(true)}
 stelle(o.t,o.z0,o.bpm,ST);tullius(ST,0,0,EA);var p=TU.p[TU.col[EA[0]][0]+EA[1]];vogel(ST,o.mund||0,p.hand||NIX,p.mund||NIX,V);
 SEIT=ST.k===5?(ST.b-BISS)*ST.s:ST.k>5?(ST.t-o.z0[5])-BISS*ST.s:-1;FE.da=false;if(ST.k>7)feder(ST.b*ST.s-RUELPS,FE);lagen()}
function ende(){if(!AN)return;frage(false);V.da=false;SEIT=-1;if(ST.k<=7){weg();return}ENDE=jetzt()-(ST.b*ST.s-RUELPS)*1000;schleife()}
function nach(){if(ENDE==null)return;feder((jetzt()-ENDE)/1000,FE);if(!FE.da)weg();else lagen()}
function schleife(){if(!RAF&&ZEIT==null)RAF=root.requestAnimationFrame(function(){RAF=0;nach();if(ENDE!=null)schleife()})}
function weg(){if(!AN)return;AN=false;ENDE=null;SEIT=-1;V.da=FE.da=false;frage(false);lagen();L4.neuZeichnen()}
function zelle(g,r,n,x,y,li,bis){var i=VO.col[r][0]+n,s=VO.sk,w=VO.fw,h=VO.fh,qx=(i%VO.spalten)*w*s,qy=Math.floor(i/VO.spalten)*h*s,b;x=Math.round(x*2)/2;y=Math.round(y*2)/2;
 if(li){g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(VO.bogen,qx,qy,w*s,h*s,-VO.ax,-VO.ay,w,h);g.restore();return}
 b=Math.min(w,Math.floor((bis-x+VO.ax)*s)/s);if(b>0)g.drawImage(VO.bogen,qx,qy,b*s,h*s,x-VO.ax,y-VO.ay,b,h)}
function maleVogel(g){zelle(g,V.r,V.n,V.x,V.y,V.li,V.zu)}
function maleFedern(g){
 if(SEIT>=0&&SEIT<FLUG){for(var i=0;i<FEDERN;i++){stiebt(i,SEIT,P0);var q=Math.floor(SEIT*7+i)%4,x=Math.round(P0[0]*2)/2,y=Math.round(P0[1]*2)/2,d=q===0?1:q===2?-1:0,j;g.globalAlpha=P0[2];g.fillStyle='#22150c';for(j=-1;j<2;j++)g.fillRect(x+j*2-1.5,y+j*d-1,3,2.5);g.fillStyle=FARBE[i%5];for(j=-1;j<2;j++)g.fillRect(x+j*2-1,y+j*d-.5,2,1.5);g.fillStyle='#fff3d0';g.fillRect(x+2.5,y+d,1,.5)}g.globalAlpha=1}
 if(FE.da){g.globalAlpha=FE.a;zelle(g,'feder',FE.n,FE.x,FE.y,false,1e9);g.globalAlpha=1}}
root.L4BARDEVOGEL={laden:laden,fuehre:fuehre,ende:ende,weg:weg,rein:REIN,_zeit:function(t){ZEIT=t;if(t!=null)nach();return ZEIT},
 lage:function(){return{da:AN,bereit:!!DA,zeile:ST.k,schlag:ST.b,vogel:V.da?V.r:null,bild:V.n,x:V.x,y:V.y,fy:V.fy,li:V.li,tullius:EA[0],nummer:EA[1],feder:!!FE.da,federn:SEIT>=0&&SEIT<FLUG,nachher:ENDE!=null}}};
})(typeof self!=='undefined'?self:globalThis);
