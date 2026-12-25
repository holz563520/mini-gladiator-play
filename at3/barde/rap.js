// WAS DIE DATEI TUT: Sprechgesang der Skeleton Crew (AT3 Schritt BD17, BARDE_FAHRPLAN.md). Teil des Hintergrundkerns: gesang-worker.js lädt diese Datei erst, wenn ein Lied mit der Melodie „rap-…“ kommt; alle anderen Lieder gehen ihren alten Weg. Nie im Hauptkern laden.
// Gerappt, nicht gesungen: Die Tonhöhe ist Astras eigene Sprechmelodie für genau diese Zeile, etwas übertrieben und auf den Grundton gelegt; auf jedem Schlag ein kleiner Nachdruck. Jede Silbe beginnt auf ihrem Platz im Raster.
// Verständlich (Probe mit Spracherkennung, tools/bd-rap.cjs): am besten 0,16 bis 0,22 s je Silbe, unter 0,14 s und über 0,26 s deutlich schlechter. Darum hält keine Silbe am Wortende länger als HALT, danach ist Luft.
// Beat: Kessel = Bassdrum, Kette = dumpfes Klatschen, Löffel = Hi-Hat, Löffel auf dem Kesselboden = Schallplattenkratzen, Laute = tiefer Bass. Drehleier, Leier, Harfe und Flöte spielen kurze Schleifen: zwei Takte einmal gerechnet, danach nur kopiert.
// Gast am Pfahl (BD25): Zeilen mit wer 'M' rappt Doktor Hirnhammer (Stimme und Höhe in DOKTOR), sein Hammer klopft auf q.hammer = [Schlag, …] (kopf.spiel.M). Ein teil darf als drittes Feld die Spuren nennen, die spielen (bumm klapp hut bass T D leier floete); ohne = alle.
// Passant (Rap-Battle auf dem Marktplatz): Zeilen mit wer 'P', Stimme aus lied.stueck.passant = {role, hoch}. q.box = [[wer, von, bis], …] (Schläge): dieser Mund macht Beatbox, solange er nicht rappt (kopf.spiel.P und kopf.spiel.X_G für die Mundbewegung).
// Straßenrap mit Megabass (BD27): Klang „prophet“ hat seinen eigenen Beat in stil/prophet.js, die Stimmen kommen von hier. Der Prophet ist die Gaststimme P.
// Crew-Rap „School of the Rusty Spoon“: Klang „crew“ hat Beat und Stimmstile (sprich) in stil/crew.js. Der Lanista am Schluss ist die Gaststimme P.
// Zwei Stimmen für Tullius (Skandal-Rap „Terrible Tully“): q.zeilen[i].art 'y' = sein böses zweites Ich (höher, näselnd, bissig), 'h' = der höfliche (weich). Beide werden aus seiner eigenen Stimme abgeleitet (ICH), auch wenn eine andere gewählt ist. Klang „tully“ steht in stil/tully.js.
// Ablauf und Silbenplätze kommen als lied.stueck aus kampfrap.js. Klänge: battle, albern (dasselbe Battle, übertrieben), star, sieg, niederlage, alltag. „rap-battle-albern“ tauscht nur Klang und Tempo, der Text bleibt.
// Benutzt aus dem Kern: SR, VOR, BLENDE, WER, werVon, singbar, zerlege, deckel, luft, weg, kette, kesselschlag, schwinge, pegle, holeStil; Klänge aus wild.js. Gleicher Seed, gleicher Ton. Höchstens 60 s (q.lang erlaubt mehr, nur „freestyle“), 32.000 Hz, 16 Bit.
'use strict';
self.AstraRap=(()=>{
 const TAU=2*Math.PI,{filter,tief,hoch,zufall,hz,saege,schlagzeug,bummH,bummW,hat,loeffel,topf,eisen,dum,tak,schnarch}=AstraWild.klang;
 const HALT=.25,VORAUS=1600;       // Silbe am Wortende höchstens so lang (s); die Stimme beginnt 50 ms vor dem Schlag, damit der Vokal darauf fällt
 // Muster je Takt in Sechzehnteln: x = Schlag, o = leiser, r = zwei schnelle hintereinander. Schleife: 32 Sechzehntel über zwei Takte, Ziffern = Akkordtöne (1 3 5 8 9 c), Strich = weiterhalten.
 const K={
  battle:{bpm:92,swing:.055,akkorde:['Am','F'],bumm:['x......o..x.....','x..o......x..x..'],klapp:'....x.......x...',hut:'x.x.x.x.x.x.x.x.',fein:'...o.......o..o.',rand:'..............x.',
   bass:'1.....1...5-....1..1......5-8-..',schleife:{T:'1-..5.8-..5.3-..1-..5.8-9-8.5-..',D:'........c---............9---....'},spread:1.35,dunkel:3000},
  albern:{bpm:100,swing:.075,akkorde:['A','D'],bumm:['x...x.....x...o.','x...x..o..x.x...'],klapp:'....x.......x..o',hut:'..x...x...x...xr',fein:'.o...o...o...o..',rand:'......x..x......',
   bass:'1..8..1...8.5...1..8..1.5.6.5.3.',schleife:{T:'1..5..8..5..3.5.1..5..8.9.8.5.3.',D:'....8.......9.......8...c.9.8...'},spread:2.3,dunkel:4200,albern:true},
  star:{bpm:140,swing:0,akkorde:['Am','F'],bumm:['x.....x.......x.','x.........x.....'],klapp:'........x.......',hut:'x.x.x.x.x.x.r.x.',hut2:'x.x.r.x.x.x.x.rr',fein:'................',rand:'...........o....',
   bass:'1-----1-......1-1-------..5-8-..',schleife:{T:'1---------------1---------------',D:'8...9...c...9...8...5...3...5...'},spread:1.5,dunkel:3400,tief:true},
  sieg:{bpm:96,swing:.045,akkorde:['A','D'],bumm:['x.....x...x.....','x..x......x...o.'],klapp:'....x.......x...',hut:'x.x.x.x.x.x.x.x.',fein:'.......o.....o..',rand:'..........x.....',
   bass:'1..1..5...1...8.1..1..5.8.5.3...',schleife:{T:'8---5-8-9---8-5-8---9-c-9---8---',D:'1.5.8.5.3.5.8.5.1.5.8.5.3.5.9.8.'},spread:1.45,dunkel:4000},
  niederlage:{bpm:88,swing:.065,akkorde:['Am','Dm'],bumm:['x.........x.....','x......o..x.....'],klapp:'....x.......x...',hut:'x...x...x...x...',fein:'..o...o...o...o.',rand:'................',
   bass:'1-----..1---....1-----..5---3---',schleife:{T:'1...5...8...5...3...5...9...8...',D:'5-------3---1---5-------8---5---'},spread:1.25,dunkel:2300,tief:true},
  alltag:{bpm:98,swing:.07,akkorde:['A','F#m'],bumm:['x.....o.x.......','x.....o.x..x....'],klapp:'....x.......x...',hut:'..x...x...x...x.',fein:'...o...o.......o',rand:'x......x..x.....',
   bass:'1...8...5...8.5.1...8...5.3.1...',schleife:{T:'1.35..8...5.3...1.35..8...9.8...',D:'....8-..5-......3-..5-..8-......'},spread:1.5,dunkel:3800},
  freestyle:{bpm:100,swing:.06,akkorde:['Am','F'],bumm:['x..x......xo....','x..x..o...x..x..'],klapp:'....x..o.o..x...',hut:'x.x.x.x.x.x.x.x.',hut2:'x.x.x.x.x.r.x.rr',fein:'...o...o.o.....o',rand:'..x...x...x..x..',
   bass:'1..1..8.1...3.5.1..1..8...5.8.5.',schleife:{T:'8-..8.9---8.5-..8-..8.9-c---9.8.',D:'1.5.8.5.9.8.5.3.1.5.8.5.c.9.8.5.'},spread:1.55,dunkel:3900,kratzt:true,
   extra:[['T','leier','..1...5...1..5....1...5...1.8.5.','leier',.24],['D','floete','8---9-8-5---....8-9-c---9-8-5---','floete',.17]]},
  gasse:{bpm:94,swing:.06,akkorde:['Am','F'],bumm:['x..x......x.....','x..x...o..x..x..'],klapp:'....x.......x...',hut:'x.x.x.x.x.x.x.x.',hut2:'x.x.x.x.x.x.r.xr',fein:'...o...o.o.....o',rand:'..x..x....x..x..',
   bass:'1..1...8..5.3...1..1...8..9.8.5.',schleife:{T:'8-..5.8-..3.5-..8-..5.8-9-c-9.8.',D:'....8.......9.......8.......5...'},spread:1.5,dunkel:3300,kratzt:true,
   extra:[['T','leier','1.5.8.5.1.5.8.5.1.5.8.5.1.5.9.8.','leier',.2],['D','floete','8---....9-8-5---c---....9-c-8---','floete',.13]]},
  prophet:{bpm:140,swing:0,akkorde:['Em','F'],spread:1.6,tief:true,stil:'prophet'},      // BD27: gefühlt 70, der ganze Beat steht in stil/prophet.js
  crew:{bpm:90,swing:.03,akkorde:['Dm','D#'],spread:1.35,stil:'crew'},      // Crew-Rap: Beat und Stimmstile stehen in stil/crew.js
  tully:{bpm:105,swing:.03,akkorde:['Dm','A'],spread:1.55,stil:'tully'}};      // Terrible Tully: Beat und Spieluhr stehen in stil/tully.js
 const ICH={y:{hoch:7.5,laut:1.04,spread:1.2,rolle:'tully',klang:{size:.89,nasal:.62,presence:.9,breath:.03,rough:.1,creak:.02,oq:.42,tilt:.74,slur:0,fx:[1,1.05,1.03]}},h:{hoch:.5,laut:.95,spread:.75,rolle:'hoeflich',klang:{breath:.14,rough:0,creak:.02,oq:.6,nasal:.03,presence:.4,slur:0}}};      // hoch in Halbtönen über der eigenen Sprechlage
 const DOKTOR={role:'moderator',hoch:3.5,laut:1.02},ALLE4=[...WER,'M','P'],GAST=z=>Array.isArray(z.wer)&&(z.wer.includes('M')||z.wer.includes('P')),werAlle=z=>GAST(z)?ALLE4.filter(w=>z.wer.includes(w)):werVon(z);
 const GRUND=n=>({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[n[0]]+(n[1]==='#'?1:n[1]==='b'?-1:0)),MOLL=n=>/m$/.test(n);
 const stufe=(c,z)=>({1:0,3:MOLL(c)?3:4,5:7,6:9,8:12,9:MOLL(c)?15:16,c:19})[z];

 // ---------- Stimme ----------
 // Eine Zeile einer Stimme. q = {b (Schlag je Silbe), ende}. Zählt Astra bei fremden Namen anders, werden überzählige Silben zwischen die Nachbarn gelegt oder die letzten zusammengezogen.
 function plaetze(b,ende,n){b=b.slice();while(b.length>n)b.splice(b.length>1?b.length-2:0,1);
  while(b.length<n){let j=0,w=-1;for(let i=0;i<b.length;i++){const l=(i+1<b.length?b[i+1]:ende)-b[i];if(l>w){w=l;j=i;}}b.splice(j+1,0,b[j]+w/2);}return b;}
 // Wiegende Sechzehntel: jedes zweite kommt etwas später
 const wiege=(x,sw)=>{const i=Math.round(x*4);return Math.abs(x*4-i)<1e-6&&i%2?x+sw:x;};
 // Sehr tiefe Stimmen (Gluttonius) verschluckt ein schnelles Raster: Für die Dauer der Zeile bekommen sie eine klarere Fassung ihrer selbst (weniger Brummen und Lallen, etwas kleinerer Rachen). Danach ist die Besetzung wieder wie vorher.
 const KLAR={size:1.05,rough:.04,growl:0,slur:0,breath:.05,fx:[1,1,1],creak:.1,presence:.8,oq:.45};
 function sprich(z,q,S,v){
  if(!v.dumpf&&!v.ich)return spreche(z,q,S,v);
  const E=StimmeEN;
  if(v.ich){const r=v.ich.rolle;E.PRESETS[r]={...E.PRESETS[v.role],role:r,pitch:v.ziel,...v.ich.klang};E.ORDER.push(r);try{return spreche(z,q,S,{...v,role:r});}finally{delete E.PRESETS[r];E.ORDER.splice(E.ORDER.indexOf(r),1);}}E.PRESETS.rapper={...E.PRESETS[v.role],role:'rapper',pitch:Math.max(100,E.PRESETS[v.role].pitch),...KLAR};E.ORDER.push('rapper');
  try{return spreche(z,q,S,{...v,role:'rapper'});}finally{delete E.PRESETS.rapper;E.ORDER.splice(E.ORDER.indexOf('rapper'),1);}
 }
 function spreche(z,q,S,v){
  const text=singbar(z.text),singer={role:v.role,accent:v.accent,power:'normal'},p=zerlege(text,z,singer),g=p.groups,B=60/S.bpm;
  const roh=plaetze(q.b,q.ende,g.length),b=roh.map(x=>wiege(q.ab+x,S.k.swing)-q.ab),events=[],starts=[];let t=0;
  const tick=x=>Math.round(480*x),dazu=(kind,bis)=>{const n=tick(bis)-t;if(n>0){events.push({kind,midi:50,ticks:n});t+=n;}};
  if(b[0]>0)dazu('rest',b[0]);
  b.forEach((x,i)=>{const naechste=i+1<b.length?b[i+1]:q.ende,wortende=i+1===b.length||g[i+1].word!==g[i].word,halt=(i+1===b.length?1.25:1)*HALT;starts.push(t);
   if(wortende&&(naechste-x)*B>halt+.085){dazu('note',x+halt/B);dazu('rest',naechste);}else dazu('note',naechste);});
  const s={bpm:S.bpm,transpose:0,singer},X=AstraAusdruck,form=X.shape,ziel=v.ziel,sp=S.k.spread*(v.spread||1);
  X.shape=(T,rows,segs,f,voice)=>{
   const rede=T.f0.slice(0,T.n);form(T,rows,segs,f,voice);
   const h=Array.from(rede).filter((_,i)=>i%10===0&&T.AV[i]>.2).sort((x,y)=>x-y),mitte=h.length?h[h.length>>1]:ziel,noten=rows.filter(r=>r.kind==='note');let j=0;
   for(let i=0;i<T.n;i++){const u=i*.001;while(j+1<noten.length&&u>=noten[j+1].t0)j++;const r=noten[j],auf=r&&Math.abs((q.ab+roh[j])%1)<1e-6,w=u-(r?r.v0:0);
    let d=sp*12*Math.log2(Math.max(40,rede[i])/mitte);if(auf&&w>-.03)d+=1.7*Math.min(1,(w+.03)/.05)*Math.exp(-Math.max(0,w)/.16);
    if(S.k.albern&&j===noten.length-1&&w>0)d+=(z.text.endsWith('?')?6:-3)*Math.min(1,w/.25)+.8*Math.sin(TAU*7*w);
    T.f0[i]=T.clockF0[i]=ziel*2**(Math.max(-9,Math.min(10,d))/12);if(auf&&w>-.02&&w<.2)T.AV[i]*=1.12;}};
  let a;try{a=AstraGesang.phrase(s,{text,split:p.split,chords:'',events},p,0,{...X.defaults,late:false,slide:false,vibrato:false,link:false,soft:false,air:false},false);}finally{X.shape=form;}
  // Klarheit: Dröhnen weg, Mitten etwas nach vorn, sanft zusammengedrückt, damit leise Silben nicht untergehen
  const x=a.data,h1=hoch(v.dumpf?130:110),h2=hoch(1700),t2=tief(5200),env=tief(28);let e=0,c=0;
  for(let i=0;i<x.length;i++){let y=h1(x[i]);y+=(v.dumpf?1.5:.45)*t2(h2(y));const n=env(Math.abs(y));y/=(.035+n)**.4;x[i]=y;}
  for(const y of x)if(Math.abs(y)>.02){e+=y*y;c++;}const gl=c?.15/Math.sqrt(e/c):1;const h3=hoch(70);for(let i=0;i<x.length;i++)x[i]=h3(Math.tanh(1.35*gl*x[i])/1.2);
  return{data:x,mouth:a.mouth,silben:a.rows.filter(r=>r.kind==='note').map(r=>[r.t0,r.t1,r.txt,'']),starts};
 }

 // ---------- Schlagzeug, das es noch nicht gab ----------
 // Kette als dumpfes Klatschen: drei schnelle Stöße Geräusch in den Mitten, darunter Eisen
 const klapp=schlagzeug('rk',.4,(x,s)=>{const r=zufall(s),a=hoch(520),b=tief(2300),c=tief(2600);for(let i=0;i<x.length;i++){const t=i/SR;let e=0;for(const o of [0,.011,.023])if(t>=o)e+=Math.exp(-(t-o)/(o===.023?.055:.006));x[i]=1.5*c(b(a(r()*2-1)))*e;}eisen(x,0,.9,s);for(let i=0;i<x.length;i++)x[i]*=Math.min(1,i/16,(x.length-i)/500);});
 // Löffel als Hi-Hat: kurz und trocken, nicht spitz
 const tick=schlagzeug('rh',.12,(x,s)=>{const r=zufall(s),a=hoch(3200),b=tief(6800);for(const [f,g] of [[2150,.07],[3080,.05],[4210,.03]])schwinge(x,0,f*(1+.04*(r()-.5)),.012,g);for(let i=0;i<x.length;i++)x[i]+=.62*b(a(r()*2-1))*Math.exp(-i/SR/.018);for(let i=0;i<x.length;i++)x[i]*=Math.min(1,i/10,(x.length-i)/200);});
 // Hammer auf Schädel: hohl und dumpf, ein Holzklang mit kurzem Nachhall im Oberstübchen
 const tok=schlagzeug('rt',.3,(x,s)=>{const r=zufall(s),a=hoch(250),b=tief(2400);for(const [f,tau,g] of [[196,.05,.55],[431,.045,.6],[688,.03,.38],[1130,.014,.16]])schwinge(x,0,f*(1+.015*(r()-.5)),tau,g);for(let i=0;i<500;i++)x[i]+=.5*b(a(r()*2-1))*(1-i/500)**3;for(let i=0;i<x.length;i++)x[i]*=Math.min(1,i/24,(x.length-i)/600);});
 // Beatbox, alles aus dem Mund: „b“ = Lippen platzen auf, darunter ein Brummen, das fällt; „ts“ = Zischen; „ka“ = Gaumen, kurz und breit; „r“ = Lippenflattern vor dem Refrain
 const mund={b:schlagzeug('mb',.3,(x,s)=>{const r=zufall(s),a=tief(1300);let p=0;for(let i=0;i<x.length;i++){const t=i/SR,f=58+150*Math.exp(-t/.028);p+=f/SR;x[i]=1.15*Math.tanh(2*Math.sin(TAU*p))*Math.exp(-t/.095)*Math.min(1,i/40)+1.9*a(r()*2-1)*Math.exp(-t/.011);}for(let i=0;i<x.length;i++)x[i]*=Math.min(1,(x.length-i)/700);}),
  t:schlagzeug('mt',.1,(x,s)=>{const r=zufall(s),a=hoch(3000),b=tief(7600);for(let i=0;i<x.length;i++)x[i]=.95*b(a(r()*2-1))*Math.exp(-i/SR/.022)*Math.min(1,i/16,(x.length-i)/200);}),
  k:schlagzeug('mk',.24,(x,s)=>{const r=zufall(s),a=hoch(900),b=tief(3400),c=hoch(260),d=tief(900);for(let i=0;i<x.length;i++){const t=i/SR,n=r()*2-1;x[i]=(1.7*b(a(n))*(Math.exp(-t/.013)+.42*Math.exp(-t/.07))+1.3*d(c(n))*Math.exp(-t/.035))*Math.min(1,i/14,(x.length-i)/500);}}),
  r:schlagzeug('mr',.5,(x,s)=>{const r=zufall(s),a=hoch(160),b=tief(1500);for(let i=0;i<x.length;i++){const t=i/SR,f=24+16*t;x[i]=1.5*b(a(r()*2-1))*(.12+Math.max(0,Math.sin(TAU*f*t))**3)*Math.min(1,t/.08,(.5-t)/.1);}})};
 const BOX=['b.t.k.tbt.b.k.t.','b.tbk.t.tbb.k.tt'];
 // Kampfhund des Passanten (q.hund.ton = [[Schlag, Laut, Schläge], …]): bellen, knurren, würgen, Stoff reißt
 function hundLaut(out,at,art,dauer,v,seed){const n=Math.min(out.length-at,SR*(art==='wuff'?.24:art==='wuerg'?.5:art==='ratsch'?.4:dauer)|0),r=zufall(seed),a=tief(art==='ratsch'?5200:2600),b=hoch(art==='ratsch'?700:180),c=tief(620),d=tief(1500);let p=0,z=0;
  for(let i=0;i<n;i++){const t=i/SR,u=i/n,g=r()*2-1;let y,h=Math.min(1,i/90,(n-i)/600);
   if(art==='wuff'){const f=150+190*Math.exp(-t/.045)*Math.min(1,t/.012);p=(p+f/SR)%1;y=(1.5*c(saege(p,f/SR))+1.2*d(saege(p,f/SR))+.7*b(a(g)))*Math.exp(-((t/.13)**2));}
   else if(art==='knurr'){const f=62+9*Math.sin(TAU*2.3*t)+5*Math.sin(TAU*7*t);p=(p+f/SR)%1;z=(z+(27+4*Math.sin(TAU*1.7*t))/SR)%1;y=(1.5*c(saege(p,f/SR))+.8*d(saege(p,f/SR))+.55*b(a(g)))*(.3+.7*Math.exp(-z*3.2));h=Math.min(1,t/.12,(n-i)/2500);}
   else if(art==='wuerg'){const f=95+70*Math.sin(Math.PI*u);p=(p+f/SR)%1;y=(1.2*d(saege(p,f/SR))+.9*b(a(g)))*Math.abs(Math.sin(TAU*5.5*t))*Math.sin(Math.PI*u);}
   else y=1.6*b(a(g))*(.35+.65*(Math.sin(TAU*(38+60*u)*t)>0?1:.2))*Math.sin(Math.PI*Math.min(1,u*1.05))**.6;
   out[at+i]+=v*Math.tanh(1.3*y)*h;}}
 // Löffel über den Kesselboden: eine kurze Blechtafel wird vor und zurück gezogen
 let BODEN=null;
 function kratz(out,at,dauer,v,zuege,seed){
  if(!BODEN){const n=SR*.5|0,r=zufall(77),a=hoch(420),b=tief(2600);BODEN=new Float32Array(n);for(const [f,g] of [[311,.5],[523,.42],[871,.3],[1319,.18]])for(let i=0;i<n;i++)BODEN[i]+=g*Math.sin(TAU*f*i/SR);for(let i=0;i<n;i++)BODEN[i]=BODEN[i]*.35+1.1*b(a(r()*2-1))*(.6+.4*Math.sin(TAU*37*i/SR));}
  const n=Math.min(out.length-at,dauer*SR|0),r=zufall(seed),lp=tief(3100),L=BODEN.length-2,weite=.16+.05*r();let vor=0;
  for(let i=0;i<n;i++){const u=i/n*zuege,k=u%1,hin=(u|0)%2===0,p=(hin?.5-.5*Math.cos(Math.PI*k):.5+.5*Math.cos(Math.PI*k))*weite*SR+900,j=p|0,tempo=Math.abs(p-vor);vor=p;const y=BODEN[j%L]+(p-j)*(BODEN[j%L+1]-BODEN[j%L]);out[at+i]+=v*lp(y)*Math.min(1,tempo*.9)*Math.min(1,i/80,(n-i)/200);}
 }

 // ---------- Beat ----------
 function beat(S,B,seed){
  const {n,at,mix,spiel,kettenT,Z}=B,{k,q}=S,s0=seed>>>0,ende=S.takte*4,tr=new Float32Array(n),ton=new Float32Array(n),mel={T:new Float32Array(n),D:new Float32Array(n)};let nr=0;const sd=()=>(s0+Math.imul(++nr,7919))>>>0;
  const teil=b=>{let t=S.teile[0];for(const x of S.teile)if(x[1]*4<=b)t=x;return t;},sw=i=>i/4+(i%2?k.swing:0),bis=S.teile.map((t,i)=>(S.teile[i+1]?.[1]??S.takte)*4);
  const redet=(a,e,w)=>Z.some(z=>(!w||z.wer.includes(w))&&z.ab<e&&z.ab+z.ende>a);
  // stopp = nur die Stimme, schnarch = Dormius verpasst seinen Einsatz, schluss = letzter Schlag am Anfang des letzten Takts
  const leise=t=>t==='stopp'||t==='schluss',darf=(b,x)=>{const l=teil(b)[2];return!l||l.split(' ').includes(x);};
  const kicks=[],trommle=(b,v)=>{(k.tief?bummW:bummH)(tr,at(b),v*.95,sd());if(q.spieler.G==='rahmentrommel')dum(tr,at(b),v*.5,sd());kicks.push(at(b));spiel.G.push([at(b)/SR,Math.min(1,v)]);};
  for(let i=0;i<ende*4;i++){
   const b=i/4,[t,t0]=teil(b),im=i%16,takt=i>>4,rel=b-t0*4;if(leise(t))continue;
   const ti=S.teile.findIndex(x=>x[1]===t0&&x[0]===t),letzter=bis[ti]-b<=1,laut=t==='refrain'?1.08:.94;
   if(t==='intro'&&rel<4){if(im%8===0)loeffel(tr,at(b),.5,sd());continue;}
   if(t==='schnarch'){if(im===0)trommle(b,.8);if(k.hut[im]==='x'&&im%4===0)tick(tr,at(b),.35,sd());continue;}
   const z=k.bumm[takt%2][im];if(z!=='.'&&darf(b,'bumm')&&!(letzter&&im>12))trommle(sw(i),(z==='o'?.55:1)*laut);
   const c=k.klapp[im];if(c!=='.'&&darf(b,'klapp')){klapp(tr,at(sw(i)),(c==='o'?.35:.8)*laut,sd());kettenT.push([at(sw(i)),c==='o'?.4:.9]);}
   const h=(takt%4===3&&k.hut2||k.hut)[im];if(h!=='.'&&darf(b,'hut'))for(let j=0;j<(h==='r'?2:1);j++)tick(tr,at(sw(i)+j/8),(im%4===0?.5:.4)*(j?.7:1)*laut,sd());
   if(k.fein[im]==='o'&&darf(b,'hut'))tick(tr,at(sw(i)),.2*laut,sd());
   if(k.rand[im]!=='.'&&(t==='refrain'||t==='break')){loeffel(tr,at(sw(i)),.42,sd());spiel.G.push([at(sw(i))/SR,.4]);}
   if(letzter&&im>=13&&t!=='intro'){topf(tr,at(b),.35+.1*(im-13),sd());spiel.G.push([at(b)/SR,.6]);}      // Überleitung auf dem Kessel
  }
  // Kratzen: am Anfang, vor jedem Refrain, wo gerade keiner redet, und als Antwort im Albernen
  S.teile.forEach(([t,t0],i)=>{const a=t0*4;if(t==='intro'){for(const [o,d,z] of [[1,.4,2],[2.5,.5,3],[3.5,.35,2]])kratz(tr,at(a+o),d*60/S.bpm*1.4,.5,z,sd());}
   else if(t==='refrain'){const p=[a-.5,.45];if(!redet(p[0],a))kratz(tr,at(p[0]),p[1]*60/S.bpm,.42,2,sd());}
   else if(t==='break'){eisen(tr,at(a),1.2,sd());kettenT.push([at(a),1]);}
   else if(t==='stopp'){eisen(tr,at(a),1.1,sd());topf(tr,at(a),.5,sd());spiel.G.push([at(a)/SR,.9]);kettenT.push([at(a),1]);}
   else if(t==='schnarch')schnarch(tr,at(a+.2),at(bis[i]-.3)-at(a+.2),2.4);
   else if(t==='schluss'){trommle(a,1);klapp(tr,at(a),.8,sd());kettenT.push([at(a),1]);topf(tr,at(bis[i]-1),.7,sd());spiel.G.push([at(bis[i]-1)/SR,.7]);}});
  if(k.kratzt)S.teile.forEach(([t,t0],i)=>{if(t==='break')for(let b=t0*4;b<bis[i];b+=2)for(const [o,d,z] of b%8<4?[[.5,.45,2],[1.25,.7,4]]:[[0,.45,2],[.75,.4,2],[1.25,.7,5]])kratz(tr,at(b+o),d*60/S.bpm,.4,z,sd());});
  for(const b of q.hammer||[]){tok(tr,at(b),.85,sd());spiel.M.push([at(b)/SR,1]);}
  for(const [w,von,bis,laut=1] of q.box||[]){const sp=w==='P'?spiel.P:spiel['X_'+w]=spiel['X_'+w]||[];for(let i=von*4;i<bis*4;i++){const b=i/4,z=BOX[(i>>4)%2][i%16],rest=bis*4-i;if(redet(b-.1,b+.3,w))continue;
   if(rest===4&&bis-von>=8){mund.r(tr,at(b),.8*laut,sd());sp.push([at(b)/SR,1],[at(b+.3)/SR,.9],[at(b+.6)/SR,.8]);break}if(z==='.')continue;mund[z](tr,at(sw(i)),{b:.95,t:.62,k:.8}[z]*laut,sd());sp.push([at(sw(i))/SR,z==='t'?.35:z==='k'?.9:.7]);}}
  for(const [b,art,l] of q.hund?q.hund.ton:[])hundLaut(tr,at(b),art,(l||1)*60/S.bpm,{wuff:1.05,knurr:redet(b,b+(l||1))?.5:.85,wuerg:.8,ratsch:.75}[art],sd());
  if(S.schlaeft)schnarch(tr,at(ende-2.4),n-at(ende-2.4),1);
  if(k.albern)for(const z of Z.slice(1)){const a=z.ab+z.b.at(-1)+.55;if(z.wer.length===1&&!redet(a,a+.4)&&!leise(teil(a)[0])){      // Boing: ein Löffel federt am Kesselrand
    const p=at(a),m=Math.min(n-p,SR*.26|0);let f=0;for(let i=0;i<m;i++){const t=i/SR;f+=(210+120*Math.sin(TAU*(17-28*t)*t)+300*t)/SR;tr[p+i]+=.42*Math.sin(TAU*f)*Math.exp(-t/.09)*Math.min(1,i/60,(m-i)/200);}spiel.G.push([p/SR,.5]);}}
  // Bass: tiefste Lautensaite, rund, zieht in den nächsten Ton hinein
  const akk=b=>k.akkorde[Math.floor(b/4)%2],wurzel=c=>(GRUND(c)+q.ton+12)%12;
  {let p=0,vor=0;const lp=tief(k.tief?420:900);for(let i=0;i<ende*4;i++){const z=k.bass[i%32],b=i/4,t=teil(b)[0];if(z==='.'||z==='-'||leise(t)||t==='schnarch'||t==='intro'&&b<4||!darf(b,'bass'))continue;let l=1;while(k.bass[i%32+l]==='-')l++;
    const c=akk(b),m=28+(wurzel(c)+8)%12+stufe(c,z)-(stufe(c,z)>=12&&k.tief?12:0),f=hz(m),a=at(sw(i)),e=Math.min(n-a,at(sw(i)+Math.max(l,k.tief?3:1.7)/4)-a),v=t==='refrain'?1:.86;
    for(let j=0;j<e;j++){const s=j/SR,u=f*(1+(vor?vor/f-1:0)*Math.exp(-s/.018))*(1+(k.tief?.9:.35)*Math.exp(-s/.022));p=(p+u/SR)%1;const y=Math.sin(TAU*p);ton[a+j]+=v*Math.min(1,j/50,(e-j)/300)*Math.exp(-s/(k.tief?.75:.4))*(.62*Math.tanh(1.7*y)+.3*lp(saege(p,u/SR)));}
    vor=f;spiel.T.push([a/SR,v]);}}
  // Schleifen: zwei Takte je Instrument einmal rechnen, dann hinkopieren
  const klang=self.AT3STIL.spielleute.klang,start=at(0),len=at(8)-start,weit=len+SR*.5|0,nahe=(m,lo)=>{while(m<lo)m+=12;while(m>=lo+12)m-=12;return m;};
  for(const [w,EI,EP,spur,pegelX] of [['T'],['D'],...k.extra||[]]){
   if(w==='D'&&S.schlaeft||!k.schleife[w])continue;const ins=EI||q.spieler[w]||(w==='T'?'laute':'harfe'),P=EP||k.schleife[w],x=new Float32Array(weit),E=[],hiebe=[];
   for(let i=0;i<32;i++){const z=P[(i+(q.riff&&i%16>=8?16:0))%32];if(z==='.'||z==='-')continue;let l=1;while(P[(i+(q.riff&&i%16>=8?16:0))%32+l]==='-')l++;const c=akk(i/4),m=45+(wurzel(c)+3)%12+stufe(c,z),a=at(sw(i))-start,e=Math.min(weit-300,at(sw(i)+Math.max(l,1.5)/4)-start);hiebe.push([sw(i),i%8?.6:.9]);
    if(ins==='floete')klang.halte(x,klang.ROHR,a,e-200,hz(nahe(m,62)),.36,SR*.03,SR*.05,SR,14);
    else if(ins==='drehleier'){klang.halte(x,klang.SAITE,a,e-150,hz(nahe(m,57)),.3,500,800,SR,6,j=>.6+.5*Math.exp(-(j-a)/(SR*.07)));klang.halte(x,klang.SAITE,a,e-150,hz(nahe(m,57)-12),.12,500,800,SR,0);}
    else E.push({track:ins==='laute'?0:1,at:a,end:Math.min(weit,e+SR*.15|0),midi:ins==='leier'?nahe(m,45):ins==='harfe'?m+12:m,velocity:i%8?.7:1,seed:s0+i*131});}
   for(const h of [0,1])if(E.some(e=>e.track===h)){const y=AstraBand.render({length:weit,events:E},h);for(let i=0;i<weit;i++)x[i]+=2.6*y[i];}
   klang.tiefpass(x,k.dunkel,SR);pegle(x,pegelX||(w==='T'?.3:.2)*(ins==='drehleier'||ins==='floete'?.62:1));for(let i=0;i<weit;i++)x[i]*=Math.min(1,(weit-i)/1500);
   for(let r=0;r*8<ende;r++)for(let h=0;h<8;h++){            // Schlag für Schlag einblenden, damit Pausen sauber sind; der Ausklang hängt am letzten Schlag
    const b=r*8+h,t=teil(b)[0];if(b>=ende||leise(t)||t==='schnarch'&&w==='D'||!darf(b,spur||w)||spur==='floete'&&t==='strophe')continue;if(w==='D'&&!spur&&(t==='strophe'&&!k.tief&&!(b%8>=4)||redet(b,b+1,'D')&&ins==='floete'))continue;
    const g=t==='refrain'?1.1:t==='intro'?1:t==='schnarch'?.5:.8,a=at(b),von=at(h)-start,z=at(h+1)-start,off=a-von,blende=160;
    for(let i=Math.max(0,von-blende);i<z&&off+i<n;i++)if(off+i>=0)mel[w][off+i]+=g*x[i]*Math.min(1,(i-von+blende)/blende,(z-i)/blende);
    for(const [hb,v] of hiebe)if(hb>=h&&hb<h+1&&r*8+hb<ende)spiel[w].push([at(r*8+hb)/SR,v]);}
   if(!spur&&(!S.schlaeft||w==='T')){const l=S.teile.at(-1);if(l[0]==='schluss'&&ins!=='floete'){const y=new Float32Array(Math.min(n-at(l[1]*4),SR*2|0)),c=k.akkorde[0];AstraWild.klang.saite(y,0,y.length,45+(wurzel(c)+3)%12-(w==='T'?0:-12),.3,.9,.12,sd());for(let i=0;i<y.length;i++)mel[w][at(l[1]*4)+i]+=y[i]*Math.min(1,(y.length-i)/900);spiel[w].push([at(l[1]*4)/SR,.8]);}}
  }
  // Mischen: Bassdrum drückt den Bass kurz weg, unter den Worten treten die Schleifen zurück
  const rein=hoch(24);let j=0;for(let i=0;i<n;i++){while(j+1<kicks.length&&kicks[j+1]<=i)j++;const s=(i-kicks[j])/SR,g=s>=0&&s<.5?1-.5*Math.exp(-((s/.09)**2)):1;mix[i]+=rein((k.tief?.4:.34)*ton[i]*g+(mel.T[i]+mel.D[i])*B.platz(i)*1.05+.46*tr[i]);}
 }

 // ---------- Zusammensetzen ----------
 function bauplan(lied,name){const q=lied.stueck;if(!q||!Array.isArray(q.zeilen)||q.zeilen.length!==lied.zeilen.length)throw Error('Rap without a plan');
  const klang=name.slice(4)==='battle-albern'?'albern':q.klang,k=Object.hasOwn(K,klang)&&K[klang];if(!k)throw Error('Unknown beat: '+klang);return{k,q,bpm:k.bpm,takte:q.takte,teile:q.teile,schlaeft:!!q.schlaeft};}
 async function singe(d,M,t0){
  const {id,lied,seed}=d,nurT=!!d.nurT,name=String(d.melodie||lied.melodie),S=bauplan(lied,name),st=M.stimmen[d.stimme]||M.stimmen[M.stimme],at=b=>VOR+Math.round(b*60/S.bpm*SR),n=at(S.takte*4)+3200;
  if(n>SR*(S.q.lang||60))throw Error('Song longer than '+(S.q.lang||60)+' s');
  const mix=new Float32Array(n),spiel={T:[],G:[],D:[]},doktor=!nurT&&lied.zeilen.some(GAST),PASSANT={laut:1.04,hoch:1.5,role:'orontes',...S.q.passant},kettenT=[],stimmen={},grund=S.k.akkorde[0],wurzel=(GRUND(grund)+S.q.ton+12)%12;if(S.q.hammer)spiel.M=[];if(S.q.box)spiel.P=[];
  for(const w of doktor?ALLE4:WER){const r=w==='M'?DOKTOR:w==='P'?PASSANT:w==='T'?st:M.trio[w].stimmen[d[w]]||M.trio[w].stimmen[M.trio[w].wahl],h=StimmeEN.PRESETS[r.role].pitch,m=69+12*Math.log2(h/440)+(S.k.albern?{T:4,G:1,D:2}[w]:{T:1.5,G:3,D:0,M:DOKTOR.hoch,P:PASSANT.hoch}[w]);
   let best=m,c=9;for(let x=Math.floor(m)-4;x<m+5;x++){const p=((x-wurzel)%12+12)%12;if((p===0||p===7||p===3&&MOLL(grund))&&Math.abs(x-m)<c){c=Math.abs(x-m);best=x;}}stimmen[w]={role:r.role,accent:st.accent,ziel:hz(best),dumpf:h<100};}
  if(S.k.stil==='tully')for(const a in ICH){const m=69+12*Math.log2(StimmeEN.PRESETS[st.role].pitch/440)+ICH[a].hoch;let best=m,c=9;for(let x=Math.floor(m)-4;x<m+5;x++){const p=((x-wurzel)%12+12)%12;if((p===0||p===7||p===3)&&Math.abs(x-m)<c){c=Math.abs(x-m);best=x;}}stimmen[a]={role:st.role,accent:st.accent,ziel:hz(best),dumpf:false,spread:ICH[a].spread,ich:ICH[a]};}
  const Z=lied.zeilen.map((z,i)=>({...S.q.zeilen[i],wer:nurT?['T']:werAlle(z)}));
  // Unter den Worten treten die Schleifen etwas zurück
  const fenster=Z.map(z=>[at(z.ab),at(z.ab+z.ende)]);let fi=0,pl=1;const platz=i=>{if(!i){fi=0;pl=1;}while(fi<fenster.length-1&&i>=fenster[fi][1])fi++;const ziel=i>=fenster[fi][0]-900&&i<fenster[fi][1]?.6:1;return pl+=(ziel-pl)*.0009;};
  await luft();if(weg.delete(id))return;holeStil('spielleute');
  if(S.k.stil)holeStil(S.k.stil).beat(S,{n,at,mix,spiel,kettenT,platz,Z,SR},(seed>>>0)+17);else beat(S,{n,at,mix,spiel,kettenT,platz,Z},(seed>>>0)+17);
  await luft();if(weg.delete(id))return;
  const ordne=a=>a.sort((x,y)=>x[0]-y[0]).filter((h,i,b)=>!i||h[0]-b[i-1][0]>.05);for(const w in spiel)spiel[w]=ordne(spiel[w]);
  const schlag=ordne([...spiel.T.map(([a,v])=>[a,v,0]),...kettenT.map(([a,v])=>[a/SR,0,v])]),base=Z.map(z=>at(z.ab)-VOR-VORAUS),grenze=[0,...base.slice(1).map(b=>b+VOR-BLENDE),n];
  self.postMessage({id,kopf:{sr:SR,dauer:n/SR,bpm:S.bpm,melodie:name,stimme:st.role,vor:VOR/SR,taktS:240/S.bpm,schlag,start:grenze.slice(0,-1).map(x=>x/SR),zeile0:base.map(b=>(b+VOR)/SR),bandMs:performance.now()-t0,
   mehr:!nurT,nurT,spiel,wer:Z.map(z=>z.wer),teile:S.teile.map(([k,b])=>[k,at(b*4)/SR]),rollen:{T:stimmen.T.role,G:stimmen.G.role,D:stimmen.D.role}}});
  const vorrat=new Map(),EIGEN=S.k.stil&&holeStil(S.k.stil).sprich;      // ein eigener Klangstil darf auch die Stimmen formen (stil/crew.js)
  for(let k=0;k<Z.length;k++){
   await luft();if(weg.delete(id))return;
   const t1=performance.now(),z=Z[k],b=base[k],letzte=k===Z.length-1,von=grenze[k],bis=letzte?n:grenze[k+1]+BLENDE,muender={},lage={};let silben=null;
   const mundN=Math.ceil(((letzte?n:base[k+1]+VOR)-b)/SR/.02)+1,mund=new Uint8Array(mundN);StimmeEN.setAccent(st.accent);
   for(const w of z.wer){
    const wie=w==='T'&&stimmen[z.art]?z.art:w,key=wie+JSON.stringify([lied.zeilen[k].text,z.b,z.ende,z.ab%1]);let a=vorrat.get(key);if(!a){sprache(lied.zeilen[k]);try{a=EIGEN?EIGEN(sprich,lied.zeilen[k],z,S,stimmen[wie],w):sprich(lied.zeilen[k],z,S,stimmen[wie]);}finally{sprache(null);}vorrat.set(key,a);}      // laut an der Zeile: Lautschrift für Wörter, die Astra falsch läse
    const m=z.wer.length,g=1.62*[1,.74,.6,.52][m-1]*({T:1,G:1.08,D:1,M:DOKTOR.laut,P:PASSANT.laut}[w])*(wie!==w?ICH[wie].laut:1);const dazu=(g,ab)=>{const e=Math.min(a.data.length,n-ab);for(let i=0;i<e;i++)mix[ab+i]+=g*a.data[i];};
    dazu(g,b);if(m>1)dazu(g*.3,b+620);                                  // zusammen klingt es nach mehr Leuten
    if(z.fx==='echo'&&!letzte)for(let j=1;j<3;j++){const e=at(.75)-VOR,ab=Math.round((z.b.at(-1))*60/S.bpm*SR)+VOR-300,h=tief(1800);for(let i=Math.max(0,ab);i<a.data.length&&b+j*e+i<n;i++)mix[b+j*e+i]+=g*.3**j*h(a.data[i])*1.5*Math.min(1,(i-ab)/400);}
    const mu=muender[w]=new Uint8Array(mundN);for(const x of a.mouth){const j=Math.round(x.t/.02);if(j>=0&&j<mundN){mu[j]=Math.round(255*Math.max(0,Math.min(1,x.o)));if(mu[j]>mund[j])mund[j]=mu[j];}}
    const y=a.silben.map(r=>[r[0]+b/SR,r[1]+b/SR,r[2],r[3]]);lage[w]=y.map(x=>x[3]);silben=silben||y;
   }
   const aus=new Int16Array(bis-von);
   for(let i=0;i<aus.length;i++){let x=deckel(.88*mix[von+i]);if(k&&i<BLENDE)x*=(i+.5)/BLENDE;if(!letzte&&aus.length-i<=BLENDE)x*=(aus.length-i-.5)/BLENDE;if(letzte)x*=Math.min(1,(aus.length-1-i)/1600);aus[i]=Math.round(x*32767);}
   self.postMessage({id,stueck:{k,pcm:aus,mund,stimmen:muender,mund0:b/SR,silben,lage,ms:performance.now()-t1}},[aus.buffer,mund.buffer,...Object.values(muender).map(x=>x.buffer)]);
  }
  self.postMessage({id,fertig:true,ms:performance.now()-t0});
 }
 return{singe,sprich,plaetze,wiege,KLAENGE:K};
})();
