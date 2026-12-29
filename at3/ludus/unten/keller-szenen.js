// WAS DIE DATEI TUT: Untergrund-Trainingsgelände, Schritt UG6 (UNTERGRUND_FAHRPLAN.md): Pannen, Sprüche und der Drillmeister. self.L4KSZENEN, hängt an L4KELLER (UG1).
// · Szenen (SZ): kurze Auftritte mit Drehbuch (Generatoren, ein yield je Bild). Höchstens zwei laufen gleichzeitig und nie zwei in derselben Halle, jede ruht danach PAUSE Sekunden. Es fängt nur an, was im Bild ist.
//   Besetzt wird mit echten Gladiatoren: cand(halle) leiht, wer dort gerade verschnauft (nimm), seine Halle hält ihn so lange für abwesend, der Partner wartet; am Schluss steht er wieder an seinem Platz (gib).
//   An den Hallendateien ändert das nichts, gelesen und gesetzt werden nur die Stände, die sie schon anbieten (L4KGRUBE, L4KSCHUSS, L4KKRAFT, L4KBAHN).
// · Schichtwechsel: keller.js fragt haelt(); läuft eine Szene, wartet der Wechsel bis zu ihrem Ende und es beginnt keine neue. Kommt doch einer (Drillglocke aus UG7, Werkzeuge), bricht abbruch() alles sauber ab.
// · Sprüche: ein Tagesgedächtnis für alle Hallen (SAGT). Was an diesem Spieltag schon gesagt wurde, sagt niemand noch einmal, auch nicht die Sprüche aus UG3 und UG4 (KE.sage ist dafür umhüllt).
//   Sind alle Sprüche einer Szene verbraucht, läuft sie stumm.
// · Drillmeister: eine echte 1.0-Figur aus festen Werten (Kampfkern-Auftrag ludusbild). Er geht über das Wegnetz von Halle zu Halle, am liebsten dorthin, wo man hinsieht, und kommentiert.
// · Panne des Tages: AT3BERICHT.panne sucht Gladiator und Szene aus dem Trainingsplan des Tages. Dieselbe Rechnung läuft hier; ist er gerade dort, kommt diese Szene zuerst. Der Bericht erzählt sie am nächsten Morgen.
// · Kosten: je Darsteller ein drawImage, Dinge in kleinen Kästen, nichts bleibt stehen. Ganz herausgezoomt (unter GROB) beginnt keine Szene.
// · KM7: Szenen der Kellerband (keller-band-szenen.js, am Ende geladen) laufen auf derselben Bühne: bau = Bausteine für ihre Drehbücher. Spielt die Band oder redet sie im Bild, zählt sie als eine der zwei Szenen (bandZaehlt).
// Texte sprache/unten-keller-szenen-en.json. Notausschalter ?ug6=0 (auch ?ug=0).
(function(root){
'use strict';
var KE=root.L4KELLER,U=root.L4U,L4=root.L4,D=root.document;if(!KE||!U||!KE.malen)return;
if(/[?&](ug|ug1|ug6)=0\b/.test(root.location&&root.location.search||''))return;
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var Z=KE.malen,R=Z.R,hs=Z.hs,teile=KE.teile,O='#33220f',MASS=L4.MASS,P2=Math.PI/2,TX=null,K=null,uhr=0,DT=0,nr=0,fn=0;
var PAUSE=150,GROB=.5,MAX=2,ERSTE=5,HALLEN=['dummies','range','strength','pit','wall','course','beam','fists','benches'];
var HOLZ=['#6e4c2a','#94693b','#543a20','#b08a55'],STROH=Z.STROH;
function zf(){return hs(nr++,13,612)}      // nur fürs Bild, kein Spielzufall
function von(a,b){return a+(b-a)*zf()}
function wahl(l){return l[zf()*l.length|0]}
function klemm(x,a,b){return x<a?a:x>b?b:x}
function LU(){return root.L4LEUTE||null}
function wirf(b,a,x,y,boden,n,ri,st){if(teile.zahl()>38)n=Math.max(1,n>>1);teile.wirf({bereich:b,art:a,x:x,y:y,boden:boden,n:n,richtung:ri||0,staerke:st||.6})}

// ══════ Tagesgedächtnis der Sprüche ══════
var SAGT={tag:null,da:{}};
function tagJetzt(){var q=LU()&&LU().quelle?LU().quelle():null;return q?Math.floor(q.uhr/1440):0}
function gesagt(t){var d=tagJetzt();if(SAGT.tag!==d){SAGT.tag=d;SAGT.da={}}return !!SAGT.da[t]}
function merke(t){if(t){gesagt(t);SAGT.da[t]=1}}
// Ein Gespräch („erster|zweiter“), das heute noch nicht dran war, oder null
function nimmSpruch(l){var f=(l||[]).filter(function(z){return z.split('|').every(function(q){return !q||!gesagt(q)})});if(!f.length)return null;var z=wahl(f).split('|');z.forEach(merke);return z}
// Sprüche der Hallen: keiner zweimal am Tag, und keiner redet in eine Szene hinein
var sageAlt=KE.sage,HALL={x:0,y:0,bis:-9};
function inHalle(b,x,y){var r=KE.rect(b);return x>=r.x-10&&x<=r.x+r.w+10&&y>=r.y-KE.WAND&&y<=r.y+r.h+10}
KE.sage=function(x,y,text,s,wer){if(!text||gesagt(text)||LAUF.some(function(L){return inHalle(L.b,x,y)}))return;for(var i=0;i<BL.length;i++){var B=BL[i];if(uhr<B.bis&&Math.abs(B.mx-x)<170&&Math.abs(B.my-y)<80)return}merke(text);HALL.x=x;HALL.y=y;HALL.bis=uhr+(s||2.6);sageAlt(x,y,text,s,wer)};

// ══════ Sprechblasen (drei, wiederverwendet) ══════
// SPR4a: drei neue Blasen (L4U.ruf), der Zipfel hängt am Darsteller; Ausweichen macht der Baustein. Notausschalter ?spr4a=0
var BL=[],NEU=false;
function wo(s){return s.wo||(s.wo=function(){return s.f.aus?null:KE.scheitel(s.f.x,s.f.yy-s.hoch,s.rot,s.pf,s.sitz*13+(s.col===9&&!s.b?9:0))})}
function woFig(f){return f._wo||(f._wo=function(){return f.aus||f.x<-5000?null:{x:f.x,y:(f.yy!=null?f.yy:f.fy)-MASS}})}
function neuBlase(x,y,text,s,wer){var B=null,i;for(i=0;i<BL.length;i++)if(wer&&BL[i].wer===wer&&BL[i].bis>uhr)B=BL[i];if(!B)for(i=0;i<BL.length;i++)if(!B||BL[i].bis<B.bis)B=BL[i];if(!B)return 0;
 if(B.h)B.h.zu();B.h=U.ruf(wer||{x:x,y:y+8},text,{ms:s*1000});B.wer=wer||null;B.bis=uhr+s;B.mx=x;B.my=y;return s}
function blasenAn(){BL=[];NEU=!!(U.blaseNeu&&U.blaseNeu('spr4a'));if(NEU){for(var j=0;j<3;j++)BL.push({neu:true,h:null,wer:null,bis:-1,mx:0,my:0,rect:{x:-99,y:-99,w:0,h:0}});return}
 for(var i=0;i<3;i++)(function(i){var B={c:U.leinwand(316,92),bis:-1,von:0,mx:0,my:0,rect:{x:-99,y:-99,w:0,h:0}};B.l=K.leben({id:'ug6-blase-'+i,rect:B.rect,fps:4,ebene:'oben',male:function(g){var r=B.rect;if(r.w)g.drawImage(B.c,0,0,r.w*2,r.h*2,r.x,r.y,r.w,r.h)}});BL.push(B)})(i)}
function dauer(t){return klemm(1.5+t.length*.048,2.1,4.4)}
function blase(x,y,text,s,wer){if(!text||!K)return 0;s=s||dauer(text);if(NEU)return neuBlase(x,y,text,s,wer);var B=null,i;for(i=0;i<BL.length;i++)if(!B||BL[i].bis<B.bis)B=BL[i];if(!B)return 0;
 var S=2,g=B.c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,316,92);g.font=(9*S)+'px "AT3 Text",monospace';var z=Z.umbruch(g,text,140*S).slice(0,3),mx=0;z.forEach(function(q){mx=Math.max(mx,g.measureText(q).width)});
 var w=Math.min(157,Math.ceil(mx/S)+12),h=z.length*11+8,t=w>>1;g.scale(S,S);R(g,1,0,w-2,h,'#3a2616');R(g,0,1,w,h-2,'#3a2616');R(g,2,1,w-4,h-2,'#f3e2b8');R(g,1,2,w-2,h-4,'#f3e2b8');R(g,t-3,h-1,6,2,'#3a2616');R(g,t-2,h+1,4,2,'#3a2616');R(g,t-1,h+3,2,1,'#3a2616');R(g,t-2,h-2,4,2,'#f3e2b8');R(g,t-1,h,2,2,'#f3e2b8');
 g.setTransform(1,0,0,1,0,0);g.font=(9*S)+'px "AT3 Text",monospace';g.textBaseline='top';g.textAlign='left';g.fillStyle='#2a1a10';z.forEach(function(q,i){g.fillText(q,6*S,(4+i*11)*S)});
 var r=B.rect,a=K.welt(0,0),c=K.kamera(),b=K.welt(c.cw,c.ch),v;r.w=w;r.h=h+5;r.x=Math.round(klemm(x-t,Math.max(2,a.x+3),Math.max(a.x+3,b.x-w-3)));r.y=Math.max(2,Math.round(y-h-5));      // nie halb aus dem Bild
 for(v=0;v<4;v++){var hit=false;for(i=0;i<BL.length;i++){var q=BL[i];if(q===B||uhr>=q.bis)continue;if(r.x<q.rect.x+q.rect.w+2&&r.x+w+2>q.rect.x&&r.y<q.rect.y+q.rect.h+1&&r.y+r.h+1>q.rect.y){r.y=q.rect.y-r.h-1;hit=true}}
  if(uhr<HALL.bis&&Math.abs(HALL.x-x)<90&&r.y+r.h>HALL.y-32&&r.y<HALL.y){r.y=HALL.y-34-r.h;hit=true}if(!hit)break}
 if(r.y<2)r.y=2;B.bis=uhr+s;B.mx=x;B.my=y;B.l._fi=-1;return s}
function blasenTakt(){for(var i=0;i<BL.length;i++){var B=BL[i];if(B.rect.w&&uhr>=B.bis){B.rect.x=B.rect.y=-99;B.rect.w=B.rect.h=0}}}

// ══════ Darsteller ══════
// rot: im Uhrzeigersinn (P2 = liegt, Kopf rechts), pf: 0 kippt um die Füße, 1 um die Mitte; amKoerper(g) malt mit Ursprung an den Füßen und kippt mit
function figur(id,name,pid){var f=U.figur({id:'ug6-'+id+'-'+(fn++),name:name,bild:null,x:-9999,fy:-9999}),alt=f.male,
 s={id:pid,name:name,f:f,x:0,y:0,row:0,col:8,b:null,scol:0,hoch:0,sitz:0,sand:false,rot:0,pf:1,dx:0,vor:0,stern:0,zzz:false,lauf:0,amKoerper:null,deko:null,tief:0};
 if(pid!=null)f.pid=pid;f.yy=-9999;f.tw=12;f.th=MASS;
 f.male=function(g,t){if(f.aus)return;var b=f.b;if(!b||!b.bild){if(pid!=null){var q=f.fy;f.fy=f.yy-s.hoch;alt(g);f.fy=q}return}
  var k=b.k||1,w=b.cw,h=b.ch,sx=f.col*w,sy=f.row*h,x=f.x,y=f.yy-Math.round(s.hoch),sink=0;
  if(s.hoch>2&&!s.haengt)R(g,x-8,f.yy-1,17,3,'rgba(0,0,0,.25)');
  if(Math.abs(s.rot)>.015){var mi=s.pf*24,u=Math.min(1,Math.abs(s.rot)/P2);g.save();g.translate(x,y-mi+u*s.pf*15);g.rotate(s.rot);g.drawImage(b.bild,sx,sy,w,h,-b.ax*k,-b.ay*k+mi,w*k,h*k);if(s.amKoerper){g.translate(0,mi);s.amKoerper(g,t)}g.restore()}
  else{if(s.sitz>.05){var hu=Math.round(17/k),v=Math.round(hu*k*(s.sand?.8:.6)*s.sitz),o=Math.floor(b.ay)-hu;sink=v;g.drawImage(b.bild,sx,sy,w,o,x-b.ax*k,y-b.ay*k+v,w*k,o*k);g.drawImage(b.bild,sx,sy+o,w,h-o,x-b.ax*k,y-b.ay*k+o*k+v,w*k,(h-o)*k-v)}
   else if(s.tief>0){var sh=Math.floor((b.ay*k-s.tief)/k);if(sh>0)g.drawImage(b.bild,sx,sy,w,sh,x-b.ax*k,y-b.ay*k+s.tief,w*k,sh*k)}
   else g.drawImage(b.bild,sx,sy,w,h,x-b.ax*k,y-b.ay*k,w*k,h*k);
   if(s.amKoerper){g.save();g.translate(x,y+sink);s.amKoerper(g,t);g.restore()}}
  var ko=kopf(s),j,a;
  if(s.stern>0)for(j=0;j<3;j++){a=t*5+j*2.1;R(g,Math.round(ko[0]+Math.cos(a)*11),Math.round(ko[1]-4+Math.sin(a)*3),2,2,j?'#f0d878':'#fff6d0')}
  if(s.zzz)for(j=0;j<3;j++){a=(t*.5+j/3)%1;var zx=ko[0]+6+Math.round(a*9),zy=ko[1]-2-Math.round(a*14);R(g,zx,zy,3+j,1,'#e8e2d2');R(g,zx+1,zy+1,1,1,'#e8e2d2');R(g,zx,zy+2,3+j,1,'#e8e2d2')}
  if(s.deko)s.deko(g,x,y,t)};
 return s}
// Scheitel in Weltpunkten, auch wenn er liegt, sitzt oder kopfüber hängt
function kopf(s){var y=s.y-s.hoch;if(Math.abs(s.rot)>2.2)return[Math.round(s.x),Math.round(y-6)];if(Math.abs(s.rot)>.015){var mi=s.pf*24,u=Math.min(1,Math.abs(s.rot)/P2),h=50-mi;return[Math.round(s.x+s.dx+Math.sin(s.rot)*h),Math.round(y-mi+u*s.pf*15-Math.cos(s.rot)*h)]}return[Math.round(s.x+s.dx),Math.round(y-50+s.sitz*13+(s.col===9&&!s.b?9:0))]}
function zeig(s){var f=s.f,b=s.b&&s.b.bild?s.b:null;if(s.drill)b=b||DB;else if(!b)b=LU()&&LU().bild(s.id)||null;f.b=b;f.col=s.b&&b===s.b?s.scol:s.col;f.row=s.b&&b===s.b?0:s.row;f.x=Math.round(s.x+s.dx);f.yy=f.y=Math.round(s.y);f.fy=s.y+s.vor;f.aus=!!s.weg;
 var k=b&&b.k||1,q=b&&b.bild?Math.ceil(Math.max(b.ax,b.cw-b.ax)*k):30,h=b&&b.bild?Math.ceil(b.ay*k):60;if(Math.abs(s.rot)>.015){q=h+8;h+=14;f.unten=30}else f.unten=10;if(s.deko||s.amKoerper||s.zzz||s.stern>0){q=Math.max(q,44);h+=16}f.bw=q+3;f.bh=h+Math.ceil(Math.max(0,s.hoch))+8;f.th=Math.max(20,f.yy-kopf(s)[1])}
function streif(s,u){var b=LU()&&LU().uebung?LU().uebung(s.id,u,s.row):null;return b&&b.bild&&b.n===12?b:null}

// ── Bausteine der Drehbücher ──
function* warte(t,fn2){for(var z=0;z<t;){z+=DT;if(fn2)fn2(Math.min(1,z/t),z);yield}}
function* alle(){var a=[].slice.call(arguments);for(;;){for(var i=0;i<a.length;i++)if(a[i].next().done)a.splice(i--,1);if(!a.length)return;yield}}
function* geh(s,x,y,v){v=v||58;s.b=null;s.sitz=0;for(;;){var dx=x-s.x,dy=y-s.y,d=Math.hypot(dx,dy),w=v*DT;if(d<=w){s.x=x;s.y=y;break}s.x+=dx/d*w;s.y+=dy/d*w;s.lauf+=w;s.col=Math.floor(s.lauf/5)&7;if(Math.abs(dx)>1)s.row=dx<0?1:0;yield}s.col=8}
function* sitz(s,ziel,t){var a=s.sitz;yield*warte(t||.2,function(u){s.sitz=a+(ziel-a)*u})}
function* hopp(s,h,t,dx){var x=s.x;yield*warte(t||.35,function(u){s.hoch=h*4*u*(1-u);if(dx)s.x=x+dx*u});s.hoch=0}
function* kipp(s,rot,t){var a=s.rot;yield*warte(t,function(u){s.rot=a+(rot-a)*u*u})}
function* auf(s){var a=s.rot;s.stern=0;s.zzz=false;s.col=8;yield*warte(.3,function(u){s.rot=a*(1-u)});s.rot=0;if(s.sitz){yield*sitz(s,0,.2)}s.sand=false;s.col=8;yield*warte(.15)}
// umwerfen: fliegt in Richtung ri davon und landet auf dem Rücken (rück = Kopf in Flugrichtung)
function* wurf(s,b,ri,weit,h,t,y2){var x=s.x,y=s.y;s.pf=1;s.b=null;s.col=3;yield*warte(t,function(u){s.x=x+ri*weit*u;s.y=y+((y2==null?y:y2)-y)*u;s.hoch=h*4*u*(1-u);s.rot=ri*P2*Math.min(1,u*1.25)});s.hoch=0;s.rot=ri*P2;s.col=8;wirf(b,'staub',s.x-14,s.y-1,s.y+1,3,-1);wirf(b,'staub',s.x+14,s.y-1,s.y+1,3,1)}
function* schau(s,t){yield*warte(t,function(u){s.col=u<.35?10:u<.7?11:8})}
// Schlag mit dem Streifen 'hauen'; fehlt er noch, ein Ausfallschritt mit dem Grundstreifen
function* schlag(s,tref,tempo){var b=streif(s,'hauen'),e;if(b){var l={streifen:b,tempo:tempo||1.15};KE.schlag(l);for(;;){e=KE.schlagfolge(l,DT);if(!b.bild)break;s.b=b;s.scol=l.col;if(e==='treffer'&&tref){tref();tref=null}if(e==='ende')break;yield}s.b=null;if(tref)tref();return}
 var ri=s.row?-1:1;yield*warte(.45,function(u){s.dx=-ri*5*u;s.col=1});yield*warte(.08,function(u){s.dx=ri*(13*u-5);s.col=2});if(tref)tref();yield*warte(.3,function(u){s.dx=ri*8*(1-u);s.col=u<.5?2:8});s.dx=0;s.col=8}
function lade(s,u){s.lade=u}

// ══════ Wer ist da, wen kann man leihen ══════
function stand(){return{G:root.L4KGRUBE,S:root.L4KSCHUSS&&root.L4KSCHUSS.stand(),F:root.L4KKRAFT,B:root.L4KBAHN}}
function weg(f){f.aus=true}
function cand(b){var q=stand(),l=[],i,k,m;
 function dazu(id,name,x,y,x2,nimm,gib){l.push(Object.assign({id:id,name:name,x:x,y:y,halle:b,nimm:nimm,gib:gib},x2))}
 if(b==='dummies'&&q.G)q.G.puppen().forEach(function(P){var m=P.ueb;if(!m||!m.an||m.weg||!m.sicht||m.z!=='pause'||m.T&&m.T.z!=='pause'&&m.T.z!=='laedt'||P.kopf&&P.kopf!=='drauf')return;
   dazu(m.id,m.e.name,m.x,m.y,{P:P,m:m},function(){m.an=false;m.dx=0;weg(m.f)},function(){m.an=true;m.f.aus=false;m.warte=.6})});
 if(b==='pit'&&q.G){q.G.paare().forEach(function(c){if(c.z!=='lauern'&&c.z!=='warten')return;[0,1].forEach(function(s){var m=c.m[s],g=c.m[1-s];if(!m||m.z!=='da'||m.weg)return;
    dazu(m.id,m.e.name,m.x,m.y,{c:c,seite:s,m:m,mit:g&&g.z==='da'?g.id:null,kampf:true},function(){m.z='leih';m.dx=m.sitz=m.hoch=m.stern=0;weg(m.f)},function(x,y){m.z='da';m.x=x;m.y=y;m.f.aus=false})})});
   var G=q.G.leute();for(k in G){m=G[k];if(m.aufgabe==='gast'&&!m.weg&&m.sicht&&m.z==='da')(function(m){dazu(m.id,m.e.name,m.x,m.y,{gast:true,m:m,sitzt:!!m.platz[2]},function(){m.aufgabe='leih';weg(m.f)},function(){m.aufgabe='gast';m.f.aus=false})})(m)}}
 if(b==='range'&&q.S&&!q.S.samm&&!q.S.pause)q.S.leute.forEach(function(s){if(s.kommt||s.geht||s.frei||s.z==='schuss'||s.z==='dreht')return;dazu(s.w.id,s.w.name,s.f.x,s.f.fy,{s:s,arm:s.platz>3&&s.platz<6,schuetze:s.platz<6,platz:s.platz},function(){s.frei=true;s.f.links=false;q.S.ruhe=Math.max(q.S.ruhe,q.S.uhr+18);weg(s.f)},function(){s.frei=false;s.f.aus=false;s.f.row=0;s.z='warten';s.t=1})});
 if((b==='strength'||b==='wall'||b==='fists')&&q.F){var st=q.F.stand(),SL=st.sl[b==='strength'?'kraft':b==='wall'?'wand':'faust'];for(i=0;i<SL.length;i++){m=SL[i];if(!m||!m.da||!m.sicht)continue;
   if(b==='strength'&&(i<4||m.z!=='ruh'||m.huepf))continue;if(b==='wall'&&m.falsch)continue;var c=b==='fists'?st.faust.paare[i>>1]:null;if(c&&c.z!=='lauern'&&c.z!=='warten')continue;
   (function(m,i,c){dazu(m.id,m.e.name,m.x,m.y,{platz:i,seite:i&1,c:c,mit:c&&SL[i^1]&&SL[i^1].da?SL[i^1].id:null},function(){m.da=false;m.dx=m.sitz=m.hoch=m.stern=0;m.danach=null;weg(m.f)},function(x,y){m.da=true;m.x=x;m.y=y;m.z=b==='fists'?m.z:'neu';m.f.aus=false})})(m,i,c)}}
 if((b==='course'||b==='beam'||b==='benches')&&q.B){var M=q.B.leute();for(k in M){m=M[k];if(m.hier!==b||m.z!=='da'||m.wohin&&!m.soll)continue;
   if(b==='benches'){if(m.ph!=='sitzt')continue;var j=q.B.SITZE[m.platz][2];if(q.B.baenke()[j].z)continue;(function(m){dazu(m.id,m.e.name,m.x,m.y,{m:m,sitzt:true,matt:m.e.hp<70},function(){m.z='leih';m.ph='leih';m.schlaeft=false;m.rot=m.rotz=0;m.hoch=0;weg(m.f)},function(x,y){m.z='da';m.ph='setzt';m.x=x;m.y=y;m.f.aus=false})})(m)}
   else if(b==='beam'){var p=m.paar;if(!p||m.z2!=='oben'||p.z!=='lauern'&&p.z!=='warten'||p.jubel>0)continue;(function(m,p){dazu(m.id,m.e.name,m.x,m.y,{m:m,p:p,seite:m.seite,mit:p.m[1-m.seite]&&p.m[1-m.seite].z2==='oben'?p.m[1-m.seite].id:null,hoch:20},function(){p.m[m.seite]=null;m.z='leih';m.rot=m.rotz=m.dx=m.wz=0;weg(m.f)},
      function(x,y){p.m[m.seite]=m;m.z='da';m.z2='oben';m.x=x;m.y=y;m.hoch=20;m.f.aus=false})})(m,p)}
   else (function(m){var s=m.s,ph=m.ph;dazu(m.id,m.e.name,m.x,m.y,{m:m,station:s,ph:ph},function(){m.z='leih';m.rot=m.rotz=m.dx=m.hoch=m.sitz=0;weg(m.f)},function(x,y,np){m.z='da';m.x=x;m.y=y;m.hoch=0;if(np!=null){m.ph=np;m.t=.3;m.liegt=0}m.f.aus=false})})(m)}}
 var a=K.welt(0,0),c2=K.kamera(),e=K.welt(c2.cw,c2.ch);var da={};      // wer anderswo noch unterwegs zu sehen ist, spielt nicht mit
 K.figuren().forEach(function(f){if(f.pid!=null&&!f.aus)da[f.pid]=(da[f.pid]|0)+1});return mischen(l.filter(function(x){return da[x.id]<2&&x.x>a.x+18&&x.x<e.x-18&&x.y>a.y+50&&x.y<e.y+4}))}
function mischen(l){var i;for(i=l.length-1;i>0;i--){var j=zf()*(i+1)|0,t=l[i];l[i]=l[j];l[j]=t}if(WUNSCH!=null)l.sort(function(a,b){return(b.id===WUNSCH?1:0)-(a.id===WUNSCH?1:0)});return l}
function paar(l,f){for(var i=0;i<l.length;i++)if(l[i].mit!=null&&(!f||f(l[i])))for(var j=0;j<l.length;j++)if(l[j].id===l[i].mit)return[l[i],l[j]];return null}
// Wer redet dazwischen: der Nächste in dieser Halle, der nicht mitspielt (oder der Drillmeister)
function andere(L,x,y){var r=KE.rect(L.def.b==='alle'?L.b:L.def.b),best=null,bd=230;K.figuren().forEach(function(f){if(f.aus||f.pid==null&&!f.drill||L.akt.some(function(s){return s.f===f}))return;var fy=f.yy!=null?f.yy:f.fy,d=Math.hypot(f.x-x,(fy-y)*1.4);if(f.x<r.x-10||f.x>r.x+r.w+10||fy<r.y-10||fy>r.y+r.h+10||d<14||d>=bd)return;bd=d;best={x:f.x,y:fy,hoch:0,fremd:true,fig:f}});return best}

// ══════ Regie ══════
var LAUF=[],LETZT={},naechste=ERSTE,GEWARTET=false,WUNSCH=null,SZ=[],M={gespielt:{},zahl:0,max:0,fehler:''};
function szene(d){SZ.push(d);KE.szene({id:d.id,bereich:d.b,braucht:d.n||1,dauer:d.dauer||6,spiele:d.spiele,spruch:function(){return TX&&TX.szenen[d.id]||[]}})}
function starte(d,wer){var L={def:d,id:d.id,b:wer.b||d.b,akt:[],dinge:[],neben:[],t:0,wer:wer.l||wer,z:null};
 L.wahl=wer;L.niest=wer.m||null;L.z=nimmSpruch(d.texte?d.texte():TX.szenen[d.id])||[];
 L.wer.forEach(function(c){if(!c.nimm)return;c.nimm();var s=figur('m',c.name,c.id);s.c=c;s.x=c.x;s.y=c.y;s.hoch=c.hoch||0;s.row=c.seite||0;if(c.sitzt){s.col=9;s.sitzend=true}s.heim=[c.x,c.y];s.f.tippen=function(){U.hinweis(c.name+' '+T('tipp')[c.id%T('tipp').length])};L.akt.push(s);zeig(s)});
 L.sag=function(i,w,sek){var t=L.z[i];if(!t||!w)return 0;var ko=w.f?kopf(w):[w.x,w.y-(w.hoch||0)-MASS+2];return blase(ko[0],ko[1]-8,t,sek,w.f?wo(w):w.fig?woFig(w.fig):null)};
 L.ding=function(r,fy,male,ebene){var l=K.leben({id:'ug6-ding-'+(fn++),rect:r,fps:30,ebene:ebene||'sortiert',fy:fy,male:male});L.dinge.push(l.id);return l};
 L.weg=function(l){K.entferne(l.id);var i=L.dinge.indexOf(l.id);if(i>=0)L.dinge.splice(i,1)};
 L.lauf=d.spiele.apply(null,[L].concat(L.akt));LAUF.push(L);LETZT[d.id]=uhr;M.gespielt[d.id]=(M.gespielt[d.id]|0)+1;M.zahl++;M.max=Math.max(M.max,LAUF.length);return L}
function ende(L){var i=LAUF.indexOf(L);if(i>=0)LAUF.splice(i,1);L.dinge.forEach(function(id){K.entferne(id)});L.akt.forEach(function(s){K.entferne(s.f.id);try{if(!s.frei)s.c.gib(s.heim[0],s.heim[1],s.np)}catch(e){M.fehler=String(e&&e.message||e)}});if(L.drill)D0.spielt=false;if(L.def.schluss)L.def.schluss(L);LETZT[L.id]=uhr}
function abbruch(){while(LAUF.length)ende(LAUF[0])}
// keller.js vor einem Schichtwechsel: true = bitte noch warten
function haelt(){if(!K)return false;GEWARTET=LAUF.length>0;return GEWARTET}
function versuche(d){if(LAUF.some(function(L){return L.b===d.b||L.def===d})||uhr<HALL.bis&&inHalle(d.b,HALL.x,HALL.y))return null;var w;try{w=d.besetze(d.b==='alle'?null:cand(d.b))}catch(e){M.fehler=d.id+': '+(e&&e.message||e);return null}if(!w)return null;var l=w.l||w;if(WUNSCH!=null&&(!l[0]||l[0].id!==WUNSCH))return null;return w}
function zu(b){var r=KE.rect(b),a=K.welt(0,0),c=K.kamera(),e=K.welt(c.cw,c.ch),w=Math.min(r.x+r.w,e.x)-Math.max(r.x,a.x),h=Math.min(r.y+r.h,e.y)-Math.max(r.y,a.y);return w>110&&h>70}
// KM7: Die Band im Bild ist selbst schon eine Szene, solange sie spielt oder untereinander redet
function bandZaehlt(){var b=root.L4KELLERBAND;return b&&zu(b.ort())&&(b.lied()||b.stand().akt)?1:0}
function regie(){if(GEWARTET||LAUF.length>=MAX||K.kamera().z<GROB)return;var P=panneHeute();
 if(P&&!P.da&&uhr>2){var d=SZ.filter(function(q){return q.id===P.szene})[0];if(d&&zu(d.b)){WUNSCH=P.pid;var w=versuche(d);WUNSCH=null;if(w){P.da=true;starte(d,w);naechste=uhr+von(6,11);return}}}
 if(uhr<naechste)return;if(LAUF.length+bandZaehlt()>=MAX){naechste=uhr+1;return}var l=SZ.filter(function(d){return(LETZT[d.id]==null||uhr-LETZT[d.id]>PAUSE)&&(d.b==='alle'||zu(d.b))});if(!l.length){naechste=uhr+2;return}
 l=mischen(l).sort(function(a,b){return(LETZT[a.id]||-1e4)-(LETZT[b.id]||-1e4)});
 for(var i=0;i<l.length;i++){w=versuche(l[i]);if(w){starte(l[i],w);naechste=uhr+von(8,15);return}}naechste=uhr+.2}

// ── Panne des Tages: dieselbe Rechnung wie im Tagesbericht ──
var PT={tag:null};
function panneHeute(){var T0=tagJetzt(),q=LU()&&LU().quelle?LU().quelle():null,se=q?q.seed:null;if(PT.tag===T0&&PT.seed===se)return PT.p;PT={tag:T0,seed:se,p:null};var A=root.AT3BERICHT,P=root.L4KPLAN;if(!A||!A.panne||!P||!q)return null;
 try{var L=[],bf={},id;for(id in q.per){var z=q.per[id],p=Object.assign({},P.person(+id,z,T0),{z:z});L.push(p)}var o=P.tag(q.seed,T0,L,{befehl:bf}),O2=Object.keys(o).map(function(id){return[+id,0].concat(Object.keys(o[id]))});PT.p=A.panne(T0,O2)||null}catch(e){M.fehler='Panne: '+(e&&e.message||e)}return PT.p}

// ══════ Kleine Dinge ══════
function sternchen(g,x,y,w){R(g,x-w,y,2*w+1,1,'#fff3c4');R(g,x,y-w,1,2*w+1,'#fff3c4');R(g,x-2,y-2,2,2,'#ffc850');R(g,x+2,y+1,2,2,'#ffc850');R(g,x-1,y-1,3,3,'#ffffff')}
function blitz(L,x,y,w){x=Math.round(x);y=Math.round(y);var t=.11,l=L.ding({x:x-w-2,y:y-w-2,w:2*w+5,h:2*w+5},0,function(g){if(t>0)sternchen(g,x,y,w)},'oben');L.neben.push(function(){t-=DT;if(t<=0){L.weg(l);return true}})}
function stein(g,x,y,r){x=Math.round(x);y=Math.round(y);for(var d=-r;d<=r;d++){var w=Math.round(Math.sqrt(r*r-d*d)*1.15);R(g,x-w-1,y+d,2*w+2,1,'#1d1a18');R(g,x-w,y+d,2*w,1,d<-r/3?'#9a958a':d<r/3?'#7d786e':'#5d594f')}R(g,x-3,y-2,5,1,'#4a463e');R(g,x+1,y+1,4,1,'#4a463e')}
function klinge(g,x,y,a){var c=Math.cos(a),s=Math.sin(a);for(var i=-9;i<=9;i++){R(g,Math.round(x+c*i)-1,Math.round(y+s*i)-1,4,4,O)}for(i=-9;i<=9;i++)R(g,Math.round(x+c*i),Math.round(y+s*i),2,2,i===-9?'#e0c08a':i&3?'#a98048':'#c79a5c')}
function pfeil(g,x,y,zit){x=Math.round(x);y=Math.round(y);for(var i=0;i<22;i++){var d=Math.round(zit*(i/22)*(i/22)*3);R(g,x-1+d,y-i,3,1,'#2f1e10');R(g,x+d,y-i,1,1,'#d2ab72');if(i>15){R(g,x-2+d,y-i,2,1,i&1?'#b23c2a':'#74231a');R(g,x+1+d,y-i,2,1,i&1?'#b23c2a':'#74231a')}}}
function turm(g,x,y,k){x=Math.round(x);y=Math.round(y);g.save();g.translate(x,y);g.rotate(k||0);for(var d=-18;d<=0;d++){var w=d<-14?13+(d+18):17;R(g,-w-1,d-12,2*w+2,1,O);R(g,-w,d-12,2*w,1,'#8e2a1c');R(g,-w,d-12,4,1,'#b8452f');R(g,w-3,d-12,3,1,'#5f1a11')}for(d=-12;d<=0;d++){R(g,-18,d,36,1,O);R(g,-17,d,34,1,d%4?'#8e2a1c':'#7c2115');R(g,-17,d,4,1,'#b8452f');R(g,14,d,3,1,'#5f1a11')}R(g,-5,-20,11,11,O);R(g,-4,-19,9,9,'#c9a24a');R(g,-3,-18,3,3,'#f3dfa8');R(g,-12,-26,7,1,'#15100c');R(g,8,-6,6,1,'#15100c');g.restore()}
function note(g,x,y,c){R(g,x,y,3,2,c);R(g,x+2,y-6,1,7,c);R(g,x+3,y-6,2,2,c)}

// ══════ Die Szenen ══════
// besetze(c): c = wen man in der Halle leihen kann → [Darsteller …] oder {l:[…]} oder null. spiele: Drehbuch mit (L, Darsteller …).
function puppe(c,f){for(var i=0;i<c.length;i++)if(f(c[i].P))return[c[i]];return null}
function grube(){return root.L4KGRUBE}
// ── Haupuppen ──
szene({id:'dreh',b:'dummies',besetze:function(c){return puppe(c,function(P){return P.art==='dreh'})},spiele:function*(L,s){var P=s.c.P,x0=s.x;lade(s,'hauen');s.col=8;yield*warte(.5);s.row=1;L.sag(0,s);yield*schau(s,1.3);s.row=0;
  yield*schlag(s,function(){P.treffer(1,1,'spin');blitz(L,P.x+P.hx,P.y-38,6)},.9);yield*warte(.32);P.treffer(.9,-1);blitz(L,s.x+9,s.y-42,8);s.lade=null;yield*wurf(s,'dummies',-1,14,24,.45,P.y+21);s.stern=1;yield*warte(.5);L.sag(1,andere(L,s.x,s.y)||P);yield*warte(2.3);yield*auf(s);yield*schau(s,.8);yield*geh(s,x0,s.heim[1])}});
szene({id:'sorry',b:'dummies',besetze:function(c){return puppe(c,function(P){return P.art!=='dreh'&&P.art!=='sack'})},spiele:function*(L,s){var P=s.c.P;yield*geh(s,P.x-24,P.y+4,40);yield*warte(.4);L.sag(0,s);yield*sitz(s,.35,.3);yield*warte(1.5);yield*sitz(s,0,.25);for(var i=0;i<3;i++){s.col=2;P.treffer(.14,1);yield*warte(.14);s.col=8;yield*warte(.3)}
  L.sag(1,andere(L,s.x,s.y)||P);yield*warte(.9);s.col=10;yield*warte(1.3);P.treffer(.35,-1);yield*hopp(s,7,.25,-9);yield*warte(.6);yield*geh(s,s.heim[0],s.heim[1],74)}});
szene({id:'nickerchen',b:'dummies',besetze:function(c){return puppe(c,function(P){return P.art==='stroh'||P.art==='ruest'||P.art==='brett'})},spiele:function*(L,s){var P=s.c.P;yield*geh(s,P.x-19,P.y+5,30);s.pf=0;s.zzz=true;yield*kipp(s,.2,.7);yield*warte(2.4,function(u,z){s.rot=.2+Math.sin(z*2)*.02});P.treffer(.8,1);yield*warte(.15);s.zzz=false;s.pf=1;
  yield*kipp(s,P2,.36);s.x+=6;wirf('dummies','staub',s.x+10,s.y,s.y+2,5,1);P.treffer(.3,1);yield*warte(.5);L.sag(0,s);yield*warte(1.7);L.sag(1,andere(L,s.x,s.y)||P);yield*warte(1.3);yield*auf(s);yield*geh(s,s.heim[0],s.heim[1])}});
// ── Schießbahn ──
function armbrust(g,x,y,ri){for(var i=-12;i<=9;i++){R(g,x+i*ri-1,y-1,3,4,'#24170d')}for(i=-12;i<=9;i++)R(g,x+i*ri,y,1,2,'#8a5a33');for(i=-8;i<=8;i++){var d=Math.round(i*i/16);R(g,x+(-9+d)*ri-1,y+i,3,1,'#2b2c2f');R(g,x+(-9+d)*ri,y+i,1,1,'#8b8f96')}R(g,x-13*ri-(ri<0?0:2),y,3,1,'#c9ccd0')}
function hutMalen(g,x,y){R(g,x-9,y,19,4,O);R(g,x-8,y+1,17,2,'#8d7443');R(g,x-6,y-7,13,8,O);R(g,x-5,y-6,11,6,'#a98048');R(g,x-5,y-6,3,6,'#c8a25c');R(g,x-5,y-2,11,2,'#6d1f15')}
szene({id:'geladen',b:'range',besetze:function(c){var l=c.filter(function(q){return q.arm});return l.length?[l[0]]:null},spiele:function*(L,s){s.row=0;var an=true,o=andere(L,s.x,s.y);s.deko=function(g,x,y){if(an){armbrust(g,x+21,y-42,1);hutMalen(g,x,kopf(s)[1]+3)}};s.col=10;yield*warte(.8);s.col=8;yield*warte(.5,function(u){s.dx=Math.round(3*u)});if(o)L.sag(0,o);yield*warte(1.5);L.sag(1,s,1.1);yield*warte(.75);
  blitz(L,s.x+9,s.y-42,9);an=false;var x=s.x+2,y=s.y-48,v={y:y,x:x,a:0};L.ding({x:x-14,y:y-112,w:62,h:170},s.y+3,function(g){var hx=Math.round(v.x),hy=Math.round(v.y);if(v.a)R(g,hx-9,s.y+3,19,3,'rgba(0,0,0,.28)');pfeil(g,hx+3,hy+9,0);hutMalen(g,hx,hy)});
  wirf('range','staub',s.x+8,s.y-40,s.y-30,3);yield*alle(wurf(s,'range',-1,10,8,.4),(function*(){yield*warte(.95,function(u){v.x=x+30*u;v.y=y+(s.y-4-y)*u-4*84*u*(1-u)});v.a=1;wirf('range','staub',v.x,s.y,s.y+3,3)})(),warte(1.6));s.stern=1;yield*warte(.9);yield*auf(s);L.sag(2,s);yield*schau(s,1.3)}});
szene({id:'dienstag',b:'range',besetze:function(c){return c.length?[c[0]]:null},spiele:function*(L,s){var mal=0,x,zit=0,y,l,self=this;s.row=0;for(;mal<2;mal++){x=s.x+(mal?-13:13);y=-130;zit=0;l=(function(){var q={x:x,y:y,z:0};q.l=L.ding({x:x-8,y:s.y-155,w:18,h:160},s.y+(mal?1:-.6),function(g){pfeil(g,q.x,s.y+q.y,q.z)});return q})();
   yield*warte(.3,function(u){l.y=-130+130*u*u});l.y=1;wirf('range','staub',x,s.y-1,s.y+1,3);(function(l){var t=0;L.neben.push(function(){t+=DT;l.z=Math.sin(t*50)*Math.max(0,1-t*1.6)*2;return t>.7})})(l);yield*hopp(s,mal?14:9,.3,mal?6:-6);s.row=mal?1:0;s.col=10;yield*warte(.6);if(!mal){L.sag(0,s);yield*warte(1.8);s.col=11;yield*warte(.5)}}
  L.sag(1,andere(L,s.x,s.y)||s);s.col=10;yield*warte(2);yield*geh(s,s.heim[0],s.heim[1])}});
szene({id:'blind',b:'range',besetze:function(c){var l=c.filter(function(q){return q.schuetze&&!q.arm&&q.s.sp&&q.s.st});if(!l.length)return null;return[l[0]].concat(c.filter(function(q){return q!==l[0]}).slice(0,4))},spiele:function*(L,s){var a=[].slice.call(arguments,2),tu=true;s.row=0;lade(s,'bogen');
  s.amKoerper=function(g){if(tu){R(g,-7,-46,14,4,'#efe8d6');R(g,-7,-43,14,1,'#b9ae92');R(g,-11,-45,4,2,'#efe8d6');R(g,-12,-43,2,4,'#d3cab2')}};yield*warte(.7);L.sag(0,s);yield*warte(1.3);var d=a.map(function(q,i){return(function*(){yield*warte(.12*i);q.col=11;yield*warte(.25);q.sand=true;yield*sitz(q,1,.15);q.row=q.x>s.x?1:0})()});yield*alle.apply(null,d.concat([warte(1)]));
  var b=streif(s,'bogen'),i;if(b)for(i=0;i<12;i++){s.b=b;s.scol=i;if(i===b.treffer)s.c.s.schiess('ziel');yield*warte((b.dauer[i]||120)/1000)}else{s.c.s.schiess('ziel');yield*warte(.5)}s.b=null;s.lade=null;s.col=8;yield*warte(.5);L.sag(1,a[0]||andere(L,s.x,s.y)||s);yield*warte(.6);for(i=0;i<a.length;i++)a[i].col=10;yield*alle.apply(null,a.map(function(q){return sitz(q,0,.3)}).concat([warte(1.3)]));a.forEach(function(q){q.sand=false});tu=false;yield*schau(s,1)}});
// ── Kraftkammer ──
szene({id:'regret',b:'strength',besetze:function(c){var r=root.L4KKRAFT.stand().kraft.regret;return c.length&&r&&r.z==='ruht'&&r.t>3?c.slice(0,4):null},spiele:function*(L,s){var a=[].slice.call(arguments,1),r=root.L4KKRAFT.stand().kraft.regret;s.col=10;L.sag(0,s);yield*warte(.7);r.t=1;yield*warte(.8);
  yield*alle.apply(null,a.map(function(q,i){return(function*(){yield*warte(i*.12);q.row=i&1;for(var k=0;k<4;k++){q.col=k&1?2:6;yield*hopp(q,13+i*2,.36);q.row=1-q.row}q.col=8;yield*schau(q,1.2)})()}));L.sag(1,a[a.length-1]);yield*warte(1.6)}});
szene({id:'fuss',b:'strength',besetze:function(c){return c.length?[c[0]]:null},spiele:function*(L,s){var h={y:s.y-30,x:s.x+8},l=L.ding({x:s.x-22,y:s.y-48,w:60,h:54},s.y+.6,function(g){R(g,h.x-9,s.y-1,18,3,'rgba(0,0,0,.25)');stein(g,h.x,h.y,9)});s.row=0;s.col=8;yield*warte(.8,function(u,z){h.x=s.x+8+((z*18|0)&1)});s.row=1;s.col=10;yield*warte(.45);s.row=0;
  yield*warte(.2,function(u){h.y=s.y-30+22*u*u});h.y=s.y-8;wirf('strength','staub',h.x,s.y-2,s.y+1,5);blitz(L,h.x-4,s.y-12,6);s.stern=1;s.col=11;yield*warte(.35);L.sag(0,s);s.pf=0;var x0=s.x;yield*warte(2.3,function(u,z){s.hoch=Math.abs(Math.sin(z*9))*9;s.x=x0-14*Math.sin(u*6.28);s.row=Math.cos(u*6.28)>0?1:0;s.col=2;s.rot=(s.row?-.16:.16)});s.rot=0;s.hoch=0;s.stern=0;s.x=x0;L.sag(1,andere(L,s.x,s.y));s.sand=true;yield*sitz(s,1,.2);yield*warte(1.6);yield*sitz(s,0,.25);s.sand=false}});
szene({id:'stuetze',b:'strength',n:2,besetze:function(c){return c.length>1?[c[0],c[1]]:null},spiele:function*(L,s,h){var b={y:-14},l=L.ding({x:s.x-34,y:s.y-46,w:70,h:52},s.y+.7,function(g){var x=s.x-30,y=Math.round(s.y+b.y);R(g,x,y-4,60,9,O);R(g,x+1,y-3,58,7,HOLZ[0]);R(g,x+1,y-3,58,1,HOLZ[3]);R(g,x+1,y+2,58,2,HOLZ[2]);[4,50].forEach(function(q){R(g,x+q,y-5,5,11,'#24252a');R(g,x+q+1,y-4,3,9,'#6a6b71')})});
  s.pf=1;b.y=-36;s.col=2;yield*warte(.5,function(u,z){s.dx=(z*20|0)&1});s.dx=0;yield*alle(kipp(s,-P2,.35),warte(.35,function(u){b.y=-36+24*u*u}));wirf('strength','staub',s.x,s.y,s.y+2,6);L.sag(0,s);var z0=true;L.neben.push(function(){if(z0){s.dx=(uhr*14|0)&1;s.col=(uhr*9|0)&1?3:7;b.y=-12-((uhr*7|0)&1)}return !z0});
  yield*geh(h,s.x+(h.x>s.x?36:-36),s.y+5,54);h.row=h.x>s.x?1:0;h.col=11;yield*warte(.9);h.col=8;L.sag(1,h);yield*warte(1.9);yield*alle(geh(h,h.heim[0],h.heim[1],54),warte(1.2));L.sag(2,s);yield*warte(1.1);z0=false;s.dx=0;yield*warte(.35,function(u){b.y=-13+13*u});L.weg(l);wirf('strength','splitter',s.x+20,s.y-4,s.y+3,3,1);yield*auf(s)}});
// ── Grube ──
szene({id:'griff',b:'pit',n:2,besetze:function(c){return paar(c,function(q){return q.kampf&&!q.seite})},spiele:function*(L,s,g){lade(s,'hauen');s.row=0;g.row=1;yield*warte(.6);var v={x:0,y:0,a:0},q={x:-99,y:-99,w:0,h:0},l=null;
  yield*alle(geh(s,g.x-40,s.y,46),warte(.4));s.row=0;yield*schlag(s,function(){blitz(L,(s.x+g.x)/2,s.y-36,6);wirf('pit','splitter',g.x-12,s.y-36,s.y+4,7,-1,.8);v.x=g.x-14;v.y=s.y-40;l=L.ding(q,s.y+6,function(q2){klinge(q2,v.x,v.y,v.a)});q.x=s.x-40;q.y=s.y-92;q.w=110;q.h=110});
  var x0=v.x,y0=v.y;yield*alle(warte(.62,function(u){v.x=x0-26*u;v.y=y0+(s.y+12-y0-10)*u-160*u*(1-u);v.a=u*11;if(u>=1){v.a=P2;wirf('pit','staub',v.x,s.y+6,s.y+8,3)}}),(function*(){g.col=10;yield*hopp(g,6,.3,5)})());s.col=11;g.col=8;yield*warte(.6);L.sag(0,s);yield*warte(1.6);
  for(var i=0;i<4;i++){s.col=2;yield*warte(.11,function(u){s.dx=12*u});g.col=i&1?10:11;yield*warte(.13,function(u){s.dx=12*(1-u)})}s.dx=0;s.col=8;L.sag(1,g);g.row=0;yield*warte(1.7);g.row=1;yield*geh(s,s.heim[0],s.heim[1]);s.row=0;yield*geh(g,g.heim[0],g.heim[1]);g.row=1}});
szene({id:'doppelt',b:'pit',n:2,besetze:function(c){return paar(c,function(q){return q.kampf&&!q.seite})},spiele:function*(L,s,g){lade(s,'hauen');g.row=1;lade(g,'hauen');yield*warte(.7);var mx=(s.x+g.x)/2,tr=false;yield*alle(geh(s,mx-24,s.y,40),geh(g,mx+24,g.y,40));s.row=0;g.row=1;
  function t(){if(!tr){tr=true;blitz(L,mx,s.y-42,9);wirf('pit','splitter',mx,s.y-40,s.y+4,6,0,.9)}}yield*alle(schlag(s,t),schlag(g,t));s.lade=g.lade=null;yield*alle(hopp(s,12,.35,-15),hopp(g,12,.35,15));s.sand=g.sand=true;s.col=g.col=11;s.stern=g.stern=1;wirf('pit','staub',s.x,s.y,s.y+1,4);wirf('pit','staub',g.x,g.y,g.y+1,4);yield*alle(sitz(s,1,.15),sitz(g,1,.15));yield*warte(.6);
  var o=andere(L,mx,s.y);L.sag(0,o||s);yield*warte(2);L.sag(1,g);yield*warte(1.7);s.stern=g.stern=0;yield*alle(sitz(s,0,.3),sitz(g,0,.4));s.sand=g.sand=false}});
szene({id:'gruss',b:'pit',n:2,besetze:function(c){return paar(c,function(q){return q.kampf&&!q.seite})},spiele:function*(L,s,g){var mx=(s.x+g.x)/2;s.row=0;g.row=1;L.sag(0,s);yield*warte(1.2);yield*alle(geh(s,mx-27,s.y,40),geh(g,mx+27,g.y,40));s.row=0;g.row=1;yield*warte(.35);s.pf=g.pf=0;yield*alle(kipp(s,.5,.3),kipp(g,-.5,.3));blitz(L,mx,s.y-45,9);wirf('pit','schweiss',mx,s.y-44,s.y+3,4);
  s.pf=g.pf=1;s.stern=g.stern=1;yield*alle(wurf(s,'pit',-1,12,6,.4),wurf(g,'pit',1,12,6,.4));yield*warte(.6);L.sag(1,andere(L,mx,s.y)||g);yield*warte(2);yield*alle(auf(s),(function*(){yield*warte(.4);yield*auf(g)})());s.row=0;g.row=1;yield*alle(geh(s,s.heim[0],s.heim[1]),geh(g,g.heim[0],g.heim[1]));s.row=0;g.row=1}});
szene({id:'goldzahn',b:'pit',besetze:function(c){c=c.filter(function(q){return q.kampf});return c.length?[c[0]]:null},spiele:function*(L,s){L.sag(0,s);s.col=10;yield*warte(1);var y=s.y+9,x0=s.x,ri=x0>784?-1:1;s.pf=1;yield*geh(s,x0-12*ri,y,40);s.row=ri>0?0:1;yield*kipp(s,1.05*ri,.3);yield*warte(2.4,function(u,z){s.col=Math.floor(z*6)&7;s.x=x0-12*ri+30*u*ri;s.hoch=((z*5|0)&1);if(zf()<DT*5)wirf('pit','sand',s.x+18*ri,s.y-3,s.y+3,2,-ri,.5)});s.hoch=0;
  var an=true;yield*auf(s);s.col=2;s.deko=function(g,x,y){if(!an)return;R(g,x+9,y-57,4,4,'#8a6a24');R(g,x+9,y-57,3,3,'#f3dfa8');R(g,x+9,y-53,1,2,'#e0b23c');R(g,x+12,y-53,1,2,'#e0b23c');if((uhr*4|0)&1)sternchen(g,x+11,y-58,4)};L.sag(1,s);yield*hopp(s,9,.3);yield*hopp(s,9,.3);yield*warte(1);an=false;L.sag(2,andere(L,s.x,s.y));yield*warte(1.6);yield*geh(s,s.heim[0],s.heim[1])}});
szene({id:'welle',b:'pit',n:3,besetze:function(c){c=c.filter(function(q){return q.gast}).sort(function(a,b){return a.x-b.x});return c.length>2?c:null},spiele:function*(L){var a=[].slice.call(arguments,1),r;L.sag(0,a[0]);yield*warte(.8);for(r=0;r<2;r++)yield*alle.apply(null,a.map(function(s,i){return(function*(){yield*warte(i*.17);s.col=2;s.sitzend=false;yield*hopp(s,20,.42);s.col=r?9:8;if(r)s.sitzend=true;yield*warte(.3)})()}));L.sag(1,a[a.length-1]);yield*warte(1.8)}});
// ── Schildreihe ──
szene({id:'niest',b:'wall',n:4,besetze:function(c){var W=root.L4KKRAFT.stand().wand;if(W.z!=='druck'||W.falsch||W.sieger!=null||W.t<1.5||c.length<4)return null;var L=root.L4KKRAFT.stand().sl.wand,n=[0,0];L.forEach(function(m,i){if(m&&m.da)n[i&1]++});if(n[0]<2||n[1]<2)return null;var s=c[0].seite;return{l:[],m:c[0],s:s}},spiele:function*(L){var q=L.wer,W=root.L4KKRAFT.stand().wand,m=root.L4KKRAFT.leute()[L.niest.id],s=L.niest.seite,k0=L.niest.platz>>1;
  function dort(){return{x:m.f.x,y:m.f.yy,fig:m.f}}L.sag(0,dort());yield*warte(1.5,function(){if(W.sieger==null&&W.t>W.dauer-.5)W.dauer=W.t+1});L.sag(1,dort(),1.2);wirf('wall','schweiss',m.x+(s?-12:12),m.y-44,m.y+4,9,s?-1:1,1);yield*warte(.12);
  if(W.z==='druck'){W.sieger=1-s;W.z='bruch';W.t=0;W.v=0;W.s=s?14:-14;W.tafel.plus(1-s);root.L4KKRAFT.stand().sl.wand.forEach(function(n,i){if(n&&n.da&&(i&1)===s){n.faellt=true;n.bt=.04+Math.abs((i>>1)-k0)*.17;n.hopser=14+(i%3)*4}})}yield*warte(1.7);L.sag(2,andere(L,WXM,m.y)||dort());yield*warte(2.2)}});
var WXM=1308;
szene({id:'duft',b:'wall',n:3,besetze:function(c){if(c.length<3)return null;var s=c[0];return[s].concat(c.slice(1).sort(function(a,b){return Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y)}).slice(0,4))},spiele:function*(L,s){var a=[].slice.call(arguments,2),w={u:0},l=L.ding({x:s.x-36,y:s.y-78,w:74,h:84},s.y+30,function(g,t){for(var i=0;i<16;i++){var v=(t*.22+hs(i,3,621))%1,k=Math.min(1,w.u*1.6)*(1-v*.7);if(k<.1)continue;var r=3+Math.round(v*8);R(g,Math.round(s.x+(hs(i,1,621)-.5)*44+Math.sin(t*1.4+i)*5)-r,Math.round(s.y-14-v*52-hs(i,2,621)*8)-(r>>1),2*r,r,'rgba(150,178,64,'+(.36*k).toFixed(2)+')')}});
  s.col=10;yield*warte(1.1,function(u){w.u=u*.6});yield*alle.apply(null,a.map(function(q,i){var ri=q.x===s.x?(i&1?1:-1):q.x>s.x?1:-1;return(function*(){yield*warte(.1+i*.14);q.col=11;yield*warte(.3);yield*geh(q,klemm(q.x+ri*(26+i*4),1172,1408),q.y,84);q.row=ri>0?1:0;q.col=10})()}).concat([warte(1.2,function(u){w.u=.6+.4*u})]));
  L.sag(0,a[0]);yield*warte(1.8);s.row=1-s.row;s.col=11;L.sag(1,s);yield*warte(2);yield*warte(.8,function(u){w.u=1-u});yield*alle.apply(null,a.map(function(q,i){return(function*(){yield*warte(i*.1);yield*geh(q,q.heim[0],q.heim[1],50)})()}))}});
