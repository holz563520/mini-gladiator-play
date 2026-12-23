// WAS DIE DATEI TUT: Suchtrupp mit Ochsenkarren für Septimus Rabies, nur Rechnung (AT3 Schritt TF3a, TIERFANG_FAHRPLAN.md). Bis zu 10 Leute samt Lockvogel ziehen los,
// suchen eine Tierklasse in der Wildnis, melden einen Fund, warten auf die Entscheidung und kommen mit oder ohne Tier heim. Ein Trupp zugleich. Spielstand z.gla.su (optional).
// Befehle (kern.js): suchLos {q, klasse, von, bis, gebiet:[cx, cy]|null, ids, bait, ochse} · suchWahl {q, wahl:'angriff'|'weiter'|'heim'} · suchErgebnis {q, ausgang, tiere:[{id, ausgang, hp}],
//   einheiten, wk} · suchZurueck {q}. ids mit Lockvogel, von/bis dürfen fehlen (1–5), gebiet null = der Trupp wählt selbst (Normalfall).
// Stand st: 1 Hinweg · 2 sucht · 3 Fund, wartet · 4 kämpft · 5 Heimweg. Fragen über gladiatoren.js daten(): {suche:1} (mit stueck:1 auch das Kartenstück des Fundorts), {gebiete:{klasse, von, bis}}.
// Suche: Gebiet = 11 × 11 Kartenstücke, in Ringen von innen nach außen, ein Stück je 300 Ticks (40 je Tag). Findet der Trupp in 3 Tagen nichts, zieht er ins nächste Gebiet, höchstens drei.
//   Gefunden wird nur, was es gibt: lebende Tiere aus tiere.js mit Kennung, gefiltert über wildnis.js (TF0; fehlt es, zählen alle). Bestandsschonung wie beim Wildfang (Schalter a.wf.schon):
//   keine Leittiere, keine Bestände unter 3 (gezählt über die abgesuchten Stücke), Einzelgänger ausgenommen. Totenköpfe je Tier wie beastmaster.js schaedel, Rinder einen höher angezeigt (TF13, ?tf13=0).
// Ein Fund wartet einen Tag. Hat inzwischen eine Falle das Tier, sucht der Trupp weiter. Ergebnis genau einmal (kampfanschluss.js zurueckschreiben, Buch). Nach dem Kampf geht es heim.
// Unterbringung und eigenes Rind macht heimbringen.js (AT3HEIM, TF3b); fehlt es, kommt das Tier über wildfang.js in den Käfig oder Rabies kauft es, und es fährt nur der Ochse von Rabies.
// Kerne: nur Weltkern (Regel 13). Kosten (Regel 14): alle 20 Ticks ein Blick, höchstens ein neues Kartenstück je 300 Ticks, vorher neun billige Biomproben statt des ganzen Stücks;
//   Gebietsvorschläge nur auf Nachfrage und beim Aufbruch, fester Umkreis. Geladen erst mit der ersten Frage oder dem ersten Befehl. Kein Zufall außer fest aus Seed und Kartenstück.
// Wiederverwendet (Regel 17): Aufbau, Zurückschreiben und Halle aus fremdarena.js und angriffzug.js, Tiere aus tiere.js, Käfig und Preis aus wildfang.js, Totenköpfe aus beastmaster.js,
//   Biomprobe wie fernbild.js (weltgen.js zonenV, punkt, klasse). Notausschalter ?tf=0, ?tf3=0, ?tf3a=0: niemand zieht mehr los, wer unterwegs ist, kommt heim.
(function(root){
'use strict';
function SMH(z,id){var S=z.smi&&(root.AT3SCHMIED||(typeof module!=='undefined'&&module.exports?require('./schmied.js'):null));return !!S&&S.hilft(z,id)}      // WS9b: wer Grom in der Schmiede hilft, ist nicht frei
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',GEH={};
var AUS=/[?&]tf(3a?)?=0(?![0-9])/.test(Q),RIND=/[?&]tf(13)?=0(?![0-9])/.test(Q)?0:1;      // RIND (TF13): so viele ☠ höher stehen Rinder da, nur Anzeige und Wunsch am Brett; Kraft und Verteilung hängen an der Gefahr der Art
function mod(g,f){if(root[g])return root[g];if(NODE)return require('./'+f);if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function PERS(){return mod('AT3PERS','personen.js')}
function BAU(){return mod('AT3BAU','bau.js')}
function KA(){return mod('AT3Kampf','kampfanschluss.js')}
function TI(){return mod('AT3TIERE','tiere.js')}
function WF(){return mod('AT3WILDFANG','wildfang.js')}
function BMS(){return mod('AT3BEAST','beastmaster.js')}
function GLA(){return mod('AT3GLAD','gladiatoren.js')}
function TOB(){return mod('AT3TOTENBUCH','totenbuch.js')}
function WAF(){return mod('AT3WAFFEN','waffen.js')}
function WG(){return mod('AT3WG','weltgen.js')}
function WILD(){return root.AT3WILDNIS||null}      // TF0, lädt der Weltkern selbst
function HEIM(){if(root.AT3HEIM)return root.AT3HEIM;if(NODE&&!require('fs').existsSync(__dirname+'/heimbringen.js'))return null;return mod('AT3HEIM','heimbringen.js')}      // TF3b
var STAND=1,TAG=12000,ST=64,SX=9600,SY=4800,WX=614400,FF=4096,A_ARENA=11,A_FORT=14,M31=2147483647,IDMAX=2e12,BUCH=32,MAX_GEF=60,MAX_LOG=8,MAX_NEIN=64;
var KLASSEN=['wildhund','wolf','baer','rind','katze'],AUSGANG=['fang','tot','flucht','niederlage','totmann','zeit'];
var HIN=1,SUCHT=2,FUND=3,KAMPF=4,RUECK=5;
var DAT=null;
function lade(){if(NODE)return require('./daten/suchtrupp.json');var x=new XMLHttpRequest();x.open('GET','daten/suchtrupp.json'+Q,false);x.send();return JSON.parse(x.responseText)}
function D(){return DAT||(DAT=lade())}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length<=n}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function um(x){return((x%WX)+WX)%WX}
function dxW(a,b){var d=b-a;return d>WX/2?d-WX:d<-WX/2?d+WX:d}
function weit(x,y,u,v){return Math.max(Math.abs(dxW(x,u)),Math.abs(v-y))}
function tagVon(z){return Math.floor(z.tick/TAG)}
function seedVon(z){return z.wg.seed>>>0}
function mitte(c){return[c[0]*ST+32,c[1]*ST+32]}
function istG(g){return !!g&&typeof g==='object'&&!Array.isArray(g)&&typeof g.name==='string'&&!!g.stats&&typeof g.stats==='object'}

// ── Tierklasse einer Art (Eintrag aus tiere.js) ──
function klasse(s){var q=s&&s.quelle||{};if(!s)return'wild';if(s.mensch)return'streuner';if(q.datei==='baer.js')return'baer';if(q.datei==='stier.js')return'rind';if(q.datei==='katze.js')return'katze';
 if(q.datei==='hund.js')return/wolf/.test(q.rasse||s.id)?'wolf':'wildhund';return'wild'}
function arten(kl){return TI().D().arten.filter(function(s){return s.dichte>0&&klasse(s)===kl})}
function einzeln(s){return klasse(s)==='baer'||s.herde[1]<=D().einzel}
function zeigt(s,n){return klasse(s)==='rind'?Math.min(5,n+RIND):n}      // ☠, wie der Spieler sie sieht
function spanne(s){var g=s.gefahr|0;return[zeigt(s,Math.max(1,g)),zeigt(s,Math.max(1,Math.min(5,g+2)))]}      // wie beastmaster.js schaedel: Gefahr plus 0–2

// ── Gelände: Biomprobe an einem Punkt ohne das ganze Kartenstück (gleiche Regel wie weltgen.js, ohne Fransen, Ufer, Flüsse) ──
var PP=new Int32Array(16),VV=new Int32Array(16);
function biom(G,seed,A,x,y){x=um(x);var i=Math.min(G.GH-1,Math.max(0,Math.floor(y/G.ZF)))*G.GW+Math.floor(x/G.ZF);if(G.N2B&&A.zon)G.zonenV(A,seed,x,y,VV);else G.neigung(A.tmp[i],A.feu[i],A.E[i],VV);G.punkt(seed,x,y,PP,0);return G.klasse(PP,0,VV,0,0,0)}
function voll(A){return !!(A&&A.E&&A.bio&&A.tmp&&A.feu)}
function zelle(G,cx,cy){return{x:cx>>4,y:cy>>4,i:(cy>>4)*G.GW+(cx>>4)}}
// Kann in diesem Kartenstück etwas mit diesen Biomen leben? Im Zweifel ja (Strand, Flusssumpf und Eis sieht die Probe nicht)
function kann(z,cx,cy,mask){var G=WG(),A=z.wg.ans;if(!G||!voll(A))return true;var c=zelle(G,cx,cy),meer=0,land=0;
 for(var v=-1;v<=1;v++)for(var u=-1;u<=1;u++){var Y=c.y+v;if(Y<0||Y>=G.GH)continue;if(A.E[Y*G.GW+G.um(c.x+u)]<0)meer++;else land++}
 if(!land)return false;if(meer&&mask&4)return true;if(mask&64&&A.flu[c.i])return true;if(mask&512&&(A.bio[c.i]===9||A.bio[c.i]===12))return true;
 for(var k=0;k<9;k++)if(mask&(1<<biom(G,seedVon(z),A,cx*ST+10+(k%3)*22,cy*ST+10+Math.floor(k/3)*22)))return true;return false}
// Fährt der Karren da hin? Kein Meer von mehr als D.meer Erdzellen am Stück
function trocken(z,x,y,u,v){var G=WG(),A=z.wg&&z.wg.ans;if(!G||!A||!A.E)return true;var dx=dxW(x,u),dy=v-y,n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/512)),nass=0;
 for(var i=0;i<=n;i++){var X=um(x+Math.trunc(dx*i/n)),Y=Math.min(G.GH-1,Math.max(0,Math.floor((y+dy*i/n)/G.ZF)));if(A.E[Y*G.GW+Math.floor(X/G.ZF)]<0){if(++nass>D().meer*2)return false}else nass=0}return true}
