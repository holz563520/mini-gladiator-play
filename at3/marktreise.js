// WAS DIE DATEI TUT: Bewohner anderer Städte reisen zum Markt vor dem Ludus (AT3 Schritt MV1, MARKT_FAHRPLAN.md). Nur Rechnung, nichts zu sehen; Figuren und Profil kommen mit MV3.
// Jeder Besucher ist eine Person aus stadtleute.js (Ort, Nummer, Name, Beruf, Gold) mit einer echten Reise in reisen.js: Grund 7 „Markt am Ludus“ (reisegruende.js). Er geht über das
// Straßennetz bis zum Ort neben dem Ludus, von dort die letzte Meile bis vor das Tor (meile, ziel), bleibt einige Stunden, kauft (waffenstand.js) und reist denselben Weg heim.
// Solange er weg ist, fehlt er daheim wie jeder Reisende (reisegruende.abwesend). Ist niemand unterwegs, ist der Platz leer; es gibt keinen Ersatz durch erfundene Leute.
// Wer kommt: je Spieltag steht aus dem Seed fest, wann jemand aufbricht und welche Art Kunde gesucht wird; Zahl nach Nähe (Orte auf der Straße ringsum) und Ruhm des Ludus. Zur Stunde des
// Aufbruchs wird im Ort eine passende Person gesucht: Die Art (Bauer, Söldner, Ehemann, Witwe, Schule, Sammler, Lumpensammler) folgt fest aus Beruf, Stand, Gold, Alter und Lebenslage.
// Nicht los geht: wer schon verreist ist oder bis zur Heimkehr verreisen wird (reisegruende.erzeuge rechnet voraus), tot oder entführt ist (dealwithit.js), der Chef, wer gerade erst da war.
// Aus verfeindeten Reichen (gleiche Rechnung wie handel.js gesperrt) und aus oder in vom Spieler gesperrte Orte (hebel.js, Recht „sperre“) kommt niemand. Ohne Ware am Stand auch nicht.
// Spielstand z.mr (optional): laufende Reisen, Tagesplan, Gekauftes je Person (gek: erscheint daheim an der Person als p.gekauft, ihr Gold ist um so viel kleiner), letzte Besuche.
// Daten: daten/marktreise.json (Zahlen, Vorschläge), daten/handel.json (Fehden) und die Daten von stadtleute.js. Der Weltkern wartet mit der Weltuhr, bis sie da sind (vorab), damit
// dieselbe Welt immer dasselbe rechnet. Lassen sie sich nicht laden, kommt niemand. Kerne: nur Weltkern. Kosten: ein Blick je Spielstunde, Arbeit nur beim Aufbruch.
// ML1 (maler.js): Mit besetzter Staffelei brechen auch ohne Ware am Stand Leute auf. Art 'goenner' steht nur im Tagesplan: ein wohlhabender Bewohner (e.gn), sonst eine Person wie alle. warten(z, nr, bis, gold)
// verschiebt die Heimreise eines Besuchers bis zum fertigen Bild und legt das Gold dafür zurück (e.mb, fehlt so lange in seinem Beutel).
// TD9 (TASCHENDIEB_FAHRPLAN.md): Schaulustige, rund 40 am Tag, mit Ruhm bis 60. Echte Leute mit echter Reise wie die Käufer, aber sie kaufen nichts und kommen auch bei leerem Stand. Eigener Abschnitt
// z.mr.sw (optional: Tagesplan, Reisen, letzte Besuche, Zähler), Nummern ab 1.000.000.001. Käufer gehen immer vor: Erst brechen sie auf, dann rechnet vorlauf() voraus, wen die Käufersuche bis zur
// Heimkehr ansprechen könnte, und lässt genau diese Leute daheim. marktBesucher() liefert nur Käufer, schaulustige() nur Schaulustige (sw:1), alleBesucher() beide. Zahlen: daten/marktreise.json schau.
// TD1 (diebe.js): bestohlen(z, nr, gold) nimmt einem Besucher am Markt Gold aus dem Beutel (nie zurückgelegtes). Daheim fehlt es über z.td.weg (diebeFehlt), an der Person p.bestohlen.
// Notausschalter ?td9=0 (und ?td=0): es brechen keine Schaulustigen mehr auf, wer unterwegs ist, kommt heim.
// Notausschalter ?mv=0 und ?mv1=0: niemand bricht mehr auf, der Stand rechnet mit den Kunden aus WK1; wer unterwegs ist, kommt heim. z.mr bleibt gespeichert.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';
function mod(g,f){return root[g]||(NODE?require('./'+f):null)}
function RS(){return mod('AT3REISEN','reisen.js')}
function RG(){return mod('AT3REISEGRUND','reisegruende.js')}
function GLA(){return mod('AT3GLAD','gladiatoren.js')}
function LEU(){return mod('AT3LEUTE','stadtleute.js')}
function HER(){return mod('AT3HERRSCHER','herrscher.js')}
function SOL(){return mod('AT3SOLDATEN','soldaten.js')}
function DWI(){return mod('AT3DWI','dealwithit.js')}
function STD(){return mod('AT3STAND','waffenstand.js')}
function MG(){return AUS?null:mod('AT3MARKTGEREDE','marktgerede.js')}      // MV8: Bestellungen und Ruf
function SOU(){if(AUS)return null;if(!root.AT3SOUVENIRS&&!NODE&&!SOU.v&&root.importScripts){SOU.v=1;try{root.importScripts('souvenirs.js'+Q)}catch(e){}}var s=mod('AT3SOUVENIRS','souvenirs.js');return s&&!s.AUS?s:null}      // MV6: Fans mit Lieblingskämpfer (im Weltkern einmal nachladen)
function diebeFehlt(z,k,nr){var m=z.td&&mod('AT3DIEBE','diebe.js');return m?m.fehlt(z,k,nr):0}      // TD1: was Taschendiebe der Person abgenommen haben
function MAL(z){var m=z.ml&&mod('AT3MALER','maler.js');return m&&!m.AUS?m:null}      // ML1
var AUS=/[?&]mv1?=0\b/.test(Q),SW_AUS=/[?&]td9?=0\b/.test(Q);
var STAND=1,TAG=12000,STUNDE=500,M31=2147483647,UMWEG=13,MAX_L=48,MAX_GEK=600,VERSUCHE=90,ORTE_JE=5,ARTEN=['bauer','soeldner','ehemann','witwe','schule','sammler','lump','fan','goenner'],LUMP=6,FAN=7,GOENNER=8,SW0=1000000000,VORAUS=2;      // MV6: 'fan' hinten, alte Tagespläne behalten ihre Nummern

