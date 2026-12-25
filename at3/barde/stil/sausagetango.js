// WAS DIE DATEI TUT: Klangstil für „Tango for One Sausage“ der Skeleton Crew (BARDE_FAHRPLAN.md): scharf abgehackter Tango in Moll. Die Drehleier atmet und stößt wie ein Bandoneon, die Laute zupft, alle stampfen hart, dazu ein seufzender Barsoi und ein schriller Pfau. Nur im Hintergrundkern (gesang-worker.js lädt sie bei "stil":"sausagetango").
// band(plan, n, hilfe) → {mix, spiel, kette, mund, stimme} wie bei holeStil in gesang-worker.js beschrieben. mix ist gut eine Sekunde länger als n.
// Ablauf fest an zehn Zeilen: drei Takte Vorspiel (Hund kommt, Pfau kommt, Blick und Pause), 0–3 Strophe, 4–5 Refrain, 6–7 Gluttonius, 8 Tanz. Danach acht Takte ohne Gesang, gezählt als Schläge der Zeile 8: 10 Tanzpose, der Ton steht still; ab 11 schlafwandelt Dormius zur Wurst
//   und isst sie; ab 19,5 drehen sich zwei Köpfe; Pause; genau auf 24 Schlussakkord und Biss; 28 und 31 dreht er sich um; 33 reißt es. Zeile 9: „Did I miss dinner?“
// Die Tierstimmen stehen in melodien.json unter band, k = Zeile (−1 Vorspiel, dort Schläge vor der ersten Zeile), b = Schlag: "hund":[[k, von, bis, Stärke, höchster Ton, Fall in Halbtönen]], "pfau":[[k, b, Stärke]], "gluck":[[k, b]].
//   Dieselben Zahlen stehen in ludus/barde-sausagetango.js, danach öffnen sich Maul und Schnabel (tests/at3-sausagetango.cjs vergleicht beide). Gleicher Seed, gleicher Ton. Keine Aufnahmen, alles gerechnet.
'use strict';
if(!(self.AT3STIL&&self.AT3STIL.shanty))importScripts('stil/shanty.js?v=d54c09fb');
if(!self.AT3STIL.vogel)importScripts('stil/vogel.js?v=d54c09fb');
if(!self.AT3STIL.spielleute)importScripts('stil/spielleute.js?v=d54c09fb');
(()=>{
 const {zufall,rassel,dumpf,stampf}=self.AT3STIL.shanty.teile,{knack,kau,schluck}=self.AT3STIL.vogel.teile,{halte,SAITE}=self.AT3STIL.spielleute.klang,{sin,exp,min,max,floor,PI,abs}=Math,TAU=2*PI,hz=m=>440*2**((m-69)/12);
 const weich=x=>{x=max(0,min(1,x));return x*x*(3-2*x);};
 // Abläufe nach Zeile 8 in Schlägen, siehe oben
 const E={pose:10,schritte:[11,11.6,12.2,12.8,13.4],griff:14.4,kau:[16,16.9,17.8],schluck:18.6,blick:[19.6,20.9],biss:24,schnarch:[25.3,29.8],dreh:[28,31.2],riss:33,tapp:33.7};

 // Barsoi: ein langer Seufzer. Setzt oben an, hält kurz, gleitet dann den ganzen Weg hinunter; das Maul geht von „a“ nach „u“ zu
 function seufzer(out,von,bis,oben,fall,v,z,SR){
  const n=bis-von,lang=n/SR,ph=new Float64Array(13);let A=[],C=0,am=0,l1=0,l2=0,dr=0;const rate=4.8+z()*.6;
  for(let i=0;i<n&&von+i<out.length;i++){
   if(von+i<0)continue;const t=i/SR,u=i/n,rest=lang-t;
   if(i%16===0){
    dr+=.03*(z()-.5)-dr*.004;
    const m=oben-5*(1-weich(t/.12))**1.5+fall*weich((u-.2)/.8)+.3*sin(TAU*rate*t)*weich((t-.25)/.5)+dr;
    const f=hz(m),offen=weich(t/.16)*(1-.75*weich((u-.3)/.7)),F1=420+560*offen,F2=880+720*offen;C=TAU*f/SR;A=[];
    const b=(q,F,B)=>1/(1+((q-F)/B)**2);let e=0;
    for(let h=1;h<=13&&h*f<8000;h++){const q=h*f,a=h**-.95*(.17+1.1*b(q,F1,210)+.65*b(q,F2,270)*(.3+offen)+.22*b(q,2700,420)*offen+(h===1?.5:0));A.push(a);e+=a*a;}
    e=Math.sqrt(e);A=A.map(x=>x/e);am=weich(t/.09)*weich(rest/.35)*(1-.45*u);
   }
   let y=0;for(let h=0;h<A.length;h++){ph[h]+=C*(h+1);y+=A[h]*sin(ph[h]);}
   const w=z()-.5;l1+=.35*(w-l1);l2+=.06*(l1-l2);out[von+i]+=v*am*(.62*y+(.18+.5*u)*(l1-l2));      // zum Schluss bleibt fast nur Luft
  }
 }
 // Pfau: ein Schrei, der sofort da ist, durchdringend und nasal, hinauf und wieder herunter
 function schrei(out,at,v,z,SR){
  const n=SR*.27|0,ph=new Float64Array(9);
  for(let i=0;i<n&&at+i<out.length;i++){
   if(at+i<0)continue;const u=i/n,t=i/SR,f=(u<.3?760+640*weich(u/.3):1400-620*weich((u-.3)/.7))*(1+.02*sin(TAU*62*t));let y=0,e=0;
   for(let h=1;h<8&&h*f<11000;h++){const q=h*f,a=h**-.6*(.25+1/(1+((q-1500)/480)**2)+.8/(1+((q-2900)/600)**2));ph[h]+=TAU*q/SR;y+=a*sin(ph[h]);e+=a*a;}
   out[at+i]+=v*y/Math.sqrt(e)*(.8+.2*sin(TAU*62*t))*min(1,i/90)*(1-weich((u-.7)/.3));
  }
 }
 // Beleidigtes Glucksen: drei kleine, tiefe Schluckser
 function gluck(out,at,v,z,SR){
  [0,.14,.25].forEach((d,k)=>{const a=at+floor(d*SR),n=SR*.075|0;let p=0,q=0;for(let i=0;i<n&&a+i<out.length;i++){const u=i/n,f=(k===2?430:360)-150*u;p+=TAU*f/SR;q+=.3*((sin(p)+.5*sin(2*p)+.35*sin(3*p))-q);out[a+i]+=v*(1-.15*k)*q*sin(PI*min(1,u*1.6))*(1-u)**.4;}});
 }
 // Schnarchen: flatternd ein, weich aus
 function schnarch(out,at,sek,v,z,SR){
  const n=sek*SR|0;let a=0,b=0,p=0;for(let i=0;i<n&&at+i<out.length;i++){const u=i/n,x=z()*2-1;if(u<.55){const w=u/.55,h=sin(PI*w)**1.2;p+=(24+10*w)/SR;const f=p%1,s=exp(-f*5.5);a+=.16*(x*(.25+s)-a);b+=.05*(a-b);out[at+i]+=v*h*(1.5*(a-b)+.5*s*sin(TAU*(105+30*w)*f/(24+10*w)));}
   else{const h=sin(PI*(u-.55)/.45)**1.4;a+=.09*(x-a);b+=.02*(a-b);out[at+i]+=v*.7*h*(a-b);}}
 }
 // Schlurfender Schritt mit nacktem Fuß
 function schlurf(out,at,v,z,SR){const n=SR*.2|0;let a=0,b=0;for(let i=0;i<n&&at+i<out.length;i++){const u=i/n;a+=.2*(z()*2-1-a);b+=.04*(a-b);out[at+i]+=v*(a-b)*sin(PI*u)**2*(.6+.4*sin(TAU*19*i/SR));}}
 // Stoff reißt: viele kleine Fäden, immer schneller und heller
 function riss(out,at,v,z,SR){
  const n=SR*.42|0;let a=0,b=0,g=0,bis=0;for(let i=0;i<n&&at+i<out.length;i++){const u=i/n;if(i>=bis){g=.35+.65*z();bis=i+SR*(.009-.0065*u)*(.5+z());}g*=.9975;const k=.35+.5*u;a+=k*(z()*2-1-a);b+=.12*(a-b);out[at+i]+=v*(a-b)*g*min(1,i/60)*(1-weich((u-.88)/.12))*(.55+.75*u);}
 }
 // Halsknirschen beim langsamen Drehen der Köpfe
 function knirsch(out,at,sek,v,z,SR){const n=sek*SR|0;for(let t=0;t<n;t+=SR*(.028+.03*z())){const a=at+floor(t),g=v*(.4+.6*z())*sin(PI*t/n);for(let i=0;i<260&&a+i<out.length;i++)out[a+i]+=g*sin(TAU*(310+140*t/n)*i/SR)*exp(-i/55);}}

 async function band(plan,n0,h){
  const {SR,seed,spielt,at:zeit,kesselschlag,schwinge,pegle,m}=h,P=h.partitur,b=m.band||{},n=n0+floor(1.1*SR),z=zufall(Math.imul(seed,1540483477)+2027),neu=()=>new Float32Array(n);
  const mix=neu(),leier=neu(),sang=neu(),trommel=neu(),boden=neu(),eisen=neu(),hund=neu(),pfau=neu(),leise=neu(),biss=neu(),spiel={T:[],G:[],D:[]},ketteS=[],saiten=[],mund={T:[],G:[],D:[]},hat=w=>spielt.has(w);
  const S=[];let start=0;P.lines.forEach(l=>{S.push(start);start+=l.events.reduce((a,e)=>a+e.ticks,0);});
  const Z=h.zeilen,refrain=i=>/^(refrain|chorus)$/i.test((Z[i]||{}).teil||''),lang=P.lines.map(l=>l.events.reduce((a,e)=>a+e.ticks,0)/480),tanz=lang.findIndex((x,i)=>i&&x>30)-1,ganz=Z.length===10&&tanz===8;
  // Schlag b der Zeile k; im Vorspiel (k = −1) zählt b rückwärts bis zur ersten Zeile
  const wann=(k,x)=>max(0,min(n-1,k<0?zeit(S[1]+x*480):zeit(S[k+1]+x*480))),mensch=()=>floor(SR*.003*z());
  const zupf=(track,at,bis,midi,v)=>{if(at<n-300)saiten.push({track,at,end:max(at+500,min(n,bis)),midi,velocity:v,seed:(seed+saiten.length*131+track*971)>>>0});};
  const lage=(x,tief)=>{while(x<tief)x+=12;while(x>=tief+12)x-=12;return x;};

  // ---------- Bandoneon aus der Drehleier: kurz gestoßen, mit Luft im Balg ----------
  const stoss=(k,x,dauer,akk,v,mehr=0)=>{const a=wann(k,x),e=wann(k,x+dauer);for(const [j,d] of [[0,-.4],[1,0],[2,.5],[3,.2]].slice(0,mehr?4:3)){const f=hz(lage(akk[j],j===3?69:57));for(const c of [1-.0022,1+.0022])halte(leier,SAITE,a,e,f*c*(1+d*.0006),.3*v,90,1300,SR,0,i=>.45+.55*exp(-(i-a)/(SR*.07)));}if(hat('D'))spiel.D.push([a/SR,min(1,v)]);};
  const zug=(k,x,dauer,midi,v,an=500)=>{const a=wann(k,x),e=wann(k,x+dauer);for(const c of [1-.002,1+.002])halte(sang,SAITE,a,e,hz(midi)*c,.3*v,an,1100,SR,9,i=>.6+.4*exp(-(i-a)/(SR*.12)));};
  // „Arrastre“: der Ton schleift in den nächsten Schlag hinein
  const schleif=(k,x,midi,v)=>{const a=wann(k,x-.5),e=wann(k,x)-200;let p=0;for(let i=a;i<e;i++){const u=(i-a)/(e-a);p+=hz(midi-7+7*u*u)/SR;p-=floor(p);const q=p*2048,j=floor(q);leier[i]+=.42*v*u*u*SAITE[j];}};
  const stampfe=(k,x,v,alle)=>{const a=wann(k,x);stampf(boden,a,v,z,SR,schwinge,alle?max(2,spielt.size):1);if(hat('G')){kesselschlag(trommel,a,min(1,v),floor(z()*4e9),false);spiel.G.push([a/SR,min(1,v)]);}};
  const rand=(k,x,v)=>{if(!hat('G'))return;const a=wann(k,x)+mensch();kesselschlag(trommel,a,v,floor(z()*4e9),true);spiel.G.push([a/SR,v]);};
  const griff=(k,x,dauer,akk,v)=>{if(!hat('T'))return;const a=wann(k,x)+mensch();[1,2,3].forEach((j,q)=>zupf(0,a+floor(q*SR*.006),wann(k,x+dauer),akk[j],v*(1-.06*q)));spiel.T.push([a/SR,min(1,v)]);};
  const bass=(k,x,dauer,midi,v)=>{if(!hat('T'))return;const a=wann(k,x)+mensch();zupf(0,a,wann(k,x+dauer),midi>=50?midi-12:midi,v);spiel.T.push([a/SR,min(1,v)]);};
  const klirr=(at,v,l)=>{rassel(eisen,at,v,z,SR,l);ketteS.push([at/SR,v]);};
  const akkord=(k,i)=>{const A=String(P.lines[k+1].chords).trim().split(/\s+/),N=lang[k+1]/4;return AstraBand.chord(A[floor(i*A.length/N)],P.transpose);};
  const tr=P.transpose;

  // Vorspiel: das Motiv im Bandoneon, dann der Blick, dann nichts
  const V=lang[0];
  for(let i=0;i<V/4;i++){const k=-1,x=-V+4*i,akk=akkord(k,i);
   if(i===V/4-1&&i){stoss(k,x,.3,akk,1.15,1);griff(k,x,.4,akk,1);bass(k,x,.5,akk[0],1);stampfe(k,x,1.1,true);klirr(wann(k,x),.5);schleif(k,0,69+tr,1);continue;}
   (i%2?[[0,67,.4],[.5,65,.4],[1,64,.4],[1.5,62,.4],[2,61,1.5]]:[[0,69,.4],[.5,70,.4],[1,69,.4],[1.5,68,.4],[2,69,1.5]]).forEach(([y,t,d],q)=>zug(k,x+y,d,t+tr+12,q===4?1:.8,q===4?900:250));
   for(const y of [0,1,2,3]){if(y!==1)stoss(k,x+y,.24,akk,y?.6:.9);y%2?griff(k,x+y,.3,akk,.75):bass(k,x+y,.6,y?akk[2]:akk[0],.9);if(!(y%2))stampfe(k,x+y,y?.7:1);}
   rand(k,x+3.5,.4);
  }
  // Strophen: vier harte Schläge je Takt. Refrain: 3–3–2 und alle stampfen
  for(let k=0;k<Z.length;k++){
   const R=refrain(k),leis=k===6||k===7,letzte=ganz&&k===9;
   for(let i=0;i<min(2,lang[k+1]/4);i++){
    const x=4*i,akk=akkord(k,i),g=R?1:k===tanz?1:.95+.05*(k%4);
    if(letzte){      // fast nichts, dann „tschan, tschan“
     if(i===0){bass(k,0,2,akk[0],.5);griff(k,2,.5,akk,.35);}
     else{const D5=AstraBand.chord('A',tr);[[6,D5,.8],[7,akk,1]].forEach(([y,a,v])=>{stoss(k,y,.3,a,v,1);griff(k,y,y===7?3:.3,a,v);bass(k,y,1,a[0],v);stampfe(k,y,v,true);});klirr(wann(k,7),.6);}
     continue;}
    if(R||k===tanz){
     for(const [y,v] of [[0,1.1],[1.5,.85],[3,1]]){stoss(k,x+y,.34,akk,g*v,1);griff(k,x+y,.4,akk,g*v);stampfe(k,x+y,y===1.5?.6:1,y!==1.5);}
     bass(k,x,1.3,akk[0],1);bass(k,x+2,.8,akk[2],.8);rand(k,x+2.5,.5);rand(k,x+3.5,.5);klirr(wann(k,x),.5);
    }else if(leis){      // Gluttonius schmachtet: nur Zupfen, das Treten des Schläfers und ein langer Zug am Balg
     bass(k,x,1,akk[0],1);griff(k,x+1,.4,akk,.75);griff(k,x+2,.4,akk,.85);griff(k,x+3,.4,akk,.75);stampf(boden,wann(k,x),1,z,SR,schwinge,1);stampf(boden,wann(k,x+2),.8,z,SR,schwinge,1);
     for(const j of [0,2])zug(k,x+.05,3.7,lage(akk[j],57),.3,3500);for(const y of [0,2])spiel.D.push([wann(k,x+y)/SR,1]);
    }else{
     for(const y of [0,1,2,3]){stoss(k,x+y,.22,akk,g*(y===0?1.1:y===2?.9:.62));y%2?griff(k,x+y,.3,akk,.6*g):bass(k,x+y,.7,y?akk[2]:akk[0],.9*g);}
     stampfe(k,x,1);stampfe(k,x+2,.75);if(i)rand(k,x+3.5,.4);
    }
   }
   // Melodie im Balg: im Refrain und im Tanz mit, sonst eine Antwort in die Pause am Zeilenende
   if(R||k===tanz){let t=0;for(const e of P.lines[k+1].events){if(e.kind!=='rest')zug(k,t/480,min(.8,e.ticks/480*.8),e.midi+tr+(e.midi>71?0:12),.55,300);t+=e.ticks;}}
   else if(!leis&&!letzte){const a=akkord(k,1);[[7,3],[7.5,2]].forEach(([y,j])=>zug(k,y,.4,lage(a[j],69),.6,250));}
   if(k+1<Z.length&&!leis&&k!==tanz&&!letzte)schleif(k,8,lage(akkord(k+1,0)[0],57),.8);
  }
  if(tanz>=0){
   const k=tanz,a=AstraBand.chord('A',tr),d=AstraBand.chord('Dm',tr);
   for(const [y,v] of [[8,1],[9,1],[E.pose,1.3]]){stoss(k,y,.3,a,v,1);griff(k,y,y===E.pose?3:.4,a,v);bass(k,y,1,a[0],v);stampfe(k,y,1.1,true);}
   klirr(wann(k,E.pose),.6);schleif(k,E.pose,69+tr,1);
   {const von=wann(k,E.pose),bis=wann(k,E.pose+2.2);for(const c of [.998,1.002])halte(sang,SAITE,von,bis,hz(lage(76+tr,74))*c,.42,400,SR*.5,SR,5,i=>1-.65*(i-von)/(bis-von));}      // ein Ton bleibt stehen
   // Stille. Darin nur Dormius
   schnarch(leise,wann(k,10.7),1.7,1.8,z,SR);E.schritte.forEach((y,i)=>{schlurf(leise,wann(k,y),1.7,z,SR);if(i%2)klirr(wann(k,y+.2),.3);});
   schlurf(leise,wann(k,E.griff),1.1,z,SR);const mampf=neu();E.kau.forEach((y,i)=>{const t=wann(k,y);kau(mampf,t,1.2-.12*i,z,SR);mund.D.push([t/SR,(t+.16*SR)/SR,.6]);});schluck(mampf,wann(k,E.schluck),.5,SR);
   E.blick.forEach((y,i)=>knirsch(leise,wann(k,y),.55,i?.55:.45,z,SR));
   // Schlussakkord und Biss, genau zusammen
   const s=wann(k,E.biss);stoss(k,E.biss,1.1,d,1.5,1);griff(k,E.biss,5,d,1.1);bass(k,E.biss,5,d[0],1.1);[0,1].forEach(()=>stampf(boden,s,1.3,z,SR,schwinge,3));if(hat('G')){kesselschlag(trommel,s,1,99,false);spiel.G.push([s/SR,1]);}klirr(s,.9,true);zug(k,E.biss,1.4,74+tr,.8,60);
   knack(biss,s,.8,.03,5,z,SR);schwinge(biss,s,104,.05,1);schwinge(biss,s,190,.02,.4);
   // Er schnarcht weiter und dreht sich um, der Hund schwingt mit und knurrt in den Stoff
   E.schnarch.forEach(y=>schnarch(leise,wann(k,y),1.6,2,z,SR));E.dreh.forEach(y=>{const t=wann(k,y);E.schritte.slice(0,2).forEach((_,i)=>schlurf(leise,wann(k,y+i*.6),1.5,z,SR));klirr(wann(k,y+.4),.45);const e=SR*.6|0;let q=0,r=0;for(let i=0;i<e&&t+i<n;i++){q+=.1*(z()*2-1-q);r+=.02*(q-r);leise[t+i]+=3.2*(q-r)*sin(PI*i/e)**2;}});
   for(const y of [24.6,26.6,29.6,32.2])seufzer(leise,wann(k,y),wann(k,y+.9),52,-3,.32,z,SR);
   const r=wann(k,E.riss);riss(biss,r,2.4,z,SR);
   for(let i=0;i<13;i++){const t=wann(k,E.tapp+i*.27+(i%2)*.06),v=.5*(1-i/15);schwinge(leise,t,150,.018,v);schwinge(leise,t,260,.008,.4*v);}      // vier elegante Pfoten
   for(let i=0;i<n;i++)biss[i]+=.8*mampf[i];
  }
  await h.luft();if(h.weg())return {mix,spiel};

  // ---------- Die Tiere ----------
  const da=k=>k<Z.length&&(k<0||ganz||k<=5);
  for(const [k,von,bis,v,oben,fall] of b.hund||[])if(da(k)&&!(k<0&&-von>V)&&von<lang[k+1])seufzer(hund,wann(k,von),wann(k,bis),oben+tr,fall,v,z,SR);
  await h.luft();if(h.weg())return {mix,spiel};
  for(const [k,x,v] of b.pfau||[])if(da(k)&&!(k<0&&-x>V)&&x<lang[k+1])schrei(pfau,wann(k,x),v,z,SR);
  for(const [k,x] of b.gluck||[])if(da(k)&&!(k<0&&-x>V)&&x<lang[k+1])gluck(pfau,wann(k,x),.8,z,SR);
  await h.luft();if(h.weg())return {mix,spiel};

  // ---------- Mischen ----------
  const dazu=(a,g)=>{for(let i=0;i<n;i++)mix[i]+=g*a[i];};
  if(hat('T'))dazu(AstraBand.render({length:n,events:saiten},0),3.1*(b.laute??1));
  dazu(pegle(dumpf(leier,2600,SR),.2),b.leier??1);dazu(pegle(dumpf(sang,2300,SR),.12),b.sang??1);
  if(hat('G'))dazu(pegle(dumpf(trommel,2300,SR),.3),b.trommel??1);
  dazu(pegle(boden,.34),b.stampf??1);dazu(pegle(dumpf(eisen,1500,SR),.05),1);
  dazu(hund,.22*(b.hundlaut??1));dazu(pfau,.15*(b.pfaulaut??1));dazu(pegle(leise,.3),1);dazu(pegle(biss,.5),1);
  for(let i=n-9000;i<n;i++)mix[i]*=(n-i)/9000;
  for(const w of ['T','G','D']){spiel[w].sort((x,y)=>x[0]-y[0]);mund[w].sort((x,y)=>x[0]-y[0]);}ketteS.sort((x,y)=>x[0]-y[0]);
  // Abgehackt gesungen: am Ende jedes Schlags nimmt er kurz die Luft weg, nur Tullius und nur in den Strophen
  const schlag=(zeit(480)-zeit(0)),null0=zeit(0);
  const stimme=(ton,wer,von)=>{if(wer!=='T')return;for(let i=0;i<ton.length;i++){const u=(((von+i-null0)/schlag)%1+1)%1;if(u>.8)ton[i]*=1-.5*sin(PI*(u-.8)/.2)**2;}};
  return {mix,spiel,kette:ketteS,mund,stimme};
 }
 self.AT3STIL.sausagetango={band,ablauf:E,teile:{schnarch}};      // teile: benutzt auch stil/hound.js
})();