function maske(kl){var m=0;arten(kl).forEach(function(s){m|=s.mask});return m}
function kannGebiet(z,geb,kl,von,bis){var m=0;arten(kl).forEach(function(s){var p=spanne(s);if(p[0]<=bis&&p[1]>=von)m|=s.mask});if(!m)return false;
 for(var i=0;i<ringe();i+=5){var c=stueckNr(geb,i);if(c&&kann(z,c[0],c[1],m))return true}return false}

// ── Gebietsvorschläge: bis zu sechs, bestes zuerst (viel zu erwarten, kurzer Weg, verschiedenes Gelände) ──
function lebtAnteil(s,ab){var W=WILD(),n=0;if(!W||!W.lebtHier||ab==null)return 1;for(var w=50;w<1000;w+=100)if(W.lebtHier(s,ab,w))n++;return n/10}
function gebiete(z,o){var a=z&&z.gla,w=z&&z.wg,G=WG();if(AUS||!a||!a.platz||!w||!G||!voll(w.ans)||!o||KLASSEN.indexOf(o.klasse)<0)return[];
 var A=w.ans,seed=seedVon(z),d=D(),von=o.von==null?1:o.von,bis=o.bis==null?5:o.bis,H=start(z),hx=Math.floor(H[0]/G.ZF),hy=Math.floor(H[1]/G.ZF),W=WILD(),
  S=arten(o.klasse).filter(function(s){var p=spanne(s);return p[0]<=bis&&p[1]>=von}),mask=0,L=[],weitF=d.weit*d.tempo/10;S.forEach(function(s){mask|=s.mask});if(!S.length)return[];
 for(var r=0;r<d.umkreis.length&&!L.length;r++){var R=d.umkreis[r];
  for(var v=-R;v<=R;v++)for(var u=-R;u<=R;u++){var zy=hy+v,zx=G.um(hx+u),i=zy*G.GW+zx;if(zy<1||zy>=G.GH-1||A.E[i]<0)continue;
   var geb=[zx*16+8,zy*16+8],m=mitte(geb),dist=weit(H[0],H[1],m[0],m[1]);if(dist>weitF)continue;var ZB={},e=0,X=[],k;
   for(k=0;k<9;k++){var b=biom(G,seed,A,m[0]+(k%3-1)*240,m[1]+(Math.floor(k/3)-1)*240);ZB[b]=(ZB[b]|0)+1}
   if(mask&4&&(A.E[zy*G.GW+G.um(zx+1)]<0||A.E[zy*G.GW+G.um(zx-1)]<0||A.E[i+G.GW]<0||A.E[i-G.GW]<0))ZB[2]=.3;      // Strand sieht die Probe nicht: schmaler Streifen
   var ab=W&&W.abstand?W.abstand(seed,A,geb[0],geb[1]):null,haupt=-1,he=0;
   S.forEach(function(s){var n=0;s.biome.forEach(function(q){if(ZB[q])n+=ZB[q]});if(!n)return;var g=s.dichte/1000*n/9*ringe()*lebtAnteil(s,ab);if(g<=0)return;e+=g;X.push([s,g]);s.biome.forEach(function(q){if((ZB[q]||0)*g>he){he=ZB[q]*g;haupt=q}})});
   if(e<d.erwartet)continue;L.push({geb:geb,m:m,e:e,biom:haupt,X:X,t:ticks(dist,d.tempo)})}}
 L.forEach(function(g){g.wert=Math.min(1,g.e/d.satt)/(g.t/TAG+.4)});L.sort(function(p,q){return q.wert-p.wert||p.geb[1]-q.geb[1]||p.geb[0]-q.geb[0]});
 var R2=[],da={};function nimm(neu){for(var j=0;j<L.length&&R2.length<d.vorschlaege;j++){var g=L[j];if(g.weg||neu&&da[g.biom]||R2.some(function(q){return weit(q.m[0],q.m[1],g.m[0],g.m[1])<2*G.ZF}))continue;
   if(!trocken(z,H[0],H[1],g.m[0],g.m[1])){g.weg=1;continue}g.weg=1;da[g.biom]=1;R2.push(g)}}
 nimm(true);nimm(false);R2.sort(function(p,q){return q.wert-p.wert||p.geb[1]-q.geb[1]||p.geb[0]-q.geb[0]});
 return R2.map(function(g){var p=[5,1];g.X.sort(function(x,y){return y[1]-x[1]||x[0].nr-y[0].nr});g.X.forEach(function(x){var q=spanne(x[0]);p[0]=Math.min(p[0],q[0]);p[1]=Math.max(p[1],q[1])});
  return{cx:g.geb[0],cy:g.geb[1],tage:Math.round(g.t/TAG*10)/10||.1,biom:g.biom,arten:g.X.map(function(x){return{art:x[0].nr,name:x[0].name,gefahr:x[0].gefahr}}),spanne:p}})}

