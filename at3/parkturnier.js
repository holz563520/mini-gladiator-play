// WAS DIE DATEI TUT: Turniere und Gastspiele zwischen den eigenen Arena-Parks, Weltkern-Teil (AT3 Schritt N18c4 Teil A; Oberfläche: parkturnier-ui.js, Teil B).
// Befehl parkTurnier {gast, L:[[park,id],…], seed}: je Park ein Champion (2–MAXT), Austragung im Park gast. Champions aus Park 0 gehen fort wie fremdarena.js (Person bleibt,
// A_FORT, zum Parkausgang), Bewohner anderer Parks (parkreise.js z.prk.gr.bei) werden mit ihrem Datensatz {id,r,k} herausgenommen und im Turnier getragen. Je Herkunftspark
// ≠ gast eine echte Reise wie parkreise.js plan (im „Traffic“, Auskunft über parkreise.js verkehr); wer aus dem Gastpark kommt, reist nicht. Sind alle da, ist das Turnier
// fällig (zu=1): K.-o.-Baum, Reihenfolge fest aus dem seed gemischt (xorshift), bei ungerader Zahl bekommt der Erste der Runde ein Freilos. Der Weltkern nennt den offenen
// Kampf (n, Paar a/b als Indizes in L), der Hauptkern kämpft und meldet parkTurnierKampf {q, n, sieger, einheiten}; Zurückschreiben über KA.zurueckschreiben genau einmal
// (Buch, höchstens BUCH Einträge). Tote fallen heraus (Park 0: Person weg, Datensatz gelöscht; Bewohner: Datensatz verfällt) und kommen in die Halle der Gefallenen;
// Verletzte wie fremdarena.js (hp, ruht). Ist der Sieger tot, kommt der lebende Verlierer weiter; sind beide tot, keiner. Ende (einer oder keiner übrig): Torgeld TOR × Teilnehmer
// in die Kasse des Gastparks, Siegprämie PREIS in die Kasse des Herkunftsparks des Siegers, Schulruhm +RUHM_TURNIER, Ehrentafel (EHRE). Alle Lebenden reisen echt heim.
// Befehl parkGast {von, nach, ids}: 1–MAXG Gladiatoren reisen zum Park nach und treten dort TAGE Spieltage mit stumpfen Waffen auf (kein Kampfkern, keine Verletzung);
// Gage GAGE × Mitglieder am Ende jedes vollen Spieltags (ab Ankunft) in die Kasse des Gastparks, am Ende Schulruhm +RUHM_GAST, dann echte Heimreise. Höchstens GZ zugleich.
// Spielstand z.prk.tu (parks.js stand/ausStand), Fingerabdruck. Kerne: nur Weltkern (Regel 13). Kosten: alle 20 Ticks ein Blick auf höchstens ein Turnier (≤ MAXT Reisen)
// und GZ Gastspiele; nichts wächst mit der Weltgröße oder der Zahl der Parks (Regel 14). Kein Zufall im Weltkern.
// Vorschläge (Regel 11): MAXT 8, TOR 250, PREIS 500, RUHM_TURNIER 4, TAGE 3, GAGE 150, GZ 2, MAXG 4, RUHM_GAST 1, EHRE 8. Notausschalter ?n18c4=0 (auch ?n18a=0): Befehle tun nichts.
// Wiederverwendet: parkreise.js (plan, lebt, Bewohner, Verkehrsauskunft), fremdarena.js (Fortgehen, Zurückschreiben, Halle, Heimkehr), parks.js kasse, kampfanschluss.js.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&](n18c4|n18a)=0/.test(root.location.search||''));
var STAND=1, TAG=12000, MAX=8, MAXT=8, MAXG=4, GZ=2, TAGE=3, GAGE=150, TOR=250, PREIS=500, RUHM_TURNIER=4, RUHM_GAST=1, EHRE=8, BUCH=32, MAX_GEF=60, A_ARENA=11, A_FORT=14, M31=2147483647;
function lade(g,f){if(root[g])return root[g];if(typeof module!=='undefined'&&module.exports)return require('./'+f);if(typeof root.importScripts==='function'){try{root.importScripts(f+((root.location&&root.location.search)||''))}catch(e){return null}return root[g]}return null}
function PERS(){return lade('AT3PERS','personen.js')}
function KA(){return root.AT3Kampf||(typeof module!=='undefined'&&module.exports?require('./kampfanschluss.js'):null)}
function GLA(){return lade('AT3GLAD','gladiatoren.js')}
function PR(){return lade('AT3PARKREISE','parkreise.js')}
function PRK(){return lade('AT3PARKS','parks.js')}
function TOB(){return root.AT3TOTENBUCH||(typeof module!=='undefined'&&module.exports?require('./totenbuch.js'):null)}      // TH0: Totenbuch, im Weltkern lädt es kern.js mit den Gladiatoren
function KPF(){return root.AT3KOEPFE||(typeof module!=='undefined'&&module.exports?require('./koepfe.js'):null)}      // MV13a: Köpfe sammeln, im Weltkern lädt es kern.js mit den Gladiatoren
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length<=n}
function istG(g){return !!g&&typeof g==='object'&&!Array.isArray(g)&&typeof g.name==='string'&&!!g.stats&&typeof g.stats==='object'}
function tagVon(t){return Math.floor(t/TAG)}
function pName(p){return !p?'':p.name||(p.id===0?'your first arena':'the arena of '+(p.ort||'nowhere'))}      // wie parkreise.js / parks-ui.js
function park(z,i){return z.prk&&z.prk.n[i]||null}
function kopie(x){return JSON.parse(JSON.stringify(x))}

