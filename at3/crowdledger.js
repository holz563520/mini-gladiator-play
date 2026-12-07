// WAS DIE DATEI TUT: „The Crowd Ledger“, Besucheransicht des Arena-Parks (AT3 Schritt N14b1, AT3_WIRTSCHAFT.md 8, Q20). Jeder Parkgast (parkbetrieb.js) und jeder
// Arena-Zuschauer (besucher.js) ist eine echte Person aus der Rangordnung seines Herkunftsorts (stadtleute.js, gleiche Nummer = gleiche Person wie in „The Pecking
// Order“): Name, Stand, Beruf (Gebäude, in dem sie daheim wirklich arbeitet), Herkunftsort, Vorsteher und Herr des Orts, Laune, Geldbeutel und was sie gekauft hat.
// Herkunft: Zuschauer wie bisher aus ihrem Ankunftspunkt (besucher.js herkunft); Parkgäste aus den 8 nächsten Orten (näher = häufiger, wie gladiatoren.js herkunft),
// FERN_PROZ % als Fernreisende aus dem Umkreis von FERN_R Erdzellen (Q20, Vorschlag). Die Person passt zur Figur: Stand der Figur (Kleidung, BES_STAND) = Stand der Person.
// Zwei Teile in einer Datei (wie dealwithit.js):
//  · Weltkern: anfrage(z,d) über die Nachricht „leute“ mit frage 'ledger' (weltkern.js eine Zeile). teil 'liste' (Seite zu SEITE Personen), 'orte' (Zusammenfassung
//    je Ort mit Herr und Herrschaft, ohne Personen), 'ort' (Berufe und Stände eines Orts), 'gast' (eine Person zur Kennung, für die Infokarte beim Antippen).
//    Liest nur z.pbt, z.gla und z.wg; ändert nichts: kein Spielstand, kein Fingerabdruck, kein Gameplay. Gekauftes aus den Merkbits des Gasts (Regeln wie parkbetrieb.js).
//  · Hauptkern: oeffnen(o) zeigt das Ledger (Rattenpergament, englisch, Texte sprache/ledger-en.json), Reiter Visitors / By origin / By lord, kleine Karte mit Linien
//    vom Ort zum Park; Antippen eines Orts zeigt seine Berufe, „Visit“ öffnet seine Stadtkarte mit „The Pecking Order“ (spiel.js stadt). gast(o,k) für die Infokarte.
// Kerne: Rechnung nur im Weltkern und nur auf Anfrage (Regel 13). Kosten (Regel 14): je Anfrage fest je anwesendem Gast (höchstens 1024 + 2048), Personen nur für eine
// Seite bzw. einen Ort, Orte über den Ortsspeicher von stadtleute.js; die Fernliste einmal je Parkplatz. Nichts wächst mit der Welt. Notausschalter ?n14b=0.
// GS3c: in der Liste „Visitors“ je Person ein Minibild (nur die gezeigte Seite, gemerkt, in Schritten), Antippen öffnet sie mit Nahaufnahme. ?gs3c=0 bzw. ?gs3=0 aus.
// Wiederverwendet: Personen, Ortsspeicher, Namen aus stadtleute.js/herrscher.js (N9), Herrschaften (N4c), Orte und Umkreis (gladiatoren.js orteUm), Berufe aus
// daten/gebaeude.json („beruf“), Herkunftsregel der Zuschauer (besucher.js AR2b). Zahlen sind Vorschläge (Regel 11).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n14b=0/.test(root.location.search||''));
var SEITE=20, FERN_R=12, FERN_ANZ=64, FERN_PROZ=5, VERSUCHE=32, MAX_ORT=600;
// wie parkbetrieb.js (Merkbits, Ursachen, Wahrscheinlichkeiten, Werte je Gast) und besucher.js (Zustände, ORTE_MAX, TICKET)
var V=7, F_ATTR=1, F_HU=2, F_DU=4, F_LA=8, F_GESEHEN=16, F_MURR=256, HU=1, DU=2, LA=3, P_HUNGER=35, P_DURST=45, P_LATRINE=30;
var B_SCHLANGE=2, B_HINEIN=3, B_SITZT=4, B_HINAUS=5, B_HEIM=6, B_KEHRT=7, B_RAUS=8, ORTE_MAX=3, TICKET=1, KENNUNG=0x40000000;
var BES_STAND=[0,0,0,0,0,1,1,1,2,2,3,3,3,4,4,5,5,6,6,6];      // wie spiel.js/figurbild.js (Typ % 20 → Stand der Figur 0–6)
var STAND_P=[2,1,2,3,4,5,5];                                  // Stand der Figur 0–6 → Stand der Person 1–6 (Peasant = Labourer, Village Oaf = Wretch, Noble = Notable: Stand 6 hat kein Ort)