// ── Weg und Lage ──
function start(z){var L=GLA()&&GLA().ludTor&&GLA().ludTor(z);return L||[z.gla.sx,z.gla.sy]}
function fahrt(d,tempo){return Math.max(1,Math.ceil(d*10/tempo))}
function ticks(d,tempo){return Math.max(D().mindestens,fahrt(d,tempo))}      // Aufbruch: mindestens D.mindestens
function lage(t,tk){var T=Math.max(1,t.an-t.ab),e=Math.max(0,Math.min(T,tk-t.ab));return[um(t.x0+Math.trunc(dxW(t.x0,t.zx)*e/T)),t.y0+Math.trunc((t.zy-t.y0)*e/T)]}
function gehe(z,t,x,y,dauer){var L=lage(t,z.tick);t.x0=L[0];t.y0=L[1];t.zx=um(x);t.zy=y;t.ab=z.tick;t.an=z.tick+Math.max(1,dauer)}
function ringe(){var n=2*D().radius+1;return n*n}
// Kartenstück Nummer i eines Gebiets: in Ringen von innen nach außen, jeder Ring einmal ringsherum. null am Pol
function stueckNr(geb,i){var x=0,y=0;if(i>0){var r=Math.ceil((Math.sqrt(i+1)-1)/2),k=i-(2*r-1)*(2*r-1),s=Math.floor(k/(2*r)),q=k%(2*r);
  if(s===0){x=-r+q;y=-r}else if(s===1){x=r;y=-r+q}else if(s===2){x=r-q;y=r}else{x=-r;y=r-q}}
 var Y=geb[1]+y;return Y<0||Y>=SY?null:[(geb[0]+x+SX)%SX,Y]}

