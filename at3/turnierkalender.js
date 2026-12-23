// WAS DIE DATEI TUT: Turnierkalender je Ludus (AT3 Schritt TR0, TURNIER_FAHRPLAN.md): welches Turnier kommt als nächstes, an welchem Tag, in welcher Arena, auf welcher Stufe und wer tritt an.
//  naechstes(w,heim,tag,stufe,tot) → {art, tag, k, stufe, teilnehmer:[{k,s,nr}], plaetze, weg, ansage, sitz} oder null (keine Arena, ausgeschaltet). Der gefragte Tag zählt mit.
//  w = {seed, A} wie arenapark.js · heim = Ortsnummer k des Heimatorts oder {k, m} (m = Ticks der ersten Meile, wie arenakarte.js _heimat) · tag = Spieltag (Tick / 12000, abgerundet)
//  stufe 1–5 = passt zum besten eigenen Kämpfer oder eine höher (ohne Angabe 1) · tot (wahlweise) = Funktion (k,s) → Tote dieser Schule, wie arenaprogramm.js
//  Ergebnis: art = 'sand' | 'lastman' | 'coffins' | 'funeral' | 'leftovers' · k = Ort der Arena, stufe = echte Stufe dieser Arena · plaetze = Kämpfer im ganzen Feld (sand: der Eigene und fünf Gegner)
//  teilnehmer = nur Fremde, einer (coffins: eine Schule) weniger als Plätze: sand vom schwächsten zum stärksten, coffins je Schule drei hintereinander, sonst gemischt. Zwei Eigene: der Letzte bleibt daheim.
//  weg = Reisezeit hin in Ticks · ansage = Tag, ab dem das Schild hängt · sitz = 1, wenn das große Turnier an einem Reichssitz ist
// Alles ist eine Formel aus Seed, Heimatort und Tag, ohne Math.random, nichts wird gespeichert. Hängt die Stufe vom besten Kämpfer ab, kann sich der Ort bis zur Anmeldung ändern; festhalten muss ihn TR1.
// Ort: alle Arenen der Stufe in WEIT Tagesreisen kommen der Reihe nach dran (feste Mischung je Heimatort), so ist nie zweimal nacheinander dieselbe dran, wenn es zwei gibt. Fehlt die Stufe, gilt die
// nächstniedrigere; gibt es so nah gar keine passende, die nächste Arena höchstens dieser Stufe, egal wie weit (dann hängt das Schild entsprechend früher), zuletzt die nächste überhaupt.
// Großes Turnier: Stufe 5 am Reichssitz bis WEIT_SITZ Tage, sonst größte Arena der Stufe 5 in WEIT Tagen, sonst die nächste der Stufe 5 bis WEIT_GROSS Tage, sonst wie oben.
// Vorschläge (Regel 11): TAKT, WEIT, WEIT_SITZ, WEIT_GROSS, VORLAUF, AUSWAHL. Wiederverwendet: arenapark.js, arenastufe.js, schulen.js (Kader), fremdarena-ui.js (Kämpferwerte), reisen.js (Tempo, Längen).
// Entfernung wie arenakarte.js: Route nach Wegkosten, gezählt wird die Reisezeit zu Fuß; dort steckt die Suche im Bildkern und braucht das Gelände, darum hier eine kleine eigene.
// Kerne: reine Rechnung ohne Bildschirm. Kosten: je Welt einmal das Straßennetz umsortieren, je Heimatort einmal die Umgebung, dann nur Nachbarn; nie eine Schleife über alle Orte (Regel 14). Nicht je Tick fragen.
// Braucht vorher geladen (sonst lädt es selbst nach): orte, reisen, arenapark, arenastufe, herrscher, stadtfigur, fremdarena, fremdarena-ui, schulen. Notausschalter ?tr=0 (kein Turnier), auch ?ap=0.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]tr=0(&|$)/.test(root.location.search||''));
var TAG=12000, TAKT=6, GROSS=30, WEIT=2, WEIT_SITZ=3, WEIT_GROSS=5, VORLAUF=3, VORLAUF_GROSS=5, AUSWAHL=2, SALZ=0x7e41c3;
// plaetze = Kämpfer im Feld, fremd = Fremde, je = so viele stellt eine Schule höchstens, solange genug Schulen da sind
var ARTEN={sand:{plaetze:6,fremd:5,je:1},lastman:{plaetze:8,fremd:7,je:2},coffins:{plaetze:12,fremd:9,je:3},funeral:{plaetze:4,fremd:3,je:1},leftovers:{plaetze:16,fremd:15,je:2}};
var FOLGE=['sand','lastman','coffins',null,'leftovers'];   // Tag 6, 12, 18, 24 (abwechselnd sand und funeral), 30

