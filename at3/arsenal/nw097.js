// NW097 Tabar of Two Moons (Axt 6). Vorbild: indische Prunkäxte (Tabar) des 18./19. Jh. mit zwei Halbmondklingen und Goldeinlagen in Koftgari (Worcester Art Museum) und solche, bei denen sich der Knauf abziehen lässt und einen Dolch aus dem hohlen Stiel holt (Victoria and Albert Museum O84432, Otago Museum D24.2284). Hier beides in einem Stück; dass der hintere Mond kleiner ist und der Dolch ein wenig herausschaut, ist erfunden.
AT3ARSENALBILD.neu('nw097',{
 satz:'Two moons up front, one small surprise in the handle.',
 spitze:32,
 flaechen:[[8,17,25,10],[11,-19,18,5]],
 male(z,q){const R='#0f1218',E='#2a3748',e='#41566c',D='#1b2430',L='#b9c8d0',H='#ffffff',G='#e2a93f',N='#fff0b0',g='#93611f',S='#a9b7bf',T='#1f6a68',t='#58b3a6';
  // Monde: Außenkreis minus Innenkreis; außen Kontur und blanke Schneide, innen blauer Stahl mit Goldranke
  const mond=(cx,cy,r,iy,ir,s)=>{for(let y=cy-r-1;y<=cy+r+1;y++)for(let x=cx-r-1;x<=cx+r+1;x++){const a=Math.hypot(x-cx,y-cy),b=Math.hypot(x-cx,y-iy);if(a>r+.3||b<ir-.3)continue;const f=r-a,i=b-ir;z.pix(x,y,f<.7||i<.7?R:f<1.7?H:f<2.6?L:i<1.7?e:E)}};
  mond(20,14,11,9,9);mond(20,-10,8,-6,6);
  z.line(11,14,12,16,G);for(const[x,y]of[[13,18],[15,19],[17,21],[19,20],[21,20],[23,21],[25,19],[27,18]])z.pix(x,y,G);for(const[x,y]of[[14,19],[16,20],[18,20],[22,20],[24,20],[26,19]])z.pix(x,y,N);z.line(29,14,28,16,G);
  z.pix(20,21,N);z.pix(20,20,G);for(const x of[16,18,22,24])z.pix(x,x%4===0?-14:-15,G);z.pix(20,-15,N);z.pix(20,-14,G);
  // Hälse: schlank, je mit goldenem Knoten
  z.poly([[16,3],[24,3],[22,8],[22,14],[24,19],[16,19],[18,14],[18,8]],R);z.poly([[17,3],[23,3],[21,8],[21,14],[23,18],[17,18],[19,14],[19,8]],E);z.line(19,8,19,14,e);z.rect(17,9,7,4,R);z.rect(18,10,5,2,G);z.line(18,10,22,10,N);z.pix(20,16,G);z.pix(19,17,G);z.pix(21,17,G);
  z.rect(17,-13,7,10,R);z.rect(18,-13,5,10,E);z.line(18,-12,18,-4,e);z.rect(17,-9,7,4,R);z.rect(18,-8,5,2,G);z.line(18,-8,22,-8,N);
  // Stiel: hohler Stahl mit Goldspirale
  z.rect(-13,-2,44,5,R);z.rect(-12,-1,42,3,E);z.line(-12,-1,29,-1,e);z.line(-12,1,29,1,D);for(let x=2;x<16;x+=4){z.pix(x,1,g);z.pix(x+1,0,G);z.pix(x+2,-1,N);z.pix(x+3,0,G)}
  // Griff: grüner Samt mit Goldnägeln, Mündung für den Dolch
  z.rect(-9,-1,10,3,T);z.line(-9,-1,0,-1,t);z.line(-9,1,0,1,'#123f42');for(let x=-7;x<0;x+=3)z.pix(x,0,N);z.rect(0,-2,2,5,G);z.pix(0,-2,N);z.pix(0,2,g);z.rect(-12,-3,3,7,R);z.rect(-11,-2,2,5,G);z.line(-11,-2,-10,-2,N);z.line(-11,2,-10,2,g);
  // Dolch: ein Fingerbreit blanke Klinge, Stichblatt, Zwiebelknauf
  z.rect(-15,-1,4,3,R);z.line(-15,0,-12,0,H);z.rect(-17,-3,3,7,R);z.rect(-16,-2,1,5,G);z.pix(-16,-2,N);
  z.poly([[-24,0],[-22,-2],[-20,-3],[-17,-2],[-17,3],[-20,4],[-22,3],[-24,1]],R);z.rect(-21,-1,5,3,G);z.line(-21,-1,-18,-1,N);z.line(-20,2,-18,2,g);z.pix(-19,-2,G);z.pix(-19,0,'#b8322a');z.pix(-22,0,G);z.pix(-23,0,N);
  // Haus: Goldblech mit Stern, Kappe
  z.rect(15,-4,11,9,R);z.rect(16,-3,9,7,G);z.line(16,-3,24,-3,N);z.line(16,3,24,3,g);for(let i=-2;i<3;i++)z.rect(20-2+Math.abs(i),i,5-2*Math.abs(i),1,D);z.line(20,-1,20,1,'#b8322a');z.line(19,0,21,0,'#b8322a');z.pix(20,0,'#f08a70');z.pix(17,-1,N);z.pix(23,1,g);
  z.rect(29,-2,3,5,R);z.rect(28,-1,3,3,G);z.line(28,-1,30,-1,N);z.line(28,1,30,1,g)}
});
