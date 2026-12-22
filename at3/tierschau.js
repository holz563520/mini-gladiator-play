// WAS DIE DATEI TUT: Tierschau des Parks (AT3 N12k3: Menagerie und Beastrium). Teil a: Tierarten mit ihrer Käfigansicht aus 1.0, Lage je Drehung (wie lastpark.json
// „dreh“), Plätze aus tierschau-plaetze.js (Käfige, Gehege, Schaupunkte, Besucherweg, Pfleger), Belegung der Käfige nur mit gefangenen Tieren (Regel 24: Tiere nur
// fangen und verkaufen, nie kaufen; es gibt hier keinen Kauf) und die Auswahl der Käfige im Sichtbereich (nur dort bewegen sich die Tiere, Leistung).
// Heute fängt AT3 nur Hunde (hundfang.js, Zwinger z.dwi.zw); Katzen, Bären und Stiere kommen mit dem Beast Catcher's Camp (Phase T) in z.tsc.tiere,
// bis dahin bleiben ihre Käfige leer und zeigen ein Schild.
// Reine Rechnung ohne Bildschirm, läuft auf jedem Kern (Belegung im Weltkern, Sichtbereich auf dem Hauptkern). Kosten: Belegung O(Käfige × Tiere) mit höchstens
// 8 Käfigen je Bau, Sichtbereich O(Käfige); nichts hängt von der Weltgröße ab (Regel 14). Notausschalter ?n12k3=0 (keine Tiere, leere Käfige wie die Bilder).
// Wiederverwendet (Regel 17): Hunde aus dem Zwinger von hundfang.js, Käfigansichten und Zeichner aus 1.0 (hund-zwinger.js, katze-zwinger.js, baer-zwinger.js,
// stier-stall.js, nur gelesen), Käfigreihen des Beastriums aus 2.0 (welt-gebaeude.js), Lagen wie theater-sitze.js.
// N12k3b Bauen und Anschluss: beide Bauten kommen mit dem Masterplan (daten/masterplan.json: Beastrium Stufe 2, Menagerie Stufe 3) samt Warteschleife nach
// parkgrundriss.json (Beastrium 30 Plätze, Menagerie 40), Häuschen und Bild je Drehung (lastpark.json „dreh“) über den Komplettbau. Fehlt einer im Park, obwohl
// seine Stufe gebaut ist, schlägt der Plantisch ihn als Einzelbau vor (vorschlag(), wie kampfgrube.js: einzelvorschlag.js lädt diese Datei, Weltkern
// einzelbau.js suchenAttr/bauenAttr: Tor zur Straße, Schlange vom Eingangshäuschen zum Tor, Weg vom Tor zum Ausgangshäuschen, Regel 20). Vor seiner Stufe nicht,
// sonst stünde er mit der Stufe ein zweites Mal im Park (der Masterplan prüft Erfindungen nicht). Zum Testen ?tierschauFrei=1 (ab Stufe 1). Notausschalter ?n12k3b=0.
// N12k3c Betrieb: Gäste an den Schaupunkten, Tierpfleger, echte gefangene Tiere in den Käfigen, Antippen, Objektkarte, Crowd Ledger (Abschnitt unten). ?n12k3c=0
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n12k3=0/.test(root.location.search||''));
var BAUTEN=['menagerie','beastrium'];
var DREH=['vorn','vorn-i','hinten','hinten-i'];             // Tor Süd, Ost, Nord, West (wie lastpark.json „dreh“)
// Tierarten: Zeichner und Käfigansicht aus 1.0, kleinste passende Käfigklasse
var ARTEN={
 hund:{zeichner:'DOG',datei:'hund.js',kaefig:'hund-zwinger.js',klasse:'klein',name:'Dog'},
 katze:{zeichner:'KATZE',datei:'katze.js',kaefig:'katze-zwinger.js',klasse:'mittel',name:'Cat'},
 baer:{zeichner:'BAER',datei:'baer.js',kaefig:'baer-zwinger.js',klasse:'gross',name:'Bear'},
 stier:{zeichner:'STIER',datei:'stier.js',kaefig:'stier-stall.js',klasse:'gross',name:'Bull'}};
var KLASSE={klein:0,mittel:1,gross:2};
function P(){if(root.AT3TIERSCHAU_PLAETZE)return root.AT3TIERSCHAU_PLAETZE;if(typeof module!=='undefined'&&module.exports)return require('./tierschau-plaetze.js');
 if(typeof importScripts==='function'){try{importScripts('tierschau-plaetze.js'+((root.location&&root.location.search)||''))}catch(e){return null}return root.AT3TIERSCHAU_PLAETZE||null}return null}      // N12k3c: auch im Weltkern
