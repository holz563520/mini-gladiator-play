// WAS DIE DATEI TUT: Die Szene zur Rockballade „Hold Me (I Am Cold)“ (BARDE_FAHRPLAN.md): Abend, die Laterne brennt. Ein winziges Windspiel friert und singt, eine große Eule setzt sich aufs Schild und singt dunkel mit, Gluttonius macht mit dem Kesseldeckel Wind. Am Ende legt die Eule einen Flügel um den Hund. self.L4BARDECOLD.
// Geladen erst, wenn das Lied „coldballad“ dran ist; barde/auftritt.js führt sie. Alles hängt am Schlag des Lieds (barde/stil/coldballad-noten.js, dieselbe Datei wie der Ton), nie an festen Sekunden: aus dem Schlag folgt das ganze Bild (reine Rechnung, auch in Node).
// · vorher() = sie stimmen noch: Laterne an, das Windspiel tippelt ins Licht. fuehre({t, z0, bpm, mund, tiere}) je Bild: tiere = {W, E} aus dem Ton (Maul, Schnabel), ohne Ton aus den Noten. ende() = Lied vorbei, das Halsband liegt noch kurz im Helm. weg() = sofort alles weg.
// · Tullius, Gluttonius und Dormius sind die Originalfiguren (L4BARDE.szene, L4BARDETRIO.G/D.szene und .haende); neue Haltungen barde-cold-t/g/d.png aus denselben Figurenzeichnern. Windspiel aus dist/hund.js, Eule neu. Alles aus tools/bd-coldballad-bild.cjs, Lagen in barde-cold.json.
// · Leistung: je Bild höchstens zwei drawImage mehr (Hund und Eule, danach nur noch das Halsband); Wind, Atem und Flamme sind kleine Striche. Licht: zwei Zeilen in nacht.js, die nur zählen, solange „cb-laterne“ und „cb-licht“ angemeldet sind.
// Nichts im Spielstand. Notausschalter ?bdcold=0, ?bd=0.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&!!module.exports,N=NODE?require('../barde/stil/coldballad-noten.js'):null;
var HO={x:877,y:1539},SCHILD={x:911,y:1376.5},BODEN={x:894,y:1540.5},WEIT={x:1012,y:1268},NACHT={x:806,y:1312},HELM={x:869,y:1499.5,oben:1396},VON=790,TEMPO=34,SCHLUSS=2600;
function klemm(u){return u<0?0:u>1?1:u}
function weich(u){u=klemm(u);return u*u*(3-2*u)}
function stufe(v,a,b){return v<a?0:v<b?1:2}
// Flattern: drei Bilder im Wechsel, sechs je Schlag
function flatter(g){return[0,2,1,2][Math.floor(g*6)&3]}
// ── Die drei ── E = [Reihe, Nummer] oder null (dann wie gewohnt). m Mundbild 0 bis 2, h Schlagbild 0 bis 3
function tullius(g,m,h,E){var e=N.E,s=h===1||h===2?1:0;
 if(g<e.BUMM-1.5){E[0]='hauch';E[1]=(g<8?0:s)*3+m;return g<24?E:null}
 if(g<e.BUMM)return null;
 if(g<e.LUFT[1]+.4){E[0]='wind';E[1]=(flatter(g)*2+s)*3+m;return E}
 if(g<e.PACK+.15){E[0]='geruehrt';E[1]=m;return E}
 E[0]='starrt';E[1]=g<e.FORT-.6?0:g<e.KLING+.15?1:g<e.SEUFZ?2:1;return E}
