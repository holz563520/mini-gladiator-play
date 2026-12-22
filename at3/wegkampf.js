// WAS DIE DATEI TUT: Kampf der Wegelagerer auf dem echten Kartenstück (Arena Theory 3.0, Schritt WL7, WEGELAGERER_FAHRPLAN.md, self.AT3WEGKAMPF). Ansehen (kampffenster.js) und „nur Ergebnis“
// (kampfkern.js) rufen dieselbe Datei: dieselben Bäume, Felsen, Wagen und dasselbe Wasser aus wegplatz.js (WL1), dieselben Startplätze, dieselben Wege. 1.0 bleibt unverändert, hier wird nur umhüllt.
//  auftrag({id, seed, bande, gruppe, gegner, platz, uhr, richtung, titel})  Hauptkern: gewöhnlicher Kampfauftrag (kampfanschluss.js) mit dem Feld wl = Modus „wegelager“. Danach KA.rechne oder KA.fenster.
//     bande, gegner = Teams für KA.auftrag (gegner = AT3WEGBEUTE.kaempfer(gruppe, seed)), platz = Antwort „wegplatz“ der Karte, uhr = Tick oder 'tag'|'abend'|'nacht', richtung wie wegplatz.js start.
//     Fehlt das Kartenstück oder ist der Schritt aus, bleibt es ein gewöhnlicher Kampf in der Arena (kein Feld wl).
//  an(M, wl, spec) vor AN.build, aus(M) danach (Kampfkern). bilder(wl) lädt und malt vorher im Fenster: Boden in Häppchen, Ochsen und Karren je einmal.
// Wege: Die Kämpfer aus 1.0 laufen geradeaus auf ihr Ziel zu. Steht etwas dazwischen, führt sie hier ein Wegfeld (Abstand zum Ziel je Rasterzelle) um Baum, Wagen und Ufer herum; Schützen gehen so weit, bis
//  die Schussbahn frei ist. Pfeile fliegen über Wasser, Bäume und Wagen halten sie auf. Gerät doch einmal jemand in eine abgeschnittene Ecke, geht er von dort zurück aufs Feld: Niemand hängt.
// Keine Ränge, kein Urteil der Menge: Wer liegt oder sich ergibt, bleibt am Leben (und ist Zeuge, WL2). Karren und Ochsen stehen auf der Straße und kämpfen nicht.
// Kosten: Rechnung hängt nur an Kämpfern und Hindernissen des Felds; ein Wegfeld je Ziel höchstens alle 0,4 s. Würfelt nie, darum gleicher Auftrag = gleiches Ergebnis.
// Zahlen sind Vorschläge (Regel 11). Notausschalter ?wl7=0, ?wl1=0 oder ?wl=0.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,AUS=/[?&]wl[17]?=0(?![0-9])/.test(root.location&&root.location.search||'');
function WP(){return root.AT3WEGPLATZ||(NODE?require('./wegplatz.js'):null)}
function KA(){return root.AT3Kampf||(NODE?require('./kampfanschluss.js'):null)}

// ═══ Auftrag ═══
function auftrag(o){var gr=o.gruppe||{},a=KA().auftrag(o.id,o.seed,{blau:o.bande,rot:o.gegner},o.titel||'Ambush'),p=o.platz;if(AUS||!p||p.fehlt||!p.dinge)return a;
 a.spec.blue.forEach(function(u){if(u.g)u.g.enemy=false});a.spec.red.forEach(function(u){if(u.g)u.g.enemy=true});      // wie das Kampffenster, sonst rechnet der Kampfkern die Ausdauer anders
 a.wl={platz:p,uhr:o.uhr,richtung:o.richtung,wagen:gr.wagen|0,ochsen:(gr.ochsen||[]).map(function(x){return{sorte:x.sorte,name:x.name}}),klasse:gr.klasse||''};return a}