// ── Kartenstücke und Tiere ──
var C={sig:'',m:new Map()};
function stueck(z,cx,cy){var w=z.wg,k=cx*8192+cy,p=w.stuecke&&w.stuecke.get(k),s=w.seed+':'+w.gen;if(p)return p;if(C.sig!==s){C.sig=s;C.m.clear()}if(C.m.has(k))return C.m.get(k);
 if(!voll(w.ans)||!WG())return null;try{p=WG().stueck(seedVon(z),w.ans,cx,cy)}catch(e){return null}if(C.m.size>=2)C.m.delete(C.m.keys().next().value);C.m.set(k,p);return p}
function gruppen(z,cx,cy,p){var L=TI().lebend(z,seedVon(z),cx,cy,p),W=WILD();return W&&W.filter?W.filter(L,seedVon(z),z.wg.ans,cx,cy):L}
function fort(z,id){var e=TI().aenderung(z,id);return !!e&&e[2]!==3}
// Ein Kartenstück absuchen: Fund oder null; zählt Bestand und Gründe in t.sah
function absuchen(z,t,c,p){var T=TI(),A=T.D().arten,G=gruppen(z,c[0],c[1],p).filter(function(g){return klasse(A[g.a])===t.klasse}),sc=!z.gla.wf||z.gla.wf.schon!==0,neu=t.gp!==t.pi,B=[];
 if(neu){t.gp=t.pi;G.forEach(function(g){t.sah[0]+=g.t.length;t.gz[g.a]=(t.gz[g.a]|0)+g.t.length})}
 G.forEach(function(g){var s=A[g.a],allein=einzeln(s),K=[],falsch=0,ges=0;
  g.t.forEach(function(m){var id=T.kennung(c[0],c[1],g.g,m.m,g.a);if(t.nein.indexOf(id)>=0)return;var sk=BMS()?BMS().schaedel(s,m):[Math.max(1,Math.min(5,s.gefahr|0)),0],n=zeigt(s,sk[0]);
   if(n<t.von||n>t.bis){falsch++;return}if(sc&&!allein&&(t.gz[g.a]<D().schon||s.leit&&m.m===0)){ges++;return}
   var e={id:id,art:g.a,skulls:n,stufe:sk[1],w:m.w.slice(),x:m.x,y:m.y,weib:m.weib?1:0,alter:m.alter|0};if(m.rasse)e.rasse=m.rasse;K.push(e)});
  if(neu){t.sah[1]+=falsch;t.sah[2]+=ges}if(K.length)B.push(K)});
 if(!B.length)return null;var h=mix(seedVon(z)^Math.imul(c[0]+1,0x9e3779b1)^Math.imul(c[1]+1,0x85ebca6b)^t.nein.length),K=B[h%B.length],n=t.klasse==='wolf'||t.klasse==='wildhund'?1+(h>>>8)%Math.min(D().rudel,K.length):1,s0=(h>>>16)%K.length,L=[];
 for(var i=0;i<n;i++)L.push(K[(s0+i)%K.length]);return L}
function fundVon(L){var b=L[0];L.forEach(function(e){if(e.skulls>b.skulls)b=e});return{t:L,x:b.x,y:b.y,art:b.art,skulls:b.skulls}}

// ── Zustand ──
function neu(){return{n:0,t:null,buch:{erledigt:{}},letzt:null,log:[],meld:null}}
function melde(z,m){var S=z.gla.su||(z.gla.su=neu());m.tick=z.tick;S.meld=m;z.gla.zaehler++}
function notiz(z,m){var S=z.gla.su;m.tag=tagVon(z);S.log.push(m);while(S.log.length>MAX_LOG)S.log.shift();S.n++;z.gla.zaehler++}
function trupp(z){var S=z&&z.gla&&z.gla.su;return S&&S.t||null}
function weg(z,id){var t=trupp(z);return !!t&&t.ids.indexOf(+id)>=0}
function frei(z,id){var a=z.gla,r=a.per[id],c=z.per&&PERS().finde(z.per,id),T=a.ar&&a.ar.termin;if(SMH(z,id)||!r||!c||!r.g||r.g.dead||r.zustand&&r.zustand.tot||r.ruht)return false;
 if(c.auf===A_FORT||c.auf===A_ARENA||T&&T.ids.indexOf(id)>=0)return false;return !(GLA()&&GLA().unterwegs&&GLA().unterwegs(z,id))}
// Alle Stellen des Spiels fragen angriffzug.js weg(), ob jemand fort ist (Hundefang, Beastmaster, Waffen, Krankenhaus …): der Suchtrupp hängt sich dort ein
function haken(){var A=root.AT3ANGRIFFZUG||(NODE?require('./angriffzug.js'):null);if(!A||A._su)return;var alt=A.weg;A._su=1;A.weg=function(z,id){return weg(z,id)||alt(z,id)}}
// Befehle, die selbst nicht nachsehen (Arena, Angriff): ja = hier abgelehnt
function sperrt(z,art,w){if(!trupp(z)||art!=='arenaTermin'&&art!=='angriff'||!w.ids.some(function(id){return weg(z,id)}))return false;var a=z.gla,m={tick:z.tick,ok:0,grund:'nobody'};
 if(art==='angriff'){m.ang=1;m.q=w.q}else m.arena=1;if(!a.meld)a.meld=[];a.meld.push(m);if(a.meld.length>8)a.meld.shift();a.zaehler++;return true}