szene({id:'schildkroete',b:'wall',besetze:function(c){if(WUNSCH==null)c.sort(function(a,b){return b.y-a.y});return c.length?[c[0]]:null},spiele:function*(L,s){var k={a:0,h:34,an:true},x=s.x;L.sag(0,s);yield*warte(.9);s.sand=true;s.col=11;var l=L.ding({x:x-36,y:s.y-80,w:74,h:88},s.y+2,function(g){if(k.an)turm(g,x,s.y+3-k.h,k.a)});yield*alle(sitz(s,1,.25),warte(.3,function(u){k.h=34*(1-u*u)}));wirf('wall','staub',x,s.y+2,s.y+4,5);
  yield*warte(1.5,function(u,z){k.a=Math.sin(z*7)*.05});k.h=9;yield*warte(.9);k.h=0;L.sag(1,andere(L,s.x,s.y));yield*warte(1.9,function(u,z){k.a=Math.sin(z*9)*.07*(1+u)});yield*warte(.35,function(u){k.a=-1.35*u*u});wirf('wall','staub',x-20,s.y+3,s.y+4,5,-1);s.col=10;yield*warte(1);L.sag(2,s);yield*warte(1.2);yield*sitz(s,0,.25);s.sand=false;k.an=false}});
// ── Hindernisbahn ──
szene({id:'anlauf',b:'course',besetze:function(c){c=c.filter(function(q){return q.station===3&&q.ph===0});return c.length?[c[0]]:null},spiele:function*(L,s){s.np=0;s.col=8;yield*geh(s,322,855,60);s.row=0;L.sag(0,s);for(var i=0;i<3;i++){s.col=3;yield*warte(.13);s.col=8;wirf('course','staub',s.x-6,s.y-1,s.y,1,-1);yield*warte(.17)}yield*warte(.5);s.y=849;yield*geh(s,345,849,150);
  blitz(L,352,s.y-34,9);wirf('course','splitter',350,s.y-30,s.y+4,6,-1);wirf('course','staub',350,s.y-30,s.y,4,-1);s.col=3;s.hoch=9;s.dx=1;yield*warte(.6);yield*warte(.5,function(u){s.hoch=9*(1-u*u)});s.hoch=0;s.dx=0;yield*wurf(s,'course',-1,9,3,.38);s.stern=1;yield*warte(.5);L.sag(1,s);yield*warte(1.8);yield*auf(s);s.heim=[338,848]}});
