// WAS DIE DATEI TUT: „The Beast Question“, die große Entscheidung von Quintus über die Tierturniere (AT3 Schritt TK15, TIERTURNIER_FAHRPLAN.md). Phase TK beim Komitee (komitee.js, Schnittstelle Teil 1). Weltkern, nichts zu sehen.
// Drei Wege: champ (One Big Beast: ein Tier bekommt jeden Termin) · kind (One Kind of Trouble: alle Tiere einer Art üben, das beste ausgeruhte fährt) · lie (nichts tun, das Thema ruht 30 Tage).
// Wann: nach dem ersten eigenen Tierturnier, ab zwei Tieren, FRUEH bis SPAET Tage vor The Ark. So liegen immer ein Last Beast Standing und das Finale darin, und alles passt in 30 Tage samt Heimweg.
// Was Quintus im Ziel tut: üben lassen, bis RUHE Tage vor der Abfahrt, dann ruhen (tkPlan, Tage mit Herkunft „ziel“, Tage des Spielers gehen vor) · am Abfahrtstag anmelden (tkMeld) · wer bis zum Abend (ABEND) nicht selbst
//  gekämpft hat, für den kämpft er (tkKampf, Handtuch Fair oder die Wahl des Spielers). Nie No towel oder Late, nie ein Verkauf, nie Gold. Gerechnet wird in tierstall.js, tierturnier.js, tiertraining.js und tierwaage.js, hier nichts davon noch einmal.
// Verzicht: gilt über Hüllen um vorhandene Funktionen, nur solange das Ziel läuft. Es wird kein Schalter umgelegt, darum steht am Ende von selbst alles wie vorher, auch nach dem Laden.
//  Tiere des Ziels: keine Hatz, keine Fighting Pit, keine Fuhre, kein Verkauf (Take it down gibt sie jeden Tag frei) · champ: alle anderen fahren zu keinem Tierturnier · kind: andere Arten üben nicht, gehen nicht in die Grube und fahren nicht.
// Ehrlich: BOOKED ist nur der Zuwachs, den tiertraining.js diesen Tieren selbst eingetragen hat (Übungskampf und Turniertag). Gelesen wird direkt vor und nach dem Eintragen, er liegt sofort in ziel.d. Hähne lernen im Turnier über den Hahnenhof, das zählt nicht mit.
//  Kämpfe, Preisgeld und Tote kommen aus dem Turnierstand und sind MEASURED. Preisgeld zählt, wenn der Karren daheim ist. Tote stehen neben Siegen auf derselben Achse und werden nie in Gold umgerechnet. Vorher Gesagtes ist OUR GUESS.
// ziel.d = {a: Tag von The Ark, s: Art, m: [Kennungen], h: Name, b: gebuchter Zuwachs (Promille, Summe), k: Verlauf je Tag 6 Zeichen (Tag, Gelerntes, Gesundheit zur Basis 36), q: zuletzt gezähltes Turnier, w: [Siege, Kämpfe, Gold, Tote],
//  p: Termin des Plans, v: Abfahrt (negativ: an dem Tag weiterplanen), f: Termin, dessen Schild schon hängt, l: letzter Termin mit Bericht, r: Tag des Zwischenstands, g: Grund des Endes, x: Todestag}
// tierwaage.js lädt diese Datei nur für sich (root.AT3TIERWAAGE bleibt, wie es war), damit Kalender und Turnier mit und ohne Komitee gleich rechnen.
// Kosten: ohne eigenes Turnier ein Blick je Tag; Tiere gezählt nur in der Fragezeit, gerechnet beim Öffnen. Im Ziel ein Blick je Übungstakt. Kein Math.random. Zahlen sind Vorschläge (Regel 11), gemessen mit tools/tk15-welt.cjs (RUHE 1, 2 und 3: Drei ist bei Hund, Bär und Rind am besten, bei Katzen gleich, nur bei Hähnen kostet es etwas).
// Notausschalter ?tk15=0: Thema weg, ein laufendes Ziel ruht samt Verzicht. ?tk=0: ein laufendes Ziel endet um Mitternacht mit Begründung.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,SUCH=root.location&&root.location.search||'',KO=root.AT3KOMITEE;if(!KO)return;
var AUS=/[?&]tk(15)?=0(?![0-9])/.test(SUCH),TAG=12000,FRUEH=25,SPAET=16,RUHETAGE=30,RUHE={champ:3,kind:3},ABEND=3000,PUFFER=600,MINI=60,MEHR=12,VOR=14,TUCH=35,ZEIGE=3;
var ARTEN=['hund','katze','baer','rind','hahn'],GEH={};
function hol(g,f){if(root[g])return root[g];if(NODE){try{return require('../'+f)}catch(e){return null}}if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+SUCH)}catch(e){}}return root[g]||null}
function ST(){return hol('AT3TIERSTALL','tierstall.js')}
function TU(){return hol('AT3TIERTURNIER','tierturnier.js')}
function KT(){return hol('AT3TIERTERMINE','tierturnier-termine.js')}
function BT(){return hol('AT3TIERTRAINING','tiertraining.js')}
var WAAGE=null;function WG(){if(!WAAGE){var da=root.AT3TIERWAAGE;WAAGE=da||hol('AT3TIERWAAGE','tierwaage.js');if(!da)delete root.AT3TIERWAAGE}return WAAGE}
function heute(z){return Math.floor(z.tick/TAG)}
function eigen(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function rund(x,n){var f=Math.pow(10,n||0);return Math.round(x*f)/f}
function pct(x){return Math.max(0,Math.min(100,Math.round(100*x)))}
function roh(id){return id.slice(0,7)==='t:hahn:'?id.slice(7):id.slice(2)}
function zwei(n){return('0'+Math.max(0,Math.min(1295,Math.round(n))).toString(36)).slice(-2)}
function nenn(x){return String(x.name||'?').replace(/[.{}]/g,'').slice(0,20)||'?'}
function lauf(z){var T=z.tkt;return T&&!T.roh&&T.st?T:null}
function arkTag(d){var K=KT(),x=d,p,i;for(i=0;i<5;i++){x=K.naechster(x);p=K.platz(x);if(!p)return -1;if(p.form==='ark')return x;x++}return -1}

// ── Das laufende Ziel und für wen welcher Verzicht gilt ──
function ziel(z){var L=z&&z.ko&&z.ko.ziele,i;if(AUS||!L)return null;for(i=0;i<L.length;i++)if(L[i].phase==='TK'&&L[i].d&&L[i].d.m)return L[i];return null}
function mein(Z,id){return !!Z&&Z.d.m.indexOf(id)>=0}
function arten(z){var K=z.gla&&z.gla.zaehler|0,k=z.tick+':'+K;if(arten.z!==z||arten.k!==k){arten.z=z;arten.k=k;arten.m={};BT()._alle(z).forEach(function(o){arten.m[(o.h?'t:hahn:':o.e?'h:':'t:')+o.id]=o.srt})}return arten.m}
function fremd(z,Z,id){return !!Z&&Z.weg==='kind'&&!mein(Z,id)&&arten(z)[id]!==Z.d.s}      // andere Art auf dem Weg kind
function tabu(z,Z,id){return !!Z&&!mein(Z,id)&&(Z.weg==='champ'||fremd(z,Z,id))}      // fährt zu keinem Tierturnier
function still(z,feld,f){var M=z[feld],m=M&&M.m,r=f();if(z[feld]){if(m)z[feld].m=m;else if(!M)z[feld].m=null}return r}      // eigener Befehl: die Quittung der Seite des Spielers bleibt, wie sie war
// Hatz und Verkauf fragen im Tierstall nach dem Tag, bis zu dem ein Tier fort ist (Feld w). Für die Dauer der Frage gelten die Tiere des Ziels als fort
function alsFort(z,Z,bis,f){var S=z.tks,T,alt={},r;if(!S)S=z.tks={tag:heute(z),t:{},q:[]};else if(S.roh||!S.t)return f();T=S.t;Z.d.m.forEach(function(id){if(eigen(T,id)){alt[id]=T[id].w;T[id].w=Math.max(T[id].w,bis)}else{alt[id]=null;T[id]={p:null,kd:-1,w:bis}}});
 try{r=f()}finally{for(var id in alt)if(alt[id]===null)delete T[id];else T[id].w=alt[id];if(!Object.keys(T).length&&!S.q.length&&!S.ehre&&!S.erben)z.tks=null}return r}
function huelle(o,name,f){if(!o||typeof o[name]!=='function'||o[name].tk15)return;var alt=o[name];o[name]=function(){return f.call(this,alt,arguments)};o[name].tk15=1}
function huellen(da){var B=da?root.AT3TIERTRAINING:BT(),S=da?root.AT3TIERSTALL:ST(),T=da?root.AT3TIERTURNIER:TU();if(AUS)return;
 huelle(B,'schritt',function(alt,a){return zaehle(a[0],null,function(){return alt.apply(B,a)})});
 huelle(B,'turnier',function(alt,a){return zaehle(a[0],a[1],function(){return alt.apply(B,a)})});
 huelle(B,'ruht',function(alt,a){var Z=ziel(a[0]),id='t:'+a[1];return !!Z&&(mein(Z,id)||fremd(a[0],Z,id))||alt.apply(B,a)});      // fragt nur die Fighting Pit
 huelle(S,'dran',function(alt,a){return mein(ziel(a[0]),a[1])?1:alt.apply(S,a)});
 huelle(S,'fort',function(alt,a){return alt.apply(S,a)||(fremd(a[0],ziel(a[0]),a[1])?1:0)});      // fragen Sandgrube und Rennstall
 huelle(S,'plan',function(alt,a){var L=alt.apply(S,a),d=heute(a[0]);if((!L[0]||L[0].tag!==d)&&fremd(a[0],ziel(a[0]),a[1]))L.unshift({tag:d,was:'rest',von:'ziel'});return L});
 huelle(S,'hatz',function(alt,a){var Z=ziel(a[0]);return Z?alsFort(a[0],Z,a[2],function(){return alt.apply(S,a)}):alt.apply(S,a)});
 huelle(S,'sperrt',function(alt,a){var Z=ziel(a[0]);return Z?alsFort(a[0],Z,heute(a[0]),function(){return alt.apply(S,a)}):alt.apply(S,a)});
 huelle(S,'befehl',function(alt,a){var z=a[0],w=a[2];if(a[1]==='tkPlan'&&w.tage.some(function(t){return t.was==='fight'})&&tabu(z,ziel(z),w.id)){absage(z,'tksM',w);return}return alt.apply(S,a)});
 huelle(T,'befehl',function(alt,a){var z=a[0],w=a[2],Z=a[1]==='tkMeld'&&ziel(z);if(Z&&w.ids.some(function(id){return tabu(z,Z,id)}))return absage(z,'tktM',w);return alt.apply(T,a)});
 huelle(T,'meldeAn',function(alt,a){var z=a[0],o=a[1],Z=ziel(z);if(Z&&o&&o.ids&&o.ids.some(function(id){return tabu(z,Z,id)}))return{ok:0,grund:'busy'};return alt.apply(T,a)});
 huelle(T,'kann',function(alt,a){return a[2]&&tabu(a[0],ziel(a[0]),a[2].id)?'busy':alt.apply(T,a)});
 huelle(T,'schritt',function(alt,a){var r=alt.apply(T,a);abends(a[0]);return r})}
function absage(z,feld,w){var M=z[feld]||(z[feld]={n:0,m:null});M.n++;M.m={n:M.n,q:w.q,ok:0,grund:'busy',zahl:0};return M.m}

// ── BOOKED: was tiertraining.js einträgt ── vor und nach dem Eintragen lesen, nur bei fälligen Kämpfen eines Tiers aus dem Ziel
function rest(z,id){var r=roh(id),B=z.gla&&z.gla.bt,o;if(id.slice(0,7)!=='t:hahn:')return B&&!B.roh&&eigen(B.t,r)?B.t[r].rest:1000;o=BT()._alle(z).filter(function(x){return x.h&&x.id===r})[0];return o?o.h.rest:null}
function zaehle(z,nur,f){var Z=ziel(z),L=[],P,r;if(Z){if(nur!=null)L=Z.d.m.filter(function(id){return roh(id)===nur});
  else if(z.tick%20===0&&(P=z.gla&&z.gla.bt&&z.gla.bt.p)&&P.some(function(p){return !p.e&&!p.x&&z.tick>=p.bis}))L=Z.d.m.filter(function(id){return P.some(function(p){return !p.e&&!p.x&&z.tick>=p.bis&&(p.a===roh(id)||p.b===roh(id))})})}
 if(!L.length)return f();var v=L.map(function(id){return rest(z,id)});r=f();L.forEach(function(id,i){var n=rest(z,id);if(v[i]!=null&&n!=null&&n<v[i]){Z.d.b=rund(Z.d.b+v[i]-n,3);z.ko.n++}});return r}

// ── Am Abend kämpft Quintus selbst, wenn niemand da war ──
function abends(z){var T=lauf(z),Z,o,id,t;if(!T||T.st!=='da'||T.w||z.tick%100||z.tick<T.bis-ABEND||!(Z=ziel(z))||!T.ids.some(function(i){return mein(Z,i)})||z.tktM&&z.tktM.m&&z.tktM.m.grund==='error')return;
 o=TU().offen(z);if(!o)return;id=o.auftrag.a.key;if(!mein(Z,id))return;t=eigen(T.tuch,id)&&T.tuch[id]>=25?T.tuch[id]:TUCH;still(z,'tktM',function(){TU().befehl(z,'tkKampf',{q:T.q,n:o.n,tuch:t})})}

// ── Pläne ──
function abfahrt(t){var ab=t.los;if(t.tag*TAG+KT().BEGINN-t.weg-t.los*TAG<PUFFER)ab--;return Math.max(ab,t.ansage)}      // letzter Tag, an dem der Karren gleich nach Mitternacht sicher rechtzeitig losfährt
function tage(von,ab,ruhe){var L=[];for(var i=von;i<ab;i++)L.push({tag:i,was:i<ab-ruhe?'spar':'rest'});return L}
function meinPlan(z,id){var e=z.tks&&z.tks.t&&eigen(z.tks.t,id)?z.tks.t[id]:null;return e&&e.p?e:null}
function setze(z,id,L){still(z,'tksM',function(){ST().befehl(z,'tkPlan',{q:'tk15',id:id,tage:L})});var e=meinPlan(z,id);if(e)e.p[2]=e.p[2].replace(/p/g,'z')}
function raeume(z,id){var e=meinPlan(z,id),a='',b='';if(!e)return;for(var i=0;i<e.p[1].length;i++){var weg=e.p[2].charAt(i)==='z';a+=weg?'.':e.p[1].charAt(i);b+=weg?'.':e.p[2].charAt(i)}e.p=/[^.]/.test(a)?[e.p[0],a,b]:null;
 still(z,'tksM',function(){ST().befehl(z,'tkTag',{q:'tk15',id:id,tag:heute(z)+VOR-1,was:{s:'spar',r:'rest'}[e.p?e.p[1].charAt(heute(z)+VOR-1-e.p[0]):'']||''})})}      // der Befehl stellt den Trainingsschalter gleich wieder zurück
function versprochen(z,id){var e=meinPlan(z,id);if(!e)return false;for(var i=0;i<e.p[1].length;i++)if(e.p[1].charAt(i)==='f'&&e.p[2].charAt(i)==='p')return true;return false}      // Ja auf der Seite The Beast Fair
function plane(z,Z,d){var t0=heute(z),T=lauf(z),n=KT().naechster(T?Math.max(t0,T.tag+1):t0),t,ab;if(n<0||n>d.a||T&&Z.weg==='champ'||d.p===n&&(d.v>=0||t0<-d.v))return;t=TU().termin(z,n);if(!t)return;ab=abfahrt(t);
 d.m.forEach(function(id){if(T&&T.ids.indexOf(id)>=0||versprochen(z,id))return;setze(z,id,tage(t0,Math.max(t0,ab),RUHE[Z.weg]))});
 d.p=n;d.v=ab<=t0+VOR?ab:-(t0+5)}      // reichen 14 Tage nicht, in fünf Tagen noch einmal
function chance(x,form,stufe,hp,st){var c=WG()&&WG().chance({sorte:x.sorte,kg:x.kg,stufe:st==null?x.stufe:st,hp:hp},{form:form,stufe:stufe,tuch:TUCH,hp:hp});return c&&!c.unbekannt?c:null}
function form(z,t,x){return !TU().kann(z,t,x)?t.form:TU().kann(z,t,x,'bite')?'':'bite'}      // wer in den großen Ring darf, geht hinein: Die erste Runde zahlt dort dasselbe wie One Bite
function preis(t,s,f){var R=t.ringe.filter(function(r){return r.sorte===s})[0],F=R&&R.formen.filter(function(q){return q.form===f})[0];return F?F.preis:[]}
function wert(c,P){return c?P.reduce(function(s,g,i){return s+g*(c.runden[i]||0)},0):0}
function melde(z,Z,d){var t0=heute(z),n=KT().naechster(t0),t,ab,L,best=null;if(lauf(z)||n<0||n>d.a||n-t0>VOR||d.p===n&&d.v>t0&&(d.f===n||!(z.tkt.plan&&z.tkt.plan.tag===n)))return;t=TU().termin(z,n);if(!t)return;ab=abfahrt(t);
 if(z.tkt.plan&&z.tkt.plan.tag===n){d.f=n;if(d.p===n)d.v=ab}      // das Schild hängt, Ort und Abfahrt stehen fest
 if(t0<ab||z.tick+t.weg>n*TAG+KT().BEGINN)return;
 L=ST().tiere(z);L.forEach(function(x){if(!mein(Z,x.id)&&d.m.indexOf(x.id)<0)return;var f=ST().frei(z,x.id),hp=Math.min(100,x.hp+5*(n-t0)),q,w;if(!f.ok&&f.grund!=='hurt'||x.hp<MINI||!f.ok&&x.hp>=90)return;q=form(z,t,x);if(!q)return;
  w=wert(chance(x,q,t.stufe,hp),preis(t,x.sorte,q))+(q==='ark'?1e6:0);if(!best||w>best.w||w===best.w&&x.hp>best.hp)best={id:x.id,f:q,w:w,hp:x.hp}});
 if(best)still(z,'tktM',function(){TU().befehl(z,'tkMeld',{q:'tk15'+Z.id+'t'+n,termin:t.id,ids:[best.id],form:best.f,ochse:''})})}

// ── Was das Turnier gebracht hat ──
function unser(Z,x){return Z.weg==='kind'?x.sorte===Z.d.s:x.id===Z.d.m[0]}
function neuErgebnis(z,Z){var l=z.tkt&&!z.tkt.roh&&z.tkt.letzt;return l&&l.q!==Z.d.q&&l.heim>=Z.start&&l.tiere.some(function(x){return unser(Z,x)})?l:null}
function bilanz(z,Z){var w=Z.d.w.slice(),l=neuErgebnis(z,Z),T=lauf(z);if(l){l.tiere.forEach(function(x){if(!unser(Z,x))return;w[0]+=x.siege;w[1]+=x.kaempfe;w[3]+=x.tot});w[2]+=l.gold}
 if(T)T.ringe.forEach(function(R){(R.t&&R.t.F||[]).forEach(function(P){if(!P.e||!unser(Z,{id:P.id,sorte:R.sorte}))return;w[0]+=P.s|0;w[1]+=P.k|0;w[3]+=P.tot?1:0})});return w}

// ── Wer kommt in Frage? Die Zahlen des eigenen Stalls ──
var MERK={k:'',e:null};
function zahlTiere(z){var a=z.gla;return(a.wf&&a.wf.tiere?a.wf.tiere.length:0)+(z.dwi&&z.dwi.zw?z.dwi.zw.length:0)+(a.hu&&a.hu.r?a.hu.r.length:0)}
function fenster(z){var a=arkTag(heute(z)),r=a-heute(z);return a>0&&r<=FRUEH&&r>=SPAET?a:0}
function lage(z){var d=heute(z),k=[z.wg?z.wg.seed:0,z.tick,z.gla.zaehler,z.version].join(':');if(MERK.k===k)return MERK.e;
 var a=arkTag(d),K=KT(),S=ST(),n=K.naechster(d),tL=TU().termin(z,n),tA=TU().termin(z,a),E={a:a,n:n,tL:tL,tA:tA,alle:[],champ:[],kind:null,arten:[]},G={};MERK={k:k,e:E};if(!tL||!tA)return E;var A=S.tiere(z),ab=abfahrt(tL),abA=abfahrt(tA);E.alle=A;
 function blick(zz,x,ruhe){var p=S.prognose(zz,x.id,ab,tage(d,ab,ruhe)),q=S.prognose(zz,x.id,abA,tage(d,abA,ruhe)),f=form(z,tL,x),c;if(!f||!p||!q)return null;c=chance(x,'last',tL.stufe,p.hp,p.stufe);if(!c)return null;var c2=chance(x,'ark',tA.stufe,q.hp,q.stufe),j=chance(x,'last',tL.stufe,x.hp);
  var g=6-x.stufe,lern=function(st){return g>0?x.gelernt+(100-x.gelernt)*Math.max(0,1-(6-st)/g):x.gelernt};
  return{x:x,jetzt:j.sieg,last:c.sieg,kampf:c.runden[0],ark:c2.sieg,partner:q.partner,lern:Math.max(x.gelernt,lern(q.stufe)),wert:wert(c,preis(tL,x.sorte,'last'))}}
 // höchstens sechs Tiere genauer ansehen: die mit der besten Aussicht, wenn sie gesund wären
 A.map(function(x){var f=S.frei(z,x.id),c=chance(x,'last',tL.stufe,100);return{x:x,w:!c||f.grund==='away'&&f.bis>ab||TU().kann(z,tL,x,'bite')?-1:wert(c,preis(tL,x.sorte,'last'))}}).filter(function(e){return e.w>=0}).sort(function(p,q){return q.w-p.w||(p.x.id<q.x.id?-1:1)}).slice(0,6)
  .forEach(function(e){var b=blick(z,e.x,RUHE.champ);if(b)E.champ.push(b)});E.champ.sort(function(p,q){return pct(q.last)-pct(p.last)||q.wert-p.wert||(p.x.id<q.x.id?-1:1)})      /* vorn steht, wer am ehesten gewinnt: dieselbe Zahl wie auf der Tafel */;
 A.forEach(function(x){if(x.sorte==='hahn'&&!BT().KANN.hahn)return;(G[x.sorte]||(G[x.sorte]=[])).push(x)});E.arten=ARTEN.filter(function(s){return G[s]&&G[s].length>1}).sort(function(p,q){return G[q].length-G[p].length||ARTEN.indexOf(p)-ARTEN.indexOf(q)}).slice(0,2);
 E.arten=E.arten.map(function(s){var L=G[s].sort(function(p,q){return q.stufe-p.stufe||(p.id<q.id?-1:1)}).slice(0,MEHR),t=Object.assign({},z.tks&&z.tks.t),zz,P='',i,B;for(i=d;i<abA;i++)P+=i<abA-RUHE.kind?'s':'r';
   L.forEach(function(x){t[x.id]={p:[d,P,P.replace(/./g,'z')],alt:0,b:[],k:'',r:{},kd:-1,w:-1}});zz=Object.assign({},z,{tks:{tag:d,t:t,q:[]}});B=L.slice(0,3).map(function(x){return blick(zz,x,RUHE.kind)}).filter(Boolean).sort(function(p,q){return q.wert-p.wert});
   return B.length?{s:s,n:G[s].length,L:L,b:B[0]}:null}).filter(Boolean);E.kind=E.arten[0]||null;return E}

// ── Vortrag zur Wahl ──
function po(k,n,e,ehr){return{k:'tk.q.'+k,n:n,e:e,ehr:ehr}}
function mw(L){return L.length?L.reduce(function(a,x){return a+x.gelernt},0)/L.length:0}
function wahl(z){var E=lage(z),C=E.champ[0],Q=E.kind,N=E.alle.length,frist=E.a-heute(z),dauer=Math.max(5,Math.min(30,frist+3+Math.floor((E.tA?E.tA.weg:0)/TAG))),W=[],T=[];if(!C)throw new Error('The Beast Question: kein Tier mit Ring');
 function gewinn(b,vor){var l=Math.max(0,Math.round(b.lern-vor));return[po(l?'g.lern':'g.lern.0',l,'pct','s'),po('g.kampf',pct(b.kampf),'pct','s'),po('g.last',pct(b.last),'pct','s')]}
 T.push({d:{art:'balken',titel:'tk.q.t1',einheit:'pct',werte:E.champ.slice(0,ZEIGE).map(function(b){return{k:nenn(b.x),n:pct(b.jetzt),marke:pct(b.last),ehr:'s'}})},satz:['tk.q.s1',{name:nenn(C.x)}],zeig:0,rufe:[['greasepalm','tk.q.r1']]});
 if(Q)T.push({d:{art:'vergleich',titel:'tk.q.t2',einheit:'pct',namen:['tk.q.w.champ','tk.q.w.kind'],paare:[['partner','partner'],['lern','lern'],['last','last'],['ark','ark']].map(function(p){var f=function(b){return p[1]==='lern'?Math.round(b.lern):pct(b[p[1]])};return{k:'tk.q.v.'+p[0],vor:f(C),nach:f(Q.b),ehr:'s'}})},satz:['tk.q.s2.'+Q.s,{name:nenn(C.x),n:Q.n}],zeig:2,rufe:[['keeneye','tk.q.r2']]});
 T.push({d:Q?{art:'vergleich',titel:'tk.q.t3',einheit:'beasts',namen:['tk.q.w.champ','tk.q.w.kind'],paare:[{k:'tk.q.b.plan',vor:1,nach:Q.n,ehr:'w'},{k:'tk.q.b.daheim',vor:N-1,nach:N-Q.n,ehr:'w'},{k:'tk.q.b.ruhe',vor:0,nach:N-Q.n,ehr:'w'}]}
  :{art:'balken',titel:'tk.q.t3',einheit:'beasts',werte:[{k:'tk.q.b.plan.kurz',n:1,ehr:'w'},{k:'tk.q.b.daheim.kurz',n:N-1,ehr:'w'}]},satz:['tk.q.s3',{}],zeig:0,rufe:[['bliss','tk.q.r3']]});
 W.push({id:'champ',name:'tk.q.w.champ',tage:dauer,gewinn:[{k:nenn(C.x)+', '+rund(C.x.kg,C.x.kg<10?1:0)+' kg:',n:0,e:'wert',ehr:'w'}].concat(gewinn(C,C.x.gelernt)),preis:[po('p.champ',0,'gold','w')],verzicht:[po('x.champ.er',0,'wert','w'),po('x.champ.rest',N-1,'wert','w')]});
 if(Q)W.push({id:'kind',name:'tk.q.w.kind',tage:dauer,gewinn:[po('art.'+Q.s,Q.n,'wert','w')].concat(gewinn(Q.b,Q.b.x.gelernt)),preis:[po('p.kind',Q.n,'wert','w')],verzicht:[po('x.kind.sie',0,'wert','w'),N>Q.n?po('x.kind.rest',N-Q.n,'wert','w'):po('x.kind.keine',0,'wert','w')]});
 W.push({id:'lie',name:'tk.q.w.lie',tage:RUHETAGE,gewinn:[po('g.lie',N,'wert','w')],preis:[po('p.lie',0,'gold','w')],verzicht:[po('x.lie',RUHETAGE,'days','w')]});
 return{titel:'tk.q.titel',kurz:['tk.q.kurz'+(Q?'':'.ohne'),{n:frist}],tafeln:T,wege:W}}

// ── Zwischenstand und Schluss ──
function kurve(d){var L=[],G=[],i;for(i=0;i<(d&&d.k||'').length;i+=6){var t=parseInt(d.k.substr(i,2),36);L.push([t,parseInt(d.k.substr(i+2,2),36)]);G.push([t,parseInt(d.k.substr(i+4,2),36)])}return[L,G]}
function bericht(z,Z,ende){var s=ende&&Z.stand?Z.stand:stand(z,Z),w=s.wirkung,sg=s.schritt||['tk.q.s.start',{}],lern=rund(w[0].nach-w[0].vor,1),siege=w[1].nach,gold=w[2].nach,tote=w[3].nach,kaempfe=anzahl(w[1].quelle),soll={},T=[],k=kurve(Z.d),key,p={a:siege,b:kaempfe,g:gold,n:Math.max(0,Z.tage-Z.n),t:tote};
 Z.gewinn.forEach(function(g){soll[g.k]=g.n});
 var paare=[{k:w[0].k,vor:soll['tk.q.g.lern']|0,nach:lern,ehr:'b'}];if(kaempfe)paare.push({k:'tk.q.k.anteil',vor:soll['tk.q.g.kampf']|0,nach:pct(siege/kaempfe),ehr:'w'});
 T.push({d:{art:'vergleich',titel:'tk.q.e1',einheit:'count',paare:[{k:w[1].k,vor:0,nach:siege,ehr:'w'},{k:'tk.q.k.niederlagen',vor:0,nach:Math.max(0,kaempfe-siege),ehr:'w'},{k:w[3].k,vor:0,nach:tote,ehr:'w'}]},satz:[tote?'tk.q.es1.tot':'tk.q.es1',{n:tote,g:gold}],zeig:tote?2:0});
 T.push({d:{art:'vergleich',titel:'tk.q.e2',einheit:'pct',namen:['tk.q.k.soll','tk.q.k.ist'],paare:paare},satz:[tote?'tk.q.es2.tot':kaempfe?'tk.q.es2':'tk.q.es2.keiner',{}],zeig:0});
 if(k[0].length>=3)T.push({d:{art:'verlauf',titel:'tk.q.e3',einheit:'pct',reihen:[{k:w[0].k,p:k[0],ehr:'b'},{k:'tk.q.k.hp',p:k[1],ehr:'w'}]},satz:[tote?'tk.q.es3.tot':'tk.q.es3',{n:Z.d.a-12}],zeig:0});
 else if(Z.lauf&&Z.lauf.p.length>=3)T.push({d:{art:'verlauf',titel:'tk.q.e3.ende',einheit:'pct',reihen:[{k:Z.lauf.k,p:Z.lauf.p,ehr:Z.lauf.ehr}]},satz:[tote?'tk.q.es3.schluss':'tk.q.es3.ende',{}],zeig:0});
 if(tote)T.forEach(function(e){e.rufe=[]});      // mit Toten schweigen die Zwischenrufe
 if(!ende)key='halb.'+(tote?'tot':kaempfe?Z.weg:'ohne');
 else if(Z.wie==='hinfaellig'){key=sg[0].slice(5);p=Object.assign({},sg[1],p);if(key==='x.tot'&&heute(z)>Z.ende+1)key='ende.teppich'}      // am Todestag und am Tag danach kein Witz
 else key='ende.'+(tote?'tot':!kaempfe?'ohne':siege>=kaempfe?'sieg':siege*2>=kaempfe?'gut':'arm');
 return{titel:'tk.q.titel',kurz:['tk.q.'+key,p],tafeln:T,wege:[]}}
function vortrag(z,t){huellen();if(t.art==='wahl')return wahl(z);var Z=KO.ziel(z,t.ziel);if(!Z)throw new Error('Ziel fehlt: '+t.ziel);return bericht(z,Z,t.art==='ende')}

// ── Zettel ── die Zahl der Kämpfe steht in der Zeile darunter (Schlüssel je Zahl, weil das Brett dort keine Werte einsetzt)
var VIELE=14;function von(n){return'tk.q.von.'+(n>VIELE?'mehr':n)}function anzahl(k){var n=+String(k||'').slice(9);return n>=0?n:VIELE+1}
function stand(z,Z){var d=Z.d&&Z.d.m?Z.d:null,K=['lern','siege','gold','tote'].map(function(k){return'tk.q.k.'+k}),v,E,L,w,b,s,T=lauf(z),t0=heute(z),p,n,F;
 if(!d){E=lage(z);L=Z.weg==='kind'?E.kind?E.kind.L:[]:E.champ[0]?[E.champ[0].x]:[];v=typeof Z.vor[K[0]]==='number'?Z.vor[K[0]]:rund(mw(L),1);w=[0,0,0,0];b=0}
 else{v=typeof Z.vor[K[0]]==='number'?Z.vor[K[0]]:0;w=d.g?d.w:bilanz(z,Z);b=d.b/10/d.n}
 if(!d)s=['tk.q.s.start',{}];else if(d.g)s=['tk.q.x.'+d.g,{name:d.h}];
 else{n=KT().naechster(t0);p={name:d.h,n:n-t0,d:n};s=d.x!=null&&Z.weg==='champ'?['tk.q.s.tot',{name:d.h}]:T&&T.ids.some(function(i){return d.m.indexOf(i)>=0})?['tk.q.s.'+(T.st==='hin'?'hin':T.st==='heim'?'heim':'da'),{name:nameVon(z,Z,T),d:T.tag}]:t0>d.a||n>d.a?['tk.q.s.ende',{}]:n===t0?['tk.q.s.daheim',p]:n===d.a?['tk.q.s.ark.'+(w[3]?'tot':Z.weg),p]:['tk.q.s.last.'+Z.weg,p]}
 F=[{art:'wert',id:'strength',k:K[0]},{art:'wert',id:'block',k:K[1]},{art:'wert',id:'gold',k:K[2]},{art:'wert',id:'tote',k:K[3]}];
 return{teil:Z.tage?Z.n/Z.tage:0,schritt:s,spieler:null,faeden:F,wirkung:[{k:K[0],vor:v,nach:rund(v+b,1),e:'pct',ehr:'b',quelle:Z.weg==='kind'?'tk.q.q.lern.art':'tk.q.q.lern'},{k:K[1],vor:0,nach:w[0],e:'wert',ehr:'w',quelle:von(w[1])},
  {k:K[2],vor:0,nach:w[2],e:'gold',ehr:'w',quelle:'tk.q.q.gold'},{k:K[3],vor:0,nach:w[3],e:'wert',ehr:'w',quelle:'tk.q.q.tote'}]}}
function nameVon(z,Z,T){var n='';T.ringe.forEach(function(R){(R.t&&R.t.F||[]).forEach(function(P){if(P.e&&!n&&unser(Z,{id:P.id,sorte:R.sorte}))n=nenn({name:P.nm})})});if(n)return n;if(Z.weg==='champ')return Z.d.h;var x=BT()._alle(z).filter(function(o){return T.ids.indexOf((o.h?'t:hahn:':o.e?'h:':'t:')+o.id)>=0})[0];return x?nenn(x):Z.d.h}

// ── Annehmen, Tag, Ende ──
function start(z,weg,Z){if(weg==='lie')return{ok:1,ohne:1};if(AUS||ST().AUS||TU().AUS)return{ok:0,grund:'closed'};if(lauf(z))return{ok:0,grund:'away'};huellen();var E=lage(z),L=weg==='kind'?E.kind&&E.kind.L:E.champ[0]&&[E.champ[0].x],d;if(!L||!L.length)return{ok:0,grund:'nobody'};
 d={a:E.a,s:L[0].sorte,m:L.map(function(x){return x.id}),n:L.length,h:nenn(L[0]),b:0,k:'',q:z.tkt&&z.tkt.letzt?z.tkt.letzt.q:'',w:[0,0,0,0],p:0,v:0,l:0,r:-1};
 // Zusagen anderer Tiere aus The Beast Fair fallen mit dem Verzicht weg
 E.alle.forEach(function(x){if(d.m.indexOf(x.id)<0&&(weg==='champ'||x.sorte!==d.s)&&versprochen(z,x.id))still(z,'tksM',function(){ST().befehl(z,'tkFrei',{q:'tk15',id:x.id})})});
 d.m.forEach(function(id){if(versprochen(z,id))still(z,'tksM',function(){ST().befehl(z,'tkFrei',{q:'tk15',id:id})})});
 Z.d=d;plane(z,Z,d);return{ok:1}}
function tag(z,Z){huellen();var d=Z.d,t0=heute(z),l,S=ST(),da={},hp=0,n=0,B=z.gla.bt,T,p;if(!d||!d.m)return'hinfaellig';if(AUS||S.AUS||TU().AUS){d.g='aus';return'hinfaellig'}
 if((l=neuErgebnis(z,Z))){d.w=bilanz0(z,Z);d.q=l.q}
 BT()._alle(z).forEach(function(o){da[(o.h?'t:hahn:':o.e?'h:':'t:')+o.id]=o});
 d.m=d.m.filter(function(id){var o=da[id],h;if(!o)return Z.weg==='champ';h=B&&!B.roh&&eigen(B.t,o.id)?B.t[o.id].hp:100;hp+=o.h?Math.min(h,o.h.gesund):h;n++;return true});T=lauf(z);
 if(!n){if(Z.weg==='champ'&&d.x==null&&S.buch(z,d.m[0]).tot!=null)d.x=S.buch(z,d.m[0]).tot;if(T&&T.ids.length&&!l&&unserLauf(Z,T))return;      // der Karren bringt noch das Preisgeld der gewonnenen Runden heim
  d.g=Z.weg==='champ'?d.x!=null?'tot':'fort':'leer';d.w=bilanz(z,Z);return'hinfaellig'}
 d.k=(d.k+zwei(t0%1296)+zwei(Z.vor['tk.q.k.lern']+d.b/10/d.n)+zwei(hp/n)).slice(-186);
 if(t0>d.a&&!T)return'fertig';
 p=KT().naechster(Math.max(1,t0-6));if(!T&&p<t0&&p<d.a&&p>Z.start&&d.l!==p){d.l=p;d.r=t0}      // der Termin ist vorbei, alle daheim: Zwischenstand
 plane(z,Z,d);if(!T){melde(z,Z,d);if(lauf(z))plane(z,Z,d)}}      // ist einer unterwegs, üben die anderen der Art gleich für den nächsten Termin
function bilanz0(z,Z){var T=z.tkt.st;z.tkt.st='';try{return bilanz(z,Z)}finally{z.tkt.st=T}}      // nur das abgerechnete Turnier
function unserLauf(Z,T){return T.ids.indexOf(Z.d.m[0])>=0||Z.weg==='kind'&&T.ringe.some(function(R){return R.sorte===Z.d.s})}
function ende(z,Z){if(AUS||!Z.d||!Z.d.m||!ST()||ST().AUS)return;Z.d.m.forEach(function(id){raeume(z,id)})}
function themen(z){var L=[],T=z.tkt;if(AUS||!z.gla)return L;KO.offen(z).forEach(function(Z){if(Z.phase==='TK'&&Z.d&&Z.d.r===heute(z))L.push({id:'beasts',art:'stand',rang:1,ziel:Z.id,titel:'tk.q.titel'});if(Z.phase==='TK')T=null});
 if(!T||T.roh||T.st||!T.letzt||zahlTiere(z)<2||!fenster(z)||TU().AUS||ST().AUS)return L;huellen();if(lage(z).champ.length)L.push({id:'beasts',art:'wahl',rang:5,titel:'tk.q.titel'});return L}
KO.melde({id:'TK',themen:themen,vortrag:vortrag,start:start,tag:tag,stand:stand,ende:ende});huellen(!NODE);
var P={lage:lage,ziel:ziel,tabu:tabu,mein:mein,abfahrt:abfahrt,kurve:kurve,huellen:huellen,RUHE:RUHE,FRUEH:FRUEH,SPAET:SPAET,ABEND:ABEND};if(NODE)module.exports=P;root.AT3KOTK=P;
})(typeof self!=='undefined'?self:globalThis);
