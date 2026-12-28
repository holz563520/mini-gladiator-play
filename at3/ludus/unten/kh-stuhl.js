// WAS DIE DATEI TUT: Der Behandlungsstuhl im Haus des Medicus (MEDICUS_FAHRPLAN.md, Schritt KH5): self.L4KHSTUHL. Stuhl auf Etage 0 antippen, Gladiator wählen, er kommt durch die Tür und setzt sich,
// alle 15 Werte mit Ist und Soll, der Meißel wandert zur Stelle, Rückfrage mit Chancen, dann der Schlag in der Großaufnahme aus 1.0 (doktor.js paintChair, stepProc, unverändert).
// Danach geht er die Treppe hinab ins Bett; was neu ist, bleibt unbekannt (KH2, KH3). Gerechnet und gebucht wird nur in at3/eingriff.js (AT3EINGRIFF.info, mache), der Film zeigt das gebuchte Ergebnis.
// Zwei Teile in einer Datei (wie nahaufnahme.js):
//  · Kampfkern (Hintergrund): AT3STUHLKERN.male(G, w, ladeFS, ladeDOK) malt ein Bild 220 × 140 mit einer eigenen, zweiten Fassung von face-shots.js und doktor.js an einer Hülle um MG, erst beim
//    ersten Bild geladen. w = {id, g (nur beim ersten Mal), t, key, von, aim, nurse, ruhig, film:{nr, ausgang, variante, u}} → {bild, laut:[[Text, x, y, Größe, Farbe, Deckkraft]], hit, fertig, ms}; {weg:1} vergisst ihn.
//    Texte malt 1.0 deutsch: Sie werden abgefangen und im Hauptkern englisch darübergelegt, die Tafel im Raum wird einmal englisch übermalt. Das Ergebnisband aus 1.0 (verriete den Wert) entfällt.
//    Der Schlag rechnet in 1.0 am Gladiator: hier nur an einer Kopie für das Bild, die danach verfällt.
//  · Hauptkern: Weg und Sitzen auf der Etage, Fenster über der Karte. Solange es offen ist, ruht die Etage darunter; der Hauptkern legt je Bild nur das fertige Bild hin. Verlässt man die Etage, ist alles weg.
// Bedienelemente mindestens 44 Punkte. Texte sprache/kh-stuhl-en.json. Nichts im Spielstand. Den Doktor malt at3/doktor-nah.js (?dn=0: wie in 1.0). Notausschalter ?kh5=0 (Stuhl nur mit Text wie KH1), ?kh=0, ?kh1=0, ?kh3=0. Test tests/at3-kh5.cjs.
(function(root){
'use strict';
var BW=220,BH=140;

// ══════ Kampfkern ══════
if(typeof root.importScripts==='function'){
 var Q=null,CV=null,CX=null,LAUT=[],WER=new Map(),SCHRIFT={P:'110101110100100',A:'010101111101101',T:'111010010010010',I:'111010010010111',E:'111100110100111',N:'110101101101101',S:'011100010001110',C:'011100100100011',U:'101101101101111',R:'110101110101101',D:'110101101101110',O:'010101101101010'};
 var schreib=function(q,s,x,y,c){q.fillStyle=c;for(var i=0;i<s.length;i++)for(var k=0;k<15;k++)if(SCHRIFT[s[i]][k]==='1')q.fillRect(x+i*4+k%3,y+Math.floor(k/3),1,1)};
 // doktor.js und face-shots.js holen Zwischenbilder über document.createElement; im Kern ist das document eine Attrappe (arena-headless.js)
 var mitLeinwand=function(f){var D=root.document,a=D.createElement,L=[];D.createElement=function(n){if(n!=='canvas')return a.apply(D,arguments);var c=new root.OffscreenCanvas(1,1);L.push(c);return c};try{f(L)}finally{D.createElement=a}return L};
 var huelle=function(G,f){var M=G.MG,alt=G.DOK;G.MG=Q.M;try{return f()}finally{G.MG=M;if(alt===undefined)delete G.DOK;else G.DOK=alt}};
 var werk=function(G,ladeFS,ladeDOK){if(Q)return Q;var M=G.MG,S=M.s,sd='doktor' in S,H=Object.create(M),leer=function(){};
  H.medic={state:function(){return{stage:'skip',vis:{}}}};H.registerFace=leer;H.persist=function(){return true};H.sound=H.voice=leer;H.talkMouth=function(){return 0};Q={M:H,D:null};
  try{huelle(G,function(){mitLeinwand(function(){ladeFS();ladeDOK()});Q.D=G.DOK});if(root.AT3DOKNAH)mitLeinwand(function(){Q.nah=root.AT3DOKNAH.neu(function(b,h){var c=root.document.createElement('canvas');c.width=b;c.height=h;return c},Q.M)});if(!Q.D||!Q.D.paintChair)throw new Error('doktor.js fehlt')}catch(e){Q=null;throw e}finally{if(!sd)delete S.doktor}
  CV=new root.OffscreenCanvas(BW,BH);CX=CV.getContext('2d');CX.fillText=function(s,x,y){if(this.fillStyle==='#17201c')return;LAUT.push([String(s),x,y,parseFloat((/([\d.]+)px/.exec(this.font)||[0,8])[1]),this.fillStyle,this.globalAlpha])};return Q};
 // Raumbilder entstehen in 1.0 beim ersten Zeichnen und bleiben gemerkt: das erste neue Bild ist der Raum. Tafel und Urkunde einmal englisch
 var tafel=function(c){var q=c.getContext('2d'),f='#2b2f2a',k='#d8d4c4';function R(x,y,w,h,c){q.fillStyle=c;q.fillRect(x,y,w,h)}R(50,5,36,5,f);schreib(q,'PATIENTS',50,5,k);R(50,20,34,5,f);schreib(q,'CURED',50,20,'#c9a650');R(74,22,6,1,'#c9a650')};
 var urkunde=function(c){var q=c.getContext('2d');q.fillStyle='#d9cfa8';q.fillRect(131,43,23,5);schreib(q,'DOCTOR',131,43,'#3a3327')};
 var frisch=function(g){g=JSON.parse(JSON.stringify(g));for(var k in g.body||{}){delete g.body[k].dokUntil;if(k==='head'&&/^Meißel/.test(g.body[k].injury||''))g.body[k].injury=''}return g};      // Bettruhe ist hier Sache von krankenhaus.js, nicht vom Tag in 1.0
 root.AT3STUHLKERN={male:function(G,w,ladeFS,ladeDOK){var t0=root.performance.now();if(w.weg){WER.delete(w.id);return{weg:true}}
  if(w.g){WER.clear();WER.set(w.id,{g:frisch(w.g),P:null,nr:0,u:0})}var e=WER.get(w.id);if(!e)return{fehlt:true};
  var q=werk(G,ladeFS,ladeDOK),M=G.MG,S=M.s,mr=Math.random,rng=S.rng,tag=S.day,X=q.D,k=CX,P=null,f=w.film;LAUT=[];
  if(w.alt||!q.nah)delete q.M.docNah;else q.M.docNah=q.nah;      // neue Großaufnahme des Doktors (at3/doktor-nah.js); ?dn=0: die aus 1.0
  try{huelle(G,function(){mitLeinwand(function(L){
    if(!q.fertig){X.paintChair(k,BW,BH,0,{g:e.g,key:w.key},null,{});tafel(L[0]);var n=L.length;X.closeup(k,BW,BH,0,null,{});urkunde(L[n]);q.fertig=true;LAUT=[]}
    if(f){if(e.nr!==f.nr){e.nr=f.nr;e.u=0;e.P=X.newProc({g:JSON.parse(JSON.stringify(e.g)),key:w.key,from:w.key,outcome:f.ausgang==='fail'?'fail':'ok',variant:f.variante||null})}
     P=e.P;while(e.u+1/30<=f.u){e.u+=1/30;if(P.done)P.t+=1/30;else X.stepProc(P,1/30)}P.res=null}
    Math.random=function(){return w.ruhig?.5:.5+(mr()-.5)/3};      // das Wackeln in 1.0 zählt in Punkten der dreifachen Größe
    k.globalAlpha=1;k.globalCompositeOperation='source-over';X.paintChair(k,BW,BH,+w.t||0,{g:e.g,key:w.key,from:w.von||w.key,aim:w.aim},P,{nurse:w.nurse==null?undefined:w.nurse})})})}
  finally{Math.random=mr;S.rng=rng;S.day=tag}
  return{bild:CV.transferToImageBitmap(),laut:LAUT,hit:!!(P&&P.hit),fertig:!!(P&&P.done),ms:root.performance.now()-t0}}};
 return}

// ══════ Hauptkern ══════
var X=root.L4KRANKENHAUS,U=root.L4U,H=root.L4MEDHAUS,D=root.document;if(!X||!U||!H||!D)return;
if(/[?&]kh[35]?=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var ID='kh-stuhl',TX=null,K=null,LEUTE=[],GAST=null,F=null,seitNah=9,NR=0,SEITE=40,WAHL={sort:'talent',nur:false,n:SEITE};
var SITZ={x:371,y:391},TEMPO=46,M={bilder:0,kernMs:0,legeMs:0,legeMax:0,karten:0,filme:0};
var ALTDOK=/[?&]dn=0(?![0-9])/.test(root.location&&root.location.search||'');
var RUHIG=root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)');
function ESC(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function t(k,o){var v=TX;k.split('/').forEach(function(x){v=v&&v[x]});if(Array.isArray(v))v=v[Math.floor(Math.random()*v.length)];return String(v==null?k:v).replace(/\{(\w+)\}/g,function(a,b){return o&&o[b]!=null?o[b]:a})}
function S(){return root.AT3SPIEL||null}
function per(id){var G=S()&&S().glad;return G&&G.per&&G.per[id]||null}
function vor(n){return String(n||'').split(' ')[0]}
function wert(k){var B=root.AT3BERICHT;return B&&B.wertName?B.wertName('stats:'+k):k.charAt(0).toUpperCase()+k.slice(1)}
function zahl(v){return v==null?'–':String(Math.round(v))}
function proz(v){return(Math.round(v*1000)/10)+' %'}
var EL=null;
function eingriff(){if(root.AT3EINGRIFF)return Promise.resolve(root.AT3EINGRIFF);return EL||(EL=new Promise(function(ok,nein){var s=D.createElement('script');s.src=BASIS+'../../eingriff.js'+(V?'?v='+V:'');s.onload=function(){root.AT3EINGRIFF?ok(root.AT3EINGRIFF):nein(new Error('eingriff.js'))};s.onerror=function(){EL=null;nein(new Error('eingriff.js'))};D.head.appendChild(s)}))}

// ── Auf der Etage: er kommt durch die Tür, sitzt, geht die Treppe hinab ins Bett oder wieder hinaus ──
function figur(pid,name){var f={id:'kh5-'+pid,pid:pid,x:0,y:0,fy:0,bw:36,bh:96,name:name,art:'gladiator',gladiator:true,z:'',weg:[],i:0,d:0,s:0,col:8,row:0,ab:0,taumel:false,
  male:function(g){var b=root.L4LEUTE&&root.L4LEUTE.bild(pid),y=f.fy,x=f.x,c=f.col,k=1;if(f.z==='sitzt'){x=SITZ.x;y=SITZ.y+(b&&b.sitz||10);c=9}
   if(f.ab>0){k=1-.22*f.ab;g.globalAlpha=Math.max(0,Math.min(1,(1-f.ab)*2));if(f.ziel==='treppab')y-=30*f.ab}if(f.taumel)x+=Math.round(Math.sin(f.s/9)*3);
   if(b&&b.bild){var q=(b.k||1)*k;g.drawImage(b.bild,Math.min(c,(b.n||12)-1)*b.cw,f.row*b.ch,b.cw,b.ch,x-b.ax*q,y-b.ay*q,b.cw*q,b.ch*q)}
   else{g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-5,y-2,10,3);g.fillStyle='#6f8a86';g.fillRect(x-5,y-36,10,24);g.fillStyle='#b58a5e';g.fillRect(x-3,y-46,7,10);g.fillStyle='#7a5a3a';g.fillRect(x-4,y-12,3,11);g.fillRect(x+1,y-12,3,11)}      // bis der Bildstreifen da ist
   g.globalAlpha=1},
  tippen:function(){if(GAST&&GAST.f===f&&f.z==='sitzt')stuhl();else if(GAST&&GAST.f===f)gleich();else U.hinweis(name)}};return f}
function setze(f,x,y){f.x=Math.round(x);f.y=f.fy=Math.round(y)}
function schicke(f,von,nach,z,dann){var w=X.weg(von,nach);if(!w||w.length<2){dann();return}f.weg=w;f.i=0;f.d=0;f.z=z;f.ziel=nach;f.dann=dann;f.ab=0;setze(f,w[0].x,w[0].y)}
function takt(dt){if(!K)return;seitNah+=dt;if(LEUTE.length&&seitNah>.5&&root.L4LEUTE&&root.L4LEUTE.nahe){seitNah=0;root.L4LEUTE.nahe(LEUTE.map(function(f){return f.pid}))}
 for(var i=LEUTE.length-1;i>=0;i--){var f=LEUTE[i];if(f.z==='sitzt')continue;var a=f.weg[f.i],b=f.weg[f.i+1];
  if(!b){f.col=Math.floor((f.s+=20*dt)/4.2)&7;f.ab+=dt/.8;if(f.z==='kommt'||f.ab>=1){var dann=f.dann;f.dann=null;f.ab=0;if(dann)dann()}continue}
  var l=Math.hypot(b.x-a.x,b.y-a.y)||1,v=TEMPO*(f.taumel?.7:1)*dt;f.d+=v;f.s+=v;f.col=Math.floor(f.s/4.2)&7;if(b.x-a.x>2)f.row=0;else if(b.x-a.x<-2)f.row=1;
  if(f.d>=l){f.d=0;f.i++;setze(f,b.x,b.y)}else setze(f,a.x+(b.x-a.x)*f.d/l,a.y+(b.y-a.y)*f.d/l)}}
function hinein(pid,name){var f=figur(pid,name);LEUTE.push(f);K.figur(f);return f}
function hinaus(f){if(K)K.entferne(f.id);LEUTE=LEUTE.filter(function(q){return q!==f})}
// Klammer am Kopf, Armlehne und Riemen liegen über dem Sitzenden: dieselben Punkte noch einmal aus dem Hausbild
var GURT=[[352,349,20,12],[363,377,22,4],[380,381,6,10],[372,374,7,10]];
function gurt(an){if(!K)return;K.entferne('kh5-gurt');if(!an)return;var h=null;K.bilder().forEach(function(b){if(b.id==='kh-haus')h=b});if(!h||!h.img)return;
 K.bild({id:'kh5-gurt',x:350,y:348,w:38,h:46,fy:X.plaetze('shop').tuer.y+X.plaetze('shop').tuer.h+20,male:function(g){GURT.forEach(function(r){g.drawImage(h.img,r[0]-h.x,r[1]-h.y,r[2],r[3],r[0]-350,r[1]-348,r[2],r[3])})}})}
function sitzen(){var f=GAST&&GAST.f;if(!f||f.z==='sitzt')return;f.z='sitzt';f.row=0;f.weg=[];f.ab=0;var w=X.weg('tuer','stuhl');if(w)setze(f,SITZ.x,w[w.length-1].y);gurt(true);X.zahl('shop',function(){return GAST?1:0});stuhl()}
function gleich(){if(GAST&&GAST.f.z==='kommt')sitzen()}
function aufstehen(wohin,ausgang){var G=GAST;if(!G)return;GAST=null;gurt(false);if(!K)return;var f=G.f,s=t('blase/'+(ausgang||'raus'));f.taumel=ausgang==='fail';X.zahl('shop',function(){return GAST?1:0});
 if(f.z!=='sitzt'&&f.weg.length){hinaus(f);return}schicke(f,'stuhl',wohin,'geht',function(){hinaus(f)});if(K.zeige)K.zeige({x:SITZ.x+14,y:SITZ.y-34},s,{ms:4200});K.neuZeichnen()}

// ── Fenster über der Etage ──
function stil(){if(D.getElementById('kh5Stil'))return;var s=D.createElement('style');s.id='kh5Stil';s.textContent=
 '#ludus4 .kh5{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;background:var(--papier);color:var(--tinte);overflow:hidden}#ludus4 .kh5 .knopf{min-height:48px;min-width:48px;margin:0}'+
 '#ludus4 .kh5k{flex:none;display:flex;align-items:center;gap:8px;padding:4px 4px 4px 10px;border-bottom:3px solid var(--rand)}#ludus4 .kh5k div{flex:1;min-width:0}#ludus4 .kh5k b{display:block;font-size:20px;line-height:1.1}#ludus4 .kh5k span{display:block;color:var(--tinte2);font-size:16px;line-height:1.1}'+
 '#ludus4 .kh5b{flex:none;position:relative;width:100%;max-width:min(100%,64vh);margin:0 auto;aspect-ratio:220/140;background:#0d0907;overflow:hidden}#ludus4 .kh5b canvas{display:block;width:100%;height:100%;image-rendering:pixelated}'+
 '#ludus4 .kh5b i{position:absolute;transform:translate(-50%,-50%);font-style:normal;font-weight:bold;white-space:nowrap;line-height:1;text-shadow:2px 2px 0 #17201c;pointer-events:none}'+
 '#ludus4 .kh5r{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:6px 10px 10px}#ludus4 .kh5r p{margin:4px 0}#ludus4 .kh5u{flex:none;display:flex;flex-wrap:wrap;gap:6px;padding:6px 8px;border-top:3px solid var(--rand)}#ludus4 .kh5u:empty{display:none}#ludus4 .kh5u .knopf{flex:1 1 auto;padding:6px 10px;font-size:19px}'+
 '#ludus4 .kh5w{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:4px}#ludus4 .kh5w button,#ludus4 .kh5l button{min-height:48px;margin:0;padding:3px 8px;border:2px solid var(--papier2);background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;line-height:1.1}'+
 '#ludus4 .kh5w button[aria-pressed=true]{border-color:var(--rand);background:var(--rand);color:var(--papier)}#ludus4 .kh5w small{display:block;font-size:16px;color:var(--tinte2)}#ludus4 .kh5w b.lo{color:var(--blut)}#ludus4 .kh5w b.hi{color:var(--gut)}#ludus4 .kh5w [aria-pressed=true] small,#ludus4 .kh5w [aria-pressed=true] b{color:var(--papier)}'+
 '#ludus4 .kh5l{display:flex;flex-direction:column;gap:4px;margin-top:6px}#ludus4 .kh5l button{display:flex;justify-content:space-between;align-items:center;gap:8px}#ludus4 .kh5l button[aria-disabled=true]{opacity:.6}#ludus4 .kh5l small{font-size:16px;color:var(--tinte2);text-align:right}#ludus4 .kh5f{display:flex;flex-wrap:wrap;gap:6px;align-items:center}#ludus4 .kh5f .knopf{min-height:44px}#ludus4 .kh5f .knopf[aria-pressed=true]{background:var(--knopf-an)}'+
 '#ludus4 .kh5c{display:grid;grid-template-columns:auto 1fr;gap:6px 12px;margin:6px 0}#ludus4 .kh5c b{font-size:22px;white-space:nowrap}#ludus4 .kh5r .asw{display:flex;justify-content:space-between;gap:8px;border-bottom:1px dotted var(--papier2)}#ludus4 .kh5r .asst{border-top:1px dotted var(--rand)}#ludus4 .kh5r .asst summary{cursor:pointer;min-height:44px;padding:6px 0;box-sizing:border-box}#ludus4 .kh5r .asst summary small{display:block;font-size:16px;color:var(--tinte2)}#ludus4 .kh5r .assk{display:flex;flex-wrap:wrap;gap:6px}#ludus4 .kh5r .assk .knopf[aria-pressed=true]{background:var(--knopf-an)}#ludus4 .kh5r .ask>[data-as],#ludus4 .kh5r .l4zu{display:none}';D.head.appendChild(s)}
function fenster(){if(F&&F.isConnected)return F;var r=D.querySelector('#ludus4 .l4u');if(!r)return null;stil();F=D.createElement('div');F.className='kh5';F.setAttribute('role','dialog');F.setAttribute('aria-label',t('titel'));
 F.innerHTML='<div class="kh5k"><div><b></b><span></span></div><button class="knopf klein" aria-label="'+ESC(t('zu'))+'">×</button></div><div class="kh5b" hidden></div><div class="kh5r"></div><div class="kh5u"></div>';F.querySelector('.kh5k button').onclick=function(){zumachen()};
 r.appendChild(F);if(K&&K.karteZu)K.karteZu();if(K)K.ruhe(true);return F}
function weg(){filmAus();if(F&&F.parentNode)F.parentNode.removeChild(F);F=null;if(K)K.ruhe(false)}
// × : wer noch nicht behandelt ist, bleibt sitzen; nach dem Schlag geht er ins Bett
function zumachen(){var G=GAST,e=G&&G.erg;if(G&&G.laeuft)return;weg();if(e)aufstehen('treppab',e.ausgang)}
function seite(o){var f=fenster();if(!f)return null;f.dataset.seite=o.s;f.querySelector('.kh5k b').textContent=o.titel;f.querySelector('.kh5k span').textContent=o.unter||'';var b=f.querySelector('.kh5b');b.hidden=!o.bild;if(!o.bild)filmAus();var r=f.querySelector('.kh5r');r.innerHTML=o.html;r.scrollTop=o.roll||0;knoepfe(o.knoepfe);M.karten++;return r}
function knoepfe(L){var u=F&&F.querySelector('.kh5u');if(!u)return;u.innerHTML='';(L||[]).forEach(function(k){var b=D.createElement('button');b.type='button';b.className='knopf';b.textContent=k[0];b.onclick=k[1];u.appendChild(b)})}
function sagt(s){var p=F&&F.querySelector('[data-kh5=sagt]');if(p)p.innerHTML='<b>'+ESC(t('arzt'))+':</b> “'+ESC(s)+'”'}

// ── Liste: wer darf sich setzen ──
function lage(p){return p.bett&&p.bett.ruhe>0?'bed':p.u?'unknown':p.ruht||p.hp<50?'schwach':'bereit'}
function liste(meld,roll){var G=S()&&S().glad,P=G&&G.per||{},L=Object.keys(P).map(function(id){return{id:+id,p:P[id],l:lage(P[id])}}),alle=L.length,q=WAHL;
 if(q.nur)L=L.filter(function(e){return e.l==='bereit'||e.l==='schwach'});L.sort(function(a,b){var v=q.sort==='name'?0:q.sort==='hp'?b.p.hp-a.p.hp:(b.p.talent==null?-1:b.p.talent)-(a.p.talent==null?-1:a.p.talent);return v||String(a.p.name).localeCompare(String(b.p.name))||a.id-b.id});
 var h='<p>'+ESC(t('liste/frage'))+'</p><p class="schlecht" role="status" data-kh5="meld">'+ESC(meld||'')+'</p><div class="kh5f"><span class="leise">'+ESC(t('liste/sortieren'))+'</span>'+['talent','name','hp'].map(function(s){return'<button type="button" class="knopf klein" data-sort="'+s+'" aria-pressed="'+(q.sort===s)+'">'+ESC(t('liste/'+s))+'</button>'}).join('')+'<button type="button" class="knopf klein" data-nur aria-pressed="'+q.nur+'">'+ESC(t('liste/nur'))+'</button></div><div class="kh5l">'+
  (L.length?'':'<p class="leise">'+ESC(t(alle?'liste/keiner':'liste/leer'))+'</p>')+L.slice(0,q.n).map(function(e){var p=e.p,d=p.bett&&p.bett.ruhe|0,zu=e.l==='unknown'||e.l==='bed';return'<button type="button" data-pid="'+e.id+'"'+(zu?' aria-disabled="true"':'')+'><span><b>'+ESC(p.name)+'</b></span><small>'+ESC(t('liste/tal',{t:p.talent==null?'?':p.talent})+' · '+t('liste/gesund',{h:Math.round(p.hp)}))+'<br>'+ESC(GAST&&GAST.pid===e.id?t('liste/sitzt'):t('stand/'+(e.l==='bed'&&d===1?'bed1':e.l),{d:d}))+'</small></button>'}).join('')+
  (L.length>q.n?'<button type="button" data-mehr>'+ESC(t('liste/mehr',{n:Math.min(SEITE,L.length-q.n)}))+'</button>':'')+'</div>',r=seite({s:'liste',titel:t('titel'),unter:t('unter'),html:h,roll:roll});if(!r)return;
 [].forEach.call(r.querySelectorAll('[data-sort]'),function(b){b.onclick=function(){q.sort=b.dataset.sort;q.n=SEITE;liste()}});r.querySelector('[data-nur]').onclick=function(){q.nur=!q.nur;q.n=SEITE;liste()};var m=r.querySelector('[data-mehr]');if(m)m.onclick=function(){q.n+=SEITE;liste('',r.scrollTop)};
 [].forEach.call(r.querySelectorAll('[data-pid]'),function(b){b.onclick=function(){waehle(+b.dataset.pid)}})}
function meldung(s){var p=F&&F.querySelector('[data-kh5=meld]');if(p){p.textContent=s;F.querySelector('.kh5r').scrollTop=0}else liste(s)}
function grund(g,n){return t(TX.grund[g]?'grund/'+g:'grund/fehler',{n:vor(n)})}
var HOLT=0;
function waehle(pid){var p=per(pid);if(!p)return Promise.resolve(false);if(GAST&&GAST.pid===pid){if(GAST.f.z==='sitzt')stuhl();else weg();return Promise.resolve(true)}
 var l=lage(p),nr=++HOLT;if(l==='unknown'||l==='bed'){meldung(grund(l,p.name));return Promise.resolve(false)}meldung('…');
 return Promise.all([eingriff().then(function(E){return E.info({art:'stuhl',pid:pid})}),S().kern().glaDaten({person:pid})]).then(function(r){var I=r[0],g=r[1]&&r[1].g;if(nr!==HOLT||!K)return false;
   if(I.grund||!g){meldung(grund(I.grund||'gone',p.name));return false}
   if(GAST)aufstehen('tuer');var W=I.werte.slice().sort(function(a,b){return(a.soll==null?99:a.soll)-(b.soll==null?99:b.soll)})[0];
   GAST={pid:pid,name:p.name,I:I,g:g,key:W.key,von:W.key,aim:1,f:hinein(pid,p.name),erg:null,laeuft:false,satz:g.dokCross?t('wieder'):t('hallo',{n:vor(p.name)})};weg();schicke(GAST.f,'tuer','stuhl','kommt',sitzen);
   var P=X.plaetze('shop'),c=K.kamera();K.kamera({x:P.stuhl.x+20,y:380,z:Math.max(c.z,1.5)});X.karte(ID,'<p role="status">'+ESC(t('kommt',{n:vor(p.name)}))+'</p>',[[t('gleich'),gleich]]);bild1();return true})
  .catch(function(e){if(root.console)console.warn('KH5:',e);if(nr===HOLT&&F)meldung(grund(e&&e.message==='timeout'?'timeout':'fehler',p.name));return false})}
// Erstes Bild schon malen, während er noch geht: der Kern lädt 1.0 dabei
function bild1(){var G=GAST;anschluss().then(function(A){if(GAST!==G||G.kennt)return;return A.stuhlbild({id:G.pid,g:G.g,t:0,key:G.key,alt:ALTDOK},'',S().lf.V).then(function(r){G.kennt=true;if(GAST===G&&!G.vorab&&r.bild)G.vorab=r.bild;else if(r.bild)r.bild.close()})}).catch(function(e){if(root.console)console.warn('KH5:',e)})}
function anschluss(){return S().lf.anschluss()}

// ── Der Stuhl: Werte, Rückfrage, Schlag, Ergebnis ──
function werteHtml(G){return'<div class="kh5w">'+G.I.werte.map(function(w){var c=w.soll==null?'':w.soll<45?'lo':w.soll>=72?'hi':'';return'<button type="button" data-key="'+w.key+'" aria-pressed="'+(w.key===G.key)+'">'+ESC(wert(w.key))+'<small>'+ESC(t('jetzt'))+' '+zahl(w.ist)+' · '+ESC(t('grenze'))+' <b class="'+c+'">'+zahl(w.soll)+'</b></small></button>'}).join('')+'</div>'}
function stuhl(roll){var G=GAST;if(!G||!K)return;if(G.erg){ergebnis();return}var r=seite({s:'stuhl',bild:1,titel:G.name,unter:t('wahl'),roll:roll,html:'<p data-kh5="sagt" aria-live="polite"></p>'+werteHtml(G),knoepfe:[[t('los'),rueckfrage]].concat(root.AT3ASSESS&&root.AT3ASSESS.html?[[t('alleKurz'),alleWerte]]:[],[[t('raus'),function(){weg();aufstehen('tuer')}]])});if(!r)return;sagt(G.satz);buehne();
 [].forEach.call(r.querySelectorAll('[data-key]'),function(b){b.onclick=function(){if(b.dataset.key===G.key||G.laeuft)return;G.von=G.key;G.key=b.dataset.key;G.aim=0;G.satz=t('zielen',{s:wert(G.key),w:TX.wo[G.key]});G.satzT=0;[].forEach.call(r.querySelectorAll('[data-key]'),function(x){x.setAttribute('aria-pressed',x===b)});sagt(G.satz)}})}
function rueckfrage(){var G=GAST;if(!G||G.laeuft)return;var I=G.I,s=wert(G.key),art=I.chance.fail>=.0995?'neuling':I.chance.fail<=.065?'veteran':'mittel';
 seite({s:'frage',bild:1,titel:t('frage/titel',{s:s,n:vor(G.name)}),unter:G.name,html:'<div class="kh5c"><b class="gut">'+proz(I.chance.ok)+'</b><span>'+ESC(t('frage/ok',{s:s}))+' <span class="leise">'+ESC(t('frage/sinkt'))+'</span></span><b class="schlecht">'+proz(I.chance.fail)+'</b><span>'+ESC(t('frage/fail'))+' <span class="leise">'+ESC(t('frage/'+art))+'</span></span></div><p>'+ESC(t('frage/danach',{d:I.tage}))+'</p>',knoepfe:[[t('frage/ja'),schlag],[t('frage/nein'),function(){stuhl()}]]});buehne()}
function schlag(){var G=GAST;if(!G||G.laeuft||G.erg)return Promise.resolve(false);G.laeuft=true;G.alt=G.I.werte.filter(function(w){return w.key===G.key})[0];
 seite({s:'film',bild:1,titel:G.name,unter:wert(G.key),html:'<p data-kh5="sagt" aria-live="polite"></p>'});F.querySelector('.kh5k button').disabled=true;G.satz=t('holt');sagt(G.satz);buehne();
 return eingriff().then(function(E){return E.mache({art:'stuhl',pid:G.pid,wahl:G.key})}).then(function(r){if(!r.ok){G.laeuft=false;zuAn();if(GAST===G&&K&&F){weg();aufstehen('tuer');liste(grund(r.grund,G.name))}return false}
   G.erg=r;M.filme++;if(GAST!==G||!K)return true;G.von=G.key;G.aim=1;G.film={nr:++NR,ausgang:r.ausgang,variante:r.variante,u:0};G.satz=t('still');sagt(G.satz);knoepfe([[t('ueberspringen'),ergebnis]]);if(!B){filmAus();ergebnis()}return true})
  .catch(function(e){if(root.console)console.warn('KH5:',e);G.laeuft=false;zuAn();if(GAST===G&&K&&F){weg();aufstehen('tuer');liste(grund(e&&e.message==='timeout'?'timeout':'fehler',G.name))}return false})}
function zuAn(){var b=F&&F.querySelector('.kh5k button');if(b)b.disabled=false}
function getroffen(G){if(G.gehauen)return;G.gehauen=true;H.klopf();var v=G.erg.variante,a=G.erg.ausgang;G.satz=v==='skull'?t('danach/skull'):t('danach/'+a)+(TX.danach[v]?' '+t('danach/'+v):'');sagt(G.satz)}
function ergebnis(){var G=GAST;if(!G||!G.erg||!K)return;getroffen(G);G.laeuft=false;var e=G.erg,ok=e.ausgang!=='fail',n=vor(G.name),o={n:n,s:wert(G.key),d:e.tage,a:zahl(G.alt&&G.alt.soll)};if(G.film&&!G.hit)G.film.u=20;
 seite({s:'ergebnis',bild:1,titel:t('erg/'+(ok?'ok':'fail')+'.kopf'),unter:G.name,html:'<p>'+ESC(t('erg/'+(ok?'ok':'fail')+'.text',o))+'</p>'+(ok?'<p class="kh5q"><b>'+ESC(o.s)+'</b>: ? → <b>?</b></p>':'<p>'+ESC(t('erg/fail.neu'))+'</p>')+'<p class="leise">'+ESC(t('erg/bett',o))+'</p><p data-kh5="sagt"></p>',knoepfe:[[t('erg/naechster'),function(){var a=e.ausgang;weg();aufstehen('treppab',a);liste()}],[t('erg/fertig'),zumachen]]});zuAn();sagt(G.satz);buehne()}
// Übersicht aller Werte: dieselbe Karte wie im Assessment Center (KH2), hier im Fenster des Stuhls
function alleWerte(){var G=GAST,A=root.AT3ASSESS,s=S();if(!G||!A)return Promise.resolve(false);filmAus();seite({s:'werte',titel:G.name,unter:t('alle'),html:'<p class="leise">…</p>',knoepfe:[[t('zurueck'),function(){stuhl()}]]});
 return Promise.all([s.kandidat.laden(),anschluss(),A.zeile(G.pid,null)]).then(function(r){return r[1].karten({lot:[G.g],ohneBild:s.GS4},'',s.lf.V)}).then(function(x){var b=x.bilder&&x.bilder[0],p=per(G.pid);if(!F||F.dataset.seite!=='werte'||GAST!==G||!p){if(b&&b.close)b.close();return false}
   var r=F.querySelector('.kh5r');r.innerHTML=A.html(p,G.g,x.karten[0],G.pid);var c=r.querySelector('canvas');if(c&&s.GS4)s.gesicht(c,G.g,p.u,'untersuchung');else if(c&&b)c.getContext('2d').drawImage(b,0,0);if(b&&b.close)b.close();
   [].forEach.call(r.querySelectorAll('[data-sorte]'),function(k){k.onclick=function(){var v=k.getAttribute('aria-pressed')==='true'?'':k.dataset.sorte;s.kern().befehl('glaSorte',{pid:G.pid,sorte:v});[].forEach.call(r.querySelectorAll('[data-sorte]'),function(q){q.setAttribute('aria-pressed',q.dataset.sorte===v)})}});return true})
  .catch(function(e){if(root.console)console.warn('KH5:',e);if(F&&F.dataset.seite==='werte')F.querySelector('.kh5r').innerHTML='<p>'+ESC(t('grund/fehler'))+'</p>';return false})}

// ── Bühne: das Bild aus dem Kampfkern hinlegen, Geräusche englisch darüber ──
var B=null;
function buehne(){var b=F&&F.querySelector('.kh5b');if(!b||!GAST)return;if(B&&B.b===b&&B.G===GAST)return;filmAus();if(!B0||!B0.width)B0=U.leinwand(BW,BH);b.innerHTML='';b.appendChild(B0);B0.setAttribute('role','img');B0.setAttribute('aria-label',t('leinwand',{n:GAST.name}));var g=B0.getContext('2d');
 if(GAST.vorab){g.drawImage(GAST.vorab,0,0);GAST.vorab.close();GAST.vorab=null}else if(!GAST.bilder){g.fillStyle='#0d0907';g.fillRect(0,0,BW,BH)}
 var T=[];for(var i=0;i<6;i++){var e=D.createElement('i');e.hidden=true;b.appendChild(e);T.push(e)}B={b:b,G:GAST,T:T,z:root.performance.now(),uhr:0,sn:null,snT:5,w:b.clientWidth};GAST.zeit=GAST.zeit||0;lauf(B)}
var B0=null;
function filmAus(){if(!B)return;clearTimeout(B.uhr);B=null}
function lauf(Z){if(Z!==B)return;var G=Z.G,n=root.performance.now(),dt=Math.min(.2,(n-Z.z)/1000);Z.z=n;if(!Z.b.isConnected||GAST!==G)return filmAus();
 if(D.hidden||root.AT3Kampf&&root.AT3Kampf.offen){Z.uhr=setTimeout(function(){lauf(Z)},300);return}
 if(!G.film&&root.AT3Kampf&&root.AT3Kampf.dringend&&root.AT3Kampf.dringend()){Z.uhr=setTimeout(function(){lauf(Z)},60);return}      // Buchung, Kämpfe und Heilung zuerst
 G.zeit+=dt;G.aim=Math.min(1,G.aim+dt*1.6);if(G.film)G.film.u+=dt;else{Z.snT-=dt;if(Z.snT<=0&&Z.sn==null){Z.sn=46;Z.snT=10+Math.random()*10}if(Z.sn!=null){Z.sn-=dt*18;if(Z.sn<-10)Z.sn=null}
  G.satzT=(G.satzT||0)+dt;if(G.satzT>9&&!G.laeuft&&F&&F.dataset.seite==='stuhl'){G.satzT=0;G.satz=t('warten');sagt(G.satz)}}
 var w={id:G.pid,t:G.zeit,key:G.key,von:G.von,aim:G.aim,nurse:Z.sn,ruhig:!!(RUHIG&&RUHIG.matches),film:G.film||null,alt:ALTDOK};if(!G.kennt)w.g=G.g;
 anschluss().then(function(A){return A.stuhlbild(w,'',S().lf.V)}).then(function(r){if(Z!==B){if(r&&r.bild)r.bild.close();return}if(r.fehlt){if(w.g)throw new Error('kein Bild');G.kennt=false;Z.uhr=setTimeout(function(){lauf(Z)},0);return}
   G.kennt=true;G.bilder=(G.bilder||0)+1;var t0=root.performance.now(),i,L=r.laut||[];B0.getContext('2d').drawImage(r.bild,0,0);r.bild.close();
   for(i=0;i<Z.T.length;i++){var e=Z.T[i],l=L[i];if(!l){if(!e.hidden)e.hidden=true;continue}var s=TX.laut[l[0]]||'';if(e.textContent!==s)e.textContent=s;e.style.cssText='left:'+(l[1]/BW*100).toFixed(1)+'%;top:'+Math.max(6,l[2]/BH*100).toFixed(1)+'%;font-size:'+Math.max(12,Math.round(l[3]*Z.w/BW))+'px;color:'+l[4]+';opacity:'+l[5].toFixed(2);e.hidden=!s}
   var ms=root.performance.now()-t0;M.bilder++;M.kernMs+=r.ms;M.legeMs+=ms;M.legeMax=Math.max(M.legeMax,ms);
   if(r.hit&&!G.hit){G.hit=true;getroffen(G)}if(r.fertig&&F&&F.dataset.seite==='film')ergebnis();if(Z!==B)return;
   var d=root.performance.now()-n;Z.uhr=setTimeout(function(){lauf(Z)},Math.max((G.film&&!r.fertig?50:110)-d,G.film?4:d,4))})
  .catch(function(e){if(root.console)console.warn('KH5:',e);if(Z!==B)return;filmAus();if(G.erg&&F&&F.dataset.seite==='film')ergebnis()})}      // ohne Bild gilt trotzdem das gebuchte Ergebnis

// ── Anschluss ──
function vergiss(){filmAus();var G=GAST;if(G&&G.vorab){G.vorab.close();G.vorab=null}if(G&&G.kennt&&S()&&S().lf)anschluss().then(function(A){A.stuhlbild({id:G.pid,weg:1},'',S().lf.V).catch(function(){})},function(){});GAST=null;LEUTE=[];HOLT++;B0=null;if(F&&F.parentNode)F.parentNode.removeChild(F);F=null;K=null}
function etage(k){vergiss();K=k;WAHL.n=SEITE;seitNah=9;U.takt(takt)}
function geht(){return !!(S()&&S().glad&&S().kern&&S().kern()&&S().lf)}
root.addEventListener('ludus4u:tap',function(ev){var d=ev.detail||{};if(d.karte!=='krankenhaus'||d.id!==ID||!TX||!K||!geht())return;if(ev.preventDefault)ev.preventDefault();if(GAST&&GAST.f.z==='sitzt')stuhl();else if(GAST)gleich();else liste()});
root.addEventListener('ludus4u:zu',vergiss);root.addEventListener('kh:etage',function(e){if(e.detail&&e.detail.id!=='shop')vergiss()});
root.L4KHSTUHL={mess:M,liste:liste,waehle:waehle,gleich:gleich,schlag:schlag,texte:function(){return TX},gast:function(){return GAST},fenster:function(){return F},leute:function(){return LEUTE},
 bereit:root.fetch(BASIS+'../../sprache/kh-stuhl-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error('kh-stuhl-en.json '+r.status);return r.json()}).then(function(j){TX=j;X.anmelden('shop',etage)}).catch(function(e){if(root.console)console.warn('KH5:',e)})};
})(typeof self!=='undefined'?self:this);
