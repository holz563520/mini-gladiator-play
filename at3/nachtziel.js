// WAS DIE DATEI TUT: Ziele und Häuser der Nachtarbeit (AT3 Schritt NA1, NACHTARBEIT_FAHRPLAN.md): wen man nachts besuchen kann und wie es in seinem echten Haus aussieht. Nur Rechnung, nichts zu sehen.
//  haus(z, k, nr, tag?)     → Datensatz „haus“ des Fahrplans für Person nr im Ort k oder {grund: child|dead|away|street|own|loading|off}. tag = Spieltag, in dessen Nacht (02:00) man kommt, sonst nacht(z).
//    Über den Fahrplan hinaus: n (Zahl der Häuser dieser Art, für „Show home“), wache [nr…] und stadt [nr…] (wer die Wachen sind, der Erste der Stadtwache führt), namen {nr: Name} aller Genannten.
//    beute[i] gehört zur i-ten Truhe: {gold, waren:[[id, m]], stueck: null | {id, kind, def, q, name, gold, tag}} (gold im stueck = was er am Markt bezahlt hat).
//  liste(z, {art, seite})   → höchstens zehn {k, nr, name, ortName, stand, hausart, grund, wert, skulls, tage, da}: art 'kunden' (grund 'bought', wert = Kaufpreis, dazu stueck), 'feinde' (grund 'school', wert = Niederlagen,
//    dazu schule, bei Herrschern fuer; grund 'captain', wert = Alarme), 'reiche' (grund 'rich', wert = Gold). tage = Fußweg vom Ludus (null ohne Ludus). da = '' oder 'away'. Tote, Kinder, Eigene, Straßenschläfer fehlen.
//  anfrage(z, d)            → Promise für den Weltkern, d = {id, frage:'nachtziele', ziele:art, seite} → {ziele, seite, mehr} · {id, frage:'nachthaus', k, nr, tag} → {haus, tag}
//  bereit() lädt die Daten (Promise), davor antwortet haus mit 'loading' und stößt das Laden an · nacht(z) = Tag der nächsten Nacht.
// Niemand wird erfunden: Person, Gold und Rang wie stadtleute.js (Fragen person und haus der Stadtansicht), Haus und Mitbewohner aus wohnort.js, wer nachts daheim schläft aus tagesablauf.js, Reisende aus
//  reisegruende.js und soldaten.js, Tote, Entführte und Nachfolger aus dealwithit.js. Sind weniger Leute im Haus als im Fahrplan vorgesehen, bleiben Betten leer. Unter 18 kommt niemand vor.
// Wachen: erst erwachsene Mitbewohner, die auf dem Weg kein Bett haben, sonst Soldaten des Orts. Stadtwache: Soldaten des Orts, reichen sie nicht, eingezogene Bauern wie in wegalarm.js (soldaten.js leute), nie mehr als die Garnison.
// Gekauftes: was am Stand verkauft wurde (marktreise.js gek und waffenstand.js log), beim letzten Käufer, solange es nicht wieder in der Kammer oder am Stand liegt. Je Truhe ein Stück, das teuerste vorn; in der Bude
//  ohne Truhe steht dann eine Kiste.
// Von NA2 (AT3NACHTZUG, wahlweise): wachsam(z, k, tag) → 1 = Stadt nach Alarm wachsam · geholt(z) → {Kennung des Stücks: Spieltag}, was der Trupp geholt hat (ein späterer Kauf zählt wieder).
// Widersacher: Ruf je Schule und je Stadt aus fremdarena.js (genauer als die Kampfchronik, sie kennt die Schule), Schulen und Besitzer aus schulen.js; Alarme aus wegalarm.js. Herrscher wohnen in keiner Stadt, für sie
//  steht der Vorsteher der Stadt. Der Hauptmann führt die Soldaten des Orts, die eine Bande gejagt haben; solange sie marschieren, suchen und wachen, sind sie nicht daheim.
// Kerne: nur Weltkern, auch Node. Kosten (Regel 14): nur beim Fragen, ein Haus höchstens ein Ort mit seinen Reisenden, Reiche nur Orte in Reichweite (je Ort einmal gerechnet). Nichts im Spielstand, kein Zufall, z bleibt gleich.
// Zahlen in daten/nachtziel.json sind Vorschläge (Regel 11). Notausschalter ?na=0 oder ?na1=0.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',GEH={},DAT=null;
var AUS=/[?&]na1?=0(?![0-9])/.test(Q),TAG=12000,ERS0=4192000,MAX_REICH=400;
function D(){if(DAT)return DAT;if(NODE)return DAT=require('./daten/nachtziel.json');var x=new XMLHttpRequest();x.open('GET','daten/nachtziel.json'+Q,false);x.send();return DAT=JSON.parse(x.responseText)}
function mod(g,f){if(root[g])return root[g];if(NODE)return require('./'+f);if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function LE(){return mod('AT3LEUTE','stadtleute.js')}
function WO(){return mod('AT3WOHNORT','wohnort.js')}
function HE(){return mod('AT3HERRSCHER','herrscher.js')}
function TA(){var t=mod('AT3TAGESABLAUF','tagesablauf.js');return t&&!t.AUS?t:null}
// reisen.js braucht die Wegsuche; alle drei Dateien, weil weltkern.js (wegLaden) sie nur zusammen nachlädt
function RS(){if(!NODE&&!root.AT3REISEN&&!root.AT3WEG){mod('AT3BEGEH','begehbar.js');mod('AT3WEG','wegsuche.js');mod('AT3WEGSTROM','wegstrom.js')}return mod('AT3REISEN','reisen.js')}
function RG(){return mod('AT3REISEGRUND','reisegruende.js')}
function SO(){RG();return mod('AT3SOLDATEN','soldaten.js')}
function DW(z){var d=z.dwi?mod('AT3DWI','dealwithit.js'):null;return d&&!d.AUS?d:null}
function MR(){return mod('AT3MARKTREISE','marktreise.js')}
function WAF(){return mod('AT3WAFFEN','waffen.js')}
function AZ(){return mod('AT3ANGRIFFZUG','angriffzug.js')}
function WG(){return mod('AT3WG','weltgen.js')}
function SU(){return mod('AT3SCHULE','schulen.js')}
function AL(){return mod('AT3WEGALARM','wegalarm.js')}
function NZG(f){var n=root.AT3NACHTZUG;return n&&typeof n[f]==='function'?n:null}      // NA2
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function txt(s){var h=0x811c9dc5;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);return h>>>0}
function nacht(z){var t=z.tick|0,d=Math.floor(t/TAG);return t%TAG>1000?d+1:d}

