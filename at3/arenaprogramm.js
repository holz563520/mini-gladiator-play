// WAS DIE DATEI TUT: Kampfprogramm der Arena-Parks (AT3 Schritt AP4, ARENAPARK_FAHRPLAN.md): wer kämpft an welchem Tag in welcher Arena gegen wen, wer gewinnt, und die Bilanz der letzten 30 Tage.
// Alles ist eine Formel aus Welt-Seed, Ort und Spieltag, ohne Math.random, nichts wird gespeichert: gleicher Tag = gleiches Programm auf jedem Kern, egal in welcher Reihenfolge gefragt wird.
//  tag(w,k,tag,tot) → {spiele, haus:[s], gaeste:[{k,s,tage}], paare:[{a:{k,s,nr}, b:{k,s,nr}, sieger 0 = a | 1 = b}]}; haus = Schulen des Orts, die an diesem Tag daheim sind (auch ohne Spiele)
//  einsatz(w,k,s,tag) → {k: Arena, tage: Reisetage je Weg} oder null: wo die Schule an diesem Tag als Gast kämpft (abgereist ist sie tage vorher, daheim wieder tage danach)
//  bilanz(w,k,s,nr,tag,tot) → {s, n}: Siege und Niederlagen der 30 Tage vor tag
//  w = {seed, A (Erdansicht)}. tot (wahlweise) = Funktion (k,s) → Tote dieser Schule als Nummern oder [Nummer, Todestag]; ohne Todestag zählt der Nachrücker auch rückwirkend, mit Todestag erst ab dem Folgetag.
// So reisen die Schulen: Schule 0 ist an jedem Kampftag der eigenen Arena daheim und reist nur dazwischen (G4: zwei Tagesfahrten oder eine weite, G5 und G6 eine Tagesfahrt, G7 nie),
// Schulen 1 und 2 gehen alle RUNDE Tage auf eine Fahrt bis 3 Tage. Dazwischen reicht die Zeit immer für Heimweg und neuen Hinweg (AP7 lässt sie echt reisen).
// So entsteht die Gästeliste ohne Schleife über alle Arenen: jede reisebereite Schule wählt aus den erreichbaren Arenen mit Spielen eine aus; wollen mehrere dieselbe, bekommt sie die mit dem
// höchsten Los, die anderen gehen zuerst in eine Arena, die noch niemand gewählt hat, sonst bleiben sie als weitere Gäste (höchstens GAESTE je Klasse). Es zählen nur Orte in der Nähe.
// Entfernung: Fußweg über Straßen und Seewege des Ortsnetzes mit Tempo und Längen aus reisen.js, Seewege SEE_MAL so lang gerechnet (Warten auf das Schiff).
// Kampfausgang: nur die Güte zählt (Werte über dem Grundwert der Ortsgröße), weil in einer Arena alle auf deren Stufe kämpfen (AP11). Gestorben wird hier nie.
// Vorschläge (Regel 11): GAESTE, WEIT, REISE, RUNDE, SEE_MAL, SCHAERFE, Grenzen der Siegchance. Wiederverwendet: arenapark.js (Kampftage), schulen.js (Schulen, Kader), fremdarena-ui.js (Kämpfer), reisen.js (Tempo).
// Kerne: reine Rechnung ohne Bildschirm. Kosten: je Welt einmal das Straßennetz umsortieren, je Ort einmal die Nachbarschaft, je Tag nur die Umgebung; gemerkt werden höchstens TAGE_MERK Tage (Regel 14).
// Braucht vorher geladen: orte, reisen, arenapark, herrscher, stadtfigur, fremdarena, fremdarena-ui, schulen. Notausschalter ?ap=0 oder ?ap4=0 (kein Programm).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]ap4?=0(&|$)/.test(root.location.search||''));
var TAG=12000, GAESTE=[0,2,2,3,3], WEIT=[0,1,1,2,3], REISE=3, RUNDE=6, SEE_MAL=3, FENSTER=30, HAUSKAEMPFE=2, SCHAERFE=4, P_MIN=120, TAGE_MERK=64, GUETE_MERK=8192, SALZ=0x3a94c1;
var MOD={};
function req(f){return MOD[f]||(MOD[f]=typeof module!=='undefined'&&module.exports&&typeof require==='function'?require(f):null)}   // nur Node
function AP(){return root.AT3ARENAPARK||req('./arenapark.js')}
function SU(){return root.AT3SCHULE||req('./schulen.js')}
function FU(){return root.AT3FREMDARENAUI||req('./fremdarena-ui.js')}
function OR(){return root.AT3ORTE||req('./orte.js')}
function RS(){return root.AT3REISEN||req('./reisen.js')}
function mix(a){a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return(a^a>>>16)>>>0}
function zz(seed,a,b,q){return mix(mix((seed>>>0)^SALZ^Math.imul(a+1,0x9e3779b1))^mix(Math.imul(b+1,0x85ebca77)+Math.imul(q+1,0xc2b2ae3d)))}
function rest(a,n){a%=n;return a<0?a+n:a}

