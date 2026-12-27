// WAS DIE DATEI TUT: Orte und Felder der Bogenturniere (AT3 Schritt BS3, BOGENTURNIER_FAHRPLAN.md): in welcher Stadt das nächste Treffen ist, was dort die Spezialität ist, welche Marotte die Stadt hat und wer antritt.
//  treffen(w,heim,tag,stufe) → {tag, k, ort, stufe, spez, macke:0–11, weg, ansage, sitz:0|1, gross:[Fremde], offen:[Fremde], bude:1} oder null (ausgeschaltet, keine Stadt). Der gefragte Tag zählt mit.
//  w, heim und tag wie turnierkalender.js: w = {seed, A}, heim = Ortsnummer k oder {k, m} (m = Ticks der ersten Meile), tag = Spieltag. Die Tage 9 und 21 im 30-Tage-Kreis stehen fest (MANAGER_FAHRPLAN.md).
//  stufe 1 Stadt, 2 Provinz, 3 Finale (ohne Angabe 1) · weg = Reisezeit hin in Ticks · ansage = Tag, ab dem das Schild hängt · sitz = 1, wenn Stufe 2 an einem Provinzsitz oder Stufe 3 an einem Reichssitz ist
//  gross = Fremde im großen Feld (Stufe 2 und 3: 7, auf Stufe 1 gibt es keins: leer) · offen = Fremde in Vorrunde und Stadt (11). Originale stehen vorn. Zwei Eigene im selben Feld: der letzte Fremde bleibt daheim.
//  Fremder = {wer:'o:witwe'|'f:3', name, wert, kraft, pfund, waffe, bild:{o:id}|{k, nr}}, Originale tragen dazu plus (geht so als S an AT3BOGEN). Einheimische zeichnen: person(w,k,nr) an stadtfigur.js geben.
//  ORIGINALE: basis = Zielwert auf der Stadtstufe, macke = Kennwort der Macke (Bild und Sprüche: BS4), plus = Regel: Zahl je Wettbewerb, dazu letzte (letzte Runde), pfeil5 (fünfter Pfeil), nochmal (darf so viele schlechte
//   Schüsse wiederholen), schlaf (jeder so vielte Pfeil geht im Schlaf los), nie (tritt bei diesem Wettbewerb nicht an, wird dort Letzter), brot (Chance, nach der Vorrunde aufzugeben), ruhe (wartet lange, nur Bild).
// Alles ist eine Formel aus Seed, Heimatort und Tag, ohne Math.random, nichts wird gespeichert. Steigt die Stufe, wechselt der Ort; festhalten muss ihn BS5, sobald das Schild hängt.
// Ort: drei getrennte Töpfe je Heimatort (Finale, Provinz, Stadt), jeder mindestens zwei Städte, der Reihe nach. So ist nie zweimal nacheinander dieselbe Stadt dran, auch wenn die Stufe dazwischen wechselt. Gibt es zu
//  wenige Städte für drei Töpfe, gilt ein gemeinsamer. Finale: Reichssitze bis WEIT_SITZ Tage, Provinz: Provinzsitze bis WEIT_SITZ Tage; fehlt ein Sitz (oder der zweite zum Abwechseln), die größten Städte in der Nähe.
// Vorschläge (Regel 11): alle Zahlen unten außer TAGE und KREIS. Wiederverwendet: turnierkalender.js umkreis (Suche ab dem Heimatort, derselbe Zwischenstand), orte.js, ortsnamen.js, herrscher.js (Namen).
// Kerne: reine Rechnung ohne Bildschirm. Kosten: je Welt einmal die Sitze, je Heimatort einmal die Töpfe, dann nur noch das Feld; nie eine Schleife über alle Orte (Regel 14). Nicht je Tick fragen.
// Braucht vorher geladen (sonst lädt es selbst nach): orte, ortsnamen, reisen, arenapark, arenastufe, herrscher, turnierkalender. Notausschalter ?bs=0 und ?bs3=0 (kein Treffen), auch ?ap=0 (keine Städte mit Arena).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]bs3?=0(&|$)/.test(root.location.search||''));
var TAG=12000, KREIS=30, TAGE=[9,21], WEIT=2, WEIT_SITZ=3, VORLAUF=3, JE_STADT=24, JE_SITZ=4, MINDEST=2, SALZ=0x3b0c5e, MACKEN=12;
var FELD={gross:7,offen:11}, BAND=[null,[18,42],[34,54],[48,66]];           // Fremde je Feld, Zielwerte je Stufe
var SCHUETZEN=40, NR0=950000;                                              // Schützen je Stadt: 0–23 offenes Feld, 24–39 großes; Figurennummer abseits der Stadtleute und Gladiatoren
var WUCHS=.25, REIF=180;                                                   // Originale rücken in REIF Tagen um ein Viertel der Spanne ihrer Stufe auf, nie darüber
var FOLGE=[2,3,4,3], SUMME=12;                                             // Originale je Treffen, reihum: höchstens 7 von 10 in zwei Treffen, also nie zweimal nacheinander derselbe
var ARTEN=['orchard','village','taxman','drop','rings'];
// Neigung der Klimazonen 0–14 (weltgen.js ZONE): Obstland, Ebene, Berg und Sumpf. Dazu kommen Handel und Hafen (spez)
var ZONE=[null,'village','drop','village','drop','orchard','village','village','orchard','village','village','orchard','drop','drop','drop'];
var ORIGINALE=[
 {id:'almost',name:'Titus Almost',basis:34,plus:{letzte:-6},macke:'thanks-early',kraft:55,pfund:50},
 {id:'witwe',name:'Widow Arsinoe',basis:30,plus:{orchard:8},macke:'three-husbands',kraft:45,pfund:40},
 {id:'ox',name:'Ox Merula',basis:28,plus:{village:12,rings:-6},macke:'breaks-bows',kraft:90,pfund:100},
 {id:'gallus',name:'Gallus the Breezy',basis:27,plus:{ruhe:1},macke:'blames-wind',kraft:50,pfund:50},
 {id:'lucan',name:'Lucan Softhand',basis:22,plus:{nochmal:1},macke:'servant-draws',kraft:35,pfund:60},
 {id:'bartholo',name:'Bartholo Quill',basis:29,plus:{pfeil5:-5},macke:'names-arrows',kraft:48,pfund:45},
 {id:'decimus',name:'Decimus Nine',basis:36,plus:{},macke:'safety-lecture',kraft:62,pfund:60},
 {id:'tacet',name:'Brother Tacet',basis:31,plus:{nie:'orchard'},macke:'twin-pot',kraft:58,pfund:55},
 {id:'evaristo',name:'Master Evaristo',basis:33,plus:{schlaf:10},macke:'asleep',kraft:30,pfund:35},
 {id:'baecker',name:'The Masked Bowman',basis:26,plus:{brot:.35},macke:'bread-ready',kraft:70,pfund:65}];

