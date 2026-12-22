// WAS DIE DATEI TUT: Gemeinsames für Kaufen, Halten und Verkaufen der Hähne (Schritt HU6, HUEHNER_FAHRPLAN.md), self.AT3HAHNHANDEL, dazu der Verkauf an Rabies (HU6c).
// · bereit(haehne) → Promise: lädt 1.0-Hahnenmodell, rassen.js, zeichner.js, die Gruppen dieser Hähne (anschluss.js HU3) und die Sprache. holt() → Hof aus dem Weltkern (kern.haehne()) mit
//   ausgepackten Hähnen in R. befehl(art, wert) → Promise mit der Quittung (Ereignis at3:haehne); ohne Antwort in 12 s Ablehnung „slow“.
// · bild(R, o): Hahn im Käfig als eigene kleine Leinwand; kaefig(g, x, y, w, h, R, o): Rückwand, Stroh, Hahn, DANN Gitter und Rahmen. Der Hahn ist auf den Käfig beschnitten, Schleppe und
//   Riesen ragen nie heraus. Markt, Kisten im Beastrium und Karte des Hahns benutzen dieselbe Funktion.
// · fenster(html, name): Fenster im Stil Rattenpergament (kein Grau aus 1.0, Regel 13). · verkaufen(): Rabies kauft Hähne, Preise wie 1.0 (rassen.js wert), zweimal tippen.
// · wagen() → die drei Hähne des Tages für den Handwagen im Ludus (ludus/npc.js).
// Texte sprache/hahn-handel-en.json. Kosten: nichts je Bild; geladen wird erst, wenn ein Hahn gebraucht wird. Notausschalter ?hu=0, ?hu6=0 (alles wie vor HU6).
(function(G){
'use strict';
var D=G.document,Q=G.location&&G.location.search||'',SRC=D&&D.currentScript&&D.currentScript.src||'',HIER=SRC.replace(/[^\/]*$/,''),AT3=HIER.replace(/hahn\/$/,''),V=(SRC.match(/[?&]v=([^&]*)/)||[])[1]||'';
var H={VERSION:1,an:!/[?&]hu[236]?=0(?![0-9])/.test(Q)},geholt={},TX={},NR=0;
function skript(url,glob){if(glob&&G[glob])return Promise.resolve();return geholt[url]||(geholt[url]=new Promise(function(ja,nein){var s=D.createElement('script');s.src=url+'?v='+V;s.onload=function(){ja()};s.onerror=function(){delete geholt[url];nein(new Error(url+' fehlt'))};D.head.appendChild(s)}))}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function f1(v){return (Math.round(v*10)/10).toFixed(1)}
H.esc=esc;H.f1=f1;H.skript=function(n,g){return skript(HIER+n,g)};
H.texte=function(n){return TX[n]?Promise.resolve(TX[n]):fetch(AT3+'sprache/'+n+'-en.json?v='+V).then(function(r){if(!r.ok)throw new Error(n+' '+r.status);return r.json()}).then(function(j){return TX[n]=j})};
// k = Schlüssel; Listen: fester Spruch nach salt, sonst zufällig
H.t=function(n,k,w,salt){var s=TX[n]&&TX[n][k];if(Array.isArray(s))s=s[salt==null?Math.floor(Math.random()*s.length):(salt>>>0)%s.length];if(s==null)return k;for(var x in w||{})s=s.split('{'+x+'}').join(w[x]);return s};
H.bereit=function(haehne,fenster){return Promise.all([skript(AT3+'../hahn-engine.js','CF'),skript(HIER+'anschluss.js','AT3HAHNAN')]).then(function(){return Promise.all([G.AT3HAHNAN.bereit(fenster||G,haehne||[]),G.AT3HAHNAN.sprache(),H.texte('hahn-handel')])}).then(function(){return H})};
function kern(){var S=G.AT3SPIEL,k=H.probe||S&&S.kern&&S.kern();return k&&k.haehne?k:null}
H.kern=kern;
H.holt=function(){var k=kern();if(!H.an||!k)return Promise.resolve(null);return Promise.all([k.haehne(),H.bereit()]).then(function(x){var d=x[0];if(!d)return null;
 d.angebot.concat(d.haehne).forEach(function(e){e.R=G.AT3HAHN.voll(G.CF,e.hahn);e.R.id=e.id||e.R.id});
 return H.bereit(d.angebot.concat(d.haehne).map(function(e){return e.R})).then(function(){return d})})};
H.befehl=function(art,w){var k=kern();if(!k)return Promise.resolve({ok:0,grund:'off'});w.q='hu6-'+Date.now().toString(36)+'-'+(++NR);return new Promise(function(ok){
 function da(e){var m=e.detail&&e.detail.meld;if(m&&m.q===w.q)aus(m)}
 function aus(m){clearTimeout(u);G.removeEventListener('at3:haehne',da);ok(m)}
 var u=setTimeout(function(){aus({ok:0,grund:'slow'})},12000);G.addEventListener('at3:haehne',da);k.befehl(art,w)})};
H.klang=function(){var S=G.AT3SPIEL;try{if(S&&S.klang)S.klang('coin')}catch(e){}};
H.grund=function(m){return H.t('hahn-handel','grund.'+(m&&m.grund||'off'))};

// ── Hahn im Käfig ──
var BILDER=new Map();
H.krank=function(R){return !G.CF.fitForFight(R)};
// Haltungen wie arena-art.js roosterPose (Angst, stolz, ruhig), als feste Bilder
function pose(k,seed){return k==='krank'?{crouch:.55,headY:2.4,headX:-1.5,wing:.25,lean:.35}:k==='stolz'?{lean:-.45,hackle:1.2,wing:.45,flap:1}:k==='ruft'?{lean:-.45,hackle:1.2,wing:.9,flap:2,beakOpen:.9,headY:-1.5}:{bob:k==='ruhig2'?.8:0,hackle:.4,headX:k==='ruhig2'?1:0}}
// o: {w, h, pose, face}. 58 cm sind gut die halbe Käfighöhe, andere Größen wie in 1.0 mit der Wurzel, damit auch Zwerge zu erkennen sind
H.bild=function(R,o){var CF=G.CF,w=o.w,h=o.h,k=[R.id,R.seed,w,h,o.pose,o.face||1,Math.round(CF.health(R)),R.fights||0].join(':'),c=BILDER.get(k);if(c)return c;
 var g=new CF.PixGrid(w,h),P=new CF.Painter(g);c=D.createElement('canvas');c.width=w;c.height=h;
 var s=h*.6/CF.WORLD.roosterModelUnits*Math.min(1.42,Math.sqrt(R.height/58)),f=o.face||1;P.setT(Math.round(w/2+f*w*.06),h-Math.max(1,Math.round(h*.05)),s,f,0,0,-14);
 CF.drawRoosterSide(P,R,pose(o.pose,R.seed),0);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(g.d.buffer),w,h),0,0);
 if(BILDER.size>240)BILDER.delete(BILDER.keys().next().value);BILDER.set(k,c);return c};
