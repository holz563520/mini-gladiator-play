// WAS DIE DATEI TUT: Rechnung hinter der Seite „Numerius“ (AT3 Schritt GM7, GLADIATORMENUE_FAHRPLAN.md): self.AT3NUMERIUS. Was von selbst läuft und was der Spieler gesperrt hat, an einem Ort. Ansicht: ludus/numerius.js.
// · Schalter: Waffen und Rüstung verteilen (wk.gm.aus = 1: er lässt alles liegen, rangfolge.js) und Übriges verkaufen (wk.gm.vk = 1, Vorgabe aus: WAFFENKAMMER_FAHRPLAN.md Festlegung 4).
//   „Talentwaffe zuerst“ (rangArt) und Groms Feuer (schmiedFeuer) behalten ihre vorhandenen Befehle, hier steht nur die Auskunft.
// · Übrig ist ein Stück, wenn es in seiner Sorte (bei Rüstung auch Stoff) so viele mindestens ebenso gute gibt wie eigene Leute (mindestens MIND): dann braucht es niemand mehr. Nie Getragenes, Gesperrtes, in Rente
//   oder Geschütztes (Geschichte, Boss, Turnierpreis; waffenstand.js geschuetzt). Einmal je Morgen über standHin, das erste Mal am Tag nach dem Einschalten.
// · Schlösser: gesperrte Stücke (wk.fest), leere Plätze (wk.leer), Waffenart (wk.gm.a), Trainingsbefehl (tb). Lieblinge sind kein Schloss (The Men), „in Rente“ auch nicht (Armoury).
// Befehl numerius {tu:'schalter', k:'waffen'|'verkauf', an} · {tu:'los', pid (0 = alle)[, k:'stueck'|'leer'|'art'|'ruest'|'tr'[, x]]} · {tu:'setz', L:[{pid, fest, leer, art, tr}]} = genau so wieder sperren (Undo).
// Auskunft glaDaten({kammer:{was:'numerius'}}). Nur Weltkern, kein Zufall. Kosten: nur auf Nachfrage, Verkauf einmal je Tag und nur eingeschaltet.
// Notausschalter ?gm7=0, ?gm=0: beide Schalter wirken nicht (er verteilt, nichts wird verkauft), die Felder bleiben gespeichert.
(function(root){
'use strict';
var AUS=/[?&]gm7?=0(?![0-9])/.test(root.location&&root.location.search||''),TAG=12000,M31=2147483647,MIND=3,MAXL=2000,PL9=['helm','chestplate','leftshoulder','rightshoulder','leftarm','rightarm','leftleg','rightleg','belt'];
function mod(g,f){if(root[g])return root[g];if(typeof module!=='undefined'&&module.exports)return require('./'+f);if(typeof root.importScripts==='function'){try{root.importScripts(f+(root.location&&root.location.search||''))}catch(e){}}return root[g]||null}
function RANG(){return mod('AT3RANGFOLGE','rangfolge.js')}
function WAF(){return mod('AT3WAFFEN','waffen.js')}
function STD(){var s=mod('AT3STAND','waffenstand.js');return s&&!s.AUS?s:null}
function KAM(){return mod('AT3KAMMER','waffenkammer.js')}
function GLA(){return mod('AT3GLAD','gladiatoren.js')}
function TUN(){var t=mod('AT3SCOUTTUN','scouttun.js');return t&&!t.AUS?t:null}      // TS6: was Fabian gesetzt hat
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(v){return typeof v==='string'&&v.length>0&&v.length<=60}
function gm(wk){return wk.gm||(wk.gm=RANG().neu())}
function tag(z){return Math.floor(z.tick/TAG)}
function lebt(z,pid){var p=z.gla.per[pid];return p&&p.g&&!p.g.dead?p:null}
function order(p){var b=p&&p.tb&&(Array.isArray(p.tb)?p.tb:p.tb.b);return Array.isArray(b)?b.slice():[]}      // neuester Trainingsbefehl, auch wenn er erst ab der nächsten Schicht gilt

// ── Übriges ──
function uebrig(z){var W=WAF(),S=STD(),wk=z.wk,T={},F={},R=[],n=0,p,k;if(!S||!wk||!z.gla)return R;for(p in z.gla.per)if(lebt(z,p))n++;n=Math.max(MIND,n);
 for(p in wk.trag)for(k in wk.trag[p])T[wk.trag[p][k]]=1;
 wk.teile.forEach(function(s){var a=s.kind+s.def+(s.kind==='armor'?s.material||'leather':'');(F[a]||(F[a]=[])).push({s:s,w:W.wert(s)})});
 for(k in F)if(F[k].length>n)F[k].sort(function(a,b){return b.w-a.w||(a.s.id<b.s.id?-1:1)}).slice(n).forEach(function(e){if(!T[e.s.id]&&!S.geschuetzt(wk,e.s))R.push(e.s.id)});
 return R}
// Einmal je Morgen (waffen.js schritt). Rückgabe: Zahl der Stücke
function verkaufen(z){var E=z.wk&&z.wk.gm,d=tag(z),L;if(AUS||!E||!E.vk||E.vt>=d)return 0;E.vt=d;L=uebrig(z);if(!L.length)return 0;var S=STD(),n=z.wv?z.wv.teile.length:0;S.befehl(z,'standHin',{ids:L});return z.wv.teile.length-n}

// ── Schlösser ──
function los(z,pid,k,x){var wk=z.wk,E=wk.gm,W=WAF(),n=0,id,p,L,A;
 function platz(p){return !k||k==='ruest'&&PL9.indexOf(p)>=0}
 for(id in wk.fest)if((!pid||wk.fest[id]===pid)){var s=W.stueck(z,id);if(k==='stueck'?id===x:s?platz(W.platzVon(s)):!k){delete wk.fest[id];n++}}
 L=wk.leer;if(L)for(id in L)if(!pid||+id===pid){for(p in L[id])if(k==='leer'?p===x:platz(p)){delete L[id][p];n++}if(!Object.keys(L[id]).length)delete L[id]}
 if(L&&!Object.keys(L).length)delete wk.leer;
 A=E&&E.a;if(A)for(id in A)if(!pid||+id===pid){for(p in A[id])if(k==='art'?p===x:platz(p)){delete A[id][p];n++}if(!Object.keys(A[id]).length)delete A[id]}
 if(!k||k==='tr')for(id in z.gla.per)if((!pid||+id===pid)&&lebt(z,id)&&order(z.gla.per[id]).length){GLA().befehl(z,'glaTraining',{pid:+id,bereiche:[]});n++}
 wk.neu=1;return n}
function setz(z,I,L){var n=0;L.forEach(function(e){if(!lebt(z,e.pid))return;(e.leer||[]).forEach(function(p){if(!(z.wk.trag[e.pid]||{})[p]){I.leer(z.wk,e.pid,p,1);n++}else if(I.ablegen&&!I.gesperrt(z,e.pid)){I.ablegen(z,e.pid,p);I.leer(z.wk,e.pid,p,1);n++}});
  (e.fest||[]).forEach(function(id){if(I.festhalten(z,id,e.pid))n++});for(var p in e.art||{})if(!RANG().befehl(z,I,'waffeArt',{pid:e.pid,def:e.art[p],an:1}))n++;
  if(e.tr&&e.tr.length){GLA().befehl(z,'glaTraining',{pid:e.pid,bereiche:e.tr});n++}});z.wk.neu=1;return n}

// ── Befehl ──
function okL(e){return !!e&&G(e.pid,1,M31)&&(e.fest==null||Array.isArray(e.fest)&&e.fest.length<=20&&e.fest.every(txt))&&(e.leer==null||Array.isArray(e.leer)&&e.leer.length<=12&&e.leer.every(function(p){return WAF().PLATZ.indexOf(p)>=0}))&&
 (e.art==null||typeof e.art==='object'&&Object.keys(e.art).length<=2&&Object.keys(e.art).every(function(p){return RANG().ARTEN.waffeArt({pid:e.pid,def:e.art[p],an:1})}))&&(e.tr==null||GLA().ARTEN.glaTraining({pid:e.pid,bereiche:e.tr}))}
function gueltig(w){if(!w)return false;if(w.tu==='schalter')return(w.k==='waffen'||w.k==='verkauf')&&(w.an===0||w.an===1);
 if(w.tu==='los')return G(w.pid,0,M31)&&(w.k==null||w.pid>0&&(w.k==='ruest'||w.k==='tr'||['stueck','leer','art'].indexOf(w.k)>=0&&txt(w.x)));return w.tu==='setz'&&Array.isArray(w.L)&&w.L.length>0&&w.L.length<=MAXL&&w.L.every(okL)}
function befehl(z,I,w){if(AUS||RANG().AUS)return 'off';if(w.tu==='los')return los(z,w.pid,w.k,w.x)?'':'none';if(w.tu==='setz')return setz(z,I,w.L)?'':'none';
 var E=gm(z.wk);if(w.k==='waffen'){if(w.an)delete E.aus;else E.aus=1;z.wk.neu=1}else if(!STD())return 'off';else if(w.an){E.vk=1;E.vt=tag(z)}else{delete E.vk;delete E.vt}return ''}

// ── Auskunft ──
// {waffen, tw, verkauf (null = kein Marktstand), rest, feuer (null = kein Schalter), stueckZahl, leute:[{pid, name, weg, L:[{k, x, s | p | def | b}], roh}]}; roh = Eintrag für setz
// TS6: Zeilen der Art 'art' und 'tr', die der Talentscout gesetzt hat, tragen von:'fabian' (sonst fehlt von: der Spieler). Lösen wie bisher mit los; danach gehört die Stelle dem Spieler.
//  fabian:[{pid, name, L:[{k:'waffe'|'klasse'|'training'|'zeichen'|'lieb', x}]}] = alles, was Fabian gehört, auch was kein Schloss ist (Zeichen, Liebling, Klasse); fehlt ohne Talentscout.
function daten(z){var wk=z.wk,E,W=WAF(),K=KAM(),M={},lg,id,p,F=TUN();function fab(e,pid,was){if(F&&F.gehoert(z,+pid,was)==='fabian')e.von='fabian';return e}if(AUS||!wk||!z.gla||RANG().AUS)return null;E=wk.gm||RANG().neu();
 function m(pid){pid=+pid;if(M[pid]!==undefined)return M[pid];var r=W.person(z,pid);return M[pid]=r&&r.g&&!r.g.dead?{pid:pid,name:String(r.g.name||''),weg:W.gesperrt(z,pid)?1:0,L:[],roh:{pid:pid,fest:[],leer:[],art:{},tr:[]}}:null}
 for(id in wk.fest){var e=m(wk.fest[id]),s=W.stueck(z,id);if(!e||!s)continue;e.roh.fest.push(id);e.L.push({k:'stueck',x:id,p:W.platzVon(s),s:K.kurz(s,wk)})}
 for(id in wk.leer||{})for(p in wk.leer[id])if(W.istLeer(z,+id,p)&&m(id)){m(id).roh.leer.push(p);m(id).L.push({k:'leer',x:p,p:p})}
 for(id in E.a)for(p in E.a[id])if(m(id)){m(id).roh.art[p]=E.a[id][p];m(id).L.unshift(fab({k:'art',x:p,p:p,def:E.a[id][p]},id,'waffe'))}
 var orders=0;for(id in z.gla.per){var b=lebt(z,id)?order(z.gla.per[id]):[];if(b.length&&m(id)){orders++;m(id).roh.tr=b;m(id).L.push(fab({k:'tr',b:b},id,'training'))}}
 var R=[];for(id in M)if(M[id]&&M[id].L.length){var L=M[id].L,A=L.filter(function(x){return PL9.indexOf(x.p)>=0&&x.k!=='art'});
  if(A.length>1){M[id].L=L.filter(function(x){return A.indexOf(x)<0});M[id].L.splice(M[id].L.filter(function(x){return x.k!=='tr'}).length,0,{k:'ruest',n:A.length})}R.push(M[id])}      // Rüstung als ein Schloss, wie die Kachel auf Gear
 R.sort(function(a,b){return a.name<b.name?-1:a.name>b.name?1:a.pid-b.pid});
 var N=z.smi&&z.smi.n9,S=STD(),o={waffen:E.aus?0:1,tw:E.tw,verkauf:S?E.vk?1:0:null,rest:S?uebrig(z).length:0,feuer:N?N.feuer?1:0:null,orders:orders,leute:R};if(F&&z.ts&&z.ts.b)o.fabian=F.fabian(z);return o}

var R={gueltig:gueltig,befehl:befehl,daten:daten,uebrig:uebrig,verkaufen:verkaufen,get AUS(){return AUS},aus:function(v){AUS=!!v}};
if(typeof module!=='undefined'&&module.exports)module.exports=R;else root.AT3NUMERIUS=R;
})(typeof self!=='undefined'?self:this);
