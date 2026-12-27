// NW020 The Last Senator (Dolch T). Erfunden nach den Iden des März 44 v. Chr.: drei schmale Klingen aus einem Griff, damit einer allein zustechen kann wie eine halbe Verschwörung. Belegt ist nur der Münzknauf: Auf dem Denar des Brutus (43/42 v. Chr.) stehen zwei Dolche links und rechts einer Freiheitskappe. Griff in weißem Tuch mit Purpurstreifen wie an der Toga der Senatoren, Kranz aus Goldlorbeer.
// Regel 9: Der Kranz ist 17 breit, weil er die Ansätze der drei Klingen umfasst; jeder Zweig ist nur ein Blatt dick.
AT3ARSENALBILD.neu('nw020',{
 satz:'The motion is carried. Three in favour, all of them in you.',
 spitze:28,
 flaechen:[[11,-9,17,19]],
 male(z,q){const R='#17141a',H='#fbfeff',L='#cbd6dd',M='#8a99a6',D='#4d5a67',N='#fff0ad',G='#e2ac3e',B='#93641f',b='#5e3d12',W='#f0e9dc',w='#c9bda9',V='#7c2a63',v='#4c1840',S=new Map;
  const p=(x,y,c)=>S.set(x+','+y,[x,y,c]),rand=()=>{for(const[x,y]of S.values())for(const[a,e]of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<28&&!S.has((x+a)+','+(y+e)))z.pix(x+a,y+e,R);for(const[x,y,c]of S.values())z.pix(x,y,c);S.clear()};
  // äußere Klingen: gleich lang, leicht gefächert, je drei Punkte breit
  for(const s of[-1,1]){for(let x=7;x<26;x++){const m=s*Math.round(3+(x-7)*4/18),t=x>23;for(let y=t?0:-1;y<=(x>21?0:1);y++)p(x,m+y,y<0?H:y?D:x>22?H:x%6?L:M)}rand()}
  // mittlere Klinge: länger, mit Kehlung
  for(let x=7;x<28;x++){const h=x<25?1:0;for(let y=-h;y<=h;y++)p(x,y,h===0?H:y<0?H:y?M:x<20?D:L)}rand();
  // Griff: Toga aus weißem Tuch, zwei Purpurstreifen, Goldfäden
  for(let x=-10;x<7;x++)for(let y=-1;y<2;y++){const k=((x-y)%6+6)%6;p(x,y,k<2?(y<1?V:v):k===2&&y<0?N:y<0?'#ffffff':y?w:W)}rand();
  // Knauf: Münze mit zwei Dolchen und Kappe
  for(let y=-4;y<5;y++)for(let x=-4;x<5;x++){const d=x*x+y*y;if(d<18)p(x-13,y,d>9?(x+y<0?N:B):G)}
  for(const y of[-2,2]){p(-15,y,b);p(-14,y,b);p(-13,y,b);p(-12,y,b)}p(-14,-1,b);p(-14,1,b);p(-13,0,N);p(-12,0,N);p(-14,0,B);rand();
  // Kranz: zwei Lorbeerzweige, unten gebunden, nach vorn offen
  for(const s of[-1,1]){[[5,2],[5,3],[6,4],[7,5],[8,6],[10,7]].forEach(([x,y])=>p(x,s*y,B));
   for(const[x,y]of[[4,3],[3,4],[5,5],[4,6],[6,6],[6,7],[8,7],[8,8],[10,8],[11,7],[12,8],[7,4],[8,5],[9,6]])p(x,s*y,(x+y)%2?G:s<0||x<5?N:G)}
  for(let y=-2;y<3;y++){p(5,y,y<0?N:G);p(6,y,y<1?G:B)}p(6,0,'#c22c3a');p(5,0,'#ff8c86');rand()}
});