szene({id:'kopfueber',b:'course',besetze:function(c){c=c.filter(function(q){return q.station===2&&q.ph===1});return c.length?[c[0]]:null},spiele:function*(L,s){s.np=5;var x=s.c.m.seil?322:294,y=848;s.b=null;yield*geh(s,x-7,y+.4,60);s.row=0;lade(s,'klettern');var b,z0=0;yield*warte(1.1,function(u,z){b=streif(s,'klettern');if(b){s.b=b;s.scol=Math.floor(z*9)%12}else s.col=2;s.hoch=26*u});s.b=null;s.haengt=true;s.col=3;s.pf=0;
  var h0=s.hoch;yield*warte(.3,function(u){s.rot=Math.PI*u*u;s.x=x-7+7*u;s.hoch=h0+38*u});var t0=uhr,hg=true;L.neben.push(function(){if(hg)s.rot=Math.PI+Math.sin((uhr-t0)*2.6)*.13;return !hg});s.col=10;yield*warte(.9);L.sag(0,s);yield*warte(2.4);s.col=11;L.sag(1,andere(L,s.x,s.y));yield*warte(1.9);hg=false;s.rot=Math.PI;s.col=3;yield*warte(.34,function(u){s.hoch=64-10*u*u});wirf('course','staub',x,y,y+2,6);s.haengt=false;blitz(L,x,y-6,7);
  s.pf=1;s.hoch=0;yield*warte(.2,function(u){s.rot=Math.PI-u*P2});s.stern=1;s.col=8;yield*warte(1.1);yield*auf(s);s.heim=[x-8,y]}});