var MOD={};
function lade(g,f){if(root[g])return root[g];if(typeof module!=='undefined'&&module.exports)return MOD[g]||(MOD[g]=require('./'+f));
 if(typeof root.importScripts==='function'){try{root.importScripts(f+((root.location&&root.location.search)||''))}catch(e){return null}}return root[g]||null}
function RS(){return lade('AT3REISEN','reisen.js')}
function AP(){return lade('AT3ARENAPARK','arenapark.js')}
function AS(){return lade('AT3ARENASTUFE','arenastufe.js')}
function FA(){return lade('AT3FREMDARENA','fremdarena.js')}
function FU(){return FA()&&lade('AT3STADTFIGUR','stadtfigur.js')&&lade('AT3FREMDARENAUI','fremdarena-ui.js')}
function SU(){return FU()&&lade('AT3SCHULE','schulen.js')}
function mix(a){a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return(a^a>>>16)>>>0}
function zz(seed,a,b,q){return mix(mix((seed>>>0)^SALZ^Math.imul(a+1,0x9e3779b1))^mix(Math.imul(b+1,0x85ebca77)+Math.imul(q+1,0xc2b2ae3d)))}
function nachLos(L,los){return L.map(function(x){return[los(x),x]}).sort(function(a,b){return a[0]-b[0]||a[1].k-b[1].k||(a[1].s|0)-(b[1].s|0)||(a[1].nr|0)-(b[1].nr|0)}).map(function(x){return x[1]})}

// ── Straßennetz je Welt, nach Orten sortiert ──
var NZ=new WeakMap();
function netz(A){var N=NZ.get(A.orte);if(N)return N;var n=A.kopf[0],m=A.kopf[1],K=A.kanten,R=RS(),ab=new Int32Array(n+1),zu=new Int32Array(m*2),ko=new Int32Array(m*2),ze=new Int32Array(m*2),i,p;
 for(i=0;i<m;i++){ab[K[i*4]+1]++;ab[K[i*4+1]+1]++}for(i=0;i<n;i++)ab[i+1]+=ab[i];p=ab.slice(0,n);
 for(i=0;i<m;i++){var a=K[i*4],b=K[i*4+1],l=K[i*4+2]*R.LEN,r=K[i*4+3],t=R.TEMPO[0]*(r&8?R.SEE:1),c=((r&3)===1&&!(r&8)?(l*105/100)|0:l)+1,d=Math.max(1,((l*10+t-1)/t)|0);
  zu[p[a]]=b;ko[p[a]]=c;ze[p[a]++]=d;zu[p[b]]=a;ko[p[b]]=c;ze[p[b]++]=d}
 N={ab:ab,zu:zu,ko:ko,ze:ze,heim:null};NZ.set(A.orte,N);return N}