function hs(a,b){var h=Math.imul(a+11,374761393)^Math.imul(b+7,668265263);h=Math.imul(h^h>>>13,1103515245);return((h^h>>>16)>>>0)/4294967296}
// Käfig in Bildpunkten der Leinwand. o: {pose, face, p (Punktgröße), stab (Abstand der Stäbe), nr, offen, hell (angetippt), ohneGitter}
H.kaefig=function(g,x,y,w,h,R,o){o=o||{};var p=o.p||2,st=o.stab||p*5,i,q=function(a,b,c,d,f){g.fillStyle=f;g.fillRect(a,b,c,d)};
 q(x,y,w,h,'#2b2016');for(i=0;i*p*6<w;i++){q(x+i*p*6,y,Math.min(p*6,w-i*p*6)-Math.ceil(p/2),h,i%3?'#33261a':'#2e2217')}
 var bo=y+h-Math.round(h*.17);q(x,bo,w,y+h-bo,'#8d7440');for(i=0;i<w/p/2;i++)q(x+Math.floor(hs(i,1)*(w-3*p)),bo+Math.floor(hs(i,2)*(y+h-bo-p)),3*p,Math.ceil(p/2),hs(i,3)>.5?'#c9a85a':'#5f4c26');
 if(R){g.save();g.beginPath();g.rect(x+p,y+p,w-2*p,h-2*p);g.clip();g.imageSmoothingEnabled=false;var b=H.bild(R,{w:Math.round(w/(o.fein||1)),h:Math.round((h-2*p)/(o.fein||1)),pose:o.pose||(H.krank(R)?'krank':'ruhig'),face:o.face});g.drawImage(b,x,y+p,w,h-2*p);g.restore()}
 else if(!o.leer){q(x+w*.3,y+h-3*p,3*p,p,'#efe6cf');q(x+w*.6,y+h-4*p,2*p,p,'#c8702a')}      // ausverkauft: zwei Federn
 if(!o.ohneGitter)for(i=x+st;i<x+w-p;i+=st){if(o.offen&&i>x+w*.3&&i<x+w*.75)continue;q(i,y,p,h,'#1f1712');q(i,y,Math.ceil(p/2),h,'#6b5236')}
 var r=o.hell?'#f0c65a':'#8a6a40',d=2*p;q(x,y,w,d,r);q(x,y+h-d,w,d,r);q(x,y,d,h,'#6e5030');q(x+w-d,y,d,h,'#6e5030');q(x,y+d,w,Math.ceil(p/2),'rgba(0,0,0,.4)')};
