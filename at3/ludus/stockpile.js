// WAS DIE DATEI TUT: Die Gesamtübersicht der Lagerhalle „The Stockpile“ (LAGERHALLE_FAHRPLAN.md, Schritt LH8): self.L4STOCK. auf({suche, sort, gew}) = Seite, verkaufe([{id, m}]) = am Stand verkaufen, lade([{id, m}], ort) = auf Karren.
// · Geladen von ludus/unten/lagerhalle.js (Stelle Tafel) beim Antippen des Warehouse. Aussehen aus lagerhalle/seiten.css (LH2) und STIL unten. Die Bühne ist der Eingang der echten Halle: ihr Feld zieht um und beim Schließen zurück.
// · Zahlen nur aus kern.lagerhalle (LH1: uebersicht, tage, liste), gebucht wird nur mit den vorhandenen Befehlen lagerVerkauf und (in der Karrenansicht, L4KARREN.vorwahl) fuhreLos. Warenwert ist kein Gold und steht nirgends bei der Kasse.
// · Summe vor dem Verkauf = dieselbe Rundung je Ware wie lagerhaus.js. Vor dem Buchen wird noch einmal gefragt; hat sich etwas bewegt, steht die neue Summe da und es wird nicht gebucht. Rückfrage ab 100 Gold oder bei der letzten Einheit, auch für LH7.
// · Zurück (Knopf, Escape, Zurücktaste) führt dorthin, wo man herkam: Halle, Gewölbe, Ware oder Spielfeld. Eigener Eintrag im Verlauf (state.lh8) über dem von lagerseite.js.
// · Leistung: von 207 Zeilen stehen nur die sichtbaren im Dokument (Vorrat an Zeilen, wird umbenutzt), Bilder in Häppchen, Suche ohne Frage an den Weltkern. Texte sprache/stockpile-en.json. Notausschalter ?lh=0, ?lh8=0. Werkzeug tools/lh8-bilder.cjs, Test tests/at3-lh8.cjs.
(function(root){
'use strict';
var D=root.document;if(!D||/[?&](lh|lh1|lh4|lh8)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+'../',V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VQ=V?'?v='+V:'';
var TAG=12000,HZ=56,SEITE=60,FRAG_AB=100,SCHUB=100,TAGE=60,SORT=['wert','menge','steigt','neu','beute'],RUHIG=!!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion:reduce)').matches);
var FARBE={cellar:'#8e2f3a',granary:'#c9962e',larder:'#a8452e',cloth:'#6a3a7c',metal:'#5f7a8a',yard:'#8a7a5a',curio:'#b98a2a',bites:'#4f7a4a',unlabelled:'#7a7468'};
var TX=null,PROBE=null,X=null,T=null,BESUCH=null,BUCHT=false,ZAEHL={},M={auf:0,fragen:0,verkauft:0,gold:0,zeilen:0,sucheMs:0,malMs:0};
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function zahl(n){return Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g,',')}
function t(k,w){var a=k.split('.'),s=TX,i,n;for(i=0;i<a.length&&s!=null;i++)s=s[a[i]];s=s==null?'':String(s);for(n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function mz(k,n,w){w=w||{};w.n=zahl(n);return t(n===1&&TX[k+'1']?k+'1':k,w)}
function reihum(k){var L=TX[k]||[''];ZAEHL[k]=((ZAEHL[k]==null?-1:ZAEHL[k])+1)%L.length;return L[ZAEHL[k]]}
function H(){return root.L4LAGERHALLE}
function LS(){return root.L4LAGERSEITE}
function kern(){if(PROBE&&PROBE.kern)return PROBE.kern;var S=root.AT3SPIEL;return S&&S.kern?S.kern():null}
function markt(){if(PROBE&&PROBE.karte)return PROBE.karte;var S=root.AT3SPIEL;return S&&S.karte?S.karte():null}
function heute(){if(PROBE&&PROBE.tag!=null)return PROBE.tag;var k=kern(),z=k&&k.zustand;return z?Math.floor((z.tick|0)/TAG):0}
function leise(p){return Promise.resolve(p).then(function(a){return a==null?null:a},function(){return null})}
function frage(o){var k=kern();M.fragen++;return k&&k.lagerhalle?leise(k.lagerhalle(o)):Promise.resolve(null)}
function warte(ms){return new Promise(function(ok){setTimeout(ok,ms)})}
function name(e){var id=e.id||e,n=H()&&H().name?H().name(id):'';return n||e.name||id}
// Alle Zeilen auf einmal: höchstens 256 Sorten, 60 je Frage. Die Fragen gehen hintereinander weg, zwischen ihnen rechnet der Weltkern keinen Tick
function alle(sort,gew){var F=[],i;for(i=0;i<5;i++)F.push(frage({was:'liste',sort:sort||'wert',gew:gew||undefined,ab:i*SEITE,n:SEITE}));return Promise.all(F).then(function(A){if(!A[0])return null;var R=[],da={};A.forEach(function(a){(a&&a.zeilen||[]).forEach(function(e){if(!da[e.id]){da[e.id]=1;R.push(e)}})});return R})}
// Dieselbe Rechnung wie lagerVerkauf in lagerhaus.js
function gold(e,n){return n>0&&e.m>0?Math.round(e.wert*n/e.m):0}
function instanz(){var U=root.L4U;return U&&U.offen()==='lagerhalle'?U.instanz():null}
function nachher(f,n){n=n||2;root.requestAnimationFrame(function(){n>1?nachher(f,n-1):f()})}

// ══════ Aussehen ══════
var STIL='.l4u>.lh.st8{z-index:4}.st8 .lh-buehne{flex:none;height:min(124px,17%);border-bottom:3px solid #412614}.st8 .lh-buehne>.l4u-feld{position:absolute!important;inset:0}.st8 .lh-buehne canvas{pointer-events:none}.st8 .st-tipp{position:absolute;inset:0;width:100%;background:none;border:0;z-index:2}'+
 '.st8 .lh-rolle{position:relative;touch-action:pan-y;overflow-anchor:none}.st8 .st-wert{display:flex;justify-content:space-between;align-items:flex-end;gap:8px}.st8 .st-wert .lh-gross{font-size:44px;white-space:nowrap}.st8 .st-plus{text-align:right;white-space:nowrap}.st8 .st-plus b{font-size:22px}.st8 .auf{color:var(--auf)}.st8 .ab{color:var(--ab)}'+
 '.st8 .st-kurve{display:block;width:100%;height:58px;margin-top:6px;shape-rendering:crispEdges}.st8 .st-achse{display:flex;justify-content:space-between;white-space:nowrap}'+
 '.st8 .st-balken{display:block;width:100%;background:none;border:0;padding:4px 0;margin:5px 0;text-align:left}.st8 .st-balken:active{background:#f8ecca}.st8 .st-b{display:grid;grid-template-columns:138px 1fr;gap:8px;align-items:center;height:26px;white-space:nowrap}.st8 .st-b>span:last-child{display:flex;align-items:center;gap:7px;min-width:0}.st8 .st-b i{flex:none;height:16px;min-width:4px;border:2px solid var(--tinte);box-shadow:inset 0 3px 0 #ffffff30,inset 0 -3px 0 #00000028}.st8 .st-b.aus{color:var(--blass)}.st8 .st-b.aus i{display:none}.st8 .st-b.an>span:first-child{color:var(--rot);font-weight:700}'+
 '.st8 .st-fest{position:sticky;top:-9px;z-index:2;background:var(--pap);margin:0 -4px;padding:6px 4px}.st8 .st-suche{display:flex;gap:7px}.st8 .st-suche label{flex:1;position:relative;min-width:0}.st8 .st-suche input{width:100%;height:46px;font:inherit;color:var(--tinte);background:#f8ecca;border:3px solid #412614;border-radius:0;padding:0 44px 0 10px;outline:0;-webkit-appearance:none;user-select:text;-webkit-user-select:text}.st8 .st-suche input:focus{border-color:#8e1f2a}.st8 .st-suche input::placeholder{color:var(--blass);opacity:1}.st8 .st-leeren{position:absolute;right:0;top:0;width:44px;height:46px;background:none;border:0}'+
 '.st8 .st-gew{flex:none;max-width:42%;height:46px;padding:0 9px;background:#f8ecca;border:3px solid #412614;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.st8 .st-gew.an{background:#412614;color:#fff4d8}'+
 '.st8 .st-sort{display:flex;gap:5px;margin-top:6px}.st8 .st-sort button{flex:1 1 auto;min-width:44px;height:44px;padding:0 3px;background:#f8ecca;border:3px solid #412614}.st8 .st-sort button[aria-pressed=true]{background:#412614;color:#fff4d8}'+
 '.st8 .st-stand{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:46px}.st8 .st-stand button{flex:none;min-height:44px;background:none;border:0;padding:0 4px;color:var(--rot);text-decoration:underline;text-underline-offset:3px}'+
 '.st8 .st-liste{position:relative}.st8 .st-r{position:absolute;left:0;right:0;top:0;height:'+HZ+'px;display:flex;border-top:2px dotted #b59a68}.st8 .st-r.an{background:#f8ecca}.st8 .st-r button{background:none;border:0;padding:0;height:100%}.st8 .st-h{flex:none;width:84px;display:flex;align-items:center;gap:5px;padding-left:2px!important}.st8 .st-k{flex:none;width:26px;height:26px;border:3px solid #412614;background:#f8ecca;position:relative}.st8 .st-r.an .st-k{background:#8e1f2a}.st8 .st-r.an .st-k::after{content:"";position:absolute;left:6px;top:1px;width:5px;height:11px;border:solid #fff4d8;border-width:0 4px 4px 0;transform:rotate(45deg)}.st8 .st-r.zu .st-k{background:#a8967a;border-color:#7a6a52}.st8 .st-h canvas{width:46px;height:42px;image-rendering:pixelated}'+
 '.st8 .st-w{flex:1;min-width:0;display:grid;grid-template-columns:1fr 58px 80px 18px;column-gap:6px;align-items:center;text-align:left;font-size:21px}.st8 .st-w>span{text-align:right;white-space:nowrap}.st8 .st-w>span:first-child{text-align:left;white-space:normal;line-height:.95;max-height:50px;overflow:hidden}.st8 .st-w b{display:block;font-weight:400;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.st8 .st-w small{display:block;font-size:17px;line-height:1;color:var(--ab)}.st8 .st-spalten{display:flex;color:var(--blass);font-size:17px;padding-bottom:2px}.st8 .st-spalten .st-w{font-size:17px}'+
 '.st8 .lh-fuss{flex-wrap:wrap}.st8 .st-summe{flex:1 0 100%;display:flex;justify-content:space-between;gap:8px;padding:0 3px}.st8 .st-summe b{white-space:nowrap}'+
 // Rückfrage und Auswahl: Zettel über allem, unten am Daumen. .l4u>.lh davor: lagerseite.js setzt dort z-index 3 und kann nach dieser Datei laden
 '.lh.st-tuch,.lh.st-ruf{display:flex!important}.lh.st-tuch,.l4u>.lh.st-tuch{z-index:9}.lh.st-ruf,.l4u>.lh.st-ruf{z-index:10}.lh.st-tuch{background:rgba(12,7,4,.66);justify-content:flex-end}.st-zettel{background:var(--pap,#efe0b6);border:3px solid #412614;box-shadow:inset 0 0 0 2px #b49c6c;padding:13px 13px 12px;max-height:88%;overflow:auto;width:100%;max-width:470px;margin:0 auto;overscroll-behavior:contain}.st-zettel h2{font-size:25px!important}.st-posten{list-style:none;margin:7px 0!important}.st-posten li{display:flex;justify-content:space-between;gap:8px;border-top:2px dotted #b59a68;padding:4px 2px}.st-posten li span:last-child{white-space:nowrap}.st-ges{display:flex;justify-content:space-between;align-items:baseline;border-top:3px solid #412614;padding-top:6px}.st-ges .lh-gross{font-size:42px}'+
 '.st-wahl{display:flex;gap:6px;margin:9px 0}.st-wahl button{flex:1;min-height:44px;background:#f8ecca;border:3px solid #412614;padding:0 4px}.st-wahl button[aria-pressed=true]{background:#412614;color:#fff4d8}.st-wahl.zwei{display:grid;grid-template-columns:1fr 1fr}.st-knoepfe{display:flex;gap:8px;margin-top:10px}.st-knoepfe .lh-k{flex:1}.st-knoepfe .rot{flex:1.6}.st-zettel button.lh-ort{width:100%;background:none;border:0;border-top:2px dotted #b59a68;text-align:left;min-height:46px}.st-zettel button.lh-ort.best{background:#f8ecca}.st-warn{color:var(--ab);margin-top:6px!important}'+
 '.lh.st-ruf{background:none;pointer-events:none;overflow:visible}.st-ruf .lh-meldung{bottom:112px;max-width:470px;margin:0 auto}'+
 // Vollbild: links oben liegt das Menü ☰ (vollbild.css), der Kopf macht ihm Platz wie der Kopf der Karten unter Tage. Gilt auch für die Seiten aus LH7, dort lag es über „Back“
 'html.vb3c #ludus4 .l4u>.lh .lh-kopf{height:auto;min-height:calc(var(--vbO) + 56px);padding:env(safe-area-inset-top) max(6px,var(--vbR)) 0 calc(var(--vbL) + 56px)}html.vb3c .lh .lh-fuss{padding-bottom:max(7px,env(safe-area-inset-bottom))}html.vb3c .st-zettel{padding-bottom:max(12px,env(safe-area-inset-bottom))}'+
 '@media(max-width:374px){.st8 .st-w{grid-template-columns:1fr 48px 68px 16px;column-gap:4px;font-size:20px}.st8 .st-h{width:80px}.st8 .st-b{grid-template-columns:128px 1fr}.st8 .st-sort{gap:4px}.st8 .st-sort button{padding:0 1px}}'+
 '@media(orientation:landscape) and (max-height:520px){.l4u>.lh:not([data-seite=keller]){grid-template-rows:auto 1fr auto}.st8 .lh-buehne{height:auto!important}.st8 .st-fest{position:static}.st-zettel{padding:8px 13px}.st-ruf .lh-meldung{bottom:12px}}'+
 '@media(min-width:900px) and (min-height:521px){.lh.st8{display:grid;grid-template:auto 1fr auto/1fr 470px}.st8 .lh-kopf{grid-area:1/1/2/3}.st8 .lh-buehne{grid-area:2/1/4/2;height:auto;border-bottom:0}.st8 .lh-rolle{grid-area:2/2}.st8 .lh-fuss{grid-area:3/2}.lh.st-tuch{justify-content:center}}';
function stil(){if(!D.getElementById('lh7Css')){var l=D.createElement('link');l.rel='stylesheet';l.href=BASIS+'lagerhalle/seiten.css'+VQ;l.id='lh7Css';D.head.appendChild(l)}if(!D.getElementById('lh8Stil')){var s=D.createElement('style');s.id='lh8Stil';s.textContent=STIL;D.head.appendChild(s)}}

// ══════ Öffnen, schließen ══════
var WILL=null;
function auf(o){o=o||{};if(!H()||!root.L4U)return false;if(!TX){bereit.then(function(){if(TX)auf(o)});return true}
 if(X){if(o.gew!==undefined)X.gew=o.gew||'';if(o.suche!==undefined)X.suche=String(o.suche||'');if(SORT.indexOf(o.sort)>=0)X.sort=o.sort;felder();laden(false);return true}
 if(!instanz()){WILL=o;if(!root.L4U.oeffne('lagerhalle')){WILL=null;return false}return true}
 baue(o,'halle');return true}
function herkunft(vorgabe){var A=LS(),s=A&&A.offen&&A.offen();if(!s)return{art:vorgabe};var r=D.querySelector('.l4u>.lh:not(.st8) .lh-rolle');s={art:'seite',tiefe:s.tiefe,seite:s.art,gew:s.gew,id:s.id,roll:r?r.scrollTop:0};A.zu();return s}
function baue(o,vor){var K=instanz(),von=o._von||(BESUCH&&BESUCH.von)||herkunft(vor);if(LS()&&LS().offen&&LS().offen())LS().zu();BESUCH=null;var feld=K&&K._cv()&&K._cv().closest('.l4u-feld'),ui=feld&&feld.parentNode;if(!ui)return false;stil();
 var el=D.createElement('div');el.className='lh st8';el.setAttribute('role','region');el.setAttribute('aria-label',t('titel'));
 el.innerHTML='<header class="lh-kopf"><button class="lh-k" data-st="zurueck">'+ESC(t('zurueck'))+'</button><h1>'+ESC(t('titel'))+'</h1><button class="lh-k schmal" data-st="zu" aria-label="'+ESC(t('zu'))+'">×</button></header><div class="lh-buehne"><button class="st-tipp" data-st="modius" aria-label="Modius"></button></div>'+
  '<div class="lh-rolle"><div class="st-oben"></div><div class="st-fest"><div class="st-suche"><label><input type="text" inputmode="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="40"><button class="st-leeren" data-st="leeren" aria-label="'+ESC(t('leeren'))+'" hidden>×</button></label><button class="st-gew" data-st="gew"></button></div><div class="st-sort" role="group">'+SORT.map(function(s){return '<button data-st="sort" data-v="'+s+'">'+ESC(t('sort.'+s))+'</button>'}).join('')+'</div></div><div class="st-stand"><span></span><button data-st="alle"></button></div><p class="lh-klein st-hinweis" hidden></p><div class="st-liste"></div></div><footer class="lh-fuss" hidden></footer>';
 var q=function(s){return el.querySelector(s)};
 X={K:K,ui:ui,el:el,feld:feld,neben:feld.nextSibling,von:von,cam:K.kamera(),nr:0,rolle:q('.lh-rolle'),oben:q('.st-oben'),fest:q('.st-fest'),feldS:q('input'),stand:q('.st-stand'),hinweis:q('.st-hinweis'),liste:q('.st-liste'),fuss:q('.lh-fuss'),gew:o.gew||'',suche:String(o.suche||''),sort:SORT.indexOf(o.sort)>=0?o.sort:'wert',an:o._an||{},alle:null,Z:[],pool:[],bilder:new Map(),A:[],echt:false};
 X.oben.innerHTML='<p class="lh-klein">'+ESC(t('laedt'))+'</p>';[X.fest,X.stand].forEach(function(e){e.hidden=true});
 ui.appendChild(el);q('.lh-buehne').insertBefore(feld,q('.st-tipp'));el.addEventListener('pointerdown',druck,true);el.addEventListener('click',klick);X.rolle.addEventListener('scroll',zeichnen,{passive:true});
 X.feldS.addEventListener('input',function(){X.suche=X.feldS.value;var a=root.performance.now();filtern();M.sucheMs=root.performance.now()-a});X.feldS.addEventListener('keydown',function(e){if(e.key!=='Escape')e.stopPropagation();if(e.key==='Enter')X.feldS.blur()});['keyup','keypress'].forEach(function(n){X.feldS.addEventListener(n,function(e){e.stopPropagation()})});
 X.feldS.addEventListener('focus',function(){platzSuche();var y=X.fest.offsetTop-6;if(X.rolle.scrollTop<y)X.rolle.scrollTop=y});
 felder();M.auf++;verlauf();var nr=X;if(X.K.zeige)X.K.zeige(null);nachher(function(){if(X===nr)blick()},4);laden(true,o._roll);return true}
// Eingang der Halle: Pult mit Waage und Kerze, Modius und der Lastkran
function blick(){if(!X)return;var c=X.K.kamera(),z=Math.max(.9,Math.min(3,Math.min(c.ch/104,c.cw/268)));H().fahre(342,Math.max(180,226-c.ch/2/z+12),z)}
function weg(){if(!X)return;var A=X;X=null;if(A.uhr)root.cancelAnimationFrame(A.uhr);if(A.feld.parentNode&&A.el.contains(A.feld)&&A.ui.isConnected&&instanz()===A.K)A.ui.insertBefore(A.feld,A.neben&&A.neben.parentNode===A.ui?A.neben:null);if(A.el.parentNode)A.el.parentNode.removeChild(A.el);
 A.bilder.forEach(function(c){c.width=c.height=0});if(root.L4LAGERREGAL&&!root.L4LAGERREGAL.offen())root.L4LAGERREGAL.frei()}
function schliessen(){if(!X)return;var c=X.cam,K=X.K;tuchZu();weg();verlauf();nachher(function(){if(instanz()===K&&!X&&!(LS()&&LS().offen&&LS().offen()))H().fahre(c.x,c.y,c.z)},4)}
// Dorthin, wo man herkam
function zurueck(){if(T){tuchZu();verlauf();return true}if(BESUCH)return heim();if(!X)return false;var v=X.von;
 if(v.art==='oben'){X.geht=true;verlauf();root.L4U.zu();return true}
 if(v.art==='seite'&&LS()){weg();if(v.seite==='liste'||v.tiefe>1)LS().gewoelbe(v.gew);if(v.seite==='ware'&&!LS().ware(v.id))LS().gewoelbe(v.gew);verlauf();if(v.roll)setTimeout(function(){var r=D.querySelector('.l4u>.lh:not(.st8) .lh-rolle');if(r&&!X)r.scrollTop=v.roll},260);return true}
 schliessen();return true}
// Eine Ware ansehen: die Seite aus LH7, zurück führt wieder hierher
function besuche(id){var A=LS();if(!A||!A.ware||!X)return;var v={von:X.von,o:{gew:X.gew,suche:X.suche,sort:X.sort,_an:X.an,_roll:X.rolle.scrollTop}};weg();if(A.ware(id)){BESUCH=v;verlauf()}else{v.o._von=v.von;baue(v.o)}}
function heim(){var b=BESUCH;if(!b)return false;BESUCH=null;if(!instanz())return false;b.o._von=b.von;baue(b.o);return true}

// ══════ Zurücktaste: ein eigener Eintrag über dem der Halle ══════
var IM=false,ERW=0,ERWBIS=0;
function verlauf(){var soll=!!(X&&!X.geht||T||BESUCH);if(soll&&!IM&&!ERW){try{root.history.pushState({lh8:1},'');IM=true}catch(x){}}else if(!soll&&IM){IM=false;ERW++;ERWBIS=root.performance.now()+1200;try{root.history.back()}catch(x){ERW--}setTimeout(function(){if(ERW&&root.performance.now()>=ERWBIS){ERW=0;verlauf()}},1300)}}
root.addEventListener('popstate',function(e){if(ERW){ERW--;e.stopImmediatePropagation();verlauf();return}if(!IM||e.state&&e.state.lh8)return;IM=false;e.stopImmediatePropagation();zurueck();verlauf()},true);
root.addEventListener('ludus4u:auf',function(e){if(!e.detail||e.detail.id!=='lagerhalle')return;var o=WILL;WILL=null;if(o)baue(o,'oben')});
root.addEventListener('ludus4u:zu',function(e){WILL=null;if(e.detail&&e.detail.id==='lagerhalle'){BESUCH=null;tuchZu();weg();verlauf()}});
root.addEventListener('keydown',function(e){if(e.key!=='Escape'||!(T||X||BESUCH))return;e.preventDefault();e.stopImmediatePropagation();if(X&&!T&&X.suche){X.suche='';felder();filtern();return}zurueck()},true);
// Beim Besuch einer Ware gehören deren Knöpfe Back und × uns: Back führt zur Übersicht, × in die Halle
root.addEventListener('click',function(e){if(!BESUCH||T)return;var b=e.target.closest&&e.target.closest('.lh:not(.st8) [data-lh]');if(!b)return;if(b.dataset.lh==='zurueck'){e.stopPropagation();e.preventDefault();heim()}else if(b.dataset.lh==='zu'){BESUCH=null;verlauf()}},true);
var lUhr=0;root.addEventListener('at3:lager',function(){if(BESUCH)setTimeout(function(){var s=BESUCH&&LS()&&LS().offen();if(BESUCH&&!BUCHT&&!T&&(!s||s.art!=='ware'))heim()},700);if(!X)return;clearTimeout(lUhr);lUhr=setTimeout(function(){if(X)laden(false)},200)});
root.addEventListener('resize',function(){if(X){var a=X;nachher(function(){if(X===a){blick();zeichnen()}})}});

// ══════ Inhalt ══════
function laden(neu,roll){var A=X,nr=++A.nr;return Promise.all([frage({was:'uebersicht'}),frage({was:'tage',n:TAGE}),alle(A.sort),frage({was:'preise',gruppe:0,n:3}),ochsen()]).then(function(a){if(X!==A||A.nr!==nr)return;A.ox=a[4];A.u=a[0]||{sorten:0,stueck:0,wert:0,gew:{}};A.tage=a[1]||[];A.alle=a[2]||[];A.echt=(a[3]||[]).length>=3;A.gewVon={};for(var g in A.u.gew)A.u.gew[g].plaetze.forEach(function(p){A.gewVon[p[0]]=g});
  oben();var leer=!A.u.sorten;A.fest.hidden=A.stand.hidden=leer;for(var id in A.an)if(!A.alle.some(function(e){return e.id===id&&e.frei>0}))delete A.an[id];felder();filtern(roll==null?A.rolle.scrollTop:roll)})}
function wertAm(T0,d){var w=null;for(var i=0;i<T0.length&&T0[i].tag<=d;i++)w=T0[i].wert;return w}
function oben(){var u=X.u,L=X.tage,h=Math.max(heute(),L.length?L[L.length-1].tag:0),g='',s='';
 if(L.length){var ab=Math.max(L[0].tag,h-7),alt=wertAm(L,ab),n=h-ab,d=u.wert-alt;if(n>0)s='<div class="st-plus"><b class="'+(d>0?'auf':d<0?'ab':'')+'">'+(d?pfeil(d>0?1:-1)+' '+zahl(Math.abs(d)):ESC(t('gleich')))+'</b><div class="lh-klein">'+ESC(mz('inTagen',n))+'</div></div>'}
 var t0=L.length?Math.max(L[0].tag,h-TAGE+1):h;
 if(h-t0>=2){var P=[],a=1/0,b=-1/0,i,w;for(i=t0;i<=h;i++){w=i===h?u.wert:wertAm(L,i);P.push(w);a=Math.min(a,w);b=Math.max(b,w)}var r=Math.max(b-a,Math.max(b,1)*.08),X1=function(i){return Math.round(i/(P.length-1)*354)},Y=function(w){return Math.round(54-(w-a)/r*44)},p='M0 '+Y(P[0]),f=P[P.length-1]>=P[0]?'#2f5a14':'#8e1f2a';for(i=1;i<P.length;i++)p+='H'+X1(i)+'V'+Y(P[i]);
  g='<svg class="st-kurve" viewBox="0 0 354 62" preserveAspectRatio="none" role="img" aria-label="'+ESC(t('kurve',{a:zahl(a),b:zahl(b)}))+'"><path d="'+p+'V62H0Z" fill="#b08a48" opacity=".45"/><path d="'+p+'" fill="none" stroke="'+f+'" stroke-width="4"/></svg><div class="st-achse lh-klein"><span>'+t('tag',{n:t0+1})+'</span><span>'+t('spanne',{a:zahl(a),b:zahl(b)})+'</span><span>'+t('heute')+'</span></div>'}
 else if(u.sorten)g='<p class="lh-klein" style="margin-top:5px">'+ESC(t('zuFrueh'))+'</p>';
 var B=Object.keys(u.gew).filter(function(k){return k!=='unlabelled'||u.gew[k].n}).sort(function(a,b){return u.gew[b].wert-u.gew[a].wert}),mx=Math.max(1,B.length?u.gew[B[0]].wert:1);
 X.oben.innerHTML='<div class="lh-klein">'+ESC(t('allesHier'))+'</div><div class="st-wert"><div class="lh-gross">'+ESC(t('gold',{g:zahl(u.wert)}))+'</div>'+s+'</div><div class="lh-klein">'+ESC(t('keinGold'))+'</div>'+g+
  (u.sorten?'<button class="st-balken" data-st="gew" aria-label="'+ESC(t('gewFrage'))+'">'+B.map(function(k){var w=u.gew[k].wert;return '<span class="st-b'+(w?'':' aus')+(k===X.gew?' an':'')+'"><span>'+ESC(t('gewoelbe.'+k))+'</span><span><i style="width:calc((100% - 62px)*'+(w/mx).toFixed(3)+');background:'+(FARBE[k]||FARBE.unlabelled)+'"></i>'+(w?zahl(w):'–')+'</span></span>'}).join('')+'</button>':'<div class="lh-leer"><h2>'+ESC(TX.leer[0])+'</h2><p>'+ESC(TX.leer[1])+'</p></div>')}
function pfeil(v){return '<svg class="lh-pf" style="display:inline-block" viewBox="0 0 16 12" role="img" aria-label="'+ESC(t(v>0?'steigt':v<0?'faellt':'gleich'))+'">'+(v>0?'<path fill="#2f5a14" d="M7 0h2v2h2v3h2v3h2v3H1V8h2V5h2V2h2z"/>':v<0?'<path fill="#8e1f2a" d="M1 1h14v3h-2v3h-2v3H9v2H7v-2H5V7H3V4H1z"/>':'<path fill="#8a6a44" d="M3 5h10v2H3z"/>')+'</svg>'}
// Felder nach dem Zustand richten, ohne den Fokus der Suche zu verlieren
function felder(){if(!X)return;if(X.feldS.value!==X.suche)X.feldS.value=X.suche;X.feldS.placeholder=X.u?mz('suche',X.u.sorten):'';X.feldS.setAttribute('aria-label',t('sucheL'));var g=X.fest.querySelector('.st-gew');g.textContent=X.gew?t('gewoelbe.'+X.gew)+' ×':t('gewAlle');g.classList.toggle('an',!!X.gew);[].forEach.call(X.fest.querySelectorAll('[data-st=sort]'),function(b){b.setAttribute('aria-pressed',String(b.dataset.v===X.sort))})}
// Suche und Gewölbe sieben die fertige Reihenfolge, der Weltkern wird dafür nicht gefragt
function filtern(roll){if(!X||!X.alle)return;var s=X.suche.trim().toLowerCase(),w=0;X.fest.querySelector('.st-leeren').hidden=!X.suche;X.Z=X.alle.filter(function(e){return(!X.gew||X.gewVon[e.id]===X.gew)&&(!s||(e.id+' '+e.id.replace(/-/g,' ')+' '+e.name+' '+name(e)).toLowerCase().indexOf(s)>=0)});X.Z.forEach(function(e){w+=e.wert});
 X.stand.firstChild.textContent=X.Z.length?mz('zeilen',X.Z.length,{g:zahl(w)}):s?t('nichts',{s:X.suche.trim()}):t('gewLeer');X.hinweis.hidden=!(X.sort==='steigt'&&!X.echt&&X.Z.length);X.hinweis.textContent=t('steigtFrueh');
 X.liste.style.height=X.Z.length*HZ+'px';platzSuche();X.stempel=(X.stempel|0)+1;if(roll!=null)X.rolle.scrollTop=roll;else if(X.rolle.scrollTop>X.fest.offsetTop&&!X.fest.hidden)X.rolle.scrollTop=X.fest.offsetTop-6;haken();zeichnen()}
// Beim Suchen steht das Feld oben, auch bei wenigen Treffern: unten liegt die Tastatur des Handys
function platzSuche(){X.liste.style.minHeight=X.suche||D.activeElement===X.feldS?Math.max(0,X.rolle.clientHeight-X.fest.offsetHeight-60)+'px':''}
function zeichnen(){if(!X||!X.alle)return;var a0=root.performance.now(),y=X.rolle.scrollTop-X.liste.offsetTop,h=X.rolle.clientHeight,a=Math.max(0,Math.floor(y/HZ)-1),b=Math.min(X.Z.length,Math.ceil((y+h)/HZ)+1),n=Math.max(X.pool.length,Math.ceil(h/HZ)+3),i,p;
 while(X.pool.length<n){p=D.createElement('div');p.className='st-r';p.innerHTML='<button class="st-h" data-st="haken"><i class="st-k"></i><canvas width="46" height="42"></canvas></button><button class="st-w" data-st="ware"><span></span><span></span><span></span><span></span></button>';p.hidden=true;X.liste.appendChild(p);X.pool.push({el:p,i:-1,s:0})}
 for(i=0;i<n;i++){p=X.pool[i];if(p.i>=0&&(p.i<a||p.i>=b||p.i%n!==i)){p.i=-1;p.el.hidden=true}}
 for(i=a;i<b;i++){p=X.pool[i%n];if(p.i!==i||p.s!==X.stempel)zeile(p,i)}
 M.zeilen=b-a;M.malMs=root.performance.now()-a0;if(X.A.length&&!X.uhr)X.uhr=root.requestAnimationFrame(bilder)}
function zeile(p,i){var e=X.Z[i],el=p.el,h=el.firstChild,w=el.lastChild,S=w.children,an=!!X.an[e.id],k=e.frei<e.m?t('gesperrt',{n:zahl(e.m-e.frei)}):X.sort==='beute'&&e.beute?t('beute',{n:zahl(e.beute)}):'';p.i=i;p.s=X.stempel;el.hidden=false;el.dataset.id=e.id;el.style.transform='translateY('+i*HZ+'px)';el.classList.toggle('an',an);el.classList.toggle('zu',!e.frei);h.disabled=!e.frei;h.setAttribute('aria-pressed',String(an));h.setAttribute('aria-label',t('haken',{w:name(e)}));
 S[0].innerHTML=k?'<b>'+ESC(name(e))+'</b><small>'+ESC(k)+'</small>':ESC(name(e));S[1].textContent=zahl(e.m);S[2].textContent=t('g',{g:zahl(e.wert)});S[3].innerHTML=X.echt?pfeil(e.pfeil):'';
 var key=e.id+':'+stufe(e.m),c=h.lastChild,g=c.getContext('2d'),b=X.bilder.get(key);p.b=key;g.clearRect(0,0,46,42);if(b)g.drawImage(b,0,0);else X.A.push([p,key,e.id,e.m])}
function stufe(m){return m>=1000?5:m>=200?4:m>=50?3:m>=10?2:1}
function bilder(){if(!X)return;X.uhr=0;var bis=root.performance.now()+5,a,b;while((a=X.A.pop())){if(a[0].b!==a[1]||a[0].i<0)continue;b=X.bilder.get(a[1]);if(!b){b=root.L4LAGERREGAL.bildchen(a[2],a[3],stufe(a[3]),46,42);X.bilder.set(a[1],b);if(X.bilder.size>70){var k=X.bilder.keys().next().value,q=X.bilder.get(k);q.width=q.height=0;X.bilder.delete(k)}}a[0].el.firstChild.lastChild.getContext('2d').drawImage(b,0,0);if(root.performance.now()>bis)break}
 if(X.A.length)X.uhr=root.requestAnimationFrame(bilder);else{var A=X;clearTimeout(A.frei);A.frei=setTimeout(function(){if(X===A&&!A.A.length&&!root.L4LAGERREGAL.offen())root.L4LAGERREGAL.frei()},1500)}}

// ══════ Anhaken ══════
function gewaehlt(){return X&&X.alle?X.alle.filter(function(e){return X.an[e.id]&&e.frei>0}):[]}
// Wie viel trägt der n-te Karren? Freie Ochsen zuerst (so schlägt es die Karrenansicht vor), sonst vier Männer
function ochsen(){var k=kern();return k&&k.ochsen&&!/[?&]mv7b1?=0\b/.test(root.location&&root.location.search||'')?leise(k.ochsen()).then(function(a){return(a&&a.tiere||[]).filter(function(o){return o.zug&&!o.frei&&o.last>0&&(o.wohnt==='stall'||o.wohnt==='pen'||o.wohnt==='road')}).map(function(o){return o.last})}):Promise.resolve([])}
function karrenZahl(st,ox,je){var n=0;while(st>0&&n<5){st-=ox&&ox[n]||je||60;n++}return Math.max(1,n)}
function haken(){var L=gewaehlt(),st=0,g=0,offen=X.Z.filter(function(e){return e.frei>0}),alleAn=offen.length&&offen.every(function(e){return X.an[e.id]}),b=X.stand.lastChild,war=X.fuss.hidden;b.textContent=t(alleAn?'keine':'alle');b.hidden=!offen.length;b.dataset.v=alleAn?'0':'1';
 L.forEach(function(e){st+=e.frei;g+=gold(e,e.frei)});X.fuss.hidden=!L.length;if(!L.length)return;var n=karrenZahl(st,X.ox);
 X.fuss.innerHTML='<div class="st-summe"><span>'+ESC(mz('sorten',L.length)+', '+mz('stueck',st))+'</span><b>'+ESC(t('gold',{g:zahl(g)}))+'</b></div><button class="lh-k" data-st="verkaufen"'+(BUCHT?' disabled':'')+'>'+ESC(t('verkaufen'))+'</button><button class="lh-k rot" data-st="laden"'+(BUCHT||!root.L4KARREN||!root.L4KARREN.vorwahl?' disabled':'')+'>'+ESC(mz('laden',n))+'</button>';
 return war}
function hakenAn(id,el){if(X.an[id])delete X.an[id];else X.an[id]=1;var neu=haken();X.pool.forEach(function(p){if(p.i>=0&&X.Z[p.i].id===id){p.el.classList.toggle('an',!!X.an[id]);p.el.firstChild.setAttribute('aria-pressed',String(!!X.an[id]))}});
 if(neu&&el){var u=el.getBoundingClientRect().bottom-X.rolle.getBoundingClientRect().bottom;if(u>0)X.rolle.scrollTop+=u+4}}

// ══════ Zettel (Rückfrage, Auswahl) und Zuruf ══════
function wirt(){var r=instanz()&&D.querySelector('.l4u');if(r)return r;var c=root.L4&&root.L4._cv&&root.L4._cv();return c?c.parentNode:D.body}
function tuch(html,tun){tuchZu();stil();if(RUF&&RUF.parentNode)RUF.parentNode.removeChild(RUF);RUF=null;var el=D.createElement('div');el.className='lh st-tuch';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.innerHTML='<div class="st-zettel">'+html+'</div>';wirt().appendChild(el);T={el:el,tun:tun,seit:root.performance.now()};el.addEventListener('pointerdown',druck,true);el.addEventListener('click',function(e){e.stopPropagation();if(!T||T.el!==el)return;if(e.target===el){if(root.performance.now()-T.seit>400)zurueck();return}var b=knopf(e);if(!b)return;if(b.dataset.st==='nein'){zurueck();return}T.tun(b)});verlauf();return T}
function tuchZu(){if(!T)return;var a=T;T=null;if(a.el.parentNode)a.el.parentNode.removeChild(a.el);if(a.zu)a.zu()}
var RUF=null,rUhr=0;
function ruf(s){if(RUF&&RUF.parentNode)RUF.parentNode.removeChild(RUF);stil();RUF=D.createElement('div');RUF.className='lh st-ruf';RUF.setAttribute('role','status');RUF.innerHTML='<div class="lh-meldung">'+s+'</div>';wirt().appendChild(RUF);clearTimeout(rUhr);rUhr=setTimeout(function(){if(RUF&&RUF.parentNode)RUF.parentNode.removeChild(RUF);RUF=null},Math.max(3400,s.length*60))}
// Doppeltes Tippen: der zweite Finger darf nicht den Knopf treffen, der gerade erst unter ihm erschienen ist
var DRUCK=null;function druck(e){DRUCK={b:e.target.closest('button'),z:e.timeStamp>0?Math.min(e.timeStamp,root.performance.now()):root.performance.now()}}
function knopf(e){var b=e.target.closest&&e.target.closest('button');if(!b||b.disabled)return null;if(e.detail&&(!DRUCK||DRUCK.b!==b||T&&DRUCK.z-T.seit<350))return null;DRUCK=null;return b}
function klick(e){if(!X||T)return;var b=knopf(e);if(!b)return;var id=b.parentNode.dataset.id;
 switch(b.dataset.st){case 'zurueck':zurueck();break;case 'zu':schliessen();break;case 'modius':modius();break;case 'leeren':X.suche='';felder();filtern();X.feldS.focus();break;
  case 'gew':if(X.gew&&b.classList.contains('st-gew')){X.gew='';felder();oben();filtern()}else gewWahl();break;
  case 'sort':if(X.sort!==b.dataset.v){X.sort=b.dataset.v;felder();var A=X,nr=++A.nr;alle(A.sort).then(function(L){if(X===A&&A.nr===nr&&L){A.alle=L;filtern()}})}break;
  case 'alle':X.Z.forEach(function(q){if(b.dataset.v==='1'&&q.frei>0)X.an[q.id]=1;else delete X.an[q.id]});haken();X.stempel++;zeichnen();break;
  case 'haken':hakenAn(id,b.parentNode);break;case 'ware':besuche(id);break;
  case 'verkaufen':verkaufe(gewaehlt().map(function(q){return{id:q.id,m:q.frei}}));break;case 'laden':wohin(gewaehlt().map(function(q){return{id:q.id,m:q.frei}}));break}}
function modius(){root.dispatchEvent(new CustomEvent('ludus4u:tap',{cancelable:true,detail:{karte:'lagerhalle',id:'lh-ein-modius'}}))}
function gewWahl(){var u=X.u,L=Object.keys(u.gew).filter(function(k){return k!=='unlabelled'||u.gew[k].n});tuch('<h2>'+ESC(t('gewFrage'))+'</h2><div class="st-wahl zwei">'+L.map(function(k){return '<button data-st="g" data-v="'+k+'" aria-pressed="'+(k===X.gew)+'">'+ESC(t('gewoelbe.'+k))+'<br><span class="lh-klein" style="color:inherit">'+zahl(u.gew[k].n)+' · '+ESC(t('g',{g:zahl(u.gew[k].wert)}))+'</span></button>'}).join('')+'</div><div class="st-knoepfe"><button class="lh-k" data-st="g" data-v="">'+ESC(t('gewAlle'))+'</button></div>',function(b){var v=b.dataset.v;tuchZu();verlauf();if(X){X.gew=v;felder();oben();filtern()}})}

// ══════ Verkauf am Stand ══════
// posten = [{id, name, n, m, wert, frei, g}] aus dem Bestand von jetzt; teil: alles, die Hälfte, eins behalten
function rechne(will,L,teil){var P=[],s={n:0,g:0,letzt:[]};will.forEach(function(w){var e=L.filter(function(q){return q.id===w.id})[0];if(!e)return;var n=Math.min(Math.floor(+w.m)||0,e.frei);if(teil==='halb')n=Math.ceil(n/2);else if(teil==='eins')n=Math.min(n,e.m-1);if(n<1)return;var g=gold(e,n);P.push({id:e.id,name:name(e),n:n,m:e.m,wert:e.wert,g:g});s.n+=n;s.g+=g;if(n===e.m)s.letzt.push(name(e))});s.P=P;return s}
function gleich(a,b){return a.g===b.g&&a.P.length===b.P.length&&a.P.every(function(p,i){var q=b.P[i];return p.id===q.id&&p.n===q.n&&p.g===q.g})}
function sauber(L){var da={};return(Array.isArray(L)?L:[]).filter(function(w){return w&&typeof w.id==='string'&&w.m>0&&!da[w.id]&&(da[w.id]=1)})}
function verkaufe(L){var k=kern(),will=sauber(L);if(!TX||!k||!k.befehl||!k.lagerhalle||!will.length)return false;if(BUCHT||T)return true;BUCHT=true;
 alle().then(function(A){BUCHT=false;if(!A){ruf(ESC(t('stumm')));return}var s=rechne(will,A,'alles');if(!s.P.length){ruf(ESC(t('allesGesperrt')));return}if(s.g>=FRAG_AB||s.letzt.length)rueckfrage(will,A);else buche(will,s,'alles')},function(){BUCHT=false});return true}
function rueckfrage(will,A,teil,satz){var s,spruch=reihum('spruch'),mehr=rechne(will,A,'alles').P.some(function(p){return p.n>1});teil=teil||'alles';
 function html(){s=rechne(will,A,teil);var P=s.P.slice().sort(function(a,b){return b.g-a.g}),z=P.slice(0,P.length>6?5:6),rest=P.slice(z.length),rg=0;rest.forEach(function(p){rg+=p.g});
  return '<h2>'+ESC(t('frage'))+'</h2>'+(satz?'<p class="st-warn">'+ESC(satz)+'</p>':'')+'<ul class="st-posten">'+z.map(function(p){return '<li><span>'+zahl(p.n)+' × '+ESC(p.name)+'</span><span>'+ESC(t('g',{g:zahl(p.g)}))+'</span></li>'}).join('')+(rest.length?'<li><span>'+ESC(mz('undMehr',rest.length))+'</span><span>'+ESC(t('g',{g:zahl(rg)}))+'</span></li>':'')+'</ul><div class="st-ges"><span>'+ESC(mz('stueck',s.n))+'</span><span class="lh-gross">'+ESC(t('gold',{g:zahl(s.g)}))+'</span></div>'+
   (mehr?'<div class="st-wahl" role="group">'+['alles','halb','eins'].map(function(q){return '<button data-st="teil" data-v="'+q+'" aria-pressed="'+(q===teil)+'">'+ESC(t('teil.'+q))+'</button>'}).join('')+'</div>':'')+
   (s.letzt.length?'<p class="lh-klein">'+ESC(s.letzt.length>2?t('letzteN',{n:s.letzt.length}):t('letzte',{w:s.letzt.join(' & ')}))+'</p>':'')+'<p style="margin-top:6px">“'+ESC(spruch)+'”</p><div class="st-knoepfe"><button class="lh-k" data-st="nein">'+ESC(t('nein'))+'</button><button class="lh-k rot" data-st="ja"'+(s.P.length?'':' disabled')+'>'+ESC(t('ja',{g:zahl(s.g)}))+'</button></div>'}
 var Z=tuch(html(),function(b){if(b.dataset.st==='teil'){teil=b.dataset.v;Z.el.firstChild.innerHTML=html();return}if(b.dataset.st!=='ja'||BUCHT)return;[].forEach.call(Z.el.querySelectorAll('button'),function(q){q.disabled=true});buche(will,s,teil)})}
// Noch einmal fragen, vergleichen, dann erst buchen. Danach zählt, was wirklich aus dem Lager ist
function buche(will,s,teil){if(BUCHT)return;var k=kern();BUCHT=true;var fertig=function(){BUCHT=false;if(X)haken()},vor=null;
 alle().then(function(A){var j=A&&rechne(will,A,teil);if(!A)throw 0;if(!gleich(j,s)){fertig();if(j.P.length)rueckfrage(will,A,teil,t('bewegt'));else{tuchZu();verlauf();ruf(ESC(t('allesGesperrt')))}return}
  vor=A;return schub(k,s.P,0).then(function(){return alle()}).then(function(N){var g=0,n=0,W={};(N||[]).forEach(function(e){W[e.id]=e});s.P.forEach(function(p){var e=W[p.id];n+=p.m-(e?e.m:0);g+=p.wert-(e?e.wert:0)});M.verkauft+=n;M.gold+=g;tuchZu();if(X)X.an={};
   fertig();verlauf();if(X)laden(false);if(n<1)ruf(ESC(t('ging')));else ruf('<b>'+ESC(t('verkauft',{n:zahl(n),g:zahl(g)}))+'</b><br>'+ESC(reihum('danach')))})}).catch(function(e){tuchZu();fertig();verlauf();ruf(ESC(t('stumm')));if(e&&root.console)console.warn('LH8:',e)})}
// Der Weltkern hält höchstens 256 wartende Befehle: in Schüben, der nächste erst, wenn der letzte gebucht ist
function schub(k,P,ab){if(ab>=P.length)return Promise.resolve();var L=P.slice(ab,ab+SCHUB),l=L[L.length-1],bis=root.performance.now()+8000;L.forEach(function(p){k.befehl('lagerVerkauf',{id:p.id,n:p.n})});
 return(function sieh(){return warte(50).then(function(){return frage({was:'ware',id:l.id})}).then(function(w){if(w&&w.m<l.m)return schub(k,P,ab+SCHUB);if(root.performance.now()>bis)return null;return sieh()})})()}

// ══════ Auf Karren ══════
function freieKarren(){var k=kern(),F=k&&k.zustand&&k.zustand.fuhren&&k.zustand.fuhren.f||[],n=0;for(var i=0;i<5;i++)if(!F[i]||!F[i].stand)n++;return n}
function stunden(tk){var h=Math.max(1,Math.round(tk/500));return h>=24?t('zeitT',{n:Math.round(h/24*10)/10}):t('zeitH',{n:h})}
function alleFort(){var k=kern(),F=k.zustand.fuhren.f||[],a=1/0;F.forEach(function(f){if(f&&f.stand&&f.zurueck>0)a=Math.min(a,f.zurueck)});return t('alleFort')+(a<1/0?' '+t('erster',{h:stunden(a-(k.zustand.tick|0))}):'')}
// Was darf mit: frei, kein lebendes Tier (dieselbe Liste wie in LH7), das Wertvollste zuerst
function ladung(will,A,nie){var P=[],raus=0;will.forEach(function(w){var e=A.filter(function(q){return q.id===w.id})[0],n=e?Math.min(Math.floor(+w.m)||0,e.frei):0;if(n<1)return;if(nie&&nie.indexOf(w.id)>=0){raus++;return}P.push({id:w.id,m:n,s:e.wert/e.m,g:gold(e,n),e:e})});P.sort(function(a,b){return b.s-a.s||(a.id<b.id?-1:1)});P.raus=raus;return P}
function vorbereiten(will){var k=kern();return Promise.all([alle(),k.fuhrZiele?leise(k.fuhrZiele()):null,ochsen()]).then(function(a){var G=a[1]&&a[1].grenzen||{};return{P:ladung(will,a[0]||[],G.nie),Z:(a[1]&&a[1].ziele||[]).filter(function(z){return z.offen}),je:(G.zieher||4)*(G.jeKopf||15),ox:a[2]}})}
function lade(L,ort){var k=kern(),will=sauber(L),W=root.L4KARREN;if(!TX||!k||!k.lagerhalle||!W||!W.vorwahl||!will.length)return false;if(BUCHT||T)return true;if(!freieKarren()){ruf(ESC(alleFort()));return true}BUCHT=true;
 vorbereiten(will).then(function(q){BUCHT=false;if(!q.P.length){ruf(ESC(t(q.P.raus?'nie':'allesGesperrt')));return}hinauf(q.P,ort)},function(){BUCHT=false;ruf(ESC(t('stumm')))});return true}
function hinauf(P,ort){var o={lad:P.map(function(p){return{id:p.id,m:p.m}}),ort:ort==null?null:ort,text:TX.karren};function los(){if(!root.L4KARREN.vorwahl(o))ruf(ESC(t('alleFort')))}
 BESUCH=null;if(!instanz()){los();return}root.addEventListener('ludus4u:zu',function g(){root.removeEventListener('ludus4u:zu',g);setTimeout(los,0)});root.L4U.zu()}
// Der Marktkern nennt höchstens 16 Waren je Frage: mehrere Fragen, eine Antwort
function angebot(K2,ort,W){var F=[],i;for(i=0;i<W.length;i+=16)F.push(leise(K2.hebel({op:'angebot',k:ort,l:W.slice(i,i+16)})));return Promise.all(F).then(function(A){var h=null;A.forEach(function(a){if(!a||!a.heb||!a.heb.w)return;if(!h)h=Object.assign({},a.heb,{w:{}});Object.assign(h.w,a.heb.w)});return h})}
// Wohin mit der Auswahl? Für die Menge, die auf die freien Karren passt, die drei besten Orte und zum Vergleich der eigene Stand
function wohin(will){var fr=freieKarren();if(BUCHT||T)return;if(!fr){ruf(ESC(alleFort()));return}BUCHT=true;if(X)haken();
 vorbereiten(will).then(function(q){BUCHT=false;if(X)haken();if(!X)return;if(!q.P.length){ruf(ESC(t(q.P.raus?'nie':'allesGesperrt')));return}
  var ges=0,platz=0,i,F=[],st=0;for(i=0;i<fr;i++)platz+=q.ox[i]||q.je;var r=platz;q.P.forEach(function(p){ges+=p.m;var n=Math.min(p.m,r);if(n>0){r-=n;F.push({id:p.id,m:n});st+=gold(p.e,n)}});var mit=platz-r,n=Math.min(fr,karrenZahl(mit,q.ox,q.je)),W=F.map(function(e){return e.id}),wahl=q.Z.length?q.Z[0].ort:null,O=null,still=false;
  function html(){return '<h2>'+ESC(t('wohin'))+'</h2><p class="lh-klein">'+ESC(mz('gehtMit',n,{m:zahl(mit)}))+(mit<ges?' '+ESC(t('bleibt',{m:zahl(ges-mit)})):'')+(q.P.raus?' '+ESC(mz('tiere',q.P.raus)):'')+'</p>'+
   (!q.Z.length?'<p style="margin-top:8px">'+ESC(t('keinOrt'))+'</p>':!O?'<p style="margin-top:8px">'+ESC(t('fragt'))+'</p>':'<div style="margin-top:8px">'+O.map(function(o){return '<button class="lh-ort'+(o.ort===wahl?' best':'')+'" data-st="ort" data-v="'+o.ort+'" aria-pressed="'+(o.ort===wahl)+'"><div>'+ESC(o.name)+(o.kennt<W.length?'<br><span class="lh-klein">'+ESC(t('nimmt',{a:o.kennt,b:W.length}))+'</span>':'')+'</div><span>'+(o.tage>0?t('tage',{n:o.tage.toFixed(1)}):ESC(t('nah')))+'</span><b>'+(o.gold==null?'?':'~'+t('g',{g:zahl(o.gold)}))+'</b></button>'}).join('')+'<div class="lh-ort"><div>'+ESC(t('stand'))+'</div><span>'+ESC(t('hier'))+'</span><b>'+t('g',{g:zahl(st)})+'</b></div></div>'+(still?'<p class="lh-klein">'+ESC(t('still'))+'</p>':''))+
   '<div class="st-knoepfe"><button class="lh-k" data-st="nein">'+ESC(t('nein'))+'</button><button class="lh-k rot" data-st="los"'+(q.Z.length?'':' disabled')+'>'+ESC(mz('laden',n))+'</button></div>'}
  var Z=tuch(html(),function(b){if(b.dataset.st==='ort'){wahl=+b.dataset.v;Z.el.firstChild.innerHTML=html();return}if(b.dataset.st==='los'){tuchZu();hinauf(q.P,wahl)}});
  var K2=markt(),AP=root.AT3LAGERPREIS;Promise.all(q.Z.map(function(z){return K2&&K2.hebel&&AP?Promise.race([angebot(K2,z.ort,W),warte(5000)]):null})).then(function(A){var L=[];A.forEach(function(a,i){var h=a,z=q.Z[i],g=0,kn=0;if(!h)return;F.forEach(function(e){if(h.w[e.id])kn++;g+=AP.erloes(h,e.id,e.m)});if(kn)L.push({ort:z.ort,name:z.name,tage:Math.round(z.t*10/TAG)/10,gold:g,kennt:kn})});L.sort(function(a,b){return b.gold-a.gold||a.tage-b.tage});
   if(!L.length){still=q.Z.length>0;L=q.Z.slice(0,3).map(function(z){return{ort:z.ort,name:z.name,tage:Math.round(z.t*10/TAG)/10,gold:null,kennt:99}})}O=L.slice(0,3);if(O.length)wahl=O[0].ort;if(T===Z)Z.el.firstChild.innerHTML=html()})},function(){BUCHT=false;if(X)haken();ruf(ESC(t('stumm')))})}

var bereit=root.fetch(BASIS+'sprache/stockpile-en.json'+VQ).then(function(r){if(!r.ok)throw new Error('stockpile-en.json '+r.status);return r.json()}).then(function(j){TX=j;stil()}).catch(function(e){if(root.console)console.warn('LH8 texts:',e)});
root.L4STOCK={auf:auf,verkaufe:verkaufe,lade:lade,zu:schliessen,zurueck:zurueck,bereit:bereit,mess:M,texte:function(){return TX},
 offen:function(){return X?{gew:X.gew,suche:X.suche,sort:X.sort,n:X.Z.length,an:Object.keys(X.an).length,von:X.von.art,tuch:!!T}:null},besuch:function(){return !!BESUCH},frage:function(){return !!T},bucht:function(){return BUCHT},
 probe:function(o){PROBE=o||null}};      // nur für Bilder und Tests: {kern, karte, tag}
})(typeof self!=='undefined'?self:this);
