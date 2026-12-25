// WAS DIE DATEI TUT: Phase TD „Lost & Found“ (TASCHENDIEB_FAHRPLAN.md, Schritt TD4): Die Taschendiebe laufen über das ganze Spielfeld. self.L4DIEBE, reine Darstellung.
// · Tag: Morgens kommen sie verkleidet aus ihrer Tür durch das Tor, schlendern über Markt, Straße und Hof, beobachten, folgen jemandem im gleichen Tempo, üben am Glöckchenmantel, erschrecken grundlos und
//   verstecken sich, üben zu zweit die Flucht und gehen abends heim. Bestohlen wird hier niemand (TD5).
// · Rennen: vier Fluchtwege (WEGE) in beide Richtungen, einer flieht, ein oder zwei jagen seiner Spur nach. In scharfen Kurven rutscht er, am Ende verschwindet er in einem Versteck aus fundbuero.js oder wird eingeholt.
// · Niemand läuft durch jemanden: Zehnmal je Sekunde wird aus allen Figuren des Spielfelds (L4.figuren) und den rollenden Karren gelesen, wer wo ist und wohin er geht. Jeder Läufer wählt daraus die beste
//   Richtung (lenke), weicht aus oder wartet. Die anderen wissen nichts von den Dieben, darum geben immer die Diebe nach, auch im Stehen.
// · Wege: Knoten aus dem Wegnetz des Hofs plus eigene Knoten vor dem Tor (MK), Kanten nur, wo eine ganze Figur durchpasst (frei).
// · Feste Schnittstelle: lage(nr) → {x, y, tut, griff} · folge(nr, figur) · renne(figuren, weg) · frei(nr) · figur(nr). Dazu nimm(nr, griff) = ausleihen und stehen bleiben, zeigt(pid) (leute.js: nicht doppelt zeigen).
//   renne([nr, …], weg): figuren[0] = Dieb (0 oder 1), danach Verfolger: der andere Dieb (0 oder 1) oder {id, g, leute, stock, x, y} (echter Reisender, Figur aus KK.verfolgerbild).
//   weg = 'markt' | 'gasse' | 'hof' | 'mauer' oder {id, rueck, versteck, ende:'versteck'|'fang'|'frei', danach:'weiter'|'bleibt', punkte}. → {bereit, fertig (Promise mit {was, versteck, dieb, jaeger}), laeuft(), beende()}.
//   Mit danach:'bleibt' stehen Dieb (auch im Versteck) und Verfolger am Ende still, bis frei(nr) bzw. beende() gerufen wird.
// · TD5 (diebszenen.js): regie = Baukasten für Szenen mit derselben Uhr (takt, sprung) und demselben Laufen. Am Dieb: halte = bleibt im Bild, auch wenn er schon ein Bett hat; fest = die Szene bewegt ihn selbst; aus = Ausgang für bildVon.
// · Daten: at3:diebe bzw. zustand.diebe (TD1: P = [{pid, …}, …]). Ohne TD1 gibt es keine Diebe; ?td4=probe zeigt im Spiel zwei eigene Gladiatoren als Diebe (nur Anzeige).
// · Leistung: je Dieb ein drawImage je Bild, Haltungen einzeln geladen und nach 25 s ohne Gebrauch freigegeben. Ohne Diebe keine Bildschleife (nur ein Blick je Sekunde).
// Nichts im Spielstand, kein Spielzufall. Notausschalter ?td4=0, ?td=0. Texte: sprache/diebe-en.json, Abschnitt td4. Werkzeug tools/td-lauf.cjs, Test tests/at3-td4.cjs.
(function(root){
'use strict';
var GEH=34,RENN=112,FOLG=62,ABST=34,AUF=6.5,ZU=20.4;
// Eigene Wegknoten vor dem Tor
var MK=[[804,1592],[800,1500],[800,1429],[800,1360],[804,1700],[804,1800],[804,1900],[804,1985],[700,1606],[600,1606],[480,1604],[350,1602],[220,1602],[100,1602],[900,1592],[1010,1592],[1130,1592],[1250,1592],[1370,1592],[1500,1594],
 [1100,1650],[1080,1822],[860,1700],[862,1822],[965,1824],[1200,1822],[1320,1822],[1412,1822],[1420,1880],[1418,1960],[1300,1960],[1180,1962],[1060,1960],[940,1962],[850,1950],
 [726,1730],[712,1830],[600,1832],[470,1832],[340,1832],[200,1832],[60,1832],[60,1950],[200,1965],[340,1965],[480,1965],[600,1960],[700,1940],[1330,1590],[966,1664],[860,1640]];
// Orte zum Herumstehen: [x, y, schaut nach links, Gegend h Hof, m Markt, was]. Das Bummeln wechselt zwischen den Gegenden
var ORTE=[[584,722,0,'h','tafel'],[866,790,0,'h','olive'],[1010,712,1,'h','olive'],[760,512,0,'h','schmiede'],[1112,398,0,'h','bank'],[1352,398,0,'h','bogner'],[1158,632,0,'h','maul'],[1392,642,1,'h','keller'],[1384,884,0,'h','ludus'],
 [340,722,0,'h','kaserne'],[430,1026,1,'h','medicus'],[352,446,0,'h','halle'],[386,1298,0,'h','buehne'],[640,1180,0,'h','plan'],[1128,1122,1,'h','lager'],[1230,1210,0,'h','wiese'],[1290,884,1,'h','ludus'],[700,830,0,'h','hof'],
 [128,1588,1,'m','goods'],[296,1586,0,'m','andenken'],[566,1590,0,'m','waffen'],[1008,1586,0,'m','fremder'],[1190,1588,0,'m','koepfe'],[1430,1590,1,'m','hehler'],[852,1536,0,'m','barde'],[884,1674,0,'m','wegweiser'],[968,1812,0,'m','maler'],
 [1250,1816,0,'m','stall'],[1150,1912,0,'m','trog'],[1412,1872,0,'m','pferch'],[1046,1996,1,'m','fass'],[232,1800,1,'m','karren'],[600,1800,1,'m','karren'],[740,1990,1,'m','strasse'],[350,1990,0,'m','stein'],[640,1734,0,'m','theke']];
// Fluchtwege: Wegpunkte, v = Verstecke am Ende (vorwärts), r = Verstecke am Anfang (rückwärts), rund = Rundweg (beginnt überall)
var WEGE={
 markt:{p:[[700,1606],[804,1700],[804,1800],[862,1822],[860,1700],[900,1592],[1130,1582],[1470,1588],[1480,1622],[1250,1620],[1100,1642],[966,1664]],v:['plane','vogelscheuche'],r:['vogelscheuche','plane']},
 gasse:{p:[[804,1720],[862,1822],[1080,1822],[1320,1822],[1412,1830],[1418,1955],[1180,1962],[1060,1960],[1010,1986]],v:['fass'],r:['vogelscheuche','plane']},
 hof:{p:[[804,1592],[800,1429],[800,1266],[794,1219],[715,1199],[619,1167],[600,1095],[577,1014],[561,938],[536,817],[766,630],[970,638],[1085,715],[1100,800],[930,870]],v:['statue','heu'],r:['barde','koepfe','vogelscheuche']},
 mauer:{rund:1,p:[[800,1266],[893,1294],[1021,1301],[1187,1296],[1327,1301],[1416,1289],[1435,1199],[1442,1129],[1467,1008],[1493,925],[1455,887],[1384,870],[1289,883],[1180,878],[1123,817],[1085,715],[1187,644],[1266,632],[1266,510],[1257,393],[1107,382],
  [995,406],[893,472],[753,500],[638,491],[536,475],[408,447],[475,478],[508,568],[517,663],[504,766],[536,817],[561,938],[577,1014],[600,1095],[619,1167],[715,1199]],v:['sarg','heu','statue','barde'],r:['sarg','heu','statue','barde']}};
// Was die Gehkarte nicht weiß (schmale Pfosten, Vorderkanten)
var DAZU=[[928,744,76,14],[602,1018,112,12],[1556,1714,36,10],[1438,1912,16,12],[1086,1732,12,10],[676,1648,26,12]];
var ZEHNTEL=[200,400,600,800,950];
// Dieselbe Rechnung wie start und stufe in diebregeln.js (geprüft im Test), damit der Hauptkern die Datei nicht laden muss
function koennen(g){var w=function(k){var v=g&&g.stats&&g.stats[k];v=v==null?NaN:+v;return Math.max(0,Math.min(100,isFinite(v)?v:10))},d=+(g&&g.dieb)||0;return d>=10?Math.min(1000,d):Math.max(10,Math.min(250,Math.round((w('dexterity')+w('agility'))*10/4)))}
function stufe(k){var i=0;while(i<5&&k>=ZEHNTEL[i])i++;return i}
function winkel(a){while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a}
// Punkte eines Fluchtwegs ab (x, y): Rundwege beginnen am nächsten Punkt, sonst am nächsten Punkt mit genug Weg davor
function fluchtPunkte(id,rueck,x,y){var W=WEGE[id];if(!W)return null;var P=W.p.slice(),n=P.length,i,b=0,bd=1e18,d;if(rueck)P.reverse();
 for(i=0;i<n;i++){if(!W.rund&&i>n*.4)break;d=Math.hypot(P[i][0]-x,P[i][1]-y);if(d<bd){bd=d;b=i}}
 return W.rund?P.slice(b).concat(P.slice(0,b)):P.slice(b)}
var GEO={MK:MK,ORTE:ORTE,WEGE:WEGE,DAZU:DAZU,koennen:koennen,stufe:stufe,fluchtPunkte:fluchtPunkte,GEH:GEH,RENN:RENN,AUF:AUF,ZU:ZU};
if(typeof module!=='undefined'&&module.exports){module.exports=GEO;return}

var L4=root.L4,D=root.document,LOC=root.location&&root.location.search||'';if(!L4||!L4.MV||!root.L4MARKT||!L4MARKT.werk||!root.L4DIEBFIGUR||!root.L4FUND||/[?&]td4?=0(?![0-9])/.test(LOC))return;
var F=root.L4DIEBFIGUR,GK=L4.gehkarte,MASS=L4.MASS,SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),VS=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var TX=null,UHR=0,PROBE=/[?&]td4=probe\b/.test(LOC)?{spiel:1}:null,P=[null,null],JAG=[],LEIB=[],LM=new Map(),tLeib=0,tQ=0,ST=0,NETZ=null,GUT=null,STAPEL={},sagT=-99,drillT=20,raf=0,HAND=false,NR=0,ZN=20261222;
var M={bereit:false,fehler:'',n:0,ms:0,max:0,bytes:0,fest:0,aufgegeben:0,rutscher:0,jagden:0,log:[]};
function zf(){ZN=(ZN*16807)%2147483647;return ZN/2147483647}      // nur Darstellung
function zw(a,b){return a+zf()*(b-a)}
function jetzt(){return root.performance.now()}
function fehl(e){M.fehler=String(e&&e.stack||e).slice(0,300);if(root.console)console.warn('TD4 Diebe:',e)}

// ══════ Platz und Wege ══════
function zu(x,y){if(GK.wert(x,y)===2)return true;for(var i=0;i<DAZU.length;i++){var q=DAZU[i];if(x>=q[0]&&x<q[0]+q[2]&&y>=q[1]&&y<q[1]+q[3])return true}return false}
function frei(x,y){return !zu(x,y)&&!zu(x-9,y)&&!zu(x+9,y)}
function linie(ax,ay,bx,by){var d=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.ceil(d/5));for(var i=0;i<=n;i++)if(!frei(ax+(bx-ax)*i/n,ay+(by-ay)*i/n))return false;return true}
function netz(){if(NETZ)return NETZ;var K=[],E=[],ix={},N=L4.netz(),i,j;N.knoten.forEach(function(k){ix[k.id]=K.length;K.push([k.x,k.y]);E.push([])});var h=K.length;MK.forEach(function(q){if(frei(q[0],q[1])){K.push(q);E.push([])}});
 function kante(a,b,d){E[a].push([b,d]);E[b].push([a,d])}
 N.knoten.forEach(function(k){N.nach[k.id].forEach(function(e){var a=ix[k.id],b=ix[e[0]];if(a<b)kante(a,b,Math.hypot(K[a][0]-K[b][0],K[a][1]-K[b][1])*(linie(K[a][0],K[a][1],K[b][0],K[b][1])?1:1.6))})});
 for(i=0;i<K.length;i++)for(j=Math.max(i+1,h);j<K.length;j++){var d=Math.hypot(K[i][0]-K[j][0],K[i][1]-K[j][1]);if(d>1&&d<190&&linie(K[i][0],K[i][1],K[j][0],K[j][1]))kante(i,j,d)}
 return NETZ={K:K,E:E}}