// ═══ Lage: Hindernisse, Plätze, Wegraster ═══
// Gespann in Einheiten der Figuren (81 = 180 cm), Mitte = Punkt auf der Straße: Ochse vorn, Karren dahinter. MASS verkleinert es, damit auch ein Zug auf die Straße passt.
var MASS=.8,NEIG=.45,OCHSE=62,KARREN=-66,TEILE=[[88,15],[62,18],[34,17],[-46,25],[-84,25]],ABSTAND=[205,112,.8];
var Z=10,GB=104,GH=72,N=GB*GH,LUFT=15,BL=92,BR=948,BO=146,BU=626;      // Raster wie die Platzsuche in wegplatz.js; Rand = Feldgrenze von 1.0 (sim.js move) samt Kämpfer
function gx(q){return(q%GB+.5)*Z}function gy(q){return((q/GB|0)+.5)*Z}
function zelle(x,y){var i=x/Z|0,j=y/Z|0;return j*GB+i}
// Punkt u Einheiten vor der Mitte des Gespanns; die Karte schaut schräg von oben, darum sind Wege in die Tiefe kürzer
function achse(w,u){var th=Math.atan2(Math.sin(w.a)/NEIG,Math.cos(w.a));return{x:w.x+Math.cos(th)*u*MASS,y:w.y+Math.sin(th)*u*MASS*NEIG,th:th}}
function raster(L){var g=new Uint8Array(N),K=L.fest.concat(L.wasser),q,k;for(q=0;q<N;q++){var x=gx(q),y=gy(q);if(x<BL||x>BR||y<BO||y>BU){g[q]=1;continue}
  for(k=0;k<K.length;k++){var h=K[k];if(h.hp>0&&h.r&&Math.hypot(h.x-x,h.y-y)<h.r+LUFT){g[q]=1;break}}if(!g[q]&&WP().nassBei(L.b,x,y))g[q]=1}
 var T=new Int16Array(N),n=0,gr=[0];for(q=0;q<N;q++)if(!g[q]&&!T[q]){n++;T[q]=n;var Q=[q];for(k=0;k<Q.length;k++){var c=Q[k];[c+1,c-1,c+GB,c-GB].forEach(function(e){if(!g[e]&&!T[e]){T[e]=n;Q.push(e)}})}gr[n]=Q.length}
 L.g=g;L.T=T;L.gross=gr;return L}
function haupt(L,P){var z={},b=1;P.forEach(function(p){var t=L.T[zelle(p.x,p.y)];if(t)z[t]=(z[t]||0)+1});for(var t in z)if(z[t]>(z[b]||0)||!z[b])b=+t;return L.haupt=Object.keys(z).length?b:L.gross.indexOf(Math.max.apply(null,L.gross))}
function lage(wl,nB,nG){var P=WP(),b=P.baue(wl.platz,wl.uhr),S=P.start(b,{bande:nB,gegner:nG,wagen:wl.wagen|0,richtung:wl.richtung,gespann:ABSTAND}),H=P.hindernisse(b),L={b:b,wasser:H.filter(function(h){return h.wasser}),gespanne:S.wagen};
 var baum=H.filter(function(h){return !h.wasser}),kern=[],ganz=[];S.wagen.forEach(function(w){var m=achse(w,KARREN);kern.push({x:m.x,y:m.y,r:22,type:'none',hp:9999});TEILE.forEach(function(t){var p=achse(w,t[0]);ganz.push({x:p.x,y:p.y,r:Math.round(t[1]*MASS),type:'none',hp:9999})})});
 // Erst das ganze Gespann als Hindernis; schneidet es das Feld entzwei, nur der Karren; sonst sperrt gar kein Wagen
 var alle=S.bande.concat(S.gegner);[ganz,kern,[]].some(function(w){L.fest=baum.concat(w);raster(L);haupt(L,alle);return plaetze()});
 function plaetze(){var da=[],gut=true;function setz(liste,n,anker){var R=[];for(var i=0;i<n;i++){var p=liste[i]||anker||{x:520,y:398,a:0},c=zelle(p.x,p.y);if(L.T[c]!==L.haupt||!liste[i]){var f=naechste(p.x,p.y,da,i<liste.length?30:28);if(f<0)f=naechste(p.x,p.y,[],0);var d=Math.hypot(gx(f)-p.x,gy(f)-p.y);if(liste[i]&&d>90)gut=false;p={x:gx(f),y:gy(f),a:p.a}}da.push(p);R.push(p)}return R}
  L.gegner=setz(S.gegner,nG,S.gegner[0]);L.bande=setz(S.bande,nB,S.bande[0]);return gut}
 function naechste(x,y,da,ab){var be=-1,bd=1e9;for(var q=0;q<N;q++)if(L.T[q]===L.haupt){var d=Math.hypot(gx(q)-x,gy(q)-y);if(d<bd&&!da.some(function(p){return Math.hypot(p.x-gx(q),p.y-gy(q))<ab})){bd=d;be=q}}return be}
 L.nah=function(x,y){return naechste(x,y,[],0)};L.F={};return L}

