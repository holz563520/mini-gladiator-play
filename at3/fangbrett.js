// WAS DIE DATEI TUT: Rabies' Brett für den Suchtrupp (AT3 Schritt TF6, TIERFANG_FAHRPLAN.md). Knopf „Send a search party“ über den Gerüchten im Karren von Septimus Rabies (hundfang.js):
// Tierklasse, Trupp bis 10 Mann (einer ist der Lockvogel), wer den Karren zieht, los. Totenköpfe und Gebiet stehen eingeklappt, voreingestellt sucht der Trupp selbst („They will find something“).
// Rabies sagt offen, wenn es unklug ist. Geht es nicht, ist der Knopf aus und der Grund steht dabei. Auch über die Missionstafel (ludus/missionen.js „Search the Wilds“).
// Nur Bedienung im Hauptkern: gerechnet wird in suchtrupp.js (TF3a). Befehl suchLos, Antwort über das Ereignis at3:suche (detail.meld). Nichts im Spielstand.
// Klassen: Wölfe, wilde Hunde (TF7), Bären, Rinder, Raubkatzen (TF10, Notausschalter ?tf10=0 nimmt nur sie vom Brett).
// Wiederverwendet (Regel 17): Kader und Bewaffnung aus hundfang.js, Gebiete und Regeln aus suchtrupp.js, Rinder aus ochsenstall.js, Rabies-Bild (Originalfigur) aus daten/suchkarte-rabies.json,
//   Karte des Trupps aus suchkarte.js (TF5). Kosten: nur beim Öffnen und Antippen, nichts je Bild oder Tick; Gebiete je Klasse und Spanne einmal gefragt.
// TF13 (Anfang leichter): Sind die besten Leute noch Anfänger, sind ☠ 1–2 vorgewählt (frei änderbar), Rabies rät von Rindern ab und will vier Kämpfer; bloße Hände warnen immer; das Netz leiht er
//   (gerechnet in suchlauf.js). Notausschalter ?tf13=0.
// Notausschalter ?tf6=0, ?tf=0 (auch ?tf3=0, ?tf3a=0: ohne Suchtrupp kein Brett).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports;if(!NODE&&root.AT3FANGBRETT)return;
var AUS=/[?&]tf(6|3a?)?=0(?![0-9])/.test(root.location&&root.location.search||'');
var KLASSEN=['wolf','wildhund','baer','rind'].concat(/[?&]tf10=0(?![0-9])/.test(root.location&&root.location.search||'')?[]:['katze']),MANN=10,TEMPO=15,WEIT=5;      // WEIT: Tage einfacher Weg, weiter fährt der Karren nicht (daten/suchtrupp.json weit)
var LEICHTER=!/[?&]tf(13)?=0(?![0-9])/.test(root.location&&root.location.search||''),ANFANG=26,ANFANGMANN=4,LEICHT=2;      // TF13 (Vorschläge): Werte der besten vier im Mittel, Startleute 20, Stufe 1 32 (kampfkern.js); so viele Kämpfer rät Rabies Anfängern; vorgewählt bis ☠ 2
var WUND=60,VIELE=8;                                                                    // Vorschläge (Regel 11): darunter gilt ein Trupp als angeschlagen, ab so vielen Kämpfern spottet Rabies

