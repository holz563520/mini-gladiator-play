// WAS DIE DATEI TUT: Seite „Kampf wählen“ (AT3 Schritt AW2, TURNIER_FAHRPLAN.md, Aussehen nach screenshots/aw/skizze.png). window.AT3KAMPFWAHL.
//  auf(o) → Promise {ok, warum?, ziel?: {wahl:true, k}}, sobald die Arenen dastehen · zu() schließt und gibt alles frei · neu() neue Gladiatorenmeldung (nur bei offener Seite Arbeit)
//  o = {json(datei), v, glad() → Meldung der Gladiatoren, kern, frage(d) → Promise (Bildkern, Frage „arena“), heim() → {x, y}, fa() → Promise (fremdarena-ui.js geladen), anschluss() → Promise AT3Kampf,
//       befehl(w) schickt fremdKampf, alle() öffnet die Arenaliste, info(text)}
// Aufbau: oben Arena mit deinen Leuten (blau) gegen die Gegner (rot), Streifen mit Wort, Totenköpfen und Preisgeld, darunter Gesichter, drei Arenen, roter Knopf. Vorausgewählt sind der stärkste freie, gesunde
//  Kämpfer und die sicherste Arena. Drei Arenen: sicher, ausgeglichen, gefährlich für genau die gewählten Männer (drei()). Rotes Gesicht antippen: die anderen Schulen.
// AP8b: Hat die Arena eine Hausregel (K.regel, hausregel.js), steht das Regelbrett über der Siegchance und ihr Zeichen auf dem Arenabild der Reihe; Chance und Befehl (hr) kennen sie.
// P3 (25.12.2026): Knopf „Bribe“ oben rechts → drei Angebote (kampfkauf.js) mit Preis und Siegchance vorher und nachher. Gekauft wird je Arena, bezahlt erst beim Losschicken im Weltkern (Befehlsfeld kf). Bei unbekannten Leuten keine
//  Chance, also auch kein Angebot. Reicht das Gold nicht mehr, gilt der Kauf nicht. Notausschalter ?p3=0.
// MA5 (MANAGER_FAHRPLAN.md): o.vor = {k, tage, ids, s, gk, sp, seed, hf?: {id, n, preis, name, ort}} öffnet die Seite mit genau dieser Auswahl (Tipp auf ein Bild im Tageszettel); danach lässt sich alles ändern. hf = offene
//  Herausforderung: ihr Preisgeld und das Feld hf im Befehl gelten nur mit genau n Männern. arenaMalen(c, K, json) malt das Arenabild auch für den Zettel.
// Keine eigene Regel: Chancen kampfchance.js (AW1), Wege, Stufen, Schulen und Spieltage arenakarte.js, Gegner und Herkunft fremdarena-ui.js, Reise und Kampf fremdarena.js (Befehl fremdKampf wie das Fenster
//  „Choose Opponent“). Nichts im Spielstand. Gesichter: Nahaufnahme als Standbild (gesicht.js knapp, Kampfkern nahbild), eines nach dem anderen, danach so lange Pause, wie der Kern gemalt hat.
// Kosten: geschlossen nichts, offen nichts je Bild. Arenabilder je Seite einmal klein vorgezeichnet (höchstens fünf), Gesichter einmal, beim Schließen alles frei.
// Zahlen sind Vorschläge (Regel 11): WEIT Tagesreisen, WARTEN Tage auf Spiele. Notausschalter ?aw2=0, ?aw=0 (alles wie vorher, spiel.js).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]aw2?=0(&|$)/.test(root.location.search||''));
var D=root.document, TAG=12000, WX=614400, WEIT=2, WARTEN=1, MAXT=3, GESUND=70, BW=780, BH=744, MITTE=366, GB=248, GH=208;

// ══ Rechnung (auch in Node) ══
// A = [{stufe, p}] (p = Siegchance oder null = unbekannt), fest = Stelle in A, die auf jeden Fall dabei ist. Ergibt höchstens drei Stellen, sicherste zuerst
function drei(A,fest){var R=A.map(function(a,i){return i}),W=[],n;
 function nimm(L,wert){var b=null;L.forEach(function(i){if(W.indexOf(i)<0&&(b==null||wert(A[i])>wert(A[b])))b=i});if(b!=null)W.push(b);return b}
 function mit(f){return R.filter(function(i){return f(A[i].p)})}
 if(A.length&&A[0].p==null)W=R.slice(0,3);
 else{if(nimm(mit(function(p){return p>=.8}),function(a){return a.stufe})==null)nimm(R,function(a){return a.p});      // sicher: von den sicheren die mit dem meisten Gold
  nimm(mit(function(p){return p>=.4&&p<.8}),function(a){return -Math.abs(a.p-.6)});nimm(mit(function(p){return p<.4}),function(a){return a.p});
  for(n=0;W.length<3&&n<3;n++)nimm(R,function(a){return -Math.abs(a.p-.6)})}
 if(fest!=null&&fest>=0&&W.indexOf(fest)<0){var b=0;W.forEach(function(i,j){if(Math.abs(A[i].stufe-A[fest].stufe)<Math.abs(A[W[b]].stufe-A[fest].stufe))b=j});W[W.length?b:0]=fest}
 return W.sort(function(a,b){return(A[b].p==null?0:A[b].p)-(A[a].p==null?0:A[a].p)||A[a].stufe-A[b].stufe||a-b})}
// Gegner zur Wahl für eine Arenakarte K, gefragt für den Ankunftstag ab: [{i, s, gk, ort, name, sp (Spieltag oder null), warten, mal}], der vorausgewählte zuerst:
// das höchste Preisgeld, das man ohne langes Warten bekommt (Spiele zahlen doppelt), sonst die Hausschule, die daheim ist
function gegnerListe(K,ab){var L=[],P=K.spiele||{},in_=P.in==null?-1:P.in,h=K.schulen[0];
 if(in_>=0&&h){(P.gaeste||[]).forEach(function(s){L.push({i:'g'+s.k+'.'+s.s,s:s.s,gk:s.k,ort:s.ort,name:s.name,sp:ab+in_,warten:in_,mal:2})});L.push({i:'s0',s:h.s,gk:K.k,ort:K.ort,name:h.name,sp:ab+in_,warten:in_,mal:2})}
 var H=K.schulen.map(function(s){return{i:'h'+s.s,s:s.s,gk:K.k,ort:K.ort,name:s.name,sp:null,warten:0,mal:1,fort:s.daheim===false}}).sort(function(a,b){return a.fort-b.fort});
 return in_>=0&&in_<=WARTEN?L.concat(H):H.concat(L)}