// ── Zustand ──
function neu(){return{nr:1,t:null,gs:[],buch:{erledigt:{}},ehre:[],letzt:null,meld:''}}
function tu(z){var P=z.prk;return P.tu||(P.tu=neu())}
function melden(z,m){tu(z).meld=m}
function bewohner(z){var P=z.prk;return P.gr||(P.gr={nr:1,zug:[],bei:{},meld:''})}      // wie parkreise.js neu
// Datensatz eines Teilnehmers: Park 0 in z.gla.per, sonst getragen (x.e.r)
function rec(z,x){if(x.p===0)return z.gla&&z.gla.per[x.id]||null;return x.e?x.e.r:null}
function weg(z,id){var T=z.prk&&z.prk.tu;if(!T)return false;if(T.t&&T.t.L.some(function(x){return x.id===id&&!x.tot}))return true;
 return T.gs.some(function(g){return g.L.some(function(x){return x.id===id})})}
// Ist der Gladiator id im Park p verfügbar? Park 0: parkreise.js frei0; sonst Bewohner, lebt, ruht nicht
function frei(z,p,id){if(weg(z,id))return false;if(p===0)return !!z.gla&&!!z.per&&PR().frei0(z,id);
 var B=PR().bei(z,p);for(var j=0;j<B.length;j++)if(B[j].id===id){var r=B[j].r;return !!r&&!!r.g&&!r.g.dead&&!(r.zustand&&r.zustand.tot)&&!r.ruht}return false}
// fortgehen: Park 0 zum Parkausgang (A_FORT), Bewohner aus der Liste nehmen
function fort(z,p,id){var nm='?';if(p===0){var P=PERS(),a=z.gla,c=P.finde(z.per,id);P.los(z.per,c);c.auf=A_FORT;P.geh(z,c,a.sx,a.sy);nm=a.per[id].g.name;
  return{p:0,id:id,name:String(nm||'?').slice(0,60),e:null,raus:0,tot:0}}
 var R=bewohner(z),B=R.bei[p],e=null;for(var j=0;j<B.length;j++)if(B[j].id===id){e=B.splice(j,1)[0];break}if(!B.length)delete R.bei[p];
 return{p:p,id:id,name:String(e.r.g.name||'?').slice(0,60),e:e,raus:0,tot:0}}
// daheim: Park 0 wieder an die Arbeit, sonst zurück in die Bewohnerliste
function heim(z,x){if(x.tot)return;if(x.p===0){var P=PERS(),c=z.per&&P.finde(z.per,x.id);if(c&&c.auf===A_FORT)P.los(z.per,c);if(z.gla)z.gla.zaehler++;return}
 if(!x.e)return;var R=bewohner(z),B=R.bei[x.p]||(R.bei[x.p]=[]);B.push(x.e);x.e=null}

