// WAS DIE DATEI TUT: Klang des Westerns der Skeleton Crew (self.AT3STIL.western): einsame gezupfte Laute mit viel Nachklang, gepfiffene Melodie, Peitschenknall,
// Kessel im Galopp, Rufe „Hey!“ und „Ho!“ aus sechs Kehlen, dazu leise gerollte Harfe. Nur im Hintergrundkern, geladen von gesang-worker.js, wenn die Melodie "stil":"western" hat.
// Anschluss (band, hilfe) steht in gesang-worker.js bei holeStil. Zwei Fassungen aus melodien.json: western (langsam, spannend) und westerngalopp ("galopp":true).
// Alles hier ist gerechnet, keine Aufnahme. Eigene Melodie, keine Anlehnung an eine Filmmusik. Gleicher Seed ergibt genau denselben Ton.
'use strict';
(()=>{
 const {sin,exp,min,max,floor,round,ceil,imul,abs,PI}=Math,SR=32000,TAU=2*PI,hz=m=>440*2**((m-69)/12);
 const wuerfel=s=>{s=s>>>0;return()=>((s=imul(s,1664525)+1013904223)>>>0)/4294967296;};

 // Gezupfte Saite (Karplus-Strong) mit langem Ausklang und hartem, stegnahem Anschlag
 function saite(out,at,midi,v,tau,seed,dumpf=.1){
  if(at<0||at>=out.length)return;
  const z=wuerfel(seed),T=SR/hz(midi),d=floor(T),f=T-d,r=new Float32Array(d+1),pos=.09+.05*z();let m=0;
  for(let i=0;i<d;i++){const u=i/T;m+=r[i]=min(u/pos,(1-u)/(1-pos))-.5+.12*(z()-.5);}
  for(let i=0;i<d;i++)r[i]-=m/d;
  const ab=exp(-T/(SR*tau)),n=min(out.length-at,ceil(3.4*tau*SR)),weich=n-(.8*tau*SR|0);let vor=r[d-1],alt=vor;
  for(let i=0,j=0;i<n;i++){
   const x=r[j],q=j+1===d?0:j+1,y=x+dumpf*(vor+r[q]-2*x);
   r[j]=ab*(y+f*(alt-y));vor=x;alt=y;j=q;
   out[at+i]+=i<40?v*x*i/40:i>weich?v*x*(n-i)/(n-weich):v*x;
  }
 }
 // Pfeifen: ein fast reiner Ton mit Hauch, der von unten anrutscht, bindet und erst auf langen Tönen zittert. toene: [von, bis, MIDI, Zielton am Ende?]
 function pfeife(out,toene,v,seed){
  const z=wuerfel(seed);let ph=0,a=0,b=0,laut=0,ton=0;
  toene.forEach(([von,bis,midi,ziel],k)=>{
   const vorher=toene[k-1],bindet=vorher&&von-vorher[1]<900,folgt=toene[k+1]&&toene[k+1][0]-bis<900,ende=min(out.length,folgt?toene[k+1][0]:bis+2600);
   if(!bindet){laut=0;ton=midi-1.6;}
   for(let i=max(0,von);i<ende;i++){
    const t=(i-von)/SR,u=(i-von)/max(1,bis-von),soll=ziel!=null?midi+(ziel-midi)*min(1,u)**1.6:midi;
    ton+=(soll-ton)*.0016;
    const zittern=.24*min(1,max(0,(t-.28)/.35))*sin(TAU*5.4*t),huelle=i>bis?0:.82+.18*sin(PI*min(1,u));
    laut+=(huelle-laut)*(i>bis?.0016:.0011);
    ph+=hz(ton+zittern)/SR;if(ph>1)ph-=1;
    const s=sin(TAU*ph),x=z()*2-1;a+=.32*(x-a);b+=.07*(a-b);
    out[i]+=v*laut*(s+.045*sin(2*TAU*ph)+(.1+.16*exp(-t*22))*(a-b)*(1+.7*s));
   }
  });
 }
 // Peitsche: Zischen, das schneller und heller wird, dann der Knall und zwei Echos von der Felswand
 function peitsche(out,at,v,seed){
  const z=wuerfel(seed),n=SR*.3|0;let tief=0,band=0;
  for(let i=0;i<n;i++){const j=at-n+i;if(j<0||j>=out.length)continue;const u=i/n,f=2*sin(PI*(350+4300*u*u*u)/SR);tief+=f*band;band+=f*((z()*2-1)-tief-.5*band);out[j]+=v*.15*u**2.4*band;}
  for(const [weit,g,dumpf] of [[0,1,1],[SR*.21|0,.26,.3],[SR*.47|0,.13,.16]]){
   let h=0,alt=0;const y=wuerfel(seed+weit);
   for(let i=0;i<4200&&at+weit+i<out.length;i++){
    if(at+weit+i<0)continue;const x=y()*2-1;h+=dumpf*(x-h);const hell=h-.55*alt;alt=h;
    out[at+weit+i]+=v*g*(hell*(1.25*exp(-i/75)+.3*exp(-i/700))+.8*sin(TAU*(2100*exp(-i/90)+190)*i/SR)*exp(-i/170));
   }
  }
 }
 // Weite Schlucht: acht gedämpfte Rückwege, zwei Allpässe, 30 ms Vorlauf
 function hall(ein,zeit){
  const n=ein.length,aus=new Float32Array(n),vor=960;
  for(const [k,l] of [1123,1277,1423,1559,1709,1867,2003,2161].entries()){
   const p=new Float32Array(l),g=10**(-3*l/(SR*zeit)),vz=k%2?-1:1;let t=0;
   for(let i=vor,j=0;i<n;i++){const y=p[j];t+=.62*(y-t);p[j]=ein[i-vor]+g*t;aus[i]+=vz*y;if(++j===l)j=0;}
  }
  for(const l of [347,113]){const p=new Float32Array(l);for(let i=0,j=0;i<n;i++){const y=p[j],x=aus[i]+.6*y;p[j]=x;aus[i]=y-.6*x;if(++j===l)j=0;}}
  return aus;
 }
 // Rufe: die drei Sänger, jeder zweimal leicht verstimmt und versetzt, damit es nach einer Bande klingt
 function ruf(text,stimmen,wer,ziel){
  const aus=new Float32Array(SR*.95|0),orte=[0,310,620,180,820,470];let k=0;
  for(const w of wer){
   const s=stimmen[w],hoch=min(s.high,s.low+13),a=AstraGesang.render({title:text,version:1,ppq:480,meter:4,unit:4,bpm:120,transpose:0,singer:{role:s.role,accent:'us',power:'strong'},
    lines:[{text,split:'',chords:'',events:[{kind:'note',midi:hoch,ticks:300},{kind:'tie',midi:hoch-4,ticks:240}]}]},{vibrato:false}).data;
   let p=0;for(const x of a)p=max(p,abs(x));
   for(const v of [1,.965]){const o=orte[k++];for(let i=0;i+o<aus.length;i++){const q=1500+i*v,j=floor(q);if(j+1>=a.length)break;aus[i+o]+=(a[j]+(a[j+1]-a[j])*(q-j))/p;}}
  }
  let p=0;for(const x of aus)p=max(p,abs(x));
  for(let i=0;i<aus.length;i++)aus[i]*=ziel/p*min(1,(aus.length-i)/3000)*min(1,i/60);
  return aus;
 }

 // ---------- Der Satz: [Schlag, Dauer, Ton, Zielton?] je Takt, Töne in der Tonart von melodien.json ----------
 const PFIFF={
  ruf:[[[0,1.5,76],[1.5,.5,77],[2,1,76],[3,1,72]],[[0,.5,71],[.5,.5,72],[1,2.6,69]]],                         // Hauptthema, zwei Takte
  antwort:[[[0,1.5,77],[1.5,.5,76],[2,1,74],[3,1,69]],[[0,1,71],[1,1,68],[2,1.8,76]]],
  warten:[[[.5,3.2,76,75.6]]],                                                                             // ein einziger langer Ton, keiner rührt sich
  schluss:[[[0,.8,76],[1,.6,75],[1.75,.5,74],[2.4,1.3,73,61]]]};                                             // geht zu Boden
 const ECHO=[[[2.25,.6,76],[2.9,1,79]],[[2.25,.6,76],[2.9,1,71]],[[2.25,.6,77],[2.9,1,76]],[[2.25,.5,76],[2.75,.5,77],[3.25,.7,76]]];

 async function band(plan,n,h){
  const {m,seed,partitur:P,zeilen,spielt,stimmen,takt}=h,schnell=!!m.galopp,ver=P.transpose,S=takt/4,z=wuerfel(seed^0x5eed);
  const laute=new Float32Array(n),pfiff=new Float32Array(n),kessel=new Float32Array(n),knall=new Float32Array(n),chor=new Float32Array(n),harfe=new Float32Array(n);
  const spiel={T:[],G:[],D:[]},merke=(w,at,v)=>spiel[w].push([at/SR,v]);
  // Alle Takte des Lieds: teil 'vor' | 'zeile' | 'danach', nr = Zeile, i = Takt darin
  const T=[],vor=String(P.lines[0].chords).split(' ');
  vor.forEach((a,i)=>T.push({at:h.at(i*1920),a,teil:'vor',i,von:vor.length}));
  zeilen.forEach((x,nr)=>{const L=P.lines[nr+1],A=L.chords.split(' ');let danach=0;while(L.events[L.events.length-1-danach].kind==='rest')danach++;
   A.forEach((a,i)=>{const s=A.length-danach;T.push({at:round(x.at+i*takt),a,teil:i<s?'zeile':'danach',nr,i:i<s?i:i-s,von:i<s?s:danach});});});
  const letzte=zeilen.length-1,ruhe=t=>t.teil==='danach'&&t.nr===letzte-2,ende=t=>t.teil==='danach'&&t.nr===letzte;    // ruhe: vor dem Refrain wartet alles auf das Duell
  const refrain=t=>t.nr>=letzte-1;

  // Laute: einsam und tief, im Galopp treibend
  let k=0;
  const zupf=(t,b,midi,v)=>{const at=round(t.at+b*S+(schnell?0:60*z()));saite(laute,at,midi+ver,v*(.93+.14*z()),schnell?(midi<52?.7:.42):midi<52?1.5:1,seed+7919*++k,midi<52?.09:.13);merke('T',at,min(1,v));};
  if(spielt.has('T')||!spielt.size)for(const t of T){
   const [r,d3,q,o]=AstraBand.chord(t.a,0),tief=r>=52?r-12:r;
   if(ruhe(t)){for(let i=max(0,t.at-1300),g=1;i<n;i++)laute[i]*=g*=.9992;zupf(t,0,tief,.9);continue;}
   if(ende(t)){if(t.i===0){zupf(t,0,tief+12,.8);zupf(t,.5,tief+7,.7);zupf(t,1,tief+3,.75);zupf(t,2,tief,1);}continue;}
   if(schnell)for(const [b,x,v] of [[0,tief,1],[.5,q,.45],[.75,q,.5],[1,o,.7],[1.5,q,.45],[1.75,d3,.5],[2,tief+7,.85],[2.5,q,.45],[2.75,o,.5],[3,d3+12,.65],[3.5,o,.45]])zupf(t,b,x,v);
   else if(t.teil==='vor'&&t.i===0)for(const [b,x,v] of [[0,tief,1],[1.5,q,.55],[2,o,.7],[3,d3+12,.6]])zupf(t,b,x,v);
   else for(const [b,x,v] of t.i%2?[[0,tief,.95],[1,q,.5],[1.5,o,.55],[2.5,d3+12,.6],[3.5,q,.4]]:[[0,tief,1],[.5,q,.45],[1.5,d3+12,.6],[2,o,.55],[3,q,.5]])zupf(t,b,x,v);
  }
  await h.luft();if(h.weg())return {mix:laute,spiel};

  // Kessel: „da-da-dumm“, langsam erst wie ein Herz, dann ein ferner Reiter, im Refrain ganz nah
  if(spielt.has('G'))for(const t of T){
   if(ruhe(t)||ende(t)){if(ende(t)&&t.i===t.von-1){const at=round(t.at+3*S);h.kesselschlag(kessel,at,.75,seed+5,true);merke('G',at,.6);}else if(ruhe(t))h.kesselschlag(kessel,t.at,1,seed+3,false),merke('G',t.at,1);continue;}
   const nah=refrain(t)?1:schnell?.78:t.teil==='vor'?.0:t.nr<2?.5:t.nr<4?.64:.8;if(!nah)continue;
   const reitet=schnell||refrain(t)||t.nr>=2;
   for(let b=0;b<4;b++)for(const [d,v,l] of reitet?[[0,b%2?.82:1,false],[.5,.42,true],[.75,.6,false]]:b%2?[]:[[0,.95,false],[.3,.6,false]]){
    const at=round(t.at+(b+d)*S);h.kesselschlag(kessel,at,max(.05,v*nah*(.92+.16*z())),seed+131*(T.indexOf(t)*16+b*4+d*4|0),l);merke('G',at,v*nah);}
  }
  await h.luft();if(h.weg())return {mix:laute,spiel};

  // Harfe: nur ein gerollter Akkord, wo sich etwas ändert
  if(spielt.has('D'))for(const t of T)if(!ruhe(t)&&!ende(t)&&t.i===0&&(refrain(t)||t.nr%2===0||t.teil!=='zeile')){
   AstraBand.chord(t.a,ver).forEach((x,i)=>saite(harfe,round(t.at+i*1150),x+12,.5+.1*i,1.1,seed+97*i+t.at,.2));merke('D',t.at,.8);}

  // Pfeifen: Vorspiel, Zwischenspiel, die lange Pause, kleine Antworten in den gehaltenen Silben und der Absturz am Schluss
  const N=[],pf=(t,noten,hoch=0)=>noten.forEach(([b,d,x,ziel])=>N.push([round(t.at+b*S),round(t.at+(b+d)*S)-250,x+ver+12+hoch,ziel==null?null:ziel+ver+12+hoch]));
  for(const t of T){
   const lang=t.von>=4,satz=[...PFIFF.ruf,...PFIFF.antwort];
   if(t.teil==='vor')pf(t,satz[t.von>=4?t.i%4:t.i%2]);
   else if(ruhe(t))pf(t,PFIFF.warten[0]);
   else if(ende(t)){if(t.i===0)pf(t,PFIFF.schluss[0]);}
   else if(t.teil==='danach'){if(lang)pf(t,satz[t.i%4]);else if(t.i===0)pf(t,PFIFF.antwort[1]);}
   else if(t.i===1&&!refrain(t))pf(t,ECHO[t.nr%4]);
  }
  pfeife(pfiff,N,1,seed+17);
  const mund={T:[],G:[],D:[]};      // nur fürs Bild: Dormius pfeift mit spitzem Mund, bei „Hey!“ und „Ho!“ machen alle ihn auf
  if(spielt.has('D'))for(const [a,b] of N)mund.D.push([a/SR,b/SR,.4]);
  await h.luft();if(h.weg())return {mix:laute,spiel};

  // Peitsche: im Vorspiel, in der großen Stille, vor dem Refrain und mit dem letzten Wort
  for(const t of T){
   if(t.teil==='vor'&&t.i===t.von-1)peitsche(knall,round(t.at+3*S),.8,seed+31);
   else if(ruhe(t))peitsche(knall,round(t.at+3*S),1,seed+37);
   else if(t.teil==='danach'&&!ende(t)&&t.i===t.von-1)peitsche(knall,round(t.at+3*S),.75,seed+41+t.nr);
   else if(ende(t)&&t.i===0)peitsche(knall,t.at,.7,seed+43);
  }
  // Rufe, nur von denen, die mitsingen oder spielen
  const wer=['T','G','D'].filter(w=>spielt.has(w)),hey=ruf('Hey!',stimmen,wer,1);await h.luft();const ho=ruf('Ho!',stimmen,wer,1);
  const rufe=(t,b,welcher,v)=>{const at=round(t.at+b*S)-900,a=welcher?ho:hey;for(let i=0;i<a.length&&at+i<n;i++)if(at+i>=0)chor[at+i]+=v*a[i];for(const w of wer)mund[w].push([at/SR+.03,at/SR+.42,welcher?.7:.95]);};
  for(const t of T){
   if(ruhe(t)||ende(t))continue;
   if(t.teil==='danach'){rufe(t,0,0,1);if(t.von<2)rufe(t,2,1,1);else if(t.i%2)rufe(t,2,1,1);}
   else if(t.teil==='vor'){if(schnell&&t.i>=2){rufe(t,0,0,.8);rufe(t,2,1,.8);}}
   else if(t.i===1&&(schnell||t.nr>=letzte-3)&&t.nr<letzte)rufe(t,3,t.nr%2,refrain(t)?1:.75);
  }
  await h.luft();if(h.weg())return {mix:laute,spiel};

  // Mischen: Laute und Pfiff stehen weit hinten in der Schlucht, Kessel und Rufe näher
  h.pegle(laute,schnell?.27:.33);h.pegle(harfe,.09);h.pegle(pfiff,schnell?.115:.125);if(spielt.has('G'))h.pegle(kessel,schnell?.34:.31);h.pegle(knall,.46);h.pegle(chor,.36);
  // Solange gesungen wird, tritt alles zurück; in Vorspiel, Zwischenspiel und Stille kommt es nach vorn
  const platz=new Float32Array(n).fill(1);
  for(const t of T)if(t.teil==='zeile'){const bis=min(n,round(t.at+takt*(t.i===t.von-1?.86:1)));for(let i=max(0,t.at-1200);i<bis;i++)platz[i]=refrain(t)?.68:.56;}
   else if(ruhe(t))for(let i=t.at;i<min(n,t.at+takt);i++)platz[i]=.3+.6*(i-t.at)/takt;      // der lange Ton schwillt an, bis es knallt
  for(let i=0,g=1;i<n;i++)platz[i]=g+=(platz[i]-g)*.0006;
  const send=new Float32Array(n),mix=new Float32Array(n),e=round(S*(schnell?1.5:.75)),aus=n-9600;
  for(let i=0;i<n;i++)send[i]=(schnell?.55:.9)*laute[i]+1.1*pfiff[i]+.5*harfe[i]+.16*kessel[i]+.6*knall[i]+.5*chor[i];
  const raum=hall(send,schnell?1.7:2.9),g=schnell?.075:.105;
  for(let i=0;i<n;i++){
   const echo=i>=e?.34*laute[i-e]+.42*pfiff[i-e]+(i>=2*e?.15*laute[i-2*e]+.2*pfiff[i-2*e]:0):0;
   mix[i]=(platz[i]*(laute[i]+pfiff[i]+harfe[i]+kessel[i]+.8*echo+g*raum[i])+knall[i]+chor[i])*(i>aus?((n-i)/(n-aus))**1.5:1);
  }
  for(const w of ['T','G','D'])spiel[w].sort((a,b)=>a[0]-b[0]);
  for(const w of ['T','G','D'])mund[w].sort((a,b)=>a[0]-b[0]);
  return {mix,spiel,mund};
 }
 self.AT3STIL=self.AT3STIL||{};
 self.AT3STIL.western={band};
})();
