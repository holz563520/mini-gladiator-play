// WAS DIE DATEI TUT: Die riesige Rockballade „Hold Me (I Am Cold)“ (BARDE_FAHRPLAN.md): Harfe wie ein Klavier, Laute als Sologitarre, Kessel als große Trommel mit Hall, Chor, dazu ein zitterndes Windspiel und eine dunkle Eule.
// Teil des Hintergrundkerns: gesang-worker.js lädt sie erst bei der Melodie „ballade-cold“, alle anderen Lieder gehen ihren alten Weg. Noten und Ablauf stehen nur in coldballad-noten.js. Nie im Hauptkern laden.
// Hinaus wie satz.js (kopf, stueck, fertig), dazu kopf.tiere = {je: Sekunden je Wert, W: Maul des Windspiels, E: Schnabel der Eule} (0–255), damit das Bild dem Ton folgt. Alles gerechnet, gleicher Seed = gleicher Ton.
// Benutzt aus dem Kern: SR, VOR, BLENDE, WER, sprache, singbar, deckel, luft, weg, schwinge, kette, holeStil (Gewölbe aus stil/choral.js), GAST.
'use strict';
if(!self.AT3COLDNOTEN)importScripts('stil/coldballad-noten.js?v=a6800c21');
(self.AT3STIL=self.AT3STIL||{}).coldballad=(()=>{
 const N=self.AT3COLDNOTEN,{sin,exp,min,max,floor,round,PI,abs,tanh}=Math,TAU=2*PI,hz=m=>440*2**((m-69)/12),weich=x=>x<=0?0:x>=1?1:x*x*(3-2*x),JE=.02;
 const zufall=seed=>{let s=seed>>>0;return()=>((s=Math.imul(s,1664525)+1013904223)>>>0)/4294967296;};
 const lies=t=>t.split(' ').map(x=>{const [m,b]=x.split(':');return{art:m==='r'?'rest':m[0]==='+'?'tie':'note',midi:m==='r'?50:+m.replace('+',''),b:+b};});
 const pegle=(x,ziel)=>{let p=0;for(let i=0;i<x.length;i++){const a=x[i]<0?-x[i]:x[i];if(a>p)p=a;}if(p>0){p=ziel/p;for(let i=0;i<x.length;i++)x[i]*=p;}return x;};
 const at=g=>VOR+round(g*SR*60/N.BPM);
 const tief=(x,f)=>{const k=1-exp(-TAU*f/SR);let a=0;for(let i=0;i<x.length;i++)x[i]=a+=k*(x[i]-a);return x;};
 const hoch=(x,f)=>{const k=1-exp(-TAU*f/SR);let a=0;for(let i=0;i<x.length;i++){a+=k*(x[i]-a);x[i]-=a;}return x;};
 // Obertöne nach Formanten: F = [[Mitte, Breite, Stärke], …]
 const farbe=(f,F,fall,n)=>{const A=[];let e=0;for(let h=1;h<=n&&h*f<11000;h++){let a=.05;for(const [m,b,s] of F)a+=s/(1+((h*f-m)/b)**2);a*=h**-fall;A.push(a);e+=a*a;}e=Math.sqrt(e);return A.map(a=>a/e);};
 // Eine Schwingung als Tabelle (viel schneller als jeden Oberton einzeln zu rechnen), lies mit Phase 0–1
 const TN=2048,welle=A=>{const w=new Float32Array(TN+1);A.forEach((a,h)=>{for(let i=0;i<TN;i++)w[i]+=a*sin(TAU*(((h+1)*i)%TN)/TN);});w[TN]=w[0];return w;},hol=(w,p)=>{const x=p*TN,i=x|0;return w[i]+(w[i+1]-w[i])*(x-i);};

 // ---------- Windspiel ---------- hoher Ton mit Vibrato und Kältezittern; erst dünn, im Refrain ein riesiges Heulen
 function windspiel(out,maul,z){let PH=0;
  N.HUND.forEach(([von,bis,midi,v,art],k)=>{
   const vor=art==='hoch'?N.HUND[k-1]:null,a=at(von)-(vor?0:floor(.03*SR)),e=at(bis),n=e-a,lang=n/SR,weiter=N.HUND[k+1]&&N.HUND[k+1][4]==='hoch',gross=v>.6,W=welle(farbe(hz(midi),gross?[[820,330,1],[1500,420,.8],[2900,600,.42]]:[[700,300,.8],[2600,700,.14]],gross?.5:1.5,gross?14:6)),rate=gross?6.3:8.4,tiefe=gross?.42:.5,p0=TAU*z();let C=0,am=0,lu=0,lb=0;
   for(let i=0;i<n&&a+i<out.length;i++){
    const t=i/SR,rest=lang-t;
    if(i%32===0){
     const da=vor?1:weich(t/(gross?.09:.13)),ab=weiter?1:weich(rest/(art?.5:.16));
     let m=vor?vor[2]+(midi-vor[2])*weich(t/.3):midi-(gross?4.5:2.5)*(1-weich(t/.13));if(!weiter)m-=(art?3:1.6)*(1-weich(rest/(art?.45:.14)));
     const vib=vor?1.25:gross?.35+.65*weich((t-.12)/.5)+(lang>4?.35*weich((t-2)/3):0):1,w=sin(TAU*rate*t+p0);
     m+=tiefe*vib*w+.07*sin(TAU*13.7*t);C=hz(m)/SR;
     am=da*ab*(1-(gross?.13:.32)*(.5-.5*w))*(lang>4?.82+.18*weich(t/3):1);
     const j=round((a+i)/SR/JE);if(j<maul.length)maul[j]=max(maul[j],round(255*min(1,v*am*(gross?1.08:1.25))));
    }
    PH+=C;if(PH>=1)PH-=1;const y=hol(W,PH);
    const w=z()-.5;lu+=.4*(w-lu);lb+=.08*(lu-lb);out[a+i]+=v*am*(y+(gross?.12:.3)*(lu-lb)*2);
   }});
 }
 // Zähneklappern: winzige trockene Schläge, in Schüben. Hört mit dem Flügel auf
 function klappern(out,von,bis,v,z){for(let p=at(von);p<at(bis);){const schub=5+floor(6*z());for(let k=0;k<schub&&p<at(bis);k++){for(const [f,g] of [[2350,1],[3700,.6],[1450,.4]])schwinge(out,p,f*(1+.05*(z()-.5)),.0045,v*g*(.6+.4*z()));p+=floor(SR*(.072+.012*z()));}p+=floor(SR*(.18+.3*z()));}}
 // Fiepen beim Zugreifen
 function fiep(out,g){const a=at(g),n=.2*SR|0;let p=0;for(let i=0;i<n;i++){const u=i/n;p+=TAU*(900+900*sin(PI*min(1,u*1.3)))/SR;out[a+i]+=.5*sin(p)*sin(PI*u)**.7;}}
 // ---------- Eule ---------- weich, dunkel, fast nur Grundton; genug Obertöne, dass es auch ein Handy hören lässt
 function eule(out,schnabel,z){
  for(const [von,bis,midi,v,art] of N.EULE){
   const a=at(von),n=at(bis)-a,lang=n/SR,satt=art==='satt',W=welle(farbe(hz(midi),[[330,170,1],[720,200,.22]],.75,7));let P=0,C=0,am=0,l1=0,l2=0;
   for(let i=0;i<n&&a+i<out.length;i++){
    const t=i/SR,rest=lang-t;
    if(i%32===0){
     const m=midi-2.2*(1-weich(t/.16))-(satt?5:1.8)*(1-weich(rest/(satt?.9:.3)))+(satt?.9*sin(PI*min(1,t/.8)):0)+.1*sin(TAU*4.2*t)*weich((t-.5)/.6);C=hz(m)/SR;
     am=weich(t/.14)*weich(rest/(satt?.6:.3))*(satt?1-.5*exp(-(((t-.36)/.06)**2)):1);
     const j=round((a+i)/SR/JE);if(j<schnabel.length)schnabel[j]=max(schnabel[j],round(255*v*am));
    }
    P+=C;if(P>=1)P-=1;const y=hol(W,P);
    const w=z()-.5;l1+=.09*(w-l1);l2+=.03*(l1-l2);out[a+i]+=v*am*(y+1.4*(l1-l2));
   }}
 }
 // Schwingen einer Eule: fast lautlos, weiche tiefe Luft
 function schwingen(out,von,bis,je,v0,v1,z){for(let g=von;g<bis;g+=je){const u=(g-von)/(bis-von),v=v0+(v1-v0)*u,a=at(g),n=.24*SR|0;let p=0,q=0;for(let i=0;i<n&&a+i<out.length;i++){const w=z()-.5;p+=.07*(w-p);q+=.07*(p-q);out[a+i]+=9*v*q*sin(PI*i/n)**2;}}}
 // ---------- Band ----------
 function trommel(out,p,v){if(p>=out.length)return;for(const [f,tau,g] of [[58,.22,1],[96,.12,.75],[151,.06,.4]])schwinge(out,p,f,tau,v*g);let h=0;for(let i=0;i<320&&p+i<out.length;i++){h+=.3*(rausch()-.5-h);out[p+i]+=v*1.5*h*(1-i/320)**2;}}
 let rausch=zufall(77);
 // Der Schlag der Achtziger: Blech und Fell mit großem Hall, der plötzlich abreißt
 function knall(out,p,v){const n=.34*SR|0;let a=0,b=0;schwinge(out,p,178,.07,.7*v);schwinge(out,p,262,.045,.4*v);for(let i=0;i<n&&p+i<out.length;i++){const w=rausch()-.5;a+=.5*(w-a);b+=.06*(a-b);const u=i/n;out[p+i]+=v*(a-b)*(1.5*exp(-i/(SR*.03))+.55*(1-.35*u)*weich((1-u)/.12));}}
 function tom(out,p,f,v){for(const [q,tau,g] of [[1,.17,1],[1.52,.09,.45],[2.1,.05,.2]])schwinge(out,p,f*q,tau,v*g);let h=0;for(let i=0;i<260&&p+i<out.length;i++){h+=.4*(rausch()-.5-h);out[p+i]+=v*1.2*h*(1-i/260)**2;}}
 // Laute durch zu viel Wind im Schallloch: gezupfter Ton, lang gehalten, verzerrt, mit Zug und Beben
 function solo(out,L,z){let q=new Float32Array(out.length);for(const [von,bis,midi,v,zug=0] of L){const a=at(von),n=at(bis)-a+floor(.05*SR),ph=[0,z()];for(let i=0;i<n&&a+i<q.length;i++){const t=i/SR,m=midi-zug*(1-weich((t-.03)/.16))+.28*sin(TAU*5.6*t)*weich((t-.3)/.4),f=hz(m)/SR;let y=0;for(let k=0;k<2;k++){ph[k]+=f*(k?1.004:1);const x=ph[k]%1;y+=(2*x-1)*.5;}q[a+i]+=v*y*min(1,i/90)*weich((n-i)/(.06*SR))*(.75+.25*exp(-t*5));}}
  tief(q,2600);for(let i=0;i<q.length;i++)out[i]+=tanh(3.2*q[i]);tief(tief(out,3300),4200);hoch(out,190);}
 // Chor aus drei Stimmgruppen je Ton: „Ah“, weit hinten
 function chor(out,von,bis,midi,v,z){const a=at(von),n=at(bis)-a+floor(.25*SR);for(let k=0;k<3;k++){const f=hz(midi+(k-1)*.11),W=welle(farbe(f,[[720,190,1],[1180,220,.6],[2700,450,.2]],.6,14)),r=4.6+z(),p0=TAU*z();let P=z(),C=f/SR;for(let i=0;i<n&&a+i<out.length;i++){if(i%64===0)C=f*(1+.006*sin(TAU*r*i/SR+p0))/SR;P+=C;if(P>=1)P-=1;out[a+i]+=v*hol(W,P)*weich(i/(.18*SR))*weich((n-i)/(.25*SR));}}}

 function band(n,seed,spielt){
  const z=zufall(Math.imul(seed,1540483477)+76),neu=()=>new Float32Array(n),spiel={T:[],G:[],D:[]},ketteS=[],H=[],L=[],kick=neu(),snare=neu(),toms=neu(),lead=neu(),pad=neu(),luftX=neu(),eis=neu();rausch=zufall(seed+4711);
  const akk=g=>AstraBand.chord(N.AKKORDE[min(N.AKKORDE.length-1,floor(g/2))],0),hier=spielt||new Set(WER);
  const taste=(g,bis,midi,v)=>{const p=at(g)+floor(SR*.004*z());H.push({track:1,at:p,end:min(n,at(bis)),midi,velocity:v,seed:(seed+H.length*131)>>>0});spiel.D.push([p/SR,min(1,v)]);};
  const saite=(g,bis,midi,v)=>{const p=at(g)+floor(SR*.004*z());L.push({track:0,at:p,end:min(n,at(bis)),midi,velocity:v,seed:(seed+L.length*173+9)>>>0});spiel.T.push([p/SR,min(1,v)]);};
  const kessel=(g,v)=>spiel.G.push([at(g)/SR,min(1,v)]);
  for(let g=0;g<72;g+=2){
   const a=akk(g),ref=g>=N.E.BUMM,oben=a.map(x=>x+(x<57?12:0)),bass=a[0]>=50?a[0]-12:a[0],s=g<8?.5:g<24?.42:g<38?.55:.8,F=ref?[0,2,1,3]:[0,1,2,3];
   if(g===38){continue;}                                                               // vor dem Refrain schweigt alles, nur die Trommel nicht
   // Harfe wie ein Klavier: links Bass, rechts gebrochene Akkorde, im Refrain volle Griffe
   taste(g,g+2.2,bass,s*1.05);if(ref)taste(g,g+1.2,bass+12,s*.6);
   F.forEach((j,i)=>{if(i||!ref)taste(g+i*.5,g+i*.5+2,oben[j]+(ref&&i%2?12:0),s*(i?.72:.85));});if(ref)for(const q of [0,1])[0,1,2].forEach(j=>taste(g+q,g+q+1,oben[j]+12,s*(q?.42:.6)));
   if(ref){                                                                            // Laute: tiefe, breite Griffe
    [0,2,3].forEach((j,i)=>saite(g+i*.012,g+1.9,a[j]-(a[0]>=50?12:0),.85));[0,2,3].forEach((j,i)=>saite(g+1.5+i*.01,g+2,a[j],.45));
    trommel(kick,at(g),1);kessel(g,1);if(g%4===0){trommel(kick,at(g+.75),.55);kessel(g+.75,.5);}knall(snare,at(g+1),1);kessel(g+1,.9);
    kette(eis,at(g),1,seed+g);ketteS.push([at(g)/SR,.8]);
    for(const j of [0,1,2])chor(pad,g,g+2,oben[j]+(oben[j]<60?12:0),g>=N.WECHSEL?.95:.6,z);
   }else if(g>=24){saite(g,g+2,a[2],.36);saite(g+1,g+2,a[3],.3);if(g>=32){trommel(kick,at(g),.35);kessel(g,.4);}}
   else if(g>=16&&g%4===0)saite(g,g+3,a[0],.3);
   if(ref&&g%8===6)[[1.5,150],[1.75,118]].forEach(([q,f])=>{tom(toms,at(g+q),f,.8);kessel(g+q,.7);});
  }
  // Der große Trommeleinsatz: vier Schläge ins Leere, dann alles
  [[38.5,164],[39,138],[39.25,138],[39.5,112],[39.75,92]].forEach(([g,f],i)=>{tom(toms,at(g),f,.8+.06*i);kessel(g,.8+.04*i);});trommel(kick,at(40),.7);
  // Schlussakkord, dann packt jemand die Saiten: Stille
  {const a=akk(72);[-12,0,7,12,16,19].forEach((d,j)=>taste(72+j*.02,73.9,a[0]-12+d+(a[0]<52?12:0),.8));[0,2,3].forEach(j=>saite(72+j*.012,73.9,a[j]-12,.9));trommel(kick,at(72),1.1);knall(snare,at(72),1);kessel(72,1);for(const j of [0,1,2])chor(pad,72,73.6,a[j]+(a[j]<60?12:0),1,z);}
  solo(lead,N.SOLO,z);for(const s of N.SOLO)spiel.T.push([at(s[0])/SR,min(1,s[3])]);
  // Wind vom Kesseldeckel: Rauschen, das im Takt der Schläge anschwillt
  {const a=at(N.E.LUFT[0]),e=at(N.E.LUFT[1]);let p=0,q=0,r=0;for(let i=a;i<e;i++){const g=(i-VOR)/SR*N.BPM/60,h=.35+.65*(.5-.5*Math.cos(TAU*g))**1.5,k=.05+.1*h,w=z()-.5;p+=k*(w-p);q+=k*(p-q);r+=.012*(q-r);luftX[i]+=6*(q-r)*h*min(1,(i-a)/2000)*min(1,(e-i)/9000);}}
  // Mischen: trocken und in den großen Saal
  const mix=neu(),raum=neu(),dazu=(x,g,nass)=>{for(let i=0;i<n;i++){mix[i]+=LAUT.band*g*x[i];raum[i]+=LAUT.band*g*nass*x[i];}};H.sort((a,b)=>a.at-b.at);L.sort((a,b)=>a.at-b.at);
  const still=x=>{const a=at(73.75),e=at(74.05);for(let i=a;i<n;i++)x[i]*=i<e?1-(i-a)/(e-a):0;return x;};
  if(hier.has('D'))dazu(still(tief(AstraBand.render({length:n,events:H},1),4600)),1.7,.35);
  if(hier.has('T')){dazu(still(AstraBand.render({length:n,events:L},0)),1.5,.25);dazu(still(lead),.105,.5);}
  if(hier.has('G')){dazu(pegle(kick,.42),1,.12);dazu(pegle(snare,.24),1,.45);dazu(pegle(toms,.4),1,.4);}
  dazu(pegle(eis,.05),1,.2);dazu(pegle(pad,.12),1,.7);dazu(pegle(luftX,.05),1,.1);
  for(const w of WER)spiel[w]=spiel[w].sort((x,y)=>x[0]-y[0]).filter((h,i,b)=>!i||h[0]-b[i-1][0]>.05);
  return{mix,raum,spiel,ketteS};
 }
 function tiere(n,seed){
  const z=zufall(seed+313),neu=()=>new Float32Array(n),hund=neu(),zahn=neu(),uhu=neu(),fl=neu(),rest=neu(),m=new Uint8Array(Math.ceil(n/SR/JE)+2),s=new Uint8Array(m.length);
  windspiel(hund,m,z);klappern(zahn,.4,9.6,.5,z);klappern(zahn,17,24,.25,z);klappern(zahn,N.E.STILLE+.15,N.E.RUHIG,1,z);eule(uhu,s,z);
  schwingen(fl,2.6,N.E.LANDE,.55,.3,.8,z);schwinge(rest,at(N.E.LANDE),96,.05,.5);schwinge(rest,at(N.E.LANDE),210,.03,.3);schwingen(fl,N.E.HERAB[0],N.E.HERAB[1],.55,.7,.5,z);schwingen(fl,N.E.PACK,N.E.FORT+.6,.5,1.3,.12,z);fiep(rest,N.E.PACK+.04);
  // „Kling“: ein winziges Halsband trifft einen Helm. Heller Anschlag, sauberer Nachklang, ein kleines Nachhüpfen
  for(const [g,v] of [[N.E.KLING,1],[N.E.KLING+.3,.3],[N.E.KLING+.45,.14]])for(const [f,tau,q] of [[1864,.34,1],[2793,.26,.6],[4210,.16,.42],[5630,.09,.25],[930,.12,.3]])schwinge(rest,at(g),f,tau,v*q);
  return{hund:pegle(hund,1),zahn:pegle(zahn,1),uhu:pegle(uhu,1),fl:pegle(fl,1),rest:pegle(rest,1),m,s};
 }

 // ---------- Singen ----------
 function stimme(P,w,st,bpm,idx){
  StimmeEN.setAccent(st.accent);sprache(P.z);
  try{const singer={role:st.role,accent:st.accent,power:P.power||st.power},p=AstraGesang.analyse({text:P.text,split:P.split},singer);if(p.groups.length!==P.events.filter(e=>e.kind==='note').length)throw Error('Notes do not fit: '+P.text);
   const s={title:'Skeleton Crew',version:1,ppq:480,meter:4,unit:4,bpm,transpose:0,singer,lines:[{text:P.text,split:p.split,chords:'C',events:P.events}],ensemble:[{name:w,voice:st.role,enslaved:false,role:'Vorsang',mask:'1',bar:1,mode:'Melodie',octave:0}]},a=AstraEnsemble.render(s,{},null,false,idx),x=a.data;let e=0,c=0;for(const y of x)if(abs(y)>.01){e+=y*y;c++;}
   return{data:x,rows:a.singers[0].rows,mouth:a.singers[0].mouth,g:c?.125/Math.sqrt(e/c):1};}finally{sprache();}
 }
 async function singe(d,M,t0){
  const {id,lied}=d,seed=d.seed>>>0,nurT=!!d.nurT,st=M.stimmen[d.stimme]||M.stimmen[M.stimme],cast=AstraGesang.cast(),stimmen={};if(lied.zeilen.length!==N.Z.length)throw Error('This ballad needs '+N.Z.length+' lines');
  for(const w of WER){const q=w==='T'?st:M.trio[w].stimmen[d[w]]||M.trio[w].stimmen[M.trio[w].wahl];stimmen[w]={...cast.find(c=>c.role===q.role),accent:st.accent,power:q.power};}
  const n=at(N.ENDE)+floor(.6*SR),teile=[];
  N.Z.forEach((q,k)=>{const wer=WER.filter(w=>q[w]),z=lied.zeilen[k];for(const w of nurT?[q.vor]:wer){const T=lies(q[w]),wo=nurT?'T':w;let u=0,i=0;while(T[i].art==='rest')u+=T[i++].b;const ab=q.ab+u/2,events=[];
    const m=T.filter(x=>x.art!=='rest').map(x=>x.midi),v=GAST&&wo==='T'?GAST.v:stimmen[wo],kost=o=>m.reduce((a,x)=>a+max(0,x+o-v.high)+max(0,v.low-x-o)+(x+o<37||x+o>76?50:0),0),um=GAST&&wo==='T'||nurT?[0,-12,12].sort((a,b)=>kost(a)-kost(b))[0]:0;      // Gast (BG4) oder Tullius allein: beste Oktave
    for(;i<T.length;i++)events.push({kind:T[i].art,midi:T[i].midi+(T[i].art==='rest'?0:um),ticks:T[i].b*240});
    teile.push({k,w:wo,haupt:w===q.vor,z,text:singbar(z.text),split:String(z.teilung||''),events,von:at(ab)-VOR,v:q.v||1,power:q.v&&q.v<.75?'soft':q.v?'':w==='D'?'normal':'strong',viele:nurT?1:wer.length});}});
  const base=N.Z.map(q=>at(q.ab)-VOR),grenze=[0,...base.slice(1).map(b=>b+VOR-BLENDE),n],werZ=N.Z.map(q=>nurT?['T']:WER.filter(w=>q[w]));
  await luft();if(weg.delete(id))return;
  const B=band(n,seed+17),{mix,raum,spiel}=B;await luft();if(weg.delete(id))return;
  const V=tiere(n,seed),dazu=(x,g,nass)=>{for(let i=0;i<n;i++){mix[i]+=g*x[i];raum[i]+=g*nass*x[i];}};dazu(V.hund,LAUT.hund,.55);dazu(V.zahn,.05,.1);dazu(V.uhu,LAUT.eule,.5);dazu(V.fl,.12,.3);dazu(V.rest,.34,.7);
  self.postMessage({id,kopf:{sr:SR,dauer:n/SR,bpm:N.BPM,melodie:'ballade-cold',stimme:st.role,vor:VOR/SR,taktS:240/N.BPM,schlag:schlaege(spiel.T,B.ketteS),start:grenze.slice(0,-1).map(x=>x/SR),zeile0:base.map(b=>(b+VOR)/SR),bandMs:performance.now()-t0,
   mehr:!nurT,nurT,spiel,wer:werZ,tiere:{je:JE,W:V.m,E:V.s},rollen:{T:stimmen.T.role,G:stimmen.G.role,D:stimmen.D.role}}});
  const mundN=V.m.length,mund={T:new Uint8Array(mundN),G:new Uint8Array(mundN),D:new Uint8Array(mundN)},halle=holeStil('choral').gewoelbe(SR,2.7,.55,.03);let fertig=0;
  for(let k=0;k<N.Z.length;k++){
   const t1=performance.now(),letzte=k===N.Z.length-1,von=grenze[k],bis=letzte?n:grenze[k+1]+BLENDE,lage={};let silben=null;
   for(const p of teile.filter(p=>p.k===k)){
    await luft();if(weg.delete(id))return;
    const s={...stimmen[p.w]};const a=stimme(p,p.w,s,N.BPM,WER.indexOf(p.w)),g=LAUT.stimme*a.g*p.v*(p.viele>1?p.haupt?1.05:.6:1),m=min(a.data.length,n-p.von);
    for(let i=0;i<m;i++){const x=g*a.data[i];mix[p.von+i]+=x;raum[p.von+i]+=x*.5;}
    for(const x of a.mouth){const j=round((x.t+p.von/SR)/JE);if(j>=0&&j<mundN)mund[p.w][j]=max(mund[p.w][j],round(255*max(0,min(1,x.o))));}
    const y=a.rows.filter(r=>r.kind==='note').map(r=>[r.t0+p.von/SR,r.t1+p.von/SR,r.txt,r.note]);lage[p.w]=y.map(x=>x[3]);if(p.haupt)silben=y;
   }
   const w=halle(raum.slice(fertig,bis)),pcm=new Int16Array(bis-von),aus=singe.rest&&singe.rest.id===id&&k?singe.rest.x:null;
   const neu=new Float32Array(bis-fertig);for(let i=fertig;i<bis;i++)neu[i-fertig]=deckel(LAUT.alles*(mix[i]+LAUT.nass*w[i-fertig])*weich((n-1-i)/(.5*SR)));
   for(let i=0;i<pcm.length;i++){let x=von+i<fertig?aus[aus.length-(fertig-von-i)]:neu[von+i-fertig];if(k&&i<BLENDE)x*=(i+.5)/BLENDE;if(!letzte&&pcm.length-i<=BLENDE)x*=(pcm.length-i-.5)/BLENDE;pcm[i]=round(x*32767);}
   singe.rest=letzte?null:{id,x:neu.slice(-BLENDE)};fertig=bis;
   const j0=floor((von+(k?BLENDE:0))/SR/JE),j1=min(mundN,Math.ceil(bis/SR/JE)+1),muender={},alle=new Uint8Array(j1-j0);
   for(const x of WER){const q=mund[x].slice(j0,j1);if(werZ[k].includes(x)||q.some(y=>y>0))muender[x]=q;q.forEach((y,i)=>{if(y>alle[i])alle[i]=y;});}
   self.postMessage({id,stueck:{k,pcm,mund:alle,stimmen:muender,mund0:j0*JE,silben,lage,ms:performance.now()-t1}},[pcm.buffer,alle.buffer,...Object.values(muender).map(x=>x.buffer)]);
  }
  self.postMessage({id,fertig:true,ms:performance.now()-t0});
 }
 const LAUT={band:1.55,stimme:1.12,hund:.26,eule:.25,nass:.4,alles:.86};
 function schlaege(T,K){const m=new Map(T.map(([t,v])=>[t,[t,v,0]]));for(const [t,v] of K){let h=null;for(const x of m.values())if(abs(x[0]-t)<.03)h=x;if(h)h[2]=v;else m.set(t,[t,0,v]);}return[...m.values()].sort((a,b)=>a[0]-b[0]);}
 return{singe,LAUT,band,tiere,teile:{at}};
})();