var MOD={};
function lade(g,f){if(root[g])return root[g];if(typeof module!=='undefined'&&module.exports)return MOD[g]||(MOD[g]=require('./'+f));
 if(typeof root.importScripts==='function'){try{root.importScripts(f+((root.location&&root.location.search)||''))}catch(e){return null}}return root[g]||null}
function OR(){return lade('AT3ORTE','orte.js')}
function ON(){return lade('AT3ORTSNAMEN','ortsnamen.js')}
function HR(){return lade('AT3HERRSCHER','herrscher.js')}
function TK(){return lade('AT3TURNIERKAL','turnierkalender.js')}
function mix(a){a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return(a^a>>>16)>>>0}
function zz(seed,a,b,q){return mix(mix((seed>>>0)^SALZ^Math.imul(a+1,0x9e3779b1))^mix(Math.imul(b+1,0x85ebca77)+Math.imul(q+1,0xc2b2ae3d)))}
function u01(h){return h/4294967296}
function nachLos(L,los){return L.map(function(x,i){return[los(x),i,x]}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1]}).map(function(x){return x[2]})}

// ── Sitze und Straßen je Welt ──
// rang je Ort: 2 = Reichssitz, 1 = Provinzsitz (Stufe unter einem Reich), 0 = sonst · grad = Zahl der Straßen und Seewege
var WZ=new WeakMap();
function welt(A){var W=WZ.get(A.orte);if(W)return W;var n=A.kopf[0],m=A.kopf[1],K=A.kanten,R=new Uint8Array(n),D=new Uint16Array(n),i;
 if(A.hs)for(var T=A.hs.tab,u=0,z=A.hs.zahl[0];u<z;u++){var st=T[u*4+2]&3,o=T[u*4+1];if(o<n&&st<2)R[o]=Math.max(R[o],2-st)}
 for(i=0;i<m;i++){D[K[i*4]]++;D[K[i*4+1]]++}
 W={rang:R,grad:D,seed:-1,k:-1,m:-1,T:null};WZ.set(A.orte,W);return W}