// ── Reisen (parkreise.js plan/lebt) ──
function reise(z,von,nach){var t=PR().plan(z,von,nach);return{p:-1,ri:t.ri,rk:t.rk,ep:t.ep,m2:t.m2,an:t.an}}
function folgen(z,t){if(t.ri<0)return;if(PR().lebt(z,t)){var g=z.rei;if(((g.info[t.ri]>>2)&3)>=2)t.an=g.an[t.ri]+t.m2;return}t.ri=-1;t.rk=0;t.ep=0}
function da(z,t){folgen(z,t);return t.ri<0&&z.tick>=t.an}
function spaet(rz,an){rz.forEach(function(t){if(t.an>an)an=t.an});return an}

// ── K.-o.-Baum ──
function mischen(seed,n){var v=(seed>>>0)||1,L=[];for(var i=0;i<n;i++)L.push(i);for(i=n-1;i>0;i--){v^=v<<13;v>>>=0;v^=v>>>17;v^=v<<5;v>>>=0;var j=v%(i+1),x=L[i];L[i]=L[j];L[j]=x}return L}
function naechster(z,T){for(;;){if(T.pos>=T.rd.length){T.rd=T.nx;T.nx=[];T.pos=0;if(T.rd.length<=1){T.sieger=T.rd.length?T.rd[0]:-1;T.a=T.b=-1;return ende(z,T)}}
  if(T.pos===0&&T.rd.length%2){T.nx.push(T.rd[0]);T.pos=1;continue}      // Freilos: der Erste der Runde
  T.a=T.rd[T.pos];T.b=T.rd[T.pos+1];return}}
function kasse(z,i,g){var K=PRK();return K&&K.kasse?K.kasse(z,i,g):0}
function ruhm(z,n){var r=z.gla&&z.gla.ar,au=r&&r.auf;if(au&&typeof au.fame==='number'&&isFinite(au.fame))au.fame+=n}
function ende(z,T){var gast=park(z,T.gast),gold=kasse(z,T.gast,TOR*T.n0),preis=0,w=T.sieger>=0?T.L[T.sieger]:null;
 if(w){preis=kasse(z,w.p,PREIS);ruhm(z,RUHM_TURNIER);var E=tu(z).ehre;E.push({tag:tagVon(z.tick),gast:T.gast,park:w.p,name:w.name});if(E.length>EHRE)E.shift()}
 T.zu=2;T.n=-1;T.erg={name:w?w.name:'',park:w?w.p:-1,tote:T.L.filter(function(x){return x.tot}).map(function(x){return x.name}),gold:gold,preis:preis};
 var ps=[];T.L.forEach(function(x){if(!x.tot&&ps.indexOf(x.p)<0)ps.push(x.p)});T.rz=[];
 ps.forEach(function(p){if(p===T.gast){T.L.forEach(function(x){if(x.p===p)heim(z,x)});return}var r=reise(z,T.gast,p);r.p=p;T.rz.push(r)});
 T.an=spaet(T.rz,z.tick);if(z.gla)z.gla.zaehler++}

// ── Befehle ──
var ARTEN={
 parkTurnier:function(w){return!!w&&typeof w==='object'&&G(w.gast,0,MAX-1)&&G(w.seed,0,4294967295)&&Array.isArray(w.L)&&w.L.length>=2&&w.L.length<=MAXT&&
  w.L.every(function(e){return Array.isArray(e)&&e.length===2&&G(e[0],0,MAX-1)&&G(e[1],1,M31)})&&
  w.L.every(function(e,k){return w.L.every(function(f,j){return j===k||(f[0]!==e[0]&&f[1]!==e[1])})})},
 parkTurnierKampf:function(w){return!!w&&typeof w==='object'&&txt(w.q,40)&&!!w.q&&G(w.n,0,M31)&&G(w.sieger,-1,1)&&Array.isArray(w.einheiten)&&w.einheiten.length<=2&&
  w.einheiten.every(function(e){return!!e&&typeof e==='object'&&txt(e.key,40)&&(e.g===null||istG(e.g))})},
 parkGast:function(w){return!!w&&typeof w==='object'&&G(w.von,0,MAX-1)&&G(w.nach,0,MAX-1)&&w.von!==w.nach&&Array.isArray(w.ids)&&w.ids.length>=1&&w.ids.length<=MAXG&&
  w.ids.every(function(i,k){return G(i,1,M31)&&w.ids.indexOf(i)===k})}};
