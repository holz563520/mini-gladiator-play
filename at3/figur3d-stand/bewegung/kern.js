// WAS DIE DATEI TUT: BF2 (BEWEGUNG3D_FAHRPLAN.md): Bewegungskern für 3D (KD_BEWEGUNG). Die Bewegung führt, die Physik antwortet. Plant im Kampf den ganzen Körper: Weg, Gewicht, Höhe, Drehung und jeden Schritt im Voraus, wählt die passende Bewegung und blendet weich über. muskeln.js zieht den Körper mit begrenzter Kraft an diesen Plan. Klinge, Treffer und Schaden bleiben Physik.
// Zahlen: kampf-werte.js (fuehrung). Reine Rechnung ohne Bild, Uhr und Zufall. DIESE DATEI ÄNDERT NUR BF2 ODER EINE NACHBESSERUNG DAVON.
//
// ══════ SO MELDEST DU EINE BEWEGUNG AN ══════ eigene Datei prototypes/figur3d/bewegung/<name>.js, auch in Unterordnern, sie wird von selbst geladen (Node: lade(), Browser: tools/bf-teile.cjs). Eine neue SCHLAGART anmelden: Anleitung oben in kampf.js. Muster:
//   (function(W){'use strict';const B=typeof module==='object'&&module.exports?require('./kern.js'):W.KD_BEWEGUNG;W.KD_BEWEGUNG=B;
//   const K=[[0,{…Haltung…}],[180,{…ausgeholt…}],[400,{…Treffer…}],[700,{…ausgelaufen…}]];
//   W.KD_BEWEGUNG.zug('hieb',{rang:21,weich:.14,gilt:z=>z.schlag&&z.schlag.art==='slash'?z.tat.nr:false,haltung:z=>B.kurve(K,z.schlag.ms/z.schlag.hit*400,{becken:70,huefte:70,brust:35})});
//   })(typeof self!=='undefined'?self:globalThis);
//
//   gilt(z)      → false (gilt gerade nicht) oder ein Schlüssel (Zahl, Wort). Ändert sich der Schlüssel, beginnt die Bewegung neu
//   haltung(z,g) → Haltung für diesen Augenblick. g = die Haltung, die sonst gälte. Was du weglässt, bleibt wie in g. null = g
//   weg(z,F)     freiwillig: wohin er geht. F.ziel=[x,z] (Welt), F.tempo (Punkte je Sekunde), F.zieht (wie hart), F.eile=true (hastige Schritte) oder F.ausfall([x,z],Sekunden). Nie Füße von Hand setzen, das macht der Schrittplan
//   rang         höhere Zahl gewinnt. Vorschlag: Stehen 5 · Gehen 8 · Gesten 12 · Schlag, Block, Ausweichen 20 bis 25 · Getroffen 30 · Ende 40. Ohne angemeldete Bewegung gilt, was kampf.js aus FS20 und FS30 baut
//   weich        Sekunden zum Überblenden am Anfang (Vorgabe .16). Weicher heißt nicht schöner: nur der Übergang wird weich, die Bewegung selbst nie geglättet
//   Zielen       In den letzten 28 % vor dem Treffer führt kampf.js die Waffenhand von selbst dorthin, wo die Klinge die Stelle trifft. trefferKlinge = Lage der Klinge im Treffpunkt [x,y,z,w], falls sie anders ist als in FS20. zielt:false schaltet das Zielen aus
//
// ══════ RENNEN (BF2-13) ══════ zweite Gangart mit Flugphase. In weg(z,F) in JEDEM Bild setzen: F.ziel=[x,z] weit voraus und F.rennt={takt, flug, weite}. Ohne F.rennt bleibt alles beim Schrittplan (Test: tests/bf2-13.cjs)
//   takt   Sekunden von Fuß zu Fuß · flug davon Sekunden ganz in der Luft · weite Punkte von Fuß zu Fuß. Tempo = weite/takt, F.tempo zählt hier nicht. Wie in 2D: F.rennt=B.rennwerte(tempo), Laufen rund 107, Sprint rund 150 Punkte je Sekunde (in 2D 122 und 170)
//   freiwillig dazu (Vorgaben: RENNT unten): vorn Anteil des Bodenwegs vor dem Becken · steigt Anteil der Flugzeit nach oben · frueh, federt tiefster Punkt und Einsinken beim Aufsetzen · tiefer Becken tiefer · ferse so hoch schwingt sie hinten · reicht so weit greift das Bein · breit Fuß neben der Mitte · rollt wie weit er über den Ballen abrollt
//   Er läuft los, sobald beide Füße stehen, und wird mit jedem Schritt schneller. Lässt du F.rennt weg, läuft er in ein bis drei Schritten aus und geht ohne Ruck in den Schrittplan über
//   Ablesen: F.renntGerade = null oder {phase 0 rechter Fuß setzt auf, .5 linker, fuss der trägt oder zuletzt trug (0 rechts), fliegt, tempo}. Danach richten sich Arme und Oberkörper. gilt() muss auch gelten, solange F.renntGerade da ist, sonst fehlt beim Auslaufen die Haltung
//   Aus der Haltung zählen Drehungen, Arme und Klinge. tief, gewicht und huefte gelten im Rennen nicht, dafür tiefer in F.rennt. Beispiel: probe/rennen.js
//
// ══════ HALTUNG ══════ Maße in Figurenpunkten (42,3 = ein Meter), Winkel im Bogenmaß. Achsen des Mannes: x zu seiner LINKEN, y nach UNTEN, z nach VORN (zum Gegner)
//   tief              so viel tiefer in den Knien als gestreckt (0 bis 9)
//   gewicht           Anteil auf dem vorderen Fuß, .5 = gleich verteilt
//   huefte [x,z]      Becken neben seinem Platz: nach links, nach vorn
//   becken [g,n,k]    Drehung nach links, Neigung nach vorn, Kippen zur linken Seite, gegen die Blickrichtung
//   brust  [g,n,k]    dasselbe, aber gegen das Becken (so läuft die Kraft vom Becken in die Schulter)
//   kopf   [g,n,k]    dasselbe gegen die Brust. Er soll zum Gegner schauen, also dreht er gegen Becken und Brust zurück
//   handR, handL      Ort der Faust von der Mitte der Brust aus, in den Achsen des Mannes (dreht nicht mit der Brust mit)
//   polR, polL        wohin der Ellbogen zeigt, in den Achsen der Brust
//   klinge            Drehung [x,y,z,w] in den Achsen des Mannes: y läuft die Klinge entlang, x zeigt zur Schneide (Hilfe: KD4KAMPF.lageKlinge)
// z = {M, KA, tat (was er tut, oder null), schlag {art, i Ausführung, ms, hit Treffpunkt, tempo} oder null, block, weg (Name des Ausweichens), dt, seit Sekunden seit Beginn, stufe 1 bis 10, u = 0 bis 1 dasselbe, weite Abstand zum Gegner, F Führung (F.lauf Tempo, F.vorw 1 vorwärts bis −1 rückwärts, F.luft Füße in der Luft, F.halt 0 bis 1), wurf()}
// Hilfen: kurve(K, ms, voran) weiche Kurve durch Schlüsselbilder, voran = {Feld: ms}, so viel eher kommt es · mische(a, b, u) · Könnerstufe: Werte mit z.u zwischen Tölpel und Legende mischen, nie nur schneller machen
//
// ══════ FÜHRUNG ══════ F=Fuehrung(M,KA). Füße: s 0 = rechts (vorn, Waffenseite), 1 = links (hinten). Ein Fuß steht fest, bis er dran ist. Er hebt sich erst, wenn das Becken ihm voraus ist, und landet davor. So entstehen „Schritt, nachziehen, stehen“ beim Lauern und Gehen auf weitem Weg aus derselben Regel, in jeder Richtung.
//   Treffer und Stoß: F.stoss(richtung, wucht) macht die getroffene Gegend weich, der Körper gibt nach, der Plan rückt nach und er findet zurück. Alles dazu (F.nach) steht oben in nachgeben.js.
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,P=node?require('../physik.js'):W.KD3PHYSIK,{qm,qk,qr,qv,qs,qn,qd}=P,SV=[-1,1],zw=(a,b,u)=>a+(b-a)*u;
const{T,lies,cl,ein,RAD}=P;
const sanft=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
// ══════ Bewegungen ══════
const zuege=new Map();let reihe=[];const ordnen=()=>{reihe=[...zuege.values()].sort((a,b)=>(b.rang||0)-(a.rang||0)||(a.id<b.id?-1:1))};
function zug(id,def){if(!id||!def||!def.gilt||!def.haltung)throw Error('Bewegung '+id+': gilt und haltung fehlen');zuege.set(id,{...def,id});ordnen();return true}
const ohne=id=>{zuege.delete(id);ordnen()};
// ══════ Schlagarten (BF2-3a) ══════ Anleitung oben in kampf.js. Hier steht nur die Liste. Wer eigene Schlüsselbilder mitgibt (bahn[…].K), bekommt daraus von selbst eine Bewegung mit Rang 19, jede richtige Bewegung (Rang 20 bis 25) geht ihr vor
const arten=new Map(),STATT=new Map()/* BF2-3c: 'axe slash' → 'axt-hieb' */,statt=(art,waffe)=>{const n=STATT.get(waffe+' '+art);return n&&arten.has(n)?n:art},GRUND=['slash','thrust','overhead','spin','faust','koerper'];
function schlagart(name,def){const f=t=>{throw Error('Schlagart '+name+': '+t)};if(!name||!def)f('Name oder Angaben fehlen');if(['slash','thrust','overhead','spin','faust','boden'].includes(name))f('der Name gehört kampf.js, nimm einen eigenen');if(!GRUND.includes(def.wie))f('wie muss eines sein von '+GRUND.join(', '));const Z=def.trifft;if(!Z)f('trifft fehlt');if(Z.teil?!Z.waffe||!Z.stelle||!Z.ort:def.wie==='faust'||def.wie==='koerper')f('trifft braucht teil, ort, waffe und stelle');if(def.wie==='koerper'&&!(def.abstand&&def.ausfall!=null&&def.bahn))f('wie koerper braucht abstand, ausfall und bahn');if(def.wie==='faust'&&!/^unterarm/.test(Z.teil))f('wie faust schlägt mit dem unterarm');
 for(const b of def.bahn||[])if(b.K&&!(b.hit>0))f('bahn mit K braucht hit');arten.set(name,{...def,name});if(def.statt)for(const w of def.waffen||[])STATT.set(w+' '+def.statt,name);const id='bahn:'+name;if((def.bahn||[]).some(b=>b.K)){const von=z=>def.bahn[z.schlag.i%def.bahn.length];zug(id,{rang:19,weich:.12,gilt:z=>z.schlag&&z.schlag.art===name&&von(z).K?z.tat.nr:false,haltung:z=>kurve(von(z).K,z.schlag.ms,von(z).voran)})}else if(zuege.has(id))ohne(id);return true}