// ── Reine Rechnung (auch in Node, tests/at3-tf6.cjs) ──
// Wer kann mit? Gesund genug und nicht unterwegs; die Stärksten zuerst. fort = Nummern, die der Weltkern als beschäftigt meldet
function werte(k){var s=k.g&&k.g.stats||{},n=0,x=0;['strength','stamina','agility','dexterity'].forEach(function(f){if(typeof s[f]==='number'){x+=s[f];n++}});return n?x/n:50}
function wert(k){return werte(k)*(.35+.65*k.hp/100)}
// TF13: Sind die besten vier noch Anfänger? Wunden zählen nicht
function anfang(L){var W=(L||[]).map(werte).sort(function(a,b){return b-a}).slice(0,ANFANGMANN);return LEICHTER&&W.length>0&&W.reduce(function(a,b){return a+b},0)/W.length<ANFANG}
function vorwahl(L){return anfang(L)?[1,LEICHT]:[1,5]}
function stelleVor(U,L){if(U.hand)return;var v=vorwahl(L);U.von=v[0];U.bis=v[1]}      // was der Spieler selbst gewählt hat, bleibt
function unbewaffnet(men){return men.filter(function(k){var E=k.g&&k.g.enemyGear||{};return !E.weapon&&!E.secondary}).length}      // ein Schild allein ist keine Waffe
function lageVon(men,klasse){return LEICHTER?{anfang:anfang(men),klasse:klasse,nackt:unbewaffnet(men)}:{}}
function leute(kader,fort){var R={frei:[],liegt:0,fort:0};(kader||[]).forEach(function(k){if(k.weg||fort&&fort[k.pid])R.fort++;else if(k.ruht)R.liegt++;else R.frei.push(k)});
 R.frei.sort(function(a,b){return wert(b)-wert(a)||a.pid-b.pid});return R}
function fortVon(G){var F={},nimm=function(L){(L||[]).forEach(function(i){F[+i]=1})};if(!G)return F;[G.ang,G.fa].forEach(function(A){(A&&A.zug||[]).forEach(function(t){nimm(t.ids)})});
 if(G.tu&&G.tu.t)(G.tu.t.L||[]).forEach(function(x){if(!x.tot)F[+x.id]=1});if(G.wl){if(G.wl.b)nimm(G.wl.b.ids);(G.wl.tr||[]).forEach(function(t){nimm(t.ids)})}
 if(G.su&&G.su.trupp)nimm(G.su.trupp.ids);for(var id in G.per||{})if(G.per[id]&&G.per[id].fuhre)F[+id]=1;return F}
// Lockvogel: der Schwächste von allen, die gehen können (wie 1.0: die Entbehrlichen zuerst)
function koeder(frei){return frei.length?frei[frei.length-1].pid:0}
function putze(U,frei){var da={};frei.forEach(function(k){da[k.pid]=1});U.ids=U.ids.filter(function(p,i,L){return da[p]&&L.indexOf(p)===i}).slice(0,MANN);if(U.ids.indexOf(U.bait)<0)U.bait=U.ids[U.ids.length-1]||0;return U}
function tippe(U,pid){var i=U.ids.indexOf(pid);if(i>=0){U.ids.splice(i,1);if(U.bait===pid)U.bait=U.ids[U.ids.length-1]||0;return true}if(U.ids.length>=MANN)return false;U.ids.push(pid);if(!U.bait)U.bait=pid;return true}
function alsKoeder(U,pid){if(U.ids.indexOf(pid)<0){if(U.ids.length>=MANN)return false;U.ids.push(pid)}U.bait=pid;return true}
function waehle(U,frei,n){U.bait=koeder(frei);U.ids=frei.filter(function(k){return k.pid!==U.bait}).slice(0,Math.max(0,n-1)).map(function(k){return k.pid});if(U.bait)U.ids.push(U.bait);return U}
// Was kann höchstens kommen? Spanne der Vorschläge, beschnitten auf den Wunsch
function schnitt(sp,von,bis){return[Math.max(sp[0],von),Math.min(sp[1],bis)]}
function hoechstens(G,geb,von,bis){var L=geb?G.filter(function(g){return g.cx===geb[0]&&g.cy===geb[1]}):G.slice(0,1),m=0;L.forEach(function(g){m=Math.max(m,schnitt(g.spanne,von,bis)[1])});return m||bis}
function noetig(s,neu){return Math.max(neu?ANFANGMANN:1,Math.min(5,s))}
function mannZahl(s,neu){return 1+noetig(s,neu)}      // samt Lockvogel
// Rabies' Urteil: {k: Text, schlecht, n, m}. men = Kämpfer ohne Lockvogel, o = lageVon(). Bloße Hände: ab der Hälfte das Erste, was er sagt
function urteil(men,s,bw,o){o=o||{};var n=noetig(s,o.anfang),nackt={k:'nackt',schlecht:1,n:o.nackt,m:men.length},hp=men.length?men.reduce(function(a,k){return a+k.hp},0)/men.length:0;
 if(!men.length)return{k:'allein',schlecht:1};if(o.nackt*2>=men.length)return nackt;if(men.length<n)return{k:'wenig',schlecht:1,n:n,s:s};if(hp<WUND)return{k:'krank',schlecht:1};if(o.nackt)return nackt;if(o.anfang&&o.klasse==='rind')return{k:'rindFrueh',schlecht:1};if(o.anfang&&o.klasse==='baer'&&s<=LEICHT)return{k:'baerSelten'};if(men.length>=VIELE)return{k:'viele'};if(!bw.net)return{k:'ohneNetz'};return{k:'gut'}}
