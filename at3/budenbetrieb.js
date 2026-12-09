// WAS DIE DATEI TUT: Buden mit echter Ware, Wettbude und Zulauf aus den Orten (AT3 Schritt B8 „Arena und Park“, AT3_GEBAEUDE.md 3.5, Neuausrichtung 3.1/7.3/9a).
// Bisher verkauften die Buden des Parks aus dem Nichts, Souvenir Stall, Betting Booth, Fortune Teller und Quack Doctor standen nur herum, und die Zahl der Gäste hing allein
// an der Parkstufe. Jetzt, sobald der Park einen Verwalter hat (z.ek, einkauf.js; ohne ihn bleibt alles wie vorher):
//  · Ware: jede Bude verkauft Portionen aus einem gemeinsamen kleinen Vorrat (wie bad-betrieb.js, nicht in den Lagern). Eine Einheit Marktware reicht für PORT Portionen. Der Verwalter
//    kauft einmal je Spieltag (und sobald eine Bude fertig wird) nach: was nicht mehr für einen Tag reicht, auf VORRAT % eines Tagesbedarfs. Preis = Grundpreis × Marktpreis der
//    Warengruppe im günstigsten der nächsten Orte, der genug hat (höchstens ANTEIL % seines Vorrats), der Kauf senkt dort den Vorrat. Alles ausverkauft: von weit her zum Preis × FERN.
//    Ohne Marktpreise Grundpreis. Keine Rücklage: Ware für die Theke verdient sich selbst zurück. Leere Bude: der Gast geht leer aus (gezählt), murrt aber nicht nach einer weiteren Bude.
//  · Weitere Buden: ein Gast geht bei 70 % seines Besuchs höchstens zu einer davon (wahl): Andenken, Wahrsagerin, Quacksalber, Wettbude (nur mit Kampfgrube oder Rennbahn).
//    Wettbude: 1 Gold Einsatz, GEWINN % gewinnen und bekommen 2 aus der Wettkasse; ist sie leer, gibt es einen Schuldschein. Was über WK_REST liegt, geht jeden Tag an den Park.
//  · Zulauf: die Einwohner der nächsten Orte aus der laufenden Ortsbilanz (Marktkern, mit Wachstum; die Ärmsten zählen halb, nähere Orte mehr) geben einen Faktor
//    ZUL_MIN–ZUL_MAX % auf die Gäste je Spieltag (parkbetrieb.js ziel). Die große Arena behält ihre Zahl (Entscheidung Thomas 21.11.2026).
// Weg der Preise: meld().frage → Hauptkern (markt) → Marktkern einkauf → Befehl einkaufMarkt {bu:1,…} → befehl. Käufe zurück über meld().kauf, Quittung {bu:1,quit}.
// Spielstand im Parkbetrieb (z.pbt.bu), Fingerabdruck; fehlt in alten Ständen, dann beginnt es mit dem ersten Einkauf. Parks im Hintergrund (parks.js): Warenkosten pauschal.
// Kerne: Rechnung nur im Weltkern (Regel 13), je Verkauf fest, je Spieltag höchstens 8 Orte × 12 Waren; nichts wächst mit der Welt (Regel 14). Keine Zeichenarbeit.
// Alle Zahlen Vorschläge (Regel 11). Notausschalter ?b8=0 (alles wie vorher). Texte sprache/buden-en.json.
(function(root){
'use strict';
var STAND=1, M31=2147483647, TAG=12000, WX=614400;
// Warengruppen des Markts, je ein Vertreter für die Preisfrage
var GRP=['puls','beer','water','clay-gladiators','incense','salves'], NG=GRP.length;
// Ware: Kennung, Gruppe (GRP), Grundpreis (daten/waren.json), Portionen je Einheit (Essen und Trinken: 4 × Grundpreis, also ein Viertel des Erlöses für Ware)
var WARE=[['puls',0,1,4],['sausages',0,2,8],['pies',0,3,12],['spit-roasted-ox',0,4,16],['grilled-fish',0,3,12],['beer',1,3,12],['wine',1,10,40],['water',2,1,4],['clay-gladiators',3,2,1],['incense',4,4,16],['salves',5,8,8]], NW=WARE.length;
var BUDE={'stall-porridge':0,'stall-sausage':1,'stall-pie':2,'stall-roast':3,'stall-exotic':3,'stall-fish':4,'stall-beer':5,'stall-wine':6,'stall-water':7,'stall-souvenir':8,'fortune':9,'healer-stall':10};
// Vorschläge (Regel 11)
var MEHR={'stall-souvenir':{p:12,preis:4},'fortune':{p:8,preis:1},'healer-stall':{p:6,preis:2},'betting':{p:20,preis:1}}, REIHE=['stall-souvenir','fortune','healer-stall','betting'];
var VORRAT=150, ANTEIL=50, FERN=2, KUNDEN=150, P_ESSEN=35, P_TRINKEN=45;      // die letzten drei wie parkbetrieb.js
var GEWINN=45, WK_REST=20, ZUL_REF=390, ZUL_JE=15, ZUL_MIN=75, ZUL_MAX=130;   // ZUL_REF: Mittelwert der Welt (Seeds 563520 und 4711), je Verdopplung ZUL_JE % mehr
var PR_ALT=3, ORTE=8, PN=2+2*NG, MAX_KQ=32, KMAX=2048;
var AUS=!!(root.location&&/[?&]b8=0/.test(root.location.search||''));
var KAUF=new Map();      // Gast → Bude (nur Anzeige im Crowd Ledger, nicht im Spielstand)
function h32(seed,a,s){var h=2166136261,i,t=seed+':'+a+':'+s;for(i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function nul(n){var a=[];for(var i=0;i<n;i++)a.push(0);return a}
function plus(a,b){return Math.min(M31,a+b)}
function tagVon(z){return Math.floor(z.tick/TAG)}
function aktiv(z){return !AUS&&!!z&&!!z.ek&&!!z.pbt&&!!z.kb&&!!z.bau}
var GF=['portionen','leer','kosten','mehr','wetten','gewinne','scheine'];      // verkaufte Portionen, leer ausgegangen, Gold für Ware, Gold der weiteren Buden, Einsätze, ausgezahlt, Schuldscheine
function neu(){return{vor:nul(NW),n:-1,wk:0,pr:{},kq:[],knr:1,quit:0,zul:100,ew:-1,ek:null,ges:{portionen:0,leer:0,kosten:0,mehr:0,wetten:0,gewinne:0,scheine:0}}}
function T(z){return z.pbt.bu||(z.pbt.bu=neu())}

// ── Bedarf eines Spieltags in Portionen je Ware: die Buden einer Gruppe werden der Reihe nach voll (wie parkbetrieb.js bude) ──
function bedarf(z,P,gaeste){var D=nul(NW),B=z.kb.bauten;function reihe(L,rest){L.forEach(function(a){var w=BUDE[B[a].id],d=Math.min(KUNDEN,rest);rest-=d;if(w!=null)D[w]+=d})}
 reihe(P.bud.essen,Math.ceil(gaeste*P_ESSEN/100));reihe(P.bud.trinken,Math.ceil(gaeste*P_TRINKEN/100));
 REIHE.forEach(function(id){if(BUDE[id]!=null)reihe(P.mehr.filter(function(a){return B[a].id===id}),Math.ceil(gaeste*MEHR[id].p/100))});return D}
// Günstigster Ort für m Einheiten der Gruppe g: [Faktor, Zelle oder -1]
function markt(z,t,tag,g,m){var b=null,da=false,HK=root.AT3KONTOR||(typeof module!=='undefined'&&module.exports?require('./handelskontor.js'):null);Object.keys(t.pr).forEach(function(k){var x=t.pr[k];if(x.tag<tag-PR_ALT)return;da=true;if(!(x.p[g]>0)||x.v[g]*ANTEIL<m*100)return;var p=HK&&HK.vertrag(z,+k)?Math.min(1,x.p[g]):x.p[g];if(!b||p<b[0])b=[p,+k]});      // B10: Handelsvertrag

 return b||[da?FERN:1,-1]}
// Einkauf: einmal je Spieltag (einkauf.js) und wenn eine Bude dazukommt (schritt). Gibt die Kosten zurück und zieht sie selbst ab.
function einkauf(z,P,gaeste){if(!aktiv(z))return 0;var t=T(z),D=bedarf(z,P,gaeste),M=nul(NW),tag=tagVon(z),kosten=0,arm=0,fern=0,w;
 for(w=0;w<NW;w++){var W=WARE[w];if(!D[w]||t.vor[w]>=D[w])continue;var m=Math.ceil((D[w]*VORRAT/100-t.vor[w])/W[3]);if(m<=0)continue;
  var o=markt(z,t,tag,W[1],m),je=W[2]*o[0],kann=Math.floor((z.bau.gold-kosten)/je);if(kann<m){m=Math.max(0,kann);arm=1}if(!m)continue;
  kosten+=Math.ceil(m*je);if(kosten>z.bau.gold){kosten-=Math.ceil(m*je);arm=1;continue}
  if(o[1]>=0){t.pr[o[1]].v[W[1]]=Math.max(0,t.pr[o[1]].v[W[1]]-m);t.kq.push([t.knr++,o[1],w,m]);if(t.kq.length>MAX_KQ)t.kq.shift()}else if(o[0]>1)fern=1;
  M[w]=m;t.vor[w]+=m*W[3]}
 if(kosten){z.bau.gold-=kosten;z.bau.zaehler++;t.ges.kosten=plus(t.ges.kosten,kosten)}
 if(kosten||arm||!t.ek)t.ek={tag:tag,k:kosten,arm:arm,fern:fern};
 return kosten}
// Wettkasse abrechnen (je Spieltag): gibt das Gold für den Park zurück
function wettkasse(t){var g=Math.max(0,t.wk-WK_REST);t.wk-=g;return g}
// Je Sekunde (parkbetrieb.js): neue Bude fertig → gleich Ware holen
function schritt(z,P,gaeste){if(!aktiv(z))return;var n=P.bud.essen.length+P.bud.trinken.length+P.mehr.length,t=z.pbt.bu;if(!n&&!t)return;t=T(z);if(t.n===n)return;var mehr=n>t.n;t.n=n;if(mehr&&gaeste){var k=einkauf(z,P,gaeste);if(k>0&&z.ek){z.ek.gold+=k;z.ek.zaehler++}}}

// ── Verkauf ── hat die Bude noch eine Portion? (ohne Verwalter und für Latrinen immer ja)
function hat(z,id){if(!aktiv(z))return true;var w=BUDE[id];return w==null||T(z).vor[w]>0}
function nimm(z,id){if(!aktiv(z))return;var w=BUDE[id],t;if(w==null)return;t=T(z);if(t.vor[w]>0){t.vor[w]--;t.ges.portionen=plus(t.ges.portionen,1)}}
function leer(z){if(aktiv(z)){var t=T(z);t.ges.leer=plus(t.ges.leer,1)}}
// Zu welcher der weiteren Buden will der Gast? Index in kb.bauten oder -1 (fest aus Seed und Gast, auch parkgaeste.js fragt so)
function wahl(z,P,id){if(!aktiv(z)||!P.mehr.length)return -1;var r=h32(z.seed>>>0,id,'x')%100,s=0,B=z.kb.bauten;
 for(var i=0;i<REIHE.length;i++){s+=MEHR[REIHE[i]].p;if(r>=s)continue;if(REIHE[i]==='betting'&&!P.attr.some(function(a){return B[a].id==='fighting-pit'||B[a].id==='racetrack'}))return -1;
  var L=P.mehr.filter(function(a){return B[a].id===REIHE[i]});return L.length?L[id%L.length]:-1}return -1}
// Gast an der weiteren Bude a (Kapazität prüft parkbetrieb.js): Gold für die Parkkasse
function mehr(z,a,id){if(!aktiv(z))return 0;var b=z.kb.bauten[a],t=T(z),e=MEHR[b.id];if(!e)return 0;
 if(b.id==='betting'){t.ges.wetten=plus(t.ges.wetten,1);t.wk=plus(t.wk,1);merk(id,'bet');if(h32(z.seed>>>0,id,'w')%100<GEWINN){if(t.wk>=2){t.wk-=2;t.ges.gewinne=plus(t.ges.gewinne,1);merk(id,'bet.won')}else{t.ges.scheine=plus(t.ges.scheine,1);merk(id,'bet.iou')}}return 0}
 if(!hat(z,b.id)){leer(z);return 0}nimm(z,b.id);t.ges.mehr=plus(t.ges.mehr,e.preis);merk(id,b.id==='stall-souvenir'?'souvenir':b.id==='fortune'?'fortune':'quack');return e.preis}
function merk(id,c){KAUF.delete(id);KAUF.set(id,c);if(KAUF.size>KMAX)KAUF.delete(KAUF.keys().next().value)}
function kauf(id){return KAUF.get(id)||null}

// ── Zulauf aus den Orten ──
function orte(z){var O=z.gla&&z.gla.orte;return O&&O.length?O.slice(0,ORTE):[]}
function zulauf(z){var b=aktiv(z)&&z.pbt.bu?z.pbt.bu.zul:100,F=aktiv(z)&&z.pbt.fw?(root.AT3FREIWILLIGE||(typeof module!=='undefined'&&module.exports?require('./freiwillige.js'):null)):null;return F?Math.round(b*F.zulaufPark(z)/100):b}      // B19: Ruf aus den Auftritten der Freiwilligen je Herkunftsort (90–110 %)
function zulRechnen(z,t){var O=orte(z),s=0,da=0;O.forEach(function(o,i){var x=t.pr[o[0]];if(x&&x.ew>=0){da++;s+=x.ew*(ORTE-i)/ORTE}});if(!da)return;
 t.ew=Math.round(s);t.zul=Math.max(ZUL_MIN,Math.min(ZUL_MAX,Math.round(100+ZUL_JE*Math.log(Math.max(1,s)/ZUL_REF)/Math.LN2)))}

// ── Befehl einkaufMarkt {bu:1, tag, l} bzw. {bu:1, quit} (einkauf.js reicht durch). l je Ort: Zelle, Einwohner, Preisfaktor je Gruppe, Vorrat je Gruppe ──
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function Z(v){return typeof v==='number'&&isFinite(v)&&v>=-1&&v<=1e9}
function ok(w){if(w.quit!=null)return G(w.quit,0,M31);return G(w.tag,0,M31)&&Array.isArray(w.l)&&w.l.length%PN===0&&w.l.length<=PN*ORTE&&w.l.every(Z)}
function befehl(z,w){if(!aktiv(z))return;var t=T(z);if(w.quit!=null){t.quit=Math.max(t.quit,w.quit);while(t.kq.length&&t.kq[0][0]<=t.quit)t.kq.shift();return}
 var da={};orte(z).forEach(function(o){da[o[0]]=1});Object.keys(t.pr).forEach(function(k){if(!da[k])delete t.pr[k]});
 for(var i=0;i+PN<=w.l.length;i+=PN){var k=w.l[i];if(!da[k])continue;t.pr[k]={tag:w.tag,ew:Math.round(w.l[i+1]),p:w.l.slice(i+2,i+2+NG),v:w.l.slice(i+2+NG,i+PN)}}
 zulRechnen(z,t)}
// Meldung an den Hauptkern (in der Einkaufsmeldung)
function meld(z){if(!aktiv(z)||!z.pbt.bu)return null;var t=z.pbt.bu,tag=tagVon(z),O=orte(z);
 return{tag:tag,vor:t.vor.slice(),zul:t.zul,ew:t.ew,wk:t.wk,n:t.n,ges:Object.assign({},t.ges),ek:t.ek?Object.assign({},t.ek):null,ort:O.length?O[0][4]:'',
  kd:z.kb.bauten.map(function(b,a){return z.pbt.kd[a]|0}),frage:O.filter(function(o){var x=t.pr[o[0]];return !x||x.tag<tag}).map(function(o){return o[0]}),kauf:t.kq.map(function(q){return[q[0],q[1],WARE[q[2]][0],q[3]]})}}

// ── Spielstand (im Parkbetrieb; kaputt = verworfen, Vorrat beginnt neu) ──
function stand(t){if(!t)return null;return{format:STAND,vor:t.vor.slice(),n:t.n,wk:t.wk,knr:t.knr,quit:t.quit,zul:t.zul,ew:t.ew,kq:t.kq.map(function(q){return q.slice()}),
 pr:Object.keys(t.pr).map(function(k){var x=t.pr[k];return[+k,x.tag,x.ew].concat(x.p,x.v)}),ek:t.ek?[t.ek.tag,t.ek.k,t.ek.arm,t.ek.fern]:null,ges:GF.map(function(f){return t.ges[f]})}}
function L(a,n,lo){return Array.isArray(a)&&a.length===n&&a.every(function(v){return G(v,lo||0,M31)})}
function ausStand(d){if(!d||d.format!==STAND||!L(d.vor,NW)||!L(d.ges,GF.length)||!G(d.n,-1,255)||!G(d.wk,0,M31)||!G(d.knr,1,M31)||!G(d.quit,0,M31)||!G(d.zul,ZUL_MIN,ZUL_MAX)||!G(d.ew,-1,M31))return null;
 if(!Array.isArray(d.kq)||d.kq.length>MAX_KQ||!d.kq.every(function(q){return L(q,4)&&q[2]<NW})||!Array.isArray(d.pr)||d.pr.length>ORTE*2||!d.pr.every(function(x){return Array.isArray(x)&&x.length===3+2*NG&&G(x[0],0,M31)&&G(x[1],0,M31)&&x.slice(2).every(Z)}))return null;
 if(d.ek!==null&&!L(d.ek,4))return null;var t=neu();t.vor=d.vor.slice();t.n=d.n;t.wk=d.wk;t.knr=d.knr;t.quit=d.quit;t.zul=d.zul;t.ew=d.ew;t.kq=d.kq.map(function(q){return q.slice()});
 d.pr.forEach(function(x){t.pr[x[0]]={tag:x[1],ew:x[2],p:x.slice(3,3+NG),v:x.slice(3+NG)}});t.ek=d.ek?{tag:d.ek[0],k:d.ek[1],arm:d.ek[2],fern:d.ek[3]}:null;GF.forEach(function(f,i){t.ges[f]=d.ges[i]});return t}
function abdruck(t,f){if(!t)return;f(-2801);t.vor.forEach(f);f(t.n);f(t.wk);f(t.zul);f(t.knr);GF.forEach(function(k){f(t.ges[k])})}

// ── Hauptkern: Preisfrage, Zeilen in Goods, Karte einer Bude ──
var MT={tag:-1,lauf:0,quit:0}, TX=null;
function hole(json){if(!TX&&!hole.l)hole.l=json('sprache/buden-en.json').then(function(j){TX=j},function(){hole.l=null})}
function frage(bu,kern,karte){if(!bu||!karte||!karte.einkaufPreise)return;
 if(bu.kauf.length&&karte.einkaufKauf){var l=[],q=MT.quit;bu.kauf.forEach(function(k){if(k[0]>MT.quit){l.push(k[1],k[2],k[3]);q=Math.max(q,k[0])}});if(!l.length||karte.einkaufKauf(l)){MT.quit=q;kern.befehl('einkaufMarkt',{bu:1,quit:q})}}
 if(!bu.frage.length||MT.lauf||MT.tag===bu.tag)return;var tg=MT.tag=bu.tag;MT.lauf=1;
 karte.einkaufPreise(bu.frage,GRP).then(function(a){MT.lauf=0;if(!a||!a.preise||!a.preise.length)return;var l=[];
  a.preise.slice(0,ORTE).forEach(function(x){l.push(x.zelle,x.ew==null?-1:x.ew);x.p.forEach(function(p,i){l.push(x.g[i]<0?0:p)});x.v.forEach(function(v){l.push(+v||0)})});kern.befehl('einkaufMarkt',{bu:1,tag:tg,l:l})},function(){MT.lauf=0})}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function t_(k,o){var s=TX&&TX[k]!=null?TX[k]:'';return String(s).replace(/\{(\w+)\}/g,function(m,n){return o&&o[n]!=null?o[n]:m})}
function ekZeile(bu){var e=bu.ek;return e?t_(e.arm?'ek.arm':!e.k?'ek.nichts':e.fern?'ek.fern':'ek.kauf',{k:e.k,tag:e.tag+1}):''}
function zulZeile(bu){return bu.ew<0?'':t_(bu.zul>105?'zul.viel':bu.zul<95?'zul.wenig':'zul.mittel',{p:bu.zul,ew:bu.ew,ort:bu.ort||'?'})}
function zeile(bu,T0){if(T0)TX=T0;if(!bu||!TX)return'';var S=[],i;for(i=0;i<NW;i++)if(bu.vor[i])S.push(t_('ware.'+WARE[i][0])+' '+bu.vor[i]);
 var R=['<b>'+esc(t_('titel'))+'</b> '+esc(S.length?S.join(' · '):t_('leer')),esc(ekZeile(bu)),esc(t_('zahlen',{n:bu.ges.portionen,l:bu.ges.leer,k:bu.ges.kosten,m:bu.ges.mehr})),esc(zulZeile(bu))];
 return R.filter(Boolean).map(function(r){return'<p class="leise">'+r+'</p>'}).join('')}
// Karte einer Bude (id aus kb.bauten, A = Stellen aller Buden dieser Art)
function karte(bu,id,A,T0){if(T0)TX=T0;if(!bu||!TX||!TX['name.'+id])return null;var w=BUDE[id],z1=t_('name.'+id),z2=t_('info.'+id),z3=id==='betting'?t_('wetten',{n:bu.ges.wetten,g:bu.ges.gewinne,s:bu.ges.scheine,k:bu.wk}):w==null?'':bu.vor[w]?t_('vorrat',{n:bu.vor[w],w:t_('ware.'+WARE[w][0])}):t_('ausverkauft',{w:t_('ware.'+WARE[w][0])}),
  z4=t_('heute',{n:A.reduce(function(s,a){return s+(bu.kd[a]|0)},0)});return{html:'<b>'+esc(z1)+'</b><br>'+esc(z2)+[z3,z4,w==null?'':ekZeile(bu)].filter(Boolean).map(function(s){return'<br><span class="leise">'+esc(s)+'</span>'}).join(''),text:z1+'. '+z2+' '+z3}}

var BU={STAND:STAND,GRP:GRP,WARE:WARE,BUDE:BUDE,MEHR:MEHR,REIHE:REIHE,PN:PN,ORTE:ORTE,VORRAT:VORRAT,FERN:FERN,GEWINN:GEWINN,WK_REST:WK_REST,ZUL_MIN:ZUL_MIN,ZUL_MAX:ZUL_MAX,ZUL_REF:ZUL_REF,
 aktiv:aktiv,neu:neu,bedarf:bedarf,einkauf:einkauf,wettkasse:wettkasse,schritt:schritt,hat:hat,nimm:nimm,leer:leer,wahl:wahl,mehr:mehr,kauf:kauf,zulauf:zulauf,ok:ok,befehl:befehl,meld:meld,
 stand:stand,ausStand:ausStand,abdruck:abdruck,hole:hole,frage:frage,zeile:zeile,karte:karte,aus:function(a){if(a!=null)AUS=!!a;return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=BU;else root.AT3BUDEN=BU;
})(typeof self!=='undefined'?self:this);