function grundVon(g){return !g?'':g==='fa.g.ruht'?'hurt':g==='fa.g.weg'?'away':'busy'}
// Reihenfolge der Leute: frei vor nicht frei, gesund vor angeschlagen, bekannt nach Stärke, Unbekannte dahinter nur nach Gesundheit (ihre Stärke darf niemand erraten)
function ordne(L){return L.slice().sort(function(a,b){return(a.grund?1:0)-(b.grund?1:0)||(a.hp<GESUND?1:0)-(b.hp<GESUND?1:0)||(a.st==null?1:0)-(b.st==null?1:0)||(b.st||0)-(a.st||0)||b.hp-a.hp||a.id-b.id})}
function kurz(n){var W=String(n||'?').split(' ');return W[0]==='The'&&W[1]?W[1]:W[0]}
function tageHeim(tage,warten){return Math.max(1,Math.ceil(2*(tage||0)+(warten||0)))}
// Befehl fremdKampf, gleiche Felder wie parkBefehl in fremdarena-ui.js
function befehl(K,w,ids,seed,q,bes,kf){var l=K.lage,b={q:q,k:K.k|0,ort:String(K.ort||'').slice(0,80),gr:K.gr|0,x:K.punkt[0]|0,y:K.punkt[1]|0,ids:ids.slice(0,MAXT),seed:seed>>>0,s:w.s,gk:w.gk,stufe:K.stufe|0};
 if(kf)b.kf=kf;if(K.regel)b.hr=K.regel;if(w.hf&&ids.length===w.hn)b.hf=w.hf;if(w.sp!=null)b.spieltag=w.sp;if(l)b.tor=[(((l.x+(l.w>>1))%WX)+WX)%WX,l.y+l.h];
 b.arena=String(K.name).slice(0,120);b.schule=String(w.name).slice(0,120);b.gort=String(w.ort).slice(0,120);b.bes=String(bes||'').slice(0,120);b.hn=String(K.schulen[0].name).slice(0,120);return b}

// ══ Anzeige ══
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'',basis=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',T=null,S=null,LAEDT={};
function modul(f,glob){if(root[glob])return Promise.resolve(root[glob]);return LAEDT[f]||(LAEDT[f]=new Promise(function(ja,nein){var s=D.createElement('script');s.src=basis+f+'?v='+V;s.onload=function(){ja(root[glob])};s.onerror=function(){delete LAEDT[f];nein(new Error(f))};D.head.appendChild(s)}))}
function t(k,w){var s=T&&T[k]!=null?T[k]:k;return s.replace(/\{(\w+)\}/g,function(_,n){return w&&w[n]!=null?w[n]:''})}
function el(tag,cls,txt){var e=D.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(tag==='button')e.type='button';return e}
function dazu(e){for(var i=1;i<arguments.length;i++)if(arguments[i])e.appendChild(arguments[i]);return e}
function zeichen(n,cls,alt){var i=el('img',cls);i.src=basis+'kampfwahl/'+n+'.png?v='+V;i.alt=alt||'';i.draggable=false;return i}
function zahl(n){return Number(n).toLocaleString('en-US')}
var CSS="#awF{position:fixed;inset:0;z-index:9650;background:#170c07;color:#fbeecb;font:24px/1.1 'AT3 Text',ui-monospace,monospace;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}#awF *{box-sizing:border-box}#awF:focus{outline:0}"+
 "#awF button{font:inherit;color:inherit;margin:0;padding:0;border-radius:0;cursor:pointer;touch-action:manipulation}#awF button:focus-visible{outline:3px solid #fff3d2;outline-offset:-3px}#awF img,#awF .kopf canvas{image-rendering:pixelated}#awF canvas{display:block}"+
 "#awF .blatt{height:100%;max-width:560px;margin:0 auto;display:flex;flex-direction:column;background:#2a1710}#awF .oben{position:relative;flex:1 1 0;min-height:0;overflow:hidden;background:#8aab4a}#awF .arena{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}"+
 "#awF .leiste{position:absolute;left:12px;right:12px;top:max(12px,env(safe-area-inset-top));display:flex;gap:12px;align-items:flex-start}#awF .zur{width:44px;height:44px;flex:none;display:flex;align-items:center;justify-content:center;background:#e2cc9a;border:3px solid #2a1710}"+
 "#awF h2{flex:1;margin:0;min-width:0;min-height:44px;padding:5px 10px;background:#e2cc9a;border:3px solid #2a1710;color:#2a1710;font:inherit;font-size:24px;line-height:28px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}"+
 "#awF .duell{position:absolute;left:12px;right:12px;bottom:10px;display:flex;align-items:flex-end;justify-content:space-between}#awF .seite{display:flex;gap:4px;background:none;border:0;text-align:center}#awF .kopf{display:block;width:132px;border:4px solid #3c8fc4;background:#1c1712}#awF .rot .kopf{border-color:#d0473e}"+
 "#awF .kopf canvas{width:100%;height:auto;aspect-ratio:124/104}#awF .rot canvas{transform:scaleX(-1)}#awF .kopf span{display:block;background:#1d5479;font-size:26px;line-height:30px;height:30px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#awF .rot .kopf span{background:#7c1a13}#awF .kreuz{width:65px;height:65px;margin-bottom:44px;flex:none}"+
 "#awF .n2 .seite,#awF .n3 .seite{flex:1 1 0;min-width:0}#awF .n2 .rot,#awF .n3 .rot{justify-content:flex-end}#awF .n2 .kopf,#awF .n3 .kopf{flex:0 1 78px;min-width:0;width:auto;border-width:3px}#awF .n2 .kopf span{font-size:20px;line-height:24px;height:24px}#awF .n2 .kreuz,#awF .n3 .kreuz{width:39px;height:39px;margin-bottom:28px}#awF .n3 .kopf{flex-basis:51px}#awF .n3 .seite{gap:2px}#awF .n3 .kopf span{font-size:17px;line-height:20px;height:20px;text-overflow:clip}"+
 "#awF .streif{flex:none;height:80px;padding:0 14px;display:flex;align-items:center;justify-content:space-between;background:#e2cc9a;border-top:4px solid #f2c14e;border-bottom:4px solid #a5804f;color:#2a1710}#awF .wort{font-size:32px;line-height:32px;white-space:nowrap}#awF .toten{display:flex;gap:5px;margin-top:3px;height:20px}#awF .toten img{width:22px;height:20px}#awF .toten b{width:22px;font-weight:normal;font-size:26px;line-height:20px;text-align:center;color:#6a0c06}"+
 "#awF .gold{display:flex;align-items:center;gap:8px;font-size:44px;line-height:44px}#awF .gold img{width:36px;height:36px}#awF .unten{flex:none;padding:12px 12px max(12px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:12px}"+
 "#awF .leute{display:flex;gap:8px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;margin:0 -12px;padding:0 12px;min-height:114px}#awF .leute::-webkit-scrollbar{display:none}#awF .leute button{flex:0 0 calc((100% - 24px)/4);min-width:0}#awF .viele button{flex-basis:calc((100% - 24px)/4.25)}"+
 "#awF .leute button,#awF .arenen button{background:#4a2c1c;border:4px solid #6d4a30}#awF [aria-pressed=true]{border-color:#f2c14e!important}#awF .leute canvas{width:100%;height:80px;object-fit:cover}#awF .leute span{display:block;font-size:22px;line-height:26px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#awF .leute [aria-disabled=true]{cursor:default;color:#c7b48c}#awF .leute [aria-disabled=true] canvas{filter:grayscale(1) brightness(.6)}"+
 "#awF .arenen{display:flex;gap:8px;min-height:132px}#awF .arenen button{flex:1 1 0;min-width:0}#awF .arenen canvas{width:100%;height:96px;object-fit:cover}#awF .arenen span{display:flex;align-items:center;justify-content:center;gap:5px;line-height:28px}#awF .arenen span img{width:18px;height:18px}#awF .arenen .alle{flex:0 0 44px;border-color:#6d4a30;font-size:22px}"+
 "#awF .best{flex:none;height:44px;padding:0 8px;display:flex;align-items:center;gap:6px;background:#8f1a10;border:3px solid #f2c14e;color:#fff3d2;font-size:24px;line-height:1}#awF .best img{width:32px;height:32px}#awF .best.ja{background:#e2cc9a;color:#2a1710}#awF .kauf button{grid-template-columns:64px 1fr auto;min-height:92px;padding:0 8px 0 6px}#awF .kauf button>img{width:64px;height:64px}#awF .kauf .ohne{display:block;min-height:46px;text-align:center}#awF .kauf p{margin:0;padding:4px 6px;font-size:22px;line-height:24px;text-align:center;color:#e2cc9a}#awF .kauf .ch{display:block;font-size:26px;line-height:28px;color:#f2c14e}#awF .kauf [aria-disabled=true]{cursor:default;color:#c7b48c}#awF .kauf [aria-disabled=true]>img{filter:grayscale(1) brightness(.6)}#awF .kauf [aria-disabled=true] .ch{color:#c7b48c}@media (max-width:374px){#awF .best img{display:none}}@media (max-height:600px) and (orientation:portrait){#awF h2{-webkit-line-clamp:1;height:44px;white-space:nowrap;text-overflow:ellipsis;display:block}}"+
 "@media (max-height:740px) and (orientation:portrait){#awF .mitregel .n1 .kopf{width:94px}}@media (max-height:600px) and (orientation:portrait){#awF .mitregel .n1 .kopf{width:72px}#awF .mitregel .kopf span{font-size:18px;line-height:20px;height:20px}#awF .mitregel .kreuz{width:39px;height:39px;margin-bottom:24px}}#awF .regel{flex:none}#awF .arenen button{position:relative}#awF .arenen .rz{position:absolute;left:0;top:0;padding:3px;background:#6a0c06;line-height:0}#awF .arenen .rz img{width:24px;height:24px}#awF .haupt{flex:none;height:88px;width:100%;background:#8f1a10;border:5px solid #f2c14e;color:#fff3d2;font-size:44px;line-height:1;white-space:nowrap;overflow:hidden}#awF .haupt small{display:block;font-size:22px;line-height:24px}#awF .haupt.frag{background:#c22a18}#awF .haupt[aria-disabled=true]{background:#4b4038;border-color:#857562;color:#d8cbb0;cursor:default}"+
 "#awF .fort{padding:30px 8px 0;display:flex;flex-direction:column;gap:18px;text-align:center;font-size:36px;line-height:38px;min-height:358px}#awF .fort p{margin:0;overflow-wrap:anywhere}#awF .fort p+p{font-size:26px;line-height:30px;color:#e2cc9a}#awF .fort .haupt{height:76px;font-size:36px}"+
 "#awF .schulen{height:358px;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:8px}#awF .schulen button{flex:none;display:grid;grid-template-columns:72px 1fr auto;gap:10px;align-items:center;text-align:left;background:#4a2c1c;border:4px solid #6d4a30;padding-right:8px;min-height:68px}#awF .schulen canvas{width:72px;height:60px;transform:scaleX(-1)}#awF .schulen small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:18px;line-height:19px;color:#e2cc9a}#awF .schulen .gold{font-size:28px;gap:5px}#awF .schulen .gold img{width:24px;height:24px}"+
 "@media (max-width:374px){#awF .leute span{font-size:19px!important}}@media (max-height:740px){#awF .streif{height:64px}#awF .wort{font-size:28px;line-height:28px}#awF .gold{font-size:36px}#awF .unten{gap:8px;padding-top:8px;padding-bottom:max(8px,env(safe-area-inset-bottom))}#awF .leute{min-height:90px}#awF .leute canvas{height:58px}#awF .leute span{line-height:24px}#awF .arenen{min-height:98px}#awF .arenen canvas{height:64px}#awF .arenen span{line-height:26px}#awF .haupt{height:64px;font-size:36px}#awF .haupt small{font-size:19px;line-height:20px}#awF .n1 .kopf{width:112px}#awF .fort{padding-top:16px;min-height:268px;gap:12px}#awF .schulen{height:268px}}"+
 "@media (orientation:landscape) and (max-height:560px){#awF .blatt{max-width:none;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr auto auto;padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)}#awF .oben{grid-area:1/1}#awF .regel{grid-area:2/1}#awF .streif{grid-area:3/1}#awF .unten{grid-area:1/2/4/3;min-height:0;justify-content:center}#awF .fort{justify-content:center}#awF .schulen{height:auto;flex:1;min-height:0}}"+
 "@media (orientation:landscape) and (max-height:340px){#awF .leute{min-height:74px}#awF .leute canvas{height:42px}#awF .arenen{min-height:80px}#awF .arenen canvas{height:46px}#awF .haupt{height:52px;font-size:30px}}";