// ── Daten ──
var LD=null,TD=null,LADEN=null;
function bereit(){if(LADEN)return LADEN;var json=function(f){return root.fetch(f+Q).then(function(r){if(!r.ok)throw new Error(f+' '+r.status);return r.json()})};
 LADEN=Promise.resolve().then(function(){D();return Promise.all([LE().bereit(),TA()?TA().bereit():null])}).then(function(r){LD=r[0];TD=r[1];
  // Beiwerk: Markt (Orte in Reichweite), Namen der Schulen, Leute der Alarme. Fehlt etwas davon, geht der Rest trotzdem
  var still=function(f){return Promise.resolve().then(f).then(null,function(e){if(root.console)console.warn('Night Work:',e)})};
  return Promise.all([still(function(){return MR().laden()}),still(function(){return AL().bereit()}),
   still(function(){mod('AT3FREMDARENA','fremdarena.js');mod('AT3FREMDARENAUI','fremdarena-ui.js');return SU().laden(NODE?function(f){return Promise.resolve(require('./'+f))}:json)})])}).then(function(){return true});
 LADEN.then(null,function(){LADEN=null;LD=null});return LADEN}
function fertig(z){return !!LD&&!!z&&!!z.wg}
function weltDa(z){return !AUS&&!!(z&&z.wg&&z.wg.ans&&z.wg.ans.kopf)&&!LE().AUS&&!WO().AUS}
function ortVon(z,k){return k===(k|0)&&k>=0&&k<z.wg.ans.kopf[0]?LE().ortVon(z.wg.seed>>>0,z.wg.gen,z.wg.ans,k,LD):null}

// ── Ein Ort in einer Nacht: wer ist fort, wer tot ──
function lage(z,O,tag){var X={z:z,O:O,tag:tag,T:tag*TAG+Math.round(D().schlaf*TAG/1440),t2:tag*TAG+1000,AB:new Map(),sold:null,P:new Map()};
 if(z.rei){X.AB=RG().abwesend(z,O);if(z.rei.so)SO().abwesend(z,O,X.AB)}
 var al=z.gla&&z.gla.wl&&z.gla.wl.al;if(al&&al.a)al.a.forEach(function(a){if(a.ort!==O.k||a.st<3)return;var s=AL().soldaten(z,al,a.nr);if(s)s.leute.forEach(function(m){(X.sold=X.sold||{})[m.nr]=1})});
 X.dw=DW(z);X.od=X.dw&&z.dwi.o[String(O.k)]||null;return X}
