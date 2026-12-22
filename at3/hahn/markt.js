// WAS DIE DATEI TUT: Markt der Hühnerfrau (Schritt HU6a, HUEHNER_FAHRPLAN.md), self.AT3HAHNMARKT. Wie openMarket in 1.0 (huehnerschule.js): Karren und Hühnerfrau groß (Originalzeichner HS.art.cart
// und HS.art.seller), Käfig antippen = kaufen (Befehl huKauf), danach die Nahansicht aus HU3. Neu: Die Hähne stehen fein gezeichnet in ihren Käfigen und darunter noch einmal groß, damit man
// die Rasse am Aussehen erkennen kann. Rasse, ☠, Werte und Talent stehen vor dem Kauf nirgends.
// oeffnen(original): original() → Promise mit dem Fensterersatz aus ludus/npc.js (HS.art). Texte sprache/hahn-markt-en.json. Kosten: 12 Bilder je Sekunde nur solange der Markt offen ist.
// · HU10a: Knopf „Fight“ neben „Back“, sobald ein kampffähiger Hahn im Hof ist (hahn/lauf.js); die Auswahl kommt im Kampffenster. ?hu10=0 ohne Knopf.
(function(G){
'use strict';
var D=G.document,H=G.AT3HAHNHANDEL,N='hahn-markt',M=null;if(!H)return;
// Kamera der Marktansicht wie 1.0
var VW=150,VH=VW*420/660,CAM={x:582,y:532},CART={x:612,y:566},FRAU={x:560,y:566},X0=CAM.x-VW/2,Y0=CAM.y-VH/2,K=660/VW;
function box(i){return{x:CART.x-31+i*21,y:CART.y-38}}
var HG=null;
function hinten(){if(HG)return HG;var c=D.createElement('canvas'),g,i,j,h=function(a,b){var q=Math.sin(a*127.1+b*311.7)*43758.5453;return q-Math.floor(q)};c.width=660;c.height=420;g=c.getContext('2d');
 var bo=Math.round((CART.y-14-Y0)*K);g.fillStyle='#5b4836';g.fillRect(0,0,660,bo);
 for(j=0;j*36<bo;j++)for(i=-1;i<12;i++){var x=i*66+(j&1?33:0),v=h(i,j);g.fillStyle=v>.66?'#7a634a':v>.33?'#6f5942':'#665139';g.fillRect(x+2,j*36+2,62,32);g.fillStyle='rgba(255,230,180,.10)';g.fillRect(x+2,j*36+2,62,3);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x+2,j*36+30,62,4);if(v>.8){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+14+v*20,j*36+8,3,14);g.fillRect(x+17+v*20,j*36+20,3,8)}}
 g.fillStyle='#a5824f';g.fillRect(0,bo,660,420-bo);for(i=0;i<420;i++){g.fillStyle=h(i,3)>.5?'#b8945e':'#8c6c40';g.fillRect(Math.floor(h(i,1)*660),bo+Math.floor(h(i,2)*(420-bo)),6,3)}g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,bo,660,7);return HG=c}
function malen(ts){var m=M;if(!m)return;m.raf=G.requestAnimationFrame(malen);if(ts-m.alt<80||!m.d)return;m.alt=ts;var c=m.F.$('canvas[data-markt]');if(!c)return;var t=(ts-m.start)/1000,g=c.getContext('2d'),A=m.w.HS.art,i;
 g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.drawImage(hinten(),0,0);g.save();g.scale(K,K);g.translate(-X0,-Y0);
 A.cart(g,{x:CART.x,y:CART.y,t:t,roosters:[],sold:m.d.angebot.map(function(e){return !!e.weg}),face:-1,hover:m.hell,labels:true,handle:[FRAU.x+11,FRAU.y-24]});
 for(i=0;i<3;i++){var e=m.d.angebot[i],b=box(i);if(!e||e.weg)continue;
  g.save();g.beginPath();g.rect(b.x+2,b.y+2,16,16);g.clip();g.drawImage(H.bild(e.R,{w:72,h:72,pose:H.pose(e.R,t+i*2),face:-1}),b.x+1,b.y+1.6,18,18);g.restore();
  for(var s=0;s<7;s++){g.fillStyle='#3a2a18';g.fillRect(b.x+1+s*3,b.y+1,.7,18)}
  g.fillStyle=m.hell===i?'#e8c060':'#8a6a40';g.fillRect(b.x,b.y,20,2);g.fillRect(b.x,b.y+18,20,2);g.fillStyle='#6e5030';g.fillRect(b.x,b.y,2,20);g.fillRect(b.x+18,b.y,2,20)}      // Gitter und Rahmen immer vor dem Hahn
 var r=t-m.sagt,p=r<1.6?(m.pose==='hug'?'hug':r<.8?'flail':'sell'):m.hell>=0?'point':'hips';
 A.seller(g,{x:FRAU.x,y:FRAU.y,dir:-1,pose:p,t:t,mouth:r<1.4?'shout':'grin'});g.restore()}
