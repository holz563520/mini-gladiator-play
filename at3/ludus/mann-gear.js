// WAS DIE DATEI TUT: Seite Gear im Gladiatormenü (GLADIATORMENUE_FAHRPLAN.md, Schritt GM3): self.AT3MANNGEAR. Hängt sich an den Rahmen mann.js (Ereignisse gm:seite, gm:blick).
// · Bühne: vier Kacheln um die Figur: Waffe, Schild (Dreizack: Netz, Marksman: Dolch, Assassin: Wurfwaffe), Rüstung, Gürtel. Schloss auf der Kachel = bleibt an ihm.
// · Darunter das Schloss des Platzes (offen = automatisch) und die Liste aller passenden Stücke, auch was andere tragen; Waffen nach „His talent“ oder „Strongest“. Take sagt vorher, wem.
// · Rüstung: neun Teile zum Aufklappen, jedes antippbar; der Gürtel darin führt auf seine Kachel. Was man von Hand gibt, ist gesperrt (waffen.js). Statt Nachfragen acht Sekunden Undo (AT3MANN.angebot).
// · Trophäe (BO2): ihr Zeichen bleibt auf der Bühne neben der Figur, die Zeile mit Einzelheiten oben. Hat er keine und liegt eine frei, führt eine Zeile unten zur Auswahl (trophaee.js).
// · Gerechnet wird im Weltkern (waffenkammer.js, Anfrage 'gear'). Wiederverwendet: Befehle, Namen und Waffenbilder aus waffenliste.js. Ersetzt den Knopf „Equipment“.
// · Kosten: geschlossen oder auf anderen Seiten nichts, nichts je Bild; eine Anfrage beim Öffnen, bei Änderungen und je neuer Meldung. Nichts im Spielstand (Sortierung nur im Speicher).
// Notausschalter ?gm3=0 (Knopf „Equipment“ wie vorher), ?gm2=0, ?gm=0. Texte ../sprache/gladiatormenue-gear-en.json.
(function(root){
'use strict';
var D=root.document;if(!D||/[?&]gm[23]?=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var TEILE=['helm','chestplate','belt','leftshoulder','rightshoulder','leftarm','rightarm','leftleg','rightleg'],MAT={'Fernkämpfer':'leather','Assassine':'medium'};
var IC={zu:'M7 2h10v8h3v12H4V10h3zM10 5v5h4V5z',auf:'M7 2h10v5h-3V5h-4v5h10v12H4V10h3z'};
var TX=null,B=null,DET=null,E=null,K=null,NR=0,SORT='talent',VIEL='',WARTE=false,mess={ms:0,fragen:0,fehler:''};
function W(){return root.AT3WAFFENLISTE}
function _(){return W()._}
function M(){return root.AT3MANN}
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function t(k,w){var o=TX;k.split('.').forEach(function(x){o=o&&o[x]});return String(o==null?k:o).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function vor(n){return String(n||'?').split(' ')[0]}
function ic(n){return '<svg viewBox="0 0 24 24" aria-hidden="true" shape-rendering="crispEdges" fill-rule="evenodd"><path d="'+IC[n]+'"/></svg>'}
function warne(x){mess.fehler=String(x&&x.message||x);if(root.console)console.warn('GM3:',x)}
if(root.fetch&&SKRIPT)root.fetch(BASIS+'../sprache/gladiatormenue-gear-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j;if(DET)hole()}).catch(warne);

// ── Plätze ──
function pl(p){return B&&B.plaetze.filter(function(x){return x.p===p})[0]||{p:p,hat:null,leer:0}}
function fest(x){return !!(x.hat?String(x.hat.marke).indexOf('f')>=0:x.leer)}
// Vier Kacheln: [Kennung, Platz, Name]. Kennung w, z, r, b
function kacheln(){var R=B.rolle,h=R==='Fernkämpfer',netz=R==='Soldat'&&(pl('secondary').hat||{}).def==='trident'&&!pl('shield').hat;
 return[['w',h?'weapon':'secondary','waffe'],['z',h?'secondary':R==='Assassine'?'weapon':netz?'weapon':'shield',h?'dolch':R==='Assassine'?'wurf':netz?'netz':'shield'],['r','','r'],['b','belt','belt']]}
function offen(){return String(DET&&DET.gear||'w')}
function platzVon(g){return g.indexOf(':')>0?g.split(':')[1]:(kacheln().filter(function(k){return k[0]===g})[0]||['','secondary'])[1]}
// Umriss für leere Plätze
function muster(p){var d={secondary:B.rolle==='Fernkämpfer'?'dagger':'gladius',weapon:B.rolle==='Fernkämpfer'?'bow':B.rolle==='Assassine'?'javelin':'net',shield:'roundshield'}[p];
 return{kind:p==='shield'?'shield':d?'weapon':'armor',def:d||p,q:1,mat:d?'':MAT[B.rolle]||'metal',zustand:100,stufe:0}}
function leinwand(p,x,w,h){return '<canvas width="'+w+'" height="'+h+'" data-p="'+p+'"'+(x?'':' class="leer"')+'></canvas>'}

// ── Daten ──
function sichtbar(){return !!(DET&&DET.seite==='gear'&&!DET.unter&&TX&&W()&&W().bereit())}
function hole(){if(!sichtbar())return Promise.resolve();var nr=++NR,pid=DET.pid,g=offen(),t0=root.performance.now();
 if(!B||B.pid!==pid){B=null;leeren()}
 // Der Platz einer Kachel hängt von Klasse und Waffe ab: dafür erst den Mann holen, nach einem Klassenwechsel noch einmal
 var P=B||g==='r'?Promise.resolve(B):_().frage({was:'mann',pid:pid}).then(function(r){if(nr===NR&&r&&r.pid)B=r;return r});
 return P.then(function(){if(nr!==NR)return;if(!B&&g!=='r')throw new Error('no man');var p=g==='r'?'':platzVon(g),s=SORT;mess.fragen++;
  return _().frage({was:'gear',pid:pid,platz:p,sort:s,viel:VIEL===pid+p+s?1:0,zuerst:DET.stueck||''}).then(function(r){if(nr!==NR||!DET||DET.pid!==pid)return;if(!r||!r.pid)throw new Error('no data');B=r;
   if(g!=='r'&&platzVon(g)!==p)return hole();mess.ms=root.performance.now()-t0;zeichne()})}).catch(warne)}

// ── Zeichnen ──
function leeren(){if(K)K.hidden=true;if(E){E._h='';E.innerHTML='<div class="leise">'+ESC(t('laedt'))+'</div>'}}
function rahmen(){var P=DET.menue,L=DET.karte;if(!K||!P.contains(K)){stil();K=D.createElement('div');K.className='gm3k';K.hidden=true;P.querySelector('.gmbuehne').appendChild(K);P.addEventListener('click',klick)}
 if(!E||E.parentNode!==L){E=D.createElement('div');E.className='gm3';E.dataset.gms='gear';L.appendChild(E);P.classList.add('gm3an')}}
function zeichne(){rahmen();var g=offen(),h;K.hidden=false;
 h=kacheln().map(function(k){var r=k[0]==='r',x=r?ruest():pl(k[1]),zu=r?x.z===9:fest(x),an=g===k[0]||r&&g.indexOf('r:')===0,s=x.hat;
  return '<button type="button" class="gm3s '+k[0]+'" data-g3="kachel" data-w="'+k[0]+'" aria-expanded="'+an+'" aria-label="'+ESC(t('kachel.'+k[2])+', '+(s?_().name(s):t('kein'))+', '+t(zu?'schloss.zu':'schloss.auf'))+'">'+leinwand(r?s?s.def:'chestplate':k[1],s,140,72)+'<span>'+ESC(t('kachel.'+k[2]))+'</span>'+(zu?'<i>'+ic('zu')+'</i>':'')+'</button>'}).join('');
 if(K._h!==h){K._h=h;K.innerHTML=h}
 h=B.weg?'<div class="gm3weg">'+ESC(_().t('puppe.weg',{wer:vor(B.name)}))+'</div>':'';if(B.aus)h+='<div class="gm3weg">'+ESC(t('vonHand'))+'</div>';/* GM7 */h+=g==='r'?ruestung():platz(platzVon(g));h+=besonders();
 if(E._h!==h||WARTE!==E._w){var y=DET.karte.scrollTop;E._h=h;E._w=WARTE;E.innerHTML=h;DET.karte.scrollTop=y;[].forEach.call(E.querySelectorAll('button[data-tun]'),function(b){b.disabled=b.disabled||WARTE});var q=E.querySelector('[data-bo2]');if(q)root.AT3TROPHAEE.einzeln(q)}
 if(g.indexOf('r:')===0)DET.menue.querySelector('.gmkopf b').textContent=t('teil.'+platzVon(g));bilder()}
function ruest(){var R=TEILE.map(pl),z=R.filter(fest).length,c=pl('chestplate').hat||R.map(function(x){return x.hat}).filter(Boolean)[0]||null;return{z:z,hat:c}}
function schloss(w,zu,text,aus){return '<button type="button" class="knopf gm3l" data-tun="1" data-g3="'+w+'" aria-pressed="'+zu+'"'+(aus?' disabled':'')+' title="'+ESC(t(zu?'schloss.ab':'schloss.an'))+'">'+ic(zu?'zu':'auf')+'<span>'+ESC(text)+'</span></button>'}
function ruestung(){var r=ruest();return schloss('ruest',r.z===9,r.z===9?t('schloss.ruestZu'):r.z?t('schloss.ruestTeil',{z:r.z}):t('schloss.ruestAuf'))+'<div class="gm3n">'+TEILE.map(function(p){var x=pl(p),s=x.hat;
  return '<button type="button" class="gm3t" data-g3="teil" data-w="'+p+'" aria-label="'+ESC(t('teil.'+p)+', '+(s?_().name(s):t('kein'))+', '+t(fest(x)?'schloss.zu':'schloss.auf'))+'"><span>'+ESC(t('teil.'+p))+'</span>'+leinwand(p,s,140,80)+'<b'+(s?'':' class="kein"')+'>'+ESC(s?s.name||s.ng&&s.ng[0]||_().tx().guete[s.q|0]:t('kein'))+'</b>'+(fest(x)?'<i>'+ic('zu')+'</i>':'')+'</button>'}).join('')+'</div><div class="leise">'+ESC(t('neun'))+'</div>'}
function platz(p){var x=pl(p),s=x.hat,zu=fest(x),waffe=p==='secondary'||p==='weapon',a=B.art&&B.art[p],h=schloss('sperr',zu,t(s?zu?'schloss.zu':'schloss.auf':zu?'schloss.nackt':'schloss.leer'),!s&&!zu);
 if(a&&(!s||s.def!==a))h+='<div class="gm3weg">'+ESC(t('wartet',{w:_().tx().stueck[a]||a}).replace(/\ba (?=[aeiou])/,'an '))+'</div>';
 else if(a)h+='<div class="gm3weg">'+ESC(t('nurArt',{w:String(_().tx().stueck[a]||a).toLowerCase()}))+'</div>';      // GM9: sonst stand hier nur „Automatic“, obwohl auf Talent eine Waffenart gesperrt ist
 if(waffe&&B.gesamt>1)h+='<div class="gm3o"><span class="leise">'+ESC(t('sort'))+'</span>'+['talent','stark'].map(function(o){return '<button type="button" class="knopf" data-g3="sort" data-w="'+o+'" aria-pressed="'+(SORT===o)+'">'+ESC(t(o))+'</button>'}).join('')+'</div>';
 if(B.platz!==p)return h;if(!B.gesamt)return h+'<div class="leise">'+ESC(t('nichts'))+'</div>';
 h+=B.zeilen.map(zeile).join('');var n=B.gesamt-B.zeilen.length;
 if(n>0)h+=VIEL===B.pid+p+SORT?'<div class="leise">'+ESC(t('mehr',{n:_().zahl(n)}))+'</div>':'<button type="button" class="knopf gm3b" data-g3="viel">'+ESC(t('alle',{n:_().zahl(B.gesamt)}))+'</button>';
 if(s)h+='<button type="button" class="knopf gm3b" data-tun="1" data-g3="ab"'+(B.weg?' disabled':'')+'>'+ESC(t('ab'))+'</button>';return h}
function zeile(s,i){var er=s.pid===B.pid,L=[],wer=vor(s.wer);if(s.pid&&!er)L.push(t(s.weg?'zeile.weg':s.haelt===s.pid?'zeile.fest':'zeile.bei',{wer:wer}));else if(s.haelt&&s.haelt!==B.pid)L.push(t('zeile.fuer',{wer:vor(s.haeltName)}));
 if(s.k!=null)L.push(t('zeile.talent',{k:s.k}));if(s.guertel)L.push(_().t('guertel.kurz1',{p:Math.round(s.guertel.schutz*10)/10}),_().t('guertel.kurz2',{g:Math.round(s.guertel.glance*10)/10,h:Math.round(s.guertel.hold*10)/10}));else L.push(t('zeile.power',{p:s.power}));
 if(s.zustand<60)L.push(t('zeile.zustand',{z:s.zustand}));if(s.kills)L.push(_().tz('zeile.kills',s.kills));
 return '<button type="button" class="gm3z'+(er?' er':'')+(DET.stueck===s.id?' gm8s':'')+'" data-g3="'+(er?'brief':'gib')+'" data-i="'+i+'"'+(er?'':' data-tun="1"'+(B.weg||s.weg?' disabled':''))+'><canvas width="148" height="96" data-i="'+i+'"></canvas><span><b>'+ESC(_().name(s))+'</b><small>'+ESC(L.join(' · '))+'</small></span><em>'+(er?'✓<small>'+ESC(t('brief'))+'</small>':ESC(t(s.pid?'nimm':'gib')))+'</em></button>'}
// Trophäe frei und er hat keine: Weg zur vorhandenen Auswahl
function besonders(){var T=root.AT3TROPHAEE;if(!T||!T.an()||(T.von(B.pid)?!root.AT3GM8||DET.karte.querySelector('.bo2k'):!T.liste().length))return'';      // GM8: gerade erst angelegt, die Zeile oben (trophaee.js) kommt erst beim nächsten Öffnen
 return '<button type="button" class="gm3tro" data-g3="special"><small>'+ESC(t('besonders'))+'</small><span class="bo2z" data-bo2="platz" data-pid="'+B.pid+'"></span></button>'}
function bilder(){if(!B||!K||K.hidden)return;[K,E].forEach(function(e){[].forEach.call(e.querySelectorAll('canvas'),function(c){if(c._da)return;var s=c.dataset.i!=null?B.zeilen[+c.dataset.i]:pl(c.dataset.p).hat||muster(c.dataset.p);c._da=_().malen(c,s,1.5,true)})})}

// ── Handgriffe ──
function tu(art,w){return _().tu(art,w).then(function(q){if(!q.ok)throw{grund:q.grund||'zeit'};return q})}
function folge(L){return L.reduce(function(p,x){return p.then(function(){return tu(x[0],x[1])})},Promise.resolve())}
// L = Befehle, text = Meldung, Z = Befehle zum Zurücknehmen
function mache(L,text,Z){if(WARTE)return Promise.resolve();WARTE=true;zeichne();
 return folge(L).then(function(){WARTE=false;M().angebot(text,function(){WARTE=true;if(sichtbar()&&B)zeichne();return folge(Z).then(fertig,function(x){fertig();throw new Error(x&&x.grund||x)})});return hole()},function(x){WARTE=false;if(!x||!x.grund)warne(x);M().angebot(_().t('nein.'+(x&&x.grund))||_().t('nein.zeit'));return hole()})}
function fertig(){WARTE=false;return hole()}
// So lag es vorher an diesem Platz
function wieVorher(p){var x=pl(p),s=x.hat,pid=B.pid;if(!s)return[['waffeNimm',x.leer?{pid:pid,platz:p,leer:1}:{pid:pid,platz:p}]];return[['waffeGib',{id:s.id,pid:pid}]].concat(fest(x)?[]:[['waffeFest',{id:s.id,pid:0}]])}
function gib(s){var p=B.platz,Z=wieVorher(p),pid=B.pid;if(s.pid){Z.push(['waffeGib',{id:s.id,pid:s.pid}]);if(s.haelt!==s.pid)Z.push(['waffeFest',{id:s.id,pid:s.haelt||0}])}else if(s.haelt)Z.push(['waffeFest',{id:s.id,pid:s.haelt}]);
 return mache([['waffeGib',{id:s.id,pid:pid}]],t(s.pid?'ok.nimm':'ok.gib',{s:_().name(s),n:vor(B.name),wer:vor(s.wer)}),Z)}
function sperr(){var p=platzVon(offen()),x=pl(p),s=x.hat,pid=B.pid,zu=fest(x);if(!s)return zu?mache([['waffeNimm',{pid:pid,platz:p,leer:0}]],t('ok.auf'),[['waffeNimm',{pid:pid,platz:p,leer:1}]]):null;
 return mache([['waffeFest',{id:s.id,pid:zu?0:pid}]],t(zu?'ok.auf':'ok.zu',{n:vor(B.name)}),[['waffeFest',{id:s.id,pid:zu?pid:0}]])}
function ruestSperr(){var zu=ruest().z===9,pid=B.pid,Z=[];if(zu)Z=[['ruestFest',{pid:pid,an:1}]];else TEILE.forEach(function(p){var x=pl(p);if(fest(x))return;Z.push(x.hat?['waffeFest',{id:x.hat.id,pid:0}]:['waffeNimm',{pid:pid,platz:p,leer:0}])});
 return mache([['ruestFest',{pid:pid,an:zu?0:1}]],t(zu?'ok.auf':'ok.zu',{n:vor(B.name)}),Z)}
function klick(e){var b=e.target.closest&&e.target.closest('[data-g3]');if(!b||b.disabled||!B||WARTE)return;var a=b.dataset.g3,w=b.dataset.w;
 if(a==='kachel'){DET.karte.scrollTop=0;M().gear(w)}else if(a==='teil'){DET.karte.scrollTop=0;M().gear(w==='belt'?'b':'r:'+w)}
 else if(a==='sort'){SORT=w;VIEL='';hole()}else if(a==='viel'){VIEL=B.pid+B.platz+SORT;hole()}
 else if(a==='gib')gib(B.zeilen[+b.dataset.i]);else if(a==='brief')W().brief(B.zeilen[+b.dataset.i].id,{unten:true});
 else if(a==='ab'){var p=B.platz;mache([['waffeNimm',{pid:B.pid,platz:p,leer:1}]],t('ok.ab',{n:vor(B.name)}),wieVorher(p))}
 else if(a==='sperr')sperr();else if(a==='ruest')ruestSperr();
 else if(a==='special'&&root.AT3AUSRUESTEN&&W().mann(B.pid)/* GM8: nur die Auswahl, nicht die alte Puppe */)root.AT3AUSRUESTEN.special()}

root.addEventListener('gm:seite',function(e){DET=e.detail;if(!sichtbar())return;rahmen();if(!B||B.pid!==DET.pid)leeren();hole()});
root.addEventListener('gm:blick',function(e){DET=e.detail;if(!WARTE)hole()});
root.addEventListener('at3:waffenbilder',function(){if(DET&&DET.karte.isConnected)bilder()});

// ── Stil (Rattenpergament) ──
function stil(){if(D.getElementById('gm3Css'))return;var c=D.createElement('style');c.id='gm3Css';c.textContent=
 '#gm:not([data-seite=gear]) .gm3k,#gm.gm3an .gmleib>p:has(>.gu3knopf){display:none!important}#gm[data-seite=gear].gm3an .gmbuehne{min-height:210px}'+
 '#gm .gm3s{position:absolute;z-index:3;width:86px;height:64px;box-sizing:border-box;padding:2px;font:inherit;font-size:18px;line-height:1;background:#24140ae0;color:#f6ecd0;border:3px solid #76512f;cursor:pointer;touch-action:manipulation}#gm .gm3s[aria-expanded=true]{border-color:var(--gold);background:var(--blut)}#gm .gm3s:is(.w,.z){left:6px}#gm .gm3s:is(.r,.b){right:6px}#gm .gm3s:is(.w,.r){top:6px}#gm .gm3s:is(.z,.b){bottom:6px}'+
 '#gm .gm3s canvas{display:block;width:70px;height:36px;margin:0 auto 1px;image-rendering:pixelated}#gm .gm3s span{display:block;white-space:nowrap;overflow:hidden}#gm .gm3s i{position:absolute;right:0;top:0;color:var(--gold);background:#24140a}#gm .gm3s svg{display:block;width:22px;height:22px;fill:currentColor}#gm canvas.leer{opacity:.3;filter:grayscale(1)}'+
 '#gm[data-seite=gear].gm3an .gmname{max-width:calc(100% - 196px)}#gm[data-seite=gear].gm3an .gmtro:not(.leer){right:auto;left:98px;flex-direction:column;gap:0;width:52px;padding:0 0 2px;font-size:20px;line-height:1}#gm[data-seite=gear].gm3an .gmtro .bo2b{width:40px!important;height:40px!important}'+
 '#gm .gm3 button:disabled{opacity:.55;cursor:default}#gm .gm3l{display:flex;width:100%;align-items:center;gap:10px;text-align:left;min-height:52px;margin:0 0 8px}#gm .gm3l svg{flex:none;width:26px;height:26px;fill:currentColor}#gm .gm3l[aria-pressed=true]{background:var(--knopf-an)}#gm .gm3l[aria-pressed=true] svg{color:var(--blut)}'+
 '#gm .gm3weg{border:2px solid var(--rand);background:#c6ae7c;padding:6px 10px;margin:0 0 8px}#gm .gm3o{display:flex;align-items:center;gap:8px;margin:0 0 4px}#gm .gm3o .knopf{margin:0;padding:6px 10px}#gm .gm3o [aria-pressed=true]{background:var(--knopf-an)}'+
 '#gm .gm3z{display:flex;width:100%;align-items:center;gap:10px;padding:7px 0;min-height:64px;text-align:left;font:inherit;line-height:1.1;background:none;border:0;border-bottom:2px dotted var(--tinte2);color:inherit;cursor:pointer;touch-action:manipulation;content-visibility:auto;contain-intrinsic-size:auto 64px}#gm .gm3z canvas{flex:none;width:74px;height:48px;background:#182327;border:2px solid var(--rand);image-rendering:pixelated}#gm .gm3z>span{flex:1;min-width:0}#gm .gm3z b{display:block;font-weight:normal;font-size:21px;color:var(--blut)}#gm .gm3z small{display:block;font-size:18px;color:var(--tinte2)}#gm .gm3z em{flex:none;min-width:48px;font-style:normal;text-align:right}#gm .gm3z.er{background:#c6ae7c}#gm .gm3z.er em{padding-right:8px}'+
 '#gm .gm3b{width:100%;margin:10px 0 0}#gm .gm3n{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:0 0 8px}#gm .gm3t{position:relative;min-height:86px;padding:3px;font:inherit;font-size:18px;line-height:1.05;text-align:center;background:#c6ae7c;border:3px solid var(--rand);color:var(--tinte);cursor:pointer;touch-action:manipulation}#gm .gm3t:active{background:var(--knopf-an)}#gm .gm3t canvas{display:block;width:63px;height:36px;margin:2px auto;image-rendering:pixelated}#gm .gm3t b{display:block;font-weight:normal;font-size:20px;color:var(--blut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#gm .gm3t b.kein{color:var(--tinte2)}#gm .gm3t i{position:absolute;right:2px;top:22px;color:var(--blut)}#gm .gm3t svg{display:block;width:22px;height:22px;fill:currentColor}'+
 '#gm .gm3z.gm8s{outline:3px solid var(--blut);outline-offset:-3px;padding-left:6px;padding-right:6px}#gm .gm3tro{display:block;width:100%;margin:12px 0 0;padding:6px 8px;min-height:60px;text-align:left;font:inherit;background:var(--knopf-an);border:2px solid var(--rand);color:var(--tinte);cursor:pointer}#gm .gm3tro>small{font-size:17px;color:var(--tinte2)}';D.head.appendChild(c)}

root.AT3MANNGEAR={hole:hole,mess:mess,lage:function(){return{mann:B,gear:offen(),sort:SORT,wartet:WARTE,sichtbar:sichtbar()}}};
})(typeof self!=='undefined'?self:this);
