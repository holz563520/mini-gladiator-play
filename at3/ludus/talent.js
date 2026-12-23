// WAS DIE DATEI TUT: Seite Talent im Gladiatormenü und „1 in …“ auf der Bühne (GLADIATORMENUE_FAHRPLAN.md, Schritt GM4): self.AT3TALENT. Hängt sich an den Rahmen aus mann.js (Ereignisse ludus4:gladiator und ludus4:gmperson).
// · Seltenheit des Mannes: dieselbe Zahl wie beim Kauf (1.0 buy-odds.js im Kampfkern, KA.karten, Text oddsText aus spiel.js). Schaubild: alle Männer vom Sklavenmarkt als Säulen, seine Säule rot.
// · Je Waffenart Obergrenze, heutiger Stand und wie selten so eine Obergrenze ist (Tafel KK.seltenheit im Kampfkern, aus dem Generator gerechnet, einmal je Sitzung). Zweihänder haben eine eigene Tafel: Riesen.
// · Schloss je Waffenart: Befehl waffeArt (rangfolge.js, GM1), je Platz höchstens eine. Danach Leiste mit Undo und einmal „Everyone: his best“ (sperrt jedem Geprüften ohne Schloss seine beste Art).
// · Darunter die Akte aus assessment.js (Auffälliges, Werte Ist → Soll, Einordnung), die Zeile „After dark“ und das Schmiedetalent. Results führt hierher, auch vom Rundgang im Assessment Center (zeige).
// · Fragezeichen: Vor der Prüfung überall „?“, Waffen in fester Reihenfolge, nichts verrät etwas.
// Kosten: geschlossen nichts, offen nichts je Bild; je Mann und Änderung eine Karte und eine Rangfolge im Hintergrund, Waffenbilder einmal je Sitzung. Nichts Neues im Spielstand.
// Notausschalter ?gm4=0 (Seite wie bei GM2), dazu ?gm2=0, ?gm=0. Texte ../sprache/gm-talent-en.json.
(function(root){
'use strict';
var D=root.document;if(!D||/[?&]gm[24]?=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var TX=null,TAFEL=null,BILD={},BILDER=null,A=null,NR=0,EXTRA=null,mess={ms:0,fehler:''};
var SCHLOSS={zu:'M7 2h10v8h3v12H4V10h3zM10 5v5h4V5z',auf:'M7 2h10v5h-3V5h-4v5h10v12H4V10h3z'};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function t(k,w){var s=TX&&TX[k]!=null?TX[k]:k;return String(s).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function S(){return root.AT3SPIEL||null}
function kern(){return S()&&S().kern?S().kern():null}
function per(id){var G=S()&&S().glad;return G&&G.per&&G.per[id]||null}
function vor(p){return String(p&&p.name||'He').split(' ')[0]}
function warne(x){mess.fehler=String(x&&x.message||x);if(root.console)console.warn('GM4:',x)}
function art(d,viele){return TX.arten[d]?TX.arten[d][viele?1:0]:d}
function kennt(u,pf){var X=root.AT3ASSESS;return !u||!!X&&X.kennt(u,pf)}
var BEREIT=root.fetch&&SKRIPT?root.fetch(BASIS+'../sprache/gm-talent-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j;return true}).catch(function(e){warne(e);return false}):Promise.resolve(false);
function kampf(was,w){var s=S();return s.lf.anschluss().then(function(K){var k=K.starteKern('',V||s.lf.V);return k.bereit.then(function(){return new Promise(function(ok,no){var nr=++K.nr;K.warte[nr]={ok:ok,nein:no};k.w.postMessage({art:was,nr:nr,wunsch:w||{}})})})})}
function tafel(){return TAFEL?Promise.resolve(TAFEL):kampf('seltenheit').then(function(r){return TAFEL=r})}
// So gut oder besser: Anteil am Markt für die Obergrenze v der Waffenart d
function anteil(d,v){var L=TAFEL.zweihaender.indexOf(d)>=0?TAFEL.zwei:TAFEL.waffe,i=Math.max(0,Math.round(v)),p=L[Math.min(i,L.length-1)];return{atLeast:Math.max(p||0,1e-12),better:L[i+1]||0}}
function einVon(o){var r=S().kandidat.odds(o);r.ein=r.ein.replace(/\.0$/,'');return r}      // wie beim Kauf, nur „1 in 6“ statt „1 in 6.0“

// ══════ Aufbau ══════
function offen(){var M=root.AT3MANN;return !!M&&M.offen()}
function marke(){var b=D.querySelector('#gm .gmbuehne'),e=b&&b.querySelector('.gm4sel');if(!b||e)return e;e=D.createElement('button');e.type='button';e.className='gm4sel';e.dataset.gm='talent';b.appendChild(e);return e}
function setzeMarke(o){var e=marke();if(!e)return;e.className='gm4sel'+(o?' b'+o.band:' u');e.innerHTML='<b>'+esc(o?o.ein:t('unb'))+'</b>'+esc(o?o.name:t('unbName'))}
function beginne(d){if(!TX||!d.gm||!d.karte)return;stil();var id=+d.id,p=per(id),B=d.karte;if(!p)return;A={id:id,karte:B,g:null,k:null,rang:null,stueck:0,offen:!!(EXTRA&&EXTRA.id===id),kopf:EXTRA&&EXTRA.id===id?EXTRA.kopf||'':'',teile:{}};
 B.classList.add('gm4');['kopf','selten','waffen','akte','schmiede'].forEach(function(n){var e=D.createElement('div');e.className='gm4'+n;e.dataset.gms='talent';A.teile[n]=e;B.appendChild(e)});
 A.teile.kopf.innerHTML=A.kopf;lage();if(unb()===1)setzeMarke(null);else{var m=marke();m.className='gm4sel leer'}A.teile.selten.innerHTML='<p class="leise">'+esc(t('laedt'))+'</p>'}
function unb(){var p=per(A.id);return A.offen||!p?0:p.u||0}
function lage(){A.karte.classList.toggle('gm4fertig',!unb());A.karte.classList.toggle('gm4unb',unb()===1)}
// Neue Daten: beim Öffnen und nach jeder Änderung (Medicus, Training, Prüfung, Klasse, Schloss)
function daten(d){if(!A||A.id!==+d.id||A.karte!==d.karte)return;var a=A,nr=++NR,s=S(),t0=root.performance.now();a.g=d.g;lage();
 return Promise.all([s.kandidat.laden(),tafel(),s.lf.anschluss().then(function(K){return K.karten({lot:[d.g],ohneBild:true},'',s.lf.V)}),kern().glaDaten({rang:1})]).then(function(r){if(A!==a||nr!==NR||!offen())return;
  a.k=r[2].karten[0];(r[2].bilder||[]).forEach(function(b){if(b&&b.close)b.close()});a.rang=vonRang(r[3]);
  return wartendes(a).then(function(){if(A!==a||nr!==NR)return;zeichne();mess.ms=root.performance.now()-t0})})
  .catch(function(x){warne(x);if(A===a&&nr===NR)a.teile.selten.innerHTML='<p class="leise">'+esc(t('fehler'))+'</p>'})}
function vonRang(R){return R&&R.leute&&R.leute.filter(function(l){return l.pid===A.id})[0]||null}
// Wartet er auf die gesperrte Art, weil das Stück in seiner Hand selbst gesperrt ist?
function wartendes(a){a.stueck={};var W=a.rang&&a.rang.wartet||{};if(!Object.keys(W).length)return Promise.resolve();return kern().glaDaten({kammer:{was:'mann',pid:a.id}}).then(function(B){(B&&B.plaetze||[]).forEach(function(x){if(W[x.p]&&x.hat&&String(x.hat.marke||'').indexOf('f')>=0)a.stueck[x.p]=1})}).catch(function(){})}
function zeichne(){lage();selten();waffen();akte();schmiede()}
function setz(n,h){var e=A.teile[n];if(e._h===h)return false;e._h=h;e.innerHTML=h;return true}

// ══════ Seltenheit ══════
function saeulen(tal){var L=[],k,G=TAFEL.mann,m=0;for(k=11;k<=31;k++){var v=Math.round(1+99*k/32),n=Math.round(1+99*(k+1)/32),p=G[v]-G[Math.min(101,n)];if(k===11)p=1-G[n];if(k===31)n=101;L.push([k===11?0:v,p,n]);m=Math.max(m,p)}
 return L.map(function(x){return'<i'+(tal!=null&&tal>=x[0]&&tal<x[2]?' class="d"':'')+' style="height:'+Math.max(3,x[1]/m*100).toFixed(1)+'%"></i>'}).join('')}
function selten(){var an=kennt(unb(),'talent')&&A.k&&A.k.odds,o=an?einVon(A.k.odds):null;setzeMarke(o);
 setz('selten','<h3>'+esc(t('titel',{z:o?o.ein:t('unb')}))+'</h3><div class="gm4bild" role="img" aria-label="'+esc(o?t('bild',{t:A.k.talent}):t('bildU'))+'">'+saeulen(o?A.k.talent:null)+'</div><div class="gm4achse"><span>'+esc(t('unten'))+'</span><span>'+esc(t('mitte'))+'</span><span>'+esc(t('oben'))+'</span></div><p>'+esc(o?t('besser',{p:String(o.besser).replace(/\.0$/,'')}):t('unbSatz'))+'</p>')}

// ══════ Waffen und Schloss ══════
function platz(d){var K=TAFEL.klassen[A.g.role]||{};return K.secondary&&K.secondary.indexOf(d)>=0?'secondary':K.weapon&&K.weapon.indexOf(d)>=0?'weapon':''}
function waffen(){var g=A.g,u=unb(),C=g.caps&&g.caps.weapons||{},K=TAFEL.klassen[g.role]||{secondary:[],weapon:[]},R=A.rang,eigen=[],fremd=[],alle=!u||Object.keys(C).every(function(d){return kennt(u,'weapons:'+d)}),h='',zu=[],hin=t('tipp');
 Object.keys(TX.arten).forEach(function(d){(platz(d)?eigen:fremd).push(d)});
 if(alle){var ab=function(a,b){return(C[b]||0)-(C[a]||0)};eigen.sort(ab);fremd.sort(ab)}      // mit einem Fragezeichen verriete die Reihenfolge den Wert
 function zeile(d){var p=platz(d),kn=kennt(u,'weapons:'+d),v=Math.round(C[d]||0),j=Math.round(g.mastery&&g.mastery[d]||0),o=kn?einVon(anteil(d,v)):null,sp=p&&R&&d!=='net'&&K[p].length>1,an=!!(R&&R.art&&R.art[p]===d);if(an)zu.push([p,d]);
  var x='<canvas width="148" height="92" data-w="'+d+'" aria-hidden="true"></canvas><span class="gm4z"><b>'+esc(art(d))+'</b><span class="gm4b"><i>'+(kn?'<u style="width:'+Math.min(100,v)+'%"></u><s style="left:'+Math.min(99,j)+'%"></s>':'')+'</i><em>'+(kn?v:'?')+'</em></span><small><span>'+esc(kn?anteil(d,v).atLeast>.952?t('jeder'):t('waffe',{z:o.ein}):t('waffeU'))+'</span>'+(kn?'<span>'+esc(t('jetzt',{n:j}))+'</span>':'')+'</small>'+(p&&R&&!sp&&d!=='net'?'<small>'+esc(t('einzig'))+'</small>':'')+'</span>';
  return sp?'<button type="button" class="gm4w'+(an?' zu':'')+'" data-gm4="art" data-d="'+d+'" aria-pressed="'+an+'" title="'+esc(an?t('auf'):t('sperre',{w:art(d,1)}))+'">'+x+'<svg viewBox="0 0 24 24" aria-hidden="true" shape-rendering="crispEdges" fill-rule="evenodd"><path d="'+SCHLOSS[an?'zu':'auf']+'"/></svg></button>':'<div class="gm4w">'+x+'</div>'}
 var E=eigen.map(zeile).join(''),F=fremd.map(zeile).join('');
 if(zu.length){var w=zu.filter(function(z){return R.wartet&&R.wartet[z[0]]})[0];hin=w?t(A.stueck[w[0]]?'stueck':'wartet',{w:art(w[1],1)}):t('gesperrt')}
 h='<h3>'+esc(t('waffen'))+'</h3>'+(R?'<p class="leise gm4hin">'+esc(hin)+'</p>':'')+E+'<details class="gm4mehr"><summary>'+esc(t('andere'))+' ('+fremd.length+')</summary>'+F+'</details>';
 var e=A.teile.waffen,auf=e.querySelector('details'),da=auf&&auf.open,f=D.activeElement&&e.contains(D.activeElement)?D.activeElement.dataset.d:'';if(setz('waffen',h)){if(da)e.querySelector('details').open=true;if(f){f=e.querySelector('[data-d="'+f+'"]');if(f)f.focus({preventScroll:true})}bilder()}}
function bilder(){if(!A)return;[].forEach.call(A.teile.waffen.querySelectorAll('canvas'),function(c){var b=BILD[c.dataset.w];if(!b||c._da)return;c._da=1;var g=c.getContext('2d'),w=-Math.PI*.76,co=Math.abs(Math.cos(w)),si=Math.abs(Math.sin(w)),k=Math.min(136/(b.width*co+b.height*si),82/(b.width*si+b.height*co),2);g.translate(74,46);g.rotate(w);g.imageSmoothingEnabled=k<1;g.scale(k,k);g.drawImage(b,-b.width/2,-b.height/2)});
 if(!BILDER)BILDER=kampf('waffenbild',{stuecke:Object.keys(TX.arten).map(function(d){return{kind:'weapon',def:d,q:1,mat:'metal',zustand:1,stufe:0}}),hoch:2}).then(function(r){for(var s in r.teile){var q=r.teile[s],c=D.createElement('canvas');c.width=q.w;c.height=q.h;c.getContext('2d').drawImage(r.bild,q.x,q.y,q.w,q.h,0,0,q.w,q.h);BILD[s.split('|')[1]]=c}if(r.bild.close)r.bild.close();bilder()}).catch(function(x){BILDER=null;warne(x)})}
// Befehle nacheinander; fertig, wenn der Weltkern alle quittiert hat
function sende(L){var K=kern(),q=function(){var G=S().glad,w=G&&G.wk&&G.wk.q;return w||{n:0}},n0=q().n|0,bis=root.performance.now()+8000;if(!K||!L.length)return Promise.resolve(q());L.forEach(function(w){K.befehl('waffeArt',w)});
 return new Promise(function(ok,no){(function w(){var x=q();if((x.n|0)>=n0+L.length)return x.ok||L.length>1?ok(x):no(new Error(x.grund||'?'));if(root.performance.now()>bis)return no(new Error('timeout'));setTimeout(w,80)})()})}
function frisch(){var a=A;if(!a||!a.g)return Promise.resolve();return kern().glaDaten({rang:1}).then(function(R){if(A!==a)return;a.rang=vonRang(R);return wartendes(a).then(function(){if(A===a)waffen()})})}
function zurueckAuf(pid,p,alt,neu){return alt?{pid:pid,def:alt,an:1}:{pid:pid,def:neu,an:0}}
function sperren(d){var a=A,M=root.AT3MANN,p=platz(d),alt=a.rang&&a.rang.art[p]||'',an=alt===d?0:1,n=vor(per(a.id));if(!p||a.laeuft)return;a.laeuft=true;
 if(a.rang){if(an)a.rang.art[p]=d;else delete a.rang.art[p];if(a.rang.wartet)delete a.rang.wartet[p];waffen()}      // sofort sichtbar, die Antwort bestätigt
 sende([{pid:a.id,def:d,an:an}]).then(function(){a.laeuft=false;if(!offen())return;M.geaendert('art',{pid:0,name:n},{text:an?t('nur',{n:n,w:art(d,1)}):t('frei',{n:n}),zurueck:function(){return sende([zurueckAuf(a.id,p,alt,d)]).then(frisch)},alle:an?{text:t('alle'),tu:alleBeste}:null});return frisch()})
  .catch(function(x){a.laeuft=false;warne(x);M.melde(t('geht'));return frisch()})}
// Jeder Geprüfte ohne eigenes Schloss bekommt seine beste Art gesperrt (nur der Platz mit Auswahl, Nahkampf vor Fernkampf; Marksman: Bogen oder Armbrust)
function alleBeste(){return Promise.all([kern().glaDaten({heil:1}),kern().glaDaten({rang:1})]).then(function(r){var L=[],Z=[],RG={};(r[1]&&r[1].leute||[]).forEach(function(l){RG[l.pid]=l});
  (r[0]&&r[0].liste||[]).forEach(function(e){var g=e.g,q=per(e.pid),l=RG[e.pid],K=TAFEL.klassen[g.role],C=g.caps&&g.caps.weapons,p,b='';if(!q||!l||!K||!C||q.u)return;p=K.secondary.length>1?'secondary':'weapon';if(l.art[p])return;
   K[p].forEach(function(d){if(d!=='net'&&(!b||(C[d]||0)>(C[b]||0)))b=d});if(!b)return;L.push({pid:e.pid,def:b,an:1});Z.push({pid:e.pid,def:b,an:0})});
  if(!L.length)return{text:t('alleKeiner'),zurueck:function(){return Promise.resolve()}};
  return sende(L).then(frisch).then(function(){return{text:t('alleFertig',{n:L.length}),zurueck:function(){return sende(Z).then(frisch)}}})})}

// ══════ Akte und Schmiede ══════
function akte(){var X=root.AT3ASSESS,a=A,e=a.teile.akte;if(!X||!X.akte||unb()===1){e.innerHTML='';e._h='';return}
 if(!e.firstChild)e.innerHTML='<h3>'+esc(t('akte'))+'</h3><div class="ask"></div>';X.akte(e.lastChild,a.id,a.g,a.k,a.offen).catch(warne)}
function schmiede(){var g=A.g,L=[];if(unb()===1||!g.smith){setz('schmiede','');return}for(var k in g.smith){var q=k.split('/');if(q[0]==='weapon'&&TX.arten[q[1]])L.push([art(q[1]),g.smith[k].current,g.smith[k].potential])}
 L.sort(function(a,b){return b[2]-a[2]||(a[0]<b[0]?-1:1)});if(!L.length){setz('schmiede','');return}var e=A.teile.schmiede,d=e.querySelector('details'),o=d&&d.open;
 if(setz('schmiede','<details class="asst"><summary><b>'+esc(t('schmiede'))+'</b><small>'+esc(t('schmiedeBest',{w:L[0][0].toLowerCase(),v:Math.round(L[0][2])}))+'</small></summary>'+L.map(function(x){return'<div class="asw"><span>'+esc(x[0])+'</span><span>'+Math.round(x[1])+' → <b>'+Math.round(x[2])+'</b></span></div>'}).join('')+'</details>')&&o)e.querySelector('details').open=true}
// Ziel von Results im Assessment Center: Menü auf Talent. o.offen = der Rundgang hat schon alles gezeigt, o.kopf = Stempel obenauf. false = Menü nicht bereit
function zeige(id,o){var M=root.AT3MANN,ok;if(!M||!TX)return false;EXTRA=o&&(o.offen||o.kopf)?{id:+id,offen:!!o.offen,kopf:o.kopf}:null;ok=M.auf(id,{seite:'talent'});EXTRA=null;return ok}

root.addEventListener('ludus4:gladiator',function(e){try{beginne(e.detail||{})}catch(x){warne(x)}});
root.addEventListener('ludus4:gmperson',function(e){daten(e.detail||{})});
D.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#gm [data-gm4=art]');if(b&&A&&A.karte.contains(b))sperren(b.dataset.d)});

// ══════ Stil (Rattenpergament) ══════
function stil(){if(D.getElementById('gm4Css'))return;var c=D.createElement('style');c.id='gm4Css';c.textContent=
 '#gm .gm4sel{position:absolute;left:8px;top:8px;z-index:2;min-width:52px;min-height:50px;max-width:46%;padding:4px 9px 5px;text-align:left;font:inherit;font-size:19px;line-height:1.05;background:#24140a;color:#f6ecd0;border:3px solid #a08650;cursor:pointer}#gm .gm4sel b{display:block;font-weight:normal;font-size:27px;line-height:1;color:#d8c499}#gm .gm4sel.leer{visibility:hidden}#gm[data-seite=gear] .gm4sel{display:none}'+
 '#gm .gm4sel:is(.b0,.b1){border-color:#a04a3a}#gm .gm4sel:is(.b0,.b1) b{color:#e58a70}#gm .gm4sel.b3{border-color:#8fb85f}#gm .gm4sel.b3 b{color:#a9d077}#gm .gm4sel.b4{border-color:#6fa6c8}#gm .gm4sel.b4 b{color:#93c8e8}#gm .gm4sel.b5{border-color:#b58ad0}#gm .gm4sel.b5 b{color:#d2abea}#gm .gm4sel:is(.b6,.b7){border-color:#f0c670}#gm .gm4sel:is(.b6,.b7) b{color:#ffd98a}'+
 '#gm[data-seite=talent] .gmleib.gm4:not(.zu){display:flex;flex-direction:column}#gm .gmleib.gm4>*{flex:none}#gm .gm4>.asz{order:1}#gm .gm4>.khsSehen{order:2;margin:0 0 10px}#gm .gm4>.gm4kopf{order:0}#gm .gm4>.gm4selten{order:3}#gm .gm4>.gm4waffen{order:4}#gm .gm4>.gm4akte{order:5}#gm .gm4>.gm4schmiede{order:6}#gm .gm4>.nak{order:7}#gm .gm4>.gm4akte .gm4sorte{border-bottom:1px dotted var(--rand)}'+
 '#gm .gm4fertig>:is(.asz,.khsSehen){display:none!important}#gm .gm4 .asz [data-as]{display:none}#gm .gm4kopf:empty,#gm .gm4akte:empty,#gm .gm4schmiede:empty{display:none}#gm .gm4unb>.nak{display:none!important}'+
 '#gm .gm4 h3{margin:0 0 6px;font-weight:normal;font-size:23px;line-height:1.1;color:var(--blut)}#gm .gm4selten{border:3px solid var(--rand);background:#c6ae7c;padding:10px;margin:0 0 14px}#gm .gm4selten p{margin:6px 0 0}#gm .gm4kopf{margin:0 0 10px}'+
 '#gm .gm4bild{display:flex;align-items:flex-end;height:86px;gap:2px;border-bottom:3px solid var(--rand)}#gm .gm4bild i{flex:1;background:#a08650}#gm .gm4bild i.d{background:var(--blut)}#gm .gm4achse{display:flex;justify-content:space-between;color:var(--tinte2);font-size:18px;margin-top:3px}'+
 '#gm .gm4hin{margin:0 0 4px}#gm .gm4w{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;min-height:72px;padding:8px 2px;margin:0;font:inherit;text-align:left;color:var(--tinte);background:none;border:0;border-bottom:3px dotted var(--papier2)}#gm button.gm4w{cursor:pointer;touch-action:manipulation}#gm .gm4w.zu{background:#c6ae7c;box-shadow:inset 4px 0 0 var(--blut);padding-left:10px}'+
 '#gm .gm4w canvas{flex:none;width:74px;height:46px;background:#202d2f;border:2px solid var(--rand);image-rendering:pixelated}#gm .gm4z{flex:1;min-width:0}#gm .gm4z>b{font-weight:normal;color:var(--blut)}#gm .gm4b{display:flex;align-items:center;gap:7px;margin:3px 0}#gm .gm4b i{position:relative;flex:1;height:13px;background:var(--papier2);border:2px solid var(--rand);box-sizing:border-box}#gm .gm4b u{display:block;height:100%;background:var(--gut)}#gm .gm4b s{position:absolute;top:-2px;bottom:-2px;width:3px;background:#f6ecd0}#gm .gm4b em{font-style:normal;min-width:26px;text-align:right}'+
 '#gm .gm4z small{display:flex;justify-content:space-between;gap:8px;font-size:18px;line-height:1.1;color:var(--tinte2)}#gm .gm4z small span:last-child:not(:first-child){margin-right:33px;white-space:nowrap}#gm .gm4w svg{flex:none;width:28px;height:28px;fill:var(--tinte2);opacity:.6}#gm .gm4w.zu svg{fill:var(--blut);opacity:1}'+
 '#gm div.gm4w{padding-right:40px}#gm .gmundo:has([data-gm=alle]) span{flex:1 0 100%}#gm .gmundo:has([data-gm=alle]) .knopf{flex:1}'+
 '#gm .gm4mehr summary{cursor:pointer;min-height:46px;display:flex;align-items:center;color:var(--tinte2)}#gm .gm4mehr summary::before{content:"▸";margin-right:8px}#gm .gm4mehr[open] summary::before{content:"▾"}#gm .gm4akte{margin-top:16px}#gm .gm4schmiede,#gm .gm4akte{margin-bottom:0}#gm .gm4schmiede{margin-bottom:12px}';D.head.appendChild(c)}

root.AT3TALENT={bereit:BEREIT,zeige:zeige,anteil:function(d,v){return TAFEL?anteil(d,v):null},tafel:tafel,mess:mess,lage:function(){return A?{id:A.id,karte:A.k,rang:A.rang,offen:A.offen}:null}};
})(typeof self!=='undefined'?self:this);
