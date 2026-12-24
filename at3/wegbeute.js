// WAS DIE DATEI TUT: Gegner, Beute und Zeugen der Wegelagerer (AT3 Schritt WL2, WEGELAGERER_FAHRPLAN.md). Macht aus einer echten Reise (reisen.js, Platz und Kennung) die Gruppe, die
// man auf der Weltkarte sieht: der Reisende selbst, je Wagen ein Fuhrmann und ein Ochse, Soldaten in der Rüstung ihrer Truppe, der Begleitschutz dabei. Niemand wird erfunden.
//  gruppe(z, platz, kenn)  Weltkern. Köpfe und Wagen wie weltkarte.js sie malt (Merkmal aus verkehr.js), Namen, Heimat und Ladungsschlüssel aus der Auskunft (verkehr.js info), Personen
//    aus stadtleute.js samt Nachfolgern, Toten und Entführten (dealwithit.js). null = kein Ziel, grund() sagt warum: loading, gone, own (eigene Leute, Karren, Fracht), child (nur Kinder).
//    Begleitschutz und seine Karawane sind eine Gruppe, gleich welche der beiden Reisen gemeldet wird; mit = alle weiteren Reisen darin (enden mit, wenn die Gruppe überfallen wird).
//    Höchstens 12 kämpfen; mehr = alle übrigen (über 12 oder unter 18 Jahren), sie rennen weg und sind sicher Zeugen.
//  kaempfer(gr)  Gegnerteam für kampfanschluss.js, reine Rechnung nur aus der Gruppe: gleiche Gruppe = gleiche Gegner (der seed der Schnittstelle ändert nichts). Schlüssel r:<Ort>.<Nummer>
//    Nimmt auch den Alarmtrupp aus wegalarm.js soldaten(); fuelle(z, gr) ergänzt im Weltkern vorher Alter, Statur und Stand seiner Leute.
//  Gastschulen (AP7): der Reisende führt genau die drei Gladiatoren, die am Kampftag antreten (arenaprogramm.js, schulen.js), Rolle gladiator. Stirbt einer, steht er in zeugen().schule als
//    [Stadt, Nummer] wie in fremdarena.js tot, nicht in tote.
//  beute(gr, ladung, erg)  ladung = Antwort „raub“ oder „ladung“ des Marktkerns ({waren:[{id, name, m, wert}]}) oder null; erg = Ergebnis des Kampfs. Nur bei einem Sieg der Bande.
//  zeugen(gr, erg)  sofort = laufen gleich los (geflohen, nicht im Kampf, oder die Bande hat nicht gewonnen), spaeter = liegen oder ergaben sich, tote = [[Ort, Nummer]].
// Kosten: eine Auskunft, ein Ort (16 gemerkt) und höchstens 12 Personen je Gruppe, Begleitschutz nur unter den Reisen derselben Route; nichts wächst mit der Welt (Regel 14).
// Kerne: gruppe im Weltkern, der Rest überall. laden() holt Daten und fehlende Dateien; ohne Aufruf stößt die erste gruppe es an. Ändert nie den Zustand der Welt.
// Wiederverwendet: verkehr.js, stadtleute.js, soldaten.js leute, angriff.js kaempfer (Werte), stadtfigur.js, beute.js (Ausrüstung der Besiegten), Ausrüstung der Figurenblätter (N13d2b).
// Zahlen in daten/wegbeute.json (Vorschläge, Regel 11). Notausschalter ?wl=0 und ?wl2=0: keine Gruppe, keine Beute.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';
var AUS=/[?&]wl2?=0\b/.test(Q),AUSGU=/[?&]gu=0(?![0-9])/.test(Q),AUS5=/[?&]ng5?=0(?![0-9])/.test(Q);      // AUSGU: GU4, keine neuen Gürtel · AUS5: NG5, keine neuen Arsenal-Stücke
function mod(n,f){return root[n]||(NODE?require('./'+f):null)}
function VK(){return mod('AT3VERKEHR','verkehr.js')}
function RS(){return mod('AT3REISEN','reisen.js')}
function RG(){return mod('AT3REISEGRUND','reisegruende.js')}
function SO(){return mod('AT3SOLDATEN','soldaten.js')}
function LEU(){return mod('AT3LEUTE','stadtleute.js')}
function HER(){return mod('AT3HERRSCHER','herrscher.js')}
function DWI(){return mod('AT3DWI','dealwithit.js')}
function MR(){return mod('AT3MARKTREISE','marktreise.js')}
function SU(){return mod('AT3SCHULE','schulen.js')}
function PR(){return mod('AT3ARENAPROG','arenaprogramm.js')}
function FA(){return mod('AT3FREMDARENA','fremdarena.js')}
function AG(){return mod('AT3ANGRIFF','angriff.js')}
function BEU(){return mod('AT3BEUTE','beute.js')}
function ARS(){return mod('AT3ARSENAL','arsenal.js')}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
var LOS=8192,VERSUCHE=40,SO_LOS=128;      // Lose der Reisen haben 13 Bit, die der Einheiten 7: darüber beginnt niemandes eigenes Los

