// NS053 Moorish Adarga (Rundschild 4). Vorbild: Lederschild der maurischen Reiter (Fès, Granada, 13. bis 15. Jh.): mehrere Lagen Antilopenhaut geleimt und genäht, die Form zwei sich überlappende Ovale, oben und unten eine tiefe Kerbe wie bei zwei verschmolzenen Herzen; Goldprägung, Seidenquasten (Stück im KHM Wien, C 195).
(function(){
const RAD=.16,
 // Tiefe im Oval der Seite s: leicht nach außen gekippt, oben etwas breiter als unten
 oval=(x,y,s)=>{const X=x-s*5.9,u=X*Math.cos(RAD)+s*y*Math.sin(RAD),v=-s*X*Math.sin(RAD)+y*Math.cos(RAD),b=7.1-v*.06;return 1-Math.hypot(u/b,v/14.4)},
 tief=(x,y)=>Math.max(oval(x,y,1),oval(x,y,-1)),in_=(x,y)=>tief(x,y)>=0;
AT3ARSENALBILD.neu('ns053',{
 satz:'Shaped like two hearts. It has stopped a good many more.',
 umriss:in_,
 vorn(z,q){const f=z.farben,B='#e3d3b0',H='#f8eed4',S='#bfa57c',X='#927550',D='#4a3018',G='#d9a43a',L='#ffe59a',g='#94661f',R='#a8322a';
  for(let y=-18;y<=18;y++)for(let x=-17;x<=17;x++){const a=oval(x,y,-1),b=oval(x,y,1),t=Math.max(a,b);if(t<0)continue;const s=x<=0?-1:1,l=x*.8+y;
   // Rand: gefalzt mit Goldfaden; jede Hälfte wölbt sich für sich, Kerbe und Mittelnaht liegen tiefer
   const m=x-s*5.9;let c=m*s*-1>4&&Math.abs(y)>3&&Math.abs(x)<2?X:l-(-s*2)<-9?H:l>9?S:m>4?S:m<-3?H:B;
   if(t<.14)c=l<-3?L:l>6?g:G;else if(t<.22)c=D;z.pix(x,y,c)}
  // Mittelnaht von Kerbe zu Kerbe
  for(let y=-12;y<=12;y++)if(tief(0,y)>.24)z.pix(0,y,y%3===0?L:X);
  // Prägung: auf jeder Hälfte ein Rankenbogen und ein Granatapfel, spiegelgleich
  for(const s of[-1,1]){const p=(a,y,c)=>z.pix(s*a,y,c);
   for(const[a,y]of[[7,-10],[8,-9],[9,-8],[9,-7],[8,-6],[7,-5],[6,-6],[6,-7],[6,10],[7,9],[8,8],[7,7],[6,6],[5,7],[5,9]])p(a,y,G);p(7,-7,R);p(7,-8,R);p(8,-7,R);p(6,8,R);
   for(const[a,y]of[[10,-1],[10,1]])p(a,y,G);p(10,0,R)}
  // Feld in der Farbe des Hauses, vier Metallbuckel darauf, achteckiger Stern
  z.poly([[-6,0],[0,-6],[7,0.5],[.5,7]],D);z.rect(-4,-4,9,9,D);z.rect(-3,-3,7,7,f.stoff);z.poly([[-4,0],[0,-4],[5,.5],[.5,5]],f.stoff);
  z.rect(-1,-3,3,7,G);z.rect(-3,-1,7,3,G);z.line(-1,-3,1,-3,L);z.line(-3,-1,-2,-1,L);z.line(1,3,-1,3,g);z.kreis(0,0,1,L);z.pix(0,0,R);
  // ein alter Lanzenstich, sauber vernäht
  for(const[x,y]of[[10,-4]]){z.pix(x,y,D);z.pix(x,y+1,X);z.pix(x-1,y,X);z.pix(x+1,y,X)}},
 hinten(z,q){const f=z.farben,B='#b5793f',H='#d29a5c',S='#8b5629',D='#3f2412',R='#a8322a',r='#741d1c';
  for(let y=-18;y<=18;y++)for(let x=-17;x<=17;x++){const t=tief(-x,y);if(t<0)continue;const l=x*.8+y;z.pix(x,y,t<.12?(l<0?'#d9a43a':'#94661f'):t<.2?D:l<-9?H:l>9?S:(x*5+y*3+200)%13===0?S:B)}
  // ein Stab stärkt die Mittelachse; rotes Armkissen, zwei Griffe, Tragschnur aus Seide
  z.rect(-1,-11,3,23,D);z.rect(-1,-11,2,23,'#8a6239');z.line(-1,-11,-1,11,'#b98a55');
  z.rect(-7,-5,15,11,D);z.rect(-6,-4,13,9,R);z.rect(-6,-4,13,1,'#d65a45');z.rect(-6,4,13,1,r);z.rect(6,-4,1,9,r);
  for(const x of[-4,3]){z.rect(x-1,-6,4,13,D);z.rect(x,-5,2,11,f.leder);z.rect(x,-5,1,11,'#b07a4c');z.pix(x,-5,'#ffe59a');z.pix(x,5,'#ffe59a')}
  z.line(-9,-6,-6,-9,'#ffe59a');z.line(9,-6,6,-9,'#ffe59a');z.line(-6,-9,6,-9,f.stoff)}
});
})();
