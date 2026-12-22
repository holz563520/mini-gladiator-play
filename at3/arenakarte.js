// WAS DIE DATEI TUT: Arenaliste und Arenakarte (AT3 Schritt AP5, ARENAPARK_FAHRPLAN.md). Zwei Teile in einer Datei:
// Rechenteil (im Bildkern, der Erde, Ortsnetz und Lage der Arena-Parks schon hat; Frage „arena“ über weltkarte.js frage): antwort(w, d) mit d.was
//  'liste' → nächste Arenen ab dem Ludus (Filter near, easy, rich, soon, oder eine Stufe) und zu jeder Stufe die nächste · 'karte' → eine Arena mit Besitzer, Schulen, nächsten Spielen ·
//  'kader' → sechs Gegner einer Schule mit Herkunftszeilen und 30-Tage-Bilanz. Nichts wird gespeichert, kein Math.random.
// Anzeige (Hauptkern): ein Fenster (#arenen unter der Welt) für alle drei Wege: Missionstafel (liste), Arena-Park auf der Weltkarte und Town Arena in der Stadt (karte).
//  „Choose opponent“ öffnet bis AP6 den vorhandenen Ablauf „Away Fixture“ (fremdarena-ui.js zeigen, nur Hausschule, ab G5; G4 ausgegraut mit Grund).
// Entfernung: Fußweg auf derselben Route wie eine echte Reise (reisen.js: Kosten, Tempo, Seewege) ab dem Ort, der dem Ludus am nächsten liegt, dazu die erste Meile (parkreise.js).
// Die Suche geht vom Ludus nach außen und hört auf, sobald die Liste voll ist (Regel 14, nie eine Schleife über alle Arenen); Gefundenes bleibt gemerkt, solange Welt und Ludus gleich sind.
// Wiederverwendet: arenapark.js, arenastufe.js, schulen.js (zeilen), arenaprogramm.js, arenaplatz.js (lage), fremdarena(-ui).js, Stadtansicht und Rangordnung (stadtansicht.js).
// Preisgeld: seit AP6 zahlt fremdarena.js nach Stufe (STUFENKAMPF=true, AP7 21.12.2026): Liste, Karte und Filter Rich zeigen den Preis der Stufe, Klasse 1 ist offen. Die Anzeige schickt das als
// stufen:1 mit der Frage, weil der Bildkern ?ap6=0 nicht kennt; ohne das Feld (?ap6=0) gilt wie vor AP6 der Preis der Klasse.
// Vorschläge (Regel 11): JE 12 Zeilen, höchstens MAX, Umkreis WEIT 2 Tage für „Rich“ und „Games soon“. Notausschalter ?ap=0 oder ?ap5=0: alles wie vor AP5.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]ap5?=0(&|$)/.test(root.location.search||''));
var STUFENKAMPF=true;
if(root.location&&/[?&]ap6=0(&|$)/.test(root.location.search||''))STUFENKAMPF=false;   // Notausschalter von AP6
var TAG=12000, JE=12, MAX=48, WEIT=2, KAND=200, UMWEG=13, UMKREIS=6, BLOCK=4096;

// ══ Rechenteil (Bildkern, Node) ══
var TEILE=[['AT3ORTE','orte'],['AT3ORTSNAMEN','ortsnamen'],['AT3HERRSCHAFT','herrschaften'],['AT3HERRSCHER','herrscher'],['AT3LEUTE','stadtleute'],['AT3STADTFIGUR','stadtfigur'],['AT3REISEN','reisen'],
 ['AT3ARENAPARK','arenapark'],['AT3FREMDARENA','fremdarena'],['AT3FREMDARENAUI','fremdarena-ui'],['AT3SCHULE','schulen'],['AT3ARENASTUFE','arenastufe'],['AT3ARENAPROG','arenaprogramm']];
var M=null, TXK=null;
function bausteine(){if(M)return M;var R={};TEILE.forEach(function(t){if(!root[t[0]]){if(typeof module!=='undefined'&&module.exports)root[t[0]]=require('./'+t[1]+'.js');else root.importScripts(t[1]+'.js'+((root.location&&root.location.search)||''))}R[t[0].slice(3)]=root[t[0]]});return M=R}
// w = {seed, A, G (weltgen.js), lage(k) oder null, texte() → Promise der Haupttexte (en.json), json(datei) → Promise}
function bereit(w){var m=bausteine();if(TXK)return TXK;return TXK=w.texte().then(function(T){T=T||{};var t=function(k,v){var s=T[k];if(s==null)return k;for(var x in v||{})s=s.split('{'+x+'}').join(v[x]);return s};
  return m.SCHULE.laden(w.json,t).then(function(){return t})}).then(null,function(x){TXK=null;throw x})}