H.pose=function(R,t){if(H.krank(R))return'krank';var u=((t*.5+(R.seed%7))%9+9)%9;return u<1.2?'stolz':u<1.7?'ruft':Math.floor(t*1.5+(R.seed%5))&1?'ruhig2':'ruhig'};

// ── Fenster (Rattenpergament wie anschluss.js und spiel.css) ──
var CSS='@font-face{font-family:"AT3 Text";src:url('+AT3+'fonts/at3-text-vt323.woff) format("woff");font-display:swap}'+
'.huh{--papier:#d8c499;--papier2:#b49c6c;--tinte:#24140a;--tinte2:#5f3d23;--blut:#5d0b07;--rand:#412614;--knopf:#c09a6c;--knopf-an:#f6ecd0;--nacht:#0e0c0b;--gut:#3b5517;position:fixed;inset:0;z-index:2147481000;background:rgba(14,12,11,.82);display:flex;justify-content:center;align-items:flex-start;overflow-y:auto;padding:calc(8px + env(safe-area-inset-top)) 8px 8px;font:18px/1.2 "AT3 Text",ui-monospace,monospace;color:var(--tinte);-webkit-font-smoothing:none;box-sizing:border-box}'+
'.huh *{box-sizing:border-box}.huh-b{width:min(660px,100%);margin:auto 0;background:var(--papier);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px var(--papier2);padding:12px 12px 0;position:relative}.huh p{margin:0 0 6px}.huh h2{margin:0;font:normal 30px/1.05 "AT3 Text",ui-monospace,monospace;color:var(--blut);padding-right:56px}.huh h3{margin:8px 0 4px;font:normal 22px/1.1 "AT3 Text",ui-monospace,monospace;color:var(--blut)}'+
'.huh .e{color:var(--tinte2);margin:0;padding-right:56px}.huh .l{color:var(--tinte2)}.huh .s{color:var(--blut)}.huh canvas{image-rendering:pixelated;display:block;width:100%;height:auto}.huh-c{display:flex;flex-wrap:wrap;gap:4px}.huh-c span{background:var(--papier2);border:2px solid var(--rand);padding:1px 6px}'+
'.huh button{font:20px/1.1 "AT3 Text",ui-monospace,monospace;min-height:48px;padding:8px 12px;border:0;border-radius:0;background:var(--papier2);color:var(--tinte);cursor:pointer;box-shadow:inset -3px -3px 0 var(--tinte2),inset 3px 3px 0 var(--knopf-an),0 2px 0 var(--nacht)}.huh button.haupt{background:var(--knopf)}.huh button.an,.huh button:active{background:var(--knopf-an)}.huh button.rot{background:var(--blut);color:var(--knopf-an)}.huh button:disabled{opacity:.55;cursor:default}'+
'.huh .huh-x{position:absolute;right:10px;top:10px;width:48px;padding:0;font-size:26px}.huh-a{position:sticky;bottom:-8px;display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin:10px -9px 0;padding:8px 9px 12px;background:var(--papier);border-top:3px solid var(--papier2);z-index:1}'+
'.huh-z{display:flex;align-items:center;gap:8px;border-top:2px solid var(--papier2);padding:4px 0}.huh-z>div{flex:1;min-width:0}.huh-z canvas{width:56px;flex:none}.huh-z .sk{color:var(--blut)}'+
'.huh table{width:100%;border-collapse:collapse}.huh th{text-align:left;font-weight:normal;padding:2px 4px;white-space:nowrap}.huh thead th{font-size:16px;color:var(--tinte2)}.huh td{padding:2px 4px}.huh td.v{text-align:right;color:var(--gut)}.huh td.c{text-align:right;color:var(--blut)}.huh .bar{width:42%;position:relative;text-align:center}.huh td.bar{background:linear-gradient(90deg,var(--tinte2),var(--tinte2)) no-repeat center/100% 8px}.huh td.bar i{display:block;height:8px;background:var(--gut)}.huh td.bar em{position:absolute;top:3px;bottom:3px;width:4px;margin-left:-2px;background:var(--blut)}.huh tbody tr{border-top:2px solid var(--papier2)}.huh details{margin:6px 0}.huh summary{cursor:pointer;min-height:36px;padding:6px 0;color:var(--blut)}';
var STAPEL=[];
G.addEventListener&&G.addEventListener('keydown',function(e){if(e.key!=='Escape'||!STAPEL.length||G.AT3HAHNAN&&G.AT3HAHNAN.offen&&G.AT3HAHNAN.offen())return;e.stopPropagation();STAPEL[STAPEL.length-1].zu()},true);
H.fenster=function(name,beiZu){if(!D.getElementById('huhCss')){var st=D.createElement('style');st.id='huhCss';st.textContent=CSS;D.head.appendChild(st)}
 var v=D.createElement('div'),F={v:v,offen:true,zu:function(){if(!F.offen)return;F.offen=false;v.remove();STAPEL.splice(STAPEL.indexOf(F),1);if(beiZu)beiZu()},
  setze:function(h){var o=v.scrollTop;v.firstChild.innerHTML='<button type="button" class="huh-x" data-huh="zu" aria-label="Close">×</button>'+h;v.scrollTop=o},$:function(s){return v.querySelector(s)}};
 v.className='huh';v.innerHTML='<div class="huh-b" role="dialog" aria-modal="true" aria-label="'+esc(name)+'"></div>';
 v.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-huh]');if(e.target===v||b&&b.getAttribute('data-huh')==='zu'){F.zu();return}if(b&&!b.disabled&&F.tipp)F.tipp(b.getAttribute('data-huh'),b)});
 D.body.appendChild(v);STAPEL.push(F);return F};
