// WAS DIE DATEI TUT: Die Wette der Nachtarbeit (AT3 Schritt NA0, NACHTARBEIT_FAHRPLAN.md): Chancen, Gehör des Hauses, Uhr, Truhen, Flucht, Automatik, Vorschau und Lernen als reine Rechnung (Weltkern, Seite, Node).
//   start(g) → {s, l, k, f} (Schloss, leise, Klinge, Flucht) aus den Werten von 1.0 · werte(g) → g.na (Zehntel) oder start(g), Assassine +10, Metallrüstung −15 auf l und f
//   neu(haus, team, seed[, {morgen:0}]) → Nacht N (reine Daten, speicherbar) oder null; team = [{id, w:{s,l,k,f}}], 1 bis 5 Mann
//   wege(N[, {id: wer}]) → höchstens vier {id, p, min, wer, grund, laut}; „raus“ steht immer hinten (und allein, wenn nichts mehr zu tun ist), sobald das Haus wach ist stehen stattdessen „kampf“ und die Fluchtwege da.
//     p = Prozent (100 = sicher, null = Kampf). grund = [[Schlüssel, Zahl]…]: grund, schwer, koennen, langsam, horcht, leute, alarm, fenster, dach (Texte in der Sprachdatei der Oberfläche).
//   tu(N, id[, wer]) → {N, folge:[{was, raum, wer, stufe}], gut, wurf} oder null, wenn die Wahl gerade nicht geht. N wird nie verändert. N.n zählt die Entscheidungen.
//     was: offen, laut, wach, tot, beute, alarm, gestellt, entwischt, morgen, dazu weiter (nächster Raum), ruhig, klemmt (Truhe bleibt zu), verloren (Beute zurückgelassen), sturz (vom Dach), raus
//   vorschau(haus, team, wie) → {unbemerkt, entwischt, gestellt, ziel, truhen} in Prozent (truhen = Zahl im Mittel), genau gerechnet, nicht gewürfelt · allein(N, wie) → Wahl der Automatik, wie ziel|vorsichtig|gierig
//   nachKampf(N, {sieg, ids, flucht}) → N nach einem Kampf (aus „sieg“, „verloren“ oder mit flucht „entwischt“: mitten im Kampf davongekommen, NA11, sie behalten, was sie tragen) · beute(N) → mitgenommene Einträge aus haus.beute · lerne(N) → {id: {s, l, k, f}} Zuwachs in Punkten, schon gebremst, auf Zehntel
//   zweige, rechne: dieselbe Rechnung als Baum, für vorschau, tools/na-wuerfel.cjs und den Test.
// Regeln: Chance = 65 + 0,8 × (Können − Schwere) + Umstände, 5 bis 95. Misslingt etwas, steigt das Gehör um 1, im schlimmsten Fünftel um 2 (0 still, 1 dreht sich um, 2 horcht, 3 wach, 4 Glocke).
//   N.z: r Raum (−1 vor der Haustür), q 1 = an der nächsten Tür, g Gehör, u Uhr in Minuten seit Mitternacht, kl Versuche am Bett, fe mit dem Bett fertig, tot, tn Truhen versucht, tb welche offen (Bits), tw je Raum versucht,
//   st Räume, in denen schon stillgestanden wurde (Bits), w Haus wach, ue 1 = Tür eingetreten: das Haus ist überrascht (Vorteil im Kampf, NA11), vb Beute zurückgelassen, aus ''|raus|entwischt|gestellt|kampf|sieg|verloren, ort raum|gasse.
//   Jede Truhe hat einen Versuch. Türen hinter dem Schlafzimmer zählen in der Schwere der Truhe mit. Bei der Flucht zählt der Langsamste, sonst macht es der Beste.
// Neu laden hilft nicht: Der Wurf hängt nur an Seed und Zahl der bisherigen Proben, nicht an der Wahl, dem Mann oder dem Stillstehen.
// Kosten: nur beim Antippen und beim Zielblatt, nie je Tick oder Bild, unabhängig von der Weltgröße (Regel 14). Zahlen in daten/nachtregeln.json sind Vorschläge (Regel 11).
// Wiederverwendet: Werte der Gladiatoren und Lernbremse aus 1.0 (data.js learn). Notausschalter ?na=0 oder ?na0=0 (AUS; die Rechnung selbst bleibt aufrufbar, die Aufrufer fragen AUS).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',DAT=null,AUS=/[?&]na0?=0(?![0-9])/.test(Q),FK=['s','l','k','f'];
function D(){if(DAT)return DAT;if(NODE)return DAT=require('./daten/nachtregeln.json');var x=new XMLHttpRequest();x.open('GET','daten/nachtregeln.json'+Q,false);x.send();return DAT=JSON.parse(x.responseText)}
function klemme(v,a,b){return v<a?a:v>b?b:v}
function zahl(v,s){v=Number(v);return isFinite(v)?v:s}