// ── Wege ab dem Ludus: Dijkstra über die Wegkosten von reisen.js (kosten, zu Fuß), dazu die Reisezeit; geht nur so weit, wie gefragt wird ──
var NZ=new WeakMap(), SU=null;
function netz(A){var N=NZ.get(A.orte);if(N)return N;var n=A.kopf[0],m=A.kopf[1],K=A.kanten,R=M.REISEN,ab=new Int32Array(n+1),zu=new Int32Array(m*2),ka=new Int32Array(m*2),i,p;
 for(i=0;i<m;i++){ab[K[i*4]+1]++;ab[K[i*4+1]+1]++}for(i=0;i<n;i++)ab[i+1]+=ab[i];p=ab.slice(0,n);
 for(i=0;i<m;i++){var a=K[i*4],b=K[i*4+1];zu[p[a]]=b;ka[p[a]++]=i;zu[p[b]]=a;ka[p[b]++]=i}
 N={n:n,ab:ab,zu:zu,ko:function(e){var l=K[e*4+2]*R.LEN,r=K[e*4+3];return((r&3)===1&&!(r&8)?(l*105/100)|0:l)+1},ze:function(e){var t=R.TEMPO[0]*((K[e*4+3]&8)?R.SEE:1);return Math.max(1,((K[e*4+2]*R.LEN*10+t-1)/t)|0)},ka:ka};
 NZ.set(A.orte,N);return N}
// nächster Ort zum Punkt x, y (wie gladiatoren.js orteUm, nach dem die echte Reise beginnt): {k, m = Ticks der ersten Meile} oder null
function heimat(w,x,y){var A=w.A,G=w.G,GW=G.GW,ZF=G.ZF,WX=GW*ZF,zx=Math.floor(x/ZF),zy=Math.floor(y/ZF),b=null,be=Infinity;
 for(var v=-UMKREIS;v<=UMKREIS;v++)for(var u=-UMKREIS;u<=UMKREIS;u++){var X=((zx+u)%GW+GW)%GW,Y=zy+v;if(Y<0||Y>=G.GH)continue;var i=Y*GW+X,a=A.ort[i]&15;if(!a||a>4)continue;
  var p=G.ortPunkt(w.seed>>>0,A,X,Y),dx=Math.abs(p[0]-x);if(dx>WX/2)dx=WX-dx;var dy=Math.abs(p[1]-y),e=dx*dx+dy*dy;if(e<be){be=e;b=[i,Math.max(dx,dy)]}}
 if(!b)return null;return{k:M.ORTE.ortNr(A,b[0]),m:Math.max(1,Math.ceil(b[1]*UMWEG/M.REISEN.TEMPO[0]))}}
function suche(w,x,y){x=Math.floor(x);y=Math.floor(y);if(SU&&SU.orte===w.A.orte&&SU.x===x&&SU.y===y)return SU;var h=heimat(w,x,y),N=netz(w.A);
 SU={orte:w.A.orte,x:x,y:y,w:w,N:N,k:h?h.k:-1,g:new Int32Array(N.n).fill(-1),t:new Int32Array(N.n),fe:new Uint8Array(N.n),hk:[],hg:[],L:[],nah:[0,0,0,0,0,0],besucht:0};
 if(h){SU.g[h.k]=0;SU.t[h.k]=h.m;rein(SU,h.k,0)}return SU}