// ── Daten ──
var D=null,HJ=null,LD=null,LADEN=null;
// Gastschulen: Texte der Kämpfernamen, dieselben Dateien wie verkehr.js gastLaden. Geht es nicht, reist der Anführer allein im Kampf und seine drei Leute laufen weg
var STEILE=['AT3ORTE:orte','AT3ORTSNAMEN:ortsnamen','AT3HERRSCHAFT:herrschaften','AT3HERRSCHER:herrscher','AT3LEUTE:stadtleute','AT3STADTFIGUR:stadtfigur','AT3ARENAPARK:arenapark','AT3FREMDARENA:fremdarena','AT3FREMDARENAUI:fremdarena-ui','AT3SCHULE:schulen','AT3ARENAPROG:arenaprogramm'],SDA=false;
function schulen(json){return Promise.resolve().then(function(){if(!NODE)STEILE.forEach(function(t){t=t.split(':');if(!root[t[0]])root.importScripts(t[1]+'.js'+Q)});return SU().laden(json)}).then(function(){SDA=true},function(e){if(root.console)console.warn('Guest schools:',e)})}
function laden(){if(LADEN)return LADEN;var kern=typeof root.importScripts==='function';
 if(NODE){D=require('./daten/wegbeute.json');HJ=require('./daten/handlungen.json');return LADEN=Promise.all([LEU().bereit(),schulen(function(f){return Promise.resolve(require('./'+f))})]).then(function(r){LD=r[0]})}
 var F=[['AT3STADTFIGUR','stadtfigur.js']].concat(AUS5?[]:[['AT3ARSENAL','arsenal.js']],[['AT3ANGRIFF','angriff.js'],['AT3BEUTE','beute.js']]);if(kern)F.push(['AT3VERKEHR','verkehr.js'],['AT3HERRSCHAFT','herrschaften.js'],['AT3ORTSNAMEN','ortsnamen.js'],['AT3DWI','dealwithit.js'],['AT3LEUTE','stadtleute.js']);      // verkehr.js fehlt, solange die Karte nie nach Reisenden gefragt hat
 F=F.filter(function(f){return !root[f[0]]}).map(function(f){return f[1]+Q});
 var json=function(f){return root.fetch('daten/'+f+'.json'+Q).then(function(r){if(!r.ok)throw new Error(f+' '+r.status);return r.json()})};
 LADEN=Promise.resolve().then(function(){if(!F.length)return;if(kern){root.importScripts.apply(root,F);return}
   return F.reduce(function(p,f){return p.then(function(){return new Promise(function(ja,nein){var s=root.document.createElement('script');s.src=f;s.onload=ja;s.onerror=function(){nein(new Error(f))};root.document.head.appendChild(s)})})},Promise.resolve())})
  .then(function(){return kern||AUS5||!root.AT3ARSENAL?null:root.AT3ARSENAL.laden()}).then(function(){return Promise.all([json('wegbeute'),json('handlungen'),kern?LEU().bereit():null,kern?schulen(function(f){return root.fetch(f+Q).then(function(r){if(!r.ok)throw new Error(f+' '+r.status);return r.json()})}):null])}).then(function(r){HJ=r[1];LD=r[2];D=r[0]});
 LADEN.then(null,function(){LADEN=null});return LADEN}

