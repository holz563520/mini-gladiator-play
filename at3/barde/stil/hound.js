// WAS DIE DATEI TUT: Die Laute von Pudding, der sehr dicken Englischen Bulldogge in „Hail the Hound“ (BARDE_FAHRPLAN.md). self.AT3HUNDELAUT.spur(hilfe) macht aus stil/hound-takt.js eine fertige Tonspur, barde/wild.js mischt sie unter die Metal-Band. Nur im Hintergrundkern, erst geladen, wenn die Melodie „hund“ hat.
// Übernommen: Knurren, Schlürfen aus stil/bowlblues.js (der Mastino), Jaulen aus stil/poleswing.js (der Husky), Schnarchen aus stil/sausagetango.js, Schritte und Klirren aus stil/shanty.js. Das Bellen ist das Lautpaket der Rasse „bulldogge“ aus dist/hund.js (Grundton 130 Hz, dieselben Mundräume), hier nachgerechnet statt über WebAudio.
// Neu: Hecheln (im Takt der Hi-Hat), Lefzen als Trommelwirbel, Rülpser, Furz, Schluchzen für Gluttonius. Keine Aufnahmen, alles gerechnet. Gleicher Seed, gleicher Ton.
'use strict';
if(!(self.AT3STIL&&self.AT3STIL.bowlblues))importScripts('stil/bowlblues.js?v=a953898a');
if(!self.AT3STIL.poleswing)importScripts('stil/poleswing.js?v=a953898a');
if(!self.AT3STIL.sausagetango)importScripts('stil/sausagetango.js?v=a953898a');
if(!self.AT3HOUND)importScripts('stil/hound-takt.js?v=a953898a');
(()=>{
 const {sin,cos,exp,min,max,floor,PI,abs,tanh}=Math,TAU=2*PI,weich=x=>{x=max(0,min(1,x));return x*x*(3-2*x);},T=self.AT3HOUND,{rassel}=self.AT3STIL.shanty.teile,{brumm,schluerf}=self.AT3STIL.bowlblues.teile,{husky}=self.AT3STIL.poleswing.teile,{schnarch}=self.AT3STIL.sausagetango.teile;
 // Drei Mundräume als Bandfilter (Chamberlin, zwei Durchläufe je Wert)
 const raum=q=>{let l=0,b=0;return(x,f,SR)=>{const k=2*sin(PI*min(f,6000)/SR/2);for(let j=0;j<2;j++){l+=k*b;b+=k*(x-l-q*b);}return b*q;};};
 // „Wuff“: aus der Brust, das Maul springt auf und geht wieder zu (F1 660 → 370, F2 1100 → 720 wie im Lautpaket), Knarren im Ansatz, am Ende nur noch Luft
 function bell(out,at,v,z,SR,hoch=1){
  const d=.25+.02*z(),n=d*SR|0,F0=138*hoch*(.97+.06*z()),r1=raum(.3),r2=raum(.24),r3=raum(.3),r0=raum(.7);let p=0,s=0,a=0,q=z();
  for(let i=0;i<n&&at+i<out.length;i++){const t=i/SR,u=i/n,f=F0*(u<.16?.8+2.6*u:1.216-(u-.16)*.72)*(1+.03*(z()-.5));p+=f/SR;if(p>=1){p-=1;q=.72+.5*z();}
   const puls=(exp(-p*5)-.2)*q*(1-.35*(.5+.5*sin(TAU*f*.5*t))),w=z()*2-1;a+=.5*(w-a);const luft=a*(.5*exp(-t/.02)+.24+.35*u),x=puls+luft,w3=u<.5?u*2:1,F1=700-190*w3-(u>.5?(u-.5)*240:0),F2=1180-250*w3-(u>.5?(u-.5)*260:0);
   const e=weich(t/.011)*(u<.45?1:(1-(u-.45)/.55)**1.5);s=1.5*r1(x,F1*hoch,SR)+.95*r2(x,F2*hoch,SR)+.5*r3(x,2350,SR)+.55*r0(x,250*hoch,SR);if(at+i>=0)out[at+i]+=v*tanh(2.6*e*s)*.62;}
  let g=0;for(let i=0;i<SR*.17&&at+i<out.length;i++){const t=i/SR;g+=(66+40*exp(-t/.03))/SR;if(at+i>=0)out[at+i]+=.42*v*sin(TAU*g)*exp(-t/.05)*min(1,i/60);}
 }
 // Hecheln: kurze Atemstöße durch eine viel zu kurze Nase, ein = hell und scharf, aus = breiter mit feuchtem „ha“
 function hechel(out,at,sek,aus,v,z,SR){const n=sek*SR|0,A=raum(.55),C=raum(.5);let h=0,g=1,gz=1;for(let i=0;i<n&&at+i<out.length;i++){const u=i/n,x=z()*2-1,y=x-h;h=x;if(i%420===0)gz=.55+.8*z();g+=.01*(gz-g);const e=min(1,u/.12)*(1-u)**(aus?1.1:1.7);out[at+i]+=v*e*g*(aus?.9*A(x,1500-500*u,SR)+.75*C(x,3300,SR):.45*A(x,2300,SR)+.95*C(y,5200,SR));}}
 // Ein Schlag der Lefzen: nasser Klaps, tiefer Lippenton, dazu Spritzer
 function lefze(out,at,v,hoch,z,SR){const n=SR*.075|0,A=raum(.5),C=raum(.6);let p=0;for(let i=0;i<n&&at+i<out.length;i++){const t=i/SR,x=z()*2-1;p+=(hoch*(1+.9*exp(-t/.012)))/SR;out[at+i]+=v*min(1,i/14)*(.85*sin(TAU*p)*exp(-t/.026)+1.1*A(x,640+500*exp(-t/.01),SR)*exp(-t/.016)+.55*C(x,2500,SR)*exp(-t/.022));}
  for(let k=0;k<2;k++){const a=at+floor(SR*(.01+.05*z())),f=1500+1700*z(),m=SR*.012|0,g=.1*v*z();for(let i=0;i<m&&a+i<out.length;i++)out[a+i]+=g*sin(TAU*f*(1+.5*i/m)*i/SR)*(1-i/m)**2;}}
 // Tiefer Tritt: der ganze Hund kommt an, und der Boden gibt etwas nach. gross = er lässt sich fallen
 function tritt(out,at,v,gross,z,SR){const n=SR*(gross?.75:.34)|0,A=raum(.8);let p=0,q=0;for(let i=0;i<n&&at+i<out.length;i++){const t=i/SR,x=z()*2-1;p+=((gross?41:50)+(gross?85:62)*exp(-t/.03))/SR;q+=.09*(x-q);out[at+i]+=v*min(1,i/30)*min(1,(n-i)/600)*(.95*tanh(1.7*sin(TAU*p)*exp(-t/(gross?.2:.1)))+.55*sin(TAU*(gross?118:142)*t)*exp(-t/.05)+1.5*q*exp(-t/(gross?.16:.05))+.4*A(x,420,SR)*exp(-t/.03));}}
 // Knarrende Pulse, die immer langsamer werden, durch einen Hohlraum: Rülpser (Mund) und Furz (eher eine schlecht gestimmte Tuba)
 function pulse(out,at,sek,ton,F,feucht,v,z,SR){const n=sek*SR|0,A=raum(.22),C=raum(.28),D=raum(.35);let p=0,g=1,l=0,q=1,j=0;for(let i=0;i<n&&at+i<out.length;i++){const u=i/n,x=z()*2-1;if(i%200===0)j=.9*j+.1*(z()-.5)*2;p+=ton(u)*(1+.5*j)/SR;if(p>=1){p-=1;g=.55+.75*z();q=.16+.16*z();}l+=.3*(x-l);const s=(p<q?sin(PI*p/q)**1.3:-.12)*g+feucht*l*(p<.5?1:.25),f=F(u);out[at+i]+=v*tanh(1.6*(1.5*A(s,f[0],SR)+.95*C(s,f[1],SR)+.4*D(s,f[2],SR)+.3*s))*min(1,u/.03)*min(1,(1-u)/.05);}}
 const ruelps=(out,at,sek,z,SR)=>pulse(out,at,sek,u=>88-34*u+26*sin(PI*min(1,u*2.4)),u=>[430+230*sin(PI*min(1,u*1.3)),980+260*sin(PI*u),2300],.16,.8,z,SR);
 // Drei Teile: beherzter Anfang, langes Flattern, am Schluss ein Fragezeichen
 const furz=(out,at,sek,z,SR)=>pulse(out,at,sek,u=>u<.12?70+330*u:u<.8?110-62*((u-.12)/.68)+9*sin(u*40):48+520*((u-.8)/.2)**2.2,u=>[250+(u>.8?900*(u-.8):0),610+(u>.8?1800*(u-.8):0),1500],.3,.85,z,SR);
 // Schluchzen: zwei kurze Stöße Luft nach innen, ein kleiner Kiekser
 function hicks(out,at,v,z,SR){for(let k=0;k<2;k++){const a=at+floor(k*.075*SR),n=SR*.06|0,A=raum(.4);let p=0;for(let i=0;i<n&&a+i<out.length;i++){const u=i/n,x=z()*2-1;p+=(300+160*u)/SR;out[a+i]+=v*sin(PI*u)*(1.1*A(x,1500+700*u,SR)+.22*sin(TAU*p));}}}

 // hilfe = {n, at(Schlag), SR, zufall(seed), seed, sek(Schläge), kette [[Abtastwert, Stärke]], luft(i) = 1 frei, weniger, solange gesungen wird} → {tief: Schritte und Knurren, laut: alles, was über der Band liegt, G: Schluchzen, rufe: {H: Maul}}
 function spur(h){
  const {n,at,SR,sek}=h,z=h.zufall(Math.imul(h.seed,1540483477)+2711),tief=new Float32Array(n),laut=new Float32Array(n),G=new Float32Array(n),K=new Float32Array(n),E=T.E,kn=new Float32Array(n),schn=new Float32Array(n),ja=new Float32Array(n);
  for(const [b,v,wo] of T.SCHRITT){tritt(tief,at(b),(wo===1&&b<12?.95:.62)*v,false,z,SR);rassel(K,at(b)+floor(SR*.012),wo===2?.45:.85*v,z,SR,false);h.kette.push([at(b),min(1,v)]);}
  for(const [b,v] of T.PLUMPS){tritt(tief,at(b),1.25*v,true,z,SR);rassel(K,at(b)+400,1.2,z,SR,true);h.kette.push([at(b),1]);}
  for(const [b,d,m] of T.KNURR)brumm(kn,at(b),min(n,at(b+d)),m+12,1,false,z,SR);
  // Ein Brummton allein klingt nach Mensch: die Kehle rattert darüber, unregelmäßig um 27 Hz
  {let p=0,f=27,a=0,k=0;for(let i=0;i<n;i++){if(kn[i]===0)continue;if((p+=f/SR)>=1){p-=1;f=27*(1+.35*(z()-.5));}a+=.12*(z()*2-1-a);k=kn[i];kn[i]=tanh(2.2*(k*(.3+.95*exp(-p*3.4))+.5*abs(k)*a*3));}}
  T.HECHEL.forEach(([b,aus])=>hechel(laut,at(b),sek(.4),aus,(aus?1.7:1.35),z,SR));
  T.LEFZE.forEach(([b,v],i)=>lefze(laut,at(b),1.25*v,[150,118,170,132][i%4],z,SR));
  for(const [b,v,antwort] of T.BELL)bell(laut,at(b),antwort?1.75*v:1.45*v,z,SR,antwort&&b%1?1.12:1);
  for(const [b,d] of T.SCHLABBER){const s=new Float32Array(floor(sek(d)*SR)+800);schluerf(s,0,s.length-700,z,SR);const a=at(b);for(let i=0;i<s.length&&a+i<n;i++)laut[a+i]+=.42*s[i];}
  ruelps(laut,at(E.ruelps),sek(E.ruelpsDauer),z,SR);
  // Jaulen: genau auf dem Ton, eine große Bulldogge singt tiefer im Hals als ein Husky
  for(const [b,d,m] of T.JAUL)husky(ja,at(b),sek(d),m,'roo',1,z,SR);
  for(const [b,d,v] of T.SCHNARCH)schnarch(schn,at(b),sek(d),v,z,SR);
  furz(laut,at(E.furz),sek(E.furzDauer),z,SR);
  for(const b of T.HICKS)hicks(G,at(b),.4,z,SR);
  let l=0,t=0;const k=1-exp(-TAU*2400/SR);for(let i=0;i<n;i++){const f=h.luft(i);l+=k*(ja[i]-l);tief[i]+=.34*kn[i]*(.55+.45*f)+.5*K[i];t=.72*l+1.25*schn[i];laut[i]=laut[i]*(.62+.38*f)+t;}
  return{tief,laut,G,rufe:{H:T.maul().map(([a,b,w])=>[max(0,at(a))/SR,at(b)/SR,w])}};
 }
 self.AT3HUNDELAUT={spur,bell,hechel,lefze,tritt,ruelps,furz,hicks};
})();
