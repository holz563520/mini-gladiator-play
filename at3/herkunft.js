// WAS DIE DATEI TUT: Herkunft der Gladiatoren mit früherem Wohnhaus, Arbeitsplatz und Lebensgeschichte (AT3 Schritt N9c2, Planänderung Thomas 23.11.2026, E32).
// Im Gladiatorprofil ist die Herkunft (Ort aus G9c) antippbar. Der Weltkern wählt einmal ein früheres Wohnhaus (Wohnhäuser aus wohnort.js / N9a2) und einen
// früheren Arbeitsplatz (Gebäude der Gebäudeliste aus stadtleute.js / N9a) im Herkunftsort und merkt beides mit dem Gladiator (z.gla.per[pid].vor, im Spielstand).
// Daraus und aus Stand, Beruf, Ort und Biom entsteht eine kurze englische Geschichte mit schwarzem Humor (Bausteine in sprache/herkunft-en.json, nie rassistisch,
// Prüfliste 4.4): wie er Sklave wurde (Schulden, Gericht, Krieg, Familie, betrunken unterschrieben …) und wie der Sklavenhändler ihn abholte.
// Das frühere Haus bleibt gleich, auch wenn der Ort wächst oder schrumpft; gibt es es nicht mehr: „The house is gone. So is the street.“
// Gilt rückwirkend für alle Gladiatoren mit Herkunft (Markt G9c1 und Startfünf), gewählt beim ersten Antippen.
// Drei Teile: Weltkern (weltkern, kVon: Frage „herkunft“ in stadtleute.js anfrage), Bildkern (bauWo: wo liegt Arbeitsplatz q im Stadtplan, Frage „bau“),
// Hauptkern (geschichte, oeffnen: Karte im Profil). Zahlen sind Vorschläge (Regel 11): Gewichte der Stände WS und der Wege WEG.
// Kosten: ein Antippen = ein Ort (aus dem Zwischenspeicher von stadtleute.js), Gebäudeliste einmal durchsehen; nichts je Bild, nichts hängt von der Weltgröße ab.
// Notausschalter ?n9c2=0 (Herkunft im Profil wie vorher, nur Text).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n9c2=0/.test(root.location.search||''));
var WS=[0,4,5,3,1.5,0.6,0.2];   // Gewicht je Wohnstand 1–6 (Wretches … Nobles): Gladiatoren kommen selten aus dem Palazzo (Vorschlag)
// Wege in die Sklaverei; Gewicht je Stand 1–6 (Vorschlag)
var WEG=[['debt',[2,4,4,3,2,1]],['court',[3,3,2,1,1,1]],['war',[2,2,2,1,1,0]],['family',[3,3,2,1,1,1]],['drunk',[2,3,3,2,1,1]],['dice',[1,2,2,2,2,2]],
 ['fame',[1,1,1,1,1,2]],['tax',[1,2,3,3,2,0]],['mistake',[1,1,1,1,2,2]]];
var VAR=3, ABHOLEN=5, ENDE=4, JOB=3, START=2;   // Zahl der Fassungen je Baustein (Texte in herkunft-en.json)
function mix(a){a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return(a^a>>>16)>>>0}
function hashS(s){s=String(s||'');var h=0x811c9dc5;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)}return h>>>0}
function zz(h,q){return mix(h^Math.imul(q+1,0x9e3779b1))}
function wahlGew(G,r){var s=0,i;for(i=0;i<G.length;i++)s+=G[i];if(s<=0)return 0;var x=r%Math.max(1,Math.round(s*100))/100;for(i=0;i<G.length;i++){x-=G[i];if(x<0)return i}return G.length-1}

// ── Weltkern ──
// Ortsnummer k zur Erdzelle (gladiatoren.js her.ortId = Zellenindex); einmal je Ansicht eine Tafel
function kVon(A,zelle){if(!A||!A.orte)return -1;var M=A._hkNr;if(!M){M=new Map();var n=A.kopf?A.kopf[0]:A.orte.length;for(var k=0;k<n&&k<A.orte.length;k++){var c=A.orte[k]&0xffffff;if(!M.has(c))M.set(c,k)}A._hkNr=M}
 var r=M.get(zelle|0);return r==null?-1:r}
