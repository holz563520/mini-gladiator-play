// WAS DIE DATEI TUT: Übrige Handlungen „Deal with it“ von Arena Theory 3.0, Teil N10d3a: Entführen (Person), Daten in daten/handlungen-n10d3.json.
// Meldet sich bei handlungen.js an (AT3HANDLUNG.erweitere wie N10c1/N10d1/N10d2); verbinden(H, X) hängt die Daten an und schaltet Entführen ein.
// Drei Wege (auf.art): Auktionsblock (Gold vom Sklavenhändler, Person verschwindet, Ämter an den Nachfolger), Lösegeld (Familie zahlt, Person kommt zurück,
// Haltung und Ruf sinken) und eigener Ludus (Person wird Rekrut; im Editor-Modell über W.ludus, im Spiel seit N10d3b, siehe unten „N10d3b“).
// Angeworbene Spitzel aus N10d1 halbieren den Preis. Nach jeder Entführung ist der Ort eine Weile wachsam, Lösegeld nicht zweimal von derselben Person.
// Spielerschutz (E15): angeheuerte Entführer, anonym (kein Ereignis mit dem Spieler), nie eigene Leute, nur Erwachsene, niemand schlägt zurück.
// Kerne: reine Rechnung ohne Zufall und ohne Bildschirm, Kosten nur je Ziel und seinen Kontakten. Notausschalter ?n10d3=0 (meldet sich nicht an, Menü zeigt „kommt“).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n10d3=0/.test(root.location.search||''));
var HD=root.AT3HANDLUNG||(typeof require==='function'?require('./handlungen.js'):null);
var PO=root.AT3POLITIK||(typeof require==='function'?require('./politik.js'):null);
var BILANZ=['wohlstand','stimmung','handel'];
var AUS_B=AUS||!!(root.location&&/[?&]n10d3b=0/.test(root.location.search||'')), MAX_P=512, SP=null;   // N10d3b: Notausschalter, Personen im Park höchstens (personen.js MAX_P), Anschluss ans Spiel
function liste(x){return Array.isArray(x)?x:[]}
function ids(L){var m={};liste(L).forEach(function(x){if(x&&x.id!=null)m[x.id]=x});return m}
function X(H){return H&&H.n10d3||null}
function fuell(t,w){return String(t||'').replace(/\{(\w+)\}/g,function(m,k){return w[k]!=null?w[k]:m})}   // {name} {preis} {dauer} füllt handlungen.js
function N10D(){return root.AT3HANDLUNG_N10D||(typeof module!=='undefined'&&module.exports&&typeof require==='function'?(function(){try{return require('./handlungen-n10d.js')}catch(e){return null}})():null)}
function rangVon(K,W,ctx,pid){var r=0;if(!PO||!K)return 0;liste(W.aemter).forEach(function(a){if(a.inhaber===pid)r=Math.max(r,PO.rang(K,ctx,{amt:a}))});return r}
function weg(H,id){return ids((X(H)||{}).wege)[id]||null}
function wege(H){return liste((X(H)||{}).wege)}
// Alter und Stand: im Spiel aus der Stadtperson (q.p), im Editor aus der Person; Stand sonst aus dem Vermögen (Schwellen wie stadtleute.js, Vorschlag)
function alter(p){return p.alter!=null?p.alter|0:p.p&&p.p.alter!=null?p.p.alter|0:null}
function stand(H,p){var s=p.stand||p.p&&p.p.stand;if(s)return s|0;var T=((X(H)||{}).entfuehren||{}).standAusVermoegen||[],v=p.vermoegen|0,n=1;T.forEach(function(t){if(v>=t)n++});return Math.min(6,n)}
// Spitzel aus N10d1, der die Person kennt (nicht der Spieler selbst)
function insider(W,p){var S=N10D();if(!S||!S.spitzel)return null;var P=ids(W.personen),k=S.spitzel(W,p).filter(function(x){return x!=='spieler'})[0];return k?P[k]||null:null}
function laufend(W,tag){return liste(W.entfuehrungen).filter(function(e){return (e.tag|0)<=tag})}
function wachsam(H,W,ort){var E=X(H).entfuehren,t=W.tag|0;return laufend(W,t).some(function(e){return e.ort===ort&&(e.tag|0)+(E.ortSperre|0)>t})}
function schon(H,W,pid){var L=weg(H,'loesegeld'),t=W.tag|0;return !!L&&laufend(W,t).some(function(e){return e.person===pid&&e.art===L.code&&(e.tag|0)+(L.sperre|0)>t})}
function erloes(H,W,p,w){if(!w)return 0;if(w.id==='block'){var a=alter(p),f=100;if(a!=null)for(var i=0;i<liste(w.alter).length;i++)if(a<=w.alter[i][0]){f=w.alter[i][1];break}return Math.round((w.erloes|0)*f/100)}
 if(w.id==='loesegeld')return Math.min(w.max|0,Math.round((p.vermoegen|0)*(w.vermoegenProzent|0)/100)+(w.jeStand|0)*stand(H,p));return 0}