// Kürzester Weg: Einstieg und Ausstieg an jedem Knoten, der gerade zu sehen ist. Danach unnötige Ecken weg
function route(ax,ay,bx,by){var d0=Math.hypot(bx-ax,by-ay);if(d0<300&&linie(ax,ay,bx,by))return[[bx,by]];var N=netz(),K=N.K,n=K.length,g=[],vor=[],ziel=[],offen=[],i,b=-1,bg=1e18;
 [240,520].some(function(R){var da=0,dz=0;for(i=0;i<n;i++){var da1=Math.hypot(K[i][0]-ax,K[i][1]-ay),dz1=Math.hypot(K[i][0]-bx,K[i][1]-by);g[i]=1e18;vor[i]=-1;ziel[i]=1e18;if(da1<R&&linie(ax,ay,K[i][0],K[i][1])){g[i]=da1;da++}if(dz1<R&&linie(K[i][0],K[i][1],bx,by)){ziel[i]=dz1;dz++}}return da&&dz});
 if(!g.some(function(v){return v<1e18})){i=naechster(ax,ay);g[i]=0}if(!ziel.some(function(v){return v<1e18}))ziel[naechster(bx,by)]=0;
 for(;;){var c=-1,cg=1e18;for(i=0;i<n;i++)if(!offen[i]&&g[i]<cg){cg=g[i];c=i}if(c<0||cg>=bg)break;offen[c]=1;if(cg+ziel[c]<bg){bg=cg+ziel[c];b=c}N.E[c].forEach(function(e){var q=cg+e[1];if(q<g[e[0]]){g[e[0]]=q;vor[e[0]]=c}})}
 if(b<0)return[[bx,by]];var W=[[bx,by]];while(b>=0){W.unshift([K[b][0],K[b][1]]);b=vor[b]}
 for(i=0;i<W.length-1;){var v=i?W[i-1]:[ax,ay],z=W[i+1];if(Math.hypot(z[0]-v[0],z[1]-v[1])<360&&linie(v[0],v[1],z[0],z[1]))W.splice(i,1);else i++}
 return W}
function naechster(x,y){var K=netz().K,b=0,bd=1e18;K.forEach(function(k,i){var d=Math.hypot(k[0]-x,k[1]-y);if(d<bd){bd=d;b=i}});return b}

// ══════ Wer ist wo ══════ eine Liste aller Körper: Lage, Geschwindigkeit, halbe Breite und Tiefe am Boden
var WEG=/^td3-|flug|tipp|^mv11-|^sf4-|^sf6-lanista$/;
function mass(id){return /^mv5-karren-\d$/.test(id)?[84,9]:/^sl9-karren|^mv-karren/.test(id)?[60,10]:id==='sf6-wagen'?[46,9]:/ochse|^sl9-tier/.test(id)?[34,9]:/^ml3-maler/.test(id)?[26,8]:/^bd/.test(id)?[20,7]:/^sf7-huhn/.test(id)?[8,3]:/hund/.test(id)?[17,5]:[12,6]}
function leiber(dt){var A=L4.figuren(),i,f,q,K=root.L4KARREN;LEIB.length=0;
 for(i=0;i<A.length;i++){f=A[i];if(f.x<-500)continue;q=LM.get(f.id);if(!q){if(WEG.test(f.id)){LM.set(f.id,{nie:1});continue}var m=mass(f.id);q={id:f.id,rx:m[0],ry:m[1],x:f.x,y:f.y==null?f.fy:f.y,vx:0,vy:0,mensch:m[0]===12,karren:m[0]===84?+f.id.slice(-1):0};LM.set(f.id,q)}
  if(q.nie)continue;q.f=f;var y=f.y==null?f.fy:f.y,dx=f.x-q.x,dy=y-q.y;if(dx*dx+dy*dy>3600||!(dt>0)){q.vx=q.vy=0}else{var k=Math.min(1,dt*7);q.vx+=(dx/dt-q.vx)*k;q.vy+=(dy/dt-q.vy)*k}q.x=f.x;q.y=y;q.t=UHR;
  if(q.karren&&K&&K.rollt&&K.rollt(q.karren))continue;if(f._td3)continue;LEIB.push(q)}
 if(K&&K.zug&&K.zug().some(function(Z){return K.rollt(Z.nr)}))K.andere().forEach(function(o){if(!o.zug)return;var a=o.pos(0),b=o.pos(.5);if(a)LEIB.push({id:'zug',rx:30,ry:14,x:a.x,y:a.y,vx:b?(b.x-a.x)*2:0,vy:b?(b.y-a.y)*2:0})});
 if(LM.size>260)LM.forEach(function(q,id){if(q.t!=null&&UHR-q.t>30)LM.delete(id)})}