function rein(S,u,f){var K=S.hk,F=S.hg,i=K.length,q;K.push(u);F.push(f);while(i>0){q=(i-1)>>1;if(F[q]<=f)break;K[i]=K[q];F[i]=F[q];i=q}K[i]=u;F[i]=f}
function raus(S){var K=S.hk,F=S.hg,u=K[0],lk=K.pop(),lf=F.pop(),n=K.length,i=0,c;if(n){while((c=2*i+1)<n){if(c+1<n&&F[c+1]<F[c])c++;if(F[c]>=lf)break;K[i]=K[c];F[i]=F[c];i=c}K[i]=lk;F[i]=lf}return u}
// einen Ort weiter; Nummer des Orts oder −1 (alles erreicht). Arenen kommen mit Stufe in S.L, die schnellste je Stufe in S.nah
function schritt(S){while(S.hk.length){var u=raus(S);if(S.fe[u])continue;S.fe[u]=1;S.besucht++;var N=S.N;
  for(var j=N.ab[u];j<N.ab[u+1];j++){var v=N.zu[j];if(S.fe[v])continue;var c=S.g[u]+N.ko(N.ka[j]);if(S.g[v]<0||c<S.g[v]){S.g[v]=c;S.t[v]=S.t[u]+N.ze(N.ka[j]);rein(S,v,c)}}
  if(M.ARENAPARK.hat(S.w,u)){var s=M.ARENASTUFE.von(S.w,u),a={k:u,t:S.t[u],stufe:s};S.L.push(a);if(s&&(!S.nah[s]||a.t<S.nah[s].t))S.nah[s]=a}
  return u}return -1}
// Gesucht wird nach Wegkosten (so wählt reisen.js die Route), gezeigt nach Reisezeit, und Schiffe sind schneller. Weiter suchen, bis kein offener Ort mehr unter t Ticks liegen kann.
function sicher(S,t){var q=10/(M.REISEN.TEMPO[0]*M.REISEN.SEE*1.06);while(S.hk.length&&S.hg[0]*q-64<t&&schritt(S)>=0);}
function tage(t){return Math.round(t/TAG*10)/10}
function klasse(w,k){return M.ORTE.groesse(w.seed>>>0,w.A,k)-M.ARENAPARK.AB+1}
// Preisgeld je Kämpfer: der Stufe (neu, seit AP6), sonst der Klasse
function gold(w,k,stufe,neu){var K=M.ARENAPARK.KLASSEN[klasse(w,k)];return neu&&stufe?M.ARENASTUFE.preis(stufe,1):K.preis}

function liste(w,d){var S=suche(w,d.x,d.y),n=Math.max(1,Math.min(MAX,d.n|0||JE)),f=d.filter||'near',st=d.stufe|0,t0=Math.floor(d.tag||0),R=[],i=0,x;
 var passt=st?function(a){return a.stufe===st}:f==='easy'?function(a){return a.stufe?a.stufe<=2:klasse(w,a.k)<=2}:function(){return true};
 var sammel=!st&&(f==='rich'||f==='soon'),mehr=false;
 for(;;){while(i>=S.L.length&&schritt(S)>=0);if(i>=S.L.length)break;x=S.L[i++];
  if(sammel){if(R.length>=KAND||(x.t>2*WEIT*TAG&&R.length>n))break;if(x.t<=WEIT*TAG||R.length<=n)R.push(x);continue}
  if(passt(x)){R.push(x);if(R.length===n+1){var g=R.map(function(a){return a.t}).sort(function(a,b){return a-b})[n-1];sicher(S,g)}if(R.length>n&&i>=S.L.length){mehr=true;break}}else if(R.length>n&&i>=S.L.length){mehr=true;break}}
 if(sammel){var W=new Map();R.forEach(function(a){W.set(a.k,f==='rich'?-gold(w,a.k,a.stufe,d.stufen):M.ARENAPARK.naechster(w,a.k,t0+Math.ceil(a.t/TAG)))});R.sort(function(a,b){return W.get(a.k)-W.get(b.k)||a.t-b.t||a.k-b.k})}
 else R.sort(function(a,b){return a.t-b.t||a.k-b.k});
 mehr=(mehr||R.length>n)&&n<MAX;
 function voll(){var t=0;for(var s=1;s<=5;s++){if(!S.nah[s])return 0;t=Math.max(t,S.nah[s].t)}return t}
 if(!M.ARENASTUFE.AUS){while(!voll()&&schritt(S)>=0);sicher(S,voll()||Infinity)}
 var zeile=function(a){var v=M.ARENAPARK.von(w,a.k);return{k:a.k,name:v.name,klasse:v.klasse,stufe:a.stufe,tage:tage(a.t),gold:gold(w,a.k,a.stufe,d.stufen),in:M.ARENAPARK.naechster(w,a.k,t0)-t0}};
 return{L:R.slice(0,n).map(zeile),mehr:mehr,n:n,stufen:M.ARENASTUFE.AUS?[]:[1,2,3,4,5].map(function(s){var a=S.nah[s];return a?{stufe:s,k:a.k,tage:tage(a.t)}:{stufe:s,k:-1}}),besucht:S.besucht}}

