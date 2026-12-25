// WAS DIE DATEI TUT: Fremde Schulen fordern den Spieler heraus, Oberfläche (AT3 Schritt AP12, ARENAPARK_FAHRPLAN.md). Gerechnet wird nur im Weltkern (herausforderung.js). window.AT3FORDERUNGUI.
//  1 Bote: echte 1.0-Figur (Streifen aus ludus/kunden.js, eigene Tracht), kommt die Straße herauf durchs Tor, sagt etwas, nagelt den Zettel an die Missionstafel und geht. Antippen zeigt seine Karte.
//  2 Zettel: kleines vorgezeichnetes Bild an der Tafel (Papier, rotes Siegel, Dolch; der Brief nach einer verpassten Frist ohne Dolch) und oben in der Tafel eine eigene Zeile „A challenge“ (L4MISSION.art, zeigt()).
//  3 Brief lesen: wer, aus welcher Stadt, wem die Schule gehört, warum, wo, wie viele, bis wann, Preisgeld. Accept öffnet die vorhandene Arenakarte mit der Aufstellung (fremdarena-ui.js fordern), danach läuft
//    alles wie in AP6. Hat die Arena eine Hausregel (AP8b), steht sie im Brief.
//    Decline schickt hfNein und zeigt gleich den spöttischen Brief. Close lässt alles, wie es ist.
// meld(M, o): Meldung des Weltkerns (Ereignis at3:herausforderung). o = {json, v, bereit(), glad(), kern, frage(d), heim(), fa(), skript, anschluss, pause(), weiter(), oeffne(k), sprich(text), info(text)}
// Namen, Besitzer und Entfernung kommen fertig aus dem Bildkern (Frage „arena“ kader und karte, wie die Arenakarte), gefragt einmal je Herausforderung.
// Kosten: ohne Boten nichts je Bild; der Bote ist ein drawImage je Bild und eine Uhr mit 15 Schritten je Sekunde, nur solange er da und das Feld zu sehen ist. Zettel einmal gemalt.
// Nichts im Spielstand. Notausschalter ?ap12=0 (auch ?ap=0, ?ap6=0, ?ap11=0). Ohne ludus/kunden.js (?wk5=0) hängt der Zettel ohne Boten da.
(function(root){
'use strict';
var D=root.document,TAG=12000,GEHT=46,FRISCH=1000,GB=248,GH=208,ID='ap12-bote',ZID='ap12-zettel';
var O=null,M=null,T=null,B={},FEN=null,ANG=false,GEHAENGT=0,DA={},UHRT=0,S=null,LIEF={};
function t(k,w,nr){var x=T,p=k.split('.'),i;if(!x)return'';if(x[k]!=null)x=x[k];else for(i=0;i<p.length&&x!=null;i++)x=x[p[i]];if(Array.isArray(x))x=x[(nr>>>0)%x.length];if(typeof x!=='string')return k;
 for(var n in w||{})x=x.split('{'+n+'}').join(w[n]);return x}
function tn(k,n,w){return t(k+'.'+(n<=0?'0':n===1?'1':'n'),Object.assign({n:n},w))}
function mann(n){return t(n===1?'mann.1':'mann.n',{n:n})}
function warn(e){if(root.console)console.warn('Challenge:',e)}
function el(a,k,s){var e=D.createElement(a);if(k)e.className=k;if(s!=null)e.textContent=s;return e}
function offen(){return M&&M.offen||null}
function aktuell(){return offen()||M&&M.brief||null}
function rest(o){return o.frist-(M?M.heute:o.tag)}

// ── Daten einer Herausforderung: Namen, Besitzer, Weg, Name des Toten, Gesicht ──
function klar(s){return String(s||'').replace(/\u0001[^\u0002]*\u0002([^\u0003]*)\u0003/g,'$1')}
function hole(h){var q=h.id;if(B[q])return B[q];var p=O.fa().then(function(){var G=O.glad(),p0=O.heim()||{x:0,y:0},tot=G.fa&&G.fa.tot||null;
  return Promise.all([O.frage({was:'kader',k:h.k,hk:h.gk,s:h.s,tag:G.heute|0,tot:tot}),O.frage({was:'karte',k:h.k,x:p0.x,y:p0.y,tag:G.heute|0,tot:tot,stufen:1})]).then(function(r){var k=r[0],a=r[1],F=root.AT3FREMDARENAUI;if(!k||!a||!k.L.length)throw new Error('no school');
   var X={h:h,schule:k.schule.name,ort:k.schule.ort,arena:a.name,regel:a.regel||0,tage:a.tage,bes:klar(k.L[0].z[1]),opfer:''},f=function(nr){return F.figur({s:h.s,k:h.gk,ort:X.ort},h.stufe,nr,G.wseed>>>0)};
   if(h.opfer>=0)X.opfer=f(h.opfer).name;X.kopf=f(k.L[h.id%k.L.length].nr);return X})});
 B[q]=p;p.catch(function(){delete B[q]});return p}
function stufenName(s){var A=root.AT3ARENAKARTE,x=A&&A.tx?A.tx('as.name.'+s):'';return x&&x!=='as.name.'+s?x:['','Fresh Meat','Local Talent','Seasoned','Feared','Legends'][s]}

// ── Meldung ──
function meld(m,o){O=o;var erst=!T;M=m;if(!T)return LIEF.t||(LIEF.t=O.json('sprache/herausforderung-en.json').then(function(d){T=d;return weiter(true)},function(e){LIEF.t=null;throw e}));return weiter(erst)}
function weiter(erst){var h=aktuell(),o=offen();if(!o&&root.AT3FREMDARENAUI)root.AT3FREMDARENAUI.fordern(null);
 if(S&&(!o||S.h.id!==o.id)&&S.st!=='geht'&&S.st!=='bringt'){S.umsonst=true}else if(S&&!o&&S.st==='bringt')boteWeg();
 if(FEN&&FEN.h&&FEN.art==='forderung'&&(!o||o.id!==FEN.h.id)&&!FEN.wart)zeigeText(t('vorbei'));
 if(!h){zettel(null);tafelNeu();return Promise.resolve()}
 clearTimeout(UHRT);if(!O.bereit()){UHRT=setTimeout(function(){weiter(erst).catch(warn)},1500);return Promise.resolve()}
 return hole(h).then(function(X){var x=aktuell();if(!x||x.id!==h.id||x.st!==h.st)return;DA[h.id]=X;anmelden();
  if(x.st)return haenge(x);root.AT3FREMDARENAUI.fordern({id:x.id,k:x.k,gk:x.gk,s:x.s,ort:X.ort,name:X.schule,n:x.n});
  if(GEHAENGT===x.id||S&&S.h.id===x.id){tafelNeu();return}
  if(erst&&tick()-(x.um==null?-1e9:x.um)>FRISCH||!root.L4||!root.AT3KUNDEN)return haenge(x);bringe(x,X)},
  function(e){warn(e);UHRT=setTimeout(function(){weiter(erst).catch(warn)},4000)})}
function tick(){var Z=O.kern.zustand;return Z?Z.tick|0:0}

// ── Zeile in der Missionstafel ──
function anmelden(){var L=root.L4MISSION;if(ANG||!L||!L.art)return;ANG=true;
 L.art({id:'challenge',gruppe:'forderung',gruppenName:t('gruppe'),knopf:t('zeile.knopf'),still:true,zeigt:function(){var h=aktuell();return !!h&&GEHAENGT===h.id&&!!DA[h.id]},
  name:function(){var h=aktuell(),X=DA[h.id];return h.st?t('brief.name',{schule:X.schule}):t('zeile.name',{schule:X.schule,ort:X.ort})},
  text:function(){var h=aktuell(),X=DA[h.id];return h.st?t('brief.text'):t('zeile.text',{n:h.n,arena:X.arena,gold:h.preis})},
  bereit:function(){var h=aktuell();return h?{ja:true,rot:!h.st&&rest(h)<1,warum:h.st?t('brief.stand'):tn('rest',rest(h))}:{ja:false}},
  oeffne:function(){return lies().then(function(){return{ok:true}})}})}
function tafelNeu(){var L=root.L4MISSION,id=L&&L.offen&&L.offen();if(!id)return;var k=D.querySelector('#ludus4 .l4karte');if(k&&!k.hidden&&k.dataset.id===id&&k.querySelector('.l4m-liste')){var a=k.querySelector('.l4m-liste').scrollTop;L.tafel(id);k.querySelector('.l4m-liste').scrollTop=a}}

// ── Zettel an der Tafel ──
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function maleZettel(g,brief){var i;R(g,3,5,18,21,'#2e2014');R(g,2,4,18,21,'#fbf1d2');R(g,2,4,18,1,'#fffbe8');R(g,18,5,2,20,'#e4d3a4');      // Papier heller als alle alten Zettel, unten ausgefranst
 for(i=0;i<18;i+=3)R(g,2+i,24+(i*7%3?1:0),2,1,'#fbf1d2');R(g,2,4,2,1,'#7a5c3a');R(g,19,23,1,2,'#7a5c3a');
 for(i=0;i<(brief?5:4);i++)R(g,4,10+i*2,13-(i*5%4),1,'#6d5a3c');
 if(brief){R(g,9,3,3,3,'#3a3430');R(g,10,3,1,1,'#b9b2a4');R(g,5,21,6,2,'#8f1a10');R(g,6,20,4,1,'#c23a26');return}
 R(g,4,8,14,1,'#8f1a10');R(g,8,18,7,6,'#8f1a10');R(g,9,17,5,8,'#8f1a10');R(g,9,18,4,4,'#c23a26');R(g,10,19,2,1,'#e98a72');      // rotes Siegel
 R(g,10,5,2,3,'#d8dcdc');R(g,10,5,1,3,'#fff');R(g,7,3,8,2,'#22150c');R(g,8,3,6,1,'#c9a24a');R(g,10,0,2,3,'#5a2f1a');R(g,9,0,4,1,'#c9a24a')}      // Dolch statt Nagel
function zettel(h){var L=root.L4,b=root.L4MISSION&&root.L4MISSION.bild;if(!L)return;L.entferne(ZID);if(!h||!b)return;
 L.bild({id:ZID,x:b.x+33,y:b.y+b.h-4-Math.round((b.h-4)*.68),w:24,h:28,fy:b.fy+.4,ebene:'sortiert',fuss:b.fuss,male:function(g){maleZettel(g,!!h.st)}})}
function haenge(h){GEHAENGT=h.id;anmelden();zettel(h);tafelNeu()}

// ── Bote ──
var TRACHT={h:171,w:62,age:31,cloth:'#a8382a',kopf:'kappe',farbe:['#e0d2a8','#f6ecc8'],sack:1};
function bringe(h,X){boteWeg();S={h:h,X:X,st:'bringt',t:0,x:0,y:0,dir:0,col:8,d:0,weg:0,b:null,fig:null,uhr:0,z:Date.now()};var K=root.AT3KUNDEN;K.LOOK.bote=TRACHT;var q=S;
 K.streifen({name:t('bote.name'),art:'bote',kauft:[]},null).then(function(b){q.b=b},function(e){warn(e);if(S===q){boteWeg();if(offen()&&offen().id===h.id)haenge(offen())}});
 O.info(t('info',{ort:X.ort}));S.uhr=setInterval(function(){try{schritt()}catch(e){warn(e);var o=offen();boteWeg();if(o)haenge(o)}},66)}
function boteWeg(){if(!S)return;clearInterval(S.uhr);if(S.blase)root.L4.zeige(S.blase,null);root.L4.entferne(ID);S=null}
function pfad(P){var p={pt:P,l:[0],len:0};for(var i=1;i<P.length;i++){p.len+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);p.l.push(p.len)}return p}
// Straße herauf (linke Seite wie die Kunden), durchs Tor, an der Tafel vorbei auf ihre linke Seite (rechts stünde er hinter dem Turm)
function strecke(hin){var A=root.L4MARKT?root.L4MARKT.ankunft:{x:804,y:root.L4.H-20},b=root.L4MISSION.bild,P=[[A.x,A.y],[A.x,1440],[790,1400],[790,1300],[772,1268],[b.x+b.w+4,b.fy+6],[b.x-9,b.fy+6]];if(!hin){P=P.slice().reverse();P[P.length-1]=[760,A.y];P[P.length-2]=[762,1640]}return pfad(P)}
function sage(s,ms,bei){var L=root.L4;if(!L.zeige||!S.fig)return;if(S.blase)L.zeige(S.blase,null);S.blase={x:Math.round(S.x),y:Math.round(S.y-L.MASS-8)};var z=S;L.zeige(S.blase,s,{ms:ms,breit:150,bei:bei,wer:L.sprecher&&L.sprecher(z,function(){return{x:z.x,y:z.y-L.MASS-8}})});O.sprich(s)}
function frei(p){var K=root.AT3KUNDEN,N=root.L4NPC,m=N&&N.modus?N.modus():'';try{return m!=='einzug'&&m!=='auszug'&&K.wegFrei(p,0,K.andere(null))}catch(e){return true}}
function lauf(dt){var a;S.d+=GEHT*dt;S.weg+=GEHT*dt;a=root.AT3KUNDEN.auf(S.pf,S.d);if(Math.abs(a.dx)>.5)S.dir=a.dx<0?1:0;S.x=a.x;S.y=a.y;S.col=Math.floor(S.weg/4.2)&7;return S.d>=S.pf.len}
function los(p,st){S.pf=p;S.d=0;S.st=st;S.t=0}
function setze(){if(S.fig){S.fig.x=Math.round(S.x);S.fig.y=S.fig.fy=Math.round(S.y);root.L4.neuZeichnen()}}
function schritt(){var L=root.L4,j=Date.now(),dt=Math.min(.2,(j-S.z)/1000),p,w;S.z=j;if(D.hidden||L.laeuft&&!L.laeuft())return;S.t+=dt;w={ort:S.X.ort,schule:S.X.schule,mann:mann(S.h.n)};
 if(S.st==='bringt'){if(!S.b||!root.L4MISSION)return;p=strecke(true);if(!frei(p)&&S.t<12)return;S.x=p.pt[0][0];S.y=p.pt[0][1];
  S.fig=L.figur({id:ID,art:'bote',name:t('bote.name'),x:S.x,y:S.y,fy:S.y,bw:64,bh:96,tw:22,th:62,male:maleBote,tippen:function(){return tippBote()}});los(p,'kommt');return}
 if(S.st==='kommt'){if(!S.ruf&&S.d>585){S.ruf=1;S.halt=S.t+3;sage(t('bote.kommt',w,S.h.id),2900)}if(S.halt&&S.t<S.halt){S.col=S.t%1>.6?10:8;setze();return}      // vor dem Tor bleibt er stehen und ruft
  if(lauf(dt)){S.st='nagelt';S.t=0;S.dir=0;S.col=8}setze();return}
 if(S.st==='nagelt'){S.dir=0;S.col=S.t%.5<.25?10:8;if(S.t>1.6){var o=offen();if(o&&o.id===S.h.id){haenge(o);sage(t('bote.haengt',w,S.h.id),4200,.86)}S.st='steht';S.t=0;S.col=8}setze();return}
 if(S.st==='steht'){S.col=S.t%3>2.2?10:8;if(S.t>4.4&&(frei(p=strecke(false))||S.t>16))los(p||strecke(false),'geht');setze();return}
 if(S.st==='geht'){if(lauf(dt)){boteWeg();return}setze()}}
function maleBote(g){if(!S||!S.b||!S.fig)return;var b=S.b,x=S.fig.x,y=S.fig.fy;g.drawImage(b.bild,S.col*b.cw,S.dir*b.ch,b.cw,b.ch,x-b.ax,y-b.ay,b.cw,b.ch);
 if(GEHAENGT!==S.h.id){var r=S.dir?-1:1,h=S.col<8&&(S.col&3)>1?1:0,X=x+(r>0?5:-13),Y=y-31+h;R(g,X-1,Y-1,10,12,'#22150c');R(g,X,Y,8,10,'#fbf1d2');R(g,X+2,Y+5,4,4,'#8f1a10')}}      // den Brief trägt er vor sich her
function tippBote(){var h=offen();if(h&&GEHAENGT===h.id){lies().catch(warn);return true}var k=D.querySelector('#ludus4 .l4karte');if(!k)return false;k.innerHTML='';var z=el('button','l4zu','×');z.setAttribute('aria-label','Close');k.appendChild(z);k.appendChild(el('b','',t('bote.name')));k.appendChild(el('p','',t('bote.karte')));k.dataset.id='';k.hidden=false;return true}

// ── Der Brief ──
var CSS='#ap12{position:fixed;inset:0;z-index:58;display:flex;align-items:center;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));background:rgba(18,10,6,.72);overflow:auto;font-size:21px;line-height:1.16;color:#2a1710}'+
 '#ap12 *{box-sizing:border-box}#ap12 .bl{position:relative;width:100%;max-width:430px;margin:auto;padding:22px 18px 24px;background:#f3e2b8;clip-path:polygon(0 1%,7% 0,16% .8%,29% 0,43% .7%,58% 0,71% .9%,86% .1%,100% .8%,99.2% 13%,100% 31%,99% 52%,100% 74%,99.3% 98.6%,90% 100%,81% 98.9%,66% 100%,52% 99%,37% 100%,24% 99%,11% 100%,.6% 99%,0 81%,.8% 60%,0 38%,.7% 17%)}'+
 '#ap12 .zu{position:absolute;top:10px;right:10px;width:48px;height:48px;padding:0;font:inherit;font-size:30px;line-height:40px;background:#e2cc9a;border:3px solid #2a1710;color:#2a1710;cursor:pointer}'+
 '#ap12 .kopf{display:flex;gap:12px;align-items:center;padding-right:54px;min-height:84px}#ap12 canvas{width:100px;height:84px;flex:none;border:3px solid #8f1a10;image-rendering:pixelated;background:#1c1712}#ap12 h2{margin:0;font-size:25px;line-height:26px;font-weight:normal;color:#8f1a10;overflow-wrap:anywhere}#ap12 h2 small{display:block;font-size:20px;line-height:22px;color:#2a1710}'+
 '#ap12 .sag{margin:14px 0 8px;font-size:25px;line-height:29px}#ap12 .bes{margin:0 0 12px;color:#5b4330}#ap12 dl{display:grid;grid-template-columns:64px 1fr;gap:7px 10px;margin:0;padding:10px 0;border-top:2px dotted #a88a58;border-bottom:2px dotted #a88a58}#ap12 dt{color:#8f1a10}#ap12 dd{margin:0}#ap12 dd small{display:block;font-size:18px;line-height:20px;color:#5b4330}#ap12 dd.gold{font-size:28px;line-height:28px}'+
 '#ap12 .leise{margin:12px 0;font-size:19px;line-height:21px;color:#5b4330}#ap12 .kn{position:sticky;bottom:0;display:flex;gap:10px;padding:6px 0;background:#f3e2b8}#ap12 .kn button{flex:1;min-height:56px;font:inherit;font-size:25px;cursor:pointer;border:3px solid #2a1710;background:#e2cc9a;color:#2a1710}#ap12 .kn .ja{flex:1.6;background:#8f1a10;color:#fbeecb}#ap12 .kn button:disabled{opacity:.5;cursor:default}#ap12 button:focus-visible{outline:3px solid #2a1710;outline-offset:2px}';
function knopf(k,s,f){var b=el('button',k,s);b.type='button';b.onclick=f;return b}
function lies(){var h=aktuell();if(!h||FEN)return Promise.resolve(false);if(!D.getElementById('ap12Css')){var c=el('style');c.id='ap12Css';c.textContent=CSS;D.head.appendChild(c)}
 var w=el('div'),b=el('div','bl');w.id='ap12';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.appendChild(b);FEN={w:w,b:b,h:h,art:h.st?'brief':'forderung',vor:D.activeElement};b.appendChild(el('p','',t('laedt')));D.body.appendChild(w);O.pause();
 w.addEventListener('click',function(e){if(e.target===w)zu()});FEN.taste=function(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();zu()}};D.addEventListener('keydown',FEN.taste,true);
 var F=FEN;return hole(h).then(function(X){if(FEN!==F)return true;F.X=X;if(h.st)spott(X,h,'frist');else forderung(X,h);return true},function(e){warn(e);if(FEN===F)zeigeText(t('fehler'));return true})}