function befehl(z,art,w){if(AUS||!z.prk||!PR())return;var P=z.prk,N=P.n.length,T=tu(z),i;
 if(art==='parkTurnier'){if(w.gast>=N||w.L.some(function(e){return e[0]>=N}))return melden(z,'invalid');if(T.t)return melden(z,'busy');
  if(!w.L.every(function(e){return frei(z,e[0],e[1])}))return melden(z,'nobody');
  var L=w.L.map(function(e){return fort(z,e[0],e[1])}),q='pt'+T.nr++,rz=[],ps=[];
  L.forEach(function(x){if(x.p!==w.gast&&ps.indexOf(x.p)<0){ps.push(x.p);var r=reise(z,x.p,w.gast);r.p=x.p;rz.push(r)}});
  T.t={q:q,gast:w.gast,seed:w.seed>>>0,zu:0,ab:z.tick,an:spaet(rz,z.tick),n0:L.length,L:L,rz:rz,rd:mischen(w.seed,L.length),nx:[],pos:0,n:-1,a:-1,b:-1,sieger:-1,erg:null};
  if(z.gla)z.gla.zaehler++;return melden(z,'sent')}
 if(art==='parkTurnierKampf'){var t=T.t;if(!t||t.zu!==1||w.q!==t.q||w.n!==t.n||t.a<0)return;
  var A=t.L[t.a],B=t.L[t.b],k={},ab={};[A,B].forEach(function(x){var r=rec(z,x);if(r&&r.g&&r.g.id!=null){k[String(r.g.id)]=r;ab[String(r.g.id)]=x}});
  var erg={auftrag:t.q+'#'+t.n,sieger:w.sieger,zeit:0,einheiten:w.einheiten.filter(function(e){return k[e.key]}).map(function(e){return{key:e.key,g:e.g,tot:!!e.tot,unten:!!e.unten,leben:+e.leben||0,
   verletzt:!!e.verletzt,schwer:!!e.schwer,verletzungen:Array.isArray(e.verletzungen)?e.verletzungen:[],ursache:txt(e.ursache,120)?e.ursache:''}})};
  if(!KA().zurueckschreiben(T.buch,{id:erg.auftrag,ch:{z:z,art:'turnier',sg:w.sieger,w:w.einheiten,tag:tagVon(z.tick),kampf:'Tournament at '+pName(park(z,t.gast)),skulls:0,sieg:function(key){return w.sieger>=0&&ab[key]===(w.sieger===1?B:A)}}},erg,k))return;
  if(KPF())KPF().kampf(z,{id:erg.auftrag,ort:pName(park(z,t.gast)),kampf:'Tournament at '+pName(park(z,t.gast)),skulls:0,sieger:w.sieger,e:w.einheiten,leute:[A,B].map(function(x){return{pid:x.id,r:rec(z,x)}})});      // MV13a: beide sind eigene Leute
  var ks=Object.keys(T.buch.erledigt);if(ks.length>BUCH)ks.slice(0,ks.length-BUCH).forEach(function(x){delete T.buch.erledigt[x]});
  var a=z.gla,Pe=PERS(),hal=a&&a.ar&&a.ar.gef,gp=park(z,t.gast);
  erg.einheiten.forEach(function(e){var x=ab[e.key],r=k[e.key];if(!x||!r||x.tot)return;var zs=r.zustand||{};r.gv=(r.gv|0)+1;
   if(zs.tot||(r.g&&r.g.dead)){x.tot=1;x.raus=1;if(x.p===0){if(z.per&&Pe.finde(z.per,x.id))Pe.weg(z,x.id);if(a){delete a.per[x.id];a.zaehler++}}else x.e=null;
    if(TOB())TOB().eintragen(z,{g:r.g,r:r,pid:x.id,e:w.einheiten.filter(function(u){return u.key===e.key})[0],ursache:zs.ursache,ort:pName(gp),kampf:'Tournament at '+pName(gp)});
    if(hal){hal.push({name:x.name,ursache:String(zs.ursache||'').slice(0,120),tag:tagVon(z.tick),kampf:'Tournament at '+pName(gp),skulls:0});if(hal.length>MAX_GEF)hal.shift()}return}
   var hp=Math.round(+zs.leben);r.hp=hp>=0&&hp<=100?hp:100;r.ruht=zs.schwer?1:0});
  var s=w.sieger===1?t.b:t.a,l=s===t.a?t.b:t.a;if(t.L[s].tot)s=t.L[l].tot?-1:l;if(s!==t.a)t.L[t.a].raus=1;if(s!==t.b)t.L[t.b].raus=1;
  if(s>=0)t.nx.push(s);t.pos+=2;t.n++;t.a=t.b=-1;naechster(z,t);if(z.gla)z.gla.zaehler++;return}
 if(art==='parkGast'){if(w.von>=N||w.nach>=N)return melden(z,'invalid');if(T.gs.length>=GZ)return melden(z,'busy');
  if(!w.ids.every(function(id){return frei(z,w.von,id)}))return melden(z,'nobody');
  var L2=w.ids.map(function(id){return fort(z,w.von,id)}),r2=reise(z,w.von,w.nach);r2.p=w.von;
  T.gs.push({nr:T.nr++,von:w.von,nach:w.nach,L:L2,zu:0,ab:z.tick,an:r2.an,bis:0,heim:0,bez:0,gold:0,rz:[r2]});if(z.gla)z.gla.zaehler++;return melden(z,'sent')}}

