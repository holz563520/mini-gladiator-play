// WAS DIE DATEI TUT: Das Versteck der Wegelagerer als Fenster (AT3 Schritt WL8, WEGELAGERER_FAHRPLAN.md): self.AT3WEGVERSTECK. Bande mit Verletzungen, Träger unterwegs, Beute, Alarm mit
// laufender Restzeit, dazu Send it home, Move camp, Break camp und der Filter, wen die Bande meldet. Läuft ein Alarm für dieses Versteck, steht Move camp oben. Jeder gesperrte Knopf nennt den Grund.
// Öffnen: AT3WEGVERSTECK.zeige({kern, glad, karte, umzug}) → true, wenn es aufgeht (alles freiwillig, sonst aus AT3SPIEL); schliessen(); offen(). Gedacht für das Antippen des Verstecks (WL6, WL10).
//   umzug(q)  Straße wählen (WL6): true = übernommen, das Fenster ist dann schon zu. Ohne umzug wählt dieses Fenster selbst: Leiste unten, Straße auf der Karte antippen, bestätigen → wlUmzug.
// Nur Anzeige und Befehle (wlSchicken, wlUmzug, wlHeim, wlFuer). Gerechnet und entschieden wird im Weltkern (wegelager.js, wegalarm.js); modell() sagt vorher, was der Kern ablehnen würde (Test at3-wl8).
// Wiederverwendet: Verletzungen englisch aus sprache/koepfe-en.json, Waffennamen aus sprache/waffenbrief-en.json, Gesichter aus dem Kampfkern (KA.gesichter), Aufbau wie ludus/waffenliste.js.
// Kosten: geschlossen nichts. Offen viermal je Sekunde die Restzeiten als Text; neu gebaut wird nur bei at3:wegelager oder wenn sich die Leute ändern. Gesichter einmal je Mann und Zustand.
// Nichts im Spielstand. Notausschalter ?wl8=0 oder ?wl=0: Das Fenster geht nicht auf.
(function(root){
'use strict';
var D=root.document,NODE=typeof module!=='undefined'&&module.exports,AUS=!!(root.location&&/[?&]wl8?=0(?![0-9])/.test(root.location.search||''));
var WX=614400,STUNDE=500,JE_SEK=20,BITS=[1,2,4,8],HIN=1,FUND=3,KAMPF=4,ZIEHT=5,HEIMWEG=6;

// ══════ Rechnung (auch Node) ══════
function weit(x,y,u,v){var d=Math.abs(x-u)%WX;return Math.max(Math.min(d,WX-d),Math.abs(y-v))}
// Gilt der Alarm für dieses Versteck? Wie wegalarm.js bei(): dieselbe Straße oder unter nah Feldern. x, y ist beim Umzug schon der neue Ort
function trifft(R,a,nah){return R.st>0&&R.st<HEIMWEG&&(a.e===R.e||weit(R.x,R.y,a.tx,a.ty)<nah)}
function stoert(R){return R.st===KAMPF?'fight':R.st===HEIMWEG?'going_home':R.st===FUND&&R.fund&&R.fund.soldaten?'soldiers':''}
// Was gezeigt wird und welcher Knopf warum aus ist. o = {tick, nah, wartet}
function modell(R,o){var M={st:R&&R.st||0,alarm:null,weitere:0,fern:[],knoepfe:[],filter:[]};if(!R)return M;
 var nahe=[];(R.alarm||[]).forEach(function(a){(trifft(R,a,o.nah)?nahe:M.fern).push(a)});
 nahe.sort(function(a,b){return(a.st>3?a.st:0)-(b.st>3?b.st:0)||a.an-b.an});
 if(nahe.length){var a=nahe[0],bis=a.st>3?a.bis:a.an;M.alarm={nr:a.nr,st:a.st,n:a.n,truppe:a.truppe||'',bis:bis,rest:Math.max(0,bis-o.tick)};M.weitere=nahe.slice(1).filter(function(x){return x.st<4}).length}
 if(!M.st)return M;
 var w=o.wartet?'waiting':'',g=stoert(R),geht=R.st===HIN||R.st===ZIEHT?'moving':'';
 var send={id:'send',grund:w||g||geht||(R.ids.length<2?'last_man':'')},move={id:'move',grund:w||g||geht},home={id:'home',grund:w||g};
 M.knoepfe=M.alarm?[move,send,home]:[send,move,home];
 M.filter=BITS.map(function(b){var an=!!(R.fuer&b);return{bit:b,an:an,grund:w||(R.st===HEIMWEG?'going_home':an&&R.fuer===b?'last_filter':'')}});
 return M}
// So viel tragen n Leute von der Beute (Waren und Stücke je 1) bei „alles“, wie wegelager.js nehmen()
function tragen(v,n,o){var p=n*o.jeMann+Math.min(v.karren,v.ochsen.length)*o.jeKarren,m=Math.min(v.last,p);return{platz:p,mit:m,bleibt:v.last-m}}
function istLeer(v){return !v.last&&!v.gold&&!v.ochsen.length&&!v.karren}
// Vorschlag, wer geht: schwer Verletzte zuerst, dann die Schwächsten, so viele wie nötig, einer bleibt
function vorschlag(ids,per,v,o){var L=ids.slice().sort(function(a,b){var p=per[a]||{},q=per[b]||{};return(q.ruht|0)-(p.ruht|0)||(p.hp==null?100:p.hp)-(q.hp==null?100:q.hp)||a-b}),n=0,max=ids.length-1;
 if(max<1)return[];if(!istLeer(v)){n=1;while(n<max&&tragen(v,n,o).bleibt>0)n++}
 while(n<max&&(per[L[n]]||{}).ruht)n++;return L.slice(0,n)}
function zwei(n){return('0'+n).slice(-2)}
function uhrzeit(tk){var m=Math.floor(Math.max(0,tk)*60/STUNDE),h=Math.floor(m/60);return h>=24?Math.floor(h/24)+' d '+h%24+' h':h?h+' h '+zwei(m%60)+' min':m+' min'}
function echt(tk,tempo){if(!(tempo>0))return'';var s=Math.ceil(Math.max(0,tk)/(JE_SEK*tempo)),h=Math.floor(s/3600),m=Math.floor(s/60)%60;return(h?h+':'+zwei(m):m)+':'+zwei(s%60)}
// Verletzungen eines Gladiators (1.0-Daten) englisch, das Schlimmste zuerst. K = koepfe-en.json
function wunden(g,K){if(!g||!g.body||!K)return[];var L=[];
 for(var k in g.body){var p=g.body[k];if(!p||!K.teil[k]||!p.missing&&!(p.grade>=1&&p.injury))continue;var s=String(p.injury||''),b='';if(!p.missing)for(var x in K.wunde)if(s.indexOf(x)>=0&&x.length>b.length)b=x;
  L.push({r:p.missing?99:+p.grade||0,hp:+p.hp||0,t:K.teil[k]+', '+(p.missing?'severed':b?K.wunde[b]:'hurt')})}
 return L.sort(function(a,b){return b.r-a.r||a.hp-b.hp}).map(function(x){return x.t})}

var API={modell:modell,tragen:tragen,vorschlag:vorschlag,uhrzeit:uhrzeit,echt:echt,wunden:wunden,AUS:AUS,zeige:function(){return false},schliessen:function(){},offen:function(){return false}};
if(NODE){module.exports=API;return}
root.AT3WEGVERSTECK=API;if(AUS||!D)return;

// ══════ Fenster ══════
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var TX=null,KO=null,WN=null,Z={nah:1500,jeMann:15,jeKarren:120},LADEN=null;
var P=null,OPT={},R=null,OFFEN=false,SICHT='lager',WARTET=null,MELD='',MELDrot=false,MELDuhr=0,UHR=0,LEUTE='',FIG={},FIGk='',GES={},WAHL={},WAS='alles',FOKUS=null,LAUF=0,M=null;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function t(k,w){var s=TX&&TX[k]!=null?TX[k]:k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function zahl(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,',')}
function grund(g){return t(TX&&TX['g.'+g]!=null?'g.'+g:'g.no_answer')}
function json(f){return root.fetch(BASIS+f+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(f+' '+r.status);return r.json()})}
function laden(){if(LADEN)return LADEN;var ohne=function(e){if(root.console)console.warn('WL8:',e);return null};
 LADEN=Promise.all([json('sprache/wegversteck-en.json'),json('sprache/koepfe-en.json').catch(ohne),json('sprache/waffenbrief-en.json').catch(ohne),json('daten/wegelager.json').catch(ohne),json('daten/wegalarm.json').catch(ohne)]).then(function(r){
  TX=r[0];KO=r[1];WN=r[2]&&r[2].stueck||{};if(r[3]){Z.jeMann=r[3].jeMann;Z.jeKarren=r[3].jeKarren}if(r[4])Z.nah=r[4].nah;return true});
 LADEN.catch(function(){LADEN=null});return LADEN}
function spiel(){return root.AT3SPIEL||{}}
function kern(){return OPT.kern||(spiel().kern?spiel().kern():null)}
function karte(){return OPT.karte||(spiel().karte?spiel().karte():null)}
function per(){var G=OPT.glad||spiel().glad;return G&&G.per||{}}
function zustand(){var k=kern();return k&&k.zustand||{}}
function tick(){return zustand().tick||0}
function el(s){return P&&P.querySelector(s)}

function bauen(){if(P)return;stil();P=D.createElement('div');P.id='wlV';P.hidden=true;P.setAttribute('role','dialog');P.setAttribute('aria-modal','true');P.setAttribute('aria-labelledby','wlVt');
 P.innerHTML='<div class="blatt" tabindex="-1"><div class="kopfz"><button type="button" class="ic" data-v="zurueck">‹</button><div class="tit"><b id="wlVt"></b><span></span></div><button type="button" class="ic" data-v="zu">×</button></div><p class="meld" role="status" hidden></p><div class="leib"></div></div>';
 D.body.appendChild(P);P.addEventListener('click',klick);
 D.addEventListener('keydown',function(e){if(e.key!=='Escape')return;if(LEISTE){e.preventDefault();leisteZu(true)}else if(OFFEN){e.preventDefault();if(SICHT==='lager')zu();else gehe('lager')}});
 root.addEventListener('at3:wegelager',function(e){R=e.detail||null;angekommen();if(OFFEN)malen()})}
function melde(m,rot){MELD=m||'';MELDrot=!!rot;clearTimeout(MELDuhr);var e=el('.meld');if(!e)return;e.textContent=MELD;e.hidden=!MELD;e.classList.toggle('rot',MELDrot);if(MELD)MELDuhr=setTimeout(function(){melde('')},9000)}
function zeige(o){OPT=o||{};if(!kern()||!kern().wegelager)return false;bauen();leisteZu();if(!OFFEN){OFFEN=true;FOKUS=D.activeElement;P.hidden=false;D.documentElement.classList.add('wlVoffen');UHR=setInterval(ticken,250)}
 SICHT='lager';var nr=++LAUF;el('.leib').innerHTML='<p class="leise">'+esc(TX?t('laedt'):'…')+'</p>';el('.leib')._h='';
 laden().then(function(){el('[data-v=zu]').setAttribute('aria-label',t('zu'));el('[data-v=zurueck]').setAttribute('aria-label',t('zurueck'));return kern().wegelager()}).then(function(d){if(nr!==LAUF||!OFFEN)return;R=d;malen();el('.blatt').focus({preventScroll:true})})
  .catch(function(e){if(root.console)console.warn('WL8:',e);if(nr===LAUF&&OFFEN)el('.leib').innerHTML='<p>'+esc(TX?t('fehler'):'Nobody answers from the bushes.')+'</p>'});return true}
function zu(){if(!OFFEN)return;OFFEN=false;LAUF++;clearInterval(UHR);P.hidden=true;D.documentElement.classList.remove('wlVoffen');melde('');if(FOKUS&&FOKUS.isConnected&&FOKUS.focus)FOKUS.focus({preventScroll:true});FOKUS=null}
function gehe(s){SICHT=s;malen();var e=el('.leib');e.scrollTop=0}

// ── Befehle: Antwort ist die Meldung meld im nächsten at3:wegelager ──
function senden(art,w,ok,fertig){if(WARTET||!R)return;w.q=R.q;WARTET={art:art,n:R.n,tick:tick(),ok:ok,fertig:fertig,uhr:setTimeout(function(){antwort('no_answer')},6000)};kern().befehl(art,w);if(OFFEN)malen()}
function angekommen(){var W=WARTET,m=R&&R.meld;if(W&&m&&m.art===W.art&&R.n>W.n&&m.tick>=W.tick)antwort(m.ok?'':m.grund)}
function antwort(g){var W=WARTET;if(!W)return;WARTET=null;clearTimeout(W.uhr);if(!LEISTE)melde(g?grund(g):t(W.ok),!!g);if(W.fertig)W.fertig(g);if(OFFEN)malen()}

// ── Bausteine ──
function wieLang(bis){return'<span data-bis="'+bis+'">'+esc(uhrzeit(bis-tick()))+'</span>'}
function satz(k,bis){return esc(t(k)).replace('{z}',wieLang(bis))}
function knopf(b,sub,klasse){var a=b.grund?' disabled aria-describedby="wlVg-'+b.id+'"':'';
 return'<div class="tu"><button type="button" class="knopf'+(klasse?' '+klasse:'')+'" data-v="'+b.id+'"'+a+'>'+esc(t('k.'+b.id))+'<small>'+esc(sub)+'</small></button>'+(b.grund?'<p class="warum" id="wlVg-'+b.id+'">'+esc(grund(b.grund))+'</p>':'')+'</div>'}
function alarmHtml(){var a=M.alarm;if(!a)return'';var s=a.st>3?a.st:'';
 return'<section class="alarm'+(a.st>4?' ruhig':'')+'"><h3>'+esc(t('alarm.'+a.st))+'</h3><p class="rest"><span>'+esc(t('alarm.rest'+s))+'</span> <b data-alarm="'+a.bis+'"></b><i></i></p><p>'+esc(t('alarm.wer'+s,{n:a.n,truppe:t(TX['truppe.'+a.truppe]!=null?'truppe.'+a.truppe:'truppe.')}))+'</p>'+
  (M.weitere?'<p>'+esc(t(M.weitere===1?'alarm.weitere.1':'alarm.weitere',{n:M.weitere}))+'</p>':'')+'</section>'}
function mann(id,wahl){var p=per()[id],hp=p&&p.hp!=null?p.hp:100,w=wunden(FIG[id],KO),v=w.slice(0,2).join('; ')+(w.length>2?' '+t('band.mehr',{n:w.length-2}):''),an=!!WAHL[id];
 var lage=!p?t('band.weg'):(hp<100||p.ruht?t('band.hp',{n:hp}):t('band.gesund'))+(p.ruht?' · '+t('band.schwer'):'');
 var h='<canvas width="60" height="75" data-ges="'+id+'" aria-hidden="true"></canvas><span class="wer"><b>'+esc(p&&p.name||'#'+id)+'</b><em'+(p&&p.ruht?' class="schlecht"':'')+'>'+esc(lage)+'</em><span class="hp" aria-hidden="true"><i style="width:'+hp+'%"'+(hp<40?' class="tief"':'')+'></i></span>'+(v?'<em>'+esc(v.charAt(0).toUpperCase()+v.slice(1))+'</em>':'')+'</span>';
 return wahl?'<button type="button" class="mann" data-v="mann" data-id="'+id+'" aria-pressed="'+an+'">'+h+'<u aria-hidden="true">'+(an?'✓':'')+'</u></button>':'<div class="mann">'+h+'</div>'}
function traegerHtml(x){var n=x.ids.map(function(id){var p=per()[id];return p&&p.name||'#'+id}).join(', '),s=satz(x.st===2?'traeger.rueck':x.last?'traeger.hin':'traeger.leer',x.an).replace('{n}',zahl(x.last));return'<div class="traeger"><b>'+esc(n)+'</b><em>'+s+'</em></div>'}
function beuteHtml(v){var L=[],S={};if(istLeer(v))return'<p class="leise">'+esc(t('beute.leer'))+'</p>';
 v.waren.slice().sort(function(a,b){return b[3]-a[3]}).forEach(function(e){L.push([zahl(e[2])+' × '+(e[1]||e[0]),e[3]>0?t('beute.wert',{w:zahl(e[3])}):''])});
 if(v.gold)L.unshift([t('beute.gold'),zahl(v.gold)]);
 v.stuecke.forEach(function(s){var n=s.story&&s.story.name?'“'+s.story.name+'”':WN&&WN[s.def]||s.def;S[n]=(S[n]|0)+1});Object.keys(S).forEach(function(n){L.push([S[n]+' × '+n,''])});
 if(v.ochsen.length)L.push([zahl(v.ochsen.length)+' × '+t(v.ochsen.length>1?'beute.ochse.n':'beute.ochse'),v.ochsen.map(function(o){return o.name}).filter(function(n,i,A){return n&&A.indexOf(n)===i}).join(', ')]);
 if(v.karren)L.push([zahl(v.karren)+' × '+t(v.karren>1?'beute.karren.n':'beute.karren'),'']);
 return'<ul class="liste">'+L.map(function(e){return'<li><span>'+esc(e[0])+'</span><em>'+esc(e[1])+'</em></li>'}).join('')+'</ul>'+(v.last?'<p class="leise">'+esc(t('beute.last',{n:zahl(v.last),p:zahl(v.platz)}))+(v.karren&&v.ochsen.length?' '+esc(t('beute.geschirr',{n:Z.jeKarren})):'')+'</p>':'')}
// WL9: was zuletzt daheim eingeräumt wurde (Eintrag stored im Protokoll)
function daheimHtml(){var e=(R&&R.log||[]).filter(function(x){return x.was==='stored'}).pop(),L=[],P=function(k,n,w){if(n)L.push(t('daheim.'+k,Object.assign({n:zahl(n)},w)))};if(!e)return'';
 P('waren',e.waren,{w:zahl(e.wert)});P('stuecke',e.stuecke);P('gold',e.gold);P('karren',e.karren);P('stall',e.stall);P('beast',e.beast);P('rabies',e.rabies,{g:zahl(e.erloes)});return L.length?'<section><h3>'+esc(t('daheim'))+'</h3><ul class="liste">'+L.map(function(s){return'<li><span>'+esc(s)+'</span></li>'}).join('')+'</ul></section>':''}
function depotHtml(){var d=R&&R.depot;if(!d)return daheimHtml();var n=d.waren.reduce(function(s,e){return s+e[2]},0)+d.stuecke.length;return'<section><h3>'+esc(t('depot'))+'</h3><p>'+esc(t('depot.satz',{n:zahl(n),g:zahl(d.gold),o:d.ochsen.length,k:d.karren}))+'</p></section>'+daheimHtml()}
function traegerAlle(){return R&&R.traeger&&R.traeger.length?R.traeger.map(traegerHtml).join(''):''}

// ── Sichten ──
function lagerHtml(){var s=R.st===FUND&&R.fund&&R.fund.soldaten?'3s':R.st,v=R.versteck,sub={send:t(istLeer(v)?'k.send.leer':'k.send.sub'),move:t(M.alarm?'k.move.alarm':'k.move.sub'),home:t('k.home.sub')},f=M.filter.filter(function(x){return x.grund}),sz='<p class="satz">'+satz('satz.'+s,R.an)+'</p>';      // bei Alarm unter den Knöpfen: Move camp so weit oben wie möglich
 var a='<div class="spalte">'+alarmHtml()+(M.alarm?'':sz)+(M.fern.length?'<p class="leise">'+esc(t(M.fern.length===1?'fern.1':'fern',{n:M.fern.length}))+'</p>':'')+'<div class="tun">'+M.knoepfe.map(function(b,i){return knopf(b,sub[b.id],b.id==='move'&&M.alarm&&i===0?'rot':'')}).join('')+'</div>'+(M.alarm?sz:'')+
  '<section><h3>'+esc(t('filter'))+'</h3><p class="leise">'+esc(t('filter.satz'))+'</p><div class="filter">'+M.filter.map(function(x){return'<button type="button" class="knopf klein" data-v="filter" data-bit="'+x.bit+'" aria-pressed="'+x.an+'"'+(x.grund?' disabled aria-describedby="wlVg-f"':'')+'>'+(x.an?'✓ ':'')+esc(t('f.'+x.bit))+'</button>'}).join('')+'</div>'+
  (f.length?'<p class="warum" id="wlVg-f">'+esc(f.length===1?t('f.'+f[0].bit)+': '+grund(f[0].grund):grund(f[0].grund))+'</p>':'')+'</section></div>';
 return a+'<div class="spalte"><section><h3>'+esc(t('band'))+'<small>'+esc(t(R.st===HIN||R.st>=ZIEHT?'band.weg.zahl':'band.zahl',{n:R.ids.length}))+'</small></h3>'+R.ids.map(function(id){return mann(id)}).join('')+traegerAlle()+'</section><section><h3>'+esc(t('beute'))+'</h3>'+beuteHtml(v)+'</section>'+depotHtml()+'</div>'}
function keineHtml(){var l=R&&R.letzt,h='<div class="spalte"><p class="satz">'+esc(t('keine.satz'))+'</p>';
 if(l){h+='<p>'+esc(t(l.kaempfe===1?'letzt.1':l.kaempfe?'letzt':'letzt.0',{k:l.kaempfe,s:l.siege}))+'</p>';if(l.tote&&l.tote.length)h+='<p class="schlecht">'+esc(t('letzt.tote',{namen:l.tote.join(', ')}))+'</p>';if(l.grund==='dead'||l.grund==='ran')h+='<p>'+esc(t('letzt.'+l.grund))+'</p>'}
 return h+traegerAlle()+depotHtml()+'</div>'}
function gewaehlt(){return R.ids.filter(function(id){return WAHL[id]})}
function sendenHtml(){var v=R.versteck,W=gewaehlt(),b=M.knoepfe.filter(function(x){return x.id==='send'})[0],g=b.grund||(!W.length?'nobody_picked':W.length>=R.ids.length?'last_man':''),T=tragen(v,W.length,Z),leer=istLeer(v),alles=WAS==='alles'&&!leer;
 var s=!W.length?'':!alles?t('s.leer'):!v.last?t('s.nurlebend'):T.bleibt?t('s.traegt',{m:zahl(T.mit),l:zahl(v.last),r:zahl(T.bleibt)}):t('s.allespasst',{l:zahl(v.last)});
 return'<div class="spalte">'+alarmHtml()+'<section><h3>'+esc(t('s.wer'))+'</h3><p class="leise">'+esc(t('s.satz'))+'</p>'+R.ids.map(function(id){return mann(id,true)}).join('')+'</section></div><div class="spalte unten">'+
  (leer?'':'<section><h3>'+esc(t('s.was'))+'</h3><div class="filter">'+[['alles','s.alles'],['nichts','s.nichts']].map(function(x){return'<button type="button" class="knopf klein" data-v="was" data-id="'+x[0]+'" aria-pressed="'+(WAS===x[0])+'">'+(WAS===x[0]?'✓ ':'')+esc(t(x[1]))+'</button>'}).join('')+'</div></section>')+
  '<p class="satz">'+esc(s)+'</p><div class="tu"><button type="button" class="knopf breit" data-v="los"'+(g?' disabled aria-describedby="wlVg-los"':'')+'>'+esc(W.length?t('s.los',{n:W.length}):t('s.los0'))+'</button>'+(g?'<p class="warum" id="wlVg-los">'+esc(grund(g))+'</p>':'')+'</div></div>'}
function heimHtml(){var b=M.knoepfe.filter(function(x){return x.id==='home'})[0];return'<div class="spalte">'+alarmHtml()+'<p class="satz">'+esc(t('h.satz'))+'</p>'+(R.traeger.length?'<p>'+esc(t('h.traeger'))+'</p>':'')+
 '<div class="tun"><div class="tu"><button type="button" class="knopf rot" data-v="heimja"'+(b.grund?' disabled aria-describedby="wlVg-heim"':'')+'>'+esc(t('h.ja'))+'</button>'+(b.grund?'<p class="warum" id="wlVg-heim">'+esc(grund(b.grund))+'</p>':'')+'</div><div class="tu"><button type="button" class="knopf" data-v="zurueck">'+esc(t('h.nein'))+'</button></div></div></div>'}
function malen(){if(!OFFEN||!TX)return;M=modell(R,{tick:tick(),nah:Z.nah,wartet:!!WARTET});if(!M.st)SICHT='lager';figuren();LEUTE=leuteKey();
 var h=!M.st?keineHtml():SICHT==='send'?sendenHtml():SICHT==='home'?heimHtml():lagerHtml(),e=el('.leib'),s=R&&R.st===FUND&&R.fund&&R.fund.soldaten?'3s':M.st;
 el('.tit b').textContent=t(SICHT==='send'?'s.titel':SICHT==='home'?'h.titel':'titel');el('.tit span').textContent=t(M.st?'st.'+s:'keine');el('.kopfz [data-v=zurueck]').style.visibility=SICHT==='lager'?'hidden':'';
 if(e._h!==h){var y=e.scrollTop,sp=[].map.call(e.querySelectorAll('.spalte'),function(x){return x.scrollTop}),f=D.activeElement,fk=f&&e.contains(f)?[f.dataset.v,f.dataset.id||f.dataset.bit||'']:null;e._h=h;e.innerHTML=h;e.scrollTop=y;
  [].forEach.call(e.querySelectorAll('.spalte'),function(x,i){x.scrollTop=sp[i]||0});if(fk)[].some.call(e.querySelectorAll('[data-v="'+fk[0]+'"]'),function(x){if((x.dataset.id||x.dataset.bit||'')!==fk[1])return false;x.focus({preventScroll:true});return true})}
 ticken();gesichter()}
// Restzeiten, viermal je Sekunde, nur Text; neue Leute oder Gesundheit → neu bauen
function ticken(){if(!OFFEN||!M)return;var T=tick(),z=zustand().tempo;if(leuteKey()!==LEUTE){malen();return}
 [].forEach.call(P.querySelectorAll('[data-bis]'),function(e){var s=uhrzeit(e.dataset.bis-T);if(e.textContent!==s)e.textContent=s});
 var a=el('[data-alarm]');if(a){var r=a.dataset.alarm-T,x=r>0?uhrzeit(r):t('alarm.gleich'),y=r>0?z>0?t('alarm.echt',{z:echt(r,z)}):t('alarm.steht'):'';if(a.textContent!==x)a.textContent=x;if(a.nextSibling.textContent!==y)a.nextSibling.textContent=y}}
function leuteKey(){var A=per();return R&&R.ids?R.ids.map(function(id){var p=A[id];return p?id+':'+(p.gv|0)+':'+p.hp+':'+(p.ruht|0):id+'-'}).join():''}

// ── Leute: volle 1.0-Daten für Verletzungen und Gesicht, nur bei Änderung ──
function figuren(){var k=leuteKey(),K=kern();if(!k||k===FIGk||!K.glaDaten)return;FIGk=k;K.glaDaten({figur:R.ids.slice()}).then(function(L){if(!L||FIGk!==k)return;FIG={};L.forEach(function(x){FIG[x.pid]=x.g;x.g._k=x.pid+':'+x.gv});malen()},function(){FIGk=''})}
var GESlauf=false;
function gesichter(){if(!OFFEN)return;var C=[].slice.call(P.querySelectorAll('canvas[data-ges]')),fehlt=[];
 C.forEach(function(c){var g=FIG[c.dataset.ges],b=g&&GES[g._k];if(!g)return;if(b===undefined){if(fehlt.indexOf(g)<0)fehlt.push(g)}else if(b&&!c._da){c._da=1;var x=c.getContext('2d'),f=Math.max(c.width/b.width,c.height/b.height),w=b.width*f,h=b.height*f;x.imageSmoothingEnabled=true;x.drawImage(b,(c.width-w)/2,0,w,h)}});
 if(!fehlt.length||GESlauf||!spiel().lf)return;GESlauf=true;var L=fehlt.slice(0,4);
 spiel().lf.anschluss().then(function(KA){return KA.gesichter({gs:L.map(function(g){return Object.assign({},g,{ganz:true})})},BASIS,V)}).then(function(r){L.forEach(function(g,i){GES[g._k]=r&&r.bilder&&r.bilder[i]||null})},function(e){if(root.console)console.warn('WL8 faces:',e);L.forEach(function(g){GES[g._k]=null})})
  .then(function(){GESlauf=false;var K=Object.keys(GES);if(K.length>40)K.slice(0,K.length-40).forEach(function(k){if(GES[k]&&GES[k].close)GES[k].close();delete GES[k]});gesichter()})}

// ── Antippen ──
function klick(e){if(e.target===P){zu();return}var b=e.target.closest?e.target.closest('[data-v]'):null;if(!b||b.disabled)return;var a=b.dataset.v;
 if(a==='zu')zu();else if(a==='zurueck')gehe('lager');
 else if(a==='send'){WAHL={};WAS='alles';vorschlag(R.ids,per(),R.versteck,Z).forEach(function(id){WAHL[id]=1});gehe('send')}
 else if(a==='home')gehe('home');else if(a==='move')umziehen();
 else if(a==='mann'){if(WAHL[b.dataset.id])delete WAHL[b.dataset.id];else WAHL[b.dataset.id]=1;malen()}
 else if(a==='was'){WAS=b.dataset.id;malen()}
 else if(a==='los')senden('wlSchicken',{ids:gewaehlt(),was:WAS==='alles'?'alles':{}},'ok.send',function(g){if(!g)gehe('lager')});
 else if(a==='heimja')senden('wlHeim',{},'ok.home',function(g){if(!g)gehe('lager')});
 else if(a==='filter')senden('wlFuer',{fuer:R.fuer^+b.dataset.bit},'ok.filter')}

// ══════ Move camp: Straße antippen ══════
var LEISTE=null,ZIEL=null,TIPP=null,WEITE=5;      // WEITE: Zoomstufe zum Wählen (weit genug für die nächste Straße, 1 Bildpunkt = 1 Feld); so weit draußen trifft ein Finger noch
// Stelle unter dem Finger: nah mit Höhe (karte punktBei), in den Fernstufen bis WEITE flach wie weltkarte.js weltBei; noch weiter draußen null
function stelle(cx,cy){var K=karte(),p=K.punktBei(cx,cy),c=K.kamera(),cv=D.getElementById('weltCv');if(p||c.globus||c.lod>WEITE||!cv)return p;
 var r=cv.getBoundingClientRect(),f=cv.width/(r.width||1),Q=1<<c.lod,PX=(c.x-c.y)*32+((cx-r.left)*f-cv.width/2)*Q,PY=(c.x+c.y)*16+((cy-r.top)*f-cv.height/2)*Q;return{x:(PX/32+PY/16)/2,y:(PY/16-PX/32)/2}}
function umziehen(){var f=OPT.umzug,o=OPT;zu();if(f){try{if(f(R.q)!==false)return}catch(e){if(root.console)console.warn('WL8 move:',e)}}leisteAuf(o)}
function leisteAuf(){var K=karte();if(!K||!K.punktBei){zeige(OPT);return}
 if(root.AT3VB&&root.AT3VB.an)root.AT3VB.zeige('welt');else{var w=D.getElementById('welt');if(w&&w.scrollIntoView)w.scrollIntoView({block:'start'})}
 for(var i=0;i<24;i++){var c=K.kamera();if(!c.globus&&c.lod===WEITE)break;K.zoom(c.globus||c.lod>WEITE?-1:1)}K.zeigeAuf(R.x,R.y);
 LEISTE=D.createElement('div');LEISTE.id='wlVb';LEISTE.setAttribute('role','dialog');LEISTE.innerHTML='<div class="papier"><p role="status"></p><p class="uhrz"></p><div><button type="button" class="knopf rot" data-b="ja" hidden>'+esc(t('m.ja'))+'</button><button type="button" class="knopf" data-b="nein">'+esc(t('m.nein'))+'</button></div></div>';D.body.appendChild(LEISTE);
 LEISTE.addEventListener('click',function(e){var b=e.target.closest('[data-b]');if(!b||b.disabled)return;if(b.dataset.b==='nein')leisteZu(true);else if(ZIEL)losziehen()});
 sagen(t('m.satz'));D.addEventListener('pointerdown',runter,true);D.addEventListener('pointerup',rauf,true);D.addEventListener('pointermove',bewegt,true);D.addEventListener('pointercancel',abgebrochen,true);LEISTE._uhr=setInterval(leisteUhr,250);leisteUhr()}
function leisteUhr(){if(!LEISTE||!R)return;var m=modell(R,{tick:tick(),nah:Z.nah}),a=m.alarm&&m.alarm.st<4?m.alarm:null,e=LEISTE.querySelector('.uhrz'),z=zustand().tempo,s=a?t('alarm.'+a.st)+'. '+t('alarm.rest')+' '+(a.rest?uhrzeit(a.rest)+(z>0?', '+t('alarm.echt',{z:echt(a.rest,z)}):''):t('alarm.gleich')):'';if(e.textContent!==s)e.textContent=s;
 var g=WARTET?'':m.knoepfe.filter(function(x){return x.id==='move'})[0];g=g&&g.grund;if(!m.st){leisteZu(true);return}if(g){leisteZu(true);melde(grund(g),true)}}
function sagen(s,rot){var p=LEISTE&&LEISTE.querySelector('p');if(p){p.textContent=s;p.className=rot?'warum':''}}
function ziel(p,cx,cy){ZIEL=p;var k=D.getElementById('wlVk');if(k)k.remove();if(LEISTE)LEISTE.querySelector('[data-b=ja]').hidden=!p;if(!p)return;k=D.createElement('div');k.id='wlVk';k.style.left=cx+'px';k.style.top=cy+'px';D.body.appendChild(k)}
function aufKarte(e){return e.target&&e.target.id==='weltCv'}
var FINGER=0;
function runter(e){if(!aufKarte(e))return;FINGER++;TIPP=FINGER===1?{id:e.pointerId,x:e.clientX,y:e.clientY}:null}
function bewegt(e){if(!FINGER)return;if(TIPP&&Math.abs(e.clientX-TIPP.x)+Math.abs(e.clientY-TIPP.y)>=8)TIPP=null;if(!TIPP&&ZIEL&&!WARTET){ziel(null);sagen(t('m.satz'))}}
// Ein Tipp gehört dieser Wahl: Die Karte bekommt statt des Loslassens einen Abbruch und öffnet keine Auskunft. Schieben und Kneifen bleiben bei der Karte
function rauf(e){if(!aufKarte(e))return;FINGER=Math.max(0,FINGER-1);var T=TIPP;TIPP=null;if(!T||T.id!==e.pointerId)return;e.stopImmediatePropagation();e.target.dispatchEvent(new root.PointerEvent('pointercancel',{pointerId:e.pointerId,pointerType:e.pointerType,clientX:e.clientX,clientY:e.clientY}));
 if(WARTET)return;var p=stelle(e.clientX,e.clientY);if(!p){ziel(null);sagen(grund('too_far'),true);return}ziel({x:((Math.round(p.x)%WX)+WX)%WX,y:Math.max(0,Math.round(p.y))},e.clientX,e.clientY);sagen(t('m.sicher'))}
// Der Browser selbst bricht ab (nicht unser Ersatz aus rauf): Finger ist weg
function abgebrochen(e){if(e.isTrusted&&aufKarte(e)){FINGER=Math.max(0,FINGER-1);TIPP=null}}
function losziehen(){var z=ZIEL;sagen(t('m.sendet'));LEISTE.querySelector('[data-b=ja]').disabled=true;senden('wlUmzug',{x:z.x,y:z.y},'ok.move',function(g){if(!LEISTE)return;LEISTE.querySelector('[data-b=ja]').disabled=false;ziel(null);if(g){sagen(grund(g),true);return}leisteZu(true);melde(t('ok.move'))})}
function leisteZu(auf){if(!LEISTE)return;clearInterval(LEISTE._uhr);ziel(null);LEISTE.remove();LEISTE=null;TIPP=null;FINGER=0;D.removeEventListener('pointerdown',runter,true);D.removeEventListener('pointerup',rauf,true);D.removeEventListener('pointermove',bewegt,true);D.removeEventListener('pointercancel',abgebrochen,true);if(auf)zeige(OPT)}

function stil(){if(D.getElementById('wlVstil'))return;var c=D.createElement('style');c.id='wlVstil';c.textContent=
 'html.wlVoffen{overflow:hidden}#wlV{position:fixed;inset:0;z-index:55;background:rgba(14,12,11,.82);display:flex;justify-content:center;color:var(--tinte);font-size:20px;line-height:1.15}#wlV[hidden],#wlV [hidden],#wlVb [hidden]{display:none!important}#wlV *,#wlVb *{box-sizing:border-box}'+
 '#wlV .blatt{outline:0;display:flex;flex-direction:column;width:100%;max-width:640px;height:100%;background:var(--papier);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px var(--papier2);padding:max(6px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left))}'+
 '#wlV button{font-family:inherit;touch-action:manipulation}#wlV p{margin:6px 0}#wlV .kopfz{display:flex;align-items:center;gap:4px;border-bottom:2px solid var(--rand);flex:none}#wlV .ic{font-size:34px;line-height:1;width:48px;height:48px;background:none;border:0;color:var(--tinte);cursor:pointer;flex:none}'+
 '#wlV .tit{flex:1;min-width:0;text-align:center}#wlV .tit b{display:block;font-weight:normal;font-size:26px;color:var(--blut)}#wlV .tit span{display:block;font-size:18px;color:var(--tinte2)}#wlV .meld{flex:none;background:var(--knopf-an);border:2px solid var(--rand);padding:6px 8px}#wlV .meld.rot{border-color:var(--blut);color:var(--blut)}'+
 '#wlV .leib{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain}#wlV h3{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-weight:normal;font-size:22px;color:var(--blut);margin:14px 0 4px;border-bottom:1px dotted var(--rand)}#wlV h3 small{font-size:18px;color:var(--tinte2)}'+
 '#wlV .alarm{margin-top:8px;padding:8px 10px;background:var(--blut);color:#f6ecd0}#wlV .alarm.ruhig{background:var(--papier2);color:var(--tinte)}#wlV .alarm h3{margin:0;border:0;color:inherit;font-size:24px}#wlV .alarm p{margin:4px 0 0}#wlV .rest b{font-weight:normal;font-size:30px;white-space:nowrap}#wlV .rest i{font-style:normal;display:block}'+
 '#wlV .tun{display:grid;gap:8px;margin-top:8px}#wlV .tu .knopf{width:100%;min-height:56px;text-align:left;font-size:22px;line-height:1.1}#wlV .tu small{display:block;font-size:17px;margin-top:2px}#wlV .tu .breit{text-align:center}#wlV .rot,#wlVb .rot{background:var(--blut);color:#f6ecd0}'+
 '#wlV .warum,#wlVb .warum{color:var(--blut);margin:4px 2px 0;font-size:18px}#wlV .filter{display:grid;grid-template-columns:1fr 1fr;gap:6px}#wlV .filter .knopf{min-height:48px;padding:6px 4px;font-size:19px}#wlV .filter [aria-pressed=true]{background:var(--knopf-an);box-shadow:inset 3px 3px 0 var(--tinte2)}'+
 '#wlV .mann{display:flex;align-items:center;gap:10px;width:100%;padding:5px 4px;border:0;border-bottom:1px dotted var(--rand);background:none;color:inherit;font-size:20px;line-height:1.1;text-align:left}#wlV button.mann{cursor:pointer}#wlV .mann[aria-pressed=true]{background:var(--knopf-an)}#wlV .mann canvas{width:48px;height:60px;flex:none;background:var(--papier2);border:2px solid var(--rand)}'+
 '#wlV .wer{flex:1;min-width:0}#wlV .wer>*{display:block}#wlV .wer b,#wlV .traeger b{font-weight:normal;font-size:21px;overflow-wrap:anywhere}#wlV em{font-style:normal;font-size:18px;color:var(--tinte2)}#wlV em.schlecht,#wlV .schlecht{color:var(--blut)}#wlV .hp{height:6px;margin:3px 0;background:var(--papier2);border:1px solid var(--rand)}#wlV .hp i{display:block;height:100%;background:var(--gut)}#wlV .hp i.tief{background:var(--blut)}'+
 '#wlV .mann u{flex:none;width:32px;height:32px;border:2px solid var(--rand);background:var(--papier);text-decoration:none;text-align:center;font-size:24px;line-height:28px}#wlV .traeger{padding:8px 4px;border-bottom:1px dotted var(--rand)}#wlV .traeger>*{display:block}'+
 '#wlV .liste{list-style:none;margin:0;padding:0}#wlV .liste li{display:flex;justify-content:space-between;gap:10px;padding:4px 2px;border-bottom:1px dotted var(--papier2)}#wlV .liste em{text-align:right}'+
 '#wlVb{position:fixed;left:0;right:0;bottom:0;z-index:54;display:flex;justify-content:center;padding:0 6px max(6px,env(safe-area-inset-bottom));pointer-events:none;color:var(--tinte);font-size:20px}#wlVb .papier{pointer-events:auto;width:min(520px,100%)}#wlVb p{margin:0 0 6px}#wlVb .uhrz:empty{display:none}#wlVb .uhrz{color:var(--blut)}#wlVb .papier>div{display:flex;gap:8px}#wlVb .knopf{flex:1}'+
 '#wlVk{position:fixed;z-index:53;width:28px;height:28px;margin:-14px 0 0 -14px;border:4px solid var(--blut);box-shadow:0 0 0 2px #f6ecd0,inset 0 0 0 2px #f6ecd0;pointer-events:none}'+
 '@media (orientation:landscape) and (min-width:560px){#wlV .blatt{max-width:1000px}#wlV .leib{display:grid;grid-template-columns:1fr 1fr;gap:14px;overflow:hidden}#wlV .leib>.spalte{min-height:0;overflow-y:auto;overscroll-behavior:contain;padding-right:4px}#wlV .leib>.spalte:only-child{grid-column:1/3}#wlV section:first-child>h3{margin-top:6px}}'+
 '@media (orientation:landscape) and (max-height:480px){#wlV .tit{display:flex;justify-content:center;align-items:baseline;gap:12px}#wlV .ic{height:44px}#wlV .rest i{display:inline;margin-left:8px}#wlV .alarm{margin-top:6px;padding:6px 10px}}';
 D.head.appendChild(c)}

API.zeige=zeige;API.schliessen=function(){leisteZu();zu()};API.offen=function(){return OFFEN||!!LEISTE};
API.stelle=stelle;API.lage=function(){return{sicht:LEISTE?'umzug':OFFEN?SICHT:'',modell:M,meld:MELD,wartet:!!WARTET,ziel:ZIEL}};
})(typeof self!=='undefined'?self:this);