// ── Eigenheit der Stadt: fest aus Seed und Lage ──
function zelle(w,k){return w.A.orte[k]&0xffffff}
function spezialitaet(w,k){var A=w.A,r=OR().roh(w.seed,A,k),g={orchard:1,village:1,taxman:1,drop:1,rings:.6},i,s=0,x;
 r.zonen.forEach(function(e){var a=ZONE[e[0]];if(a)g[a]+=e[1]*(e[0]===5||e[0]===8||e[0]===14?.08:.05)});
 if(r.art>=3)g.drop+=2;                                                    // Hafen
 if(r.g>=6)g.taxman+=5;g.taxman+=Math.max(0,welt(A).grad[k]-2)*1.2;        // Handel: große Städte und Kreuzungen
 for(i=0;i<5;i++)s+=g[ARTEN[i]];x=u01(zz(w.seed,zelle(w,k),0,1))*s;
 for(i=0;i<4;i++){x-=g[ARTEN[i]];if(x<0)break}return ARTEN[i]}
function marotte(w,k){return zz(w.seed,zelle(w,k),0,2)%MACKEN}

// ── Töpfe je Heimatort ──
function groesser(w){var O=OR(),W=new Map();function v(a){var x=W.get(a.k);if(x===undefined)W.set(a.k,x=O.grundEinw(w.seed,zelle(w,a.k),O.groesse(w.seed,w.A,a.k)));return x}return function(a,b){return v(b)-v(a)||a.t-b.t||a.k-b.k}}
function naeher(a,b){return a.t-b.t||a.k-b.k}
// feste Mischung, dabei möglichst nie dieselbe Spezialität zweimal nacheinander und keine Marotte, die gerade erst dran war
function mische(w,heim,L,q){L=nachLos(L.map(function(a){return{k:a.k,t:a.t,spez:spezialitaet(w,a.k),macke:marotte(w,a.k)}}),function(a){return zz(w.seed,heim,a.k,10+q)});var M=[],n,i,j,b,bp,p;
 while(L.length){n=M.length;b=0;bp=99;for(i=0;i<L.length&&bp;i++){p=0;for(j=1;j<=5&&j<=n;j++){if(M[n-j].spez===L[i].spez)p+=j===1?6:j===2?1:0;if(M[n-j].macke===L[i].macke)p+=2}if(p<bp){bp=p;b=i}}M.push(L.splice(b,1)[0])}
 return M}
