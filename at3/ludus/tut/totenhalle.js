// WAS DIE DATEI TUT: Halle der Toten, Schritt TH6 (TOTENHALLE_FAHRPLAN.md): das Intro beim ersten Betreten, erzählt von Grom Ironeye. self.L4THINTRO, hängt an L4U und L4TOTE.
// · Ablauf nach 1.0 hall.js (playGate, playEmpty, recruit/tutPlan, playVisit, guide, playFinale), neun Szenen: 1 an der Treppe, 2 die leere Halle, 3 der Freiwillige, 4 das erste Grab,
//   5 die Karte, 6 der Geist redet, 7 der feste Platz und die vernagelte Treppe, 8 die erste Münze, 9 Abschluss. Liegen beim ersten Betreten schon Tote da, entfallen 2 und 3 (s4alt).
// · Eigene kleine Bühne auf der echten Etage (L4SL10/L4TUT gibt es noch nicht): Takte mit Weg, Blick, Kamera, Satz und Bedingung; weiter, wenn gelesen (Tippen beschleunigt) und alle stehen.
//   Darsteller sind echte Figuren: Grom aus grom-schmied.png (wie schmiede.js), Freiwilliger und Trauernder als 1.0-Bildstreifen (Kampfkern-Auftrag ludusbild). Keine gemalten Menschen.
// · Der Freiwillige ist nie aus dem Kader: Befehl totenFreiwilliger an den Weltkern (totenbuch.js freiwilligerBefehl), genau einmal je Spielstand; er bekommt das nächste Grab,
//   Titel „The First Victim“ und die Inschrift aus 1.0. Wer überspringt, bevor er stirbt, bekommt ihn trotzdem eingetragen (Grom erledigt das ohne Publikum).
// · Speicher: Szene in AT3SPIELSTAND.untenLage('th-intro') = [['s', Szene, 0, 0]] (optional), 10 = fertig. Jede Szene setzt nach Neuladen oder Hinaufgehen von vorn an.
// · Überspringen geht immer (Knopf oben rechts), danach ist alles wie ohne Intro. Während des Intros fängt eine Deckschicht alle Berührungen ab (Tippen = Satz weiter).
// · Kosten: nur solange das Intro läuft, je Bild höchstens drei drawImage und eine Textblase im DOM; danach wird alles freigegeben.
// · SPR3a (SPRECHBLASEN_FAHRPLAN.md): die Sätze stehen als L4BLASE (../sprechblase.js) in der Deckschicht, der Geist flüstert; erster Tipp = ganzer Satz, zweiter = weiter. Alte Blase mit ?spr3a=0, ?spr=0.
// Texte sprache/tut-totenhalle-en.json. Notausschalter ?th6=0 (auch ?th=0). Werkzeug tools/th-intro.cjs, Test tests/at3-th6.cjs.
(function(root){
'use strict';
function pk7(u){var F=self.AT3FELDFIGUR;return F?F.pfad(u):u}/* PK7a (feldfigur.js): neue Köpfe und Körper */
var D=root.document,SU=root.location&&root.location.search||'';if(/[?&](th|th1|th6)=0\b/.test(SU))return;
var U=root.L4U,L4=root.L4;if(!U||!L4||!D)return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',AT3=BASIS+'../../';
var GC={CW:72,CH:84,AX:24,AY:70,LINKS:7,stand:0,walk:1,hammer:3},FERTIG=10,SPUR='th-intro';
var TX=null,GB=null,LB=null,LBL=null,A=null,MEM=0,TEST=null,P={mess:{szenen:[],fehler:'',getoetet:0}};
function T(){return TX}
function ESC(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fuell(s,d){return String(s).replace(/\{(\w+)\}/g,function(x,k){return d&&d[k]!=null?d[k]:x})}
function H(){return root.L4TOTE}
function spielKern(){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();return k&&k.leute&&k.befehl?k:null}

// ── Stand (Spielstand, optional) ──
function stufe(){if(TEST)return MEM;var S=root.AT3SPIELSTAND,l=S&&S.untenLage&&spielKern()?S.untenLage(SPUR):null;return l&&l[0]?l[0][1]|0:MEM}
function merke(n){MEM=n;var S=root.AT3SPIELSTAND;if(!TEST&&S&&S.untenLage&&spielKern())S.untenLage(SPUR,[['s',n,0,0]])}
function fertig(){return stufe()>=FERTIG}

// ── Totenbuch: Zahl der Toten und der Freiwillige (Spiel: Weltkern; Werkzeug: TEST) ──
function zahlHolen(){if(TEST)return Promise.resolve(TEST.zahl());var k=spielKern();if(!k)return Promise.resolve(H().zahl());return k.leute({frage:'toten',nr:0}).then(function(a){return a&&a.toten?a.toten.zahl|0:0})}
function saat(){var S=root.AT3SPIEL,w=S&&S.glad&&S.glad.wseed|0;return((w^0x7e57a11)>>>0)%2147483646+1}
function toeten(){P.mess.getoetet++;if(TEST)return Promise.resolve(TEST.toeten(saat()));var k=spielKern();if(!k)return Promise.resolve(false);var vor=-1;
 return zahlHolen().then(function(n){vor=n;k.befehl('totenFreiwilliger',saat());return new Promise(function(ok){var i=0;(function frag(){zahlHolen().then(function(m){if(m>vor||++i>40)ok(m>vor);else setTimeout(frag,250)},function(){if(++i>40)ok(false);else setTimeout(frag,250)})})()})})}
// Halle nachziehen: neuer Toter zieht ein (TH3 einzug), sonst fragt sie selbst alle 4 s
function nachziehen(){var h=H();if(TEST){h.abgleich();return Promise.resolve()}return h.holen(h.etage()).then(function(ok){if(ok)h.abgleich()})}
function ersterEintrag(){var q=H().geist(0);return q&&q.e||null}

// ── Laden: Texte, Grom-Bogen, Bildstreifen des Freiwilligen und des Trauernden ──
function json(u){return root.fetch(u+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(u+' '+r.status);return r.json()})}
function skript(u,glob){if(root[glob])return Promise.resolve(root[glob]);return new Promise(function(ok,no){var s=D.createElement('script');s.src=u+(V?'?v='+V:'');s.onload=function(){ok(root[glob])};s.onerror=function(){no(new Error(u))};D.head.appendChild(s)})}
function gromLaden(){if(GB)return Promise.resolve(GB);return new Promise(function(ok){var i=new root.Image();i.onload=function(){var c=L4._leinwand?L4._leinwand(i.width,i.height):D.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);GB=c;ok(c)};i.onerror=function(){ok(null)};i.src=pk7(BASIS+'../grom-schmied.png'+(V?'?v='+V:''))})}
var KAp=null;function anschluss(){if(KAp)return KAp;var S=root.AT3SPIEL,Af=S&&(S.anschluss||S.lf&&S.lf.anschluss);if(Af)return KAp=Af().then(function(k){return{k:k,b:''}});
 if(root.AT3Kampf)return KAp=Promise.resolve({k:root.AT3Kampf,b:AT3});return KAp=skript(AT3+'kampfanschluss.js','AT3Kampf').then(function(k){return{k:k,b:AT3}},function(e){KAp=null;throw e})}
function fanG(B){var g=B.freiwilliger((saat()*7+13)%2147483646+1);g.id='th-trauernder';g.age=52;g.fat=22;g.muscle=12;g.appearance.cloth='#4d3b52';g.appearance.hair='#8e8a80';g.appearance.beard=1;g.appearance.style=2;return g}
function streifenLaden(){if(LB)return Promise.resolve(LB);if(LBL)return LBL;
 return LBL=skript(AT3+'totenbuch.js','AT3TOTENBUCH').then(function(B){return anschluss().then(function(a){var k=a.k.starteKern(a.b,V);return k.bereit.then(function(){return new Promise(function(ok,no){var n=++a.k.nr;a.k.warte[n]={ok:ok,nein:no};
  k.w.postMessage({art:'ludusbild',nr:n,wunsch:{gs:[{id:'fw',g:B.freiwilliger(saat())},{id:'fan',g:fanG(B)}],schmal:1}})})})})}).then(function(r){LB=r&&r.bilder||[];LBL=null;return LB},function(e){LBL=null;P.mess.fehler='Bildstreifen: '+(e&&e.message||e);LB=[];return LB})}
function bereit(){return Promise.all([root.L4TON&&neuB()?root.L4TON.laden():0,TX?TX:json(AT3+'sprache/tut-totenhalle-en.json').then(function(t){TX=t}),gromLaden(),streifenLaden()])}

// ── Darsteller ──
function darsteller(id,art,x,y,dir){var K=U.instanz(),s={id:id,art:art,x:x,y:y,dir:dir||1,weg:[],tempo:44,lauf:0,anim:'',at:0,sicht:true};
 s.f=U.figur({id:'thi-'+id,name:'',bild:null,x:x,fy:y});if(!s.f)return null;s.f.bw=44;s.f.bh=96;s.f.tippen=function(){};
 s.f.male=function(g){if(!s.sicht)return;var X=Math.round(s.x),Y=Math.round(s.y);
  if(s.art==='grom'){if(!GB){g.fillStyle='#3b2a1a';g.fillRect(X-7,Y-52,14,52);return}var z=s.anim==='hammer'?GC.hammer:s.weg.length?GC.walk:GC.stand,i=s.anim==='hammer'?Math.min(7,Math.floor(s.at/1.2*8)):s.weg.length?Math.floor(s.lauf/7)%8:0,li=s.dir<0;
   var gz=(z+(li?GC.LINKS:0))*GC.CH;if(li){g.save();g.translate(X,0);g.scale(-1,1);g.drawImage(GB,i*GC.CW,gz,GC.CW,GC.CH,-GC.AX,Y-GC.AY,GC.CW,GC.CH);g.restore()}else g.drawImage(GB,i*GC.CW,gz,GC.CW,GC.CH,X-GC.AX,Y-GC.AY,GC.CW,GC.CH);return}
  var b=LB&&LB[s.art==='fw'?0:1];if(!b||!b.bild){g.fillStyle='#5e5648';g.fillRect(X-6,Y-46,12,46);return}var k=b.k||1,col=s.weg.length?Math.floor(s.lauf/6)%8:s.anim==='schauen'?10+(Math.floor(s.at*1.4)&1):8,row=s.dir<0?1:0;
  g.drawImage(b.bild,col*b.cw,row*b.ch,b.cw,b.ch,X-b.ax*k,Y-b.ay*k,b.cw*k,b.ch*k)};
 lage(s);return s}
function lage(s){var f=s.f;if(!f)return;f.x=Math.round(s.x);f.y=f.fy=Math.round(s.y);f.aus=!s.sicht}
function kopfY(s){return s.y-(s.art==='grom'?66:60)}
function geh(s,pkt,tempo){s.weg=pkt.map(function(p){return[p[0],p[1]]});s.tempo=tempo||44}
function bewege(s,dt){if(!s.weg.length)return false;var z=s.weg[0],dx=z[0]-s.x,dy=z[1]-s.y,d=Math.hypot(dx,dy),st=s.tempo*dt;if(Math.abs(dx)>.5)s.dir=dx>0?1:-1;
 if(d<=st){s.x=z[0];s.y=z[1];s.weg.shift()}else{s.x+=dx/d*st;s.y+=dy/d*st}s.lauf+=Math.min(st,d);lage(s);return true}

// ── Deckschicht, Blase, Knopf, Blende ──
var DECK=null,BL=null,BLENDE=null,SB=null,SPR=!/[?&]spr(3a)?=0(?![0-9])/.test(SU);
function neuB(){return SPR&&!!root.L4BLASE}
function stil(){if(D.getElementById('thi-stil'))return;var s=D.createElement('style');s.id='thi-stil';s.textContent=
 '.thi-deck{position:absolute;inset:0;z-index:6;touch-action:none;cursor:pointer}'+
 '#ludus4 .knopf.klein.thi-skip{position:absolute;top:6px;right:6px;z-index:8;min-height:44px;min-width:72px;pointer-events:auto}'+
 '.thi-tipp{position:absolute;left:0;right:0;bottom:6px;text-align:center;font:9px "AT3 Text",monospace;color:#d9c9a2;text-shadow:0 1px 0 #000;opacity:.75;pointer-events:none}'+
 '.thi-blase{position:absolute;max-width:230px;min-width:60px;padding:5px 8px 6px;background:#e9dcb8;color:#2a1c10;border:2px solid #3b2714;font:10px/1.35 "AT3 Text",monospace;transform:translate(-50%,-100%);pointer-events:none;box-shadow:2px 2px 0 rgba(0,0,0,.35)}'+
 '.thi-blase b{display:block;font-size:9px;color:#6d2a14;margin-bottom:1px}'+
 '.thi-blase:after{content:"";position:absolute;left:var(--z,50%);bottom:-8px;margin-left:-5px;border:5px solid transparent;border-top-color:#3b2714}'+
 '.thi-blase.oben{transform:translate(-50%,0)}.thi-blase.oben:after{display:none}'+
 '.thi-blase.geist{background:#d5e4f4;border-color:#20354f;color:#14233a}.thi-blase.geist b{color:#20354f}.thi-blase.geist:after{border-top-color:#20354f}'+
 '.thi-blende{position:absolute;inset:0;z-index:7;background:#000;opacity:0;pointer-events:none;transition:opacity .45s;display:flex;align-items:center;justify-content:center;font:14px "AT3 Text",monospace;color:#c9b48a;letter-spacing:2px}'+
 '.thi-blende.rot{background:#6a0b06;transition:opacity .08s}'+
 '#ludus4 .l4karte.thi-sperr{pointer-events:none!important}#ludus4 .l4karte.thi-sperr .thRede{display:none!important}.thi-hl{outline:2px solid #e0b347;outline-offset:1px;background:rgba(224,179,71,.18)}';D.head.appendChild(s)}
function feld(){var u=D.querySelector('#ludus4 .l4u .l4u-feld')||D.querySelector('.l4u .l4u-feld');return u}
function deckAn(){var fe=feld();if(!fe)return false;stil();if(root.getComputedStyle&&root.getComputedStyle(fe).position==='static')fe.style.position='relative';
 DECK=D.createElement('div');DECK.className='thi-deck';DECK.setAttribute('role','dialog');DECK.setAttribute('aria-label',T().titel);
 DECK.innerHTML='<button type="button" class="knopf klein thi-skip">'+ESC(T().skip)+'</button><div class="thi-tipp">'+ESC(T().tippen)+'</div>';
 BL=D.createElement('div');BL.className='thi-blase';BL.hidden=true;BL.setAttribute('aria-live','polite');DECK.appendChild(BL);BLENDE=D.createElement('div');BLENDE.className='thi-blende';DECK.appendChild(BLENDE);
 var halt=function(e){e.stopPropagation();e.preventDefault()};['pointerdown','pointermove','pointerup','touchstart','touchmove','wheel','mousedown','mouseup'].forEach(function(n){DECK.addEventListener(n,function(e){if(e.target.closest&&e.target.closest('.thi-skip'))return;halt(e)},{passive:false})});
 DECK.addEventListener('click',function(e){halt(e);if(e.target.closest&&e.target.closest('.thi-skip')){ueberspringen();return}if(A&&A.zeile&&A.gezeigt>.35&&!(SB&&SB.fertig()))A.gelesen=true});
 fe.appendChild(DECK);return true}
function deckAb(){if(SB){SB.zu();SB=null}if(DECK&&DECK.parentNode)DECK.parentNode.removeChild(DECK);DECK=BL=BLENDE=null;var k=kartEl();if(k)k.classList.remove('thi-sperr');hlWeg()}
function kartEl(){return D.querySelector('#ludus4 .l4u .l4karte')}
// Neue Blase: über dem Kopf, neben Skip; mit offener Karte unten, liegt dort gerade die erklärte Zeile, dann über den gesperrten Knöpfen; ohne Zipfel (Grom steht hinter der Karte)
function nebenKarte(o){var y=o.ch-o.h-26,fe=feld(),t=fe?fe.getBoundingClientRect().top:0;return HL.some(function(n){var b=n.getBoundingClientRect();return b.bottom-t>y-4&&b.top-t<y+o.h+4})?Math.min(o.ch-o.h-8,ueberKnoepfen()):y}
function rede(){var z=A.zeile,K=U.instanz();if(!BL.hidden)BL.hidden=true;if(!z||!K){if(SB){SB.zu();SB=null;A.sbk=''}return}var k=z.wer+'|'+z.text;if(A.sbk===k&&SB)return;if(SB)SB.zu();A.sbk=k;var g=z.wer==='geist',s=A.ak[z.wer],ton=g?'fluester':undefined;
 A.lese=root.L4BLASE.mass(z.text,{name:z.name,ton:ton,cw:K.kamera().cw}).dauer/1000;
 SB=root.L4BLASE.sag(function(){if(g){var q=H().geist(z.nr||0),p=H().stelle(z.nr||0);return{x:p.x+8,y:q&&q.l&&q.l.rect?q.l.rect.y+4:p.y-68}}return s?{x:s.x,y:kopfY(s)}:{x:0,y:0}},z.text,{wo:K,host:DECK,vor:BL,name:z.name,ton:ton,ms:0,fest:true,toenung:A.karteOffen?'rgba(16,10,8,.93)':'',
  platz:function(o){if(!A||!DECK)return null;var x=Math.max(8+o.rand,Math.min(o.cw-o.w-8-o.rand,o.x-o.w/2));if(A.karteOffen)return{x:(o.cw-o.w)/2,y:nebenKarte(o),ohne:true};
   var y=o.y-o.h-26-o.rand,eng=o.cw-86-o.w-o.rand;if(y<54+o.rand){if(eng>=6){x=Math.min(x,eng);y=Math.max(8+o.rand,y)}else y=54+o.rand}return{x:x,y:y,ohne:!g&&!s}}})}
function blase(){if(!BL||!A)return;if(neuB()){rede();return}var z=A.zeile;if(!z){if(!BL.hidden)BL.hidden=true;return}var K=U.instanz();if(!K)return;var c=K.kamera(),wer=z.wer,s=A.ak[wer],x,y,oben=!!A.karteOffen;
 if(wer==='geist'){var q=H().geist(z.nr||0),p=H().stelle(z.nr||0);x=p.x+8;y=p.y-74;if(q&&q.l&&q.l.rect)y=q.l.rect.y-2}else if(s){x=s.x;y=kopfY(s)}else{x=c.x;y=c.y;oben=true}
 var sx=(x-c.x)*c.z+c.cw/2,sy=(y-c.y)*c.z+c.ch/2,key=wer+'|'+z.text;if(BL._k!==key){BL._k=key;BL.innerHTML='<b>'+ESC(z.name)+'</b>'+ESC(z.text);BL.className='thi-blase'+(wer==='geist'?' geist':'')}
 if(oben){BL.classList.add('oben');BL.style.left=(c.cw/2)+'px';BL.style.top=A.karteOffen?ueberKnoepfen()+'px':'8px'}else{BL.classList.remove('oben');var w=Math.min(230,BL.offsetWidth||200),l=Math.max(w/2+4,Math.min(c.cw-w/2-4,sx));BL.style.left=Math.round(l)+'px';BL.style.top=Math.round(Math.max(BL.offsetHeight+4,sy-4))+'px';BL.style.setProperty('--z',Math.round(Math.max(10,Math.min(w-10,sx-l+w/2)))+'px')}
 BL.hidden=false}
// Mit offener Karte steht Grom über den (gesperrten) Knöpfen, damit keine erklärte Zeile verdeckt wird
function ueberKnoepfen(){var k=kartEl(),kn=k&&k.querySelector('.thKnoepfe'),fe=feld();if(!kn||!fe)return 8;var a=kn.getBoundingClientRect(),b=fe.getBoundingClientRect();return Math.max(8,Math.round(a.top-b.top))}
function blende(an,rot,text){if(!BLENDE)return;BLENDE.classList.toggle('rot',!!rot);BLENDE.textContent=text||'';BLENDE.style.opacity=an?(rot?'.75':'1'):'0'}
var HL=[];function hlWeg(){HL.forEach(function(n){n.classList.remove('thi-hl')});HL=[]}
function hl(was){hlWeg();var k=kartEl();if(k&&!k.classList.contains('thKarte'))k=null;if(!k)return;var L=[];
 if(was==='name')L=[k.querySelector('.thKopf b')];else if(was==='stein')L=[k.querySelector('.thKopf .leise'),k.querySelector('.thKopf .l4schild')];else{var lab=werteName(was);Array.prototype.forEach.call(k.querySelectorAll('.thWerte span'),function(sp){if(lab.indexOf(sp.textContent)>=0){L.push(sp);if(sp.nextElementSibling)L.push(sp.nextElementSibling)}})}
 L.forEach(function(n){if(n){n.classList.add('thi-hl');HL.push(n)}});if(HL[0]&&HL[0].scrollIntoView)try{HL[0].scrollIntoView({block:'nearest'})}catch(e){}}
var WN=null;function werteName(was){if(!WN){WN={kw:['Power at death','Best power'],z:['Fights','Wins','Kills'],u:['Cause of death'],m:['Killed by','With']}}return WN[was]||[]}
// Wert aus der Karte lesen (was die Karte zeigt, sagt auch Grom)
function wert(lab){var k=kartEl(),r='';if(!k||!k.classList.contains('thKarte'))return r;Array.prototype.forEach.call(k.querySelectorAll('.thWerte span'),function(sp){if(sp.textContent===lab&&sp.nextElementSibling)r=sp.nextElementSibling.textContent});return r}

// ── Kamera ──
function kamZiel(x,y,z,sek){var K=U.instanz();if(!K)return;var c=K.kamera();A.kam={x0:c.x,y0:c.y,z0:c.z,x1:x,y1:y,z1:z||c.z,t:0,d:sek==null?.9:sek};if(!A.kam.d){K.kamera({x:x,y:y,z:A.kam.z1});A.kam=null}}
function zoomNah(){var K=U.instanz(),c=K.kamera();return Math.max(c.zmin,Math.min(c.zmax,c.cw/300,2.4))}

// ── Ablauf ──
var STAIRS=[200,216],LANE=[[200,288],[456,284],[536,286],[586,286]],VOR=[598,206],NEBEN=[642,212],FANP=[556,212];
function TS(){return T().s3}
function z(wer,text,o){var n=wer==='g'?T().grom:wer==='geist'?(o&&o.name||''):wer==='v'?(A.namen.v||''):T().fan;return Object.assign({wer:wer,text:text,name:n},o||{})}
function szene(n){var e=ersterEintrag(),fw=!!(e&&e.fw),T0=T(),S=TS(),L=[];A.szene=n;merke(n);P.mess.szenen.push(n);
 var gr=function(o){return{zeile:z('g',o)}};
 if(n===1){var r=H().rect('stairs');L=[{tu:function(){kamZiel(STAIRS[0]+40,STAIRS[1]-50,zoomNah(),0)},blick:{g:1},dauer:.6},{zeile:z('g',T0.s1[0])},{zeile:z('g',T0.s1[1])},{tu:function(){kamZiel(176,150,null,.7)},blick:{g:-1},zeile:z('g',T0.s1[2])},{tu:function(){kamZiel(STAIRS[0]+40,STAIRS[1]-50,null,.6)},blick:{g:1},dauer:.4}]}
 else if(n===2){var k1=H().stelle(0);L=[{zu:{g:[[STAIRS[0],288]].concat(LANE,[VOR])},tu:function(){kamFolge('g')},tempo:58},{blick:{g:-1},dauer:.9},{blick:{g:1},dauer:.9},{zeile:z('g',T0.s2[0])},{zeile:z('g',T0.s2[1]),blick:{g:-1}},
  {zeile:z('g',T0.s2[2]),blick:{g:1}},{tu:function(){kamZiel(k1.x+20,k1.y+30,null,.8)},zeile:z('g',T0.s2[3]),blick:{g:-1}},{zeile:z('g',T0.s2[4]),blick:{g:1}}]}
 else if(n===3){L=[{zu:{g:[LANE[3],LANE[2],LANE[1],LANE[0],[STAIRS[0],288],[168,180],[168,150]]},tu:function(){kamFolge('g')},tempo:70},{tu:function(){sicht('g',false);kamZiel(176,180,null,.6)},dauer:1.6},
  {tu:function(){var v=A.ak.v;v.x=168;v.y=150;v.sicht=true;lage(v);A.ak.g.x=168;A.ak.g.y=140;sicht('g',true);geh(A.ak.v,[[168,190],[STAIRS[0],288]].concat(LANE,[VOR]),40);geh(A.ak.g,[[168,180],[STAIRS[0]-14,288]].concat(LANE.map(function(p){return[p[0]-28,p[1]+4]}),[[620,292],NEBEN]),40);kamFolge('v')},warte:function(){return !A.ak.v.weg.length&&!A.ak.g.weg.length}},
  {blick:{v:-1,g:-1},zeile:z('g',S.hin)},{blick:{v:1},zeile:z('g',S.frage)},{zeile:z('v',fuell(S.name,{name:A.namen.v}))},{zeile:z('g',fuell(S.gut,{first:A.namen.v.split(' ')[0]}))},{zeile:z('g',S.leid)},{zeile:z('v',S.was)},
  {zeile:z('g',S.akte)},{zeile:z('v',S.zittern),tu:function(){A.ak.v.anim='schauen';A.ak.v.at=0}},{tu:schlag,warte:function(){return A.tot},dauer:.2},{zeile:z('g',S.fertig),blick:{g:-1},dauer:.4,warte:function(){return !!ersterEintrag()},max:8}]}
 else if(n===4){var p=H().stelle(0),alt=!fw&&e;L=[{tu:function(){stellen(NEBEN,1);kamZiel(p.x+18,p.y+10,zoomNah(),.9);H().dreh(0,1)},dauer:.5}].concat((alt?T0.s4alt:T0.s4).map(function(s){return{zeile:z('g',fuell(s,{name:e?e.n:''})),blick:{g:-1}}}))}
 else if(n===5)L=karte(e,fw);
 else if(n===6)L=[{tu:function(){stellen(NEBEN,1);var p=H().stelle(0);kamZiel(p.x+18,p.y+10,zoomNah(),.5);H().dreh(0,1)},dauer:.3},{zeile:z('geist',T0.s6.geist,{nr:0,name:e?e.n:''})},{zeile:z('g',T0.s6.grom),blick:{g:-1}}];
 else if(n===7){var h=H(),nr=h.zahl(),pl=h.platz(nr),dn=h.rect('down'),res=pl.etage===h.etage()&&pl.kammer<h.stand().auf?h.stelle(nr):null;L=[];
  if(res)L.push({tu:function(){kamZiel(res.x,res.y+10,null,1)},dauer:.9});L.push({zeile:z('g',T0.s7[0]),blick:{g:1}});L.push({tu:function(){kamZiel(dn.x+dn.w/2,dn.y+120,null,1.2)},dauer:1.2,zeile:z('g',T0.s7[1])});L.push({zeile:z('g',T0.s7[2])})}
 else if(n===8){var p8=H().stelle(0),f=A.ak.f;L=[{tu:function(){stellen(NEBEN,-1);kamZiel(p8.x-30,p8.y+40,zoomNah()*.85,.9);f.x=168;f.y=150;f.sicht=true;lage(f);geh(f,[[168,190],[STAIRS[0],288]].concat(LANE,[FANP]),46)},warte:function(){return !f.weg.length}},
  {blick:{f:1},dauer:.5},{tu:muenze,dauer:1.1},{zeile:z('f',fw||!e?T0.s8.fan:fuell(T0.s8.fanAlt,{first:e.n.split(' ')[0]})),blick:{f:-1}},{tu:function(){geh(f,[LANE[3],LANE[2],LANE[1],LANE[0],[STAIRS[0],288],[168,180],[168,150]],52)},dauer:1.2,frei:true},
  {tu:function(){geh(A.ak.g,[[p8.x+2,FANP[1]-2]],38)},warte:function(){return !A.ak.g.weg.length},frei:true},{tu:function(){A.muenze=0;if(A.ml)U.instanz().entferne('thi-muenze');A.ml=null},dauer:.5,blick:{g:1}},{zeile:z('g',T0.s8.grom1),blick:{g:-1}},{zeile:z('g',T0.s8.grom2),tu:function(){if(!f.weg.length)f.sicht=false;lage(f)}}]}
 else if(n===9){var p9=H().stelle(0);L=[{tu:function(){A.ak.f.weg=[];A.ak.f.sicht=false;lage(A.ak.f);stellen(NEBEN,1);kamZiel(p9.x+20,p9.y+20,zoomNah(),.8)},dauer:.4}].concat(T0.s9.map(function(s,i){return{zeile:z('g',s),blick:{g:i===2||i===3?-1:1},dauer:i===3?.8:0}}))
  .concat([{tu:function(){geh(A.ak.g,[[620,292]].concat(LANE.slice().reverse(),[[STAIRS[0],288],[168,180],[168,150]]),62);kamFolge('g')},dauer:1.4}])}
 A.beats=L;A.bi=-1;weiter()}
function karte(e,fw){var T5=T().s5,L=[],kw=function(){return wert('Power at death')},kw2=function(){return wert('Best power')};
 L.push({tu:function(){stellen(NEBEN,1);A.karteOffen=H().karteZeigen(0);var k=kartEl();if(k)k.classList.add('thi-sperr')},zeile:z('g',T5.auf),dauer:.3});
 L.push({tu:function(){hl('name')},zeile:z('g',T5.name)});
 L.push({tu:function(){hl('kw')},zeile:function(){var a=kw(),b=kw2();return z('g',fuell(fw?T5.kw:a===b?T5.kwGleich:T5.kwAb,{kw:a,kw2:b}))}});
 L.push({tu:function(){hl('z')},zeile:function(){var f=+wert('Fights')||0,k=+wert('Kills')||0,w=+wert('Wins')||0;return z('g',fuell(!f&&!w&&!k?T5['null']:k?T5.kills:T5.keineKills,{f:f,k:k}))}});
 L.push({tu:function(){hl('u')},zeile:function(){return z('g',fuell(fw?T5.u:T5.uAlt,{u:wert('Cause of death')}))}});
 if(fw){L.push({tu:function(){hl('m')},zeile:z('g',T5.m)});L.push({zeile:z('g',T5.mWir)});L.push({zeile:z('g',T5.mVerleumdung)})}
 else L.push({tu:function(){hl('m')},zeile:function(){var m=wert('Killed by');return z('g',m?fuell(T5.mAlt,{m:m}):T5.mNiemand)}});
 L.push({tu:function(){hl('stein')},zeile:z('g',T5.stein)});L.push({zeile:function(){return z('g',fw?T5.steinFw:(e&&e.st>=4)?T5.steinGut:T5.steinBillig)}});
 L.push({tu:function(){hlWeg();var K=U.instanz(),k=kartEl();if(k)k.classList.remove('thi-sperr');if(K)K.karteZu();A.karteOffen=false},dauer:.3});return L}
function sicht(w,an){var s=A.ak[w];if(s){s.sicht=an;lage(s)}}
function stellen(p,dir){var g=A.ak.g;if(!g)return;if(Math.hypot(g.x-p[0],g.y-p[1])>4&&!g.weg.length){g.x=p[0];g.y=p[1]}if(dir)g.dir=dir;g.sicht=true;lage(g)}
function kamFolge(w){A.folge=w}
// Grom holt aus, rot, schwarz, „Shhk.“; im Dunkeln stirbt der Freiwillige im Weltkern und zieht ins Grab
function schlag(){var g=A.ak.g,v=A.ak.v;A.tot=false;g.anim='hammer';g.at=0;g.dir=-1;setTimeout(function(){if(!A)return;blende(true,true)},520);
 setTimeout(function(){if(!A)return;blende(true,false,TS().laut);v.sicht=false;lage(v);blut();var t0=Date.now();toeten().then(function(){return nachziehen()}).then(function(){setTimeout(function(){if(!A)return;g.anim='';blende(false);A.tot=true},Math.max(0,1300-(Date.now()-t0)))},function(e){P.mess.fehler='Freiwilliger: '+(e&&e.message||e);if(A){g.anim='';blende(false);A.tot=true}})},760)}
function blut(){var K=U.instanz(),x=VOR[0],y=VOR[1],P0=[];for(var i=0;i<46;i++){var a=i*2.4,r=3+(i*37%17);P0.push([Math.round(x+Math.cos(a)*r*1.4),Math.round(y+Math.sin(a)*r*.5),1+(i%3)])}
 K.leben({id:'thi-blut',rect:{x:x-34,y:y-14,w:70,h:28},fps:1,ebene:'hinten',male:function(g){g.fillStyle='#5a0d08';g.fillRect(x-14,y-3,30,6);g.fillRect(x-10,y-5,20,10);P0.forEach(function(p,i){g.fillStyle=i%4?'#6e120b':'#8c1a10';g.fillRect(p[0],p[1],p[2],p[2])})}});A.blut=true}
function muenze(){var f=A.ak.f,p=H().stelle(0),K=U.instanz(),x0=f.x+6,y0=f.y-30,x1=p.x+2,y1=FANP[1]-4;A.muenze=0.001;
 A.ml=K.leben({id:'thi-muenze',rect:{x:Math.min(x0,x1)-6,y:y0-30,w:Math.abs(x1-x0)+14,h:y1-y0+36},fps:30,ebene:'sortiert',fy:y1+1,male:function(g){if(!A||!A.muenze)return;var u=Math.min(1,A.muenze/.7),x=Math.round(x0+(x1-x0)*u),y=Math.round(y0+(y1-y0)*u-28*Math.sin(u*Math.PI));
  g.fillStyle='#5c4310';g.fillRect(x-2,y-1,5,3);g.fillStyle='#e0b347';g.fillRect(x-1,y-1,3,2);if(u>=1&&(Math.floor(A.t*3)&1)){g.fillStyle='#fff3c0';g.fillRect(x,y-1,1,1)}}})}
function weiter(){A.bi++;A.bt=0;A.gezeigt=0;A.gelesen=false;var b=A.beats[A.bi];if(!b){naechste();return}if(b.tu)b.tu();A.zeile=typeof b.zeile==='function'?b.zeile():b.zeile||null;
 if(b.blick)Object.keys(b.blick).forEach(function(k){var s=A.ak[k];if(s&&!s.weg.length){s.dir=b.blick[k];lage(s)}});
 if(b.zu)Object.keys(b.zu).forEach(function(k){geh(A.ak[k],b.zu[k],b.tempo)});
 if(A.zeile){var S=root.AT3SPIEL;if(S&&S.sprich&&A.zeile.wer!=='geist')try{S.sprich(A.zeile.text)}catch(e){}}blase()}
function naechste(){var n=A.szene;if(n===1){zahlHolen().then(function(m){if(!A)return;szene(m||ersterEintrag()?4:2)});return}
 if(n===2)return szene(3);if(n>=9){ende(true);return}szene(n+1)}
function brauche(t){return Math.max(2.2,1+t.length*.062,neuB()&&A.lese||0)}
function takt(dt){if(!A)return;var K=U.instanz();if(!K||U.offen()!=='totenhalle'){abbruch();return}A.t+=dt;A.bt+=dt;var b=A.beats[A.bi],lauf=false;
 Object.keys(A.ak).forEach(function(k){var s=A.ak[k];if(bewege(s,dt))lauf=true;if(s.anim){s.at+=dt;if(s.anim==='hammer'&&s.at>1.25)s.anim=''}});
 if(A.kam){var q=A.kam;q.t+=dt/q.d;var u=Math.min(1,q.t),w=u*u*(3-2*u);K.kamera({x:q.x0+(q.x1-q.x0)*w,y:q.y0+(q.y1-q.y0)*w,z:q.z0+(q.z1-q.z0)*w});if(u>=1)A.kam=null}
 else if(A.folge){var s=A.ak[A.folge];if(s&&s.weg.length){var c=K.kamera();K.kamera({x:c.x+(s.x-c.x)*Math.min(1,dt*3),y:c.y+(s.y-40-c.y)*Math.min(1,dt*3)})}else A.folge=null}
 if(A.muenze)A.muenze+=dt;K.neuZeichnen();blase();if(!b)return;
 if(A.zeile)A.gezeigt+=dt;var gelesen=!A.zeile||A.gelesen||A.gezeigt>=brauche(A.zeile.text),steht=!lauf||b.warte||b.frei;
 if(gelesen&&steht&&A.bt>=(b.dauer||0)&&(!b.warte||b.warte()||A.bt>(b.max||30))&&!(b.zu&&lauf))weiter()}
function figurenAn(){A.ak={g:darsteller('g','grom',STAIRS[0],STAIRS[1],1),v:darsteller('v','fw',-999,-999,1),f:darsteller('f','fan',-999,-999,1)};A.ak.v.sicht=false;A.ak.f.sicht=false;lage(A.ak.v);lage(A.ak.f)}
// Bilder freigeben: Grom-Bogen und Bildstreifen werden beim nächsten Intro neu geholt
function frei(){if(GB){GB.width=GB.height=0;GB=null}(LB||[]).forEach(function(b){if(b&&b.bild&&b.bild.close)try{b.bild.close()}catch(e){}});LB=null}
function figurenAb(){var K=U.instanz();if(!K||!A)return;['g','v','f'].forEach(function(k){K.entferne('thi-'+k)});['thi-muenze','thi-blut'].forEach(function(i){K.entferne(i)});K.neuZeichnen()}
function start(n){if(A||!TX)return false;if(!deckAn())return false;A={szene:0,beats:[],bi:-1,t:0,bt:0,zeile:null,gezeigt:0,gelesen:false,kam:null,folge:null,ak:{},namen:{v:''},tot:false,muenze:0};
 A.namen.v=root.AT3TOTENBUCH?root.AT3TOTENBUCH.freiwilliger(saat()).name:'';figurenAn();U.takt(takt);szene(n);return true}
// Ende: fertig merken, alles freigeben, die Halle gehört wieder dem Spieler
function ende(ganz){if(!A)return;merke(FERTIG);figurenAb();deckAb();A=null;frei();var K=U.instanz();if(K)K.karteZu();if(ganz&&U.hinweis&&TX)U.hinweis(TX.ende);try{root.dispatchEvent(new root.CustomEvent('at3:thIntro',{detail:{fertig:true}}))}catch(e){}}
// Abbruch (hinauf, Karte zu): die Szene beginnt beim nächsten Besuch von vorn
function abbruch(){if(!A)return;var tot=A.szene===3&&A.tot;deckAb();A=null;frei();if(tot)merke(4)}
// Überspringen: steht noch kein Toter in der Halle und lebt der Freiwillige noch, trägt Grom ihn ohne Publikum ein
function ueberspringen(){if(!A)return;var n=A.szene,lebt=n<=3&&!A.tot;figurenAb();deckAb();A=null;frei();merke(FERTIG);var K=U.instanz();if(K)K.karteZu();
 var fertigE=function(){try{root.dispatchEvent(new root.CustomEvent('at3:thIntro',{detail:{fertig:true,uebersprungen:n}}))}catch(e){}};
 if(!lebt){fertigE();return}zahlHolen().then(function(m){if(m)return fertigE();return toeten().then(function(){return nachziehen()}).then(fertigE)},fertigE)}

// ── Anstoß: Hall of the Dead geöffnet, Etage 1 fertig aufgebaut und keine Kammer bricht gerade auf ──
var WARTE=0;
function ruhig(){var h=H(),s=h&&h.stand&&h.stand();return h&&U.offen()==='totenhalle'&&U.instanz()&&!U.instanz()._offen()&&s&&!s.bruch&&!(s.warten||[]).length&&!s.graben&&h.etage()===0}
function versuch(){if(A||fertig()||U.offen()!=='totenhalle')return;var h=H();if(!h)return;var lauf=++WARTE;
 bereit().then(function(){return zahlHolen()}).then(function(m){return new Promise(function(ok){var i=0;(function prf(){if(lauf!==WARTE||U.offen()!=='totenhalle')return ok(false);
  var da=h.zahl()===m&&(!m||h.geist(0)&&h.geist(0).b);if(ruhig()&&da)return ok(m);if(++i>240)return ok(false);setTimeout(prf,250)})()})}).then(function(m){if(m===false||lauf!==WARTE||A||fertig())return;
  var s=stufe();if(m&&(s<=1||s===2||s===3))s=s<=1?1:4;if(!m&&s>=4)s=2;start(Math.max(1,Math.min(9,s)))},function(e){P.mess.fehler='TH6: '+(e&&e.message||e);if(root.console)console.warn('TH6:',e)})}
root.addEventListener('ludus4u:auf',function(ev){if(ev.detail&&ev.detail.id==='totenhalle')setTimeout(versuch,30)});
root.addEventListener('ludus4u:zu',function(ev){if(ev.detail&&ev.detail.id==='totenhalle'){WARTE++;abbruch()}});
// TH4 und TH7 fragen hier, ob sie schweigen sollen
P.laeuft=function(){return !!A};
P.lage=function(){return A?{szene:A.szene,takt:A.bi,zeile:A.zeile?{wer:A.zeile.wer,text:A.zeile.text}:null,karte:!!A.karteOffen,tot:A.tot}:{szene:fertig()?FERTIG:0,takt:-1,zeile:null}};
P.stufe=stufe;P.ueberspringen=ueberspringen;P.tippe=function(){if(A&&A.zeile)A.gelesen=true};P.versuch=versuch;P.bereit=bereit;P.saat=saat;P._takt=takt;
// Werkzeuge: eigene Quelle für Zahl und Freiwilligen, Stand im Speicher
P.test=function(t){TEST=t||null;MEM=t&&t.stufe|0||0};
root.L4THINTRO=P;
})(typeof self!=='undefined'?self:this);