// ═══ Wege ═══
// Wegfeld: Abstand jeder freien Zelle zur Zielzelle (gerade 5, schräg 7, nie um Ecken), Fächer statt Haufen, darum schnell und immer gleich
var RI=[1,-1,GB,-GB,GB+1,GB-1,1-GB,-1-GB],FACH=[[],[],[],[],[],[],[],[]];
function feld(L,ziel,D){var g=L.g,v=0,leer=0,k;D.fill(32767);D[ziel]=0;for(k=0;k<8;k++)FACH[k].length=0;FACH[0].push(ziel);
 while(leer<8){var F=FACH[v&7];if(!F.length){leer++;v++;continue}leer=0;for(var i=0;i<F.length;i++){var c=F[i];if(D[c]!==v)continue;for(k=0;k<8;k++){var e=c+RI[k],w=v+(k<4?5:7);if(g[e]||D[e]<=w)continue;if(k>3&&(g[c+(RI[k]>0?GB:-GB)]||g[e-(RI[k]>0?GB:-GB)]))continue;D[e]=w;FACH[w&7].push(e)}}F.length=0;v++}return D}
function freieZelle(L,x,y){var c=zelle(x,y);if(L.T[c]===L.haupt)return c;var i=x/Z|0,j=y/Z|0;for(var r=1;r<4;r++){var be=-1,bd=1e9;for(var b=-r;b<=r;b++)for(var a=-r;a<=r;a++){var u=i+a,v=j+b;if(u<0||v<0||u>=GB||v>=GH)continue;var q=v*GB+u;if(L.T[q]!==L.haupt)continue;var d=Math.hypot(gx(q)-x,gy(q)-y);if(d<bd){bd=d;be=q}}if(be>=0)return be}return -1}
function sicht(L,ax,ay,bx,by){var d=Math.hypot(bx-ax,by-ay),n=Math.ceil(d/5);for(var k=1;k<=n;k++)if(L.g[zelle(ax+(bx-ax)*k/n,ay+(by-ay)*k/n)]&&k*5>16)return false;return true}
// Steht etwas zwischen a und t? rand = halbe Breite des Läufers oder Pfeils; die letzten Bildpunkte vor dem Ziel zählen nicht
function versperrt(K,a,t,rand,rest){var dx=t.x-a.x,dy=t.y-a.y,d=Math.hypot(dx,dy);if(d<rest+1)return false;var m=1-rest/d,l2=d*d;for(var i=0;i<K.length;i++){var o=K[i];if(!(o.hp>0)||!o.r)continue;var u=((o.x-a.x)*dx+(o.y-a.y)*dy)/l2;if(u<=0||u>=m)continue;if(Math.hypot(o.x-a.x-u*dx,o.y-a.y-u*dy)<o.r+rand)return true}return false}
function richtung(L,b,a,t){var F=L.F[t.id],c=freieZelle(L,a.x,a.y),z=freieZelle(L,t.x,t.y);if(c<0)return null;if(z<0)z=L.nah(t.x,t.y);      // Ziel liegt in einer Ecke des Felds: bis zur nächsten freien Stelle
 if(!F||F.z!==z&&b.time-F.t>=.4){if(!F)F=L.F[t.id]={D:new Int16Array(N)};feld(L,z,F.D);F.z=z;F.t=b.time}var D=F.D;if(D[c]===32767)return null;
 var weit=c,q=c;for(var s=0;s<16&&D[q]>0;s++){var be=q;for(var k=0;k<8;k++){var e=q+RI[k];if(D[e]<D[be]&&!(k>3&&(L.g[q+(RI[k]>0?GB:-GB)]||L.g[e-(RI[k]>0?GB:-GB)])))be=e}if(be===q)break;q=be;if(s<2||sicht(L,a.x,a.y,gx(q),gy(q)))weit=q}
 var dx=gx(weit)-a.x,dy=gy(weit)-a.y,d=Math.hypot(dx,dy);return d<1?null:[dx/d,dy/d]}