function lage(bau,dreh){var p=P();if(!p||BAUTEN.indexOf(bau)<0)return null;return p[bau+'-'+DREH[(dreh|0)&3]]||null}
function istTier(t){return !!t&&typeof t==='object'&&typeof t.id==='string'&&t.id.length>0&&t.id.length<=40&&ARTEN.hasOwnProperty(t.art)}
function tierart(t){var T=root.AT3TIERE||(typeof module!=='undefined'&&module.exports?require('./tiere.js'):null);return T&&t.wa!=null&&T.D().arten[t.wa]||null}      // TF3b
// Gefangene Tiere des Spielstands (nur gefangen, Regel 24): Hunde aus dem Zwinger (z.dwi.zw: [Kennung, Name, Seed, Stufe, …]), andere aus z.tsc.tiere.
function gefangene(z){var L=[];if(AUS||!z)return L;
 var zw=z.dwi&&Array.isArray(z.dwi.zw)?z.dwi.zw:[];
 zw.forEach(function(e){if(Array.isArray(e)&&typeof e[0]==='string'&&e[0])L.push({id:e[0],art:'hund',name:String(e[1]||'').slice(0,40),seed:e[2]>>>0,stufe:e[3]|0,quelle:'zwinger'})});
 var ts=z.tsc&&Array.isArray(z.tsc.tiere)?z.tsc.tiere:[];
 var ost=z.ost&&z.ost.t||{};      // MV7a: Rinder im Stall oder auf einer Fuhre wohnen nicht im Beastrium
 ts.forEach(function(t){var o=ost[t.id];if(istTier(t)&&t.gefangen===1&&!(t.joch>0&&!/[?&]t6b=0/.test(loc))&&!(o&&(o.o===1||o.k>0))){L.push({id:t.id,art:t.art,name:String(t.name||'').slice(0,40),seed:t.seed>>>0,stufe:t.stufe|0,quelle:'fang',kb:Array.isArray(t.kb)?[t.kb[0]|0,t.kb[1]|0]:null});      // T6a: Kampfbilanz
  if(t.leit===1)L[L.length-1].leit=1;var s=t.art==='katze'||t.art==='baer'?tierart(t):null;if(s&&s.quelle&&s.quelle.datei===t.art+'.js'&&s.id!=='loewe'&&s.id!=='baer'){L[L.length-1].sorte=s.id;L[L.length-1].an=s.name}}});      // TF3b: Art mitgeben, sonst gälte jede Katze als Löwe
                                       // L3b: Leittier (wildfang.js) weitergeben, Mähnenlöwe in loewe-kaefig.js
 return L}
// Belegung: je Käfig höchstens ein Tier; jedes Tier in den kleinsten freien Käfig, der seine Art nimmt (gleiche Klasse zuerst), in fester Reihenfolge
// (Tiere nach Kennung). Ein Tier steht in höchstens einem Bau: vergeben = Kennungen, die schon woanders stehen. Ergebnis {käfig: tier}, Rest in „ohne“.
function belegung(L,tiere,vergeben){var R={plaetze:{},ohne:[]};if(AUS||!L)return R;var weg=vergeben||{};
 var T=(tiere||[]).filter(istTier).filter(function(t){return !weg[t.id]}).sort(function(a,b){return a.id<b.id?-1:a.id>b.id?1:0});
 var K=L.kaefige.slice().sort(function(a,b){return KLASSE[a.klasse]-KLASSE[b.klasse]||(a.id<b.id?-1:1)});
 T.forEach(function(t){var min=KLASSE[ARTEN[t.art].klasse],k=null,i;
  for(i=0;i<K.length;i++){var c=K[i];if(R.plaetze[c.id]||c.arten.indexOf(t.art)<0||KLASSE[c.klasse]<min)continue;k=c;break}
  if(k){R.plaetze[k.id]=t;weg[t.id]=1}else R.ohne.push(t)});
 return R}
// Sichtbereich: Käfige, deren Lauffläche das Rechteck sicht (Welt in 1/16 Feld: x0, y0, x1, y1) schneidet; ox, oy = linke obere Ecke der Fläche in Feldern.
// Nur diese Tiere bewegen sich (Verhalten aus der Käfigansicht), alle anderen ruhen ohne Rechnung.
function sichtbar(L,ox,oy,sicht){var R=[];if(!L||!sicht)return R;var dx=ox*16,dy=oy*16;
 L.kaefige.forEach(function(c){var r=c.r;if(r[2]+dx<sicht[0]||r[0]+dx>sicht[2]||r[3]+dy<sicht[1]||r[1]+dy>sicht[3])return;R.push(c.id)});return R}
// ── N12k3b: Bauvorschlag am Plantisch (o = {k: Komplettbau des Parks, KAT: Katalog nach id, t: Texte, name: Name}; Eintrag oder null) ──
var loc=root.location&&root.location.search||'',AUS_B=/[?&]n12k3b=0/.test(loc),FREI=/[?&]tierschauFrei=1/.test(loc);
var STUFE={beastrium:2,menagerie:3};                        // wie daten/masterplan.json (Test at3-n12k3b prüft das)
var GROESSE={menagerie:{w:12,h:10},beastrium:{w:10,h:10}};
function vorschlag(id,o){var k=o&&o.k;if(AUS||AUS_B||!k||!(k.stufe>=1)||!STUFE[id])return null;
 if((k.bauten||[]).some(function(b){return b.id===id}))return null;                                     // steht schon oder ist im Bau
 if(!FREI&&!(k.stufe>=STUFE[id]))return null;                                                           // vor seiner Stufe bringt ihn der Masterplan
 var g=o.KAT&&o.KAT[id],G=g&&g.groesse&&g.groesse.w?g.groesse:GROESSE[id];
 return{id:'ts-'+id,art:'attraktion',bid:id,tk:id,name:o.name?o.name(id):(id==='menagerie'?'Menagerie':'Beastrium'),grund:o.t?o.t(id+'.grund'):'',kosten:G.w*G.h+26,ablehnen:function(){}}}