// ── Personen ──
// Wer heute auf Platz nr des Orts O sitzt, wie stadtleute.js ihn zeigt (Nachfolger mit Rolle und Stand des Platzes, Neueingestellte aus ihrer eigenen Nummer); null = tot oder entführt
function inhaber(z,O,nr){var L=LEU(),W=z.dwi&&DWI(),b=L.person(O,nr,null),p=b,r=W&&W.inhaber?W.inhaber(z,O.k,nr):null,od=W&&z.dwi.o&&z.dwi.o[String(O.k)];if(!b)return null;
 if(r&&r[0]!==nr){p=r[0]<O.n?L.person(O,r[0],null):neuer(z,O,r[0]);if(!p)return null;p.rolle=b.rolle;p.geb=b.geb;p.t=b.t;p.stand=b.stand}
 if(od&&(od.tot&&od.tot[p.nr]!=null||od.weg&&od.weg[p.nr]))return null;if(z.mr&&MR())p=MR().an(z,p);return p}
// Neueingestellte (Nummer ab dealwithit.js ERS0): dieselbe Rechnung wie stadtleute.js, über einen Ort, der an dieser Nummer genau ihren ursprünglichen Platz hat
function neuer(z,O,nr){var s=DWI().ersatzPlatz(z,O.k,nr);if(s==null||s>=O.n||!(s>0))return null;var X=Object.create(O),b=LEU().person(O,s,null),fG={},fR={};X.n=nr+1;fG[nr]=b.geb;fR[nr]=b.rolle==='kopf'?1:2;X.fG=fG;X.fR=fR;
 if(b.rolle==='arbeiter'){X.nf=0;X.ab=[0];X.geb=[O.geb[b.geb]]}else X.nf=nr+1;var p=LEU().person(X,nr,null);p.geb=b.geb;return p}
function mensch(O,p,rolle,schon){var id=O.k+'.'+p.nr;if(schon[id])return null;schon[id]=1;var g=p.geb>=0?O.geb[p.geb]:null;
 return{nr:p.nr,ort:O.k,name:HER().name(p),rolle:rolle,ortName:O.name,p:{k:O.k,nr:p.nr,rolle:p.rolle,alter:p.alter,stand:p.stand,kultur:p.kultur,vor:p.vor,fam:p.fam,zug:p.zug,laster:p.laster,talent:p.talent,gold:p.gold|0,zweig:g?g.zweig.split('/')[0]:'',haus:g?g.id:'',biom:O.biom||''}}}
// Nächste Person des Orts aus einer Folge von Nummern: lebt, erwachsen, noch nicht dabei
function suche(z,O,rolle,schon,folge){for(var j=0;j<VERSUCHE;j++){var nr=folge(j),p=nr>0?inhaber(z,O,nr):null;if(p&&p.alter>=D.alter){var m=mensch(O,p,rolle,schon);if(m)return m}}return null}

// ── Gruppe ──
// Reisen derselben Route mit derselben Abfahrt aus demselben Ort: Begleitschutz (soldaten.js begleit) entsteht gleich nach seiner Reise, darum gehört er zur nächstkleineren Kennung
function begleitschutz(z,i){var g=z.rei,V=VK(),S=RS(),v=g.vk||V.bauen(z),T=[],E=[],r=g.ro[i];
 function heim(q){return g.wer[q]&0x7fff}
 for(var q=v.kopf[r];q>=0;q=v.nx[q]){if(g.ab[q]!==g.ab[i]||heim(q)!==heim(i)||S._stand(g,q)!==S._stand(g,i))continue;var inf=g.info[q];
  if(inf&64){var d=SO().dekod(g.wer[q]);if(d.art===2&&!d.rueck)E.push(q)}else if(inf&32){var e=RG().dekod(g.wer[q]);if(!e.rueck&&(e.grund===0||e.grund===2))T.push(q)}}
 function zu(e){var b=-1;T.forEach(function(t){if(g.kenn[t]<g.kenn[e]&&(b<0||g.kenn[t]>g.kenn[b]))b=t});return b}
 var t=(g.info[i]&64)?zu(i):i;if(t<0)return{t:-1,E:[]};return{t:t,E:E.filter(function(e){return zu(e)===t})}}
function eigen(a){return !!(a.fuhre||a.einkauf||a.gladiatoren||a.fracht||a.probe||a.gi===1&&a.grund==='cart'||a.heim==null)}
function soldaten(z,O,a,schon,frei){var R=[],S=SO(),ai=S.ARTEN.indexOf(a.art),los=S.dekod(z.rei.wer[a.platz]).los,L=S.leute(O,ai,los,a.n),soll=Math.min(frei,a.n);
 for(var q=0;q<L.length&&R.length<soll;q++){var p=inhaber(z,O,L[q]);if(p&&p.alter>=D.alter){var m=mensch(O,p,ai===3?'rekrut':q?'soldat':'fuehrer',schon);if(m)R.push(m)}}
 // zu wenige Leute im Militär des Orts (Tote, Junge, kleiner Ort): andere Erwachsene stehen in der Reihe
 while(R.length<soll){var x=suche(z,O,ai===3?'rekrut':'soldat',schon,function(j){var N=S.leute(O,ai,los+SO_LOS*(j+1),2);return j%2?N[1]:j<20&&N.length>1?N[1]:RG().person(O,3,los+LOS*(R.length*VERSUCHE+j+1))});if(!x)break;R.push(x)}
 R.forEach(function(m){m.truppe=ai===3?'recruit':a.truppe;m.ruest=a.ruest|0});return R}
