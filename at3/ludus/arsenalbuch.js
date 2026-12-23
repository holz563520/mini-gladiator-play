// WAS DIE DATEI TUT: Namen und Schau des großen Arsenals (ARSENAL_FAHRPLAN.md, Schritt NG8): self.AT3ARSENALBUCH. Seltenheit in Worten, Ehrenplatz, Verzeichnis, Tagesbericht.
// · Name, Stufe und Satz stehen fertig am Stück: ng = [Name, Stufe, Satz] (waffen.js schild; Listen nur [Name, Stufe]). Hier wird daraus Text: name(s), selten(stufe), unter(s) („Solid, a cut above · gladius“).
// · Ehrenplatz: die 78 Legendären und die 26 Turnierpreise (waffen.js ehre), oben im Blatt der Waffenkammer (ehreHtml) und als Marmorpodest unten in der Eingangshalle (mit, setzen). Eine Rüstung zählt als ein Satz.
// · Verzeichnis: Ansicht 'buch' im Blatt von waffenliste.js: was man schon hatte mit Bild und Name, der Rest als Schatten ohne Namen, Zähler „12 of 78“. Gezeigt wird immer nur ein Regal (20 Stücke) oder eine Sonderseite.
// · Weltkern-Teil (auch Node): daten(z) = alle Stücke fürs Verzeichnis, fuerBericht(z, tag) = benannte Stücke, die an diesem Tag kamen (Feld ng im Tagesbericht), putz(R) prüft es beim Laden.
//   Gemerkt wird in z.wk.ng {Nummer: Tag} (waffen.js). Namen von Stücken, die man nie hatte, verlassen den Weltkern nicht.
// · Kosten: geschlossen nichts, unten ein fertiges Bild und zwei Flammen. Bilder kommen aus dem Bildspeicher von waffenliste.js. Texte sprache/arsenal-en.json.
// · GU9 (GUERTEL_FAHRPLAN.md): eigenes Regal „Belts“ mit den 27 Gürteln; die sechs aus den Truhen zählen bei den Legendären, die drei Turnierpreise bei den Preisen. Ihre Zeile hat hinten noch den Stoff. ?gu9=0: ohne Gürtel.
// Notausschalter ?ng8=0 oder ?ng=0: überall die alten Namen, kein Ehrenplatz, kein Verzeichnis; gemerkt wird weiter. Test tests/at3-ng8.cjs, tests/at3-ng8-browser.cjs.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&!!module.exports,AUS=/[?&]ng8?=0(?![0-9])/.test(root.location&&root.location.search||''),RANG={T:0,'6++':1,'6+':2,'6':3},MAXB=8;
function rang(st){return RANG[st]!=null?RANG[st]:4+(6-parseInt(st,10))*2-(st.length>1?1:0)}      // seltenste zuerst
function modul(g,f){return root[g]||(NODE?require('../'+f):null)}

// ══════ Weltkern und Node ══════
// {leg:[da, 78], preis:[da, 26], n, da, stuecke:[[Nummer, Klasse, Stufe, gezeichnet, Tag oder null, Name, Satz]]}; Name und Satz nur, wenn man es schon hatte
function daten(z){var A=modul('AT3ARSENAL','arsenal.js'),W=modul('AT3WAFFEN','waffen.js');if(!A&&typeof root.importScripts==='function'&&W&&W.arsenal)A=W.arsenal();if(AUS||!A||!z.wk)return null;var B=z.wk.ng||{},R={leg:[0,0],preis:[0,0],n:0,da:0,stuecke:[]};
 A.alle().concat(A.guertel()).forEach(function(nr){var e=A.eintrag(nr),t=B[nr],hat=t!=null,k=e.stufe==='T'?R.preis:e.q===6?R.leg:null;R.n++;if(hat)R.da++;if(k){k[1]++;if(hat)k[0]++}
  R.stuecke.push([nr,e.def||e.material,e.stufe,A.da(nr)?1:0,hat?Math.max(0,t):null,hat?e.name:'',hat?A.satz(nr):'']);if(e.def==='belt')R.stuecke[R.stuecke.length-1].push(e.material)});return R}
