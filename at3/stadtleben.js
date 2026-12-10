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
// Prüfbar zuerst im Master-Editor (Menü „Tagesablauf“, „Figuren im Ort (LW6)“: probe()), im Spiel über weltkarte.js stadtleben(f). Zahlen sind Vorschläge (Regel 11). Notausschalter ?lw6=0.
(function(root){
'use strict';
var Q=root.location&&root.location.search||'';
var AUS=/[?&]lw6=0/.test(Q);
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

// ══ Hauptkern ══
var SW=null, GA=null, S64=null, O=null, ORTE=new Map(), AKT=[], HK=null, HKjobs=[], HKlauf=false, HKzeit=0, LISTE=[], LA=null, ANZ=null;
var BL=new Map(), WUNSCH=new Map(), WART=false, FEHLER=0, MASS=null, TYP=null, IND=new Map(), INDW=new Map(), INDWART=false;
var M={orte:0,aktiv:0,personen:0,kandidaten:0,gezeigt:0,drinnen:0,ms:0,maxMs:0,selMs:0,selRunde:0,selMaxRunde:0,paketMs:0,paketBytes:0,paketAnfragen:0,helferMs:0,karten:0,
 blaetterTyp:0,blaetterEigen:0,auftraege:0,ohneOrtskern:false,cap:0};
function handy(){try{return !!(root.matchMedia&&root.matchMedia('(pointer:coarse)').matches)&&Math.min(root.screen.width,root.screen.height)<900}catch(x){return false}}
var HANDY=false, CAP=CAP_PC, INDMAX=IND_PC;
function grenzen(){HANDY=handy();CAP=HANDY?CAP_HANDY:CAP_PC;INDMAX=HANDY?IND_HANDY:IND_PC}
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
 else if(Date.now()-t.pZeit>PAKET_NEU&&!t.wfragt&&O&&O.lebenWeg){t.wfragt=true;O.lebenWeg(t.k).then(function(a){t.wfragt=false;t.pZeit=Date.now();var f=a&&a.fehlt;if(f&&t.pk&&f.length===t.pk.n)t.pk.fehlt=f},function(){t.wfragt=false;t.pZeit=Date.now()})}
 if(!t.S||t.S.key!==t.plan.key){t.S=SW.ortAus(t.plan.key,t.plan.W,t.plan.M,t.plan.Z,t.pk.Ostub);if(!t.S)return false;karten(t.S)}
 if(!t.S.gz||t.S.gz.O!==t.pk.Ostub){t.S.gz=null;M.umgeleitet=umleiten(t.S,t.pk.Ostub)}
 return true}
// Paket in Teilen zu TEIL Bewohnern holen (der Weltkern rechnet je Teil nur kurz), dann zusammensetzen
function holen(t,tag){var L=[],tq=jetzt();M.paketAnfragen++;
 (function weiter(von){O.leben(t.k,tag,von,von+TEIL).then(function(a){if(!a||!a.leben){t.pfragt=false;t.pZeit=Date.now();t.pFehler=a&&a.fehler||'leer';return}var x=a.leben;L.push(x);M.paketTeilMs=Math.max(M.paketTeilMs|0,a.ms|0);
   if(x.bis<x.N){weiter(x.bis);return}var alt=t.pk,P=zusammen(L);t.pk=vorbereiten(P,t);t.pfragt=false;t.pZeit=Date.now();M.paketMs=jetzt()-tq;M.paketBytes=P.seg.byteLength+P.off.byteLength*2+P.n*4+P.sL.byteLength;
   if(!alt||alt.n!==P.n)t.sel=null;if(LA)LA.plan()},function(){t.pfragt=false;t.pZeit=Date.now()})})(0)}
function zusammen(L){if(L.length===1&&L[0].von===0)return L[0];var A0=L[0],N=A0.N,orte=[],OI=new Map(),nseg=0,nsl=0;L.forEach(function(x){nseg+=x.seg.length;nsl+=x.sL.length});
 var seg=new Int32Array(nseg),off=new Int32Array(N+1),sL=new Int32Array(nsl),sOff=new Int32Array(N+1),fehlt=new Uint8Array(N),st=new Uint8Array(N),ha=new Uint8Array(N),ga=new Uint8Array(N),ps=0,pl=0;
 L.forEach(function(x){var R=x.orte.map(function(o){var k=JSON.stringify(o),i=OI.get(k);if(i==null){i=orte.length;OI.set(k,i);orte.push(o)}return i});
  for(var q=0;q<x.n;q++){off[x.von+q]=ps/6+x.off[q];sOff[x.von+q]=pl+x.sOff[q]}
  for(var i=0;i<x.seg.length;i+=6){seg[ps+i]=x.seg[i];seg[ps+i+1]=x.seg[i+1];seg[ps+i+2]=x.seg[i+2];seg[ps+i+3]=x.seg[i+3];seg[ps+i+4]=x.seg[i+4]>=0?R[x.seg[i+4]]:-1;seg[ps+i+5]=x.seg[i+5]>=0?R[x.seg[i+5]]:-1}
  for(i=0;i<x.sL.length;i++)sL[pl+i]=x.sL[i]>=0?R[x.sL[i]]:-1;ps+=x.seg.length;pl+=x.sL.length;fehlt.set(x.fehlt,x.von);st.set(x.st,x.von);ha.set(x.ha,x.von);ga.set(x.ga,x.von)});
 off[N]=ps/6;sOff[N]=pl;return{k:A0.k,n:N,von:0,bis:N,N:N,name:A0.name,tag:A0.tag,geb:A0.geb,hz:A0.hz,orte:orte,tun:A0.tun,en:A0.en,seg:seg,off:off,fehlt:fehlt,st:st,ha:ha,ga:ga,sOff:sOff,sL:sL,takt:A0.takt,zs:A0.zs}}
function vorbereiten(P,t){P.Ostub={geb:P.geb,k:P.k};P.c={O:P.Ostub,hausZahl:P.hz,nr:0,vorher:null};P.h=new Uint32Array(P.n);for(var i=0;i<P.n;i++)P.h[i]=mix((P.k+1)*0x9e3779b1^mix(i+0x51ed));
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
function lage(t,nr,m){var P=t.pk;if(P.fehlt[nr])return null;var i=segBei(P,nr,m*10);if(i<0)return null;var s=P.seg,o=i*6,c=P.c;c.nr=nr;
 c.vorher=function(mm){var j=segBei(P,nr,mm*10);if(j<0)return null;var oo=P.orte[s[j*6+4]];return{ort:ortZ(P,nr,oo,mm)}};
 var r={art:s[o+2]?'weg':'da',ab:s[o]/10,bis:s[o+1]/10,min:m,ort:P.orte[s[o+4]],von:s[o+5]>=0?P.orte[s[o+5]]:null,tun:s[o+3],seg:i};
 if(r.ort.art==='streife')r.ort=ortZ(P,nr,r.ort,m);      // wie tagesablauf.js lageIn: Streife zeigt ihr Ziel zur Minute m
 var L=SW.lage(t.S,r,c);if(!L)return null;L.tun=r.tun;
 // Ersatzziel: Arbeit oder Gang in ein Gebäude, das der Plan nicht hat → LW5 schickt auf Platz oder Tor. Wer dort „da“ ist, gilt als drinnen (sonst stünde ein Block Leute im Quadrat)
 if(L.art==='da'&&r.art==='da'&&L.ziel!=null&&r.ort.geb>=0){var za=t.S.Z.art[L.ziel];if(za==='platz'||za==='tor'){L.innen=true;L.ersatz=true}}
 return L}
// Draußen Stehende verteilen sich um ihr Ziel (bis 2 Felder, nur begehbare Felder außer Hausinnerem), fest je Person
function streu(t,z,h){var P=t.pk,L=P.streu.get(z);if(!L){var S=t.S,W=S.W,c=S.Z.c[z],i0=c%W,j0=(c-i0)/W;L=[];for(var dj=-2;dj<=2;dj++)for(var di=-2;di<=2;di++){var i=i0+di,j=j0+dj;if(i<0||j<0||i>=W||j>=W)continue;var k=j*W+i,v=S.M[k]&15;if(v&&v!==7&&S.idx[k]>=0)L.push(di,dj)}
  if(!L.length)L.push(0,0);P.streu.set(z,L)}var q=(h%(L.length>>1))*2;return[L[q]+((h>>>8)&255)/255*.6-.3,L[q+1]+((h>>>16)&255)/255*.6-.3]}

// ── Auswahl im Ausschnitt (Zeitanteile) ──
function auswahl(t,A,R,m,lod,budget,bild){var P=t.pk,sel=t.sel;if(!sel||sel.done&&jetzt()-sel.t>=SEL_MS||sel.R!==R.key){
  var neu={i:0,kand:[],t:jetzt(),R:R.key,done:false,liste:sel&&sel.liste||[],ms:0};t.sel=sel=neu}
 if(sel.done)return;var sv,t0=jetzt(),x0=t.plan.x0,y0=t.plan.y0,ux0=R.u0-x0,ux1=R.u1-x0,vy0=R.v0-y0,vy1=R.v1-y0;
 while(sel.i<P.n){var nr=sel.i++,L=lage(t,nr,m);if(L&&!L.innen&&L.x>=ux0&&L.x<=ux1&&L.y>=vy0&&L.y<=vy1&&(!bild||(L.art!=='weg'&&L.ziel!=null?(sv=streu(t,L.ziel,P.h[nr]),bild(L.x+sv[0],L.y+sv[1])):bild(L.x,L.y))))sel.kand.push(nr);if((sel.i&31)===0&&jetzt()-t0>budget)break}
 sel.ms+=jetzt()-t0;if(sel.i<P.n)return;
 var cap=Math.max(0,Math.round(CAP*LODF[Math.min(3,lod)]/Math.max(1,AKT.length)));M.cap=cap;M.kandidaten=sel.kand.length;
 if(sel.kand.length>cap){sel.kand.sort(function(a,b){return P.h[a]-P.h[b]});sel.kand.length=cap}      // fest je Person: dieselben bleiben im Bild, kein Flackern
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
  ps.forEach(function(p,i){if(!p)return;var g=SF.gladiator(p,''),h=SF.haltung?SF.haltung(p):null;var e={pid:gs.length,g:g};if(h!=null)e.haltung=h;gs.push(e);keys.push(L[i].k*1e6+L[i].nr)});if(!gs.length)return null;
  return O.anschluss().then(function(KA){return KA.kfiguren({gs:gs,lasten:false,tuch:true},'',O.V||'')}).then(function(R){if(!MASS)MASS=massVon(R);R.blaetter.forEach(function(b){var key=keys[b.pid];if(key!=null)IND.set(key,{c:leinwand(b.w,b.h,b.p64,R.palette),zu:Date.now()})});
   raeumen();M.blaetterEigen=IND.size})}).catch(function(e){console.warn('Stadtleben, eigene Blätter:',e)}).then(function(){INDWART=false;if(LA)LA.plan()})}