// ── Besitzer als Text mit Ziel für die Rangordnung: 'r<Einheit>.<Ort>' Herrschaft, 'p<Ort>.<Person>' Person der Stadt ──
function ziel(b,k){var p=b.person;return p&&p.k<0?'r'+(-p.k-1)+'.'+k:'p'+k+'.'+(p?p.nr|0:0)}
function totVon(tot){return function(k,s){var L=tot&&tot[k];return L?L.filter(function(v){return Math.floor(v/BLOCK)===s}).map(function(v){return v%BLOCK}):[]}}
function schulInfo(w,s){return{k:s.k,s:s.s,name:s.name,ort:s.ort,art:s.art}}
function karte(w,d,t){var k=d.k|0,v=M.ARENAPARK.von(w,k);if(!v)return null;var S=suche(w,d.x,d.y),t0=Math.floor(d.tag||0),G=w.G,z=w.A.orte[k]&0xffffff,st=M.ARENASTUFE.von(w,k),l=null,tot=totVon(d.tot);
 while(!S.fe[k]&&schritt(S)>=0);var da=!!S.fe[k],ab=da?Math.ceil(S.t[k]/TAG):0,nt=M.ARENAPARK.naechster(w,k,t0),P=M.ARENAPROG.tag(w,k,nt,tot),H=M.ARENAPROG.AUS?null:M.ARENAPROG.tag(w,k,t0,tot).haus;
 if(w.lage)try{l=w.lage(k)}catch(x){l=null}
 return{k:k,name:v.name,klasse:v.klasse,gr:v.gr,stufe:st,stil:v.stil,eigenart:v.eigenart,ort:M.SCHULE.ortName(w,k),gold:gold(w,k,st,d.stufen),tage:da?tage(S.t[k]):null,
  besitzer:{text:M.HERRSCHER.titelName(v.besitzer.person,t),ziel:ziel(v.besitzer,k)},punkt:G.ortPunkt(w.seed>>>0,w.A,z%G.GW,(z/G.GW)|0).slice(0,2),lage:l?{x:l.x,y:l.y,w:l.w,h:l.h}:null,
  schulen:M.SCHULE.liste(w,k).map(function(s){var r=schulInfo(w,s);r.daheim=!H||H.indexOf(s.s)>=0;return r}),
  spiele:{in:nt-t0,schaffbar:da?M.ARENAPARK.naechster(w,k,t0+ab)-t0:-1,zuspaet:da&&nt-t0<ab,gaeste:P.gaeste.map(function(g){return schulInfo(w,M.SCHULE.schule(w,g.k,g.s))})}}}

// ── Kader einer Schule, gezeigt auf der Stufe der Arena k. Marken im Text (\u0001Ziel\u0002Text\u0003) macht die Anzeige antippbar ──
function marke(z,s){return'\u0001'+z+'\u0002'+s+'\u0003'}
function kaderVon(w,d){var k=d.k|0,hk=d.hk|0,s=d.s|0,S=M.SCHULE.schule(w,hk,s);if(!S||!M.ARENAPARK.hat(w,k))return null;var tot=totVon(d.tot),st=M.ARENASTUFE.von(w,k),t0=Math.floor(d.tag||0);
 return{schule:schulInfo(w,S),arena:M.ARENAPARK.von(w,k).name,stufe:st,L:M.SCHULE.kader(w,hk,s,tot(hk,s)).map(function(nr){var K=M.SCHULE.kaempfer(w,hk,s,nr,S),Z={},x,B;for(x in K)Z[x]=K[x];
  Z.geburt={k:K.geburt.k,ort:marke('o'+K.geburt.k,K.geburt.ort)};Z.herkunft={k:hk,ort:marke('o'+hk,S.ort)};Z.schule={k:hk,s:s,art:S.art,name:marke('s'+hk+'.'+s,S.name)};
  B={};for(x in K.besitzer)B[x]=K.besitzer[x];B.titel=marke(ziel(B,hk),B.titel);Z.besitzer=B;
  return{nr:nr,name:K.name,waffe:K.waffe,z:M.SCHULE.zeilen(w,Z),b:M.ARENAPROG.bilanz(w,hk,s,nr,t0,tot)}})}}
