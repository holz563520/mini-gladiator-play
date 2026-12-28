// WAS DIE DATEI TUT: Tierkämpfe und Tierhatz in der Kampfgrube „Fighting Pit“ (AT3 Schritt T6a, Teil von T6 „Tiere im Spiel“; Regel 24: Tiere nur gefangen, nie gekauft).
// Hat der Park gefangene Tiere, die der Kampfkern kann (z.tsc.tiere aus wildfang.js: art 'hund' kämpft als 'dog', 'katze' als 'lion'; Bären und Stiere noch nicht),
// bekommt jede Grube im Reihum zwei Kampfarten dazu: Beast Bout (Tier gegen Tier: zwei eigene Tiere oder eigenes Tier gegen ein Wandertier gleicher Art und Stufe)
// und Venatio (Tierhatz: Wanderkämpfer gegen ein eigenes Tier). Wahl fest aus Welt-Seed, Grube und Kampfnummer (wahl). Die eigenen Tiere kämpfen mit ihrer Stufe
// und ihrem Namen, immer auf Platz b1 (blau) und r1 (rot). Es kämpfen nur Wanderkämpfer und Tiere, nie eigene Gladiatoren (keine Angriffe auf Spielerpersonen).
// Folgen echt (folgen, aus kampfgrube-betrieb.js nach der Abrechnung): stirbt ein eigenes Tier, verlässt es z.tsc.tiere (Kadaver: Fleisch als Stapel am Zwinger wie
// beim Wildfang); schwer verletzt → Feld wund = erster Spieltag, an dem es wieder kämpft; Kampfbilanz je Tier im Feld kb = [Siege, Niederlagen] (Tierschau-Karte).
// Kerne (Regel 13): rein rechnend im Weltkern; der Kampf selbst läuft im Kampfkern über den Hauptkern (kampfgrube-betrieb.js hauptkern), der das Ergebnis je Tier
// (0 heil, 1 schwer verletzt, 2 tot) mit dem Befehl grubeKampf zurückschickt. Kosten (Regel 14): je Kampf eine Liste der höchstens 64 gefangenen Tiere, nichts wächst
// mit der Welt. Spielstand: Felder kb/wund in den Tiereinträgen (wildfang.js speichert sie mit), Kampfart der Grube und Zähler in kampfgrube-betrieb.js.
// Zahlen sind Vorschläge (Regel 11) in daten/tierkampf.json. Notausschalter ?t6a=0 (keine Tierkämpfe, Grube wie vorher).
// Wiederverwendet (Regel 17): Kampfgrube N12k1c (Takt, Wetten, Kasse, Befehl), Kampfkern G9 (dog/lion wie beastmaster.js), Tiere und Fleischstapel wie wildfang.js.
// BT7 (TIERTRAINING_FAHRPLAN.md): Eigene Tiere kämpfen mit dem, was sie in der Sandgrube gelernt haben (tiertraining.js gelerntVon), Gegner aus der Wanderschaft weiter mit der alten Stufe. Wer sich vom Training erholt
// oder gerade dort kämpft, tritt nicht an. Solange Tiere freigegeben sind, steht das Tier erst mit dem Türschluss fest (wartet). Ohne Training alles wie vorher. Notausschalter ?bt7=0 (auch ?bt=0, ?bt2=0).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]t6a=0/.test(root.location.search||''));
var TAG=12000, ZG_H=4, WX=64*9600, DAT=null;
function lade(){if(typeof module!=='undefined'&&module.exports)return require('./daten/tierkampf.json');
 var x=new XMLHttpRequest();x.open('GET','daten/tierkampf.json'+(root.location&&root.location.search||''),false);x.send();return JSON.parse(x.responseText)}
function D(){if(!DAT)DAT=lade();return DAT}
function setzeDaten(j){DAT=j;return DAT}
function TI(){if(root.AT3TIERE)return root.AT3TIERE;if(typeof module!=='undefined'&&module.exports){try{return require('./tiere.js')}catch(e){return null}}
 if(typeof root.importScripts==='function'){try{root.importScripts('tiere.js'+(root.location&&root.location.search||''))}catch(e){return null}}return root.AT3TIERE||null}
