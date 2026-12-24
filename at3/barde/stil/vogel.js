// WAS DIE DATEI TUT: Klangstil „Vogel“ für das ironische Heldenlied „Lovely, Noble Bird“ der Skeleton Crew (BARDE_FAHRPLAN.md): Laute, Kessel, Harfe und Chor ganz groß, dazu ein Vogel, der anfliegt, landet und mitsingt, bis Tullius zubeißt. Nur im Hintergrundkern (gesang-worker.js lädt sie bei "stil":"vogel" in melodien.json).
// band(plan, n, hilfe) → {mix, spiel, kette, mund} wie bei holeStil in gesang-worker.js beschrieben. mix ist länger als n: Schlussakkord und Rülpser klingen nach.
// Ablauf fest an acht Zeilen: 0–1 Vogel kreist, 2 er landet auf „arm“, 3 er gurrt, 4–5 (Refrain) er singt die Melodie drei Oktaven höher mit, danach zwei Takte ohne Gesang (Triller, Biss, Kauen, Schlucken), 6 fast stumm, 7 der große Schluss.
// In melodien.json unter band freiwillig: "laute", "harfe", "trommel", "chor", "vogel", "biss" (Anteile, sonst 1). Hier darf es zwitschern, es ist ein Vogel. Gleicher Seed, gleicher Ton. Keine Aufnahmen, alles gerechnet.
'use strict';
if(!(self.AT3STIL&&self.AT3STIL.shanty))importScripts('stil/shanty.js?v=38f1a194');
(()=>{
 const {zufall,rassel,dumpf,stampf}=self.AT3STIL.shanty.teile,{sin,exp,min,max,floor,round,PI,abs}=Math,hz=m=>440*2**((m-69)/12);

 // Vogelstimme. toene: [von, bis, MIDI, Triller 0…1] in Abtastwerten. Jeder Ton rutscht kurz von unten an
 function singvogel(out,toene,v,z,SR,schluss=1e9){
  let p=0;
  for(const [von,bis,midi,triller] of toene){
   const f=hz(midi),n=bis-von,ph=6*z();
   for(let i=0;i<n;i++){
    const j=von+i;if(j<0||j>=out.length||j>=schluss)break;                       // schluss: mitten im Ton ist Ruhe
    const t=i/SR,g=f*(1-.22*exp(-t*70))*(1+.012*sin(2*PI*7*t+ph)*min(1,t*6)+(triller?.075*triller*sin(2*PI*17*t):0));
    p+=g/SR;if(p>1)p-=1;
    const a=min(1,i/160)*min(1,(n-i)/500)*(triller?.72+.28*sin(2*PI*17*t+1):1);
    out[j]+=v*a*(sin(2*PI*p)+.1*sin(4*PI*p));
   }
  }
 }
 // Kurzer Ruf aus zwei, drei Tönen
 const piep=(out,at,midi,v,z,SR,folge=[0,4,2])=>folge.forEach((d,i)=>singvogel(out,[[at+floor(i*.105*SR),at+floor((i*.105+.085)*SR),midi+d,0]],v*(1-.12*i),z,SR));
 // Flügel: gedämpfte Luftstöße. Schwere Vögel schlagen langsam
 function fluegel(out,von,bis,v0,v1,z,SR){
  for(let t=von,k=0;t<bis;t+=SR*(.13+.012*k),k++){
   const u=(t-von)/(bis-von),v=v0+(v1-v0)*u,n=SR*.1|0,at=floor(t);let a=0,b=0;
   for(let i=0;i<n&&at+i<out.length;i++){const h=sin(PI*i/n)**2;a+=.13*(z()*2-1-a);b+=.13*(a-b);out[at+i]+=v*3*h*b;}
  }
 }
 // Knacken: ein trockener Bruch aus vielen kleinen Splittern
 function knack(out,at,v,sek,splitter,z,SR){
  for(let k=0;k<splitter;k++){
   const ab=at+floor(sek*SR*(k/splitter)**1.5+z()*90),n=130+floor(420*z()),g=v*(k?.3+.5*z():1),f=.25+.4*z();let h=0;
   for(let i=0;i<n&&ab+i<out.length;i++){h+=f*(z()*2-1-h);out[ab+i]+=g*h*min(1,i/8)*(1-i/n)**3;}
  }
 }
 // Kauen: dumpfes Mahlen mit ein paar kleinen Knochen darin
 function kau(out,at,v,z,SR){
  const n=SR*.17|0;let a=0,b=0;
  for(let i=0;i<n&&at+i<out.length;i++){const u=i/n;a+=.09*(z()*2-1-a);b+=.09*(a-b);out[at+i]+=v*4*b*sin(PI*u)**1.4*(.65+.35*sin(2*PI*38*i/SR));}
  knack(out,at+floor(.03*SR),.34*v,.09,5,z,SR);
 }
 // Schlucken: ein Ton rutscht weg und kommt hohl wieder hoch
 function schluck(out,at,v,SR){let p=0;const n=SR*.23|0;for(let i=0;i<n&&at+i<out.length;i++){const u=i/n,f=u<.45?250-300*u:115+330*(u-.45);p+=2*PI*f/SR;out[at+i]+=v*sin(p)*(sin(PI*min(1,u/.45))**.8*(u<.45?1:0)+(u>=.45?sin(PI*(u-.45)/.55)**1.3:0));}}
 // Rülpser: grobe Stimmlippenstöße durch einen weiten Hals, sehr zufrieden
 function ruelps(out,at,v,z,SR){
  const n=SR*.62|0;let p=0,y1=0,y2=0,w1=0,w2=0,f0=78;
  for(let i=0;i<n&&at+i<out.length;i++){
   const u=i/n;p+=f0/SR;if(p>=1){p-=1;f0=(84-26*u)*(.8+.4*z());}
   const x=exp(-9*p)*(1+.5*(z()-.5))-.11,A=.985,B=.975,c1=2*A*Math.cos(2*PI*(480-130*u)/SR),c2=2*B*Math.cos(2*PI*(960-160*u)/SR);
   const a=x+c1*y1-A*A*y2;y2=y1;y1=a;const b=x+c2*w1-B*B*w2;w2=w1;w1=b;
   out[at+i]+=v*(a+.6*b)*min(1,i/900)*(1-u)**.8;
  }
 }
 // Chor hinter Tullius: „Ah“ über zwei Takte, ein Ton je Takt
 function ah(s,toene,bpm){
  return AstraGesang.render({title:'Ah',version:1,ppq:480,meter:4,unit:4,bpm,transpose:0,singer:{role:s.role,accent:'us',power:'normal'},lines:[{text:'Ah',split:'',chords:'',events:[{kind:'note',midi:toene[0],ticks:1920},{kind:'tie',midi:toene[1],ticks:1680},{kind:'rest',midi:50,ticks:240}]}]},{}).data;
 }
 const inLage=(midi,s)=>{while(midi>s.high)midi-=12;while(midi<s.low)midi+=12;return midi;};

 async function band(plan,n0,h){
  const {SR,seed,spielt,at:zeit,kesselschlag,schwinge,pegle,m}=h,P=h.partitur,b=m.band||{},n=n0+floor(1.7*SR),z=zufall(Math.imul(seed,1540483477)+909),neu=()=>new Float32Array(n);
  const mix=neu(),trommel=neu(),boden=neu(),eisen=neu(),chor=neu(),vogel=neu(),luft=neu(),biss=neu(),satt=neu(),spiel={T:[],G:[],D:[]},ketteS=[],saiten=[],mund={T:[],G:[],D:[]},hat=w=>spielt.has(w);
  // Anfang jeder Zeile in Ticks; Nummern wie im Kopf beschrieben, kürzere Lieder (Hörprobe) dürfen Zeilen weglassen
  const S=[];let start=0;P.lines.forEach(l=>{S.push(start);start+=l.events.reduce((a,e)=>a+e.ticks,0);});
  const Z=h.zeilen,refrain=i=>/^(refrain|chorus)$/i.test((Z[i]||{}).teil||''),letzterR=Z.reduce((a,_,i)=>refrain(i)?i:a,-1),ende=Z.length-1;
  const wann=(k,schlag)=>max(0,min(n-1,zeit(S[k+1]+schlag*480))),mensch=()=>floor(SR*.005*z());
  const zupf=(track,at,bis,midi,v)=>{if(at<n-300)saiten.push({track,at,end:max(at+500,min(n,bis)),midi,velocity:v,seed:(seed+saiten.length*131+track*971)>>>0});};
  const schrumm=(at,bis,akk,v,auf)=>{(auf?[3,2,1]:[0,1,2,3]).forEach((j,q)=>zupf(0,at+floor(q*SR*(auf?.007:.012)),bis,akk[j],v*(1-.06*q)));spiel.T.push([at/SR,min(1,v)]);};
  const kessel=(at,v,loeffel=false)=>{kesselschlag(trommel,at,v,floor(z()*4e9),loeffel);spiel.G.push([at/SR,min(1,v)]);};
  const wirbel=(von,bis,v0,v1)=>{for(let t=von,k=0;t<bis;t+=.083*SR,k++)kessel(floor(t),max(.06,(v0+(v1-v0)*(t-von)/(bis-von))*(k%2?.8:1)));};

  // ---------- Die Band ----------
  P.lines.forEach((l,q)=>{
   const k=q-1,takte=l.events.reduce((a,e)=>a+e.ticks,0)/1920,namen=String(l.chords).trim().split(/\s+/),R=refrain(k),nach=letzterR>=0&&k>letzterR;
   for(let i=0;i<takte;i++){
    const akk=AstraBand.chord(namen[floor(i*namen.length/takte)],P.transpose),tief=akk[0]>=45?akk[0]-12:akk[0],a=x=>wann(k,4*i+x)+mensch(),danach=k>=0&&i>=2;
    if(danach){                                                                        // der Vogel hat das Wort: ein letzter Schlag, dann hält alles still
     if(i===2){if(hat('T'))schrumm(a(0),a(2.5),akk,.9);if(hat('G'))kessel(a(0),1);if(hat('D'))akk.forEach((x,j)=>{zupf(1,a(0)+floor(j*.05*SR),a(3),x,.6);});spiel.D.push([a(0)/SR,.7]);}
     continue;}
    if(nach&&k<ende){if(hat('T')&&i===0){zupf(0,a(0),a(3),tief,.6);spiel.T.push([a(0)/SR,.5]);}continue;}      // peinliche Stille
    if(nach&&k===ende){                                                                // großer Schluss, als wäre nichts gewesen
     if(i===0){if(hat('T')){schrumm(a(0),a(2),akk,.7);schrumm(a(2),a(4),akk,.85);}if(hat('G'))wirbel(a(1),a(4),.1,.8);}
     else{if(hat('T')){schrumm(a(0),a(2),akk,1);schrumm(a(2),n,akk,1);}if(hat('G')){kessel(a(0),1);kessel(a(2),1);}
      if(hat('D')){[0,1,2,3].forEach(j=>zupf(1,a(2)+floor(j*.045*SR),n,akk[j],.75));[0,1,2,3].forEach(j=>zupf(1,a(2)+floor((.18+j*.045)*SR),n,akk[j]+12,.6));spiel.D.push([a(2)/SR,1]);}
      stampf(boden,a(2),1.2,z,SR,schwinge,3);const c=a(2);rassel(eisen,c,.8,z,SR,true);ketteS.push([c/SR,.8]);}
     continue;}
    const g=k<0?1:R?1:.7+.08*k;                                                       // wächst von Zeile zu Zeile
    if(hat('T')){schrumm(a(0),a(1.9),akk,g);if(R||k<0)schrumm(a(1.5),a(2),akk,.4*g,true);schrumm(a(2),a(3.9),akk,.8*g);schrumm(a(3),a(3.5),akk,.45*g,true);if(R)schrumm(a(3.5),a(4),akk,.45*g,true);zupf(0,a(0),a(3.8),tief,.9*g);}
    if(hat('D')){const L=[0,1,2,3,2,3,1,2];L.forEach((x,j)=>zupf(1,a(j/2),a(j/2+2),akk[x]+(j>1&&R?12:0),(j%4?.42:.65)*g));for(const j of [0,1,2,3])spiel.D.push([a(j)/SR,.6*g]);}
    if(hat('G')){kessel(a(0),g);if(R||k<0){kessel(a(2),.85*g);kessel(a(2.75),.45*g);}else kessel(a(2),.55*g);kessel(a(3),.6*g);if(i===takte-1&&(k<0||k===letzterR-2))wirbel(a(3),a(4),.15,.75);}
    if(R)for(const x of [0,2])stampf(boden,a(x),x?.7:1,z,SR,schwinge,max(1,spielt.size));
    if(R||k<0){const c=a(0);rassel(eisen,c,.5,z,SR,false);ketteS.push([c/SR,.5]);}
   }
  });
  await h.luft();if(h.weg())return {mix,spiel};

  // ---------- Chor: „Ah“ hinter den Zeilen von Tullius, so lange noch alles schön ist ----------
  for(let k=1;k<Z.length&&k<letzterR-1;k++){
   if(Z[k].wer.length>1)continue;
   const A=String(P.lines[k+1].chords).trim().split(/\s+/).slice(0,2).map(x=>AstraBand.chord(x,P.transpose));
   for(const [w,j] of [['G',0],['D',2]])if(hat(w)&&!Z[k].wer.includes(w)){
    const s=h.stimmen[w],t=ah(s,[inLage(A[0][j],s),inLage((A[1]||A[0])[j],s)],h.bpm),von=wann(k,0)-1920;let p=0;for(const x of t)p=max(p,abs(x));
    for(let i=0;i<t.length&&von+i<n;i++)if(von+i>=0)chor[von+i]+=t[i]/(p||1);
    mund[w].push([wann(k,0)/SR,wann(k,7.4)/SR,.55]);
   }
   await h.luft();if(h.weg())return {mix,spiel};
  }

  // ---------- Der Vogel ----------
  const hoch=P.transpose+36,lande=letzterR>=3?letzterR-3:-1;
  if(P.lines[0].events.length)piep(vogel,zeit(1920*max(0,P.lines[0].events.length-1)+480),hoch+67,.3,z,SR);
  for(let k=0;k<lande;k++)piep(vogel,wann(k,6.75),hoch+[67,72][k%2],.42+.1*k,z,SR,k%2?[0,3,7,3]:[0,4,2]);
  if(lande>=0){
   fluegel(luft,wann(lande,1.5),wann(lande,6),.25,1,z,SR);                              // kommt näher, setzt auf „arm“ auf
   const auf=wann(lande,6);stampf(boden,auf,.8,z,SR,schwinge,1);rassel(eisen,auf,.5,z,SR,false);ketteS.push([auf/SR,.5]);
   piep(vogel,wann(lande,6.6),hoch+69,.7,z,SR,[0,2,5]);
   piep(vogel,wann(lande+1,6.5),hoch+64,.6,z,SR,[5,3,0,0]);                              // gurrt, voller Vertrauen
  }
  for(let k=0;k<=letzterR;k++)if(refrain(k)){
   const L=[];let t=0;for(const e of P.lines[k+1].events){if(e.kind!=='rest'){const lang=e.ticks>600;L.push([wann(k,t/480),wann(k,(t+e.ticks*(lang?.95:.86))/480),e.midi+hoch,lang?.7:0]);}t+=e.ticks;}
   singvogel(vogel,L,.8,z,SR);
  }
  const lang=letzterR>=0?P.lines[letzterR+1].events.reduce((a,e)=>a+e.ticks,0)/480:0;
  if(lang>=16){
   // Sein großes Solo auf dem offenen Akkord. Der Schlusston wäre das hohe C gewesen
   const k=letzterR,L=[];[67,71,74,71,74,79].forEach((x,j)=>L.push([wann(k,8+j*.25),wann(k,8.23+j*.25),x+hoch,0]));L.push([wann(k,9.5),wann(k,12),81+hoch-2,1]);
   const zu=wann(k,11.25);singvogel(vogel,L,1.5,z,SR,zu);
   mund.T.push([wann(k,10.4)/SR,zu/SR,1]);
   knack(biss,zu,1.5,.16,17,z,SR);schwinge(biss,zu,92,.045,1.1);schwinge(biss,zu,176,.02,.5);
   fluegel(luft,zu+.06*SR,zu+.42*SR,.8,.1,z,SR);                                        // zwei letzte Flügelschläge
   [12.4,13.05,13.7].forEach((x,i)=>{const t=wann(k,x);kau(biss,t,1.3-.15*i,z,SR);mund.T.push([t/SR,(t+.12*SR)/SR,.45]);});
   schluck(biss,wann(k,14.7),.5,SR);
  }
  if(letzterR>=0&&letzterR<ende)ruelps(satt,n0+floor(.35*SR),1,z,SR),mund.T.push([n0/SR+.35,n0/SR+.9,.7]);

  // ---------- Mischen ----------
  const dazu=(a,g)=>{for(let i=0;i<n;i++)mix[i]+=g*a[i];},p={length:n,events:saiten};
  if(hat('T'))dazu(AstraBand.render(p,0),3*(b.laute??1));
  if(hat('D'))dazu(dumpf(AstraBand.render(p,1),3400,SR),2.2*(b.harfe??1));
  if(hat('G'))dazu(pegle(dumpf(trommel,2400,SR),.42),b.trommel??1);
  dazu(pegle(boden,.26),1);dazu(pegle(dumpf(eisen,1500,SR),.05),1);
  dazu(pegle(chor,.13),b.chor??1);dazu(vogel,.1*(b.vogel??1));dazu(pegle(luft,.14),b.vogel??1);dazu(pegle(biss,.8),b.biss??1);dazu(pegle(satt,.3),b.biss??1);
  for(let i=n-9000;i<n;i++)mix[i]*=(n-i)/9000;
  for(const w of ['T','G','D']){spiel[w].sort((x,y)=>x[0]-y[0]);mund[w].sort((x,y)=>x[0]-y[0]);}ketteS.sort((x,y)=>x[0]-y[0]);
  return {mix,spiel,kette:ketteS,mund};
 }
 self.AT3STIL.vogel={band,teile:{knack,kau,schluck}};      // teile: Kauen und Knacken auch für stil/sausagetango.js
})();