// ── Ablauf ──
function insGebiet(z,t,geb){var m=mitte(geb),L=lage(t,z.tick);t.gebiet=geb.slice();t.war++;t.st=HIN;t.fund=null;t.pi=0;t.gp=-1;t.gz={};gehe(z,t,m[0],m[1],(t.war>1?fahrt:ticks)(weit(L[0],L[1],m[0],m[1]),t.tempo))}
function heim(z,t,grund){var h=start(z),L=lage(t,z.tick);t.st=RUECK;t.grund=grund||'';t.fund=null;t.plan=[];gehe(z,t,h[0],h[1],fahrt(weit(L[0],L[1],h[0],h[1]),t.tempo));notiz(z,{was:'heim',grund:t.grund})}
// nächstes Kartenstück, in dem etwas leben kann; false = Gebiet zu Ende. Höchstens 11 × 11 billige Proben
function weiterSuchen(z,t,selbes){var m=maske(t.klasse);t.st=SUCHT;t.fund=null;if(!selbes)t.pi++;for(;t.pi<ringe();t.pi++){var c=stueckNr(t.gebiet,t.pi);if(c&&kann(z,c[0],c[1],m)){var q=mitte(c);gehe(z,t,q[0],q[1],D().jeStueck);return true}}return false}
function grundLeer(t){return !t.sah[0]?'none':t.nein.length?'passed':t.sah[2]?'spared':'range'}
// Nichts (mehr) da: ins nächste Gebiet der Liste, das nächstgelegene zuerst, höchstens D.gebiete; sonst heim mit ehrlichem Grund
function gebietZuEnde(z,t){var L=lage(t,z.tick),b=-1,be=Infinity;if(t.war<D().gebiete)t.plan.forEach(function(g,i){var m=mitte(g),d=weit(L[0],L[1],m[0],m[1]);if(d<be&&d<=D().weit*t.tempo/10&&trocken(z,L[0],L[1],m[0],m[1])){be=d;b=i}});
 if(b<0){heim(z,t,grundLeer(t));return}var g=t.plan.splice(b,1)[0];notiz(z,{was:'zieht',gebiet:g.slice()});insGebiet(z,t,g)}
function suche(z,t,selbes){if(z.tick>=t.ende||!weiterSuchen(z,t,selbes))gebietZuEnde(z,t)}
function daheim(z,t){var S=z.gla.su,F=[],P=PERS(),d=tagVon(z);
 t.ladung.forEach(function(e){var r=null,s=TI().D().arten[e.art],H=HEIM();if(H&&H.bringe)r=H.bringe(z,kopie(e));if(!r)r=unterbringen(z,e);F.push({id:e.id,art:e.art,name:s?s.name:e.name,skulls:e.skulls,wo:r.wo,gold:r.gold|0})});
 if(t.ochse&&HEIM()&&HEIM().ochseHeim)HEIM().ochseHeim(z,t.ochse,Math.round((z.tick-t.los)/TAG*100)/100);
 t.ids.forEach(function(id){var c=z.per&&P.finde(z.per,id);if(c&&c.auf===A_FORT)P.los(z.per,c)});
 S.letzt={q:t.q,klasse:t.klasse,grund:t.grund,ausgang:t.ausgang,fang:F,tote:t.tote,heim:t.ids.length,leer:t.ids.length?0:1,gebiete:t.war,ab:Math.floor(t.los/TAG),tag:d};if(t.wk)S.letzt.wk=t.wk;S.t=null;S.n++;z.gla.zaehler++}
// Ohne heimbringen.js: Käfig der Tierschau, sonst kauft Rabies zum Zwingerpreis
function unterbringen(z,e){var W=WF(),x=W&&!W.AUS?W.einsperren(z,{id:e.id,wa:e.art,w:e.w,weib:e.weib,rasse:e.rasse}):null;if(x)return{wo:x.art==='hund'?'zwinger':'beastrium',gold:0};
 var g=W?W.preis({wa:e.art,stufe:e.stufe},TI().D().arten):0;if(!z.bau&&BAU())z.bau=BAU().neu();if(z.bau){z.bau.gold+=g;z.bau.zaehler=(z.bau.zaehler|0)+1}return{wo:'rabies',gold:g}}
function schritt(z){var t=trupp(z);if(!t||z.tick%20)return;haken();
 if(AUS&&t.st<RUECK){heim(z,t,'recalled');return}
 var a=z.gla,L=t.ids.filter(function(id){return !!a.per[id]});if(L.length<t.ids.length){t.ids=L;if(L.indexOf(t.bait)<0)t.bait=L[0]||0;a.zaehler++}
 if(!t.ids.length&&t.st<KAMPF){heim(z,t,'dead');return}
 if(t.st===FUND){var n=t.fund.t.length,R=t.fund.t.filter(function(e){return !fort(z,e.id)});if(R.length<n){if(!R.length){notiz(z,{was:'gone',art:t.fund.art});suche(z,t,true);return}t.fund=fundVon(R);a.su.n++;a.zaehler++}
  if(z.tick>=t.frist){notiz(z,{was:'zeit',art:t.fund.art});ablehnen(t);suche(z,t,true)}return}
 if(t.st===KAMPF){if(z.tick>=t.frist){notiz(z,{was:'zeit',art:t.fund.art});ablehnen(t);suche(z,t,true)}return}
 if(z.tick<t.an)return;
 if(t.st===RUECK){daheim(z,t);return}
 if(!z.wg||!TI()||!voll(z.wg.ans))return;      // Erde lädt noch (gleich nach dem Laden): warten
 if(t.st===HIN){t.ende=z.tick+D().suchTage*TAG;t.st=SUCHT;t.pi=-1;notiz(z,{was:'da'});suche(z,t,false);return}
 var c=stueckNr(t.gebiet,t.pi),p=c&&stueck(z,c[0],c[1]),F=p&&absuchen(z,t,c,p);
 if(!F){suche(z,t,false);return}
 t.fund=fundVon(F);t.st=FUND;t.frist=z.tick+D().warten;var l=lage(t,z.tick);gehe(z,t,t.fund.x,t.fund.y,fahrt(weit(l[0],l[1],t.fund.x,t.fund.y),t.tempo));notiz(z,{was:'fund',art:t.fund.art,skulls:t.fund.skulls,n:F.length})}
