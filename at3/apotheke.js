// WAS DIE DATEI TUT: Apotheke mit Rezepturen (AT3 Schritt N15e3a, AT3_NEUAUSRICHTUNG.md 9b „Apotheke“). Der Spieler mischt frei eine Droge (Opium, Hashish,
// Henbane, Mandrake aus N15e1a) mit einem Träger (Wine, Honey, Olive Oil) und gibt der Medizin einen eigenen Namen (Namensprüfung nach Prüfliste 4.5). Die Läufer
// der Apotheke verkaufen die Medizin jeden Spieltag in den nächsten Orten um den Park (gladiatoren.js orteUm, wie der Verwalter in einkauf.js); der Gewinn geht in
// die Parkkasse (z.bau.gold). Medizin umgeht Drogenverbote: steht im Marktbericht eines Orts ein Bann der Droge (bn aus N15e2a verbote.js über marktkern.js bnVon), verkauft sie sich
// teurer statt gar nicht. Katz und Maus: Je Ort und Rezeptur wächst der Verdacht mit der verkauften Menge (Träger tarnen verschieden gut), bei hohem Problemwert
// der Droge im Ort (stadtrechnung.js, N15e1a) schneller. Über der Schwelle bannt der Herrscher des Orts den Namen der Medizin (fester Zufall aus Seed, Tag, Ort);
// dann hilft nur ein neuer Name (dieselbe Droge im selben Träger startet dort mit Restverdacht) oder ein neuer Träger. Ein gebannter Name ist für neue Rezepturen gesperrt.
// Weltkern: schritt(z) einmal je Spieltag (waren.js, eine Zeile), Befehle apoRezept {n, d, t}, apoWeg {id}, apoMarkt {tag, l} (Preise und Problemwert der Orte,
// die der Hauptkern wie beim Einkauf beim Marktkern erfragt). Marktvorräte bleiben unverändert (Medizin ist eine Zahl, Rückwirkung auf die Sucht mit N15e4/N15e5).
// Spielstand z.apo (kern.js), Fingerabdruck. Kosten fest je Spieltag (Orte ≤ 3, Rezepturen ≤ 6), nie mit der Welt (Regel 14). Alle Zahlen sind Vorschläge (Regel 11).
// Notausschalter ?n15e3=0 (keine Apotheke, kein Gold, alles wie vorher). Wiederverwendet: Orte, Preisfrage und Spielstand-Muster aus einkauf.js, Zufall FNV-1a.
(function(root){
'use strict';
var STAND=1, TAG=12000, M31=2147483647;
var DROGEN=['opium','hashish','henbane','mandrake'], DNAME=['Opium','Hashish','Henbane','Mandrake'], DPREIS=[9,6,3,11];     // waren.json Grundpreis
var TRAEGER=['wine','honey','olive-oil'], TNAME=['Wine','Honey','Olive Oil'];
// Vorschläge (Regel 11)
var T_MENGE=[1,1.1,.85], T_PREIS=[1,1.2,.9], T_TARN=[1,1.25,.8], T_KOST=[1,.5,.8];   // Träger: Absatz, Preis, Tarnung, Kosten je Dosis in Gold
var BASIS=[0,3,6,10,16];         // Dosen je Tag und Rezeptur nach Ortsart 1–4 (Weiler bis Stadt); mehrere Rezepturen derselben Droge teilen sich den Absatz
var AUFSCHLAG=1.8;               // Medizin kostet das 1,8-Fache der Droge (Respektabilität hat ihren Preis)
var BANNAUF=1.5;                 // ist die Droge im Ort gebannt (N15e2a), noch einmal ×1,5
var ABKLANG=.85, VOLL=95, SCHWELLE=80, PROBLEM=40, CHANCE=40, REST=60;   // Verdacht: ×0,85 je Tag; Bann ab 80 (bei Problemwert ≥ 40 ab 40), dann 40 % je Tag; Restverdacht 60 %
var UMKREIS=6, ORTE=3, MAX_REZ=6, MAX_ALLE=24, MAX_LOG=10, MAX_BANN=32, PR_ALT=3, NACHHOL=3, PR_N=13;
var NAME_MIN=3, NAME_MAX=28;
// Prüfliste 4.5 (E16): Spott trifft Mächtige und Geschäfte, nie Völker, Religionen, Aussehen oder echte Marken. Wortteile, erweiterbar.
var SPERRE=['jew','christ','muslim','islam','hindu','buddh','sikh','gypsy','negro','nigg','chink','skin','race','tribe','pfizer','bayer','coca','nazi','hitler','allah','jesus','moham'];
var AUS=!!(root.location&&/[?&]n15e3=0/.test(root.location.search||'')), FREI=!!(root.location&&/[?&]apoFrei=1/.test(root.location.search||''));
function GLA(){return root.AT3GLAD||(typeof module!=='undefined'&&module.exports?require('./gladiatoren.js'):null)}
function h32(){var h=2166136261;for(var i=0;i<arguments.length;i++){var v=arguments[i]>>>0;for(var j=0;j<4;j++){h^=(v>>>(j*8))&255;h=Math.imul(h,16777619)}}return h>>>0}
function neu(){return{format:STAND,tag:-1,nr:1,rez:[],hz:{},bann:{},vd:{},pr:{},gold:0,n:0,zaehler:0,log:[],orte:null}}
function norm(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'')}
function sauber(s){return String(s||'').replace(/\s+/g,' ').trim()}
// Namensprüfung → '' (in Ordnung) oder Grund: kurz, lang, zeichen, droge, doppelt, gebannt, sperre
function pruefeName(name,a){var s=sauber(name),q=norm(s);if(s.length<NAME_MIN||(s.match(/[A-Za-z]/g)||[]).length<NAME_MIN)return'kurz';if(s.length>NAME_MAX)return'lang';
 if(!/^[A-Za-z0-9 '.!\-]+$/.test(s))return'zeichen';
 for(var i=0;i<SPERRE.length;i++)if(q.indexOf(SPERRE[i])>=0)return'sperre';
 if(DROGEN.concat(DNAME,TRAEGER,TNAME,['medicine','medizin','drug','drugs']).some(function(w){return norm(w)===q}))return'droge';
 if(a){if(a.rez.some(function(r){return r.an&&norm(r.n)===q}))return'doppelt';for(var k in a.bann)if(a.bann[k].indexOf(q)>=0)return'gebannt'}
 return''}
function orteRoh(z){var G=GLA();return G&&G.orteUm&&z.war?G.orteUm(z,z.war.sx,z.war.sy,UMKREIS,ORTE):[]}
function orte(z){var a=z.apo;if(!a)return orteRoh(z);if(!a.orte)a.orte=orteRoh(z);return a.orte}   // [zelle, art, x, y, name]
function ortVon(z,zl){var L=orte(z);for(var i=0;i<L.length;i++)if(L[i][0]===zl)return L[i];return null}
function log(a,l){a.log.unshift(l);if(a.log.length>MAX_LOG)a.log.length=MAX_LOG;a.zaehler++}
function aktiv(a){return a.rez.filter(function(r){return r.an})}
function gebannt(a,zl,r){var B=a.bann[zl];return !!B&&B.indexOf(norm(r.n))>=0}
// Preis und Kosten einer Dosis im Ort (Marktpreis, wenn frisch, sonst Grundpreis)
function preisVon(a,zl,r,tag){var p=a.pr[zl],f=1,pw=0,bn=0;if(p&&p.tag>=tag-PR_ALT){f=p.p[r.d]>0?p.p[r.d]:1;pw=p.pw[r.d]|0;bn=p.bn[r.d]|0}
 var g=DPREIS[r.d]*f;return{vk:g*AUFSCHLAG*T_PREIS[r.t]*(bn?BANNAUF:1),k:g+T_KOST[r.t],pw:pw,bn:bn}}
function tagRechnen(z,a,tag){var A=aktiv(a);if(!A.length)return;A.forEach(function(r){r.mt=0});var seed=z.wg&&z.wg.seed>>>0||0,gold=0,m=0;
 orte(z).forEach(function(o){var zl=o[0],je=[0,0,0,0];A.forEach(function(r){if(!gebannt(a,zl,r))je[r.d]++});
  A.forEach(function(r){if(gebannt(a,zl,r))return;var key=zl+':'+r.id,P=preisVon(a,zl,r,tag),mg=Math.max(1,Math.round(BASIS[o[1]]*T_MENGE[r.t]/je[r.d]));
   var g=Math.max(0,Math.round(mg*(P.vk-P.k)));gold+=g;m+=mg;r.m+=mg;r.g+=g;r.mt+=mg;
   var h=a.hz[key];if(h==null){var v=a.vd[zl]&&a.vd[zl][r.d*4+r.t];h=v?v*SCHWELLE/100:0}
   h=h*ABKLANG+(1-ABKLANG)*VOLL*mg/(BASIS[o[1]]*T_TARN[r.t]);a.hz[key]=Math.round(h*10)/10;   // Dauerwert: Wein 95, Honig 76, Öl 119 (bei vollem Absatz)
   var sw=P.pw>=PROBLEM?SCHWELLE/2:SCHWELLE;
   if(h>=sw&&h32(seed,tag,zl,r.id,77)%100<CHANCE){var B=a.bann[zl]||(a.bann[zl]=[]);if(B.length<MAX_BANN)B.push(norm(r.n));delete a.hz[key];
    var V=a.vd[zl]||(a.vd[zl]={});V[r.d*4+r.t]=REST;log(a,[tag,2,r.id,zl,P.pw>=PROBLEM?1:0])}})});
 if(gold>0&&z.bau){z.bau.gold=Math.min(M31,z.bau.gold+gold);a.gold=Math.min(M31,a.gold+gold)}a.n+=m;if(m)log(a,[tag,1,0,0,gold])}
function schritt(z){var a=z.apo;if(AUS||!a||!z.war||!z.bau)return;var d=Math.floor(z.tick/TAG);if(d===a.tag)return;
 if(a.tag>=0)for(var t=Math.max(a.tag+1,d-NACHHOL+1);t<=d;t++)tagRechnen(z,a,t);a.tag=d;a.zaehler++;z.war.zaehler++}   // Warenmeldung geht neu raus (weltkern.js schickt nur bei Änderung)
function G(v,x,y){return typeof v==='number'&&v===Math.floor(v)&&v>=x&&v<=y}
function Zahl(v){return typeof v==='number'&&isFinite(v)&&v>=-1&&v<=1e9}
var ARTEN={
 apoRezept:function(w){return !AUS&&!!w&&typeof w.n==='string'&&w.n.length<=64&&G(w.d,0,DROGEN.length-1)&&G(w.t,0,TRAEGER.length-1)},
 apoWeg:function(w){return !AUS&&!!w&&G(w.id,1,M31)},
 apoMarkt:function(w){return !AUS&&!!w&&G(w.tag,0,M31)&&Array.isArray(w.l)&&w.l.length%PR_N===0&&w.l.length<=PR_N*ORTE&&w.l.every(Zahl)}};
function befehl(z,art,w){if(AUS||!z.war)return;var a=z.apo||(z.apo=neu());
 if(art==='apoMarkt'){for(var i=0;i+PR_N<=w.l.length;i+=PR_N){var zl=w.l[i];if(!ortVon(z,zl))continue;var L=w.l.slice(i+1,i+PR_N);a.pr[zl]={tag:w.tag,p:L.slice(0,4),pw:L.slice(4,8),bn:L.slice(8,12)}}return}
 if(art==='apoWeg'){a.rez.forEach(function(r){if(r.id===w.id&&r.an){r.an=0;log(a,[Math.max(0,a.tag),4,r.id,0,0]);z.war.zaehler++}});return}
 if(art==='apoRezept'){var n=sauber(w.n),gr=pruefeName(n,a);if(!gr&&aktiv(a).length>=MAX_REZ)gr='voll';
  if(gr){a.abgelehnt=gr;a.zaehler++;z.war.zaehler++;return}a.abgelehnt='';
  while(a.rez.length>=MAX_ALLE){var j=a.rez.findIndex(function(r){return !r.an});if(j<0)break;a.rez.splice(j,1)}
  var r={id:a.nr++,n:n,d:w.d,t:w.t,seit:Math.max(0,a.tag),an:1,m:0,g:0,mt:0};a.rez.push(r);log(a,[r.seit,3,r.id,0,0]);if(a.tag<0)a.tag=Math.floor(z.tick/TAG);z.war.zaehler++}}
function abdruck(a,f){f(a.tag);f(a.nr);f(a.gold);f(a.n);f(a.rez.length);a.rez.forEach(function(r){f(r.id);f(r.d);f(r.t);f(r.an);f(r.m);f(r.g);f(r.n.length)});
 Object.keys(a.hz).sort().forEach(function(k){f(Math.round(a.hz[k]*10))});Object.keys(a.bann).forEach(function(k){f(+k);f(a.bann[k].length)})}
function stand(a){return{format:STAND,tag:a.tag,nr:a.nr,gold:a.gold,n:a.n,zaehler:a.zaehler,abgelehnt:a.abgelehnt||'',
 rez:a.rez.map(function(r){return[r.id,r.n,r.d,r.t,r.seit,r.an,r.m,r.g,r.mt]}),hz:Object.assign({},a.hz),
 bann:JSON.parse(JSON.stringify(a.bann)),vd:JSON.parse(JSON.stringify(a.vd)),log:a.log.map(function(l){return l.slice()}),
 pr:Object.keys(a.pr).map(function(k){var p=a.pr[k];return[+k,p.tag].concat(p.p,p.pw,p.bn)})}}
function ausStand(d){if(!d||d.format!==STAND||!G(d.tag,-1,M31)||!G(d.nr,1,M31)||!G(d.gold,0,M31)||!G(d.n,0,M31*64)||!G(d.zaehler,0,4294967295)||
  !Array.isArray(d.rez)||d.rez.length>MAX_ALLE||!Array.isArray(d.log)||d.log.length>MAX_LOG||!d.hz||!d.bann||!d.vd)return null;
 var a=neu(),i;a.tag=d.tag;a.nr=d.nr;a.gold=d.gold;a.n=d.n;a.zaehler=d.zaehler;a.abgelehnt=typeof d.abgelehnt==='string'?d.abgelehnt.slice(0,12):'';
 for(i=0;i<d.rez.length;i++){var r=d.rez[i];if(!Array.isArray(r)||r.length!==9||!G(r[0],1,M31)||typeof r[1]!=='string'||r[1].length>NAME_MAX||!G(r[2],0,3)||!G(r[3],0,2)||!G(r[4],0,M31)||!G(r[5],0,1)||!G(r[6],0,M31*64)||!G(r[7],0,M31)||!G(r[8],0,9999))return null;
  a.rez.push({id:r[0],n:r[1],d:r[2],t:r[3],seit:r[4],an:r[5],m:r[6],g:r[7],mt:r[8]})}
 for(var k in d.hz){if(!/^\d+:\d+$/.test(k)||!Zahl(d.hz[k]))return null;a.hz[k]=d.hz[k]}
 for(k in d.bann){if(!/^\d+$/.test(k)||!Array.isArray(d.bann[k])||d.bann[k].length>MAX_BANN||!d.bann[k].every(function(s){return typeof s==='string'&&s.length<=NAME_MAX}))return null;a.bann[k]=d.bann[k].slice()}
 for(k in d.vd){if(!/^\d+$/.test(k)||typeof d.vd[k]!=='object')return null;a.vd[k]={};for(var q in d.vd[k]){if(!/^\d+$/.test(q)||!G(d.vd[k][q],0,100))return null;a.vd[k][q]=d.vd[k][q]}}
 for(i=0;i<d.log.length;i++){var l=d.log[i];if(!Array.isArray(l)||l.length!==5||!l.every(function(v){return G(v,0,M31)}))return null;a.log.push(l.slice())}
 if(d.pr!=null){if(!Array.isArray(d.pr)||d.pr.length>ORTE*4)return null;for(i=0;i<d.pr.length;i++){var p=d.pr[i];if(!Array.isArray(p)||p.length!==PR_N+1||!p.every(Zahl))return null;
  a.pr[p[0]]={tag:p[1],p:p.slice(2,6),pw:p.slice(6,10),bn:p.slice(10,14)}}}
 return a}
// Meldung an den Hauptkern (mit der Warenmeldung): Rezepturen, Orte mit Verdacht und Bann, Gold, Preisfrage
function meld(z){if(AUS)return null;var a=z.apo,O=z.war?orte(z):[];if(!a)return{an:1,leer:1,orte:O.map(function(o){return{zelle:o[0],art:o[1],name:o[4]}}),
 frage:[],waren:DROGEN,drogen:DNAME,traeger:TNAME,rez:[],log:[],gold:0,n:0,tag:-1};
 return{an:1,tag:a.tag,gold:a.gold,n:a.n,abgelehnt:a.abgelehnt||'',zaehler:a.zaehler,drogen:DNAME,traeger:TNAME,waren:DROGEN,
  rez:a.rez.map(function(r){return{id:r.id,name:r.n,d:r.d,t:r.t,seit:r.seit,an:r.an,m:r.m,g:r.g,mt:r.mt}}),
  orte:O.map(function(o){var zl=o[0],p=a.pr[zl];return{zelle:zl,art:o[1],name:o[4],bann:(a.bann[zl]||[]).slice(),pw:p?p.pw.slice():null,
   hz:a.rez.filter(function(r){return r.an}).map(function(r){var h=a.hz[zl+':'+r.id];return[r.id,h==null?0:Math.round(h),gebannt(a,zl,r)?1:0]})}}),
  frage:O.filter(function(o){var p=a.pr[o[0]];return !p||p.tag<a.tag}).map(function(o){return o[0]}),
  log:a.log.map(function(l){var o=ortVon(z,l[3]),r=a.rez.find(function(x){return x.id===l[2]});return{tag:l[0],art:l[1],rez:r?r.n:'',ort:o?o[4]:'',w:l[4]}})}}
var API={STAND:STAND,DROGEN:DROGEN,DNAME:DNAME,TRAEGER:TRAEGER,TNAME:TNAME,SCHWELLE:SCHWELLE,MAX_REZ:MAX_REZ,NAME_MAX:NAME_MAX,PR_N:PR_N,ARTEN:ARTEN,
 neu:neu,pruefeName:pruefeName,norm:norm,schritt:schritt,befehl:befehl,abdruck:abdruck,stand:stand,ausStand:ausStand,meld:meld,preisVon:preisVon,
 aus:function(v){if(v!=null)AUS=!!v;return AUS},frei:function(){return FREI}};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.AT3APOTHEKE=API;
})(typeof self!=='undefined'?self:this);
