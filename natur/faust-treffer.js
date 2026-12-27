// WAS DIE DATEI TUT: FS8 (NATUERLICH_FAHRPLAN.md): der Getroffene im Faustkampf. Eigene Antwort je Schlag und Stelle, Stärke nach dem wirklichen Schaden, Taumeln danach, Stufe 1 bis 10. Nur Bild, nur im Kampffenster von AT3, seit FS10 für Faustkämpfer eingeschaltet, aus mit ?fs8=0 (dann federt nur die Deckung wie in FS5).
// Kopf: Gerade → fliegt nach hinten · Haken → dreht sich weg (rechts vom Betrachter weg, links nickt er zur Seite) · Aufwärtshaken → Kinn nach oben, er streckt sich, die Hände fallen · Schwinger → der ganze Mann wird weggerissen, Schritt nach hinten.
// Körper: Gerade → wird zurückgestoßen · Haken → knickt über die Rippen · Brustschlag, Tritt, alles in den Bauch → klappt zusammen, Hände vor den Bauch · Schwinger → geht in die Knie. Arm: wird weggeschlagen, er schüttelt ihn aus. Bein: Knie gibt nach.
// Stärke (staerke): Schaden 1 zuckt, 2 bis 3 ist der übliche Treffer, ab 4,5 schwer. Der Anfänger rudert und dreht sich weg, der Veteran steckt ein, der Blick bleibt am Gegner, und er steht schneller wieder in Deckung.
// Taumeln (a.stagger aus dem Kampf): Nach dem Aufprall sackt er ab, schwankt, tritt nach und kommt erst gegen Ende wieder hoch. Dauer und Beginn gehören dem Kampf.
// Schlägt er selbst gerade zu, gehört ihm der Schlag: Die Antwort macht rechtzeitig Platz, und nur der Kopf zuckt (N.kern.zucken, wirkt auf jeden Faustschlag aus jeder Datei).
// Geblocktes gehört FS9, bis dahin federt es wie in FS5. Schweiß nur bei guten Kopftreffern, Staub nur beim Nachschritt. Liest nur: kein Kampfzufall, kein Spielstand, keine Merker am Kämpfer.
(()=>{
const M=window.MG,N=M&&M.natur;if(!N||!N.kern||!N.faust||N.getroffen)return;const{mische,kurve,zug}=N.kern,{deckung,regler,fussfrei}=N.faust;
const kl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)},TEMPO=()=>M.combatStepRate||1.12;