// Alle Felder einer Haltung: Name → Zahl der Werte. klinge ist eine Drehung [x,y,z,w] und läuft eigens
const FELD={tief:1,gewicht:1,huefte:2,becken:3,brust:3,kopf:3,handR:3,handL:3,polR:3,polL:3},NAMEN=Object.keys(FELD);
const werte=(h,k)=>FELD[k]===1?[h[k]]:h[k];
// Monotone Kurve durch Schlüsselbilder [[ms, Haltung], …]: läuft durch jedes Bild und nie darüber hinaus. voran (ms) je Feld: Hüfte vor Schulter vor Arm (N5)
const FERTIG=new WeakMap();
function bereite(K){const F=[...NAMEN,'klinge'].filter(k=>K.every(q=>q[1][k]!==undefined)),R={};for(const k of F){const V=K.map(q=>k==='klinge'?q[1][k].slice():werte(q[1],k));if(k==='klinge')for(let i=1;i<V.length;i++)if(V[i].reduce((a,v,c)=>a+v*V[i-1][c],0)<0)V[i]=V[i].map(v=>-v);const S=V.map(v=>v.map(()=>0));for(let j=1;j<K.length-1;j++)for(let c=0;c<V[0].length;c++){const a=(V[j][c]-V[j-1][c])/(K[j][0]-K[j-1][0]),b=(V[j+1][c]-V[j][c])/(K[j+1][0]-K[j][0]);S[j][c]=a*b<=0?0:2*a*b/(a+b)}R[k]={V,S}}FERTIG.set(K,R);return R}
function kurve(K,ms,voran){const R=FERTIG.get(K)||bereite(K),n=K.length,o={};for(const k in R){const t=cl(ms+(voran&&voran[k]||0),K[0][0],K[n-1][0]),{V,S}=R[k];let i=0;while(i<n-2&&K[i+1][0]<=t)i++;const h=K[i+1][0]-K[i][0],x=(t-K[i][0])/h,x2=x*x,x3=x2*x,w=V[i].map((v,c)=>v*(2*x3-3*x2+1)+S[i][c]*h*(x3-2*x2+x)+V[i+1][c]*(3*x2-2*x3)+S[i+1][c]*h*(x3-x2));o[k]=k==='klinge'?qn(w):FELD[k]===1?w[0]:w}return o}
const mische=(a,b,u)=>{const o={...a};for(const k in b){if(a[k]===undefined){o[k]=b[k];continue}o[k]=k==='klinge'?qs(a[k],b[k],u):Array.isArray(b[k])?a[k].map((v,i)=>v+(b[k][i]-v)*u):typeof b[k]==='number'?a[k]+(b[k]-a[k])*u:b[k]}return o};
// Kanäle je Mann: Jeder Wert merkt sich, wo er war und wie schnell. Wechselt die Quelle, geht es genau dort weiter, der Rest klingt weich ab. Solange die Quelle dieselbe bleibt, wird NICHTS geglättet
function Kanaele(){const C={},Q={ist:null,vq:null,rest:[0,0,0],rv:[0,0,0],war:null};let quelle=null,seit=0,weich=.16;
 const klingt=(o,v,dt)=>{/* kritisch gedämpft: der Rest geht ohne Überschwingen auf 0 */const w=5.2/weich,a=(v+w*o)*dt,e=Math.exp(-w*dt);return[(o+a)*e,(v-w*a)*e]};
 return{seit:()=>seit,lauf(q,dauer,h,dt){const neu=quelle!==null&&q!==quelle;seit=q===quelle?seit+dt:0;if(neu||quelle===null)weich=Math.max(.05,dauer);quelle=q;const o={};
  for(const k of NAMEN){const z=werte(h,k),c=C[k]||(C[k]={ist:null,v:z.map(()=>0),o:z.map(()=>0),ov:z.map(()=>0),war:z});for(let i=0;i<z.length;i++){if(neu){c.o[i]=c.ist[i]+c.v[i]*dt-z[i];c.ov[i]=c.v[i]}else if(c.ist)[c.o[i],c.ov[i]]=klingt(c.o[i],c.ov[i],dt)}const y=z.map((v,i)=>v+c.o[i]);if(c.ist)c.v=y.map((v,i)=>(v-c.ist[i])/dt);c.ist=y;o[k]=FELD[k]===1?y[0]:y}
  if(h.klinge){const z=h.klinge;if(neu&&Q.ist){Q.rest=qr(qm(Q.ist,qk(z)));Q.rv=[0,0,0]}else for(let i=0;i<3;i++)[Q.rest[i],Q.rv[i]]=klingt(Q.rest[i],Q.rv[i],dt);Q.ist=qn(qm(qv(Q.rest),z));o.klinge=Q.ist}return o},
  leer(){quelle=null;for(const k in C)delete C[k];Q.ist=null;Q.rest=[0,0,0]}}}
// Wählt für diesen Augenblick die Bewegung mit dem höchsten Rang. grund = Haltung aus kampf.js (Wache, Schlag, Block, Ausweichen), gq = ihr Schlüssel
function waehle(KA,z,grund,gq,gweich){const n=KA.kanal;let q=null,key=null;for(const d of reihe){const k=d.gilt(z);if(k!==false&&k!=null){q=d;key=k===true?0:k;break}}const id=q?q.id+'|'+key:gq;if(KA.zugId!==id){KA.zugId=id;KA.zugSeit=0}else KA.zugSeit+=z.dt;KA.zug=q;if(!q)return n.lauf(id,gweich,grund,z.dt);z.seit=KA.zugSeit;const h=q.haltung(z,grund);const hz=z.zielt&&z.zielt.s?'handL':'handR';/* BF2-3a: die Hand, die schlägt */if(h&&h[hz]&&z.zielt&&q.zielt!==false){/* kurz vor dem Treffer führt kampf.js die Hand so, dass die Klinge die Stelle wirklich erreicht */const e=z.zielt.e;h[hz]=h[hz].map((v,i)=>v+cl(z.zielt.hand[i]-v,-26,26)*e)}if(h&&z.richte&&q.zielt!==false){const g=mische(grund,h,1);z.richte(g);return n.lauf(id,q.weich??.16,g,z.dt)}/* BF2-3b: Kopf, Schild */return n.lauf(id,q.weich??.16,h?mische(grund,h,1):grund,z.dt)}