// KP6: Baustil der Arena für den Kampfplatz innen
function platz(w,d){var v=M.ARENAPARK.von(w,d.k|0);return v?{klasse:v.klasse,stil:v.stil}:null}
function antwort(w,d){if(AUS)return Promise.resolve(null);return bereit(w).then(function(t){return d.was==='liste'?liste(w,d):d.was==='karte'?karte(w,d,t):d.was==='kader'?kaderVon(w,d):d.was==='platz'?platz(w,d):null})}

// ══ Anzeige (Hauptkern) ══
// o = {frage(d) → Promise, json, esc, glad() → Meldung der Gladiatoren, heim() → {x, y} oder null, nach (Element, dahinter steht das Fenster), fa() → Promise (fremdarena-ui.js geladen),
//  faAn, befehl(w), zeige(punkt), stadt(k, zusatz), sprich(text)}
var UI={o:null,T:null,L:null,el:null,W:[],nr:0,karte:null};
function tx(k,w){var s=UI.T&&UI.T[k];if(s==null)return k;for(var n in w||{})s=s.split('{'+n+'}').join(w[n]);return s}
function e(s){return UI.o.esc(s)}
function laden(json){if(UI.L)return UI.L;return UI.L=Promise.all(['arenakarte','arenapark','arenastufe'].map(function(n){return json('sprache/'+n+'-en.json')})).then(function(r){UI.T=Object.assign({},r[0].texte,r[1].texte,r[2].texte)},function(x){UI.L=null;throw x})}
function tageText(n){return n===1?tx('ak.tage.1'):tx('ak.tage',{n:n})}
function wann(n){return n<2?tx('ak.wann.'+Math.max(0,n)):tx('ak.wann.n',{n:n})}
function knopf(a,v,html,kl,mehr){return'<button type="button" class="'+(kl||'ak-link')+'" data-ak="'+a+'" data-v="'+e(v==null?'':String(v))+'"'+(mehr||'')+'>'+html+'</button>'}
function link(z,s){return knopf('ziel',z,e(s))}
function marken(s){return e(s).replace(/\u0001([a-z0-9.\-]+)\u0002([^\u0003]*)\u0003/g,function(_,z,x){return'<button type="button" class="ak-link" data-ak="ziel" data-v="'+z+'">'+x+'</button>'})}
function stil(){var D=root.document;if(D.getElementById('akStil'))return;var s=D.createElement('style');s.id='akStil';
 s.textContent='#arenen h3{font-family:var(--schrift);font-weight:normal;color:var(--blut);margin:12px 0 4px;font-size:20px;border-bottom:1px dotted var(--rand)}#arenen p{margin:4px 0}'+
  '#arenen .ak-link{font:inherit;background:none;border:0;color:var(--blut);text-decoration:underline;padding:7px 2px;margin:-4px 0;cursor:pointer;text-align:left;touch-action:manipulation}'+
  '#arenen .ak-stufen{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:4px 0}#arenen .ak-filter{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 6px}#arenen .ak-filter .knopf{flex:1 1 auto}'+
  '#arenen .knopf small{display:block;font-size:16px}#arenen .knopf:not(.an) small{color:var(--tinte2)}#arenen .ak-stufen .knopf{font-size:18px;text-align:left}#arenen .kopf span{display:flex;flex:none;gap:6px}#arenen .ak-stufen .knopf[aria-pressed=true],#arenen .ak-filter .knopf[aria-pressed=true]{background:var(--knopf-an);box-shadow:inset 3px 3px 0 var(--tinte2)}'+
  '#arenen .ak-reihe{display:block;width:100%;text-align:left;margin:6px 0;font-size:18px}#arenen ul{list-style:none;margin:2px 0;padding:0}#arenen li{padding:4px 0}#arenen .ak-mann{padding:8px 0;border-bottom:1px dotted var(--rand)}'+
  '#arenen .ak-knoepfe{display:flex;gap:8px;margin:12px 0 4px}#arenen .ak-knoepfe .knopf{flex:1 1 0}#arenen .ak-spruch{font-style:italic}#arenen #akFa{border:2px solid var(--blut);padding:4px 8px;margin:8px 0;background:var(--papier2)}';
 D.head.appendChild(s)}