// ── Können ──
function start(g){var o={},st=g&&g.stats||{};FK.forEach(function(k){var L=D().start[k];o[k]=klemme(Math.round((zahl(st[L[0]],10)+zahl(st[L[1]],10))/2),1,100)});return o}
function metall(g){var A=g&&(g.enemyGear||{}).armor||{};for(var k in A)if(A[k]&&A[k].material==='metal')return true;return false}
function werte(g){var a=g&&g.na,o=Array.isArray(a)&&a.length===4?{s:zahl(a[0],10)/10,l:zahl(a[1],10)/10,k:zahl(a[2],10)/10,f:zahl(a[3],10)/10}:start(g),d=D(),as=g&&g.role==='Assassine'?d.assassine:0,m=metall(g)?d.metall:0;
 FK.forEach(function(k){o[k]=klemme(o[k]+as+(k==='l'||k==='f'?m:0),1,100)});return o}

// ── Nacht ──
function neu(haus,team,seed,opt){var d=D();if(!haus||!Array.isArray(haus.raeume)||!haus.raeume.length||!Array.isArray(team)||!team.length||team.length>d.maxLeute)return null;
 var h={schloss:(haus.schloss||[]).slice(),ohren:zahl(haus.ohren,0),gasse:zahl(haus.gasse,0),wachsam:haus.wachsam?1:0,ziel:klemme(haus.ziel|0,0,haus.raeume.length-1),
  raeume:haus.raeume.map(function(r){return{art:r.art,tuer:r.tuer?1:0,truhen:r.truhen|0}}),beute:haus.beute||[]};
 var z={r:-1,q:1,g:0,u:d.uhr,kl:0,fe:0,tot:0,tn:0,tb:0,tw:h.raeume.map(function(){return 0}),st:0,w:0,ue:0,vb:0,aus:'',ort:''};if(!h.raeume[0].tuer){z.r=0;z.q=0}
 return{v:1,h:h,t:team.map(function(m){return{id:m.id,w:{s:m.w.s,l:m.w.l,k:m.w.k,f:m.w.f}}}),sd:seed>>>0,mo:opt&&opt.morgen===0?0:d.morgen,n:0,wn:0,p:[],z:z}}
function kop(z){return{r:z.r,q:z.q,g:z.g,u:z.u,kl:z.kl,fe:z.fe,tot:z.tot,tn:z.tn,tb:z.tb,tw:z.tw,st:z.st,w:z.w,ue:z.ue,vb:z.vb,aus:z.aus,ort:z.ort}}
function schlossNr(h,r){var n=-1;for(var i=0;i<=r&&i<h.raeume.length;i++)if(h.raeume[i].tuer)n++;return h.schloss[Math.min(Math.max(n,0),h.schloss.length-1)]||0}
// Nächste Truhe: im eigenen Raum, nach dem Bett auch dahinter, zuletzt auf dem Rückweg
function truhenRaum(h,z){var i,R=h.raeume;function frei(i){return R[i].truhen>z.tw[i]}if(z.r<0)return-1;if(!z.fe)return z.r!==h.ziel&&frei(z.r)?z.r:-1;
 for(i=z.r;i<R.length;i++)if(frei(i))return i;for(i=z.r-1;i>=0;i--)if(frei(i))return i;return-1}
function hoch(h){return h.raeume.some(function(r){return D().dachArten.indexOf(r.art)>=0})}

// ── Welche Wege gibt es gerade ──
function liste(N,z){var h=N.h,L=[];if(z.aus)return L;
 if(z.w){L.push('kampf','flucht');if(z.tb&&!z.vb)L.push('fenster');if(z.g>=4&&z.r>=0&&hoch(h))L.push('dach');return L}
 var still=z.g>=1&&z.g<=2&&!(z.st&1<<z.r+1);
 if(z.fe){if(truhenRaum(h,z)>=0)L.push('truhe');if(still)L.push('still')}
 else if(z.q){L.push('langsam','schnell',still?'still':'treten')}
 else if(z.r===h.ziel){if(z.kl<D().bettVersuche)L.push('klinge');L.push('vorbei');if(still)L.push('still')}
 else{L.push('schleichen');if(truhenRaum(h,z)>=0)L.push('truhe');if(still)L.push('still')}
 L.push('raus');return L}

