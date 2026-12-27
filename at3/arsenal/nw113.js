// NW113 Amazon's Pelta (Doppelaxt 4). Vorbild: Amazonen auf attischen Vasen, 6.–5. Jh. v. Chr. (u. a. Met-Hydria 247352: Iole mit Pelta und Streitaxt): Jedes Blatt hat die Form der Pelta, des Halbmondschilds mit zwei Buchten und Mittelspitze; bemalt wie eine Vase: schwarzer Glanzton, darauf ein tonrotes Auge, Mäander auf der Bronzehülse.
AT3ARSENALBILD.neu('nw113',{
 satz:'A shield with an edge. Hide behind it, but not too closely.',
 spitze:36,
 flaechen:[[8,13,28,10],[8,-22,28,10]],
 male(z,q){const R='#17130f',W='#a5532e',V='#d27a47',X='#6e321a',G='#c8923a',C='#f6d584',S='#825720',H='#f5faf6',L='#c2cfcf',M='#8e9b9d',K='#2b2523',k='#4a413d',T='#d2703a',t='#f0a068',w='#f4ead2';
  // Stiel: tonrot gestrichen, schwarze Bänder, Knauf und Kopf aus Bronze
  z.rect(-13,-2,46,5,R);z.rect(-12,-1,44,3,W);z.line(-12,-1,31,-1,V);z.line(-12,1,31,1,X);for(const x of[9,12]){z.rect(x,-1,2,3,K);z.pix(x,-1,k)}
  z.poly([[-18,-1],[-16,-3],[-13,-3],[-12,-2],[-12,3],[-13,4],[-16,4],[-18,2]],R);z.rect(-16,-2,3,5,G);z.rect(-17,-1,1,3,G);z.line(-16,-2,-14,-2,C);z.pix(-17,-1,C);z.line(-16,2,-14,2,S);
  // Griff: schwarzes Leder über Kreuz geschnürt
  z.rect(-7,-2,13,5,R);z.rect(-6,-1,11,3,K);for(let x=-6;x<5;x+=4){z.line(x,1,x+2,-1,t);z.pix(x+3,0,T);z.pix(x+1,0,k)}
  // Peltablatt: Halbmond weit vom Stiel, oben zwei runde Buchten, dazwischen der Hals; f = Abstand vom Rand der Schneide
  const f=(x,y)=>1-Math.hypot((x-22)/13.4,(y-9)/12.9),da=(x,y)=>y>=3&&(y>7||Math.abs(x-22)<2.6)&&f(x,y)>=0&&Math.hypot(x-15.2,y-8.4)>4.4&&Math.hypot(x-28.8,y-8.4)>4.4;
  for(const s of[1,-1]){const o=s<0,p=(x,y,c)=>z.pix(x,s*y,c);
   for(let y=3;y<23;y++)for(let x=7;x<38;x++)if(da(x,y)){
    let rand=false;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(!da(x+a,y+b)){rand=true;p(x+a,y+b,R)}
    const e=f(x,y);p(x,y,y>9&&e<.17?(e<.085?H:o?L:M):y<10&&(x<12||x>32)?(o?L:M):rand?(o?C:G):e<.25&&y>9?S:K)}
   // Auge auf dem Glanzton: tonrot, weißer Augapfel, schwarze Pupille
   for(const[y,a,b]of[[13,20,24],[14,17,27],[15,16,28],[16,19,25]])for(let x=a;x<=b;x++)p(x,y,o?t:T);
   for(let y=13;y<17;y++)for(let x=20;x<25;x++)if(y<16||x>20&&x<24)p(x,y,w);z.rect(21,o?-15:13,3,3,K);p(21,o?15:13,w);
   // Bronzegrat am Hals
   for(let y=4;y<11;y++){p(21,y,o?C:G);p(22,y,o?G:S)}}
  // eine Scharte
  z.loch(27,20,2,1);z.pix(27,19,R);z.pix(28,19,R);
  // Haus: Bronzehülse mit Wulst
  z.rect(16,-4,13,9,R);z.rect(17,-3,11,7,G);z.line(17,-3,27,-3,C);z.line(17,3,27,3,S);for(const x of[17,27]){z.rect(x,-3,1,7,S);z.pix(x,-3,C)}
  // Mäander auf der Hülse
  for(const[x,y]of[[19,1],[19,0],[19,-1],[20,-1],[21,-1],[21,0],[23,1],[23,0],[23,-1],[24,-1],[25,-1],[25,0],[20,1],[24,1]])z.pix(x,y,K);
  z.rect(30,-3,3,7,R);z.rect(30,-2,2,5,G);z.pix(30,-2,C);z.pix(31,-2,C);z.rect(30,2,2,1,S)}
});