function fenster(){if(UI.el)return UI.el;stil();var D=root.document,s=D.createElement('section');s.className='papier';s.id='arenen';s.hidden=true;
 s.innerHTML='<div class="kopf"><h2 id="akTitel"></h2><span><button type="button" class="knopf klein" data-ak="zurueck" id="akZurueck"></button> <button type="button" class="knopf klein" data-ak="zu" id="akZu"></button></span></div><div id="akInhalt"></div>';
 var n=UI.o.nach;n.parentNode.insertBefore(s,n.nextSibling);
 s.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-ak]');if(b&&!b.disabled)klick(b.dataset.ak,b.dataset.v)});return UI.el=s}
function auf(o){UI.o=o;return laden(o.json).then(function(){var s=fenster();s.hidden=false;root.document.getElementById('akZu').textContent=tx('ak.zu')})}
// Weg ins Fenster: liste(o) oder oeffnen(o, k); ergibt true, wenn die Ansicht steht (false: hier keine Arena)
function listeAuf(o){return auf(o).then(function(){UI.W=[{art:'liste',filter:'near',stufe:0,n:JE}];return zeigen(true)})}
function oeffnen(o,k){return auf(o).then(function(){UI.W=[{art:'karte',k:k|0}];return zeigen(true)})}
function geh(x){UI.W.push(x);zeigen(true)}
function zu(){UI.W=[];UI.nr++;UI.karte=null;faZu();if(UI.el)UI.el.hidden=true;if(root.AT3SPIEL)root.AT3SPIEL.arenen=null}
function faZu(){var f=root.document.getElementById('akFa');if(f&&root.AT3FREMDARENAUI)root.AT3FREMDARENAUI.zu(f)}
function klick(a,v){var o=UI.o,x=UI.W[UI.W.length-1];if(a==='zu')return zu();if(!x)return;
 if(a==='zurueck'){if(UI.W.length>1)UI.W.pop();else UI.W=[{art:'liste',filter:'near',stufe:0,n:JE}];return zeigen(true)}
 if(a==='filter'){x.filter=v;x.stufe=0;x.n=JE;return zeigen()}if(a==='stufe'){x.stufe=x.stufe===+v?0:+v;x.n=JE;return zeigen()}if(a==='mehr'){x.n+=JE;return zeigen()}
 if(a==='arena')return geh({art:'karte',k:+v});if(a==='karte'&&UI.karte)return o.zeige(UI.karte);
 if(a==='wahl')return gegnerWahl();
 if(a==='ziel'){var p=v.slice(1).split('.').map(Number),c=v.charAt(0);
  if(c==='s')return x.art==='kader'&&x.hk===p[0]&&x.s===p[1]?null:geh({art:'kader',k:x.k,hk:p[0],s:p[1]});
  if(c==='o')return o.stadt(p[0],null);if(c==='p')return o.stadt(p[0],{person:{nr:p[1]}});if(c==='r')return o.stadt(p[1],{reich:p[0]})}}
function gegnerWahl(){var K=UI.karte,o=UI.o,U=root.AT3FREMDARENAUI,f=root.document.getElementById('akFa');if(!K||!U||!f)return;
 U.zeigen(f,{k:K.k,ort:K.ort,gr:K.gr,punkt:K.punkt,heim:null,glad:o.glad,befehl:o.befehl,esc:o.esc})}
