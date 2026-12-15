// WAS DIE DATEI TUT: Plantisch und Baumeister im Park (Schritte N12f2c1, N12f2c2a; AT3_NEUAUSRICHTUNG.md 3.4, E35). Die Bauhütte (N12f2b, Platz sucht der Weltkern,
// gladiatoren.js bhPlatz) steht als festes Objekt auf der Karte, Vitruvius Crumble steht vor ihrer Tür (Kartenblatt aus baumeister.js gladiator(), einmal im
// Kampfkern gezeichnet, Standbild als festes Objekt), ein Zeichen über dem Dach, wenn ein Vorschlag wartet. Antippen von Figur, Hütte oder Zeichen öffnet
// „The Plan Table“ (Rattenpergament, englisch): beim ersten Mal die Vorstellung Zeile für Zeile, dann ein Spruch (baumeister.js), Vorschläge mit Gesamtkosten,
// „Show me“, „Later“, „Decline“ (Sprüche bei Vorschlag, Später, Ablehnen), Erfindungen und die Masterplan-Ansicht.
// Seit N12f2c2a keine Platzhalter mehr: Vorschläge kommen von spiel.js über AT3PLANTISCH.quelle(fn) (fn() → [{id,name,grund,kosten,zeigen()}]: Komplettbau
// First Loop aus N12e1/N12fa, nächste Masterplan-Stufe aus N12d2c1), „Show me“ ruft zeigen() = Geistervorschau; der Masterplan über AT3PLANTISCH.masterplan(fn).
// Erfindungen (N12f3, daten/erfindungen.json, erfindungen.js verfuegbar): der Erfinder schlägt die nächste freie Erfindung vor, „Start trial run“ startet den
// Probelauf (Tage aus den Daten), danach gilt sie als erfunden (erfunden() für den Bauvorschlag mit N12fb). Sprüche für die Geistervorschau holt spiel.js mit sag().
// Kein Drängeln: das Zeichen zählt nur wartende Vorschläge, „Later“ legt einen Tag beiseite, „Decline“ für immer, „warten“ höchstens alle 45 s (baumeister.json).
// Kerne: nur Hauptkern, nur beim Antippen und einmal beim Laden (Figur im Kampfkern); nichts je Bild, nichts wächst mit der Welt. Notausschalter ?n12f2c=0.
// LB4 (LUDUSBAU_FAHRPLAN.md): Park-Bau stillgelegt (o.ruht von spiel.js): Hütte und Baumeister eines alten Parks bleiben stehen, die Karte zeigt nur einen Spruch und
// die Einnahmen des Parks; keine Vorschläge, Erfindungen, Briefe, kein Masterplan. Der gespeicherte Stand bleibt erhalten. ?park=1 zeigt alles wie vorher.
(function(root){
'use strict';
var BR=null,BRD=null,BRZ=null,B5_AUS=!!(root.location&&/[?&]b5=0/.test(root.location.search||''));      // B5: Briefe bei Neuem (briefe.js)
var D=null,T=null,BD=null,BT=null,B=null,O=null,Z=null,E=null,EF=null,ST={sp:{},ab:{},erf:{l:null,f:[]}},QUELLE=null,MASTER=null,FIG=false,ZEICHEN_OK=false,lauf=null,T0=Date.now();
var ARTEN={'drafting-shed':1,'baumeister-figur':1,'bm-zeichen':1};
function t(k,w){var s=(T&&T.texte[k])||(BT&&BT.texte&&BT.texte[k])||k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function esc(s){return O.esc(String(s))}
function heute(){var g=O.glad&&O.glad();return g&&g.heute!=null?g.heute|0:0}
function zahl(f,d){try{var v=f&&f();return typeof v==='number'&&isFinite(v)?v:d}catch(e){return d}}
// ── Erfindungen (N12f3): Zustand {l:{id,bis}|null, f:[fertige ids]}; nächste freie nach Parkstufe (gebaute Komplettbau-Stufe), Stufe der Bauhütte, Ruhm ──
function erfE(id){var L=(E&&E.erfindungen)||[];for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null}
function erfPruefen(){var l=ST.erf.l;if(!l||heute()<l.bis)return null;ST.erf.l=null;if(ST.erf.f.indexOf(l.id)<0)ST.erf.f.push(l.id);O.speichern();return erfE(l.id)}
function erfVorschlag(){if(!E||!EF||ST.erf.l)return[];var r=EF.verfuegbar(E,{parkstufe:zahl(O.parkstufe,0),bauhuette:zahl(O.huettenstufe,1),ruhm:zahl(O.ruhm,0),fertig:ST.erf.f}),e=null;
 for(var i=0;i<r.frei.length&&!e;i++){var k='erf-'+r.frei[i];if(!ST.ab[k])e=erfE(r.frei[i])}
 if(!e)return[];var p=e.probelauf||{};
 return[{id:'erf-'+e.id,art:'erfindung',name:t('pt.erf.name',{n:e.name}),grund:e.wirkung+' '+t('pt.erf.dauer',{d:p.tage|0}),kosten:p.kosten|0,knopf:'pt.erf.start',erf:e.id,zeigen:function(){probelauf(e)}}]}
// N12f2c2b: Der Probelauf kostet Gold. „Start trial run“ schickt den Weltkern-Befehl bmProbe {id, kosten} (gladiatoren.js); erst die Meldung ok startet ihn
// (spiel.js reicht sie mit probeMeld durch), zu wenig Gold = Spruch „pleite“. Kommt binnen 5 s keine Antwort, darf man erneut drücken. Ohne Befehlsweg (O.befehl fehlt) wie vorher.
var PW=null;
function probelauf(e){var p=e.probelauf||{};if(!O.befehl){probeStart(e);return}if(PW&&Date.now()-PW.t<5000)return;
 PW={id:e.id,t:Date.now()};O.befehl('bmProbe',{id:e.id,kosten:Math.max(0,p.kosten|0)});tisch(null,t('pt.erf.zahlt',{n:e.name,c:p.kosten|0}))}
function probeMeld(m){if(!m||!PW||m.id!==PW.id)return;PW=null;var e=erfE(m.id);if(!e)return;if(m.ok){probeStart(e);return}
 var sp=m.grund==='no_gold'?spruch('pleite',{cost:(m.kosten|0)+' gold'}):null;tisch(sp,t(m.grund==='no_gold'?'pt.erf.pleite':'pt.erf.nein',{n:e.name,c:m.kosten|0}));sage(sp)}
function probeStart(e){var p=e.probelauf||{};ST.erf.l={id:e.id,bis:heute()+Math.max(1,p.tage|0)};var sp=spruch('probelauf',{invention:e.name},{stimme:'inventor'});
 tisch(sp,t('pt.erf.laeuft',{n:e.name,d:ST.erf.l.bis})+(p.satz?' '+p.satz:''));sage(sp);if(O.festNeu)O.festNeu()}
// Vorschläge: echte aus spiel.js (quelle) und die nächste Erfindung. Später/Abgelehnt herausfiltern.
function liste(){if(O&&O.ruht)return[];var L=[];if(QUELLE){try{L=(QUELLE()||[]).slice()}catch(e){console.warn('Plan Table:',e);L=[]}}
 L=L.concat(erfVorschlag());var h=heute();return L.filter(function(v){return v&&!ST.ab[v.id]&&!(ST.sp[v.id]!=null&&h<ST.sp[v.id])})}
function wartet(){return liste().length}
// ── Bilder: Figur (Kartenblatt, Standbild, Reihe 0) und Zeichen als kleine AT3-64-Objekte; Zeichen aus wenigen Bildpunkten ──
function nah(farben,hex){var r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16),best=0,bd=1e9;
 farben.forEach(function(f,i){var q=Array.isArray(f)?f:[parseInt(String(f).slice(1,3),16),parseInt(String(f).slice(3,5),16),parseInt(String(f).slice(5,7),16)],d=(q[0]-r)*(q[0]-r)+(q[1]-g)*(q[1]-g)+(q[2]-b)*(q[2]-b);if(d<bd){bd=d;best=i}});return best}
function zeichenBild(){var S=O.S,F=S.PALETTEN[S.PALETTE].farben,Zc=S.ZEICHEN||'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+*',
  c={'#':Zc[nah(F,'#3a2a1a')],'p':Zc[nah(F,'#e8d6a8')],'s':Zc[nah(F,'#b89a62')],'r':Zc[nah(F,'#a0302a')],'h':Zc[nah(F,'#6f5a3c')]};
 var M=['.#########.','#ppppppppp#','#pppprpppp#','#pppprpppp#','#pppprpppp#','#pppprpppp#','#ppppppppp#','#pppprpppp#','#sssssssss#','.#########.','.....h.....','.....h.....','.....h.....'];
 var z=M.map(function(r){return r.replace(/[#psrh]/g,function(k){return c[k]})});return{w:11,h:13,ax:5,ay:13+D.zeichen.ueber_dach,z:z}}
function objekt(id,bild,name){O.objekte[id]={format:'at3-objekt',id:id,typ:0,kat:'fest',name:name,status:'uebernommen',bild:bild};if(id==='baumeister-figur')O.objekte[id].fp={nah:{von:0}};      // N12f2c2b: Figur auch in First Person (Kartenblatt als Ansicht)
 if(O.karte&&O.karte.festNeu)O.karte.festNeu(id)}
function figurZeichnen(){if(FIG)return;FIG=true;var S=O.S,g=B.gladiator(BD,BT);
 O.kampf().then(function(KA){return KA.kfiguren({gs:[{pid:0,g:g}],palette:S.PALETTE},'',O.V)}).then(function(r){var b=r&&r.blaetter&&r.blaetter[0];if(!b)return;
  var st=(r.posen||[]).filter(function(p){return p.id==='stehen'})[0],fr=st?st.ab:8,Zc=S.ZEICHEN||'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+*',z=[];
  for(var y=0;y<r.fh;y++){var s='';for(var x=0;x<r.fw;x++){var n=b.p64[y*b.w+fr*r.fw+x];s+=n===255||n==null?'.':Zc[n]}z.push(s)}
  objekt('baumeister-figur',{w:r.fw,h:r.fh,ax:r.ax,ay:r.ay,z:z},B.name(BD,BT))}).catch(function(e){FIG=false;console.warn('Baumeister:',e)})}
// ── feste Objekte für die Karte (spiel.js hängt sie an die Liste aus Marktstand, Arena, Medicus) ──
function fest(bh){if(!D||!bh)return[];var x=bh[0],y=bh[1],L=[{art:'drafting-shed',x:x+2,y:y+2,anl:1},{art:'baumeister-figur',x:x+D.figur_feld[0],y:y+D.figur_feld[1]}];
 if(wartet())L.push({art:'bm-zeichen',x:x+2,y:y+2});if(!FIG)figurZeichnen();if(!ZEICHEN_OK){ZEICHEN_OK=true;objekt('bm-zeichen',zeichenBild(),t('pt.zeichen'))}return L}
// ── Plantisch ──
function zeile(sp){return sp?'<p class="karte"><b>'+esc(sp.wer)+':</b> '+esc(sp.text)+'</p>':''}
function sage(sp){if(sp&&O.sprich)O.sprich(sp.text)}
function spruch(anlass,werte,opt){var sp=B.spruch(Z,BD,BT,anlass,werte,opt||{});O.speichern();return sp}
// Für die Geistervorschau und den Bau (spiel.js): Spruch zu einem Anlass, gesprochen; null, wenn der Anlass gerade nichts sagt
function sag(anlass,werte,opt){if(!Z)return null;var sp=spruch(anlass,werte,opt);sage(sp);return sp}
// Begrüßung beim Öffnen: fertiger Probelauf > Baustelle > Vorschlag > Leerlauf („warten“, höchstens alle 45 s) > Gruß
function begruessung(L){var e=erfPruefen();if(e)return{sp:spruch('probelauf',{invention:e.name},{stimme:'builder'}),msg:t('pt.erf.fertig',{n:e.name})};
 var bs=O.baustelle&&O.baustelle();if(bs)return{sp:spruch('baustelle',{building:bs})};var v=L[0];
 if(v)return{sp:v.art==='erfindung'?spruch('erfindung',{invention:erfE(v.erf).name}):spruch('vorschlag',{building:v.name,cost:v.kosten?v.kosten+' gold':t('pt.kosten.offen')})};
 return{sp:spruch('warten',null,{zeit:Math.floor((Date.now()-T0)/1000)})||spruch('gruss')}}
function ruheKarte(){var el=O.el,sp={wer:B.name(BD,BT),text:t('pt.ruht')};
 el.innerHTML='<b>'+esc(sp.wer)+'</b><br><span class="leise">'+esc(t('pt.ruht.titel'))+'</span>'+zeile(sp)+parkHtml()+'<button class="knopf klein" id="ptZu">'+esc(t('pt.zu'))+'</button>';
 el.querySelector('#ptZu').onclick=function(){O.angetippt(null);el.textContent=''};sage(sp)}
function oeffnen(nochmal){var el=O.el;if(lauf){clearTimeout(lauf);lauf=null}O.angetippt('plantisch');if(O.ruht){ruheKarte();return}
 var V=B.vorstellung(Z,BD,BT,nochmal);if(V){O.speichern();var i=0,box;el.innerHTML='<b>'+esc(B.name(BD,BT))+'</b><br><span class="leise">'+esc(B.titel(BD,BT))+'</span><div id="ptIntro"></div><button class="knopf klein" id="ptWeiter">'+esc(t('pt.weiter'))+'</button>';
  box=el.querySelector('#ptIntro');el.querySelector('#ptWeiter').onclick=function(){if(lauf)clearTimeout(lauf);lauf=null;tisch(null)};
  (function weiter(){if(i>=V.length){lauf=setTimeout(function(){lauf=null;tisch(null)},D.vorstellung_ms);return}var v=V[i++];box.insertAdjacentHTML('beforeend','<p class="'+(v.wer==='narrator'?'leise':'karte')+'"><b>'+esc(v.label)+':</b> '+esc(v.text)+'</p>');
   if(O.sprich)O.sprich(v.text);lauf=setTimeout(weiter,D.vorstellung_ms)})();return}
 var g=begruessung(liste());tisch(g.sp,g.msg);sage(g.sp);if(g.msg&&O.festNeu)O.festNeu()}
function erfHtml(){if(!E)return'';var l=ST.erf.l,h='';
 if(l){var e=erfE(l.id);h+='<p class="leise">'+esc(t('pt.erf.laeuft',{n:e?e.name:l.id,d:l.bis}))+'</p>'}
 if(ST.erf.f.length)h+='<p class="leise">'+esc(t('pt.erf.liste',{n:ST.erf.f.map(function(id){var e=erfE(id);return e?e.name:id}).join(', ')}))+'</p>';
 if(!h)h='<p class="leise">'+esc(t(zahl(O.parkstufe,0)<1?'pt.erf.spaeter':'pt.erf.keine'))+'</p>';
 return'<p><b>'+esc(t('pt.erf'))+'</b></p>'+h}
// SB1a: Parkbetrieb (parkbetrieb.js über die Arena-Meldung pb.betrieb): Gäste und Einnahmen heute und gestern, Preise; erst wenn es Gäste gibt oder die Stufe fertig ist
function parkHtml(){var g=O.glad&&O.glad(),b=g&&g.arena&&g.arena.pb&&g.arena.pb.betrieb;if(!b&&zahl(O.parkstufe,0)<1)return'';var h='<p><b>'+esc(t('pt.park'))+'</b></p>';
 if(!b||!b.offen)return h+'<p class="leise">'+esc(t('pt.park.zu'))+'</p>';var H=b.heute,P=b.preise;
 h+='<p class="leise">'+esc(t('pt.park.heute',{g:H.gaeste,gold:H.gold,e:H.eintritt*P.eintritt,a:H.attr*P.attr,f:H.essen*P.essen,d:H.trinken*P.trinken,da:b.da,q:b.schlange}))+'</p>';
 if(b.gestern)h+='<p class="leise">'+esc(t('pt.park.gestern',{g:b.gestern.gaeste,gold:b.gestern.gold}))+'</p>';
 return h+'<p class="leise">'+esc(t('pt.park.preise',{e:P.eintritt,a:P.attr,f:P.essen,d:P.trinken,l:P.latrine}))+'</p>'}
function tisch(sp,meldung){var el=O.el,L=liste(),h='<b>'+esc(t('pt.titel'))+'</b><br><span class="leise">'+esc(B.name(BD,BT)+', '+B.titel(BD,BT))+'</span>'+zeile(sp);
 if(meldung)h+='<p class="leise">'+esc(meldung)+'</p>';
 h+='<p><b>'+esc(t('pt.vorschlaege'))+'</b></p>';if(!L.length)h+='<p class="leise">'+esc(t('pt.keine'))+'</p>';
 L.forEach(function(v,i){h+='<p class="karte"><b>'+esc(v.name)+'</b><br>'+esc(v.grund)+'<br><span class="leise">'+esc(v.kosten?t(v.art==='erfindung'?'pt.erf.kosten':'pt.kosten',{c:v.kosten}):t('pt.kosten0'))+'</span>'+
  '<br><button class="knopf klein" data-pt="zeigen" data-i="'+i+'">'+esc(t(v.knopf||'pt.zeigen'))+'</button> <button class="knopf klein" data-pt="spaeter" data-i="'+i+'">'+esc(t('pt.spaeter'))+'</button> <button class="knopf klein" data-pt="ablehnen" data-i="'+i+'">'+esc(t('pt.ablehnen'))+'</button></p>'});
 h+=parkHtml();h+=erfHtml();if(BR&&BRZ){h+=BR.html(BRZ,BRD,zahl(O.ruhm,0),esc);if(BRZ.u){BRZ.u=0;if(O.briefZeile)O.briefZeile('')}}      // B5
 h+='<p><b>'+esc(t('pt.master'))+'</b></p>';var m=null;if(MASTER){try{m=MASTER()}catch(e){console.warn('Plan Table:',e)}}
 h+=m!=null?String(m):'<p class="leise">'+D.stufen.map(function(k){return esc(t(k))}).join('<br>')+'</p>';
 h+='<button class="knopf klein" id="ptNochmal">'+esc(t('pt.nochmal'))+'</button> <button class="knopf klein" id="ptZu">'+esc(t('pt.zu'))+'</button>';
 el.innerHTML=h;el.querySelector('#ptNochmal').onclick=function(){oeffnen(true)};el.querySelector('#ptZu').onclick=function(){O.angetippt(null);el.textContent=''};
 Array.prototype.forEach.call(el.querySelectorAll('[data-pt]'),function(b){b.onclick=function(){aktion(b.getAttribute('data-pt'),L[+b.getAttribute('data-i')])}})}
function aktion(a,v){if(!v)return;var sp=null,msg='';
 if(a==='zeigen'){if(typeof v.zeigen==='function')v.zeigen();return}
 else if(a==='spaeter'){ST.sp[v.id]=heute()+D.spaeter_tage;sp=spruch('spaeter');msg=t('pt.spaeter.ok')}
 else if(a==='ablehnen'){ST.ab[v.id]=1;if(typeof v.ablehnen==='function')v.ablehnen();      // N12fb: Vorschlag aus dem Parkbericht weg
 sp=spruch('abgelehnt');msg=t('pt.abgelehnt.ok')}
 O.speichern();tisch(sp,msg);sage(sp);if(O.festNeu)O.festNeu()}
// Spielstand (über spiel.js in den Spielstand): Baumeister-Zustand, Später, Abgelehnt, Erfindungen
function stand(){return Z?{br:BR&&BRZ?BR.stand(BRZ):undefined,bm:B.stand(Z),sp:Object.assign({},ST.sp),ab:Object.assign({},ST.ab),erf:{l:ST.erf.l?{id:ST.erf.l.id,bis:ST.erf.l.bis}:null,f:ST.erf.f.slice()}}:null}
function erfAus(e){var o={l:null,f:[]},ok=function(id){return typeof id==='string'&&/^[a-z0-9-]{1,60}$/.test(id)};if(!e||typeof e!=='object')return o;
 if(Array.isArray(e.f))e.f.forEach(function(id){if(ok(id)&&o.f.indexOf(id)<0)o.f.push(id)});
 if(e.l&&ok(e.l.id)&&typeof e.l.bis==='number'&&isFinite(e.l.bis))o.l={id:e.l.id,bis:e.l.bis|0};return o}
function laden(o){O=o;return Promise.all([o.skript('baumeister.js','AT3BAUMEISTER'),o.json('daten/baumeister.json'),o.json('sprache/baumeister-en.json'),o.json('daten/plantisch.json'),o.json('sprache/plantisch-en.json'),
  o.skript('erfindungen.js','AT3ERFINDUNGEN').then(function(){return o.json('daten/erfindungen.json')}).catch(function(e){console.warn('Inventions:',e);return null}),
  B5_AUS?null:o.skript('briefe.js','AT3BRIEFE').then(function(){return o.json('daten/briefe.json')}).catch(function(e){console.warn('Letters:',e);return null})])
 .then(function(x){B=root.AT3BAUMEISTER;BD=x[1];BT=x[2];D=x[3];T=x[4];E=x[5];EF=E?root.AT3ERFINDUNGEN||null:null;if(!EF)E=null;var s=o.stand||{};Z=B.ausStand(s.bm,o.seed>>>0);Z.warten=-1e9;
  ST={sp:s.sp&&typeof s.sp==='object'?Object.assign({},s.sp):{},ab:s.ab&&typeof s.ab==='object'?Object.assign({},s.ab):{},erf:erfAus(s.erf)};
  BRD=x[6]||null;BR=BRD?root.AT3BRIEFE||null:null;BRZ=BR?BR.ausStand(s.br,BRD):null;huette();return API})}
// B5: Briefe bei Neuem prüfen (spiel.js höchstens alle 3 s): Rang nach Ruhm, neue Vorschläge (ungefiltert durch Später, Abgelehnt ist schon bekannt). Gibt die Briefzeile zurück.
function briefe(){if(O&&O.ruht||!BR||!BRZ||!Z)return'';var L=[];try{L=(QUELLE?QUELLE()||[]:[]).concat(erfVorschlag())}catch(e){console.warn('Letters:',e)}
 var n=BR.pruefen(BRZ,{ruhm:zahl(O.ruhm,0),liste:L,tag:heute()},BRD,E);if(n.length)O.speichern();return BR.zeile(BRZ,BRD)}
// Bild der Hütte: kam es beim Laden der Kartei nicht an (z. B. zu viele Dateien auf einmal), einzeln nachholen; nur übernommen und geprüft (ladbar)
function huette(){if(O.objekte['drafting-shed']||!O.ladbar)return;O.json('kartei/obj/drafting-shed.json').then(function(o){var f=O.ladbar(o);if(f.length){console.warn('Drafting Shed:',f);return}
 if(!O.objekte['drafting-shed']){O.objekte['drafting-shed']=o;if(O.karte&&O.karte.festNeu)O.karte.festNeu('drafting-shed')}}).catch(function(e){console.warn('Drafting Shed:',e)})}
var API={ARTEN:ARTEN,laden:laden,fest:fest,oeffnen:function(){oeffnen(false)},stand:stand,wartet:wartet,liste:liste,sag:sag,
 probeMeld:probeMeld,briefe:briefe,      // B5
 rang:function(){return BR&&BRD?BR.rang(zahl(O.ruhm,0),BRD):null},      // N12f2c2b: Meldung des Weltkerns zum Probelauf
 erfunden:function(){return ST.erf.f.slice()},probe:function(){return ST.erf.l?{id:ST.erf.l.id,bis:ST.erf.l.bis}:null},      // N12fb: erfundene Gebäude als Bauvorschlag
 quelle:function(fn){QUELLE=typeof fn==='function'?fn:null;if(O&&O.festNeu)O.festNeu()},      // spiel.js: Komplettbau und Masterplan-Stufen
 masterplan:function(fn){MASTER=typeof fn==='function'?fn:null}};      // N12d2c1: Masterplan-Ansicht
root.AT3PLANTISCH=API;
})(typeof window!=='undefined'?window:globalThis);