function nah(p,r){var A=p.nah;A.length=0;for(var i=0;i<LEIB.length;i++){var b=LEIB[i];if(b.f===p.fig)continue;if(Math.abs(b.x-p.x)<r+b.rx&&Math.abs(b.y-p.y)<r)A.push(b)}return A}
// wie tief steckt (x, y) in der Bodenfläche von b, t Sekunden voraus: unter 1 = drin
function drin(b,x,y,t,rx,ry){var a=(x-b.x-b.vx*t)/(b.rx+rx),c=(y-b.y-b.vy*t)/(b.ry+ry);return a*a+c*c}

// ══════ Laufen ══════
var OFF=[0,.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6,2.2,-2.2,3.1],ZG=[.12,.35,.65,1],ZR=[.08,.2,.4,.65];
// beste Richtung nach (zx, zy); null = lieber warten. schwer = Kosten der Wahl
function lenke(p,zx,zy,v){var a0=Math.atan2(zy-p.y,zx-p.x),d0=Math.hypot(zx-p.x,zy-p.y),best=1e9,wahl=null,N=nah(p,v*1.1+50),Z=v>80?ZR:ZG,i,j,k,L=v>80?[8,18,32,48]:[7,15,26];
 for(i=0;i<OFF.length;i++){var o=OFF[i],a=a0+o,c=Math.cos(a),s=Math.sin(a),w=Math.abs(o)*24+(o&&p.seit&&(o>0?1:-1)!==p.seit?16:0);
  for(j=0;j<L.length;j++){if(L[j]>d0+4&&!o)break;if(!platz(p,p.x+c*L[j],p.y+s*L[j])){w+=j?150-L[j]*2:900;break}}
  if(N.length&&stoesst(p,p.x+c*4,p.y+s*4))w+=400;
  for(j=0;j<N.length;j++){var h=0;for(k=0;k<Z.length;k++){var t=Z[k];if(!o&&v*t>d0+6)break;var m=drin(N[j],p.x+c*v*t,p.y+s*v*t,t,13,6);if(m<1)h=Math.max(h,(90+150*(1-m))*(1.25-t))}w+=h}
  if(w<best){best=w;wahl=a;p.seitN=o?(o>0?1:-1):0}if(!i&&w<1)break}
 var warte=70;for(j=0;j<N.length;j++)for(k=0;k<Z.length;k++)if(drin(N[j],p.x,p.y,Z[k],12,5)<1){warte+=130;break}
 if(warte<best){p.warteT=(p.warteT||0)+1;return null}p.seit=p.seitN||(best<1?0:p.seit);return wahl}
// Im Torgang kommt nur einer durch: Kommt ihm drinnen jemand entgegen, wartet er davor (nur beim Gehen)
function torZu(p,z){if(p.gang==='rennen'||p.x<760||p.x>850||p.y>1235&&p.y<1385||p.y<1195||p.y>1425||(z[1]>p.y)!==(p.y<1300))return false;var s=p.y<1300?1:-1;return LEIB.some(function(b){return b.f!==p.fig&&b.x>770&&b.x<835&&b.y>1225&&b.y<1395&&b.vy*s<-8})}
// Nah am Ziel (Versteck, enge Ecke) genügt die Fußmitte
function platz(p,x,y){if(frei(x,y))return true;if(zu(x,y))return false;var W=p.W,z=W&&W[W.length-1];return !!z&&Math.hypot(z[0]-p.x,z[1]-p.y)<44||!frei(p.x,p.y)}
// Steht jemand im Weg, den er gleich berühren würde? (letzte Sicherung, je Bild)
function stoesst(p,x,y){for(var i=0;i<p.nah.length;i++){var b=p.nah[i],f=b.f,bx=f?f.x:b.x,by=f?(f.y==null?f.fy:f.y):b.y,rx=b.rx+7,ry=b.ry+2,a=(x-bx)/rx,c=(y-by)/ry,m=a*a+c*c;if(m<1){var a0=(p.x-bx)/rx,c0=(p.y-by)/ry;if(m<a0*a0+c0*c0-1e-6)return true}}return false}
function laufe(p,dt){var W=p.W,rennt=p.gang==='rennen',soll=p.soll,a=null;
 if(p.rutsch>0){p.rutsch-=dt;p.v=Math.max(20,p.v-dt*330);var x=p.x+Math.cos(p.a)*p.v*dt,y=p.y+Math.sin(p.a)*p.v*.8*dt;if(platz(p,x,y)&&!stoesst(p,x,y)){p.x=x;p.y=y}else p.rutsch=0;staub(p);if(p.rutsch<=0){p.a=p.aNeu;p.v=Math.max(p.v,40);p.li=Math.cos(p.a)<0}return}
 if(!W){if(!steh(p,dt)){p.v=0;return}}
 else{while(p.wi<W.length-1&&Math.hypot(W[p.wi][0]-p.x,W[p.wi][1]-p.y)<(rennt?26:12))p.wi++;
  p.tSicht-=dt;if(p.tSicht<=0){p.tSicht=.3;if(p.wi<W.length-1&&!p.streng&&linie(p.x,p.y,W[p.wi+1][0],W[p.wi+1][1]))p.wi++}
  var z=W[p.wi],d=Math.hypot(z[0]-p.x,z[1]-p.y),ende=p.wi===W.length-1;
  if(ende&&d<(p.nahe||3)){p.W=null;p.da=true;if(!p.fliegend)p.v=0;return}
  p.tL-=dt;if(p.tL<=0){p.tL=.1;p.aSoll=lenke(p,z[0],z[1],Math.max(p.v,soll*.7));if(p.aSoll==null&&p.v<60&&soll<60&&!torZu(p,z)&&(p.aSoll=lenke(p,z[0],z[1],64))!=null)p.hast=UHR+.45;if(p.aSoll!=null&&torZu(p,z))p.aSoll=null;      // drängt jemand von hinten, geht er schneller
   if(p.aSoll==null&&ende&&d<34&&p.warteT>4){p.W=null;p.da=true;return}if(p.aSoll!=null)p.warteT=0}
  a=p.aSoll;if(p.hast>UHR)soll=64;if(ende&&!p.fliegend)soll=Math.min(soll,Math.max(14,d*3.2));if(a!=null&&Math.abs(winkel(a-Math.atan2(z[1]-p.y,z[0]-p.x)))>1)soll=Math.max(soll,64)}      // ausweichen geht schneller als schlendern
 if(a==null&&W){p.v=Math.max(0,p.v-dt*400)}
 else{if(!W){a=p.aSoll;soll=64}
  var da=winkel(a-p.a);if(rennt&&p.v>84&&Math.abs(da)>.95&&UHR-p.tR>1.1){p.tR=UHR;p.rutsch=.34;p.rutschT=UHR;p.aNeu=a;M.rutscher++;return}
  if(p.v<6)p.a=a;else{var mx=(rennt?7.5:9)*dt;p.a+=Math.max(-mx,Math.min(mx,da))}
  p.v+=Math.max(-dt*400,Math.min(dt*(rennt?260:soll>50?420:180),soll-p.v))}
 if(p.v>1){var c=Math.cos(p.a),s=Math.sin(p.a),st=p.v*dt,nx=p.x+c*st,ny=p.y+s*st,ok=platz(p,nx,ny)&&!stoesst(p,nx,ny);
  if(!ok&&a!=null){c=Math.cos(a);s=Math.sin(a);nx=p.x+c*st;ny=p.y+s*st;ok=platz(p,nx,ny)&&!stoesst(p,nx,ny);if(ok)p.a=a}
  if(!ok){if(platz(p,nx,p.y)&&!stoesst(p,nx,p.y)&&Math.abs(c)>.3){ny=p.y;ok=true}else if(platz(p,p.x,ny)&&!stoesst(p,p.x,ny)&&Math.abs(s)>.3){nx=p.x;ok=true}}
  if(ok){var g=Math.hypot(nx-p.x,ny-p.y);p.weg+=g;p.x=nx;p.y=ny;if(Math.abs(c)>.22){var li=c<0;if(li!==p.li){p.liT+=dt;if(p.liT>.1){p.li=li;p.liT=0}}else p.liT=0}}else{p.v*=.5;p.tL=0}
  if(rennt&&p.v>90&&UHR-p.tS>.16)staub(p)}
 if(W){p.fT+=dt;if(p.fT>1){if(Math.hypot(p.x-p.fx,p.y-p.fy)<5)p.fN++;else p.fN=0;p.fx=p.x;p.fy=p.y;p.fT=0;if(p.fN===3&&!p.spurT){M.fest++;var z2=W[W.length-1];p.W=route(p.x,p.y,z2[0],z2[1]);p.wi=0;p.seit=-(p.seit||1)}else if(p.fN>8||ohneFortschritt(p)){M.aufgegeben++;p.W=null;p.da=true;p.fN=0}}}}
