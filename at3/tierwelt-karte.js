// WAS DIE DATEI TUT: Tiere in der Welt auf der Karte und in First Person (AT3 Schritt T2, 07.12.2026). Hauptkern-Seite des Tierkerns (tierwelt-kern.js):
// startet ihn beim ersten Wildtier, reicht Erde und Tierliste (wildsicht.js) weiter, schickt höchstens 5× je Sekunde den Blick (sichtbares Rechteck in Feldern,
// Weltuhr, Personen in der Nähe, Spieler in First Person) und zeichnet die Tiere gleitend zwischen zwei Lagen (wie die Rehe aus G8), mit Richtung und Pose.
// Bilder (Regel 6, nur vorhandene): Kartei-Objekte aus daten/tierwelt.json „bild“ im Stil von ST6: Stand in 4 Richtungen, 2 Schrittbilder (vorn/hinten,
// für die linken Richtungen gespiegelt), „-grasen“ und „-liegen“ in 4 Richtungen (Reh: tier-reh; Stiere der Probe: stier-lidia-bull, stier-brahman-ox).
// Fehlt ein Bild, ein Ersatzbild je Art und Pose aus der Palette (Kopf in Blickrichtung wie tierschau.js kBild, Grasen mit gesenktem Kopf, Liegen flach),
// einmal vorgezeichnet; dasselbe als Farbnummern für First Person. Gezeichnet wird nur, was im Bild ist; beim Zoomen keine neue Arbeit (Regel 20).
// Kerne: Verhalten nur im Tierkern; hier nur Nachrichten, Gleiten und Zeichnen (Regel 13). Ohne Tierkern stehen die Tiere still wie in T1b.
// Tierprobe (Master-Editor, Prüfen & Kosten): ?nosave&tierprobe=N stellt N gedachte Tiere (Herden der echten Arten und Stiere mit ST6-Bildern) um den Blick
// und misst Zeichenzeit und Rechenzeit (AT3SPIEL.tierprobe). Notausschalter ?t2=0: weltkarte.js lädt die Datei nicht, alles wie T1b.
// NK14b1 (29.12.2026): reicht die gesperrten Felder (Weltkern, tiersperre.js) und die festen Dinge der Karte an den Tierkern weiter und zeigt, was er daraus macht: Tiere, deren Platz in einem Gebäude oder Ort läge,
// stehen auf dem nächsten freien Feld (OV aus „heim“), bis die Sperrkarte da ist, erscheint keines. Dazu die Bahn der Meute (meute(), von weltkarte.js gefragt) und Rehe der Jagdkette, die außen herum laufen (reh()).
// Hier wird nur nachgeschlagen, gerechnet wird im Tierkern. Notausschalter ?nk14b=0: alles wie vorher.
(function(root){
'use strict';
var NB_AUS=/[?&]nk14b1?=0/.test(root.location&&root.location.search||''), OV=null, SPERRE=null, FEST=null, MEU=null, BAHN=new Map(), RL=new Map();
var O=null, K=null, TWJ=null, WART=[], PRO=[], LISTE=[], WILD=[], PROBE=[], LG=new Map(), lgT=0, lgDt=200, frage=0, offen=0, tm=0, BLICK=null, FPP=null, fpT=0;
var BILD={}, ERS={}, NB={}, M={kern:false,aktiv:0,us:0,schritte:0,sprung:0,stuecke:0,malMs:0,maxMalMs:0,sicht:0,geht:0,fehler:null,lagen:0}, MAL=[];
var SCHRITT_W=.35, TAKT=200, FOLGE=[0,1,0,2];
var GR={reh:[13,10,'#9a6a3c'],wildschwein:[14,10,'#4a3a2c'],hase:[9,7,'#b8a282'],wolf:[14,10,'#8d8a84'],baer:[19,15,'#5a3c24'],hund:[12,9,'#9a7a54'],loewe:[22,13,'#b08a50'],rind:[20,13,'#4a3020'],zebu:[20,13,'#a89880']};   // wie weltkarte.js/tierschau.js (Vorschlag)
function artId(i){return i<WART.length?WART[i]:PRO[i-WART.length]}
function artNr(id){var i=WART.indexOf(id);if(i>=0)return i;i=PRO.indexOf(id);return i>=0?WART.length+i:-1}

// ── Bilder ──
function pal(){var S=O.S;return S.PALETTEN[S.PALETTE].farben.map(function(f){return S.farbe(f)})}
function naechst(P,hex){var w=[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)],bi=0,bd=1e9;
 for(var i=0;i<P.length;i++){var c=P[i],d=(c[0]-w[0])*(c[0]-w[0])+(c[1]-w[1])*(c[1]-w[1])+(c[2]-w[2])*(c[2]-w[2]);if(d<bd){bd=d;bi=i}}return bi}
function dunkler(P,i,f){var c=P[i];return naechst(P,'#'+c.map(function(x){return('0'+Math.round(x*f).toString(16)).slice(-2)}).join(''))}
// Ersatzbild als Farbnummern (255 = durchsichtig): Rumpf als Ellipse mit Rand, Kopf vorn (links/rechts), Pose 0 stehen, 3 grasen (Kopf unten), 4 liegen (flach)
function ersatzNr(art,pose,links){var k=art+':'+pose+(links?'l':'r');if(NB[k])return NB[k];var g0=GR[art]||[10,8,'#6e6258'],P=pal(),bi=naechst(P,g0[2]),rand=dunkler(P,bi,.45),dunk=dunkler(P,bi,.75);
 var w=g0[0],h=pose===4?Math.max(5,Math.round(g0[1]*.65)):g0[1],px=new Uint8Array(w*h).fill(255);
 function ell(cx,cy,rx,ry,c){for(var y=0;y<h;y++)for(var x=0;x<w;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry;if(u*u+v*v<=1)px[y*w+x]=c}}
 function box(x0,y0,bw,bh,c){for(var y=y0;y<y0+bh;y++)for(var x=x0;x<x0+bw;x++)if(x>=0&&y>=0&&x<w&&y<h)px[y*w+x]=c}
 var top=pose===4?1:2;ell(w/2,(h+top)/2,w/2,(h-top)/2,rand);ell(w/2,(h+top)/2,w/2-1,(h-top)/2-1,dunk);ell(w/2,(h+top)/2-1,w/2-2,Math.max(1,(h-top)/2-2),bi);
 var kx=links?1:w-4,ky=pose===3?h-4:pose===4?1:0;box(kx,ky,3,3,rand);box(kx+(links?0:1),ky,2,2,dunk);            // Kopf in Blickrichtung, beim Grasen unten
 if(art==='rind'||art==='zebu'){var hc=naechst(P,'#e8dcc0');box(links?0:w-1,ky,1,1,hc);box(links?3:w-4,ky,1,1,hc)}
 return NB[k]={w:w,h:h,ax:Math.floor(w/2),ay:h-1,px:px,k:'tw'+k}}
function nrCanvas(nb){var P=pal(),c=document.createElement('canvas');c.width=nb.w;c.height=nb.h;var q=c.getContext('2d'),im=q.createImageData(nb.w,nb.h),D=im.data;
 for(var i=0;i<nb.px.length;i++){var v=nb.px[i];if(v===255)continue;var f=P[v];D[i*4]=f[0];D[i*4+1]=f[1];D[i*4+2]=f[2];D[i*4+3]=255}q.putImageData(im,0,0);return c}
function ersatz(art,pose,links){var k=art+':'+pose+(links?'l':'r');if(ERS[k])return ERS[k];var nb=ersatzNr(art,pose,links),c=nrCanvas(nb);
 return ERS[k]={c:c,p:O.punkt(c),w:nb.w,h:nb.h,ax:nb.ax,ay:nb.ay,ersatz:true}}
function bildVon(b){var c=O.S.zuCanvas(b,O.S.PALETTE);return{c:c,p:O.punkt(c),w:b.w,h:b.h,ax:b.ax,ay:b.ay}}
// Kartei-Bilder einer Art: {stand:[4], schritt:[[4],[4]], grasen:[4]|null, liegen:[4]|null, ids}
var BOB=null;
function bilder(art){if(BOB!==O.objekte()){BOB=O.objekte();BILD={}}if(BILD[art]!==undefined)return BILD[art];var q=TWJ&&((TWJ.arten[art])||(TWJ.probe&&TWJ.probe.arten[art])),b=q&&q.bild||{},ob=O.objekte(),S=O.S;
 function vier(id){var o=id&&ob[id];if(!o||!o.bild)return null;var R=[];for(var r=0;r<4;r++){var x=S.richtungsBild(o,r)||o.bild;R.push(bildVon(x))}return R}
 var st=vier(b.stand);if(!st)return BILD[art]=null;var o=ob[b.stand],sch=null,P=o.fp&&o.fp.posen;
 if(P&&P.length>=2&&!(o.fp.posen.some(function(e){return !e||!e.vorn||!e.hinten}))){sch=P.slice(0,2).map(function(e){return[bildVon(e.vorn),bildVon(S.spiegelBild(e.vorn)),bildVon(e.hinten),bildVon(S.spiegelBild(e.hinten))]})}
 return BILD[art]={stand:st,schritt:sch,grasen:vier(b.grasen),liegen:vier(b.liegen),ids:b}}
// L3b3: vorgezeichnetes Blatt der Art von außen (weltkarte.js wildBlatt, Löwe: 0/1 Leittier rechts/links, 2/3 übrige), Liegen flacher gezeichnet (wie tierschau.js)
function blatt(t,art,pose,links){var V=O.blatt&&O.blatt(art);if(!V||!V.length)return null;var b=V[(t&&t.leit||V.length<3?0:2)+(links?1:0)]||V[0];
 if(pose!==4)return b;var k=art+(t&&t.leit?'L':'u')+(links?'l':'r');if(FLACH[k]&&FLACH[k].q===b)return FLACH[k].b;var h=Math.max(1,Math.round(b.h*.7)),c=document.createElement('canvas');c.width=b.w;c.height=h;var q=c.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(b.c,0,0,b.w,h);
 FLACH[k]={q:b,b:{c:c,p:O.punkt(c),w:b.w,h:h,ax:b.ax,ay:h-1}};return FLACH[k].b}
var FLACH={};
// L3b: dasselbe Blatt als Farbnummern für First Person (1:1 wie Kartei-Bilder, Maßstab Reh), Liegen 0,7 flacher; je Art/Leittier/Richtung/Pose einmal gebaut und gemerkt
var FPB={};
function fpBlatt(t,art,pose,links){var V=O.blatt&&O.blatt(art);if(!V||!V.length)return null;var b=V[(t&&t.leit||V.length<3?0:2)+(links?1:0)]||V[0];if(!b||!b.p64)return null;
 var fl=pose===4,k=art+(t&&t.leit?'L':'u')+(links?'l':'r')+(fl?'4':'0');if(FPB[k]&&FPB[k].q===b)return FPB[k].nb;
 var t0=performance.now(),w=b.w,h=fl?Math.max(1,Math.round(b.h*.7)):b.h,px=new Uint8Array(w*h);
 for(var y=0;y<h;y++){var sy=fl?Math.min(b.h-1,Math.floor((y+.5)*b.h/h)):y;for(var x=0;x<w;x++){var v=b.p64[sy*w+x];px[y*w+x]=v==null||v>=64?255:v}}
 var nb={w:w,h:h,ax:b.ax,ay:fl?h-1:b.ay,px:px,k:'twb'+k,blatt:true};FPB[k]={q:b,nb:nb};M.fpBlatt=(M.fpBlatt|0)+1;M.fpBlattMs=(M.fpBlattMs||0)+performance.now()-t0;return nb}
function bild(t,art,pose,dir,weg){var B=bilder(art),links=dir===1||dir===3;
 if(!B){var bl=blatt(t,art,pose,links);if(bl)return bl;var e=ersatz(art,pose===3||pose===4?pose:0,links);return e}
 if((pose===1||pose===2)&&B.schritt){var f=FOLGE[Math.floor(weg/SCHRITT_W)&3];if(f)return B.schritt[f-1][dir]}
 if(pose===3&&B.grasen)return B.grasen[dir];if(pose===4&&B.liegen)return B.liegen[dir];return B.stand[dir]}

// ── Tierkern ──
function kernStart(){if(K||K===false)return;try{K=new Worker(O.BASIS+'tierwelt-kern.js?v='+O.V);K.onmessage=antwort;
  K.onerror=function(e){if(e&&e.preventDefault)e.preventDefault();M.fehler='kern';try{K.terminate()}catch(x){}K=false;M.kern=false};M.kern=true}catch(x){K=false;M.kern=false}}
function antwort(e){var d=e.data;if(d.art==='fehler'){M.fehler=d.text;return}
 if(d.art==='heim'){if(!d.da)return;var H=new Map(),hb=d.buf;for(var h=0;h<hb[0];h++)H.set(hb[1+h*3],hb[2+h*3]<0?null:[hb[2+h*3],hb[3+h*3]]);OV=H;M.umgesetzt=H.size;gaeste(d.gaeste||[]);O.plan();O.neu();return}
 if(d.art==='bahn'){BAHN=new Map();d.L.forEach(function(b){if(b.b)BAHN.set(b.q,b.b);M.bahnMs=b.ms});O.plan();O.neu();return}if(d.art!=='lagen')return;offen=0;var t=performance.now(),a=d.buf,n=a[0]|0,neu=new Map();
 if(lgT){var dt=t-lgT;if(dt>20&&dt<1500)lgDt=lgDt*.7+dt*.3}
 rehNeu(d.reh,t);M.wege=d.wege;M.kernMs=d.ms;var zw=d.zw,zn=zw?d.zwN:0;
 for(var i=0;i<n;i++){var o=1+i*7,id=a[o],e2=LG.get(id),x=a[o+1],y=a[o+2],w=a[o+5];if(e2){var L=lage(e2,t);e2.x0=L[0];e2.y0=L[1];e2.w0=L[2]}else e2={x0:x,y0:y,w0:w,zw:null};e2.zw=zn?zw.subarray(i*zn*2,(i+1)*zn*2):null;
  e2.x1=x;e2.y1=y;e2.w1=w;e2.dir=a[o+3]|0;e2.pose=a[o+4]|0;e2.z=a[o+6]|0;neu.set(id,e2)}
 LG=neu;lgT=t;M.aktiv=n;M.us=d.us;M.schritte=d.schritte;M.sprung=d.sprung;M.stuecke=d.stuecke;M.stUs=d.stUs;M.lagen++;O.plan()}
// Köter und Bullen auf den Straßen eines Orts (Tierkern): kommen zur Liste dazu, sobald der Weltkern bestätigt, dass es das Tier noch gibt (nicht erlegt, nicht gefangen)
var GAESTE=[], GOK=new Map();
function gaeste(L){if(!L.length&&!GAESTE.length)return;var N=L.map(function(g){var a=GAESTE.find(function(e){return e.id===g.id});return a||{id:g.id,x:g.x,y:g.y,art:g.a,hp:100,leit:false,gast:true,dir:0,sx:-1e9,sy:0}});GAESTE=N;liste();
 N.forEach(function(e){if(GOK.has(e.id))return;GOK.set(e.id,false);var KE=root.AT3SPIEL&&root.AT3SPIEL.kern&&root.AT3SPIEL.kern();if(!KE||!KE.tierProfil)return;KE.tierProfil(e.id).then(function(p){if(p&&(p.zustand===0||p.zustand===3)){GOK.set(e.id,true);e.hp=p.hp;liste();O.plan();O.neu()}})})}
// Rehe der Jagdkette, die der Tierkern um ein Gebäude führt: reh(id, t) → [x, y, läuft, Richtung] oder null
function rehNeu(b,t){if(!b){if(RL.size)RL.clear();return}var N=new Map();for(var i=0;i<b[0];i++){var o=1+i*5,e=RL.get(b[o]),x=b[o+1],y=b[o+2];if(e){var L=lage(e,t);e.x0=L[0];e.y0=L[1]}else e={x0:x,y0:y,w0:0,w1:0,zw:null};e.x1=x;e.y1=y;e.dir=b[o+3];N.set(b[o],e)}RL=N}
function reh(id,t){var e=RL.size?RL.get(id):null;if(!e)return null;var L=lage(e,t);return[L[0],L[1],L[3],e.dir]}
function lage(e,t){var f=lgDt>0?(t-lgT)/lgDt:1;if(f>1)f=1;if(f<0)f=0;
 if(e.zw&&f<1){var n=e.zw.length/2,g=f*(n+1),k=Math.floor(g),u=g-k,ax=k?e.x1+e.zw[k*2-2]:e.x0,ay=k?e.y1+e.zw[k*2-1]:e.y0,bx=k<n?e.x1+e.zw[k*2]:e.x1,by=k<n?e.y1+e.zw[k*2+1]:e.y1;return[ax+(bx-ax)*u,ay+(by-ay)*u,e.w0+(e.w1-e.w0)*f,true]}      // schnelles Spiel: über die Zwischenlagen
 return[e.x0+(e.x1-e.x0)*f,e.y0+(e.y1-e.y0)*f,e.w0+(e.w1-e.w0)*f,f<1&&(e.x1!==e.x0||e.y1!==e.y0)]}
function liste(){LISTE=PROBE.length?WILD.concat(PROBE):WILD;var g=GAESTE.filter(function(e){return GOK.get(e.id)});if(g.length)LISTE=LISTE.concat(g)}
function wildBuf(){var L=LISTE.filter(function(e){return !e.gast}),b=new Float64Array(1+L.length*6);b[0]=L.length;for(var i=0;i<L.length;i++){var e=L[i],o=1+i*6;b[o]=e.id;b[o+1]=Math.floor(e.x);b[o+2]=Math.floor(e.y);b[o+3]=e.art;b[o+4]=e.hp||100;b[o+5]=e.leit?1:0}return b}
function wildSenden(){if(!K)return;var b=wildBuf();K.postMessage({art:'wild',buf:b},[b.buffer])}
function rechteck(){var R=null;function dazu(x0,y0,x1,y1){if(!R)R={x0:x0,y0:y0,x1:x1,y1:y1};else{R.x0=Math.min(R.x0,x0);R.y0=Math.min(R.y0,y0);R.x1=Math.max(R.x1,x1);R.y1=Math.max(R.y1,y1)}}
 var j=performance.now();if(BLICK&&j-BLICK.t<1500){var c=BLICK,du=c.W*c.Z/64,dv=c.H*c.Z/32,h=(du+dv)/2+2;dazu(c.x-h,c.y-h,c.x+h,c.y+h)}
 if(FPP&&j-fpT<1500)dazu(FPP.x-FPP.r,FPP.y-FPP.r,FPP.x+FPP.r,FPP.y+FPP.r);return R}
function takt(){tm=0;var RE=O&&O.rehe&&!NB_AUS?O.rehe():null;if(!O||!K||(!LISTE.length&&!RE&&!ORTE)||document.hidden)return;var R=rechteck();if(!R)return;if(offen&&performance.now()-offen<2000)return;
 var st=[];try{(O.stoerer()||[]).forEach(function(s){if(s.x>R.x0-8&&s.x<R.x1+8&&s.y>R.y0-8&&s.y<R.y1+8&&st.length<64)st.push(s)})}catch(x){}
 if(FPP&&performance.now()-fpT<1500)st.push({x:FPP.x,y:FPP.y,a:-1});
 offen=performance.now();K.postMessage({art:'blick',n:++frage,b:R,st:st,tick:Math.floor(O.tick()),rehe:RE});}
function wecken(){if(!tm)tm=setTimeout(takt,TAKT)}

// ── Schnittstelle für weltkarte.js ──
function welt(d){kernStart();OV=null;GAESTE=[];GOK.clear();liste();BAHN.clear();RL.clear();if(K)K.postMessage({art:'welt',gen:d.gen,seed:d.seed,buf:d.buf,aus:NB_AUS},[d.buf.buffer]);LG.clear();WG_=d.gen;if(FEST)fest(FEST);if(MEU)meute(MEU);if(SPERRE)sperre(SPERRE)}
var WG_=-1, ORTE=false;
// NK14b1: gesperrte Felder aus dem Weltkern (Puffer wandern weiter), feste Dinge der Karte [[x, y, Breite, Tiefe]], Züge der Meute [{q, x0, y0, x, y}]
function sperre(d){if(NB_AUS)return;ORTE=d.buf.length>0;if(ORTE)wecken();SPERRE=d;if(!K||d.gen!==WG_)return;SPERRE=null;K.postMessage({art:'sperre',gen:d.gen,keys:d.keys,buf:d.buf},[d.keys.buffer,d.buf.buffer])}
function fest(L){if(NB_AUS)return;FEST=L;if(K&&WG_>=0)K.postMessage({art:'fest',L:L})}
function meute(L){if(NB_AUS)return;MEU=L;BAHN.forEach(function(b,q){if(!L.some(function(t){return t.q===q}))BAHN.delete(q)});if(K&&WG_>=0)K.postMessage({art:'meute',L:L})}
// Punkt der Bahn beim Fortschritt s (Felder auf der Luftlinie): [x, y, eng] oder null (Linie frei, wie immer)
function bahn(q,s,aus){var b=BAHN.size?BAHN.get(q):null;if(!b)return null;var p=b.p,n=p.length;if(s<p[0]||s>p[n-4])return null;for(var i=4;i<n;i+=4)if(s<=p[i]){var a=i-4,d=p[i]-p[a],f=d>1e-6?(s-p[a])/d:1;if(p[a+3]===0&&p[i+3]===0)return null;aus[0]=p[a+1]+(p[i+1]-p[a+1])*f;aus[1]=p[a+2]+(p[i+2]-p[a+2])*f;aus[2]=p[a+3]+(p[i+3]-p[a+3])*f;return aus}return null}
function bahnLang(q){var b=BAHN.size?BAHN.get(q):null;return b?b.D:0}
// Wo steht ein Tier, das der Tierkern gerade nicht bewegt? null = zurzeit nicht zu zeigen (Sperrkarte unterwegs)
function platz(e){if(NB_AUS||!K||M.fehler)return e.heim=null,e;if(!OV)return null;var o=OV.get(e.id);if(o===undefined)return e;if(!o)return null;if(e.heim!==o){e.heim=o;e.platz={x:o[0],y:o[1]}}return e.platz}
function wild(L,arten){WILD=L;if(arten)WART=arten;liste();kernStart();wildSenden();wecken()}
// zeichnen (weltkarte.js je Bild, statt wildMalen): true = ein Tier im Bild bewegt sich (weiterzeichnen)
function malen(A,CX,CY,Z,W,H){var t0=performance.now(),cam=A.cam(),n=0,nk=0,geht=false;BLICK={x:cam.x,y:cam.y,Z:Z,W:W,H:H,t:t0};MAL.length=0;
 for(var i=0;i<LISTE.length;i++){var e=LISTE[i],g=LG.get(e.id),x,y,w=0,dir=e.dir||0,pose=0,mv=false;
  if(g){var L=lage(g,t0);x=L[0];y=L[1];w=L[2];mv=L[3];dir=g.dir;pose=g.pose}else{var P0=platz(e);if(!P0){e.sx=-1e9;continue}x=P0.x;y=P0.y}
  e.wx=x;e.wy=y;x+=Math.round((cam.x-x)/A.WX)*A.WX;e.sx=-1e9;
  var sx=((x-y)*32-CX)/Z+W/2;if(sx<-40||sx>W+40)continue;var h=A.hoeheBei(A.umX(Math.floor(x)),Math.floor(y));if(h==null)continue;
  var sy=((x+y)*16-h*8-CY)/Z+H/2;if(sy<-40||sy>H+48)continue;e.sx=sx;e.sy=sy;if(A.nk&&A.nk(e,x,y)){nk++;if(mv||e.nkP!==pose||e.nkD!==dir){e.nkP=pose;e.nkD=dir;A.neu()}continue}if(mv)geht=true;      // NK14: zeigt gk/nah/tiere.js
  MAL.push({e:e,x:x,y:y,sx:sx,sy:sy,dir:dir,pose:mv?(pose||1):pose===1||pose===2?0:pose,w:w})}
 MAL.sort(function(p,q){return(p.x+p.y)-(q.x+q.y)});
 for(i=0;i<MAL.length;i++){var m=MAL[i],art=artId(m.e.art),B=bild(m.e,art,m.pose,m.dir,m.w),vd=A.verdeckt(m.x,m.y,B.ay),hop=B.ersatz&&(m.pose===1||m.pose===2)&&(Math.floor(m.w/SCHRITT_W)&1)?1:0;
  m.e.ersatz=!!B.ersatz;A.g.drawImage(vd?B.p:B.c,Math.round(m.sx-B.ax/Z),Math.round(m.sy-B.ay/Z-hop),Math.max(1,Math.round(B.w/Z)),Math.max(1,Math.round(B.h/Z)));n++}
 M.sicht=n+nk;M.geht=geht?1:0;M.malMs=performance.now()-t0;if(M.malMs>M.maxMalMs)M.maxMalMs=M.malMs;if(PR)PR.mal.push(M.malMs);wecken();return geht}
// NK14: dieselben Tiere mit derselben Lage, Pose und demselben Bild für die neue Nahansicht (gk/nah/tiere.js, S = sicht aus gk/nah/dinge.js). zeig(e,x,y,Bild,Sprung,geht) statt drawImage; verdeckt wird dort
function nah(S,t,zeig){var cam=O.cam(),z=S.z;BLICK={x:cam.x,y:cam.y,Z:1/z,W:S.b,H:S.h,t:t};
 for(var i=0;i<LISTE.length;i++){var e=LISTE[i],g=LG.get(e.id),x,y,w=0,dir=e.dir||0,pose=0,mv=false;if(g){var L=lage(g,t);x=L[0];y=L[1];w=L[2];mv=L[3];dir=g.dir;pose=g.pose}else{var P0=platz(e);if(!P0){e.sx=-1e9;continue}x=P0.x;y=P0.y}
  e.wx=x;e.wy=y;x=O.um(x);e.sx=-1e9;var sx=((x-y)*32-S.u)*z+S.ox,sy=((x+y)*16-S.v)*z+S.oy;if(sx<-120||sx>S.b+120||sy<-120||sy>S.h+120||O.hoeheBei(O.umX(Math.floor(x)),Math.floor(y))==null)continue;e.sx=sx;e.sy=sy;if(!O.nk(e,x,y))continue;
  pose=mv?(pose||1):pose===1||pose===2?0:pose;var B=bild(e,artId(e.art),pose,dir,w);e.ersatz=!!B.ersatz;zeig(e,x,y,B,B.ersatz&&(pose===1||pose===2)&&(Math.floor(w/SCHRITT_W)&1)?1:0,mv)}wecken()}
// First Person (weltkarte.js bewegte): Tiere als bewegte Objekte, Lage wie auf der Karte; Kartei-Bild mit Pose (Grasen, Liegen als eigenes Objekt), sonst Ersatz als Farbnummern
function fp(L,opt){if(opt&&opt.fp){FPP={x:opt.fp.x,y:opt.fp.y,r:opt.fp.r||28};fpT=performance.now();wecken()}var t=performance.now();
 for(var i=0;i<LISTE.length;i++){var e=LISTE[i],g=LG.get(e.id),x=e.x,y=e.y,dir=e.dir||0,pose=0,mv=false;if(g){var q=lage(g,t);x=q[0];y=q[1];dir=g.dir;pose=g.pose;mv=q[3]}
  if(FPP&&(Math.abs(x-FPP.x)>FPP.r+4||Math.abs(y-FPP.y)>FPP.r+4))continue;var art=artId(e.art),B=bilder(art),ob=B?(pose===3&&B.grasen?B.ids.grasen:pose===4&&B.liegen?B.ids.liegen:B.ids.stand):null;
  var k={wild:e.id,art:art};if(ob)L.push({art:ob,id:'w'+e.id,x:x,y:y,dir:dir,geht:mv,typ:'tier',karte:k});
  else{var lk=dir===1||dir===3,nb=fpBlatt(e,art,pose,lk);e.fpErsatz=!nb;      // L3b: vorgezeichnetes Blatt (Löwe, T4-Arten) vor dem Ersatzbild
   L.push({art:'tier',id:'w'+e.id,x:x,y:y,dir:dir,geht:mv,typ:'tier',nb:nb||ersatzNr(art,pose===3||pose===4?pose:0,lk),karte:k})}}
 return L}

// ── Tierprobe (nur ?nosave&tierprobe=N): N gedachte Tiere in Herden um den Blick, 20 s, danach Messwerte ──
var PR=null;
function probe(n){var c=O.cam(),A=WART.concat(PRO).filter(function(x){return x.charAt(0)!=='_'}),k=0,g=0,R=[];PR={n:n,mal:[],t0:performance.now(),fertig:false};
 while(R.length<n){var ai=k%A.length,art=A[ai],q=(TWJ.arten[art]||TWJ.probe.arten[art]||{}),hd=q.herde||[2,5],z=hd[0]+(g*7)%(hd[1]-hd[0]+1),wi=g*2.399,ri=6+(g%9)*3,
   gx=Math.floor(c.x+Math.cos(wi)*ri),gy=Math.floor(c.y+Math.sin(wi)*ri),leit=!!q.leittier||art==='wolf'||art==='hund'||art==='wildschwein';
  for(var m=0;m<z&&R.length<n;m++){var id=(((46080000+g)*16)*32+m)*64+artNr(art);R.push({id:id,x:gx+.5+(m%3)-1,y:gy+.5+Math.floor(m/3)%3-1,art:artNr(art),hp:100,leit:leit&&m===0,dir:m&3,sx:-1e9,sy:0})}
  g++;k++}
 PROBE=R;liste();wildSenden();wecken();O.plan();
 setTimeout(function(){var L=PR.mal.slice().sort(function(a,b){return a-b}),p95=L.length?L[Math.min(L.length-1,Math.floor(L.length*.95))]:null;
  PR.fertig=true;PR.ergebnis={tiere:n,aktiv:M.aktiv,sichtbar:M.sicht,bilder:L.length,malP95:p95,kernUs:M.us,schritte:M.schritte,sprung:M.sprung,stuecke:M.stuecke,stueckUs:M.stUs,kern:M.kern};
  if(root.AT3SPIEL)root.AT3SPIEL.tierprobe=PR.ergebnis;var el=document.getElementById('weltInfo');
  if(el)el.textContent='Beast probe: '+n+' beasts, '+M.aktiv+' awake, '+M.sicht+' in view · draw p95 '+(p95==null?'–':p95.toFixed(2))+' ms · beast core '+(M.us/1000).toFixed(2)+' ms per beat. They did not notice being measured.'},20000)}

// T4: Tierkatalog (tierkatalog.js) mischt seine Arten in tierwelt.json, wie im Tierkern; ohne ihn (oder ?t4=0) wie vorher
function katalog(){if(/[?&]t4=0/.test(location.search))return Promise.resolve(null);return new Promise(function(ok){if(root.AT3TIERKAT)return ok(root.AT3TIERKAT);var s=document.createElement('script');
 s.src=O.BASIS+'tierkatalog.js?v='+O.V;s.onload=function(){ok(root.AT3TIERKAT||null)};s.onerror=function(){ok(null)};document.head.appendChild(s)}).then(function(K){if(!K)return null;
 return fetch(O.BASIS+'daten/tierkatalog.json?v='+O.V).then(function(r){return r.json()}).then(function(k){K.setzeKatalog(k);return K})}).catch(function(){return null})}
function start(o){O=o;var u=O.BASIS+'daten/tierwelt.json?v='+O.V;return Promise.all([fetch(u).then(function(r){return r.json()}),katalog()]).then(function(x){var j=x[0];if(x[1])try{j=x[1].mischeWelt(j)}catch(e){console.warn('T4',e)}TWJ=j;PRO=Object.keys((j.probe&&j.probe.arten)||{});
  var m=/[?&]nosave\b/.test(location.search)&&/[?&]tierprobe(?:=(\d+))?/.exec(location.search);if(m)setTimeout(function(){probe(Math.min(4096,+(m[1]||400)))},1500);return TW})}
var TW={start:start,welt:welt,wild:wild,malen:malen,wecken:wecken,nah:nah,sperre:sperre,fest:fest,meute:meute,bahn:bahn,bahnLang:bahnLang,reh:reh,umgesetzt:function(){return OV},fp:fp,mess:M,lagen:function(){return LG},probe:function(n){probe(n)},bild:function(art,pose,dir){return bild(null,art,pose,dir,0)},liste:function(){return LISTE}};
root.AT3TIERWELT=TW;
})(typeof window!=='undefined'?window:this);
