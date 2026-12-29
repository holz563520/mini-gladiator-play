// WAS DIE DATEI TUT: Stadtbewohner sichtbar beim Hineinzoomen (AT3 Schritt LW6, LEBEN_FAHRPLAN.md Teil B). In den Nahstufen über einem Ort laufen die Bewohner im Ausschnitt
// als echte 1.0-Figuren nach ihrem Tagesablauf (LW4, tagesablauf.js) über die echten Gassen (LW5, stadtwege.js): Tür hinaus, Gasse entlang, Tür hinein; wer drinnen ist,
// ist nicht zu sehen; draußen stehen sie an Markt, Brunnen, Tor, Feld und Platz, arbeiten (Arbeitsbild), schauen sich um oder sitzen (Haltungen aus BW1); nachts ist es fast leer.
// Antippen öffnet das vorhandene Profil (stadtansicht.js, Nahaufnahme) mit der Zeile „Doing now“ aus dem Tagesablauf.
// Drei Teile, jeder auf seinem Kern (Regel 13):
// · Weltkern: paket() macht aus allen Bewohnern eines Orts für einen Spieltag ein kompaktes Paket (Tagespläne als Zahlenfelder, Stand, Haltung, Gang, wer verreist ist).
//   Frage 'leben' in stadtleute.js. Einmal je Ort und Spieltag (dazu alle PAKET_NEU ms neu, damit Abreisende fehlen).
// · Ortskern: Sperrkarte und Ziele des Plans, den der Bildkern zeigt (ortskern.js Anfrage 'stadtwege'). Richtungskarten im eigenen Helferkern (helfer.js, Auftrag 'stadtwege').
// · Hauptkern: Auswahl im Ausschnitt in kleinen Zeitanteilen (SLICE_MS je Bild, eine Runde je SEL_MS), höchstens CAP Figuren (Handy 300, PC 800), weiter draußen weniger
//   (LODF), ganz draußen (Fernstufen) keine. Lage je gezeigter Figur aus Tagesplan + Uhr (stadtwege.js lage, ~1 µs). Bilder wie Parkgäste und Bühne (figurbild.js über KA.kfiguren):
//   zuerst das Blatt des Besuchertyps nach Stand (Ersatz), die nächsten IND Figuren in 1× mit eigenem Blatt (stadtfigur.js gladiator, Haltung, PV-Variante, Kleidfarbe des Stands).
// Vorbild für die Anzeige: parkgaeste.js/theaterbuehne.js. Nichts wird gespeichert, kein Spielstand, kein Fingerabdruck. Kosten hängen nur am Ausschnitt und am Ort, nie an der Welt.
// NK12a (NAHANSICHT_FAHRPLAN.md): malen(…, N) malt nicht, sondern legt jede Figur in den Korb N von gk/nah/leute.js (neue Nahansicht); mit A.frei und ohne N malt es nur, wer dort nicht hineingehört.
// Prüfbar zuerst im Master-Editor (Menü „Tagesablauf“, „Figuren im Ort (LW6)“: probe()), im Spiel über weltkarte.js stadtleben(f). Zahlen sind Vorschläge (Regel 11). Notausschalter ?lw6=0.
// LW7 (Stadt und Straße verbinden): Weltkern tor() schickt mit der Frage 'lebenWeg' (stadtleute.js) wer heute abreist (Haus → Tor bis zur Abfahrt), wer heimkommt
// (Tor → Haus ab der Ankunft), die Gäste von außen (Tagesplan aus tagesablauf.js gastTag: Herberge, Markt, Tempel, Arena) und wer gleich ankommt (Tor → Ziel ab der Ankunft).
// Tor in Richtung des ersten bzw. letzten Straßenknotens der Route. Zeitfenster grenzen genau an die der Straße (verkehr.js zeigt nur ab < t < an): dieselbe Person steht
// nie an zwei Stellen. Neu geholt alle TOR_NEU ms und gleich nach dem Tick, an dem reisegruende.js die Reisen des Orts anlegt (neu). wo() für den Nahverkehr (LW2b):
// Stadt, Haus, draußen vor dem Tor oder verreist. Notausschalter ?lw7=0 (dann wie LW6).
(function(root){
'use strict';
var Q=root.location&&root.location.search||'';
var AUS=/[?&]lw6=0/.test(Q), AUS7=AUS||/[?&]lw7=0/.test(Q), AUS1B=AUS7||/[?&]lw1[ab]=0/.test(Q);   // LW1b: Tore an die Weltkarte (mit LW7)
var NEU_MAX=40, TOR_NEU=15000, TOR_H=6000, GAST_MAX=600, WX7=614400, TEMPO7=100, WEG_MIN=2;   // LW7: Abruf, Vorschau Ankünfte (Ticks), höchstens Gäste, Weltbreite wie reisen.js, Kosten je Spielminute wie stadtwege.js
var CAP_PC=800, CAP_HANDY=300, LODF=[1,.5,.25,.12], SEL_MS=300, SLICE_MS=2, IND_PC=48, IND_HANDY=24, IND_JOB=8, TYP_JOB=8, AKTIV=2, TEIL=500, PAKET_NEU=45000, HELFER_ZU=60000;
var STN=[5,3,2,3,2,2,3];      // Besuchertypen je Stand wie figurbild.js STAND (Bauer, Bauerntölpel, Tagelöhner, Handwerker, Händler, Bürger, Edelmann), 60 Typen
var POSE={feldarbeit:'w',aufbauen:'w',arbeiten:'w',betteln:3,schlafen:3,pause:3,mittag:3,herumlungern:2,bummeln:2,einkaufen:2,andenken:2,handeln:2,zuschauen:2,nachtgeschaeft:2};
function mix(a){a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return(a^a>>>16)>>>0}
function jetzt(){return root.performance?root.performance.now():Date.now()}

// ══ Weltkern: Paket je Ort und Spieltag ══
// c = {TA, TD, O (stadtleute-Ort), L (stadtleute), WO (wohnort), tag, wer(nr) → Person mit reise und wohn}
function lib(n,glob){if(root[glob])return root[glob];if(typeof module!=='undefined'&&module.exports&&typeof require==='function')try{return require('./'+n)}catch(x){return null}
 if(typeof root.importScripts==='function')try{root.importScripts(n+Q)}catch(x){return null}return root[glob]||null}
function paket(c){var t0=jetzt(),TA=c.TA,TD=c.TD,O=c.O,tg=c.tag|0,N=O.n|0,von=Math.max(0,Math.min(N,c.von|0)),bis=c.bis==null?N:Math.max(von,Math.min(N,c.bis|0)),n=bis-von,GA=lib('gang.js','AT3GANG'),SF=lib('stadtfigur.js','AT3STADTFIGUR');
 var orte=[],OI=new Map();
 function oi(o){if(!o)return -1;var k=o.art+'|'+(o.geb==null?'':o.geb)+'|'+(o.id||'')+'|'+(o.haus||'')+'|'+(o.q==null?'':o.q)+'|'+(o.platz==null?'':o.platz),i=OI.get(k);
  if(i==null){i=orte.length;OI.set(k,i);var q={art:o.art,geb:o.geb==null?-1:o.geb};if(o.id!=null)q.id=o.id;if(o.haus!=null)q.haus=o.haus;if(o.q!=null)q.q=o.q;if(o.platz!=null)q.platz=o.platz;orte.push(q)}return i}
 var tunK=Object.keys(TD.tun),TI={};tunK.forEach(function(k,i){TI[k]=i});
 var seg=[],off=new Int32Array(n+1),fehlt=new Uint8Array(n),st=new Uint8Array(n),ha=new Uint8Array(n),ga=new Uint8Array(n),sOff=new Int32Array(n+1),sL=[],takt=TD.streife.takt|0,Zs=TD.streife.ziele.length;
 for(var q=0;q<n;q++){var nr=von+q;off[q]=seg.length/6;sOff[q]=sL.length;var p=c.wer(nr);if(!p)continue;
  var fs=SF?SF.figurStand(p):2,h=SF&&SF.haltung?SF.haltung(p):null;h=h==null?0:h|0;if(fs===0&&h===3)fs=1;st[q]=fs;ha[q]=h;
  ga[q]=GA?GA.gangWahl({stand:fs,talent:SF&&SF.talent?SF.talent(p):60,alter:p.alter|0}):0;
  if(p.reise)fehlt[q]=p.reise.zu==='bald'?2:1;      // verreist fehlt, wer bald aufbricht, packt daheim (drinnen); Tagesplan trotzdem, falls er heute zurückkommt
  var rz=p.reise;p.reise=null;var T=TA.tag(TD,O,nr,tg,{L:c.L,WO:c.WO,p:p,wohn:p.wohn||null});p.reise=rz;if(!T)continue;var str=false;
  for(var i=0;i<T.segs.length;i++){var g=T.segs[i];seg.push(Math.round(g.ab*10),Math.round(g.bis*10),g.art==='weg'?1:0,TI[g.tun]|0,oi(g.ort),g.art==='weg'?oi(g.von):-1);
   if(g.ort.art==='streife'||g.von&&g.von.art==='streife')str=true}
  if(str){var s=TA.saat(O,nr),T2={nr:nr,tag:tg,plan:T.plan,segs:[{ab:0,bis:1440,art:'da',tun:'streife',ort:{art:'streife',geb:-1}}]};
   for(var j=0;j<Zs;j++){var r=TA.lageIn(TD,O,T2,j*takt+.01,s);sL.push(oi(r.ort.ziel))}}}
 off[n]=seg.length/6;sOff[n]=sL.length;
 var hz={};if(c.WO&&!c.WO.AUS)c.WO.arten(O,c.L).forEach(function(a){hz[a.haus]=a.n});
 return{k:O.k,n:n,von:von,bis:bis,N:N,name:O.name||'',tag:tg,geb:O.geb.map(function(g){return{id:g.id,lage:g.lage||'',zweig:g.zweig||''}}),hz:hz,orte:orte,tun:tunK,en:tunK.map(function(k){return TD.tun[k].en||k}),
  seg:Int32Array.from(seg),off:off,fehlt:fehlt,st:st,ha:ha,ga:ga,sOff:sOff,sL:Int32Array.from(sL),takt:takt,zs:Zs,ms:jetzt()-t0}}

// Nur wer gerade verreist ist oder packt (leicht, alle PAKET_NEU ms): Uint8Array je Bewohner. ab = Abwesende aus stadtleute.js (Map nr → Reise)
function abwesend(O,ab){var f=new Uint8Array(O.n|0);if(ab)ab.forEach(function(r,nr){if(nr<f.length)f[nr]=r.zu==='bald'?2:1});return f}

// ══ LW7 Weltkern: wer geht, wer kommt, wer ist zu Gast (mit 'lebenWeg') ══
// c = {z, O, AB (stadtleute: Map nr → Reise), RG (reisegruende), RS (reisen), TA, TD, ortVon(heim) → Ort, person(Ort, nr) → Person}
// raus = [nr, Abfahrt, dx, dy]*, heim = [nr, Ankunft, dx, dy]* (Richtung zum Tor, Tausendstel), g = Gäste wie paket() (Tagesplan gastTag) mit Heimatort, Person, an, ab
var GASTC=new Map();
function tor(c){if(AUS7)return null;var t0=jetzt(),z=c.z,g=z&&z.rei,RG=c.RG,RS=c.RS||lib('reisen.js','AT3REISEN'),O=c.O,TA=c.TA,TD=c.TD;if(!g||!RG||!RS||!O||!TA||!TD)return null;
 var k=O.k|0,tk=z.tick|0,tg=Math.floor(tk/12000),N=RS.netz&&RS.netz(),PK=N&&N.pkt,GA=lib('gang.js','AT3GANG'),SF=lib('stadtfigur.js','AT3STADTFIGUR');
 function richt(b){if(!PK||b==null||b<0||b===k||b*2+1>=PK.length)return[0,0];var dx=PK[b*2]-PK[k*2],dy=PK[b*2+1]-PK[k*2+1];if(dx>WX7/2)dx-=WX7;else if(dx<-WX7/2)dx+=WX7;var l=Math.hypot(dx,dy)||1;return[Math.round(dx*1000/l),Math.round(dy*1000/l)]}
 // nächster Straßenknoten der Route am Ort k (Abfahrt: zweiter Knoten, Ankunft: vorletzter); ohne Route der Zielort
 function nb(i,ende,sonst){var s=RS._stand(g,i);if(s===RS.WARTET||s===RS.UNTERWEGS){var r=g.ro[i],o=g.rOff[r],n=g.rN[r];if(n>=2)return ende?g.pool[o+n-2]:g.pool[o+1]}return sonst}
 var raus=[],heim=[];if(c.AB)c.AB.forEach(function(e,nr){if(nr>=(O.n|0))return;var d;
  if(e.zu==='bald'){d=richt(nb(e.platz,false,e.nach));raus.push(nr,e.ab|0,d[0],d[1])}
  else if(e.zu==='heim'&&e.an>=0&&e.an<=tk+TOR_H){d=richt(nb(e.platz,true,e.von));heim.push(nr,e.an|0,d[0],d[1])}});
 // Gäste: am Ort (Rückreise wartet) und gleich Ankommende (unterwegs hierher, Ankunft in TOR_H)
 // Vorfilter nur mit den Rohfeldern (zustand() ist für alle Reisen zu teuer): Rückreise, die hier wartet, oder Hinreise, die hier endet
 var L=[],RUECK=1<<18,UW=RS.UNTERWEGS,RO=RS.ROUTE;for(var i=0;i<g.hoch&&L.length<GAST_MAX;i++){if(!(g.info[i]&32)||(g.wer[i]&0x7fff)===k||((g.wer[i]>>>15)&7)===7)continue;var s0=RS._stand(g,i),rr=g.ro[i];
  if(s0===UW){if(g.wer[i]&RUECK||g.pool[g.rOff[rr]+g.rN[rr]-1]!==k)continue}else if(!(g.wer[i]&RUECK)||(s0===RO?rr:g.pool[g.rOff[rr]])!==k)continue;
  var e=RG.zustand(z,i);if(!e)continue;
  if(e.zu==='gast'&&e.von===k){var db=richt(nb(i,false,e.nach));L.push({e:e,an:-1,ab:e.ab|0,a:db,b:db})}
  else if(e.zu==='weg'&&e.nach===k&&e.an>=0&&e.an<=tk+TOR_H){var da=richt(nb(i,true,e.von));L.push({e:e,an:e.an|0,ab:-1,a:da,b:da})}}
 var n=L.length,orte=[],OI=new Map(),tunK=Object.keys(TD.tun),TI={};tunK.forEach(function(x,j){TI[x]=j});
 function oi(o){if(!o)return -1;var q=JSON.stringify(o),j=OI.get(q);if(j==null){j=orte.length;OI.set(q,j);orte.push(o)}return j}
 var neuN=0,mehr=false,seg=[],off=new Int32Array(n+1),key=new Int32Array(n),hk=new Int32Array(n),hnr=new Int32Array(n),an=new Int32Array(n),ab=new Int32Array(n),dir=new Int32Array(n*4),st=new Uint8Array(n),ha=new Uint8Array(n),ga=new Uint8Array(n),namen={};
 for(var q=0;q<n;q++){var x=L[q],ee=x.e;off[q]=seg.length/6;key[q]=ee.heim*65536+ee.gi*8192+ee.los;hk[q]=ee.heim;an[q]=x.an;ab[q]=x.ab;dir[q*4]=x.a[0];dir[q*4+1]=x.a[1];dir[q*4+2]=x.b[0];dir[q*4+3]=x.b[1];hnr[q]=-1;
  var ck=(z.wg&&z.wg.seed)+':'+key[q],cv=GASTC.get(ck);      // Person des Gasts je Reise einmal (Heimatort aufbauen kostet)
  if(!cv&&neuN>=NEU_MAX){mehr=true;cv=[-1,4,0,0,'']}else if(!cv){neuN++;cv=[-1,4,0,0,''];var HO=c.ortVon?c.ortVon(ee.heim):null;if(HO){cv[4]=HO.name||'';var pn=RG.person(HO,ee.gi,ee.los);cv[0]=pn;var p=c.person?c.person(HO,pn):null;
    if(p){var fs=SF?SF.figurStand(p):2,h=SF&&SF.haltung?SF.haltung(p):null;h=h==null?0:h|0;if(fs===0&&h===3)fs=1;cv[1]=fs;cv[2]=h;cv[3]=GA?GA.gangWahl({stand:fs,talent:SF&&SF.talent?SF.talent(p):60,alter:p.alter|0}):0}}
   if(GASTC.size>8192)GASTC.clear();GASTC.set(ck,cv)}
  hnr[q]=cv[0];st[q]=cv[1];ha[q]=cv[2];ga[q]=cv[3];if(cv[0]>=0)namen[ee.heim]=cv[4];
  var T=TA.gastTag(TD,O,ee,tg);if(!T)continue;
  for(var s=0;s<T.segs.length;s++){var sg=T.segs[s];seg.push(Math.round(sg.ab*10),Math.round(sg.bis*10),sg.art==='weg'?1:0,TI[sg.tun]|0,oi(sg.ort),sg.art==='weg'?oi(sg.von):-1)}}
 off[n]=seg.length/6;
 // Tick, an dem reisegruende.js die Reisen dieses Orts für den nächsten Tag anlegt (reihum alle Orte je Spieltag): danach gleich neu fragen, damit keine Abfahrt verpasst wird
 var W=RG._welt&&RG._welt(),neu=-1;if(W&&g.gr&&k<W.nO){var sk=Math.ceil((k+1)*12000/W.nO)-1;neu=tg*12000+sk;if(neu<=tk)neu+=12000}
 return{k:k,tick:tk,tag:tg,neu:neu,mehr:mehr,raus:Int32Array.from(raus),heim:Int32Array.from(heim),g:{n:n,key:key,hk:hk,hnr:hnr,an:an,ab:ab,dir:dir,st:st,ha:ha,ga:ga,seg:Int32Array.from(seg),off:off,orte:orte,namen:namen},ms:jetzt()-t0}}

// ══ Hauptkern ══
var SW=null, GA=null, S64=null, O=null, ORTE=new Map(), AKT=[], HK=null, HKjobs=[], HKlauf=false, HKzeit=0, LISTE=[], LISTEN=[], LA=null, ANZ=null;
var BL=new Map(), WUNSCH=new Map(), WART=false, FEHLER=0, MASS=null, TYP=null, IND=new Map(), INDW=new Map(), INDWART=false;
var M={orte:0,aktiv:0,personen:0,kandidaten:0,gezeigt:0,drinnen:0,ms:0,maxMs:0,selMs:0,selRunde:0,selMaxRunde:0,paketMs:0,paketBytes:0,paketAnfragen:0,helferMs:0,karten:0,
 blaetterTyp:0,blaetterEigen:0,auftraege:0,ohneOrtskern:false,cap:0};
function handy(){try{return !!(root.matchMedia&&root.matchMedia('(pointer:coarse)').matches)&&Math.min(root.screen.width,root.screen.height)<900}catch(x){return false}}
var HANDY=false, CAP=CAP_PC, INDMAX=IND_PC;
// LW8: Obergrenzen aus dem Master-Editor (Menü „Tagesablauf“, „Obergrenzen der Figuren (LW8)“), gemerkt in localStorage at3.lw8.obergrenzen = {stadtPc, stadtHandy, umlandPc,
// umlandHandy (nahverkehr.js), verkehrPc, verkehrHandy (weltkarte.js)}; fehlt ein Wert, gilt die Grundzahl. Gilt beim nächsten Öffnen eines Orts und sofort in jedem offenen Spiel (Ereignis 'storage'). Notausschalter ?lw8=0 (nur Grundzahlen).
var LW8_KEY='at3.lw8.obergrenzen', LW8_AUS=/[?&]lw8=0\b/.test(Q), LW8_GRUND={stadtPc:CAP_PC,stadtHandy:CAP_HANDY,umlandPc:400,umlandHandy:150,verkehrPc:1200,verkehrHandy:1200}, LW8_SPANNE={stadt:[0,3000],umland:[0,2000],verkehr:[0,4000]};
function lw8Art(k){return k.replace(/(Pc|Handy)$/,'')}
function obergrenzen(){var o={},g=null,k;if(!LW8_AUS)try{g=JSON.parse(root.localStorage.getItem(LW8_KEY)||'null')}catch(x){}
 for(k in LW8_GRUND){var v=g&&g[k]!=null?+g[k]:NaN,sp=LW8_SPANNE[lw8Art(k)];o[k]=isFinite(v)?Math.max(sp[0],Math.min(sp[1],Math.round(v))):LW8_GRUND[k]}return o}
function obergrenzenSetzen(o){var a=obergrenzen(),k;for(k in LW8_GRUND)if(o&&o[k]!=null)a[k]=+o[k];try{if(o===null)root.localStorage.removeItem(LW8_KEY);else root.localStorage.setItem(LW8_KEY,JSON.stringify(a))}catch(x){}
 grenzen();return obergrenzen()}
function grenzen(){HANDY=handy();var g=obergrenzen();CAP=HANDY?g.stadtHandy:g.stadtPc;INDMAX=HANDY?IND_HANDY:IND_PC;AKT.forEach(function(t){t.sel=null})}
try{root.addEventListener&&root.addEventListener('storage',function(e){if(e.key===LW8_KEY&&O)grenzen()})}catch(x){}
function skript(src,glob){return new Promise(function(ok,no){if(root[glob])return ok(root[glob]);var s=document.createElement('script');s.src=src+(O&&O.V?'?v='+O.V:Q);s.onload=function(){ok(root[glob])};s.onerror=function(){no(new Error(src))};document.head.appendChild(s)})}
var LIBS=null;
function libs(){if(LIBS)return LIBS;LIBS=Promise.all([skript('stadtwege.js','AT3STADTWEGE'),skript('gang.js','AT3GANG').catch(function(){return null}),skript('stadtfigur.js','AT3STADTFIGUR').catch(function(){return null})])
 .then(function(r){SW=r[0];GA=r[1];S64=root.AT3_64||null;return true});LIBS.catch(function(){LIBS=null});return LIBS}

// Typen der Besucherblätter je Stand (Reihenfolge wie figurbild.js besucher: Stand i%20 aus dem Beutel)
function typen(){if(TYP)return TYP;var bag=[],T=[[],[],[],[],[],[],[]];STN.forEach(function(n,s){for(var i=0;i<n;i++)bag.push(s)});for(var t=0;t<60;t++)T[bag[t%bag.length]].push(t);return TYP=T}

// ── Orte: bekannt aus „ortNeu“ des Bildkerns (Nummer, Name, Kartenstücke), Plan und Ziele vom Ortskern, Karten vom Helfer, Paket vom Weltkern ──
function ortNeu(d){if(AUS||d==null||d.k==null)return;var t=ORTE.get(d.k);if(!t){t={k:d.k,name:d.name||'',bx0:1e9,by0:1e9,bx1:-1e9,by1:-1e9,plan:null,fragt:false,S:null,pk:null,pfragt:false,pZeit:0,alt:false,sel:null,id:0};ORTE.set(d.k,t)}
 else{ORTE.delete(d.k);ORTE.set(d.k,t);if(t.plan)t.alt=true}
 if(d.name)t.name=d.name;(d.stuecke||[]).forEach(function(s){var cx=(s/8192)|0,cy=s%8192;if(cx*64<t.bx0)t.bx0=cx*64;if(cy*64<t.by0)t.by0=cy*64;if(cx*64+64>t.bx1)t.bx1=cx*64+64;if(cy*64+64>t.by1)t.by1=cy*64+64});
 while(ORTE.size>32)ORTE.delete(ORTE.keys().next().value);M.orte=ORTE.size}
var FID=0;
function vomOrtskern(d){if(!d||d.art!=='stadtwege')return;var t=ORTE.get(d.k);if(!t)return;t.fragt=false;if(d.fehler){t.fehler=d.fehler;t.fZeit=Date.now();return}
 var key='lw6:'+d.k+':'+(d.sig||'')+':'+d.x0+':'+d.y0;t.plan={x0:d.x0,y0:d.y0,W:d.W,M:d.m,Z:d.Z,key:key,ms:d.ms};if(d.name&&!t.name)t.name=d.name;t.alt=false;t.S=null;
 if(t.bx1<t.bx0){t.bx0=d.x0;t.by0=d.y0;t.bx1=d.x0+d.W;t.by1=d.y0+d.W}if(LA)LA.plan()}
// Ort fertig machen (Schritt für Schritt, je Bild höchstens eine neue Anfrage je Art)
function bereit(t,A,tag){if(!t.plan){if(!t.fragt&&(!t.fehler||Date.now()-t.fZeit>10000)){if(A.ortskern&&A.ortskern({art:'stadtwege',id:++FID,k:t.k,gen:A.gen?A.gen():null})){t.fragt=true}else M.ohneOrtskern=true}return false}
 if(t.alt&&!t.fragt&&A.ortskern&&A.ortskern({art:'stadtwege',id:++FID,k:t.k,gen:A.gen?A.gen():null}))t.fragt=true;
 if(!SW){libs();return false}
 if(!t.pk||t.pk.tag!==tag){if(!t.pfragt&&O&&O.leben){t.pfragt=true;holen(t,tag)}if(!t.pk)return false}
 else if(!t.wfragt&&O&&O.lebenWeg&&(Date.now()-t.pZeit>(AUS7?PAKET_NEU:TOR_NEU)||torFaellig(t,A,tag))){t.wfragt=true;O.lebenWeg(t.k,toreWelt(t)).then(function(a){t.wfragt=false;t.pZeit=Date.now();var f=a&&a.fehlt;if(f&&t.pk&&f.length===t.pk.n)t.pk.fehlt=f;
   if(!AUS7)torNeu(t,a&&a.tor)},function(){t.wfragt=false;t.pZeit=Date.now()})}
 if(!t.S||t.S.key!==t.plan.key){t.S=SW.ortAus(t.plan.key,t.plan.W,t.plan.M,t.plan.Z,t.pk.Ostub);if(!t.S)return false;karten(t.S)}
 if(!t.S.gz||t.S.gz.O!==t.pk.Ostub){t.S.gz=null;M.umgeleitet=umleiten(t.S,t.pk.Ostub)}
 return true}
// Paket in Teilen zu TEIL Bewohnern holen (der Weltkern rechnet je Teil nur kurz), dann zusammensetzen
function holen(t,tag){var L=[],tq=jetzt();M.paketAnfragen++;
 (function weiter(von){O.leben(t.k,tag,von,von+TEIL).then(function(a){if(!a||!a.leben){t.pfragt=false;t.pZeit=Date.now();t.pFehler=a&&a.fehler||'leer';return}var x=a.leben;L.push(x);M.paketTeilMs=Math.max(M.paketTeilMs|0,a.ms|0);
   zusammenTeil(L,x);if(x.bis<x.N){weiter(x.bis);return}var alt=t.pk,P=zusammenEnde(L);t.pk=vorbereiten(P,t);t.pfragt=false;t.pZeit=Date.now();M.paketMs=jetzt()-tq;M.paketBytes=P.seg.byteLength+P.off.byteLength*2+P.n*4+P.sL.byteLength;
   if(!alt||alt.n!==P.n)t.sel=null;if(LA)LA.plan()},function(){t.pfragt=false;t.pZeit=Date.now()})})(0)}
// LW8: je Teil gleich beim Eintreffen umrechnen (zusammenTeil, je Teil rund 1 ms), am Ende nur noch kopieren (zusammenEnde, set()); vorher alles am Ende: größte Stadt der
// dichtesten Welt 22 ms ungedrosselt in einem Stück. zusammen(L) (Tests, Editor) = beides nacheinander, gleiches Ergebnis. Notausschalter ?lw8=0: alter Weg am Ende.
function zusammenTeil(L,x){if(LW8_AUS)return;var Z=L.z||(L.z={orte:[],OI:new Map(),seg:[],sL:[],ps:0,pl:0,off:new Int32Array(x.N+1),sOff:new Int32Array(x.N+1),fehlt:new Uint8Array(x.N),st:new Uint8Array(x.N),ha:new Uint8Array(x.N),ga:new Uint8Array(x.N)});
 var R=x.orte.map(function(o){var k=JSON.stringify(o),i=Z.OI.get(k);if(i==null){i=Z.orte.length;Z.OI.set(k,i);Z.orte.push(o)}return i}),ps=Z.ps,pl=Z.pl,q,i;
 for(q=0;q<x.n;q++){Z.off[x.von+q]=ps/6+x.off[q];Z.sOff[x.von+q]=pl+x.sOff[q]}
 var seg=new Int32Array(x.seg.length),sL=new Int32Array(x.sL.length);
 for(i=0;i<x.seg.length;i+=6){seg[i]=x.seg[i];seg[i+1]=x.seg[i+1];seg[i+2]=x.seg[i+2];seg[i+3]=x.seg[i+3];seg[i+4]=x.seg[i+4]>=0?R[x.seg[i+4]]:-1;seg[i+5]=x.seg[i+5]>=0?R[x.seg[i+5]]:-1}
 for(i=0;i<x.sL.length;i++)sL[i]=x.sL[i]>=0?R[x.sL[i]]:-1;Z.seg.push(seg);Z.sL.push(sL);Z.ps+=seg.length;Z.pl+=sL.length;Z.fehlt.set(x.fehlt,x.von);Z.st.set(x.st,x.von);Z.ha.set(x.ha,x.von);Z.ga.set(x.ga,x.von)}
function zusammenEnde(L){if(LW8_AUS||!L.z||L.length===1&&L[0].von===0)return zusammen0(L);var Z=L.z,A0=L[0],N=A0.N,seg=new Int32Array(Z.ps),sL=new Int32Array(Z.pl),p=0;
 Z.seg.forEach(function(a){seg.set(a,p);p+=a.length});p=0;Z.sL.forEach(function(a){sL.set(a,p);p+=a.length});Z.off[N]=Z.ps/6;Z.sOff[N]=Z.pl;L.z=null;
 return{k:A0.k,n:N,von:0,bis:N,N:N,name:A0.name,tag:A0.tag,geb:A0.geb,hz:A0.hz,orte:Z.orte,tun:A0.tun,en:A0.en,seg:seg,off:Z.off,fehlt:Z.fehlt,st:Z.st,ha:Z.ha,ga:Z.ga,sOff:Z.sOff,sL:sL,takt:A0.takt,zs:A0.zs}}
function zusammen(L){if(LW8_AUS||L.length===1&&L[0].von===0)return zusammen0(L);var K=L.slice();L.forEach(function(x){zusammenTeil(K,x)});return zusammenEnde(K)}
function zusammen0(L){if(L.length===1&&L[0].von===0)return L[0];var A0=L[0],N=A0.N,orte=[],OI=new Map(),nseg=0,nsl=0;L.forEach(function(x){nseg+=x.seg.length;nsl+=x.sL.length});
 var seg=new Int32Array(nseg),off=new Int32Array(N+1),sL=new Int32Array(nsl),sOff=new Int32Array(N+1),fehlt=new Uint8Array(N),st=new Uint8Array(N),ha=new Uint8Array(N),ga=new Uint8Array(N),ps=0,pl=0;
 L.forEach(function(x){var R=x.orte.map(function(o){var k=JSON.stringify(o),i=OI.get(k);if(i==null){i=orte.length;OI.set(k,i);orte.push(o)}return i});
  for(var q=0;q<x.n;q++){off[x.von+q]=ps/6+x.off[q];sOff[x.von+q]=pl+x.sOff[q]}
  for(var i=0;i<x.seg.length;i+=6){seg[ps+i]=x.seg[i];seg[ps+i+1]=x.seg[i+1];seg[ps+i+2]=x.seg[i+2];seg[ps+i+3]=x.seg[i+3];seg[ps+i+4]=x.seg[i+4]>=0?R[x.seg[i+4]]:-1;seg[ps+i+5]=x.seg[i+5]>=0?R[x.seg[i+5]]:-1}
  for(i=0;i<x.sL.length;i++)sL[pl+i]=x.sL[i]>=0?R[x.sL[i]]:-1;ps+=x.seg.length;pl+=x.sL.length;fehlt.set(x.fehlt,x.von);st.set(x.st,x.von);ha.set(x.ha,x.von);ga.set(x.ga,x.von)});
 off[N]=ps/6;sOff[N]=pl;return{k:A0.k,n:N,von:0,bis:N,N:N,name:A0.name,tag:A0.tag,geb:A0.geb,hz:A0.hz,orte:orte,tun:A0.tun,en:A0.en,seg:seg,off:off,fehlt:fehlt,st:st,ha:ha,ga:ga,sOff:sOff,sL:sL,takt:A0.takt,zs:A0.zs}}
function vorbereiten(P,t){var alt=t&&t.pk;   // LW8: gleiche Gebäude wie im alten Paket (neuer Spieltag) → alter Stub, Umleitungen (umleiten, gedrosselt 25 ms) und Zielspeicher bleiben
 P.Ostub=!LW8_AUS&&alt&&alt.k===P.k&&alt.Ostub&&alt.geb&&P.geb&&alt.geb.length===P.geb.length&&JSON.stringify(alt.geb)===JSON.stringify(P.geb)?alt.Ostub:{geb:P.geb,k:P.k};P.c={O:P.Ostub,hausZahl:P.hz,nr:0,vorher:null};P.h=new Uint32Array(P.n);for(var i=0;i<P.n;i++)P.h[i]=mix((P.k+1)*0x9e3779b1^mix(i+0x51ed));
 P.streu=new Map();return P}
// Karten im eigenen Helferkern (Pakete nacheinander), ohne Worker auf dem Hauptkern in Zeitscheiben
function helfer(){if(HK)return HK;try{var w=new Worker('helfer.js'+Q),ch=new MessageChannel();w.postMessage({art:'port',port:ch.port2},[ch.port2]);HK={w:w,p:ch.port1,ok:null};ch.port1.onmessage=function(e){var f=HK&&HK.ok;if(HK)HK.ok=null;if(f)f(e.data.wert)}}
 catch(x){HK={hier:true}}return HK}
function karten(S){if(S.fertig>=S.offen)return;SW.auftraege(S).forEach(function(a){HKjobs.push({S:S,a:a})});weiterHelfer()}
function weiterHelfer(){if(HKlauf||!HKjobs.length)return;var j=HKjobs.shift();if(!j.S||!SW)return weiterHelfer();HKlauf=true;HKzeit=Date.now();var H=helfer();
 var fertig=function(r){HKlauf=false;HKzeit=Date.now();if(r){SW.aufnehmen(j.S,r);M.helferMs=j.S.helferMs;M.karten=j.S.fertig}if(LA)LA.plan();weiterHelfer()};
 if(H.hier)setTimeout(function(){fertig(SW.rechnen(j.a))},0);else{H.ok=fertig;H.p.postMessage(j.a,[])}}
function helferZu(){if(HK&&!HK.hier&&!HKlauf&&!HKjobs.length&&Date.now()-HKzeit>HELFER_ZU){try{HK.w.terminate()}catch(x){}HK=null}}

// Arbeit ohne Gebäude im Plan (Jäger, Torfstecher, Höfe, Steinbruch, Weinberg … liegen draußen vor der Stadt): statt auf den Platz (LW5-Ersatz) durchs Tor hinaus,
// fest je Gebäude ein Tor. Füllt nur den Zwischenspeicher von stadtwege.js gebZiel (S.gz) für diesen Ort; LW5 selbst bleibt unverändert.
function umleiten(S,Og){var G=S.Z.gruppen,n=0;if(!G.tor.length||!Og||!Og.geb)return 0;for(var gi=0;gi<Og.geb.length;gi++){var r=SW.gebZiel(S,Og,gi);if(r>=0&&S.Z.art[r]==='platz'){S.gz.m.set(gi,G.tor[mix(gi*0x9e37+7)%G.tor.length]);n++}}return n}
// ── Lage einer Person zur Minute m (Plan-Felder) ──
function segBei(P,nr,m10){var a=P.off[nr],b=P.off[nr+1];if(a===b)return -1;var lo=a,hi=b-1;while(lo<hi){var mid=(lo+hi+1)>>1;if(P.seg[mid*6]<=m10)lo=mid;else hi=mid-1}return lo}
function streifeZ(P,nr,m){var a=P.sOff[nr],L=P.sOff[nr+1]-a;if(!L)return null;var j=Math.floor(m/P.takt);j=((j%L)+L)%L;return P.orte[P.sL[a+j]]||null}
function ortZ(P,nr,o,m){return o.art==='streife'?{art:'streife',geb:-1,ziel:streifeZ(P,nr,m)}:o}
// nr < P.n: Bewohner; ab P.n: Gäste (LW7, t.G). Verreiste (fehlt) nur auf dem Weg Haus → Tor vor der Abfahrt bzw. Tor → Haus nach der Ankunft (LW7)
function lage(t,nr,m){var P=t.pk;if(nr>=P.n)return t.G&&!AUS7?gastLage(t,nr-P.n,m):null;if(P.fehlt[nr])return t.tw&&!AUS7?reiseLage(t,nr,m):null;return lageP(t,P,nr,m)}
function lageP(t,P,nr,m){var i=segBei(P,nr,m*10);if(i<0)return null;var s=P.seg,o=i*6,c=P.c;c.nr=P.gast?null:nr;if(P.gast)c.heim=P.hk[nr];
 c._P=P;c._n=nr;if(!c._vh)c._vh=function(mm){var P2=c._P,n2=c._n,j=segBei(P2,n2,mm*10);if(j<0)return null;var oo=P2.orte[P2.seg[j*6+4]];return{ort:ortZ(P2,n2,oo,mm)}};c.vorher=c._vh;   // LW8: eine Funktion je Paket statt je Aufruf (weniger Müll, seltener Speicherbereinigung)
 var r={art:s[o+2]?'weg':'da',ab:s[o]/10,bis:s[o+1]/10,min:m,ort:P.orte[s[o+4]],von:s[o+5]>=0?P.orte[s[o+5]]:null,tun:s[o+3],seg:i};
 if(r.ort.art==='streife')r.ort=ortZ(P,nr,r.ort,m);      // wie tagesablauf.js lageIn: Streife zeigt ihr Ziel zur Minute m
 var L=SW.lage(t.S,r,c);if(!L)return null;L.tun=r.tun;if(r.art==='da'&&P.orte[s[o+4]].art!=='streife'){L.ab=r.ab;L.bis=r.bis}      // NK12a: ab/bis = so lange bleibt sie genau dort
 // Ersatzziel: Arbeit oder Gang in ein Gebäude, das der Plan nicht hat → LW5 schickt auf Platz oder Tor. Wer dort „da“ ist, gilt als drinnen (sonst stünde ein Block Leute im Quadrat)
 if(L.art==='da'&&r.art==='da'&&L.ziel!=null&&r.ort.geb>=0){var za=t.S.Z.art[L.ziel];if(za==='platz'||za==='tor'){L.innen=true;L.ersatz=true;if(za==='tor')L.draussen=true}}
 return L}

// ── LW7: Weg zwischen Stadt und Straße ──
var TXT={raus:'Leaving town',heim:'Coming home',an:'Arriving',ab:'Leaving town'};
function minAbs(t,m){return(t.tagNow!=null?t.tagNow:t.pk.tag)*1440+m}
function tickMin(x){return x*1440/12000}
function torFaellig(t,A,tag){if(AUS7)return false;var T=t.tor;if(!T||T.tag!==tag)return true;if(T.mehr&&Date.now()-t.pZeit>1000)return true;return T.neu>=0&&A&&A.tick&&A.tick()>T.neu}
// LW1b: Tore dieses Plans für die Weltkarte (strassenlinie.js tore): [x0, y0, W, i, j …] in der Reihenfolge von gruppen.tor, damit die Reisenden am selben Tor beginnen
function toreWelt(t){if(AUS1B||!t.S||!t.plan)return null;var S=t.S,L=S.Z.gruppen.tor;if(!L||!L.length)return null;var o=[t.plan.x0,t.plan.y0,S.W];
 for(var i=0;i<L.length;i++){var c=S.Z.c[L[i]];o.push(c%S.W,(c-c%S.W)/S.W)}return o}
// Tor in Richtung (dx, dy) vom Plan aus: das Tor, das am weitesten in diese Richtung liegt; ohne Richtung fest je Person
function torZiel(t,dx,dy,h){var S=t.S,L=S&&S.Z.gruppen.tor;if(!L||!L.length)return -1;if(!dx&&!dy)return L[h%L.length];var W=S.W,b=-1,bw=-1e18;
 for(var i=0;i<L.length;i++){var c=S.Z.c[L[i]],x=c%W-W/2,y=(c-c%W)/W-W/2,v=x*dx+y*dy;if(v>bw){bw=v;b=L[i]}}return b}
function wegPunkt(t,a,b,m0,m1,M,txt,innenEnde){if(a<0||b<0)return null;var P=SW.pfad(t.S,a,b);if(!P)return null;var s=Math.min(P.C,(M-m0)*P.C/Math.max(1e-6,m1-m0)),p=SW.punkt(t.S,P,s);
 return{x:p.x,y:p.y,art:'weg',innen:false,pfad:P,von:a,nach:b,echt:P.echt,tun:-1,txt:txt}}
function wegDauer(t,a,b){if(a<0||b<0)return WEG_MIN;var P=SW.pfad(t.S,a,b);return Math.max(WEG_MIN,P?P.C/TEMPO7:WEG_MIN)}
// Ziel eines Planorts (Index in P.orte) für Person nr; Schlafplatz = Ort des ersten Abschnitts „schlafen“
function zielP(t,P,nr,oi){var o=P.orte[oi];if(!o)return -1;var c=P.c;c.nr=P.gast?null:nr;if(P.gast)c.heim=P.hk[nr];return SW.zielVon(t.S,o.art==='streife'?{art:'tor',geb:-1}:o,c)}
function heimZiel(t,nr){var P=t.pk,s=P.seg,a=P.off[nr],b=P.off[nr+1],ti=P.tun.indexOf('schlafen');for(var i=a;i<b;i++)if(s[i*6+3]===ti&&!s[i*6+2])return zielP(t,P,nr,s[i*6+4]);return a<b?zielP(t,P,nr,s[a*6+4]):-1}
// Bewohner auf Reise: Haus → Tor bis zur Abfahrt, Tor → Haus ab der Ankunft
function reiseLage(t,nr,m){var w=t.tw,M=minAbs(t,m),e=w.raus.get(nr),h=t.pk.h[nr];
 if(e){var mab=tickMin(e[0]);if(M<mab&&M>=mab-120){var zh=heimZiel(t,nr),zt=torZiel(t,e[1],e[2],h),d=wegDauer(t,zh,zt);if(M>=mab-d)return wegPunkt(t,zh,zt,mab-d,mab,M,TXT.raus)}return null}
 e=w.heim.get(nr);if(e){var man=tickMin(e[0]);if(M>=man&&M<man+120){var zt2=torZiel(t,e[1],e[2],h),zh2=heimZiel(t,nr),d2=wegDauer(t,zt2,zh2);if(M<man+d2)return wegPunkt(t,zt2,zh2,man,man+d2,M,TXT.heim)}}
 return null}
// Gast gi: vor der Ankunft auf der Straße (nicht hier), danach Tor → Ziel des Tagesplans, dann Tagesplan, vor der Abfahrt Ziel → Tor, danach fort
function gastLage(t,gi,m){var G=t.G;if(gi>=G.n)return null;      // AP10: Die Auswahl zeigt noch die alte Liste, während die neue entsteht; inzwischen sind weniger Gäste da
 var M=minAbs(t,m),an=G.an[gi],ab=G.ab[gi],h=G.h[gi];
 if(an>=0&&M<tickMin(an))return null;if(ab>=0&&M>=tickMin(ab))return null;
 if(an>=0&&M<tickMin(an)+120){var man=tickMin(an),zt=torZiel(t,G.dir[gi*4],G.dir[gi*4+1],h),zz=planZiel(t,G,gi,m-(M-man)+15),d=wegDauer(t,zt,zz);if(M<man+d)return wegPunkt(t,zt,zz,man,man+d,M,TXT.an)}
 if(ab>=0&&M>=tickMin(ab)-120){var mab=tickMin(ab),zt2=torZiel(t,G.dir[gi*4+2],G.dir[gi*4+3],h),zq=planZiel(t,G,gi,m-(M-mab)-120),d2=wegDauer(t,zq,zt2);if(M>=mab-d2)return wegPunkt(t,zq,zt2,mab-d2,mab,M,TXT.ab)}
 return lageP(t,G,gi,m)}
// Ziel des Tagesplans zur Minute m (auf dem Weg: wohin)
function planZiel(t,P,nr,m){m=Math.max(0,Math.min(1439.9,m));var i=segBei(P,nr,m*10);return i<0?-1:zielP(t,P,nr,P.seg[i*6+4])}
// Antwort des Weltkerns übernehmen; Ankunftszeiten merken (aus „kommt gleich“ wird „Gast“, dessen Ankunft der Weltkern nicht mehr kennt)
function torNeu(t,T){if(!T){t.tor={leer:true,tag:t.pk?t.pk.tag:-1,neu:-1};t.G=null;t.tw=null;M.torMs=-1;return}var mem=t.anMem||(t.anMem=new Map()),g=T.g;
 for(var i=0;i<g.n;i++){var k=g.key[i];if(g.an[i]>=0)mem.set(k,[g.an[i],g.dir[i*4],g.dir[i*4+1]]);else{var x=mem.get(k);if(x){g.an[i]=x[0];g.dir[i*4]=x[1];g.dir[i*4+1]=x[2]}}}
 mem.forEach(function(v,k){if(v[0]<T.tick-12000)mem.delete(k)});
 var raus=new Map(),heim=new Map();for(i=0;i<T.raus.length;i+=4)raus.set(T.raus[i],[T.raus[i+1],T.raus[i+2],T.raus[i+3]]);for(i=0;i<T.heim.length;i+=4)heim.set(T.heim[i],[T.heim[i+1],T.heim[i+2],T.heim[i+3]]);
 t.tor=T;t.tw={raus:raus,heim:heim};t.G=null;gastVorb(t);M.torMs=T.ms;M.gaeste=g.n;M.abreisend=raus.size;M.heimkehr=heim.size;if(t.sel)t.sel.R=null;if(LA)LA.plan()}
function gastVorb(t){var T=t.tor;if(!T||T.leer||!t.pk){t.G=null;return null}if(t.G&&t.G.pk===t.pk)return t.G;var g=T.g,P=t.pk,by=new Map();for(var i=0;i<g.n;i++)by.set(g.key[i],i);
 var h=new Uint32Array(g.n);for(i=0;i<g.n;i++)h[i]=mix(g.key[i]^0x6a09e667);
 t.G={gast:true,pk:P,n:g.n,seg:g.seg,off:g.off,orte:g.orte,tun:P.tun,en:P.en,st:g.st,ha:g.ha,ga:g.ga,an:g.an,ab:g.ab,dir:g.dir,hk:g.hk,hnr:g.hnr,key:g.key,namen:g.namen,h:h,by:by,
  sOff:new Int32Array(g.n+1),sL:new Int32Array(0),takt:P.takt,c:{O:P.Ostub,hausZahl:P.hz,nr:null,heim:0,vorher:null},streu:P.streu};return t.G}
// Gesamtzahl (Bewohner + Gäste) und Kennwerte je Index
function zahl(t){return t.pk.n+(t.G&&!AUS7?t.G.n:0)}
function hashI(t,i){var P=t.pk;return i<P.n?P.h[i]:t.G.h[i-P.n]}
function gaI(t,i){var P=t.pk;return i<P.n?P.ga[i]:t.G.ga[i-P.n]}
// Für den Nahverkehr (LW2b): wo ist Bewohner nr von Ort k zum Tick tick? {wo:'stadt'|'haus'|'draussen'|'reise', x, y (Weltfelder), tor (Plan-Ziel bei draußen)} oder null (Ort nicht offen)
function wo(k,nr,tick){var t=ORTE.get(k);if(!t||!t.pk||!t.S||nr<0||nr>=t.pk.n)return null;var tg=Math.floor(tick/12000),m=(tick-tg*12000)*1440/12000,alt=t.tagNow;t.tagNow=tg;
 var L=lage(t,nr,m);t.tagNow=alt;var x0=t.plan.x0,y0=t.plan.y0;
 if(!L)return{wo:t.pk.fehlt[nr]?'reise':'haus'};if(L.draussen)return{wo:'draussen',x:x0+L.x,y:y0+L.y,tor:L.ziel};return{wo:L.innen?'haus':'stadt',x:x0+L.x,y:y0+L.y}}
// Draußen Stehende verteilen sich um ihr Ziel (bis 2 Felder, nur begehbare Felder außer Hausinnerem), fest je Person
function streu(t,z,h){var P=t.pk,L=P.streu.get(z);if(!L){var S=t.S,W=S.W,c=S.Z.c[z],i0=c%W,j0=(c-i0)/W;L=[];for(var dj=-2;dj<=2;dj++)for(var di=-2;di<=2;di++){var i=i0+di,j=j0+dj;if(i<0||j<0||i>=W||j>=W)continue;var k=j*W+i,v=S.M[k]&15;if(v&&v!==7&&S.idx[k]>=0)L.push(di,dj)}
  if(!L.length)L.push(0,0);P.streu.set(z,L)}var q=(h%(L.length>>1))*2;return[L[q]+((h>>>8)&255)/255*.6-.3,L[q+1]+((h>>>16)&255)/255*.6-.3]}

// NK12a: Wer laut Tagesplan bis zur Minute bis[nr] am selben Ziel bleibt, wird bis dahin nicht neu gerechnet (drinnen sind meist über neun von zehn). Gilt je Paket und Stadtplan;
// wer geht, Streife, Gäste und Verreiste rechnen immer. Das Ergebnis ist genau das von lage()
var WAHL_MS=400,DRIN={innen:true,art:'da'};
function merker(t){var P=t.pk,F=t.daheim;if(!F||F.P!==P||F.S!==t.S||F.gz!==t.S.gz)F=t.daheim={P:P,S:t.S,gz:t.S.gz,ab:new Float32Array(P.n).fill(1e9),bis:new Float32Array(P.n),L:new Array(P.n).fill(null)};return F}
function lageM(t,nr,m){var P=t.pk;if(nr>=P.n||P.fehlt[nr])return lage(t,nr,m);var F=merker(t);if(m>=F.ab[nr]&&m<F.bis[nr])return F.L[nr];var L=lage(t,nr,m);if(L&&L.bis!=null){F.ab[nr]=L.ab;F.bis[nr]=L.bis;F.L[nr]=L.innen?DRIN:L}return L}

// ── Auswahl im Ausschnitt (Zeitanteile) ──
function auswahl(t,A,R,m,lod,budget,bild){var P=t.pk,sel=t.sel;if(!sel||sel.done&&jetzt()-sel.t>=SEL_MS||sel.R!==R.key){
  var neu={i:0,kand:[],t:jetzt(),R:R.key,done:false,liste:sel&&sel.liste||[],ms:0};t.sel=sel=neu}
 if(sel.done)return;var sv,t0=jetzt(),x0=t.plan.x0,y0=t.plan.y0,ux0=R.u0-x0,ux1=R.u1-x0,vy0=R.v0-y0,vy1=R.v1-y0;
 var NZ=zahl(t),_tb=t0,Pn=P.n,F=merker(t);if(!M.spitzen)M.spitzen=[];while(sel.i<NZ){var nr=sel.i++;if(nr<Pn&&m>=F.ab[nr]&&m<F.bis[nr]&&F.L[nr]===DRIN&&!P.fehlt[nr]){if((sel.i&255)===0&&jetzt()-t0>budget)break;continue}var L=lageM(t,nr,m);if(L&&!L.innen&&L.x>=ux0&&L.x<=ux1&&L.y>=vy0&&L.y<=vy1&&(!bild||(L.art!=='weg'&&L.ziel!=null?(sv=streu(t,L.ziel,hashI(t,nr)),bild(L.x+sv[0],L.y+sv[1])):bild(L.x,L.y))))sel.kand.push(nr);if((sel.i&7)===0){var _j=jetzt();if(_j-_tb>8&&M.spitzen.length<12)M.spitzen.push([Math.round(_j-_tb),sel.i-8,NZ,t.pk.n]);_tb=_j;if(_j-t0>budget)break}}      // LW8: alle 8 statt 32 (ein Weg, der zum ersten Mal gelaufen wird, kostet gedrosselt bis 16 ms)
 sel.ms+=jetzt()-t0;if(sel.i<NZ)return;
 var cap=Math.max(0,Math.round(CAP*LODF[Math.min(3,lod)]/Math.max(1,AKT.length)));M.cap=cap;cap=Math.round(cap*RAND_F);M.kandidaten=M.kandidatenRand=sel.kand.length;
 if(sel.kand.length>cap){sel.kand.sort(function(a,b){return hashI(t,a)-hashI(t,b)});sel.kand.length=cap}      // fest je Person: dieselben bleiben im Bild, kein Flackern
 sel.liste=sel.kand;sel.done=true;M.selRunde=sel.ms;if(sel.ms>M.selMaxRunde)M.selMaxRunde=sel.ms}

// ── Blätter (figurbild.js über den Kampfkern) ──
function farben(pal){var S=S64||root.AT3_64;return S.PALETTEN[pal||S.PALETTE].farben.map(function(f){return S.farbe(f)})}
function leinwand(w,h,px,pal){var P=farben(pal),c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data;
 for(var i=0;i<px.length;i++){var n=px[i];if(n===255)continue;var f=P[n];if(!f)continue;d[i*4]=f[0];d[i*4+1]=f[1];d[i*4+2]=f[2];d[i*4+3]=255}x.putImageData(im,0,0);return c}
function massVon(R){var P={};R.posen.forEach(function(p){P[p.id]=p.ab});return{w:R.fw,h:R.fh,ax:R.ax,ay:R.ay,P:P}}
function typBlatt(ty){var B=BL.get(ty);if(B)return B;if(!WUNSCH.has(ty))WUNSCH.set(ty,1);return null}
function bestellen(){if(WART||FEHLER>=3||!O||!O.anschluss||!WUNSCH.size)return;var ty=Array.from(WUNSCH.keys()).slice(0,TYP_JOB);WART=true;M.auftraege++;
 O.anschluss().then(function(KA){return KA.kfiguren({btypen:ty,bseed:O.seed()>>>0,lasten:false},'',O.V||'')}).then(function(R){if(!MASS)MASS=massVon(R);
  R.blaetter.forEach(function(b){WUNSCH.delete(b.pid);BL.set(b.pid,{c:leinwand(b.w,b.h,b.p64,R.palette)});M.blaetterTyp=BL.size});ty.forEach(function(x){WUNSCH.delete(x)});FEHLER=0},function(e){FEHLER++;console.warn('Stadtleben, Blätter:',e)})
  .then(function(){WART=false;if(LA)LA.plan()})}
// Eigene Blätter für die nächsten Figuren (nur 1×): Person vom Weltkern, Figur aus stadtfigur.js, Blatt vom Kampfkern
function eigenBlatt(k,nr){var key=k*1e6+nr,B=IND.get(key);if(B){B.zu=Date.now();return B}if(!INDW.has(key)&&INDW.size<64)INDW.set(key,{k:k,nr:nr});return null}
function eigenBestellen(){if(INDWART||!INDW.size||!O||!O.anschluss||!O.person||!root.AT3STADTFIGUR)return;var L=Array.from(INDW.values()).slice(0,IND_JOB);L.forEach(function(e){INDW.delete(e.k*1e6+e.nr)});INDWART=true;M.auftraege++;
 var SF=root.AT3STADTFIGUR;Promise.all(L.map(function(e){return O.person(e.k,e.nr).then(function(p){return p||null},function(){return null})})).then(function(ps){var gs=[],keys=[];
  ps.forEach(function(p,i){if(!p)return;var g=(SF.figur||SF.gladiator)(p,''),h=SF.haltung?SF.haltung(p):null;var e={pid:gs.length,g:g};if(h!=null)e.haltung=h;gs.push(e);keys.push(L[i].k*1e6+L[i].nr)});if(!gs.length)return null;
  return O.anschluss().then(function(KA){return KA.kfiguren({gs:gs,lasten:false,tuch:true},'',O.V||'')}).then(function(R){if(!MASS)MASS=massVon(R);R.blaetter.forEach(function(b){var key=keys[b.pid];if(key!=null)IND.set(key,{c:leinwand(b.w,b.h,b.p64,R.palette),zu:Date.now()})});
   raeumen();M.blaetterEigen=IND.size})}).catch(function(e){console.warn('Stadtleben, eigene Blätter:',e)}).then(function(){INDWART=false;if(LA)LA.plan()})}
function raeumen(){if(IND.size<=INDMAX*2)return;var L=[];IND.forEach(function(B,k){L.push([B.zu,k])});L.sort(function(a,b){return a[0]-b[0]});while(L.length>INDMAX*2)IND.delete(L.shift()[1])}

// ── Malen: A = {g, cam(), tick(), hoeheBei(x,y), umX, WX, zf(), plan(), ortskern(m), gen(), cv} wie weltkarte.js RHAPI ──
// LW8: Auswahl über einen Rand von einem Viertel Bild hinaus (RAND_BILD) und Schlüssel auf 16 Felder gerundet: beim Verschieben läuft die Runde zu Ende, statt in jedem Bild neu
// anzufangen (vorher fing sie bei jedem Feld neu an, beim Wischen kam nie eine Figur dazu). Gemalt wird weiter nur, was im Bild steht. ?lw8=0: wie vorher.
// Schlüsselraster ein Viertel des Bilds (mindestens 4 Felder); die Grenze gilt für das Bild, in der Auswahl darum × (1 + 2·RAND_BILD)² (die Ränder), gemalt höchstens die Grenze.
var RAND_BILD=LW8_AUS?0:.25, RAND_F=(1+2*RAND_BILD)*(1+2*RAND_BILD);
function rechteck(A,CX,CY,Z,W,H){var hb=W/2*Z*(1+2*RAND_BILD),hh=H/2*Z*(1+2*RAND_BILD),R=6,uu=[],vv=[];[[CX-hb,CY-hh],[CX+hb,CY-hh],[CX-hb,CY+hh+64],[CX+hb,CY+hh+64]].forEach(function(p){uu.push((p[0]/32+p[1]/16)/2);vv.push((p[1]/16-p[0]/32)/2)});
 var r={u0:Math.min.apply(null,uu)-R,u1:Math.max.apply(null,uu)+R,v0:Math.min.apply(null,vv)-R,v1:Math.max.apply(null,vv)+R};var KF=4;if(RAND_BILD){KF=Math.max(4,Math.round((r.u1-r.u0)*RAND_BILD/(1+2*RAND_BILD)));r.u0=Math.floor(r.u0/KF)*KF;r.v0=Math.floor(r.v0/KF)*KF;r.u1=Math.ceil(r.u1/KF)*KF;r.v1=Math.ceil(r.v1/KF)*KF}
 r.key=Math.round(r.u0/KF)+':'+Math.round(r.v0/KF)+':'+Math.round((r.u1-r.u0)/KF);return r}
function wrapU(A,u,x){if(!A.WX)return u;return u+Math.round((x-u)/A.WX)*A.WX}
// LW8: größte Zeit je Teil des Malens (Auswahl, Lage der Gewählten, Figuren malen) für die Abschlussmessung; zurücksetzen mit messNeu()
function tm(k,v){if(!(M[k]>=v))M[k]=v}
function malen(A,CX,CY,Z,W,H,N){LA=A;if(N)LISTEN=[];else{LISTE=[];if(!A.frei)LISTEN=[]}var cam=A.cam();if(AUS||cam.lod>=4){M.gezeigt=0;M.aktiv=0;return false}
 var t0=jetzt(),g=A.g,tk=A.tick(),tag=Math.floor(tk/12000),m=(tk-tag*12000)*1440/12000;M.minute=Math.round(m);M.tag=tag;var R=rechteck(A,CX,CY,Z,W,H),geht=false,n=0,drin=0,sz=0;
 // aktive Orte: Kartenstücke berühren den Ausschnitt; die nächsten AKTIV zur Bildmitte
 var mu=cam.x,mv=cam.y,L=[];ORTE.forEach(function(t){var bx0=wrapU(A,t.bx0,mu),bx1=bx0+(t.bx1-t.bx0);if(bx1<R.u0||bx0>R.u1||t.by1<R.v0||t.by0>R.v1)return;var dx=(bx0+bx1)/2-mu,dy=(t.by0+t.by1)/2-mv;L.push([dx*dx+dy*dy,t])});
 L.sort(function(a,b){return a[0]-b[0]});AKT=L.slice(0,AKTIV).map(function(e){return e[1]});M.aktiv=AKT.length;
 var budget=SLICE_MS/Math.max(1,AKT.length),gt=jetzt(),fein=N&&AKT.every(function(t){return t.sel&&t.sel.liste.length});if(fein)budget*=.3;      // NK12a: Stehen schon Leute da, darf die nächste Runde länger dauern

 AKT.forEach(function(t){if(!bereit(t,A,tag))return;var P=t.pk;M.personen=P.n;t.tagNow=tag;if(t.tor&&!t.tor.leer&&(!t.G||t.G.pk!==P))gastVorb(t);var x0=wrapU(A,t.plan.x0,mu),y0=t.plan.y0,Rt={u0:R.u0+(t.plan.x0-x0),u1:R.u1+(t.plan.x0-x0),v0:R.v0,v1:R.v1,key:R.key};
  var h=A.hoeheBei(A.umX?A.umX(Math.floor(t.plan.x0+t.plan.W/2)):Math.floor(t.plan.x0+t.plan.W/2),Math.floor(t.plan.y0+t.plan.W/2));if(h==null)h=cam.z;var hS=A.frei?0:A.stadtStufe?A.stadtStufe(t.k):null;if(hS!=null)h=hS;   // SD5b: genau auf dem Stadtbild
  var _t1=jetzt();auswahl(t,A,Rt,m,cam.lod,budget,function(x,y){var X=x0+x,Y=y0+y,sx=((X-Y)*32-CX)/Z+W/2,sy=((X+Y)*16-h*8-CY)/Z+H/2;return sx>-48-W*RAND_BILD&&sy>-64-H*RAND_BILD&&sx<W+48+W*RAND_BILD&&sy<H+96+H*RAND_BILD});var _t2=jetzt();tm('teilAuswahl',_t2-_t1);var sel=t.sel;if(!sel)return;if(!sel.done)geht=true;
  // NK12a: Stehen viel mehr Leute zur Wahl, als die Nahansicht zeigt, gilt die engere Wahl WAHL_MS lang: Dann kostet ein Bild nur die Gezeigten
  var lang=N&&sel.liste.length>N.max*1.5,wahl=lang&&t.wahl&&t.wahl.von===sel.liste&&t.wahl.lod===cam.lod&&jetzt()-t.wahl.t<WAHL_MS?t.wahl:null;
  var D=[];(wahl?wahl.nr:sel.liste).forEach(function(nr){var Lg=lageM(t,nr,m);if(!Lg)return;if(Lg.innen){drin++;return}var x=Lg.x,y=Lg.y,dir=null,gehe=Lg.art==='weg',bu=((x0+x-y0-y)*32-CX)/Z+W/2,bv=((x0+x+y0+y)*16-h*8-CY)/Z+H/2,br=56+180/Z;if(bu<-br||bv<-br||bu>W+br||bv>H+br+48)return;      // NK12a: im Rand der Auswahl, nicht im Bild (180 = Streuung um das Ziel und Schritte aus gang.js)
   if(gehe){var L2=lage(t,nr,m+.3);if(L2){var dx=L2.x-x,dy=L2.y-y;if(dx||dy)dir=dx-dy}geht=true}
   else if(Lg.ziel!=null){var sv=streu(t,Lg.ziel,hashI(t,nr));x+=sv[0];y+=sv[1]}
   var X=x0+x,Y=y0+y;D.push({nr:nr,X:X,Y:Y,q:X+Y,g:gehe,d:dir,tun:Lg.tun})});
  D.sort(function(a,b){return a.q-b.q});var _t3=jetzt();tm('teilLage',_t3-_t2);
  var GAx=GA,tt=jetzt(),indN=0,nah=cam.lod===0,mx=W/2,my=H/2,nahL=nah?[]:null;
  if(!N)g.imageSmoothingEnabled=hS!=null&&cam.lod>0;   // SD5b: verkleinerte Figuren weich, sonst fehlen ihnen Bildpunkte
  var capBild=RAND_BILD?Math.max(0,Math.round(CAP*LODF[Math.min(3,cam.lod)]/Math.max(1,AKT.length))):1e9,nT=0;
  if(N&&Math.min(D.length,capBild)>N.max){var nZ=0;D=N.kuerzen(D,function(e){return hashI(t,e.nr)},function(e){var u=((e.X-e.Y)*32-CX)/Z+W/2,v=((e.X+e.Y)*16-CY)/Z+H/2;return u>=-56&&v>=-72&&u<=W+56&&v<=H+104&&++nZ<=capBild&&u>=-16&&v>=-4&&u<=W+16&&v<=H+28&&!(A.stadtVerdeckt&&A.stadtVerdeckt(e.X,e.Y,36)>=1)});if(lang)t.wahl={von:sel.liste,lod:cam.lod,t:jetzt(),nr:D.map(function(e){return e.nr})}}      // NK12a: mehr als N.max zu sehen
  for(var i=0;i<D.length;i++){var e=D[i],sx=((e.X-e.Y)*32-CX)/Z+W/2,sy=((e.X+e.Y)*16-h*8-CY)/Z+H/2;if(sx<-56||sy<-72||sx>W+56||sy>H+104)continue;if(A.frei&&A.frei(e.X,e.Y)!==!!N){if(N)N.rest++;continue}if(++nT>capBild)continue;if(N&&N.L.length>=N.max)continue;
   var tn=e.tun>=0?P.tun[e.tun]:'',pz=POSE[tn],ex={x:e.X,y:e.Y,pz:typeof pz==='number'?pz:0,ga:gaI(t,e.nr),tat:0},id=(0x5a000000^((t.k&0x3fff)<<15)^e.nr)|0,gl=null;
   if(GAx){gl=GAx.lage(ex,id,tt,e.g);sx+=((gl.ox-gl.oy)*32+gl.schl)/Z;sy+=((gl.ox+gl.oy)*16-gl.bob)/Z;if(gl.gleitet)geht=true}
   var hi=hashI(t,e.nr),re=e.d==null?((hi>>>3)&1):e.d>=0?0:1,ty=TYP_von(t,e.nr),B=null,eig=false,wer=werI(t,e.nr);
   if(nah){var EB=eigenBlattDa(wer.k,wer.nr);if(EB){B=EB;eig=true}else if(wer.nr>=0)nahL.push([Math.abs(sx-mx)+Math.abs(sy-my),wer.k,wer.nr])}
   var vh=A.stadtVerdeckt?A.stadtVerdeckt(e.X,e.Y,36):0;if(vh>=1){M.hinter=(M.hinter|0)+1;continue}   // SD5b: hinter einem Haus
   if(!B)B=typBlatt(ty);n++;wer.sx=sx;wer.sy=sy;(N?LISTEN:LISTE).push(wer);
   if(!B||!MASS){if(N){N.lege(wer,null,0,0,0,0,e.X,e.Y,0,0);continue}g.fillStyle='#3e3934';g.fillRect(Math.round(sx-3/Z),Math.round(sy-20/Z),Math.max(2,Math.round(6/Z)),Math.max(2,Math.round(20/Z)));continue}
   var Pm=MASS.P,col=Pm.stehen;
   if(pz==='w'&&!e.g&&Pm.arbeiten!=null)col=Pm.arbeiten+(Math.floor((tt+(hi&1023))/220)&3);
   else if(gl){col=gl.spalte==='gehen'?Pm.gehen+gl.takt:gl.spalte==='umschauen'&&Pm.umschauen!=null?Pm.umschauen+(gl.takt&1):gl.spalte==='ausruhen'&&Pm.ausruhen!=null?Pm.ausruhen:Pm.stehen}
   else if(e.g)col=Pm.gehen+(Math.floor(tt/110)+e.nr&7);
   if(N){N.lege(wer,B.c,col*MASS.w,re*MASS.h,MASS.w,MASS.h,e.X+(gl?gl.ox:0),e.Y+(gl?gl.oy:0),MASS.ax-(gl?gl.schl:0),MASS.ay+(gl?gl.bob:0));continue}
   var k=1/Z,sH=vh?Math.max(1,Math.round(MASS.ay-36*vh)):MASS.h;g.drawImage(B.c,col*MASS.w,re*MASS.h,MASS.w,sH,Math.round(sx-MASS.ax*k),Math.round(sy-MASS.ay*k),Math.max(1,Math.round(MASS.w*k)),Math.max(1,Math.round(sH*k)))}
  if(!N)g.imageSmoothingEnabled=false;tm('teilMalen',jetzt()-_t3);if(RAND_BILD&&sel.done)M.kandidaten=nT      // LW8: im Bild (nicht im Rand)
  if(nahL&&nahL.length){nahL.sort(function(a,b){return a[0]-b[0]});for(var j=0;j<nahL.length&&j<INDMAX;j++)eigenBlatt(nahL[j][1],nahL[j][2])}});
 M.gezeigt=A.frei?LISTE.length+LISTEN.length:n;M.drinnen=drin;bestellen();eigenBestellen();helferZu();
 M.ms=jetzt()-t0;if(M.ms>M.maxMs)M.maxMs=M.ms;return geht||WART||INDWART||HKlauf||AKT.some(function(t){return !t.pk||!t.S||t.S.fertig<t.S.offen||t.sel&&!t.sel.done})}
function eigenBlattDa(k,nr){var B=IND.get(k*1e6+nr);if(B){B.zu=Date.now();return B}return null}
function TYP_von(t,i){var P=t.pk,s=i<P.n?P.st[i]:t.G.st[i-P.n],T=typen()[s]||typen()[2];return T[hashI(t,i)%T.length]}
// Wer steckt hinter Index i: Bewohner (Ort, Nummer) oder Gast (Heimatort, Nummer dort, Schlüssel); ort = Ort, in dem er steht
function werI(t,i){var P=t.pk;if(i<P.n)return{k:t.k,nr:i,ort:t.k,gk:-1};var G=t.G,g=i-P.n;return{k:G.hk[g],nr:G.hnr[g],ort:t.k,gk:G.key[g],name:G.namen[G.hk[g]]||''}}

// ── Antippen: nächste gezeigte Figur → Profil (stadtansicht.js) mit „Doing now“ ──
function fern(){return !!(LA&&LA.cam().lod>=4)}      // weltkarte.js ruft malen in den Fernstufen nicht: dort gilt die letzte Liste nicht mehr
function bei(A,cx,cy){if(AUS||!LISTE.length&&!LISTEN.length||!O||!O.oeffnen||A.cam().lod>=4)return false;var cv=A.cv,r=cv.getBoundingClientRect(),f=cv.width/(r.width||1),px=(cx-r.left)*f,py=(cy-r.top)*f,best=null,bd=(14*f)*(14*f),Z=A.zf();
 for(var i=0;i<LISTE.length;i++){var e=LISTE[i],dx=e.sx-px,dy=e.sy-10/Z-py,d=dx*dx+dy*dy;if(d<bd){bd=d;best=e}}
 for(i=0;i<LISTEN.length;i++){e=LISTEN[i];if(e.d&&!e.d.nr)continue;dx=e.sx-px;dy=e.sy-10/Z-py;d=dx*dx+dy*dy;if(d<bd){bd=d;best=e}}      // NK12a: nur wer wirklich gezeigt wird
 return best?zeig(best):false}
function zeig(best){if(!best||best.nr<0||!O||!O.oeffnen)return false;
 var t=ORTE.get(best.k);ANZ=best;O.oeffnen({k:best.k,name:best.gk>=0?best.name:t?t.name:'',nr:best.nr});tunStart();return true}
// LW7: a = Eintrag der Liste (Gast mit gk ≥ 0: Index über den Schlüssel), auf dem Weg zum oder vom Tor dessen Text
function tunTextA(a,m){var t=ORTE.get(a.ort!=null?a.ort:a.k);if(!t||!t.pk)return'';var P=t.pk,i=a.nr;if(a.gk>=0){if(!t.G)return'';var g=t.G.by.get(a.gk);if(g==null)return'';i=P.n+g}
 var L=AUS7?null:lage(t,i,m);if(L&&L.txt)return L.txt;if(i>=P.n){var G=t.G;if(!L)return'';var j=segBei(G,i-P.n,m*10);return j<0?'':G.en[G.seg[j*6+3]]}return tunText(t.k,i,m)}
function tunText(k,nr,m){var t=ORTE.get(k),P=t&&t.pk;if(!P||nr>=P.n)return'';if(P.fehlt[nr])return P.en[P.tun.indexOf(P.fehlt[nr]===2?'packen':'verreist')]||'';
 var i=segBei(P,nr,m*10);if(i<0)return'';var s=P.seg,o=i*6,txt=P.en[s[o+3]];if(s[o+2]&&i+1<P.off[nr+1])txt+=': '+P.en[s[(i+1)*6+3]];return txt}
var TUN={el:null,uhr:0};
function tunStart(){if(TUN.uhr||typeof document==='undefined')return;TUN.uhr=setInterval(tunTakt,400);setTimeout(tunTakt,60)}
function tunTakt(){var vor=document.getElementById('leutePfad'),feld=document.getElementById('leute');if(!ANZ||!vor||feld&&feld.hidden||!LA){if(TUN.el)TUN.el.hidden=true;if(!ANZ){clearInterval(TUN.uhr);TUN.uhr=0}return}
 var tk=LA.tick(),m=(tk%12000)*1440/12000,txt=tunTextA(ANZ,m);if(!txt){if(TUN.el)TUN.el.hidden=true;return}
 var el=TUN.el;if(!el||!el.isConnected){el=TUN.el=document.createElement('p');el.id='lw6Tun';el.className='leise';el.innerHTML='<b>Doing now:</b> <span></span>'}
 if(el.previousSibling!==vor)vor.parentNode.insertBefore(el,vor.nextSibling);if(el.lastChild.textContent!==txt)el.lastChild.textContent=txt;el.hidden=false}
function tunZu(){ANZ=null;if(TUN.el)TUN.el.hidden=true}

// ── Anschluss im Spiel (spiel.js start) und Probe im Master-Editor ──
// o = {karte (AT3KARTE), leben(k, tag) → Promise Antwort, person(k, nr) → Promise Person, anschluss() → Promise KA, seed() → Zahl, V, oeffnen({k, name, nr})}
function start(o){if(AUS||O)return false;O=o;grenzen();typen();libs();if(o.karte&&o.karte.stadtleben)o.karte.stadtleben({malen:malen,bei:bei,zeig:zeig,ortNeu:ortNeu,vomOrtskern:vomOrtskern});
 if(typeof document!=='undefined')document.addEventListener('click',function(e){var x=e.target;if(ANZ&&x&&x.closest&&x.closest('#leutePfad,#leuteZurueck,#leuteZu,#leuteInhalt'))tunZu()},true);return true}
// Probe: ein Ort mit fertigem Paket ohne Karte und ohne Ortskern (Editor). p = {k, name, x0, y0, W, M, Z, paket}
function probeOrt(p){var t={k:p.k,name:p.name||'',bx0:p.x0,by0:p.y0,bx1:p.x0+p.W,by1:p.y0+p.W,plan:{x0:p.x0,y0:p.y0,W:p.W,M:p.M,Z:p.Z,key:'probe:'+p.k+':'+p.W},fragt:false,S:null,pk:vorbereiten(p.paket,null),pfragt:false,pZeit:Date.now()+1e12,alt:false,sel:null};
 ORTE.set(p.k,t);return t}
function setzeO(o){O=o;grenzen();typen();return libs()}
function zustand(){var o={};for(var k in M)o[k]=M[k];if(fern()){o.gezeigt=0;o.aktiv=0}o.aus=AUS;o.handy=HANDY;o.capGrund=CAP;o.indMax=INDMAX;o.helfer=!!HK;o.jobs=HKjobs.length;o.orteListe=Array.from(ORTE.values()).map(function(t){return{k:t.k,name:t.name,bx0:t.bx0,by0:t.by0,bx1:t.bx1,by1:t.by1,plan:!!t.plan,karten:t.S?t.S.fertig+'/'+t.S.offen:'',paket:t.pk?t.pk.n:0,fehler:t.fehler||t.pFehler||null}});return o}

var SL={AUS:AUS,AUS7:AUS7,TOR_NEU:TOR_NEU,TOR_H:TOR_H,GAST_MAX:GAST_MAX,tor:tor,torNeu:torNeu,torZiel:torZiel,wo:wo,tunTextA:tunTextA,zahl:zahl,werI:werI,umleiten:umleiten,abwesend:abwesend,TEIL:TEIL,zusammen:zusammen,zusammenTeil:zusammenTeil,zusammenEnde:zusammenEnde,CAP_PC:CAP_PC,CAP_HANDY:CAP_HANDY,LODF:LODF,SEL_MS:SEL_MS,SLICE_MS:SLICE_MS,POSE:POSE,paket:paket,start:start,malen:malen,bei:bei,ortNeu:ortNeu,vomOrtskern:vomOrtskern,
 lage:lage,segBei:segBei,tunText:tunText,typen:typen,probeOrt:probeOrt,setzeO:setzeO,zustand:zustand,liste:function(){return fern()?[]:LISTE.concat(LISTEN)},tunZu:tunZu,
 _libs:function(sw,ga,s64){SW=sw;GA=ga||null;S64=s64||null;LIBS=Promise.resolve(true)},
 messNeu:function(){M.maxMs=0;M.teilAuswahl=0;M.teilLage=0;M.teilMalen=0;M.selMaxRunde=0},_merker:function(t,m){var a=0,b=0,F=t.daheim,P=t.pk;if(F)for(var i=0;i<P.n;i++)if(m>=F.ab[i]&&m<F.bis[i]&&!P.fehlt[i]){a++;var L=lage(t,i,m),K=F.L[i];if(!L||!!L.innen!==!!K.innen||!K.innen&&(L.x!==K.x||L.y!==K.y||L.tun!==K.tun||L.ziel!==K.ziel))b++}return[a,b]},grenzenSetzen:function(o){if(o.cap!=null)CAP=o.cap;if(o.ind!=null)INDMAX=o.ind;AKT.forEach(function(t){t.sel=null})},obergrenzen:obergrenzen,obergrenzenSetzen:obergrenzenSetzen,LW8_KEY:LW8_KEY,LW8_GRUND:LW8_GRUND,LW8_SPANNE:LW8_SPANNE,lw8Art:lw8Art,LW8_AUS:LW8_AUS,_orte:ORTE};
if(typeof module!=='undefined'&&module.exports)module.exports=SL;else root.AT3STADTLEBEN=SL;
})(typeof self!=='undefined'?self:this);
