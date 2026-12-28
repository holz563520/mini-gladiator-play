// WAS DIE DATEI TUT: Was gibt es Neues? (AT3 Schritt BD1, BARDE_FAHRPLAN.md): self.AT3BARDE. Macht aus jedem beendeten Kampf und aus wichtigen Ereignissen genau eine Meldung, aus der
// Tullius Offkey seine Lieder dichtet. Nur Rechnung im Weltkern, nichts zu sehen. Ändert keinen Kampf und keinen Preis. Kein Zufall, keine Uhr: auf jedem Kern dasselbe.
// kampf(z, auftrag, ergebnis, kaempfer) kommt aus kampfanschluss.js KA.zurueckschreiben, also genau einmal je Kampf, angesehen oder „nur Ergebnis“. Die Aufrufer geben in auftrag.ch dazu:
//   z, art (arena fremd ueberfall turnier strasse nacht suchtrupp tierjagd hundefang), sg (Sieger 0 eigene | 1 Gegner | sonst keiner) oder aus (Ausgang der Jagd), gg: Gegner, soweit bekannt, tier: Tierart.
//   Ohne ch.z (Übungskämpfe, Kampf-Labor) gibt es keine Meldung.
// schritt(z) (kern.js, alle 100 Ticks): Ereignisse nur aus vorhandenen Listen: gefallen (totenbuch.js), waffenname (waffengeschichte.js), rekrut (z.gla.meld, auch gekaufte), annaehen (eingriff.js), kopfverkauf (koepfe.js),
//   hahn (hahn/hahnhof.js), verkauf (waffenstand.js, ab GROSS Gold), kasse (leer), langeweile (drei Tage ohne jede Meldung). tat = stärkste Tat eines Kampfs, wenn das Opfer nicht schon als gefallen kommt.
// Meldung {nr, id, tag, art, rang, titel, sieg: 1|0|2 unentschieden|null kein Kampf, sk, wir:[[Kennung, Name, tot]], die:[[Kennung, Name, tot]], taten:[[Täter, Opfer, Art, Waffe]], w:{Zusatz}}.
//   Kennung der eigenen = Personennummer (z.gla.per), sonst der Schlüssel aus dem Kampf oder 'd0', 'd1' … für Gegner, von denen nur der Name bekannt ist. Täter und Opfer sind Kennungen aus wir und die (steht einer dort nicht, sein Name); '' = nicht bekannt. Art wie kampfchronik.js, Waffe = Sorte aus 1.0 ('' = Fäuste oder Tier).
//   Turnier unter eigenen Leuten: wir = Sieger, die = Verlierer, w.eigene = 1. die nennt nur, wer aus Angebot oder Taten bekannt ist, die Liste kann also leer oder unvollständig sein.
//   w bei Kämpfen: leb (Gesundheit der Überlebenden im Mittel), serie (+Siege oder −Niederlagen in Folge), n (eigene Kämpfer), aus (Ausgang der Jagd), tier (Art der Tiere, dann singt der Dichter ohne ihren Namen), knapp (gewonnen mit höchstens KNAPP Gesundheit). Übriges w steht an der Stelle in ereignisse().
// Spielstand z.bd (optional) wie im Fahrplan, dazu m = Merkstellen (was schon gemeldet ist) und serie; nur für diese Datei. Ein alter Spielstand beginnt ab jetzt, nichts Altes wird nachgemeldet.
// Befehle: bardeTopf {} (ganzes Gold aus dem Topf in die Kasse, der Rest bleibt) · bardeStill {an:0|1} (schweigt für den laufenden Spieltag). Am Tageswechsel geht der Topf von selbst in die Kasse.
// Der Topf (BD6): Wer wirklich da ist, reagiert höchstens einmal am Tag: Münze, Beschimpfung, Spucke oder nichts. Zwei Quellen, beide nur gelesen:
//   Marktbesucher (marktreise.js): in seiner letzten Stunde vor der Heimreise, nach der letzten vollen Stunde. Gekauft wird nur zur vollen Stunde, also kann er danach nichts mehr ausgeben und die Münze ist sicher seine.
//     Wer erst im Dunkeln geht oder über Nacht bleibt, reagiert vor dem Abend (19 Uhr), dann nie mit einer Münze: Er könnte sein Gold noch brauchen. Der Barde schläft nachts.
//   Besucher der Halle der Toten (totenfans.js): höchstens HALLE am Tag bleiben stehen, zur Ankunftszeit aus ludus/unten/totenhalle-fans.js. Ihr Beutel ist nicht bekannt, ihr Opfer liegt in der Schale: nie eine Münze.
//   chancen(): 25 % Münze, 10 % Beschimpfung, 5 % Spucke, verschoben durch neues oder altes Lied, Sieg oder Niederlage, Herkunft (Ort, der im Lied besiegt wurde oder gewann) und Liebling. Schweigt der Barde, reagiert niemand.
//   Spielstand z.bd.r (fehlt, wenn leer): [[Besuch, Person, Tick, Art 0–3, Hundertstel]], von heute, dazu Münzen früherer Tage, solange der Besucher noch da ist.
//   daten(z).reaktion = [{besuch, person, t, art, g}] von heute, erst nach der Buchung. Markt: besuch = nr und person = pid wie in marktBesucher(). Halle: besuch = 't<Grab>.<i>' (nr und i aus gaeste()), person = 0.
//   Notausschalter ?bd6=0: niemand reagiert, was im Topf liegt, bleibt erhalten und kommt in die Kasse.
// Kosten: alle 100 Ticks ein paar Vergleiche; die Waffenkammer wird nur nach einem Kampf einmal durchgesehen. Notausschalter ?bd=0, ?bd1=0: keine Meldungen, der Abschnitt im Spielstand bleibt.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&](bd|bd1)=0(?![0-9])/.test(root.location.search||'')),AUS6=AUS||!!(root.location&&/[?&]bd6=0(?![0-9])/.test(root.location.search||'')),NODE=typeof module!=='undefined'&&module.exports;
var TAG=12000,TAKT=100,MAXL=12,MAXK=10,MAXT=12,MAXN=60,MAXTAGE=8,MAXALT=40,GROSS=100,RUHE=3,KNAPP=30,M31=2147483647;
var STUNDE=500,FRUEH=3200,ABEND=9500,SPAET=9700,HALLE=8,MAXR=80,TOPFTAG=1000,MUENZE=[20,80],REAKTION=['muenze','schimpf','spucke','nichts'];      // BD6: Uhrzeiten in Ticks des Tages, Gold in Hundertsteln
var RANG={gefallen:2,tat:2,waffenname:3,rekrut:3,annaehen:3,kopfverkauf:4,hahn:4,verkauf:4,kasse:4,langeweile:5};      // Kämpfe: 1
var STARK={geteilt:6,kopf:5,kehle:4,schaedel:3,glied:2},WERT={geteilt:9,kopf:8,kehle:7,schaedel:6,kill:5,verblutet:4,glied:3,umgehauen:1};
function CHR(){return root.AT3CHRONIK||(NODE?require('./kampfchronik.js'):null)}
function BAU(){return root.AT3BAU||(NODE?require('./bau.js'):null)}
function MR(){return root.AT3MARKTREISE||(NODE?require('./marktreise.js'):null)}
function TF(){return root.AT3TOTENFANS||(NODE?require('./totenfans.js'):null)}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function zahl(v,m){v=Math.floor(+v);return v>0?Math.min(v,m):0}
function txt(s,n){return typeof s==='string'?s.slice(0,n):''}
function obj(o){return !!o&&typeof o==='object'&&!Array.isArray(o)}
function name(s){s=txt(s,MAXN);return s==='Unbekannt'||s==='?'?'':s}
function tagVon(z){return Math.floor(z.tick/TAG)}

