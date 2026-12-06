// WAS DIE DATEI TUT: Übrige Handlungen „Deal with it“ von Arena Theory 3.0, Teil N10d4 = N15e4b: einzelne Personen anfixen (Daten in daten/handlungen-n10d4.json).
// Meldet sich bei handlungen.js an (AT3HANDLUNG.erweitere wie N10d1–N10d3); verbinden(H, X) hängt die Daten an und schaltet „anfixen“ ein.
// Wege = Ware der ersten Gratisprobe (Opium, Hashish, Henbane, Mandrake). Folgen: Sucht fest an der Person (p.sucht, Profil aus N15e5, Lieferant = Spieler),
// Beziehung „geheimnis“ vom Spieler zur Person (Geheimnisart „sucht“) → erpressbar über N10d1 ohne Spitzel, Haltung +10 → eher anwerbbar (N10d1).
// Spielerschutz (E15): nur Erwachsene (ab 18), nie eigene Leute, anonym (kein Ereignis mit dem Spieler), niemand schlägt zurück, kein Gold für den Spieler.
// Spiel: Weltkern merkt Angefixte je Ort (dealwithit.js Befehl dwi, Feld su → z.dwi.o[k].su, alte Spielstände laden), stadtleute.js/an setzt daraus p.sucht;
// im Hauptkern hängen sich weltDazu/vorBefehl an dealwithit.js (haken(), vorhandene Haken bleiben, wie lupanarbuch.js).
// Kerne: reine Rechnung ohne Zufall und ohne Bildschirm, Kosten nur je Ziel. Notausschalter ?n15e4b=0 oder ?n10d4=0 (meldet sich nicht an, Menü zeigt „kommt“).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&](n15e4b|n10d4)=0/.test(root.location.search||''));
var HD=root.AT3HANDLUNG||(typeof require==='function'?require('./handlungen.js'):null);
var PO=root.AT3POLITIK||(typeof require==='function'?require('./politik.js'):null);
function liste(x){return Array.isArray(x)?x:[]}
function ids(L){var m={};liste(L).forEach(function(x){if(x&&x.id!=null)m[x.id]=x});return m}
function X(H){return H&&H.n10d4||null}
function fuell(t,w){return String(t||'').replace(/\{(\w+)\}/g,function(m,k){return w[k]!=null?w[k]:m})}   // {name} {preis} {dauer} füllt handlungen.js
function rangVon(K,W,ctx,pid){var r=0;if(!PO||!K)return 0;liste(W.aemter).forEach(function(a){if(a.inhaber===pid)r=Math.max(r,PO.rang(K,ctx,{amt:a}))});return r}
function wege(H){return liste((X(H)||{}).wege)}
function weg(H,id){return ids(wege(H))[id]||null}
function wegCode(H,c){return wege(H).filter(function(w){return w.code===(c|0)})[0]||null}
function alter(p){return p.alter!=null?p.alter|0:p.p&&p.p.alter!=null?p.p.alter|0:null}
// vom Spieler angefixt (Editor: p.sucht aus der Folge; Spiel: p.sucht aus dem Weltkern über q.p)
function sucht(p){var s=p&&(p.sucht||p.p&&p.p.sucht);return s&&s.lieferant==='spieler'?s:null}

// ---------- Anfixen (Person)
var ANF={
 preis:function(H,K,W,ctx,auf,r){var w=weg(H,auf.art);if(w)return w.preis|0;var m=0;wege(H).forEach(function(x){if(!m||(x.preis|0)<m)m=x.preis|0});return m},
 grund:function(H,K,W,ctx,auf,r){var A=(X(H)||{}).anfixen;if(!A)return'kommt';var p=r.obj,a=alter(p);
  if(a!=null&&a<(A.alterMin|0))return'zujung';if(rangVon(K,W,ctx,p.id)>(A.rangMax|0))return'arzt';if(sucht(p))return'haengt';
  if(!auf.art)return'';return weg(H,auf.art)?'':'ware'},
 ausfuehrbar:function(H,auf){return weg(H,auf.art)?'':'ware'},
 folgen:function(H,K,W,ctx,auf,r){var A=X(H).anfixen,w=weg(H,auf.art),p=r.obj;if(!w)return[];
  return[{art:'sucht',ziel:p.id,code:w.code|0,ware:w.id,name:w.en,staerke:w.staerke|0},
   {art:'beziehung',ziel:p.id,von:'spieler',zu:p.id,bez:'geheimnis',wert:A.beziehungWert|0,bis:0,tx:'dwi.f.hooked'},
   {art:'haltung',ziel:p.id,wert:A.haltung|0}]},
 vorschauSatz:function(H,K,W,ctx,auf,r){var A=X(H).anfixen,w=weg(H,auf.art);return{dauer:A.dauer,text:A.en+(w?fuell(A.en_folgen,{ware:w.en.toLowerCase()}):'')}},
 ereignis:function(){return null}};   // anonym: kein Ereignis mit dem Spieler (E15)