var GEHT={move:1,charge:1,flank:1,circle:1,guard:1,retreat:1},FERN={bow:1,crossbow:1,javelin:1,throwaxe:1,net:1};
// Nach dem Schritt eines Kämpfers (x, y = Ort davor): bleibt er, wo 1.0 ihn hingestellt hat, oder geht er den Umweg?
function lenke(M,b,L,a,x,y,dt){
 if(a.down||a.g.dead||a.surrendered||a.fallTimer>0||a.kneeTimer>0||a.grabbedBy||a.rearFinish||a.finishPush||a.stagger>0||a.dodgeTimer>0||a.jumpTimer>0||a.netTimer>0||a.wind>0||a.swing>0||a.pendingStrike)return;
 // abgeschnittene Ecke (weggestoßen, hinter dem Wagen eingeklemmt): zu Fuß zurück aufs Feld, durch das Hindernis hindurch
 if(freieZelle(L,a.x,a.y)<0){a.wlFest=(a.wlFest||0)+dt;if(a.wlFest>.5){var h=L.nah(a.x,a.y),hx=gx(h)-x,hy=gy(h)-y,hd=Math.hypot(hx,hy)||1,hs=Math.min(hd,70*dt);a.x=x+hx/hd*hs;a.y=y+hy/hd*hs;a.a=Math.atan2(hy,hx);a.state='move'}return}a.wlFest=0;
 if(!GEHT[a.state])return;var t=null;for(var i=0;i<b.actors.length;i++)if(b.actors[i].id===a.target){t=b.actors[i];break}if(!t||t.down||t.g.dead||t.surrendered)return;
 var d=Math.hypot(t.x-a.x,t.y-a.y),w=M.gear(a.g,'weapon'),fern=a.ammo>0&&!a.closeCombat&&!!w&&!!FERN[w.def],ef=a.wlWert,los=false;
 if(!ef||b.time>=ef.bis){var e0=M.effective(a);ef=a.wlWert={range:e0.range,speed:e0.speed,bis:b.time+.25}}      // Reichweite und Tempo (mit Wunden) reichen viermal je Sekunde
 if(fern&&d<ef.range*.94){if(a.state==='retreat'||a.reloadTimer>0)return;los=versperrt(L.fest,a,t,5,4)}
 else if(d>ef.range*.9+t.r&&d>44&&(a.state==='move'||a.state==='charge'||a.wlUm>0||fern&&a.state==='guard'))los=versperrt(L.fest,a,t,a.r-1,26)||versperrt(L.wasser,a,t,a.r-1,26);
 // Will vorwärts und kommt nicht vom Fleck (umgehen, kreisen, ein Kamerad steht im Weg): über das Wegfeld führen; hilft das nicht, schräg daran vorbei, abwechselnd links und rechts
 if(a.state!=='guard'&&d>ef.range*.9+t.r){var o=a.wlOrt;if(!o||Math.hypot(a.x-o[0],a.y-o[1])>12){a.wlOrt=[a.x,a.y,b.time];a.wlMal=a.wlMal>0&&a.wlUm>0?a.wlMal:0}else if(b.time-o[2]>.8){a.wlUm=1.2;a.wlMal=(a.wlMal||0)+1;a.wlOrt=null}}
 if(a.wlUm>0){a.wlUm-=dt;los=los||d>60}
 // kurz weiterführen, sonst zappelt er an der Kante des Baums
 if(los)a.wlBis=b.time+.2;else if(!(a.wlBis>b.time))return;
 var r=richtung(L,b,a,t);if(!r)return;if(a.wlMal>1&&a.wlUm>0){var sw=a.wlMal%2?.9:-.9,cw=Math.cos(sw),dw=Math.sin(sw);r=[r[0]*cw-r[1]*dw,r[0]*dw+r[1]*cw]}var v=ef.speed*(a.state==='charge'?1.7:a.sprinting?1.45:1)*dt;a.x=x+r[0]*v;a.y=y+r[1]*v;a.a=Math.atan2(r[1],r[0]);if(a.state!=='charge')a.state='move';raus(L.fest,a);raus(L.wasser,a);
 a.x=Math.max(78+a.r,Math.min(962-a.r,a.x));a.y=Math.max(132+a.r,Math.min(640-a.r,a.y))}