function sage(s){var m=M;if(!m)return;m.spruch=s;m.sagt=(G.performance.now()-m.start)/1000;var e=m.F.$('.hum-s');if(e)e.textContent=s}
function zeige(){var m=M,d=m.d,h='<p class="e">'+H.esc(H.t(N,'wo',{d:d.tag+1}))+'</p><h2>'+H.esc(H.t(N,'titel'))+'</h2><p>'+H.esc(H.t(N,'kasse',{g:d.gold,n:d.haehne.length,m:d.max}))+'</p>'+
  '<div class="hum-b"><div style="position:relative"><canvas data-markt width="660" height="420"></canvas>'+
  d.angebot.map(function(e,i){var b=box(i);return '<button type="button" class="hum-k" data-huh="k:'+i+'" aria-label="'+H.esc(H.t(N,'kaefig',{n:i+1}))+'"'+(e.weg?' disabled':'')+' style="left:'+((b.x-X0)/VW*100)+'%;top:'+((b.y-Y0)/VH*100)+'%;width:'+(20/VW*100)+'%;height:'+(20/VH*100)+'%"></button>'}).join('')+'</div><p class="hum-s" aria-live="polite">'+H.esc(m.spruch)+'</p></div><div class="hum-l">'+
  d.angebot.map(function(e,i){var R=e.R;return '<button type="button" data-huh="k:'+i+'"'+(e.weg?' disabled':'')+'><canvas width="220" height="190" data-ang="'+i+'"></canvas><b>'+H.esc(H.t(N,'kaefig',{n:i+1}))+'</b>'+(e.weg?'':'<span>'+H.esc(R.name)+'</span><span class="l">'+H.esc(H.t(N,'mass',{h:R.height,w:H.f1(R.weight),m:R.ageMonths}))+'</span>')+'<em>'+H.esc(e.weg?H.t(N,'weg'):H.t(N,'preis',{p:e.preis}))+'</em></button>'}).join('')+
  '</div><p class="l">'+H.esc(H.t(N,'hinweis'))+'</p><div class="huh-a">'+(G.AT3HAHNLAUF&&G.AT3HAHNLAUF.darf()&&d.haehne.length?'<button type="button" data-huh="kampf"'+(d.haehne.some(function(e){return e.fit})?'':' disabled')+'>'+H.esc(H.t(N,d.haehne.some(function(e){return e.fit})?'kampf':'kampf.krank'))+'</button>':'')+'<button type="button" class="haupt" data-huh="zu">'+H.esc(H.t(N,'zurueck'))+'</button></div>';
 m.F.setze(h);d.angebot.forEach(function(e,i){var c=m.F.$('canvas[data-ang="'+i+'"]');H.kaefig(c.getContext('2d'),0,0,220,190,e.weg?null:e.R,{p:4,stab:26,fein:2,offen:!!e.weg,face:-1})});
 [].forEach.call(m.F.v.querySelectorAll('[data-huh^="k:"]'),function(b){var i=+b.getAttribute('data-huh').slice(2);b.addEventListener('pointerenter',function(){if(M)M.hell=i});b.addEventListener('pointerleave',function(){if(M)M.hell=-1})})}