// ── Buch ──
function neu(z){var B={v:1,L:[],n:0,topf:0,tag:{d:tagVon(z),g:0,sch:0,sp:0},T:[],alt:[],still:-1,serie:0,m:null};B.m=marken(z);return B}
function start(z){return z.bd||(z.bd=neu(z))}
function istKampf(m){return m.sieg!==null}
// Eine Meldung aufnehmen: gibt ihre Nummer zurück, 0 = schon da oder abgeschaltet. Voll: der letzte Kampf und das Neueste bleiben, sonst fällt zuerst der niedrigste Rang, bei gleichem das Älteste.
// Rang 1 hat nur der letzte Kampf; ältere Kämpfe zählen beim Aufräumen wie Rang 3.
function melde(z,m){if(AUS||!z||!obj(m)||!m.id||!m.art)return 0;var B=start(z),L=B.L,i,q;for(i=0;i<L.length;i++)if(L[i].id===m.id)return 0;
 q={nr:++B.n,id:txt(String(m.id),80),tag:zahl(m.tag==null?tagVon(z):m.tag,1e9),art:txt(m.art,20),rang:ganz(m.rang,1,5)?m.rang:RANG[m.art]||5,titel:txt(m.titel,80),sieg:m.sieg===0||m.sieg===1||m.sieg===2?m.sieg:null,sk:zahl(m.sk,9),
  wir:leute(m.wir),die:leute(m.die).map(function(p,i){if(p[0]==='')p[0]='d'+i;return p}),taten:(m.taten||[]).slice(0,MAXT).map(function(t){return[wen(t[0]),wen(t[1]),txt(t[2],20),txt(t[3],24)]}),w:m.w||{}};
 if(q.art==='langeweile')B.L=L=L.filter(function(x){return x.art!=='langeweile'});
 L.push(q);while(L.length>MAXL)L.splice(weg(L),1);return q.nr}
