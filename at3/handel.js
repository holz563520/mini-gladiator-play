// WAS DIE DATEI TUT: Händler gleichen aus (AT3 Schritt N15b1, Neuausrichtung 9a.1 und 7.3). Händler fahren mit genau den Handels- und Versorgungsreisen aus N13b
// (reisegruende.fahrten: gleiche Orte, Ziele und Lose wie die echten Reisen im Weltkern, Fahrzeit wie die echte Route aus reisen.dauer), kaufen am Abfahrtsort,
// was am Ziel nach Zoll und Fracht mehr bringt, und verkaufen es bei der Ankunft; auf der Rückfahrt laden sie wieder. Wer an eine fremde Herrschaft liefert, zahlt
// deren Zoll (Satz nach Herrschaftssystem, je Reich gestreut, kleiner Binnenzoll zwischen Teilherrschaften); verfeindete Reiche sperren sich zeitweise ganz
// (Fehde je Reichspaar und Monat aus dem Seed), Tempelstaaten lassen keine Laster herein. Die Ladung ändert den Vorrat (markt.js) und damit den Preis: so gleichen
// die Händler die Märkte aus. Alle Zahlen aus daten/handel.json sind Vorschläge (Regel 11).
// Ablauf je Spieltag d im Marktkern (Gleichschritt aller Orte): ankommen(d) vor dem Markttag, Markttag aller Orte (markt.bis), dann abfahren(d) Ort für Ort und
// rueck(d). Ohne Meldungen reine Folge aus Seed und Spieltag (nach dem Laden aufgeholt); mit N15b2c echte Ankunft und Rast aus dem Weltkern (echt()). N15b2a: jede beladene Fahrt trägt
// den Schlüssel der echten Reise (ladung()); echte Ankunft und Rast und der Spielstand kommen mit N15b2c. Kerne: Marktkern (eigener Hintergrundkern oder eingebettet im Bildkern), nichts auf dem Hauptkern.
// B13 (Sicherheit, Neuausrichtung 7.4): Banden überfallen beladene NPC-Karawanen (nur Händler aus diesem Teil, nie Fahrten des Spielers, E15). Chance je Fahrt in ‰ aus
// handel.json „banden“: Grundwert × Faktor des Reichs am Abfahrtsort (dichte Streifen im Kaiserreich, Räuberbaronie lässt rauben) × (1 + je Reisetag), gedeckelt; die Ladung
// fehlt am Ziel (wie N10d2b), kein Zoll. Reine Folge aus Seed, Fahrt und Abfahrt. Auskunft je Ort: Überfälle je Tag. Notausschalter ?b13=0.
// Kosten: je Fahrt 12 Gruppen prüfen (≈ 1 µs), Fahrzeit je Ortspaar einmal gerechnet und gemerkt; rund 7.000 Fahrten am Tag bei Seed 563520. Speicher je Ort ≈ 0,2 KB.
(function(root){
'use strict';
var TAG=12000;
var B13=!(root.location&&/[?&]b13=0/.test(root.location.search||''));   // B13: Banden
var SYS=['empire','kingdom','principality','republic','merchant-league','theocracy','tribal-lands','robber-barony'];   // Reihenfolge wie herrschaften.js / systeme.json
function R16(){return root.AT3HEBEL16B||null}   // N16b: Rechte des Spielers (Sperre, Maut, Monopol), nur wenn hebel-n16b.js geladen ist
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function zz(s,a,b){return mix((s>>>0)^mix(Math.imul(a+1,0x9e3779b1)^Math.imul(b+1,0x85ebca6b)))}
// Art der Fahrt je Grund aus reisegruende.GR (0 Handel → Karawane, 1 Versorgung → Karren)
var ART=[3,1];

function daten(HJ,MD){var G=MD.NG,ws=SYS.map(function(s){var m=new Uint8Array(G);((HJ.warenSperren||{})[s]||[]).forEach(function(id){var g=MD.gi[id];if(g!=null)m[g]=1});return m});
 return{HJ:HJ,zoll:SYS.map(function(s){return(HJ.zoll&&HJ.zoll[s])||0}),ws:ws,lad:HJ.ladung||[0,0,0,0],a:1/Math.max(1,HJ.mittelTage||10),SYS:SYS,
 bd:B13&&HJ.banden?{prom:HJ.banden.prom||0,sys:SYS.map(function(s){var f=HJ.banden.system&&HJ.banden.system[s];return f==null?1:f}),wild:HJ.banden.wild==null?1:HJ.banden.wild,tag:HJ.banden.jeTag||0,max:HJ.banden.maxProm||1000}:null}}   // B13
// Zustand für n Orte. an/rf: Spieltag → flache Liste. an: [nach, Gruppe, Menge, Zollgeld, Schlüssel der echten Reise, geplante Abfahrt, von]* (Schritt AN), rf (Rückfahrt): [von, nach, Grund, Los, Los der echten Reise]*
function neu(HD,MD,seed,A,n){var G=MD.NG;return{seed:seed>>>0,A:A,n:n,G:G,a_:HD.a,low:new Int32Array(n).fill(-2),top:new Int32Array(n),slot:new Int32Array(n).fill(-1),
 ein:new Float32Array(n*G),aus:new Float32Array(n*G),unter:new Float64Array(n*G),zoll:new Float64Array(n),sperr:new Float32Array(n),leer:new Float32Array(n),bande:new Float32Array(n),
 an:new Map(),rf:new Map(),rd:-1,rl:null,ri:0,dauer:new Map(),satz:new Map(),out:[],
 alt:new Map(),
 ew:new Map(),rfx:new Map(),anx:new Map(),ak:-1,   // N15b2c: echte Ankunft und Rast aus dem Weltkern (wartende Meldungen, Lage geplanter Rückfahrten und Ladungen)
 st:{bande:0,bandeWert:0,fahrten:0,beladen:0,leer:0,gesperrt:0,warenSperre:0,ohneWeg:0,menge:0,wert:0,zoll:0,unterwegs:0,echt:0,echtVorab:0,echtRast:0,echtAn:0,echtSpaet:0}}}

// Herrschaft des Orts: unterste Einheit und Reich (oberster Herr). −1 = keine
function herr(H,k){if(H.low[k]!==-2)return;var hs=H.A.hs,u=hs&&hs.ort?hs.ort[k]-1:-1,t=u,i=0;H.low[k]=u;
 while(t>=0&&hs.tab[t*4]>0&&i++<32)t=hs.tab[t*4]-1;H.top[k]=t}
function sys(H,u){return u<0?-1:(H.A.hs.tab[u*4+2]&255)>>2}
// Zollsatz für Ware von → nach: Reichsgrenze = Satz des Zielreichs (nach System, je Reich gestreut), Teilherrschaft gewechselt = Binnenzoll, sonst 0
function zollSatz(HD,H,von,nach){herr(H,von);herr(H,nach);var tn=H.top[nach];if(tn<0)return 0;
 if(H.top[von]!==tn){var s=H.satz.get(tn);if(s===undefined){var b=HD.zoll[sys(H,tn)]||0,st=HD.HJ.zollStreuung||0;s=b*(1-st/2+st*(zz(H.seed,tn,0x2011)%1000)/1000);H.satz.set(tn,s)}return s}
 return H.low[von]!==H.low[nach]?(HD.HJ.binnenzoll||0):0}
// Fehde: zwei Reiche sperren sich am Tag d gegenseitig (je Reichspaar und Zeitraum sperreTage aus dem Seed)
function gesperrt(HD,H,von,nach,d){if(H.r16M&&H.r16M.r16&&H.r16M.r16.length&&R16()&&R16().sperre(H.r16M,von,nach))return true;herr(H,von);herr(H,nach);   // N16b: Sperre des Spielers (hebel-n16b.js)
var a=H.top[von],b=H.top[nach];if(a<0||b<0||a===b)return false;
 var e=Math.floor(d/Math.max(1,HD.HJ.sperreTage||30)),x=a<b?a:b,y=a<b?b:a;return zz(H.seed^Math.imul(e+1,0x632be5ab),x,y)%1000<(HD.HJ.sperreProm||0)}
// Zeitfenster des Orts im Tag (wie reisegruende.schritt: Orte reihum über TAG Ticks)
function slot(H,k){var s=H.slot[k];if(s>=0)return s;var nO=H.n;s=Math.floor(k*TAG/nO);while(s>0&&Math.floor(nO*s/TAG)>k)s--;while(Math.floor(nO*(s+1)/TAG)<=k)s++;H.slot[k]=s;return s}
function dauer(H,RS,von,nach,p){var key=(von*32768+nach)*4+p,d=H.dauer.get(key);if(d===undefined){d=RS.dauer(von,nach,p);H.dauer.set(key,d)}return d}
function liste(M_,d){var L=M_.get(d);if(!L){L=[];M_.set(d,L)}return L}

// N15b2a: Ladung an den echten Reisen. Jede beladene Fahrt trägt in ihrer Unterwegs-Liste (H.an, Schritt AN) den Schlüssel der echten Reise im Weltkern
// (Heimatort, Grund, Los wie reisegruende.wer, Hin oder Rück), die geplante Abfahrt in Ticks und den Abfahrtsort. Angekommene Listen bleiben LAD_HALTEN Tage
// in H.alt (die echte Reise kann später ankommen, die Rast schätzt der Marktkern noch: echte Ankunft und Rast mit N15b2c). Leere Fahrten werden nicht gemerkt,
// ladung() leitet ihren Grund beim Nachschlagen her (kein Markt oder Weg, Fehde, kein Gewinn). Kosten: nur die Zahlen der Ware unterwegs, nichts je leere Fahrt.
var LAD_HALTEN=2, AN=7, LS=7;
function schluessel(heim,gi,los13,rueck){return(((heim&0x7fff)*2+(gi&1))*8192+(los13&0x1fff))*2+(rueck?1:0)}
// Ladung zu echten Reisen: liste = flach [Heimatort, Grund, Los, Rück (0/1), Abfahrt in Ticks, von, nach]*. T = erster noch nicht gerechneter Spieltag.
// Gleiche Strecke und Schlüssel (das Los hat nur 13 Bit), dann die nächste Abfahrt (höchstens 3 Tage daneben). Rückgabe je Reise null (noch nicht gerechnet,
// Rückfahrt kauft erst bei der Abfahrt) oder {st (0 beladen, 1 leer mangels Gewinn, 2 Fehde, 3 kein Markt oder Weg, 4 vom Spieler überfallen, 5 von Banden geraubt), von, nach, ab, an, waren: [{g, id, name, m, zoll}], menge, zoll}
function ladung(HD,MD,M,H,RS,T,liste_){var R=[],Q=new Map(),i,j;
 for(i=0;i+LS-1<liste_.length;i+=LS){var q=i/LS,key=schluessel(liste_[i],liste_[i+1],liste_[i+2],liste_[i+3]);R.push(null);(Q.get(key)||(Q.set(key,[]),Q.get(key))).push(q)}
 var B=[];function sieh(L,ad){for(var x=0;x<L.length;x+=AN){var qs=Q.get(L[x+4]);if(!qs)continue;for(var y=0;y<qs.length;y++){var q=qs[y],o=q*LS;
   if(L[x+6]!==liste_[o+5]||L[x]!==liste_[o+6])continue;var dd=Math.abs(L[x+5]-liste_[o+4]),b=B[q];if(dd>3*TAG)continue;
   if(!b||dd<b.dd||(dd===b.dd&&L[x+5]<b.ab))b=B[q]={dd:dd,ab:L[x+5],an:ad,w:[]};if(b.ab===L[x+5])b.w.push(L[x+1],L[x+2],L[x+3])}}}
 H.an.forEach(sieh);H.alt.forEach(sieh);
 for(var q=0;q<R.length;q++){var o=q*LS,von=liste_[o+5],nach=liste_[o+6],ab=liste_[o+4],rueck=!!liste_[o+3],b=B[q];
  if(b){var W=[],m=0,zg=0;for(j=0;j<b.w.length;j+=3){var gr=MD.GR[b.w[j]];if(b.w[j+1]>0)W.push({g:b.w[j],id:gr.id,name:gr.name,m:b.w[j+1],zoll:b.w[j+2],wert:gr.basis*M.p[nach*H.G+b.w[j]]*b.w[j+1]});m+=b.w[j+1];zg+=b.w[j+2]}
   var bd=false;for(j=0;j<b.w.length;j+=3)if(b.w[j+2]<0)bd=true;
   R[q]={st:m>0?0:bd?5:4,von:von,nach:nach,ab:b.ab,an:b.an,waren:m>0?W:[],menge:m,zoll:m>0?zg:0};continue}   // N10d2b: st 4 = überfallen (Ladung weg); B13: st 5 = von Banden geraubt
  // ohne Ladung: schon gerechnet? Hinfahrt am Tag der Erzeugung (Abfahrt − Zeitfenster), Rückfahrt am geschätzten Tag; noch geplante Rückfahrten (H.rf) sind offen
  var d0=rueck?Math.floor(ab/TAG):Math.floor((ab-slot(H,von))/TAG);if(d0>=T)continue;
  if(rueck){var offen=false;H.rf.forEach(function(L,d){if(offen||d<T)return;for(var x=0;x<L.length;x+=5)if(L[x]===von&&L[x+1]===nach&&L[x+4]===liste_[o+2]&&L[x+2]===liste_[o+1]){offen=true;break}});if(offen)continue}
  var st=1;if(!M.hat[von]||!M.hat[nach]||!dauer(H,RS,von,nach,ART[liste_[o+1]&1]))st=3;else if(gesperrt(HD,H,von,nach,d0))st=2;
  R[q]={st:st,von:von,nach:nach,ab:ab,an:-1,waren:[],menge:0,zoll:0}}
 return R}

// N10d2b: Überfall auf eine echte Reise (Schlüssel wie ladung: [Heimatort, Grund, Los, Rück, Abfahrt, von, nach]). Nur noch nicht angekommene Fahrten (H.an):
// die Ladung dieser Fahrt wird 0 (kommt am Ziel nicht in den Vorrat), Ware unterwegs entsprechend weniger. Rückgabe {waren: [{g, id, name, m, wert}], wert, an} oder null.
function raub(MD,M,H,s){if(!s||s.length<LS)return null;var key=schluessel(s[0],s[1],s[2],s[3]),b=null,G=H.G;
 H.an.forEach(function(L,ad){for(var x=0;x<L.length;x+=AN){if(L[x+4]!==key||L[x+6]!==s[5]||L[x]!==s[6])continue;var dd=Math.abs(L[x+5]-s[4]);if(dd>3*TAG)continue;
  if(!b||dd<b.dd||(dd===b.dd&&L[x+5]<b.ab))b={dd:dd,ab:L[x+5],an:ad}}});
 if(!b)return null;var W=[],wert=0;
 H.an.forEach(function(L){for(var x=0;x<L.length;x+=AN){if(L[x+4]!==key||L[x+6]!==s[5]||L[x]!==s[6]||L[x+5]!==b.ab||!(L[x+2]>0))continue;
  var g=L[x+1],m=L[x+2],j=L[x]*G+g,gr=MD.GR[g],w=gr.basis*M.p[j]*m;W.push({g:g,id:gr.id,name:gr.name,m:m,wert:w});wert+=w;
  H.unter[j]-=m;if(H.unter[j]<1e-9)H.unter[j]=0;H.st.unterwegs-=m;L[x+2]=0;L[x+3]=0}});
 if(!W.length)return null;H.st.raub=(H.st.raub|0)+1;return{waren:W,wert:wert,an:b.an}}

// Ladung wählen: die Gruppe mit dem größten Gewinn (Grundpreis × (Zielpreis nach Zoll − Einkauf mit Spanne und Fracht) × Menge). Menge höchstens Ladung,
// (Rest der) Ladung cap, Überschuss am Abfahrtsort (über restSoll des Sollvorrats) und Lücke am Ziel (bis zielSoll, abzüglich was schon unterwegs ist). Rückgabe Gruppe oder −1
var WAHL={g:-1,m:0,z:0,ws:0};
function laden(HD,MD,M,H,von,nach,cap,tage){var G=H.G,S=MD.MJ.sollTage,HJ=HD.HJ,ov=von*G,on=nach*G,fv=M.f[von],fn=M.f[nach];
 var z=zollSatz(HD,H,von,nach)+(M.r16&&M.r16.length&&R16()?R16().maut(M,nach):0),fr=1+(HJ.spanne||0)+(HJ.frachtJeTag||0)*tage,sn=sys(H,H.top[nach]),W=sn>=0?HD.ws[sn]:null,best=-1,bm=0,bw=0,ws=0;
 for(var g=0;g<G;g++){var bn=M.be[on+g]*fn;if(!(bn>0))continue;var gf=H.gerF?H.gerF(nach,g):1;if(!(gf>0))continue;   // N16c: Gerücht (hebel-n16c.js): meiden 0, stürmen > 1
  var pv=M.p[ov+g],net=M.p[on+g]*gf*(1-z)-pv*fr;if(net<=0)continue;
  if(W&&W[g]){ws++;continue}
  if(M.r16&&M.r16.length&&R16()&&R16().mono(M,nach,g)){ws++;continue}   // N16b: Monopol des Spielers, fremde Ware darf nicht hinein
  var av=M.v[ov+g]-M.be[ov+g]*fv*S*HJ.restSoll,nd=bn*S*HJ.zielSoll*gf-M.v[on+g]-H.unter[on+g],m=cap;if(av<m)m=av;if(nd<m)m=nd;if(!(m>1e-9))continue;
  var w=MD.GR[g].basis*net*m;if(w>bw){bw=w;bm=m;best=g}}
 WAHL.g=best;WAHL.m=bm;WAHL.z=z;WAHL.ws=ws;return WAHL}

// Eine Fahrt am Tag d: Grund gi, von → nach, Los. rueck: Rückfahrt (bricht im Lauf des Tags auf, plant keine weitere)
// l13: Los der echten Reise (13 Bit wie reisegruende.wer; Hinfahrt aus dem Los, Rückfahrt von der Hinfahrt geerbt). Heimatort: Abfahrtsort der Hinfahrt, Ziel der Rückfahrt
function fahrt(HD,MD,M,H,RS,d,gi,von,nach,los,rueck,l13){var st=H.st,a=HD.a;st.fahrten++;if(l13==null)l13=(los>>>8)&0x1fff;
 var ab=(rueck?0:slot(H,von))+(los%TAG),heim=rueck?nach:von,e,k2=rueck?-1:k2von(von,gi,l13,nach),ec=null;
 if(!M.hat[von]||!M.hat[nach]){st.leer++;return}
 var du=dauer(H,RS,von,nach,ART[gi]);if(!du){st.ohneWeg++;return}
 var ad=d+Math.floor((ab+du.t)/TAG);if(ad<=d)ad=d+1;
 if(!rueck){ec=vorab(H,k2,d*TAG+ab+du.t);if(ec){var ra=Math.floor(ec[0]/TAG);ad=ra>d?ra:d+1;st.echtVorab++}   // N15b2c: Meldung schon da (echte Ankunft und Rast)
  var R=HD.HJ.rastTage||[0,0],rd=ad+R[0]+(mix(los^0x1f3)%(R[1]-R[0]+1)),lr=mix(los^0x5bd1);if(ec){rd=Math.max(d,Math.floor(ec[1]/TAG));lr=ec[1]%TAG}
  var L=liste(H.rf,rd);if(!ec)H.rfx.set(k2,[rd,L.length]);L.push(nach,von,gi,lr,l13)}
 var key=schluessel(heim,gi,l13,rueck),abT=d*TAG+ab;
 if(gesperrt(HD,H,von,nach,d)){st.gesperrt++;H.sperr[von]+=a;return}
 var G=H.G,cap=HD.lad[du.p]||0,mx=HD.HJ.maxWaren||1,L2=null,ws=0,n=0;
 while(n<mx&&cap>1e-9){var w=laden(HD,MD,M,H,von,nach,cap,du.t/TAG);ws+=w.ws;if(w.g<0)break;
  var g=w.g,m=w.m,i=von*G+g,j=nach*G+g;M.v[i]-=m;M.ruh[von]=0;H.unter[j]+=m;H.aus[i]+=a*m;cap-=m;n++;
  var zg=MD.GR[g].basis*M.p[j]*m*w.z;if(M.r16&&M.r16.length&&R16())zg-=R16().mautZahl(M,nach,MD.GR[g].basis*M.p[j]*m);   // N16b: Maut des Spielers geht nicht an den Herrscher
  (L2||(L2=liste(H.an,ad))).push(nach,g,m,zg,key,abT,von);st.menge+=m;st.wert+=MD.GR[g].basis*M.p[i]*m;st.unterwegs+=m}
 if(ws)st.warenSperre++;if(!n){st.leer++;H.leer[von]+=a;return}st.beladen++;if(!rueck&&!ec)H.anx.set(k2,[ad,L2.length-n*AN,n]);
 if(HD.bd&&bandeTrifft(HD,H,von,key,abT,du.t/TAG))bandeRaubt(MD,M,H,L2,n,von,a);else if(H.rudel&&H.rudel(von,key,abT,du.t/TAG))bandeRaubt(MD,M,H,L2,n,von,a,1)}   // T6d: Rudel (tierbestand.js, nur NPC-Händler wie B13)
// B13: Chance einer Bande in ‰ für eine Fahrt ab Ort von (Reich am Abfahrtsort, Reisetage), Wurf aus Seed, Schlüssel und Abfahrt
function bandeProm(HD,H,von,tage){var B=HD.bd;if(!B)return 0;herr(H,von);var s=sys(H,H.top[von]),f=s>=0?B.sys[s]:B.wild,p=B.prom*f*(1+B.tag*Math.max(0,tage));return p>B.max?B.max:p}
function bandeTrifft(HD,H,von,key,abT,tage){var p=bandeProm(HD,H,von,tage);return p>0&&zz(H.seed^0xb13b,key>>>0,abT>>>0)%1000<p}
// Die letzten n Ladungen (gerade geladen) gehen verloren: am Ziel kommt nichts an, unterwegs entsprechend weniger, kein Zoll
function bandeRaubt(MD,M,H,L,n,von,a,ru){var G=H.G,w=0;for(var x=L.length-n*AN;x<L.length;x+=AN){var g=L[x+1],m=L[x+2],j=L[x]*G+g;if(!(m>0))continue;w+=MD.GR[g].basis*M.p[von*G+g]*m;
 H.unter[j]-=m;if(H.unter[j]<1e-9)H.unter[j]=0;H.st.unterwegs-=m;L[x+2]=0;L[x+3]=-1}if(ru){H.st.rudel=(H.st.rudel|0)+1;H.st.rudelWert=(H.st.rudelWert||0)+w;return}H.st.bande++;H.st.bandeWert+=w;H.bande[von]+=a}

// N15b2c: Echte Ankunft und Rast aus dem Weltkern. Der Weltkern meldet je Ankunft einer Handels- oder Versorgungs-Hinreise (reisegruende.ankunft) flach
// [Heimatort, Grund, Los (13 Bit), Ziel, Ankunft in Ticks, Abfahrt der Rückreise in Ticks]*. Ist die Fahrt im Marktkern schon geplant, wird die Rückfahrt auf den
// echten Tag und die echte Uhrzeit verlegt (statt rastTage geschätzt) und die Ladung auf den echten Ankunftstag, solange beides noch nicht gerechnet ist; sonst
// wartet die Meldung, bis der Marktkern die Hinfahrt plant (nach dem Laden holt er die Tage nach). Zu spät gekommene Meldungen zählen nur (echtSpaet).
// Gleicher Schlüssel (Los 13 Bit) auf derselben Strecke: die nächste Ankunft gewinnt. Kosten je Meldung ein Nachschlagen; Meldungen verfallen nach 2 Tagen.
var EL=6;
function k2von(heim,gi,l13,ziel){return schluessel(heim,gi,l13,0)*32768+(ziel&0x7fff)}
function vorab(H,k2,an){var L=H.ew.get(k2);if(!L)return null;var b=-1,bd=0;for(var i=0;i<L.length;i+=3){var dd=Math.abs(L[i]-an);if(b<0||dd<bd){b=i;bd=dd}}
 var r=[L[b],L[b+1]];L.splice(b,3);if(!L.length)H.ew.delete(k2);return r}
function echt(H,E,T){var st=H.st,n=0;for(var i=0;i+EL-1<E.length;i+=EL){var heim=E[i],gi=E[i+1],l13=E[i+2],ziel=E[i+3],anT=E[i+4],rab=E[i+5];if(gi<0||gi>1||!(rab>=anT))continue;
  st.echt++;n++;var k2=k2von(heim,gi,l13,ziel),x=H.rfx.get(k2),hit=false;
  if(x){var L=H.rf.get(x[0]),p=x[1];if(L&&L[p]===ziel&&L[p+1]===heim&&L[p+2]===gi&&L[p+4]===l13){H.rfx.delete(k2);hit=true;var dr=Math.floor(rab/TAG);
    if(dr<=H.rd)st.echtSpaet++;else{if(dr===x[0])L[p+3]=rab%TAG;else{L[p+2]=-1;liste(H.rf,dr).push(ziel,heim,gi,rab%TAG,l13)}st.echtRast++}}}
  var y=H.anx.get(k2);if(y){var La=H.an.get(y[0]),q=y[1],c=y[2],ks=schluessel(heim,gi,l13,0);
   if(La&&La[q]===ziel&&La[q+4]===ks&&La[q+6]===heim){H.anx.delete(k2);hit=true;var ra=Math.max(Math.floor(anT/TAG),H.ak+1);
    if(ra!==y[0]){var Ln=liste(H.an,ra);for(var j=0;j<c;j++){var o=q+j*AN;Ln.push(La[o],La[o+1],La[o+2],La[o+3],La[o+4],La[o+5],La[o+6]);La[o+2]=0;La[o+3]=0;La[o+4]=-1}st.echtAn++}}}
  if(!hit){var W=H.ew.get(k2);if(!W)H.ew.set(k2,W=[]);W.push(anT,rab,T)}}
 return n}
// Wartende Meldungen verfallen (Aufruf einmal je Tag): Hinfahrt nie geplant (kein Markt, kein Weg) oder lange vorbei
function echtAlt(H,d){if(!H.ew.size)return;var lim=(d-2)*TAG;H.ew.forEach(function(L,k){for(var i=L.length-3;i>=0;i-=3)if(L[i]<lim)L.splice(i,3);if(!L.length)H.ew.delete(k)})}

// Vor dem Markttag d: angekommene Ware auf die Märkte, Zoll an den Herrscher des Ziels
function ankommen(H,M,d){H.r16M=M;H.alt.delete(d-LAD_HALTEN);H.ak=d;echtAlt(H,d);var L=H.an.get(d);if(!L)return 0;var G=H.G,st=H.st;
 for(var i=0;i<L.length;i+=AN){var k=L[i],g=L[i+1],m=L[i+2],j=k*G+g;if(L[i+4]>=0&&!(L[i+4]&1)){var x=H.anx.get(L[i+4]*32768+k);if(x&&x[0]===d)H.anx.delete(L[i+4]*32768+k)}M.v[j]+=m;M.ruh[k]=0;H.unter[j]-=m;if(H.unter[j]<1e-9)H.unter[j]=0;H.ein[j]+=H.a_*m;var zl=L[i+3]>0?L[i+3]:0;H.zoll[k]+=H.a_*zl;st.zoll+=zl;st.unterwegs-=m}   // B13: −1 = von Banden geraubt (kein Zoll)
 H.an.delete(d);H.alt.set(d,L);return L.length/AN}
// Nach dem Markttag d: Mittelwerte altern (einmal je Tag), dann Abfahrten der Orte k0 … k1−1, zuletzt (letzter Teil) die Rückfahrten des Tags
function altern(HD,H){var b=1-HD.a,i;for(i=0;i<H.ein.length;i++){H.ein[i]*=b;H.aus[i]*=b}for(i=0;i<H.n;i++){H.zoll[i]*=b;H.sperr[i]*=b;H.leer[i]*=b;if(H.bande)H.bande[i]*=b}}
function abfahren(HD,MD,M,H,RG,RS,w,d,k0,k1){var out=H.out;for(var k=k0;k<k1;k++){if(!M.hat[k])continue;var c=RG.fahrten(w,k,d,out);
  for(var i=0;i<c*3;i+=3)fahrt(HD,MD,M,H,RS,d,out[i],k,out[i+1],out[i+2],false)}}
// Rückfahrten des Tags d in Teilen (höchstens m Fahrten je Aufruf, für die Zeitanteile des Marktkerns). Rückgabe true = alle des Tags erledigt
function rueckTeil(HD,MD,M,H,RS,d,m){if(H.rd!==d){H.rd=d;H.rl=H.rf.get(d)||null;H.ri=0;H.rf.delete(d)}var L=H.rl;if(!L)return true;
 for(var c=0;H.ri<L.length&&c<m;H.ri+=5,c++){var q=H.ri;if(L[q+2]<0)continue;var k2=k2von(L[q+1],L[q+2],L[q+4],L[q]),x=H.rfx.get(k2);if(x&&x[0]===d)H.rfx.delete(k2);   // N15b2c: verlegt (−1) überspringen
  fahrt(HD,MD,M,H,RS,d,L[q+2],L[q],L[q+1],L[q+3],true,L[q+4])}if(H.ri<L.length)return false;H.rl=null;return true}
function rueck(HD,MD,M,H,RS,d){rueckTeil(HD,MD,M,H,RS,d,1e9)}
// Ganzer Tag in einem Zug (Tests): ankommen, Markttag aller Orte (schrittFn(k)), altern, abfahren, rueck
function tag(HD,MD,M,H,RG,RS,w,d,schrittFn){ankommen(H,M,d);for(var k=0;k<H.n;k++)schrittFn(k);altern(HD,H);abfahren(HD,MD,M,H,RG,RS,w,d,0,H.n);rueck(HD,MD,M,H,RS,d)}

// Auskunft für Ort k: je Gruppe Einfuhr und Ausfuhr (Mittel je Tag), Zoll (Gold je Tag, an den Herrscher dieses Orts), Satz für Ware aus fremden Reichen,
// Binnenzoll, gesperrte Waren, Fahrten je Tag ohne Ware wegen Fehde oder mangels Gewinn
function info(HD,MD,H,k){herr(H,k);var G=H.G,o=k*G,E={},s=sys(H,H.top[k]),ws=[];for(var g=0;g<G;g++){var e=H.ein[o+g],x=H.aus[o+g];if(e>1e-6||x>1e-6)E[MD.GR[g].id]={ein:e,aus:x}}
 if(s>=0)for(g=0;g<G;g++)if(HD.ws[s][g])ws.push(MD.GR[g].name);
 var satz=0;if(H.top[k]>=0){var b=HD.zoll[s]||0,st=HD.HJ.zollStreuung||0;satz=b*(1-st/2+st*(zz(H.seed,H.top[k],0x2011)%1000)/1000)}
 return{gruppen:E,zoll:H.zoll[k],satz:satz,binnen:HD.HJ.binnenzoll||0,sys:s>=0?SYS[s]:null,reich:H.top[k],sperrWaren:ws,gesperrt:H.sperr[k],leer:H.leer[k],bande:H.bande?H.bande[k]:0,bandeProm:bandeProm(HD,H,k,3)}}   // B13: Überfälle je Tag auf Karawanen ab hier, Chance einer Fahrt von 3 Tagen

// N15b2b (Master-Editor, Reiter „Handel“): Prüfer für handel.json. gruppen = Warengruppen-IDs des Markts (Bilanzgruppen). Nur für den Editor, nicht im Marktlauf.
function zahlOk(v,a,b){return typeof v==='number'&&isFinite(v)&&v>=a&&v<=b}
function pruefen(HJ,gruppen){var F=[],Hi=[],f=function(z,t){F.push({ziel:z,text:t})},h=function(z,t){Hi.push({ziel:z,text:t})},gs={};(gruppen||[]).forEach(function(g){gs[g]=1});
 var st=HJ.zollStreuung||0;if(!zahlOk(st,0,1))f('zollStreuung','Streuung zwischen 0 und 1');
 SYS.forEach(function(s){var z=HJ.zoll&&HJ.zoll[s];if(!zahlOk(z,0,0.95))f('zoll '+s,'Zollsatz fehlt oder liegt nicht zwischen 0 und 95 %');
  else{if(z*(1+st/2)>=0.95)f('zoll '+s,'mit Streuung über 95 %: Händler verdienen dort nie etwas');else if(z>0.4)h('zoll '+s,'über 40 %: kaum noch Handel ins Reich')}});
 Object.keys(HJ.zoll||{}).forEach(function(s){if(SYS.indexOf(s)<0)f('zoll '+s,'unbekanntes Herrschaftssystem')});
 if(!zahlOk(HJ.binnenzoll||0,0,0.95))f('binnenzoll','zwischen 0 und 95 %');
 var L=HJ.ladung;if(!Array.isArray(L)||L.length!==4||!L.every(function(x){return zahlOk(x,0,1e6)}))f('ladung','vier Mengen (zu Fuß, Karren, Reiter, Karawane), jede ab 0');
 else{if(!(L[1]>0)||!(L[3]>0))f('ladung','Karren und Karawane brauchen Platz, sonst fährt kein Händler etwas');if(L[3]<L[1])h('ladung','Karawane trägt weniger als ein Karren')}
 if(!(HJ.maxWaren>=1&&HJ.maxWaren<=12&&HJ.maxWaren%1===0))f('maxWaren','ganze Zahl von 1 bis 12');
 if(!zahlOk(HJ.spanne||0,0,5))f('spanne','zwischen 0 und 5');if(!zahlOk(HJ.frachtJeTag||0,0,1))f('frachtJeTag','zwischen 0 und 1');
 if(!zahlOk(HJ.restSoll,0,10))f('restSoll','zwischen 0 und 10');if(!zahlOk(HJ.zielSoll,0,10))f('zielSoll','zwischen 0 und 10');
 else if(HJ.zielSoll<=HJ.restSoll)h('zielSoll','nicht über restSoll: Händler tragen Ware hin und her, ohne dass sich etwas ausgleicht');
 var R=HJ.rastTage;if(!Array.isArray(R)||R.length!==2||!R.every(function(x){return x%1===0&&x>=0&&x<=60})||R[0]>R[1])f('rastTage','zwei ganze Tage, von ≤ bis, 0–60');
 var BJ=HJ.banden;if(BJ){if(!zahlOk(BJ.prom,0,1000))f('banden.prom','‰ je Fahrt, 0–1000');if(!zahlOk(BJ.maxProm==null?1000:BJ.maxProm,0,1000))f('banden.maxProm','0–1000');if(!zahlOk(BJ.jeTag||0,0,10))f('banden.jeTag','0–10');
  Object.keys(BJ.system||{}).forEach(function(s){if(SYS.indexOf(s)<0)f('banden.system '+s,'unbekanntes Herrschaftssystem');else if(!zahlOk(BJ.system[s],0,20))f('banden.system '+s,'Faktor 0–20')})}   // B13
 if(!(HJ.sperreProm%1===0&&HJ.sperreProm>=0&&HJ.sperreProm<=1000))f('sperreProm','ganze Zahl von 0 bis 1000 (‰ der Reichspaare)');else if(HJ.sperreProm>300)h('sperreProm','mehr als 30 % der Reichspaare in Fehde');
 if(!(HJ.sperreTage%1===0&&HJ.sperreTage>=1&&HJ.sperreTage<=3650))f('sperreTage','ganze Zahl von 1 bis 3650');
 if(!(HJ.mittelTage>=1&&HJ.mittelTage<=365))f('mittelTage','von 1 bis 365');
 var W=HJ.warenSperren||{};Object.keys(W).forEach(function(s){if(SYS.indexOf(s)<0)f('warenSperren '+s,'unbekanntes Herrschaftssystem');
  (W[s]||[]).forEach(function(g){if(!gs[g])f('warenSperren '+s,'unbekannte Warengruppe '+g)});if((W[s]||[]).length>=(gruppen||[]).length&&(gruppen||[]).length)h('warenSperren '+s,'alle Waren gesperrt: dorthin fährt kein Händler mehr')});
 return{fehler:F,hinweise:Hi}}
// Wie viel teurer muss die Ware am Ziel sein, damit sich die Fahrt lohnt (laden: Preis Ziel × (1 − Zoll) > Preis daheim × (1 + Spanne + Fracht × Tage))
function schwelle(HJ,z,tage){return(1+(HJ.spanne||0)+(HJ.frachtJeTag||0)*tage)/Math.max(0.01,1-z)}
// Zollsatz eines Reichs nach System: kleinster, mittlerer, größter Wert nach der Streuung (zollSatz streut je Reich gleichmäßig)
function zollBereich(HJ,s){var b=(HJ.zoll&&HJ.zoll[s])||0,st=HJ.zollStreuung||0;return[b*(1-st/2),b,b*(1+st/2)]}
// Datei wie gehabt: ein Schlüssel je Zeile, Werte im Stil „[a, b]“ / {"k": v}
function kurz(v){if(Array.isArray(v))return'['+v.map(kurz).join(', ')+']';if(v&&typeof v==='object')return'{'+Object.keys(v).map(function(k){return JSON.stringify(k)+': '+kurz(v[k])}).join(', ')+'}';return JSON.stringify(v)}
function alsText(HJ){var K=Object.keys(HJ);return'{\n'+K.map(function(k){return' '+JSON.stringify(k)+': '+kurz(HJ[k])}).join(',\n')+'\n}\n'}

// N15b2c2: Händlerstand im Spielstand, immer an einer Tagesgrenze (der Marktkern rechnet den angefangenen Tag vorher zu Ende, H.rl leer).
// Gespeichert wird, was sich nicht aus Seed und Erde ergibt: Mittelwerte (ein, aus, zoll, sperr, leer), Ware unterwegs (unter, an, alt), geplante Rückfahrten (rf),
// N15b2c-Meldungen (ew, rfx, anx), rd, ak und die Zähler. Zwischenspeicher (low, top, slot, dauer, satz) entstehen wieder von selbst. pk = {packen, auspacken} aus markt.js.
// Listen je Tag als flaches Feld [Schlüssel, Länge, Werte …]* (Float64: Schlüssel bis 2^45, Mengen und Zoll genau).
var HF=[['ein',0],['aus',0],['unter',0],['zoll',0],['sperr',0],['leer',0]],HK=['an','rf','alt','ew','rfx','anx'];
function flach(Mp){var n=0;Mp.forEach(function(L){n+=2+L.length});var A=new Float64Array(n),i=0;Mp.forEach(function(L,k){A[i++]=k;A[i++]=L.length;for(var j=0;j<L.length;j++)A[i++]=L[j]});return A}
function ausFlach(A){var Mp=new Map(),i=0;while(i<A.length){var k=A[i],l=A[i+1];if(!(l>=0)||i+2+l>A.length)return null;Mp.set(k,Array.prototype.slice.call(A,i+2,i+2+l));i+=2+l}return Mp}
function standSichern(H,pk){var o={n:H.n,G:H.G,rd:H.rd,ak:H.ak,st:H.st};HF.forEach(function(x){o[x[0]]=pk.packen(H[x[0]],x[1])});HK.forEach(function(k){o[k]=pk.packen(flach(H[k]),0)});return o}
// In den frischen Zustand H (HA.neu, gleiche Welt). Prüft zuerst alles, ändert nur bei Erfolg. Rückgabe true/false
function standLaden(H,o,pk){if(!o||o.n!==H.n||o.G!==H.G||!o.st)return false;var T={},i;
 for(i=0;i<HF.length;i++){var f=HF[i][0],A=new H[f].constructor(H[f].length);if(!pk.auspacken(o[f],A))return false;T[f]=A}
 for(i=0;i<HK.length;i++){var P=o[HK[i]];if(!P||!(P.l>=0))return false;var B=new Float64Array(P.l);if(!pk.auspacken(P,B))return false;var Mp=ausFlach(B);if(!Mp)return false;T[HK[i]]=Mp}
 HF.forEach(function(x){H[x[0]].set(T[x[0]])});HK.forEach(function(k){H[k]=T[k]});
 H.rd=o.rd|0;H.ak=o.ak|0;H.rl=null;H.ri=0;for(var s in H.st)if(typeof o.st[s]==='number')H.st[s]=o.st[s];return true}

var API={standSichern:standSichern,standLaden:standLaden,pruefen:pruefen,schwelle:schwelle,zollBereich:zollBereich,alsText:alsText,daten:daten,neu:neu,herr:herr,zollSatz:zollSatz,gesperrt:gesperrt,laden:laden,fahrt:fahrt,ankommen:ankommen,altern:altern,abfahren:abfahren,rueck:rueck,rueckTeil:rueckTeil,tag:tag,info:info,slot:slot,SYS:SYS,ART:ART,
 ladung:ladung,raub:raub,bandeProm:bandeProm,bandeTrifft:bandeTrifft,B13:B13,schluessel:schluessel,LAD_HALTEN:LAD_HALTEN,LS:LS,AN:AN,echt:echt,EL:EL};
root.AT3HANDEL=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof self!=='undefined'?self:this);
