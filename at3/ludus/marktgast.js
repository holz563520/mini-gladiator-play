// WAS DIE DATEI TUT: Gesichter am Markt (MARKT_FAHRPLAN.md, Schritt MV3): self.AT3MARKTGAST. Wer zum Markt reist, ist überall derselbe Mensch: Porträt, Figur am Stand (kunden.js), Auskunft auf der
// Weltkarte und Stadtansicht kommen aus derselben Person (Weltkern, stadtleute.js, Ort und Nummer aus marktreise.js) und demselben Aussehen (stadtfigur.js figur).
// · Karte am Markt: sprechendes Porträt (nahaufnahme.js), Name, Beruf, Heimat, Reisegrund, was er gerade tut, Geldbeutel, alle weiteren Angaben aus dem Stadtprofil, „Show home“.
// · Auskunft auf der Weltkarte: dieselbe Person mit „On the way to your market“ bzw. Heimweg und Einkauf.
// · „Show home“ springt zu seinem Haus (heimZeigen in spiel.js), eine Leiste am unteren Rand führt mit „Back to the market“ genau zu ihm zurück. So lange steht die Weltuhr (uhrHalt wie bei
//   Groms Rückblende) und der Platz hält still (AT3KUNDEN.halt), sonst wäre er inzwischen gegangen. Wer ohne Bett ist, dessen Ort wird gezeigt.
// · Stammkunden: Wer schon einmal hier gekauft hat (p.gekauft, MV1), wird auf der Karte erkannt und grüßt am Stand mit dem Stück von damals.
// Hier wird nichts gerechnet und nichts gespeichert, nur gelesen. Alle Haken kommen über start(o) aus spiel.js. Kosten: nichts je Bild; eine Frage an den Weltkern je Karte, ein Blick alle 0,5 s,
// solange sie offen ist. Notausschalter ?mv3=0 und ?mv=0: Karte und Figuren wie nach MV1.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,TAG=12000,STUNDE=500,AUS=/[?&]mv3?=0\b/.test(root.location&&root.location.search||'');
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function fuell(s,w){return w?String(s).replace(/\{(\w+)\}/g,function(m,n){return w[n]!=null?w[n]:m}):String(s)}

// ══════ Rechnung (auch für Node) ══════
// Stammkunde: Käufe vor dem Spieltag des jetzigen Besuchs. → null | {n, tag, s (letztes Stück)}
function stamm(p,heute){var L=(p&&p.gekauft||[]).filter(function(g){return g.tag<heute});if(!L.length)return null;var l=L[0];L.forEach(function(g){if(g.tag>=l.tag)l=g});return{n:L.length,tag:l.tag,s:l}}
// Was er von diesem Besuch heimträgt: [Stücke], Gold
function einkauf(p,heute){var L=(p&&p.gekauft||[]).filter(function(g){return g.tag>=heute});return{L:L,gold:L.reduce(function(s,g){return s+(g.gold|0)},0)}}
// Lage als [Textschlüssel, Werte]. b = Eintrag aus marktBesucher (oder null), f = {st, k} aus kunden.js (oder null), was(Stücke) → Text
function lage(b,f,tick,was){var k=f&&f.k;
 if(f&&f.st!=='weg'&&f.st!=='draussen'){var hd=k.handel;if(f.hat)return hd?['lage.handel',{s:hd.schild,g:k.gold,was:was(k.kauft)}]:['lage.kauft',{g:k.gold,was:was(k.kauft)}];if(f.st==='zahlt')return['lage.zahlt'];if(k.kam===1&&!k.kauft.length&&(!hd||f.st==='geht'))return hd?['lage.geplatzt',{s:hd.schild}]:['lage.nichts'];      /* MV12 */
  return[f.st==='kommt'?'lage.kommt':f.st==='geht'?'lage.geht':'lage.schaut']}
 if(k&&k.kam===1)return k.handel?k.kauft.length?['lage.handel',{s:k.handel.schild,g:k.gold,was:was(k.kauft)}]:['lage.geplatzt',{s:k.handel.schild}]:k.kauft.length?['lage.kauft',{g:k.gold,was:was(k.kauft)}]:['lage.nichts'];
 if(!b)return['lage.daheim'];if(b.stand===2)return['lage.fort'];if(b.stand===0)return['weg.hin'];
 var h=Math.round((b.ab-tick)/STUNDE);return h<1?['lage.platz0']:['lage.platz',{h:h}]}
