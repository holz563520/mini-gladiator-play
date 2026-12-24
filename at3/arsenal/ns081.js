// NS081 Stable Gate (Turmschild 0). Vorbild: untere Hälfte einer Stalltür, senkrechte Bretter, hinten zwei Querleisten mit Strebe, vorn zwei lange Eisenbänder, deren Ösen noch über die Kante stehen. Die Oberkante hat das Pferd aus Langeweile abgenagt, unten hat es einmal hindurchgetreten.
(function(){
// links zwei Ösen, oben zwei Bissmulden, unten rechts die ausgetretene Ecke
const biss=(x,y)=>(x+4)**2+(y+20)**2<26||(x-6)**2+(y+19)**2<17,tritt=(x,y)=>y>13+Math.abs(x-7)*1.6;
const oese=(x,y)=>x<-12&&x>=-16&&[-10,9].some(m=>Math.abs(y-m)<=2&&!(x===-14&&y===m));
const da=(x,y)=>Math.abs(x)<=12&&y>=-18&&y<=19&&!biss(x,y)&&!(tritt(x,y)&&x>3)||oese(x,y);
const B=[['#96683f','#b98858','#6f4a2b'],['#87593a','#a8774c','#623f27'],['#9d7046','#c2925f','#755030'],['#8c5f3b','#ae7f51','#674429'],['#936640','#b58455','#6c482b']],D='#2e1f14',E='#5d676c',e='#8d999e',s='#363f44',R='#8a4b2c',H='#e3c56e',h='#b08f3f',X='#e0bd87';
// Bretter mit Fugen, Maserung und hellen Nagespuren
function bretter(z,m){for(let i=0;i<5;i++){const x=-12+i*5,[a,b,c]=B[m?4-i:i];z.rect(x,-19,5,39,a);z.rect(x,-19,1,39,b);z.rect(x+3,-19,1,39,c);z.rect(x+4,-19,1,39,D);
 for(const [u,v,w] of [[1,-12,-4],[2,-1,6],[1,8,15]])z.line(x+u,v+i%3,x+u,w+i%2*2,c)}}
AT3ARSENALBILD.neu('ns081',{
 satz:'The horse chewed the top. The horse had taste.',
 umriss:(x,y)=>da(Math.round(x),Math.round(y)),
 vorn(z,q){
  z.rect(-17,-19,31,40,D);bretter(z);
  // abgenagte Kante: frisches Holz mit Zahnrillen, Trittloch mit Splittern
  for(let x=-12;x<=12;x++){let y=-18;while(!da(x,y))y++;const t=y>-18?3:1;z.rect(x,y,1,t+1,x%2?X:'#c99f68');z.pix(x,y+t+1,'#6f4a2b')}
  for(let x=4;x<=12;x++){let y=19;while(!da(x,y))y--;z.rect(x,y-2,1,3,x%2?X:'#c99f68')}
  // Stallnummer in Kalkfarbe, halb abgescheuert
  for(const x of [-4,0,4]){z.line(x,-5,x,3,'#e6ddc6');z.line(x+1,-4,x+1,2,'#c4b799')}z.rect(-6,-6,13,1,'#e6ddc6');z.rect(-6,4,12,1,'#c4b799');for(const [x,y] of [[0,1],[4,-2],[-3,4],[5,-6]])z.pix(x,y,'#936640');
  // zwei Eisenbänder mit Ösen, Rost läuft nach unten
  for(const m of [-10,9]){z.rect(-16,m-2,4,5,E);z.line(-15,m-1,-13,m-1,e);z.rect(-12,m-1,20,3,E);z.rect(-12,m-1,20,1,e);z.rect(-12,m+2,20,1,D);z.rect(8,m-1,2,2,E);z.pix(8,m-1,e);z.pix(10,m,s);
   for(const x of [-9,-3,3])z.pix(x,m,'#c9d2d4'),z.pix(x+1,m+1,s);for(const x of [-9,3]){z.line(x,m+3,x,m+5,R)}}
  // Futterspuren: getrockneter Brei, Halme in den Fugen
  for(const [x,y,w,n] of [[-9,-6,3,4],[7,-7,3,5]]){z.rect(x,y,w,2,'#cbb27a');z.rect(x+1,y+2,1,n,'#b2975f');z.pix(x,y,'#ecd9a4')}
  for(const [a,b,c,d] of [[-7,13,-10,18],[-7,14,-4,18],[-2,-14,2,-12],[2,12,-1,17],[7,6,10,3],[-10,2,-8,6]]){z.line(a+1,b+1,c+1,d+1,'#4a3220');z.line(a,b,c,d,H);z.pix(c,d,h)}},
 hinten(z,q){const f=z.farben;
  z.rect(-14,-19,31,40,D);bretter(z,1);for(const m of [-10,9]){z.rect(12,m-2,5,5,E);z.line(13,m-1,15,m-1,e)}
  for(let x=-12;x<=12;x++){let y=-18;while(!da(-x,y))y++;z.rect(x,y,1,2,'#c99f68')}
  // Querleisten und schräge Strebe, mit krummen Nägeln
  for(let k=0;k<4;k++)z.line(-9,8+k,9,-10+k,k===0?'#c2925f':k===3?D:'#8c5f3b');
  for(const y of [-12,8]){z.rect(-10,y,21,4,'#87593a');z.rect(-10,y,21,1,'#c2925f');z.rect(-10,y+4,21,1,D);for(const x of [-8,-3,3,8]){z.pix(x,y+1,e);z.pix(x+1,y+2,s)}}
  // Schulterstrick und Griff aus einem alten Zügel
  z.line(-7,-7,7,-7,D);for(let x=-7;x<=7;x++){z.pix(x,-7+Math.round(3-x*x/16),x%2?'#c9ad74':'#8a7244')}
  z.rect(-4,-1,9,5,D);z.rect(-4,-1,9,3,f.leder);z.rect(-4,-1,9,1,'#a5744a');z.pix(-4,0,e);z.pix(4,0,e);
  for(const [a,b,c,d] of [[-8,15,-6,18],[4,14,7,17]])z.line(a,b,c,d,H)}
});
})();
