// NW353 Hunting Crossbow of Saxony (Armbrust 4). Vorbild: Jagdarmbrust des Kurfürsten August I. von Sachsen, um 1553 bis 1573 (Cleveland Museum of Art 1916.1723): Schaft wohl aus Nussbaum mit Beinplättchen und eingelegten Waffentrophäen, geätzter Stahlbogen mit Resten von Gold, mit Schnur festgebunden, Pompons aus Wolle am Bogen. Sechs Stück in Rot und Weiß wie an einer jüngeren aus Dresden (Royal Collection 61425).
// Die Pompons malt lebt: Sie schaukeln, nach dem Schuss stärker.
(()=>{
// zwei Pompons einmal vorgemalt (je 7 x 7), danach nur noch Abdrucke
let K=null;const kugeln=()=>{if(K)return K;K=document.createElement('canvas');K.width=14;K.height=7;const g=K.getContext('2d');
 [['#2a0d0e','#7d1a20','#c23235','#f27a66'],['#3b3330','#a39a8e','#e6dfd0','#ffffff']].forEach((F,i)=>{for(let y=0;y<7;y++)for(let x=0;x<7;x++){const d=(x-3)**2+(y-3)**2;if(d>12)continue;g.fillStyle=d>8?F[0]:(x*3+y*5)%7===0?F[1]:x+y<5?F[3]:x+y>7?F[1]:F[2];g.fillRect(i*7+x,y,1,1)}});return K};
const ORT=[[27,6],[25,12],[20,18]];
AT3ARSENALBILD.neu('nw353',{
 satz:'The pompoms are so the boar dies cheerful.',
 spitze:32,
 flaechen:[[8,-6,24,13]],
 male(z,q){const R='#16110e',W='#6d3d21',V='#9c6135',H='#c98d52',X='#3f2113',N='#f6ecd0',U='#cbb98c',E='#7a6543',B='#26333f',b='#4d6779',L='#a9c3cf',G='#dca63c',g='#8d6120',K='#d3bc88',k='#8b734a';
  const zug=(p,w,c)=>{for(let i=1;i<p.length;i++){const[a,e]=p[i-1],[f,h]=p[i],n=Math.ceil(Math.hypot(f-a,h-e)*2),o=w>>1;for(let t=0;t<=n;t++)z.rect(Math.round(a+(f-a)*t/n)-o,Math.round(e+(h-e)*t/n)-o,w,w,c)}};
  // Stahlbogen: schmal, blau angelassen, geätzte Ranke mit Goldresten, die Enden zu Haken gerollt
  for(const s of[-1,1]){const p=[[24,0],[24,s*6],[22,s*12],[17,s*18],[12,s*22]];zug(p,5,R);zug([[12,s*22],[10,s*24]],4,R);zug(p,3,B);
   for(let i=1;i<p.length;i++){z.line(p[i-1][0]+1,p[i-1][1],p[i][0]+1,p[i][1],b)}
   for(const[x,y]of[[24,5],[24,8],[23,11],[21,13],[19,16],[16,19]]){z.pix(x,s*y,G);z.pix(x+1,s*y,L);z.pix(x-1,s*y,g)}z.line(12,s*22,10,s*24,G);z.pix(12,s*21,L)}
  // Schaft: hinten schmal, in der Mitte die Backe zum Anlegen, vorn schlank
  z.poly([[-20,-3],[-12,-3],[30,-3],[32,-1],[32,2],[30,4],[14,4],[8,5],[4,8],[-4,9],[-8,7],[-11,4],[-20,4]],R);
  z.poly([[-19,-2],[29,-2],[31,-1],[31,1],[29,3],[14,3],[7,4],[3,7],[-3,8],[-7,6],[-10,3],[-19,3]],W);
  z.line(-19,-2,28,-2,V);z.line(-18,2,-10,2,X);z.line(13,2,28,2,X);z.line(-7,5,-3,7,X);z.line(-3,7,3,6,X);z.line(3,6,8,3,X);
  // Bein: Rinne für den Bolzen, Leisten, Plättchen mit Waffentrophäe auf der Backe
  z.line(-3,-1,30,-1,N);z.line(-3,0,30,0,U);z.line(-3,1,19,1,N);
  z.poly([[-5,3],[-2,3],[4,3],[2,5],[-2,6],[-5,5]],N);z.line(-4,3,1,5,E);z.line(-4,5,1,3,E);z.pix(-1,4,G);z.pix(-5,5,U);
  for(const x of[-17,-13]){z.rect(x,-1,3,3,N);z.pix(x+1,0,E);z.pix(x+2,1,U)}z.rect(-20,-3,2,7,R);z.rect(-19,-2,1,5,N);
  for(const x of[8,12,16]){z.pix(x,2,N);z.pix(x+1,2,U)}
  // Nuss und Stecherabzug
  z.rect(-9,-3,6,7,R);z.rect(-8,-2,4,5,N);z.pix(-6,0,R);z.line(-8,2,-5,2,U);z.pix(-5,-2,'#ffffff');
  zug([[-9,5],[-11,8],[-15,9]],3,R);z.line(-9,5,-11,8,b);z.line(-11,8,-15,9,L);
  // Bindung aus Flachsschnur über Kreuz, vorn ein Ring
  z.rect(20,-5,7,11,R);for(let y=-4;y<5;y++)for(let x=21;x<26;x++)z.pix(x,y,(x+y+20)%3===0||(x-y+20)%5===0?k:K);z.rect(22,-1,3,3,W);z.pix(22,-1,V);
  // Schnüre, an denen die Pompons hängen
  for(const[x,y]of ORT)for(const s of[-1,1])z.line(x-2,s*y,x,s*y,K)},
 lebt(c,t,p){const k=kugeln(),n=p.tension==null?1:p.tension,m=1+1.6*(1-Math.max(0,Math.min(1,n))),a=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;
  for(let i=0;i<6;i++){const o=ORT[i%3],s=i<3?-1:1;c.drawImage(k,(i%3===1?7:0),0,7,7,o[0]-1+Math.round(Math.sin(t*3.1+i*1.7)*m*.55),s*o[1]-3+Math.round(Math.sin(t*2.3+i*2.1)*m),7,7)}
  c.imageSmoothingEnabled=a}
})})();