// ── Proben: Fähigkeit, Schwere, Umstände. null = sicher ──
function mann(N,f,wer,langsamster){var T=N.t,b=T[0],i;if(langsamster){for(i=1;i<T.length;i++)if(T[i].w[f]<b.w[f])b=T[i];return b}
 if(wer!=null)for(i=0;i<T.length;i++)if(T[i].id===wer)return T[i];for(i=1;i<T.length;i++)if(T[i].w[f]>b.w[f])b=T[i];return b}
function probe(N,z,id,wer){var d=D(),h=N.h,P=d.plus,S=d.schwerer,f,s,plus=[],last=false;
 if(id==='langsam'||id==='schnell'){f='s';s=schlossNr(h,z.r+1);if(id==='langsam')plus.push(['langsam',P.langsam])}
 else if(id==='schleichen'){f='l';s=h.ohren}
 else if(id==='raus'){if(z.g!==2||z.r<0)return null;f='l';s=h.ohren}
 else if(id==='klinge'){f='k';s=h.ohren+S.bett}
 else if(id==='truhe'){f='s';s=(h.schloss[0]||0)+S.truhe+S.jeTruhe*z.tn}
 else if(id==='flucht'||id==='fenster'||id==='dach'){f='f';s=h.gasse;last=true;if(id==='dach')plus.push(['dach',P.dach]);else{if(z.g>=4)plus.push(['alarm',P.alarm]);if(id==='fenster')plus.push(['fenster',P.fenster])}}
 else return null;
 if(h.wachsam)s+=S.wachsam;if(!z.w&&z.g===2)plus.push(['horcht',P.horcht]);if(f==='l'&&N.t.length>1)plus.push(['leute',P.jeMann*(N.t.length-1)]);
 var m=mann(N,f,wer,last),C=d.chance,c=C.grund+(m.w[f]-s)*C.jePunkt;for(var i=0;i<plus.length;i++)c+=plus[i][1];
 return{f:f,s:s,c:klemme(Math.round(c),C.min,C.max),m:m,plus:plus}}
function wege(N,wahl){return liste(N,N.z).map(function(id){var p=probe(N,N.z,id,wahl&&wahl[id]),d=D();return{id:id,p:p?p.c:id==='kampf'?null:100,min:d.minuten[id],wer:p?p.m.id:null,
 grund:p?[['grund',d.chance.grund],['schwer',p.s],['koennen',p.m.w[p.f]]].concat(p.plus):[],laut:id==='treten'?1:0}})}

// ── Was daraus wird. teil: 0 gelungen, 1 misslungen, 2 schwer misslungen; F = Liste der Folgen oder null ──
function rein(h,z,F){z.r++;z.q=0;if(F)F.push(['weiter',z.r])}
function wecke(z,F){if(z.g>=3&&!z.w){z.w=1;if(F)F.push(['wach',z.r]);if(z.g>=4&&F)F.push(['alarm',z.r])}}
function danach(N,alt,id,teil,F){var z=kop(alt),h=N.h,gut=teil===0,i;z.u+=D().minuten[id];
 if(id==='kampf'){z.aus='kampf';z.ort='raum';return z}
 if(id==='flucht'||id==='fenster'||id==='dach'){if(id==='fenster'){z.vb=1;if(F)F.push(['verloren',z.r])}
  if(gut){z.aus='entwischt';if(F)F.push(['entwischt',z.r])}else{z.aus='gestellt';z.ort='gasse';if(F){if(id==='dach')F.push(['sturz',z.r]);F.push(['gestellt',z.r])}}return z}
 if(id==='treten'){if(F)F.push(['offen',z.r+1]);rein(h,z,F);z.g=Math.max(z.g,3);z.ue=1;if(F)F.push(['laut',z.r]);wecke(z,F);return z}
 if(!gut){z.g=Math.min(4,z.g+teil);if(F)F.push(['laut',z.r])}
 if(id==='langsam'||id==='schnell'){if(gut){if(F)F.push(['offen',z.r+1]);rein(h,z,F)}}
 else if(id==='schleichen'){if(z.g<3){if(h.raeume[z.r+1].tuer)z.q=1;else rein(h,z,F)}}
 else if(id==='still'){z.st|=1<<z.r+1;z.g--;if(F)F.push(['ruhig',z.r])}
 else if(id==='klinge'){z.kl++;if(gut){z.tot=1;z.fe=1;if(F)F.push(['tot',z.r])}}
 else if(id==='vorbei')z.fe=1;
 else if(id==='truhe'){i=truhenRaum(h,alt);z.tw=z.tw.slice();z.tw[i]++;if(i!==z.r){z.r=i;if(F)F.push(['weiter',i])}if(gut)z.tb|=1<<z.tn;z.tn++;if(F)F.push([gut?'beute':'klemmt',i])}
 else if(id==='raus'&&z.g<3){z.aus='raus';if(F)F.push(['raus',z.r]);return z}
 wecke(z,F);if(N.mo&&z.u>=N.mo&&!z.w){z.g=Math.max(z.g,3);if(F)F.push(['morgen',z.r]);wecke(z,F)}
 return z}