szene({id:'sackritt',b:'course',besetze:function(c){c=c.filter(function(q){return q.station===1&&q.ph===1});return c.length?[c[0]]:null},spiele:function*(L,s){s.np=0;var S=root.L4KBAHN.saecke()[0],an=true;s.row=0;yield*warte(.5);yield*geh(s,205,848,70);S.ruck=.5;s.col=3;s.haengt=true;var y0=s.y;
  L.neben.push(function(){if(!an)return true;var d=S.tiefe(0);s.x=209;s.y=y0+d*.5;s.vor=.7;s.hoch=15+Math.abs(d)*.22;s.col=(uhr*7|0)&1?3:5;s.pf=0;s.rot=d*.004;return false});yield*warte(.7);L.sag(0,s);yield*warte(2.3);L.sag(1,andere(L,s.x,s.y));yield*warte(1.8);an=false;s.haengt=false;S.ruck=.6;s.y=y0;s.vor=0;yield*wurf(s,'course',-1,12,16,.45,y0+6);s.stern=1;yield*warte(1.3);yield*auf(s);s.heim=[194,848]}});
// ── Balken ──
szene({id:'hand',b:'beam',besetze:function(c){return c.length?{l:[],m:c[0]}:null},spiele:function*(L){var h={u:0,w:0},x=700,y=919,l=L.ding({x:x-26,y:y-62,w:56,h:68},y,function(g,t){var n=Math.round(44*h.u),i;if(n<1)return;R(g,x-10,y-1,20,2,'#2b1d11');R(g,x-14,y+1,28,1,'#7c6040');for(i=0;i<n-8;i++){R(g,x-4,y-1-i,9,1,'#2b1d11');R(g,x-3,y-1-i,7,1,'#8a6840');R(g,x-3,y-1-i,2,1,'#b48e5e');if(i%6===3)R(g,x+1,y-1-i,2,1,'#573d24')}
    if(n>8){var T0=y-n;R(g,x-6,T0,13,10,'#2b1d11');R(g,x-5,T0+1,11,8,'#a17d50');for(i=0;i<3;i++)R(g,x-4,T0+2+i*2,9,1,'#573d24');g.save();g.translate(x,T0+5);g.rotate(Math.sin(t*5)*.28*h.w);R(g,-1,-26,3,30,O);R(g,0,-25,1,28,'#b08a55');for(i=0;i<20;i++){var w=Math.round(Math.sin(t*9+i*.5)*1.6);R(g,2+i,-25+w,1,12,i%7===6?'#b9ae92':'#efe8d6')}R(g,7,-21,3,2,'#6b4e2f');R(g,14,-17,4,3,'#6b4e2f');g.restore()}});
  yield*warte(.9,function(u,z){if(zf()<DT*5)wirf('beam','spritzer',x,y-3,y+2,1,0,.4)});wirf('beam','spritzer',x,y-6,y+2,6,0,.9);yield*warte(.5,function(u){h.u=u*(2-u)});h.w=1;yield*warte(.8);L.sag(0,andere(L,x,y));yield*warte(2.2);L.sag(1,{x:x,y:y-4});yield*warte(1.9);h.w=.2;yield*warte(.8,function(u){h.u=1-u*u});wirf('beam','spritzer',x,y-3,y+2,4,0,.6);yield*warte(.3)}});