function gluttonius(g,m,E){var e=N.E;if(g<e.BUMM)return null;if(g<e.LUFT[1]){E[0]='wedeln';E[1]=(Math.floor(g*4)&3)*3+m;return E}if(g<e.PACK){E[0]='staunt';E[1]=0;return E}if(g<e.KLING+1.2){E[0]='staunt';E[1]=1;return E}E[0]='seufzt';E[1]=m;return E}
function dormius(g,m,E){var e=N.E,s=Math.floor(g*2)&1;if(g<8)return null;if(g<e.BUMM){E[0]='traum';E[1]=s*3+(g<24?0:m);return E}if(g<e.LUFT[1]+.4){E[0]='wind';E[1]=(flatter(g+.3)*2+s)*3+m;return E}if(g<e.PACK){E[0]='traum';E[1]=0;return E}if(g<e.KLING+1.6){E[0]='staunt';E[1]=g<e.FORT?1:0;return E}E[0]='traum';E[1]=3;return E}
// ── Das Windspiel ── H = {da, x, y, fy, r, n, z: Zittern in Weltpunkten, atem 0–1 oder −1, a}. w = Maul 0–1, t = Sekunden
function hund(g,w,t,H){var e=N.E,m=stufe(w,.12,.5),k;H.da=true;H.x=HO.x;H.y=HO.y;H.fy=HO.y;H.a=1;H.r='friert';H.n=[0,1][Math.floor(t*5.3)&1];H.z=1;H.atem=-1;H.re=false;
 if(g<8||g>=24&&g<e.BUMM-.02||g>=e.STILLE&&g<e.RUHIG){k=t*.42%1;H.atem=k<.55?k/.55:-1}
 if(g<e.LANDE)return H;
 if(g<e.AUGE+.6){H.n=3;return H}
 if(g<24){if(w>.05){H.r='leise';H.n=(Math.floor(t*9)&1)*3+m}return H}
 if(g<e.BUMM)return H;
 if(g<e.STILLE){H.z=.55+.6*w;if(N.gehalten(g)&&w>.2){H.r='lang';H.n=flatter(g);H.z=1.1}else{H.r='gross';H.n=flatter(g)*3+m}return H}
 if(g<e.RUHIG){H.z=g<e.FLUEGEL?1.25:1.25*(1-klemm((g-e.FLUEGEL)/(e.RUHIG-e.FLUEGEL)));return H}
 H.z=0;if(g<e.PACK){H.r='ruhig';H.n=g<78.4?0:g<e.PACK-.7?1:2;return H}
 if(g<e.PACK+.4){H.r='huch';H.n=0;return H}
 var o=flug(g,O_);H.r='haengt';H.n=Math.floor(t*7)&1;H.x=o.x-1;H.y=o.y+17;H.fy=o.fy-.4;H.a=o.a;H.da=o.a>0;return H}
var O_={};
// Weg der Eule: Anflug von rechts, hinunter, mit dem Hund nach links über die freie Straße davon (dort verdeckt nichts, was sie trägt). Flügelschläge genau wie im Ton (stil/coldballad.js, schwingen)
function weg3(a,b,u,bx,by,O){var v=1-u;O.x=v*v*a.x+2*v*u*bx+u*u*b.x;O.y=v*v*a.y+2*v*u*by+u*u*b.y;return O}
function flug(g,O){var e=N.E,u=(g-e.PACK-.4)/(e.FORT+.3-e.PACK-.4),v=klemm(u);v=v*v*(1.55-.55*v);O.fy=HO.y+2;weg3({x:HO.x+1,y:HO.y-15},NACHT,v,838,1470,O);O.a=1-klemm((u-.62)/.38);return O}
// ── Die Eule ── O = {da, x, y, fy, r, n, a}. s = Schnabel 0–1
function eule(g,s,O){var e=N.E,m=stufe(s,.1,.45),u,k,b=-Math.abs(Math.sin(g*Math.PI/2))*.5;O.da=true;O.x=SCHILD.x;O.y=SCHILD.y;O.fy=1489.6;O.a=1;O.r='huu';O.n=m;
 if(g<2.6){O.da=false;return O}
 if(g<e.LANDE){u=(g-2.6)/(e.LANDE-2.6);k=(g-2.6)/.55;k-=Math.floor(k);weg3(WEIT,SCHILD,1-Math.pow(1-u,1.5),960,1352,O);O.a=klemm(u*4);O.r=u>.84?'landen':'flug';O.n=u>.84?0:Math.floor(k*6);return O}
 if(g<e.LANDE+.3){O.r='landen';O.n=1;return O}
 if(g<e.AUGE){O.r='sitzt';O.n=0;return O}
 if(g<e.AUGE+1.9){O.r='sitzt';O.n=g<e.AUGE+.2||g>e.AUGE+1.7?2:1;return O}
 if(g>=e.DREH[0]&&g<e.DREH[1]){O.r='dreh';O.n=Math.floor((g-e.DREH[0])/(e.DREH[1]-e.DREH[0])*8+.5)%8;return O}
 if(g<e.BUMM){O.y+=b*(m?1:0);return O}
 if(g<N.WECHSEL){O.n=(g*6&1?1:2)*3+m;return O}
 if(g<e.LUFT[1]){O.r='breit';O.n=(g*6&1)*3+m;return O}
 if(g<e.HERAB[0]){O.r='sitzt';O.n=3;return O}
 if(g<e.HERAB[1]){u=(g-e.HERAB[0])/(e.HERAB[1]-e.HERAB[0]);k=(g-e.HERAB[0])/.55;k-=Math.floor(k);weg3(SCHILD,BODEN,weich(u),946,1440,O);O.fy=BODEN.y;O.r=u>.86?'landen':'flug';O.n=u>.86?1:Math.floor(k*6);return O}
 if(g<e.PACK){O.x=BODEN.x;O.y=O.fy=BODEN.y;O.r='boden';u=g-e.FLUEGEL;O.n=u<0?0:u<.22?1:u<.45?2:g<e.PACK-.7?3:4;return O}
 k=(g-e.PACK)/.5;k-=Math.floor(k);if(g<e.PACK+.4){u=weich((g-e.PACK)/.4);O.x=BODEN.x+(HO.x+1-BODEN.x)*u;O.y=BODEN.y+(HO.y-15-BODEN.y)*u-9*Math.sin(u*Math.PI);O.fy=BODEN.y}else{flug(g,O);O.y+=1.4*Math.sin(k*6.2832)}
 O.r='griff';O.n=Math.floor(k*6);if(O.a<=0)O.da=false;return O}
