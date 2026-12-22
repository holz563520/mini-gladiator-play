// NB023 Fluted Fall (Metall 4+): Riefelharnisch-Art: gefächerte Riefen über zwei weite Reifen, lange geriefelte Hüftplatten, gedrehter Goldrand.
AT3ARSENALBILD.neu('nb023',{
 satz:'Folded by hand. The hand is included.',
 deckt:true,
 guertel(z,q,back){const f=z.f,p=z.p,W='#ffffff',H=p.hell(f.met,.45),D=p.tief(f.met,.25),DD=p.tief(f.met,.48),R=[H,f.met,DD,f.met];
  const platte=(i,x0)=>{z.teil('platte',i,-24);const Z=[7,7,7,7,7,7,7,7,7,7,5,3];Z.forEach((b,j)=>z.r(x0+(7-b)/2-1,-25+j,b+2,2,f.k));
   Z.forEach((b,j)=>{for(let c=0;c<b;c++){const x=(7-b)/2+c;z.r(x0+x,-25+j,1,1,c===0||c===b-1||j===Z.length-1||j===9&&(x===1||x===5)?f.bes:[0,H,DD,W,DD,H,0][x]||f.met)}});z.r(x0,-25,1,9,f.besh)};
  platte(0,-13);platte(1,6);
  z.teil('band');
  // glockig ausgestellt: jede Zeile etwas weiter, die Riefen fächern mit
  for(let j=0;j<12;j++){const w=10+Math.floor(j/4);z.r(-w-1,-33+j,2*w+2,1,f.k);for(let x=-w;x<w;x++){const u=Math.floor((x+.5)*10/w+20)%4;z.r(x,-33+j,1,1,j===5||j===11?DD:j===6?p.hell(R[u],.35):R[u])}}
  // Saum aus kleinen Bögen
  for(let x=-12;x<12;x+=4){z.r(x-1,-22,6,2,f.k);z.r(x,-22,4,1,f.bes);z.r(x+1,-21,2,1,f.besd)}
  // gedrehte Goldwulst oben
  z.r(-11,-36,22,4,f.k);for(let x=-10;x<10;x++){z.r(x,-35,1,1,x&1?f.bes:f.besh);z.r(x,-34,1,1,x&1?f.besd:f.bes)}
  if(back)return;
  p.karte(z,-3,-36,['..hh..','.hbbh.','hbggbd','hbggbd','.bbdd.','..dd..'],{h:f.besh,b:f.bes,d:f.besd,g:H},f.k)}
});