szene({id:'ruhig',b:'beam',n:2,besetze:function(c){return paar(c,function(q){return !q.seite})},spiele:function*(L,s,g){var p=s.c.p,i,a=[s,g];a.forEach(function(q){q.vor=.3;q.haengt=true;q.pf=0});s.row=0;g.row=1;s.col=g.col=8;yield*warte(.5);L.sag(0,s);yield*warte(1.5);L.sag(1,g);yield*warte(3,function(u,z){var w=.02+.34*u*u;s.rot=Math.sin(z*(4+4*u))*w;g.rot=-Math.sin(z*(4+4*u)+.3)*w;s.col=g.col=z>1.4?((z*8|0)&1?2:6):8;p.a0=2*u;p.t0=p.zeit});
  // beide zugleich: ab hier fallen sie nach den Regeln der Halle in den Matsch
  a.forEach(function(q,k){var m=q.c.m;q.rot=0;q.c.gib(q.x,q.heim[1]);q.frei=true;q.weg=true;q.f.aus=true;m.rot=0;m.z2='faellt';m.t=0;m.fx=m.x;m.fr=k?1:-1;m.pf=1;m.rate=5;m.rotz=-P2*1.1});p.z='warten';p.warte=1;yield*warte(1.6);L.sag(2,andere(L,p.x,p.y)||{x:p.x,y:p.y});yield*warte(2)}});
