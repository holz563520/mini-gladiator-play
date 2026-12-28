// WAS DIE DATEI TUT: Der Marktstand verkauft ausgemusterte Waffen, Schilde und Rüstung aus der Waffenkammer (AT3 Schritt WK1, WAFFENKAMMER_FAHRPLAN.md). Nur Rechnung, nichts zu sehen.
// Spielstand z.wv (optional): {teile:[{s:Stück, preis, seit}], kunden:[Kunden des Tages], tag, log, tage, erl, lt}. Ein Stück liegt immer entweder in der Kammer (z.wk, waffen.js)
// oder hier am Stand, nie in beiden: standHin nimmt es mit waffen.js raus aus der Kammer, standZurueck legt es mit rein zurück, ein Kauf streicht es ganz.
// Kunden (seit MV1, MARKT_FAHRPLAN.md): echte Bewohner anderer Städte, die marktreise.js über die Weltkarte schickt. Wer ankommt, meldet sich mit kommt() an, kauft zu seiner Stunde,
// solange er wirklich am Markt ist, und zahlt nie mehr, als er hat (beutel). Nur mit ?mv1=0 (oder ?mv=0) gelten wieder die Kunden aus WK1:
// Kunden: 3 bis 6 je Spieltag zu festen Stunden, nur aus Welt-Seed und Tag (kein Math.random). Jeder kauft 1 bis 3 Stücke nach seinem Geschmack oder geht mit einem Spruch.
// Preis: 1.0-Listenpreis (waffen.js preis) × Zustand × Arbeitsqualität × 35–55 % (je Kunde) × Aufschlag für Geschichte (Stufe aus waffengeschichte.js). preis am Stück = Schätzung bei 45 %.
// MV12 (MARKT_FAHRPLAN.md): Es wird gefeilscht. Der Schätzpreis steht auf dem Schild; was der Kunde für alles zusammen bezahlt, rechnet feilschen.js (kauf.handel: Schild, Preis, Ausgang, Gebote). Die 35–55 % je
// Kunde gelten nur noch mit ?mv12=0. Das Gespräch dazu zeigt ludus/feilschszene.js. Platzt der Handel, bleibt die Ware liegen. Im Protokoll stehen sch (Schild) und gold (bezahlt) je Stück nebeneinander.
// MV6 (souvenirs.js): Fans (Art 'fan', mit Liebling k.fav) nehmen nur, was ihr Liebling wirklich in einen Kampf trug, zum Fanpreis (Schild × 2 bis 4). Findet er nichts, schwindelt Vera manchmal (k.sw);
// dann steht es auf dem Echtheitszettel (Protokoll q.zt). Mit ?mv6=0 findet ein Fan nichts.
// Lumpensammler: jeden dritten Tag, wenn mehr als 40 Stücke warten, bis zu 200 der schlechtesten ohne Geschichte für 25 %.
// Gewöhnliche Ware bringt immer weniger, als der Schmied nimmt (schmied.js preis: 90 %), unter Stufe 3 also nie Gewinn (55 % × 1,6 = 88 %). Gold geht in z.bau.gold.
// Sammelauswahl (Tag everything weaker, Keep the best, Tag all looted) lässt Geschütztes aus: Geschichte ab Stufe 1, Boss-Waffen, Festgehaltenes, In Rente (z.wk.ruhe, WK0), Getragenes.
// Einzeln geht alles; Getragenes wird dem Mann abgenommen, außer er ist unterwegs oder kämpft gleich (waffen.js nimm).
// Regale kommen aus waffenkammer.js (AT3KAMMER.regalVon, WK0), solange es fehlt eine eigene Ersatzzuordnung je Sorte (links und rechts zusammen).
// Kerne: nur Weltkern. Kosten: ein Blick je Spielstunde, Arbeit nur zur Stunde eines Kunden (je Kunde ein Durchgang über die Ware, höchstens 10.000 Stücke).
// NA12 (NACHTARBEIT_FAHRPLAN.md): Was ein echter Käufer mitnimmt, wird im Ganzen aufgehoben (wv.auf = [[Kauftag, Stück]], optional, höchstens MAX_AUF, zuerst fällt Altes ohne Geschichte weg). Holt es der Nachttrupp zurück,
// kommt genau dieses Stück heim, mit Zustand, Verbesserungen und Geschichte: aufgehoben(z, Kennung) → Stück oder null, vergiss(z, Kennung). Gerechnet wird damit sonst nirgends, darum nicht im Fingerabdruck.
// Notausschalter ?wk=0 und ?wk1=0: ruht, die Ware bleibt im Spielstand liegen.
(function(root){
'use strict';
var MOD={};function mod(g,f){if(root[g])return root[g];if(MOD[g])return MOD[g];try{if(typeof module!=='undefined'&&module.exports)return MOD[g]=require('./'+f);if(typeof root.importScripts==='function'){root.importScripts(f+((root.location&&root.location.search)||''));return root[g]||null}}catch(e){}return null}
function WAF(){var w=mod('AT3WAFFEN','waffen.js');return w&&!w.AUS?w:null}
function GES(){var g=mod('AT3GESCHICHTE','waffengeschichte.js');return g&&!g.AUS?g:null}
function KAM(){return root.AT3KAMMER||(KAM.n++<1?mod('AT3KAMMER','waffenkammer.js'):null)}KAM.n=0;      // WK0, nur einmal versuchen
function MR(){var m=mod('AT3MARKTREISE','marktreise.js');return m&&!m.AUS?m:null}      // MV1
function BAU(){return mod('AT3BAU','bau.js')}
function FEI(){var f=mod('AT3FEILSCHEN','feilschen.js');return f&&!f.AUS?f:null}      // MV12
function SOU(){var f=mod('AT3SOUVENIRS','souvenirs.js');return f&&!f.AUS?f:null}      // MV6
var AUS=!!(root.location&&/[?&]wk1?=0\b/.test(root.location.search||''));
var STAND=1,TAG=12000,STUNDE=500,M31=2147483647,MAX=10000,MAX_LOG=60,MAX_TAGE=30,MAX_AUF=600;
var VON=35,BIS=55,MITTE=45,AUF=[1,1.2,1.6,2.5,4,8],LUMP_AB=40,LUMP_N=200,LUMP_PCT=25,LUMP_TAGE=3,LUMP_STUNDE=17,ERSTE=7,LETZTE=19;
// Kundenarten: Gewicht, Stücke 1 bis max. Die Witwe kommt nur, wenn ein Stück am Stand einen gefallenen Träger hat.
var ARTEN_K=[['bauer',24,1],['soeldner',24,1],['ehemann',14,1],['witwe',10,1],['schule',16,3],['sammler',12,2]];
var KLINGE={dagger:1,short:1,gladius:1,long:1,greatsword:1},BAUER={club:1,axe:1};
// Vorschläge (Regel 11). sk = Schlüssel für die Texte in WK5, spruch = englischer Standardtext
var SPRUCH={
 bauer:['“It’s for the cow.”','“Sharp enough for a turnip. Or a neighbour.”'],
 soeldner:['“The last one broke. In a friend.”','“Does it come with the previous owner’s luck? No? Good.”'],
 ehemann:['“Do you have one that looks like an accident?”','“Small. Quiet. For… cheese.”'],
 witwe:['“He still owes me rent. I’ll take the sword.”','“That was his. He’d want me to have it. I’d want it more.”'],
 schule:['“Any of these come without the dent? No? Discount, then.”','“Our boys break everything. Even the cheap ones.”'],
 sammler:['“Fourteen kills? And you cleaned it? Idiot.”','“The stains are the provenance.”'],
 lump:['“Rust is just metal with experience.”','“I’ll take the lot. Don’t ask where it goes.”'],
 geplatzt:['“Keep it. May it rust in peace.”','“I’ve been robbed by professionals. They were cheaper.”','“At that price it should come with a horse.”'],
 nichts:['“Nothing here would kill a chicken.”','“I’ve seen better at a funeral.”','“Is this a shop or a grave?”'],
 fan:['“He touched this. HE TOUCHED THIS.”','“I’ll never use it. I’ll just look at it. A lot.”'],      // MV6
 trauer:['“It still smells of him. Sand and bad decisions.”','“He’d want me to have it. He never said so. He was busy dying.”']};
var VOR=['Marcus','Gaius','Lucius','Titus','Quintus','Sextus','Decimus','Aulus','Servius','Gnaeus','Spurius','Tiberius','Publius','Manius','Vibius','Opiter'];
var BEI=['the Thrifty','the Damp','the Unpaid','Halfnose','the Bereaved','Slowcoin','the Late','Bentspoon','the Twice-Widowed','Mudfoot','the Honest (allegedly)','Tallow','Grimjaw','the Elder','Nobody','Cheapside'];
var FRAU=['Fulvia','Tertia','Livia','Cornelia','Aurelia','Claudia','Vipsania','Calpurnia'];

function kopie(x){return JSON.parse(JSON.stringify(x))}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function Z(v,a,b){return typeof v==='number'&&isFinite(v)&&v>=a&&v<=b}
function tagVon(z){return Math.floor(z.tick/TAG)}
function seedVon(z){return(z.wg?z.wg.seed:z.seed)|0}
// Zufall: eigener Strom je Tag und Kunde aus dem Welt-Seed
function strom(z,tag,n){var h=0x811c9dc5;[seedVon(z),tag|0,n|0,0x57a4d].forEach(function(v){h=Math.imul(h^v,0x01000193);h=Math.imul(h^h>>>15,0x85ebca6b);h^=h>>>13});
 return function(){h=h+0x6D2B79F5|0;var t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function neu(){return{teile:[],kunden:[],tag:-1,log:[],tage:[],erl:0,lt:-LUMP_TAGE,z:0}}
function wvVon(z){return z.wv||(z.wv=neu())}

// ── Werte ──
function zustand(s){return Math.max(0,Math.min(1,s.durability/(s.maxDurability||1)))}
function stufe(s){var H=GES();return H&&s.story?H.stufe(s.story.kills|0):0}
function kills(s){return s.story?s.story.kills|0:0}
// Grundwert bei 100 %: Listenpreis × Zustand × Arbeitsqualität × Aufschlag. Bezahlt wird ein Teil davon (Prozent des Kunden).
function grund(s,mitGeschichte){var W=WAF();if(!W)return 0;return W.preis(s)*zustand(s)*(1+(s.forgeQuality||0))*(mitGeschichte?AUF[stufe(s)]:1)}
function zahl(s,pct,mitGeschichte){return Math.max(1,Math.floor(grund(s,mitGeschichte)*pct/100))}
function schaetzung(s){return zahl(s,MITTE,true)}
// Stärke wie in der Kammer: wert (waffen.js) im Verhältnis zum einfachen Stück derselben Sorte in gutem Zustand = 100
var REF={};function power(s){var W=WAF();if(!W)return 0;var k=s.kind+'/'+s.def+'/'+(s.material||''),r=REF[k];
 if(!r){r=REF[k]=W.wert({kind:s.kind,def:s.def,q:0,durability:100,maxDurability:100,material:s.material,up:{sharp:0,durable:0,balance:0,penetration:0}})||1}return Math.round(W.wert(s)/r*100)}
// Ersatz für waffenkammer.js regalVon (WK0): je Sorte ein Regal, links und rechts zusammen
function regal(s){var K=KAM();if(K&&K.regalVon)return K.regalVon(s);return s.kind==='armor'?String(s.def).replace(/^(left|right)/,''):s.def}
function kurz(s,wk){var K=KAM();if(K&&K.kurz)try{return K.kurz(s,wk)}catch(e){}
 var h=s.story||{};return{id:s.id,def:s.def,kind:s.kind,q:s.q,mat:s.material||'',power:power(s),zustand:Math.round(zustand(s)*100),kills:kills(s),stufe:stufe(s),name:h.name||'',src:s.src||'',pid:0,marke:0}}

// ── Was in der Kammer geschützt ist (Sammelknöpfe lassen es aus) ──
function traegerVon(wk){var T={};for(var p in wk.trag)for(var k in wk.trag[p])T[wk.trag[p][k]]=[+p,k];return T}
function geschuetzt(wk,s){return s.src==='boss'||!!(WAF()&&WAF().ehrenpreis&&WAF().ehrenpreis(s))||!!(WAF()&&WAF().ehre&&WAF().ehre(s))||!!wk.fest[s.id]||!!(wk.ruhe&&wk.ruhe[s.id])||stufe(s)>=1||kills(s)>=(WAF()&&WAF().STUFE1||5)}
// Sammelauswahl, dieselbe Regel für Vorschau (auswahl) und Befehl (standHin). art: 'schwaecher' (alles freie, schwächer als id), 'beste' (alles außer den n besten), 'beute' (alles Erbeutete)
// Rückgabe {ids, n, gold}: gold = geschätzter Erlös bei 45 %
function auswahl(z,w){var W=WAF(),wk=z.wk,R={ids:[],n:0,gold:0};if(AUS||!W||!wk||!w)return R;var T=traegerVon(wk),L=[],ref=null;
 if(w.art==='schwaecher'){ref=W.stueck(z,w.id);if(!ref)return R}
 var rg=w.regal!=null?String(w.regal):ref?regal(ref):null;
 wk.teile.forEach(function(s){if(T[s.id]||(rg!=null&&regal(s)!==rg))return;L.push({s:s,w:W.wert(s)})});
 L.sort(function(a,b){return b.w-a.w||(a.s.id<b.s.id?-1:a.s.id>b.s.id?1:0)});
 var n=G(w.n,0,MAX)?w.n:10,rw=ref?W.wert(ref):0;
 L.forEach(function(e,i){var s=e.s;if(geschuetzt(wk,s))return;
  if(w.art==='schwaecher'&&!(e.w<rw))return;if(w.art==='beste'&&i<n)return;if(w.art==='beute'&&s.src!=='loot')return;
  R.ids.push(s.id);R.gold+=schaetzung(s)});
 R.n=R.ids.length;return R}

// ── Ware hin und zurück ──
// Ein Stück zum Stand. '' = ok, sonst Grund. Getragenes: dem Mann abnehmen (waffen.js nimm prüft unterwegs und Kampf)
function hin(z,id,T){var W=WAF(),wv=wvVon(z),s=W.stueck(z,id);if(!s)return 'gone';if(W.ehrenpreis&&W.ehrenpreis(s))return 'prize';if(wv.teile.length>=MAX)return 'full';var t=T[id];
 if(t){if(!W.nimm(z,t[0],t[1]))return 'away';delete T[id]}
 if(z.wk.fest)delete z.wk.fest[id];if(z.wk.ruhe)delete z.wk.ruhe[id];
 s=W.raus(z,id);if(!s)return 'gone';var p={s:s,preis:schaetzung(s),seit:z.tick};wv.teile.push(p);return ''}
function zurueck(z,id){var W=WAF(),wv=z.wv;if(!wv)return 'gone';for(var i=0;i<wv.teile.length&&wv.teile[i].s.id!==id;)i++;var p=wv.teile[i];if(!p)return 'gone';
 if(z.wk&&z.wk.teile.length>=W.MAX)return 'full';      // sonst ginge das schlechteste Stück der Kammer für 42 % weg
 var r=W.rein(z,p.s);if(r!==id){if(r)W.raus(z,r);return 'full'}wv.teile.splice(i,1);return ''}

// ── Kunden des Tages ──
function ort(z,r){var O=z.gla&&z.gla.orte;if(!O||!O.length)return 'the next village';var n=Math.min(O.length,8),s=n*(n+1)/2,x=Math.floor(r()*s),k=0;while(x>=n-k){x-=n-k;k++}return String(O[k][4]||'the next village')}
function name(r,art){var v=art==='witwe'?FRAU[Math.floor(r()*FRAU.length)]:VOR[Math.floor(r()*VOR.length)];return v+' '+BEI[Math.floor(r()*BEI.length)]}
// Die Liste entsteht am Morgen: Zeiten fest, Wünsche und Käufe erst zur Stunde des Kunden (dann liegt da, was der Spieler bis dahin hingelegt hat)
function planen(z,wv,d){var r=strom(z,d,0),n=3+Math.floor(r()*4),U=[],K=[],i;
 for(i=0;i<n;i++)U.push(ERSTE*STUNDE+Math.floor(r()*((LETZTE-ERSTE)*STUNDE)));U.sort(function(a,b){return a-b});
 for(i=0;i<n;i++){var q=strom(z,d,i+1),S=0,j;ARTEN_K.forEach(function(a){S+=a[1]});var x=q()*S;for(j=0;j<ARTEN_K.length-1&&x>=ARTEN_K[j][1];j++)x-=ARTEN_K[j][1];
  var A=ARTEN_K[j];K.push({nr:i+1,art:A[0],name:name(q,A[0]),ort:ort(z,q),um:d*TAG+U[i],pct:VON+Math.floor(q()*(BIS-VON+1)),max:1+Math.floor(q()*A[2]),bud:A[0]==='soeldner'?100+Math.floor(q()*2900):0,sp:Math.floor(q()*2),kam:-1,kauft:[],gold:0,sk:''})}
 if(d-wv.lt>=LUMP_TAGE)K.push({nr:n+1,art:'lump',name:'Old '+VOR[Math.floor(r()*VOR.length)]+' the Ragman',ort:ort(z,r),um:d*TAG+LUMP_STUNDE*STUNDE,pct:LUMP_PCT,max:LUMP_N,bud:0,sp:Math.floor(r()*2),kam:-1,kauft:[],gold:0,sk:'',lump:1});
 wv.kunden=K;wv.tag=d}
// Was einem Kunden gefällt, in der Reihenfolge, in der er greift
function geschmack(wv,k,z){var W=WAF(),F=FEI(),U=k.art==='fan'&&z?SOU():null,L=[];if(k.best)return bestellt(wv,k);wv.teile.forEach(function(p,i){var s=p.s,ok=false;
  if(k.art==='bauer')ok=s.kind==='weapon'&&!!BAUER[s.def];else if(k.art==='soeldner')ok=s.kind==='weapon'&&!!KLINGE[s.def];else if(k.art==='ehemann')ok=s.kind==='weapon'&&s.def==='dagger';
  else if(k.art==='witwe')ok=!!(s.story&&(s.story.owners||[]).some(function(o){return o&&o.dead}));else if(k.art==='schule')ok=s.kind==='shield'||(s.kind==='armor'&&s.def==='helm');
  else if(k.art==='sammler')ok=stufe(s)>=2;else if(k.art==='lump')ok=stufe(s)<1&&kills(s)<(WAF()&&WAF().STUFE1||5)&&s.src!=='boss';else if(k.art==='fan')ok=!!U&&U.getragen(s,k.fav);
  if(ok)L.push({i:i,p:p,w:W.wert(s),v:(typeof AT3MASSNAHMEN!=='undefined'?AT3MASSNAHMEN.hebel(z,'stand.schild',(U?U.fanPreis(z,s,F?p.preis:zahl(s,k.pct,true),k):F&&!k.lump?p.preis:zahl(s,k.pct,!k.lump))):(U?U.fanPreis(z,s,F?p.preis:zahl(s,k.pct,true),k):F&&!k.lump?p.preis:zahl(s,k.pct,!k.lump)))})});      // FI7: die eine Zeile (Dearer, Cheaper)
 function id(a,b){return a.p.s.id<b.p.s.id?-1:a.p.s.id>b.p.s.id?1:0}
 if(k.art==='bauer'||k.art==='schule')L.sort(function(a,b){return a.v-b.v||id(a,b)});      // das Billigste
 else if(k.art==='lump')L.sort(function(a,b){return a.w-b.w||id(a,b)});      // das Schlechteste
else if(k.art==='fan')L.sort(function(a,b){return b.v-a.v||id(a,b)});      // MV6: das Kostbarste seines Lieblings
 else if(k.art==='sammler')L.sort(function(a,b){return stufe(b.p.s)-stufe(a.p.s)||kills(b.p.s)-kills(a.p.s)||id(a,b)});
 else{L.sort(function(a,b){return b.w-a.w||id(a,b)});if(k.bud)L=L.filter(function(e){return e.v<=k.bud})}      // das Stärkste, das er bezahlen kann
 if(k.beutel==null)return L.slice(0,k.max);var rest=k.beutel,R=[];      // MV1: nie mehr, als er hat
 for(var n=0;n<L.length&&R.length<k.max;n++)if(L[n].v<=rest){rest-=L[n].v;R.push(L[n])}return R}
// MV8 (marktgerede.js): Er kommt wegen einer Bestellung und nimmt das billigste passende Stück zum vereinbarten Preis (nie mehr, als er hat)
function bestellt(wv,k){var b=k.best,L=[];wv.teile.forEach(function(p,i){var s=p.s;if(s.kind===b.kind&&s.def===b.def)L.push({i:i,p:p,w:0,v:p.preis})});
 L.sort(function(a,c){return a.v-c.v||(a.p.s.id<c.p.s.id?-1:a.p.s.id>c.p.s.id?1:0)});return L.length&&(k.beutel==null||k.beutel>=b.gold)?[{i:L[0].i,p:L[0].p,w:0,v:b.gold}]:[]}
// MV1: Findet dieser Kunde heute etwas? Und: Er ist da und will zu seiner Stunde an den Stand
function passt(wv,k,z){return !!WAF()&&geschmack(wv,k,z).length>0}
function kommt(z,k){var wv=wvVon(z);if(AUS)return;wv.kunden.push(k);wv.z++}
function kaufen(z,wv,k){if(k.mr&&(!MR()||!MR().amMarkt(z,k.mr))){k.kam=0;k.sk='';return}      // MV1: umgekehrt oder nie angekommen
 var L=geschmack(wv,k,z),d=tagVon(z),U=k.art==='fan'?SOU():null;k.kam=wv.teile.length?1:0;if(!k.kam){k.sk='';return}      // nichts da: er kommt gar nicht erst
 if(U&&!L.length&&k.fav){var sw=U.schwindel(z,wv,k);if(sw){L=[{i:sw.i,p:sw.p,w:0,v:sw.v}];k.sw=1}}      // MV6: Vera schwindelt
 if(!L.length){var j=strom(z,d,100+k.nr)()*SPRUCH.nichts.length|0;k.sk='nichts.'+j;k.spruch=SPRUCH.nichts[j];return}
 var weg={},g=0,F=FEI(),H=null,P=L.map(function(e){return e.v});
 if(F&&!k.best){var sch=P.reduce(function(a,b){return a+b},0);H=F.handel({schild:sch,seed:seedVon(z),tag:d,kunde:k.mr?k.heim+':'+k.pid:k.name,stueck:L[0].p.s.id+(L.length>1?'+'+(L.length-1):''),art:k.art,beutel:k.beutel!=null?k.beutel:k.bud||null});H.was=kurz(L[0].p.s,null);k.handel=H;      // MV12: ein Gespräch, ein Preis für alles zusammen
  if(H.ausgang==='geplatzt'){var gp=strom(z,d,200+k.nr)()*SPRUCH.geplatzt.length|0;k.sk='geplatzt.'+gp;k.spruch=SPRUCH.geplatzt[gp];return}P=F.teilen(H.preis,P)}
 if(k.mr)MR().gekauft(z,k.mr,L.map(function(e,i){var s=e.p.s;return{id:s.id,def:s.def,q:s.q,gold:P[i],name:s.story&&s.story.name||''}}));      // MV1: daheim vermerkt
 L.forEach(function(e,i){weg[e.i]=1;g+=P[i];var s=e.p.s,q={tag:d,um:k.um,art:k.art,name:k.name,heim:k.heim,pid:k.pid,id:s.id,def:s.def,q:s.q,sn:s.story&&s.story.name||'',gold:P[i]};if(H){q.nr=k.nr;q.n=L.length;q.sch=e.v;q.hs=H.schild;q.hg=H.preis;q.aus=H.ausgang}if(k.best)q.bst=k.best.id;if(U&&k.fav){q.np=e.p.preis;q.fav=k.fav.n;q.zt=U.zettel(z,s,k,!!k.sw);if(q.zt.tot!=null)k.trauer=1;U.verkauft(z,k,q,q.zt)}k.kauft.push(kurz(s,null));wv.log.unshift(q);if(k.pid!=null&&k.heim!=null)aufheben(z,s,d)});      // MV6: Echtheitszettel
 wv.teile=wv.teile.filter(function(p,i){return !weg[i]});
 while(wv.log.length>MAX_LOG)wv.log.pop();
 if(k.beutel!=null)k.beutel-=g;k.gold=g;var sa=k.trauer?'trauer':k.art;k.sk=sa+'.'+k.sp;k.spruch=SPRUCH[sa][k.sp];if(k.lump)wv.lt=d;
 if(!z.bau&&BAU())z.bau=BAU().neu();if(z.bau){z.bau.gold+=g;z.bau.zaehler++}
 wv.erl+=g;var t=wv.tage[0];if(!t||t.tag!==d){t={tag:d,n:0,gold:0};wv.tage.unshift(t);while(wv.tage.length>MAX_TAGE)wv.tage.pop()}t.n+=L.length;t.gold+=g;if(z.gla)z.gla.zaehler++}
// NA12: verkauftes Stück aufheben, je Kennung einmal
function vergiss(z,id){var wv=z.wv;if(!wv||!wv.auf)return;wv.auf=wv.auf.filter(function(e){return e[1].id!==id});if(!wv.auf.length)delete wv.auf}
function aufheben(z,s,d){var wv=z.wv,L,i;vergiss(z,s.id);L=wv.auf||(wv.auf=[]);L.push([d,s]);if(L.length<=MAX_AUF)return;for(i=0;i<L.length-1&&(stufe(L[i][1])>=1||kills(L[i][1]));)i++;L.splice(i<L.length-1?i:0,1)}
function aufgehoben(z,id){var L=z.wv&&z.wv.auf||[];for(var i=0;i<L.length;i++)if(L[i][1].id===id)return L[i][1];return null}
// Ein Stück, das (nach Laden eines alten Stands) zugleich in der Kammer liegt, gehört der Kammer
function aufraeumen(z,wv){var W=WAF();wv.teile=wv.teile.filter(function(p){return !W.stueck(z,p.s.id)});delete wv.pruef}
// Einmal je Spielstunde (kern.js): fällige Kunden kaufen
function schritt(z){var W=WAF(),wv=z.wv;if(AUS||!W||!wv||!z.wk)return false;if(wv.pruef)aufraeumen(z,wv);var d=tagVon(z),ge=false;
 if(wv.tag!==d){if(MR()){wv.kunden=wv.kunden.filter(function(k){return k.mr&&k.kam<0});wv.tag=d}else planen(z,wv,d);ge=true}      // MV1: nur wer wirklich ankommt, steht auf der Liste
 wv.kunden.forEach(function(k){if(k.kam<0&&k.um<=z.tick){if(k.lump&&wv.teile.length<=LUMP_AB){k.kam=0;return}kaufen(z,wv,k);ge=true}});
 if(ge)wv.z++;return ge}

// ── Befehle ──
function okId(v){return typeof v==='string'&&v.length>0&&v.length<=60}
var ARTEN={standHin:function(w){return !!w&&(Array.isArray(w.ids)?w.ids.length>0&&w.ids.length<=MAX&&w.ids.every(okId):['schwaecher','beste','beute'].indexOf(w.art)>=0&&(w.regal==null||okId(String(w.regal)))&&(w.id==null||okId(w.id))&&(w.n==null||G(w.n,0,MAX))&&(w.art!=='schwaecher'||okId(w.id)))},
 standZurueck:function(w){return !!w&&okId(w.id)}};
var QNR=0;      // Quittung z.wv.q = {n, art, ok, grund, stk, gold}, nicht im Spielstand
function befehl(z,art,w){var W=WAF();if(AUS||!W||!z.wk)return;var wv=wvVon(z),e='',stk=0,gold=0,i;
 if(art==='standHin'){var ids=Array.isArray(w.ids)?w.ids:auswahl(z,w).ids,T=traegerVon(z.wk),gr={};
  for(i=0;i<ids.length;i++){var r=hin(z,ids[i],T);if(r)gr[r]=1;else{stk++;gold+=wv.teile[wv.teile.length-1].preis}}
  if(!stk)e=Object.keys(gr)[0]||'none'}
 else if(art==='standZurueck'){e=zurueck(z,w.id);if(!e)stk=1}
 wv.q={n:++QNR,art:art,ok:e?0:1,grund:e,stk:stk,gold:gold};wv.z++;if(z.gla)z.gla.zaehler++}

// ── An das Spiel ──
function heute(wv,d){var t=wv.tage[0];return t&&t.tag===d?{n:t.n,gold:t.gold}:{n:0,gold:0}}
function meld(z){var wv=z.wv;if(AUS||!WAF()||!wv)return null;var g=0;wv.teile.forEach(function(p){g+=p.preis});
 return{z:wv.z,n:wv.teile.length,gold:g,erl:wv.erl,heute:heute(wv,tagVon(z)),q:wv.q||null}}
// Kunden des Tages für die Figuren (WK5). kam: −1 noch nicht da, 0 kam nicht (nichts am Stand), 1 war da. kauft leer = nichts gefunden (spruch sagt es)
function kunden(z){var wv=z.wv;if(!wv||AUS)return[];return wv.kunden.map(function(k){return{nr:k.nr,art:k.art,name:k.name,ort:k.ort,um:k.um,kam:k.kam,kauft:kopie(k.kauft),gold:k.gold,spruch:k.spruch||'',sk:k.sk,mr:k.mr,heim:k.heim,pid:k.pid,beruf:k.beruf,beutel:k.beutel,handel:k.handel?kopie(k.handel):undefined,best:k.best?kopie(k.best):undefined,fav:k.fav?kopie(k.fav):undefined,sw:k.sw||undefined,trauer:k.trauer||undefined}})}
// MV12: Protokoll nach Käufen (neueste zuerst): Schild neben bezahltem Preis, je Kauf eine Zeile
function verkaeufe(wv,n){var L=[],da={};wv.log.forEach(function(q){if(q.hg==null)return;var s=q.tag+':'+q.um+':'+q.nr;if(da[s])return;da[s]=1;if(L.length<n)L.push({tag:q.tag,name:q.name,art:q.art,def:q.def,q:q.q,sn:q.sn,n:q.n,schild:q.hs,gold:q.hg,ausgang:q.aus})});return L}
// Ansicht: Ware seitenweise (neueste zuerst, höchstens 60 Zeilen), Kunden, Protokoll, Tageszahlen
function daten(z,o){var r=meld(z),wv=z.wv;if(!r)return null;o=o||{};var ab=G(o.ab,0,MAX)?o.ab:0,n=G(o.n,1,60)?o.n:60,L=wv.teile.slice().reverse().slice(ab,ab+n);
 var U=SOU();r.ware=L.map(function(p){var k=kurz(p.s,null);k.preis=p.preis;k.seit=p.seit;if(U){var tr=U.traeger(p.s);if(tr)k.tr=tr}return k});r.souv=U?U.daten(z):null;r.ab=ab;r.kunden=kunden(z);r.log=kopie(wv.log.slice(0,20));r.verkaeufe=verkaeufe(wv,12);r.tage=kopie(wv.tage.slice(0,7));return r}      // MV6: Träger je Stück (tr), Kleinkram und Fanverkäufe (souv)
// Zeile für den Tagesbericht (WK5): Tag d
function bericht(z,d){var wv=z.wv;if(!wv)return null;for(var i=0;i<wv.tage.length;i++)if(wv.tage[i].tag===d)return{n:wv.tage[i].n,gold:wv.tage[i].gold};return null}

// ── Fingerabdruck und Spielstand ──
function txt(f,s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);f(h|0)}
function abdruck(wv,f){f(-5510);f(wv.tag);f(wv.erl);f(wv.lt);f(wv.teile.length);wv.teile.forEach(function(p){txt(f,p.s.id+p.s.def);f(p.s.q);f(Math.round(p.s.durability*100));f(p.preis);f(p.seit)});
 f(wv.kunden.length);wv.kunden.forEach(function(k){txt(f,k.art+k.name);f(k.um);f(k.kam);f(k.gold);f(k.kauft.length)});f(wv.log.length);f(wv.tage.length)}
function stand(wv){var r={format:STAND,teile:wv.teile,kunden:wv.kunden,tag:wv.tag,log:wv.log,tage:wv.tage,erl:wv.erl,lt:wv.lt};if(wv.auf&&wv.auf.length)r.auf=wv.auf;return kopie(r)}
function okS(s){var W=WAF()||mod('AT3WAFFEN','waffen.js');return !!s&&typeof s==='object'&&okId(s.id)&&!!W&&!!W.DEF[s.kind]&&Object.prototype.hasOwnProperty.call(W.DEF[s.kind],s.def)&&G(s.q,0,6)&&Z(s.maxDurability,1,10000)&&Z(s.durability,0,s.maxDurability)}
// Kaputte Einträge fallen einzeln weg, das Spiel lädt immer; ein unlesbarer Abschnitt beginnt leer (die Ware wäre dann verloren, darum nur bei falschem Format)
function ausStand(d){if(!d||d.format!==STAND||!Array.isArray(d.teile)||d.teile.length>MAX||!G(d.tag,-1,M31))return null;var wv=neu(),da={};
 d.teile.forEach(function(p){if(p&&okS(p.s)&&!da[p.s.id]&&G(p.preis,1,M31)&&G(p.seit,0,M31)){da[p.s.id]=1;wv.teile.push({s:WAF().modellOk(kopie(p.s)),preis:p.preis,seit:p.seit})}});
 wv.tag=d.tag;wv.erl=G(d.erl,0,1e15)?d.erl:0;wv.lt=G(d.lt,-M31,M31)?d.lt:-LUMP_TAGE;
 if(Array.isArray(d.kunden)&&d.kunden.length<=96)d.kunden.forEach(function(k){if(k&&typeof k.art==='string'&&SPRUCH[k.art]&&G(k.um,0,M31)&&G(k.pct,1,100)&&G(k.max,1,LUMP_N)&&G(k.kam,-1,1)&&Array.isArray(k.kauft)){var c=kopie(k),F=mod('AT3FEILSCHEN','feilschen.js');if(c.handel&&!(F&&F.ok(c.handel)&&c.handel.was&&typeof c.handel.was.def==='string'))delete c.handel;wv.kunden.push(c)}});
 if(wv.kunden.length!==(Array.isArray(d.kunden)?d.kunden.length:0)){wv.kunden=[];wv.tag=-1}      // Liste kaputt: der Tag wird neu geplant
 if(Array.isArray(d.log))wv.log=kopie(d.log.slice(0,MAX_LOG));if(Array.isArray(d.tage))wv.tage=kopie(d.tage.slice(0,MAX_TAGE));
 if(Array.isArray(d.auf)){var hat={},U=d.auf.filter(function(e){return Array.isArray(e)&&G(e[0],0,M31)&&okS(e[1])&&!hat[e[1].id]&&(hat[e[1].id]=1)}).slice(-MAX_AUF);if(U.length)wv.auf=U.map(function(e){return[e[0],kopie(e[1])]})}      // NA12
 wv.pruef=1;return wv}

var S={geschuetzt:geschuetzt,MAX:MAX,ARTEN:ARTEN,SPRUCH:SPRUCH,AUF:AUF,VON:VON,BIS:BIS,neu:neu,auswahl:auswahl,schaetzung:schaetzung,zahl:zahl,regal:regal,schritt:schritt,befehl:befehl,meld:meld,daten:daten,kunden:kunden,passt:passt,kommt:kommt,aufgehoben:aufgehoben,vergiss:vergiss,bericht:bericht,
 abdruck:abdruck,stand:stand,ausStand:ausStand,get AUS(){return AUS},aus:function(v){AUS=!!v}};
if(typeof module!=='undefined'&&module.exports)module.exports=S;else root.AT3STAND=S;
})(typeof self!=='undefined'?self:this);