function wen(k){return ganz(k,1,M31)?k:name(k==null?'':String(k))}
function leute(P){return(P||[]).slice(0,MAXK).map(function(p){return[ganz(p[0],0,M31)?p[0]:txt(String(p[0]==null?'':p[0]),40),name(p[1]),p[2]?1:0]})}
function weg(L){var letzter=-1,w=-1,wr=0,i,r;for(i=0;i<L.length;i++)if(istKampf(L[i]))letzter=i;
 for(i=0;i<L.length-1;i++){if(i===letzter)continue;r=istKampf(L[i])?3:L[i].rang;if(r>wr){wr=r;w=i}}return w<0?0:w}

// ── Kampf ──
function ausgang(o){if(typeof o.sieg==='function')return ganz(o.sg,0,1)?1:2;if(o.aus)return o.aus==='fang'||o.aus==='tot'?1:o.aus==='flucht'||o.aus==='zeit'?2:0;return o.sieg?1:o.sg===-1||o.sg===2?2:0}
function gegner(L){var R=[];(Array.isArray(L)?L:[]).forEach(function(x){if(typeof x==='string')x={name:x};if(!x)return;var n=name(x.name||x.g&&x.g.name);if(n)R.push([x.key==null?'':String(x.key),n,0])});return R}
function kampf(z,auftrag,ergebnis,kaempfer){var o=auftrag&&auftrag.ch;if(AUS||!z||!o||!o.art||!ergebnis)return 0;
 var C=CHR(),K=kaempfer||{},pid={},W={},wir=[],die=gegner(o.gg),T=[],leb=0,n=0,tierart=name(o.tier),sieg=ausgang(o),turnier=typeof o.sieg==='function',B=start(z);
 if(z.gla&&z.gla.per)for(var id in z.gla.per)for(var k in K)if(z.gla.per[id]===K[k])pid[k]=+id;
 function nenne(nm,tot){if(!nm)return;var i;for(i=0;i<die.length;i++)if(die[i][1]===nm&&die[i][3])return;for(i=0;i<die.length;i++)if(die[i][1]===nm&&(!tot||!die[i][2])){if(tot)die[i][2]=1;return}die.push(['',nm,tot?1:0])}      // Stelle 3 = steht mit seinem Zustand schon im Ergebnis
 (o.w||[]).forEach(function(e){if(e&&e.key!=null)W[e.key]=e;(e&&e.taten||[]).forEach(function(t){if(t&&t.wer&&!tierart)tierart=name(t.wer)})});
 (Array.isArray(o.gg)?o.gg:[]).forEach(function(x){if(x&&x.kind&&x.kind!=='human'&&!tierart)tierart=name(x.kind)});
 var eigen=[];ergebnis.einheiten.forEach(function(e){var k=K[e.key],g=e.g||k&&k.g||{},nm=name(g.name);if(k){eigen.push({e:e,g:g,p:[pid[e.key]||String(e.key),nm,e.tot?1:0]});return}
  for(var i=0;i<die.length;i++)if(die[i][0]===String(e.key)){die[i][2]=e.tot?1:0;die[i][3]=1;return}if(nm)die.push([String(e.key),nm,e.tot?1:0,1])});      // die Arena schickt auch die Gegner mit, oft ohne ihre Daten: Name dann aus dem Angebot
 function heisst(e){var k=K[e.key],d;if(k||e.g)return name((e.g||k.g||{}).name);d=die.filter(function(q){return q[0]===String(e.key)})[0];return d?d[1]:''}
 var meine={};eigen.forEach(function(x){meine[x.p[1]]=1});
 if(turnier&&sieg===1)eigen.sort(function(a,b){return(o.sieg(b.e.key)?1:0)-(o.sieg(a.e.key)?1:0)});
 eigen.forEach(function(x,i){(turnier&&i?die:wir).push(x.p);if(!x.e.tot&&!(turnier&&i)){leb+=Math.max(0,Math.min(100,+x.e.leben||0));n++}});
 // Taten: eigene und (nur in der Arena mitgeschickt) die der Gegner; danach die Töter der eigenen Toten, soweit sie noch fehlen
 ergebnis.einheiten.forEach(function(e){var x=W[e.key],k=K[e.key],nm=heisst(e);if(!nm||!x||!Array.isArray(x.taten))return;
  x.taten.forEach(function(t){if(!t||!WERT[t.art]||!name(t.opfer))return;T.push({k:String(e.key),t:[nm,name(t.opfer),t.art,txt(t.waffe,24)],s:zahl(t.sek,1e6),tot:t.tot?1:0});if(k&&!turnier)nenne(name(t.opfer),t.tot)})});
 eigen.forEach(function(x){if(!x.p[2])return;var u=W[x.e.key]||{},tn=name(u.toeter);if(!tn||T.some(function(q){return q.tot&&q.t[1]===x.p[1]}))return;
  T.push({o:x.p[0],t:[tn,x.p[1],C?C.todesart({g:x.g},x.e.ursache):'kill',txt(u.waffe,24)],s:1e7,tot:1});if(!meine[tn])nenne(tn,0)});
 if(o.tier&&!die.length)die.push(['',name(o.tier),o.aus==='tot'?1:0]);
 T.sort(function(a,b){return a.s-b.s});while(T.length>MAXT){var w=0;for(var i=1;i<T.length;i++)if(WERT[T[i].t[2]]<=WERT[T[w].t[2]])w=i;T.splice(w,1)}
 if(!turnier)B.serie=sieg===1?Math.max(0,B.serie)+1:sieg===0?Math.min(0,B.serie)-1:0;      // im Turnier gewinnt immer ein eigener
 die.forEach(function(d,i){if(d[0]==='')d[0]='d'+i});
 // Namen → Kennungen: der Täter über seinen Schlüssel, das Opfer auf der anderen Seite, bei Gleichnamigen zuerst der mit dem passenden Zustand
 function such(P,nm,tot){var A=P.filter(function(p){return p[1]===nm}),b=A.filter(function(p){return p[2]===tot})[0]||A[0];return b?b[0]:null}
 function kenn(q){var x=q.k!=null&&eigen.filter(function(e){return String(e.e.key)===q.k})[0],wv=x&&wir.indexOf(x.p)>=0,ta=x?x.p[0]:q.k!=null?q.k:such(die,q.t[0],0)||such(wir,q.t[0],0),op=q.o||such(wv?die:wir,q.t[1],q.tot)||such(wv?wir:die,q.t[1],q.tot);return[ta||q.t[0],op||q.t[1],q.t[2],q.t[3]]}
 var Z={leb:n?Math.round(leb/n):0,n:eigen.length};if(!turnier&&sieg===1&&n&&Z.leb<=KNAPP)Z.knapp=1;if(tierart)Z.tier=tierart;if(turnier)Z.eigene=1;else Z.serie=B.serie;if(o.aus)Z.aus=txt(o.aus,20);
 var titel=txt(o.kampf,80),nr=melde(z,{id:'k:'+o.art+':'+auftrag.id,tag:o.tag,art:o.art,rang:1,titel:titel,sieg:sieg,sk:o.skulls,wir:wir,die:die,taten:T.map(kenn),w:Z});if(!nr)return 0;B.m.wk=1;
 // die stärkste Tat als zweites Lied, außer am eigenen Toten (der kommt aus dem Totenbuch)
 var S=null;T.forEach(function(q){if(STARK[q.t[2]]&&(q.tot||q.t[2]==='glied')&&!(q.tot&&meine[q.t[1]])&&(!S||STARK[q.t[2]]>STARK[S.t[2]]||STARK[q.t[2]]===STARK[S.t[2]]&&q.tot>S.tot))S=q});
 if(S&&!tierart){var fuer=!!meine[S.t[0]],finde=function(nm,tot){var P=wir.concat(die).filter(function(p){return p[1]===nm})[0];return[P?P[0]:'',nm,tot]},ta=finde(S.t[0],0),op=finde(S.t[1],S.tot);
  melde(z,{id:'t:'+o.art+':'+auftrag.id,tag:o.tag,art:'tat',titel:titel,sieg:null,sk:o.skulls,wir:[fuer?ta:op],die:[fuer?op:ta],taten:[[ta[0]||'d0',op[0]||'d0',S.t[2],S.t[3]]],w:{tot:S.tot}})}
 return nr}