// Benannte Stücke dieses Tages: zum ersten Mal gesehen oder heute geschmiedet, erbeutet, gekauft. → {l:[[Name, Stufe, Satz, neu]], m: weitere} oder null
function fuerBericht(z,tag){var W=modul('AT3WAFFEN','waffen.js'),wk=z.wk,M={},L=[];if(AUS||!W||!W.schild||!wk||!wk.ng)return null;
 function dazu(nr,neu){if(!M[nr]){var g=W.schild({modell:nr});if(g){M[nr]=[g[0],g[1],g[2],neu];L.push(M[nr])}}}
 Object.keys(wk.ng).forEach(function(nr){if(wk.ng[nr]===tag)dazu(nr,1)});wk.teile.forEach(function(s){if(s.modell&&s.forgedDay===tag)dazu(s.modell,0)});
 if(!L.length)return null;L.sort(function(a,b){return rang(a[1])-rang(b[1])||b[3]-a[3]||(a[0]<b[0]?-1:1)});return{l:L.slice(0,MAXB),m:Math.max(0,L.length-MAXB)}}
function txt(s,n,leer){return typeof s==='string'&&s.length<=n&&(leer||s.length>0)}
function putz(R){var g=R.ng,ok=g&&typeof g==='object'&&Array.isArray(g.l)&&g.l.length>0&&g.l.length<=MAXB&&g.m===Math.floor(g.m)&&g.m>=0&&g.m<1e6&&g.l.every(function(e){return Array.isArray(e)&&e.length===4&&txt(e[0],80)&&/^([0-6]|[0-5]\+|6\+\+?|T)$/.test(e[1])&&txt(e[2],200,true)&&(e[3]===0||e[3]===1)});if(!ok)delete R.ng}

// ══════ Texte (Hauptkern) ══════
var TX=null,D=root.document;
function t(k,w){var s=TX&&TX[k]!=null?TX[k]:'';return w?String(s).replace(/\{(\w+)\}/g,function(m,n){return w[n]!=null?w[n]:m}):String(s)}
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function selten(st){st=String(st||'');if(!TX||!st)return '';if(st==='T')return t('preis');if(/^6\+/.test(st))return t('ueber');var g=TX.guete[parseInt(st,10)]||'';return st.length>1?t('zwischen',{g:g}):g}
function art(def){return TX&&TX.stueck[def]||def}
function name(s){return s&&s.ng?s.ng[0]:''}
function unter(s){return s&&s.ng?[selten(s.ng[1]),art(s.def)].filter(Boolean).join(' · '):''}
function farbe(st){return st==='T'?'t':/^6/.test(st)?'l':String(st).length>1?'z':'n'}
// Zeile mit Seltenheit und Satz für Waffenbrief, Schmiede und Bericht
function satzHtml(s){return s&&s.ng&&TX?'<span class="ng8s ng8-'+farbe(s.ng[1])+'">'+ESC(unter(s))+'</span>'+(s.ng[2]?'<q class="ng8q">'+ESC(s.ng[2])+'</q>':''):''}
// Tagesbericht: Abschnitt vor „Lessons learned“, die Gefallenen bleiben oben
function berichtHtml(h,R,vor){var g=R.ng;if(!g||!TX)return h;stil();var a='<h4>'+ESC(t('bericht'))+'</h4>'+g.l.map(function(e){return '<p class="lb2z"><b>'+ESC(e[0])+'</b> <span class="ng8s ng8-'+farbe(e[1])+'">'+ESC(selten(e[1]))+'</span>'+(e[3]?' <i class="ng8neu">'+ESC(t('neu'))+'</i>':'')+(e[2]?'<br><q class="ng8q">'+ESC(e[2])+'</q>':'')+'</p>'}).join('')+(g.m?'<p class="lb2z leise">'+ESC(t('bericht.mehr',{n:g.m}))+'</p>':'');
 var i=vor?h.indexOf('<h4>'+vor):-1;return i<0?h+a:h.slice(0,i)+a+h.slice(i)}