var BAU_API={};BAUTEN.forEach(function(id){BAU_API[id]={id:id,vorschlag:function(o){return vorschlag(id,o)}}});
if(typeof module==='undefined'||!module.exports){root.AT3EINZEL_ATTR=root.AT3EINZEL_ATTR||{};BAUTEN.forEach(function(id){root.AT3EINZEL_ATTR[id]=BAU_API[id]})}
// ── N12k3c Betrieb mit echten Tieren (Weltkern und Hauptkern, Notausschalter ?n12k3c=0: Gäste verschwinden wie bisher im Gebäude, keine Tiere, kein Pfleger) ──
// Gäste (parkgaeste.js hinein → gaeste.start): gehen vom Tor den Besucherweg aus tierschau-plaetze.js, an jedem Käfig kurz zum Schaupunkt hinaus und bleiben dort
// stehen (belegt 6–8 s, leer 1,5 s: Schild lesen), zurück zum Weg, am Ende wieder ans Tor (dort übernimmt parkgaeste.js, Ausgangshäuschen). Eintritt bucht wie bei
// jeder Attraktion parkbetrieb.js beim Einlass (ATTR_PREIS). Tierpfleger: je Bau eine echte Figur (Gast-Figur wie der Priester der Halle, Regel 22), alle 90 s
// Runde Ruheplatz → Futter → Besucherweg mit Halt an jedem belegten Käfig (füttert 4 s) → Ruheplatz. Tiere: gefangene aus belegung() als Figuren in ihren Käfigen;
// Verhalten nach den Käfigansichten aus 1.0 (hund-zwinger.js, katze-zwinger.js, baer-zwinger.js, stier-stall.js: gleiche Verhaltensnamen, gewichtet), je 8 s ein
// neues Verhalten mit Zielpunkt (laufen, ans Gitter, in die Höhle, still), beim Füttern ans Gitter zum Pfleger. Alles fest aus Seed, Kennung und Weltuhr:
// kein Spielstand, kein Fingerabdruck, Weltkern und Karte rechnen dieselbe Lage. Kosten (Regel 14): Gast einmal je Einlass höchstens ~40 Punkte, je Takt fest;
// Tiere nur für Bauten und Käfige im Bild (sichtbar()), je Tier O(1); Belegung je 32 Takte einmal; nichts wächst mit der Welt.
var AUS_C=AUS||/[?&]n12k3c=0/.test(loc);
var SEK=20, WXW=64*9600, S_GEHT=11, S_STEHT=13, KENNUNG_P=0x7ffd0000, PFLEGER_TYP=3, SP_PFLEGER=-5, SP_GAST=-15;      // N12k3c2: Gaffer -15 und Kennung 0x7ffd…, weil -6 und 0x7ffe… schon Sklavenmarkt und Bad belegen
var TAKT=90*SEK, SLOT=8, HALT_TIER=6*SEK, HALT_LEER=30, FUETTERN=4*SEK, PF_SP=1, PF_START=10*SEK;
// Verhalten je Art: [Name wie in der Käfigansicht aus 1.0, Gewicht, Art des Ziels]
var VERH={
 hund:{tempo:24,v:[['roam',2,'lauf'],['sit',1.6,'still'],['rest',1.6,'hoehle'],['sleep',1.5,'hoehle'],['gnaw',1.6,'still'],['bars',1.2,'gitter'],['bark',1.2,'gitter'],['sniff',1.1,'lauf'],['drink',.9,'still'],['scratch',.7,'still']]},
 katze:{tempo:20,v:[['pace',2,'gitter'],['sphinx',1.5,'still'],['sleep',1.8,'hoehle'],['groom',1.2,'still'],['lurk',1,'still'],['swipe',.8,'gitter'],['roar',.6,'gitter'],['stretch',.5,'still']]},
 baer:{tempo:16,v:[['pace',2,'lauf'],['sit',1.2,'still'],['sleep',1.6,'hoehle'],['rear',1,'gitter'],['rub',.8,'still'],['lick',1,'still'],['sniff',1,'lauf'],['roar',.6,'gitter']]},
 stier:{tempo:14,v:[['ruminate',2,'still'],['lie',1.6,'hoehle'],['graze',1.4,'lauf'],['paw',.8,'still'],['charge',.5,'gitter'],['bellow',.6,'gitter']]}};
