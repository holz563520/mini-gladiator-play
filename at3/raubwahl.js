// WAS DIE DATEI TUT: Ziel, Trupp und Karren wählen (RAUBZUG_FAHRPLAN.md RZ4, window.AT3RAUBWAHL): Liste Plunder mit Bild, Weg, Ware und Bewachung (oder ?), Filter Nearest · Richest · Easy, dann Trupp
// und Karren, beides sinnvoll vorgewählt. Ziel antippen → Send them. Just take a look schickt einen Späher ohne Karren zu bis zu drei Betrieben.
// AT3RAUBWAHL.zeige(o) → Versprechen, erfüllt sich genau einmal: {art:'raub', ziel, ids, karren:[{nr, zieher:{art:'mensch'|'ochse', ids}}]} oder {art:'schau', ziele:[…], ids:[einer], karren:[]}; null = Back.
//   o.ziele    Liste (auch als Versprechen) oder Funktion melde → Versprechen, die Teillisten meldet. Ein Ziel hat die Form aus betriebe.js: {schl, id (Kennung wie in schl), typ (Art, z. B. iron-mine), k, name, x, y, n, waren:[{w, name, voll, jetzt, preis}],
//              tiere}, dazu kurz (Name in der Liste), ort (Name der Stadt), t (Ticks Hinweg), tag (Tag, an dem ausgespäht wurde, sonst null). Unbekanntes ist null und steht als ? da, nie als 0.
//   o.leute    [{id, name, hp, ruht, fort, wert, g}]   o.karren [freie Nummern]   o.karrenGrund Satz, wo sie sind   o.ochsen [{nr, name, last}] nur freie
//   o.laeuft   {raub: Satz, schau: Satz}, wenn schon einer unterwegs ist   o.heute Spieltag   o.schl dieses Ziel gleich öffnen   o.gesichter() → AT3GESICHT.sammler   o.fehler Satz statt der Liste
// Spielanschluss: AT3RAUBWAHL.spiel(S) sammelt das alles aus Karte und Weltkern (S von spiel.js) und schickt rzLos. AN ist erst wahr, wenn raublauf.js (RZ8) da ist oder mit ?rz4=1 (Probe): vorher
// bliebe der Trupp am Betrieb stehen. Wachen und Vorrat kommen aus betriebe.js (RZ0, gezeigt als sicht); fehlt es (?rz0=0), bleibt die Bewachung ?, der Vorrat kommt aus rezepte.json minus eigener Beute (beutezug.js).
// Wiederverwendet: Postenlage (aussenposten.js), Kartenbilder aus der Kartei, Ware (raubladen.js), Gesichter (gesicht.js), freie Leute wie fangbrett.js, Gehzeit wie angriffzug.js.
// Kosten: höchstens NAH Orte gefragt, höchstens 12 Betriebe, Bilder in Häppchen, je Art einmal; im Stillstand nichts. Zahlen sind Vorschläge (Regel 11). Notausschalter ?rz4=0, ?rz=0.
(function(root){
'use strict';
var Q=root.location&&root.location.search||'',AUS=/[?&]rz4?=0(?![0-9])/.test(Q),PROBE=/[?&]rz4=1(?![0-9])/.test(Q),D=root.document;
var Z={zeilen:12,trupp:10,kopf:4,jeKopf:15,karren:2,schau:3,fit:70,zieht:50,unbekannt:6,wenig:4,orte:8,radius:8192,ticks:500,merken:5};
function typ(z){return z.typ||z.id}
function kl(x,a,b){return x<a?a:x>b?b:x}

// ══════ Rechnung (auch in Node) ══════
function menge(e){return e.jetzt!=null?e.jetzt:null}
// Was ein Karren mit 60 Einheiten wert ist: das Wertvollste zuerst, Tiere brauchen 10. null = Vorrat unbekannt
function ladung(z,platz){var L=(z.waren||[]).map(function(e){return[e,1]}).concat((z.tiere||[]).map(function(e){return[e,10]})),g=0;if(!L.length||L.every(function(x){return menge(x[0])==null}))return null;
 L.sort(function(a,b){return b[0].preis/b[1]-a[0].preis/a[1]});L.forEach(function(x){var m=Math.min(menge(x[0])||0,Math.floor(platz/x[1]));platz-=m*x[1];g+=m*x[0].preis});return Math.round(g)}
// Bestand unbekannt: was ein Karren bei vollem Lager höchstens wert wäre
function hoechst(z){var v=function(L){return(L||[]).map(function(e){return Object.assign({},e,{jetzt:e.voll})})};return menge((z.waren||[]).concat(z.tiere||[])[0]||{jetzt:0})!=null?0:ladung({waren:v(z.waren),tiere:v(z.tiere)},60)||0}
function leer(z){var L=(z.waren||[]).concat(z.tiere||[]);return L.length>0&&L.every(function(e){return menge(e)===0})}
// Easy: bekannt schwach zuerst, Unbekanntes hinter zwei Wachen, danach die Starken
function schwere(z){return z.n==null?2.5:z.n}
function ordne(L,art){var s=function(a,b){return a.t-b.t||(a.schl<b.schl?-1:1)},f=art==='richest'?function(a,b){return(ladung(b,60)||hoechst(b))-(ladung(a,60)||hoechst(a))||s(a,b)}:art==='easy'?function(a,b){return schwere(a)-schwere(b)||s(a,b)}:s;
 return L.slice().sort(function(a,b){return leer(a)-leer(b)||f(a,b)})}
function zusammen(alt,neu){var da={};return alt.concat(neu).filter(function(z){if(!z||da[z.schl])return false;return da[z.schl]=true})}
function fuellung(e){return menge(e)==null||!(e.voll>0)?null:e.jetzt<=0?0:kl(Math.ceil(e.jetzt/e.voll*4),1,4)}
// Leute: frei (Gesunde nach Können, dahinter Angeschlagene), dazu wie viele liegen oder fort sind
function sortiere(L){var R={frei:[],liegt:0,fort:0};(L||[]).forEach(function(p){if(p.fort)R.fort++;else if(p.ruht)R.liegt++;else R.frei.push(p)});
 R.frei.sort(function(a,b){return(b.hp>=Z.fit)-(a.hp>=Z.fit)||(a.hp>=Z.fit?(b.wert||0)-(a.wert||0):b.hp-a.hp)||a.id-b.id});return R}
function wieViele(z){return z.n==null?Z.unbekannt:kl(z.n*2,Z.wenig,Z.trupp)}
function vorschlag(z,frei){return frei.filter(function(p){return p.hp>=Z.fit}).slice(0,wieViele(z)).map(function(p){return p.id})}
// Wer zieht? Der Ochse den ersten Karren, sonst je Karren bis vier, die Gesündesten zuerst
function gespanne(U,o,frei){var P=frei.filter(function(p){return U.ids.indexOf(p.id)>=0&&p.hp>=Z.zieht}).sort(function(a,b){return b.hp-a.hp||a.id-b.id}),L=[],nr=(o.karren||[]).slice(0,U.karren);
 nr.forEach(function(n,i){if(!i&&U.ochse&&o.ochsen&&o.ochsen[0])L.push({nr:n,zieher:{art:'ochse',ids:[o.ochsen[0].nr]},platz:o.ochsen[0].last});else{var M=P.splice(0,Z.kopf);L.push({nr:n,zieher:{art:'mensch',ids:M.map(function(p){return p.id})},platz:M.length*Z.jeKopf})}});return L}
function platz(G){return G.reduce(function(a,g){return a+g.platz},0)}
// Vorschlag für die Karren: der Ochse, wenn er mehr schafft als die Männer; der zweite Karren nur, wenn sicher mehr daliegt, als auf den ersten passt, und Leute dafür da sind
function karrenVor(z,o,U,frei){U.karren=(o.karren||[]).length?1:0;U.ochse=false;if(!U.karren)return U;var m=platz(gespanne(U,o,frei)),x=o.ochsen&&o.ochsen[0];U.ochse=!!x&&x.last>m;
 var da=0,sicher=true;(z.waren||[]).concat(z.tiere||[]).forEach(function(e){if(menge(e)==null)sicher=false;else da+=e.jetzt});
 if(sicher&&o.karren.length>1&&da>platz(gespanne(U,o,frei))&&U.ids.length>=(U.ochse?Z.kopf:Z.kopf*2))U.karren=2;return U}
// Warum es nicht geht ('' = los)
function grund(U,o,frei){if(o.laeuft&&o.laeuft.raub)return['*',o.laeuft.raub];if(!frei.length)return[(o.leute||[]).length?'g.alleweg':'g.keine'];if(!(o.karren||[]).length)return o.karrenGrund?['*',o.karrenGrund]:['g.karren'];if(!U.ids.length)return['g.niemand'];
 var G=gespanne(U,o,frei);if(G.some(function(g){return!g.zieher.ids.length}))return[G.length>1?'g.zweiter':'g.zieher'];return['']}
function rein(x){var a={art:x.art};if(x.art==='raub'){a.ziel=x.ziel;a.ids=x.ids.slice();a.karren=x.karren.map(function(g){return{nr:g.nr,zieher:{art:g.zieher.art,ids:g.zieher.ids.slice()}}})}else{a.ziele=x.ziele.slice();a.ids=x.ids.slice();a.karren=[]}return a}
// Gehzeit wie angriffzug.js: Straße 1,3 × Luftlinie, zu Fuß 2 Felder je Tick, mindestens 1.200 Ticks; über die Ost-West-Naht
function weg(h,p){var dx=Math.abs(h.x-p.x)%614400;dx=Math.min(dx,614400-dx);return Math.max(1200,Math.ceil(Math.max(dx,Math.abs(h.y-p.y))*13/20))}
// Ertrag eines Betriebs je Tage aus rezepte.json (wie sabotagefolgen.js vorrat)
function ertrag(rez,id,tage){var L={};(rez.rezepte||[]).forEach(function(r){if(r.geb===id)(r.aus||[]).forEach(function(a){L[a.w]=Math.max(L[a.w]||0,Math.round(a.n*tage*(rez.tag_sek||600)/r.sek))})});return L}

// ══════ Bilder der Betriebe: Dinge aus der Kartei, davor die echte Ware ══════
// Boden [hell, dunkel], Dinge [Kennung, x, y Fußpunkt, Größe] von hinten nach vorn auf 112 × 84, Ware vorn
var GRAS=['#7d8a4a','#66733c'],FELS=['#a08c70','#7f6d56'],STOLLEN='posten-stollen-1-sued';
var SZENE={'iron-mine':[['#9c6a4c','#7a4e38'],[[STOLLEN,54,56,1.05],['mine-grubenholz',98,70,.8]],'iron-ore'],'copper-mine':[['#6f8f7c','#53715f'],[[STOLLEN,54,56,1.05],['mine-scheidebank',94,68,.8]],'copper-ore'],
 'tin-mine':[['#93918a','#74726c'],[['mine-erzkoerbe',96,66,.9],[STOLLEN,50,56,1.05]],'tin-ore'],'silver-mine':[['#a9adb2','#83878d'],[['posten-stollen-2-sued',52,56,1.05],['mine-scheidebank',96,66,.8]],'silver-ore'],
 'gold-wash':[['#c2ab74','#9a8452'],[['wasch-sand',84,42,1],['wasch-rinne',46,58,1.5]],'gold-dust'],'sulphur-pit':[['#b6a748','#877a34'],[['mine-erzhalde',30,52,1.1],['mine-scheidebank',84,62,1.05]],'sulphur'],
 quarry:[FELS,[['bruch-hebebaum',34,60,1.35],['bruch-rohblock',86,54,1.1]],'fieldstone'],'marble-quarry':[['#c9c6bd','#a19d94'],[['bruch-wand-1-sued',42,40,1.2],['bruch-hebebaum',94,60,1]],'marble'],
 woodcutter:[GRAS,[['baum-tanne',22,58,.8],['baum-tanne',100,50,.62],['holz-stapel',62,56,1.2],['holz-hackklotz',94,72,.8]],'logs'],'resin-tapper':[GRAS,[['baum-tanne',26,60,.85],['baum-tanne',58,50,.7],['baum-tanne',94,58,.8]],'resin'],
 charcoal:[['#5f564a','#443d34'],[['koehler-meiler',42,54,1.45],['koehler-saecke',92,66,.9]],'charcoal'],fisher:[['#8c9a5c','#6d7a46'],[['posten-huette-2-1-sued',36,52,.6],['fischer-boot',84,62,1.1]],'fish'],
 'sea-fishery':[['#cdb888','#a7925f'],[['fischer-netze',30,56,1.1],['fischer-boot',80,58,1.3]],'mackerel'],'reed-cutter':[['#6f7a48','#525c36'],[['ufer-schilf',28,54,1.25],['ufer-schilf',90,50,1.05],['ufer-schilfbuendel',62,64,1]],'reed'],
 'peat-cut':[['#6d5440','#4d3a2b'],[['ufer-torf',34,54,1.35],['ufer-torfkarre',86,62,1.15]],'peat'],'salt-pan':[['#d9d2c0','#b1a992'],[['salz-pfanne',36,50,1.35],['salz-haufen',88,58,1.25]],'salt'],
 hunter:[GRAS,[['baum-tanne',16,52,.7],['jagd-raeucher',50,60,1.35],['jagd-fellrahmen',94,60,1]],'meat'],trapper:[['#c8cdd0','#9aa2a8'],[['baum-tanne',100,50,.7],['jagd-fellrahmen',34,58,1.2],['jagd-fallen',78,66,1.1]],'furs'],
 'wheat-farm':[GRAS,[['feld-weizen',26,62,1],['feld-weizen',58,72,1],['hof-farmstead-1-sued',74,50,.55]],'wheat'],'barley-farm':[GRAS,[['feld-gerste',88,62,1],['feld-gerste',58,74,1],['hof-farmstead-2-sued',38,50,.55]],'barley'],
 'oat-farm':[GRAS,[['feld-gerste',22,66,1],['hof-cottage-1-sued',74,58,.9]],'oats'],'sheep-farm':[GRAS,[['feld-weide',28,66,1],['hof-cottage-2-sued',80,56,.85]],'wool'],
 'cattle-ranch':[['#94824e','#756539'],[['feld-pferch',28,64,1.1],['hof-farmstead-3-sued',76,50,.55]],'milk'],'pig-farm':[['#7c6044','#5d4732'],[['feld-pferch',72,64,1.3],['hof-cottage-3-sued',28,58,.85]],''],
 'goat-pen':[FELS,[['feld-pferch',76,62,1.1],['hof-cottage-1-sued',34,60,.85]],'goat-milk'],'olive-grove':[['#a4704c','#815337'],[['baum-olive',24,54,.95],['baum-olive',62,46,.8],['baum-olive',94,56,1]],'olives'],
 vineyard:[GRAS,[['feld-rebe',30,54,1],['feld-rebe',64,64,1],['hof-cottage-2-sued',92,50,.75]],'grapes'],orchard:[GRAS,[['baum-apfel',22,52,.95],['baum-apfel',58,46,.85],['baum-apfel',94,54,1]],'fruit']};
var BW=112,BH=84,OBJ={},FERTIG={};
function objekt(id){return OBJ[id]||(OBJ[id]=root.fetch(basis+'kartei/obj/'+id+'.json?v='+V).then(function(r){if(!r.ok)throw new Error(id+' '+r.status);return r.json()}).then(function(o){return o.bild}).catch(function(e){console.warn('RZ4 picture',e.message);return null}))}
function boden(c,F){var g=c.getContext('2d'),y,x,h=30;g.fillStyle='#c9b88c';g.fillRect(0,0,BW,h);g.fillStyle='#b9a678';for(x=0;x<BW;x+=4)g.fillRect(x,h-5-((x*7)%11)%6,4,11);g.fillStyle=F[0];g.fillRect(0,h,BW,BH-h);g.fillStyle=F[1];
 for(y=h;y<BH;y+=3)for(x=(y*5)%9;x<BW;x+=9+(x*3+y)%8)g.fillRect(x,y,3,1);return g}
function bild(id){if(FERTIG[id])return FERTIG[id];var S=SZENE[id]||[GRAS,[['posten-huette-2-1-sued',56,58,.7]],''];return FERTIG[id]=Promise.all([Promise.all(S[1].map(function(d){return objekt(d[0])})),modul('raubladen.js','AT3RAUBLADEN').catch(function(){}),modul('at3-64.js','AT3_64')]).then(function(a){
  var c=D.createElement('canvas');c.width=BW;c.height=BH;var g=boden(c,S[0]),A=root.AT3_64,R=root.AT3RAUBLADEN;g.imageSmoothingEnabled=false;
  S[1].forEach(function(d,i){var b=a[0][i];if(!b)return;var q=A.zuCanvas(b,'A'),k=d[3];g.fillStyle='#1c140c40';g.fillRect(Math.round(d[1]-b.w*k*.34),Math.round(d[2]-1),Math.round(b.w*k*.68),3);g.drawImage(q,Math.round(d[1]-b.ax*k),Math.round(d[2]-b.ay*k),Math.round(b.w*k),Math.round(b.h*k))});
  if(S[2]&&R&&R.stueck){var B=R.BILD[S[2]]||['sack','#b0a078'];[[8,64],[24,62],[15,72],[32,72]].forEach(function(p,i){var s=R.stueck(B,i,1.4),k=.62/1.4*2;k=.46*2/1.4;var w=s.c.width*k,h=s.c.height*k;g.drawImage(s.c,Math.round(p[0]-w*.2),Math.round(p[1]+10-h),Math.round(w),Math.round(h))})}
  return c}).catch(function(e){delete FERTIG[id];throw e})}

// ══════ Fenster ══════
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'',basis=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',TX=null,offen=null,LAEDT={};
function modul(f,glob){if(root[glob])return Promise.resolve(root[glob]);return LAEDT[f]||(LAEDT[f]=new Promise(function(ja,nein){var s=D.createElement('script');s.src=basis+f+'?v='+V;s.onload=function(){ja(root[glob])};s.onerror=function(){delete LAEDT[f];nein(new Error(f))};D.head.appendChild(s)}))}
function texte(){return TX?Promise.resolve(TX):root.fetch(basis+'sprache/raubwahl-en.json?v='+V).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){return TX=j})}
function t(k,w,nr){var s=TX&&TX[k]!=null?TX[k]:k;if(Array.isArray(s))s=s[(nr|0)%s.length];return String(s).replace(/\{(\w+)\}/g,function(_,n){return w&&w[n]!=null?w[n]:''})}
function dauer(tk){var h=Math.max(1,Math.round(tk/Z.ticks));return h>=24?t('tage',{d:Math.floor(h/24),h:h%24}):t('stunden',{h:h})}
function el(tag,cls,txt){var e=D.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(tag==='button')e.type='button';return e}
function dazu(e){for(var i=1;i<arguments.length;i++)if(arguments[i])e.appendChild(arguments[i]);return e}
var CSS="@font-face{font-family:'AT3 Text';src:url("+basis+"fonts/at3-text-vt323.woff) format('woff');font-display:swap}"+
 "#rwF{--p:#d8c499;--p2:#b49c6c;--i:#24140a;--i2:#5f3d23;--b:#5d0b07;--r:#412614;--k:#c09a6c;position:fixed;inset:0;z-index:9650;display:flex;justify-content:center;background:#0e0c0bd9;color:var(--i);font:20px/1.1 'AT3 Text',ui-monospace,monospace;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}"+
 "#rwF *{box-sizing:border-box}#rwF:focus{outline:0}#rwF button{font:inherit;color:inherit;border-radius:0;cursor:pointer;touch-action:manipulation;margin:0}#rwF button:focus-visible{outline:3px solid #8e1a0e;outline-offset:-3px}"+
 "#rwF .blatt{width:100%;max-width:640px;height:100%;display:flex;flex-direction:column;background:var(--p);box-shadow:inset 0 0 0 4px var(--r),inset 0 0 40px #8a6a3860}"+
 "#rwF .kopf{flex:none;margin:0;flex-wrap:nowrap;justify-content:flex-start;display:flex;align-items:center;gap:12px;padding:max(8px,env(safe-area-inset-top)) 12px 6px;border-bottom:2px solid var(--p2)}#rwF .zur{min-width:64px;min-height:44px;background:var(--r);color:#f6ecd0;border:0;padding:4px 12px;flex:none}#rwF .kopf b{font-weight:normal;color:var(--b);font-size:28px;line-height:1;display:block}#rwF .kopf small{display:block;font-size:17px;color:var(--i2)}#rwF .kopf div{min-width:0}"+
 "#rwF .filter{flex:none;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:8px 12px 4px}#rwF .chip{min-height:44px;background:#c9b382;border:2px solid var(--p2);padding:2px 6px}#rwF .chip[aria-pressed=true]{background:var(--r);border-color:var(--r);color:#f6ecd0}"+
 "#rwF .mitte{flex:1 1 0;min-height:0;overflow:auto;overscroll-behavior:contain;padding:4px 12px 8px;-webkit-overflow-scrolling:touch}"+
 "#rwF .ziel{display:grid;grid-template-columns:96px 1fr auto;gap:2px 10px;align-items:center;width:100%;text-align:left;background:#e4d3a8;border:2px solid var(--p2);padding:5px;margin:0 0 6px;min-height:84px}#rwF .ziel canvas{width:96px;height:72px;image-rendering:pixelated;border:2px solid var(--r);display:block;background:#a08c60}#rwF .ziel.an{border-color:var(--b);background:#f0e2ba}#rwF .ziel.leer{opacity:.62}"+
 "#rwF .ziel b{font-weight:normal;font-size:23px;line-height:1;display:block;color:var(--b);overflow-wrap:anywhere}#rwF .ziel span,#rwF .ziel small{display:block}#rwF .ziel small{font-size:17px;color:var(--i2)}#rwF .rechts{text-align:right;white-space:nowrap}#rwF .rechts strong{font-weight:normal;font-size:23px;display:block}"+
 "#rwF .boss{color:var(--b);line-height:1}#rwF .punkte{letter-spacing:1px;color:var(--b);white-space:nowrap;display:inline!important}#rwF .wache{display:inline-flex!important;align-items:center;gap:5px;font-size:20px}#rwF .wache svg{width:17px;height:20px;flex:none}"+
 "#rwF .fuss{flex:none;border-top:3px solid var(--r);background:#cbb683;padding:7px 12px max(10px,env(safe-area-inset-bottom))}#rwF .satz{margin:0 0 6px;min-height:22px;color:var(--i2);font-size:19px}#rwF .satz.nein{color:var(--b)}#rwF .haupt{display:block;width:100%;min-height:60px;background:var(--b);color:#f6ecd0;border:0;font-size:27px;line-height:1;padding:5px 10px;box-shadow:inset -3px -3px 0 #0007,inset 3px 3px 0 #ff8c7840}"+
 "#rwF .haupt small,#rwF .neben small{display:block;font-size:18px;color:#e6cfa2;line-height:1;margin-top:2px}#rwF [aria-disabled=true]{cursor:default}#rwF .haupt[aria-disabled=true]{background:#8b7450;color:#efe0ba;box-shadow:none}#rwF .haupt[aria-disabled=true] small{color:#efe0ba}#rwF .neben{display:block;width:100%;min-height:46px;margin-top:6px;background:var(--k);border:0;box-shadow:inset -3px -3px 0 #41261480,inset 3px 3px 0 #f6ecd090;font-size:21px;padding:3px 10px}#rwF .neben small{color:var(--i2)}"+
 "#rwF .was{display:flex;gap:12px;align-items:center;margin:4px 0 6px}#rwF .was canvas{width:128px;height:96px;flex:none;image-rendering:pixelated;border:3px solid var(--r);background:#a08c60}#rwF .was p{margin:0 0 3px}"+
 "#rwF h3{font:inherit;font-size:23px;color:var(--b);margin:6px 0 5px;display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:30px}#rwF h3 span{color:var(--i2);font-size:19px}#rwF h3 button{min-height:44px;padding:2px 12px;background:var(--k);border:0;font-size:19px;color:var(--i)}"+
 "#rwF .leute{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:6px}#rwF .mann{position:relative;padding:3px 2px 2px;background:#c9b382;border:2px solid var(--p2);min-width:0;text-align:center;font-size:17px;line-height:1}#rwF .mann canvas{display:block;width:100%;max-width:62px;margin:0 auto;aspect-ratio:4/5;background:#1c1712;filter:grayscale(.75) brightness(.85)}#rwF .mann span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-top:2px}#rwF .mann small{display:block;font-size:16px;color:var(--b);line-height:1}"+
 "#rwF .mann[aria-pressed=true]{background:#f0e2ba;border-color:var(--b);box-shadow:inset 0 0 0 1px var(--b)}#rwF .mann[aria-pressed=true] canvas{filter:none}#rwF .mann i{display:none;position:absolute;right:-2px;top:-2px;width:24px;height:24px;background:var(--b);color:#f6ecd0;font-style:normal;font-size:22px;line-height:24px}#rwF .mann[aria-pressed=true] i{display:block}"+
 "#rwF .karren{display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:6px}#rwF .karren{margin-bottom:6px}#rwF .kar{min-height:52px;padding:4px;background:#c9b382;border:2px solid var(--p2);line-height:1}#rwF .kar small{display:block;font-size:17px;color:var(--i2);margin-top:2px}#rwF .kar[aria-pressed=true]{background:var(--r);border-color:var(--r);color:#f6ecd0}#rwF .kar[aria-pressed=true] small{color:#e6cfa2}#rwF .kar[aria-disabled=true]{opacity:.55}#rwF .leise{color:var(--i2);font-size:18px;margin:6px 0}"+
 "@media (orientation:landscape) and (max-height:560px){#rwF .blatt{max-width:none;display:grid;grid-template-columns:1fr minmax(230px,34%);grid-template-rows:auto auto 1fr}#rwF .kopf{grid-column:1/3;padding-top:5px;padding-bottom:4px}#rwF .filter{grid-column:2;grid-row:2;grid-template-columns:1fr;padding:6px 10px}#rwF .mitte{grid-column:1;grid-row:2/4;padding-top:6px;padding-left:max(12px,env(safe-area-inset-left))}#rwF .fuss{grid-column:2;grid-row:3;align-self:end;border-top:0;background:none;padding-top:0;padding-right:max(12px,env(safe-area-inset-right))}#rwF .chip{min-height:44px}#rwF .was canvas{width:96px;height:72px}#rwF .haupt{font-size:24px;min-height:54px}}"+
 "@media (max-width:350px){#rwF .ziel{grid-template-columns:76px 1fr auto;gap:2px 7px}#rwF .ziel canvas{width:76px;height:57px}#rwF .ziel b{font-size:21px}#rwF .rechts strong,#rwF .wache{font-size:19px}#rwF .was canvas{width:96px;height:72px}}";