// ── Ereignisse ──
function hof(z){var h=z.gla&&z.gla.hu;return h&&!h.roh&&Array.isArray(h.tot)?h.tot:[]}
function kz(e){return e?e.tag+'|'+e.name:''}
// Was es jetzt schon gibt, gilt als erzählt
function marken(z){var a=z.gla||{},K=z.kpf&&z.kpf.log||[],S=z.wv&&z.wv.log||[],H=hof(z);return{t:z.tick,tb:z.tb&&z.tb.t?z.tb.t.length:-1,ei:a.eiq?a.eiq.n|0:0,kp:K.length?String(K[0].id):'',st:S.length?String(S[0].id):'',ha:kz(H[H.length-1]),
 g:z.bau&&z.bau.gold<=0?0:1,wk:0,wn:[],lt:tagVon(z)}}
function neueste(L,f,marke){var R=[];for(var i=0;i<L.length&&f(L[i])!==marke;i++)R.unshift(L[i]);return R}      // L: neueste zuerst; zurück: älteste zuerst
function ereignisse(z,B){var a=z.gla,m=B.m,d=tagVon(z),n0=B.n,ich=function(p,tot){var r=a.per[p];return[[p|0,r&&r.g?r.g.name:'',tot||0]]};
 // Gefallene: w {ort, ursache (Art der Tat), z:[Kämpfe, Siege, Kills], alter}. Zurückgelassene (Nachtarbeit) haben die Art 'verschollen'
 var T=z.tb&&z.tb.t||[],C=CHR();if(m.tb<0||m.tb>T.length)m.tb=T.length;
 for(;m.tb<T.length;m.tb++){var e=T[m.tb];if(e.fw)continue;var art=e.u==='Left behind'?'verschollen':C?C.todesart({g:{}},e.u):'kill',moe=art==='verschollen'?'':name(e.m);
  melde(z,{id:'tot:'+e.nr,tag:e.t,art:'gefallen',titel:e.k,sk:e.s,wir:[[e.p|0,e.n,1]],die:moe?[['d0',moe,0]]:[],taten:moe?[['d0',e.p|0||e.n,art,e.w]]:[],w:{ort:txt(e.o,80),ursache:art,z:Array.isArray(e.z)?e.z.slice(0,3):[0,0,0],alter:zahl(e.al,200)}})}
 // Waffe bekommt ihren Namen (Stufe 2): w {name, def}. Nur nach einem Kampf nachsehen
 if(m.wk){m.wk=0;(z.wk&&z.wk.teile||[]).forEach(function(s){var h=s.story;if(!h||!h.name||!h.events||m.wn.indexOf(String(s.id))>=0||!h.events.some(function(v){return v.key==='stage.2'&&v.day>=d-1}))return;m.wn.push(String(s.id));if(m.wn.length>40)m.wn.shift();
   var o=h.owner!=null&&(h.owners||[]).filter(function(x){return x.id===h.owner})[0];melde(z,{id:'waffe:'+s.id,art:'waffenname',titel:h.name,wir:o?[[o.id,o.name,0]]:[],w:{name:txt(h.name,80),def:txt(s.def,24),kills:zahl(h.kills,1e6)}})})}
 // Neue Leute: w {rekrut:1, alter, ort} oder {gekauft:1}. Dieselbe Regel wie ludus/bericht.js: ein Kauf ist genau {tick, ok, id, name}
 (a.meld||[]).forEach(function(x){if(!x||!x.ok||!(x.tick>=m.t&&x.tick<=z.tick)||!ganz(x.id,1,M31)||!a.per[x.id])return;var rk=!!x.rk;
  if(!rk&&(!x.name||Object.keys(x).some(function(k){return['tick','ok','id','name'].indexOf(k)<0})))return;
  melde(z,{id:'neu:'+x.id,art:'rekrut',titel:x.name,wir:[[x.id,x.name,0]],w:rk?{rekrut:1,alter:zahl(x.alter,200),ort:txt(x.ort,80)}:{gekauft:1}})});
 // Operationssaal: wir = [Empfänger, Spender]; w {op:'annaehen'|'nachnaehen', aus: Ausgang aus 1.0}
 var q=a.eiq;if(!q)m.ei=0;if(q&&(q.n|0)!==m.ei){m.ei=q.n|0;if(q.ok&&(q.art==='annaehen'||q.art==='nachnaehen'))melde(z,{id:'naht:'+z.tick,art:'annaehen',titel:'',wir:q.pids.reduce(function(L,p){return L.concat(ich(p))},[]),w:{op:q.art,aus:txt(q.ausgang,20)}})}
 // Kopf verkauft: die = der Kopf; w {gold, wer}
 var K=z.kpf&&z.kpf.log||[];neueste(K,function(x){return String(x.id)},m.kp).forEach(function(x){melde(z,{id:'kopf:'+x.id,tag:x.tag,art:'kopfverkauf',titel:x.n,die:[['',x.n,1]],w:{gold:zahl(x.gold,1e9),wer:name(x.wer)}})});m.kp=K.length?String(K[0].id):m.kp;
 // Hahn gefallen: w {hahn, durch}
 var H=hof(z).slice().reverse();neueste(H,kz,m.ha).forEach(function(x){melde(z,{id:'hahn:'+kz(x),tag:x.tag,art:'hahn',titel:x.name,w:{hahn:name(x.name),durch:name(x.toeter)}})});m.ha=H.length?kz(H[0]):m.ha;
 // Großer Verkauf am Stand: w {gold, def, name, wer}
 var S=z.wv&&z.wv.log||[];neueste(S,function(x){return String(x.id)},m.st).forEach(function(x){if(!(x.gold>=GROSS))return;melde(z,{id:'stand:'+x.tag+':'+x.id,tag:x.tag,art:'verkauf',titel:x.sn||'',w:{gold:zahl(x.gold,1e9),def:txt(x.def,24),name:txt(x.sn,80),wer:name(x.name)}})});m.st=S.length?String(S[0].id):m.st;
 var g=z.bau&&z.bau.gold<=0?0:1;if(!g&&m.g)melde(z,{id:'leer:'+z.tick,art:'kasse',titel:'',w:{}});m.g=g;
 B.L.forEach(function(x){if(x.art!=='langeweile'&&x.tag>m.lt)m.lt=x.tag});if(B.n===n0&&d-m.lt>=RUHE){melde(z,{id:'ruhe:'+d,art:'langeweile',titel:'',w:{tage:RUHE}});m.lt=d}
 m.t=z.tick+1}