// Suche ab einem Ort, geht nur so weit, wie gefragt wird, und lässt sich fortsetzen. L = gefundene Arenen {k, t, stufe}
function neu(w,k,m){return{w:w,N:netz(w.A),k:k,m:m,g:new Map([[k,0]]),t:new Map([[k,m]]),fe:new Set(),hk:[k],hg:[0],L:[]}}
function rein(S,u,f){var K=S.hk,F=S.hg,i=K.length,q;K.push(u);F.push(f);while(i>0){q=(i-1)>>1;if(F[q]<=f)break;K[i]=K[q];F[i]=F[q];i=q}K[i]=u;F[i]=f}
function raus(S){var K=S.hk,F=S.hg,u=K[0],lk=K.pop(),lf=F.pop(),n=K.length,i=0,c;if(n){while((c=2*i+1)<n){if(c+1<n&&F[c+1]<F[c])c++;if(F[c]>=lf)break;K[i]=K[c];F[i]=F[c];i=c}K[i]=lk;F[i]=lf}return u}
function schritt(S){while(S.hk.length){var u=raus(S);if(S.fe.has(u))continue;S.fe.add(u);var N=S.N,g=S.g.get(u),t=S.t.get(u);
  for(var j=N.ab[u];j<N.ab[u+1];j++){var v=N.zu[j];if(S.fe.has(v))continue;var c=g+N.ko[j],alt=S.g.get(v);if(alt===undefined||c<alt){S.g.set(v,c);S.t.set(v,t+N.ze[j]);rein(S,v,c)}}
  if(AP().hat(S.w,u)){S.L.push({k:u,t:t,stufe:AS().von(S.w,u)});return true}}return false}
// so weit suchen, dass keine Arena unter t Ticks mehr fehlt (gesucht wird nach Kosten, Schiffe sind schneller)
function bis(S,t){var R=RS(),q=10/(R.TEMPO[0]*R.SEE*1.06);while(S.hk.length&&S.m+S.hg[0]*q-64<=t&&schritt(S));}
function inTagen(S,d){bis(S,d*TAG);return S.L.filter(function(a){return a.t<=d*TAG})}
// schnellste Arena, die passt, egal wie weit; null = nirgends
function naechste(S,passt){var i=0,b=null;for(;;){while(i<S.L.length){var a=S.L[i++];if(passt(a)&&(!b||a.t<b.t||(a.t===b.t&&a.k<b.k)))b=a}
  if(b){var n=S.L.length;bis(S,b.t);if(S.L.length===n)return b}else if(!schritt(S))return null}}

// ── Austragungsort ──
// n-tes Turnier dieser Art: reihum durch die fest gemischten Arenen
function reihum(S,L,n){return nachLos(L,function(a){return zz(S.w.seed,S.k,a.k,1)})[n%L.length]}
function gewoehnlich(S,stufe,n){var L=inTagen(S,WEIT);for(var s=stufe;s>=1;s--){var P=L.filter(function(a){return a.stufe===s});if(P.length)return reihum(S,P,n)}
 return naechste(S,function(a){return a.stufe<=stufe})||naechste(S,function(){return true})}
function gross(S,n){var fuenf=function(a){return a.stufe===5},L=inTagen(S,WEIT_SITZ).filter(fuenf),x;
 var R=L.filter(function(a){var b=AP().von(S.w,a.k).besitzer;return b&&b.art==='reich'});if(R.length){x=reihum(S,R,n);return{k:x.k,t:x.t,stufe:5,sitz:1}}
 L=L.filter(function(a){return a.t<=WEIT*TAG});
 if(L.length){var g=L.map(function(a){return AP().von(S.w,a.k).klasse}),m=Math.max.apply(null,g);return reihum(S,L.filter(function(a,i){return g[i]===m}),n)}
 L=inTagen(S,WEIT_GROSS).filter(fuenf);if(L.length)return naechste(S,fuenf);
 return gewoehnlich(S,5,n)}

// ── Teilnehmer: Schulen aus der Arenastadt und ihrer Umgebung ──
function lebende(w,x,tag,tot){var L=tot&&tot(x.k,x.s)||[],T=[];for(var i=0;i<L.length;i++){if(typeof L[i]==='number')T.push(L[i]);else if(L[i][1]<tag)T.push(L[i][0])}return SU().kader(w,x.k,x.s,T)}
// Güte wie arenaprogramm.js: Werte über dem Grundwert der Ortsgröße, weil alle auf der Stufe der Arena kämpfen
function guete(w,f){var U=FU(),c=lade('AT3ORTE','orte.js').groesse(w.seed>>>0,w.A,f.k),g=Math.max(5,c),st=U.kaempfer(f.k,'',g,f.s*SU().BLOCK+f.nr,w.seed>>>0).g.stats,x=-U.WERTE.length*(40+8*(g-5));
 U.WERTE.forEach(function(n){x+=st[n]});return x}