// ── Bilder ──
// Arena einmal klein vorzeichnen: Kartei-Bild ihrer Klasse und Bauart auf schlichtem Boden (Gras, Lehmgegend trocken, Holzgegend dunkler). Bis es da ist, steht der Boden
var BODEN={stein:['#8aab4a','#7b9b3d','#9cbd58'],lehm:['#c4a56c','#b7975f','#cfb27c'],holz:['#66863e','#5b7a36','#729249']};
// Je Bauart einmal in halber Größe gemerkt (390 × 372, drei Bilder zusammen 1,7 MB), auf doppelte Größe kopiert ergibt es dieselben Bildpunkte wie vorher
var BB={};function bodenBild(stil){if(!BODEN[stil])stil='stein';if(BB[stil])return BB[stil];var c=BB[stil]=el('canvas'),F=BODEN[stil],x=1234567,i,g;c.width=BW/2;c.height=BH/2;g=c.getContext('2d');g.fillStyle=F[0];g.fillRect(0,0,c.width,c.height);
 for(i=0;i<16000;i++){x=Math.imul(x^x>>>15,0x2c1b3c6d)+i>>>0;g.fillStyle=F[1+(x>>>30&1)];g.fillRect(x%390,(x>>>9)%372,1+(x>>>29&1),1)}return c}
function boden(c,stil){var g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(bodenBild(stil),0,0,c.width,c.height);return g}
function arenaMalen(c,K,json){return Promise.all([modul('at3-64.js','AT3_64'),json('kartei/obj/arenapark-welt-'+K.klasse+'-'+K.stil+'.json')]).then(function(r){
 var b=r[1].bild,q=r[0].zuCanvas(b,'A'),k=b.w<480?2:940/b.w,w=Math.round(b.w*k),h=Math.round(b.h*k),g;c.width=BW;c.height=BH;g=boden(c,K.stil);g.imageSmoothingEnabled=b.w>=480;g.imageSmoothingQuality='high';g.drawImage(q,Math.round((BW-w)/2),Math.round(MITTE-h/2),w,h);return c})}
