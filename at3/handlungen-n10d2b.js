// WAS DIE DATEI TUT: Überfall im Spiel (AT3 Schritt N10d2b1, baut auf N10d2a handlungen-n10d2.js auf): Karawane im Verkehr (N13d) antippen → „Deal with it“ → Überfall.
// Hauptkern: baut aus der Auskunft der Reise (verkehr.js info) und ihrer echten Ladung (Marktkern, N15b2a) eine kleine Welt für handlungen.js, zeigt Vorschau und „Do it“.
// Ausführen: zuerst der Marktkern (raub: Ladung dieser Fahrt weg, sie fehlt am Zielort im Vorrat, gespeichert mit dem Marktstand N15b2c2), dann der Weltkern (Befehl dwi:
// Preis ab, Hehlergold bt dazu, Handel des Heimatorts auf Zeit). Spielerschutz (E15): anonym, keine Toten, kein Ereignis mit dem Spieler. Zahlen Vorschläge (Regel 11).
// N10d2b2: Karawanenführer (der Reisende, echte Person seines Heimatorts) verliert Ruf (Befehl dwi per), wenn o.fuehrer ihn liefert.
// LB3 (LUDUSBAU_FAHRPLAN.md): mit Lagerhaus (lagerhaus.js) zwei Knöpfe, Haul it home (Ladung als Waren ins Lager, kein Hehlergold) oder Fence it (wie bisher).
// Kosten: nur beim Antippen einer Reise, nichts je Tick. Notausschalter ?n10d2b=0 (kein Knopf, nichts geladen); ohne ?n10d2=0-Freigabe bleibt der Überfall „kommt“.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&](n10d2b|n10d2)=0/.test(root.location.search||''));
var TAG=12000, D=null, L=null;
function T(k,w){var s=(D&&D.texte||{})[k];if(s==null){var U=root.AT3DWI&&root.AT3DWI._ui.T;s=U&&U[k]}if(s==null)return k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function plus(n){return (n>0?'+':n<0?'−':'±')+Math.abs(n)}
function laden(json){if(L)return L;return L=json('daten/handlungen-n10d2b.json').then(function(d){D=d;return d},function(x){L=null;throw x})}
function kid(a){return 'k'+(a.schl||[]).join('.')}                                   // Kennung der Karawane: Schlüssel der echten Reise
function wachen(a){var n=(D&&D.artNamen||[])[a.p|0];return ((D&&D.wachen)||{})[n]|0}
// kleine Welt für handlungen.js: eine Karawane (Heimatort, Ziel dieser Fahrt, Ladung in ganzen Mengen, Wachen), Preise = Wert am Ziel je Stück
// Hehlergold gedeckelt (hehlerMax, Vorschlag): die Preise werden so gestaucht, dass die Vorschau von handlungen-n10d2.js dieselbe Summe nennt
// N10d2b2: Karawanenführer = der Reisende selbst (echte Person seines Heimatorts, stadtleute.js Frage „ziel“), Ruf und Haltung aus Deal with it des Heimatorts
function fuehrer(F,heim){var p=F&&F.person,DW=root.AT3DWI,Hr=root.AT3HERRSCHER;if(!p||p.nr==null||!(p.nr>=0)||!DW)return null;var d=F.dwi||{},a=d.per&&d.per[p.nr];if(d.tot&&d.tot[p.nr]!=null)return null;
 var nm='';try{nm=Hr&&Hr.name?Hr.name(p):''}catch(x){nm=''}return{id:'p'+p.nr,nr:p.nr|0,name:nm||T('ue.fuehrer'),ort:heim,ruf:a?a[0]:DW.rufVon(p),haltung:a?a[1]:DW.halVon(p),vermoegen:p.gold|0,p:p}}
function welt(a,e,gold,wer,F){var tag=Math.floor((a.tick|0)/TAG),heim='o'+a.heim,P={},lad=[],wert=0,f=1,q=fuehrer(F,heim);
 (e&&e.waren||[]).forEach(function(w){wert+=w.wert||0});if(wert>0)f=beute(wert)/roh(wert)||0;
 (e&&e.waren||[]).forEach(function(w){var m=Math.max(1,Math.round(w.m));lad.push({ware:w.id,menge:m});P[w.id]=(w.wert||0)*f/m});
 return{tag:tag,seed:0,personen:q?[q]:[],aemter:[],beziehungen:[],gruppen:[],gebaeude:[],besitz:[],eingriffe:[],geruechte:[],ereignisse:[],protokoll:[],preise:P,
  orte:[{id:heim,name:a.heimName,einwohner:0,wohlstand:50,stimmung:50,handel:100}],
  karawanen:[{id:kid(a),name:wer||a.heimName,ort:heim,ziel:'o'+(e?e.nach:a.nach),ladung:lad,wachen:wachen(a),leiter:q?q.id:null}],spieler:{gold:gold|0}}}
// Befehl dwi für den Weltkern aus den Folgen (nur Handel des Heimatorts; Gold: Preis ab, Hehlergold dazu)
function befehl(a,R,bt,q,W0){var ein=[],per=[],P0={};R.folgen.forEach(function(f){if(f.art==='ortsbilanz'&&f.ziel==='o'+a.heim)ein.push([f.feld,f.wert|0,f.bis|0])});
 ((W0&&W0.personen)||[]).forEach(function(p){P0[p.id]=p});((R.welt&&R.welt.personen)||[]).forEach(function(p){var x=P0[p.id];if(x&&p.nr>=0&&(x.ruf!==p.ruf||x.haltung!==p.haltung))per.push([p.nr|0,p.ruf|0,p.haltung|0])});   // N10d2b2: Ruf des Karawanenführers
 return{k:a.heim|0,h:'ueberfall',a:'',q:q,ziel:{art:'karawane',id:kid(a).slice(0,60)},preis:R.preis|0,per:per,gef:[],ein:ein.slice(0,8),ger:[],bez:[],kon:[],bt:Math.max(0,Math.round(bt))}}
function roh(wert){var U=UI.H&&UI.H.n10d2&&UI.H.n10d2.ueberfall;return (wert||0)*((U&&U.hehlerProzent)|0)/100}
function beute(wert){var r=Math.round(roh(wert)),mx=D&&D.hehlerMax;return mx>0?Math.min(mx,r):r}   // N10d2b: Hehler zahlt höchstens hehlerMax je Überfall (Vorschlag)
var UI={get H(){return root.AT3DWI&&root.AT3DWI._ui.H},get K(){return root.AT3DWI&&root.AT3DWI._ui.K}};
// ── Anzeige: o = {a, e (Ladung), wer, gold(), esc, raub(schl), befehl(w), zeige(html)} ──
var Z={o:null,stufe:'vor',erg:null};
function oeffnen(o){Z.o=o;Z.stufe='vor';Z.erg=null;Z.F=null;malen();if(o.fuehrer)Promise.resolve(o.fuehrer()).then(function(F){if(Z.o!==o||Z.stufe!=='vor'||!F)return;Z.F=F;malen()},function(){})}   // N10d2b2
function zu(){if(Z.o&&Z.o.zeige)Z.o.zeige('');Z.o=null;if(root.AT3SPIEL)root.AT3SPIEL.ueberfall=null}
function auf(a){return{handlung:'ueberfall',ziel:{art:'karawane',id:kid(a)}}}
function malen(){var o=Z.o;if(!o)return;var e=o.esc,a=o.a,HD=root.AT3HANDLUNG,W=welt(a,o.e,o.gold(),o.wer,Z.F),h='<div class="dwi" id="ueberfall"><h3>'+e(T('ue.titel',{wer:o.wer||a.heimName}))+'</h3>',st={stufe:Z.stufe,gold:W.spieler.gold};
 h+='<p class="leise">'+e(T('dwi.gold',{n:W.spieler.gold}))+'</p>';
 if(Z.stufe==='vor'){var V=HD.vorschau(UI.H,UI.K,W,root.AT3DWI.CTX,auf(a)),k=W.karawanen[0],wert=0;(o.e&&o.e.waren||[]).forEach(function(w){wert+=w.wert||0});
  st.ok=V.ok;st.preis=V.preis;st.beute=beute(wert);h+='<p class="satz">'+e(V.satz)+'</p>';
  if(V.ok){var R=[T('dwi.f.gold',{n:V.preis}),T('ue.hehler',{n:beute(wert)}),T('ue.ladung',{ladung:k.ladung.map(function(l){return l.menge+' '+l.ware}).join(', '),wert:Math.round(wert),nach:a.nachName}),T('ue.fehlt',{nach:a.nachName})];
   V.folgen.forEach(function(f){if(f.art==='ortsbilanz')R.push(T('ue.handel',{heim:a.heimName,d:plus(f.wert|0),tage:(f.bis|0)-W.tag}))});
   V.folgen.forEach(function(f){if(f.art==='ruf'&&W.personen[0]&&f.ziel===W.personen[0].id)R.push(T('ue.ruf',{name:W.personen[0].name,d:plus(f.wert|0)}))});   // N10d2b2
   R.push(T(k.wachen?'ue.wachen':'ue.keine',{n:k.wachen}));
   h+='<ul>'+R.map(function(s){return '<li>'+e(s)+'</li>'}).join('')+'</ul>'+(lager()&&lager().knoepfe(e)||'<button class="knopf reihe" data-ue="los">'+e(T('dwi.los'))+'</button>')}}   // LB3: Haul it home / Fence it (lagerhaus.js)
 else if(Z.stufe==='laeuft')h+='<p class="leise">'+e(T('ue.laedt'))+'</p>';
 else{st.ok=Z.erg.ok;st.bt=Z.erg.bt;if(Z.erg.lager)st.lager=Z.erg.lager;h+='<p class="satz">'+e(Z.erg.satz)+'</p>';if(Z.erg.text)h+='<ul>'+Z.erg.text.map(function(s){return '<li>'+e(s)+'</li>'}).join('')+'</ul>'}
 h+='<div class="seiten"><span></span><button class="knopf klein" data-ue="zu">'+e(T('dwi.zu'))+'</button></div></div>';
 o.zeige(h);if(root.AT3SPIEL)root.AT3SPIEL.ueberfall=st}
function klick(b){var d=b&&b.dataset&&b.dataset.ue;if(!d||!Z.o)return false;if(d==='zu')zu();else if(d==='los'&&Z.stufe==='vor')los(false);else if(d==='haul'&&Z.stufe==='vor'&&lager())los(true);return true}
function lager(){var G=root.AT3LAGER;return G&&!G.AUS&&G.bereit()?G:null}   // LB3: Lagerhaus da (Ludus geladen, ?lb3=0 nicht gesetzt)
// Ausführen: Vorschau noch einmal prüfen, Marktkern raubt (Ladung weg), danach bucht der Weltkern Preis und Hehlergold
function los(haul){var o=Z.o,a=o.a,HD=root.AT3HANDLUNG,W=welt(a,o.e,o.gold(),o.wer,Z.F),A=auf(a),R=HD.ausfuehren(UI.H,{},UI.K,W,root.AT3DWI.CTX,A),q='u'+Date.now().toString(36);
 if(!R.ok){Z.erg={ok:false,satz:R.satz};Z.stufe='fertig';return malen()}
 Z.stufe='laeuft';malen();
 Promise.resolve(o.raub(a.schl)).then(function(x){if(Z.o!==o)return;
  if(!x||!x.raub){Z.erg={ok:false,satz:T('ue.zuspaet')};Z.stufe='fertig';return malen()}
  var bt=beute(x.raub.wert),G=haul?lager():null,w=befehl(a,R,G?0:bt,q,W);o.befehl(w);
  if(G){var LL=G.verteilen(x.raub.waren.map(function(l){return{id:l.id,name:l.name,m:l.m,w:l.wert}}),bt);G.einlagern(q,LL);   // LB3: nach dwi, Weltkern bucht in Reihenfolge
   Z.erg={ok:true,bt:0,lager:LL.length,q:q,satz:T('ue.fertig'),text:[T('dwi.f.gold',{n:w.preis}),G.t('lager.fertig',{ladung:G.lotsText(LL),g:bt}),T('ue.fehlt',{nach:a.nachName})]};Z.stufe='fertig';return malen()}
  var lad=x.raub.waren.map(function(l){return Math.max(1,Math.round(l.m))+' '+l.name}).join(', ');
  Z.erg={ok:true,bt:bt,q:q,satz:T('ue.fertig'),text:[T('dwi.f.gold',{n:w.preis}),T('ue.hehler',{n:bt}),T('ue.ladung',{ladung:lad,wert:Math.round(x.raub.wert),nach:a.nachName}),T('ue.fehlt',{nach:a.nachName})]};
  Z.stufe='fertig';malen()},function(){if(Z.o!==o)return;Z.erg={ok:false,satz:T('ue.zuspaet')};Z.stufe='fertig';malen()})}
var N={AUS:AUS,laden:laden,welt:welt,fuehrer:fuehrer,befehl:befehl,beute:beute,kid:kid,wachen:wachen,oeffnen:oeffnen,zu:zu,klick:klick,_Z:Z,_D:function(d){if(d)D=d;return D}};
if(typeof module!=='undefined'&&module.exports)module.exports=N;else root.AT3UEBERFALL=N;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