function neu(){return H.holt().then(function(d){if(!M)return;if(!d)throw new Error('kein Hahnenhof');M.d=d;zeige()})}
// Ein Tipp kauft einmal: laeuft sperrt bis zur Quittung und bis die Nahansicht zu ist, der Weltkern lehnt einen zweiten Kauf desselben Käfigs ohnehin ab
function kaufen(i){var m=M;if(!m||m.laeuft||!m.d)return;var e=m.d.angebot[i];if(!e||e.weg){sage(H.t(N,'leer'));return}if(m.d.gold<e.preis){sage(H.t(N,'arm'));return}if(!m.d.platz){sage(H.grund({grund:'full'}));return}
 m.laeuft=true;H.befehl('huKauf',{i:i,tag:m.d.tag}).then(function(q){if(!q.ok){m.laeuft=false;if(M===m)sage(H.grund(q));return M===m?neu():null}
  H.klang();m.pose='hug';if(M===m)sage(H.t(N,'verkauft'));
  return(M===m?neu():Promise.resolve()).then(function(){return G.AT3HAHNAN.vorstellen(e.R,{ecke:H.t(N,'ecke',{p:q.preis})})}).then(function(){m.laeuft=false;m.pose='sell';if(M===m){m.sagt=(G.performance.now()-m.start)/1000;if(m.d.angebot.every(function(x){return x.weg}))sage(H.t(N,'leer'))}})})
 .catch(function(x){m.laeuft=false;console.warn('HU6 Kauf:',x);if(M===m)sage(H.grund({grund:'slow'}))})}
function kaempfen(){var m=M;if(!m||m.laeuft||!m.d)return;m.laeuft=true;G.AT3HAHNLAUF.kaempfen([]).then(function(k){m.laeuft=false;if(M!==m)return;
  return neu().then(function(){if(k.ok)sage(H.t(N,k.sieg?'kampf.sieg':'kampf.verloren',{p:k.preis}));else if(k.grund!=='closed')sage(k.grund==='fehler'?H.t(N,'kampf.fehler'):H.grund(k))})}).catch(function(x){m.laeuft=false;console.warn('HU10',x)})}
function tagwechsel(e){var d=e.detail;if(M&&M.d&&d&&d.tag!==M.d.tag&&!M.laeuft)neu().then(function(){sage(H.t(N,'neu'))},function(){})}
function oeffnen(original){if(M)return Promise.resolve(false);if(!D.getElementById('humCss')){var st=D.createElement('style');st.id='humCss';D.head.appendChild(st);
  st.textContent='.hum-b{position:relative;border:3px solid #412614;background:#0e0c0b}.huh .hum-s{margin:0;background:var(--knopf-an);border-top:3px solid var(--rand);padding:4px 8px;min-height:52px;display:flex;align-items:center;justify-content:center;font-size:19px;text-align:center}.huh .hum-k{position:absolute;min-height:0;padding:0;background:none;box-shadow:none}.huh .hum-k:active{background:none}.hum-l{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0}.huh .hum-l button{padding:7px;display:flex;flex-direction:column;gap:2px;font-size:17px;min-width:0;text-align:left}.hum-l b{font-weight:normal;color:var(--blut)}.hum-l span{overflow-wrap:anywhere}.huh .hum-l .l{color:var(--tinte)}.hum-l em{font-style:normal;font-size:22px;color:var(--blut);margin-top:auto}'}
 return Promise.all([original(),H.bereit(),H.texte(N),H.skript('lauf.js','AT3HAHNLAUF').catch(function(x){console.warn('HU10',x)})]).then(function(x){if(M)return false;var F=H.fenster(H.t(N,'titel'),function(){if(!M)return;G.cancelAnimationFrame(M.raf);G.removeEventListener('at3:haehne',tagwechsel);M=null});
  M={F:F,w:x[0],d:null,start:G.performance.now(),alt:0,hell:-1,pose:'sell',sagt:0,spruch:H.t(N,'hallo'),laeuft:false,raf:0};F.tipp=function(a){if(a.slice(0,2)==='k:')kaufen(+a.slice(2));else if(a==='kampf')kaempfen()};
  G.addEventListener('at3:haehne',tagwechsel);
  return neu().then(function(){if(M)M.raf=G.requestAnimationFrame(malen);return true},function(e){F.zu();throw e})})}
G.AT3HAHNMARKT={oeffnen:oeffnen,offen:function(){return M},kaufen:kaufen};
})(typeof self!=='undefined'?self:globalThis);