// Die Kämpfer einer Gastschule: wer am Kampftag antritt, sonst die nächsten im Kader; Tote aus fremdarena.js fehlen
function gastschule(z,a){if(!SDA||SU().AUS||PR().AUS)return[];var w={seed:z.wg.seed>>>0,A:z.wg.ans},S=SU(),F=FA(),k=a.schule.k,s=a.schule.s,T=z.gla&&z.gla.fa&&z.gla.fa.tot||{},tot=function(o,q){return F.totVon(T[String(o)],q)},N=[];
 function dazu(nr){if(N.length<a.zahl&&N.indexOf(nr)<0)N.push(nr)}
 PR().tag(w,a.arena.k,a.arena.tag,tot).paare.forEach(function(p){[p.a,p.b].forEach(function(f){if(f.k===k&&f.s===s)dazu(f.nr)})});S.kader(w,k,s,tot(k,s)).forEach(dazu);
 return N.map(function(nr){var K=S.kaempfer(w,k,s,nr);if(!K)return null;return{nr:s*S.BLOCK+nr,ort:k,name:K.name,rolle:'gladiator',ortName:K.herkunft.name,p:{k:k,alter:K.g.age,stand:3,gold:0},fertig:{id:K.id,name:K.name,art:K.art,waffe:K.waffe,herkunft:K.herkunft,geburtsort:K.geburtsort,g:K.g}}}).filter(Boolean)}
// Personen eines Trupps ohne Personendaten (wegalarm.js) ergänzen; wer jünger ist als erlaubt, kämpft nicht, sondern läuft weg
function fuelle(z,gr){if(!gr||!D||!LD)return gr;var J=0;gr.leute=gr.leute.filter(function(m){if(m.p)return true;var O=LEU().ortVon(z.wg.seed>>>0,z.wg.gen,z.wg.ans,m.ort,LD),p=O&&LEU().person(O,m.nr,null);if(!p)return true;if(p.alter<D.alter){J++;return false}
  var q=mensch(O,p,m.rolle,{});m.p=q.p;m.ortName=q.ortName;return true});gr.mehr+=J;if(!gr.heimName&&gr.leute[0])gr.heimName=gr.leute[0].ortName||'';if(gr.tag==null)gr.tag=Math.floor(z.tick/12000);return gr}
