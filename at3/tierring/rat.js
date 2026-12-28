// WAS DIE DATEI TUT: The Beast Fair (TIERTURNIER_FAHRPLAN.md, Schritt TK13; L4TIERTURNIER): Quintus rät, welches Tierturnier bald ist, welches Tier passt, wie es übt oder ruht und wann der Karren fährt. Ein Ja genügt.
// Eine Datei, drei Rollen:
//  1. RAT, reine Rechnung (Worker und Node): kein zweites Rechenwerk. Die Prognose ist die echte aus tierstall.js, die Chance die echte aus tierwaage.js, der Kalender tierturnier-termine.js.
//     Der Hauptkern hat keinen Weltstand, nur Meldungen. welt(E) stellt daraus so viel Stand her, wie prognose() liest (Tiere, Gesundheit, Gelerntes, Schalter, Pläne, Paare des Tages).
//  2. Worker (new Worker('tierring/rat.js')): rechnet neben dem Bild; ein zweiter malt die Tiere mit den Zeichnern aus 1.0 und ist danach wieder weg. Er rechnet nur, solange die Seite offen ist.
//  3. Seite im Hauptkern: L4TIERTURNIER.auf({termin, id, von}) (feste Schnittstelle), zu(), offen(), lage() für die Missionstafel, knopf(tier) und an(karte) für die Tierkarte.
// Rat: Abfahrt = letzter Tag, an dem der Karren sicher rechtzeitig kommt (mindestens HALB Ticks Luft, sonst einen Tag früher). Davor RUHE Ruhetage (weniger nur, wenn es mindestens zwei Punkte bringt: Hunde und Rinder lernen mehr, als eine Wunde kostet), davor Üben jeden 1. bis 5. Tag oder gar nicht;
//  genommen wird, was die Chance auf den ganzen Sieg am meisten hebt, Üben nur, wenn es mindestens einen Punkt bringt. Findet das Tier keinen Partner, hebt Üben nichts und es ruht.
//  Drei Zahlen: wie es ist, mit diesem Plan, jeden Tag üben ohne Pause. Alles geschätzt, darum ~ und gestrichelt. Chance und Todesgefahr stehen immer daneben.
// Ja = Befehl tkPlan (Ruhe, Üben, Reise, Kampf, Heimkehr). Losfahren (tkMeld) muss am Abfahrtstag jemand: Das macht wache() hier, einmal je Tagesmeldung des Tierstalls und beim Start. Der Plan steht im Spielstand (z.tks),
//  darum überlebt das Ja Speichern und Laden. Liegt das Turnier mehr als 14 Tage weg (so weit reicht ein Plan), verlängert wache() ihn jeden Morgen.
// Ohne MA läuft alles gleich: Gefragt werden nur kern.tierturnier() und kern.tierstall(), nie der gemeinsame Kalender. MA7 führt den Turniertag mit L4TIERTURNIER.auf({termin}) hierher.
// Nie ein Weg zum Kaufen (Regel 24): Fehlt ein Tier, führt der Knopf zu Search the Wilds oder zum Beastmaster (vorhandene Missionen).
// Kosten: geschlossen nichts je Bild. Notausschalter ?tk13=0, ?tk=0: keine Mission, kein Knopf, niemand fährt; Pläne laufen im Tierstall einfach aus. Texte sprache/tierrat-en.json. Zahlen sind Vorschläge (Regel 11).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,D=root.document,WORKER=!NODE&&!D&&typeof root.importScripts==='function',Q=root.location&&root.location.search||'';
var AUS=/[?&]tk(13)?=0(?![0-9])/.test(Q),TAG=12000,VOR=14,RUHE=3,HALB=5000,PUFFER=600,MORGEN=3000,MIN_HP=35,TUCH=35,PARTNER=.15,PUNKT=.01,KURZ=.02,GEHJETZT=.05,CHANCENLOS=.03,CHANCENLOS1=.15;
var SOLL={hund:70,katze:85,baer:90,rind:80,hahn:70};      // ab dieser Gesundheit am Turniertag rät Quintus zu (Messungen TK5, TK9)

// Gesundheit nach einem Übungskampf in Zehnteln der Kämpfe (Sieger, Verlierer) und Gewicht eines Stufenunterschieds: dieselben Zahlen wie in tierstall.js, dort gemessen (TK8). tests/at3-tk13.cjs vergleicht beide.
var NACH={hund:[[65,74,80,86,90,94,96,98,100,100],[50,50,52,54,55,57,57,58,59,60]],katze:[[64,70,76,80,83,87,89,91,94,97],[51,53,54,56,57,57,58,59,59,60]],baer:[[64,72,77,80,84,86,89,93,95,98],[50,52,55,56,57,57,58,59,59,60]],rind:[[93,96,97,98,98,98,99,99,99,100],[91,93,94,95,95,96,96,97,97,98]],hahn:[[61,64,67,70,73,76,79,83,88,95],[57,58,58,59,59,59,60,60,61,64]]};
var VORTEIL={hund:.8,katze:.05,baer:.15,rind:.25,hahn:.1};