// Er bewegt sich, kommt aber nicht näher (Gedränge): neuer Weg, beim dritten Mal gibt er das Ziel auf
function ohneFortschritt(p){if(p.spurT||p.fliegend&&!p.streng)return false;var W=p.W,r=Math.hypot(W[p.wi][0]-p.x,W[p.wi][1]-p.y),i;for(i=p.wi;i<W.length-1;i++)r+=Math.hypot(W[i+1][0]-W[i][0],W[i+1][1]-W[i][1]);
 if(r<p.rMin-6){p.rMin=r;p.rT=0;return false}if(++p.rT<5)return false;p.rT=0;p.rMin=1e9;if(++p.rN>2)return true;M.fest++;i=W[W.length-1];p.W=route(p.x,p.y,i[0],i[1]);p.wi=0;p.seit=-(p.seit||1);return false}
// Im Stehen: Kommt jemand genau auf ihn zu, geht er einen Schritt zur Seite
function steh(p,dt){p.tL-=dt;if(p.weichT>0){p.weichT-=dt;return p.aSoll!=null}if(p.tL>0)return false;p.tL=.12;var N=nah(p,90),i,b=null,k;for(i=0;i<N.length&&!b;i++)for(k=0;k<4;k++)if(drin(N[i],p.x,p.y,k*.22,9,3)<1){b=N[i];break}if(!b)return false;
 var q=b.vx*b.vx+b.vy*b.vy>40?Math.atan2(b.vy,b.vx)+Math.PI/2:Math.atan2(p.y-b.y,p.x-b.x+.1);if(Math.cos(q)*(p.x-b.x)+Math.sin(q)*(p.y-b.y)<0)q+=Math.PI;var W=p.W;p.W=[[p.x+Math.cos(q)*60,p.y+Math.sin(q)*60]];p.aSoll=lenke(p,p.W[0][0],p.W[0][1],60);p.W=W;p.weichT=.42;return p.aSoll!=null}
function staub(p){p.tS=UHR;var S=p.staub;if(S.length>5)S.shift();S.push([p.x-Math.cos(p.a)*7,p.y,UHR])}

// ══════ Bild ══════
function haltung(p){if(p.rutsch>0)return'rutschen';if(p.v>4)return p.gang;return p.tat||'stehen'}
function malen(p,g){var f=p.fig,b=p.b,h=f._td3?'verstecken':haltung(p),s=b&&b.halt,i,n;if(!s)return;p.hZeig=h;if(p.verf&&!f._td3&&!F.VERF[h])h='schnaufen';if(!s[h]){p.fehlt=h;h=h==='rutschen'&&s.rennen?'rennen':s.gehen?'gehen':s.stehen?'stehen':s.schnaufen?'schnaufen':s.rennen?'rennen':null;if(!h)return}
 var q=s[h];n=q.n;q.zuletzt=UHR;
 if(p.staub.length&&!f._td3){for(i=0;i<p.staub.length;i++){var z=p.staub[i],u=(UHR-z[2])/.5;if(u<0||u>=1)continue;var r=2+Math.round(u*3),x=Math.round(z[0]-p.x+f.x),y=Math.round(z[1]-p.y+f.y-1-u*7);if(Math.abs(x-f.x)>50)continue;g.globalAlpha=.7*(1-u);g.fillStyle='#d9bd84';g.fillRect(x-r,y-r+1,r*2,r);g.fillRect(x-r+1,y-r,r*2-2,r+1);g.fillStyle='#b8965c';g.fillRect(x-r+1,y,r*2-2,1)}g.globalAlpha=1}
 if(q.weg&&p.v>1)i=Math.floor(p.weg/q.weg*n)%n;else if(q.weg&&!f._td3)i=0;else i=F.bildVon(h,(UHR-p.hT)*1000,p.aus||null,p.verf);
 F.male(g,b,h,i,f.x,f.y,p.li)}
function roh(x,y,o){return Object.assign({x:x,y:y,a:0,v:0,li:false,liT:0,W:null,wi:0,da:true,soll:GEH,gang:'gehen',tat:'stehen',hT:0,weg:zf()*20,rutsch:0,tR:-9,tS:-9,tL:zf()*.1,tSicht:0,seit:0,fT:0,fx:0,fy:0,fN:0,weichT:0,staub:[],nah:[],b:null,holt:{},warte:0,ab:null,tut:'',tutT:0},o||{})}
function anlegen(id,x,y,o){var p=roh(x,y,o);
 p.fig={id:id,x:-9999,y:-9999,fy:-9999,bw:34,bh:84,tw:14,th:62,male:function(g){malen(p,g)},tippen:p.verf?null:function(){return sag(p,'tippen',1)}};p.maleS=p.fig.male;L4.figur(p.fig);return p}
function ablegen(p){if(p.weg0)return;var f=p.fig;if(f._td3){if(p.drin||UHR<p.rausT)return;f.male=p.maleS;delete f._td3;f.unten=undefined;f.bh=84}      // außer Sicht malt niemand den Sprung heraus zu Ende
 var an=p.sicht&&p.b&&p.b.halt&&Object.keys(p.b.halt).length;if(!an){if(f.x!==-9999)f.x=f.y=f.fy=-9999;return}
 f.x=Math.round(p.x);f.y=f.fy=Math.round(p.y);f.bw=p.breit||(p.gang==='rennen'?58:34)}
function setzeTat(p,t){if(p.tat!==t){p.tat=t;p.hT=UHR}}
// Haltungen einzeln holen; p.b.halt wächst, nicht Gebrauchtes wird freigegeben
function hole(p,H){H=H.filter(function(h){return !(p.b&&p.b.halt[h])&&!p.holt[h]});if(!H.length)return p.laeuft||Promise.resolve();H.forEach(function(h){p.holt[h]=1});
 var gen=p.gen0,v=person(p).then(function(e){return L4MARKT.werk.frage(p.verf?'verfolgerbild':'diebbild',p.verf?{id:p.fig.id,g:e,leute:p.leute,stock:p.stock,nur:H}:{id:p.fig.id,g:e,stufe:p.stufe,tag:tag(),nur:H})}).then(function(r){H.forEach(function(h){delete p.holt[h]});var b=r&&r.bilder&&r.bilder[0];if(!b)return;if(p.weg0||gen!==p.gen0){F.frei(b);return}
  if(!p.b)p.b=b;else Object.assign(p.b.halt,b.halt);H.forEach(function(h){if(p.b.halt[h])p.b.halt[h].zuletzt=UHR});bytes();L4.neuZeichnen()},function(e){H.forEach(function(h){delete p.holt[h]});p.sperrT=UHR+6;fehl(e)});
 p.laeuft=v;return v}
function person(p){if(p.g)return Promise.resolve(p.g);var K=kern();return K&&K.glaDaten?K.glaDaten({person:p.pid}).then(function(r){if(!r||!r.g)throw Error('no gladiator '+p.pid);p.g=r.g;p.stufe=stufe(koennen(r.g));p.tempo=.92+.16*Math.max(0,Math.min(100,((r.g.stats||{}).agility||30)))/100;return r.g}):Promise.reject(Error('no core'))}
function bytes(){var s=0;P.concat(JAG).forEach(function(p){if(p&&p.b)for(var h in p.b.halt)s+=p.b.halt[h].bytes||0});return M.bytes=s}
function aufraeumen(p){if(!p.b)return;for(var h in p.b.halt){var q=p.b.halt[h];if(h==='gehen'||h==='stehen'||p.verf||UHR-(q.zuletzt||0)<25||p.jagd)continue;if(q.bild&&q.bild.close)q.bild.close();delete p.b.halt[h]}bytes()}