function hash(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);return h>>>0}
// feste Zeile je Besuch (kein Zufall: dieselbe Karte sagt immer dasselbe)
function zeile(L,key){return L&&L.length?L[hash(key)%L.length]:''}
var RE={stamm:stamm,einkauf:einkauf,lage:lage,zeile:zeile,hash:hash,TAG:TAG};
if(NODE){module.exports=RE;return}

// ══════ Hauptkern ══════
var D=root.document,L4=root.L4,O=null,TX=null,LT=null,GN=null,SEIT=0,WACHT=0,OFFEN=null,NR=0,FIG=new Map(),MERK=new Map(),HEIM=null;
function t(k,w){return TX&&TX[k]!=null?fuell(TX[k],w):''}
function l(k,w){return LT&&LT[k]!=null?fuell(LT[k],w):''}
function an(){return !AUS&&!!(O&&O.kern())}
function tick(){var K=O&&O.kern();return K&&K.zustand?K.zustand.tick|0:0}
var TP=null;
function texte(){return TP||(TP=Promise.all([O.json('sprache/marktgast-en.json'),O.json('sprache/leute-en.json'),O.json('daten/gebaeude.json'),O.skript('stadtfigur.js','AT3STADTFIGUR'),O.skript('herrscher.js','AT3HERRSCHER')]).then(function(r){TX=r[0];LT=r[1].texte;GN={barracks:'Barracks'};
  (r[2].gebaeude||r[2]).forEach(function(g){GN[g.id]=g.name})},function(e){TP=null;throw e}))}
// Person frisch aus dem Weltkern: {p, name, ort, punkt}
function person(k,pid){return Promise.all([texte(),O.kern().leute({frage:'person',k:k,nr:pid,dwi:1})]).then(function(r){var a=r[1];if(!a||a.fehler||!a.person)throw new Error(a&&a.fehler||'person');
  var x={p:a.person,name:root.AT3HERRSCHER.name(a.person),ort:a.ortName||'',punkt:a.punkt||null};MERK.set(k+':'+pid,x.p);if(MERK.size>80)MERK.delete(MERK.keys().next().value);return x})}
// 1.0-Figur eines Kunden für kunden.js (immer dieselbe Figur wie im Porträt)
function figur(k){var key=k.heim+':'+k.pid,g=FIG.get(key);if(g)return g;g=person(k.heim,k.pid).then(function(x){return root.AT3STADTFIGUR.figur(x.p,x.name)});FIG.set(key,g);if(FIG.size>40)FIG.delete(FIG.keys().next().value);g.catch(function(){FIG.delete(key)});return g}
function besucher(w){var K=O.kern();return(w.sw&&K.schaulustige?K.schaulustige():K.marktBesucher()).then(function(L){      // TD10: w.sw = Schaulustiger
 return L.filter(function(b){return w.nr!=null?b.nr===w.nr:b.ort===w.k&&b.pid===w.pid})[0]||null})}
function wasText(L){var K=root.AT3KUNDEN,N=function(s){return K&&K.stueckName?K.stueckName(s):s.def};return L.length>3?L.slice(0,2).map(N).join(', ')+' +'+(L.length-2):L.map(N).join(', ')}
function kurzStueck(s){var X=root.AT3KUNDEN&&root.AT3KUNDEN.texte&&root.AT3KUNDEN.texte();return X&&X.stueck&&X.stueck[s.def]||s.def}
// Gruß eines Stammkunden am Stand (kunden.js, Sprechblase beim Schauen), sonst ''
function gruss(k){var p=MERK.get(k.heim+':'+k.pid),s=p&&stamm(p,Math.floor(k.um/TAG));return s&&TX?fuell(zeile(TX.gruss,k.mr+':'+k.pid),{was:kurzStueck(s.s)}):''}