// ══════ 1. Die Rechnung ══════
function bau(L){      // L = {TT, TS, W, KT, TM}: tiertraining, tierstall, tierwaage, tierturnier-termine, tierring/mann
 var KT=L.KT,W=L.W;
 // E = {tag, tick, tiere: kern.tierstall().tiere, plan: kern.tierstall().plan, training: kern.tiertraining() oder null, horn, termin, geladen:[ids]}
 function roh(id){return id.slice(0,7)==='t:hahn:'?id.slice(7):id.slice(2)}
 function welt(E){var T={},P={},an={};((E.training||{}).tiere||[]).forEach(function(t){an[t.id]=t.an});
  E.tiere.forEach(function(x){var r=roh(x.id);T[r]={an:an[r]?1:0,hp:x.hp,rest:Math.max(0,1000-10*x.gelernt),tag:-1,kb:[0,0,0]};
   var p=(E.plan||{})[x.id];if(p&&p.length){var a='',b='',v={spieler:'s',ziel:'z'};for(var i=0;i<VOR;i++){var q=p.filter(function(t){return t.tag===E.tag+i})[0];a+=q?{spar:'s',rest:'r',road:'o',fight:'f',home:'h'}[q.was]:'.';b+=q?v[q.von]||'p':'.'}P[x.id]={p:[E.tag,a,b],alt:null}}});
  var paare=((E.training||{}).paare||[]).map(function(p){return{a:p.a,b:p.b,e:p.erg||null,x:p.aus||''}}),durch=E.training&&E.tick-E.tag*TAG>=MORGEN;
  return{tick:E.tick,gla:{platz:1,bt:{t:T,p:paare,pt:durch?E.tag:E.tag-1}},dwi:{zw:[]},tks:{t:P,q:[]},bq:E.horn?{faden:{horn:1}}:null}}
 function schirm(E){return Object.assign({},L.TT,{KANN:E.training?L.TT.KANN||{hund:1,baer:1,rind:1,katze:1,hahn:1}:{},_kilo:function(s,r,seed){return seed},      // das Gewicht steht hier schon fest und reist im Feld seed mit
  _alle:function(){return E.tiere.map(function(x){var r=Math.max(0,1000-10*x.gelernt),o={id:roh(x.id),name:x.name,srt:x.sorte,klasse:x.klasse,sorte:x.art,rasse:x.rasse,seed:x.kg,stufe:r>0?Math.max(0,6-(6-x.stufe)*1000/r):x.stufe};
   if(x.sorte==='hahn')o.h={kg:x.kg,gesund:x.hp,rest:r};else if(x.id.slice(0,2)==='h:')o.e=[o.id];else o.t={};return o})}})}
 function prognose(E,id,tag,tage){var alt=root.AT3TIERTRAINING;root.AT3TIERTRAINING=schirm(E);try{return L.TS.prognose(welt(E),id,tag,tage)}finally{if(alt===undefined)delete root.AT3TIERTRAINING;else root.AT3TIERTRAINING=alt}}
 function von(E,id){for(var i=0;i<E.tiere.length;i++)if(E.tiere[i].id===id)return E.tiere[i];return null}
 function pro(x){return x&&!x.unbekannt?{sieg:x.sieg,tod:x.tod,skulls:x.skulls,wort:x.wort,runden:x.runden}:null}
 function chance(x,t,form,hp,stufe){return pro(W&&W.chance({sorte:x.sorte,kg:x.kg,stufe:stufe,hp:hp},{form:form,stufe:t.stufe,tuch:TUCH,hp:hp}))}
 // Die Prognose nennt nur den häufigsten Wert der Gesundheit. Wer bis zuletzt übt, kommt aber mal heil und mal zerbissen an, und die Chance hängt genau daran. Darum hier die ganze Verteilung:
 // Aussicht auf einen Partner je Tag aus der echten Prognose (f, einmal je Tier gemerkt), Wunden aus NACH, Heilung wie im Tierstall. Ergebnis h[0–100]
 var FM={E:null,m:{}};
 function partner(E,x,d){if(FM.E!==E.tiere)FM={E:E.tiere,m:{}};var k=x.id+':'+d,p;if(FM.m[k]==null){p=prognose(E,x.id,d+1,[{tag:d,was:'spar'}]);FM.m[k]=p?p.partner:0}return FM.m[k]}
 function verteilung(E,x,tag,tage){var h=new Float64Array(101),M={},d,Z=NACH[x.sorte],an={},P=E.training&&E.training.paare||[],me=roh(x.id),durch=!!E.training&&E.tick-E.tag*TAG>=MORGEN,s=0,n=0,w;h[Math.max(0,Math.min(100,Math.round(x.hp)))]=1;tage.forEach(function(q){M[q.tag]=q.was});
  ((E.training||{}).tiere||[]).forEach(function(a){an[a.id]=a.an});E.tiere.forEach(function(a){if(a.id!==x.id&&a.sorte===x.sorte&&an[roh(a.id)]){s+=a.stufe;n++}});w=1/(1+Math.exp(-VORTEIL[x.sorte]*(n?x.stufe-s/n:0)));
  for(d=E.tag;d<tag;d++){var f=d===E.tag&&durch?(P.some(function(p){return !p.erg&&!p.aus&&(p.a===me||p.b===me)})?1:0):M[d]==='spar'||d===E.tag&&!M[d]&&an[me]?partner(E,x,d):0,heil=E.horn&&x.sorte==='hund'?100:M[d]==='road'?5:15,g=new Float64Array(101),k,m,y,v;
   for(k=0;k<=100;k++)if(v=h[k]){y=k>=90?f:0;g[Math.min(100,k+heil)]+=v*(1-y);if(y)for(m=0;m<10;m++){g[Math.min(100,Math.round(Z[0][m]*k/100)+heil)]+=v*y*w/10;g[Math.min(100,Math.round(Z[1][m]*k/100)+heil)]+=v*y*(1-w)/10}}h=g}
  return h}
 // Chance über die ganze Verteilung, in Schritten von fünf Punkten
 function erwartet(x,t,form,h,stufe){var B=new Float64Array(21),r=null,k,c;for(k=0;k<=100;k++)B[Math.round(k/5)]+=h[k];for(k=0;k<=20;k++)if(B[k]>1e-6){c=chance(x,t,form,Math.max(1,k*5),stufe);if(!c)return null;if(!r)r={sieg:0,tod:0,runden:c.runden.map(function(){return 0})};r.sieg+=B[k]*c.sieg;r.tod+=B[k]*c.tod;c.runden.forEach(function(v,i){r.runden[i]+=B[k]*v})}
  c=W.reihe(r.sieg);r.skulls=c[1];r.wort=c[2];return r}
 function mittel(h){var s=0;for(var k=0;k<=100;k++)s+=k*h[k];return s}
 // Abfahrtstag oder -1 (zu spät)
 function abfahrt(t,tag,tick){var luft=t.tag*TAG+KT.BEGINN-t.weg-t.los*TAG,ab=Math.max(t.ansage,luft>=HALB?t.los:t.los-1);if(ab>tag)return ab;return tick+t.weg+PUFFER<=t.tag*TAG+KT.BEGINN?Math.max(tag,t.ansage):-1}
 function heim(t,form){var T=form==='ark'?2:1,n=Math.max(1,Math.ceil(t.weg/TAG)),R=[];for(var i=0;i<n;i++)R.push(t.tag+T+i);return R}
 // In welcher Form tritt das Tier an: wie zugesagt (E.formen), sonst die des Termins, sonst One Bite, sonst keine
 function formVon(E,x){var t=E.termin,R=t.ringe.filter(function(r){return r.sorte===x.sorte})[0],F=R?R.formen.map(function(f){return f.form}):[];
  if(E.formen&&F.indexOf(E.formen[x.id])>=0)return E.formen[x.id];if(F.indexOf(t.form)>=0&&!(t.form==='ark'&&(E.geladen||[]).indexOf(x.id)<0)&&!(t.form==='dinner'&&!(L.TM&&L.TM.gaenge(x.sorte,x.kg,t.stufe))))return t.form;return F.indexOf('bite')>=0?'bite':''}
 function preis(E,x,form){var R=E.termin.ringe.filter(function(r){return r.sorte===x.sorte})[0],f=R&&R.formen.filter(function(f){return f.form===form})[0];return f?f.preis:[]}
 function wert(c,P){return c?P.reduce(function(s,g,i){return s+g*(c.runden[i]||0)},0):0}
 function rest(a,b){var R=[];for(var d=a;d<b;d++)R.push({tag:d,was:'rest'});return R}
 // Der ganze Weg: eigene Tage bis zur Abfahrt, dann Reise, Kampf, Heimkehr
 function ganz(t,form,ab,tage){var M=tage.slice(),d;for(d=ab;d<t.tag;d++)M.push({tag:d,was:'road'});M.push({tag:t.tag,was:'fight'});if(form==='ark')M.push({tag:t.tag+1,was:'fight'});heim(t,form).forEach(function(h){M.push({tag:h,was:'home'})});return M}
 // Vorauswahl ohne Prognose: jedes Tier so ausgeruht, wie es bis zur Abfahrt sein kann. Sortiert nach dem Gold, das es im Mittel heimbringt
 function vor(E){var t=E.termin,ab=abfahrt(t,E.tag,E.tick);return E.tiere.map(function(x){var form=formVon(E,x),hp=Math.min(100,x.hp+15*Math.max(0,(ab<0?E.tag:ab)-E.tag)),c=form?chance(x,t,form,hp,x.stufe):null;
   return{id:x.id,form:form,wert:hp<SOLL[x.sorte]?wert(c,preis(E,x,form))/4:wert(c,preis(E,x,form))}}).sort(function(a,b){return b.wert-a.wert||(a.id<b.id?-1:1)})}
 // Der Rat für ein Tier. frei = Antwort des Tierstalls {ok, grund, bis}, eigene = vom Spieler geänderte Tage {tag: 'spar'|'rest'}
 function rat(E,id,frei,eigene){var r=ratIn(E,id,frei,eigene),b;      // im großen Ring ohne Aussicht, im Einzelkampf mit: dann rät er zu One Bite
  if(r&&r.urteil==='weak'&&r.form!=='bite'&&!(E.formen&&E.formen[id])){b=ratIn(Object.assign({},E,{formen:Object.assign({},E.formen,(function(o){o[id]='bite';return o})({}))}),id,frei,eigene);if(b&&b.form==='bite'&&b.urteil!=='weak'){b.klein=1;return b}}return r}
 function ratIn(E,id,frei,eigene){var x=von(E,id),t=E.termin,ab=abfahrt(t,E.tag,E.tick),form,r,jetzt,d1=E.tag+1,letzt,k,best,ruh,ueb=null,p,c,M;if(!x)return null;form=formVon(E,x);
  r={id:id,form:form,ab:ab,klasse:W.klasse(x.sorte,x.kg),preis:preis(E,x,form),nicht:'',bis:0,darf:0,tage:[],soll:SOLL[x.sorte]};jetzt=form?chance(x,t,form,x.hp,x.stufe):null;r.jetzt=jetzt;
  if(!form){r.nicht='noring';return r}if(ab<0){r.nicht='spaet';return r}
  if(frei&&!frei.ok){var schlaf=E.tag+Math.ceil(Math.max(0,90-x.hp)/15);r.bis=frei.bis|0;if(frei.grund==='unfit')r.nicht='gone';else if(frei.grund==='away'&&frei.bis>ab)r.nicht='away';else if(frei.grund==='hurt'&&frei.bis>Math.max(schlaf,E.tag+1)&&frei.bis>ab)r.nicht='wound';if(r.nicht)return r}
  function los(tage){var G=ganz(t,form,ab,tage),p=prognose(E,id,t.tag,G),h=verteilung(E,x,t.tag,G),c=erwartet(x,t,form,h,p.stufe);p.hp=mittel(h);return{tage:tage,p:p,c:c,s:c?c.sieg:0}}
  var SU=FM.E===E.tiere&&FM.m['S:'+id+form],ohne;if(SU){ruh=best=SU[0];ueb=SU[1];ohne=SU[2]}else{ruh=best=los(rest(d1,ab));      // gesucht wird je Tier einmal, eigene Tage rechnen danach nur noch sich selbst
  for(var ru=RUHE;ru>=0;ru--){var bu=null;letzt=ab-ru;for(k=1;k<=5&&letzt>d1;k++){var S=rest(d1,ab),n=0;S.forEach(function(q){if(q.tag<letzt&&(letzt-1-q.tag)%k===0){q.was='spar';n++}});if(!n)break;p=los(S);if(!bu||p.s>bu.s+1e-9)bu=p}if(bu&&(!ueb||bu.s>=ueb.s+KURZ))ueb=bu}
  ohne=los(rest(d1,ab).map(function(q){q.was='spar';return q}));if(FM.E!==E.tiere)FM={E:E.tiere,m:{}};FM.m['S:'+id+form]=[ruh,ueb,ohne]}
  if(ueb&&ueb.s>=ruh.s+PUNKT)best=ueb;
    r.punkteT=ueb?ueb.s-ruh.s:0;r.punkteR=ruh.s-(jetzt?jetzt.sieg:0);r.partner=ohne.tage.length?ohne.p.partner:0;r.zeit=ueb?1:0;
  if(eigene){var E2=rest(d1,ab);E2.forEach(function(q){if(eigene[q.tag])q.was=eigene[q.tag]});best=los(E2);r.selbst=1}
  M=best;r.tage=ganz(t,form,ab,M.tage);r.plan=M.c;r.ohne=ohne.c;r.hp=M.p.hp;r.stufe=M.p.stufe;r.darf=M.p.hp>=MIN_HP?1:0;r.uebt=M.tage.some(function(q){return q.was==='spar'})?1:0;r.wert=wert(M.c,r.preis);
  r.ueben=!r.zeit?'zeit':x.sorte==='katze'||x.sorte==='baer'?x.sorte:r.partner<PARTNER?'partner':r.punkteT<PUNKT?'lohntkaum':'lohnt';
  r.plus=M.c&&jetzt?M.c.sieg-jetzt.sieg:0;
  r.urteil=!r.darf||M.p.hp<SOLL[x.sorte]?'muede':M.c&&M.c.sieg<(form==='bite'?CHANCENLOS1:CHANCENLOS)?'weak':r.selbst?'selbst':r.plus<GEHJETZT?'go':r.uebt?'train':'rest';if(!r.darf)r.nicht='schwach';return r}
 function gut(r){return !!r&&!r.nicht&&(r.urteil!=='muede'&&r.urteil!=='weak')}
 // Höchstens drei: das gefragte Tier zuerst, sonst die besten
 function drei(E,ids,frei,wahl){var L=ids.map(function(id){return rat(E,id,frei[id])}).filter(Boolean);L.sort(function(a,b){return(b.id===wahl)-(a.id===wahl)||gut(b)-gut(a)||(!b.nicht)-(!a.nicht)||(b.wert||0)-(a.wert||0)||(a.id<b.id?-1:1)});return L.slice(0,3)}
 function naechstes(tag){var n=KT.naechster(tag),p=KT.platz(n);return p?{tag:n,form:p.form}:null}
 // Schwanz eines laufenden Plans neu, wenn er noch nicht bis zum Turnier reichte oder der Ort sich geändert hat: eigene Tage bleiben
 function nachziehen(t,form,ab,alt,tag){var M={},R=[];(alt||[]).forEach(function(q){if(q.was==='spar'||q.was==='rest')M[q.tag]=q.was});for(var d=tag;d<ab;d++)if(d>tag||M[d])R.push({tag:d,was:M[d]||'rest'});return ganz(t,form,ab,R)}
 return{welt:welt,prognose:prognose,verteilung:verteilung,NACH:NACH,VORTEIL:VORTEIL,abfahrt:abfahrt,formVon:formVon,vor:vor,rat:rat,drei:drei,gut:gut,naechstes:naechstes,nachziehen:nachziehen,SOLL:SOLL}}