// Neuer Spieltag: der alte kommt in die Tagessummen, wenn etwas los war
function tageswechsel(z,B){var d=tagVon(z),t=B.tag;if(t.d===d)return;leeren(z,B);aufheben(z,B,d);if(t.g||t.sch||t.sp){B.T.push(t);while(B.T.length>MAXTAGE)B.T.shift()}B.tag={d:d,g:0,sch:0,sp:0};if(B.still>=0&&B.still!==d)B.still=-1}
function schritt(z){if(AUS||!z||z.tick%TAKT||!z.gla||!z.gla.platz)return;var B=start(z);if(z.tick-B.m.t>2*TAKT)B.m=marken(z);      // war abgeschaltet: nichts nachholen
 tageswechsel(z,B);ereignisse(z,B);if(!AUS6)publikum(z,B)}

// ── Der Topf (BD6) ──
function hash(s){var h=0x811c9dc5;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);return(h^h>>>13)>>>0}      // wie totenhalle-fans.js
function wurf(z,d,wer,was){var h=hash((z.seed>>>0)+'|bd6|'+d+'|'+wer+'|'+was);h=Math.imul(h^h>>>16,0x45d9f3b);return(h^h>>>16)>>>0}
function leeren(z,B){var g=Math.floor(B.topf/100);if(!g)return;B.topf-=g*100;if(!z.bau)z.bau=BAU().neu();z.bau.gold+=g;z.bau.zaehler=(z.bau.zaehler|0)+1}
// Neuer Tag: von gestern bleiben nur Münzen derer, die noch da sind (Gäste des Malers), damit niemand über mehrere Tage mehr gibt, als er hat
function aufheben(z,B,d){if(!B.r)return;var da={};(z.mr&&z.mr.L||[]).forEach(function(e){da[e.nr]=1});B.r=B.r.filter(function(e){return Math.floor(e[2]/TAG)===d||e[4]>0&&da[e[0]]});if(!B.r.length)delete B.r}
// Worüber singt er? Der letzte Kampf der letzten zwei Tage, sonst das neueste Ereignis, sonst null (altes Zeug)
function thema(B,d){var k=null,e=null;B.L.forEach(function(m){if(m.art==='langeweile'||d-m.tag>2)return;if(istKampf(m))k=m;else e=m});return k||e}
// Prozente [Münze, Beschimpfung, Spucke]. m = Meldung, d = Tag, wer = {ort: Name des Heimatorts, fan: Personennummer des Lieblings oder des besuchten Toten}
function chancen(m,d,wer){var a=25,b=10,c=5;
 if(!m){a-=8;b+=4;c+=1}else{if(d-m.tag<=1)a+=4;if(m.sieg===1){a+=4;b-=2}else if(m.sieg===0){a-=6;b+=5;c+=2}
  if(wer.ort&&(m.art==='fremd'||m.art==='ueberfall')&&m.titel.slice(-wer.ort.length-1)===' '+wer.ort){if(m.sieg===1){a-=18;b+=20;c+=10}else if(m.sieg===0){a+=20;b-=8;c-=4}}
  var p=wer.fan&&m.wir.filter(function(q){return q[0]===wer.fan})[0];if(p){if(p[2]){a-=12;b+=15;c+=8}else if(m.sieg!==0)a+=20}}
 return[Math.max(2,a),Math.max(2,b),Math.max(1,c)]}