/*RN<*/ // ══════ Rennen (BF2-13) ══════ alle Zahlen des Unterbaus, Vorschläge. Was zu einer Bewegung gehört (Takt, Flug, Weite), gibt sie selbst mit F.rennt vor
const RENNEN={aus:36,ausTief:2.4,ausHinten:7,ausFlug:-.035/* beim Auslaufen: bis auf dieses Tempo bremst er, so lange (s) stehen dann beide Füße */,zieht:330,bremst:300/* Punkte je s², nur solange ein Fuß steht */,flugAb:.3/* ab diesem Teil des Tempos hebt er ab */,hinten:[5,14.5],vorn:[4,9.5]/* so weit hinter und vor dem Becken steht der Fuß höchstens */,steht:[.07,.42],hoch:-29.5/* Höhe des Beckens im Abdruck */,hocke:23.5,mehr:70,druck:32,folgt:9,lohnt:25,dreht:3.6,quer:9,loest:.13,klingt:9,kraft:6e4,kippt:400,beine:[.6,.6],hebel:.45,
 Q:[0,.2,.38,.6,.86,1],X:[0,-1.1,-.65,.45,1.06,0],Y:[0,-.78,-1,-.66,-.2,0],Z:[.62,.9,.6,.05,-.12,-.06],SQ:[0,.2,.5,.75,1,1.01],SZ:[0,0,.06,.3,.62,.63]};