// ── Je Welt: Straßennetz nach Orten sortiert, dazu Gemerktes (ändert nie ein Ergebnis) ──
var WE=new WeakMap();
function welt(w){var A=w.A,V=WE.get(A.orte);if(V&&V.seed===w.seed>>>0)return V;
 var n=A.kopf[0],m=A.kopf[1],K=A.kanten,R=RS(),ab=new Int32Array(n+1),zu=new Int32Array(m*2),ti=new Int32Array(m*2),i,p;
 for(i=0;i<m;i++){ab[K[i*4]+1]++;ab[K[i*4+1]+1]++}for(i=0;i<n;i++)ab[i+1]+=ab[i];p=ab.slice(0,n);
 for(i=0;i<m;i++){var a=K[i*4],b=K[i*4+1],l=K[i*4+2]*R.LEN*10,t=K[i*4+3]&8?Math.ceil(l*SEE_MAL/(R.TEMPO[0]*R.SEE)):Math.ceil(l/R.TEMPO[0]);zu[p[a]]=b;ti[p[a]++]=t;zu[p[b]]=a;ti[p[b]++]=t}
 V={seed:w.seed>>>0,w:{seed:w.seed>>>0,A:A},n:n,ab:ab,zu:zu,ti:ti,kl:new Int8Array(n).fill(-1),ph:new Int8Array(n),nah:new Map(),weite:new Map(),zeit:new Int32Array(n),st:new Int32Array(n),stamp:0,tage:new Map(),gue:new Map()};
 WE.set(A.orte,V);return V}
// Klasse 0–4 (0 = keine Arena) und Phase der Kampftage
function klasse(V,k){var c=V.kl[k];if(c<0){c=0;if(AP().hat(V.w,k)){c=OR().groesse(V.seed,V.w.A,k)-AP().AB+1;V.ph[k]=AP().naechster(V.w,k,0)}V.kl[k]=c}return c}
function takt(c){return AP().KLASSEN[c].takt}
function spielt(V,k,t){var c=klasse(V,k);return c>0&&rest(t-V.ph[k],takt(c))===0}

// Arenastädte bis r Tagesreisen um k, als k2 × 4 + Tage (1–3), nächste zuerst
function nah(V,k,r){var L=V.nah.get(k);if(L&&V.weite.get(k)>=r)return L;
 var s=++V.stamp,Z=V.zeit,st=V.st,max=r*TAG,hk=[k],ht=[0],u,t,i,c,j;L=[];st[k]=s;Z[k]=0;
 while(hk.length){u=hk[0];t=ht[0];var lk=hk.pop(),lt=ht.pop(),n=hk.length;
  if(n){i=0;while((c=2*i+1)<n){if(c+1<n&&ht[c+1]<ht[c])c++;if(ht[c]>=lt)break;hk[i]=hk[c];ht[i]=ht[c];i=c}hk[i]=lk;ht[i]=lt}
  if(t>Z[u])continue;if(u!==k&&klasse(V,u))L.push(u*4+Math.max(1,Math.ceil(t/TAG)));
  for(j=V.ab[u];j<V.ab[u+1];j++){var v=V.zu[j],x=t+V.ti[j];if(x>max||(st[v]===s&&Z[v]<=x))continue;st[v]=s;Z[v]=x;
   i=hk.length;hk.push(v);ht.push(x);while(i>0){c=(i-1)>>1;if(ht[c]<=x)break;hk[i]=hk[c];ht[i]=ht[c];i=c}hk[i]=v;ht[i]=x}}
 V.nah.set(k,L);V.weite.set(k,r);return L}

// ── Reisetage: wie weit (in Tagen je Weg) Schule s von k am Tag t fort sein darf, 0 = keine Gastreise ──
function frei(V,k,s,t){var c=klasse(V,k);if(s>0)return rest(t+zz(V.seed,k,s,1),RUNDE)===0?3:0;
 var n=takt(c),q=rest(t-V.ph[k],n),h;if(!q)return 0;if(n===2)return 1;h=zz(V.seed,k,t-q,2);
 if(n===3)return q===1+h%2?1:0;                        // G5: an einem der zwei freien Tage
 return h%4?(q===2?0:1):(q===2?2:0)}                   // G4: meist zwei Tagesfahrten, sonst eine Fahrt über zwei Tage