// Neue Wahl: Wohnhaus (Art nach Stand gewichtet, Nummer q) und Arbeitsplatz (Gebäude mit Plätzen, Stand nah am Wohnstand)
function wahlNeu(O,L,WO,h){var v={h:h},AR=WO&&!WO.AUS?WO.arten(O,L):[],i;
 if(AR.length){var G=AR.map(function(a){return WS[a.stand]||0}),a=AR[wahlGew(G,zz(h,1))];v.hid=a.haus;v.q=zz(h,2)%a.n;v.st=a.stand}else v.st=1;
 var best=[],bd=99;for(i=0;i<O.geb.length;i++){var g=O.geb[i];if(!(g.plaetze>0))continue;var d=Math.abs(L.standVon(g.zweig)-v.st);if(d<bd){bd=d;best=[]}if(d===bd)best.push(i)}
 if(best.length){var gi=best[zz(h,3)%best.length],id=O.geb[gi].id,q=0;for(i=0;i<gi;i++)if(O.geb[i].id===id)q++;v.gid=id;v.gq=q}
 v.weg=WEG[wahlGew(WEG.map(function(w){return w[1][Math.max(0,Math.min(5,v.st-1))]}),zz(h,4))][0];v.b=O.biom||'';return v}
// Antwort auf die Frage „herkunft“ (d: zelle, pid). z.gla.per[pid] bekommt beim ersten Mal vor = {k, h, hid, q, st, gid, gq, weg, b}
function weltkern(z,O,L,WO,d,WG){var a=z.gla,r=a&&a.per&&a.per[d.pid];if(!r||!r.her||!r.g)return{fehler:'kein'};
 var v=r.vor;if(!v||v.k!==O.k){v=wahlNeu(O,L,WO,mix(((z.wg.seed>>>0)^Math.imul(d.pid|0,0x9e3779b1))>>>0^hashS(r.g.name)));v.k=O.k;r.vor=v}
 var R={k:O.k,name:O.name,pid:d.pid|0,vor:JSON.parse(JSON.stringify(v)),alter:r.g.age|0,gname:r.g.name,haus:null,geb:null,hausWeg:false,gebWeg:false};
 if(v.hid){var AR=WO&&!WO.AUS?WO.arten(O,L):[],ar=AR.filter(function(x){return x.haus===v.hid})[0];if(ar&&v.q<ar.n)R.haus={id:v.hid,q:v.q,n:ar.n};else R.hausWeg=true}
 if(v.gid){var c=0,gi=-1;for(var i=0;i<O.geb.length;i++)if(O.geb[i].id===v.gid){if(c===v.gq)gi=i;c++}
  if(gi>=0){var g=O.geb[gi];R.geb={id:v.gid,q:v.gq,n:c,nr:gi,zweig:g.zweig}}else R.gebWeg=true}
 var W=WG||root.AT3WG;if(W&&W.ortPunkt){var zl=d.zelle|0,p=W.ortPunkt(z.wg.seed>>>0,z.wg.ans,zl%W.GW,(zl/W.GW)|0);R.punkt=[p[0],p[1]]}
 return R}

// ── Bildkern: Arbeitsplatz q (von n Gebäuden der Art id in der Liste) im fertigen Plan eines Orts (ortsflaeche.js orte-Eintrag o) ──
function bauWo(o,id,q,n,WX){if(AUS||!o||!o.P)return null;var C=o._hkb||(o._hkb={}),L=C[id],B=o.P.bauten||[];
 if(!L){L=C[id]=[];for(var b=0;b<B.length;b++){var e=B[b];if(e&&e.id===id&&e.w>0)L.push(b)}}if(!L.length)return null;
 var M=L.length,m=M>=Math.max(1,n|0)?q|0:(q|0)%M;if(m>=M)return null;var e2=B[L[m]],x=o.x0+e2.i;if(x>=WX)x-=WX;return{k:o.k,id:id,m:m,M:M,x:x,y:o.y0+e2.j,w:e2.w,h:e2.h}}

// ── Hauptkern: Geschichte und Karte ──
// T = Texte (herkunft-en.json texte), R = Antwort des Weltkerns, GN = Gebäude id → {name, beruf}
function fuell(s,w){return String(s==null?'':s).replace(/\{(\w+)\}/g,function(_,k){return w[k]==null?'':w[k]})}
function geschichte(T,R,GN){var v=R.vor||{},h=v.h>>>0,t=function(k,w){return fuell(T[k]!=null?T[k]:k,w)},gb=v.gid&&GN[v.gid]||{},
 w={n:R.gname,o:R.name,haus:GN[v.hid]&&GN[v.hid].name||'',beruf:gb.beruf||t('her.beruf0'),bau:gb.name||t('her.bau0'),a:R.alter},S=[];
 S.push(v.hid?t('her.start.'+Math.max(1,Math.min(6,v.st|0))+'.'+zz(h,10)%START,w):t('her.start.strasse',w));
 if(v.gid)S.push(t('her.job.'+zz(h,11)%JOB,w));
 if(v.b&&T['her.biom.'+v.b])S.push(t('her.biom.'+v.b,w));
 S.push(t('her.weg.'+(v.weg||'debt')+'.'+zz(h,12)%VAR,w));
 S.push(t('her.abholen.'+zz(h,13)%ABHOLEN,w));
 S.push(t('her.ende.'+zz(h,14)%ENDE,w));
 return S}