// Person wie in der Stadtansicht: eigenes Gesicht, Gold nach ihren Käufen, Rang und Arbeit ihres heutigen Platzes
function person(X,nr){var p=X.P.get(nr);if(p!==undefined)return p;var O=X.O,z=X.z;p=LE().person(O,nr,null);
 if(p&&X.od){var s=X.dw.platz(z,O.k,nr);if(s!=null&&s!==nr){var b=LE().person(O,s,null);if(b){p.rolle=b.rolle;p.geb=b.geb;p.t=b.t;p.stand=b.stand}}}
 if(p&&z.mr)MR().an(z,p);X.P.set(nr,p);return p}
// Warum kann man sie nachts nicht daheim finden? '' = sie liegt im Bett
function grundVon(X,nr,mitte){var O=X.O,p,o=X.od;if(nr!==(nr|0)||nr<0||nr>=O.n)return'street';p=person(X,nr);if(!p)return'street';if(p.alter<D().alter)return'child';
 if(o){if(o.tot&&o.tot[nr]!=null)return'dead';if(o.weg&&o.weg[nr])return o.weg[nr][1]===3?'own':'away';if(!mitte&&o.pat&&o.pat[nr]&&o.pat[nr][1]>X.tag)return'own'}
 var h=WO().heim(O,LE(),nr);if(!h||h.art!=='haus')return'street';if(X.sold&&X.sold[nr])return'away';
 var r=X.AB.get(nr);if(r){if(r.zu==='bald'){if(r.ab!=null&&r.ab<=X.t2)return'away'}else if(!(r.zu==='heim'&&r.an>=0&&r.an<=X.t2))return'away'}
 if(TD){var l=TA().tagesort(TD,O,nr,X.T,{L:LE(),p:p,wohn:h});if(l&&!(l.art==='da'&&l.tun==='schlafen'&&l.ort.art==='heim'))return'away'}
 return''}

// ── Was er am Markt gekauft hat ──
// Alle Verkäufe an echte Leute, je Stück der letzte: {Kennung: {k, nr, tag, id, def, q, gold, name}}
function verkauft(z){var M={},geh=NZG('geholt'),G=geh&&geh.geholt(z)||{},id;
 (z.mr&&z.mr.gek||[]).forEach(function(e){M[e[3]]={k:e[0],nr:e[1],tag:e[2],id:e[3],def:e[4],q:e[5],gold:e[6],name:e[7]||''}});
 var log=z.wv&&z.wv.log||[];for(var i=log.length-1;i>=0;i--){var q=log[i];if(q.pid==null||q.heim==null||M[q.id]&&M[q.id].tag>=q.tag)continue;M[q.id]={k:q.heim,nr:q.pid,tag:q.tag,id:q.id,def:q.def,q:q.q,gold:q.gold,name:q.sn||''}}
 for(id in M)if(G[id]!=null&&M[id].tag<=G[id])delete M[id];
 function weg(s){if(s&&M[s.id])delete M[s.id]}
 for(id in M){(z.wk&&z.wk.teile||[]).forEach(weg);(z.wv&&z.wv.teile||[]).forEach(function(t){weg(t.s)});break}
 return M}
function teuer(a,b){return b.gold-a.gold||b.tag-a.tag||(a.id<b.id?-1:a.id>b.id?1:0)}
function stueckeVon(M,k,nr){var L=[];for(var id in M)if(M[id].k===k&&M[id].nr===nr)L.push(M[id]);return L.sort(teuer)}
function stueck(e){var F=WAF()&&WAF().DEF||{},kind='weapon';for(var x in F)if(Object.prototype.hasOwnProperty.call(F[x],e.def))kind=x;return{id:e.id,kind:kind,def:e.def,q:e.q,name:e.name,gold:e.gold,tag:e.tag}}