function arenaBild(a){if(a.bild||!a.K)return;var X=S,K=a.K,c=a.bild=el('canvas');c.width=c.height=0;      // groß wird es erst, wenn es an der Reihe ist; bis dahin zeigt arenaZeigen den Boden
 X.reihe=X.reihe.then(function(){if(S!==X)return;return arenaMalen(c,K,X.o.json).then(function(){if(S!==X){c.width=c.height=0;return}
   a.fertig=c.da=true;X.mess.arenen++;arenaZeigen(a);return new Promise(function(ja){root.setTimeout(ja,30)})})}).catch(function(e){console.warn('AW2 picture:',e)})}
function arenaZeigen(a){if(!S||!a.bild)return;var da=a.bild.da,B=da?a.bild:bodenBild(a.K.stil),k=da?1:.5;if(S.A[S.wahl]===a&&S.E.arena){if(da)S.E.arena.getContext('2d').drawImage(B,0,0);else boden(S.E.arena,a.K.stil)}
 [].forEach.call(S.F.querySelectorAll('.arenen [data-k="'+(a.K?a.K.k:-1)+'"] canvas'),function(c){var g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(B,0,(MITTE-320)*k,BW*k,640*k,0,0,c.width,c.height)})}
// Gesichter: eine Schlange, Reihenfolge nach Wichtigkeit; jedes Gesicht einmal
function gesicht(key,g,alt){var c=el('canvas');c.width=GB;c.height=GH;c.dataset.g=key;c.setAttribute('role','img');c.setAttribute('aria-label',alt||'');male(c,key);if(g&&!S.bild[key]&&!S.will.some(function(w){return w.key===key}))S.will.push({key:key,g:g});return c}
function male(c,key){var b=S.bild[key],k=c.getContext('2d'),X=root.AT3GESICHT;if(b){k.drawImage(b,0,0);return}k.fillStyle='#1c1712';k.fillRect(0,0,GB,GH);if(X&&X.riss){k.drawImage(X.riss(),36,6,176,220)}}
function holen(){var X=S;if(!X||X.malt||!X.will.length||!X.ka)return;var KA=X.ka,G=root.AT3GESICHT,w,t0;if(!G||G.AUS||!KA.nahbild){X.will=[];return}
 if(KA.dringend&&KA.dringend()){X.uhr=root.setTimeout(holen,80);X.malt=true;root.setTimeout(function(){X.malt=false},70);return}      // Kämpfe und Heilung zuerst
 w=X.will.shift();X.malt=true;t0=root.performance.now();var kn=G.knapp(w.g);
 KA.nahbild({id:'aw2',g:kn,gs4:1,t:0,yaw:0,eng:1,ku:kn.ku,mood:'calm'},'',X.o.v).then(function(r){if(!r||!r.bild)return;if(S!==X){r.bild.close();return}var c=el('canvas');c.width=GB;c.height=GH;c.getContext('2d').drawImage(r.bild,36,0,GB,GH,0,0,GB,GH);r.bild.close();X.bild[w.key]=c;X.mess.gesichter++;
   [].forEach.call(X.F.querySelectorAll('canvas[data-g]'),function(z){if(z.dataset.g===w.key)male(z,w.key)})},function(e){console.warn('AW2 face:',e)}).then(function(){X.malt=false;if(S===X)X.uhr=root.setTimeout(holen,Math.max(16,root.performance.now()-t0))})}

// ── Daten ──
function U(){return root.AT3FREMDARENAUI}
function lage(){var G=S.o.glad();return U()&&U().an(G)?G:null}
function voll(G){return !!G&&(G.fa.zug||[]).length>=(G.fa.maxz||3)}
function leuteLaden(){var X=S,G=lage(),C=root.AT3CHANCE;if(!G)return Promise.resolve();var L=U().kader(G).map(function(k){var p=G.per[k.id]||{};return{id:k.id,name:k.name||'?',grund:grundVon(k.grund),hp:k.hp,u:p.u||0,gv:p.gv|0}}),sig=JSON.stringify(L);
 if(sig===X.sig)return Promise.resolve(false);X.sig=sig;
 return Promise.all(L.map(function(m){var alt=X.dat[m.id],st=m.hp+'.'+m.gv+'.'+m.u;if(alt&&alt.st===st)return alt.g;return X.o.kern.glaDaten({person:m.id}).then(function(d){var g=d&&d.g||null;X.dat[m.id]={st:st,g:g};return g},function(){return null})})).then(function(R){if(S!==X||X.sig!==sig)return false;
  L.forEach(function(m,i){m.g=R[i];m.st=null;if(m.g&&!C.schaetze([{g:m.g,id:m.id,u:m.u}],3).unbekannt)m.st=C.staerke(m.g);m.key=m.g&&root.AT3GESICHT?'m'+root.AT3GESICHT.stempel(m.g,null):'m'+m.id});X.leute=ordne(L);
  X.sel=X.sel.filter(function(id){return X.leute.some(function(m){return m.id===id&&!m.grund&&m.g})});if(!X.sel.length){var e=X.leute.filter(function(m){return!m.grund&&m.g})[0];if(e)X.sel=[e.id]}return true})}
function gewaehlt(){return S.sel.map(function(id){return S.leute.filter(function(m){return m.id===id})[0]}).filter(Boolean)}
function ankunft(G,tage){var tk=root.AT3SPIEL&&root.AT3SPIEL.tick,h=G.heute|0;return Math.max(h,typeof tk==='number'?Math.floor(tk/TAG+tage+.1):h+Math.ceil(tage+.1))}      // wie fremdarena-ui.js spieleHolen
// Je Stufe die nächste Arena (mehr braucht es nicht, die Chance hängt nur an der Stufe), höchstens WEIT Tage weg; fehlen Stufen, füllen die nächsten übrigen auf drei auf
// 24.12.2026: Die Antwort des Bildkerns wird gemerkt, solange Ort, Tag, Tote und Ankunftstage gleich sind (dann kann nichts anderes herauskommen); vorladen() holt sie schon im ruhigen Ludus
var MERK=null;
function arenenHolen(o,G){var h=o.heim();if(!h)return Promise.resolve(null);var heute=G.heute|0,F={x:h.x,y:h.y,tot:G.fa.tot||null,stufen:1},q=[h.x,h.y,heute,G.wseed,JSON.stringify(F.tot)].join('|');
 if(MERK&&MERK.q===q&&(!MERK.R||MERK.R.every(function(a){return a.ab===ankunft(G,a.tage)})))return MERK.p;
 var m=MERK={q:q,R:null,p:null};m.p=o.frage(Object.assign({was:'liste',filter:'near',n:12,tag:heute},F)).then(function(d){if(!d){if(MERK===m)MERK=null;return null}var E=d.stufen.filter(function(s){return s.k>=0&&s.tage<=WEIT});
  d.L.forEach(function(a){if(E.length<3&&a.stufe&&a.tage<=WEIT&&!E.some(function(b){return b.k===a.k}))E.push(a)});E.sort(function(a,b){return a.stufe-b.stufe||a.tage-b.tage});
  return Promise.all(E.map(function(a){var ab=ankunft(G,a.tage);return o.frage(Object.assign({was:'karte',k:a.k,tag:ab},F)).then(function(K){return K&&K.schulen&&K.schulen.length?{K:K,stufe:a.stufe,tage:a.tage,ab:ab}:null})}))}).then(function(R){return m.R=R&&R.filter(Boolean)});
 m.p.catch(function(){if(MERK===m)MERK=null});return m.p}
