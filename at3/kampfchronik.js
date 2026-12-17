// WAS DIE DATEI TUT: Kampfchronik (AT3 Schritt TH2, TOTENHALLE_FAHRPLAN.md): wer hat wem was angetan, womit und in welchem Kampf. Die Geister der Halle der Toten erzählen daraus.
// Teil 1 läuft im Kampfkern (kampfkern.js) und im Kampffenster (kampffenster.js) gleich, Teil 2 im Weltkern (aus kampfanschluss.js KA.zurueckschreiben, also genau einmal je Kampf).
// Warum 1.0 in AT3 kaum Kills zählt (Befund 3): Ohne Bildschirm vollstreckt arena-core.js judge() das Urteil der Menge mit M.death(opfer, art, null); ohne Täter zählt sim.js death()
// niemandem etwas. Dort sterben aber die meisten. Im Kampffenster vollstreckt ein Sieger und bekommt den Kill. Hier gilt für beide die Regel aus kampftoeter.js (WS4):
// nennt 1.0 keinen Täter, zählt der letzte Angreifer. g.kills und g.killHistory aus 1.0 bleiben, wie sie sind; die ehrliche Zahl steht in g.ch.z.
// an(M): hört bei M.recordWound, M.noteInjury, M.worldHarm und M.worldDeath mit (nur lesen, kein Zufall, nichts je Bild). eintragen(M,b,einheiten): jede Einheit bekommt
// taten:[{art, opfer, waffe (Sorte wie gladius, '' = Fäuste oder Tier), sek, tot:0|1, wer (nur bei Tieren: dog, lion …)}]. Jeder Tote steht genau einmal bei seinem Töter oder trägt
// ohne:'niemand' | 'eigene' (von der eigenen Seite getötet). Lebende Gegner: je Angreifer nur die stärkste Tat. art: kopf, geteilt, kehle, verblutet, schaedel, kill, glied, umgehauen.
// buchen(g, alt, taten, o): Feld g.ch am Gladiator = {z:[Kämpfe, Siege, Kills], b:[Totenköpfe, Tag, Kampf] (bester Sieg, wenn vorhanden), t:[Taten kurz]}; lies(g) gibt alles lesbar zurück.
// Höchstens MAX Taten; voll fällt die unwichtigste heraus, bei gleichem Gewicht die jüngere. Notausschalter ?th2=0 (kampfanschluss.js reicht ihn an Kampfkern und Kampffenster).
(function(root){
'use strict';
var MAX=12,MAX_ERG=40,MAX_N=60,ARTEN=['kopf','geteilt','kehle','verblutet','schaedel','kill','glied','umgehauen'],WERT={geteilt:100,kopf:90,kehle:80,schaedel:70,kill:60,verblutet:50,glied:40,umgehauen:10};
var TIERE=['dog','lion','rooster','bear','cat','bull'];
function aus(){return /[?&]th2=0(?![0-9])/.test(root.location&&root.location.search||'')}

// ── 1) Kampfkern und Kampffenster ──
var B=typeof WeakMap==='function'?new WeakMap():null;      // Kampf → Mitschrift; nie am Kampf selbst, damit 1.0 nichts davon speichert
function heft(M,b){var h=B.get(b);if(h)return h;h={sorte:{},zeit:{},glied:{},schaedel:{},unten:{}};B.set(b,h);
 b.actors.forEach(function(a){if(!a.g||a.lion||a.dog||a.hahn)return;['weapon','secondary','shield'].forEach(function(s){try{var i=M.gear(a.g,s);if(i&&i.id)h.sorte[i.id]=String(i.def||'')}catch(e){}})});return h}
function wer(b,id){return id&&b.actors.find(function(a){return a.id===id})||null}
// 1.0 nennt beim Eintrag einer Wunde nur den Namen des Angreifers: zuerst der letzte Angreifer, sonst der einzige Gegner dieses Namens
function angreifer(b,v,name){var k=wer(b,v.lastAttackerId);if(k&&k!==v&&k.g&&(!name||k.g.name===name))return k;
 var L=b.actors.filter(function(a){return a.team!==v.team&&a.g&&a.g.name===name});return L.length===1?L[0]:null}
function hand(M,a){try{var i=M.weapon(a).item;return i&&i.def||''}catch(e){return ''}}
function klinge(M,def){var d=(M.weaponDefs||[]).find(function(x){return x.id===def});return !!d&&!!d.bladed&&!d.ammo}
function merke(M,feld,g,name,wie){var b=M.s.battle;if(!b||!b.actors)return;var v=b.actors.find(function(a){return a.g===g});if(!v)return;var k=angreifer(b,v,name);if(!k)return;
 var h=heft(M,b),e=h[feld][v.id]||(h[feld][v.id]={});if(!e[k.id])e[k.id]={sek:b.time,waffe:wie||hand(M,k)}}
function still(f){try{f()}catch(e){if(root.console)console.warn('TH2',e)}}
function frisch(f){return !!f&&!!f.skull&&!(f.total>0&&f.days<f.total)}      // alter, schon heilender Schädelbruch zählt nicht
function an(M){if(!M||M.at3Chronik||!B||aus())return;M.at3Chronik=true;
 function huelle(n,f){var alt=M[n];M[n]=function(){var r=alt&&alt.apply(this,arguments),a=arguments;still(function(){f.apply(null,a)});return r}}
 huelle('recordWound',function(g,id,art,name){var p=id==='head'&&g.body&&g.body.head;if(p&&!p.missing&&frisch(p.fracture))merke(M,'schaedel',g,name)});
 huelle('noteInjury',function(g,id,text,name){var p=name&&g.body&&g.body[id];if(p&&p.missing&&id!=='head'&&id!=='neck')merke(M,'glied',g,name)});
 huelle('worldHarm',function(v,k,art){var b=M.s.battle;if(art!=='down'||!b||!v||!k||k===v)return;var h=heft(M,b),e=h.unten[v.id]={};e[k.id]={sek:b.time,waffe:h.sorte[v.lastDamageWeaponId]||hand(M,k)}});
 huelle('worldDeath',function(v){var b=M.s.battle;if(b&&v)heft(M,b).zeit[v.id]=b.time})}
// MV13a (koepfe.js): kopf:1 an jeder Einheit, deren Kopf wirklich ab ist, auch wenn er erst nach dem Tod fiel. Gilt auch bei ?th2=0
function koepfe(b,einheiten){if(!b||!b.actors)return;var A={};b.actors.forEach(function(a){A[String(a.unitKey)]=a});einheiten.forEach(function(u){if(!u.tot||u.art&&u.art!=='human')return;var v=A[String(u.key)],k=v&&v.g&&v.g.body&&v.g.body.head;
 if(/Enthauptung|behead|decapit/i.test(String(u.ursache||''))||k&&k.missing)u.kopf=1})}
// Todesart aus dem Text von 1.0 (die Ursachen bleiben auch im englischen Kampffenster deutsch, der Vorsicht halber beides) und dem Zustand des Körpers
function todesart(v,c){var g=v.g||{},k=g.body&&g.body.head;c=String(c||g.cause||'');
 if(/Durchtrennung|in half|bisect/i.test(c)||g.bisected)return 'geteilt';if(/Enthauptung|behead|decapit/i.test(c)||k&&k.missing)return 'kopf';
 if(/Halsschnitt|Kehl|throat|Neck bitten/i.test(c))return 'kehle';if(/Blutung|verblutet|Wunden verendet|\bbled\b|bleeding|blood loss/i.test(c))return 'verblutet';
 if(/Sch(ä|ä)del|Kopftreffer|skull|Head (crushed|stamped)/i.test(c))return 'schaedel';return 'kill'}
function eintragen(M,b,einheiten){koepfe(b,einheiten);var T=root.AT3TOETER||(typeof module!=='undefined'&&module.exports?require('./kampftoeter.js'):null);if(!M||!M.at3Chronik||!b||!T)return einheiten;
 var h=heft(M,b),U={},A={},nach={},to={};einheiten.forEach(function(u){U[String(u.key)]=u;u.taten=[]});b.actors.forEach(function(a){A[a.id]=a;nach[String(a.unitKey)]=a});
 T.eintragen(M,b,einheiten.map(function(u){return to[String(u.key)]={key:u.key,tot:u.tot}}));      // dieselbe Regel wie WS4, auf Kopien: die Waffen zählen dadurch nicht anders
 function rein(k,u,art,e,tot){var t={art:art,opfer:String(u.name||'?').slice(0,MAX_N),waffe:String(e.waffe||'').slice(0,24),sek:Math.max(0,Math.round((e.sek||0)-(b.startTime||0))),tot:tot};if(u.art&&u.art!=='human')t.wer=String(u.art).slice(0,12);k.taten.push(t)}
 einheiten.forEach(function(u){var v=nach[String(u.key)];if(!v)return;
  if(u.tot){var t=to[String(u.key)],k=t.toeterKey?U[t.toeterKey]:null;if(!k||k===u){u.ohne='niemand';return}if(k.team===u.team){u.ohne='eigene';return}
   var w=t.toeterWaffe,sorte=w?h.sorte[w]:'';if(w&&!sorte)sorte=hand(M,nach[t.toeterKey]);
   var art=todesart(v,u.ursache);if((art==='kopf'||art==='geteilt')&&!klinge(M,sorte))sorte='gladius';      // Urteil: 1.0 reicht dem Vollstrecker ohne Klinge das Gladius (ceremonialBlade)
   rein(k,u,art,{waffe:sorte,sek:h.zeit[v.id]!=null?h.zeit[v.id]:v.deathAt!=null?v.deathAt:b.time},1);return}
  var L={};[['umgehauen',u.unten?h.unten[v.id]:null],['schaedel',h.schaedel[v.id]],['glied',h.glied[v.id]]].forEach(function(x){for(var id in x[1]||{})L[id]=[x[0],x[1][id]]});      // die stärkere Tat überschreibt
  if(v.dog&&v.submit&&!Object.keys(L).length){var d=A[v.lastAttacker]||A[v.lastAttackerId];if(d)L[d.id]=['umgehauen',{waffe:hand(M,d),sek:b.time}]}
  for(var id in L){var a=A[id],ku=a&&U[String(a.unitKey)];if(ku&&ku.team!==u.team)rein(ku,u,L[id][0],L[id][1],0)}});
 einheiten.forEach(function(u){u.taten.sort(function(x,y){return x.sek-y.sek});if(u.taten.length>MAX_ERG)u.taten.length=MAX_ERG});return einheiten}

// ── 2) Weltkern ──
function ganz(v,m){v=Math.floor(+v);return v>0?Math.min(m,v):0}
function txt(s,n){return typeof s==='string'?s.slice(0,n):''}
function gut(t){return !!t&&typeof t==='object'&&ARTEN.indexOf(t.art)>=0&&typeof t.opfer==='string'&&!!t.opfer}
function gewicht(e){return WERT[e[0]]*(e[8]||e[0]!=='schaedel'?1:.4)+e[6]*6+(e[7]?3:0)}      // überlebter Schädelbruch zählt weniger als ein Glied
// alt = Gladiator vor dem Kampf (nur von dort kommt die bisherige Chronik, nie aus dem Kampf), o = {tag, kampf, skulls, sieg, id}. Beim ersten Mal zählen die 1.0-Zahlen von vorher mit.
function buchen(g,alt,taten,o){if(!g)return null;alt=alt||{};var C=alt.ch&&Array.isArray(alt.ch.z)?JSON.parse(JSON.stringify(alt.ch)):null;
 if(!Array.isArray(taten)){if(C)g.ch=C;else delete g.ch;return g.ch||null}      // ?th2=0 oder altes Ergebnis: nichts Neues, nichts verloren
 if(!C)C={z:[ganz(alt.fights,1e6),ganz(alt.wins,1e6),ganz(alt.kills,1e6)],t:[]};if(!Array.isArray(C.t))C.t=[];
 var tag=ganz(o.tag,1e9),kampf=txt(o.kampf,MAX_N),sk=ganz(o.skulls,9),sieg=o.sieg?1:0;C.z[0]++;C.z[1]+=sieg;if(sieg&&sk&&(!C.b||sk>C.b[0]))C.b=[sk,tag,kampf];
 taten.slice(0,MAX_ERG).forEach(function(t){if(!gut(t))return;if(t.tot)C.z[2]++;
  C.t.push([t.art,txt(t.opfer,MAX_N),txt(t.waffe,24),ganz(t.sek,1e5),tag,kampf,sk,sieg,t.tot?1:0,TIERE.indexOf(t.wer)>=0?t.wer:'',txt(o.id,40)])});
 while(C.t.length>MAX){var i=0;for(var j=1;j<C.t.length;j++)if(gewicht(C.t[j])<=gewicht(C.t[i]))i=j;C.t.splice(i,1)}
 return g.ch=C}
// Für Totenbuch, Geister und Bericht: {kaempfe, siege, kills, best:null|{skulls, tag, kampf}, taten:[{art, opfer, waffe, sek, tag, kampf, skulls, sieg, tot, wer, id}]}; ohne Chronik null
function lies(g){var C=g&&g.ch;if(!C||!Array.isArray(C.z))return null;return{kaempfe:C.z[0]|0,siege:C.z[1]|0,kills:C.z[2]|0,best:C.b?{skulls:C.b[0],tag:C.b[1],kampf:C.b[2]}:null,
 taten:(C.t||[]).map(function(e){return{art:e[0],opfer:e[1],waffe:e[2],sek:e[3],tag:e[4],kampf:e[5],skulls:e[6],sieg:e[7],tot:e[8],wer:e[9]||'human',id:e[10]}})}}
var P={MAX:MAX,ARTEN:ARTEN,an:an,eintragen:eintragen,todesart:todesart,buchen:buchen,lies:lies};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3CHRONIK=P;
})(typeof self!=='undefined'?self:this);