// ── Inhalt ──
function rolle(p){return l('leute.rolle.'+p.rolle,{geb:GN[p.haus]||l('leute.stand.'+p.stand)})}
function hausText(p){var w=p.wohn;return w&&w.art==='haus'?(GN[w.id]||w.id):''}
function platzText(p){return l('wohn.strasse.'+(p.wohn?p.wohn.platz:0))}
function zeileTab(a,b){return '<tr><th>'+ESC(a)+'</th><td>'+ESC(b)+'</td></tr>'}
function werte(x){var p=x.p,F=root.AT3STADTFIGUR,P=F.profil(p);
 return '<table class="mgT">'+zeileTab(l('figur.alter'),l('figur.jahre',{n:p.alter|0}))+zeileTab(l('figur.stand'),l('leute.stand.'+p.stand))+zeileTab(l('figur.groesse'),l('figur.cm',{n:P.groesse}))+zeileTab(l('figur.gewicht'),l('figur.kg',{n:P.gewicht}))+
  zeileTab(l('figur.wuchs'),l('figur.wuchs.'+P.wuchs))+(P.talent!=null?zeileTab(l('figur.talent'),l('figur.talentWert',{n:P.talent,stufe:F.stufe(P.talent)})):'')+zeileTab(l('figur.zug'),O.t('person.zug.'+p.zug))+zeileTab(l('figur.laster'),O.t('person.laster.'+p.laster))+
  zeileTab(l('figur.arena'),O.t('person.arena.'+p.arena))+'</table><p class="satz">'+ESC(l(P.satz.key))+'</p><p class="leise">'+ESC(O.t('person.arenaSatz.'+p.arena))+'</p>'}
function wohnt(x){var p=x.p;return p.wohn?ESC(p.wohn.art==='haus'?t('lebt',{haus:hausText(p),ort:x.ort}):t('schlaeft',{platz:platzText(p)})):''}
function stammHtml(x,heute){var s=stamm(x.p,heute);return s?'<p><span class="mgStamm">'+ESC(t('stamm'))+'</span> '+ESC(t(s.n>1?'stamm.zeile':'stamm.zeile1',{n:s.n,was:kurzStueck(s.s),tag:s.tag+1}))+'</p>':''}
function heute(b,k){return Math.floor((k?k.um:b?b.an:tick())/TAG)}

// ── Karte am Markt ──
function kartEl(){return D.querySelector('#ludus4 .l4rahmen > .l4karte')||D.querySelector('#ludus4 .l4karte')}
function offen(){var e=kartEl();return !!(OFFEN&&e&&!e.hidden&&e.dataset.id==='mv3-gast')}
function zu(){clearInterval(WACHT);WACHT=0;if(OFFEN){var N=root.AT3NAH,z=N&&N.zustand();if(z&&z.id===OFFEN.gid)N.stopp()}OFFEN=null}
function figurVon(nr){var K=root.AT3KUNDEN,L=K&&K.leute?K.leute():[];for(var i=0;i<L.length;i++)if(L[i].k.mr===nr&&L[i].fig)return L[i];var M=root.L4MALERKUNDEN,s=root.L4SCHAU&&root.L4SCHAU.figur(nr);return s||(M?M.figur(nr):null)}      // ML5: an der Staffelei
// w = {nr (Besucher), k, pid, kunde (aus waffenstandDaten, wahlweise)}
function karte(w){var e=kartEl();if(!e||!an())return false;stil();zu();var nr=++NR;OFFEN={w:w,gid:''};SEIT=Date.now();e.innerHTML='<button class="l4zu" aria-label="Close">×</button><b>'+ESC(w.name||'')+'</b><p class="leise">'+ESC(t('laedt'))+'</p>';e.hidden=false;e.dataset.id='mv3-gast';
 return Promise.all([person(w.k,w.pid),besucher(w),O.skript('nahaufnahme.js','AT3NAH')]).then(function(r){if(nr!==NR||!offen())return false;var x=r[0],b=r[1],k=w.kunde||null,h=heute(b,k);OFFEN={w:w,x:x,b:b,k:k,gid:''};
   var f=figurVon(w.nr);e.innerHTML='<button class="l4zu" aria-label="Close">×</button><div class="mgKopf"><button type="button" class="mgNah" data-mg="sprich" aria-label="'+ESC(t('nah'))+'"><canvas width="320" height="208"></canvas></button><div><b>'+ESC(x.name)+'</b><br>'+
    '<span class="leise">'+ESC(t('von',{rolle:rolle(x.p),ort:x.ort}))+'</span><br>'+ESC(t('beutel'))+': <span class="mgGold"></span></div></div><p class="mgSatz" aria-live="polite"></p><p class="mgLage"></p><p class="mgWeg"></p><div class="mgBilder"></div><p class="leise">'+ESC(grund(b,k))+'</p>'+stammHtml(x,h)+
    '<p>'+wohnt(x)+'</p><p class="mgK">'+(x.p.wohn?'<button type="button" class="knopf klein" data-mg="heim">'+ESC(t('heim'))+'</button> ':'')+(root.AT3LAGER&&root.AT3LAGER.zeige&&!root.AT3LAGER.AUS?'<button type="button" class="knopf klein" data-wk5="stand">'+ESC(t('stand'))+'</button>':'')+'</p>'+
    '<div class="mgGerede"></div><details><summary>'+ESC(t('alles'))+'</summary>'+werte(x)+'</details>';e.scrollTop=0;auffrischen(f);zeigeIhn(f,true);
   WACHT=setInterval(function(){if(!offen())return zu();var f2=figurVon(w.nr);auffrischen(f2);zeigeIhn(f2);if(!(++OFFEN.n%4))besucher(w).then(function(b2){if(offen()&&OFFEN.w===w)OFFEN.b=b2},function(){})},500);OFFEN.n=0;
   sprechen(e,x,rede(w,x,b,k));if(root.AT3MARKTGEREDE&&root.AT3MARKTGEREDE.karte)root.AT3MARKTGEREDE.karte(e,w,b);return true}).catch(function(err){if(nr===NR&&offen()){e.innerHTML='<button class="l4zu" aria-label="Close">×</button><p>'+ESC(t('weg.nicht'))+'</p>'}if(root.console)console.warn('MV3:',err);return false})}
