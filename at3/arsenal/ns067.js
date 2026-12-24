// NS067 Murmillo's Wall (Scutum 2). Vorbild: der große rechteckige, gewölbte Holzschild des Murmillo mit kleinem Bronzebuckel, auf Fresken und Lampen des 1. Jh. bis zum Knie reichend. Der Name kommt von einem Meerfisch, darum hier frei erfunden mit Fischschuppen bemalt und unten in drei Schuppen auslaufend; der Rand ist Messing.
(()=>{const drin=(x,y)=>Math.abs(x)<=10&&y>=-12.6+x*x*.03&&y<=Math.min(15,16-Math.min(Math.abs(x),Math.abs(Math.abs(x)-7)))&&!(Math.abs(x)>9.5&&y<-11);
// Abstand vom Rand: 1 = dunkle Kante, 2 = Messing
const rand=(x,y)=>{for(let n=1;n<4;n++)if(!drin(x-n,y)||!drin(x+n,y)||!drin(x,y-n)||!drin(x,y+n))return n;return 4};
AT3ARSENALBILD.neu('ns067',{
 satz:'Painted like a fish. The other man owns a net.',
 umriss:drin,
 vorn(z,q){const rot=z.farben.stoff==='#854b3e',F=rot?['#a2412f','#c8694a','#7a2c25','#4a1b19','#e79a6c']:['#2f7f7c','#52a89a','#225d62','#143a42','#9bdcc4'],G='#e3b450',H='#ffe7a4',g='#a9792f',m='#6f4c1f';
  // Schuppen: 6 breit, 4 hoch, jede Reihe versetzt, die obere liegt über der unteren; gewölbt, darum rechts dunkler
  for(let y=-16;y<=15;y++)for(let x=-10;x<=10;x++){const j=Math.floor((y+17)/4),v=(y+17)&3,u=(x+62+(j&1)*3)%6,t=x<-4?1:x>5?-1:0;
   // unterste Zeile einer Schuppe: Bogen, darunter schaut die nächste Reihe hervor
   const c=v===3?(u>0&&u<4?'X':'.'):v===2&&(u===0||u===4)?'X':v===2&&u===5?'.':u===5?'X':v===1&&u>0&&u<3?'l':'.';
   z.pix(x,y,c==='X'?F[3]:c==='l'?(t>0?F[4]:t<0?F[0]:F[1]):t<0?F[2]:F[0])}
  // Messingrand, folgt den drei Schuppen unten
  for(let y=-16;y<=15;y++)for(let x=-10;x<=10;x++){const r=rand(x,y);if(r===2)z.pix(x,y,x+y*.5<-9?H:x+y*.5<4?G:g);else if(r===3)z.pix(x,y,F[3])}
  for(const [x,y] of [[-9,-6],[-9,4],[9,-6],[9,4]])z.pix(x,y,m);
  // kleiner runder Bronzebuckel, sitzt da wie ein Fischauge
  z.kreis(1,-1,4,F[3]);z.kreis(0,-2,4,m);z.kreis(0,-2,3,G);z.kreis(0,-2,2,g);z.kreis(0,-2,1,'#2a1c10');z.pix(-1,-3,H);z.line(-3,-3,-1,-5,H);z.pix(2,0,g);z.pix(3,-1,g);z.pix(1,1,g)},
 hinten(z,q){const f=z.farben,W='#94683f',V='#b5875a',D='#6d4a2b',X='#432b19',G='#c39243',g='#7d5826';
  // senkrechte Bretter, innen hohl
  for(let x=-10;x<=10;x++)z.rect(x,-16,1,32,Math.abs(x)<3?D:x>4?V:W);for(const x of [-6,-2,2,6])z.line(x,-15,x,13,X);
  for(let y=-16;y<=15;y++)for(let x=-10;x<=10;x++){const r=rand(x,y);if(r===2)z.pix(x,y,x+y*.5<2?G:g)}
  // Querleisten, hohler Buckel, waagerechter Griff
  for(const y of [-10,6]){z.rect(-8,y,17,2,V);z.rect(-8,y+2,17,1,X);z.pix(-6,y,f.kante);z.pix(6,y,f.kante)}
  z.kreis(0,-2,4,X);z.kreis(0,-2,3,'#20160e');z.rect(-7,-3,15,3,X);z.rect(-7,-3,15,2,f.leder);for(let x=-3;x<4;x+=2)z.line(x,-3,x,-2,X);z.line(-7,-3,-5,-3,V)}
})})();
