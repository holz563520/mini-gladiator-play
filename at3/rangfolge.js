// WAS DIE DATEI TUT: Wer greift zuerst zu (AT3 Schritt GM1, GLADIATORMENUE_FAHRPLAN.md)? Rangfolge der eigenen Leute nach Talent, Kampfwert oder beidem und die Verteilung der ganzen Waffenkammer danach. self.AT3RANGFOLGE.
// Nur Weltkern, kein Zufall, keine Ansicht (die kommt mit GM3 bis GM7). waffen.js ruft verteilen einmal je Spielstunde auf und reicht seine Handgriffe (I) herein; dort liegen auch die Schlösser an Stücken (wk.fest).
// · Punkte = Talent × x + Kampfwert × y (je 1 bis 5). Talent = g.potential. Kampfwert = 1.0 data.js power eines Unbewaffneten: ohne Ausrüstung, sonst behielte der Bestausgerüstete immer das Beste.
//   Wunden zählen nicht mit (nur fehlende Glieder), sonst wanderte die Ausrüstung mit jedem Kratzer. Lieblinge stehen oben, untereinander nach Punkten.
// · Überholt wird erst mit mehr als 2 % mehr Punkten (gm.o merkt sich die Reihenfolge), sonst tauschten zwei fast Gleiche nach jedem Training die Rüstung.
// · Der Erste nimmt je Platz das beste passende Stück aus allem, was nicht gesperrt ist, dann der Zweite; ein getragenes Stück wechselt erst, wenn ein anderes mindestens 2 % besser ist.
//   Vorrang: gesperrtes Stück (wk.fest) vor gesperrter Waffenart (gm.a) vor „Talentwaffe zuerst“ (gm.tw: Waffenart mit dem höchsten Soll) vor Stärke × Talent. Waffen mit Geschichte behält ihr Träger,
//   nur eine gesperrte Waffenart geht vor. Wer unterwegs ist oder gleich kämpft, behält alles.
// · Fragezeichen (assessment.js): Frisch Gekaufte stehen unten nach Kennung, ihre Waffe wählt niemand nach Talent. Sind nur einzelne Werte unbekannt (Medicus), behält der Mann bis zur Prüfung Platz und Ausrüstung.
// · Ganze Rüstung sperren: hält jedes getragene Teil fest (wk.fest) und lässt leere Plätze leer (wk.leer), kein eigenes Feld.
// Spielstand wk.gm (optional): m beide|talent|kampf, x, y, tw 0|1, l {pid:1} Lieblinge, a {pid:{platz:Waffenart}}, o [pid …]. Fehlt es, gilt die Vorgabe. Befehle rangArt, rangLieb, waffeArt, ruestFest.
// GM7 (numerius-kern.js): optional aus 1 = Numerius verteilt nichts (nurNeue: ein Neuer ohne Waffe bringt weiter eine mit), vk 1 = verkauft Übriges, vt = Tag des letzten Verkaufs. Notausschalter ?gm7=0.
// Notausschalter ?gm=0, ?gm1=0: Verteilung wie vorher, das Feld bleibt gespeichert.
(function(root){
'use strict';
var AUS=/[?&]gm1?=0(?![0-9])/.test(root.location&&root.location.search||''),AUS7=/[?&]gm7=0(?![0-9])/.test(root.location&&root.location.search||'');      // GM7
var TAG=12000,MORGEN=1200,M31=2147483647,VOR=1.02,ARTEN3=['beide','talent','kampf'],NEUTRAL=50;
var SCHWER={head:3,neck:3,chest:3,belly:3};
var LIB={};function mod(g,f){return root[g]||LIB[g]||(typeof module!=='undefined'&&module.exports?LIB[g]=require('./'+f):null)}
function ASS(){return mod('AT3ASSESS','assessment.js')}
function GLA(){return mod('AT3GLAD','gladiatoren.js')}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function leerO(o){for(var k in o)return false;return true}

// ── Einstellungen ──
function neu(){return{m:'beide',x:2,y:1,tw:1,l:{},a:{},o:[]}}      // Vorschläge (Regel 11)
function gm(wk){return wk.gm||(wk.gm=neu())}

// ── Punkte ──
function talent(g){var p=+g.potential;return Math.round(isFinite(p)?Math.max(1,Math.min(100,p)):62)}      // 62 = Mittel des Generators, wie faceTraits in data.js
function kampfwert(g){var s=0,n=0,w=0,k,B=g.body||{};for(k in g.stats||{})s+=+g.stats[k]||0;for(k in B){var f=SCHWER[k]||1;w+=f;if(!B[k].missing)n+=100*f}
 return Math.round(s/17*(.5+(w?n/w:100)/200)+4*.6)}
function punkte(E,g){return E.m==='talent'?talent(g):E.m==='kampf'?kampfwert(g):talent(g)*E.x+kampfwert(g)*E.y}
function unb(z,id){var A=ASS();return A?A.unbekannt(z,id):0}      // 0 bekannt, 1 nichts bekannt, Liste = einzelne Werte
function kenntWaffe(u,def){return !u||ASS().kennt(u,'weapons:'+def)}

// Reihenfolge: [{id, g, u, p}] mit p = Punkte oder null (Fragezeichen). merken = wahr: gm.o fortschreiben
function ordnung(z,merken){var wk=z.wk,E=wk.gm||neu(),P=z.gla.per,M={},alt=[],frisch=[],unten=[],halt=[],R=[];
 Object.keys(P).map(Number).sort(function(a,b){return a-b}).forEach(function(id){var p=P[id],u;if(!p||!p.g||p.g.dead)return;u=unb(z,id);M[id]={id:id,g:p.g,u:u,p:u?null:punkte(E,p.g)}});
 var da={};E.o.forEach(function(id){var e=M[id];if(!e||e.u===1||da[id])return;da[id]=1;(e.u?halt:alt).push(e);if(e.u)e.i=alt.length+halt.length-1});
 for(var id in M)if(!da[id]){var e=M[id];if(e.u===1)unten.push(e);else if(e.u){e.i=M31;halt.push(e)}else frisch.push(e)}
 frisch.sort(function(a,b){return b.p-a.p||a.id-b.id});
 // Neue nach Punkten einreihen, dann darf jeder vor den ersten, den er um mehr als 2 % schlägt
 if(!alt.length)R=frisch;else{R=alt;frisch.forEach(function(e){var i=0;while(i<R.length&&R[i].p>=e.p)i++;R.splice(i,0,e)})}
 for(var j=1;j<R.length;j++){var x=R[j],i=0;while(i<j&&!(x.p>R[i].p*VOR))i++;if(i<j){R.splice(j,1);R.splice(i,0,x)}}
 halt.forEach(function(e){R.splice(Math.min(e.i,R.length),0,e)});
 if(merken)gm(wk).o=R.map(function(e){return e.id});
 R=R.concat(unten);var L=E.l;return R.filter(function(e){return L[e.id]}).concat(R.filter(function(e){return !L[e.id]}))}

// ── Verteilung ──
// GM7: Der Spieler verteilt selbst. Nur wer neu ist und mit leeren Händen kommt, bringt wie sonst einmal eine einfache Waffe mit
function nurNeue(z,I){var wk=z.wk,np=wk.np,ge=false;Object.keys(z.gla.per).forEach(function(id){id=+id;var p=z.gla.per[id];if(id<=wk.np||!p||!p.g||p.g.dead||weg(z,I,id))return;if(id>np)np=id;if((wk.trag[id]||{})[p.g.role==='Fernkämpfer'?'weapon':'secondary'])return;I.mitbringen(z,id,unb(z,id)?{role:p.g.role}:p.g);ge=true});wk.np=np;return ge}
function vor(x,y){return x.w>y.w||(x.w===y.w&&x.s.id<y.s.id)}
function weg(z,I,id){var A=GLA();return I.gesperrt(z,id)||!!(A&&A.unterwegs&&A.unterwegs(z,id))}
function artVon(z,I,id,g,p){var a=z.wk.gm&&z.wk.gm.a[id],d=a&&a[p];return d&&I.passt(g,{kind:'weapon',def:d})?d:''}
// Waffenarten mit dem höchsten Soll an diesem Platz; mit einem einzigen Fragezeichen darunter keine
function beste(I,g,u,p){var c=g.caps&&g.caps.weapons||{},m=0,R={},d;for(d in I.DEF.weapon){var s={kind:'weapon',def:d};if(I.platzVon(s)!==p||!I.passt(g,s))continue;if(!kenntWaffe(u,d))return{};var v=+c[d]||0;if(v>m){m=v;R={}}if(v===m&&v>0)R[d]=1}return R}
function verteilen(z,I){var wk=z.wk,a=z.gla,id,h=0x811c9dc5,d=Math.floor(z.tick/TAG);if(!wk||!a||z.tick%TAG<MORGEN)return false;if(wk.gm&&wk.gm.aus&&!AUS7)return nurNeue(z,I);
 var dran={},np=wk.np;for(id in a.per){var q=a.per[id];if(!q||!q.g||q.g.dead)continue;var u0=unb(z,id),st=u0===1?1:u0?2:0,fort=weg(z,I,+id);if(!fort&&st!==2)dran[id]=1;
  h=Math.imul(h^(id*8+st*2+(fort?1:0)),0x01000193);h=Math.imul(h^String(q.g.role||'').charCodeAt(0),0x01000193)}h|=0;
 if(!wk.neu&&wk.h===h&&wk.t===d)return false;wk.neu=0;wk.h=h;wk.t=d;
 var L=ordnung(z,true).filter(function(e){return dran[e.id]}),tw=wk.gm.tw,T=I.traeger(wk),F={},FE={},D={};I.PLATZ.forEach(function(p){F[p]={}});
 // Alles, was zu haben ist, je Platz und Sorte (Rüstung: Stoff), das Beste vorn. Festgehaltenes liegt je Mann in FE. n = schon vergeben
 function fach(s){var P=F[I.platzVon(s)],k=s.kind==='armor'?s.material||'leather':s.def;return P[k]||(P[k]={L:[],i:0})}
 wk.teile.forEach(function(s){var t=T[s.id],f=wk.fest[s.id],e;if(t&&!dran[t[0]]||!t&&I.ruht(wk,s.id))return;e={s:s,w:I.wert(s),n:0,zu:0};if(t)D[s.id]=e;
  if(f&&dran[f]){(FE[f]||(FE[f]=[])).push(e);e.zu=f}else if(f){if(t)e.zu=t[0]}else if(t&&I.geschuetzt(wk,s))e.zu=-t[0];else fach(s).L.push(e)});
 for(var p0 in F)for(var k0 in F[p0])F[p0][k0].L.sort(function(x,y){return vor(x,y)?-1:1});
 function los(e){var R,i=0;e.zu=0;R=fach(e.s);while(i<R.L.length&&vor(R.L[i],e))i++;R.L.splice(i,0,e);R.i=Math.min(R.i,i)}      // ein geschütztes Stück wird frei
 function oben(R){while(R.i<R.L.length&&R.L[R.i].n)R.i++;return R.L[R.i]||null}
 var PLAN=[];L.forEach(function(l){var pid=l.id,g=l.g,N={},hat=wk.trag[pid]||{};PLAN.push([l,N]);
  function jetzt(p){return hat[p]&&D[hat[p]]||null}
  function nehme(p,e){e.n=1;N[p]=e}
  function nurFest(p){var e=jetzt(p);if(e&&e.zu===pid)nehme(p,e);else if(e&&e.zu===-pid)los(e)}
  function platz(p){var c=jetzt(p),b=null,k,e;if(I.istLeer(wk,pid,p)){if(c&&!c.n&&(!c.zu||Math.abs(c.zu)===pid))nehme(p,c);return}
   (FE[pid]||[]).forEach(function(x){if(I.platzVon(x.s)===p&&I.passt(g,x.s)&&(!b||vor(x,b)))b=x});if(b){if(c&&c!==b&&c.zu===-pid)los(c);return nehme(p,b)}
   if(c&&c.zu===pid)return nehme(p,c);
   var art=artVon(z,I,pid,g,p),top=tw&&(p==='secondary'||p==='weapon')?beste(I,g,l.u,p):{};
   if(c&&c.zu===-pid){if(!art||c.s.def===art||!F[p][art]||!oben(F[p][art]))return nehme(p,c);los(c)}
   function stufe(s){return s.kind!=='weapon'?0:s.def===art?2:top[s.def]?1:0}
   function mal(s){return s.kind!=='weapon'?1:kenntWaffe(l.u,s.def)?I.talent(g,s):I.talent({caps:{weapons:NEU}},s)}
   var bs=-1,bw=0;for(k in F[p]){e=oben(F[p][k]);if(!e||!I.passt(g,e.s))continue;var t=stufe(e.s),w=e.w*mal(e.s);if(t>bs||t===bs&&(w>bw||w===bw&&vor(e,b))){b=e;bs=t;bw=w}}
   if(!b)return;
   if(c&&c!==b&&!c.n&&!c.zu&&I.passt(g,c.s)){var cs=stufe(c.s);if(cs===bs&&bw<c.w*mal(c.s)*VOR)b=c}
   nehme(p,b)}
  platz('secondary');var drei=(N.secondary||{s:{}}).s.def==='trident',S=g.role==='Soldat';
  if(S&&!drei)nurFest('weapon');else platz('weapon');
  if((N.weapon||{s:{}}).s.def==='net')nurFest('shield');else platz('shield');
  for(var k in I.DEF.armor)platz(k)});
 // Erst alles ablegen, was wechselt, dann anlegen: so liegt kein Stück an zwei Leuten
 var ge=false;PLAN.forEach(function(x){var pid=x[0].id,H=wk.trag[pid];for(var p in Object.assign({},H))if(!x[1][p]||x[1][p].s.id!==H[p]){I.ablegen(z,pid,p);ge=true}});
 PLAN.forEach(function(x){var pid=x[0].id,g=x[0].g,H;for(var p in x[1]){H=wk.trag[pid];if(H&&H[p]===x[1][p].s.id)continue;I.anlegen(z,pid,x[1][p].s);ge=true}
  if(pid>wk.np&&!x[1][g.role==='Fernkämpfer'?'weapon':'secondary']){I.mitbringen(z,pid,x[0].u?{role:g.role}:g);ge=true}      // Neuer Mann, für den nichts da ist: einmal eine einfache Waffe; mit Fragezeichen verrät sie nichts
  if(pid>np)np=pid});
 wk.np=np;wk.neu=ge?1:0;return ge}
var NEU={};(function(){['dagger','short','gladius','long','axe','doubleaxe','club','mace','hammer','spear','trident','halberd','greatsword','javelin','throwaxe','net','bow','crossbow'].forEach(function(d){NEU[d]=NEUTRAL})})();

// ── Schlösser und Befehle ──
function rueZu(wk,I,pid){var T=wk.trag[pid]||{};for(var p in I.DEF.armor)if(T[p]?wk.fest[T[p]]!==pid:!I.istLeer(wk,pid,p))return 0;return 1}
function ruestFest(z,I,pid,an){var wk=z.wk,T=wk.trag[pid]||{};for(var p in I.DEF.armor){if(T[p]){if(an)I.festhalten(z,T[p],pid);else if(wk.fest[T[p]]===pid)delete wk.fest[T[p]]}else I.leer(wk,pid,p,an?1:0)}wk.neu=1}
var ARTEN={rangArt:function(w){return !!w&&(w.m==null||ARTEN3.indexOf(w.m)>=0)&&(w.x==null||G(w.x,1,5))&&(w.y==null||G(w.y,1,5))&&(w.tw==null||w.tw===0||w.tw===1)&&(w.m!=null||w.x!=null||w.y!=null||w.tw!=null)},
 rangLieb:function(w){return !!w&&G(w.pid,1,M31)&&(w.an===0||w.an===1)},
 waffeArt:function(w){return !!w&&G(w.pid,1,M31)&&typeof w.def==='string'&&w.def.length<=20&&(w.an===0||w.an===1)},
 ruestFest:function(w){return !!w&&G(w.pid,1,M31)&&(w.an===0||w.an===1)}};
// Rückgabe '' = erledigt, sonst der Grund (off, nobody, class). Wirkt zur nächsten Spielstunde
function befehl(z,I,art,w){var wk=z.wk,E,p,g;if(AUS)return 'off';if(art!=='rangArt'){p=z.gla.per[w.pid];g=p&&p.g;if(!g||g.dead)return 'nobody'}
 if(art==='ruestFest'){ruestFest(z,I,w.pid,w.an);return ''}
 E=gm(wk);
 if(art==='rangArt'){var v=E.m+E.x+E.y;['m','x','y','tw'].forEach(function(k){if(w[k]!=null)E[k]=w[k]});if(v!==E.m+E.x+E.y)E.o=[]}      // andere Punkte: neu ordnen
 else if(art==='rangLieb'){if(w.an)E.l[w.pid]=1;else delete E.l[w.pid]}
 else{var s={kind:'weapon',def:w.def},pl=I.platzVon(s),A=E.a[w.pid];if(!pl||w.an&&(!I.passt(g,s)||w.def==='net'))return 'class';      // Netz gehört immer zum Dreizack
  if(w.an){(A||(E.a[w.pid]={}))[pl]=w.def;I.leer(wk,w.pid,pl,0)}else if(A&&A[pl]===w.def){delete A[pl];if(leerO(A))delete E.a[w.pid]}}
 wk.neu=1;return ''}
// Klassenwechsel: eine gesperrte Waffenart, die zur neuen Klasse nicht passt, geht auf
function klasse(z,I,pid,R){var E=z.wk.gm,A=E&&E.a[pid];if(!A)return;for(var p in A)if(!I.passt({role:R},{kind:'weapon',def:A[p]}))delete A[p];if(leerO(A))delete E.a[pid]}
// Tote und Verkaufte vergessen
function vergiss(wk,lebt){var E=wk.gm;if(!E)return;for(var k in E.l)if(!lebt(k))delete E.l[k];for(k in E.a)if(!lebt(k))delete E.a[k]}

// ── Auskunft (gladiatoren.js daten {rang:1}): Einstellung und Leute von oben nach unten ──
// neu, fehlt, narbe (GM6, Needs you): in den letzten drei Tagen geprüft; fehlendes Glied; schlimmster Dauerschaden ab 10 (von höchstens 40). Nur bei Bekannten, die da sind.
// punkte, talent, kampfwert = null bei Fragezeichen; lieb, zu (ganze Rüstung) 0|1; art {platz:Waffenart}, wartet {platz:Waffenart} = gesperrt, aber noch keine bekommen; weg = unterwegs
var STUECKE=['rua','lua','rt','lt','rfa','lfa','rsh','lsh','rh','lh','rf','lf'],NARBE=10,NEUTAGE=3;
function anliegen(z,e,fort){var r={},B=e.g.body||{},m=NARBE,k,d=Math.floor(z.tick/TAG);if(e.u||fort)return r;if((z.kh&&z.kh.g||[]).some(function(x){return x[0]===e.id&&x[2]===1&&d-x[1]<NEUTAGE}))r.neu=1;
 for(var i=0;i<STUECKE.length;i++)if(B[STUECKE[i]]&&B[STUECKE[i]].missing){r.fehlt=STUECKE[i];break}
 for(k in B)if(!B[k].missing&&+B[k].chronic>=m){m=+B[k].chronic+.001;r.narbe=k}return r}
function auskunft(z,I){var wk=z.wk,E;if(AUS||!wk||!z.gla)return null;E=wk.gm||neu();return{m:E.m,x:E.x,y:E.y,tw:E.tw,leute:ordnung(z,false).map(function(e,i){var A=E.a[e.id]||{},T=wk.trag[e.id]||{},W={},p,s;
 for(p in A){s=T[p]&&I.idx(wk).get(T[p]);if(!s||s.def!==A[p])W[p]=A[p]}
 var fort=weg(z,I,e.id);return Object.assign({pid:e.id,platz:i+1,punkte:e.p,talent:e.u?null:talent(e.g),kampfwert:e.u?null:kampfwert(e.g),lieb:E.l[e.id]?1:0,unb:e.u?1:0,art:Object.assign({},A),wartet:W,zu:rueZu(wk,I,e.id),weg:fort?1:0},anliegen(z,e,fort))})}}

// ── Fingerabdruck und Spielstand ──
function txt(f,s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);f(h|0)}
function abdruck(E,f){f(-5505);f(ARTEN3.indexOf(E.m));f(E.x);f(E.y);f(E.tw);if(E.aus)f(-5506);if(E.vk){f(-5507);f(E.vt|0)}f(E.o.length);E.o.forEach(f);Object.keys(E.l).sort().forEach(function(k){f(+k)});f(-1);Object.keys(E.a).sort().forEach(function(k){f(+k);Object.keys(E.a[k]).sort().forEach(function(p){txt(f,p+E.a[k][p])})})}
function ausStand(d,I){if(!d||typeof d!=='object'||Array.isArray(d))return null;var E=neu(),k,p;if(ARTEN3.indexOf(d.m)>=0)E.m=d.m;if(G(d.x,1,5))E.x=d.x;if(G(d.y,1,5))E.y=d.y;if(d.tw===0)E.tw=0;if(d.aus===1)E.aus=1;if(d.vk===1){E.vk=1;E.vt=G(d.vt,0,M31)?d.vt:0}
 function ok(k){return /^\d{1,10}$/.test(k)&&G(+k,1,M31)}
 for(k in d.l||{})if(ok(k)&&d.l[k])E.l[k]=1;
 for(k in d.a||{})if(ok(k)&&d.a[k]&&typeof d.a[k]==='object')for(p in d.a[k]){var w=d.a[k][p];if(typeof w==='string'&&w!=='net'&&(p==='weapon'||p==='secondary')&&I.platzVon({kind:'weapon',def:w})===p)(E.a[k]||(E.a[k]={}))[p]=w}
 if(Array.isArray(d.o)){var da={};d.o.slice(0,20000).forEach(function(i){if(G(i,1,M31)&&!da[i]){da[i]=1;E.o.push(i)}})}return E}

var R={ARTEN:ARTEN,neu:neu,talent:talent,kampfwert:kampfwert,punkte:punkte,ordnung:ordnung,verteilen:verteilen,befehl:befehl,klasse:klasse,vergiss:vergiss,auskunft:auskunft,abdruck:abdruck,ausStand:ausStand,get AUS(){return AUS},aus:function(v){AUS=!!v}};
if(typeof module!=='undefined'&&module.exports)module.exports=R;else root.AT3RANGFOLGE=R;
})(typeof self!=='undefined'?self:this);