function zu(){if(!FEN)return;var F=FEN;FEN=null;D.removeEventListener('keydown',F.taste,true);F.w.remove();O.weiter();if(F.vor&&F.vor.focus)try{F.vor.focus({preventScroll:true})}catch(e){}
 if(F.kopf)O.anschluss().then(function(KA){return KA.nahbild({id:'ap12',weg:1},'',O.v)}).catch(function(){})}
function leer(){var b=FEN.b;b.textContent='';var z=knopf('zu','×',zu);z.setAttribute('aria-label',t('spaeter'));b.appendChild(z);return b}
function zeigeText(s){if(!FEN)return;var b=leer(),k=el('div','kn'),p=el('p','sag',s);p.style.paddingRight='54px';b.appendChild(p);k.appendChild(knopf('',t('spaeter'),zu));b.appendChild(k)}
function kopf(b,X){var k=el('div','kopf'),c=el('canvas'),h=el('h2','',X.schule);c.width=GB;c.height=GH;c.setAttribute('role','img');c.setAttribute('aria-label',X.kopf.name);h.appendChild(el('small','',t('von',{ort:X.ort})));k.appendChild(c);k.appendChild(h);b.appendChild(k);gesicht(c,X)}
// Einer aus der Schule, wie er schaut: dasselbe Nahbild wie in der Arenakarte
function gesicht(c,X){var F=FEN;if(X.bild){c.getContext('2d').drawImage(X.bild,0,0);return}Promise.all([O.anschluss(),O.skript('gesicht.js','AT3GESICHT')]).then(function(r){var Q=root.AT3GESICHT,kn;if(!Q||Q.AUS||!r[0].nahbild)return;kn=Q.knapp(X.kopf.g);F.kopf=true;
  return r[0].nahbild({id:'ap12',g:kn,gs4:1,t:0,yaw:0,eng:1,ku:kn.ku,mood:'angry'},'',O.v).then(function(n){if(!n||!n.bild)return;var b=X.bild=el('canvas');b.width=GB;b.height=GH;b.getContext('2d').drawImage(n.bild,36,0,GB,GH,0,0,GB,GH);n.bild.close();c.getContext('2d').drawImage(b,0,0)})}).catch(warn)}