// ══════ Schlüsselbilder [ms nach dem Treffer, Haltung] ══════ um = Gesicht vom Gegner weggedreht (0 bis 1), s = Schulterdrehung
const G={t:3,l:3,n:.005,x:0,r:[9,0,0],f:[-9,0,.06],m:[25,-53],o:[18,-61],k:[0,0,.4],s:0,um:0},P=o=>Object.assign({},G,o);
const ANTWORT={
 hinten:{name:'Gerade ins Gesicht: Kopf fliegt nach hinten',kopf:1,K:[[0,G],
  [45,P({l:-2,n:-.05,x:-1,k:[-.42,-5,-1],m:[22,-50],o:[15,-57]})],
  [125,P({t:3,l:-8,n:-.12,x:-3,k:[-.3,-4,0],m:[19,-47],o:[10,-52],r:[11,-1.6,-.16],f:[-12,0,0]})],
  [250,P({t:5.5,l:-1,n:-.02,x:-4,k:[.12,0,1.4],m:[19,-51],o:[13,-55],f:[-13,0,.05]})],
  [420,P({t:4.5,l:4,n:.02,x:-2.5,k:[.04,.4,1],m:[23,-54],o:[17,-60],f:[-11,0,.06]})],[620,G]]},
 weg:{name:'Haken: Kopf dreht sich weg',kopf:1,K:[[0,G],
  [50,P({l:0,n:-.03,x:-1,k:[-.16,-4.5,0],um:.72,s:-6,m:[20,-48],o:[12,-55]})],
  [145,P({t:6,l:-5,n:-.11,x:-4,k:[.2,-4,2],um:.7,s:-10,m:[16,-42],o:[-6,-50],r:[12,-2.4,-.18],f:[-13,0,0]})],
  [300,P({t:8,l:4,n:.04,x:-5,k:[.2,1,2.4],um:.08,s:-3,m:[17,-43],o:[4,-49],r:[8,0,0],f:[-14,0,.1]})],
  [510,P({t:5.5,l:5,n:.03,x:-3,k:[.08,.8,1.4],m:[21,-51],o:[14,-57],f:[-12,0,.08]})],[760,G]]},
 seite:{name:'linker Haken: Kopf kippt zur Seite',kopf:1,K:[[0,G],
  [50,P({l:1,n:0,x:-1.5,k:[.36,-4.5,1],s:6,m:[23,-47],o:[12,-52]})],
  [140,P({t:7,l:-3,n:-.08,x:-4.5,k:[.44,-5,3],s:9,m:[24,-40],o:[3,-46],r:[11,-2,-.12],f:[-13,0,0]})],
  [300,P({t:8.5,l:4,n:.03,x:-5,k:[.1,-.5,2.4],s:3,m:[20,-43],o:[8,-48],r:[8,0,0],f:[-14,0,.08]})],
  [510,P({t:5.5,l:4.5,n:.02,x:-3,k:[.04,.5,1.3],m:[22,-51],o:[15,-57],f:[-12,0,.06]})],[760,G]]},
 hoch:{name:'Aufwärtshaken: Kinn nach oben',kopf:1,K:[[0,G],
  [48,P({t:.5,l:0,n:-.04,k:[-.48,-2.5,-4],m:[20,-44],o:[12,-47],r:[9,0,.12],f:[-9,0,.34]})],
  [135,P({t:-1,l:-7,n:-.13,x:-2.5,k:[-.6,-4.5,-2.5],m:[15,-34],o:[2,-38],r:[11,-3.2,-.12],f:[-11,0,.32]})],
  [275,P({t:7.5,l:-3,n:-.06,x:-5.5,k:[-.12,-2,1.2],m:[17,-39],o:[4,-43],r:[7,0,0],f:[-14,0,.05]})],
  [470,P({t:8,l:4,n:.03,x:-5,k:[.14,1,2.4],m:[18,-46],o:[11,-50],f:[-13,0,.08]})],[780,G]]},
 weit:{name:'Schwinger: weggerissen',kopf:1,K:[[0,G],
  [55,P({l:-6,n:-.1,x:-2,k:[-.46,-6,.5],um:.5,m:[18,-50],o:[6,-54]})],
  [170,P({t:3,l:-14,n:-.23,x:-7,k:[-.3,-5,1],um:.3,s:-6,m:[24,-63],o:[-17,-63],r:[14,-6,-.38],f:[-14,0,0]})],
  [325,P({t:8,l:-11,n:-.17,x:-10,k:[-.06,-3,1.2],um:0,s:-3,m:[24,-51],o:[-20,-54],r:[3,-2,-.15],f:[-20,0,0]})],
  [500,P({t:11,l:0,n:-.02,x:-11,k:[.18,1,3],m:[20,-40],o:[-10,-44],r:[3,0,0],f:[-20,0,.1]})],
  [780,P({t:8,l:7,n:.05,x:-7,k:[.14,1.6,2.6],m:[18,-41],o:[7,-45],r:[5,0,0],f:[-14,0,.1]})],[1150,G]]},
 stoss:{name:'Gerade auf die Brust: zurückgestoßen',K:[[0,G],
  [50,P({t:3.6,l:0,n:.01,x:-4,k:[.2,3,2.4],m:[24,-47],o:[17,-53]})],
  [145,P({t:5,l:-5,n:-.07,x:-7,k:[.08,1.6,2],m:[21,-45],o:[13,-50],r:[10,-1.4,-.1],f:[-14,0,0]})],
  [300,P({t:6.5,l:5,n:.05,x:-5,k:[.1,1,2],m:[20,-47],o:[14,-53],r:[7,0,0],f:[-13,0,.08]})],[580,G]]},
 rippen:{name:'Haken in die Rippen: knickt ein',K:[[0,G],
  [55,P({t:6,l:5,n:.07,x:-3,s:-7,k:[.16,-1,2.4],m:[16,-43],o:[17,-57]})],
  [165,P({t:10,l:9,n:.12,x:-6,s:-9,k:[.26,1,3.5],m:[11,-38],o:[16,-55],r:[8,0,0],f:[-13,0,.2]})],
  [350,P({t:9,l:8,n:.09,x:-6,s:-5,k:[.18,1,3],m:[12,-39],o:[16,-56],r:[7,0,0],f:[-13,0,.18]})],[730,G]]},
 klappt:{name:'Brustschlag und Tritt: klappt zusammen',K:[[0,G],
  [60,P({t:5,l:7,n:.07,x:-4,k:[.14,2,2.4],m:[20,-44],o:[15,-47],f:[-10,0,.15]})],
  [175,P({t:10,l:15,n:.18,x:-8,k:[.3,3,4],m:[14,-38],o:[10,-39],r:[6,-2.6,0],f:[-14,0,.3]})],
  [370,P({t:12.5,l:15,n:.17,x:-9,k:[.24,3,4.4],m:[11,-36],o:[8,-37],r:[5,0,0],f:[-14,0,.35]})],
  [660,P({t:10,l:12,n:.11,x:-7,k:[.16,2,3],m:[13,-39],o:[10,-41],r:[6,0,0],f:[-13,0,.25]})],[1000,G]]},
 knie:{name:'Schwinger auf Schulter und Brust: in die Knie',K:[[0,G],
  [55,P({t:9,l:1,n:.01,x:-2,s:-8,k:[.12,-1,3],m:[18,-41],o:[17,-58]})],
  [155,P({t:13,l:4,n:.05,x:-4,s:-11,k:[.2,1,4],m:[13,-35],o:[15,-55],f:[-13,0,.25]})],
  [340,P({t:9,l:6,n:.05,x:-4,s:-5,k:[.12,1,2.6],m:[17,-43],o:[16,-57],f:[-12,0,.15]})],[680,G]]},
 arm:{name:'auf den Arm: weggeschlagen',K:[[0,G],
  [45,P({t:4,l:1,n:-.01,s:-7,k:[.06,-.6,1],m:[13,-41]})],
  [140,P({t:4.6,l:0,n:-.03,x:-2,s:-9,k:[.1,0,1.4],m:[7,-37],o:[20,-61]})],
  [250,P({t:4.4,l:2,n:-.01,x:-1.5,s:-4,k:[.1,.4,1.4],m:[15,-39],o:[20,-61]})],
  [330,P({t:4,l:3,x:-1,s:-2,k:[.06,.3,1],m:[13,-46],o:[19,-61]})],[540,G]]},
 bein:{name:'aufs Bein: Knie gibt nach',K:[[0,G],
  [55,P({t:8.5,l:5,n:.06,x:1,k:[.1,1,2],m:[25,-47],o:[18,-57],r:[7,0,0]})],
  [155,P({t:12.5,l:7,n:.09,x:-1,k:[.14,1,3],m:[23,-43],o:[14,-52],r:[4,-1.6,.16],f:[-11,0,.12]})],
  [320,P({t:8,l:5,n:.04,x:-1.5,k:[.06,.6,1.6],m:[24,-49],o:[17,-57],r:[5,0,0],f:[-11,0,.08]})],[600,G]]}};
