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
 F.weg=()=>{F.da=false;F.luft=[null,null];ease=null;F.plan=null;F.halt=0;NG.leer();M.fg=null};
 // aus dem wirklichen Stand übernehmen: nichts springt
 F.an=()=>{const be=lies.bezug(K,T.becken);F.da=true;F.halt=Math.max(F.halt,.25);F.r=[be[0],be[2]];F.v=[K.V[0]*.7,K.V[2]*.7];F.ziel=F.r.slice();h=be[1];hv=0;F.dreht=0;F.luft=[null,null];ease=null;quer=0;qv=0;lv=[0,0];zo=[0,0];zv=[0,0];last=[0,0];F.puls=[0,0];seitAuf=9;F.geht=0;F.taumelt=0;for(let s=0;s<2;s++)if(!K.anker[s]){const k=WK.knoechel(s);WK.steh(s,[k[0],0,k[2]],WK.gier(s))}F.plan=null};
 F.ausfall=(z,t)=>{ease={von:F.r.slice(),zu:z.slice(),t:0,d:Math.max(.1,t),v0:F.v.slice(),fuss:false}};
 F.imAusfall=()=>!!ease;
 // Treffer oder Stoß (BF3): rechnet nachgeben.js. bricht = der Ausfallschritt ist abgebrochen
 const NG=(node?require('./nachgeben.js'):W.KD_NACHGEBEN).Nachgeben(M,KA,F);F.nach=NG;F.stoss=NG.stoss;F.bricht=()=>{ease=null};
 F.sackt=v=>{hv+=v};
 const hebe=(s,zu,d,o={})=>{const ab=WK.abdruck(s);F.luft[s]={roll:ab.neig,von:ab.p,zu,t:0,d,g0:WK.gier(s),g1:o.dreh??dreh(s),hub:o.hub??st(A.hub),...o};K.anker[s]=null;letzt=s;seitTritt=0;F.schritte++};
 /* BF2-3b: Ein Fuß tritt. weg(q)=>{p:[x,y,z] Knöchel in der Welt, dreh, neig, hoechst} oder null: dann setzt er ihn wieder unter sich. false = geht gerade nicht, ein Fuß ist schon in der Luft */F.tritt=(s,weg)=>{if(F.luft[0]||F.luft[1]||!K.anker[1-s])return false;hebe(s,WK.knoechel(s),9,{tritt:weg});if(ease)ease.fuss=true;return true};
 F.schritt=(dt,I)=>{if(!F.da)F.an();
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
  let y=-29.4;for(let s=0;s<2;s++){const q=F.luft[s],o=q?q.zu:fuss(s),d=Math.hypot(pb[0]+l[0]*SV[s]*4.9-o[0],pb[2]+l[1]*SV[s]*4.9-o[2]),a=K.anker[s],n=29.7+(a?3.2*Math.sin(a.roll||0):0),z=-Math.sqrt(Math.max(150,n*n-d*d))-.45;y=Math.max(y,q?zw(-29.4,z,sanft((q.t/q.d-.1)/.6)):z)}
  y=Math.min(y,-A.tiefst);{/* in die Knie geht er so weit, wie die Haltung will oder die Schrittweite es braucht, nicht beides zusammen */const w=-29.4+Math.max(.2,KA.tief)*(1-.25*F.geht),m=(y+w)/2,e=(y-w)/2;y=m+Math.sqrt(e*e+.6)}y+=1.9*sanft(F.stolper/.3)*(F.stolper>0?1:0); y=Math.min(y,-A.hocke);hv+=((y-h)*A.federt[0]-hv*A.federt[1])*dt;h+=hv*dt;
  /* Das stehende Bein trägt mit, statt gegen die Führung zu drücken: sonst schnellt es los, sobald der Fuß sich hebt */for(let s=0;s<2;s++)F.bein[s]+=((F.luft[s]?A.beine[1]*sanft(F.luft[s].t/.12)+A.beine[0]*(1-sanft(F.luft[s].t/.12)):A.beine[0])*F.halt+1-F.halt-F.bein[s])*Math.min(1,20*dt);
  pb[1]=h;/* Kein Bein wird länger, als es ist: zieht der Plan das Becken zu weit von einem stehenden Fuß weg, gibt er weich nach */
  {const zug=[0,0];for(let s=0;s<2;s++){const a=K.anker[s];if(!a)continue;const n=[a.p[0]-Math.sin(a.dreh)*4.6*Math.cos(a.roll||0),a.p[1]-2.9*Math.cos(a.roll||0)-4.6*Math.sin(a.roll||0),a.p[2]-Math.cos(a.dreh)*4.6*Math.cos(a.roll||0)],hx=pb[0]+l[0]*SV[s]*4.9,hz=pb[2]+l[1]*SV[s]*4.9,dy=n[1]-(h+.6),d=Math.hypot(hx-n[0],hz-n[2]),m=Math.sqrt(Math.max(36,29.9*29.9-dy*dy)),z=d-m;if(z>-3){const e=z>1?z:(z+3)*(z+3)/16;zug[0]-=(hx-n[0])/d*e;zug[1]-=(hz-n[2])/d*e}}for(const c of[0,1]){zv[c]+=((zug[c]-zo[c])*A.wiegtFeder[0]*2.6-zv[c]*A.wiegtFeder[1]*1.6)*dt;zo[c]+=zv[c]*dt}pb[0]+=zo[0];pb[2]+=zo[1];const n=Math.hypot(zug[0],zug[1]);if(n>.4&&!ease)for(const c of[0,1])F.r[c]+=zug[c]*Math.min(1,10*dt)}
  F.hoehe=h;F.hebt=traegt;return pb};
 return F}
// nur Node: alle Dateien neben dieser und in Unterordnern, die eine Bewegung oder Schlagart anmelden, erst die Unterordner (Teile), dann das Zusammengefügte. Im Browser macht das tools/bf-teile.cjs mit derselben Liste
const dateien=()=>{if(!node)return[];const fs=require('fs'),geh=u=>{const E=fs.readdirSync(__dirname+'/'+u,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:1);return[...E.filter(e=>e.isDirectory()).flatMap(e=>geh(u+e.name+'/')),...E.filter(e=>!e.isDirectory()).map(e=>u+e.name)]};return geh('').filter(f=>/\.js$/.test(f)&&f!=='kern.js'&&/\.(zug|schlagart)\(\s*['"`]/.test(fs.readFileSync(__dirname+'/'+f,'utf8')))},lade=()=>{for(const f of dateien())require('./'+f)};
const API={Fuehrung,Kanaele,zug,ohne,zuege,schlagart,arten,statt,waehle,kurve,mische,FELD,lade,dateien};W.KD_BEWEGUNG=API;if(node)module.exports=API;
})(typeof self!=='undefined'?self:globalThis);
