// WAS DIE DATEI TUT: Klang der Band im Trainingskeller (Phase KM, KELLERMUSIK_FAHRPLAN.md): schwerer Marsch mit Schleifrad, Sackpfeife, Trommeln, tiefem Gesang mit gerolltem R und Männerchor in alten Quinten. self.AstraKeller = {singe, stimme}.
// Eigener Weg im Hintergrundkern, nur für Lieder mit der Melodie „keller-…“: gesang-worker.js lädt dann wild.js (Klänge) und diese Datei. Alle anderen Lieder rührt sie nicht an. Nie im Hauptkern laden.
// Noten, Text und Ablauf: kellerband.json. Je Lied: bpm, takte, ausklang (Sekunden), laut, teile [[Name, ab Takt], …], hebt [ab Takt, Halbtöne] = alles ab dort höher, riff, akkorde (je Teil), thema (Sackpfeife),
//   zeilen: ab (Schlag ab 0), wer (G Gravius, C Chor mit Gravius, T Corporal Thud, R ein Mann beim Training), noten „MIDI:Schläge …“ (r = Pause) oder rede:1 = gesprochen, text, teilung, latein {wort: Lautschrift}, sinn, v = Lautstärke.
// Heraus wie bei allen Liedern: kopf (dazu kopf.keller = Schläge je Musiker für das Bild), je Zeile ein stueck, fertig. Die Stimmen sind frei gebaute Rollen aus Astra, kein Nachbau eines echten Sängers. Keine Aufnahmen. Gleicher Seed = gleicher Ton.
'use strict';
self.AstraKeller=(()=>{
 const TAU=2*Math.PI,SEK=125,weich=x=>x<=0?0:x>=1?1:x*x*(3-2*x),hz=m=>440*2**((m-69)/12);
 let J=null;const hole=()=>J?Promise.resolve(J):fetch('kellerband.json?v='+V).then(r=>{if(!r.ok)throw Error('kellerband.json '+r.status);return r.json();}).then(j=>J=j);
 const lies=t=>t.trim().split(/\s+/).map(x=>{const [m,b]=x.split(':');return{kind:m==='r'?'rest':'note',midi:m==='r'?45:+m,b:+b};});

 // ---------- Stimmen ----------
 // Gravius: tief, groß, eng gedrückt, knurrt leicht mit; Chor: rau und weit hinten; Thud und der Mann beim Training sprechen
 const FORM={G:{pitch:80,size:1.21,rough:.1,growl:.14,creak:.12,breath:.05,oq:.42,tilt:.42,presence:.95,slur:0},C:{rough:.09,growl:.05,creak:0,breath:.07,presence:.85,slur:0},
  T:{pitch:128,size:1.02,rough:.05,growl:0,creak:0,breath:.07,presence:.95,slur:0},R:{pitch:170,size:.95,rough:.02,growl:0,creak:.1,breath:.14,presence:.95,slur:0}};
 const CHOR=[['krassus',0,1,0],['hauptmann',0,.8,520],['moderator',7,.85,300],['wirt',7,.7,780],['schmiedin',12,.62,430]];
 function stimme(z,bpm,art,rolle,plus,nr){
  const E=StimmeEN,X=AstraAusdruck,form=X.shape,singer={role:'keller',accent:z.latein?'us':'uk',power:'strong'},rede=!!z.rede;
  E.PRESETS.keller={...E.PRESETS[rolle],...FORM[art],role:'keller'};E.ORDER.push('keller');E.setAccent(singer.accent);if(z.latein)E.setLexicon(z.latein);
  X.shape=(T,rows,segs,f,voice)=>{
   const vor=T.f0.slice(0,T.n);form(T,rows,segs,f,voice);
   if(rede){const h=Array.from(vor).filter((_,i)=>i%10===0&&T.AV[i]>.2).sort((a,b)=>a-b),mitte=h[h.length>>1]||120;for(let i=0;i<T.n;i++)T.f0[i]=T.clockF0[i]=voice.pitch*Math.max(.6,Math.min(1.8,vor[i]/mitte));}
   else if(art==='G')for(const r of rows)if(r.hz){      // jeder Ton wird von unten angedrückt und sackt am Ende ab
    const a=Math.floor(r.t0*1000),e=Math.min(T.n,Math.ceil(r.t1*1000));for(let i=a;i<e;i++){const t=(i-a)/1000,u=(e-i)/1000,c=-1.5*Math.exp(-t/.05)-(u<.13&&r.t1-r.t0>.6?1.3*(1-u/.13):0);T.f0[i]=T.clockF0[i]*=2**(c/12);T.SUB[i]=Math.max(T.SUB[i],.24);}}
   // Gerolltes R: die Zungenspitze schlägt 25-mal je Sekunde an, F3 bleibt oben (kein englisches R)
   if(!rede)for(const s of segs)if(s.p==='r'){const a=Math.floor(s.t0*1000),e=Math.min(T.n,Math.ceil(s.t1*1000)+12);for(let i=Math.max(0,a);i<e;i++){const q=.5+.5*Math.cos(TAU*25*(i-a)/1000);T.AV[i]*=.16+1.05*q**.7;T.AH[i]*=.3;T.F1[i]=Math.max(T.F1[i],430);T.F2[i]=T.F2[i]*.4+.6*1350;T.F3[i]=Math.max(T.F3[i],2450);}}
  };
  let a;
  try{
   const p=AstraGesang.analyse({text:z.text,split:z.teilung||''},singer),tick=480;let ev;
   if(z.noten)ev=lies(z.noten).map(q=>({kind:q.kind,midi:q.midi+(q.kind==='rest'?0:plus),ticks:Math.round(q.b*tick)}));
   else{const d=z.dauer*tick/p.groups.length;ev=p.groups.map((_,i)=>({kind:'note',midi:48,ticks:Math.round(d*(i+1))-Math.round(d*i)}));}
   if(p.groups.length!==ev.filter(e=>e.kind==='note').length)throw Error('Notes do not fit: '+z.text+' ('+p.split+')');
   // Das R am Silbenanfang bekommt mehr Zeit, sonst kann es nicht rollen
   if(!rede)for(const g of p.groups)for(const s of g.parts)if(s.p==='r')s.d*=art==='G'?2.1:1.5;
   a=AstraGesang.phrase({bpm,transpose:0,singer},{text:z.text,split:p.split,chords:'',events:ev},p,0,{...X.defaults,vibrato:art==='C',slide:art!=='G',air:false,link:!rede},false);
  }finally{X.shape=form;delete E.PRESETS.keller;E.ORDER.splice(E.ORDER.indexOf('keller'),1);if(z.latein)E.setLexicon({});}
  const x=a.data,{hoch,tief}=AstraWild.klang,h=hoch(art==='G'?60:140),mi=hoch(1700),ob=tief(8200),hu=tief(18);let e=0,c=0;
  for(let i=0;i<x.length;i++){let y=h(x[i]);y+=(art==='G'?3.6:2)*mi(y);const n=hu(Math.abs(y));y/=(.03+n)**.5;x[i]=y;}
  for(const y of x)if(Math.abs(y)>.03){e+=y*y;c++;}const g=c?.16/Math.sqrt(e/c):1;e=0;c=0;
  for(let i=0;i<x.length;i++){x[i]=ob(Math.tanh((art==='G'?2:1.4)*g*x[i]));if(Math.abs(x[i])>.01){e+=x[i]*x[i];c++;}}
  a.g=c?.125/Math.sqrt(e/c):1;return a;
 }

 // ---------- Band ----------
 function band(S,B,seed){
  const {n,at,mix,raum,spiel}=B,{filter,hoch,tief,zufall,saite,saege,bummH,hat,schlagzeug}=AstraWild.klang,F=()=>new Float32Array(n);
  const git=F(),rad=F(),bass=F(),tr=F(),pf=F(),brumm=F();let nr=0;const sd=()=>((seed>>>0)+Math.imul(++nr,7919))>>>0,z=zufall(seed+5),sb=60/S.bpm;
  const teil=k=>{let t=S.teile[0];for(const x of S.teile)if(x[1]<=k)t=x;return t;},endet=k=>{for(const x of S.teile)if(x[1]>k)return x[1];return S.takte;},hebt=k=>S.hebt&&k>=S.hebt[0]&&k<(S.hebt[2]||1e9)?S.hebt[1]:0,merk=(w,b,v)=>spiel[w].push([at(b)/SR,Math.min(1,v)]);
  // Trommeln: große Trommel, Marschtrommel mit Teppich, Stiefel auf Stein, Amboss
  const marsch=schlagzeug('kmt',.3,(x,s)=>{const r=zufall(s),a=hoch(1500),b=tief(7600);let p=0;for(let i=0;i<x.length;i++){const t=i/SR;p+=(196+70*Math.exp(-t/.012))/SR;x[i]=(.85*b(a(r()*2-1))*(Math.exp(-t/.045)+.25*Math.exp(-t/.12))+.7*Math.sin(TAU*p)*Math.exp(-t/.055))*Math.min(1,i/8,(x.length-i)/300);}});
  const stiefel=schlagzeug('kms',.3,(x,s)=>{const r=zufall(s);for(let q=0;q<5;q++){const o=r()*.034*SR|0,f=tief(900+500*r()),h=hoch(130);let p=0;for(let i=0;i+o<x.length;i++){const t=i/SR;p+=(74+45*Math.exp(-t/.02))/SR;x[i+o]+=(.8*h(f(r()*2-1))*Math.exp(-t/.032)+.24*Math.sin(TAU*p)*Math.exp(-t/.06))*Math.min(1,i/14,(x.length-i-o)/300);}}});
  const amboss=schlagzeug('kma',.9,(x,s)=>{const r=zufall(s),T=[[611,.2,.4],[1532,.28,.3],[2417,.2,.2],[3391,.11,.1]].map(q=>[q[0]*(1+.008*r()),q[1],q[2]]);for(let i=0;i<x.length;i++){const t=i/SR;let y=0;for(const [f,d,g] of T)y+=g*Math.sin(TAU*f*t)*Math.exp(-t/d);x[i]=y*Math.min(1,i/16,(x.length-i)/600);}});
  const kick=(b,v)=>{bummH(tr,at(b),v,sd());merk('T',b,v);},snare=(b,v)=>{marsch(tr,at(b),v,sd());merk('T',b,v*.9);},tritt=(b,v)=>{stiefel(tr,at(b),v,sd());spiel.S.push([at(b)/SR,v]);},wirbel=(b,l,v)=>{const N=Math.round(l*8);for(let i=0;i<N;i++)snare(b+i/8,v*(.35+.65*(i+1)/N)*(i%2?.72:1));};
  // Schleifrad: gezupfter Anschlag wie eine dicke Saite, darüber der gestrichene Ton des Rads. Beides läuft durch denselben Verstärker
  const akk=(b,len,m,v,zu)=>{const a=at(b),e=Math.min(n,at(b+len));if(e-a<200)return;
   for(let k=0;k<2;k++)[0,7,12].forEach((q,j)=>saite(git,a+k*190+j*24,e-a-(zu?420:40),m+q+(k?.06:-.05),v*[1,.85,.6][j],zu?.13:2.2,zu?.2:.07,sd()));
   if(!zu){const P=[0,7,12].map(()=>z()),D=[0,7.02,11.97].map(q=>hz(m+q)/SR);for(let i=a;i<e;i++){const t=(i-a)/SR,h=v*Math.min(1,t/.03,(e-i)/500)*(.8+.2*Math.sin(TAU*7.3*t+.7*Math.sin(TAU*1.1*t)));for(let j=0;j<3;j++){P[j]+=D[j];if(P[j]>=1)P[j]-=1;rad[i]+=h*[.5,.4,.26][j]*saege(P[j],D[j]);}}}
   merk('R',b,zu?v*.6:v);};
  {const f=filter(.5),lp=tief(1400);let p=0;B.tiefton=(b,len,m,v)=>{const a=at(b),e=Math.min(n,at(b+len))-a;for(let i=0;i<e;i++){const t=i/SR,u=hz(m)/SR;p=(p+u)%1;bass[a+i]+=v*Math.min(1,i/60,(e-i)/200)*(.55*Math.sin(TAU*p)+.6*lp(Math.tanh(2.3*f(saege(p,u),300+900*Math.exp(-t/.08)).l)));}};}
  const griff=(b,len,m,v,zu)=>{akk(b,len,m,v,zu);B.tiefton(b,len*.96,m<33?m+12:m,zu?.8:1);};
  // Sackpfeife „Gerald“: enge Spielpfeife mit zwei festen Resonanzen, kurzer Vorschlag vor langen Tönen, drei Brummpfeifen
  const pfeife=(b,len,m,v,dt=0)=>{const spiele=(p0,p1,q,g)=>{const e=Math.min(n,p1);let p=z();const f=hz(q)*(1+dt)/SR,r1=filter(.32),r2=filter(.4);for(let i=p0;i<e;i++){const t=(i-p0)/SR,d=f*2**((-.35*Math.exp(-t/.018)+.07*Math.sin(TAU*5.3*t)*Math.min(1,t/.4))/12);p+=d;if(p>=1)p-=1;const y=(p<.24?1:-.32)*.5+.35*saege(p,d);pf[i]+=g*Math.min(1,(i-p0)/90,(e-i)/110)*(.34*y+.55*r1(y,1180).b+.62*r2(y,2500).b);}};
   const a=at(b),e=at(b+len)-60,vs=len>=.99?SR*.034|0:0;if(vs)spiele(a,a+vs,m+(m%12===4||m%12===9?3:2),v*.75);spiele(a+vs,e,m,v);merk('F',b,v);};
  const brumme=(von,bis,m,v)=>{const a=Math.max(0,at(von)-SR*.25|0),e=Math.min(n,at(bis));[[0,.5],[7,.26],[12,.34]].forEach(([q,g],j)=>{const d=hz(m+q+[0,.03,-.04][j])/SR;let p=z();for(let i=a;i<e;i++){const u=weich((i-a)/(SR*.3))*weich((e-i)/(SR*.18)),x=d*2**(-3*(1-weich((i-a)/(SR*.26)))/12);p+=x;if(p>=1)p-=1;brumm[i]+=v*g*u*(saege(p,x)*.6+.4*Math.sin(TAU*p));}});};

  for(let k=0;k<S.takte;k++){
   const b=k*4,[t,t0]=teil(k),rel=k-t0,H=hebt(k),letzter=k+1===endet(k),A=S.akkorde[t]?.[rel%S.akkorde[t].length];
   if(t==='schritt'){for(let i=0;i<4;i++)tritt(b+i,i%2?.62:.8);if(rel){kick(b,.6);kick(b+2,.6);if(letzter)wirbel(b+3,1,.4);}continue;}
   if(t==='rede'){for(let i=0;i<4;i++)tritt(b+i,i%2?.4:.52);if(rel===0){amboss(tr,at(b),.55,sd());griff(b,3.4,38,.55,false);}if(letzter){wirbel(b+2,2,.62);}continue;}
   if(t==='zahl'){for(let i=0;i<4;i++)tritt(b+i,.55);if(rel<2)for(const q of [0,1,2]){kick(b+q,.95);amboss(tr,at(b+q),.42,sd());griff(b+q,.5,[38,39,41][q],.9,true);}if(letzter)wirbel(b+3,1,.7);continue;}
   if(t==='frage'){if(rel===0){kick(b,1);hat(tr,at(b),.26,.5,sd());griff(b,1.2,38+H,.8,false);}else if(rel<3){tritt(b,.5);tritt(b+2,.4);}else if(rel===3){kick(b,1.1);snare(b,.8);amboss(tr,at(b),.8,sd());hat(tr,at(b),.34,.5,sd());griff(b,3.6,38+H,1.1,false);}continue;}
   const gross=t==='refrain'||t==='finale',Z=gross?S.riff.gross:t==='vers'?S.riff.vers:S.riff.thema;
   if(rel===0){hat(tr,at(b),.3,.5,sd());amboss(tr,at(b),.5,sd());}
   if(gross){const L=String(A).split('/').map(Number),w=4/L.length;L.forEach((m,j)=>{griff(b+j*w,w*.985,m+H,.82,false);});if(rel%2)for(const q of [.5,1.5,2.5])B.tiefton(b+q,.3,L[0]+H,.4);}
   else for(const [q,len,m,v,zu] of Z[rel%Z.length])griff(b+q,len,m+H,v,!!zu);
   // Marsch: schwere Eins und Drei, Teppich auf Zwei und Vier, Stiefel auf jedem Schlag
   kick(b,1);kick(b+2,.92);if(t!=='vers'){kick(b+1.5,.62);if(rel%2)kick(b+3.5,.6);}
   snare(b+1,t==='vers'?.72:.86);if(!letzter)snare(b+3,t==='vers'?.72:.86);
   if(t!=='vers')for(const q of rel%2?[2.75,3.5]:[1.75])snare(b+q,.3);
   for(let i=0;i<4;i++){tritt(b+i,.3);if(t!=='vers')hat(tr,at(b+i+.5),.075,.03,sd());}
   if(letzter)wirbel(b+3,1,.75);
  }
  for(const [ab,noten,v=1,brummt=1] of S.pfeife){let u=ab;const N=lies(noten),k=Math.floor(ab/4),H=hebt(k);for(const q of N){if(q.kind==='note'){pfeife(u,q.b,q.midi+H,v);if(k>=(S.zweite??1e9))pfeife(u,q.b,q.midi+H-5,v*.42,.0013);}u+=q.b;}if(brummt)brumme(ab,u,50+H,v);}
  // Am Ende geht Gerald die Luft aus
  if(S.luft!=null){const a=at(S.luft),L=Math.min(n-a,SR*1.9|0),r1=filter(.3);let p=0;for(let i=0;i<L;i++){const u=i/L,f=hz(74)*2**((-19*u**1.5+(.3+1.6*u)*Math.sin(TAU*(5+4*u)*i/SR))/12)/SR;p+=f;if(p>=1)p-=1;const y=saege(p,f);pf[a+i]+=.6*Math.min(1,i/700)*(1-u)**.8*(.35*y+.6*r1(y,1100).b);}merk('F',S.luft,.7);}
  const amp=(x,vor)=>{const a=hoch(95),b1=tief(5200),c=tief(5000),d=tief(5000),e=hoch(70),m=filter(.9);for(let i=0;i<n;i++){let y=a(x[i])*vor;y=Math.tanh(y+.18)-.178;y=Math.tanh(b1(y)*2.4);y=e(d(c(y)));x[i]=y+.75*m(y,2300).b;}};
  for(let i=0;i<n;i++)git[i]+=.55*rad[i];amp(git,3.6);const rein=hoch(32),pt=tief(6500),bt=tief(1500),L=S.pegel||{};
  for(let i=0;i<n;i++){const u=B.platz(i),g=(L.rad??.21)*git[i]*u,t=(L.trommel??.5)*tr[i],p=pt(pf[i])*(L.pfeife??.2)*(.45+.55*u),d=bt(brumm[i])*(L.brumm??.09)*u;
   mix[i]+=rein(g+(L.bass??.27)*bass[i]*(.65+.35*u)+t*(.8+.2*u)+p+d);raum[i]+=.25*t+.55*p+.12*g;}
 }

 // ---------- Lied ----------
 async function singe(d,M,t0){
  const {id}=d,seed=d.seed>>>0,name=String(d.melodie||d.lied.melodie).replace(/^keller-/,''),A=await hole(),S=Object.hasOwn(A.lieder,name)&&A.lieder[name];if(!S)throw Error('Unknown cellar song: '+name);
  const je=SR*60/S.bpm,at=b=>VOR+Math.round(b*je),n=at(S.takte*4)+Math.round(SR*S.ausklang),Z=S.zeilen.map(z=>({...z}));if(n>SR*SEK)throw Error('Song longer than '+SEK+' s');
  const mix=new Float32Array(n),raum=new Float32Array(n),spiel={R:[],F:[],T:[],S:[]};
  for(const z of Z)z.dauer=z.noten?lies(z.noten).reduce((a,q)=>a+q.b,0):z.dauer;
  // Platz für die Worte: solange jemand singt, geht das Schleifrad zurück
  const P=new Float32Array((n>>6)+2).fill(1);for(const z of Z){const a=at(z.ab)-SR*.06>>6,e=at(z.ab+z.dauer)>>6;for(let i=Math.max(0,a);i<e&&i<P.length;i++)P[i]=z.wer==='C'?.66:.5;}for(let i=1;i<P.length;i++)P[i]=P[i-1]+(P[i]-P[i-1])*.07;
  await luft();if(weg.delete(id))return;
  band(S,{n,at,mix,raum,spiel,platz:i=>P[i>>6]},seed+17);await luft();if(weg.delete(id))return;
  const ordne=a=>a.sort((x,y)=>x[0]-y[0]).filter((h,i,b)=>!i||h[0]-b[i-1][0]>.04);for(const w in spiel)spiel[w]=ordne(spiel[w]);
  const grenze=[0,...Z.slice(1).map(z=>at(z.ab)-VOR-BLENDE),n];
  self.postMessage({id,kopf:{sr:SR,dauer:n/SR,bpm:S.bpm,melodie:'keller-'+name,titel:S.titel,stimme:'keller',vor:VOR/SR,taktS:240/S.bpm,schlag:spiel.T.map(([a,v])=>[a,v,0]),start:grenze.slice(0,-1).map(x=>x/SR),zeile0:Z.map(z=>at(z.ab)/SR),bandMs:performance.now()-t0,keller:spiel,teile:S.teile.map(([t,k])=>[t,at(k*4)/SR]),wer:Z.map(z=>[...z.wer])}});
  const halle=holeStil('choral').gewoelbe(SR,S.hall.sek,S.hall.dunkel,S.hall.vorlauf),mundN=Math.ceil(n/SR/.02)+2,mund={};let fertig=0;const vorrat=new Map();
  for(let k=0;k<Z.length;k++){
   const t1=performance.now(),z=Z[k],letzte=k===Z.length-1,bis=letzte?n:grenze[k+1]+BLENDE,von=grenze[k],H=z.noten&&S.hebt&&z.ab>=S.hebt[0]*4&&z.ab<(S.hebt[2]||1e9)*4?S.hebt[1]:0,ab=at(z.ab)-VOR;let silben=null;
   const wer=z.wer==='C'?[['G','schmied',0,1.12,0],...CHOR.map(([r,q,v,s])=>['C',r,q,v*.62,s])]:[[z.wer,{G:'schmied',T:'wirt',R:'rekrut'}[z.wer],0,1.25,0]];
   for(const [art,rolle,q,v,spaet] of wer){
    await luft();if(weg.delete(id))return;
    const key=[z.text,z.noten,art,rolle,H].join('|');let a=vorrat.get(key);if(!a)vorrat.set(key,a=stimme(z,S.bpm,art,rolle,q+H));
    const g=(S.gesang??1)*1.3*a.g*v*(z.v??1),m=Math.min(a.data.length,n-ab-spaet),nass=art==='C'?.9:z.rede?.35:.42;
    for(let i=0;i<m;i++){const x=g*a.data[i];mix[ab+spaet+i]+=x*(art==='C'?.8:1);raum[ab+spaet+i]+=x*nass;}
    if(art!=='C'||z.wer==='C'){const w=art,X=mund[w]=mund[w]||new Uint8Array(mundN);for(const x of a.mouth){const j=Math.round((x.t+ab/SR)/.02);if(j>=0&&j<mundN)X[j]=Math.max(X[j],Math.round(255*Math.max(0,Math.min(1,x.o))));}}
    if(!silben)silben=a.rows.filter(r=>r.kind==='note').map(r=>[r.t0+ab/SR,r.t1+ab/SR,r.txt,r.note]);
   }
   const w=halle(raum.slice(fertig,bis)),pcm=new Int16Array(bis-von);
   for(let i=fertig;i<bis;i++)mix[i]=deckel(S.laut*(mix[i]+S.hall.nass*w[i-fertig])*weich((n-1-i)/(SR*Math.min(1.2,S.ausklang*.7))));fertig=bis;
   for(let i=0;i<pcm.length;i++){let x=mix[von+i];if(k&&i<BLENDE)x*=(i+.5)/BLENDE;if(!letzte&&pcm.length-i<=BLENDE)x*=(pcm.length-i-.5)/BLENDE;pcm[i]=Math.round(x*32767);}
   const j0=Math.floor(von/SR/.02),j1=Math.min(mundN,Math.ceil(bis/SR/.02)+1),stimmen={},alle=new Uint8Array(j1-j0);for(const x in mund){const m=mund[x].slice(j0,j1);if(m.some(y=>y)){stimmen[x]=m;m.forEach((y,i)=>{if(y>alle[i])alle[i]=y;});}}
   self.postMessage({id,stueck:{k,pcm,mund:alle,stimmen,mund0:j0*.02,silben,lage:{},ms:performance.now()-t1}},[pcm.buffer,alle.buffer,...Object.values(stimmen).map(x=>x.buffer)]);
  }
  self.postMessage({id,fertig:true,ms:performance.now()-t0});
 }
 return{singe,stimme};
})();
