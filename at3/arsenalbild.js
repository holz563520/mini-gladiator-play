'use strict';
// WAS DIE DATEI TUT: Zeichenanschluss des großen Arsenals (ARSENAL_FAHRPLAN.md, Schritt NG2): AT3ARSENALBILD. Nimmt die Zeichnungen der einzelnen Stücke an, lädt sie bei Bedarf und stellt Ersatz.
// =====================================================================================================
// · Jedes Stück ist eine Datei arsenal/<nr>.js mit AT3ARSENALBILD.neu('nw049', {satz, male(z, q), spitze, flaechen, lebt}). Schilde (ns…) und Rüstungen (nr…) melden sich hier genauso an, gezeichnet
//   werden sie von NG3 (arsenalruestung.js): eintrag(nr), hole(nr), lade([nr …]) gelten für alle drei.
// · Waffen: M.modellBild(stueck) → angemeldete Zeichnung oder null. Null heißt immer: Bild der Grundwaffe (noch nicht geladen, unbekannt, fehlerhaft, ausgeschaltet), nie eine Lücke.
//   weapon-art.js malt das Modell in seinen Bildspeicher, arena.js (bladeSurface), hit-contact.js und block-contact.js nehmen spitze und flaechen.
// · Koordinaten wie in weapon-art.js: Griff bei 0/0, Spitze nach rechts, eine Einheit = ein Bildpunkt.  spitze = rechter Rand des fernsten gemalten Klingenpunkts (sonst sitzt der Treffer daneben). Platz nach links 29, rechts 82, oben 43, unten 44. Der Kampf vergrößert Zweihänder × 1,22 und
//   Stangenwaffen × 1,1 wie bisher. Bogen und Armbrust: Sehne sitzt fest bei −4/±22 und 11/±22.
// · Pinsel z: pix(x,y,farbe), rect(x,y,b,h,farbe), poly([[x,y] …],farbe), line(x0,y0,x1,y1,farbe), grip(x0,x1), shaft(laenge), loch(x,y,b,h) (radiert, für Netze), farben {metall, kante, dunkel,
//   mittel, gold, holz, stoff, stein}. lebt(ctx, t, pose) malt über das fertige Bild im selben Raster; pose.angle = Drehung der Waffe (Hängendes um −angle zurückdrehen).
// · Nahaufnahmen: raster(…) legt dasselbe Bild in das Pixelraster der Nahaufnahme, treffer(…) die Bahnen für injury-shots.js.
// Lädt im Kampfkern sofort (importScripts), im Kampffenster im Hintergrund. Kein Spielzufall, nichts im Spielstand. Notausschalter ?ng=0 und ?ng2=0: überall die Grundwaffe.
(function(G){
if(G.AT3ARSENALBILD)return;
var D=G.document,imKern=typeof G.importScripts==='function',S=!imKern&&D&&D.currentScript&&D.currentScript.src||'',Q=String(G.location&&G.location.search||''),
 BASIS=S?S.replace(/[^/?#]*([?#].*)?$/,''):'',V=(S.match(/[?&]v=([^&#]*)/)||Q.match(/[?&]v=([^&]*)/)||[])[1]||'',AUS=/[?&]ng2?=0(?![0-9])/.test(Q),NR=/^n[wsrb]\d{3}$/,WARTE=30000,VERSUCHE=3;
var DA={},LAUF={},FEHL={};      // angemeldet; wird geladen; {n, t}: fehlgeschlagen
function warnen(nr,e){if(G.console)G.console.warn('NG2 '+nr,e&&e.message||e)}
function neu(nr,d){if(!NR.test(nr)||!d)return;
 if(nr[1]==='w'){if(typeof d.male!=='function'||!(d.spitze>0)||!Array.isArray(d.flaechen)||!d.flaechen.length){warnen(nr,'male, spitze oder flaechen fehlt');return}d.flaeche={regions:d.flaechen,tip:d.spitze}}
 d.nr=nr;DA[nr]=d;frisch()}
// Kommt eine Zeichnung erst mitten im Kampf an, werden fertige Figurenbilder mit der Grundwaffe verworfen
function frisch(){var M=G.MG;if(!M)return;['lieCache','liveCache','simplePose','skillFrames'].forEach(function(k){try{if(M[k]&&M[k].reset)M[k].reset()}catch(e){}})}
function eintrag(nr){return !AUS&&DA[nr]||null}
function darf(nr){var f=FEHL[nr];return !f||f.n<VERSUCHE&&Date.now()-f.t>WARTE}
function daneben(nr,e){var f=FEHL[nr]||(FEHL[nr]={n:0,t:0});f.n++;f.t=Date.now();warnen(nr,e)}
function pfad(nr){return BASIS+'arsenal/'+nr+'.js'+(V?'?v='+V:'')}
// → Versprechen auf die Zeichnung oder null; wirft nie
function hole(nr){if(AUS||!NR.test(nr))return Promise.resolve(null);if(DA[nr])return Promise.resolve(DA[nr]);if(LAUF[nr])return LAUF[nr];if(!darf(nr))return Promise.resolve(null);
 if(imKern){try{G.importScripts(pfad(nr));if(!DA[nr])throw new Error('nicht angemeldet')}catch(e){daneben(nr,e)}return Promise.resolve(DA[nr]||null)}
 if(!D||!D.head)return Promise.resolve(null);
 return LAUF[nr]=new Promise(function(ok){var s=D.createElement('script');s.src=pfad(nr);function fertig(e){delete LAUF[nr];s.remove();if(!DA[nr])daneben(nr,e||'nicht angemeldet');ok(DA[nr]||null)}
  s.onload=function(){fertig()};s.onerror=function(){fertig('fehlt')};D.head.appendChild(s)})}
function lade(L){return Promise.all((L||[]).map(hole))}
function modellBild(it){var nr=it&&it.modell;if(AUS||typeof nr!=='string'||nr[1]!=='w'||it.kind&&it.kind!=='weapon')return null;var d=DA[nr];if(!d&&!LAUF[nr]&&NR.test(nr)&&darf(nr)){hole(nr);d=DA[nr]}return d&&!d.kaputt?d:null}

// ══════ Nahaufnahmen ══════
var BILD=new WeakMap();
function kunst(){var M=G.MG;return M&&(M.weaponArt||M.modellKunst&&M.modellKunst())||null}
function leinwand(w,h){if(typeof G.OffscreenCanvas==='function')return new G.OffscreenCanvas(w,h);var c=D.createElement('canvas');c.width=w;c.height=h;return c}
function bildpunkte(it,blut){var A=kunst(),d=modellBild(it);if(!A||!d)return null;var s=A.sprite(it,blut||0,0),b=BILD.get(s);if(b)return b;var R=d.lebt?12:0,w=s.canvas.width+2*R,h=s.canvas.height+2*R,c=leinwand(w,h),g=c.getContext('2d',{willReadFrequently:true});
 g.imageSmoothingEnabled=false;g.translate(s.ox+R,s.oy+R);g.drawImage(s.canvas,-s.ox,-s.oy);if(d.lebt)try{g.save();d.lebt(g,0,{angle:0});g.restore()}catch(e){}
 b={w:w,h:h,ox:s.ox+R,oy:s.oy+R,d:g.getImageData(0,0,w,h).data};BILD.set(s,b);return b}
// Mitte der Klinge in Spalte u: gebogene Klingen gleiten damit durch die Wunde statt daneben
function mitte(b,u){var x=Math.round(u)+b.ox,y,n=0,s=0;if(x<0||x>=b.w)return 0;for(y=0;y<b.h;y++)if(b.d[(y*b.w+x)*4+3]>=128){n++;s+=y-b.oy}return n?s/n:0}
function hex(d,o){return '#'+((1<<24)|(d[o]<<16)|(d[o+1]<<8)|d[o+2]).toString(16).slice(1)}
// Dasselbe Bild in ein fremdes Raster: put(x, y, '#rrggbb', abstand hinter der Spitze). o: {x, y} Ort des Ankers, ang Richtung Griff → Spitze, k Rasterpunkte je Bildpunkt, an [u, v] Anker im Bild
// (sonst die Spitze), blut 0–1, durch: so viele Rasterpunkte hinter der Spitze liegt die Wunde (Durchstich) · schaft: so viele Rasterpunkte hinter der Spitze geht der Schaft weiter (ein Stück am Griff wird wiederholt)
function raster(it,o,put){var b=bildpunkte(it,o.blut),d=modellBild(it);if(!b||!d)return false;var k=o.k||1,co=Math.cos(o.ang),si=Math.sin(o.ang),sp=d.spitze,an=o.an||[sp,o.durch==null?0:mitte(b,Math.max(1,Math.min(sp-1,sp-o.durch/k)))],vorn=Math.min.apply(null,d.flaechen.map(function(f){return f[0]})),
  u0=vorn>=15?9:1,hinten=o.schaft?Math.min(-b.ox,sp-o.schaft/k):-b.ox,rechts=b.w-b.ox,ecken=[[hinten,-b.oy],[rechts,-b.oy],[hinten,b.h-b.oy],[rechts,b.h-b.oy]].map(function(e){var a=(e[0]-an[0])*k,c=(e[1]-an[1])*k;return[o.x+a*co-c*si,o.y+a*si+c*co]}),
  X=ecken.map(function(e){return e[0]}),Y=ecken.map(function(e){return e[1]}),x,y;
 for(y=Math.floor(Math.min.apply(null,Y));y<=Math.max.apply(null,Y);y++)for(x=Math.floor(Math.min.apply(null,X));x<=Math.max.apply(null,X);x++){var dx=x-o.x,dy=y-o.y,u=(dx*co+dy*si)/k+an[0],v=(-dx*si+dy*co)/k+an[1],um=u;
  if(o.schaft){if(u<sp-o.schaft/k)continue;if(u<u0)um=u0+((u-u0)%6+6)%6}
  var px=Math.floor(um+b.ox+.5),py=Math.floor(v+b.oy+.5);if(px<0||py<0||px>=b.w||py>=b.h)continue;var i=(py*b.w+px)*4;if(b.d[i+3]<128)continue;put(x,y,hex(b.d,i),(sp-u)*k)}
 return true}
var KLINGE=['dagger','short','gladius','long','greatsword'],STANGE=['spear','javelin','trident','halberd'];
// Waffe in der Faust (nah-ruestung.js): H = Faust, ang = Richtung der Klinge, laenge = Rasterpunkte von der Faust bis zur Spitze
function faust(put,H,ang,it,laenge){var d=modellBild(it);if(!d)return false;var kl=KLINGE.indexOf(it.def)>=0,k=kl?laenge/d.spitze:Math.min(laenge/d.spitze,2.4),lang=!kl&&k*d.spitze<laenge-1;
 return raster(it,{x:H[0]+Math.cos(ang)*laenge,y:H[1]+Math.sin(ang)*laenge,ang:ang,k:k,schaft:lang?laenge+14:0},put)}
// Stelle, mit der die Waffe trifft: Stich und Klinge die Spitze, Axt die Schneide (unten), Hammer die Schlagfläche (oben)
function schneide(d,def){var oben=def==='hammer',ax=['axe','doubleaxe','throwaxe'].indexOf(def)>=0;if(!oben&&!ax)return[d.spitze,0];var f=null,m=0;d.flaechen.forEach(function(r){var t=oben?-r[1]:r[1]+r[3]-1;if(f===null||t>m){f=r;m=t}});return[f[0]+f[2]/2,oben?-m:m]}
// Anflug und Kontakt in der Nahaufnahme einer Verletzung (injury-shots.js weaponFx): dieselben Bahnen und Zeiten wie die Grundwaffe. T.r malt, A ist die Wunde, V.dir die Lage des Glieds.
function treffer(q,T,V,cls,it,k){var A=V.A,d=modellBild(it),def=it.def,x,y,co,si;if(!d)return false;function put(x,y,c){T.r(x,y,1,1,c)}
 if(cls==='stab'||cls==='spear'){co=Math.cos(-2.5);si=Math.sin(-2.5);var st=cls==='stab',dep=k<0?-Math.max(0,Math.min(1,-k/.25))*60:k<.18?(st?9:6):(st?9:6)-(k-.18)/.3*(st?80:70);
  raster(it,{x:A.x-co*dep,y:A.y-si*dep,ang:-2.5+Math.PI,k:st?1.45:1.3,schaft:st?0:130,blut:k>=.18?.7:0},function(x,y,c,h){if(h>=dep||k<0)put(x,y,c)});return true}
 if(cls==='blunt'){var p=k<0?Math.max(0,1+k/.3):1-Math.min(1,k/.3)*.8,hm=def==='hammer';raster(it,{x:A.x+22-p*22,y:A.y-62+p*62,ang:hm?Math.PI-.3:2.3,k:2,an:schneide(d,def),schaft:120,blut:k>=0?.6:0},put);return true}
 var pp=k<0?Math.max(0,1+k/.22):1,sw=(pp-.5)*70,ux=V.dir.x*.7-V.dir.y*.7,uy=V.dir.y*.7+V.dir.x*.7,ax=['axe','doubleaxe'].indexOf(def)>=0;
 if(k<(ax?.2:.12)){var bi=ax&&k>=0?Math.min(4,k*60):0;x=A.x+ux*sw;y=A.y+uy*sw;raster(it,{x:x,y:y+bi*.6,ang:-2.2+Math.PI,k:ax?2:1.4,an:schneide(d,def),schaft:ax?130:0,blut:k>=0?.6:0},put)}
 if(k>=0&&k<.16){q.globalAlpha=1-k/.16;T.line(A.x-ux*30,A.y-uy*30,A.x+ux*30,A.y+uy*30,'#fffbe8',2)}
 return true}
// Wurfwaffe: fliegt um ihre Mitte wirbelnd herein (Bahn und Zeit wie die Grundwaffe) und bleibt mit der Spitze in der Wunde stecken, am Rand der Wunde blutig
function wurf(T,V,it,k){var A=V.A,d=modellBild(it);if(!d)return false;var kk=1.3,tief=8,fl=k<0?Math.min(1,-k/.22):0,w=.55,ang=k<0?w-fl*9:w+Math.sin(k*30)*Math.exp(-k*6)*.14,m=d.spitze*.42,l=(d.spitze-m)*kk-tief,o={ang:ang,k:kk,blut:k>=0?.7:0};
 if(k<0){o.an=[m,0];o.x=A.x-Math.cos(w)*l-fl*110;o.y=A.y-Math.sin(w)*l-fl*70}else{o.x=A.x+Math.cos(ang)*tief;o.y=A.y+Math.sin(ang)*tief}
 return raster(it,o,function(x,y,c,h){if(k<0||h>=tief)T.r(x,y,1,1,k>=0&&h<tief+1.4?'#6a1610':c)})}
var B={neu:neu,eintrag:eintrag,hole:hole,lade:lade,modellBild:modellBild,raster:raster,faust:faust,treffer:treffer,wurf:wurf,frisch:frisch,get aus(){return AUS},stand:function(){return{da:Object.keys(DA),laeuft:Object.keys(LAUF),fehlt:Object.keys(FEHL)}}};
G.AT3ARSENALBILD=B;if(G.MG)G.MG.modellBild=modellBild;
})(typeof window!=='undefined'?window:self);
