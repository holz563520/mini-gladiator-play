// NW217 Leviathan's Rib (Dreizack 6). Vorbild: ein aus einer Walrippe geschnitzter, der Rippe nach gebogener Speer von der Nordwestküste Amerikas, den Haida zugeschrieben, 1871–1920 (Science Museum Group A665082; das Museum setzt hinter „Speer“ selbst ein Fragezeichen). Der Dreizack, die gezahnten Zinken, die Goldringe und das Ungeheuer dazu sind erfunden: alles aus einem Stück Rippe, der Schaft folgt ihrer Biegung, hinten sitzt der Gelenkkopf.
AT3ARSENALBILD.neu('nw217',{
 satz:'The rest of him is still down there, looking for it.',
 spitze:52,
 flaechen:[[28,-19,24,36]],
 male(z,q){const R='#241a14',D='#a68a5e',M='#dccba0',H='#fff8dd',L='#efe2bd',T='#5d4530',G='#d9a036',C='#ffe9a0',g='#83541a';
  const k=(x,y)=>x+','+y,ast=(L0,zahn)=>{const m=new Map();for(const P of L0)for(let i=0;i<P.length-1;i++)for(let j=0;j<=20;j++){const t=j/20,a=P[i],b=P[i+1],cx=a[0]+(b[0]-a[0])*t,cy=a[1]+(b[1]-a[1])*t,r=a[2]+(b[2]-a[2])*t;for(let x=Math.floor(cx-4);x<=cx+4;x++)for(let y=Math.floor(cy-4);y<=cy+4;y++)if(x<52&&Math.hypot(x-cx,y-cy)<=r+.2)m.set(k(x,y),[x,y])}
   for(const[x,y]of zahn||[])m.set(k(x,y),[x,y]);
   for(const[x,y]of m.values())for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<52&&!m.has(k(x+a,y+b)))z.pix(x+a,y+b,R);
   for(const[x,y]of m.values()){const o=!m.has(k(x,y-1)),u=!m.has(k(x,y+1));z.pix(x,y,o?H:u?D:(x*7+y*11+99)%13===0?D:(x+y*3+60)%7===0?L:M)}};
  // Schaft: folgt der Rippe, vorn und hinten leicht nach oben gezogen; am Griff liegt er auf der Achse
  ast([[[-15,-3,1.5],[-10,-1,1.5],[-5,0,1.5],[5,0,1.5],[13,1,1.6],[20,1.2,1.8],[27,.4,2.2]]]);
  // Gelenkkopf mit offenem Mark
  z.poly([[-20,-5],[-18,-7],[-15,-6],[-14,-3],[-14,0],[-16,1],[-19,0],[-21,-2]],R);z.poly([[-19,-4],[-17,-6],[-15,-5],[-15,-1],[-17,0],[-19,-1]],M);z.line(-18,-5,-16,-5,H);z.pix(-19,-3,H);z.pix(-18,-2,T);z.pix(-17,-3,T);z.pix(-16,-1,D);z.pix(-17,-1,D);z.pix(-19,-1,D);
  // eingeritzte, geschwärzte Schuppen vor dem Griff
  for(const x of[11,14,17]){z.pix(x,0,T);z.pix(x+1,1,T);z.pix(x,2,T)}
  // Griff: Fischhaut, dunkel, mit Goldnägeln, zwischen zwei Goldringen
  z.rect(-7,-2,14,5,R);z.rect(-7,-1,14,3,'#4b5a5c');for(let x=-6;x<7;x+=2){z.pix(x,-1,'#7f9492');z.pix(x+1,1,'#2d3a3d')}for(const x of[-4,0,4])z.pix(x,0,C);
  // große Zinken: wie Rippen gebogen, die obere länger; innen Zähne
  ast([[[27,-1,1.9],[27.5,-7,2],[30.5,-13,1.9],[36,-16,1.7],[42,-16,1.3],[48,-13.5,.3]]],[[31,-9],[32,-9],[31,-10],[35,-13],[35,-12],[36,-13],[40,-13],[40,-12],[41,-13]]);
  ast([[[27,2,1.9],[28.5,7,1.9],[32,11,1.7],[37,12.5,1.4],[43,11,.3]]],[[32,7],[32,8],[33,8],[37,9],[37,10],[38,10]]);
  // Mitte: gerade Harpune mit Widerhaken
  ast([[[27,0,2],[34,-.2,1.7],[42,0,1.5],[47,0,1.1],[51,0,.3]]],[[41,-2],[40,-3],[39,-4],[40,-2],[44,2],[43,3],[42,4],[43,2]]);z.line(33,0,46,0,D);
  // Goldringe: Griff, Hals und an den Wurzeln der Zinken
  const ring=(x,y,h)=>{z.rect(x-1,y-h-1,4,2*h+3,R);z.rect(x,y-h,2,2*h+1,G);z.rect(x,y-h,2,1,C);z.rect(x,y+h,2,1,g)};ring(-9,0,2);ring(7,0,2);ring(20,1,2);ring(24,1,3);
  z.poly([[25,-8],[30,-8],[30,-5],[25,-5]],R);z.rect(26,-7,4,2,G);z.pix(26,-7,C);z.pix(27,-7,C);z.pix(29,-6,g);z.poly([[26,5],[31,5],[31,8],[26,8]],R);z.rect(27,6,4,2,G);z.pix(27,6,C);z.pix(30,7,g)}
});
