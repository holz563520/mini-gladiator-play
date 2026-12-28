// NS058 Shield of the Nine Rings (Mittlerer Rundschild 6+). Vorbild: Bronzeschilde aus lauter Ringen, wie sie die frühe griechische Dichtung beschreibt und Funde der Bronze- und Eisenzeit zeigen (getriebene Kreise um den Buckel). Hier sind es neun gegossene Bronzeringe, abwechselnd dunkel und hell: ein großer in der Mitte, acht wie Kettenglieder darum. Durch die acht kann man hindurchsehen.
AT3ARSENALBILD.neu('ns058',(()=>{
 const M=[];for(let i=0;i<8;i++){const w=i*Math.PI/4+Math.PI/8;M.push([Math.cos(w)*10.6,Math.sin(w)*10.6])}
 const RA=5.25,RI=1.55,ab=(x,y,i)=>Math.hypot(x-M[i][0],y-M[i][1]),loch=(x,y)=>M.some((m,i)=>ab(x,y,i)<RI);
 const HELL=['#e2ac52','#ffe6a0','#ae7230'],DUNKEL=['#65503f','#a38a6c','#3a2c24'],S='#22170f';
 // Ringe auf eine Seite malen; jeder liegt über dem vorigen, der erste zur Hälfte wieder über dem letzten (Kettenglieder)
 const kette=(z,m,matt)=>{for(let y=-17;y<=17;y++)for(let x=-17;x<=17;x++){const X=m*x;let k=-1,d=9;for(let i=0;i<8;i++){const e=ab(X,y,i);if(e>RA)continue;const n=(i+1)%8,g=ab(X,y,n);if(g<=RA&&g>=RI)continue;k=i;d=e;break}
   if(k<0||d<RI)continue;const F=k%2?DUNKEL:HELL,cx=m*M[k][0],l=(x-cx)+(y-M[k][1]),n=(k+1)%8,naht=ab(X,y,n)<=RA+.9&&ab(X,y,n)>RA;
   z.pix(x,y,naht?S:d<RI+.9?F[2]:matt?(l<-3?F[0]:F[2]):l<-2.4?F[1]:l>3?F[2]:F[0])}};
 return{
 satz:'Nine rings, eight holes. The smith calls it ventilation.',
 umriss:(x,y)=>(x*x+y*y<=64||M.some((m,i)=>ab(x,y,i)<=RA))&&!loch(x,y),
 vorn(z,q){const f=z.farben,[G,L,g]=HELL,W='#fffbe2';
  // Boden zwischen den Ringen: Leder in der Farbe des Hauses
  for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++)z.pix(x,y,x*x+y*y>60?S:f.stoff);
  kette(z,1);
  // der neunte Ring: hell, breit, liegt über allen; darin dunkle Schale mit hellem Buckel
  for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++){const d=Math.hypot(x,y),l=x+y;if(d>7.7)continue;
   z.pix(x,y,d>6.9?S:d>4.7?(l<-4?L:l>5?g:G):d>3.9?S:d>2.9?f.stoff:d>2.3?S:l<-1?W:l>1?g:L)}
  z.pix(-4,-4,W);z.pix(-3,-5,W);z.pix(-5,-3,W);
  // Kerben und Niete im großen Ring
  for(let i=0;i<8;i++){const w=i*Math.PI/4;z.pix(Math.round(Math.cos(w)*5.7),Math.round(Math.sin(w)*5.7),i%2?'#7d4f1a':'#6d5036')}
  // Glanzpunkte auf den hellen Ringen
  for(const i of [0,4,6])z.pix(Math.round(M[i][0]-2),Math.round(M[i][1]-3),W)},
 hinten(z,q){const f=z.farben,[G,L,g]=HELL,W='#8d6440',V='#b0835a',X='#5e4029';
  for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++)z.pix(x,y,S);
  kette(z,-1,true);
  // Lederpolster über der Mitte, mit Riemen an vier Ringe geschnürt
  for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++){const d=Math.hypot(x,y),l=x+y;if(d>7.6)continue;z.pix(x,y,d>6.8?S:d>5.9?(l<0?G:g):d>5.2?S:l<-4?V:l>4?X:W)}
  for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){z.line(a*5,b*5,a*7,b*7,S);z.line(a*5,b*4,a*7,b*6,'#c49a68')}
  // Armriemen und Griff
  z.rect(-5,-3,11,3,S);z.rect(-5,-3,11,2,f.leder);z.rect(-5,-3,11,1,'#a9805a');z.rect(-4,2,9,3,S);z.rect(-4,2,9,2,g);z.rect(-4,2,9,1,L);z.pix(-4,-3,L);z.pix(4,-3,L)}
}})());