function raeumen(){if(IND.size<=INDMAX*2)return;var L=[];IND.forEach(function(B,k){L.push([B.zu,k])});L.sort(function(a,b){return a[0]-b[0]});while(L.length>INDMAX*2)IND.delete(L.shift()[1])}

// ── Malen: A = {g, cam(), tick(), hoeheBei(x,y), umX, WX, zf(), plan(), ortskern(m), gen(), cv} wie weltkarte.js RHAPI ──
function rechteck(A,CX,CY,Z,W,H){var hb=W/2*Z,hh=H/2*Z,R=6,uu=[],vv=[];[[CX-hb,CY-hh],[CX+hb,CY-hh],[CX-hb,CY+hh+64],[CX+hb,CY+hh+64]].forEach(function(p){uu.push((p[0]/32+p[1]/16)/2);vv.push((p[1]/16-p[0]/32)/2)});
 var r={u0:Math.min.apply(null,uu)-R,u1:Math.max.apply(null,uu)+R,v0:Math.min.apply(null,vv)-R,v1:Math.max.apply(null,vv)+R};r.key=Math.round(r.u0/4)+':'+Math.round(r.v0/4)+':'+Math.round((r.u1-r.u0)/4);return r}
function wrapU(A,u,x){if(!A.WX)return u;return u+Math.round((x-u)/A.WX)*A.WX}
function malen(A,CX,CY,Z,W,H){LA=A;LISTE=[];var cam=A.cam();if(AUS||cam.lod>=4){M.gezeigt=0;M.aktiv=0;return false}
 var t0=jetzt(),g=A.g,tk=A.tick(),tag=Math.floor(tk/12000),m=(tk-tag*12000)*1440/12000;M.minute=Math.round(m);M.tag=tag;var R=rechteck(A,CX,CY,Z,W,H),geht=false,n=0,drin=0,sz=0;
 // aktive Orte: Kartenstücke berühren den Ausschnitt; die nächsten AKTIV zur Bildmitte
 var mu=cam.x,mv=cam.y,L=[];ORTE.forEach(function(t){var bx0=wrapU(A,t.bx0,mu),bx1=bx0+(t.bx1-t.bx0);if(bx1<R.u0||bx0>R.u1||t.by1<R.v0||t.by0>R.v1)return;var dx=(bx0+bx1)/2-mu,dy=(t.by0+t.by1)/2-mv;L.push([dx*dx+dy*dy,t])});
 L.sort(function(a,b){return a[0]-b[0]});AKT=L.slice(0,AKTIV).map(function(e){return e[1]});M.aktiv=AKT.length;
 var budget=SLICE_MS/Math.max(1,AKT.length),gt=jetzt();
 AKT.forEach(function(t){if(!bereit(t,A,tag))return;var P=t.pk;M.personen=P.n;var x0=wrapU(A,t.plan.x0,mu),y0=t.plan.y0,Rt={u0:R.u0+(t.plan.x0-x0),u1:R.u1+(t.plan.x0-x0),v0:R.v0,v1:R.v1,key:R.key};
  var h=A.hoeheBei(A.umX?A.umX(Math.floor(t.plan.x0+t.plan.W/2)):Math.floor(t.plan.x0+t.plan.W/2),Math.floor(t.plan.y0+t.plan.W/2));if(h==null)h=cam.z;
  auswahl(t,A,Rt,m,cam.lod,budget,function(x,y){var X=x0+x,Y=y0+y,sx=((X-Y)*32-CX)/Z+W/2,sy=((X+Y)*16-h*8-CY)/Z+H/2;return sx>-48&&sy>-64&&sx<W+48&&sy<H+96});var sel=t.sel;if(!sel)return;if(!sel.done)geht=true;
  var D=[];sel.liste.forEach(function(nr){var Lg=lage(t,nr,m);if(!Lg)return;if(Lg.innen){drin++;return}var x=Lg.x,y=Lg.y,dir=null,gehe=Lg.art==='weg';
   if(gehe){var L2=lage(t,nr,m+.3);if(L2){var dx=L2.x-x,dy=L2.y-y;if(dx||dy)dir=dx-dy}geht=true}
   else if(Lg.ziel!=null){var sv=streu(t,Lg.ziel,P.h[nr]);x+=sv[0];y+=sv[1]}
   var X=x0+x,Y=y0+y;D.push({nr:nr,X:X,Y:Y,q:X+Y,g:gehe,d:dir,tun:Lg.tun})});
  D.sort(function(a,b){return a.q-b.q});
  var GAx=GA,tt=jetzt(),indN=0,nah=cam.lod===0,mx=W/2,my=H/2,nahL=nah?[]:null;
  for(var i=0;i<D.length;i++){var e=D[i],sx=((e.X-e.Y)*32-CX)/Z+W/2,sy=((e.X+e.Y)*16-h*8-CY)/Z+H/2;if(sx<-56||sy<-72||sx>W+56||sy>H+104)continue;
   var tn=P.tun[e.tun],pz=POSE[tn],ex={x:e.X,y:e.Y,pz:typeof pz==='number'?pz:0,ga:P.ga[e.nr],tat:0},id=(0x5a000000^((t.k&0x3fff)<<15)^e.nr)|0,gl=null;
   if(GAx){gl=GAx.lage(ex,id,tt,e.g);sx+=((gl.ox-gl.oy)*32+gl.schl)/Z;sy+=((gl.ox+gl.oy)*16-gl.bob)/Z;if(gl.gleitet)geht=true}
   var re=e.d==null?((P.h[e.nr]>>>3)&1):e.d>=0?0:1,ty=TYP_von(P,e.nr),B=null,eig=false;
   if(nah){var EB=eigenBlattDa(t.k,e.nr);if(EB){B=EB;eig=true}else nahL.push([Math.abs(sx-mx)+Math.abs(sy-my),e.nr])}
   if(!B)B=typBlatt(ty);n++;LISTE.push({sx:sx,sy:sy,k:t.k,nr:e.nr});
   if(!B||!MASS){g.fillStyle='#3e3934';g.fillRect(Math.round(sx-3/Z),Math.round(sy-20/Z),Math.max(2,Math.round(6/Z)),Math.max(2,Math.round(20/Z)));continue}
   var Pm=MASS.P,col=Pm.stehen;
   if(pz==='w'&&!e.g&&Pm.arbeiten!=null)col=Pm.arbeiten+(Math.floor((tt+(P.h[e.nr]&1023))/220)&3);
   else if(gl){col=gl.spalte==='gehen'?Pm.gehen+gl.takt:gl.spalte==='umschauen'&&Pm.umschauen!=null?Pm.umschauen+(gl.takt&1):gl.spalte==='ausruhen'&&Pm.ausruhen!=null?Pm.ausruhen:Pm.stehen}
   else if(e.g)col=Pm.gehen+(Math.floor(tt/110)+e.nr&7);
   var k=1/Z;g.drawImage(B.c,col*MASS.w,re*MASS.h,MASS.w,MASS.h,Math.round(sx-MASS.ax*k),Math.round(sy-MASS.ay*k),Math.max(1,Math.round(MASS.w*k)),Math.max(1,Math.round(MASS.h*k)))}
  if(nahL&&nahL.length){nahL.sort(function(a,b){return a[0]-b[0]});for(var j=0;j<nahL.length&&j<INDMAX;j++)eigenBlatt(t.k,nahL[j][1])}});
 M.gezeigt=n;M.drinnen=drin;bestellen();eigenBestellen();helferZu();
 M.ms=jetzt()-t0;if(M.ms>M.maxMs)M.maxMs=M.ms;return geht||WART||INDWART||HKlauf||AKT.some(function(t){return !t.pk||!t.S||t.S.fertig<t.S.offen||t.sel&&!t.sel.done})}
