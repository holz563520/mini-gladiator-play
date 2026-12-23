// WAS DIE DATEI TUT: Fremde Schulen fordern den Spieler heraus, Weltkern-Teil (AT3 Schritt AP12, ARENAPARK_FAHRPLAN.md). Oberfläche, Bote und Zettel: herausforderung-ui.js.
// Etwa alle 4 bis 6 Spieltage, erst nach dem ersten eigenen Arenakampf, höchstens eine offene zugleich: Schule s aus Stadt gk will n Mann auf dem Sand von Arena k sehen, für anderthalbfaches Preisgeld.
// Immer freiwillig (E15): Ablehnen und Verfallenlassen ändern nichts außer z.hf (ein spöttischer Brief). Kein Gold, kein Ruhm, kein Angriff, niemand kommt vorbei.
// Annehmen ist der vorhandene Befehl fremdKampf mit dem Feld hf = Nummer (fremdarena.js fragt gilt, meldet angenommen); Reise, Kampf und Heimkehr sind die von AP6.
// Befehle: hfNein {id} ablehnen · hfBrief {id} den Brief einer verfallenen Herausforderung weglegen.
// Auswahl: zuerst wie viele (nie alle freien Leute, höchstens 3), dann die Stufe des schwächsten Manns, der dafür mit müsste (arenaturnier.js stufeFuer), jedes vierte Mal eine darüber, dann eine Arena
//  dieser Stufe in WEIT Tagesreisen (fehlt sie: die nächstniedrigere; gibt es nur schwerere, heute keine). Schulen, deren Leute du getötet hast, kommen zuerst: im eigenen Haus, wenn dessen Stufe passt,
//  sonst mieten sie den Sand einer passenden Arena. Derselbe Tote ist nur einmal ein Grund.
// Frist: letzter Tag zum Losschicken, nicht der Ankunft. So reicht sie immer für die Reise; der Gegner wartet auf dem Sand.
// Spielstand z.hf (wahlweise): {v, n Zähler der Änderungen, nr letzte Nummer, d Tag der nächsten Frage, offen {id, k, s, gk, stufe, n, tag, frist, preis, grund, opfer, st:0, um (Tick, an dem sie kam)}, letzte [höchstens 8, st 1 angenommen, 2 abgelehnt, 3 verfallen],
//  brief Nummer oder 0}. grund: 'rache' (opfer = Nummer des Toten), 'besiegt' (du hast sie geschlagen), 'sieger' (sie haben dich geschlagen), 'ruhm'. Unlesbar = beginnt leer, alte Stände ohne hf laden.
// Kerne: nur Weltkern, kein Math.random. Kosten: ein Blick je Spielstunde, die Suche nur, wenn eine Herausforderung fällig ist, nur in der Nachbarschaft (Regel 14).
// Vorschläge (Regel 11): AB 4 bis 6 Tage, FRIST 3, WEIT 2, Preis × 1,5, Ruhm bei Sieg +2 dazu (fremdarena.js). Notausschalter ?ap12=0 (auch ?ap=0, ?ap6=0, ?ap11=0): keine neuen, eine offene ruht.
// Wiederverwendet: turnierkalender.js (Umkreis), arenastufe.js, arenaturnier.js (Einstufung), fremdarena.js (Zug, Tote, Ruf je Schule), schulen.js (Zahl der Schulen).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]ap(6|11|12)?=0(&|$)/.test(root.location.search||''));
var V=1, TAG=12000, STUNDE=500, WX=614400, AB=4, SPANNE=3, FRIST=3, WEIT=2, VON=8, BIS=17, MAX=8, SALZ=0x1f0a9d, BLOCK=4096, M31=2147483647, GRUND=['rache','besiegt','sieger','ruhm'];
var MOD={};
function lade(g,f){if(root[g])return root[g];if(typeof module!=='undefined'&&module.exports)return MOD[g]||(MOD[g]=require('./'+f));
 if(typeof root.importScripts==='function'){try{root.importScripts(f+((root.location&&root.location.search)||''))}catch(e){return null}}return root[g]||null}