H.rasse=function(R){return (G.AT3HAHN.nach||{})[R.rasse]||null};
H.titel=function(R){var r=H.rasse(R),n=R.skulls||r&&r.skulls||0;return esc(r?r.name:G.AT3HAHNAN.en(R.quality.title))+(n?' <span class="sk" aria-label="'+n+' of 5 skulls">'+'☠'.repeat(n)+'</span>':'')};
// kleine Käfigbilder in einer Liste, eins je Bild, damit 40 Hähne nicht ruckeln
H.listenBilder=function(F,nach){var L=[].slice.call(F.v.querySelectorAll('canvas[data-hid]'));(function weiter(){var c=L.shift();if(!c||!F.offen)return;var R=nach[c.getAttribute('data-hid')];if(R&&c.isConnected)H.kaefig(c.getContext('2d'),0,0,c.width,c.height,R,{p:2,stab:14});G.requestAnimationFrame(weiter)})()};

// ── Wagen im Ludus ──
H.wagen=function(fenster){return H.holt().then(function(d){if(!d)return null;var L=d.angebot.map(function(e){return e.R});return H.bereit(L,fenster).then(function(){return{tag:d.tag,haehne:L,weg:d.angebot.map(function(e){return !!e.weg}),k:d.tag+':'+d.angebot.map(function(e){return e.weg?1:0}).join('')}})})};

// ── HU6c: Rabies kauft Hähne ──
H.verkaufen=function(beiZu){var N='hahn-handel';return H.bereit().then(function(){var F=H.fenster(H.t(N,'titel'),beiZu),arm='',letzt='',laeuft=false,d=null;
 function malen(){if(!F.offen)return;var L=d?d.haehne.slice().sort(function(a,b){return a.wert-b.wert||(a.id<b.id?-1:1)}):[],nach={};
  var h='<p class="e">'+esc(H.t(N,'wo'))+'</p><h2>'+esc(H.t(N,'titel'))+'</h2><p class="l">'+esc(letzt||H.t(N,L.length?'gruss':'leer',null,d?d.tag:0))+'</p>';
  if(!d)h+='<p class="s">'+esc(H.t(N,'grund.off'))+'</p>';else h+='<p>'+esc(H.t(N,'kasse',{g:d.gold}))+'</p>';
  L.forEach(function(e){nach[e.id]=e.R;var an=arm===e.id;h+='<div class="huh-z"><canvas width="112" height="96" data-hid="'+esc(e.id)+'"></canvas><div><b>'+esc(e.R.name)+'</b><br>'+H.titel(e.R)+'<br><span class="l">'+esc(H.t(N,'zeile',{h:Math.round(G.CF.health(e.R)),s:e.R.wins||0}))+'</span></div><button type="button" class="'+(an?'rot':'')+'" data-huh="v:'+esc(e.id)+'"'+(laeuft?' disabled':'')+'>'+esc(H.t(N,an?'wirklich':'knopf',{p:e.wert}))+'</button></div>'});
  h+='<p class="l">'+esc(H.t(N,'regel'))+'</p><div class="huh-a"><button type="button" class="haupt" data-huh="zu">'+esc(H.t(N,'zurueck'))+'</button></div>';F.setze(h);H.listenBilder(F,nach)}
 function neu(){return H.holt().then(function(x){d=x;malen()})}
 F.tipp=function(a){var id=a.slice(2);if(a.slice(0,2)!=='v:'||laeuft)return;if(arm!==id){arm=id;malen();return}arm='';laeuft=true;malen();
  H.befehl('huVerkauf',{id:id}).then(function(m){laeuft=false;letzt=m.ok?H.t(N,'verkauft',{name:m.name,p:m.preis})+' '+H.t(N,'spruch'):H.grund(m);return neu()})};
 return neu().then(function(){return F})})};

G.AT3HAHNHANDEL=H;
})(typeof self!=='undefined'?self:globalThis);