// ── Das Halsband ── fällt aus dem Dunkel in den Helm und trifft genau auf KLING
function band(g,B){var e=N.E,u;B.da=g>=e.FAELLT;if(!B.da)return B;B.x=HELM.x+1;B.a=1;
 if(g<e.KLING){u=(g-e.FAELLT)/(e.KLING-e.FAELLT);B.y=HELM.oben+(HELM.y-HELM.oben)*u*u;B.x+=(1-u)*3;B.n=[0,1,2,1][Math.floor(u*9)&3];B.a=klemm(u*3);return B}
 u=(g-e.KLING)/.3;B.n=2;B.y=HELM.y-(u<1?3.4*4*u*(1-u):0);return B}
var LISTE={HO:HO,SCHILD:SCHILD,BODEN:BODEN,HELM:HELM},REIN={tullius:tullius,gluttonius:gluttonius,dormius:dormius,hund:hund,eule:eule,band:band,flatter:flatter,ORT:LISTE};
if(NODE){module.exports=REIN;return}

var L4=root.L4,D=root.document;if(!L4||root.L4BARDECOLD||/[?&](bd|bdcold)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var S=D.currentScript&&D.currentScript.src||'',HIER=S.replace(/[^/?#]*([?#].*)?$/,''),Q=(S.match(/\?v=[^&#]+/)||[''])[0],LAD=null,J=null,ZEIT=null;
var AN=false,G=-1,T=0,VOR0=null,ENDE=null,RAF=0,H={},O={},B={},F={},E0=['',0],EA=['',0],LW=0;
function jetzt(){return ZEIT!=null?ZEIT:root.performance.now()}
function blatt(n){return new Promise(function(ok,no){var i=new root.Image();i.onload=function(){var c=L4._leinwand(i.width,i.height);c.getContext('2d').drawImage(i,0,0);ok(c)};i.onerror=function(){no(new Error(n))};i.src=HIER+n+Q})}
function noten(){return root.AT3COLDNOTEN?Promise.resolve():new Promise(function(ok,no){var s=D.createElement('script');s.src=HIER+'../barde/stil/coldballad-noten.js'+Q;s.onload=ok;s.onerror=function(){s.remove();no(new Error('coldballad-noten.js'))};D.head.appendChild(s)})}
function laden(){return LAD||(LAD=Promise.all([root.fetch(HIER+'barde-cold.json'+Q).then(function(r){if(!r.ok)throw new Error('barde-cold.json '+r.status);return r.json()}),noten()].concat(['t','g','d','hund','eule'].map(function(k){return blatt('barde-cold-'+k+'.png')}))).then(function(a){J=a[0];N=root.AT3COLDNOTEN;['t','g','d','hund','eule'].forEach(function(k,i){J[k].bogen=a[i+2]});return true}).catch(function(e){LAD=null;if(root.console)console.warn('BD Cold:',e);return false}))}
function trio(k,f){var X=root.L4BARDETRIO&&root.L4BARDETRIO[k],HAT=false;if(!X)return;X.szene(f?function(E,m){var r=G>=0?f(G,m,EA):null,b=J[k.toLowerCase()];if(r){E[0]=r[0];E[1]=r[1];if(!HAT){HAT=true;X.haende(b)}}else if(HAT){HAT=false;X.haende(null)}return r}:null);if(!f)X.haende(null)}
function frage(an){root.L4BARDE.szene(an?function(E,m,h){var r=G>=0?tullius(G,m,h,E0):null;if(!r)return null;E[0]=r[0];E[1]=r[1];E[2]=0;return J.t}:null);trio('G',an?gluttonius:null);trio('D',an?dormius:null)}
function an(){if(AN)return;AN=true;ENDE=null;frage(true);
 // Licht: die Laterne am Schild und ein Kegel auf dem Boden (nacht.js). Nachts brennt die Laterne schon von selbst
 L4.leben({id:'cb-laterne',ebene:'oben',fps:12,rect:{x:924,y:1426,w:12,h:14},male:function(g,t){var f=Math.floor(t*12)%3;g.fillStyle='#f0a83c';g.fillRect(926.5,1428,7,8);g.fillStyle='#ffd87a';g.fillRect(927.5,1430,5,5);g.fillStyle='#fff6d2';g.fillRect(929+(f===1?.5:0),1430.5-(f===2?.5:0),2,3.5);g.fillStyle='#22150c';g.fillRect(929.5,1428,1,8)}});
 L4.leben({id:'cb-licht',ebene:'boden',fps:1,rect:{x:880,y:1511,w:2,h:2},male:function(){}});L4.neuZeichnen()}
// Nur angemeldet, solange etwas zu sehen ist; Kasten eng um das Gemalte (daraus folgt, was neu gezeichnet wird)
function figur(k,da,name,male){if(da&&!F[k])F[k]=L4.figur({id:'cb-'+k,name:name,x:HO.x,y:HO.y,fy:HO.y,bw:1,bh:1,unten:1,male:male});else if(!da&&F[k]){L4.entferne('cb-'+k);F[k]=null}return F[k]}
function kasten(f,x,oben,unten,bw,fy){f.x=x;f.y=f.fy=fy;f.bw=bw;f.bh=fy-oben;f.unten=unten-fy||.01}
function lagen(){var f=figur('hund',H.da,'Italian Greyhound',maleHund);if(f)kasten(f,H.x,H.y-J.hund.ay-6,H.y+J.hund.ch-J.hund.ay,J.hund.ax+8,H.fy);
 f=figur('eule',O.da,'Dignified Owl',maleEule);if(f)kasten(f,O.x,O.y-J.eule.ay,O.y+J.eule.fh-J.eule.ay,J.eule.ax,O.fy);
 f=figur('halsband',B.da,'A very small collar',maleBand);if(f)kasten(f,B.x,B.y-12,B.y+8,12,1510.9);
 var w=G>=0&&N&&G>=N.E.LUFT[0]&&G<N.E.LUFT[1];f=figur('wind',!!w,'Wind',maleWind);if(f)kasten(f,850,1395,1530,62,1529)}
function stelle(g,t,w,s){G=g;T=t;hund(g,w,t,H);eule(g,s,O);band(g,B);lagen()}
function vorher(sofort){if(!J)return;an();if(sofort){VOR0=null;return}VOR0=jetzt();schleife()}
// Er tippelt von der Straße ins Licht, dreht sich um und friert
function tippeln(){var d=(jetzt()-VOR0)/1000,x=VON+TEMPO*d;G=-1;T=d;O.da=B.da=false;hund(0,0,d,H);if(x<HO.x){H.x=Math.round(x*2)/2;H.r='geht';H.n=Math.floor(d*9)%6;H.z=.5;H.a=klemm(d*3)}lagen()}
function fuehre(o){if(!J)return;an();VOR0=null;var g=(o.t-o.z0[0])*o.bpm/60+N.VOR,tt=o.tiere;stelle(Math.max(0,g),o.t,tt?tt.W:N.wert(N.HUND,g),tt?tt.E:N.wert(N.EULE,g))}
function ende(){if(!AN)return;VOR0=null;if(G<N.E.KLING){weg();return}frage(false);G=-1;H.da=O.da=false;ENDE=jetzt();lagen();lampeAus();schleife()}
function lampeAus(){L4.entferne('cb-laterne');L4.entferne('cb-licht')}
function nach(){if(ENDE==null)return;var d=jetzt()-ENDE;if(d>=SCHLUSS)weg();else{B.a=klemm((SCHLUSS-d)/500);lagen();L4.neuStelle({x:B.x-12,y:B.y-12,w:24,h:20})}}
function schleife(){if(!RAF&&ZEIT==null)RAF=root.requestAnimationFrame(function(){RAF=0;schritt();if(ENDE!=null||VOR0!=null)schleife()})}
function schritt(){if(VOR0!=null)tippeln();else nach()}
function weg(){if(!AN)return;AN=false;ENDE=VOR0=null;G=-1;H.da=O.da=B.da=false;frage(false);lagen();lampeAus();L4.neuZeichnen()}
// ── Malen ──
function zelle(g,b,r,n,x,y,a){var i=b.col[r][0]+n,s=b.sk,w=b.cw||b.fw,h=b.ch||b.fh;x=Math.round(x*2)/2;y=Math.round(y*2)/2;if(a<1)g.globalAlpha=a;g.drawImage(b.bogen,(i%b.spalten)*w*s,Math.floor(i/b.spalten)*h*s,w*s,h*s,x-b.ax,y-b.ay,w,h);if(a<1)g.globalAlpha=1}
function maleHund(g){var z=H.z?Math.round(Math.sin(T*69)*H.z)*.5:0,i;zelle(g,J.hund,H.r,H.n,H.x+z,H.y,H.a);
 if(H.z>.9&&H.r!=='geht'){g.fillStyle='rgba(255,246,220,.75)';i=Math.floor(T*14)&1;for(var q=0;q<2;q++){g.fillRect(H.x-12+q*27+(i?.5:0),H.y-13,.5,2.5);g.fillRect(H.x-13.5+q*30-(i?.5:0),H.y-9.5,.5,2.5)}}      // Zitterstriche
 if(H.atem>=0){var u=H.atem;g.fillStyle='rgba(236,244,250,'+(.55*(1-u)).toFixed(2)+')';for(i=0;i<3;i++){g.beginPath();g.arc(H.x-16-u*(7+i*2),H.y-17-u*(2+i*2)+i,1+u*(2.2-i*.4),0,7);g.fill()}}}      // Atem in der Kälte
function maleEule(g){zelle(g,J.eule,O.r,O.n,O.x,O.y,O.a)}
function maleBand(g){zelle(g,J.eule,'band',B.n,B.x,B.y,B.a)}
// Wind: Striche vom Deckel nach links, sie schwellen mit jedem Wedeln an
function maleWind(g){var e=N.E.LUFT,k=klemm((G-e[0])*4)*klemm((e[1]-G)*2),i,j,u,x,y,l;g.lineCap='round';for(i=0;i<9;i++){u=(G*(.8+i%3*.14)+i*.37)%1;x=898-u*88;y=1474+(i-4)*(3+u*8.5)-u*6;l=10+u*13;g.strokeStyle='rgba(238,246,252,'+(k*.62*Math.sin(u*Math.PI)).toFixed(2)+')';g.lineWidth=i%2?.8:1.2;g.beginPath();for(j=0;j<=6;j++)g[j?'lineTo':'moveTo'](x-j/6*l,y+Math.sin(j*.9+i+G*5)*1.6);if(i%4===0)g.quadraticCurveTo(x-l-5,y-1,x-l-3,y-4);g.stroke()}}
root.L4BARDECOLD={laden:laden,vorher:vorher,fuehre:fuehre,ende:ende,weg:weg,rein:REIN,_zeit:function(t){ZEIT=t;if(t!=null)schritt();return ZEIT},
 lage:function(){return{da:AN,bereit:!!J,schlag:G,vorher:VOR0!=null,nachher:ENDE!=null,hund:H.da?H.r:null,hundNr:H.n,hx:H.x,hy:H.y,hfy:H.fy,zittern:H.da?H.z:null,eule:O.da?O.r:null,euleNr:O.n,ex:O.x,ey:O.y,efy:O.fy,band:B.da?B.n:null,bx:B.x,by:B.y,wind:!!F.wind,t:root.L4BARDE.lage().reihe,g:root.L4BARDETRIO?root.L4BARDETRIO.G.lage().reihe:null,d:root.L4BARDETRIO?root.L4BARDETRIO.D.lage().reihe:null}}};
})(typeof self!=='undefined'?self:globalThis);
