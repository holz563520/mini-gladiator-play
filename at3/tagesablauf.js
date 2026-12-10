// WAS DIE DATEI TUT: Tagesablauf der Stadtbewohner als reine Rechnung (AT3 Schritt LW4, LEBEN_FAHRPLAN.md Teil B). Je Person ein Tagesplan nach Stand und Zweig
// (schlafen daheim, Weg zur Arbeit, Arbeit, Pause, Markt, Brunnen, Schenke, Tempel, Heimweg; Bettler, Wachen auf Streife, Nachtwächter, Händler am Stand, Bauern draußen),
// gestreut je Person und Tag aus dem Seed. Die Lage folgt nur aus Seed, Ortsnummer, Personennummer und Uhrzeit, nichts wird gespeichert. Daten: daten/tagesablauf.json.
// Grundlage: Person und Arbeitsgebäude aus stadtleute.js (p.geb, p.rolle, p.stand), Wohnhaus aus wohnort.js (heim), Reisende aus reisegruende.js (p.reise: wer weg ist,
// fehlt; wer bald aufbricht, packt), Gäste von außen (reisegruende.gaeste) stehen nach eigenem Plan in Herberge, Markt, Tempel oder Arena.
// Ziele ohne Wege: Orte sind Gebäude des Orts (Nummer in der Gebäudeliste wie stadtleute geb), Tor, Platz oder Schlafplatz auf der Straße. Wege kosten eine feste Zeit
// aus dem Seed (8–28 Minuten); die echten Gassen kommen mit LW5 (stadtwege.js), die Figuren mit LW6. Zeit: ein Spieltag = 12.000 Ticks = 1440 Minuten.
// Kerne: Weltkern (stadtleute.js anfrage, Fragen 'tag' und 'tagplan'), im Master-Editor auf dem Hauptkern. Kosten: ein Tagesplan wenige Mikrosekunden (höchstens
// ~10 Blöcke), je Ort einmal ein Verzeichnis der Zielgebäude (O._ta). Nichts hängt von der Welt- oder Stadtgröße ab (Regel 14). Notausschalter ?lw4=0.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]lw4=0/.test(root.location.search||''));
var TAG=12000, MIN=1440;
function mix(a){a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return(a^a>>>16)>>>0}
// Zufall je Person (s = Personensaat), Tag und Zweck q: gleiche Zahlen auf jedem Gerät
function zz(s,tag,q){return mix(s^mix(Math.imul(tag+7,0x85ebca77)^Math.imul(q+1,0xc2b2ae3d)))}
function minVon(t){var m=/^(\d\d):(\d\d)$/.exec(t);return m?(+m[1])*60+(+m[2]):t|0}

// Daten vorbereiten (einmal): Zeiten in Minuten, Gewichte summiert
function vorbereiten(J){var D={J:J,streuung:J.streuung||{person:0,tag:0},weg:J.weg||{min:10,max:10},streife:J.streife,orte:J.orte,zuordnung:J.zuordnung,gaeste:J.gaeste,tun:J.tun,plaene:{}};
 Object.keys(J.plaene).forEach(function(id){var P=J.plaene[id];D.plaene[id]={id:id,de:P.de,gast:!!P.gast,bloecke:P.bloecke.map(function(b){
  return{ab:minVon(b.ab),ort:b.ort||null,wahl:b.wahl||null,tun:b.tun,chance:b.chance==null?1:+b.chance}})}});
 return D}
function waehle(L,h){var s=0,i;for(i=0;i<L.length;i++)s+=L[i][1];var x=h%Math.max(1,s);for(i=0;i<L.length;i++){x-=L[i][1];if(x<0)return L[i][0]}return L[L.length-1][0]}
// Plan einer Person aus Rolle, Stand, Gebäude (id, Zweig, Tätigkeit t); bei mehreren Plänen fest je Person (Tagwache oder Nachtwächter)
function planVon(D,p,g,s){var R=D.zuordnung,i,r;for(i=0;i<R.length;i++){r=R[i];
  if(r.rolle&&r.rolle.indexOf(p.rolle)<0)continue;if(r.standAb&&(p.stand|0)<r.standAb)continue;
  if(r.id&&(!g||r.id.indexOf(g.id)<0))continue;if(r.t&&(!g||r.t.indexOf(g.t)<0))continue;
  if(r.zweig&&(!g||!r.zweig.some(function(z){return g.zweig===z||g.zweig.indexOf(z+'/')===0})))continue;
  return waehle(r.plan,mix(s^0x7a91))}
 return 'handwerk'}
// Verzeichnis der Zielgebäude je Ortsart (einmal je Ort)
function verz(D,O){if(O._ta&&O._ta.D===D)return O._ta;var V={D:D},by={};O.geb.forEach(function(g,i){(by[g.id]=by[g.id]||[]).push(i)});
 Object.keys(D.orte).forEach(function(a){var L=[];D.orte[a].ids.forEach(function(id){if(by[id])L=L.concat(by[id])});V[a]=L});O._ta=V;return V}