if(NODE){module.exports={AUS:AUS,bau:function(){return bau({TT:require('../tiertraining.js'),TS:require('../tierstall.js'),W:require('../tierwaage.js'),KT:require('../tierturnier-termine.js'),TM:require('./mann.js')})}};return}

// ══════ 2. Worker ══════
if(WORKER){var R0=null,ORTE='../',ORIG=root.importScripts;
 // Die Dateien des Weltkerns nennen ihre Nachbarn ab at3/, dieser Worker wohnt eins tiefer
 var drauf=function(u){return/^([a-z]+:|\/)/.test(u)?u:ORTE+u};root.importScripts=function(){return ORIG.apply(root,[].map.call(arguments,drauf))};
 var XH=root.XMLHttpRequest;root.XMLHttpRequest=function(){var x=new XH(),o=x.open;x.open=function(m,u,a){return o.call(x,m,drauf(u),a)};return x};
 var rechner=function(){if(!R0){root.importScripts('tiertraining.js'+Q,'tierstall.js'+Q,'tierwaage.js'+Q,'tierring/mann.js'+Q,'tierturnier-termine.js'+Q);R0=bau({TT:root.AT3TIERTRAINING,TS:root.AT3TIERSTALL,W:root.AT3TIERWAAGE,KT:root.AT3TIERTERMINE,TM:root.AT3TIERMANN})}return R0};
 var EE=null,MAL={};
 // Tierbild: sechs Bilder gehen, eins steht, auf die Bildgröße eingepasst (wie tieralbum-ui.js und beastrium.js, Zeichner aus 1.0 unverändert)
 var maler=function(d){var L={wolf:'hund',rind:'stier'}[d.klasse]||d.klasse,N=7,X,fn,W=520,H=380,q=1.5,x0=W,x1=-1,y0=H,y1=-1,i,x,y,n,c,g;
  if(!MAL[L]){if(!root.MG){root.window=root;root.MG={s:{},clamp:function(v,a,b){return v<a?a:v>b?b:v},dist:function(a,b){return Math.hypot(a.x-b.x,a.y-b.y)},angle:function(a,b){return Math.atan2(b.y-a.y,b.x-a.x)}}}
   if(L==='hahn')root.importScripts('../hahn-engine.js'+Q,'hahn/rassen.js'+Q,'hahn/zeichner.js'+Q);else if(L==='hund')root.importScripts('../hund.js'+Q);else root.importScripts('../'+L+'.js'+Q,'../'+L+'-koepfe.js'+Q);MAL[L]=1}
  c=new OffscreenCanvas(d.w*N,d.h);g=c.getContext('2d');g.imageSmoothingEnabled=false;
  if(L==='hahn'){X=root.CF;var A=root.AT3HAHN,r=A.nach[d.rasse];if(!r)throw new Error('breed '+d.rasse);root.AT3HAHNBILD.haken(X);if(!MAL[r.grp]){root.importScripts('hahn/gruppe-'+r.grp+'.js'+Q);MAL[r.grp]=1}
   var V=A.neu(X,d.seed,{rasse:r.id,tag:0,minQuality:5,maxQuality:7}),raster=function(w,h,ox,oy,s,pose){var G=new X.PixGrid(w,h),P=new X.Painter(G);P.setT(ox,oy,s,1,0,0,-14);X.drawRoosterSide(P,V,pose,0);return G},M=raster(260,220,130,180,2,{});
   for(y=0;y<220;y++)for(x=0;x<260;x++)if(M.d[y*260+x]>>>24>120){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
   var pw=d.w/2|0,ph=d.h/2|0,k=Math.min((pw-8)/((x1-x0+1)/2),(ph-6)/((y1-y0+1)/2))*.86;
   for(i=0;i<N;i++){var u=i/6*2*Math.PI,E=raster(pw,ph,Math.round(pw/2-((x0+x1+1)/2-130)/2*k),Math.round(ph-3-(y1+1-180)/2*k),k,i<6?{stepN:Math.sin(u)*2||.01,stepF:-Math.sin(u)*2,headX:Math.cos(u)*1.2}:{}),t=new OffscreenCanvas(pw,ph);
    t.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(E.d.buffer,E.d.byteOffset,pw*ph*4),pw,ph),0,0);g.drawImage(t,i*d.w,0,pw*2,ph*2)}return c.transferToImageBitmap()}
  if(L==='hund'){X=root.DOG;var h=X.create(d.rasse,d.seed),a={dog:h,P:X.params(h),id:null,g:{dead:false,name:h.name},team:0,mode:'stand',clock:1,duration:1,cyc:0,moveSpeed:0,wounds:[],gore:{},bleed:{},mouthBlood:0,energy:100,hit:0,z:0,spray:[],a:0,down:false,raceStretch:1};
   fn=function(g,i,x,y,k){a.moveSpeed=i<6?38*a.P.sz:0;a.cyc=i<6?i/6:0;X.draw(g,a,x,y,k,1,{time:i<6?i*.07:0,noShadow:true,pool:false})}}
  else{X=root[{baer:'BAER',katze:'KATZE',stier:'STIER'}[L]];var T=X.create(d.rasse,d.seed),F=T.appearance||{},z=0,s=function(n){while(n-->0){z+=1/30;X.step(b,1/30,z)}};
   if(L==='katze'&&F.mane>.1){if(d.weib){F.mane=.01;T.height=Math.round(T.height*.88);T.length=Math.round(T.length*.9);T.sex='Female'}else F.mane=Math.max(F.mane,1)}      // Löwin ohne Mähne, wie im Käfig
   var b=X.actor(T,'stand');b.facing=1;X.go(b,'walk');s(150);var c0=b.cyc||0,steht=0;
   fn=function(g,i,x,y,k){if(i<6){b.cyc=c0+i/6}else if(!steht){steht=1;X.go(b,null);s(150)}X.draw(g,b,x,y,k,1,{time:i<6?z+i*.08:z,noShadow:true})}}
  // Messen an allen Schritten, dann einmal passend zeichnen; das Stehbild kommt zuletzt, weil es die Figur verstellt
  c=new OffscreenCanvas(W,H);var m=c.getContext('2d',{willReadFrequently:true});for(i=0;i<6;i++)fn(m,i,W/2,H*.8,q);n=new Uint32Array(m.getImageData(0,0,W,H).data.buffer);
  for(y=0;y<H;y++)for(x=0;x<W;x++)if(n[y*W+x]>>>24>120){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<0)throw new Error('empty '+d.rasse);
  var bw=(x1-x0+1)/q,bh=(y1-y0+1)/q,kk=Math.min((d.w-12)/bw,(d.h-14)/bh)*Math.max(.74,Math.min(1,Math.pow(Math.sqrt(bw*bh)/{hund:62,baer:80,katze:78,stier:110}[L],.6)));
  c=g.canvas;for(i=0;i<N;i++){g.save();g.beginPath();g.rect(i*d.w,0,d.w,d.h);g.clip();fn(g,i,i*d.w+Math.round(d.w/2-((x0+x1+1)/2-W/2)/q*kk),Math.round(d.h-7-(y1+1-H*.8)/q*kk),kk);g.restore()}
  return c.transferToImageBitmap()};
 root.onmessage=function(e){var d=e.data,t0=root.performance.now(),a;try{
   if(d.tun==='bild'){var b=maler(d);root.postMessage({nr:d.nr,erg:b,ms:root.performance.now()-t0},[b]);return}
   var R=rechner();if(d.E)EE=d.E;
   if(d.tun==='vor')a={L:R.vor(EE),naechstes:R.naechstes(EE.termin.tag+1)};else if(d.tun==='drei')a=R.drei(EE,d.ids,d.frei,d.wahl);else if(d.tun==='rat')a=R.rat(EE,d.id,d.frei,d.eigene);
   else if(d.tun==='wache')a=d.L.map(function(x){var f=R.formVon(EE,x.tier),ab=R.abfahrt(EE.termin,EE.tag,EE.tick);return{id:x.id,form:f,ab:ab,tage:ab<0||!f?[]:R.nachziehen(EE.termin,f,ab,x.plan,EE.tag)}});
   root.postMessage({nr:d.nr,erg:a,ms:root.performance.now()-t0})}catch(x){root.postMessage({nr:d.nr,fehler:String(x&&x.stack||x)})}};
 return}
