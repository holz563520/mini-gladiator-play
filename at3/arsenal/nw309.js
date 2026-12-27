// NW309 Hook Net (Netz 2+). Vorbild: römische Angelhaken aus Bronze und Eisen, vom Schenkel bis zur Spitze rund gebogen, mit Widerhaken und breit geklopftem Ende zum Anbinden; hier an ein quadratisches Hanfnetz geknüpft, das an einer Ecke gehalten wird: am Rand stehen große Haken ab, innen sitzt an jedem dritten Knoten ein kleiner.
AT3ARSENALBILD.neu('nw309',{
 satz:'Catch and release, minus the release.',
 spitze:37,
 flaechen:[[-8,-28,45,57]],
 male(z,q){const R='#231c16',S='#b08d55',H='#dcc189',D='#745730',E='#7b8a92',K='#e9f2f3',X='#2a3237',T='#a3382b',N=5;
  // Knoten: Quadratnetz auf der Spitze, die Ecke in der Hand, nach unten hängt es etwas durch
  const P=(u,v)=>{const s=u+v,d=v-u;return[Math.round(-8+s*4),Math.round(d*4.2+Math.sin(s*.9+d*.5)*.9)]},seil=(a,b,c)=>z.line(a[0],a[1],b[0],b[1],c);
  // Halteseil hinten: gedreht, läuft offen aus
  z.poly([[-20,1],[-17,-2],[-7,-2],[-7,3],[-16,3],[-20,6],[-22,5]],R);z.line(-18,0,-8,0,S);z.line(-17,-1,-8,-1,H);z.line(-18,1,-8,1,D);for(let x=-16;x<-8;x+=3)z.pix(x,0,D);z.line(-21,4,-18,1,S);
  // Maschen innen
  for(let u=0;u<=N;u++)for(let v=0;v<=N;v++){if(u<N&&v>0&&v<N)seil(P(u,v),P(u+1,v),(u+v)%2?S:D);if(v<N&&u>0&&u<N)seil(P(u,v),P(u,v+1),(u+v)%2?D:S)}
  // Randseil: dunkel unterlegt, doppelt so dick
  const rand=[];for(let i=0;i<N;i++)rand.push([P(i,0),P(i+1,0)],[P(N,i),P(N,i+1)],[P(0,i),P(0,i+1)],[P(i,N),P(i+1,N)]);
  for(const [a,b] of rand)for(const [x,y] of [[-1,0],[1,0],[0,-1],[0,1]])z.line(a[0]+x,a[1]+y,b[0]+x,b[1]+y,R);
  rand.forEach(([a,b],i)=>{seil(a,b,S);z.pix((a[0]+b[0])/2,(a[1]+b[1])/2,H)});
  // Haken: Schenkel vom Knoten weg, unten rund zurück, Spitze mit Widerhaken; s = ob nach oben (-1) oder unten (1)
  const gross=(x,y,s)=>{const p=[[0,1],[0,2],[0,3],[0,4],[1,5],[2,6],[3,6],[4,5],[4,4],[4,3],[3,4]];for(const [a,b] of p)z.rect(x+a-1,y+s*b-1,3,3,R);p.forEach(([a,b],i)=>z.pix(x+a,y+s*b,i<4||i>7?K:E));z.pix(x,y+s,T);z.pix(x-1,y+s,T)};
  const klein=(x,y)=>{for(const [a,b] of [[0,1],[0,2],[1,3],[2,2]])z.rect(x+a,y+b,2,2,R);z.pix(x,y+1,K);z.pix(x,y+2,E);z.pix(x+1,y+3,E);z.pix(x+2,y+2,K)};
  for(let u=1;u<N;u++)for(let v=1;v<N;v++){const p=P(u,v);z.pix(p[0],p[1],H);if((u+2*v)%3===0){klein(p[0],p[1]);z.pix(p[0],p[1],T)}}
  for(const [u,v] of [[2,0],[5,0],[5,2]])gross(...P(u,v),-1);
  for(const [u,v] of [[0,2],[0,5],[2,5]])gross(...P(u,v),1);
  // vorderste Ecke: der größte Haken zeigt nach vorn
  const [x,y]=P(5,5);for(const [a,b] of [[1,0],[2,0],[3,1],[4,2],[4,3],[3,4],[2,4]])z.rect(x+a-1,y+b-1,3,3,R);for(const [a,b,c] of [[1,0,T],[2,0,K],[3,1,K],[4,2,K],[4,3,E],[3,4,E],[2,4,K]])z.pix(x+a,y+b,c);
  // Bindung an der Handecke
  z.rect(-9,-3,4,7,R);z.rect(-8,-2,2,5,T);z.pix(-8,-2,'#d2604c')}
});
