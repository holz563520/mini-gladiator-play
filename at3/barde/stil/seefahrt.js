// WAS DIE DATEI TUT: Klangstil „Seefahrt“ für die fünf Shantys der Skeleton Crew (BARDE_FAHRPLAN.md): fünf Klangbilder im Sechsachtel und kleine Geräusche zur Geschichte. Nur im Hintergrundkern (gesang-worker.js lädt sie bei "stil":"seefahrt" in melodien.json).
// band(plan, n, hilfe) → {mix, spiel, kette, stimme, mund, hall} wie bei holeStil in gesang-worker.js beschrieben. Eisen, Stiefel und Schwanken kommen aus stil/shanty.js (wird mitgeladen).
// In melodien.json unter band: "bild" = pfuetze (leicht, hüpft) | jagd (treibt) | nixe (schwankt) | muschel (still, Brandung, Hall) | tau (schwer, alle ziehen), "blau":0…1 betrunken,
//   "ereignis":[[Zeile ab 0, Schlag 0–7, was], …]: Geräusch an dieser Stelle, Zeile -1 = Vorspiel. was = ho | tropfen | plumps | platsch | nieser | hufe | tritt | ruck.
// Nichts darf zwitschern oder klicken: alle Geräusche sind tief oder gedämpft. Gleicher Seed, gleicher Ton. Keine Aufnahmen, alles gerechnet.
'use strict';
if(!(self.AT3STIL&&self.AT3STIL.shanty))importScripts('stil/shanty.js?v=403aa19b');
(()=>{
 const TAKT=1920,ACHTEL=320,{zufall,rassel,dumpf,stampf,schwanke}=self.AT3STIL.shanty.teile,{sin,exp,min,max,floor,PI,abs}=Math;
 // Muster je Takt: [Achtel 0–5, Ton, Stärke]. Ton = Nummer im Akkord (Grundton, Terz, Quint, Oktave), b = Bass, q = Quint tief, v = ganzer Akkord ab, r = Akkord auf. s = Strophe, r = Refrain.
 const BILD={
  pfuetze:{laute:{s:[[0,'b',.95],[1,2,.4],[2,3,.45],[3,'q',.8],[4,1,.4],[5,3,.45]],r:[[0,'v',.9],[2,'r',.45],[3,'v',.75],[4,'r',.35],[5,'r',.5]]},
   harfe:{s:[[1,3,.5],[2,1,.45],[4,3,.5],[5,2,.45]],r:[[0,0,.6],[1,3,.5],[2,1,.45],[3,2,.55],[4,3,.5],[5,1,.45]]},
   kessel:{s:[[0,.62]],r:[[0,1],[3,.7]]},loeffel:{s:[[2,.42],[3,.5],[5,.42]],r:[[2,.5],[4,.35],[5,.5]]},stiefel:{s:[],r:[[0,1],[3,.7]]},kette:{s:[[4,.3]],r:[[1,.4],[4,.5]]},laut:[2.5,1.7,.3,.09,.3,.04]},
  jagd:{laute:{s:[[0,'v',1],[1,'r',.35],[2,'r',.6],[3,'v',.85],[4,'r',.35],[5,'r',.6]],r:[[0,'v',1],[1,'r',.45],[2,'v',.65],[3,'v',.95],[4,'r',.45],[5,'v',.65]]},
   harfe:{s:[[0,'b',.8],[3,'b',.6]],r:[[0,'b',.8],[1,3,.4],[2,2,.4],[3,'q',.7],[4,3,.4],[5,2,.4]]},
   kessel:{s:[[0,1],[2,.5],[3,.8],[5,.5]],r:[[0,1],[1,.4],[2,.6],[3,.95],[4,.4],[5,.6]]},loeffel:{s:[[1,.3],[4,.3]],r:[[1,.4],[4,.4]]},stiefel:{s:[[0,.8],[3,.6]],r:[[0,1],[3,.9]]},kette:{s:[[1,.4],[4,.5]],r:[[1,.5],[3,.7],[4,.6]]},laut:[2.6,1.5,.38,.07,.36,.05]},
  nixe:{laute:{s:[[0,'b',1],[2,'r',.6],[3,'v',.6],[5,'r',.5]],r:[[0,'v',1],[2,'r',.55],[3,'v',.8],[5,'r',.6]]},
   harfe:{s:[[0,0,.7],[1,2,.5],[2,3,.55],[3,2,.55],[4,3,.45],[5,1,.45]],r:[[0,'b',.8],[1,2,.5],[2,3,.55],[3,1,.6],[4,3,.5],[5,2,.45]]},
   kessel:{s:[[0,.85],[3,.45]],r:[[0,1],[3,.8]]},loeffel:{s:[[5,.4]],r:[[2,.4],[5,.45]]},stiefel:{s:[[0,.6]],r:[[0,1],[3,.75]]},kette:{s:[[4,.45]],r:[[1,.5],[4,.6]]},laut:[2.5,1.7,.33,.07,.34,.045]},
  muschel:{laute:{s:[[0,'b',.75],[3,'q',.5]],r:[[0,'b',.85],[2,2,.4],[3,'q',.6],[5,3,.4]]},
   harfe:{s:[[0,'b',.85],[1,2,.5],[2,3,.6],[3,1,.6],[4,3,.5],[5,2,.45]],r:[[0,'b',1],[1,2,.6],[2,3,.7],[3,1,.7],[4,3,.6],[5,2,.55]]},
   kessel:{s:[],r:[[0,.5]]},loeffel:{s:[],r:[]},stiefel:{s:[],r:[]},kette:{s:[],r:[]},laut:[1.7,2.5,.14,0,0,0],brandung:.055},
  tau:{laute:{s:[[0,'b',1],[3,'q',.7],[5,'b',.5]],r:[[0,'v',1],[3,'v',.9]]},
   harfe:{s:[[0,'b',.8],[3,2,.45]],r:[[0,'b',.9],[1,2,.4],[2,3,.45],[3,'b',.7],[4,2,.4],[5,1,.4]]},
   kessel:{s:[[0,.95]],r:[[0,1],[3,1]]},loeffel:{s:[[3,.4]],r:[[5,.45]]},stiefel:{s:[[0,.9]],r:[[0,1],[3,1]]},kette:{s:[[3,.7]],r:[[0,.8],[3,.9]]},laut:[2.5,1.5,.42,.06,.46,.07],zieht:true}};

 // ---------- Geräusche ----------
 // Ein gleitender Ton: Tropfen steigen, ein Kapitän geht unter und blubbert
 function gleit(out,at,v,f0,f1,sek,SR){let p=0;const n=floor(sek*SR);for(let i=0;i<n&&at+i<out.length;i++){const u=i/n;p+=2*PI*f0*(f1/f0)**u/SR;out[at+i]+=v*sin(p)*min(1,i/90)*(1-u)**1.6;}}
 function plumps(out,at,v,z,SR){gleit(out,at,v,210,95,.16,SR);rausch(out,at,.5*v,.3,700,z,SR);for(let k=0,t=at+.16*SR;k<4;k++,t+=SR*(.09+.05*z())){const f=190+70*z();gleit(out,floor(t),v*(.5-.09*k),f,1.7*f,.07,SR);}}
 // Wasser: gedämpftes Rauschen, das auf- und wieder zugeht
 function rausch(out,at,v,sek,f,z,SR){const k=1-exp(-2*PI*f/SR),n=floor(sek*SR);let a=0,b=0;for(let i=0;i<n&&at+i<out.length;i++){a+=k*(z()*2-1-a);b+=k*(a-b);out[at+i]+=v*2.4*b*min(1,i/500)*(1-i/n)**2;}}
 const klopf=(out,at,v,f,SR,schwinge)=>{schwinge(out,at,f,.016,v);schwinge(out,at,1.62*f,.01,.5*v);schwinge(out,at,.5*f,.02,.5*v);};
 // „Ho!“ aus allen Kehlen, jeder zweimal leicht verstimmt und versetzt
 function hoRuf(stimmen,wer,SR){
  const aus=new Float32Array(SR*.7|0);let o=0;
  for(const w of wer){
   const s=stimmen[w],hoch=min(s.high,s.low+11),a=AstraGesang.render({title:'Ho',version:1,ppq:480,meter:4,unit:4,bpm:120,transpose:0,singer:{role:s.role,accent:'us',power:'strong'},lines:[{text:'Ho!',split:'',chords:'',events:[{kind:'note',midi:hoch,ticks:220},{kind:'tie',midi:hoch-5,ticks:200}]}]},{vibrato:false}).data;
   let p=0;for(const x of a)p=max(p,abs(x));
   for(const v of [1,.97]){o=(o*7+230)%690;for(let i=0;i+o<aus.length;i++){const q=1500+i*v,j=floor(q);if(j+1>=a.length)break;aus[i+o]+=(a[j]+(a[j+1]-a[j])*(q-j))/p;}}
  }
  let p=0;for(const x of aus)p=max(p,abs(x));for(let i=0;i<aus.length;i++)aus[i]*=min(1,i/60)*min(1,(aus.length-i)/3500)/(p||1);return aus;
 }
 // Weiter, weicher Raum für die Muschel: sechs gedämpfte Rückwege, merkt sich seinen Stand über die Zeilen hinweg
 function raum(SR,anteil){
  const K=[1361,1523,1693,1847,2011,2203].map(l=>({p:new Float32Array(l),j:0,t:0,g:10**(-3*l/(SR*2.1))}));
  return x=>{const y=new Float32Array(x.length);for(let i=0;i<x.length;i++){let s=0;for(let k=0;k<6;k++){const c=K[k],r=c.p[c.j];c.t+=.42*(r-c.t);c.p[c.j]=x[i]+c.g*c.t;if(++c.j===c.p.length)c.j=0;s+=k%2?-r:r;}y[i]=x[i]+anteil*s;}return y;};
 }

 function band(plan,n0,h){
  const {SR,seed,spielt,at:zeit,kesselschlag,schwinge,pegle}=h,s=h.partitur,b=h.m.band||{},B=BILD[b.bild]||BILD.pfuetze,blau=max(0,min(1,b.blau||0)),still=b.bild==='muschel';
  const n=n0+(still?floor(1.8*SR):0),z=zufall(Math.imul(seed,1540483477)+4242),neu=()=>new Float32Array(n),mix=neu(),trommel=neu(),holz=neu(),boden=neu(),eisen=neu(),wasser=neu(),chor=neu();
  const spiel={T:[],G:[],D:[]},ketteS=[],saiten=[],mund={T:[],G:[],D:[]},hat=w=>spielt.has(w);
  const wann=(t,mehr=1)=>max(0,min(n0-1,zeit(t)+floor(SR*mehr*(.004*z()+blau*.034*z()))));
  const zupf=(track,at,bis,midi,v)=>{if(at<n0-200)saiten.push({track,at,end:max(at+400,min(n0,bis)),midi,velocity:v,seed:(seed+saiten.length*131+track*971)>>>0});};
  const refrain=h.zeilen.map(x=>/^(refrain|chorus)$/i.test(x.teil||''));let start=0;const anfang=[];
  s.lines.forEach((l,k)=>{
   const lang=l.events.reduce((a,e)=>a+e.ticks,0),takte=lang/TAKT,namen=String(l.chords).trim().split(/\s+/),art=k>0&&refrain[k-1]?'r':'s',letzte=k===s.lines.length-1;anfang.push(start);
   for(let i=0;i<takte;i++){
    const t=start+i*TAKT,akk=AstraBand.chord(namen[floor(i*namen.length/takte)],s.transpose),schluss=letzte&&i===takte-1,leise=art==='r'?1:.84;
    const tief=akk[0]>=45?akk[0]-12:akk[0],ton=x=>x==='b'?tief:x==='q'?(tief+7):akk[x];
    const nimm=(a,f)=>{for(const e of a)if(!schluss||e[0]<=3)f(e);};                      // im letzten Takt ein letzter Schlag, dann Ruhe
    if(hat('T'))nimm(B.laute[art],([a,x,v])=>{
     const at=wann(t+a*ACHTEL),bis=zeit(t+min(6,a+(schluss?5:still?3:1.8))*ACHTEL);v*=leise;
     if(x==='v'||x==='r')(x==='r'?[3,2,1]:[0,1,2,3]).forEach((j,q)=>zupf(0,at+floor(q*SR*((x==='r'?.006:.009)+blau*.007)*(.8+.4*z())),bis,akk[j]+(j===2?.3*blau:0),v*(1-.07*q)));
     else zupf(0,at,bis,ton(x)+(x===2?.3*blau:0),(still?1:1.55)*v);                       // einzelne Töne kräftiger, sonst verschwinden sie neben ganzen Akkorden
     spiel.T.push([at/SR,min(1,v)]);});
    if(hat('D'))nimm(B.harfe[art],([a,x,v])=>{const at=wann(t+a*ACHTEL);zupf(1,at,zeit(t+(a+(still?5:3))*ACHTEL),ton(x)+(still&&typeof x==='number'?12:0),v*leise);spiel.D.push([at/SR,min(1,v)]);});
    if(hat('G')){
     nimm(B.kessel[art],([a,v])=>{const at=wann(t+a*ACHTEL,.6);kesselschlag(trommel,at,v,floor(z()*4e9),false);spiel.G.push([at/SR,v]);});
     nimm(B.loeffel[art],([a,v])=>{const at=wann(t+a*ACHTEL,.6);kesselschlag(holz,at,v,floor(z()*4e9),true);spiel.G.push([at/SR,v]);});
     if(schluss&&!still){const at=wann(t+3*ACHTEL,.6);kesselschlag(trommel,at,1,floor(z()*4e9),false);spiel.G.push([at/SR,1]);}
    }
    nimm(B.stiefel[art],([a,v])=>stampf(boden,wann(t+a*ACHTEL,.5),v,z,SR,schwinge,art==='r'||schluss?max(1,spielt.size):1));
    nimm(B.kette[art],([a,v])=>{const at=wann(t+a*ACHTEL),lang=!!B.zieht&&art==='r'&&a===3&&i%2===1;rassel(eisen,at,v,z,SR,lang);ketteS.push([at/SR,v]);});
   }
   start+=lang;
  });
  // Geräusche zur Geschichte
  const wer=['T','G','D'].filter(hat);let ho=null;
  for(const [zeile,schlag,was] of b.ereignis||[]){
   const k=zeile+1;if(k<0||k>=anfang.length)continue;
   const t=anfang[k]+floor(schlag/2)*960+(schlag%2)*640,at=max(0,min(n0-1,zeit(t)));
   if(was==='ho'&&wer.length){ho=ho||hoRuf(h.stimmen,wer,SR);const a=max(0,at-800);for(let i=0;i<ho.length&&a+i<n;i++)chor[a+i]+=ho[i];for(const w of wer)mund[w].push([at/SR,at/SR+.32,.8]);}
   if(was==='tropfen')gleit(wasser,at,.35,300,520,.075,SR);
   if(was==='plumps')plumps(wasser,at,1,z,SR);
   if(was==='platsch'){rausch(wasser,at,1.6,.75,950,z,SR);schwinge(wasser,at,72,.09,.8);rausch(wasser,at+floor(.17*SR),.8,.6,800,z,SR);}
   if(was==='nieser'){rausch(wasser,at,1.5,.22,1500,z,SR);schwinge(wasser,at,150,.03,.35);}
   if(was==='hufe')for(const d of [0,.13,.3,.43])klopf(wasser,at+floor(d*SR),.42,d===.13||d===.43?400:330,SR,schwinge);
   if(was==='tritt'){stampf(boden,at,1.5,z,SR,schwinge,2);kesselschlag(trommel,at+floor(.05*SR),1,seed+9,false);rassel(eisen,at+floor(.12*SR),1.3,z,SR,true);if(hat('G'))spiel.G.push([at/SR,1]);ketteS.push([at/SR,1]);}
   if(was==='ruck'){stampf(boden,at,1.2,z,SR,schwinge,3);rassel(eisen,at,1.2,z,SR,true);ketteS.push([at/SR,1]);}
  }
  // Brandung: rollt alle zwei Takte an und zieht sich zurück
  if(B.brandung){
   const lang=2*h.takt,k1=1-exp(-2*PI*520/SR);let a=0,c=0;const w=neu();
   for(let i=0;i<n;i++){const u=((i+.35*lang)%lang)/lang,g=u<.42?(u/.42)**2:(1-(u-.42)/.58)**1.7;a+=k1*(.6+.8*g)*(z()*2-1-a);c+=k1*(a-c);w[i]=(.16+g)*c*min(1,i/9000)*min(1,(n-i)/20000);}
   pegle(w,B.brandung);for(let i=0;i<n;i++)mix[i]+=w[i];
  }
  const dazu=(a,g)=>{const m=min(n,a.length);for(let i=0;i<m;i++)mix[i]+=g*a[i];},p={length:n,events:saiten},[gT,gD,gK,gL,gS,gE]=B.laut;
  if(hat('T'))dazu(still?dumpf(AstraBand.render(p,0),2200,SR):AstraBand.render(p,0),gT*(b.laute??1));
  if(hat('D'))dazu(dumpf(AstraBand.render(p,1),still?3000:2600,SR),gD*(b.harfe??1));
  if(blau)schwanke(mix,0,SR,.55*blau,.31,1.1);
  if(hat('G')){dazu(pegle(dumpf(trommel,still?700:2400,SR),gK),b.trommel??1);dazu(pegle(dumpf(holz,900,SR),gL),b.trommel??1);}
  dazu(pegle(boden,gS),b.stampf??1);dazu(pegle(dumpf(eisen,1500,SR),gE),b.kette??1);
  dazu(pegle(dumpf(wasser,1900,SR),.2),1);dazu(pegle(chor,.3),1);
  for(const w of wer){spiel[w].sort((x,y)=>x[0]-y[0]);mund[w].sort((x,y)=>x[0]-y[0]);}ketteS.sort((x,y)=>x[0]-y[0]);
  const PH={T:0,G:2.2,D:4.1},FR={T:.43,G:.29,D:.36},r={mix,spiel,kette:ketteS,stimme:blau?(x,w,von)=>schwanke(x,von,SR,blau,FR[w],PH[w]):null,mund};
  if(still){const m=raum(SR,.1)(mix);mix.set(m);for(let i=n-20000;i<n;i++)mix[i]*=(n-i)/20000;r.hall=raum(SR,.13);}
  return r;
 }
 self.AT3STIL.seefahrt={band};
})();
