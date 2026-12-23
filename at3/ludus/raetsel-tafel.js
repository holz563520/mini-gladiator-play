// WAS DIE DATEI TUT: Gemeinsame Tafel für die sechs Rätsel der Boss-Geschichte (Schritt BO5, BOSSE_FAHRPLAN.md; self.L4RAETSEL), Rattenpergament, zum Antippen, ab 390 Punkten Breite, ganz ohne Ton.
// Sie bekommt nur das fertige Ergebnis von AT3RAETSEL.baue() aus dem Weltkern und eine Frage-Funktion. Seed und Lösung kennt sie nicht, im Fenster steht beides nirgends.
//
// zeige({raetsel, pruefe, bild}) → Promise: {antwort, richtig} nach dem Schließen, null wenn ohne Antwort verlassen
//  raetsel = Ergebnis von baue() · pruefe(antwort) → true/false oder Promise darauf (Weltkern, Befehl bqRaetsel) · genau eine Antwort je Öffnen; schlägt die Frage fehl, darf man noch einmal
//  bild(id) freiwillig → Canvas oder Promise darauf, Kopf der Originalfigur für Bettler und Zeugen (BO11, BO19). Ohne bild stehen Gegenstände da, nie gemalte Menschen oder Tiere (Regel 22).
// zu() schließt · offen() · texte(j) setzt oder liest die Texte. Alles hat Wort oder Form neben der Farbe. Tastatur: Tab, Enter, Esc.
// Leistung: Bilder klein (16 × 14 oder 84 × 44 Punkte), je Öffnen einmal gemalt, nichts je Bild, kein Zeitgeber. Notausschalter ?bo5=0, ?bo=0.
(function(root){
'use strict';
var D=root.document;if(!D||/[?&]bo5?=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var TX=null,LADT=null,OFFEN=null,SKRIPT=D.currentScript&&D.currentScript.src||'';
function laden(){if(TX)return Promise.resolve(TX);if(LADT)return LADT;var v=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
 LADT=root.fetch(SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+'../sprache/raetsel-en.json'+(v?'?v='+v:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){return TX=j},function(e){LADT=null;throw e});return LADT}
function tx(k,w){var o=TX,p=k.split('.');for(var i=0;i<p.length&&o!=null;i++)o=o[p[i]];if(typeof o!=='string')return k;for(var n in w||{})o=o.split('{'+n+'}').join(w[n]);return o}
function el(t,c,s){var e=D.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;if(t==='button')e.type='button';return e}

// ── Kleine Pixelbilder, 16 × 14 ──
var F={k:'#24140a',b:'#7a4a24',B:'#4a2b14',h:'#c09a6c',w:'#f3ead0',g:'#8b8578',G:'#5b564c',o:'#e0b23c',O:'#9a6c18',r:'#8e1a0e',R:'#5d0b07',s:'#d7dbe0',S:'#8f98a3',c:'#b5653a',C:'#7d3f20',u:'#8fb8b0',U:'#4f7a74',m:'#5e6b2c'};
var BILD={
 clean:'................|....kkkkkkkk....|...kwwwwwwwwk...|..kwwwwwwwwwwk..|..kwwwwwwwwwwk..|..kwhwwwwwwhwk..|..kwhwwwwwwhwk..|..kwhwwhwwwhwk..|..kwwwwhwwwwwk..|..kwwwwhwwwwwk..|..kwwwwwwwwwwk..|...kwwwwwwwwk...|....kkkkkkkk....|................',
 dirty:'................|....kkkkkkkk....|...khBBhhhhhk...|..khBBBBhhBhhk..|..kBBhBBhBBBhk..|..khBhhhhhBBBk..|..kBhhBBhhhBhk..|..khhBBBBhhhhk..|..khBBBBBBhBhk..|..khhBBBBhBBBk..|..kBhhBhhhhBhk..|...kBBhhhBBhk...|....kkkkkkkk....|................',
 full:'................|......oo........|....ooOoo.oo....|...oOoooOooOo...|..ooooOooooooo..|.kkkkkkkkkkkkkk.|.kbbbbbbbbbbbbk.|.kBbbbbbbbbbbk..|..kBbbbbbbbbbk..|..kBbbbbbbbbk...|...kBBbbbbbk....|....kkBBBkk.....|......kkk.......|................',
 empty:'................|................|................|................|...kkkkkkkkkk...|.kkBBBBBBBBBBkk.|.kbkkkkkkkkkkbk.|.kBbbbbbbbbbbk..|..kBbbbbbbbbbk..|..kBbbbbbbbbk...|...kBBbbbbbk....|....kkBBBkk.....|......kkk.......|................',
 new:'................|...kkkkk........|...kbbbk........|...kbhbk........|...kbbbk........|...kbhbk........|...kbbbk........|...kbbbkkkkk....|...kbbbbbbbbkk..|...kbbbbbbbbbbk.|...kbbbbbbbbbbk.|...kBBBBBBBBBBk.|...kkkkkkkkkkkk.|................',
 holes:'................|...k.kkk........|...kbk.k........|...kbbbk........|...kwwbk........|...kwwbk........|...kbbbk........|...kbbbk.kkk....|...kbbbbkbbbkk..|...kbbwwwbbb.wk.|...kbwwwwbb..www|...kBBwwBBk..ww.|...kkkkkkk..k...|................',
 meat:'................|............ww..|...........wwww.|..........kwww..|....kkkkkkww....|...kccccccckk...|..kcchhcccccck..|..kchhccccccck..|..kccccccccccCk.|..kCcccccccCCk..|...kCCccccCCk...|....kkCCCCkk....|......kkkk......|................',
 bread:'................|................|................|....kkkkkkkk....|..kkhhhhhhhhkk..|.khhkhhkhhkhhhk.|.khkhhkhhkhhhhk.|.khhhhhhhhhhhck.|.kchhhhhhhhhcck.|.kccccccccccCCk.|..kkkkkkkkkkkk..|................|................|................',
 mat:'................|................|................|.....kkkkkk.....|....kGGgggGk....|...kGgGGggGGk...|..kGGgggGGggGk..|..kGgGGggGgGGk..|.kGGggGGggGGgGk.|.kGgGGgGGgGgGGk.|.kGGgGGgGGgGGGk.|.kkkkkkkkkkkkkk.|................|................',
 baker:'................|................|......kkkkk.....|....kkhhhhhkk...|...khhkhhhkhhk..|..khhkhhhkhhhhk.|..khhhhhkhhhkhk.|.khhkhhhhhhkhck.|.khkhhhkhhhhhck.|.kchhhkhhhhhcck.|.kCcccccccccCk..|..kkkkkkkkkkk...|................|................',
 sexton:'.......kk.......|......kookk.....|.......kk.......|.....koooOk.....|....kooooOOk....|....kowooOOk....|....kowooOOk....|...koowooOOOk...|...koowooOOOk...|..koooooooOOOk..|..kkkkkkkkkkkk..|......kOOk......|.......kk.......|................',
 widow:'................|..kkkkkkkkkkkk..|..kGGGGGGGGGGk..|..kGkkkkkkkkGk..|..kGkGkkGkkkGk..|..kGkkkkkkGkGk..|..kGkkGkkkkkGk..|..kGkkkkwkkkGk..|..kGkkkwwwkkGk..|..kGkGkkwkkkGk..|..kGkkkkkkkkGk..|..kGGGGGGGGGGk..|..kkkkkkkkkkkk..|................',
 barber:'................|..k..........k..|..ks........sk..|...kss....ssk...|....kss..ssk....|.....kssssk.....|......kSSk......|.....kSkkSk.....|...kkkk..kkkk...|..kbk.k..k.kbk..|..kb..k..k..bk..|..kbk.k..k.kbk..|...kkk....kkk...|................',
 chandler:'.......o........|......oro.......|......oro.......|.......k........|.....kkkkk......|.....kwwhk......|.....kwwhk......|.....kwwhk......|.....kwwhk......|.....kwwhk......|...kkkwwhkkk....|..kGgggggggGk...|...kkkkkkkkk....|................',
 gravedigger:'......kkkk......|......kbbk......|.......kk.......|.......kk.......|.......bB.......|.......bB.......|.......bB.......|....kkkbBkkk....|....kSssssSk....|....kSssssSk....|....kSssssSk....|.....kSssSk.....|......kSSk......|.......kk.......',
 fishwife:'................|................|..........kkkk..|.........kssSk..|..kkkkkkkkSSk...|.kbbbbkssssSk...|.kBBBBkssssSk...|..kkkkkssssSk...|......kssssSk...|......kssssSk...|......kssssSk...|......kkkkkkk...|................|................',
 clerk:'................|..kkkkkkkkkkk...|.kwwwwwwwwwwwk..|.kwkkkkwkkkwwk..|.kwwwwwwwwwwwk..|.kwkkwkkkkkwwk..|.kwwwwwwwwwwwk..|.kwkkkkkwkkwwk..|.kwwwwwwwwwwwk..|.kwkkwkkwwrrwk..|.kwwwwwwwrrrrk..|.kwwwwwwwwrrwk..|..kkkkkkkkkkk...|................',
 cook:'................|....u...u.......|...u...u...u....|....u...u...u...|................|.kkkkkkkkkkkkkk.|kGkggggggggggkGk|kGkgggggggggGkGk|.kkggggggggGGkk.|..kgggggggGGGk..|..kGgggggGGGGk..|...kkkkkkkkkk...|................|................',
 locksmith:'................|....kkkkk.......|...kooooOk......|..kook.kOOk.....|..kok...kOk.....|..kook.kOOk.....|...kooooOk......|....kkoOk.......|.....koOk.......|.....koOk.......|.....koOkkk.....|.....koOOOk.....|.....koOkkk.....|.....kkkk.......'};
var KELCH='...kkkkkkkkkk...|..kLLLLLLLLLLk..|..kkkkkkkkkkkk..|..kaLaaaaaaaAk..|..kaLaaaaaaaAk..|..kaLaaaaaaaAk..|...kaLaaaaaAk...|....kaaaaaAk....|.....kkaAkk.....|......kaAk......|......kaAk......|....kkaaaAkk....|...kaaaaaaaAk...|...kkkkkkkkkk...';
var STOFF={gold:['#f6dc84','#e0b23c','#9a6c18'],silver:['#ffffff','#c9d0d8','#87919c'],clay:['#d98a5a','#b5653a','#7d3f20'],horn:['#d8c08a','#8a6a3c','#4c3518'],bone:['#fffbe8','#e6dcbc','#aa9c74'],tin:['#b4b7b4','#858a88','#565b5a'],glass:['#e4f6f0','#a9cfc6','#6a9a92'],wood:['#a06a38','#7a4a24','#4a2b14']};
function raster(c,g,m,far){m.split('|').forEach(function(z,y){for(var x=0;x<z.length;x++)if(far[z[x]]){g.fillStyle=far[z[x]];g.fillRect(x,y,1,1)}})}
function leinwand(w,h){var c=D.createElement('canvas');c.width=w;c.height=h;c.setAttribute('aria-hidden','true');return c}
function icon(n){var c=leinwand(16,14);raster(c,c.getContext('2d'),BILD[n]||BILD.mat,F);return c}
function kelch(n){var c=leinwand(16,14),s=STOFF[n],g=c.getContext('2d');raster(c,g,KELCH,{k:F.k,L:s[0],a:s[1],A:s[2]});
 // Jeder Stoff hat auch ein eigenes Muster, nicht nur eine Farbe
 var M={gold:[[7,4],[6,5],[8,5]],silver:[[5,5],[7,5],[9,5]],clay:[[8,3],[9,4],[8,5],[9,6]],horn:[[5,4],[7,3],[9,5],[7,6]],bone:[[6,4],[8,4],[7,6]],tin:[[9,4],[10,4],[9,5]],glass:[[5,6],[6,7]],wood:[[5,4],[6,4],[7,4],[8,5],[9,5],[10,5]]}[n];g.fillStyle=n==='glass'?s[0]:s[2];M.forEach(function(p){g.fillRect(p[0],p[1],1,1)});return c}
// Fährte 84 × 44: erst was unten liegt, dann was obendrauf getreten ist (Hunde vor ihm = Pfote unter dem Stiefel)
function faehrte(w){var c=leinwand(84,44),g=c.getContext('2d'),i,tief=w.depth!=='shallow',lang=w.stride==='long',kurz=w.stride==='short';function R(x,y,b,h,f){g.fillStyle=f;g.fillRect(x,y,b,h)}
 R(0,0,84,44,'#8a744c');for(i=0;i<70;i++)R((i*37+11)%84,(i*23+5)%44,i%3?1:2,1,i%2?'#7b663f':'#9a845a');
 function stiefel(x,y){var a=tief?'#3a2814':'#75603c',d=tief?'#22150a':'#6a5534';
  if(tief){R(x-1,y-1,9,1,'#b7a072');R(x-1,y,1,16,'#b7a072')}R(x+1,y,5,1,a);R(x,y+1,7,8,a);R(x+1,y+9,5,1,d);R(x+1,y+11,5,5,a);R(x,y+3,7,1,d);R(x,y+6,7,1,d);if(tief){R(x+6,y+2,1,7,'#120a04');R(x+5,y+12,1,4,'#120a04')}}
 function pfote(x,y,oben){var a='#4c2f17';if(oben){R(x-1,y+2,9,7,'#a58e62');R(x,y-1,7,3,'#a58e62')}R(x+1,y+4,5,4,a);R(x+2,y+3,3,1,a);R(x,y+1,1,2,a);R(x+2,y,1,2,a);R(x+4,y,1,2,a);R(x+6,y+1,1,2,a)}
 function huf(x,y){R(x,y,2,5,'#33200f');R(x+3,y,2,5,'#33200f');R(x,y+6,1,1,'#33200f');R(x+4,y+6,1,1,'#33200f')}
 var L=kurz?[[6,25],[21,17],[36,25],[51,17],[66,25]]:lang?[[8,25],[37,17],[66,25]]:[[7,25],[27,17],[47,25],[67,17]];
 L.forEach(function(p){var x=p[0],y=p[1];if(w.hounds==='under')pfote(x+3,y-4,false);stiefel(x,y);if(w.hounds==='over')pfote(x+1,y+1,true);
  if(w.hole==='yes'){R(x+9,y+1,4,4,'#b7a072');R(x+10,y+1,3,4,'#120a04')}if(w.sow==='yes')huf(x+1,3)});
 return c}
var TON={C:['#8e1a0e','#fff3d8'],D:['#c9791f','#24140a'],E:['#3b5517','#fff3d8'],G:['#26476b','#fff3d8'],A:['#5b2f62','#fff3d8']},HOCH={C:0,D:1,E:2,G:3,A:4};
function note(t){var e=el('span','ton',t);e.style.background=TON[t][0];e.style.color=TON[t][1];e.style.marginBottom=HOCH[t]*7+'px';return e}

function stil(){if(D.getElementById('rtCss'))return;var s=el('style');s.id='rtCss';s.textContent=
 "#rtF{--p:#d8c499;--p2:#b49c6c;--i:#24140a;--i2:#5f3d23;--b:#5d0b07;--r:#412614;--k:#c09a6c;--n:#1c1620;position:fixed;inset:0;z-index:9650;display:flex;justify-content:center;background:#0b0810e0;color:var(--i);font:21px/1.08 'AT3 Text',ui-monospace,monospace;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}"+
 "#rtF *{box-sizing:border-box}#rtF p{margin:0}#rtF canvas{display:block;image-rendering:pixelated}#rtF button{font:inherit;color:inherit;border-radius:0;margin:0;cursor:pointer;touch-action:manipulation}#rtF button:focus-visible{outline:3px solid #8e1a0e;outline-offset:2px}"+
 "#rtF .blatt{width:100%;max-width:640px;height:100%;display:flex;flex-direction:column;background:var(--p);box-shadow:inset 0 0 0 4px var(--r)}#rtF .kopf{flex:none;display:flex;align-items:center;gap:12px;padding:max(8px,env(safe-area-inset-top)) 12px 8px;background:var(--n);border-bottom:3px solid var(--r)}#rtF h2{flex:1;margin:0;font:inherit;font-size:30px;line-height:1;color:#f0c777}#rtF .kopf button{min-width:64px;min-height:46px;background:#33283a;color:#fff3d8;border:2px solid #7d6c88}"+
 "#rtF .mitte{flex:1 1 0;min-height:0;overflow:auto;overscroll-behavior:contain;padding:12px 14px}#rtF .frage{margin:0 0 12px}#rtF h3{font:inherit;font-size:23px;color:var(--b);margin:14px 0 6px}"+
 "#rtF .wahl{background:#e7d8b0;border:2px solid var(--r);padding:6px;text-align:center;min-width:0;position:relative}#rtF .wahl[aria-pressed=true]{background:#fff6dc;box-shadow:0 0 0 4px var(--b)}#rtF .wahl b{display:block;font-weight:normal;color:var(--b);font-size:23px}#rtF .wahl small{display:block;font-size:19px;line-height:1.05}#rtF .wahl[disabled]{cursor:default;color:inherit}#rtF .wahl.weg>*:not(em){opacity:.45}#rtF .wahl em{font-style:normal;font-size:19px;display:block;color:var(--b);text-decoration:none}#rtF .wahl.weg b{text-decoration:line-through}"+
 "#rtF .reihe{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}#rtF .reihe .wahl{padding:5px 1px;font-size:19px}#rtF .reihe .wahl b{font-size:20px}#rtF .reihe canvas{width:48px;height:42px;margin:2px auto}#rtF .nah{min-height:50px;margin:8px 0 0;color:var(--i2)}"+
 "#rtF .vier{display:grid;grid-template-columns:1fr 1fr;gap:10px}#rtF .becher canvas{width:80px;height:70px;margin:2px auto 4px}#rtF .spur canvas{width:100%;height:auto;margin:0 0 4px;border:1px solid var(--r)}"+
 "#rtF .drei{display:grid;gap:10px}#rtF .drei .wahl{display:grid;grid-template-columns:64px 1fr;gap:0 12px;align-items:center;text-align:left;padding:8px}#rtF .drei canvas{width:64px;height:56px;grid-row:1/4}#rtF .drei .wahl small{font-size:22px}"+
 "#rtF .buch{display:grid;gap:6px}#rtF .buch .zeile{display:grid;grid-template-columns:minmax(0,1.5fr) .7fr .7fr 1fr;gap:4px;align-items:center;text-align:right}#rtF .buch div.zeile{padding:0 10px;color:var(--i2)}#rtF .buch .zeile>:first-child{text-align:left}#rtF .buch button{min-height:50px;padding:4px 8px}#rtF .buch em{grid-column:1/5;text-align:left}"+
 "#rtF .zettel,#rtF .deine{display:flex;gap:8px;align-items:flex-end;justify-content:center;min-height:86px;padding:8px;background:#efe2bd;border:2px solid var(--p2)}#rtF .ton,#rtF .loch{width:46px;height:46px;display:flex;align-items:center;justify-content:center;border:2px solid var(--i);font-size:30px;line-height:1}#rtF .loch{border-style:dashed;border-color:var(--i2);color:var(--i2);font-size:17px}#rtF .deine .naechst{border-style:solid;border-width:3px}#rtF .tasten{display:grid;grid-template-columns:repeat(5,1fr) 1.3fr;gap:6px;margin:8px 0 0}#rtF .tasten button{min-height:54px;border:2px solid var(--i);font-size:30px;padding:0}#rtF .tasten .un{font-size:21px;background:var(--k)}#rtF .tasten button[disabled]{opacity:.5;cursor:default}"+
 "#rtF ul{list-style:none;margin:0;padding:0}#rtF li{background:#efe2bd;border-left:5px solid var(--b);padding:7px 10px;margin:0 0 6px}#rtF .fuss{flex:none;padding:8px 14px max(12px,env(safe-area-inset-bottom));border-top:3px solid var(--r);background:var(--p2)}#rtF .fuss p{min-height:23px;margin:0 0 6px}#rtF .los{width:100%;min-height:54px;font-size:25px;background:var(--b);color:#f6ecd0;border:2px solid var(--r)}#rtF .los[disabled]{background:#8f7a53;color:var(--i);cursor:default}#rtF .fuss.gut p,#rtF .fuss.schlecht p{font-size:23px}#rtF .fuss.gut{background:#c9cf9a}#rtF .fuss.schlecht{background:#d9a78f}"+
 "@media(max-height:760px){#rtF .becher canvas{width:64px;height:56px}#rtF .mitte{padding:8px 12px}}";
 D.head.appendChild(s)}

function zeige(o){return laden().then(function(){zu();stil();return new Promise(function(ja){
 var r=o.raetsel,A=r.art,T=r.tafel,name=function(id){return A==='faehrten'?tx('faehrten.name',{n:id}):tx(A+'.namen.'+id)},klein=function(id){return A==='becher'?name(id).toLowerCase():name(id)};
 var wahl=A==='melodie'?(T.fest||[]).slice():null,fest=wahl?wahl.length:0,fertig=null,wartet=false,KN={},vorher=D.activeElement;
 var F0=el('div');F0.id='rtF';F0.tabIndex=-1;F0.setAttribute('role','dialog');F0.setAttribute('aria-modal','true');F0.setAttribute('aria-label',tx(A+'.titel'));
 var B=el('div','blatt'),K=el('div','kopf'),M=el('div','mitte'),U=el('div','fuss'),info=el('p',null,tx('einmal')),los=el('button','los'),ab=el('button',null,tx('zu'));info.setAttribute('role','status');
 K.appendChild(el('h2',null,tx(A+'.titel')));K.appendChild(ab);U.appendChild(info);U.appendChild(los);[K,M,U].forEach(function(e){B.appendChild(e)});F0.appendChild(B);
 M.appendChild(el('p','frage',tx(A+'.frage',{beute:A==='zeugen'?TX.zeugen.beute[T.beute]:''})));

 function satz(s){var w={};for(var k in s.w||{})w[k]=k==='name'||k==='a'||k==='b'?klein(s.w[k]):k==='platz'?TX.melodie.platz[s.w[k]-1]:s.w[k];
  if(!s.von)return tx(A+'.saetze.'+s.id,w);return'“'+(s.w.a===s.von?tx(A+'.selbst.'+s.id):tx(A+'.sagt.'+s.id,w))+'”'}
 function spruch(id){return satz(r.saetze.filter(function(s){return s.von===id})[0])}
 function knopf(id,kl){var b=el('button','wahl'+(kl?' '+kl:''));b.setAttribute('aria-pressed','false');KN[id]=b;b.onclick=function(){if(fertig||wartet)return;wahl=id;stand()};return b}
 function gestrichen(id,b){if(!r.antworten.some(function(a){return a.id===id&&a.weg}))return;b.classList.add('weg');b.disabled=true;b.appendChild(el('em',null,tx('weg')))}
 function kopf(b,id,ers){var c=ers;b.appendChild(c);if(o.bild)Promise.resolve(o.bild(id)).then(function(n){if(n&&c.parentNode)c.parentNode.replaceChild(n,c)},function(){})}

 if(A==='bettler'){var RE=el('div','reihe'),NAH=el('p','nah',tx('tippe'));T.plaetze.forEach(function(p,i){var b=knopf(p.id),dr=el('div'),w=[el('small',null,tx('bettler.unbekannt')),el('small',null,tx('bettler.unbekannt'))];
   b.setAttribute('aria-label',tx('bettler.platz',{n:i+1})+', '+name(p.id));b.appendChild(el('small',null,String(i+1)));b.appendChild(dr);kopf(dr,p.id,icon('mat'));b.appendChild(el('b',null,name(p.id)));w.forEach(function(e){b.appendChild(e)});var auf=false;
   function zeig(){if(!auf){auf=true;if(!o.bild)dr.textContent='';T.felder.forEach(function(f,k){dr.appendChild(icon(p.werte[f]));w[k].textContent=tx('bettler.werte.'+p.werte[f])});b.setAttribute('aria-label',b.getAttribute('aria-label')+', '+T.felder.map(function(f){return tx('bettler.felder.'+f)+' '+tx('bettler.werte.'+p.werte[f])}).join(', '))}}
   if(r.antworten[i].weg)zeig();gestrichen(p.id,b);b.addEventListener('click',function(){if(fertig||wartet)return;zeig();NAH.textContent=T.felder.map(function(f){return tx('bettler.felder.'+f)+': '+tx('bettler.werte.'+p.werte[f])}).join(' · ')+'. “'+TX.bettler.sprueche[p.spruch]+'”'});RE.appendChild(b)});M.appendChild(RE);M.appendChild(NAH)}
 else if(A==='becher'||A==='faehrten'){var V=el('div','vier');(A==='becher'?T.becher:T.spuren).forEach(function(x){var id=x.id||x,b=knopf(id,A==='becher'?'becher':'spur');b.appendChild(A==='becher'?kelch(id):faehrte(x.werte));b.appendChild(el('b',null,name(id)));
   if(A==='becher')b.appendChild(el('small',null,spruch(id)));else T.felder.forEach(function(f){b.appendChild(el('small',null,tx('faehrten.werte.'+f+'.'+x.werte[f])))});gestrichen(id,b);V.appendChild(b)});M.appendChild(V)}
 else if(A==='zeugen'){var DR=el('div','drei');T.zeugen.forEach(function(id){var b=knopf(id);kopf(b,id,icon(id));b.appendChild(el('b',null,name(id)));b.appendChild(el('small',null,spruch(id)));gestrichen(id,b);DR.appendChild(b)});M.appendChild(DR)}
 else if(A==='lieferbuch'){var BU=el('div','buch'),Z=el('div','zeile');['keller','pigs','goats','pounds'].forEach(function(s){Z.appendChild(el('span',null,tx('lieferbuch.spalten.'+s)))});BU.appendChild(Z);
  T.keller.forEach(function(k){var b=knopf(k.id,'zeile');b.appendChild(el('b',null,name(k.id)));b.appendChild(el('span',null,k.pigs));b.appendChild(el('span',null,k.goats));b.appendChild(el('span',null,tx('lieferbuch.pfund',{n:k.pounds})));b.setAttribute('aria-label',name(k.id)+', '+['pigs','goats','pounds'].map(function(s){return tx('lieferbuch.spalten.'+s)+' '+k[s]}).join(', '));gestrichen(k.id,b);BU.appendChild(b)});M.appendChild(BU)}
 else{var ZE=el('div','zettel'),DE=el('div','deine'),TA=el('div','tasten');M.appendChild(el('h3',null,tx('melodie.zettel')));T.zettel.forEach(function(t){ZE.appendChild(t?note(t):el('span','loch',tx('melodie.biss')))});M.appendChild(ZE);M.appendChild(el('h3',null,tx('melodie.deine')));M.appendChild(DE);
  r.antworten.forEach(function(a){var b=el('button',null,a.id);b.style.background=TON[a.id][0];b.style.color=TON[a.id][1];b.setAttribute('aria-label',tx('melodie.ton',{name:a.id}));b.onclick=function(){if(fertig||wartet||wahl.length>4)return;wahl.push(a.id);stand()};TA.appendChild(b)});
  var un=el('button','un',tx('melodie.zurueck'));un.onclick=function(){if(fertig||wartet||wahl.length<=fest)return;wahl.pop();stand()};TA.appendChild(un);M.appendChild(TA)}

 M.appendChild(el('h3',null,tx('notizen')));var UL=el('ul');r.saetze.forEach(function(s){if(!s.von)UL.appendChild(el('li',null,satz(s)))});M.appendChild(UL);

 function stand(){var voll=wahl&&(A!=='melodie'||wahl.length===5);
  if(A==='melodie'){DE.textContent='';for(var i=0;i<5;i++)DE.appendChild(wahl[i]?note(wahl[i]):el('span','loch'+(i===wahl.length?' naechst':''),String(i+1)));var zuEnde=!!fertig||wartet;Array.prototype.forEach.call(TA.children,function(b){b.disabled=zuEnde||(b===un?wahl.length<=fest:wahl.length>4)})}
  else for(var k in KN)KN[k].setAttribute('aria-pressed',String(k===wahl));
  if(fertig){U.className='fuss '+(fertig.richtig?'gut':'schlecht');info.textContent=tx(A+(fertig.richtig?'.richtig':'.falsch'));los.disabled=false;los.textContent=tx('fertig');ab.style.visibility='hidden';for(k in KN)if(k!==wahl)KN[k].disabled=true;return}
  los.disabled=!voll||wartet;los.textContent=voll?tx(A+'.knopf',{name:A==='melodie'?'':A==='faehrten'?name(wahl).toLowerCase():klein(wahl)}):tx(A+'.leer')}
 function ende(){if(OFFEN!==mich)return;OFFEN=null;D.removeEventListener('keydown',taste,true);F0.remove();if(vorher&&vorher.focus)try{vorher.focus()}catch(e){}ja(fertig)}
 function taste(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(!wartet)ende()}
  else if(e.key==='Tab'){var L=Array.prototype.filter.call(F0.querySelectorAll('button'),function(b){return!b.disabled&&b.style.visibility!=='hidden'}),a=D.activeElement;if(!L.length)return;if(e.shiftKey&&(a===L[0]||a===F0)){e.preventDefault();L[L.length-1].focus()}else if(!e.shiftKey&&a===L[L.length-1]){e.preventDefault();L[0].focus()}}}
 los.onclick=function(){if(fertig){ende();return}if(wartet)return;wartet=true;info.textContent=tx('warte');stand();var a=A==='melodie'?wahl.join(''):wahl;
  new Promise(function(g){g(o.pruefe(a))}).then(function(j){if(typeof j!=='boolean')throw new Error('no answer');wartet=false;fertig={antwort:a,richtig:j};stand();if(OFFEN===mich)los.focus()}).catch(function(){wartet=false;info.textContent=tx('fehler');stand()})};
 ab.onclick=function(){if(!wartet)ende()};
 var mich={ende:ende};OFFEN=mich;D.addEventListener('keydown',taste,true);D.body.appendChild(F0);stand();F0.focus()})})}
function zu(){if(OFFEN)OFFEN.ende()}
root.L4RAETSEL={zeige:zeige,zu:zu,offen:function(){return!!OFFEN},texte:function(j){if(j)TX=j;return TX}};
})(typeof self!=='undefined'?self:this);