function hh(a,b,c){var h=2166136261,i,t=a+':'+b+':'+c;for(i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function um(X){X%=WXW;return X<0?X+WXW:X}
function richtung(dx,dy){return Math.abs(dx)>=Math.abs(dy)?(dx>0?0:3):(dy>0?1:2)}
function innen(c,x,y,m){var r=c.r;return[Math.max(r[0]+m,Math.min(r[2]-m,x)),Math.max(r[1]+m,Math.min(r[3]-m,y))]}
function fern(c){var r=c.r,s=c.schau;return[Math.abs(s[0]-r[0])>Math.abs(s[0]-r[2])?r[0]+5:r[2]-5,Math.abs(s[1]-r[1])>Math.abs(s[1]-r[3])?r[1]+5:r[3]-5]}
function wahl(art,h){var V=VERH[art].v,tot=0,i;for(i=0;i<V.length;i++)tot+=V[i][1];var r=(h%10007)/10007*tot;for(i=0;i<V.length;i++){r-=V[i][1];if(r<=0)return V[i]}return V[0]}
// Zielpunkt und Verhalten im Abschnitt n (je SLOT Sekunden)
function anker(c,t,n){var V=wahl(t.art,hh(t.seed,t.id,n)),k=V[2],h2=hh(t.seed,t.id,'p'+n),r=c.r,p;
 if(k==='gitter'){var s=innen(c,c.schau[0],c.schau[1],3),j=(h2%21)-10;p=Math.abs(c.schau[0]-s[0])>Math.abs(c.schau[1]-s[1])?innen(c,s[0],s[1]+j,3):innen(c,s[0]+j,s[1],3)}
 else if(k==='hoehle')p=c.hoehle?innen(c,c.hoehle[0]+(h2%7)-3,c.hoehle[1]+((h2>>>4)%7)-3,3):fern(c);
 else p=[r[0]+3+h2%Math.max(1,r[2]-r[0]-6),r[1]+3+(h2>>>8)%Math.max(1,r[3]-r[1]-6)];
 return{x:p[0],y:p[1],act:V[0],kind:k}}
function mix(A,B,f,act){f=Math.max(0,Math.min(1,f));return{x:A.x+(B.x-A.x)*f,y:A.y+(B.y-A.y)*f,geht:f>0&&f<1,act:f<1?'walk':act,dx:B.x-A.x,dy:B.y-A.y}}
// Lage eines Tiers ohne Fütterung zur Zeit ts (Sekunden): vom Ziel des letzten Abschnitts zum neuen gehen, dann das Verhalten
function normal(c,t,ts){var n=Math.floor(ts/SLOT),f=ts-n*SLOT,A=anker(c,t,n-1),B=anker(c,t,n),d=Math.hypot(B.x-A.x,B.y-A.y),dt=Math.min(SLOT*.6,d/VERH[t.art].tempo);
 if(dt>0&&f<dt)return mix(A,B,f/dt,B.act);var R={x:B.x,y:B.y,geht:false,act:B.act,dx:B.x-A.x,dy:B.y-A.y};if(B.kind==='gitter'){R.dx=c.schau[0]-B.x;R.dy=c.schau[1]-B.y}return R}
// Lage mit Fütterung: fw = [Beginn, Ende] des Halts des Pflegers an diesem Käfig (Takte) oder null
function tierLage(c,t,tick,fw){if(fw&&tick>=fw[0]-3*SEK&&tick<fw[1]+8*SEK){var F=innen(c,c.schau[0],c.schau[1],4),FP={x:F[0],y:F[1]};
  if(tick<fw[0]){var A=normal(c,t,(fw[0]-3*SEK)/SEK);return mix(A,FP,(tick-fw[0]+3*SEK)/(3*SEK),'eat')}
  if(tick<fw[1]+5*SEK)return{x:F[0],y:F[1],geht:false,act:'eat',dx:c.schau[0]-F[0],dy:c.schau[1]-F[1]};
  return mix(FP,normal(c,t,(fw[1]+8*SEK)/SEK),(tick-fw[1]-5*SEK)/(3*SEK),'walk')}
 return normal(c,t,tick/SEK)}
// Runde auf dem Besucherweg: Punkte, Längen, Halte {q, d (Takte), c}. bel = {Käfig: Tier}; o.gast = Gast (Halt an allen Käfigen) sonst Pfleger (nur belegte)
function proj(a,b,p){var dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy,f=L2?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L2:0;f=Math.max(0,Math.min(1,f));var x=a[0]+dx*f,y=a[1]+dy*f;return{t:f,x:x,y:y,d:Math.hypot(p[0]-x,p[1]-y)}}
function runde(L,bel,o){var W=L.weg,P=[],H=[],zu=W.slice(1).map(function(){return[]}),j,seed=o.seed>>>0,gid=o.gast?o.gast.id:'pf';
 L.kaefige.forEach(function(c){var best=-1,bd=1e9,bp=null;for(j=0;j<W.length-1;j++){var q=proj(W[j],W[j+1],c.schau);if(q.d<bd-.5){bd=q.d;best=j;bp=q}}if(best>=0)zu[best].push({c:c,p:bp})});
 if(o.gast)P.push([L.tor[0],L.tor[1]]);else{P.push(L.pfleger.slice());P.push(L.futter.slice());H.push({i:1,d:3*SEK,c:null})}
 P.push(W[0].slice());
 for(j=0;j<W.length-1;j++){zu[j].sort(function(a,b){return a.p.t-b.p.t}).forEach(function(e){var c=e.c,belegt=!!(bel&&bel[c.id]);if(!o.gast&&!belegt)return;
   var s=c.schau,dx=s[0]-e.p.x,dy=s[1]-e.p.y,m=Math.hypot(dx,dy)||1,v=o.gast?(hh(seed,gid,c.id)%11)-5:0;
   P.push([e.p.x,e.p.y]);P.push([s[0]-dy/m*v,s[1]+dx/m*v]);H.push({i:P.length-1,d:o.gast?(belegt?HALT_TIER+hh(seed,gid,'h'+c.id)%40:HALT_LEER):FUETTERN,c:c.id,belegt:belegt});P.push([e.p.x,e.p.y])});
  P.push(W[j+1].slice())}
 if(o.gast)P.push([L.tor[0],L.tor[1]]);else P.push(L.pfleger.slice());
 var len=[0];for(j=1;j<P.length;j++)len.push(len[j-1]+Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]));
 H.forEach(function(h){h.q=len[h.i]});var sp=o.sp||PF_SP,T=0,q=0;H.forEach(function(h){T+=(h.q-q)/sp;h.t0=T;T+=h.d;q=h.q});T+=(len[len.length-1]-q)/sp;
 return{P:P,len:len,H:H,sp:sp,T:Math.ceil(T)}}
// Stelle der Runde nach e Takten: {x, y, halt (Halt oder null), a, b (Abschnitt)}
function aufRunde(R,e){var q=0,T=0,i,h=null;for(i=0;i<R.H.length;i++){var H=R.H[i],tw=(H.q-q)/R.sp;if(e<T+tw){q+=(e-T)*R.sp;break}T+=tw;q=H.q;if(e<T+H.d){h=H;break}T+=H.d}
 if(i===R.H.length)q=Math.min(R.len[R.len.length-1],q+(e-T)*R.sp);
 var P=R.P,len=R.len,k=1;while(k<len.length-1&&len[k]<q)k++;var a=P[k-1],b=P[k],f=len[k]>len[k-1]?(q-len[k-1])/(len[k]-len[k-1]):1;f=Math.max(0,Math.min(1,f));
 return{x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,halt:h,a:a,b:b}}