function eigenBlattDa(k,nr){var B=IND.get(k*1e6+nr);if(B){B.zu=Date.now();return B}return null}
function TYP_von(P,nr){var T=typen()[P.st[nr]]||typen()[2];return T[P.h[nr]%T.length]}

// ── Antippen: nächste gezeigte Figur → Profil (stadtansicht.js) mit „Doing now“ ──
function fern(){return !!(LA&&LA.cam().lod>=4)}      // weltkarte.js ruft malen in den Fernstufen nicht: dort gilt die letzte Liste nicht mehr
function bei(A,cx,cy){if(AUS||!LISTE.length||!O||!O.oeffnen||A.cam().lod>=4)return false;var cv=A.cv,r=cv.getBoundingClientRect(),f=cv.width/(r.width||1),px=(cx-r.left)*f,py=(cy-r.top)*f,best=null,bd=(14*f)*(14*f),Z=A.zf();
 for(var i=0;i<LISTE.length;i++){var e=LISTE[i],dx=e.sx-px,dy=e.sy-10/Z-py,d=dx*dx+dy*dy;if(d<bd){bd=d;best=e}}if(!best)return false;
 var t=ORTE.get(best.k);ANZ={k:best.k,nr:best.nr};O.oeffnen({k:best.k,name:t?t.name:'',nr:best.nr});tunStart();return true}