// ── alle 20 Ticks: Anreise, Spieltage, Heimreise ──
function schritt(z){var T=z.prk&&z.prk.tu;if(AUS||!T||z.tick%20)return;var t=T.t,i;
 if(t){if(t.zu===0){var alle=true;t.rz.forEach(function(r){if(!da(z,r))alle=false});t.an=spaet(t.rz,t.an);if(alle){t.zu=1;t.rz=[];t.an=z.tick;t.n=0;naechster(z,t);if(z.gla)z.gla.zaehler++}}
  else if(t.zu===2){for(i=0;i<t.rz.length;i++){var r=t.rz[i];if(da(z,r)){t.L.forEach(function(x){if(x.p===r.p)heim(z,x)});t.rz.splice(i,1);i--}}t.an=spaet(t.rz,t.an);
   if(!t.rz.length){var e=t.erg||{};T.letzt={art:'turnier',q:t.q,name:e.name||'',gast:t.gast,park:e.park==null?-1:e.park,tote:e.tote||[],gold:(e.gold|0)+(e.preis|0),tag:tagVon(z.tick)};T.t=null;T.meld='done';if(z.gla)z.gla.zaehler++}}}
 for(i=0;i<T.gs.length;i++){var g=T.gs[i];
  if(g.zu===0){if(da(z,g.rz[0])){g.zu=1;g.rz=[];g.an=z.tick;g.bis=z.tick+TAGE*TAG;if(z.gla)z.gla.zaehler++}else g.an=g.rz[0].an}
  else if(g.zu===1){var d=Math.min(TAGE,Math.floor((z.tick-g.an)/TAG));while(g.bez<d){g.bez++;g.gold+=kasse(z,g.nach,GAGE*g.L.length)}      // Gage am Ende jedes vollen Spieltags
   if(z.tick>=g.bis){ruhm(z,RUHM_GAST);g.zu=2;var r3=reise(z,g.nach,g.von);r3.p=g.von;g.rz=[r3];g.heim=r3.an;if(z.gla)z.gla.zaehler++}}
  else if(g.zu===2){if(da(z,g.rz[0])){g.L.forEach(function(x){heim(z,x)});T.gs.splice(i,1);i--;
    T.letzt={art:'gast',nr:g.nr,name:g.L.map(function(x){return x.name}).join(', ').slice(0,200),gast:g.nach,park:g.von,tote:[],gold:g.gold,tag:tagVon(z.tick)};T.meld='done';if(z.gla)z.gla.zaehler++}
   else g.heim=g.rz[0].an}}}