// Belegung aller fertigen Tierschauen des Parks (ein Tier steht nur in einem Bau), im Weltkern je 32 Takte einmal gerechnet
var BC={t:-1,z:null,R:null};
function tierschauen(z){var k=z&&z.kb,R=[];if(AUS_C||!k||!k.bauten)return R;k.bauten.forEach(function(b,a){if(b.fertig&&BAUTEN.indexOf(b.id)>=0){var L=lage(b.id,b.dreh);if(L)R.push({a:a,b:b,L:L})}});return R}
function alleBelegt(z){var t=(z.tick|0)>>5;if(BC.z===z&&BC.t===t)return BC.R;var T=gefangene(z),weg={},R=tierschauen(z).map(function(e){var B=belegung(e.L,T,weg);e.bel=B.plaetze;return e});BC={t:t,z:z,R:R};return R}
function belVon(z,a){var R=alleBelegt(z);for(var i=0;i<R.length;i++)if(R[i].a===a)return R[i];return null}
// Pfleger: Runde je Bau fest im Takt (Versatz je Bau); Fütterfenster der Käfige für das Tier auf der Karte
var RC={};
function pflegerRunde(L,bel,key){var s=key+'|'+Object.keys(bel||{}).sort().join(',');if(RC[key]&&RC[key].s===s)return RC[key].R;var R=runde(L,bel,{seed:0});RC[key]={s:s,R:R};return R}
function taktBeginn(a,tick){var v=a*37*SEK%TAKT;return tick-((((tick-v)%TAKT)+TAKT)%TAKT)}
function pflegerLage(L,bel,a,tick){var R=pflegerRunde(L,bel,'r'+a+L.bau+L.w),t0=taktBeginn(a,tick)+PF_START,e=tick-t0;
 if(!Object.keys(bel||{}).length||e<0||e>=R.T){var p=L.pfleger;return{x:p[0],y:p[1],st:S_STEHT,dir:richtung(L.tor[0]-p[0],L.tor[1]-p[1]),was:'rest'}}
 var S=aufRunde(R,e);if(S.halt){var c=S.halt.c?L.kaefige.filter(function(k){return k.id===S.halt.c})[0]:null,ziel=c?[(c.r[0]+c.r[2])/2,(c.r[1]+c.r[3])/2]:[S.x,S.y-8];
  return{x:S.x,y:S.y,st:S_STEHT,dir:richtung(ziel[0]-S.x,ziel[1]-S.y),was:S.halt.c?'feed':'fetch'}}
 return{x:S.x,y:S.y,st:S_GEHT,dir:richtung(S.b[0]-S.a[0],S.b[1]-S.a[1]),was:'round'}}
function fenster(L,bel,a,tick,cid){var R=pflegerRunde(L,bel,'r'+a+L.bau+L.w),t0=taktBeginn(a,tick)+PF_START;for(var i=0;i<R.H.length;i++)if(R.H[i].c===cid){var w0=t0+R.H[i].t0;
  if(tick<w0-3*SEK)w0-=TAKT;return[w0,w0+R.H[i].d]}return null}
// ── Gäste (Weltkern, von parkgaeste.js eingehängt wie kampfgrube-gaeste.js) ──
var DRIN={}, BESUCHE={}, SEEN=new Map();
function istBau(b){return !AUS_C&&!!b&&BAUTEN.indexOf(b.id)>=0}
function gStart(z,v,b,a){if(!istBau(b))return false;var L=lage(b.id,b.dreh);if(!L)return false;var e=belVon(z,a),bel=e?e.bel:{},k=z.kb;
 var R=runde(L,bel,{gast:v,seed:z.seed,sp:16/Math.max(8,v.tp||20)});v.th={ts:1,a:a,t0:z.tick,R:R,x0:um(k.x0+b.x),y0:k.y0+b.y,ph:0,sah:R.H.some(function(h){return h.belegt})?2:1};
 DRIN[a]=(DRIN[a]|0)+1;return true}
function gFrei(v){var t=v.th;if(t&&t.ts){DRIN[t.a]=Math.max(0,(DRIN[t.a]|0)-1);BESUCHE[t.a]=(BESUCHE[t.a]|0)+1;SEEN.set(v.id,t.sah);if(SEEN.size>4000)SEEN.delete(SEEN.keys().next().value)}}
function gSchritt(z,v,raus){var t=v.th;if(!t)return true;var e=z.tick-t.t0;t.ph=e<t.R.T?(aufRunde(t.R,e).halt?1:0):2;if(raus||e>=t.R.T){gFrei(v);v.th=null;return true}return false}
function gLage(z,v){var t=v.th,S=aufRunde(t.R,Math.min(t.R.T,z.tick-t.t0)),st=S.halt?S_STEHT:S_GEHT,dir;
 dir=richtung(S.b[0]-S.a[0],S.b[1]-S.a[1]);      // am Schaupunkt: Blick vom Weg zum Käfig
 var px=Math.round((t.x0*16+S.x)*16),py=Math.round((t.y0*16+S.y)*16);if(px>=WXW*256)px-=WXW*256;return[px,py,st,dir,0,SP_GAST]}
function pfleger(z){var R=[];if(AUS_C||!z||!z.kb)return R;var k=z.kb;alleBelegt(z).forEach(function(e){if(R.length>=8)return;var p=pflegerLage(e.L,e.bel,e.a,z.tick),x0=um(k.x0+e.b.x),y0=k.y0+e.b.y;
  var px=Math.round((x0*16+p.x)*16),py=Math.round((y0*16+p.y)*16);if(px>=WXW*256)px-=WXW*256;R.push({id:KENNUNG_P+e.a,a:e.a,x:px,y:py,st:p.st,dir:p.dir,typ:PFLEGER_TYP,sp:SP_PFLEGER,was:p.was})});return R}
var GAESTE={ist:istBau,start:gStart,schritt:gSchritt,lage:gLage,sicht:function(v){return !!v.th},frei:gFrei,pfleger:pfleger,gesehen:function(id){return SEEN.get(id)|0},
 zaehlen:function(a){return{drin:DRIN[a]|0,besuche:BESUCHE[a]|0}},neu:function(){DRIN={};BESUCHE={};SEEN=new Map();BC={t:-1,z:null,R:null}},an:function(x){AUS_C=!x}};
