// WAS DIE DATEI TUT: Lupanar „The Velvet Lupanar“ von Arena Theory 3.0, Teil N10e2a (baut auf N10e1 Gebäude und Bild auf): Gäste aus der Rangordnung nach Stufe des Hauses,
// Einnahmen wie eine Bude (Gold je Gast nach Stand), Haltung des Gastes und Einfluss des Ludus über seinen Ort steigen leicht, jeder wichtige Gast legt ein Geheimnis an
// (Beziehung „geheimnis“ vom Spieler, damit erpressbar wie N10d1). N10e3a: gezielt Eingeladene (W.lupEinladungen) kommen eher und zuerst, ihr Besuch legt immer ein
// Geheimnis an; Buch „The Discreet Ledger“ und Handlungen in lupanarbuch.js. Daten in daten/lupanar.json.
// Rahmen (AT3_NEUAUSRICHTUNG 3.2): alles bleibt abstrakter Spielzustand, nur Erwachsene, keine Einzelheiten, der Spott gilt den feinen Herren.
// Spielerschutz (E15): eigene Personen sind nie Gast, keine Feindschaft, nichts gegen den Spieler. Reine Rechnung ohne Zufall und ohne Bildschirm (fest aus Seed, Tag, Person),
// läuft in Node, im Editor und im Weltkern (Anschluss im Spiel, Bauen auf dem Gelände: N10e2b). Kosten je Spieltag nur je Kandidat (Leute der nahen Orte), nie je Weltgröße.
// Notausschalter ?n10e2=0: keine Gäste, kein Gold, kein Geheimnis; Editor zeigt den Abschnitt nicht.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n10e2=0/.test(root.location.search||''));
function liste(x){return Array.isArray(x)?x:[]}
function ids(L){var m={};liste(L).forEach(function(x){if(x&&x.id!=null)m[x.id]=x});return m}
function kopie(o){return JSON.parse(JSON.stringify(o))}
function lebt(p,tag){return !!p&&!(p.tot>0&&p.tot<=tag)}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function hash(s){s=String(s);var h=0x811c9dc5;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
function fuell(t,w){return String(t||'').replace(/\{(\w+)\}/g,function(m,k){return w[k]!=null?w[k]:m})}
function stufeVon(D,s){return liste(D&&D.stufen).filter(function(x){return x.stufe===(s|0)})[0]||null}

// ---------- Stand eines Kandidaten: aus der Rangordnung (Rang des höchsten Amts) oder aus dem Vermögen; p.stand gewinnt, wenn gesetzt
function standVon(D,p,rang){var G=D.gaeste||{},s=0;if(p.stand>0)s=p.stand|0;else{liste(G.vermoegenStand).forEach(function(v){if((p.vermoegen|0)>=v)s++})}
 liste(G.rangStand).forEach(function(r){if((rang|0)>=r[0]&&s<r[1])s=Math.max(s,r[1])});return Math.max(1,Math.min(6,s))}
// Merkmale für die Stärke des Geheimnisses: Feld der Person (true/false) oder fest aus Seed, Ort und Person (Vorschlag: anteil %)
function merkmale(D,W,p){var M=liste(((D||{}).geheimnis||{}).merkmale),R=[];
 M.forEach(function(m,i){var v=p[m.id];if(v==null){var h=mix(hash((W.seed>>>0)+'|lup|'+m.id+'|'+(p.ort||'')+'|'+(p.nr!=null?p.nr:p.id)));v=(p.alter|0)>=(m.abAlter|0)&&h%100<(m.anteil|0)}if(v)R.push(m.id)});return R}

// ---------- Kandidaten: lebende Erwachsene, nicht eigene Leute, nicht gerade verärgert (meidetBis aus N10e3), mit Stand und Rang. orte = erlaubte Orte (leer = alle).
// rangliste = Ergebnis von dem Handlungskern rangordnung (Rang je Person); fehlt sie, zählt nur das Vermögen.
function kandidaten(D,W,rangliste,orte){var G=D.gaeste||{},tag=W.tag|0,R={},O=null;liste(rangliste).forEach(function(r){R[r.id]=r});
 if(liste(orte).length){O={};orte.forEach(function(o){O[o]=1})}
 var L=[];liste(W.personen).forEach(function(p){if(!lebt(p,tag)||p.spieler||p.id==='spieler')return;if((p.alter|0)<(G.minAlter|0))return;if((p.meidetBis|0)>tag)return;
  if(O&&!O[p.ort])return;var r=R[p.id],rang=r?r.rang|0:0,st=standVon(D,p,rang);if(st<(G.minStand|0))return;
  L.push({id:p.id,name:p.name,ort:p.ort||'',stand:st,rang:rang,amt:r?r.amt:'',herrscher:rang>=(G.herrscherRang|0)&&(G.herrscherRang|0)>0,wichtig:!!r||st>=(G.wichtigAbStand|0)})});
 L.sort(function(a,b){return a.id<b.id?-1:a.id>b.id?1:0});return L}
function darf(D,S,k){return k.herrscher?!!S.herrscher:k.stand<=(S.maxStand|0)}

// ---------- ein Spieltag. haus = {stufe, besuche:{pid:n}} (wird nicht verändert). Ergebnis: neue Welt (Kopie), neue Besuche, Gäste, Gold, Geheimnisse, Sätze.
// Gold geht an W.spieler.gold (im Spiel die Kasse des Parks), Haltung klemmt an H.grenzen (der Handlungsdaten), Einfluss je Ort in W.lupEinfluss.
function tag(D,W,haus,opt){opt=opt||{};var S=stufeVon(D,haus&&haus.stufe),X=kopie(W),tg=X.tag|0,B=kopie((haus&&haus.besuche)||{});
 var aus={welt:X,besuche:B,gaeste:[],gold:0,geheimnisse:[],saetze:[],eingeladen:[]};if(AUS||!D||!S)return aus;
 var G=D.gaeste||{},Pr=D.preis||{},E=D.einfluss||{},GH=D.geheimnis||{},P=ids(X.personen),gr=(opt.grenzen||{}).haltung||[-100,100];
 var K=kandidaten(D,X,opt.rangliste,opt.orte).filter(function(k){return darf(D,S,k)});
 // N10e3a: Einladungen (X.lupEinladungen [{person, promille, bis}]): Würfel mindestens promille, eingeladene Gäste zuerst und immer wichtig (Geheimnis)
 var INV={};X.lupEinladungen=liste(X.lupEinladungen).filter(function(e){return (e.bis|0)>tg});X.lupEinladungen.forEach(function(e){INV[e.person]=e});
 // Würfel fest aus Seed, Tag und Person; Stammgäste öfter (Bonus je früherem Besuch, gedeckelt)
 var W2=[];K.forEach(function(k){var pm=(k.herrscher?G.promille.herrscher:G.promille[k.stand])|0;pm+=Math.min(G.stammMax|0,(B[k.id]|0)*(G.stammJeBesuch|0));
  var iv=INV[k.id];if(iv){pm=Math.max(pm,iv.promille|0);k.eingeladen=1;k.wichtig=true}
  var h=mix(hash((X.seed>>>0)+'|lup|'+tg+'|'+k.id));if(h%1000<pm)W2.push({k:k,h:h})});
 W2.sort(function(a,b){return ((b.k.eingeladen|0)-(a.k.eingeladen|0))||(b.k.wichtig-a.k.wichtig)||(a.h-b.h)});W2=W2.slice(0,S.plaetze|0);   // Plätze voll: Eingeladene, dann wichtige Gäste zuerst
 var KAM={};W2.forEach(function(w){if(w.k.eingeladen)KAM[w.k.id]=1});X.lupEinladungen=X.lupEinladungen.filter(function(e){return !KAM[e.person]});aus.eingeladen=Object.keys(KAM).sort();
 X.beziehungen=liste(X.beziehungen);X.lupEinfluss=X.lupEinfluss||{};
 W2.forEach(function(w){var k=w.k,p=P[k.id],pr=(k.herrscher?Pr.herrscher:Pr[k.stand])|0;aus.gold+=pr;B[k.id]=(B[k.id]|0)+1;
  p.haltung=Math.max(gr[0],Math.min(gr[1],(p.haltung|0)+((k.wichtig?E.haltungWichtig:E.haltung)|0)));
  var g={id:k.id,name:k.name,ort:k.ort,stand:k.stand,herrscher:k.herrscher,wichtig:k.wichtig,eingeladen:k.eingeladen|0,preis:pr};aus.gaeste.push(g);
  aus.saetze.push(fuell((D.texte||{})['lup.gast'],{name:k.name,stufe:S.name}));
  if(!k.wichtig)return;
  if(k.ort){var e=X.lupEinfluss[k.ort]|0;X.lupEinfluss[k.ort]=Math.min(E.ortMax|0,e+(E.ort|0))}
  var mm=merkmale(D,X,p),MS=ids(GH.merkmale),st=(S.geheimnis|0);mm.forEach(function(m){st+=MS[m].staerke|0});
  var wert=Math.min(GH.wertMax|0,st*(GH.wertJeStaerke|0)),bis=tg+(GH.tage|0),alt=X.beziehungen.filter(function(b){return b.von==='spieler'&&b.zu===k.id&&b.art===GH.beziehung})[0];
  if(alt){alt.wert=Math.max(alt.wert|0,wert);alt.bis=Math.max(alt.bis|0,bis);alt.staerke=Math.max(alt.staerke|0,st);alt.merkmale=liste(alt.merkmale).concat(mm.filter(function(m){return liste(alt.merkmale).indexOf(m)<0}))}
  else X.beziehungen.push({von:'spieler',zu:k.id,art:GH.beziehung,wert:wert,bis:bis,quelle:'lupanar',staerke:st,merkmale:mm.slice()});   // N10e3a: Stärke und Merkmale für den Druck aus dem Buch
  var haus_=opt.haus||'The Velvet Lupanar',sz=mm.length?fuell(GH.en_merkmal,{name:k.name,haus:haus_,merkmale:mm.map(function(m){return MS[m].en}).join(' and ')}):fuell(GH.en,{name:k.name,haus:haus_});
  g.geheimnis={staerke:st,merkmale:mm,wert:wert,bis:bis,text:sz};aus.geheimnisse.push({person:k.id,name:k.name,tag:tg,stufe:S.stufe,staerke:st,merkmale:mm,text:sz})});
 if(X.spieler)X.spieler.gold=(X.spieler.gold|0)+aus.gold;
 aus.saetze.push(aus.gaeste.length?fuell((D.texte||{})['lup.tag'],{n:aus.gaeste.length,gold:aus.gold}):(D.texte||{})['lup.leer']||'');return aus}
// mehrere Spieltage hintereinander (Editor, Test): Welt, Besuche und Summen laufen weiter
function tage(D,W,haus,n,opt){var X=W,B=(haus&&haus.besuche)||{},R={gaeste:[],gold:0,geheimnisse:[],welt:W,besuche:B};
 for(var i=0;i<(n|0);i++){var r=tag(D,X,{stufe:haus.stufe,besuche:B},opt);R.gaeste=R.gaeste.concat(r.gaeste.map(function(g){g.tag=X.tag|0;return g}));R.gold+=r.gold;R.geheimnisse=R.geheimnisse.concat(r.geheimnisse);
  X=r.welt;B=r.besuche;X.tag=(X.tag|0)+1}R.welt=X;R.besuche=B;return R}

// ---------- Prüfer: Daten. f(art,id,text) wie dem Handlungskern; PO für verbotene Wörter, K für die Beziehungsart
function pruefen(D,K,ctx,PO){var F=[],Hw=[];function f(a,i,t){F.push({art:a,id:i,text:t})}ctx=ctx||{};
 if(!D||D.format!==1){f('format','lupanar','Format 1 erwartet');return{fehler:F,hinweise:Hw}}
 var S=liste(D.stufen);if(S.length!==3)f('liste','stufen','genau 3 Stufen (N10e1)');
 S.forEach(function(s,i){var id='stufe:'+s.stufe;if(s.stufe!==i+1)f('wert',id,'Stufen 1–3 in Reihenfolge');if(!(s.plaetze>0))f('wert',id,'Plätze > 0');
  if(!(s.maxStand>=((D.gaeste||{}).minStand|0)&&s.maxStand<=6))f('wert',id,'höchster Stand zwischen Mindeststand und 6');if(i&&s.maxStand<S[i-1].maxStand)f('wert',id,'höhere Stufe darf keine Ränge verlieren');
  if(!(s.geheimnis>0))f('wert',id,'Geheimnisstärke > 0');if(s.herrscher&&s.stufe!==3)Hw.push({art:'hinweis',id:id,text:'Herrscher schon vor der Suite'})});
 var G=D.gaeste||{};if(!((G.minStand|0)>=3))f('wert','gaeste:minStand','Gäste erst ab Stand 3 (Craftsfolk)');if(!((G.minAlter|0)>=18))f('wert','gaeste:minAlter','nur Erwachsene (18+)');
 if(liste(G.vermoegenStand).length!==6)f('liste','gaeste:vermoegenStand','6 Schwellen (Stand 1–6)');
 [3,4,5,6].forEach(function(s){if(!(G.promille&&G.promille[s]>=0&&G.promille[s]<=1000))f('wert','gaeste:promille:'+s,'0–1000 ‰');if(!((D.preis||{})[s]>=0))f('wert','preis:'+s,'Preis fehlt')});
 var E=D.einfluss||{};if((E.haltung|0)<0||(E.haltungWichtig|0)<0||(E.ort|0)<0)f('wert','einfluss','Besuche dürfen Haltung und Einfluss nicht senken');
 var GH=D.geheimnis||{},BA=ids(K&&K.beziehungsarten);if(K&&!BA[GH.beziehung])f('verweis','geheimnis','unbekannte Beziehungsart '+GH.beziehung);
 if(!(GH.tage>0&&GH.wertJeStaerke>0&&GH.wertMax>0))f('wert','geheimnis','Tage, Wert je Stärke und Höchstwert > 0');
 var s0={};liste(GH.merkmale).forEach(function(m){if(s0[m.id])f('id','merkmal:'+m.id,'doppelt');s0[m.id]=1;if(!m.de||!m.en)f('text','merkmal:'+m.id,'Text fehlt');if(!(m.staerke>0))f('wert','merkmal:'+m.id,'Stärke > 0')});
 var kd=ids(GH.merkmale).kandidat;if(kd&&liste(GH.merkmale).some(function(m){return m.id!=='kandidat'&&m.staerke>=kd.staerke}))Hw.push({art:'hinweis',id:'merkmal:kandidat',text:'Kandidat sollte am stärksten sein'});
 [GH.en,GH.en_merkmal].concat(Object.keys(D.texte||{}).map(function(k){return D.texte[k]})).forEach(function(t,i){if(!t)f('text','text:'+i,'englischer Text fehlt');
  else if(PO&&ctx.verboten){var v=PO.verboten(ctx.verboten,t);if(v.length)f('verboten','text:'+i,'verbotenes Wort: '+v.join(', '))}});
 if(GH.frei===false)Hw.push({art:'vorschlag',id:'lupanar',text:'Zahlen sind Vorschläge, noch nicht freigegeben (Regel 11)'});return{fehler:F,hinweise:Hw}}

// ---------- Prüffall: Prüfwelt aus dem Handlungskern (HD.welt) plus eigene Personen, jede Stufe einige Tage, gegen die Erwartung und den Spielerschutz
function pruefeBeispiel(D,HD,H,N,K,ctx){var B=(D||{}).beispiel||{},F=[],E=[];function f(i,t){F.push({art:'beispiel',id:i,text:t})}
 if(!HD)return{fehler:[{art:'beispiel',id:'lupanar',text:'dem Handlungskern fehlt'}],ergebnisse:E};
 var W0=HD.welt(H,N,K,ctx);W0.seed=W0.seed||563520;liste(B.personen).forEach(function(p){W0.personen.push(kopie(p))});var RL=HD.rangordnung(K,W0,ctx),P0=ids(W0.personen);
 liste(B.faelle).forEach(function(c){var R=tage(D,W0,{stufe:c.stufe},c.tage,{rangliste:RL,grenzen:H.grenzen}),S=stufeVon(D,c.stufe)||{},x=c.erwartet||{};
  var ms=0,hr=false,sum=0;R.gaeste.forEach(function(g){var p=P0[g.id];if(!g.herrscher)ms=Math.max(ms,g.stand);if(g.herrscher)hr=true;sum+=g.preis;
   if(!p||p.spieler)f(c.id,'eigene Person als Gast: '+g.id);else if((p.alter|0)<18)f(c.id,'nicht erwachsen: '+g.id);if(g.geheimnis&&!g.wichtig)f(c.id,'Geheimnis von unwichtigem Gast')});
  var st=R.geheimnisse.reduce(function(m,g){return g.staerke>m.s?{s:g.staerke,p:g.person}:m},{s:0,p:''});
  var r={id:c.id,stufe:c.stufe,name:S.name,tage:c.tage,gaeste:R.gaeste.length,gold:R.gold,maxStand:ms,herrscher:hr,geheimnisse:R.geheimnisse.length,stark:st.p,staerke:st.s,
   namen:R.gaeste.map(function(g){return g.name}).filter(function(n,i,a){return a.indexOf(n)===i})};E.push(r);
  if(sum!==R.gold)f(c.id,'Gold ist nicht die Summe der Preise');if(R.gold!==(R.welt.spieler.gold|0)-(W0.spieler.gold|0))f(c.id,'Kasse stimmt nicht');
  if(x.gaesteMin!=null&&r.gaeste<x.gaesteMin)f(c.id,'erwartet mindestens '+x.gaesteMin+' Gäste, ist '+r.gaeste);if(x.maxStand!=null&&ms>x.maxStand)f(c.id,'Gast über Stand '+x.maxStand);
  if(x.herrscher!=null&&hr!==x.herrscher)f(c.id,'Herrscher erwartet '+x.herrscher+', ist '+hr);if(x.geheimnisse!=null&&r.geheimnisse!==x.geheimnisse)f(c.id,'Geheimnisse erwartet '+x.geheimnisse+', ist '+r.geheimnisse);
  if(x.geheimnisseMin!=null&&r.geheimnisse<x.geheimnisseMin)f(c.id,'erwartet mindestens '+x.geheimnisseMin+' Geheimnisse');if(x.starkVon&&st.p!==x.starkVon)f(c.id,'stärkstes Geheimnis erwartet von '+x.starkVon+', ist '+(st.p||'niemand'));
  if(HD.pruefeSchutz)HD.pruefeSchutz(H,W0,R.welt).forEach(function(s){F.push(s)})});
 return{fehler:F,ergebnisse:E}}

var L={AUS:AUS,stufeVon:stufeVon,standVon:standVon,merkmale:merkmale,kandidaten:kandidaten,tag:tag,tage:tage,pruefen:pruefen,pruefeBeispiel:pruefeBeispiel};
if(typeof module!=='undefined'&&module.exports)module.exports=L;else root.AT3LUPANAR=L;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
