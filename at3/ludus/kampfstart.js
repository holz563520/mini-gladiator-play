// WAS DIE DATEI TUT: Start am Tor (AT3 Schritt AW3, TURNIER_FAHRPLAN.md, Aussehen nach screenshots/aw/skizze.png). window.AT3KAMPFSTART.
// · Großer Knopf unten auf dem Spielfeld (Pergament mit Wachssiegel, lateinisches Wort, gezeichnet von ludus/kampfknopf.js) und gekreuzte Schwerter im Torbogen; beide öffnen die Seite „Kampf wählen“ (AW2) über AT3SPIEL.ludus4.mission('foreign-arena').
//   Tor, Missionstafel und alle übrigen Wege bleiben. geb-tor.js wird nicht angefasst: Die Schwerter sind ein eigenes kleines Leben vor dem Bogen mit eigener Antippfläche.
// · schild(text, tippen): rotes Schild am Pfosten links neben der Missionstafel (für TR2, zum Beispiel „Tournament in 3 days“), schild(null) nimmt es weg. Ohne Aufruf ist nichts zu sehen.
//   schild(text, tippen, {key, name, bild(b, h)}) (NG7): darüber hängt eine Samttafel mit dem ausgeschriebenen Preis; bild gibt eine fertige Leinwand der Größe b × h zurück.
// · Der Knopf ist weg, solange eine Karte oder ein anderes Fenster über dem Spielfeld offen ist. Steht die Kamera am unteren Rand der Welt (dort lässt sich nichts unter dem Knopf hervorschieben,
//   zum Beispiel die Karren), rückt er nach oben unter das Menü.
// · Das Wort wechselt nur beim Betreten des Ludus (Laden der Seite, zurück von der Weltkarte), nie beim Hinschauen: Das neue Bild entsteht schon, während die Weltkarte offen ist. Nachts ein dunkleres Bild
//   (Stunden wie die Häuser). Grau mit Vorhängeschloss, wenn niemand frei ist oder alle Züge fort sind; Antippen öffnet die Seite trotzdem, sie erklärt den Grund.
// Kosten: Knopf = ein Element der Seite mit fertigen Bildern, nichts je Bild; Lichtschein alle 7 s eine Sekunde lang ein fertiger Bildstreifen, bei „Bewegung reduzieren“ keiner; Schwerter = vier kleine Einzelbilder je Sekunde, bei „Bewegung reduzieren“ ein stehendes Bild. Viermal je Sekunde ein Blick auf die Kameralage.
// Nichts im Spielstand. Notausschalter ?kk=0 (alter roter Knopf FIGHT, auch wenn kampfknopf.js oder die Schriften fehlen), ?aw3=0, ?aw=0 (spiel.js lädt die Datei dann nicht).
(function(root){
'use strict';
var D=root.document,L4=root.L4;if(!D||!L4||root.AT3KAMPFSTART)return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',BILD=BASIS+'../kampfwahl/schwerter.png'+(V?'?v='+V:'');
// Weltpunkte: Bogen des Tors 766 bis 836, Mitte 801, Fußlinie 1376. Die Schwerter (13 × 13, vierfach) hängen davor, wer im Durchgang steht, geht dahinter vorbei.
var CX=801,GR=52,OBEN=1314,KETTE=1288,FY=1377,TAKT=[0,-2,-4,-2],UNTEN_RAND=100;
var img=null,knopf=null,rahmen=null,beob=null,warte=false,beruehrt=false,ruhe=root.matchMedia?root.matchMedia('(prefers-reduced-motion: reduce)'):null,stat={auf:0};
function S(){return root.AT3SPIEL||null}
function lage(){var s=S(),b=s&&s.ludus4;try{return b&&b.missionLage?b.missionLage():null}catch(e){return null}}

// ── Weg zur Seite „Kampf wählen“ ──
function los(){var s=S();if(warte||!s||!s.ludus4||!s.ludus4.mission)return Promise.resolve(null);warte=true;stat.auf++;if(knopf)knopf.setAttribute('aria-busy','true');zeigen();if(L4.karteZu)L4.karteZu();
 var p;try{p=Promise.resolve(s.ludus4.mission('foreign-arena'))}catch(x){p=Promise.reject(x)}
 return p.catch(function(x){return{ok:false,warum:String(x&&x.message||x)}}).then(function(r){warte=false;if(knopf)knopf.removeAttribute('aria-busy');zeigen();
  if(r&&!r.ok&&L4.zeige){var T=root.L4MISSION&&root.L4MISSION.texte&&root.L4MISSION.texte(),u=T&&T.unterwegs&&T.unterwegs[r.warum];L4.zeige('gate',u||'The gate is stuck. Try again.',{ms:4000})}return r})}

// ── Schwerter im Torbogen ──
// Ketten und Klingen je Stellung einmal vorgezeichnet: je Bild nur ein drawImage
var blatt={};
function maleSchwerter(g,dy){var h=OBEN+GR-KETTE,c=blatt[dy];if(!c){c=blatt[dy]=L4._leinwand(GR,h);var q=c.getContext('2d'),i,y;q.imageSmoothingEnabled=false;
  for(i=0;i<2;i++){var x=i?GR-7:3;for(y=0;y<OBEN-KETTE+dy+1;y+=4){q.fillStyle='#1f1710';q.fillRect(x,y,4,4);q.fillStyle=y/4&1?'#97a4a8':'#dfe9ea';q.fillRect(x+1,y,2,3)}}q.drawImage(img,0,OBEN-KETTE+dy,GR,GR)}
 g.drawImage(c,CX-GR/2,KETTE)}
function schwerter(){if(!img)return;var r={x:CX-GR/2,y:KETTE,w:GR,h:OBEN+GR-KETTE};
 if(ruhe&&ruhe.matches)L4.bild({id:'aw3-schwerter',x:r.x,y:r.y,w:r.w,h:r.h,fy:FY,ebene:'sortiert',male:function(g){g.translate(-r.x,-r.y);maleSchwerter(g,0)}});
 else L4.leben({id:'aw3-schwerter',rect:r,fy:FY,ebene:'sortiert',fps:4,male:function(g,t){maleSchwerter(g,TAKT[Math.round(t*4)&3])}});
 // Antippfläche etwas größer als das Bild. rect nur für die Reihenfolge (weiter vorn als das Tor), getroffen wird poly; beweglich und offen: kein Haus für Wege, Boden und Gras
 L4.ort({id:'aw3-schwerter-tipp',name:'Fight',platzhalter:false,beweglich:true,offen:true,rect:{x:CX-42,y:1284,w:84,h:110},poly:[CX-42,1290,CX+42,1290,CX+42,1374,CX-42,1374],anker:{x:CX,y:1284},tuer:{x:CX,y:1392},tippen:los})}
// Leute gehen vor Orten (kern.js). Am Tor stehen oft Männer im Weg: Wer genau auf die Schwerter tippt, meint die Schwerter
var trefferAlt=L4.treffer;
L4.treffer=function(x,y){var t=trefferAlt(x,y);if(t&&t.figur&&img&&x>=CX-GR/2&&x<=CX+GR/2&&y>=OBEN-4&&y<=OBEN+GR){var o=L4.ortVon('aw3-schwerter-tipp');if(o)return{ort:o}}return t};

// ── Schild neben der Missionstafel (Platz für TR2) ──
var SX=550,SY=1184,SB=74,SH=44,SFY=1257,schildText=null,TH=45;
function zeilen(g,t,b){var W=String(t).split(/\s+/),best=null,i;for(i=1;i<=W.length;i++){var a=W.slice(0,i).join(' '),c=W.slice(i).join(' '),m=Math.max(g.measureText(a).width,g.measureText(c).width);if(!best||m<best.m)best={m:m,z:c?[a,c]:[a]}}
 best.f=Math.min(1,b/best.m);return best}
function schild(text,tippen,tafel){if(!text){schildText=null;L4.entferne('aw3-schild');var o=L4.ortVon('aw3-schild-tipp'),L=L4.orte();if(o){L.splice(L.indexOf(o),1);o.tippen=null}return false}
 var ob=tafel?TH:0,ken=text+(tafel?'|'+tafel.key:'');
 if(ken!==schildText){schildText=ken;var Q=3,h=SFY-SY+2,c=L4._leinwand(SB*Q,(h+ob)*Q),g=c.getContext('2d');g.scale(Q,Q);g.translate(0,ob);function R(x,y,w,hh,f){g.fillStyle=f;g.fillRect(x,y,w,hh)}
  R(33,SH-2,8,h-SH,'#1f1710');R(34,SH-2,6,h-SH-1,'#6a4a2c');R(34,SH-2,2,h-SH-1,'#8a6a44');R(30,h-3,14,3,'#3a2a1a');      // Pfosten
  R(0,0,SB,SH,'#2a1710');R(1,1,SB-2,SH-2,'#f2c14e');R(3,3,SB-6,SH-6,'#6a0c06');R(3,3,SB-6,1,'#8f1a10');[[4,4],[SB-6,4],[4,SH-6],[SB-6,SH-6]].forEach(function(p){R(p[0],p[1],2,2,'#f2c14e')});
  if(tafel){R(10,-4,3,5,'#1f1710');R(SB-13,-4,3,5,'#1f1710');R(11,-4,1,4,'#dfe9ea');R(SB-12,-4,1,4,'#dfe9ea');R(0,-ob,SB,ob-3,'#2a1710');R(1,1-ob,SB-2,ob-5,'#f2c14e');R(3,3-ob,SB-6,ob-9,'#3a1e48');      // NG7: Samttafel an zwei Ringen
   for(var fx=6;fx<SB-6;fx+=8)R(fx,3-ob,1,ob-9,'#4d2a5e');[[1,1-ob],[SB-3,1-ob],[1,-6],[SB-3,-6]].forEach(function(p){R(p[0],p[1],2,2,'#fff3d2')});g.drawImage(tafel.bild((SB-8)*Q,(ob-11)*Q),4,4-ob,SB-8,ob-11)}
  g.font='17px "AT3 Text",monospace';var z=zeilen(g,text,SB-12),F=Math.floor(17*z.f);g.font=F+'px "AT3 Text",monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fbeecb';
  z.z.forEach(function(s,i){g.fillText(s,SB/2,SH/2+(i-(z.z.length-1)/2)*(F-1))});
  L4.bild({id:'aw3-schild',x:SX,y:SY-ob,w:SB,h:h+ob,fy:SFY,ebene:'sortiert',img:c})}
 L4.ort({id:'aw3-schild-tipp',name:String(text)+(tafel?'. '+tafel.name:''),platzhalter:false,beweglich:true,offen:true,rect:{x:SX-4,y:SY-12-ob,w:SB+4,h:SFY-SY+12+ob},anker:{x:SX+SB/2,y:SY-ob},tuer:{x:SX+SB/2,y:SFY+8},tippen:function(){if(tippen)tippen()}});return true}

// ── Wachssiegel: Bilder für den Knopf ──
var KK=null,KB=null,ziel='',wort=-1,druck=false,draussen=false,breite=0,lichtUm=0,arbeit=[],laeuftArbeit=0,B2={gemalt:0,zustand:'normal',nacht:false};
function lade(){if(/[?&]kk=0(?![0-9])/.test(root.location.search))return Promise.resolve(null);
 return new Promise(function(ja,nein){var s=D.createElement('script');s.src=BASIS+'kampfknopf.js'+(V?'?v='+V:'');s.onload=ja;s.onerror=nein;D.head.appendChild(s)}).then(function(){return root.AT3KAMPFKNOPF.bereit(BASIS+'../fonts/',V)}).then(function(){KK=root.AT3KAMPFKNOPF}).catch(function(e){console.warn('Kampfknopf:',e)})}
function neuesWort(){var n=KK.WORTE.length;wort=wort<0?Math.floor(Math.random()*n):(wort+1+Math.floor(Math.random()*(n-1)))%n}
function istNacht(){var G=root.L4GEB,h=root.L4NACHT&&G&&G.stunde?G.stunde():12;return h>=19.6||h<6.3}
function istGesperrt(){var L=lage();return!!L&&(!L.frei||!!(L.fa&&L.fa.max&&L.fa.zug>=L.fa.max))}
// Arbeit in kleinen Stücken mit Pause dazwischen; bis das neue Bild steht, bleibt das alte
function spaeter(f){arbeit.push(f);if(!laeuftArbeit)laeuftArbeit=setTimeout(function weiter(){var a=arbeit.shift();if(a)a();laeuftArbeit=arbeit.length?setTimeout(weiter,30):0},0)}
function lege(c,k){var o=KK.OV*2;c.className=k;c.style.cssText='left:-'+o+'px;top:-'+o+'px;width:'+c.width*2+'px;height:'+c.height*2+'px';return c}
function bilder(){var g=KK.groesse(breite,root.innerHeight),W=KK.WORTE[wort],k=g.w+'x'+g.h+W[0],z=istGesperrt()?'gesperrt':'normal',n=istNacht();
 var soll=k+z+n;if(soll===ziel)return;ziel=soll;arbeit=[];var K=KB&&KB.k===k?{k:k,G:KB.G,w:KB.w,en:KB.en}:null;
 if(!K){K={k:k,G:KK.anfang({w:g.w,h:g.h,wort:W[0],en:W[1]}),w:g.w,en:g.h>=36?W[1]:''};for(var i=0;i<KK.SCHRITTE;i++)spaeter(K.G.weiter)}
 spaeter(function(){var m=K.an=lege(KK.fertig(K.G,z,n),'awBild');K.wort=W[0];KB=K;B2.zustand=z;B2.nacht=n;B2.gemalt++;while(knopf.firstChild)knopf.removeChild(knopf.firstChild);knopf.appendChild(m);knopf.style.width=g.w*2+'px';knopf.style.height=g.h*2+'px'});if(z==='gesperrt')return;
 spaeter(function(){K.ab=lege(KK.fertig(K.G,'gedrueckt',n),'awBild');knopf.appendChild(K.ab);zeigen()});
 if(!(ruhe&&ruhe.matches))spaeter(function(){var s=D.createElement('span'),c=KK.glanz(K.G);s.className='awGl';s.style.cssText=K.an.style.cssText;s.style.display='';c.style.cssText='width:'+c.width*2+'px;height:'+c.height*2+'px';s.appendChild(c);knopf.appendChild(s);K.gl=s;zeigen()})}
function zeigen(){if(!KB||!KB.ab)return;var u=druck||warte;KB.ab.style.display=u?'':'none';KB.an.style.display=u?'none':'';if(KB.gl)KB.gl.style.display=u?'none':''}
// Viermal je Sekunde: Wort neu, sobald der Ludus verlassen und nicht mehr zu sehen ist (Breite 0); Größe, Nacht und Sperre nachsehen; Lichtschein anstoßen
function siegelTakt(){var b=rahmen.clientWidth,weg=!b,t=Date.now();if(b)breite=b;if(!breite)return;if(weg&&!draussen)neuesWort();draussen=weg;bilder();
 if(KB&&KB.gl&&!weg&&!knopf.hidden&&t-lichtUm>=7000){lichtUm=t;KB.gl.classList.remove('an');void KB.gl.offsetWidth;KB.gl.classList.add('an')}}
// ── Knopf ──
var CSS='#ludus4 .awFight{position:absolute;left:20px;right:20px;bottom:max(28px,calc(env(safe-area-inset-bottom) + 12px));max-width:420px;margin:0 auto;height:92px;padding:0;display:flex;align-items:center;justify-content:center;gap:18px;background:#8f1a10;border:5px solid #f2c14e;border-radius:0;'+
 'outline:4px solid #2a1710;box-shadow:none;color:#fff3d2;font:60px/60px "AT3 Text",ui-monospace,monospace;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}'+
 '#ludus4 .awFight[hidden]{display:none}#ludus4 .awFight img{width:52px;height:52px;image-rendering:pixelated}#ludus4 .awFight:active,#ludus4 .awFight[aria-busy]{background:#6a0c06}#ludus4 .awFight:focus-visible{outline-color:#fff3d2}'+
 '#ludus4 .awFight.hoch{bottom:auto;top:max(12px,env(safe-area-inset-top))}html.vb #ludus4 .awFight.hoch{top:calc(max(8px,env(safe-area-inset-top)) + 64px)}'+
 '@media (max-height:700px){#ludus4 .awFight{height:76px;font-size:50px;line-height:50px;bottom:max(18px,calc(env(safe-area-inset-bottom) + 10px))}#ludus4 .awFight img{width:39px;height:39px}}'+
 '@media (max-height:480px){#ludus4 .awFight{height:56px;max-width:260px;font-size:40px;line-height:40px;border-width:4px;bottom:max(12px,env(safe-area-inset-bottom))}html.vb #ludus4 .awFight.hoch{top:max(12px,env(safe-area-inset-top))}}'+
 '#ludus4 .awFight.siegel,#ludus4 .awFight.siegel:active,#ludus4 .awFight.siegel[aria-busy]{display:block;background:none;border:0;outline:0}#ludus4 .awFight.siegel[hidden]{display:none}#ludus4 .awFight.siegel:focus-visible{outline:3px solid #fff3d2;outline-offset:6px}'+
 '#ludus4 .awFight.siegel>*{position:absolute;display:block;pointer-events:none}#ludus4 .awFight.siegel canvas{display:block;image-rendering:pixelated}#ludus4 .awFight.siegel .awGl{overflow:hidden}'+
 '#ludus4 .awFight.siegel .awGl.an canvas{animation:awGlanz .98s steps(10) 1}@keyframes awGlanz{to{transform:translateX(-100%)}}@media (prefers-reduced-motion:reduce){#ludus4 .awFight.siegel .awGl{display:none}}';
function frei(){return[].every.call(rahmen.children,function(e){return e===knopf||e.tagName==='CANVAS'||e.classList.contains('l4mess')||e.classList.contains('l4blasen')/* SPR8: Sprechblasen halten den Knopf nicht auf, sie weichen ihm aus */||e.hidden||root.getComputedStyle(e).display==='none'})}
function pruefen(){if(knopf)knopf.hidden=!frei()}
function sehen(){beob.disconnect();beob.observe(rahmen,{childList:true});[].forEach.call(rahmen.children,function(e){if(e!==knopf)beob.observe(e,{attributes:true,attributeFilter:['hidden','style','class']})});pruefen()}
// Startblick (Hofplatz): Auf hohen Bildschirmen läge das Tor genau unter dem Knopf. Bis zur ersten Berührung rückt der Blick darum so weit nach unten, dass die Schwerter über dem Knopf stehen
function startblick(k){var o=L4.ortVon('courtyard');if(beruehrt||k.ch<600||!o||Math.abs(k.x-o.box.x-o.box.w/2)>1||Math.abs(k.y-o.box.y-o.box.h/2)>1)return;var y=1388-(k.ch/2-knopf.offsetHeight-38)/k.z;if(y>k.y+1)L4.kamera({y:y})}
function platz(){if(!knopf||knopf.hidden||!L4.laeuft())return;var k=L4.kamera();if(!beruehrt){startblick(k);k=L4.kamera()}var h=k.ch/k.z,rest=(L4.H-k.y-h/2)*k.z,hoch=knopf.classList.contains('hoch');
 if(h>=L4.H)hoch=false;else if(rest<1)hoch=true;else if(rest>UNTEN_RAND)hoch=false;knopf.classList.toggle('hoch',hoch)}
function bauen(){rahmen=D.querySelector('#ludus4 .l4rahmen');if(!rahmen||knopf)return;var st=D.createElement('style');st.id='aw3Css';st.textContent=CSS;D.head.appendChild(st);
 knopf=D.createElement('button');knopf.type='button';knopf.className=KK?'awFight siegel':'awFight';knopf.setAttribute('aria-label','Fight: pick an arena');
 if(KK){neuesWort();lichtUm=Date.now();var an=function(v){return function(){druck=v;zeigen()}};knopf.addEventListener('pointerdown',an(true));['pointerup','pointerleave','pointercancel'].forEach(function(e){knopf.addEventListener(e,an(false))});siegelTakt();setInterval(siegelTakt,250);root.addEventListener('resize',siegelTakt)}
 else{var i=D.createElement('img');i.src=BILD;i.alt='';i.draggable=false;knopf.appendChild(i);knopf.appendChild(D.createTextNode('FIGHT'))}
 knopf.onclick=los;rahmen.insertBefore(knopf,rahmen.querySelector('canvas').nextSibling);
 if(root.MutationObserver){beob=new root.MutationObserver(function(L){if(L.some(function(m){return m.type==='childList'}))sehen();else pruefen()});sehen()}rahmen.addEventListener('pointerdown',function(){beruehrt=true},true);setInterval(platz,250);platz()}

// Erst wenn die Mission möglich ist (Weltkern und Karte da, Arenakämpfe nicht abgeschaltet)
function start(){var L=lage();if(!L||!L.karte||!L.aus||L.aus['foreign-arena']){setTimeout(start,500);return}
 Promise.race([lade(),new Promise(function(ja){setTimeout(ja,8000)})]).then(bauen);
 var b=new root.Image();b.onload=function(){img=b;schwerter()};b.src=BILD;if(ruhe&&ruhe.addEventListener)ruhe.addEventListener('change',schwerter)}
root.AT3KAMPFSTART={los:los,schild:schild,stat:stat,knopf:function(){return knopf},
 bild:function(){return KK&&KB?{wort:KB.wort,en:KB.en,w:KB.w,zustand:B2.zustand,nacht:B2.nacht,gemalt:B2.gemalt,zeigt:B2.zustand==='normal'&&KB.ab&&(druck||warte)?'gedrueckt':B2.zustand}:null}};
start();
})(typeof self!=='undefined'?self:this);