// ══════ Tagesablauf ══════ kleine Abläufe (function*): yield Zahl = so viele Sekunden warten
function kern(){var S=root.AT3SPIEL;return S&&S.kern?S.kern():null}
function stunde(){if(PROBE&&PROBE.stunde!=null)return PROBE.stunde;var k=kern(),Z=k&&k.zustand;return Z?((Z.tick|0)%12000)/500:12}
function tag(){var k=kern(),Z=k&&k.zustand;return Z?Math.floor((Z.tick|0)/12000):1}
function imBild(p){var c=L4.kamera(),w=c.cw/2/c.z,h=c.ch/2/c.z;return Math.abs(p.x-c.x)<w+20&&Math.abs(p.y-30-c.y)<h+40}
function sag(p,k,sofort){if(!TX||!L4.zeige||!sofort&&(UHR-sagT<9||!imBild(p)))return false;var f=p.fig;if(!p.sicht)return false;sagT=UHR;return L4.zeige({x:f.x,y:f.y-(f._td3?56:MASS+14)},L4MARKT.stapel(STAPEL,k,TX[k],zf),{ms:2600,breit:128,wer:L4.sprecher&&L4.sprecher(p,function(){return p.sicht?{x:f.x,y:f.y-(f._td3?56:MASS+14)}:null})})}
function geh(p,x,y,o){o=o||{};p.W=route(p.x,p.y,x,y);p.wi=0;p.da=false;p.gang=o.gang||'gehen';p.soll=o.soll||GEH*(p.tempo||1)*p.eile;p.streng=o.streng;p.fliegend=o.fliegend;p.nahe=o.nahe;p.fN=0;p.rMin=1e9;p.rT=p.rN=0;p.tL=0;p.fT=0;p.fx=p.x;p.fy=p.y}
function* hin(p,x,y,o){geh(p,x,y,o);while(!p.da)yield 0}
function tut(p,t){p.tut=t;p.tutT=UHR;if(M.log.length>400)M.log.shift();M.log.push([+UHR.toFixed(1),p.nr,t])}
function leer(x,y,p){return !LEIB.some(function(b){return b.f!==p.fig&&drin(b,x,y,0,14,8)<1})}
function gute(){if(!GUT)GUT=ORTE.filter(function(o){return frei(o[0],o[1])});return GUT}
function ort(p){var G=gute(),A=[];G.forEach(function(o,i){if(p.war.indexOf(i)>=0||!leer(o[0],o[1],p))return;var d=Math.hypot(o[0]-p.x,o[1]-p.y);A.push([zf()*1.6+Math.min(d,1500)/1500-(o[3]!==p.gegend&&p.inGeg>2?1.2:0)+(o[3]===p.gegend&&p.inGeg>2?.6:0),i])});if(!A.length)return G[0];A.sort(function(a,b){return a[0]-b[0]});
 var i=A[0][1];p.war.push(i);if(p.war.length>14)p.war.shift();if(G[i][3]===p.gegend)p.inGeg++;else{p.gegend=G[i][3];p.inGeg=1}return G[i]}
function* bummeln(p){tut(p,'schlendern');var o=ort(p);yield* hin(p,o[0],o[1]);p.li=!!o[2];setzeTat(p,'stehen');yield zw(3.5,8);if(zf()<.4){p.li=!p.li;yield zw(1.5,3)}}
// Menschen, denen man zuschauen oder folgen kann. Besucher zuerst, dann eigene Leute
function leute(p,geht,r){var B=[],A=[];LEIB.forEach(function(b){if(!b.mensch||/^td4-|^sf6-(medicus|valeria|graeber|haendler|kand)/.test(b.id)||b.y<360)return;var v=Math.hypot(b.vx,b.vy),d=Math.hypot(b.x-p.x,b.y-p.y);if(d>r||geht&&v<18||p.zuletztId===b.id)return;(/^(wk5|ml5|td10|mv4-fremder|mv13b-kaeufer)/.test(b.id)?B:A).push([d,b])});
 A=B.length?B:A;A.sort(function(a,b){return a[0]-b[0]});return A.length?A[Math.floor(zf()*Math.min(3,A.length))][1]:null}
function* beobachten(p){var b=leute(p,false,700);if(!b){yield* bummeln(p);return}tut(p,'beobachten');p.zuletztId=b.id;var x=0,y=0,i,s;for(i=0;i<8;i++){s=(i&1?-1:1)*(p.x<b.x?-1:1);x=b.x+s*(58+i*7);y=b.y+[4,10,-8,16,22,-14,28,34][i];if(frei(x,y)&&leer(x,y,p)&&linie(x,y,b.x,b.y+(b.y<y?6:0)))break}if(i===8){yield* bummeln(p);return}
 yield* hin(p,x,y);setzeTat(p,'stehen');for(i=0;i<6;i++){var e=LM.get(b.id);if(!e||Math.hypot(e.x-p.x,e.y-p.y)>200)break;p.li=e.x<p.x;yield zw(.8,1.6)}p.li=!p.li;if(zf()<.5)sag(p,'beobachten');yield zw(1,2)}
// Im gleichen Tempo hinterher, ABST hinter ihm. Bleibt der andere stehen, schaut der Dieb woandershin und pfeift
function* hinterher(p,b,dauer){var t0=UHR,ax=0,ay=1,alt=0;p.zuletztId=b.id;p.tut='folgen';while(UHR-t0<dauer){var e=b.f?LM.get(b.id)||b:b;if(b.f&&(!e||e.t==null||UHR-e.t>1.5||b.f.x<-500))break;var v=Math.hypot(e.vx,e.vy);if(v>14){ax=e.vx/v;ay=e.vy/v}
  var zx=e.x-ax*ABST,zy=e.y-ay*ABST*.7,d=Math.hypot(zx-p.x,zy-p.y),dd=Math.hypot(e.x-p.x,e.y-p.y);
  if(v>14||dd>ABST*1.7){if(!p.W||UHR-alt>(d<220?.25:1.2)){alt=UHR;var w=frei(zx,zy)?[zx,zy]:[e.x,e.y];if(d<300&&linie(p.x,p.y,w[0],w[1])){p.W=[w];p.wi=0}else{p.W=route(p.x,p.y,w[0],w[1]);p.wi=0}p.da=false}
   p.nahe=6;p.fliegend=1;p.gang=dd<70&&v<14&&p.b&&p.b.halt.schleichen?'schleichen':'gehen';p.soll=Math.max(12,Math.min(FOLG,v+(d-4)*.9));p.streng=0}
  else{if(p.W){p.W=null;p.da=true;p.v=0;p.li=e.x>p.x;setzeTat(p,'stehen');if(zf()<.4)sag(p,'folgen')}}yield .05}
 p.W=null;p.da=true;p.v=0;p.fliegend=0}