szene({id:'angeln',b:'beam',besetze:function(c){return c.length?[c[0]]:null},spiele:function*(L,s){var ri=s.c.seite?1:-1,v={z:0,f:0},sx=s.x,sy=s.y;s.haengt=true;s.row=ri>0?0:1;s.vor=.5;s.col=9;s.hoch=8;s.sitzend=true;var l=L.ding({x:s.x-60,y:s.y-78,w:122,h:104},s.y+16,function(g,t){var x0=sx+ri*6,y0=sy-34,x1=sx+ri*36,y1=sy-60+Math.round(v.z*9),i;for(i=0;i<=22;i++){var u=i/22;R(g,Math.round(x0+(x1-x0)*u),Math.round(y0+(y1-y0)*u-Math.sin(u*3.14)*(5-v.z*7)),2,2,i<4?'#8d7443':'#a98048')}
    var ex=x1,ey=Math.round(sy+14-v.f*50),n=ey-y1;for(i=0;i<n;i+=2)R(g,Math.round(ex+Math.sin(i*.12+t*3)*(v.f?1.5:.6)),y1+i,1,1,'#e8e2d2');if(v.f>0){R(g,ex-7,ey,14,6,O);R(g,ex-6,ey+1,12,3,'#6b4e2f');R(g,ex-3,ey-4,2,5,'#8a5a30');R(g,ex+3,ey-3,2,4,'#8a5a30');if((t*5|0)&1)R(g,ex-2,ey+7,1,3,'#573d24')}else{R(g,ex-6,ey,12,1,'#7c6040');R(g,ex-1,ey-3,3,4,'#8e2a1c');R(g,ex-1,ey-3,3,1,'#efe8d6')}});
  yield*warte(1.8);L.sag(0,s);yield*warte(2);yield*warte(1,function(u,z){v.z=(z*9|0)&1?1:.3});v.z=1;wirf('beam','spritzer',sx+ri*36,sy+12,sy+16,5,0,.8);yield*warte(.45,function(u){v.f=u;v.z=1-u});yield*warte(.5);L.sag(1,s);yield*warte(1.9);L.sag(2,andere(L,s.x,s.y));yield*warte(1.6);L.weg(l);s.sitzend=false;s.col=8;s.hoch=20;s.vor=.3;s.heim=[sx,sy]}});