var TX=null;
function texte(json){return TX||(TX=Promise.all([json('sprache/herkunft-en.json'),json('daten/gebaeude.json')]).then(function(d){var GN={};
 (d[1].gebaeude||d[1]).forEach(function(g){GN[g.id]={name:g.name,beruf:g.beruf}});return{T:d[0].texte,GN:GN}},function(x){TX=null;throw x}))}
// o: {el, kern, json, esc, zelle, pid, zeige(k, w, punkt) → Promise(bool) (spiel.js heimZeigen), zurueck()}
function oeffnen(o){var e=o.esc,el=o.el;if(AUS){o.zurueck&&o.zurueck();return Promise.resolve(null)}
 return Promise.all([texte(o.json),o.kern.leute({frage:'herkunft',zelle:o.zelle,pid:o.pid,k:0})]).then(function(x){var X=x[0],a=x[1],T=X.T,t=function(k,w){return fuell(T[k]!=null?T[k]:k,w||{})};
  if(!a||a.fehler||!a.her||a.her.fehler){el.innerHTML='<p class="leise">'+e(t('her.fehlt'))+'</p><button class="knopf klein" id="herZurueck">'+e(t('her.zurueck'))+'</button>';$b('herZurueck',o.zurueck);return null}
  var R=a.her,S=geschichte(T,R,X.GN),h='<b>'+e(t('her.titel',{n:R.gname,o:R.name}))+'</b>';
  h+='<p>'+S.map(e).join(' ')+'</p>';
  if(R.hausWeg)h+='<p class="schlecht">'+e(t('her.hausWeg'))+'</p>';else if(R.haus)h+='<p>'+e(t('her.lebte',{haus:(X.GN[R.haus.id]||{}).name||R.haus.id,n:R.haus.q+1}))+' <button class="knopf klein" id="herHaus">'+e(t('her.zeigeHaus'))+'</button></p>';
  if(R.gebWeg)h+='<p class="schlecht">'+e(t('her.bauWeg'))+'</p>';else if(R.geb)h+='<p>'+e(t('her.arbeitete',{bau:(X.GN[R.geb.id]||{}).name||R.geb.id,n:R.geb.q+1}))+' <button class="knopf klein" id="herBau">'+e(t('her.zeigeBau'))+'</button></p>';
  h+='<button class="knopf klein" id="herZurueck">'+e(t('her.zurueck'))+'</button>';el.innerHTML=h;
  var knopf=function(id,w){$b(id,function(){var b=document.getElementById(id);if(!b||!o.zeige)return;b.disabled=true;b.textContent=t('her.suche');
   o.zeige(R.k,w,R.punkt).then(function(ja){b.disabled=false;var hm=root.AT3SPIEL&&root.AT3SPIEL.heim;b.textContent=t(ja?(w.art==='bau'?'her.zeigeBau':'her.zeigeHaus'):hm&&hm.ohne?'her.draussen':'her.nichtDa');if(!ja&&hm&&hm.ohne)b.disabled=true})})};
  if(R.haus)knopf('herHaus',{art:'haus',id:R.haus.id,q:R.haus.q,n:R.haus.n});
  if(R.geb)knopf('herBau',{art:'bau',id:R.geb.id,q:R.geb.q,n:R.geb.n});
  $b('herZurueck',o.zurueck);root.AT3SPIEL&&(root.AT3SPIEL.herkunft={pid:R.pid,k:R.k,ort:R.name,vor:R.vor,haus:R.haus,geb:R.geb,hausWeg:R.hausWeg,gebWeg:R.gebWeg,text:S});return R})}
function $b(id,f){var b=root.document&&root.document.getElementById(id);if(b&&f)b.onclick=function(ev){ev&&ev.preventDefault&&ev.preventDefault();f()}}

var HK={AUS:AUS,WS:WS,WEG:WEG,VAR:VAR,ABHOLEN:ABHOLEN,ENDE:ENDE,JOB:JOB,START:START,kVon:kVon,wahlNeu:wahlNeu,weltkern:weltkern,bauWo:bauWo,geschichte:geschichte,oeffnen:oeffnen,fuell:fuell};
if(typeof module!=='undefined'&&module.exports)module.exports=HK;else root.AT3HERKUNFT=HK;
})(typeof self!=='undefined'?self:this);