// Warum es gerade nicht geht ('' = los). L = {trupp, zwinger, tiere, max, frei, ids, karte, gebiete (null = Frage läuft)}
function grund(L){if(L.trupp)return'busy';if(!L.zwinger)return'no_kennels';if(L.tiere>=L.max)return'full';if(!L.frei)return'niemand';if(L.gebiete&&!L.gebiete.length)return'no_habitat';if(!L.ids)return'keiner';return''}
function tempoVon(R){return R?Math.max(5,Math.min(25,Math.round(R.tempo/100))):TEMPO}      // wie heimbringen.js ochse
function tageMit(tage,tempo){return Math.max(.1,Math.round(tage*TEMPO/tempo*10)/10)}
function befehl(q,U){return{q:q,klasse:U.klasse,von:U.von,bis:U.bis,gebiet:U.geb?U.geb.slice():null,ids:U.ids.slice(),bait:U.bait,ochse:U.ochse|0}}
var UI={klasse:'wolf',von:1,bis:5,hand:false,geb:null,ids:[],bait:0,ochse:0,auf:false,D:null,G:{},O:[],max:12,laeuft:'',fehl:'',neu:'',frage:0,wild:0};

// ── Texte und Bild ──
var TX=null,LAD=null,RAB=null,O=null;
function tx(k,w){var s=TX&&TX[k];if(typeof s!=='string')return k;for(var n in w||{})s=s.split('{'+n+'}').join(w[n]);return s}
function laden(json){return LAD||(LAD=Promise.all([json('sprache/fangbrett-en.json'),json('daten/wildfang.json').then(function(d){UI.max=d.maxGefangen||12},function(){}),json('daten/suchkarte-rabies.json').then(function(d){RAB=d},function(){})]).then(function(a){TX=a[0];return true},function(x){LAD=null;throw x}))}
function koepfe(a,b){return a===b?tx('spanne1',{a:a}):tx('spanne',{a:a,b:b})}
function bio(b){return TX&&TX['bio.'+b]||tx('bio.x')}
function tage(t){return t===1?tx('tag1'):tx('tage',{n:t})}
function rabiesBild(c){var S=root.AT3_64;if(!RAB||!c||!S)return;c.getContext('2d').drawImage(S.zuCanvas({w:RAB.fw,h:RAB.fh,z:RAB.bilder[RAB.stehen]},S.PALETTE||'A'),0,0)}
function stil(){var D=root.document;if(D.getElementById('tf6Css'))return;var s=D.createElement('style');s.id='tf6Css';
 s.textContent='#fbBrett{line-height:1.2}#fbBrett h4{margin:12px 0 4px;font:inherit;font-size:20px;color:var(--blut);border-bottom:1px dotted var(--rand)}#fbBrett p{margin:4px 0}'+
  '#fbBrett .fb-kopf{display:flex;gap:10px;align-items:flex-end}#fbBrett .fb-kopf canvas{flex:none;width:54px;height:78px;image-rendering:pixelated}#fbBrett .fb-reihe{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}'+
  '#fbBrett .fb-plaetze{display:flex;gap:3px;margin:6px 0;max-width:420px}#fbBrett .fb-plaetze i{flex:1;height:22px;font-style:normal;font-size:15px;line-height:20px;text-align:center;border:1px dashed var(--tinte2);box-sizing:border-box}#fbBrett .fb-plaetze i.an{border-style:solid;background:var(--knopf-an)}'+
  '#fbBrett .fb-leute{max-height:44vh;overflow:auto;border:1px solid var(--tinte2);display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:1px 8px}'+
  '#fbBrett .fb-mann{display:flex;align-items:stretch;gap:2px;border-bottom:1px dotted var(--papier2)}#fbBrett .fb-mann button{font:inherit;color:var(--tinte);background:none;border:0;border-radius:0;min-height:46px;cursor:pointer;touch-action:manipulation}'+
  '#fbBrett .fb-wer{flex:1;min-width:0;text-align:left;padding:3px 6px;font-size:18px}#fbBrett .fb-wer small{display:block;font-size:15px;color:var(--tinte2)}#fbBrett .fb-wer small.schlecht{color:var(--blut)}#fbBrett .fb-mann.an{background:var(--knopf-an)}'+
  '#fbBrett .fb-kd{flex:none;width:76px;font-size:16px;color:var(--tinte2)}#fbBrett .fb-mann.kd .fb-kd{color:var(--blut)}#fbBrett .fb-geb{display:block;width:100%;text-align:left;margin:4px 0}#fbBrett .fb-geb small{display:block;font-size:15px;color:var(--tinte2)}'+
  '#fbBrett .fb-wahl{display:flex;align-items:center;gap:4px;margin:4px 0}#fbBrett .fb-wahl span{width:84px}#fbBrett .fb-wahl .knopf{min-width:44px;padding:6px 4px}#fbBrett .fb-ein{width:100%;text-align:left}#fbBrett .fb-los{margin-top:6px}';
 D.head.appendChild(s)}