var SCHILD='<svg viewBox="0 0 17 20" aria-hidden="true"><path d="M1 2h15v8q0 6-7.5 9Q1 16 1 10z" fill="#5d0b07"/><path d="M3 4h5.5v12.5Q3 14 3 10z" fill="#a8382a"/></svg>';
function wache(z,lang){var s=el('span','wache');s.innerHTML=SCHILD;s.appendChild(D.createTextNode(lang?wacheText(z):z.n==null?'?':String(z.n)));s.setAttribute('aria-label',wacheText(z));return s}
function wacheText(z){return t(z.n==null?'wache.fremd':z.n===0?'wache.0':z.n===1?'wache.1':'wache.n',{n:z.n})}
// WS8: Anführer nur, wenn ausgespäht: „☠☠☠ Name“, sonst nichts (die Bewachung sagt schon „?“)
function chefText(z){var R=root.AT3BERUECHTIGT,b=z.boss;return !b||!b.name?'':R&&R.zeile?R.zeile(b):'☠'.repeat(b.stufe)+' '+b.name}
function wannText(z,heute){if(z.tag==null)return'';var d=Math.max(0,(heute|0)-z.tag);return d<1?t('heute'):d<2?t('gestern'):t('vor',{d:d})}
function wareZeile(e){var s=el('span'),f=fuellung(e);s.appendChild(D.createTextNode((e.name||e.w)+' '));if(f==null)s.appendChild(D.createTextNode('?'));else{dazu(s,el('span','punkte','●●●●'.slice(0,f)+'○○○○'.slice(0,4-f)));s.appendChild(D.createTextNode(' '+e.jetzt))}return s}

