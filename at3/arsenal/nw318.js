// NW318 Forge God's Net (Netz 6+). Nach der Sage im 8. Gesang der Odyssee: Der Schmiedegott hängt ein unsichtbar feines, unzerreißbares Netz über sein Bett, so dünn wie Spinnweben, und fängt darin seine Frau mit dem Kriegsgott; bei Ovid sind es feinste Bronzeglieder. Aussehen erfunden: gespannte Bronzefäden, die sich zu einem vierzackigen Stern mit eingezogenen Seiten legen, an den Spitzen kleine Schmiedehämmer, in der Mitte ein noch glühender Ring.
AT3ARSENALBILD.neu('nw318',{
 satz:'Made to catch a cheating wife. It has been busy since.',
 spitze:41,
 flaechen:[[-14,-30,55,61]],
 male(z,q){const n=Math.round,X=9,R='#1f120a',S='#6e3d16',G='#b0702a',c='#e3a54a',C='#ffe7a8',N=5,LX=26,LY=24,
   lin=(a,b,f)=>{const m=Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1])))||1;for(let i=0;i<=m;i++)f(n(a[0]+(b[0]-a[0])*i/m),n(a[1]+(b[1]-a[1])*i/m),i)};
  // gerade Fäden von Achse zu Achse: Aus ihnen entsteht die eingezogene Kante von selbst; Schatten einen Punkt tiefer, damit das Netz auf Sand steht
  const F=[];for(const s of[-1,1])for(const o of[-1,1])for(let i=1;i<=N;i++)F.push([[X+s*LX*i/N,0],[X,o*LY*(N+1-i)/N],i,s,o]);
  for(const[a,b,,s,o]of F)lin(a,b,(x,y,k)=>{if(k%5<4)z.pix(x+s,y+o,'#2a180c70')});
  
  for(const[a,b,i,s,o]of F)lin(a,b,(x,y,k)=>z.pix(x,y,o<0?(i%2?C:c):i%2?c:G));
  lin([X-LX,0],[X+LX,0],(x,y,k)=>z.pix(x,y,k%3?G:C));lin([X,-LY],[X,LY],(x,y,k)=>z.pix(x,y,k%3?G:C));
  // Nieten an den Achsen
  for(let i=2;i<N;i++)for(const s of[-1,1]){z.pix(X+n(s*LX*i/N),0,'#ffffff');z.pix(X,n(s*LY*i/N),'#ffffff')}
  // Mitte: glühender Ring
  for(const[x,y]of[[-1,-3],[0,-3],[1,-3],[2,-2],[3,-1],[3,0],[3,1],[2,2],[1,3],[0,3],[-1,3],[-2,2],[-3,1],[-3,0],[-3,-1],[-2,-2]])z.pix(X+x,y,y<0?'#ffd06a':'#f0702a');for(const[x,y]of[[0,0],[1,0],[0,1],[-1,0],[0,-1]])z.pix(X+x,y,x||y?'#c8401c':'#fff3c0');
  // Schmiedehämmer an drei Spitzen: Stiel zeigt zur Mitte, Kopf quer nach außen
  const hammer=(x,y,dx,dy)=>{const p=(u,v,f,g)=>{const a=x+dx*u-dy*v,b=y+dy*u+dx*v;z.pix(a,b,f)};for(let u=-2;u<=5;u++)for(let v=-4;v<=4;v++){const st=u<3&&Math.abs(v)<=1,ko=u>=1&&Math.abs(v)<=(u>1&&u<5?4:3);if(st||ko)p(u,v,R)}
    for(let u=-2;u<2;u++)p(u,0,'#8b5a2e');for(let u=2;u<=4;u++)for(let v=-3;v<=3;v++){const l=dx?(v*dx<-1):(u*dy<0?u>3:u<3);p(u,v,Math.abs(v)===3?'#dfe7ea':l?'#a9b6bd':u===3&&!v?C:'#6d7b84')}};
  hammer(X+LX,0,1,0);hammer(X,-LY,0,-1);hammer(X,LY,0,1);
  // hinten: Griff, ein Zangenschenkel mit Leder, daran läuft das Zugseil ein
  z.rect(-20,-2,8,5,R);z.rect(-19,-1,6,3,'#4a2c1d');z.line(-19,-1,-14,-1,'#8a5a3a');for(const x of[-18,-15])z.pix(x,1,'#24130b');z.rect(-14,-3,3,7,R);z.rect(-13,-2,1,5,c);z.pix(-13,-2,C);z.pix(-13,2,S);z.rect(-22,-3,3,7,R);z.rect(-21,-2,1,5,c);z.pix(-21,-2,C);z.pix(-21,2,S)}
});
