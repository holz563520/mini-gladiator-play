// WAS DIE DATEI TUT: Tiere und Waren reisen zwischen den eigenen Arena-Parks (AT3 Schritt N18c3, Teil A Weltkern; Vorbild parkreise.js N18c2a).
// Befehl parkFracht {von, nach, tiere, hunde, w, start}: ein Frachtzug mit bis zu MAXT Tieren und Hunden zusammen und bis zu MAXW Waren verlässt seinen Park.
// Aus dem ersten Park (Park 0, dort leben Tiere und Waren echt) gehen gefangene Tiere aus der Tierschau (wildfang.js, z.gla.wf.tiere, die Liste wird an Ort und
// Stelle gekürzt, damit die Verknüpfung mit z.tsc.tiere bleibt), Hunde aus dem Zwinger (hundfang.js, z.dwi.zw; Startmeute aus dem Seed über start wie beim
// Hundeverkauf; nicht, solange die Meute auf Hatz ist „pack“, ohne Zwinger „no_kennels“) und Waren aus den fertigen Lagern (waren.js verbrauchen, nur Verfügbares
// p − r; fehlt etwas „missing“, dann geht nichts fort). Die Bilanz von waren.js bleibt wahr: Abgang zählt als verbraucht, Ankunft in Park 0 als erzeugt.
// Andere Parks halten ihre Fracht in z.prk.fr.bei[Park] = {t: Tier-Einträge wie in der Tierschau, h: Hunde-Einträge wie im Zwinger, w: sechs Mengen}.
// Reise wie parkreise.js: erste Meile zum parknächsten Ort, echte Reise durch das Ortsnetz (reisen.js anlegen; Art 3 Karawane mit Tieren, wenn Tiere oder Hunde dabei
// sind, sonst Art 1 Karren; ohne Merkmal, über Platz, Kennung, Epoche verfolgt, im „Traffic“ mit Auskunft über verkehr.js info), letzte Meile; Tempo je Art wie
// reisen.js TEMPO. Ankunft in Park 0: Tiere zurück in die Tierschau (solange Käfige frei), Hunde in den Zwinger (solange unter MAXH, keine doppelte Kennung), Waren
// in die Lager (Rest als Stapel neben das erste Lager wie einkauf.js abladen); was nicht passt, bleibt im Herkunftspark. Unterwegs und in anderen Parks fressen
// Tiere nichts und werden nicht verkauft (Vorschlag). Spielstand z.prk.fr (parks.js stand/ausStand; fehlt in älteren Ständen), Fingerabdruck.
// Kerne: nur Weltkern (Regel 13). Kosten: je Sekunde ein Blick auf höchstens MAXZ Züge, Befehl und Ankunft fest (höchstens 8 Einträge, Lagerliste des ersten Parks);
// nichts hängt von der Zahl der Parks oder der Weltgröße ab (Regel 14). Zahlen sind Vorschläge (Regel 11): MAXZ, MAXT, MAXW. Regel 24: hier wird nichts gekauft.
// Notausschalter ?n18c3=0 (auch ?n18a=0; Befehl tut nichts, Frage meldet aus). Wiederverwendet: Zug, Plan, Folgen und Knotensuche aus parkreise.js (N18c2a, knoten und
// lebt von dort), Reise und Verkehr aus N13 (reisen.js, verkehr.js), Lagerliste und Abladen wie einkauf.js (N12b), Zwinger und Startmeute wie hundfang.js hundVerkauf,
// Tierschau-Liste aus wildfang.js (T3a), Buchungen aus waren.js (erzeugen, verbrauchen, stapelNeu).
(function(root){
'use strict';
var STAND=1, WX=614400, MAX=8, MAXZ=8, MAXT=8, MAXW=400, MAXH=6, MAX_BEI=4096, UMWEG=13, MIN_T=200, M31=2147483647, NW=6;
var TEMPO=[20,15,40,30];      // wie reisen.js TEMPO: 0 zu Fuß, 1 Karren, 2 Reiter, 3 Karawane mit Tieren
var AUS=!!(root.location&&/[?&](n18c3|n18a)=0/.test(root.location.search||''));
function lade(g,f){if(root[g])return root[g];if(typeof module!=='undefined'&&module.exports)return require('./'+f);if(typeof root.importScripts==='function'){try{root.importScripts(f+((root.location&&root.location.search)||''))}catch(e){return null}return root[g]}return null}
function PR(){return lade('AT3PARKREISE','parkreise.js')}
function WF(){return lade('AT3WILDFANG','wildfang.js')}
function WAR(){return root.AT3WAREN||(typeof module!=='undefined'&&module.exports?require('./waren.js'):null)}
function RS(){return root.AT3REISEN||(typeof module!=='undefined'&&module.exports?require('./reisen.js'):null)}      // nur, wenn die Reisen schon laufen
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length>=1&&s.length<=n}
function ab(a,b){var d=Math.abs(a-b);return d>WX/2?WX-d:d}
function weit(x,y,x2,y2){return Math.max(ab(x,x2),Math.abs(y-y2))}
function tempo(art){var S=RS();return S&&S.TEMPO&&S.TEMPO[art]?S.TEMPO[art]:TEMPO[art]}
function meile(d,art){return Math.max(1,Math.ceil(d*UMWEG/tempo(art)))}
function sum(w){var s=0;for(var k=0;k<NW;k++)s+=w[k];return s}
function nul(){return[0,0,0,0,0,0]}
// Einträge wie wildfang.js istT (Tierschau) und hundfang.js zwEintrag (Zwinger)
function istT(t){return !!t&&typeof t==='object'&&txt(t.id,40)&&txt(t.art,12)&&G(t.wa,0,63)&&typeof t.name==='string'&&t.name.length<=40&&G(t.seed,1,4294967295)&&G(t.stufe,0,6)&&t.gefangen===1}
function istH(e){return Array.isArray(e)&&e.length===6&&txt(e[0],24)&&typeof e[1]==='string'&&e[1].length<=40&&G(e[2],1,4294967295)&&G(e[3],0,6)&&G(e[4],0,1e6)&&G(e[5],0,1e6)}
function istW(w){return Array.isArray(w)&&w.length===NW&&w.every(function(v){return G(v,0,M31)})}

// ── Zustand ──
function neu(){return{nr:1,zug:[],bei:{},meld:'',letzt:null}}
function fr(z){var P=z.prk;return P.fr||(P.fr=neu())}
function park(z,i){var P=z.prk;return P&&P.n[i]||null}
function melden(z,m){fr(z).meld=m}
function leer(B){return !B.t.length&&!B.h.length&&!sum(B.w)}
function beiVon(R,i){return R.bei[i]||(R.bei[i]={t:[],h:[],w:nul()})}
function anzahl(R,i){var B=R.bei[i],n=B?B.t.length+B.h.length:0;R.zug.forEach(function(t){if(t.nach===i||t.von===i)n+=t.t.length+t.h.length});return n}
// Lager des ersten Parks (wie einkauf.js lagerListe und freiIn)
function lagerListe(z){var W=WAR(),L=[];if(!W||!z.war||!z.bau)return L;z.war.inv.forEach(function(i){if(i.t===W.T_LAGER&&W.lagerOk(z,i))L.push(i)});L.sort(function(a,b){return a.id-b.id});return L}
function freiIn(z,i){var W=WAR(),s=0,w,k=W.LAGER_KAP*((z.bau.raeume.get(i.id)||{felder:0}).felder);for(w=0;w<NW;w++)s+=i.p[w]+i.e[w];return k>s?k-s:0}
function verfuegbar(z){var r=nul();lagerListe(z).forEach(function(i){for(var w=0;w<NW;w++)r[w]+=Math.max(0,i.p[w]-i.r[w])});return r}
function zwinger(z){return z.dwi&&z.dwi.zw?z.dwi.zw:null}
function dwiAn(z){if(!z.dwi){var DW=root.AT3DWI||(typeof module!=='undefined'&&module.exports?require('./dealwithit.js'):null);z.dwi=DW&&DW.neu?DW.neu():{format:1,o:{},log:[],n:0}}return z.dwi}      // wie hundfang.js
function hundGrund(z){var a=z.gla;if(!a||!a.platz||!a.zg)return 'no_kennels';if(a.hz&&a.hz.zug&&a.hz.zug.length)return 'pack';return ''}
function finde(L,id,f){for(var j=0;j<L.length;j++)if(f(L[j])===id)return j;return -1}
function tId(e){return e.id}
function hId(e){return e[0]}

// ── Befehl ──
function idListe(L,n,m){return Array.isArray(L)&&L.length<=m&&L.every(function(s){return txt(s,n)})&&L.every(function(s,k){return L.indexOf(s)===k})}
var ARTEN={parkFracht:function(w){if(!w||typeof w!=='object'||!G(w.von,0,MAX-1)||!G(w.nach,0,MAX-1)||w.von===w.nach)return false;
 var t=w.tiere==null?[]:w.tiere,h=w.hunde==null?[]:w.hunde;if(!idListe(t,40,MAXT)||!idListe(h,24,MAXT)||t.length+h.length>MAXT)return false;
 if(!Array.isArray(w.w)||w.w.length!==NW||!w.w.every(function(v){return G(v,0,MAXW)}))return false;var s=sum(w.w);if(s>MAXW||(!s&&!t.length&&!h.length))return false;
 return w.start==null||(Array.isArray(w.start)&&w.start.length<=MAXH&&w.start.every(istH))}};
function befehl(z,art,w){if(AUS||art!=='parkFracht'||!z.prk)return;var P=z.prk,R=fr(z),tl=w.tiere||[],hl=w.hunde||[],ws=w.w,i,j,k;
 if(w.von>=P.n.length||w.nach>=P.n.length)return melden(z,'invalid');
 if(R.zug.length>=MAXZ)return melden(z,'busy');
 if(w.nach!==0&&anzahl(R,w.nach)+tl.length+hl.length>MAX_BEI-MAXT*MAXZ)return melden(z,'full');
 var T=[],H=[],a=z.gla,Wt=null,Z=null,L=null;
 if(w.von===0){
  if(tl.length){Wt=a&&a.wf?a.wf.tiere:null;if(!Wt)return melden(z,'nobody');for(i=0;i<tl.length;i++)if(finde(Wt,tl[i],tId)<0)return melden(z,'nobody')}
  if(hl.length){var gr=hundGrund(z);if(gr)return melden(z,gr);Z=zwinger(z)||(w.start||[]).map(function(e){return e.slice()});for(i=0;i<hl.length;i++)if(finde(Z,hl[i],hId)<0)return melden(z,'nobody')}
  if(sum(ws)){var v=verfuegbar(z);for(k=0;k<NW;k++)if(v[k]<ws[k])return melden(z,'missing');L=lagerListe(z)}
  // fort: Tiere an Ort und Stelle aus der Tierschau, Hunde aus dem Zwinger, Waren aus den Lagern (verbraucht)
  for(i=0;i<tl.length;i++){j=finde(Wt,tl[i],tId);T.push(Wt.splice(j,1)[0])}if(tl.length)a.zaehler++;
  if(hl.length){for(i=0;i<hl.length;i++){j=finde(Z,hl[i],hId);H.push(Z.splice(j,1)[0])}dwiAn(z).zw=Z}
  if(L){var Wn=WAR();for(k=0;k<NW;k++){var m=ws[k];for(j=0;j<L.length&&m>0;j++){var n=Math.min(m,L[j].p[k]-L[j].r[k]);if(n>0&&Wn.verbrauchen(z,L[j],k,n))m-=n}}}}
 else{var B=R.bei[w.von];if(!B)return melden(z,'nobody');
  for(i=0;i<tl.length;i++)if(finde(B.t,tl[i],tId)<0)return melden(z,'nobody');
  for(i=0;i<hl.length;i++)if(finde(B.h,hl[i],hId)<0)return melden(z,'nobody');
  for(k=0;k<NW;k++)if(B.w[k]<ws[k])return melden(z,'missing');
  for(i=0;i<tl.length;i++)T.push(B.t.splice(finde(B.t,tl[i],tId),1)[0]);
  for(i=0;i<hl.length;i++)H.push(B.h.splice(finde(B.h,hl[i],hId),1)[0]);
  for(k=0;k<NW;k++)B.w[k]-=ws[k];if(leer(B))delete R.bei[w.von]}
 var t=plan(z,w.von,w.nach,T.length+H.length?3:1);t.nr=R.nr++;t.von=w.von;t.nach=w.nach;t.t=T;t.h=H;t.w=ws.slice();t.ab=z.tick;R.zug.push(t);melden(z,'sent')}
// Weg und Zeit wie parkreise.js plan: erste Meile, Reise im Ortsnetz (oder geschätzt), letzte Meile; Tempo nach Art
function plan(z,von,nach,art){var p=park(z,von),q=park(z,nach),Pr=PR(),a=Pr&&Pr.knoten?Pr.knoten(z,von):null,b=Pr&&Pr.knoten?Pr.knoten(z,nach):null,S=RS(),t={art:art,ri:-1,rk:0,ep:0,m2:0,an:0};
 var schaetz=z.tick+Math.max(MIN_T,meile(weit(p.x,p.y,q.x,q.y),art));
 if(a&&b&&a.k!==b.k&&S&&z.rei&&S.netzWeltkern(z)){var m1=meile(weit(p.x,p.y,a.x,a.y),art);t.m2=meile(weit(b.x,b.y,q.x,q.y),art);
  var ri=S.anlegen(z,a.k,b.k,art,z.tick+m1,0,false,0);if(ri>=0){t.ri=ri;t.rk=z.rei.kenn[ri];t.ep=z.rei.ep;t.an=Math.max(schaetz,z.tick+m1+t.m2+1);return t}}
 t.an=schaetz;return t}
function lebt(z,t){var Pr=PR();return !!Pr&&Pr.lebt(z,t)}
function folgen(z,t){if(t.ri<0)return;if(lebt(z,t)){var g=z.rei;if(((g.info[t.ri]>>2)&3)>=2)t.an=g.an[t.ri]+t.m2;return}t.ri=-1;t.rk=0;t.ep=0}
function schritt(z){var R=z.prk&&z.prk.fr;if(AUS||!R||!R.zug.length||z.tick%20)return;
 for(var i=0;i<R.zug.length;i++){var t=R.zug[i];folgen(z,t);if(t.ri<0&&z.tick>=t.an){R.zug.splice(i,1);i--;ankommen(z,t)}}}
function ankommen(z,t){var R=fr(z),k;
 if(t.nach===0){var a=z.gla,rest={t:[],h:[],w:nul()},Wf=WF();
  // Tiere zurück in die Tierschau (gleiche Liste wie z.tsc.tiere)
  if(t.t.length){if(a&&a.platz&&Wf){var W=a.wf||(a.wf=Wf.neu()),mx=Wf.D().maxGefangen|0;
    t.t.forEach(function(e){if(W.tiere.length<mx&&finde(W.tiere,e.id,tId)<0)W.tiere.push(e);else rest.t.push(e)});
    if(!z.tsc||z.tsc.tiere!==W.tiere)z.tsc={tiere:W.tiere};a.zaehler++}else rest.t=t.t}
  // Hunde in den Zwinger (fehlt der Zwinger oder hat der Stand noch keinen, bleiben sie im Herkunftspark)
  var Z=a&&a.zg?zwinger(z):null;
  t.h.forEach(function(e){if(Z&&Z.length<MAXH&&finde(Z,e[0],hId)<0)Z.push(e);else rest.h.push(e)});
  // Waren in die Lager (erzeugt), Rest als Stapel neben das erste Lager (wie einkauf.js abladen)
  if(sum(t.w)){var Wn=WAR();if(Wn&&z.war&&z.bau){var L=lagerListe(z);for(k=0;k<NW;k++){var m=t.w[k];if(!m)continue;
     for(var j=0;j<L.length&&m>0;j++){var n=Math.min(freiIn(z,L[j]),m);if(n>0){Wn.erzeugen(z,L[j],k,n);m-=n}}
     if(m>0)Wn.stapelNeu(z,L.length?L[0].x:z.war.sx,L.length?L[0].y:z.war.sy,k,m)}}
   else rest.w=t.w.slice()}
  if(!leer(rest)){var B0=beiVon(R,t.von);B0.t.push.apply(B0.t,rest.t);B0.h.push.apply(B0.h,rest.h);for(k=0;k<NW;k++)B0.w[k]=Math.min(M31,B0.w[k]+rest.w[k])}}
 else{var B=beiVon(R,t.nach);B.t.push.apply(B.t,t.t);B.h.push.apply(B.h,t.h);for(k=0;k<NW;k++)B.w[k]=Math.min(M31,B.w[k]+t.w[k])}
 R.letzt={von:t.von,nach:t.nach,t:t.t.length+t.h.length,w:sum(t.w),tick:z.tick};melden(z,'arrived')}

// ── Frage (parks.js kurz) ──
function kT(e){return{id:e.id,name:String(e.name||'?').slice(0,40),art:String(e.art||'')}}
function kH(e){return{id:e[0],name:String(e[1]||'?').slice(0,40)}}
function kurz(z){var R=z.prk&&z.prk.fr;if(AUS)return{aus:true};var a=z.gla,Z=zwinger(z);
 var r={maxt:MAXT,maxw:MAXW,maxz:MAXZ,zug:[],bei:{},meld:R?R.meld:'',letzt:R&&R.letzt||null,
  frei:{t:a&&a.wf?a.wf.tiere.map(kT):[],h:Z?Z.map(kH):null,w:verfuegbar(z),grund:hundGrund(z)}};
 if(!R)return r;R.zug.forEach(function(t){r.zug.push({nr:t.nr,von:t.von,nach:t.nach,ab:t.ab,an:t.an,ri:t.ri,t:t.t.map(kT),h:t.h.map(kH),w:t.w.slice()})});
 for(var k in R.bei){var B=R.bei[k];r.bei[k]={t:B.t.map(kT),h:B.h.map(kH),w:B.w.slice()}}return r}
// Fracht eines Parks (für spätere Schritte)
function bei(z,i){var R=z.prk&&z.prk.fr;return R&&R.bei[i]?R.bei[i]:null}
function pName(p){return !p?'':p.name||(p.id===0?'your first arena':'the arena of '+(p.ort||'nowhere'))}      // wie parkreise.js pName
// verkehr.js info: ist Platz i mit Kennung kenn ein Frachtzug? Dann Auskunft
function verkehr(z,i,kenn){var R=z.prk&&z.prk.fr;if(AUS||!R)return null;for(var k=0;k<R.zug.length;k++){var t=R.zug[k];if(t.ri===i&&t.rk===kenn&&lebt(z,t)){
  var a=park(z,t.von),b=park(z,t.nach);return{von:t.von,nach:t.nach,vonName:pName(a),nachName:pName(b),ankunft:t.an,t:t.t.length+t.h.length,w:sum(t.w)}}}return null}

// ── Fingerabdruck und Spielstand ──
function fB(f,T,H,W){f(T.length);T.forEach(function(e){f(e.seed);f(e.wa);f(e.stufe)});f(H.length);H.forEach(function(e){f(e[2]);f(e[3]);f(e[4]);f(e[5])});W.forEach(f)}
function abdruck(R,f){if(!R)return;f(-1833);f(R.nr);f(R.zug.length);R.zug.forEach(function(t){f(t.nr);f(t.von);f(t.nach);f(t.ab);f(t.an);f(t.ri);f(t.m2);f(t.art);fB(f,t.t,t.h,t.w)});
 Object.keys(R.bei).sort().forEach(function(k){var B=R.bei[k];f(+k);fB(f,B.t,B.h,B.w)})}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function stand(R){if(!R)return undefined;var b={};for(var k in R.bei)b[k]=kopie(R.bei[k]);
 return{format:STAND,nr:R.nr,zug:R.zug.map(function(t){return{nr:t.nr,von:t.von,nach:t.nach,ab:t.ab,an:t.an,ri:t.ri,rk:t.rk,ep:t.ep,m2:t.m2,art:t.art,t:kopie(t.t),h:kopie(t.h),w:t.w.slice()}}),bei:b,letzt:R.letzt?kopie(R.letzt):null}}
// undefined = fehlt (älterer Stand), null = kaputt
function ausStand(d,n){if(d==null)return undefined;if(!d||d.format!==STAND||!G(d.nr,1,M31)||!Array.isArray(d.zug)||d.zug.length>MAXZ||!d.bei||typeof d.bei!=='object')return null;
 var l=d.letzt,R={nr:d.nr,zug:[],bei:{},meld:'',letzt:l&&typeof l==='object'?{von:l.von|0,nach:l.nach|0,t:l.t|0,w:l.w|0,tick:l.tick|0}:null},i;
 for(i=0;i<d.zug.length;i++){var t=d.zug[i];if(!t||!G(t.nr,0,M31)||!G(t.von,0,n-1)||!G(t.nach,0,n-1)||t.von===t.nach||!G(t.ab,0,M31)||!G(t.an,0,M31)||!G(t.ri,-1,M31)||!G(t.rk,-M31,M31)||!G(t.ep,0,M31)||!G(t.m2,0,M31)||
   (t.art!==1&&t.art!==3)||!Array.isArray(t.t)||!Array.isArray(t.h)||t.t.length+t.h.length>MAXT||!t.t.every(istT)||!t.h.every(istH)||!istW(t.w)||sum(t.w)>MAXW||(!t.t.length&&!t.h.length&&!sum(t.w)))return null;
  R.zug.push({nr:t.nr,von:t.von,nach:t.nach,ab:t.ab,an:t.an,ri:t.ri,rk:t.rk,ep:t.ep,m2:t.m2,art:t.art,t:kopie(t.t),h:kopie(t.h),w:t.w.slice()})}
 for(var k in d.bei){var B=d.bei[k];if(!G(+k,1,n-1)||!B||!Array.isArray(B.t)||!Array.isArray(B.h)||B.t.length+B.h.length>MAX_BEI||!B.t.every(istT)||!B.h.every(istH)||!istW(B.w))return null;
  var C={t:kopie(B.t),h:kopie(B.h),w:B.w.slice()};if(!leer(C))R.bei[k]=C}
 return R}

var FR={STAND:STAND,MAXZ:MAXZ,MAXT:MAXT,MAXW:MAXW,UMWEG:UMWEG,ARTEN:ARTEN,befehl:befehl,schritt:schritt,kurz:kurz,bei:bei,verkehr:verkehr,abdruck:abdruck,stand:stand,ausStand:ausStand,meile:meile,
 aus:function(v){if(v!=null)AUS=!!v;return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=FR;else root.AT3PARKFRACHT=FR;
})(typeof self!=='undefined'?self:this);