function spiel(x,d){if(root.AT3SPIEL)root.AT3SPIEL.arenen={ansicht:x.art,k:x.k==null?-1:x.k,daten:d}}
function frage(x){var h=UI.o.heim()||{x:0,y:0},G=UI.o.glad()||{},d={was:x.art,x:h.x,y:h.y,tag:G.heute|0,tot:G.fa&&G.fa.tot||null,stufen:STUFENKAMPF?1:0};for(var n in x)if(n!=='art')d[n]=x[n];return UI.o.frage(d)}
function zeigen(hin){var x=UI.W[UI.W.length-1],nr=++UI.nr,D=root.document,I=D.getElementById('akInhalt'),z=D.getElementById('akZurueck');faZu();UI.karte=null;
 z.textContent=tx(UI.W.length>1?'ak.zurueck':'ak.liste');z.hidden=x.art==='liste'&&UI.W.length<2;
 if(hin){D.getElementById('akTitel').textContent=tx('ak.titel');I.innerHTML='<p class="leise">'+e(tx('ak.laedt'))+'</p>';UI.el.scrollIntoView({block:'start'})}
 return Promise.all([frage(x),x.art==='karte'&&UI.o.faAn?UI.o.fa().catch(function(y){console.warn('Away fixture:',y)}):null]).then(function(r){if(nr!==UI.nr)return true;var d=r[0];
  if(!d){I.innerHTML='<p>'+e(tx('ak.keine'))+'</p>';spiel(x,null);return false}
  D.getElementById('akTitel').textContent=x.art==='liste'?tx('ak.titel'):x.art==='karte'?d.name:d.schule.name;
  if(x.art==='karte')UI.karte=d;I.innerHTML=x.art==='liste'?listeHtml(x,d):x.art==='karte'?karteHtml(d):kaderHtml(d);if(hin)UI.el.scrollIntoView({block:'start'});spiel(x,d);if(x.art==='karte'){neu();if(hin&&UI.o.sprich)UI.o.sprich(d.name)}return true},
  function(y){if(nr===UI.nr)I.innerHTML='<p>'+e(tx('ak.fehler',{e:String(y&&y.message||y)}))+'</p>';console.warn('Arenas:',y);return true})}
function stufeText(s){return s?tx('as.name.'+s):''}
function listeHtml(x,d){var h='<p class="leise">'+e(tx('ak.unter'))+'</p>';
 if(d.stufen.length){h+='<h3>'+e(tx('ak.stufen'))+'</h3><div class="ak-stufen">';d.stufen.forEach(function(s){h+=knopf('stufe',s.stufe,e(tx('ak.stufe',{n:s.stufe,name:stufeText(s.stufe)}))+'<small>'+e(s.k<0?tx('ak.stufe.fehlt'):tageText(s.tage))+'</small>','knopf klein',' aria-pressed="'+(x.stufe===s.stufe)+'"'+(s.k<0?' disabled':''))});h+='</div>'}
 h+='<div class="ak-filter">';['near','easy','rich','soon'].forEach(function(f){h+=knopf('filter',f,e(tx('ak.f.'+f)),'knopf klein',' aria-pressed="'+(!x.stufe&&x.filter===f)+'"')});h+='</div>';
 if(!d.L.length)h+='<p>'+e(tx('ak.leer'))+'</p>';
 d.L.forEach(function(a){var kl=tx('ap.klasse.'+a.klasse),z=a.stufe?tx('ak.zeile',{klasse:kl,stufe:stufeText(a.stufe),tage:tageText(a.tage)}):kl+' · '+tageText(a.tage);
  h+=knopf('arena',a.k,e(a.name)+'<small>'+e(z)+'</small><small>'+e(tx('ak.zeile2',{gold:a.gold,wann:wann(a.in)}))+'</small>','knopf ak-reihe')});
 return h+(d.mehr?'<p>'+knopf('mehr','',e(tx('ak.mehr')),'knopf klein')+'</p>':'')}
