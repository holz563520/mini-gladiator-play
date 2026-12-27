// NW302 Potato Sack (Netz 0+). Vorbild: grobe Säcke aus Hanf und Werg, wie sie jeder Hof mit eigenen farbigen Streifen kennzeichnete und flickte, bis nichts mehr hielt; hier aufgeschnitten und mit dickem Garn zu einem Wurftuch vernäht. In die vier Zipfel ist je ein Stein geknotet, damit es fliegt.
(function(){
// Bahnen, spätere liegen über früheren: Umriss, dunkel/mittel/hell, Streifen [Farbe, Achse, Stellen]
const BAHN=[
 {p:[[-21,-13],[-4,-14],[-4,3],[-20,3]],f:['#7d6238','#a98a55','#c9ad76'],s:['#96392f','y',[-9,-7]]},
 {p:[[-18,0],[-2,1],[-1,16],[-17,14]],f:['#3f3a33','#5b544a','#776f61']},
 {p:[[5,-13],[21,-11],[20,6],[6,5]],f:['#5a2f20','#864a32','#a86647'],s:['#d9c796','x',[11,13]]},
 {p:[[-2,2],[13,1],[15,12],[10,14],[4,13],[-1,15]],f:['#80683f','#b0925c','#d0b680']},
 {p:[[-6,-17],[8,-16],[8,3],[-6,4]],f:['#a3946e','#cdbf98','#e8dcb8']},
 {p:[[-14,-3],[-7,-4],[-6,4],[-13,5]],f:['#2f4350','#456172','#5f7f90']}],
 LOCH=[[16,-2,2.6],[-10,9,2.3]],
 drin=(P,x,y)=>{let s=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])s=!s}return s},
 // Tuch wirft Wellen: jede Spalte sitzt etwas höher oder tiefer
 welle=x=>Math.round(1.6*Math.sin(x*.33+.6)),
 wer=(x,y)=>{const v=y-welle(x);for(const[a,b,r]of LOCH)if((x-a)**2+(v-b)**2<=r*r)return -1;for(let i=BAHN.length-1;i>=0;i--)if(drin(BAHN[i].p,x+.01,v+.01))return i;return -1};
AT3ARSENALBILD.neu('nw302',{
 satz:'Holds forty pounds of roots, or one surprised man.',
 spitze:31,
 flaechen:[[-15,-18,42,34]],
 male(z0,q){const DX=6,DY=-1,z={pix:(x,y,c)=>z0.pix(x+DX,y+DY,c),rect:(x,y,b,h,c)=>z0.rect(x+DX,y+DY,b,h,c),line:(a,b,c,d,f)=>z0.line(a+DX,b+DY,c+DX,d+DY,f),poly:(P,c)=>z0.poly(P.map(p=>[p[0]+DX,p[1]+DY]),c)};
  const R='#241a11',N='#fff0c4',n='#3a2a1b',K='#8f8c84',k='#c4c1b6',g='#5c5a55';
  const W={},id=(x,y)=>{const s=x+','+y;return s in W?W[s]:W[s]=wer(x,y)};
  // Rand und lose Fäden
  for(let y=-20;y<=20;y++)for(let x=-24;x<=24;x++){if(id(x,y)>=0)continue;if(id(x+1,y)>=0||id(x-1,y)>=0||id(x,y+1)>=0||id(x,y-1)>=0)z.pix(x,y,R)}
  // Gewebe, Falten, Streifen, Nähte
  for(let y=-20;y<=20;y++)for(let x=-24;x<=24;x++){const i=id(x,y);if(i<0)continue;const b=BAHN[i],l=Math.sin(x*.33+2.1),h=(x*3+y*5+i*7+90)%9;
   let c=b.f[l>.62?2:l<-.72?0:h===0?2:h===4?0:1];const v=y-welle(x);
   if(b.s&&b.s[2].includes(b.s[1]==='x'?x:v)&&(x+y*2+90)%7)c=b.s[0];
   const rechts=id(x+1,y),unten=id(x,y+1);if(rechts>=0&&rechts!==i||unten>=0&&unten!==i)c=n;z.pix(x,y,c)}
  // grobe Stiche quer über jede Naht
  // (x, y, waagrecht?), je drei Bildpunkte mit Schatten darunter
  const stich=(x,y,w)=>{const v=y+welle(x);if(w){z.rect(x-1,v+1,3,1,n);z.rect(x-1,v,3,1,N)}else{z.rect(x+1,v-1,1,3,n);z.rect(x,v-1,1,3,N)}};
  for(const y of[-14,-10,-6])stich(-6,y,1);for(const y of[-11,-7,-3])stich(8,y,1);for(const y of[5,9,13])stich(-2,y,1);
  for(const x of[-19,-16])stich(x,1,0);for(const x of[0,4])stich(x,3,0);for(const x of[10])stich(x,2,0);
  for(const y of[-2,2])stich(-14,y,1);for(const x of[-10])stich(x,-4,0);for(const x of[-11,-8])stich(x,5,0);
  // ausgefranste Kanten
  for(const[x,y,d]of[[-15,-14,-2],[-10,-16,-2],[0,-16,-3],[5,-16,-2],[13,-13,-2],[-13,16,3],[-6,17,2],[2,15,3],[8,15,2],[12,14,3]])z.line(x,y+welle(x),x+(d>0?1:-1),y+welle(x)+d,x%2?'#a98a55':'#c9ad76');
  // Zipfel: Tuch um einen Stein geknotet, mit Schnur abgebunden; ein Zipfel ist aufgerissen, der Stein schaut heraus
  const zipfel=(x,y,sx,sy,f,offen)=>{z.poly([[x-sx*5,y-sy*2],[x-sx*2,y-sy*5],[x+sx*1,y-sy*1],[x-sx*1,y+sy*1]],R);
   z.rect(x-2,y-3,5,7,R);z.rect(x-3,y-2,7,5,R);z.rect(x-1,y-2,3,5,offen?K:f[1]);z.rect(x-2,y-1,5,3,offen?K:f[1]);z.pix(x-1,y-1,offen?k:f[2]);z.pix(x,y-2,offen?k:f[2]);z.pix(x-1,y-2,offen?k:f[2]);z.pix(x+1,y+2,offen?g:f[0]);z.pix(x+2,y+1,offen?g:f[0]);z.pix(x+1,y+1,offen?g:f[0]);
   if(offen){z.pix(x-2,y,f[2]);z.pix(x-2,y+1,f[1]);z.pix(x-1,y+2,f[1])}
   z.line(x-sx*2,y-sy*4,x-sx*4,y-sy*2,N);z.pix(x-sx*4,y-sy*3,N)};
  zipfel(-20,-16,-1,-1,BAHN[0].f);zipfel(21,-15,1,-1,BAHN[2].f);zipfel(-19,16,-1,1,BAHN[1].f,true);zipfel(18,14,1,1,BAHN[3].f)}
});
})();