// MA5: Arena aus o.vor dazuholen, falls sie nicht unter den nächsten ist
function vorHolen(X,G,R){var V=X.o.vor,h=X.o.heim(),ab;if(!R||!V||R.some(function(a){return a.K.k===V.k}))return R;ab=ankunft(G,V.tage);
 return X.o.frage({was:'karte',k:V.k,tag:ab,x:h.x,y:h.y,tot:G.fa.tot||null,stufen:1}).then(function(K){return K&&K.schulen&&K.schulen.length?R.concat([{K:K,stufe:K.stufe,tage:V.tage,ab:ab}]):R})}
function vorGegner(V,a){var H=V.hf;if(a.K.k!==V.k)return;if(H)a.L.unshift({i:'f'+V.gk+'.'+V.s,s:V.s,gk:V.gk,ort:H.ort,name:H.name,sp:null,warten:0,mal:1,hf:H.id,hn:H.n,preis:H.preis});
 var w=a.L.filter(function(w){return w.s===V.s&&w.gk===V.gk&&(H?w.hf===H.id:(w.sp==null?null:w.sp)===(V.sp==null?null:V.sp))})[0];if(w){a.i=w.i;a.hand=true}}
function arenenLaden(){var X=S,G=lage();if(!G||!X.o.heim())return Promise.resolve(false);X.heute=G.heute|0;
 return arenenHolen(X.o,G).then(function(R){return vorHolen(X,G,R)}).then(function(R){if(S!==X||!R)return false;
   var alt=X.A,vor=X.A[X.wahl],fest=X.fest>=0?X.A[X.fest]:null;X.A=R.map(function(a){return{K:a.K,stufe:a.stufe,tage:a.tage,L:gegnerListe(a.K,a.ab)}});X.A.forEach(function(a){var b=alt.filter(function(z){return z.K.k===a.K.k})[0];a.g={};a.i=a.L[0].i;if(X.o.vor)vorGegner(X.o.vor,a);if(b){a.bild=b.bild;a.fertig=b.fertig;if(b.hand&&a.L.some(function(w){return w.i===b.i})){a.i=b.i;a.hand=true}a.kauf=b.kauf}});
   function wo(b){return b?X.A.findIndex(function(a){return a.K.k===b.K.k}):-1}X.wahl=wo(vor);X.fest=wo(fest);if(X.o.vor&&!X.vorDa){X.vorDa=true;X.wahl=X.fest=wo({K:{k:X.o.vor.k}})}return true})}
function gegner(a){return a.L.filter(function(w){return w.i===a.i})[0]||a.L[0]}
function figuren(a,w,n){var q=w.i.charAt(0)+w.gk+'.'+w.s+'.'+n;if(a.g[q])return a.g[q];var G=lage(),K=a.K;if(!G)return[];
 return a.g[q]=U().gegner({zug:{seed:S.seed,k:K.k,ort:K.ort,gr:K.gr,s:w.s,gk:w.gk,gort:w.ort,stufe:K.stufe|0},tot:root.AT3FREMDARENA.totVon((G.fa.tot||{})[w.gk],w.s)},n,G.wseed>>>0).map(function(k){return{key:'f'+w.gk+'.'+k.nr,name:k.name,g:k.g}})}
function herkunft(a,w){var q=w.gk+'.'+w.s,X=S;if(X.her[q]===undefined){X.her[q]=null;X.hol[q]=U().herkunft(a.K.k,w.gk,w.s,lage()).then(function(H){X.her[q]=H?H.bes:'';return X.her[q]},function(){return''})}return X.hol[q]}
function chance(a,nr){var M=gewaehlt();return M.length?root.AT3CHANCE.schaetze(M.map(function(m){return{g:m.g,id:m.id,u:m.u}}),a.stufe,a.K.regel||0,nr||0):null}
// P3: Angebote, Preis (doppelt, wenn das Preisgeld doppelt ist) und was gerade wirklich gilt: bekannt, erlaubt, bezahlbar
function KF(){var K=root.AT3KAMPFKAUF;return K&&K.bereit()?K:null}
function kaufListe(a){var K=KF();return a&&a.K.stufe&&K?K.angebote(a.stufe,a.K.regel||0):[]}
function kaufD(a,w){return w.sp!=null?1:0}
function kaufPreis(a,nr){return KF().preis(nr,a.stufe,S.sel.length,kaufD(a,gegner(a)))}
function kasse(){var g=root.AT3SPIEL&&root.AT3SPIEL.gold&&root.AT3SPIEL.gold();return typeof g==='number'?g:0}
function kauf(a){if(!a||!a.kauf||!S.sel.length||kaufListe(a).indexOf(a.kauf)<0||kaufPreis(a,a.kauf)>kasse())return 0;var c=chance(a);return c&&!c.unbekannt?a.kauf:0}
function pz(p){return Math.max(1,Math.min(99,Math.round(100*p)))+'%'}
function preis(a,w,n){if(w.hf&&n===w.hn)return w.preis;var E=root.AT3ARENASTUFE;return(E?E.preis(a.stufe,1):a.K.gold)*Math.max(1,n)*w.mal}

// ── Seite ──
function klick(b,f){b.onclick=function(){if(S&&Date.now()>=S.sperre)f()};return b}
function bau(){var F=el('div'),B=el('div','blatt'),E=S.E={},z=el('button','zur');F.id='awF';F.tabIndex=-1;F.setAttribute('role','dialog');F.setAttribute('aria-modal','true');F.setAttribute('aria-label',t('titel'));
 E.oben=el('div','oben');E.arena=el('canvas','arena');E.arena.width=BW;E.arena.height=BH;E.arena.setAttribute('aria-hidden','true');boden(E.arena,'stein');E.titel=el('h2','',t('laedt'));E.best=klick(el('button','best'),function(){if(S.phase!=='weg')phase(S.phase==='kauf'?'wahl':'kauf')});E.best.hidden=true;E.duell=el('div','duell n1');E.streif=el('div','streif');E.streif.setAttribute('aria-live','polite');E.unten=el('div','unten');
 z.setAttribute('aria-label',t('zurueck'));z.innerHTML='<svg width="20" height="20" viewBox="0 0 10 10" aria-hidden="true" shape-rendering="crispEdges"><path d="M5 1h2v2H5v1h4v2H5v1h2v2H5V8H4V7H3V6H2V4h1V3h1V2h1z" fill="#2a1710"/></svg>';klick(z,zurueck);
 E.regel=el('div','regel');E.regel.setAttribute('aria-live','polite');dazu(F,dazu(B,dazu(E.oben,E.arena,dazu(el('div','leiste'),z,E.titel,E.best),E.duell),E.regel,E.streif,E.unten));if(!D.getElementById('awCss')){var s=el('style');s.id='awCss';s.textContent=CSS;D.head.appendChild(s)}
 D.body.appendChild(F);S.F=F;D.addEventListener('keydown',taste,true);F.focus({preventScroll:true})}