// Kurzfassung für Karte und Objektkarte (Frage „tierschau“ an den Weltkern)
function kurz(z){if(AUS_C||!z)return null;var k=z.kb,PB=root.AT3PARKBETRIEB,T=gefangene(z),L=alleBelegt(z).map(function(e){var p={};
  for(var cid in e.bel){var t=e.bel[cid];p[cid]={id:t.id,art:t.art,name:t.name,seed:t.seed,stufe:t.stufe};if(t.kb)p[cid].kb=t.kb;if(t.leit)p[cid].leit=1;if(t.sorte){p[cid].sorte=t.sorte;p[cid].an=t.an}}    // L3b: Leittier mitgeben
  return{a:e.a,bau:e.b.id,x:um(k.x0+e.b.x),y:k.y0+e.b.y,dreh:e.b.dreh&3,p:p,kaefige:e.L.kaefige.length,drin:DRIN[e.a]|0,besuche:BESUCHE[e.a]|0,pfleger:pflegerLage(e.L,e.bel,e.a,z.tick).was}});
 return{tick:z.tick,L:L,gefangen:T.length,preis:PB&&PB.ATTR_PREIS!=null?PB.ATTR_PREIS:1}}
// ── Karte (Hauptkern): Tiere zeichnen, Tier antippen, Objektkarte von Menagerie und Beastrium. spiel.js lädt diese Datei, sobald ein Bau fertig ist, und ruft
// start(o); weltkarte.js ruft malen/bei über den Haken tierschau(f). Bilder: je Art ein einmal vorgezeichnetes Ersatzbild aus der Palette (wie weltkarte.js
// wildErsatz, bis T4 die Tierbilder bringt), je Blickrichtung gespiegelt. Frage an den Weltkern alle 2 s, solange ein Bau im Bild oder seine Karte offen ist, sonst alle 6 s.
var TX={'k.titel':'{name}','k.kb':'Pit record: {s} won, {n} lost.','k.art':'{art} · cage {kaefig} · level {stufe}','k.fang':'Caught, never bought. Stared at for {preis} gold a head.',
 'b.visitors':'Gawkers inside: {n} · visits: {b} · admission {preis} gold','b.tiere':'Beasts: {n} of {k} cages','b.leer':'All cages empty. The sign says: “Beasts arriving soon. Probably.”',
 'b.pfleger.rest':'Keeper: picking his teeth by the hut.','b.pfleger.fetch':'Keeper: fetching the slop.','b.pfleger.round':'Keeper: on his round.','b.pfleger.feed':'Keeper: feeding. Fingers still complete.',
 'b.zeile':'{name} ({art}, cage {kaefig})','b.gefangen':'Beasts caught by your people: {n}. Only caught, never bought.',
 'a.walk':'pacing the cage','a.eat':'eating (the keeper is counting his fingers)','a.roam':'trotting up and down','a.sit':'sitting','a.rest':'resting in the den','a.sleep':'asleep in the den',
 'a.gnaw':'gnawing a bone of unknown origin','a.bars':'jumping at the bars','a.bark':'barking at the gawkers','a.sniff':'sniffing the straw','a.drink':'drinking','a.scratch':'scratching',
 'a.pace':'pacing along the bars','a.sphinx':'lying like a sphinx','a.groom':'grooming','a.lurk':'lurking, tail twitching','a.swipe':'swiping through the bars','a.roar':'roaring','a.stretch':'stretching',
 'a.rear':'rearing at the bars','a.rub':'rubbing its back on a post','a.lick':'licking its paws','a.ruminate':'chewing the cud','a.lie':'lying down','a.graze':'grazing','a.paw':'pawing the ground',
 'a.charge':'charging the fence','a.bellow':'bellowing','art.hund':'Dog','art.katze':'Cat','art.baer':'Bear','art.stier':'Bull','name.menagerie':'Menagerie','name.beastrium':'Beastrium',
 'rolle.pfleger.name':'Keeper {n}','rolle.pfleger.zeile':'Keeper of the beasts','rolle.gast':'Gawking at the caged beasts.','rolle.pfleger.feed':'Feeding the beasts.','rolle.pfleger.rest':'Resting by the keeper\'s hut.','rolle.pfleger.round':'Doing his round.'};
var BILD_GR={hund:[12,9,'#9a7a54'],katze:[13,8,'#c08a3c'],baer:[19,15,'#5a3c24'],stier:[20,13,'#4a3020']};      // Breite, Höhe, Grundfarbe (Vorschlag, wie wildErsatz)
var KO=null, KD=null, KLA=null, KBILD={}, KSICHT=false, KFRAGT=false, KLETZT=0, KKARTE=null, KTIERE=[];
function fuell(s,o){return String(s||'').replace(/\{(\w+)\}/g,function(m,k){return o[k]!=null?o[k]:m})}
function tx(k,o){return fuell(TX[k]||k,o||{})}
function naechst(pal,hex){var w=[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)],bi=0,bd=1e9;
 pal.forEach(function(c,i){var d=(c[0]-w[0])*(c[0]-w[0])+(c[1]-w[1])*(c[1]-w[1])+(c[2]-w[2])*(c[2]-w[2]);if(d<bd){bd=d;bi=i}});return bi}
function dunkler(pal,i,f){var c=pal[i];return naechst(pal,'#'+c.map(function(x){return('0'+Math.round(x*f).toString(16)).slice(-2)}).join(''))}
function kBild(A,art,links){var key=art+(links?'l':'r');if(KBILD[key])return KBILD[key];var g0=BILD_GR[art],pal=A.pal(),bi=naechst(pal,g0[2]),w=g0[0],h=g0[1],cv=document.createElement('canvas');
 cv.width=w;cv.height=h;var q=cv.getContext('2d'),rgb=function(i){return'rgb('+pal[i].join(',')+')'};q.imageSmoothingEnabled=false;
 q.fillStyle=rgb(dunkler(pal,bi,.45));q.beginPath();q.ellipse(w/2,h/2+1,w/2,h/2-1,0,0,7);q.fill();
 q.fillStyle=rgb(dunkler(pal,bi,.75));q.beginPath();q.ellipse(w/2,h/2+1,w/2-1,h/2-2,0,0,7);q.fill();
 q.fillStyle=rgb(bi);q.beginPath();q.ellipse(w/2,h/2,w/2-2,h/2-3,0,0,7);q.fill();
 var kx=links?2:w-4;q.fillStyle=rgb(dunkler(pal,bi,.45));q.fillRect(kx,1,3,3);q.fillStyle=rgb(dunkler(pal,bi,.8));q.fillRect(kx,1,2,2);      // Kopf in Blickrichtung
 if(art==='stier'){q.fillStyle=rgb(naechst(pal,'#e8dcc0'));q.fillRect(links?1:w-2,0,1,1);q.fillRect(links?4:w-5,0,1,1)}                    // Hörner
 var im=q.getImageData(0,0,w,h),D=im.data;for(var i=3;i<D.length;i+=4)D[i]=D[i]<128?0:255;q.putImageData(im,0,0);
 KBILD[key]={c:cv,w:w,h:h,ax:w/2,ay:h-1};return KBILD[key]}
