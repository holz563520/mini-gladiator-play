// NS074 Witham (Scutum 4+). Vorbild: der Witham-Schild, 1826 im Fluss Witham bei Lincoln gefunden, 400 bis 300 v. Chr., rund 1,1 m × 35 cm: zwei Bronzebleche mit umgebördeltem Rand, lange Mittelrippe, an beiden Enden ein Rundfeld, in der Mitte ein Buckel mit roter Koralle. Der Schatten eines aufgesetzten Ebers am Original fehlt hier (keine gemalten Tiere).
// Die Enden sind etwas breiter und der Buckel steht seitlich über, damit er sich vom Celtic Long (NS066) schon als Schatten unterscheidet.
(()=>{const w=y=>{const a=Math.abs(y);if(a>20.5)return -1;return 5.8+1.9*Math.pow(a/18,2)-(a>18?(a-18)*(a-18)*.7:0)},drin=(x,y)=>Math.abs(x)<=w(y)||x*x/78+y*y/22<=1;
AT3ARSENALBILD.neu('ns074',{
 satz:'Very narrow. Kindly get stabbed in the middle.',
 umriss:drin,
 vorn(z,q){const rot=z.farben.stoff==='#854b3e',B=rot?['#94603a','#bf8650','#e9bd84','#69402a','#432719']:['#84804a','#aaa766','#d8d39a','#5c5c38','#3a3d28'],G=['#d8a24a','#ffe2a0','#9a6b2c','#5d3c1b'],K=['#e8674a','#ffb596','#9c3427'],D='#25231a';
  // altes Bronzeblech mit Grünspan, Licht links
  for(let y=-23;y<=23;y++)for(let x=-9;x<=9;x++){const l=x+y*.12;z.pix(x,y,l<-4.5?B[1]:l<2?B[0]:l<5?B[3]:B[4]);if((x*7+y*5+300)%23===0&&l<4)z.pix(x,y,rot?B[1]:'#6fa088')}
  // umgebördelter Rand
  for(let y=-23;y<=23;y++)for(let x=-9;x<=9;x++)if(drin(x,y)&&(!drin(x-2,y)||!drin(x+2,y)||!drin(x,y-2)||!drin(x,y+2)))z.pix(x,y,x<0?(y<4?G[1]:G[0]):(y<-8?G[0]:G[2]));
  // gravierte Ranken am Rand der Rippe, je Viertel gespiegelt
  for(const s of [-1,1])for(const t of [-1,1])for(const [a,b] of [[4,5],[3,6],[3,7],[4,8],[5,9]])z.pix(s*a,t*b,s<0?B[2]:B[4]);
  // lange Mittelrippe
  z.rect(-1,-18,4,37,D);z.rect(-1,-18,3,37,G[0]);z.rect(-1,-18,1,37,G[1]);z.rect(1,-18,1,37,G[2]);
  // Rundfelder an den Enden, jedes mit einer Korallenkugel
  for(const cy of [-14,14]){z.kreis(0,cy,5,D);z.kreis(0,cy,4,G[2]);z.kreis(-.4,cy-.4,3.4,G[0]);z.pix(-3,cy-1,G[1]);z.pix(-3,cy,G[1]);z.pix(-2,cy-2,G[1]);z.pix(-1,cy-3,G[1]);z.pix(0,cy-3,G[1]);z.kreis(0,cy,2,D);z.rect(-1,cy-1,3,3,K[0]);z.pix(-1,cy-1,K[1]);z.pix(1,cy+1,K[2]);z.pix(0,cy+1,K[2])}
  // Buckel: langes Oval mit drei Korallen, die mittlere groß
  for(let y=-6;y<=6;y++)for(let x=-8;x<=8;x++){const r=x*x/62+y*y/27;if(r>1)continue;const l=x*.6+y;z.pix(x,y,r>.78?D:l<-3?G[1]:l<1.5?G[0]:l<4?G[2]:G[3])}
  z.kreis(0,0,3,D);z.kreis(0,0,2,K[0]);z.pix(-1,-1,'#ffe3d2');z.pix(0,-1,K[1]);z.pix(-1,0,K[1]);z.pix(1,1,K[2]);z.pix(0,2,K[2]);z.pix(2,0,K[2]);
  for(const x of [-5,5]){z.pix(x,-1,D);z.pix(x,1,D);z.pix(x,0,K[0])}},
 hinten(z,q){const f=z.farben,W=['#80583a','#a67a50','#573b27'],D='#2c1d12',G=['#d8a24a','#ffe2a0','#9a6b2c'];
  for(let y=-23;y<=23;y++)for(let x=-9;x<=9;x++)z.pix(x,y,!drin(x-2,y)||!drin(x+2,y)||!drin(x,y-2)||!drin(x,y+2)?(x<0?G[0]:G[2]):(x+10)%4===0?W[2]:(x*5+y*3+200)%11<2?W[1]:x>3?W[2]:W[0]);
  // Rückleiste, zwei Querleisten, Nietenspitzen der Rundfelder
  z.rect(-1,-18,4,37,D);z.rect(-1,-18,3,37,W[1]);z.rect(-1,-18,1,37,'#c6975f');
  for(const y of [-13,11]){z.rect(-5,y,11,4,D);z.rect(-5,y,10,3,W[1]);z.rect(-5,y,10,1,'#c6975f');for(const x of [-3,3])z.pix(x,y+1,G[1])}
  // Griffmulde im Buckel, Griff quer
  for(let y=-5;y<=5;y++)for(let x=-6;x<=6;x++){const r=x*x/32+y*y/20;if(r<=1)z.pix(x,y,r>.75?D:'#1a110a')}
  z.rect(-6,-1,13,4,D);z.rect(-6,-1,13,2,G[0]);z.rect(-6,-1,13,1,G[1]);z.rect(-3,-1,7,3,f.leder);z.rect(-3,-1,7,1,'#b98350');for(const x of [-2,0,2])z.pix(x,1,D)}
})})();