const KOPF={head:1,neck:1},ARMR=/^r(ua|fa|h)$/,ARML=/^l(ua|fa|h)$/,BEIN=/^[lr](t|sh|f)$/;
function art(T,links){const a=T.tritt?'kick':T.art,p=T.stelle;if(KOPF[p])return a==='slash'?links?'seite':'weg':a==='overhead'?'weit':a==='spin'?'hoch':'hinten';if(ARMR.test(p)||ARML.test(p))return'arm';if(BEIN.test(p))return'bein';
 if(p==='belly'||a==='spin'||a==='kick')return'klappt';return a==='slash'?'rippen':a==='overhead'?'knie':'stoss'}
// Schaden einer Faust im echten Kampf: 1 bis 7, meist 2 bis 3. Wer davon taumelt, ist schwer getroffen
const staerke=(d,taumelt)=>Math.max(taumelt?1.15:0,.5+.75*(1-Math.exp(-(d||0)/4))+kl((d||0)/28,0,.35));

// ══════ Für Stufe und Stärke formen ══════ Der erste Augenblick bleibt schnell, der Rückweg wird beim Könner kürzer
const MERK=new Map(),deckel=(x,ab,max)=>{const v=Math.abs(x);return v<=ab?x:Math.sign(x)*(ab+(max-ab)*(1-Math.exp(-(v-ab)/(max-ab))))};
function forme(id,stufe,g,hinten=false){const j=Math.round(kl(g,.5,1.7)*10),key=id+stufe+'|'+j+(hinten?'h':'');let R=MERK.get(key);if(R)return R;g=j/10;const r=regler(stufe),D=deckung(stufe),K=ANTWORT[id].K,kopf=ANTWORT[id].kopf,w=r.getroffen*g,h=zw(1.12,.5,r.s)*Math.min(1.15,g),dauer=zw(1.18,.68,r.s)*zw(.78,1.12,kl((g-.5)/.9,0,1)),blick=zw(1.12,.72,r.blick);
 const E=Object.assign({},D,{s:0,um:0});R=[[0,E]];for(let i=1;i<K.length-1;i++){const[ms,p]=K[i],o={},d=(k,f)=>D[k]+(p[k]-G[k])*f;
  o.t=deckel(d('t',w),11,15);{const l=d('l',w),n=d('n',w);/* nach hinten nur so weit, wie ein Stehender es abfangen kann */o.l=l<0?deckel(l,8,13):deckel(l,13,18);o.n=n<0?deckel(n,.11,.18):deckel(n,.16,.23)}o.x=deckel(d('x',w),8,12);o.s=p.s*Math.min(1.2,w)*(p.s<0?.35:1)/* die hintere Schulter weicht nur wenig aus, sonst ragt der Ellbogen als Stummel aus dem Rücken */;o.um=p.um/.72*(id==='weg'&&w*blick>1.02?.96:.28)/* halb gedreht wäre der Kopf ein schmales Brett: leicht oder schnell ganz */;
  o.k=[deckel(D.k[0]+(p.k[0]-G.k[0])*w*(kopf?1:blick),.42,.62),deckel(D.k[1]+(p.k[1]-G.k[1])*Math.min(1.25,w),5,7),deckel(D.k[2]+(p.k[2]-G.k[2])*Math.min(1.25,w),4,6)];
  for(const k of['r','f'])o[k]=[D[k][0]+(p[k][0]-G[k][0])*w,Math.min(0,p[k][1]*Math.min(1.2,w)),D[k][2]+(p[k][2]-G[k][2])*Math.min(1.2,w)];
  for(const k of['m','o']){const q=hinten?(k==='m'?'o':'m'):k;o[k]=[D[k][0]+(p[q][0]-G[q][0])*h,D[k][1]+(p[q][1]-G[q][1])*h]}if(hinten)o.s=-o.s;
  R.push([ms<=60?ms:60+(ms-60)*dauer,o])}
 R.push([60+(K[K.length-1][0]-60)*dauer,E]);MERK.set(key,R);return R}
