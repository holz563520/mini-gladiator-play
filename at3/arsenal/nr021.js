// NR021 Scrap Ledger (verstärkt 0). Vorbild: zusammengeflickte Notrüstung aus Lederwams und Hausrat, wie Plattenröcke gebaut (Leder trägt, Blech deckt): Kochtopf als Helm mit Henkel und eingestecktem Kochlöffel, kupferne Topfböden auf Brust und Schulter, Türschild aus Messing vor dem Bauch, Löffel als Arm- und Beinschienen.
{
const R='#231911',L='#7d5434',l1='#a87a4e',l2='#54361f',C='#b9683a',c1='#eaa06a',c2='#7b3f22',T='#8f9791',t1='#d3d8cc',t2='#565e5c',G='#c99a3c',g1='#f6da86',g2='#7e5c1e',N='#d8c08a',W='#b98f5c',w1='#e0bb84',S='#39322e';
// runder Topfboden mit Rille und Beule
const boden=(z,x,y,r,A,a,b)=>{z.kreis(x,y,r+1,R);z.kreis(x,y,r,A);z.kreis(x,y,r-1,b);z.kreis(x,y,r-2,A);z.line(x-r+2,y-r+2,x,y-r+1,a);z.pix(x-r+1,y-1,a);z.pix(x-1,y-1,a)};
// Leder mit Naht um ein Glied
const leder=(z,l,h)=>{z.rect(0,-h-1,l,2*h+2,R);z.rect(0,-h,l,2*h,L);z.rect(0,-h,l,1,l1);z.rect(0,h-1,l,1,l2)};
// Löffel längs am Glied: Kelle bei x, Stiel bis x+n
const loeffel=(z,x,y,n)=>{z.rect(x,y-2,6,4,R);z.rect(x+5,y-1,n-5,2,R);z.rect(x+1,y-2,4,3,T);z.pix(x,y-1,T);z.pix(x+2,y-2,t1);z.pix(x+1,y-1,t1);z.rect(x+2,y-1,2,1,t2);z.rect(x+5,y-1,n-6,1,t1)};
const riemen=(z,x,h)=>{z.rect(x,-h-1,2,2*h+2,l2);z.pix(x,-h,N)};
AT3ARSENALBILD.neu('nr021',{
 satz:'The sign says Keep Out. Swords cannot read.',
 nah:{farben:{grund:L,metall:T,kante:t1,besatz:C,dunkel:t2,leder:L,stoff:l1,niete:N}},
 helm(z,k,hinten){
  // Henkel hinten, Topf kopfüber mit rußigem Boden
  if(!hinten){z.poly([[-8,-11],[-13,-11],[-14,-9],[-14,-5],[-12,-3],[-8,-3]],R);z.poly([[-9,-10],[-12,-10],[-13,-9],[-13,-5],[-12,-4],[-9,-4]],T);z.loch(-12,-8,3,3);z.rect(-12,-8,3,1,R);z.line(-13,-9,-13,-6,t1)}
  else for(const s of [-1,1]){z.rect(s<0?-14:9,-10,5,7,R);z.rect(s<0?-13:9,-9,4,5,T);z.rect(s<0?-12:10,-8,2,3,R)}
  z.poly([[-10,-1],[-10,-13],[-8,-15],[8,-15],[10,-13],[10,-1]],R);z.poly([[-9,-2],[-9,-13],[-7,-14],[8,-14],[9,-12],[9,-2]],T);
  z.rect(-9,-12,3,9,t1);z.rect(5,-12,4,10,t2);z.rect(-8,-14,16,2,S);for(const [x,y] of [[-5,-12],[-1,-12],[0,-11],[3,-12],[4,-11],[7,-12],[6,-10]])z.pix(x,y,S);
  // Beule vom letzten Besitzer
  if(!hinten){z.poly([[1,-9],[5,-10],[6,-6],[3,-5]],t2);z.line(1,-6,4,-5,t1);z.pix(2,-8,S);z.pix(3,-8,S)}
  // ausgestellter Rand
  z.rect(-12,-4,24,4,R);z.rect(-11,-3,22,2,T);z.rect(-11,-3,15,1,t1);z.rect(6,-2,5,1,t2);
  if(hinten){// Nackenleder, daran zwei Löffel
   z.poly([[-8,0],[9,0],[10,9],[6,12],[-5,12],[-9,9]],R);z.poly([[-7,0],[8,0],[9,8],[5,11],[-4,11],[-8,8]],L);z.rect(-7,0,1,8,l1);z.rect(6,0,2,8,l2);
   for(const x of [-3,4]){z.rect(x-1,1,3,1,N);z.rect(x,2,1,4,t1);z.rect(x+1,2,1,4,R);z.rect(x-1,5,3,4,R);z.rect(x-1,5,2,3,T);z.pix(x-1,5,t1)}}
  else{// Backenleder mit Kinnriemen, Kochlöffel unter den Riemen gesteckt
   z.poly([[-10,0],[-5,0],[-5,5],[-2,9],[1,10],[0,12],[-6,11],[-10,7]],R);z.poly([[-9,0],[-6,0],[-6,5],[-3,9],[0,10],[-1,11],[-5,10],[-9,6]],L);z.line(-9,0,-9,5,l1);z.pix(-8,2,N);z.pix(-7,7,N);z.line(0,10,5,9,l2);
   z.line(-4,-3,-7,-12,R);z.line(-6,-3,-9,-12,R);z.line(-5,-3,-8,-12,W);z.poly([[-6,-10],[-6,-14],[-8,-17],[-11,-17],[-13,-14],[-11,-10]],R);z.poly([[-7,-11],[-7,-14],[-8,-16],[-11,-16],[-12,-14],[-10,-11]],W);z.line(-11,-15,-10,-12,w1);z.rect(-9,-14,1,2,'#8a6238');
   z.rect(-9,-7,7,2,l2);z.rect(-9,-7,7,1,l1)}},
 // KR3b: am runden Kopf
 rund(z,k,hinten){z.reif(-12,11,-4,-1,4);z.ecken(1)},
 brust(z,x,y){
  z.rect(x-10,y-11,21,22,R);z.rect(x-9,y-10,19,20,L);z.rect(x-9,y-10,2,20,l1);z.rect(x+7,y-10,3,20,l2);
  if(z.hinten){z.line(x,y-10,x,y+3,l2);for(let i=-9;i<3;i+=3){z.line(x-1,y+i,x+1,y+i+1,N)}boden(z,x-5,y-4,3,T,t1,t2);boden(z,x+5,y-3,3,C,c1,c2)}
  else{// zwei Topfböden, einer Kupfer, einer Blech; Naht dazwischen
   for(let i=-9;i<0;i+=3)z.pix(x,y+i,N);boden(z,x-5,y-5,4,C,c1,c2);boden(z,x+5,y-6,3,T,t1,t2);
   // Türschild aus Messing, an vier Ecken genagelt
   z.rect(x-8,y,17,6,R);z.rect(x-7,y,15,5,G);z.rect(x-7,y,15,1,g1);z.rect(x-7,y+4,15,1,g2);for(const s of [-7,7]){z.pix(x+s,y,R);z.pix(x+s,y+4,R)}
   for(const [u,b] of [[-5,2],[-2,1],[0,3],[4,2]])z.rect(x+u,y+2,b,1,R);z.pix(x-5,y+3,R);z.pix(x-2,y+3,R);z.pix(x+1,y+3,R);z.pix(x+5,y+3,R)}
  // Gürtelriemen mit hängenden Löffeln
  z.rect(x-9,y+6,19,2,l2);z.rect(x-9,y+6,19,1,l1);for(const u of [-6,-1,4]){z.rect(x+u,y+6,3,4,R);z.rect(x+u,y+7,2,2,T);z.pix(x+u,y+7,t1)}},
 glied(z,teil,l,b){const h=b/2;
  leder(z,l,h);
  if(teil==='rfa'){loeffel(z,1,0,l-2);riemen(z,Math.round(l*.6),h)}
  else if(teil==='lfa'){z.rect(2,-h-1,l-4,b+2,R);z.rect(3,-h,l-6,b,C);z.rect(3,-h,l-6,1,c1);z.rect(3,h-1,l-6,1,c2);riemen(z,3,h);riemen(z,l-5,h)}
  else if(teil==='rua'||teil==='lua'){for(let x=2;x<l;x+=4)z.pix(x,0,N)}
  else if(teil==='lt'||teil==='rt'){const m=Math.round(l/2);z.rect(m-4,-h+1,8,b-2,R);z.rect(m-3,-h+1,6,b-3,teil==='lt'?T:C);z.rect(m-3,-h+1,6,1,teil==='lt'?t1:c1);z.pix(m-3,h-3,N);z.pix(m+2,h-3,N)}
  else{// Schienbein: links eine Schöpfkelle vor dem Knie, rechts zwei Löffel nebeneinander
   if(teil==='lsh'){z.rect(-2,-h-2,9,b+4,R);z.rect(-1,-h-1,7,b+2,T);z.rect(-1,-h-1,5,2,t1);z.rect(1,h-1,5,1,t2);z.rect(0,0,4,1,t2);z.rect(6,-2,l-8,4,R);z.rect(6,-1,l-9,2,T);z.rect(6,-1,l-9,1,t1)}
   else{loeffel(z,0,-1,l-2);loeffel(z,1,3,l-3)}
   riemen(z,l-5,h)}},
 schulter(z,x,y){
  if(z.teil==='ls'){z.rect(x-6,y-4,12,8,R);z.rect(x-5,y-4,10,7,L);z.rect(x-5,y-4,10,1,l1);z.rect(x-5,y+2,10,1,l2);z.pix(x-3,y,N);z.pix(x+3,y,N);return}
  // Pfannendeckel als Schulterkappe, der Knauf steht noch darauf
  z.poly([[x-8,y+5],[x-7,y-2],[x-3,y-6],[x+3,y-6],[x+7,y-2],[x+8,y+5]],R);z.poly([[x-6,y+3],[x-6,y-2],[x-2,y-5],[x+3,y-5],[x+6,y-2],[x+7,y+3]],C);z.line(x-5,y-2,x-2,y-5,c1);z.line(x-4,y-2,x-1,y-5,c1);z.rect(x-7,y+2,14,2,c2);z.rect(x-7,y+2,9,1,c1);z.rect(x-2,y-8,4,3,R);z.rect(x-1,y-8,2,2,G);z.pix(x-1,y-8,g1);z.pix(x+4,y,c2);z.pix(x+3,y-1,c2)}
});
}
