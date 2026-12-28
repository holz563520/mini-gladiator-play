// NS075 Praetorian Night (Scutum 5). Vorbild: Schilde der Prätorianer auf Reliefs des 1. Jh. (Puteoli, Bogen des Claudius): länglich und gewölbt mit bauchigen Seiten, oft mit Sternen, Mondsicheln und dem Skorpion des Tiberius. Hier schwarz lackiert mit Goldauflagen; man sieht den Schild leicht von oben, darum hängen Ober- und Unterkante durch wie eine Sichel.
(()=>{const e=x=>Math.round(x*x*.055),breit=v=>10.6-Math.pow(Math.abs(v+1.5)/16,2)*3.4; // e: Durchhang der Kanten, breit: halbe Breite in Höhe v
const drin=(x,y)=>{const v=y+e(x);return v>=-13&&v<=14&&Math.abs(x)<=breit(v)};
// Abstand vom Rand: 1 = dunkle Kante, 2 = Goldrand
const rand=(x,y)=>{for(let n=1;n<4;n++)if(!drin(x-n,y)||!drin(x+n,y)||!drin(x,y-n)||!drin(x,y+n))return n;return 4};
AT3ARSENALBILD.neu('ns075',{
 satz:'Black, so nobody sees who paid the guard this time.',
 umriss:drin,
 vorn(z,q){const rot=z.farben.stoff==='#854b3e',F=rot?['#2b1a22','#4b2a34','#1a1016','#6d3d45']:['#1b2230','#2f3c52','#10151f','#4a5d78'],G='#e8b84e',H='#fff0b4',g='#a8752a',m='#694618';
  // schwarzer Lack, gewölbt: Lichtbahn links, Schatten rechts
  for(let y=-19;y<=15;y++)for(let x=-11;x<=11;x++)z.pix(x,y,x<-7?F[1]:x===-6||x===-5?F[3]:x<-2?F[1]:x<5?F[0]:F[2]);
  for(let y=-19;y<=15;y++)for(let x=-11;x<=11;x++){const r=rand(x,y);if(r===2)z.pix(x,y,x+y*.4<-7?H:x+y*.4<5?G:g);else if(r===3)z.pix(x,y,F[2])}
  // große Mondsichel, liegt wie eine Schale um den Buckel
  for(let y=-10;y<=8;y++)for(let x=-8;x<=8;x++){const a=Math.hypot(x,y+1),b=Math.hypot(x,y+4.2);if(a<=7.4&&b>6.7)z.pix(x,y,b<7.6?H:a>6.6?g:G)}
  // Sterne: vier Strahlen, die kleinen nur ein Punkt
  const stern=(x,y,n)=>{for(let i=-n;i<=n;i++){const c=i?i<0?G:g:H;z.pix(x+i,y,c);z.pix(x,y+i,c)}};
  stern(0,-9,1);stern(-6,-11,1);stern(6,-11,1);stern(-6,9,1);stern(6,9,1);
  for(const [x,y] of [[-3,-12],[3,-12],[-8,-6],[8,-6],[-4,10],[4,10]])z.pix(x,y,G);
  // kleiner Stern unter der Sichel
  stern(0,10,1);
  // goldener Buckel
  z.kreis(1,-1,3,F[2]);z.kreis(0,-2,3,m);z.kreis(0,-2,2,G);z.pix(-1,-3,H);z.pix(0,-3,H);z.pix(-1,-2,H);z.pix(1,-1,g);z.pix(2,-1,g);z.pix(1,0,g)},
 hinten(z,q){const f=z.farben,W='#7a5232',V='#9c6e44',D='#573a22',X='#33210f',G='#e8b84e',g='#a8752a',R='#6f2430',r='#4a1620';
  // dunkles Holz, innen hohl
  for(let y=-19;y<=15;y++)for(let x=-11;x<=11;x++)z.pix(x,y,Math.abs(x)===6||Math.abs(x)===2?X:Math.abs(x)<2?D:x>6?V:W);
  for(let y=-19;y<=15;y++)for(let x=-11;x<=11;x++)if(rand(x,y)===2)z.pix(x,y,x+y*.4<3?G:g);
  for(const y of [-10,8])for(let x=-8;x<=8;x++){z.pix(x,y-e(x)+2,V);z.pix(x,y-e(x)+3,X);if(Math.abs(x)===7)z.pix(x,y-e(x)+2,G)}
  // rotes Armpolster, hohler Buckel, Griff
  z.rect(-5,-6,11,9,X);z.rect(-4,-5,9,7,R);z.line(-4,1,4,1,r);z.kreis(0,-2,3,X);z.kreis(0,-2,2,'#150e0a');
  z.rect(-7,-3,15,3,X);z.rect(-7,-3,15,2,f.leder);for(let x=-2;x<3;x+=2)z.line(x,-3,x,-2,X);z.line(-7,-3,-5,-3,V);z.pix(-6,-2,G);z.pix(6,-2,G)}
})})();
