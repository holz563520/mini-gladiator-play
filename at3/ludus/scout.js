// WAS DIE DATEI TUT: Ask Fabian im Spiel (AT3 Schritt TS5, TALENTSCOUT_FAHRPLAN.md): self.AT3SCOUTSEITE. Bringt Fabians Übersicht „Who’s Worth It“ (scout/kader.js) und die Seite eines Manns (scout/mann.js) ins Spiel, seit TS9 dazu „Do all of it“ (scout/liste.js): ein Ja setzt um.
// · Wege hierher: Knopf auf der Karte des Ludus (tippen.js) und in The Men (men.js). Back führt genau dorthin zurück, × schließt alles. Vom Mann führen Sprünge an die Stelle im Gladiatormenü (Talent, Gear, Class, Training, Body), Back von dort zurück zu Fabian.
// · Gerechnet wird im Weltkern (talentscout.js, kern().scoutDaten): Balken, Gruppen und beste Klasse sind dieselben Zahlen wie in der Klassenwahl. Hier wird nichts gerechnet. Umsetzen (TS9) macht scout/liste.js über den Umsetzer im Weltkern; hier hängt es nur an den Seiten, dazu die Leiste mit Undo. ?ts9=0: nur Lesen wie in TS5.
// · Offene Seite: einmal je Sekunde ein Blick, ob sich im Spiel etwas geändert hat, dann eine Frage an den Weltkern; neu gemalt wird nur bei anderem Inhalt, an derselben Stelle, mit denselben offenen Gruppen und demselben Spruch.
//   Kurz nach Tagesbeginn wird einmal nachgefragt (der Weltkern schreibt den Trend erst in den ersten 100 Ticks fort). Fällt ein Mann weg, sagt eine Zeile es, von seiner Seite geht es zur Übersicht; für den Rest des Tags keine Witze über Tote.
// · Gesichter: volle Daten eines Manns erst, wenn seine Zeile zu sehen ist (kader.js hole), höchstens zwei zugleich, gemerkt je Datenstand gv.
// · „Who we need“ öffnet die Seite von TS7 (scoutmarkt.js, erst nach dem ersten Öffnen geladen, ?ts7=0 ohne Knopf). Für TS10: AT3SCOUTSEITE.wege.messer = function(o){…} (o = {heim(): hierher zurück, pid}; Rückgabe false = nichts geöffnet), dann erscheint „The knife“.
// Kosten: geladen, wenn das Spielfeld steht; geschlossen nichts je Bild. Am Handy ruht das Spielfeld darunter (AT3MANN.ruhe). Nichts im Spielstand, nur der Todestag im Browser. Notausschalter ?ts5=0, ?ts=0 (lädt dann nicht).
(function(root){
'use strict';
var D=root.document;if(!D||/[?&]ts[25]?=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+'../',V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VS=V?'?v='+V:'';
var TAG=12000,NACH=150,LAGER='at3-ts5-still';
var T=null,S=null,P=null,OFFEN=false,HEIM=null,B=null,BNR=0,BLETZT=0,UI=null,SEITE='',PID=0,MANN=null,SIG='',GL=null,FRISCH='',UHR=0,WO={y:0,offen:{}},FEST={},GESAGT={},PERS=new Map(),IDS=null,STILL='',NAMEN={},ZNR=0,wege={},MARKT=0,TS9=!/[?&]ts9=0(?![0-9])/.test(root.location&&root.location.search||''),LI=null,mess={auf:0,aufMs:0,mannMs:0,neu:0,fragen:0,personen:0,fehler:''};
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function spiel(){return root.AT3SPIEL||null}
function kern(){var s=spiel();return s&&s.kern?s.kern():null}
function glad(){var s=spiel();return s&&s.glad||null}
function per(id){var G=glad();return G&&G.per&&G.per[id]||null}
function warne(x){mess.fehler=String(x&&x.message||x);if(root.console)console.warn('TS5:',x)}
function t(k,w){return String(T&&T[k]||k).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function jetzt(){return root.performance.now()}

// ══════ Laden ══════
function skript(src,da){return new Promise(function(ok,no){if(da())return ok();var s=D.createElement('script');s.src=BASIS+src+VS;s.onload=ok;s.onerror=function(){no(new Error(src))};D.head.appendChild(s)})}
function json(n){return root.fetch(BASIS+'sprache/'+n+'.json'+VS).then(function(r){if(!r.ok)throw new Error(n);return r.json()}).then(function(j){return j.texte})}
function stilblatt(){return D.querySelector('link[data-ts]')?Promise.resolve():new Promise(function(ok,no){var l=D.createElement('link');l.rel='stylesheet';l.dataset.ts='1';l.href=BASIS+'scout/scout.css'+VS;l.onload=ok;l.onerror=function(){no(new Error('scout.css'))};D.head.appendChild(l)})}
var BEREIT=Promise.all([json('scout-en'),json('scout-sprueche-en'),stilblatt(),skript('gesicht.js',function(){return root.AT3GESICHT}),skript('scout/kader.js',function(){return root.AT3SCOUTUI&&root.AT3SCOUTUI.kader}).then(function(){return skript('scout/mann.js',function(){return root.AT3SCOUTUI.mann})}).then(function(){return TS9?skript('scout/liste.js',function(){return root.AT3SCOUTUI.umsetzer}):0}),TS9?root.fetch(BASIS+'sprache/scout-liste-en.json'+VS).then(function(r){if(!r.ok)throw new Error('scout-liste-en');return r.json()}):null])
 .then(function(r){S=r[1];T=r[0];if(r[5]){T=Object.assign({},T,r[5].texte);S=Object.assign({},S,r[5].sprueche)}stil();if(TS9)umsetzen();new root.Image().src=BASIS+'scout/fabian.png'+VS;merkeIds();erste();return true}).catch(function(e){warne(e);return false});
// Eine ganz neue Welt lädt den Talentscout im Weltkern erst nach den ersten 100 Ticks: bis er antwortet, gibt es keinen Knopf
function erste(){holen().then(function(){if(!B)root.setTimeout(erste,600)}).catch(warne)}
function da(){return !!(T&&B&&root.AT3MANN&&root.AT3MANN.texte()&&kern()&&glad()&&D.getElementById('ludus4'))}

// ══════ Daten ══════ immer aus dem Weltkern, die letzte Liste bleibt fürs nächste Öffnen liegen
function holen(){var K=kern(),nr=++BNR;if(!K)return Promise.resolve(null);mess.fragen++;return K.scoutDaten().then(function(b){if(nr>BLETZT&&b&&b.leute){BLETZT=nr;B=b}return B})}
function person(id){var p=per(id),e=PERS.get(id);return p&&e&&e.gv===(p.gv|0)?e.p:null}
function hole(id){var e=person(id),p=per(id),gv=p?p.gv|0:0;if(e)return Promise.resolve(e);mess.personen++;
 return kern().glaDaten({person:id}).then(function(r){if(!r||!r.g)return null;var g=r.g,q={g:g,alter:Math.round(g.age),cm:Math.round(g.height),kg:Math.round(g.weight),talent:p&&p.u?'?':Math.round(g.potential)};PERS.delete(id);PERS.set(id,{gv:gv,p:q});if(PERS.size>80)PERS.delete(PERS.keys().next().value);return q})}
// Wer fehlt, war gestern noch da: Todestag. Gemerkt je Welt und Tag, damit auch nach dem Neuladen keine Witze über Tote fallen
function heute(){var G=glad();return G?G.heute|0:0}
function stillKey(){return(glad().wseed||0)+'.'+heute()}
function merkeIds(){var G=glad(),A=G&&G.per||{},W=G?G.wseed||0:0,neu={},fort=[],i;if(!G)return fort;for(i in A)if(A[i]){neu[i]=1;NAMEN[i]=A[i].name}
 if(IDS&&IDS.w===W)for(i in IDS.L)if(!neu[i])fort.push(+i);IDS={w:W,L:neu};if(fort.length){STILL=stillKey();try{root.localStorage.setItem(LAGER,STILL)}catch(x){}}return fort}
function still(){var k=stillKey();if(STILL===k)return 1;try{return root.localStorage.getItem(LAGER)===k?1:0}catch(x){return 0}}
root.addEventListener('at3:scout',function(){if(!OFFEN&&T)merkeIds()});

// ══════ Rahmen ══════
function bauen(){if(P)return true;var L=D.getElementById('ludus4');if(!L)return false;P=D.createElement('div');P.id='tsp';P.hidden=true;P.tabIndex=-1;P.setAttribute('role','dialog');P.setAttribute('aria-label',t('spiel.knopf'));P.innerHTML='<div class="tspb"></div><p class="tspz" role="status" hidden></p>';L.appendChild(P);
 D.addEventListener('keydown',function(e){if(e.key==='Escape'&&OFFEN&&!e.defaultPrevented){e.preventDefault();zurueck()}});root.addEventListener('resize',function(){if(OFFEN)root.AT3MANN.ruhe(true)});
 var K=root.AT3VB&&root.AT3VB.karten;if(K&&K.dazu){K.dazu('#tsp',function(){if(OFFEN)zu()});if(K.beobachte)K.beobachte(P)}
 root.addEventListener('ludus4:unten',function(){if(OFFEN)zu()});
 var H=D.documentElement,sicht=H.dataset.vbsicht;new MutationObserver(function(){if(H.dataset.vbsicht!==sicht){sicht=H.dataset.vbsicht;if(OFFEN)zu()}}).observe(H,{attributes:true,attributeFilter:['data-vbsicht']});return true}
function zeige(){var K=root.AT3VB&&root.AT3VB.karten;if(K&&K.zu)K.zu();[].forEach.call(D.querySelectorAll('#ludus4 .l4rahmen>.l4karte'),function(e){e.hidden=true});OFFEN=true;P.hidden=false;root.AT3MANN.ruhe(true);clearInterval(UHR);UHR=setInterval(blick,1000);P.focus({preventScroll:true})}
function verdecke(){OFFEN=false;P.hidden=true;clearInterval(UHR);zeile('');if(UI){UI.weg();UI=null}}
function zu(){if(!OFFEN)return;if(LI)LI.ende();verdecke();HEIM=null;SEITE='';root.AT3MANN.ruhe(false)}
function zurueck(){if(SEITE==='liste'){var li=PID;LI.ende();if(li&&per(li))mann(li);else kader();return}if(SEITE==='mann'){kader();return}var h=HEIM;zu();if(h)h()}
function rolle(){return P.querySelector('.ts-rolle')}
function zeile(x){var e=P&&P.querySelector('.tspz');if(!e)return;clearTimeout(ZNR);e.textContent=x;e.hidden=!x;if(x)ZNR=setTimeout(function(){zeile('')},5000)}

// o.heim() = wohin Back führt. false = noch nicht bereit
function auf(o){if(!da()||!bauen())return false;var t0=jetzt();HEIM=o&&o.heim||null;WO={y:0,offen:{}};FEST={};merkeIds();GL=glad();FRISCH=frist();mess.auf++;
 zeige();kader();mess.aufMs=jetzt()-t0;neu();if(!MARKT&&wege.bedarf){MARKT=1;root.setTimeout(function(){marktLaden().then(function(M){return M.laden()}).catch(warne)},1500)}return true}
function opt(){var A=root.AT3MANN,s=spiel();return{T:T,S:S,basis:BASIS,v:V,tag:B?B.tag:heute(),still:still(),gesagt:GESAGT,fest:FEST,offen:WO.offen,lesen:1,tun:tun()?1:0,bedarf:wege.bedarf?1:0,messer:wege.messer?1:0,person:person,hole:hole,los:los,
 sammler:function(lebt){return root.AT3GESICHT.sammler({ka:function(){return s.lf.anschluss()},v:V||s.lf.V,still:lebt})},nahbild:function(w){return s.lf.anschluss().then(function(KA){return KA.nahbild(w,'',V||s.lf.V)})}}}
// alte Seite weg und neue hin im selben Bild, der Fokus bleibt auf demselben Knopf
function setze(f){var alt=UI,b=P.querySelector('.tspb'),a=D.activeElement,id=a&&P.contains(a)&&a.dataset&&(a.dataset.id||a.dataset.s);UI=null;if(alt)alt.weg();UI=f(b);if(id){a=b.querySelector('[data-id="'+id+'"],[data-s="'+id+'"]');if(a)a.focus({preventScroll:true})}}
function bildVon(b){return JSON.stringify([b.tag,b.leute,b.zahl])}      // nicht b.markt: das gehört der Seite von TS7
function kader(){var wieder=SEITE==='kader';if(!wieder)FEST={};SEITE='kader';PID=0;MANN=null;SIG=bildVon(B);setze(function(b){return root.AT3SCOUTUI.kader(b,B,opt())});rolle().scrollTop=WO.y;if(tun()&&B.leute.length>B.zahl.offen)LI.zahl().then(function(n){if(SEITE==='kader'&&UI&&UI.etwas)UI.etwas(n)}).catch(warne)}
function platz(id){var L=B.leute,i=L.findIndex(function(m){return m.id===id});return i<0?null:{i:i+1,n:L.length,weiter:L[(i+1)%L.length].id}}
function mannMalen(m,y){var o=opt(),alt=P.querySelector('.ts-nah'),neu;if(alt&&PID===m.id){neu=D.createElement('canvas');neu.width=alt.width;neu.height=alt.height;neu.getContext('2d').drawImage(alt,0,0)}
 if(SEITE!=='mann'||PID!==m.id)FEST=o.fest={};o.nr=platz(m.id);SEITE='mann';PID=m.id;MANN=m;SIG=JSON.stringify(m)+(per(m.id)||{}).gv;setze(function(b){return root.AT3SCOUTUI.mann(b,m,o)});if(neu)P.querySelector('.ts-nah').getContext('2d').drawImage(neu,0,0);rolle().scrollTop=y||0}
var MNR=0;
function mann(id,y){var nr=++MNR,t0=jetzt();if(SEITE==='kader'&&rolle())WO.y=rolle().scrollTop;return Promise.all([frag(id),hole(id)]).then(function(r){if(nr!==MNR||!OFFEN)return;if(!r[0]||!r[1]){neu();return}mannMalen(r[0],y);mess.mannMs=jetzt()-t0}).catch(warne)}

// ══════ Umsetzen (TS9, scout/liste.js) ══════
function tun(){var K=LI&&kern();return !!(K&&K.scoutTun)}
function frag(id){var f=kern().scoutDaten(id);return tun()?f.then(LI.dazu):f}
function umsetzen(){LI=root.AT3SCOUTUI.umsetzer({kern:kern,glad:glad,blick:function(){return B},opt:opt,setze:setze,rolle:rolle,zeile:zeile,warne:warne,leiste:leiste,da:function(){return OFFEN&&SEITE==='liste'},neuerStand:function(){if(OFFEN&&SEITE!=='liste')neu()},
 wach:function(id){if(SEITE==='kader'&&rolle())WO.y=rolle().scrollTop;SEITE='liste';PID=id;MANN=null;FEST={}}})}
function liste(id){var nr=++MNR,t0=jetzt();return LI.auf(id,function(){return nr===MNR&&OFFEN}).then(function(){mess.listeMs=jetzt()-t0}).catch(warne)}
function leiste(x,k,f){var e=P&&P.querySelector('.tspu');if(!x){if(e)e.remove();return}if(!P)return;if(!e){e=D.createElement('div');e.className='tspu';e.setAttribute('role','status');e.innerHTML='<span></span><button type="button" class="tspuk"></button>';P.appendChild(e)}if(e.firstChild.textContent!==x)e.firstChild.textContent=x;e.lastChild.textContent=k;e.lastChild.onclick=f}

// ══════ Was angetippt wurde ══════
function los(was,w){if(SEITE==='liste'&&LI.los(was,w))return;MNR++;if(tun()&&(was==='alles'||was==='tun')){liste(was==='tun'?w.id:0);return}if(was==='zurueck1'){LI.zurueck1(w.id,w.e).catch(warne);return}if(was==='zu')zu();else if(was==='zurueck')zurueck();else if(was==='mann')mann(w);else if(was==='sprung')sprung(w.id,w.seite);else if(wege[was])Promise.resolve(wege[was]({heim:rueckweg(),pid:typeof w==='number'?w:0})).then(function(ok){if(ok!==false&&OFFEN)verdecke()}).catch(warne)}
function marktLaden(){return skript('ludus/scoutmarkt.js',function(){return root.AT3SCOUTMARKT}).then(function(){return root.AT3SCOUTMARKT})}
if(!/[?&]ts7=0(?![0-9])/.test(root.location.search||''))wege.bedarf=function(o){return marktLaden().then(function(M){return M.auf(o)})};
// TS10: Knopf „The knife“. scoutmesser.js hängt sich selbst an wege.messer und meldet sich auf dem Spielfeld, wenn ein Schritt der Kette das Ja braucht. Notausschalter ?ts10=0
if(!/[?&]ts(4|6|10)=0(?![0-9])/.test(root.location.search||''))BEREIT.then(function(ok){if(ok)return skript('ludus/scoutmesser.js',function(){return root.AT3SCOUTMESSER})}).catch(warne);
// Fort und genau hierher zurück, an dieselbe Stelle
function rueckweg(){var h=HEIM,s=SEITE,id=PID,y=rolle().scrollTop,F=FEST,m=MANN;if(s==='kader')WO.y=y;return function(){HEIM=h;zeige();merkeIds();GL=null;FEST=F;if(s==='liste'&&LI.da()){SEITE='liste';PID=id;LI.wieder();rolle().scrollTop=y;neu();return}if(s==='mann'&&per(id)&&m){SEITE='mann';PID=id;mannMalen(m,y);neu()}else{var fort=s==='mann'&&!per(id);SEITE='';kader();if(fort)zeile(t('spiel.fort',{n:vor(NAMEN[id])}));neu()}}}
function weiter(f){var her=rueckweg();verdecke();if(!f(her))her()}
function vor(n){return String(n||'He').split(' ')[0]}
var ZIEL={talent:'talent',gear:'gear',klasse:'work',training:'work',body:'body'};
function sprung(id,s){if(!per(id)){neu();return}weiter(function(her){var L=root.L4LEUTE;if(!root.AT3MANN.auf(id,{seite:ZIEL[s]||'man',satz:function(i){return L&&L.satz?L.satz(i):''},heim:her}))return false;if(s==='klasse'||s==='training')rolleZu(s==='klasse'?'.klw':'.trn',id,jetzt()+2500);return true})}
// Klasse und Training stehen auf derselben Seite: dorthin rollen, sobald die Zeile da ist
function rolleZu(q,id,bis){var M=root.AT3MANN;if(!M.offen()||M.lage().pid!==id||M.lage().seite!=='work'||jetzt()>bis)return;var e=D.querySelector('#gm .gmleib>'+q);if(e&&e.offsetHeight>40){var b=e.closest('.gmleib');b.scrollTop+=e.getBoundingClientRect().top-b.getBoundingClientRect().top-8;return}root.setTimeout(function(){rolleZu(q,id,bis)},80)}

// ══════ Tageswechsel, Tod, jede Änderung ══════
function frist(){var K=kern(),k=K&&K.zustand&&K.zustand.tick|0;return Math.floor(k/TAG)+(k%TAG>=NACH?'+':'')}
function blick(){if(!OFFEN)return;var G=glad(),f=frist();if(G===GL&&f===FRISCH)return;GL=G;FRISCH=f;neu()}
function neu(){var fort=merkeIds(),nr=++MNR,id=PID;if(LI)LI.neuerTag();
 return holen().then(function(){if(nr!==MNR||!OFFEN||!B)return;if(SEITE==='liste'){if(id&&!per(id)&&LI.stand()==='wahl'){LI.ende();kader();zeile(t('spiel.fort',{n:vor(NAMEN[id])}));return}return LI.frisch()}
  if(SEITE==='mann'){if(!per(id)||!platz(id)){kader();zeile(t('spiel.fort',{n:vor(NAMEN[id])}));return}
   return Promise.all([frag(id),hole(id)]).then(function(r){if(nr!==MNR||!OFFEN||!r[0]||!r[1])return;if(JSON.stringify(r[0])+(per(id)||{}).gv===SIG)return;mess.neu++;mannMalen(r[0],rolle().scrollTop)})}
  if(fort.length)zeile(fort.map(function(i){return t('spiel.fort',{n:vor(NAMEN[i])})}).join(' '));
  if(bildVon(B)===SIG){if(tun())LI.zahl().then(function(n){if(SEITE==='kader'&&UI&&UI.etwas)UI.etwas(n)}).catch(warne);return}mess.neu++;if(rolle())WO.y=rolle().scrollTop;kader()}).catch(warne)}

// ══════ Knopf mit Fabian für The Men und die Karte des Ludus ══════
function knopf(attr){if(!OFFEN)holen().catch(warne);return '<button type="button" class="tsein" '+attr+'><i aria-hidden="true"></i><span><b>'+ESC(t('spiel.knopf'))+'</b><small>'+ESC(t('spiel.unter'))+'</small></span><b aria-hidden="true">›</b></button>'}
function stil(){if(D.getElementById('ts5Css'))return;var c=D.createElement('style'),b='url("'+BASIS+'scout/fabian.png'+VS+'")';c.id='ts5Css';c.textContent=
 'html.gmvoll #ludus4{z-index:45}html.gmvoll :is(#vbMenuKnopf,#vbLudusKnopf){visibility:hidden}#tsp:not([hidden]){position:fixed;inset:0;z-index:9;background:#2c1c12;outline:0;box-sizing:border-box;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}#tsp [hidden]{display:none!important}#tsp .tspb{position:relative;height:100%}'+
 '#tsp .tspz{position:absolute;left:8px;right:8px;bottom:calc(72px + env(safe-area-inset-bottom));margin:0;z-index:4;padding:10px 12px;background:#24140a;color:#fff4d8;border:3px solid #d8b04a;font-size:20px;line-height:1.1}'+
 '#tsp .tspu{position:absolute;left:8px;right:8px;bottom:calc(72px + env(safe-area-inset-bottom));z-index:5;display:flex;align-items:center;gap:10px;box-sizing:border-box;padding:6px 6px 6px 12px;background:#24140a;color:#fff4d8;border:3px solid #d8b04a;font-size:20px;line-height:1.05}#tsp .tspu span{flex:1}#tsp .tspuk{flex:none;min-height:46px;min-width:112px;padding:3px 10px;font:inherit;color:#24140a;background:#f0c46a;border:3px solid;border-color:#fff4d8 #8a6a34 #8a6a34 #fff4d8;border-radius:0;cursor:pointer;touch-action:manipulation}#tsp .tspuk:active{border-color:#8a6a34 #fff4d8 #fff4d8 #8a6a34}#tsp:has(.tspu) .ts-blatt{padding-bottom:70px}'+
 '#ludus4 .tsein{display:flex;align-items:center;gap:10px;width:100%;min-height:60px;margin:8px 0;padding:3px 10px 3px 3px;font:inherit;font-size:22px;line-height:1.05;text-align:left;color:#24140a;background:#c09a6c;border:3px solid;border-color:#f6ecd0 #5f3d23 #5f3d23 #f6ecd0;border-radius:0;cursor:pointer;touch-action:manipulation}#ludus4 .tsein:active{border-color:#5f3d23 #f6ecd0 #f6ecd0 #5f3d23}#ludus4 .tsein:focus-visible{outline:3px solid #f0cc5a;outline-offset:-3px}'+
 '#ludus4 .tsein i{flex:none;width:72px;height:54px;box-sizing:border-box;border:3px solid #8a6a34;box-shadow:0 0 0 1px #24140a;background:'+b+' -46px -27px no-repeat,'+b+' -388px -572px no-repeat #33291f;image-rendering:pixelated}#ludus4 .tsein span{flex:1}#ludus4 .tsein b{font-weight:normal}#ludus4 .tsein span b{display:block}#ludus4 .tsein small{display:block;font-size:18px;color:#4b2c17}#ludus4 .gmmfab .tsein{margin:0 0 10px}'+
 '@media (min-width:900px) and (min-height:560px){#tsp:not([hidden]){inset:8px 8px 8px auto;width:460px;border:3px solid #412614;box-shadow:0 0 0 3px #0e0c0b;padding:0}}';D.head.appendChild(c)}

root.AT3SCOUTSEITE={bereit:BEREIT,da:da,auf:auf,zu:zu,zurueck:zurueck,offen:function(){return OFFEN},knopf:knopf,wege:wege,mess:mess,liste:function(){return LI},lage:function(){return{seite:SEITE,pid:PID,blick:B,still:glad()?still():0}}};
})(typeof self!=='undefined'?self:this);
