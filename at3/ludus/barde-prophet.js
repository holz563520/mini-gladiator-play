// WAS DIE DATEI TUT: Die Szene zum Straßenrap „The Turnip Prophet“ (BD27, BARDE_FAHRPLAN.md): Ein selbst ernannter Messias der Heiligen Rübe kommt mit zwei stummen Jüngern zum Pfahl, rappt gegen die Skeleton Crew, seine Wunder gehen schief, und Dormius gewinnt im Halbschlaf. self.L4BARDEPROPHET.
// Geladen erst, wenn das Lied „turnipprophet“ dran ist; barde/auftritt.js führt sie. Alles folgt aus der Stelle im Lied (lied.stueck: zeilen, teile, drop, plan), reine Rechnung, auch in Node.
// · vorher(gleich): er kommt von links mit Gefolge (gleich: steht fast schon da). fuehre({t, z0, bpm, lied, mund, stimmen}) je Bild. ende() = er geht ab. weg() = sofort.
// · Bass-Einschlag (stueck.drop): Beide Schilder, der Helm samt Münzen, Gluttonius mit Kessel, der Eimer und der Staub hüpfen im selben Augenblick wie der Ton. huepf() rechnet die Höhe. Kein Bild wackelt als Ganzes.
// · Wunder: Wasser im Eimer wird erst golden, dann Suppe mit Erbsen (plan.wasser). Er zerrt an der Eisenkette des Pfahls (plan.zug), dabei reißt seine eigene Goldkette: ab da Zeile 1 im Bogen, die Rübe liegt am Boden. Segen (plan.segen), dann wacht Dormius auf (plan.wach).
// · Tullius, Gluttonius und Dormius sind die Originalfiguren mit den Bögen aus BD26 (barde-battle-*.png). Dormius schläft im Stehen und nickt dabei, bis er dran ist.
// · Bögen des Propheten und der Jünger: tools/bd-prophet-bild.cjs. Drunter und drüber über fy: Schilder gleich hinter Tullius (1489,2), Eimer 1563, Prophet 1567, Jünger 1553 und 1580.
// Nichts im Spielstand, niemand zahlt etwas. Notausschalter ?bd27=0 (dann kommt das Lied nicht), ?bd=0.
(function(root){
'use strict';
function pk7(u){var F=self.AT3FELDFIGUR;return F?F.pfad(u):u}/* PK7a (feldfigur.js): neue Köpfe und Körper */
var ORT={x:850,y:1567},KOPF={x:ORT.x,y:ORT.y-66},J=[{x:819,y:1553},{x:815,y:1580}],EIMER={x:884,y:1563},LIEGT={x:867,y:1577},RING={x:888,y:1470};
function mundBild(v){return v<.15?0:v<.55?1:2}
function vier(b,je){return((Math.floor(b/je)%4)+4)%4}
// Stelle im Lied → S.b Schlag (in 140), S.k Zeile, S.teil, S.t0 Anfang des Teils, S.wer, S.d Sekunden seit dem letzten Einschlag, S.v seine Stärke, S.still = Stille davor
function stelle(t,z0,bpm,l,S){var q=l.stueck,Z=q.zeilen,s=60/bpm,k=-1,i,b,D=q.drop;while(k+1<z0.length&&t>=z0[k+1]-1e-4)k++;b=k<0?Z[0].ab-(z0[0]-t)/s:Z[k].ab+(t-z0[k])/s;S.b=b;S.k=k;S.s=s;S.q=q.plan;
 S.wer=k>=0&&b<Z[k].ab+Z[k].ende+.3?l.zeilen[k].wer.join(''):'';S.teil=q.teile[0][0];S.t0=0;for(i=0;i<q.teile.length;i++)if(q.teile[i][1]*4<=b+1e-6){S.teil=q.teile[i][0];S.t0=q.teile[i][1]*4}
 S.d=9;S.v=0;S.still=false;for(i=0;i<D.length;i++){if(b>=D[i][0]-1e-6){S.d=(b-D[i][0])*s;S.v=D[i][2]||1;S.dn=i}else{S.still=b>=D[i][0]-D[i][1];break}}
 S.tanz=S.teil==='refrain'||S.teil==='jubel';S.ohne=b>=q.plan.zug[1];S.kam=b>=1.5;return S}
// Höhe eines Dings nach dem Einschlag: großer Hüpfer, dann ein kleiner. h Weltpunkte, T Dauer in s, spaet = kommt so viel später los
function huepf(S,h,T,spaet){var u=(S.d-(spaet||0))/T;if(u<=0)return 0;h*=S.v;if(u<1)return h*4*u*(1-u);u=(u-1)/.55;return u<1?h*.28*4*u*(1-u):0}
// ── Wer steht wie? ── E = [Reihe, Bild]; auf = Mund offen
function prophet(S,auf,E){var b=S.b,p=S.wer.indexOf('P')>=0,q=S.q;
 if(b>=q.wasser[0]&&b<q.wasser[1]){E[0]='wunder';E[1]=vier(b,.5);return E}
 if(b>=q.zug[0]&&b<q.zug[1]){E[0]='zieh';E[1]=vier(b,.5);return E}
 if(b>=q.zug[1]&&b<q.zug[1]+4||b>=q.wasser[1]&&b<q.wasser[1]+12&&!p||S.teil==='jubel'){E[0]='baff';E[1]=(vier(b,1)%2)*2+auf;return E}
 if(b>=q.segen[0]&&b<q.wach[1]){E[0]='segen';E[1]=(vier(b,2)%2)*2+auf;return E}
 if(S.teil==='stopp'){E[0]='segen';E[1]=0;return E}
 if(b>=268){E[0]='klein';E[1]=(vier(b,1)%2)*2+auf;return E}
 if(S.teil==='refrain'){if(p){E[0]=S.k%4===0?'zeig':'wink';E[1]=E[0]==='zeig'?(vier(b,1)%2)*2+auf:vier(b,1)*2+auf}else{E[0]='wink';E[1]=vier(b,1)*2}return E}
 if(p){if(S.teil==='intro'||b<32){E[0]='predigt';E[1]=(vier(b,1)%2)*2+auf}else if(S.k%3===0){E[0]='brust';E[1]=(vier(b,1)%2)*2+auf}else{E[0]='rap';E[1]=vier(b,1)*2+auf}return E}
 if(b<32){E[0]='stehen';E[1]=vier(b,2);return E}
 if(S.d<.5){E[0]='predigt';E[1]=1;return E}E[0]='wipp';E[1]=vier(b,.5);return E}
// Die Jünger verziehen keine Miene. n = 0 oder 1
function juenger(S,n,E){var b=S.b;
 if(S.teil==='refrain'||S.teil==='jubel'){E[0]='schritt';E[1]=vier(b,1)}
 else if(((Math.floor(b/8)+n)%2+2)%2===0&&S.teil!=='stopp'&&S.teil!=='segen'){E[0]='streu';E[1]=vier(b,1)}
 else if(S.teil==='stopp'){E[0]='stehen';E[1]=0}
 else{E[0]='nick';E[1]=vier(b,1)}return E}
// null = wie gewohnt. m = Mundbild
function tullius(S,m,E){var b=S.b,r=S.wer.indexOf('T')>=0;if(b<0)return null;
 if(S.teil==='stopp'){E[0]='baff';E[1]=b>=S.q.wach[0]+2.6?0:1;return E}
 if(S.d<.45&&S.v>1&&!r){E[0]='aua';E[1]=(vier(b,.25)%2)*3+m;return E}
 if(S.tanz){E[0]=b-S.t0>=16&&b-S.t0<20||b-S.t0>=28?'top':'wink';E[1]=vier(b,E[0]==='top'?.5:1)*3+m;return E}
 if(r){E[0]='rap';E[1]=vier(b,1)*3+m;return E}
 if(b<12||b>=S.q.wasser[0]&&b<S.q.wasser[1]+4||b>=S.q.zug[0]&&b<S.q.zug[1]+4){E[0]='baff';E[1]=vier(b,2)%2;return E}
 E[0]='wippen';E[1]=vier(b,1)*3+m;return E}
function gluttonius(S,m,E){var b=S.b,r=S.wer.indexOf('G')>=0;if(b<0)return null;
 if(S.teil==='stopp')return null;
 if(S.tanz){E[0]='tanz';E[1]=vier(b,1)*3+m;return E}
 if(r){E[0]='rap';E[1]=vier(b,1)*3+m;return E}
 if(b<16)return null;E[0]='wippen';E[1]=vier(b,1)*3+m;return E}
// Dormius schläft fest: Augen zu, der Kopf nickt im halben Takt. Nur in plan.wach ist er für eine Zeile da
function dormius(S,m,E){var b=S.b,r=S.wer.indexOf('D')>=0;if(b<0)return null;
 if(r){E[0]='rap';E[1]=(vier(b,1)%2)*3+Math.max(1,m);return E}
 if(b>=S.q.wach[0]&&b<S.q.wach[1]){E[0]='rap';E[1]=m>1?2:1;return E}
 if(S.tanz){E[0]='wink';E[1]=vier(b,1)*3;return E}
 E[0]='wippen';E[1]=vier(b,2)*3;return E}
// ── Rübenblätter ── Blatt n: geworfen von Jünger n%2 auf Schlag 1+n*1,5, segelt gut eine Sekunde und bleibt liegen. → O = [x, y, liegt] oder null
var BLATT=60;
function zufall(n){var x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function blatt(n,b,s,O){var j=J[n%2],ab=1+n*3.4,u=(b-ab)*s/1.15,zx,zy;if(u<=0||ab>228)return null;zx=j.x+22+zufall(n)*52;zy=j.y+4+(zufall(n+99)-.4)*20;if(Math.abs(zx-ORT.x)<13&&zy<ORT.y+3)zy=ORT.y+4+zufall(n+50)*12;if(u>=1){O[0]=zx;O[1]=zy;O[2]=1;return O}
 O[0]=j.x+14+(zx-j.x-14)*u+3.5*Math.sin(u*9+n);O[1]=j.y-32+(zy-j.y+32)*u-16*4*u*(1-u)*.6;O[2]=0;return O}
var REIN={stelle:stelle,huepf:huepf,prophet:prophet,juenger:juenger,tullius:tullius,gluttonius:gluttonius,dormius:dormius,blatt:blatt,BLATT:BLATT,mundBild:mundBild,ORT:ORT,J:J,EIMER:EIMER};
if(typeof module!=='undefined'&&module.exports){module.exports=REIN;return}

var L4=root.L4,D=root.document;if(!L4||root.L4BARDEPROPHET||/[?&]bd(27)?=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SK=D.currentScript&&D.currentScript.src||'',HIER=SK.replace(/[^/?#]*([?#].*)?$/,''),Q=(SK.match(/\?v=[^&#]+/)||[''])[0],LAD=null,B=null,GB=null,AN=false,S={b:-9,k:-1,wer:'',teil:'',t0:0,d:9,v:0,ohne:false},E=['',0],ALT={},O3=[0,0,0],O='#22150c';
var P={da:false,wo:'weg',x:0,weg:0,fig:'stehen',nr:0,li:false,mund:0,mT:0,mG:0,mD:0},F={},JB=[['gehen',0],['gehen',0]],RAF=0,LETZT=0,ZEIT=null,PF=null,TF=null;
function jetzt(){return ZEIT!=null?ZEIT:root.performance.now()}
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function bild(n){return new Promise(function(ok,no){var i=new root.Image();i.onload=function(){var c=L4._leinwand(i.width,i.height);c.getContext('2d').drawImage(i,0,0);ok(c)};i.onerror=function(){no(new Error(n))};i.src=pk7(HIER+n+Q)})}
function json(n){return root.fetch(pk7(HIER+n+Q)).then(function(r){if(!r.ok)throw new Error(n+' '+r.status);return r.json()})}
function laden(){return LAD||(LAD=Promise.all([json('barde-prophet.json'),json('barde-battle.json'),bild('barde-prophet-gast.png'),bild('barde-prophet-juenger.png'),bild('barde-battle-tullius.png'),bild('barde-battle-gluttonius.png'),bild('barde-battle-dormius.png')]).then(function(a){B={gast:a[0].gast,juenger:a[0].juenger,tullius:a[1].tullius,gluttonius:a[1].gluttonius,dormius:a[1].dormius};B.gast.bogen=a[2];B.juenger.bogen=a[3];B.tullius.bogen=a[4];B.gluttonius.bogen=a[5];B.dormius.bogen=a[6];GB=Object.assign({dy:0,boden:0},B.gluttonius);return true}).catch(function(e){LAD=null;if(root.console)console.warn('BD27 Prophet:',e);return false}))}

// ── Pfahl und Helm ── Solange das Lied läuft, hängen beide Schilder als eigene Bilder am Pfahl, damit sie hüpfen können
function pfahlVor(){var K=root.L4BARDE,p=K.pfahlBild,t=K.topfBild;if(p&&K.pfahlTeil){PF={b:p,img:p.img,zi:p._zi,zq:p._zq,leer:null,oben:null,unten:null,an:false}}if(t)TF={b:t,y:t.y}}
function pfahlWeg(){if(PF){var b=PF.b;b.img=PF.img;b._zi=PF.zi;b._zq=PF.zq;PF=null}if(TF){TF.b.y=TF.y;TF=null}}
function pfahlFuehren(){var K=root.L4BARDE,p=PF;if(p){if(!p.leer)p.leer=K.pfahlTeil('leer');else if(!p.oben)p.oben=K.pfahlTeil('schild');else if(!p.unten)p.unten=K.pfahlTeil('schild2');      // je Bild höchstens eines
  var an=!!p.unten&&S.d<.75;if(an!==p.an){p.an=an;p.b.img=an?p.leer:p.img;p.b._zi=an?p.leer:p.zi;p.b._zq=an?null:p.zq;L4.neuZeichnen()}}
 if(TF){var y=TF.y-Math.round(huepf(S,9,.34,.02)*2)/2;if(TF.b.y!==y){TF.b.y=y;L4.neuZeichnen()}}}
function maleSchilder(g){if(!PF||!PF.an)return;var b=PF.b,a=huepf(S,7,.3,0),c=huepf(S,5,.26,.05),w=a*.011*(S.dn%2?1:-1);
 [[PF.unten,c,-w*.7,40],[PF.oben,a,w,19]].forEach(function(q){g.save();g.translate(b.x+36,b.y+q[3]-q[1]);g.rotate(q[2]);g.drawImage(q[0],-36,-q[3],b.w,b.h);g.restore()})}

// ── Die drei ──
function kasten(id,bw,bh,unten){var L=L4.figuren(),i,f;for(i=0;i<L.length;i++)if(L[i].id===id){f=L[i];ALT[id]=[f,f.bw,f.bh,f.unten];f.bw=Math.max(f.bw,bw);f.bh=Math.max(f.bh,bh);f.unten=Math.max(f.unten||0,unten);return}}
function aufbauen(){var T=root.L4BARDETRIO;AN=true;pfahlVor();root.L4BARDE.szene(function(e){if(!tullius(S,mundBild(P.mT),E))return null;e[0]=E[0];e[1]=E[1];e[2]=0;return B.tullius});
 dazu('bd27-schilder',872,1489.2,110,140,6,maleSchilder);dazu('bd27-staub',890,1519,150,90,14,maleStaub);if(!T)return;
 T.G.szene(function(e){if(!gluttonius(S,mundBild(P.mG),e))return null;GB.dy=-Math.round(huepf(S,6,.28,.03)*2)/2;GB.boden=-GB.dy;return GB});T.D.szene(function(e){if(!dormius(S,mundBild(P.mD),e))return null;return B.dormius});kasten('bd11-gluttonius',92,84,8);kasten('bd11-dormius',66,90,8)}
function abbauen(){var T=root.L4BARDETRIO,k;if(!AN)return;AN=false;root.L4BARDE.szene(null);if(T){T.G.szene(null);T.D.szene(null)}for(k in ALT){ALT[k][0].bw=ALT[k][1];ALT[k][0].bh=ALT[k][2];ALT[k][0].unten=ALT[k][3]}ALT={};pfahlWeg();fort('bd27-schilder');fort('bd27-staub');L4.neuZeichnen()}

// ── Gäste ──
function ja(){return true}
function dazu(id,x,y,bw,bh,unten,m){if(!F[id])F[id]=L4.figur({id:id,name:'The Turnip Prophet',x:x,y:y,fy:y,bw:bw,bh:bh,unten:unten,male:m})}
function gastFigur(id,name,x,y,m){if(!F[id])F[id]=L4.figur({id:id,name:name,x:x,y:y,fy:y,bw:84,bh:84,unten:16,tw:18,th:60,male:m,tippen:ja})}
function fort(id){if(F[id]){L4.entferne(id);delete F[id]}}
function rand(){var k=L4.kamera();return Math.max(ORT.x-230,Math.min(ORT.x-110,k.x-k.cw/2/k.z-30))}
function vorher(gleich){if(P.da&&P.wo!=='geht')return;S.b=-9;S.k=-1;S.d=9;S.ohne=false;if(!P.da){P.x=gleich?ORT.x-30:rand();P.da=true;
  gastFigur('bd27-prophet','The Turnip Prophet',P.x,ORT.y,maleGast);LN=0;LAUB=null;dazu('bd27-laub',866,1540,120,10,64,maleLaub);gastFigur('bd27-j0','A silent disciple',P.x-28,J[0].y,function(g){maleJ(g,0)});gastFigur('bd27-j1','The other silent disciple',P.x-20,J[1].y,function(g){maleJ(g,1)});dazu('bd27-eimer',EIMER.x,EIMER.y,60,60,20,maleEimer)}
 P.wo='kommt';P.eil=0;stell();schleife()}
function weg(){abbauen();if(!P.da)return;P.da=false;P.wo='weg';for(var k in F)fort(k);L4.neuZeichnen()}
function ende(){abbauen();fort('bd27-eimer');fort('bd27-laub');if(P.da)P.wo='geht';schleife()}
function stell(){var f=F['bd27-prophet'],i;if(f){f.x=Math.round(P.x);f.y=f.fy=ORT.y}for(i=0;i<2;i++){f=F['bd27-j'+i];if(f)f.x=Math.round(P.x+J[i].x-ORT.x)}L4.neuZeichnen()}
function fuehre(o){if(!B||!o.lied||!o.lied.stueck||!o.lied.stueck.plan)return;stelle(o.t,o.z0,o.bpm,o.lied,S);var st=o.stimmen;if(!AN)aufbauen();if(!P.da)vorher(true);
 function mund(k){return st?st[k]||0:S.wer.indexOf(k)<0?0:o.mund}P.mund=mund('P');P.mT=mund('T');P.mG=mund('G');P.mD=mund('D');pfahlFuehren();
 if(P.wo==='kommt'){var u=Math.max(.05,(3.4-S.b)*S.s);if(ORT.x-P.x>1&&S.b<3.4){P.eil=Math.max(46,(ORT.x-P.x)/u);return}P.wo='rappt';P.x=ORT.x;stell()}
 if(P.wo!=='rappt')return;P.li=false;var auf=P.mund>.25?1:0,alt=P.fig+P.nr+JB[0]+JB[1];prophet(S,auf,E);P.fig=E[0];P.nr=E[1];juenger(S,0,JB[0]);juenger(S,1,JB[1]);
 if(alt!==P.fig+P.nr+JB[0]+JB[1]||S.d<1||S.b<240)L4.neuZeichnen()}
function schritt(dt){var v,k;if(P.wo==='kommt'){v=(P.eil||62)*dt;P.x=Math.min(ORT.x,P.x+v);P.weg+=v;P.li=false;gang(P.x>=ORT.x)}
 else if(P.wo==='geht'){P.li=true;P.x-=54*dt;P.weg+=54*dt;gang(false);k=L4.kamera();if(P.x<Math.min(ORT.x-110,Math.max(ORT.x-420,k.x-k.cw/2/k.z-40))){weg();return}}
 if(P.wo==='kommt'||P.wo==='geht')stell()}
function gang(steht){var n=Math.floor(P.weg/B_weg('gast')*8)%8,m=Math.floor(P.weg/B_weg('juenger')*8)%8;P.fig=steht?'stehen':'gehen';P.nr=steht?0:n;JB[0][0]=JB[1][0]=P.fig;JB[0][1]=steht?0:m;JB[1][1]=steht?0:(m+3)%8}
function B_weg(n){return B?B[n].weg:25}
function schleife(){if(RAF||ZEIT!=null)return;LETZT=0;RAF=root.requestAnimationFrame(function lauf(){RAF=0;if(!P.da||P.wo==='rappt')return;var t=jetzt(),dt=LETZT?Math.min(.1,(t-LETZT)/1000):0;LETZT=t;schritt(dt);if(P.da&&P.wo!=='rappt')RAF=root.requestAnimationFrame(lauf)})}
function zelle(g,d,n,i,z,x,y,li){i=d.col[n][0]+i;if(li){g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(d.bogen,i*d.fw,z*d.fh,d.fw,d.fh,-d.ax,-d.ay,d.fw,d.fh);g.restore()}else g.drawImage(d.bogen,i*d.fw,z*d.fh,d.fw,d.fh,x-d.ax,y-d.ay,d.fw,d.fh)}
// Die Eisenkette vom Ring am Pfahl in seine Hände, straff und zitternd
function maleGast(g){if(!B)return;var x=Math.round(P.x),y=ORT.y,an=P.wo==='rappt'&&S.b>=S.q.zug[0]&&S.b<S.q.zug[1]&&P.fig==='zieh',i,u,kx,ky,zx=x-(an&&Math.floor(S.b*8)%2?1:0);zelle(g,B.gast,P.fig,P.nr,S.ohne&&P.wo!=='kommt'?1:0,zx,y,P.li);
 if(an){var hx=x+12+[0,-2,0,-2][P.nr],hy=y-28,n=13,zit=Math.sin(S.b*50)*.8;for(i=0;i<=n;i++){u=i/n;kx=hx+(RING.x-hx)*u;ky=hy+(RING.y-hy)*u+Math.sin(u*Math.PI)*(2+zit);R(g,kx-1.8,ky-1.8,3.8,3.8,O);R(g,kx-1,ky-1,2.2,2.2,i%2?'#a9a99e':'#6f6f66')}}
 // Segen: goldene Funken schweben von seiner Hand zu Dormius' Mütze
 if(P.wo==='rappt'&&S.b>=S.q.segen[0]&&S.b<S.q.segen[1])for(i=0;i<9;i++){u=((S.b*.16+i/9)%1);kx=x+17+(902-x-17)*u;ky=y-42+(1424-y+42)*u-10*Math.sin(u*Math.PI)+Math.sin(i*2.4+S.b)*3;R(g,kx-1.6,ky-.6,3.8,1.8,i%2?'#ffe27a':'#fff6c8');R(g,kx-.6,ky-1.6,1.8,3.8,i%2?'#ffe27a':'#fff6c8')}
 // Seine Goldkette fliegt auseinander, die Rübe bleibt liegen
 if(S.ohne&&P.wo==='rappt'){var t=(S.b-S.q.zug[1])*S.s;for(i=0;i<9;i++){var v=Math.min(1,t/(.5+.3*zufall(i))),gx=x+2+(zufall(i+7)*46-16)*v,gy=y-32+(35+zufall(i+3)*9)*v-(26+14*zufall(i+5))*4*v*(1-v);R(g,gx-1.3,gy-1.3,2.8,2.8,O);R(g,gx-.6,gy-.6,1.5,1.5,i%2?'#ffe27a':'#e0a92e')}
  v=Math.min(1,t/.42);u=t>.42?Math.max(0,1-(t-.42)/.35):0;gx=x+2+(LIEGT.x-x-2)*v;gy=y-24+(LIEGT.y-y+24)*v-14*4*v*(1-v)-(u>0?6*4*u*(1-u):0);g.save();g.translate(gx,gy-3);g.rotate(1.35*v);rueb(g);g.restore()}}
function rueb(g){R(g,-2.2,-7.5,1.6,4,O);R(g,-.6,-8.2,1.6,4,'#5f9a3a');R(g,1.2,-7.4,1.6,4,'#7fb84e');R(g,-4.4,-4.2,9,5.4,O);R(g,-3.2,1,6.6,2.6,O);R(g,-1.6,3.4,3.4,2.4,O);R(g,-3.6,-3.4,7.4,2.4,'#b0508a');R(g,-3.6,-1,7.4,1.6,'#f0d06a');R(g,-2.4,.6,5,2,'#f0d06a');R(g,-.8,2.6,1.8,2,'#e0bc50')}
function maleJ(g,n){if(!B)return;var x=Math.round(P.x+J[n].x-ORT.x),y=J[n].y,i,o;zelle(g,B.juenger,JB[n][0],JB[n][1],n,x,y,P.li);if(P.wo!=='rappt')return;
 for(i=n;i<BLATT;i+=2){o=S.b-1-i*3.4;if(o<=0)break;if(o*S.s<1.15&&(o=blatt(i,S.b,S.s,O3)))blattMalen(g,o[0],o[1],i,Math.floor(S.b*3+i)%3)}}
function blattMalen(g,x,y,i,f){g.fillStyle='#2f4a1c';g.fillRect(x-2,y-1,f===1?3:4.5,f===1?4:2.6);g.fillStyle=['#6fa53e','#8cc455','#5a8a30'][i%3];g.fillRect(x-1.4,y-.6,f===1?1.8:3.4,f===1?3:1.4)}
// Was liegt, wird einmal in ein eigenes Bild gemalt und danach nur noch gezeigt
var LAUB=null,LN=0,LX=812,LY=1536;
function maleLaub(g){if(P.wo!=='rappt')return;if(!LAUB){LAUB=L4._leinwand(115,65);LN=0}var c=LAUB.getContext('2d'),o;if(LN&&S.b<1+(LN-1)*3.4){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,115,65);LN=0}
 while(LN<BLATT&&(o=blatt(LN,S.b,S.s,O3))&&o[2]){c.setTransform(1,0,0,1,-LX,-LY);blattMalen(c,Math.round(o[0]),Math.round(o[1]),LN,LN%3);LN++}g.drawImage(LAUB,LX,LY)}
// Der Eimer: erst Wasser, beim Wunder goldenes Leuchten, nach dem Einschlag Suppe mit Erbsen, die überschwappt und dampft
var EB=[];
function eimerBild(a){var C=L4._leinwand(52,40),g=C.getContext('2d'),x=12,y=18,i,c;g.scale(2,2);
 for(i=0;i<13;i++){c=i<6?8.5-i*.12:8;R(g,x-c+i*.12-1,y-13+i,2*(c-i*.12)+2,1,O);R(g,x-c+i*.12,y-13+i,2*(c-i*.12),1,i===3||i===9?'#7d7d74':['#8a6238','#94693c'][i%2])}R(g,x-4,y-12,1,11,'#6a4826');R(g,x+2.5,y-12,1,11,'#6a4826');R(g,x-7,y,14,1,O);
 g.fillStyle=O;g.beginPath();g.ellipse(x,y-13,9.6,3.4,0,0,7);g.fill();g.fillStyle=['#6fb0cc','#ffd84a','#a8a23a'][a];g.beginPath();g.ellipse(x,y-13,8,2.3,0,0,7);g.fill();
 if(a===2){for(i=0;i<5;i++)R(g,x-6+i*2.6,y-14+(i*7%3)*.7,1.6,1.4,'#5f9a3a');R(g,x+8,y-12,2,7,'#a8a23a');R(g,x-9.6,y-12,1.8,4,'#a8a23a');R(g,x+7,y-1,6,2,'#a8a23a');}return C}
function maleEimer(g){if(P.wo!=='rappt'||!S.kam)return;var q=S.q,x=EIMER.x,y=EIMER.y-Math.round(huepf(S,5,.3,.02)*2)/2,b=S.b,su=b>=q.wasser[1],au=b>=q.wasser[0]&&!su,u,i,c;
 g.globalAlpha=.28;g.fillStyle='#1d160c';g.beginPath();g.ellipse(x,EIMER.y+1,11,2.8,0,0,7);g.fill();g.globalAlpha=1;
 if(au){u=(b-q.wasser[0])/(q.wasser[1]-q.wasser[0]);g.globalAlpha=.25+.3*u;g.fillStyle='#ffe27a';for(i=0;i<5;i++){c=(i-2)*(4+3*u);g.beginPath();g.moveTo(x-5+i*2,y-12);g.lineTo(x+c*2-3,y-34-8*u);g.lineTo(x+c*2+3,y-34-8*u);g.lineTo(x-3+i*2,y-12);g.fill()}g.globalAlpha=1}
 var a=su?2:au&&Math.floor(b*4)%2?1:0;g.drawImage(EB[a]||(EB[a]=eimerBild(a)),x-12,y-18,26,20);
 if(su){
  u=(b-q.wasser[1])*S.s;if(u<.9)for(i=0;i<16;i++){c=u/(.5+.4*zufall(i+20));if(c<1){var gx=x+(zufall(i+40)*44-20)*c,gy=y-13+13*c-(24+20*zufall(i+60))*4*c*(1-c);R(g,gx-1,gy-1,3,3,O);R(g,gx-.4,gy-.4,1.8,1.8,i%3?'#b8b044':'#6fa53e')}}
  for(i=0;i<3;i++){c=((b*.22+i/3)%1);g.globalAlpha=.5*(1-c)*Math.min(1,c*5);R(g,x-5+i*4+Math.sin(c*7+i)*2,y-17-c*20,3,4,'#e9e4d0')}g.globalAlpha=1}
 else if(!au)R(g,x-4+Math.sin(b)*1.5,y-13.6,4,.8,'#b8e0ee')}
// Staub am Boden und Münzen über dem Helm, beides nur kurz nach einem Einschlag
function maleStaub(g){var d=S.d,i,u,x,y,r;if(d>.95)return;for(i=0;i<20;i++){u=d/(.55+.4*zufall(i+S.dn*31));if(u>=1)continue;r=i<12;x=(r?888+(i-5.5)*7:EIMER.x-34+(i-12)*9)+(zufall(i+11)-.5)*16*u;y=(r?1512-(i%3)*5:1568)-(5+13*zufall(i+S.dn))*S.v*Math.sin(Math.PI*Math.min(1,u*.75));var w=2+3.4*u;g.globalAlpha=.75*(1-u);R(g,x-w/2,y-w/2,w,w,i%2?'#d8c394':'#c2a873')}g.globalAlpha=1;
 if(TF)for(i=0;i<4;i++){u=(d-.03)/(.36+.07*i);if(u<=0||u>=1)continue;x=TF.b.x+12+(i-1.5)*3.4*u*1.3;y=TF.y+5-(16+4*i)*S.v*4*u*(1-u);R(g,x-1,y-1,2.6,2.6,O);R(g,x-.4,y-.4,1.4,1.4,'#f0c64e')}}
root.L4BARDEPROPHET={laden:laden,vorher:vorher,fuehre:fuehre,ende:ende,weg:weg,rein:REIN,kopf:KOPF,ort:ORT,_zeit:function(t){var dt=ZEIT!=null?Math.min(.1,Math.max(0,t-ZEIT)/1000):0;ZEIT=t;if(P.da)schritt(dt)},
 lage:function(){return{da:AN||P.da,singt:AN,wo:P.wo,figur:P.fig,bild:P.nr,x:P.x,mund:P.mund,schlag:S.b,teil:S.teil,rappt:S.wer,still:S.still,seit:S.d,ohne:S.ohne,juenger:[JB[0][0],JB[1][0]],schilder:!!(PF&&PF.an),helm:TF?TF.y-TF.b.y:0,kessel:GB?-GB.dy:0,bereit:!!B}}};
})(typeof self!=='undefined'?self:globalThis);
