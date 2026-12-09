// WAS DIE DATEI TUT: Hauptkern-Oberfläche von B19 „Zuschauer als Teilnehmer und Freiwillige“ (AT3_GEBAEUDE.md 10.9, Teil C). Fenster „Liquid Courage“ im
// Rattenpergament (wie crowdledger.js): Todesquote (Mostly harmless / Sporting / Bloodbath), je Angebot an/aus mit Warteschlange, die Anwerber-Buden
// („Liquid Courage Tent“: Anwerber, Überreden, heute Angeworbene, Auto/Off/On), Logbuch der letzten Auftritte mit kurzem Satz, Ruf je Herkunftsort, Briefe der
// Bürgermeister und Summen. Dazu gastZeile(info) für die Gästekarte („Volunteer for Amateur Boxing Night · 3 drinks deep“).
// Daten: Meldung fw aus dem Weltkern (freiwillige.js, Teil A): {q, an:{boxing:1,…}, wart:{…}, anw:[[a,name,persuade,heute,modus?]], log:[[tick,ang,name,ortName,erg,lohn]],
// ruf:[[ort,ortName,ruf]], brief:[[tick,ortName,schluessel]], ges:{auftritte,tote,schwer,lohn,einnahmen}}. Befehle an den Weltkern (Art ART): {fw:1,q:n},
// {fw:1,ang:'boxing',an:0|1}, {fw:1,bude:a,anw:-1|0|1} (-1 Auto, 0 Off, 1 On). Texte sprache/freiwillige-en.json, erst beim ersten Gebrauch geladen.
// Leistung: nichts beim Start; geladen erst, wenn die Meldung fw liefert; neu gemalt nur bei offenem Fenster, geänderten Daten und höchstens einmal je Sekunde.
// Rechnet nichts am Spielstand. Notausschalter ?b19=0 (kein Knopf, kein Fenster, keine Zeile).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]b19=0/.test(root.location.search||''));
var ART='freiwillige', TAG=12000, ANG=['boxing','hero','tell','lions','execution'], WO={boxing:'pit',hero:'pit',tell:'pit',lions:'pit',execution:'theatre'};
var MODUS=[[-1,'auto'],[0,'aus'],[1,'an']], ERG=['heil','verletzt','schwer','tot','doktor'];
var UI={T:null,L:null,O:null,EL:null,fw:null,sig:'',zeit:0,offen:false};

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function hash(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
// Text zum Schlüssel; Felder mit Varianten (Liste) wählen wiederholbar über v
function tx(k,w,v){var T=UI.T||{},s=T[k];if(s==null)return k;if(Array.isArray(s))s=s[hash(v==null?k:v)%s.length];s=String(s);if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function zahl(n){n=Math.round(+n||0);var s=String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');return(n<0?'-':'')+s}
function laden(json){if(AUS)return Promise.reject(new Error('aus'));if(UI.L)return UI.L;
 return UI.L=json('sprache/freiwillige-en.json').then(function(d){UI.T=d&&d.texte||{};return FW},function(x){UI.L=null;throw x})}
function setzeTexte(T){UI.T=T}
function knopf(){return tx('knopf')}

// ── Befehle (geprüft wie im Weltkern erwartet) ──
function bQuote(n){n=+n;return n===0||n===1||n===2?{fw:1,q:n}:null}
function bAngebot(a,an){return ANG.indexOf(a)>=0&&(an===0||an===1)?{fw:1,ang:a,an:an}:null}
function bBude(a,m){a=+a;m=+m;return a>=0&&a===Math.floor(a)&&(m===-1||m===0||m===1)?{fw:1,bude:a,anw:m}:null}

// ── Bausteine ──
function wart(n){n=n|0;return n===0?tx('wart.0'):n===1?tx('wart.1'):tx('wart',{n:zahl(n)})}
function heute(n){n=n|0;return n===0?tx('bude.heute.0'):n===1?tx('bude.heute.1'):tx('bude.heute',{n:zahl(n)})}
function lohn(g){return(g|0)>0?tx('lohn',{gold:zahl(g)}):tx('lohn.0')}
function rufStufe(r){r=+r||0;return r>=60?4:r>=20?3:r>-20?2:r>-60?1:0}
function tag(tk){return Math.floor((+tk||0)/TAG)+1}
function knopfH(g,v,text,an,extra){return'<button type="button" class="knopf klein" data-fw="'+g+'" data-v="'+esc(v)+'"'+(extra||'')+' aria-pressed="'+(an?'true':'false')+'">'+esc(text)+'</button>'}

function quoteH(fw){var q=fw.q|0,h='<h3>'+esc(tx('h.quote'))+'</h3><div class="fw-reihe">';
 for(var i=0;i<3;i++)h+=knopfH('q',i,tx('q.'+i),q===i);return h+'</div><p class="leise">'+esc(tx('q.'+q+'.info'))+'</p>'}
function angeboteH(fw){var A=fw.an||{},W=fw.wart||{},h='<h3>'+esc(tx('h.angebote'))+'</h3>';
 ANG.forEach(function(a){var an=!!A[a],fehlt=fw.steht&&!fw.steht[a];h+='<div class="fw-zeile"><span><b>'+esc(tx('ang.'+a))+'</b> · '+esc(tx('wo.'+WO[a]))+'<small>'+
  (fehlt?'<span class="schlecht">'+esc(tx('fehlt',{wo:tx('wo.'+WO[a])}))+'</span> · ':esc(wart(W[a]))+' · ')+esc(tx('ang.'+a+'.info'))+'</small></span>'+
  knopfH('ang',a,an?tx('an'):tx('aus'),an,' data-an="'+(an?0:1)+'"')+'</div>'});return h}
// Buden: bd [[a,id,modus,hatAnwerber]] (alle Beer Tents/Wine Stalls) mit anw [[a,name,überreden,heute]] verbunden; ohne bd nur anw (Modus dann r[4] oder Auto)
function budenListe(fw){var A={},L=[];(fw.anw||[]).forEach(function(r){A[r[0]|0]=r});
 if(Array.isArray(fw.bd))fw.bd.forEach(function(b){var r=A[b[0]|0]||[b[0]|0,'',0,0];L.push([r[0],r[1],r[2],r[3],b[2]==null?-1:b[2]])});
 else(fw.anw||[]).forEach(function(r){L.push([r[0],r[1],r[2],r[3],r[4]==null?-1:r[4]])});return L}
function budenH(fw){var L=budenListe(fw),h='<h3>'+esc(tx('h.buden'))+'</h3>';if(!L.length)return h+'<p class="witz">'+esc(tx('bude.leer'))+'</p>';
 L.forEach(function(r,i){var m=+r[4];h+='<div class="fw-zeile"><span><b>'+esc(L.length>1?tx('bude.n',{n:i+1}):tx('bude.name'))+'</b><small>'+(r[1]?esc(tx('bude.anwerber',{name:r[1]}))+' · ':'')+
  (r[1]?esc(tx('bude.ueberreden',{n:r[2]|0}))+' · '+esc(heute(r[3])):esc(tx('bude.ohne')))+'</small>'+(r[1]?'<small class="witz">“'+esc(tx('spruch',null,r[1]+'#'+(r[3]|0)))+'”</small>':'')+'</span><span class="fw-reihe">';
  MODUS.forEach(function(x){h+=knopfH('bude',x[0],tx('modus.'+x[1]),m===x[0],' data-a="'+(r[0]|0)+'"')});h+='</span></div>'});
 return h+'<p class="leise">'+esc(tx('modus.info'))+'</p>'}
function neueste(L,n){return(L||[]).slice().sort(function(a,b){return(+b[0]||0)-(+a[0]||0)}).slice(0,n)}      // Reihenfolge der Meldung egal
function logH(fw){var L=neueste(fw.log,12),h='<h3>'+esc(tx('h.log'))+'</h3>';if(!L.length)return h+'<p class="witz">'+esc(tx('log.leer'))+'</p>';
 L.forEach(function(r){var e=ERG[r[4]|0]||'heil',w=ERG.indexOf(e);
  h+='<div class="fw-zeile"><span>'+esc(tx('log.zeile',{tag:tag(r[0]),name:r[2]||'?',ort:r[3]||'?',ang:tx('ang.'+r[1])}))+'<small><b class="'+(w===3||w===2?'schlecht':'')+'">'+esc(tx('aus.'+e))+'</b> · '+
   esc(lohn(r[5]))+' · <i>'+esc(tx('witz.'+w,null,r[0]+'#'+r[2]))+'</i></small></span></div>'});return h}
function rufH(fw){var L=(fw.ruf||[]).slice().sort(function(a,b){return(+b[2]||0)-(+a[2]||0)}),h='<h3>'+esc(tx('h.ruf'))+'</h3>';if(!L.length)return h+'<p class="witz">'+esc(tx('ruf.leer'))+'</p>';
 L.slice(0,12).forEach(function(r){var n=Math.round(+r[2]||0);h+='<div class="fw-zeile"><span>'+esc(tx('ruf.zeile',{ort:r[1]||'?',n:(n>0?'+':'')+n}))+'<small>'+esc(tx('ruf.'+rufStufe(n)))+'</small></span></div>'});return h}
function briefeH(fw){var L=neueste(fw.brief,5),h='<h3>'+esc(tx('h.briefe'))+'</h3>';if(!L.length)return h+'<p class="witz">'+esc(tx('brief.leer'))+'</p>';
 L.forEach(function(r){h+='<div class="fw-brief"><small>'+esc(tx('brief.kopf',{tag:tag(r[0]),ort:r[1]||'?'}))+'</small>“'+esc(tx(String(r[2]||'brief.gut'),{ort:r[1]||'?'},r[0]+'#'+r[1]))+'”</div>'});return h}
function summeH(fw){var G=fw.ges||{};return'<h3>'+esc(tx('h.summe'))+'</h3><p>'+[tx('g.auftritte',{n:zahl(G.auftritte)}),tx('g.tote',{n:zahl(G.tote)}),tx('g.schwer',{n:zahl(G.schwer)}),
 tx('g.lohn',{gold:zahl(G.lohn)}),tx('g.einnahmen',{gold:zahl(G.einnahmen)})].map(esc).join(' · ')+'</p>'}
// Ganzer Inhalt des Fensters aus der Meldung fw (rein, testbar)
function html(fw){if(!fw)return'<p class="witz">'+esc(tx('leer'))+'</p>';
 return'<p class="witz">'+esc(tx('intro',null,'i'+tag(((fw.log||[]).slice(-1)[0]||[0])[0])))+'</p>'+quoteH(fw)+angeboteH(fw)+budenH(fw)+logH(fw)+rufH(fw)+briefeH(fw)+summeH(fw)}

// Zeile der Gästekarte aus {ang, pegel, wartet}; '' ohne Freiwilligen-Bezug
function gastZeile(info,T){if(AUS||!info)return'';if(T)UI.T=T;var a=ANG.indexOf(info.ang)>=0?info.ang:null,p=Math.max(0,+info.pegel||0)|0;
 var pg=p===0?tx('gast.pegel.0'):p===1?tx('gast.pegel.1'):tx('gast.pegel',{n:p});
 if(info.wartet)return a?tx('gast.wartet.ang',{wo:tx('wo.'+WO[a]),ang:tx('ang.'+a)}):tx('gast.wartet',{wo:tx('wo.pit')});
 if(a)return tx('gast.will',{ang:tx('ang.'+a)})+' · '+pg;
 return p>0?tx('gast.angetrunken',{n:p}):''}

// ── Fenster ──
function stil(){if(document.getElementById('fwStil'))return;var s=document.createElement('style');s.id='fwStil';
 s.textContent='#fwFenster h3{font-weight:normal;color:var(--blut);margin:10px 0 2px;font-size:20px}#fwFenster .fw-reihe{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0}'+
  '#fwFenster button[aria-pressed=true]{background:var(--blut);color:var(--papier)}#fwFenster .fw-zeile{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:4px 0;font-size:17px}'+
  '#fwFenster .fw-zeile>span:first-child{flex:1 1 200px}#fwFenster small{display:block;font-size:15px;color:var(--tinte2)}#fwFenster .witz{font-style:italic;margin:6px 0}'+
  '#fwFenster .fw-brief{margin:6px 0;padding-left:8px;border-left:3px solid var(--tinte2);font-style:italic}';
 document.head.appendChild(s)}
function rahmen(){if(UI.EL)return UI.EL;stil();var EL=UI.EL=document.createElement('section');EL.className='papier';EL.id='fwFenster';EL.hidden=true;
 EL.innerHTML='<div class="kopf"><h2 id="fwTitel"></h2><span><button type="button" class="knopf klein" data-fw="zu" id="fwZu"></button></span></div><div id="fwInhalt"></div>';
 var vor=UI.O&&UI.O.nach||document.getElementById('feld');if(vor&&vor.parentNode)vor.parentNode.insertBefore(EL,vor.nextSibling);else document.body.appendChild(EL);
 EL.addEventListener('click',function(ev){var b=ev.target&&ev.target.closest&&ev.target.closest('[data-fw]');if(b)klick(b.dataset.fw,b.dataset.v,b.dataset)});return EL}
function senden(w){if(!w||!UI.O||!UI.O.befehl)return false;UI.O.befehl(ART,w);return true}
// Antippen im Fenster; ändert die eigene Kopie sofort (die nächste Meldung bestätigt sie)
function klick(g,v,ds){var fw=UI.fw;if(g==='zu')return zu();if(!fw)return;var w=null;
 if(g==='q'){w=bQuote(+v);if(w)fw.q=w.q}
 else if(g==='ang'){w=bAngebot(v,+(ds&&ds.an));if(w){fw.an=fw.an||{};fw.an[v]=w.an}}
 else if(g==='bude'){w=bBude(ds&&ds.a,+v);if(w){(fw.anw||[]).forEach(function(r){if((r[0]|0)===w.bude)r[4]=w.anw});(fw.bd||[]).forEach(function(b){if((b[0]|0)===w.bude)b[2]=w.anw})}}
 if(senden(w)){UI.sig='';malen(true)}return w}
function malen(jetzt){if(!UI.offen||!UI.EL)return;var s=JSON.stringify(UI.fw||null),t=Date.now();if(!jetzt&&(s===UI.sig||t-UI.zeit<1000))return;UI.sig=s;UI.zeit=t;
 var I=document.getElementById('fwInhalt');if(I)I.innerHTML=html(UI.fw);if(root.AT3SPIEL)root.AT3SPIEL.freiwillige={offen:true,q:UI.fw?UI.fw.q:null}}
function kopie(x){return x?JSON.parse(JSON.stringify(x)):null}
// o = {befehl(art,w), daten(), nach, sprich}
function oeffnen(o){if(AUS)return Promise.resolve(false);UI.O=o||UI.O;return (UI.T?Promise.resolve():UI.O&&UI.O.json?laden(UI.O.json):Promise.resolve()).then(function(){
 rahmen();UI.EL.hidden=false;UI.offen=true;document.getElementById('fwTitel').textContent=tx('titel');document.getElementById('fwZu').textContent=tx('zu');
 UI.fw=kopie(UI.O&&UI.O.daten?UI.O.daten():UI.fw);malen(true);if(UI.EL.scrollIntoView)try{UI.EL.scrollIntoView({block:'nearest'})}catch(x){}
 if(UI.O&&UI.O.sprich)UI.O.sprich(tx('titel')+'. '+tx('intro',null,'s'));return true})}
function zu(){if(UI.EL)UI.EL.hidden=true;UI.offen=false;if(root.AT3SPIEL)root.AT3SPIEL.freiwillige={offen:false}}
// Neue Meldung: nur bei offenem Fenster neu malen
function neu(fw){if(AUS||!UI.offen)return;if(fw&&Date.now()-UI.zeit>=1000)UI.fw=kopie(fw);malen(false)}

var FW={AUS:AUS,ART:ART,ANG:ANG,WO:WO,laden:laden,setzeTexte:setzeTexte,tx:tx,knopf:knopf,html:html,gastZeile:gastZeile,bQuote:bQuote,bAngebot:bAngebot,bBude:bBude,
 oeffnen:oeffnen,zu:zu,neu:neu,klick:klick,rufStufe:rufStufe,esc:esc,_ui:UI};
if(typeof module!=='undefined'&&module.exports)module.exports=FW;else root.AT3FREIWILLIGEUI=FW;
})(typeof self!=='undefined'?self:this);
