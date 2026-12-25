// WAS DIE DATEI TUT: Stadtansicht „The Pecking Order“ (AT3 Schritt N9b): beim Antippen eines Orts zuerst der Chef mit Leiste „Answers to“, darunter die Zweige
// (Administration, Economy, Military, Faith, Underworld und der vorbereitete Unterordner Street), darin die Unterzweige, alle Gebäude des Orts und in jedem Gebäude
// alle Leute (Leiter, Vorarbeiter, Arbeiter seitenweise je 20). Oben ein Pfad zum Zurückspringen und ein Knopf Zurück. Personen als kurze Zeile, angetippt ihr Profil mit Figur (N9c).
// Daten: stadtleute.js im Weltkern über KERN.leute (Fragen ort, geb, seite); hier nur Anzeige. Street ist leer vorbereitet (Bettler, Hunde, Straßentiere kommen
// als echte Figuren, sobald Stadtfiguren laufen). „Answers to“: Arbeiter → Vorarbeiter (reihum nach Nummer, Vorschlag Regel 11) → Leiter → Chef → Herr und Herrschaften.
// Kerne: Rechnung im Weltkern, Hauptkern baut nur die sichtbare Seite (höchstens 20 Zeilen). Texte: sprache/leute-en.json, erst beim ersten Öffnen geladen.
// N9a2: im Profil der Wohnort (Haus antippbar, Knopf „Show home“ über o.zeigeHeim in spiel.js), Ansicht „haus“ mit allen Bewohnern (aus dem Weltkern, Frage haus),
// geöffnet über das Profil oder direkt beim Antippen eines Wohnhauses im Stadtbild (o.haus vom Bildkern). Notausschalter ?n9a2=0 (kein Wohnort, keine Hausansicht).
// N9c: Profil mit Gesicht und Figur aus 1.0 (Kampfkern KK.leutebild, Bild je Person gemerkt, höchstens 32), Werte wie beim Gladiator und Satz mit schwarzem Humor
// (stadtfigur.js). Notausschalter ?n9c=0: Profil wie N9b.
// GS3a: statt Porträt und kleiner Figur steht im Profil die sprechende Nahaufnahme aus 1.0 (nahaufnahme.js, gezeichnet im Kampfkern KK.nahbild, erst beim Antippen
// geladen, Schluss beim Verlassen des Profils), Talent als eigene Zeile neben „Station“. Notausschalter ?gs3=0: Profil wie GS1 (Porträt mit Abzeichen und Figur).
// GS3c: in jeder Personenzeile (Ort, Gebäude, Haus, Herrschaft) ein Minibild (80 × 100 aus KK.leutebild, klein gezeigt), nur für die sichtbare Seite, gemerkt, in Schritten zu 4
// mit Ersatzbild; Antippen öffnet das Profil mit Nahaufnahme. Auch für den Crowd Ledger (minibilder, werkzeug, oeffnen mit o.person). Notausschalter ?gs3c=0 (oder ?gs3=0).
// N18c5: Städte mit Town Arena (ab Größe 5) zeigen im Kopf und im Gebäude Town Arena Ruf, laufende Züge und „Compete at the Town Arena“ (fremdarena-ui.js über o.fa).
// N10a2: Knopf „Deal with it“ an Ort, Gruppe (Unterzweig), Gebäude und Person (dealwithit.js, über o.dwi aus spiel.js), Ortsbilanz im Kopf, Ruf und Haltung im Profil.
// N9d: Herrschaften über mehrere Orte (reichsleute.js im Weltkern, Frage reich/ortreich): Ansicht „reich“ eine Ebene höher mit Herrscher, Hof (eigene Verwaltung),
// Ästen zu Vasallen und Unter-Einheiten und den Orten der Einheit; „Answers to“ antippbar. Vom Kaiser bis zum Arbeiter durchklickbar: Orte öffnen die Stadtansicht,
// jeder Eintrag merkt seinen Ort (x.c), beim Zurückspringen wird der Ort neu geholt. Notausschalter ?n9d=0 (Ansicht wie N9b).
// NA8: Knopf „Send someone tonight“ im Profil (nachtbuch.js), Notausschalter ?na8=0.
// SD6: im Profil auch der Arbeitsplatz („Works at“, Knopf „Show work“) und der Schlafplatz auf der Straße („Show the spot“); in der Karte angetippte Werkstätten öffnen ihre Leute (o.haus {id, q}),
// das Schild über dem Haus nennt Gebäude und Leute (o.schild).
// Kosten: hängen nur vom angetippten Ort ab (Überblick einmal je Öffnen, Seiten bei Bedarf), nie von der Weltgröße. Notausschalter ?n9b=0: kein Knopf, nichts geladen.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n9b=0/.test(root.location.search||'')),WAUS=!!(root.location&&/[?&]n9a2=0/.test(root.location.search||'')),RAUS=!!(root.location&&/[?&]n9d=0/.test(root.location.search||'')),NAUS=!!(root.location&&/[?&]gs3=0/.test(root.location.search||''));
var MNAUS=NAUS||!!(root.location&&/[?&]gs3c=0/.test(root.location.search||''));   // GS3c: ?gs3c=0 nur die Minibilder aus
var SEITE=20, HAUPT=['administration','economy','military','faith','underworld','street'];
var STRASSE=['street/beggars','street/animals'];   // vorbereitet: noch keine Bewohner (laufende Figuren später)

// ── reine Rechnung (auch in Node prüfbar) ──
// Zweige aus dem Überblick (stadtleute ueberblick mit mitKopf): je Hauptzweig Gebäude, Leute, Unterzweige mit Gebäudenummern in Listenreihenfolge
function zweige(ort){var Z={},i;HAUPT.forEach(function(h){Z[h]={id:h,geb:0,leute:0,unter:[],u:{}}});
 for(i=0;i<ort.geb.length;i++){var g=ort.geb[i],h=String(g.zweig).split('/')[0],z=Z[h];if(!z)continue;var u=z.u[g.zweig];
  if(!u){u=z.u[g.zweig]={id:g.zweig,geb:0,leute:0,liste:[]};z.unter.push(u)}u.geb++;u.leute+=1+g.plaetze;u.liste.push(g.nr);z.geb++;z.leute+=1+g.plaetze}
 STRASSE.forEach(function(id){var u={id:id,geb:0,leute:0,liste:[],leer:true};Z.street.u[id]=u;Z.street.unter.push(u)});
 return Z}
// Seite s (ab 0) einer Liste: {von, bis, n (Zahl der Seiten), L}
function seite(L,s){var n=Math.max(1,Math.ceil(L.length/SEITE));s=Math.max(0,Math.min(n-1,s|0));return{s:s,n:n,L:L.slice(s*SEITE,s*SEITE+SEITE)}}
// Wem antwortet Arbeiter j (ab 0) eines Gebäudes? Vorarbeiter reihum (j mod Zahl), sonst der Leiter
function vorgesetzter(gb,j){return gb.vorarbeiter&&gb.vorarbeiter.length?gb.vorarbeiter[j%gb.vorarbeiter.length]:gb.kopf}

