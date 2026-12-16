// WAS DIE DATEI TUT: Das Totenbuch der Halle der Toten (AT3 Schritt TH0, TOTENHALLE_FAHRPLAN.md): jeder eigene Gefallene bekommt genau einen Eintrag mit fester Nummer und damit für
// immer denselben Platz (60 Gräber je Etage, 5 Kammern zu 12). eintragen() ist der einzige Weg hinein, alle sechs Todesstellen rufen es: arena.js, fremdarena.js, angriffzug.js,
// parkturnier.js, hundfang.js, beastmaster.js. Die alte Liste z.gla.ar.gef (höchstens 60, Parkhalle) läuft daneben unverändert weiter.
// Spielstand z.tb {format, t:[Eintrag …]}, optional; fehlt es oder ist es unlesbar, entsteht es aus der alten Liste (start, im ersten Takt). Eintrag: {nr, p: Person, n: Name, t: Tag,
// u: Ursache (Wortlaut aus 1.0), m: Mörder, w: seine Waffe (1.0-Kennung, z. B. 'axe'), o: Ort, k: Kampf, s: Totenköpfe, hs: stärkster besiegter Gegner, st: Grabstufe, kl: Klasse, ta: Talent,
// al: Alter, kw: [beim Tod, höchster], z: [Kämpfe, Siege, Kills], na: Zahl der Narben, h/gb: [Ortskennung, Name] Herkunft und Geburtsort, a: Aussehen (v Gesicht, h/w/mu/fa Körper, f fehlende Teile, s die 17 Werte, g Ausrüstung), ch: Chronik (TH2), au: Aufzeichnungen (TH5)}.
// '' = nicht bekannt. Fehlt a (Tote vor TH0), erscheint der graue Geist. Was spätere Schritte an den Eintrag hängen (b, sch aus TH8), bleibt beim Laden erhalten.
// Kerne: schreibt nur im Weltkern; figur, platz, grabstufe gehen auch im Hauptkern. Kosten: nichts je Takt, eine Etage holen unter 0,1 ms, gleich bei 60 und 1.000 Toten.
// Kein Zufall. Das Buch schreibt auch bei ?th=0 weiter, damit niemand verloren geht. Aus 1.0: hall.js tierFor und onFallen (Momentaufnahme), data.js power (Kampfwert).
(function(root){
'use strict';
var FORMAT=1, TAG=12000, KAMMER=12, KAMMERN=5, ETAGE=KAMMER*KAMMERN, SEITE=20;
var TEILE=['head','neck','chest','belly','ls','rs','lua','rua','lfa','rfa','lh','rh','lt','rt','lsh','rsh','lf','rf'], SCHWER={head:3,neck:3,chest:3,belly:3};
var EXTRA=['origin','stature','statureWide','sex','champion'];      // sieht man der Figur an (Haut- und Haarzeichnung, breiter Wuchs …), nur gespeichert, wenn gesetzt
var SLOTS=['weapon','secondary','shield'], WERTE=['strength','stamina','condition','agility','dexterity','reflex','precision','block','balance','toughness','pain','will','aggression','tactics','teamwork','experience','morale'];
function W(){return root.AT3WAFFEN||(typeof module!=='undefined'&&module.exports?require('./waffen.js'):null)}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function ganz(v){return typeof v==='number'&&isFinite(v)?Math.max(0,Math.floor(v)):0}
function txt(s,n){return typeof s==='string'?s.slice(0,n):''}
function klemm(v,a,b){return Math.max(a,Math.min(b,v))}

// ── Platz und Grabstufe (fest, damit nie ein Grab wandert) ──
function platz(nr){return{etage:Math.floor(nr/ETAGE),kammer:Math.floor(nr%ETAGE/KAMMER),platz:nr%KAMMER}}
// 1.0 tierFor; statt der Liga zählt der stärkste besiegte Gegner in Totenköpfen
function grabstufe(e){if(!e||!e.z)return e&&e.st||1;var k=e.z[2],w=e.z[1],h=e.hs|0;return k>=30||h>=5?5:k>=15||w>=25||h>=4?4:k>=6||w>=10||h>=2?3:w>=1||k>=1?2:1}

// ── Kampfwert wie M.power aus 1.0 (data.js), damit der Weltkern ihn ohne Kampfkern kennt ──
function zug(i){var D={bow:[30,100,50,5,.85,1.15],crossbow:[100,400,175,25,.88,1.12]}[i.def];if(!D)return 1;var lb=Math.round(klemm(+i.lb||D[2],D[0],D[1])/D[3])*D[3];return D[4]+(D[5]-D[4])*(lb-D[0])/(D[1]-D[0])}
function guete(i){return(i.q===0?.78:Math.pow(4,(i.q-1)/5))*(.55+.45*klemm(i.durability/i.maxDurability,0,1))*(1+klemm(i.forgeQuality||0,-.1,.1)+klemm(i.refinement&&i.refinement.bonus||0,0,.1))}
function wurf(i,k){return i.rolls&&i.rolls[k]!=null?i.rolls[k]:1}
function kampfwert(g,heil){var s=0,k,n=0,m=0,e=g.enemyGear||{},D=W()&&W().DEF,r=0;for(k in g.stats)s+=g.stats[k];
 for(k in g.body){var w=SCHWER[k]||1,p=g.body[k];n+=(heil?100:p.missing?0:p.hp)*w;m+=w}
 var i=e.secondary||e.weapon,d=i&&D&&D.weapon[i.def],sch=d?d[0]*guete(i)*(1+(i.up&&i.up.sharp||0)*.005)*wurf(i,'damage')*zug(i):0;
 for(k in e.armor||{}){var a=e.armor[k],q=a&&D&&D.armor[a.def];if(q)r+=q[0]*(a.material==='leather'?.65:a.material==='medium'?.82:1)*guete(a)*wurf(a,'protection')}
 return Math.round(s/17*(.5+n/m/200)+(sch||4)*.6+r*.15)}

// ── Aussehen: nur was der Zeichner braucht. Haltung und Schritt hängen in 1.0 an den Werten und an der Kennung des Gladiators, darum gehören beide dazu. ──
function stueck(i){if(!i||typeof i.def!=='string')return null;var r={d:i.def,q:i.q|0};if(i.kind==='armor')r.m=i.material||'metal';var s=i.story;if(s&&s.stage)r.l=s.stage;if(s&&s.name)r.n=txt(s.name,40);return r}
function aussehen(g){if(!g||!g.appearance||typeof g.appearance!=='object')return undefined;var a={v:kopie(g.appearance),h:g.height,w:g.weight,mu:g.muscle,fa:g.fat,i:String(g.id==null?'':g.id).slice(0,40),g:{}},e=g.enemyGear||{},f=[],k,s;
 EXTRA.forEach(function(x){var w=g[x];if(w!=null&&w!==false&&typeof w!=='object')a[x]=typeof w==='string'?w.slice(0,40):w});if(g.stats)a.s=WERTE.map(function(w){return Math.round(+g.stats[w]||0)});for(k in g.body||{})if(g.body[k]&&g.body[k].missing)f.push(k);if(f.length)a.f=f;
 SLOTS.forEach(function(p){if(s=stueck(e[p]))a.g[p]=s});for(k in e.armor||{})if(s=stueck(e.armor[k]))a.g[k]=s;return a}
// Eintrag → 1.0-Gladiator für den Zeichner (KK.ludusbild, TH1 geisterbild); null = grauer Geist
function figur(e){var a=e&&e.a;if(!a||!a.v)return null;var b={},eg={weapon:null,secondary:null,shield:null,armor:{}},st={};
 TEILE.forEach(function(k){b[k]={hp:100,max:100,strength:50,agility:50,robust:50,protection:0,pain:0,bleed:0,grade:0,chronic:0,missing:(a.f||[]).indexOf(k)>=0,injury:'',wounds:[]}});
 WERTE.forEach(function(k,j){st[k]=a.s&&a.s[j]||50});
 for(var p in a.g||{}){var s=a.g[p],w=SLOTS.indexOf(p)>=0,i={id:'tb'+e.nr+p,kind:p==='shield'?'shield':w?'weapon':'armor',def:s.d,q:s.q,durability:100,maxDurability:100,up:{sharp:0,durable:0,balance:0,penetration:0}};
  if(s.m)i.material=s.m;if(s.l||s.n)i.story={stage:s.l||0,name:s.n||'',owners:[],events:[],kills:0};if(w)eg[p]=i;else eg.armor[p]=i}
 var r={id:a.i||'tote-'+e.nr,name:e.n,age:e.al||30,height:a.h,weight:a.w,muscle:a.mu,fat:a.fa,role:e.kl||'Soldat',potential:e.ta||50,appearance:kopie(a.v),body:b,stats:st,scars:[],history:[],traits:[],blood:100,fatigue:0,fame:0,wins:0,fights:0,kills:0,
  dead:false,equipment:{weapon:null,secondary:null,shield:null,armor:{}},enemyGear:eg,mastery:{},moves:{},skills:{}};EXTRA.forEach(function(x){if(a[x]!=null)r[x]=a[x]});return r}

// ── Buch ──
function neu(){return{format:FORMAT,t:[]}}
function ausGef(z){var r=z.gla&&z.gla.ar,G=r&&Array.isArray(r.gef)?r.gef:[],b=neu();
 b.t=G.map(function(g,i){return[g,i]}).sort(function(x,y){return(x[0].tag|0)-(y[0].tag|0)||x[1]-y[1]}).map(function(q,nr){var g=q[0],s=klemm(g.skulls|0,0,5);
  return{nr:nr,n:txt(g.name,80)||'?',t:ganz(g.tag),u:txt(g.ursache,120),m:'',w:'',o:'',k:txt(g.kampf,200),s:s,st:s||2}});return b}      // Grabstufe wie totenhalle.js stufe: Totenköpfe, Überfall = 2
function start(z){if(!z.tb)z.tb=ausGef(z);return z.tb}
function lesen(z){return z&&z.tb&&Array.isArray(z.tb.t)?z.tb.t:z&&z.gla?ausGef(z).t:[]}
// Kämpfe, Siege, Kills: aus der Chronik (TH2, c.z), ohne sie die Zahlen aus 1.0
function summen(g,c){if(c)return c.z.map(ganz);var a=g.auf||{};
 return[Math.max(1,ganz(g.fights),ganz(g.wins)+ganz(g.losses),ganz(a.fights)),ganz(g.wins),Math.max(ganz(g.kills),ganz(a.kills),Array.isArray(g.killHistory)?g.killHistory.length:0)]}
function chronik(c){return c&&typeof c==='object'&&zahlen(c.z,3)&&Array.isArray(c.t)?c:null}
function ortKurz(o){return o&&typeof o.name==='string'?[ganz(o.ortId),o.name.slice(0,80)]:undefined}
// Einziger Weg in die Halle. d: {g: 1.0-Daten, r: AT3-Datensatz (her, geb), pid, ursache, toeter, waffe, ort, kampf, skulls, aufz, e: Einheit aus dem Ergebnis (toeter, waffe, Ausrüstung im Kampf)}.
// Chronik g.ch aus TH2 (kampfchronik.js) kommt ganz mit, AT3CHRONIK.lies(eintrag) liest sie. Gibt die Grabnummer zurück; derselbe Mann bekommt nie ein zweites Grab.
// Vor dem Eintrag in z.gla.ar.gef rufen, sonst käme ein Toter beim ersten Anlegen des Buchs doppelt hinein.
function eintragen(z,d){var t=start(z).t,g=d.g||{},r=d.r||{},e=d.e||{},pid=ganz(d.pid),n=txt(g.name,80)||'?',i;
 if(pid)for(i=t.length-1;i>=0;i--)if(t[i].p===pid&&t[i].n===n)return i;
 var c=chronik(g.ch),m=txt(d.toeter||e.toeter,80),x={nr:t.length,p:pid,n:n,t:Math.floor(z.tick/TAG),u:txt(d.ursache,120),m:m==='Unbekannt'?'':m,w:txt(d.waffe||e.waffe,20),
  o:txt(d.ort,80),k:txt(d.kampf,200),s:klemm(ganz(d.skulls),0,5),st:1};
 if(g.stats&&g.body){var ge=e.g&&e.g.enemyGear||g.enemyGear,f=Object.assign({},g,{enemyGear:ge}),kw=kampfwert(f);      // Ausrüstung aus dem Kampf: nach einer Niederlage ist seine Waffe schon beim Feind
  x.hs=c&&c.b?klemm(ganz(c.b[0]),0,5):0;x.kl=txt(g.role,20);x.ta=ganz(g.potential);x.al=ganz(g.age);x.kw=[kw,Math.max(kw,kampfwert(f,true))];x.z=summen(g,c);x.na=Array.isArray(g.scars)?g.scars.length:0;
  if(i=ortKurz(r.her))x.h=i;if(i=ortKurz(r.geb))x.gb=i;if(i=aussehen(f))x.a=i}
 if(c)x.ch=kopie(c);if(Array.isArray(d.aufz)&&d.aufz.length)x.au=d.aufz.slice(0,2).map(function(s){return txt(String(s),60)});
 x.st=grabstufe(x);t.push(x);if(z.gla)z.gla.zaehler=(z.gla.zaehler|0)+1;return x.nr}
function zahl(z){return lesen(z).length}
function eintrag(z,nr){return lesen(z)[nr]||null}
function kurz(z,ab,n){ab=ganz(ab);return lesen(z).slice(ab,ab+Math.min(ETAGE,ganz(n)))}
// Ehrentafel: nach Grabstufe, dann höchstem Kampfwert, dann Kills, dann Nummer
function tafel(z,seite){var T=lesen(z),L=T.map(function(e){return{nr:e.nr,n:e.n,st:e.st,kw:e.kw?e.kw[1]:0,k:e.z?e.z[2]:0,t:e.t}}).sort(function(a,b){return b.st-a.st||b.kw-a.kw||b.k-a.k||a.nr-b.nr}),m=Math.ceil(L.length/SEITE);
 seite=klemm(ganz(seite),0,Math.max(0,m-1));return{seite:seite,seiten:m,zahl:L.length,L:L.slice(seite*SEITE,(seite+1)*SEITE)}}
// Frage aus dem Hauptkern: KERN.leute({frage:'toten', ab, n}) eine Etage, {frage:'toten', nr} ein Grab, {frage:'toten', tafel} eine Seite der Ehrentafel → antwort.toten
function daten(z,d){var r={zahl:zahl(z)};if(d.nr!=null)r.e=eintrag(z,ganz(d.nr));else if(d.tafel!=null)r.tafel=tafel(z,d.tafel);else if(d.n)r.L=kurz(z,d.ab,d.n);return r}

// ── Fingerabdruck und Spielstand ──
function abdruck(b,f){if(!b.t||!b.t.length)return;f(-7000);f(b.t.length);b.t.forEach(function(e){f(e.p|0);f(e.t|0);f(e.st|0);f(e.s|0);if(e.b||e.sch||e.fr){f(e.b|0);f(e.sch|0);f(e.fr|0)}});if(b.f){f(-7008);f(b.f.d);f(b.f.h);f(b.f.n)}}
function fans(){return root.AT3TOTENFANS||(typeof module!=='undefined'&&module.exports?require('./totenfans.js'):null)}      // TH8: Besuche, Schalen und Tagesmarke (b, sch, fr, fh, Buch f)
function stand(b){if(!b.t||!b.t.length)return undefined;var r={format:FORMAT,t:b.t.slice()};if(b.f)r.f=JSON.parse(JSON.stringify(b.f));return r}
function zahlen(L,n){return Array.isArray(L)&&L.length===n&&L.every(function(v){return typeof v==='number'&&isFinite(v)&&v>=0})}
function ok1(e,nr){var leer={nr:nr,n:'?',t:0,u:'',m:'',w:'',o:'',k:'',s:0,st:1};if(!e||typeof e!=='object'||typeof e.n!=='string'||!e.n)return leer;var r=Object.assign({},leer,e,{nr:nr});
 ['u','m','w','o','k'].forEach(function(k){if(typeof r[k]!=='string')r[k]=''});r.t=ganz(r.t);r.s=klemm(ganz(r.s),0,5);r.st=klemm(ganz(r.st),1,5);
 if(r.z&&!zahlen(r.z,3))delete r.z;if(r.kw&&!zahlen(r.kw,2))delete r.kw;if(r.a&&!(r.a.v&&typeof r.a.v==='object'&&r.a.g&&typeof r.a.g==='object'))delete r.a;if(r.ch&&!chronik(r.ch))delete r.ch;if(r.au&&!Array.isArray(r.au))delete r.au;
 ['h','gb'].forEach(function(k){if(r[k]&&!(Array.isArray(r[k])&&typeof r[k][1]==='string'))delete r[k]});return r}
// Ein kaputter Eintrag wird zum grauen Geist, damit niemand nachrutscht; ein unlesbares Buch gibt null (entsteht neu aus der alten Liste)
function ausStand(d){if(!d||d.format!==FORMAT||!Array.isArray(d.t))return null;var b={format:FORMAT,t:d.t.map(ok1)},F=fans();if(F)return F.pruefe(b,d.f);if(d.f)b.f=d.f;return b}

// ── TH6: der Freiwillige aus dem Intro (TOTENHALLE_FAHRPLAN.md). Nie aus dem Kader: ein fremder, schwacher Rekrut ohne Ausrüstung, Aussehen und Name aus einer Zahl (Hauptkern und Weltkern gleich).
// Befehl totenFreiwilliger <Zahl>: Grom teilt ihn, er bekommt das nächste Grab mit Titel und Inschrift wie in 1.0 und die Marke fw. Genau einmal je Spielstand, ein zweiter Befehl tut nichts.
var FW_NAMEN=['Titus Brevis','Aulus Nemo','Decimus Minor','Spurius Vacuus','Sextus Tremulus','Quintus Paucus','Numerius Ultimus','Gnaeus Patiens','Servius Tenuis','Lucius Mox'],
 FW_HAUT=[['#c99872','#8f6043'],['#b9774f','#7d4a30'],['#8a5a3c','#5c3a26'],['#e0b48f','#a77b5a'],['#6e4630','#47291a']],FW_HAAR=['#2b1d14','#4a3424','#6b4a2b','#a5774a','#1b1612','#7d6a55'],FW_TUCH=['#7a6a52','#6b5a44','#8a7d64','#5e5648'];
function freiwilliger(saat){var s=(saat>>>0)||1,n=function(m){s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s%m},b={},st={},h=FW_HAUT[n(FW_HAUT.length)];
 TEILE.forEach(function(k){b[k]={hp:100,max:100,strength:30,agility:30,robust:30,protection:0,pain:0,bleed:0,grade:0,chronic:0,missing:false,injury:'',wounds:[]}});WERTE.forEach(function(k){st[k]=14+n(12)});
 return{id:'th-freiwilliger',name:FW_NAMEN[n(FW_NAMEN.length)],age:17+n(5),height:166+n(14),weight:58+n(14),arm:70,leg:88,fat:6+n(8),muscle:20+n(10),armStrength:30,potential:4+n(10),fatigue:0,blood:100,fame:0,
  traits:[],skills:{},mastery:{},moves:{},stats:st,body:b,scars:[],history:[],role:'Soldat',fights:0,wins:0,losses:0,kills:0,
  equipment:{weapon:null,secondary:null,shield:null,armor:{}},enemyGear:{weapon:null,secondary:null,shield:null,armor:{}},appearance:{skin:h[0],shade:h[1],hair:FW_HAAR[n(FW_HAAR.length)],style:n(6),beard:n(3)?0:1,cloth:FW_TUCH[n(FW_TUCH.length)],voice:n(3)}}}
function freiwilligerDa(z){var t=lesen(z);for(var i=0;i<t.length;i++)if(t[i].fw)return i;return -1}
function freiwilligerBefehl(z,w){if(!z.gla||freiwilligerDa(z)>=0)return -1;var g=freiwilliger(w),nr=eintragen(z,{g:g,pid:0,ursache:'Durchtrennung',toeter:'Grom Ironeye',ort:'The Ludus',kampf:'Orientation Day',skulls:0}),e=z.tb.t[nr];
 e.z=[0,0,0];e.st=1;e.titel='The First Victim';e.spruch='He came. He trembled. He was explained.';e.fw=1;return nr}
var BEFEHLE={totenFreiwilliger:function(w){return typeof w==='number'&&w===Math.floor(w)&&w>=1&&w<=2147483647}};

var P={ETAGE:ETAGE,KAMMER:KAMMER,KAMMERN:KAMMERN,SEITE:SEITE,platz:platz,grabstufe:grabstufe,kampfwert:kampfwert,figur:figur,start:start,eintragen:eintragen,zahl:zahl,eintrag:eintrag,kurz:kurz,tafel:tafel,daten:daten,abdruck:abdruck,stand:stand,ausStand:ausStand,freiwilliger:freiwilliger,freiwilligerDa:freiwilligerDa,freiwilligerBefehl:freiwilligerBefehl,BEFEHLE:BEFEHLE};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3TOTENBUCH=P;
})(typeof self!=='undefined'?self:this);