// Die Karte liegt über dem unteren Teil des Felds: den Besucher in den freien Teil darüber rücken und dort halten, solange der Spieler die Ansicht nicht selbst verschiebt
var GLEIT=0;
function zeigeIhn(f,erst){var o=OFFEN,e=kartEl(),cv=L4&&L4._cv&&L4._cv();if(!o||!f||!cv||o.selbst&&!erst)return;var c=L4.kamera();if(GLEIT)return;if(o.cam&&!erst&&(Math.abs(c.x-o.cam.x)>3||Math.abs(c.y-o.cam.y)>3||Math.abs(c.z-o.cam.z)>.01)){o.selbst=true;return}
 var R=cv.getBoundingClientRect(),K=e.getBoundingClientRect(),frei=K.top-R.top,breit=K.right-R.left,z=c.z,sx=(f.x-c.x)*z+c.cw/2,sy=(f.fy-c.y)*z+c.ch/2,hoch=62*z,daneben=c.cw-breit>90&&sx>breit+20;
 if((daneben?sy<c.ch-6:sy<frei-6)&&sy-hoch>2&&sx>24&&sx<c.cw-24){o.cam=c;return}
 if(frei<hoch+14&&c.cw-breit<=90)z=Math.max(.7,(frei-14)/62);var seite=frei<70*z&&c.cw-breit>90,rand=(c.ch-frei+10)/Math.max(1,L4.H-f.fy);if(!seite&&z<rand)z=Math.max(z,Math.min(rand,(frei-14)/62));      // nah am unteren Rand des Felds: so weit heran, dass die Ansicht ihn über die Karte heben kann
 var zx=seite?breit+(c.cw-breit)/2:c.cw/2,zy=seite?c.ch/2+31*z:Math.min(frei-8,frei/2+31*z),ziel={x:f.x-(zx-c.cw/2)/z,y:f.fy-(zy-c.ch/2)/z},t0=0;
 GLEIT=root.requestAnimationFrame(function lauf(n){if(!t0)t0=n;var u=Math.min(1,(n-t0)/320),s=u*u*(3-2*u);if(OFFEN!==o&&!(OFFEN&&OFFEN.w===o.w)){GLEIT=0;return}L4.fokus({x:c.x+(ziel.x-c.x)*s,y:c.y+(ziel.y-c.y)*s},c.z+(z-c.z)*s);if(u<1)GLEIT=root.requestAnimationFrame(lauf);else{GLEIT=0;if(OFFEN)OFFEN.cam=L4.kamera()}})}