// ── Das Haus ──
function stilVon(O){if(O._naStil==null){var K=LD.KK.filter(function(c){return c.nr===O.kultur})[0];O._naStil=K&&K.baustil||'marble'}return O._naStil}
function skullsVon(z,k,id,tag){var w=wachsam(z,k,tag);return Math.min(5,D().haeuser[id].skulls+w)}
function wachsam(z,k,tag){var n=NZG('wachsam');return n&&n.wachsam(z,k,tag)?1:0}
function bauen(X,nr){var z=X.z,O=X.O,p=person(X,nr),w=WO().heim(O,LE(),nr),M=D().haeuser[w.id];if(!M)return{grund:'street'};
 var h=mix(O.ps^txt(w.id)^Math.imul(w.q+1,0x9e3779b1)),i,name={},merk=function(n){name[n]=HE().name(person(X,n))};merk(nr);
 var R=M.raeume.map(function(r){return{art:r[0],tuer:r[1],schlaefer:[],truhen:r[2]}});R[M.ziel].schlaefer.push(nr);
 // Mitbewohner, die heute Nacht wirklich daheim schlafen, in fester Reihenfolge je Haus
 var mit=WO().bewohner(O,LE(),w.id,w.q).nr.filter(function(n){return n!==nr&&!grundVon(X,n,true)}).sort(function(a,b){return mix(h^a)-mix(h^b)||a-b});
 var wer=mit.slice(0,M.betten.length),rest=mit.slice(M.betten.length);wer.forEach(function(n,j){R[M.betten[j]].schlaefer.push(n);merk(n)});
 // Hauswachen und Stadtwache: echte Leute, jeder nur einmal
 var nW=M.wachen[0]+h%(M.wachen[1]-M.wachen[0]+1),nS=0,wache=rest.slice(0,nW),stadt=[];wache.forEach(merk);
 if(RS()&&z.wg.ans.kanten&&RS().netzWeltkern(z)){nS=Math.min(D().stadtwache[O.g]|0,SO().garnison(z,O.k));
  if(nS||wache.length<nW){var da={},los=(O.ps+X.tag)&127,S=SO().leute(O,0,los,40).concat(SO().leute(O,3,los,40)).filter(function(n){if(da[n]||n in name||mit.indexOf(n)>=0||dienst(X,n))return false;return da[n]=true});stadt=S.slice(0,nS);S=S.slice(nS);while(wache.length<nW&&S.length)wache.push(S.shift());stadt.forEach(merk);wache.forEach(merk)}}
 // Beute
 var K=stueckeVon(verkauft(z),O.k,nr),B=[],T=0;R.forEach(function(r){T+=r.truhen});if(!T&&K.length)T=R[M.ziel].truhen=1;
 for(i=0;i<T;i++){var b={gold:Math.floor((p.gold|0)/(i?D().beute.weitere:D().beute.erste)),waren:[],stueck:K[i]?stueck(K[i]):null},L=M.waren.slice(),s=mix(h^(i+1)*0x2545f491);
  for(var j=0;j<M.sorten&&L.length;j++){var e=L.splice(s%L.length,1)[0];s=mix(s+j+1);b.waren.push([e[0],e[1]+s%(e[2]-e[1]+1)]);s=mix(s)}B.push(b)}
 return{k:O.k,nr:nr,name:name[nr],stand:p.stand,id:w.id,q:w.q,n:w.n,stil:stilVon(O),biom:O.biom,ort:O.name,skulls:skullsVon(z,O.k,w.id,X.tag),wachsam:wachsam(z,O.k,X.tag),
  schloss:M.schloss.slice(),ohren:M.ohren,gasse:M.gasse,raeume:R,ziel:M.ziel,wachen:wache.length,stadtwache:stadt.length,beute:B,wache:wache,stadt:stadt,namen:name}}
// Kann jemand heute Nacht Wache stehen? Nachtwächter sind wach, darum zählt der Tagesplan hier nicht
function dienst(X,nr){var p=person(X,nr),o=X.od,r=X.AB.get(nr);if(!p||p.alter<D().alter)return'child';if(o&&(o.tot&&o.tot[nr]!=null||o.weg&&o.weg[nr]))return'dead';return r&&r.zu!=='bald'||X.sold&&X.sold[nr]?'away':''}
function haus(z,k,nr,tag){if(!weltDa(z))return{grund:'off'};if(!fertig(z)){bereit();return{grund:'loading'}}
 var O=ortVon(z,k);if(!O)return{grund:'street'};if(tag==null)tag=nacht(z);var X=lage(z,O,tag|0);
 if(nr>=ERS0&&X.od&&X.od.tot&&X.od.tot[nr]!=null)return{grund:'dead'};var g=grundVon(X,nr);return g?{grund:g}:bauen(X,nr)}