function FA(){return lade('AT3FREMDARENA','fremdarena.js')}
function KAL(){return lade('AT3TURNIERKAL','turnierkalender.js')}
function ATR(){return lade('AT3ARENATURNIER','arenaturnier.js')}
function AS(){return lade('AT3ARENASTUFE','arenastufe.js')}
function GLA(){return lade('AT3GLAD','gladiatoren.js')}
function SU(){return FA()&&lade('AT3STADTFIGUR','stadtfigur.js')&&lade('AT3FREMDARENAUI','fremdarena-ui.js')&&lade('AT3SCHULE','schulen.js')}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function mix(a){a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return(a^a>>>16)>>>0}
function los(z,M,q){return mix(mix((z.wg.seed>>>0)^SALZ^Math.imul(M.nr+1,0x9e3779b1))^mix(Math.imul(M.d+2,0x85ebca77)+Math.imul(q+1,0xc2b2ae3d)))}
function tagVon(z){return Math.floor(z.tick/TAG)}
function welt(z){var A=z.wg&&z.wg.ans;return A&&A.kopf&&A.orte&&A.kanten?{seed:z.wg.seed>>>0,A:A}:null}
function neu(){return{v:V,n:1,nr:0,d:-1,offen:null,letzte:[],brief:0}}
function gekaempft(z){var a=z.gla;return[a.fa,a.ar].some(function(b){return !!(b&&b.buch&&b.buch.erledigt&&Object.keys(b.buch.erledigt).length)})}
function weg(M,st){var o=M.offen;o.st=st;M.letzte.push(o);while(M.letzte.length>MAX)M.letzte.shift();M.offen=null;M.n++}

// ── Auswahl ──
// Heimat wie arenaturnier.js: parknächster Ort und erste Meile vom Tor des Ludus
function heimat(z){var a=z.gla,p=FA()._parkKn(z,a);if(!p)return null;var h=GLA()&&GLA().ludTor&&GLA().ludTor(z)||[a.sx,a.sy],d=Math.abs(h[0]-p.x);if(d>WX/2)d=WX-d;return{k:p.k,m:FA().meile(Math.max(d,Math.abs(h[1]-p.y)))}}
function schulen(w,k){return SU()?SU().zahl(w,k):0}
// Schulen mit Toten durch dich, jüngster Tod zuerst; wer wegen desselben Toten schon da war, nicht noch einmal. L = Arenen im Umkreis (nur Nachbarn kommen)
function raecher(z,M){var F=z.gla.fa,R=[];if(!F)return R;for(var k in F.tot){var T=F.tot[k],D=F.td&&F.td[k]||[],B={};
  T.forEach(function(v,i){var s=Math.floor(v/BLOCK),t=D[i]==null?-1:D[i];if(!B[s]||t>=B[s].t)B[s]={gk:+k,s:s,nr:v%BLOCK,t:t}});for(var s in B)R.push(B[s])}
 return R.filter(function(r){return !M.letzte.some(function(o){return o.gk===r.gk&&o.s===r.s&&o.opfer===r.nr})}).sort(function(a,b){return b.t-a.t||a.gk-b.gk||a.s-b.s})}
function suche(z,M){var w=welt(z),h=w&&KAL()&&ATR()&&AS()&&heimat(z);if(!h)return null;var a=z.gla,S=[],id;
 for(id in a.per)if(FA().frei(z,a,+id)&&(a.per[id].hp==null||a.per[id].hp>=60))S.push({x:ATR().kraft(a.per[id].g),r:ATR().stufeFuer(a.per[id].g),id:+id});if(!S.length)return null;S.sort(function(p,q){return q.x-p.x||p.id-q.id});
 var n=1+los(z,M,1)%Math.max(1,Math.min(3,S.length-1)),ziel=Math.min(5,S[n-1].r+(los(z,M,2)%4===0?1:0)),L=KAL().umkreis(w,h,WEIT).filter(function(x){return x.stufe>0&&schulen(w,x.k)>0}),st,P=[];
 for(st=ziel;st>=1&&!P.length;st--)P=L.filter(function(x){return x.stufe===st});if(!P.length)return null;
 P.sort(function(p,q){return p.k-q.k});var ort=P[los(z,M,3)%P.length],r=raecher(z,M).filter(function(x){return L.some(function(y){return y.k===x.gk})&&x.s<schulen(w,x.gk)})[0],o;
 if(r){var haus=L.filter(function(y){return y.k===r.gk})[0];if(haus.stufe<=ziel&&haus.stufe>=ziel-1)ort=haus;o={k:ort.k,s:r.s,gk:r.gk,grund:'rache',opfer:r.nr}}
 else{var C=[];P.forEach(function(x){for(var s=0,m=schulen(w,x.k);s<m;s++)C.push({k:x.k,s:s})});var letzt=M.letzte[M.letzte.length-1],D=C.filter(function(c){return !letzt||c.k!==letzt.gk||c.s!==letzt.s});if(D.length)C=D;
  var c=C[los(z,M,3)%C.length],B=a.fa&&a.fa.rs&&a.fa.rs[c.k+'.'+c.s];ort=P.filter(function(x){return x.k===c.k})[0];o={k:c.k,s:c.s,gk:c.k,grund:B&&B[0]>=B[1]&&B[0]>0?'besiegt':B&&B[1]>0?'sieger':'ruhm',opfer:-1}}
 o.stufe=ort.stufe;o.n=n;o.tag=tagVon(z);o.frist=o.tag+FRIST;o.preis=Math.round(AS().preis(ort.stufe,n)*FA().HF_FAKTOR);o.st=0;o.um=z.tick;return o}