const ende=K=>K[K.length-1][0]/1000;

// ══════ Taumeln ══════ Knie weich, Hände hängen, der Kopf schwankt den Hüften hinterher. k = wie weit, siehe wieweit()
// Wie weit er gerade taumelt, 0 bis 1: nie ein Sprung, auch wenn der Kampf das Taumeln mitten in der Antwort beginnt, verlängert oder abbricht
const TIEF=new WeakMap();
function wieweit(a,t,seit){const soll=a.stagger>0?sanft((seit-.2)/.2)*sanft(a.stagger/TEMPO()/.32):0;let q=TIEF.get(a);if(!q||t<q.t||t-q.t>.25)TIEF.set(a,q={t,k:0});const d=t-q.t;q.k=kl(soll,q.k-5*d,q.k+5*d);q.t=t;return q.k}
const TAUMEL=P({t:8.5,l:5,n:.03,x:-2,r:[9,0,0],f:[-12,0,.05],m:[16,-37],o:[10,-39],k:[.13,1.6,2.8]}),TK=[];
function taumel(p,t,s,stufe,k,daze){const r=regler(stufe),D=deckung(stufe),Z=TK[stufe]||(TK[stufe]=mische(TAUMEL,Object.assign({s:0,um:0},D),r.s*.45));if(k<=0)return p;
 const q=mische(Z,{},0),a=zw(1.3,.55,r.s)*(.85+.4*Math.min(1,daze)),w=t*4.6+s,c=Math.sin(w)*a,b=Math.sin(w*.53+1.3)*a,h=Math.sin(w-.8)*a,hoch=Math.max(0,Math.sin(w*2+.5))*a;
 q.l+=c*6.2+b*2;q.n+=c*.075+b*.025;q.x+=c*3.4;q.t+=hoch*2.6;q.k=[q.k[0]+h*.17,q.k[1]+h*2,q.k[2]+hoch*.8];
 // Er tritt dahin, wohin er fällt; den Schritt selbst macht der Bewegungskern
 q.r=[q.r[0]+Math.max(-.4,c)*7,0,0];q.f=[q.f[0]+Math.min(.4,c)*7,0,q.f[2]];q.m=[q.m[0]+h*2.4,q.m[1]-hoch*2.4-r.rudern*b*4];q.o=[q.o[0]-h*3-r.rudern*4,q.o[1]-hoch*1.5+r.rudern*b*4];return mische(p,q,k)}