// ── Listen ──
function tageBis(z,k){var a=z.gla,G=WG();if(!a||!(a.sx>=0)||!G)return null;var c=z.wg.ans.orte[k]&0xffffff,q=G.ortPunkt(z.wg.seed>>>0,z.wg.ans,c%G.GW,(c/G.GW)|0);return Math.round(AZ().ticks(AZ().weit([a.sx,a.sy],q))/TAG*100)/100}
// Kandidaten {k, nr, grund, wert, …} schon sortiert → Zeilen der Seite; geprüft wird nur, bis die Seite voll ist
function seite(z,K,s){var tag=nacht(z),J=D().seite,L=[],zu=0,Y=new Map(),mehr=0;s=Math.max(0,s|0);
 for(var i=0;i<K.length;i++){var c=K[i],X=Y.get(c.k);if(!X){var O=ortVon(z,c.k);if(!O)continue;X=lage(z,O,tag);Y.set(c.k,X)}
  var g=grundVon(X,c.nr);if(g&&g!=='away')continue;if(zu++<s*J)continue;if(L.length>=J){mehr=1;break}
  var h=WO().heim(X.O,LE(),c.nr);if(!h||h.art!=='haus'||!D().haeuser[h.id]){zu--;continue}
  var p=person(X,c.nr),e={k:c.k,nr:c.nr,name:HE().name(p),ortName:X.O.name,stand:p.stand,hausart:h.id,grund:c.grund,wert:c.wert,skulls:skullsVon(z,c.k,h.id,tag),tage:tageBis(z,c.k),da:g};
  ['stueck','schule','fuer'].forEach(function(f){if(c[f]!=null)e[f]=c[f]});L.push(e)}
 return{L:L,mehr:mehr}}
function kunden(z){var M=verkauft(z),J={},K=[];for(var id in M){var e=M[id],s=e.k+':'+e.nr;if(!J[s]||teuer(e,J[s])<0)J[s]=e}
 for(s in J)K.push(J[s]);return K.sort(teuer).map(function(e){return{k:e.k,nr:e.nr,grund:'bought',wert:e.gold,stueck:stueck(e)}})}
function heutiger(z,k,nr){var d=DW(z),i=d&&d.inhaber?d.inhaber(z,k,nr):null;return i?i[0]:nr}      // Nachfolger auf dem Platz
function schulen(z){var F=z.gla&&z.gla.fa,S=SU(),K=[],w={seed:z.wg.seed>>>0,A:z.wg.ans},je={},n=0,m=0,s;if(!F||!S||S.AUS)return K;
 for(s in F.rs||{})if(F.rs[s][1]>0){je[s]=F.rs[s][1];n+=je[s]}for(s in F.ruf||{})m+=F.ruf[s][1]|0;
 // Niederlagen ohne Schule (Stand vor AP6): alle Schulen dieses Orts
 if(m>n)for(s in F.ruf){var v=F.ruf[s][1]|0;for(var q=0;q<3;q++)v-=(F.rs&&F.rs[s+'.'+q]||[0,0])[1];if(v>0)S.liste(w,+s).forEach(function(x){var t=x.k+'.'+x.s;je[t]=Math.max(je[t]||0,v)})}
 for(s in je){var a=s.split('.'),x=S.schule(w,+a[0],+a[1]);if(!x)continue;var b=x.besitzer,herr=x.art==='herrscher';K.push({k:x.k,nr:heutiger(z,x.k,herr?0:b.person.nr),grund:'school',wert:je[s],schule:x.name,fuer:herr?b.titel:null})}
 return K}
function hauptleute(z){var al=z.gla&&z.gla.wl&&z.gla.wl.al,A=AL(),K=[],z2=[];if(!al||!A||A.AUS)return K;
 function neu(G,n,nr){var m=G&&G.leute&&G.leute[0];if(m)K.push({k:m.ort,nr:m.nr,grund:'captain',wert:n})}
 (al.a||[]).forEach(function(a){if(a.st>=1){neu(A.soldaten(z,al,a.nr),1);z2.push(a)}});
 // Vergangene Alarme: die Gegend ist gemerkt, der Ort folgt aus derselben Suche wie damals
 (al.g||[]).forEach(function(g){if(z2.some(function(a){return Math.abs(a.x-g[0])<=A.D().gegend&&Math.abs(a.y-g[1])<=A.D().gegend}))return;var P=mod('AT3WEGPOSTEN','wegposten.js'),p=P&&P.finde?P.finde(z,g[0],g[1]):null;if(!p||p.grund)return;
  var t=A.neu(),m=A.melde(z,t,{e:p.e,x:g[0],y:g[1],sofort:1,spaeter:0,gruppe:null});if(m)neu(A.soldaten(z,t,m.nr),g[2])});return K}