// Lage und Geldbeutel folgen ihm, das Porträt läuft ungestört weiter
function auffrischen(f){var e=kartEl(),o=OFFEN;if(!o||!o.x)return;if(f&&!f.ml5)o.k=f.k;var L=f&&f.satz?null:lage(o.b,f?{st:f.st,hat:f.hat,k:f.k}:o.k?{st:'weg',k:o.k}:null,tick(),wasText),s=f&&f.satz||t(L[0],L[1]),z=e.querySelector('.mgLage'),g=e.querySelector('.mgGold');
 // Bezahlt ist es, sobald die Figur zugreift; bis dahin zeigt der Beutel noch den Betrag davor
 var EK=einkauf(o.x.p,heute(o.b,o.k)),vor=EK.gold,gem=EK.L.reduce(function(s,g){return s+(g.def==='painting'?g.gold|0:0)},0),MK=root.L4MALERKUNDEN,mb=MK?MK.bezahlt(o.w.nr):null,jetzt=(f&&!f.hat?0:o.k&&o.k.kam===1?o.k.gold|0:vor-gem)+(mb==null?gem:mb);if(MK)MK.einkaeufe(e.querySelector('.mgBilder'),o.w);      // ML5: das Bild zählt, sobald er es unter dem Arm hat
 var gold=t('wert.gold',{g:Math.max(0,(o.x.p.gold|0)+vor-jetzt)});if(z&&z.textContent!==s)z.textContent=s;var dz=e.querySelector('.mgWeg'),dt=root.L4DIEBSZENEN?root.L4DIEBSZENEN.fehlt(o.w.nr):'';if(dz&&dz.textContent!==dt)dz.textContent=dt;if(g&&g.textContent!==gold)g.textContent=gold}
// MV6: Fans nennen ihren Liebling, Trauernde trauern
function grund(b,k){if(b&&b.sw)return t('grund.schau');var a=b?b.art:k?k.art:'bauer',f=b&&b.fav||k&&k.fav;return t('grund.'+a+(a==='fan'&&f&&f.tot>=0?'.trauer':''),{fav:f?f.n:''})}
function rede(w,x,b,k){var K=root.AT3KUNDEN,s='',m=root.L4MALERKUNDEN&&root.L4MALERKUNDEN.figur(w.nr)||root.L4SCHAU&&root.L4SCHAU.figur(w.nr);if(m&&m.rede)return m.rede.replace(/[“”]/g,'');      // ML5
 if(k&&k.kam===1&&K&&K.spruch)s=K.spruch(k);if(!s&&k)s=gruss(k);if(!s&&k&&K&&K.texte())s=zeile(K.texte()['schau.'+k.art],w.nr);if(!s)s=zeile(TX[b&&b.stand===2?'rede.heim':'rede.hin'],w.nr);return s.replace(/[“”]/g,'')}
function sprechen(e,x,text){var N=root.AT3NAH,g=root.AT3STADTFIGUR.figur(x.p,x.name),p=e.querySelector('.mgSatz'),cv=e.querySelector('.mgNah canvas');if(!N||!cv)return;OFFEN.gid=g.id;OFFEN.text=text;OFFEN.g=g;p.textContent='';
 N.zeige({cv:cv,satz:p,text:text,g:g,p:x.p,fehler:function(er){if(p.isConnected)p.textContent='“'+text+'”';if(root.console)console.warn('MV3:',er)},
  bild:function(w){var St=O.stimme&&O.stimme(),La=St&&St.lage&&St.lage();if(La&&La.text===text)w.talk=La.mund;return O.nahBild(w)}});if(O.sprich)O.sprich(text)}

// ── Auskunft auf der Weltkarte (spiel.js verkehrKarte) ── zeige(html) → true, solange die Auskunft noch dieselbe ist
var REISE=null;
function reise(v,a,zeige,folge){var b=a.markt;stil();return person(b.ort,b.pid).then(function(x){var h=Math.max(0,Math.round((a.an-a.tick)/STUNDE)),E=einkauf(x.p,heute(b)),heimwaerts=!!a.rueck,
   text=zeile(TX[heimwaerts?(E.L.length?'rede.heim':'rede.heimLeer'):'rede.hin'],b.nr).replace(/[“”]/g,''),
   html='<b>'+ESC(x.name)+'</b><br><span class="leise">'+ESC(t('von',{rolle:rolle(x.p),ort:x.ort}))+'</span><br>'+ESC(t(heimwaerts?'weg.heim':'weg.hin'))+' '+ESC(t(h<1?'weg.an0':'weg.an',{h:h}))+'<br>'+
    (heimwaerts?ESC(E.L.length?t('weg.heimKauf',{was:wasText(E.L),g:E.gold}):t('weg.heimLeer')):ESC(grund(b,null)))+'<br>'+ESC(t('beutel'))+': '+ESC(t('wert.gold',{g:x.p.gold|0}))+stammHtml(x,heute(b))+'<p>'+wohnt(x)+'</p>'+
    '<p class="mgK">'+(x.p.wohn?'<button type="button" class="knopf klein" data-mg="heimReise">'+ESC(t('heim'))+'</button> ':'')+String(folge||'').replace('id="folgeKnopf"','class="knopf klein" id="folgeKnopf"')+'</p><details><summary>'+ESC(t('alles'))+'</summary>'+werte(x)+'</details>';
  if(!zeige(html))return false;REISE={v:{platz:v.platz,kenn:v.kenn},x:x,b:b,ort:[a.x,a.y]};O.nahReise(v,text,x.p,root.AT3STADTFIGUR.figur(x.p,x.name));return true})}