function toepfe(w,k,m){var W=welt(w.A);if(W.T&&W.seed===w.seed&&W.k===k&&W.m===m)return W.T;
 var weit=WEIT_SITZ,h={k:k,m:m},L=TK().umkreis(w,h,weit),weg=new Set(),T=[null,null,null,null],s;
 // zu wenige Städte in der Nähe: weiter suchen, bis es für drei Töpfe reicht (eine Insel ist schnell abgesucht)
 while(L.length<3*MINDEST&&weit<200){weit*=2;L=TK().umkreis(w,h,weit)}
 L=L.sort(naeher);if(!L.length)return null;
 if(L.length<3*MINDEST){T[1]=T[2]=T[3]=mische(w,k,L,0)}
 else for(s=3;s>=1;s--){var frei=L.filter(function(a){return!weg.has(a.k)}),nah=function(d){return frei.filter(function(a){return a.t<=d*TAG})},P=[],soll=MINDEST;
  if(s>1){P=nah(WEIT_SITZ).filter(function(a){return W.rang[a.k]===s-1}).slice(0,JE_SITZ);
   // kein Sitz oder nur einer: die größten Städte dazu. Provinzsitze bleiben für Stufe 2, solange es andere gibt
   if(P.length<soll){var da=function(a){return!P.some(function(b){return b.k===a.k})},G=nah(s===3?WEIT_SITZ:WEIT).filter(da).sort(groesser(w)),H=s===3?G.filter(function(a){return W.rang[a.k]!==1}):G;
    P=P.concat((H.length>=soll-P.length?H:G).slice(0,soll-P.length))}}
  else P=nah(WEIT).slice(0,JE_STADT);
  if(P.length<soll)frei.forEach(function(a){if(P.length<soll&&!P.some(function(b){return b.k===a.k}))P.push(a)});
  P.forEach(function(a){weg.add(a.k)});T[s]=mische(w,k,P,s)}
 W.seed=w.seed;W.k=k;W.m=m;W.T=T;return T}

// ── Feld ──
function kl(x,a,b){return Math.max(a,Math.min(b,x))}
function original(o,tag,stufe){var B=BAND[stufe],x=(o.basis-BAND[1][0])/(BAND[1][1]-BAND[1][0])+WUCHS*Math.min(1,tag/REIF);
 return{wer:'o:'+o.id,name:o.name,wert:Math.round(B[0]+(B[1]-B[0])*kl(x,0,1)),kraft:o.kraft,pfund:o.pfund,waffe:'bow',bild:{o:o.id},plus:Object.assign({},o.plus)}}
// Einheimischer Schütze nr der Stadt k: dieselbe Person bei jedem Treffen, Felder wie eine Person der Stadt (für stadtfigur.js)
function person(w,k,nr,kultur){var s=w.seed>>>0,r=function(q){return zz(s,zelle(w,k),nr,20+q)};if(kultur==null)kultur=OR().roh(s,w.A,k).kultur;
 return{k:k,nr:NR0+nr,alter:18+r(1)%45,stand:2+r(2)%3,kultur:kl(kultur||1+r(3)%24,1,24),vor:r(4)%8,fam:r(5)%6,zug:r(6)%16,laster:r(7)%12}}
function einheimischer(w,k,nr,stufe,kultur){var p=person(w,k,nr,kultur),r=function(q){return u01(zz(w.seed,zelle(w,k),nr,40+q))},B=BAND[stufe],kraft=Math.round(35+35*r(1)+5*stufe),arm=r(2)<1/6;
 // Bogen nur so schwer, wie die Kraft trägt (Umkehrung von drawNeed in 1.0 data.js: 30–100 Pfund in Fünfern, Armbrust in 25ern)
 var trag=30+70*Math.pow(Math.min(1,kraft/60),.85),pf=arm?125+25*Math.floor(6*r(3)):5*Math.floor((35+(trag-35)*r(3))/5);
 return{wer:'f:'+nr,name:HR().name(p),wert:Math.round(B[0]+(B[1]-B[0])*r(4)),kraft:kraft,pfund:pf,waffe:arm?'crossbow':'bow',bild:{k:k,nr:nr}}}
function gaeste(w,k,n){var q=zz(w.seed,k,0,3)%4,ab=Math.floor(n/4)*SUMME+zz(w.seed,k,0,4)%10,i;for(i=0;i<n%4;i++)ab+=FOLGE[(i+q)%4];
 var R=nachLos(ORIGINALE,function(o){return zz(w.seed,k,ORIGINALE.indexOf(o),5)}),G=[];for(i=0;i<FOLGE[(n+q)%4];i++)G.push(R[(ab+i)%10]);return G}
