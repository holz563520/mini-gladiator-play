// WAS DIE DATEI TUT: Sabotage-Folgen im Spiel (AT3 Schritt N10d2b2, baut auf N10d2a handlungen-n10d2.js und N10d2b1 auf): Stillstand und weniger Angebot im
// Marktkern nach Sabotage an Gebäude, Ort und Außenposten; Sabotage und Überfall an Außenposten (Deal with an outpost); Hehlergold beim Überfall am Außenposten.
// Hauptkern, hängt sich an dealwithit.js (Haken weltDazu, vorBefehl) und angriffziel.js (POSTEN) an, ohne deren Ablauf zu ändern:
//  - weltDazu: Stillstand aus dem Protokoll des Orts (Deal with it, Weltkern: Sabotage mit ok, Tag + Stillstandstage aus handlungen-n10d2.json), damit dasselbe Ziel
//    so lange „still smouldering“ zeigt; Ware der Gebäude (erste Ware ihrer Rezepte), Gebäudeart und Vorrat der Außenposten (vorratTage × Ertrag eines Gebäudes),
//    Preise je Ware (Grundpreis, gestaucht auf hehlerMax wie N10d2b1). Damit schalten W.stillstand und W.markt die Folgen aus handlungen-n10d2.js ein.
//  - vorBefehl: Hehlergold bt in den Befehl dwi (Überfall am Außenposten), danach die Marktfolgen an den Marktkern (Nachricht sabotage, marktkern.js):
//    Gebäude −40 % der Ware, Ort −25 % Essen, Außenposten ein Gebäude weniger (postenAnteil), Überfall: Vorrat des Postens weg.
// Ohne Marktkern (?n15a=0) wirken Gold, Schuld, Ortsbilanz und Stillstand wie gewohnt, nur der Markt bleibt unverändert. Spielerschutz (E15) wie N10d2a.
// MV9 (MARKT_FAHRPLAN.md): lädt im Hauptkern beutezug.js nach; der Vorrat eines Außenpostens ist um das kleiner, was eigene Karren dort geholt haben (AT3BEUTEZUG.abzug, wächst in vorratTage nach).
// Kosten: nur je Antippen und Ausführen (Protokoll höchstens 10 Einträge, eine Handvoll Rezepte), nichts je Tick. Notausschalter ?n10d2b2=0 (auch ?n10d2b=0, ?n10d2=0).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&](n10d2b2|n10d2b|n10d2)=0/.test(root.location.search||''));
var D=null,L=null,REZ={},PREIS={},TAGSEK=600,WG={},SEND=null;
function liste(x){return Array.isArray(x)?x:[]}
function laden(json){if(L)return L;return L=Promise.all([json('daten/sabotagefolgen.json'),json('daten/rezepte.json'),json('daten/waren.json')]).then(function(d){daten(d[0],d[1],d[2]);anmelden();return beutezugLaden().then(function(){return D})},function(x){L=null;throw x})}
// MV9: Beute mit dem eigenen Karren (beutezug.js) im Hauptkern, gleiche Fassung wie diese Datei; ?mv9=0 lädt nichts
function beutezugLaden(){var d=root.document;if(!d||root.AT3BEUTEZUG||/[?&]mv9?=0\b/.test(root.location&&root.location.search||''))return Promise.resolve();var e=null;
 Array.prototype.forEach.call(d.getElementsByTagName('script'),function(x){if(/sabotagefolgen\.js/.test(x.src||''))e=x});if(!e)return Promise.resolve();
 return new Promise(function(ok){var s=d.createElement('script');s.src=e.src.replace('sabotagefolgen.js','beutezug.js');s.onload=s.onerror=function(){ok()};root.setTimeout(ok,8000);d.head.appendChild(s)})}      // wartet, damit der Knopf schon in der ersten Vorschau steht
function bzAb(L,v,id){var B=root.AT3BEUTEZUG;return B&&B.abzug&&v?B.abzug(L,v.k|0,'aussenposten',id,(D&&D.vorratTage)|0):L}
function daten(sf,rez,war){D=sf;REZ={};PREIS={};WG={};TAGSEK=rez.tag_sek||600;liste(rez.rezepte).forEach(function(r){(REZ[r.geb]||(REZ[r.geb]=[])).push(r)});
 liste(war.waren).forEach(function(w){PREIS[w.id]=w.preis||1;WG[w.id]=1});return D}
// Waren eines Gebäudes je Spieltag (wie markt.js gebAus)
function gebAus(typ){var R={};liste(REZ[typ]).forEach(function(r){var t=TAGSEK/(r.sek||TAGSEK);liste(r.aus).forEach(function(a){if(WG[a.w])R[a.w]=(R[a.w]||0)+t*(a.n||1)})});return R}
function ersteWare(typ){var R=gebAus(typ),k=Object.keys(R);return k.length?k[0]:''}
function H(){return root.AT3DWI&&root.AT3DWI._ui.H}
function SAB(){var h=H();return h&&h.n10d2&&h.n10d2.sabotage||null}
function UEB(){var h=H();return h&&h.n10d2&&h.n10d2.ueberfall||null}
function vorrat(typ){var R=gebAus(typ),t=(D&&D.vorratTage)|0;return Object.keys(R).map(function(w){return{ware:w,menge:Math.max(1,Math.round(R[w]*t))}}).filter(function(l){return t>0})}
// Stillstand aus dem Protokoll: Sabotage mit ok, bis Tag + Stillstandstage der Zielart
function stillstand(Dw,tag){var S=SAB(),R=[];if(!S||!Dw)return R;liste(Dw.log).forEach(function(e){if(e.h!=='sabotage'||!e.ok)return;var art=String(e.ziel||'').split(':')[0],c=S[art];
 if(!c||!(c.stillstand>0))return;var bis=(e.tag|0)+(c.stillstand|0);if(bis>tag)R.push({ziel:e.ziel,bis:bis})});return R}
