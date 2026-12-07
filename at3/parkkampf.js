// WAS DIE DATEI TUT: Kämpfe im Hintergrund (AT3 Schritt N18b2): Die Kampfgruben „Fighting Pit“ ruhender Parks (parks.js) kämpfen weiter, während der Spieler einen anderen Park ansieht.
// Zuschauer: parks.js zahl() meldet, wie viele Gäste als Zahl eine Attraktion besucht haben; gaeste() verteilt sie reihum auf die Attraktionen, was auf eine Grube fällt, stellt
// sich dort an (kampfgrube-betrieb.js einlass). Kampf: je Sekunde wird höchstens ein ruhender Park angesehen (eigener Zeiger hk.rp), höchstens ein Kampf zugleich und höchstens
// einer je TAKT Ticks über alle ruhenden Parks; jede Grube höchstens einmal je PERIODE (Nummern wie im angesehenen Park, darum gehen Wetten und letzter Kampf beim Umschalten
// nahtlos weiter). Wer länger warten muss, wartet in der Schlange der Grube (höchstens 2 Füllungen).
// Ablauf über die Kerne wie N12k1c: Der Weltkern legt Seed und Kampfart fest (kurz), der Hauptkern lässt den Kampf im Kampfkern rechnen (kampfkern.js, unverändert) und schickt
// das Ergebnis mit dem Befehl grubeKampf und der Park-Kennung p zurück; Gebühr der Wetten in die Kasse dieses Parks. Kein Ergebnis bis zur FRIST: abgesagt, alle Wetten zurück.
// Auch ein Kampf, den der Spieler beim Wegschalten mitten im Lauf verlassen hat, wird hier zu Ende gebracht. Kampf im angesehenen Park hat Vorrang.
// Spielstand z.prk.hk, Fingerabdruck. Kosten (Regel 14): je Sekunde fest ein Park, je TAKT ein Kampf, egal ob 2 oder 8 Parks; Hauptkern eine kleine Frage alle 2 s.
// Zahlen sind Vorschläge (Regel 11): TAKT, FRIST. Notausschalter ?n18b2=0 (ruhende Gruben stehen still wie in N18b1).
(function(root){
'use strict';
var TAKT=600, FRIST=2400, MAX=8, M31=2147483647;      // 30 s zwischen zwei Kämpfen, 120 s Frist für das Ergebnis (auf 3× sind das 40 s)
var AUS=!!(root.location&&/[?&]n18b2=0/.test(root.location.search||''));
function KG(){if(root.AT3KAMPFGRUBEBETRIEB)return root.AT3KAMPFGRUBEBETRIEB;if(typeof module!=='undefined'&&module.exports)return require('./kampfgrube-betrieb.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('kampfgrube-betrieb.js'+((root.location&&root.location.search)||''))}catch(e){return null}}return root.AT3KAMPFGRUBEBETRIEB||null}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function an(){var K=KG();return !AUS&&!!K&&!K.aus()}
function grube(b){return !!b&&!!b.fertig&&b.id==='fighting-pit'}

// ── Weltkern ──
// n Gäste haben eine Attraktion besucht (z zeigt auf den ruhenden Park, P = park(z), vor = Besuche bisher): reihum auf alle Attraktionen, Anteil der Gruben in ihre Schlange
function gaeste(z,P,n,vor){if(!n||!an())return;var nA=P.attr.length,r=vor%nA,i;
 for(i=0;i<nA;i++){var a=P.attr[i];if(!grube(z.kb.bauten[a]))continue;var d=(i-r+nA)%nA,m=n>d?Math.floor((n-1-d)/nA)+1:0;if(m)KG().einlass(z,a,m)}}
function offen(e){return e.nr!==-1&&!(e.l&&e.l.nr===e.nr)}
// Ergebnis (oder null = abgesagt) in den Park buchen, egal ob er inzwischen wieder angesehen wird
function abschluss(z,r){var P=z.prk,l=P.hk.l;P.hk.l=null;var ak=l.p===P.akt,rec=P.n[l.p],t=ak?z.pbt:rec&&rec.pbt,e=t&&t.kg&&t.kg.v[l.a];
 if(!e||e.nr!==l.nr||!offen(e))return;zahlen(z,t,e,r,ak?null:rec)}
function zahlen(z,t,e,r,rec){var g=KG().buche(t,e,e.nr,r);if(!g)return;if(rec)rec.gold=Math.min(1e9,rec.gold+g);else t.offen+=g;t.zaehler++}
// Eine Sekunde (aus parks.js schritt)
function schritt(z){if(!an())return;var P=z.prk,N=P.n.length;if(N<2)return;var h=P.hk||(P.hk={rp:0,kd:0,l:null});
 if(h.l){if(z.tick>=h.l.bis)abschluss(z,null);return}
 if(z.tick<h.kd)return;
 var i=(h.rp+1)%N;if(i===P.akt)i=(i+1)%N;h.rp=i;var rec=P.n[i];if(!rec.kb||!rec.pbt||!rec.pbt.kg)return;
 var K=KG(),t=rec.pbt,B=rec.kb.bauten,best=-1,bn=0,alt=false;
 for(var a=0;a<B.length;a++){if(!grube(B[a]))continue;var e=t.kg.v[a];if(!e)continue;
  if(offen(e)){if(!e.zu||e.r&&e.r.nr===e.nr){zahlen(z,t,e,e.zu?e.r:null,rec);continue}best=a;alt=true;break}      // beim Wegschalten verlassener Kampf: Ergebnis schon da → auszahlen, sonst zu Ende bringen
  if(e.w>0&&e.nr!==K.lauf(z.tick,a).nr&&(best<0||e.nr<bn)){best=a;bn=e.nr}}      // am längsten ohne Kampf zuerst
 if(best<0)return;var q=t.kg.v[best],key=i+'.'+best;
 if(!alt){q.nr=K.lauf(z.tick,best).nr;q.zu=Math.min(K.VOLL,q.w);q.w-=q.zu;q.art=K.art(z,key,q.nr);var W=K.wetten(z,key,q.nr,q.zu);q.wb=W[0];q.wr=W[1];q.r=null}
 h.l={p:i,a:best,nr:q.nr,art:q.art,bis:z.tick+FRIST};h.kd=z.tick+TAKT}
// Befehl grubeKampf mit Park-Kennung (über kampfgrube-betrieb.js): nur für genau den offenen Kampf, doppelt = nichts
function befehl(z,w){var h=z.prk&&z.prk.hk,l=h&&h.l;if(!l||!an()||l.p!==w.p||l.a!==w.a||l.nr!==w.nr)return;abschluss(z,{nr:w.nr,s:w.s,z:w.z,t:w.t,b:w.b,rn:w.rn})}
// Frage 'parkkampf': der Kampf, den der Hauptkern rechnen lassen soll, sonst null
function kurz(z){var h=z&&z.prk&&z.prk.hk,l=h&&h.l;if(!l||!an())return null;var A=KG().ARTEN[l.art];
 return{a:l.a,kampf:{p:l.p,nr:l.nr,seed:KG().seedVon(z,l.p+'.'+l.a,l.nr),art:A.k,teams:{blau:A.blau,rot:A.rot}}}}
function stand(h){return h?[h.rp,h.kd,h.l?[h.l.p,h.l.a,h.l.nr,h.l.art,h.l.bis]:null]:undefined}
// undefined = fehlt (Stand aus N18b1), null = kaputt
function ausStand(d,n){if(d==null)return undefined;if(!Array.isArray(d)||d.length!==3||!G(d[0],0,MAX-1)||!G(d[1],0,M31))return null;var l=d[2];
 if(l!==null&&!(Array.isArray(l)&&l.length===5&&G(l[0],0,n-1)&&G(l[1],0,255)&&G(l[2],-M31,M31)&&G(l[3],0,2)&&G(l[4],0,M31)))return null;
 return{rp:d[0],kd:d[1],l:l?{p:l[0],a:l[1],nr:l[2],art:l[3],bis:l[4]}:null}}
function abdruck(h,f){if(!h)return;f(-1822);f(h.rp);f(h.kd);if(h.l){f(h.l.p);f(h.l.a);f(h.l.nr);f(h.l.bis)}}

// ── Hauptkern: o = {frage(): Promise des offenen Kampfs oder null, befehl(art, wert), anschluss(), v, takt}. Höchstens ein Kampf zugleich, der angesehene Park zuerst ──
var HK={an:false,n:0};
function hauptkern(o){if(HK.an||AUS)return HK;HK.an=true;
 (function takt(){if(!HK.an)return;var K=KG();
  Promise.resolve(K&&!Object.keys(K.HK.offen).length?o.frage():null).then(function(d){if(!d||!d.kampf||Object.keys(K.HK.offen).length)return;var r=K.rechne(o,d.a,d.kampf);if(r){HK.n++;return r.then(function(){return K.HK.letzt&&+K.HK.letzt.ms||0})}}).catch(function(){})
  .then(function(ms){setTimeout(takt,Math.max(o.takt||2000,4*(ms||0)))})})();return HK}      // nach jedem Kampf mindestens die vierfache Rechenzeit Pause (langsames Handy: höchstens ein Fünftel des Kampfkerns)

var PK={TAKT:TAKT,FRIST:FRIST,gaeste:gaeste,schritt:schritt,befehl:befehl,kurz:kurz,stand:stand,ausStand:ausStand,abdruck:abdruck,hauptkern:hauptkern,HK:HK,
 aus:function(v){if(v!=null)AUS=!!v;return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=PK;else root.AT3PARKKAMPF=PK;
})(typeof self!=='undefined'?self:this);