function raus(K,a){return WP().schieb(K,a,a.r)}

// ═══ Anschluss an 1.0 (Kampfkern und Fenster gleich) ═══
var akt=null;
function huelle(M){if(M.at3Wegkampf)return;M.at3Wegkampf=true;var ul=M.updateLocomotion,cp=M.collisionPairs,sf=M.startFinale;
 function L(){var b=M.s.battle;return b&&akt&&akt.kampf===b?akt:null}
 M.updateLocomotion=function(a,x,y,p,dt){var l=L();if(l&&!M.s.battle.finale)lenke(M,l.kampf,l,a,x,y,dt);return ul.apply(this,arguments)};
 M.collisionPairs=function(){var r=cp.apply(this,arguments),l=L(),b,i,a,W;if(!l||l.kampf.finale)return r;b=l.kampf;
  for(i=0;i<b.actors.length;i++){a=b.actors[i];if(a.g.dead||a.wlFest>.5)continue;for(var k=0;k<4;k++){var x=a.x,y=a.y;raus(l.wasser,a);raus(l.fest,a);if(a.x===x&&a.y===y)break}}
  W=b.groundWeapons;if(W)for(i=W.length-1;i>=0&&i>=W.length-6;i--)if(WP().nassBei(l.b,W[i].x,W[i].y))W.splice(i,1);      // was ins Wasser fällt, ist weg
  if(P.spur)P.spur(b,l);return r};
 M.startFinale=function(){var r=sf.apply(this,arguments),l=L();if(l&&l.kampf.finale)l.kampf.finale.judgments=[];return r}}
// Vor AN.build: das Feld ist eckig wie in der Außenwelt von 1.0 (M.missionBackdrop), der nächste gebaute Kampf bekommt Plätze und Hindernisse
function an(M,wl,spec,bild){var AN=root.AN,bau=AN.build;huelle(M);
 (spec.red||[]).forEach(function(u){if(u.g&&u.g.tuch){if(M.ensureIdentity)M.ensureIdentity(u.g);if(u.g.appearance)u.g.appearance.cloth=u.g.tuch}});
 M.missionBackdrop=bild||function(){};
 AN.build=function(){AN.build=bau;var b=bau.apply(this,arguments),B=b.actors.filter(function(a){return a.team===0}),R=b.actors.filter(function(a){return a.team===1}),L=akt=lage(wl,B.length,R.length);
  // Schützen und zweite Reihe nach hinten: die weitesten Plätze der Bande
  var mx=0,my=0;L.gegner.forEach(function(p){mx+=p.x/L.gegner.length;my+=p.y/L.gegner.length});var PB=L.bande.slice().sort(function(p,q){return Math.hypot(p.x-mx,p.y-my)-Math.hypot(q.x-mx,q.y-my)}),fern=function(a){return a.row==='back'||a.g.role==='Fernkämpfer'?1:0};
  B.slice().sort(function(a,c){return fern(a)-fern(c)||B.indexOf(a)-B.indexOf(c)}).forEach(function(a,i){hin(a,PB[i])});R.forEach(function(a,i){hin(a,L.gegner[i])});
  function hin(a,p){a.x=p.x;a.y=p.y;a.a=p.a}
  L.kampf=b;b.wegelager=true;b.obstacles=L.fest;return b};
 return function(){AN.build=bau}}
function aus(M){akt=null;M.missionBackdrop=null}

