// WAS DIE DATEI TUT: Laden des Schmieds (WAFFEN_FAHRPLAN.md, Schritt WS5): self.L4SCHMIEDLADEN. Antippen der Forge (tippen.js) oder „Show me your steel“ auf Groms Karte öffnet ein Blatt über
// dem ganzen Bildschirm: Groms sprechende Großaufnahme, Waffen und Rüstung nach Sorten zum Aufklappen (Vorbild 1.0 forge-ui.js shop), je Stück Arbeitsqualität als Wort, Schaden oder Schutz,
// Power, Vergleich mit dem stärksten getragenen Stück derselben Sorte, Buy und Not that one; dazu die Werkbank mit Repair und Refine.
// WS9a: Grom schmiedet von selbst, zu kaufen gibt es nichts mehr. Statt Weapons und Armour zeigt das Blatt Fresh from the anvil (Material von heute, Schalter fürs Feuer, die Stücke der letzten
// zehn Tage mit Vergleich, Material und To the stall) und Recipes; die Werkbank nennt keine Preise mehr. Entscheidet die Meldung des Weltkerns (Feld ws9); mit ?ws9=0 der Laden wie nach WS5.
// WS9b: Reiter Helpers: bis zu drei eigene Gladiatoren zuteilen (To the forge) und zurückholen (Send him back), Befehl schmiedHelfer; was es kostet, steht über der Auswahl. ?ws9b=0: ohne diesen Reiter.
// Gerechnet wird im Weltkern (schmied.js: schmiedDaten, Befehle schmiedKauf, schmiedNein, schmiedRep, schmiedVerfeinern; waffenkammer.js: glaDaten kammer), hier nur gezeigt.
// Wiederverwendet: Großaufnahme (nahaufnahme.js, Originalfigur Grom aus dist/grom.js), Waffenbilder (waffenliste.js _.malen), Namen aus waffenbrief-en.json. Zahlen aus 1.0 data.js itemStats,
// itemPrice, repairCost und forge.js refineCost als Abschrift in R (waffen.js ist im Hauptkern nicht geladen), verglichen in tests/at3-ws5.cjs.
// Leistung: geschlossen nichts. Offen steht das Spielfeld still (L4.ruhe); gebaut wird nur die aufgeklappte Sorte, die Werkbank zeigt je 20 Zeilen und fragt eine Seite nach der anderen.
// Nichts im Spielstand. Notausschalter ?ws5=0 (auch ?ws2=0, ?ws=0): Forge und Groms Karte wie vorher. Texte sprache/schmied-en.json.
(function(root){
'use strict';
// ── Reine Rechnung (auch in Node) ──
var DEF={weapon:{dagger:[13],short:[16],gladius:[18],long:[20],axe:[24],doubleaxe:[33],club:[23],mace:[28],hammer:[39],spear:[18],trident:[20],halberd:[30],greatsword:[32],javelin:[25],throwaxe:[23],net:[0],bow:[19],crossbow:[40]},
 shield:{buckler:[8,1.5],smallshield:[12,2.5],roundshield:[18,4],scutum:[26,7],tower:[33,11]},
 armor:{helm:[10,2.5],chestplate:[15,7],leftarm:[9,2],rightarm:[9,2],leftleg:[11,3],rightleg:[11,3],leftshoulder:[10,1.5],rightshoulder:[10,1.5],belt:[5,1]}};
var GEAR=[35,100,300,900,3000,12000,60000],GUETE=[780,1000,1320,1741,2297,3031,4000],STOFF={leather:.65,medium:.82},SEITEN={leftarm:'arms',rightarm:'arms',leftleg:'legs',rightleg:'legs',leftshoulder:'shoulders',rightshoulder:'shoulders'};
var WAFFEN=['dagger','short','gladius','long','greatsword','axe','doubleaxe','throwaxe','club','mace','hammer','spear','trident','halberd','javelin','net'],RUEST=['buckler','smallshield','roundshield','scutum','tower','helm','chestplate','arms','legs','shoulders','belt'];
function regal(def){return SEITEN[def]||def}
// Power wie waffenkammer.js power(): „Simple“ ohne Auf- und Abschlag = 100, Zustand zählt erst unter 60 %
function power(s){var v=s.zustand==null?1:s.zustand/100;return Math.round(GUETE[s.q]*(1+(s.forgeQuality||0)+(s.fein?.1:0))*(1+(s.sharp||0)*.005)*(v>=.6?1:.55+.45*v)/10)}
// 1.0 itemStats eines neuen Stücks: Schaden, bei Schild und Rüstung Schutz (Leder und Beschlagenes schützen weniger)
function wirkung(s){return DEF[s.kind][s.def][0]*(s.q===0?.78:Math.pow(4,(s.q-1)/5))*(1+(s.forgeQuality||0))*(s.kind==='armor'&&STOFF[s.material]||1)}
function listenpreis(s){var d=DEF[s.kind][s.def];return Math.round(GEAR[s.q]*(s.kind==='weapon'?d[0]/16*.8+.2:s.kind==='armor'?d[1]/9+.3:d[1]/10+.55))}
// Die Kammer nennt den Zustand nur in ganzen Prozent, darum „about“: der Schmied rechnet auf das Goldstück genau
function repPreis(s){return Math.max(s.zustand<100?1:0,Math.ceil((100+s.q*10)*(100-s.zustand)/100*(.3+s.q*.6)*.25))}
function verfPreis(s){return Math.round(30+listenpreis(s)*.04)}
// Was der Marktstand dafür etwa bringt (waffenstand.js schaetzung, 45 %)
function standPreis(s){return Math.max(1,Math.floor(listenpreis(s)*(s.zustand==null?100:s.zustand)/100*(1+(s.forgeQuality||0))*.45))}
// Arbeitsqualität als Wort, Grenzen wie 1.0 buildGrade (.94, .98, 1.02, 1.06)
function wort(f){var p=Math.round((f||0)*100);return p<-6?0:p<-2?1:p<=2?2:p<=6?3:4}
// Schon verfeinert? Der Waffenbrief sagt es nicht, aber seine Power liegt dann um 10 Punkte Arbeitsqualität höher
function fein(b){var o={q:b.q,forgeQuality:b.arbeit,sharp:b.boni&&b.boni.up&&b.boni.up.sharp||0,zustand:b.zustand};return b.power>(power(o)+power(Object.assign({fein:1},o)))/2}
var R={regal:regal,power:power,wirkung:wirkung,listenpreis:listenpreis,repPreis:repPreis,verfPreis:verfPreis,standPreis:standPreis,wort:wort,fein:fein,WAFFEN:WAFFEN,RUEST:RUEST};
if(typeof module!=='undefined'&&module.exports){module.exports=R;return}

var D=root.document,L4=root.L4;
if(!D||!L4||/[?&](ws|ws0|ws2|ws5)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var TX=null,WT=null,PROBE=null,ZEILEN=20,FRISCH=8,MARKT=!/[?&](ws|ws0|wk|wk1)=0(?![0-9])/.test(root.location.search||''),jetzt=function(){return root.performance.now()};
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function t(k,w){var s=TX&&TX[k]!=null?TX[k]:'';return w?String(s).replace(/\{(\w+)\}/g,function(m,n){return w[n]!=null?w[n]:m}):s}
function tz(k,n,w){return t(n===1&&TX[k+'1']!=null?k+'1':k,Object.assign({n:zahl(n)},w||{}))}
function zahl(n){return String(Math.round(n||0)).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
function lade(p){return root.fetch(BASIS+'../sprache/'+p+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(p+' '+r.status);return r.json()})}
var BEREIT=root.fetch&&SKRIPT?Promise.all([lade('schmied-en.json'),lade('waffenbrief-en.json')]).then(function(j){TX=j[0];WT=j[1];return true}).catch(function(e){if(root.console)console.warn('WS5 texts:',e);return false}):Promise.resolve(false);

// ── Verbindung zum Weltkern ──
function kern(){if(PROBE)return PROBE.kern;var S=root.AT3SPIEL;return S&&S.kern?S.kern():null}
function meldung(){var K=kern();return K&&K.zustand&&K.zustand.schmied||null}
function bereit(){return !!(TX&&meldung())}
function glad(){return PROBE?PROBE.glad&&PROBE.glad():root.AT3SPIEL&&AT3SPIEL.glad}
function gold(){var K=kern();return K&&K.zustand?K.zustand.gold|0:0}
function frage(w){var K=kern();return K&&K.glaDaten?K.glaDaten({kammer:w}):Promise.resolve(null)}
// Befehl schicken und auf seine Quittung warten: {ok, grund, gold}
function tu(art,id,an){var K=kern(),markt=art==='standHin',m=quelle(),n=m&&m.q?m.q.n:0,bis=jetzt()+8000;function quelle(){return markt?K&&K.zustand&&K.zustand.waffenstand:meldung()}
 if(!K)return Promise.resolve({ok:0,grund:'zeit'});K.befehl(art,markt?{ids:[id]}:art==='schmiedFeuer'?{an:+id}:art==='schmiedHelfer'?{pid:+id,an:an}:{id:id});
 return new Promise(function(ok){(function wart(){var a=quelle(),q=a&&a.q;if(q&&q.n!==n&&q.art===art&&(markt||art==='schmiedFeuer'||q.id===id))return ok(q);if(jetzt()>bis)return ok({ok:0,grund:'zeit'});setTimeout(wart,40)})()})}
function ng8(s){var b=s.ng&&root.AT3ARSENALBUCH;return b?b.satzHtml(s):''}      // NG8: Seltenheit und Satz eines Arsenal-Stücks
function name(s){if(s.ng)return s.ng[0];var n=(WT.guete[s.q|0]||'')+' '+(WT.stueck[s.def]||s.def);return n.charAt(0).toUpperCase()+n.slice(1)}

// ══════ Zustand des Blatts ══════
var P=null,OFFEN=false,DAT=null,NR=0,S={reiter:'weapon',auf:'',n:0},WARTE='',MELD='',UHR=0,BUHR=0,VERSUCH=0,GOLD=-1,SEIT=0,KZ='',GLAD=null;
var VERGL={},BANK=null,stat={offen:0,bauMs:0,bauMax:0,zeilen:0,kaeufe:0,nah:0};
function neun(){var m=meldung();return !!(m&&m.ws9)}      // WS9a: Schmiede statt Laden
function helferDa(){var m=meldung();return !!(m&&m.ws9b)}
function reiter(){return neun()?helferDa()?['frisch','helfer','bank','rezepte']:['frisch','bank','rezepte']:['weapon','armor','bank']}
function sprueche(){return neun()?'sprueche9':'sprueche'}
function el(q){return P&&P.querySelector(q)}
function bauen(){if(P)return;stil();P=D.createElement('div');P.id='ws5';P.hidden=true;P.setAttribute('role','dialog');P.setAttribute('aria-label',t('titel'));
 P.innerHTML='<div class="ws5blatt"><div class="ws5kopf"><div><b>'+ESC(t('titel'))+'</b><span class="ws5gold"></span></div><button class="ws5zu" data-ws5="zu" aria-label="'+ESC(t('zu'))+'">×</button></div>'+
  '<div class="ws5leib"><div class="ws5grom"><button class="ws5nah" data-ws5="rede" aria-label="'+ESC(t('gesicht'))+'"><canvas width="320" height="208"></canvas></button><p class="ws5satz" aria-live="polite"></p></div>'+
  '<div class="ws5fest"><div class="ws5reiter" role="tablist"></div><p class="ws5meld" role="status" hidden></p></div><div class="ws5inhalt"></div></div></div>';
 D.body.appendChild(P);P.addEventListener('click',klick);
 D.addEventListener('keydown',function(e){if(OFFEN&&e.key==='Escape'){e.preventDefault();zu()}})}
function zeige(o){if(!bereit())return false;bauen();if(OFFEN)return true;var t0=jetzt();OFFEN=true;SEIT=o&&o.sofort?0:Date.now();P.hidden=false;D.documentElement.classList.add('ws5offen');if(L4.ruhe&&!D.documentElement.classList.contains('vb3'))L4.ruhe(true);   // VB3a: als Karte am Rand bleibt das Spielfeld sichtbar und lebendig

 S.auf='';S.n=FRISCH;if(neun()||reiter().indexOf(S.reiter)<0)S.reiter=reiter()[0];VERGL={};BANK=null;WARTE='';MELD='';GOLD=-1;KZ='';DAT=null;GLAD=glad();el('.ws5leib').scrollTop=0;zeichne();goldNeu();stat.offen++;stat.bauMs=jetzt()-t0;
 hole();UHR=setInterval(blick,500);rede(wahl(sprueche()));return true}
function zu(){if(!OFFEN)return false;OFFEN=false;NR++;P.hidden=true;D.documentElement.classList.remove('ws5offen');clearInterval(UHR);clearTimeout(MUHR);clearTimeout(BUHR);BUHR=0;if(nahMein())root.AT3NAH.stopp();DAT=null;BANK=null;VERGL={};
 var k=karte();if(k&&k.dataset.id==='forge')k.hidden=true;if(L4.ruhe&&!(root.L4U&&L4U.offen&&L4U.offen()))L4.ruhe(false);return true}
// Neu holen, wenn der Schmied etwas meldet (neuer Tag, Kauf); das Alte bleibt stehen, bis das Neue da ist
function hole(){var K=kern(),nr=++NR,m=meldung();KZ=m?m.z+':'+m.tag:'';if(!K||!K.schmiedDaten)return Promise.resolve();return K.schmiedDaten().then(function(d){if(nr!==NR||!OFFEN)return;DAT=d;zeichne()})}
function blick(){if(!OFFEN)return;goldNeu();var m=meldung();if(m&&!WARTE&&m.z+':'+m.tag!==KZ)hole();var g=glad();if(g!==GLAD){GLAD=g;if(neun()){if((S.reiter==='frisch'||S.reiter==='helfer')&&!WARTE)hole()}else if(S.auf&&S.reiter!=='bank')vergleichHolen(S.auf)}}
function goldNeu(){var g=gold();if(g===GOLD)return;GOLD=g;el('.ws5gold').textContent=t('gold',{g:zahl(g)});knoepfe()}
function knoepfe(){[].forEach.call(P.querySelectorAll('[data-preis]'),function(b){b.disabled=!!WARTE||GOLD<+b.dataset.preis||!!b.dataset.zu});[].forEach.call(P.querySelectorAll('[data-ws5="nein"],[data-ws5="stand"],[data-ws5="feuer"],[data-ws5="hilf"],[data-ws5="zurueck"]'),function(b){b.disabled=!!WARTE||!!b.dataset.zu})}
var MUHR=0;function melde(m){MELD=m||'';clearTimeout(MUHR);var e=el('.ws5meld');if(!e)return;e.textContent=MELD;e.hidden=!MELD;if(MELD)MUHR=setTimeout(function(){melde('')},9000)}

// ══════ Grom spricht ══════
var LETZT={},NAHL=null;
function wahl(k){var a=TX[k],i=Math.floor(Math.random()*a.length);if(a.length>1&&i===LETZT[k])i=(i+1)%a.length;LETZT[k]=i;return a[i]}      // nur Darstellung
function nahLaden(){if(root.AT3NAH)return Promise.resolve(root.AT3NAH);return NAHL||(NAHL=new Promise(function(ok,no){var s=D.createElement('script');s.src=BASIS+'../nahaufnahme.js'+(V?'?v='+V:'');s.onload=function(){root.AT3NAH?ok(root.AT3NAH):no(new Error('nahaufnahme.js'))};s.onerror=function(){NAHL=null;no(new Error('nahaufnahme.js'))};D.head.appendChild(s)}))}
function nahMein(){var z=root.AT3NAH&&root.AT3NAH.zustand();return !!(z&&z.id==='grom-laden')}
var SATZ='';
function rede(text){var p=el('.ws5satz'),cv=el('.ws5nah canvas'),A=root.AT3SPIEL,an=A&&(A.anschluss||A.lf&&A.lf.anschluss);if(root.AT3NAH&&root.AT3NAH.zustand())root.AT3NAH.stopp();SATZ=text;p.textContent=text;
 if(A&&A.sprich)A.sprich(text);if(!an){schatten(cv);return}
 nahLaden().then(function(N){if(!OFFEN||SATZ!==text||N.AUS)return;stat.nah++;p.textContent='';
  N.zeige({cv:cv,satz:p,text:text,g:{id:'grom-laden',grom:true},p:{zug:2},fehler:function(x){if(root.console)console.warn('WS5 Grom:',x);if(SATZ===text)p.textContent=text},
   bild:function(w){var St=A.stimme&&A.stimme(),L=St&&St.lage&&St.lage();if(L&&L.text===text)w.talk=L.mund;return an().then(function(KA){return KA.nahbild(w,'',A.lf&&A.lf.V||V)})}})}).catch(function(x){if(root.console)console.warn('WS5 Grom:',x)})}
function schatten(cv){var g=cv.getContext('2d');g.fillStyle='#15110e';g.fillRect(0,0,320,208)}

// ══════ Auslage ══════
function zeichne(){if(!OFFEN)return;var t0=jetzt(),n={weapon:0,armor:0},H,e=el('.ws5inhalt');
 if(DAT)DAT.auslage.forEach(function(o){n[o.stueck.kind==='weapon'?'weapon':'armor']++});
 if(DAT&&DAT.frisch)n.frisch=DAT.frisch.length;if(DAT&&DAT.helfer)n.helfer=DAT.helfer.length;
 var rh=reiter().map(function(r){return '<button role="tab" class="knopf" data-ws5="reiter" data-id="'+r+'" aria-selected="'+(S.reiter===r)+'">'+ESC(t('reiter.'+r))+(n[r]!=null&&DAT?' <small>'+n[r]+'</small>':'')+'</button>'}).join('');
 var re=el('.ws5reiter');if(re._h!==rh){re._h=rh;re.innerHTML=rh}
 if(!DAT)H=[leise(t('laedt'))];else if(S.reiter==='bank')H=bankHtml();else if(neun())H=!DAT.frisch?[leise(t('laedt'))]:S.reiter==='rezepte'?rezepteHtml():S.reiter==='helfer'?helferHtml():frischHtml();else H=ladenHtml();
 if(setze(e,H))bilderBald();knoepfe();
 var ms=jetzt()-t0;stat.zeilen=e.querySelectorAll('.ws5z').length;if(ms>stat.bauMax)stat.bauMax=ms}
function leise(s){return '<p class="leise">'+ESC(s)+'</p>'}
// Nur Abschnitte neu schreiben, die sich geändert haben (je Sorte einer): Aufklappen kostet so viel wie die eine Sorte
function setze(e,H){var i,neu=0,x;while(e.children.length>H.length)e.removeChild(e.lastChild);for(i=0;i<H.length;i++){x=e.children[i];if(!x){x=D.createElement('section');e.appendChild(x)}if(x._h!==H[i]){x._h=H[i];x.innerHTML=H[i];neu++}}return neu}
function sorten(){var B={};DAT.auslage.forEach(function(o){if((o.stueck.kind==='weapon')!==(S.reiter==='weapon'))return;var k=regal(o.stueck.def);(B[k]=B[k]||[]).push(o)});return B}
function kopfHtml(id,titel,sub){var an=S.auf===id;return '<button class="ws5art" data-ws5="art" data-id="'+ESC(id)+'" aria-expanded="'+an+'"><i>'+(an?'▾':'▸')+'</i><b>'+ESC(titel)+'</b><span>'+ESC(sub)+'</span></button>'}
function ladenHtml(){var B=sorten(),A=[leise(t('auslage'))],da=0;
 (S.reiter==='weapon'?WAFFEN:RUEST).forEach(function(k){var L=B[k];if(!L)return;da++;var h,min=Math.min.apply(null,L.map(function(o){return o.preis}));
  h=kopfHtml(k,WT.regal[k],tz('art.zahl',L.length)+' · '+t('art.ab',{p:zahl(min)}));if(S.auf===k)h+='<div class="ws5liste">'+koennenHtml(L)+L.slice().sort(function(a,b){return power(b.stueck)-power(a.stueck)||a.preis-b.preis}).map(stueckHtml).join('')+'</div>';A.push(h)});
 if(!da)A.push('<p>'+ESC(t('leer.'+S.reiter))+'</p>');A.push(leise(t('werkzeug')));return A}
// Können je Sorte; bei Paaren (links und rechts) beide, wenn sie sich unterscheiden
function koennenHtml(L){var da={},h='';L.forEach(function(o){var k=o.stueck.kind+'/'+o.stueck.def,v=DAT.koennen[k];if(!v)return;var s=t(v[0]>=v[1]?'koennen.voll':'koennen',{i:Math.floor(v[0]),m:Math.round(v[1])});if(da[k])return;da[k]=1;
  h+='<p class="leise">'+(SEITEN[o.stueck.def]?ESC(WT.stueck[o.stueck.def].charAt(0).toUpperCase()+WT.stueck[o.stueck.def].slice(1))+': ':'')+ESC(s)+'</p>'});return h}
function bildHtml(s){return '<canvas width="112" height="128" data-b="'+ESC([s.kind,s.def,s.q,s.material||s.mat||'',s.zustand==null?100:s.zustand,s.stufe|0,s.modell||''].join('|'))+'"></canvas>'}
function vergleich(s,p){var v=VERGL[regal(s.def)];if(v===undefined)return '<em>&nbsp;</em>';if(v===null)return '';var b=v[s.def];if(!b)return '<em>'+ESC(t('keiner'))+'</em>';var d=p-b.power,w={d:Math.abs(d),p:b.power,wer:b.wer||t('jemand')};
 return d>0?'<em class="gut">▲ '+ESC(t('besser',w))+'</em>':d<0?'<em class="schlecht">▼ '+ESC(t('schlechter',w))+'</em>':'<em>'+ESC(t('gleich',w))+'</em>'}
function stueckHtml(o){var s=o.stueck,p=power(s),f=Math.round((s.forgeQuality||0)*100),w=wort(s.forgeQuality),r=Math.max(1,o.bis-DAT.tag);
 return '<div class="ws5z" data-id="'+ESC(s.id)+'">'+bildHtml(s)+'<div class="ws5tx"><b>'+ESC(name(s))+'</b><span class="ws5g'+w+'">'+ESC(TX.arbeit[w])+' ('+(f>0?'+':f<0?'−':'±')+Math.abs(f)+' %)'+(s.kind==='armor'?' · '+ESC(WT.mat[s.material]||s.material):'')+'</span>'+
  '<span>'+ESC(s.def==='net'?t('wert.net'):t('wert.'+s.kind,{w:wirkung(s).toFixed(1)}))+' · '+ESC(t('power',{p:p}))+'</span>'+vergleich(s,p)+
  '<small>'+ESC(s.forgedDay<0?t('alt.vor'):s.forgedDay===DAT.tag?t('alt.heute'):t('alt.tag',{n:s.forgedDay}))+' · '+ESC(tz('tage',r))+'</small></div>'+
  '<div class="ws5kn"><button class="knopf" data-ws5="kauf" data-id="'+ESC(s.id)+'" data-preis="'+o.preis+'">'+ESC(t('kaufen',{p:zahl(o.preis)}))+'</button><button class="knopf" data-ws5="nein" data-id="'+ESC(s.id)+'">'+ESC(t('nein'))+'</button></div></div>'}
// Was der Beste gerade trägt: stärkstes getragenes Stück je Sorte dieses Regals (null = keine Auskunft)
function vergleichHolen(k){frage({was:'seite',regal:k,sort:'stark',filter:'getragen',ab:0,n:60}).then(function(r){if(!OFFEN)return;var m=null;if(r){m={};r.zeilen.forEach(function(z){if(!m[z.def])m[z.def]=z})}VERGL[k]=m;zeichne()},function(){VERGL[k]=null})}

// ══════ WS9a: Fresh from the anvil und Recipes ══════
function liste9(L){return L.map(function(x){return t(x[2]?x[2]<x[1]?'ware.teil':'ware.lager':'ware',{n:zahl(x[1]),was:(TX.waren[x[0]]||x[0]).replace(x[1]===1?/s$/:/^$/,''),l:zahl(x[2])})}).join(', ')}
function NS8(){return root.AT3GM8&&root.AT3NUMERIUSSEITE||null}
function heuteHtml(){var L=DAT.frisch.filter(function(e){return e.tag===DAT.tag&&!e.g}),M={},g=0,A=[],h='<div class="ws9karte"><b>'+ESC(t('heute.titel'))+'</b>';
 L.forEach(function(e){g+=e.gold;e.mat.forEach(function(x){var m=M[x[0]];if(!m)A.push(m=M[x[0]]=[x[0],0,0]);m[1]+=x[1];m[2]+=x[2]})});
 h+=L.length?'<span>'+ESC(liste9(A))+'</span><span>'+ESC(tz('heute.gold',L.length,{g:zahl(g)}))+'</span>':'<span>'+ESC(t('kalt.'+(DAT.kalt||3)))+'</span>';
 h+='<span class="leise">'+ESC(!DAT.feuer?t('morgen.aus'):DAT.grenze>0?t('morgen',{g:zahl(DAT.grenze),a:DAT.anteil||10}):t('morgen.leer'))+'</span>';
 if(NS8())return h+'<button class="knopf" data-ws5="numerius">'+ESC(t('feuer.numerius'))+'</button></div>';      // GM8: der Schalter steht nur noch bei Numerius
 return h+'<button class="knopf" data-ws5="feuer" data-id="'+(DAT.feuer?0:1)+'">'+ESC(t(DAT.feuer?'feuer.aus':'feuer.an'))+'</button></div>'}
function vergleich9(e,p){if(e.wo==='mann')return '<em class="gut">'+ESC(t('wo.mann',{wer:e.wer||t('jemand')}))+'</em>';if(e.wo!=='kammer')return '<em>'+ESC(t('wo.'+e.wo))+'</em>';
 var b=DAT.best[e.def];if(!b)return '<em>'+ESC(t('keiner'))+'</em>';var q=power({q:b.q,forgeQuality:b.f,zustand:b.zustand,sharp:b.sharp,fein:b.fein}),d=p-q,w={d:Math.abs(d),p:q,wer:b.wer||t('jemand')};
 return d>0?'<em class="gut">▲ '+ESC(t('besser',w))+'</em>':d<0?'<em class="schlecht">▼ '+ESC(t('schlechter',w))+'</em>':'<em>'+ESC(t('gleich',w))+'</em>'}
function frischZeile(e){var s={kind:e.kind,def:e.def,modell:e.modell,ng:e.ng,q:e.q,material:e.material,forgeQuality:e.f,zustand:e.zustand==null?100:e.zustand,sharp:e.sharp,fein:e.fein},p=e.pw||power(s),f=Math.round(e.f*100),w=wort(e.f);
 return '<div class="ws5z" data-id="'+ESC(e.id)+'">'+bildHtml(s)+'<div class="ws5tx"><b>'+ESC(name(s))+'</b>'+ng8(s)+'<span class="ws5g'+w+'">'+ESC(TX.arbeit[w])+' ('+(f>0?'+':f<0?'−':'±')+Math.abs(f)+' %)'+(s.kind==='armor'?' · '+ESC(WT.mat[s.material]||s.material):'')+'</span>'+
  '<span>'+ESC(s.def==='net'?t('wert.net'):t('wert.'+s.kind,{w:(wirkung(s)*(e.wf||1)).toFixed(1)}))+' · '+ESC(t('power',{p:p}))+'</span>'+vergleich9(e,p)+
  '<small>'+ESC(e.g?t('geschenk'):(e.tag===DAT.tag?t('alt.heute'):t('alt.tag',{n:e.tag}))+' · '+t(e.gold?'material':'material.lager',{was:liste9(e.mat),g:zahl(e.gold)}))+'</small></div>'+
  (e.wo==='kammer'&&MARKT?'<div class="ws5kn"><button class="knopf" data-ws5="stand" data-id="'+ESC(e.id)+'">'+ESC(t('stand',{p:zahl(standPreis(s))}))+'</button></div>':'')+'</div>'}
function frischHtml(){var L=DAT.frisch.slice().sort(function(a,b){return b.tag-a.tag||(a.g|0)-(b.g|0)}),A=[heuteHtml(),leise(t('frisch.text',{n:DAT.stuecke||2}))];if(!L.length)A.push('<p>'+ESC(t('frisch.leer'))+'</p>');
 L.slice(0,S.n).forEach(function(e){A.push(frischZeile(e))});if(L.length>S.n)A.push('<button class="knopf ws5mehr" data-ws5="mehr">'+ESC(t('mehr'))+'</button>');A.push(leise(t('werkzeug')));return A}
// Je Sorte (Rüstung je Stoff): was Grom kann, was als Nächstes fehlt und woher es kommt
function rezepteHtml(){var da={},B={},A=[leise(t('rez.text'))];DAT.rezepte.forEach(function(i){da[i]=1});Object.keys(DAT.koennen).forEach(function(k){var r=regal(k.split('/')[1]);(B[r]=B[r]||[]).push(k)});
 function kann(k,m){var L=[];for(var q=0;q<7;q++)if(da[k+'/'+q+(m?'/'+m:'')])L.push(q);return L}
 WAFFEN.concat(RUEST).forEach(function(r){var L=B[r],h='',best=-1;if(!L)return;L.forEach(function(k){(k.indexOf('armor/')===0?['leather','medium','metal']:['']).forEach(function(m){var K=kann(k,m),nx=0;best=Math.max.apply(null,[best].concat(K));while(K.indexOf(nx)>=0)nx++;if(S.auf!==r)return;
    var n=WT.stueck[k.split('/')[1]];h+='<div class="ws9rez"><b>'+ESC(n.charAt(0).toUpperCase()+n.slice(1)+(m?', '+WT.mat[m]:''))+'</b><span>'+ESC(K.length?t('rez.kann',{l:K.map(function(q){return WT.guete[q]}).join(', ')}):t('rez.nichts'))+'</span><span class="leise">'+ESC(nx<7?t('rez.fehlt',{q:WT.guete[nx]}):t('rez.alles'))+'</span></div>'});
   if(S.auf===r)h+=koennenHtml([{stueck:{kind:k.split('/')[0],def:k.split('/')[1]}}])+(k==='weapon/net'?'':leise(t(DAT.verfeinern.indexOf(k)>=0?'rez.fein':'rez.feinNicht')))});
  A.push(kopfHtml(r,WT.regal[r],best<0?t('rez.nichts'):t('rez.bis',{q:WT.guete[best]}))+(S.auf===r?'<div class="ws5liste">'+h+'</div>':''))});return A}

// ══════ WS9b: Helpers ══════
function tageHtml(n){var L=DAT.lehrzeit;return n>=L?t('helfer.gelehrt'):tz('helfer.rest',L-n)}
function kannText(e){return e.tage>=DAT.lehrzeit?t('helfer.fertig'):e.kann==null?t('helfer.fremd'):e.kann?tz('helfer.kann',e.kann):t('helfer.nichts')}
function mannHtml(e,h,kn){return '<div class="ws9mann" data-id="'+e.pid+'"><div class="ws5tx"><b>'+ESC(e.name)+'</b>'+h+'</div>'+kn+'</div>'}
function helferHtml(){if(!DAT.helfer)return [leise(t('laedt'))];var H=DAT.helfer,frei=DAT.helferMax-H.length,l=DAT.lehre,A=['<div class="ws9karte"><b>'+ESC(t('helfer.titel',{n:H.length,m:DAT.helferMax}))+'</b><span>'+ESC(t('helfer.preis'))+'</span><span>'+ESC(t('helfer.gewinn',{l:DAT.lehrzeit}))+'</span>'+
   '<span class="leise">'+ESC(t(!DAT.feuer?'helfer.aus':DAT.grenze>0?'helfer.morgen':'morgen.leer',{n:DAT.stuecke,g:zahl(DAT.grenze)}))+'</span></div>'];
 if(l)A.push(leise(tz('helfer.lehre',l.n,{wer:l.name,tag:l.tag})));
 H.forEach(function(e){A.push(mannHtml(e,'<span>'+ESC(t(e.liegt?'helfer.liegt':e.neu?'helfer.neu':'helfer.da'))+'</span><small>'+ESC(tageHtml(e.tage)+' '+kannText(e))+'</small>','<div class="ws5kn"><button class="knopf" data-ws5="zurueck" data-id="'+e.pid+'">'+ESC(t('helfer.zurueck'))+'</button></div>'))});
 A.push('<p><b>'+ESC(t(!frei?'helfer.voll':DAT.leute.length?'helfer.wahl':'helfer.keiner'))+'</b></p>');
 DAT.leute.slice(0,S.n).forEach(function(e){A.push(mannHtml(e,'<span>'+ESC(e.grund?t('helfer.grund.'+e.grund):t('helfer.hp',{n:e.hp}))+'</span><small>'+ESC((e.tage&&e.tage<DAT.lehrzeit?tageHtml(e.tage)+' ':'')+kannText(e))+'</small>',
  e.grund?'':'<div class="ws5kn"><button class="knopf" data-ws5="hilf" data-id="'+e.pid+'"'+(frei?'':' data-zu="1" disabled')+'>'+ESC(t('helfer.hin'))+'</button></div>'))});
 if(DAT.leute.length>S.n)A.push('<button class="knopf ws5mehr" data-ws5="mehr">'+ESC(t('mehr'))+'</button>');return A}

// ══════ Werkbank ══════
// BANK = {u: Übersicht, L: {id: {z: Zeilen, fertig, laedt, holt()}}, n: gezeigte Zeilen}; id „mann“ = alles Getragene, sonst ein Regal
function bankHolen(){if(BANK)return;var B=BANK={u:undefined,L:{},n:ZEILEN};S.auf='mann';Promise.all([frage({was:'uebersicht'}),DAT?null:hole()]).then(function(r){var u=r[0];if(B!==BANK||!DAT)return;B.u=u;zeichne();if(u)nachladen('mann')},function(){B.u=null;zeichne()})}
function kannFein(z){return z.src==='forge'&&DAT.verfeinern.indexOf(z.kind+'/'+z.def)>=0}
// Quelle der Reihe nach leeren: höchstens so viele Seiten, wie die gezeigten Zeilen brauchen. Schlechtester Zustand zuerst; ab 100 % zählt nur noch, was sich verfeinern lässt
function liste(id){var l=BANK.L[id];if(l)return l;var R0=BANK.u.regale.filter(function(r){return id==='mann'?r.getragen>0:r.id===id});
 return BANK.L[id]={z:[],q:R0.map(function(r){return{r:r.id,ab:0}}),fertig:!R0.length,laedt:false}}
function nachladen(id){var B=BANK,l=liste(id);if(l.laedt||l.fertig||l.z.length>=B.n&&id!=='mann')return;l.laedt=true;
 function weiter(){if(B!==BANK||!OFFEN)return;var q=l.q[0];if(!q||id!=='mann'&&l.z.length>=B.n){l.laedt=false;l.fertig=!q;if(id==='mann')l.z.sort(function(a,b){return a.zustand-b.zustand||b.power-a.power});zeichne();return}
  return frage({was:'seite',regal:q.r,sort:'zustand',filter:id==='mann'?'getragen':'alle',ab:q.ab,n:60}).then(function(r){if(B!==BANK)return;var Z=r?r.zeilen:[];q.ab+=Z.length;var offen=DAT.verfeinern.some(function(k){return regal(k.split('/')[1])===q.r});
   if(!r||!Z.length||q.ab>=r.gesamt||Z[Z.length-1].zustand>=100&&!offen)l.q.shift();
   return Z.reduce(function(p,z){return p.then(function(){if(!kannFein(z)){if(z.zustand<100)l.z.push(z);return}return frage({was:'brief',id:z.id}).then(function(b){if(!b)return;z.offen=!fein(b);if(z.offen||z.zustand<100)l.z.push(z)})})},Promise.resolve()).then(weiter)})}
 Promise.resolve(weiter()).catch(function(e){l.laedt=false;l.fertig=true;if(root.console)console.warn('WS5 bench:',e);zeichne()})}
function bankHtml(){if(!BANK||BANK.u===undefined)return [leise(t('laedt'))];if(!BANK.u)return ['<p>'+ESC(t('bank.zu'))+'</p>'];var u=BANK.u,V0=DAT.verfeinern,A=[leise(t('bank.text')+' '+(V0.length?t('bank.rezepte',{l:V0.map(function(k){return WT.stueck[k.split('/')[1]]}).join(', ')}):t('bank.keine'))+(neun()&&V0.length?' '+t(DAT.feinFrei?'bank.fein':'bank.feinZu'):''))];
 if(!u.n)return A.concat('<p>'+ESC(t('bank.leer'))+'</p>');var g=u.n-u.frei;
 if(g)A.push(kopfHtml('mann',t('bank.maenner'),tz('bank.maenner.sub',g))+(S.auf==='mann'?bankListe('mann'):''));
 u.regale.forEach(function(r){if(r.n)A.push(kopfHtml(r.id,WT.regal[r.id],tz('bank.sub',r.n))+(S.auf===r.id?bankListe(r.id):''))});return A}
function bankListe(id){var l=liste(id),Z=l.z.slice(0,BANK.n),h='<div class="ws5liste">';if(l.laedt&&(id==='mann'||!Z.length))return h+'<p class="leise">'+ESC(t('laedt'))+'</p></div>';if(!Z.length)return h+'<p class="leise">'+ESC(t('bank.ganz'))+'</p></div>';
 h+=Z.map(function(z){return '<div class="ws5z" data-id="'+ESC(z.id)+'">'+bildHtml(z)+'<div class="ws5tx"><b>'+ESC(z.name?'“'+z.name+'”':name(z))+'</b>'+(z.name?'<span>'+ESC(name(z))+'</span>':'')+ng8(z)+'<span>'+ESC(t('bank.zeile',{p:z.power,z:z.zustand}))+'</span><em>'+ESC(z.pid?t('bank.bei',{wer:z.wer||t('jemand')}):t('bank.frei'))+'</em></div><div class="ws5kn">'+
  (z.zustand<100?'<button class="knopf" data-ws5="rep" data-id="'+ESC(z.id)+'" data-preis="'+(neun()?0:Math.max(1,repPreis(z)-1))+'">'+ESC(neun()?t('rep9'):t('rep',{p:zahl(repPreis(z))}))+'</button>':'')+(z.offen?'<button class="knopf" data-ws5="fein" data-id="'+ESC(z.id)+'" data-preis="'+(neun()?0:verfPreis(z))+'"'+(neun()&&!DAT.feinFrei?' data-zu="1"':'')+'>'+ESC(neun()?t('verf9'):t('verf',{p:zahl(verfPreis(z))}))+'</button>':'')+'</div></div>'}).join('');
 if(l.z.length>BANK.n||!l.fertig)h+='<button class="knopf ws5mehr" data-ws5="mehr">'+ESC(t('mehr'))+'</button>';return h+'</div>'}
// Nach Repair oder Refine nur dieses eine Stück neu ansehen
function stueckNeu(id){var B=BANK;return frage({was:'brief',id:id}).then(function(b){if(!b||B!==BANK||!B)return;for(var k in B.L)B.L[k].z=B.L[k].z.filter(function(z){if(z.id!==id)return true;z.zustand=b.zustand;z.power=b.power;if(kannFein(z))z.offen=!fein(b);return z.zustand<100||!!z.offen})})}

// ══════ Bilder (Kampfkern über waffenliste.js; ohne sie bleibt die Zeile ohne Bild) ══════
function bilderBald(){clearTimeout(BUHR);VERSUCH=0;BUHR=setTimeout(bilder,30)}      // ein Bild später als die Zeilen
function bilder(){clearTimeout(BUHR);BUHR=0;var W=root.AT3WAFFENLISTE,offen=0,t0=jetzt(),rest=0;if(!OFFEN)return;[].forEach.call(P.querySelectorAll('canvas[data-b]'),function(c){if(!W){c.style.visibility='hidden';return}if(c._da)return;if(jetzt()-t0>5){rest=1;return}var a=c.dataset.b.split('|');
  if(W._.malen(c,{kind:a[0],def:a[1],q:+a[2],mat:a[3]||'metal',zustand:+a[4],stufe:+a[5],modell:a[6]||undefined},1.5))c._da=1;else offen++});if(rest)BUHR=setTimeout(bilder,20);else if(offen&&VERSUCH++<80)BUHR=setTimeout(bilder,150)}      // höchstens 5 ms am Stück, der Rest im nächsten Bild

// ══════ Antippen ══════
// Der Klick desselben Fingertippens, das die Forge getroffen hat, landet auf dem frischen Blatt: erst nach 400 ms zählen
function klick(e){if(Date.now()-SEIT<400)return;if(e.target===P){zu();return}var b=e.target.closest?e.target.closest('[data-ws5]'):null;if(!b||b.disabled)return;var a=b.dataset.ws5,id=b.dataset.id;
 if(a==='zu')zu();else if(a==='numerius'){var zurueck=function(){zeige({sofort:true})};if(WARTE)return;zu();if(!NS8().auf({heim:zurueck}))zurueck()}else if(a==='rede')rede(wahl(sprueche()));
 else if(a==='reiter'){if(S.reiter===id)return;S.reiter=id;S.auf='';S.n=FRISCH;melde('');if(id==='bank'){BANK=null;bankHolen()}zeichne();if(neun()){var le=el('.ws5leib'),oben=el('.ws5grom').offsetHeight+16;if(le.scrollTop>oben)le.scrollTop=oben}}
 else if(a==='art'){S.auf=S.auf===id?'':id;if(S.auf){if(S.reiter==='bank'){BANK.n=ZEILEN;nachladen(id)}else if(!neun())vergleichHolen(id)}zeichne()}
 else if(a==='mehr'&&S.reiter==='frisch'){S.n=1e3;zeichne()}
 else if(a==='mehr'&&S.reiter==='helfer'){S.n+=ZEILEN;zeichne()}
 else if(a==='mehr'){BANK.n+=ZEILEN;nachladen(S.auf);zeichne()}
 else if(!WARTE){if(a==='kauf')tun('schmiedKauf',id,'danke',t('kauf.danach'));else if(a==='stand')tun('standHin',id,'markt',t('stand.danach'));else if(a==='feuer')tun('schmiedFeuer',id,id==='1'?'feuerAn':'feuerAus','');else if(a==='hilf')tun('schmiedHelfer',id,'helferHin','',1);else if(a==='zurueck')tun('schmiedHelfer',id,'helferZurueck','',0);else if(a==='nein')tun('schmiedNein',id,'beleidigt','');else if(a==='rep')tun('schmiedRep',id,'repariert','');else if(a==='fein')tun('schmiedVerfeinern',id,'verfeinert','')}}
function tun(art,id,lob,text,an){WARTE=id;melde(t(neun()?'wartet9':'wartet'));knoepfe();return tu(art,id,an).then(function(q){var bank=art==='schmiedRep'||art==='schmiedVerfeinern',lehr=art==='schmiedHelfer'&&!an&&q.ok&&DAT&&DAT.helfer&&DAT.helfer.some(function(e){return e.pid===+id&&e.tage>=DAT.lehrzeit});if(lehr)lob='helferGelehrt';if(!OFFEN){WARTE='';return}
  return (bank?stueckNeu(id):Promise.resolve()).catch(function(){}).then(function(){WARTE='';if(!OFFEN)return;if(q.ok&&art==='schmiedKauf')stat.kaeufe++;var s=q.ok?wahl(lob):t((art==='standHin'?'stand.nein.':'nein.')+q.grund)||t('nein.zeit'),weg=el('.ws5leib').scrollTop>90;melde([weg?'“'+s+'”':'',q.ok?text:''].filter(Boolean).join(' '));rede(s);goldNeu();knoepfe();return hole()})})}

// ── Groms eigene Karte (grom.js) bleibt, wie sie ist, und bekommt oben einen Knopf in den Laden ──
function karte(){return D.querySelector('#ludus4 .l4karte')}
function gromKnopf(){var k=karte();if(!k||k.hidden||k.dataset.id!=='grom'||k.querySelector('.ws5auf')||!bereit())return;var m=k.querySelector('.gromMehr'),b=D.createElement('button');if(!m)return;b.type='button';b.className='knopf klein ws5auf';b.textContent=t('karte.knopf');
 b.onclick=function(){if(root.AT3NAH)root.AT3NAH.stopp();k.hidden=true;zeige({sofort:true})};m.parentNode.insertBefore(b,m);m.parentNode.insertBefore(D.createTextNode(' '),m)}
function anGrom(){var G=L4.schmiede&&L4.schmiede.grom,alt=G&&G.tippen,wacht=null;if(!alt)return;
 G.tippen=function(){var k=karte();if(k&&!wacht&&root.MutationObserver){wacht=new root.MutationObserver(gromKnopf);wacht.observe(k,{childList:true})}return alt.apply(this,arguments)}}      // auch wenn die Karte erst nach der Rückblende kommt
anGrom();

function stil(){if(D.getElementById('ws5Css'))return;var c=D.createElement('style');c.id='ws5Css';c.textContent=
 'html.ws5offen{overflow:hidden}#ws5{position:fixed;inset:0;z-index:55;background:rgba(14,12,11,.82);display:flex;justify-content:center;color:var(--tinte);font-size:20px;line-height:1.15}#ws5[hidden],#ws5 [hidden]{display:none!important}'+
 '#ws5 .ws5blatt{display:flex;flex-direction:column;width:100%;max-width:640px;height:100%;box-sizing:border-box;background:var(--papier);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px var(--papier2);padding:max(6px,env(safe-area-inset-top)) 8px max(8px,env(safe-area-inset-bottom))}'+
 '#ws5 button{font-family:inherit;touch-action:manipulation}#ws5 p{margin:6px 0}#ws5 .ws5kopf{display:flex;align-items:center;border-bottom:2px solid var(--rand);flex:none}#ws5 .ws5kopf div{flex:1;min-width:0;padding-left:4px}#ws5 .ws5kopf b{display:block;font-weight:normal;font-size:25px;color:var(--blut)}#ws5 .ws5kopf span{font-size:19px;color:var(--tinte2)}'+
 '#ws5 .ws5zu{font-size:34px;line-height:1;width:48px;height:48px;background:none;border:0;color:var(--tinte);cursor:pointer;flex:none}#ws5 .ws5leib{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 2px 10px}'+
 '#ws5 .ws5grom{display:flex;gap:10px;align-items:center;margin:8px 0}#ws5 .ws5nah{flex:none;width:52%;max-width:320px;padding:0;border:2px solid #3b2a1e;background:#15110e;cursor:pointer}#ws5 .ws5nah canvas{display:block;width:100%;height:auto;image-rendering:pixelated}#ws5 .ws5satz{flex:1;margin:0;font-style:italic;font-size:21px}#ws5 .ws5satz .kommt{opacity:.35}'+
 '#ws5 .ws5fest{position:sticky;top:0;background:var(--papier);padding:4px 0;z-index:1}#ws5 .ws5reiter{display:flex;gap:5px}#ws5 .ws5reiter .knopf{flex:1 1 auto;min-height:46px;padding:6px 4px;font-size:19px}#ws5 .ws5reiter [aria-selected=true]{background:var(--knopf-an);box-shadow:inset 3px 3px 0 var(--tinte2)}#ws5 .ws5reiter small{color:var(--tinte2);font-size:17px}'+
 '#ws5 .ws5meld{margin:6px 0 0;background:var(--knopf-an);border:2px solid var(--rand);padding:6px 8px}#ws5 .ws5art{display:grid;grid-template-columns:20px 1fr auto;align-items:center;width:100%;text-align:left;min-height:48px;margin-top:5px;padding:6px 10px 6px 6px;background:var(--knopf);border:0;box-shadow:inset -3px -3px 0 var(--tinte2),inset 3px 3px 0 var(--knopf-an);color:var(--tinte);font-size:21px;line-height:1.1;cursor:pointer}#ws5 .ws5art b{font-weight:normal}#ws5 .ws5art i{font-style:normal}#ws5 .ws5art span{font-size:17px;text-align:right}'+
 '#ws5 .ws5liste{padding:2px 2px 6px;border-left:3px solid var(--papier2);padding-left:7px}#ws5 .ws5z{display:grid;grid-template-columns:56px 1fr;gap:4px 10px;padding:9px 0;border-bottom:1px dotted var(--rand);content-visibility:auto;contain-intrinsic-size:auto 170px}#ws5 .ws5z canvas{width:56px;height:64px;align-self:start}#ws5 .ws5tx{min-width:0}#ws5 .ws5tx>*{display:block;font-style:normal}#ws5 .ws5tx b{font-weight:normal;font-size:22px}#ws5 .ws5tx small{font-size:17px;color:var(--tinte2)}#ws5 .ws5tx em{font-size:18px}'+
 '#ws5 .ws5g0,#ws5 .ws5g1{color:var(--blut)}#ws5 .ws5g3,#ws5 .ws5g4{color:var(--gut)}#ws5 .ws5kn{grid-column:1/3;display:flex;gap:6px}#ws5 .ws5kn .knopf{flex:1 1 50%;min-height:46px;padding:6px 4px;font-size:19px;line-height:1}#ws5 .knopf[disabled]{opacity:.45;cursor:default}#ws5 .ws5mehr{width:100%;min-height:46px;margin-top:8px}#ws5 .ws9karte{border:2px solid var(--rand);background:var(--papier2);padding:8px;margin-top:4px}#ws5 .ws9karte>*{display:block;margin:0 0 5px}#ws5 .ws9karte b,#ws5 .ws9rez b{font-weight:normal;font-size:22px}#ws5 .ws9karte .knopf{width:100%;min-height:46px;margin:4px 0 0}#ws5 .ws9rez{padding:6px 0;border-bottom:1px dotted var(--rand)}#ws5 .ws9rez>*{display:block}#ws5 .ws9mann{padding:7px 0;border-bottom:1px dotted var(--rand)}#ws5 .ws9mann .ws5tx>*{display:block}#ws5 .ws9mann .ws5kn{margin-top:5px}@media(max-height:520px){#ws5 .ws5nah{width:170px}}';
 D.head.appendChild(c)}

root.L4SCHMIEDLADEN={R:R,bereit:bereit,laden:BEREIT,zeige:zeige,zu:zu,offen:function(){return OFFEN},lage:function(){return{reiter:S.reiter,auf:S.auf,warte:WARTE,meld:MELD,satz:SATZ,tag:DAT&&DAT.tag,n:DAT?DAT.auslage.length:0,frisch:DAT&&DAT.frisch?DAT.frisch.length:0,feuer:DAT?DAT.feuer:null,bank:BANK&&BANK.u?Object.keys(BANK.L).map(function(k){var l=BANK.L[k];return[k,l.z.length,l.fertig,l.laedt]}):null}},
 mess:stat,probe:function(o){PROBE=o||null},knopfText:function(){return t('karte.knopf')}};
})(typeof self!=='undefined'?self:this);