// Nach einem Überfall ist das Lager des Postens leer, bis es nachgefüllt ist (vorratTage)
function geplundert(Dw,tag){var R={},t=(D&&D.vorratTage)|0;liste(Dw&&Dw.log).forEach(function(e){if(e.h==='ueberfall'&&e.ok&&(e.tag|0)+t>tag)R[e.ziel]=1});return R}
// Haken in dealwithit.js welt: W ist die kleine Welt, Dw der Stand von Deal with it des Orts, v die Anzeige
function weltDazu(W,Dw,v){if(AUS||!D)return W;W.stillstand=stillstand(Dw,W.tag|0);W.markt=[];
 var G=v&&v.ORT&&v.ORT.geb||[];liste(W.gebaeude).forEach(function(o){var i=/^b(\d+)$/.exec(o.id),g=i&&G[+i[1]];if(!g||o.ware)return;var w=ersteWare(g.id);o.typ=g.id;if(w)o.ware=w});
 var P={},wert=0,lad=[],leer=geplundert(Dw,W.tag|0);liste(W.aussenposten).forEach(function(o){if(!o.typ||o.vorrat)return;o.vorrat=leer['aussenposten:'+o.id]?[]:bzAb(vorrat(o.typ),v,o.id);o.vorrat.forEach(function(l){P[l.ware]=PREIS[l.ware]||1;wert+=l.menge*P[l.ware];lad.push(l)})});
 var U=UEB(),f=1;if(U&&wert>0&&D.hehlerMax>0){var roh=wert*(U.hehlerProzent|0)/100;if(roh>D.hehlerMax)f=D.hehlerMax/roh}   // Hehlergold gedeckelt (Vorschlag, wie N10d2b1)
 if(lad.length){W.preise=Object.assign({},W.preise||{});Object.keys(P).forEach(function(w){W.preise[w]=P[w]*f})}
 return W}
// Haken in dealwithit.js weiter: w = Befehl dwi (noch nicht geschickt), R = Ergebnis von handlungen.js ausfuehren
function vorBefehl(v,R,W,auf,w){if(AUS||!D||!R||!R.ok)return;var h=auf.handlung,z=auf.ziel||{},l=[],t0=W.tag|0;if(h!=='sabotage'&&h!=='ueberfall')return;
 var o=z.art==='aussenposten'?liste(W.aussenposten).filter(function(x){return x.id===z.id})[0]:null;
 if(h==='ueberfall'&&z.art==='aussenposten'){var bt=0;liste(R.folgen).forEach(function(f){if(f.art==='gold'&&f.beute)bt+=f.wert|0});if(bt>0)w.bt=Math.min(bt,D.hehlerMax>0?D.hehlerMax:bt);
  if(o)l.push({weg:liste(o.vorrat).map(function(x){return[x.ware,x.menge|0]})})}
 if(h==='sabotage'){liste(R.folgen).forEach(function(f){if(f.art!=='markt'||!f.anteil)return;var t=Math.max(1,(f.bis|0)-t0);if(f.ware)l.push({w:f.ware,a:f.anteil|0,t:t});else if(f.gruppe)l.push({g:f.gruppe,a:f.anteil|0,t:t})});
  var S=SAB(),c=S&&S.aussenposten;if(o&&o.typ&&c&&D.postenAnteil)l.push({geb:o.typ,a:D.postenAnteil|0,t:Math.max(1,c.stillstand|0||c.tage|0)})}
 var st={k:v.k|0,h:h,ziel:z.art+':'+z.id,l:l,bt:w.bt|0,erg:null};if(root.AT3SPIEL)root.AT3SPIEL.sabotage=st;
 if(l.length&&SEND)Promise.resolve(SEND(v.k|0,l)).then(function(x){st.erg=x&&x.sab||null},function(){})}
// Anmelden: Haken in dealwithit.js, Handlungen am Außenposten (angriffziel.js); verbinde({markt}) setzt spiel.js (KARTE.sabotage)
function anmelden(){if(AUS)return false;var DW=root.AT3DWI;if(DW){DW.weltDazu=weltDazu;DW.vorBefehl=vorBefehl}
 var Z=root.AT3ANGRIFFZIEL;if(Z&&Z.POSTEN)['sabotage','ueberfall'].forEach(function(x){if(Z.POSTEN.indexOf(x)<0)Z.POSTEN.push(x)});return !!DW}
function verbinde(o){if(o&&o.markt)SEND=o.markt;anmelden()}
var N={AUS:AUS,laden:laden,daten:daten,gebAus:gebAus,ersteWare:ersteWare,vorrat:vorrat,stillstand:stillstand,weltDazu:weltDazu,vorBefehl:vorBefehl,anmelden:anmelden,verbinde:verbinde,_D:function(){return D}};
if(typeof module!=='undefined'&&module.exports)module.exports=N;else root.AT3SABFOLGEN=N;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