function forderung(X,h){var b=leer(),d=el('dl'),k=el('div','kn'),G=O.glad(),U=root.AT3FREMDARENAUI,n=U.kader(G).filter(function(x){return !x.grund}).length,voll=(G.fa.zug||[]).length>=(G.fa.maxz||3),r=rest(h),tg=X.tage==null?-1:Math.round(X.tage),ja;
 function reihe(a,s,l,kl){var x=el('dd',kl||'',s);if(l)x.appendChild(el('small','',l));d.appendChild(el('dt','',a));d.appendChild(x)}
 kopf(b,X);b.appendChild(el('p','sag','“'+t(h.grund,{opfer:X.opfer},h.id+h.gk)+'”'));b.appendChild(el('p','bes',X.bes));
 reihe(t('wo'),X.arena,tg<0?t('wo.weg0',{stufe:h.stufe,name:stufenName(h.stufe)}):t('wo.weg',{stufe:h.stufe,name:stufenName(h.stufe),tage:tn('tage',tg)}));
 reihe(t('wer'),t('wer.text',{mann:mann(h.n)}).replace(/(\d+) (man|men) of theirs$/,'$1 of theirs'));var HR=root.AT3HAUSREGEL,hr=X.regel&&HR?HR.text(X.regel):null;if(hr)reihe(HR.tx('hr.brief'),hr.name,hr.satz);reihe(t('preis'),t('preis.text',{gold:h.preis.toLocaleString('en-US')}),t('preis.leise'),'gold');reihe(t('bis'),tn('noch',r),t('bis.leise'));b.appendChild(d);
 b.appendChild(el('p','leise',voll?t('voll'):n<h.n?t('zuwenig',{n:h.n,frei:n}):t('frei')));
 k.appendChild(knopf('nein',t('nein'),function(){nein(X,h)}));ja=knopf('ja',t('ja'),function(){annehmen(h)});ja.disabled=voll||n<h.n;k.appendChild(ja);b.appendChild(k);(ja.disabled?k.firstChild:ja).focus({preventScroll:true});O.sprich(t(h.grund,{opfer:X.opfer},h.id+h.gk))}
function annehmen(h){zu();var o=offen();if(!o||o.id!==h.id)return;var V=root.AT3VB;if(V&&V.an&&V.ansicht!=='welt')V.zeige('welt');Promise.resolve(O.oeffne(h.k)).catch(warn)}
function nein(X,h){FEN.wart=true;O.kern.befehl('hfNein',{id:h.id});spott(X,h,'absage')}
function spott(X,h,art){var b=leer(),k=el('div','kn'),s=t(art,{},h.id+h.gk);FEN.art='brief';kopf(b,X);b.appendChild(el('p','sag','“'+s+'”'));k.appendChild(knopf('',t('weg'),function(){if(art==='frist')O.kern.befehl('hfBrief',{id:h.id});zu()}));b.appendChild(k);k.firstChild.focus({preventScroll:true});O.sprich(s)}

root.AT3FORDERUNGUI={meld:meld,lies:lies,zu:zu,offen:function(){return !!FEN},bote:function(){return S?{st:S.st,x:S.x,y:S.y,d:S.d}:null},haengt:function(){return GEHAENGT},daten:function(){var h=aktuell();return h?DA[h.id]||null:null},texte:function(j){if(j)T=j;return T}};
})(typeof self!=='undefined'?self:this);