function ortName(W,o){var x=ids(W.orte)[o];return x&&x.name||o||''}

// ---------- Entführen (Person)
var ENT={
 preis:function(H,K,W,ctx,auf,r){var E=(X(H)||{}).entfuehren;if(!E||!r.obj)return 0;var p=(E.grund|0)+(E.jeRang|0)*rangVon(K,W,ctx,r.obj.id);
  if(insider(W,r.obj))p=Math.round(p*(E.insiderProzent|0)/100);return p},
 grund:function(H,K,W,ctx,auf,r){var E=(X(H)||{}).entfuehren;if(!E)return'kommt';var p=r.obj,a=alter(p);
  if(a!=null&&a<(E.alterMin|0))return'zujung';if(rangVon(K,W,ctx,p.id)>(E.rangMax|0))return'bewacht';
  if(!auf.art){var g0='';for(var i=0;i<wege(H).length;i++){var g=wegGrund(H,W,r,wege(H)[i]);if(!g)return'';if(!g0)g0=g}return g0}   // Menü ohne Weg: bereit, wenn ein Weg geht
  var w=weg(H,auf.art);if(!w)return'weg';return wegGrund(H,W,r,w)},
 ausfuehrbar:function(H,auf){return weg(H,auf.art)?'':'weg'},
 folgen:function(H,K,W,ctx,auf,r){var E=X(H).entfuehren,w=weg(H,auf.art),tag=W.tag|0,p=r.obj,F=[],e=erloes(H,W,p,w),ort=r.ort||p.ort||'';if(!w)return F;
  if(e>0)F.push({art:'gold',ziel:'spieler',wert:e,beute:true});
  if(w.verschwindet)F.push({art:'tod',ziel:p.id,verschleppt:true,tx:'dwi.f.verschleppt'});
  if(w.id==='loesegeld'){F.push({art:'haltung',ziel:p.id,wert:w.haltung|0,tx:'dwi.f.loesegeld'});if(w.ruf)F.push({art:'ruf',ziel:p.id,wert:w.ruf|0});
   if(ort&&w.wohlstand)F.push({art:'ortsbilanz',ziel:ort,feld:'wohlstand',wert:w.wohlstand|0,bis:tag+(w.wohlstandTage|0)})}
  var OB=E.ortsbilanz||{};if(ort)BILANZ.forEach(function(k){if(OB[k])F.push({art:'ortsbilanz',ziel:ort,feld:k,wert:OB[k]|0,bis:tag+(OB.tage|0)})});
  if(w.id==='ludus'&&zelle(W))F.push({art:'rekrut',ziel:p.id,name:p.name,alter:alter(p),ort:ort,stand:stand(H,p)});
  F.push({art:'entfuehrt',ziel:p.id,person:p.id,ort:ort,code:w.code|0});return F},
 vorschauSatz:function(H,K,W,ctx,auf,r){var E=X(H).entfuehren,w=weg(H,auf.art),i=insider(W,r.obj),t=E.en;
  if(w)t+=fuell(w.en,{erloes:erloes(H,W,r.obj,w),ort:ortName(W,r.ort||r.obj.ort)});if(i)t+=' '+fuell(E.en_insider,{spitzel:i.name});return{dauer:E.dauer,text:t}},
 ereignis:function(){return null}};   // anonym: kein Ereignis mit dem Spieler (E15)
// N10d3b: Zelle im eigenen Ludus. Editor: W.ludus ist eine Liste. Spiel: Ludus steht (Marktstand, G9c) und hat Platz, dann bekommt die kleine Welt eine leere Liste.
function spielZelle(){var G=SP&&root.AT3SPIEL&&root.AT3SPIEL.glad;if(AUS_B||!G||!G.platz)return '';return Object.keys(G.per||{}).length<MAX_P?'ok':'voll'}
function zelle(W){if(!Array.isArray(W.ludus)&&spielZelle()==='ok')W.ludus=[];return Array.isArray(W.ludus)}
function wegGrund(H,W,r,w){if(w.id==='loesegeld'){if(schon(H,W,r.obj.id))return'ausgeloest';if(erloes(H,W,r.obj,w)<(w.min|0))return'arm'}
 if(w.id==='ludus'&&!zelle(W))return spielZelle()==='voll'?'voll':'zelle';if(wachsam(H,W,r.ort||r.obj.ort||''))return'wachsam';return''}

