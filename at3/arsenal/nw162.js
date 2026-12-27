// NW162 Anchor Stone (Hammer 0+). Vorbild: durchbohrte Ankersteine der Bronzezeit im östlichen Mittelmeer: flache Platte, oben schmal mit dem Loch für das Seil, unten breit, in zwei kleineren Löchern stecken angespitzte Pflöcke, die sich in den Meeresboden krallen. Hier steckt im Seilloch ein Knüppel als Stiel: Er geht vorn hinein, hinter dem Stein weiter und schaut rechts wieder heraus. Seepocken, Algen und ein Rest vom Ankertau.
AT3ARSENALBILD.neu('nw162',{
 satz:'It once held a whole ship down. You are lighter.',
 spitze:40,
 flaechen:[[18,5,21,16]],
 male(z,q){const R='#23211f',M='#9a9688',L='#b9b5a4',H='#dcd9c8',D='#706d63',X='#4c4a44',W='#8d6641',V='#bd9161',S='#5f4229',T='#d2b981',N='#927746',A='#5f7a48',a='#87a05c',B='#f0eee2',kreis=(cx,cy,r,c)=>{for(let y=Math.ceil(-r);y<=r;y++)for(let x=Math.ceil(-r);x<=r;x++)if(x*x+y*y<=r*r)z.pix(cx+x,cy+y,c)};
  // Stiel hinter dem Stein: schaut rechts heraus, das Ende rund geschlagen
  z.poly([[34,-2],[39,-2],[40,-1],[40,2],[39,3],[34,3]],R);z.rect(34,-1,6,3,W);z.line(34,-1,38,-1,V);z.line(34,1,39,1,S);z.pix(39,0,V);
  // Steinplatte: oben schmal, unten breit, Ecken rund gescheuert, unten rechts ein Stück ab
  z.poly([[27,-9],[32,-9],[35,-7],[36,-3],[36,2],[38,9],[38,12],[36,13],[36,15],[33,16],[22,16],[19,14],[18,11],[21,3],[22,-3],[23,-7]],R);
  z.poly([[27,-8],[32,-8],[34,-6],[35,-2],[35,3],[37,9],[37,11],[35,12],[35,14],[33,15],[22,15],[20,13],[19,11],[22,3],[23,-3],[24,-6]],M);
  // Licht links oben, Schatten rechts unten, grob gepickte Fläche
  z.line(27,-8,31,-8,H);z.line(26,-7,24,-5,H);z.line(23,-4,22,3,L);z.line(21,5,20,10,L);z.line(24,-4,23,3,L);z.line(34,-5,34,3,D);z.line(35,4,36,10,D);z.line(35,5,35,10,D);z.line(23,14,33,14,D);z.line(22,13,33,13,D);
  z.poly([[24,3],[29,3],[29,9],[22,9]],L);z.poly([[32,4],[35,4],[36,10],[33,10]],D);
  for(const [x,y] of [[31,-6],[25,5],[30,7],[28,12],[35,12]])z.pix(x,y,D);
  z.line(29,14,30,12,X);z.pix(29,11,X);
  // Seilloch, ausgescheuert; der Stiel verschwindet darin
  kreis(30,0,3.4,R);kreis(30,0,2.4,X);z.line(29,3,32,3,H);
  // Knüppel als Stiel, vor dem Stein: Astnarben, hinten stumpf gehackt
  z.poly([[-15,-1],[-14,-2],[30,-2],[31,-1],[31,2],[30,3],[-13,3],[-15,2]],R);z.rect(-14,-1,44,3,W);z.line(-13,-1,29,-1,V);z.line(-13,1,29,1,S);z.pix(-14,0,V);z.pix(-14,1,V);
  z.rect(30,-1,1,3,S);for(const x of [9,18]){z.pix(x,0,R);z.pix(x+1,0,S);z.pix(x-1,-1,S)}z.line(12,0,15,0,S);
  // Griff mit altem Tau umwickelt
  z.rect(-7,-2,13,5,R);z.rect(-7,-1,13,3,N);for(let x=-6;x<6;x+=2)z.line(x,1,x+1,-1,T);
  // Rest vom Ankertau: um Stein und Stiel gebunden, loses Ende
  z.rect(25,-9,4,13,R);z.rect(26,-8,2,11,N);for(let y=-8;y<3;y+=2)z.pix(26+(y%4?1:0),y,T);z.line(25,3,22,7,R);z.line(26,3,23,7,T);z.line(27,4,24,8,R);z.pix(23,8,N);z.pix(22,8,R);
  // Algen und Seepocken
  for(const [x,y] of [[20,12],[21,13],[22,14],[23,14],[21,12],[24,14],[34,11],[35,10]])z.pix(x,y,A);for(const [x,y] of [[21,11],[22,13],[34,10]])z.pix(x,y,a);
  for(const [x,y] of [[21,8],[34,4]]){z.pix(x,y,B);z.pix(x+1,y,X)}
  // zwei angespitzte Pflöcke in ihren Löchern
  for(const [x,s] of [[24,-1],[32,1]]){kreis(x+.5|0,9,2.3,R);z.poly([[x-1,9],[x+3,9],[x+3+s,16],[x+1+s*2,21],[x+s*2,21],[x-1+s,16]],R);z.poly([[x,9],[x+2,9],[x+2+s,16],[x+1+s,18],[x+s,18],[x+s,16]],W);z.line(x,9,x+s,16,V);z.line(x+s,17,x+s*2,20,H)}}
});