// ══════ Welcher Treffer zählt gerade? ══════
const LETZT=new WeakMap();
function von(z){const a=z.a;if(z.w.id!=='fist'||a.surrendered)return null;const T=z.treffer;let q=LETZT.get(a);const taumelt=a.stagger>0;
 if(T&&!T.geblockt&&!T.fern&&(!q||q.nr!==T.nr)){const v=T.von,g=staerke(T.schaden,taumelt),tritt=!!(v&&v.kickTimer>0);q={nr:T.nr,t0:z.t-T.seit,g,links:!!(v&&v.fsHand==='l'),id:null,stelle:T.stelle};q.id=art({art:T.art,stelle:T.stelle,tritt},q.links);q.hinten=q.id==='arm'&&ARML.test(T.stelle);q.v=.94+.14*z.wurf(T.nr*5+2);LETZT.set(a,q)}
 if(!q||z.t<q.t0-.02||z.t-q.t0>4)return null;/* beginnt das Taumeln erst im Bild danach */if(taumelt&&z.t-q.t0<.06)q.g=Math.max(q.g,1.15);const seit=Math.max(0,z.t-q.t0);
 // Blockt er danach schon wieder, gehört ihm die Deckung, außer er taumelt noch
 if(T&&T.geblockt&&!taumelt)return null;return Object.assign(q,{seit})}
const kform=(q,z)=>forme(q.id,z.koennen?z.koennen.eigen:6,q.g*q.v,q.hinten);
// Eigener Schlag: Er bekommt den Körper rechtzeitig zurück, der Könner früher
function eigener(z,seit){const s=z.schlag;if(!s||s.nach>.09&&s.traf)return false;if(s.traf)return true;if(z.a.stagger>0)return false;const st=z.koennen?z.koennen.r.s:.5;return s.bis<Math.max(.17,s.gesamt*.62)||seit>zw(.2,.1,st)}
const HAENGT=['sandKick','wipeTimer','jumpTimer','postKickPose','kickTimer','dodgeTimer'];
zug('faust-treffer',{rang:30,weich:.09,lauf:true,ellbogen:true,ziel:false,trotz:['stagger'].concat(HAENGT),
 gilt:z=>{/* Ein angefangener Sandwurf oder Griff an die Augen bleibt beim Taumeln im Kampf stehen: Dann zählt das Taumeln */if(!(z.a.stagger>0)&&HAENGT.some(k=>z.a[k]>0))return false;const q=von(z);if(!q||eigener(z,q.seit))return false;return z.a.stagger>0||q.seit<ende(kform(q,z))?q.nr:false},
 haltung:z=>{const q=von(z),a=z.a,l=z.koennen?z.koennen.eigen:6,r=regler(l);let p=kurve(kform(q,z),q.seit*1000);
  // Rudern: Dem Anfänger fliegen nach einem guten Treffer die Arme
  {const u=(q.seit-.09)/.55,A=r.rudern*kl((q.g-.7)/.5,0,1)*(ANTWORT[q.id].kopf?1:.45);if(A>.03&&u>0&&u<1){const e=Math.sin(Math.PI*u)*A,w=q.seit*17+q.nr;p.m=[p.m[0]+Math.cos(w)*5*e,p.m[1]+(Math.sin(w)*8-5)*e];p.o=[p.o[0]-(5-Math.cos(w)*5)*e,p.o[1]-(Math.sin(w)*8+3)*e]}}
  p=N.gleich?N.gleich.wanke(z,p,wieweit(a,z.t,q.seit))/* FS15: mit Nachschritten */:taumel(p,z.t,z.wurf(4)*6,l,wieweit(a,z.t,q.seit),a.daze||0);
  return fussfrei(p,z.abstand)}});

