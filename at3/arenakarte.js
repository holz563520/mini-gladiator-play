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
// AW4 (TURNIER_FAHRPLAN.md, 22.12.2026, Aussehen nach screenshots/aw/skizze.png), Abschnitt „AW4“ unten: Liste mit Arenabild und Totenköpfen für die gewählten Männer, Grundsortierung „Fits your men“
//  (Filter fit, die Anzeige schickt die Reihenfolge der Stufen als rang mit), Filter und Stufen eingeklappt. Karte wie „Kampf wählen“: Bild, Duell, Streifen, darunter das Auswahlfenster aus fremdarena-ui.js
//  (malenPark4) von Anfang an offen; eine Schule antippen wählt sie, „Roster“ zeigt den Kader. Im Vollbild (vb2) füllt das Fenster den Schirm. Gesichter, Chancen, Reihenfolge der Leute und Zeichen kommen aus AW1/AW2.
//  Kosten: offen nichts je Bild; Arenabilder je Klasse und Bauart einmal klein gerechnet, in Häppchen von 5 ms; beim Schließen alles frei. Notausschalter ?aw4=0, ?aw=0 (auch wenn ap6 oder ap11 aus ist): alte Ansicht.
// TR5 (TURNIER_FAHRPLAN.md): Ehrentafel auf der Arenakarte (ehre4): goldene Rahmen mit Gesicht, Name und Titel der eigenen Sieger von The Emperor's Leftovers in genau dieser Arena, aus der Turniermeldung (tafel). Notausschalter ?tr5=0, ?tr=0.
// AP8b: Hausregel der Arena (hausregel.js): Mit regeln:1 in der Frage nennen Liste und Karte die Regel (regel, 0 = keine) und die Karte den Grund; das Regelbrett steht über der Siegchance, die Liste nennt den Namen, Totenköpfe rechnen mit ihr.
// WS7: Auf Stufe 4 und 5 nennt die Karte die beste Waffe der Hausschulen (hauswaffe4, waffe-des-tages.js schulwaffe, dieselben Männer wie im Kader): erst nach dem Aufbau, einmal je Karte. Notausschalter ?ws7=0, ?ws=0.
// Vorschläge (Regel 11): JE 12 Zeilen, höchstens MAX, Umkreis WEIT 2 Tage für „Rich“ und „Games soon“. Notausschalter ?ap=0 oder ?ap5=0: alles wie vor AP5.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]ap5?=0(&|$)/.test(root.location.search||''));
var STUFENKAMPF=true;
if(root.location&&/[?&]ap6=0(&|$)/.test(root.location.search||''))STUFENKAMPF=false;   // Notausschalter von AP6
var VIER=STUFENKAMPF&&!(root.location&&/[?&](aw4?|ap11)=0(&|$)/.test(root.location.search||''));   // AW4
var TAG=12000, JE=12, MAX=48, WEIT=2, KAND=200, UMWEG=13, UMKREIS=6, BLOCK=4096;

// ══ Rechenteil (Bildkern, Node) ══
var TEILE=[['AT3ORTE','orte'],['AT3ORTSNAMEN','ortsnamen'],['AT3HERRSCHAFT','herrschaften'],['AT3HERRSCHER','herrscher'],['AT3LEUTE','stadtleute'],['AT3STADTFIGUR','stadtfigur'],['AT3REISEN','reisen'],
 ['AT3ARENAPARK','arenapark'],['AT3FREMDARENA','fremdarena'],['AT3FREMDARENAUI','fremdarena-ui'],['AT3SCHULE','schulen'],['AT3ARENASTUFE','arenastufe'],['AT3ARENAPROG','arenaprogramm'],['AT3HAUSREGEL','hausregel']];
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

// 24.12.2026: Die nächste Arena der Stufe 1 (dort beginnt jeder neue Spieler) hat nie eine Hausregel mit Netz, sondern stattdessen „Daggers Only“. Ganz ohne Regel fehlte die Leihwaffe: Neue haben noch keine eigene und gewännen
// nur 13 bis 16 % statt 53 bis 67 % mit dem Netz; mit dem Leihdolch sind es 57 bis 68 %. Alle anderen Arenen und Züge, die schon unterwegs sind, bleiben.
// Rechnet nur, wenn eine Arena der Stufe 1 überhaupt ein Netz verlangt, einmal je Startplatz. Notausschalter ?netz1=0
var NETZ1=!(root.location&&/[?&]netz1=0(&|$)/.test(root.location.search||''));
function ersteArena(w,d){var S=suche(w,d.x,d.y);if(S.erste==null){while(!S.nah[1]&&schritt(S)>=0);if(S.nah[1])sicher(S,S.nah[1].t);S.erste=S.nah[1]?S.nah[1].k:-1}return S.erste}
function regelVon(w,d,k){if(!d.regeln)return 0;var H=M.HAUSREGEL,r=H.von(w,k),R=r&&H.REGELN[r];return R&&NETZ1&&(R.leih||[]).indexOf('net')>=0&&M.ARENASTUFE.von(w,k)===1&&ersteArena(w,d)===k?H.NR.daggers:r}      // AP8b
function rangVon(d,w,a){var r=d.rangR?regelVon(w,d,a.k):0;return(r?d.rangR[r+'.'+a.stufe]:d.rang&&d.rang[a.stufe])|0}
function liste(w,d){var S=suche(w,d.x,d.y),n=Math.max(1,Math.min(MAX,d.n|0||JE)),f=d.filter||'near',st=d.stufe|0,t0=Math.floor(d.tag||0),R=[],i=0,x;
 var passt=st?function(a){return a.stufe===st}:f==='easy'?function(a){return a.stufe?a.stufe<=2:klasse(w,a.k)<=2}:function(){return true};
 var sammel=!st&&(f==='rich'||f==='soon'||f==='fit'),mehr=false;
 for(;;){while(i>=S.L.length&&schritt(S)>=0);if(i>=S.L.length)break;x=S.L[i++];
  if(sammel){if(R.length>=KAND||(x.t>2*WEIT*TAG&&R.length>n))break;if(x.t<=WEIT*TAG||R.length<=n)R.push(x);continue}
  if(passt(x)){R.push(x);if(R.length===n+1){var g=R.map(function(a){return a.t}).sort(function(a,b){return a-b})[n-1];sicher(S,g)}if(R.length>n&&i>=S.L.length){mehr=true;break}}else if(R.length>n&&i>=S.L.length){mehr=true;break}}
 if(sammel){var W=new Map();R.forEach(function(a){W.set(a.k,f==='fit'?rangVon(d,w,a):f==='rich'?-gold(w,a.k,a.stufe,d.stufen):M.ARENAPARK.naechster(w,a.k,t0+Math.ceil(a.t/TAG)))});R.sort(function(a,b){return W.get(a.k)-W.get(b.k)||a.t-b.t||a.k-b.k})}
 else R.sort(function(a,b){return a.t-b.t||a.k-b.k});
 mehr=(mehr||R.length>n)&&n<MAX;
 function voll(){var t=0;for(var s=1;s<=5;s++){if(!S.nah[s])return 0;t=Math.max(t,S.nah[s].t)}return t}
 if(!M.ARENASTUFE.AUS){while(!voll()&&schritt(S)>=0);sicher(S,voll()||Infinity)}
 var zeile=function(a){var v=M.ARENAPARK.von(w,a.k);return{k:a.k,name:v.name,klasse:v.klasse,stil:v.stil,stufe:a.stufe,tage:tage(a.t),gold:gold(w,a.k,a.stufe,d.stufen),in:M.ARENAPARK.naechster(w,a.k,t0)-t0,regel:regelVon(w,d,a.k)}};
 return{L:R.slice(0,n).map(zeile),mehr:mehr,n:n,stufen:M.ARENASTUFE.AUS?[]:[1,2,3,4,5].map(function(s){var a=S.nah[s];return a?{stufe:s,k:a.k,tage:tage(a.t)}:{stufe:s,k:-1}}),besucht:S.besucht}}