// Eine Reaktion würfeln und im selben Zug buchen. rest = Hundertstel, die er höchstens geben kann
function reagiere(z,B,d,besuch,person,wer,rest){var C=(typeof AT3MASSNAHMEN!=='undefined'?AT3MASSNAHMEN.hebel(z,'musik.chancen',chancen(thema(B,d),d,wer)):chancen(thema(B,d),d,wer)),x=wurf(z,d,besuch,1)%100,a=x<C[0]?0:x<C[0]+C[1]?1:x<C[0]+C[1]+C[2]?2:3,g=0;
 if(a===0){g=Math.min(MUENZE[0]+wurf(z,d,besuch,2)%(MUENZE[1]-MUENZE[0]+1),rest,TOPFTAG-B.tag.g);if(g<MUENZE[0]){g=0;a=3}}
 B.topf+=g;B.tag.g+=g;if(a===1)B.tag.sch++;if(a===2)B.tag.sp++;(B.r||(B.r=[])).push([besuch,person,z.tick,a,g])}
// Wann ist ein Marktbesucher heute dran? [Tick, Münze möglich] oder null
function wann(z,b,d,M){var um=M.aufenthalt({k:b.ort,pid:b.pid},b.an).um,kauf=Math.ceil(um/STUNDE)*STUNDE,H=Math.floor((b.ab-1)/STUNDE)*STUNDE,h=wurf(z,0,b.nr,3),t=H+TAKT*(h%Math.ceil((b.ab-H)/TAKT)),u=t%TAG;
 if(Math.floor(t/TAG)===d&&u>=FRUEH&&u<=SPAET)return t>=kauf?[t,1]:null;t=d*TAG+ABEND+TAKT*(h%3);return t>=kauf&&t<b.ab?[t,0]:null}