// ── Anzeige ──
var T={}, TL=null, GN=null, O=null, EL=null, Z=null, ORT=null, STAPEL=[], GEB={}, FERTIG=0;
function t(k,w){var s=T[k];if(s==null)return O.t(k,w);if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function e(s){return O.esc(s)}
function texte(){return TL||(TL=Promise.all([O.json('sprache/leute-en.json'),O.json('daten/gebaeude.json')]).then(function(d){T=d[0].texte;GN={barracks:'Barracks'};
 (d[1].gebaeude||d[1]).forEach(function(g){GN[g.id]=g.name})},function(x){TL=null;throw x}))}
function gebName(g){return GN[g.id]||g.id}
function gebTitel(g){return g._z>1?t('leute.nummer',{name:gebName(g),n:g._n}):gebName(g)}
// laufende Nummer je Gebäudeart (Bakery No. 2), einmal je Öffnen
function nummern(ort){var n={},i;for(i=0;i<ort.geb.length;i++){var g=ort.geb[i];g._n=n[g.id]=(n[g.id]||0)+1}for(i=0;i<ort.geb.length;i++)ort.geb[i]._z=n[ort.geb[i].id]}
// SD6: Gebäude der Liste zu Art und Nummer im Stadtbild (q ab 0), sonst −1 (Wohnhaus oder erst dazugebaut)
function gebNr(id,q){for(var i=0;i<ORT.geb.length;i++)if(ORT.geb[i].id===id&&ORT.geb[i]._n===q+1)return i;return -1}
function schild(x,L){if(!x.tipp)return;if(O.schild)O.schild(L);if(x.tipp===1){x.tipp=2;setTimeout(function(){if(EL&&!EL.hidden)try{EL.scrollIntoView({block:'start'})}catch(y){}},60)}}   // einmal zu den Leuten rollen
function anzahl(k,n,w){w=w||{};w.n=O.zahl(n);return t(k+(n>1?'':n),w)}
function name(p){if(!p)return '–';var P=O.P;if(!P)return '?';return p.amt&&P.titelName?P.titelName(p,O.t):P.name(p)}
function rolle(p){if(!p)return '';if(p.reich!=null)return p.rolle==='herr'?t('herrschaft.rolle.herr',{name:p.reichName||''}):t('herrschaft.rolle.hof',{amt:t('herrschaft.hof.'+p.hof),name:p.reichName||''});if(p.rolle==='chef')return t('leute.rolle.chef');var g=ORT.geb[p.geb];return t('leute.rolle.'+p.rolle,{geb:g?gebTitel(g):'?'})}
function zeile(p){return t('leute.person',{name:name(p),alter:p.alter,stand:t('leute.stand.'+p.stand),gold:O.zahl(p.gold)})}
function mehr(p){return t('leute.personMehr',{zug:O.t('person.zug.'+p.zug),laster:O.t('person.laster.'+p.laster),arena:O.t('person.arena.'+p.arena)})}
function stil(){if(document.getElementById('leuteStil'))return;var s=document.createElement('style');s.id='leuteStil';
 s.textContent='#leute .pfad{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:4px 0}#leute .pfad button{font:inherit;font-size:17px;background:none;border:0;color:var(--blut);padding:4px 2px;min-height:36px;cursor:pointer;text-decoration:underline}'+
  '#leute .pfad span{color:var(--tinte2)}#leute .antw{background:var(--papier2);color:var(--tinte);padding:4px 8px;margin:4px 0}#leute .reihe{display:block;width:100%;text-align:left;margin:4px 0;font-size:18px}'+
  '#leute .profil{display:flex;gap:10px;align-items:flex-start;margin:6px 0}#leute .profil .bilder{display:flex;gap:6px;align-items:flex-end}#leute .profil canvas{image-rendering:pixelated;border:2px solid var(--tinte2)}'+
  '#leute #leuteFigur{width:72px;height:126px;background:var(--papier2)}#leute #leuteGesicht{width:80px;height:100px}#leute table{border-collapse:collapse;font-size:16px}#leute th{text-align:left;font-weight:normal;color:var(--tinte2);padding:1px 8px 1px 0}'+
  '#leute .profil.nahp{flex-wrap:wrap}#leute .nahl{flex:1 1 280px;max-width:480px}#leute .nah{display:block;width:100%;padding:0;border:0;background:#15110e;cursor:pointer}#leute .nah canvas{display:block;width:100%;height:auto;box-sizing:border-box}#leute .nahp .werte{flex:1 1 200px}#leute .satz .kommt{opacity:.4}'+
  '#leute .antw.rk button{font:inherit;background:none;border:0;color:var(--blut);text-decoration:underline;padding:4px 2px;min-height:36px;cursor:pointer}#leute .werte2{margin:4px 0}#leute .satz{font-style:italic;margin:8px 0}'+
  '#leute .dwi{border:2px solid var(--blut);padding:4px 8px;margin:6px 0;background:var(--papier2)}#leute .dwi ul{margin:4px 0 4px 18px;padding:0}'+
  '#leute .reihe small{display:block;font-size:15px;color:var(--tinte2)}#leute .seiten{display:flex;gap:8px;align-items:center;justify-content:space-between;margin:6px 0}#leute h3{font-family:var(--schrift);font-weight:normal;color:var(--blut);margin:8px 0 2px;font-size:20px}';
 document.head.appendChild(s)}
function rahmen(){if(EL)return EL;stil();EL=document.createElement('section');EL.className='papier';EL.id='leute';EL.hidden=true;
 EL.innerHTML='<div class="kopf"><h2 id="leuteTitel"></h2><span><button class="knopf klein" id="leuteZurueck"></button> <button class="knopf klein" id="leuteZu"></button></span></div><div class="pfad" id="leutePfad"></div><div id="leuteDwi" class="dwi" hidden></div><div id="leuteInhalt"></div>';
 var vor=O.nach||document.getElementById('feld');if(vor&&vor.parentNode)vor.parentNode.insertBefore(EL,vor.nextSibling);else document.body.appendChild(EL);
 EL.addEventListener('click',function(ev){var b=ev.target.closest('[data-l]');if(!b)return;var a=b.dataset.l,v=b.dataset.v;
  if(a==='zu')return zu();if(a==='sprich'){if(root.AT3NAH)root.AT3NAH.sag();return}if(a==='zurueck'){if(STAPEL.length>1){STAPEL.pop();zeigen()}return}
  if(a==='pfad'){STAPEL.length=(+v)+1;return zeigen()}
  if(a==='reich')return geh({art:'reich',u:+v,s:0,sv:0});if(a==='rseite'){STAPEL[STAPEL.length-1].s=+v;return zeigen()}if(a==='rseitev'){STAPEL[STAPEL.length-1].sv=+v;return zeigen()}   // N9d
  if(a==='rort'){var ro=RORT[+v];if(ro)ortWechsel(ro).then(function(ja){if(ja)geh({art:'stadt'})},fehler);return}
  if(a==='zweig')return geh({art:'zweig',h:v});if(a==='unter')return geh({art:'unter',u:v,s:0});if(a==='geb')return geh({art:'geb',nr:+v,s:0});
  if(a==='seite'){STAPEL[STAPEL.length-1].s=+v;return zeigen()}
  if(a==='person'){var q=PERS[+v];if(q)geh({art:'person',p:q.p,ueber:q.ueber})}
  if(a==='dwi'){var dz=DZ[+v];if(dz)dwiOeffnen(dz)}   // N10a2
  if(a==='nacht')return nachtOeffnen();   // NA8
  if(a==='fa')return akAn()?akOeffnen():faOeffnen();   // N18c5, AP5
  if(a==='haus'){var w=WOHN[+v];if(w)geh({art:'haus',id:w.id,q:w.q,s:0})}   // N9a2
  if(a==='heim'){var w2=WOHN[+v];if(w2&&O.zeigeHeim){var bt=b.textContent;b.disabled=true;b.textContent=t('wohn.suche');O.zeigeHeim(O.k,w2,O.punkt,w2.schild).then(function(ja){b.disabled=false;b.textContent=ja?bt:t('wohn.fehlt')})}}});
 return EL}
var NBAUS=!!(root.location&&/[?&]na[0128]?=0(?![0-9])/.test(root.location.search||'')),NBPROBE=!!(root.location&&/[?&]na8=1(?![0-9])/.test(root.location.search||''));      // NA8
var PERS=[], WOHN=[], DZ=[], DWB=false, RORT=[], RC=new Map();
// N9d: Ortsbezug je Eintrag (x.c). Einträge der Herrschaft (reich, Herrscher, Hof) haben keinen.
function ctx(){return{k:O.k,ort:O.ort,kette:O.kette,herr:O.herr,punkt:O.punkt}}
function reichArt(x){return x.art==='reich'||x.art==='person'&&x.p&&x.p.reich!=null}
function geh(x){if(!reichArt(x)){if(!x.c)x.c=ctx();if(x.art!=='haus')x.lab=pfadText(x)}STAPEL.push(x);zeigen()}
// anderen Ort laden (aus der Herrschaft angetippt oder beim Zurückspringen): o = {k, ort, kette, herr, punkt}
function ortWechsel(c){nahZu();var I=document.getElementById('leuteInhalt');if(I)I.innerHTML='<p class="leise">'+e(t('leute.laedt'))+'</p>';
 var alt={k:O.k,ort:O.ort,kette:O.kette,herr:O.herr,punkt:O.punkt};O.k=c.k;O.ort=c.ort;O.kette=c.kette;O.herr=c.herr;O.punkt=c.punkt;
 return frage({frage:'ort',mitKopf:true}).then(function(a){if(O.k!==c.k)return false;ORT=a.ort;nummern(ORT);Z=zweige(ORT);GEB={};return true},function(x){O.k=alt.k;O.ort=alt.ort;O.kette=alt.kette;O.herr=alt.herr;O.punkt=alt.punkt;throw x})}
function nahZu(){if(root.AT3NAH)root.AT3NAH.stopp()}   // GS3a
function zu(){FERTIG++;if(EL)EL.hidden=true;nahZu();dwiZu();STAPEL=[];if(root.AT3SPIEL)root.AT3SPIEL.leute=null}   // FERTIG++ (GK53): was noch lädt, schreibt nicht mehr in das geschlossene Fenster
function kopfAntwort(){var k=O.kette||[];if(!k.length&&!O.herr)return t('leute.niemand');var L=[];if(O.herr)L.push(O.herr);if(k.length&&O.H)L.push(O.H.ketteText(k,O.t));return t('leute.antwortet',{kette:L.join(', ')})}
function antw(L){if(!L.length&&!RAUS&&O.kette&&O.kette.length)return ketteHtml(O.herr?[O.herr]:[],O.kette,0);return '<p class="antw">'+e(L.length?t('leute.antwortet',{kette:L.join(' › ')}):kopfAntwort())+'</p>'}
// N9d: „Answers to“ mit antippbaren Herrschaften (vor = Texte davor, K = Kette als info, ab = erste gezeigte Einheit)
function hName(x){return O.H?O.H.name(x,O.t):'?'}
function ketteHtml(vor,K,ab){var h=vor.map(e),i;for(i=ab;i<K.length;i++)h.push('<button data-l="reich" data-v="'+(K[i].u|0)+'">'+e(hName(K[i]))+'</button>');
 if(!h.length)return '<p class="antw">'+e(t('herrschaft.oberster'))+'</p>';
 var s=t('leute.antwortet',{kette:'\u0001'}).split('\u0001');return '<p class="antw rk">'+e(s[0])+h.join(' › ')+e(s[1]||'')+'</p>'}
function hausTitel(id,qs){return t('leute.nummer',{name:GN[id]||id,n:qs.map(function(q){return q+1}).join(', ')})}
function pfadText(x){if(x.lab)return x.lab;if(x.art==='reich'){var rr=RC.get(x.u);return rr?hName(rr.einheit):'…'}if(x.art!=='person'&&x.c&&x.art==='stadt')return x.c.ort;if(x.art==='haus')return x.M!=null?hausTitel(x.id,x.L||[x.m]):hausTitel(x.id,[x.q]);if(x.art==='stadt')return O.ort;if(x.art==='zweig')return t('leute.zweig.'+x.h);if(x.art==='unter')return t('leute.unter.'+x.u);
 if(x.art==='geb')return gebTitel(ORT.geb[x.nr]);if(x.art==='person')return name(x.p);return '?'}
function pfad(){var h='';STAPEL.forEach(function(x,i){if(i)h+='<span>›</span>';h+=i<STAPEL.length-1?'<button data-l="pfad" data-v="'+i+'">'+e(pfadText(x))+'</button>':'<span>'+e(pfadText(x))+'</span>'});return h}
function reihe(a,v,kopf,klein){return '<button class="knopf reihe" data-l="'+a+'" data-v="'+e(v)+'">'+e(kopf)+(klein?'<small>'+e(klein)+'</small>':'')+'</button>'}
function personReihe(p,ueber){var i=PERS.length;PERS.push({p:p,ueber:ueber});if(!miniAn(O))return reihe('person',i,zeile(p),rolle(p));
 return '<button class="knopf reihe mitbild" data-l="person" data-v="'+i+'"><canvas class="mini" width="80" height="100" data-mi="'+i+'" aria-hidden="true"></canvas><span>'+e(zeile(p))+'<small>'+e(rolle(p))+'</small></span></button>'}
// GS3c: Seite einsetzen, dann die Minibilder der gezeigten Personen (nur diese Seite)
function zeig(I,h,nr){I.innerHTML=h;if(!miniAn(O))return;var L=[];I.querySelectorAll('canvas.mini[data-mi]').forEach(function(c){var q=PERS[+c.dataset.mi];if(q)L.push({cv:c,p:q.p,name:name(q.p)})});
 if(L.length)minibilder(O,L,function(){return nr===FERTIG&&EL&&!EL.hidden}).then(function(m){if(root.AT3SPIEL&&root.AT3SPIEL.leute&&nr===FERTIG)root.AT3SPIEL.leute.mini=m})}
function blaettern(S){if(S.n<2)return '';return '<div class="seiten"><button class="knopf klein" data-l="seite" data-v="'+(S.s-1)+'"'+(S.s?'':' disabled')+'>'+e(t('leute.vor'))+'</button><span>'+
 e(t('leute.seite',{s:S.s+1,n:S.n}))+'</span><button class="knopf klein" data-l="seite" data-v="'+(S.s+1)+'"'+(S.s<S.n-1?'':' disabled')+'>'+e(t('leute.nach'))+'</button></div>'}
function chefName(){return name(ORT.chef)}
function zeigen(){var x=STAPEL[STAPEL.length-1];nahZu();var fe=document.getElementById('leuteFa');if(fe&&ORT&&fe.dataset.k!==String(ORT.k)&&root.AT3FREMDARENAUI)root.AT3FREMDARENAUI.zu(fe);   // N18c5: Fenster gehört zu einem anderen Ort
 if(x.c&&ORT&&x.c.k!==ORT.k){var nr0=++FERTIG;return ortWechsel(x.c).then(function(ja){if(ja&&nr0===FERTIG)zeigen()},fehler)}   // N9d: Eintrag aus einem anderen Ort
 var nr=++FERTIG;PERS=[];WOHN=[];DZ=[];RORT=[];
 document.getElementById('leuteTitel').textContent=x.art==='reich'||reichArt(x)?t('herrschaft.titel',{name:x.art==='reich'&&RC.get(x.u)?hName(RC.get(x.u).einheit):x.p&&x.p.reichName||''}):t('leute.titel',{ort:O.ort});
 document.getElementById('leutePfad').innerHTML=pfad();var zb=document.getElementById('leuteZurueck');zb.disabled=STAPEL.length<2;
 var I=document.getElementById('leuteInhalt'),h='';
 if(root.AT3SPIEL)root.AT3SPIEL.leute={k:O.k,pfad:STAPEL.map(function(y){return y.art}),tiefe:STAPEL.length,ansicht:x.art,seite:x.s|0,reich:x.art==='reich'?x.u:null};
 if(x.art==='reich')return reichZeigen(x,nr,I);
 if(x.art==='stadt'){var c=ORT.chef;h+='<h3>'+e(t('leute.kopf'))+'</h3>'+antw([]);
  h+=personReihe(c,[]);var sz=ORT.geb[c.geb];if(!RAUS&&O.kette&&O.kette.length)h+=reihe('reich',O.kette[0].u|0,t('herrschaft.knopf',{name:hName(O.kette[0])}),O.herr||'');h+='<p class="leise">'+e(sz?t('leute.sitz',{geb:gebTitel(sz)}):t('leute.ohneSitz'))+'</p>';
  h+='<p class="leise">'+e(t('leute.zahlen',{leute:O.zahl(ORT.leute),funktion:O.zahl(ORT.funktion),arbeiter:O.zahl(ORT.arbeiter)}))+'</p>';
  if(O.verbote)h+='<div id="leuteBann"></div>';   // N15e2b: Verbote des Orts (verbote-ui.js)
  if(DWB&&ORT.dwi){root.AT3DWI.ortZeilen(ORT.dwi).forEach(function(s){h+='<p class="leise">'+e(s)+'</p>'});if(root.AT3ANGRIFFZUG&&root.AT3SPIEL)root.AT3ANGRIFFZUG.zeilen(root.AT3SPIEL.glad,ORT.k).forEach(function(s){h+='<p class="leise">'+e(s)+'</p>'});if(root.AT3HATZZUG&&root.AT3SPIEL){var GL=root.AT3SPIEL.glad;root.AT3HATZZUG.zeilen(GL,ORT.k,root.AT3SPIEL.tick!=null?root.AT3SPIEL.tick:(GL&&GL.heute|0)*12000).forEach(function(s){h+='<p class="leise">'+e(s)+'</p>'})}h+=dwiKnopf({art:'ort',id:'o'+ORT.k})}   // N10b2: eigene Trupps im Kopf
  h+=faKopf();   // N18c5: Town Arena
  HAUPT.forEach(function(id){var z=Z[id];h+=reihe('zweig',id,t('leute.zweig.'+id),id==='street'?t('leute.zweigZeile',{geb:0,leute:0}):t('leute.zweigZeile',{geb:O.zahl(z.geb),leute:O.zahl(z.leute)}))})}
 else if(x.art==='zweig'){var z=Z[x.h];h+=antw([chefName()])+'<p class="leise">'+e(t('leute.witz.'+x.h))+'</p>';
  if(!z.unter.length)h+='<p class="leise">'+e(t('leute.leer'))+'</p>';
  z.unter.forEach(function(u){h+=reihe('unter',u.id,t('leute.unter.'+u.id),t('leute.zweigZeile',{geb:O.zahl(u.geb),leute:O.zahl(u.leute)}))})}
 else if(x.art==='unter'){var h0=x.u.split('/')[0],u=Z[h0]&&Z[h0].u[x.u];h+=antw([chefName()]);
  if(u&&u.liste.length&&DWB)h+=dwiKnopf({art:'gruppe',id:'u:'+x.u});
  if(!u||!u.liste.length)h+='<p class="leise">'+e(u&&u.leer?t('leute.witz.street'):t('leute.leer'))+'</p>';
  else{var S=seite(u.liste,x.s);x.s=S.s;h+=blaettern(S);S.L.forEach(function(gi){var g=ORT.geb[gi];h+=reihe('geb',gi,gebTitel(g),t('leute.gebZeile',{n:O.zahl(1+g.plaetze),kopf:name(g.kopfP)}))});h+=blaettern(S)}}
 else if(x.art==='geb'){I.innerHTML='<p class="leise">'+e(t('leute.laedt'))+'</p>';
  return gebHolen(x.nr).then(function(gb){if(nr!==FERTIG)return;var g=ORT.geb[x.nr],ch=chefName(),kn=name(gb.kopf),h='';schild(x,[gebTitel(g),anzahl('schild.geb',g.plaetze,{name:kn})]);if(O.zeigeHeim&&!WAUS){WOHN.push(bauOrt(g));h+='<p><button class="knopf klein" data-l="heim" data-v="'+(WOHN.length-1)+'">'+e(t('arbeit.karte'))+'</button></p>'}
   h+=antw([ch])+'<p class="leise">'+e(t('leute.belegschaft',{v:gb.vorarbeiter.length,a:O.zahl(gb.arbeiter)}))+'</p>';if(DWB&&!S0(x))h+=dwiKnopf({art:'gebaeude',id:'b'+x.nr});var fu=faUI();if(fu&&fu.istArena(g)&&!S0(x))h+=faKnopf(fu);   // N18c5
   var S={s:x.s|0,n:Math.max(1,gb.seiten)};if(S.s>=S.n)S.s=x.s=S.n-1;
   if(!S.s){h+='<h3>'+e(t('leute.kopf'))+'</h3>'+personReihe(gb.kopf,[ch]);
    if(gb.vorarbeiter.length){h+='<h3>'+e(t('leute.vorarbeiter'))+'</h3>';gb.vorarbeiter.forEach(function(v){h+=personReihe(v,[kn,ch])})}}
   if(!gb.arbeiter){h+='<p class="leise">'+e(t('leute.keineArbeiter'))+'</p>';zeig(I,h,nr);return}
   return seiteHolen(x.nr,S.s).then(function(L){if(nr!==FERTIG)return;h+='<h3>'+e(t('leute.arbeiter'))+'</h3>'+blaettern(S);
    L.forEach(function(p,i){var v=vorgesetzter(gb,S.s*SEITE+i);h+=personReihe(p,v===gb.kopf?[kn,ch]:[name(v),kn,ch])});h+=blaettern(S);zeig(I,h,nr)})},fehler)}
 else if(x.art==='person'&&O.F&&!O.F.AUS){I.innerHTML=profilHtml(x.p,x.ueber,nr);return NAUS||!O.nah?profilBild(x.p,nr):profilNah(x.p,nr)}
 else if(x.art==='person'){var p=x.p;h+=antw(x.ueber.length?x.ueber:[]);h+='<p><b>'+e(name(p))+'</b><br>'+e(rolle(p))+'</p><p>'+e(zeile(p))+'<br>'+e(mehr(p))+'</p>';
  h+=(root.AT3SUCHT?root.AT3SUCHT.profilHtml(p):'')+wohnZeile(p)+dwiPerson(p)+nachtKnopf(p);h+='<p class="leise">'+e(O.t('person.arenaSatz.'+p.arena))+'</p><p class="leise">'+e(t('leute.portrait'))+'</p>'}
 else if(x.art==='haus'){I.innerHTML='<p class="leise">'+e(t('leute.laedt'))+'</p>';var fr={frage:'haus',hid:x.id,seite:x.s|0};if(x.M!=null){fr.m=x.m;fr.M=x.M}else fr.q=x.q;
  return frage(fr).then(function(a){if(nr!==FERTIG)return;var H=a.haus,h='';x.L=H.qs;document.getElementById('leutePfad').innerHTML=pfad();if(root.AT3SPIEL)root.AT3SPIEL.wohn={id:H.id,qs:H.qs,zahl:H.zahl,je:H.je,seite:H.seite,leute:H.leute.map(function(p){return p.nr})};
   if(H.leer||!H.qs.length){if(x.tipp){schild(x,[hausTitel(x.id,[x.q])]);I.innerHTML='<p class="leise">'+e(t(WOHNH.test(x.id)?'wohn.neu':'arbeit.neu'))+'</p>';return}I.innerHTML='<p class="leise">'+e(t('wohn.leer'))+'</p>';return}
   schild(x,[hausTitel(H.id,H.qs),anzahl('schild.haus',H.zahl)]);
   h+=antw([chefName()])+'<p class="leise">'+e(t('wohn.zahl',{je:O.zahl(H.je),n:O.zahl(H.zahl)}))+'</p>';
   if(O.zeigeHeim){var wi=WOHN.length;WOHN.push({art:'haus',id:H.id,q:H.qs[0],n:H.n,schild:[hausTitel(H.id,[H.qs[0]]),anzahl('schild.haus',H.zahl)]});h+='<p><button class="knopf klein" data-l="heim" data-v="'+wi+'">'+e(t('wohn.zeige'))+'</button></p>'}
   if(!H.zahl){h+='<p class="leise">'+e(t('wohn.niemandArbeit'))+'</p>';zeig(I,h,nr);return}
   var S={s:H.seite,n:H.seiten};h+='<h3>'+e(t('wohn.bewohner'))+'</h3>'+blaettern(S);H.leute.forEach(function(p){h+=personReihe(p,p.rolle==='chef'?[]:[chefName()])});h+=blaettern(S);zeig(I,h,nr)},fehler)}
 zeig(I,h,nr);if(x.art==='stadt'&&O.verbote)O.verbote(ORT.k,document.getElementById('leuteBann'),function(){return nr===FERTIG},O.herr||'')}   // N15e2b
// ── N9d Herrschaft über mehrere Orte: Herrscher, Hof, Äste (Vasallen, Unter-Einheiten), Orte; aus dem Weltkern (Frage reich), je Einheit und Seite gemerkt ──
function reichHolen(x){var key=x.u+':'+(x.s|0)+':'+(x.sv|0),r=RC.get(key);if(r)return Promise.resolve(r);
 return frage({frage:'reich',u:x.u,seite:x.s|0,seitev:x.sv|0}).then(function(a){var R=a.reich,nm=hName(R.einheit);
  [R.herr].concat(R.hof).forEach(function(p){if(p){p.reichName=nm;p.sitzName=R.einheit.sitzName}});RC.set(key,R);RC.set(x.u,R);if(RC.size>64)RC.delete(RC.keys().next().value);return R})}
function rBlaettern(S,a){if(S.n<2)return '';return '<div class="seiten"><button class="knopf klein" data-l="'+a+'" data-v="'+(S.s-1)+'"'+(S.s?'':' disabled')+'>'+e(t('leute.vor'))+'</button><span>'+
 e(t('leute.seite',{s:S.s+1,n:S.n}))+'</span><button class="knopf klein" data-l="'+a+'" data-v="'+(S.s+1)+'"'+(S.s<S.n-1?'':' disabled')+'>'+e(t('leute.nach'))+'</button></div>'}
function reichZeigen(x,nr,I){I.innerHTML='<p class="leise">'+e(t('leute.laedt'))+'</p>';
 return reichHolen(x).then(function(R){if(nr!==FERTIG)return;var E=R.einheit,hn=R.herr?name(R.herr):hName(E),h='';x.s=R.ortSeite;x.sv=R.astSeite;x.lab=hName(E);
  document.getElementById('leutePfad').innerHTML=pfad();document.getElementById('leuteTitel').textContent=t('herrschaft.titel',{name:hName(E)});
  if(root.AT3SPIEL)root.AT3SPIEL.leute.herrschaft={u:E.u,stufe:E.stufe,hof:R.hof.length,ast:R.ast.map(function(a){return a.u}),orte:R.orte.map(function(o){return o.k}),ortSeite:R.ortSeite,ortSeiten:R.ortSeiten};
  h+=ketteHtml([],R.kette,1);
  if(E.sitzName)h+='<p class="leise">'+e(t('herrschaft.sitzVon',{sitz:E.sitzName}))+'</p>';
  h+='<p class="leise">'+e(t('herrschaft.zahlen',{ast:O.zahl(E.ast),kinder:O.zahl(E.kinder),orte:O.zahl(E.orte)}))+'</p>';
  if(E.stufe===0&&O.P&&O.P.chronik)try{var ch=O.P.chronik(O.seed!=null?O.seed:0,R.kette,O.t,O.H.name);if(ch&&O.seed!=null)h+='<p class="satz">'+e(ch)+'</p>'}catch(y){}
  var ob=R.kette.slice(1).map(hName);
  if(R.herr){h+='<h3>'+e(t('herrschaft.herrscher'))+'</h3>'+personReihe(R.herr,ob)}
  if(R.hof.length){h+='<h3>'+e(t('herrschaft.hof'))+'</h3><p class="leise">'+e(t('herrschaft.hofWitz'))+'</p>';R.hof.forEach(function(p){h+=personReihe(p,[hn].concat(ob))})}
  h+='<h3>'+e(t('herrschaft.ast'))+'</h3>';
  if(!R.ast.length)h+='<p class="leise">'+e(t('herrschaft.keineAeste'))+'</p>';
  else{var SA={s:R.astSeite,n:R.astSeiten};h+=rBlaettern(SA,'rseitev');R.ast.forEach(function(a){h+=reihe('reich',a.u,hName(a),a.vasall&&a.stufe===0?t('herrschaft.astVasall',{ast:O.zahl(a.ast)}):t('herrschaft.astZeile',{ast:O.zahl(a.ast),kinder:O.zahl(a.kinder)}))});h+=rBlaettern(SA,'rseitev')}
  h+='<h3>'+e(t('herrschaft.orte'))+'</h3>';
  if(!R.orte.length)h+='<p class="leise">'+e(t('herrschaft.keineOrte'))+'</p>';
  else{var SO={s:R.ortSeite,n:R.ortSeiten};h+=rBlaettern(SO,'rseite');R.orte.forEach(function(o){var i=RORT.length,art=t('herrschaft.ortArt.'+o.art);
    RORT.push({k:o.k,ort:o.name,kette:R.kette,herr:R.herr&&O.P?O.P.titelName(R.herr,O.t):'',punkt:null});h+=reihe('rort',i,o.name,o.sitz?t('herrschaft.sitz',{art:art}):art)});h+=rBlaettern(SO,'rseite')}
  zeig(I,h,nr);if(root.AT3SUCHT)root.AT3SUCHT.herrschaft(I,R.ks,function(){return nr===FERTIG})},fehler)}   // N15e5: Suchtstatistik der Herrschaft
// N9a2: Wohnort im Profil: Haus antippbar (Bewohner) und „Show home“, oder der Schlafplatz auf der Straße
function wohnZeile(p){return heimZeile(p)+arbeitZeile(p)}
function heimZeile(p){var w=p.wohn,nm=name(p);if(!w||WAUS)return '';var i=WOHN.length;if(w.art==='strasse'){WOHN.push({art:'strasse',platz:w.platz,schild:[t('schild.ecke'),t('schild.bett',{name:nm})]});return '<p>'+e(t('wohn.strasse',{platz:t('wohn.strasse.'+w.platz)}))+(O.zeigeHeim&&O.schild?' <button class="knopf klein" data-l="heim" data-v="'+i+'">'+e(t('wohn.zeigeBett'))+'</button>':'')+'</p>'}
 w=Object.assign({schild:[hausTitel(w.id,[w.q]),t('schild.heim',{name:nm})]},w);WOHN.push(w);return '<p>'+e(t('wohn.lebt'))+' <button class="knopf klein" data-l="haus" data-v="'+i+'">'+e(hausTitel(w.id,[w.q]))+'</button>'+
  (O.zeigeHeim?' <button class="knopf klein" data-l="heim" data-v="'+i+'">'+e(t('wohn.zeige'))+'</button>':'')+'</p>'}
// SD6: Arbeitsplatz im Profil: Gebäude antippbar (seine Leute) und „Show work“
var WOHNH=/^(shack|cottage|tenement|townhouse|domus|villa|palazzo)$/;
function bauOrt(g,zeile2){return{art:'bau',id:g.id,q:g._n-1,n:g._z,schild:[gebTitel(g),zeile2||anzahl('schild.geb',g.plaetze,{name:name(g.kopfP)})]}}
function arbeitZeile(p){var g=!WAUS&&p.reich==null&&p.geb>=0&&ORT&&(p.k==null||p.k===ORT.k)?ORT.geb[p.geb]:null;if(!g)return '';var i=WOHN.length;WOHN.push(bauOrt(g,t('schild.arbeit',{name:name(p)})));
 return '<p>'+e(t('arbeit.geht'))+' <button class="knopf klein" data-l="geb" data-v="'+p.geb+'">'+e(gebTitel(g))+'</button>'+(O.zeigeHeim?' <button class="knopf klein" data-l="heim" data-v="'+i+'">'+e(t('arbeit.zeige'))+'</button>':'')+'</p>'}
// ── N9c Figuren und Profile: Gesicht und ganze Figur aus 1.0 (Kampfkern, KK.leutebild), Profil wie ein Gladiator, Satz mit schwarzem Humor (stadtfigur.js) ──
var BILD=new Map(), BMAX=32;
function buchSatz(p){var B=root.AT3BUECHER;return B&&p&&p.nr!=null&&ORT&&p.reich==null&&(p.k==null||p.k===ORT.k)?B.zitat(ORT.k,p.nr):''}      // I16b: zitiert das Lügenbuch dieser Stadt
function profilHtml(p,ueber,nr){var F=O.F,P=F.profil(p),N=!NAUS&&!!O.nah,satz='<p class="satz">'+e((!N&&P.satz.gruppe==='talent'&&!buchSatz(p)?'Talent '+P.talent+' ('+F.stufe(P.talent)+'). ':'')+(buchSatz(p)||t(P.satz.key)))+'</p>',bt='<p class="leise" id="leuteBildText">'+e(t('figur.laedt'))+'</p>',z=function(k,v){return '<tr><th>'+e(t('figur.'+k))+'</th><td>'+e(v)+'</td></tr>'};
 if(root.AT3SPIEL)root.AT3SPIEL.leute.profil={kennung:P.kennung,satz:P.satz.key,bild:false};
 var h=antw(ueber.length?ueber:[])+(N?'<div class="profil nahp"><div class="nahl"><button type="button" class="nah" data-l="sprich" aria-label="'+e(t('figur.nah'))+'"><canvas id="leuteNah" width="320" height="208"></canvas></button>'+satz+bt+'</div>':'<div class="profil"><div class="bilder"><canvas id="leuteGesicht" width="80" height="100" aria-label="'+e(t('figur.gesicht'))+'"></canvas>'+
  '<canvas id="leuteFigur" width="48" height="84" aria-label="'+e(t('figur.ganz'))+'"></canvas></div>')+'<div class="werte"><b>'+e(name(p))+'</b><br>'+e(rolle(p))+'<table>'+
  z('alter',t('figur.jahre',{n:p.alter|0}))+z('groesse',t('figur.cm',{n:P.groesse}))+z('gewicht',t('figur.kg',{n:P.gewicht}))+z('wuchs',t('figur.wuchs.'+P.wuchs))+
  z('stand',t('leute.stand.'+p.stand))+(N&&P.talent!=null?z('talent',t('figur.talentWert',{n:P.talent,stufe:F.stufe(P.talent)})):'')+z('herkunft',p.reich!=null?p.sitzName||'–':O.ort)+'</table></div></div><table class="werte2">'+
  z('zug',O.t('person.zug.'+p.zug))+z('laster',O.t('person.laster.'+p.laster))+z('gold',t('figur.goldWert',{n:O.zahl(p.gold)}))+z('arena',O.t('person.arena.'+p.arena))+'</table>'+
  (N?'':satz)+(root.AT3SUCHT?root.AT3SUCHT.profilHtml(p):'')+wohnZeile(p)+dwiPerson(p)+nachtKnopf(p)+'<p class="leise">'+e(O.t('person.arenaSatz.'+p.arena))+'</p>'+(N?'':bt);
 return h}
// GS3a: Nahaufnahme starten. Bis das erste Bild da ist (Kampfkern lädt), steht ein Schattenriss und der Satz ist schon lesbar.
function profilNah(p,nr){var P=O.F.profil(p),g=O.F.figur(p,name(p)),o=O,tx=function(k){var el=document.getElementById('leuteBildText');if(el)el.textContent=t(k)},pr=root.AT3SPIEL&&root.AT3SPIEL.leute.profil;
 return o.nah().then(function(N){if(nr!==FERTIG)return;N.zeige({cv:document.getElementById('leuteNah'),satz:document.querySelector('#leuteInhalt .satz'),text:buchSatz(p)||t(P.satz.key),g:g,p:p,bild:o.nahBild,
   fertig:function(S){tx(S.m.stumm?'figur.stumm':'figur.nochmal');if(pr){pr.bild=true;pr.ms=Math.round(S.ersteMs);pr.kernMs=S.kernMs}},
   fehler:function(x){tx('figur.fehlt');console.warn('Nahaufnahme:',x)}})}).catch(function(x){if(nr===FERTIG)tx('figur.fehlt');console.warn('Nahaufnahme:',x)})}
function malen(b){var g=document.getElementById('leuteGesicht'),f=document.getElementById('leuteFigur');if(!g||!f)return;
 var x=g.getContext('2d');x.fillStyle='#202d2f';x.fillRect(0,0,80,100);if(b&&b.gesicht)x.drawImage(b.gesicht,0,0);
 var y=f.getContext('2d');y.clearRect(0,0,48,84);if(b&&b.figur)y.drawImage(b.figur,0,0)}
function profilBild(p,nr){var P=O.F.profil(p),key=P.kennung,b=BILD.get(key),tx=function(k){var el=document.getElementById('leuteBildText');if(el){if(k)el.textContent=t(k);else el.remove()}};
 malen(null);
 if(b){malen(b);tx(null);if(root.AT3SPIEL)root.AT3SPIEL.leute.profil.bild=true;return}
 if(!O.bild){tx('figur.fehlt');return}
 var t0=Date.now();return O.bild([O.F.figur(p,name(p))]).then(function(r){var b1=r&&r.bilder&&r.bilder[0];if(!b1)throw new Error('kein Bild');
  BILD.set(key,b1);if(BILD.size>BMAX){var alt=BILD.keys().next().value,ab=BILD.get(alt);BILD.delete(alt);try{ab.gesicht.close();ab.figur.close()}catch(x){}}
  if(nr!==FERTIG)return;malen(b1);tx(null);if(root.AT3SPIEL){root.AT3SPIEL.leute.profil.bild=true;root.AT3SPIEL.leute.profil.ms=Date.now()-t0;root.AT3SPIEL.leute.profil.kernMs=r.ms}},
  function(x){if(nr===FERTIG)tx('figur.fehlt');console.warn('Stadtfigur:',x)})}
// ── GS3c Minibilder: das 80 × 100-Porträt (KK.leutebild) klein in jeder Personenzeile (Stadtansicht, Hausansicht, Herrschaft, Crowd Ledger) ──
// Nur die gezeigte Seite, sofort ein Ersatzbild (Schattenriss), dann je Schritt höchstens MSCHRITT Bilder aus dem Kampfkern, dazwischen ein Bild Pause.
// Gemerkt je Kennung (höchstens MMAX, nur das Gesicht); Seitenwechsel oder Schließen bricht ab. Kosten hängen nur von der Seite ab (höchstens 20 Zeilen).
var MINI=new Map(), MMAX=120, MSCHRITT=4, MPAUSE=16, ERSATZ=null, WZ=null;
function miniAn(o){return !MNAUS&&!!o&&!!o.F&&!o.F.AUS&&!!o.bild}
function miniStil(){if(document.getElementById('miniStil'))return;var s=document.createElement('style');s.id='miniStil';
 s.textContent='.mitbild{display:flex!important;gap:8px;align-items:center}.mitbild>span{flex:1 1 auto;min-width:0}#leute canvas.mini,#ledger canvas.mini{flex:none;width:40px;height:50px;max-width:none;'+
  'image-rendering:pixelated;border:1px solid var(--tinte2);background:#202d2f;box-sizing:content-box}';document.head.appendChild(s)}
function ersatz(){if(ERSATZ)return ERSATZ;var c=document.createElement('canvas');c.width=80;c.height=100;var k=c.getContext('2d');k.fillStyle='#202d2f';k.fillRect(0,0,80,100);
 k.fillStyle='#3a4547';k.beginPath();k.ellipse(40,40,15,19,0,0,Math.PI*2);k.fill();k.beginPath();k.moveTo(8,100);k.quadraticCurveTo(12,66,40,64);k.quadraticCurveTo(68,66,72,100);k.fill();return ERSATZ=c}
function malMini(cv,b){var k=cv.getContext('2d');k.drawImage(b||ersatz(),0,0,80,100)}
function merkMini(key,b){MINI.delete(key);MINI.set(key,b);if(MINI.size>MMAX){var alt=MINI.keys().next().value,ab=MINI.get(alt);MINI.delete(alt);try{ab.close()}catch(x){}}}
// L = [{cv, p, name}], still() = Seite noch gezeigt? → Promise {n, gemerkt, geholt, schritte, ms, kernMs, malMs, abbruch}
// GS4: dieselben Zeilen mit Standbildern der Nahaufnahme (gesicht.js sammler: nur Sichtbares, in Häppchen, gemerkt); ?gs4=0 wie GS3c
var G4AUS=!!(root.location&&/[?&]gs[34]=0(?![0-9])/.test(root.location.search||'')),SAMM=[];
function g4stil(){if(document.getElementById('miniStil4'))return;var s=document.createElement('style');s.id='miniStil4';s.textContent='#leute canvas.mini,#ledger canvas.mini{width:52px;height:65px;image-rendering:auto;background:#1c1712}';document.head.appendChild(s)}
function gesichter(o,L,still){g4stil();return skript('gesicht.js','AT3GESICHT').then(function(G){if(!still())return{n:L.length,gemerkt:0,geholt:0,schritte:0,ms:0,kernMs:0,malMs:0,abbruch:true};
  SAMM=SAMM.filter(function(x){if(x.still())return true;x.s.zu();return false});var s=G.sammler({still:still,v:SV,ka:function(){return skript('kampfanschluss.js','AT3Kampf')}});SAMM.push({s:s,still:still});
  return s.dazu(L.map(function(x){return{cv:x.cv,key:'st:'+o.F.profil(x.p).kennung,leute:true,g:function(){return o.F.figur(x.p,x.name)}}}))})}
function minibilder(o,L,still){miniStil();if(!G4AUS)return gesichter(o,L,still).catch(function(x){console.warn('Gesichter:',x);return{n:L.length,fehler:String(x&&x.message||x)}});var F=o.F,t0=performance.now(),m={n:L.length,gemerkt:0,geholt:0,schritte:0,ms:0,kernMs:0,malMs:0,abbruch:false},offen=[],i=0;
 L.forEach(function(x){var key=F.profil(x.p).kennung,b=MINI.get(key);x.key=key;if(b){MINI.delete(key);MINI.set(key,b)}else if(BILD.get(key))b=BILD.get(key).gesicht;
  if(b){malMini(x.cv,b);m.gemerkt++}else{malMini(x.cv,null);offen.push(x)}});
 function weiter(){if(i>=offen.length){m.ms=Math.round(performance.now()-t0);return m}if(!still()){m.abbruch=true;m.ms=Math.round(performance.now()-t0);return m}
  var B=offen.slice(i,i+MSCHRITT);i+=MSCHRITT;m.schritte++;
  return o.bild(B.map(function(x){return F.figur(x.p,x.name)})).then(function(r){var t1=performance.now();m.kernMs+=r&&r.ms||0;
   B.forEach(function(x,j){var b1=r&&r.bilder&&r.bilder[j];if(!b1)return;try{if(b1.figur)b1.figur.close()}catch(y){}merkMini(x.key,b1.gesicht);m.geholt++;if(x.cv.isConnected)malMini(x.cv,b1.gesicht)});
   m.malMs+=performance.now()-t1;return new Promise(function(ok){setTimeout(ok,MPAUSE)})}).then(weiter)}
 return Promise.resolve().then(weiter).catch(function(x){console.warn('Minibilder:',x);m.fehler=String(x&&x.message||x);return m})}
// Werkzeug für Aufrufer ohne spiel.js-Anschluss (Crowd Ledger): Figuren, Bild und Nahaufnahme wie in spiel.js leuteOeffnen; vom letzten Öffnen übernommen, sonst selbst geladen
var SV=(function(){try{var m=/[?&]v=([^&]+)/.exec(document.currentScript&&document.currentScript.src||'');return m?m[1]:''}catch(x){return ''}})();
function skript(src,glob){return new Promise(function(ok,no){if(root[glob])return ok(root[glob]);var s=document.createElement('script');s.src=src+(SV?'?v='+SV:'');s.onload=function(){ok(root[glob])};s.onerror=function(){no(new Error(src))};document.head.appendChild(s)})}
function werkzeug(o){if(WZ){['F','bild','nah','nahBild','seed'].forEach(function(k){if(o[k]==null&&WZ[k]!=null)o[k]=WZ[k]});if(miniAn(o))return Promise.resolve(o)}
 var F=root.location&&/[?&]n9c=0/.test(root.location.search||'')?Promise.resolve(null):skript('stadtfigur.js','AT3STADTFIGUR').catch(function(){return null});
 return F.then(function(SF){if(!o.F&&SF)o.F=SF;var ka=function(){return skript('kampfanschluss.js','AT3Kampf')};
  if(!o.bild)o.bild=function(gs){return ka().then(function(KA){return KA.leutebild({gs:gs},'',SV)})};
  if(!o.nahBild)o.nahBild=function(w){return ka().then(function(KA){return KA.nahbild(w,'',SV)})};
  if(!o.nah)o.nah=function(){return skript('nahaufnahme.js','AT3NAH')};return o})}
// ── N10a2 Deal with it ──
function S0(x){return (x.s|0)>0}   // Knopf nur auf der ersten Seite eines Gebäudes
function dwiKnopf(z){var i=DZ.length;DZ.push(z);return '<p><button class="knopf klein" data-l="dwi" data-v="'+i+'">'+e(root.AT3DWI._ui.T['dwi.knopf'])+'</button></p>'}
function dwiPerson(p){if(!DWB||!p||p.reich!=null||p.k!=null&&p.k!==ORT.k||p.reise&&p.reise.heim!=null&&p.reise.heim!==ORT.k)return '';var s=root.AT3DWI.personZeile(p,ORT.dwi?ORT.dwi.tag:0);
 return (s?'<p>'+e(s)+'</p>':'')+dwiKnopf({art:'person',id:'p'+p.nr,p:p})}
// ── NA8 „Send someone tonight“: das Zielblatt des Buchs Night Work (nachtbuch.js, erst beim Antippen geladen). Nur mit eigenem Ludus, nur Erwachsene dieses Orts. Bis nachtlauf.js (NA12) die Nacht
// verbindet, bleibt der Knopf weg, zur Probe zeigt ihn ?na8=1. Notausschalter ?na8=0, ?na=0
function nachtKnopf(p){var G=root.AT3SPIEL&&root.AT3SPIEL.glad;if(NBAUS||!(NBPROBE||root.AT3NACHTLAUF)||!G||!G.platz||!p||p.nr==null||p.reich!=null||!(p.alter>=18)||p.k!=null&&p.k!==ORT.k||p.reise&&p.reise.heim!=null&&p.reise.heim!==ORT.k)return '';
 return '<p><button class="knopf klein" data-l="nacht">Send someone tonight</button></p>'}
function nachtOeffnen(){var x=STAPEL[STAPEL.length-1],p=x&&x.p,o=O,ort=ORT;if(!p)return;return skript('nachtbuch.js','AT3NACHTBUCH').then(function(N){return N.spiel({kern:o.kern,v:SV,heim:ort.dwi&&ort.dwi.heim||null,punkt:o.punkt,glad:function(){return root.AT3SPIEL&&root.AT3SPIEL.glad}},{k:ort.k,nr:p.nr,name:name(p),ort:o.ort})}).catch(function(e){console.warn('Night work:',e)})}
// ── N18c5 Antreten in fremden Arenen (fremdarena-ui.js, über o.fa aus spiel.js): Zeilen und Knopf im Kopf der Stadt und im Gebäude Town Arena, Fenster „Away Fixture“ ──
// AP5: Städte ab Grundgröße 4 haben einen Arena-Park, der Knopf führt auf dieselbe Arenakarte wie Missionstafel und Weltkarte (o.arena aus spiel.js); ohne sie (?ap5=0, gewachsener Ort ohne Park) bleibt das Fenster „Away Fixture“
function akAn(){return !!(O&&O.arena&&ORT&&(ORT.g|0)>=4)}
function akOeffnen(){var k=ORT.k;return O.arena(k).then(function(ja){if(!ja&&ORT&&ORT.k===k&&faUI()){if(root.AT3ARENAKARTE)root.AT3ARENAKARTE.zu();faOeffnen()}})}
function faUI(){var U=root.AT3FREMDARENAUI,G=root.AT3SPIEL&&root.AT3SPIEL.glad;return O&&O.fa&&O.punkt&&U&&U.an(G)&&U.hatArena(ORT)?U:null}
function faKnopf(U){return '<p><button class="knopf klein" data-l="fa">'+e(U.tx('fa.knopf'))+'</button></p>'}
function faKopf(){var U=faUI();if(!U)return akAn()?'<p><button class="knopf klein" data-l="fa">'+e(t('leute.arena'))+'</button></p>':'';var h='';U.zeilen(root.AT3SPIEL.glad,ORT.k).forEach(function(s){h+='<p class="leise">'+e(s)+'</p>'});return h+faKnopf(U)}
function faOeffnen(){var U=faUI();if(!U)return;var el=document.getElementById('leuteFa');if(!el){el=document.createElement('div');el.id='leuteFa';el.className='dwi fa';var d=document.getElementById('leuteDwi');d.parentNode.insertBefore(el,d.nextSibling)}
 U.zeigen(el,{k:ORT.k,ort:O.ort,gr:ORT.g,punkt:O.punkt,heim:ORT.dwi&&ORT.dwi.heim||null,glad:function(){return root.AT3SPIEL&&root.AT3SPIEL.glad},befehl:O.fa.befehl,esc:e})}
function dwiZu(){if(DWB&&root.AT3DWI)root.AT3DWI.zu()}
function dwiOeffnen(z){var el=document.getElementById('leuteDwi'),D=root.AT3DWI,x=STAPEL[STAPEL.length-1];
 var extra=z.p?[z.p]:[];D.zeigen(el,{k:ORT.k,ortName:O.ort,ORT:ORT,GEB:GEB,extra:extra,gold:O.dwi.gold(),name:name,esc:e,ziel:{art:z.art,id:z.id},
  gebName:function(i){return gebTitel(ORT.geb[i])},unterName:function(id){return t('leute.unter.'+id)},befehl:O.dwi.befehl,nachher:dwiNachher,angriff:O.dwi.angriff,hatz:O.dwi.hatz,punkt:O.punkt});   // N10c2b1: hatz (Meute läuft hin)   // N10b2: angriff, punkt (Reisezeit)
 if(el.scrollIntoView)try{el.scrollIntoView({block:'nearest'})}catch(y){}}
// nach „Do it“: Ort neu holen (Folgen aus dem Weltkern), Gebäude-Cache leeren, gezeigte Person neu holen, neu zeigen; Ergebnis aus dem Protokoll
function dwiNachher(q){var tip=O;return frage({frage:'ort',mitKopf:true}).then(function(a){if(O!==tip)return null;ORT=a.ort;nummern(ORT);Z=zweige(ORT);GEB={};
  var x=STAPEL[STAPEL.length-1],pr=x&&x.art==='person'&&x.p&&(x.p.k==null||x.p.k===ORT.k)?frage({frage:'person',nr:x.p.nr}).then(function(b){if(b.person)x.p=b.person}):null;
  return Promise.resolve(pr).then(function(){zeigen();var L=(ORT.dwi&&ORT.dwi.log)||[];return L.filter(function(l){return l.q===q})[0]||null})},function(){return null})}
function fehler(x){var I=document.getElementById('leuteInhalt');if(I)I.innerHTML='<p class="leise">'+e(t('leute.fehler',{g:(typeof AT3KLAR==='function'?AT3KLAR(String(x&&x.message||x)):String(x&&x.message||x))}))+'</p>'}
function frage(d){d.k=O.k;if(DWB)d.dwi=1;return O.kern.leute(d).then(function(a){if(!a)throw new Error('no world');if(a.fehler)throw new Error(a.fehler);return a})}
function gebHolen(nr){if(GEB[nr])return Promise.resolve(GEB[nr]);return frage({frage:'geb',geb:nr}).then(function(a){GEB[nr]=a.geb;return a.geb})}
function seiteHolen(nr,s){return frage({frage:'seite',geb:nr,seite:s}).then(function(a){return a.leute})}
// o = {k, ort (Name), kern (KERN mit leute), t, esc, zahl, json, P (AT3HERRSCHER), H (AT3HERRSCHAFT), kette, herr (Text), nach (Element, hinter dem die Ansicht steht)}
// o.person (GS3c, aus dem Crowd Ledger): gleich das Profil dieser Person (Pfad Ort › Person)
function oeffnen(o){if(AUS)return Promise.resolve(false);O=o;dwiZu();if(o.bild&&o.F&&o.nah)WZ=o;if(!o.dwi)DWB=false;   // ohne Anschluss (Crowd Ledger) kein „Deal with it“
 return Promise.all([texte(),o.dwi&&!DWB?o.dwi.laden().then(function(){DWB=!!root.AT3DWI},function(x){console.warn('Deal with it:',x)}):null,o.fa?o.fa.laden().catch(function(x){console.warn('Away fixture:',x)}):null]).then(function(){rahmen();EL.hidden=false;document.getElementById('leuteTitel').textContent=t('leute.titel',{ort:o.ort});
  document.getElementById('leuteZu').textContent=t('leute.zu');document.getElementById('leuteZu').dataset.l='zu';
  var zb=document.getElementById('leuteZurueck');zb.textContent=t('leute.zurueck');zb.dataset.l='zurueck';
  document.getElementById('leutePfad').innerHTML='';document.getElementById('leuteInhalt').innerHTML='<p class="leise">'+e(t('leute.laedt'))+'</p>';
  if(EL.scrollIntoView)try{EL.scrollIntoView({block:'nearest'})}catch(x){}
  var tip=o;return frage({frage:'ort',mitKopf:true}).then(function(a){if(O!==tip)return false;ORT=a.ort;nummern(ORT);Z=zweige(ORT);GEB={};STAPEL=[{art:'stadt',c:ctx()}];if(o.haus&&!WAUS){var gi=o.haus.q!=null?gebNr(o.haus.id,o.haus.q):-1;STAPEL.push(gi>=0?{art:'geb',nr:gi,s:0,c:ctx(),tipp:1}:o.haus.q!=null?{art:'haus',id:o.haus.id,q:o.haus.q,s:0,c:ctx(),tipp:1}:{art:'haus',id:o.haus.id,m:o.haus.m,M:o.haus.M,s:0,c:ctx()});if(gi>=0)STAPEL[1].lab=pfadText(STAPEL[1])}
   if(o.reich!=null&&!RAUS)STAPEL.push({art:'reich',u:o.reich|0,s:0,sv:0});   // AP5: Besitzer einer Arena
   if(o.person)return personDazu(o.person).then(function(){if(O===tip)zeigen();return O===tip});zeigen();return true},
   function(x){if(O===tip){if(String(x&&x.message)==='aus')document.getElementById('leuteInhalt').innerHTML='<p class="leise">'+e(t('leute.aus'))+'</p>';else fehler(x)}return false})})}
function personDazu(p0){return frage({frage:'person',nr:p0.nr|0}).then(function(b){return b.person||p0},function(){return p0}).then(function(p){
 STAPEL.push({art:'person',p:p,ueber:p.rolle==='chef'?[]:[chefName()],c:ctx()})})}
var A={AUS:AUS,SEITE:SEITE,minibilder:minibilder,werkzeug:werkzeug,miniAn:miniAn,_mini:MINI,_ersatz:function(){return ersatz()},HAUPT:HAUPT,STRASSE:STRASSE,zweige:zweige,seite:seite,vorgesetzter:vorgesetzter,nummern:nummern,oeffnen:oeffnen,zu:zu};
if(typeof module!=='undefined'&&module.exports)module.exports=A;else root.AT3STADTANSICHT=A;
})(typeof self!=='undefined'?self:this);
