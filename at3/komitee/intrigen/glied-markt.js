// WAS DIE DATEI TUT: Cassians Glieder für den Markt, E8 bis E20 (AT3 Schritt PM4, INTRIGENPLANER_FAHRPLAN.md; self.AT3PMMARKT). Weltkern und Node, meldet sich bei kette.js an. Heute lädt sie niemand, das tut PM7.
// E8 aufkaufen · E9 überschwemmen · E10 verstecken · E11 Betrieb kaufen · E12 Monopol · E13 Maut · E14 Sperre · E15 Gilde (a: preis | menge | ziel) · E16 Kredit · E17 Gerücht (a: seuche | krieg | ernte | mangel)
// E18 Brand (a: speicher | brunnen) · E19 Karawane umleiten · E20 Mode. Alle Wirkungen rechnet der Marktkern (hebel.js, hebel-n16b.js, hebel-n16c.js) auf einen Auftrag hin, hier steht kein eigener Preis und keine eigene Folge.
// Die Akte: Der Weltkern kennt keine Preise. Darum fragt vor dem Vortrag jemand den Markt und legt je Glied einen kleinen Zettel nach c.markt (rund 100 Zeichen, c darf höchstens 700 haben):
//  fragen(id, c, A, z) → [{n, art, d}] was noch zu fragen ist (bis zu drei Runden, [] = genug); art wie im Auftragsbuch (buch.js LESEN) oder info und, nur für E19, ladung {liste}. Antworten kommen nach A[n].
//  akte(id, c, A, z) → der Zettel · schluessel(id, c) → sein Name in c.markt (E15.menge, E18.brunnen …) · holen(id, c, frage, z) → Versprechen mit dem fertigen Zettel, frage(art, d) → Versprechen (Hauptkern, Test).
//  Zettel: {t Tag, au Preis in Gold, x Grund der Absage, g Gruppe, v:[Preis heute, ohne uns, mit uns, Tage] (Faktoren aus der Vorschau, fehlt = keine Zusage zum Preis), m Menge, z zweiter Ort …}.
//  Vorhersage: vorschau aus hebel-n16c.js, beim Monopol zMono aus hebel-n16b.js. Abgelehnt wird mit Grund, wo sie weniger als minWirkung bewegt oder wo der Markt auch ohne uns mehr als ruhig wandert (dort trifft sie nicht).
// geht(z, c) → '' oder Textschlüssel pm.markt.nein.<Grund>. Orte mit eigenem Betrieb sind nie Opfer (E11, E16 schaden dort niemandem). vorher(z, c) → {satz, v} für den Weg.
// c: k Ort, w Ware, g Gruppe, zk zweiter Ort, betrieb {typ}; freiwillig gmax (E8, E9), t (E13, E14 Tage), satz (E13), summe (E16), ruhm (E20), warte = so viele Tage wirken lassen, bevor das nächste Glied beginnt, name Ortsname.
// Nach 'fertig' arbeiten weiter (nach): E10 gibt am sechsten Tag frei, E13 holt alle fünf Tage die Maut, E15 ziel bringt täglich Ware ins Ziel. E16 rechnet am Ende ab (ab). Alles Gold geht über AT3PMBUCH.zurueck, also unter den Deckel.
// Kosten: je Glied und Spieltag ein paar Vergleiche, nichts je Bild. Zahlen: daten/komitee-intrigen.json markt, Preise der Hebel aus daten/hebel*.json. Texte: sprache/komitee-intrigen-en.json pm.markt. Notausschalter ?pm=0, ?pm4=0.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',AUS=/[?&]pm4?=0(?![0-9])/.test(Q),TAG=12000,GW=600,P='pm.markt.',DAT=null;
function hol(g,f){if(root[g])return root[g];if(NODE)return root[g]=require('../../'+f);if(typeof root.importScripts==='function'){try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function json(f){if(NODE)return require('../../daten/'+f+'.json');var x=new XMLHttpRequest();x.open('GET','daten/'+f+'.json'+Q,false);x.send();return JSON.parse(x.responseText)}
function D(){if(DAT)return DAT;var I=json('komitee-intrigen');return DAT={M:I.markt,K:I.deckel,A:json('hebel'),B:json('hebel-n16b'),C:json('hebel-n16c')}}
function BU(){return hol('AT3PMBUCH','komitee/intrigen/buch.js')}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function heute(z){return Math.floor(z.tick/TAG)}
function r3(x){return Math.round(x*1000)/1000}
function r2(x){return Math.round(x*100)/100}
function finde(L,f){L=L||[];for(var i=0;i<L.length;i++)if(f(L[i]))return L[i];return null}

// ── Was wo gilt ──
var ART={E15:['preis','menge','ziel'],E17:['krieg','seuche','ernte','mangel'],E18:['speicher','brunnen']};
function art(id,c){var L=ART[id];return L?L.indexOf(c.a)>=0?c.a:L[0]:''}
function schluessel(id,c){var a=art(id,c);return id+(a?'.'+a:'')}
function zettel(id,c){var a=c.markt&&c.markt[schluessel(id,c)];return a&&typeof a==='object'?a:null}
function eigen(z,k){return (z.heb&&z.heb.betr||[]).some(function(b){return b.k===k})}
function zelle(z){var g=z&&z.gla;return g&&g.sx>=0&&g.sy>=0?Math.floor(g.sx/1024)+Math.floor(g.sy/1024)*GW:-1}
function orteN(z){var A=z.wg&&z.wg.ans;return A&&A.kopf?Math.min(A.orte.length,A.kopf[0]):0}
// Erreicht die Mode den Ort? Dieselbe Rechnung wie im Marktkern, dort über Cassian höchstens die 24 nächsten Orte
function modeBis(z,c){var H=hol('AT3HEBEL16C','hebel-n16c.js'),n=orteN(z),e=zelle(z);if(!H||!n||e<0)return false;var J=Object.assign({},D().C.mode,{maxOrte:D().M.E20.orte});return H.erreicht({J:{mode:J}},z.wg.ans,{hat:new Uint8Array(n).fill(1)},n,e,+c.ruhm||0).orte.indexOf(c.k)>=0}
function weg(z,a,b){var R=hol('AT3REISEN','reisen.js'),d=null,A=z&&z.wg&&z.wg.ans;try{d=R&&R.dauer(a,b,1)}catch(e){}if(d&&d.t>0)return d.t;return A?Math.ceil(hol('AT3HEBEL16C','hebel-n16c.js').abstand(A,a,b)*1024*1.3/15*10):TAG}      // Karren; ohne Straßennetz Luftlinie × 1,3
// Karawanen mit Ziel k, die unterwegs sind oder heute noch aufbrechen (echte Reisen im Weltkern: Handel und Versorgung, nur hin), nächste zuerst. Ein Gang durch die Reisen, nur wenn E19 dran ist
function karawanen(z,k){var R=hol('AT3REISEGRUND','reisegruende.js'),L=[],g=z&&z.rei;if(!R||!g)return L;for(var i=0;i<g.hoch;i++){if(!(g.info[i]&R.GRUND_BIT)||((g.wer[i]>>>15)&7)>1)continue;var e=R.zustand(z,i);if(e&&e.nach===k&&(e.zu==='weg'||e.zu==='bald')&&!(e.an>=0&&e.an<z.tick+600))L.push({s:[e.heim,e.gi,e.los,0,e.ab,e.von,e.nach],an:e.an>=0?e.an:e.ab+TAG})}
 return L.sort(function(a,b){return a.an-b.an||a.s[0]-b.s[0]}).slice(0,24)}

// ── Preise der Hebel, dieselben Formeln wie wirtschaftshebel.js (der Test vergleicht) ──
function kost(x,mj,q){return Math.ceil(q*x.b*(x.p+Math.max(x.p,hol('AT3MARKT','markt.js').ziel(mj,Math.max(0,x.v-q),x.an,x.be)))/2)}
function hoechstens(x,mj,q,gold){q=Math.min(q,Math.floor(x.v));if(q<=0||kost(x,mj,q)<=gold)return Math.max(0,q);var a=0,b=q;while(b-a>1){var m=Math.floor((a+b)/2);if(kost(x,mj,m)<=gold)a=m;else b=m}return a}
function kBetrieb(b){var B=D().A.betrieb,pl=b.pmin<B.pleiteP;return{preis:Math.max(1,Math.ceil(b.wert*B.preisTage*(pl?B.pleiteRabatt:1))),ertrag:Math.max(0,Math.round(b.basis*B.marge)),pleite:pl}}
function kMangel(x){var M=D().A.mangel;return Math.ceil(M.bestechungGrund+M.bestechungAnteil*Math.floor(x.v*M.anteil)*x.b*x.p)}
function kMono(g,R){var B=D().B.mono;return Math.ceil(B.grund+B.anteil*g.wert*Math.max(1,R.orte)*B.tage)}
function kMaut(s,t,R){var B=D().B.maut;return Math.ceil(B.grund+B.anteil*R.einfuhr*s*t)}
function kSperre(t,R){var B=D().B.sperre;return Math.ceil((B.grundTag+B.anteilTag*R.einfuhr)*t)}
function kGilde(a,w){var B=D().B.gilde,x=a==='preis'?B.preisAnteil:a==='menge'?B.mengeAnteil*B.menge:B.zielAnteil*B.ziel;return Math.ceil(B.grund+x*Math.max(0,w.an||0)*w.b*w.p*B.tage)}

// ── Vorhersage: aus der Antwort der Vorschau die Gruppe, um die es geht (g) oder die sich am stärksten bewegt ──
function vor(V,g,sinkt,nur){var M=D().M,b=null,un=0;(V&&V.gruppen||[]).forEach(function(x){if(g&&x.id!==g||nur&&!nur(x.id)||!(x.ohne>0)||!(x.jetzt>0))return;if(Math.abs(x.ohne/x.jetzt-1)>M.ruhig){un=1;return}
  var d=(x.mit/x.ohne-1)*(sinkt?-1:1);if(d>=M.minWirkung&&(!b||d>b.d))b={d:d,g:x.id,v:[r3(x.jetzt),r3(x.ohne),r3(x.mit),V.tage]}});return b||{x:un?'unruhig':'nichts'}}
// Fahren keine Händler mehr, fehlt nicht nur, was sie bringen, es bleibt auch da, was sie holen. Teurer wird es nur, wo der Ort ohne Händler zu wenig hätte: rinfo rechnet das als zMono bei Kürzung 0 (cut, 0 selbst hieße „Vorgabe“)
var OHNE=1e-9;
function knapp(R){return function(id){var g=finde(R.gruppen,function(e){return e.id===id});return !!g&&g.ein>=D().M.minEinfuhr&&g.zMono>g.p*1.02}}
function setze(a,V,g,sinkt,nur){var r=vor(V,g,sinkt,nur);if(r.x)a.x=r.x;else{a.g=r.g;a.v=r.v}return a}
function vs(c,k,tage,e){return{n:'vor',art:'vorschau',d:{k:k,tage:tage,e:e}}}
function ang(A,w){var x=A&&A.w&&A.w[w];return x&&x.p>0?x:null}
function T(id){return D().M[id].schau}
// Angebot des Orts und die Gruppe der Ware: nennt c sie nicht, steht sie in der Auskunft (info)
function angF(c){var L=[{n:'ang',art:'angebot',d:{k:c.k,l:[c.w]}}];if(!c.g)L.push({n:'info',art:'info',d:{k:c.k}});return L}
function grp(c,A){var w=finde(A.info&&A.info.waren,function(e){return e.id===c.w});return c.g||w&&w.g||''}

// ── Je Glied: frag(c, A, z) → Fragen, akt(c, A, z) → Zettel ohne Tag ──
var X={
E8:{frag:function(c,A){if(!A.ang)return angF(c);var m=this.m(c,A);return m>0&&!A.vor?[vs(c,c.k,T('E8'),{art:'liefer',g:grp(c,A),m:-m})]:[]},
 m:function(c,A){var x=ang(A.ang,c.w),N=D().M.E8;return x?hoechstens(x,A.ang.mj,Math.floor(x.v*N.anteil),c.gmax>0?c.gmax:N.gmax):0},
 akt:function(c,A){var m=this.m(c,A),x=ang(A.ang,c.w);if(!x)return{x:'ware'};if(m<D().M.minMenge)return{x:'leer'};return setze({au:kost(x,A.ang.mj,m),m:m},A.vor,grp(c,A))}},
E9:{frag:function(c,A){if(!A.ang)return angF(c).concat(ganz(c.zk,0,1048575)?[]:[{n:'nb',art:'nachbarn',d:{k:c.k,max:D().M.E9.nachbarn}}]);var N=this.nb(c,A).filter(function(k){return !(('a'+k) in A)});
  if(N.length)return N.map(function(k){return{n:'a'+k,art:'angebot',d:{k:k,l:[c.w]}}});var q=this.quelle(c,A),x=ang(A.ang,c.w);return q&&x.p>=D().A.betrieb.pleiteP&&!A.vor?[vs(c,c.k,T('E9'),{art:'liefer',g:grp(c,A),m:q.m})]:[]},
 nb:function(c,A){return ganz(c.zk,0,1048575)?[c.zk]:(Array.isArray(A.nb)?A.nb:[]).map(function(e){return e.k})},
 // billigste Quelle: höchstens die Hälfte ihres Vorrats, höchstens gmax Gold
 quelle:function(c,A){var x=ang(A.ang,c.w),N=D().M.E9,b=null;if(!x)return null;this.nb(c,A).forEach(function(k){var y=ang(A['a'+k],c.w);if(!y)return;var m=hoechstens(y,A['a'+k].mj,Math.floor(Math.min(x.v*N.anteil,y.v/2)),c.gmax>0?c.gmax:N.gmax);if(m<D().M.minMenge)return;var g=kost(y,A['a'+k].mj,m);if(!b||m*b.g>b.m*g*1.0001&&m>=b.m*.7||m>b.m*1.4)b={k:k,m:m,g:g}});return b},
 akt:function(c,A,z){var x=ang(A.ang,c.w),q=this.quelle(c,A);if(!x)return{x:'ware'};if(x.p<D().A.betrieb.pleiteP)return{x:'billig'};if(!q)return{x:'quelle'};var d=weg(z,q.k,c.k),N=D().M.E9;return setze({au:q.g+N.karrenGrund+Math.ceil(N.karrenTag*d/TAG),m:q.m,z:q.k,d:d},A.vor,grp(c,A),1)}},
E10:{frag:function(c,A){if(!A.ang)return angF(c);var x=ang(A.ang,c.w),m=x?Math.floor(x.v*D().A.mangel.anteil):0;return m>0&&!A.vor?[vs(c,c.k,T('E10'),{art:'liefer',g:grp(c,A),m:-m})]:[]},
 akt:function(c,A){var x=ang(A.ang,c.w),m=x?Math.floor(x.v*D().A.mangel.anteil):0;if(!x)return{x:'ware'};if(m<D().M.minMenge)return{x:'leer'};return setze({au:kMangel(x),m:m},A.vor,grp(c,A))}},
E11:{frag:function(c,A){return A.info?[]:[{n:'info',art:'info',d:{k:c.k}}]},
 b:function(c,A){var t=c.betrieb&&c.betrieb.typ||c.betrieb;return finde(A.info&&A.info.betriebe,function(b){return !t||b.typ===t})},
 akt:function(c,A){var b=this.b(c,A);if(!b)return{x:'betrieb'};var k=kBetrieb(b);return k.ertrag>0?{au:k.preis,e:k.ertrag,b:b.typ,n:String(b.name).slice(0,40),an:b.n}:{x:'ertrag'}}},
E12:{frag:function(c,A){return A.ri?[]:[{n:'ri',art:'rinfo',d:{k:c.k,cut:D().B.mono.cut}},vs(c,c.k,T('E12'),{art:'liefer',g:c.g,m:0})]},
 akt:function(c,A){var R=A.ri,g=finde(R&&R.gruppen,function(e){return e.id===c.g}),V=A.vor;if(!g||!(g.wert>0))return{x:'ware'};if(finde(R.rechte,function(e){return e.art==='mono'&&e.g===c.g&&e.aktiv}))return{x:'schon'};
  return setze({au:kMono(g,R),o:R.orte},V&&{tage:V.tage,gruppen:V.gruppen.map(function(e){return{id:e.id,jetzt:e.jetzt,ohne:e.ohne,mit:Math.max(e.ohne,g.zMono)}})},c.g)}},
E13:{frag:function(c,A){return A.ri?[]:[{n:'ri',art:'rinfo',d:{k:c.k,cut:OHNE}},vs(c,c.k,T('E13'),{art:'meiden',g:-1})]},
 t:function(c){return ganz(c.t,5,30)?c.t:D().M.E13.tage},s:function(c){return c.satz>=0.01&&c.satz<=0.5?c.satz:D().M.E13.satz},
 akt:function(c,A){var R=A.ri,t=this.t(c),s=this.s(c),a;if(!R)return{x:'frage'};if(!(R.einfuhr>=D().M.minHandel))return{x:'handel'};if(finde(R.rechte,function(e){return e.art==='maut'&&e.aktiv}))return{x:'schon'};a=setze({au:kMaut(s,t,R),l:t,s:s,e:Math.round(R.einfuhr*s*t)},A.vor,c.g,0,knapp(R));delete a.x;return a}},      // Kernwirkung ist die Maut, der Preis nur eine Zugabe
E14:{frag:function(c,A){return A.ri?[]:[{n:'ri',art:'rinfo',d:{k:c.k,cut:OHNE}},vs(c,c.k,this.t(c),{art:'meiden',g:-1})]},t:function(c){return ganz(c.t,7,30)?c.t:D().M.E14.tage},
 akt:function(c,A){var R=A.ri,t=this.t(c);if(!R)return{x:'frage'};if(!(R.einfuhr>=D().M.minHandel))return{x:'handel'};if(finde(R.rechte,function(e){return e.art==='sperre'&&e.aktiv}))return{x:'schon'};return setze({au:kSperre(t,R),l:t},A.vor,c.g,0,knapp(R))}},
E15:{frag:function(c,A){if(!A.info)return[{n:'info',art:'info',d:{k:c.k}}];var w=this.w(c,A),a=art('E15',c),B=D().B.gilde;return w&&w.an>0&&a==='menge'&&!A.vor?[vs(c,c.k,T('E15'),{art:'liefer',g:w.g,m:-w.an*B.menge*T('E15')})]:[]},
 w:function(c,A){return finde(A.info&&A.info.waren,function(w){return w.id===c.w})},
 akt:function(c,A){var w=this.w(c,A),a=art('E15',c),B=D().B.gilde;if(!w)return{x:'ware'};if(a==='preis')return w.v>=D().M.minMenge?{au:kGilde(a,w),g:w.g,s:B.rabatt}:{x:'leer'};if(!(w.an>=D().M.minAngebot))return{x:'gilde'};
  var r={au:kGilde(a,w),m:r2(w.an*(a==='menge'?B.menge:B.ziel)),s:a==='menge'?B.menge:B.ziel};return a==='menge'?setze(r,A.vor,w.g):r}},
E16:{frag:function(c,A){return A.info?[]:[{n:'info',art:'info',d:{k:c.k}}]},
 akt:function(c,A){var pl=D().A.betrieb.pleiteP,t=c.betrieb&&c.betrieb.typ||c.betrieb,L=(A.info&&A.info.betriebe||[]).filter(function(b){return !t||b.typ===t}),b=finde(L,function(b){return b.pmin<pl&&kBetrieb(b).ertrag>0});if(!b)return{x:L.length?'gesund':'betrieb'};
  return{au:ganz(c.summe,1,1e6)?c.summe:D().M.E16.summe,e:kBetrieb(b).ertrag,b:b.typ,n:String(b.name).slice(0,40)}}},
E17:{frag:function(c,A){var a=art('E17',c);return A.vor?[]:[{n:'ri',art:'rinfo',d:{k:c.k,cut:OHNE}},vs(c,c.k,T('E17'),a==='mangel'?{art:'stuermen',g:c.g}:{art:'meiden',g:a==='ernte'?c.g==='crops'?'crops':'food':-1})]},
 akt:function(c,A){var a=art('E17',c),R=A.ri;if(!R)return{x:'frage'};if(a==='mangel'&&!c.g)return{x:'ware'};var g=a==='ernte'?c.g==='crops'?'crops':'food':c.g,e=g?finde(R.gruppen,function(x){return x.id===g}):null;if(!(R.einfuhr>=D().M.minHandel)||g&&!(e&&e.ein>=(a==='mangel'?D().M.minSturm:D().M.minEinfuhr)))return{x:'handel'};if(a==='mangel'&&e.p>D().M.teuer)return{x:'teuer'};return setze({au:D().C.geruecht.preis},A.vor,g,a==='mangel',a==='mangel'?null:knapp(R))}},
E18:{frag:function(c,A){var a=art('E18',c);return A.vor?[]:[vs(c,c.k,D().M.E18[a],a==='speicher'?{art:'speicher',g:c.g}:{art:'brunnen'})]},
 akt:function(c,A){var a=art('E18',c),S=D().C.sabotage;return a==='speicher'&&!c.g?{x:'ware'}:setze({au:S[a].preis},A.vor,a==='speicher'?c.g:S.brunnen.gruppen.indexOf(c.g)>=0?c.g:'')}},
E19:{frag:function(c,A,z){var l=[];karawanen(z,c.k).forEach(function(e){l=l.concat(e.s)});return A.ri?[]:[{n:'ri',art:'rinfo',d:{k:c.k}},{n:'nb',art:'nachbarn',d:{k:c.k,max:5}}].concat(l.length?[{n:'lad',art:'ladung',d:{k:c.k,liste:l}}]:[])},      // welche es trifft und was darauf liegt, weiß heute niemand: genommen wird die nächste beladene
 akt:function(c,A,z){var U=D().C.umleiten,N=D().M.E19,zk=ganz(c.zk,0,1048575)?c.zk:null,L=karawanen(z,c.k),b=1e9;if(!A.ri)return{x:'frage'};if(!(A.ri.einfuhr>=D().M.minHandel)||L.length<N.unterwegs||!finde(Array.isArray(A.lad)?A.lad:[],function(e){return e&&e.st===0}))return{x:'handel'};
  if(zk==null&&Array.isArray(A.nb))A.nb.forEach(function(e){var m=L.filter(function(x){return x.s[5]===e.k}).length;if(m<b){b=m;zk=e.k}});      // der Nachbar, aus dem die wenigsten kommen: heimschicken gilt nicht
  return zk==null?{x:'ziel'}:{au:U.preis+U.jeWache*N.wachen,z:zk}}},
E20:{frag:function(c,A){return A.vor?[]:[vs(c,c.k,T('E20'),{art:'mode',g:c.g})]},akt:function(c,A){return c.g?setze({au:D().C.mode.preis},A.vor,c.g):{x:'ware'}}}};

function fragen(id,c,A,z){return AUS||!X[id]||!ganz(c.k,0,1048575)?[]:X[id].frag(c,A||{},z)}
function akte(id,c,A,z){var a=X[id]?X[id].akt(c,A||{},z):{x:'frage'},t=-1,n;for(n in A||{})if(A[n]&&ganz(A[n].tag,0,1e9))t=Math.max(t,A[n].tag);a.t=t>=0?t:z?heute(z):0;return a}
function holen(id,c,frage,z){var A={},runde=0;return(function noch(){var F=fragen(id,c,A,z);if(!F.length||runde++>4)return Promise.resolve(akte(id,c,A,z));return Promise.all(F.map(function(f){return Promise.resolve(frage(f.art,f.d)).then(function(a){A[f.n]=a||{leer:1}})})).then(noch)})()}

// ── Aufträge und Antworten ──
function auftrag(a,d){return{kern:'markt',art:a,d:d}}
function basis(q){var n=+q.slice(q.lastIndexOf('.')+1);return n-n%50}
// Ein weiterer Auftrag, bevor das Glied fertig ist (E9, E19): Nummern ab +30 desselben Kettenplatzes, damit die Antwort hierher zurückfindet
function mehr(z,c,s,id,a){var q=BU().auf(z,c.ziel,id,Object.assign({nr:s.q0+30+(s.nr=(s.nr|0)+1)},a));if(!q)s.nein=1;return q}
function gold(z,c,s,g){var r=BU().zurueck(z,c.ziel,g);s.ein=(s.ein|0)+r.gebucht;s.zw=(s.zw|0)+r.behalten}
var LEER={kauf:1,mangel:1,gmenge:1,gziel:1};
function taugt(a,A){return !!A&&!A.nein&&!(LEER[a]&&!(A.m>0))&&!(a==='sabotage'&&A.art==='brunnen'&&!(A.gruppen&&A.gruppen.length))&&!(a==='sabotage'&&A.art==='speicher'&&!(A.weg&&A.weg[0][1]>0))}
function liefern(z,c,s){var d=Math.min(heute(z),s.bis)-s.l;if(d>0&&BU().ware(z,c.ziel,c.w,r2(s.m*d),c.k)!=null)s.l+=d}      // Gilde liefert ins Ziel, nie ins Lager des Spielers
// Kredit: am Ende zahlt er mit Zins für die Tage oder der Betrieb gehört uns. Wer zahlt, steht wie in hebel.js von Anfang an fest
function abrechnen(z,c,s,a,wie){if(s.fr||!s.ok)return;s.fr=1;var K=D().B.kredit.betr,H=hol('AT3HEBEL','hebel.js'),n=0,q=String(c.ziel)+c.k,i,S=z.pm&&z.pm.z&&z.pm.z[c.ziel],d=Math.min(K.tage,Math.max(0,heute(z)-s.t));for(i=0;i<q.length;i++)n=Math.imul(n,31)+q.charCodeAt(i)|0;
 if(wie!=='abgenommen'&&S&&!S.betr&&H.faellt({id:n&2147483647,risiko:K.risikoPleite})&&BU().betrieb(z,c.ziel,{k:c.k,typ:a.b,name:a.n,ertrag:a.e})){s.pf=1;return}gold(z,c,s,Math.floor(a.au*(1+K.zins/100*d/K.tage)))}

var AN={
E8:function(z,c,s,a){return[auftrag('kauf',{k:c.k,w:c.w,m:a.m,gmax:a.au})]},
E9:function(z,c,s,a){var da=BU().ware(z,c.ziel,c.w,0,c.k)||0;return da>=1?[this.kippe(c,Math.min(da,a.m))]:[auftrag('kauf',{k:a.z,w:c.w,m:a.m,gmax:a.au})]},
E10:function(z,c){var M=D().A.mangel;return[auftrag('mangel',{k:c.k,w:c.w,anteil:M.anteil,t:M.tage})]},
E11:function(z,c,s,a){s.id=BU().betrieb(z,c.ziel,{k:c.k,typ:a.b,name:a.n,ertrag:a.e});s.ok=1;return s.id?[]:null},
E12:function(z,c){var B=D().B.mono;return[auftrag('mono',{k:c.k,g:c.g,t:B.tage,cut:B.cut})]},
E13:function(z,c,s,a){return[auftrag('maut',{k:c.k,t:a.l,satz:a.s})]},
E14:function(z,c,s,a){return[auftrag('sperre',{k:c.k,t:a.l})]},
E15:function(z,c){var B=D().B.gilde,a=art('E15',c),d={k:c.k,w:c.w,t:B.tage};if(a==='preis')d.rabatt=B.rabatt;else d.anteil=a==='menge'?B.menge:B.ziel;return[auftrag('g'+a,d)]},
E16:function(z,c,s){s.ok=1;return[]},
E17:function(z,c){var d={k:c.k,a:art('E17',c)};if(d.a==='mangel')d.g=c.g;return[auftrag('geruecht',d)]},
E18:function(z,c){var d={k:c.k,a:art('E18',c)};if(d.a==='speicher')d.g=c.g;return[auftrag('sabotage',d)]},
E19:function(z,c,s,a){var e=this.naechste(z,c,s,a);return[e?this.wende(c,s,a,e):auftrag('nachbarn',{k:c.k,max:1})]},      // ohne Karawane nur eine Frage: Die Antwort nennt die Kennung, morgen sieht er wieder nach
E20:function(z,c){return[auftrag('mode',{k:c.k,zelle:zelle(z),ruhm:+c.ruhm||0,g:c.g})]},
kippe:function(c,m){return auftrag('flut',{k:c.k,w:c.w,m:m,t:D().A.flutTage,dump:D().A.flutDump})},
naechste:function(z,c,s,a){return finde(karawanen(z,c.k),function(e){return e.s[5]!==a.z&&(s.h||[]).indexOf(e.s[0]+'.'+e.s[2])<0})},
wende:function(c,s,a,e){(s.h=s.h||[]).push(e.s[0]+'.'+e.s[2]);return auftrag('umleiten',{k:c.k,schl:e.s,ziel:a.z})}};

// ── Das Glied, wie kette.js es will ──
function glied(id){var OHNE=id==='E11'||id==='E16',O={id:id,system:'hebel',maenner:0,ersatz:null,
 geht:function(z,c){if(AUS)return'off';var a,G='',b,p;if(!c||!ganz(c.k,0,1048575))return P+'nein.ziel';a=zettel(id,c);if(!a)return P+'nein.frage';if(a.x)return P+'nein.'+a.x;if(!(a.au>0))return P+'nein.frage';if(heute(z)-a.t>D().M.frisch)return P+'nein.alt';
  if(!OHNE&&eigen(z,c.k))return P+'nein.eigen';
  if(id==='E11'){b=(z.heb&&z.heb.betr||[]);p=b.filter(function(x){return z.pm&&(z.pm.betr||[]).indexOf(x.id)>=0});if(b.filter(function(x){return x.k===c.k&&x.typ===a.b}).length>=a.an)G='voll';else if(p.length>=D().K.betriebe||p.reduce(function(s,x){return s+x.ertrag},0)>=D().K.betriebJeTag)G='genug'}
  if(id==='E12'&&orteN(z)&&hol('AT3HEBEL16B','hebel-n16b.js').gebiet(z.wg.ans,orteN(z),c.k).orte.some(function(k){return eigen(z,k)}))G='eigen';
  if(id==='E9'&&eigen(z,a.z))G='eigen';
  if(id==='E20'&&!modeBis(z,c))G='ruhm';return G?P+'nein.'+G:''},
 preis:function(z,c){var a=zettel(id,c);return a&&a.au>0?a.au:0},
 warte:function(c){return Math.max(D().M[id].warte||1,ganz(c.warte,1,20)?c.warte:1)},
 tage:function(z,c){var a=zettel(id,c)||{};return id==='E9'?Math.ceil((a.d||TAG)/TAG)+1+O.warte(c):id==='E19'?D().M.E19.suche+O.warte(c)-1:O.warte(c)},
 dauer:function(z,c){var a=zettel(id,c)||{},B=D().B,C=D().C;return a.l||{E9:D().A.flutTage,E10:D().M.E10.frei,E12:B.mono.tage,E15:B.gilde.tage,E16:B.kredit.betr.tage,E17:(C.geruecht.arten[art(id,c)]||{}).tage,E18:art(id,c)==='brunnen'?C.sabotage.brunnen.tage:1,E20:C.mode.tage}[id]||1},      // so lange wirkt es
 an:function(z,c,s){var a=zettel(id,c);if(AUS||!a)return null;s.t=heute(z);return AN[id](z,c,s,a)},
 antwort:function(z,c,s,e){var a=zettel(id,c)||{},A=e.antwort,k=e.art;if(s.q0==null)s.q0=basis(e.kennung);
  if(k==='beute'||k==='einzug'){if(A&&!A.nein&&A.gold>0)gold(z,c,s,Math.floor(A.gold*(k==='beute'?D().A.mangel.beuteAnteil:1)));return}
  if(k==='nachbarn'){s.w=1;return}if(!taugt(k,A)){if(k==='umleiten')s.w=1;else s.nein=1;return}
  if(k==='kauf'){if(id==='E9'){s.m=A.m;s.da=z.tick+(a.d||TAG)}else{s.m=A.m;s.ok=1;s.ab=heute(z)}s.au=A.gold;var rest=a.au-A.gold-(id==='E9'?D().M.E9.karrenGrund+Math.ceil(D().M.E9.karrenTag*a.d/TAG):0);if(rest>0)gold(z,c,s,rest);return}      // Wechselgeld kommt zurück
  s.ok=1;s.ab=heute(z);if(k==='flut')gold(z,c,s,A.gold);if(A.m>0)s.m=r2(A.m);if(k==='mangel'||k==='maut')s.q=e.kennung;if(k==='gziel'){s.l=heute(z);s.bis=s.l+D().B.gilde.tage}
  if(k==='umleiten'){s.zu=A.ziel;s.ka=A.an;s.m=r2(A.waren.reduce(function(m,w){return m+w.m},0))}},
 tag:function(z,c,s){var a=zettel(id,c)||{},t=heute(z),e;if(s.nein)return'gescheitert';
  if(id==='E9'&&s.da!=null&&z.tick>=s.da){delete s.da;var B=BU(),b=B.ware(z,c.ziel,c.w,-s.m,a.z);if(b==null)return'gescheitert';B.ware(z,c.ziel,c.w,s.m,c.k);if(!mehr(z,c,s,id,AN.kippe(c,s.m)))return'gescheitert'}
  if(id==='E19'&&s.w){if(t-s.t>=D().M.E19.suche)return'gescheitert';e=AN.naechste(z,c,s,a);if(e){delete s.w;if(!mehr(z,c,s,id,AN.wende(c,s,a,e)))return'gescheitert'}}
  if(!s.ok)return'laeuft';if(s.l!=null)liefern(z,c,s);return t-(id==='E9'?s.ab:s.t)>=O.warte(c)?'fertig':'laeuft'},
 nach:function(z,c,s){var a=zettel(id,c)||{},t=heute(z);if(s.l!=null)liefern(z,c,s);if(id==='E10'&&s.q&&!s.fr&&t-s.t>=D().M.E10.frei){s.fr=1;return[auftrag('beute',{k:c.k,von:s.q})]}
  if(id==='E13'&&s.q&&t-s.t<=a.l+D().M.E13.hole&&t-(s.h||s.t)>=D().M.E13.hole){s.h=t;return[auftrag('einzug',{k:c.k,von:s.q})]}if(id==='E16'&&t-s.t>=D().B.kredit.betr.tage)abrechnen(z,c,s,a,'fertig')},
 zeile:function(z,c,s){var a=zettel(id,c)||{},w=id==='E9'&&s.da!=null?'karren':id==='E19'&&s.w?'suche':s.ok?'da':'an';return{satz:[P+schluessel(id,c)+'.'+w,worte(z,c,a,s)],spieler:null}},
 vorher:function(z,c){var a=zettel(id,c);if(!a||a.x)return null;var n=P+schluessel(id,c);return{satz:[n+(a.v||/^E(11|16)$/.test(id)||schluessel(id,c)==='E15.preis'?'.vor':'.vor0'),worte(z,c,a,{})],v:a.v||null}},
 ab:function(z,c,s,wie){if(id==='E16')abrechnen(z,c,s,zettel(id,c)||{},wie)}};return O}
// Was in den Sätzen steht. Namen: Orte aus dem Ortsnamen, Waren und Gruppen aus ihrer englischen Kennung
function ortsname(z,k){var N=hol('AT3ORTSNAMEN','ortsnamen.js'),W=z.wg;try{return N.name(W.seed,W.ans.orte[k]&0xffffff,W.ans.orte[k]>>>24,W.ans.vk)}catch(e){return'that town'}}
function wort(s){return String(s||'goods').replace(/-/g,' ')}
function worte(z,c,a,s){var v=a.v,p=v?Math.round((v[2]/v[1]-1)*100):0;return{ort:c.name||ortsname(z,c.k),w:wort(c.w||a.g||c.g),g:wort(a.g||c.g),p:Math.abs(p),t:v?v[3]:0,n:Math.round(s.m||a.m||0),e:a.b?Math.min(a.e,D().K.betriebJeTag):a.e||0,b:a.n||'',au:a.au||0,s:Math.round((a.s||0)*100),l:a.l||0,zk:a.z!=null?ortsname(z,a.z):''}}

var L=Object.keys(X).map(glied),API={AUS:AUS,glieder:L,fragen:fragen,akte:akte,holen:holen,schluessel:schluessel,karawanen:karawanen,preise:{kost:kost,mangel:kMangel,betrieb:kBetrieb,mono:kMono,maut:kMaut,sperre:kSperre,gilde:kGilde}};
var KE=hol('AT3PMKETTE','komitee/intrigen/kette.js');if(KE&&!AUS)L.forEach(function(g){KE.glied(g)});
if(NODE)module.exports=API;root.AT3PMMARKT=API;
})(typeof self!=='undefined'?self:globalThis);