// ══════ Ehrenplatz im Blatt ══════
function LI(){return root.AT3WAFFENLISTE}
var EHRE=[];
function ehreHtml(u){if(AUS||!TX)return '';stil();EHRE=u.ehre||[];var h='<button class="knopf wk4breit" data-wk4="ng8buch">'+ESC(t('buch'))+'</button><h3>'+ESC(t('ehre'))+'<small>'+ESC(t('ehre.sub'))+'</small></h3>';
 if(!EHRE.length)return h+'<p class="leise ng8leer">'+ESC(t('ehre.leer'))+'</p>';
 return h+'<div class="ng8ehre">'+EHRE.map(function(s,i){return '<button class="ng8e ng8-'+farbe(s.ng[1])+'" data-wk4="brief" data-id="'+ESC(s.id)+'"><canvas width="112" height="128" data-ng8="'+i+'"></canvas><span><b>'+ESC(s.ng[0])+'</b><i>'+ESC(selten(s.ng[1])+' · '+(s.kind==='armor'?s.def==='belt'?stoff(s.mat):t('satz',{n:s.stk}):art(s.def)))+'</i>'+(s.ng[2]?'<q>'+ESC(s.ng[2])+'</q>':'')+(s.pid?'<em>'+ESC(t('aus',{wer:s.wer||t('jemand')}))+'</em>':'')+'</span></button>'}).join('')+'</div>'}
function ehreBild(){var L=LI(),P=D&&D.getElementById('wk4');if(!L||!P)return;P.querySelectorAll('.ng8ehre canvas').forEach(function(c){var s=EHRE[+c.dataset.ng8];if(s)L._.malen(c,s,1.5)})}

