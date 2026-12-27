// NW279 Comet (Wurfspeer 6++). Vorbild fürs Material: Lanzen und Harpunen der Inughuit in Grönland mit Spitzen aus dem Eisen des Cape-York-Meteoriten (British Museum); angeätzt zeigt solches Eisen gekreuzte Streifen (Widmanstätten-Muster). Erfunden sind die Form als Komet mit drei Schweifen aus Silber, der helle Schliff am Rand, der nachtblaue Schaft mit Sternen und der rohe Meteoritenbrocken am Fuß.
AT3ARSENALBILD.neu('nw279',{
 satz:'It fell from the sky once. It has been practicing since.',
 spitze:43,
 flaechen:[[27,-6,16,13]],
 male(z,q){const R='#0b0e18',W='#1d2850',V='#4a63a8',X='#111833',I='#46505f',i='#6f7d90',D='#2a313d',H='#ffffff',L='#cfe6f5',S='#a9c0d6',s='#5f7a99',G='#f2c65a',N='#fff6cf',F='#ff9a3c';
  // Schaft: nachtblau lackiert, silberne Sterne
  z.rect(-17,-2,42,5,R);z.rect(-16,-1,40,3,W);z.line(-16,-1,23,-1,V);z.line(-16,1,23,1,X);for(const[x,y]of[[-13,0],[-10,1],[10,1],[12,0]])z.pix(x,y,L);z.pix(-11,-1,H);
  // Fuß: roher Brocken Meteorit mit Näpfchen, in Silber gefasst
  z.poly([[-23,-1],[-21,-3],[-18,-4],[-15,-3],[-15,3],[-17,5],[-20,4],[-23,2]],R);z.poly([[-22,-1],[-20,-3],[-18,-3],[-16,-2],[-16,3],[-18,4],[-20,3],[-22,1]],I);z.pix(-20,-2,i);z.pix(-19,-2,S);z.pix(-21,0,i);z.pix(-18,0,D);z.pix(-19,1,R);z.pix(-20,2,D);z.pix(-17,2,D);z.pix(-18,-1,R);z.rect(-15,-2,2,5,S);z.pix(-15,-2,H);z.pix(-14,2,s);
  // Griff: graues Leder, Silberdraht
  z.rect(-7,-2,14,5,R);z.rect(-6,-1,12,3,'#3d4560');for(let x=-6;x<6;x+=2)z.line(x,1,x+1,-1,'#8492b5');z.rect(-8,-2,2,5,S);z.pix(-8,-2,H);z.rect(6,-2,2,5,S);z.pix(6,-2,H);
  // Schweife: drei geschwungene Silberzungen, ungleich lang, sie wehen von der Spitze nach hinten
  const zug=(P,f,h)=>{for(let k=1;k<P.length;k++){const[a,b,w]=P[k-1],[d,e,v]=P[k],n=Math.max(Math.abs(d-a),Math.abs(e-b));for(let j=0;j<=n;j++){const t=j/n,x=Math.round(a+(d-a)*t),y=Math.round(b+(e-b)*t),m=Math.round(w+(v-w)*t);if(f===R)z.rect(x-1,y-1,3,m+2,R);else{z.rect(x,y,1,m,f);z.pix(x,y,h)}}}};
  const A=[[29,-4,3],[23,-6,3],[16,-8,2],[9,-8,1]],B=[[29,3,3],[24,5,2],[18,7,2],[14,7,1]],C=[[25,-3,1],[19,-4,1],[13,-5,1]];
  zug(C,R);zug(A,R);zug(B,R);zug(C,G,G);zug(A,S,H);zug(B,s,L);z.pix(9,-8,F);z.pix(10,-8,G);z.pix(14,7,F);z.pix(15,7,G);z.pix(13,-5,F);
  // Fassung
  z.rect(21,-3,8,7,R);z.rect(22,-2,6,5,S);z.line(22,-2,27,-2,H);z.line(22,2,27,2,s);z.rect(24,-1,2,3,W);z.pix(24,0,G);z.pix(25,0,N);
  // Spitze: schwerer Kopf aus dunklem Eisen, der Rand hell geschliffen
  z.poly([[27,-2],[29,-5],[32,-6],[36,-4],[43,0],[43,1],[36,5],[32,7],[29,6],[27,3]],R);
  z.poly([[28,-2],[30,-4],[32,-5],[36,-3],[42,0],[42,1],[36,4],[32,6],[30,5],[28,3]],H);
  z.poly([[28,-1],[30,-3],[32,-4],[36,-2],[40,0],[40,1],[36,3],[32,5],[30,4],[28,2]],I);
  // gekreuzte Streifen im Eisen, wie angeätzt
  z.line(29,2,32,-3,i);z.line(32,3,35,-2,i);z.line(35,2,37,-1,i);z.line(29,-1,32,4,D);z.line(33,-2,36,2,D);z.pix(31,0,S);z.pix(34,0,S);z.pix(38,0,i);z.line(30,5,32,6,L);z.line(32,6,36,4,L);z.line(36,4,41,1,S)}
});