function ablehnen(t){t.fund.t.forEach(function(e){t.nein.push(e.id)});while(t.nein.length>MAX_NEIN)t.nein.shift()}

// ── Befehle ──
function okIds(L){return Array.isArray(L)&&L.length>=1&&L.length<=D().mann&&L.every(function(i,j){return ganz(i,1,M31)&&L.indexOf(i)===j})}
function okGeb(g){return Array.isArray(g)&&g.length===2&&ganz(g[0],0,SX-1)&&ganz(g[1],0,SY-1)}
var ARTEN={
 suchLos:function(w){if(!w||!txt(w.q,40)||!w.q||KLASSEN.indexOf(w.klasse)<0||!okIds(w.ids)||w.ids.indexOf(w.bait)<0||!ganz(w.ochse==null?0:w.ochse,0,M31)||w.gebiet!=null&&!okGeb(w.gebiet))return false;
  var v=w.von==null?1:w.von,b=w.bis==null?5:w.bis;return ganz(v,0,5)&&ganz(b,Math.max(1,v),5)},
 suchWahl:function(w){return !!w&&txt(w.q,40)&&['angriff','weiter','heim'].indexOf(w.wahl)>=0},
 suchZurueck:function(w){return !!w&&txt(w.q,40)},
 suchErgebnis:function(w){return !!w&&txt(w.q,40)&&AUSGANG.indexOf(w.ausgang)>=0&&Array.isArray(w.tiere)&&w.tiere.length<=D().rudel&&w.tiere.every(function(e){return !!e&&ganz(e.id,0,IDMAX)&&AUSGANG.indexOf(e.ausgang)>=0&&(e.hp==null||ganz(e.hp,0,100))})&&
  Array.isArray(w.einheiten)&&w.einheiten.length<=D().mann&&w.einheiten.every(function(e){return !!e&&txt(e.key,40)&&(e.g===null||istG(e.g))})&&KA().killsOk(w.wk)}};
function befehl(z,art,w){var a=z.gla;if(!a||!a.platz||!ARTEN[art])return;haken();var S=a.su||(a.su=neu()),t=S.t;
 if(art==='suchLos'){losziehen(z,a,S,w);return}
 if(!t||t.q!==w.q)return;
 if(art==='suchZurueck'){if(t.st<KAMPF)heim(z,t,'recalled');return}
 if(art==='suchWahl'){if(t.st!==FUND)return;if(w.wahl==='heim'){heim(z,t,'recalled');return}if(w.wahl==='weiter'){ablehnen(t);suche(z,t,true);return}
  var R=t.fund.t.filter(function(e){return !fort(z,e.id)});if(!R.length){notiz(z,{was:'gone',art:t.fund.art});suche(z,t,true);return}t.fund=fundVon(R);t.st=KAMPF;t.frist=z.tick+D().kampf;S.n++;a.zaehler++;return}
 if(t.st===KAMPF)ergebnis(z,a,S,t,w)}
function losziehen(z,a,S,w){var P=PERS(),d=D(),ochse=w.ochse|0,tempo=d.tempo,nein=function(g){melde(z,{ok:0,grund:g,q:w.q})};
 if(AUS){nein('off');return}if(S.t){nein('busy');return}if(S.buch.erledigt[w.q]||S.letzt&&S.letzt.q===w.q){nein('invalid');return}if(!a.zg){nein('no_kennels');return}
 if(!z.wg||!voll(z.wg.ans)){nein('no_map');return}if(!z.per||!w.ids.every(function(id){return frei(z,id)})){nein('nobody');return}
 if(ochse){var H=HEIM(),O=H&&H.ochse?H.ochse(z,ochse):null;if(!O||!O.ok){nein(O&&O.grund||'ox');return}if(O.tempo>=5&&O.tempo<=40)tempo=O.tempo}
 var von=Math.max(1,w.von==null?1:w.von),bis=w.bis==null?5:w.bis,AR=arten(w.klasse);if(AR.length&&!AR.some(function(s){var p=spanne(s);return p[0]<=bis&&p[1]>=von})){nein('range');return}      // so stark (oder schwach) wird diese Klasse nie
 var G=gebiete(z,{klasse:w.klasse,von:von,bis:bis}).map(function(g){return[g.cx,g.cy]}),h=start(z),ziel=w.gebiet;
 if(ziel){var m=mitte(ziel),dd=weit(h[0],h[1],m[0],m[1]);if(dd>d.weit*tempo/10){nein('far');return}if(!kannGebiet(z,ziel,w.klasse,von,bis)){nein('no_habitat');return}if(!trocken(z,h[0],h[1],m[0],m[1])){nein('sea');return}
  G=G.filter(function(g){var q=mitte(g);return weit(m[0],m[1],q[0],q[1])>=(2*d.radius+1)*ST})}
 else{ziel=G.shift();if(!ziel){nein('no_habitat');return}}
 w.ids.forEach(function(id){var c=P.finde(z.per,id);P.los(z.per,c);c.auf=A_FORT;P.geh(z,c,h[0],h[1])});      // zum Tor des Ludus, dann fort
 if(ochse&&HEIM().ochseLos)HEIM().ochseLos(z,ochse);
 var t=S.t={q:w.q,klasse:w.klasse,von:von,bis:bis,ids:w.ids.slice(),n0:w.ids.length,bait:w.bait,ochse:ochse,tempo:tempo,st:HIN,gebiet:ziel.slice(),plan:G,war:0,los:z.tick,x0:h[0],y0:h[1],zx:h[0],zy:h[1],ab:z.tick,an:z.tick+1,ende:0,frist:0,
  pi:0,gp:-1,gz:{},sah:[0,0,0],nein:[],fund:null,ladung:[],tote:[],grund:'',ausgang:''};
 insGebiet(z,t,ziel);notiz(z,{was:'los',klasse:w.klasse,n:t.n0});melde(z,{ok:1,q:w.q,an:t.an})}