function felder(w,heim,o,n,tag,stufe){var G=gaeste(w,heim,n),kultur=OR().roh(w.seed,w.A,o.k).kultur,da={},gross=[],offen=[],i;
 if(stufe>1){
  // einer der Originale fängt immer unten an; wer nie auf Äpfel schießt, meidet das große Feld, wenn dort der Apfel dran ist
  var nie=stufe===3?ARTEN.slice(0,4):[o.spez],u=G.length-1;for(i=0;i<G.length;i++)if(G[i].plus.nie&&nie.indexOf(G[i].plus.nie)>=0)u=i;
  offen=G.splice(u,1);gross=G}
 else offen=G;
 function voll(L,st,soll,ab,bis){var F=L.map(function(x){return original(x,tag,st)}),N=[],nr;for(nr=ab;nr<bis;nr++)N.push(nr);
  N=nachLos(N,function(x){return zz(w.seed,zelle(w,o.k),x,100+tag)});
  for(var j=0;j<2&&F.length<soll;j++)for(var i=0;i<N.length&&F.length<soll;i++){if(N[i]<0)continue;var f=einheimischer(w,o.k,N[i],st,kultur);if(!j&&da[f.name])continue;da[f.name]=1;N[i]=-1;F.push(f)}   // gleiche Namen nur, wenn sonst keiner mehr da ist
  return F}
 return{gross:stufe>1?voll(gross,stufe,FELD.gross,24,SCHUETZEN):[],offen:voll(offen,1,FELD.offen,0,24)}}

// ── Kalender ──
// Nummer des nächsten Termins ab tag (0 = Tag 9, 1 = Tag 21, 2 = Tag 39 …) und sein Tag
function terminNr(tag){var t=Math.max(1,Math.floor(tag)),c=Math.floor((t-1)/KREIS),d=t-c*KREIS;return 2*c+(d<=TAGE[0]?0:d<=TAGE[1]?1:2)}
function terminTag(n){return Math.floor(n/2)*KREIS+TAGE[n%2]}
function treffen(w,heim,tag,stufe){var A=w&&w.A,ob=heim&&typeof heim==='object',k=ob?heim.k:heim,m=ob?Math.max(0,heim.m|0):0;
 if(AUS||!A||!A.orte||!A.kopf||!A.kanten||typeof k!=='number'||k!==Math.floor(k)||k<0||k>=A.kopf[0]||typeof tag!=='number'||!isFinite(tag)||!OR()||!HR()||!TK())return null;
 w={seed:w.seed>>>0,A:A};stufe=kl(stufe|0||1,1,3);
 var T=toepfe(w,k,m);if(!T)return null;var n=terminNr(tag),t=terminTag(n),o=T[stufe][n%T[stufe].length],F=felder(w,k,o,n,t,stufe),c=A.orte[o.k];
 return{tag:t,k:o.k,ort:ON()?ON().name(w.seed,c&0xffffff,c>>>24,A.vk):'',stufe:stufe,spez:o.spez,macke:o.macke,weg:o.t,ansage:Math.max(0,t-Math.max(VORLAUF,Math.ceil(o.t/TAG))),sitz:stufe>1&&welt(A).rang[o.k]===stufe-1?1:0,gross:F.gross,offen:F.offen,bude:1}}

var P={AUS:AUS,TAGE:TAGE,KREIS:KREIS,WEIT:WEIT,WEIT_SITZ:WEIT_SITZ,VORLAUF:VORLAUF,MACKEN:MACKEN,FELD:FELD,BAND:BAND,ARTEN:ARTEN,ORIGINALE:ORIGINALE,treffen:treffen,person:person,_welt:welt,_spez:spezialitaet};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3BOGENFELD=P;
})(typeof self!=='undefined'?self:this);