// ══════ Mitten im eigenen Schlag getroffen ══════ Nur Kopf und Brust zucken, Faust und Ziel bleiben
N.kern.zucken=(z,p,id)=>{if(!/^faust/.test(id)||/^faust-(treffer|deckung|abwehr|klammern)$/.test(id))return p;const q=von(z);if(!q||q.seit>.34)return p;const u=q.seit,r=regler(z.koennen?z.koennen.eigen:6),e=(u<.045?u/.045:1-sanft((u-.045)/.295))*Math.min(1.2,q.g*r.getroffen),k=ANTWORT[q.id].kopf;
 const K=ANTWORT[q.id].K[1][1],o=Object.assign({},p);o.k=p.k?[p.k[0]+K.k[0]*.8*e,p.k[1]+K.k[1]*.7*e,p.k[2]+(K.k[2]-G.k[2])*.6*e]:p.k;o.l=(p.l||0)-(k?1.6:-1)*e;o.t=(p.t||0)+(k?.6:1.8)*e;if(K.um)o.um=.28*Math.min(1,e);return o};

// ══════ Schweiß und Staub ══════ Aus der Zeit gerechnet, nichts wird gemerkt außer dem Ort. Höchstens SPUR zugleich
const SPUR=12,L=[];let kampf=null;
function merke(b,q){if(L.length>=SPUR)L.shift();L.push(q)}
{const i0=M.combatResponses&&M.combatResponses.impact;if(i0)M.combatResponses.impact=function(a,b,d,fern,w,part){const r=i0.apply(this,arguments);try{if(!fern&&b&&b.g&&a&&M.weapon(b).id==='fist'){const g=staerke(d,false),kopf=KOPF[part];if(kf(kopf,g))merke(b,{b,t:M.s.battle.time,kopf:!!kopf,g,weg:Math.sign(b.x-a.x)||1,x:null,n:b.id})}}catch(e){}return r}}
function kf(kopf,g){return kopf?g>.82:g>1}
const wuerfel=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
{const o0=M.battleOverlay;M.battleOverlay=function(ctx,b){o0&&o0.apply(this,arguments);if(!L.length||!b)return;if(kampf!==b){kampf=b;for(let i=L.length-1;i>=0;i--)if(!b.actors.includes(L[i].b))L.splice(i,1)}if(M.kinoCam&&M.kinoCam.hideScenery||M.renderTest&&M.renderTest.effects===false)return;
  for(let i=L.length-1;i>=0;i--){const q=L[i],u=b.time-q.t;if(u>.7||u<0){if(u>.7)L.splice(i,1);continue}if(q.x==null){const s=q.kopf?N.kern.stelle(q.b,'head'):{x:q.b.x,y:q.b.y+2};if(!s)continue;q.x=s.x;q.y=s.y}
   const n=q.kopf?Math.min(6,Math.round(2+q.g*2.6)):4;ctx.save();for(let k=0;k<n;k++){const z=wuerfel(q.t*7+k*3.1),y=wuerfel(q.t*11+k*5.7);if(q.kopf){const v=u/(.32+.25*z);if(v>=1)continue;const X=q.x+q.weg*(6+(16+30*z)*u*1.7),Y=q.y-5-(26+38*y)*u+165*u*u;ctx.globalAlpha=.8*(1-v*v);ctx.fillStyle=k%3?'#cfeeee':'#f2ffff';ctx.fillRect(Math.round(X*2)/2,Math.round(Y*2)/2,1.5,k%2?1.5:2.5)}
     else{const v=(u-.12)/.5;if(v<=0||v>=1)continue;const X=q.x+q.weg*(6+10*z*v)+(k-1.5)*3,Y=q.y-1-3.5*y*v;ctx.globalAlpha=.34*(1-v);ctx.fillStyle='#d9c08c';ctx.fillRect(X,Y,2.5+2*v,1.5+v)}}ctx.restore()}}}
N.getroffen={ANTWORT,forme,art,staerke,taumel,ende,von};
})();