function ergebnis(z,a,S,t,w){var P=PERS(),k={},art=TI().D().arten[t.fund.art],kampf='Search party after '+(art?art.name:'a beast');
 t.ids.forEach(function(id){var p=a.per[id];if(p&&p.g&&p.g.id!=null)k[String(p.g.id)]=p});
 var sieg=w.ausgang==='fang'||w.ausgang==='tot',erg={auftrag:t.q,sieger:sieg?0:1,zeit:0,einheiten:w.einheiten.filter(function(e){return k[e.key]}).map(function(e){return{key:e.key,g:e.g,tot:!!e.tot,unten:!!e.unten,leben:+e.leben||0,
  verletzt:!!e.verletzt,schwer:!!e.schwer,verletzungen:Array.isArray(e.verletzungen)?e.verletzungen:[],ursache:txt(e.ursache,120)?e.ursache:''}})};
 if(!KA().zurueckschreiben(S.buch,{id:t.q,ch:{z:z,art:'suchtrupp',aus:w.ausgang,tier:art&&art.name,w:w.einheiten,tag:tagVon(z),kampf:kampf,skulls:t.fund.skulls,sieg:sieg}},erg,k))return;
 var ks=Object.keys(S.buch.erledigt);if(ks.length>BUCH)ks.slice(0,ks.length-BUCH).forEach(function(x){delete S.buch.erledigt[x]});
 var da={};erg.einheiten.forEach(function(e){da[e.key]=1});
 if(WAF()&&w.wk){var wb=WAF().ausErgebnis(z,t.ids,Object.assign({sieger:erg.sieger},w),{ort:'the wilds'});if(wb)t.wk=wb}
 t.ids.slice().forEach(function(id){var p=a.per[id];if(!p||!p.g||!da[String(p.g.id)])return;var zs=p.zustand||{};p.gv=(p.gv|0)+1;
  if(zs.tot||p.g.dead){var name=String(p.g.name||'?').slice(0,80),r=a.ar;if(TOB())TOB().eintragen(z,{g:p.g,r:p,pid:id,e:w.einheiten.filter(function(e){return e.key===String(p.g.id)})[0],ursache:zs.ursache,ort:'the wilds',kampf:kampf,skulls:t.fund.skulls});
   if(P.finde(z.per,id))P.weg(z,id);delete a.per[id];t.tote.push(name);
   if(r&&r.gef){r.gef.push({name:name,ursache:String(zs.ursache||'').slice(0,120),tag:tagVon(z),kampf:kampf,skulls:t.fund.skulls});if(r.gef.length>MAX_GEF)r.gef.shift()}return}
  var hp=Math.round(+zs.leben);p.hp=hp>=0&&hp<=100?hp:100;p.ruht=zs.schwer?1:0});
 t.ids=t.ids.filter(function(id){return !!a.per[id]});if(t.ids.indexOf(t.bait)<0)t.bait=t.ids[0]||0;
 // Tiere: nur die des Funds und nur, wenn sie noch leben. Gefangen nur, wenn jemand sie aufladen kann
 var F={};t.fund.t.forEach(function(e){F[e.id]=e});w.tiere.forEach(function(e){var f=F[e.id],T=TI();if(!f)return;delete F[e.id];if(fort(z,f.id))return;
  if(e.ausgang==='fang'&&t.ids.length){if(T.aendern(z,f.id,2,0)){var s=T.D().arten[f.art];var L={id:f.id,art:f.art,sorte:sorte(s,f),name:s.name,stufe:WF().stufe({w:f.w}),hp:e.hp==null?100:Math.max(1,e.hp),klasse:t.klasse,skulls:f.skulls,w:f.w,weib:f.weib?1:0};if(f.rasse)L.rasse=f.rasse;t.ladung.push(L)      /* CE1: weib, rasse */}}
  else if(e.ausgang==='tot')T.aendern(z,f.id,1,0);
  else if(e.hp>0&&e.hp<100)T.aendern(z,f.id,3,e.hp)});
 t.ausgang=w.ausgang;heim(z,t,t.ids.length?t.ladung.length?'caught':'fought':'dead')}
function sorte(s,e){var q=s&&s.quelle||{};return String(e.rasse||q.sorte||q.rasse||'')}

// ── Auskunft ──
// kurz: für die Meldung bei jeder Änderung und die Gladiatorenmeldung. x0, y0, ab, zx, zy, an = laufende Strecke (Lage zu jeder Zeit: lage())
function kurz(z){var S=z.gla&&z.gla.su;if(!S)return null;var t=S.t;return kopie({n:S.n,letzt:S.letzt,log:S.log,meld:S.meld,trupp:t?auskunft(z,t):null})}
function auskunft(z,t){var L=lage(t,z.tick),f=t.fund;return{q:t.q,st:t.st,x:L[0],y:L[1],zx:t.zx,zy:t.zy,an:t.an,x0:t.x0,y0:t.y0,ab:t.ab,klasse:t.klasse,von:t.von,bis:t.bis,ids:t.ids,bait:t.bait,ochse:t.ochse,gebiet:t.gebiet,nr:t.war,frist:t.st===FUND||t.st===KAMPF?t.frist:0,grund:t.grund,
 fund:f?{ids:f.t.map(function(e){return e.id}),art:f.art,x:f.x,y:f.y,skulls:f.skulls}:null,ladung:t.ladung}}