// ── Lage im Hauptkern ──
function glad(){return root.AT3SPIEL&&root.AT3SPIEL.glad||null}
function truppJetzt(){var z=O&&O.kern.zustand;return z&&z.suche&&z.suche.trupp||null}
function ist(){return !!O&&O.angetippt()==='fangbrett'}
function key(k,v,b){return k+':'+v+':'+b}
// Gebiete einer Klasse und Spanne, einmal gefragt je Öffnen
function gebiete(k,v,b){var q=key(k,v,b),n=UI.frage;if(UI.G[q]===undefined){UI.G[q]=null;O.kern.suchGebiete(k,v,b).then(function(L){if(n!==UI.frage)return;UI.G[q]=L||[];if(ist())malen()},function(x){console.warn('TF6',x);if(n===UI.frage){UI.G[q]=[];if(ist())malen()}})}return UI.G[q]}
function rind(){return UI.O.filter(function(t){return t.nr===UI.ochse})[0]||null}

// Knopf im Karren (hundfang.js ruft bei jedem Malen der Gerüchte); über die Missionstafel gleich öffnen
function knopf(o,zurueck){if(AUS)return Promise.resolve(false);return laden(o.json).then(function(){if(o.angetippt()!=='fang'||o.el.querySelector('#fbKnopf')||!o.el.querySelector('#hfZu'))return false;
 var D=root.document,b=D.createElement('button'),p=D.createElement('p'),vor=o.el.querySelector('[data-hf]')||o.el.querySelector('#hfZu');b.className='knopf klein';b.id='fbKnopf';b.textContent=tx('knopf');b.onclick=function(){oeffne(o,zurueck)};
 p.style.margin='6px 0';p.appendChild(b);var i=D.createElement('span');i.className='leise';i.textContent=' '+tx('knopf.info',{max:MANN});p.appendChild(i);vor.parentNode.insertBefore(p,vor);
 var M=root.L4MISSION;if(M&&M.wild){var frisch=Date.now()-M.wild<30000;M.wild=0;if(frisch)oeffne(o,zurueck)}return true},function(x){console.warn('TF6',x);return false})}