function zeige(o){if(offen)offen.schluss(null);if(AUS||!D)return Promise.resolve(null);o=o||{};
 var fertig=false,antwort,F,blatt,mitte,fuss,seite='',sperre=0,Ls=[],filter='nearest',schau=false,gewaehlt=[],spaeher=0,ziel=null,U=null,laedt=true,geaendert=false,fehler=o.fehler||'',P=sortiere(o.leute),samm=null,malU=0,vorher=D.activeElement,mess={liste:0,trupp:0,zeilen:0},rolle=0;
 var V0=new Promise(function(ja){antwort=ja});
 function schluss(w){if(fertig)return;fertig=true;offen=null;clearTimeout(malU);if(samm)samm.zu();D.removeEventListener('keydown',taste,true);if(F){[].forEach.call(F.querySelectorAll('canvas'),function(c){c.width=c.height=0});F.remove()}W.zustand=null;if(vorher&&vorher.focus)try{vorher.focus({preventScroll:true})}catch(e){}antwort(w)}
 offen={schluss:schluss};
 function zurueck(){if(seite==='trupp'&&!o.nurZiel){seite='';liste();return}if(schau){schau=false;gewaehlt=[];liste();return}schluss(null)}
 function taste(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();zurueck()}else if(e.key==='Tab'){var B=[].slice.call(F.querySelectorAll('button')),i=B.indexOf(D.activeElement);if(!e.shiftKey&&i===B.length-1){e.preventDefault();B[0].focus()}else if(e.shiftKey&&i<=0){e.preventDefault();B[B.length-1].focus()}}}
 // Nach einem Seitenwechsel kurz taub: der zweite Tipper eines Doppeltippers trifft sonst etwas auf der neuen Seite
 function klick(b,f){b.onclick=function(){if(fertig||Date.now()<sperre)return;f()};return b}
 function kopf(titel,klein){var k=el('div','kopf'),z=klick(el('button','zur','‹ '+t('zurueck')),zurueck),d=el('div');return dazu(k,z,dazu(d,el('b','',titel),klein?el('small','',klein):null))}
 function malen(L){clearTimeout(malU);(function eins(){var x=L.shift();if(!x||fertig)return;if(!x[0].isConnected)return eins();bild(x[1]).then(function(c){if(x[0].isConnected){x[0].width=BW;x[0].height=BH;x[0].getContext('2d').drawImage(c,0,0)}},function(e){console.warn('RZ4',e)}).then(function(){if(!fertig)malU=setTimeout(eins,8)})})()}
 function leinw(z){var c=el('canvas');c.width=BW;c.height=BH;boden(c,(SZENE[typ(z)]||[GRAS])[0]);return c}
 function neueSeite(s){seite=s;sperre=Date.now()+(blatt.firstChild?320:0);if(samm){samm.zu();samm=null}clearTimeout(malU);blatt.textContent=''}
 function auf(z){ziel=z;U=karrenVor(z,o,{ids:vorschlag(z,P.frei),karren:0,ochse:false},P.frei);geaendert=false;trupp()}

 // ── Seite 1: Ziele ──
 function liste(){var alt=mitte&&seite==='liste'?mitte.scrollTop:rolle;neueSeite('liste');
  dazu(blatt,kopf(t(schau?'titel.schau':'titel'),t(schau?'unter.schau':'unter')));var fl=el('div','filter');['nearest','richest','easy'].forEach(function(f){var b=klick(el('button','chip',t('f.'+f)),function(){filter=f;rolle=0;mitte.scrollTop=0;zeilen()});b.dataset.f=f;fl.appendChild(b)});
  mitte=el('div','mitte');fuss=el('div','fuss');dazu(blatt,fl,mitte,fuss);zeilen();mitte.scrollTop=alt}
 function sicht(){return ordne(Ls,filter).slice(0,Z.zeilen)}
 function zeilen(){if(seite!=='liste')return;var t0=root.performance.now(),L=sicht(),B=[],oben=mitte.scrollTop;mitte.textContent='';[].forEach.call(blatt.querySelectorAll('.chip'),function(c){c.setAttribute('aria-pressed',String(c.dataset.f===filter))});
  L.forEach(function(z){var b=el('button','ziel'+(leer(z)?' leer':'')),c=leinw(z),m=el('div'),r=el('div','rechts'),g=ladung(z,60),an=gewaehlt.indexOf(z.schl)>=0,wn=wannText(z,o.heute),A=(z.waren||[]).concat(z.tiere||[]),ch=chefText(z);b.dataset.schl=z.schl;
   var wz=leer(z)?el('span','',t('leer')):A.length?wareZeile(A[0]):el('span','',t('ware.fremd'));if(A.length>1&&!leer(z))wz.appendChild(D.createTextNode(' '+t('mehr',{n:A.length-1})));
   b.setAttribute('aria-label',z.name+', '+dauer(z.t)+', '+wacheText(z)+(ch?', '+ch:''));dazu(m,el('b','',z.kurz||z.name),ch?el('span','boss',ch):null,wz,el('small','',[g?t(wn?'wert.kurz':'wert',{g:g}):hoechst(z)?t('wert.bis',{g:hoechst(z)}):'',wn].filter(Boolean).join(' · ')));
   dazu(r,el('strong','',schau&&an?'✓ '+dauer(z.t):dauer(z.t)),wache(z));if(schau){b.setAttribute('aria-pressed',String(an));if(an)b.className+=' an'}
   klick(b,function(){if(!schau){rolle=mitte.scrollTop;auf(z);return}var i=gewaehlt.indexOf(z.schl);if(i>=0)gewaehlt.splice(i,1);else if(gewaehlt.length>=Z.schau)return sage(t('g.drei'),true);else gewaehlt.push(z.schl);zeilen()});
   dazu(b,c,m,r);mitte.appendChild(b);B.push([c,typ(z)])});
  if(!L.length)mitte.appendChild(el('p','leise',fehler||t(laedt?'sucht':'nichts')));else if(laedt)mitte.appendChild(el('p','leise',t('sucht')));
  mitte.scrollTop=oben;mess.zeilen=L.length;listeFuss(L);malen(B);mess.liste=Math.max(mess.liste,root.performance.now()-t0)}
 function sage(s,nein){var p=fuss.querySelector('.satz');p.textContent=s;p.classList.toggle('nein',!!nein)}
 function haupt(txt,klein,sperr,f){var b=el('button','haupt',txt);if(klein)b.appendChild(el('small','',klein));if(sperr)b.setAttribute('aria-disabled','true');return klick(b,function(){if(sperr)sage(sperr,true);else f()})}
 function listeFuss(L){fuss.textContent='';var s=el('p','satz');s.setAttribute('role','status');fuss.appendChild(s);
  if(!schau){var z=L.filter(function(x){return!leer(x)})[0],lauf=o.laeuft&&o.laeuft.raub;s.textContent=lauf||t('tipp');if(lauf)s.className='satz nein';
   dazu(fuss,haupt(t('weiter'),z?z.kurz||z.name:t(laedt?'sucht':'nichts'),lauf||(z?'':fehler||t(laedt?'sucht':'nichts')),function(){rolle=mitte.scrollTop;auf(z)}),klick(el('button','neben',t('schau')),function(){schau=true;gewaehlt=[];liste()}));return}
  var K=P.frei.filter(function(p){return p.hp>=Z.zieht}),wer=K.length?K[spaeher%K.length]:null,g=o.laeuft&&o.laeuft.schau||(!wer?t(P.frei.length||!(o.leute||[]).length?'g.keine':'g.alleweg'):!gewaehlt.length?t('g.ziel'):'');s.textContent=t('schau.satz',null,spaeher);
  dazu(fuss,haupt(wer?t('schau.los',{name:kurz(wer.name).toUpperCase()}):t('schau.niemand'),g||t(gewaehlt.length>1?'schau.n':'schau.1',{n:gewaehlt.length}),g,function(){schluss(rein({art:'schau',ziele:gewaehlt.map(function(k){return Ls.filter(function(z){return z.schl===k})[0]}).filter(Boolean),ids:[wer.id]}))}));
  if(K.length>1)fuss.appendChild(klick(el('button','neben',t('schau.anderer')),function(){spaeher++;listeFuss(L)}))}
 function kurz(n){return String(n||'?').split(' ')[0]}

 // ── Seite 2: Trupp und Karren ──
 function trupp(){var t0=root.performance.now();neueSeite('trupp');var z=ziel,w=el('div','was'),c=leinw(z),d=el('div'),A=(z.waren||[]).concat(z.tiere||[]),wn=wannText(z,o.heute);
  dazu(blatt,kopf(z.kurz||z.name,z.kurz?z.name:''));mitte=el('div','mitte');fuss=el('div','fuss');dazu(blatt,mitte,fuss);
  dazu(d,el('p','',t('weg',{t:dauer(z.t)})),dazu(el('p'),wache(z,1)),chefText(z)?el('p','boss',chefText(z)):null);if(leer(z))d.appendChild(el('p','',t('leer')));else if(!A.length)d.appendChild(el('p','',t('ware.fremd')));else A.slice(0,3).forEach(function(e){d.appendChild(dazu(el('p'),wareZeile(e)))});if(wn)d.appendChild(el('p','leise',wn));
  dazu(mitte,dazu(w,c,d));malen([[c,typ(z)]]);
  var h=el('h3','',t('wer'));h.id='rwWer';dazu(h,el('span'));mitte.appendChild(h);var G=el('div','leute'),S=[];P.frei.forEach(function(p){var b=el('button','mann'),cv=el('canvas');cv.width=72;cv.height=90;b.dataset.id=p.id;dazu(b,cv,el('span','',kurz(p.name)),p.hp<Z.fit?el('small','',t('wund',{n:Math.round(p.hp)})):null,el('i','','✓'));b.setAttribute('aria-label',p.name+(p.hp<Z.fit?', '+t('wund',{n:Math.round(p.hp)}):''));
    klick(b,function(){var i=U.ids.indexOf(p.id);if(i>=0)U.ids.splice(i,1);else if(U.ids.length>=Z.trupp)return sage(t('g.zehn'),true);else U.ids.push(p.id);geaendert=true;stand()});G.appendChild(b);if(p.g)S.push({cv:cv,g:p.g,key:function(){var X=root.AT3GESICHT;return'kf:'+(X?X.stempel(p.g,null):p.id)}})});
  mitte.appendChild(G);if(P.liegt||P.fort)mitte.appendChild(el('p','leise',[P.fort?t('fort',{n:P.fort}):'',P.liegt?t('liegt',{n:P.liegt}):''].filter(Boolean).join(' ')));
  if(S.length&&o.gesichter)Promise.resolve(o.gesichter()).then(function(s){if(!s)return;if(fertig||seite!=='trupp'||!S[0].cv.isConnected)return s.zu();samm=s;s.dazu(S)}).catch(function(e){console.warn('RZ4 faces',e)});
  stand();mess.trupp=Math.max(mess.trupp,root.performance.now()-t0)}
 function stand(){var G=gespanne(U,o,P.frei),pl=platz(G),n=U.ids.length,h=blatt.querySelector('#rwWer'),kb=el('div','karren'),x=o.ochsen&&o.ochsen[0],nK=(o.karren||[]).length;
  [].forEach.call(blatt.querySelectorAll('.mann'),function(b){b.setAttribute('aria-pressed',String(U.ids.indexOf(+b.dataset.id)>=0))});h.textContent=t('wer');h.appendChild(geaendert?klick(el('button','',t('vorschlag')),function(){U=karrenVor(ziel,o,{ids:vorschlag(ziel,P.frei),karren:0,ochse:false},P.frei);geaendert=false;stand()}):el('span','',t('anzahl',{n:n,max:Math.min(Z.trupp,P.frei.length)})));
  [1,2].forEach(function(k){var q=gespanne({ids:U.ids,karren:k,ochse:U.ochse},o,P.frei),b=el('button','kar',t('karre.'+k)),nein=k>nK?(k===1&&o.karrenGrund||t(k===1?'g.karren':'g.einKarren')):'';b.appendChild(el('small','',nein?t('karre.weg'):q.some(function(e){return!e.zieher.ids.length})?t('karre.leute'):t('platz',{n:platz(q)})));b.setAttribute('aria-pressed',String(U.karren===k));if(nein)b.setAttribute('aria-disabled','true');kb.appendChild(klick(b,function(){if(nein)return sage(nein,true);U.karren=k;geaendert=true;mehrLeute();stand()}))});
  if(x&&nK){var b=el('button','kar',x.name);b.appendChild(el('small','',t('ochse',{n:x.last})));b.setAttribute('aria-pressed',String(U.ochse));kb.appendChild(klick(b,function(){U.ochse=!U.ochse;geaendert=true;stand()}))}
  var gr=grund(U,o,P.frei),nein=gr[0]==='*'?gr[1]:gr[0]?t(gr[0]):'';fuss.textContent='';var s=el('p','satz'+(nein?' nein':''),nein||urteil());s.setAttribute('role','status');
  dazu(fuss,kb,s,haupt(t('los'),t(U.karren>1?'los.2':'los.1',{n:t(n===1?'mann':'leute',{n:n}),p:pl}),nein,function(){schluss(rein({art:'raub',ziel:ziel,ids:P.frei.filter(function(p){return U.ids.indexOf(p.id)>=0}).map(function(p){return p.id}),karren:gespanne(U,o,P.frei)}))}))}
 // Zweiter Karren gewählt, aber zu wenige Zieher: die nächsten Gesunden kommen von selbst dazu
 function mehrLeute(){if(U.karren<2)return;var ziel2=U.ochse?Z.kopf:Z.kopf*2;P.frei.forEach(function(p){if(U.ids.length<ziel2&&p.hp>=Z.fit&&U.ids.indexOf(p.id)<0)U.ids.push(p.id)})}
 function urteil(){var n=ziel.n,m=U.ids.length,nr=ziel.schl.length+m;return leer(ziel)?t('u.leer'):n==null?t('u.fremd',null,nr):n===0?t('u.0',null,nr):m<=n?t('u.wenig',{n:n}):m<n*2?t('u.gleich'):t('u.viele',null,nr)}

 function melde(L){if(fertig)return;Ls=zusammen(Ls,L||[]);
  if(o.schl&&!ziel){var z=Ls.filter(function(x){return x.schl===o.schl})[0];if(z){auf(z);return}}if(seite==='liste'){rolle=mitte.scrollTop;zeilen()}}
 texte().then(function(){if(fertig)return;if(!D.getElementById('rwCss')){var st=el('style');st.id='rwCss';st.textContent=CSS;D.head.appendChild(st)}
  F=el('div');F.id='rwF';F.tabIndex=-1;F.setAttribute('role','dialog');F.setAttribute('aria-modal','true');F.setAttribute('aria-label',t('titel'));blatt=el('div','blatt');F.appendChild(blatt);(o.hof||D.body).appendChild(F);D.addEventListener('keydown',taste,true);
  W.zustand={mess:mess,liste:function(){return sicht()},U:function(){return U},seite:function(){return seite},laedt:function(){return laedt},gesichter:function(){return samm&&samm.mess}};liste();F.focus({preventScroll:true});if(o.auf)o.auf();
  var q=o.ziele;Promise.resolve(typeof q==='function'?q(melde):q).then(function(L){laedt=false;if(Array.isArray(L)&&L.length)melde(L);if(seite==='liste')zeilen()}).catch(function(e){console.warn('RZ4',e);laedt=false;fehler=fehler||t('g.karte');if(seite==='liste'&&!fertig)zeilen()})}).catch(function(e){console.warn('RZ4 texts',e);schluss(null)});
 return V0}