// ══════ Show home und zurück ══════
function leisteEl(){var e=D.getElementById('mgLeiste');if(e)return e;e=D.createElement('div');e.id='mgLeiste';e.setAttribute('role','status');e.hidden=true;D.body.appendChild(e);return e}
function leiste(text,fehlt){var e=leisteEl();e.innerHTML='<p>'+ESC(text)+' <span class="leise">'+ESC(t('leiste.ruhe'))+'</span></p><p class="mgK"><button type="button" class="knopf" data-mg="zurueck">'+ESC(t(HEIM&&HEIM.reise?'leiste.reise':'leiste.markt'))+'</button> '+
  (fehlt?'<button type="button" class="knopf klein" data-mg="nochmal">'+ESC(t('leiste.nochmal'))+'</button> ':'')+'<button type="button" class="knopf klein" data-mg="bleiben">'+ESC(t('leiste.zu'))+'</button></p>';e.hidden=false}
function heim(x,w,reise){if(HEIM)return;stil();HEIM={x:x,w:w,reise:reise||null};O.uhr(true);if(root.AT3KUNDEN&&root.AT3KUNDEN.halt)root.AT3KUNDEN.halt(true);if(!reise&&L4&&L4.karteZu)L4.karteZu();zu();hin()}
function hin(){var H=HEIM,x=H.x,p=x.p,k=p.k;leiste(t('leiste.sucht'));
 if(p.wohn.art!=='haus'){O.zumOrt(x.punkt);H.da='ort';return leiste(t('leiste.strasse',{ort:x.ort,name:x.name,platz:platzText(p)}))}
 O.zeigeHeim(k,p.wohn,x.punkt).then(function(ja){if(HEIM!==H){if(!HEIM)O.marke();return}H.da=ja?'haus':'fehlt';leiste(ja?t('leiste.haus',{name:x.name,haus:hausText(p),ort:x.ort}):t('leiste.fehlt',{ort:x.ort}),!ja)})}
// MV8 (marktgerede.js): ein Tipp zeigt einen Ort oder ein fremdes Haus, „Back to the market“ führt genauso zu ihm zurück
function zeigeHaus(x,w){heim(x,w)}
function zeigeOrt(punkt,text,w){if(HEIM||!punkt)return;stil();HEIM={x:null,w:w,da:'ort'};O.uhr(true);if(root.AT3KUNDEN&&root.AT3KUNDEN.halt)root.AT3KUNDEN.halt(true);if(L4&&L4.karteZu)L4.karteZu();zu();O.zumOrt(punkt);leiste(text)}
function weiter(){if(root.AT3KUNDEN&&root.AT3KUNDEN.halt)root.AT3KUNDEN.halt(false);O.uhr(false)}
function bleiben(){if(!HEIM)return;HEIM=null;leisteEl().hidden=true;weiter()}
function zurueck(){var H=HEIM;if(!H)return Promise.resolve(false);HEIM=null;leisteEl().hidden=true;O.marke();
 if(H.reise){O.zurReise(H.reise.ort,H.reise.v);weiter();return Promise.resolve(true)}
 var s=D.getElementById('ludus4');try{s.scrollIntoView({block:'start'})}catch(e){s.scrollIntoView()}
 var f=figurVon(H.w.nr)||root.L4STAENDE&&root.L4STAENDE.steht(H.w.nr),A=root.L4MARKT&&root.L4MARKT.arms,z=Math.max(1.3,L4.kamera().z);if(f)L4.fokus({x:f.x,y:f.fy-30},z);else if(A)L4.fokus({x:A.tx+140,y:1540},z);
 // erst weiterlaufen lassen, wenn das Feld wieder gezeichnet wird: dann steht er genau da, wo man ihn verlassen hat
 return new Promise(function(ok){var n=0;(function da(){if(!L4.laeuft()&&++n<60)return setTimeout(da,50);weiter();Promise.resolve(karte(H.w)).then(ok)})()})}

