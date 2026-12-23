// WAS DIE DATEI TUT: Die Szene zum Rap-Battle auf dem Marktplatz, „Dogs on a Chain“ (BD26, BARDE_FAHRPLAN.md): Ein zufälliger Passant bleibt vor dem Pfahl stehen, macht Beatbox, rappt gegen die Skeleton Crew, und alle tanzen zu seinem Beat. self.L4BARDEBATTLE.
// Geladen erst, wenn das Lied „streetbattle“ dran ist; barde/auftritt.js führt sie. Alles hängt am Schlag des Lieds (lied.stueck: Zeilen, Teile, box), nie an festen Sekunden: aus der Stelle im Lied folgt das ganze Bild (reine Rechnung, auch in Node).
// · vorher(gleich): er kommt von links die Straße herauf (gleich: steht fast schon da). fuehre({t, z0, bpm, lied, mund, stimmen, schlaege}) je Bild. ende() = er schlendert davon, die drei sind wieder wie immer. weg() = sofort.
// · Wer vorbeikommt, würfelt der Seed des Lieds (lied.passant, Namen und Stimmen in barde/kampfrap.js). Es sind sechs echte Reisende, Bilder aus dem 1.0-Figurenzeichner.
// · Crumpet, sein Molosser (dist/hund.js), sitzt an der Leine neben ihm, wippt und bellt mit. Glauben die drei am Ende, sie hätten gewonnen, lässt er ihn los: Tullius ins Bein, Gluttonius in die Hose (danach ist dem Hund schlecht), Dormius merkt nichts. Wann, steht in lied.stueck.hund, hund() macht daraus Ort und Bild.
//   Drunter und drüber über fy: beim Pfahl steht der Hund vor Tullius und dem Pfahl (1491), bei Gluttonius vor Kessel und Instrumententuch (1516).
// · Tullius, Gluttonius und Dormius sind die Originalfiguren und fragen über szene(f) nach ihrem Bild: rappen, wippen, Arme schwenken, tanzen; Gluttonius macht Beatbox und steht zum Tanzen auf.
// · Bögen und Lagen (barde-battle-*.png, barde-battle.json) erzeugt tools/bd-battle-bild.cjs. Leistung: ein drawImage mehr (Passant), eigene Schleife nur beim Kommen und Gehen.
// Nichts im Spielstand. Notausschalter ?bdbattle=0 (dann kommt das Lied nicht), ?bd=0.
(function(root){
'use strict';
var ORT={x:850,y:1560},KOPF={x:ORT.x,y:ORT.y-66};
function mundBild(v){return v<.15?0:v<.55?1:2}
// Stelle im Lied → S.b = Schlag seit Anfang (0 = erster Takt), S.k = Zeile, S.teil = Abschnitt, S.wer = wer gerade rappt ('' in der Lücke), S.box = wer Beatbox macht
function stelle(t,z0,bpm,l,S){var q=l.stueck,Z=q.zeilen,s=60/bpm,k=-1,i,b;while(k+1<z0.length&&t>=z0[k+1]-1e-4)k++;b=k<0?Z[0].ab-(z0[0]-t)/s:Z[k].ab+(t-z0[k])/s;S.b=b;S.k=k;S.s=s;
 S.wer=k>=0&&b<Z[k].ab+Z[k].ende+.4?l.zeilen[k].wer.join(''):'';S.teil=q.teile[0][0];S.t0=0;for(i=0;i<q.teile.length;i++)if(q.teile[i][1]*4<=b+1e-6){S.teil=q.teile[i][0];S.t0=q.teile[i][1]*4}
 S.box='';if(S.b>=0)(q.box||[]).forEach(function(x){if(b>=x[1]&&b<x[2]&&S.wer.indexOf(x[0])<0)S.box+=x[0]});S.beat=b>=20&&S.teil!=='stopp'&&S.teil!=='schluss';S.ende=q.hund&&b>=148;S.q=q.hund;S.tanz=S.beat&&!S.ende&&(S.teil==='refrain'||S.teil==='break');return S}
function vier(b,je){return((Math.floor(b/je)%4)+4)%4}      // vier Bilder, je Schläge pro Bild
// ── Wer steht wie? ── → E = [Reihe, Bild]. m = Mundbild 0 bis 2, auf = Mund offen
function passant(S,auf,E){var b=S.b,z=Math.floor(b/8)%2;
 if(S.ende){if(S.wer.indexOf('P')>=0){E[0]='zeig';E[1]=(vier(b,1)%2)*2+auf}else if(b>=S.q.los&&b<S.q.T[1]){E[0]='wink';E[1]=vier(b,.5)*2}else if(b>=S.q.D[1]&&b<S.q.D[1]+4){E[0]='staub';E[1]=vier(b,.5)}else{E[0]='wipp';E[1]=vier(b,.5)}return E}
 if(S.box.indexOf('P')>=0){E[0]='box';E[1]=vier(b,.5);return E}
 if(S.wer.indexOf('P')>=0){if(S.teil==='refrain'){E[0]=b-S.t0<8?'zeig':'wink';E[1]=(E[0]==='zeig'?vier(b,1)%2:vier(b,1))*2+auf}else if(S.k<2||S.teil==='stopp'){E[0]='zeig';E[1]=(vier(b,1)%2)*2+auf}else{E[0]='rap';E[1]=vier(b,1)*2+auf}return E}
 if(S.teil==='break'){E[0]='top';E[1]=((Math.floor(b*2)%6)+6)%6}
 else if(S.teil==='refrain'){E[0]=b-S.t0<8?'wipp':'wink';E[1]=E[0]==='wipp'?vier(b,.5):vier(b,1)*2}
 else if(S.b<0||!S.wer&&!S.beat){E[0]='stehen';E[1]=vier(b,1)}
 else if(z){E[0]='staub';E[1]=vier(b,.5)}
 else{E[0]='wipp';E[1]=vier(b,.5)}return E}
// null = wie gewohnt
function tullius(S,m,E){var b=S.b,r=S.wer.indexOf('T')>=0;if(b<0)return null;
 if(S.ende){if(b>=S.q.T[0]-.6&&b<S.q.T[1]+.5){E[0]='aua';E[1]=(vier(b,.25)%2)*3+m}else if(r){E[0]=b<152?'wink':'rap';E[1]=vier(b,1)*3+m}else{E[0]='baff';E[1]=b<152?0:vier(b,1)%2}return E}
 if(S.tanz){if(S.teil==='break'&&(b-S.t0)%8<4&&!r){E[0]='top';E[1]=vier(b,.5)*3+m}else{E[0]='wink';E[1]=vier(b,1)*3+m}return E}
 if(r){E[0]='rap';E[1]=vier(b,1)*3+m;return E}if(S.k>=0&&S.k<2||S.k===3){E[0]='baff';E[1]=vier(b,2)%2;return E}
 if(S.beat){E[0]='wippen';E[1]=vier(b,.5)*3+m;return E}return null}
function gluttonius(S,m,E){var b=S.b,r=S.wer.indexOf('G')>=0;if(b<0)return null;
 if(S.ende){if(b>=S.q.T[0]-1&&b<S.q.G[1]+.5){E[0]='aua';E[1]=(vier(b,.25)%2)*3+m}else if(r){E[0]='rap';E[1]=vier(b,1)*3+m}else if(b<153){E[0]='tanz';E[1]=vier(b,.5)*3+m}else return null;return E}
 if(S.tanz&&(b-S.t0>=(S.teil==='break'?0:4)||S.teil==='refrain')){E[0]='tanz';E[1]=vier(b,.5)*3+m;return E}
 if(r){E[0]='rap';E[1]=vier(b,1)*3+m;return E}if(S.box.indexOf('G')>=0){E[0]='box';E[1]=vier(b,.5)*3+m;return E}
 if(S.beat&&b>=28){E[0]='wippen';E[1]=vier(b,.5)*3+m;return E}return null}
function dormius(S,m,E){var b=S.b,r=S.wer.indexOf('D')>=0;if(b<0)return null;
 if(S.ende){if(r){E[0]='rap';E[1]=(vier(b,1)%2)*3+m}else if(b<152){E[0]='wink';E[1]=vier(b,1)*3+m}else{E[0]='wippen';E[1]=vier(b,b>=S.q.D[0]&&b<S.q.D[1]?.25:2)*3+m}return E}
 if(S.tanz){E[0]='wink';E[1]=vier(b,1)*3+m;return E}if(r){E[0]='rap';E[1]=(vier(b,1)%2)*3+m;return E}
 if(S.beat){E[0]='wippen';E[1]=vier(b,.5)*3+m;return E}return null}
// ── Crumpet ── V = {x, y, fy, r Reihe, n Bild, li, los, brocken: Zeit in Schlägen seit dem Biss}. m = Lage des Mauls im Bogen (barde-battle.json, zerr)
var SITZ={x:878,y:1567},BISS={T:{x:834,y:1495,fy:1495.5},G:{x:897,y:1504,fy:1516},D:{x:873,y:1491,fy:1491.5}},HEIM={x:822,y:1565};
function klemm(u){return u<0?0:u>1?1:u}
function weg2(V,A,b,von,bis){for(var i=0,u=klemm((b-von)/(bis-von))*(A.length-1);i<A.length-2&&u>i+1;i++);u-=i;V.x=A[i][0]+(A[i+1][0]-A[i][0])*u;V.y=A[i][1]+(A[i+1][1]-A[i][1])*u;V.fy=V.y;V.li=A[i+1][0]<A[i][0];V.r='rennen';V.n=((Math.floor((b-von)*5)%8)+8)%8}
function bellt(q,b){for(var i=0;i<q.ton.length;i++){var u=b-q.ton[i][0];if(q.ton[i][1]==='wuff'&&u>=-.05&&u<.42)return u<.1||u>.32?1:2}return 0}
function hund(S,V){var b=S.b,q=S.q,a=bellt(q,b),k;V.li=false;V.los=b>=q.los;V.x=SITZ.x;V.y=V.fy=SITZ.y;
 if(b<152){V.r=a?'sitzbell':'sitz';V.n=a?a-1:b<20?0:vier(b,.5)%2}
 else if(b<q.los){V.r=a?'bell':'knurr';V.n=a?a-1:vier(b,.25);V.x+=2*klemm(b-152)+(vier(b,.25)%2)*.5}
 else if(b<q.T[0]-.5)weg2(V,[[SITZ.x+2,SITZ.y],[842,1572],[816,1545],[812,1512],[BISS.T.x-9,BISS.T.y+4],[BISS.T.x,BISS.T.y]],b,q.los,q.T[0]-.5)
 else if(b<q.T[1])biss(V,'T',b)
 else if(b<q.G[0]-.1){weg2(V,[[BISS.T.x,BISS.T.y],[BISS.G.x,BISS.G.y]],b,q.T[1],q.G[0]-.1);V.y-=9*Math.sin(Math.PI*klemm((b-q.T[1])/.5));V.r='sprung';V.n=0;V.fy=BISS.G.fy}
 else if(b<q.G[1])biss(V,'G',b)
 else if(b<q.D[0]-.7){k=klemm((b-q.G[1])/.8);V.x=BISS.G.x-16*k;V.y=BISS.G.y+15*k;V.fy=Math.max(BISS.G.fy,V.y);V.r='wuerg';V.n=k<1?2:vier(b,.3)}
 else if(b<q.D[0])weg2(V,[[BISS.G.x-16,BISS.G.y+15],[852,1512],[BISS.D.x,BISS.D.y]],b,q.D[0]-.7,q.D[0])
 else if(b<q.D[1])biss(V,'D',b)
 else if(b<q.D[1]+3)weg2(V,[[BISS.D.x,BISS.D.y],[838,1518],[HEIM.x,HEIM.y]],b,q.D[1],q.D[1]+3)
 else{V.x=HEIM.x;V.y=V.fy=HEIM.y;V.r=a?'sitzbell':'sitz';V.n=a?a-1:0;V.li=false}
 V.fetzen=b>=q.T[1]-.3&&b<q.G[0]?b-q.T[1]+.3:-1;V.pfui=b>=q.G[1]&&b<q.D[0]-.7?b-q.G[1]:-1;return V}
function biss(V,w,b){V.x=BISS[w].x+[0,-1.5,.5,-1][vier(b,.25)];V.y=BISS[w].y;V.fy=BISS[w].fy;V.r='zerr';V.n=vier(b,.25)}
var REIN={hund:hund,BISS:BISS,ORT:ORT,stelle:stelle,passant:passant,tullius:tullius,gluttonius:gluttonius,dormius:dormius,mundBild:mundBild};
if(typeof module!=='undefined'&&module.exports){module.exports=REIN;return}

var L4=root.L4,D=root.document;if(!L4||root.L4BARDEBATTLE||/[?&](bd|bdbattle)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SK=D.currentScript&&D.currentScript.src||'',HIER=SK.replace(/[^/?#]*([?#].*)?$/,''),Q=(SK.match(/\?v=[^&#]+/)||[''])[0],LAD=null,B=null,AN=false,S={b:-9,k:-1,wer:'',box:'',teil:'',t0:0},E=['',0],ALT={};
var P={da:false,wo:'weg',x:0,y:0,weg:0,fig:'stehen',nr:0,wer:0,li:false,mund:0,mundG:0,mundT:0,mundD:0},F=null,HF=null,HV={x:0,y:0,fy:0,r:'sitz',n:0,li:false,los:false,fetzen:-1,pfui:-1},HD=false,RAF=0,LETZT=0,ZEIT=null;
function jetzt(){return ZEIT!=null?ZEIT:root.performance.now()}
function blatt(n){return new Promise(function(ok,no){var i=new root.Image();i.onload=function(){ok(i)};i.onerror=function(){no(new Error(n))};i.src=HIER+n+Q})}
function laden(){return LAD||(LAD=Promise.all([root.fetch(HIER+'barde-battle.json'+Q).then(function(r){if(!r.ok)throw new Error('barde-battle.json '+r.status);return r.json()}),blatt('barde-battle-passant.png'),blatt('barde-battle-tullius.png'),blatt('barde-battle-gluttonius.png'),blatt('barde-battle-dormius.png'),blatt('barde-battle-hund.png')]).then(function(a){B=a[0];B.passant.bogen=a[1];B.tullius.bogen=a[2];B.gluttonius.bogen=a[3];B.dormius.bogen=a[4];B.hund.bogen=a[5];return true}).catch(function(e){LAD=null;if(root.console)console.warn('BD26 Battle:',e);return false}))}
// ── Die drei ── solange das Lied läuft, bestimmt die Szene ihr Bild. Zum Tanzen brauchen G und D mehr Platz im Bildkasten
function kasten(id,bw,bh,unten){var L=L4.figuren(),i,f;for(i=0;i<L.length;i++)if(L[i].id===id){f=L[i];ALT[id]=[f,f.bw,f.bh,f.unten];f.bw=Math.max(f.bw,bw);f.bh=Math.max(f.bh,bh);f.unten=Math.max(f.unten||0,unten);return}}
function aufbauen(){var T=root.L4BARDETRIO;AN=true;root.L4BARDE.szene(function(e){if(!tullius(S,mundBild(P.mundT),E))return null;e[0]=E[0];e[1]=E[1];e[2]=0;return B.tullius});if(!T)return;
 T.G.szene(function(e){if(!gluttonius(S,mundBild(P.mundG),e))return null;return B.gluttonius});T.D.szene(function(e){if(!dormius(S,mundBild(P.mundD),e))return null;return B.dormius});kasten('bd11-gluttonius',92,76,8);kasten('bd11-dormius',66,90,8)}
function abbauen(){var T=root.L4BARDETRIO,k;if(!AN)return;AN=false;root.L4BARDE.szene(null);if(T){T.G.szene(null);T.D.szene(null)}for(k in ALT){ALT[k][0].bw=ALT[k][1];ALT[k][0].bh=ALT[k][2];ALT[k][0].unten=ALT[k][3]}ALT={};L4.neuZeichnen()}
// ── Der Passant ── kommt am linken Bildrand herein, höchstens so weit weg, dass er rechtzeitig da ist
function rand(){var k=L4.kamera();return Math.max(ORT.x-230,Math.min(ORT.x-110,k.x-k.cw/2/k.z-26))}
function vorher(gleich){if(P.da&&P.wo!=='geht')return;if(!P.da){P.x=gleich?ORT.x-46:rand();P.y=ORT.y+4;P.da=true;F=L4.figur({id:'bd26-passant',name:'A passer-by',x:P.x,y:P.y,fy:P.y,bw:76,bh:80,unten:10,tw:18,th:60,male:male,tippen:function(){return true}})}if(!HF)HF=L4.figur({id:'bd26-hund',name:'Crumpet, a good boy',x:P.x+28,y:P.y+7,fy:P.y+7,bw:84,bh:60,unten:10,tw:26,th:34,male:maleHund,tippen:function(){return true}});P.wo='kommt';P.eil=0;neben();schleife()}
// Beim Kommen und Gehen läuft der Hund einen halben Schritt voraus
function neben(){if(!HF)return;var u=P.wo==='kommt'?Math.min(1,Math.max(0,1-(ORT.x-P.x)/60)):0;HV.li=P.li;HV.los=false;HV.fetzen=HV.pfui=-1;HV.x=P.x+(P.li?-28:28);HV.y=P.y+(P.wo==='kommt'?3+4*u:5);HV.fy=HV.y;HV.r='gehen';HV.n=Math.floor(P.weg/2.2)%12;stell()}
function stell(){HF.x=Math.round(HV.x*2)/2;HF.y=Math.round(HV.y*2)/2;HF.fy=HV.fy;L4.neuZeichnen()}
function weg(){abbauen();if(!P.da)return;P.da=false;P.wo='weg';L4.entferne('bd26-passant');F=null;if(HF){L4.entferne('bd26-hund');HF=null}L4.neuZeichnen()}
function ende(){abbauen();if(P.da)P.wo='geht';schleife()}
function zeig(n,i){if(P.fig!==n||P.nr!==i){P.fig=n;P.nr=i;L4.neuZeichnen()}}
function fuehre(o){if(!B||!o.lied||!o.lied.stueck)return;stelle(o.t,o.z0,o.bpm,o.lied,S);P.wer=o.lied.passant|0;var st=o.stimmen,h=o.schlaege,W=S.wer;if(!AN)aufbauen();if(!P.da)vorher(true);
 // Mund: gerappt aus der Stimme, bei der Beatbox aus ihren eigenen Schlägen; ohne Ton nach dem Zeitplan
 function mund(k,s){var v=st?st[k]||0:W.indexOf(k)<0?0:o.mund;if(S.box.indexOf(k)>=0)v=Math.max(v,h?h[s]||0:(S.b*2%1)<.4?.6:0);return v}
 P.mund=mund('P','P');P.mundT=mund('T');P.mundG=mund('G','X_G');P.mundD=mund('D');
 if(P.wo==='kommt'){var u=Math.max(.05,(3.6-S.b)*S.s);if(ORT.x-P.x>1&&S.b<3.6){P.eil=Math.max(46,(ORT.x-P.x)/u);return}P.wo='rappt'}
 if(P.wo!=='rappt')return;P.li=false;if(HF&&S.q){var hv=HV.r+HV.n+HV.x+HV.y;hund(S,HV);if(hv!==HV.r+HV.n+HV.x+HV.y||HV.fetzen>=0||HV.pfui>=0)stell()}passant(S,P.mund>.25?1:0,E);P.x=ORT.x+(E[0]==='top'?Math.round(5*Math.sin(S.b*Math.PI/4)):E[0]==='zeig'?3:0);P.y=ORT.y;zeig(E[0],E[1]);if(F&&F.x!==P.x){F.x=P.x;L4.neuZeichnen()}F.y=F.fy=P.y}
function schritt(dt){if(P.wo==='kommt'){var v=(P.eil||62)*dt;P.x=Math.min(ORT.x,P.x+v);P.weg+=v;P.li=false;if(P.x>=ORT.x)zeig('stehen',Math.floor(jetzt()/500)%4);else gang()}
 else if(P.wo==='geht'){P.li=true;P.x-=50*dt;P.weg+=50*dt;gang();var k=L4.kamera();if(P.x<Math.min(ORT.x-110,Math.max(ORT.x-420,k.x-k.cw/2/k.z-30))){weg();return}}
 if(P.wo==='kommt'||P.wo==='geht')neben();if(F&&P.wo!=='rappt'){F.x=Math.round(P.x);F.y=F.fy=Math.round(P.y)}}
function gang(){var w=B?B.passant.weg[P.wer]:25;zeig('gehen',Math.floor(P.weg/w*8)%8)}
function schleife(){if(RAF||ZEIT!=null)return;LETZT=0;RAF=root.requestAnimationFrame(function lauf(){RAF=0;if(!P.da||P.wo==='rappt')return;var t=jetzt(),dt=LETZT?Math.min(.1,(t-LETZT)/1000):0;LETZT=t;schritt(dt);if(P.da&&P.wo!=='rappt')RAF=root.requestAnimationFrame(lauf)})}
function male(g){if(!B)return;var d=B.passant,x=Math.round(P.x),y=Math.round(P.y),i=d.col[P.fig][0]+P.nr;if(P.li){g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(d.bogen,i*d.fw,P.wer*d.fh,d.fw,d.fh,-d.ax,-d.ay,d.fw,d.fh);g.restore()}else g.drawImage(d.bogen,i*d.fw,P.wer*d.fh,d.fw,d.fh,x-d.ax,y-d.ay,d.fw,d.fh)}
function maleHund(g){if(!B)return;var d=B.hund,i=d.col[HV.r][0]+HV.n,s=d.sk,w=d.fw,h=d.fh,x=HF.x,y=HF.y,q=d.p[i],r=HV.li?-1:1,sx=i%d.spalten*w*s,sy=(i/d.spalten|0)*h*s,k,u;
 // Leine vom Gürtel zum Halsband; losgelassen schleift sie hinterher
 var hx=x+r*q.h[0],hy=y+q.h[1];function leine(ax,ay,mx,my){for(k=0;k<2;k++){g.strokeStyle=k?'#a8713a':'#22150c';g.lineWidth=k?1:2.2;g.lineCap='round';g.beginPath();g.moveTo(ax,ay);g.quadraticCurveTo(mx,my,hx-r*3,hy+1);g.stroke()}}
 if(HV.li){g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(d.bogen,sx,sy,w*s,h*s,-d.ax,-d.ay,w,h);g.restore()}else g.drawImage(d.bogen,sx,sy,w*s,h*s,x-d.ax,y-d.ay,w,h);
 if(HV.los)leine(x-r*20,y+1,x-r*8,y+3);else{var gx=P.x+(P.li?-5:5),gy=P.y-25,zug=S.b>153&&S.b<160||P.wo!=='rappt'?0:9;leine(gx,gy,(gx+hx)/2,(gy+hy)/2+zug)}
 g.fillStyle='#22150c';g.fillRect(hx-3.5,hy-3,6,6);g.fillStyle='#8e2a22';g.fillRect(hx-2.5,hy-3,4,6);g.fillStyle='#d9d4c2';g.fillRect(hx-2,hy-2,1.2,1.2);g.fillRect(hx,hy+.6,1.2,1.2);
 var mx=x+r*q.m[0],my=y+q.m[1];
 if(HV.fetzen>=0){g.fillStyle='#22150c';g.fillRect(mx-3,my-1,7,8);g.fillStyle='#6b3459';g.fillRect(mx-2,my,5,6);g.fillStyle='#8a4a74';g.fillRect(mx-2,my,5,1.4)}
 if(HV.pfui>=0)for(k=0;k<4;k++){u=((HV.pfui*.9+k/4)%1);g.fillStyle=k%2?'#6a4220':'#8f9a3a';g.fillRect(mx+r*(1+u*7),my+1+u*u*13,1.8,1.8)}}
root.L4BARDEBATTLE={laden:laden,vorher:vorher,fuehre:fuehre,ende:ende,weg:weg,rein:REIN,kopf:KOPF,ort:ORT,wer:function(n){P.wer=n|0},_zeit:function(t){var dt=ZEIT!=null?Math.min(.1,Math.max(0,t-ZEIT)/1000):0;ZEIT=t;if(P.da)schritt(dt)},
 lage:function(){return{da:AN||P.da,singt:AN,wo:P.wo,wer:P.wer,figur:P.fig,bild:P.nr,x:P.x,mund:P.mund,schlag:S.b,hund:HF?HV.r:null,hx:HV.x,hy:HV.y,teil:S.teil,rappt:S.wer,box:S.box,bereit:!!B}}};
})(typeof self!=='undefined'?self:globalThis);