function WAR(){return root.AT3WAREN||(typeof module!=='undefined'&&module.exports?require('./waren.js'):null)}
function h32(seed,a,s){var h=2166136261,i,t=seed+':'+a+':'+s;for(i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function ALB(){return root.AT3TIERALBUM||(typeof module!=='undefined'&&module.exports?require('./tieralbum.js'):null)}      // CE1: Tieralbum, im Weltkern lädt es gladiatoren.js
function BT(z){return z&&z.gla&&z.gla.bt?root.AT3TIERTRAINING||(typeof module!=='undefined'&&module.exports?require('./tiertraining.js'):null):null}      // BT7: im Weltkern lädt es gladiatoren.js; ohne Trainingsstand nie gefragt
function ruht(z,t){var B=BT(z);return !!(B&&B.ruht&&B.ruht(z,t.id))}
function gelernt(z,t){var B=BT(z);return B&&B.gelerntVon?B.gelerntVon(z,t):stufe(t)}
// TK8: im Turnierplan verplant oder heute schon geübt? Ohne Plan nie gefragt, im Weltkern lädt es kern.js
function TKD(z,id){var S=z.tks||z.tkt||root.AT3EINSATZ?root.AT3TIERSTALL||(typeof module!=='undefined'&&module.exports?require('./tierstall.js'):null):null;return !!(S&&S.dran(z,id))}
function wartet(z){var B=AUS?null:BT(z);return !!(B&&B.wartet&&B.wartet(z)&&liste(z)&&liste(z).some(kann))}
function tagVon(z){return Math.floor((z.tick|0)/TAG)}
function liste(z){return z&&z.tsc&&Array.isArray(z.tsc.tiere)?z.tsc.tiere:null}
function kann(t){return !!t&&t.gefangen===1&&typeof t.id==='string'&&D().kampfart.hasOwnProperty(t.art)&&(t.art!=='katze'||istLoewe(t))}
// TF3b: Der Kampfkern kennt als Katze nur den Löwen; andere gefangene Raubkatzen kämpfen nicht in der Grube (ohne Artnummer: alter Eintrag, Löwe)
function istLoewe(t){var T=t.wa==null?null:TI(),s=T&&T.D().arten[t.wa];return !s||s.id==='loewe'||!s.quelle||s.quelle.datei!=='katze.js'}
// HR3: heute im Rad, auf Rennreise oder im Laufplan? Ohne Rennstall nie gefragt, im Weltkern lädt es kern.js
function HRD(z,id){var S=z.hr||z.hrt||root.AT3EINSATZ?root.AT3RENNSTALL||(typeof module!=='undefined'&&module.exports?require('./rennstall.js'):null):null;return !!(S&&S.belegt&&S.belegt(z,id))}
function fit(z,t){return kann(t)&&tagVon(z)>=(t.wund|0)&&!ruht(z,t)&&!TKD(z,'t:'+t.id)&&!HRD(z,'t:'+t.id)}
function stufe(t){var s=t.stufe|0;return s<0?0:s>6?6:s}
// Kampffähige eigene Tiere (Reihenfolge wie in z.tsc.tiere)
function faehig(z){var L=liste(z);if(AUS||!L)return[];return L.filter(function(t){return fit(z,t)})}
function finde(z,id){var L=liste(z);if(!L)return -1;for(var i=0;i<L.length;i++)if(L[i]&&L[i].id===id)return i;return -1}
// Teams für den Kampfkern aus Kampfart und Tierkennungen; null, wenn ein Tier fehlt oder nicht mehr kämpfen kann
function bau(z,tk,ti){if(AUS||!tk||!ti)return null;var L=liste(z),ids=String(ti).split(','),T=[],d=D();
 for(var k=0;k<ids.length;k++){var i=finde(z,ids[k]);if(i<0||!kann(L[i]))return null;T.push(L[i])}
 var a=T[0],ka=d.kampfart[a.art],blau={art:ka,n:1,stufe:gelernt(z,a)},rot,nr='';
 if(tk===1&&T.length===2){var b=T[1];rot={art:d.kampfart[b.art],n:1,stufe:gelernt(z,b)};nr=b.name}
 else if(tk===1&&T.length===1)rot={art:ka,n:1,stufe:stufe(a)};
 else if(tk===2&&T.length===1)rot={art:'human',n:Math.max(1,Math.min(4,(d.jaeger&&d.jaeger[ka])|0||1)),stufe:stufe(a)};
 else return null;
 return{tk:tk,ti:ids.join(','),teams:{blau:blau,rot:rot},namen:[String(a.name||'').slice(0,40),String(nr||'').slice(0,40)]}}
// Kampfart eines Kampfs: null = bisherige Kampfart (kein Tier, anderer Platz im Reihum, Notausschalter), sonst {tk 1 Beast Bout | 2 Venatio, ti, teams, namen}
function wahl(z,a,nr){if(AUS)return null;var F=faehig(z);if(!F.length)return null;var d=D(),Z=Math.max(2,d.zyklus|0),seed=z.seed>>>0;
 var s=((nr%Z)+Z+h32(seed,a,'tz')%Z)%Z,tk=s===d.bout?1:s===d.hunt?2:0;if(!tk)return null;
 var h=h32(seed,a,'tw'+nr),i=h%F.length,t=F[i],ids=[t.id];
 if(tk===1&&F.length>1&&(h>>>8)%100<d.paar)ids.push(F[(i+1+(h>>>16)%(F.length-1))%F.length].id);
 return bau(z,tk,ids.join(','))}
// Ergebnis je eigenem Tier aus dem Kampfkern (Hauptkern): Platz k → Einheit b1 / r1; 2 tot, 1 schwer verletzt, 0 heil
function ausgang(E,n){var U=(E&&E.einheiten)||[],R=[];for(var k=0;k<n&&k<2;k++){var key=k?'r1':'b1',u=null;
  for(var j=0;j<U.length;j++)if(String(U[j].key)===key)u=U[j];R.push(!u?0:u.tot?2:u.schwer?1:0)}return R}
// Kadaver: Fleisch der Art als Stapel am Zwinger (Stelle wie wildfang.js), sonst nichts
function kadaver(z,t){var a=z.gla,Wn=WAR(),T=TI();if(!a||!a.zg||!z.war||!Wn||!T)return 0;var s=T.D().arten[t.wa],n=0;if(!s||!s.beute)return 0;
 s.beute.forEach(function(q){if(q[0]==='meat')n+=q[1]|0});if(n>0)Wn.stapelNeu(z,((a.zg[0]+2)%WX+WX)%WX,a.zg[1]+ZG_H,Wn.FLEISCH,n);return n}
function zaehler(kg){return kg.tk||(kg.tk={b:0,j:0,tot:0,wund:0,fl:0})}
// Folgen eines abgerechneten Tierkampfs (kampfgrube-betrieb.js buche): ti = Kennungen (Platz 0 blau, 1 rot), ft = Ausgang je Tier, s = Sieger (0 blau, 1 rot, -1 keiner)
function folgen(z,kg,tk,ti,ft,s){if(AUS)return;var L=liste(z),C=zaehler(kg);if(tk===1)C.b++;else C.j++;if(!L)return;var tag=tagVon(z),d=D();
 String(ti).split(',').forEach(function(id,k){var i=finde(z,id);if(i<0)return;var t=L[i],kb=Array.isArray(t.kb)?t.kb:[0,0],f=(ft&&ft[k])|0;
  t.kb=[(kb[0]|0)+(s===k?1:0),(kb[1]|0)+(s===1-k?1:0)];
  if(f===2){L.splice(i,1);C.tot++;C.fl+=kadaver(z,t);if(ALB())ALB().fort(z,t,1)}else if(f===1){t.wund=tag+Math.max(1,d.wundTage|0);C.wund++}});
 if(z.gla)z.gla.zaehler=(z.gla.zaehler|0)+1}
// Spielstand der Zähler (in kampfgrube-betrieb.js stand): [b, j, tot, wund, fl]
var ZF=['b','j','tot','wund','fl'];
function stand(kg){return kg&&kg.tk?ZF.map(function(f){return kg.tk[f]|0}):undefined}
function ausStand(d){if(!Array.isArray(d)||d.length!==ZF.length||!d.every(function(x){return typeof x==='number'&&x===Math.floor(x)&&x>=0&&x<=2147483647}))return null;
 var o={};ZF.forEach(function(f,i){o[f]=d[i]});return o}
function abdruck(kg,f){if(!kg||!kg.tk)return;f(-6061);ZF.forEach(function(k){f(kg.tk[k]|0)})}
var TK={D:D,setzeDaten:setzeDaten,faehig:faehig,fit:fit,kann:kann,wartet:wartet,bau:bau,wahl:wahl,ausgang:ausgang,folgen:folgen,kadaver:kadaver,stand:stand,ausStand:ausStand,abdruck:abdruck,
 h32:h32,an:function(x){AUS=!x},aus:function(){return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=TK;else root.AT3TIERKAMPF=TK;
})(typeof self!=='undefined'?self:this);