function tunText(k,nr,m){var t=ORTE.get(k),P=t&&t.pk;if(!P||nr>=P.n)return'';if(P.fehlt[nr])return P.en[P.tun.indexOf(P.fehlt[nr]===2?'packen':'verreist')]||'';
 var i=segBei(P,nr,m*10);if(i<0)return'';var s=P.seg,o=i*6,txt=P.en[s[o+3]];if(s[o+2]&&i+1<P.off[nr+1])txt+=': '+P.en[s[(i+1)*6+3]];return txt}
var TUN={el:null,uhr:0};
function tunStart(){if(TUN.uhr||typeof document==='undefined')return;TUN.uhr=setInterval(tunTakt,400);setTimeout(tunTakt,60)}
function tunTakt(){var vor=document.getElementById('leutePfad'),feld=document.getElementById('leute');if(!ANZ||!vor||feld&&feld.hidden||!LA){if(TUN.el)TUN.el.hidden=true;if(!ANZ){clearInterval(TUN.uhr);TUN.uhr=0}return}
 var tk=LA.tick(),m=(tk%12000)*1440/12000,txt=tunText(ANZ.k,ANZ.nr,m);if(!txt){if(TUN.el)TUN.el.hidden=true;return}
 var el=TUN.el;if(!el||!el.isConnected){el=TUN.el=document.createElement('p');el.id='lw6Tun';el.className='leise';el.innerHTML='<b>Doing now:</b> <span></span>'}
 if(el.previousSibling!==vor)vor.parentNode.insertBefore(el,vor.nextSibling);if(el.lastChild.textContent!==txt)el.lastChild.textContent=txt;el.hidden=false}
