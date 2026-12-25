// WAS DIE DATEI TUT: Auftritt der Bosse und „The Debt Book“ (AT3 Schritt BO3, BOSSE_FAHRPLAN.md): Oberfläche der Geschichte „The Ten Creditors“. Gerechnet wird nur im Quest-Kern (bossquest.js, BO0).
// Geladen von spiel.js mit der ersten Meldung at3:bossquest, also erst, wenn es einen Boss wirklich gibt. window.AT3SCHULDENBUCH.
//  1 Kontakt (st 1): kleine Karte unten mit Bild (Tür, Brief, Rechnung, Nacht), das Spiel läuft weiter. Sie kommt nie über einen Kampf, eine Frage oder eine andere offene Karte, sondern wartet, bis alles frei ist.
//  2 Auftritt: ganze Seite, sprechende Nahaufnahme (nahaufnahme.js), Satz für Satz. Danach schickt sie bqGesehen, und die Buchseite steht offen.
//  3 Buch (st 0 und 2 bis 4): Bühne mit Gesicht und Trophäe, Frist, Gefahr, Wege mit Nutzen und Preis, die zehn Papierstücke. ‹ › oder ein Papierstück antippen = Seite eines anderen Bosses.
//  4 Letzte Frage (daten.frage): Die Seite geht von selbst auf. Wer sie schließt, wird jeden Spieltag wieder gefragt; bis dahin passiert nichts (BO0). „Do nothing“ zählt erst beim zweiten Tippen.
//  5 Folge (st 5): Trophäe mit Bonus, Papierstück an die Wand, Zugabe; bei Niederlage, wann er wiederkommt.
// Solange eine ganze Seite offen ist, steht die Weltuhr (pause/weiter, zählt mit). Eingänge: Missionstafel (Eintrag über L4MISSION.art), Tagesbericht (bericht(R) in ludus/bericht.js), beide zeigen Frist oder Gefahr.
//
// ANSCHLUSS für BO4a, BO5 und BO10 bis BO19: hilf({schritt:f(d, weg, schritt), kampf:f(d), raetsel:f(d, schritt)}) meldet an, was die Knöpfe „Go“ und „FIGHT“ tun. d = Meldung des Quest-Kerns. Die Seite ist dann
//  schon zu, die Uhr läuft wieder; das Ergebnis geht wie immer mit bqTat, bqRaetsel, bqKampf und bqErgebnis an den Kern. Ohne Anmeldung ist der Knopf aus und sagt es.
// TEXTE eines Bosses: sprache/bossquest/<id>-en.json, geladen erst mit seiner Karte, alles freiwillig (sonst gelten die allgemeinen Sätze aus sprache/schuldenbuch-en.json):
//  {kontakt:'ein Satz', kontaktWieder:'ab dem zweiten Besuch' (BO12), allgemein:{<Schlüssel aus schuldenbuch-en.json>:'Satz'} (BO12, z. B. „her“ statt „him“), auftritt:['zwei bis vier Sätze'], wieder:['Sätze ab dem zweiten Besuch'], wege:{<weg>:{name, bild:'kampf|tier|karren|raetsel|hart|tausch', bringt, kostet, schritte:{<schritt>:'Name'}, kampf:'Zeile unter FIGHT'}},
//   gefahr:'{name} loses his head', rettung:{<id>:['Name','Zeile']}, folge:{sieg|kerker|verloren|frist|yield:'Satz'}, zugabe:{<weg>:'Satz'}}
//  Platzhalter: alles Kleine aus kontakt(z) des Bosses (dort auch art:'knock|letter|bill|night', tage:Frist in Tagen, zug:Charakter 0 bis 15), dazu {name}, {tage}. Fehlt ein Wert, fällt der Satz weg (Regel 9 des Fahrplans).
//  Dazu seit BO10 (MUSTER sprache/bossquest/zahnlos-en.json), auch freiwillig: brief:{titel, von, zeilen, gruss, name, ps, knopf, nochmal, siegel:'knopf' (BO11)|'krug' (BO12), posten:[[Text, Betrag] …], summe:[Text, Betrag] (BO12)} = ganze Seite vor dem ersten Auftritt, wenn kontakt.art 'letter' oder 'bill' ist (dann kontakt.dann = Art
//   des Auftritts) · warnung:[drei kurze Zeilen] = rote Kachel neben der Frist, solange niemand bestimmter in Gefahr ist · grund:{<Kennung aus geht(z)>:'Satz'} · wege.<weg>.zu:{<schritt>:'Satz'} für einen verlorenen freiwilligen Schritt ·
//   wege.<weg>.warnung ersetzt warnung, solange dieser Weg gewählt ist (BO17) · kampfzeile:{<kampf.text>:'Zeile unter FIGHT'} · zugabe:{<zugabe.text>} geht vor <weg> · extra:{<k>:'Satz'} für zugabe.extra:[{k, name, n}] · zettel:'Hinweis auf den Nächsten' · gang:{…} = Bedienung über bossquest/ablauf.js (lädt damit).
//  Seit BO16: kontakt.art 'hook' = leerer Haken in der Waffenkammer, sonst wie 'letter' (mit brief) · Platzhalter auch in brief.zeilen · brief.siegel 'haken' · daten.affe = was Pickles heute gestohlen hat, eine Zeile im Tagesbericht.
//  Seit BO14, freiwillig: vorbote:['Zeile je Tag des Vorlaufs'] für den Tagesbericht · letzte:{frueh:[Titel, Satz], jetzt:[Titel, Satz], lass, sicher} = eigene Worte der Seite „letzte Frage“ (Platzhalter {name}) · post:{<kontakt.post>:{wie brief}} = ein Brief
//   (BO17: kontakt.art 'sign' = das Jagdschild; kontakt.schild:1 = es hängt am Bild dessen, der in Gefahr ist)
//   mitten in der Quest, geht einmal von selbst auf, sobald kontakt(z).post gesetzt ist.
//  Seit BO15, freiwillig: brief.siegel 'blume' · uhr:{…} = immer sichtbare Frist (bossquest/gift-uhr.js) ·
//  Seit BO18, freiwillig: kontakt.art 'basket' = Wurstkorb, sonst wie 'letter' · brief.siegel 'wurst' · gefahr, letzte und rettung auch je Art der Gefahr: 'gefahr.<art>', 'letzte.<art>' (dort fruehWache, jetztWache = mit Wachen), 'rettung.<art>'
//   (guard, 'guard.da' = schon eingeteilt, 'guard.nacht' = wecken, 'guard.kampf' = Wachen stehen bereit) · warnungVorbei = Kachel, wenn die Gefahr erledigt ist · kampf.zeile = eigener Schlüssel für kampfzeile · zugabe.extra {…, gut:1} = gute Nachricht, ohne Blutstropfen · hilf({wache:f(d)}).
//   warnungWeg:'<weg>' = die Warnkachel gilt nur, solange dieser Weg offen ist ·
//  Seit BO19, freiwillig: kontakt.art 'verdict' = Urteil an der Tür, sonst wie 'letter' · brief.siegel 'schwert' · uhr.bild 'block' · sind alle zehn bezahlt, zeigt bossquest/schluss.js (Texte schluss in scharfrichter-en.json) einmal von selbst
//   das zusammengesetzte Papier, den letzten Brief und die Abrechnung, später über den Knopf auf Malchus' Seite.
//   besitz:{wege, faden, voll, leer} = Zeile auf der Seite des Besiegten, je nachdem ob der Faden noch gesetzt ist.
// Bilder: Gesicht = Originalfigur aus 1.0 (daten/beruechtigte.json, beruechtigte.js kaempfer). Kennzeichen und Trophäe malen outside-notorious.js, relics.js und bosses-N.js unverändert; sie laufen hier in einem eigenen
//  leeren MG, damit im Spiel nichts davon angemeldet wird. Geladen erst mit dem ersten Gesicht. Kontaktbild, Papier und Zeichen einmal vorgezeichnet. Keine gemalten Menschen oder Tiere (Regel 22).
// Kosten: geschlossen nichts je Bild, bei jeder Meldung (höchstens eine je Änderung und Spieltag) ein Blick. Offen stehende Bilder, nur Auftritt und Folge sprechen (Kampfkern im Hintergrund).
// Nichts im Spielstand; ob ein Auftritt schon gesehen ist, merkt sich der Browser. Notausschalter ?bo3=0, ?bo=0.
(function(root){
'use strict';
var D=root.document,NODE=typeof module!=='undefined'&&module.exports,TAG=12000,Q=root.location&&root.location.search||'',AUS=/[?&]bo3?=0(?![0-9])/.test(Q);
var IDS='zahnlos bettelkoenig wirtin nirgendritter rattenfaenger giftmischerin haken saujaeger schlachter scharfrichter'.split(' ');
var BILDART=['knock','letter','bill','night','hook','sign','basket','verdict'],KU={basket:'hof',verdict:'stadt',sign:'hof',knock:'hof',letter:'stadt',bill:'dorf',night:'hof-n',hook:'hof-n'};

// ══ Rechnung und Texte (auch in Node) ══
var TX=null,BT={};
function setze(t,b){if(t)TX=t;if(b)for(var k in b)BT[k]=b[k]}
function t(k,w,nr){var A=M&&BT[M.id]&&BT[M.id].allgemein,s=A&&A[k]!=null?A[k]:TX&&TX[k]!=null?TX[k]:k;if(Array.isArray(s))s=s[(nr>>>0)%s.length];return fuell(s,w)||''}
// Fehlt ein Wert, gibt es den Satz nicht (null)
function fuell(s,w){var ok=true,r=String(s).replace(/\{(\w+)\}/g,function(_,n){if(w&&w[n]!=null&&w[n]!=='')return w[n];ok=false;return''});return ok?r:null}
function dauer(tick){var h=Math.max(1,Math.ceil(tick/(TAG/24))),d=Math.floor(h/24);h=h%24;var a=d?t(d===1?'tag':'tage',{d:d}):'';return d>2||!h?a||t('stunden',{h:h}):(a?a+' ':'')+t('stunden',{h:h})}
function reise(o){if(!o)return'';var n=o.tage;return o.id==='hof'||!n?t('ort.hier'):n<.75?t('ort.nah'):n<1.25?t('ort.tag1'):t('ort.tage',{n:String(Math.round(n*2)/2)})}
function ortName(o){return o?TX&&TX.orte&&TX.orte[o.id]||o.id:''}
function eigen(d){return BT[d.id]||{}}
function werte(d){var w={},k=d.kontakt||{},x;for(x in k)if(typeof k[x]==='string'||typeof k[x]==='number')w[x]=k[x];w.name=kurz(name(d.id));w.tage=k.tage>0?t(k.tage===1?'tag':'tage',{d:k.tage}):'';return w}
function saetze(d){var e=eigen(d),w=werte(d),L=d.mal>1?e.wieder||(e.auftritt?null:TX.wieder):e.auftritt||TX[w.tage?'auftritt':'auftritt.ohne'];L=(L||TX.wieder).map(function(s){return fuell(s,w)}).filter(Boolean);return L.length?L.slice(0,4):[t('auftritt.ohne')]}
function auftrittArt(d){var a=d.kontakt&&d.kontakt.dann;return BILDART.indexOf(a)>=0?a:kontaktArt(d)}
function kontaktArt(d){var a=d.kontakt&&d.kontakt.art;return BILDART.indexOf(a)>=0?a:'knock'}
function kontaktSatz(d){var e=eigen(d),s=d.mal>1&&e.kontaktWieder||e.kontakt;return s&&fuell(s,werte(d))||t('kontakt.'+kontaktArt(d),null,d.nr+d.mal)}
function wegText(d,w){var e=(eigen(d).wege||{})[w.id]||{};return{name:e.name||t(w.gerade?'weg.gerade':'weg.sonst'),bild:e.bild||(w.gerade?'kampf':w.hart?'hart':'tausch'),bringt:e.bringt||t('bringt.sonst'),kostet:e.kostet||t(w.gerade?'weg.gerade.kurz':'kostet.sonst'),
 grund:w.geht?'':(eigen(d).grund||{})[w.grund]||(w.grund&&!TX['grund.'+w.grund]?w.grund:t('grund.'+(w.grund||'no'))),kampf:d.kampf&&(eigen(d).kampfzeile||{})[d.kampf.zeile||d.kampf.text]||e.kampf||'',zu:function(s){return(e.zu||{})[s.id]||t('schritt.zu')},schritt:function(s){return(e.schritte||{})[s.id]||t(s.raetsel?'schritt.raetsel':'schritt.sonst')}}}
function jeArt(d,k){var e=eigen(d),a=d.gefahr&&(d.gefahr.art||d.gefahr.was);return e[k+'.'+a]||e[k]}      // BO18: Texte je Art der Gefahr
function gefahrText(d){var g=d.gefahr,e=jeArt(d,'gefahr'),w={name:kurz(g.name)};return g.was!=='verletzt'&&e&&fuell(e,w)||t('gefahr.'+(g.was==='tot'||g.was==='verletzt'?g.was:'sonst'),w)}
// Auswege der letzten Frage mit Preis; Gold, das fehlt, wird angeschrieben (BO0)
function auswege(d,gold,pause){var e=jeArt(d,'rettung')||{},wa=d.gefahr&&d.gefahr.wache,w={name:kurz(d.gefahr&&d.gefahr.name),n:pause||3};return(d.rettung||[]).map(function(r){var x=e[r.id==='guard'&&wa?'guard'+(d.frage?wa.leute.length?'.kampf':'.nacht':wa.leute.length?'.da':''):r.id],fest=r.id==='yield'||r.id==='pay';
 return{id:r.id,gold:r.gold,geht:!!r.geht,borg:gold==null?0:Math.max(0,r.gold-gold),name:x&&x[0]||t(fest?'rettung.'+r.id:'rettung.sonst'),text:!r.geht?t('rettung.nichtjetzt'):x&&x[1]&&fuell(x[1],w)||t(fest?'rettung.'+r.id+'.text':'rettung.sonst.text',w)}})}
function naechsterSchritt(d,w){var L=w.schritte.filter(function(s){return !s.fertig&&!s.frei});return L[0]||null}
function weit(d,o){return eigen(d).gang?ortName(o):ortName(o)+', '+reise(o)}      // mit ablauf.js geht es sofort los, dann steht auch keine Reise da
function zugabeText(d,z,w){var u=eigen(d).zugabe||{};u=u[z&&z.text]||u[d.weg];return u&&fuell(u,Object.assign({},w,z||{}))||''}
function extraText(d,z){var E=eigen(d).extra||{};return(z&&z.extra||[]).map(function(x){return E[x.k]&&fuell(E[x.k],x)}).filter(Boolean)}
function kurz(n){return String(n||'?').replace(/^(Sir|Doctor|Brother) /,'').split(' ')[0]}
var NAMEN={};
function name(id){return NAMEN[id]&&NAMEN[id].name||id}
function bonus(id){var e=NAMEN[id];return 2*(e?e.stufe:1)}
function trophaee(id){var x=TX&&TX.trophaee&&TX.trophaee[id];return x?{name:x[0],bonus:'+'+bonus(id)+' '+x[1],text:x[2]}:null}
// Was Tafel und Bericht sagen: {text, rot}
function lage(d){if(!d)return null;var n=kurz(name(d.id)),z=dauer(d.rest||0);if(d.ende)return{text:t('tafel.ende')};if(d.st===5)return{text:t('tafel.folge',{name:n}),rot:1};if(d.frage)return{text:t('tafel.frage',{name:n}),rot:1};
 if(d.st===1)return{text:t('tafel.kontakt'),rot:1};if(d.st>=2)return{text:t('tafel.offen',{name:n,zeit:z}),rot:d.rest<TAG?1:0};return{text:t('tafel.warte',{n:d.fertig.length})}}
// BO14: Brief mitten in der Quest, je Anlauf und Anlass einmal
function postKey(d){var p=d.kontakt&&d.kontakt.post;return p&&d.st>=2&&d.st<=4&&eigen(d).post&&eigen(d).post[p]?d.q+':'+p+':'+(d.kontakt.wer||''):''}
// Was soll von selbst aufgehen? '' | 'kontakt' | 'eilig' | 'frage' | 'folge'
function vonSelbst(d,m){if(!d||d.ende&&d.st!==5)return'';if(d.st===5)return m.folge===d.q?'':'folge';if(d.frage)return m.frage===d.q+':'+m.tag?'':'frage';if(postKey(d)&&m.post!==postKey(d))return'post';
 if(d.st===1||d.st===2&&!d.weg&&m.gesehen!==d.q+':'+d.frist)return m.weg===d.q+':'+d.st?'':'kontakt';if(d.st>=2&&d.rest<TAG&&!(d.gefahr&&d.gefahr.wartet))return m.eilig===d.q?'':'eilig';return''}
var API={AUS:AUS,IDS:IDS,setze:setze,dauer:dauer,saetze:saetze,kontaktSatz:kontaktSatz,wegText:wegText,auswege:auswege,gefahrText:gefahrText,trophaee:trophaee,lage:lage,vonSelbst:vonSelbst,zugabeText:zugabeText,extraText:extraText,eigen:eigen,reise:reise,setzeNamen:function(L){L.forEach(function(e){NAMEN[e.id]=e})}};
if(NODE){module.exports=API;return}

// ══ Laden ══
var SK=D.currentScript&&D.currentScript.src||'',BASIS=SK.replace(/ludus\/[^/?#]*([?#].*)?$/,''),O=null,M=null,DA=null,BEREIT=null,S=null,K=null,HILF={},UHR=0,TICK=0,MERK={folge:'',frage:'',weg:'',eilig:'',gesehen:'',tag:0},mess={auf:0,laengster:0,bilder:0};
try{MERK.gesehen=root.localStorage.getItem('at3.bo3')||'';MERK.post=root.localStorage.getItem('at3.bo14')||''}catch(e){}
function gesehen(d){MERK.gesehen=d.q+':'+d.frist;try{root.localStorage.setItem('at3.bo3',MERK.gesehen)}catch(e){}}
function bereit(){return BEREIT||(BEREIT=Promise.all([O.json('sprache/schuldenbuch-en.json'),O.json('daten/beruechtigte.json')]).then(function(r){TX=r[0];DA=r[1];API.setzeNamen(DA.liste)},function(e){BEREIT=null;throw e}))}
// Texte des Bosses; fehlt die Datei, gelten die allgemeinen
function bossTexte(id){if(!id||BT[id])return Promise.resolve();return root.fetch(BASIS+'sprache/bossquest/'+id+'-en.json?v='+O.v).then(function(r){return r.ok?r.json():{}}).catch(function(){return{}}).then(function(j){BT[id]=j||{};return gang()})}
// BO10: Bosse mit eigenem Ablauf (Texte gang): Aufstellung, Kämpfe, Zahnarzt in bossquest/ablauf.js. Danach auch für die Zähne auf der Gladiatorkarte geladen
var GANG=null;function gang(){if(!O||!(M&&M.fertig.length)&&!Object.keys(BT).some(function(k){return BT[k].gang}))return Promise.resolve();return GANG||(GANG=O.skript('bossquest/ablauf.js','AT3BOSSGANG').then(function(){if(root.AT3BOSSGANG)root.AT3BOSSGANG.an(O,API)}).catch(function(e){GANG=null;console.warn('BO10:',e)}))}

// ══ Bilder ══
function el(n,cls,txt){var e=D.createElement(n);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(n==='button')e.type='button';return e}
function dazu(e){for(var i=1;i<arguments.length;i++)if(arguments[i])e.appendChild(arguments[i]);return e}
function leinwand(w,h,cls){var c=el('canvas',cls);c.width=w;c.height=h;c.setAttribute('aria-hidden','true');return c}
function rausch(a,b){var v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)}
// 1.0-Zeichnungen der Berüchtigten in einem eigenen leeren MG (nichts davon meldet sich im Spiel an)
var ALT={};
function alt(stufe){return ALT[stufe]||(ALT[stufe]=['outside-notorious','relics','relic-masks','bosses-'+stufe].reduce(function(p,f){return p.then(function(W){return root.fetch(BASIS+'../'+f+'.js?v='+O.v).then(function(r){if(!r.ok)throw new Error(f+' '+r.status);return r.text()}).then(function(s){
 new Function('window','document','MG',s)(W,D,W.MG);return W})})},Promise.resolve({MG:{weaponDefs:[]},crypto:root.crypto})).catch(function(e){delete ALT[stufe];throw e}))}
function trophaeeMalen(cv,id){alt(NAMEN[id].stufe).then(function(W){W.MGRelics.icon(cv,id,0)}).catch(function(e){console.warn('BO3 trophy:',e)})}
var BOSS={};
function bossFigur(id){return BOSS[id]||(BOSS[id]=Promise.all([O.skript('stadtfigur.js','AT3STADTFIGUR'),O.skript('beruechtigte.js','AT3BERUECHTIGT'),O.nah().then(function(N){return N.gesten()}),alt(NAMEN[id].stufe)]).then(function(r){
  var e=NAMEN[id],T=DA.stufen[e.stufe],B={id:e.id,stufe:e.stufe,name:e.name,def:e.waffe,waffe:e.waffen[0],vor:5,fq:0,figur:e.figur,T:T,staerken:e.staerken,koerper:e.koerper,fehlt:e.fehlt,ohneHelm:1,einhand:e.einhand},g=root.AT3BERUECHTIGT.kaempfer(B,{id:0},{id:0,name:''},root.AT3STADTFIGUR).g,
   A=[],k;for(k in g.enemyGear.armor)A.push(g.enemyGear.armor[k]);var kn=root.AT3GESICHT.knapp(g,A);r[3].DebtNotorious.registerFace(g);return{g:kn,male:r[3].MG.faceOverlays&&r[3].MG.faceOverlays[g.id],voll:g}}).catch(function(e){delete BOSS[id];throw e}))}
// Kennzeichen über das fertige Bild, in denselben Gesichtskoordinaten wie face-shots.js (320 × 208 = 160 × 104 doppelt)
function kennzeichen(F,w,b){if(!F.male)return b;var c=new root.OffscreenCanvas(320,208),k=c.getContext('2d'),p=w.ge?root.AT3GESICHT.pose(w.ge,w.t||0):{yaw:0,sink:0,tilt:0},ya=Math.round(((w.yaw||0)+p.yaw)*4),si=p.sink||0;k.imageSmoothingEnabled=false;k.drawImage(b,0,0);b.close();
 if(p.tilt){k.translate(160,(70+si)*2);k.rotate(p.tilt);k.translate(-160,-(70+si)*2)}F.male(k,{s:2,to:function(x,y){return{x:(80+x+ya)*2,y:(70+y+si)*2}}},w.t||0,{g:F.voll,mood:w.mood||'calm',yaw:w.yaw||0,talk:w.talk||0});return c.transferToImageBitmap()}
function bossBild(F,w){if(w.ge&&root.AT3GESICHT.pose(w.ge,w.t||0).hand)delete w.ge;return O.anschluss().then(function(KA){return KA.nahbild(w,'',O.v)}).then(function(r){if(r&&r.bild)r.bild=kennzeichen(F,w,r.bild);return r})}
var STAND={};      // fertige Standbilder der offenen Seite: Kennung → Leinwand
function legen(c,b){var g=c.getContext('2d');g.imageSmoothingEnabled=false;var u=c.width/c.height,h=208,w=Math.min(320,h*u);g.drawImage(b,(320-w)/2,0,w,h,0,0,c.width,c.height)}
function standbild(c,key,hol){if(STAND[key])return legen(c,STAND[key]);var X=S,g=c.getContext('2d');g.fillStyle='#15110e';g.fillRect(0,0,c.width,c.height);hol().then(function(r){if(!r||!r.bild)return;if(S!==X){r.bild.close();return}var z=STAND[key]=leinwand(320,208);z.getContext('2d').drawImage(r.bild,0,0);r.bild.close();mess.bilder++;if(c.isConnected||c.parentNode)legen(c,z)}).catch(function(e){console.warn('BO3 face:',e)})}
function bossStand(c,id,ku){standbild(c,'b'+id+ku,function(){return bossFigur(id).then(function(F){return bossBild(F,{id:F.g.id,g:F.g,gs4:1,t:0,yaw:-.12,ku:ku,mood:'determined'})})})}
function mannStand(c,pid,bang){var p=O.glad()&&O.glad().per[pid];standbild(c,'m'+pid+(p?p.gv|0:0)+bang,function(){return O.nah().then(function(N){return Promise.all([O.kern().glaDaten({person:pid}),O.anschluss(),N.gesten()])}).then(function(r){var g=r[0]&&r[0].g;if(!g||!root.AT3GESICHT)return null;var kn=root.AT3GESICHT.knapp(g);return r[1].nahbild({id:'bo3',g:kn,gs4:1,t:0,yaw:0,eng:1,ku:'kaserne',mood:bang?'scared':'calm'},'',O.v)})})}
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
// Kontaktbild 130 × 56, ohne Menschen
// Harls Schild IN SEASON (BO17), 62 × 27, von Hand gemalt und ungleich
var BUCH={I:'111010010010111',N:'1001110110111001',S:'011100010001110',E:'111100110100111',A:'010101111101101',O:'010101101101010'};
function jagdschild(g,x,y,k){function q(a,b,w,h,f){R(g,x+a*k,y+b*k,w*k,h*k,f)}for(var i=0;i<11;i++){q(8+i,6-i*.55,1,1,'#c9b083');q(53-i,6-i*.55,1,1,'#c9b083')}q(1,8,62,21,'#1a0f08');q(0,6,62,21,'#7d5834');q(0,6,62,1,'#a87a48');q(0,13,62,1,'#6b4a2c');q(0,20,62,1,'#6b4a2c');q(0,26,62,1,'#4a3018');q(2,8,2,2,'#3a3a3e');q(58,8,2,2,'#3a3a3e');q(0,17,1,3,'#1a0f08');q(61,10,1,2,'#1a0f08');
 [['IN',24,8],['SEASON',8,17]].forEach(function(z){z[0].split('').forEach(function(b,n){var m=BUCH[b],s=n%3-1,u=m.length/5,h=6/u;for(var p=0;p<m.length;p++)if(m[p]==='1')q(z[1]+n*8+(p%u)*h,z[2]+(s>0?1:0)+(p/u|0)*1.6,h,1.7,'#f3e6bf')})});q(26,15.6,1,1,'#f3e6bf');q(49,25,1,1.5,'#f3e6bf')}
function schildAm(d,b,gross){if(!d.kontakt||!d.kontakt.schild||!d.gefahr)return;var c=leinwand(64,30,'jschild');jagdschild(c.getContext('2d'),0,0,1);c.style.cssText='position:absolute;left:'+(gross?'78%':'50%')+';transform:translateX(-50%) rotate(-3deg);bottom:'+(gross?'5%':'4px')+';width:'+(gross?'38%':'92%')+';height:auto;background:none;border:0;image-rendering:pixelated;pointer-events:none';b.appendChild(c)}
// Gorbs Korb Würste mit Schleife (BO18); in einer steckt der Ring
function korb(g,bretter){var i,j,x,y;bretter(0,0,130,56,['#6b4a2c','#74512f','#5f4126']);R(g,0,44,130,12,'#3a2616');R(g,0,44,130,1,'#8a6238');R(g,24,48,84,5,'#24160c');
 for(i=0;i<=40;i++){x=65+Math.cos(i/40*Math.PI)*31;y=27-Math.sin(i/40*Math.PI)*23;R(g,x-2,y-1,5,4,'#24140a')}for(i=0;i<=40;i++){x=65+Math.cos(i/40*Math.PI)*31;y=27-Math.sin(i/40*Math.PI)*23;R(g,x-1,y,3,2,i%4<2?'#b98a4e':'#8a6238')}
 function wurst(x,y,n,b,f){for(var k=0;k<n;k++){var h=Math.round(b*Math.sin(k/(n-1)*Math.PI));R(g,x+k,y-h,1,7,'#3a120c');R(g,x+k,y-h+1,1,5,f);if(k>1&&k<n-2)R(g,x+k,y-h+2,1,1,'#d98a6a')}R(g,x-2,y+2,2,2,'#c9a07a');R(g,x+n,y+2,2,2,'#c9a07a')}
 wurst(33,22,22,4,'#8e3a24');wurst(56,19,22,5,'#a04a2e');wurst(77,23,20,3,'#7f2f1e');wurst(41,26,24,3,'#a85236');wurst(66,26,22,3,'#8e3a24');
 R(g,68,20,4,2,'#f2d27a');R(g,67,21,1,3,'#d9a53a');R(g,72,21,1,3,'#d9a53a');R(g,69,19,2,1,'#fff0c4');
 for(y=0;y<20;y++){var e=y*.45;for(x=30+e;x<100-e;x++){j=((x/5|0)+(y/3|0))&1;R(g,x,30+y,1,1,x<31+e||x>98-e||y>18?'#24140a':j?'#b98a4e':'#8a6238')}if(y%3===2)R(g,31+e,30+y,68-2*e,1,'#5f3d23')}R(g,28,29,74,3,'#24140a');R(g,29,29,72,2,'#c99a5c');
 R(g,63,30,5,17,'#6a0f08');R(g,64,30,3,17,'#b3261a');for(i=0;i<9;i++){R(g,64-i,33-Math.min(i,9-i)*.9,2,2+Math.min(i,9-i)*1.6,i>6?'#8e1a0e':'#c9352a');R(g,66+i,33-Math.min(i,9-i)*.9,2,2+Math.min(i,9-i)*1.6,i>6?'#8e1a0e':'#c9352a')}R(g,63,31,5,5,'#6a0f08');R(g,64,32,3,3,'#e0563f');
 R(g,84,37,22,13,'#24140a');R(g,83,36,22,13,'#e8d9b0');R(g,83,36,22,1,'#f6ecd0');for(i=0;i<3;i++)R(g,86,39+i*3,8+rausch(i,3)*8,1,'#5f3d23')}
function kontaktBild(art){var c=leinwand(130,56,'szene'),g=c.getContext('2d'),i,j;
 function bretter(x,y,w,h,L){for(i=0;i<w;i+=11){var f=L[(rausch(i,3)*L.length)|0];R(g,x+i,y,Math.min(11,w-i),h,f);R(g,x+i,y,1,h,'#24160c');for(j=0;j<h;j+=5)if(rausch(i,j)>.62)R(g,x+i+3+rausch(j,i)*5,y+j,1,4,'#3a2414')}}
 function mauer(L,fu){R(g,0,0,130,56,fu);for(j=0;j<56;j+=8)for(i=-((j/8)&1)*8;i<130;i+=16)R(g,i+1,j+1,15,7,L[(rausch(i,j)*L.length)|0])}
 // BO16: Waffenwand mit drei Haken, am mittleren hängt nur noch ein Zettel
 if(art==='hook'){bretter(0,0,130,56,['#4a3320','#52391f','#43301f']);R(g,0,9,130,5,'#24160c');R(g,0,9,130,1,'#6d5126');
  [24,65,106].forEach(function(x,n){R(g,x-3,8,7,7,'#3a3a3e');R(g,x-3,8,7,1,'#8d989c');R(g,x,15,2,5,'#8d989c');R(g,x-4,19,6,2,'#8d989c');R(g,x-5,16,2,4,'#c3ccce');if(n===1)return;
   R(g,x-1,18,3,8,'#7d5834');R(g,x-1,20,3,1,'#24160c');R(g,x-1,23,3,1,'#24160c');R(g,x-7,26,15,3,n?'#8d989c':'#c49a3c');for(i=0;i<22;i++)R(g,x-2+(i>18?i-18:0),29+i,5-(i>18?(i-18)*1.6:0),1,'#aab4b6');R(g,x,29,1,19,'#dfe7e8')});
  for(i=0;i<23;i++)if(i%2)R(g,63+(i%4===1?-1:0),22+i,1,1,'#2b1d11');R(g,51,21,30,25,'#1c120a');R(g,50,20,30,25,'#e8d9b0');R(g,50,20,30,1,'#f6ecd0');R(g,64,18,3,5,'#c3ccce');for(i=0;i<4;i++)R(g,54,27+i*4,14+rausch(i,5)*8,1,'#5f3d23');R(g,70,40,5,2,'#8e1a0e')}
 else if(art==='basket'){korb(g,bretter);return c}
 // BO19: ein sehr sauberes Urteil an der Tür, vier Nägel, alles gerade
 else if(art==='verdict'){bretter(0,0,130,56,['#6b4a2c','#7d5834','#5d4028']);[5,46].forEach(function(y){R(g,0,y,130,5,'#3a3a3e');R(g,0,y,130,1,'#6a6b71');for(i=0;i<8;i++)R(g,6+i*17,y+2,2,2,'#9b9ca2')});R(g,37,3,58,52,'#24160c');R(g,36,2,58,51,'#efe4c3');R(g,36,2,58,1,'#fff8e0');R(g,36,52,58,1,'#b79f6c');[[38,4],[90,4],[38,49],[90,49]].forEach(function(p){R(g,p[0],p[1],3,3,'#24140a');R(g,p[0],p[1],2,2,'#c3ccce')});
  R(g,50,8,30,3,'#24140a');R(g,43,14,44,1,'#5d0b07');for(i=0;i<6;i++)R(g,44,18+i*4,i===5?22:42,1,'#5f3d23');for(i=-6;i<=6;i++){var bv=Math.sqrt(40-i*i)|0;R(g,79-bv,43+i,2*bv,1,i<-2?'#4a4048':'#241d24')}R(g,79,38,1,8,'#e0d4da');R(g,76,45,7,1,'#e0d4da');R(g,45,44,16,1,'#24140a');R(g,45,46,11,1,'#24140a');return c}
 else if(art==='sign'){bretter(0,0,130,56,['#4b3a28','#554230','#433322']);R(g,0,0,130,3,'#24160c');R(g,64,3,3,5,'#8d989c');R(g,63,6,5,2,'#5d666a');jagdschild(g,19,1,1.5);return c}
 if(art==='letter'||art==='bill'){
  if(art==='letter'){bretter(0,0,130,56,['#6b4a2c','#74512f','#5f4126']);R(g,33,13,66,34,'#2b1a0d');R(g,31,11,66,34,'#e8d9b0');R(g,31,11,66,1,'#f6ecd0');R(g,31,44,66,1,'#b79f6c');for(i=0;i<33;i++){R(g,31+i,11+i*.62,2,1,'#b79f6c');R(g,95-i,11+i*.62,2,1,'#b79f6c')}
   for(i=-8;i<=8;i++){var b=Math.sqrt(66-i*i)|0;R(g,64-b,31+i,2*b,1,i<-3?'#b3261a':'#8e1a0e')}R(g,60,27,3,3,'#4d0a05');R(g,66,27,3,3,'#4d0a05');R(g,63,32,3,2,'#4d0a05');R(g,60,35,9,2,'#4d0a05');for(i=0;i<3;i++)R(g,61+i*3,35,1,3,'#8e1a0e');R(g,112,6,3,40,'#d9cdb2');for(i=0;i<20;i++)R(g,113-i*.22,6+i,6-i*.18,1,i%3?'#efe6cc':'#c9b78c')}
  else{mauer(['#6e6154','#776a5b','#665a4e'],'#3c342c');R(g,43,8,47,46,'#231a13');R(g,41,5,47,46,'#e8d9b0');for(i=0;i<47;i+=3)R(g,41+i,51,3,1+rausch(i,9)*3,'#e8d9b0');R(g,46,11,25,2,'#5f3d23');for(i=0;i<5;i++){R(g,46,18+i*5,16+rausch(i,2)*9,1,'#7d6646');R(g,76,18+i*5,7,1,'#7d6646')}R(g,46,44,37,1,'#8e1a0e');R(g,66,46,17,3,'#b3261a');
   for(i=0;i<16;i++){R(g,68+i,8-i*.45,2,3,i<8?'#dfe7e8':'#5b3a1e');R(g,68+i,10-i*.45,2,1,i<8?'#8d989c':'#3a2414')}R(g,75,3,3,7,'#c49a3c');R(g,67,9,2,2,'#1a120c')}}
 else{var n=art==='night';mauer(n?['#232838','#282e40','#1e2331']:['#7a6b58','#857560','#6e604f'],n?'#141825':'#463b30');
  if(n){R(g,0,0,41,56,'#0f1424');for(i=0;i<9;i++)R(g,rausch(i,1)*38,rausch(i,2)*34,1,1,'#c7cfe6');for(i=-7;i<=7;i++){b=Math.sqrt(52-i*i)|0;R(g,21-b,13+i,2*b,1,'#e6dfb8')}R(g,22,9,3,2,'#c5bd92');R(g,17,14,4,3,'#c5bd92');R(g,0,42,41,14,'#1a1f2c');for(i=0;i<41;i+=5)R(g,i,40+rausch(i,4)*3,5,3,'#1a1f2c');R(g,39,0,3,56,'#10131d')}
  R(g,52,2,58,54,n?'#0c0f18':'#2b2119');bretter(56,6,50,50,n?['#2b2418','#33291b','#261f15']:['#6b4a2c','#7d5834','#5d4028']);[14,40].forEach(function(y){R(g,56,y,50,5,n?'#191b22':'#3a3a3e');R(g,56,y,50,1,n?'#30343f':'#6a6b71');for(i=0;i<5;i++)R(g,60+i*10,y+2,2,2,n?'#4a4f5c':'#9b9ca2')});
  if(n){R(g,99,6,7,50,'#05070c');R(g,98,6,1,50,'#e0a53e');R(g,96,6,2,50,'#6d5126');for(i=0;i<14;i++)R(g,84-i*2,55-(i>>3),2,1,'#6d5126')}
  else{for(i=0;i<26;i++){var a=i/26*6.283;R(g,80+Math.cos(a)*6,29+Math.sin(a)*6,2,2,i>3&&i<11?'#8f7430':'#d9b04a')}R(g,78,20,6,4,'#8f7430');R(g,79,20,4,1,'#f2d27a');[[66,24,-1],[66,33,1],[96,24,-1],[96,33,1]].forEach(function(p){for(i=0;i<5;i++)R(g,p[0]+(p[0]<80?-i:i),p[1]+p[2]*i*.6,2,1,'#fff0c4')});R(g,118,12,3,22,'#3a2414');R(g,116,8,7,6,'#e0862e');R(g,118,4,3,6,'#ffd06a');R(g,56,54,50,2,'#1d140d')}}
 return c}
// Kleine Zeichen 12 × 12 aus Text, Farben: # Tinte, r Rot, g Gold, w Hell, b Braun
var ZF={'#':'#24140a',r:'#a3241a',g:'#d9a53a',w:'#f3e6bf',b:'#7d5834',s:'#8d989c'},ZEI={
 kampf:['w#........#w','sw#......#ws','.sw#....#ws.','..sw#..#ws..','...sw##ws...','....swws....','....wssw....','.g.ws##sw.g.','.ggs#..#sgg.','..gg....gg..','.b.gg..gg.b.','b..........b'],
 tier:['............','..##....##..','.#bb#..#bb#.','.#bb#..#bb#.','.##.#..#.##.','##...##...##','#b#.#bb#.#b#','###.bbbb.###','...#bbbb#...','..#bbbbbb#..','..#bb##bb#..','...##..##...'],
 karren:['............','..wwwwwww...','.wwwwwwwww..','.w#ww#ww#w..','.wwwwwwwww..','bbbbbbbbbbbb','.bbbbbbbbb..','..###..###..','.#gg##gg##..','.#gg##gg##..','..##..###...','............'],
 raetsel:['..########..','.#wwwwwwww#.','.#ww####ww#.','.#w##ww##w#.','.#wwwww##w#.','.#wwww##ww#.','.#www##www#.','.#wwwwwwww#.','.#www##www#.','.#wwwwwwww#.','..########..','............'],
 hart:['...######...','..#wwwwww#..','.#wwwwwwww#.','.#w##ww##w#.','.#wrrwwrrw#.','.#www##www#.','..#wwwwww#..','...#w#w#w#..','...#wwwww#..','....#####...','..r...r.....','......r..r..'],
 tausch:['............','............','.bb......bb.','.bwb....bwb.','..bwwbbwwb..','..wwwwwwww..','.wwwwwwwwww.','..ww#w#ww#..','...w#w#w#...','....#.#.....','............','............'],
 affe:['............','...bbbbbb...','..bbbbbbbb..','..bbwwwwbb..','bbbw#ww#wbbb','bwbw#ww#wbwb','bbbwwwwwwbbb','..bww##wwb..','..bwwwwwwb..','...bw##wb...','....bbbb....','............'],
 uhr:['.##########.','..bbbbbbbb..','..#wwwwww#..','..#wggggw#..','...#wggw#...','....#gg#....','....#wg#....','...#wwgw#...','..#wwggww#..','..#gggggg#..','..bbbbbbbb..','.##########.'],
 schloss:['....####....','...#....#...','..#......#..','..#......#..','.##########.','.#gggggggg#.','.#ggg##ggg#.','.#ggg##ggg#.','.#gggg#ggg#.','.#gggggggg#.','.##########.','............'],
 siegel:['....rrrr....','..rrrrrrrr..','.rrrwwwwrrr.','.rrwrrrrwrr.','rrrwrwrwrrrr','rrrwrwrwrrrr','rrrwwwwwwrrr','rrrwwwwwrrrr','.rrrwwwwrrr.','.rrrrrrrrrr.','..rrrrrrrr..','....r..rr...'],
 plus:['............','.....gg.....','....gwwg....','...gwwwwg...','..gwwwwwwg..','.gggwwwwggg.','...gwwwwg...','...gwwwwg...','...gwwwwg...','...gggggg...','............','............'],
 tropfen:['.....r......','.....rr.....','....rrr.....','....rrrr....','...rrrrr....','...rwrrrr...','..rrwrrrr...','..rwrrrrrr..','..rwrrrrrr..','..rrrrrrrr..','...rrrrrr...','....rrrr....']};
function zeichen(n,cls){var c=leinwand(12,12,'zei '+(cls||'')),g=c.getContext('2d');(ZEI[n]||ZEI.tausch).forEach(function(z,y){for(var x=0;x<12;x++)if(ZF[z[x]])R(g,x,y,1,1,ZF[z[x]])});return c}
function bildchen(n,alt){var i=el('img','muenze');i.src=BASIS+'kampfwahl/'+n+'.png?v='+O.v;i.alt=alt||'';i.draggable=false;return i}
function schaedel(n){var s=el('span','sk'),i;for(i=0;i<n;i++)s.appendChild(bildchen('schaedel'));s.setAttribute('role','img');s.setAttribute('aria-label',t('skulls',{n:n}));return s}
// Der Schuldschein in zehn Stücken, 5 × 2, gerissen: Risslinien fest aus der Nummer
var PW=36,PH=26;
function stueckBild(i,da,dran){var c=leinwand(PW+8,PH+8),g=c.getContext('2d'),sp=i%5,ze=i/5|0,x,y;function riss(k,q){return Math.round((rausch(k*7+(q>>1),k)*2-1)*2.4+Math.sin(q*.45+k)*1.4)}
 function drin(x,y){return x>=4+(sp?riss(sp+ze*9,y+ze*PH):0)&&x<4+PW+(sp<4?riss(sp+1+ze*9,y+ze*PH):0)&&y>=4+(ze?riss(40,x+sp*PW):0)&&y<4+PH+(ze?0:riss(40,x+sp*PW))}
 for(y=0;y<PH+8;y++)for(x=0;x<PW+8;x++){if(!drin(x,y))continue;var rand=!drin(x-1,y)||!drin(x+1,y)||!drin(x,y-1)||!drin(x,y+1);
  if(da)R(g,x,y,1,1,rand?'#b79f6c':rausch(x+i*50,y)>.9?'#dcca9a':'#ead9ad');else if(rand)R(g,x,y,1,1,dran?'#d9604a':(x+y)%4<2?'#8a6a44':'#4a3220');else if(dran)R(g,x,y,1,1,'#4b1f14')}
 if(da){for(y=0;y<3;y++)for(x=7;x<PW;x+=1+(rausch(x,y+i)*2|0))if(rausch(x+i*9,y*3)>.3)R(g,x,11+y*6,1,1+(rausch(x,i)>.7),'#5f3d23');R(g,PW/2+3,5,3,3,'#2a2a2a');R(g,PW/2+3,5,1,1,'#9b9ca2')}else{R(g,PW/2+3,6,2,2,'#1a120c')}
 return c}

// ══ Aussehen ══
var CSS="#sbF,#sbK{--p:#d8c499;--p2:#b49c6c;--i:#24140a;--i2:#5f3d23;--b:#5d0b07;--r:#412614;--k:#c09a6c;--n:#1c1610;color:var(--i);font:20px/1.1 'AT3 Text',ui-monospace,monospace;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}"+
 "#sbF *,#sbK *{box-sizing:border-box}#sbF p,#sbK p{margin:0}#sbF button,#sbK button{font:inherit;color:inherit;border-radius:0;margin:0;cursor:pointer;touch-action:manipulation}#sbF:focus{outline:0}#sbF button:focus-visible,#sbK button:focus-visible{outline:3px solid #f2c14e;outline-offset:-3px}#sbF canvas,#sbK canvas,#sbF img,#sbK img{image-rendering:pixelated;display:block}"+
 "#sbF{position:fixed;inset:0;z-index:9650;display:flex;justify-content:center;background:#0b0810e8}#sbF .blatt{width:100%;max-width:600px;height:100%;display:flex;flex-direction:column;background:var(--p);box-shadow:inset 0 0 0 4px var(--r)}"+
 "#sbF .kopf{flex:none;margin:0;display:grid;grid-template-columns:84px minmax(0,1fr) 84px;align-items:center;padding:max(6px,env(safe-area-inset-top)) 8px 6px;background:var(--n);color:#f0c777;border-bottom:3px solid var(--r);text-align:center;font-size:25px;line-height:.95}#sbF .kopf button{min-height:44px;min-width:44px;background:#3a2a1a;border:2px solid #7d5834;color:#f6ecd0;font-size:20px;padding:2px 10px;justify-self:start}#sbF .kopf button:last-child{justify-self:end;font-size:28px;line-height:1}"+
 "#sbF .buehne{flex:none;position:relative;height:228px;background:#15110e;border-bottom:3px solid var(--r);overflow:hidden}#sbF .buehne.eng{height:196px}#sbF .buehne>canvas.gesicht{width:100%;height:100%;object-fit:cover;object-position:50% 0}#sbF .buehne:after{content:'';position:absolute;inset:52% 0 0;background:linear-gradient(#0000,#0b0810e6);pointer-events:none}"+
 "#sbF .wer{position:absolute;z-index:1;left:12px;right:126px;bottom:9px;color:#f6ecd0;text-shadow:2px 2px 0 #0b0810}#sbF .wer b{display:block;font-weight:normal;font-size:29px;line-height:.92;color:#f0c777;overflow-wrap:anywhere}#sbF .wer small{display:block;font-size:19px}#sbF .sk{display:flex;gap:3px;margin:4px 0 0}#sbF .sk img{width:20px;height:20px}"+
 "#sbF .tro{position:absolute;z-index:1;right:10px;bottom:10px;width:108px;background:#1c1610e6;border:2px solid #c49a3c;color:#f6ecd0;text-align:center;font-size:17px;line-height:.95;padding:3px 3px 5px}#sbF .tro canvas{width:60px;height:60px;margin:0 auto 3px}#sbF .tro em{display:block;font-style:normal;font-size:21px;color:#9fd07a}"+
 "#sbF .blaett{position:absolute;z-index:2;top:8px;width:48px;height:48px;background:#1c1610b8;border:2px solid #7d5834;color:#f6ecd0;font-size:30px;padding:0}#sbF .blaett.l{left:6px}#sbF .blaett.r{right:6px}"+
 "#sbF .rolle{flex:1 1 0;min-height:0;overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:7px;padding:7px 10px}"+
 "#sbF .frist{flex:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:7px}#sbF .frist>*{display:grid;grid-template-columns:44px minmax(0,1fr);gap:0 8px;align-items:center;min-height:76px;padding:5px 7px;text-align:left;background:#e8d9b0;border:2px solid var(--p2);line-height:.98;font-size:18px}#sbF .frist .zei{width:36px;height:36px;margin:0 auto}#sbF .frist b{display:block;font-weight:normal;font-size:27px;line-height:.95;color:var(--b)}"+
 "#sbF .frist .rot{background:#5d0b07;border-color:#d9604a;color:#ffe6cf;grid-template-columns:54px minmax(0,1fr)}#sbF .frist .rot b{color:#ffd06a;font-size:24px}#sbF .frist .rot canvas{width:54px;height:62px}#sbF .frist .rot u{display:inline-block;text-decoration:none;color:#fff3d2;border-bottom:2px solid #d9604a;margin-top:2px}#sbF .frist .knapp b{color:#a3241a}#sbF .balken{height:8px;background:#0b081055;margin-top:4px}#sbF .balken i{display:block;height:100%;background:#d9a53a}#sbF .rot .balken i{background:#ff7a52}"+
 "#sbF .schutz{flex:none;display:flex;align-items:center;gap:7px;font-size:17px;line-height:.95;color:var(--i2)}#sbF .schutz .zei{width:24px;height:24px;flex:none}#sbF .schutz span{flex:1;min-width:0}#sbF .schutz>div{display:flex;gap:3px}#sbF .schutz>div canvas{width:30px;height:34px;background:#1c1712;border:1px solid #8e1a0e}"+
 "#sbF .weg{flex:none;display:grid;grid-template-columns:48px minmax(0,1fr) auto;gap:1px 10px;align-items:center;width:100%;text-align:left;background:#e8d9b0;border:2px solid var(--p2);border-bottom-width:4px;padding:6px 8px;min-height:92px;line-height:1}#sbF .weg>.zei{width:48px;height:48px;grid-row:1/4}#sbF .weg b{font-weight:normal;font-size:26px;line-height:1;color:var(--b)}#sbF .weg .pf{grid-column:3;grid-row:1/4;font-size:30px;color:var(--b)}"+
 "#sbF .weg p{grid-column:2;display:grid;grid-template-columns:16px minmax(0,1fr);gap:6px;font-size:19px;line-height:1}#sbF .weg p .zei{width:16px;height:16px;margin-top:1px}#sbF .weg p.gut{color:#2f4a10}#sbF .weg p.boes{color:#7a1a12}#sbF .weg p.nein{color:var(--i2);grid-template-columns:16px minmax(0,1fr)}#sbF .weg.zu{background:#c4ae7e;border-style:dashed;cursor:default}#sbF .weg.zu>.zei{filter:grayscale(1);opacity:.55}#sbF .weg.zu b{color:var(--i2)}"+
 "#sbF .weg.dein{background:#f6ecd0;border-color:var(--b);cursor:default;display:block;padding:8px}#sbF .weg.dein .oben{display:grid;grid-template-columns:48px minmax(0,1fr);gap:1px 10px;align-items:center}#sbF .weg.dein .oben>.zei{width:48px;height:48px;grid-row:1/4}#sbF .weg.knapp{min-height:54px;grid-template-columns:32px minmax(0,1fr) auto;padding:4px 8px;border-bottom-width:2px}#sbF .weg.knapp>.zei{width:32px;height:32px;grid-row:1}#sbF .weg.knapp b{font-size:22px}#sbF .weg.knapp .pf{font-size:19px;grid-row:1}#sbF .weg.knapp small{display:block;font-size:17px;color:var(--i2)}"+
 "#sbF .schritte{display:flex;flex-direction:column;gap:3px;margin:7px 0;border-top:1px dotted var(--p2);padding-top:6px;font-size:20px}#sbF .schritte div{display:grid;grid-template-columns:20px minmax(0,1fr) auto;gap:8px}#sbF .schritte i{font-style:normal;width:18px;height:18px;border:2px solid var(--i2);line-height:14px;text-align:center}#sbF .schritte .ok{color:#2f4a10}#sbF .schritte .ok i{background:#3b5517;color:#fff;border-color:#3b5517}#sbF .schritte small{font-size:17px;color:var(--i2)}"+
 "#sbF .haupt,#sbK .haupt{display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;min-height:58px;background:#8f1a10;border:3px solid #f2c14e;outline:2px solid #2a1710;color:#fff3d2;font-size:29px;line-height:1;padding:4px 10px}#sbF .haupt small{font-size:18px;color:#f3cfae}#sbF .haupt[aria-disabled=true]{background:#6e5c42;border-color:#8a7552;color:#dccba4;cursor:default}#sbF .haupt[aria-disabled=true] small{color:#dccba4}"+
 "#sbF .neben,#sbK .neben{min-height:48px;background:var(--k);border:2px solid var(--r);color:var(--i);font-size:22px;padding:3px 14px}#sbF .wand{flex:none;background:#2a1b10;border-top:3px solid var(--r);padding:4px 8px max(6px,env(safe-area-inset-bottom))}#sbF .wand>div{display:grid;grid-template-columns:repeat(10,minmax(0,1fr))}#sbF .wand button{background:none;border:0;padding:0;min-height:48px;display:flex;align-items:center}#sbF .wand canvas{width:100%;height:auto}#sbF .wand button[aria-current=true]{background:#5d3a1c}#sbF .buehne.eng .tro canvas{width:48px;height:48px}#sbF .wand p{color:#c8b083;font-size:17px;text-align:center}"+
 "#sbF .sagen{flex:none;color:var(--b);font-size:19px;text-align:center;min-height:0}#sbF .nah{flex:1 1 0;min-height:0;position:relative;background:#15110e;overflow:hidden;border-bottom:3px solid var(--r)}#sbF .nah canvas{width:100%;height:100%;object-fit:cover;object-position:50% 0}#sbF .nah .wer{right:12px}#sbF .nah:after{content:'';position:absolute;inset:62% 0 0;background:linear-gradient(#0000,#0b0810e6);pointer-events:none}"+
 "#sbF .rede{flex:none;padding:14px 16px max(16px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:12px}#sbF .rede .satz{font-size:27px;line-height:1.05;min-height:114px;cursor:pointer}#sbF .rede .kommt{opacity:.22}#sbF .punkte{display:flex;gap:6px;justify-content:center}#sbF .punkte i{width:10px;height:10px;background:var(--p2)}#sbF .punkte i.an{background:var(--b)}"+
 "#sbF .frage{padding:10px 14px;display:flex;flex-direction:column;gap:9px;flex:1 1 0;min-height:0;overflow:auto}#sbF .frage h2,#sbF .folge h2{font:inherit;font-size:34px;line-height:.95;color:var(--b);margin:0}#sbF .aus{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;align-items:center;width:100%;min-height:78px;text-align:left;background:#f6ecd0;border:3px solid var(--r);border-bottom-width:5px;padding:7px 12px;line-height:1}#sbF .aus b{font-weight:normal;font-size:27px;color:var(--b)}#sbF .aus span{font-size:19px;grid-column:1}#sbF .aus .preis{grid-column:2;grid-row:1/3;display:flex;flex-direction:column;align-items:center;font-size:25px;color:var(--i)}#sbF .aus .preis img{width:28px;height:28px}#sbF .aus .preis small{font-size:16px;color:#7a1a12}#sbF .aus[aria-disabled=true]{opacity:.55;cursor:default}"+
 "#sbF .lass{align-self:center;min-height:48px;background:none;border:0;border-bottom:2px dotted var(--i2);color:var(--i2);font-size:20px;padding:4px 14px}#sbF .lass.frag{background:#5d0b07;color:#ffe6cf;border:2px solid #d9604a}"+
 "#sbF .folge{padding:10px 14px max(12px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:9px;flex:none}#sbF .folge h2{font-size:46px;text-align:center;letter-spacing:2px}#sbF .folge.gut h2{color:#3b5517}#sbF .folge>p{text-align:center;font-size:21px}#sbF .extra.rot{display:grid;grid-template-columns:20px auto;gap:8px;justify-content:center;align-items:center;color:#7a1a12;padding:4px 10px}#sbF .extra.rot .zei{width:20px;height:20px}#sbF .zettel{background:#ead9ad;border:1px solid #b79f6c;border-width:1px 1px 3px;padding:5px 12px 7px;text-align:center;font-size:20px;line-height:1.05;color:var(--i)}#sbF .zettel small{display:block;font-size:17px;color:var(--i2)}"+
 "#sbF .frist .warn{background:#5d0b07;border-color:#d9604a;color:#ffe6cf;font-size:17px}#sbF .frist .warn b{color:#ffd06a;font-size:22px}#sbF .schritte .frei{grid-template-columns:20px minmax(0,1fr) auto;align-items:center;min-height:48px}#sbF .schritte .frei small{grid-column:2;grid-row:2;margin-top:-4px}#sbF .schritte .frei i{grid-row:1/3}#sbF .schritte .ok.frei{display:grid;min-height:0}#sbF .schritte .ok.frei i{grid-row:1}#sbF .schritte .frei .neben{grid-column:3;grid-row:1/3;min-width:72px}"+
 "#sbF .brief{flex:none;margin:auto 4px;background:#ead9ad;border:1px solid #b79f6c;box-shadow:0 4px 0 #b49c6c;padding:18px 18px 16px;display:flex;flex-direction:column;gap:13px;font-size:23px;line-height:1.08}#sbF .brief .von{font-size:19px;color:var(--i2);border-bottom:1px dotted var(--i2);padding-bottom:9px}#sbF .brief .erst{color:var(--b);font-size:26px;line-height:1.02}#sbF .brief .gruss{display:flex;justify-content:space-between;align-items:center}#sbF .brief .name{font-size:28px;color:var(--b)}#sbF .brief .siegel{width:72px;height:72px}#sbF .brief .ps{font-size:21px;color:var(--i2)}#sbF .fuss{flex:none;padding:10px 14px max(14px,env(safe-area-inset-bottom))}"+
 "#sbF .preisk{display:grid;grid-template-columns:96px minmax(0,1fr);gap:12px;align-items:center;background:#1c1610;border:3px solid #c49a3c;color:#f6ecd0;padding:8px;line-height:1}#sbF .preisk canvas{width:96px;height:96px}#sbF .preisk b{display:block;font-weight:normal;font-size:27px;color:#f0c777}#sbF .preisk em{display:block;font-style:normal;font-size:27px;color:#9fd07a}#sbF .preisk small{display:block;font-size:17px;color:#cbb891;margin-top:3px}#sbF .extra{background:#e8d9b0;border:2px solid var(--p2);padding:7px 10px;text-align:center}"+
 "#sbK{position:fixed;z-index:9000;left:8px;right:8px;bottom:max(8px,env(safe-area-inset-bottom));max-width:460px;margin:0 auto;background:var(--p);border:3px solid var(--r);box-shadow:inset 0 0 0 3px var(--p2),0 0 0 3px #0b0810;padding:9px}#sbK[hidden]{display:none}#sbK canvas.szene{width:100%;height:auto;border:2px solid var(--r)}#sbK b{display:block;font-weight:normal;font-size:29px;line-height:1;color:var(--b);margin:8px 2px 2px}#sbK p{font-size:21px;line-height:1.05;margin:0 2px 9px}#sbK .zwei{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px}#sbK .haupt{min-height:56px;font-size:26px}"+
 "@media (max-height:760px) and (orientation:portrait){#sbF .buehne,#sbF .buehne.eng{height:150px}#sbF .weg{min-height:78px}#sbF .tro canvas{width:44px;height:44px}#sbF .rolle{gap:5px;padding:5px 8px}#sbF .rede .satz{font-size:24px;min-height:80px}#sbF .preisk canvas{width:72px;height:72px}#sbF .preisk{grid-template-columns:72px minmax(0,1fr)}}"+
 "@media (orientation:landscape) and (max-height:560px){#sbF .blatt{max-width:none;display:grid;grid-template-columns:42% minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;padding:0 env(safe-area-inset-right) 0 env(safe-area-inset-left)}#sbF .kopf{grid-column:1/3;padding:3px 8px;font-size:23px}#sbF .buehne,#sbF .buehne.eng,#sbF .nah{grid-column:1;grid-row:2/4;height:auto;min-height:0;border:0;border-right:3px solid var(--r)}#sbF .rolle,#sbF .rede,#sbF .frage,#sbF .folge{grid-column:2;grid-row:2;min-height:0;overflow:auto}#sbF .rede{justify-content:center}#sbF .wand{grid-column:2;grid-row:3;padding:2px 6px}#sbF .wand button{min-height:44px}#sbF .wand p{display:none}#sbF .weg{min-height:64px}#sbF .frist>*{min-height:64px}#sbF .folge.solo{grid-row:2/4}#sbF .frage{grid-row:2/4}#sbK{left:auto;right:8px;width:380px;margin:0}#sbK canvas.szene{height:96px;object-fit:cover}}";
function stil(){if(D.getElementById('sbCss'))return;var s=el('style');s.id='sbCss';s.textContent=CSS;D.head.appendChild(s)}

// ══ Wann darf etwas aufgehen? Nie über einen Kampf, eine Frage oder eine andere offene Karte ══
var FREMD='#bgF,#sbE,.arena-frage,.tut-deck,#at3Kampffenster,#trF,#awF,#nbF,#rwF,#wlF,#fkF,#frF,#nhF,#nkF,#rfF,#rkF,#rlF,#wlV:not([hidden]),#ludus4 .l4u,#ludus4 .l4rahmen>.l4karte:not([hidden])';
function kampf(){return !!(root.AT3Kampf&&root.AT3Kampf.offen||D.querySelector('#at3Kampffenster,.arena-frage'))}
// Der Tagesbericht hält nur die Kontaktkarte auf, nicht die letzte Frage und die Folge (er liegt danach noch da)
function frei(was){if(D.hidden||S||kampf()||!O||!O.bereit())return false;if(root.L4KERKERLEUTE&&root.L4KERKERLEUTE.kommt())return false;      // BG10: erst sieht man ihn gefesselt heimkommen
 return ![].some.call(D.querySelectorAll(FREMD+(was==='frage'||was==='folge'||was==='post'?'':',#ludus4 .lb2karte:not([hidden])')),function(e){return e.getClientRects().length>0})}
// Etwas steht an: warten, bis Platz ist, und die Karte weglegen, solange anderes Vorrang hat
function schauen(){clearTimeout(UHR);if(!M||!TX||S)return;MERK.tag=heute();var was=vonSelbst(M,MERK);if(!was){karteZu();return}
 if(K){if(kampf()||D.querySelector('#trF,#awF'))K.hidden=true;else K.hidden=false}
 if((!K||K.dataset.was!==was)&&frei(was))bossTexte(M.id).then(function(){if(!frei(was)||vonSelbst(M,MERK)!==was)return;if(was==='frage'||was==='folge'||was==='post'){karteZu();auf(was)}else karte(was)});
 UHR=setTimeout(schauen,700)}
function heute(){var k=O.kern(),x=k&&k.zustand&&k.zustand.tick;return Math.floor((x||TICK)/TAG)}

// ══ Kontaktkarte ══
function karteZu(){if(K){[].forEach.call(K.querySelectorAll('canvas'),function(c){c.width=c.height=0});K.remove();K=null}}
function karte(was){karteZu();stil();var d=M,art=kontaktArt(d),e=K=el('div');e.id='sbK';e.dataset.was=was;e.setAttribute('role','dialog');e.setAttribute('aria-label',t('buch'));
 var b=el('button','haupt',was==='eilig'?t('auftritt.auf'):t('kontakt.auf.'+art)),s=el('button','neben',t('spaeter'));dazu(e,kontaktBild(was==='eilig'?'bill':art),el('b','',was==='eilig'?t('eilig.titel'):t('kontakt.titel.'+art)),el('p','',was==='eilig'?t('eilig',{name:kurz(name(d.id))}):kontaktSatz(d)),dazu(el('div','zwei'),b,s));
 b.onclick=function(){weg();auf(was==='eilig'?'buch':hatBrief()?'brief':'auftritt')};s.onclick=weg;function weg(){if(was==='eilig')MERK.eilig=d.q;else MERK.weg=M.q+':'+M.st;karteZu()}D.body.appendChild(e)}

// ══ Die ganze Seite ══
function auf(seite){if(AUS||!M||!O)return Promise.resolve(false);return bereit().then(function(){return bossTexte(M.id)}).then(function(){if(kampf())return false;var t0=root.performance.now();karteZu();if(!S){stil();
   var vb=root.AT3VB&&root.AT3VB.karten;if(vb)try{vb.zu()}catch(e){}if(root.L4&&root.L4.karteZu)root.L4.karteZu();var F=el('div');F.id='sbF';F.tabIndex=-1;F.setAttribute('role','dialog');F.setAttribute('aria-modal','true');F.setAttribute('aria-label',t('buch'));
   S={F:F,vorher:D.activeElement,sperre:0,wartet:null,zeigt:'',nr:null,frag:false};D.body.appendChild(F);D.addEventListener('keydown',taste,true);O.pause();F.focus({preventScroll:true})}
  S.seite=seite&&seite!=='buch'?seite:erste();if(S.seite==='folge')MERK.folge=M.q;if(S.seite==='frage'&&M.frage)MERK.frage=M.q+':'+heute();if(S.seite==='post'){MERK.post=postKey(M);try{root.localStorage.setItem('at3.bo14',MERK.post)}catch(e){}}mal();mess.auf=root.performance.now()-t0;mess.laengster=Math.max(mess.laengster,mess.auf);return true})}
function hatBrief(){return !!eigen(M).brief&&/^(letter|bill|hook|basket|verdict)$/.test(kontaktArt(M))&&M.st===1}
function erste(){return M.st===5?'folge':M.frage?'frage':M.st===1||M.st===2&&!M.weg&&MERK.gesehen!==M.q+':'+M.frist?hatBrief()?'brief':'auftritt':postKey(M)&&MERK.post!==postKey(M)?'post':'buch'}
function stumm(){if(root.AT3NAH&&S&&S.nah){root.AT3NAH.stopp();S.nah=null}}
function zu(){var X=S;if(!X)return;stumm();S=null;D.removeEventListener('keydown',taste,true);for(var k in STAND){STAND[k].width=STAND[k].height=0;delete STAND[k]}[].forEach.call(X.F.querySelectorAll('canvas'),function(c){c.width=c.height=0});X.F.remove();clearTimeout(X.uhr);O.weiter();
 if(M&&(M.st===1||M.st===2))MERK.weg=M.q+':'+M.st;if(X.vorher&&X.vorher.focus)try{X.vorher.focus({preventScroll:true})}catch(e){}UHR=setTimeout(schauen,700)}
function zurueck(){if(S.seite==='brief'&&S.vomBuch){S.vomBuch=false;S.seite='buch';return mal()}if(S.seite==='frage'&&S.vomBuch){S.vomBuch=false;S.seite='buch';return mal()}if(S.nr!=null){S.nr=null;return mal()}zu()}
function taste(e){if(!S)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();zurueck()}else if(e.key==='Tab'){var L=[].slice.call(S.F.querySelectorAll('button')),i=L.indexOf(D.activeElement);if(!L.length)return;if(!e.shiftKey&&i===L.length-1){e.preventDefault();L[0].focus()}else if(e.shiftKey&&i<=0){e.preventDefault();L[L.length-1].focus()}}}
function klick(b,f){b.onclick=function(){if(S&&Date.now()>=S.sperre&&b.getAttribute('aria-disabled')!=='true')f()};return b}
function sperren(b,ja){if(ja)b.setAttribute('aria-disabled','true');return b}
// Befehl schicken und auf die Antwort warten (meld.n steigt); solange ist alles gesperrt
function schick(art,w){var X=S;if(X.wartet)return;w=Object.assign({q:M.q},w);X.wartet={n:M.meld?M.meld.n:0,art:art};X.sagt=t('wort.warten');O.kern().befehl(art,w);mal();X.uhr=setTimeout(function(){if(S===X&&X.wartet){X.wartet=null;X.sagt=t('grund.refused');mal()}},12000)}
function antwort(){var X=S,m=M&&M.meld;if(!X||!X.wartet||!m||m.n<=X.wartet.n)return;var a=X.wartet.art;X.wartet=null;clearTimeout(X.uhr);X.sagt=m.ok?'':t('grund.'+m.grund);
 if(m.ok){if(a==='bqGesehen'&&M.st===2)gesehen(M);X.seite=M.st===1?erste():'buch';X.vomBuch=false;X.nr=null;if(a==='bqGesehen'&&M.st===0){zu();if(M.ende)schluss();return}if(M.st===5){X.seite='folge';MERK.folge=M.q}}}

function kopf(titel){var z=klick(el('button','','‹ '+t('zurueck')),zurueck),x=klick(el('button','','×'),zu);x.setAttribute('aria-label',t('zu'));return dazu(el('div','kopf'),z,el('div','',titel),x)}
function werSchild(id,klein){var e=NAMEN[id];return dazu(el('div','wer'),el('b','',e.name),el('small','',klein!=null?klein:e.bande),schaedel(e.stufe))}
function troSchild(id){var x=trophaee(id),c=leinwand(72,72);if(!x)return null;trophaeeMalen(c,id);var e=dazu(el('div','tro'),c,el('span','',x.name),el('em','',x.bonus));return e}
function mal(){var X=S,alt=X.F.firstChild,rolle=X.F.querySelector('.rolle,.frage'),y=rolle?rolle.scrollTop:0,B=el('div','blatt'),k=X.seite+':'+(X.nr==null?'':X.nr),neu=X.zeigt!==k,A=D.activeElement,wo=!neu&&A&&X.F.contains(A)?[].indexOf.call(X.F.querySelectorAll('button'),A):-1;
 if(neu){X.sperre=Date.now()+(alt?280:0);X.zeigt=k;X.frag=false;stumm()}else if(X.seite==='auftritt'||X.seite==='folge'&&!X.wartet)stumm();
 ({brief:brief,post:post,auftritt:auftritt,frage:frage,folge:folge}[X.seite]||buch)(B);if(alt){[].forEach.call(alt.querySelectorAll('canvas'),function(c){c.width=c.height=0});X.F.replaceChild(B,alt)}else X.F.appendChild(B);
 rolle=B.querySelector('.rolle,.frage');if(rolle&&!neu)rolle.scrollTop=y;if(X.los){var f=X.los;X.los=null;f()}if(wo>=0){var L=X.F.querySelectorAll('button');(L[Math.min(wo,L.length-1)]||X.F).focus({preventScroll:true})}else if(neu)X.F.focus({preventScroll:true})}
function sagen(B){if(S.sagt)B.appendChild(el('p','sagen',S.sagt)).setAttribute('role','status')}

// ── Sprechende Nahaufnahme: eine Leinwand, ein Satz ──
function nahaufnahme(cv,satz,text,id,ku,fertig){var X=S;X.los=function(){X.nah=1;Promise.all([O.nah(),bossFigur(id)]).then(function(r){var N=r[0],F=r[1];if(S!==X||!cv.isConnected)return;N.zeige({cv:cv,satz:satz,text:text,g:F.g,p:{zug:M.kontakt&&M.kontakt.zug>=0?M.kontakt.zug:6,dwi:{}},ku:function(){return ku},bild:function(w){return bossBild(F,w)},fertig:fertig,fehler:function(e){satz.textContent=text;console.warn('BO3 close-up:',e)}});if(O.sprich)O.sprich(text)}).catch(function(e){if(satz.isConnected)satz.textContent=text;console.warn('BO3 close-up:',e)})}}

// ── Brief vor dem ersten Auftritt (BO10: Clawback), später im Buch noch einmal zu lesen (nr = Seite eines Besiegten) ──
function brief(B){var X=S,id=X.briefVon||M.id,b=BT[id]&&BT[id].brief,p=el('div','brief'),z=el('div','rolle'),w=id===M.id?werte(M):{},Z;if(!b){X.seite='auftritt';return auftritt(B)}Z=b.zeilen.map(function(s){return fuell(s,w)}).filter(Boolean);
 dazu(p,el('p','von',b.von));Z.forEach(function(s,i){p.appendChild(el('p',i?'':'erst',s))});if(b.posten)p.appendChild(rechnung(b));dazu(p,dazu(el('div','gruss'),dazu(el('div'),el('p','',b.gruss),el('p','name',b.name)),b.siegel==='knopf'?knopfBild():b.siegel==='krug'?krugBild():b.siegel==='haken'?hakenBild():b.siegel==='blume'?blumenBild():b.siegel==='wurst'?wurstBild():b.siegel==='schwert'?schwertBild():siegelBild()),b.ps?el('p','ps',b.ps):null);z.appendChild(p);
 dazu(B,kopf(b.titel),z,dazu(el('div','fuss'),klick(el('button','haupt',X.vomBuch?t('buch'):b.knopf),function(){if(X.vomBuch)return zurueck();X.seite='auftritt';mal()})));if(!X.vomBuch&&O.sprich)O.sprich(Z.join(' '))}
// BO14: Post mitten in der Quest, gleiches Blatt
function post(B){var X=S,d=M,b=(eigen(d).post||{})[d.kontakt&&d.kontakt.post],p=el('div','brief'),z=el('div','rolle'),w=werte(d);if(!b){X.seite='buch';return buch(B)}var L=b.zeilen.map(function(s){return fuell(s,w)}).filter(Boolean);
 dazu(p,el('p','von',b.von));L.forEach(function(s,i){p.appendChild(el('p',i?'':'erst',s))});dazu(p,dazu(el('div','gruss'),dazu(el('div'),el('p','',b.gruss),el('p','name',b.name)),b.siegel==='blume'?blumenBild():b.siegel==='wurst'?wurstBild():b.siegel==='schwert'?schwertBild():siegelBild()),b.ps?el('p','ps',b.ps):null);z.appendChild(p);
 dazu(B,kopf(b.titel),z,dazu(el('div','fuss'),klick(el('button','haupt',b.knopf||t('buch')),function(){X.seite='buch';mal()})));if(O.sprich)O.sprich(L.join(' '))}
// BO12: Rechnung mit Posten; Berta siegelt mit dem Boden eines nassen Krugs
function rechnung(b){var t=el('div');t.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 12px;font-size:21px;line-height:1.02';b.posten.concat(b.summe?[b.summe]:[]).forEach(function(z,i){var s=b.summe&&i===b.posten.length;z.forEach(function(x,j){var e=el('span','',x);e.style.cssText=(j?'text-align:right;':'')+(s?'border-top:2px solid var(--b);padding-top:5px;color:var(--b);font-size:25px':'');t.appendChild(e)})});return t}
function krugBild(){var c=leinwand(48,48,'siegel'),g=c.getContext('2d'),x,y,r,w;for(y=0;y<48;y++)for(x=0;x<48;x++){r=Math.hypot(x-23.5,y-23.5);w=Math.atan2(y-23.5,x-23.5);if(r>15.5+Math.sin(w*3)*.7&&r<20.5+Math.sin(w*4+1)*.9&&!(w>.5&&w<.95)&&rausch(x,y)>.12)R(g,x,y,1,1,r>19.4||r<16.6?'#8a5a24':'#b98a48')}[[40,40,3],[44,35,2],[35,45,2],[9,43,2]].forEach(function(p){R(g,p[0],p[1],p[2],p[2],'#a87838')});return c}
// BO16: Corvo siegelt gar nicht, er hängt auf: ein Haken durch das Papier
function hakenBild(){var c=leinwand(48,48,'siegel'),g=c.getContext('2d'),i,a;function p(x,y){R(g,x-1,y-1,6,6,'#24140a')}function q(x,y,k){R(g,x,y,4,4,k>.5?'#8d989c':'#6f797d');R(g,x,y,2,2,'#dfe7e8')}var P=[];for(i=0;i<14;i++)P.push([27,6+i]);for(i=0;i<=26;i++){a=i/26*3.9;P.push([17+Math.cos(a)*10,20+Math.sin(a)*13])}
 P.forEach(function(e){p(Math.round(e[0]),Math.round(e[1]))});P.forEach(function(e,j){q(Math.round(e[0]),Math.round(e[1]),(j%5)/5)});R(g,22,2,14,7,'#24140a');R(g,23,3,12,5,'#7d5834');R(g,23,3,12,1,'#b08050');return c}
// BO18: Gorb siegelt mit einer Scheibe Wurst
function wurstBild(){var c=leinwand(48,48,'siegel'),g=c.getContext('2d'),x,y,r;for(y=0;y<48;y++)for(x=0;x<48;x++){r=Math.hypot(x-23.5,y-23.5)+Math.sin(Math.atan2(y-23.5,x-23.5)*5)*.6;if(r<20)R(g,x,y,1,1,r>18.6?'#24140a':r>16.4?'#6a2015':rausch(x>>1,y>>1)>.8?'#ecc9ae':y<18?'#b4543c':'#a04a34')}
 [[15,17,4],[27,13,3],[30,27,4],[17,30,3],[23,22,2]].forEach(function(p){R(g,p[0],p[1],p[2],p[2],'#f0d8c0');R(g,p[0],p[1]+p[2]-1,p[2],1,'#d3a88c')});return c}
// BO19: Malchus siegelt schwarz, mit einem aufrechten Richtschwert
function schwertBild(){var c=leinwand(48,48,'siegel'),g=c.getContext('2d'),x,y,r,w;for(y=0;y<48;y++)for(x=0;x<48;x++){w=Math.atan2(y-23.5,x-23.5);r=Math.hypot(x-23.5,y-23.5)-Math.sin(w*4+.6)*1.1;if(r<20.5)R(g,x,y,1,1,r>18.8?'#0b0810':r>15.6?(y<20?'#4a4048':'#332b33'):r>14.4?'#0b0810':'#241d24')}
 R(g,22,11,4,19,'#0b0810');R(g,23,12,2,18,'#b9a9b4');R(g,23,12,1,18,'#e0d4da');R(g,17,30,14,3,'#0b0810');R(g,18,30,12,2,'#b9a9b4');R(g,22,33,4,5,'#0b0810');R(g,23,33,2,4,'#8f7f8a');return c}
// BO15: Nella siegelt mit einer gepressten Blume
function blumenBild(){var c=leinwand(48,48,'siegel'),g=c.getContext('2d'),i,j,x,y;for(i=0;i<26;i++){R(g,24+Math.round(Math.sin(i*.16)*2),21+i,2,1,'#4f6230');if(i===12||i===18)for(j=0;j<8;j++)R(g,(i===12?25+j:23-j),21+i-(j>>1),2,2,j%3?'#66783d':'#4f6230')}
 for(i=0;i<7;i++){var a=i/7*6.283-.3;for(j=4;j<13;j++){x=25+Math.cos(a)*j;y=15+Math.sin(a)*j;var b=j<6||j>11?2:4;R(g,x-b/2,y-b/2,b,b,j>10?'#5f4a78':(i+j)%4?'#8b6fa8':'#a98cc2')}}R(g,22,12,6,6,'#7d5834');R(g,23,13,4,4,'#c49a3c');R(g,24,13,1,1,'#f2d27a');
 for(i=0;i<9;i++)R(g,8+rausch(i,5)*32,6+rausch(i,8)*34,1,1,'#7a8f3a');return c}
// BO11: Crispin siegelt mit einem Knopf
function knopfBild(){var c=leinwand(48,48,'siegel'),g=c.getContext('2d'),x,y,r;for(y=0;y<48;y++)for(x=0;x<48;x++){r=Math.hypot(x-23.5,y-23.5);if(r<20)R(g,x,y,1,1,r>18.4?'#24140a':r>15?(y<20?'#a98a5c':'#7d5834'):r>13.6?'#4a3220':y<18?'#96764a':'#8a6a40')}
 [[18,18],[28,18],[18,28],[28,28]].forEach(function(p){R(g,p[0]-1,p[1]-1,4,4,'#24140a')});for(x=0;x<11;x++){R(g,18+x,18+x,2,2,'#e8d9b0');R(g,29-x,18+x,2,2,'#cbb891')}return c}
function siegelBild(){var c=leinwand(48,48,'siegel'),g=c.getContext('2d'),x,y,r,w;for(y=0;y<48;y++)for(x=0;x<48;x++){w=Math.atan2(y-24,x-24);r=Math.hypot(x-24,y-24)-Math.sin(w*5+1)*1.6-Math.sin(w*3)*1.4;if(r<21)R(g,x,y,1,1,r>19?'#6a0f08':r>16?'#b3261a':r>14.6?'#6a0f08':y<20&&r<14?'#a3241a':'#8e1a0e')}
 [[15,14,15,31],[23,12,23,33],[31,14,31,31]].forEach(function(l,i){for(y=l[1];y<l[3];y++)R(g,l[0]+Math.round((y-22)*(i-1)*-.12),y,3,1,y%7?'#5a0a05':'#d9604a')});return c}      // drei Krallen

// ── 2 Auftritt ──
function auftritt(B){var X=S,d=M,L=saetze(d),i=X.satz=Math.min(X.satzQ===d.q?X.satz|0:0,L.length-1),cv=leinwand(320,208,'gesicht'),satz=el('p','satz'),pu=el('div','punkte'),letzt=i===L.length-1;X.satzQ=d.q;satz.textContent=L[i];
 L.forEach(function(_,j){pu.appendChild(el('i',j<=i?'an':''))});satz.onclick=function(){if(root.AT3NAH)root.AT3NAH.sag()};
 var h=klick(el('button','haupt',letzt?t('auftritt.auf'):t('weiter')),function(){if(!letzt){X.satz++;return mal()}if(M.st===1)schick('bqGesehen',{});else{gesehen(M);X.seite='buch';mal()}});sperren(h,X.wartet);
 dazu(B,kopf(t('kontakt.titel.'+auftrittArt(d))),dazu(el('div','nah'),cv,werSchild(d.id)),dazu(el('div','rede'),satz,L.length>1?pu:null,h));if(X.wartet)return;nahaufnahme(cv,satz,L[i],d.id,KU[auftrittArt(d)])}

// ── 3 Buch ──
function wand(d,nr,neu){var w=el('div','wand'),z=el('div');for(var i=0;i<10;i++)(function(i){var da=i<d.fertig.length,b=dazu(el('button'),stueckBild(i,da,!da&&i===d.nr&&!d.ende));b.setAttribute('aria-label',da?t('stueck',{n:i+1,name:name(d.fertig[i].id)}):t('stueck.offen',{n:i+1}));b.setAttribute('aria-current',String(i===nr));if(neu)sperren(b,true);klick(b,function(){S.nr=i===akt(d)?null:i;S.seite='buch';mal()});z.appendChild(b)})(i);
 return dazu(w,z,neu?el('p','',t('folge.papier',{n:d.fertig.length})):null)}
function akt(d){return d.ende?9:d.nr}
function buch(B){var d=M,nr=S.nr==null?akt(d):S.nr;B.appendChild(kopf(t('buch')));if(nr<d.fertig.length)fertigSeite(B,d,nr);else if(nr===d.nr&&d.st>=1&&d.st<=4)bossSeite(B,d);else warteSeite(B,d,nr);B.appendChild(wand(d,nr))}
function blaettern(b,nr){var l=klick(el('button','blaett l','‹'),function(){geh(nr-1)}),r=klick(el('button','blaett r','›'),function(){geh(nr+1)});l.setAttribute('aria-label',t('stueck.offen',{n:nr}));r.setAttribute('aria-label',t('stueck.offen',{n:nr+2}));function geh(n){S.nr=n===akt(M)?null:n;mal()}if(nr>0)b.appendChild(l);if(nr<9&&nr<akt(M))b.appendChild(r)}
function buehne(B,id,ku,klein,nr,eng,ohne){var b=el('div','buehne'+(eng?' eng':'')),c=leinwand(320,208,'gesicht');bossStand(c,id,ku);dazu(b,c,werSchild(id,klein),ohne?null:troSchild(id));blaettern(b,nr);B.appendChild(b)}
function balken(u){var b=el('div','balken'),i=el('i');i.style.width=Math.max(3,Math.min(100,u*100))+'%';b.appendChild(i);return b}
function bossSeite(B,d){var X=S,r=el('div','rolle'),f=el('div','frist'),g=d.gefahr,steht=g&&g.wartet,w=d.wege.filter(function(w){return w.id===d.weg})[0];buehne(B,d.id,KU[auftrittArt(d)],null,d.nr,!!w);
 var z=dazu(el('div',d.rest<TAG?'knapp':''),zeichen('uhr'),dazu(el('div'),el('b','',dauer(d.rest)),el('span','',steht?t('frist.steht'):t('frist')),balken(d.rest/Math.max(d.rest,TAG*5))));f.appendChild(z);
 if(g){var c=leinwand(108,124),q=dazu(el('button','rot'),c,dazu(el('div'),el('span','',gefahrText(d)),el('b','',g.rest?t('gefahr.in',{zeit:dauer(g.rest)}):t('gefahr.jetzt')),(d.rettung||[]).length?el('u','',t('gefahr.weg')+' ›'):null));mannStand(c,g.pid,1);if(d.kontakt&&d.kontakt.schild){var rk=el('div');rk.style.cssText='position:relative;flex:none;line-height:0;padding:0';q.replaceChild(rk,c);rk.appendChild(c);schildAm(d,rk)}f.appendChild(klick(q,function(){X.seite='frage';X.vomBuch=true;mal()}))}else if(d.vorbei&&eigen(d).warnungVorbei&&!(w&&((eigen(d).wege||{})[w.id]||{}).warnung)){var wv=eigen(d).warnungVorbei;f.appendChild(dazu(el('div',''),zeichen('siegel'),dazu(el('div'),el('span','',wv[0]),el('b','',wv[1]),el('span','',wv[2]))))}else if(eigen(d).warnung&&!(eigen(d).warnungWeg&&d.wege.some(function(x){return x.id===eigen(d).warnungWeg&&!x.geht}))){var wa=w&&((eigen(d).wege||{})[w.id]||{}).warnung||eigen(d).warnung;f.appendChild(dazu(el('div','warn'),zeichen('tropfen'),dazu(el('div'),el('span','',wa[0]),el('b','',wa[1]),el('span','',wa[2]))))}r.appendChild(f);
 // Wege: der eigene aufgeklappt, die anderen klein zum Wechseln
 var W=w?[w].concat(d.wege.filter(function(x){return x!==w})):d.wege;W.forEach(function(x){r.appendChild(x===w?deinWeg(d,x):wegKarte(d,x,!!w))});if(d.heim&&heimText(d,'buch'))r.insertBefore(el('p','extra',heimText(d,'buch')),f.nextSibling);if(wachtText(d))r.insertBefore(el('p','extra',wachtText(d)),f.nextSibling);sagen(r);
 var L=(d.schutz&&d.schutz.leute||[]).slice(0,5);if(L.length){var s=el('div','schutz'),h=el('div');L.forEach(function(p){var c=leinwand(60,68);mannStand(c,p,0);h.appendChild(c)});dazu(s,zeichen('siegel'),el('span','',t('siegel')),h);r.appendChild(s)}B.appendChild(r)}
function zeile(cls,zei,text){return dazu(el('p',cls),zeichen(zei),el('span','',text))}
function wegKarte(d,w,knapp){var x=wegText(d,w),b=el('button','weg'+(w.geht?'':' zu')+(knapp?' knapp':''));b.dataset.weg=w.id;b.appendChild(zeichen(x.bild));
 if(knapp)dazu(b,dazu(el('div'),el('b','',x.name),w.geht?null:el('small','',x.grund)),w.geht?el('span','pf',t('weg.wechseln')):zeichen('schloss','pf'));else dazu(b,el('b','',x.name),w.geht?zeile('gut','plus',x.bringt):zeile('nein','schloss',x.grund),w.geht?zeile('boes','tropfen',x.kostet):null,w.geht?el('span','pf','›'):null);
 return sperren(klick(b,function(){schick('bqWeg',{weg:w.id})}),!w.geht||S.wartet)}
function deinWeg(d,w){var x=wegText(d,w),e=el('div','weg dein'),s=naechsterSchritt(d,w),L=el('div','schritte'),k=d.st===4&&d.kampf,h,f;e.dataset.weg=w.id;dazu(e,dazu(el('div','oben'),zeichen(x.bild),el('b','',x.name),zeile('gut','plus',x.bringt),zeile('boes','tropfen',x.kostet)));
 w.schritte.forEach(function(q){if(q.frei&&!q.fertig&&!q.zu&&!q.form)return;var z=dazu(el('div',(q.fertig?'ok':'')+(q.frei?' frei':'')),el('i','',q.fertig?'✓':q.zu?'×':''),el('span','',q.zu?x.zu(q):x.schritt(q)),el('small','',q.fertig||q.zu||!q.ort?'':(q.frei?t('schritt.frei')+' · ':'')+weit(d,q.ort)));dazu(L,z);
  if(q.frei&&!q.fertig&&!q.zu){var g=klick(el('button','neben',t('schritt.los')),function(){var f=HILF.schritt;zu();f(M,w,q)});g.dataset.los=q.id;g.setAttribute('aria-label',t('schritt.los')+': '+x.schritt(q));z.appendChild(sperren(g,!HILF.schritt||S.wartet))}});if(w.schritte.length)e.appendChild(L);else e.appendChild(el('div','schritte'));
 if(k){f=HILF.kampf;h=dazu(el('button','haupt',t('kampf')),el('small','',(x.kampf?x.kampf+(/[.!?]$/.test(x.kampf)?' ':'. '):'')+weit(d,k.ort)));klick(h,function(){zu();f(M)})}
 else if(s){f=s.raetsel?HILF.raetsel:HILF.schritt;h=dazu(el('button','haupt',t('schritt.los')),el('small','',x.schritt(s)));klick(h,function(){zu();if(s.raetsel)f(M,s);else f(M,w,s)})}
 if(h){h.dataset.los=k?'kampf':s.id;if(!f){h.lastChild.textContent=t('nochnicht')}e.appendChild(sperren(h,!f||S.wartet))}return e}
function warteSeite(B,d,nr){var b=el('div','buehne'),c=kontaktBild('night'),r=el('div','rolle'),j=d.pause-heute(),dran=nr===d.nr&&d.st===0&&!d.ende;c.className='gesicht';dazu(b,c,dazu(el('div','wer'),el('b','',d.ende?t('ende'):dran?t('warte'):t('offen.name',{n:nr+1}))));blaettern(b,nr);B.appendChild(b);
 r.appendChild(el('p','extra',d.ende?t('ende.satz'):dran?t('warte.satz',null,d.nr):t('offen.satz')));if(dran){dazu(r,dazu(el('div','frist'),dazu(el('div'),zeichen('uhr'),el('b','',j>0?t('warte.ab',{zeit:t(j===1?'tag':'tage',{d:j})}):t('warte.bald')))));
  r.appendChild(sperren(klick(dazu(el('button','haupt',t('ruf')),el('small','',t('ruf.kurz'))),function(){MERK.weg='';schick('bqRuf',{})}),S.wartet))}if(d.schuld)r.appendChild(el('p','sagen',t('schulden',{n:d.schuld})));sagen(r);B.appendChild(r)}
function fertigSeite(B,d,nr){var e=d.fertig[nr],r=el('div','rolle'),x=trophaee(e.id);buehne(B,e.id,'keller',t('fertig',{tag:e.tag+1}),nr,false,true);if(x)r.appendChild(preisKarte(e.id,x));r.appendChild(el('p','extra',t('fertig.satz')));B.appendChild(r);var b=BT[e.id];if(!b){var X=S;bossTexte(e.id).then(function(){if(S===X&&X.seite==='buch'&&X.nr===nr||S===X&&d.ende)mal()});return}
 if(b.besitz&&b.besitz.wege.indexOf(e.weg)>=0)r.appendChild(el('p','extra',d.faden&&d.faden[b.besitz.faden]?b.besitz.voll:b.besitz.leer));if(d.ende&&nr===9&&b.schluss&&!AUS19)r.appendChild(klick(el('button','haupt',b.schluss.nochmal),function(){zu();schluss(true)}));if(b.zettel)r.appendChild(zettelKarte(b.zettel));if(b.brief){var k=klick(el('button','neben',b.brief.nochmal),function(){S.briefVon=e.id;S.vomBuch=true;S.seite='brief';mal()});r.appendChild(k)}}
function zettelKarte(s){return dazu(el('p','zettel'),el('small','',t('zettel')),D.createTextNode('“'+s+'”'))}
function preisKarte(id,x){var c=leinwand(96,96);trophaeeMalen(c,id);return dazu(el('div','preisk'),c,dazu(el('div'),el('b','',x.name),el('em','',x.bonus),el('small','',x.text)))}

// ── 4 Letzte Frage (oder früher: „Save him“) ──
function frage(B){var X=S,d=M,g=d.gefahr;if(!g){X.seite='buch';return buch(B)}var b=el('div','buehne'),c=leinwand(320,208,'gesicht'),f=el('div','frage'),n={name:kurz(g.name)},art=g.was==='tot'||g.was==='verletzt'?g.was:'sonst';mannStand(c,g.pid,1);
 dazu(b,c);schildAm(d,b,1);dazu(b,dazu(el('div','wer'),el('b','',g.name),el('small','',gefahrText(d)+' '+(g.rest?t('gefahr.in',{zeit:dauer(g.rest)}):t('gefahr.jetzt')))));var le=(g.was!=='verletzt'||g.wache)&&jeArt(d,'letzte')||{},wl=g.wache&&g.wache.leute||[],LT=wl.length&&le[d.frage?'jetztWache':'fruehWache']||le[d.frage?'jetzt':'frueh']||[];if(wl.length)n.wache=wl.map(function(m){return kurz(m.name)}).join(', ');dazu(f,el('h2','',LT[0]&&fuell(LT[0],n)||t(d.frage?'frage.'+art:'frage.frueh',n)),el('p','',LT[1]&&fuell(LT[1],n)||t(d.frage?'frage.satz':'frage.frueh.satz')));
 auswege(d,O.gold(),3).forEach(function(a){var k=dazu(el('button','aus'),el('b','',a.name),el('span','',a.text));k.dataset.aus=a.id;if(a.gold){var p=dazu(el('div','preis'),dazu(el('div'),bildchen('muenze')),el('div','',String(a.gold)));if(a.borg)p.appendChild(el('small','',t('rettung.borg',{n:a.borg})));k.appendChild(p)}f.appendChild(sperren(klick(k,function(){if(a.id==='guard'&&HILF.wache){var h=HILF.wache;zu();return h(d)}schick('bqRettung',{id:a.id})}),!a.geht||X.wartet))});
 if(d.frage){var l=el('button','lass'+(X.frag?' frag':''),X.frag?le.sicher||t('rettung.nein.sicher'):le.lass&&fuell(le.lass,n)||t('rettung.nein',{was:gefahrText(d)}));l.dataset.aus='0';f.appendChild(sperren(klick(l,function(){if(!X.frag){X.frag=true;X.sperre=Date.now()+350;return mal()}schick('bqRettung',{id:0})}),X.wartet))}sagen(f);dazu(B,kopf(t('buch')),b,f)}

// ── 5 Folge ──
function folge(B){var X=S,d=M;if(d.st!==5){X.seite='buch';return buch(B)}var sieg=d.aus==='sieg'||d.aus==='kerker',e=eigen(d),n=el('div','nah'),cv=leinwand(320,208,'gesicht'),f=el('div','folge'+(sieg?' gut':' solo')),satz=el('p','satz'),x=sieg&&trophaee(d.id),z=d.zugabe,w=werte(d),s=(e.folge||{})[d.aus],text=s&&fuell(s,w)||t('folge.'+d.aus+'.satz');
 satz.textContent=text;dazu(f,el('h2','',t('folge.'+d.aus)),satz);if(x)f.appendChild(preisKarte(d.id,x));
 var u=sieg&&zugabeText(d,z,w);if(u)f.appendChild(el('p','extra',u));else if(sieg&&z&&z.gold){var p=el('p','extra');dazu(p,bildchen('muenze'),D.createTextNode('+'+z.gold));f.appendChild(p)}
 if(z&&z.opfer){f.appendChild(el('p','extra',t('folge.opfer.'+(z.was==='tot'||z.was==='verletzt'?z.was:'sonst'),{name:OPFER.pid===z.opfer?kurz(OPFER.name):z.wer?kurz(z.wer):'One of yours'})))}
 (z&&z.extra||[]).forEach(function(x){extraText(d,{extra:[x]}).forEach(function(s){f.appendChild(x.gut||x.k==='pfand'||x.k==='pfandk'?el('p','extra',s):dazu(el('p','extra rot'),zeichen('tropfen'),el('span','',s)))})});if(d.aus==='sieg'||d.aus==='kerker'){if(e.zettel)f.appendChild(zettelKarte(e.zettel))}
 if(!sieg)f.appendChild(el('p','',t('folge.wieder',{n:3})));f.appendChild(sperren(klick(el('button','haupt',t(sieg?'folge.auf':'folge.zu')),function(){schick('bqGesehen',{})}),X.wartet));sagen(f);
 dazu(B,kopf(t('buch')),dazu(n,cv,werSchild(d.id)),f);if(sieg)B.appendChild(wand(d,d.fertig.length-1,true));if(!X.wartet)nahaufnahme(cv,satz,text,d.id,sieg?'keller':KU[auftrittArt(d)])}

// BO19: alle zehn bezahlt: Papier, letzter Brief, Abrechnung
var AUS19=/[?&]bo19=0(?![0-9])/.test(Q);
function schluss(vomBuch){if(AUS19||!O)return;O.pause();bossTexte('scharfrichter').then(function(){return O.skript('bossquest/schluss.js','AT3SCHLUSS')}).then(function(){var x=(BT.scharfrichter||{}).schluss;if(!x||!M)throw new Error('no ending');root.AT3SCHLUSS.zeige(M,API,x,O,function(){O.weiter();if(vomBuch)auf('buch')})}).catch(function(e){console.warn('BO19:',e);O.weiter()})}

// ══ Eingänge ══
// Missionstafel: ein Eintrag oben, solange die Geschichte läuft
var TAFEL=0,OPFER={pid:0,name:''};      // OPFER: wer zuletzt bedroht war, für die Folge (Tote stehen nicht mehr in den Daten)
function tafel(){if(TAFEL||!TX)return;var T=root.L4MISSION;if(!T||!T.art){TAFEL=setTimeout(function(){TAFEL=0;tafel()},1500);return}TAFEL=-1;
 T.art({id:'debt-book',gruppe:'schulden',gruppenName:t('tafel.gruppe'),knopf:t('tafel.auf'),still:true,name:function(){return t('buch')},text:function(){return M&&M.st===0&&!M.ende?t('tafel.warte',{n:M.fertig.length}):M&&M.nr!=null&&NAMEN[M.id]&&M.st!==1?NAMEN[M.id].name:''},
  bereit:function(){var l=lage(M);return{ja:!!l,rot:l&&l.rot,warum:M&&M.st===0&&!M.ende?'':l?l.text:''}},oeffne:function(){return auf('').then(function(ok){return{ok:!!ok}})}})}
// Tagesbericht: höchstens zwei Zeilen und der Knopf, nur im Bericht von gestern
// BO15: Nellas Gegengift hat gestern jemanden gerettet
function giftZeile(R){var g=M&&M.gerettet,s=!AUS&&TX&&R&&g&&g.tag===R.t&&heute()-R.t<=1?t('bericht.gegengift',{name:kurz(g.name)}):'';return s?'<p class="lb2z">'+s.replace(/[&<>"]/g,function(c){return'&#'+c.charCodeAt(0)+';'})+'</p>':''}
function bericht(R){return giftZeile(R)+affenZeile(R)+bericht0(R)}
// BO16: was Pickles heute gestohlen hat
function affenZeile(R){var a=M&&M.affe;if(AUS||!a||!TX||!R||heute()-R.t>1||a.tag<R.t)return'';var s=a.gold?t(a.gold>0?'affe.her':'affe.weg',{gold:Math.abs(a.gold)},a.tag):t('affe.nichts');return'<h4>'+t('affe.titel')+'</h4><p class="lb2z">'+s.replace(/[&<>"]/g,function(c){return'&#'+c.charCodeAt(0)+';'})+'</p>'}
function bericht0(R){if(AUS||!M||!TX||!R||heute()-R.t>1)return'';var bt=root.L4BETTLER&&root.L4BETTLER.bericht(M);if(bt)return'<p class="lb2z">'+bt.replace(/[&<>"]/g,function(c){return'&#'+c.charCodeAt(0)+';'})+'</p>';var vb=M.vor>0&&(eigen(M).vorbote||[]);if(vb&&vb[M.vor-1])return'<p class="lb2z">'+vb[M.vor-1].replace(/[&<>"]/g,function(c){return'&#'+c.charCodeAt(0)+';'})+'</p>';if(M.st<1||M.st>4)return'';var ht=heimText(M,'bericht'),n={name:kurz(name(M.id)),zeit:dauer(M.rest||0)},L=[M.st===1?t('bericht.kontakt'):t('bericht.offen',n)];if(ht)L.push(ht);if(wachtText(M))L.push(wachtText(M));if(M.gefahr&&M.st>1)L.push(t('bericht.gefahr',{opfer:M.gefahr.name,zeit:dauer(M.gefahr.rest||0)}));
 return'<h4>'+t('buch')+'</h4>'+L.map(function(s){return'<p class="lb2z">'+s.replace(/[&<>"]/g,function(c){return'&#'+c.charCodeAt(0)+';'})+'</p>'}).join('')+'<p class="lb2z"><button class="knopf klein" data-sb-auf style="min-height:44px">'+t('bericht.auf')+'</button></p>'}
D.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('[data-sb-auf]');if(!b)return;if(root.AT3BERICHT)root.AT3BERICHT.zu();auf('')});

// BO12: Wer heute betrunken heimkam (daten.heim), als Satz; Texte heim:{buch, bericht, …Fest} des Bosses
function heimText(d,k){var h=d.heim,T=eigen(d).heim;if(!h||!T)return'';var L=T[k+(h.fest?'Fest':'')];return L&&fuell(Array.isArray(L)?L[h.n%L.length]:L,{name:h.name})||''}
// BO18: wer heute Nacht im Medicus wacht; Texte wacht:{ja ({wache}, {name}), nein ({name})} des Bosses
function wachtText(d){var g=d.gefahr,T=eigen(d).wacht;if(!g||!g.wache||!T)return'';return fuell(T[g.wache.leute.length?'ja':'nein'],{name:kurz(g.name),wache:g.wache.leute.map(function(m){return kurz(m.name)}).join(', ')})||''}
var SCHENKE=null;function schenke(d){if(!O||!SCHENKE&&!(d&&(d.heim||d.fertig&&d.fertig.some(function(f){return f.id==='wirtin'&&f.weg==='straight'}))))return;SCHENKE=SCHENKE||O.skript('bossquest/schenke.js','L4SCHENKE');SCHENKE.then(function(){if(root.L4SCHENKE)root.L4SCHENKE.meld(M,O)}).catch(function(e){SCHENKE=null;console.warn('BO12:',e)})}
// Neue Meldung des Quest-Kerns (Ereignis at3:bossquest)
// BO11: Bettler vor dem Tor (daten.tor), geladen erst, wenn dort jemand sitzt
var TOR=null;function tor(d){if(!TOR&&!(d&&d.tor)||!O)return;TOR=TOR||O.skript('bossquest/bettler-tor.js','L4BETTLER');TOR.then(function(){if(root.L4BETTLER)root.L4BETTLER.meld(M,O)}).catch(function(e){TOR=null;console.warn('BO11:',e)})}
// BO15: Frist eines Vergifteten, immer sichtbar im Ludus; geladen erst, wenn es ihn gibt
var GU=null;function giftUhr(d){if(!GU&&!(d&&d.uhr)||!O)return;GU=GU||O.skript('bossquest/gift-uhr.js','L4GIFTUHR');GU.then(function(){return bereit()}).then(function(){return M&&M.uhr?bossTexte(M.id):0}).then(function(){if(root.L4GIFTUHR)root.L4GIFTUHR.meld(M,O,API)}).catch(function(e){GU=null;console.warn('BO15:',e)})}
function meld(d,o){if(o)O=o;if(AUS)return;if(M&&d&&M.q===d.q&&M.frist!==d.frist&&d.st>=2&&d.st<=4&&MERK.gesehen===M.q+':'+M.frist)gesehen(d);/* BO18: verschiebt sich die Frist, kommt der Auftritt nicht noch einmal */M=d;tor(d);schenke(d);giftUhr(d);if(d&&!BT[d.id]&&(d.vor>0||d.uhr||d.kontakt&&d.kontakt.post))bossTexte(d.id).then(schauen);if(d&&d.gefahr)OPFER={pid:d.gefahr.pid,name:d.gefahr.name};if(!d){karteZu();if(S)zu();return}TICK=d.tag*TAG;bereit().then(function(){tafel();if(d.fertig.length)gang();if(S){antwort();if(S)mal()}else schauen()}).catch(function(e){console.warn('BO3:',e)})}
D.addEventListener('visibilitychange',function(){if(!D.hidden&&M)schauen()});
API._={CSS:CSS,el:el,dazu:dazu,leinwand:leinwand,zeichen:zeichen,bildchen:bildchen,kontaktBild:kontaktBild,bossStand:bossStand,mannStand:mannStand,/* BO13: Gesicht eines Fremden g */fremdStand:function(c,g){standbild(c,'f'+g.id,function(){return O.nah().then(function(N){return Promise.all([O.anschluss(),N.gesten()])}).then(function(r){return r[0].nahbild({id:'bo13',g:root.AT3GESICHT.knapp(g),gs4:1,t:0,yaw:0,eng:1,ku:'kaserne',mood:'calm'},'',O.v)})})},ortName:ortName,name:name,kurz:kurz,fuell:fuell,heute:heute,ku:function(d){return KU[auftrittArt(d)]},meldung:function(){return M},rein:function(){if(!S)for(var k in STAND){STAND[k].width=STAND[k].height=0;delete STAND[k]}}};
API.meld=meld;API.auf=auf;API.zu=zu;API.hilf=function(h){for(var k in h)HILF[k]=h[k];if(S)mal()};API.bericht=bericht;API.mess=mess;API.kontaktBild=kontaktBild;API.zustand=function(){return{seite:S?S.seite:'',karte:K&&!K.hidden?K.dataset.was:'',wartet:!!(S&&S.wartet)}};
root.AT3SCHULDENBUCH=API;
})(typeof self!=='undefined'?self:this);
