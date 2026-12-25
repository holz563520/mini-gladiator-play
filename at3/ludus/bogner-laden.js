// WAS DIE DATEI TUT: Spielfeld 4.0, zweiter Teil (SPIELFELD2_FAHRPLAN.md, Schritt SL3): Bogner-Laden von Orontes Arrowhead. Antippen des Bogners oder von Orontes öffnet
// die Ladenansicht nach dem Vorbild von 1.0 bogner.js (shop): große sprechende Nahaufnahme von Orontes mit Pfeil im Kopf, wechselnde Sprüche (englisch neu, sprache/bogner-en.json),
// Bogen und Armbrust je Güte 0–6 mit wählbarer Pfundzahl, Schaden und empfohlener Kraft, Preis nach 1.0 lbPrice. Kauf über den Weltkern-Befehl bognerKauf
// (weltkern.js; Gold ab, Stück in den Bogner-Vorrat der Waffenkammer, ausruestung.js), danach Sprechblase von Orontes auf dem Spielfeld (L4.zeige).
// Zwei Teile in einer Datei: reine Rechnung (Preis, Schaden, Kraft, Wurf; auch im Weltkern und in Node) und die Ansicht (nur Hauptkern mit Spielfeld).
// Wiederverwendet: Zahlen und Formeln aus 1.0 data.js/bogner.js (DRAW, gearPrices, itemPrice, lbPrice, lbOpts, drawNeed, drawDamage, buildGrade), Pfeil im Kopf
// als Abschrift von 1.0 pixArrow/faceOverlays.bowyer (1.0 lässt sich ohne MG nicht laden), Gesicht über die vorhandene Nahaufnahme (nahaufnahme.js, KA.nahbild im Kampfkern).
// Leistung: Ansicht nur beim Öffnen gebaut; Gesicht höchstens 12 Bilder je Sekunde und nur solange offen (Takt aus nahaufnahme.js), Pfeile einmal vorgezeichnet
// (je Bild ein drawImage); Spielfeld unverändert. Nicht übernommen (gibt es in AT3 nicht): Darlehen, Fernkämpfer-Sperre, Apfelschuss. Notausschalter ?sl3=0.
(function(root){
'use strict';
var QS=root.location&&root.location.search||'',AUS=/[?&]sl3=0\b/.test(QS);
// ── Reine Rechnung (1.0 data.js und bogner.js, Zahlen unverändert) ──
var DRAW={bow:{min:30,max:100,def:50,step:5,dmg:[.85,1.15]},crossbow:{min:100,max:400,def:175,step:25,dmg:[.88,1.12]}};
var GEAR=[35,100,300,900,3000,12000,60000],SCHADEN={bow:19,crossbow:40},ARTEN=['bow','crossbow'],START={bow:50,crossbow:150};
function opts(d){var D=DRAW[d],st=d==='bow'?10:50,o=[];if(!D)return o;for(var v=D.min;v<=D.max;v+=st)o.push(v);return o}      // 1.0 lbOpts
function kk(d,lb){var D=DRAW[d];return (lb-D.min)/(D.max-D.min)}
function itemPreis(d,q){return Math.round(GEAR[q]*(SCHADEN[d]/16*.8+.2))}                                                          // 1.0 itemPrice
function preis(d,q,lb){return Math.round(itemPreis(d,q)*1.15*(.9+.3*kk(d,lb)))}                                                  // 1.0 lbPrice
function schaden(d,q,lb,roll){var D=DRAW[d],f=q===0?.78:Math.pow(4,(q-1)/5);return SCHADEN[d]*f*(roll||1)*(D.dmg[0]+(D.dmg[1]-D.dmg[0])*kk(d,lb))}   // 1.0 itemStats(neu).damage
function kraft(d,lb){var k=kk(d,lb);if(d==='bow')return Math.ceil(60*Math.pow(Math.max(0,(lb-30)/70),1/.85));return k<=.1?0:Math.ceil(70*(1-.1/k))}   // 1.0 drawNeed
function bauStufe(roll){return roll<.94?0:roll<.98?1:roll<=1.02?2:roll<=1.06?3:4}                                                 // 1.0 buildGrade
function gueltig(w){return !!w&&ARTEN.indexOf(w.art)>=0&&typeof w.q==='number'&&w.q===(w.q|0)&&w.q>=0&&w.q<=6&&opts(w.art).indexOf(w.lb)>=0}
// Wurf ±10 % wie 1.0 rollBuild (Mittel aus zwei Würfen), hier aus Befehlsnummer und Tick: verbraucht keinen Spielzufall. Ergebnis in Promille (900–1100)
function mix(x){x=Math.imul(x^x>>>16,0x45d9f3b);x=Math.imul(x^x>>>16,0x45d9f3b);return ((x^x>>>16)>>>0)/4294967296}
function wurf(nr,tick){var a=mix(((nr|0)*2654435761+(tick|0))|0),b=mix((Math.imul(tick|0,40503)^((nr|0)+7919))|0);return Math.round((.9+.2*(a+b)/2)*1000)}
var B={AUS:AUS,DRAW:DRAW,ARTEN:ARTEN,START:START,opts:opts,preis:preis,schaden:schaden,kraft:kraft,bauStufe:bauStufe,gueltig:gueltig,wurf:wurf};
if(typeof module!=='undefined'&&module.exports){module.exports=B;return}
root.L4BOGNER=B;
var D=root.document,L4=root.L4;if(AUS||!D||!L4)return;

// ── Ansicht (Hauptkern) ──
var SKRIPT=D.currentScript&&D.currentScript.src||'',V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'');
var MASS=L4.MASS||52,TX=null,EL=null,SEL={},SPRUCH='',WARTE=null,LETZT=null,UHR=0,GOLD=-1,BQ=-1,OROG=null,PFEIL=null,NAHL=null,OC=null,DANKE='';
var stat={offen:0,bauMs:0,bilder:0,bildMs:0,bildMax:0,kaeufe:0};
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function t(k,w){var s=TX&&TX[k]!=null?TX[k]:k;if(w)for(var n in w)s=String(s).split('{'+n+'}').join(w[n]);return s}
function zahl(v){return (Math.round(v*10)/10).toFixed(1)}
function wahl(a,alt){if(!a||!a.length)return '';var s;do{s=a[Math.floor(Math.random()*a.length)]}while(s===alt&&a.length>1);return s}
function jetzt(){return root.performance?root.performance.now():Date.now()}
if(root.fetch)root.fetch(BASIS+'../sprache/bogner-en.json'+(V?'?v='+V:'')).then(function(r){return r.json()}).then(function(j){TX=j},function(e){if(root.console)console.warn('SL3 texts:',e)});
function S(){return root.AT3SPIEL||null}
function kern(){var s=S();return s&&s.kern?s.kern():null}
function gold(){var K=kern();return K&&K.zustand?K.zustand.gold|0:0}
function rue(){var s=S();return s&&s.glad&&s.glad.rue||null}

// Pfeil durch den Schädel: Abschrift von 1.0 bogner.js pixArrow und faceOverlays.bowyer, einmal vorgezeichnet auf ein Bild 320 × 208
// (Nahaufnahme ab 5 s: Maßstab genau 2, Gesichtsmitte bei 80/70 der 1.0-Gesichtskoordinaten; Kopfdrehung verschiebt nur waagrecht um 2 × round(yaw·4))
function px(c,x,y,w,h,f){c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function pixArrow(c,x0,y0,x1,y1,q,o){var L=Math.hypot(x1-x0,y1-y0),n=Math.max(2,Math.round(L/q)),ux=(x1-x0)/L,uy=(y1-y0)/L,nx=-uy,ny=ux,i,x,y,k,j;
 for(i=0;i<=n;i++){x=x0+ux*i*q;y=y0+uy*i*q;px(c,x-q,y-q,q*3,q*3,'#22150c')}
 for(i=0;i<=n;i++){x=x0+ux*i*q;y=y0+uy*i*q;px(c,x,y,q,q,'#cfae72');px(c,x,y+q*.5,q,q*.5,'#9a7a48')}
 if(o.fletch){var F=6.5,hOf=function(k){return Math.max(0,Math.min(3.1,(F-k)*.7+.35))},vane=function(side,pass){for(var k=.5;k<=F;k+=.5){var h=hOf(k);for(var j=.5;j<=h+(pass?0:.7);j+=.5){var back=j*.6,x=x0+ux*(k+1.2-back)*q+nx*j*q*side,y=y0+uy*(k+1.2-back)*q+ny*j*q*side;
   if(!pass)px(c,x-q*.3,y-q*.3,q*1.6,q*1.6,'#22150c');else px(c,x,y,q,q,side>0?(j>h-.8?'#e0604c':k<1.5?'#8a2a22':'#b8382e'):(j>h-.8?'#fffaf0':k<1.5?'#bdb39a':'#e8e0c8'))}}};
  vane(1,0);vane(-1,0);vane(1,1);vane(-1,1);
  for(k=0;k<=F+1.2;k+=.5)px(c,x0+ux*k*q,y0+uy*k*q,q,q,k<1.2?'#3a2414':'#cfae72');
  px(c,x0-ux*q*.6-nx*q*.6,y0-uy*q*.6-ny*q*.6,q,q,'#22150c');px(c,x0-ux*q*.6+nx*q*.6,y0-uy*q*.6+ny*q*.6,q,q,'#22150c')}
 if(o.tip){for(k=0;k<4;k++){var w=(4-k)*.6;x=x1+ux*k*q;y=y1+uy*k*q;for(j=-Math.ceil(w);j<=Math.ceil(w);j++)px(c,x+nx*j*q*.7,y+ny*j*q*.7,q,q,Math.abs(j)>=Math.ceil(w)?'#1c1c20':k<2?'#6b7078':'#a2a8b0')}}
 if(o.crust)o.crust.forEach(function(p){px(c,p[0]-q,p[1]-q,q*2,q*2,'#5a1410');px(c,p[0],p[1]+q,q,q*2,'#7a1a14')})}
function pfeile(){if(PFEIL)return PFEIL;var c=D.createElement('canvas');c.width=320;c.height=208;var g=c.getContext('2d'),s=2,to=function(rx,ry){return{x:(80+rx)*s,y:(70+ry)*s}},
 q=Math.max(2,Math.round(s*.95)),A=to(-20,-44),Bp=to(-37,-50),C=to(24,-42),E=to(37,-40);
 pixArrow(g,Bp.x,Bp.y,A.x,A.y,q,{fletch:true,crust:[[A.x,A.y]]});pixArrow(g,C.x,C.y,E.x,E.y,q,{tip:true,crust:[[C.x,C.y]]});return PFEIL=c}

// Orontes als Figur für die Nahaufnahme: wie npc.js (Gladiator als Vorlage, Aussehen aus 1.0 bogner.js oroG, ohne Ausrüstung), einmal geholt
// Der Kampfkern baut das Aussehen aus der Kennung neu (kampfkern.js leuteFigur → 1.0 ensureIdentity), nur die Kleidfarbe kommt mit (tuch). Diese Kennung ergibt
// genau Haar #d5d0ba, Frisur 5 und Bart 2 wie 1.0 oroG und die nächste 1.0-Hautfarbe (#c19169 statt #c08a5c), gesucht mit derselben Formel.
var ORO_ID='l4-orontes-33708',ORO_AP={skin:'#c08a5c',shade:'#83553a',hair:'#d5d0ba',style:5,beard:2,cloth:'#6b2f73',voice:1};
function oroG(){if(OROG)return Promise.resolve(OROG);var s=S(),K=kern(),G=s&&s.glad;if(!K||!K.glaDaten)return Promise.resolve(null);
 var lot=G&&G.lot||[],i=lot.findIndex(Boolean),ids=G&&G.per?Object.keys(G.per):[];
 var h=i>=0?K.glaDaten({i:i}).then(function(r){return r&&r.g}):ids.length?K.glaDaten({figur:[+ids[0]]}).then(function(a){return a&&a[0]&&a[0].g}):Promise.resolve(null);
 return h.then(function(v){if(!v)return null;var g=JSON.parse(JSON.stringify(v));delete g.enemyGear;delete g.dead;
  Object.assign(g,{id:ORO_ID,origin:'',tuch:ORO_AP.cloth,name:'Orontes Arrowhead',height:167,weight:60,age:63,scars:[],fame:0,equipment:{weapon:null,secondary:null,shield:null,armor:{}}});
  g.appearance=Object.assign({},g.appearance||{},ORO_AP);return OROG=g},function(){return null})}
function nahLaden(){if(root.AT3NAH)return Promise.resolve(root.AT3NAH);if(NAHL)return NAHL;
 return NAHL=new Promise(function(ok,no){var s=D.createElement('script');s.src=BASIS+'../nahaufnahme.js'+(V?'?v='+V:'');s.onload=function(){ok(root.AT3NAH)};s.onerror=no;D.head.appendChild(s)})}
function gesicht(cv){var s=S();if(!s||!s.lf||!cv)return;
 Promise.all([nahLaden(),oroG()]).then(function(r){var N=r[0],g=r[1];if(!N||N.AUS||!g||!EL||!cv.isConnected)return;var P=pfeile();
  N.zeige({cv:cv,satz:null,text:SPRUCH,g:g,p:null,
   bild:function(w){var dx=Math.round((+w.yaw||0)*4)*2;w.pb1=0;      // 1.0-Aussehen (bogner.js oroG: weißes Haar) statt PB1-Ausstattung nach Kleidfarbe
   return s.lf.anschluss().then(function(KA){return KA.nahbild(w,'',s.lf.V)}).then(function(r){if(!r||!r.bild)return r;var t0=jetzt();
    if(!OC)OC=new root.OffscreenCanvas(320,208);var k=OC.getContext('2d');k.clearRect(0,0,320,208);k.drawImage(r.bild,0,0);r.bild.close();k.drawImage(P,dx,0);r.bild=OC.transferToImageBitmap();
    stat.bilder++;stat.bildMs+=jetzt()-t0;stat.bildMax=Math.max(stat.bildMax,r.ms||0);return r})}})},function(){})}

// ── Ladenansicht ──
var CSS='#ludus4 .l4bog{position:absolute;left:6px;right:6px;top:6px;bottom:6px;max-width:560px;margin:0 auto;overflow:auto;background:var(--papier);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px var(--papier2),0 3px 0 var(--nacht);padding:8px 10px;z-index:5;color:var(--tinte)}'+
 '#ludus4 .l4bog h3{margin:0 40px 4px 0;color:var(--blut);font-size:22px;font-weight:normal}#ludus4 .l4bog .l4zu{position:absolute;right:4px;top:4px;font:inherit;font-size:24px;line-height:1;background:none;border:0;color:var(--tinte);min-width:40px;min-height:40px;cursor:pointer}'+
 '#ludus4 .bgk{display:block;width:100%;max-width:320px;aspect-ratio:320/208;margin:0 auto;background:#15110e;image-rendering:pixelated;border:2px solid var(--rand)}'+
 '#ludus4 .bgs{margin:6px 0;font-style:italic;color:var(--tinte)}#ludus4 .bgs b{color:var(--blut);font-style:normal}#ludus4 .bgg{margin:4px 0;color:var(--blut)}'+
 '#ludus4 .bgb{margin:6px 0;padding:4px 6px;border:2px dotted var(--tinte2)}#ludus4 .bgz{display:grid;grid-template-columns:1fr auto;gap:2px 8px;align-items:center;padding:6px 0;border-bottom:1px dotted var(--tinte2)}'+
 '#ludus4 .bgz small,#ludus4 .bgz .bgi{display:block;color:var(--tinte2);font-size:15px}#ludus4 .bgz select{font:inherit;font-size:16px;background:var(--knopf);color:var(--tinte);border:1px solid var(--rand);min-height:32px}'+
 '#ludus4 .bgz .knopf{min-height:40px;padding:6px 10px;font-size:18px;white-space:nowrap}#ludus4 .bgz .knopf[disabled]{opacity:.45;cursor:default}#ludus4 .bgz .bgr{grid-row:1/3;grid-column:2}';
function zeile(d,q){var lb=SEL[d+q]||START[d],p=preis(d,q,lb),dm=schaden(d,q,lb),k=kraft(d,lb);
 return '<div class="bgz" data-bg="'+d+':'+q+'"><div><b>'+ESC((TX&&TX['titel.'+d]||[])[q]||d)+'</b><small>'+ESC(t('art.'+d))+' · '+ESC((TX&&TX.guete||[])[q]||q)+'</small></div>'+
  '<button class="knopf klein bgr" data-bgkauf="'+d+':'+q+'">'+ESC(t('preis',{p:p}))+'</button>'+
  '<div><label>'+ESC(t('zug'))+' <select data-bglb="'+d+':'+q+'">'+opts(d).map(function(v){return '<option value="'+v+'"'+(v===lb?' selected':'')+'>'+ESC(t('pfund',{lb:v}))+'</option>'}).join('')+'</select></label>'+
  '<span class="bgi">'+ESC(t('info',{d:zahl(dm),a:zahl(dm*.9),b:zahl(dm*1.1),k:k?t('kraft.ab',{k:k}):t('kraft.egal')}))+'</span></div></div>'}
function gebaut(){var h='';if(!LETZT)return h;var L=LETZT,r=L.roll/1000,dm=schaden(L.art,L.q,L.lb,r),k=kraft(L.art,L.lb);
 return '<div class="bgb">'+ESC(t('gekauft',{name:(TX&&TX['titel.'+L.art]||[])[L.q]||L.art,lb:L.lb,g:(TX&&TX.guete||[])[L.q]||L.q}))+'<br><small>'+
  ESC(t('gekauft2',{bau:((TX&&TX.bau)||[])[bauStufe(r)]||'',d:zahl(dm),k:k?t('kraft.ab',{k:k}):t('kraft.egal')}))+'</small></div>'}
function oeffne(){if(!TX)return false;var host=D.querySelector('#ludus4 .l4karte');host=host&&host.parentNode;if(!host)return false;var t0=jetzt();
 if(!D.getElementById('sl3Css')){var st=D.createElement('style');st.id='sl3Css';st.textContent=CSS;D.head.appendChild(st)}
 zu();
 SPRUCH=wahl(TX.sprueche,SPRUCH);LETZT=null;EL=D.createElement('div');EL.className='l4bog';EL.setAttribute('role','dialog');EL.setAttribute('aria-label',t('titel'));
 var h='<button class="l4zu" aria-label="'+ESC(t('zu'))+'">×</button><h3>'+ESC(t('titel'))+'</h3><canvas class="bgk" width="320" height="208"></canvas>'+
  '<p class="bgs"><b>'+ESC(t('name'))+':</b> “<span class="bgsp">'+ESC(SPRUCH)+'</span>”</p><p class="bgg"></p><div class="bgbx"></div>'+
  '<p class="leise">'+ESC(t('tipp'))+'</p><p class="leise">'+ESC(t('lager'))+'</p>';
 ARTEN.forEach(function(d){for(var q=0;q<=6;q++)h+=zeile(d,q)});EL.innerHTML=h;host.appendChild(EL);ton();
 var cv=EL.querySelector('.bgk'),g=cv.getContext('2d');g.fillStyle='#15110e';g.fillRect(0,0,320,208);g.drawImage(pfeile(),0,0);      // Ersatzbild, bis das Gesicht da ist
 EL.addEventListener('click',klick);EL.addEventListener('change',wechsel);D.addEventListener('keydown',taste);
 GOLD=-1;BQ=-1;auffrischen();UHR=root.setInterval(auffrischen,400);gesicht(cv);
 stat.offen++;stat.bauMs=jetzt()-t0;return true}
// Schließen: die SF8-Karte des Bogners darunter (alter Spruch „opens later“) geht mit zu; nach einem Kauf sagt Orontes auf dem Spielfeld noch etwas
function zu(){if(!EL)return;root.clearInterval(UHR);UHR=0;D.removeEventListener('keydown',taste);if(root.AT3NAH)root.AT3NAH.stopp();EL.remove();EL=null;WARTE=null;
 var k=D.querySelector('#ludus4 .l4karte');if(k&&k.dataset.id==='bowyer')k.hidden=true;if(DANKE){blase(DANKE);DANKE=''}}
function taste(e){if(e.key==='Escape')zu()}
function ton(){var e=EL&&EL.querySelector('.bgsp');if(e&&root.L4TONSCHRIFT)root.L4TONSCHRIFT.zeig(e,SPRUCH)}      // SPR7
function spruch(s){SPRUCH=s;var e=EL&&EL.querySelector('.bgsp');if(e)e.textContent=s;ton();if(root.AT3NAH&&root.AT3NAH.sag)root.AT3NAH.sag()}
function wechsel(e){var s=e.target;if(!s||!s.dataset||!s.dataset.bglb)return;var a=s.dataset.bglb.split(':'),d=a[0],q=+a[1];SEL[d+q]=+s.value;
 var z=s.closest('.bgz'),n=D.createElement('div');n.innerHTML=zeile(d,q);z.replaceWith(n.firstChild);GOLD=-1;auffrischen()}
function klick(e){var b=e.target;if(!b)return;if(b.classList&&b.classList.contains('l4zu')){zu();return}
 if(!b.dataset||!b.dataset.bgkauf||b.disabled||WARTE)return;var a=b.dataset.bgkauf.split(':'),d=a[0],q=+a[1],lb=SEL[d+q]||START[d],K=kern();
 if(!rue()){spruch(t('nein.no_armoury'));return}if(gold()<preis(d,q,lb)){spruch(t('nein.no_gold'));return}if(!K)return;
 WARTE={nr:K.befehl('bognerKauf',{art:d,q:q,lb:lb}),ab:jetzt()};spruch(t('wartet'));GOLD=-1;auffrischen()}
// Alle 0,4 s, nur solange offen: Gold, Knöpfe, Quittung des Weltkerns (Gladiatorenmeldung rue.bq)
function auffrischen(){if(!EL)return;var R=rue(),gd=gold(),q=R&&R.bq;
 if(WARTE&&q&&q.nr===WARTE.nr){WARTE=null;if(q.ok){stat.kaeufe++;LETZT={art:q.art,q:q.q,lb:q.lb,roll:q.roll};var s=wahl(TX.danke);spruch(s);DANKE=s;EL.querySelector('.bgbx').innerHTML=gebaut()}else spruch(t('nein.'+q.grund))}
 else if(WARTE&&jetzt()-WARTE.ab>5000){WARTE=null;spruch(t(R?'nein.zeit':'nein.no_armoury'))}
 var nb=R&&R.bo?R.bo.length:0;if(gd===GOLD&&nb===BQ)return;GOLD=gd;BQ=nb;
 EL.querySelector('.bgg').textContent=t('gold',{g:gd})+(nb?' · '+t('vorrat',{n:nb}):'');
 [].forEach.call(EL.querySelectorAll('[data-bgkauf]'),function(b){var a=b.dataset.bgkauf.split(':'),p=preis(a[0],+a[1],SEL[a[0]+a[1]]||START[a[0]]);b.disabled=!!WARTE||!R||gd<p;b.classList.toggle('primaer',!b.disabled)})}
// Sprechblase über Orontes auf dem Spielfeld (L4.zeige, einmal vorgezeichnet), 6 s; Kamera auf Orontes, damit sie nicht am Bildrand abgeschnitten wird
function blase(s){var N=root.L4NPC,p=N&&N.personen?N.personen().filter(function(x){return x.id==='orontes'})[0]:null;
 var wo=p&&p.an?{x:Math.round(p.x),y:Math.round(p.fy-MASS*1.3)}:L4.anker('bowyer');var c=L4.kamera?L4.kamera():null;if(wo&&L4.zeige)L4.zeige(wo,s,{ms:6000,wer:p&&p.an&&L4.sprecher?L4.sprecher('figur:sf6-orontes'):undefined,fokus:true,zoom:Math.min(c&&c.z||1.3,1.3)})}      // Blase bis 200 Weltpunkte breit: Zoom höchstens 1,3

// ── Antippen: Gebäude (Ereignis ludus4:tap) und Orontes selbst (Figur aus npc.js) ──
// Das Gebäude leuchtet und zeigt seine SF8-Karte wie bisher (kein preventDefault), der Laden liegt darüber; jedes andere Antippen schließt ihn.
if(root.addEventListener)root.addEventListener('ludus4:tap',function(e){var id=e.detail&&e.detail.id;if(id==='bowyer'){if(TX)oeffne()}else if(EL)zu()});
var trefferAlt=L4.treffer;
L4.treffer=function(x,y){var r=trefferAlt(x,y);if(r&&r.figur&&r.figur.id==='sf6-orontes'&&TX)return{figur:{id:r.figur.id,x:r.figur.x,fy:r.figur.fy,tippen:function(){oeffne()}}};return r};
B.laden=oeffne;B.zu=zu;B.offen=function(){return !!EL};B.mess=function(){return Object.assign({},stat)};B.blase=blase;B.texte=function(j){if(j)TX=j;return TX};
})(typeof self!=='undefined'?self:this);
