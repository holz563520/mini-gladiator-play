// WAS DIE DATEI TUT: Bedienung der Boss-Quests zwischen Schuldenbuch und Kampf (AT3 Schritt BO10, BOSSE_FAHRPLAN.md; window.AT3BOSSGANG). Für ALLE zehn Bosse, hier steht nichts über Odo. MUSTER: BO11 bis BO19 brauchen nur
// ihre Regeln (bossquest/<id>.js) und Texte (Feld gang in sprache/bossquest/<id>-en.json).
// Geladen von ludus/schuldenbuch.js, sobald ein Boss Texte unter gang hat. an(O, SB) meldet sich dort als hilf({schritt, kampf}) an. Seit BO11 auch raetsel(d, schritt).
//  schritt(d, weg, s)  s.form (aus dem Schritt des Bosses, form(z)) sagt, was zu tun ist:
//     art 'hunde'   einen eigenen Hund wählen (form.hunde), Kampf über bosstier.js, dann bqTat; verloren = der Weg ist zu
//     art 'tat'     einen Mann wählen, danach wird erzählt (Texte danach), dann bqTat. form.schon = es ist schon geschehen, keiner muss los
//     art 'warte'   (BO14) jetzt geht es noch nicht: nur die Nachricht <schritt>.warte
//     sonst         Aufstellung und Kampf unter Menschen (bosskampf.js) auf s.ort, form.strasse = auf der Straße. form.wahl:[{id, gold, hart}] = vorher entscheiden (ausrauben oder töten). Ausgeraubte sterben im Kampf nicht.
//  raetsel(d, s)  (BO11, für BO14, BO15, BO17 bis BO19 fertig) Mit gang.raetsel.titel erst den Mann wählen, der hingeht, dann die Tafel ludus/raetsel-tafel.js; richtig = gang.raetsel.sieg, falsch = die Frage gang.raetsel.falsch (bqFalsch).
//     Wer das Fenster zumacht, bekommt die Frage beim nächsten Go wieder. Heute schon falsch geraten: gang.raetsel.morgen. Wer Crispins Bettler am Tor hat (faden.bettler), wird vorher gefragt, ob sie helfen sollen (bqHilfe).
//     Köpfe im Rätsel: KOPF[Art], für Bettler bossquest/bettler-tor.js. Ohne gang.raetsel gilt: raten, richtig weiter, falsch Weg zu.
//     art 'tat' mit form.rang:[pid] = diese Leute stehen oben, der erste ist vorgewählt.
//     form.warten = heute geht es nicht: nur die Nachricht schritt.<id>.warten (BO12) · form.uhr = feste Tageszeit am Kampfort
//  kampf(d)  Aufstellung, bqKampf, auf die Antwort warten (dort entstehen die Geschützten neu), Kampf ansehen oder nur Ergebnis, bei form.arzt und Liegenden die Frage nach dem Zahnarzt (wahl.arzt), dann bqErgebnis. Die Folge zeigt das Buch.
//  Kampfform art 'turnier' (BO13): die Seite macht bossquest/turnierbaum.js, sie bekommt dafür die Bausteine von hier.
//     form.wahl:[{id, gold, schonen:[pid], sie:[…]}] (BO14) = vor dem Kampf entscheiden, Texte kampf.wahl.<id>:[Name, Zeile]; schonen und sie ersetzen die der Form, die Wahl kommt als wahl.wahl beim Boss an.
//     Ist ein eigener Mann fort (daten.fort), steht sein Name in {name} bei satz und wahl.
//  Kampfform art 'wette' (BO16): die Seite macht bossquest/wettisch.js, ebenfalls mit den Bausteinen von hier. aufstellung({ohne:[pid], ohneText, halt:1}): ohne = steht nicht zur Wahl, halt = Zurück gibt null, statt alles zu beenden.
//  art 'tat' mit form.szene = Bild oben (BO16).
//  BO17: form.max bei art 'hunde' = so viele eigene Hunde dürfen mit · form.nur:[pid] = nur diese Leute · wir.ohne:[pid] = diese nicht · form.name = {name} in satz und wahl · form.helfer = Rettungstrupp (bosstier.js), die Frage nach der Hälfte
//     steht in kampf.worte.rettung, beim Ansehen im Kampf, sonst hier · raetsel.satzMolar statt satz, wenn kontakt(z).molar.
//  Freiwillige Felder der Kampfform: basis (Grundwert eines gleich schweren Arena-Trupps, für das Wort zur Siegchance), text (Schlüssel für Titel, Satz und Gegner), hinweis (Schlüssel für eine Warnung), arzt:{gold}.
// TEXTE gang: {schritt:{<id>:{titel, satz, gegner, los, wahl:{<id>:[Name, Zeile]}, worte (geht an den Kampf), sieg, verloren:[Titel, Satz] oder je Wahl, danach:[Sätze], titel2, schon, schonlos}},
//   satzErsatz statt satz, wenn der Kampfort nicht der geplante ist. ACHTUNG: Kein Ort kommt zweimal, beim zweiten Anlauf kämpft man woanders: feste Ortsnamen gehören nicht in die Texte.
//   kampf:{titel, satz, gegner, hinweis:{<text>:…}, worte}, arzt:{titel, eins, viele, ja:[Name, Zeile], nein:[Name, Zeile]}}. Allgemeines steht in sprache/bossablauf-en.json.
//  Seit BO15: Rätselschritt mit form.siegel:[pid] = diese dürfen nicht hingehen (Zeile gang.raetsel.siegel) · gang.gift:{gift, frei, matt:[Titel, Satz], tag, geheilt} = was der falsche Becher (zugabe.fall) und danach jede Zutat bewirkt hat ({name}, {zeit}, {hp}).
//   Läuft eine Uhr (daten.uhr), steht die Frist des Vergifteten auch über jeder Aufstellung, und er selbst kann nicht gewählt werden (uhr.liegt).
//  Seit BO18: wache(d) = Nachtwachen einteilen (bqWache) oder, wenn die Nacht da ist, der Kampf im eigenen Hof (bqNacht), Texte gang.wache · kampf.zeile = eigener Schlüssel für gegner · gang.kampf.fort:{<text>} = Satz dazu, wenn einer von uns dort ist.
//  Seit BO19: Schritt art 'prozess' = der Prozess (bossquest/gericht.js) · Rätsel „zeugen“ mit Köpfen von dort · Kampfform raenge:1 = Zweikampf in der Arena mit Rängen (Auftrag wie bei Pell, turnierbaum.js; ist sie verbraucht, auf der Ersatzkarte) ·
//   dazu:[Schlüssel] = weitere Sätze gang.kampf.dazu.<Schlüssel> unter dem Satz ({n} = kampf.n).
// Wer ein Kampffenster zumacht, bevor er fertig ist, bekommt das Ergebnis trotzdem: Zumachen ist kein Ausweg (Rückzug im Kampf schon). Solange hier etwas offen ist, steht die Weltuhr.
// Zähne: Fehlen einem Mann welche (1.0-Feld g.teeth), steht es auf der Gladiatorkarte (Seite Body).
// Kosten: geschlossen nichts; offen nichts je Bild, Gesichter als Standbilder nacheinander, der Hund einmal in einem kurzen eigenen Hintergrundkern. Nichts im Spielstand. Notausschalter ?bo10=0, ?bo=0.
(function(root){
'use strict';
var D=root.document,NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',AUS=/[?&]bo(10)?=0(?![0-9])/.test(Q);
var SK=D&&D.currentScript&&D.currentScript.src||'',BASIS=SK.replace(/bossquest\/[^/?#]*([?#].*)?$/,''),STUFEN=[14,24,40,56,76];
var O=null,SB=null,_=null,TX=null,S=null,HK=null;

// ══ Rechnung (auch in Node) ══
// Siegchance der Gewählten gegen eine Schwierigkeit „basis“, zwischen den Stufen der Arena ausgemittelt (wie bossquest.js chance). max = so viele dürfen mit; wer mit weniger geht, hat es schwerer. Die Arena ist nur bis drei Mann eingemessen: Bei mehr zählen die drei stärksten (BO12)
function chance(C,L,basis,max){if(!C||!L.length||!(basis>0))return null;var i=0,u,v,k,p,E=L;if(L.length>3)E=L.slice().sort(function(a,b){return C.staerke(b.g)-C.staerke(a.g)}).slice(0,3);while(i<3&&STUFEN[i+1]<basis)i++;u=C.schaetze(E,i+1);v=C.schaetze(E,i+2);if(u.unbekannt||v.unbekannt)return{unbekannt:1,wort:C.WORT_UNBEKANNT};
 k=Math.max(-.5,Math.min(1,(basis-STUFEN[i])/(STUFEN[i+1]-STUFEN[i])));function lo(x){x=Math.min(.999,Math.max(.001,x));return Math.log(x/(1-x))}p=lo(u.sieg)+(lo(v.sieg)-lo(u.sieg))*k-1.6*Math.max(0,max-L.length);p=1/(1+Math.exp(-p));return{sieg:p,wort:C.reihe(p)[2],skulls:C.reihe(p)[1]}}
// Vorname, bei zwei gleichen im Ludus der ganze Name
function rufname(n){n=String(n||'?');var v=n.split(' ')[0],P=O&&O.glad()&&O.glad().per||{};return Object.keys(P).filter(function(i){return String(P[i].name||'').split(' ')[0]===v}).length>1?n:v}
function namen(L){return L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L[L.length-1]}
var API={AUS:AUS,chance:chance,namen:namen};
if(NODE){module.exports=API;return}
root.AT3BOSSGANG=API;if(AUS)return;

function t(k,w){var s=TX&&TX[k]!=null?TX[k]:k;return _.fuell(s,w)||''}
function f1(s,w){return s?_.fuell(s,w)||'':''}
function G(d){return SB.eigen(d).gang||{}}
var el,dazu;
API.an=function(o,sb){O=o;SB=sb;_=sb._;el=_.el;dazu=_.dazu;SB.hilf({schritt:function(d,w,s){los(d,function(){return schritt(d,w,s)})},kampf:function(d){los(d,function(){return kampf(d)})},raetsel:function(d,s){los(d,function(){return raetsel(d,s)})},wache:function(d){los(d,function(){return wache(d)})}});return texte()};
function texte(){return TX?Promise.resolve():O.json('sprache/bossablauf-en.json').then(function(j){TX=j})}
function los(d,f){if(S)return;S={d:d,sel:[],dat:{},halt:0};var X=S;O.pause();texte().then(f).catch(function(e){if(e&&e.zurueck)return;console.warn('BO10:',e);if(S===X&&X.F)return meldung(['',t('fehler')])}).then(function(){if(S===X)ende()})}
function ende(){var X=S;if(!X)return;S=null;if(X.F){leeren(X.F);X.F.remove();D.removeEventListener('keydown',taste,true)}if(HK){HK.terminate();HK=null}_.rein();O.weiter()}
function zumBuch(){ende();root.setTimeout(function(){var d=_.meldung();if(d&&d.st!==5&&!S)SB.auf('buch')},30)}
function leeren(e){[].forEach.call(e.querySelectorAll('canvas'),function(c){c.width=c.height=0})}
function zurueckFehler(){var e=new Error('back');e.zurueck=1;return e}

// ══ Seite ══ gleiches Aussehen wie das Schuldenbuch
var CSS=function(){return _.CSS.replace(/#sbF/g,'#bgF').replace(/#sbK/g,'#bgK')+
 "#bgF .kopf{min-height:58px}#bgF .satzk{flex:none;font-size:21px;line-height:1.06;text-align:center;padding:2px 6px}#bgF .duo{flex:none;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;align-items:center;background:#1c1610;color:#f6ecd0;border:2px solid #7d5834;padding:7px 10px;line-height:1}#bgF .duo small{display:block;color:#c8b083;font-size:17px}#bgF .duo b{font-weight:normal;font-size:22px;color:#ff9a7a}#bgF .duo .ch{text-align:right}#bgF .duo .ch b{color:#f0c777;font-size:24px}#bgF .duo .sk{display:flex;gap:2px;justify-content:flex-end;margin-top:2px}#bgF .duo .sk img{width:18px;height:18px}#bgF .duo .sk .blass{opacity:.22}"+
 "#bgF .zaehl{flex:none;display:flex;justify-content:space-between;font-size:20px;color:var(--i2);border-bottom:1px dotted var(--p2);padding-bottom:3px}#bgF .leute{flex:none;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}#bgF .leute button{position:relative;padding:0;background:#3a2a1a;border:3px solid #7d5834;color:#f6ecd0;text-align:center;line-height:1;min-height:96px;overflow:hidden}#bgF .leute canvas{width:100%;height:auto;background:#1c1712}#bgF .leute span{display:block;font-size:19px;padding:3px 2px 0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#bgF .leute small{display:block;font-size:17px;color:#cbb891;padding-bottom:4px}#bgF .leute [aria-pressed=true]{border-color:#f2c14e;background:#5d0b07;box-shadow:0 0 0 2px #2a1710}#bgF .leute [aria-disabled=true]{cursor:default;color:#a08c68}#bgF .leute [aria-disabled=true] canvas{filter:grayscale(1) brightness(.6)}#bgF .leute .zei{position:absolute;right:3px;top:3px;width:20px;height:20px;background:none}"+
 "#bgF .hunde button{min-height:110px}#bgF .hunde{grid-template-columns:repeat(3,minmax(0,1fr))}#bgF .hunde canvas{background:#b98a4e}"+
 "#bgF .entw{flex:none;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}#bgF .entw button{background:#e8d9b0;border:3px solid var(--p2);padding:6px 8px;text-align:left;font-size:18px;line-height:1;min-height:84px;display:flex;flex-direction:column;gap:3px}#bgF .entw button:nth-child(3):last-child{grid-column:1/3;min-height:0}#bgF .entw b{font-weight:normal;font-size:24px;color:var(--b)}#bgF .entw [aria-pressed=true]{border-color:var(--b);background:#f6ecd0;box-shadow:inset 0 0 0 2px #f2c14e}"+
 "#bgF .fuss{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;border-top:3px solid var(--r);background:var(--p)}#bgF .fuss .ganz{grid-column:1/3}#bgF .fuss .neben{min-width:104px}#bgF .warnz{flex:none;background:#5d0b07;color:#ffe6cf;border:2px solid #d9604a;padding:6px 10px;font-size:19px;line-height:1.02}#bgF .blatt>.szene{flex:none;width:100%;height:auto;border-bottom:3px solid var(--r)}#bgF .erz{flex:1 1 0;min-height:0;overflow:auto;padding:16px 18px;display:flex;flex-direction:column;gap:14px;font-size:25px;line-height:1.08}#bgF .erz h2{font:inherit;font-size:36px;line-height:.95;color:var(--b);margin:0}#bgF .siegz{flex:none;display:flex;gap:7px;align-items:center;font-size:17px;color:var(--i2)}#bgF .siegz .zei{width:20px;height:20px}#bgF .preis img{width:22px;height:22px}"+
 "@media (orientation:landscape) and (max-height:560px){#bgF .leute{grid-template-columns:repeat(5,minmax(0,1fr))}#bgF .blatt>.szene{grid-column:1;grid-row:2/4;height:100%;object-fit:cover;border:0}#bgF .erz{grid-column:2;grid-row:2}#bgF .fuss{grid-column:2;grid-row:3;padding:6px 10px}}#bgZ{display:block}.bgzahn{margin:4px 0}"};
function stil(){if(D.getElementById('bgCss'))return;var s=el('style');s.id='bgCss';s.textContent=CSS();D.head.appendChild(s)}
function seite(){var X=S,B=el('div','blatt'),alt;stil();if(!X.F){var F=X.F=el('div');F.id='bgF';F.tabIndex=-1;F.setAttribute('role','dialog');F.setAttribute('aria-modal','true');D.body.appendChild(F);D.addEventListener('keydown',taste,true)}alt=X.F.firstChild;X.zurueck=null;X.auf=Date.now()+250;
 if(alt){leeren(alt);X.F.replaceChild(B,alt)}else X.F.appendChild(B);X.F.hidden=false;X.F.focus({preventScroll:true});return B}
function taste(e){if(!S||!S.F||S.F.hidden)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(S.zurueck)S.zurueck()}else if(e.key==='Tab'){var L=[].slice.call(S.F.querySelectorAll('button')),i=L.indexOf(D.activeElement);if(!L.length)return;if(!e.shiftKey&&i===L.length-1){e.preventDefault();L[0].focus()}else if(e.shiftKey&&i<=0){e.preventDefault();L[L.length-1].focus()}}}
function klick(b,f){b.onclick=function(){if(S&&Date.now()>=S.auf&&b.getAttribute('aria-disabled')!=='true')f()};return b}
function kopf(titel,zurueck){var k=el('div','kopf'),z=zurueck?klick(el('button','','‹ '+t('zurueck')),zurueck):el('span');S.zurueck=zurueck||null;S.F.setAttribute('aria-label',titel);return dazu(k,z,el('div','',titel),el('span'))}
function haupt(txt,klein,f){var b=klick(el('button','haupt'),f);b.appendChild(D.createTextNode(txt));if(klein)b.appendChild(el('small','',klein));return b}
// Bild oben: das Gesicht des Bosses oder eine stille Szene
function buehne(d,klein){var b=el('div','buehne eng'),c=_.leinwand(320,208,'gesicht'),w=dazu(el('div','wer'),el('b','',_.name(d.id)),el('small','',klein||''));w.style.right='12px';_.bossStand(c,d.id,_.ku(d));return dazu(b,c,w)}
// Eine Nachricht mit einem Knopf → wartet auf das Tippen. T = [Titel, Satz]
function meldung(T,o){o=o||{};return new Promise(function(ja){var B=seite(),z=el('div','erz');if(o.szene)B.appendChild(kopf(o.kopf||_.name(S.d.id)));else B.appendChild(kopf(o.kopf||_.name(S.d.id)));
 if(o.szene){var c=_.kontaktBild(o.szene);B.appendChild(c)}else B.appendChild(buehne(S.d,o.klein));if(T[0])z.appendChild(el('h2','',T[0]));T.slice(1).forEach(function(s){if(s)z.appendChild(el('p','',s))});dazu(B,z,dazu(el('div','fuss'),haupt(o.knopf||t('buch'),'',ja)));B.lastChild.firstChild.classList.add('ganz');S.zurueck=ja;if(O.sprich)O.sprich(T.filter(Boolean).join(' '))})}
function warten(satz){var B=seite();dazu(B,kopf(_.name(S.d.id)),buehne(S.d),dazu(el('div','erz'),el('p','',satz)))}

// ══ Eigene Leute ══ wer kann, wie im Fenster „Choose Opponent“ (fremdarena-ui.js kader)
var GRUND={'fa.g.weg':'weg','fa.g.arena':'arena','fa.g.ruht':'ruht'};
function kader(){var GL=O.glad(),L=[],k,p;return O.skript('fremdarena.js','AT3FREMDARENA').then(function(){return O.skript('fremdarena-ui.js','AT3FREMDARENAUI')}).then(function(){return root.AT3FREMDARENAUI.kader(GL)},function(){for(k in GL.per){p=GL.per[k];L.push({id:+k,name:p.name,grund:p.ruht?'fa.g.ruht':p.weg?'fa.g.weg':'',hp:p.hp==null?100:p.hp|0})}return L})
 .then(function(L){return L.map(function(m){return{id:m.id,name:m.name||'?',hp:m.hp,grund:m.grund?t('grund.'+(GRUND[m.grund]||'arbeit')):''}})})}
function person(id){var X=S;return X.dat[id]?Promise.resolve(X.dat[id]):O.kern().glaDaten({person:id}).then(function(r){if(r&&r.g)X.dat[id]=r;return r&&r.g?r:null})}
// Aufstellung → {kader:[{pid, g, her, geb}], sehen, wahl}. o = {titel, satz, gegner, los, max, wahl, warnung, basis, einfach (nur wählen, kein Kampf)}
function aufstellung(d,o){var X=S,C=null,L=[],wahl=o.wahl?o.wahl[0]:null;X.sel=[];
 return Promise.all([kader(),O.skript('kampfchance.js','AT3CHANCE').then(function(){C=root.AT3CHANCE},function(){})]).then(function(r){if(S!==X)throw zurueckFehler();L=r[0];if(o.rang)L.forEach(function(m){if(o.rang.indexOf(m.id)>=0&&m.grund===t('grund.arbeit'))m.grund=''});if(o.ohne)L.forEach(function(m){if(o.ohne.indexOf(m.id)>=0)m.grund=o.ohneText||t('grund.arbeit')});if(d.uhr&&d.gefahr)L.forEach(function(m){if(m.id===d.gefahr.pid)m.grund=(SB.eigen(d).uhr||{})['liegt.'+d.gefahr.art]||(SB.eigen(d).uhr||{}).liegt||t('grund.ruht')});      // angestellte Taschendiebe sind „busy“, genau dafür
 return Promise.all(L.filter(function(m){return !m.grund}).slice(0,60).map(function(m){return person(m.id).then(function(p){m.g=p&&p.g;m.st=0;
   var u=(O.glad().per[m.id]||{}).u||0;m.u=u;if(m.g&&C&&C.staerke&&!C.schaetze([{g:m.g,id:m.id,u:u}],2).unbekannt)m.st=C.staerke(m.g)})}))}).then(function(){if(S!==X)throw zurueckFehler();
  if(o.nur)L.forEach(function(m){m.grund=o.nur.indexOf(m.id)<0?m.grund||t((d.schutz&&d.schutz.leute||[]).indexOf(m.id)>=0?'grund.siegel':'grund.nicht'):o.einfach?m.grund:''});
 return Promise.all(L.filter(function(m){return !m.grund&&!m.g}).slice(0,60).map(function(m){return person(m.id).then(function(p){m.g=p&&p.g;m.st=m.st||0})}))}).then(function(){if(S!==X)throw zurueckFehler();
  var RG=o.rang||[],rg=function(m){var i=RG.indexOf(m.id);return i<0?99:i};L.sort(function(a,b){return(a.grund?1:0)-(b.grund?1:0)||rg(a)-rg(b)||b.st-a.st||a.id-b.id});var frei=L.filter(function(m){return !m.grund&&m.g});if(!o.einfach||RG.length)X.sel=frei.slice(0,o.max).map(function(m){return m.id});
  return new Promise(function(ja,nein){var schutz=d.schutz&&d.schutz.leute||[],y=0;
   function gewaehlt(){return X.sel.map(function(id){return L.filter(function(m){return m.id===id})[0]})}
   function mal(){var B=seite(),r=el('div','rolle'),g=el('div','leute'),M=gewaehlt(),c=!o.einfach&&chance(C,M.map(function(m){return{g:m.g,id:m.id,u:m.u}}),o.basis,o.max),duo,fuss=el('div','fuss');
    dazu(B,kopf(o.titel,function(){if(o.halt)return ja(null);nein(zurueckFehler());zumBuch()}),o.szene?_.kontaktBild(o.szene):buehne(d,o.wo));if(o.satz)r.appendChild(el('p','satzk',o.satz));
    if(o.gegner){duo=dazu(el('div','duo'),dazu(el('div'),el('small','',t('gegen')),el('b','',o.gegner)));if(c){var s=el('div','sk'),i;if(c.skulls)for(i=1;i<=5;i++){var q=_.bildchen('schaedel');if(i>c.skulls)q.className='blass';s.appendChild(q)}duo.appendChild(dazu(el('div','ch'),el('small','',t('chance')),el('b','',c.wort),s));duo.dataset.p=c.sieg==null?'':c.sieg.toFixed(3)}r.appendChild(duo)}
    if(d.uhr&&d.gefahr)r.appendChild(el('p','warnz uhrz',giftSatz('{titel}: {rest}',d)));
    if(o.warnung)r.appendChild(el('p','warnz',o.warnung));
    if(o.wahl){var e=el('div','entw');o.wahl.forEach(function(w){var x=o.wahltext[w.id],b=klick(dazu(el('button'),el('b','',x[0]),el('span','',f1(x[1],{gold:w.gold,name:o.name}))),function(){wahl=w;mal()});b.dataset.wahl=w.id;b.setAttribute('aria-pressed',String(w===wahl));e.appendChild(b)});r.appendChild(e)}
    r.appendChild(dazu(el('div','zaehl'),el('span','',o.max===1?t('waehle1'):t('waehle',{n:o.max})),el('span','',o.max===1?'':t('gewaehlt',{n:M.length,max:o.max}))));if(!frei.length)r.appendChild(el('p','satzk',t('leer')));
    L.forEach(function(m){var b=el('button'),c=_.leinwand(124,104);b.dataset.pid=m.id;_.mannStand(c,m.id,0);dazu(b,c,el('span','',m.name.split(' ')[0]),el('small','',m.grund||t('hp',{n:m.hp})));if(schutz.indexOf(m.id)>=0)b.appendChild(_.zeichen('siegel'));b.setAttribute('aria-label',m.name+', '+(m.grund||t('hp',{n:m.hp})));b.setAttribute('aria-pressed',String(X.sel.indexOf(m.id)>=0));if(m.grund||!m.g)b.setAttribute('aria-disabled','true');
     klick(b,function(){var i=X.sel.indexOf(m.id);if(i>=0)X.sel.splice(i,1);else{if(X.sel.length>=o.max){if(o.max>1)X.sel.shift();else X.sel=[]}X.sel.push(m.id)}mal()});g.appendChild(b)});r.appendChild(g);
    if(!o.einfach&&L.some(function(m){return schutz.indexOf(m.id)>=0}))r.appendChild(dazu(el('div','siegz'),_.zeichen('siegel'),el('span','',t('siegel'))));B.appendChild(r);
    function fertig(sehen){if(!X.sel.length)return;ja({kader:X.sel.map(function(id){var p=X.dat[id];return{pid:id,g:p.g,her:p.her,geb:p.geb}}),sehen:sehen,wahl:wahl})}
    var a=haupt(M.length?o.los:t('keiner'),M.length&&!o.einfach?t('ansehen'):'',function(){fertig(true)}),n=o.einfach?null:klick(el('button','neben',t('nur')),function(){fertig(false)});a.dataset.los='sehen';if(n)n.dataset.los='nur';else a.classList.add('ganz');
    if(!M.length){a.setAttribute('aria-disabled','true');if(n)n.setAttribute('aria-disabled','true')}dazu(B,dazu(fuss,a,n));r.scrollTop=y;r.onscroll=function(){y=r.scrollTop}}
   mal()})})}

// ══ Hunde ══ Bild: der unveränderte Zeichner aus 1.0 (hund.js) in einem kurzen Hintergrundkern, wie im Tieralbum
function hundZeichner(G){return function(d){var h=G.DOG.create(d.sorte,d.seed),a={dog:h,P:G.DOG.params(h),id:null,g:{dead:false,name:h.name},team:0,mode:'stand',clock:1,duration:1,cyc:0,moveSpeed:0,wounds:[],gore:{},bleed:{},mouthBlood:0,energy:100,hit:0,z:0,spray:[],a:0,down:false,raceStretch:1};
  function male(c,x,y,k){G.DOG.draw(c,a,x,y,k,1,{time:0,noShadow:true,pool:false})}var W=640,H=480,q=1.6,c=new OffscreenCanvas(W,H),g=c.getContext('2d',{willReadFrequently:true}),x0=W,x1=-1,y0=H,y1=-1,n,x,y;male(g,W/2,H*.8,q);n=new Uint32Array(g.getImageData(0,0,W,H).data.buffer);
  for(y=0;y<H;y++)for(x=0;x<W;x++)if(n[y*W+x]>>>24>120){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}var bw=(x1-x0+1)/q,bh=(y1-y0+1)/q,P=8,k=Math.min((d.w-2*P)/bw,(d.h-2*P)/bh);c=new OffscreenCanvas(d.w,d.h);g=c.getContext('2d');g.imageSmoothingEnabled=false;
  if(d.links){g.translate(d.w,0);g.scale(-1,1)}male(g,Math.round(d.w/2-((x0+x1+1)/2-W/2)/q*k),Math.round(d.h-P-(y1+1-H*.8)/q*k),k);return c.transferToImageBitmap()}}
var HWARTE={},HNR=0;
function hundBild(c,h,links){if(!root.Worker||!root.OffscreenCanvas)return;if(!HK){var u=root.URL.createObjectURL(new Blob(['self.window=self;self.MG={s:{},clamp:function(v,a,b){return v<a?a:v>b?b:v},dist:function(a,b){return Math.hypot(a.x-b.x,a.y-b.y)},angle:function(a,b){return Math.atan2(b.y-a.y,b.x-a.x)}};importScripts('+JSON.stringify(new URL('../hund.js?v='+O.v,BASIS).href)+');var Z=('+hundZeichner+')(self);onmessage=function(e){try{var b=Z(e.data);postMessage({nr:e.data.nr,b:b},[b])}catch(x){postMessage({nr:e.data.nr,f:String(x)})}}'],{type:'text/javascript'}));HK=new Worker(u);root.URL.revokeObjectURL(u);
  HK.onmessage=function(e){var z=HWARTE[e.data.nr];delete HWARTE[e.data.nr];if(e.data.b){if(z&&z.isConnected)z.getContext('2d').drawImage(e.data.b,0,0);e.data.b.close()}else console.warn('BO10 dog:',e.data.f)}}
 HWARTE[++HNR]=c;HK.postMessage({nr:HNR,sorte:h.sorte,seed:h.seed,w:c.width,h:c.height,links:links?1:0})}
function hundWahl(d,s,x){var X=S,L=s.form.hunde.slice().sort(function(a,b){return b.geht-a.geht||b.stufe-a.stufe}),frei=L.filter(function(h){return h.geht}),max=s.form.max||1,sel=frei.slice(0,max);return new Promise(function(ja,nein){
  function mal(){var B=seite(),r=el('div','rolle'),g=el('div','leute hunde'),M=root.AT3BOSSTIER.meute(s.form.sie[0],0)[0],b=el('div','buehne eng'),c=_.leinwand(320,208,'gesicht'),k=c.getContext('2d'),y;for(y=0;y<208;y+=4){k.fillStyle=y<120?'#8aa0a8':y%8?'#7b8f45':'#86994c';k.fillRect(0,y,320,4)}
   var h=_.leinwand(300,190,'gesicht');h.style.cssText='position:absolute;inset:0;object-fit:contain;object-position:50% 100%';hundBild(h,M,true);dazu(b,c,h,dazu(el('div','wer'),el('b','',M.name),el('small','',x.gegner)));dazu(B,kopf(x.titel,function(){nein(zurueckFehler());zumBuch()}),b);
   r.appendChild(el('p','satzk',s.ort.ersatz&&x.satzErsatz||x.satz));r.appendChild(dazu(el('div','zaehl'),el('span','',max>1?t('waehle.hunde',{n:max}):t('waehle.hund')),el('span','',max>1?t('gewaehlt',{n:sel.length,max:max}):'')));if(!frei.length)r.appendChild(el('p','satzk',t('leer.hund')));
   L.forEach(function(q){var e=el('button'),c=_.leinwand(168,112);e.dataset.hund=q.id;hundBild(c,q);dazu(e,c,el('span','',q.name),el('small','',q.geht?t('hp',{n:Math.round(q.hp)}):t('grund.'+q.grund)));e.setAttribute('aria-pressed',String(sel.indexOf(q)>=0));if(!q.geht)e.setAttribute('aria-disabled','true');klick(e,function(){var i=sel.indexOf(q);if(max<2)sel=[q];else if(i>=0)sel.splice(i,1);else{if(sel.length>=max)sel.shift();sel.push(q)}mal()});g.appendChild(e)});r.appendChild(g);B.appendChild(r);
   var a=haupt(x.los,t('ansehen'),function(){ja({hunde:sel,sehen:true})}),n=klick(el('button','neben',t('nur')),function(){ja({hunde:sel,sehen:false})});a.dataset.los='sehen';n.dataset.los='nur';if(!sel.length){a.setAttribute('aria-disabled','true');n.setAttribute('aria-disabled','true')}dazu(B,dazu(el('div','fuss'),a,n))}
  mal()})}

// ══ Kämpfen und melden ══
function tick(){var z=O.kern().zustand;return z&&z.tick||0}
function lib(f){return O.skript('bosskampf.js','AT3BOSSKAMPF').then(function(){return O.skript('bosstier.js','AT3BOSSTIER')}).then(function(){return root.AT3BOSSTIER.lade()}).then(function(){return root.AT3BOSSTIER.gilt(f)?root.AT3BOSSTIER:root.AT3BOSSKAMPF})}
// Ansehen oder nur rechnen. Zumachen vor dem Ende = Ergebnis
function fechte(A,a,sehen){var X=S;function nur(){warten(t('rechnet'));return A.nur(a,O.v)}if(!sehen)return nur();if(X.F)X.F.hidden=true;return A.oeffne(a,{v:O.v}).catch(function(e){if(/^(closed|abgebrochen)$/.test(e&&e.message))return nur();throw e}).then(function(e){if(X.F)X.F.hidden=false;return e})}
// Befehl schicken, auf die Antwort des Weltkerns warten → neue Meldung. Die Uhr steht dabei; Befehle nimmt der Kern auch dann an
function schicke(art,w){var n=_.meldung()&&_.meldung().meld?_.meldung().meld.n:0,q=_.meldung().q;w=Object.assign({q:q},w);O.kern().befehl(art,w);return new Promise(function(ja,nein){var i=0,u=root.setInterval(function(){var d=O.kern().zustand.bossquest,m=d&&d.meld;if(m&&m.n>n){root.clearInterval(u);return m.ok?ja(d):nein(new Error('refused '+m.grund))}if(++i>300){root.clearInterval(u);nein(new Error('no answer'))}},50)})}
// BO15: Sätze zum Vergifteten mit Name und Restzeit
function giftSatz(s,d,n){var g=d.gefahr,U=SB.eigen(d).uhr||{},w={name:n||(g?rufname(g.name):''),zeit:g?SB.dauer(Math.max(1,g.bis-tick())):'',hp:(d.zugabe||{}).hp};function u(k){return U[k+'.'+(g&&g.art)]||U[k]}w.titel=f1(u('titel'),w);w.rest=f1(d.frage&&g&&g.wache?u('jetzt'):u(g&&g.wache&&g.wache.leute.length?'rest.wache':'rest'),w);return f1(s,w)}
function aufschub(vor,n){var X=G(n).gift;return vor.uhr&&vor.gefahr&&X?giftSatz(n.gefahr?X.tag:X.geheilt,n,rufname(vor.gefahr.name)):''}
function welt(){var G=O.glad();return G&&G.wseed||0}
function eigene(id){return S.dat[id]||null}

// ── Schritt im Buch ──
function schritt(d,w,s){var x=(G(d).schritt||{})[s.id]||{},f=s.form;if(!f)throw new Error('no form '+s.id);if(f.warten)return meldung(x.warten||['',t('fehler')],{szene:'night'}).then(zumBuch);
 if(f.art==='prozess')return O.skript('bossquest/gericht.js','AT3GERICHT').then(function(){return root.AT3GERICHT.zeige(d,f,{O:O,_:_,TX:TX,f1:f1,G:G,seite:seite,kopf:kopf,haupt:haupt,buehne:buehne,zumBuch:zumBuch})}).then(function(){return schicke('bqTat',{tat:s.id,daten:{ok:1}})}).then(zumBuch);      // BO19
 if(f.art==='warte')return meldung(x.warte,{szene:'night'}).then(zumBuch);
 if(f.art==='tat'){if(f.schon)return meldung([x.titel2||x.titel,x.schon],{szene:f.szene||'night',kopf:x.titel2||x.titel,knopf:x.schonlos||t('weiter')}).then(function(){return schicke('bqTat',{tat:s.id,daten:{ok:1}})}).then(function(n){var a=aufschub(d,n);return a?meldung([x.titel2||x.titel,a]):null}).then(zumBuch);
  return aufstellung(d,{titel:x.titel,satz:x.satz,los:x.los,max:1,einfach:1,rang:f.rang,nur:f.nur,szene:f.szene||'night'}).then(function(r){var p=r.kader[0],n=rufname(p.g.name);return schicke('bqTat',{tat:s.id,daten:{ok:1,pid:p.pid}}).then(function(){return meldung([x.titel2||x.titel].concat(x.danach.map(function(z){return f1(z,{name:n})})),{szene:f.szene||'night',kopf:x.titel2||x.titel})})}).then(zumBuch)}
 return lib(f).then(function(A){var BK=root.AT3BOSSKAMPF;
  if(f.art==='hunde')return hundWahl(d,s,x).then(function(r){warten(t('laedt'));return A.auftrag({id:'bq:'+d.q+':'+s.id,form:{art:'hunde',sie:f.sie},tiere:{hunde:r.hunde},platz:BK.platz(s.ort,{uhr:tick()}),worte:x.worte}).then(function(a){return fechte(A,a,r.sehen)}).then(function(e){
    return schicke('bqTat',{tat:s.id,ort:s.ort.id,daten:A.tat(e)}).then(function(){return meldung(e.sieger===0?x.sieg:x.verloren)})})}).then(zumBuch);
  return aufstellung(d,{titel:x.titel,satz:x.satz,gegner:x.gegner,los:x.los,max:f.wir.max,wahl:f.wahl,wahltext:x.wahl,basis:f.basis,wo:_.ortName(s.ort)}).then(function(r){warten(t('laedt'));f.schutz=(d.schutz&&d.schutz.leute||[]).slice();
   return A.auftrag({id:'bq:'+d.q+':'+s.id+':'+s.ort.id,form:f,kader:r.kader,per:eigene,platz:BK.platz(s.ort,{uhr:f.uhr||tick(),strasse:f.strasse}),welt:welt(),worte:x.worte}).then(function(a){if(r.wahl&&!r.wahl.hart)a.boss.schonen=a.boss.schonen.concat(a.spec.red.map(function(u){return u.key}));return fechte(A,a,r.sehen).then(function(e){
     var b=A.befehl(a,e,{q:d.q,k:1}),ok=e.sieger===0?1:0,wt=r.wahl?{wahl:r.wahl.id}:{};if(ok&&r.wahl&&r.wahl.hart)wt.hart=1;return schicke('bqTat',{tat:s.id,ort:s.ort.id,daten:Object.assign({ok:ok},wt),kampf:{sieger:b.sieger,einheiten:b.einheiten,wk:b.wk}}).then(function(n){
      var T=ok?r.wahl&&!Array.isArray(x.sieg)?x.sieg[r.wahl.id]:x.sieg:x.verloren;return meldung([T[0],f1(T[1],{gold:r.wahl&&r.wahl.gold}),ok?aufschub(d,n):''])})})})}).then(zumBuch)})}

// ── Rätsel (BO11) ──
var KOPF={zeugen:function(){return O.skript('bossquest/gericht.js','AT3GERICHT').then(function(){return root.AT3GERICHT?function(id){return root.AT3GERICHT.kopf(id,O)}:null},function(){return null})},      // BO19
 bettler:function(){return O.skript('bossquest/bettler-tor.js','L4BETTLER').then(function(){return root.L4BETTLER?function(id){return root.L4BETTLER.kopf(id)}:null},function(){return null})}};
function raetsel(d,s){var g=G(d).raetsel||{},R=d.rstand||{},X=S;
 if(R.offen)return falsch(d,g,R.offen);if(R.morgen)return meldung(g.morgen||['',t('fehler')]).then(zumBuch);if(!d.raetsel)throw new Error('no puzzle');
 return hilfe(d).then(function(n){d=n;return g.titel?aufstellung(d,{titel:g.titel,satz:d.kontakt&&d.kontakt.molar&&g.satzMolar||g.satz,los:g.los,max:1,einfach:1,szene:'knock',ohne:s.form&&s.form.siegel,ohneText:g.siegel}).then(function(r){return r.kader[0]}):null}).then(function(m){warten(t('laedt'));
  return O.skript('ludus/raetsel-tafel.js','L4RAETSEL').then(function(){return KOPF[d.raetsel.art]?KOPF[d.raetsel.art]():null}).then(function(bild){if(S!==X)throw zurueckFehler();if(X.F)X.F.hidden=true;
   return root.L4RAETSEL.zeige({raetsel:d.raetsel,bild:bild,pruefe:function(a){var w={antwort:a};if(m)w.pid=m.pid;return schicke('bqRaetsel',w).then(function(){return true},function(e){if(/^refused wrong$/.test(e.message))return false;throw e})}})})
  .then(function(e){if(X.F)X.F.hidden=false;if(!e)return zumBuch();if(e.richtig)return(g.sieg?meldung(g.sieg):Promise.resolve()).then(zumBuch);var N=_.meldung(),o=N.rstand,q=(N.zugabe||{}).fall,Y=G(d).gift;if(o&&o.offen)return falsch(N,g,o.offen);if(m&&q&&Y&&Y[q])return meldung(Y[q].map(function(s){return giftSatz(s,N,rufname(m.g.name))})).then(zumBuch);return zumBuch()})})}
// Crispins Bettler bieten ihren einen Hinweis an; „Keep it“ hebt ihn auf → Meldung, mit der es weitergeht
function hilfe(d){if(!(d.faden&&d.faden.bettler)||d.rstand&&d.rstand.hilfe)return Promise.resolve(d);return frageKarte(d,t('rags.titel'),t('rags.satz'),[['ja',t('rags.ja'),t('rags.ja.text')],['nein',t('rags.nein'),t('rags.nein.text')]],'knock').then(function(w){return w==='ja'?schicke('bqHilfe',{}):d})}
// Falsch geraten: Was wird aus dem Mann? Zurück = später, die Frage bleibt offen
function falsch(d,g,m){var F=g.falsch,n=rufname(m.name),sch=(d.schutz&&d.schutz.leute||[]).indexOf(m.pid)>=0;if(!F)return Promise.resolve(zumBuch());
 return frageKarte(d,F.titel,f1(F.satz,{name:n}),Object.keys(F.wahl).map(function(k){var zu=k==='stay'&&sch;return[k,F.wahl[k][0],zu?F.geschuetzt:F.wahl[k][1],k==="pay"?F.gold:0,zu]}),null,m.pid).then(function(w){return schicke('bqFalsch',{wahl:w}).then(function(){return meldung([F.danach[w][0],f1(F.danach[w][1],{name:n})])})}).then(zumBuch)}
// Eine Frage mit Antworten [Kennung, Name, Zeile, Gold, gesperrt] → Kennung
function frageKarte(d,titel,satz,A,szene,pid){return new Promise(function(ja,nein){var B=seite(),f=el('div','frage'),g=O.gold(),b;if(pid){b=el('div','buehne eng');var c=_.leinwand(320,208,'gesicht');_.mannStand(c,pid,1);dazu(b,c)}
  dazu(B,kopf(_.name(d.id),function(){nein(zurueckFehler());zumBuch()}),b||_.kontaktBild(szene));dazu(f,el('h2','',titel),el('p','',satz));
  A.forEach(function(a){var k=dazu(el('button','aus'),el('b','',a[1]),el('span','',a[2]));k.dataset.wahl=a[0];if(a[3]){var p=dazu(el('div','preis'),dazu(el('div'),_.bildchen('muenze')),el('div','',String(a[3])));if(g!=null&&g<a[3])p.appendChild(el('small','',t('borg',{n:a[3]-g})));k.appendChild(p)}if(a[4])k.setAttribute('aria-disabled','true');f.appendChild(klick(k,function(){ja(a[0])}))});B.appendChild(f)})}

// ── Nachtwache (BO18) ──
function wache(d){var W=d.gefahr&&d.gefahr.wache,x=G(d).wache||{},n=d.gefahr?rufname(d.gefahr.name):'',f=W&&W.kampf,L;if(!W)return zumBuch();function T(a,w){return a.map(function(s){return f1(s,Object.assign({name:n},w))})}
 if(!f)return aufstellung(d,{titel:x.titel,satz:f1(x.satz,{name:n}),los:x.los,max:W.max,einfach:1,rang:W.leute.map(function(m){return m.pid}),szene:'night'}).then(function(r){return schicke('bqWache',{leute:r.kader.map(function(k){return k.pid})}).then(function(){return meldung(T(x.danach,{wache:namen(r.kader.map(function(k){return rufname(k.g.name)}))}),{szene:'night',kopf:x.titel})})}).then(zumBuch);
 L=W.leute.map(function(m){return m.pid});var k=L.length?'wach':'geweckt';
 return aufstellung(d,{titel:x.nacht.titel,satz:f1(x.nacht[k],{name:n}),gegner:x.nacht.gegner,los:TX.los||'FIGHT',max:f.wir.max,nur:L.length?L:null,basis:f.basis,wo:_.ortName(f.ort)}).then(function(r){warten(t('laedt'));return lib(f).then(function(A){
  return A.auftrag({id:'bq:'+d.q+':nacht',form:f,kader:r.kader,per:eigene,platz:root.AT3BOSSKAMPF.platz(f.ort,{uhr:f.uhr}),welt:welt(),worte:x.nacht.worte}).then(function(a){return fechte(A,a,r.sehen).then(function(e){var b=A.befehl(a,e,{q:d.q,k:1});return schicke('bqNacht',{sieger:b.sieger,einheiten:b.einheiten,wk:b.wk}).then(function(){return meldung(T(e.sieger===0?x.nacht.sieg:d.gefahr.was==='verletzt'?x.nacht.bett:x.nacht.verloren),{szene:'night'})})})})})}).then(zumBuch)}

// ── Entscheidungskampf ──
// BO19: Zweikampf vor Rängen, gebaut wie Pells Endkampf
function raenge(d,x){return lib({art:'duell',sie:[]}).then(function(){return O.skript('bossquest/turnierbaum.js','AT3BOSSTURNIER')}).then(function(){var TB=root.AT3BOSSTURNIER,BK=root.AT3BOSSKAMPF;return{oeffne:BK.oeffne,nur:BK.nur,befehl:TB.befehl,vonQuest:function(N,o){return TB.auftrag(Object.assign({K:N,q:d.q,titel:(x.titel||{})[N.text]||''},o)).then(function(a){if(!a.boss){a.lohn={gold:0,ruhm:0,kasse:O.gold()|0};if(N.ort.id==='amphitheater')a.platz=Object.assign({},a.platz,{klasse:4,stufe:5,stil:'stein'})}return a})}}})}
function kampf(d){var EIGEN={turnier:['bossquest/turnierbaum.js','AT3BOSSTURNIER'],wette:['bossquest/wettisch.js','AT3WETTISCH']}[d.kampf.art];if(EIGEN)return O.skript(EIGEN[0],EIGEN[1]).then(function(){return root[EIGEN[1]].zeige(d,{hundBild:hundBild,eigene:eigene,buehne:buehne,O:O,SB:SB,_:_,TX:TX,f1:f1,G:G,seite:seite,kopf:kopf,klick:klick,haupt:haupt,meldung:meldung,warten:warten,aufstellung:aufstellung,person:person,schicke:schicke,lib:lib,fechte:fechte,tick:tick,welt:welt,chance:chance,zumBuch:zumBuch,ende:ende,rufname:rufname,offen:function(){return S}})});
 var K=d.kampf,x=G(d).kampf||{},k=K.text||K.art,g=function(n){return(x[n]||{})[k]||''},F=d.fort?rufname(d.fort.name):K.name?rufname(K.name):'',VOR=(d.fort?[d.fort.pid]:[]).concat(K.helfer||[],K.zustand&&K.zustand.mitten||[]);
 return aufstellung(d,{titel:f1(g('titel'),{name:F})||_.name(d.id),satz:[f1(g('satz'),{name:F}),d.fort&&f1(g('fort'),{name:F})].concat((K.dazu||[]).map(function(q){return f1((x.dazu||{})[q],{n:K.n})})).filter(Boolean).join(' '),wahl:K.wahl,wahltext:x.wahl,name:F,gegner:(x.gegner||{})[K.zeile||k]||_.name(d.id),los:TX.los||'FIGHT',max:K.wir.max,nur:K.nur,ohne:d.fort?null:K.wir.ohne,ohneText:t('grund.ohne'),basis:K.basis,warnung:K.hinweis&&(x.hinweis||{})[K.hinweis],wo:_.ortName(K.ort)}).then(function(r){warten(t('laedt'));return(K.raenge?raenge(d,x):lib(K)).then(function(A){
  return Promise.all(VOR.map(person)).then(function(){return schicke('bqKampf',{k:K.k})}).then(function(n){var N=Object.assign({},n.kampf||K);if(r.wahl)['schonen','sie'].forEach(function(q){if(r.wahl[q])N[q]=r.wahl[q]});return A.vonQuest(N,{kader:r.kader,per:eigene,platz:root.AT3BOSSKAMPF.platz(N.ort,{uhr:tick()}),welt:welt(),worte:x.worte})}).then(function(a){return fechte(A,a,r.sehen).then(function(e){return e.halt?halbzeit(d,A,a,x.worte.rettung,K):e}).then(function(e){
   var b=A.befehl(a,e,{q:d.q,k:K.k,tag:Math.floor(tick()/12000)}),P={};r.kader.forEach(function(p){P[String(p.g.id)]=rufname(p.g.name)});var U=e.sieger===-1||!K.arzt?[]:b.einheiten.filter(function(u){return u.unten&&!u.tot&&P[u.key]});
   return(U.length?arzt(d,K,U.map(function(u){return P[u.key]})):Promise.resolve(null)).then(function(w){if(r.wahl)w=Object.assign(w||{},{wahl:r.wahl.id});if(e.rettung)w=Object.assign(w||{},{rettung:e.rettung});if(w)b.wahl=w;return schicke('bqErgebnis',b)})})}).then(function(){ende()})})})}
// „Nur Ergebnis“ der einsamen Jagd: Der Kampfkern hat zur Halbzeit angehalten. Fragen, dann denselben Kampf mit der Antwort noch einmal rechnen
function halbzeit(d,A,a,W,K){return frageKarte(d,W.titel,W.satz,[['ja',W.ja[0],W.ja[1]],['nein',W.nein[0],W.nein[1]]],'night',K.nur&&K.nur[0]).then(function(w){a.bt.rettung.antwort=w;warten(t('rechnet'));return A.nur(a,O.v)})}
// Letzte Rettung nach dem Kampf: Gold oder nicht. Zurück = nicht
function arzt(d,K,L){var x=G(d).arzt,g=O.gold(),n=K.arzt.gold;if(!x)return Promise.resolve(null);return new Promise(function(ja){var B=seite(),f=el('div','frage');dazu(B,kopf(_.name(d.id)),buehne(d));dazu(f,el('h2','',x.titel),el('p','',L.length<2?f1(x.eins,{name:L[0]}):f1(x.viele,{namen:namen(L)})));
  [['arzt',x.ja,n],['',x.nein,0]].forEach(function(q){var b=dazu(el('button','aus'),el('b','',q[1][0]),el('span','',q[1][1]));b.dataset.arzt=q[0]||'nein';if(q[2]){var p=dazu(el('div','preis'),dazu(el('div'),_.bildchen('muenze')),el('div','',String(q[2])));if(g!=null&&g<q[2])p.appendChild(el('small','',t('borg',{n:q[2]-g})));b.appendChild(p)}f.appendChild(klick(b,function(){ja(q[0]?{arzt:1}:null)}))});B.appendChild(f)})}

// ══ Zähne auf der Gladiatorkarte ══
root.addEventListener('ludus4:gladiator',function(ev){var x=ev.detail||{},e=x.karte;if(!e||!x.id||!O||!TX||e.querySelector('.bgzahn'))return;O.kern().glaDaten({person:x.id}).then(function(r){var T=r&&r.g&&r.g.teeth,n=T&&Array.isArray(T.missing)?T.missing.length:0;if(!n||!e.isConnected||e.querySelector('.bgzahn'))return;var V=root.AT3MANN&&root.AT3MANN.SEITE_VON;if(V&&!V.some(function(q){return q[0]==='.bgzahn'}))V.push(['.bgzahn','body']);var p=el('p','bgzahn leise',t('zaehne')+': '+t('zaehne.zahl',{n:32-n}));e.appendChild(p)}).catch(function(){})});
API.zustand=function(){return S?{offen:true,sel:S.sel.slice()}:null};
})(typeof self!=='undefined'?self:globalThis);
