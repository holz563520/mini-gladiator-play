// WAS DIE DATEI TUT: Entspannte Reggae-Band für die ausgeschriebenen mehrstimmigen Lieder (Melodie „satz-reggae-…“, BARDE_FAHRPLAN.md): singender runder Bass, kurze Gitarren- und Orgelschläge auf zwei und vier, Trommel mit Schwerpunkt auf der Drei, leise Rassel, Echo-Zwischenspiel, am Schluss ein Löwe.
// Teil des Hintergrundkerns: satz.js lädt sie (und wild.js für Zufall, Sägezahn, Filter und runde Bassdrum) erst, wenn ein Satz in satz.json „reggae“ hat; alle anderen Lieder gehen ihren alten Weg. Nie im Hauptkern laden. Den Gesang rechnet satz.js.
// Gezählt wird 1-2-3-4 in Achteln (takt 4, eh 240): Einheit 0 = Eins (bleibt frei), 1 und 3 = Schlag von Gitarre und Orgel, 2 = Drei (Bassdrum und Randschlag).
// Felder unter reggae, Zeiten in Zähleinheiten des Satzes, laut je Klang freiwillig:
//   bass {stellen:[[ab, "MIDI:Länge …"], …]} · gitarre / orgel {von} · trommel {von, wirbel:[Einheit, …]} = kurzer Lauf, der auf die nächste Eins zuläuft, sie aber freilässt · rassel {von}
//   echo [von, bis] = Zwischenspiel nur mit Bass, Trommel und Echo · stopp = hier hört die Band auf · loewe {ab, laut, grunzen} = Brüllen, danach so viele Grunzer
// Der Löwe ist derselbe wie im Spiel: Brüllen aus dist/katze-sound.js (PACK.A), Wert für Wert nachgerechnet, weil es im Hintergrundkern kein WebAudio gibt. Ändert sich der Laut dort, hier mitziehen (tests/at3-reggae.cjs merkt es).
// Hände: T zupft den Bass, G schlägt die Trommel, D die kurzen Schläge. Gleicher Seed, gleicher Ton. 32.000 Hz.
'use strict';
(self.AT3STIL=self.AT3STIL||{}).reggae=(()=>{
 const {sin,exp,min,max,floor,PI,tanh}=Math,TAU=2*PI;
 const pegle=(x,ziel)=>{let p=0;for(let i=0;i<x.length;i++){const a=x[i]<0?-x[i]:x[i];if(a>p)p=a;}if(p>0){p=ziel/p;for(let i=0;i<x.length;i++)x[i]*=p;}return x;};
 // Kurze, spitze Klänge: Spitzen weich andrücken, dann auf Pegel; so bleiben sie hörbar, ohne zu stechen
 const druecke=(x,ziel,k)=>{pegle(x,k);for(let i=0;i<x.length;i++)x[i]=tanh(x[i]);return pegle(x,ziel);};
 // Bandpass und Tiefpass wie BiquadFilter im Browser
 function biquad(art){let b0=0,b1=0,b2=0,a1=0,a2=0,x1=0,x2=0,y1=0,y2=0;return{
  stelle(f,q){const w=TAU*f/SR,c=Math.cos(w),al=sin(w)/(2*(art==='tief'?10**(q/20):q)),a0=1+al;a1=-2*c/a0;a2=(1-al)/a0;if(art==='tief'){b1=(1-c)/a0;b0=b2=b1/2;}else{b0=al/a0;b1=0;b2=-b0;}},
  geh(x){const y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;return y;}};}
 // Eine Stimme des Löwen, Aufbau wie voice() in katze-sound.js: Sägezahn, Knarren, Formanten, Atem, Tiefpass, Hüllkurve
 function kehle(out,p,dur,o,r){
  const n=min(out.length-p,SR*dur|0),F=o.formants.map(f=>({...f,b:biquad()})),atem=biquad(),lp=biquad('tief');atem.stelle(o.noiseF,.8);lp.stelle(o.lp,1);
  const weg=(L,u)=>{if(!Array.isArray(L))return L;const x=min(.9999,u)*(L.length-1),i=x|0;return L[i]+(L[i+1]-L[i])*(x-i);};
  const pk=o.peak,P=[[0,.0001],[o.att/dur,pk],...(o.swell||[]).map(([u,v])=>[u,pk*v]),[max(o.att,dur-o.rel)/dur,pk*.55]].sort((a,b)=>a[0]-b[0]),ab=P.at(-1)[0];
  let f=0,dreh=0,last=0,per=1,an=0,j=0,k=0;
  for(let i=0;i<n;i++){const u=i/n;if(i%320===0)dreh=max(16,o.f0(u)*(1+(r()*2-1)*o.jitter))/SR;if(i%64===0)for(const q of F)q.b.stelle(weg(q.f,u),q.q);
   if(j>=per){j=0;per=max(2,SR/(o.fryRate*(.7+r()*.6))|0);an=max(1,per*(.25+r()*.2)|0);}
   f+=dreh;if(f>=1)f-=1;const s=(2*f-1)*(1-o.fry+(j<an?o.fry*(1-j/an):0));j++;last=last*.6+(r()*2-1)*.4;
   let y=o.noise*atem.geh(last*1.6);for(const q of F)y+=q.g*q.b.geh(s);
   while(k+1<P.length&&P[k+1][0]<=u)k++;const a=P[k],b=P[k+1],e=u>=ab?pk*.55*exp(-8.5*(u-ab)/(1-ab)):u<o.att/dur?.0001*(pk/.0001)**(u*dur/o.att):a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]);
   out[p+i]+=e*lp.geh(y);}
 }
 function bruelle(out,p,grunzen,r){
  const F=130,d=1.6;
  kehle(out,p,d,{f0:u=>F*.7*(1+.75*sin(PI*u**.65))*(1+.04*sin(u*TAU*5)),jitter:.05,fry:.4,fryRate:F*.35,noise:.35,noiseF:700,att:.12,rel:.5,peak:.95,lp:2600,
   formants:[{f:[260,520,640,420],q:2.5,g:1.3},{f:[700,1100,1250,800],q:3.5,g:.6},{f:2200,q:6,g:.15},{f:180,q:2,g:.7}],swell:[[.15,.7],[.45,1],[.8,.7]]},r);
  let t=d+.35;for(let i=0;i<grunzen;i++){const g=.32-i*.015;
   kehle(out,p+SR*t|0,g,{f0:u=>F*.6*(1+.4*sin(PI*u)),jitter:.05,fry:.55,fryRate:F*.3,noise:.4,noiseF:600,att:.04,rel:.18,peak:.8*(1-i/(grunzen+3)),lp:1800,formants:[{f:[300,480,300],q:2.5,g:1.2},{f:800,q:3.5,g:.5}]},r);t+=g+.36-i*.03;}
 }
 function spiele(S,B,seed){
  const Y=S.reggae,{n,at,mix,raum,spiel}=B,{saege,zufall,hz,bummW,tief,hoch,filter}=self.AstraWild.klang,T=S.takt,z=zufall(Math.imul(seed,1597334677)+75);
  const akk=u=>{const a=S.akkorde[min(S.akkorde.length-1,floor(u/T+1e-6))].split('/');return AstraBand.chord(a[min(a.length-1,u%T>=T/2-1e-6?1:0)],0).map(m=>m%12);};
  const nahe=(pc,lo)=>lo+((pc-lo)%12+12)%12,band=new Float32Array(n),weit=new Float32Array(n),schritt=(at(8)-at(4))/4,HALT=Y.stopp,still=u=>u>=Y.echo[0]&&u<Y.echo[1];
  const wann=(u,s=0)=>at(u)+SR*(s+.005*(z()-.5))|0;                    // s: so viele Sekunden hinter dem Schlag, das macht es lässig
  const dazu=(x,trocken,nass)=>{for(let i=0;i<n;i++){band[i]+=trocken*x[i];weit[i]+=nass*x[i];}};
  const wurf=new Float32Array(n);                                       // was hier hineingeht, kommt als Echo wieder

  // Bass: runder Ton, der weich einsetzt und singt; Obertöne nur so viel, dass ihn auch ein Handy hörbar macht
  {const x=new Float32Array(n);
   for(const [ab,noten] of Y.bass.stellen){let u=ab;for(const q of noten.split(' ')){const [m,b]=q.split(':');
    if(m!=='r'){const p=wann(u,.006),l=min(n-p,schritt*b*.94|0),d=hz(+m)/SR;let f=0,a=0;const k=1-exp(-TAU*(620+3*hz(+m))/SR);
     for(let t=0;t<l;t++){const s=t/SR;f+=d*(1-.025*exp(-s/.018));if(f>=1)f-=1;const w=TAU*f,y=sin(w)+(.42*sin(2*w)+.2*sin(3*w)+.08*sin(4*w))*(.45+.55*exp(-s/.22));a+=k*(tanh(1.15*y)-a);x[p+t]+=a*(.62+.38*exp(-s/.35))*min(1,t/160,(l-t)/900);}
     spiel.T.push([p/SR,.85]);}
    u+=+b;}}
   pegle(x,.25*(Y.bass.laut??1));dazu(x,1,.03);}

  // Gitarre: drei Saiten, kurz angerissen und sofort abgedämpft; Orgel: warme Pfeifen, die denselben Schlag füllen und leise nachfedern
  {const git=new Float32Array(n),org=new Float32Array(n),griff=u=>akk(u).slice(0,3).map(c=>nahe(c,55)).sort((a,b)=>a-b);
   const reiss=(u,v,lang)=>{const p=wann(u,.008);griff(u).forEach((m,j)=>{const a=p+j*SR*.0035|0,l=min(n-a,SR*(lang+.05)|0),d=hz(m)/SR,t1=tief(2300),t2=tief(3000),h=hoch(260);let f=z(),g=z();
     for(let t=0;t<l;t++){const s=t/SR;f+=d;if(f>=1)f-=1;g+=d*1.003;if(g>=1)g-=1;git[a+t]+=v*h(t2(t1(.6*saege(f,d)+.4*saege(g,d))))*exp(-s/(lang*.8))*min(1,t/40,(l-t)/300);}});return p;};
   const druck=(u,v,lang)=>{const p=wann(u,.004),l=min(n-p,SR*lang|0);for(const m of griff(u)){const w=TAU*hz(m)/SR;for(let t=0;t<l;t++){const i=p+t,b=.05*sin(TAU*5.6*i/SR);org[i]+=v*(sin(w*t+b)+.5*sin(2*w*t+2*b)+.22*sin(3*w*t+3*b)+.1*sin(4*w*t))*min(1,t/150,(l-t)/700);}}};
   for(let u=1;u<HALT;u+=2){if(still(u))continue;
    if(u>=Y.gitarre.von){const p=reiss(u,.95+.1*z(),.085);spiel.D.push([p/SR,.8]);if(u%8===7)reiss(u+.55,.42,.05);}
    if(u>=Y.orgel.von){druck(u,1,.19);druck(u+.55,.5,.12);}}
   // Der letzte Schlag vor dem Zwischenspiel fliegt ins Echo
   {const a=max(0,at(Y.echo[0]-1)-SR*.01|0),e=min(n,at(Y.echo[0]));druecke(git,.35*(Y.gitarre.laut??1),2.6);for(let i=a;i<e;i++)wurf[i]+=1.1*git[i];}
   dazu(git,1,.4);dazu(druecke(org,.17*(Y.orgel.laut??1),1.6),1,.35);}

  // Trommel: Bassdrum und Randschlag nur auf der Drei, Läufe auf zwei gestimmten Trommeln; Rassel ganz leise in Sechzehnteln, leicht geschaukelt
  {const x=new Float32Array(n),ras=new Float32Array(n);let nr=0;const sd=()=>(seed+Math.imul(++nr,7919))>>>0;
   const rand=(p,v,out=x)=>{for(const [f,tau,g] of [[410,.03,.8],[835,.022,.55],[1490,.012,.25]])schwinge(out,p,f*(.99+.02*z()),tau,v*g);const t=tief(3200),h=hoch(500);for(let i=0;i<1400&&p+i<n;i++)out[p+i]+=v*.6*h(t(z()*2-1))*exp(-i/260)*min(1,i/16);};
   const fell=(p,v,f0)=>{const l=min(n-p,SR*.34|0),t=tief(2200);let f=0;for(let i=0;i<l;i++){const s=i/SR;f+=f0*(1+.3*exp(-s/.025))/SR;x[p+i]+=v*(sin(TAU*f)*exp(-s/.11)+.3*sin(TAU*1.59*f)*exp(-s/.05)+.3*t(z()*2-1)*exp(-s/.012))*min(1,i/30,(l-i)/400);}};
   for(let u=2;u<HALT;u+=T)if(u>=Y.trommel.von){const p=wann(u),laut=still(u)?1.05:1;bummW(x,p,.95*laut,sd());rand(p,.75*laut);spiel.G.push([p/SR,1]);
    if(still(u)){rand(p,.75,wurf);if(floor(u/T)%2){rand(at(u+1.5),.35);rand(at(u+1.5),.4,wurf);}}else if(floor(u/T)%4===3)rand(wann(u+1.5),.22);}
   for(const w of Y.trommel.wirbel)for(const [o,f,v] of [[0,262,.5],[.5,262,.62],[1,208,.7],[1.5,165,.85]]){const p=wann(w+o);fell(p,v,f);spiel.G.push([p/SR,v]);}
   for(let i=Y.rassel.von*2;i<HALT*2;i++){const u=i/2,v=still(u)?.0:[.38,.5,1,.55][i%4]*(.85+.3*z());if(!v)continue;const p=wann(u+(i%2?.06:0)),l=min(n-p,SR*.075|0),b=filter(.9);for(let t=0;t<l;t++)ras[p+t]+=v*b(z()*2-1,4300).b*min(1,t/260)*exp(-max(0,t-260)/420);}
   druecke(x,.46*(Y.trommel.laut??1),2.2);dazu(x,1,.16);dazu(pegle(ras,.13*(Y.rassel.laut??1)),1,.15);}

  // Echo: jede Wiederholung etwas dumpfer und leiser, eineinhalb Achtel auseinander
  {const d=schritt*1.5|0,y=new Float32Array(n),t=tief(1900),h=hoch(220);for(let i=d;i<n;i++)y[i]=h(t(wurf[i-d]+.62*y[i-d]));
   const bis=at(Y.echo[1]);for(let i=bis;i<n;i++)y[i]*=exp(-(i-bis)/(SR*.35));dazu(y,.5*(Y.echolaut??1),.45);}

  // Schluss: mitten im Takt hören alle auf
  {const e=at(HALT);for(let i=0;i<n;i++){const g=i<e?1:max(0,1-(i-e)/(SR*.09));mix[i]+=g*band[i];raum[i]+=g*weit[i];}}
  if(Y.loewe){const x=new Float32Array(n);bruelle(x,at(Y.loewe.ab),Y.loewe.grunzen??2,zufall(seed+4711));druecke(x,.62*(Y.loewe.laut??1),3.2);for(let i=0;i<n;i++){mix[i]+=x[i];raum[i]+=.3*x[i];}}
 }
 return{spiele};
})();