// Frage „suche“: wie oben, bei einem Fund dazu die Tiere mit allem für Tierbuch und Kampf und die 1.0-Daten des Trupps
function daten(z,o){var t=trupp(z),a=z.gla;if(!t)return null;var R=auskunft(z,t),A=TI().D().arten;
 if(t.fund){R.fund.tiere=t.fund.t.map(function(e){var s=A[e.art],w=TI().aenderung(z,e.id),r=Object.assign({},e);r.kennung=s.id;r.name=s.name;r.sorte=sorte(s,e);r.seed=BMS()?BMS().kseed(e.id):mix(e.id%4294967296)||1;r.hp=w&&w[2]===3?w[4]:100;return r});
  R.kader=t.ids.map(function(id){var p=a.per[id];return p&&p.g?{pid:id,gv:p.gv|0,g:p.g,her:p.her,geb:p.geb,hp:p.hp==null?100:p.hp}:null}).filter(Boolean)}
 R=kopie(R);if(o&&o.stueck&&t.fund){var P=TI().teile(t.fund.t[0].id),p=stueck(z,P.cx,P.cy);R.stueck=p?new Uint8Array(p.subarray(0,FF*4)):null}return R}

// ── Fingerabdruck und Spielstand ──
function abdruck(S,f){if(!S)return;f(-7303);f(S.n);f(Object.keys(S.buch.erledigt).length);var t=S.t;f(t?1:0);if(!t)return;
 [t.st,KLASSEN.indexOf(t.klasse),t.von,t.bis,t.bait,t.ochse,t.war,t.los,t.x0,t.y0,t.zx,t.zy,t.ab,t.an,t.ende,t.frist,t.pi,t.gp,t.gebiet[0],t.gebiet[1],t.plan.length,t.nein.length,t.sah[0],t.sah[1],t.sah[2],t.ids.length].forEach(f);t.ids.forEach(f);
 (t.fund?t.fund.t:[]).concat(t.ladung).forEach(function(e){f(e.id%4294967296|0);f(e.art)})}
function stand(S){return S?kopie({format:STAND,n:S.n,t:S.t,buch:S.buch,letzt:S.letzt,log:S.log}):null}
function okTier(e){return !!e&&ganz(e.id,0,IDMAX)&&ganz(e.art,0,63)&&ganz(e.skulls,1,5)&&ganz(e.stufe,0,6)&&Array.isArray(e.w)&&e.w.length===5&&e.w.every(function(v){return ganz(v,0,100)})}
function okTrupp(t){return !!t&&typeof t==='object'&&txt(t.q,40)&&KLASSEN.indexOf(t.klasse)>=0&&ganz(t.von,1,5)&&ganz(t.bis,t.von,5)&&Array.isArray(t.ids)&&t.ids.length<=D().mann&&t.ids.every(function(i){return ganz(i,1,M31)})&&
 ganz(t.st,HIN,RUECK)&&okGeb(t.gebiet)&&Array.isArray(t.plan)&&t.plan.length<=16&&t.plan.every(okGeb)&&['n0','bait','ochse','war','los','ab','an','ende','frist','y0','zy'].every(function(k){return ganz(t[k],0,M31)})&&ganz(t.x0,0,WX-1)&&ganz(t.zx,0,WX-1)&&
 typeof t.tempo==='number'&&t.tempo>=5&&t.tempo<=40&&ganz(t.pi,-1,ringe())&&ganz(t.gp,-1,ringe())&&!!t.gz&&typeof t.gz==='object'&&Array.isArray(t.sah)&&t.sah.length===3&&t.sah.every(function(v){return ganz(v,0,M31)})&&
 Array.isArray(t.nein)&&t.nein.length<=MAX_NEIN&&t.nein.every(function(v){return ganz(v,0,IDMAX)})&&Array.isArray(t.tote)&&t.tote.every(function(s){return txt(s,80)})&&txt(t.grund,20)&&txt(t.ausgang,20)&&
 Array.isArray(t.ladung)&&t.ladung.length<=D().rudel&&t.ladung.every(okTier)&&(t.st===FUND||t.st===KAMPF?!!t.fund&&Array.isArray(t.fund.t)&&t.fund.t.length>=1&&t.fund.t.length<=D().rudel&&t.fund.t.every(function(e){return okTier(e)&&ganz(e.x,0,WX-1)&&ganz(e.y,0,M31)}):t.fund===null)}
function ausStand(d){if(d==null)return null;if(d.format!==STAND||!d.buch||!d.buch.erledigt||typeof d.buch.erledigt!=='object'||d.t!=null&&!okTrupp(d.t))return false;
 return{n:d.n|0,t:d.t?Object.assign(kopie(d.t),{fund:d.t.fund?fundVon(kopie(d.t.fund.t)):null}):null,buch:{erledigt:kopie(d.buch.erledigt)},letzt:d.letzt?kopie(d.letzt):null,log:Array.isArray(d.log)?kopie(d.log.slice(-MAX_LOG)):[],meld:null}}

haken();
var SU={AUS:AUS,STAND:STAND,KLASSEN:KLASSEN,ARTEN:ARTEN,D:D,klasse:klasse,spanne:spanne,zeigt:zeigt,gebiete:gebiete,befehl:befehl,schritt:schritt,weg:weg,sperrt:sperrt,lage:lage,kurz:kurz,daten:daten,abdruck:abdruck,stand:stand,ausStand:ausStand,_kannGebiet:kannGebiet,_kann:kann,_nr:stueckNr,_cache:C};
if(NODE)module.exports=SU;else root.AT3SUCHTRUPP=SU;
})(typeof self!=='undefined'?self:this);