function zweige(N,id,wer){var p=probe(N,N.z,id,wer),c,s;if(!p)return[[1,danach(N,N.z,id,0,null)]];c=p.c/100;s=(1-c)*D().chance.schwerMisslungen;
 if(id==='flucht'||id==='fenster'||id==='dach')return[[c,danach(N,N.z,id,0,null)],[1-c,danach(N,N.z,id,1,null)]];
 return[[c,danach(N,N.z,id,0,null)],[1-c-s,danach(N,N.z,id,1,null)],[s,danach(N,N.z,id,2,null)]]}
function wurf(sd,n){var a=(sd^Math.imul(n+1,0x9e3779b1))>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;a=Math.imul((a+0x6D2B79F5)|0,0x2545f491);a^=a>>>15;return(a>>>0)/4294967296*100}
function tu(N,id,wer){if(!N||liste(N,N.z).indexOf(id)<0)return null;var p=probe(N,N.z,id,wer),w=p?wurf(N.sd,N.wn):null,teil=!p||w<p.c?0:w>=100-(100-p.c)*D().chance.schwerMisslungen?2:1,F=[],z=danach(N,N.z,id,teil,F);
 var M={v:N.v,h:N.h,t:N.t,sd:N.sd,mo:N.mo,n:N.n+1,wn:N.wn+(p?1:0),p:p?N.p.concat([[p.m.id,p.f,p.c,teil?0:1]]):N.p,z:z};
 return{N:M,folge:F.map(function(f){return{was:f[0],raum:f[1],wer:p?p.m.id:null,stufe:z.g}}),gut:teil===0,wurf:w}}

// ── Nach dem Kampf. Sieg im Haus: das Ziel ist tot und alle Truhen gehören uns; in der Gasse bleibt es bei dem, was sie tragen ──
function nachKampf(N,e){if(!N||!e||(N.z.aus!=='kampf'&&N.z.aus!=='gestellt'))return null;var z=kop(N.z),n=0,M={};if(e.sieg){if(z.aus==='kampf'){z.tot=1;z.vb=0;N.h.raeume.forEach(function(r){n+=r.truhen});z.tn=n;z.tb=(1<<n)-1}z.aus='sieg'}else if(e.flucht)z.aus='entwischt';else{z.aus='verloren';z.vb=1}
 for(var k in N)M[k]=N[k];M.z=z;M.heim=(e.ids||[]).slice();return M}
function beute(N){var L=[],z=N.z;if(z.vb)return L;for(var i=0;i<z.tn;i++)if(z.tb&1<<i&&N.h.beute[i])L.push(N.h.beute[i]);return L}

// ── Automatik: ziel = höchste Chance auf das Ziel, bricht nie ab, rührt keine Truhe an · vorsichtig = seltenster Alarm, kehrt um, wenn jemand horcht · gierig = meiste Truhen ──
function rest(N,z){var h=N.h,m=D().minuten,a=0,b=0,i;if(z.fe)return[m.raus,m.raus];for(i=Math.max(z.r,0);i<h.ziel;i++)if(!(i===z.r&&z.q)){a+=m.schleichen;b+=m.schleichen}
 for(i=z.r+1;i<=h.ziel;i++)if(h.raeume[i].tuer){a+=m.langsam;b+=m.schnell}return[a+m.klinge+m.raus,b+m.klinge+m.raus]}