var WARUM='';
function gruppe(z,platz,kenn){WARUM='';if(AUS){WARUM='off';return null}if(!D||!LD){laden().then(null,function(){});WARUM='loading';return null}
 var g=z&&z.rei,a=g&&z.wg&&z.wg.ans&&platz>=0?VK().info(z,platz,kenn):null;if(!a){WARUM='gone';return null}if(eigen(a)){WARUM='own';return null}
 var P={t:platz,E:[]};if(a.soldaten?a.art==='escort'&&!a.rueck:!a.rueck&&(a.gi===0||a.gi===2))P=begleitschutz(z,platz);
 if(a.soldaten&&P.t>=0){a=VK().info(z,P.t,g.kenn[P.t]);platz=P.t}else if(a.soldaten)P.E=[];
 var O=LEU().ortVon(z.wg.seed>>>0,z.wg.gen,z.wg.ans,a.heim,LD);if(!O){WARUM='gone';return null}
 var schon={},vorn=[],hinten=[],n=0,W=0,klasse,truppe='',boerse=0,mit=[],i,m,max=D.max;
 if(a.soldaten){klasse='soldaten';truppe=a.truppe;n=a.n;vorn=soldaten(z,O,a,schon,max)}
 else{klasse=['wanderer','karren','reiter','karawane'][a.p];W=a.p===3?((VK().merkmal(g,platz,z)>>8)&7)||2:a.p===1?1:0;
  // der Reisende: Person seines Grunds und Loses wie in der Auskunft; ist sie tot oder entführt, fährt ein anderer aus demselben Zweig
  var nr=RG().person(O,a.gi,a.los),p=inhaber(z,O,nr),rolle={wanderer:'wanderer',reiter:'reiter',karren:'fuhrmann',karawane:'haendler'}[klasse],F=function(j){return j<VERSUCHE/2?RG().person(O,a.gi,a.los+LOS*(++F.q)):RG().person(O,3,a.los+LOS*(++F.q))};F.q=0;
  if(p&&p.alter<D.alter)schon[O.k+'.'+p.nr]=1;else{m=p?mensch(O,p,rolle,schon):suche(z,O,rolle,schon,F);if(m){vorn.push(m);var B=D.boerse[klasse];if(B)boerse=Math.min(B[1],Math.floor(m.p.gold/B[0]))}}
  var gef=klasse==='karawane'?W:D.begleiter[klasse]|0,wa=klasse==='karawane'?Math.min(W,D.wachen.grund+(W>=D.wachen.ab?Math.floor((W-2)/D.wachen.je):0)):gef;n=1+gef;
  if(a.games){n+=a.zahl;hinten=gastschule(z,a)}
  for(i=0;i<gef;i++){m=suche(z,O,i<wa?'wache':'fuhrmann',schon,F);if(m)hinten.push(m)}
  P.E.forEach(function(e){var s=VK().info(z,e,g.kenn[e]);if(!s||!s.soldaten)return;mit.push({platz:e,kenn:g.kenn[e],n:s.n});n+=s.n;vorn=vorn.concat(soldaten(z,O,s,schon,Math.max(0,max-vorn.length)).map(function(m){if(m.rolle==='fuehrer')m.rolle='soldat';return m}))})}
 var leute=vorn.concat(hinten).slice(0,max);if(!leute.length){WARUM='child';return null}
 var R=D.biome[O.biom]||D.biome.grassland,ochsen=[];for(i=0;i<W;i++){var s=R[mix(g.kenn[platz]^Math.imul(i+1,0x9e3779b1))%R.length];ochsen.push({art:'stier',sorte:s,name:D.rassen[s],schnitt:1})}
 var gr={platz:platz,kenn:g.kenn[platz],schl:a.schl||null,klasse:klasse,art:a.soldaten?a.art:a.grund,truppe:truppe,heim:a.heim,heimName:O.name,nach:a.nach,nachName:a.nachName,tag:Math.floor(z.tick/12000),
  n:n,leute:leute,mehr:Math.max(0,n-leute.length),mit:mit,wagen:W,ochsen:ochsen,boerse:boerse,skulls:1,kunde:a.gi===7&&!a.rueck};
 gr.skulls=schaedel(gr);return gr}
function grund(z,platz,kenn){return gruppe(z,platz,kenn)?'':WARUM}

// ── Gegner ──
function stueck(id,kind,def,q,stoff){var o={id:id,kind:kind,def:def,q:q,durability:100+q*10,maxDurability:100+q*10,up:{sharp:0,durable:0,balance:0,penetration:0}};if(kind==='armor')o.material=stoff;return o}
function kleiden(k,R,q,stoff){var id=k.g.id,e=k.g.enemyGear={weapon:R.waffe?stueck(id+':w','weapon',R.waffe,q):null,secondary:null,shield:R.schild?stueck(id+':s','shield',R.schild,q):null,armor:{}};
 (R.ruestung||[]).forEach(function(t){e.armor[t]=stueck(id+':'+t,'armor',t,q,stoff)});if(R.guertel&&!AUSGU)e.armor.belt=guertel(k.g,stueck(id+':belt','armor','belt',q,stoff));if(R.tuch)k.g.tuch=R.tuch;k.waffe=R.waffe||''}
