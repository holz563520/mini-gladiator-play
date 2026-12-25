// NW090 Tomahawk Pipe (Axt 3). Vorbild: Pfeifentomahawk, östliches Nordamerika, 2. Hälfte 18. Jh.: geschmiedeter Eisenkopf mit Stahlschneide, im Nacken ein urnenförmiger Pfeifenkopf auf schmalem Hals, hohler Stiel aus geflammtem Ahorn mit Messingnägeln, Silberband und Mundstück; Halbmond aus Messing in der Klinge. Aus dem Pfeifenkopf steigt ein wenig Rauch, immer nach oben, egal wie die Axt gehalten wird.
AT3ARSENALBILD.neu('nw090',{
 satz:'Peace at one end, war at the other. Mind the handover.',
 spitze:32,
 flaechen:[[17,8,15,12]],
 male(z,q){const R='#211e1c',M='#7b868b',L='#a7b3b7',H='#eff5f3',D='#4c575d',W='#b0713a',V='#d69a58',X='#7d4a24',G='#d8ab4c',g='#94692a',S='#cdd6d8',s='#87959a',F='#e8622c',f='#ffc35a';
  // Stiel: hohl, geflammter Ahorn, hinten zum Mundstück verjüngt
  z.poly([[-21,-1],[-17,-2],[31,-2],[31,3],[-17,3],[-21,2]],R);z.rect(-20,0,3,1,S);z.rect(-17,-1,2,3,S);z.pix(-17,1,s);z.pix(-16,1,s);
  z.rect(-15,-1,45,3,W);z.line(-15,-1,29,-1,V);z.line(-15,1,29,1,X);for(let x=-13;x<19;x+=4){z.pix(x,0,X);z.pix(x+1,0,V);z.pix(x+1,1,W)}
  for(let x=-11;x<-3;x+=3)z.pix(x,0,G);for(let x=7;x<16;x+=3)z.pix(x,0,G);z.rect(17,-1,2,3,S);z.pix(17,1,s);z.pix(18,1,s);
  // Klinge: schmaler Hals, fächert sich weit zur runden Schneide auf
  z.poly([[21,3],[28,3],[28,7],[29,11],[32,15],[32,17],[29,19],[25,20],[20,19],[16,17],[15,15],[19,11],[21,7]],R);
  z.poly([[22,3],[27,3],[27,7],[28,11],[31,15],[31,17],[28,18],[25,19],[20,18],[17,16],[16,15],[20,11],[22,7]],M);
  z.line(22,4,22,7,L);z.line(21,9,17,14,L);z.line(26,4,26,8,D);z.line(27,10,29,13,D);
  z.line(16,15,20,17,H);z.line(20,17,25,18,H);z.line(25,18,28,17,H);z.line(28,17,30,16,H);z.line(19,15,22,16,L);z.line(22,16,27,16,L);
  // Halbmond aus Messing
  z.line(22,11,22,13,g);z.line(23,10,23,14,G);z.pix(24,9,G);z.pix(24,14,G);z.pix(25,9,G);z.pix(25,14,g);
  // Pfeifenkopf: dünner Hals, Wulst, runder Becher mit schmalem Rand, oben offen
  z.rect(23,-8,4,6,R);z.rect(22,-6,6,3,R);z.rect(24,-8,2,6,M);z.rect(23,-5,4,1,G);z.pix(26,-5,g);
  z.poly([[23,-7],[21,-9],[21,-13],[20,-13],[20,-16],[30,-16],[30,-13],[29,-13],[29,-9],[27,-7]],R);
  z.poly([[24,-8],[22,-9],[22,-13],[28,-13],[28,-9],[26,-8]],M);z.line(22,-13,22,-10,H);z.line(23,-13,23,-9,L);z.line(27,-13,27,-10,D);z.rect(24,-11,3,1,L);
  z.rect(21,-14,8,1,L);z.pix(21,-14,H);z.pix(28,-14,D);z.rect(22,-15,6,1,'#5a2016');z.rect(23,-15,4,1,F);z.pix(24,-15,f);z.pix(25,-15,f);
  // Auge: flach, der Stiel schaut vorn heraus
  z.rect(20,-3,9,7,R);z.rect(21,-2,7,5,M);z.rect(21,-2,7,1,H);z.rect(21,-1,1,4,L);z.rect(27,-1,1,4,D);z.rect(21,2,7,1,D);z.rect(23,0,3,1,D);z.pix(24,0,g)},
 // Rauch: drei Wölkchen, die in Weltrichtung nach oben ziehen
 lebt(c,t,p){const a=p.angle||0,k=Math.cos(a),n=Math.sin(a);
  for(let i=0;i<3;i++){const u=(t*.32+i/3+.1)%1,w=Math.round(Math.sin(u*5+i*1.7)*(1+u*2)),h=-1-Math.round(u*12),x=Math.round(24.5+w*k+h*n),y=Math.round(-15-w*n+h*k),g=u<.35?2:3;
   c.globalAlpha=u<.6?.85:(1-u)*2.1;c.fillStyle='#cfcac0';c.fillRect(x-1,y-1,g,g);c.fillStyle='#f6f3ec';c.fillRect(x-1,y-1,g-1,g-1)}
  c.globalAlpha=1}
});