// Wer aus der Halle der Toten bleibt heute stehen? Einmal je Tag aus der Zählung von TH8, nichts im Spielstand
var HG={key:'',L:[]};
function halle(z,d){var F=TF(),T=z.tb&&z.tb.t,f=z.tb&&z.tb.f;if(!F||F.AUS||!f||f.d!==d||!f.n)return[];var key=(z.seed>>>0)+'|'+d+'|'+f.n+'|'+f.g+'|'+T.length;if(HG.key===key)return HG.L;
 var L=F.gaeste(z.seed>>>0,d,T,{}),n={},E={};L.forEach(function(g){n[g.nr]=(n[g.nr]|0)+1});T.forEach(function(e){E[e.nr]=e});
 L=L.map(function(g){var id='t'+g.nr+'.'+g.i;return{id:id,t:d*TAG+Math.min(SPAET,Math.ceil(ankunft(d,g,n[g.nr])/TAKT)*TAKT),fan:E[g.nr].p|0,w:wurf(z,d,id,4)}}).sort(function(a,b){return a.w-b.w||(a.id<b.id?-1:1)}).slice(0,HALLE);
 HG={key:key,L:L};return L}
function ankunft(d,g,n){return g.gr?Math.round((9+hash(d+'|'+g.nr+'|gr')%800/100)*STUNDE)+g.i*12:Math.round((7+12*(g.i+.15+.7*(hash(d+'|'+g.nr+'|'+g.i)%997/997))/Math.max(1,n))*STUNDE)}      // dieselbe Zeit wie im Bild (totenhalle-fans.js ankunft, Test vergleicht)
function publikum(z,B){var d=tagVon(z),u=z.tick%TAG,M;if(u<FRUEH||u>SPAET||B.still===d)return;var R=B.r||[],heute={},gab={};R.forEach(function(e){if(Math.floor(e[2]/TAG)===d)heute[e[0]]=1;gab[e[0]]=(gab[e[0]]|0)+e[4]});
 function voll(){return(B.r||[]).length>=MAXR}
 if(z.mr&&z.mr.L.length&&(M=MR()))M.marktBesucher(z).forEach(function(b){if(b.stand!==1||heute[b.nr]||voll())return;var w=wann(z,b,d,M);if(!w||z.tick<w[0]||z.tick>=b.ab||!M.amMarkt(z,b.nr))return;
  reagiere(z,B,d,b.nr,b.pid,{ort:b.ortName,fan:b.fav?b.fav.id:0},w[1]?b.beutel*100-(gab[b.nr]|0):0)});
 halle(z,d).forEach(function(g){if(z.tick>=g.t&&!heute[g.id]&&!voll())reagiere(z,B,d,g.id,0,{ort:'',fan:g.fan},0)})}

// ── Befehle ──
var ARTEN={bardeTopf:function(w){return obj(w)},bardeStill:function(w){return obj(w)&&(w.an===0||w.an===1)}};
function befehl(z,art,w){var B=!AUS&&z.bd;if(AUS||!z.gla||!z.gla.platz)return;if(art==='bardeStill'){B=start(z);B.still=w.an?tagVon(z):-1;return}
 if(B)leeren(z,B)}

// ── Auskunft (weltkern.js: KERN.leute({frage:'barde'}) → antwort.barde). L: älteste zuerst; letzter = Nummer des letzten Kampfs, 0 = noch keiner; reaktion: heute schon Gebuchtes (BD6) ──
function daten(z){var B=!AUS&&z&&z.bd;if(!B)return null;var l=0,d=tagVon(z);B.L.forEach(function(m){if(istKampf(m))l=m.nr});return kopie({L:B.L,n:B.n,letzter:l,topf:B.topf,tag:B.tag,T:B.T,alt:B.alt,still:B.still===tagVon(z)?1:0,reaktion:AUS6?[]:(B.r||[]).filter(function(e){return Math.floor(e[2]/TAG)===d}).map(function(e){return{besuch:e[0],person:e[1],t:e[2],art:REAKTION[e[3]],g:e[4]}})})}