// ── Antippen ── Das Fingertippen, das die Karte öffnet, schickt noch einen Klick nach; er zählt erst 400 ms später (wie bei Grom)
D.addEventListener('click',function(ev){var b=ev.target&&ev.target.closest?ev.target.closest('[data-mg]'):null;if(!b||!O)return;var a=b.dataset.mg;if((a==='heim'||a==='sprich')&&Date.now()-SEIT<400)return;
 if(a==='sprich'){if(root.AT3NAH&&root.AT3NAH.sag()&&OFFEN&&O.sprich)O.sprich(OFFEN.text)}
 else if(a==='heim'){if(OFFEN&&OFFEN.x)heim(OFFEN.x,Object.assign({},OFFEN.w,{kunde:OFFEN.k}))}
 else if(a==='heimReise'){if(REISE)heim(REISE.x,{nr:REISE.b.nr,k:REISE.b.ort,pid:REISE.b.pid},REISE)}
 else if(a==='zurueck')zurueck();else if(a==='bleiben')bleiben();else if(a==='nochmal'){if(HEIM&&HEIM.x)hin()}
 else if(a==='gast')karte({nr:+b.dataset.nr,k:+b.dataset.k,pid:+b.dataset.pid,name:b.textContent,kunde:root.AT3KUNDEN.kunde(+b.dataset.nr)})});
function stil(){if(D.getElementById('mgStil'))return;var s=D.createElement('style');s.id='mgStil';
 s.textContent='#ludus4 .l4karte[data-id="mv3-gast"]{max-height:calc(100% - 16px);overflow:auto;box-sizing:border-box}.mgKopf{display:flex;gap:10px;align-items:flex-start}.mgNah{flex:0 0 52%;max-width:240px;padding:0;border:2px solid #3b2a1e;background:#15110e;cursor:pointer}'+
  '.mgNah canvas{display:block;width:100%;height:auto;image-rendering:pixelated}.mgSatz{margin:6px 0;min-height:2.4em;font-style:italic}.mgSatz .kommt{opacity:.35}[data-id="mv3-gast"] p{margin:5px 0}.mgLage{color:var(--blut)}.mgK{display:flex;flex-wrap:wrap;gap:8px}.mgK button{min-height:44px}'+
  '.mgT{border-collapse:collapse;width:100%}.mgT th{text-align:left;font-weight:normal;color:var(--tinte2);padding:1px 10px 1px 0;width:34%}.mgStamm{background:var(--blut);color:var(--papier);padding:0 6px}[data-id="mv3-gast"] summary,#weltInfo summary{min-height:44px;line-height:44px;cursor:pointer}'+
  '.mgName{font:inherit;background:none;border:0;padding:0;color:var(--blut);text-decoration:underline;min-height:44px;cursor:pointer}'+
  '#mgLeiste{position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));max-width:520px;margin:0 auto;z-index:900;background:var(--papier);color:var(--tinte);border:3px solid var(--rand);box-shadow:0 3px 0 var(--nacht);padding:8px 10px}#mgLeiste[hidden]{display:none}#mgLeiste p{margin:4px 0}';D.head.appendChild(s)}

// o (spiel.js): kern(), json(datei), skript(datei, name), t(schluessel), nahBild(w), stimme(), sprich(text), nahReise(v, text, p, g), zeigeHeim(k, wohn, punkt), zumOrt(punkt), marke(), zurReise([x, y], v), uhr(an)
function start(o){O=o;if(!AUS)texte().catch(function(e){if(root.console)console.warn('MV3 texts:',e)})}
root.AT3MARKTGAST=Object.assign({AUS:AUS,start:start,an:an,person:person,figur:figur,gruss:gruss,karte:karte,reise:reise,zurueck:zurueck,zeigeHaus:zeigeHaus,zeigeOrt:zeigeOrt,bleiben:bleiben,offen:offen,
 zustand:function(){return{offen:offen(),name:OFFEN&&OFFEN.x&&OFFEN.x.name,g:OFFEN&&OFFEN.g,heim:HEIM&&{name:HEIM.x.name,da:HEIM.da||'',reise:!!HEIM.reise},reise:REISE&&REISE.x.name}},texte:function(){return TX}},RE);
})(typeof self!=='undefined'?self:this);