function tagV(V,t){var T=V.tage.get(t);if(!T){if(V.tage.size>=TAGE_MERK)V.tage.delete(V.tage.keys().next().value);T={wunsch:new Map(),bew:new Map(),gast:new Map()};V.tage.set(t,T)}return T}
// Los einer Schule für eine Arena: große Arenen locken mehr, weite Fahrten lohnen sich nur dort
function los(V,k,s,t,j,tage){return (zz(V.seed,k*4+s,t,3+j)>>>12)*(klasse(V,j)<3?2:tage>1?5:3)}
function rang(V,x,t){return zz(V.seed,x.k*4+x.s,t,0)}
// Beste Arena für die Schule an diesem Tag; leer = nur Arenen, die niemand als Erstes gewählt hat. Arena × 4 + Tage oder −1
function suche(V,k,s,t,leer){var r=frei(V,k,s,t),best=-1,bl=-1;if(!r)return -1;var L=nah(V,k,r);
 for(var i=0;i<L.length;i++){var j=L[i]>>2,d=L[i]&3;if(d>r)break;if(d>WEIT[klasse(V,j)]||!spielt(V,j,t))continue;var l=los(V,k,s,t,j,d);
  if((l>bl||(l===bl&&L[i]<best))&&!(leer&&bewerber(V,j,t).length)){bl=l;best=L[i]}}
 return best}
function wunsch(V,k,s,t){var M=tagV(V,t).wunsch,q=k*4+s,x=M.get(q);if(x===undefined)M.set(q,x=suche(V,k,s,t,false));return x}
function schulen(V,k){return SU().ZAHL[klasse(V,k)+AP().AB-1]}
// Reisebereite Schulen in Reichweite der Arena j: f({k, s, tage})
function umkreis(V,j,t,f){var m=WEIT[klasse(V,j)],L=nah(V,j,m);for(var i=0;i<L.length;i++){var k=L[i]>>2,d=L[i]&3;if(d>m)break;for(var s=0,n=schulen(V,k);s<n;s++)if(frei(V,k,s,t)>=d)f({k:k,s:s,tage:d})}}
function ordne(V,L,t){L.forEach(function(x){x.r=rang(V,x,t)});return L.sort(function(a,b){return b.r-a.r||a.k-b.k||a.s-b.s})}
// Schulen, die diese Arena als Erstes wählen, höchstes Los zuerst
function bewerber(V,j,t){var M=tagV(V,t).bew,L=M.get(j);if(L)return L;L=[];umkreis(V,j,t,function(x){if(wunsch(V,x.k,x.s,t)>>2===j)L.push(x)});M.set(j,ordne(V,L,t));return L}
// Endgültiges Ziel: erste Wahl, oder (dort nicht die Erste) eine Arena ohne Bewerber. Arena × 4 + Tage oder −1
function ziel(V,k,s,t){var z=wunsch(V,k,s,t);if(z<0)return -1;var e=bewerber(V,z>>2,t)[0];if(e.k===k&&e.s===s)return z;var x=suche(V,k,s,t,true);return x<0?z:x}
function gaeste(V,j,t){var M=tagV(V,t).gast,L=M.get(j);if(L)return L;L=[];var B=bewerber(V,j,t);
 if(B.length)L=B.filter(function(x){return ziel(V,x.k,x.s,t)>>2===j});
 else{umkreis(V,j,t,function(x){if(ziel(V,x.k,x.s,t)>>2===j)L.push(x)});ordne(V,L,t)}
 L=L.slice(0,GAESTE[klasse(V,j)]).map(function(x){return{k:x.k,s:x.s,tage:x.tage}});M.set(j,L);return L}
function reise(V,k,s,t){if(!frei(V,k,s,t))return null;var z=ziel(V,k,s,t);if(z<0)return null;
 return gaeste(V,z>>2,t).some(function(g){return g.k===k&&g.s===s})?{k:z>>2,tage:z&3}:null}
// Unterwegs von der Abreise (tage vor dem Kampf) bis zur Rückkehr; an beiden Randtagen ist sie noch oder schon daheim
function daheim(V,k,s,t){for(var d=-2;d<=2;d++){if(frei(V,k,s,t+d)<=Math.abs(d))continue;var e=reise(V,k,s,t+d);if(e&&e.tage>Math.abs(d))return false}return true}
function haus(V,k,t){var L=[];for(var s=0,n=schulen(V,k);s<n;s++)if(daheim(V,k,s,t))L.push(s);return L}