function* folgen(p){var b=leute(p,true,560);if(!b){yield* beobachten(p);return}tut(p,'folgen');hole(p,['schleichen']);yield* hinterher(p,b,zw(13,24));setzeTat(p,'stehen');p.li=!p.li;yield zw(1.5,3)}
function* ueben(p){var m=root.L4FUND.mantel.ueben,q=P[1-p.nr];if(q&&q.tut==='ueben'||!root.L4FUND.frei('vogelscheuche')){yield* bummeln(p);return}tut(p,'ueben');hole(p,['ueben']);yield* hin(p,m.x,m.y,{nahe:4});if(Math.hypot(p.x-m.x,p.y-m.y)>14){yield 1;return}p.li=false;setzeTat(p,p.b&&p.b.halt.ueben?'ueben':'stehen');yield zw(8,14);setzeTat(p,'stehen');yield 1}
function verstecke(){return root.L4FUND.verstecke}
// hinein, warten, heraus. Gibt false zurück, wenn gerade besetzt
function* verschwinden(p,v,dauer){hole(p,['verstecken']);var s=0;while(!(p.b&&p.b.halt.verstecken)&&s<20){s++;yield .1}if(!v.frei())return false;p.W=null;p.v=0;p.rutsch=0;p.staub.length=0;p.li=false;p.sicht=true;p.x=v.vor.x;p.y=v.vor.y;ablegen(p);p.fig.bw=34;var ms=v.rein(p.fig);if(!ms)return false;p.drin=v;p.hT=UHR;yield ms/1000+dauer;return true}
function heraus(p){if(!p.drin)return;var z=p.drin.raus(p.fig);p.drin=null;p.rausT=UHR+.42;if(z){p.x=z.x;p.y=z.y}p.v=0;setzeTat(p,'stehen')}
function* schreck(p){var V=verstecke().filter(function(v){return v.frei()&&v.id!==p.altV}).map(function(v){return[Math.hypot(v.vor.x-p.x,v.vor.y-p.y),v]}).filter(function(e){return e[0]>150&&e[0]<900}).sort(function(a,b){return a[0]-b[0]});if(!V.length){yield* bummeln(p);return}
 var v=V[Math.floor(zf()*Math.min(3,V.length))][1];hole(p,['rennen','rutschen','verstecken']);setzeTat(p,'stehen');yield 1.2;tut(p,'rennen');p.altV=v.id;sag(p,'schreck');p.li=!p.li;yield .5;yield* hin(p,v.vor.x,v.vor.y,{gang:'rennen',soll:RENN*(p.tempo||1),nahe:5});p.gang='gehen';if(Math.hypot(p.x-v.vor.x,p.y-v.vor.y)>16){yield 1;return}
 tut(p,'verstecken');if(!(yield* verschwinden(p,v,zw(7,14))))return;heraus(p);yield .5;tut(p,'schlendern');p.li=!p.li;yield zw(1,2)}
function* heim(p){tut(p,'heim');var o=L4.ortVon(p.heim);p.eile=1.25;yield* hin(p,o.tuer.x,o.tuer.y,{nahe:8});p.eile=1;p.sicht=false;tut(p,'schlafen');while(nacht(p))yield 2;p.x=o.tuer.x;p.y=o.tuer.y;p.gen0++;if(p.b){F.frei(p.b);p.b=null}p.holt={};yield zw(0,6);p.neu=1}
function nacht(p){var h=stunde();return h<AUF+p.nr*.35||h>=ZU-p.nr*.3}
function* kommen(p){hole(p,['gehen','stehen']);var n=0;while(!(p.b&&p.b.halt.gehen)&&n++<200)yield .1;p.sicht=true;if(p.neu){p.neu=0;tut(p,'kommen');var t=root.L4FUND.theke;p.eile=1.2;yield* hin(p,800,1429);p.eile=1;yield* hin(p,t.x+40+p.nr*26,t.y+14);setzeTat(p,'stehen');p.li=true;yield zw(2,4)}}
// TD6 (REGIE.ruhe): Üben und Erschrecken wiederholen sich auch nicht beim anderen
function letztes(p,k){var q=P[1-p.nr],a=p.letzt[k]==null?-1e9:p.letzt[k];return REGIE.ruhe&&k!=='folgen'&&q&&q.letzt&&q.letzt[k]>a?q.letzt[k]:a}
function* leben(p){for(;;){if(nacht(p)){if(p.sicht)yield* heim(p);else{tut(p,'schlafen');var o=L4.ortVon(p.heim);p.x=o.tuer.x;p.y=o.tuer.y;while(nacht(p))yield 2;p.neu=1}}
  if(!p.sicht||p.neu)yield* kommen(p);var q=P[1-p.nr],w;
  if(UHR>drillT&&q&&q.sicht&&!q.leihe&&!q.jagd&&!q.drin&&!nacht(q)&&Math.hypot(q.x-p.x,q.y-p.y)<700){drillT=UHR+(REGIE.ruhe?zw(240,300):zw(80,120));p.ab=null;uebungsflucht(p,q);return}
  var K=[['bummeln',4,bummeln],['beobachten',3,beobachten],['folgen',4,folgen],['ueben',1.6,ueben],['schreck',1.5,schreck]].filter(function(k){return UHR-letztes(p,k[0])>((REGIE.ruhe||{schreck:55,ueben:45,folgen:12})[k[0]]||0)});
  w=zf()*K.reduce(function(a,k){return a+k[1]},0);for(var i=0;i<K.length-1&&w>=K[i][1];i++)w-=K[i][1];yield* K[i][2](p);p.letzt[K[i][0]]=UHR;yield .2}}
function starte(p,ab){p.ab=ab;p.warte=0}
// zurück in den eigenen Tag
function weiter(p){if(!p||p.weg0)return;heraus(p);p.leihe=false;p.jagd=null;p.griff=0;p.fest=0;p.aus=null;p.W=null;p.da=true;p.gang='gehen';p.fliegend=0;p.streng=0;p.nahe=0;p.spurT=0;p.sicht=!!(p.b&&p.b.halt.gehen);setzeTat(p,'stehen');starte(p,leben(p));p.warte=.6}

// ══════ Rennen ══════
function uebungsflucht(p,q){var N=Object.keys(WEGE).filter(function(n){return n!==M.letzterWeg}),b=null,bd=1e18;N.forEach(function(n){[false,true].forEach(function(r){var P0=fluchtPunkte(n,r,p.x,p.y)[0],d=Math.hypot(P0[0]-p.x,P0[1]-p.y)*(.6+zf()*.8);if(d<bd){bd=d;b={id:n,rueck:r}}})});
 b.uebung=1;renne([p.nr,q.nr],b).fertig.then(null,fehl)}
function renne(figuren,weg){var o=typeof weg==='string'?{id:weg}:Array.isArray(weg)?{punkte:weg}:Object.assign({},weg||{}),p=P[figuren[0]],S={o:o,p:p,J:[],spur:[],zu:false,was:null},ok1,ok2;S.fertig=new Promise(function(r){ok1=r});S.bereit=new Promise(function(r){ok2=r});
 var API={fertig:S.fertig,bereit:S.bereit,laeuft:function(){return !S.zu},beende:function(){ende(S)},verfolger:function(){return S.J.map(function(j){return j.fig})}};
 S.melde=function(){if(S.gemeldet)return;S.gemeldet=1;ok1({was:S.was||'abbruch',versteck:S.v&&S.was==='versteckt'?S.v.id:null,dieb:p?{x:p.x,y:p.y}:null,jaeger:S.J.map(function(j){return{x:j.x,y:j.y}})})};
 if(!p||p.jagd||!p.sicht&&!p.drin){ok2(false);S.zu=true;S.melde();return API}
 heraus(p);p.jagd=S;p.leihe=true;p.W=null;p.v=0;setzeTat(p,'stehen');M.jagden++;M.letzterWeg=o.id;tut(p,'rennen');
 figuren.slice(1,4).forEach(function(q,k){var j;if(typeof q==='number'){j=P[q];if(!j||j===p||j.jagd||!j.sicht&&!j.drin)return;heraus(j);j.leihe=true;j.W=null;j.v=0;tut(j,'jagen')}else{j=anlegen('td4-jaeger-'+(++NR),q.x,q.y,{verf:1,g:q.g,leute:q.leute,stock:q.stock,sicht:false,li:p.x<q.x,eile:1,tempo:1,gen0:0,nr:-1,stufe:0});JAG.push(j)}j.jagd=S;j.k=k;S.J.push(j)});
 starte(p,flucht(p,S,ok2));S.J.forEach(function(j){starte(j,jagen(j,S))});return API}