function taste(e){if(!S)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();zurueck()}else if(e.key==='Tab'){var B=[].slice.call(S.F.querySelectorAll('button')),i=B.indexOf(D.activeElement);if(!e.shiftKey&&i===B.length-1){e.preventDefault();B[0].focus()}else if(e.shiftKey&&i<=0){e.preventDefault();B[B.length-1].focus()}}}
function zurueck(){if(S.phase==='schulen'||S.phase==='kauf')return phase('wahl');zu()}
function phase(p){clearTimeout(S.wortUhr);S.wort='';S.phase=p;S.sperre=Date.now()+300;S.frag=false;S.E.unten.textContent='';S.E.leute=S.E.arenen=S.E.haupt=null;stand()}
function passt(b,s,px){var g=Math.min(px,Math.floor(((b.clientWidth||340)-16)/(Math.max(1,s.length)*.41)));b.style.fontSize=g<px?g+'px':''}
function sage(k){clearTimeout(S.wortUhr);S.wort=k;streifen();S.wortUhr=root.setTimeout(function(){if(S){S.wort='';streifen()}},1800)}
function stand(){if(!S)return;var X=S,n=X.sel.length,W=X.A.map(function(a){var c=chance(a);return{stufe:a.stufe,p:c&&!c.unbekannt?c.sieg:null}});X.drei=drei(W,X.fest);if(X.drei.indexOf(X.wahl)<0)X.wahl=X.drei.length?X.drei[0]:-1;X.will=[];
 var a=X.A[X.wahl],E=X.E;E.titel.textContent=a?a.K.name:t(X.bereit?'keineArena':'laedt');if(a){arenaBild(a);arenaZeigen(a);herkunft(a,gegner(a))}
 regelBrett(a);duell(a,n);streifen();kaufKnopf(a);if(X.phase==='wahl')wahlSeite();else if(X.phase==='schulen')schulSeite(a);else if(X.phase==='kauf')kaufSeite(a);else wegSeite();
 // danach die übrigen Bilder: Arenen der Reihe, Gegner der anderen Arenen, zuletzt was gerade nicht zur Wahl steht
 if(X.phase==='wahl'){X.drei.forEach(function(i){arenaBild(X.A[i])});X.drei.forEach(function(i){figuren(X.A[i],gegner(X.A[i]),Math.max(1,n)).forEach(function(k){if(!X.bild[k.key]&&!X.will.some(function(w){return w.key===k.key}))X.will.push(k)})})}
 holen()}
// BO2 (ludus/trophaee.js): Trophäe mit Bonus am Gesicht, grau bei falscher Waffe; darüber steht für die Gewählten, warum
function tro(e,g){var T=root.AT3TROPHAEE,x=T&&T.marke(g);if(x){e.classList.add('bo2ort');e.appendChild(x)}return e}
function troWarum(M){var T=root.AT3TROPHAEE,E=S.E,L=T?M.map(function(m){return T.warnung(m.g)}).filter(Boolean):[];if(E.tro){E.tro.remove();E.tro=null}if(!L.length)return;E.tro=el('div','bo2wn');L.forEach(function(s){E.tro.appendChild(el('span','',s))});var o=E.titel.parentNode;E.tro.style.top=o.offsetTop+o.offsetHeight+6+'px';E.oben.appendChild(E.tro)}
// AP8b
function regelBrett(a){var H=root.AT3HAUSREGEL,r=a&&a.K.regel||0,E=S.E;if(E.rnr===r)return;E.rnr=r;if(r)H.stil();E.oben.classList.toggle('mitregel',!!r);E.regel.innerHTML=r?H.brett(basis,V,r):''}
function plakette(key,g,name){return dazu(el('span','kopf'),gesicht(key,g,name),el('span','',kurz(name)))}
function duell(a,n){var E=S.E,d=E.duell,b=el('div','seite'),r=el('button','seite rot');d.textContent='';d.className='duell n'+Math.max(1,n);
 var M=gewaehlt();troWarum(M);if(M.length)M.forEach(function(m){b.appendChild(tro(plakette(m.key,m.g,m.name),m.g))});else b.appendChild(plakette('leer',null,'?'));
 var L=a?figuren(a,gegner(a),Math.max(1,n)):[];if(L.length)L.forEach(function(k){r.appendChild(plakette(k.key,k.g,k.name))});else r.appendChild(plakette('leer',null,'?'));
 r.setAttribute('aria-label',t('gegner')+(L.length?': '+L.map(function(k){return k.name}).join(', '):''));klick(r,function(){if(a&&S.phase!=='weg')phase(S.phase==='schulen'?'wahl':'schulen')});dazu(d,b,zeichen('schwerter','kreuz',t('gegen')),r)}
function streifen(){var X=S,a=X.A[X.wahl],s=X.E.streif,c=a&&chance(a,kauf(a)),l=el('div'),k=el('div','toten'),i;s.textContent='';dazu(s,l);dazu(l,el('div','wort',X.wort?t(X.wort):!a?'':!c?t('keiner.wort'):c.unbekannt?root.AT3CHANCE.WORT_UNBEKANNT:c.wort),k);
 if(a){for(i=1;i<=5;i++)k.appendChild(c&&c.unbekannt?el('b','','?'):zeichen(c&&i<=c.skulls?'schaedel':'schaedel-leer'));if(c&&!c.unbekannt){k.setAttribute('role','img');k.setAttribute('aria-label',t('gefahr',{n:c.skulls}))}
  s.appendChild(dazu(el('div','gold'),zeichen('muenze','',t('gold')),D.createTextNode(zahl(preis(a,gegner(a),X.sel.length)))))}}