// ══════ Spielanschluss (spiel.js): S = {kern, karte, seed, heim(), glad(), ort(r) → {k, name, punkt, posten:[…], namen:[…]}, orte(h) → [[k, x, y, Größe]], json, info(text), anschluss(), v, lauf()} ══════
var DATEN=null;
function daten(S){return DATEN||(DATEN=Promise.all([S.json('daten/waren.json'),S.json('daten/rezepte.json')]).then(function(a){var W0={};a[0].waren.forEach(function(w){W0[w.id]=w});return{W:W0,rez:a[1],E:{}}},function(e){DATEN=null;throw e}))}
var TIERE={sheep:1,cattle:1,pigs:1};
// Ziele eines Orts. Ware minus eigene Beute; die Bewachung kennt nur, wer sie ausgespäht hat (berichte aus raubzug.js)
function zieleVon(S,O,X){var h=S.heim(),z=S.kern.zustand||{},tag=Math.floor((z.tick||0)/12000),R0=root.AT3BETRIEBE,BE={},bz=z.fuhren&&z.fuhren.bz,B=root.AT3BEUTEZUG;(z.raubzug&&z.raubzug.berichte||[]).forEach(function(b){BE[b.schl]=b});return O.posten.map(function(p,i){
  // RZ8: Wachen, Vorrat und Anführer aus betriebe.js. Gezeigt wird nur, was man weiß (sicht); echt(log) = die Wahrheit für den Weltkern, raubt = Tag des letzten Raubs, auch durch bezahlte Räuber (Protokoll des Orts)
  if(S.seed!=null&&R0&&!R0.AUS&&R0.daten()){var A={name:String(O.namen[i]).slice(0,60),tag:tag,bz:bz,raub:z.raubzug&&z.raubzug.raub},E0=R0.ziel(S.seed,p,O.k,{name:O.name},A);if(E0){var s=R0.sicht(E0,z.raubzug&&z.raubzug.berichte,tag),W1=function(a,b){return b.voll*b.preis-a.voll*a.preis};s.waren.sort(W1);
   return Object.assign(s,{kurz:p.name,ort:O.name,t:h?weg(h,p):1200,echt:function(log){var raubt=R0.letzterRaub(bz,log,E0.schl,A.raub);return Object.assign(R0.ziel(S.seed,p,O.k,{name:O.name},Object.assign({},A,{raub:raubt})),{raubt:raubt})}})}}
  var id='a'+p.zelle+'.'+p.nr,schl=O.k+'/aussenposten/'+id,E=X.E[p.id]||(X.E[p.id]=ertrag(X.rez,p.id,3)),f=B&&bz?B.fehlt(bz,schl,tag):{},L=Object.keys(E).map(function(w){return{w:w,name:(X.W[w]||{}).name||w,voll:E[w],jetzt:Math.max(0,E[w]-(f[w]||0)),preis:(X.W[w]||{}).preis||1}}).sort(function(a,b){return b.jetzt*b.preis-a.jetzt*a.preis}),T=function(e){return!!TIERE[e.w]},b=BE[schl],bn=b&&b.n!=null?b.n:null;
  return{schl:schl,id:id,typ:p.id,k:O.k,name:O.namen[i],kurz:p.name,ort:O.name,x:p.x,y:p.y,t:h?weg(h,p):1200,stufe:b&&b.stufe!=null?b.stufe:null,n:bn,arbeiter:null,boss:null,tag:bn==null?null:b.tag,waren:L.filter(function(e){return!T(e)}),tiere:L.filter(T)}})}
