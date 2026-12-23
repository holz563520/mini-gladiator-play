// WAS DIE DATEI TUT: Klang „Mönchsgesang“ für die Skeleton Crew (BARDE_FAHRPLAN.md): tiefer Chor mit langen Tönen, Gewölbehall, nach der ersten Strophe schwerer Kesselbeat, Bass und Harfe.
// Trägt sich als self.AT3STIL.choral = {band(plan, n, hilfe)} ein und gibt {mix, spiel:{T,G,D}, hall} zurück (Vertrag bei holeStil in gesang-worker.js). Nur im Hintergrundkern laden.
// Schalter in melodien.json: "band":{"beat":0} lässt den Kesselbeat weg, der Bass hält dann lange Töne. Alles gerechnet, keine Tonaufnahmen, kein Math.random.
// Klangbilder für die Gesänge über echte Meldungen (BD18a), nur mit "band":{"bild":…}, sonst bleibt alles wie zuvor: feierlich (Chor, Bass, Harfe, Kessel), pracht (Dur-Chor mit Terzen, Drehleier wie eine Orgel, Paukenwirbel),
//   duester (tiefer Bordun der Drehleier, Knochenflöte, Kessel wie ein Herzschlag), messe (leiser Chor, einzelne Leiertöne, Knochenflöte, nie ein Beat), schrein (Leier und Rahmentrommel im Schritt einer Prozession, Harfe).
//   Dazu "einsatz":[2,4] = nach wie vielen Zeilen der Beat kommen kann (der Seed wählt) und "leise" = Anteil des Kessels. Leier, Drehleier, Flöte und Rahmentrommel klingen mit denselben Klängen wie in stil/spielleute.js, erst dann geladen.
// Feste Lieder (BD18b), alles freiwillig: "still":[5,6] = in diesen Zeilen schweigen Kessel, Bass und Harfe, "tropfen":0 = kein Tropfen vor dem Einsatz,
//   "zutaten":[[Klang, Zeile (0 = Vorspiel), Schlag, Stärke], …] = einzelne Geräusche aus der Geschichte: holz (Löffel auf Holz), gong, magen (Knurren), schnarchen, kette (Ketten fallen), schloss (rastet ein), plumps (die Rübe). Alle dumpf.
'use strict';
(()=>{
 const AUSKLANG=2.4;                                             // Sekunden Nachhall hinter dem letzten Ton
 const hz=m=>440*2**((m-69)/12),weich=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
 const wuerfel=s=>()=>((s=Math.imul(s,1664525)+1013904223)>>>0)/4294967296;

 // Gewölbe: acht verschränkte Echos (Hadamard), hohe Töne verklingen früher. Merkt sich alles von Aufruf zu Aufruf, darum nahtlos über die Zeilen.
 function gewoelbe(SR,sek,dunkel,vorlauf){
  const L=[1481,1777,2039,2351,2677,2957,3307,3659],g=L.map(l=>.35355339*10**(-3*l/(SR*sek))),[B0,B1,B2,B3,B4,B5,B6,B7]=L.map(l=>new Float32Array(l)),[l0,l1,l2,l3,l4,l5,l6,l7]=L,[g0,g1,g2,g3,g4,g5,g6,g7]=g;
  let p0=0,p1=0,p2=0,p3=0,p4=0,p5=0,p6=0,p7=0,t0=0,t1=0,t2=0,t3=0,t4=0,t5=0,t6=0,t7=0,sperre=0,alt=0,z=0;
  const V=new Float32Array(4096),dv=Math.round(SR*vorlauf);      // Vorlauf, dahinter vier frühe Wände
  return x=>{
   const n=x.length,aus=new Float32Array(n);
   for(let i=0;i<n;i++){
    const roh=x[i];sperre=roh-alt+.985*sperre;alt=roh;V[z]=sperre;               // kein Brummen aufschaukeln
    const e=V[(z-dv)&4095],frueh=.6*V[(z-dv-389)&4095]-.5*V[(z-dv-617)&4095]+.6*V[(z-dv-1013)&4095]-.5*V[(z-dv-1429)&4095];z=(z+1)&4095;
    const y0=B0[p0],y1=B1[p1],y2=B2[p2],y3=B3[p3],y4=B4[p4],y5=B5[p5],y6=B6[p6],y7=B7[p7];
    t0+=dunkel*(y0-t0);t1+=dunkel*(y1-t1);t2+=dunkel*(y2-t2);t3+=dunkel*(y3-t3);t4+=dunkel*(y4-t4);t5+=dunkel*(y5-t5);t6+=dunkel*(y6-t6);t7+=dunkel*(y7-t7);
    const a0=t0*g0,a1=t1*g1,a2=t2*g2,a3=t3*g3,a4=t4*g4,a5=t5*g5,a6=t6*g6,a7=t7*g7;
    const b0=a0+a1,b1=a0-a1,b2=a2+a3,b3=a2-a3,b4=a4+a5,b5=a4-a5,b6=a6+a7,b7=a6-a7,c0=b0+b2,c1=b1+b3,c2=b0-b2,c3=b1-b3,c4=b4+b6,c5=b5+b7,c6=b4-b6,c7=b5-b7;
    B0[p0]=c0+c4+e;B1[p1]=c1+c5+e;B2[p2]=c2+c6-e;B3[p3]=c3+c7-e;B4[p4]=c0-c4+e;B5[p5]=c1-c5+e;B6[p6]=c2-c6-e;B7[p7]=c3-c7-e;
    if(++p0===l0)p0=0;if(++p1===l1)p1=0;if(++p2===l2)p2=0;if(++p3===l3)p3=0;if(++p4===l4)p4=0;if(++p5===l5)p5=0;if(++p6===l6)p6=0;if(++p7===l7)p7=0;
    aus[i]=.3*(y0-y1+y2-y3+y4-y5+y6-y7)+.55*frueh;
   }
   return aus;
  };
 }

 // Eine Chorstimme auf „oh“: Obertöne unter drei Formanten, einmal als Welle vorgerechnet. Zwei leicht verstimmte Sänger je Ton.
 const FORMANT=[[430,75,1],[790,95,.5],[2450,170,.05],[3200,220,.02]];
 function welle(f){
  const N=2048,w=new Float32Array(N+1);let max=0;
  for(let h=1;h*f<4200;h++){
   let a=.045;for(const [m,b,g] of FORMANT)a+=g/(1+((h*f-m)/b)**2);
   a*=h**-.75;const ph=h*h*.7;for(let i=0;i<=N;i++)w[i]+=a*Math.sin(2*Math.PI*h*i/N+ph);
  }
  for(const x of w)max=Math.max(max,Math.abs(x));for(let i=0;i<=N;i++)w[i]/=max;
  return w;
 }
 const WELLEN=new Map();
 function halte(out,SR,at,bis,midi,g,rand,an=.5,ab=.55){
  const f=hz(midi),w=WELLEN.get(midi)||WELLEN.set(midi,welle(f)).get(midi),ende=Math.min(out.length,bis+Math.round(ab*SR)),A=an*SR,R=ab*SR;
  for(let k=0;k<2;k++){
   const cent=(k?5:-5)+4*(rand()-.5),d=2048*f*2**(cent/1200)/SR,rate=2*Math.PI*(4.3+.8*rand())/SR,p0=6.28*rand(),lang=2*Math.PI*(.17+.1*rand())/SR;let p=2048*rand();
   const von=Math.max(0,at+Math.round(.03*SR*rand()));let vib=0,atem=1;
   for(let i=von;i<ende;i++){
    const j=i-von;if(!(j&31)){vib=1+.0032*weich(j/SR/1.4)*Math.sin(rate*j+p0);atem=.86+.14*Math.sin(lang*j+p0);}
    p+=d*vib;while(p>=2048)p-=2048;const q=p|0;
    out[i]+=g*atem*weich(j/A)*weich((ende-i)/R)*(w[q]+(w[q+1]-w[q])*(p-q));
   }
  }
 }
 // Gleiche Töne in Folge werden ein langer Ton
 function lege(takte,ton){
  const T=[];for(const t of takte){const m=ton(t),l=T.at(-1);if(l&&l.m===m&&l.beat===t.beat)l.bis=t.bis;else T.push({m,at:t.at,bis:t.bis,beat:t.beat});}
  return T;
 }

 // Bass: gestrichene Sägezahnwelle, stark gedämpft und leicht übersteuert, damit ihn auch ein Handy hörbar macht
 function bass(out,SR,at,bis,midi,v,lang){
  const f=hz(midi),n=Math.min(out.length,bis)-at,d=f/SR,c=1-Math.exp(-2*Math.PI*300/SR),abkl=lang?1/(SR*6):1/(SR*1.5);let p=0,a=0,b=0;
  for(let i=0;i<n;i++){
   p+=d;if(p>=1)p-=1;const saege=2*p-1;a+=c*(saege-a);b+=c*(a-b);
   const huell=Math.min(1,i/(SR*(lang?.18:.012)))*weich((n-i)/(SR*.09))*Math.exp(-i*abkl);
   out[at+i]+=v*huell*(.62*Math.sin(2*Math.PI*p)+.75*Math.tanh(2.6*b));
  }
 }
 // Schwerer Schlag auf den Kessel: der Kessel selbst, darunter eine fallende Tiefe
 function wucht(out,SR,at,v){
  let p=0;const n=Math.min(out.length-at,Math.round(SR*.62));
  for(let i=0;i<n;i++){const t=i/SR;p+=2*Math.PI*(47+74*Math.exp(-t/.035))/SR;out[at+i]+=v*Math.tanh(1.7*Math.sin(p)*Math.exp(-t/.2))*Math.min(1,i/40)*weich((n-i)/2000);}
 }
 // Die Rübe: ein Tropfen, nichts weiter
 function plumps(out,SR,at,v){
  let p=0;const n=Math.min(out.length-at,Math.round(SR*.3));
  for(let i=0;i<n;i++){const t=i/SR;p+=2*Math.PI*(t<.03?430-4600*t:292+1500*(t-.03))/SR;out[at+i]+=v*Math.sin(p)*(t<.03?Math.min(1,i/60):Math.exp(-(t-.03)/.055))*weich((n-i)/900);}
 }

 // ── Geräusche aus der Geschichte (BD18b) ── jedes schreibt ab Abtastwert at in out, H = hilfe aus gesang-worker.js
 const sanft=(H,L)=>(out,at)=>{for(const [f,tau,g] of L)H.schwinge(out,at,f,tau,g);};
 const GERAEUSCH={
  holz:H=>sanft(H,[[310,.03,.85],[505,.02,.48],[172,.042,.5]]),
  gong:H=>sanft(H,[[98,1.1,.36],[147.5,.8,.2],[196.6,.62,.22],[294,.4,.09],[392,.26,.05]]),
  kette:H=>(out,at)=>{for(const [ab,v] of [[0,1],[.17,.7],[.41,.85],[.5,.4]])sanft(H,[[74,.13,.5*v],[163,.075,.26*v],[287,.05,.14*v],[431,.035,.07*v]])(out,at+Math.round(ab*H.SR));},
  schloss:H=>sanft(H,[[118,.05,.52],[236,.038,.4],[389,.025,.25]]),
  plumps:H=>(out,at)=>plumps(out,H.SR,at,.75),
  // Magenknurren: ein tiefer Ton, der stolpert und am Ende fragt
  magen:H=>(out,at)=>{const SR=H.SR,n=Math.min(out.length-at,Math.round(SR*1.15));let p=0,q=0;for(let i=0;i<n;i++){const t=i/SR,u=t/1.15;q+=2*Math.PI*(13-5*u+4*Math.sin(7*t))/SR;p+=2*Math.PI*(74+26*Math.sin(3.1*t+.4)+46*u*u*u)/SR;
   const b=.5+.5*Math.sin(q);out[at+i]+=.55*Math.sin(Math.PI*u)**.8*(.25+.75*b*b)*Math.tanh(1.3*(Math.sin(p)+.7*Math.sin(2*p+.6)+.4*Math.sin(3*p)));}},
  // dasselbe Schnarchen wie in der Pause vor dem Lied (gesang-worker.js)
  schnarchen:()=>(out,at)=>{const x=schnarche();for(let i=0;i<x.length&&at+i<out.length;i++)out[at+i]+=.5*Math.tanh(22*x[i]);}};

 // ── Klangbilder (BD18a) ──
 // Chor je Bild: [Halbtöne über dem Grundton, Lautstärke ohne Beat, mit Beat]; 't' = Terz des Akkords, voll = nur im Refrain dazu, laut = Begleitung insgesamt, damit der Text vorn bleibt
 const BILD={
  feierlich:{laut:.86,chor:[[0,1,.8],[7,.75,.55],[12,.55,.4]],voll:[[19,.34]],bass:1},
  pracht:{laut:.76,chor:[[0,.9,.8],[7,.7,.6],[12,.6,.5],['t',.34,.34]],voll:[[19,.36],[24,.2]],bass:1},
  duester:{laut:.86,chor:[[0,1,.95],[7,.4,.45],[12,.3,.35]],voll:[[12,.3]],bass:.9},
  messe:{laut:.72,chor:[[0,.6,.6],[7,.5,.5],[12,.42,.42]],voll:[['t',.24],[19,.26]],bass:.45},
  schrein:{laut:.88,chor:[[0,.9,.7],[7,.7,.55],[12,.4,.35]],voll:[[19,.3]],bass:.8}};
 async function bandBild(plan,n,H){
  const {SR,seed,spielt}=H,b=H.m.band,B=BILD[b.bild],Z=H.zeilen,wer=b.spieler||{},rand=wuerfel(seed^0x5ac3),N=n+Math.round(AUSKLANG*SR);
  if(!B)throw Error('Unknown choir picture: '+b.bild);
  const K=wer.T||wer.G||wer.D?holeStil('spielleute').klang:null,istRef=k=>/^(refrain|chorus)$/i.test(Z[k-1]?.teil||'');
  const takte=plan.events.filter(e=>e.track===0&&e.velocity===1).map(e=>({at:e.at,bis:e.end,grund:e.midi,moll:/m$/.test(e.name),zeile:e.line}));
  const E=b.einsatz||[4],einsatz=Math.min(E[(seed>>>5)%E.length],Z.length-2),beatAn=b.beat!==0;
  takte.forEach((t,i)=>{t.beat=beatAn&&t.zeile>einsatz&&!b.still?.includes(t.zeile);t.schluss=i===takte.length-1;t.voll=istRef(t.zeile);t.ende=t.schluss||takte[i+1].zeile!==t.zeile;t.s=(t.bis-t.at)/4;t.tief=t.grund>50?t.grund-12:t.grund;t.terz=t.moll?3:4;});
  const spiel={T:[],G:[],D:[]},mix=new Float32Array(N),raum=new Float32Array(N),merke=(w,at,v)=>spiel[w].push([at/SR,Math.max(.05,Math.min(1,v))]);
  const dazu=(x,g,r)=>{for(let i=0;i<N;i++){mix[i]+=g*x[i];raum[i]+=r*x[i];}},daempfe=(x,f)=>{const c=1-Math.exp(-2*Math.PI*f/SR);let p=0,q=0;for(let i=0;i<N;i++){p+=c*(x[i]-p);q+=c*(p-q);x[i]=q;}return x;};
  const pause=async()=>{await H.luft();return H.weg();},halb={mix,spiel};

  // 1. Chor
  const chor=new Float32Array(N),lang=b.bild==='messe'?1.1:.5;
  for(const [d,ohne,mit] of B.chor){for(const l of lege(takte,t=>t.tief+(d==='t'?12+t.terz:d)))halte(chor,SR,l.at,l.bis,l.m,l.beat?mit:ohne,rand,lang,.6);if(await pause())return halb;}
  for(const [d,v] of B.voll)for(const t of takte)if(t.voll)halte(chor,SR,t.at,t.bis,t.tief+(d==='t'?12+t.terz:d),v,rand,lang,.6);
  H.pegle(chor,b.bild==='messe'?.13:b.bild==='pracht'?.18:.17);dazu(chor,.85,1);
  if(await pause())return halb;

  // 2. Bass: Tullius' tiefste Saite, bei anderem Instrument trägt er den Chor allein weiter
  const tiefe=new Float32Array(N),mitT=spielt.has('T'),laute=mitT&&!wer.T;
  for(const t of takte)if(t.beat||b.bild==='messe'&&t.zeile>0){
   const m=t.grund-12>=36?t.grund-24:t.grund-12,schlag=(ab,bis,ton,v,l)=>{const at=Math.round(t.at+ab*t.s);bass(tiefe,SR,at,Math.round(t.at+bis*t.s),ton,v,l);if(laute)merke('T',at,v);};
   if(t.schluss||b.bild==='messe'||b.bild==='duester')schlag(0,4,m,.8,true);
   else if(b.bild==='schrein'){schlag(0,1.9,m,.9);schlag(2,3.9,m+7,.65);}
   else{schlag(0,2.4,m,1);schlag(2.5,2.95,m,.6);schlag(3,3.9,t.zeile%2?m+7:m+12,.7);}
  }
  H.pegle(tiefe,.2*B.bass);dazu(tiefe,.95,0);
  if(await pause())return halb;

  // 3. Saiten: Harfe (Dormius) mit dem Beat, Leier (Tullius) von Anfang an, einzeln gezupft
  const harfe=[],leier=[],zupf=(L,at,bis,midi,v)=>L.push({track:1,at,end:Math.min(N,bis),midi,velocity:v,seed:(seed+at+midi*31)&0x7fffffff});
  for(const t of takte){
   if(spielt.has('D')&&!wer.D&&t.beat)(t.schluss?[0,7,12,12+t.terz,19,24]:b.bild==='pracht'?[0,7,12,12+t.terz,19,24,19,12+t.terz]:[0,7,12,12+t.terz,19,12+t.terz,12,7]).forEach((d,i)=>{const at=Math.round(t.at+i*(t.schluss?.22:.5)*t.s),v=i?.5+.12*(i%2):.8;zupf(harfe,at,t.schluss?t.bis+SR:t.bis,t.grund+d,v);merke('D',at,v);});
   if(mitT&&wer.T==='leier'){const g=t.tief,F=b.bild==='messe'?[[0,0,.8],[1,7,.45],[2,12,.55],[3,12+t.terz,.42]]:[[0,0,.85],[1.5,12,.45],[2,7,.65],[3,12+t.terz,.4]];
    for(const [ab,d,v] of t.schluss?[[0,0,.8],[.3,7,.5],[.6,12,.5],[.9,12+t.terz,.45],[1.2,19,.4]]:F){const at=Math.round(t.at+ab*t.s);zupf(leier,at,t.schluss?t.bis+SR:t.bis+t.s,g+d,v);merke('T',at,v);}}
  }
  if(harfe.length)dazu(AstraBand.render({length:N,events:harfe},1),2.1,1.26);
  if(leier.length)dazu(K.tiefpass(AstraBand.render({length:N,events:leier},1),3200,SR),b.bild==='messe'?3:2.6,2);
  if(await pause())return halb;

  // 4. Drehleier (Tullius): zwei Bordunsaiten, die je Takt an- und abschwellen; prächtig dazu Terz und Oktave wie eine Orgel
  if(mitT&&wer.T==='drehleier'){
   const x=new Float32Array(N),P=b.bild==='pracht';
   for(const t of takte){if(P&&!t.beat&&t.zeile)continue;const v=t.zeile&&!t.beat?.6:1,L=t.bis-t.at,schwell=i=>.72+.28*Math.sin(Math.PI*Math.min(1,Math.max(0,(i-t.at)/L)));
    for(const [d,g] of P?[[0,.45],[7,.3],[12,.3],[12+t.terz,.2],[19,.16]]:[[0,.55],[7,.3],[12,.2]])K.halte(x,K.SAITE,t.at-500,t.bis+500,hz(t.tief+d)*(1+.0012*(d%5)),v*g,1600,1600,SR,4,schwell);
    for(const i of [0,2])merke('T',Math.round(t.at+i*t.s),i?.5:.8);}
   H.pegle(K.tiefpass(x,P?1900:1100,SR),P?.13:.15);dazu(x,1,.6);
   if(await pause())return halb;
  }

  // 5. Knochenflöte (Dormius): tief und weich, nur im Vorspiel und in Zeilen, die er nicht singt
  if(spielt.has('D')&&wer.D==='floete'){
   const x=new Float32Array(N),hoch=m=>{while(m<62)m+=12;while(m>73)m-=12;return m;};let letzter=67;
   const ton=(t,ab,bis,m,v)=>{K.halte(x,K.ROHR,Math.round(t.at+ab*t.s),Math.round(t.at+bis*t.s)-300,hz(m),v,SR*.09,SR*.12,SR,12);merke('D',Math.round(t.at+ab*t.s),v);letzter=m;};
   for(const t of takte){if(t.zeile&&Z[t.zeile-1].wer.includes('D'))continue;const nah=[0,t.terz,7].map(d=>hoch(t.grund+d)).sort((a,c)=>Math.abs(a-letzter)-Math.abs(c-letzter)),v=t.zeile?.65:.95;
    if(t.ende&&t.zeile){ton(t,0,2,nah[0],v);ton(t,2,4,nah[1],v*.9);}else{ton(t,0,3,nah[1],v);ton(t,3,4,nah[0],v*.8);}}
   H.pegle(K.tiefpass(x,1900,SR),.075);dazu(x,1,1.1);
   if(await pause())return halb;
  }

  // 6. Schläge: Kessel als Beat, Wirbel oder Herzschlag; Rahmentrommel im Schritt. Alles oberhalb von rund 900 Hz gedämpft, nichts klirrt oder klickt
  if(beatAn&&(spielt.has('G')||!spielt.has('D'))){
   const x=new Float32Array(N),hau=(t,ab,v,blech,w)=>{const at=Math.round(t.at+ab*t.s);if(at>=N-SR*.1)return;if(w)wucht(x,SR,at,1.15*w);H.kesselschlag(x,at,v,seed+at*7,false);if(blech)H.kesselschlag(x,at+90,blech,seed+at*13,true);merke('G',at,v);};
   const fell=(t,ab,v)=>{const at=Math.round(t.at+ab*t.s);for(const [f,tau,g] of [[88,.15,1],[141,.09,.4],[190,.05,.16]])H.schwinge(x,at,f*(1+.03*(rand()-.5)),tau,v*g);merke('G',at,v);};
   for(const [i,t] of takte.entries()){
    if(!t.beat){if(b.bild==='pracht'&&takte[i+1]?.beat)for(let k=0;k<8;k++)hau(t,2+k/4,.25+.08*k,0,.12+.06*k);continue;}      // Paukenwirbel vor dem Einsatz
    if(wer.G==='rahmentrommel'){fell(t,0,1);if(!t.schluss){fell(t,2,.7);fell(t,3,.35);if(t.ende)fell(t,3.5,.45);}continue;}
    if(b.bild==='duester'){hau(t,0,.95,0,.9);if(!t.schluss){hau(t,.5,.5,0,.35);if(t.voll)hau(t,2,.7,.3,.5);}continue;}
    hau(t,0,1,0,1);if(t.schluss)continue;
    hau(t,2,.85,b.bild==='pracht'?.5:.9,.5);
    if(b.bild==='pracht'&&takte[i+1]?.voll&&!t.voll)for(let k=0;k<8;k++)hau(t,2+k/4,.3+.07*k,0,.15+.06*k);
    else{hau(t,2.75,.35,0,0);if(t.zeile%2===0&&t.ende)hau(t,3.5,.6,b.bild==='pracht'?.3:.7,.3);}
   }
   if(spiel.G.length){daempfe(x,wer.G?700:900);H.pegle(x,(wer.G?.4:b.bild==='duester'?.5:.6)*(b.leise??1));dazu(x,1,.14);}
  }

  // 7. Die Rübe: ein Tropfen in der Stille vor dem Einsatz, in der Totenmesse keiner
  const vor=takte.filter(t=>!t.beat&&t.zeile<=einsatz).at(-1);
  if(beatAn&&vor&&b.bild!=='pracht'&&b.tropfen!==0){const x=new Float32Array(N);plumps(x,SR,Math.round(vor.at+(vor.bis-vor.at)*.84),.13);dazu(x,.5,1.6);}

  // 8. Was in der Geschichte zu hören ist
  let mund=null;
  if(b.zutaten){
   const x=new Float32Array(N);
   for(const [name,zeile,schlag,v] of b.zutaten){
    const T=takte.filter(t=>t.zeile===zeile),t=T[Math.min(T.length-1,Math.floor(schlag/4))];if(!t)continue;if(!GERAEUSCH[name])throw Error('Unknown sound in the story: '+name);
    const at=Math.round(t.at+(schlag-4*T.indexOf(t))*t.s),y=new Float32Array(Math.min(N-at,Math.round(SR*3.4)));if(y.length<SR*.1)continue;
    GERAEUSCH[name](H)(y,0);for(let i=0;i<y.length;i++)x[at+i]+=v*y[i];
    if(name==='holz'&&spielt.has('G'))merke('G',at,v);
    if(name==='schnarchen'&&spielt.has('D'))((mund=mund||{}).D=mund.D||[]).push([(at/SR)+.15,(at/SR)+1.3,.3*v]);
   }
   daempfe(x,1500);dazu(x,.75,.35);if(spiel.G.length)spiel.G.sort((p,q)=>p[0]-q[0]);
  }

  if(await pause())return halb;
  const messe=b.bild==='messe',nass=gewoelbe(SR,messe?3.9:3.6,.6,.028)(raum),blende=i=>weich((N-1-i)/(SR*.7));
  for(let i=0;i<N;i++)mix[i]=B.laut*(mix[i]+(messe?.7:.55)*nass[i])*blende(i);
  const stimmraum=gewoelbe(SR,messe?3.9:3.6,.62,.034);let ort=0;
  const hall=x=>{const w=stimmraum(x);for(let i=0;i<x.length;i++,ort++)w[i]=((messe?.64:.78)*x[i]+.4*w[i])*blende(ort);return w;};
  for(const w of 'TGD')spiel[w]=spiel[w].filter(h=>h[0]<(N-1)/SR);
  return mund?{mix,spiel,hall,mund}:{mix,spiel,hall};
 }

 function band(plan,n,H){
  if(H.m.band?.bild)return bandBild(plan,n,H);
  const {SR,seed,spielt}=H,rand=wuerfel(seed^0x5ac3),beatAn=H.m.band?.beat!==0,N=n+Math.round(AUSKLANG*SR),Z=H.zeilen;
  // Takte: der betonte Grundton der Laute im Plan nennt Anfang, Ende, Akkord und Zeile (0 = Vorspiel)
  const takte=plan.events.filter(e=>e.track===0&&e.velocity===1).map(e=>({at:e.at,bis:e.end,grund:e.midi,moll:/m$/.test(e.name),zeile:e.line}));
  // Nach der ersten Strophe setzt die Band ein: vier Zeilen, bei kürzeren Liedern mit dem Refrain
  const refrain=Z.findIndex(z=>/^(refrain|chorus)$/i.test(z.teil||'')),einsatz=Math.max(1,Math.min(4,refrain<0?4:refrain,Z.length-1));
  for(const t of takte){t.beat=t.zeile>einsatz;t.schluss=t===takte.at(-1);t.voll=t.beat&&/^(refrain|chorus)$/i.test(Z[t.zeile-1].teil||'');}
  const spiel={T:[],G:[],D:[]},mix=new Float32Array(N),raum=new Float32Array(N);

  // 1. Chor: Grundton, Quinte und Oktave als lange Töne, im Refrain eine Stimme mehr
  const chor=new Float32Array(N),tief=t=>t.grund>50?t.grund-12:t.grund;
  for(const l of lege(takte,tief))halte(chor,SR,l.at,l.bis,l.m,l.beat?.8:1,rand);
  for(const l of lege(takte,t=>tief(t)+7))halte(chor,SR,l.at,l.bis,l.m,l.beat?.55:.75,rand);
  for(const l of lege(takte,t=>tief(t)+12))halte(chor,SR,l.at,l.bis,l.m,l.beat?.4:.55,rand);
  for(const t of takte)if(t.voll)halte(chor,SR,t.at,t.bis,tief(t)+19,.34,rand);
  H.pegle(chor,.17);

  // 2. Bass (Tullius, tiefste Saite) und Harfe (Dormius) ab dem Einsatz
  const mitT=spielt.has('T'),mitD=spielt.has('D'),mitG=spielt.has('G')||!mitD;
  const tiefe=new Float32Array(N),saiten=[];
  for(const t of takte)if(t.beat){
   const s=(t.bis-t.at)/4,m=t.grund-12>=36?t.grund-24:t.grund-12,schlag=(ab,bis,ton,v,lang)=>{const at=Math.round(t.at+ab*s);bass(tiefe,SR,at,Math.round(t.at+bis*s),ton,v,lang);if(mitT)spiel.T.push([at/SR,v]);};
   if(!beatAn||t.schluss)schlag(0,4,m,.8,true);
   else{schlag(0,2.4,m,1);schlag(2.5,2.95,m,.6);schlag(3,3.9,t.zeile%2?m+7:m+12,.7);}
   if(mitD){
    const dritte=t.moll?3:4,toene=[0,7,12,12+dritte,19,12+dritte,12,7];   // Achtel hinauf und hinunter
    (t.schluss?[0,7,12,12+dritte,19,24]:toene).forEach((d,i)=>{const at=Math.round(t.at+i*(t.schluss?.22:.5)*s),v=i?.5+.12*(i%2):.8;
     saiten.push({track:1,at,end:t.schluss?t.bis+SR:t.bis,midi:t.grund+d,velocity:v,seed:seed+at&0x7fffffff});spiel.D.push([at/SR,v]);});
   }
  }
  H.pegle(tiefe,.2);
  const harfe=saiten.length?AstraBand.render({length:N,events:saiten},1):null;

  // 3. Kessel: Eins mit Wucht, Drei mit Löffeln, dazwischen fast nichts
  const kessel=new Float32Array(N);let erster=0;
  if(beatAn&&mitG)for(const t of takte)if(t.beat){
   const s=(t.bis-t.at)/4,hau=(ab,v,blech,w)=>{const at=Math.round(t.at+ab*s);if(w)wucht(kessel,SR,at,1.15*w);H.kesselschlag(kessel,at,v,seed+at*7,false);if(blech)H.kesselschlag(kessel,at+90,blech,seed+at*13,true);spiel.G.push([at/SR,Math.min(1,v)]);};
   erster=erster||t.at;
   hau(0,1,0,1);if(t.schluss)continue;
   hau(2,.85,.9,.5);hau(2.75,.35,0,0);
   if(t.zeile%2===0&&takte.some(x=>x.at>t.at&&x.zeile===t.zeile)===false)hau(3.5,.6,.7,.3);        // kleiner Auftakt zur nächsten Zeile
  }
  // Schwere Zeltplane statt Blech: oberhalb von rund 900 Hz gedämpft, damit nichts klirrt oder klickt
  let d1=0,d2=0;const dc=1-Math.exp(-2*Math.PI*900/SR);if(spiel.G.length){for(let i=0;i<N;i++){d1+=dc*(kessel[i]-d1);d2+=dc*(d1-d2);kessel[i]=d2;}H.pegle(kessel,.62);}

  // 4. Der Tropfen in der Stille vor dem Einsatz
  const tropfen=new Float32Array(N),vor=takte.filter(t=>!t.beat).at(-1);
  if(vor)plumps(tropfen,SR,Math.round(vor.at+(vor.bis-vor.at)*.84),.13);

  for(let i=0;i<N;i++){
   const h=harfe?harfe[i]*2.1:0;
   mix[i]=.85*chor[i]+tiefe[i]*.95+h+kessel[i]+.5*tropfen[i];
   raum[i]=chor[i]+.6*h+.12*kessel[i]+1.6*tropfen[i];
  }
  const nass=gewoelbe(SR,3.6,.6,.028)(raum),ende=i=>weich((N-1-i)/(SR*.7));
  for(let i=0;i<N;i++)mix[i]=(mix[i]+.55*nass[i])*ende(i);

  // Hall auf den Stimmen: eigener Raum, wird Zeile für Zeile gefüttert
  const stimmraum=gewoelbe(SR,3.6,.62,.034);let ort=0;
  const hall=x=>{const w=stimmraum(x);for(let i=0;i<x.length;i++,ort++)w[i]=(.78*x[i]+.4*w[i])*ende(ort);return w;};
  return {mix,spiel,hall};
 }
 (self.AT3STIL=self.AT3STIL||{}).choral={band,gewoelbe};   // gewoelbe: derselbe Hall für satz.js
})();
