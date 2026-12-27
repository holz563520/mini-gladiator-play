// NW215 Coral Crown (Dreizack 5). Vorbild für das Material: rote Edelkoralle in vergoldeter Fassung aus den Kunstkammern der Renaissance, etwa der Korallensäbel in Wien (Kunsthistorisches Museum), dessen Griff und Parier aus einem großen Korallenstück bestehen und der nie für den Kampf gedacht war. Ein Dreizack aus Koralle ist erfunden: außen zwei rote Äste mit hellen Spitzen, in der Mitte ein weißer, jeder mit Seitentrieben.
AT3ARSENALBILD.neu('nw215',{
 satz:'It took the sea a century to grow. You broke it on a kneecap.',
 spitze:52,
 flaechen:[[30,-18,22,37]],
 male(z,q){const O='#101a1c',W='#1f4a4c',V='#3f7f7a',X='#143032',G='#cf9a3a',C='#fbe29a',g='#85571c',R='#2a0b0d';
  // Schaft: meergrüner Lack mit kleinen Perlen, hinten eine Goldkappe mit Korallenkugel
  z.rect(-15,-2,36,5,O);z.rect(-15,-1,36,3,W);z.line(-15,-1,19,-1,V);z.line(-15,1,19,1,X);for(const x of[-12,11,14])z.pix(x,0,'#f3efe2');
  z.poly([[-21,-1],[-19,-3],[-15,-3],[-15,4],[-19,4],[-21,2]],O);z.rect(-17,-2,2,5,G);z.pix(-17,-2,C);z.pix(-16,-2,C);z.rect(-17,2,2,1,g);z.rect(-20,-1,3,3,'#c9322e');z.rect(-19,-2,2,1,'#ff8f78');z.pix(-19,-1,'#ffc9b8');z.rect(-19,2,2,1,'#7f191c');
  // Griff: Golddraht zwischen zwei Ringen
  z.rect(-8,-2,16,5,O);for(let x=-7;x<7;x++)for(let y=-1;y<2;y++)z.pix(x,y,(x+y+9)%3===0?g:y<0?C:G);for(const x of[-9,7]){z.rect(x,-2,2,5,g);z.rect(x,-1,2,2,G);z.pix(x,-1,C)}
  // Koralle: Äste als Mittellinien [x, y, halbe Dicke], gerastert, gerandet, Licht von oben, Spitzen heller
  const ast=(L,F,hell)=>{const m=new Map(),k=(x,y)=>x+','+y;for(const P of L)for(let i=0;i<P.length-1;i++)for(let j=0;j<=14;j++){const t=j/14,a=P[i],b=P[i+1],cx=a[0]+(b[0]-a[0])*t,cy=a[1]+(b[1]-a[1])*t,r=a[2]+(b[2]-a[2])*t;for(let x=Math.floor(cx-3);x<=cx+3;x++)for(let y=Math.floor(cy-3);y<=cy+3;y++)if(x<52&&Math.hypot(x-cx,y-cy)<=r+.2)m.set(k(x,y),[x,y,r])}
   for(const[x,y]of m.values())for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<52&&!m.has(k(x+a,y+b)))z.pix(x+a,y+b,R);
   for(const[x,y,r]of m.values()){const o=!m.has(k(x,y-1)),u=!m.has(k(x,y+1));z.pix(x,y,r<.75?(o?'#ffffff':hell):o?F[2]:u?F[0]:(x*5+y*7+99)%9===0?F[0]:F[1])}};
  const rot=['#84191d','#d23a31','#ff8a70'],weiss=['#b59f92','#efe3d6','#ffffff'];
  ast([[[29,-2,1.7],[31,-7,1.8],[34,-11,1.7],[39,-11.5,1.5],[44,-10.5,1.1],[49,-12,.3]],[[33,-10,1.3],[33.5,-14,1],[36,-17,.4]],[[38,-11.5,1.2],[41,-15,.8],[45,-16,.3]],[[36,-11,1.1],[40,-7.5,.6],[42,-7,.3]]],rot,'#ffd2c2');
  ast([[[29,3,1.7],[31,8,1.8],[35,11,1.7],[40,11,1.4],[45,13,1],[49,13,.3]],[[32,9,1.3],[32,14,.9],[34.5,17,.4]],[[39,11,1.1],[41,8,.7],[45,8,.3]],[[41,11.5,1.1],[42,16,.6],[44,17,.3]]],rot,'#ffd2c2');
  ast([[[28,0,2],[34,-.6,1.8],[39,.9,1.6],[45,0,1.2],[51,0,.4]],[[34,-.5,1.2],[38,-3.6,.8],[41,-3.6,.3]],[[39,1,1.2],[43,4,.8],[46.5,4,.3]]],weiss,'#fff7ee');
  // Fassung: vergoldete Tülle, daraus greifen drei Krallen um die Äste
  z.poly([[17,-3],[22,-3],[25,-5],[30,-6],[31,-4],[29,-1],[29,2],[31,5],[30,7],[25,6],[22,4],[17,4]],O);z.poly([[18,-2],[22,-2],[26,-4],[29,-5],[30,-4],[27,-1],[27,2],[30,5],[29,6],[26,5],[22,3],[18,3]],G);
  z.line(18,-2,22,-2,C);z.line(23,-3,28,-5,C);z.line(18,2,22,2,g);z.line(23,3,28,5,g);z.line(19,-2,19,2,g);z.line(21,-2,21,2,g);z.pix(19,-2,C);z.pix(21,-2,C);z.rect(24,-1,2,3,'#d23a31');z.pix(24,-1,'#ffc9b8');z.pix(25,1,'#84191d')}
});
