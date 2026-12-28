// WAS DIE DATEI TUT: Eingriffe des Medicus (AT3 Schritt KH3, MEDICUS_FAHRPLAN.md): Behandlungsstuhl, Operation an Dauerschäden, Glied annähen, schiefes Glied nachnähen. self.AT3EINGRIFF, noch ohne Bild.
// Regeln und Zahlen sind die aus 1.0. Stuhl (DOK.treat), Annähen und Nachnähen (M.graft) rechnet das unveränderte 1.0 (doktor.js, annaehen.js, ohne Bildschirm, erst beim ersten Eingriff geladen);
// die Operation und das Risiko auf dem Stuhl gibt doktor.js nicht heraus, sie stehen hier nach (OP, risiko) und werden in tests/at3-kh3.cjs mit 1.0 verglichen.
// · ARTEN = {id: {ort, tage, kosten, leute, bekannt, info, rechne}}: Eine spätere Operation wird nur hier eingetragen. Weltkern, Krankenakte und Bettruhe kennen keine Art mit Namen.
//   ort = Platz in L4KRANKENHAUS (stuhl, other, table, frei1, frei2), leute 1 oder 2 (gs[1] = Spender), bekannt = nur ohne Fragezeichen.
//   Nur für die Anzeige (KH6b, ludus/unten/kh-op.js): passt(g) → Liste der Stellen oder true (wer kommt in Frage; fehlt es: jeder), text = Texte, szene = Abschnitte. Anleitung im Fahrplan, „Neue Operation eintragen“.
// · Kampfkern: kern(KK, G, w) = KK.eingriff({art, gs, wahl, tag, seed, spital}) → {art, gs, hp, ruht, ausgang, vorher, nachher, tage, kosten, melden, erbt}, wahl = Wert (will), Körperteil (chest) oder
//   Wurzel (lfa); key, teil, wurzel gelten auch. auskunft(KK, G, w) = KK.eingriffInfo({art, gs, tag}) → Chancen, mögliche Stücke, Spender, ändert nichts.
//   melden[i] = Pfade, die bei gs[i] neu gewürfelt sind (1 = alles, 0 = nichts), erbt = {pfade}: Werte, die das Glied vom Spender mitbringt (unbekannt nur, wenn sie es beim Spender waren).
// · Weltkern: daten(z, {art, pids}) → {tag, seed, spital, gold, liste:[{pid, gv, g, u, grund}]}; buche(z, a, w) = Befehl glaEingriff {pids, gvs, art, ergebnis}: alle Beteiligten oder keiner, Gold, Bettruhe
//   (krankenhaus.js buche), Fragezeichen (assessment.js melden). Quittung a.eiq {n, art, pids, gvs, ok, grund, ausgang, tage, kosten} nur im Speicher, in der Übersicht als glad.ei.
//   grund: off, gone, bed (Bettruhe), fight (Kampf steht an), away, medicus (Morgenheilung läuft), unknown (Fragezeichen), no_gold, changed (Datenstand), limbs (Gliederzahl stimmt nicht).
// · Hauptkern: info({art, pid}) und mache({art, pid, spender, wahl}) machen den ganzen Weg über beide Kerne (KH5, KH6). Was neu unbekannt ist, steht dort nicht (nachher = null).
// Kein Neuladen gegen Pech: Der Zufall kommt aus Weltseed, Person, Spieltag und Zahl der bisherigen Eingriffe. S.day in 1.0 ist hier der AT3-Spieltag, darum stimmt dokUntil.
// · The Exchange (TS8, TALENTSCOUT_FAHRPLAN.md), Art tausch: die einzige Regel hier, die NICHT aus 1.0 stammt (neu, nicht bestätigt). Ein Gesunder gibt, ein Gesunder bekommt: das eigene Glied kommt ab,
//   dann wirft das unveränderte Annähen aus 1.0 (odds, operate). Neu sind nur: sauberer Schnitt (wächst es glatt an, sauber[0] bis sauber[1] % statt 5 bis 15), „The hand remembers“ (bringt) und leih.
//   wahl = Wurzel oder 'Wurzel:Waffe' (lua, rua, lt, rt). Nicht aufzählbar eingetragen: Was über alle Arten läuft (Vergleich mit 1.0 in at3-kh3, Operationsliste), sieht weiter nur die alten vier.
//   aus() einer Art → sie ist abgeschaltet (Grund off, jeder Kern). Schalter ?ts8=0, ?ts=0. TOR: tor() fragt nur der Hauptkern (info, mache) und der Tisch: Bis Thomas die gemessenen Zahlen freigibt (TS8.frei),
//   ist die Art dort nur mit ?ts8=1 offen. Der Weltkern bekommt ?ts8=1 nicht; er bucht einen Tausch, wenn der Hauptkern ihn schickt.
// Kosten: nichts je Tick und nichts je Bild, nur bei einem Eingriff. Notausschalter ?kh=0, ?kh3=0.
(function(root){
'use strict';
var AUS=/[?&](kh|kh3)=0\b/.test(root.location&&root.location.search||''),TAG=12000,MORGEN=1200;
function node(n){return typeof module!=='undefined'&&module.exports?require(n):null}
function lib(g,d){return root[g]||node(d)}

// ══════ Kampfkern: die Regeln ══════
var OP={ok:.60,same:.25,max:40},STUHL={failMax:.10,failMin:.05},SAUBER=['klonk','triple','sneeze'];      // doktor.js OP, RULE, VARS
function risiko(g){var v=Math.max(((g.stats&&g.stats.experience||0)-20)/60,(g.fights||0)/40);return STUHL.failMax-(STUHL.failMax-STUHL.failMin)*Math.max(0,Math.min(1,v))}
function fehler(t){throw new Error('Eingriff: '+t)}
function dauer(g){return Object.keys(g.body||{}).filter(function(k){var p=g.body[k];return p&&!p.missing&&(p.chronic||0)>0})}
var ARTEN={
 stuhl:{ort:'stuhl',tage:10,kosten:0,leute:1,bekannt:true,
  info:function(q,gs){var g=gs[0],r=risiko(g),C=g.caps&&g.caps.stats||{};return{chance:{ok:1-r,fail:r},werte:q.DOK.KEYS.filter(function(k){return g.stats[k]!=null}).map(function(k){return{key:k,ist:g.stats[k],soll:C[k]==null?null:C[k],stelle:q.DOK.SPOTS[k]}})}},
  rechne:function(q,gs,key){var g=gs[0];if(q.DOK.KEYS.indexOf(key)<0||g.stats[key]==null)fehler('Wert '+key);
   var aus=Math.random()<risiko(g)?'fail':'ok',va=aus==='fail'?'skull':SAUBER[Math.floor(Math.random()*SAUBER.length)],r=q.DOK.treat(g,key,aus,false,va);      // Fehlschlag ohne Wahl ist in 1.0 immer der Schädelbruch (newProc)
   return{ausgang:aus,variante:va,vorher:aus==='ok'?{key:key,ist:r.val0,soll:r.old,talent:r.talent0}:{key:key,talent:r.talent0,werte:r.rows.map(function(x){return[x.k,x.a,x.c]})},
    nachher:aus==='ok'?{key:key,ist:r.val,soll:r.nv,talent:r.talent1}:{key:key,talent:r.talent1,werte:r.rows.map(function(x){return[x.k,x.b,x.d]})},melden:[aus==='ok'?['stats:'+key]:1]}}},
 operation:{ort:'other',tage:10,kosten:0,leute:1,passt:dauer,
  info:function(q,gs){var g=gs[0];return{chance:{ok:OP.ok,same:OP.same,worse:1-OP.ok-OP.same},teile:dauer(g).map(function(k){return{teil:k,dauer:g.body[k].chronic}}).sort(function(a,b){return b.dauer-a.dauer})}},
  rechne:function(q,gs,id){var g=gs[0],p=g.body[id],M=q.M;if(!p||p.missing||!(p.chronic>0))fehler('Körperteil '+id);      // doktor.js operate(), Zeile für Zeile
   var alt=p.chronic,r=Math.random(),k=r<OP.ok?'ok':r<OP.ok+OP.same?'same':'worse',nv=alt;
   if(k==='ok')nv=Math.round(alt*Math.random()*.6*10)/10;else if(k==='worse'){nv=Math.min(OP.max,Math.round(alt*(1.2+Math.random()*.3)));if(nv<=alt)nv=Math.min(OP.max,alt+1)}
   p.chronic=nv;p.hp=Math.max(4,Math.round(100-nv-this.tage*q.jeTag));p.pain=Math.max(p.pain||0,k==='worse'?70:45);
   var t=k==='worse'?'Verpfuschte Operation':'Operation';M.noteInjury(g,id,t,'Doktor Hippolytus Hirnhammer','Säge und Zange');p.injury=t;p.grade=M.injuryGrade(p);
   p.dokUntil=M.s.day+this.tage;g.dokOps=(g.dokOps||0)+1;if(k==='worse')M.addScar(g,id,t);
   return{ausgang:k,vorher:{teil:id,dauer:alt},nachher:{teil:id,dauer:nv}}}},
 annaehen:{ort:'table',tage:10,kosten:0,leute:2,
  info:function(q,gs){var T=q.T,rec=gs[0];return{stuecke:T.missingPieces(rec).map(function(w){var L=[];gs.forEach(function(d,i){if(!i||!T.donorOk(d,rec,w))return;var o=T.odds(rec,d,w),v=T.limbValue(d,w);
    L.push({i:i,chance:{ok:o.ok,crooked:o.cr,ab:o.ab},laenge:T.lenDiff(rec,d,w),wert:{kraft:v.s,beweglich:v.a,robust:v.r,punkte:v.score},dauer:v.chronic})});
    return{wurzel:w,teile:q.M.branches[w].slice(),spender:L}})}},
  rechne:function(q,gs,w){var T=q.T,rec=gs[0],don=gs[1];if(T.missingPieces(rec).indexOf(w)<0||!T.donorOk(don,rec,w))fehler('Stück '+w);
   var K=q.M.branches[w],r=T.operate(rec,don,w),an=r.kind!=='ab';
   return{ausgang:r.kind,vorher:{wurzel:w,teile:K.slice()},nachher:{wurzel:w,teile:an?K.slice():[],laenge:r.len,naht:r.sew,dauer:an?rec.body[w].chronic:0},erbt:an?{pfade:K.map(function(k){return'body:'+k})}:null}}},
 nachnaehen:{ort:'table',tage:5,kosten:5000,leute:1,
  info:function(q,gs){var g=gs[0];return{chance:{fixed:1},stuecke:q.T.crookedRoots(g).map(function(w){return{wurzel:w,dauer:Math.max.apply(null,[0].concat(q.M.branches[w].map(function(k){var p=g.body[k];return p.graft&&p.graft.kind==='crooked'?p.chronic||0:0})))}})}},
  rechne:function(q,gs,w){q.M.s.gold=this.kosten;var r=q.T.fixOperate(gs[0],w);if(!r)fehler('Naht '+w);return{ausgang:r.kind,vorher:{wurzel:w,teile:r.parts.map(function(p){return[p.id,p.old]})},nachher:{wurzel:w,teile:r.parts.map(function(p){return[p.id,0]})}}}}};

// ══════ The Exchange (TS8): neue Regel, Zahlen eingemessen mit tools/ts8-messen.cjs ══════
var SUCHE=root.location&&root.location.search||'',TS8={frei:false,aus:/[?&]ts8?=0(?![0-9])/.test(SUCHE),probe:/[?&]ts8=1(?![0-9])/.test(SUCHE)};
function dran(g,K){return K.every(function(k){var p=g.body[k];return !!p&&!p.missing})}
function zahl(v){return typeof v==='number'?v:0}
Object.defineProperty(ARTEN,'tausch',{enumerable:false,value:{ort:'table',tage:10,kosten:0,leute:2,bekannt:true,
 wurzeln:['lua','rua','lt','rt'],      // nur ganze Arme und Beine
 sauber:[0,4],                         // Dauerschaden in %, wenn es glatt anwächst (1.0 beim Annähen: 5 bis 15)
 bein:['agility','balance'],           // das bringt ein Bein mit; ein Arm bringt die Führung EINER Nahkampfwaffe mit
 leih:0,                               // „borrowed talent“: so viele Punkte über dem Spender (höchstens 10, einzige Stellschraube beim Einmessen)
 aus:function(){return TS8.aus},                 // ?ts8=0, ?ts=0: in jedem Kern
 tor:function(){return TS8.frei||TS8.probe},     // nur der Hauptkern fragt: freigegeben oder zur Probe (?ts8=1) offen
 nah:function(q,g){return q.M.weaponDefs.filter(function(d){return !d.ammo&&g.mastery&&g.mastery[d.id]!=null}).map(function(d){return d.id})},
 // Was das Glied mitbringt, nur wo es besser ist: [{gr:'weapons'|'stats', key, ist:[vorher, nachher], soll:[vorher, nachher]}], größter Gewinn zuerst
 bringt:function(q,rec,don,w){var A=this,L=[],arm=!/^[lr]t$/.test(w),gr=arm?'weapons':'stats',b=arm?A.leih:0,R=arm?rec.mastery:rec.stats,D=arm?don.mastery:don.stats,RC=rec.caps&&rec.caps[gr]||{},DC=don.caps&&don.caps[gr]||{};
  (arm?A.nah(q,rec):A.bein).forEach(function(k){if(R[k]==null||D[k]==null)return;var s0=RC[k]==null?null:RC[k],s1=s0==null?null:Math.max(s0,Math.min(100,zahl(DC[k]==null?D[k]:DC[k])+b)),i1=Math.max(R[k],Math.min(D[k]+b,s1==null?100:s1));
   if(i1>R[k]||s1>s0)L.push({gr:gr,key:k,ist:[R[k],i1],soll:[s0,s1]})});
  return L.sort(function(x,y){return(y.soll[1]-y.soll[0])-(x.soll[1]-x.soll[0])||(y.ist[1]-y.ist[0])-(x.ist[1]-x.ist[0])})},
 info:function(q,gs){var T=q.T,A=this,rec=gs[0],BR=q.M.branches;return{regel:{sauber:A.sauber.slice(),leih:A.leih},stuecke:A.wurzeln.filter(function(w){return dran(rec,BR[w])}).map(function(w){var L=[],e=T.limbValue(rec,w);
   gs.forEach(function(d,i){if(!i||!T.donorOk(d,rec,w))return;var o=T.odds(rec,d,w),v=T.limbValue(d,w);
    L.push({i:i,chance:{ok:o.ok,crooked:o.cr,ab:o.ab},laenge:T.lenDiff(rec,d,w),wert:{kraft:v.s,beweglich:v.a,robust:v.r,punkte:v.score},dauer:v.chronic,bringt:A.bringt(q,rec,d,w)})});
   return{wurzel:w,teile:BR[w].slice(),eigen:{kraft:e.s,beweglich:e.a,robust:e.r,punkte:e.score,dauer:e.chronic},spender:L}})}},
 rechne:function(q,gs,wahl){var T=q.T,M=q.M,A=this,rec=gs[0],don=gs[1],t=String(wahl||'').split(':'),w=t[0],K=M.branches[w],arm=!/^[lr]t$/.test(w);
  if(A.wurzeln.indexOf(w)<0||!dran(rec,K)||!T.donorOk(don,rec,w))fehler('Stück '+wahl);if(t[1]&&(!arm||A.nah(q,rec).indexOf(t[1])<0))fehler('Waffe '+t[1]);
  var B=A.bringt(q,rec,don,w);if(arm)B=(t[1]?B.filter(function(b){return b.key===t[1]}):B).slice(0,1);      // eine Waffe: die gewählte, sonst die mit dem größten Gewinn
  K.forEach(function(k){Object.assign(rec.body[k],{missing:true,hp:0,bleed:0,pain:0,grade:5,fracture:null,internal:null,injury:'Abgetrennt'})});      // 1. Das eigene Glied kommt ab und landet im Eimer
  var r=T.operate(rec,don,w),an=r.kind!=='ab',naht=r.sew;      // 2. Das Glied des Spenders: der unveränderte Wurf aus 1.0. Schief und abgefallen bleiben, wie sie dort sind
  if(r.kind==='ok'){var RU=T.RULE,f=Math.max(0,Math.min(1,(r.sew-RU.okMin)/(RU.okMax-RU.okMin)));naht=Math.round((A.sauber[0]+(A.sauber[1]-A.sauber[0])*f)*10)/10;      // 3. Sauberer Schnitt: derselbe Wurf, auf die kleinere Spanne gelegt
   K.forEach(function(k){var p=rec.body[k];p.chronic=Math.min(RU.maxChronic,Math.round((zahl(don.body[k].chronic)+naht)*10)/10);p.hp=Math.max(4,Math.round(100-p.chronic-A.tage*q.jeTag));p.grade=M.injuryGrade(p)})}
  if(!an){K.forEach(function(k){M.addScar(rec,k,'Amputation')});rec.stump='bandaged'}      // 5. Fällt es ab, fehlt beiden das Glied
  else B.forEach(function(b){var Z=b.gr==='stats'?rec.stats:rec.mastery,C=rec.caps&&rec.caps[b.gr];Z[b.key]=b.ist[1];if(C&&b.soll[1]!=null)C[b.key]=b.soll[1]});      // 4. The hand remembers
  return{ausgang:r.kind,vorher:{wurzel:w,teile:K.slice()},nachher:{wurzel:w,teile:an?K.slice():[],laenge:r.len,naht:naht,dauer:an?rec.body[w].chronic:0,bringt:an?B:[]},
   erbt:an?{pfade:K.map(function(k){return'body:'+k}).concat(B.map(function(b){return b.gr+':'+b.key}))}:null}}}});

// doktor.js und annaehen.js an einer eigenen Hülle um MG: Was sie umhängen (Klicks, Takt, Optionen), landet in der Hülle, der Kampfkern bleibt, wie er ist. Beide zusammen einmal, erst beim ersten Eingriff.
var Q=null;
function werk(KK,G){if(Q)return Q;var M=G.MG,S=M.s,H=Object.create(M),alt=G.DOK,sd='doktor' in S,v={stage:'skip',vis:{}};H.faceShot=H.faceShot||function(){};H.medic={state:function(){return v}};H.registerFace=function(){};H.persist=function(){return true};
 G.MG=H;try{KK.ladeEingriff();if(!G.DOK||!H.graft)throw new Error('doktor.js, annaehen.js fehlen');Q={M:H,DOK:G.DOK,T:H.graft,vis:v,jeTag:0}}
 finally{G.MG=M;if(alt===undefined)delete G.DOK;else G.DOK=alt;if(!sd)delete S.doktor}return Q}
function imWerk(KK,G,w,fn){var A=ARTEN[w.art],q=werk(KK,G),M=q.M,S=M.s,mr=Math.random,s=((w.seed>>>0)^0x9e3779b9)|0,gs=(w.gs||[]).map(function(g){return JSON.parse(JSON.stringify(g))}),
  alt={};['roster','day','rng','battle','gold','grafts'].forEach(function(k){alt[k]=S[k]});var hosp=S.buildings.hospital;if(!A)fehler('Art '+w.art);if(!gs[0])fehler('Gladiator fehlt');
 try{S.roster=gs;S.day=w.tag|0;S.rng=(w.seed>>>0)||1;S.battle=null;S.grafts=[];S.buildings.hospital=w.spital?1:0;q.jeTag=(3+S.buildings.hospital)*(M.HEAL_SPEED||1);q.vis.vis={};
  if(w.seed!=null)Math.random=function(){s=(s+0x6D2B79F5)|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  return fn(A,q,gs)}
 finally{Math.random=mr;S.buildings.hospital=hosp;for(var k in alt)if(alt[k]===undefined)delete S[k];else S[k]=alt[k]}}
function kern(KK,G,w){var wahl=w.wahl||w.key||w.teil||w.wurzel;return imWerk(KK,G,w,function(A,q,gs){if(gs.length!==A.leute)fehler('Zahl der Beteiligten');
  var r=A.rechne(q,gs,wahl);return{art:w.art,wahl:wahl,gs:gs,hp:gs.map(function(g){return Math.max(0,Math.min(100,Math.round(q.M.health(g))))}),ruht:gs.map(function(g){return KK.verletzt(g)?1:0}),ausgang:r.ausgang,variante:r.variante||'',
   vorher:r.vorher,nachher:r.nachher,tage:A.tage,kosten:A.kosten,melden:gs.map(function(g,i){return r.melden&&r.melden[i]||0}),erbt:r.erbt||null}})}
function auskunft(KK,G,w){return imWerk(KK,G,w,function(A,q,gs){return Object.assign({art:w.art,ort:A.ort,tage:A.tage,kosten:A.kosten},A.info(q,gs))})}

// ══════ Weltkern: Daten herausgeben und buchen ══════
function KH(){return lib('AT3KH','./krankenhaus.js')}
function ASS(){var a=lib('AT3ASSESS','./assessment.js');return a&&!a.aus()?a:null}
function GL(){return lib('AT3GLAD','./gladiatoren.js')}
function BAU(){return lib('AT3BAU','./bau.js')}
function tag(z){return Math.floor(z.tick/TAG)}
function bisher(g){return(g.dok|0)+(g.dokOps|0)+(g.grafts|0)+(g.refixed|0)+(g.donated|0)}
function saat(ws,pid,d,n){var h=(ws|0)^0x51ED270B;[pid,d,n].forEach(function(v){h=Math.imul(h^(v|0),0x85EBCA6B);h^=h>>>13;h=Math.imul(h,0xC2B2AE35);h^=h>>>16});return h>>>0}
// Warum es bei ihm jetzt nicht geht; '' = geht
function sperre(z,a,pid,art){var r=a.per[pid],T=a.ar&&a.ar.termin,A=ARTEN[art],k;if(AUS||!A||A.aus&&A.aus()||!KH()||KH().AUS)return'off';if(!r||!r.g||r.g.dead||(r.zustand&&r.zustand.tot))return'gone';
 if(KH().bettruhe(z,pid)>0)return'bed';if(T&&T.ids.indexOf(pid)>=0)return'fight';if(GL().unterwegs(z,pid))return'away';
 if(a.hl>=0&&a.hl<tag(z)&&z.tick%TAG<MORGEN)return'medicus';      // Die Morgenheilung rechnet gerade mit einer Kopie; ihr Tag ginge sonst verloren
 return A.bekannt&&(k=ASS())&&k.unbekannt(z,pid)?'unknown':''}
// pids[0] = Patient; braucht die Art einen Spender und steht nur einer da, kommen alle anderen Lebenden dazu
function daten(z,o){var a=z.gla,A=o&&ARTEN[o.art],P=o&&o.pids||[],p0=+P[0],r=a&&a.per[p0],L;if(AUS||!A||!r||!r.g)return null;P=P.map(Number);
 if(A.leute>1&&P.length===1)for(var id in a.per)if(+id!==p0&&a.per[id].g&&!a.per[id].g.dead)P.push(+id);
 L=(z.kb||z.prk)&&lib('AT3LUDUSB','./ludusbauten.js');
 return JSON.parse(JSON.stringify({art:o.art,tag:tag(z),seed:saat(z.wg?z.wg.seed:0,p0,tag(z),bisher(r.g)),spital:L&&L.heilung(z)?1:0,gold:gold(z),kosten:A.kosten,tage:A.tage,
  liste:P.filter(function(id){return a.per[id]&&a.per[id].g}).map(function(id){return{pid:id,gv:a.per[id].gv|0,g:a.per[id].g,u:ASS()?ASS().unbekannt(z,id):0,grund:sperre(z,a,id,o.art)}})}))}
function gold(z){return z.bau?z.bau.gold:BAU().START_GOLD}
function glieder(g){var n=0;for(var k in g.body)if(!g.body[k].missing)n++;return n}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function gueltig(w){var A=!!w&&typeof w.art==='string'&&Object.prototype.hasOwnProperty.call(ARTEN,w.art)&&ARTEN[w.art],e=A&&w.ergebnis,n=A&&A.leute;if(!A||!e||typeof e!=='object')return false;
 function voll(L,f){return Array.isArray(L)&&L.length===n&&L.every(f)}
 return voll(w.pids,function(p,i){return ganz(p,1,2147483647)&&w.pids.indexOf(p)===i})&&voll(w.gvs,function(v){return ganz(v,0,2147483647)})&&voll(e.gs,function(g){return GL().istG(g)&&!!g.body&&typeof g.body==='object'&&!g.dead})&&
  voll(e.hp,function(v){return ganz(v,0,100)})&&voll(e.ruht,function(v){return v===0||v===1})&&typeof e.ausgang==='string'&&e.ausgang.length<=20&&
  voll(e.melden,function(m){return m===0||m===1||Array.isArray(m)&&m.length<=100&&m.every(function(p){return typeof p==='string'})})&&(e.erbt==null||n>1&&Array.isArray(e.erbt.pfade)&&e.erbt.pfade.length<=20&&e.erbt.pfade.every(function(p){return typeof p==='string'}))}
function buche(z,a,w){var A=ARTEN[w.art],e=w.ergebnis,R=w.pids.map(function(id){return a.per[id]}),k=ASS(),g='',vor=0,nach=0;
 w.pids.forEach(function(id,i){g=g||sperre(z,a,id,w.art)||((R[i].gv|0)!==w.gvs[i]||String(R[i].g.id)!==String(e.gs[i].id)?'changed':'')});
 if(!g){R.forEach(function(r,i){vor+=glieder(r.g);nach+=glieder(e.gs[i])});if(nach>vor)g='limbs';else if(A.kosten>gold(z))g='no_gold'}
 if(!g){if(A.kosten){if(!z.bau)z.bau=BAU().neu();z.bau.gold-=A.kosten;z.bau.zaehler++}
  var erbt=e.erbt&&k?e.erbt.pfade.filter(function(p){return !k.bekannt(w.pids[1],p,z)}):[];
  R.forEach(function(r,i){var n=JSON.parse(JSON.stringify(e.gs[i]));['equipment','enemyGear'].forEach(function(q){if(r.g[q]===undefined)delete n[q];else n[q]=r.g[q]});      // Ausrüstung bleibt immer das echte Stück
   if(r.g.mal)n.mal=r.g.mal;      // ML1: Malkönnen bleibt, auch wenn er seit der Abschrift ein Bild fertig hat
   r.g=n;r.hp=e.hp[i];r.ruht=1;r.gv=(r.gv|0)+1});      // ruht gilt bis zum Ende der Bettruhe (glaHeil), darum arbeitet, reist und kämpft er nirgends
  KH().buche(z,{art:w.art,pids:w.pids,tage:A.tage});
  if(k){w.pids.forEach(function(id,i){var m=e.melden[i];if(m)k.melden(z,id,m===1?null:m)});if(erbt.length)k.melden(z,w.pids[0],erbt)}}
 a.eiq={n:((a.eiq&&a.eiq.n)|0)+1,art:w.art,pids:w.pids.slice(),gvs:w.gvs.slice(),ok:g?0:1,grund:g,ausgang:g?'':e.ausgang,tage:g?0:A.tage,kosten:g?0:A.kosten};a.zaehler++;return !g}

// ══════ Hauptkern: der ganze Weg ══════
function S(){return root.AT3SPIEL}
function offen(art,pids){var s=S(),K=s&&s.kern&&s.kern(),A=ARTEN[art];if(AUS||!K||!s.lf||A&&(A.aus&&A.aus()||A.tor&&!A.tor()))return Promise.reject(new Error('off'));return Promise.all([K.glaDaten({eingriff:{art:art,pids:pids}}),s.lf.anschluss()]).then(function(r){if(!r[0])throw new Error('gone');return{K:K,D:r[0],KA:r[1],V:s.lf.V}})}
// → {grund, gold, tage, kosten, ort, …Auskunft der Art}; Spender mit pid statt i, ihre unbekannten Werte null. Gesperrte Spender stehen mit grund dabei.
function info(o){return offen(o.art,[o.pid]).then(function(x){var L=x.D.liste;return x.KA.eingriffInfo({art:o.art,gs:L.map(function(e){return e.g}),tag:x.D.tag,spital:x.D.spital},'',x.V).then(function(I){var k=root.AT3ASSESS;
  I.grund=L[0].grund;I.gold=x.D.gold;(I.stuecke||[]).forEach(function(s){(s.spender||[]).forEach(function(d){var e=L[d.i];delete d.i;d.pid=e.pid;d.grund=e.grund;if(e.u&&!(k&&s.teile.every(function(t){return k.kennt(e.u,'body:'+t)})))d.wert=null})});return I})})}
// → {ok, grund, ausgang, variante, vorher, nachher, tage, kosten}; nachher = null, wenn die Werte erst wieder geprüft werden müssen
function mache(o){return offen(o.art,o.spender?[o.pid,o.spender]:[o.pid]).then(function(x){var D=x.D,g=D.liste.reduce(function(v,e){return v||e.grund},'')||(D.kosten>D.gold?'no_gold':'')||(D.liste.length!==ARTEN[o.art].leute?'gone':'');if(g)return{ok:0,grund:g};
  return x.KA.eingriff({art:o.art,gs:D.liste.map(function(e){return e.g}),wahl:o.wahl,tag:D.tag,seed:D.seed,spital:D.spital},'',x.V).then(function(r){var w={pids:D.liste.map(function(e){return e.pid}),gvs:D.liste.map(function(e){return e.gv}),art:o.art,ergebnis:{gs:r.gs,hp:r.hp,ruht:r.ruht,ausgang:r.ausgang,melden:r.melden,erbt:r.erbt}},
    n0=(S().glad&&S().glad.ei||{}).n|0;x.K.befehl('glaEingriff',w);return quittung(n0,w).then(function(q){return{ok:q.ok,grund:q.grund,ausgang:q.ok?r.ausgang:'',variante:q.ok?r.variante:'',vorher:q.ok?r.vorher:null,nachher:q.ok&&!r.melden.some(Boolean)?r.nachher:null,tage:q.tage,kosten:q.kosten}})})})}
// Wartet auf die Quittung in der nächsten Übersicht (nur während eines Eingriffs, alle 100 ms ein Vergleich)
function quittung(n0,w){return new Promise(function(ok,nein){var m=0,t=root.setInterval(function(){var q=S().glad&&S().glad.ei;if(q&&(q.n|0)>n0&&q.pids.join()===w.pids.join()&&q.gvs.join()===w.gvs.join()){root.clearInterval(t);ok(q)}else if(++m>200){root.clearInterval(t);nein(new Error('timeout'))}},100)})}

var A={ARTEN:ARTEN,TS8:TS8,OP:OP,STUHL:STUHL,risiko:risiko,kern:kern,auskunft:auskunft,saat:saat,bisher:bisher,sperre:sperre,daten:daten,gueltig:gueltig,buche:buche,glieder:glieder,info:info,mache:mache,get AUS(){return AUS},aus:function(v){if(v!=null)AUS=!!v;return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=A;root.AT3EINGRIFF=A;
})(typeof self!=='undefined'?self:this);