function fortVon(G,R){var F={},nimm=function(L){(L||[]).forEach(function(i){F[+(i&&i.id!=null?i.id:i)]=1})};if(!G)return F;[G.ang,G.fa].forEach(function(A){(A&&A.zug||[]).forEach(function(q){nimm(q.ids)})});if(G.tu&&G.tu.t)nimm((G.tu.t.L||[]).filter(function(x){return!x.tot}));
 if(G.wl){if(G.wl.b)nimm(G.wl.b.ids);(G.wl.tr||[]).forEach(function(q){nimm(q.ids)})}if(G.su&&G.su.trupp)nimm(G.su.trupp.ids);if(G.na)nimm(G.na.ids||G.na.b&&G.na.b.ids);if(G.ar&&G.ar.termin)nimm(G.ar.termin.ids);if(G.arena&&G.arena.termin)nimm(G.arena.termin.ids);if(R){nimm(R.ids);nimm(R.spaeher&&R.spaeher.ids)}
 for(var id in G.per||{})if(G.per[id]&&(G.per[id].fuhre||G.per[id].hilft||G.per[id].malt||G.per[id].stiehlt))F[+id]=1;return F}
function wert(g){var s=g&&g.stats||{},n=0,x=0;['strength','stamina','agility','dexterity'].forEach(function(f){if(typeof s[f]==='number'){x+=s[f];n++}});return n?x/n:50}
function leuteVon(G,kader,R){var F=fortVon(G,R),K={},L=[],id;(kader||[]).forEach(function(k){K[k.pid]=k});for(id in G&&G.per||{}){var e=G.per[id],k=K[id];if(!e||e.tot)continue;L.push({id:+id,name:e.name||'#'+id,hp:e.hp==null?100:e.hp,ruht:!!(e.ruht||k&&k.ruht),fort:!!(F[id]||k&&k.weg),wert:k?wert(k.g):50,g:k&&k.g||null})}return L}
function karrenVon(z){var F=z&&z.fuhren&&z.fuhren.f||[],frei=[],wo=[];for(var nr=1;nr<=5;nr++){var e=F[nr-1];if(!e||e.stand===0)frei.push(nr);else if(e.ortName)wo.push(e.ortName)}return{frei:frei,grund:frei.length?'':wo.length?t('g.karrenIn',{ort:wo.filter(function(x,i){return wo.indexOf(x)===i}).slice(0,2).join(', ')}):t('g.karren')}}
// opt: {schl} gleich dieses Ziel, {k} nur Betriebe dieses Orts (Ortsinfo), sonst die Umgebung des Ludus
function betriebe(S){return S.seed==null?null:Promise.all([modul('betriebe.js','AT3BETRIEBE'),modul('beruechtigte.js','AT3BERUECHTIGT')]).then(function(a){return Promise.all([a[0].bereit,a[1].bereit])}).catch(function(e){console.warn('RZ4 places',e)})}
// Vor dem Abmarsch: das volle Ziel statt der Fassung mit ?. Scheitert die Frage nach dem Protokoll des Orts, zählen nur die eigenen Raubzüge
function wahrheit(S,w){var L=w.art==='raub'?[w.ziel]:w.ziele;return Promise.all(L.map(function(z){if(!z.echt)return z;return Promise.resolve(S.kern.leute?S.kern.leute({frage:'ziel',k:z.k,dwi:1}):null).then(function(r){return r&&r.ort&&r.ort.dwi&&r.ort.dwi.log},function(){return null}).then(z.echt)})).then(function(E){return Object.assign({},w,w.art==='raub'?{ziel:E[0]}:{ziele:E})})}
function spiel(S,opt){opt=opt||{};if(AUS)return Promise.resolve({ok:false,warum:'aus'});if(S.lauf()&&root.AT3RAUBLAUF.oeffne&&root.AT3RAUBLAUF.oeffne())return Promise.resolve({ok:true,warum:'wartet'});      // RZ8: der Trupp liegt schon vor einem Betrieb und wartet
 return Promise.all([daten(S),texte(),modul('beutezug.js','AT3BEUTEZUG').catch(function(){}),S.kern.glaDaten?S.kern.glaDaten({fang:1}).catch(function(){}):null,S.kern.ochsen?S.kern.ochsen().catch(function(){}):null,betriebe(S)]).then(function(a){var G=S.glad(),z=S.kern.zustand||{},K=karrenVon(z),R=z.raubzug;
  var o={auf:opt.auf,heute:Math.floor((z.tick||0)/12000),schl:opt.schl,nurZiel:!!opt.schl,leute:leuteVon(G,a[3]&&a[3].kader,R),karren:K.frei,karrenGrund:K.grund,ochsen:(a[4]&&a[4].tiere||[]).filter(function(x){return x.frei===''&&x.last>0}).sort(function(x,y){return y.last-x.last||x.nr-y.nr}),laeuft:{raub:R&&R.st?t('g.laeuft'):'',schau:R&&R.spaeher?t('g.schaut'):''},
   gesichter:function(){return modul('gesicht.js','AT3GESICHT').then(function(X){return X&&X.sammler&&!X.AUS?X.sammler({ka:S.anschluss,v:S.v,still:function(){return!!offen}}):null})},
   ziele:function(melde){if(opt.ort)return Promise.resolve(zieleVon(S,opt.ort,a[0],0));var h=S.heim();if(!h)return Promise.reject(new Error('no home'));return S.orte(h).then(function(L){L=L.slice(0,Z.orte);var i=0;return(function eins(){if(i>=L.length||!offen)return null;return Promise.resolve(S.ort(L[i++][0])).then(function(O){if(O&&O.posten.length)melde(zieleVon(S,O,a[0]))},function(e){console.warn('RZ4 town',e)}).then(eins)})()})}};
  return zeige(o)}).then(function(w){if(!w)return{ok:true,warum:'back'};if(!S.lauf()){S.info(t('probe'));return{ok:true,probe:true,wahl:w}}
   var q='rz'+Date.now().toString(36),name=w.art==='raub'?w.ziel.kurz||w.ziel.name:'';return wahrheit(S,w).then(function(e){S.kern.befehl('rzLos',befehl(e,q));S.info(t(w.art==='raub'?'unterwegs':'unterwegs.schau',{name:name}));
   // Antwort des Weltkerns abwarten: lehnt er ab, steht der Grund da
   return new Promise(function(ja){var n=0;(function sieh(){var R=(S.kern.zustand||{}).raubzug,m=R&&R.meld;if(m&&m.q===q){if(!m.ok)S.info(t(TX['m.'+m.grund]!=null?'m.'+m.grund:'m.sonst'));return ja({ok:!!m.ok,warum:m.grund||'',q:q,wahl:w})}if(++n>100){S.info(t('m.sonst'));return ja({ok:false,warum:'still',q:q,wahl:w})}root.setTimeout(sieh,80)})()})})})}
