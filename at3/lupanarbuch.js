// WAS DIE DATEI TUT: Lupanar „The Velvet Lupanar“ von Arena Theory 3.0, Teil N10e3a: Buch „The Discreet Ledger“ (wer da war, Geheimnisse, Gerüchte der Madam) und zwei
// Handlungen in „Deal with it“ (Daten in daten/lupanarbuch.json): gezielt einladen (Brief, Geschenk, Freikarte für die Loge) und Druck aus dem Buch (Steuern umleiten,
// Amt, Monopol, Handelssperre aufheben, Stimmen). Meldet sich bei handlungen.js an (AT3HANDLUNG.erweitere wie N10d), verbinden(H, D, DL) hängt die Daten an
// handlungen.json, trägt die beiden Handlungen ein und merkt lupanar.json (Stand und Stufen). Jede Handlung hat Wege (wege(H)), die „Deal with it“ wie beim Entführen
// als zweite Seite zeigt. Erpressen bleibt N10d1: die Lupanar-Seite (Beziehung „geheimnis“ vom Spieler, quelle lupanar) macht jede Person erpressbar.
// Rahmen (AT3_NEUAUSRICHTUNG 3.2): nur angedeutet und satirisch, nur Erwachsene, keine Einzelheiten, der Spott gilt den feinen Herren.
// Spielerschutz (E15): nie gegen eigene Personen, niemand schlägt zurück; wer unter Druck gesetzt wurde, meidet Lupanar und Arena eine Weile (meidetBis).
// Reine Rechnung ohne Zufall und ohne Bildschirm (Gerüchte fest aus Seed und Tag), läuft in Node, Editor und Hauptkern; Kosten nur je Ziel.
// N10e3b Anschluss im Spiel (nur Hauptkern, spiel(o) aus spiel.js nach dealwithit.js): Haken weltDazu/vorBefehl/personZeile in dealwithit.js (vorhandene Haken bleiben
// davor), Lupanar-Seiten, Einladungen und Verärgerte aus der Meldung des Weltkerns (lupanarpark.js buchMeld) in die kleine Welt, nach dem Befehl dwi der Befehl lupBuch;
// Buch an der Lupanar-Karte (buchZeigen). Notausschalter ?n10e3=0 (alles) oder ?n10e3b=0 (nur im Spiel).
// Notausschalter ?n10e3=0: meldet sich nicht an, Menü ohne die beiden Handlungen, kein Buch.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n10e3=0/.test(root.location.search||'')), SPIEL_AUS=AUS||!!(root.location&&/[?&]n10e3b=0/.test(root.location.search||''));
var NODE=typeof module!=='undefined'&&!!module.exports&&typeof require==='function';   // im Browser zur Laufzeit holen (das Buch kann vor Deal with it laden)
var HD=root.AT3HANDLUNG||(NODE?require('./handlungen.js'):null);
var PO=root.AT3POLITIK||(NODE?require('./politik.js'):null);
var LU=root.AT3LUPANAR||(NODE?require('./lupanar.js'):null);
function nach(){HD=HD||root.AT3HANDLUNG||null;PO=PO||root.AT3POLITIK||null;LU=LU||root.AT3LUPANAR||null}
var IDS=['einladen','einfluss'];
function liste(x){return Array.isArray(x)?x:[]}
function ids(L){var m={};liste(L).forEach(function(x){if(x&&x.id!=null)m[x.id]=x});return m}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function hash(s){s=String(s);var h=0x811c9dc5;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
function fuell(t,w){return String(t||'').replace(/\{(\w+)\}/g,function(m,k){return w[k]!=null?w[k]:m})}   // {name} {preis} {dauer} füllt handlungen.js
function X(H){return H&&H.lupbuch||null}
function lebt(p,t){return !!p&&!(p.tot>0&&p.tot<=t)}
function rangVon(K,W,ctx,pid){var r=0;if(!PO||!K)return 0;liste(W.aemter).forEach(function(a){if(a.inhaber===pid)r=Math.max(r,PO.rang(K,ctx,{amt:a}))});return r}
function weg(H,h,id){return ids(((X(H)||{})[h]||{}).wege)[id]||null}
function wege(H,h){return liste(((X(H)||{})[h]||{}).wege)}
function alter(p){return p.alter!=null?p.alter|0:p.p&&p.p.alter!=null?p.p.alter|0:null}
// Rang für den Stand im Lupanar: im Spiel aus der Stelle wie lupanarpark.js (Chef 70, Leiter 40), im Editor aus der Rangordnung
function rangLup(K,W,ctx,p){if(p.p&&p.stufe)return p.stufe==='chef'?70:p.stufe==='leiter'?40:0;return rangVon(K,W,ctx,p.id)}
function standVon(H,K,W,ctx,p){var DL=(X(H)||{}).lup,q={stand:p.stand||p.p&&p.p.stand||0,vermoegen:p.vermoegen|0};if(!DL||!LU)return q.stand|0;return LU.standVon(DL,q,rangLup(K,W,ctx,p))}
function haus(W){var L=W&&W.lupanar;return L&&L.stufe>0?L:null}
// Seite im Buch: Beziehung „geheimnis“ vom Spieler mit quelle lupanar, noch nicht abgelaufen. Stärke aus dem Feld oder aus dem Wert.
function seite(H,W,pid){var t=W.tag|0,b=liste(W.beziehungen).filter(function(b){return b.von==='spieler'&&b.zu===pid&&b.art==='geheimnis'&&b.quelle==='lupanar'&&(!(b.bis>0)||b.bis>t)})[0];
 if(!b)return null;var E=(X(H)||{}).einfluss||{};return{staerke:b.staerke>0?b.staerke|0:Math.max(1,Math.round((b.wert|0)/Math.max(1,E.wertJeStaerke|0))),merkmale:liste(b.merkmale),bis:b.bis|0}}
function eingeladen(W,pid){var t=W.tag|0;return liste(W.lupEinladungen).some(function(e){return e.person===pid&&(e.bis|0)>t})}
function meidet(W,p){return (p.meidetBis|0)>(W.tag|0)}

// ---------- Einladen (Person): Wege Brief, Geschenk, Freikarte
function einladenGrund(H,K,W,ctx,r){var E=X(H).einladen,p=r.obj,L=haus(W),DL=X(H).lup||{};if(!L)return'lupKeinHaus';if(!L.offen)return'lupZu';
 var a=alter(p);if(a!=null&&a<(E.alterMin|0))return'lupZujung';if(meidet(W,p))return'lupMeidet';if(eingeladen(W,p.id))return'lupEingeladen';
 var st=standVon(H,K,W,ctx,p);if(st<(E.minStand|0))return'lupZuarm';var S=LU?LU.stufeVon(DL,L.stufe):null;
 if(S){var hr=(((DL.gaeste||{}).herrscherRang)|0)>0&&rangLup(K,W,ctx,p)>=(DL.gaeste.herrscherRang|0);if(hr?!S.herrscher:st>(S.maxStand|0))return'lupZufein'}return''}
var EIN={
 preis:function(H,K,W,ctx,auf,r){var w=weg(H,'einladen',auf.art);return w?w.preis|0:0},
 grund:function(H,K,W,ctx,auf,r){if(!X(H)||!X(H).einladen)return'kommt';var g=einladenGrund(H,K,W,ctx,r);if(g)return g;if(auf.art&&!weg(H,'einladen',auf.art))return'lupArt';return''},
 ausfuehrbar:function(H,auf){return weg(H,'einladen',auf.art)?'':'lupArt'},
 folgen:function(H,K,W,ctx,auf,r){var E=X(H).einladen,w=weg(H,'einladen',auf.art),t=W.tag|0,F=[];if(!w)return F;
  if(w.haltung)F.push({art:'haltung',ziel:r.obj.id,wert:w.haltung|0});
  F.push({art:'lupEinladung',ziel:r.obj.id,weg:w.id,promille:w.promille|0,bis:t+(E.tage|0),tx:'dwi.f.lupEinladung'});return F},
 vorschauSatz:function(H,K,W,ctx,auf,r){var E=X(H).einladen,w=weg(H,'einladen',auf.art);return{dauer:E.dauer,text:E.en+(w?fuell(w.en_satz,{chance:Math.round((w.promille|0)/10),tage:E.tage}):'')}},
 ereignis:function(H,auf,r,q,tag){return{id:'e:'+q,art:X(H).einladen.ereignis,tag:tag,beteiligte:[{person:'spieler',rolle:'spender'},{person:r.obj.id,rolle:'empfaenger'}]}}};

// ---------- Druck aus dem Buch (Person, braucht eine Seite): Wege Steuern, Amt, Monopol, Sperre, Stimmen
function wegGrund(H,K,W,ctx,r,w,S){var E=X(H).einfluss,rang=rangVon(K,W,ctx,r.obj.id);
 if(w.braucht==='amt'&&rang<(E.rangAmt|0))return'lupRang';if(w.braucht==='chef'&&rang<(E.rangChef|0))return'lupRang';if(w.braucht==='kandidat'&&S.merkmale.indexOf('kandidat')<0)return'lupKandidat';return''}
function gold(w,S){return w.goldJeStaerke?Math.min(w.goldMax|0,(w.goldJeStaerke|0)*S.staerke):0}
var DRU={
 preis:function(H,K,W,ctx,auf,r){return ((X(H)||{}).einfluss||{}).grund|0},
 grund:function(H,K,W,ctx,auf,r){if(!X(H)||!X(H).einfluss)return'kommt';var S=seite(H,W,r.obj.id);if(!S)return'lupLeer';
  if(!auf.art){var g0='';wege(H,'einfluss').some(function(w){var g=wegGrund(H,K,W,ctx,r,w,S);if(!g){g0='';return true}if(!g0)g0=g;return false});return g0}
  var w=weg(H,'einfluss',auf.art);if(!w)return'lupWeg';return wegGrund(H,K,W,ctx,r,w,S)},
 fehlt:function(H,K,W,ctx,r){return r.art==='person'&&!!r.obj&&!seite(H,W,r.obj.id)},
 ausfuehrbar:function(H,auf){return weg(H,'einfluss',auf.art)?'':'lupWeg'},
 folgen:function(H,K,W,ctx,auf,r){var E=X(H).einfluss,w=weg(H,'einfluss',auf.art),t=W.tag|0,p=r.obj,S=seite(H,W,p.id),ort=r.ort||p.ort||'',F=[];if(!w||!S)return F;
  var g=gold(w,S);if(g>0)F.push({art:'gold',ziel:'spieler',wert:g,beute:true,lup:1});
  if(w.wohlstand&&ort)F.push({art:'ortsbilanz',ziel:ort,feld:'wohlstand',wert:w.wohlstand|0,bis:t+(w.tage|0)});
  if(w.handel&&ort)F.push({art:'ortsbilanz',ziel:ort,feld:'handel',wert:w.handel|0,bis:t+(w.tage|0)});
  if(w.einfluss&&ort)F.push({art:'lupEinfluss',ziel:p.id,ort:ort,wert:w.einfluss|0,tx:'dwi.f.lupEinfluss'});
  if(w.gefallen)F.push({art:'beziehung',ziel:p.id,von:p.id,zu:'spieler',bez:'gefaelligkeit',wert:w.gefallen|0,bis:t+(w.gefallenTage|0)});
  F.push({art:'haltung',ziel:p.id,wert:E.haltung|0});
  F.push({art:'lupVerbrauch',ziel:p.id,tx:'dwi.f.lupVerbrauch'});
  F.push({art:'lupMeidet',ziel:p.id,bis:t+(E.meiden|0),tx:'dwi.f.lupMeidet'});return F},
 vorschauSatz:function(H,K,W,ctx,auf,r){var E=X(H).einfluss,w=weg(H,'einfluss',auf.art),S=seite(H,W,r.obj.id)||{staerke:0};
  return{dauer:E.dauer,text:fuell(E.en,{meiden:E.meiden})+(w?fuell(w.en_satz,{gold:gold(w,S),tage:w.tage,einfluss:w.einfluss,handel:w.handel,gtage:w.gefallenTage}):'')}},
 ereignis:function(H,auf,r,q,tag){return{id:'e:'+q,art:X(H).einfluss.ereignis,tag:tag,beteiligte:[{person:'spieler',rolle:'verursacher'},{person:r.obj.id,rolle:'opfer'}]}}};

// ---------- eigene Folgenarten (handlungen.js anwenden)
function anwendenFolge(W,f,tag){var P=ids(W.personen),p=P[f.ziel];
 if(f.art==='lupEinladung'){W.lupEinladungen=liste(W.lupEinladungen).filter(function(e){return e.person!==f.ziel});W.lupEinladungen.push({person:f.ziel,weg:f.weg,promille:f.promille|0,bis:f.bis|0});return true}
 if(f.art==='lupVerbrauch'){W.beziehungen=liste(W.beziehungen).filter(function(b){return !(b.von==='spieler'&&b.zu===f.ziel&&b.art==='geheimnis'&&b.quelle==='lupanar')});return true}
 if(f.art==='lupMeidet'){if(!p)return false;p.meidetBis=Math.max(p.meidetBis|0,f.bis|0);return true}
 if(f.art==='lupEinfluss'){if(!f.ort)return false;W.lupEinfluss=W.lupEinfluss||{};var mx=100;W.lupEinfluss[f.ort]=Math.min(mx,(W.lupEinfluss[f.ort]|0)+(f.wert|0));return true}
 return false}

// ---------- Buch „The Discreet Ledger“: Gäste [{tag, name, ort, eingeladen}], Seiten [{name, staerke, tage}], Gerüchte fest aus Seed und Tag. t(k,w) = Texte.
function geruechte(D,seed,tag,namen,orte){var B=(D||{}).buch||{},V=liste(B.vorlagen),N=liste(namen).filter(function(n,i,a){return n&&a.indexOf(n)===i}),O=liste(orte).filter(function(n,i,a){return n&&a.indexOf(n)===i}),R=[],gen={};
 if(!V.length||!N.length)return R;for(var i=0;R.length<Math.min(B.geruechte|0,V.length)&&i<40;i++){var h=mix(hash((seed>>>0)+'|madam|'+tag+'|'+i)),v=h%V.length;if(gen[v])continue;
  var a=N[(h>>>8)%N.length],b=N.length>1?N[((h>>>8)%N.length+1+(h>>>16)%(N.length-1))%N.length]:'a certain senator',o=O.length?O[(h>>>20)%O.length]:'town';
  if(V[v].indexOf('{b}')>=0&&N.length<2)continue;gen[v]=1;R.push(fuell(V[v],{a:a,b:b,ort:o}))}return R}
function buch(D,st,t){var B=(D||{}).buch||{},G=liste(st.gaeste).slice().sort(function(a,b){return (b.tag|0)-(a.tag|0)}).slice(0,B.gaeste|0),
 S=liste(st.seiten).filter(function(s){return (s.tage|0)>0}).sort(function(a,b){return (b.staerke-a.staerke)||(a.name<b.name?-1:1)}).slice(0,B.geheimnisse|0);
 return{titel:t('lb.titel'),motto:t('lb.motto'),
  gaeste:G.map(function(g){return t('lb.gast',{tag:g.tag,name:g.name,ort:g.ort||'?'})+(g.eingeladen?' ('+t('lb.gast.eingeladen')+')':'')}),
  seiten:S.map(function(s){return t('lb.geheimnis',{name:s.name,st:s.staerke,tage:s.tage})+(liste(s.m).length?' · '+s.m.join(', '):'')}),
  geruechte:geruechte(D,st.seed,st.tag|0,liste(st.gaeste).map(function(g){return g.name}),liste(st.gaeste).map(function(g){return g.ort}))}}
// Buch als HTML (Rattenpergament-Klassen des Spiels; esc = Maskierung)
function buchHtml(b,t,esc){function teil(k,L,leer){return '<p><b>'+esc(t(k))+'</b></p>'+(L.length?'<ul>'+L.map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ul>':'<p class="leise">'+esc(t(leer))+'</p>')}
 return '<h3>'+esc(b.titel)+'</h3><p class="leise">'+esc(b.motto)+'</p>'+teil('lb.gaeste',b.gaeste,'lb.keineGaeste')+teil('lb.geheimnisse',b.seiten,'lb.keineGeheimnisse')+teil('lb.geruechte',b.geruechte,'lb.keineGeruechte')+'<p class="leise">'+esc(t('lb.hinweis'))+'</p>'}

// ---------- Prüfung, Prüfwelt, Prüffall
function pruefen(H,K,ctx,f,Hw){var D=X(H);if(!D)return;var HA=ids(H.handlungen),E=ids(K&&K.ereignisarten),FA=ids(H.folgenarten);
 function text(id,t){if(!t){f('text',id,'englischer Text fehlt');return}if(PO&&ctx.verboten){var v=PO.verboten(ctx.verboten,t);if(v.length)f('verboten',id,'verbotenes Wort: '+v.join(', '))}}
 if(D.format!==1)f('format','lupbuch','Format 1 erwartet');IDS.forEach(function(id){if(!HA[id])f('abdeckung','handlung:'+id,'Handlung fehlt');else if(HA[id].ziele.join()!=='person')f('abdeckung',id,'nur Personen');
  var B=D[id]||{};if(!E[B.ereignis])f('verweis',id,'Ereignisart fehlt in politik.json: '+B.ereignis);if(!(B.dauer>0))f('wert',id+':dauer','muss größer 0 sein');text(id+':en',B.en);text(id+':frage',B.frage);
  var s={};wege(H,id).forEach(function(w){var k=id+':'+w.id;if(s[w.id])f('id',k,'Kennung doppelt');s[w.id]=1;if(!w.de)f('text',k,'deutsche Bezeichnung fehlt');text(k,w.en);text(k+':kurz',w.en_kurz);text(k+':satz',w.en_satz);
   if(!(D.texte||{})['dwi.art.'+w.id])f('text',k,'Knopftext dwi.art.'+w.id+' fehlt')})});
 liste(D.folgenarten).forEach(function(a){if(!FA[a.id])f('abdeckung','folge:'+a.id,'Folgenart fehlt')});
 var EI=D.einladen||{};if(!((EI.alterMin|0)>=18))f('wert','einladen:alterMin','nur Erwachsene (18+)');if(!((EI.minStand|0)>=3))f('wert','einladen:minStand','Gäste erst ab Stand 3');if(!(EI.tage>0))f('wert','einladen:tage','muss größer 0 sein');
 ['lupBrief','lupGeschenk','lupFreikarte'].forEach(function(id){var w=weg(H,'einladen',id);if(!w){f('abdeckung','einladen:'+id,'Weg fehlt');return}if(!(w.promille>0&&w.promille<=1000))f('wert','einladen:'+id,'1–1000 ‰');if((w.haltung|0)<0)f('wert','einladen:'+id,'Einladen darf die Haltung nicht senken')});
 var a=weg(H,'einladen','lupBrief'),b=weg(H,'einladen','lupFreikarte');if(a&&b&&!(a.preis<b.preis&&a.promille<b.promille))Hw.push({art:'hinweis',id:'einladen',text:'Freikarte sollte teurer und sicherer sein als der Brief'});
 var EF=D.einfluss||{};if((EF.haltung|0)>0)f('wert','einfluss:haltung','Druck darf die Haltung nicht heben');if(!(EF.meiden>0))f('wert','einfluss:meiden','verärgerter Gast meidet die Arena (> 0 Tage)');
 if(!(EF.rangAmt>0&&EF.rangChef>=EF.rangAmt))f('wert','einfluss:rang','Rang für Amt > 0, Chef ≥ Amt');
 ['lupSteuern','lupAmt','lupMonopol','lupSperre','lupStimmen'].forEach(function(id){var w=weg(H,'einfluss',id);if(!w){f('abdeckung','einfluss:'+id,'Weg fehlt');return}
  if(['amt','chef','kandidat'].indexOf(w.braucht)<0)f('wert','einfluss:'+id,'braucht amt, chef oder kandidat');if(w.goldJeStaerke&&!(w.goldMax>0&&w.goldMax<=150))f('wert','einfluss:'+id,'Gold gedeckelt (1–150, wie Hehlergold)');
  if(w.gefallen&&!(w.gefallen>0&&w.gefallen<=100&&w.gefallenTage>0))f('wert','einfluss:'+id,'Gefälligkeit 1–100 mit Tagen')});
 var B=D.buch||{};if(!liste(B.vorlagen).length)f('liste','buch:vorlagen','keine Gerüchte der Madam');liste(B.vorlagen).forEach(function(v,i){text('buch:vorlage:'+i,v)});
 Object.keys(D.texte||{}).forEach(function(k){text('texte:'+k,D.texte[k])});Object.keys(D.gruendeEn||{}).forEach(function(k){text('grund:'+k,D.gruendeEn[k])});
 Hw.push({art:'vorschlag',id:'lupbuch',text:'Steuern umleiten und Monopol sind neue kleine Einnahmen (Vorschlag, Regel 11), Gerüchte der Madam vorerst ohne Wirkung'})}
function welt(H,W){var D=X(H);if(!D||!D.beispiel)return;var B=D.beispiel,P=ids(W.personen),t=W.tag|0;
 W.lupanar=JSON.parse(JSON.stringify(B.lupanar||null));W.lupEinladungen=liste(W.lupEinladungen);W.lupEinfluss=W.lupEinfluss||{};
 liste(B.personen).forEach(function(o){if(!P[o.id])W.personen.push(JSON.parse(JSON.stringify(o)))});
 liste(B.geheimnisse).forEach(function(g){W.beziehungen.push({von:'spieler',zu:g.person,art:'geheimnis',wert:Math.min(100,15*g.staerke),bis:t+180,quelle:'lupanar',staerke:g.staerke|0,merkmale:liste(g.merkmale).slice()})});
 liste(W.personen).forEach(function(p){erpressbar(H,W,p)})}
// N10d1 Erpressen: wer eine Lupanar-Seite, aber kein eigenes Geheimnis hat, bekommt das Geheimnis „lupanar“ (Art aus verbinden), damit die Seite erpressbar macht
function erpressbar(H,W,p){var S=root.AT3HANDLUNG_N10D||(typeof module!=='undefined'&&module.exports?(function(){try{return require('./handlungen-n10d.js')}catch(e){return null}})():null);
 if(!S||!H.n10d||!p||p.spieler||!seite(H,W,p.id))return false;if(!S.geheimnis(H,W,p))p.geheimnis='lupanar';return true}
function auftraege(H){var D=X(H);return D&&D.beispiel?liste(D.beispiel.auftraege):[]}

// verbinden: Daten an handlungen.json hängen, beide Handlungen eintragen (nur wenn nicht schon da), lupanar.json merken (Stand, Stufen)
var GE={};
function verbinden(H,D,DL){if(!H||!D)return H;H.lupbuch=D;if(DL)D.lup=DL;if(AUS)return H;H.handlungen=liste(H.handlungen);H.folgenarten=liste(H.folgenarten);var HA=ids(H.handlungen),FA=ids(H.folgenarten);
 liste(D.handlungen).forEach(function(h){if(!HA[h.id])H.handlungen.push(JSON.parse(JSON.stringify(h)))});liste(D.folgenarten).forEach(function(a){if(!FA[a.id])H.folgenarten.push(JSON.parse(JSON.stringify(a)))});
 Object.keys(D.gruendeEn||{}).forEach(function(k){GE[k]=D.gruendeEn[k]});
 var GA=H.n10d&&H.n10d.geheimnis;if(GA&&D.geheimnisArt){GA.arten=liste(GA.arten);if(!ids(GA.arten).lupanar)GA.arten.push(JSON.parse(JSON.stringify(D.geheimnisArt)))}return H}   // N10d1: Art „lupanar“
function anmelden(){nach();var reg=HD&&HD.erweitere;if(AUS||!reg)return false;
 [['einladen',EIN],['einfluss',DRU]].forEach(function(x){var e={};Object.keys(x[1]).forEach(function(k){e[k]=x[1][k]});e.grundEn=GE;e.anwendenFolge=anwendenFolge;
  e.wege=function(H){return wege(H,x[0])};e.frage=function(H){return ((X(H)||{})[x[0]]||{}).frage||''};if(x[0]==='einladen'){e.pruefen=pruefen;e.welt=welt;e.auftraege=auftraege}reg(x[0],e)});return true}
anmelden();

// ---------- N10e3b: Anschluss im Spiel (Hauptkern). o = {json(pfad), befehl(art, wert), lupanar() = Meldung des Weltkerns}
var SP={o:null,D:null,DL:null,L:null,W:null,V:null,P:null,T:null};
function key(v,q){return (v.k|0)+':'+q.nr}
function meldung(){var m=SP.o&&SP.o.lupanar&&SP.o.lupanar();return m&&m.buch?m:null}
function texte(){var DW=root.AT3DWI,T=DW&&DW._ui&&DW._ui.T;if(!T||!SP.D)return;Object.keys(SP.D.texte||{}).forEach(function(k){if(!(k in T))T[k]=SP.D.texte[k]})}
// kleine Welt von Deal with it: Lupanar (Stufe, offen), Seiten (aus dem Profil der Person, dealwithit.js an), Einladungen und Verärgerte
function weltDazu(W,Dw,v){if(SP.W&&SP.W!==weltDazu)SP.W(W,Dw,v);var m=meldung(),H=root.AT3DWI&&root.AT3DWI._ui.H;if(!m||!v||v.k==null||!H||!H.lupbuch)return W;
 var t=W.tag|0,B=m.buch,E=H.lupbuch.einfluss||{};W.lupanar={stufe:m.stufe|0,offen:!!m.offen};W.lupEinladungen=liste(W.lupEinladungen);W.lupEinfluss=W.lupEinfluss||{};
 liste(W.personen).forEach(function(q){if(q.nr==null)return;var k=key(v,q),md=B.meid[k],iv=B.inv[k],lg=q.p&&q.p.dwi&&q.p.dwi.lup;
  if(md>t)q.meidetBis=md;if(iv&&iv[1]>t)W.lupEinladungen.push({person:q.id,weg:'',promille:0,bis:iv[1]});
  if(lg&&lg.staerke>0&&!(md>t)){W.beziehungen.push({von:'spieler',zu:q.id,art:'geheimnis',wert:Math.min(100,lg.staerke*(E.wertJeStaerke|0||15)),bis:t+(lg.tage|0),quelle:'lupanar',staerke:lg.staerke|0,merkmale:liste(lg.ids)});erpressbar(H,W,q)}});return W}
// nach dem Befehl dwi (gleiche Kennung q): lupBuch an den Weltkern. Erpressen einer Person mit Lupanar-Seite macht sie ebenfalls verärgert.
function vorBefehl(v,R,W,auf,w){if(SP.V&&SP.V!==vorBefehl)SP.V(v,R,W,auf,w);if(SPIEL_AUS||!R||!R.ok||!SP.o||!auf||!auf.ziel||auf.ziel.art!=='person')return;var h=auf.handlung,H=root.AT3DWI._ui.H;
 if(['einladen','einfluss','erpressen'].indexOf(h)<0||!H||!H.lupbuch)return;var P=ids(W.personen),q=P[auf.ziel.id];if(!q||q.nr==null)return;var t=W.tag|0,b={q:w.q,k:v.k|0,nr:q.nr};
 if(h==='einladen'){var wg=weg(H,'einladen',auf.art);if(!wg)return;b.a='inv';b.w=Math.max(1,wege(H,'einladen').indexOf(wg)+1);b.pm=wg.promille|0;b.bis=t+(H.lupbuch.einladen.tage|0)}
 else if(h==='einfluss'){var S=seite(H,W,q.id),wd=weg(H,'einfluss',auf.art);if(!S||!wd)return;b.a='druck';b.bis=t+(H.lupbuch.einfluss.meiden|0);var g=gold(wd,S);if(g)b.gold=Math.min(150,g);if(wd.einfluss)b.einfl=Math.min(20,wd.einfluss|0)}
 else{if(!seite(H,W,q.id))return;b.a='erp';b.bis=t+(H.lupbuch.einfluss.meiden|0)}
 setTimeout(function(){SP.o.befehl('lupBuch',b)},0)}   // erst nach dem Befehl dwi (spiel.js schickt ihn gleich nach diesem Haken)
// Profilzeile: eingeladen / meidet
function personZeile(p,tag){var s=SP.P?SP.P(p,tag):'',l=p&&p.dwi&&p.dwi.lup,x=[],DW=root.AT3DWI,tx=function(a,w){var r=(DW._ui.T||{})[a]||'';for(var n in w)r=r.split('{'+n+'}').join(w[n]);return r};
 if(SPIEL_AUS||!l)return s;if(l.inv>0)x.push(tx('dwi.lup.eingeladen',{tage:l.inv}));if(l.meid>0)x.push(tx('dwi.lup.meidet',{tage:l.meid}));   // aus dem Profil (dealwithit.js an)
 return x.length?(s?s+' ':'')+x.join(' '):s}
function haken(){var DW=root.AT3DWI;if(!DW)return false;if(DW.weltDazu!==weltDazu){SP.W=DW.weltDazu||null;DW.weltDazu=weltDazu}if(DW.vorBefehl!==vorBefehl){SP.V=DW.vorBefehl||null;DW.vorBefehl=vorBefehl}
 if(DW.personZeile!==personZeile){SP.P=DW.personZeile;DW.personZeile=personZeile}return true}
// spiel(o): nach dealwithit.js (und sabotagefolgen.js) aus spiel.js, bei jedem Öffnen; Haken neu setzen, falls ein anderer Teil sie überschrieben hat
function daten(json){return SP.L||(SP.L=Promise.all([json('daten/lupanarbuch.json'),json('daten/lupanar.json')]).then(function(d){SP.D=d[0];SP.DL=d[1];return SP.D},function(x){SP.L=null;throw x}))}
function spiel(o){if(SPIEL_AUS)return Promise.resolve(false);SP.o=o;nach();anmelden();return daten(o.json).then(function(){var DW=root.AT3DWI;if(!DW||!DW._ui||!DW._ui.H)return false;
 if(!DW._ui.H.lupbuch||!ids(DW._ui.H.handlungen).einladen)verbinden(DW._ui.H,JSON.parse(JSON.stringify(SP.D)),SP.DL);texte();return haken()})}
// Buch an der Lupanar-Karte: el = Behälter, m = Meldung des Weltkerns, t = Spieltexte (für den Knopf), esc
function buchZeigen(el,m,json,esc){if(SPIEL_AUS||!el||!m||!m.buch)return Promise.resolve(false);return daten(json).then(function(D){var T=D.texte||{};
 function t(k,w){var x=T[k]||k;for(var n in w||{})x=x.split('{'+n+'}').join(w[n]);return x}el.innerHTML=buchHtml(buch(D,m.buch,t),t,esc);el.hidden=false;return true})}

var N={AUS:AUS,SPIEL_AUS:SPIEL_AUS,spiel:spiel,buchZeigen:buchZeigen,weltDazu:weltDazu,vorBefehl:vorBefehl,personZeile:personZeile,haken:haken,_sp:SP,IDS:IDS,verbinden:verbinden,erpressbar:erpressbar,anmelden:anmelden,wege:wege,weg:weg,seite:seite,eingeladen:eingeladen,standVon:standVon,gold:gold,anwendenFolge:anwendenFolge,
 geruechte:geruechte,buch:buch,buchHtml:buchHtml,EIN:EIN,DRU:DRU};
if(typeof module!=='undefined'&&module.exports)module.exports=N;else root.AT3LUPBUCH=N;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