function* flucht(p,S,ok){var o=S.o,n=0,i,z;S.laden=[hole(p,['rennen','rutschen','verstecken'])].concat(S.J.map(function(j){return hole(j,j.verf?['rennen','schnaufen','drohen']:['rennen','rutschen','stehen'])}));Promise.all(S.laden).then(function(){S.da=1},function(){S.da=1});while(!S.da&&n++<80)yield .1;S.J.forEach(function(j){j.sicht=true});ok(true);
 if(o.uebung){var J=S.J[0];if(J){p.li=J.x<p.x;J.li=!p.li;sag(p,'uebung',imBild(p));yield 1.6;sag(J,'uebungJ',imBild(J));yield 1}}
 else yield .25;
 var A=o.punkte?o.punkte.map(function(q){return q.x!=null?[q.x,q.y]:q}):fluchtPunkte(o.id||'markt',o.rueck,p.x,p.y),e=A[A.length-1],fang=o.ende==='fang',W=[],x=p.x,y=p.y;
 if(!fang&&o.ende!=='frei'){var L=o.versteck?[o.versteck]:(WEGE[o.id]||WEGE.markt)[o.rueck?'r':'v'],V=L.map(function(id){return verstecke().filter(function(v){return v.id===id})[0]}).filter(function(v){return v&&v.frei()});if(!V.length)V=verstecke().filter(function(v){return v.frei()}).sort(function(a,b){return Math.hypot(a.vor.x-e[0],a.vor.y-e[1])-Math.hypot(b.vor.x-e[0],b.vor.y-e[1])});
  S.v=V[0]||null;if(S.v&&S.v.id===p.altV&&V[1])S.v=V[1];if(S.v){p.altV=S.v.id;if((WEGE[o.id]||{}).rund){A=A.slice();var bi=A.length-1,bd=1e18;A.forEach(function(q,k){var d=Math.hypot(q[0]-S.v.vor.x,q[1]-S.v.vor.y);if(k>A.length*.45&&d<bd){bd=d;bi=k}});A=A.slice(0,bi+1)}A.push([S.v.vor.x,S.v.vor.y])}}
 A.forEach(function(q){route(x,y,q[0],q[1]).forEach(function(r){W.push(r)});x=q[0];y=q[1]});
 p.W=W;p.wi=0;p.da=false;p.gang='rennen';p.nahe=S.v?5:14;p.fliegend=1;p.streng=1;p.tL=0;p.fN=0;p.rMin=1e9;p.rT=p.rN=0;p.tempoR=RENN*(p.tempo||1);p.soll=p.tempoR;S.t0=UHR;
 while(!p.da){var l=S.spur[S.spur.length-1];if(!l||Math.hypot(l[0]-p.x,l[1]-p.y)>9)S.spur.push([p.x,p.y]);var rest=Math.hypot(W[p.wi][0]-p.x,W[p.wi][1]-p.y);for(i=p.wi;i<W.length-1;i++)rest+=Math.hypot(W[i+1][0]-W[i][0],W[i+1][1]-W[i][1]);S.rest=rest;z=1e9;S.J.forEach(function(j){z=Math.min(z,Math.hypot(j.x-p.x,j.y-p.y))});S.abstand=z;
  if(fang&&rest<340){p.soll=p.tempoR*.52;if(z<27)break}else p.soll=p.tempoR*(z<60?1.12:1);yield 0}
 p.W=null;p.fliegend=0;p.streng=0;p.gang='gehen';p.nahe=0;
 if(fang){p.v=0;n=0;while(S.abstand>30&&n++<60){S.abstand=Math.min.apply(null,S.J.map(function(j){return Math.hypot(j.x-p.x,j.y-p.y)}).concat([S.J.length?1e9:0]));yield .1}S.was='erwischt'}
 else if(S.v&&Math.hypot(p.x-S.v.vor.x,p.y-S.v.vor.y)<18){tut(p,'verstecken');var drinnen=yield* verschwinden(p,S.v,.1);S.was=drinnen?'versteckt':'frei'}else{p.v=0;S.was='frei'}
 S.halt=1;S.haltT=UHR;if(!S.J.length)S.melde();
 if(o.danach==='bleibt'){while(!S.zu)yield .3;return}
 n=0;while(!S.gemeldet&&n++<120)yield .2;yield S.was==='versteckt'?zw(3,6):1;ende(S)}
// Verfolger: läuft der Spur nach, schneidet Ecken ab, wo er den Dieb sieht. Hinter jedem weiteren etwas mehr Abstand
function* jagen(j,S){var k=0,p=S.p,z;setzeTat(j,j.verf?'drohen':'stehen');while(!S.t0)yield .1;yield .35+j.k*.35;j.gang='rennen';j.fliegend=1;j.nahe=10;j.spurT=1;j.streng=0;var v0=(j.verf?RENN*.93:RENN*(j.tempo||1)*.95);
 for(;;){var L=S.spur,e=L.length-1,fang=S.o.ende==='fang';if(!S.halt||k<e-(fang?1:7+j.k*4)){while(k<e&&Math.hypot(L[k][0]-j.x,L[k][1]-j.y)<30)k++;var m=Math.min(e,k+9);while(m>k&&!linie(j.x,j.y,L[m][0],L[m][1]))m-=2;m=Math.max(k,m);k=Math.max(k,Math.min(m-3,e));if(k<0)k=0;j.W=[L[m]||[p.x,p.y]];j.wi=0;j.da=false;
   var d=Math.hypot(p.x-j.x,p.y-j.y),soll=j.k*42+(fang&&S.rest<340?0:S.rest<520&&!fang?210:78);j.soll=Math.max(62,Math.min(v0*1.18,v0+(d-soll)*.55));if(S.halt&&fang&&d<30+j.k*24)break;if(S.halt&&(!fang&&j.fN>2||UHR-S.haltT>12))break;yield .1}else break}
 j.W=null;j.da=true;j.v=0;j.gang='gehen';j.fliegend=0;j.spurT=0;S.fertigN=(S.fertigN|0)+1;setzeTat(j,j.verf?(S.was==='erwischt'?'drohen':'schnaufen'):'stehen');j.li=p.x<j.x;
 if(S.was!=='erwischt'){yield 1.1;j.li=!j.li;sag(j,'verloren',imBild(j));yield 1.3;j.li=!j.li;yield 1}
 if(S.fertigN>=S.J.length)S.melde();if(S.o.danach==='bleibt'){while(!S.zu)yield .3;return}
 if(j.verf){z=[804,2030];if(S.was==='erwischt')yield 1;j.gang='rennen';j.nahe=20;geh(j,z[0],z[1],{gang:'rennen',soll:84,nahe:24});while(!j.da)yield .1;weg(j)}else while(!S.zu)yield .3}
function weg(j){if(j.weg0)return;j.weg0=1;L4.entferne(j.fig.id);if(j.b)F.frei(j.b);j.b=null;var i=JAG.indexOf(j);if(i>=0)JAG.splice(i,1);bytes()}
function ende(S){if(S.zu)return;S.zu=true;S.melde();if(S.p&&S.p.jagd===S)weiter(S.p);S.J.forEach(function(j){if(!j.verf){if(j.jagd===S)weiter(j)}else if(S.o.danach==='bleibt')weg(j)})}

// ══════ Wer ist Dieb ══════
function quelle(){if(PROBE&&PROBE.leute)return PROBE.leute;var G=root.AT3SPIEL&&root.AT3SPIEL.glad,per=G&&G.per;if(!per)return null;if(PROBE&&PROBE.spiel){if(!PROBE.pid){PROBE.pid=Object.keys(per).filter(function(i){var e=per[i];return !e.ruht&&!e.bett&&!e.fuhre&&!e.malt}).slice(0,2).map(Number);if(!PROBE.pid.length)PROBE.pid=null;else root.L4FUND.besetzt(PROBE.pid.length)}return(PROBE.pid||[]).map(function(i){return{pid:i}})}
 var K=kern(),d=MELD||K&&K.zustand&&K.zustand.diebe;return d&&Array.isArray(d.P)?d.P.slice(0,2).map(function(e){var q=e&&e.pid&&per[e.pid];return q&&!q.ruht&&!q.bett?{pid:e.pid}:null}):[]}
var MELD=null;if(root.addEventListener)root.addEventListener('at3:diebe',function(e){MELD=e.detail;tQ=0});
var UEBER={};
function abgleich(){var Q=quelle();if(!Q)return;for(var n=0;n<2;n++){var q=Q[n]||null,p=P[n];if(p&&p.halte)continue;if(p&&(!q||q.pid!==p.pid)){if(p.jagd)ende(p.jagd);heraus(p);if(p.sicht)UEBER[p.pid]={x:p.x,y:p.y,t:jetzt()};p.gen0++;p.weg0=1;L4.entferne(p.fig.id);if(p.b)F.frei(p.b);P[n]=null;ST++;bytes()}
  if(q&&!P[n]){P[n]=neuerDieb(n,q);ST++}}}
