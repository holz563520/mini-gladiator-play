// WAS DIE DATEI TUT: Klangstil „Pole Swing“ für „Knock on Our Pole“ der Skeleton Crew (BARDE_FAHRPLAN.md): laufender Bass auf der Harfe, Laute auf zwei und vier, Kessel und Löffel im Swing, ein Buntspecht als Schlagzeug, ein Husky, der Scat singt, und das böse Ende als Geräusche.
// Nur im Hintergrundkern (gesang-worker.js lädt sie bei "stil":"poleswing" in melodien.json). band(plan, n, hilfe) → {mix, spiel, kette, mund} wie bei holeStil dort beschrieben; mix ist etwas länger als n, damit das letzte „Kix“ ausklingt.
// Wann etwas klingt, steht nur in stil/poleswing-takt.js; die Szene (ludus/barde-poleswing.js) liest dieselben Listen. In melodien.json unter band freiwillig: "laute", "harfe", "trommel", "husky", "specht" (Anteile, sonst 1).
// Gleicher Seed, gleicher Ton. Keine Aufnahmen, alles gerechnet.
'use strict';
if(!(self.AT3STIL&&self.AT3STIL.shanty))importScripts('stil/shanty.js?v=e66e475d');
if(!self.AT3POLESWING)importScripts('stil/poleswing-takt.js?v=e66e475d');
(()=>{
 const {zufall,rassel,dumpf,stampf}=self.AT3STIL.shanty.teile,T=self.AT3POLESWING,{sin,exp,min,max,floor,round,PI,abs}=Math,TAU=2*PI,hz=m=>440*2**((m-69)/12),weich=x=>{x=max(0,min(1,x));return x*x*(3-2*x);};

 // ---------- Der Husky ----------
 // Vokale als drei Resonanzen; Silbe = Mitlaut am Anfang und ein Weg durch die Vokale. s vor dem Schlag, damit der Vokal genau auf ihm liegt
 const VOK={a:[880,1330,2700],u:[370,840,2400],i:[330,2350,3100],o:[540,900,2500],e:[600,1850,2700],w:[300,640,2300],r:[430,1050,1650],y:[290,2300,3000]};
 const SILBE={skoo:['sk','u'],skee:['sk','i'],bee:['b','i'],be:['b','i'],dee:['d','i'],dah:['d','a'],da:['d','a'],ba:['b','a'],bow:['b','au'],dow:['d','au'],wow:['','wau'],wa:['','wa'],whoa:['','woa'],doo:['d','u'],do:['d','u'],ow:['','au'],a:['','e'],roo:['','ruuu'],ruh:['','ra'],yeee:['','yi'],yeah:['','yea'],wap:['','we'],yip:['','yi'],ai:['','ai'],yi:['','yai'],yiii:['','yiii']};
 function husky(out,at,sek,midi,name,v,z,SR){
  const [mit,weg]=SILBE[name]||SILBE.ba,n=floor(sek*SR),jault=/roo|yeee|whoa|yiii/.test(name),faellt=/ow|yeah|ruh/.test(name),ph=new Float64Array(18),rate=5.4+z()*.8;let A=new Float64Array(18),C=0,lu=0,lb=0;
  // Mitlaut: Rauschen (s) und ein kurzer Knall (k, b, d)
  if(mit==='sk'){let h=0,a=0;const m=floor(.075*SR);for(let i=0;i<m;i++){const j=at-m-floor(.012*SR)+i,w=z()*2-1;h=w-a;a=w;if(j>=0)out[j]+=.13*v*h*sin(PI*i/m);}}
  if(mit){const m=floor(.014*SR),f=mit==='b'?.12:mit==='d'?.4:.6;let a=0;for(let i=0;i<m;i++){a+=f*(z()*2-1-a);const j=at-floor(.004*SR)+i;if(j>=0&&j<out.length)out[j]+=(mit==='b'?1.6:.8)*v*a*(1-i/m)**2;}}
  for(let i=0;i<n&&at+i<out.length;i++){
   const t=i/SR,u=i/n;if(at+i<0)continue;
   if(i%16===0){
    let m=midi;m+=-(jault?5.5:2.6)*(1-weich(t/(jault?.12:.045)));                         // rutscht von unten an
    if(jault&&t<.17&&t>.12)m+=1.3;                                                        // die Stimme kippt
    if(faellt)m-=4*weich((u-.55)/.45);if(name==='whoa')m-=17*weich((u-.15)/.85);if(name==='yiii')m-=9*weich((u-.1)/.9);if(name==='yi'||name==='ai')m+=2.2*sin(PI*u)-1;
    if(sek>.5&&name!=='whoa')m+=.42*weich((t-.22)/.3)*sin(TAU*rate*t);m+=.12*(z()-.5);
    const f=hz(m),q=u*.999*(weg.length-1),k=weg.length>1?Math.min(weg.length-2,floor(q)):0,kurz=/[wry]/.test(weg[0])&&weg.length>1;      // Gleitlaut am Anfang höchstens 70 ms
    let a=VOK[weg[k]],b=VOK[weg[min(weg.length-1,k+1)]],w=weich(q-k);
    if(kurz){const g=min(.07,sek*.35);if(t<g){a=VOK[weg[0]];b=VOK[weg[1]];w=weich(t/g);}else{const r=weg.slice(1),x=(t-g)/max(.01,sek-g)*.999*(r.length-1),y=r.length>1?min(r.length-2,floor(x)):0;a=VOK[r[y]];b=VOK[r[min(r.length-1,y+1)]];w=weich(x-y);}}
    const auf=mit?weich(t/.03)*.6+.4:1,F=[0,1,2].map(j=>(a[j]+(b[j]-a[j])*w)*(j?1:auf));
    C=TAU*f/SR;let s=0;for(let h=1;h<=18;h++){const x=h*f,R=(c,B)=>1/(1+((x-c)/B)**2);A[h-1]=x>9000?0:h**-.8*(.07+1.1*R(F[0],150)+.8*R(F[1],190)+.38*R(F[2],320)+(h===1?.22:0));s+=A[h-1]**2;}
    s=1/Math.sqrt(s);for(let h=0;h<18;h++)A[h]*=s;
   }
   let y=0;for(let h=0;h<18;h++)if(A[h]){ph[h]+=C*(h+1);y+=A[h]*sin(ph[h]);}
   const w=z()-.5;lu+=.4*(w-lu);lb+=.07*(lu-lb);
   const e=min(1,i/(mit?90:260))*weich((n-i)/(SR*min(.07,sek*.3)))*(jault?.75+.25*weich(t/.3):1-.25*u),rauh=1+.22*sin(TAU*33*t)*exp(-t*7);      // ein wenig Knurren im Ansatz
   out[at+i]+=v*e*(.62*y*rauh+.16*(lu-lb));
  }
  if(name==='wap'||name==='yip'){const j=at+n;for(let i=0;i<220&&j+i<out.length;i++)out[j+i]+=.12*v*(z()*2-1)*(1-i/220)**2;}
 }
 // ---------- Der Specht ----------
 // Schnabel auf Holz: drei kurze Resonanzen und ein harter Klick. Auf dem Kopf tiefer und länger: hohl
 function tok(out,at,v,hohl,z,SR,schwinge){
  if(at<0||at>=out.length)return;const d=1+.025*(z()-.5);
  for(const [f,tau,g] of hohl?[[392,.06,1],[655,.038,.7],[1090,.018,.3],[176,.04,.5]]:[[905,.014,1],[1480,.009,.8],[2390,.0055,.5],[318,.012,.45]])schwinge(out,at,f*d,tau,v*g);
  let h=0;for(let i=0;i<110&&at+i<out.length;i++){const w=z()*2-1;out[at+i]+=v*.55*(w-h)*(1-i/110)**3;h=w;}
 }
 // „Kix!“: harter Ansatz, heller Ton auf der Melodie, scharfes Ende
 function kix(out,at,midi,v,z,SR){
  let p=0,h=0;const f=hz(midi),n=floor(.105*SR),m=floor(.05*SR);
  for(let i=0;i<n&&at+i<out.length;i++){const t=i/SR,g=f*(1+.3*exp(-t*160)-.05*t/.1);p+=TAU*g/SR;out[at+i]+=v*min(1,i/40)*weich((n-i)/(.03*SR))*(sin(p)+.32*sin(2*p)+.12*sin(3*p));}
  for(let i=0;i<m&&at+n+i-500<out.length;i++){const w=z()*2-1;out[at+n+i-500]+=v*.3*(w-h)*sin(PI*i/m);h=w;}
  for(let i=0;i<90&&at+i<out.length;i++)out[at+i]+=v*.5*(z()*2-1)*(1-i/90)**2;
 }
 function flattern(out,von,bis,v0,v1,z,SR){for(let t=von;t<bis;t+=SR*.062){const v=v0+(v1-v0)*(t-von)/(bis-von),n=SR*.05|0,at=floor(t);let a=0,b=0;for(let i=0;i<n&&at+i<out.length;i++){a+=.3*(z()*2-1-a);b+=.08*(a-b);if(at+i>=0)out[at+i]+=v*(a-b)*sin(PI*i/n)**2;}}}
 // Rauschen mit wanderndem Klang: Bremsen, Wind, Wurf
 function zisch(out,von,bis,k0,k1,huelle,z){let a=0,b=0;for(let i=von;i<bis&&i<out.length;i++){const u=(i-von)/(bis-von),k=k0+(k1-k0)*u;a+=k*(z()*2-1-a);b+=k*.35*(a-b);if(i>=0)out[i]+=huelle(u)*(a-b);}}
 function brett(out,at,v,schwinge,z,SR){for(const [f,tau,g] of[[168,.075,1],[291,.05,.8],[463,.034,.6],[742,.02,.4],[96,.06,.8]])schwinge(out,at,f,tau,v*g);let h=0;for(let i=0;i<900&&at+i<out.length;i++){h+=.4*(z()*2-1-h);out[at+i]+=v*1.1*h*(1-i/900)**3;}}
 function knarz(out,at,sek,f,v,z,SR){const n=floor(sek*SR);let p=0,a=0;for(let i=0;i<n&&at+i<out.length;i++){const u=i/n;p+=f*(1+.5*sin(PI*u)+.25*z())/SR;if(p>=1){p-=1;a=1;}out[at+i]+=v*sin(PI*u)*a*sin(i*.33);a*=.985;}}

 async function band(plan,n0,h){
  const {SR,seed,spielt,at:zeit,kesselschlag,schwinge,pegle,m}=h,P=h.partitur,b=m.band||{},n=n0+floor(.35*SR),z=zufall(Math.imul(seed,1540483477)+1312),neu=()=>new Float32Array(n);
  const mix=neu(),trommel=neu(),loeffel=neu(),boden=neu(),eisen=neu(),hund=neu(),holz=neu(),ruf=neu(),luft=neu(),laerm=neu(),schrei=neu(),spiel={T:[],G:[],D:[]},ketteS=[],mund={T:[],G:[],D:[]},saiten=[],hat=w=>spielt.has(w),E=T.E,VOR=T.VORTAKTE*4;
  const wann=g=>max(0,min(n-1,zeit(round((g+VOR)*480)))),mensch=()=>floor(SR*.003*z());
  const zupf=(track,g,bis,midi,v)=>{const at=wann(g)+mensch();if(at<n-400)saiten.push({track,at,end:max(at+500,min(n,wann(bis))),midi,velocity:v,seed:(seed+saiten.length*131+track*971)>>>0});return at/SR;};
  // Akkord je Takt, gezählt ab dem Vorspiel
  const A=[];P.lines.forEach(l=>{const N=l.events.reduce((a,e)=>a+e.ticks,0)/1920,L=String(l.chords).trim().split(/\s+/);for(let i=0;i<N;i++)A.push(L[floor(i*L.length/N)]);});
  const akk=t=>AstraBand.chord(A[min(A.length-1,max(0,t))],P.transpose),tief=x=>{while(x>45)x-=12;while(x<34)x+=12;return x;};
  const refrain=g=>g>=32&&g<64||g>=96&&g<128,wild=g=>g>=96&&g<128,takte=floor((E.ende+VOR)/4);

  // ---------- Die Band ---------- ab „band“ bis zum letzten Schlag; am Ende noch einmal kurz, wenn der Husky davonläuft
  for(let t=0;t<takte;t++){
   const g=t*4-VOR,c=akk(t),r=tief(c[0]),naechste=tief(akk(t+1)[0]),terz=c[1]-c[0],flucht=g>=148&&g<152,solo=g>=E.duell&&g<E.wirbel,specht=g>=E.wirbel&&g<E.letzter;
   if(g<E.band||g>=E.bonk&&!flucht)continue;
   const L=flucht?.45:specht?.6:refrain(g)?1:.82;
   // Laufender Bass: vier Viertel, der letzte rückt um einen Halbton an den nächsten Grundton heran
   if(hat('D')&&!(flucht&&g>151)){const gleich=naechste===r,W=t%2?[r,r+7,r+9,gleich?r+7:naechste+(naechste>r?-1:1)]:[r,r+terz,r+7,gleich?r+9:naechste+(z()<.5?-1:1)];
    W.forEach((x,i)=>{if(flucht&&(g+i<149.5||g+i>=152))return;spiel.D.push([zupf(1,g+i,g+i+.92,x,(i%2?.78:.95)*L),min(1,.7*L)]);if(wild(g)&&i===3)zupf(1,g+i+T.S,g+i+.95,x,.5*L);});}
   // Laute: kurz auf zwei und vier, im letzten Refrain auch dazwischen
   if(hat('T')&&!specht){const hoch=[c[1]+12,c[2]+12,c[3]+(terz===4?9:10)].map(x=>x>66?x-12:x);for(const i of [1,3]){if(flucht&&g+i<149.5)continue;let s=0;hoch.forEach((x,j)=>{s=zupf(0,g+i+j*.018,g+i+.3,x,L*(.95-.1*j))||s;});spiel.T.push([s,L]);if(wild(g)&&i===3)hoch.forEach(x=>zupf(0,g+i+T.S,g+i+.9,x,.5));}}
   // Kessel eins und drei, Löffel auf zwei und vier und im Swing dazwischen
   if(hat('G')&&!(solo&&g<68)){for(const i of [0,2]){if(flucht&&g+i<149)continue;const a=wann(g+i)+mensch();kesselschlag(trommel,a,(i?.5:.72)*L,floor(z()*4e9),false);spiel.G.push([a/SR,.7*L]);}
    for(const [x,v] of [[0,.4],[1,.8],[1+T.S,.42],[2,.4],[3,.85],[3+T.S,.45]]){if(flucht&&g+x<149.5)continue;const a=wann(g+x);kesselschlag(loeffel,a,v*L,floor(z()*4e9),true);if(v>.7)spiel.G.push([a/SR,v*L]);}}
   if(refrain(g))for(const i of [0,2]){const a=wann(g+i);stampf(boden,a,i?.75:1,z,SR,schwinge,wild(g)?3:2);if(!i||wild(g)){rassel(eisen,a,.5,z,SR,false);ketteS.push([a/SR,.6]);}}
  }
  // Schlussakkord genau auf dem letzten Schlag, das Schild fährt hinein
  {const c=akk((E.bonk+VOR)/4),a=E.bonk;if(hat('T')){[0,1,2,3].forEach(j=>zupf(0,a+j*.02,a+2.2,c[j]+(j?12:0)-(c[j]>52?12:0),1));spiel.T.push([wann(a)/SR,1]);}if(hat('D')){[0,1,2].forEach(j=>zupf(1,a+j*.02,a+3,c[j],.8));spiel.D.push([wann(a)/SR,1]);}if(hat('G')){kesselschlag(trommel,wann(a),1,77,false);spiel.G.push([wann(a)/SR,1]);}
   // Tullius schaut langsam hinüber: vier schleichende Töne auf der Harfe
   if(hat('D'))[[133.4,7],[134,6],[134.64,5],[135.2,4]].forEach(([g,d],i)=>spiel.D.push([zupf(1,g,g+.5,tief(c[0])+d,.34+.06*i),.4]));}
  await h.luft();if(h.weg())return {mix,spiel};

  // ---------- Husky ---------- ein Oktave über Tullius
  const hoch=P.transpose+12;
  for(const [g,d,ton,name,v] of T.HUSKY)husky(hund,wann(g),d*60/h.bpm,ton+hoch,name,v,z,SR);
  await h.luft();if(h.weg())return {mix,spiel};
  // ---------- Specht ----------
  for(const [g,v,hohl] of T.HIEBE)tok(holz,wann(g),v,hohl,z,SR,schwinge);
  for(const [g,ton] of T.KIX)kix(ruf,wann(g),ton+P.transpose+36,g>150?.8:1,z,SR);
  flattern(luft,wann(E.anflug),wann(E.landung),.2,1,z,SR);flattern(luft,wann(E.flucht),wann(E.kippt+.3),1,.3,z,SR);flattern(luft,wann(150.2),wann(E.kopf),.2,.9,z,SR);
  // ---------- Geräusche ----------
  for(const [g,v] of T.PFOTEN){const a=wann(g);schwinge(boden,a,88+20*z(),.028,.75*v);schwinge(boden,a,190,.012,.35*v);}
  zisch(laerm,wann(E.bremst),wann(E.steht),.5,.12,u=>.5*(1-u)**.7*min(1,u*20),z);
  for(const g of E.schilder)knarz(laerm,wann(g),.32,95,.16,z,SR);knarz(laerm,wann(E.kippt-.1),.28,120,.3,z,SR);
  brett(laerm,wann(E.bonk),1,schwinge,z,SR);rassel(eisen,wann(E.bonk),.9,z,SR,true);ketteS.push([wann(E.bonk)/SR,.8]);
  zisch(laerm,wann(E.tritt-.5),wann(E.tritt),.05,.3,u=>.7*u*u,z);{const a=wann(E.tritt);schwinge(laerm,a,74,.07,1.1);schwinge(laerm,a,158,.03,.7);let q=0;for(let i=0;i<700&&a+i<n;i++){q+=.5*(z()*2-1-q);laerm[a+i]+=.9*q*(1-i/700)**3;}rassel(eisen,a,1,z,SR,true);ketteS.push([a/SR,1]);}
  {const a=wann(E.plumps);schwinge(laerm,a,66,.09,.3);schwinge(laerm,a,120,.04,.14);}
  {const a=wann(E.biss);for(let k=0;k<2;k++){const q=a+k*floor(.012*SR);schwinge(laerm,q,k?1250:860,.007,.7);schwinge(laerm,q,240,.03,.8);}let w=0;for(let i=0;i<500&&a+i<n;i++){w+=.6*(z()*2-1-w);laerm[a+i]+=.9*w*(1-i/500)**2;}}
  brett(laerm,wann(E.nagel),.42,schwinge,z,SR);tok(laerm,wann(E.nagel),.5,0,z,SR,schwinge);
  // Der Schrei: Tullius selbst, so hoch er kommt
  if(P.lines.length>T.ZEILEN){const s=h.stimmen.T,x=AstraGesang.render({title:'Ow',version:1,ppq:480,meter:4,unit:4,bpm:h.bpm,transpose:0,singer:{role:s.role,accent:'us',power:'strong'},lines:[{text:'Yow',split:'',chords:'',events:[{kind:'note',midi:min(74,s.high+3),ticks:480},{kind:'tie',midi:min(76,s.high+5),ticks:330},{kind:'tie',midi:s.high-4,ticks:330},{kind:'rest',midi:50,ticks:780}]}]},{}).data,von=wann(E.biss+.12)-1920;let p=0;for(const y of x)p=max(p,abs(y));for(let i=0;i<x.length&&von+i<n;i++)if(von+i>=0)schrei[von+i]+=x[i]/(p||1);mund.T.push([wann(E.biss)/SR,wann(E.los)/SR,1]);}

  // ---------- Mischen ----------
  const dazu=(a,g)=>{for(let i=0;i<n;i++)mix[i]+=g*a[i];},p={length:n,events:saiten};
  if(hat('T'))dazu(AstraBand.render(p,0),1.9*(b.laute??1));
  if(hat('D'))dazu(dumpf(AstraBand.render(p,1),2600,SR),2.7*(b.harfe??1));
  if(hat('G')){dazu(pegle(dumpf(trommel,1900,SR),.15),b.trommel??1);dazu(pegle(dumpf(loeffel,5200,SR),.065),b.trommel??1);}
  dazu(pegle(boden,.13),1);dazu(pegle(dumpf(eisen,1500,SR),.06),1);
  dazu(hund,.4*(b.husky??1));dazu(holz,.36*(b.specht??1));dazu(ruf,.17*(b.specht??1));dazu(pegle(luft,.05),b.specht??1);
  dazu(pegle(laerm,.75),1);dazu(schrei,.62);
  for(let i=n-6000;i<n;i++)mix[i]*=(n-i)/6000;
  for(const w of ['T','G','D'])spiel[w].sort((x,y)=>x[0]-y[0]);ketteS.sort((x,y)=>x[0]-y[0]);
  return {mix,spiel,kette:ketteS,mund,_spuren:{hund,holz,ruf}};
 }
 self.AT3STIL.poleswing={band,teile:{husky}};      // teile: benutzt auch stil/hound.js
})();
