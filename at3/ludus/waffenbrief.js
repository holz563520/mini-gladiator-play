// WAS DIE DATEI TUT: Waffenbrief (WAFFENKAMMER_FAHRPLAN.md, Schritt WK4): self.AT3WAFFENBRIEF. Alles über ein Stück im Blatt von waffenliste.js: Bild, Werte, Herkunft, Ruf mit nächster
// Stufe und Boni, Träger (Kreuz bei den Toten), Opfer, Kämpfe, Chronik, dazu die Knöpfe Give to …, Take it off, Keep with him, Retire it, Sell. GU3: bei Gürteln dazu Protection, Glance und Hold.
// Daten vom Weltkern (glaDaten kammer: brief, leute), Befehle waffeGib, waffeFest, waffeRuhe und standHin; nichts wird hier gerechnet. Die Sätze der Chronik kommen aus
// waffengeschichte.js (chronik), im Hauptkern erst beim ersten Brief geladen. Vor dem Verkauf steht immer die Schätzung des Marktstands da.
// Notausschalter wie waffenliste.js (?wk=0, ?wk4=0). Texte sprache/waffenbrief-en.json.
(function(root){
'use strict';
var L=root.AT3WAFFENLISTE,D=root.document;if(!L||!D)return;
var _=L._,t=_.t,tz=_.tz,ESC=_.ESC,B=null,ID='',NR=0,GEBEN=null,WARTE=false,GP=null,GANZ=false;
function leib(){return _.el('.wk4leib[data-s="brief"]')}
function geschichte(){return GP||(GP=(root.AT3GESCHICHTE?Promise.resolve():new Promise(function(ok,no){var s=D.createElement('script');s.src=_.basis+'../waffengeschichte.js'+(_.v?'?v='+_.v:'');s.onload=ok;s.onerror=function(){no(new Error('waffengeschichte.js'))};D.head.appendChild(s)}))
 .then(function(){return root.AT3GESCHICHTE.laden(_.lade)}).catch(function(e){GP=null;if(root.console)console.warn('WK4 chronicle:',e)}))}
function oeffne(id){ID=id;B=null;GEBEN=null;GANZ=false;var e=leib();stil();e.innerHTML='<p class="leise">'+ESC(t('laedt'))+'</p>';e.scrollTop=0;_.titel('…','');return hole()}
function hole(){var nr=++NR,id=ID;return Promise.all([_.frage({was:'brief',id:id}),GEBEN?_.frage({was:'leute',id:id}):null,geschichte()]).then(function(r){if(nr!==NR||id!==ID)return;if(!r[0]){_.zurueck();_.melde(t('nein.gone'));return}B=r[0];if(GEBEN)GEBEN=r[1]||{leute:[]};zeichne()})}
function frisch(){if(ID&&!WARTE)hole()}

function dl(a,b){return b===''||b==null?'':'<dt>'+ESC(a)+'</dt><dd>'+b+'</dd>'}
function herkunft(b){var w={wer:b.maker,tag:b.forgedDay,von:b.von,ort:b.ort},s=b.src;if(s==='forge')return t(b.maker?'her.forge':'her.forge0',w);if(s==='bowyer')return t(b.maker&&b.forgedDay!=null?'her.bowyer':'her.bowyer0',w);
 if(s==='loot')return t(b.von?'her.loot.von':b.ort?'her.loot.ort':'her.loot',w);if(s==='boss')return t(b.von?'her.boss.von':'her.boss',w);if(s==='prize'&&b.von)return t('her.prize',w);return t('her.old')}      // NG7
function pz(x){return String(Math.round(x*10)/10)}
function boni(b){var A=[],o=b.boni||{},sch=(o.up&&o.up.sharp||0)*.5+(b.stufe===5?10:0);if(sch)A.push(t('boni.schaden',{n:pz(sch)}));for(var k in o.rolls||{})A.push(t('boni.'+k,{n:pz((o.rolls[k]-1)*100)}));return A.join(', ')}
// NG10: 6+, 6++ und T: was gegenüber einem gewöhnlichen Legendary anders ist, genau wie im Kampf
function merkmale(b){var L=b.mm.map(function(m){return t('mm.'+m[0],{n:(m[1]>0?'+':'−')+pz(Math.abs(m[1]))})}).join(', ');return t(b.kind==='weapon'&&b.def!=='net'?'mm.waffe':'mm.sonst',{w:L})}
// Opfer aus der Chronik, neueste zuerst; was dort nicht mehr steht, wird nur gezählt
function opfer(b){var T=_.tx(),A=[],n=0;(b.story&&b.story.events||[]).forEach(function(e){var w=e.w||{};if(['first','kill','beast','many'].indexOf(e.key)<0)return;var o=e.key==='many'?t('opfer.viele',{n:w.n}):w.o||(w.a?T['opfer.tier'][w.a]||T['opfer.tier'].beast:t('opfer.fremd'));n+=e.key==='many'?w.n|0:1;A.push(w.ort?t('opfer.ort',{o:o,ort:w.ort}):o)});
 return{L:A,rest:Math.max(0,b.kills-n)}}
function zeichne(){var e=leib(),b=B,T=_.tx(),h='',y=e.scrollTop;if(!b)return;if(GEBEN){geben(e);return}
 _.titel(_.name(b),b.name?_.unter(b):T.raum[b.raum][0]);
 h+='<div class="wk4tuch"><canvas width="640" height="'+(b.kind==='weapon'?200:300)+'"></canvas></div>';
 if(b.ng&&root.AT3ARSENALBUCH)h+='<div class="ng8brief">'+root.AT3ARSENALBUCH.satzHtml(b)+'</div>';      // NG8: Seltenheit und Satz
 if(b.ruhe)h+='<p class="wk4schild">'+ESC(t('brief.ruheText'))+'</p>';else if(b.vitrine)h+='<p class="wk4schild">'+ESC(t('brief.vitrine'))+'</p>';
 h+='<dl>'+dl(t('brief.power'),'<b class="wk4gross">'+b.power+'</b>'+(b.lb?' · '+ESC(t('brief.pfund',{n:b.lb})):'')+(b.mat?' · '+ESC(T.mat[b.mat]||b.mat):''))+
  (b.guertel?dl(t('guertel.schutz'),'<b>'+_.eine(b.guertel.schutz)+'</b> · '+ESC(t('guertel.schutz.text')))+dl(t('guertel.glance'),'<b>'+_.eine(b.guertel.glance)+' %</b> · '+ESC(t('guertel.glance.text')))+dl(t('guertel.hold'),'<b>'+_.eine(b.guertel.hold)+' %</b> · '+ESC(t('guertel.hold.text'))):'')+
  dl(t('brief.zustand'),'<span class="wk4balken"><i style="width:'+b.zustand+'%"'+(b.zustand<25?' class="schlecht"':'')+'></i></span> '+b.zustand+' %<br><span class="leise">'+ESC(T[b.kind==='weapon'?'brief.zustand.text':'brief.zustand.textR'][b.zustand>=60?0:b.zustand>=25?1:2])+'</span>')+
  dl(t('brief.arbeit'),ESC(b.arbeit>.0005?t('brief.arbeit.gut',{n:pz(b.arbeit*100)}):b.arbeit<-.0005?t('brief.arbeit.schlecht',{n:pz(-b.arbeit*100)}):t('brief.arbeit.null')))+
  (b.mm?dl(t('brief.mm'),ESC(merkmale(b))):'')+
  dl(t('brief.traeger'),ESC(b.pid?_.wer(b)+(b.fest?', '+t('brief.fest'):''):t('brief.niemand')))+
  dl(t('brief.her'),ESC(herkunft(b)))+dl(t('brief.preis'),ESC(t('brief.gold',{g:_.zahl(b.listenpreis)})))+dl(t('brief.wert'),ESC(b.unver?t('nein.prize'):t('brief.wert.text',{g:_.zahl(b.schaetzung)})))+'</dl>';
 if(b.kind==='weapon'){h+='<h3>'+ESC(t('brief.stufe'))+(b.stufe?': '+ESC(T.stufen[b.stufe]):'')+'</h3>';if(!b.stufe)h+='<p class="leise">'+ESC(t('brief.stufe0'))+'</p>';
  if(b.naechste&&b.def!=='net'){var von=[0,5,10,20,40,100][b.stufe];h+='<p><span class="wk4balken lang"><i class="blut" style="width:'+Math.round(100*(b.kills-von)/(b.naechste.ab-von))+'%"></i></span><br>'+ESC(b.naechste.fehlt===1?t('brief.naechste1',{s:T.stufen[b.naechste.stufe]}):t('brief.naechste',{f:b.naechste.fehlt,s:T.stufen[b.naechste.stufe]}))+'</p>'}
  else if(b.stufe===5)h+='<p>'+ESC(t('brief.ganzoben'))+'</p>';var bo=boni(b);if(bo)h+='<p>'+ESC(t('brief.boni'))+': '+ESC(bo)+'</p>'}
 h+='<h3>'+ESC(t('brief.leben'))+'</h3>';
 if(!b.kaempfe&&!b.traeger.length&&!b.kills&&!b.vor)h+='<p class="leise">'+ESC(t('brief.leer'))+'</p>';
 else{h+='<p>'+ESC(tz('brief.kaempfe',b.kaempfe,{s:_.zahl(b.siege)})+(b.kind==='weapon'?' · '+tz('brief.kills',b.kills):'')+(b.vor?' '+t('brief.vor',{n:_.zahl(b.vor)}):''))+'</p>';
  if(b.traeger.length){h+='<h4>'+ESC(t('brief.traegerListe'))+'</h4><ul>'+b.traeger.slice().reverse().map(function(o){return '<li'+(o.dead?' class="tot"':'')+'>'+(o.dead?'<span aria-label="'+ESC(t('brief.tot'))+'">✝</span> ':'')+ESC(o.name)+' <span class="leise">'+ESC(t('brief.ab',{tag:o.day|0}))+'</span></li>'}).join('')+(b.story&&b.story.alt?'<li class="leise">'+ESC(t('brief.frueher',{n:b.story.alt}))+'</li>':'')+'</ul>'}
  var O=opfer(b);if(O.L.length||O.rest)h+='<h4>'+ESC(t('brief.opferListe'))+'</h4><ul>'+O.L.slice(0,8).map(function(o){return '<li>'+ESC(o)+'</li>'}).join('')+(b.kills&&(O.rest||O.L.length>8)?'<li class="leise">'+ESC(t('opfer.mehr',{n:_.zahl(O.rest+Math.max(0,O.L.length-8))}))+'</li>':'')+'</ul>'}
 var G=root.AT3GESCHICHTE,C=G&&b.story?G.chronik({id:b.id,def:b.def,kind:b.kind,src:b.src,maker:b.maker,ort:b.ort,von:b.von,story:b.story}):[];
 if(C.length){h+='<h3>'+ESC(t('brief.chronik'))+'</h3><div class="wk4chr">'+(GANZ?C:C.slice(-6)).map(function(z){return '<p>'+ESC(z)+'</p>'}).join('')+'</div>';if(!GANZ&&C.length>6)h+='<button class="knopf klein wk4breit" data-wk4="chronik">'+ESC(t('brief.rest',{n:C.length}))+'</button>'}
 var fort=b.pid&&b.weg,kn='';
 function k(a,text,aus,kl){return '<button class="knopf'+(kl?' '+kl:'')+'" data-wk4="'+a+'"'+(aus||WARTE?' disabled':'')+'>'+ESC(text)+'</button>'}
 if(!b.ruhe&&!(L.menue()&&root.AT3MANN.offen()))kn+=k('geben',t('tun.geben'),fort);      // GM8: aus Gear geöffnet steht das Gladiatormenü schon darunter
 if(b.pid&&root.AT3AUSRUESTEN)kn+=k('ablegen',t('puppe.ab'),fort);
 if(b.fest)kn+=k('lassen',t(b.pid?'tun.lassen':'tun.lassenFrei'));else if(b.pid&&!b.ruhe)kn+=k('halten',t('tun.halten'));
 kn+=b.ruhe?k('arbeit',t('tun.arbeit')):k('ruhe',t('tun.ruhe'),fort);if(!_.standAus&&!b.unver)kn+=k('verkauf',t(b.pid?'tun.verkaufAb':'tun.verkauf'),fort,'wk4rot');
 h+=(fort?'<p class="leise">'+ESC(t('unterwegs',{wer:_.wer(b)}))+'</p>':'')+'<div class="wk4tun">'+kn+'</div>';
 e.innerHTML=h;e.scrollTop=y;bild()}
function bild(){var c=B&&!GEBEN&&leib().querySelector('.wk4tuch canvas');if(c)_.malen(c,B,3,true)}
function geben(e){var T=_.tx(),b=B,y=e.scrollTop;_.titel(t('geben.titel'),_.name(b));var P=GEBEN.leute||[];if(!P.length){e.innerHTML='<p class="leise">'+ESC(t(GEBEN.holt?'laedt':'geben.leer'))+'</p>';return}
 e.innerHTML='<div class="wk4vit">'+P.map(function(p){var sub=p.er?t('geben.er'):p.weg?t('geben.weg'):p.hat?t('geben.hat',{was:_.name(p.hat),p:p.hat.power}):t(b.kind==='weapon'?'geben.hatNichts':'geben.hatNichtsR');
  return '<button class="wk4r" data-wk4="nimmer" data-id="'+p.pid+'"'+(p.weg||p.er||WARTE?' disabled':'')+'><b>'+ESC(p.name)+'</b><i>'+ESC(p.k!=null?t('geben.koennen',{k:p.k}):'')+'</i><span>'+ESC((T.rolle[p.rolle]||p.rolle)+' · '+sub)+'</span></button>'}).join('')+'</div>';e.scrollTop=y}

// ── Knöpfe ──
function tun(art,w,text){if(WARTE)return Promise.resolve();WARTE=true;leib().querySelectorAll('.wk4tun button,.wk4vit button').forEach(function(x){x.disabled=true});
 return _.tu(art,w).then(function(q){WARTE=false;_.melde(q.ok?text:t('nein.'+q.grund)||t('nein.zeit'));if(q.ok&&art==='standHin'){_.ab(B.id);_.zurueck();_.melde(text);return}if(q.ok)GEBEN=null;if(L.offen()&&L.lage().sicht==='brief')return hole()})}
function klick(a,k){if(!B||WARTE)return;var b=B;
 if(a==='chronik'){GANZ=true;zeichne()}
 else if(a==='geben'&&L.menue()){WARTE=true;_.frage({was:'leute',id:b.id}).then(function(r){WARTE=false;if(!L.offen()||L.lage().sicht!=='brief'||ID!==b.id)return;if(!r||!r.leute.length||!L.leute(b,r.leute))_.melde(t('geben.leer'))},function(){WARTE=false;_.melde(t('nein.zeit'))})}      // GM8: The Men, dann Gear
 else if(a==='geben'){GEBEN={holt:1};leib().scrollTop=0;zeichne();hole()}
 else if(a==='nimmer'){var p=GEBEN.leute.filter(function(x){return x.pid===+k.dataset.id})[0];if(p)tun('waffeGib',{id:b.id,pid:p.pid},t('ok.waffeGib',{wer:p.name}))}
 else if(a==='ablegen')tun('waffeNimm',{pid:b.pid,platz:_.platz(b),leer:1},t('ok.waffeNimm',{wer:_.wer(b)}));
 else if(a==='halten')tun('waffeFest',{id:b.id,pid:b.pid},t('ok.waffeFest'));
 else if(a==='lassen')tun('waffeFest',{id:b.id,pid:0},t('ok.waffeFest0'));
 else if(a==='ruhe')tun('waffeRuhe',{id:b.id,an:1},t('ok.waffeRuhe'));
 else if(a==='arbeit')tun('waffeRuhe',{id:b.id,an:0},t('ok.waffeRuhe0'));
 else if(a==='verkauf')_.frage({was:'brief',id:b.id}).then(function(n){if(!n||n.id!==ID)return;if(n.pid&&n.weg){_.melde(t('unterwegs',{wer:_.wer(n)}));return}      // frische Zahl vor dem Verkauf
  return _.fragen(_.warnung(n).concat(t('frage.verkauf',{g:_.zahl(n.schaetzung)})),t(n.pid?'frage.jaAb':'frage.jaVerkauf')).then(function(ja){if(ja)return tun('standHin',{ids:[n.id]},t('ok.standHin'))})})}
// Zurück aus „Who gets it?“ führt in den Brief
function zurueck(){if(!GEBEN)return false;GEBEN=null;zeichne();return true}
function stil(){if(D.getElementById('wk4bCss'))return;var c=D.createElement('style');c.id='wk4bCss';c.textContent=
 '#wk4 .wk4tuch{margin:6px 0;border:3px solid var(--rand);background:repeating-linear-gradient(90deg,rgba(0,0,0,.14) 0 2px,transparent 2px 22px),linear-gradient(#6a1d16,#4a100c)}#wk4 .wk4tuch canvas{display:block;width:100%;image-rendering:pixelated}#wk4 .wk4schild{text-align:center;font-style:italic;color:var(--tinte2)}'+
 '#wk4 dl{display:grid;grid-template-columns:auto 1fr;gap:5px 12px;margin:8px 0}#wk4 dt{color:var(--tinte2)}#wk4 dd{margin:0}#wk4 .wk4gross{font-size:28px;font-weight:normal;color:var(--blut);line-height:.8}#wk4 .wk4balken{display:inline-block;width:96px;height:12px;border:2px solid var(--rand);background:var(--papier2);vertical-align:middle}#wk4 .wk4balken.lang{width:calc(100% - 4px)}#wk4 .wk4balken i{display:block;height:100%;background:var(--gut)}#wk4 .wk4balken i.schlecht,#wk4 .wk4balken i.blut{background:var(--blut)}'+
 '#wk4 h4{font-weight:normal;margin:8px 0 2px;color:var(--tinte2)}#wk4 ul{list-style:none;margin:0;padding:0}#wk4 li{padding:2px 0}#wk4 li.tot{color:var(--tinte2)}#wk4 .wk4chr p{padding-left:10px;border-left:3px solid var(--papier2)}#wk4 .wk4tun{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:14px -2px 0;padding:8px 2px 2px;position:sticky;bottom:0;background:var(--papier);border-top:2px solid var(--rand)}#wk4 .wk4tun .knopf{min-height:48px;padding:6px 4px;line-height:1}#wk4 .wk4r:disabled{opacity:.55;cursor:default}';D.head.appendChild(c)}
root.AT3WAFFENBRIEF={oeffne:oeffne,frisch:frisch,bild:bild,klick:klick,zurueck:zurueck,zeige:function(id){return L.brief(id)},daten:function(){return B},geschichte:geschichte};
})(typeof self!=='undefined'?self:this);