function oeffne(o,zurueck){if(AUS)return Promise.resolve(false);O=o;UI.zurueck=zurueck||o.zurueck;UI.G={};UI.frage++;UI.D=null;UI.fehl='';UI.laeuft='';UI.neu='';o.angetippt('fangbrett');stil();var n=UI.frage;
 return laden(o.json).then(function(){if(ist())o.el.textContent=tx('laedt');return Promise.all([o.kern.glaDaten({fang:1}),o.kern.ochsen?o.kern.ochsen():{tiere:[]}])}).then(function(a){if(!ist()||n!==UI.frage)return false;
  if(!a[0]){o.el.textContent=tx('fehler');return false}UI.D=a[0];UI.O=(a[1]&&a[1].tiere||[]).filter(function(t){return t.zug||t.suche});var r=rind();if(!r||r.frei)UI.ochse=0;UI.L=leute(UI.D.kader,fortVon(glad()));putze(UI,UI.L.frei);stelleVor(UI,UI.L.frei);
  if(!UI.ids.length)waehle(UI,UI.L.frei,5);malen();o.sprich(tx('titel')+'. '+tx('gruss'));return true}).catch(function(x){console.warn('TF6',x);if(ist())o.el.textContent=TX?tx('fehler'):'…';return false})}

// ── Ansicht ──
function lauf(t,frisch){var e=O.esc,P=glad()&&glad().per||{},N=t.ids.map(function(i){return P[i]&&P[i].name||null}).filter(Boolean),w={was:tx('klein.'+t.klasse),n:t.ids.length,namen:N.join(', ')};
 return '<b>'+e(tx(frisch?'gesendet':'lauf',w))+'</b><p>'+e(tx('lauf.'+t.st))+'</p>'+(N.length?'<p class="leise">'+e(tx('lauf.leute',w))+'</p>':'')+'<p><button class="knopf" data-fb="karte">'+e(tx('karte'))+'</button></p>'}
function kopf(){var e=O.esc;return '<div class="fb-kopf"><canvas width="18" height="26" aria-hidden="true"></canvas><div><b>'+e(tx('titel'))+'</b><br><span class="leise">'+e(tx('gruss'))+'</span></div></div>'}
function mannHtml(k){var e=O.esc,an=UI.ids.indexOf(k.pid)>=0,kd=UI.bait===k.pid,b=root.AT3HUNDFANG.bewaffnung([k.g]),E=k.g.enemyGear||{},W=E.weapon||E.secondary,w=kd||!W?tx('unbewaffnet'):b.net?tx('netz'):b.stumpf?tx('stumpf'):tx('scharf');
 return '<div class="fb-mann'+(an?' an':'')+(kd?' kd':'')+'"><button class="fb-wer" data-fb="mann" data-v="'+k.pid+'" aria-pressed="'+an+'">'+(an?kd?'🍖 ':'⚔ ':'')+e(String(k.g.name||'?'))+'<small'+(k.hp<WUND?' class="schlecht"':'')+'>'+e(tx('hp',{hp:k.hp})+' · '+w)+'</small></button>'+
  '<button class="fb-kd" data-fb="koeder" data-v="'+k.pid+'" aria-pressed="'+kd+'">'+e(tx(kd?'istkoeder':'koeder'))+'</button></div>'}