// Kurve durch Stützpunkte wie in kampflauf.js (2D-Lauf): kein Knick, kein Sprung
const zieht6=(Q,W,s0,s1,q)=>{const n=Q.length;let i=0;while(i<n-2&&q>Q[i+1])i++;const d=Q[i+1]-Q[i],u=(q-Q[i])/d,g=i?(W[i+1]-W[i-1])/(Q[i+1]-Q[i-1]):s0,h=i<n-2?(W[i+2]-W[i])/(Q[i+2]-Q[i]):s1,u2=u*u,u3=u2*u;return W[i]*(2*u3-3*u2+1)+g*d*(u3-2*u2+u)+W[i+1]*(3*u2-2*u3)+h*d*(u3-u2)};
// Takt, Flug und Weite wie im 2D-Lauf (kampflauf.js, schritt) für ein Tempo in 3D-Punkten je Sekunde (Laufen rund 107, Sprint rund 150). In 3D ist die Schwerkraft ein Drittel größer, darum fliegt er etwas kürzer
function rennwerte(tempo){const v=cl(tempo,30,230)*1.14,L=[[45,.08],[90,.152],[125,.178],[160,.182],[230,.176]];let i=0;while(i<3&&v>L[i+1][0])i++;const fl=L[i][1]+(L[i+1][1]-L[i][1])*cl((v-L[i][0])/(L[i+1][0]-L[i][0]),0,1),takt=(33+.48*v)/v/2;return{takt,flug:fl*.86,weite:cl(tempo,30,230)*takt}}
const RENNT={vorn:.35,steigt:.4,frueh:.32,federt:.5,tiefer:0,ferse:10,reicht:13.5,breit:3,rollt:1};
/*>RN*/
// ══════ Führung ══════ der Plan von Becken, Gewicht, Höhe, Drehung und Füßen
function Fuehrung(M,KA){const K=M.K,WK=M.werk,A=KA.werte.fuehrung,u=KA.u,st=L=>zw(L[0],L[1],u),b=1-u,quint=x=>{x=cl(x,0,1);return x*x*x*(10+x*(-15+6*x))};
 const F={bein:[1,1],da:false,halt:0,r:[0,0],v:[0,0],ziel:[0,0],tempo:40,zieht:200,blick:M.blick,dreht:0,luft:[null,null],eile:0,geht:0,plan:null,stolper:0,schritte:0,puls:[0,0],taumelt:0,lauf:0,vorw:0,fehlt:0};
 let h=-28,hv=0,quer=0,qv=0,lv=[0,0],zo=[0,0],zv=[0,0],ease=null,letzt=1,seitAuf=9,seitTritt=9,last=[0,0];
 const vor=()=>[Math.sin(M.blick),Math.cos(M.blick)],li=()=>[Math.cos(M.blick),-Math.sin(M.blick)];
 const fuss=s=>{const a=K.anker[s];return a?a.ort:WK.knoechel(s)};
 // Platz des Fußes im Stand, wenn das Becken bei r ist. Beim Gehen auf weitem Weg rücken die Füße zusammen
 const platz=(s,r,w=M.blick)=>{const v=[Math.sin(w),Math.cos(w)],l=[Math.cos(w),-Math.sin(w)],g=1-.72*F.geht,f=(s?-1:1)*st(A.breit)*g-1.2,q=SV[s]*zw(st(A.quer),3.6,F.geht);return[r[0]+v[0]*f+l[0]*q,0,r[1]+v[1]*f+l[1]*q]};
 const dreh=s=>M.blick+KA.werte.stand.dreh[s]*RAD*(1-.7*F.geht);
 // Der freie Fuß geht nie weiter weg, als das Bein lang ist. Gerechnet vom geplanten Becken, nicht vom wirklichen, sonst schaukeln Fuß und Becken einander auf
 const reicht=(s,p)=>{const o=F.plan?F.plan.be:lies.bezug(K,T.becken),l=li(),h=[o[0]+l[0]*SV[s]*4.9,o[1]+.6,o[2]+l[1]*SV[s]*4.9],d=[p[0]-h[0],p[1]-h[1],p[2]-h[2]],w=Math.hypot(...d);if(w<=29.7)return p;const y=Math.min(d[1],29.5),q=Math.min(1,Math.sqrt(Math.max(0,29.7*29.7-y*y))/(Math.hypot(d[0],d[2])||1));return[h[0]+d[0]*q,h[1]+y,h[2]+d[2]*q]};
 const neigung=q=>Math.asin(cl(qd(q,[0,0,1])[1],-1,1));
 F.platz=platz;/* stehen beide Füße, wo sie im Stand hingehören? */F.fest=()=>!F.luft[0]&&!F.luft[1]&&[0,1].every(s=>{const o=fuss(s),z=platz(s,F.r);return Math.hypot(o[0]-z[0],o[2]-z[2])<8});
 F.weg=()=>{/*RN<*/F.rennAb();/*>RN*/F.da=false;F.luft=[null,null];ease=null;F.plan=null;F.halt=0;NG.leer();M.fg=null};
 // aus dem wirklichen Stand übernehmen: nichts springt
 F.an=()=>{const be=lies.bezug(K,T.becken);F.da=true;F.halt=Math.max(F.halt,.25);F.r=[be[0],be[2]];F.v=[K.V[0]*.7,K.V[2]*.7];F.ziel=F.r.slice();h=be[1];hv=0;F.dreht=0;F.luft=[null,null];ease=null;quer=0;qv=0;lv=[0,0];zo=[0,0];zv=[0,0];last=[0,0];F.puls=[0,0];seitAuf=9;F.geht=0;F.taumelt=0;for(let s=0;s<2;s++)if(!K.anker[s]){const k=WK.knoechel(s);WK.steh(s,[k[0],0,k[2]],WK.gier(s))}F.plan=null};
 F.ausfall=(z,t)=>{ease={von:F.r.slice(),zu:z.slice(),t:0,d:Math.max(.1,t),v0:F.v.slice(),fuss:false}};
 F.imAusfall=()=>!!ease;
 // Treffer oder Stoß (BF3): rechnet nachgeben.js. bricht = der Ausfallschritt ist abgebrochen
 const NG=(node?require('./nachgeben.js'):W.KD_NACHGEBEN).Nachgeben(M,KA,F);F.nach=NG;F.stoss=NG.stoss;F.bricht=()=>{ease=null};
 F.sackt=v=>{hv+=v};
 const hebe=(s,zu,d,o={})=>{const ab=WK.abdruck(s);F.luft[s]={roll:ab.neig,von:ab.p,zu,t:0,d,g0:WK.gier(s),g1:o.dreh??dreh(s),hub:o.hub??st(A.hub),...o};K.anker[s]=null;letzt=s;seitTritt=0;F.schritte++};
 /* BF2-3b: Ein Fuß tritt. weg(q)=>{p:[x,y,z] Knöchel in der Welt, dreh, neig, hoechst} oder null: dann setzt er ihn wieder unter sich. false = geht gerade nicht, ein Fuß ist schon in der Luft */F.tritt=(s,weg)=>{if(F.luft[0]||F.luft[1]||!K.anker[1-s])return false;hebe(s,WK.knoechel(s),9,{tritt:weg});if(ease)ease.fuss=true;return true};
/*RN<*/ // ══════ Rennen (BF2-13) ══════ zweite Gangart, Anleitung oben. Ein Fuß drückt ab, dann trägt ihn niemand: K.rumpf fehlt ohne stehenden Fuß (muskeln.js), der Körper fliegt also wirklich frei. Hier wird im Flug nur mitgelesen, geplant wird erst wieder ab dem Aufsetzen, genau aus der Lage und mit dem Tempo, die er dann hat
  F.kern=()=>API;/* der Kern, der diesen Mann wirklich führt: in der Testseite ist die Datei zweimal geladen */let RN=null;const RB=RENNEN,laengs=(p,q)=>(p[0]-q[0])*RN.ri[0]+(p[p.length-1]-q[1])*RN.ri[1];
  const soll=()=>{const W=F.rennt,L=RN.lahm;if(W)RN.W={...RENNT,...W,tempo:W.weite/W.takt};const w=RN.W,z=W?w.tempo*L:Math.min(w.tempo,RB.aus);RN.vz=Math.min(z,Math.sqrt(2*RB.bremst*Math.max(0,RN.rest)));return w};
  // so viel Flug gibt es bei diesem Tempo: beim Anlaufen wächst er, beim Auslaufen verschwindet er
  const flugBei=(w,v)=>RN.aus&&v<RB.aus*1.25?RB.ausFlug:w.flug*sanft((v-w.tempo*RB.flugAb)/(w.tempo*(1-RB.flugAb)));
  const ziehe=(v,dt)=>v+cl(RN.vz-v,-RB.bremst*dt,Math.max(F.zieht,RB.zieht)*dt);
  const stehtAuf=s=>{/* Fuß s trägt jetzt: So lange steht er, so tief federt er, so schnell drückt er ab */const w=soll(),lang=v=>RN.aus?1-sanft((v-RB.aus)/30):0/* 1 = gleich geht er wieder: tiefer und kürzer, so weit reicht das Bein im Schritt */,r0=laengs(fuss(s),RN.p);let v=RN.v[0]*RN.ri[0]+RN.v[1]*RN.ri[1],r=r0,t=0;const hin=v=>{const f=flugBei(w,v);return cl((1-w.vorn)*v*(w.takt-f),RB.hinten[0],zw(RB.hinten[1],RB.ausHinten,lang(v)))};while(t<RB.steht[1]&&(r>-hin(v)||t<RB.steht[0])){v=ziehe(v,dt0);r-=v*dt0;t+=dt0}
   const f=flugBei(w,v),g=M.WE.welt.schwere,fl=Math.max(0,f),auf=g*fl*w.steigt,ab=auf+(fl>.02?RN.mehr[s]*Math.min(1,fl/.12):0),tief=t*w.frueh,ende=RB.hoch+w.tiefer+RB.ausTief*lang(v),h0=h,v0=Math.max(0,hv);RN.s=s;RN.st={t:0,T:t,h0,v0:hv,tief,grund:Math.min(-RB.hocke,Math.max(ende+1.2,ende+ab*(t-tief)*RB.hebel,v0>5?h0+v0*tief*w.federt*.5:h0))/* so tief muss er, damit er sich bis zum Abdruck gleichmäßig hochdrücken kann */,ende,ab,auf};RN.flug=f;RN.soll=ende-auf*fl+g*fl*fl/2;F.fliegt=false;seitAuf=0};
  const hoeheR=q=>{const b=(u,d,y0,s0,y1,s1)=>{const u2=u*u,u3=u2*u;return[y0*(2*u3-3*u2+1)+s0*d*(u3-2*u2+u)+y1*(3*u2-2*u3)+s1*d*(u3-u2),(y0*(6*u2-6*u)+s0*d*(3*u2-4*u+1)+y1*(6*u-6*u2)+s1*d*(3*u2-2*u))/d]};return q.t<q.tief?b(q.t/q.tief,q.tief,q.h0,q.v0,q.grund,0):b(Math.min(1,(q.t-q.tief)/(q.T-q.tief)),q.T-q.tief,q.grund,0,q.ende,-q.ab)};
  // Der freie Fuß vom Becken aus: hinten hoch, unter dem Leib nach vorn, setzt im Zurückziehen auf. Die Linie ist die des 2D-Laufs (kampflauf.js, fuss)
  const schwung=(s,q)=>{const w=RN.W,v=Math.max(20,RN.v[0]*RN.ri[0]+RN.v[1]*RN.ri[1]),st=w.takt-Math.max(0,RN.flug),a=cl(w.vorn*v*st,RB.vorn[0],RB.vorn[1]),e=RN.von[s],mi=(a-e)/2,ha=(a+e)/2,k=sanft(v/w.tempo),weit=w.reicht*(.45+.55*k),S=2*w.takt-st,r=-v*S,X=RB.X.map((x,i)=>i===0?-ha:i===5?ha:i===1?-ha-1.6:i===4?ha+1.8:x*weit);
   return{x:mi+zieht6(RB.Q,X,r,r,q),y:Math.min(0,w.ferse*(.35+.65*k)*zieht6(RB.Q,RB.Y,-2.2,1,q)),n:zieht6(RB.Q,RB.Z,1.2,.4,q),l:SV[s]*(w.breit+1.3*Math.sin(Math.PI*q)**2)}};
  const hebtAb=s=>{const ab=WK.abdruck(s);RN.von[s]=cl(-laengs(ab.p,RN.p),-14,RB.hinten[1]+3);F.luft[s]={rennt:true,neu:true,q:0,t:0,d:.4,von:ab.p,zu:ab.p.slice(),roll:ab.neig,g0:WK.gier(s),g1:0,hub:0,lage:K.anker[s]?K.anker[s].q.slice():null};const z=schwung(s,0),l=[RN.ri[1],-RN.ri[0]],o=(ab.p[0]-RN.p[0])*l[0]+(ab.p[2]-RN.p[1])*l[1];F.luft[s].ab=[o-z.l,ab.p[1],ab.neig-z.n,laengs(ab.p,RN.p)-z.x];K.anker[s]=null;letzt=s;seitTritt=0;F.schritte++};
  const dt0=1/60;
  // Aufsetzen: ab hier führt wieder der Plan, und zwar genau aus der Lage, in der Becken, Brust und Kopf gerade sind. Der Unterschied klingt weich ab (rest in muskeln.js)
  const landet=be=>{const p=F.plan,r={t:0,be:[0,0,0]};for(const[k,i]of[['br',1],['ko',2]]){const o=lies.bezug(K,i),u=o.map((x,c)=>x-p[k][c]);r[k]=u.map((x,c)=>x-(be[c]-p.be[c]));p[k]=o}for(const[k,i]of[['qe',0],['qr',1],['qh',2]]){const o=lies.q(K,i);r[k]=qr(qm(o,qk(p[k])));p[k]=o}p.be=be.slice();F.rest=r;RN.p=[be[0],be[2]];h=be[1];if(RN.vy!=null)hv=RN.vy;RN.war=RN.vy=null};
  const rennAn=()=>{const be=F.plan?F.plan.be:lies.bezug(K,T.becken),a=F.plan&&F.plan.alt,d=[F.ziel[0]-be[0],F.ziel[1]-be[2]],n=Math.hypot(d[0],d[1]);if(n<RB.lohnt)return false;RN={p:[be[0],be[2]],v:a?[(be[0]-a.be[0])/dt0,(be[2]-a.be[2])/dt0]:F.v.slice(),ri:[d[0]/n,d[1]/n],rest:n,von:[0,0],mehr:[RB.druck,RB.druck],spaet:0,flug:0,lahm:1,ph:0,W:null,aus:false};ease=null;h=be[1];if(a)hv=(be[1]-a.be[1])/dt0;
   const s=laengs(fuss(0),RN.p)>=laengs(fuss(1),RN.p)?0:1;stehtAuf(s);hebtAb(1-s);RN.ph=s?.5:0;M.schwingt=()=>{RN.u=Math.min(1,RN.u+1/M.WE.zeit.teile);for(const s of[0,1]){const A=K.fuehre[s];if(A&&A.p0)A.p=A.p0.map((c,i)=>c+(A.p1[i]-c)*RN.u)}};return true};
  // zurück in den Schritt: beide Füße stehen, der Plan geht mit Ort und Tempo weiter, was der Schritt anders rechnet, klingt weich ab
  const rennAus=()=>{F.r=RN.p.slice();F.v=RN.v.slice();quer=qv=0;lv=[0,0];last=[0,0];zo=[0,0];zv=[0,0];seitAuf=9;F.geht=0;UE={o:null,v:null,p:RN.p.slice(),t:RN.v.slice()};RN=null;F.fliegt=false;F.renntGerade=null;M.schwingt=null};
  F.rennAb=()=>{RN=null;F.rennt=null;F.renntGerade=null;F.fliegt=false;UE=null;M.schwingt=null};
  let UE=null;const uebergang=(pb,dt)=>{const p=[pb[0],pb[2]];if(!UE.o){UE.o=[0,1].map(c=>UE.p[c]+UE.t[c]*dt-p[c]);UE.alt=p}else{if(!UE.v)UE.v=[0,1].map(c=>UE.t[c]-(p[c]-UE.alt[c])/dt);const w=RB.klingt;for(const c of[0,1]){const a=(UE.v[c]+w*UE.o[c])*dt,e=Math.exp(-w*dt);UE.v[c]=(UE.v[c]-w*a)*e;UE.o[c]=(UE.o[c]+a)*e}}pb[0]+=UE.o[0];pb[2]+=UE.o[1];if(UE.v&&Math.hypot(...UE.o)+Math.hypot(...UE.v)*.1<.01)UE=null;return pb};
  function rennen(dt,I){const be=lies.bezug(K,T.becken);F.taumelt=Math.max(0,F.taumelt-dt);seitAuf+=dt;seitTritt+=dt;NG.schritt(dt);RN.aus=!F.rennt;RN.lahm=(1-.45*Math.max(I.lahm[0],I.lahm[1]));
   // ── Richtung ── zum Ziel, der Körper schaut dorthin, wohin er rennt
   {const d=[F.ziel[0]-RN.p[0],F.ziel[1]-RN.p[1]],n=Math.hypot(d[0],d[1]);RN.rest=RN.aus?1e3:d[0]*RN.ri[0]+d[1]*RN.ri[1];if(n>30&&!RN.aus&&!F.fliegt){const w=Math.atan2(RN.ri[0],RN.ri[1]),z=ein(w+cl(ein(Math.atan2(d[0],d[1])-w),-RB.dreht*dt,RB.dreht*dt));RN.ri=[Math.sin(z),Math.cos(z)]}
    const w=RN.aus?F.blick:Math.atan2(RN.ri[0],RN.ri[1]),e=ein(w-M.blick);F.dreht+=cl(cl(e*8,-RB.dreht,RB.dreht)-F.dreht,-30*dt,30*dt);M.blick=ein(M.blick+F.dreht*dt)}
   const g=M.WE.welt.schwere,w=soll();let rest;
   if(F.fliegt){/* frei in der Luft: Der Plan fliegt die Wurfbahn ab dem Abdruck, das wirkliche Becken zieht ihn nur sanft nach. Hinge er ganz daran, schaukelten Beine und Becken einander auf */if(RN.war)RN.vy=(be[1]-RN.war)/dt+g*dt/2;RN.war=be[1];const q=RN.bahn,f=1-Math.exp(-RB.folgt*dt);for(let c=0;c<3;c++){const e=be[c]-q.p[c];q.p[c]+=e*f;q.v[c]+=e*f*RB.folgt*.25}h=q.p[1];RN.t+=dt;rest=Math.max(dt,RN.flug+RN.spaet-RN.t);F.fehlt=0}
   else{const f=F.plan?[be[0]-F.plan.be[0],be[2]-F.plan.be[2]]:[0,0],n=Math.hypot(f[0],f[1]);F.fehlt=n;if(n>A.rueckt[0])for(const c of[0,1])RN.p[c]+=f[c]*(1-A.rueckt[0]/n)*A.rueckt[1]*dt;rest=RN.st.T-RN.st.t+RN.flug+RN.spaet}
   // ── freier Fuß, der als nächster aufsetzt ──
   let traegt=0;const naechst=F.luft[0]&&F.luft[1]?1-RN.s:F.luft[0]?0:1;
   {const q=F.luft[naechst];if(q&&(q.q>=1||F.fliegt&&q.q>.8&&K.beruehrt[naechst?T.fussL:T.fussR]>.5)){const k=WK.abdruck(naechst).p;if(k[1]>-1.6||q.ueber>.1){/* er setzt auf und trägt sofort */const s=naechst;if(F.fliegt){const irrt=be[1]-RN.soll;/* flog er zu tief oder zu hoch, drückt er beim nächsten Mal anders ab */RN.mehr[1-s]=cl(RN.mehr[1-s]+irrt/Math.max(.1,RN.t)*.5,-10,RB.mehr);RN.spaet=cl(RN.spaet+(RN.t-RN.flug-RN.spaet)*.4,0,.05);landet(be)}
     WK.steh(s,[k[0],0,k[2]],WK.gier(s));const a=K.anker[s];a.r0=q.neig||0;F.luft[s]=null;const alt=K.anker[1-s];/* Auslaufen: beide Füße stehen, ab hier geht er */if(RN.aus&&alt&&RN.v[0]*RN.ri[0]+RN.v[1]*RN.ri[1]<RB.aus*1.3){rennAus();return null}stehtAuf(s);if(alt)hebtAb(1-s);RN.ph=s?.5:0;rest=RN.st.T+RN.flug+RN.spaet}}}
   // ── Becken ──
   let pb;if(F.fliegt){const q=RN.bahn;for(let c=0;c<3;c++)q.p[c]+=q.v[c]*dt+(c===1?g*dt*dt/2:0);q.v[1]+=g*dt;pb=q.p.slice();h=pb[1];hv=q.v[1];RN.v=[q.v[0],q.v[2]];RN.p=[pb[0],pb[2]]}
   else{const q=RN.st;let v=RN.v[0]*RN.ri[0]+RN.v[1]*RN.ri[1];const qx=RN.v[0]-v*RN.ri[0],qz=RN.v[1]-v*RN.ri[1],e=Math.exp(-RB.quer*dt);v=ziehe(v,dt);RN.v=[v*RN.ri[0]+qx*e,v*RN.ri[1]+qz*e];for(const c of[0,1])RN.p[c]+=RN.v[c]*dt;if(K.wand){const c=K.wand(RN.p[0],-30,RN.p[1],10);if(c){RN.p[0]+=c[0];RN.p[1]+=c[1]}}q.t+=dt;[h,hv]=hoeheR(q);pb=[RN.p[0],h,RN.p[1]];
    if(q.t>=q.T-1e-9&&RN.flug>0){/* Abdruck */hebtAb(RN.s);F.fliegt=true;RN.t=0;RN.bahn={p:pb.slice(),v:[RN.v[0],hv+q.ab-q.auf/* was die Beine beim Hochziehen kosten, ist weg */,RN.v[1]]}}}
   const P0=F.plan?{be:pb,qe:F.plan.qe}:null,li=[RN.ri[1],-RN.ri[0]];RN.u=0;
   // ── Füße ──
   for(let s=0;s<2;s++){const q=F.luft[s];
    if(q){const dt1=q.neu?0:dt;/* im Bild des Abdrucks ist er noch da, wo er stand */q.neu=false;q.t+=dt1;const T1=s===naechst||!F.luft[naechst]?rest:rest+w.takt;if(q.q>=1)q.ueber=(q.ueber||0)+dt;q.q=Math.min(1,q.q+(1-q.q)*Math.min(1,dt1/Math.max(dt,T1)));q.d=q.t+Math.max(.02,T1);
     const z=schwung(s,q.q),f=1-sanft(q.t/RB.loest),x=z.x+q.ab[3]*f-Math.min(5,(q.ueber||0)*F.lauf)/* er wartet auf den Boden: der Fuß zieht schon zurück */,l=z.l+q.ab[0]*f,neig=z.n+q.ab[2]*f;q.neig=neig;const p=[pb[0]+RN.ri[0]*x+li[0]*l,Math.min(0,z.y+q.ab[1]*f),pb[2]+RN.ri[1]*x+li[1]*l];q.zu=[p[0],0,p[2]];q.g1=M.blick+SV[s]*4*RAD;
     const hu=[pb[0]+li[0]*SV[s]*4.9,pb[1]+.6,pb[2]+li[1]*SV[s]*4.9],ho=neig>0?4.6*Math.sin(neig):0,vo=neig>0?2.9*Math.sin(neig)+4.6*(1-Math.cos(neig)):0/* mit gehobener Ferse sitzt der Knöchel höher und weiter vorn, erst von dort zählt die Länge des Beins */,d=[p[0]+Math.sin(q.g1)*vo-hu[0],p[1]-ho-hu[1],p[2]+Math.cos(q.g1)*vo-hu[2]],n=Math.hypot(...d),e=WK.sohle(s,n>30?p.map((c,i)=>c-d[i]*(1-30/n)):p,q.g0+ein(q.g1-q.g0)*sanft(q.t/.2),neig,P0,q.lage);q.lage=q.lage?qs(q.lage,e.q,1-Math.exp(-45*dt)):e.q;e.q=q.lage;e.hoechst=RB.kraft;e.weich=2e-7;e.gegen=true;e.whoechst=RB.kippt*42.3**2;e.p1=e.p;e.p0=q.p1||(b=>[b[0],b[1],b[2]])(lies.punkt(K,s?T.fussL:T.fussR,[0,2.9,4.6]));q.p1=e.p1;e.p=e.p0;K.fuehre[s]=e}
    else{const a=K.anker[s];if(a){/* abrollen: Ferse, Sohle, über den Ballen weg */const x=cl(RN.st.t/RN.st.T,0,1),z=Math.max(0,zieht6(RB.SQ,RB.SZ,0,1.2,x))*w.rollt,e=WK.sohle(s,a.ort,a.dreh,z,P0,a.q);if(a.sinkt>0){a.ende=e.p;a.endeQ=e.q}else{const f=1-Math.exp(-45*dt);a.q=qs(a.q,e.q,f);a.p=[e.p[0],a.p[1]+(e.p[1]-a.p[1])*f,e.p[2]];a.wweich=1e-7;a.whoechst=A.fussDreh*42.3**2}a.roll=neigung(a.q);traegt++}}}
   RN.ph+=((RN.s?1:.5)-RN.ph)*Math.min(1,dt/Math.max(dt,rest));
   for(let s=0;s<2;s++)F.bein[s]+=((F.luft[s]?RB.beine[1]:RB.beine[0])*F.halt+1-F.halt-F.bein[s])*Math.min(1,20*dt);
   F.r=RN.p.slice();F.v=RN.v.slice();F.lauf=Math.hypot(F.v[0],F.v[1]);F.vorw=1;F.geht=0;F.hoehe=h;F.hebt=traegt;F.renntGerade={phase:RN.ph%1,fuss:RN.s,fliegt:F.fliegt,tempo:F.lauf};return pb}
  /*>RN*/
 F.schritt=(dt,I)=>{if(!F.da)F.an();
  /*RN<*/if(RN||F.rennt&&!F.luft[0]&&!F.luft[1]&&!KA.wirbel&&F.halt>.85&&rennAn()){const pb=rennen(dt,I);F.rennt=null;if(pb)return pb}F.rennt=null;/*>RN*/
  const be=lies.bezug(K,T.becken),v=vor(),l=li(),t=KA.tat,lahm=I.lahm;seitAuf+=dt;seitTritt+=dt;F.taumelt=Math.max(0,F.taumelt-dt);
  NG.schritt(dt);
  // ── Drehung ── mit Anlauf und Auslauf, kleine Abweichungen lässt er stehen
  if(KA.wirbel){F.dreht=0}else{const e=ein(F.blick-M.blick),tot=(Math.abs(F.dreht)>.15?1:st(A.dreh.duldet))*RAD,m=st(KA.werte.schritt.dreht)*RAD*(t?1:.62),will=Math.abs(e)<tot?0:cl(e*7,-m,m);F.dreht+=cl(will-F.dreht,-m*7*dt,m*7*dt);if(!(t&&t.art==='schlag'&&t.ms>t.hit*.7))M.blick=ein(M.blick+F.dreht*dt)}
  // ── Weg des Beckens ──
  {/* Hält ihn etwas fest (Gegner, Wand, Treffer), rückt der Plan nach, statt zu zerren */const ex=be[0]-(F.plan?F.plan.be[0]:be[0]),ez=be[2]-(F.plan?F.plan.be[2]:be[2]),n=Math.hypot(ex,ez),r=n>A.rueckt[0]?A.rueckt[1]*(1-A.rueckt[0]/n)*dt:0;F.r[0]+=ex*r;F.r[1]+=ez*r;F.fehlt=n;const w=1-F.halt;if(w>.02){F.r[0]+=ex*w*8*dt;F.r[1]+=ez*w*8*dt}}
  if(ease){ease.t+=dt;const x=cl(ease.t/ease.d,0,1),f=quint(x*.5+.5*sanft(x)),o=F.r.slice(),p=[0,1].map(c=>zw(ease.von[c],ease.zu[c],f)+ease.v0[c]*ease.t*(1-x)*(1-x));if(ease.letzt)for(const c of[0,1]){F.v[c]=(p[c]-ease.letzt[c])/dt;F.r[c]+=p[c]-ease.letzt[c]}ease.letzt=p;void o;if(x>=1){ease=null;F.v=F.v.map(c=>c*.5)}}
  else{const d=[F.ziel[0]-F.r[0],F.ziel[1]-F.r[1]],w=Math.hypot(d[0],d[1]),a=F.taumelt>0?260:F.zieht;let vm=w<.6?0:Math.min(F.tempo,Math.sqrt(1.3*a*w),w*7);
   // erst muss der Fuß kommen: hängt ein stehender Fuß zu weit zurück, wartet der Körper
   const fehl=Math.max(...[0,1].map(s=>F.luft[s]?0:Math.hypot(fuss(s)[0]-be[0],fuss(s)[2]-be[2])));vm*=1-.92*sanft((fehl-A.haengt[0]*(F.eile?1.3:1))/(A.haengt[1]-A.haengt[0]));
   const z=w>1e-6?d.map(c=>c/w*vm):[0,0],q=[z[0]-F.v[0],z[1]-F.v[1]],n=Math.hypot(q[0],q[1]),f=n>1e-9?Math.min(1,a*dt/n):0;F.v[0]+=q[0]*f;F.v[1]+=q[1]*f;F.r[0]+=F.v[0]*dt;F.r[1]+=F.v[1]*dt}
  if(K.wand){const c=K.wand(F.r[0],-30,F.r[1],10);if(c){F.r[0]+=c[0];F.r[1]+=c[1]}}
  const tempo=Math.hypot(F.v[0],F.v[1]),rest=ease?Math.hypot(ease.zu[0]-F.r[0],ease.zu[1]-F.r[1]):Math.hypot(F.ziel[0]-F.r[0],F.ziel[1]-F.r[1]),ri=tempo>3&&(rest<1||F.taumelt>0||(F.v[0]*(F.ziel[0]-F.r[0])+F.v[1]*(F.ziel[1]-F.r[1]))>0)?[F.v[0]/tempo,F.v[1]/tempo]:rest>1?[(F.ziel[0]-F.r[0])/rest,(F.ziel[1]-F.r[1])/rest]:v,vorw=ri[0]*v[0]+ri[1]*v[1],seitw=ri[0]*l[0]+ri[1]*l[1];
  F.vorw=tempo>4?vorw:0;F.lauf=tempo;F.geht+=cl((!t&&rest>34&&vorw>.7&&F.tempo>40?1:0)-F.geht,-dt/.3,dt/.45);
  // ── Schritte ──
  // Landeplatz: wo das Becken ist, wenn der Fuß aufsetzt, und noch eine halbe Schrittlänge weiter, aber nie über das Ziel hinaus
  const sp=ease?A.spreizt[1]:A.spreizt[0],lande=(s,T1)=>{const m=ease?0:Math.min(rest,Math.max(tempo,Math.min(F.tempo,rest*3)*.7)*T1),q=ease?ease.zu:[F.r[0]+ri[0]*m,F.r[1]+ri[1]*m],rem=ease?0:Math.max(0,rest-m),v2=F.taumelt>0?Math.min(9,tempo*.12):Math.min(L/2,rem),z=platz(s,[q[0]+ri[0]*v2,q[1]+ri[1]*v2]);
   /* nie weiter, als das Bein reicht, und nie auf den anderen Fuß */const a=fuss(1-s),dx=z[0]-a[0],dz=z[2]-a[2],n=Math.hypot(dx,dz);if(n>sp){z[0]=a[0]+dx*sp/n;z[2]=a[2]+dz*sp/n}const qu=((z[0]-a[0])*l[0]+(z[2]-a[2])*l[1])*SV[s];if(qu<A.neben){z[0]+=l[0]*SV[s]*(A.neben-qu);z[2]+=l[1]*SV[s]*(A.neben-qu)}return z};
  const D=F.eile?st(A.dauer)*.72:zw(st(A.dauer),st(A.dauer)*1.12,F.geht)*(1+.45*Math.max(lahm[0],lahm[1])),eilig=cl((F.tempo-38)/40,0,1)*sanft(rest/22),L=zw(zw(st(A.lang),st(A.lang)*1.25,eilig),A.gehtLang,F.geht)*(1-.35*Math.max(lahm[0],lahm[1]));
  if(KA.wirbel){/* Drehschlag: auf dem Ballen des vorderen Fußes herum, der hintere schwingt im Bogen mit */const a=K.anker[0];if(a){const w=M.blick+KA.werte.stand.dreh[0]*RAD;/* Er dreht um den Ballen, nicht um den Knöchel: der Ballen bleibt, wo er ist, die Ferse läuft herum (BF2-2) */a.ort=[a.ort[0]+4.6*(Math.sin(a.dreh)-Math.sin(w)),0,a.ort[2]+4.6*(Math.cos(a.dreh)-Math.cos(w))];a.dreh=w;a.sinkt=0;F.angel=a.ort;if(!F.luft[1])hebe(1,[0,0,0],9,{kreis:true,hub:2.4});const q=F.luft[1],w2=M.blick+.35,z=[a.ort[0]-Math.sin(w2)*17+Math.cos(w2)*8,0,a.ort[2]-Math.cos(w2)*17-Math.sin(w2)*8];q.zu=z;q.g1=dreh(1);const m=[(a.ort[0]+z[0])/2,(a.ort[2]+z[2])/2];for(const c of[0,1])F.r[c]+=(m[c]-F.r[c])*Math.min(1,9*dt)}}
  else if(F.luft[0]&&F.luft[0].tritt||F.luft[1]&&F.luft[1].tritt){/* er steht auf einem Bein, geführt wird unten */}
  else if(F.luft[1]&&F.luft[1].kreis){const q=F.luft[1],k=WK.knoechel(1);F.luft[1]={...q,kreis:false,von:k,zu:platz(1,F.r),t:0,d:.13,g0:WK.gier(1),g1:dreh(1),hub:1}}
  else{const frei=F.luft[0]||F.luft[1];
   if(!frei&&seitAuf>=(F.eile||F.taumelt>0?0:st(A.beide)*(1-.6*F.geht)*(1-.85*eilig))){let best=-1,bw=1,bz=null,bd=D;
    for(let s=0;s<2;s++){const o=fuss(s),
T1=ease&&!s?Math.max(.1,ease.d-ease.t):F.taumelt>0?D*.8:D,jetzt=platz(s,F.r),e=[jetzt[0]-o[0],jetzt[2]-o[2]],weit=Math.hypot(e[0],e[1]),dw=Math.abs(ein(dreh(s)-(K.anker[s]?K.anker[s].dreh:dreh(s))))/RAD,laeuft=rest>2.5||F.taumelt>0,z=lande(s,T1),lang=Math.hypot(z[0]-o[0],z[2]-o[2]);
     let w=laeuft?(e[0]*ri[0]+e[1]*ri[1])/(L*.5):weit/st(A.duldet);w=Math.max(w,dw/st(A.dreh.fuss));if(ease)w=!s&&!ease.fuss?5:s?.2:0;
     // wer losgeht, wartet nicht, bis er kippt: der Fuß in Laufrichtung zuerst, dann zieht der andere nach
     if(laeuft&&!ease){const fuehrt=(s?-1:1)*vorw*1.1+SV[s]*seitw;if(fuehrt>0&&lang>3.5&&seitTritt>.3)w=Math.max(w,1.01+(s!==letzt?.1:0));if(s!==letzt&&lang>6&&seitTritt<1.2&&rest>3)w=Math.max(w,1.02);/* nachziehen, sobald der andere steht: der Körper wartet nie auf einen vergessenen Fuß */if(s===letzt&&seitTritt<.7)w*=.55}
     if(lang<2.2&&dw<st(A.dreh.fuss))w=0;if(w>bw){bw=w;best=s;bz=z;bd=ease&&!s?T1:T1*cl(.72+lang/60,.75,1.15)}}
    if(best>=0){if(ease&&!best)ease.fuss=true;
     let hub=st(A.hub)*(F.geht>.5?.8:1);/* Der Tölpel bleibt beim Rückwärtsgehen ab und zu mit der Ferse hängen */const nr=F.schritte+1,hakt=!t&&vorw<-.5&&u<.35&&((nr*7919+M.stufe*13)%10)<3;if(hakt){F.stolper=.55;bd*=1.35;hub=1}hebe(best,bz,bd,{hub,hakt})}}
   for(let s=0;s<2;s++){const q=F.luft[s];if(q&&!q.kreis&&!q.hakt&&q.t<q.d*.6){/* solange der Fuß steigt, folgt sein Ziel dem Willen */const z=lande(s,q.d-q.t);for(const c of[0,2])q.zu[c]+=(z[c]-q.zu[c])*.3;q.g1=dreh(s)}}}
  F.stolper=Math.max(0,F.stolper-dt);
  // Füße führen
  let traegt=0;for(let s=0;s<2;s++){const q=F.luft[s];if(q){q.t+=dt;const x=cl(q.t/q.d,0,1);if(q.tritt){const e=q.tritt(q),k=WK.knoechel(s);if(e)K.fuehre[s]=WK.fussZiel(reicht(s,e.p),e.dreh,e.neig,{hoechst:e.hoechst||A.fussKraft,weich:2e-7});else F.luft[s]={roll:0,von:k,zu:platz(s,F.r),t:0,d:st(A.dauer),g0:WK.gier(s),g1:dreh(s),hub:0};continue}if(q.kreis){const k=WK.knoechel(s),p=[zw(k[0],q.zu[0],.5),-q.hub,zw(k[2],q.zu[2],.5)];K.fuehre[s]=WK.fussZiel(reicht(s,p),q.g1,.35,{hoechst:A.fussKraft,weich:2e-7});continue}
     const w=quint(x*.72+.28*sanft(x)),weit=Math.hypot(q.zu[0]-q.von[0],q.zu[2]-q.von[2]),nk=cl(weit/12,.25,1),
      // Könner gleiten flach, Anfänger heben spät hoch und stampfen
      y=Math.sin(Math.PI*Math.pow(x,zw(1.25,.85,u)))**2*q.hub*nk,p=[zw(q.von[0],q.zu[0],w),Math.min(0,-y+Math.min(0,q.von[1])*(1-sanft(x*1.6))),zw(q.von[2],q.zu[2],w)],
      rich=weit>3?((q.zu[0]-q.von[0])*v[0]+(q.zu[2]-q.von[2])*v[1])/weit:0,neig=(x<.5?.3*Math.sin(Math.PI*x/.5)**2*(rich>0?1:.6):0)/* weich abheben und aufsetzen, nie im ersten Bild hochreißen (BF4c, BF2-2) */-(x>.55?st(A.zehen)*Math.sin(Math.PI*(x-.55)/.45)*Math.max(0,rich):0);
     {/* auch in der Luft knickt der Knöchel nie weiter, als er kann: Der Fuß folgt dem Unterschenkel und setzt schon so auf, wie er stehen wird */const e=WK.sohle(s,reicht(s,p),q.g0+ein(q.g1-q.g0)*sanft(x*1.15),neig*nk+q.roll*(1-sanft(x/.35)),F.plan,q.q);q.q=q.q?qs(q.q,e.q,1-Math.exp(-40*dt)):e.q;e.q=q.q;e.hoechst=A.fussKraft;e.weich=2e-7;K.fuehre[s]=e}
     if(x>=1){const k=WK.abdruck(s).p;if(k[1]>-1.6||q.t>q.d+.12){WK.steh(s,[k[0],0,k[2]],WK.gier(s));{/* er setzt gleich so auf, wie er stehen wird */const a=K.anker[s],e=WK.sohle(s,a.ort,a.dreh,0,F.plan,a.q);a.ende=e.p;a.endeQ=e.q}F.luft[s]=null;seitAuf=0;/* Aufsetzen: der Anfänger fällt in den Schritt, der Könner federt */hv+=st(A.stampft)*nk}}}
    else{const a=K.anker[s];if(a&&!(a.sinkt>0)){/* Der Fuß rollt über den Ballen ab, wenn der Körper weitergeht oder das Bein lang wird */const ru=lies.punkt(K,T.becken,[SV[s]*4.9,.6,0]),d=[ru[0]-a.ort[0],ru[2]-a.ort[2]],n=Math.hypot(d[0],d[1]),fr=d[0]*Math.sin(a.dreh)+d[1]*Math.cos(a.dreh),z=KA.wirbel&&!s?.65:cl(cl((fr-9)/19,0,.5)+cl((n-17)/20,0,.25)*(fr>-4?1:0),0,.6)+(s?.1*u*(1-F.geht):0);a.rz=(a.rz||0)+(z-(a.rz||0))*(1-Math.exp(-16*dt));const e=WK.sohle(s,a.ort,a.dreh,a.rz,F.plan,a.q),f=1-Math.exp(-22*dt);a.q=qs(a.q,e.q,f);a.p=[e.p[0],a.p[1]+(e.p[1]-a.p[1])*f,e.p[2]];a.roll=neigung(a.q);a.wweich=1e-7;a.whoechst=A.fussDreh*42.3**2}traegt++}}
  // ── Gewicht ── wandert weich auf den Standfuß, bevor und während der andere in der Luft ist; im Stand von Bein zu Bein
  {const q=F.luft[0]?1:F.luft[1]?0:-1,ruh=.55*Math.sin(M.zeit*zw(1.15,.8,u)+(KA.nr0||0));let z=q>=0?SV[q]*st(A.wiegt)*(1-.4*F.geht):ruh*st(A.wiegt)*.55;const kr=lahm[0]>lahm[1]?0:1;z-=SV[kr]*Math.min(1,lahm[kr]*1.5)*2.6;const s1=I.schwindel;z+=Math.sin(M.zeit*1.2+1)*3.4*s1;qv+=((z-quer)*A.wiegtFeder[0]-qv*A.wiegtFeder[1])*dt;quer+=qv*dt}
  // ── Höhe ── so tief, wie die Beine es brauchen, mit Feder in den Knien
  const g=KA.gewicht;{/* Gewicht nach vorn oder hinten: nur solange beide Füße stehen, wandert weich */const z=[0,2].map(c=>F.luft[0]||F.luft[1]?0:(fuss(0)[c]-fuss(1)[c])*(g-.5)*.8*(1-F.geht));for(const c of[0,1]){lv[c]+=((z[c]-last[c])*A.wiegtFeder[0]-lv[c]*A.wiegtFeder[1])*dt;last[c]+=lv[c]*dt}}const H1=KA.huefte,pb=[F.r[0]+l[0]*(quer+H1[0])+last[0]+v[0]*H1[1],0,F.r[1]+l[1]*(quer+H1[0])+last[1]+v[1]*H1[1]];
  /* BF2-21: Steht ein Fuß oben auf einem Liegenden, steht auch das Becken höher. ort[1] ist sonst immer 0 */const auf=[0,1].map(s=>K.anker[s]&&K.anker[s].ort[1]<0?K.anker[s].ort[1]:0),hb=auf[0]&&auf[1]?Math.max(auf[0],auf[1]):auf[0]&&!K.anker[1]?auf[0]:auf[1]&&!K.anker[0]?auf[1]:0;
  let y=-29.4+hb;for(let s=0;s<2;s++){const q=F.luft[s],o=q?q.zu:fuss(s),d=Math.hypot(pb[0]+l[0]*SV[s]*4.9-o[0],pb[2]+l[1]*SV[s]*4.9-o[2]),a=K.anker[s],n=29.7+(a?3.2*Math.sin(a.roll||0):0),z=-Math.sqrt(Math.max(150,n*n-d*d))-.45+auf[s];y=Math.max(y,q?zw(-29.4+hb,z,sanft((q.t/q.d-.1)/.6)):z)}
  y=Math.min(y,-A.tiefst);{/* in die Knie geht er so weit, wie die Haltung will oder die Schrittweite es braucht, nicht beides zusammen */const w=-29.4+hb+Math.max(.2,KA.tief)*(1-.25*F.geht),m=(y+w)/2,e=(y-w)/2;y=m+Math.sqrt(e*e+.6)}y+=1.9*sanft(F.stolper/.3)*(F.stolper>0?1:0); y=Math.min(y,-A.hocke);hv+=((y-h)*A.federt[0]-hv*A.federt[1])*dt;h+=hv*dt;
  /* Das stehende Bein trägt mit, statt gegen die Führung zu drücken: sonst schnellt es los, sobald der Fuß sich hebt */for(let s=0;s<2;s++)F.bein[s]+=((F.luft[s]?A.beine[1]*sanft(F.luft[s].t/.12)+A.beine[0]*(1-sanft(F.luft[s].t/.12)):A.beine[0])*F.halt+1-F.halt-F.bein[s])*Math.min(1,20*dt);
  pb[1]=h;/* Kein Bein wird länger, als es ist: zieht der Plan das Becken zu weit von einem stehenden Fuß weg, gibt er weich nach */
  {const zug=[0,0];for(let s=0;s<2;s++){const a=K.anker[s];if(!a)continue;const n=[a.p[0]-Math.sin(a.dreh)*4.6*Math.cos(a.roll||0),a.p[1]-2.9*Math.cos(a.roll||0)-4.6*Math.sin(a.roll||0),a.p[2]-Math.cos(a.dreh)*4.6*Math.cos(a.roll||0)],hx=pb[0]+l[0]*SV[s]*4.9,hz=pb[2]+l[1]*SV[s]*4.9,dy=n[1]-(h+.6),d=Math.hypot(hx-n[0],hz-n[2]),m=Math.sqrt(Math.max(36,29.9*29.9-dy*dy)),z=d-m;if(z>-3){const e=z>1?z:(z+3)*(z+3)/16;zug[0]-=(hx-n[0])/d*e;zug[1]-=(hz-n[2])/d*e}}for(const c of[0,1]){zv[c]+=((zug[c]-zo[c])*A.wiegtFeder[0]*2.6-zv[c]*A.wiegtFeder[1]*1.6)*dt;zo[c]+=zv[c]*dt}pb[0]+=zo[0];pb[2]+=zo[1];const n=Math.hypot(zug[0],zug[1]);if(n>.4&&!ease)for(const c of[0,1])F.r[c]+=zug[c]*Math.min(1,10*dt)}
  F.hoehe=h;F.hebt=traegt;/*RN<*/if(UE)return uebergang(pb,dt);/*>RN*/return pb};
 return F}
// nur Node: alle Dateien neben dieser und in Unterordnern, die eine Bewegung oder Schlagart anmelden, erst die Unterordner (Teile), dann das Zusammengefügte. Im Browser macht das tools/bf-teile.cjs mit derselben Liste
const dateien=()=>{if(!node)return[];const fs=require('fs'),geh=u=>{const E=fs.readdirSync(__dirname+'/'+u,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:1);return[...E.filter(e=>e.isDirectory()).flatMap(e=>geh(u+e.name+'/')),...E.filter(e=>!e.isDirectory()).map(e=>u+e.name)]};return geh('').filter(f=>/\.js$/.test(f)&&f!=='kern.js'&&/\.(zug|schlagart)\(\s*['"`]/.test(fs.readFileSync(__dirname+'/'+f,'utf8')))},lade=()=>{for(const f of dateien())require('./'+f)};
const API={/*RN<*/rennwerte,/*>RN*/Fuehrung,Kanaele,zug,ohne,zuege,schlagart,arten,statt,waehle,kurve,mische,FELD,lade,dateien};W.KD_BEWEGUNG=API;if(node)module.exports=API;
})(typeof self!=='undefined'?self:globalThis);