// ── Faustkeller ──
szene({id:'mauer',b:'fists',besetze:function(c){c=c.filter(function(q){return q.platz<4});return c.length?[c[0]]:null},spiele:function*(L,s){var x=s.x+(s.c.seite?14:-10),an=0;L.sag(0,s);yield*geh(s,x,819,96);s.row=s.c.seite;var ri=s.row?-1:1;lade(s,'boxen');yield*warte(.35);for(var i=0;i<2;i++){s.col=1;yield*warte(.14,function(u){s.dx=-ri*4*u});s.col=2;yield*warte(.06,function(u){s.dx=ri*7*u});blitz(L,s.x+ri*17,s.y-36,i?9:5);wirf('fists','staub',s.x+ri*15,s.y-36,s.y+1,4,-ri);wirf('fists','splitter',s.x+ri*15,s.y-36,s.y+4,2,-ri);yield*warte(.24,function(u){s.dx=ri*7*(1-u)})}
  s.dx=0;s.lade=null;s.col=11;yield*warte(.5);s.stern=1;L.sag(1,s);var x0=s.x;s.pf=0;s.amKoerper=function(g,t){var w=(t*16|0)&1;R(g,ri*9-3,-34+w*3,7,7,'#7a2a1c');R(g,ri*9-2,-33+w*3,5,5,'#d8604a');R(g,ri*9-2,-33+w*3,2,2,'#f0a890')};yield*warte(1.8,function(u,z){s.hoch=Math.abs(Math.sin(z*10))*7;s.rot=Math.sin(z*10)*.07;s.row=z*2&1});s.rot=0;s.hoch=0;s.stern=0;s.x=x0;L.sag(2,andere(L,s.x,s.y));yield*warte(1.4);s.amKoerper=null;yield*geh(s,s.heim[0],s.heim[1],44)}});
szene({id:'selbst',b:'fists',besetze:function(c){c=c.filter(function(q){return q.platz!==3});return c.length?[c[0]]:null},spiele:function*(L,s){s.row=s.c.seite;var ri=s.row?-1:1,b;lade(s,'boxen');L.sag(0,s);yield*warte(.5);yield*warte(2.2,function(u,z){b=streif(s,'boxen');if(b){s.b=b;s.scol=Math.floor(z*13)%12}else{s.b=null;s.col=(z*9|0)&1?2:6}s.dx=Math.round(Math.sin(z*11)*3);s.hoch=(z*7|0)&1});s.hoch=0;s.dx=0;s.b=null;s.col=1;yield*warte(.3);s.col=2;blitz(L,s.x+ri*3,s.y-47,9);wirf('fists','schweiss',s.x,s.y-50,s.y+4,6,-ri,.8);wirf('fists','splitter',s.x,s.y-46,s.y+4,1,-ri);s.lade=null;
  yield*warte(.18,function(u){s.hoch=9*u});s.hoch=0;yield*wurf(s,'fists',-ri,8,12,.4);s.stern=1;yield*warte(.8);L.sag(1,s);yield*warte(1.9);L.sag(2,andere(L,s.x,s.y));yield*warte(1.2);yield*auf(s);yield*geh(s,s.heim[0],s.heim[1])}});
szene({id:'tanz',b:'fists',n:2,besetze:function(c){return paar(c,function(q){return !q.seite})},spiele:function*(L,s,g){var mx=(s.x+g.x)/2,y=s.y;yield*alle(geh(s,mx-9,y,36),geh(g,mx+9,g.y,36));s.row=0;g.row=1;s.pf=g.pf=0;L.ding({x:mx-34,y:y-88,w:70,h:40},y+3,function(n,t){for(var i=0;i<3;i++){var v=(t*.4+i/3)%1;note(n,Math.round(mx-14+i*14+Math.sin(t*3+i)*4),Math.round(y-54-v*24),v>.75?'rgba(243,223,168,.4)':'#f3dfa8')}});
  yield*warte(2,function(u,z){var w=Math.sin(z*3);s.rot=w*.09;g.rot=w*.09;s.dx=g.dx=Math.round(w*6);s.col=g.col=8});L.sag(0,s);yield*warte(2.2,function(u,z){var w=Math.sin((z+2)*3);s.rot=w*.09;g.rot=w*.09;s.dx=g.dx=Math.round(w*6)});L.sag(1,g);yield*warte(2.2,function(u,z){var w=Math.sin((z+4.2)*3);s.rot=w*.09;g.rot=w*.09;s.dx=g.dx=Math.round(w*6)});s.rot=g.rot=s.dx=g.dx=0;s.col=g.col=10;L.sag(2,andere(L,mx,y));yield*warte(.9);
  yield*alle(hopp(s,8,.25,-9),hopp(g,8,.25,9));yield*warte(.4);yield*alle(geh(s,s.heim[0],s.heim[1],70),geh(g,g.heim[0],g.heim[1],70));s.row=0;g.row=1}});
// ── Bänke ──
szene({id:'puppenschlaf',b:'benches',n:2,besetze:function(c){var a=c.filter(function(q){return q.y<870}),b;for(var i=0;i<a.length;i++)for(var j=0;j<c.length;j++)if(c[j]!==a[i]&&!c[j].matt&&Math.abs(c[j].x-a[i].x)<130){b=c[j];return[a[i],b]}return null},spiele:function*(L,s,h){var x=klemm(s.x,1300,1390),y=s.y+17,t0=-9,a=0;s.zzz=true;s.sitzend=true;yield*warte(1.2);s.sitzend=false;s.hoch=0;s.pf=0;s.col=8;s.x=x;s.y=y;s.row=1;h.sitzend=false;yield*geh(h,h.x,h.y+14,50);yield*geh(h,x-38,y+1,66);h.row=0;lade(h,'hauen');var an=true;
  L.neben.push(function(){s.rot=.05*Math.sin(uhr*1.3)+a*.42*KE.ausschlag(KE.pendel('puppe'),uhr-t0);return !an});yield*warte(.5);L.sag(0,h);yield*warte(1);for(var i=0;i<3;i++){yield*schlag(h,function(){a=1;t0=uhr;wirf('benches','staub',x-6,y-34,y+2,3,1);wirf('benches','stroh',x-4,y-20,y+3,2,1)});yield*warte(.55)}L.sag(1,andere(L,x,y));yield*warte(2);an=false;yield*warte(.05);h.col=10;L.sag(2,s);yield*warte(1.6);
  s.rot=0;h.lade=null;yield*geh(h,h.x,h.y+2,60);yield*geh(h,h.heim[0],h.heim[1]+13,60);h.y=h.heim[1];h.col=9;h.sitzend=true;s.zzz=false;yield*geh(s,s.heim[0],s.heim[1]+6,40)}});
szene({id:'brei',b:'benches',besetze:function(c){return c.length?[c[0]]:null},spiele:function*(L,s){var ph=0,b={y:0,x:0},dreck=0;s.sitzend=true;s.row=0;function napf(g,x,y,um){if(um){R(g,x-8,y-5,16,3,O);R(g,x-6,y-9,12,5,O);R(g,x-5,y-8,10,4,'#8a5a33');R(g,x-7,y-4,14,1,'#b98b55')}else{R(g,x-8,y-6,16,3,O);R(g,x-7,y-6,14,2,'#d8ccac');R(g,x-6,y-4,12,5,O);R(g,x-5,y-4,10,4,'#8a5a33');R(g,x-5,y-4,3,4,'#b98b55')}}
  s.deko=function(g,x,y){var kx=x,ky=kopf(s)[1];if(ph===0)napf(g,kx+10,ky+27);else if(ph===1||ph===2){napf(g,kx+2,ky-9,true);if(ph===2){R(g,kx-4,ky-14+b.y,12,6,'#a89c7c');R(g,kx-3,ky-14+b.y,9,4,'#e3d8b8')}}else if(dreck){R(g,kx-9,ky-2,17,7,'#a89c7c');R(g,kx-8,ky-3,15,7,'#e3d8b8');R(g,kx-8,ky+4,4,7,'#d8ccac');R(g,kx+3,ky+3,5,11,'#e3d8b8');R(g,kx-1,ky+4,2,4,'#d8ccac');R(g,kx-5,ky-1,4,2,'#f3ecd6');napf(g,kx+12,ky+30)}};
  yield*warte(1);L.sag(0,s);yield*warte(1.6);ph=1;yield*warte(.9);yield*warte(.7,function(u,z){s.dx=(z*16|0)&1?1:-1});s.dx=0;s.row=1;yield*warte(.7);s.row=0;yield*warte(.5);ph=2;b.y=8;yield*warte(.14,function(u){b.y=6+8*u});ph=3;dreck=1;wirf('benches','staub',s.x,s.y-34,s.y+2,3);wirf('benches','spritzer',s.x,s.y-30,s.y+3,3);yield*warte(1.3);L.sag(1,s);yield*warte(1.8);L.sag(2,andere(L,s.x,s.y));yield*warte(1.6)}});
// ── mit dem Drillmeister ──
function drillFrei(b){return D0.s&&DB&&!D0.spielt&&D0.z==='steht'&&D0.hier===b?D0.s:null}
szene({id:'vormachen',b:'dummies',besetze:function(c){var P=null,w=null,s=drillFrei('dummies');if(!s)return null;grube().puppen().forEach(function(q){if(P||q.platz<8||q.art!=='brett'&&q.art!=='ruest'||q.kopf&&q.kopf!=='drauf')return;if(!q.ueb)P=q;else c.forEach(function(x){if(!P&&x.P===q){P=q;w=x}})});return P?{l:w?[w]:[],P:P}:null},spiele:function*(L,w){L.drill=true;var s=D0.s,P=L.wahl.P,x0=s.x,y0=s.y;D0.spielt=true;if(w){L.neben.push((function(){var i=geh(w,w.x-32,w.y-11,50),aus=false;return function(){if(!aus&&i.next().done){aus=true;w.row=0;w.col=10}return aus}})())}
  yield*geh(s,P.x-40,P.y+6,70);s.row=0;L.sag(0,s);yield*warte(1.9);s.row=1;s.col=10;yield*warte(.4);s.row=0;yield*warte(.3,function(u){s.dx=-6*u;s.col=1});yield*warte(.07,function(u){s.dx=-6+18*u;s.col=2});P.treffer(1,1,'overhead');blitz(L,P.x+P.hx,P.y-38,8);yield*warte(.3,function(u){s.dx=12*(1-u)});s.dx=0;s.row=1;s.col=8;yield*warte(.45);P.treffer(1,-1);blitz(L,s.x+10,s.y-42,9);yield*wurf(s,'dummies',-1,10,18,.45);s.stern=1;yield*warte(1.2);L.sag(1,s);yield*warte(2.4);yield*auf(s);yield*geh(s,x0,y0,76)}});
szene({id:'wecken',b:'benches',besetze:function(c){var s=drillFrei('benches');c=c.filter(function(q){return q.y>860});return s&&c.length?[c[0]]:null},spiele:function*(L,w){L.drill=true;var s=D0.s,x0=s.x,y0=s.y;D0.spielt=true;w.sitzend=true;w.zzz=true;yield*geh(s,w.x+(w.x>1350?-30:30),w.y+16,44);s.row=w.x<s.x?1:0;yield*warte(.6);L.sag(0,s);w.zzz=false;w.sitzend=false;w.col=2;wirf('benches','staub',w.x,w.y,w.y+2,5);w.pf=1;yield*warte(.6,function(u){w.hoch=10+58*4*u*(1-u)*.8;w.rot=6.283*u;w.row=0});w.rot=0;w.hoch=0;w.y+=9;w.col=8;wirf('benches','staub',w.x,w.y,w.y+2,6);w.stern=1;
  yield*warte(.8);L.sag(1,w);yield*warte(1.8);w.stern=0;s.col=10;L.sag(2,s);yield*warte(1.8);yield*alle(geh(s,x0,y0,60),(function*(){yield*geh(w,w.heim[0],w.heim[1]+4,40)})())}});