// ── Kämpfe ──
function kader(V,k,s,t,tot){var L=tot&&tot(k,s)||[],T=[];for(var i=0;i<L.length;i++){if(typeof L[i]==='number')T.push(L[i]);else if(L[i][1]<t)T.push(L[i][0])}return SU().kader(V.w,k,s,T)}
function mische(L,h){for(var i=L.length-1;i>0;i--){h=mix(h+i);var j=h%(i+1),x=L[i];L[i]=L[j];L[j]=x}return L}
// Mannschaft einer Schule für diesen Tag, in der Reihenfolge ihrer Kämpfe
function mannschaft(V,k,s,t,tot){return mische(kader(V,k,s,t,tot),zz(V.seed,k*4+s,t,1)).map(function(nr){return{k:k,s:s,nr:nr}})}
// Güte: Summe der Werte über dem Grundwert der Ortsgröße
function guete(V,f){var q=f.k+':'+f.s+':'+f.nr,x=V.gue.get(q);if(x!=null)return x;var U=FU(),g=Math.max(5,klasse(V,f.k)+AP().AB-1),W=U.WERTE,st=U.kaempfer(f.k,'',g,f.s*SU().BLOCK+f.nr,V.seed).g.stats;
 x=-W.length*(40+8*(g-5));for(var i=0;i<W.length;i++)x+=st[W[i]];if(V.gue.size>=GUETE_MERK)V.gue.clear();V.gue.set(q,x);return x}
function sieger(V,p,t){var c=500+SCHAERFE*(guete(V,p.a)-guete(V,p.b));c=Math.max(P_MIN,Math.min(1000-P_MIN,c));
 return zz(V.seed,zz(V.seed,p.a.k*4+p.a.s,p.a.nr,5),zz(V.seed,p.b.k*4+p.b.s,p.b.nr,6),t)%1000<c?0:1}
// Paarungen ohne Ergebnis: je Gastschule REISE Kämpfer. Der letzte trifft auf den der nächsten Gastschule, alle übrigen auf das Haus. Ohne Gäste kämpft das Haus unter sich.
function paare(V,k,t,tot){var H=[],P=[],G=gaeste(V,k,t),warte=null;haus(V,k,t).forEach(function(s){H=H.concat(mannschaft(V,k,s,t,tot))});mische(H,zz(V.seed,k,t,7));
 function gegenHaus(f){if(H.length)P.push({a:f,b:H.pop()})}
 G.forEach(function(g){var M=mannschaft(V,g.k,g.s,t,tot).slice(0,REISE),l=M.pop();M.forEach(gegenHaus);if(warte){P.push({a:warte,b:l});warte=null}else warte=l});
 if(warte)gegenHaus(warte);
 if(!G.length)for(var i=0;i<HAUSKAEMPFE&&H.length>1;i++)P.push({a:H.pop(),b:H.pop()});
 return P}

function gut(w,k){return !AUS&&!!w&&!!w.A&&!!w.A.orte&&!!w.A.kanten&&k===Math.floor(k)&&k>=0&&k<w.A.kopf[0]&&AP().hat(w,k)}
function schuleDa(V,k,s){return s===Math.floor(s)&&s>=0&&s<schulen(V,k)}
function tag(w,k,t,tot){var R={spiele:false,haus:[],gaeste:[],paare:[]};if(!gut(w,k))return R;var V=welt(w);t=Math.floor(t);R.haus=haus(V,k,t);if(!spielt(V,k,t))return R;
 R.spiele=true;R.gaeste=gaeste(V,k,t).map(function(g){return{k:g.k,s:g.s,tage:g.tage}});R.paare=paare(V,k,t,tot);R.paare.forEach(function(p){p.sieger=sieger(V,p,t)});return R}
function einsatz(w,k,s,t){if(!gut(w,k))return null;var V=welt(w);return schuleDa(V,k,s)?reise(V,k,s,Math.floor(t)):null}
function bilanz(w,k,s,nr,t,tot){var B={s:0,n:0};if(!gut(w,k))return B;var V=welt(w);if(!schuleDa(V,k,s))return B;t=Math.floor(t);
 for(var d=t-FENSTER;d<t;d++){if(kader(V,k,s,d,tot).indexOf(nr)<0)continue;var e=reise(V,k,s,d),o=e?e.k:k;if(!e&&!spielt(V,k,d))continue;
  var P=paare(V,o,d,tot);for(var i=0;i<P.length;i++){var p=P[i],ich=p.a.k===k&&p.a.s===s&&p.a.nr===nr?0:p.b.k===k&&p.b.s===s&&p.b.nr===nr?1:-1;if(ich<0)continue;if(sieger(V,p,d)===ich)B.s++;else B.n++;break}}
 return B}

var P={AUS:AUS,GAESTE:GAESTE,WEIT:WEIT,REISE:REISE,RUNDE:RUNDE,FENSTER:FENSTER,tag:tag,einsatz:einsatz,bilanz:bilanz};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3ARENAPROG=P;
})(typeof self!=='undefined'?self:this);