// ══════ Verzeichnis (Ansicht 'buch') ══════
var KLASSEN=['dagger','short','gladius','long','greatsword','axe','doubleaxe','throwaxe','club','mace','hammer','spear','trident','halberd','javelin','net','bow','crossbow','buckler','smallshield','roundshield','scutum','tower','leather','medium','metal','belt'];
var B=null,SEITE='',AUFNR='',NR=0,MESS={bauMs:0,bauMax:0};
var GUT={T:6};
function leib(){return LI()._.el('.wk4leib[data-s="buch"]')}
function stueck(r){if(r[7])return{kind:'armor',def:'belt',mat:r[7],q:r[2]==='T'?6:parseInt(r[2],10),zustand:100,stufe:0,modell:r[0]};var ru=r[0][1]==='r',sch=r[0][1]==='s',q=GUT[r[2]]!=null?GUT[r[2]]:parseInt(r[2],10);return{kind:ru?'armor':sch?'shield':'weapon',def:ru?'helm':r[1],mat:ru?r[1]:'',q:q,zustand:100,stufe:0,modell:r[3]?r[0]:undefined}}
function oeffne(){B=null;SEITE='';AUFNR='';stil();LI()._.titel(t('buch'),'');leib().innerHTML='<p class="leise">'+ESC(t('laedt'))+'</p>';return hole()}
function hole(){var nr=++NR;return LI()._.frage({was:'arsenal'}).then(function(r){if(nr!==NR)return;if(!r){leib().innerHTML='<p class="leise">'+ESC(t('buch.zu'))+'</p>';return}B=r;zeichne()})}
function frisch(){return hole()}
function auswahl(){return B.stuecke.filter(function(r){return SEITE==='leg'?/^6/.test(r[2]):SEITE==='preis'?r[2]==='T':r[1]===SEITE}).sort(function(a,b){return SEITE==='leg'||SEITE==='preis'?0:rang(b[2])-rang(a[2])||(a[0]<b[0]?-1:1)})}
function balken(a,b){return '<span class="wk4balken lang"><i style="width:'+Math.round(100*a/Math.max(1,b))+'%"></i></span>'}
function stoff(m){return TX.stoff&&TX.stoff[m]||art('belt')}      // GU9: „leather belt“
function sorte(r){return r[7]?stoff(r[7]):r[0][1]==='r'?klasseName(r[1]):art(r[1])}
function klasseName(k){return TX.klasse[k]||k}
function zeichne(){var t0=root.performance.now(),e=leib(),h='',y=e.scrollTop;if(!B)return;
 if(!SEITE){LI()._.titel(t('buch'),t('zahl',{a:B.da,b:B.n}));h='<p class="leise">'+ESC(t('buch.text'))+'</p><div class="ng8gross">'+[['leg','leg'],['preis','preise']].map(function(x){var z=B[x[0]];return '<button class="wk4r ng8g ng8-'+(x[0]==='leg'?'l':'t')+'" data-wk4="ng8seite" data-id="'+x[0]+'"><b>'+ESC(t(x[1]))+'</b><i>'+ESC(t('zahl',{a:z[0],b:z[1]}))+'</i><span>'+balken(z[0],z[1])+'</span></button>'}).join('')+'</div><div class="wk4gitter ng8k">';
  var Z={};B.stuecke.forEach(function(r){var q=Z[r[1]]||(Z[r[1]]=[0,0]);q[1]++;if(r[4]!=null)q[0]++});KLASSEN.forEach(function(k){var q=Z[k];if(q)h+='<button class="wk4r'+(q[0]?'':' leer')+'" data-wk4="ng8seite" data-id="'+k+'"><b>'+ESC(klasseName(k))+'</b><i>'+q[0]+'/'+q[1]+'</i></button>'});h+='</div>'}
 else{var L=auswahl(),da=L.filter(function(r){return r[4]!=null}).length;LI()._.titel(SEITE==='leg'?t('leg'):SEITE==='preis'?t('preise'):klasseName(SEITE),t('zahl',{a:da,b:L.length}));
  h='<div class="ng8tafel">'+L.map(function(r){var hat=r[4]!=null;return '<button class="ng8t ng8-'+farbe(r[2])+(hat?'':' fehlt')+'" data-wk4="ng8stueck" data-id="'+r[0]+'" aria-expanded="'+(AUFNR===r[0])+'"><canvas width="112" height="128" data-nr="'+r[0]+'"></canvas><b>'+ESC(hat?r[5]:t('fehlt'))+'</b><i>'+ESC(SEITE==='preis'||SEITE==='leg'?(SEITE==='leg'&&r[2].length>1?t('ueber')+' · ':'')+sorte(r):selten(r[2])+(r[7]?' · '+stoff(r[7]):''))+'</i></button>'+(AUFNR===r[0]?'<div class="ng8info"><b>'+ESC(hat?r[5]:t('fehlt.lang'))+'</b><span class="ng8s ng8-'+farbe(r[2])+'">'+ESC(selten(r[2])+' · '+sorte(r))+'</span>'+(hat?(r[6]?'<q class="ng8q">'+ESC(r[6])+'</q>':'')+'<span class="leise">'+ESC(t('seit',{n:r[4]}))+'</span>':'<span class="leise">'+ESC(t(r[2]==='T'?'wo.t':/^6/.test(r[2])?'wo.l':'wo'))+'</span>')+'</div>':'')}).join('')+'</div>'}
 e.innerHTML=h;e.scrollTop=y;bild();var ms=root.performance.now()-t0;MESS.bauMs=ms;if(ms>MESS.bauMax)MESS.bauMax=ms}
