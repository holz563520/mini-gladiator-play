// WAS DIE DATEI TUT: FS45 (NATUERLICH_FAHRPLAN.md): große Kämpfe und Handy (M.natur.menge). Nur Bild, nur im Kampffenster von AT3, aus mit ?fs45=0.
// Entscheidet je Bild und Mann, wie aufwendig er gemalt wird. Der Bewegungskern bleibt für alle derselbe, darum springt beim Wechsel nichts:
//   voll     nah an der Kamera: jedes Bild neu, im Nahkampf Teil für Teil mit dem Gegner einsortiert (ebenen.js), so wie bisher alle
//   ruhig    weit weg, am Rand oder über der Zahl aus STUFEN: dieselbe Bewegung in weniger Haltungen je Sekunde, dazwischen wird das fertige Bild mitbewegt (liveCache in arena.js). Schlagbeginn, Treffer und Umdrehen kommen sofort
//   einfach  über 60 Leute und weit weg (nah malt sie seit FS45 auch hier die volle Figur, der Wechsel kommt je Mann versetzt): die einfache Figur aus arena.js, seit FS45 mit eigener vereinfachter Bewegung (einfach(), sturz()): Ausholen, Hieb, Stich, Überkopfhieb, Nachgeben im Treffer, Fallen mit Schwerkraft, weiches Aufstehen
// Weit weg heißt: der Mann ist auf der Leinwand kleiner als FERN Bildpunkte. Kleine Kämpfe (bis KLEIN Leute) bleiben ganz wie bisher, solange das Gerät mitkommt.
// Bildrate (miss): kommt das Gerät nicht mit, geht es Stufe für Stufe zurück, hat es wieder Luft, Stufe für Stufe hoch. Gewechselt wird je Mann versetzt und nie mitten im Schlag. Fällt ein Hochschalten gleich wieder zurück, wartet der nächste Versuch länger (bis zwei Minuten).
// Anschlüsse: arena.js (Stellen FS45), ebenen.js (gruppen). M.natur.menge.stand() für Messungen, .fest = 0 bis 3 hält eine Stufe fest (auch ?fs45stufe=2).
(()=>{
const M=window.MG;if(!M)return;const N=M.natur;if(!N||!N.kern||!N.eb)return;
const kl=(x,a,b)=>x<a?a:x>b?b:x,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)};
const KLEIN=12,FERN=[28,33],MASSE=60,HALTE=.6;
// voll = so viele Leute höchstens ganz · nah, fern = Haltungen je Sekunde für alle anderen · grob = über 60 Leute auch Verletzte als einfache Figur
// Stufe 0: das Gerät hat Luft · 1: Grundstellung, je Figur nicht teurer als ohne natürliche Bewegungen · 2 und 3: das Gerät kommt nicht mit
const STUFEN=[{voll:16,nah:30,fern:20,grob:false},{voll:8,nah:12,fern:12,grob:false},{voll:4,nah:12,fern:10,grob:true},{voll:2,nah:10,fern:8,grob:true}];
let stufe=1,fest=-1,kampf=null,leute=0,jetzt=0,alle=true,fernB=false,masse=false;const DA=new WeakMap(),LOG=[];
{let q=location.search;try{q+=parent.location.search}catch(e){}const m=/[?&]fs45stufe=([0-3])/.exec(q);if(m)fest=+m[1]}
const nr=()=>fest>=0?fest:stufe,mensch=a=>!a.rex&&!a.hahn&&a.g&&a.g.body;
const los=a=>{let h=0;const s=String(a.id);for(let i=0;i<s.length;i++)h=h*31+s.charCodeAt(i)|0;return((h>>>0)%997)/997};
const holen=a=>{let q=DA.get(a);if(!q)DA.set(a,q={voll:true,seit:-9,wund:false,wundAb:-9,grob:false,grobAb:0,los:los(a),P:null,t:-9});return q};
const schlaegt=a=>a.swing>0||a.wind>0||a.hit>0||a.kickTimer>0||a.shieldBashTimer>0;
// block-contact.js räumt beim Malen der vollen Figur auf (beim ersten Mal im Kampf alle Merker, danach abgelaufene Blöcke), und die Rechnung liest diese Merker. Damit der Kampf nicht davon abhängt, wie sparsam gemalt wird,
// geschieht das hier für jeden, den arena.js ohne FS45 voll gemalt hätte, im selben Bild wie bisher
let geraeumt=null;const LEER={w:{id:'fist'},sx:1,sy:1,bob:0};
function raeume(a,b){const C=M.blockContact;if(!C||!C.active||!C.planVon||!C.schlagVon||!C.bindVon||M.reachAI?.shoves?.size)return;const p=C.planVon(a);if(geraeumt===b&&!(p&&b.time>p.tc+.7&&!C.schlagVon(a)&&!C.bindVon(a)))return;const H={x:0,y:0};if(geraeumt!==b){geraeumt=b;if(b.time>.5&&!p&&!C.schlagVon(a)&&!C.bindVon(a)||b.time<=.5)C.pose(a,H,H,0,LEER);else geraeumt=null;return}C.pose(a,H,H,0,LEER)}
// ══════ Einmal je Bild, vor dem Einsortieren ══════ C = liveCache aus arena.js
function vor(b,scale,cx,cy,w,h,t,C){const S=STUFEN[nr()];jetzt=t;leute=b.actors.length;if(kampf!==b.id){kampf=b.id;if(stufe<2)stufe=leute<=24?0:1/* mittlere Kämpfe beginnen reich, was das Gerät im letzten Kampf nicht schaffte, bleibt gemerkt */}
 alle=!!(b.cinematic||b.verdictCamera||b.finale||M.kinoCam?.on)||leute<=KLEIN&&nr()<2;{const px=scale*75;fernB=fernB?px<FERN[1]:px<FERN[0]}masse=leute>MASSE&&fernB;if(alle)return;
 const wahl=M.battleHud?.selected,L=[],hw=w/2/scale+190,hh=h/2/scale+260;
 for(const a of b.actors){if(!mensch(a))continue;const q=holen(a);
  if(q.klein===undefined)q.klein=masse;else if(q.klein===masse)q.kleinAb=0;else if((q.kleinAb=q.kleinAb||t+q.los*.5)<=t||t<q.kleinAb-1){q.klein=masse;q.kleinAb=0}
  if(masse&&(t-q.wundAb>.3||t<q.wundAb||geraeumt!==b)){q.wundAb=t;q.wund=!!(M.woundCare(a).count||M.legImpairment(a.g,'l')||M.legImpairment(a.g,'r'))}
  if(masse)q.griff=!!(a.sandKick>0||a.wipeTimer>0||a.rearFinish||a.grabbedBy||a.pierceContact);
  if(masse&&q.grob!==S.grob&&!schlaegt(a)&&(q.grobAb=q.grobAb||t+q.los*1.5)<=t){q.grob=S.grob;q.grobAb=0}
  if(!masse||q.wund||q.griff)raeume(a,b);
  if(Math.abs(a.x-cx)>hw||Math.abs(a.y-30-cy)>hh)continue;/* wer angetippt ist, kommt immer zuerst */L.push([a.id===wahl?-1:Math.hypot(a.x-cx,(a.y-cy)*1.3)*(q.voll?.75:1),a,q])}
 // Ganz gemalt wird paarweise: ein Mann und wer mit ihm kämpft, von der Mitte des Bilds nach außen
 const V=new Set();if(!fernB){L.sort((p,q)=>p[0]-q[0]);const nach=new Map(L.map(x=>[x[1].id,x[1]]));for(const[,a]of L){if(V.size>=S.voll)break;if(V.has(a)||a.g.dead||a.down||Math.abs(a.x-cx)>hw-130||Math.abs(a.y-30-cy)>hh-170)continue;const g=nach.get(a.target&&a.target.id||a.target);V.add(a);if(g&&Math.hypot(g.x-a.x,g.y-a.y)<140)V.add(g)}}
 for(const[,a,q]of L){const v=V.has(a);if(v===q.voll){q.weg=0;continue}/* zurück erst nach dem Schlag, spätestens nach einer Sekunde */if(!v){q.weg=q.weg||t;if((schlaegt(a)||t-q.seit<HALTE)&&t-q.weg<1&&t>=q.weg)continue}q.voll=v;q.seit=t;q.weg=0}
 if(!M.renderTest)C.sammel(L.map(x=>x[1]).filter(a=>!a.down&&!a.g.dead&&!M.battleHidden?.(a)),scale)}