if(!D||root.L4TIERTURNIER)return;

// ══════ 3. Seite und Wache im Hauptkern ══════
var SRC=D.currentScript&&D.currentScript.src||'',V=(SRC.match(/[?&]v=([^&#]+)/)||[])[1]||'',VV=V?'?v='+V:'',AT3=SRC.replace(/tierring\/[^/]*([?#].*)?$/,'');
var TX=null,O=null,FOKUS=null,NR=0,W=null,WART={},STAND=null,HOLT=false,PROBE=null,UHR=0,LETZTM={rat:0,bild:0,bau:0},NAMEN=null,KOPF=null,BILDER={},BILDW=null,ZULETZT=null;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function hat(k){return !!TX&&typeof TX[k]==='string'}
function t(k,w){return String(hat(k)?TX[k]:k).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function kern(){if(PROBE)return PROBE;var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();return k&&k.tierturnier&&k.tierstall?k:null}
function ruhig(){return !!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches)}
function tickJetzt(d){var k=kern(),z=k&&k.zustand;return z&&z.tick>=d*TAG&&z.tick<(d+1)*TAG?z.tick:d*TAG+TAG/2}
function heute(){var k=kern(),z=k&&k.zustand;return z&&z.tick>0?Math.floor(z.tick/TAG):STAND?STAND.tag:0}

// ── Rechner ──
function werker(){if(!W){W=new root.Worker(AT3+'tierring/rat.js'+(Q?Q+(V?'&v='+V:''):VV));W.onmessage=function(e){var d=e.data,f=WART[d.nr];delete WART[d.nr];if(!f)return;if(d.fehler)f[1](new Error(d.fehler));else{if(d.ms)LETZTM.rat=d.ms;f[0](d.erg)}};
  W.onerror=function(e){var L=WART;WART={};for(var k in L)L[k][1](new Error(e&&e.message||'worker'));werkerWeg()}}return W}
function werkerWeg(){if(W){W.terminate();W=null}}
function frage(d){return new Promise(function(ja,nein){d.nr=++NR;WART[d.nr]=[ja,nein];werker().postMessage(d)})}

// ── Daten holen ──
function lies(){var k=kern();if(!k)return Promise.reject(new Error('no core'));return Promise.all([k.tierstall(),k.tierturnier(),k.tiertraining?k.tiertraining():null]).then(function(r){var S=r[0],T=r[1];if(!S||!T)return null;STAND={tag:S.tag,termin:T.naechster,lauf:T.lauf,plan:S.plan,tiere:S.tiere};
  var bq=k.zustand&&k.zustand.bossquest;return{S:S,T:T,E:{tag:S.tag,tick:tickJetzt(S.tag),tiere:S.tiere,plan:S.plan,training:r[2],horn:bq&&bq.faden&&bq.faden.horn?1:0,formen:formLies(T.naechster),termin:T.naechster,geladen:T.geladen||[]}}})}
// Die zugesagte Form (großer Ring oder One Bite) kennt der Plan im Spielstand nicht, sie steht hier daneben. Fehlt sie (anderes Gerät), gilt die Form des Termins
var FORMEN={};function formLies(t){var M=FORMEN;try{M=JSON.parse(root.localStorage.getItem('at3tk13f')||'null')||FORMEN}catch(e){}return t&&M.t===t.id?M.f||{}:{}}
function formMerk(t,id,f){var M={t:t.id,f:formLies(t)};if(f)M.f[id]=f;else delete M.f[id];FORMEN=M;try{root.localStorage.setItem('at3tk13f',JSON.stringify(M))}catch(e){}}
// Wer hat schon zugesagt: Plan mit Kampf am Tag dieses Termins
function zusagen(S,t){return t?Object.keys(S.plan||{}).filter(function(id){return S.plan[id].some(function(q){return q.was==='fight'&&q.von==='plan'&&q.tag===t.tag})||offenLang(S,id,t)}):[]}
// Ein Plan ohne Kampf, der bis ans Ende der 14 Tage reicht: Das Turnier liegt noch hinter dem Rand
function offenLang(S,id,t){var P=(S.plan[id]||[]).filter(function(q){return q.von==='plan'}),z=P[P.length-1];return !!z&&(z.was==='rest'||z.was==='spar'||z.was==='road')&&z.tag>=S.tag+VOR-3&&t.tag>z.tag}

// ── Missionstafel und Tierkarte ──
function lage(){if(!TX||!kern())return{ja:false,warum:t('mission.frage')};var d=heute(),s=STAND;if(!s||s.tag!==d){if(!HOLT){HOLT=true;lies().then(function(x){HOLT=false;if(!x)STAND={tag:d,nie:1};var M=root.L4MISSION;if(M&&M.offen&&M.offen()){var e=D.querySelector('#ludus4 .l4m-liste'),y=e&&e.scrollTop;M.tafel(M.offen());e=D.querySelector('#ludus4 .l4m-liste');if(e)e.scrollTop=y||0}},function(){HOLT=false})}
   if(!s)return{ja:true,warum:t('mission.frage')}}
 if(s.lauf)return{ja:true,warum:t('mission.weg')};if(!s.termin)return{ja:false,warum:t(s.nie?'aus':'mission.nie')};var n=s.termin.tag-d,z=zusagen(s,s.termin)[0],x=z&&s.tiere.filter(function(a){return a.id===z})[0];
 return{ja:true,warum:n<=0?t('mission.heute'):x?t('mission.plan',{n:n,name:x.name}):n===1?t('mission.1'):t('mission.n',{n:n})}}
function stallId(x){return typeof x==='string'?x:x.stall||(x.quelle==='zwinger'?'h:':'t:')+x.id}
function knopf(x){if(AUS||!TX||!x||!kern())return '';stil();return '<div class="tk13k"><button type="button" class="knopf klein" data-tk13="'+esc(stallId(x))+'">'+esc(t('karte.knopf'))+'</button></div>'}
function an(karte){if(AUS||!karte)return;[].forEach.call(karte.querySelectorAll('[data-tk13]'),function(b){b.onclick=function(){auf({id:b.getAttribute('data-tk13'),von:'karte'})}})}

// ── Sprüche: keiner kommt wieder, bevor alle passenden dran waren ──
var DRAN={};function merkeL(){try{return JSON.parse(root.localStorage.getItem('at3tk13q')||'{}')||{}}catch(e){return DRAN}}
function spruch(k,w){var L=TX.q[k]||[],M,n;if(!L.length)return '';M=merkeL();n=(M[k]|0)%L.length;M[k]=n+1;DRAN=M;try{root.localStorage.setItem('at3tk13q',JSON.stringify(M))}catch(e){}return L[n].replace(/\{(\w+)\}/g,function(m,a){return w&&w[a]!=null?w[a]:m})}
function sagt(k,w){if(O.q&&O.q.k===k+(w&&w.name||''))return O.q.s;O.q={k:k+(w&&w.name||''),s:spruch(k,w)};O.redet=20;return O.q.s}

// ── Aufbau ──
function tierVon(id){return O.d.S.tiere.filter(function(x){return x.id===id})[0]||null}
function artName(x){return x.sorte!=='hahn'&&NAMEN&&(NAMEN[x.klasse==='hund'?'hund.'+x.rasse:x.art])||x.sorte==='hahn'&&NAMEN&&NAMEN['hahn.'+x.rasse]||t('art.'+x.sorte)}
function kilo(n){return n>=10?Math.round(n):Math.round(n*10)/10}
function proz(p){return Math.round(p*100)}
function schaedel(n,wort){var h='<span class="tk13sk" role="img" aria-label="'+esc(t('gefahr',{n:n,wort:wort||''}))+'">';for(var i=0;i<5;i++)h+='<svg viewBox="0 0 7 7" width="21" height="21" class="'+(i<n?'':'o')+'"><path fill-rule="evenodd" d="M1 0h5v1h1v3h-1v1h-1v2h-1v-1h-1v1h-1v-2h-1v-1h-1v-3h1zM1 2v2h2v-2zM4 2v2h2v-2z"/></svg>';return h+'</span>'}
var MUENZE='<svg viewBox="0 0 11 11" width="22" height="22" aria-hidden="true"><path fill="#4a3408" d="M3 0h5v1h2v2h1v5h-1v2h-2v1h-5v-1h-2v-2h-1v-5h1v-2h2z"/><path fill="#f0cc5a" d="M3 1h5v1h1v1h1v5h-1v1h-1v1h-5v-1h-1v-1h-1v-5h1v-1h1z"/><path fill="#b08a2a" d="M8 2h1v1h1v5h-1v1h-1v1h-5v-1h4v-1h1zM5 3h2v5h-2z"/><path fill="#fff1b0" d="M3 2h3v1h-3v3h-1v-3h1z"/></svg>';
function balken(k,p){p=Math.max(0,Math.min(100,Math.round(p)));return '<span class="tk13b"><span>'+esc(t(k))+'</span><span class="tk13r" role="meter" aria-label="'+esc(t(k))+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+p+'"><i class="'+k+'" style="width:'+p+'%"></i></span></span>'}
function passt(x,r){if(r.geht)return t('geht');if(r.nicht){if(r.nicht==='karte'||r.nicht==='ring1')return t('nicht.'+r.nicht,{name:r.wer});if(r.nicht==='spaet')return t('nicht.spaet');if(r.nicht==='noring')return t('grund.noring');return t('nicht.'+r.nicht,{tag:r.bis,hp:Math.round(r.hp||0)})}
 if(r.urteil==='muede')return t('muede',{hp:Math.round(r.hp),soll:r.soll});if(r.urteil==='weak')return t('chancenlos');
 var L=[];if(r.klasse>=2)L.push(t('passt.schwer'));if(x.hp>=90)L.push(t('passt.ruhe'));if(x.gelernt>=40)L.push(t('passt.klug'));if(r.plan&&r.plan.skulls<=2)L.push(t('passt.stark'));if(O.d.T.naechster.liebling===x.sorte)L.push(t('passt.liebling'));return L.length?t('passt',{l:L.slice(0,3).join(', ')}):t('passt.roh')}
function tierKarte(r){var x=tierVon(r.id),wahl=r.id===O.wahl;return '<button type="button" class="tk13p tk13t'+(wahl?' wahl':'')+(r.nicht?' zu':'')+'" aria-pressed="'+wahl+'" data-tier="'+esc(r.id)+'"><canvas width="176" height="124" data-bild="'+esc(r.id)+'" aria-hidden="true"></canvas><span class="tk13i"><span class="n"><b>'+esc(x.name)+'</b> <small>'+esc(t('kg',{art:artName(x),kg:kilo(x.kg)}))+'</small></span>'+
  balken('gesund',x.hp)+balken('gelernt',x.stufe>=6?100:x.gelernt)+'<small class="f">'+esc(passt(x,r))+'</small></span></button>'}
function band(r,fest){var B=r.tage,h='<div class="tk13d">';B.forEach(function(q){var eigen=q.was==='rest'||q.was==='spar',tp=eigen&&!fest;h+=(tp?'<button type="button" data-tag="'+q.tag+'" aria-label="'+esc(t('tag.aria',{tag:q.tag,was:t('was.'+q.was)}))+'"':'<span')+' class="'+q.was+'"><small>'+q.tag+'</small><b>'+esc(t('was.'+q.was))+'</b></'+(tp?'button>':'span>')});
 return h+'</div>'}
function zahl(k,c){return '<div class="'+k+'"><span>'+esc(t('zahl.'+k))+'</span><b>'+esc(c?t('zahl.prozent',{p:proz(c.sieg)}):t('zahl.unklar'))+'</b></div>'}
function urteil(x,r){var L=[],w={name:x.name,p:Math.max(0,proz(r.plus||0)),hp:Math.round(r.hp),soll:r.soll,art:t('artpl.'+x.sorte)};if(r.urteil==='selbst')w.p=(r.plus<0?'-':'+')+Math.abs(proz(r.plus));L.push(t('urteil.'+r.urteil,w));
 if((r.urteil==='muede'||r.urteil==='weak')&&O.naechstes)L[0]+=' '+naechstText();
 L.push(t('ueben.'+r.ueben,{name:x.name,p:Math.max(0,proz(r.punkteT)),art:w.art}));return '<p class="u">'+esc(L[0])+'</p><p class="u2">'+esc(L[1])+'</p>'}
function naechstText(){return O.naechstes?t('naechstes',{form:t('form.'+O.naechstes.form),tag:O.naechstes.tag}):''}
function quintus(s){return '<div class="tk13p tk13q"><canvas width="112" height="112" role="img" aria-label="Quintus Synergus"></canvas><p>“'+esc(s)+'”</p></div>'}
function turnier(r){var T=O.d.T.naechster,x=r&&tierVon(r.id),form=r&&r.form||T.form,P=r&&r.preis||[],g=P.reduce(function(a,b){return a+b},0),c=r&&(r.plan||r.jetzt),stift=O.d.S.tag<T.ansage&&!T.fest;
 return '<div class="tk13p tk13f"><div class="z"><h2>'+esc(t('form.'+form))+'</h2><span>'+esc(t('tag',{tag:T.tag}))+'</span></div><div class="z"><span class="l"><span'+(stift?' class="stift"':'')+'>'+esc(T.arena||'')+'</span>'+(x?' · '+esc(t('ring.'+x.sorte))+(r.klasse>=0?' · '+esc(t('gewicht.'+r.klasse)):''):'')+'</span>'+
  (g?'<span class="g" role="img" aria-label="'+esc(t('preis',{g:g}))+'">'+MUENZE+'<b>'+g.toLocaleString('en-US')+'</b></span>':'')+'</div><div class="z">'+(c?schaedel(c.skulls,c.wort):'<span></span>')+'<span class="l re">'+esc(t('form.'+form+'.sub'))+'</span></div>'+
  (x&&form!==T.form?'<p class="l">'+esc(r.klein?t('nur.klein',{haupt:t('form.'+T.form),name:x.name}):T.form==='ark'?t('nur.ark'):t('nur.bite',{haupt:t('form.'+T.form),name:x.name}))+'</p>':'')+(stift?'<p class="l"><small>'+esc(t('bleistift.lang',{tag:T.ansage}))+'</small></p>':'')+'</div>'}
function plan(x,r){var ja=O.zusage.indexOf(r.id)>=0,form=r.form,eig=r.tage.some(function(q){return q.was==='rest'||q.was==='spar'});return '<div class="tk13p tk13pl"><h3>'+esc(t(ja?'plan.titel.ja':'plan.titel'))+'</h3>'+band(r,O.wartet)+'<p class="l">'+esc(t(eig?'plan.tippe':'plan.keine'))+'</p><div class="tk13z">'+zahl('jetzt',r.jetzt)+zahl('plan',r.plan)+zahl('ohne',r.ohne)+'</div>'+
  '<p class="l">'+esc(t(r.plan?'zahl.'+form:'zahl.leer'))+'</p>'+(r.plan?'<p class="l">'+esc(t(x.sorte==='rind'&&form!=='dinner'?'tod.rind':'tod',{p:proz(r.plan.tod)}))+'</p>':'')+urteil(x,r)+'</div>'}
function kn(k,w,tu,rot,zu){return '<button type="button" class="tk13kn'+(rot?' rot':'')+'" data-tu="'+tu+'"'+(zu?' disabled':'')+'>'+esc(t(k,w))+'</button>'}
function jagd(){var M=root.L4MISSION,A=M&&M.arten?M.arten():[],f=function(id){return A.filter(function(a){return a.id===id&&(!a.zeigt||a.zeigt())})[0]},s=f('search-wilds'),h=f('hunt-beasts'),b;
 if(s){b=s.bereit();if(b&&b.ja)return{id:'search-wilds',k:'suchen'}}if(h){var c=h.bereit();if(c&&c.ja)return{id:'hunt-beasts',k:'jagen'};b=b||c}return{id:'',k:'suchen',grund:b&&b.warum||t('grund.x')}}
function seite(){var o=O,d=o.d,h='',fuss='',S=d&&d.S,T=d&&d.T,T0=T&&T.naechster,l=T&&T.lauf,r=o.L&&o.L.filter(function(a){return a.id===o.wahl})[0]||null,x=r&&tierVon(r.id),J=null,tot=T&&T.letzt&&(T.letzt.tote||[]).length&&S.tag<=Math.max(T.letzt.tag,T.letzt.heim)?T.letzt.tote[0]:l&&l.tote&&l.tote.length?l.tote[0]:null;
 var nach=function(k,w){return quintus(tot?sagt('tot',{name:tot.name}):sagt(k,w))};
 if(o.fehler)return{h:'<div class="tk13p"><p>'+esc(t(o.fehler))+'</p></div>',f:kn('fertig',null,'zu',1)};
 if(!d)return{h:'<div class="tk13p"><p>'+esc(t('laedt'))+' …</p></div>',f:''};
 if(l){var n=(l.tiere||[]).map(function(a){return a.name}).filter(Boolean).join(' & ');h=nach('unterwegs',{name:n})+'<div class="tk13p"><h2>'+esc(t('form.'+l.form))+'</h2><p class="gr">'+esc(n)+'</p><p>'+esc(t('lauf.'+l.st,{ab:Math.floor(l.ab/TAG),tag:l.st==='heim'?Math.floor(l.heim/TAG):l.tag}))+'</p>'+(l.gold?'<p>'+esc(t('lauf.gold',{g:l.gold}))+'</p>':'')+(T0&&T0.tag!==l.tag?'<p class="l">'+esc(t('naechstes',{form:t('form.'+T0.form),tag:T0.tag}))+'</p>':'')+'</div>';return{h:h,f:kn('fertig',null,'zu',1)}}
 if(!T0)return{h:'<div class="tk13p"><p>'+esc(t('mission.nie'))+'</p></div>',f:kn('fertig',null,'zu',1)};
 if(!S.tiere.length){J=jagd();h=nach('keintier')+turnier(null)+'<div class="tk13p"><h3>'+esc(t('keintier.titel'))+'</h3><p>'+esc(t('keintier.text',{art:t('ring.'+T0.liebling)}))+'</p>'+(J.id?'':'<p class="l">'+esc(t('suchen.zu',{grund:J.grund}))+'</p>')+'</div>';return{h:h,f:kn('spaeter',null,'zu')+kn(J.k,null,'jagd',1,!J.id)}}
 var L=o.L,gutL=L.filter(function(a){return !a.nicht&&a.urteil!=='muede'&&a.urteil!=='weak'}),spaet=L.length&&L.every(function(a){return a.nicht==='spaet'}),ja=o.zusage.indexOf(o.wahl)>=0,k;
 if(ja)k='zugesagt';else if(o.ab)k='abgesagt';else if(spaet)k='spaet';else if(!gutL.length&&!o.gefragt){k=L.every(function(a){return a.nicht==='wound'||a.nicht==='schwach'})?'alleVerletzt':L.every(function(a){return a.nicht==='wound'||a.nicht==='schwach'||a.urteil==='muede'})?'alleMuede':'unpassend'}else k=!r.nicht&&r.urteil==='weak'?'schwach':r.urteil==='muede'||r.nicht==='schwach'||r.nicht==='wound'?'muede':r.nicht?'unpassend':x.sorte;
 h=nach(k,{name:x.name});if(o.meld)h+='<div class="tk13p tk13m" role="status"><p>'+esc(o.meld)+'</p></div>';h+=turnier(spaet?null:r);
 if(spaet)h+='<div class="tk13p"><p>'+esc(t('spaet'))+' '+esc(naechstText())+'</p></div>';
 h+=L.map(tierKarte).join('');var mehr=S.tiere.length-L.length;if(mehr>0)h+='<p class="tk13mehr">'+esc(t('mehr',{n:mehr}))+'</p>';
 if((!r.nicht||r.geht)&&r.tage.length)h+=plan(x,r);else if(r.nicht==='schwach')h+='<div class="tk13p">'+urteil(x,r)+'</div>';
 if(!gutL.length&&!spaet&&k==='unpassend')h+='<div class="tk13p"><p>'+esc(t('unpassend.text',{art:t('ring.'+T0.liebling)}))+' '+esc(naechstText())+'</p></div>';
 if(spaet)fuss=kn('fertig',null,'zu',1);
 else if(ja)fuss=kn('absagen',null,'absagen',0,o.wartet)+kn(o.wartet?'moment':'fertig',null,'zu',1,o.wartet);
 else if(r.nicht){J=k==='unpassend'?jagd():null;fuss=kn('nein',null,'nein')+(J&&J.id?kn(J.k,null,'jagd',1):kn('fertig',null,'zu',1))}
 else if(k==='unpassend'&&(J=jagd()).id)fuss=kn('nein',null,'nein')+kn(J.k,null,'jagd',1);      // wer trotzdem will, tippt das Tier an
 else fuss=kn('nein',null,'nein')+kn(o.wartet?'moment':r.urteil==='muede'||r.urteil==='weak'?'ja.trotz':r.ab<=S.tag?'ja.los':'ja',{name:x.name},'ja',r.urteil!=='muede'&&r.urteil!=='weak',o.wartet||!r.darf);
 return{h:h,f:fuss}}
function zeichne(oben){if(!O)return;var t0=root.performance.now(),e=O.el,I=e.querySelector('.tk13in'),y=oben?0:I.scrollTop,ak=D.activeElement,fo=ak&&e.contains(ak)?['data-tier','data-tag','data-tu'].map(function(a){return ak.getAttribute(a)!=null?'['+a+'="'+(root.CSS&&root.CSS.escape?root.CSS.escape(ak.getAttribute(a)):ak.getAttribute(a))+'"]':''}).join(''):'',s=seite();
 I.innerHTML=s.h;e.querySelector('.tk13fu').innerHTML=s.f;e.querySelector('.tk13tag').textContent=O.d?t('tag',{tag:O.d.S.tag}):'';I.scrollTop=y;if(fo){var f=e.querySelector(fo);if(f&&!f.disabled)f.focus({preventScroll:true})}
 LETZTM.bau=root.performance.now()-t0;male();bilderHolen()}

// ── Bilder: Quintus aus dem Bildbogen des Komitees, Tiere aus dem Malkern. Acht Bilder je Sekunde, bei „Bewegung reduzieren“ still ──
function male(){if(!O)return;var e=O.el,n=O.takt|0,still=ruhig(),q=e.querySelector('.tk13q canvas'),g;
 if(q&&KOPF){var j=KOPF.j,fo=j.folgen[O.redet>0&&!still?'reden':n%96>84&&!still?'zaehne':'stehen'],b=j.b[fo.b[still?1:n%fo.b.length]],ge=b[10]||[0,-88],z=q.width/56;g=q.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#3a2616';g.fillRect(0,0,112,112);g.save();g.beginPath();g.rect(0,0,112,112);g.clip();
  g.drawImage(KOPF.img,b[0],b[1],b[2],b[3],Math.round(-(b[4]+ge[0]-28+4)*z),Math.round(-(b[5]+ge[1]-28-2)*z),b[2]*z,b[3]*z);g.restore()}
 [].forEach.call(e.querySelectorAll('canvas[data-bild]'),function(c,i){var B=BILDER[c.getAttribute('data-bild')],w=c.width,h=c.height,p=n+i*17,ph=p%72,f=still||c.getAttribute('data-bild')!==O.wahl?6:ph<30?ph%6:6,k;if(c._f===f&&c._b===B)return;c._f=f;c._b=B;g=c.getContext('2d');g.imageSmoothingEnabled=false;
  g.fillStyle='#c79f62';g.fillRect(0,0,w,h);for(k=0;k<70;k++){g.fillStyle=['#b98f52','#d5b27a','#a87f45'][k%3];g.fillRect(k*53%w&~1,(k*k*7+k*29)%h&~1,k%4?4:8,2)}g.fillStyle='#a87f45';g.fillRect(0,h-16,w,16);for(k=0;k<30;k++){g.fillStyle=k%2?'#8e6a38':'#c79f62';g.fillRect(k*37%w&~1,h-14+k*5%12&~1,8,2)}      // Sand der Grube
  if(B&&B!==1){g.fillStyle='rgba(58,34,16,.35)';g.fillRect(w*.2|0,h-10,w*.6|0,4);g.drawImage(B,f*w,0,w,h,0,0,w,h)}})}
function bilderHolen(){if(!O||!O.L||!root.OffscreenCanvas)return;var o=O;o.L.forEach(function(r){var x=tierVon(r.id);if(!x||BILDER[r.id])return;BILDER[r.id]=1;
  if(!BILDW)try{BILDW=new root.Worker(AT3+'tierring/rat.js'+VV);BILDW.n=0;BILDW.onmessage=function(e){var d=e.data;if(d.erg){BILDER[d.nr]=d.erg;LETZTM.bild=d.ms;male()}else if(root.console)console.warn('TK13 picture:',d.fehler);if(BILDW&&--BILDW.n<=0){BILDW.terminate();BILDW=null}};BILDW.onerror=function(){if(BILDW)BILDW.terminate();BILDW=null}}catch(e){return}
  BILDW.n++;BILDW.postMessage({tun:'bild',nr:r.id,klasse:x.klasse,rasse:x.rasse,seed:x.seed,weib:o.weib&&o.weib[x.id]?1:0,w:176,h:124})})}
function takt(){if(!O)return;O.takt=(O.takt|0)+1;if(O.redet>0)O.redet--;if(!D.hidden&&!ruhig())male()}
function kopfLaden(){if(KOPF)return;Promise.all([root.fetch(AT3+'komitee/synergus.json'+VV).then(function(r){return r.json()}),new Promise(function(ok,no){var i=new root.Image();i.onload=function(){ok(i)};i.onerror=no;i.src=AT3+'komitee/synergus.png'+VV})]).then(function(r){KOPF={j:r[0],img:r[1]};male()}).catch(function(){})}
function namenLaden(){var k=kern();if(NAMEN||!k||!k.album)return Promise.resolve();return Promise.resolve(k.album()).then(function(a){if(!a||!a.arten)return;NAMEN={};a.arten.concat(a.haehne||[]).forEach(function(x){NAMEN[x.id]=x.name})}).catch(function(){})}
function weibLaden(o){var k=kern();if(!k||!k.glaDaten)return Promise.resolve();return Promise.resolve(k.glaDaten({wf:1})).then(function(r){o.weib={};((r&&r.wf||r||{}).tiere||[]).forEach(function(x){if(x.weib===1)o.weib['t:'+x.id]=1})}).catch(function(){})}

// ── Öffnen, rechnen, bedienen ──
function laden(){var o=O,nr=++o.lade;return Promise.all([lies(),o.erst?null:Promise.all([namenLaden(),weibLaden(o)])]).then(function(a){var d=a[0];if(O!==o||nr!==o.lade)return;o.erst=1;if(!d){o.fehler='aus';zeichne();return}
  if(d.T.lauf||!d.T.naechster||!d.S.tiere.length){o.d=d;o.L=[];zeichne();return}
  if(o.d&&o.d.S.tag!==d.S.tag)o.eigene={};
  return frage({tun:'vor',E:d.E}).then(function(v){if(O!==o||nr!==o.lade)return;var Z=zusagen(d.S,d.T.naechster),ids=[],k=kern();[o.wahl].concat(Z,v.L.map(function(x){return x.id})).forEach(function(id){if(id&&ids.indexOf(id)<0&&ids.length<8&&d.S.tiere.some(function(x){return x.id===id}))ids.push(id)});
   return Promise.all(ids.map(function(id){return k.tierstall(id)})).then(function(F){var frei={};F.forEach(function(f,i){frei[ids[i]]=f&&f.frei||null});return frage({tun:'drei',ids:ids,frei:frei,wahl:o.wahl||Z[0]||''})}).then(function(L){if(O!==o||nr!==o.lade)return;
    o.d=d;o.naechstes=v.naechstes;o.zusage=Z;o.L=L;if(!L.some(function(r){return r.id===o.wahl}))o.wahl=L.length?L[0].id:null;
    // Zugesagte zeigen ihren echten Plan; der Karren fasst zwei, Bär und Katze fahren allein
    var voll=Z.length?d.S.tiere.filter(function(x){return Z.indexOf(x.id)>=0}):[],J=Z.map(function(id){var r=L.filter(function(a){return a.id===id})[0];if(!r)return null;r.geht=1;var M={},n=0;(d.S.plan[id]||[]).forEach(function(q){if(q.was==='spar'||q.was==='rest'){M[q.tag]=q.was;n++}});return frage({tun:'rat',id:id,frei:null,eigene:M}).then(function(q){if(q&&!q.nicht){q.geht=1;L[L.indexOf(r)]=q}})});
    if(voll.length)L.forEach(function(r){var x=d.S.tiere.filter(function(a){return a.id===r.id})[0],f=L.filter(function(a){return a.geht})[0];if(!r.geht&&(voll.length>1||voll.concat(x).some(function(a){return a.sorte==='katze'||a.sorte==='baer'})||f&&f.form!==r.form)){r.nicht=voll.length<2&&!voll.concat(x).some(function(a){return a.sorte==='katze'||a.sorte==='baer'})?'ring1':'karte';r.wer=voll.map(function(a){return a.name}).join(' & ')}});
    return Promise.all(J).then(function(){if(O===o&&nr===o.lade)zeichne()})})})}).catch(function(e){if(O!==o)return;if(root.console)console.warn('TK13:',e);o.fehler='fehler';zeichne()})}
function aktuell(){return O.L.filter(function(r){return r.id===O.wahl})[0]}
function neuRechnen(){var o=O,r=aktuell(),id=o.wahl,nr=o.rnr=(o.rnr|0)+1;return frage({tun:'rat',id:id,frei:null,eigene:o.eigene[id]||null}).then(function(q){if(O!==o||nr!==o.rnr||!q)return;q.geht=r.geht;o.L[o.L.indexOf(r)]=q;zeichne()})}
var BN=0;function kennung(a){return 'tk13'+a+Date.now().toString(36)+(++BN)}
// Befehl schicken und auf seine Quittung warten (Meldung des Tierstalls oder des Turniers)
function befehl(art,w,ev,frageF){var k=kern(),q=w.q=kennung(art.charAt(2));return new Promise(function(ok){var fertig=false,U=[];function da(m){if(fertig||!m||m.q!==q)return;fertig=true;root.removeEventListener(ev,hoer);U.forEach(root.clearTimeout);ok(m)}
  function hoer(e){da(e.detail&&e.detail.meld)}root.addEventListener(ev,hoer);k.befehl(art,w);[400,1500,4000].forEach(function(ms){U.push(root.setTimeout(function(){Promise.resolve(k[frageF]()).then(function(d){da(d&&d.meld)},function(){})},ms))});U.push(root.setTimeout(function(){da({q:q,ok:0,grund:'x'})},9000))})}
function planen(id,tage){return befehl('tkPlan',{id:id,tage:tage.map(function(q){return{tag:q.tag,was:q.was}})},'at3:tierstall','tierstall')}
function frei(id){return befehl('tkFrei',{id:id},'at3:tierstall','tierstall')}
function grund(m){return t(hat('grund.'+m.grund)?'grund.'+m.grund:'grund.x')}
function zusagen2(){var o=O,r=aktuell(),x=r&&tierVon(r.id);if(!r||r.nicht||o.wartet)return;o.wartet=1;zeichne();planen(r.id,r.tage).then(function(m){if(O===o){o.wartet=0;o.ab=0;if(m.ok)formMerk(o.d.T.naechster,r.id,r.form);o.meld=m.ok?t('zugesagt',{ab:r.ab,tag:o.d.T.naechster.tag}):t('los.fehl',{name:x.name,grund:grund(m)})}
  return(m.ok?wache():Promise.resolve()).then(function(){if(O===o)return laden().then(function(){if(O===o)O.el.querySelector('.tk13in').scrollTop=0})})})}
function absagen(){var o=O,id=o.wahl,x=tierVon(id);if(o.wartet)return;o.wartet=1;zeichne();frei(id).then(function(m){if(O!==o)return;o.wartet=0;o.ab=m.ok?1:0;if(m.ok)formMerk(o.d.T.naechster,id,null);o.eigene[id]=null;o.meld=m.ok?t('abgesagt',{name:x.name}):grund(m);laden()})}
function tagTippen(tag){var o=O,r=aktuell(),id=o.wahl,M=o.eigene[id]||(o.eigene[id]={});if(o.wartet)return;r.tage.forEach(function(q){if(q.was==='spar'||q.was==='rest')M[q.tag]=q.was});M[tag]=M[tag]==='spar'?'rest':'spar';
 neuRechnen().then(function(){var q=O===o&&aktuell();if(q&&o.zusage.indexOf(id)>=0)planen(id,q.tage)},function(e){if(root.console)console.warn('TK13:',e)})}
function klick(e){if(!O)return;var b=e.target.closest?e.target.closest('button'):null;if(!b||b.disabled)return;var tu=b.getAttribute('data-tu'),id=b.getAttribute('data-tier'),tag=b.getAttribute('data-tag');
 if(id){if(id!==O.wahl||!O.gefragt){O.wahl=id;O.gefragt=1;O.meld='';O.ab=0;zeichne()}return}if(tag){tagTippen(+tag);return}
 if(tu==='zu')zu();else if(tu==='zurueck'){var v=O.von;zu();if(v==='tafel'&&root.L4MISSION)root.L4MISSION.tafel('mission-board')}else if(tu==='ja')zusagen2();else if(tu==='absagen')absagen();
 else if(tu==='nein'){var s=naechstText();zu();if(s)melde(s)}else if(tu==='jagd'){var J=jagd();if(!J.id)return;zu();if(root.L4U&&root.L4U.zu)try{root.L4U.zu()}catch(x){}root.L4MISSION.go(J.id)}}
function melde(s){var L4=root.L4;if(L4&&L4.zeige)try{L4.zeige('mission-board',s,{ms:5000})}catch(e){}}
function taste(e){if(e.key==='Escape'&&O){e.preventDefault();e.stopPropagation();zu()}}
function auf(o){if(AUS||!TX||!kern())return false;o=o||{};if(O)zu();stil();kopfLaden();FOKUS=D.activeElement;var el=D.createElement('div');el.id='tk13';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',t('titel'));
 el.innerHTML='<div class="tk13bl"><header><button type="button" class="tk13kn" data-tu="zurueck">'+esc(t('zurueck'))+'</button><h1>'+esc(t('titel'))+'</h1><span class="tk13tag"></span><button type="button" class="tk13kn x" data-tu="zu" aria-label="'+esc(t('zu'))+'">X</button></header><div class="tk13in"></div><footer class="tk13fu"></footer></div>';
 D.body.appendChild(el);O={el:el,von:o.von||'',wahl:o.id?stallId(o.id):null,gefragt:o.id?1:0,termin:o.termin||'',eigene:{},zusage:[],L:null,lade:0,takt:0};el.addEventListener('click',klick);root.addEventListener('keydown',taste,true);UHR=root.setInterval(takt,125);zeichne();el.querySelector('[data-tu="zu"]').focus({preventScroll:true});laden();return true}
function zu(){if(!O)return;root.clearInterval(UHR);root.removeEventListener('keydown',taste,true);O.el.remove();O=null;werkerSparen();for(var k in BILDER)if(BILDER[k]&&BILDER[k].close)BILDER[k].close();BILDER={};if(BILDW){BILDW.terminate();BILDW=null}if(FOKUS&&FOKUS.focus&&D.contains(FOKUS))try{FOKUS.focus({preventScroll:true})}catch(e){}FOKUS=null}
function werkerSparen(){if(!O&&!WACHT)werkerWeg()}

// ══════ Wache: führt das Ja aus ══════
var WACHT=null,KERNALT=null,NOCH=0;
function wache(){if(AUS||!TX||!kern())return Promise.resolve();if(WACHT)return WACHT;
 WACHT=wacheLauf().catch(function(e){if(root.console)console.warn('TK13 watch:',e)}).then(function(){WACHT=null;werkerSparen()});return WACHT}
function wacheLauf(d0){var k=kern();return Promise.resolve(k.tierstall()).then(function(S){if(!S||!Object.keys(S.plan||{}).length)return;return lies().then(function(d){if(!d||d.T.lauf||!d.T.naechster)return;var T=d.T.naechster,Z=zusagen(d.S,T);if(!Z.length)return;var name=function(id){var x=d.S.tiere.filter(function(a){return a.id===id})[0];return x?x.name:'?'};
   return frage({tun:'wache',E:d.E,L:Z.map(function(id){return{id:id,tier:d.S.tiere.filter(function(a){return a.id===id})[0],plan:d.S.plan[id]}}).filter(function(x){return x.tier})}).then(function(R){
    var weg=[],p=Promise.resolve();R.forEach(function(r){if(r.ab<0||!r.form){p=p.then(function(){return raus(r.id,name(r.id),{grund:r.form?'late':'noring'})});return}if(r.ab<=d.S.tag){weg.push(r);return}
      var alt=d.S.plan[r.id],soll=r.tage.filter(function(q){return q.tag<d.S.tag+VOR}),anders=soll.some(function(q){return !alt.some(function(a){return a.tag===q.tag&&a.was===q.was})});if(anders)p=p.then(function(){return planen(r.id,r.tage)})});
    if(!weg.length)return p;return p.then(function(){return meldeAn(T,weg,name)})})})})}
function raus(id,name,m){return frei(id).then(function(){var s=t('los.fehl',{name:name,grund:grund(m)});ZULETZT={ok:0,ids:[id],grund:m.grund,satz:s};melde(s);if(O)O.meld=s})}
function meldeAn(T,L,name){var form=L[0].form,ids=L.filter(function(r){return r.form===form}).slice(0,2).map(function(r){return r.id});
 return befehl('tkMeld',{termin:T.id,ids:ids,form:form,ochse:''},'at3:tierturnier','tierturnier').then(function(m){var n=ids.map(name).join(' & ');if(m.ok){ZULETZT={ok:1,ids:ids};STAND=null;melde(t('los.gut',{name:n}));if(O)laden();return}
  if(m.grund==='busy'||m.grund==='away'||m.grund==='early'||m.grund==='x'){NOCH=Date.now()+4000;return}      // heute noch in der Sandgrube oder mit der Meute fort: gleich noch einmal, bis der Karren zu spät käme
  if(ids.length>1)return raus(ids[1],name(ids[1]),m).then(function(){return meldeAn(T,[L[0]],name)});return raus(ids[0],n,m)})}

function stil(){if(D.getElementById('tk13Css'))return;var c=D.createElement('style');c.id='tk13Css';c.textContent=
 '#ludus4 .tk13k{margin:6px 0}#ludus4 .tk13k .knopf{min-height:44px}'+
 '#tk13{position:fixed;inset:0;z-index:55;background:#0e0c0b;color:#24140a;font:20px/1.12 var(--schrift);-webkit-font-smoothing:none;-webkit-tap-highlight-color:transparent}#tk13 *{box-sizing:border-box}#tk13 button{font:inherit;color:inherit;touch-action:manipulation;cursor:pointer;border-radius:0}#tk13 p,#tk13 h1,#tk13 h2,#tk13 h3{margin:0;font-weight:normal}#tk13 b{font-weight:normal}#tk13 small{font-size:18px}'+
 '#tk13 .tk13bl{display:flex;flex-direction:column;width:100%;max-width:520px;height:100%;margin:0 auto;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}'+
 '#tk13 header{flex:none;display:flex;align-items:center;gap:8px;padding:5px 6px 8px;background:#d8c499;border:3px solid #412614;box-shadow:inset 0 0 0 3px #b49c6c}#tk13 h1{flex:1;min-width:0;font-size:24px;line-height:1;color:#8e1f2a}#tk13 .tk13tag{white-space:nowrap}'+
 '#tk13 .tk13kn{flex:1;min-height:50px;padding:4px 10px;background:#c09a6c;border:3px solid;border-color:#f6ecd0 #5f3d23 #5f3d23 #f6ecd0;box-shadow:0 3px 0 #0e0c0b;font-size:21px;line-height:1.05;overflow-wrap:anywhere}#tk13 .tk13kn:active{background:#f6ecd0}#tk13 .tk13kn.rot{flex:1.7;background:#8e1f2a;color:#fff4d8;border-color:#d8b04a #5d0b07 #5d0b07 #d8b04a}#tk13 .tk13kn.rot:active{background:#5d0b07}#tk13 .tk13kn:disabled{opacity:.5;cursor:default}#tk13 header .tk13kn{flex:none;min-height:44px;min-width:44px}'+
 '#tk13 button:focus-visible{outline:3px solid #fff4d8;outline-offset:-1px}'+
 '#tk13 .tk13in{flex:1;min-height:0;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;padding:7px 8px;display:flex;flex-direction:column;gap:7px}#tk13 .tk13in>*{flex:none}#tk13 .tk13fu{flex:none;display:flex;gap:8px;padding:6px 8px 9px}#tk13 .tk13fu:empty{display:none}'+
 '#tk13 .tk13p{display:block;width:100%;padding:9px 11px;background:#d8c499;border:3px solid #412614;box-shadow:inset 0 0 0 3px #b49c6c}#tk13 .tk13p p+p{margin-top:5px}#tk13 .l{color:#5f3d23}#tk13 h2{font-size:24px;line-height:1;color:#8e1f2a}#tk13 h3{font-size:22px;color:#8e1f2a}#tk13 .gr{font-size:22px}'+
 '#tk13 .tk13q{display:flex;align-items:center;gap:11px}#tk13 .tk13q canvas{flex:none;width:56px;height:56px;box-shadow:0 0 0 3px #b49c6c;image-rendering:pixelated}#tk13 .tk13q p{font-size:21px}#tk13 .tk13m{background:#efe0b4}'+
 '#tk13 .tk13f .z{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:25px}#tk13 .tk13f .z>:last-child:not(.re){white-space:nowrap}#tk13 .tk13f .re{text-align:right}#tk13 .tk13f .g{display:flex;align-items:center;gap:6px;font-size:22px}#tk13 .stift{border-bottom:2px dashed #5f3d23}#tk13 .tk13sk{display:inline-flex;gap:3px}#tk13 .tk13sk path{fill:#24140a}#tk13 .tk13sk .o{opacity:.25}'+
 '#tk13 .tk13t{display:flex;align-items:center;gap:10px;text-align:left;padding:8px 10px}#tk13 .tk13t.wahl{background:#efe0b4;border-color:#d8b04a;box-shadow:inset 0 0 0 3px #b98a2c}#tk13 .tk13t canvas{flex:none;width:88px;height:62px;border:3px solid #5f3d23;image-rendering:pixelated}#tk13 .tk13t.wahl canvas{border-color:#2f7fc0}#tk13 .tk13t.zu canvas{filter:grayscale(.8)}'+
 '#tk13 .tk13i{flex:1;min-width:0;display:block}#tk13 .tk13i .n{display:block;overflow-wrap:anywhere}#tk13 .tk13t.wahl .n b{color:#8e1f2a}#tk13 .tk13i small{color:#5f3d23}#tk13 .tk13i .f{display:block}#tk13 .tk13b{display:grid;grid-template-columns:62px 1fr;align-items:center;font-size:18px;line-height:1}#tk13 .tk13r{display:block;height:8px;background:#b49c6c}#tk13 .tk13r i{display:block;height:8px}#tk13 .tk13r .gesund{background:#8e1f2a}#tk13 .tk13r .gelernt{background:#4a7a2a}'+
 '#tk13 .tk13mehr{color:#d8c499;font-size:18px;padding:0 4px}'+
 '#tk13 .tk13d{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;margin:5px 0}#tk13 .tk13d>*{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:44px;padding:0;border:0;line-height:.95}#tk13 .tk13d small{font-size:17px}#tk13 .tk13d .rest{background:#dcb75a;color:#24140a}#tk13 .tk13d .spar{background:#3f6b22;color:#fff4d8}#tk13 .tk13d .road,#tk13 .tk13d .home{background:#1c527c;color:#fff4d8}#tk13 .tk13d .fight{background:#8e1f2a;color:#fff4d8}#tk13 .tk13d button{box-shadow:inset 0 0 0 2px #41261488}'+
 '#tk13 .tk13z{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:6px 0}#tk13 .tk13z div{border:2px dashed #5f3d23;text-align:center;padding:4px 2px}#tk13 .tk13z span{display:block;font-size:19px}#tk13 .tk13z b{font-size:26px;line-height:1}#tk13 .tk13z .plan{border-color:#3b5517;color:#3b5517}#tk13 .tk13z .ohne{border-color:#8e1f2a;color:#8e1f2a}#tk13 .u{margin-top:7px!important}';D.head.appendChild(c)}

// Der Tierstall meldet sich nach jedem Befehl, jeder Buchung und an jedem neuen Tag, solange es einen Plan gibt; das Turnier bei jedem Wechsel
if(!AUS){root.addEventListener('at3:tierstall',function(e){if(!TX||PROBE)return;var d=e.detail;if(d&&STAND&&d.tag!==STAND.tag)STAND=null;if(d&&d.tag!==TAGALT){TAGALT=d.tag;wache().then(function(){if(O&&!O.wartet)laden()})}});
 root.addEventListener('at3:tierturnier',function(){STAND=null;if(O&&!O.wartet&&!WACHT)laden()});
 root.setInterval(function(){var k=!PROBE&&TX&&kern();if(!k||!(k.zustand&&k.zustand.tick>0))return;if(k!==KERNALT){KERNALT=k;STAND=null;wache()}else if(NOCH&&Date.now()>NOCH){NOCH=0;wache()}else if(O&&O.d&&!O.wartet&&heute()>O.d.S.tag)laden()},1000)}
var TAGALT=-1;
root.L4TIERTURNIER={AUS:AUS,da:function(){return !AUS&&!!TX},auf:auf,zu:zu,lage:lage,knopf:knopf,an:an,wache:wache,offen:function(){return O?{wahl:O.wahl,L:O.L,zusage:O.zusage,naechstes:O.naechstes,bilder:Object.keys(BILDER).filter(function(k){return BILDER[k]!==1}).length,wartet:!!O.wartet}:null},mess:LETZTM,zuletzt:function(){return ZULETZT},
 probe:function(k){zu();PROBE=k||null;STAND=null;NAMEN=null},
 gruppe:function(){return t('mission.gruppe')},name:function(){return t('mission.name')},text:function(){return t('mission.text')},
 bereit:AUS?Promise.resolve():root.fetch(AT3+'sprache/tierrat-en.json'+VV).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j;var B=root.L4BEAST;if(B&&B.karteNeu)B.karteNeu()}).catch(function(e){if(root.console)console.warn('TK13 texts:',e)})};
})(typeof self!=='undefined'?self:this);