// ---------- eigene Folgenarten (Anschluss in handlungen.js anwenden): Entführung merken, Rekrut in den Ludus
function anwendenFolge(X1,f,tag){
 if(f.art==='entfuehrt'){X1.entfuehrungen=liste(X1.entfuehrungen);X1.entfuehrungen.push({person:f.person,ort:f.ort||'',art:f.code|0,tag:tag});return true}
 if(f.art==='rekrut'){if(!Array.isArray(X1.ludus))return false;X1.ludus.push({person:f.ziel,name:f.name||'',alter:f.alter,ort:f.ort||'',stand:f.stand|0,tag:tag});return true}
 return false}

// ---------- Prüfung, Prüfwelt, Prüffall
function pruefen(H,K,ctx,f,Hw){var D=X(H);if(!D)return;var HA=ids(H.handlungen),E=D.entfuehren||{};
 if(D.format!==1)f('format','n10d3','Format 1 erwartet');if(!HA.entfuehren)f('abdeckung','handlung:entfuehren','Handlung fehlt in handlungen.json');
 else if(HA.entfuehren.ziele.join()!=='person')f('abdeckung','entfuehren','nur Personen sind entführbar');
 function text(id,t){if(!t){f('text',id,'englischer Text fehlt');return}if(PO&&ctx.verboten){var v=PO.verboten(ctx.verboten,t);if(v.length)f('verboten',id,'verbotenes Wort: '+v.join(', '))}}
 ['grund','dauer','ortSperre'].forEach(function(k){if(!(E[k]>0))f('wert','entfuehren:'+k,'muss größer 0 sein')});if(!(E.jeRang>=0))f('wert','entfuehren:jeRang','Zahl fehlt');
 if(!(E.alterMin>=18))f('wert','entfuehren:alterMin','nur Erwachsene (ab 18)');if(!(E.insiderProzent>=0&&E.insiderProzent<=100))f('wert','entfuehren:insiderProzent','0–100 %');
 if(!(E.rangMax>=0&&E.rangMax<=100))f('wert','entfuehren:rangMax','0–100');var OB=E.ortsbilanz||{};BILANZ.forEach(function(k){if((OB[k]|0)>0)f('wert','entfuehren:ortsbilanz:'+k,'Entführen darf nichts verbessern')});
 text('entfuehren:en',E.en);text('entfuehren:en_insider',E.en_insider);
 var s={},c={};['block','loesegeld','ludus'].forEach(function(id){if(!weg(H,id))f('abdeckung','weg:'+id,'Weg fehlt')});
 wege(H).forEach(function(w){var id='weg:'+w.id;if(s[w.id])f('id',id,'Kennung doppelt');s[w.id]=1;if(!(w.code>=1&&w.code<=3)||c[w.code])f('wert',id,'Code 1–3, einmalig');c[w.code]=1;
  if(!w.de)f('text',id,'deutsche Bezeichnung fehlt');text(id,w.en);text(id+':kurz',w.en_kurz);text(id+':satz',w.en)});
 var B=weg(H,'block'),L=weg(H,'loesegeld');if(B&&!(B.erloes>0&&B.erloes<100))f('wert','weg:block:erloes','unter dem Marktpreis aus 1.0 (100 Gold)');
 if(L){if(!(L.max>=L.min&&L.min>0))f('wert','weg:loesegeld','min > 0 und max ≥ min');if((L.haltung|0)>0||(L.ruf|0)>0||(L.wohlstand|0)>0)f('wert','weg:loesegeld','Lösegeld darf nichts verbessern');if(!(L.sperre>0))f('wert','weg:loesegeld:sperre','muss größer 0 sein')}
 Hw.push({art:'vorschlag',id:'entfuehren',text:'Erlös vom Auktionsblock und Lösegeld sind neue kleine Einnahmen (Vorschlag, Regel 11)'});
 liste((D.beispiel||{}).auftraege).forEach(function(a){if(a.handlung!=='entfuehren')f('verweis','beispiel:'+a.id,'unbekannte Handlung '+a.handlung);if(a.art&&!weg(H,a.art))f('verweis','beispiel:'+a.id,'unbekannter Weg '+a.art)})}