const voll=a=>alle||holen(a).voll;
// Über 60 Leute, weit weg: einfache Figur? grob heißt: auch wenn er verletzt ist
const grob=a=>!alle&&masse&&mensch(a)&&holen(a).grob;
// Über 60 Leute: malt arena.js ihn gerade als einfache Figur?
const klein=a=>leute>MASSE&&!alle&&(mensch(a)?!!holen(a).klein:fernB);
// Haltungen je Sekunde für liveCache, 0 = wie bisher
function takt(a){const fern=fernB;if(alle||!mensch(a)||(a.draggedBy||a.grabbedBy)&&!fern/* FS55: Gezogene schleifen nah in jedem Bild, weit weg genügt das mitbewegte Bild */)return 0;const q=holen(a);if(klein(a)&&!q.griff&&(!q.wund||q.grob)||!fern&&q.voll)return 0;const S=STUFEN[nr()];return fern?S.fern:S.nah}
// Was sofort ein neues Bild braucht: Ausholen, Schwung, Treffer
const kenn=a=>'|'+(a.wind>0?1:0)+(a.swing>0?1:0)+(a.pendingStrike?1:0)+(a.block?1:0)+(a.stagger>0?1:0);

// Halbe Breite seines Felds im gemeinsamen Bild, mit ausgestreckter Waffe
const breit=a=>N.kern.spitze(M.weapon(a))>48?150:115;