// Ortsart → Ort {art, geb, id}; fehlt das Gebäude, die Ersatzart (sonst), zuletzt der Platz. Welches von mehreren: fest je Person (Stammbrunnen, Stammkneipe)
function ortArt(D,O,a,s){var V=verz(D,O),n=0;while(a&&n++<4){var L=V[a];if(L&&L.length){var gi=L[mix(s^mix(a.length*0x9e37+a.charCodeAt(0)*0x85eb+a.charCodeAt(a.length-1)))%L.length];return{art:a,geb:gi,id:O.geb[gi].id}}
  var o=D.orte[a];if(!o||!o.ids.length)return{art:a,geb:-1};a=o.sonst}
 return{art:'platz',geb:-1}}
function schl(o){return o.art==='streife'?'streife':o.art+':'+o.geb+':'+(o.haus||'')+':'+(o.q==null?'':o.q)+':'+(o.platz==null?'':o.platz)}

// Tagesplan (Rohform): P = Plan, s = Personensaat, tag = Spieltag, H = Ort „heim“, A = Ort „arbeit“ → Liste {ab, bis, art 'da'|'weg', tun, ort, von}
function bauen(D,O,P,s,tag,H,A){var S=D.streuung,sp=S.person|0,st=S.tag|0,shift=sp?(zz(s,0,1)%(2*sp+1))-sp:0,B=[],i,b,t,prev=-1;
 for(i=0;i<P.bloecke.length;i++){b=P.bloecke[i];
  if(b.chance<1&&(zz(s,tag,100+i)%1000)>=b.chance*1000)continue;   // fällt heute aus: der vorige Block läuft weiter
  t=i===0?0:b.ab+shift+(st?(zz(s,tag,200+i)%(2*st+1))-st:0);if(i>0&&t<=prev+10)t=prev+10;if(t>=MIN-5)break;
  var a=b.wahl?waehle(b.wahl,zz(s,tag,300+i)):b.ort,o=a==='heim'?H:a==='arbeit'?A:a==='streife'?{art:'streife',geb:-1}:ortArt(D,O,a,s);
  B.push({ab:t,tun:b.tun,ort:o});prev=t}
 var L=[],w=D.weg;
 for(i=0;i<B.length;i++){b=B[i];var bis=i+1<B.length?B[i+1].ab:MIN,vor=i?B[i-1].ort:B[B.length-1].ort;   // um Mitternacht: vom letzten Ort des Vortags (gleicher Plan)
  if(i&&schl(vor)===schl(b.ort)&&L.length&&L[L.length-1].tun===b.tun){L[L.length-1].bis=bis;continue}   // gleicher Ort, gleiche Tätigkeit: zusammen
  if(i&&schl(vor)!==schl(b.ort)){var d=w.min+zz(s,0,400+(mix(schl(vor).length*31+schl(b.ort).length))%97)%(w.max-w.min+1);d=Math.min(d,Math.floor((bis-b.ab)/2));
   if(d>0){L.push({ab:b.ab,bis:b.ab+d,art:'weg',tun:'unterwegs',von:vor,ort:b.ort});b={ab:b.ab+d,tun:b.tun,ort:b.ort}}}
  L.push({ab:b.ab,bis:bis,art:'da',tun:b.tun,ort:b.ort})}
 return L}
function heimVon(w){if(!w)return{art:'strasse',geb:-1,platz:0};if(w.art==='haus')return{art:'heim',geb:-1,haus:w.id,q:w.q};return{art:'strasse',geb:-1,platz:w.platz|0}}
// Personensaat aus der Ortssaat O.ps und der Nummer
function saat(O,nr){return mix((O.ps>>>0)^mix(Math.imul((nr|0)+1,0x27d4eb2d)^0x7a6e5a11))}
// Tagesplan von Person nr am Spieltag tag. c = {L: stadtleute, WO: wohnort, p: Person (sonst L.person), wohn: Wohnort (sonst WO.heim)}
function tag(D,O,nr,tg,c){if(AUS)return null;c=c||{};var p=c.p||(c.L?c.L.person(O,nr):null);if(!p)return null;var s=saat(O,nr),g=p.geb>=0?O.geb[p.geb]:null;
 var wohn=c.wohn!==undefined?c.wohn:(c.WO&&!c.WO.AUS&&c.L?c.WO.heim(O,c.L,nr):null),H=heimVon(wohn),A=g?{art:'arbeit',geb:p.geb,id:g.id}:H;
 var plan=planVon(D,p,g,s),P=D.plaene[plan]||D.plaene.handwerk;
 return{nr:nr,tag:tg,plan:P.id,planDe:P.de,segs:bauen(D,O,P,s,tg,H,A)}}
