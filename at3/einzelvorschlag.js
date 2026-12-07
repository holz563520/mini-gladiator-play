// WAS DIE DATEI TUT: Vorschläge aus dem Parkbericht am Plantisch (Schritt N12fb, Teil fbb; AT3_NEUAUSRICHTUNG.md 3.4). Jeder Vorschlag aus parkbericht.js kurz().vor
// (über die Arena-Meldung GLAD.arena.pb) wird ein Eintrag am Plantisch (spiel.js ptQuelle). Buden und Latrine (Gruppe aus daten/einzelbau.json) sind Bauvorschläge:
// „Show me“ holt im Weltkern den Standort am Park (einzelbau.js, Anfrage „einzel“) und zeigt das Gebäude als Geist im AT3-64-Punktmuster (weltkarte.js geist,
// wie N12fa) mit Kosten und fünf Aktionen: Confirm & build (erst dann Befehl ebBauen, Kosten und Bauauftrag; Vorschlag im Bericht erledigt), Find another
// location (gezeigte Fläche + 2 Felder gesperrt, höchstens 6), Suggest another building (nächste Bude derselben Gruppe aus Grundbestand und Erfundenem,
// geistvorschau.json wie N12fa, dazu Erfundenes aus AT3PLANTISCH.erfunden()), Place manually (Antippen der Karte, Weltkern prüft dort), Cancel. Lehnt der Weltkern beim Bauen ab, weil sich die
// Welt geändert hat, kommt ein neuer Platz als Geist und muss neu bestätigt werden. Ohne Komplettbau führt „Show me“ zum First Loop (der die Bude enthält).
// Andere Ideen (Schleife, Weg, Ausgang, Arena, Kämpfe) sind Rat: „Show me“ zeigt die Arena und den Satz des Baumeisters; bauen tut der Spieler selbst.
// Bedarf mit laufenden Aufträgen: steht eine Bude derselben Gruppe im Komplettbau noch im Bau, wartet der Vorschlag (kein zweiter Auftrag). Ablehnen am Plantisch
// schickt pbWeg (Vorschlag weg, Pause der Ursache wie bisher), Später legt ihn nur am Plantisch einen Tag beiseite (Bericht bleibt).
// Kerne: Hauptkern zeigt nur (beim Antippen), gerechnet wird im Weltkern; nichts je Bild außer dem Geist (weltkarte.js, < 1 ms). Notausschalter ?n12fb=0.
(function(root){
'use strict';
var LPT=null,TH_AUS=/[?&]n12i1b=0/.test(root.location&&root.location.search||''),TH_FREI=/[?&]theaterFrei=1/.test(root.location&&root.location.search||''),O=null,GV=null,T=null,ED=null,KAT=null,ERF=null,PBT=null,L=null,EV={offen:false},AUS=/[?&]n12fb=0/.test(root.location&&root.location.search||'');
function t(k,w){var s=(T&&T[k])||k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function esc(s){return O.esc(String(s))}
function name(id){var g=KAT&&KAT[id];return g?g.name:id}
// N12k1b: Skripte weiterer Attraktionen (je eine eigene Datei, trägt sich in root.AT3EINZEL_ATTR ein); fehlt eine, geht alles andere weiter
var ATTR_SKRIPTE=['kampfgrube.js','tierschau.js','bad.js','sklavenmarkt.js','apothekebude.js','ludusbauten.js','vicezelt-ui.js'];      // N15e4c: Vice Tent      // B4: Training Yard, Infirmary, Armoury, Cells      // N15e3b: Apotheke als Bude      // N12k6: Sklavenmarkt      // N12k3b: Menagerie und Beastrium · N12k4b: Massage und Bad
function skr(src){return new Promise(function(ok){var d=root.document;if(!d||!d.createElement){ok(null);return}var s=d.createElement('script');var q='';[].forEach.call(d.getElementsByTagName('script'),function(x){var m=/einzelvorschlag\.js(\?v=[^&#]*)/.exec(x.src||'');if(m)q=m[1]});s.src=src+q;s.onload=function(){ok(1)};s.onerror=function(){ok(null)};d.head.appendChild(s)})}
function laden(o){O=o;if(AUS)return Promise.resolve(null);return L||(L=Promise.all([o.json('sprache/einzelvorschlag-en.json'),o.json('daten/einzelbau.json'),o.json('daten/gebaeude.json'),
  o.json('daten/erfindungen.json').catch(function(){return null}),o.json('sprache/parkbericht-en.json'),o.json('daten/geistvorschau.json').catch(function(){return{tausch:{}}}),o.json('daten/lastpark.json').catch(function(){return null})].concat(ATTR_SKRIPTE.map(skr))).then(function(x){LPT=x[6];GV=x[5];T=x[0];ED=x[1];KAT={};(x[2].gebaeude||[]).forEach(function(g){KAT[g.id]=g});
  ERF=x[3];PBT=x[4];return API},function(e){L=null;throw e}))}
// Gebäude einer Gruppe, die es schon gibt: Grundbestand (erfindungen.json), dessen Tauschbuden wie im First Loop (geistvorschau.json, N12fa) und Erfundenes (Plantisch)
function verfuegbar(gr){var G=(ED.gruppen[gr]||[]).slice(),ok={},P=O.plantisch();(ERF&&ERF.grundbestand||[]).forEach(function(id){ok[id]=1;((GV&&GV.tausch&&GV.tausch[id])||[]).forEach(function(a){ok[a]=1})});
 if(P&&P.erfunden)P.erfunden().forEach(function(id){ok[id]=1});var L2=G.filter(function(id){return ok[id]});return L2.length?L2:G.slice(0,1)}
function imBau(gr){var k=O.komplett();if(!k)return false;return k.bauten.some(function(b){return !b.fertig&&(ED.gruppen[gr]||[]).indexOf(b.id)>=0})}
function hat(gr){var k=O.komplett();return k?k.bauten.filter(function(b){return(ED.gruppen[gr]||[]).indexOf(b.id)>=0}).map(function(b){return b.id}):[]}
function standard(gr){var L2=verfuegbar(gr),da=hat(gr);for(var i=0;i<L2.length;i++)if(da.indexOf(L2[i])<0)return L2[i];return L2[0]}      // „second_food“: lieber etwas Neues
// ── N12i1b: Theater nach der Erfindung (plantisch.js erfunden(); zum Testen ?theaterFrei=1) als Einzelbau mit Häuschen, Schlange und Weg (einzelbau.js suchenAttr) ──
var TH='park-theatre',RB_AUS=/[?&]n12k2b=0/.test(root.location&&root.location.search||''),RB_FREI=/[?&]rennbahnFrei=1/.test(root.location&&root.location.search||'');
// N12k5b: Hall of the Fallen erst ab Parkstufe 4 (ab), dort kommt die Erfindung; nur wenn der Masterplan sie nicht schon gebaut oder geplant hat. ?halleFrei=1 Test, ?n12k5b=0 aus
var HA_AUS=/[?&]n12k5b=0/.test(root.location&&root.location.search||''),HA_FREI=/[?&]halleFrei=1/.test(root.location&&root.location.search||'');
// N12k2b: Attraktionen als Einzelbau nach der Erfindung: Theater und Rennbahn (Dog Track; zum Testen ?rennbahnFrei=1, Notausschalter ?n12k2b=0). tk = Textschlüssel
var ATTRS=[{id:TH,tk:'theater',aus:function(){return TH_AUS},frei:function(){return TH_FREI}},{id:'racetrack',tk:'rennbahn',aus:function(){return RB_AUS},frei:function(){return RB_FREI}},{id:'hall-of-dead',tk:'halle',ab:4,aus:function(){return HA_AUS},frei:function(){return HA_FREI}}];
function attraktion(A){var k=O.komplett(),P=O.plantisch();if(A.aus()||!T||!k||k.stufe<1||(A.ab&&!A.frei()&&k.stufe<A.ab)||k.bauten.some(function(b){return b.id===A.id}))return null;
 if(!A.frei()&&!(P&&P.erfunden&&P.erfunden().indexOf(A.id)>=0))return null;var g=KAT[A.id],gs=g&&g.groesse?(g.groesse.stufen?g.groesse.stufen[0]:g.groesse):null;
 var e={id:'th-'+A.id,art:'attraktion',bid:A.id,tk:A.tk,name:gs&&gs.name?gs.name:name(A.id),grund:t(A.tk+'.grund'),kosten:gs?gs.w*gs.h+26:134,ablehnen:function(){}};e.zeigen=function(){zeigen(e)};return e}
function theater(){return attraktion(ATTRS[0])}
function rennbahn(){return attraktion(ATTRS[1])}
// ── Plantisch-Quelle: [{id,name,grund,kosten,zeigen,ablehnen}] ──
// N12k1b: weitere Attraktionen aus eigenen Dateien (z. B. kampfgrube.js: root.AT3EINZEL_ATTR[id].vorschlag), wenn der Park sie nicht hat und sie erfunden sind
function weitere(){var R=[],A=root.AT3EINZEL_ATTR||{};if(!T)return R;Object.keys(A).forEach(function(id){var e=A[id].vorschlag&&A[id].vorschlag({k:O.komplett(),P:O.plantisch(),KAT:KAT,t:t,name:name});if(e){e.zeigen=function(){zeigen(e)};R.push(e)}});return R}
function quelle(){var L=quelle0(),A=ATTRS.map(attraktion).filter(Boolean).concat(weitere());return A.concat(L)}
function quelle0(){var A=O.glad()&&O.glad().arena,P=A&&A.pb;if(AUS||!T||!P||!P.vor)return[];var k=O.komplett(),park=!!(k&&k.stufe>=1);
 return P.vor.map(function(v){var gr=ED.ideen[v.idee],X=PBT.vorschlag&&PBT.vorschlag[v.idee],satz=X?String(X[v.stimme]||X.builder).replace('{n}',v.n).replace('{bes}',v.bes):'';
  var e={id:'pb-'+v.id,pb:v.id,idee:v.idee,ablehnen:function(){O.befehl('pbWeg',{pb:v.id})}};
  if(!gr||gr==='rat'){e.art='rat';e.name=t('rat.name',{t:t('rat.'+v.idee)});e.grund=satz;e.kosten=0;e.zeigen=function(){rat(e,A)};return e}
  if(imBau(gr))return null;var id=standard(gr),g=KAT[id];e.gr=gr;e.bid=id;e.name=name(id);e.kosten=g&&g.groesse?g.groesse.w*g.groesse.h:0;
  e.grund=satz+(park?'':' '+t('ersteStufe'));e.zeigen=park?function(){zeigen(e)}:O.kbZeigen;return e}).filter(Boolean)}
// ── Rat: Arena zeigen, Satz des Baumeisters, selbst bauen ──
function rat(e,A){var el=O.el();O.angetippt('einzelrat');if(A&&A.platz&&O.karte())O.karte().geh(A.x,A.y);
 el.innerHTML='<b>'+esc(e.name)+'</b><br>'+esc(e.grund)+'<br><span class="leise">'+esc(t('rat.hinweis'))+'</span><br><button class="knopf klein" id="evRatOk">'+esc(t('rat.erledigt'))+
  '</button> <button class="knopf klein" id="evZu">'+esc(t('abbrechen'))+'</button>';
 el.querySelector('#evRatOk').onclick=function(){O.befehl('pbWeg',{pb:e.pb});var sp=O.sag('angenommen');el.innerHTML=esc(t('rat.ok'))+zeile(sp);O.festNeu()};
 el.querySelector('#evZu').onclick=zu}
function zeile(sp){return sp?'<p class="karte"><b>'+esc(sp.wer)+':</b> '+esc(sp.text)+'</p>':''}
// ── Geistervorschau eines Einzelgebäudes ──
function zeigen(e){EV={offen:true,e:e,bid:e.bid,nicht:[],hand:null,handAn:false,d:null,slot:0,sp:O.sag('vorschlag',{building:name(e.bid),cost:e.kosten+' gold'})};holen('')}
function zu(){EV.offen=false;EV.handAn=false;O.angetippt(null);if(O.karte()&&O.karte().geist)O.karte().geist(null);O.el().textContent=''}
function mitte(){var A=O.glad()&&O.glad().arena,k=O.komplett(),pa=root.AT3PARKSUI&&root.AT3PARKSUI.aktiv();if(pa&&pa.id)return k?[O.um(k.x0+((k.rw||160)>>1)),k.y0+((k.rh||128)>>1)]:[pa.x,pa.y];      // N18a: weiterer Park
 if(A&&A.platz)return[A.x,A.y];return k?[O.um(k.x0+((k.rw||160)>>1)),k.y0+((k.rh||128)>>1)]:null}      // SB11: Mitte bleibt nach dem Verschieben
function holen(notiz){var el=O.el(),m=mitte(),K=O.kern();if(!m||!K||!K.einzel)return;O.angetippt('einzelbau');EV.offen=true;
 el.innerHTML='<b>'+esc(name(EV.bid))+'</b><br><span class="leise">'+esc(t(EV.hand?'hand.prueft':'plant'))+'</span>';
 K.einzel({bid:EV.bid,x:m[0],y:m[1],sperr:O.sperr(),nicht:EV.nicht,hand:EV.hand,pb:EV.e.pb}).then(function(d){vorschau(d,notiz)})}
function knopf(id,k,an){return '<button class="knopf'+(id==='evBauen'?'':' klein')+'" id="'+id+'"'+(an===false?' disabled':'')+'>'+esc(t(k))+'</button> '}
function vorschau(d,notiz){var el=O.el();if(O.ist()!=='einzelbau'||!EV.offen)return;EV.d=d;var KA=O.karte();
 if(!d||d.aus||d.fehler||!d.bau){if(KA&&KA.geist)KA.geist(null);var anders=EV.nicht.length>0;
  el.innerHTML='<b>'+esc(name(EV.bid))+'</b><br>'+esc(anders?t('anderswo.keiner'):t(EV.e&&EV.e.art==='attraktion'&&T['attr.keinPlatz']?'attr.keinPlatz':'keinPlatz',{g:d&&(d.grund||d.fehler)||'?'}))+'<br>'+(anders?knopf('evZurueck','anderswo.zurueck'):'')+knopf('evZu','abbrechen');
  if(anders)el.querySelector('#evZurueck').onclick=function(){EV.nicht=[];EV.hand=null;holen('')};el.querySelector('#evZu').onclick=zu;return}
 var w=d.bau,q=d.pruef||{},kann=!!(q.ok&&q.kosten<=d.gold),alt=verfuegbar(EV.e.gr);
 if(q.ok&&!kann&&!EV.pleite){EV.pleite=1;EV.sp=O.sag('pleite',{cost:(q.kosten|0)+' gold'})}var spz=zeile(EV.sp);EV.sp=null;
 if(KA&&!EV.handAn)KA.geh(O.um(d.X+(w.w>>1)),d.Y+(w.h>>1));geist(d,!!q.ok);
 var h='<b>'+esc(t('titel',{b:name(w.id)}))+'</b>'+spz+(notiz?'<br><span class="schlecht">'+esc(notiz)+'</span>':'')+'<br>'+esc(EV.e&&EV.e.inhalt?EV.e.inhalt(name(w.id),w):t(d.attr?tk()+'.inhalt':'inhalt',{b:name(w.id),w:w.w,h:w.h,l:w.lang|0}))+
  '<br><span class="leise">'+esc(t('geist'))+'</span><br>'+esc(d.attr?t(tk()+'.kosten',{f:q.felder|0,wg:q.wege|0,k:q.kosten|0}):t('kosten',{f:q.felder|0,k:q.kosten|0}))+'<br><b>'+esc(t('preis',{k:q.kosten|0,g:d.gold|0}))+'</b>'+
  (q.bretter!=null&&q.vorrat?'<br>'+esc(t('material',{b:q.bretter|0,v:q.vorrat[0]|0})):'')+'<br><span class="leise">'+esc(EV.e&&EV.e.info||t(d.attr?tk()+'.info':'bude.info'))+'</span>'+
  (d.hand?'<br><span class="leise">'+esc(t(d.attr?tk()+'.hand':'hand.hinweis'))+'</span>':'')+(q.ok?'':'<br><span class="schlecht">'+esc(t('nein',{g:q.grund}))+'</span>')+
  (kann||!q.ok?'':'<br><span class="schlecht">'+esc(t('nein.no_gold'))+'</span>')+(EV.handAn?'<br><b>'+esc(t('hand.tippen'))+'</b>':'')+
  '<br>'+knopf('evBauen','bauen',kann)+knopf('evAnderswo','anderswo')+(d.attr?'':knopf('evAnderes','anderes',alt.length>1))+knopf('evHand',EV.handAn?'hand.fertig':'vonhand')+knopf('evZu','abbrechen');
 el.innerHTML=h;var $=function(i){return el.querySelector('#'+i)};$('evZu').onclick=zu;
 $('evBauen').onclick=function(){$('evBauen').disabled=true;EV.handAn=false;EV.warte=w;EV.seit=letztEb();if(KA&&KA.geist)KA.geist(null);O.befehl('ebBauen',w);var sp=O.sag('angenommen');el.innerHTML=esc(t('gebaut'))+zeile(sp);if(!sp)O.sprich(t('gebaut'))};
 $('evAnderswo').onclick=function(){if(EV.nicht.length>=6)EV.nicht.shift();EV.nicht.push([d.X-2,d.Y-2,w.w+4,w.h+4]);EV.hand=null;EV.handAn=false;EV.sp=O.sag('anderswo');holen('')};
 if($('evAnderes'))$('evAnderes').onclick=function(){if(alt.length<2)return;EV.bid=alt[(alt.indexOf(EV.bid)+1)%alt.length];EV.hand=null;EV.handAn=false;EV.sp=O.sag('anderes');holen('')};
 $('evHand').onclick=function(){EV.handAn=!EV.handAn;if(EV.handAn)EV.sp=O.sag('vonhand');vorschau(d,'')}}
function geist(d,ok){var KA=O.karte();if(!KA||!KA.geist)return;O.bild(d.bau.id,d.bau.dreh).then(function(art){if(EV.d!==d||!EV.offen||!art)return;var w=d.bau;
 var Wg=[],Bt=[{art:art,x:O.um(d.X+(w.w>>1)),y:d.Y+(w.h>>1),r:0,X0:d.X,Y0:d.Y,w:w.w,h:w.h}],ox=d.X-w.x,oy=d.Y-w.y;      // N12i1b: Schlange, Weg und Häuschen der Attraktion
 if(w.wege)for(var i=0;i<w.wege.length;i+=3)Wg.push(O.um(ox+w.wege[i]),oy+w.wege[i+1],w.wege[i+2]);
 if(w.ein&&LPT&&LPT.haeuschen)['ein','aus'].forEach(function(s){var q=w[s];Bt.push({art:LPT.haeuschen[s],x:O.um(ox+q[0]),y:oy+q[1],r:w.dreh&1,X0:O.um(ox+q[0]),Y0:oy+q[1],w:1,h:1})});
 KA.geist({wege:Wg,bauten:Bt,ok:ok,hand:EV.handAn,tipp:tipp,an:function(){return EV.offen&&O.ist()==='einzelbau'}})}).catch(function(e){console.warn('Geistervorschau:',e)})}
function tipp(X,Y){if(!EV.handAn)return;EV.hand=[X,Y];holen('')}
// ── Antwort auf ebBauen (Komplettbau-Meldung mit eb = 1): erledigt oder neuer Platz, wenn sich die Welt geändert hat ──
function letztEb(){var k=O.komplett(),m=k&&k.meld&&k.meld.filter(function(x){return x.eb}).pop();return m?m.tick:-1}
function meld(k){if(!EV.warte)return;var m=k&&k.meld&&k.meld.filter(function(x){return x.eb}).pop();if(!m||m.tick===EV.seit)return;EV.seit=m.tick;
 var w=EV.warte;EV.warte=null;if(m.ok){EV.offen=false;O.info(t('gebaut.ok',{b:name(w.id)}));O.festNeu();return}
 if(m.grund==='no_gold'||m.grund==='off'||m.grund==='no_park'||m.grund==='park_full'){O.info(t(m.grund==='no_gold'?'nein.no_gold':'nein',{g:m.grund}));return}
 if(EV.offen&&O.ist()==='einzelbau'){EV.hand=null;holen(t('neu',{g:m.grund}))}}
// Zeile auf der Arenakarte (statt der Vorschläge selbst): Hinweis auf den Plantisch
function arenaZeile(P){return !AUS&&T&&P&&P.vor&&P.vor.length?t('wartet',{n:P.vor.length}):''}
function tk(){return EV&&EV.e&&EV.e.tk||'theater'}
var API={theater:theater,rennbahn:rennbahn,laden:laden,quelle:quelle,meld:meld,arenaZeile:arenaZeile,aus:function(){return AUS},zustand:function(){return EV}};
root.AT3EINZELVOR=API;
})(typeof window!=='undefined'?window:globalThis);