// ══════ Einfache Figur: vereinfachte Bewegung ══════ [Hand x, y, Winkel, Vorlage]: ausgeholt, im Treffer, ausgeschwungen
const HIEB={thrust:[[-3,-40,-.05,-2],[27,-46,0,8],[16,-44,.1,4]],slash:[[-5,-60,-2.3,-3],[24,-45,.35,7],[15,-31,1.05,5]],overhead:[[0,-71,-2.5,-4],[21,-42,.6,9],[15,-29,1.15,8]],spin:[[-15,-45,-2.7,-2],[25,-45,.1,5],[8,-34,1,3]]},TR=.55;
const mix=(p,q,u)=>p.map((v,i)=>v+(q[i]-v)*u);
// o = {h, other, ang, bend}: Haltung von heute, wird überschrieben. moving, w, progress wie in arena.js
function einfach(a,o,w,progress){const q=holen(a),t=jetzt,dt=t-q.t;let P=[o.h.x,o.h.y,o.ang,o.bend,o.other.x,o.other.y];
 if(!w.ammo&&(a.wind>0||a.swing>0)&&a.swingKind!=='shoot'){const K=HIEB[a.wind>0?a.technique:a.swingKind]||HIEB.slash,k=a.wind>0?mix([14,-47,-.9,1],K[0],sanft((1-a.wind/(a.windMax||.35))*1.5)):progress<TR?mix(K[0],K[1],(progress/TR)**2):mix(K[1],K[2],sanft((progress-TR)/(1-TR)));P[0]=k[0];P[1]=k[1];P[2]=k[2];P[3]=k[3]}
 else if(!(a.moveSpeed>5))P[3]+=Math.sin(t*2.6+q.los*6.3)*.9;/* Gewicht von Fuß zu Fuß */
 if(a.hit>0||a.stagger>0){const u=kl(Math.max((a.hit||0)*6,(a.stagger||0)/(a.staggerMax||.6)),0,1);P[3]-=7*u;P[5]+=6*u;P[4]+=4*u}
 if(q.P&&dt>=0&&dt<.3){const u=1-Math.exp(-dt*26);for(let i=0;i<6;i++)P[i]=q.P[i]+(P[i]-q.P[i])*u}q.P=P;q.t=t;
 o.h.x=P[0];o.h.y=P[1];o.ang=P[2];o.bend=P[3];o.other.x=P[4];o.other.y=P[5];return o}
// Wie weit liegt er? 0 steht, 1 liegt. Fallen wird immer schneller und federt kurz nach, Aufstehen geht weich
function sturz(a){if(a.g.dead||a.down){const q=holen(a);if(q.lag===undefined)q.lag=jetzt-.001;const u=(jetzt-q.lag)/.32;return q.stand?1:u<1&&u>=0?Math.max(q.fall||0,u*u):1}
 const q=holen(a);q.lag=undefined;q.fall=0;if(!(a.fallTimer>0))return 0;const weg=(a.fallDuration||2.1)-a.fallTimer,auf=a.riseDuration||1.25;q.fall=a.fallTimer<auf?1-sanft(1-a.fallTimer/auf):weg<.32?(weg/.32)**2:weg<.5?1-.07*Math.sin((weg-.32)/.18*Math.PI):1;return q.fall}

// ══════ Bildrate ══════ gap = Abstand der Bilder, cost = Rechenzeit eines Bilds in ms
let last=0,abst=16.7,schlecht=0,gut=0,hochAb=-1e9,warte=4,ruhe=0;
function miss(t,gap,cost,aus){if(aus||!(gap>0)||gap>2000||!M.s.battle)return;gap=Math.min(gap,400);const dt=gap/1000;last+=(cost-last)*Math.min(1,gap/300);abst+=(gap-abst)*Math.min(1,gap/400);ruhe-=dt;if(ruhe>0||fest>=0)return;
 // zu langsam: unter 24 Bilder je Sekunde, und es liegt an der eigenen Rechenzeit
 const zu=last>(stufe?32:24)||abst>1000/24&&last>abst*.5,luft=last<(stufe>1?20:12)&&abst<1000/27;schlecht=zu?schlecht+dt:Math.max(0,schlecht-dt*.5);gut=luft?gut+dt:0;
 const geh=(n,w)=>{stufe=n;schlecht=gut=0;ruhe=1;LOG.push([Math.round(t),n,w+' '+last.toFixed(1)+' ms, '+Math.round(1000/abst)+' Bilder']);if(LOG.length>30)LOG.shift()};
 if(schlecht>.7&&stufe<STUFEN.length-1){if(t-hochAb<8000)warte=Math.min(120,warte*2.5);geh(stufe+1,'zurück')}
 else if(gut>=warte&&stufe>0){hochAb=t;geh(stufe-1,'hoch')}
 else if(!zu&&gut>60)warte=4}
N.menge={gilt:b=>!!b&&b.id===kampf,get fern(){return fernB},vor,voll,klein,grob,takt,kenn,breit,einfach,sturz,miss,STUFEN,get fest(){return fest},set fest(v){fest=v},stand:()=>({stufe:nr(),leute,fern:fernB,masse,alle,ms:+last.toFixed(1),bilder:Math.round(1000/abst),warte,log:LOG.slice()})};
})();