// ── Fingerabdruck und Spielstand ──
function abdruck(B,f){f(-7731);var s=JSON.stringify(stand(B)),h=0x811c9dc5;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);f(h)}
// m.ei bleibt draußen: auch die Quittung a.eiq steht nur im Speicher und zählt nach dem Laden wieder ab 1
function stand(B){var d=kopie({v:1,L:B.L,n:B.n,topf:B.topf,tag:B.tag,T:B.T,alt:B.alt,still:B.still,serie:B.serie,m:B.m});delete d.m.ei;if(B.r&&B.r.length)d.r=kopie(B.r);return d}
function okL(L,n,f){return Array.isArray(L)&&L.length<=n&&L.every(f)}
function okP(p){return Array.isArray(p)&&p.length===3&&(ganz(p[0],0,M31)||typeof p[0]==='string'&&p[0].length<=40)&&typeof p[1]==='string'&&p[1].length<=MAXN&&ganz(p[2],0,1)}
function okTag(t){return obj(t)&&['d','g','sch','sp'].every(function(k){return ganz(t[k],0,1e9)})}
function okM(m,n){return obj(m)&&ganz(m.nr,1,n)&&typeof m.id==='string'&&!!m.id&&m.id.length<=80&&ganz(m.tag,0,1e9)&&typeof m.art==='string'&&!!m.art&&m.art.length<=20&&ganz(m.rang,1,5)&&typeof m.titel==='string'&&m.titel.length<=80&&
 (m.sieg===null||ganz(m.sieg,0,2))&&ganz(m.sk,0,9)&&okL(m.wir,MAXK,okP)&&okL(m.die,MAXK,okP)&&okL(m.taten,MAXT,function(t){return Array.isArray(t)&&t.length===4&&t.every(function(s,i){return typeof s==='string'&&s.length<=MAXN||i<2&&ganz(s,1,M31)})})&&obj(m.w)&&JSON.stringify(m.w).length<=600}
function okR(e){return Array.isArray(e)&&e.length===5&&(ganz(e[0],1,M31)||typeof e[0]==='string'&&/^t\d+\.\d+$/.test(e[0])&&e[0].length<=24)&&ganz(e[1],0,M31)&&ganz(e[2],0,M31)&&ganz(e[3],0,3)&&ganz(e[4],0,MUENZE[1])}
function okMarken(m){return obj(m)&&ganz(m.t,0,M31)&&ganz(m.tb,-1,1e9)&&['kp','st','ha'].every(function(k){return typeof m[k]==='string'})&&ganz(m.g,0,1)&&ganz(m.wk,0,1)&&ganz(m.lt,0,1e9)&&okL(m.wn,40,function(s){return typeof s==='string'})}
// Kaputte Meldungen fallen einzeln weg; fehlt die Merkstelle, gilt alles Vorhandene als erzählt (z.tick 0 zwingt schritt dazu); ein unlesbares Buch beginnt neu (null)
function ausStand(d){if(!obj(d)||d.v!==1||!ganz(d.n,0,M31))return null;d=kopie(d);var r=(Array.isArray(d.r)?d.r:[]).filter(okR).slice(-MAXR);
 var B={v:1,L:(Array.isArray(d.L)?d.L:[]).filter(function(m){return okM(m,d.n)}).slice(-MAXL),n:d.n,topf:ganz(d.topf,0,1e9)?d.topf:0,tag:okTag(d.tag)?d.tag:{d:0,g:0,sch:0,sp:0},T:(Array.isArray(d.T)?d.T:[]).filter(okTag).slice(-MAXTAGE),
  alt:(Array.isArray(d.alt)?d.alt:[]).filter(function(s){return ganz(s,0,M31)||typeof s==='string'&&s.length<=40}).slice(-MAXALT),still:ganz(d.still,-1,1e9)?d.still:-1,serie:ganz(d.serie,-1e6,1e6)?d.serie:0,
  m:okMarken(d.m)?Object.assign(d.m,{ei:0}):{t:-M31,tb:-1,ei:0,kp:'',st:'',ha:'',g:1,wk:0,wn:[],lt:0}};if(r.length)B.r=r;return B}

var P={AUS:AUS,AUS6:AUS6,HALLE:HALLE,TOPFTAG:TOPFTAG,chancen:chancen,thema:thema,ankunft:ankunft,RANG:RANG,MAXL:MAXL,GROSS:GROSS,ARTEN:ARTEN,melde:melde,kampf:kampf,schritt:schritt,befehl:befehl,daten:daten,abdruck:abdruck,stand:stand,ausStand:ausStand};
if(NODE)module.exports=P;else root.AT3BARDE=P;
})(typeof self!=='undefined'?self:this);
