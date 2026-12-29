// WAS DIE DATEI TUT: Vorstellung des Doktors, Schritt KH10 (MEDICUS_FAHRPLAN.md): kurze Einführung beim ersten Betreten des Krankenhauses. self.L4KHINTRO, hängt an L4U und L4KRANKENHAUS.
// · Fünf Szenen nach 1.0 doktor.js story(): 1 Empfang (Doktor und Valeria stellen sich vor), 2 der Stuhl, 3 Assessment Center, 4 Operationssaal, 5 Betten. Danach eine Karte „What is where“ mit Sprung zu jeder Etage.
//   Behandelt wird niemand, es wird nichts gerechnet und nichts gebucht. Bühne nach ludus/tut/totenhalle.js (TH6): Takte mit Weg, Blick, Kamera, Satz; weiter, wenn gelesen (Tippen beschleunigt) und alle stehen.
// · Darsteller sind die echten Figuren: Grom aus grom-schmied.png (nur Stehen und Gehen), Doktor und Valeria aus medicus-leute.png (dasselbe Bild wie oben, nicht kopiert), der Neue als 1.0-Bildstreifen
//   (Kampfkern-Auftrag ludusbild; ein Fremder aus totenbuch.js freiwilliger, nie aus dem Kader). Solange das läuft, schweigen die Blasen der anderen Teile, und Doktor, Valeria, Grom gibt es nur einmal (stumm()).
// · Anstoß: Etage 0 fertig gezeichnet, keine Karte offen, nur beim Öffnen über das Haus. Wer gleich auf eine andere Etage geht, wird nicht aufgehalten. Wiederholen: „?“ in der Kopfzeile (Explain this place).
// · Etagenwechsel wie im Spiel (Q.gehe): immer nur eine Etage geladen; die Bilder der Darsteller bleiben bis zum Ende der Vorstellung und werden dann freigegeben (speicher()).
// · Stand: AT3SPIELSTAND.untenLage('kh-intro') = [['s', Szene, 0, 0]] (optional), 10 = fertig. Nach Hinausgehen oder Neuladen beginnt dieselbe Szene von vorn.
// · SPR3a (SPRECHBLASEN_FAHRPLAN.md): die Sätze stehen als L4BLASE (../sprechblase.js) in der Deckschicht; erster Tipp = ganzer Satz, zweiter = weiter; Stehzeit = Erscheinen + Lesezeit. Alte Blase mit ?spr3a=0, ?spr=0.
// Texte sprache/tut-medicus-en.json. Notausschalter ?kh10=0 (auch ?kh=0, ?kh1=0, ?khh=0). Werkzeug tools/kh-intro.cjs, Test tests/at3-kh10.cjs.
(function(root){
'use strict';
function pk7(u){var F=self.AT3FELDFIGUR;return F?F.pfad(u):u}/* PK7a (feldfigur.js): neue Köpfe und Körper */
var D=root.document;if(!D||/[?&](kh|kh1|khh|kh10)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var U=root.L4U,L4=root.L4,Q=root.L4KRANKENHAUS;if(!U||!L4||!Q)return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',AT3=BASIS+'../../';
var ID='krankenhaus',SPUR='kh-intro',FERTIG=10,SZENEN=5,ETAGE=['','shop','shop','assess','hall','wards'];
var GC={CW:72,CH:84,x:7,y:15,w:42,h:60,ax:17,ay:55},      // Groms Bogen: Zellen 72 × 84, bemalt ist nur dieser Kasten; gebraucht werden Stehen (1 Bild) und Gehen (8), nach rechts und links
 BLATT={fw:48,fh:94,ax:24,ay:86},KOPF={g:66,d:82,n:82,r:60};
var TX=null,GB=null,PNG=null,LB=null,LBL=null,A=null,MEM=0,WARTE=0,P={mess:{szenen:[],fehler:'',takt:0}};
function ESC(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function offen(){return U.offen()===ID}
function karteEl(){return D.querySelector('#ludus4 .l4u .l4karte')}
function feld(){return D.querySelector('#ludus4 .l4u .l4u-feld')}

// ── Stand (Spielstand, optional) ──
function lager(){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern(),st=root.AT3SPIELSTAND;return k&&st&&st.untenLage?st:null}
function stufe(){var S=lager(),l=S&&S.untenLage(SPUR);return l&&l[0]?l[0][1]|0:MEM}
function merke(n){if(A&&A.wieder)return;MEM=n;var S=lager();if(S)S.untenLage(SPUR,[['s',n,0,0]])}

// ── Laden ──
function skript(u,glob){if(root[glob])return Promise.resolve(root[glob]);return new Promise(function(ok,no){var s=D.createElement('script');s.src=u+(V?'?v='+V:'');s.onload=function(){ok(root[glob])};s.onerror=function(){no(new Error(u))};D.head.appendChild(s)})}
function bildLaden(u,fn){return new Promise(function(ok){var i=new root.Image();i.onload=function(){fn(i);ok()};i.onerror=function(){P.mess.fehler=u;ok()};i.src=pk7(BASIS+'../'+u+(V?'?v='+V:''))})}
function gromLaden(){return GB?Promise.resolve():bildLaden('grom-schmied.png',function(i){if(GB)return;var c=L4._leinwand(GC.w*9,GC.h*2),g=c.getContext('2d');[0,7].forEach(function(z,r){for(var k=0;k<9;k++)g.drawImage(i,(k?k-1:0)*GC.CW+GC.x,(z+(k?1:0))*GC.CH+GC.y,GC.w,GC.h,k*GC.w,r*GC.h,GC.w,GC.h)});GB=c})}
function geteilt(){var N=root.L4NPC,p=N&&N.personen?N.personen().filter(function(x){return x.id==='medicus'&&x.bild&&x.bild.img&&x.spec.blatt})[0]:null;return p?p.bild.img:null}
function blatt(){return geteilt()||PNG}
function leuteLaden(){return blatt()?Promise.resolve():bildLaden('medicus-leute.png',function(i){PNG=i})}
var KAp=null;function anschluss(){if(KAp)return KAp;var S=root.AT3SPIEL,f=S&&(S.anschluss||S.lf&&S.lf.anschluss);
 return KAp=(f?f().then(function(k){return{k:k,b:''}}):skript(AT3+'kampfanschluss.js','AT3Kampf').then(function(k){return{k:k,b:AT3}})).catch(function(e){KAp=null;throw e})}
function neuerLaden(){if(LB)return Promise.resolve();if(LBL)return LBL;
 return LBL=skript(AT3+'totenbuch.js','AT3TOTENBUCH').then(function(B){return anschluss().then(function(a){var g=B.freiwilliger(20261222);g.id='kh-neuer';var k=a.k.starteKern(a.b,V);return k.bereit.then(function(){return new Promise(function(ok,no){var n=++a.k.nr;a.k.warte[n]={ok:ok,nein:no};k.w.postMessage({art:'ludusbild',nr:n,wunsch:{gs:[{id:'neu',g:g}],schmal:1}})})})})})
  .then(function(r){LBL=null;LB=r&&r.bilder&&r.bilder[0]||null;if(LB&&!A&&!P.laedt)frei()},function(e){LBL=null;P.mess.fehler='Bildstreifen: '+(e&&e.message||e)})}
// Der Bildstreifen des Neuen darf höchstens 5 s aufhalten; kommt er später, steht so lange das Ersatzbild da
function bereit(){P.laedt=true;return Promise.all([gromLaden(),leuteLaden(),Promise.race([neuerLaden(),new Promise(function(ok){setTimeout(ok,5000)})])]).then(function(){P.laedt=false},function(e){P.laedt=false;throw e})}
function frei(){if(GB){GB.width=GB.height=0;GB=null}PNG=null;if(LB&&LB.bild&&LB.bild.close)try{LB.bild.close()}catch(e){}LB=null}
function speicher(){return(GB?GB.width*GB.height*4:0)+(PNG?PNG.width*PNG.height*4:0)+(LB&&LB.bild?LB.bild.width*LB.bild.height*4:0)}

// ── Darsteller ── A.ak[id] lebt über die Etagen hinweg, die Figur auf der Karte (f) entsteht je Etage neu
function person(id){return{id:id,x:-999,y:-999,dir:1,weg:[],tempo:46,lauf:0,warte:0,pose:'',at:0,sicht:false,f:null}}
function anziehen(s){var f=U.figur({id:'khi-'+s.id,name:'',x:s.x,fy:s.y});if(!f)return;f.bw=40;f.bh=96;f.tippen=null;s.f=f;
 f.male=function(g){if(!s.sicht)return;var X=Math.round(s.x),Y=Math.round(s.y),geht=s.weg.length&&s.warte<=0,li=s.dir<0;
  if(s.id==='g'){if(!GB)return;var q=(geht?1+Math.floor(s.lauf/7)%8:0)*GC.w;if(li){g.save();g.translate(X,0);g.scale(-1,1);g.drawImage(GB,q,GC.h,GC.w,GC.h,-GC.ax,Y-GC.ay,GC.w,GC.h);g.restore()}else g.drawImage(GB,q,0,GC.w,GC.h,X-GC.ax,Y-GC.ay,GC.w,GC.h);return}
  if(s.id==='r'){var b=LB;if(!b){g.drawImage(ersatz(),X-6,Y-48);return}var k=b.k||1,c=geht?Math.floor(s.lauf/6)%8:s.pose==='schauen'?10+(Math.floor(s.at*1.6)&1):8;g.drawImage(b.bild,c*b.cw,(li?1:0)*b.ch,b.cw,b.ch,X-b.ax*k,Y-b.ay*k,b.cw*k,b.ch*k);return}
  var B=blatt(),NV=s.id==='n'&&root.L4VALBILD;if(!B&&!NV)return;var co=geht?Math.floor(s.lauf/6)%8:s.pose==='hammer'?18+Math.floor(s.at*6.4)%4:s.pose==='winken'?14+Math.floor(s.at*7.6)%4:s.pose==='schauen'?12+(Math.floor(s.at*2)&1):8+Math.floor(s.at*2)%4;if(NV&&NV.malt(g,co>17?8:co,li?-1:1,X,Y)||!B)return;      // KH6d3
  g.drawImage(B,co*BLATT.fw,((s.id==='n'?2:0)+(li?1:0))*BLATT.fh,BLATT.fw,BLATT.fh,X-BLATT.ax,Y-BLATT.ay,BLATT.fw,BLATT.fh)};lage(s)}
function ersatz(){if(A.ers)return A.ers;var c=A.ers=L4._leinwand(12,49),g=c.getContext('2d');g.fillStyle='#7a6a52';g.fillRect(1,14,10,34);g.fillStyle='#b9774f';g.fillRect(2,2,8,12);return c}
function lage(s){if(s.f){s.f.x=Math.round(s.x);s.f.y=s.f.fy=Math.round(s.y);s.f.aus=!s.sicht}}
function stelle(id,x,y,dir){var s=A.ak[id];s.x=x;s.y=y;s.weg=[];s.pose='';s.sicht=x!=null&&x>-900;if(dir)s.dir=dir;lage(s)}
function weg(id){stelle(id,-999,-999)}
function geh(id,pkt,tempo,warte){var s=A.ak[id];s.weg=pkt.map(function(p){return[p[0],p[1]]});s.tempo=tempo||46;s.warte=warte||0;s.pose='';s.sicht=true;s.f&&(s.f.aus=false)}
function bewege(s,dt){if(!s.weg.length)return false;if(s.warte>0){s.warte-=dt;return true}var z=s.weg[0],dx=z[0]-s.x,dy=z[1]-s.y,d=Math.hypot(dx,dy),st=s.tempo*dt;if(Math.abs(dx)>.5)s.dir=dx>0?1:-1;
 if(d<=st){s.x=z[0];s.y=z[1];s.weg.shift()}else{s.x+=dx/d*st;s.y+=dy/d*st}s.lauf+=Math.min(st,d);lage(s);return true}
// Solange die Vorstellung läuft: Blasen der anderen Teile (KH4 bis KH9) still, und wer hier mitspielt, steht nicht zugleich ein zweites Mal da
function stumm(){var K=U.instanz();if(!K||!A)return;K.lebendes().concat(K.figuren()).forEach(function(l){if(l._khi||/^khi-/.test(l.id))return;var i=String(l.id),b=/blase|rede|spruch/i.test(i),w=/dok|hirnhammer/i.test(i)?'d':/valeria/i.test(i)?'n':/grom|schmied/i.test(i)?'g':'';if(!b&&!w)return;
  var alt=l.male;l._khi=1;l.male=function(g,t){if(A)return;return alt.call(this,g,t)}})}

// ── Deckschicht, Blase, Knöpfe ──
var DECK=null,BL=null,SB=null,SPR=!/[?&]spr(3a)?=0(?![0-9])/.test(root.location.search);
function neuB(){return SPR&&!!root.L4BLASE}
function stil(){if(D.getElementById('khi-stil'))return;var s=D.createElement('style');s.id='khi-stil';s.textContent=
 '.khi-deck{position:absolute;inset:0;z-index:6;touch-action:none;cursor:pointer;overflow:hidden}'+
 '#ludus4 .knopf.klein.khi-skip{position:absolute;top:6px;right:6px;z-index:8;min-height:44px;min-width:72px;margin:0}'+
 '.khi-tipp{position:absolute;left:0;right:0;bottom:8px;text-align:center;font:13px "AT3 Text",monospace;color:#eadfc0;text-shadow:0 1px 0 #000,0 0 4px #000;pointer-events:none}'+
 '.khi-blase{position:absolute;box-sizing:border-box;width:max-content;max-width:min(290px,calc(100% - 12px));padding:7px 11px 8px;background:#f3e2b8;color:#2a1a10;border:3px solid #3a2616;font:16px/1.25 "AT3 Text",monospace;transform:translate(-50%,-100%);pointer-events:none}'+
 '.khi-blase b{display:block;font-size:13px;font-weight:400;color:#7a2018;margin-bottom:2px}.khi-blase.laut{font-size:20px}'+
 '.khi-blase:after{content:"";position:absolute;left:var(--z,50%);bottom:-13px;margin-left:-6px;border:6px solid transparent;border-top-color:#3a2616}'+
 '.khi-blase.unten{transform:translate(-50%,0)}.khi-blase.unten:after{bottom:auto;top:-13px;border-top-color:transparent;border-bottom-color:#3a2616}.khi-blase.fern:after{display:none}'+
 '.khi-an .khsTafel{display:none!important}.khi-an .khEtagen button.an{outline:3px solid #e0b347;outline-offset:-1px}'+
 '#ludus4 .khi-frage{min-width:44px;min-height:44px;margin:0}.khi-frage .lang{display:none}@media (min-width:701px){.khi-frage .lang{display:inline}.khi-frage .kurz{display:none}}'+
 '#ludus4 .khiListe{display:flex;flex-direction:column;gap:4px;margin-top:4px}#ludus4 .khiListe button{display:grid;grid-template-columns:34px 1fr;gap:6px;align-items:center;width:100%;min-height:48px;margin:0;padding:3px 8px;border:2px solid var(--rand);background:var(--papier2,#e6d3a6);color:var(--tinte);font:inherit;text-align:left;cursor:pointer;line-height:1.15}#ludus4 .khiListe i{font-style:normal;font-size:18px;text-align:center}#ludus4 .khiListe small{display:block;font-size:14px}'+
 '#ludus4 .l4karte.khKarte[data-id="kh-erklaert"]{max-height:96%;z-index:3;padding-right:10px}#ludus4 .l4karte[data-id="kh-erklaert"]>b:first-of-type{display:block;margin-right:44px}#ludus4 .l4karte[data-id="kh-erklaert"] .l4zu{min-width:44px;min-height:44px}#ludus4 .l4karte[data-id="kh-erklaert"] p{margin:3px 0;font-size:14px;line-height:1.2}#ludus4 .l4karte[data-id="kh-erklaert"] .khKnoepfe{margin-top:5px}';D.head.appendChild(s)}
function deckAn(){var fe=feld();if(!fe)return false;stil();deckAb();fe.classList.add('khi-an');DECK=D.createElement('div');DECK.className='khi-deck';DECK.setAttribute('role','dialog');DECK.setAttribute('aria-label',TX.titel);
 DECK.innerHTML='<button type="button" class="knopf klein khi-skip">'+ESC(TX.skip)+'</button><div class="khi-tipp">'+ESC(TX.tippen)+'</div>';BL=D.createElement('div');BL.className='khi-blase';BL.hidden=true;BL.setAttribute('aria-live','polite');DECK.appendChild(BL);
 // touchstart nicht unterdrücken: sonst kommt auf dem Handy kein click
 function knopf(e){return e.target.closest&&e.target.closest('.khi-skip')}
 ['pointerdown','pointermove','pointerup','touchstart','touchmove','wheel','mousedown','mouseup'].forEach(function(n){DECK.addEventListener(n,function(e){if(knopf(e))return;e.stopPropagation();if(e.cancelable&&n!=='touchstart')e.preventDefault()},{passive:false})});
 DECK.addEventListener('click',function(e){e.stopPropagation();e.preventDefault();if(knopf(e))ueberspringen();else if(!(SB&&SB.fertig()))tippe()});fe.appendChild(DECK);var t=DECK.querySelector('.khi-tipp'),s=fe.querySelector('.khEtagen');if(s&&s.offsetWidth>s.offsetHeight)t.style.bottom=s.offsetHeight+10+'px';if(A)A.rand=(s&&s.offsetWidth>s.offsetHeight?s.offsetHeight+10:8)+20;return true}
function deckAb(){if(SB){SB.zu();SB=null}if(DECK&&DECK.parentNode){DECK.parentNode.classList.remove('khi-an');DECK.parentNode.removeChild(DECK)}DECK=BL=null}
// Neue Blase: Platz wie bisher (unten unter den Füßen, im Haus über dem Kopf), Zipfel zum Kopf; unten läuft er hinter dem Rücken des Sprechers hinauf
function rede(){var z=A.zeile,K=U.instanz();if(BL&&!BL.hidden)BL.hidden=true;if(!z||!K){if(SB){SB.zu();SB=null;A.sbk=''}return}var k=z.wer+'|'+z.text;if(A.sbk===k&&SB)return;if(SB)SB.zu();A.sbk=k;var s=A.ak[z.wer],n=TX.namen[z.wer],u=ETAGE[A.szene]!=='shop',c=K.kamera();
 A.lese=root.L4BLASE.mass(z.text,{name:n,cw:c.cw}).dauer/1000;
 SB=root.L4BLASE.sag(function(){return s.sicht?{x:s.x,y:s.y-KOPF[z.wer]}:null},z.text,{wo:K,host:DECK,vor:BL,name:n,ms:0,fest:true,seitlich:u?-s.dir:0,
  platz:function(o){if(!A||!DECK)return null;var c=K.kamera(),x=Math.max(8+o.rand,Math.min(o.cw-o.w-8-o.rand,o.x-o.w/2));return{x:x,y:u?Math.min(o.ch-RAND()-o.h-o.rand,(A.fuss-c.y)*c.z+c.ch/2+18+o.rand):Math.max(54+o.rand,o.y-o.h-26-o.rand)}}})}
function blase(){if(!BL||!A)return;if(neuB()){rede();return}var z=A.zeile,K=U.instanz();if(!z||!K){if(!BL.hidden)BL.hidden=true;return}var c=K.kamera(),s=A.ak[z.wer],key=z.wer+'|'+z.text;
 if(BL._k!==key){BL._k=key;BL._l='';BL.className='khi-blase'+(/[A-Z]{4}/.test(z.text)&&z.text===z.text.toUpperCase()?' laut':'');BL.innerHTML='<b>'+ESC(TX.namen[z.wer])+'</b>'+ESC(z.text);BL.hidden=false;BL._w=BL.offsetWidth;BL._h=BL.offsetHeight}else if(BL.hidden)BL.hidden=false;
 var u=ETAGE[A.szene]!=='shop',sx=(s.x-c.x)*c.z+c.cw/2,w=BL._w,l=Math.max(w/2+6,Math.min(c.cw-w/2-6,sx)),fern=sx<0||sx>c.cw,o,kl;      // fern = Sprecher nicht im Bild: Blase ohne Spitze
 // Unten liegt die Blase unter den Füßen, damit nichts Erklärtes verdeckt ist; oben im Haus über dem Kopf, nie unter dem Skip-Knopf
 if(u)o=Math.min(c.ch-RAND()-BL._h,(A.fuss-c.y)*c.z+c.ch/2+16);else o=Math.max(BL._h+54,(s.y-KOPF[z.wer]-c.y)*c.z+c.ch/2-14);
 kl=(u?'u':'')+(fern?'f':'')+Math.round(l)+','+Math.round(o);if(BL._l!==kl){BL._l=kl;BL.classList.toggle('unten',u);BL.classList.toggle('fern',fern);BL.style.left=Math.round(l)+'px';BL.style.top=Math.round(o)+'px';BL.style.setProperty('--z',Math.round(Math.max(14,Math.min(w-20,sx-l+w/2)))+'px')}}
function RAND(){return A.rand||30}      // Platz am unteren Rand: „Tap to continue“, auf dem Handy dazu das Etagenschild

// ── Kamera ──
function nah(){var c=U.instanz().kamera();return Math.max(c.zmin,Math.min(c.zmax,2,c.cw/300,c.ch/300))}
function kam(x,y,sek){var K=U.instanz(),c=K.kamera(),z=nah();if(ETAGE[A.szene]!=='shop'){A.fuss=y;y-=Math.max(0,(c.ch/2-RAND()-112)/z)}      // y = Fußlinie: darunter bleibt Platz für die Blase
 A.kam=sek?{x0:c.x,y0:c.y,z0:c.z,x1:x,y1:y,z1:z,t:0,d:sek}:null;A.halt=[x,y];if(!sek)K.kamera({x:x,y:y,z:z})}

// ── Szenen ── Takt = {tu, zeile, blick {wer: ±1}, pose {wer: name}, dauer, frei (nicht auf Gehende warten)}
function z(wer,text,o){return Object.assign({zeile:{wer:wer,text:text}},o||{})}
function orte(){var S=Q.plaetze('shop'),H=Q.plaetze('hall'),W=Q.plaetze('wards'),y=S.tuer.y+S.tuer.h+10;
 return{y:y,tuer:S.tuer.x+S.tuer.w/2,empf:S.empfang.x+S.empfang.w,stuhl:S.stuhl.x,treppe:S.treppe.x+S.treppe.w/2,mx:W.treppe.auf.x,tisch:H.saal[0],other:H.saal[1],frei:H.saal[2]}}
function herab(o,y,zg,zr){stelle('g',o.mx+4,y,1);stelle('r',o.mx-2,y-6,1);geh('g',zg,54);geh('r',zr,54,.7)}
var SZ={
 1:function(o){var T=TX.s1,y=o.y,m=o.treppe;return[
  {tu:function(){weg('d');weg('n');stelle('g',o.tuer,y,-1);stelle('r',o.tuer+26,y-4,-1);kam(m+30,y-78,0);geh('g',[[m+34,y]],50);geh('r',[[m+68,y-3]],50,.3)}},
  z('g',T.auf,{blick:{g:1}}),z('r',T.neu,{pose:{r:'schauen'}}),
  {tu:function(){stelle('d',m-196,y,1);kam(m-6,y-78,.7)},dauer:.7,blick:{g:-1,r:-1}},
  z('d',T.patienten,{pose:{d:'winken'},tu:function(){geh('d',[[m-26,y]],105)},frei:1}),z('g',T.wer,{blick:{g:1}}),z('g',T.auch),z('d',T.nase,{pose:{d:'winken'}}),z('r',T.gesagt,{pose:{r:'schauen'}}),
  {tu:function(){stelle('n',m-196,y+6,1);geh('n',[[m-66,y+6]],62)},blick:{g:-1,d:-1,r:-1}},z('n',T.hallo,{pose:{n:'winken'}}),z('r',T.ich,{dauer:.6}),z('g',T.valeria),
  z('n',T.blasebalg,{tu:function(){geh('n',[[m-30,y+13],[m+190,y+13]],66)},frei:1}),z('g',T.weiter,{blick:{g:1,d:1}})]},
 2:function(o){var T=TX.s2,y=o.y,x=o.stuhl;return[
  {tu:function(){if(A.frisch){stelle('g',o.treppe+34,y,1);stelle('r',o.treppe+68,y-3,1);stelle('d',o.treppe-26,y,1);kam(o.treppe,y-78,0)}weg('n');kam(x+4,y-78,.9);geh('r',[[x+90,y+2]],50);geh('g',[[x+56,y]],50);geh('d',[[x-46,y]],50,.3)}},
  z('g',T.stuhl,{blick:{g:-1,r:-1,d:1}}),z('d',T.schaedel,{pose:{d:'schauen'}}),z('g',T.neun),z('g',T.zehn),z('g',T.bett),z('r',T.bloed),z('g',T.frei,{blick:{g:1}}),
  z('d',T.naechster,{pose:{d:'hammer',r:'schauen'},dauer:1}),z('g',T.runter,{blick:{g:-1}}),
  {tu:function(){kam(o.treppe,y-78,.9);geh('g',[[o.treppe+6,y+2]],62);geh('r',[[o.treppe+34,y]],62,.1)}}]},
 3:function(o){var T=TX.s3,m=o.mx;return[
  {tu:function(){weg('d');weg('n');kam(m,316,0);herab(o,152,[[m+4,250],[m-30,314]],[[m-2,250],[m+18,318]])}},
  z('g',T.neu,{blick:{g:1,r:-1}}),{tu:function(){kam(190,316,1.3)},dauer:1.5},z('g',T.frage,{tu:function(){kam(432,316,3)}}),{tu:function(){kam(m,316,.9)},dauer:.9},
  z('r',T.was),z('g',T.sarg),z('r',T.durch,{pose:{r:'schauen'}}),z('g',T.keiner),z('g',T.stuhl,{blick:{g:-1}}),{tu:function(){geh('g',[[m+30,300],[m+150,298]],62);geh('r',[[m+120,300]],62,.2)},dauer:1.1,frei:1}]},
 4:function(o){var T=TX.s4,m=o.mx,a=o.tisch.x+98,b=o.other.x+98;return[
  {tu:function(){weg('n');stelle('d',o.tisch.x+96,262,1);kam(m-40,344,0);herab(o,158,[[m+4,300],[m-40,342],[a+96,342]],[[m-2,300],[m-40,346],[a+134,345]])}},
  {tu:function(){kam(a+36,344,.8)},dauer:.8,blick:{g:-1,r:-1}},z('r',T.oben,{pose:{r:'schauen'}}),z('g',T.frag,{blick:{g:1}}),z('g',T.tisch,{blick:{g:-1}}),z('d',T.links,{pose:{d:'winken'}}),z('g',T.ausgang),
  {tu:function(){kam(b+30,344,1);geh('g',[[b+60,342]],54);geh('r',[[b+98,345]],54)}},z('g',T.op,{blick:{g:-1,r:-1}}),z('g',T.chance),
  {tu:function(){kam(o.frei.x+70,344,2);geh('g',[[o.frei.x-6,342]],125);geh('r',[[o.frei.x-46,345]],125)}},z('g',T.tuch,{blick:{g:1,r:1}}),
  {tu:function(){kam(m-60,350,1);geh('g',[[m+10,342],[528,350],[538,398]],96);geh('r',[[m-20,346],[528,352]],96)},dauer:1.6,frei:1}]},
 5:function(o){var T=TX.s5,m=o.mx;return[
  {tu:function(){weg('d');weg('n');kam(m-60,272,0);herab(o,152,[[m+4,224],[566,244],[504,268]],[[m-2,222],[574,246],[544,271]])}},
  z('g',T.betten,{blick:{g:1,r:-1}}),z('r',T.frei),z('g',T.preis),{tu:function(){kam(300,272,1.6)},dauer:1.8,blick:{g:-1}},z('g',T.tage),z('g',T.bett),z('g',T.tippen,{tu:function(){kam(470,272,1)}}),
  {tu:function(){kam(m-60,272,.7);stelle('n',m,152,-1);geh('n',[[m,218],[m-8,236]],46)}},z('n',T.visite,{blick:{n:-1,r:1},pose:{n:'winken'}}),z('g',T.suppe),z('r',T.falls,{blick:{r:-1}}),z('g',T.wenn),z('g',T.ende)]}
};
function szene(n){A.szene=n;merke(n);if(Q.etage()!==ETAGE[n]){A.auf=ETAGE[n];A.zeile=null;A.beats=[];blase();Q.gehe(ETAGE[n]);return}
 P.mess.szenen.push(n);A.beats=SZ[n](orte());A.bi=-1;weiter();A.frisch=false}
function weiter(){A.bi++;A.bt=0;A.gezeigt=0;A.gelesen=false;var b=A.beats[A.bi];if(!b){A.zeile=null;if(A.szene>=SZENEN)ende();else szene(A.szene+1);return}
 A.zeile=b.zeile||null;Object.keys(A.ak).forEach(function(k){if(b.zeile)A.ak[k].pose=''});if(b.tu)b.tu();
 if(b.blick)Object.keys(b.blick).forEach(function(k){if(!A.ak[k].weg.length)A.ak[k].dir=b.blick[k]});if(b.pose)Object.keys(b.pose).forEach(function(k){A.ak[k].pose=b.pose[k];A.ak[k].at=0});
 if(A.zeile){var S=root.AT3SPIEL;if(S&&S.sprich)try{S.sprich(A.zeile.text)}catch(e){}}A.neu=true}
function brauche(t){return Math.max(2.2,1+t.length*.062,neuB()&&A.lese||0)}      // Lesezeit wie in 1.0 und TH6
function tippe(){if(A&&A.zeile&&A.gezeigt>.3)A.gelesen=true}
function takt(dt){if(!A||A.auf||!A.beats.length)return;var K=U.instanz();if(!K||!offen())return;var t0=root.performance.now(),b=A.beats[A.bi],lauf=false;A.bt+=dt;A.uhr+=dt;
 Object.keys(A.ak).forEach(function(k){var s=A.ak[k];if(bewege(s,dt))lauf=true;s.at+=dt});
 if(A.kam){var q=A.kam;q.t=Math.min(1,q.t+dt/q.d);var w=q.t*q.t*(3-2*q.t);K.kamera({x:q.x0+(q.x1-q.x0)*w,y:q.y0+(q.y1-q.y0)*w,z:q.z0+(q.z1-q.z0)*w});if(q.t>=1)A.kam=null}
 else if(A.halt){var c=K.kamera();if(!A.ruh||Math.abs(c.x-A.ruh.x)+Math.abs(c.y-A.ruh.y)>.5)K.kamera({x:A.halt[0],y:A.halt[1],z:nah()});A.ruh=K.kamera()}
 A.bild+=dt;if(lauf||A.kam||A.neu||A.bild>.125){A.bild=0;A.neu=false;K.neuZeichnen()}      // Stehende: acht Bilder je Sekunde
 A.still-=dt;if(A.still<0){A.still=.5;stumm()}if(A.zeile)A.gezeigt+=dt;blase();
 if((!A.zeile||A.gelesen||A.gezeigt>=brauche(A.zeile.text)&&!(SB&&SB.redet))&&(!lauf||b.frei)&&A.bt>=(b.dauer||0))weiter();P.mess.takt=P.mess.takt*.95+(root.performance.now()-t0)*.05}

// ── Anfang und Ende ──
function start(n,wieder){if(A||!TX||!offen())return false;var K=U.instanz();if(K.karteZu)K.karteZu();P.mess.szenen=[];
 A={szene:0,beats:[],bi:-1,bt:0,uhr:0,zeile:null,gezeigt:0,gelesen:false,kam:null,halt:null,ruh:null,ak:{g:person('g'),d:person('d'),n:person('n'),r:person('r')},frisch:true,wieder:!!wieder,auf:'',bild:0,still:0,neu:true,ers:null};buehne();szene(n);return true}
function buehne(){deckAn();['d','n','r','g'].forEach(function(k){anziehen(A.ak[k])});stumm();A.still=.5;U.takt(takt)}
function abraeumen(){var K=U.instanz();if(K&&A)['g','d','n','r'].forEach(function(k){K.entferne('khi-'+k)});if(A&&A.ers)A.ers.width=0;deckAb();A=null;frei();if(K)K.neuZeichnen()}
function ende(){if(!A)return;merke(FERTIG);abraeumen();uebersicht();melde()}
function ueberspringen(){if(!A)return;merke(FERTIG);if(A.auf){A.schluss=true;return}ende()}      // mitten im Etagenwechsel: fertig, sobald die Etage steht
function abbruch(){if(A)abraeumen()}
function melde(){try{root.dispatchEvent(new root.CustomEvent('at3:khIntro',{detail:{fertig:true}}))}catch(e){}}

// ── Karte „What is where“: nach der Vorstellung und jederzeit über „?“ ──
function uebersicht(){if(!TX||!offen()||A)return false;stil();var T=TX.karte,k=Q.karte('kh-erklaert','<b>'+ESC(T.titel)+'</b><p class="leise">'+ESC(T.unter)+'</p><div class="khiListe"></div><p class="leise">'+ESC(T.fuss)+'</p>',[[T.nochmal,function(){U.instanz().karteZu();nochmal()}]]);if(!k)return false;
 var l=k.querySelector('.khiListe');T.zeilen.forEach(function(q){var b=D.createElement('button');b.type='button';b.innerHTML='<i>'+ESC(q.n)+'</i><span>'+ESC(q.name)+'<small>'+ESC(q.t)+'</small></span>';b.onclick=function(e){e.stopPropagation();U.instanz().karteZu();Q.gehe(q.e)};l.appendChild(b)});return true}
function frageAn(){var r=D.querySelector('#ludus4 .l4u .l4u-kopf .uhrKnoepfe');if(!r||!TX||r.querySelector('.khi-frage'))return;stil();var b=D.createElement('button');b.type='button';b.className='knopf klein khi-frage';b.title=TX.frage;b.setAttribute('aria-label',TX.frage);b.innerHTML='<span class="kurz">?</span><span class="lang">'+ESC(TX.frage)+'</span>';b.onclick=function(){if(!A)uebersicht()};r.insertBefore(b,r.firstChild)}
function nochmal(){if(A||!offen())return Promise.resolve(false);var l=++WARTE;return bereit().then(function(){return l===WARTE&&start(1,stufe()>=FERTIG)})}

// ── Anstoß ──
function ruhig(){var k=karteEl();return offen()&&Q.etage()==='shop'&&Q.mess.fertig&&(!k||k.hidden)&&!D.querySelector('#ludus4 .kh5')}
function versuch(){if(A||!TX||stufe()>=FERTIG||!offen()||Q.etage()!=='shop')return;var l=++WARTE;
 bereit().then(function(){var i=0;(function pruef(){if(l!==WARTE||A||!offen()||Q.etage()!=='shop'||++i>80){if(!A&&!P.laedt)frei();return}if(!ruhig()){setTimeout(pruef,250);return}var s=stufe();start(s>=1&&s<=SZENEN?s:1)})()},function(e){P.mess.fehler='KH10: '+(e&&e.message||e);if(root.console)console.warn('KH10:',e)})}
root.addEventListener('ludus4u:auf',function(ev){if(!ev.detail||ev.detail.id!==ID)return;frageAn();if(!A){WARTE++;setTimeout(versuch,30);return}
 if(Q.etage()!==(A.auf||ETAGE[A.szene])){abbruch();return}      // jemand anderes hat die Etage gewechselt: die Vorstellung tritt zurück
 if(A.schluss){ende();return}A.auf='';A.frisch=true;A.kam=A.halt=A.ruh=null;buehne();szene(A.szene)});
root.addEventListener('ludus4u:zu',function(ev){if(ev.detail&&ev.detail.id===ID){WARTE++;abbruch();if(!P.laedt)frei()}});

// Für KH8, KH9a, KH9b: laeuft() = gerade redet nur, wer dran ist
P.laeuft=function(){return!!A};P.stufe=stufe;P.lage=function(){return A?{szene:A.szene,takt:A.bi,etage:Q.etage(),wartet:A.auf,zeile:A.zeile}:{szene:0,takt:-1,zeile:null}};
P.tippe=function(){if(A&&A.zeile)A.gelesen=true};P.ueberspringen=ueberspringen;P.nochmal=nochmal;P.uebersicht=uebersicht;P.speicher=speicher;P.versuch=versuch;P.setze=function(n){MEM=n|0};
P.leute=function(){return A?Object.keys(A.ak).filter(function(k){return A.ak[k].sicht}).map(function(k){var s=A.ak[k];return{id:k,x:s.x,y:s.y,geht:!!s.weg.length}}):[]};
if(root.L4TON)root.L4TON.laden();
P.bereit=root.fetch(AT3+'sprache/tut-medicus-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error('tut-medicus-en.json '+r.status);return r.json()}).then(function(t){TX=t;return Q.bereit}).then(function(){if(offen()){frageAn();versuch()}}).catch(function(e){if(root.console)console.warn('KH10:',e)});
root.L4KHINTRO=P;
})(typeof self!=='undefined'?self:this);