// ── An das Spiel ──
function kurzX(z,x){var r=rec(z,x);return{p:x.p,id:x.id,name:x.name,hp:r&&r.hp!=null?r.hp:(x.tot?0:100),raus:x.raus|0,tot:x.tot|0}}
function kurz(z){if(AUS)return{aus:true};var T=z.prk&&z.prk.tu,r={maxt:MAXT,maxg:MAXG,gz:GZ,tage:TAGE,gage:GAGE,tor:TOR,preis:PREIS,meld:T?T.meld:'',t:null,gs:[],ehre:T?T.ehre.slice():[],letzt:T&&T.letzt?kopie(T.letzt):null};
 if(!T)return r;var t=T.t;
 if(t)r.t={q:t.q,gast:t.gast,zu:t.zu,an:t.an,L:t.L.map(function(x){return kurzX(z,x)}),n:t.zu===1&&t.a>=0?t.n:-1,a:t.zu===1?t.a:-1,b:t.zu===1?t.b:-1,sieger:t.sieger};
 T.gs.forEach(function(g){r.gs.push({nr:g.nr,von:g.von,nach:g.nach,ids:g.L.map(function(x){return x.id}),namen:g.L.map(function(x){return x.name}),zu:g.zu,an:g.an,bis:g.bis,heim:g.heim})});return r}
// volle Daten für den offenen Kampf (nur auf Nachfrage): beide Kämpfer mit 1.0-Daten und Herkunft
function daten(z,q){var T=z.prk&&z.prk.tu,t=T&&T.t;if(AUS||!t||t.q!==q||t.zu!==1||t.a<0)return null;
 function seite(x){var r=rec(z,x);return r&&r.g?{pid:x.id,park:x.p,g:r.g,her:r.her,geb:r.geb}:null}
 var A=seite(t.L[t.a]),B=seite(t.L[t.b]);if(!A||!B)return null;
 return kopie({q:t.q,n:t.n,seed:((t.seed^Math.imul(t.n+1,0x9E3779B1))>>>0),gast:t.gast,gastName:pName(park(z,t.gast)),a:A,b:B})}
// parkreise.js verkehr: ist Platz i mit Kennung kenn eine Turnier- oder Gastspielreise? Dann Auskunft
function verkehr(z,i,kenn){var T=z.prk&&z.prk.tu;if(AUS||!T)return null;
 function such(rz,hin,ziel,L,art){for(var j=0;j<rz.length;j++){var r=rz[j];if(r.ri===i&&r.rk===kenn&&PR().lebt(z,r)){var von=hin?r.p:ziel,nach=hin?ziel:r.p;
   return{von:von,nach:nach,vonName:pName(park(z,von)),nachName:pName(park(z,nach)),ankunft:r.an,namen:L.filter(function(x){return x.p===r.p&&!x.tot}).map(function(x){return x.name}),art:art}}}return null}
 var e=T.t?such(T.t.rz,T.t.zu===0,T.t.gast,T.t.L,'turnier'):null;for(var k=0;!e&&k<T.gs.length;k++){var g=T.gs[k];e=such(g.rz,g.zu===0,g.nach,g.L,'gast')}return e}

// ── Fingerabdruck und Spielstand ──
function abdruck(T,f){if(!T)return;f(-1844);f(T.nr);var t=T.t;f(t?1:0);
 if(t){f(t.gast);f(t.zu);f(t.an);f(t.n);f(t.a);f(t.b);f(t.sieger);f(t.pos);f(t.L.length);t.L.forEach(function(x){f(x.p);f(x.id);f(x.raus);f(x.tot);f(x.e&&x.e.r?x.e.r.gv|0:0)});
  f(t.rd.length);t.rd.forEach(f);f(t.nx.length);t.nx.forEach(f);f(t.rz.length);t.rz.forEach(function(r){f(r.p);f(r.ri);f(r.an);f(r.m2)})}
 f(T.gs.length);T.gs.forEach(function(g){f(g.nr);f(g.von);f(g.nach);f(g.zu);f(g.an);f(g.bis);f(g.heim);f(g.bez);f(g.L.length);g.L.forEach(function(x){f(x.id)});g.rz.forEach(function(r){f(r.ri);f(r.an)})});
 f(Object.keys(T.buch.erledigt).length);f(T.ehre.length)}