function malen(){var o=O,e=o.esc,el=o.el,t=truppJetzt(),h='<div id="fbBrett">'+kopf(),alt=el.querySelector('.fb-leute'),oben=alt?alt.scrollTop:0,zu='<p><button class="knopf klein" data-fb="zu">'+e(tx('zurueck'))+'</button></p></div>';
 if(t){h+='<p></p>'+lauf(t,UI.neu===t.q)+zu;el.innerHTML=h;fertig(el,0);return}
 var G=gebiete(UI.klasse,UI.von,UI.bis),L=UI.L,g=glad(),tempo=tempoVon(rind()),was=tx('klein.'+UI.klasse),i,
  gr=grund({trupp:null,zwinger:!!(g&&g.zwinger)&&UI.D.grund!=='no_kennels',tiere:g&&g.wf?g.wf.tiere|0:0,max:UI.max,frei:L.frei.length,ids:UI.ids.length,gebiete:G});
 if(G&&UI.geb&&!G.some(function(x){return x.cx===UI.geb[0]&&x.cy===UI.geb[1]&&tageMit(x.tage,tempo)<=WEIT}))UI.geb=null;
 // Klasse
 h+='<h4>'+e(tx('was'))+'</h4><div class="fb-reihe">'+KLASSEN.map(function(k){return '<button class="knopf klein" data-fb="klasse" data-v="'+k+'" aria-pressed="'+(k===UI.klasse)+'">'+e(tx('klasse.'+k))+'</button>'}).join('')+'</div>';
 // Trupp
 h+='<h4>'+e(tx('trupp',{n:UI.ids.length,max:MANN}))+'</h4><div class="fb-plaetze" aria-hidden="true">';for(i=0;i<MANN;i++)h+='<i'+(i<UI.ids.length?' class="an">'+(i===0?'🍖':'⚔'):'>')+'</i>';
 h+='</div><p class="leise">'+e(tx('trupp.info')+(LEICHTER?' '+tx('netz.leih'):''))+'</p>';
 if(L.frei.length)h+='<div class="fb-reihe"><button class="knopf klein" data-fb="passend">'+e(tx('passend'))+'</button><button class="knopf klein" data-fb="beste">'+e(tx('beste',{max:Math.min(MANN,L.frei.length)}))+'</button><button class="knopf klein" data-fb="leeren">'+e(tx('leeren'))+'</button></div><div class="fb-leute">'+L.frei.map(mannHtml).join('')+'</div>';
 if(L.liegt||L.fort)h+='<p class="leise">'+e((L.liegt?tx('liegt',{n:L.liegt})+' ':'')+(L.fort?tx('fort',{n:L.fort}):''))+'</p>';
 // Karren
 h+='<h4>'+e(tx('ochse'))+'</h4><div class="fb-reihe"><button class="knopf klein" data-fb="ochse" data-v="0" aria-pressed="'+!UI.ochse+'">'+e(tx('ochse.rabies'))+'</button>'+
  UI.O.map(function(r){var p=tempoVon(r),z=r.frei?(TX['ox.'+r.frei]?tx('ox.'+r.frei):tx('ox.off')):!r.tempo?tx('ox.too_weak'):tx(p>TEMPO?'ochse.schnell':p<TEMPO?'ochse.langsam':'ochse.gleich');
   return '<button class="knopf klein" data-fb="ochse" data-v="'+r.nr+'" aria-pressed="'+(UI.ochse===r.nr)+'"'+(r.frei||!r.tempo?' disabled':'')+'>'+e(tx('ochse.eigen',{name:r.name,rasse:r.rasseName})+' ('+z+')')+'</button>'}).join('')+'</div>';
 // Totenköpfe und Gebiet, eingeklappt
 var selbst=!UI.geb&&UI.von===1&&UI.bis===5,ge=UI.geb&&G&&G.filter(function(x){return x.cx===UI.geb[0]&&x.cy===UI.geb[1]})[0];
 h+='<h4>'+e(tx('wo'))+'</h4><button class="knopf klein fb-ein" data-fb="auf" aria-expanded="'+UI.auf+'">'+(UI.auf?'▾ ':'▸ ')+e(selbst?tx('wo.egal'):LEICHTER&&!UI.hand&&!UI.geb&&UI.von===1&&UI.bis===LEICHT?tx('wo.leicht',{s:koepfe(UI.von,UI.bis)}):(ge?bio(ge.biom)+' · ':'')+koepfe(UI.von,UI.bis))+'</button>';
 if(UI.auf){['von','bis'].forEach(function(f){h+='<div class="fb-wahl"><span>'+e(tx(f))+'</span>';for(i=1;i<=5;i++)h+='<button class="knopf klein" data-fb="'+f+'" data-v="'+i+'" aria-pressed="'+(UI[f]===i)+'">'+i+'☠</button>';h+='</div>'});
  if(G===null)h+='<p class="leise">'+e(tx('wo.sucht'))+'</p>';
  else if(G.length)h+='<button class="knopf klein fb-geb" data-fb="geb" data-v="-1" aria-pressed="'+!UI.geb+'">'+e(tx('wo.selbst'))+'</button>'+G.map(function(x,j){var d=tageMit(x.tage,tempo),zw=d>WEIT,s=schnitt(x.spanne,UI.von,UI.bis);
   return '<button class="knopf klein fb-geb" data-fb="geb" data-v="'+j+'" aria-pressed="'+(ge===x)+'"'+(zw?' disabled':'')+'>'+e(tx('gebiet',{bio:bio(x.biom),tage:zw?tx('gebiet.weit'):tage(d),s:koepfe(s[0],s[1])}))+'<small>'+e(artNamen(x))+'</small></button>'}).join('')}
 // Hinweis: so stark (oder schwach) gibt es sie hier nicht → das nächste passende Gebiet
 if(G&&!G.length){var W=UI.von===1&&UI.bis===5?[]:gebiete(UI.klasse,1,5);if(W===null)h+='<p class="leise">'+e(tx('wo.sucht'))+'</p>';
  else if(W.length){var n=naechstes(W);h+='<p>'+e(tx('hinweis.spanne',{was:was,bio:bio(n.biom),tage:tage(tageMit(n.tage,tempo)),s:koepfe(n.spanne[0],n.spanne[1])}))+' <button class="knopf klein" data-fb="nimm">'+e(tx('hinweis.nimm'))+'</button></p>'}
  else h+='<p>'+e(tx('hinweis.leer',{was:was}))+'</p>'}
 else if(G){var z=ge||G[0];h+='<p class="leise">'+e(tx('ziel',{bio:bio(z.biom),tage:tage(tageMit(z.tage,tempo)),arten:artNamen(z)}))+'</p>'}
 // Urteil, Grund, los
 var men=UI.D.kader.filter(function(k){return k.pid!==UI.bait&&UI.ids.indexOf(k.pid)>=0}),s=G&&G.length?hoechstens(G,UI.geb,UI.von,UI.bis):UI.bis,bw=root.AT3HUNDFANG.bewaffnung(men.map(function(k){return k.g})),u;if(LEICHTER)bw.net=true;u=UI.ids.length?urteil(men,s,bw,lageVon(men,UI.klasse)):{k:'niemand'};
 if(!G||G.length)h+='<p id="fbUrteil"'+(u.schlecht?' class="schlecht"':'')+'>'+e(tx('urteil.'+u.k,{n:u.n||0,m:u.m||0,s:koepfe(u.s||s,u.s||s)}))+'</p>';
 if(UI.fehl||gr)h+='<p id="fbGrund" class="schlecht">'+e(UI.fehl||tx('grund.'+gr,{max:UI.max}))+'</p>';
 h+='<button class="knopf fb-los" data-fb="los"'+(gr||UI.laeuft||!G?' disabled':'')+'>'+e(UI.laeuft?tx('los.laeuft'):tx(UI.ids.length===1?'los1':'los',{n:UI.ids.length,was:was}))+'</button>'+zu;
 el.innerHTML=h;fertig(el,oben)}