function wahlSeite(){var X=S,E=X.E,G=lage(),M=gewaehlt(),a=X.A[X.wahl];
 if(!E.leute){E.leute=el('div','leute');E.arenen=el('div','arenen');E.haupt=klick(el('button','haupt'),losTipp);dazu(E.unten,E.leute,E.arenen,E.haupt);E.sig='';E.asig=''}
 if(E.sig!==X.sig){E.sig=X.sig;var roll=E.leute.scrollLeft;E.leute.textContent='';E.leute.classList.toggle('viele',X.leute.length>4);
  X.leute.forEach(function(m){var b=el('button');b.dataset.id=m.id;dazu(b,gesicht(m.key,m.g,m.name),el('span','',m.grund?t(m.grund):kurz(m.name)));tro(b,m.g);b.setAttribute('aria-label',m.name+(m.grund?', '+t(m.grund):''));if(m.grund||!m.g)b.setAttribute('aria-disabled','true');E.leute.appendChild(klick(b,function(){mann(m)}))});E.leute.scrollLeft=roll}
 X.leute.forEach(function(m){if(m.g&&!X.bild[m.key]&&!X.will.some(function(w){return w.key===m.key}))X.will.push({key:m.key,g:m.g})});
 [].forEach.call(E.leute.children,function(b){b.setAttribute('aria-pressed',String(X.sel.indexOf(+b.dataset.id)>=0))});
 var q=X.drei.map(function(i){return X.A[i].K.k+'.'+X.A[i].i}).join()+'/'+X.sel.length;
 if(E.asig!==q){E.asig=q;E.arenen.textContent='';X.drei.forEach(function(i){var A=X.A[i],b=el('button'),c=el('canvas'),g=preis(A,gegner(A),X.sel.length);c.width=234;c.height=192;b.dataset.k=A.K.k;b.dataset.i=i;var H=root.AT3HAUSREGEL,rx=A.K.regel?H.text(A.K.regel):null;b.setAttribute('aria-label',A.K.name+', '+g+' '+t('gold')+(rx?', '+H.tx('hr.kopf')+' '+rx.name:''));arenaBild(A);if(rx){var ri=el('i','rz');ri.innerHTML=H.zeichen(basis,V,A.K.regel);b.appendChild(ri)}
   dazu(b,c,dazu(el('span'),zeichen('muenze'),D.createTextNode(zahl(g))));E.arenen.appendChild(klick(b,function(){X.wahl=X.fest=i;X.frag=false;stand()}));arenaZeigen(A)});
  if(X.bereit){var v=el('button','alle',t('alle'));v.setAttribute('aria-label',t('alle.lang'));E.arenen.appendChild(klick(v,function(){var o=S.o;zu();o.alle()}))}}
 [].forEach.call(E.arenen.querySelectorAll('[data-i]'),function(b){b.dataset.i===String(X.wahl)?b.setAttribute('aria-pressed','true'):b.setAttribute('aria-pressed','false')});
 var n=M.length,zuviel=voll(G),s=!X.bereit?t('laedt'):zuviel?t('voll'):!n?t('keiner'):X.frag?t('sicher'):n>1?t('los.n',{n:n}):t('los.1',{name:kurz(M[0].name).toUpperCase()}),
  kn=n&&a?kauf(a):0,k=!X.bereit?'':zuviel?t('voll.satz',{n:G.fa.zug.length}):!n?t(X.leute.length?'keiner.satz':'leer.satz'):X.frag?t(n>1?'sicher.n':'sicher.1'):kn?t('kauf.dazu',{gold:zahl(kaufPreis(a,kn))}):'';
 E.haupt.textContent=s;if(k)E.haupt.appendChild(el('small','',k));E.haupt.classList.toggle('frag',X.frag);if(zuviel||!n||!a)E.haupt.setAttribute('aria-disabled','true');else E.haupt.removeAttribute('aria-disabled');passt(E.haupt,s,parseInt(root.getComputedStyle(E.haupt).fontSize,10)||44)}
function mann(m){var X=S,i=X.sel.indexOf(m.id);if(m.grund||!m.g)return;if(i>=0){if(X.sel.length<2)return sage('einer');X.sel.splice(i,1)}else if(X.sel.length>=MAXT)return sage('drei');else X.sel.push(m.id);X.frag=false;X.wort='';stand()}
// Rotes Gesicht: alle Schulen dieser Arena, Herkunft und Besitzer kommen nach
function schulSeite(a){var X=S,E=X.E,L=el('div','schulen');if(!a)return phase('wahl');E.unten.textContent='';L.setAttribute('aria-label',t('schulen'));
 a.L.slice().sort(function(x,y){return y.mal-x.mal||x.warten-y.warten}).forEach(function(w){var b=el('button'),f=figuren(a,w,Math.max(1,X.sel.length))[0],d=el('div'),k=el('small','','\u00a0');b.dataset.w=w.i;b.setAttribute('aria-pressed',String(w.i===gegner(a).i));
  dazu(d,D.createTextNode(w.name),el('small','',w.ort+' · '+t(w.sp==null?'immer':w.warten<2?'spiele.'+w.warten:'spiele.n',{n:w.warten})),k);herkunft(a,w).then(function(s){if(s)k.textContent=s.replace(/\s*\([^)]*\)/g,'')});
  dazu(b,gesicht(f?f.key:'leer',f&&f.g,f&&f.name),d,dazu(el('div','gold'),zeichen('muenze','',t('gold')),D.createTextNode(zahl(preis(a,w,X.sel.length)))));L.appendChild(klick(b,function(){a.i=w.i;a.hand=true;X.fest=X.wahl;phase('wahl')}))});E.unten.appendChild(L)}
// P3: Knopf und Seite „Bribe“
function kaufBild(nr){return zeichen('kauf-'+KF().ANGEBOTE[nr].id,'')}
function kaufKnopf(a){var b=S.E.best,an=S.phase!=='weg'&&S.sel.length>0&&kaufListe(a).length>0,nr=an?kauf(a):0;b.hidden=!an;if(!an||b.dataset.nr===String(nr))return;b.dataset.nr=nr;b.textContent='';b.classList.toggle('ja',!!nr);dazu(b,nr?kaufBild(nr):zeichen('kauf-beutel',''),el('span','',t(nr?'kauf.ja':'kauf.knopf')));b.setAttribute('aria-label',nr?t('kauf.ja')+': '+KF().text(nr).name:t('kauf.lang'))}
function kaufSeite(a){var E=S.E,L=el('div','schulen kauf'),I=kaufListe(a),c,nr;if(!a||!I.length||!S.sel.length)return phase('wahl');E.unten.textContent='';c=chance(a);nr=kauf(a);L.setAttribute('aria-label',t('kauf.lang'));if(c.unbekannt)L.appendChild(el('p','',t('kauf.fremd')));
 I.forEach(function(i){var x=KF().text(i),g=kaufPreis(a,i),arm=g>kasse(),b=el('button'),d=el('div'),c2=c.unbekannt?null:chance(a,i);b.dataset.kauf=i;b.setAttribute('aria-pressed',String(i===nr));if(arm||!c2)b.setAttribute('aria-disabled','true');
  dazu(d,D.createTextNode(x.name),el('small','',arm&&c2?t('kauf.arm'):x.satz),el('span','ch',c2?t('kauf.chance',{vor:pz(c.sieg),nach:pz(c2.sieg)}):'? → ?'));
  dazu(b,kaufBild(i),d,dazu(el('div','gold'),zeichen('muenze','',t('gold')),D.createTextNode(zahl(g))));L.appendChild(klick(b,function(){if(arm||!c2)return;a.kauf=i;S.fest=S.wahl;phase('wahl')}))});
 var o=el('button','ohne',t('kauf.ohne'));o.setAttribute('aria-pressed',String(!nr));L.appendChild(klick(o,function(){a.kauf=0;phase('wahl')}));E.unten.appendChild(L)}
