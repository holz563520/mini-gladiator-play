// WAS DIE DATEI TUT: Klangstil „Bowl Blues“ für „Empty Bowl Blues“ der Skeleton Crew (BARDE_FAHRPLAN.md): langsamer, dreckiger Blues in zwölf Takten. Laute mit gezogenen Tönen, Stampfen auf eins und drei, Kette auf zwei und vier, dazu ein Mastino im Bass und ein heiserer alter Rabe. Nur im Hintergrundkern (gesang-worker.js lädt sie bei "stil":"bowlblues").
// band(plan, n, hilfe) → {mix, spiel, kette, mund, stimme} wie bei holeStil in gesang-worker.js beschrieben. mund hat zusätzlich H (Hund) und R (Rabe): Maul und Schnabel im Bild folgen genau diesen Zeiten.
// Zeitmaß: Ein Schlag der Partitur ist hier ein Achtel. 144 Achtel = 72 Schläge in der Minute, zwei Partiturtakte = ein Bluestakt. Je Zeile 8 Achtel Gesang und 8 Achtel Antwort, nach Zeile 3 dazu 16 Achtel Duett von Hund und Rabe (Takt 9 und 10), Zeile 4 und 5 sind Takt 11 und 12.
// Danach der Schlussakkord und das böse Ende: SCHLUSS in Achteln nach der letzten Zeile. Dieselben Zahlen stehen in ludus/barde-bowlblues.js (Bild), tests/at3-bowlblues.cjs vergleicht beide.
// In melodien.json unter band freiwillig: "laute", "harfe", "trommel", "kette", "hund", "rabe", "ende" (Anteile, sonst 1). Keine Aufnahmen, alles gerechnet. Gleicher Seed, gleicher Ton.
'use strict';
if(!(self.AT3STIL&&self.AT3STIL.shanty))importScripts('stil/shanty.js?v=3b1ea539');
(()=>{
 const {zufall,rassel,dumpf,stampf}=self.AT3STIL.shanty.teile,{sin,cos,exp,min,max,floor,round,PI,abs,tanh,ceil}=Math,TAU=2*PI,hz=m=>440*2**((m-69)/12),weich=x=>{x=max(0,min(1,x));return x*x*(3-2*x);};
 // ---------- Wer wann brummt, krächzt, plätschert: [Zeile, Achtel, Dauer, …]; Zeile −1 = Vorspiel (negativ bis 0), 6 = nach dem letzten Takt ----------
 // Hund: Halbtöne über dem Grundton des Akkords, Stärke, f = die Lefzen flattern
 const HUND=[[0,0,3.7,0,.5],[0,4,3.7,0,.5],[0,8,5.2,0,1],[1,0,3.7,0,.5],[1,4,3.7,0,.5],[1,8,5.2,0,1],[2,0,3.7,0,.5],[2,4,3.7,0,.5],[2,8,5.2,0,1],[3,0,3.7,0,.5],[3,4,3.7,0,.5],[3,8,5.2,0,1],
  [3,16,3.4,0,1,1],[3,20,1.5,3,1],[3,21.7,2.1,0,1,1],[3,24,3.4,0,1,1],[3,28,1.3,-2,1],[3,29.4,2.3,0,1,1],[4,0,3.8,0,.6],[4,4,3.8,0,.6],[5,0,3.8,0,.6],[5,4,3.8,0,.6],[6,0,5,0,1]];
 const SEUFZER=[[-1,-11.2,2.2],[0,13.7,1.9],[1,13.7,1.9],[2,13.7,1.9],[3,13.7,1.9],[6,5.2,1.5]];
 // Rabe: Text und Töne [Beginn, Dauer, Halbtöne über dem Grundton der Tonart]
 const RABE=[[-1,'Caw, caw',[[-3.2,.9,3],[-2,1.6,0]]],[0,'Nothing new',[[8.7,.9,7],[9.7,.9,10],[10.7,2.3,7]]],[1,'Me too, me too',[[8.7,.9,10],[9.7,1.2,12],[11.2,.8,7],[12.1,1.5,3]]],[2,'No, no, no',[[11.6,.6,7],[12.4,.6,6],[13.2,1.7,3]]],[3,'Stale old air',[[8.7,.9,10],[9.7,.9,7],[10.7,2.4,3]]],
  [3,'Caw, caw, oh, caw',[[18.2,.8,10],[19,.8,12],[19.8,.7,10],[20.6,1.8,7]]],[3,'Caw, oh, caw, caw, caw',[[25.6,.7,12],[26.4,.7,10],[27.2,1.2,8],[28.6,.7,7],[29.4,2.3,3]]],[4,'One old bowl',[[4,.9,7],[5,.9,7],[6,1.7,3]]],[5,'Oh, soul',[[4.2,1.6,7],[6,1.9,3]]],[6,'Caw',[[.2,3.4,0]]]];
 const SCHLUSS={auf:7,trab:9,hebt:13.6,strahl:14.9,voll:23.4,tropfen:[24.1,24.9],lacht:26,flug:27,suppe:28.6,loeffel:31.6,schlurf:34,schlurfDauer:1.7,ende:38},VORSPIEL={schritt:[-23,-21.2,-19.4,-17.6,-15.8,-14],plumps:-12,flug:-9,landung:-4};
 const LACHEN=[[0,.42,5],[.55,.42,5],[1.1,.42,4],[1.65,.42,3],[2.3,.4,5],[2.8,.4,4],[3.3,.4,3],[3.8,.7,0]];

 // ---------- Klänge ----------
 // Gezupfte Saite mit wandernder Länge: ton(t) = MIDI zur Zeit t in s, damit lassen sich Töne ziehen
 function saite(out,at,dauer,ton,v,z,SR,hell){
  const n=min(out.length-at,floor((dauer+.12)*SR));if(n<200)return;const B=1024,ring=new Float32Array(B),p0=SR/hz(ton(0)),pos=.13+.06*z();let alt=0,b1=0,D=p0,ziel=p0;
  for(let i=0;i<n;i++){
   if(i%32===0)ziel=SR/hz(ton(i/SR));D+=.05*(ziel-D);
   const q=i-D+.5,j=floor(q),f=q-j,x=i<p0?0:ring[(j+B)&(B-1)]*(1-f)+ring[(j+1+B)&(B-1)]*f,l=x+(hell?.1:.2)*(alt-x);alt=x;
   let y=l*exp(-D/(SR*(hell?.95:.7)));
   if(i<p0){const u=i/p0;y+=min(u/pos,(1-u)/(1-pos))-.5+.3*(z()-.5);}
   ring[i&(B-1)]=y;b1+=.62*(y-b1);out[at+i]+=v*b1*min(1,i/40)*min(1,(n-i)/2600);
  }
 }
 // Mastino im Bass: Stimmbänder als Obertonreihe, das Maul fast zu (Brummen), tiefe Rauheit; flattern = die Lefzen schlagen
 function brumm(out,von,bis,midi,v,flattern,z,SR){
  const n=bis-von,L=n/SR,ph=new Float64Array(26),f0=hz(midi);let A=[],dr=0,lu=0,fl=0,am=0,rau=0;const p0=6*z();
  for(let i=0;i<n&&von+i<out.length;i++){
   const t=i/SR,rest=L-t;
   if(i%16===0){
    dr+=.05*(z()-.5)-.02*dr;const f=f0*2**((-3*(1-weich(t/.22))-2.2*(1-weich(rest/.3))+.16*sin(TAU*4.3*t+p0)*weich((t-.5)/.6)+.5*dr)/12);
    fl=flattern?.5-.5*cos(TAU*(9.5*t+.35*sin(5*t))):0;const auf=.25+.55*weich(t/.35)*weich(rest/.5)+.3*fl,F1=300+230*auf,F2=690+310*auf;A=[];let k=0;
    for(let h=1;h<=26&&h*f<2600;h++){const q=h*f,b=(F,B)=>1/(1+((q-F)/B)**2),a=h**-.7*(.1+b(F1,130)+.55*b(F2,170)*auf+.12*b(2100,300));A.push([a,TAU*f/SR*h]);k+=a*a;}k=Math.sqrt(k)||1;for(const a of A)a[0]/=k;
    am=weich(t/.16)*weich(rest/.34)*(flattern?.42+.58*fl:1);rau=1-.22*(.5+.5*sin(TAU*f*.5*t))-.1*z();
   }
   let y=0;for(let h=0;h<A.length;h++){ph[h]+=A[h][1];y+=A[h][0]*sin(ph[h]);}
   const w=z()-.5;lu+=.16*(w-lu);out[von+i]+=v*am*(y*rau+(flattern?1.5*fl*lu:.35*lu));
  }
 }
 // Müder Seufzer: Luft aus schweren Lefzen, darin ein Rest Stimme, der absinkt
 function seufzer(out,von,bis,midi,v,z,SR){let a=0,b=0,p=0;const n=bis-von;for(let i=0;i<n&&von+i<out.length;i++){const u=i/n,h=weich(u/.18)*(1-u)**1.3,f=hz(midi+9-11*u);p+=TAU*f/SR;const k=.2-.12*u;a+=k*(z()*2-1-a);b+=.03*(a-b);out[von+i]+=v*h*(1.5*(a-b)+.42*exp(-2.2*u)*(sin(p)+.6*sin(2*p)+.45*sin(3*p)+.3*sin(5*p)));}}
 function filter(x,art,f,Q,dB,SR){const w=TAU*f/SR,A=10**((dB||0)/40),al=sin(w)/2/Q,c=cos(w);let b,a;if(art==='glocke'){b=[1+al*A,-2*c,1-al*A];a=[1+al/A,-2*c,1-al/A];}else if(art==='hoch'){b=[(1+c)/2,-1-c,(1+c)/2];a=[1+al,-2*c,1-al];}else{b=[(1-c)/2,1-c,(1-c)/2];a=[1+al,-2*c,1-al];}
  let p=0,q=0,r=0,s=0;for(let i=0;i<x.length;i++){const v=x[i],o=(b[0]*v+b[1]*p+b[2]*q-a[1]*r-a[2]*s)/a[0];q=p;p=v;s=r;r=o;x[i]=o;}return x;}
 // Aus einer Singstimme wird ein Rabe: aufgeraut (die Hälfte der Tonhöhe schlägt mit), angezerrt, enge Kehle, viel Luft
 function heiser(x,f0,z,SR){
  let e=0,p=0,j=0,lu=0,sp=1e-6;for(const v of x)sp=max(sp,abs(v));
  for(let i=0;i<x.length;i++){const v=x[i]/sp;e+=(abs(v)>e?.02:.0012)*(abs(v)-e);if(i%64===0)j+=.35*(z()-.5)-.08*j;p+=TAU*(f0(i)*.5*(1+.05*j))/SR;const w=z()*2-1;lu+=.55*(w-lu);
   x[i]=tanh(3.4*(v*(1-.62*(.5+.5*sin(p)))+.34*e*lu*(.6+.4*sin(p))));}
  filter(x,'hoch',430,.8,0,SR);filter(x,'glocke',1250,1.5,9,SR);filter(x,'glocke',2500,2,6,SR);filter(x,'tief',4600,.7,0,SR);sp=1e-6;for(const v of x)sp=max(sp,abs(v));for(let i=0;i<x.length;i++)x[i]/=sp;return x;
 }
 // Spitze auf ziel bringen (wie pegle im Kern, nur ohne Umweg über Math.max: das Lied ist lang)
 function pegle(x,ziel){let p=0;for(let i=0;i<x.length;i++){const v=x[i];if(v>p)p=v;else if(-v>p)p=-v;}if(p>0){p=ziel/p;for(let i=0;i<x.length;i++)x[i]*=p;}return x;}
 // Kurzer Krächzer ohne Worte (Lachen)
 function kraechz(out,von,bis,midi,v,z,SR){const n=bis-von,ph=[0,0];let A=[],f=1;for(let i=0;i<n&&von+i<out.length;i++){const u=i/n,t=i/SR;if(i%16===0){f=hz(midi+2.5*sin(PI*min(1,u*1.6))-3*u*u)*(1+.02*(z()-.5));A=[];for(let h=1;h*f<4800;h++){const q=h*f;A.push(h**-.35*(.08+1/(1+((q-1250)/330)**2)+.55/(1+((q-2500)/420)**2)));}}
  ph[0]+=TAU*f/SR;ph[1]+=TAU*f*.5/SR;let y=0;for(let h=0;h<A.length;h++)y+=A[h]*sin(ph[0]*(h+1));out[von+i]+=v*.32*weich(t/.012)*(1-u)**.6*tanh(y*(1-.65*(.5+.5*sin(ph[1])))+.7*(z()-.5));}}
 function fluegel(out,von,bis,v0,v1,z,SR){for(let t=von,k=0;t<bis;t+=SR*(.16+.01*(k%3)),k++){const v=v0+(v1-v0)*(t-von)/(bis-von),n=SR*.12|0,at=floor(t);let a=0,b=0;for(let i=0;i<n&&at+i<out.length;i++){const h=sin(PI*i/n)**2;a+=.1*(z()*2-1-a);b+=.1*(a-b);out[at+i]+=v*3.4*h*b;}}}
 // Plätschern in einen Blechnapf: erst klingt das Blech, mit steigendem Stand wird es satt und der Ton des Hohlraums klettert
 function plaetschern(out,von,bis,z,SR){
  const n=bis-von;let a=0,b=0,y1=0,y2=0,st=1;
  for(let i=0;i<n&&von+i<out.length;i++){const u=i/n,an=weich(i/(SR*.05))*weich((n-i)/(SR*.3)),w=z()*2-1;if(i%400===0)st+=.5*(.75+.5*z()-st);a+=.5*(w-a);b+=.08*(a-b);const f=520+980*u**1.2,r=.985,x=(a-b)*st,y=x+2*r*cos(TAU*f/SR)*y1-r*r*y2;y2=y1;y1=y;out[von+i]+=an*(.32*(1-.5*u)*x+.05*y);}
  for(let t=von;t<bis;t+=SR*(.006+.02*z())){const u=(t-von)/n,at=floor(t),f=(480+1500*z())*(1+.5*u),m=SR*(.012+.03*z())|0,g=(.05+.16*z())*(.5+.9*u);let p=0;for(let i=0;i<m&&at+i<out.length;i++){p+=TAU*f*(1+.6*i/m)/SR;out[at+i]+=g*sin(p)*(1-i/m)**1.5*min(1,i/24);}}
  const ring=[[1130,.09,.05],[1890,.06,.04],[2730,.045,.025]];for(let t=von;t<von+n*.55;t+=SR*(.02+.05*z())){const u=(t-von)/n,at=floor(t);for(const [f,tau,g] of ring){const m=min(out.length-at,SR*tau*5|0);for(let i=0;i<m;i++)out[at+i]+=g*(.4+z()*.1)*(1-u/.55)*exp(-i/(SR*tau))*sin(TAU*f*i/SR);}}
 }
 function tropf(out,at,f,v,SR){let p=0;const m=SR*.09|0;for(let i=0;i<m&&at+i<out.length;i++){const u=i/m;p+=TAU*f*(1+1.1*u*u)/SR;out[at+i]+=v*sin(p)*exp(-5*u)*min(1,i/20);}}
 // Schlürfen: Luft und Brühe über einen Löffelrand, gurgelnd, der Ton steigt
 function schluerf(out,von,bis,z,SR){const n=bis-von;let a=0,y1=0,y2=0,g=0,gz=1;for(let i=0;i<n&&von+i<out.length;i++){const u=i/n,t=i/SR;if(i%SR===0||i%floor(SR/(22+16*u))===0)gz=.25+.95*z();g+=.012*(gz-g);a+=.7*(z()*2-1-a);const f=850+1900*u**1.4,r=.965,y=a+2*r*cos(TAU*f/SR)*y1-r*r*y2;y2=y1;y1=y;out[von+i]+=weich(t/.04)*(u<.92?.55+.45*u:(1-u)/.08)*g*(.13*y+.12*a);}}

 async function band(plan,n0,h){
  const {SR,seed,spielt,at:zeit,kesselschlag,schwinge,m}=h,P=h.partitur,b=m.band||{},Z=h.zeilen,ganz=Z.length===6;
  const S=[];let start=0;P.lines.forEach(l=>{S.push(start);start+=l.events.reduce((a,e)=>a+e.ticks,0);});
  // Achtel e in Zeile k; −1 zählt rückwärts vom Einsatz, 6 (hinter der letzten Zeile) ab dem Schlussakkord. start = Ende der letzten Zeile
  const roh=(k,e)=>zeit(k<0?S[1]+e*480:k>=Z.length?start+e*480:S[k+1]+e*480),n=ganz?roh(6,SCHLUSS.ende)+1600:n0+SR;
  const wann=(k,e)=>max(0,min(n-1,round(roh(k,e)))),z=zufall(Math.imul(seed,1540483477)+1207),neu=()=>new Float32Array(n),mensch=()=>floor(SR*.009*z());
  const mix=neu(),laute=neu(),trommel=neu(),boden=neu(),eisen=neu(),hund=neu(),luft=neu(),rabe=neu(),ende=neu(),ruf=neu(),suppe=neu(),spiel={T:[],G:[],D:[]},ketteS=[],saiten=[],mund={T:[],G:[],D:[],H:[],R:[]},hat=w=>spielt.has(w);
  const grund=48+((P.transpose%12)+12)%12,lage=m=>{while(m>50)m-=12;while(m<38)m+=12;return m;},akkord=(k,e)=>{const l=P.lines[k+1],N=String(l.chords).trim().split(/\s+/);return AstraBand.chord(N[max(0,min(N.length-1,floor(e/4)))],P.transpose);};
  const wurzel=(k,e)=>k>=Z.length||k<0?lage(grund):lage(akkord(k,e)[0]);
  const zupf=(k,e,d,midi,v,zug,at=wann(k,e)+mensch())=>{saite(laute,at,d*60/h.bpm,zug?t=>midi+zug[0]*weich((t-zug[1])/zug[2])-(zug[3]?zug[0]*weich((t-zug[3])/zug[2]):0)+(t>zug[1]+zug[2]?.18*sin(TAU*5.2*t):0):()=>midi,v,z,SR,!!zug);spiel.T.push([at/SR,min(1,v)]);};
  const harfe=(k,e,midi,v,d=7)=>{const at=wann(k,e)+mensch();saiten.push({track:1,at,end:min(n,wann(k,e+d)),midi,velocity:v,seed:(seed+saiten.length*131)>>>0});spiel.D.push([at/SR,v]);};
  const kessel=(k,e,v,l)=>{const at=wann(k,e)+mensch();kesselschlag(trommel,at,v,floor(z()*4e9),!!l);spiel.G.push([at/SR,v]);};

  // ---------- Ein Bluestakt: schleppende Triolen, Bass auf jedem Schlag, Kette auf zwei und vier ----------
  const TR=4/3;                                                                       // letztes Achtel der Triole
  const takt=(k,e0,leise,lick)=>{
   const w=wurzel(k,e0),g=leise?.62:1;
   for(let q=0;q<4;q++){const e=e0+2*q,da=wann(k,e);      // Bass und Kette fallen genau zusammen
    if(hat('T')){zupf(k,e,1.9,w,(q%2?.62:.85)*g,null,da);if(!lick){zupf(k,e+TR,.8,w+[7,9,10,9][q],.42*g);if(q%2)for(const x of [4,7,10])zupf(k,e,.7,w+12+x,.26*g);}}
    if(hat('G')){if(q%2)kessel(k,e,.62*g);else kessel(k,e,.36*g);if(q===3)kessel(k,e+TR,.3*g,true);}
    if(q%2){rassel(eisen,da,.75,z,SR,false);ketteS.push([da/SR,.75]);}else stampf(boden,wann(k,e)+mensch(),q?.75:1,z,SR,schwinge,leise?1:max(1,spielt.size));
   }
   if(hat('D')){harfe(k,e0,w+12,.5*g);harfe(k,e0+TR,w+19,.34*g);harfe(k,e0+2,w+22,.34*g);harfe(k,e0+4,w+16+(z()<.5?0:-1),.42*g);harfe(k,e0+6,w+19,.3*g);}
  };
  // Gezogene Töne: aus der kleinen Terz und der Septime nach oben, müde zurück
  const hoch=grund+12,LICKS=[[[1.33,1.6,10,[2,.08,.25]],[3.33,.7,10],[4,.6,7],[4.66,1.8,3,[1,.1,.35]],[6.66,1.2,0]],[[2,1.2,3,[1,.05,.3]],[3.33,.6,0],[4,1.7,5,[2,.1,.4,.6]],[6,.6,3],[6.66,1.2,0]],[[.66,1.8,7,[3,.1,.4]],[2.66,.6,10],[3.33,.6,7],[4,1.4,5,[1,.05,.3]],[5.33,.6,3],[6,1.8,0]]];
  const lick=(k,e0,i,v)=>{if(hat('T'))for(const [e,d,x,zug] of LICKS[i%3])zupf(k,e0+e,d,hoch+x,v,zug);};

  const vor=P.lines[0].events.length;
  for(let t=0;t<vor;t+=2){const e=-4*vor+4*t;takt(-1,e,t<vor-2);lick(-1,e,t/2+1,.8);}
  P.lines.slice(1).forEach((l,k)=>{const T=round(l.events.reduce((a,e)=>a+e.ticks,0)/1920);for(let i=0;i<T;i+=2){const sing=i===0;takt(k,4*i,sing&&k<4,!sing);if(!sing)lick(k,4*i,k+i/2,i===2&&ganz?.6:.5);}});
  // Schlussakkord: von unten nach oben zerlegt, die Kette fällt hin
  {const K=Z.length,w=lage(grund);if(hat('T'))[0,7,12,16,19,22].forEach((x,j)=>zupf(K,j*.16,7,w+x,.8-.05*j,j===5?[-1,.5,.6]:null));if(hat('D'))[12,16,19,24].forEach((x,j)=>harfe(K,.1+j*.3,w+x,.6,9));if(hat('G'))kessel(K,0,1);stampf(boden,wann(K,0),1.1,z,SR,schwinge,3);rassel(eisen,wann(K,.3),.9,z,SR,true);ketteS.push([wann(K,.3)/SR,.9]);}
  await h.luft();if(h.weg())return {mix,spiel};

  // ---------- Hund ----------
  const da=k=>k<0?vor===6:k<Z.length||ganz;
  for(const [k,e,d,x,v,f] of HUND)if(da(k)&&(k>5||4*round(P.lines[k+1].events.reduce((a,q)=>a+q.ticks,0)/1920)>e)){const a=wann(k,e),c=wann(k,e+d);brumm(hund,a,c,wurzel(k,e)+x,v,!!f,z,SR);mund.H.push([a/SR,c/SR,f?.9:.25+.3*v]);}
  for(const [k,e,d] of SEUFZER)if(da(k)&&(k<0||k>5||4*round(P.lines[k+1].events.reduce((a,q)=>a+q.ticks,0)/1920)>e)){const a=wann(k,e),c=wann(k,e+d);seufzer(luft,a,c,wurzel(k,0),1,z,SR);mund.H.push([a/SR,c/SR,.4]);}
  await h.luft();if(h.weg())return {mix,spiel};

  // ---------- Rabe: eine alte Stimme aus Astra, danach heiser gemacht ----------
  const rolle=AstraGesang.cast().find(c=>c.role==='chronistin');let ab=grund+12;while(ab+6>rolle.high)ab-=12;while(ab+6<rolle.low)ab+=12;
  for(const [k,text,T] of RABE)if(da(k)&&(k<0||k>5||4*round(P.lines[k+1].events.reduce((a,q)=>a+q.ticks,0)/1920)>T[0][0])){
   const ev=[],anfang=T[0][0];let bis=anfang;for(const [e,d,x] of T){if(e-bis>.17)ev.push({kind:'rest',midi:50,ticks:round((e-bis)*480)});else if(ev.length)ev.at(-1).ticks+=round((e-bis)*480);ev.push({kind:'note',midi:ab+x,ticks:round(d*480)});bis=e+d;}
   const s=AstraGesang.render({title:'Raven',version:1,ppq:480,meter:4,unit:4,bpm:h.bpm,transpose:0,singer:{role:rolle.role,accent:'us',power:'strong'},lines:[{text,split:'',chords:'',events:ev}]},{}).data.slice(),von=wann(k,anfang)-1920;
   const f0=i=>{const t=anfang+(i-1920)/SR*h.bpm/60;let y=T[0][2];for(const q of T)if(t>=q[0])y=q[2];return hz(ab+y);};heiser(s,f0,z,SR);
   for(let i=0;i<s.length;i++)if(von+i>=0&&von+i<n)rabe[von+i]+=(k===4||k===5?.5:1)*s[i];
   for(const [e,d] of T)mund.R.push([wann(k,e)/SR,wann(k,e+d*.92)/SR,1]);
   await h.luft();if(h.weg())return {mix,spiel};
  }

  // ---------- Vorspiel und böses Ende ----------
  if(vor===6){for(const e of VORSPIEL.schritt)stampf(ende,wann(-1,e),.16,z,SR,schwinge,2);{const a=wann(-1,VORSPIEL.plumps);schwinge(ende,a,52,.11,1);schwinge(ende,a,96,.06,.6);let y=0;for(let i=0;i<SR*.35&&a+i<n;i++){y+=.12*(z()*2-1-y);ende[a+i]+=.5*y*exp(-i/(SR*.09));}}
   fluegel(ende,wann(-1,VORSPIEL.flug),wann(-1,VORSPIEL.landung),.12,.4,z,SR);}
  if(ganz){const Q=SCHLUSS,K=6;brumm(hund,wann(K,Q.auf),wann(K,Q.auf+1.7),lage(grund)+5,.45,false,z,SR);mund.H.push([wann(K,Q.auf)/SR,wann(K,Q.auf+1.7)/SR,.3]);
   for(let e=Q.trab;e<Q.hebt-1;e+=.62)stampf(ende,wann(K,e),.13,z,SR,schwinge,1);
   plaetschern(suppe,wann(K,Q.strahl),wann(K,Q.voll),z,SR);Q.tropfen.forEach((e,i)=>tropf(suppe,wann(K,e),[1150,900][i],.5,SR));
   for(let e=Q.lacht+.4;e<Q.suppe+3;e+=.8)stampf(ende,wann(K,e),.1,z,SR,schwinge,1);
   for(const [e,d,x] of LACHEN){const a=wann(K,Q.lacht+e),c=wann(K,Q.lacht+e+d),g=1-.11*e;kraechz(rabe,a,c,ab+x,2.6*g,z,SR);mund.R.push([a/SR,c/SR,1]);}
   fluegel(ende,wann(K,Q.flug),wann(K,Q.flug+4.6),.42,.05,z,SR);
   if(hat('G')){const s=h.stimmen.G,x=AstraGesang.render({title:'Soup',version:1,ppq:480,meter:4,unit:4,bpm:h.bpm,transpose:0,singer:{role:s.role,accent:'us',power:'strong'},lines:[{text:'Soup',split:'',chords:'',events:[{kind:'note',midi:min(s.high,lage(grund)+12),ticks:800}]}]},{}).data,von=wann(K,Q.suppe)-1920;let p=0;for(const q of x)p=max(p,abs(q));for(let i=0;i<x.length&&von+i<n;i++)ruf[von+i]+=x[i]/(p||1);mund.G.push([wann(K,Q.suppe)/SR,wann(K,Q.suppe+1.5)/SR,.6]);}
   tropf(suppe,wann(K,Q.loeffel),1900,.35,SR);schluerf(suppe,wann(K,Q.schlurf),wann(K,Q.schlurf+Q.schlurfDauer),z,SR);mund.G.push([wann(K,Q.schlurf)/SR,wann(K,Q.schlurf+Q.schlurfDauer)/SR,.4]);}

  // ---------- Mischen ----------
  // Unter dem Gesang treten Hund und Laute zurück, damit man jedes Wort versteht
  const dazu=(a,g)=>{for(let i=0;i<n;i++)mix[i]+=a[i]*=g;};
  dazu(pegle(filter(laute,'glocke',900,1,3,SR),.27),b.laute??1);
  if(hat('D'))dazu(dumpf(AstraBand.render({length:n,events:saiten},1),2800,SR),1.35*(b.harfe??1));
  dazu(pegle(dumpf(trommel,2000,SR),.2),b.trommel??1);dazu(pegle(boden,.3),b.trommel??1);dazu(pegle(dumpf(eisen,1700,SR),.075),b.kette??1);
  dazu(pegle(hund,.44),b.hund??1);dazu(pegle(filter(luft,'hoch',160,.7,0,SR),.16),b.hund??1);dazu(rabe,.35*(b.rabe??1));
  dazu(pegle(ende,.42),b.ende??1);dazu(pegle(ruf,.4),1);dazu(pegle(filter(filter(suppe,'hoch',330,.7,0,SR),'hoch',330,.7,0,SR),.4),b.ende??1);
  for(let i=n-6000;i<n;i++)mix[i]*=(n-i)/6000;
  for(const w of ['T','G','D'])spiel[w].sort((x,y)=>x[0]-y[0]);for(const w in mund)mund[w].sort((x,y)=>x[0]-y[0]);ketteS.sort((x,y)=>x[0]-y[0]);
  // Gluttonius singt Zeile 3 in den Napf: Blech um die Stimme und ein kurzes Echo
  const napf=ganz?[wann(2,-.3),wann(2,9)]:null,stimme=(x,w,von)=>{if(!napf||w!=='G'||von<napf[0]-SR||von>napf[1])return;const a=round(.0042*SR),c=round(60/h.bpm*SR*.66),y=x.slice();for(let i=0;i<x.length;i++)x[i]=y[i]*.85+(i>=a?.42*x[i-a]:0)-(i>=2*a?.12*x[i-2*a]:0)+(i>=c?.3*y[i-c]:0);let p=0,q=0;for(let i=0;i<x.length;i++){p=max(p,abs(x[i]));q=max(q,abs(y[i]));}if(p>q)for(let i=0;i<x.length;i++)x[i]*=q/p;};
  return {mix,spiel,kette:ketteS,mund,stimme,_spuren:h.spuren?{laute,hund,luft,rabe,ende,ruf,suppe,trommel,boden,eisen}:null};
 }
 self.AT3STIL.bowlblues={band,tafel:{HUND,SEUFZER,RABE,SCHLUSS,VORSPIEL,LACHEN},teile:{brumm,schluerf}};      // teile: benutzt auch stil/hound.js
})();