// Bilder: Gehabtes farbig, der Rest als Schatten auf dem Pergament
var RAF=0;
function bild(){if(!RAF)RAF=root.requestAnimationFrame(bildTeil)}      // höchstens 6 ms je Bild, von oben nach unten
function bildTeil(){RAF=0;if(!SEITE||!B||!LI().offen())return;var t0=root.performance.now(),M={},rest=false;B.stuecke.forEach(function(r){M[r[0]]=r});leib().querySelectorAll('canvas[data-nr]').forEach(function(c){var r=M[c.dataset.nr];if(!r||c._da||rest)return;if(root.performance.now()-t0>6){rest=true;return}if(!LI()._.malen(c,stueck(r),1.5))return;c._da=1;if(r[4]==null){var g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#4a3a28';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='source-over'}});if(rest)bild()}
function klick(a,b){var id=b.dataset.id;if(a==='ng8buch')LI().buch();else if(a==='ng8seite'){SEITE=id;AUFNR='';leib().scrollTop=0;zeichne()}else if(a==='ng8stueck'){AUFNR=AUFNR===id?'':id;zeichne()}}
function zurueck(){if(!SEITE)return false;SEITE='';AUFNR='';leib().scrollTop=0;zeichne();return true}

// ══════ Unten: Marmorpodest in der Eingangshalle ══════
var H=null,K=null,DA=[],KENN='',PX=366,PW=104,PH=100,FY=224;
function mit(h,k){H=h;K=k;KENN='';if(AUS||!TX)return;K.gehkarte.setze({x:PX-6,y:FY-22,w:PW+12,h:22},2);setzen(H.daten().ehre||[],true)}
function kenn(L){return L.length+'#'+L.slice(0,3).map(function(s){return[s.id,H.schluessel(s),s.pid||''].join(',')}).join(';')}
function setzen(L,immer){if(!K||!H||AUS||!TX)return;var k=kenn(L);if(k===KENN&&!immer)return;KENN=k;DA=L.slice();malen();if(!DA.length)return;var kk=K;H.bilderHolen(DA.slice(0,3)).then(function(){if(K===kk)malen()},function(e){if(root.console)console.warn('NG8 pictures:',e)})}
var PB=null;
function malen(){if(!K)return;if(PB)K.entferne('ng8-podest');PB=K.bild({id:'ng8-podest',x:PX,y:FY-PH,w:PW,h:PH+2,fy:FY,fuss:{x:PX+4,y:FY-14,w:PW-8,h:14},male:podest});
 K.ort({id:'wk-ehre',name:t('ehre'),sub:DA.length?DA.slice(0,3).map(function(s){return s.ng[0]}).join(' · ')+(DA.length>3?' '+t('mehr',{n:DA.length-3}):''):t('ehre.leer'),platzhalter:false,rect:{x:PX,y:FY-PH,w:PW,h:PH}});
 [9,PW-12].forEach(function(dx,j){var id='ng8-flamme-'+j,fx=PX+dx,fy=FY-31;K.entferne(id);if(!DA.length)return;K.leben({id:id,rect:{x:fx-2,y:fy-7,w:7,h:8},fps:8,ebene:'sortiert',fy:FY+.3,male:function(g,z){if(H.fern())return;var f=H.hs(z*8|0,j+3,83),hh=3+(f*3|0);H.R(g,fx+(f>.7?1:0),fy-hh,2,hh,'#f09a2c');H.R(g,fx+1,fy-hh+1,1,hh-1,'#fbe7a0')}})})}
function podest(g){var R=H.R,G=H.GOLD,i,n;R(g,2,PH-3,PW-4,4,'rgba(0,0,0,.45)');
 R(g,6,9,PW-12,64,'#120a05');R(g,8,11,PW-16,60,'#24122e');for(i=0;i<PW-16;i+=4)R(g,8+i,11,1,60,'rgba(0,0,0,.28)');for(i=2;i<PW-16;i+=8)R(g,8+i,11,1,60,'rgba(190,130,220,.12)');      // Samt in Falten
 [[6,9,PW-12,2],[6,71,PW-12,2],[6,9,2,64],[PW-8,9,2,64]].forEach(function(b){R(g,b[0],b[1],b[2],b[3],G[1]);R(g,b[0],b[1],b[2],1,G[0])});[[6,9],[PW-8,9],[6,71],[PW-8,71]].forEach(function(p){R(g,p[0],p[1],2,2,G[2])});
 for(n=0;n<3;n++){var s=DA[[0,1,2][n]],cx=[52,22,82][n];if(!s){R(g,cx-1,22,3,3,H.EISEN[1]);R(g,cx,22,1,1,H.EISEN[2]);continue}var b=H.teil(s);if(!b){R(g,cx-1,22,3,34,'rgba(150,150,150,.4)');continue}
  var f=Math.min(1,54/b.h,30/b.w),w=Math.max(1,Math.round(b.w*f)),h=Math.max(1,Math.round(b.h*f)),x=Math.round(cx-w/2),y=Math.round(41-h/2);g.save();if(s.pid){var a=H.abdruck(s);g.globalAlpha=.5;if(a)g.drawImage(a,0,0,b.w,b.h,x,y,w,h)}else g.drawImage(b.b,b.x,b.y,b.w,b.h,x,y,w,h);g.restore();
  if(s.pid){R(g,cx-10,50,20,9,'#1f140b');R(g,cx-9,51,18,7,'#e3d3a6');H.zeilen(g,[t('schild.aus')],cx,52,6,5,'#2a1a10')}}
 // Marmor: Platte, Sockel, Stufe
 R(g,4,73,PW-8,5,'#8e877a');R(g,4,73,PW-8,3,'#efe9dc');R(g,8,78,PW-16,13,'#8e877a');R(g,9,78,PW-18,12,'#d9d3c6');for(i=0;i<9;i++)R(g,12+(H.hs(i,1,57)*(PW-34)|0),79+(H.hs(i,2,57)*10|0),5+(H.hs(i,3,57)*8|0),1,'rgba(120,112,98,.35)');R(g,2,91,PW-4,7,'#8e877a');R(g,2,91,PW-4,4,'#efe9dc');R(g,2,94,PW-4,1,'#bdb6a8');
 H.messingSchild(g,16,80,PW-32,10,DA.length>3?t('schild.mehr',{n:DA.length-3}):t('schild'),8);H.messingSchild(g,24,2,PW-48,10,t('schild.oben'),8);
 [9,PW-12].forEach(function(x){R(g,x-1,73,5,2,H.MESSING[1]);R(g,x,69,3,5,'#e6dcc0');R(g,x+2,69,1,5,'#b9ad8c')})}
if(root.addEventListener&&D){root.addEventListener('ludus4u:zu',function(ev){if(ev.detail&&ev.detail.id==='waffenkammer'){K=H=PB=null;KENN=''}});
 root.addEventListener('ludus4u:tap',function(e){if(AUS||!e.detail||e.detail.id!=='wk-ehre'||e.defaultPrevented||!LI()||!LI().bereit())return;if(LI().zeige())e.preventDefault()})}

function stil(){if(!D||D.getElementById('ng8Css'))return;var c=D.createElement('style');c.id='ng8Css';c.textContent=
 '.ng8s{display:inline-block;color:var(--tinte2)}.ng8s.ng8-z{color:#2f5a3a}.ng8s.ng8-l{color:#7d1f1a}.ng8s.ng8-t{color:#7a4d00}.ng8q{display:block;font-style:italic;quotes:"“" "”"}.ng8q:before{content:"“"}.ng8q:after{content:"”"}.ng8neu{font-style:normal;white-space:nowrap;color:#f6ecd0;background:var(--blut);padding:0 5px}'+
 '#wk4 .ng8brief{text-align:center;margin:6px 0}#wk4 .ng8brief .ng8s{font-size:22px}#wk4 .ng8brief .ng8q{font-size:21px}#ws5 .ng8q{font-size:17px;line-height:1.1}#ws5 .ng8s{font-size:18px}'+
 '#wk4 .ng8ehre{display:grid;gap:6px}#wk4 .ng8e{display:flex;align-items:center;gap:10px;text-align:left;border:3px solid #a87a1e;box-shadow:inset 0 0 0 2px #e0b23c;background:#f3e2a6;color:var(--tinte);padding:8px;font-size:19px;line-height:1.1;cursor:pointer}#wk4 .ng8e canvas{width:56px;height:64px;flex:none;background:#3a1e48;border:2px solid #a87a1e}#wk4 .ng8e span>*{display:block;font-weight:normal;font-style:normal}#wk4 .ng8e b{font-size:23px;color:var(--blut)}#wk4 .ng8e i,#wk4 .ng8e em{font-size:18px;color:var(--tinte2)}#wk4 .ng8e q{font-size:18px;font-style:italic}#wk4 .ng8e.ng8-t b:before{content:"\\2605  ";color:#a87a1e}'+
 '#wk4 .ng8g .wk4balken{display:block;height:12px;border:2px solid var(--rand);background:var(--papier2)}#wk4 .ng8g .wk4balken i{display:block;height:100%;background:#a87a1e}#wk4 .ng8gross{display:grid;gap:6px;margin:8px 0 12px}#wk4 .ng8g{background:#f3e2a6;border:2px solid #a87a1e}#wk4 .ng8k .wk4r{min-height:48px;align-items:center}'+
 '#wk4 .ng8tafel{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:6px;padding:8px 0}#wk4 .ng8t{display:flex;flex-direction:column;align-items:center;gap:2px;background:var(--knopf-an);border:2px solid var(--rand);color:var(--tinte);padding:6px 3px;font-size:18px;line-height:1;cursor:pointer;min-width:0;content-visibility:auto;contain-intrinsic-size:auto 124px}#wk4 .ng8t canvas{width:56px;height:64px}#wk4 .ng8t b{font-weight:normal}#wk4 .ng8t i{font-style:normal;font-size:16px;color:var(--tinte2)}#wk4 .ng8t.fehlt{background:var(--papier2);border-style:dashed}#wk4 .ng8t.fehlt canvas{opacity:.55}#wk4 .ng8t.ng8-l:not(.fehlt),#wk4 .ng8t.ng8-t:not(.fehlt){background:#f3e2a6;border-color:#a87a1e;box-shadow:inset 0 0 0 2px #e0b23c}#wk4 .ng8t[aria-expanded=true]{outline:3px solid var(--blut)}'+
 '#wk4 .ng8info{grid-column:1/-1;border:2px solid var(--rand);background:var(--papier);padding:8px 10px}#wk4 .ng8info>*{display:block}#wk4 .ng8info b{font-weight:normal;font-size:24px;color:var(--blut)}';D.head.appendChild(c)}
var BEREIT=Promise.resolve(false);
if(D&&!NODE&&D.currentScript&&D.currentScript.src&&!AUS){var SK=D.currentScript.src,v=(SK.match(/[?&]v=([^&#]+)/)||[])[1]||'';BEREIT=root.fetch(SK.replace(/[^/?#]*([?#].*)?$/,'')+'../sprache/arsenal-en.json'+(v?'?v='+v:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j;stil();return true}).catch(function(e){if(root.console)console.warn('NG8 texts:',e);return false})}

var P={daten:daten,fuerBericht:fuerBericht,putz:putz,rang:rang,texte:function(j){if(j)TX=j;return TX},t:t,selten:selten,name:name,unter:unter,satzHtml:satzHtml,berichtHtml:berichtHtml,ehreHtml:ehreHtml,ehreBild:ehreBild,oeffne:oeffne,frisch:frisch,bild:bild,klick:klick,zurueck:zurueck,mit:mit,setzen:setzen,mess:MESS,laden:BEREIT,an:function(){return !AUS&&!!TX},lage:function(){return{seite:SEITE,auf:AUFNR,daten:B}},get AUS(){return AUS},aus:function(x){AUS=!!x}};
if(NODE)module.exports=P;else root.AT3ARSENALBUCH=P;
})(typeof self!=='undefined'?self:this);