function neuerDieb(n,q){var id=q.pid,heim=root.L4PLAN&&root.AT3SPIEL&&AT3SPIEL.glad&&L4PLAN.streu(AT3SPIEL.glad.wseed|0,id,77)%3===0?'ludus':'barracks',o=L4.ortVon(heim).tuer,x=o.x,y=o.y,neu=1,sofort=0;
 if(UHR<12||q.sofort){var G=gute(),e=G[Math.floor(zf()*G.length)];x=e[0];y=e[1];neu=0;sofort=1}      // Spiel gerade geladen: Er ist längst unterwegs
 else if(root.L4LEUTE&&L4LEUTE.liste)L4LEUTE.liste().forEach(function(f){if(f.id===id&&f.sicht){x=f.x;y=f.fy}});      // übernimmt genau dort, wo er als Gladiator eben noch stand
 var p=anlegen('td4-dieb-'+n,x,y,{nr:n,pid:id,g:q.g||null,stufe:q.stufe||0,tempo:q.tempo||1,eile:1,gen0:0,heim:heim,neu:neu,war:[],gegend:'m',inGeg:0,letzt:{},sicht:false,griff:0});if(q.g&&q.stufe==null)p.stufe=stufe(koennen(q.g));if(sofort&&nacht(p))p.neu=1;starte(p,leben(p));p.warte=n*.4;return p}

// ══════ Takt ══════
function schritt(dt){var t0=jetzt(),i,p;if(!(dt>0))return;dt=Math.min(.1,dt);UHR+=dt;tQ-=dt;if(tQ<=0){tQ=1;abgleich();P.concat(JAG).forEach(function(p){if(p){aufraeumen(p);if(p.fehlt&&!(p.sperrT>UHR)){hole(p,[p.fehlt]);p.fehlt=null}}})}
 if(REGIE.takt)REGIE.takt(dt);var A=JAG.length?P.concat(JAG):P;if(!P[0]&&!P[1]&&!REGIE.aktiv)return;tLeib+=dt;if(tLeib>=.1){leiber(tLeib);tLeib=0}
 for(i=0;i<A.length;i++){p=A[i];if(!p||p.weg0)continue;
  if(p.fest&&p.staub.length&&UHR-p.tS>1)p.staub.length=0;
  if(p.ab){p.warte-=dt;if(p.warte<=0)try{var ab=p.ab,r=ab.next();if(p.ab===ab){if(r.done){p.ab=null;if(!p.verf&&!p.leihe)starte(p,leben(p))}else p.warte=r.value||0}}catch(e){fehl(e);if(p.jagd)ende(p.jagd);else if(!p.verf)weiter(p)}}
  if(p.sicht&&!p.drin&&!p.fest){if(p.W||p.v>0||p.rutsch>0||p.tat!=='ueben')laufe(p,dt)}ablegen(p)}
 var d=jetzt()-t0;M.n++;M.ms+=(d-M.ms)/Math.min(M.n,200);if(d>M.max)M.max=d}
// Lange nicht hingeschaut (Seite verborgen, unter Tage): nicht nachholen, einfach woanders weitermachen
function springe(){if(REGIE.sprung)REGIE.sprung();P.forEach(function(p){if(!p||p.leihe)return;heraus(p);var G=gute(),o=G[Math.floor(zf()*G.length)];if(!nacht(p)&&p.sicht){p.x=o[0];p.y=o[1]}else p.sicht=false;p.neu=0;weiter(p)})}
var LETZT=0;function schleife(ts){raf=0;if(HAND||!L4.laeuft()||!(P[0]||P[1]||REGIE.aktiv)){setTimeout(wecken,HAND?1000:500);return}var dt=(ts-LETZT)/1000;if(dt>.028){LETZT=ts;if(dt>6&&UHR>1)springe();try{schritt(dt)}catch(e){fehl(e)}}raf=root.requestAnimationFrame(schleife)}
function wecken(){if(raf)return;if(!HAND&&M.bereit&&L4.laeuft&&L4.laeuft()){if(!P[0]&&!P[1]){UHR+=.5;try{abgleich();if(REGIE.takt)REGIE.takt(0)}catch(e){fehl(e)}}if(P[0]||P[1]||REGIE.aktiv){raf=root.requestAnimationFrame(schleife);return}}setTimeout(wecken,1000)}

// ══════ Baukasten für TD5 ══════ zeige(nr, pid): Dieb sofort ins Bild, auch wenn er schon Bettruhe hat (Einstieg mitten in einer Szene)
function ablegenH(p,H){if(!p.b)return;H.forEach(function(h){var q=p.b.halt[h];if(!q)return;if(q.bild&&q.bild.close)q.bild.close();delete p.b.halt[h]});bytes()}
var REGIE={aktiv:false,ruhe:null,leg:ablegenH,takt:null,sprung:null,P:P,roh:roh,laufe:laufe,hole:hole,geh:geh,tat:setzeTat,tut:tut,weg:weg,route:route,linie:linie,frei:frei,imBild:imBild,nacht:nacht,koerper:function(){return LEIB},uhr:function(){return UHR},wege:function(){return Object.keys(WEGE)},
 leerDort:function(x,y,p){return leer(x,y,p||{fig:null})},zeige:function(nr,pid){var p=P[nr];if(p&&p.pid!==pid)return null;if(!p){p=P[nr]=neuerDieb(nr,{pid:pid});ST++}p.neu=0;p.halte=1;return p}};
function lage(nr){var p=P[nr];return p&&p.sicht?{x:Math.round(p.x),y:Math.round(p.y),tut:p.tut,griff:p.griff||null,versteck:p.drin?p.drin.id:null,li:p.li,v:Math.round(p.v)}:null}
function nimm(nr,griff){var p=P[nr];if(!p||!p.sicht||p.jagd)return false;heraus(p);p.leihe=true;p.griff=griff||0;p.W=null;p.da=true;p.v=0;p.gang='gehen';p.fliegend=0;p.nahe=0;starte(p,null);setzeTat(p,'stehen');p.tut='geliehen';return true}
// figur: L4-Figur (bewegt sich selbst) oder null = anhalten
function folge(nr,figur){var p=P[nr];if(!nimm(nr,p&&p.griff))return false;if(!figur)return true;var id=figur.id,b=LM.get(id)||{id:id,f:figur,x:figur.x,y:figur.y==null?figur.fy:figur.y,vx:0,vy:0};b.f=figur;hole(p,['schleichen']);tut(p,'folgen');starte(p,hinterher(p,b,1e9));return true}
root.L4DIEBE=Object.assign(GEO,{lage:lage,folge:folge,renne:renne,frei:function(nr){var p=P[nr];if(!p||!p.leihe)return false;if(p.jagd)ende(p.jagd);else weiter(p);return true},figur:function(nr){return P[nr]?P[nr].fig:null},nimm:nimm,
 regie:REGIE,
 // für leute.js: Wer hier zu sehen ist, fehlt im Hof; wer entlassen wurde, geht dort weiter, wo er zuletzt stand
 zeigt:function(pid){return !!(P[0]&&P[0].pid===pid||P[1]&&P[1].pid===pid)},stempel:function(){return ST},uebergabe:function(pid){var u=UEBER[pid];delete UEBER[pid];return u&&jetzt()-u.t<4000?u:null},
 bild:function(nr){return P[nr]&&P[nr].b},hole:function(nr,H){return P[nr]?hole(P[nr],H):Promise.resolve()},mess:M,texte:function(){return TX},
 // für Werkzeuge und Tests
 probe:function(L,o){PROBE=L?Object.assign({leute:L},o||{}):null;tQ=0;if(L&&M.bereit)abgleich()},hand:function(an){HAND=!!an},schritt:schritt,stunde:function(h){PROBE=PROBE||{};PROBE.stunde=h},drill:function(t){drillT=t},_:{P:P,JAG:JAG,LEIB:function(){return LEIB},route:route,frei:frei,zu:zu,linie:linie,netz:netz,gute:gute,uhr:function(){return UHR},starte:function(nr,n){var p=P[nr],A={bummeln:bummeln,beobachten:beobachten,folgen:folgen,ueben:ueben,schreck:schreck,heim:heim};starte(p,(function*(){yield* A[n](p);yield* leben(p)})())},springe:springe}});
root.L4DIEBE.bereit=Promise.all([root.fetch(BASIS+'../sprache/diebe-en.json'+(VS?'?v='+VS:'')).then(function(r){if(!r.ok)throw Error('diebe-en.json '+r.status);return r.json()}),root.L4FUND.bereit]).then(function(r){TX=r[0].td4;if(!r[1])throw Error('Fundbüro fehlt');M.bereit=true;setTimeout(wecken,0);return true}).catch(function(e){fehl(e);return false});
})(typeof self!=='undefined'?self:this);
