// NS073 Battersea Bronze (Scutum 4). Vorbild: der Battersea-Schild, 1857 in der Themse gefunden, 350 bis 50 v. Chr., 77,7 × 35 cm: getriebenes Bronzeblech für einen Holzschild, drei Rundfelder mit Ranken, in der Mitte der Buckel, 27 Fassungen mit rotem Glas. Ranken hier frei gezeichnet, die Fassungen schlicht rund ohne ihr Hakenmuster.
// Die Seiten sind stärker eingezogen als am Original, damit die drei Kreise schon am Schatten zu erkennen sind.
(()=>{const kr=(x,y,cy,r)=>Math.hypot(x,y-cy)<=r,drin=(x,y)=>kr(x,y,0,9.6)||kr(x,y,-12,7.6)||kr(x,y,12,7.6)||Math.abs(y)<=12&&Math.abs(x)<=6.7;
AT3ARSENALBILD.neu('ns073',{
 satz:'Too pretty to fight with. The river agreed.',
 umriss:drin,
 vorn(z,q){const rot=z.farben.stoff==='#854b3e',B=rot?['#b06a35','#dc9a58','#f8d49a','#7c4523','#4c2816']:['#c08a3c','#e6b862','#fff0b8','#86592a','#53351b'],G=['#c22f2a','#ff8a70','#7a1719'],D='#36200f';
  // Grundblech, gewölbt: Licht links oben
  for(let y=-20;y<=20;y++)for(let x=-10;x<=10;x++){const l=x*.8+y*.35;z.pix(x,y,l<-6?B[1]:l<3?B[0]:l<8?B[3]:B[4])}
  // Randwulst, eine Reihe hell, innen eine Schattenlinie
  const rand=(x,y)=>!drin(x-2,y)||!drin(x+2,y)||!drin(x,y-2)||!drin(x,y+2);
  for(let y=-20;y<=20;y++)for(let x=-10;x<=10;x++)if(drin(x,y)&&rand(x,y))z.pix(x,y,x+y*.5<-3?B[2]:x+y*.5<5?B[1]:B[3]);
  // ein Rundfeld: erhabener Ring, S-Ranken darin, Glasfassungen
  const glas=(x,y,r)=>{z.kreis(x,y,r+1,D);if(r){z.kreis(x,y,r,G[0]);z.pix(x-1,y-1,G[1]);z.pix(x+1,y+1,G[2])}else{z.pix(x,y,G[0])}};
  const ring=(cy,r)=>{for(let i=0;i<72;i++){const a=i/72*Math.PI*2,c=Math.cos(a),s=Math.sin(a),l=c+s;z.pix(c*(r+.9),cy+s*(r+.9),D);z.pix(c*r,cy+s*r,l<-.5?B[2]:l<.6?B[1]:B[3])}};
  for(const t of [-1,1]){const cy=t*12;ring(cy,5);
   // gegenläufige Ranken: zwei Bögen, unten gespiegelt
   for(const s of [-1,1])for(const [a,b,c] of [[1,-3,2],[2,-3,1],[3,-2,1],[3,-1,0],[2,0,0],[1,3,3],[3,2,3]])z.pix(s*a,cy+s*t*b,B[c]);
   glas(0,cy,1);for(const s of [-1,1]){z.pix(s*3,cy+t*s*-1+0,G[0]);z.pix(s*0,cy+s*4,G[0])}}
  // Mittelfeld mit Buckel
  // vier Rankenbögen zwischen den Fassungen, je ein Lichtstrich über einem Schattenstrich
  for(let i=0;i<4;i++)for(let k=-5;k<=5;k++){const a=(i+.5)*Math.PI/2+k*.085,c=Math.cos(a),n=Math.sin(a);z.pix(c*6.9,n*6.9,B[4]);z.pix(c*6,n*6,i===2?B[2]:i===0?B[0]:B[1])}
  for(const [x,y] of [[-6,0],[6,0],[0,-6],[0,6]]){z.rect(x-1,y-1,3,3,D);z.pix(x,y,G[0]);z.pix(x-1,y,G[2]);z.pix(x,y-1,G[1])}
  z.kreis(0,0,4,D);z.kreis(0,0,3.6,B[3]);z.kreis(0,0,3,B[0]);z.poly([[-3,0],[-2,-3],[1,-3],[-2,1]],B[2]);z.kreis(0,0,1.4,G[0]);z.pix(-1,-1,'#ffd0b8');z.pix(0,-1,G[1]);z.pix(1,1,G[2]);z.pix(2,2,B[4]);
  // Nieten in den Zwickeln
  for(const s of [-1,1])for(const t of [-1,1]){z.pix(s*5,t*7,B[2]);z.pix(s*5+1,t*7+1,D)}},
 hinten(z,q){const f=z.farben,W=['#8a5f38','#b08153','#5e4028'],D='#34210f',B=['#c08a3c','#e6b862','#86592a'];
  const rand=(x,y)=>!drin(x-2,y)||!drin(x+2,y)||!drin(x,y-2)||!drin(x,y+2);
  for(let y=-20;y<=20;y++)for(let x=-10;x<=10;x++)z.pix(x,y,rand(x,y)?(x<-3?B[1]:x<4?B[0]:B[2]):(x+12)%5===0?W[2]:(x*7+y*3+200)%13<2?W[1]:x>4?W[2]:W[0]);
  // Leisten, Griffmulde mit Bronzegriff
  for(const y of [-12,10]){z.rect(-5,y,11,4,D);z.rect(-5,y,11,3,W[1]);z.rect(-5,y,11,1,'#cfa06c');for(const x of [-4,0,4])z.pix(x,y+1,B[1])}
  for(let y=-5;y<=5;y++)for(let x=-6;x<=6;x++)if(Math.hypot(x,y)<=5.3)z.pix(x,y,Math.hypot(x,y)>4.2?D:'#1d130b');
  z.rect(-7,-1,15,4,D);z.rect(-7,-1,15,2,B[0]);z.rect(-7,-1,15,1,'#ffe7a4');z.rect(-3,-1,7,3,f.leder);z.rect(-3,-1,7,1,'#b98350');for(const x of [-2,0,2])z.pix(x,1,D);for(const x of [-6,6])z.pix(x,0,D)}
})})();
