// WAS DIE DATEI TUT: „Die Faust des Lanista“ (AT3 Schritt N14b2, AT3_WIRTSCHAFT.md 8 Punkt 4, Q22). Eine große Pixel-Faust mit Siegelring und Narben (Kartei
// faust-offen/-packt/-haelt, AT3-64) greift von oben zu und packt eine Figur am Kragen; sie hängt, strampelt, schimpft und baumelt beim Verschieben der Karte.
// Antippen der Karte setzt sie ab: die Faust öffnet sich, die Figur plumpst in den Staub, staunt kurz und geht von dort weiter.
// Ablauf aus 2.0 übernommen (welt-leben.js Pinzette: greifen, heben, tragen, senken, loslassen, staunen), Bild, Name und Sätze neu (sprache/faust-en.json).
// Wer: eigene Gladiatoren (Arbeiter, personen.js) und, nach Q22 (Empfehlung ohne Rückfrage: ja), Parkgäste und gehende Zuschauer. Nicht: zur Arena Gerufene
// (im Kampf), auf einem Angriff, Sitzende. Bedienung: Figur lange drücken (Finger oder Maus) oder Knopf „Grab by the collar“ auf ihrer Karte; am Handy bleibt
// die Figur im Bild hängen und die Karte wird darunter gewischt, mit der Maus folgt die Faust dem Zeiger; Antippen setzt ab, „Put back“/Esc stellt zurück.
// Wirkung: Gladiatoren werden im Weltkern versetzt (Befehl faust → personen.js faust: Laufendes wie bei Unterbrechungen übergeben, Ware abgelegt, nichts geht
// verloren, kurz staunen). Gäste nur im Bild (ihr Weg gehört parkbetrieb.js/besucher.js): abgesetzt staunen sie und gehen dann sichtbar zu ihrem Weg zurück.
// Laune: wer oft gegriffen wird, wird mürrisch (Zähler je Person in dieser Sitzung, nur Text, kein Schaden); Ruf-Abzug im Herkunftsort kommt mit Phase H.
// Leistung: nur Hauptkern, eine gepackte Figur zur Zeit, drei vorgezeichnete Bilder; je Bild ein paar drawImage. Notausschalter ?n14b2=0.
(function(){
'use strict';
var O=null,A=null,TX=null,TXL=null,BILD=null,hand=null,frisch=false,lang=null,staub=[],platz=new Map(),griffe=new Map(),gepackt=new Set(),leiste=null,satzT=0,letzt={};
var LANG_MS=450, LIFT=10, NACKEN=7, STAUNEN=1600, ZURUECK=2600;      // Vorschläge: lange drücken 0,45 s, 10 Bildpunkte hoch, 1,6 s staunen, 2,6 s zurück zum Weg
var clamp=function(v,a,b){return v<a?a:v>b?b:v},ease=function(u){return 1-Math.pow(1-clamp(u,0,1),3)};
function t(k,w){var s=TX&&TX[k];if(s==null)return k;return String(s).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function satz(k){var L=TX&&TX[k];if(!Array.isArray(L)||!L.length)return'';var i=Math.floor(Math.random()*L.length);if(L.length>1&&i===letzt[k])i=(i+1)%L.length;letzt[k]=i;return L[i]}
function texte(){return TXL||(TXL=O.json('sprache/faust-en.json').then(function(d){TX=d.texte;return TX},function(e){TXL=null;throw e}))}
function bilder(){if(BILD)return BILD;var ob=O.objekte&&O.objekte(),B={};if(!ob)return null;
 ['offen','packt','haelt'].forEach(function(a){var o=ob['faust-'+a];if(o&&o.bild)B[a]={c:O.S.zuCanvas(o.bild,O.S.PALETTE),w:o.bild.w,h:o.bild.h,ax:o.bild.ax,ay:o.bild.ay}});
 if(B.offen&&B.packt&&B.haelt)BILD=B;return BILD}
function name(art,k){return art==='p'?O.name(k.id):O.besName(k)}
function key(art,id){return art+':'+id}
function zeig(text,knopf){if(!leiste){leiste=document.createElement('div');leiste.id='faustLeiste';leiste.setAttribute('role','status');
  leiste.style.cssText='margin:4px 0;padding:5px 8px;background:#f6ecd0;color:#3e2016;border:2px solid #3e2016;font:inherit;font-size:.9em;gap:8px;align-items:center;display:none';
  leiste.innerHTML='<span style="flex:1"></span><button type="button" class="knopf klein" id="faustZurueck"></button>';O.cv.insertAdjacentElement('afterend',leiste);      // im Fluss unter der Karte, nichts liegt über anderen Knöpfen
  leiste.querySelector('button').onclick=function(){zurueck()}}
 leiste.style.display=text?'flex':'none';if(!text)return;leiste.querySelector('span').textContent=text;var b=leiste.querySelector('button');b.textContent=t('zurueck');b.hidden=!knopf;clearTimeout(zeig.t);if(!knopf)zeig.t=setTimeout(function(){if(!hand&&leiste)leiste.style.display='none'},2800)}
function sag(s){if(!s)return;satzT=performance.now();if(hand)hand.sagt=s;O.sprich(s)}
// Darf diese Figur gepackt werden? Rückgabe: Schlüssel des Grunds oder ''
function nein(art,k){if(art==='p'){if((k.auf&15)===11)return'nein.arena';if((k.auf&15)===14)return'nein.fort';return''}if(k.sitzt)return'nein.sitzt';return''}
function lage(art,id){var L=art==='p'?O.karte.personenListe():O.karte.besucherListe();for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null}
// Packen: per Knopf (art, k) oder nach langem Drücken. Gibt true zurück, wenn die Faust kommt.
function packen(art,k,maus){if(!O||!O.darf())return false;if(hand){zeig(t('nein.voll'));return false}
 var e=lage(art,k.id);if(!e||e.sx==null||e.sx<-1e8){texte().then(function(){zeig(t('nein.weg',{n:name(art,k)}))});return false}
 var g=nein(art,Object.assign({sitzt:e.sitzt},k));if(g){texte().then(function(){zeig(t(g))});return false}
 platz.delete(key(art,k.id));var n=(griffe.get(key(art,k.id))||0)+1;griffe.set(key(art,k.id),n);if(art==='b')gepackt.add(k.id);
 hand={art:art,id:k.id,k:k,state:'greif',t:0,sx:e.sx,sy:e.sy,ox:e.sx,oy:e.sy,h:0,sw:0,off:-1,maus:!!maus,mx:e.sx,my:e.sy,dir:0,sagt:''};
 frisch=!!maus||frisch;Promise.all([texte(),Promise.resolve(bilder())]).then(function(){if(!hand||hand.id!==k.id)return;var nm=name(art,k).split(' ')[0];
  zeig(t(maus?'hinweisMaus':'hinweis',{n:nm,wen:t('wen.'+art)}),true);sag(art==='b'?satz('gastHoch'):n>=3?satz('muerrischHoch'):satz('hoch'))});
 if(O.angetippt)O.angetippt(art,k);O.karte.plan();return true}
function absetzen(cx,cy,zur){if(!hand||hand.state!=='trag')return;var w=zur?null:A&&A.boden(cx,cy);
 var r=O.cv.getBoundingClientRect(),f=O.cv.width/(r.width||1);hand.state='senk';hand.t=0;hand.fx=hand.sx;hand.fy=hand.sy;hand.fh=hand.h;hand.zur=!!zur;
 if(zur){hand.wx=null;hand.tx=hand.ox;hand.ty=hand.oy}else{hand.wx=Math.floor(w.x);hand.wy=Math.floor(w.y);hand.tx=(cx-r.left)*f;hand.ty=(cy-r.top)*f}O.karte.plan()}
function zurueck(){if(hand&&hand.state==='trag')absetzen(0,0,true)}
function gelandet(){var a=hand,nm=name(a.art,a.k).split(' ')[0],k=key(a.art,a.id),jetzt=performance.now();
 for(var i=0;i<8;i++)staub.push({x:a.tx+(Math.random()-.5)*8,y:a.ty-1,vx:(Math.random()-.5)*26,vy:-6-Math.random()*12,t:0});
 if(a.zur){zeig(t('abZurueck',{n:nm}));return}
 platz.set(k,{wx:a.wx,wy:a.wy,t0:jetzt,art:a.art});
 if(a.art==='p'){O.kern.befehl('faust',{id:a.id,x:a.wx,y:a.wy});var id=a.id,wx=a.wx,wy=a.wy;setTimeout(function(){var e=lage('p',id);if(e&&Math.abs(e.x-wx-.5)+Math.abs(e.y-wy-.5)>O.R+1.5)zeig(t('abNicht',{n:nm}))},1300)}
 zeig(t('ab',{n:nm}));sag(a.art==='b'?satz('gastRunter'):satz('runter'))}
// ── Anschluss an die Karte (weltkarte.js faust) ──
var KARTE_API={
 // Lage der Figur im Bild ändern: 0 = nicht zeichnen (hängt in der Faust), [sx, sy] = hier zeichnen (staunt am Absetzpunkt, geht zurück), sonst null
 ort:function(art,id,sx,sy){if(hand&&hand.art===art&&hand.id===id&&hand.state!=='los')return 0;var p=platz.get(key(art,id));if(!p||!A)return null;
  var el=performance.now()-p.t0,D=A.schirm(p.wx+.5,p.wy+.5);if(el<STAUNEN)return D;if(art==='b'&&el<STAUNEN+ZURUECK){var u=ease((el-STAUNEN)/ZURUECK);return[D[0]+(sx-D[0])*u,D[1]+(sy-D[1])*u]}
  platz.delete(key(art,id));return null},
 tipp:function(cx,cy){if(!hand)return false;if(frisch){frisch=false;return true}if(hand.state==='trag')absetzen(cx,cy,false);return true},
 malen:function(api,CX,CY,Z,W,H){A=api;var g=api.g,s=1/Z,jetzt=performance.now(),dt=Math.min(.1,(jetzt-(KARTE_API.tl||jetzt))/1000),tt=jetzt/1000;KARTE_API.tl=jetzt;
  var sand=O.farbe(46),dunkel=O.farbe(7);
  for(var i=staub.length-1;i>=0;i--){var d=staub[i];d.t+=dt;if(d.t>.5){staub.splice(i,1);continue}d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=60*dt;g.fillStyle=sand;g.fillRect(Math.round(d.x),Math.round(d.y),Math.max(1,Math.round(2*s)),Math.max(1,Math.round(2*s)))}
  platz.forEach(function(q,k){if(jetzt-q.t0>STAUNEN+ZURUECK+300)platz.delete(k)});      // abgesetzt und nicht mehr im Bild: vergessen (sonst zeichnete die Karte ohne Ende neu)
  if(!hand)return staub.length>0||platz.size>0;
  var a=hand,B=bilder();a.t+=dt;
  if(a.state==='greif'){a.off=1-ease(a.t/.38);if(a.t>=.42){a.state='heb';a.t=0}}
  else if(a.state==='heb'){a.off=0;a.h=LIFT*ease(a.t/.32);a.sw=Math.sin(a.t*18)*.12;if(a.t>=.32){a.state='trag';a.t=0}}
  else if(a.state==='trag'){var px=a.sx;if(a.maus){a.sx+=(a.mx-a.sx)*Math.min(1,dt*11);a.sy+=(a.my+a.h*s-a.sy)*Math.min(1,dt*11)}var v=dt>0?(a.sx-px)/dt:0;if(Math.abs(v)>8)a.dir=v<0?1:0;
   var pan=api.ziehen()?Math.sin(tt*9)*.25:0,want=clamp(-v*.004,-.7,.7)+Math.sin(tt*3.1)*.07+pan;a.sw+=(want-a.sw)*Math.min(1,dt*7);
   if(jetzt-satzT>4500&&TX){sag(griffe.get(key(a.art,a.id))>=3&&a.art==='p'?satz('muerrischHoch'):a.art==='b'?satz('gastHoch'):satz('haengt'))}}
  else if(a.state==='senk'){var u=ease(a.t/.4);a.sx=a.fx+(a.tx-a.fx)*u;a.sy=a.fy+(a.ty-a.fy)*u;a.h=a.fh*(1-u*u);a.sw*=.85;if(a.t>=.4){a.h=0;a.sw=0;a.state='los';a.t=0;gelandet()}}
  else if(a.state==='los'){a.off=-ease((a.t-.1)/.4);if(a.t>=.5){hand=null;return true}}
  var fx=Math.round(a.sx),fy=Math.round(a.sy),lift=a.h*s;
  // Schatten am Boden
  if(a.state!=='los'&&lift>1){var sb=Math.max(2,Math.round(8*s*(1-a.h/LIFT*.4)));g.fillStyle=dunkel;g.fillRect(fx-(sb>>1),fy,sb,Math.max(1,Math.round(s)))}
  var bl=api.blatt(a.art,a.id),top=fy-lift;      // Fußpunkt der Figur in der Luft
  function figur(){if(a.state==='los')return;var kw,kh,ax,ay,sxs,syy=0;
   if(bl&&bl.K){var K=bl.K;kw=K.w;kh=K.h;ax=K.ax;ay=K.ay;var fr=lift>3?K.gehen+(Math.floor(tt*11)%8):K.stehen;sxs=fr*K.w;syy=(a.dir?1:0)*K.h}
   else if(bl){kw=bl.w;kh=bl.h;ax=bl.ax;ay=bl.ay;sxs=0}else return;
   var nx=fx,ny=top-(ay-NACKEN)*s;g.save();g.translate(nx,ny);g.rotate(a.sw);g.drawImage(bl.c,sxs,syy,kw,kh,Math.round(-ax*s),Math.round(-NACKEN*s),Math.max(1,Math.round(kw*s)),Math.max(1,Math.round(kh*s)));g.restore()}
  function faust(){if(!B)return;var pose=a.state==='greif'?(a.t<.3?'offen':'packt'):a.state==='los'?(a.t<.1?'packt':'offen'):'haelt',F=B[pose];
   var neck=bl?(top-((bl.K?bl.K.ay:bl.ay)-NACKEN)*s):top-20*s,gx=fx,gy=neck+2*s,hoch=(gy+F.h*s)*(a.off<0?-a.off:a.off);gy-=hoch;
   var x0=Math.round(gx-F.ax*s),y0=Math.round(gy-F.ay*s),w=Math.round(F.w*s);if(y0>0)g.drawImage(F.c,0,0,F.w,1,x0,0,w,y0);      // Unterarm bis zum Bildrand
   g.drawImage(F.c,0,0,F.w,F.h,x0,y0,w,Math.round(F.h*s))}
  if(a.state==='greif'){figur();faust()}else{faust();figur()}
  return true}};
// ── Langes Drücken auf eine Figur ──
function langStart(e){if(!O||hand||!O.darf()||(e.button!=null&&e.button!==0))return;var x=e.clientX,y=e.clientY,m=e.pointerType==='mouse';clearTimeout(lang&&lang.t);
 lang={x:x,y:y,id:e.pointerId,t:setTimeout(function(){var L=lang;lang=null;if(!L)return;var w=O.karte.wer(L.x,L.y);if(!w)return;frisch=true;if(!packen(w.art,w.k,m))frisch=false},LANG_MS)}}
function langWeg(e){if(lang&&(!e||e.pointerId===lang.id)){clearTimeout(lang.t);lang=null}}
function an(o){if(O||/[?&]n14b2=0/.test(location.search))return false;O=o;if(!O.karte.faust||!O.karte.faust(KARTE_API)){O=null;return false}var cv=O.cv;
 cv.addEventListener('pointerdown',langStart);cv.addEventListener('pointerup',langWeg);cv.addEventListener('pointercancel',langWeg);
 cv.addEventListener('pointermove',function(e){if(lang&&e.pointerId===lang.id&&Math.abs(e.clientX-lang.x)+Math.abs(e.clientY-lang.y)>8)langWeg(e);
  if(hand&&e.pointerType==='mouse'){hand.maus=true;var r=cv.getBoundingClientRect(),f=cv.width/(r.width||1);hand.mx=(e.clientX-r.left)*f;hand.my=(e.clientY-r.top)*f}});
 cv.addEventListener('contextmenu',function(e){if(lang||hand)e.preventDefault()});
 addEventListener('keydown',function(e){if(e.key==='Escape'&&hand&&hand.state==='trag')zurueck()});
 texte().catch(function(){});return true}
window.AT3FAUST={an:an,packen:packen,zurueck:zurueck,absetzen:absetzen,
 knopf:function(){return t('knopf')},laden:function(){return texte()},
 zeile:function(art,id){var n=griffe.get(key(art,id))||0;if(art==='p')return n>=3?t('muerrisch',{n:n}):'';return gepackt.has(id)?t('gepackt'):''},
 get hand(){return hand?{art:hand.art,id:hand.id,state:hand.state,sx:hand.sx,sy:hand.sy,h:hand.h,sagt:hand.sagt}:null},
 griffe:function(art,id){return griffe.get(key(art,id))||0},platz:function(){return platz.size},LANG_MS:LANG_MS,STAUNEN:STAUNEN};
})();