// ── Besitzer als Text mit Ziel für die Rangordnung: 'r<Einheit>.<Ort>' Herrschaft, 'p<Ort>.<Person>' Person der Stadt ──
function ziel(b,k){var p=b.person;return p&&p.k<0?'r'+(-p.k-1)+'.'+k:'p'+k+'.'+(p?p.nr|0:0)}
function totVon(tot){return function(k,s){var L=tot&&tot[k];return L?L.filter(function(v){return Math.floor(v/BLOCK)===s}).map(function(v){return v%BLOCK}):[]}}
function schulInfo(w,s){return{k:s.k,s:s.s,name:s.name,ort:s.ort,art:s.art}}
function karte(w,d,t){var k=d.k|0,v=M.ARENAPARK.von(w,k);if(!v)return null;var S=suche(w,d.x,d.y),t0=Math.floor(d.tag||0),G=w.G,z=w.A.orte[k]&0xffffff,st=M.ARENASTUFE.von(w,k),l=null,tot=totVon(d.tot);
 while(!S.fe[k]&&schritt(S)>=0);var da=!!S.fe[k],ab=da?Math.ceil(S.t[k]/TAG):0,nt=M.ARENAPARK.naechster(w,k,t0),P=M.ARENAPROG.tag(w,k,nt,tot),H=M.ARENAPROG.AUS?null:M.ARENAPROG.tag(w,k,t0,tot).haus;
 if(w.lage)try{l=w.lage(k)}catch(x){l=null}
 var hr=regelVon(w,d,k);
 return{k:k,name:v.name,klasse:v.klasse,gr:v.gr,stufe:st,regel:hr,grund:hr?M.HAUSREGEL.grund(w,k,hr):'',stil:v.stil,eigenart:v.eigenart,ort:M.SCHULE.ortName(w,k),gold:gold(w,k,st,d.stufen),tage:da?tage(S.t[k]):null,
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
// AP10: wie viele Arenen vom Punkt x, y aus zu Fuß in einer Tagesreise liegen (gerundet wie in der Liste) und welche Stufen darunter sind (Startplatz-Wahl). Braucht keine Texte.
function umkreis(w,d){var S=suche(w,d.x,d.y),n=0,st=[];sicher(S,TAG*1.05);S.L.forEach(function(a){if(tage(a.t)>1)return;n++;if(a.stufe&&st.indexOf(a.stufe)<0)st.push(a.stufe)});return{n:n,stufen:st.sort()}}
function antwort(w,d){if(AUS)return Promise.resolve(null);if(d.was==='zahl')return new Promise(function(ok){bausteine();ok(umkreis(w,d))});return bereit(w).then(function(t){return d.was==='liste'?liste(w,d):d.was==='karte'?karte(w,d,t):d.was==='kader'?kaderVon(w,d):d.was==='platz'?platz(w,d):null})}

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
function fenster(){if(UI.el)return UI.el;if(VIER)return fenster4();stil();var D=root.document,s=D.createElement('section');s.className='papier';s.id='arenen';s.hidden=true;
 s.innerHTML='<div class="kopf"><h2 id="akTitel"></h2><span><button type="button" class="knopf klein" data-ak="zurueck" id="akZurueck"></button> <button type="button" class="knopf klein" data-ak="zu" id="akZu"></button></span></div><div id="akInhalt"></div>';
 var n=UI.o.nach;n.parentNode.insertBefore(s,n.nextSibling);
 s.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-ak]');if(b&&!b.disabled)klick(b.dataset.ak,b.dataset.v)});return UI.el=s}
function auf(o){UI.o=o;if(VIER)woher4();return laden(o.json).then(function(){var s=fenster();s.hidden=false;if(!VIER)root.document.getElementById('akZu').textContent=tx('ak.zu')})}
// Weg ins Fenster: liste(o) oder oeffnen(o, k); ergibt true, wenn die Ansicht steht (false: hier keine Arena)
function listeAuf(o){return auf(o).then(function(){UI.W=[liste0()];return zeigen(true)})}
function liste0(){return{art:'liste',filter:VIER?'':'near',stufe:0,n:JE}}
function oeffnen(o,k){return auf(o).then(function(){UI.W=[{art:'karte',k:k|0}];return zeigen(true)})}
function geh(x){UI.W.push(x);zeigen(true)}
function zu(){UI.W=[];UI.nr++;UI.karte=null;faZu();if(VIER)frei4();if(UI.el)UI.el.hidden=true;if(root.AT3SPIEL)root.AT3SPIEL.arenen=null}
function faZu(){var f=root.document.getElementById('akFa');if(f&&root.AT3FREMDARENAUI)root.AT3FREMDARENAUI.zu(f)}
function klick(a,v){var o=UI.o,x=UI.W[UI.W.length-1];if(a==='zu')return zu();if(!x)return;
 if(VIER&&klick4(a,v,x))return;
 if(a==='zurueck'){if(UI.W.length>1)UI.W.pop();else UI.W=[liste0()];return zeigen(true)}
 if(a==='filter'){x.filter=v;x.stufe=0;x.n=JE;return zeigen()}if(a==='stufe'){x.stufe=x.stufe===+v?0:+v;x.n=JE;return zeigen()}if(a==='mehr'){x.n+=JE;return zeigen()}
 if(a==='arena')return geh({art:'karte',k:+v});if(a==='karte'&&UI.karte)return o.zeige(UI.karte);
 if(a==='wahl')return gegnerWahl();
 if(a==='ziel'){var p=v.slice(1).split('.').map(Number),c=v.charAt(0);
  if(c==='s')return x.art==='kader'&&x.hk===p[0]&&x.s===p[1]?null:geh({art:'kader',k:x.k,hk:p[0],s:p[1]});
  if(c==='o')return o.stadt(p[0],null);if(c==='p')return o.stadt(p[0],{person:{nr:p[1]}});if(c==='r')return o.stadt(p[1],{reich:p[0]})}}
function gegnerWahl(){var K=UI.karte,o=UI.o,U=root.AT3FREMDARENAUI,f=root.document.getElementById('akFa');if(!K||!U||!f)return;
 U.zeigen(f,{k:K.k,ort:K.ort,gr:K.gr,punkt:K.punkt,heim:null,glad:o.glad,befehl:o.befehl,esc:o.esc,halt:VIER?UI.W[UI.W.length-1].halt||(UI.W[UI.W.length-1].halt={}):null})}   // halt: gewählter Gegner, bleibt beim Blick in den Kader erhalten (AW4)
function spiel(x,d){if(root.AT3SPIEL)root.AT3SPIEL.arenen={ansicht:x.art,k:x.k==null?-1:x.k,daten:d}}
function frage(x){var h=UI.o.heim()||{x:0,y:0},G=UI.o.glad()||{},d={was:x.art,x:h.x,y:h.y,tag:G.heute|0,tot:G.fa&&G.fa.tot||null,stufen:STUFENKAMPF?1:0};for(var n in x)if(n!=='art')d[n]=x[n];return UI.o.frage(d)}
function zeigen(hin){if(VIER)return zeigen4(hin);var x=UI.W[UI.W.length-1],nr=++UI.nr,D=root.document,I=D.getElementById('akInhalt'),z=D.getElementById('akZurueck');faZu();UI.karte=null;
 z.textContent=tx(UI.W.length>1?'ak.zurueck':'ak.liste');z.hidden=x.art==='liste'&&UI.W.length<2;
 if(hin){D.getElementById('akTitel').textContent=tx('ak.titel');I.innerHTML='<p class="leise">'+e(tx('ak.laedt'))+'</p>';UI.el.scrollIntoView({block:'start'})}
 return Promise.all([frage(x),x.art==='karte'&&UI.o.faAn?UI.o.fa().catch(function(y){console.warn('Away fixture:',y)}):null]).then(function(r){if(nr!==UI.nr)return true;var d=r[0];
  if(!d){I.innerHTML='<p>'+e(tx('ak.keine'))+'</p>';spiel(x,null);return false}
  D.getElementById('akTitel').textContent=x.art==='liste'?tx('ak.titel'):x.art==='karte'?d.name:d.schule.name;
  if(x.art==='karte')UI.karte=d;I.innerHTML=x.art==='liste'?listeHtml(x,d):x.art==='karte'?karteHtml(d):kaderHtml(d);if(hin)UI.el.scrollIntoView({block:'start'});spiel(x,d);if(x.art==='karte'){neu();if(hin&&UI.o.sprich)UI.o.sprich(d.name)}return true},
  function(y){if(nr===UI.nr)I.innerHTML='<p>'+e(tx('ak.fehler',{e:(typeof AT3KLAR==='function'?AT3KLAR(String(y&&y.message||y)):String(y&&y.message||y))}))+'</p>';console.warn('Arenas:',y);return true})}
// AP8b
function HRG(){var H=root.AT3HAUSREGEL;return H&&H.zeigt&&H.zeigt()?H:null}
function brett(d){var H=HRG();if(!H||!d.regel)return'';H.stil();return H.brett(basis,V4,d.regel)}
function regelZeile(a){var H=HRG(),x=H&&a.regel?H.text(a.regel):null;return x?'<small class="ak-regel">'+H.zeichen(basis,V4,a.regel)+e(x.name)+'</small>':''}
function grundSatz(d){var H=HRG();return H&&d.regel&&d.grund?'<p class="ak-spruch">'+e(H.tx('hr.grund.'+d.grund))+'</p>':''}
function stufeText(s){return s?tx('as.name.'+s):''}
function listeHtml(x,d){var h='<p class="leise">'+e(tx('ak.unter'))+'</p>';
 if(d.stufen.length){h+='<h3>'+e(tx('ak.stufen'))+'</h3><div class="ak-stufen">';d.stufen.forEach(function(s){h+=knopf('stufe',s.stufe,e(tx('ak.stufe',{n:s.stufe,name:stufeText(s.stufe)}))+'<small>'+e(s.k<0?tx('ak.stufe.fehlt'):tageText(s.tage))+'</small>','knopf klein',' aria-pressed="'+(x.stufe===s.stufe)+'"'+(s.k<0?' disabled':''))});h+='</div>'}
 h+='<div class="ak-filter">';['near','easy','rich','soon'].forEach(function(f){h+=knopf('filter',f,e(tx('ak.f.'+f)),'knopf klein',' aria-pressed="'+(!x.stufe&&x.filter===f)+'"')});h+='</div>';
 if(!d.L.length)h+='<p>'+e(tx('ak.leer'))+'</p>';
 d.L.forEach(function(a){var kl=tx('ap.klasse.'+a.klasse),z=a.stufe?tx('ak.zeile',{klasse:kl,stufe:stufeText(a.stufe),tage:tageText(a.tage)}):kl+' · '+tageText(a.tage);
  h+=knopf('arena',a.k,e(a.name)+'<small>'+e(z)+'</small><small>'+e(tx('ak.zeile2',{gold:a.gold,wann:wann(a.in)}))+'</small>'+regelZeile(a),'knopf ak-reihe')});
 return h+(d.mehr?'<p>'+knopf('mehr','',e(tx('ak.mehr')),'knopf klein')+'</p>':'')}
function schulZeile(s,ort,fort){return'<li>'+link('s'+s.k+'.'+s.s,ort?tx('ak.in',{schule:s.name,ort:s.ort}):s.name)+(fort?' <span class="leise">('+e(tx('ak.fort'))+')</span>':'')+'</li>'}
function karteHtml(d){var G=UI.o.glad(),r=G&&G.fa&&G.fa.ruf&&G.fa.ruf[d.k],kl=tx('ap.klasse.'+d.klasse),S=d.spiele,h;
 h='<p>'+e(d.tage==null?tx('ak.kopf.ohne',{klasse:kl,ort:'\u0001'}):tx('ak.kopf',{klasse:kl,ort:'\u0001',tage:tageText(d.tage)})).replace('\u0001',function(){return link('o'+d.k,d.ort)})+'</p>';
 if(d.stufe)h+='<p><b>'+e(tx('ak.stufe.kopf',{n:d.stufe,name:stufeText(d.stufe)}))+'</b><br><span class="leise">'+e(tx('as.satz.'+d.stufe))+'</span></p>';
 h+=brett(d);h+='<p>'+e(tx('ak.besitzer'))+' '+link(d.besitzer.ziel,d.besitzer.text)+'</p>';if(d.eigenart)h+='<p class="ak-spruch">“'+e(tx('ap.eigen.'+d.eigenart))+'”</p>';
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
function neu(){if(VIER)neu4();var z=UI.karte&&root.document.getElementById('akZuege'),U=root.AT3FREMDARENAUI,G;if(!z||!U)return;G=UI.o.glad();var h=U.an(G)?U.zeilen(G,UI.karte.k).slice(1).map(function(s){return'<p class="leise">'+e(s)+'</p>'}).join(''):'';if(z.innerHTML!==h)z.innerHTML=h}

// ══ AW4: Liste und Arenakarte nach der Skizze ══
var D4=root.document,SRC4=D4&&D4.currentScript&&D4.currentScript.src||'',basis=SRC4.replace(/[^/?#]*([?#].*)?$/,''),V4=(SRC4.match(/[?&]v=([^&#]+)/)||[])[1]||'',LAD={},SORTEN=['fit','near','easy','rich','soon'];
var GB=248,GH=208,HAPPEN=5;   // Gesicht in Bildpunkten, Rechenzeit am Stück in ms
UI.sel=[];UI.leute=null;UI.dat={};UI.G={};UI.B={};UI.will=[];UI.sig=null;
function modul4(f,g){if(root[g])return Promise.resolve(root[g]);return LAD[f]||(LAD[f]=new Promise(function(ja,nein){var s=D4.createElement('script');s.src=basis+f+'?v='+V4;s.onload=function(){ja(root[g])};s.onerror=function(){delete LAD[f];nein(new Error(f))};D4.head.appendChild(s)}))}
function kw(k,w){var s=UI.K&&UI.K[k];if(s==null)return k;for(var n in w||{})s=s.split('{'+n+'}').join(w[n]);return s}
function zahl(n){return Number(n).toLocaleString('en-US')}
function kurz(n){return root.AT3KAMPFWAHL?root.AT3KAMPFWAHL.kurz(n):String(n||'?')}
function zeichen(n,alt){return'<img src="'+basis+'kampfwahl/'+n+'.png?v='+V4+'" alt="'+e(alt||'')+'" draggable="false">'}
function goldHtml(n){return'<span class="ak-gold">'+zeichen('muenze',kw('gold'))+zahl(n)+'</span>'}
function pfeil(){return'<svg width="20" height="20" viewBox="0 0 10 10" aria-hidden="true" shape-rendering="crispEdges"><path d="M5 1h2v2H5v1h4v2H5v1h2v2H5V8H4V7H3V6H2V4h1V3h1V2h1z" fill="#2a1710"/></svg>'}

// ── Leute und Chancen: eigene Gladiatoren wie in „Kampf wählen“ geordnet, vorausgewählt der stärkste freie, gesunde ──
function teile4(){return UI.TE||(UI.TE=Promise.all([modul4('kampfchance.js','AT3CHANCE'),modul4('gesicht.js','AT3GESICHT'),modul4('kampfwahl.js','AT3KAMPFWAHL'),modul4('at3-64.js','AT3_64'),
  modul4('stadtfigur.js','AT3STADTFIGUR').then(function(){return modul4('herrscher.js','AT3HERRSCHER')}),UI.o.json('sprache/kampfwahl-en.json').then(function(d){UI.K=d.texte})]).then(null,function(x){UI.TE=null;throw x}))}
function leute4(){return teile4().then(function(){return UI.o.faAn?UI.o.fa().then(function(){modul4('kampfanschluss.js','AT3Kampf').then(holen4,function(){});return leuteHolen()}):null}).catch(function(x){console.warn('Arenas:',x)})}
function leuteHolen(){var U=root.AT3FREMDARENAUI,G=UI.o.glad(),W=root.AT3KAMPFWAHL,C=root.AT3CHANCE,KE=root.AT3SPIEL&&root.AT3SPIEL.kern&&root.AT3SPIEL.kern(),L,sig;if(!U||!U.an(G)||!KE)return Promise.resolve(false);
 L=U.kader(G).map(function(k){var p=G.per[k.id]||{};return{id:k.id,name:k.name||'?',grund:W.grundVon(k.grund),hp:k.hp,u:p.u||0,gv:p.gv|0}});sig=JSON.stringify(L);if(sig===UI.sig)return Promise.resolve(false);UI.sig=sig;
 return Promise.all(L.map(function(m){var a=UI.dat[m.id],st=m.hp+'.'+m.gv+'.'+m.u;if(a&&a.st===st)return a.g;return KE.glaDaten({person:m.id}).then(function(d){var g=d&&d.g||null;UI.dat[m.id]={st:st,g:g};return g},function(){return null})})).then(function(R){if(UI.sig!==sig)return false;
  L.forEach(function(m,i){m.g=R[i];m.st=m.g&&!C.schaetze([{g:m.g,id:m.id,u:m.u}],3).unbekannt?C.staerke(m.g):null;m.key=m.g?'m'+root.AT3GESICHT.stempel(m.g,null):'m'+m.id});UI.leute=W.ordne(L);waehle(UI.sel);return true})}
function frei(m){return !m.grund&&!!m.g}
// nur freie Leute, höchstens drei; ist keiner mehr dabei, rückt der stärkste freie nach
function waehle(ids){var L=UI.leute||[];UI.sel=ids.filter(function(id){return L.some(function(m){return m.id===id&&frei(m)})}).slice(0,3);if(!UI.sel.length){var m=L.filter(frei)[0];if(m)UI.sel=[m.id]}return UI.sel}
function gewaehlt(){return UI.sel.map(function(id){return(UI.leute||[]).filter(function(m){return m.id===id})[0]}).filter(Boolean)}
function chance(stufe,regel){var M=gewaehlt();return M.length&&stufe?root.AT3CHANCE.schaetze(M.map(function(m){return{g:m.g,id:m.id,u:m.u}}),stufe,regel||0):null}
// Reihenfolge der Stufen für „Fits your men“: wenigste Totenköpfe zuerst; wer sicher gewinnt, zuerst dorthin, wo es mehr Gold gibt, sonst zuerst zur leichteren. Unbekannte und niemand: leichteste zuerst (verrät nichts)
function rang4(C){var R=[0];[1,2,3,4,5].map(function(s){var c=C[s];return{s:s,k:c&&!c.unbekannt?c.skulls:9}}).sort(function(a,b){return a.k-b.k||(a.k===1?b.s-a.s:a.s-b.s)}).forEach(function(a,i){R[a.s]=i+1});return R}
function chancen(){var C=[null];for(var s=1;s<=5;s++)C[s]=chance(s);return C}
// AP8b: dieselbe Ordnung wie rang4 über alle Paare aus Regel und Stufe: rang[Stufe] ohne Regel, rangR['Regel.Stufe'] mit; gleiche Totenköpfe und Stufe = gleicher Rang (dann zählt die Nähe)
function regelRang(C){var H=HRG(),r,s,c,L=[],R={},W=[0];if(!H)return null;UI.CR={};for(r=0;r<H.REGELN.length;r++)for(s=1;s<=5;s++){if(r&&!H.erlaubt(r,s))continue;c=r?chance(s,r):C[s];if(r)UI.CR[r+'.'+s]=c;L.push({r:r,s:s,k:c&&!c.unbekannt?c.skulls:9})}
 L.sort(function(a,b){return a.k-b.k||(a.k===1?b.s-a.s:a.s-b.s)});var n=0;L.forEach(function(a,i){var v=L[i-1];if(!v||v.k!==a.k||v.s!==a.s)n++;if(a.r)R[a.r+'.'+a.s]=n;else W[a.s]=n});return{rang:W,rangR:R}}
function chanceVon(a){return a.regel&&UI.CR?UI.CR[a.regel+'.'+a.stufe]:UI.C[a.stufe]}
function totenHtml(c){var h='<span class="ak-toten" role="img" aria-label="'+e(!c?'':c.unbekannt?root.AT3CHANCE.WORT_UNBEKANNT:c.wort+'. '+kw('gefahr',{n:c.skulls}))+'">';for(var i=1;i<=5;i++)h+=c&&c.unbekannt?'<b>?</b>':zeichen(c&&i<=c.skulls?'schaedel':'schaedel-leer');return h+'</span>'}

// ── Bilder: Leinwände mit data-g (Gesicht) und data-a (Arena „Klasse-Bauart“ oder „gross:…“) füllen sich selbst, eines nach dem anderen, erst Platzhalter ──
var BODEN={stein:['#8aab4a','#7b9b3d','#9cbd58'],lehm:['#c4a56c','#b7975f','#cfb27c'],holz:['#66863e','#5b7a36','#729249']};
function gesicht(key,g,name){if(g)UI.G[key]=g;return'<canvas class="ak-g" width="'+GB+'" height="'+GH+'" data-g="'+e(key)+'" role="img" aria-label="'+e(name||'')+'"></canvas>'}
function arenaCv(a,gross){return'<canvas class="ak-a" width="'+(gross?780:192)+'" height="'+(gross?640:160)+'" data-a="'+(gross?'gross:':'')+a.klasse+'-'+a.stil+'" aria-hidden="true"></canvas>'}
function boden(c,stil){var g=c.getContext('2d'),F=BODEN[stil]||BODEN.stein,x=1234567,i,n=c.width*c.height/36;g.fillStyle=F[0];g.fillRect(0,0,c.width,c.height);for(i=0;i<n;i++){x=Math.imul(x^x>>>15,0x2c1b3c6d)+i>>>0;g.fillStyle=F[1+(x>>>30&1)];g.fillRect((x%(c.width>>1))*2,((x>>>9)%(c.height>>1))*2,2+(x>>>28&2),2)}}
function lege(c){var g=c.getContext('2d'),k=c.dataset.g,b=UI.B[k||c.dataset.a];if(b){g.drawImage(b,0,0);c.dataset.da='1';return}if(c.dataset.vor)return;c.dataset.vor='1';
 if(k){g.fillStyle='#1c1712';g.fillRect(0,0,GB,GH);if(root.AT3GESICHT&&root.AT3GESICHT.riss)g.drawImage(root.AT3GESICHT.riss(),36,6,176,220)}else boden(c,c.dataset.a.split('-').pop())}
function bilder4(){if(!UI.el)return;var W=[],A=[];[].forEach.call(UI.el.querySelectorAll('canvas[data-g]:not([data-da]),canvas[data-a]:not([data-da])'),function(c){lege(c);if(c.dataset.da)return;var k=c.dataset.g;if(k){if(UI.G[k]&&W.indexOf(k)<0)W.push(k)}else if(A.indexOf(c.dataset.a)<0)A.push(c.dataset.a)});UI.will=W;UI.willA=A;holen4();arena4()}
function fertig4(key,c){if(!UI.W.length){c.width=c.height=0;return}UI.B[key]=c;[].forEach.call(UI.el.querySelectorAll('canvas:not([data-da])'),function(z){if((z.dataset.g||z.dataset.a)===key)lege(z)})}
function holen4(){var KA=root.AT3Kampf,X=root.AT3GESICHT,k,t0,kn;if(UI.malt||!UI.will.length||!UI.W.length||!KA||!KA.nahbild||!X||X.AUS)return;UI.malt=true;
 if(KA.dringend&&KA.dringend()){root.setTimeout(function(){UI.malt=false;holen4()},80);return}      // Kämpfe und Heilung zuerst
 k=UI.will.shift();t0=root.performance.now();kn=X.knapp(UI.G[k]);
 KA.nahbild({id:'aw4',g:kn,gs4:1,t:0,yaw:0,eng:1,ku:kn.ku,mood:'calm'},'',V4).then(function(r){if(!r||!r.bild)return;var c=D4.createElement('canvas');c.width=GB;c.height=GH;c.getContext('2d').drawImage(r.bild,36,0,GB,GH,0,0,GB,GH);r.bild.close();fertig4(k,c)},function(x){console.warn('AW4 face:',x)})
  .then(function(){root.setTimeout(function(){UI.malt=false;holen4()},Math.max(16,root.performance.now()-t0))})}
// Kartei-Bild in der Größe rechnen, in der es gezeigt wird (Mittel der getroffenen Punkte), zeilenweise in Häppchen
function arena4(){if(UI.maltA||!(UI.willA||[]).length||!UI.W.length||!root.AT3_64)return;UI.maltA=true;var key=UI.willA.shift(),n=key.replace('gross:',''),gross=n!==key;
 function aus(){UI.maltA=false;root.setTimeout(arena4,20)}
 UI.o.json('kartei/obj/arenapark-welt-'+n+'.json').then(function(j){return new Promise(function(ja){var b=j.bild,c=D4.createElement('canvas');c.width=gross?780:192;c.height=gross?640:160;boden(c,n.split('-').pop());
  var F=root.AT3_64,P=F.PALETTEN.A.farben,Z=F.ZEICHEN,T=new Int32Array(128).fill(-1),i,w=Math.round(gross?(b.w<480?2*b.w:940):212),k=b.w/w,h=Math.round(b.h/k),x0=(c.width-w)>>1,y0=gross?Math.round(330-h/2):(c.height-h)>>1,y=Math.max(0,-y0),g=c.getContext('2d'),q=Math.max(1,Math.min(3,Math.round(k)));
  for(i=0;i<Z.length&&i<P.length;i++)T[Z.charCodeAt(i)]=parseInt(P[i].slice(1),16);
  (function weiter(){if(!UI.W.length)return ja();var t=root.performance.now(),y1=y,im=g.getImageData(0,y+y0,c.width,Math.min(32,c.height-y-y0)),d=im.data;
   for(;y-y1<im.height&&y<h&&(y===y1||root.performance.now()-t<HAPPEN);y++)for(var x=Math.max(0,-x0);x<w&&x+x0<c.width;x++){var R=0,G=0,B=0,m=0;
     for(var v=0;v<q;v++){var z=b.z[Math.min(b.h-1,((y+(v+.5)/q)*k)|0)];for(var u=0;u<q;u++){var f=T[z.charCodeAt(Math.min(b.w-1,((x+(u+.5)/q)*k)|0))];if(f>=0){R+=f>>16;G+=f>>8&255;B+=f&255;m++}}}
     if(m){var o=((y-y1)*c.width+x+x0)*4,r=q*q-m;d[o]=(R+d[o]*r)/(q*q);d[o+1]=(G+d[o+1]*r)/(q*q);d[o+2]=(B+d[o+2]*r)/(q*q)}}
   g.putImageData(im,0,y1+y0);if(y<h&&y+y0<c.height)root.setTimeout(weiter,8);else{fertig4(key,c);ja()}})()})}).catch(function(x){console.warn('AW4 picture:',x)}).then(aus)}

// ── Fenster: im Vollbild (vb2) füllt es den Schirm, solange es vorn ist; geht das Blatt zu, ist auch das Fenster zu ──
var WACHE=null;
function voll4(an){var H=D4.documentElement,da=H.classList.contains('akVoll');if(an&&!H.classList.contains('vb2'))return;if(an===da)return;H.classList.toggle('akVoll',an);
 if(an){if(!WACHE)WACHE=new root.MutationObserver(function(){if(H.classList.contains('akVoll')&&!H.classList.contains('vbBlatt'))zu()});WACHE.observe(H,{attributes:true,attributeFilter:['class']})}else if(WACHE)WACHE.disconnect()}
// Schließen: kam man aus der offenen Stadt im Blatt, liegt sie wieder da, sonst geht das Blatt mit zu (Rollen zur Welt vergisst dabei den Tipp, sonst ginge es gleich wieder auf, vollbild.js)
function woher4(){var H=D4.documentElement,l=D4.getElementById('leute');if(!H.classList.contains('akVoll'))UI.stadt=H.classList.contains('vbBlatt')&&!!l&&!l.hidden&&l.offsetParent!==null}
function frei4(){var war=D4.documentElement.classList.contains('akVoll'),KA=root.AT3Kampf,B=root.AT3VB,l=D4.getElementById('leute'),w=D4.getElementById('welt');voll4(false);
 if(war&&B&&B.blatt){if(B.ansicht!=='welt')B.blatt(false);else if(UI.stadt&&l&&B.blatt())l.scrollIntoView({block:'start'});else if(w)w.scrollIntoView({block:'start'})}UI.will=[];UI.willA=[];UI.sel=[];UI.sig=null;UI.dat={};UI.leute=null;UI.G={};
 for(var k in UI.B)UI.B[k].width=UI.B[k].height=0;UI.B={};if(UI.el){[].forEach.call(UI.el.querySelectorAll('canvas'),function(c){c.width=c.height=0});D4.getElementById('akInhalt').innerHTML=''}if(KA&&KA.nahbild)KA.nahbild({id:'aw4',weg:1},'',V4).catch(function(){})}
function fenster4(){if(!D4.getElementById('akStil')){var c=D4.createElement('style');c.id='akStil';c.textContent=CSS4;D4.head.appendChild(c)}var s=D4.createElement('section'),n=UI.o.nach;s.className='papier ak4';s.id='arenen';s.hidden=true;
 s.innerHTML='<div class="ak-leiste"><button type="button" class="ak-zur" data-ak="zurueck" id="akZurueck">'+pfeil()+'</button><h2 id="akTitel"></h2></div><div id="akInhalt"></div>';n.parentNode.insertBefore(s,n.nextSibling);
 s.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-ak]');if(b&&!b.disabled)klick(b.dataset.ak,b.dataset.v)});return UI.el=s}
// Antippen, das es nur hier gibt (true = erledigt)
function klick4(a,v,x){if(a==='zurueck'){if(UI.W.length>1){UI.W.pop();zeigen(true)}else zu();return true}
 if(a==='klapp'){UI.klapp=!UI.klapp;liste4(x,UI.letzt);return true}if(a==='alle'){UI.W=[liste0()];zeigen(true);return true}
 if(a==='ludus'){zu();if(root.AT3VB&&root.AT3VB.zeige)root.AT3VB.zeige('ludus');return true}
 if(a==='filter'||a==='stufe')UI.klapp=false;if(a==='karte'||(a==='ziel'&&v.charAt(0)!=='s'))voll4(false);return false}
function zeigen4(hin){var x=UI.W[UI.W.length-1],nr=++UI.nr,I=D4.getElementById('akInhalt'),T=D4.getElementById('akTitel'),el=UI.el;faZu();UI.karte=null;D4.getElementById('akZurueck').setAttribute('aria-label',tx('ak.zurueck'));
 if(hin){UI.klapp=false;el.dataset.art=x.art;T.textContent=tx('ak.titel');I.innerHTML='<p class="ak-warte">'+e(tx('ak.laedt'))+'</p>';el.scrollIntoView({block:'start'});voll4(true)}
 return leute4().then(function(){if(nr!==UI.nr)return null;if(x.art==='liste'&&!x.filter)x.filter=UI.leute?'fit':'near';UI.C=UI.leute?chancen():null;var y=x;UI.CR=null;var rr=UI.C?regelRang(UI.C):null;if(x.filter==='fit')y=Object.assign(rr||{rang:rang4(UI.C||[])},x);return frage(y)}).then(function(d){if(nr!==UI.nr)return true;
  if(!d){if(x.art==='karte')voll4(false);I.innerHTML='<p class="ak-warte">'+e(tx('ak.keine'))+'</p>';spiel(x,null);return false}UI.letzt=d;
  if(x.art==='liste')liste4(x,d);else if(x.art==='karte'){UI.karte=d;T.textContent=d.name;I.innerHTML=karte4(d);duell([],d.gold,d.stufe,'',d.regel)}else{T.textContent=d.schule.name;I.innerHTML=kader4(d,x)}
  spiel(x,d);if(x.art==='karte'){neu();if(D4.getElementById('akFa'))gegnerWahl();hauswaffe4(d);if(hin&&UI.o.sprich)UI.o.sprich(d.name)}bilder4();if(hin)el.scrollIntoView({block:'start'});return true},
  function(y){if(nr===UI.nr)I.innerHTML='<p class="ak-warte">'+e(tx('ak.fehler',{e:(typeof AT3KLAR==='function'?AT3KLAR(String(y&&y.message||y)):String(y&&y.message||y))}))+'</p>';console.warn('Arenas:',y);return true})}
// ── Liste: oben eine Zeile (zurück, Filter, für wen die Totenköpfe gelten), darunter gleich die Arenen ──
function liste4(x,d){var T=D4.getElementById('akTitel'),I=D4.getElementById('akInhalt'),M=gewaehlt(),n=Math.max(1,M.length),h='',st=x.stufe;
 T.innerHTML='<button type="button" class="ak-klapp" data-ak="klapp" id="akKlapp" aria-expanded="'+!!UI.klapp+'" aria-controls="akFilter"><small>'+e(tx('ak.titel'))+'</small>'+e(st?stufeText(st):tx('ak.f.'+x.filter))+'<i aria-hidden="true"></i></button>'+
  (M.length?'<span class="ak-fuer n'+n+'">'+M.map(function(m){return gesicht(m.key,m.g,tx('ak.fuer',{name:m.name}))}).join('')+'</span>':'');
 if(UI.klapp){h+='<div id="akFilter" class="ak-filter">';SORTEN.forEach(function(f){if(f==='fit'&&!UI.leute)return;h+=knopf('filter',f,e(tx('ak.f.'+f)),'ak-wahl',' aria-pressed="'+(!st&&x.filter===f)+'"')});
  d.stufen.forEach(function(s){h+=knopf('stufe',s.stufe,e(stufeText(s.stufe))+(UI.C?totenHtml(UI.C[s.stufe]):'')+'<small>'+e(s.k<0?tx('ak.stufe.fehlt'):tageText(s.tage))+'</small>','ak-wahl',' aria-pressed="'+(st===s.stufe)+'"'+(s.k<0?' disabled':''))});h+='</div>'}
 if(!d.L.length)h+='<p class="ak-warte">'+e(tx('ak.leer'))+'</p>';h+='<div class="ak-liste">';
 d.L.forEach(function(a){h+=knopf('arena',a.k,arenaCv(a)+'<span class="ak-mitte"><b>'+e(a.name)+'</b>'+(UI.C?totenHtml(chanceVon(a)):'')+regelZeile(a)+'<small>'+e((a.stufe?stufeText(a.stufe)+' · ':'')+tageText(a.tage))+(x.filter==='soon'&&!st?' · '+e(tx('ak.spiele',{wann:wann(a.in)}).toLowerCase()):'')+'</small></span>'+goldHtml(a.gold*n),'ak-zeile')});
 I.innerHTML=h+'</div>'+(d.mehr?knopf('mehr','',e(tx('ak.mehr')),'ak-wahl ak-mehr'):'');bilder4()}
// ── Karte: Bild mit Duell, Streifen, Auswahl (fremdarena-ui.js), darunter was man über die Arena wissen will ──
function karte4(d){var G=UI.o.glad(),r=G&&G.fa&&G.fa.ruf&&G.fa.ruf[d.k],kl=tx('ap.klasse.'+d.klasse),U=root.AT3FREMDARENAUI,an=!!UI.o.faAn&&!!U&&U.an(G),h;
 h='<div class="ak-oben'+(brett(d)?' mitregel':'')+'">'+arenaCv(d,true)+'<div id="akDuell" class="ak-duell n1"></div></div>'+brett(d)+'<div id="akStreif" class="ak-streif" aria-live="polite"></div>'+(an?'<div id="akFa" class="fa" hidden></div>':'<p class="ak-warte" id="akGrund">'+e(tx('ak.geschlossen'))+'</p>');
 h+=ehre4(d)+'<div class="ak-blatt"><p>'+(d.stufe?'<b>'+e(tx('ak.stufe.kopf',{n:d.stufe,name:stufeText(d.stufe)}))+'</b><br>':'')+e(d.tage==null?tx('ak.kopf.ohne',{klasse:kl,ort:'\u0001'}):tx('ak.kopf',{klasse:kl,ort:'\u0001',tage:tageText(d.tage)})).replace('\u0001',function(){return link('o'+d.k,d.ort)})+'</p>'+
  '<p>'+e(tx('ak.besitzer'))+' '+link(d.besitzer.ziel,d.besitzer.text)+'</p>'+(d.eigenart?'<p class="ak-spruch">“'+e(tx('ap.eigen.'+d.eigenart))+'”</p>':'')+'<p id="akWaffe" hidden></p>'+grundSatz(d)+(r&&(r[0]|0)+(r[1]|0)>0?'<p>'+e(tx('ak.ruf',{s:r[0]|0,n:r[1]|0}))+'</p>':'')+
  '<div id="akZuege"></div></div><div class="ak-unten">'+knopf('karte','',e(tx('ak.aufkarte')),'ak-wahl')+knopf('alle','',e(tx('ak.liste')),'ak-wahl')+'</div>';return h}
// WS7: die Waffe mit dem höchsten Rang bei den sechs Lebenden jeder Hausschule. Verbietet die Hausregel eigene Waffen, hängt sie an diesem Tag an der Wand
function hauswaffe4(d){var U=root.AT3FREMDARENAUI,F=root.AT3FREMDARENA,G=UI.o.glad(),nr=UI.nr;if(!(d.stufe>=4)||!d.schulen.length||!G||!G.fa||!U||!F||/[?&]ws7?=0(?![0-9])/.test(root.location.search||''))return;
 modul4('waffe-des-tages.js','AT3WDT').then(function(W){return W.bereit.then(function(){var B=null,r0=0;d.schulen.forEach(function(s){F.gegnerNr(1,s.k,F.totVon((G.fa.tot||{})[s.k],s.s)||[],6).forEach(function(n){var f=U.figur(s,d.stufe,n,G.wseed>>>0),w=W.schulwaffe(f.g,'f:0'),r=w?root.AT3GESCHICHTE.rang(w):0;if(r>r0){r0=r;B={w:w,t:f.name}}})});
  var p=D4.getElementById('akWaffe'),R=HRG()&&HRG().REGELN[d.regel];if(!B||!p||nr!==UI.nr)return;
  p.textContent=tx(R&&R.leer.indexOf('weapon')>=0?'ak.hauswaffe.wand':'ak.hauswaffe',{w:B.w.story.name,art:tx('ak.waffe.'+B.w.def),n:B.w.story.kills,t:B.t});p.hidden=false})}).catch(function(x){console.warn('Arenas weapon:',x)})}
// TR5: eigene Sieger des großen Turniers in dieser Arena, neueste zuerst; wer nicht mehr lebt, hängt grau mit Totenkopf
function ehre4(d){var KE=root.AT3SPIEL&&root.AT3SPIEL.kern&&root.AT3SPIEL.kern(),M=KE&&KE.zustand&&KE.zustand.arenaturnier,G=UI.o.glad(),L=/[?&]tr5=0(&|$)/.test(root.location.search)?[]:(M&&M.tafel||[]).filter(function(x){return x.k===d.k}).reverse();if(!L.length)return'';
 return'<div class="ak-ehre" role="group" aria-label="Hall of Leftovers">'+L.map(function(x){var da=!!(G&&G.per&&G.per[x.pid]);return'<span class="ak-kopf'+(da?'':' tot')+'">'+gesicht('ehre'+x.nr,x.g,x.nm+' '+x.titel)+'<span>'+e(kurz(x.nm))+'</span><span>'+e(x.titel)+'</span>'+(da?'':zeichen('schaedel'))+'</span>'}).join('')+'</div>'}
function plakette(m){return'<span class="ak-kopf">'+gesicht(m.key,m.g,m.name)+'<span>'+e(kurz(m.name))+'</span></span>'}
// Duell und Streifen: R = Gegner [{key, g, name}], gold = ganzes Preisgeld, wort = kurzer Ausruf statt der Chance
function duell(R,gold,stufe,wort,regel){var E=D4.getElementById('akDuell'),S=D4.getElementById('akStreif'),M=gewaehlt(),leer=[{key:'leer',name:'?'}],c=chance(stufe,regel),h;if(!E||!S)return;
 h='<div class="ak-seite">'+(M.length?M:leer).map(plakette).join('')+'</div>'+zeichen('schwerter',kw('gegen'))+'<div class="ak-seite rot">'+(R.length?R:leer).map(plakette).join('')+'</div>';if(E._h!==h){E._h=h;E.className='ak-duell n'+Math.max(1,M.length);E.innerHTML=h}
 h='<div><div class="ak-wort">'+e(wort||(!c?kw('keiner.wort'):c.unbekannt?root.AT3CHANCE.WORT_UNBEKANNT:c.wort))+'</div>'+totenHtml(c)+'</div>'+goldHtml(gold);if(S._h!==h){S._h=h;S.innerHTML=h}}
function kader4(d,x){var s=d.schule,U=root.AT3FREMDARENAUI,G=UI.o.glad(),h='<div class="ak-blatt"><p>'+link('o'+s.k,s.ort)+(d.stufe?' · '+e(stufeText(d.stufe)):'')+'</p>';
 d.L.forEach(function(m){var f=U&&U.figur&&G?U.figur(s,d.stufe,m.nr,G.wseed>>>0):null;h+='<div class="ak-mann">'+(f?gesicht(f.key,f.g,m.name):'')+'<b>'+e(m.name)+'</b> <span class="leise">· '+e(tx('ak.kampf',{waffe:tx('ak.waffe.'+m.waffe)}))+'</span><p>'+marken(m.z[0])+'</p><p>'+marken(m.z[1])+'</p><p>'+
  e(m.b.s+m.b.n?tx('ak.bilanz',{s:m.b.s,n:m.b.n}):tx('ak.bilanz0'))+'</p><p class="ak-spruch leise">'+e(m.z[2])+'</p></div>'});return h+'</div>'}
// neue Gladiatorenmeldung: hat sich an den Leuten etwas geändert, Auswahl oder Totenköpfe der Liste nachziehen
function neu4(){var x=UI.W[UI.W.length-1],nr=UI.nr;if(!x||!UI.leute||UI.el.hidden)return;leuteHolen().then(function(ja){if(!ja||nr!==UI.nr)return;if(x.art==='liste')zeigen4(false);else if(x.art==='karte'&&root.AT3FREMDARENAUI)root.AT3FREMDARENAUI.neu()}).catch(function(y){console.warn('Arenas:',y)})}
var CSS4="#arenen.ak4 .ak-regel{display:flex!important;align-items:center;gap:6px;color:#f2c14e!important}#arenen .ak-regel img{width:20px;height:20px;image-rendering:pixelated}#arenen.ak4 .ak-oben.mitregel{height:clamp(230px,calc(40vh - 62px),318px)}"+
 "html.vb2.vbBlatt.akVoll[data-vbsicht=welt] main{z-index:47;inset:0;width:auto;height:100%;max-height:none;border:0;background:#170c07;scroll-padding-top:0}html.akVoll[data-vbsicht=welt] main>:not(#arenen):not(#welt),html.akVoll[data-vbsicht=welt] #welt>:not(#weltCv){display:none!important}html.vb2.vbBlatt.akVoll[data-vbsicht=welt] main>#welt{padding:0!important}html.vb2.vbBlatt.akVoll[data-vbsicht=welt] main>#arenen{min-height:100%}"+
 "#arenen.ak4{position:relative;box-sizing:border-box;width:100%;max-width:560px;margin:0 auto!important;padding:0!important;border:0!important;box-shadow:none!important;background:#2a1710!important;color:#fbeecb;font-size:22px;line-height:1.15;-webkit-tap-highlight-color:transparent}#arenen.ak4[hidden]{display:none}#arenen.ak4 *{box-sizing:border-box}"+
 "#arenen.ak4 button{font:inherit;color:inherit;border-radius:0;margin:0;cursor:pointer;touch-action:manipulation}#arenen.ak4 button:focus-visible{outline:3px solid #fff3d2;outline-offset:-3px}#arenen.ak4 button:disabled,#arenen.ak4 [aria-disabled=true]{cursor:default}#arenen.ak4 canvas{display:block}#arenen.ak4 img,#arenen.ak4 .ak-g{image-rendering:pixelated}"+
 "#arenen.ak4 .ak-leiste{position:sticky;top:0;z-index:2;display:flex;gap:10px;align-items:flex-start;padding:max(12px,env(safe-area-inset-top)) 12px 10px;background:#2a1710}#arenen.ak4[data-art=karte] .ak-leiste{position:absolute;left:0;right:0;background:none}#arenen.ak4 .ak-zur{width:48px;height:48px;flex:none;display:flex;align-items:center;justify-content:center;padding:0;background:#e2cc9a;border:3px solid #2a1710}"+
 "#arenen.ak4 h2{flex:1;min-width:0;min-height:48px;margin:0;padding:7px 10px;background:#e2cc9a;border:3px solid #2a1710;color:#2a1710;font-size:24px;line-height:28px;overflow-wrap:anywhere}#arenen.ak4[data-art=karte] h2,#arenen.ak4[data-art=kader] h2{max-height:76px;overflow:hidden}#arenen.ak4[data-art=liste] h2{display:flex;padding:0}#arenen.ak4 .ak-klapp{position:relative;flex:1;min-width:0;height:42px;padding:0 30px 0 10px;background:none;border:0;text-align:left;font-size:24px;line-height:22px;white-space:nowrap}#arenen.ak4 .ak-klapp small{display:block;font-size:17px;line-height:16px;color:#6a0c06}"+
 "#arenen.ak4 .ak-klapp i{position:absolute;right:10px;top:17px;border:8px solid transparent;border-top-color:#8f1a10;border-bottom:0}#arenen.ak4 .ak-klapp[aria-expanded=true] i{transform:scaleY(-1)}#arenen.ak4 .ak-fuer{display:flex;flex:none}#arenen.ak4 .ak-fuer canvas{width:50px;height:42px;border:3px solid #3c8fc4}#arenen.ak4 .ak-fuer.n3 canvas{width:40px;object-fit:cover}"+
 "#arenen.ak4 .ak-warte{margin:0;padding:24px 16px;color:#e2cc9a}#arenen.ak4 .ak-filter{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:0 12px 12px}#arenen.ak4 .ak-wahl{min-height:48px;padding:6px 8px;background:#4a2c1c;border:4px solid #6d4a30;text-align:center}#arenen.ak4 .ak-wahl small{display:block;font-size:18px;color:#e2cc9a}#arenen.ak4 .ak-wahl .ak-toten{justify-content:center}#arenen.ak4 [aria-pressed=true]{border-color:#f2c14e!important}#arenen.ak4 .ak-wahl:disabled{opacity:.5}#arenen.ak4 .ak-wahl[data-v=fit]{grid-column:1/-1}"+
 "#arenen.ak4 .ak-liste{display:grid;gap:8px;padding:0 12px 12px}#arenen.ak4 .ak-zeile{display:grid;grid-template-columns:96px 1fr auto;gap:10px;align-items:center;width:100%;min-height:88px;padding:0 10px 0 0;background:#4a2c1c;border:4px solid #6d4a30;text-align:left}#arenen.ak4 .ak-zeile .ak-a{width:96px;height:100%;min-height:80px;object-fit:cover}#arenen.ak4 .ak-mitte{min-width:0;padding:3px 0}#arenen.ak4 .ak-mitte b{font-weight:normal;font-size:22px;line-height:23px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}#arenen.ak4 .ak-mitte small{display:block;font-size:18px;line-height:19px;color:#e2cc9a}#arenen.ak4 .ak-mehr{display:block;width:calc(100% - 24px);margin:0 12px max(16px,env(safe-area-inset-bottom))}"+
 "#arenen.ak4 .ak-toten{display:flex;gap:4px;height:20px;margin:3px 0}#arenen.ak4 .ak-toten img{width:22px;height:20px}#arenen.ak4 .ak-toten b{width:22px;font-weight:normal;font-size:26px;line-height:20px;text-align:center}#arenen.ak4 .ak-gold{display:flex;align-items:center;gap:5px;font-size:28px;white-space:nowrap}#arenen.ak4 .ak-gold img{width:24px;height:24px}"+
 "#arenen.ak4 .ak-oben{position:relative;height:clamp(270px,40vh,380px);overflow:hidden;background:#8aab4a}#arenen.ak4 .ak-oben .ak-a{width:100%;height:100%;object-fit:cover}#arenen.ak4 .ak-duell{position:absolute;left:12px;right:12px;bottom:10px;display:flex;align-items:flex-end;justify-content:space-between}#arenen.ak4 .ak-duell>img{width:56px;height:56px;margin-bottom:34px;flex:none}#arenen.ak4 .ak-seite{display:flex;gap:4px;min-width:0}"+
 "#arenen.ak4 .ak-kopf{display:block;width:118px;border:4px solid #3c8fc4;background:#1c1712;text-align:center}#arenen.ak4 .rot .ak-kopf{border-color:#d0473e}#arenen.ak4 .ak-kopf canvas{width:100%;height:auto;aspect-ratio:124/104}#arenen.ak4 .rot canvas,#arenen.ak4 .fa-schule .ak-g{transform:scaleX(-1)}#arenen.ak4 .ak-kopf span{display:block;background:#1d5479;font-size:24px;line-height:28px;height:28px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}#arenen.ak4 .rot .ak-kopf span{background:#7c1a13}"+
 "#arenen.ak4 .n2 .ak-kopf{width:72px;border-width:3px}#arenen.ak4 .n3 .ak-kopf{flex:1 1 0;min-width:0;max-width:50px;border-width:3px}#arenen.ak4 .n3 .ak-seite{flex:1 1 0}#arenen.ak4 .n3 .rot{justify-content:flex-end}#arenen.ak4 .n2 .ak-kopf span,#arenen.ak4 .n3 .ak-kopf span{font-size:18px;line-height:22px;height:22px;text-overflow:clip}#arenen.ak4 .n3 .ak-seite{gap:2px}#arenen.ak4 .n2>img,#arenen.ak4 .n3>img{width:39px;height:39px;margin-bottom:24px}"+
 "#arenen.ak4 .ak-ehre{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin:12px 12px 0;padding:12px 6px;background:#e2cc9a;border-top:4px solid #f2c14e;border-bottom:4px solid #a5804f}#arenen.ak4 .ak-ehre .ak-kopf{position:relative;width:148px;border-color:#f2c14e;outline:3px solid #2a1710}#arenen.ak4 .ak-ehre .ak-kopf span{background:#6a0c06;font-size:19px;line-height:21px;height:22px}#arenen.ak4 .ak-ehre .ak-kopf span+span{color:#f2c14e}#arenen.ak4 .ak-ehre .tot canvas{filter:grayscale(1) brightness(.75)}#arenen.ak4 .ak-ehre .ak-kopf>img{position:absolute;left:50%;top:30px;width:44px;transform:translateX(-50%)}"+
 "#arenen.ak4 .ak-streif{min-height:76px;padding:4px 14px;display:flex;align-items:center;justify-content:space-between;background:#e2cc9a;border-top:4px solid #f2c14e;border-bottom:4px solid #a5804f;color:#2a1710}#arenen.ak4 .ak-wort{font-size:32px;line-height:32px;white-space:nowrap}#arenen.ak4 .ak-streif .ak-toten b{color:#6a0c06}#arenen.ak4 .ak-streif .ak-gold{font-size:44px;line-height:44px;gap:8px}#arenen.ak4 .ak-streif .ak-gold img{width:36px;height:36px}"+
 "#arenen.ak4 .fa{padding:12px 12px 0;display:flex;flex-direction:column;gap:10px}#arenen.ak4 .fa[hidden]{display:none}#arenen.ak4 .fa-leute{display:flex;gap:8px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;margin:0 -12px;padding:0 12px}#arenen.ak4 .fa-leute::-webkit-scrollbar{display:none}#arenen.ak4 .fa-leute button{flex:0 0 calc((100% - 24px)/4.25);min-width:0;padding:0;background:#4a2c1c;border:4px solid #6d4a30;text-align:center}#arenen.ak4 .fa-leute .ak-g{width:100%;height:72px;object-fit:cover}#arenen.ak4 .fa-leute span{display:block;font-size:21px;line-height:25px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#arenen.ak4 .fa-leute [aria-disabled=true]{color:#c7b48c}#arenen.ak4 .fa-leute [aria-disabled=true] canvas{filter:grayscale(1) brightness(.6)}"+
 "#arenen.ak4 .fa-schulen{display:grid;gap:8px}#arenen.ak4 .fa-schule{display:flex}#arenen.ak4 .fa-schule [data-fa]{flex:1;min-width:0;display:grid;grid-template-columns:66px 1fr auto;gap:8px;align-items:center;min-height:66px;padding:0 8px 0 0;background:#4a2c1c;border:4px solid #6d4a30;text-align:left}#arenen.ak4 .fa-schule .ak-g{width:66px;height:100%;min-height:58px;object-fit:cover}#arenen.ak4 .fa-schule b{font-weight:normal;font-size:21px;line-height:21px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}#arenen.ak4 .fa-schule small{display:block;font-size:17px;line-height:18px;color:#e2cc9a}#arenen.ak4 .fa-schule .ak-gold{font-size:24px}#arenen.ak4 .fa-schule .ak-gold img{width:20px;height:20px}#arenen.ak4 .fa-schule .fa-kader{flex:none;width:60px;padding:0;background:#2a1710;border:4px solid #6d4a30;border-left:0;font-size:18px;color:#e2cc9a}"+
 "#arenen.ak4 .fa-haupt{position:sticky;bottom:max(8px,env(safe-area-inset-bottom));z-index:1;width:100%;min-height:76px;padding:4px;background:#8f1a10;border:5px solid #f2c14e;box-shadow:0 0 0 6px #2a1710,0 12px 0 6px #2a1710;color:#fff3d2;font-size:38px;line-height:1;overflow:hidden}#arenen.ak4 .fa-haupt small{display:block;font-size:21px;line-height:23px}#arenen.ak4 .fa-haupt.frag{background:#c22a18}#arenen.ak4 .fa-haupt[aria-disabled=true]{background:#4b4038;border-color:#857562;color:#d8cbb0}#arenen.ak4 .fa-haupt.lang{font-size:30px}"+
 "#arenen.ak4 .fa-fort{padding:18px 4px 8px;text-align:center;font-size:34px;line-height:36px}#arenen.ak4 .fa-fort p{margin:0 0 14px}#arenen.ak4 .fa-fort p+p{font-size:25px;line-height:28px;color:#e2cc9a}#arenen.ak4 .fa-fehl{margin:0;color:#f2c14e;text-align:center}"+
 "#arenen.ak4 .ak-blatt{margin:12px;padding:8px 12px;background:#e2cc9a;color:#2a1710;font-size:20px}#arenen.ak4 .ak-blatt p{margin:5px 0}#arenen.ak4 .ak-blatt .leise{color:#5a3a22}#arenen.ak4 .ak-spruch{font-style:italic}#arenen.ak4 .ak-link{display:inline;padding:8px 2px;margin:-4px 0;background:none;border:0;color:#6a0c06;text-decoration:underline;text-align:left}#arenen.ak4 .ak-unten{display:flex;gap:8px;padding:0 12px max(16px,env(safe-area-inset-bottom))}#arenen.ak4 .ak-unten .ak-wahl{flex:1 1 0}#arenen.ak4 .ak-mann{padding:10px 0;border-bottom:2px solid #a5804f;overflow:hidden}#arenen.ak4 .ak-mann:last-child{border:0}#arenen.ak4 .ak-mann .ak-g{float:left;width:86px;height:72px;margin:2px 10px 2px 0;border:3px solid #d0473e}"+
 "@media (max-width:374px){#arenen.ak4 .ak-klapp{font-size:20px;padding:0 24px 0 8px}#arenen.ak4 .ak-klapp i{right:6px}#arenen.ak4 .ak-fuer.n2 canvas,#arenen.ak4 .ak-fuer.n3 canvas{width:32px;object-fit:cover}#arenen.ak4 .ak-zeile{grid-template-columns:80px 1fr auto;gap:8px;padding-right:6px}#arenen.ak4 .ak-zeile .ak-a{width:80px}#arenen.ak4 .ak-zeile .ak-gold{font-size:23px}#arenen.ak4 .ak-zeile .ak-gold img{width:20px;height:20px}#arenen.ak4 .fa-leute span{font-size:18px}#arenen.ak4 h2{font-size:20px;line-height:24px}#arenen.ak4 .ak-mitte b{font-size:20px;line-height:21px}#arenen.ak4 .ak-mitte small{font-size:16px}#arenen.ak4 .ak-mitte .ak-toten{gap:2px}#arenen.ak4 .n3 .ak-kopf span{font-size:15px}#arenen.ak4 .n3>img{width:30px;height:30px}}@media (max-height:740px) and (orientation:portrait){#arenen.ak4 .ak-oben{height:250px}#arenen.ak4 .ak-duell.n1 .ak-kopf{width:104px}#arenen.ak4 .fa-haupt{min-height:62px;font-size:34px}}"+
 "@media (orientation:landscape) and (max-height:560px){html.akVoll #arenen.ak4{max-width:none;padding-left:env(safe-area-inset-left)!important;padding-right:env(safe-area-inset-right)!important}#arenen.ak4 .ak-liste{grid-template-columns:1fr 1fr}#arenen.ak4 .ak-filter{grid-template-columns:repeat(5,1fr)}#arenen.ak4 .ak-wahl[data-v=fit]{grid-column:auto}#arenen.ak4 .fa-haupt{min-height:56px}#arenen.ak4[data-art=karte] #akInhalt{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto auto auto auto 1fr}#arenen.ak4[data-art=karte] #akInhalt>*{grid-column:1}#arenen.ak4[data-art=karte] #akInhalt>.fa,#arenen.ak4[data-art=karte] #akInhalt>#akGrund{grid-column:2;grid-row:1/6;align-self:start}#arenen.ak4[data-art=karte] .ak-leiste{right:50%}#arenen.ak4 .ak-oben{height:calc(100vh - 76px)}}";

var VIERER={an:VIER,leute:function(){return UI.leute||[]},gewaehlt:gewaehlt,waehle:waehle,chance:chance,duell:duell,gesicht:gesicht,bilder:bilder4,goldHtml:goldHtml,kw:kw,kurz:kurz,rang:rang4};
var P={AUS:AUS,vier:VIERER,STUFENKAMPF:STUFENKAMPF,TEILE:TEILE,JE:JE,MAX:MAX,antwort:antwort,liste:listeAuf,oeffnen:oeffnen,zu:zu,neu:neu,tx:tx,_bausteine:bausteine,_heimat:heimat,_suche:suche,_schritt:schritt,_marken:marken,_ui:UI};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3ARENAKARTE=P;
})(typeof self!=='undefined'?self:this);