function artNamen(x){return x.arten.slice(0,4).map(function(a){return a.name}).join(', ')+(x.arten.length>4?' …':'')}
function naechstes(W){return W.slice().sort(function(a,b){return a.tage-b.tage})[0]}
function fertig(el,oben){rabiesBild(el.querySelector('.fb-kopf canvas'));var l=el.querySelector('.fb-leute'),b=el.querySelector('#fbBrett');if(l&&oben)l.scrollTop=oben;b.onclick=function(ev){var k=ev.target.closest?ev.target.closest('[data-fb]'):null;if(k&&!k.disabled)klick(k.dataset.fb,k.dataset.v)}}
function klick(was,v){var F=UI.L?UI.L.frei:[],G=UI.G[key(UI.klasse,UI.von,UI.bis)];UI.fehl='';
 if(was==='zu'){UI.neu='';UI.zurueck();return}if(was==='karte'){zeigeKarte();return}if(UI.laeuft)return;
 if(was==='klasse'){UI.klasse=v;UI.geb=null;if(LEICHTER)stelleVor(UI,F)}
 else if(was==='mann'){if(!tippe(UI,+v))UI.fehl=tx('voll')}
 else if(was==='koeder'){if(!alsKoeder(UI,+v))UI.fehl=tx('voll')}
 else if(was==='beste')waehle(UI,F,MANN);
 else if(was==='leeren')waehle(UI,F,1);
 else if(was==='passend')waehle(UI,F,mannZahl(G&&G.length?hoechstens(G,UI.geb,UI.von,UI.bis):UI.bis,anfang(F)));
 else if(was==='ochse')UI.ochse=+v;
 else if(was==='auf')UI.auf=!UI.auf;
 else if(was==='von'){UI.hand=true;UI.von=+v;if(UI.bis<UI.von)UI.bis=UI.von}
 else if(was==='bis'){UI.hand=true;UI.bis=+v;if(UI.von>UI.bis)UI.von=UI.bis}
 else if(was==='geb'){var g=G&&G[+v];UI.geb=g?[g.cx,g.cy]:null}
 else if(was==='nimm'){var W=UI.G[key(UI.klasse,1,5)];if(W&&W.length){var n=naechstes(W);UI.von=n.spanne[0];UI.bis=n.spanne[1];UI.geb=null}}
 else if(was==='los'){los();return}
 malen()}