function h100(seed,id,s){var h=2166136261,i,t=seed+':'+id+':'+s;for(i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}      // wie parkbetrieb.js
function LE(){return root.AT3LEUTE||(typeof module!=='undefined'&&module.exports?require('./stadtleute.js'):null)}
function GL(){return root.AT3GLAD||(typeof module!=='undefined'&&module.exports?require('./gladiatoren.js'):null)}
function PBT(){return root.AT3PARKBETRIEB||(typeof module!=='undefined'&&module.exports?require('./parkbetrieb.js'):null)}
function kVon(A,zelle){if(!A||!A.orte)return -1;var M=A._hkNr;if(!M){M=new Map();var n=A.kopf?A.kopf[0]:A.orte.length;for(var k=0;k<n&&k<A.orte.length;k++){var c=A.orte[k]&0xffffff;if(!M.has(c))M.set(c,k)}A._hkNr=M}
 var r=M.get(zelle|0);return r==null?-1:r}      // wie herkunft.js kVon (gleicher Merker an A)

// ── Herkunft ──
var FERN={key:'',L:[]};
function fernListe(z){var a=z.gla,key=a.sx+':'+a.sy+':'+(z.wg&&z.wg.seed);if(FERN.key===key)return FERN.L;var nah={};a.orte.forEach(function(o){nah[o[0]]=1});
 var G=GL();FERN.L=G&&G.orteUm?G.orteUm(z,a.sx,a.sy,FERN_R,FERN_ANZ).filter(function(o){return!nah[o[0]]}):[];FERN.key=key;return FERN.L}
// Parkgast id → [zelle, art, x, y, name] (fern = 1 bei Fernreisenden)
function herkunftGast(z,id){var a=z.gla,O=a&&a.orte||[];if(!O.length)return null;var seed=z.seed>>>0,h=h100(seed,id,'her');
 if(h%100<FERN_PROZ){var F=fernListe(z);if(F.length)return{o:F[(h>>>8)%F.length],fern:1}}
 var n=O.length,s=n*(n+1)/2,r=(h>>>8)%s,k=0;while(r>=n-k){r-=n-k;k++}return{o:O[k],fern:0}}
// Arena-Zuschauer: Ort seines Ankunftspunkts (wie besucher.js herkunft)
function herkunftZu(z,b,v){var O=z.gla.orte||[],s=b.sp[v.sp];if(!s)return null;var k=s[3]<0?0:ORTE_MAX-s[2],o=O[k];return o?{o:o,fern:0}:null}

// ── Wer ist da: Parkgäste und Zuschauer (Kennung wie auf der Karte) ──
function anwesend(z){var L=[],t=z.pbt,i;
 if(t)for(i=0;i+V<=t.v.length;i+=V){var id=t.v[i],typ=(t.v[i+4]*3+id%3)%60;L.push({kenn:KENNUNG+(id&0x3fffffff),art:'gast',id:id,f:t.v[i+3],wo:t.v[i+5],typ:typ})}
 var b=z.gla&&z.gla.ar&&z.gla.ar.bes;if(b)b.v.forEach(function(v){if(v.st===B_HEIM||v.st===B_KEHRT||v.st===B_RAUS)return;L.push({kenn:v.id,art:'zuschauer',id:v.id,st:v.st,sitz:v.sitz,typ:v.typ,v:v})});
 return L}
function herkunft(z,g){return g.art==='gast'?herkunftGast(z,g.id):herkunftZu(z,z.gla.ar.bes,g.v)}
// Gekauft, ausgegeben und Laune aus den Merkbits (Regeln wie parkbetrieb.js; Zuschauer: Ticket beim Einlass)
function bits(f){var n=0;f=(f>>8)&255;while(f){n+=f&1;f>>=1}return n}
function kaeufe(z,g){var P=PBT(),pr=P?{e:P.EINTRITT,a:P.ATTR_PREIS,h:P.ESSEN_PREIS,d:P.TRINKEN_PREIS}:{e:1,a:1,h:1,d:1},K=[],aus=0,seed=z.seed>>>0,f=g.f,laune;
 if(g.art==='gast'){K.push('ticket');aus+=pr.e;if(f&F_GESEHEN){K.push('show');aus+=pr.a}
  if((f&F_HU)&&h100(seed,g.id,'h')%100<P_HUNGER&&!(f&(F_MURR<<HU))){K.push('food');aus+=pr.h}
  if((f&F_DU)&&h100(seed,g.id,'u')%100<P_DURST&&!(f&(F_MURR<<DU))){K.push('drink');aus+=pr.d}
  if((f&F_LA)&&h100(seed,g.id,'l')%100<P_LATRINE&&!(f&(F_MURR<<LA)))K.push('latrine');
  if(root.AT3TOTENHALLEGAESTE&&root.AT3TOTENHALLEGAESTE.kerzeGekauft(g.id))K.push('candle');      // N12k5c: Kerze in der Hall of the Fallen (Kupfer, nicht in „aus“)
  if(root.AT3TIERSCHAU&&root.AT3TIERSCHAU.gaeste){var ts=root.AT3TIERSCHAU.gaeste.gesehen(g.id);if(ts)K.push(ts===2?'beasts':'cages')}      // N12k3c: Tierschau besucht (Eintritt steckt in „show“)
  if(root.AT3BADBETRIEB){var bk=root.AT3BADBETRIEB.kauf(g.id);if(bk)K.push(bk)}      // N12k4c1: Bad oder Massage (im Eintritt der Vorstellung, nicht in „aus“)
  if(root.AT3BUDEN){var xk=root.AT3BUDEN.kauf(g.id);if(xk){K.push(xk);aus+={souvenir:4,fortune:1,quack:2}[xk]||1}}      // B8: Andenken, Wahrsagerin, Quacksalber, Wette
  var m=bits(f);laune=m>=2?'furious':m===1?'grumbling':(f&F_GESEHEN)?'delighted':g.wo>=0?'impatient':'content'}
 else{if(g.st===B_HINEIN||g.st===B_SITZT||g.st===B_HINAUS){K.push('arena');aus+=TICKET}laune=g.st===B_SITZT?'thrilled':g.st===B_SCHLANGE?'impatient':'content'}
 return{kauf:K,aus:aus,laune:laune}}
// Person der Figur: im Herkunftsort die erste gezogene Person mit dem Stand der Figur (sonst die nächstbeste; Hohe unter den Leitern)
function waehle(L,O,seed,kenn,soll){var best=null,bd=9,i,nr,p;if(O.n<2)return L.person(O,0);
 for(i=0;i<VERSUCHE&&bd;i++){nr=1+h100(seed,kenn,'p'+i)%(O.n-1);p=L.person(O,nr);var d=Math.abs(p.stand-soll);if(d<bd){bd=d;best=p}}
 if(bd&&soll>=4)for(i=1,nr=h100(seed,kenn,'k')%Math.max(1,O.nf-1);i<O.nf&&i<=MAX_ORT;i++){p=L.person(O,1+(nr+i)%(O.nf-1));if(p.stand===soll){best=p;break}}
 return best}
function einheit(z,D,k){var A=z.wg.ans,u=A.hs&&A.hs.ort?A.hs.ort[k]:0,HR=root.AT3HERRSCHAFT;if(!u||!HR)return null;var e=HR.einheit(A.hs,A.vk,u-1),c=A.orte[e.sitz];
 e.sitzName=D.ON&&c!=null?D.ON.name(z.wg.seed>>>0,c&0xffffff,c>>>24,A.vk):'';return e}
function lord(z,D,k){var H=root.AT3HERRSCHER,e=einheit(z,D,k);if(!H||H.AUS||!e)return{e:null,herr:null,vor:null};var A=z.wg.ans;return{e:e,herr:H.herrscher(z.wg.seed>>>0,e),vor:H.vorsteher(z.wg.seed>>>0,k,A.orte[k]>>>24,e)}}
// Ein Eintrag mit Person
function eintrag(z,D,g,her){var L=LE(),w=z.wg,A=w.ans,seed=w.seed>>>0,k=kVon(A,her.o[0]),O=k>=0?L.ortVon(seed,w.gen,A,k,D):null,soll=STAND_P[BES_STAND[g.typ%20]];
 var p=O?waehle(L,O,seed,g.kenn,soll):null,kv=kaeufe(z,g),geb=p&&O.geb[p.geb],r={kenn:g.kenn,art:g.art,typ:g.typ,ort:her.o[4]||(O&&O.name)||'',k:k,zelle:her.o[0],fern:her.fern,kauf:kv.kauf,aus:kv.aus,laune:kv.laune};
 if(p){r.p=p;r.rolle=p.rolle;r.geb=geb?geb.id:null;r.beutel=Math.max(0,(p.gold|0)-kv.aus)}
 var l=k>=0?lord(z,D,k):null;if(l){r.vor=l.vor;r.herr=l.herr;r.e=l.e}return r}

// Anfrage d = {art:'leute', id, frage:'ledger', teil:'liste'|'orte'|'ort'|'gast', seite, k, kenn}
function anfrage(z,d){var a={art:'leute',id:d.id,frage:'ledger',teil:d.teil};
 if(AUS){a.fehler='aus';return Promise.resolve(a)}
 if(!z||!z.wg||!z.wg.ans||!z.gla||!z.gla.platz){a.fehler='kein Park';return Promise.resolve(a)}
 var L=LE();if(!L){a.fehler='aus';return Promise.resolve(a)}
 return L.bereit().then(function(D){var t0=Date.now(),G=anwesend(z),i;a.zahl=G.length;a.park=[z.gla.sx,z.gla.sy];
  if(d.teil==='gast'){var g=G.filter(function(x){return x.kenn===(d.kenn|0)})[0],h=g&&herkunft(z,g);a.gast=h?eintrag(z,D,g,h):null}
  else if(d.teil==='liste'){var s=Math.max(0,d.seite|0);a.seite=s;a.seiten=Math.max(1,Math.ceil(G.length/SEITE));a.gaeste=[];
   for(i=s*SEITE;i<G.length&&i<s*SEITE+SEITE;i++){var h1=herkunft(z,G[i]);if(h1)a.gaeste.push(eintrag(z,D,G[i],h1))}}
  else if(d.teil==='orte'){var M=new Map(),aus=0,gz=0,zu=0;G.forEach(function(g){var h=herkunft(z,g);if(!h)return;var e=M.get(h.o[0]);
    if(!e){e={zelle:h.o[0],name:h.o[4],art:h.o[1],x:h.o[2],y:h.o[3],fern:h.fern,n:0,gast:0,zu:0,aus:0};M.set(h.o[0],e)}var kv=kaeufe(z,g);e.n++;e.aus+=kv.aus;aus+=kv.aus;if(g.art==='gast'){e.gast++;gz++}else{e.zu++;zu++}});
   a.orte=[];M.forEach(function(e){e.k=kVon(z.wg.ans,e.zelle);var l=e.k>=0?lord(z,D,e.k):null;if(l){e.herr=l.herr;e.vor=l.vor;e.e=l.e}a.orte.push(e)});
   a.orte.sort(function(x,y){return y.n-x.n||x.zelle-y.zelle});a.aus=aus;a.gaeste=gz;a.zuschauer=zu}
  else if(d.teil==='ort'){var B={},S=[0,0,0,0,0,0,0],n=0,nm='';G.forEach(function(g){var h=herkunft(z,g);if(!h||h.o[0]!==(d.zelle|0))return;nm=h.o[4];var r=eintrag(z,D,g,h);n++;
     if(r.p){S[r.p.stand]++;var key=r.rolle==='chef'?'@chef':(r.geb||'?')+(r.rolle==='arbeiter'?'':'@'+r.rolle);B[key]=(B[key]||0)+1}});
   a.ort={zelle:d.zelle|0,k:kVon(z.wg.ans,d.zelle|0),name:nm,n:n,stand:S,berufe:Object.keys(B).map(function(x){return[x,B[x]]}).sort(function(x,y){return y[1]-x[1]||(x[0]<y[0]?-1:1)})}}
  else a.fehler='unbekannter Teil';
  a.ms=Date.now()-t0;return a},function(e){a.fehler=String(e&&e.message||e);return a})}

// ════════════════ Hauptkern: Anzeige ════════════════
var T=null, GEB=null, TL=null, O=null, EL=null, LAGE={reiter:'leute',seite:0,ort:null}, NR=0;
function texte(o){return TL||(TL=Promise.all([o.json('sprache/ledger-en.json'),o.json('daten/gebaeude.json')]).then(function(r){T=r[0].texte;GEB={};
 (r[1].gebaeude||[]).forEach(function(g){GEB[g.id]={name:g.name,beruf:g.beruf||''}});return true},function(e){TL=null;throw e}))}
function tx(k,w){var s=T&&T[k];if(s==null)return O&&O.t?O.t(k,w):k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function e_(s){return O&&O.esc?O.esc(s):String(s)}
function zahl(n){return O&&O.zahl?O.zahl(n):String(n)}
function pname(p){var P=O&&O.P;if(!p||!P)return'?';return p.amt&&P.titelName?P.titelName(p,O.t):P.name(p)}
function herrschaft(e){var H=O&&O.H;return e&&H?H.name(e,O.t):''}
// Beruf: Chef = Vorsteher, Leiter = Meister, Vorarbeiter = Vorarbeiter, sonst der Beruf des Gebäudes (gebaeude.json „beruf“)
// Ohne „beruf“ im Gebäude: „Hand at the Shrine“, „Master of the Shrine“
function berufText(id,rolle){if(rolle==='chef')return tx('ledger.beruf.chef');var g=GEB&&GEB[id],b=g&&g.beruf,n=g?g.name:(id||'?');
 if(!b)return tx(rolle==='kopf'?'ledger.ohne.kopf':rolle==='vorarbeiter'?'ledger.ohne.vor':'ledger.ohne.hand',{geb:n});
 return rolle==='kopf'?tx('ledger.beruf.kopf',{beruf:b}):rolle==='vorarbeiter'?tx('ledger.beruf.vor',{beruf:b}):b}
function beruf(r){return r.p?berufText(r.geb,r.rolle):tx('ledger.unbekannt')}
function berufKey(key){var p=key.split('@');return berufText(p[0],p[1]||'arbeiter')}
function kaufText(K){return K.length?K.map(function(k){return tx('ledger.kauf.'+k)}).join(', '):tx('ledger.kauf.nichts')}
// Infokarte eines Gasts (spiel.js besucherKarte): {name, zeile, mehr, p, laune}
function karte(r){if(!r||!r.p)return null;return{name:pname(r.p),stand:tx('ledger.stand.'+r.p.stand),beruf:beruf(r),ort:r.ort,
 zeile:tx('ledger.karte.zeile',{beruf:beruf(r),ort:r.ort||'?'}),mehr:tx('ledger.karte.mehr',{laune:tx('ledger.laune.'+r.laune),beutel:zahl(r.beutel|0),kauf:kaufText(r.kauf)}),
 herr:r.herr?pname(r.herr):'',p:r.p,laune:r.laune,geb:r.geb||''}}      // GS3b: Person (für die Nahaufnahme, stadtfigur.js) und Laune (Mimik)
function frage(d){d.frage='ledger';return O.kern.leute(d).then(function(a){if(!a)throw new Error('kein Kern');if(a.fehler)throw new Error(a.fehler);return a})}
// Eine Person für die Infokarte (spiel.js), lädt Texte bei Bedarf
function gast(o,kenn){if(AUS)return Promise.resolve(null);O=O||o;return texte(o).then(function(){return o.kern.leute({frage:'ledger',teil:'gast',kenn:kenn})}).then(function(a){return a&&!a.fehler&&a.gast?karte(a.gast):null},function(){return null})}

function stil(){if(document.getElementById('ledgerStil'))return;var s=document.createElement('style');s.id='ledgerStil';
 s.textContent='#ledger .reiter{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0}#ledger .reiter button[aria-pressed=true]{background:var(--blut);color:var(--papier)}'+
  '#ledger .reihe{display:block;width:100%;text-align:left;margin:4px 0;font-size:17px}#ledger .reihe small{display:block;font-size:15px;color:var(--tinte2)}'+
  '#ledger .seiten{display:flex;gap:8px;align-items:center;justify-content:space-between;margin:6px 0}#ledger canvas{image-rendering:pixelated;border:2px solid var(--tinte2);background:var(--papier2);width:100%;max-width:360px}'+
  '#ledger h3{font-family:var(--schrift);font-weight:normal;color:var(--blut);margin:8px 0 2px;font-size:20px}#ledger .witz{font-style:italic;margin:6px 0}';
 document.head.appendChild(s)}
function rahmen(){if(EL)return EL;stil();EL=document.createElement('section');EL.className='papier';EL.id='ledger';EL.hidden=true;
 EL.innerHTML='<div class="kopf"><h2 id="ledgerTitel"></h2><span><button class="knopf klein" data-g="zu" id="ledgerZu"></button></span></div><div class="reiter" id="ledgerReiter"></div><div id="ledgerInhalt"></div>';
 var vor=O.nach||document.getElementById('feld');if(vor&&vor.parentNode)vor.parentNode.insertBefore(EL,vor.nextSibling);else document.body.appendChild(EL);
 EL.addEventListener('click',function(ev){var b=ev.target.closest('[data-g]');if(!b)return;var g=b.dataset.g,v=b.dataset.v;
  if(g==='zu')return zu();if(g==='reiter'){LAGE.reiter=v;LAGE.seite=0;LAGE.ort=null;return zeigen()}if(g==='seite'){LAGE.seite=+v;return zeigen()}
  if(g==='ort'){LAGE.ort=+v;return zeigen()}if(g==='person'){var pr=(LAGE._g||[])[+v];if(pr&&pr.p&&pr.k>=0)personZeigen(pr);return}if(g==='zurueck'){LAGE.ort=null;return zeigen()}
  if(g==='besuch'&&O.stadt){var k=+v;if(k>=0){zu();O.stadt(k)}}});return EL}
function zu(){if(EL)EL.hidden=true;NR++}
function inhalt(h){document.getElementById('ledgerInhalt').innerHTML=h}
function reiter(){var R=['leute','orte','herren'];document.getElementById('ledgerReiter').innerHTML=R.map(function(r){return'<button class="knopf klein" data-g="reiter" data-v="'+r+'" aria-pressed="'+(LAGE.reiter===r)+'">'+e_(tx('ledger.reiter.'+r))+'</button>'}).join('')}
function blaettern(a){if(a.seiten<=1)return'';return'<div class="seiten"><button class="knopf klein" data-g="seite" data-v="'+(a.seite-1)+'"'+(a.seite?'':' disabled')+'>‹</button><span>'+e_(tx('ledger.seite',{s:a.seite+1,n:a.seiten}))+'</span><button class="knopf klein" data-g="seite" data-v="'+(a.seite+1)+'"'+(a.seite+1<a.seiten?'':' disabled')+'>›</button></div>'}
function leute(a){var h='<p class="leise">'+e_(tx('ledger.zahl',{n:zahl(a.zahl)}))+'</p>';LAGE._g=a.gaeste;if(!a.gaeste.length)return h+'<p class="witz">'+e_(tx('ledger.leer'))+'</p>';
 a.gaeste.forEach(function(r,i){var kk=karte(r)||{name:'?',zeile:'',mehr:''},mb=!MAUS&&r.p&&r.k>=0,
   t='<b>'+e_(kk.name)+'</b> · '+e_(kk.beruf||'')+' · '+e_(kk.stand||'')+'<small>'+e_(tx('ledger.von',{ort:r.ort||'?',herr:r.herr?pname(r.herr):tx('ledger.niemand')}))+(r.fern?' '+e_(tx('ledger.fern')):'')+'</small><small>'+e_(kk.mehr)+'</small>';
  h+=mb?'<button class="knopf reihe mitbild" data-g="person" data-v="'+i+'"><canvas class="mini" width="80" height="100" data-gm="'+i+'" aria-hidden="true"></canvas><span>'+t+'</span></button>':'<div class="reihe">'+t+'</div>'});   // GS3c
 return h+blaettern(a)}
// GS3c: Minibilder der gezeigten Seite und Antippen → Profil mit Nahaufnahme in „The Pecking Order“ (stadtansicht.js minibilder/werkzeug/oeffnen, erst bei Bedarf geladen)
var MAUS=AUS||!!(root.location&&/[?&]gs3c?=0/.test(root.location.search||'')), SAL=null;
var SV=(function(){try{var m=/[?&]v=([^&]+)/.exec(root.document&&root.document.currentScript&&root.document.currentScript.src||'');return m?m[1]:''}catch(x){return ''}})();
function sa(){if(root.AT3STADTANSICHT)return Promise.resolve(root.AT3STADTANSICHT);return SAL||(SAL=new Promise(function(ok,no){var s=document.createElement('script');s.src='stadtansicht.js'+(SV?'?v='+SV:'');
 s.onload=function(){ok(root.AT3STADTANSICHT)};s.onerror=function(){SAL=null;no(new Error('stadtansicht.js'))};document.head.appendChild(s)}))}
function sao(){return{kern:O.kern,t:O.t,esc:O.esc,json:O.json,P:O.P,H:O.H,zahl:O.zahl,nach:O.nach,kette:[],herr:'',punkt:null}}
function minis(nr){var G=LAGE._g||[],cv=document.querySelectorAll('#ledgerInhalt canvas.mini[data-gm]');if(MAUS||!cv.length)return;
 sa().then(function(SA){return SA.werkzeug(sao()).then(function(o){if(nr!==NR||!SA.miniAn(o))return;var L=[];cv.forEach(function(c){var r=G[+c.dataset.gm];if(r&&r.p)L.push({cv:c,p:r.p,name:pname(r.p)})});
  return SA.minibilder(o,L,function(){return nr===NR&&EL&&!EL.hidden}).then(function(m){if(root.AT3SPIEL&&root.AT3SPIEL.ledger&&nr===NR)root.AT3SPIEL.ledger.mini=m})})}).catch(function(x){console.warn('Minibilder:',x)})}
function personZeigen(r){return sa().then(function(SA){return SA.werkzeug(sao()).then(function(o){o.k=r.k;o.ort=r.ort||'?';o.herr=r.herr?pname(r.herr):'';o.person=r.p;return SA.oeffnen(o)})}).catch(function(x){console.warn('Pecking Order:',x)})}
function karteZeichnen(a){var c=document.getElementById('ledgerKarte');if(!c||!a.orte.length)return;var x=c.getContext('2d'),W=c.width,H=c.height,px=a.park[0],py=a.park[1],WX=64*9600,m=1,i;
 function dx(o){var d=o.x-px;if(d>WX/2)d-=WX;else if(d<-WX/2)d+=WX;return d}
 a.orte.forEach(function(o){m=Math.max(m,Math.abs(dx(o)),Math.abs(o.y-py)*2)});var s=(Math.min(W,H*2)/2-10)/m,cx=W/2,cy=H/2,max=a.orte[0].n||1;
 x.fillStyle=getComputedStyle(c).backgroundColor||'#e8d9b0';x.fillRect(0,0,W,H);x.lineWidth=1;
 for(i=a.orte.length-1;i>=0;i--){var o=a.orte[i],X=Math.round(cx+dx(o)*s),Y=Math.round(cy+(o.y-py)*s/2);x.strokeStyle=o.fern?'#8a6d4a':'#7a1f1f';x.beginPath();x.moveTo(cx,cy);x.lineTo(X,Y);x.stroke();
  var r=2+Math.round(4*o.n/max);x.fillStyle='#3b2a1e';x.fillRect(X-r,Y-r,r*2,r*2)}
 x.fillStyle='#7a1f1f';x.fillRect(cx-5,cy-5,10,10)}
function orte(a){var h='<p class="leise">'+e_(tx('ledger.summe',{g:zahl(a.gaeste),z:zahl(a.zuschauer),aus:zahl(a.aus),o:zahl(a.orte.length)}))+'</p><canvas id="ledgerKarte" width="360" height="180"></canvas>';
 if(!a.orte.length)return h+'<p class="witz">'+e_(tx('ledger.leer'))+'</p>';
 a.orte.forEach(function(o){h+='<button class="knopf reihe" data-g="ort" data-v="'+o.zelle+'"><b>'+e_(o.name||'?')+'</b> · '+e_(tx('ledger.ortZeile',{n:zahl(o.n),aus:zahl(o.aus)}))+
  '<small>'+e_(o.vor?tx('ledger.vorsteher',{wer:pname(o.vor)}):'')+(o.herr?' · '+e_(tx('ledger.herr',{wer:pname(o.herr)})):'')+(o.fern?' · '+e_(tx('ledger.fern')):'')+'</small></button>'});return h}
function herren(a){var M=new Map(),L=[];a.orte.forEach(function(o){var key=o.e?o.e.u:-1,g=M.get(key);if(!g){g={e:o.e,herr:o.herr,n:0,aus:0,orte:[]};M.set(key,g);L.push(g)}g.n+=o.n;g.aus+=o.aus;g.orte.push(o.name)});
 L.sort(function(x,y){return y.n-x.n});var h='<p class="leise">'+e_(tx('ledger.herrenWitz'))+'</p>';
 L.forEach(function(g){h+='<div class="reihe"><b>'+e_(g.herr?pname(g.herr):tx('ledger.niemand'))+'</b>'+(g.e?' · '+e_(herrschaft(g.e)):'')+'<small>'+e_(tx('ledger.herrZeile',{n:zahl(g.n),aus:zahl(g.aus),orte:g.orte.slice(0,6).join(', ')+(g.orte.length>6?' …':'')}))+'</small></div>'});return h}
function ortDetail(o){var h='<button class="knopf klein" data-g="zurueck">'+e_(tx('ledger.zurueck'))+'</button><h3>'+e_(o.name||'?')+'</h3><p class="leise">'+e_(tx('ledger.ortDa',{n:zahl(o.n)}))+'</p>';
 var B=o.berufe;if(B.length){var top=B[0];h+='<p class="witz">'+e_(tx('ledger.ortWitz',{n:top[1],beruf:berufKey(top[0]),ort:o.name||'?'}))+'</p>';
  B.slice(0,12).forEach(function(b){h+='<div class="reihe">'+e_(b[1]+' × '+berufKey(b[0]))+'</div>'})}
 var S=[];for(var s=1;s<=6;s++)if(o.stand[s])S.push(o.stand[s]+' '+tx('ledger.stand.'+s));if(S.length)h+='<p class="leise">'+e_(S.join(' · '))+'</p>';
 if(o.k>=0&&O.stadt)h+='<button class="knopf" data-g="besuch" data-v="'+o.k+'">'+e_(tx('ledger.besuch',{ort:o.name||'?'}))+'</button>';return h}
function zeigen(){var nr=++NR;reiter();inhalt('<p class="leise">'+e_(tx('ledger.laedt'))+'</p>');var r=LAGE.reiter,q;
 if(LAGE.ort!=null)q=frage({teil:'ort',zelle:LAGE.ort}).then(function(a){return ortDetail(a.ort)});
 else if(r==='leute')q=frage({teil:'liste',seite:LAGE.seite}).then(function(a){if(LAGE.seite>=a.seiten&&a.seiten){LAGE.seite=a.seiten-1}return leute(a)});
 else q=frage({teil:'orte'}).then(function(a){return r==='herren'?herren(a):(LAGE._a=a,orte(a))});
 return q.then(function(h){if(nr!==NR)return;inhalt(h);if(r==='leute'&&LAGE.ort==null)minis(nr);if(r==='orte'&&LAGE.ort==null&&LAGE._a)karteZeichnen(LAGE._a);if(root.AT3SPIEL)root.AT3SPIEL.ledger={reiter:r,ort:LAGE.ort,seite:LAGE.seite}},
  function(x){if(nr!==NR)return;inhalt('<p class="leise">'+e_(String(x&&x.message)==='kein Park'?tx('ledger.keinPark'):tx('ledger.fehler'))+'</p>')})}
// o = {kern, t, esc, json, P, H, zahl, nach, stadt(k), sprich}
function oeffnen(o,reiterWahl){if(AUS)return Promise.resolve(false);O=o;return texte(o).then(function(){rahmen();EL.hidden=false;document.getElementById('ledgerTitel').textContent=tx('ledger.titel');
 document.getElementById('ledgerZu').textContent=tx('ledger.zu');LAGE={reiter:reiterWahl||'leute',seite:0,ort:null};if(EL.scrollIntoView)try{EL.scrollIntoView({block:'nearest'})}catch(x){}
 if(o.sprich)o.sprich(tx('ledger.titel'));return zeigen().then(function(){return true})})}
function knopf(){return T&&T['ledger.knopf']||'The Crowd Ledger'}

var LG={AUS:AUS,SEITE:SEITE,FERN_PROZ:FERN_PROZ,FERN_R:FERN_R,BES_STAND:BES_STAND,STAND_P:STAND_P,anfrage:anfrage,anwesend:anwesend,herkunftGast:herkunftGast,kaeufe:kaeufe,waehle:waehle,
 oeffnen:oeffnen,zu:zu,gast:gast,karte:karte,knopf:knopf,texte:texte,_tx:tx};
if(typeof module!=='undefined'&&module.exports)module.exports=LG;else root.AT3LEDGER=LG;
})(typeof self!=='undefined'?self:this);