// eigene Folgenart „sucht“ (Anschluss in handlungen.js anwenden): Sucht fest an der Person, Geheimnis „sucht“
function anwendenFolge(X1,f,tag){if(f.art!=='sucht')return false;var p=ids(X1.personen)[f.ziel];if(!p||p.spieler)return false;
 p.sucht={v:-1,code:f.code|0,ware:f.ware,name:f.name,staerke:f.staerke|0,tag:tag|0,tageHer:0,entzug:false,lieferant:'spieler'};p.geheimnis='sucht';return true}

// ---------- Prüfung, Prüfwelt, Prüffall
function pruefen(H,K,ctx,f,Hw){var D=X(H);if(!D)return;var HA=ids(H.handlungen),A=D.anfixen||{};
 function text(id,t){if(!t){f('text',id,'englischer Text fehlt');return}if(PO&&ctx&&ctx.verboten){var v=PO.verboten(ctx.verboten,t);if(v.length)f('verboten',id,'verbotenes Wort: '+v.join(', '))}}
 if(D.format!==1)f('format','n10d4','Format 1 erwartet');if(!HA.anfixen)f('abdeckung','handlung:anfixen','Handlung fehlt in handlungen.json');
 else if(liste(HA.anfixen.ziele).join()!=='person')f('abdeckung','anfixen','nur Personen sind anfixbar');
 if(!(A.alterMin>=18))f('wert','anfixen:alterMin','nur Erwachsene (ab 18)');if(!(A.rangMax>=0&&A.rangMax<=100))f('wert','anfixen:rangMax','0–100');
 if(!(A.dauer>0))f('wert','anfixen:dauer','muss größer 0 sein');if((A.haltung|0)<0)f('wert','anfixen:haltung','Anfixen soll keinen Groll erzeugen (Haltung ≥ 0)');
 if(!(A.beziehungWert>0&&A.beziehungWert<=100))f('wert','anfixen:beziehungWert','1–100');
 text('anfixen:en',A.en);text('anfixen:en_folgen',A.en_folgen);text('anfixen:frage',A.frage);
 var s={},c={};wege(H).forEach(function(w){var id='ware:'+w.id;if(s[w.id])f('id',id,'Kennung doppelt');s[w.id]=1;if(!(w.code>=1&&w.code<=15)||c[w.code])f('wert',id,'Code 1–15, einmalig');c[w.code]=1;
  if(!(w.preis>0))f('wert',id+':preis','muss größer 0 sein');if(!(w.staerke>=1&&w.staerke<=100))f('wert',id+':staerke','1–100');if(!w.de)f('text',id,'deutsche Bezeichnung fehlt');text(id,w.en);text(id+':kurz',w.en_kurz)});
 if(!wege(H).length)f('liste','anfixen:wege','keine Ware');
 var G=D.geheimnis||{};if(G.id!=='sucht'||!G.de)f('text','geheimnis:sucht','Geheimnisart „sucht“ fehlt');text('geheimnis:sucht',G.en);
 Hw.push({art:'vorschlag',id:'anfixen',text:'Preise je Ware und Suchtstärke sind Vorschläge (Regel 11)'});
 liste((D.beispiel||{}).auftraege).forEach(function(a){if(a.art&&!weg(H,a.art))f('verweis','beispiel:'+a.id,'unbekannte Ware '+a.art)})}
function welt(H,W){var D=X(H);if(!D||!D.beispiel)return;var P=ids(W.personen);
 liste(D.beispiel.personen).forEach(function(o){if(!P[o.id])W.personen.push(JSON.parse(JSON.stringify(o)))})}