function los(){UI.laeuft='fb'+Date.now().toString(36);var B=befehl(UI.laeuft,UI);malen();O.info(tx('los.laeuft'));O.kern.befehl('suchLos',B)}
// Antwort des Weltkerns und jeder Wechsel des Trupps
function beiSuche(ev){var d=ev.detail,m=d&&d.meld;if(!O)return;
 if(UI.laeuft&&m&&m.q===UI.laeuft){var q=UI.laeuft;UI.laeuft='';if(m.ok){UI.neu=q;UI.geb=null;var s=d.trupp?tx('gesendet',{n:d.trupp.ids.length,was:tx('klein.'+d.trupp.klasse)}):'';O.info(s);if(ist()){malen();O.sprich(s);try{O.el.scrollIntoView({block:'nearest'})}catch(x){}}return}
  var g=TX['grund.'+m.grund]?tx('grund.'+m.grund,{max:UI.max}):TX['ox.'+m.grund]?tx('grund.ox'):tx('grund.invalid');O.info(g);if(ist())oeffne(O,UI.zurueck).then(function(){if(ist()){UI.fehl=g;malen()}});return}
 if(ist()&&!UI.laeuft&&UI.D){if(!d||!d.trupp){if(O.el.querySelector('[data-fb=karte]'))oeffne(O,UI.zurueck)}else malen()}}
// Den Trupp auf der Weltkarte zeigen (suchkarte.js lädt erst nach dem Aufbruch)
function zeigeKarte(){var n=0;(function warte(){var K=root.AT3SPIEL&&root.AT3SPIEL.karte&&root.AT3SPIEL.karte(),S=K&&K.suchtrupp&&K.suchtrupp();if(S&&S.trupp()){S.folgen(true);S.zeige();var c=root.document.getElementById('weltCv');if(c)c.scrollIntoView({block:'start',behavior:'smooth'});return}
 if(!ist())return;if(++n>20){O.info(tx('karte.fehlt'));return}setTimeout(warte,250)})()}

var FB={AUS:AUS,KLASSEN:KLASSEN,MANN:MANN,knopf:knopf,oeffne:oeffne,leute:leute,fortVon:fortVon,koeder:koeder,putze:putze,tippe:tippe,alsKoeder:alsKoeder,waehle:waehle,schnitt:schnitt,hoechstens:hoechstens,noetig:noetig,mannZahl:mannZahl,anfang:anfang,vorwahl:vorwahl,stelleVor:stelleVor,unbewaffnet:unbewaffnet,lageVon:lageVon,urteil:urteil,grund:grund,
 tempoVon:tempoVon,tageMit:tageMit,naechstes:naechstes,befehl:befehl,_ui:UI};
if(NODE)module.exports=FB;else{root.AT3FANGBRETT=FB;if(root.addEventListener&&!AUS)root.addEventListener('at3:suche',beiSuche)}
})(typeof self!=='undefined'?self:this);