function kFragen(){if(KFRAGT||!KO||!KO.kern||!KO.kern.leute)return;KFRAGT=true;KLETZT=Date.now();
 (root.AT3SPIEL&&root.AT3SPIEL.tierschauFrage||KO.kern.leute)({frage:'tierschau'}).then(function(d){KFRAGT=false;KD=d&&d.tierschau||null;if(KLA)KLA.plan()},function(e){KFRAGT=false;console.warn('Tierschau:',e)})}
function kTakt(){if(AUS_C)return;var j=Date.now();if(KSICHT||KKARTE?j-KLETZT>=2000:j-KLETZT>=6000)kFragen()}
// Lage jedes Tiers dieses Baus zur Weltuhr tk: [{c, t, p (tierLage), e (Bau)}]
function tiereVon(e,tk){var L=lage(e.bau,e.dreh),R=[];if(!L)return R;L.kaefige.forEach(function(c){var t=e.p[c.id];if(!t)return;R.push({c:c,t:t,p:tierLage(c,t,tk,fenster(L,e.p,e.a,tk,c.id)),e:e,L:L})});return R}
// L3b4 (LOEWE_FAHRPLAN.md): gefangene Löwen (heute die einzige gefangene Katze, wildfang.js) mit eigenem echten Bild aus loewe-kaefig.js (beim ersten Löwen
// nachgeladen), bis dahin das Ersatzbild. Notausschalter ?l3b4=0
var LWK_AUS=/[?&]l3b4=0/.test((root.location&&root.location.search)||''),LWK_LADE=false;
function lwkBild(A,t,links){if(LWK_AUS||t.art!=='katze')return null;if(root.AT3LOEWEKAEFIG)return root.AT3LOEWEKAEFIG.kaefigBild(A,t,links);if(LWK_LADE||!root.document)return null;LWK_LADE=true;
 var s=document.createElement('script');s.src='loewe-kaefig.js'+(root.location.search||'');s.onload=function(){if(KLA)KLA.plan()};document.head.appendChild(s);return null}
// L3b: Artname für Tierkarte und Bauliste: gefangener Löwe „Lion“/„Lioness“ aus loewe-kaefig.js (geladen, sobald ein Löwe im Bild war), sonst wie bisher
function artText(t){var n=!LWK_AUS&&t.art==='katze'&&root.AT3LOEWEKAEFIG&&root.AT3LOEWEKAEFIG.artName?root.AT3LOEWEKAEFIG.artName(t):null;return n||t.an||tx('art.'+t.art)}
// Zeichnen (weltkarte.js ruft je Bild): true = ein Tier im Bild geht (weiter zeichnen)
function malen(A,CX,CY,Z,W,H){KLA=A;KTIERE=[];KSICHT=false;if(AUS_C||!KD||!KD.L)return false;var cam=A.cam(),tk=A.tick(),g=A.g,geht=false,t=performance.now();
 for(var a=0;a<KD.L.length;a++){var e=KD.L[a],L=lage(e.bau,e.dreh);if(!L)continue;var mx=e.x+L.w/2,my=e.y+L.h/2;mx+=Math.round((cam.x-mx)/A.WX)*A.WX;
  var bsx=((mx-my)*32-CX)/Z+W/2,bsy=((mx+my)*16-cam.z*8-CY)/Z+H/2,rr=(Math.max(L.w,L.h)*32+64)/Z;if(bsx<-rr||bsx>W+rr||bsy<-rr||bsy>H+rr)continue;      // Bau nicht im Bild
  KSICHT=true;var h=A.hoeheBei(A.umX(Math.floor(e.x+(L.w>>1))),Math.floor(e.y+(L.h>>1)));if(h==null)h=cam.z;
  tiereVon(e,tk).forEach(function(q){var p=q.p,X=e.x+p.x/16,Y=e.y+p.y/16;X+=Math.round((cam.x-X)/A.WX)*A.WX;
   var schlaf=p.act==='sleep'||p.act==='rest'||p.act==='lie'||p.act==='sphinx',hops=p.act==='bars'||p.act==='rear'||p.act==='charge'||p.act==='swipe';
   var sx=((X-Y)*32-CX)/Z+W/2,sy=((X+Y)*16-h*8-CY)/Z+H/2-((p.geht&&((Math.floor(t/110)+q.c.id.length)&1))||(hops&&((Math.floor(t/260))&1))||(p.act==='eat'&&((Math.floor(t/400))&1))?1:0);
   if(sx<-40||sx>W+40||sy<-40||sy>H+48)return;if(p.geht||hops)geht=true;var B=lwkBild(A,q.t,(p.dx-p.dy)<0)||kBild(A,q.t.art,(p.dx-p.dy)<0),bw=Math.max(1,Math.round(B.w/Z)),bh=Math.max(1,Math.round(B.h*(schlaf?.7:1)/Z));
   g.drawImage(B.c,Math.round(sx-B.ax/Z),Math.round(sy-bh+1/Z),bw,bh);KTIERE.push({sx:sx,sy:sy,q:q})})}
 return geht}