// ═══ Bilder (nur im Fenster) ═══
var D=root.document,V=(D&&D.currentScript&&D.currentScript.src||'').split('?v=')[1]||'',RES=2;
function hol(f){return new Promise(function(ja,nein){var s=D.createElement('script');s.src=f+'.js?v='+V;s.onload=ja;s.onerror=function(){nein(new Error(f+' fehlt'))};D.head.appendChild(s)})}
function takt(){return new Promise(function(ja){root.requestAnimationFrame?root.requestAnimationFrame(ja):setTimeout(ja,16);setTimeout(ja,50)})}
function streu(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
// Lädt Zeichner, malt den Boden in Häppchen und jedes Gespann einmal. Fehlt ein Ochsenzeichner, stehen die Wagen nur als Sperre da, der Kampf bleibt derselbe
function bilder(wl,spec){var L=lage(wl,(spec.blue||[]).length,(spec.red||[]).length),B={L:L,boden:null,wagen:[],messung:{boden:0,gespann:0}},M=WP().maler(L.b);
 function boden(){if(M.schritt(3)){B.boden=M.bild;B.messung.boden=M.laengster;return}return takt().then(boden)}
 var p=Promise.resolve().then(boden);if(!L.gespanne.length)return p.then(function(){return B});
 ['stier','stier-koepfe','stier-zug'].forEach(function(f){p=p.then(function(){if(!(f==='stier'?root.STIER:f==='stier-koepfe'?root.STIER&&root.STIER.COATS:root.STIER.Z&&root.STIER.Z.drawCart))return hol('../'+f)})});
 L.gespanne.forEach(function(w,i){p=p.then(takt).then(function(){var t=performance.now();gespann(L,w,wl.ochsen[i],i).forEach(function(s){B.wagen.push(s)});B.messung.gespann=Math.max(B.messung.gespann,performance.now()-t)})});
 return p.catch(function(e){if(!B.boden)throw e;console.warn('WL7',e)}).then(function(){return B})}
// Ochse und Karren als zwei Bilder: So liegt bei Fahrt in die Tiefe das vordere über dem hinteren, und wer dazwischen steht, stimmt auch
function gespann(L,w,o,i){var S=root.STIER,Q=S.Z,sorte=o&&S.BREEDS.some(function(b){return b.id===o.sorte})?o.sorte:'maremmana',g=Q.gespann([S.create(sorte,streu((o&&o.name||'')+i),'ox')],{seed:i+1}),a=g.acts[0],cf=g.cf-g.slack*.6,s=MASS*RES,
  m=achse(w,OCHSE),th=m.th,k=achse(w,OCHSE+cf-Q.CART.len/2),R=Math.ceil(190*s),H=Math.ceil(130*s+190*s*NEIG),bOx=[],bKa=[];a.th=th;
 function bild(){var c=D.createElement('canvas');c.width=2*R;c.height=H+Math.ceil(190*s*NEIG);var x=c.getContext('2d');x.imageSmoothingEnabled=false;return x}
 var cO=bild(),cK=bild(),v=Q.view(R,H,s,th,NEIG),bD=Q.depth(v,S.rig(a,0).cx*a.sz,0);
 function boden(c,x0,l,b){c.fillStyle='rgba(0,0,0,.26)';c.beginPath();for(var j=0;j<24;j++){var an=j/24*Math.PI*2,p=Q.P(v,x0+Math.cos(an)*l,0,Math.sin(an)*b);c[j?'lineTo':'moveTo'](p[0],p[1])}c.fill()}
 boden(cO,-4,60,20);boden(cK,cf-Q.CART.len/2,Q.CART.len*.62,34);
 Q.drawCart(cK,v,cf,{shaftEnd:Q.shaftEnd(a,0),bullD:bD}).forEach(function(it){bKa.push(it)});if(L.voll!==0)ladung(cK,v,cf,bKa,i);
 bOx.push({d:bD,f:function(){cO.imageSmoothingEnabled=false;S.draw(cO,a,R,H,s,1,{time:i*1.7,dk:NEIG,back:true})}});Q.drawYoke(cO,a,v,0,{items:true}).forEach(function(it){it.d=bD+(Math.sin(th)<-.002?-1:1)+it.d*1e-3;bOx.push(it)});
 Q.paint(bKa);Q.paint(bOx);
 function sprite(c,p){return{x:p.x,y:p.y,r:0,hp:0,type:'sprite',wagen:c.canvas,bx:m.x-R/RES,by:m.y-H/RES,bw:c.canvas.width/RES,bh:c.canvas.height/RES}}
 return[sprite(cO,m),sprite(cK,k)]}
// Säcke und Fässer zwischen den Bordwänden, je Wagen andere (Formen wie im Fernrohr, WL5)
function ladung(c,v,x0,I,nr){var Q=root.STIER.Z,C=Q.CART,TAU=Math.PI*2;for(var i=0;i<4;i++)(function(i){var u=streu(nr+'.'+i),px=x0-C.len*(.17+i*.22),pz=(u%5-2)*2,r=8.5+u%3,fy=-C.floor,fass=(u>>>5)%3===0;
 I.push({d:Q.depth(v,px,pz)*.01,f:function(){var K=[],q,j,w;if(fass){[[.8,0],[1,-9],[.8,-20],[-.8,-20],[-1,-9],[-.8,0]].forEach(function(e){q=Q.P(v,px,fy+e[1],pz);K.push([q[0]+e[0]*r*v.s,q[1]])});Q.spans(c,K,Q.COL.holz);[-4,-16].forEach(function(e){q=Q.P(v,px,fy+e,pz);Q.line(c,[q[0]-r*.85*v.s,q[1]],[q[0]+r*.85*v.s,q[1]],Q.COL.eisen,v.s*1.5)})}
  else{q=Q.P(v,px,fy,pz);for(j=0;j<14;j++){w=j/14*TAU;K.push([q[0]+Math.cos(w)*(r+2)*v.s,q[1]+(-9+Math.sin(w)*10)*v.s])}Q.spans(c,K,['#a08a5e','#8f7a52','#ad9a70'][u%3]);Q.line(c,[q[0]-r*.6*v.s,q[1]-15*v.s],[q[0]+r*.3*v.s,q[1]-17*v.s],'#c9b98c',v.s*1.5)}}})})(i)}
// Fenster: Schauplatz statt Arena, Straßengeräusche statt Ränge, kein Ausrufer vor dem Überfall
function fenster(M,wl,spec,B){var los=an(M,wl,spec,function(c){c.imageSmoothingEnabled=false;c.drawImage(B.boden,0,0)}),z=WP().zeichner(B.L.b),bau=root.AN.build,H=M.battleHud,ob=H&&H.onBuild;
 M.drawSprite=function(c,o){if(!o.wagen)return z(c,o);var A=M.s.battle&&M.s.battle.actors||[],da=A.some(function(a){return a.y<o.y&&a.y>o.y-60&&Math.abs(a.x-o.x)<46*MASS+8&&!a.g.dead});c.save();if(da)c.globalAlpha*=.62;c.imageSmoothingEnabled=Math.abs(c.getTransform().a)<RES*.8;c.drawImage(o.wagen,o.bx,o.by,o.bw,o.bh);c.restore();return true};
 root.AN.build=function(){var b=bau.apply(this,arguments);b.obstacles=b.obstacles.concat(B.wagen);return b};
 try{Object.defineProperty(M.outside,'running',{configurable:true,get:function(){return true}})}catch(e){}
 // Auf der Straße steht kein Ausrufer: seine Zeile und Stimme (Ränge, Menge, Sand) entfallen
 var st=D.createElement('style');st.textContent='#bhMod,.bh-mod{visibility:hidden!important}';D.head.appendChild(st);M.speakLine=function(){};
 if(ob)H.onBuild=function(p,b){var t=b.startTime;if(b.wegelager)b.startTime=-1e6;try{return ob.apply(this,arguments)}finally{b.startTime=t}};
 return los}

var P={AUS:AUS,bilder:bilder,fenster:fenster,auftrag:auftrag,lage:lage,an:an,aus:aus,achse:achse,MASS:MASS,NEIG:NEIG,OCHSE:OCHSE,KARREN:KARREN,akt:function(){return akt},spur:null};
if(NODE)module.exports=P;else root.AT3WEGKAMPF=P;
})(typeof self!=='undefined'?self:typeof globalThis!=='undefined'?globalThis:this);