function tunZu(){ANZ=null;if(TUN.el)TUN.el.hidden=true}

// ── Anschluss im Spiel (spiel.js start) und Probe im Master-Editor ──
// o = {karte (AT3KARTE), leben(k, tag) → Promise Antwort, person(k, nr) → Promise Person, anschluss() → Promise KA, seed() → Zahl, V, oeffnen({k, name, nr})}
function start(o){if(AUS||O)return false;O=o;grenzen();typen();libs();if(o.karte&&o.karte.stadtleben)o.karte.stadtleben({malen:malen,bei:bei,ortNeu:ortNeu,vomOrtskern:vomOrtskern});
 if(typeof document!=='undefined')document.addEventListener('click',function(e){var x=e.target;if(ANZ&&x&&x.closest&&x.closest('#leutePfad,#leuteZurueck,#leuteZu,#leuteInhalt'))tunZu()},true);return true}
// Probe: ein Ort mit fertigem Paket ohne Karte und ohne Ortskern (Editor). p = {k, name, x0, y0, W, M, Z, paket}
function probeOrt(p){var t={k:p.k,name:p.name||'',bx0:p.x0,by0:p.y0,bx1:p.x0+p.W,by1:p.y0+p.W,plan:{x0:p.x0,y0:p.y0,W:p.W,M:p.M,Z:p.Z,key:'probe:'+p.k+':'+p.W},fragt:false,S:null,pk:vorbereiten(p.paket,null),pfragt:false,pZeit:Date.now()+1e12,alt:false,sel:null};
 ORTE.set(p.k,t);return t}
