// WAS DIE DATEI TUT: Klang zum Rap „Terrible Tully“ (BARDE_FAHRPLAN.md, Skandal-Rap): hüpfender, trockener Beat und eine kaputte Spieluhr aus Harfe und Glöckchen. self.AT3STIL.tully = {beat}. Nur im Hintergrundkern; rap.js lädt sie, wenn der Klang „tully“ dran ist (K.tully.stil).
// d-Moll, 105 Schläge, vier Takte Schleife (Dm Es B A). Kaputt heißt: einzelne Zähne sind verstimmt, kommen zu spät oder bleiben hängen.
// · Teile: uhr (Spieluhr allein), strophe, refrain, sprint (die Band wird dünner und tickt immer dichter, damit das schnelle Stück verständlich bleibt), stopp (nichts), coda (die Spieluhr läuft aus).
// · q.stille = [[von, bis], …] in Schlägen: Die Band schweigt ganz, nur Stimme und Laute bleiben.
// · q.laute = [[Schlag, Laut, Länge in Schlägen], …]: topf, chain (Kette), ruelps, raeusper, plopp, knall, feder, muenze, ruck (Spieluhr wird abgewürgt), schnarch. Alles selbst gerechnet, keine Aufnahmen. Gleicher Seed, gleicher Ton.
'use strict';
(()=>{
 const TAU=2*Math.PI,hz=m=>440*2**((m-69)/12);
 // [Schlag, Ton, Stärke, Verstimmung in Halbtönen, Verspätung in s]
 const UHR=[[0,74,1],[.5,77,.7],[1,81,.9],[1.5,80,.7],[2,81,.9,-.3],[2.75,77,.7],[3.25,74,.6],
   [4,75,1],[4.5,79,.7],[5,82,.9],[5.75,79,.7],[6.5,75,.8],[7,75,.6,0,.02],[7.25,75,.5,-.15],[7.5,75,.6,-.35],
   [8,77,1],[8.5,74,.7],[9,82,.9],[9.5,81,.7],[10,79,.9],[10.75,77,.7,.25],[11.25,74,.6],
   [12,73,1],[12.5,76,.7],[13,79,.9],[13.75,76,.7],[14.5,73,.8],[15.5,69,.8,-.45,.05]],
  LIED=[[0,81,1],[.5,81,.6],[.75,80,.6],[1,81,.9],[1.5,77,.7],[2,81,1],[2.5,81,.6],[2.75,80,.6],[3,81,.9],[3.5,74,.7],
   [4,82,1],[4.75,79,.7],[5.5,75,.8],[6,79,.9],[6.75,75,.7],[7.5,70,.7,-.4,.03],
   [8,77,1],[8.5,77,.6],[8.75,76,.6],[9,77,.9],[9.5,74,.7],[10,77,1],[10.5,77,.6],[10.75,76,.6],[11,77,.9],[11.5,70,.7],
   [12,76,1],[12.75,79,.7],[13.5,73,.8],[14,76,.9],[14.75,73,.7],[15.5,69,.7,.3,.03]],
  GRUND=[38,39,34,33],DREI=[[62,65,69],[63,67,70],[62,65,70],[61,64,67]],
  BASS=[[0,0,1],[.75,12,.7],[1.5,7,.8],[2,0,.95],[2.75,12,.7],[3.5,7,.75]],KICK=[[0,1.75,2.5],[0,.75,2.25,2.75]];
 function beat(S,B,seed){
  const {n,at,mix,spiel,kettenT,Z,SR}=B,{q,k}=S,{tief,hoch,zufall,saege,saite,loeffel,topf,eisen,schnarch}=AstraWild.klang,ende=S.takte*4,sb=60/S.bpm,F=()=>new Float32Array(n);
  const bass=F(),tr=F(),hut=F(),uhr=F(),fx=F();let nr=0;const sd=()=>((seed>>>0)+Math.imul(++nr,7919))>>>0;
  const teil=b=>{let t=S.teile[0];for(const x of S.teile)if(x[1]*4<=b+1e-6)t=x;return t[0];},still=b=>(q.stille||[]).some(x=>b>=x[0]-1e-6&&b<x[1]-1e-6),sw=b=>{const i=Math.round(b*4);return Math.abs(b*4-i)<1e-6&&i%2?b+k.swing:b;};

  // ---------- Spieluhr: gezupfte Harfe, darüber ein kleiner Metallzahn ----------
  function zahn(b,m,v,ver=0,spaet=0,lang=1){const a=at(b)+(spaet*SR|0),f=hz(m+ver),e=Math.min(n-a,SR*1.1*lang|0);if(e<200)return;
   saite(uhr,a,Math.min(e,SR*.8|0),m-12+ver,v*.5,.8,.2,sd());
   for(const [h,g,t0] of [[1,.42,.42],[2.01,.12,.2],[2.76,.17,.13],[5.4,.05,.05]]){const w=TAU*f*h/SR;if(f*h<7000)for(let i=0;i<e;i++)uhr[a+i]+=v*g*Math.sin(w*i)*Math.exp(-i/SR/(t0*lang))*Math.min(1,i/24,(e-i)/200);}
   spiel.D.push([a/SR,Math.min(1,v)]);}
  // ---------- Federnder Bass: kurz, mit Obertönen fürs Handy ----------
  function zupf(b,m,v,l=.42){const a=at(b),e=Math.min(n-a,l*sb*SR|0),f=hz(m),lp=tief(1100);let p=0;for(let i=0;i<e;i++){const t=i/SR;p=(p+f*(1+.5*Math.exp(-t/.014))/SR)%1;const y=Math.sin(TAU*p);bass[a+i]+=v*Math.exp(-t/.17)*Math.min(1,i/40,(e-i)/260)*(.72*Math.tanh(1.8*y)+.42*lp(saege(p,f/SR)));}spiel.T.push([a/SR,v]);}
  // ---------- Trommel: trocken und knackig ----------
  const kicks=[];function kick(b,v){const a=at(b),m=Math.min(n-a,SR*.2|0),r=zufall(sd()),h=hoch(1500);let p=0;for(let i=0;i<m;i++){const t=i/SR;p+=(56+150*Math.exp(-t/.02)+380*Math.exp(-t/.004))/SR;tr[a+i]+=v*(Math.tanh(2.2*Math.sin(TAU*p))*Math.exp(-t/.065)+.35*h(r()*2-1)*Math.exp(-t/.004))*Math.min(1,i/12,(m-i)/400);}kicks.push(a);spiel.G.push([a/SR,Math.min(1,v)]);}
  function schnapp(b,v){const a=at(b),m=Math.min(n-a,SR*.17|0),r=zufall(sd()),h=hoch(900),t1=tief(6200);let p=0;for(let i=0;i<m;i++){const t=i/SR;p+=(185+90*Math.exp(-t/.012))/SR;tr[a+i]+=v*(.55*Math.sin(TAU*p)*Math.exp(-t/.04)+.95*Math.tanh(1.4*t1(h(r()*2-1)))*(Math.exp(-t/.036)+.5*Math.exp(-t/.005)))*Math.min(1,i/10,(m-i)/400);}eisen(tr,a,.4*v,sd());kettenT.push([a,Math.min(1,v)]);}
  function tick(b,v){const a=at(b),m=Math.min(n-a,SR*.05|0),r=zufall(sd()),h=hoch(4300),t1=tief(8200);for(let i=0;i<m;i++)hut[a+i]+=v*t1(h(r()*2-1))*Math.exp(-i/SR/.011)*Math.min(1,i/8,(m-i)/120);}

  // ---------- Ablauf ----------
  for(let t=0;t<S.takte;t++){const b0=t*4,T=teil(b0),ab=S.teile.filter(x=>x[1]<=t).at(-1)[1],j=((t-ab)%4+4)%4,R=T==='refrain';
   if(T==='stopp'||T==='coda')continue;
   if(T==='sprint'){                                                   // t-ab = 0 bis 5: gehen, traben, rasen
    const u=t-ab,N=u<1?2:u<2?3:4,g=[38,38,38,39,40,41][u]??41;for(let i=0;i<4;i++)if(!still(b0+i)){kick(b0+i,.62+.05*u);zupf(b0+i,g,.75,.36);if(u>1&&i%2)schnapp(b0+i,.4);
     for(let h=0;h<N;h++)tick(b0+i+h/N,(h?.2:.32)+.03*u);if(u<2)zahn(b0+i,[74,77,80,77][i]+(u?1:0),.8);else if(h4(i))zahn(b0+i,74+u*1+(i?6:0),.55);}
    continue;}
   for(const [b,m,v,ver,spaet] of (R?LIED:UHR))if(b>=j*4&&b<j*4+4&&!still(b0+b-j*4))zahn(sw(b0+b-j*4),m,v*(T==='uhr'?.8:R?.85:.8),ver,spaet);
   if(T==='uhr')continue;
   for(const [b,m,v] of BASS)if(!still(b0+b)){const g=GRUND[j];zupf(sw(b0+b),g+(m===12&&b>2?12:m)+(b===3.5?(GRUND[(j+1)%4]>g?3:-1):0),v*(R?1:.9));}
   for(const b of KICK[t%2])if(!still(b0+b))kick(sw(b0+b),b?.8:1);
   for(const b of [1,3])if(!still(b0+b))schnapp(b0+b,R?1:.88);
   if(t%4===3&&!still(b0+3.5)){schnapp(b0+3.5,.5);schnapp(sw(b0+3.75),.62);}
   for(let i=0;i<(R?16:8);i++){const b=b0+i/(R?4:2);if(!still(b))tick(sw(b),i%(R?4:2)===0?.3:R&&i%2?.15:.24);}
   if(R)for(const b of [.5,1.5,2.5,3.5])if(!still(b0+b)){for(const m of DREI[j])saite(uhr,at(b0+b),Math.min(n-at(b0+b),SR*.2|0),m,.3,.35,.25,sd());spiel.D.push([at(b0+b)/SR,.5]);}
   if(R)for(const b of [0,2])if(!still(b0+b)){loeffel(tr,at(sw(b0+b+.75)),.35,sd());spiel.G.push([at(sw(b0+b+.75))/SR,.4]);}
  }
  function h4(i){return i%2===0;}
  // Die Spieluhr läuft aus: immer langsamer, immer tiefer
  {const e=S.teile.find(x=>x[0]==='coda');if(e){let b=e[1]*4;[74,77,81,80,81,77,74].forEach((m,i)=>{if(b<ende-.6)zahn(b,m,.62-.03*i,-.06*i*i,0,1.2);b+=.75+.17*i;});}}

  // ---------- Geräusche als Witz ----------
  for(const [b,art,l=1] of q.laute||[]){const a=at(b),m=Math.min(n-a,SR*sb*l|0),r=zufall(sd());
   if(art==='topf'){topf(fx,a,1.25,sd());spiel.G.push([a/SR,1]);}
   else if(art==='chain'){for(const [o,v] of [[0,1.5],[.09,1],[.2,1.2]])if(at(b)+o*SR<n)eisen(fx,a+(o*SR|0),v,sd());kettenT.push([a,1]);for(let j=0;j<5;j++){const s=a+(SR*(.04*j+.02*r())|0),f=1500+1300*r();for(let i=0;i<SR*.07&&s+i<n;i++)fx[s+i]+=.09*Math.sin(TAU*f*i/SR)*Math.exp(-i/SR/.016);}}
   else if(art==='ruelps'||art==='raeusper'){const rh=art==='raeusper',t1=tief(rh?1500:760),t2=tief(rh?2600:1700),h=hoch(rh?260:120);let p=0,z=0;for(let i=0;i<m;i++){const t=i/SR,u=i/m,f=rh?(u<.32?128:112)+14*Math.sin(TAU*31*t):84-30*u+24*Math.sin(Math.PI*Math.min(1,u*2.4));p+=f*(1+(rh?.05:.22)*(z-.5))/SR;if(p>=1){p-=1;z=r();}const y=saege(p,f/SR)*(.75+.5*z)+(rh?.55:.3)*(r()*2-1),e=rh?(u<.32?Math.sin(Math.PI*u/.32)**.6*.8:u<.42?0:Math.sin(Math.PI*(u-.42)/.58)**.55):Math.min(1,u*14)*(1-u)**.45;fx[a+i]+=(rh?1:.85)*h(1.3*t1(y)+.45*t2(y))*e;}}
   else if(art==='plopp'){let p=0;for(let i=0;i<SR*.11&&a+i<n;i++){const t=i/SR;p+=(300+1500*(t/.11)**2)/SR;fx[a+i]+=.62*Math.sin(TAU*p)*Math.exp(-t/.05)*Math.min(1,i/30,(SR*.11-i)/200);}}
   else if(art==='knall'){const t1=tief(2600);let p=0;for(let i=0;i<SR*.5&&a+i<n;i++){const t=i/SR;p+=(48+190*Math.exp(-t/.03))/SR;fx[a+i]+=(.75*Math.tanh(2*Math.sin(TAU*p))*Math.exp(-t/.12)+1.1*t1(r()*2-1)*Math.exp(-t/.075))*Math.min(1,i/10,(SR*.5-i)/900);}topf(fx,a,.8,sd());}
   else if(art==='feder'){let p=0;for(let i=0;i<m;i++){const t=i/SR;p+=(230+150*Math.sin(TAU*(16-14*t)*t)+240*t)/SR;fx[a+i]+=.45*Math.sin(TAU*p)*Math.exp(-t/.14)*Math.min(1,i/60,(m-i)/300);}}
   else if(art==='muenze')for(const [o,f0] of [[0,2350],[.11,2620],[.2,2480]])for(const [h,g] of [[1,.2],[1.51,.12],[2.3,.06]])for(let i=0;i<SR*.2;i++){const s=a+(o*SR|0)+i;if(s<n)fx[s]+=g*Math.sin(TAU*f0*h*i/SR)*Math.exp(-i/SR/.045)*Math.min(1,i/10);}
   else if(art==='ruck'){let p=0;for(let i=0;i<m;i++){const u=i/m;p+=(880*(1-u)**1.7+70)/SR;fx[a+i]+=.42*(Math.sin(TAU*p)+.35*Math.sin(TAU*2.76*p))*(1-u)*Math.min(1,i/40);}eisen(fx,a,1,sd());}
   else if(art==='schnarch')schnarch(fx,a,m,1.6);}

  // ---------- Mischen ---------- Unter den Worten treten Spieluhr und Höhen zurück, die Geräusche nicht
  const hp=hoch(30),tor=new Float32Array(n).fill(1),RAND=SR*.012|0;for(const [v,z] of q.stille||[]){const a=at(v),e=Math.min(n,at(z));for(let i=Math.max(0,a-RAND);i<e;i++)tor[i]=Math.min(tor[i],i<a?(a-i)/RAND:0);}
  const f1=tief(5200);let j=0;kicks.sort((x,y)=>x-y);
  for(let i=0;i<n;i++){while(j+1<kicks.length&&kicks[j+1]<=i)j++;const s=(i-kicks[j])/SR,g=s>=0&&s<.4?1-.45*Math.exp(-((s/.06)**2)):1,p=B.platz(i);
   mix[i]+=tor[i]*hp(.82*bass[i]*g*(.6+.4*p)+.6*tr[i]*(.5+.5*p)+3*hut[i]*p+.85*p*p*f1(uhr[i]))+.5*fx[i];}
 }
 (self.AT3STIL=self.AT3STIL||{}).tully={band:beat,beat,UHR,LIED};      // band: so will es holeStil
})();