function welt(H,W){var D=X(H);if(!D)return;W.entfuehrungen=liste(W.entfuehrungen);W.ludus=liste(W.ludus);var B=D.beispiel;if(!B)return;var P=ids(W.personen);
 liste(B.personen).forEach(function(o){if(!P[o.id])W.personen.push(JSON.parse(JSON.stringify(o)))})}
function auftraege(H){var D=X(H);return D&&D.beispiel?liste(D.beispiel.auftraege):[]}

// verbinden: Daten an handlungen.json hängen, Entführen einschalten (nur der eigene Eintrag)
var GE={zujung:'Too young.',bewacht:'Too well guarded.',wachsam:'The town is on guard.',arm:'Nobody would pay.',ausgeloest:'Ransomed not long ago.',zelle:'Not yet.',weg:'Choose what happens to them.',voll:'Your ludus is full.'};
function verbinden(H,D){if(!H||!D)return H;H.n10d3=D;if(AUS)return H;var HA=ids(H.handlungen);
 liste(D.aktiv).forEach(function(a){var h=HA[a.id];if(h){h.aktiv=true;h.schritt=a.schritt}});Object.keys(D.gruendeEn||{}).forEach(function(k){GE[k]=D.gruendeEn[k]});return H}
function anmelden(){var reg=HD&&HD.erweitere;if(AUS||!reg)return false;var e={};Object.keys(ENT).forEach(function(k){e[k]=ENT[k]});
 e.grundEn=GE;e.anwendenFolge=anwendenFolge;e.pruefen=pruefen;e.welt=welt;e.auftraege=auftraege;reg('entfuehren',e);return true}
anmelden();

// ---------- N10d3b: Rekrut im Spiel. Nach dem Befehl dwi würfelt der Kampfkern einen Gladiator wie am Sklavenmarkt (KA.wuerfle = makeGladiator(0) + special.roll,
// 1.0 unverändert, Seed aus Welt, Ort und Nummer), Name und Alter der Person, Herkunft = ihr Ort. Befehl glaRekrut an den Weltkern (gladiatoren.js), der nur annimmt,
// wenn der dwi-Befehl die Person wirklich in den Ludus gebracht hat (z.dwi … weg = 3). spiel(o): o = {befehl(art, w), quelle() → {KA, v}, seed() → Weltseed}.
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function spiel(o){if(AUS_B)return false;SP=o||null;return !!SP}
function nachBefehl(v,R,W,auf,w){if(AUS_B||!SP||!R||auf.art!=='ludus')return null;var f=(R.folgen||[]).filter(function(x){return x.art==='rekrut'})[0];if(!f)return null;
 var P=ids(W.personen),p=P[f.ziel];if(!p||p.nr==null)return null;var k=v.k|0,nr=p.nr|0,seed=mix((SP.seed()>>>0)^mix(Math.imul(k+1,0x9e3779b1)^mix(nr+0x0d3b)))||1;
 return Promise.resolve(SP.quelle()).then(function(x){return x.KA.wuerfle({seed:seed,n:1},'',x.v)}).then(function(L){var g=L&&L[0];if(!g)return null;
  g.name=String(f.name||g.name).slice(0,60);if(f.alter!=null)g.age=f.alter|0;
  var r={k:k,nr:nr,q:w.q,name:g.name,alter:g.age|0,ort:String(v.ortName||ortName(W,f.ort)).split(', ')[0].slice(0,60),g:g};SP.befehl('glaRekrut',r);return r})
  .catch(function(e){if(typeof console!=='undefined')console.warn('Ludus-Rekrut:',e);return null})}

// Meldung des Weltkerns {rk:1, ok, grund, name, alter, ort, n} als Satz (Texte aus daten/handlungen-n10d3.json über dealwithit.js)
function meldText(m){var T=root.AT3DWI&&root.AT3DWI._ui&&root.AT3DWI._ui.T||{},k=m.ok?'rk.ok':m.grund==='full'?'rk.voll':'rk.gone';return fuell(T[k]||'',{name:m.name||'',alter:m.alter|0,ort:m.ort||'',n:m.n|0})}

var N={AUS:AUS,AUS_B:AUS_B,spiel:spiel,nachBefehl:nachBefehl,zelle:zelle,meldText:meldText,verbinden:verbinden,anmelden:anmelden,wege:wege,weg:weg,erloes:erloes,stand:stand,alter:alter,insider:insider,wachsam:wachsam,schon:schon,anwendenFolge:anwendenFolge,ENT:ENT};
if(typeof module!=='undefined'&&module.exports)module.exports=N;else root.AT3HANDLUNG_N10D3=N;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