function losTipp(){var X=S,G=lage(),a=X.A[X.wahl],M=gewaehlt(),kn=kauf(a),c=a&&chance(a,kn);if(!a||!M.length||!G||voll(G))return;if(!c.unbekannt&&c.skulls===5&&!X.frag){X.frag=true;X.sperre=Date.now()+300;return wahlSeite()}
 var w=gegner(a),ids=M.map(function(m){return m.id}),q='aw'+Date.now().toString(36);X.los={q:q,n:ids.length,name:kurz(M[0].name),tage:tageHeim(a.tage,w.warten),c:c,k:a.K.k};
 X.o.befehl(befehl(a.K,w,ids,X.seed,q,X.her[w.gk+'.'+w.s],kn?{a:kn,p:kaufPreis(a,kn),d:kaufD(a,w)}:null));if(U()._ui&&U()._ui.wartet)U()._ui.wartet[q]={ids:ids,t:Date.now()};      // bis der Weltkern antwortet, gelten sie auch im alten Fenster als unterwegs
 phase('weg');if(X.o.info)X.o.info(wegText(X.los))}
function wegText(l){return l.n>1?t('weg.n',{n:l.n}):t('weg.1',{name:l.name})}
function wegSeite(){var l=S.los,c=l.c,E=S.E;E.unten.textContent='';dazu(E.unten,dazu(el('div','fort'),el('p','',wegText(l)),el('p','',t(l.tage<2?'heim.1':'heim.n',{n:l.tage})+' '+t(c.unbekannt?'heim.fremd':c.skulls<3?'heim.gut':c.skulls<4?'heim.halb':'heim.schlecht')),klick(el('button','haupt',t('ludus')),zu)))}

// ── Öffnen, Nachziehen, Schließen ──
// 24.12.2026: holt im ruhigen Ludus Texte, Dateien und die Arenen, eines nach dem anderen (spiel.js ruft es, sobald es Gladiatoren gibt). Malt und zeigt nichts, startet keinen Kampfkern. Notausschalter ?awvor=0
var VOR=null;
function teile(o){return Promise.all([o.fa(),modul('kampfchance.js','AT3CHANCE'),modul('gesicht.js','AT3GESICHT'),modul('at3-64.js','AT3_64')])}
function texte(o){return T?Promise.resolve():o.json('sprache/kampfwahl-en.json').then(function(d){T=d.texte})}
function vorladen(o){if(AUS||!D)return Promise.resolve();function frei(){return new Promise(function(ja){root.requestIdleCallback?root.requestIdleCallback(function(){ja()},{timeout:1500}):root.setTimeout(ja,60)})}
 return VOR||(VOR=texte(o).then(frei).then(function(){return teile(o)}).then(frei).then(function(){root.AT3CHANCE.schaetze([{}],1);var G=o.glad();return U()&&U().an(G)?arenenHolen(o,G):null}).then(frei).then(function(){(MERK&&MERK.R||[]).forEach(function(a){bodenBild(a.K.stil)});bodenBild('stein')}).catch(function(e){VOR=null;console.warn('AW2 ahead:',e)}))}
// Die Seite deckt den Ludus ganz zu: solange nichts malen, was niemand sieht (L4.verdeckt wie beim Film, ankunft.js)
function ludus(zu){var L=root.L4;if(L&&L.verdeckt&&!(root.AT3ANKUNFT&&root.AT3ANKUNFT.laeuft&&root.AT3ANKUNFT.laeuft()))L.verdeckt(zu?{ms:4,alle:120}:null)}
function auf(o){if(AUS||!D)return Promise.resolve({ok:false,warum:'aus'});zu();var X=S={o:o,A:[],leute:[],sel:[],dat:{},bild:{},will:[],her:{},hol:{},drei:[],wahl:-1,fest:-1,phase:'wahl',seed:Math.floor(Math.random()*4294967296)>>>0,sperre:0,frag:false,wort:'',sig:null,reihe:Promise.resolve(),mess:{gesichter:0,arenen:0,ms:0},vorher:D.activeElement,bereit:false,E:{}},t0=root.performance.now();
 if(o.vor){X.sel=o.vor.ids.slice(0,MAXT);if(o.vor.seed!=null)X.seed=o.vor.seed>>>0}
 return texte(o).then(function(){if(S!==X)return;bau();ludus(true);stand();
  return Promise.all([teile(o),o.anschluss().then(function(){X.ka=root.AT3Kampf})])}).then(function(){if(S!==X)return;if(!lage())throw new Error('closed');
  root.AT3CHANCE.schaetze([{}],1);return Promise.all([leuteLaden(),arenenLaden()])}).then(function(){if(S!==X)return{ok:true,warum:'back'};X.bereit=true;stand();X.mess.ms=root.performance.now()-t0;var a=X.A[X.wahl];return a?{ok:true,ziel:{wahl:true,k:a.K.k}}:{ok:true,ziel:{wahl:true}}},function(e){if(S===X)zu();throw e})}
function neu(){var X=S;if(!X||!X.bereit)return;var G=lage();if(!G)return zu();
 if(X.phase==='weg'){var m=G.fa.meld;if(m&&m.q===X.los.q&&!m.ok){if(U()._ui&&U()._ui.wartet)delete U()._ui.wartet[X.los.q];X.sig=null;leuteLaden().then(function(){if(S!==X)return;phase('wahl');sage(T['nein.'+m.grund]?'nein.'+m.grund:'nein')})}return}
 var v=voll(G),tag=G.heute|0;Promise.all([leuteLaden(),tag!==X.heute?arenenLaden():false]).then(function(r){if(S===X&&X.phase==='wahl'&&(r[0]||r[1]||v!==X.voll)){X.voll=v;stand()}}).catch(function(e){console.warn('AW2:',e)})}
function zu(){var X=S;if(!X)return;S=null;if(X.F)ludus(false);clearTimeout(X.uhr);clearTimeout(X.wortUhr);D.removeEventListener('keydown',taste,true);if(X.F){[].forEach.call(X.F.querySelectorAll('canvas'),function(c){c.width=c.height=0});X.F.remove()}
 X.A.forEach(function(a){if(a.bild)a.bild.width=a.bild.height=0});for(var k in X.bild)X.bild[k].width=X.bild[k].height=0;if(X.ka&&X.ka.nahbild)X.ka.nahbild({id:'aw2',weg:1},'',X.o.v).catch(function(){});if(X.vorher&&X.vorher.focus)try{X.vorher.focus({preventScroll:true})}catch(e){}}

var P={AUS:AUS,WEIT:WEIT,WARTEN:WARTEN,auf:auf,vorladen:vorladen,zu:zu,neu:neu,drei:drei,gegnerListe:gegnerListe,ordne:ordne,grundVon:grundVon,kurz:kurz,tageHeim:tageHeim,befehl:befehl,arenaMalen:arenaMalen,zustand:function(){return S}};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3KAMPFWAHL=P;
})(typeof self!=='undefined'?self:globalThis);