function feld(w,art,k,tag,tot){var A=ARTEN[art],soll=Math.ceil(A.fremd/A.je),S=neu(w,k,0),C=[],i=0,F=[],r,x;if(!SU())return F;
 while(C.length<soll*AUSWAHL){if(i>=S.L.length&&!schritt(S))break;x=S.L[i++];for(var s=0,z=SU().zahl(w,x.k);s<z;s++)C.push({k:x.k,s:s})}
 // die Hausschule ist immer dabei, die übrigen entscheidet das Los
 C=nachLos(C,function(c){return c.k===k&&c.s===0?-1:zz(w.seed,c.k*4+c.s,tag,2)});if(C.length>soll)C=C.slice(0,soll);
 C.forEach(function(c){c.L=nachLos(lebende(w,c,tag,tot).map(function(nr){return{k:c.k,s:c.s,nr:nr}}),function(f){return zz(w.seed,f.k*4+f.s,f.nr,3+tag)})});
 if(art==='coffins')C.forEach(function(c){F=F.concat(c.L.slice(0,A.je))});
 else{for(r=0;r<6&&F.length<A.fremd;r++)for(i=0;i<C.length&&F.length<A.fremd;i++)if(C[i].L[r])F.push(C[i].L[r]);
  F=art==='sand'?nachLos(F,function(f){return guete(w,f)}):nachLos(F,function(f){return zz(w.seed,f.k*4+f.s,f.nr,tag+7)})}
 return F}

// ── Kalender ──
// Art am n-ten Termin (n = 1 ist Tag 6)
function artVon(n){var i=(n-1)%FOLGE.length;return FOLGE[i]||(Math.floor((n-1)/FOLGE.length)%2?'funeral':'sand')}
function naechstes(w,heim,tag,stufe,tot){var A=w&&w.A,k=heim&&typeof heim==='object'?heim.k:heim,m=heim&&typeof heim==='object'?Math.max(0,heim.m|0):0;
 if(AUS||!A||!A.orte||!A.kopf||!A.kanten||typeof k!=='number'||k!==Math.floor(k)||k<0||k>=A.kopf[0]||!isFinite(tag)||!AP()||!AS()||!RS())return null;
 stufe=Math.max(1,Math.min(5,stufe|0||1));
 var n=Math.max(1,Math.ceil(Math.floor(tag)/TAKT)),art=artVon(n),t=n*TAKT,big=t%GROSS===0,N=netz(A),S=N.heim;
 if(!S||S.k!==k||S.m!==m||S.w.seed!==w.seed>>>0)S=N.heim=neu({seed:w.seed>>>0,A:A},k,m);
 var o=big?gross(S,t/GROSS-1):gewoehnlich(S,stufe,n-1-Math.floor(n/FOLGE.length));if(!o)return null;
 return{art:art,tag:t,k:o.k,stufe:o.stufe,teilnehmer:feld(S.w,art,o.k,t,tot),plaetze:ARTEN[art].plaetze,weg:o.t,ansage:Math.max(0,t-Math.max(big?VORLAUF_GROSS:VORLAUF,Math.ceil(o.t/TAG))),sitz:o.sitz||0}}

// AP12 (herausforderung.js): alle Arenen in so vielen Tagesreisen um den Heimatort, [{k, t (Ticks hin), stufe}]; heim = {k, m} wie bei naechstes
function umkreis(w,heim,tage){var N=netz(w.A),S=N.heim;if(!S||S.k!==heim.k||S.m!==heim.m||S.w.seed!==w.seed>>>0)S=N.heim=neu({seed:w.seed>>>0,A:w.A},heim.k,heim.m);return inTagen(S,tage).map(function(a){return{k:a.k,t:a.t,stufe:a.stufe}})}

var P={umkreis:umkreis,AUS:AUS,TAKT:TAKT,GROSS:GROSS,WEIT:WEIT,WEIT_SITZ:WEIT_SITZ,WEIT_GROSS:WEIT_GROSS,VORLAUF:VORLAUF,VORLAUF_GROSS:VORLAUF_GROSS,ARTEN:ARTEN,naechstes:naechstes,_guete:guete};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3TURNIERKAL=P;
})(typeof self!=='undefined'?self:this);