function hat(W,i){for(var j=0;j<W.length;j++)if(W[j].id===i)return W[j];return null}
function plan(N,W,z,wie){var m=D().minuten,b,zeit=N.mo?N.mo-z.u:1e9,r=rest(N,z);
 if(z.w){b=hat(W,'flucht');['dach',wie==='gierig'?'':'fenster'].forEach(function(i){var w=hat(W,i);if(w&&w.p>b.p)b=w});return b.id}
 var still=hat(W,'still')&&zeit>r[1]+m.still,horch=wie==='gierig'?2:1;
 if(z.fe){var T=hat(W,'truhe'),will=T&&zeit>m.truhe+m.raus&&(wie==='gierig'||wie==='vorsichtig'&&z.g===0&&T.p>=65);if(z.g===2&&still)return'still';return will?'truhe':'raus'}
 if(zeit<=r[1]&&z.r<N.h.ziel)return'raus';
 if(z.g>=horch){if(still)return'still';if(wie==='vorsichtig'&&z.g===2)return'raus'}
 if(z.q)return zeit>r[0]?'langsam':'schnell';if(z.r<N.h.ziel)return'schleichen';if(hat(W,'klinge'))return'klinge';return wie==='gierig'?'vorbei':'raus'}
function allein(N,wie){var W=wege(N);return W.length?plan(N,W,N.z,wie||'ziel'):null}

// ── Vorschau: alle Verläufe mit ihrer Wahrscheinlichkeit, gleiche Lagen nur einmal ──
function knapp(N){return liste(N,N.z).map(function(id){var p=N.z.w||id==='truhe'?probe(N,N.z,id):null;return{id:id,p:p?p.c:100}})}      // nur, was plan() braucht
function rechne(haus,team,waehle,opt,kurz){var N=neu(haus,team,1,opt),memo=new Map(),sicht=kurz?knapp:wege;if(!N)return null;
 function lage(z){var t=0;for(var i=0;i<z.tw.length;i++)t=t*8+z.tw[i];return((((((z.r+1)*2+z.q)*5+z.g)*3+z.kl)*2+z.fe)*2+z.tot)*2+z.w+'|'+(z.u*2048+z.st)+'|'+(z.tb*16+z.tn)+'|'+t}
 function geh(z){if(z.aus){var t=0,b=z.vb?0:z.tb;for(;b;b>>=1)t+=b&1;return[z.aus==='raus'?100:0,z.aus==='entwischt'?100:0,z.aus==='gestellt'||z.aus==='kampf'?100:0,z.tot*100,t]}
  var s=lage(z),e=memo.get(s);if(e)return e;var M={h:N.h,t:N.t,mo:N.mo,z:z};e=[0,0,0,0,0];zweige(M,waehle(sicht(M),z,M)).forEach(function(q){if(!q[0])return;var x=geh(q[1]);for(var i=0;i<5;i++)e[i]+=q[0]*x[i]});memo.set(s,e);return e}
 var e=geh(N.z);return{unbemerkt:e[0],entwischt:e[1],gestellt:e[2],ziel:e[3],truhen:e[4]}}
function vorschau(haus,team,wie){return rechne(haus,team,function(W,z,M){return plan(M,W,z,wie||'ziel')},null,1)}

// ── Lernen: Schweres lehrt mehr, Misslungenes halb, nahe 100 langsamer (Kurve aus 1.0) ──
function lerne(N){var d=D().lernen,o={},W={};N.t.forEach(function(m){W[m.id]=m.w});N.p.forEach(function(p){var id=p[0],f=p[1],w=W[id][f],x=Math.max(d.min,(d.mitte-p[2])/d.teiler)*(p[3]?1:d.misslungen);
  x*=.08+.92*Math.pow(Math.max(0,100-w)/100,.65);var e=o[id]||(o[id]={s:0,l:0,k:0,f:0});e[f]+=x});
 for(var id in o)for(var f in o[id]){var v=o[id][f];if(!v){delete o[id][f];continue}v=Math.max(1,Math.round(v*10));v=Math.min(v,Math.floor((100-W[id][f])*10+1e-6));if(v>0)o[id][f]=v/10;else delete o[id][f]}return o}

var API={AUS:AUS,D:D,start:start,werte:werte,neu:neu,wege:wege,tu:tu,vorschau:vorschau,allein:allein,nachKampf:nachKampf,beute:beute,lerne:lerne,zweige:zweige,rechne:rechne};
if(NODE)module.exports=API;else root.AT3NACHTREGELN=API;
})(typeof self!=='undefined'?self:globalThis);