function bei(A,cx,cy){var cv=A.cv,r=cv.getBoundingClientRect(),f=cv.width/(r.width||1),px=(cx-r.left)*f,py=(cy-r.top)*f,best=null,bd=22*f*f*22;
 KTIERE.forEach(function(e){var dx=e.sx-px,dy=e.sy-6*f/A.zf()-py,d=dx*dx+dy*dy;if(d<bd){bd=d;best=e}});return best?{t:best.q.t,c:best.q.c.id,e:best.q.e,act:best.q.p.act}:null}
// L3b: Artname über artText (Löwe/Löwin statt „Cat“), hier und in zeile
function tierKarte(h){if(!KO)return false;var t=h.t,E=KO.esc,id='tierschau:'+t.id;KO.angetippt(id);var art=artText(t),was=tx('a.'+h.act);
 KO.el().innerHTML='<b>'+E(t.name||art)+'</b><br>'+E(tx('k.art',{art:art,kaefig:h.c,stufe:t.stufe}))+'<br>'+(t.kb?E(tx('k.kb',{s:t.kb[0],n:t.kb[1]}))+'<br>':'')+E(was.charAt(0).toUpperCase()+was.slice(1))+'.<br><span class="leise">'+E(tx('k.fang',{preis:KD?KD.preis:1}))+'</span>';
 KO.sprich((t.name||art)+'. '+was+'.');root.AT3SPIEL.tierschauTier={id:t.id,art:t.art,kaefig:h.c,act:h.act};return true}
function zeile(D,bau){var e=D&&D.L&&D.L.filter(function(x){return x.bau===bau})[0];if(!e)return null;var n=Object.keys(e.p).length,s=[],L=lage(e.bau,e.dreh);
 s.push(tx('b.visitors',{n:e.drin,b:e.besuche,preis:D.preis}));s.push(tx('b.pfleger.'+e.pfleger));
 if(!n)s.push(tx('b.leer'));else{s.push(tx('b.tiere',{n:n,k:e.kaefige}));(L?L.kaefige:[]).forEach(function(c){var t=e.p[c.id];if(t)s.push('· '+tx('b.zeile',{name:t.name||artText(t),art:artText(t),kaefig:c.id}))})}
 s.push(tx('b.gefangen',{n:D.gefangen}));return{e:e,html:s.map(function(x){return KO?KO.esc(x):x}).join('<br>'),text:s.slice(0,3).join(' ')}}
// Objektkarte (Bild menagerie-* / beastrium-*): einmal je Sekunde neu, solange sie offen ist
function karte(id,html){var m=/^(menagerie|beastrium)-(vorn|hinten)(-i)?$/.exec(id||'');if(AUS_C||!m||!KO)return;KKARTE=id;var erst=true;
 (function neu(){if(KO.angetippt()!==id){if(KKARTE===id)KKARTE=null;return}(root.AT3SPIEL&&root.AT3SPIEL.tierschauFrage||KO.kern.leute)({frage:'tierschau'}).then(function(d){
   if(KO.angetippt()!==id)return;KD=d&&d.tierschau||KD;var z=zeile(KD,m[1]);if(!z)return;KO.el().innerHTML=html+'<br>'+z.html;root.AT3SPIEL.tierschau=KD;if(KO.info)KO.info();if(erst){erst=false;KO.sprich(z.text)}setTimeout(neu,1000)})
  .catch(function(e){console.warn('Tierschau:',e)})})()}
// Rolle eines angetippten Gasts (Feld 8 der Meldung): -5 Pfleger, -15 Gaffer (N12k3c2)
function besucher(k,I,namen){if(AUS_C||!k||(k.sp!==SP_PFLEGER&&k.sp!==SP_GAST))return I;
 if(k.sp===SP_PFLEGER){var N=namen||['Brutus'];I.name=tx('rolle.pfleger.name',{n:N[(k.id*2654435761>>>0)%N.length]});I.zeile=tx('rolle.pfleger.zeile');I.ort='';I.zust=tx(k.st===S_STEHT?'rolle.pfleger.feed':'rolle.pfleger.round');I.pfleger=1}
 else I.zust=tx('rolle.gast');I.tierschau=1;return I}
function kStart(o){if(AUS_C||KO)return;KO=o;if(o.karte&&o.karte.tierschau)o.karte.tierschau({malen:malen,bei:bei});setInterval(kTakt,1000);kTakt()}
var KARTE_API={start:kStart,karte:karte,tierKarte:tierKarte,besucher:besucher,zeile:zeile,tiereVon:tiereVon,zustand:function(){return{d:KD,sicht:KSICHT,tiere:KTIERE.length,liste:KTIERE.map(function(e){return{sx:e.sx,sy:e.sy,id:e.q.t.id,art:e.q.t.art,kaefig:e.q.c.id,act:e.q.p.act}})}}};
var API={AUS:AUS,STUFE:STUFE,vorschlag:vorschlag,bAus:function(v){if(v!=null)AUS_B=!!v;return AUS_B},frei:function(v){if(v!=null)FREI=!!v;return FREI},BAUTEN:BAUTEN,DREH:DREH,ARTEN:ARTEN,KLASSE:KLASSE,lage:lage,gefangene:gefangene,belegung:belegung,sichtbar:sichtbar,istTier:istTier,
 VERH:VERH,TAKT:TAKT,SEK:SEK,tierLage:tierLage,normal:normal,runde:runde,aufRunde:aufRunde,alleBelegt:alleBelegt,pflegerLage:pflegerLage,fenster:fenster,gaeste:GAESTE,kurz:kurz,cAus:function(){return AUS_C}};
for(var kk in KARTE_API)API[kk]=KARTE_API[kk];      // N12k3c Karte (Hauptkern)
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.AT3TIERSCHAU=API;
})(typeof self!=='undefined'?self:this);