function schulZeile(s,ort,fort){return'<li>'+link('s'+s.k+'.'+s.s,ort?tx('ak.in',{schule:s.name,ort:s.ort}):s.name)+(fort?' <span class="leise">('+e(tx('ak.fort'))+')</span>':'')+'</li>'}
function karteHtml(d){var G=UI.o.glad(),r=G&&G.fa&&G.fa.ruf&&G.fa.ruf[d.k],kl=tx('ap.klasse.'+d.klasse),S=d.spiele,h;
 h='<p>'+e(d.tage==null?tx('ak.kopf.ohne',{klasse:kl,ort:'\u0001'}):tx('ak.kopf',{klasse:kl,ort:'\u0001',tage:tageText(d.tage)})).replace('\u0001',function(){return link('o'+d.k,d.ort)})+'</p>';
 if(d.stufe)h+='<p><b>'+e(tx('ak.stufe.kopf',{n:d.stufe,name:stufeText(d.stufe)}))+'</b><br><span class="leise">'+e(tx('as.satz.'+d.stufe))+'</span></p>';
 h+='<p>'+e(tx('ak.besitzer'))+' '+link(d.besitzer.ziel,d.besitzer.text)+'</p>';if(d.eigenart)h+='<p class="ak-spruch">“'+e(tx('ap.eigen.'+d.eigenart))+'”</p>';
 h+='<p>'+e(r&&(r[0]|0)+(r[1]|0)>0?tx('ak.ruf',{s:r[0]|0,n:r[1]|0}):tx('ak.ruf0'))+'</p><div id="akZuege"></div><p>'+e(tx('ak.gold',{gold:d.gold}))+'</p>';
 h+='<h3>'+e(tx('ak.spiele',{wann:wann(S.in)}))+'</h3>';
 if(S.gaeste.length){h+='<p>'+e(tx('ak.spiele.gaeste'))+'</p><ul>'+S.gaeste.map(function(g){return schulZeile(g,true)}).join('')+'</ul>';if(!STUFENKAMPF)h+='<p class="leise">'+e(tx('ak.spiele.zusehen'))+'</p>'}else h+='<p class="leise">'+e(tx('ak.spiele.ohne'))+'</p>';
 if(S.zuspaet)h+='<p class="leise">'+e(tx('ak.spiele.zuspaet',{wann:wann(S.schaffbar)}))+'</p>';
 h+='<h3>'+e(tx('ak.immer'))+'</h3>';if(d.schulen.length)h+='<p>'+e(tx(d.schulen.length>1?'ak.haus.n':'ak.haus'))+'</p><ul>'+d.schulen.map(function(s){return schulZeile(s,false,!s.daheim)}).join('')+'</ul>';
 if(!d.lage)h+='<p class="leise">'+e(tx('ak.drinnen'))+'</p>';
 var U=root.AT3FREMDARENAUI,an=!!UI.o.faAn&&!!U&&U.an(G),grund=!an?'ak.geschlossen':d.gr<5&&!STUFENKAMPF?'ak.zuklein':'';
 h+='<div class="ak-knoepfe">'+knopf('wahl','',e(tx('ak.wahl')),'knopf',grund?' disabled':'')+knopf('karte','',e(tx('ak.aufkarte')),'knopf')+'</div>';
 if(grund)h+='<p class="leise" id="akGrund">'+e(tx(grund))+'</p>';else if(!STUFENKAMPF)h+='<p class="leise">'+e(tx('ak.saison'))+'</p>';
 return h+'<div id="akFa" class="fa" hidden></div>'}
function kaderHtml(d){var s=d.schule,h='<p>'+link('o'+s.k,s.ort)+' · '+e(d.arena)+(d.stufe?' · '+e(stufeText(d.stufe)):'')+'</p><p class="leise">'+e(tx('ak.kader'))+'</p>';
 d.L.forEach(function(m){h+='<div class="ak-mann"><b>'+e(m.name)+'</b> <span class="leise">· '+e(tx('ak.kampf',{waffe:tx('ak.waffe.'+m.waffe)}))+'</span><p>'+marken(m.z[0])+'</p><p>'+marken(m.z[1])+'</p><p>'+
  e(m.b.s+m.b.n?tx('ak.bilanz',{s:m.b.s,n:m.b.n}):tx('ak.bilanz0'))+'</p><p class="ak-spruch leise">'+e(m.z[2])+'</p></div>'});return h}
// neue Gladiatorenmeldung: nur die Zeilen der eigenen Züge nachziehen (Auswahlfenster zieht fremdarena-ui.js selbst nach)
function neu(){var z=UI.karte&&root.document.getElementById('akZuege'),U=root.AT3FREMDARENAUI,G;if(!z||!U)return;G=UI.o.glad();var h=U.an(G)?U.zeilen(G,UI.karte.k).slice(1).map(function(s){return'<p class="leise">'+e(s)+'</p>'}).join(''):'';if(z.innerHTML!==h)z.innerHTML=h}

var P={AUS:AUS,STUFENKAMPF:STUFENKAMPF,TEILE:TEILE,JE:JE,MAX:MAX,antwort:antwort,liste:listeAuf,oeffnen:oeffnen,zu:zu,neu:neu,tx:tx,_bausteine:bausteine,_heimat:heimat,_suche:suche,_schritt:schritt,_marken:marken,_ui:UI};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3ARENAKARTE=P;
})(typeof self!=='undefined'?self:this);
