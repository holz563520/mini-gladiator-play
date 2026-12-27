// NW137 Hercules in Bronze (Keule 6). Vorbild: die Astkeule des Hercules, wie sie römische Bronzestatuen tragen (vergoldete Bronze vom Forum Boarium, Konservatorenpalast Rom; Cleveland Museum of Art 1987.2): kegelförmiger Ast mit abgesägten Zweigstümpfen, zum Ende hin dick, grün angelaufen, Reste der Vergoldung auf den Kanten. Als eigene Waffe ist sie erfunden: Sie ist einer Statue aus der Hand gebrochen, darum das zackige Ende.
AT3ARSENALBILD.neu('nw137',{
 satz:'Broken off a statue. The statue is still looking.',
 spitze:29,
 flaechen:[[7,-11,22,23]],
 male(z,q){const R='#13110c',P=['#2e1c10','#533016','#80501f','#a8722f','#cd994d','#f0d088'],G=['#1d4a40','#377b69','#72b89f'];
  const r=x=>x<-9?2.4:x<3?1.5:x<24?1.5+(x-3)*.245:Math.sqrt(Math.max(0,1-((x-23.5)/4.6)**2))*6.6;
  const innen=(x,y)=>x>=-13&&x<28&&Math.abs(y)<=r(x)&&!(x===-13&&(y===-1||y===2))&&!(x===-12&&y===0);
  for(let x=-14;x<29;x++)for(let y=-9;y<10;y++)if(!innen(x,y)&&(innen(x+1,y)||innen(x-1,y)||innen(x,y+1)||innen(x,y-1)))z.pix(x,y,R);
  // Rinde: Längsfurchen, die sich um den Ast drehen; in den Furchen Grünspan, auf den Kanten Gold
  for(let x=-13;x<28;x++)for(let y=-8;y<9;y++){if(!innen(x,y))continue;const w=Math.asin(Math.max(-1,Math.min(1,y/(r(x)+.3)))),f=Math.sin(w*5+x*.32),i=Math.round(2.7-w*1.7+(f>.55?.9:0));
   z.pix(x,y,x>2&&f<-.4?G[w<-.4?2:w<.5?1:0]:P[Math.max(0,Math.min(4,i))])}
  // Griff: glatt gerieben, zwei gegossene Ringe
  for(const x of[-9,3]){z.line(x,-2,x,2,R);z.line(x+1,-1,x+1,1,P[4]);z.pix(x+1,1,P[1])}for(let x=-7;x<3;x++){z.pix(x,-1,x%3?P[4]:P[3]);z.pix(x,0,P[2]);z.pix(x,1,x%3?P[1]:G[1])}
  // Abgesägte Zweige: am Rand stehen sie ab, vorn sieht man auf die Schnittfläche mit Jahresringen
  for(const[x,s,h]of[[9,-1,3],[14,1,3],[19,-1,3],[24,1,2]]){const y=s*Math.round(r(x));z.poly([[x-3,y],[x-2,y+s*h],[x+2,y+s*(h+1)],[x+3,y]],R);z.rect(x-1,s<0?y-h+1:y-1,3,h+1,P[2]);z.line(x-1,y,x-1,y+s*(h-1),P[3]);z.line(x-1,y+s*(h-1),x+1,y+s*(h-1),s<0?P[5]:P[3]);z.pix(x+1,y,G[1])}
  for(const[x,y]of[[13,-2],[21,2]]){for(let v=-2;v<3;v++)for(let u=-2;u<3;u++)if(u*u+v*v<6)z.pix(x+u,y+v,u*u+v*v>3?(u+v<0?P[0]:R):P[4]);z.pix(x,y,P[1]);z.pix(x-1,y-1,P[5])}
  // Glanz auf dem dicken Ende
  z.line(17,-4,20,-4,P[5]);z.pix(25,-4,P[5]);z.pix(26,-3,P[4])}
});