// rzLos in der Form von raubzug.js: voller Datensatz, Name höchstens 60 Zeichen
function befehl(w,q){var Z1=function(z){return Object.assign({},z,{name:String(z.name).slice(0,60)})};return w.art==='raub'?{q:q,art:'raub',ziel:Z1(w.ziel),ids:w.ids,karren:w.karren}:{q:q,art:'schau',ziel:w.ziele.map(Z1),ids:w.ids,karren:[]}}
// Betrieb unter dem Finger: der nächste Posten höchstens r Felder vom Punkt
function bei(O,x,y,r){var b=null,bd=r;if(O)O.posten.forEach(function(p,i){var dx=Math.abs(p.x-x)%614400;dx=Math.min(dx,614400-dx);var d=Math.max(dx,Math.abs(p.y-y));if(d<=bd){bd=d;b={schl:O.k+'/aussenposten/a'+p.zelle+'.'+p.nr,name:O.namen[i],d:d}}});return b}

var W={AUS:AUS,Z:Z,SZENE:SZENE,ladung:ladung,leer:leer,ordne:ordne,fuellung:fuellung,sortiere:sortiere,wieViele:wieViele,vorschlag:vorschlag,gespanne:gespanne,platz:platz,karrenVor:karrenVor,grund:grund,weg:weg,ertrag:ertrag,fortVon:fortVon,leuteVon:leuteVon,karrenVon:karrenVon,zieleVon:zieleVon,befehl:befehl,bei:bei,bild:bild,zeige:zeige,spiel:spiel,schliessen:function(){if(offen)offen.schluss(null)},zustand:null};
if(typeof module!=='undefined'&&module.exports)module.exports=W;else root.AT3RAUBWAHL=W;
})(typeof self!=='undefined'?self:globalThis);
