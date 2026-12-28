// WAS DIE DATEI TUT: Die Konkurrenz bei den Hunderennen (HR5, HUNDERENNEN_FAHRPLAN.md): 24 feste fremde Hunde mit Besitzer und Macke, Lückenfüller, Bilanz gegen den Spieler.
// Nur Daten, Texte und die Auswahl der Felder. Daten daten/rennhunde-fremd.json, englische Texte sprache/rennhunde-en.json (gleiche id). Keine 1.0-Datei und rennen.js nicht geändert.
//  feld(z, termin, liga, art)   alle fremden Hunde eines Turniers, fest aus Weltseed und Termin: [{id:'f:<id>'|'x:<n>', fest, name, rasse, seed, liga, besitzer, w, macke|null,
//                               werte:{tempo, ausdauer, kraft, rw}, hp:100}], gemischt, kein Hund doppelt. Anzahl: termin.n, sonst Tag 3 → 8, 14 → 24, 26 → 32, minus eigene
//                               (termin.eigene oder termin.ids.length, sonst 1). Feste Hunde: eigene Liga immer, eine Liga daneben meist (in großen Feldern immer), nur in ihren Rennarten.
//  wirke(R, feld, seed)         legt die Macken über ein fertig gerechnetes Rennen (R aus AT3RENNEN.simulate oder AT3RENNWERTE.lauf, feld[i].macke): gleiche Form zurück, dazu
//                               lanes[i].zeichen:[{t, typ}] (wann man die Macke sieht, typ = id der Macke, Satz dazu: ansager['macke.<id>']). Ohne Macke kommt R selbst zurück.
//                               Die Rennrechnung bleibt Zahl für Zahl gleich: Jeder Hund läuft seinen gerechneten Lauf, die Macke lässt ihn nur streckenweise schneller oder langsamer
//                               ablaufen (Start, Antritte, Halt, Schluss). Hunde ohne Macke behalten Spur und Zeit genau. Eingemessen: je Macke höchstens 3 Punkte Siegchance.
//  bilanz(z, id) · merke(z, feld, platz) · satz(z, id)   Bilanz gegen den Spieler in z.hrt.bil ({id:[vor dem Spieler, hinter dem Spieler]}, höchstens 24 Einträge, unter 600 Byte).
//                               merke genau einmal je gebuchtem Lauf mit eigenem Hund rufen (HR2); eigene Hunde sind die ohne 'f:' und 'x:' in der id.
//  hund(id) · macke(id) · text(gruppe, schluessel, {…}) · liga(werte, art) · rw(werte, art) · alle()
// Kerne: reine Rechnung für den Weltkern, kein Zeichnen. Kosten (Node): feld mit 31 Hunden unter 0,3 ms, wirke im Mittel 1,2 ms je Rennen, 800 m mit sieben Macken rund 3 ms. Nichts wächst mit der Welt.
// Notausschalter ?hr5=0 (auch ?hr=0): nur Lückenfüller, keine Macken, wirke gibt R unverändert zurück. Empfehlungen ohne Rückfrage, alle Zahlen Vorschläge (Regel 11).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';
var AUS=/[?&]hr=0/.test(Q)||/[?&]hr5=0/.test(Q),FPS=30,ARTEN=['dash','mile','long','weight'],DAT=null,TXT=null,IDX=null;
function hole(f){if(NODE)return require('./'+f);var x=new XMLHttpRequest();x.open('GET',f+Q,false);x.send();return JSON.parse(x.responseText)}   // im Weltkern synchron wie tiere.js
function D(){return DAT||(DAT=hole('daten/rennhunde-fremd.json'))}
function T(){return TXT||(TXT=hole('sprache/rennhunde-en.json'))}
function lade(d,t){if(d){DAT=d;IDX=null}if(t)TXT=t}
function h32(seed,a,s){var h=2166136261,i,t=seed+':'+a+':'+s;for(i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function cl(v,a,b){return Math.min(b,Math.max(a,v))}
function fuell(s,o){return String(s==null?'':s).replace(/\{(\w+)\}/g,function(m,k){return o&&o[k]!=null?o[k]:m})}

// ── Werte und Liga (Rennwert und Feldgrenzen wie 1.0 hunderennen.js; The Dead Weight: Kraft statt Schnelligkeit, bis HR1 es einmisst) ──
function rw(w,art){return .72*(art==='weight'?w.kraft:w.tempo)+.28*w.ausdauer}
function liga(w,art){var G=D().ligen,v=rw(w,art),k=1;for(var i=0;i<G.length;i++)if(v>=G[i][0])k=i+1;return k}
function idx(){if(IDX)return IDX;IDX={};D().hunde.forEach(function(h){IDX[h.id]=h});return IDX}
function roh(id){return idx()[String(id).replace(/^f:/,'')]||null}
function hund(id,art){var h=roh(id);if(!h)return null;var t=(T().hund||{})[h.id]||{},w={tempo:h.t,ausdauer:h.a,kraft:h.k};w.rw=Math.round(rw(w,art)*10)/10;
 return{id:'f:'+h.id,fest:1,name:t.name||h.id,rasse:h.rasse,seed:h.seed>>>0,liga:liga(w,art),besitzer:t.besitzer||'',w:h.w?1:0,arten:h.arten.slice(),macke:AUS?null:h.macke,werte:w,hp:100}}
function macke(id){var h=roh(id);return h?h.macke:null}
function alle(art){return D().hunde.map(function(h){return hund(h.id,art)})}

// ── Lückenfüller: Werte im Feldbereich der Liga, Rasse passend zur Rennart, Name und Besitzer aus den Texten; nie eine Macke ──
function fueller(S,i,lg,art,namen){var d=D(),G=d.ligen[lg-1],L=d.fuell[art]||d.fuell.mile,h=h32(S,'x',i),r=mulberry(h),B=L[Math.floor(r()*L.length)];
 var ziel=G[0]+1+r()*(G[1]-G[0]-2),nei=B[1]*(.7+.6*r()),a=cl(Math.round(ziel+.28*nei),10,99),b=cl(Math.round(ziel-.72*nei),10,99),w;
 w=art==='weight'?{tempo:B[2],ausdauer:b,kraft:a}:{tempo:a,ausdauer:b,kraft:B[2]};
 if(rw(w,art)<G[0]||rw(w,art)>=G[1]){a=b=Math.round(ziel);w=art==='weight'?{tempo:B[2],ausdauer:b,kraft:a}:{tempo:a,ausdauer:b,kraft:B[2]}}
 w.rw=Math.round(rw(w,art)*10)/10;var F=T().fuell||{},N=F.namen||['?'],O=F.besitzer||[''],k=Math.floor(r()*N.length),n=0;
 while(namen[N[k]]&&n++<N.length)k=(k+1)%N.length;namen[N[k]]=1;
 return{id:'x:'+h.toString(36),fest:0,name:N[k],rasse:B[0],seed:h,liga:lg,besitzer:O[Math.floor(r()*O.length)],w:r()<.4?1:0,arten:[art],macke:null,werte:w,hp:100}}
function anzahl(t){t=t||{};var n=t.n!=null?t.n|0:null,e=t.eigene!=null?t.eigene|0:Array.isArray(t.ids)?t.ids.length:1;
 if(n==null){var g=(((t.tag|0)-1)%30+30)%30+1;n=(g===14?24:g===26?32:8)-cl(e,0,2)}return cl(n,1,32)}
function feld(z,termin,lg,art){lg=cl(lg|0||1,1,5);if(ARTEN.indexOf(art)<0)art='mile';var t=termin||{},n=anzahl(t),gross=n>=16;
 var S=h32(z&&z.seed>>>0||0,'hrf',String(t.q!=null?t.q:t.tag!=null?t.tag:t.id||0)+':'+lg+':'+art),L=[],namen={};
 if(!AUS)D().hunde.forEach(function(h){if(h.arten.indexOf(art)<0)return;var e=hund(h.id,art),ab=Math.abs(e.liga-lg);
  if(ab>1||(ab===1&&!gross&&h32(S,'nb',h.id)%100>=60))return;e.r=(ab?1e9:0)+h32(S,'r',h.id)%1e6;L.push(e)});
 L.sort(function(a,b){return a.r-b.r||(a.id<b.id?-1:1)});if(L.length>n)L.length=n;L.forEach(function(e){delete e.r;namen[e.name]=1});
 for(var i=0;L.length<n;i++)L.push(fueller(S,i,lg,art,namen));
 var r=mulberry(h32(S,'mix',0));for(i=L.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),x=L[i];L[i]=L[j];L[j]=x}      // gemischt, damit Vorläufe sich mischen
 return L}

// ── Macken: über das fertige Rennen gelegt (Start, Antritte, Halt, Schluss). u = Stelle im gerechneten eigenen Lauf, Faktor 1 = unverändert ──
function ort(tr,u){var k=Math.floor(u),f=u-k,n=tr.length,a=k<=0?0:tr[Math.min(k-1,n-1)],b=tr[Math.min(Math.max(k,0),n-1)];return a+(b-a)*f}
function bereit(o,m,r,dist){o.ev=[];(m.ereignis||[]).forEach(function(e){if(e.p!=null&&r()>=e.p)return;var c=Array.isArray(e.n)?e.n[0]+Math.floor(r()*(e.n[1]-e.n[0]+1)):e.n||1,q0=e.q[0],dq=(e.q[1]-e.q[0])/c;
  for(var i=0;i<c;i++)o.ev.push({at:q0+dq*(i+.15+.7*r()),len:e.len[0]+r()*(e.len[1]-e.len[0]),m:e.m,st:e.st?1:0,t0:null,done:0})});
 o.ph=r()*6.2832;o.zm={};o.cnt={}}
function zeig(o,t,k,oft){if(!oft&&o.zm[k])return;o.zm[k]=1;o.z.push({t:Math.round(t*100)/100,typ:o.m.id})}
function dauert(o,k,an,n){o.cnt[k]=an?(o.cnt[k]||0)+1:0;return o.cnt[k]===n}
var GA=[];
function faktor(o,t,platz,L,dist){var m=o.m,q=o.s/dist,r=m.b||1,i,e,x;
 if(m.spaet&&t<m.spaet){zeig(o,0,'spaet');return 0}
 if(m.teile)for(i=0;i<m.teile.length;i++){e=m.teile[i];if(q>=e[0]&&q<e[1]){r*=e[2];if(Math.abs(e[2]-1)>.02&&dauert(o,'t'+i,1,8))zeig(o,t,'t'+i)}}
 var imEr=0;for(i=0;i<o.ev.length;i++){e=o.ev[i];if(e.done||q<e.at)continue;if(e.t0==null){e.t0=t;zeig(o,t,'e',1);if(e.st)o.st=true}if(t-e.t0<e.len){r*=e.m;imEr=1}else e.done=1}
 if(m.rang)for(i=0;i<m.rang.length;i++){e=m.rang[i];x=platz>=e.von&&platz<=e.bis&&q>=(e.ab||0)&&q<(e.bisq||1);if(x)r*=e.m;if(Math.abs(e.m-1)>.012&&dauert(o,'r'+i,x,12))zeig(o,t,'r'+i)}
 if(m.naehe&&q>.04&&q<1){var nah=0;for(i=0;i<L.length;i++)if(L[i]!==o&&Math.abs(L[i].s-o.s)<m.naehe.r)nah=1;r*=nah?m.naehe.nah:m.naehe.frei;if(dauert(o,'n',!nah,30))zeig(o,t,'n')}
 if(m.gummi&&q>.04&&q<m.gummi.bis){var A=GA,an=0,j;for(i=0;i<L.length;i++)if(L[i]!==o){x=L[i].s;for(j=an++;j>0&&A[j-1]>x;j--)A[j]=A[j-1];A[j]=x}
  if(an){r*=cl(1+m.gummi.k*(A[an>>1]-o.s),1-m.gummi.max,1+m.gummi.max);if(dauert(o,'g',1,45))zeig(o,t,'g')}}
 if(m.welle){x=Math.sin(6.2832*t/m.welle.per+o.ph);r*=1+m.welle.amp*x;if(dauert(o,'w',x>.6,6))zeig(o,t,'w')}
 var v=ort(o.tr,o.u+1)-ort(o.tr,o.u);
 if(m.glatt){if(o.vr==null)o.vr=v;if(q>.05&&v<.6*o.vr){r*=Math.min(4,o.vr/Math.max(v,.02));zeig(o,t,'gl')}else o.vr+=(v-o.vr)*.05}
 if(m.eben&&t>2.5){var u0=Math.max(o.u-75,60),u1=Math.min(o.u+75,o.U);      // gleichmäßig: läuft den eigenen Lauf über 5 s geglättet
  if(u1-o.u>8&&u1>u0){r*=1+m.eben*(cl((ort(o.tr,u1)-ort(o.tr,u0))/(u1-u0)/Math.max(v,.02),.88,1.14)-1);if(dauert(o,'eb',1,90))zeig(o,t,'eb')}}
 if(m.zug&&!imEr)r*=1+cl(m.zug*(t-o.u/FPS+(m.vor||0)),-(m.max||.05),m.max||.05);
 return Math.max(0,r)}
function wirke(R,F,seed){if(AUS||!R||!R.lanes||!F)return R;var n=R.lanes.length,i,any=0;for(i=0;i<n;i++)if(F[i]&&F[i].macke)any=1;if(!any)return R;
 var dist=R.dist,L=[],o;
 for(i=0;i<n;i++){var ln=R.lanes[i],m=F[i]&&F[i].macke||null;if(m&&m.je&&m.je[dist])m=Object.assign({},m,m.je[dist]);/* je Strecke eingemessen */o={tr:ln.trace,m:m,U:ln.time!=null?ln.time*FPS:Infinity,T0:ln.time,u:0,s:0,t:null,out:[],z:[],st:!!ln.stumble,vr:null};
  if(m)bereit(o,m,mulberry(h32(seed>>>0,i,'mk:'+m.id)),dist);L.push(o)}
 var f=0,ende=null,P=[],j,rg=L.some(function(l){return l.m&&l.m.rang});
 while(f<125*FPS&&(ende==null||f<ende)){var t=(f+1)/FPS;
  if(rg)for(i=0;i<n;i++){P[i]=1;for(j=0;j<n;j++)if(L[j].s>L[i].s||(L[j].s===L[i].s&&j<i))P[i]++}      // Plätze nach dem Stand des letzten Bilds
  for(i=0;i<n;i++){o=L[i];var k=1;
   if(o.t==null){if(o.m)k=faktor(o,t,P[i],L,dist);if(o.u+k>=o.U)o.t=o.m?(f+(o.U-o.u)/k)/FPS:o.T0}
   o.u+=k;o.s=ort(o.tr,o.u);o.out.push(o.s)}
  f++;if(ende==null&&L.every(function(l){return l.t!=null||l.U===Infinity}))ende=f+3*FPS}
 var order=L.map(function(l,i){return i}).sort(function(a,b){return(L[a].t!=null?L[a].t:999)-(L[b].t!=null?L[b].t:999)||a-b}),place=[];order.forEach(function(i,p){place[i]=p+1});
 return{dist:dist,lanes:L.map(function(l,i){return{trace:l.out,time:l.t,place:place[i],stumble:l.st,zeichen:l.z}}),order:order,macken:1}}

// ── Bilanz gegen den Spieler (z.hrt.bil, gehört zum Turnierfeld von HR2) ──
function bil(z,neu){var t=z&&z.hrt;if(!t||typeof t!=='object'){if(!neu||!z)return null;t=z.hrt={}}if(!t.bil||typeof t.bil!=='object'||Array.isArray(t.bil)){if(!neu)return null;t.bil={}}return t.bil}
function bilanz(z,id){var b=bil(z,0),k=String(id).replace(/^f:/,''),e=b&&Array.isArray(b[k])?b[k]:null,v=e?cl(e[0]|0,0,99):0,h=e?cl(e[1]|0,0,99):0;return{vor:v,hinter:h,n:v+h}}
function merke(z,F,platz){if(AUS||!z||!Array.isArray(F)||!Array.isArray(platz))return 0;var best=99,i,n=0;
 for(i=0;i<F.length;i++)if(F[i]&&!/^[fx]:/.test(String(F[i].id))&&platz[i]>0&&platz[i]<best)best=platz[i];if(best===99)return 0;var b=bil(z,1);
 for(i=0;i<F.length;i++){var k=F[i]&&/^f:/.test(String(F[i].id))?String(F[i].id).slice(2):null;if(!k||!roh(k)||!(platz[i]>0))continue;
  var e=Array.isArray(b[k])?b[k]:(b[k]=[0,0]);if(platz[i]<best)e[0]=cl((e[0]|0)+1,0,99);else e[1]=cl((e[1]|0)+1,0,99);n++}
 return n}
function wort(o){var w=o&&o.w;return{He:w?'She':'He',he:w?'she':'he',him:w?'her':'him',his:w?'her':'his'}}
function satz(z,id){var h=hund(id),B=T().bilanz||{},b=bilanz(z,id);if(!h)return'';var o=wort(h);o.name=h.name;o.a=Math.max(b.vor,b.hinter);o.b=Math.min(b.vor,b.hinter);o.n=o.a;
 var k=!b.n?'neu':b.vor===b.hinter?'gleich':b.vor>b.hinter?(b.hinter?'vorMit':b.vor===1?'vor1':b.vor===2?'vor2':'vorN'):(b.vor?'hinterMit':b.hinter===1?'hinter1':'hinterN');return fuell(B[k],o)}
// Satz aus den Texten: text('ansager','macke.widowmaker') · text('ansager','rivale.vor',{name, lane, a, b}, n) · text('quintus','allgemein',{…}, n); Listen reihum mit n
function text(g,k,o,n){var G=T()[g]||{},p=String(k).split('.'),v=G[k]!=null?G[k]:G[p[0]]&&p.length>1?G[p[0]][p[1]]:G[p[0]];if(Array.isArray(v))v=v[((n|0)%v.length+v.length)%v.length];return fuell(v,o)}

var RF={ARTEN:ARTEN,FPS:FPS,feld:feld,wirke:wirke,hund:hund,macke:macke,alle:alle,liga:liga,rw:rw,anzahl:anzahl,bilanz:bilanz,merke:merke,satz:satz,text:text,lade:lade,
 an:function(x){AUS=!x},aus:function(){return AUS}};
if(NODE)module.exports=RF;else root.AT3RENNFELD=RF;
})(typeof self!=='undefined'?self:this);