function feinde(z){var J={},K=[];hauptleute(z).concat(schulen(z)).forEach(function(e){var s=e.k+':'+e.nr,a=J[s];if(!a){J[s]=e;K.push(e)}else if(a.grund===e.grund)a.wert+=e.wert;else if(e.grund==='school'){for(var x in e)a[x]=e[x]}});
 return K.sort(function(a,b){return b.wert-a.wert||a.k-b.k||a.nr-b.nr})}
// Reichste je Ort (Gold ohne Käufe, die zieht die Liste ab). Alle Reichen sind Chef, Leiter oder Vorarbeiter; kleine Orte ganz
var RM=new Map();
function reichOrt(z,k){var s=z.wg.gen+':'+(z.wg.seed>>>0)+':'+k,L=RM.get(s);if(L)return L;var O=ortVon(z,k);L=[];if(!O)return L;var n=O.n<=D().reich.alleBis?O.n:O.nf;
 for(var nr=0;nr<n;nr++){var p=LE().person(O,nr,null),h;if(p.alter<D().alter)continue;h=WO().heim(O,LE(),nr);if(h&&h.art==='haus')L.push([nr,p.gold|0])}
 L.sort(function(a,b){return b[1]-a[1]||a[0]-b[0]});L=L.slice(0,D().reich.jeOrt);RM.set(s,L);if(RM.size>MAX_REICH)RM.delete(RM.keys().next().value);return L}
function reichOrte(z){if(!z.gla||!z.rei||!MR().daten())return[];var N=MR().nah(z);return N?N.L.slice(0,D().reich.orte).map(function(e){return e[0]}):[]}
function reiche(z){var K=[],aus={};(z.mr&&z.mr.gek||[]).forEach(function(e){var s=e[0]+':'+e[1];aus[s]=(aus[s]||0)+e[6]});
 reichOrte(z).forEach(function(k){reichOrt(z,k).forEach(function(e){K.push({k:k,nr:e[0],grund:'rich',wert:Math.max(0,e[1]-(aus[k+':'+e[0]]||0))})})});return K.sort(function(a,b){return b.wert-a.wert||a.k-b.k||a.nr-b.nr})}
var ARTEN={kunden:kunden,feinde:feinde,reiche:reiche};
function blatt(z,d){if(!d||!ARTEN[d.art]||!weltDa(z))return{L:[],mehr:0};if(!fertig(z)){bereit();return{L:[],mehr:0}}return seite(z,ARTEN[d.art](z),d.seite)}
function liste(z,d){return blatt(z,d).L}

// ── Fragen an den Weltkern ──
function anfrage(z,d){var a={art:'leute',id:d.id,frage:d.frage};if(!weltDa(z)){a.fehler=AUS?'aus':'keine Welt';return Promise.resolve(a)}
 return bereit().then(function(){
  if(d.frage==='nachthaus'){a.tag=d.tag==null?nacht(z):d.tag|0;a.haus=haus(z,d.k|0,d.nr|0,a.tag);return a}
  if(d.frage!=='nachtziele'||!ARTEN[d.ziele]){a.fehler='unbekannte Frage';return a}
  // Reiche beim ersten Mal: je Ort ein Häppchen, damit die Weltuhr dazwischen weiterläuft
  var O=d.ziele==='reiche'?reichOrte(z):[],i=0;return new Promise(function(gut,schlecht){(function weiter(){try{var t=Date.now();while(i<O.length&&Date.now()-t<4)reichOrt(z,O[i++]);if(i<O.length)return root.setTimeout(weiter,0);
   var b=blatt(z,{art:d.ziele,seite:d.seite});a.ziele=b.L;a.mehr=b.mehr;a.seite=Math.max(0,d.seite|0);gut(a)}catch(e){schlecht(e)}})()})}).then(null,function(e){a.fehler=String(e&&e.message||e);return a})}

var NZ={AUS:AUS,D:D,bereit:bereit,nacht:nacht,haus:haus,liste:liste,anfrage:anfrage};
if(NODE)module.exports=NZ;else root.AT3NACHTZIEL=NZ;
})(typeof self!=='undefined'?self:globalThis);