function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function zz(s,a,b){return mix((s>>>0)^mix(Math.imul(a+1,0x9e3779b1)^Math.imul(b+1,0x85ebca6b)))}
// eigener Zufallsstrom aus dem Welt-Seed (kein Math.random, kein Spielzufall)
function strom(z,a,b){var h=zz(z.wg.seed^0x4d563100,a,b)|0;return function(){h=h+0x6D2B79F5|0;var t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function neu(){return{nr:1,tag:-1,plan:[],L:[],gek:[],da:{},lt:-99,zahl:{los:0,da:0,heim:0,kauf:0,ohne:0}}}

// ── Daten ──
var D=null,HJ=null,LD=null,LADEN=null,FEHL=0;
function laden(){if(LADEN)return LADEN;
 if(NODE){LADEN=LEU().bereit().then(function(r){D=require('./daten/marktreise.json');HJ=require('./daten/handel.json');LD=r});return LADEN}
 if(!root.AT3LEUTE&&root.importScripts)root.importScripts('stadtleute.js'+Q);
 var json=function(f){return root.fetch('daten/'+f+'.json'+Q).then(function(r){if(!r.ok)throw new Error(f+' '+r.status);return r.json()})};
 LADEN=Promise.all([json('marktreise'),json('handel'),LEU().bereit()]).then(function(r){D=r[0];HJ=r[1];LD=r[2]});LADEN.then(null,function(){LADEN=null});return LADEN}      // MV2: auch fuhren.js lädt hierüber, ein Fehler darf vorab nicht anhalten
function setzeDaten(d){D=d.D||D;HJ=d.HJ||HJ;LD=d.LD||LD}
// Gibt es echte Reisen in dieser Welt?
function an(z){return !!(z.rei&&z.rei.gr&&z.wg&&z.wg.ans&&z.wg.ans.kopf&&z.gla&&z.gla.platz&&RS())}
// Weltkern, vor jedem Tick: true = weiterrechnen. Sonst wird geladen, fertig() danach gerufen. Nach drei Fehlversuchen geht es ohne Besucher weiter.
function vorab(z,fertig){if(AUS||LD&&D||FEHL>2||!z.wv||!an(z))return true;if(LADEN)return false;
 var P;try{P=laden()}catch(e){P=Promise.reject(e)}
 P.then(fertig,function(e){LADEN=null;if(++FEHL>2&&root.console)console.warn('Market visitors:',e);(root.setTimeout||function(f){f()})(fertig,500*FEHL)});return false}

// ── Wo liegt der Markt? ──
function ziel(z){var g=GLA();return z&&z.gla&&g?g.ludTor(z):null}
function ab_(a,b){var d=Math.abs(a-b);return d>307200?614400-d:d}
// Meile zwischen dem Ort neben dem Ludus (x, y) und dem Tor, in Ticks bei Reiseart p (Umweg wie parkreise.js)
function meile(z,x,y,p){var t=ziel(z);if(!t)return 1;var T=RS().TEMPO[p]||20;return Math.max(1,Math.ceil(Math.max(ab_(x,t[0]),Math.abs(y-t[1]))*UMWEG/T))}
// Knoten des Ortsnetzes neben dem Ludus und die Orte ringsum: [Ort, Ticks zu Fuß bis dorthin, Gewicht]. Je Welt und Platz einmal, nicht im Spielstand
var NAH=null;
function nah(z){var S=RS(),w=z.wg,a=z.gla,key=(w.seed>>>0)+':'+(w.gen|0)+':'+a.sx+':'+a.sy+':'+S.netzKey(w);if(NAH&&NAH.key===key)return NAH;if(!S.netzWeltkern(z))return null;
 var N=S.netz(),A=w.ans,O=GLA().orteUm(z,a.sx,a.sy,6,1),k=-1,i,R={key:key,k:-1,L:[],summe:0};NAH=R;if(!O.length)O=GLA().orteUm(z,a.sx,a.sy,D.wildnis,1);if(!O.length)return R;      // abgelegen: der nächste Ort liegt weiter weg, dann kommen wenige
 for(i=0;i<A.kopf[0];i++)if((A.orte[i]&0xFFFFFF)===O[0][0]){k=i;break}if(k<0||k>=N.nO)return R;R.k=k;
 var hop=new Map([[k,0]]),q=[k];for(i=0;i<q.length&&q.length<D.orte*3;i++){var u=q[i],h=hop.get(u);if(h>=D.schritte)continue;for(var j=N.ab[u];j<N.ab[u+1];j++){var v=N.zu[j];if(!hop.has(v)){hop.set(v,h+1);q.push(v)}}}
 var W=RG().weltFuer(w.seed>>>0,A);
 q.forEach(function(o){if(o>=W.nO)return;var d=S.dauer(o,k,0);if(!d||d.t>D.weg)return;R.L.push([o,d.t,Math.max(1,Math.round((D.leute[RG().groesse(W,o)]||4)*100/(100+d.t/20)))])});
 R.L.sort(function(x,y){return x[1]-y[1]||x[0]-y[0]});R.L=R.L.slice(0,D.orte);R.L.forEach(function(e){R.summe+=e[2]});R.summe=R.summe*100/(100+meile(z,N.pkt[k*2],N.pkt[k*2+1],0)/20);return R}

// ── Was hält sie ab? ──
function reich(z,k){var hs=z.wg.ans.hs,t=hs&&hs.ort?hs.ort[k]-1:-1,i=0;while(t>=0&&hs.tab[t*4]>0&&i++<32)t=hs.tab[t*4]-1;return t}
// Fehde zweier Reiche: dieselbe Rechnung wie handel.js gesperrt (Test at3-mv1 vergleicht)
function fehde(z,k,m,tag){var a=reich(z,k),b=reich(z,m);if(a<0||b<0||a===b)return false;var e=Math.floor(tag/Math.max(1,HJ.sperreTage||30)),x=Math.min(a,b),y=Math.max(a,b);
 return zz((z.wg.seed>>>0)^Math.imul(e+1,0x632be5ab),x,y)%1000<(HJ.sperreProm||0)}
function gesperrt(z,k,tag){var R=z.heb&&z.heb.rec;return !!R&&R.some(function(r){return r.art==='sperre'&&r.k===k&&r.bis>tag})}
function haelt(z,k,m,tag){return gesperrt(z,k,tag)||gesperrt(z,m,tag)||fehde(z,k,m,tag)}

// ── Wer ist jemand? ──
function ortVon(z,k){return LEU().ortVon(z.wg.seed>>>0,z.wg.gen,z.wg.ans,k,LD)}
// Lebenslage, fest je Person: 'ledig', 'verheiratet', 'verwitwet'
function lage(O,p){var x=zz(O.ps^0x11fe,p.nr,3)%100,T=D.lage,i=0;while(i<T.length-1&&p.alter>T[i][0])i++;return x<T[i][1]?'verwitwet':x<T[i][1]+T[i][2]?'verheiratet':'ledig'}
// Art als Kunde, fest je Person, aus Beruf, Stand, Gold, Alter und Lebenslage. Passt mehreres, entscheidet das Los der Person
function artVon(O,p){var g=p.geb>=0?O.geb[p.geb]:null,zw=g?g.zweig:'',id=g?g.id:'',l=lage(O,p),L=[];
 if(l==='verwitwet')L.push('witwe');if(D.schule.indexOf(id)>=0)L.push('schule');
 if(zw.indexOf('military')===0||/^underworld\/(gangs|smugglers)/.test(zw)||p.arena>=4&&p.alter>=17&&p.alter<=40&&p.stand<=3)L.push('soeldner');
 if(/^economy\/(land|food|crafts)/.test(zw)&&p.stand<=4)L.push('bauer');if(l==='verheiratet'&&p.alter>=25)L.push('ehemann');if(p.stand>=4||p.gold>=100)L.push('sammler');
 if(D.lumpen.indexOf(id)>=0&&p.stand<=4)L.push('lump');if(!L.length)return 'bauer';
 var s=0,i;L.forEach(function(a){s+=D.arten[a].los||8});var x=zz(O.ps^0x2a47,p.nr,5)%s;for(i=0;i<L.length;i++){x-=D.arten[L[i]].los||8;if(x<0)return L[i]}return L[0]}
// Gold, das die Person heute hat: ihr Vermögen weniger das, was sie am Markt gelassen hat
function ausgegeben(z,k,nr){var s=diebeFehlt(z,k,nr);if(z.mr)z.mr.gek.forEach(function(e){if(e[0]===k&&e[1]===nr)s+=e[6]});return s}
function beutel(z,k,p){return Math.max(0,(p.gold|0)-ausgegeben(z,k,p.nr))}

// ── Lebende Reise eines Besuchers ──
function lebt(z,e){var g=z.rei;return e.ri>=0&&!!g&&g.ep===e.ep&&e.ri<g.hoch&&g.kenn[e.ri]===e.rk&&RS().markt(g,e.ri)>0}
// 0 unterwegs, 1 am Markt, 2 auf dem Heimweg, −1 keine Reise mehr
function standVon(z,e){if(!lebt(z,e))return -1;var g=z.rei;return RS().markt(g,e.ri)===1?0:RS()._stand(g,e.ri)===RS().UNTERWEGS?2:1}
function binde(z,e,i){e.ri=i;e.rk=i>=0?z.rei.kenn[i]:0;e.ep=z.rei.ep}
function ankunftZeit(z,e){var g=z.rei;return standVon(z,e)===0&&RS()._stand(g,e.ri)!==RS().ROUTE?g.an[e.ri]:e.an}
// Aufenthalt aus der Ankunft: Tick des Kaufs (zur Marktzeit, wer nachts kommt, schläft vor dem Tor) und der Abreise
function aufenthalt(e,an){var h=mix(zz(0x5ca1e,e.k,e.pid)^an),S=D.schauen,B=D.bleiben,um=an+S[0]+h%(S[1]-S[0]),t=um%TAG,auf=D.offen[0]*STUNDE,zu=D.offen[1]*STUNDE;
 if(t<auf)um+=auf-t+h%STUNDE;else if(t>=zu)um+=TAG-t+auf+h%STUNDE;var b=Math.ceil(um/STUNDE)*STUNDE;return{um:um,ab:b+B[0]+mix(h)%(B[1]-B[0])}}

// ── Aufbruch ──
// m = z.mr oder für die Vorausschau (vorlauf) ein leeres Blatt {lt}; schreibt nur m.tag und m.plan
function tagesplan(z,m,d){var N=nah(z),r=strom(z,d,1),P=[],a=z.gla.ar&&z.gla.ar.auf,f=a&&typeof a.fame==='number'&&isFinite(a.fame)?Math.max(0,a.fame):0,n=0;m.tag=d;m.plan=P;if(!N||!N.L.length)return;
 var naehe=Math.max(D.naheMin/100,Math.min(1,N.summe/D.voll)),ruf=1+Math.min(1,f/D.ruhm),x=(D.je[0]+r()*(D.je[1]-D.je[0]+1))*naehe*ruf;n=Math.min(D.max,Math.max(1,Math.floor(x)));
 var V=D.aufbruch[0]*STUNDE,B=D.aufbruch[1]*STUNDE,S=0,W=ARTEN.map(function(q){return q==='goenner'?0:q==='fan'?SOU()&&D.arten.fan?SOU().fanLos(z):0:D.arten[q].los});W.forEach(function(w){S+=w});if(m.mehr)n+=m.mehr;      // MV6: Fans nur, wenn es einen Liebling gibt
 for(var i=0;i<n;i++){var u=V+Math.floor(r()*r()*(B-V)),y=r()*S,j=0;while(j<FAN&&(y>=W[j]||!W[j]))y-=W[j++];P.push([d*TAG+u,j])}
 if(d-m.lt>=D.lump.tage)P.push([d*TAG+V+Math.floor(r()*3)*STUNDE,LUMP]);
 if(SOU()&&D.arten.fan){var tr=SOU().trauerPlan(z,d),rt=strom(z,d,3);for(i=0;i<tr;i++)P.push([d*TAG+V+Math.floor(rt()*(B-V)),FAN])}      // MV6: Trauernde um frisch Gefallene
 if(MAL(z)&&MAL(z).goenner(z,d))P.push([d*TAG+V+Math.floor(strom(z,d,5)()*4*STUNDE),GOENNER]);      // ML1: früh, damit er bei Tageslicht ankommt
 P.sort(function(p,q){return p[0]-q[0]||p[1]-q[1]})}
// Darf und kann die Person jetzt fort? AB = Abwesende ihres Orts
function frei(z,O,nr,AB){var m=z.mr,D_=z.dwi&&DWI(),o=D_&&z.dwi.o[String(O.k)];if(nr<1||nr>=O.n||AB.has(nr)||m.da[O.k+':'+nr]>m.tag-D.pause)return false;
 if(o&&(o.tot&&o.tot[nr]!=null||o.weg&&o.weg[nr]||D_.platz(z,O.k,nr)!==nr||D_.inhaber(z,O.k,nr)))return false;return true}
// Verreist sie nach dem Reiseplan ihres Orts vor der Heimkehr noch einmal? verplant = Nummern aller Reisenden der Tage d0 bis d1
function verplant(z,O,d0,d1){var W=RG().weltFuer(z.wg.seed>>>0,z.wg.ans),S=new Set();for(var d=d0;d<=d1;d++)RG().erzeuge(W,O.k,d,function(gi,zl,h){S.add(RG().person(O,gi,(h>>>8)&0x1fff))});return S}
function kundeAus(e,wv){var A=D.arten[e.art],h=zz(0x9c7,e.k,e.pid)^e.nr;h=mix(h);      // Form wie in waffenstand.js: was er nimmt und wie viel Prozent er zahlt
 var lump=e.art==='lump'?1:0;return{nr:e.nr,art:e.art,name:e.name,ort:e.ort,um:e.um,pct:lump?25:35+h%21,max:lump?A.max:1+mix(h)%A.max,bud:0,sp:(h>>>9)&1,kam:-1,kauft:[],gold:0,sk:'',lump:lump||undefined,
  mr:e.nr,heim:e.k,pid:e.pid,beruf:e.beruf,beutel:e.beutel,best:e.bst?{id:e.bst.id,kind:e.bst.kind,def:e.bst.def,gold:e.bst.gold}:undefined,fav:e.fav?{id:e.fav.id,n:e.fav.n,tot:e.fav.tot}:undefined}}      // MV8: kommt wegen einer Bestellung; MV6: Liebling
function aufbruch(z,m,ab,ai){var N=nah(z),wv=z.wv,art=ARTEN[ai],tag=Math.floor(z.tick/TAG),r=strom(z,ab,7+ai),T=MG()?MG().gewichte(z,N.L):N.L.slice(),ersatz=null,S=RS(),R=RG(),g=z.rei;
 if(m.L.length>=MAX_L||g.n>=R.MAX_N)return false;
 if(art==='lump'&&wv.teile.length<=D.lump.ab||art==='goenner'&&!MAL(z))return false;
 for(var o=0;o<ORTE_JE&&T.length;o++){var s=0,i;T.forEach(function(t){s+=t[2]});var x=r()*s;for(i=0;i<T.length-1&&x>=T[i][2];i++)x-=T[i][2];var t=T.splice(i,1)[0],k=t[0];
  if(haelt(z,k,N.k,tag)){o--;continue}var O=ortVon(z,k);if(!O||O.n<2)continue;
  var AB=R.abwesend(z,O),VP=null,P=S.netz().pkt;if(g.so&&SOL())SOL().abwesend(z,O,AB);var seen={};
  for(var q=0;q<VERSUCHE;q++){var los=Math.floor(r()*8192),nr=R.person(O,R.MARKT,los);if(seen[nr])continue;seen[nr]=1;if(!frei(z,O,nr,AB))continue;
   var p=LEU().person(O,nr,null);if(!p||(art==='goenner'?p.alter<16||artVon(O,p)==='lump'||beutel(z,k,p)<MAL(z).goennerGold():art==='fan'?!SOU()||!SOU().istFan(O,p):p.alter<16||artVon(O,p)!==art))continue;
   var fav=art==='fan'?SOU().liebling(z,k,nr,tag):null;if(art==='fan'&&!fav)continue;      // MV6: wen er bewundert
   var ra=art==='lump'?1:p.stand>=5?2:0,d=S.dauer(k,N.k,ra);if(!d)continue;
   var e={nr:0,k:k,pid:nr,los:los,p:d.p,art:art==='goenner'?artVon(O,p):art,name:HER().name(p),ort:O.name,beruf:p.t||(p.geb>=0?O.geb[p.geb].id:''),haus:p.geb>=0?O.geb[p.geb].id:'',beutel:beutel(z,k,p),gold:0,auf:ab,an:0,um:0,ab:0,ri:-1,rk:0,ep:0};if(fav)e.fav=fav;if(art==='goenner')e.gn=1;
   var me=meile(z,P[N.k*2],P[N.k*2+1],d.p);e.an=ab+d.t+me;var A=aufenthalt(e,e.an),heim=A.ab+d.t+me+2*STUNDE;
   if(!VP||VP.bis<Math.floor(heim/TAG)){VP=verplant(z,O,tag,Math.floor(heim/TAG));VP.bis=Math.floor(heim/TAG)}if(VP.has(nr))continue;
   if(e.gn||STD().passt(wv,kundeAus(e,wv),z))return los_(z,m,e,N.k);      // findet etwas, das er sucht und bezahlen kann
   if(!ersatz)ersatz=e}}
 return ersatz?los_(z,m,ersatz,N.k):false}      // sonst geht einer auf gut Glück
// MV8 (marktgerede.js): Wer bestellt hat, kommt am vereinbarten Tag wieder, als echte Reise derselben Person. o = Bestellung {k, pid, los, id, kind, def, gold}. → Nummer des Besuchers oder 0 (später noch einmal)
function wiederkommen(z,o){var m=z.mr,R=RG(),S=RS(),g=z.rei;if(AUS||!D||!LD||!m||!z.wv||!an(z)||m.L.length>=MAX_L||g.n>=R.MAX_N)return 0;var N=nah(z),tag=Math.floor(z.tick/TAG);if(!N||N.k<0||haelt(z,o.k,N.k,tag))return 0;
 var O=ortVon(z,o.k);if(!O||R.person(O,R.MARKT,o.los)!==o.pid||m.L.some(function(e){return e.k===o.k&&e.pid===o.pid}))return 0;
 var AB=R.abwesend(z,O),T=z.dwi&&DWI(),od=T&&z.dwi.o[String(o.k)];if(g.so&&SOL())SOL().abwesend(z,O,AB);if(AB.has(o.pid)||od&&(od.tot&&od.tot[o.pid]!=null||od.weg&&od.weg[o.pid]))return 0;
 var p=LEU().person(O,o.pid,null);if(!p)return 0;var art=artVon(O,p),ra=art==='lump'?1:p.stand>=5?2:0,d=S.dauer(o.k,N.k,ra);if(!d)return 0;var P=S.netz().pkt;
 var e={nr:0,k:o.k,pid:o.pid,los:o.los,p:d.p,art:art,name:HER().name(p),ort:O.name,beruf:p.t||(p.geb>=0?O.geb[p.geb].id:''),haus:p.geb>=0?O.geb[p.geb].id:'',beutel:beutel(z,o.k,p),gold:0,auf:z.tick,an:0,um:0,ab:0,ri:-1,rk:0,ep:0,
  bst:{id:o.id,kind:o.kind,def:o.def,gold:o.gold}},me=meile(z,P[N.k*2],P[N.k*2+1],d.p);e.an=z.tick+d.t+me;
 var heim=aufenthalt(e,e.an).ab+d.t+me+2*STUNDE;if(verplant(z,O,tag,Math.floor(heim/TAG)).has(o.pid))return 0;      // verreist bis dahin ohnehin: später
 return los_(z,m,e,N.k)?e.nr:0}
function los_(z,m,e,nach){var R=RG();e.nr=m.nr++;var i=RS().anlegen(z,e.k,nach,e.p,e.auf,R.wer(e.k,R.MARKT,0,e.los),false,R.GRUND_BIT);if(i<0)return false;binde(z,e,i);m.L.push(e);m.da[e.k+':'+e.pid]=m.tag;if(e.art==='lump')m.lt=m.tag;m.zahl.los++;return true}

// ── TD9: Schaulustige ──
function swNeu(){return{nr:SW0+1,kn:SW0+1,ep:-1,frei:[],tag:-1,plan:[],L:[],da:{},zahl:{los:0,da:0,heim:0,ohne:0}}}
// Reise für Schaulustige anlegen, ohne die übrige Welt zu verschieben: Aus Kennung und Platz einer Reise folgen Rastzeiten und Reihenfolge aller anderen Reisenden, damit auch, welche Käufer gerade daheim
// sind. Darum eigene Kennungen (kn) und eigene Plätze (frei), die allgemeinen Zähler bleiben stehen
function schauReise(z,w,von,nach,p,ab,wer){var g=z.rei,F=g.frei,E=[],nr=g.nr,i;if(w.ep!==g.ep){w.ep=g.ep;w.frei=[]}
 while(w.frei.length&&!E.length){i=w.frei.pop();if(i<g.hoch&&!g.info[i]&&F.indexOf(i)<0)E.push(i)}
 g.frei=E;try{i=RS().anlegen(z,von,nach,p,ab,wer,false,RG().GRUND_BIT)}finally{g.frei=F}if(i<0)return i;g.nr=nr;g.kenn[i]=w.kn++;return i}
// Eine Reise ist eben zu Ende: ihr Platz geht zurück zu den Schaulustigen
function schauPlatz(z,w,e){var F=z.rei.frei;if(w.ep===z.rei.ep&&F.length&&F[F.length-1]===e.ri)w.frei.push(F.pop())}
// Tagesplan: kleine Gruppen [Tick, Köpfe], gleichmäßig über die Aufbruchszeit verteilt, damit keine Stunde viel zu rechnen hat
function schauplan(z,w,d){var N=nah(z),C=D.schau,r=strom(z,d,11),a=z.gla.ar&&z.gla.ar.auf,f=a&&typeof a.fame==='number'&&isFinite(a.fame)?Math.max(0,a.fame):0,P=[],K=[];w.tag=d;w.plan=P;if(!N||!N.L.length)return;
 var n=Math.min(C.max,Math.max(1,Math.round((C.je[0]+r()*(C.je[1]-C.je[0]))*Math.max(D.naheMin/100,Math.min(1,N.summe/D.voll))*(1+Math.min(1,f/D.ruhm)*C.ruhm/100))));
 while(n>0){var g=Math.min(n,1+Math.floor(r()*C.gruppe));K.push(g);n-=g}
 var V=C.aufbruch[0]*STUNDE,B=C.aufbruch[1]*STUNDE;K.forEach(function(g,i){P.push([d*TAG+V+Math.floor((i+r())*(B-V)/K.length),g])})}
// Wen könnte die Käufersuche von jetzt bis Tag bis ansprechen? Spielt aufbruch() mit denselben Zufallsströmen durch, ohne Orte zu laden: Map Ort → [[Art, Lose]].
// Der Ruf verschiebt laufend, welcher Ort zuerst dran ist. Die ersten Lose eines Aufbruchs hängen nicht am Ort und gelten darum überall (Schlüssel −1); wächst der Ruhm, kommt morgen einer mehr (mehr)
function vorlauf(z,m,N,bis){var M=new Map([[-1,[]]]),d0=Math.floor(z.tick/TAG),G0=MG()?MG().gewichte(z,N.L):N.L;
 for(var d=d0;d<=bis;d++){var b=m;if(d>d0){b={lt:m.lt,mehr:1};tagesplan(z,b,d)}
  b.plan.forEach(function(p){var T=G0.slice(),r=strom(z,p[0],7+p[1]),e=[],q;for(q=0;q<VERSUCHE+4;q++)e.push(Math.floor(r()*8192));M.get(-1).push([p[1],e]);r=strom(z,p[0],7+p[1]);
   for(var o=0;o<ORTE_JE&&T.length;o++){var s=0,i;T.forEach(function(t){s+=t[2]});var x=r()*s;for(i=0;i<T.length-1&&x>=T[i][2];i++)x-=T[i][2];var k=T.splice(i,1)[0][0];if(haelt(z,k,N.k,d)){o--;continue}
    var los=[];for(q=0;q<VERSUCHE;q++)los.push(Math.floor(r()*8192));if(!M.has(k))M.set(k,[]);M.get(k).push([p[1],los])}})}
 return M}
// Eine Gruppe aus einem Ort bricht auf. V = Vorlauf der Käufersuche
function schauAufbruch(z,m,ab,zahl,V){var w=m.sw,N=nah(z),R=RG(),S=RS(),g=z.rei,C=D.schau,tag=Math.floor(z.tick/TAG),r=strom(z,ab,12),T=MG()?MG().gewichte(z,N.L,1):N.L.slice();
 for(var o=0;o<ORTE_JE&&T.length&&zahl>0;o++){var s=0,i;T.forEach(function(t){s+=t[2]});var x=r()*s;for(i=0;i<T.length-1&&x>=T[i][2];i++)x-=T[i][2];var k=T.splice(i,1)[0][0];
  if(haelt(z,k,N.k,tag)){o--;continue}var O=ortVon(z,k);if(!O||O.n<2)continue;
  var AB=R.abwesend(z,O),P=S.netz().pkt,VP=null,seen={},RES=(V.get(k)||[]).concat(V.get(-1)).map(function(e){return[e[0],new Set(e[1].map(function(l){return R.person(O,R.MARKT,l)}))]}),best=z.mg&&z.mg.B||[];if(g.so&&SOL())SOL().abwesend(z,O,AB);
  var GS=new Set();for(var gt=tag-1;gt<=tag+VORAUS+5;gt++)for(var gs=0;gs<3;gs++)GS.add(R.person(O,3,gs|(gt&2047)<<2));      // Gastschulen (reisegruende.js gaesteLos) stehen nicht in erzeuge(): wer dort mitreisen könnte, bleibt daheim
  for(var q=0;q<VERSUCHE&&zahl>0;q++){if(w.L.length>=C.zugleich||g.n>=R.MAX_N)return;var los=Math.floor(r()*8192),nr=R.person(O,R.MARKT,los);if(seen[nr])continue;seen[nr]=1;
   if(!frei(z,O,nr,AB)||GS.has(nr)||w.da[k+':'+nr]>tag-D.pause||best.some(function(b){return b.k===k&&b.pid===nr&&(b.st===0||b.st===3)}))continue;      // wer bestellt hat, kommt als Käufer wieder
   var p=LEU().person(O,nr,null);if(!p||p.alter<16)continue;var art=artVon(O,p);
   if(RES.some(function(e){return e[1].has(nr)&&(e[0]===GOENNER||(e[0]===FAN?!!SOU()&&SOU().istFan(O,p):ARTEN[e[0]]===art))}))continue;      // die Käufersuche könnte ihn brauchen
   var ra=art==='lump'?1:p.stand>=5?2:0,d=S.dauer(k,N.k,ra);if(!d)continue;
   var e={nr:0,k:k,pid:nr,los:los,p:d.p,art:art,name:HER().name(p),ort:O.name,beruf:p.t||(p.geb>=0?O.geb[p.geb].id:''),haus:p.geb>=0?O.geb[p.geb].id:'',beutel:beutel(z,k,p),gold:0,auf:ab,an:0,um:0,ab:0,ri:-1,rk:0,ep:0,sw:1},me=meile(z,P[N.k*2],P[N.k*2+1],d.p);
   e.an=ab+d.t+me;var heim=Math.floor((aufenthalt(e,e.an).ab+d.t+me+2*STUNDE)/TAG);if(heim>tag+VORAUS)continue;if(!VP||VP.bis<heim){VP=verplant(z,O,tag,heim);VP.bis=heim}if(VP.has(nr))continue;      // so weit reicht der Vorlauf
   e.nr=w.nr++;var j=schauReise(z,w,k,N.k,e.p,ab,R.wer(k,R.MARKT,0,los));if(j<0)return;binde(z,e,j);w.L.push(e);w.da[k+':'+nr]=tag;w.zahl.los++;zahl--;ab+=6+Math.floor(r()*14)}}}      // hintereinander her, nicht aufeinander
function schauSchritt(z,m,d){var w=m.sw,G=[];if(!D.schau)return;if(!w)w=m.sw=swNeu();
 if(w.tag!==d){for(var k in w.da)if(w.da[k]<=d-D.pause)delete w.da[k];schauplan(z,w,d);w.plan=w.plan.filter(function(p){return p[0]>=z.tick})}
 while(w.plan.length&&w.plan[0][0]<z.tick+STUNDE)G.push(w.plan.shift());if(!G.length)return;
 var V=vorlauf(z,m,nah(z),d+VORAUS);G.forEach(function(p){schauAufbruch(z,m,p[0],p[1],V)})}

// ── Aus reisegruende.js: Ankunft und fehlende Route ──
function alle(z){var m=z.mr;return !m?[]:m.sw&&m.sw.L.length?m.L.concat(m.sw.L):m.L}      // Käufer und Schaulustige
function finde(z,w0,rueck){var d=RG().dekod(w0),L=alle(z);for(var i=0;i<L.length;i++)if(L[i].k===d.heim&&L[i].los===d.los&&(rueck?L[i].um>0:!L[i].um))return L[i];return null}
// Hinreise zu Ende: er steht vor dem Tor, die Heimreise wartet dort auf ihre Zeit. Rückreise zu Ende: wieder daheim
function ankunft(z,nach,w0,p){var R=RG(),d=R.dekod(w0),e=finde(z,w0,d.rueck),m=e&&e.sw?z.mr.sw:z.mr;if(e&&e.sw)schauPlatz(z,m,e);if(d.rueck){if(e){m.L.splice(m.L.indexOf(e),1);m.zahl.heim++}return}
 var ab=z.tick+4*STUNDE;if(e){var A=aufenthalt_(e,z.tick);e.an=z.tick;e.um=A.um;e.ab=ab=A.ab;m.zahl.da++;if(!AUS&&!e.sw&&z.wv&&STD())STD().kommt(z,kundeAus(e,z.wv))}
 var i=e&&e.sw?schauReise(z,m,nach,d.heim,p,ab,w0|R.RUECK):RS().anlegen(z,nach,d.heim,p,ab,w0|R.RUECK,false,R.GRUND_BIT);if(e)binde(z,e,i)}
function aufenthalt_(e,an){return D?aufenthalt(e,an):{um:an+2*STUNDE,ab:an+4*STUNDE}}      // ohne Daten (Notausschalter, alter Besucher im Spielstand)
function ohneRoute(z,von,nach,w0,ab){var e=finde(z,w0,!!(w0&RG().RUECK)),i;if(e&&e.sw){schauPlatz(z,z.mr.sw,e);i=schauReise(z,z.mr.sw,von,nach,0,ab,w0)}else i=RS().anlegen(z,von,nach,0,ab,w0,false,RG().GRUND_BIT);if(e){e.p=0;binde(z,e,i)}}

// ── Einmal je Spielstunde (kern.js, vor dem Stand) ──
function schritt(z){var m=z.mr,d=Math.floor(z.tick/TAG);
 if(m)m.L=m.L.filter(function(e){if(lebt(z,e))return true;m.zahl.ohne++;return false});if(m&&m.sw)m.sw.L=m.sw.L.filter(function(e){if(lebt(z,e))return true;m.sw.zahl.ohne++;return false});      // Reise ausgefallen (keine Straße, Reisen neu gestartet): er ist daheim
 if(AUS||!D||!LD||!z.wv||!an(z))return;if(!m)m=z.mr=neu();
 if(m.tag!==d){for(var k in m.da)if(m.da[k]<=d-D.pause)delete m.da[k];tagesplan(z,m,d);m.plan=m.plan.filter(function(p){return p[0]>=z.tick})}
 while(m.plan.length&&m.plan[0][0]<z.tick+STUNDE){var p=m.plan.shift();if(z.wv.teile.length||MAL(z)&&MAL(z).offen(z))aufbruch(z,m,p[0],p[1])}
 if(!SW_AUS)schauSchritt(z,m,d)}      // ML1: für ein Bild kommt man auch ohne Ware am Stand

// ── Für waffenstand.js ──
function eintrag(z,nr){var L=nr>SW0?z.mr&&z.mr.sw?z.mr.sw.L:[]:z.mr?z.mr.L:[];for(var i=0;i<L.length;i++)if(L[i].nr===nr)return L[i];return null}
// Steht der Besucher wirklich noch am Markt?
function amMarkt(z,nr){var e=eintrag(z,nr),T=z.dwi&&DWI();return !!e&&standVon(z,e)===1&&!(T&&T.istTot(z,e.k,e.pid))}
// Kauf: daheim vermerkt [Ort, Nummer, Tag, Stück, Sorte, Güte, Gold, Name des Stücks]
function gekauft(z,nr,L){var e=eintrag(z,nr),m=z.mr,d=Math.floor(z.tick/TAG);if(!e)return;L.forEach(function(x){m.gek.push([e.k,e.pid,d,x.id,x.def,x.q|0,x.gold,x.name||'']);e.gold+=x.gold;e.beutel-=x.gold;m.zahl.kauf++});while(m.gek.length>MAX_GEK)m.gek.shift()}

// TD1: false = nicht am Markt oder so viel hat er nicht frei bei sich (nichts geändert)
function bestohlen(z,nr,gold){var e=eintrag(z,nr);if(!e||!G(gold,0,M31)||!amMarkt(z,nr)||gold>e.beutel-(e.mb|0))return false;e.beutel-=gold;return true}

// ── Für maler.js (ML1) ──
// Der Besucher bleibt mindestens bis Tick bis, gold ist so lange zurückgelegt. Die Heimreise wird neu angelegt und die alte erst danach gestrichen, damit die Route bleibt. false = geht gerade nicht (nichts geändert)
function warten(z,nr,bis,gold){var e=eintrag(z,nr),S=RS(),g=z.rei;if(!e||standVon(z,e)!==1||gold>e.beutel)return false;
 if(e.ab<bis){var i=e.ri;if(S._stand(g,i)!==S.WARTET)return false;var von=g.pool[g.rOff[g.ro[i]]],n=S.anlegen(z,von,e.k,g.info[i]&3,bis,g.wer[i],false,RG().GRUND_BIT);if(n<0)return false;binde(z,e,n);e.ab=bis;S.abbrechen(z,i)}
 if(gold>0)e.mb=gold;return true}
function ruecklage(z,nr,gold){var e=eintrag(z,nr);if(!e)return;if(gold>0)e.mb=gold;else delete e.mb}
function nurRuecklagen(z,N){if(z.mr)z.mr.L.forEach(function(e){if(e.mb&&N.indexOf(e.nr)<0)delete e.mb})}      // verwaiste Rücklagen (Auftrag beim Laden weggefallen, Schalter ?ml=0)

// ── Auskunft ──
function kurz(z,e){var s=standVon(z,e),an_=ankunftZeit(z,e);return{nr:e.nr,ort:e.k,pid:e.pid,name:e.name,beruf:e.beruf,an:an_,ab:e.um?e.ab:aufenthalt_(e,an_).ab,beutel:e.beutel-(e.mb|0),art:e.art,gn:e.gn,sucht:e.sw?'':D?D.arten[e.art].sucht:'',stand:s,sw:e.sw,
 ortName:e.ort,haus:e.haus,gold:e.gold,p:e.p,los:e.auf,platz:e.ri,kenn:e.rk,bst:e.bst?e.bst.id:0,fav:e.fav?{id:e.fav.id,n:e.fav.n,tot:e.fav.tot}:undefined}}
function marktBesucher(z){return z&&z.mr&&z.rei?z.mr.L.filter(function(e){return lebt(z,e)}).map(function(e){return kurz(z,e)}):[]}
function schaulustige(z){return z&&z.mr&&z.mr.sw&&z.rei?z.mr.sw.L.filter(function(e){return lebt(z,e)}).map(function(e){return kurz(z,e)}):[]}      // TD9: Form wie marktBesucher, dazu sw:1
function alleBesucher(z){return marktBesucher(z).concat(schaulustige(z))}
function besucher(z,i){var L=alle(z);for(var j=0;j<L.length;j++)if(L[j].ri===i&&lebt(z,L[j]))return kurz(z,L[j]);return null}
function reisen(z){var L=[];alle(z).forEach(function(e){if(lebt(z,e))L.push(e.ri)});return L}
// stadtleute.js: was die Person am Markt gekauft hat, und ihr Gold danach
function person(z,p){var k=p.k,td=diebeFehlt(z,k,p.nr);if(td){p.bestohlen=td;p.gold=Math.max(0,(p.gold|0)-td)}var L=z.mr.gek.filter(function(e){return e[0]===k&&e[1]===p.nr});if(!L.length)return p;
 p.gekauft=L.map(function(e){return{tag:e[2],id:e[3],def:e[4],q:e[5],gold:e[6],name:e[7]}});p.gold=Math.max(0,(p.gold|0)-L.reduce(function(s,e){return s+e[6]},0));return p}

// ── Fingerabdruck und Spielstand ──
function txt(f,s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);f(h|0)}
function abdruck(m,f){f(-7701);f(m.nr);f(m.tag);f(m.lt);f(m.plan.length);m.plan.forEach(function(p){f(p[0]);f(p[1])});f(m.L.length);m.L.forEach(function(e){f(e.nr);f(e.k);f(e.pid);f(e.los);f(e.an);f(e.um);f(e.ab);f(e.ri);f(e.rk);f(e.beutel);txt(f,e.art);if(e.bst)f(e.bst.id);if(e.fav)f(e.fav.id);if(e.gn)f(-7702);if(e.mb)f(e.mb)});
 f(m.gek.length);m.gek.forEach(function(e){f(e[0]);f(e[1]);f(e[6]);txt(f,e[3])});f(Object.keys(m.da).length);f(m.zahl.los);f(m.zahl.da);f(m.zahl.heim);f(m.zahl.kauf);
 var w=m.sw;if(w){f(-7709);f(w.nr);f(w.kn);f(w.tag);w.frei.forEach(f);w.plan.forEach(function(p){f(p[0]);f(p[1])});f(w.L.length);w.L.forEach(function(e){f(e.nr);f(e.k);f(e.pid);f(e.los);f(e.an);f(e.um);f(e.ab);f(e.ri);f(e.rk);f(e.beutel)});f(Object.keys(w.da).length);f(w.zahl.los);f(w.zahl.da);f(w.zahl.heim)}}
function stand(m){return JSON.parse(JSON.stringify({format:STAND,nr:m.nr,tag:m.tag,lt:m.lt,plan:m.plan,L:m.L,gek:m.gek,da:m.da,zahl:m.zahl,sw:m.sw}))}
// Kaputte Einträge fallen einzeln weg; unlesbar = null, dann beginnt der Abschnitt leer und Reisende gehen einfach heim
function okFav(f){return G(f&&f.id,1,M31)&&typeof f.n==='string'&&G(f.tot,-1,M31)?{id:f.id,n:f.n.slice(0,80),tot:f.tot}:undefined}      // MV6
function okBst(b){return b&&G(b.id,1,M31)&&['weapon','shield','armor'].indexOf(b.kind)>=0&&typeof b.def==='string'&&G(b.gold,1,M31)?{id:b.id,kind:b.kind,def:b.def.slice(0,30),gold:b.gold}:undefined}      // MV8
function okL(L,max,von,bis){var R=[];L.slice(0,max).forEach(function(e){if(e&&G(e.nr,von,bis)&&G(e.k,0,32767)&&G(e.pid,1,M31)&&G(e.los,0,8191)&&G(e.p,0,3)&&ARTEN.indexOf(e.art)>=0&&G(e.an,0,M31)&&G(e.um,0,M31)&&G(e.ab,0,M31)&&G(e.auf,0,M31)&&G(e.ri,-1,M31)&&G(e.rk,0,M31)&&G(e.ep,0,M31)&&G(e.beutel,0,M31)&&G(e.gold,0,M31))
  R.push({gn:e.gn===1?1:undefined,mb:G(e.mb,1,e.beutel)?e.mb:undefined,nr:e.nr,k:e.k,pid:e.pid,los:e.los,p:e.p,art:e.art,name:String(e.name||'?').slice(0,80),ort:String(e.ort||'?').slice(0,80),beruf:String(e.beruf||'').slice(0,40),haus:String(e.haus||'').slice(0,40),beutel:e.beutel,gold:e.gold,auf:e.auf,an:e.an,um:e.um,ab:e.ab,ri:e.ri,rk:e.rk,ep:e.ep,bst:okBst(e.bst),fav:okFav(e.fav),sw:von>SW0?1:undefined})});return R}
// TD9: fehlt der Abschnitt oder ist er unlesbar, beginnt er zur nächsten Spielstunde neu; wer unterwegs war, geht einfach heim
function okSw(d){if(!d||!G(d.nr,SW0+1,M31)||!G(d.tag,-1,M31)||!Array.isArray(d.L)||!Array.isArray(d.plan))return undefined;var w=swNeu(),k;w.nr=d.nr;w.kn=G(d.kn,SW0+1,M31)?d.kn:SW0+1;w.ep=G(d.ep,-1,M31)?d.ep:-1;if(Array.isArray(d.frei))w.frei=d.frei.filter(function(i){return G(i,0,M31)}).slice(0,1000);w.tag=d.tag;w.L=okL(d.L,512,SW0+1,d.nr-1);
 d.plan.slice(0,100).forEach(function(p){if(Array.isArray(p)&&G(p[0],0,M31)&&G(p[1],1,20))w.plan.push([p[0],p[1]])});
 if(d.da&&typeof d.da==='object')for(k in d.da)if(/^\d+:\d+$/.test(k)&&G(d.da[k],0,M31))w.da[k]=d.da[k];if(d.zahl)for(k in w.zahl)if(G(d.zahl[k],0,M31))w.zahl[k]=d.zahl[k];return w}
function ausStand(d){if(!d||d.format!==STAND||!G(d.nr,1,M31)||!G(d.tag,-1,M31)||!Array.isArray(d.L)||!Array.isArray(d.plan)||!Array.isArray(d.gek))return null;var m=neu();m.nr=d.nr;m.tag=d.tag;m.lt=G(d.lt,-M31,M31)?d.lt:-99;
 d.plan.slice(0,40).forEach(function(p){if(Array.isArray(p)&&G(p[0],0,M31)&&G(p[1],0,ARTEN.length-1))m.plan.push([p[0],p[1]])});
 m.L=okL(d.L,MAX_L,1,d.nr-1);m.sw=okSw(d.sw);
 d.gek.slice(-MAX_GEK).forEach(function(e){if(Array.isArray(e)&&e.length===8&&G(e[0],0,32767)&&G(e[1],1,M31)&&G(e[2],0,M31)&&G(e[6],0,M31))m.gek.push([e[0],e[1],e[2],String(e[3]).slice(0,60),String(e[4]).slice(0,40),e[5]|0,e[6],String(e[7]||'').slice(0,80)])});
 if(d.da&&typeof d.da==='object')for(var k in d.da)if(/^\d+:\d+$/.test(k)&&G(d.da[k],0,M31))m.da[k]=d.da[k];if(d.zahl)for(var q in m.zahl)if(G(d.zahl[q],0,M31))m.zahl[q]=d.zahl[q];return m}

var MR={ARTEN:ARTEN,neu:neu,laden:laden,setzeDaten:setzeDaten,vorab:vorab,schritt:schritt,ankunft:ankunft,ohneRoute:ohneRoute,ziel:ziel,meile:meile,reisen:reisen,besucher:besucher,marktBesucher:marktBesucher,schaulustige:schaulustige,alleBesucher:alleBesucher,amMarkt:amMarkt,
 gekauft:gekauft,bestohlen:bestohlen,warten:warten,ruecklage:ruecklage,nurRuecklagen:nurRuecklagen,an:person,wiederkommen:wiederkommen,reich:reich,artVon:artVon,lage:lage,fehde:fehde,haelt:haelt,nah:nah,ortVon:ortVon,standVon:standVon,aufenthalt:aufenthalt,abdruck:abdruck,stand:stand,ausStand:ausStand,daten:function(){return D},get AUS(){return AUS},aus:function(v){AUS=!!v},get SW_AUS(){return SW_AUS},swAus:function(v){SW_AUS=!!v}};
if(NODE)module.exports=MR;else root.AT3MARKTREISE=MR;
})(typeof self!=='undefined'?self:this);
