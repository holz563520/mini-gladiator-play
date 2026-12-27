// NW018 Iron from the Sky (Dolch 6+). Vorbild: Eisendolch aus dem Grab des Tutanchamun, um 1330 v. Chr. (Kairo; Comelli u. a. 2016): Klinge aus Meteoreisen, matt und nicht verrostet, Griff aus Gold mit feinen Körnern und bunten Einlagebändern, runder Knauf aus Bergkristall. Erfunden ist das schwache Streifenmuster in der Klinge: So sieht nur geätztes Meteoreisen aus, die echte Klinge ist geschmiedet und glatt.
AT3ARSENALBILD.neu('nw018',{
 satz:'It fell from heaven to hit somebody. You only help.',
 spitze:27,
 flaechen:[[10,-4,17,9]],
 male(z,q){const R='#17151a',H='#b9bfc4',L='#8b9299',M='#6a7179',D='#4b525b',K='#363c45',N='#fff0b4',G='#e3ab42',B='#a06a20',b='#69420f',S=new Map;
  const p=(x,y,c)=>S.set(x+','+y,[x,y,c]),rand=()=>{for(const[x,y]of S.values())for(const[a,e]of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<27&&!S.has((x+a)+','+(y+e)))z.pix(x+a,y+e,R);for(const[x,y,c]of S.values())z.pix(x,y,c);S.clear()};
  // Klinge: matt, zweischneidig, läuft vom Heft an spitz zu, schräge Streifen wie im Meteoreisen
  const W=[3,3,3,3,3,3,2,2,2,2,2,2,1,1,1,1,1,0,0],U=[3,3,3,3,2,2,2,2,2,2,1,1,1,1,1,0,0,0,0];
  for(let x=8;x<27;x++){const h=W[x-8],u=U[x-8];for(let y=-h;y<=u;y++)p(x,y,h&&y===-h?H:u&&y===u?K:y===0?((x%5)?H:L):y<0?((x+y+40)%4===0?'#a3aab0':L):(x+y)%4===0?D:M)}
  rand();
  // Griff: goldene Körner zwischen drei Bändern aus roten, blauen und grünen Einlagen, am Klingenansatz glockig
  for(let x=-10;x<9;x++){const h=x>6?4:x>4?2:x<-8?2:1;for(let y=-h;y<=h;y++)p(x,y,y===-h?N:y===h?b:(x+y)%2?(y<0?G:B):(y<1?N:G))}
  for(const[x,h]of[[-6,1],[0,1],[6,2]]){for(let y=-h;y<=h;y++)p(x,y,Math.abs(y)===h?N:['#2f6fc0','#d2452f','#3aa38c'][(y+9)%3])}
  p(8,0,D);p(8,-1,M);p(8,1,D);rand();
  // Knauf: Kugel aus Bergkristall in einer Goldfassung, der Griff schimmert durch
  for(let y=-3;y<4;y++)for(let x=-3;x<4;x++){const d=x*x+y*y;if(d<12)p(x-13,y,d>8?(y<0||x<0?'#bfd9e3':'#7fa3b6'):x+y<-2?'#ffffff':x+y<1?'#e4f3f7':x>1&&!y?G:'#a9cbd9')}p(-11,2,'#f4fdff');rand();for(let y=-2;y<3;y++)z.pix(-10,y,y<0?N:y?B:G)}
});
