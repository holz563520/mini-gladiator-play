// WAS DIE DATEI TUT: Ausrüstungspuppe (GUERTEL_FAHRPLAN.md, Schritt GU3): self.AT3AUSRUESTEN. Zeigt einen eigenen Gladiator mit neun Rüstungsplätzen (der neunte ist der Gürtel) und
// drei Plätzen für Waffen und Schild, im Blatt von waffenliste.js. Platz antippen → was er dort trägt (Take it off) und alle freien passenden Stücke, stärkstes zuerst (Put on).
// Öffnet sich von der Gladiatorkarte (Knopf „Equipment“, oben und unter Tage) und aus der Übersicht der Waffenkammer („Dress the fighters“).
// Daten vom Weltkern (glaDaten kammer: mann, platz), Befehle waffeGib, waffeNimm (leer:1 = Platz bleibt frei, leer:0 = wieder die Automatik) und waffeFest; hier wird nichts gerechnet.
// Figur: echte 1.0-Figur mit ihrer Ausrüstung aus dem Kampfkern (KK.ludusbild, Spalte „stehen“), einmal je Änderung. Kosten: geschlossen nichts, offen nur bei Änderungen.
// Notausschalter ?gu3=0 (dazu ?wk=0, ?wk4=0). Texte sprache/waffenbrief-en.json.
(function(root){
'use strict';
var L=root.AT3WAFFENLISTE,D=root.document;if(!L||!D||/[?&]gu3=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var _=L._,t=_.t,ESC=_.ESC,PID=0,PLATZ='',B=null,WAHL=null,NR=0,WARTE=false,NUR=false,FIG={k:'',c:null,frage:''};
// Lage im Gitter: drei Spalten, die Figur steht in der Mitte neben Schultern, Armen und Beinen
var ORT=[['secondary',1,1],['helm',2,1],['shield',3,1],['leftshoulder',1,2],['rightshoulder',3,2],['leftarm',1,3],['rightarm',3,3],['leftleg',1,4],['rightleg',3,4],['chestplate',1,5],['belt',2,5],['weapon',3,5]];
function leib(){return _.el('.wk4leib[data-s="mann"]')}
function kern(){return _.kern()}
function TRO(){var T=root.AT3TROPHAEE;return T&&T.an()?T:null}      // BO2 (trophaee.js): Platz „Special item“ unter den zwölf Plätzen
function auf(pid){NUR=false;PID=+pid||0;PLATZ='';B=WAHL=null;stil();var e=leib();e.innerHTML='<p class="leise">'+ESC(t('laedt'))+'</p>';e.scrollTop=0;_.titel('…','');return hole()}
function hole(){var nr=++NR,pid=PID,pl=PLATZ;return Promise.all([_.frage({was:'mann',pid:pid}),pl&&pl!=='special'?_.frage({was:'platz',pid:pid,platz:pl}):null]).then(function(r){if(nr!==NR||pid!==PID||pl!==PLATZ)return;
  B=r[0];if(B&&!B.pid&&B.leute.length){PID=B.leute[0];return hole()}WAHL=r[1];if(pl&&!WAHL&&pl!=='special')PLATZ='';zeichne()})}
function frisch(){if(!WARTE)return hole()}
function werte(s){var g=s.guertel;return(g?[t('guertel.kurz1',{p:_.eine(g.schutz)}),t('guertel.kurz2',{g:_.eine(g.glance),h:_.eine(g.hold)})]:[t('zeile.werte',{p:s.power,z:s.zustand})]).map(function(z){return '<em>'+ESC(z)+'</em>'}).join('')}
function zeichne(){var e=leib(),T=_.tx(),y=e.scrollTop,h;if(!B||!B.pid){_.titel(t('puppe.titel'),'');e.innerHTML='<p class="leise">'+ESC(t('puppe.leer'))+'</p>';return}
 if(PLATZ==='special'&&TRO()){_.titel(TRO().texte().texte.platz,B.name);TRO().wahl(e,B,WARTE);return}if(PLATZ){waehlen(e,T,y);return}_.titel(B.name,T.rolle[B.rolle]||B.rolle);
 h=B.weg?'<p class="wk4schild">'+ESC(t('puppe.weg',{wer:B.name}))+'</p>':'';h+='<div class="gu3puppe"><div class="gu3figur"><canvas width="46" height="90" aria-hidden="true"></canvas></div>';
 ORT.forEach(function(o){var p=B.plaetze.filter(function(x){return x.p===o[0]})[0],s=p&&p.hat;if(!p)return;
  h+='<button class="gu3platz'+(s?' voll':'')+'" data-wk4="mannplatz" data-id="'+o[0]+'" style="grid-column:'+o[1]+';grid-row:'+o[2]+'"><i>'+ESC(T['puppe.platz'][o[0]])+'</i><canvas width="112" height="80"></canvas><b>'+ESC(s?s.name||s.ng&&s.ng[0]||T.guete[s.q|0]:p.leer?t('puppe.nackt'):p.frei?t('puppe.frei',{n:_.zahl(p.frei)}):t('puppe.nichts'))+'</b></button>'});
 if(TRO())h+=TRO().platz(PID);h+='</div>';if(B.leute.length>1)h+='<div class="gu3blatt"><button class="knopf" data-wk4="mannvor">‹ '+ESC(t('puppe.vor'))+'</button><button class="knopf" data-wk4="mannnach">'+ESC(t('puppe.nach'))+' ›</button></div>';
 h+='<p class="leise">'+ESC(t('puppe.hilfe'))+'</p>';e.innerHTML=h;e.scrollTop=y;bild();figur();if(TRO())TRO().fuellen(true)}
function knopf(a,id,text,kl,aus){return '<button class="knopf'+(kl?' '+kl:'')+'" data-wk4="'+a+'"'+(id?' data-id="'+ESC(id)+'"':'')+(aus||WARTE?' disabled':'')+'>'+ESC(text)+'</button>'}
function zeile(s,i,rechts){return '<div class="gu3z"><button class="gu3zb" data-wk4="mannbrief" data-id="'+ESC(s.id)+'"><canvas width="112" height="112" data-i="'+i+'"></canvas><span><b>'+ESC(_.name(s))+'</b>'+werte(s)+'</span></button>'+rechts+'</div>'}
function waehlen(e,T,y){var w=WAHL,h='',s=w.hat,fest=s&&String(s.marke).indexOf('f')>=0;_.titel(T['puppe.platz'][PLATZ],w.name);
 if(w.weg)h+='<p class="wk4schild">'+ESC(t('puppe.weg',{wer:w.name}))+'</p>';h+='<h3>'+ESC(t('puppe.jetzt'))+'</h3>';
 if(s)h+=zeile(s,-1,knopf('mannab','',t('puppe.ab'),'wk4rot',w.weg));else h+='<p class="leise">'+ESC(t(w.leer?'puppe.leerHand':'puppe.leerPlatz',{wer:w.name}))+'</p>';
 if(fest||w.leer)h+='<p class="leise">'+(fest?ESC(t('puppe.fest'))+' ':'')+'</p>'+knopf('mannauto','',t('puppe.auto'),'wk4breit');
 h+='<h3>'+ESC(t('puppe.auswahl'))+(w.gesamt?' ('+_.zahl(w.gesamt)+')':'')+'</h3>';if(!w.gesamt)h+='<p class="leise">'+ESC(t('puppe.keins'))+'</p>';
 w.zeilen.forEach(function(q,i){h+=zeile(q,i,knopf('manngib',q.id,t('puppe.an'),'',w.weg))});if(w.gesamt>w.zeilen.length)h+='<p class="leise">'+ESC(t('puppe.mehr',{n:_.zahl(w.gesamt-w.zeilen.length)}))+'</p>';
 e.innerHTML=h;e.scrollTop=y;bild()}
// Bilder der Stücke (kommen nach, waffenliste.js ruft hier wieder an)
function bild(){var e=leib();if(!e||!B)return;if(PLATZ&&WAHL){e.querySelectorAll('canvas[data-i]').forEach(function(c){var i=+c.dataset.i;_.malen(c,i<0?WAHL.hat:WAHL.zeilen[i],1.5)});return}
 e.querySelectorAll('.gu3platz').forEach(function(k){var p=B.plaetze.filter(function(x){return x.p===k.dataset.id})[0];if(p&&p.hat)_.malen(k.querySelector('canvas'),p.hat,1.5)})}
// Die Figur: nur neu, wenn sich Mann oder Ausrüstung geändert haben; bis dahin bleibt das alte Bild desselben Mannes stehen
function figMalen(){var e=leib(),c=e&&e.querySelector('.gu3figur canvas');if(!c)return;var g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);if(FIG.c&&FIG.pid===PID)g.drawImage(FIG.c,-13,-2)}      // enger Ausschnitt um den Mann: 46 von 68 Punkten Breite
function figur(){var k=PID+'|'+B.plaetze.map(function(p){return p.hat?p.hat.id+(p.hat.zustand>=60?0:1):''}).join(),pid=PID,K=kern();figMalen();if(FIG.k===k||FIG.frage===k||!K||!K.glaDaten)return;FIG.frage=k;
 K.glaDaten({person:pid}).then(function(r){if(!r||!r.g||!r.g.appearance)throw 0;return _.kampf('ludusbild',{gs:[{id:pid,g:r.g}]})}).then(function(r){var b=r&&r.bilder&&r.bilder[0];if(!b)throw 0;
  var c=D.createElement('canvas');c.width=b.cw;c.height=b.ch;c.getContext('2d').drawImage(b.bild,8*b.cw,0,b.cw,b.ch,0,0,b.cw,b.ch);if(b.bild.close)b.bild.close();if(FIG.frage!==k)return;FIG={k:k,c:c,pid:pid,frage:''};figMalen()})
  .catch(function(x){if(FIG.frage===k)FIG.frage='';if(x&&root.console)console.warn('GU3 figure:',x)})}

// ── Knöpfe ──
function tun(art,w,text){if(WARTE)return Promise.resolve();WARTE=true;leib().querySelectorAll('.knopf').forEach(function(b){b.disabled=true});
 return _.tu(art,w).then(function(q){WARTE=false;_.melde(q.ok?text:t('nein.'+q.grund)||t('nein.zeit'));if(q.ok&&PLATZ&&art!=='waffeFest'&&w.leer!==0){PLATZ='';WAHL=null;leib().scrollTop=0}return hole()})}
function blaettern(d){var P=B.leute,i=P.indexOf(PID);PID=P[(i+d+P.length)%P.length];_.melde('');return hole()}
function klick(a,k){if(!B||WARTE)return;var id=k.dataset.id;
 if(a==='mannplatz'){PLATZ=id;WAHL=null;leib().scrollTop=0;_.melde('');hole()}else if(a==='mannvor')blaettern(-1);else if(a==='mannnach')blaettern(1);else if(a==='mannbrief')L.brief(id);
 else if(a==='manngib')tun('waffeGib',{id:id,pid:PID},t('ok.waffeGib',{wer:B.name}));
 else if(a==='manntro'){if(!TRO())return;WARTE=true;zeichne();var zu=+k.dataset.p;TRO().gib(id,zu).then(function(gr){WARTE=false;var satz=TRO().antwort(gr,zu,B&&B.name);if(NUR&&!gr){L.zu();if(root.AT3MANN)root.AT3MANN.melde(satz);if(root.AT3MANNGEAR)root.AT3MANNGEAR.hole();return}_.melde(satz);if(!gr)PLATZ='';return hole()})}
 else if(a==='mannab')tun('waffeNimm',{pid:PID,platz:PLATZ,leer:1},t('ok.waffeNimm',{wer:B.name}));
 else if(a==='mannauto'){if(WAHL.hat)tun('waffeFest',{id:WAHL.hat.id,pid:0},t('ok.auto'));else tun('waffeNimm',{pid:PID,platz:PLATZ,leer:0},t('ok.auto'))}}
// Zurück aus der Auswahl führt auf die Puppe
function zurueck(){if(!PLATZ)return false;if(NUR){L.zu();return true}PLATZ='';WAHL=null;leib().scrollTop=0;zeichne();hole();return true}

// ── Knopf auf der Gladiatorkarte (Ereignis ludus4:gladiator, oben und in der Kaserne) ──
root.addEventListener('ludus4:gladiator',function(ev){var d=ev.detail||{},e=d.karte;if(!e||!d.id||d.gm&&root.AT3GM8&&root.AT3MANNGEAR||!L.bereit()||e.querySelector('.gu3knopf'))return;
 var p=D.createElement('p'),b=D.createElement('button');b.type='button';b.className='knopf gu3knopf';b.textContent=t('puppe.knopf');b.style.cssText='width:100%;min-height:48px';b.onclick=function(){L.mann(d.id)};p.appendChild(b);var q=e.querySelector('p');if(q)q.after(p);else e.appendChild(p)});
function stil(){if(D.getElementById('gu3Css'))return;var c=D.createElement('style');c.id='gu3Css';c.textContent=
 '#wk4 .gu3puppe{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:8px 0}#wk4 .gu3figur{grid-column:2;grid-row:2/5;display:flex;align-items:flex-end;justify-content:center;border:3px solid var(--rand);background:linear-gradient(#6a1d16,#4a100c 84%,#3a2616 84%,#2a1a10)}#wk4 .gu3figur canvas{width:100%;image-rendering:pixelated;display:block}'+
 '#wk4 .gu3platz{display:flex;flex-direction:column;align-items:center;justify-content:space-between;min-width:0;min-height:92px;padding:5px 4px;background:var(--papier2);border:2px dashed var(--tinte2);color:var(--tinte);font-size:17px;line-height:1.05;cursor:pointer}#wk4 .gu3platz.voll{background:var(--knopf);border-style:solid;border-color:var(--rand)}#wk4 .gu3platz:active{background:var(--knopf-an)}#wk4 .gu3platz>*{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;pointer-events:none}#wk4 .gu3platz i{font-style:normal;color:var(--tinte2)}#wk4 .gu3platz b{font-weight:normal}#wk4 .gu3platz canvas{width:56px;height:40px;image-rendering:pixelated}'+
 '#wk4 .gu3blatt{display:grid;grid-template-columns:1fr 1fr;gap:6px}#wk4 .gu3z{display:flex;align-items:center;gap:8px;border-bottom:1px dotted var(--rand);padding:4px 0}#wk4 .gu3z .knopf{flex:none;min-width:84px;min-height:52px}#wk4 .gu3zb{flex:1;min-width:0;display:flex;align-items:center;gap:8px;min-height:64px;padding:0 2px;text-align:left;background:none;border:0;color:var(--tinte);font-size:20px;line-height:1.1;cursor:pointer}#wk4 .gu3zb canvas{width:56px;height:56px;flex:none}#wk4 .gu3zb span{min-width:0}#wk4 .gu3zb b{display:block;font-weight:normal}#wk4 .gu3zb em{display:block;font-style:normal;font-size:17px;color:var(--tinte2)}';D.head.appendChild(c)}
root.AT3AUSRUESTEN={auf:auf,special:function(){NUR=!!(root.AT3GM8&&root.AT3MANNGEAR&&root.AT3MANN.offen());/* GM8: danach zurück auf Gear, nicht auf die Puppe */PLATZ='special';WAHL=null;return hole()},frisch:frisch,bild:bild,klick:klick,zurueck:zurueck,lage:function(){return{pid:PID,platz:PLATZ,mann:B,wahl:WAHL,figur:!!FIG.c&&FIG.pid===PID&&!FIG.frage,wartet:WARTE}}};
})(typeof self!=='undefined'?self:this);