// Fremde tragen echte Gürtel: derselbe Wurf, mit dem beute.js bei der Beute entscheidet, schon beim Anziehen. Nur das Feld modell, also nur das Bild (wie NG5); die Werte bekommt das Stück erst als Beute. Aus mit ?gu9=0, ?ng5=0
function guertel(g,s){var A=AUS5?null:ARS(),nr=A?A.wuerfle({id:s.id+'|'+g.name,kind:s.kind,def:s.def,q:s.q,material:s.material},0,'beute'):'';if(nr)s.modell=nr;return s}
function schluessel(m){return m.rolle==='gladiator'?'f:'+m.nr:'r:'+m.ort+'.'+m.nr}
function kaempfer(gr){if(!D||!HJ||!gr)return[];return gr.leute.map(function(m){if(m.fertig)return{kaempfer:Object.assign({rolle:m.rolle},JSON.parse(JSON.stringify(m.fertig))),reihe:'front'};
  var tr=m.truppe||(gr.klasse==='soldaten'?gr.truppe:''),ru=(m.ruest!=null?m.ruest:gr.ruest)|0,s=!!tr,wache=m.rolle==='wache',p=Object.assign({k:m.ort,nr:m.nr,alter:30,stand:2},m.p,{id:m.ort+'.'+m.nr,name:m.name});if(s)p.zweig=tr==='recruit'?'economy':'military';if(wache)p.wache=true;
  var k=AG().kaempfer(HJ,{},p,{id:m.ort,name:m.ortName||gr.heimName||'?'}),T=(D.gruende[gr.art]||{});k.person=p.id;k.rolle=m.rolle;
  if(s)kleiden(k,D.truppen[tr]||D.truppen.levy,ru,D.stoff[ru]);else if(wache)k.g.tuch=T.tuch||k.g.tuch;else kleiden(k,T,Math.max(0,Math.min(6,(p.stand|0)-2)));
  return{kaempfer:k,reihe:'front'}})}
// Kampfkraft: Werte gegen einen durchschnittlichen Mann (40), dazu Waffe, Schild und Rüstung (GU4: ohne Gürtel, die Totenköpfe bleiben wie vorher)
function kraft(gr){return kaempfer(gr).reduce(function(s,e){var g=e.kaempfer.g,w=0,n=0,x=g.enemyGear;for(var k in g.stats){w+=g.stats[k];n++}return s+w/n/40*(1+(x.weapon?.25:0)+(x.shield?.2:0)+.08*Object.keys(x.armor).filter(function(a){return a!=='belt'}).length)},0)}
function schaedel(gr){var k=kraft(gr),s=1;D.skulls.forEach(function(v){if(k>=v)s++});return s}

// ── Beute und Zeugen ──
function einheit(gr,erg){var M={};if(erg&&Array.isArray(erg.einheiten))erg.einheiten.forEach(function(u){if(u.team===1)M[u.key]=u});return function(m){return M[schluessel(m)]||null}}
function beute(gr,ladung,erg){var R={waren:[],gold:0,stuecke:[],ochsen:[],karren:0};if(AUS||!D||!gr||!erg||erg.sieger!==0)return R;var von=einheit(gr,erg);
 if(gr.klasse!=='soldaten'&&ladung&&Array.isArray(ladung.waren))ladung.waren.forEach(function(w){if(!(w.m>0))return;var m=Math.max(1,Math.round(w.m));R.waren.push([w.id,w.name,m,Math.max(0,Math.round((w.wert||0)*m/w.m))])});
 var u=gr.boerse?von(gr.leute[0]):null;if(u&&!u.geflohen)R.gold=gr.boerse;
 R.ochsen=gr.ochsen.map(function(o){return Object.assign({},o)});R.karren=gr.wagen;
 R.stuecke=BEU().aus({einheiten:erg.einheiten.filter(function(x){return !x.geflohen}),zeitAus:erg.zeitAus},{sieger:0,seed:erg.seed>>>0,q:erg.auftrag||'wl:'+gr.platz+'.'+gr.kenn,ort:gr.heimName||'',tag:gr.tag|0,gegner:kaempfer(gr).map(function(e){return e.kaempfer})});return R}
function zeugen(gr,erg){var R={sofort:gr.mehr,spaeter:0,tote:[]},von=einheit(gr,erg),sieg=!!erg&&erg.sieger===0;
 gr.leute.forEach(function(m){var u=von(m);if(u&&u.tot){if(m.rolle==='gladiator')(R.schule||(R.schule=[])).push([m.ort,m.nr]);else R.tote.push([m.ort,m.nr])}else if(!u||!sieg||u.geflohen||erg.zeitAus&&!u.unten)R.sofort++;else R.spaeter++});return R}

var A={laden:laden,daten:function(){return D},gruppe:gruppe,grund:grund,fuelle:fuelle,kaempfer:kaempfer,kraft:kraft,beute:beute,zeugen:zeugen,AUS:AUS};
if(NODE)module.exports=A;else root.AT3WEGBEUTE=A;
})(typeof self!=='undefined'?self:this);