// ══════ Drillmeister ══════
var DB=null,DHOLT=false,D0={s:null},KAp=null;
function anschluss(){if(KAp)return KAp;var S=root.AT3SPIEL,A=S&&(S.anschluss||S.lf&&S.lf.anschluss);if(A)return KAp=A().then(function(k){return{k:k,b:''}});
 if(root.AT3Kampf)return KAp=Promise.resolve({k:root.AT3Kampf,b:BASIS+'../../'});return KAp=new Promise(function(ok,no){var s=D.createElement('script');s.src=BASIS+'../../kampfanschluss.js'+(V?'?v='+V:'');s.onload=function(){ok({k:root.AT3Kampf,b:BASIS+'../../'})};s.onerror=function(){KAp=null;no(new Error('kampfanschluss.js'))};D.head.appendChild(s)})}
// feste Werte, keine Kopie eines eigenen Gladiators: alt, breit, kahl, mit Keule und einem geborgten Schulterstück
function drillG(){var b={},st={};'head neck chest belly ls rs lua rua lfa rfa lh rh lt rt lsh rsh lf rf'.split(' ').forEach(function(k){b[k]={hp:100,max:100,strength:46,agility:30,robust:40,protection:0,pain:0,bleed:0,grade:0,chronic:0,missing:false,injury:'',wounds:[]}});'strength stamina condition agility dexterity reflex precision block balance toughness pain will aggression tactics teamwork experience morale'.split(' ').forEach(function(k){st[k]=40});
 function t(k,d,m){return{id:'drill-'+d,kind:k,def:d,q:1,material:m,durability:100,maxDurability:100,blood:0,up:{sharp:0,durable:0,balance:0,penetration:0}}}
 return{id:'drillmaster',name:'The Drillmaster',age:58,height:186,weight:104,arm:80,leg:96,fat:24,muscle:58,armStrength:60,potential:60,fatigue:0,blood:100,fame:0,traits:[],skills:{},mastery:{},moves:{},stats:st,body:b,scars:[],role:'Soldat',
  equipment:{weapon:null,secondary:null,shield:null,armor:{}},enemyGear:{weapon:t('weapon','club','wood'),secondary:null,shield:null,armor:{leftshoulder:t('armor','leftshoulder','metal')}},appearance:{skin:'#b9774f',shade:'#7d4a30',hair:'#cfcabd',style:5,beard:2,cloth:'#7c2115',voice:1}}}
function drillHolen(){if(DB||DHOLT)return;DHOLT=true;anschluss().then(function(a){var k=a.k.starteKern(a.b,V);return k.bereit.then(function(){return new Promise(function(ok,no){var n=++a.k.nr;a.k.warte[n]={ok:ok,nein:no};k.w.postMessage({art:'ludusbild',nr:n,wunsch:{gs:[{id:'drill',g:drillG()}],schmal:1}})})})}).then(function(r){DHOLT=false;DB=r&&r.bilder&&r.bilder[0]||null;if(!DB)M.fehler='Drillmeister: kein Bild';else if(K)drillAn()},function(e){DHOLT=false;M.fehler='Drillmeister: '+(e&&e.message||e)})}
var POSTEN={stairs:62,dummies:34,range:-284,strength:-82,pit:-70,wall:-62,course:22,beam:-74,fists:84,benches:22};      // neben dem Gangknoten der Halle: am Rand, damit er keine Reihe verdeckt
function posten(b){var k=KE.NETZ.knoten.filter(function(q){return q.id==='m-'+b})[0];return k?[k.x+(POSTEN[b]||0),k.y+9]:null}
function drillAn(){if(D0.s||!K||!DB)return;var s=figur('drill',T('drill').name,null);s.drill=true;s.f.drill=true;s.f.tippen=function(){var d=T('drill');U.hinweis(d.name+'. '+d.sub[zf()*d.sub.length|0])};D0={s:s,z:'steht',t:1.5,hier:'stairs',weg:null,wi:0,spielt:false,rede:0,n:0};s.x=posten('stairs')[0];s.y=posten('stairs')[1];zeig(s)}
function drillZiel(){var da=HALLEN.filter(function(b){return b!==D0.hier}),sicht=da.filter(zu),leer=(KE.zuSehen||KE.schicht)(),voll=da.filter(function(b){return(leer[b]||[]).length});if(zu(D0.hier)&&D0.hier!=='stairs'&&!sicht.length&&D0.n<3)return D0.hier;var l=sicht.length&&zf()<.75?sicht:voll.length?voll:da;return wahl(l)}
function drillRede(){var b=D0.hier,l=(KE.zuSehen||KE.schicht)()[b]||[],t=b==='stairs'||!l.length?TX['drill.leer']:zf()<.78?TX['drill.'+b]:TX['drill.alle'],z=nimmSpruch(t)||nimmSpruch(TX['drill.alle']);if(!z)return 0;var s=D0.s,ko=kopf(s);if(!imBild(s))return 0;return blase(ko[0],ko[1]-8,z[0],0,wo(s))}
function imBild(s){var a=K.welt(0,0),c=K.kamera(),b=K.welt(c.cw,c.ch);return s.x>a.x+10&&s.x<b.x-10&&s.y>a.y+50&&s.y<b.y+4}
function drillTakt(){var d=D0,s=d.s;if(!s)return;if(!d.spielt){if(d.z==='steht'){d.t-=DT;var h=Math.floor(uhr/1.6);s.col=hs(h,3,631)<.3?10:hs(h,3,631)<.55?11:8;if(hs(h,5,631)<.2)s.row=h&1;if(d.rede>0){d.rede-=DT;if(d.rede<=0&&K.kamera().z>=GROB)if(!LAUF.some(function(L){return L.b===d.hier}))drillRede();else d.rede=2.5}
   if(d.t<=0&&!(LAUF.some(function(L){return L.b===d.hier}))){var b=drillZiel();if(b===d.hier){d.n++;d.t=von(8,13);d.rede=von(.6,2)}else{var p=posten(b),w=K.weg({x:s.x,y:s.y},{x:p[0],y:p[1]})||[];d.weg=w.slice(1).map(function(q){return[q.x,q.y+(q===w[w.length-1]?0:5)]});if(d.weg.length>2){var q0=d.weg[0],q1=d.weg[1];if((q0[0]-s.x)*(q1[0]-q0[0])<0&&Math.abs(q1[1]-s.y)<24)d.weg.shift()}d.wi=0;d.z='geht';d.ziel=b;d.n=0}}}
  else{var q=d.weg[d.wi],dx=q[0]-s.x,dy=q[1]-s.y,di=Math.hypot(dx,dy),v=(imBild(s)?62:150)*DT;if(di<=v){s.x=q[0];s.y=q[1];d.wi++;if(d.wi>=d.weg.length){d.z='steht';d.hier=d.ziel;d.t=von(11,19);d.rede=von(.7,2.2);s.row=zf()<.5?0:1}}else{s.x+=dx/di*v;s.y+=dy/di*v;if(Math.abs(dx)>1)s.row=dx<0?1:0;s.lauf+=v;s.col=Math.floor(s.lauf/5)&7}}}
 zeig(s)}

// ══════ Takt ══════
function T(k){return TX&&TX[k]!=null?TX[k]:k}
function sitzHoehe(s){var b=s.f.b;return Math.max(0,18-(b&&b.sitz||10))}
function takt(dt,t){if(!K)return;DT=dt;uhr+=dt;blasenTakt();var i,j,L;
 for(i=LAUF.length-1;i>=0;i--){L=LAUF[i];L.t+=dt;var fertig=false;try{for(j=L.neben.length-1;j>=0;j--)if(L.neben[j]())L.neben.splice(j,1);fertig=L.lauf.next().done}catch(e){fertig=true;M.fehler=L.id+': '+(e&&e.stack||e);if(root.console)console.warn('UG6:',e)}
  if(L.t>(L.def.lang||26)){fertig=true;M.fehler=L.id+': zu lang'}
  if(fertig){ende(L);continue}
  for(j=0;j<L.akt.length;j++){var s=L.akt[j];if(s.frei)continue;if(s.lade)LU()&&LU().uebung&&LU().uebung(s.id,s.lade,s.row);if(s.sitzend){s.col=9;s.hoch=s.c.hoch?s.hoch:sitzHoehe(s)}zeig(s)}}
 drillTakt();if(TX)regie()}
function an(k){K=k;uhr=0;LAUF=[];naechste=ERSTE;GEWARTET=false;D0={s:null};HALL.bis=-9;blasenAn();U.takt(takt);panneHeute();      // rund 20 ms bei 100 Leuten, darum schon in der Abblende
 if(DB){if(TX)drillAn()}else drillHolen();
 // Werkzeuge rufen wechsel() der Hallen von Hand: vorher alles zurückgeben
 HALLEN.forEach(function(b){var d=KE._def[b];if(!d||!d.wechsel||d.wechsel.ug6)return;var alt=d.wechsel;d.wechsel=function(){abbruch();GEWARTET=false;return alt.apply(this,arguments)};d.wechsel.ug6=true})}
function aus(){K=null;LAUF=[];BL=[];D0={s:null}}
if(root.addEventListener){root.addEventListener('ludus4u:auf',function(e){if(e.detail&&e.detail.id==='keller')an(U.instanz());else aus()});root.addEventListener('ludus4u:zu',aus)}

root.L4KSZENEN={bau:{warte:warte,alle:alle,geh:geh,sitz:sitz,hopp:hopp,kipp:kipp,auf:auf,wurf:wurf,schau:schau,blitz:blitz,klinge:klinge,pfeil:pfeil,note:note,wirf:wirf,figur:figur,wo:wo,cand:cand,starte:starte,dt:function(){return DT},laeuft:function(L){return LAUF.indexOf(L)>=0},      // KM7
  frei:function(b){return !!K&&!GEWARTET&&LAUF.length<MAX&&K.kamera().z>=GROB&&!LAUF.some(function(L){return L.b===b})},drillmeister:function(){return D0.s&&DB&&!D0.spielt&&D0.z==='steht'?D0:null}},
 szenen:SZ,haelt:haelt,abbruch:abbruch,mess:M,PAUSE:PAUSE,laeuft:function(){return LAUF.map(function(L){return{id:L.id,b:L.b,t:L.t,akt:L.akt.map(function(s){return s.id})}})},
 drill:function(){return D0},drillG:drillG,nimmSpruch:nimmSpruch,gesagt:gesagt,merke:merke,gedaechtnis:function(){return SAGT},panne:panneHeute,blasen:function(){return BL},darsteller:function(){return LAUF.reduce(function(a,L){return a.concat(L.akt)},[])},
 // Werkzeuge: eine Szene sofort spielen (null, wenn gerade niemand passt), Regie anhalten
 spiele:function(id){var d=SZ.filter(function(q){return q.id===id})[0];if(!d||!K||!TX)return null;var w=versuche(d);return w?starte(d,w):null},ruhe:function(v){if(root.L4KBANDSZENEN)root.L4KBANDSZENEN.ruhe(v);naechste=v===false?uhr:1e9;if(v!==false)PT={tag:tagJetzt(),seed:LU()&&LU().quelle&&LU().quelle()?LU().quelle().seed:null,p:null}},drillNach:function(b){var p=posten(b),s=D0.s;if(!s)return false;s.x=p[0];s.y=p[1];D0.hier=b;D0.z='steht';D0.t=1e9;D0.rede=0;return true},
 bereit:(root.fetch?root.fetch(BASIS+'../../sprache/unten-keller-szenen-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j}):Promise.reject(new Error('fetch'))).catch(function(e){if(root.console)console.warn('UG6 texts:',e)})};
// KM7: die Szenen der Kellerband gehören dazu, vor dem ersten Besuch geladen
if(D&&D.createElement&&D.head&&!/[?&](km|km4|km5|km7)=0(?![0-9])/.test(root.location&&root.location.search||'')){var km7=D.createElement('script');km7.src=BASIS+'keller-band-szenen.js'+(V?'?v='+V:'');D.head.appendChild(km7)}
})(typeof self!=='undefined'?self:this);