function stand(T){if(!T)return undefined;return kopie({format:STAND,nr:T.nr,t:T.t,gs:T.gs,buch:T.buch,ehre:T.ehre,letzt:T.letzt})}
function okR(r){return!!r&&typeof r==='object'&&G(r.p,-1,MAX-1)&&G(r.ri,-1,M31)&&G(r.rk,-M31-1,4294967295)&&G(r.ep,0,4294967295)&&G(r.m2,0,4e15)&&G(r.an,0,4e15)}
function okE(e){var K=PR().KEEP;return!!e&&typeof e==='object'&&G(e.id,1,M31)&&!!e.r&&typeof e.r==='object'&&istG(e.r.g)&&!!e.k&&typeof e.k==='object'&&K.every(function(f){return e.k[f]==null||G(e.k[f],-M31,M31)})}
function okX(x,n,mitE){return!!x&&typeof x==='object'&&G(x.p,0,n-1)&&G(x.id,1,M31)&&txt(x.name,60)&&G(x.raus,0,1)&&G(x.tot,0,1)&&
 (x.e===null?!(mitE&&x.p>0&&!x.tot):okE(x.e))}
function idx(L,m,a){return Array.isArray(L)&&L.length<=MAXT&&L.every(function(v){return G(v,a,m)})}
// undefined = fehlt (älterer Stand), null = kaputt
function ausStand(d,n){if(d==null)return undefined;if(typeof d!=='object'||d.format!==STAND||!G(d.nr,1,M31)||!Array.isArray(d.gs)||d.gs.length>GZ||!d.buch||!d.buch.erledigt||typeof d.buch.erledigt!=='object'||
  !Array.isArray(d.ehre)||d.ehre.length>EHRE)return null;
 var t=d.t;if(t!=null){var m=Array.isArray(t.L)?t.L.length:0;
  if(typeof t!=='object'||!txt(t.q,40)||!G(t.gast,0,n-1)||!G(t.seed,0,4294967295)||!G(t.zu,0,2)||!G(t.ab,0,4e15)||!G(t.an,0,4e15)||!G(t.n0,2,MAXT)||m<2||m>MAXT||
   !t.L.every(function(x){return okX(x,n,t.zu!==2)})||!idx(t.rd,m-1,0)||!idx(t.nx,m-1,0)||!G(t.pos,0,MAXT)||!G(t.n,-1,M31)||!G(t.a,-1,m-1)||!G(t.b,-1,m-1)||!G(t.sieger,-1,m-1)||
   !Array.isArray(t.rz)||t.rz.length>MAXT||!t.rz.every(okR)||(t.erg!=null&&typeof t.erg!=='object'))return null}
 if(!d.gs.every(function(g){return!!g&&typeof g==='object'&&G(g.nr,0,M31)&&G(g.von,0,n-1)&&G(g.nach,0,n-1)&&g.von!==g.nach&&Array.isArray(g.L)&&g.L.length>=1&&g.L.length<=MAXG&&
  g.L.every(function(x){return okX(x,n,true)})&&G(g.zu,0,2)&&G(g.ab,0,4e15)&&G(g.an,0,4e15)&&G(g.bis,0,4e15)&&G(g.heim,0,4e15)&&G(g.bez,0,TAGE)&&G(g.gold,0,1e12)&&
  Array.isArray(g.rz)&&g.rz.length<=1&&g.rz.every(okR)&&(g.zu===1||g.rz.length===1)}))return null;
 if(!d.ehre.every(function(e){return!!e&&G(e.tag,0,M31)&&G(e.gast,0,MAX-1)&&G(e.park,0,MAX-1)&&txt(e.name,60)}))return null;
 return{nr:d.nr,t:t==null?null:kopie(t),gs:kopie(d.gs),buch:{erledigt:Object.assign({},d.buch.erledigt)},ehre:kopie(d.ehre),letzt:d.letzt&&typeof d.letzt==='object'?kopie(d.letzt):null,meld:''}}

var TU={STAND:STAND,MAXT:MAXT,MAXG:MAXG,GZ:GZ,TAGE:TAGE,TAG:TAG,GAGE:GAGE,TOR:TOR,PREIS:PREIS,RUHM_TURNIER:RUHM_TURNIER,RUHM_GAST:RUHM_GAST,EHRE:EHRE,A_FORT:A_FORT,ARTEN:ARTEN,
 neu:neu,befehl:befehl,schritt:schritt,kurz:kurz,daten:daten,verkehr:verkehr,weg:weg,abdruck:abdruck,stand:stand,ausStand:ausStand,mischen:mischen,
 aus:function(v){if(v!=null)AUS=!!v;return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=TU;else root.AT3PARKTURNIER=TU;
})(typeof self!=='undefined'?self:this);