function setzeO(o){O=o;grenzen();typen();return libs()}
function zustand(){var o={};for(var k in M)o[k]=M[k];if(fern()){o.gezeigt=0;o.aktiv=0}o.aus=AUS;o.handy=HANDY;o.capGrund=CAP;o.indMax=INDMAX;o.helfer=!!HK;o.jobs=HKjobs.length;o.orteListe=Array.from(ORTE.values()).map(function(t){return{k:t.k,name:t.name,bx0:t.bx0,by0:t.by0,bx1:t.bx1,by1:t.by1,plan:!!t.plan,karten:t.S?t.S.fertig+'/'+t.S.offen:'',paket:t.pk?t.pk.n:0,fehler:t.fehler||t.pFehler||null}});return o}

var SL={AUS:AUS,umleiten:umleiten,abwesend:abwesend,TEIL:TEIL,zusammen:zusammen,CAP_PC:CAP_PC,CAP_HANDY:CAP_HANDY,LODF:LODF,SEL_MS:SEL_MS,SLICE_MS:SLICE_MS,POSE:POSE,paket:paket,start:start,malen:malen,bei:bei,ortNeu:ortNeu,vomOrtskern:vomOrtskern,
 lage:lage,segBei:segBei,tunText:tunText,typen:typen,probeOrt:probeOrt,setzeO:setzeO,zustand:zustand,liste:function(){return fern()?[]:LISTE.slice()},tunZu:tunZu,
 _libs:function(sw,ga,s64){SW=sw;GA=ga||null;S64=s64||null;LIBS=Promise.resolve(true)},
 grenzenSetzen:function(o){if(o.cap)CAP=o.cap;if(o.ind!=null)INDMAX=o.ind},_orte:ORTE};
if(typeof module!=='undefined'&&module.exports)module.exports=SL;else root.AT3STADTLEBEN=SL;
})(typeof self!=='undefined'?self:this);
