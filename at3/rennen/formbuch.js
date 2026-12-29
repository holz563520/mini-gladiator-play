// WAS DIE DATEI TUT: The Form Book (HUNDERENNEN_FAHRPLAN.md, Schritt HR11; L4FORMBUCH): das Rennbuch eines Hunds als Seite über dem Spiel, dazu der Titel am Namen und das goldene Halsband im Beastrium.
// · auf(id) öffnet das Buch zur Kennung des Rennstalls (h:<id>, t:<id>). Inhalt nur aus kern.rennstall(id): die letzten zwölf Rennen mit Platz und Zeit, Bestzeit je Strecke,
//   Formkurve über 30 Tage (Frische, Schnelligkeit, Ausdauer), Bilanz gegen alte Bekannte, Titel, am Ende die Champions, die fort sind (eine Zeile je Hund). Aufbau wie The Bite Book (tierring/buch.js, TK14).
// · Echt gegen geschätzt: Gemessenes ist eine durchgezogene Linie. Fehlende Tage zwischen zwei Messungen und die Prognose der Plantage (rennstall.js prognose) sind gestrichelt und tragen ~.
//   Die Zahlen über der Liste zählen nur die Rennen, die in der Liste stehen; „best time“ steht nur an dem Rennen, dessen Zeit die Bestzeit ist.
// · Hunde, die fort sind, stehen ohne Witz da (fort.* in sprache/formbuch-en.json), ohne Bild und ohne Balken.
// · Angeschlossen: ludus/unten/beastrium.js (knopf(tier) gibt Titel und Knopf, an(karte) verdrahtet) und die Hundekarte in spiel.js (karte(element, id)). Lädt spiel.js.
// · Goldenes Halsband: Der Hund aus 1.0 (hund.js, unverändert) hat ein Halsband als Zeichnung; hier malt ein eigener Hintergrundkern denselben Streifen wie das Beastrium mit Halsband und tauscht nur dessen
//   Farbe (Leder → Gold). Der fertige Streifen ersetzt den im Käfig (L4BEAST.zustand(id).streifen). Derselbe Kern malt das Bild oben im Buch; er endet, wenn nichts mehr zu tun ist.
// · Kosten: nichts je Bild im Spiel. Nur mit einem Champion und offenem Beastrium ein Blick alle 0,8 s. Die Seite baut einmal je Antwort, das Bild oben wechselt achtmal je Sekunde und steht bei
//   „Bewegung reduzieren“ still, dann steht auch die Kurve sofort da. Notausschalter ?hr11=0 und ?hr=0: kein Knopf, kein Gold, neue Titel gibt es keine; Buch und Titel bleiben im Spielstand liegen.
// Probe ohne Spiel: probe({liste, buch:{id:daten}}) (tools/hr11-buch.cjs). Texte sprache/formbuch-en.json.
(function(root){
'use strict';
var D=root.document;if(!D||root.L4FORMBUCH)return;
var Q=root.location&&root.location.search||'',AUS=/[?&]hr(11)?=0(?![0-9])/.test(Q),SRC=D.currentScript&&D.currentScript.src||'',V=(SRC.match(/[?&]v=([^&#]+)/)||[])[1]||'',BASIS=SRC.replace(/[^/?#]*([?#].*)?$/,'');
var TX=null,RAS={},LISTE=null,ZEIT=0,HOLT=false,PROBE=null,OFFEN=null,FOKUS=null,UHR=0,NR=0,TAGE=30,ARTEN=['dash','mile','long','weight'],METER={dash:200,mile:400,long:800,weight:150};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function t(k,w){return String(TX&&TX[k]!=null?TX[k]:k).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function kern(){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();return k&&k.rennstall?k:null}
function ruhig(){return !!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches)}
function stallId(x){if(!x)return '';if(typeof x==='string')return x;return x.stall||(x.quelle==='zwinger'?'h:':'t:')+x.id}
function rasse(r){return RAS[r]||t('hund')}
function platz(n){return TX.platz[n]||TX.platz[0]}
function zeit(s){return t('zeit',{s:(+s||0).toFixed(2)})}

// ── Liste aller Hunde mit Titel (für Karte und Halsband) ──
function setze(d){var alt=JSON.stringify(titelListe());LISTE=d||null;ZEIT=Date.now();if(JSON.stringify(titelListe())!==alt){var B=root.L4BEAST;if(B&&B.karteNeu)B.karteNeu()}wache()}
function titelListe(){var R={};((LISTE&&LISTE.hunde)||[]).forEach(function(x){if(x.titel)R[x.id]=x.titel});return R}
function holen(){var k=kern();if(AUS||PROBE||HOLT||!k)return;HOLT=true;ZEIT=Date.now();Promise.resolve(k.rennstall()).then(function(d){HOLT=false;setze(d)},function(){HOLT=false})}
function frisch(){if(Date.now()-ZEIT>5000)holen()}
function titel(x){if(AUS||!TX)return null;return titelListe()[stallId(x)]||null}
function schild(ti){return ti?'<span class="hr11ti" title="'+esc(t('titel.von'))+'">'+esc(ti)+'</span>':''}

// ── Hundemaler: eigener Hintergrundkern. Gleicher Streifen wie im Beastrium (0–5 gehen, 6 stehen, 7 liegen; Maße, Einpassen), auf Wunsch mit goldenem Halsband ──
function maler(){
 self.window=self;self.MG={s:{},clamp:function(v,a,b){return v<a?a:v>b?b:v},dist:function(a,b){return Math.hypot(a.x-b.x,a.y-b.y)},angle:function(a,b){return Math.atan2(b.y-a.y,b.x-a.x)}};
 var DA=0,CMPT=180/52,LEDER='#4b3020',NIETE='#c7c1aa';
 // Nur die Farbe des Halsbands wird getauscht: hund.js malt es Punkt für Punkt mit fillRect in LEDER, gleich danach vier Nieten
 function gold(g){var P=Object.getPrototypeOf(g),F=Object.getOwnPropertyDescriptor(P,'fillStyle'),R=P.fillRect,an=0;
  Object.defineProperty(g,'fillStyle',{configurable:true,get:function(){return F.get.call(g)},set:function(c){if(c===LEDER){an=1;c='#e2b230'}else if(an&&c===NIETE){an=2;c='#fff2a8'}else an=0;F.set.call(g,c)}});
  g.fillRect=function(x,y,w,h){if(an===1){R.call(g,x-.35,y-.35,w+.7,h+.7);F.set.call(g,'#a87a18');R.call(g,x-.35,y+h-.45,w+.7,.8);F.set.call(g,'#e2b230')}else if(an===2)R.call(g,x-.2,y-.2,w+.4,h+.4);else R.call(g,x,y,w,h)}}
 function streifen(d,c){var g=c.getContext('2d'),n=d.n,cw=d.cw,ch=d.ch,rp=d.rp,fy=ch-Math.round(3*rp),geh=n-2,i,H=self.DOG.create(d.rasse,d.seed>>>0),k=rp/CMPT*(180/81)*(d.kl||1),a;g.imageSmoothingEnabled=false;
  if(d.gold){H.appearance.collar=true;gold(g)}
  a={dog:H,P:self.DOG.params(H),id:null,g:{dead:false,name:H.name},team:0,mode:'stand',clock:1,duration:1,cyc:0,moveSpeed:0,wounds:[],gore:{},bleed:{},mouthBlood:0,energy:100,hit:0,z:0,spray:[],a:0,down:false,raceStretch:1};
  function mal(i,z){g.save();g.beginPath();g.rect(i*cw,0,cw,ch);g.clip();try{self.DOG.draw(g,a,i*cw+cw/2,fy,k,1,{time:z,noShadow:true,pool:false})}catch(x){}g.restore()}
  for(i=0;i<geh;i++){a.moveSpeed=38*a.P.sz;a.cyc=i/geh;mal(i,i*.07)}a.moveSpeed=0;a.cyc=0;mal(geh,0);a.mode='rest';mal(geh+1,0);return c}
 function rand(c,d){var p=c.getContext('2d').getImageData(0,0,c.width,c.height).data,w=c.width,x,y,i;for(i=0;i<d.n;i++){for(x=0;x<d.cw;x++)if(p[(i*d.cw+x)*4+3]>60)return true;for(y=0;y<d.ch;y++)if(p[(y*w+i*d.cw)*4+3]>60||p[(y*w+i*d.cw+d.cw-1)*4+3]>60)return true}return false}
 onmessage=function(e){var d=e.data;try{if(!DA){importScripts(BASE+'hund.js'+VV);DA=1}var c=streifen(d,new OffscreenCanvas(d.cw*d.n,d.ch));for(var i=0;d.eng&&i<8&&rand(c,d);i++){d.kl=(d.kl||1)*.92;c=streifen(d,new OffscreenCanvas(d.cw*d.n,d.ch))}
  var b=c.transferToImageBitmap();postMessage({s:d.s,bild:b},[b])}catch(x){postMessage({s:d.s,fehler:String(x&&x.message||x)})}}}
var WK=null,WK_AUS=!root.Worker||!root.OffscreenCanvas,WARTET={},BILD={},FOLGE=[],ENDE=0;
function schluss(){ENDE=0;if(WK&&!Object.keys(WARTET).length){WK.terminate();WK=null}}
// Fertiger Streifen {bild, cw, ch, n} oder null, wenn er erst bestellt wird; ruf() kommt, sobald er da ist. Höchstens acht werden behalten
function streifen(o,ruf){var s=[o.rasse,o.seed,o.cw,o.ch,o.n,o.rp,o.eng?1:0,o.gold?1:0].join();if(BILD[s])return BILD[s].bild?BILD[s]:null;if(WK_AUS)return null;if(WARTET[s]){WARTET[s].push(ruf);return null}
 if(!WK){try{var u=root.URL.createObjectURL(new Blob(['var BASE='+JSON.stringify(new URL('../../',BASIS||root.location.href).href)+',VV='+JSON.stringify(V?'?v='+V:'')+';('+maler.toString()+')()'],{type:'text/javascript'}));WK=new Worker(u);root.URL.revokeObjectURL(u)}catch(x){WK_AUS=true;return null}
  WK.onmessage=function(e){var d=e.data,L=WARTET[d.s];if(!L)return;delete WARTET[d.s];BILD[d.s]={bild:d.bild||null,cw:L.o.cw,ch:L.o.ch,n:L.o.n};FOLGE.push(d.s);if(FOLGE.length>8)delete BILD[FOLGE.shift()];if(d.fehler&&root.console)console.warn('HR11 dog:',d.fehler);else L.forEach(function(f){f()});
   if(!ENDE)ENDE=root.setTimeout(schluss,4000)};
  WK.onerror=function(e){if(e&&e.preventDefault)e.preventDefault();WK_AUS=true;WARTET={};if(WK)WK.terminate();WK=null;if(root.console)console.warn('HR11 dog painter off')}}
 WARTET[s]=[ruf];WARTET[s].o=o;WK.postMessage(Object.assign({s:s},o));return null}

// ── Goldenes Halsband im Käfig: ersetzt den fertigen Streifen des Beastriums durch denselben mit Gold ──
var WUHR=0;
function wache(){var an=!AUS&&Object.keys(titelListe()).length>0;if(an&&!WUHR){WUHR=root.setInterval(halsband,800);halsband()}else if(!an&&WUHR){root.clearInterval(WUHR);WUHR=0}}
function halsband(){var B=root.L4BEAST,T=B&&B.tiere&&B.zustand&&!D.hidden?B.tiere():[],L;if(!T.length)return;L=titelListe();
 T.forEach(function(q){if(q.art!=='hund'||!q.bild)return;var x=B.zustand(q.id),S=x&&x.streifen,h;if(!S||S.hr11||!L[stallId(x)])return;h=LISTE.hunde.filter(function(y){return y.id===stallId(x)})[0];
  var n=Math.round(S.bild.width/S.cw),N=streifen({rasse:h.rasse,seed:h.seed>>>0,cw:S.cw,ch:S.ch,n:n,rp:S.cw/B.KL[x.kl].zw,eng:x.echt,gold:1},halsband);if(N&&N.bild)B.setze(x.id,{streifen:{bild:N.bild,cw:S.cw,ch:S.ch,hr11:1}})})}

// ── Karten: Titel unter dem Namen und der eine Knopf ──
function knopf(x){if(AUS||!TX||!x||typeof x!=='string'&&x.art!=='hund'||!(kern()||PROBE))return '';frisch();stil();var id=stallId(x);
 return '<div class="hr11k">'+schild(titel(x))+'<button type="button" class="knopf klein" data-hr11="'+esc(id)+'">'+esc(t('knopf'))+'</button></div>'}
function an(karte){if(AUS||!karte)return;[].forEach.call(karte.querySelectorAll('[data-hr11]'),function(b){b.onclick=function(){auf(b.getAttribute('data-hr11'))}})}
// Hundekarte in spiel.js: hängt Titel und Knopf an
function karte(e,id){var h=e&&!e.querySelector('[data-hr11]')&&knopf(id);if(!h)return;var d=D.createElement('div');d.innerHTML=h;e.appendChild(d.firstChild);an(e)}

// ── Die Seite ──
function balken(k,p,txt){p=Math.max(0,Math.min(100,Math.round(p)));return '<div class="hr11b"><span>'+esc(t(k))+'</span><span class="hr11r" role="meter" aria-label="'+esc(t(k))+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+p+'"><i class="hr11-'+k+'" style="width:'+p+'%"></i></span><b>'+esc(txt)+'</b></div>'}
// Kurve: x = Tage heute−29 … heute (+ Plantage), y = 0 … 100. Punkte [tag, frische, tempo, ausdauer]
var REIHE=[[3,'ausdauer'],[2,'tempo'],[1,'frisch']];
function kurve(d){var T=d.tier,heute=d.tag,vor=d.vor||[],W=328,H=144,L=26,R=8,O=12,U=28,von=Math.max(0,heute-(TAGE-1)),bis=vor.length?vor[vor.length-1][0]:heute,iw=W-L-R,ih=H-O-U;
 var X=function(tag){return L+(bis===von?iw:(tag-von)/(bis-von)*iw)},Y=function(v){return O+ih-Math.max(0,Math.min(100,v))/100*ih},f=function(n){return Math.round(n*10)/10};
 var P=(d.form||[]).filter(function(p){return p[0]>=von&&p[0]<heute}).concat([[heute,T.frische,T.werte.tempo,T.werte.ausdauer]]),s,letzt=P[P.length-1];      // der heutige Stand ist echt (Rennstall), auch ohne Eintrag in der Kurve
 function linie(nr,kl){var fest='',lose='',pkt='';P.forEach(function(a,i){var b=P[i+1];pkt+='<rect class="'+kl+'" x="'+f(X(a[0])-1.5)+'" y="'+f(Y(a[nr])-1.5)+'" width="3" height="3"/>';if(!b)return;
   var st='M'+f(X(a[0]))+' '+f(Y(a[nr]))+'L'+f(X(b[0]))+' '+f(Y(b[nr]));if(b[0]-a[0]>1)lose+=st;else fest+=st});
  return (fest?'<path class="'+kl+' fest" d="'+fest+'"/>':'')+(lose?'<path class="'+kl+' lose" d="'+lose+'"/>':'')+pkt}
 s='<svg class="hr11svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(t('kurve.aria',{n:P.length}))+'">';
 [0,50,100].forEach(function(v){s+='<line class="gitter" x1="'+L+'" x2="'+(W-R)+'" y1="'+f(Y(v))+'" y2="'+f(Y(v))+'"/><text class="achse" x="'+(L-4)+'" y="'+f(Y(v)+4)+'" text-anchor="end">'+v+'</text>'});
 var hx=X(heute);if(hx-L>70)s+='<text class="achse" x="'+L+'" y="'+(H-7)+'">'+esc(t('tag',{tag:von}))+'</text>';
 s+='<line class="heute" x1="'+f(hx)+'" x2="'+f(hx)+'" y1="'+O+'" y2="'+(O+ih)+'"/><text class="achse" x="'+f(Math.max(L,hx))+'" y="'+(H-7)+'" text-anchor="'+(hx-L<=30?'start':hx>W-R-20?'end':'middle')+'">'+esc(t('heute'))+'</text>';
 d.buch.rennen.forEach(function(k){if(k.tag<von||k.tag>heute)return;var x=f(X(k.tag)),y=O+ih;s+=k.platz===1?'<rect class="lauf sieg" x="'+(x-2)+'" y="'+(y+3)+'" width="4" height="4"/>':'<rect class="lauf" x="'+(x-1.5)+'" y="'+(y+3.5)+'" width="3" height="3"/>'});
 s+='<g class="hr11zug">'+REIHE.map(function(r){return linie(r[0],r[1])}).join('')+'</g>';
 if(vor.length){REIHE.forEach(function(r){var weg='M'+f(X(letzt[0]))+' '+f(Y(letzt[r[0]]));vor.forEach(function(p){weg+='L'+f(X(p[0]))+' '+f(Y(p[r[0]]))});s+='<path class="'+r[1]+' lose" d="'+weg+'"/>'});var z=vor[vor.length-1];
  s+='<text class="schaetz" x="'+(W-R)+'" y="'+f(Y(4))+'" text-anchor="end">'+esc(t('schaetz',{p:z[1]}))+'</text>'}
 s+='</svg>';
 var lose=/class="[a-z]+ lose"/.test(s),leg='<p class="hr11leg">'+['frisch','tempo','ausdauer'].map(function(k){return '<span><i class="l-'+k+'"></i>'+esc(t(k))+'</span>'}).join('')+(d.buch.rennen.length?'<span><i class="l-lauf"></i>'+esc(t('legende.lauf'))+'</span>':'')+(lose?'<span class="hr11ca"><i class="l-lose"></i>'+esc(t(vor.length?'legende.lose.vor':'legende.lose'))+'</span>':'')+'</p>';
 return '<h3>'+esc(t('kurve.titel'))+'</h3>'+s+leg+'<p class="leise">'+esc(P.length===1?t('kurve.eins'):t('kurve.seit',{tag:P[0][0],n:P.length}))+'</p>'}
function bestzeiten(d){var B=d.buch.best,L=d.buch.rennen,alt=ARTEN.some(function(a){return B[a]&&!L.some(function(r){return r.art===a&&r.zeit===B[a]})});
 return '<h3>'+esc(t('best.titel'))+'</h3><ul class="hr11bz">'+ARTEN.map(function(a){return '<li class="'+(B[a]?'':'leer')+'"><span>'+esc(t('art.'+a))+'</span><b>'+esc(B[a]?zeit(B[a]):t('best.kein'))+'</b><small>'+esc(t('meter',{m:METER[a]}))+'</small></li>'}).join('')+'</ul>'+(alt?'<p class="leise">'+esc(t('best.alt'))+'</p>':'')}
function rennen(d){var L=d.buch.rennen.slice().reverse(),B=d.buch.best,O=d.orte||{},h='<h3>'+esc(L.length===1?t('rennen.titel.1'):L.length?t('rennen.titel',{n:L.length}):t('rennen.titel.0'))+'</h3>';
 if(!L.length)return h+'<p class="leise">'+esc(t('rennen.0'))+'</p>';
 h+='<p class="hr11bil">'+esc(t('bilanz',{s:L.filter(function(r){return r.platz===1}).length,p:L.filter(function(r){return r.platz>0&&r.platz<=3}).length}))+'</p><ol class="hr11l">';
 L.forEach(function(r){var ort=O[r.k];var be=B[r.art]===r.zeit;h+='<li'+(be?' class="be"':'')+'><b class="hr11p p'+(r.platz<=3?r.platz:'x')+'">'+esc(platz(r.platz))+'</b><span class="hr11g">'+esc(t('art.'+r.art))+'</span><span class="hr11t">'+esc(zeit(r.zeit))+'</span>'+
  '<span class="hr11z">'+esc(t(ort?'zeile.ort':'zeile',{tag:r.tag,liga:r.liga,ort:ort}))+'</span>'+(be?'<span class="hr11be">'+esc(t('bestzeit'))+'</span>':'')+'</li>'});
 return h+'</ol>'}
function bekannte(d){var R=d.rivalen||{},L=Object.keys(R),h='<h3>'+esc(t('bekannte.titel'))+'</h3>';if(!L.length)return h+'<p class="leise">'+esc(t('bekannte.0'))+'</p>';
 return h+'<ul class="hr11rv">'+L.map(function(g){var w=d.wer&&d.wer[g];return '<li><span>'+esc(w?w.name:g)+(w&&w.besitzer?'<small>'+esc(w.besitzer)+'</small>':'')+'</span><b>'+esc(t('bekannte',{s:R[g][0],n:R[g][1]}))+'</b></li>'}).join('')+'</ul>'}
function ehre(d,id){var L=(d.ehre||[]).filter(function(r){return r.id!==id});if(!L.length)return '';
 return '<h3>'+esc(t('ehre.titel'))+'</h3><ul class="hr11eh">'+L.map(function(r){return '<li><b>'+esc(r.name)+'</b> '+schild(r.titel)+'<i>'+esc(t('ehre.'+r.wie,{tag:r.tag}))+'</i></li>'}).join('')+'</ul>'}
function kopf(name,unter,bild,ti){return '<header class="hr11kopf"><div class="hr11tit'+(bild?' mit':'')+'"><small>'+esc(t('buch'))+'</small>'+(unter?'<p class="leise">'+esc(unter)+'</p>':'')+'<h2>'+esc(name)+'</h2></div>'+(bild?'<canvas class="hr11bild" width="96" height="72" aria-hidden="true"></canvas>':'')+'<button type="button" class="hr11zu" aria-label="'+esc(t('zu'))+'">×</button>'+(ti?'<div class="hr11tz"><p class="hr11ti gross">'+esc(ti)+'</p></div>':'')+'</header><div class="hr11in">'}
function seite(d,id){var T=d&&d.tier,h;if(!T)return kopf(t('fehlt.titel'))+'<p>'+esc(t('fehlt'))+'</p>'+ehre(d||{},id)+'</div>';
 h=kopf(T.name||t('ohneName'),T.da?t('kopf',{rasse:rasse(T.rasse),kg:Math.round(T.werte.kg)}):rasse(T.rasse),T.da,T.titel);
 if(!T.da)h+='<p class="hr11still">'+esc(t('fort.'+T.wie,{tag:T.fort}))+'</p><p class="leise">'+esc(t('fort.titel'))+'</p>';
 else{h+=balken('frisch',T.frische,T.frische+'%')+balken('tempo',T.werte.tempo,Math.round(T.werte.tempo))+balken('ausdauer',T.werte.ausdauer,Math.round(T.werte.ausdauer));
  if(!d.buch.rennen.length&&!d.form.length)h+='<p class="hr11neu">'+esc(t('neu'))+'</p>';h+=kurve(d)+bestzeiten(d)+rennen(d)+bekannte(d)}
 return h+ehre(d,id)+'<p class="hr11fuss leise">'+esc(t('fuss'))+'</p></div>'}

// Bild oben: der Hund auf der Bahn, er trabt ein Stück und steht dann. Sand, Seil und Zielpfosten im Punktraster, der Champion mit goldenem Halsband
function px(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function malen(){var o=OFFEN,c=o&&o.el.querySelector('.hr11bild'),T=o&&o.daten&&o.daten.tier;if(!c||!T)return;var g=c.getContext('2d'),w=96,h=72,i,n=o.takt||0,ph=n%56,geht=!ruhig()&&ph<40,lauf=ruhig()?0:Math.floor(n/56)*40+Math.min(ph,40);g.imageSmoothingEnabled=false;
 px(g,0,0,w,h,'#3a4a5a');px(g,0,0,w,14,'#33414f');px(g,0,26,w,12,'#4a5a62');                                                     // Himmel in Streifen
 for(i=-1;i<8;i++){var x=i*16-(lauf%16);px(g,x,30+(((i+Math.floor(lauf/16))%3+3)%3)*2,15,12,i%2?'#5a4632':'#4e3c2c');px(g,x+3,33,2,3,'#c8953a');px(g,x,41,15,1,'#36281c')}          // Buden im Dunst, zieht vorbei
 px(g,0,42,w,30,'#b08c52');px(g,0,42,w,2,'#7a5c34');px(g,0,52,w,1,'#a07c46');px(g,0,64,w,8,'#9c7842');for(i=0;i<22;i++){var sx=((i*29-lauf*3)%w+w)%w;px(g,sx,45+(i*11)%25,i%3?2:3,1,i%2?'#cda868':'#8a6a3a')}       // Sand
 for(i=-1;i<4;i++){var pfx=((i*36-lauf*2)%144+144)%144-12;px(g,pfx,38,3,9,'#3a2616');px(g,pfx,38,1,9,'#7a5430')}px(g,0,40,w,1,'#d8c08a');px(g,0,41,w,1,'#6a5030');                                         // Seil hinten
 var S=streifen({rasse:T.rasse,seed:T.seed>>>0,cw:86,ch:62,n:8,rp:1.7,eng:1,gold:T.titel?1:0},malen);
 if(S){px(g,30,63,38,2,'#7e6034');px(g,26,64,46,1,'#7e6034');g.drawImage(S.bild,(geht?n%6:6)*S.cw,0,S.cw,S.ch,Math.round((w-S.cw)/2),h-5-S.ch,S.cw,S.ch)}
 px(g,0,0,w,1,'#2a1608');px(g,0,h-1,w,1,'#2a1608')}
function takt(){if(!OFFEN)return;OFFEN.takt=(OFFEN.takt||0)+1;if(D.hidden||ruhig())return;malen()}
function bauen(d,id){var o=OFFEN;if(!o||o.id!==id)return;o.daten=d;var in0=o.el.querySelector('.hr11in'),oben=in0?in0.scrollTop:0;o.el.querySelector('.hr11blatt').innerHTML=seite(d,id);
 if(o.neu){o.neu=0;oben=0}else o.el.classList.add('still');var in1=o.el.querySelector('.hr11in');if(in1)in1.scrollTop=oben;
 o.el.querySelector('.hr11zu').onclick=zu;malen();
 var z=o.el.querySelector('.hr11zu');if(!o.el.contains(D.activeElement))z.focus({preventScroll:true})}
function frage(id){var nr=++NR,o=OFFEN;if(PROBE){bauen(PROBE.buch&&PROBE.buch[id]||{tier:null},id);return}
 var k=kern();if(!k){bauen(null,id);return}Promise.resolve(k.rennstall(id)).then(function(d){if(OFFEN===o&&nr===NR)bauen(d,id)},function(){if(OFFEN===o&&nr===NR)bauen(null,id)})}
function taste(e){if(e.key==='Escape'&&OFFEN){e.preventDefault();e.stopPropagation();zu()}}
function auf(id){if(AUS||!TX)return false;stil();id=stallId(id);
 if(!OFFEN){var el=D.createElement('div');el.id='hr11';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',t('buch'));
  el.innerHTML='<div class="hr11blatt"><header class="hr11kopf"><div class="hr11tit"><small>'+esc(t('buch'))+'</small><h2>'+esc(t('laedt'))+'</h2></div><button type="button" class="hr11zu" aria-label="'+esc(t('zu'))+'">×</button></header><div class="hr11in"></div></div>';
  FOKUS=D.activeElement;D.body.appendChild(el);OFFEN={el:el};el.querySelector('.hr11zu').onclick=zu;el.addEventListener('click',function(e){if(e.target===el)zu()});root.addEventListener('keydown',taste,true);UHR=root.setInterval(takt,125)}
 OFFEN.id=id;OFFEN.neu=1;OFFEN.el.classList.remove('still');frage(id);return true}
function zu(){if(!OFFEN)return;root.clearInterval(UHR);root.removeEventListener('keydown',taste,true);OFFEN.el.remove();OFFEN=null;NR++;if(FOKUS&&FOKUS.focus&&D.contains(FOKUS))try{FOKUS.focus({preventScroll:true})}catch(e){}FOKUS=null}
function stil(){if(D.getElementById('hr11Css'))return;var c=D.createElement('style');c.id='hr11Css';c.textContent=
 '#ludus4 .hr11k,.hr11k{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 0}#ludus4 .hr11k .knopf,.hr11k .knopf{min-height:44px}'+
 '.hr11ti{display:inline-block;padding:1px 7px 2px;background:#d9b548;color:#2a1a04;box-shadow:inset 0 0 0 2px #7c5c16,inset 0 3px 0 0 #f3dc86;overflow-wrap:anywhere}.hr11ti.gross{display:table;margin:4px 0 2px;font-size:22px;line-height:1;padding:3px 9px 4px}'+
 '#hr11{position:fixed;inset:0;z-index:56;background:rgba(14,12,11,.82);display:flex;justify-content:center;color:var(--tinte,#2a1608);font-family:var(--schrift);font-size:20px;line-height:1.1}#hr11 button{font-family:inherit;font-size:inherit;touch-action:manipulation;cursor:pointer;color:inherit}#hr11 p{margin:0}'+
 '#hr11 .hr11blatt{display:flex;flex-direction:column;width:100%;max-width:520px;height:100%;box-sizing:border-box;background:var(--papier,#e2cc9a);border:3px solid var(--rand,#3a1a08);box-shadow:inset 0 0 0 3px var(--papier2,#d4ba82);padding:max(8px,env(safe-area-inset-top)) 10px max(6px,env(safe-area-inset-bottom))}'+
 '#hr11 .hr11kopf{display:flex;flex-wrap:wrap;align-items:flex-start;gap:2px 8px;flex:none;padding-bottom:6px;border-bottom:3px solid var(--rand,#3a1a08)}#hr11 .hr11tit{flex:1 1 0;min-width:0}#hr11 .hr11tit.mit{min-height:72px;display:flex;flex-direction:column;justify-content:space-between}#hr11 .hr11tz{flex:0 0 100%;min-width:0}#hr11 .hr11ti.gross{max-width:100%;box-sizing:border-box}#hr11 .hr11tit small{display:block;font-size:17px;color:var(--tinte2,#5a3a22);text-transform:uppercase;letter-spacing:1px}'+
 '#hr11 h2{margin:0;font-weight:normal;font-size:34px;line-height:.95;color:var(--blut,#6a0c06);overflow-wrap:anywhere}#hr11 h3{margin:12px 0 4px;font-weight:normal;font-size:22px;color:var(--blut,#6a0c06);border-bottom:1px dotted var(--rand,#3a1a08)}'+
 '#hr11 .leise{color:var(--tinte2,#5a3a22);font-size:18px}#hr11 .hr11bild{flex:none;width:96px;height:72px;image-rendering:pixelated;box-shadow:0 0 0 2px var(--rand,#3a1a08);background:#2a2420}#hr11 .hr11zu{flex:none;width:44px;height:44px;margin:-4px -6px 0 -4px;font-size:34px;line-height:1;background:none;border:0}'+
 '#hr11 .hr11in{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;padding:8px 0 4px}'+
 '#hr11 .hr11b{display:grid;grid-template-columns:72px 1fr 48px;gap:8px;align-items:center;margin:4px 0}#hr11 .hr11b b,#hr11 .hr11h b{font-weight:normal;text-align:right}#hr11 .hr11r{display:block;height:12px;background:var(--papier2,#d4ba82);box-shadow:inset 0 0 0 2px var(--rand,#3a1a08);padding:2px;box-sizing:border-box}#hr11 .hr11r i{display:block;height:100%}'+
 '#hr11 .hr11-frisch{background:var(--blut,#6a0c06)}#hr11 .hr11-tempo{background:var(--gut,#3c5a1e)}#hr11 .hr11-ausdauer{background:#2c4a6a}#hr11 .hr11neu{margin-top:6px}#hr11 .hr11still{font-size:22px;margin-top:2px}'+
 '#hr11 .hr11svg{display:block;width:100%;max-width:480px;height:auto;margin-top:4px;background:var(--papier2,#d4ba82);box-shadow:inset 0 0 0 2px var(--rand,#3a1a08);shape-rendering:crispEdges}#hr11 .hr11svg text{font-size:13px;fill:var(--tinte2,#5a3a22)}#hr11 .hr11svg .schaetz{paint-order:stroke;stroke:var(--papier2,#d4ba82);stroke-width:4px;fill:var(--blut,#6a0c06);font-size:14px}'+
 '#hr11 .gitter{stroke:var(--rand,#3a1a08);stroke-opacity:.25;stroke-width:1}#hr11 .heute{stroke:var(--tinte2,#5a3a22);stroke-width:1}#hr11 .schluss{stroke:var(--tinte,#2a1608);stroke-width:2}'+
 '#hr11 path{fill:none}#hr11 path.frisch{stroke:var(--blut,#6a0c06);stroke-width:3}#hr11 path.tempo{stroke:var(--gut,#3c5a1e);stroke-width:2}#hr11 path.ausdauer{stroke:#2c4a6a;stroke-width:2}#hr11 path.lose{stroke-dasharray:4 4;stroke-width:2}#hr11 rect.frisch{fill:var(--blut,#6a0c06)}#hr11 rect.tempo{fill:var(--gut,#3c5a1e)}#hr11 rect.ausdauer{fill:#2c4a6a}'+
 '#hr11 .lauf{fill:var(--papier,#e2cc9a);stroke:var(--tinte,#2a1608);stroke-width:1}#hr11 .lauf.sieg{fill:var(--tinte,#2a1608)}'+
 '#hr11 .hr11zug{animation:hr11zug .7s steps(14) both}#hr11.still .hr11zug{animation:none}@keyframes hr11zug{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}@media (prefers-reduced-motion:reduce){#hr11 .hr11zug{animation:none}}'+
 '#hr11 .hr11leg{display:flex;flex-wrap:wrap;gap:2px 12px;margin-top:4px;font-size:17px;color:var(--tinte2,#5a3a22)}#hr11 .hr11leg span{white-space:nowrap}#hr11 .hr11leg .hr11ca{white-space:normal}#hr11 .hr11leg i{display:inline-block;vertical-align:middle;margin-right:4px;width:16px;height:0;border-top:3px solid var(--blut,#6a0c06)}#hr11 .hr11leg .l-tempo{border-top:2px solid var(--gut,#3c5a1e)}#hr11 .hr11leg .l-ausdauer{border-top:2px solid #2c4a6a}#hr11 .hr11leg .l-lose{border-top:2px dashed var(--tinte,#2a1608)}#hr11 .hr11leg .l-lauf{width:5px;height:5px;border:1px solid var(--tinte,#2a1608);background:var(--tinte,#2a1608)}'+
 '#hr11 .hr11bil{font-size:22px}#hr11 .hr11l,#hr11 .hr11rv,#hr11 .hr11eh{list-style:none;margin:4px 0 0;padding:0}#hr11 .hr11l li{display:grid;grid-template-columns:auto 1fr;gap:1px 8px;align-items:baseline;padding:6px 0;border-bottom:1px dotted var(--rand,#3a1a08)}'+
 '#hr11 .hr11l li{grid-template-columns:auto 1fr auto}#hr11 .hr11p{font-weight:normal;min-width:40px;text-align:center;padding:1px 4px;box-shadow:inset 0 0 0 2px var(--rand,#3a1a08);background:var(--papier2,#d4ba82)}#hr11 .hr11p.p1{background:#d9b548;box-shadow:inset 0 0 0 2px #7c5c16,inset 0 3px 0 0 #f3dc86}#hr11 .hr11p.p2{background:#c4c4bc}#hr11 .hr11p.p3{background:#b98556}'+
 '#hr11 .hr11g{min-width:0;overflow-wrap:anywhere}#hr11 .hr11t{font-size:22px;text-align:right;white-space:nowrap}#hr11 .hr11z{grid-column:1/-1;color:var(--tinte2,#5a3a22);font-size:18px;overflow-wrap:anywhere}#hr11 .be .hr11z{grid-column:1/3}#hr11 .hr11be{font-size:18px;color:var(--gut,#3c5a1e);text-align:right}'+
 '#hr11 .hr11bz{list-style:none;margin:4px 0 0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:6px}#hr11 .hr11bz li{background:var(--papier2,#d4ba82);box-shadow:inset 0 0 0 2px var(--rand,#3a1a08);padding:5px 8px 6px;min-width:0}#hr11 .hr11bz span{display:block;font-size:18px}#hr11 .hr11bz li{display:grid;grid-template-columns:1fr auto;align-items:baseline}#hr11 .hr11bz span{grid-column:1/-1}#hr11 .hr11bz small{font-size:17px;color:var(--tinte2,#5a3a22)}#hr11 .hr11bz b{font-weight:normal;font-size:26px;line-height:1}#hr11 .hr11bz .leer{background:none;box-shadow:inset 0 0 0 1px var(--rand,#3a1a08)}#hr11 .hr11bz .leer b{font-size:20px;color:var(--tinte2,#5a3a22)}'+
 '#hr11 .hr11rv li{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:4px 0;border-bottom:1px dotted var(--rand,#3a1a08)}#hr11 .hr11rv span{min-width:0;overflow-wrap:anywhere}#hr11 .hr11rv small{display:block;font-size:17px;color:var(--tinte2,#5a3a22)}#hr11 .hr11rv b{font-weight:normal;flex:none}'+
 '#hr11 .hr11eh li{padding:4px 0;border-bottom:1px dotted var(--rand,#3a1a08)}#hr11 .hr11eh b{font-weight:normal}#hr11 .hr11eh i{display:block;font-style:normal;font-size:18px;color:var(--tinte2,#5a3a22);margin-top:2px}#hr11 .hr11eh button{display:block;width:100%;min-height:44px;text-align:left;background:none;border:0;padding:0}'+
 '#hr11 .hr11fuss{margin-top:12px}';D.head.appendChild(c)}
root.addEventListener('at3:rennstall',function(e){if(AUS||!TX||PROBE)return;if(e.detail)setze(e.detail);if(OFFEN)frage(OFFEN.id)});
root.L4FORMBUCH={AUS:AUS,auf:auf,zu:zu,knopf:knopf,an:an,karte:karte,titel:titel,holen:holen,streifen:streifen,offen:function(){return OFFEN?OFFEN.id:null},
 probe:function(p){PROBE=p||null;setze(p&&p.liste||null);return PROBE},
 bereit:AUS?Promise.resolve():Promise.all(['../sprache/formbuch-en.json','../daten/hunderassen.json'].map(function(n){return root.fetch(BASIS+n+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(n+' '+r.status);return r.json()})})).then(function(r){
  r[1].rassen.forEach(function(b){if(b.name)RAS[b.id]=b.name});TX=r[0];holen();var B=root.L4BEAST;if(B&&B.karteNeu)B.karteNeu()}).catch(function(e){if(root.console)console.warn('HR11 texts:',e)})};
})(typeof self!=='undefined'?self:this);