// Tagesplan eines Gasts e (aus reisegruende.gaeste: heim, grund, los) am Ort O
function gastTag(D,O,e,tg){if(AUS)return null;var s=mix(saat(O,0x40000+(e.heim|0))^mix(Math.imul((e.los|0)+1,0x2545f491)^(e.gi|0))),plan=D.gaeste[e.grund]||D.gaeste.sonst,P=D.plaene[plan];
 var H=ortArt(D,O,'herberge',s);return{gast:true,heim:e.heim,grund:e.grund,tag:tg,plan:P.id,planDe:P.de,segs:bauen(D,O,P,s,tg,H,H),s:s}}
// Lage zur Minute m im Tagesplan T: Abschnitt, auf dem Weg der Anteil 0…1, auf Streife das aktuelle Ziel
function lageIn(D,O,T,m,s){var L=T.segs,i;for(i=L.length-1;i>0&&L[i].ab>m;i--);var g=L[i],r={nr:T.nr,tag:T.tag,min:Math.round(m*10)/10,plan:T.plan,art:g.art,tun:g.tun,ort:g.ort,ab:g.ab,bis:g.bis,seg:i};
 if(g.art==='weg'){r.von=g.von;r.anteil=Math.max(0,Math.min(1,(m-g.ab)/Math.max(1,g.bis-g.ab)))}
 if(g.ort.art==='streife'){var Z=D.streife.ziele,k=Math.floor(m/D.streife.takt)+(zz(s,0,7)%Z.length);r.ort={art:'streife',geb:-1,ziel:ortArt(D,O,Z[k%Z.length],s)}}
 var x=D.tun[g.tun];if(x){r.de=x.de;r.en=x.en}return r}
// Wo ist Person nr zum Tick tick? c wie bei tag, dazu c.reise (p.reise aus stadtleute/reisegruende): unterwegs oder zu Gast woanders → fehlt; bricht bald auf → packt
function tagesort(D,O,nr,tick,c){if(AUS)return null;c=c||{};tick=Math.max(0,+tick||0);var tg=Math.floor(tick/TAG),m=(tick-tg*TAG)*MIN/TAG,p=c.p||(c.L?c.L.person(O,nr):null);
 var rz=c.reise||(p&&p.reise)||null;
 if(rz&&rz.zu!=='bald'){var x=D.tun.verreist;return{nr:nr,tag:tg,min:Math.round(m*10)/10,art:'fehlt',tun:'verreist',reise:rz,ort:null,de:x.de,en:x.en}}
 var T=tag(D,O,nr,tg,{L:c.L,WO:c.WO,p:p,wohn:c.wohn});if(!T)return null;var r=lageIn(D,O,T,m,saat(O,nr));
 if(rz&&rz.zu==='bald'){var y=D.tun.packen,h=T.segs[0].ort;r={nr:nr,tag:tg,min:r.min,plan:T.plan,art:'da',tun:'packen',ort:h.art==='streife'?heimVon(null):h,reise:rz,de:y.de,en:y.en};
  var hh=null;T.segs.forEach(function(g){if(!hh&&g.tun==='schlafen')hh=g.ort});if(hh)r.ort=hh}
 return r}
// Wo ist Gast e zum Tick tick?
function gastort(D,O,e,tick){if(AUS)return null;tick=Math.max(0,+tick||0);var tg=Math.floor(tick/TAG),m=(tick-tg*TAG)*MIN/TAG,T=gastTag(D,O,e,tg);if(!T)return null;
 var r=lageIn(D,O,T,m,T.s);r.gast=true;r.heim=e.heim;r.grund=e.grund;return r}

// ── Im Weltkern: Daten erst mit der ersten Frage ──
var DATEN=null,LADEN=null;
function bereit(){if(LADEN)return LADEN;var s=root,q=s.location&&s.location.search||'';
 LADEN=s.fetch('daten/tagesablauf.json'+q).then(function(r){if(!r.ok)throw new Error('tagesablauf '+r.status);return r.json()}).then(function(J){DATEN=vorbereiten(J);return DATEN});
 LADEN.catch(function(){LADEN=null});return LADEN}
function setzeDaten(J){DATEN=vorbereiten(J);LADEN=Promise.resolve(DATEN);return DATEN}

var TA={AUS:AUS,TAG:TAG,MIN:MIN,vorbereiten:vorbereiten,planVon:planVon,ortArt:ortArt,saat:saat,tag:tag,gastTag:gastTag,lageIn:lageIn,tagesort:tagesort,gastort:gastort,
 heimVon:heimVon,minVon:minVon,bereit:bereit,setzeDaten:setzeDaten,daten:function(){return DATEN}};
if(typeof module!=='undefined'&&module.exports)module.exports=TA;else root.AT3TAGESABLAUF=TA;
})(typeof self!=='undefined'?self:this);
