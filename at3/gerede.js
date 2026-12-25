// WAS DIE DATEI TUT: Reden beim Antippen (AT3 Schritt N14a, wie 2.0 welt-saetze.js/welt-leben.js). Parkgäste (parkgaeste.js), Arena-Zuschauer (besucher.js) und
// Reisende (verkehr.js) sagen beim Antippen einen Satz, gesprochen mit der Stimme des Spiels; Knopf „Talk more“ = noch ein Satz (2.0: „noch ein Satz“).
// Sätze aus 2.0 übernommen (welt-saetze.js: Allgemeines, Tageszeit, Herkunft, Charakter, Tätigkeit; zuschauer.js: Rufe der Ränge), englisch mit schwarzem Humor
// neu gefasst, in sprache/gerede-en.json (erst beim ersten Antippen geladen). Auswahl wie 2.0: alle passenden Sätze mit Gewicht, zufällig gezogen, die letzten
// (bis 8) je Person werden nicht wiederholt. Reine Rechnung im Hauptkern, nur beim Antippen; ändert keinen Spielstand, kein Gameplay. Notausschalter ?n14a=0.
//   AT3GEREDE.laden(json) → Promise · alle(k) → [{art,t,w}] · satz(k) → Text · knopf() → Beschriftung
//   k: {key, art:'zuschauer'|'gast'|'reise'|'soldat'|'probe'|'person', st, stand (0–6), stunde, ort, nach, von, glad:[Namen], ich, grund, rueck, p, sart, zug, rng, buch:[Zitate]}
// GS3b (07.12.2026): sprechende Nahaufnahme auf allen übrigen Antipp-Karten (Parkgäste, Zuschauer, Reisende, Soldaten, eigene Arbeiter und Gladiatoren), wie GS3a
// im Stadtprofil: nahaufnahme.js (nur benutzt), gezeichnet im Kampfkern (KK.nahbild), erst beim Antippen geladen, immer nur eine. Sie steht über der Karte (#nahKarte),
// damit das ständige Neuschreiben der Karte sie nicht abbricht, und geht zu, sobald etwas anderes angetippt wird. Spricht die Stimme (stimme.js lage()), läuft der Mund
// mit ihrem Mundverlauf und der Satz erscheint in ihrem Tempo; ist sie stumm, läuft der Mund mit dem Text (wie GS3a). Antippen = noch einmal sprechen.
//   nahZeige(o) · nahText(text) · nahZu() · nahPerson(h, stand0bis6, alter) → Ersatzperson für stadtfigur.js · nahZustand()
// Art 'person' (Arbeiter, Gladiatoren): ohne Lage, Sätze aus Charakter, Tageszeit und Allgemeinem; {glad} nie der eigene Name (ich). Notausschalter ?gs3=0.
(function(root){
'use strict';
var D=null, L=null, recent=new Map();
var AUS=!!(root.location&&/[?&]n14a=0/.test(root.location.search||''));
function laden(json){if(json&&!JS){JS=json;tunStart()}if(D)return Promise.resolve(true);if(L)return L;return L=json('sprache/gerede-en.json').then(function(d){D=d;return true},function(x){L=null;throw x})}
function setze(d){D=d}      // Tests
function gruppe(n){var g=D&&D.saetze&&D.saetze[n];return Array.isArray(g)?g:[]}
function alle(k){var out=[],rng=k.rng||Math.random,glad=(k.glad||[]).filter(function(n){return n&&n!==k.ich});if(!D)return out;
 function fuell(t){if(t.indexOf('{glad}')>=0){if(!glad.length)return null;t=t.split('{glad}').join(String(glad[Math.floor(rng()*glad.length)]).split(' ')[0])}
  if(t.indexOf('{ort}')>=0&&!k.ort)return null;if(t.indexOf('{nach}')>=0&&!k.nach)return null;if(t.indexOf('{von}')>=0&&!k.von)return null;
  return t.split('{ort}').join(k.ort||'').split('{nach}').join(k.nach||'').split('{von}').join(k.von||'')}
 function add(art,n,w){gruppe(n).forEach(function(s){var m=/\|(\d+)$/.exec(s),t=fuell(m?s.slice(0,m.index):s);if(t)out.push({art:art,t:t,w:w*(m?+m[1]:1)})})}
 // Lage (am stärksten): Zuschauer je Zustand, Parkgast, Reisende je Grund und Gefährt, Soldaten je Auftrag
 if(k.art==='zuschauer')add('lage','zuschauer.'+k.st,k.st===4?5:4);
 else if(k.art==='gast'&&k.halle)add('lage','halle.'+k.halle,6);      // N12k5c: Hall of the Fallen (Trauernde, Neugierige, Priester)
 else if(k.art==='gast'&&k.bad)add('lage','bad.'+k.bad,6);      // N12k4c1: Arena Baths und Oil & Massage (Becken, Bank, Massagebank, Personal)
 else if(k.art==='gast')add('lage','gast.'+(k.st===1?1:2),4);
 else if(k.art==='reise'){add('lage',k.rueck?'reise.rueck':'reise.'+k.grund,4);if(k.p)add('lage','reise.p.'+k.p,3)}
 else if(k.art==='soldat'){add('lage','soldat.'+k.sart,4);add('lage','soldat',3)}
 else if(k.art==='probe')add('lage','probe',4);      // 'person' (GS3b): keine Lage
 if(k.art==='zuschauer'&&k.st===4)return out;      // auf den Rängen wird gerufen, nicht geplaudert (zuschauer.js)
 if(k.stand!=null&&k.art!=='soldat')add('stand','stand.'+k.stand,2);
 if(k.zug!=null&&D.saetze.zug&&D.saetze.zug[k.zug])D.saetze.zug[k.zug].forEach(function(t){var f=fuell(t);if(f)out.push({art:'charakter',t:f,w:2})});
 if(k.ort)add('herkunft','herkunft',1);
 var h=k.stunde;if(h!=null){if(h>=21||h<5)add('zeit','zeit.nacht',2);else if(h<8)add('zeit','zeit.morgen',2);else if(h>=12&&h<13.5)add('zeit','zeit.mittag',2);else if(h>=18)add('zeit','zeit.abend',2)}
 add('allgemein','allgemein',1);
 if(k.buch&&k.buch.length){var su=0;out.forEach(function(x){su+=x.w});k.buch.forEach(function(t){out.push({art:'buch',t:t,w:su*0.8/k.buch.length})})}      // I16b: rund vier von neun Sätzen aus dem Lügenbuch der Heimatstadt (buecher.js zitate)
 return out}
function pick(list,key,rng){var last=recent.get(key)||[],pool=list.filter(function(x){return last.indexOf(x.t)<0}),sum=0,i,r,hit;if(!pool.length)pool=list;
 for(i=0;i<pool.length;i++)sum+=pool[i].w;r=rng()*sum;hit=pool[pool.length-1];for(i=0;i<pool.length;i++){r-=pool[i].w;if(r<=0){hit=pool[i];break}}
 last.push(hit.t);while(last.length>Math.min(8,list.length-1))last.shift();recent.set(key,last);if(recent.size>200)recent.delete(recent.keys().next().value);return hit}
function satz(k){if(AUS||!D)return'';var l=alle(k);return l.length?pick(l,String(k.key),k.rng||Math.random).t:''}
function knopf(){return D&&D.knopf||'Talk more'}
// ── GS3b: Nahaufnahme auf den Antipp-Karten (nur Hauptkern) ──
var NAUS=!!(root.location&&/[?&]gs3=0/.test(root.location.search||'')), NK={el:null,key:null,o:null,S:null,text:'',uhr:0,nr:0,gesagt:'',warte:0,sync:''};
// Stand der Figuren 0–6 (Bauer, Bauerntölpel, Tagelöhner, Handwerker, Händler, Bürger, Edelmann) → Stand 1–6 der Stadtleute (Kleidfarbe, Wuchs, Talent)
var STADT=[2,2,1,3,4,5,6];
function mixH(a){a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return(a^a>>>16)>>>0}
// Ersatzperson (für Gäste ohne Herkunftsperson, Reisende, Soldaten, Arbeiter ohne 1.0-Daten): fest aus der Kennung h, Talent nach Stand (stadtfigur.js reich)
function nahPerson(h,stand,alter,art){h=h>>>0;var st=STADT[Math.max(0,Math.min(6,stand==null?2:stand|0))];
 return{k:art==null?-2:art,nr:h&0xffffff,kultur:1+mixH(h^11)%24,vor:mixH(h^12)%8,fam:mixH(h^13)%6,alter:alter!=null?alter|0:18+mixH(h^14)%44,zug:mixH(h^15)%16,laster:mixH(h^16)%12,stand:st,reich:0}}
function norm(x){return String(x||'').replace(/\s+/g,' ').trim()}
function nahStil(){if(document.getElementById('nahKStil'))return;var s=document.createElement('style');s.id='nahKStil';
 s.textContent='#nahKarte{max-width:340px;margin:4px 0}#nahKarte .nah{display:block;width:100%;padding:0;border:2px solid var(--tinte2,#3b2a1e);background:#15110e;cursor:pointer}'+
  '#nahKarte canvas{display:block;width:100%;height:auto;image-rendering:pixelated}#nahKarte .satz{margin:4px 0 0;font-style:italic}#nahKarte .satz .kommt{opacity:.4}#nahKarte .leise{margin:0}';
 document.head.appendChild(s)}
function nahRahmen(vor){if(NK.el&&NK.el.isConnected){if(vor&&vor.parentNode&&NK.el.nextSibling!==vor)vor.parentNode.insertBefore(NK.el,vor);return NK.el}nahStil();var el=document.createElement('div');el.id='nahKarte';el.hidden=true;
 el.innerHTML='<button type="button" class="nah" aria-label="Talk"><canvas id="nahCv" width="320" height="208"></canvas></button><p class="satz" id="nahSatz"></p><p class="leise" id="nahHinweis"></p>';
 if(vor&&vor.parentNode)vor.parentNode.insertBefore(el,vor);else document.body.appendChild(el);
 el.querySelector('.nah').addEventListener('click',function(){var N=root.AT3NAH;if(!NK.o||!N)return;if(N.sag()&&NK.text&&NK.o.sprich){NK.gesagt=norm(NK.text);NK.o.sprich(NK.text)}});
 NK.el=el;return el}
function hinweis(x){var h=document.getElementById('nahHinweis');if(h)h.textContent=x||''}
function nahZu(){var N=root.AT3NAH;clearInterval(NK.uhr);clearTimeout(NK.warte);NK.uhr=0;NK.nr++;if(NK.key&&N)N.stopp();NK.key=null;NK.o=null;NK.S=null;NK.text='';NK.gesagt='';if(NK.el)NK.el.hidden=true}
// Stimme an und spricht gerade unseren Satz: Satz in ihrem Tempo, Mund aus ihrem Verlauf (über den Bildwunsch w.talk). Sonst bleibt alles wie in nahaufnahme.js.
function stimmeLage(){var o=NK.o,St=o&&o.stimme&&o.stimme(),L=St&&St.lage&&St.lage();return L&&NK.gesagt&&norm(L.text)===NK.gesagt?L:null}
function mitStimme(w){var S=NK.S,L=stimmeLage(),N=root.AT3NAH;if(!S||!L||!N)return;clearTimeout(NK.warte);
 if(NK.sync!==L.text+'|'+L.dauer){var P=N.plan(S.P.s),f=P.ende?L.dauer*1000/P.ende:1;P.L=P.L.map(function(x){return x*f});P.ende=P.L.length?P.L[P.L.length-1]:0;S.P=P;S.n=-1;NK.sync=L.text+'|'+L.dauer}
 S.spricht=L.t*1000<S.P.ende;S.ab=S.t-L.t*1000;w.talk=S.talk=S.spricht?L.mund:0}
// o = {key, vor (Element der Karte), text, g (1.0-Figur oder Promise), p (Mimik: zug, dwi.hal), nah() → Promise AT3NAH, bild(w) → Promise, stimme() → AT3STIMME oder null,
//      sprich(text), angetippt() → aktuelle Kennung der Karte, still (nicht sprechen, nur zeigen)}
function nahZeige(o){if(NAUS||typeof document==='undefined')return false;var text=norm(o.text);
 if(NK.key===o.key&&NK.o){if(text&&text!==NK.text)nahText(text,o.still);return true}      // gleiche Karte neu geschrieben: weiterlaufen lassen
 nahZu();var el=nahRahmen(o.vor),nr=NK.nr;NK.key=o.key;NK.o=o;NK.text=text;el.hidden=false;hinweis('');
 var cv=document.getElementById('nahCv'),x=cv.getContext('2d');x.fillStyle='#15110e';x.fillRect(0,0,320,208);document.getElementById('nahSatz').textContent=text?'“'+text+'”':'';
 NK.uhr=setInterval(function(){var N=root.AT3NAH,z=N&&NK.S&&N.zustand();      // andere Karte angetippt oder Nahaufnahme anderswo übernommen (Stadtprofil): zu
  if(NK.o&&NK.o.angetippt&&NK.o.angetippt()!==NK.key||NK.S&&N&&(!z||z.id!==NK.S.g.id))nahZu()},400);
 Promise.all([o.nah(),Promise.resolve(o.g)]).then(function(r){var N=r[0],g=r[1];if(nr!==NK.nr||!N||!g)return;
  var satz=document.getElementById('nahSatz');satz.innerHTML='';
  NK.S=N.zeige({cv:cv,satz:satz,text:NK.text,g:g,p:o.p||{},ku:o.ku,
   bild:function(w){mitStimme(w);return o.bild(w)},
   fertig:function(S){if(nr!==NK.nr)return;stimmeAbwarten(S)},
   fehler:function(e){if(nr===NK.nr)hinweis('');if(root.console)console.warn('Nahaufnahme:',e)}});
  if(NK.text&&!o.still&&o.sprich){NK.gesagt=NK.text;o.sprich(NK.text)}})
 .catch(function(e){if(nr!==NK.nr)return;nahZu();if(root.console)console.warn('Nahaufnahme:',e)});
 return true}
// Ist die Stimme an, spricht die Nahaufnahme erst los, wenn der Ton kommt (höchstens 4 s warten, dann wie ohne Stimme mit dem Text)
function stimmeAbwarten(S){var o=NK.o,St=o&&o.stimme&&o.stimme();if(!St||!NK.gesagt||stimmeLage())return;S.spricht=false;S.n=-1;
 if(S.satz){S.satz.firstChild.textContent='';S.satz.lastChild.textContent=S.P.s}clearTimeout(NK.warte);NK.warte=setTimeout(function(){if(NK.S===S&&!stimmeLage()&&root.AT3NAH)root.AT3NAH.sag()},4000)}
// neuer Satz auf derselben Karte („Talk more“, Satz kam nachgeladen): Text tauschen, neu sprechen
function nahText(text,still){var S=NK.S,N=root.AT3NAH;text=norm(text);if(!NK.o||!text)return false;NK.text=text;NK.sync='';
 if(!S||!N){var e=document.getElementById('nahSatz');if(e)e.textContent='“'+text+'”';if(!still&&NK.o.sprich){NK.gesagt=text;NK.o.sprich(text)}return true}
 S.P=N.plan(text);S.n=-1;if(S.bilder){N.sag();}else if(S.satz){S.satz.firstChild.textContent='';S.satz.lastChild.textContent=text}
 if(!still&&NK.o.sprich){NK.gesagt=text;NK.o.sprich(text);if(S.bilder)stimmeAbwarten(S)}return true}
function nahZustand(){var N=root.AT3NAH,z=N&&NK.key?N.zustand():null;return{key:NK.key,text:NK.text,offen:!!(NK.el&&!NK.el.hidden),nah:z,stimme:!!stimmeLage()}}
// ── BW6 (07.12.2026): Zeile „Doing now“ auf jeder Antipp-Karte (Parkgast, Zuschauer, Arbeiter, Gladiator, Reisender, Soldat, eigener Trupp): Tätigkeit, Ziel, Gang, Gemüt.
// Quelle ist das Gangwort der Meldung (BW0–BW5), gelesen über AT3KARTE.tun(art, id) (weltkarte.js, eine Stelle). Texte aus sprache/gang-en.json (erst beim ersten Antippen),
// Satz je Figur fest aus der Kennung, er wechselt nur, wenn die Figur etwas anderes tut. Die Zeile steht unter der Karte (#tunZeile), damit das Neuschreiben der Karte sie
// nicht löscht, und folgt der Figur alle 400 ms, solange die Karte offen ist (geht die Figur aus dem Meldefenster, bleibt der letzte Satz). Nur Hauptkern, nur Anzeige,
// kein Spielstand. Kosten: ein Vergleich je 400 ms ohne Karte, mit Karte ein Nachschlagen und höchstens ein neuer Text. Notausschalter ?bw6=0.
//   tunText(k) → Text · tunTat(k) → Tätigkeitscode · setzeGang(json) (Tests) · tunZustand()
//   k: {art:'gast'|'zuschauer'|'person'|'reise'|'soldat'|'trupp', id, gm, pz, ga, tat, st, geht, ort (Heimatort), ziel (Reiseziel), rueck}
var TAUS=!!(root.location&&/[?&]bw6=0/.test(root.location.search||'')), GJ=null, JS=null, TUN={el:null,key:'',txt:'',uhr:0,L:null};
var TATN=['stehen','gehen','schlendern','umschauen','staunen','ausruhen','anstehen','essen','trinken','arbeiten','tragen','heimgehen','verirrt','flieht','marschiert','reist','sitzt'];      // wie gang.js TAT, 16 = sitzt (nur hier)
var GA_GM={2:3,3:6,6:5,8:7,10:2};      // Reisende melden kein Gemüt: aus der Gangart (eilen ungeduldig, trotten müde, stapfen wütend, torkeln berauscht, hüpfen begeistert)
function setzeGang(d){GJ=d}
function gross(s){return s?s.charAt(0).toUpperCase()+s.slice(1):''}
function tunTat(k){var pz=k.pz|0;
 if(k.art==='soldat'||k.art==='trupp')return 14;
 if(k.art==='reise')return k.rueck?11:15;
 if(k.tat)return k.tat|0;
 if(k.art==='zuschauer'&&k.st===4)return 16;
 if(pz===1)return 0;if(pz===2)return 3;if(pz===3)return 5;if(pz===4)return 4;if(pz===5)return 6;
 if(k.art==='zuschauer'){if(k.st===2)return 6;if(k.st>=6)return 11}
 return k.geht?(k.ga===1?2:k.ga===9?14:1):0}
function tunZiel(k,c){var Z=GJ||{};if(k.art==='reise'||k.art==='soldat')return k.ziel||null;
 if(k.art==='zuschauer'){if(k.st===1||k.st===2||c===6)return Z['ziel.arena'];if(k.st===3)return Z['ziel.sitz'];if(k.st===5)return Z['ziel.raus'];if(k.st>=6)return k.ort||Z['ziel.heim']}
 if(c===11)return k.ort||null;return null}
// Satz aus einer Liste: erste Zeile schlicht, sonst eine der übrigen fest aus der Kennung (Zeilen mit unbekanntem Platzhalter fallen weg)
function tunWahl(L,id,salz,fuell){if(!Array.isArray(L)||!L.length)return'';var ok=[],i,t;for(i=1;i<L.length;i++){t=fuell(L[i]);if(t)ok.push(t)}
 return ok.length?ok[mixH(((id|0)^Math.imul(salz+1,0x9E3779B1))>>>0)%ok.length]:fuell(L[0])||''}
function tunText(k){if(!GJ)return'';var c=tunTat(k),ziel=tunZiel(k,c),gm=k.gm|0,ga=k.ga==null?-1:k.ga|0,id=k.id|0;
 if(!gm&&(k.art==='reise'||k.art==='soldat'||k.art==='trupp')&&GA_GM[ga]!=null)gm=GA_GM[ga];
 var fuell=function(t){if(t.indexOf('{ziel}')>=0){if(!ziel)return null;t=t.split('{ziel}').join(ziel)}if(t.indexOf('{grund}')>=0||t.indexOf('{arbeit}')>=0)return null;return t};
 var s=tunWahl(GJ['tat.'+TATN[c]]||GJ['tat.stehen'],id,c,fuell);
 if(k.geht&&GJ['ga.'+ga]&&!(ga===9)&&!(ga===8&&gm===7)){var g=tunWahl(GJ['ga.'+ga],id,40+ga,function(t){return t});if(g)s+=' '+gross(g)+'.'}
 var m=tunWahl(GJ['gm.'+gm],id,30+gm,function(t){return t});if(m)s+=' '+(GJ.gemuet||'Mood')+': '+m+'.';
 return s}
function tunLaden(){if(TUN.L||!JS)return;TUN.L=Promise.resolve(JS('sprache/gang-en.json')).then(function(d){GJ=d;tunTakt()},function(){TUN.L=null})}
function tunWeg(){TUN.key='';TUN.txt='';if(TUN.el)TUN.el.hidden=true}
function tunZeig(key,ziel,txt){var el=TUN.el,vor=document.getElementById(ziel);if(!vor||!txt){tunWeg();return}
 if(!el||!el.isConnected){el=TUN.el=document.createElement('p');el.id='tunZeile';el.className='karte';el.innerHTML='<b></b> <span></span>'}
 if(el.previousSibling!==vor)vor.parentNode.insertBefore(el,vor.nextSibling);
 el.firstChild.textContent=(GJ.titel||'Doing now')+':';if(TUN.txt!==txt)el.lastChild.textContent=txt;TUN.key=key;TUN.txt=txt;el.hidden=false}
function tunTakt(){if(document.hidden)return;var S=root.AT3SPIEL,key=S&&S.angetippt,m=typeof key==='string'?/^(besucher|person|verkehr|trupp):(-?\d+)$/.exec(key):null,K=root.AT3KARTE;
 if(!m||!K||typeof K.tun!=='function'){if(TUN.key)tunWeg();return}
 if(!GJ){tunLaden();return}
 var art=m[1],id=+m[2],f=K.tun(art==='trupp'?'verkehr':art,id),k,a;
 if(!f){if(TUN.key!==key)tunWeg();return}      // aus dem Meldefenster gelaufen: letzte Zeile bleibt stehen
 if(art==='besucher'){a=S.besucherKarte;k={art:id>=0x40000000?'gast':'zuschauer',ort:a&&a.id===id?a.ort:''}}
 else if(art==='verkehr'){a=S.verkehr;k={art:a&&a.soldaten||f.sold?'soldat':'reise',rueck:!!(a&&a.rueck),ziel:a?(a.rueck?a.heimName||a.vonName:a.nachName):null}}
 else k={art:art};
 k.id=id;k.gm=f.gm;k.pz=f.pz;k.ga=f.ga;k.tat=f.tat;k.st=f.st;k.geht=f.geht;
 tunZeig(key,art==='verkehr'||art==='trupp'?'weltInfo':'karte',tunText(k))}
function tunStart(){if(TAUS||typeof document==='undefined'||TUN.uhr)return;TUN.uhr=setInterval(tunTakt,400)}
function tunZustand(){return{key:TUN.key,text:TUN.txt,offen:!!(TUN.el&&!TUN.el.hidden),geladen:!!GJ,aus:TAUS}}
var G={laden:laden,setze:setze,alle:alle,satz:satz,knopf:knopf,get aus(){return AUS},get bereit(){return!!D},
 NAUS:NAUS,STADT:STADT,nahPerson:nahPerson,nahZeige:nahZeige,nahText:nahText,nahZu:nahZu,nahZustand:nahZustand,
 TAUS:TAUS,tunText:tunText,tunTat:tunTat,setzeGang:setzeGang,tunZustand:tunZustand,tunTakt:function(){if(typeof document!=='undefined')tunTakt()}};      // BW6
if(typeof module!=='undefined'&&module.exports)module.exports=G;else root.AT3GEREDE=G;
})(typeof self!=='undefined'?self:this);