// einmal je Spielstunde: Frist vorbei? Neue fällig? (nur am Tag, damit der Bote nicht im Dunkeln kommt)
function schritt(z){if(AUS||z.tick%STUNDE||!z.gla||!z.gla.platz)return;var M=z.hf,d=tagVon(z),st=z.tick%TAG/STUNDE;
 if(M&&M.offen){if(d>M.offen.frist){M.brief=M.offen.id;weg(M,3)}return}
 if(st<VON||st>BIS||M&&d<M.d||!gekaempft(z)||!welt(z))return;
 if(!M)M=z.hf=neu();if(M.d<0){M.d=d+1;return}      // nach dem ersten Kampf spricht es sich bis morgen herum
 if(z.gla.fa&&z.gla.fa.zug.some(function(t){return t.hf})){M.d=d+1;return}      // erst die alte Rechnung
 var o=suche(z,M);if(!o){M.d=d+1;return}
 o.id=++M.nr;M.offen=o;M.brief=0;M.d=d+AB+los(z,M,4)%SPANNE;M.n++}

// ── Annehmen (fremdarena.js) ── gilt der Befehl fremdKampf w für die offene Herausforderung?
function gilt(z,w){var o=z.hf&&z.hf.offen;return !AUS&&!!o&&o.id===w.hf&&w.k===o.k&&w.s===o.s&&(w.gk==null?w.k:w.gk)===o.gk&&w.spieltag==null&&w.ids.length===o.n&&tagVon(z)<=o.frist}
function angenommen(z){if(z.hf&&z.hf.offen)weg(z.hf,1)}
var ARTEN={hfNein:function(w){return !!w&&ganz(w.id,1,M31)},hfBrief:function(w){return !!w&&ganz(w.id,1,M31)}};
function befehl(z,art,w){var M=z.hf;if(AUS||!M)return;if(art==='hfNein'&&M.offen&&M.offen.id===w.id)weg(M,2);else if(art==='hfBrief'&&M.brief===w.id){M.brief=0;M.n++}}

// ── Meldung, Fingerabdruck, Spielstand ──
function kopie(x){return JSON.parse(JSON.stringify(x))}
function kurz(z){var M=z.hf;if(AUS||!M)return null;return{n:M.n,heute:tagVon(z),offen:M.offen?kopie(M.offen):null,brief:M.brief?kopie(M.letzte.filter(function(o){return o.id===M.brief})[0]||null):null,letzt:M.letzte.length?kopie(M.letzte[M.letzte.length-1]):null}}
function fz(o,f){[o.id,o.k,o.s,o.gk,o.stufe,o.n,o.tag,o.frist,o.preis,GRUND.indexOf(o.grund),o.opfer,o.st].forEach(f)}
function abdruck(M,f){if(!M)return;f(-1212);f(M.n);f(M.nr);f(M.d);f(M.brief);if(M.offen)fz(M.offen,f);f(M.letzte.length);M.letzte.forEach(function(o){fz(o,f)})}
function stand(M){return M?kopie(M):null}
function ok(o,a,b){return !!o&&ganz(o.id,1,M31)&&ganz(o.k,0,16777215)&&ganz(o.gk,0,16777215)&&ganz(o.s,0,2)&&ganz(o.stufe,1,5)&&ganz(o.n,1,3)&&ganz(o.tag,0,1e9)&&ganz(o.frist,o.tag,1e9)&&ganz(o.preis,0,1e6)&&GRUND.indexOf(o.grund)>=0&&ganz(o.opfer,-1,BLOCK-1)&&ganz(o.st,a,b)&&(o.um==null||ganz(o.um,0,4e15))}
function ausStand(d){if(!d||d.v!==V||!ganz(d.n,0,M31)||!ganz(d.nr,0,M31)||!ganz(d.d,-1,1e9)||!Array.isArray(d.letzte))return null;var M=neu();M.n=d.n;M.nr=d.nr;M.d=d.d;
 M.letzte=kopie(d.letzte.filter(function(o){return ok(o,1,3)}).slice(-MAX));if(ok(d.offen,0,0))M.offen=kopie(d.offen);if(M.letzte.some(function(o){return o.id===d.brief&&o.st===3}))M.brief=d.brief;return M}

var P={ARTEN:ARTEN,AB:AB,SPANNE:SPANNE,FRIST:FRIST,WEIT:WEIT,MAX:MAX,neu:neu,schritt:schritt,befehl:befehl,gilt:gilt,angenommen:angenommen,kurz:kurz,abdruck:abdruck,stand:stand,ausStand:ausStand,_suche:suche,
 aus:function(v){if(v!=null)AUS=!!v;P.AUS=AUS;return AUS}};
P.AUS=AUS;
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3FORDERUNG=P;
})(typeof self!=='undefined'?self:this);
