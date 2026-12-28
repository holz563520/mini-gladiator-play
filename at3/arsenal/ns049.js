// NS049 Hide of the Hippo (Rundschild 2+). Vorbild: Schilde der Beja (Sudan, Eritrea, 19. Jh.) aus Nilpferd- oder Elefantenhaut: ein Stück fingerdicke Haut, nass über einen großen Kegelbuckel mit Grat gezogen, der Rand als Wulst umgelegt,
// an zwei gegenüberliegenden Seiten je ein runder Ausschnitt. Hier etwas breiter getrocknet, als er gedacht war: ein Queroval, die Ausschnitte oben links und unten rechts.
(function(){
// Tiefe unter dem Rand (über 0 = innen), Ausschnitte mitgerechnet; der Rand ist leicht wellig
const tief=(x,y)=>{const a=Math.atan2(y,x),r=Math.hypot(x,y),R=1/Math.hypot(Math.cos(a)/15.9,Math.sin(a)/12.6)+Math.sin(a*5+1)*.35;return Math.min(R-r,Math.hypot(x+9.8,y+12)-6.3,Math.hypot(x-9.8,y-12)-6.3)},
 in_=(x,y)=>tief(x,y)>=0;
AT3ARSENALBILD.neu('ns049',{
 satz:'Two inches of hippo. The hippo needed all of them.',
 umriss:in_,
 vorn(z,q){const f=z.farben,B='#7d6a66',H='#9d8982',L='#c9b4a6',S='#5d4c4b',D='#372a2c',R='#b07f74';
  for(let y=-15;y<=15;y++)for(let x=-18;x<=18;x++){const t=tief(x,y);if(t<0)continue;
   // Licht je nach Neigung: Wulst außen, Rinne, Haut, die zum Buckel ansteigt
   const gx=tief(x+1,y)-tief(x-1,y),gy=tief(x,y+1)-tief(x,y-1),li=-(gx+gy),r=Math.hypot(x*.9,y),l=x+y;
   if(t<3.3){const au=li*-1;z.pix(x,y,t<2?(au>.6?L:au<-.9?S:H):t<2.9?(au>.6?H:au<-.9?D:B):D);continue}
   if(r<6.6){const g=x-y*.25;z.pix(x,y,r<1.6?L:l<-1.5-r*.2?(r<4?L:H):l>3?(r>5?D:S):Math.abs(g)<1?L:l>0?S:B);continue}
   z.pix(x,y,r<7.6?(l>0?D:S):l<-9?H:l>9?S:B)}
  // Falten der trockenen Haut, Warzen, vernarbte Schwerthiebe
  z.line(-12,-1,-9,0,S);z.line(-12,3,-10,5,S);z.line(9,-6,12,-4,S);z.line(10,-1,12,0,D);z.line(0,-9,4,-9,S);z.line(-4,9,1,9,S);
  for(const[x,y]of[[-10,2],[9,-3],[11,2],[-3,-9],[6,-8],[-7,7],[3,9]])z.pix(x,y,H);
  z.line(4,-6,7,-3,R);z.line(5,-6,8,-3,D);z.pix(4,-5,L);z.line(-3,5,-1,7,R);
  // Grat über den Kegel, Lederriemen in der Farbe des Hauses um seinen Fuß
  z.line(0,-4,-1,3,L);z.pix(-1,-2,'#f0dfcf');z.pix(-1,-1,'#f0dfcf');
  for(const[x,y]of[[-5,-4],[5,-4],[-5,4],[5,4],[-6,-3],[-6,-2],[-7,-1],[-7,0],[-7,1],[-6,2],[-6,3],[6,-3],[6,-2],[7,-1],[7,0],[7,1],[6,2],[6,3]])z.pix(x,y,f.stoff);
  for(const[x,y]of[[-7,0],[7,0]]){z.pix(x,y,'#efe0ba')}},
 hinten(z,q){const f=z.farben,B='#b08d78',H='#cba992',S='#8b6a5a',D='#3d2826',W='#6e5a56';
  for(let y=-15;y<=15;y++)for(let x=-18;x<=18;x++){const t=tief(-x,y);if(t<0)continue;const r=Math.hypot(x*.9,y),l=x+y;
   // umgelegter Rand liegt auf, innen rohe Fleischseite, in der Mitte die Höhlung des Buckels
   z.pix(x,y,t<2.4?(l<0?'#8f7b74':W):t<3.2?D:r<6.2?(r<5?(l<0?D:'#54393a'):S):l<-8?H:l>9?S:(x*7+y*11+200)%17===0?S:B)}
  // Heftstiche am Wulst
  for(let i=0;i<20;i++){const a=i*Math.PI/10;for(let r=8;r<17;r+=.5){const x=Math.round(Math.cos(a)*r),y=Math.round(Math.sin(a)*r);if(tief(-x,y)<3.6&&tief(-x,y)>2.2){z.pix(x,y,'#e2cba0');break}}}
  // Griff quer über der Höhlung, aus derselben Haut geschnitten, verknotet und umwickelt
  z.rect(-10,-2,21,5,D);z.rect(-10,-1,21,3,f.leder);z.rect(-10,-1,21,1,'#a8754c');for(const x of[-3,-1,1,3])z.line(x,-1,x,1,'#3a261a');
  for(const s of[-1,1]){z.rect(s*9-1,-3,3,7,D);z.rect(s*9-1,-2,3,2,'#a8754c');z.rect(s*9-1,1,3,2,f.leder)}}
});
})();