function auftraege(H){var D=X(H);return D&&D.beispiel?liste(D.beispiel.auftraege):[]}

// verbinden: Daten anhängen, Anfixen einschalten, Geheimnisart „sucht“ bei N10d1 (Erpressen) bekannt machen
var GE={zujung:'Not a child.',arzt:'Too well looked after.',haengt:'Already hooked.',ware:'Choose what goes into the sample.'};
function verbinden(H,D){if(!H||!D)return H;H.n10d4=D;if(AUS)return H;var HA=ids(H.handlungen);
 liste(D.aktiv).forEach(function(a){var h=HA[a.id];if(h){h.aktiv=true;h.schritt=a.schritt}});Object.keys(D.gruendeEn||{}).forEach(function(k){GE[k]=D.gruendeEn[k]});
 var G=H.n10d&&H.n10d.geheimnis;if(G&&D.geheimnis&&!liste(G.arten).some(function(a){return a.id===D.geheimnis.id})){G.arten=liste(G.arten).concat([JSON.parse(JSON.stringify(D.geheimnis))])}
 return H}
function anmelden(){var reg=HD&&HD.erweitere;if(AUS||!reg)return false;var e={};Object.keys(ANF).forEach(function(k){e[k]=ANF[k]});
 e.grundEn=GE;e.anwendenFolge=anwendenFolge;e.pruefen=pruefen;e.welt=welt;e.auftraege=auftraege;e.wege=wege;e.frage=function(H){return ((X(H)||{}).anfixen||{}).frage||''};
 reg('anfixen',e);return true}
anmelden();

// ---------- Spiel (Hauptkern): Haken an dealwithit.js. weltDazu: Angefixte aus dem Weltkern (q.p.sucht) bekommen in der kleinen Welt Sucht, Geheimnis „sucht“
// und die Beziehung „geheimnis“ vom Spieler. vorBefehl: neue Sucht aus den Folgen als Feld su [Nummer, Code, Stärke] in den Befehl dwi.
var SP={W:null,V:null};
function weltDazu(W,Dw,v){if(SP.W&&SP.W!==weltDazu)SP.W(W,Dw,v);if(AUS||!W)return W;var A=X(root.AT3DWI&&root.AT3DWI._ui&&root.AT3DWI._ui.H),bw=A&&A.anfixen?A.anfixen.beziehungWert|0:60;
 liste(W.personen).forEach(function(q){var s=q.p&&sucht(q.p);if(!s)return;q.sucht=s;q.geheimnis='sucht';
  if(!liste(W.beziehungen).some(function(b){return b.von==='spieler'&&b.zu===q.id&&b.art==='geheimnis'}))W.beziehungen.push({von:'spieler',zu:q.id,art:'geheimnis',wert:bw,bis:0})});return W}
function suFeld(R,W){var P=ids(W.personen),L=[];liste(R&&R.folgen).forEach(function(f){var p=P[f.ziel];if(f.art==='sucht'&&p&&p.nr!=null&&L.length<4)L.push([p.nr|0,f.code|0,Math.max(1,Math.min(100,f.staerke|0))])});return L}
function vorBefehl(v,R,W,auf,w){if(SP.V&&SP.V!==vorBefehl)SP.V(v,R,W,auf,w);if(AUS||!R||!R.ok||!auf||auf.handlung!=='anfixen')return;var L=suFeld(R,W);if(L.length)w.su=L}
function haken(DW){DW=DW||root.AT3DWI;if(AUS||!DW)return false;if(DW.weltDazu!==weltDazu){SP.W=DW.weltDazu||null;DW.weltDazu=weltDazu}if(DW.vorBefehl!==vorBefehl){SP.V=DW.vorBefehl||null;DW.vorBefehl=vorBefehl}return true}

var N={AUS:AUS,verbinden:verbinden,anmelden:anmelden,wege:wege,weg:weg,wegCode:wegCode,sucht:sucht,anwendenFolge:anwendenFolge,weltDazu:weltDazu,vorBefehl:vorBefehl,suFeld:suFeld,haken:haken,ANF:ANF,_sp:SP};
if(typeof module!=='undefined'&&module.exports)module.exports=N;else root.AT3HANDLUNG_N10D4=N;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
