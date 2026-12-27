// NW258 Goujian's Big Brother (Zweihänder 6+). Vorbild für Muster und Heft: Schwert des Goujian, Bronze aus Yue, um 500 v. Chr. (siehe NW037): dunkles Rautennetz, blaues Glas und Türkis am Parier, Seidenwicklung, Scheibenknauf mit feinen Ringen. Erfunden: die Länge, denn das Vorbild misst nur 55,6 cm und ist einhändig; dazu die doppelten Rauten, die drei Griffringe und der grüne Anflug.
AT3ARSENALBILD.neu('nw258',{
 satz:'Same family, same temper, twice the reach.',
 spitze:55,
 flaechen:[[14,-5,41,11]],
 male(z,q){const R='#17130e',G=new Map,p=(x,y,c)=>G.set((x+60)*200+y+60,[x,y,c]),U='#fff4c2',B='#dcb45a',b='#a97c36',S='#6f4a1e',N='#2c2a20',n='#4c4530';
  const rand=()=>{for(const [x,y] of G.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<55&&!G.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);for(const [x,y,c] of G.values())z.pix(x,y,c);G.clear()};
  // Klinge: breit, in der Mitte tailliert, vor der Spitze noch einmal voll
  const h=x=>x<25?4:x<37?3:x<46?4:x<49?3:x<52?2:x<54?1:0;
  // Große Rauten mit Türkisauge, um jede eine helle Goldlinie
  for(let x=9;x<55;x++)for(let y=-h(x);y<=h(x);y++){const w=h(x),a=Math.abs(y),k=((x-14)%8+8)%8-4,m=Math.abs(k)+a;
   p(x,y,a===w?(y<=0?'#fffbe6':'#d9c28a'):x<13||x>49?(y<0?B:y?b:U):m===4?(y<0?n:N):m===2?(y<0?U:B):m===0?'#35c4b4':a===w-1&&m>5?N:y<0?B:b)}
  for(const [x,y] of[[17,3],[18,3],[30,2],[41,-3],[42,-3],[43,3]])p(x,y,'#6fa088');rand();
  // Griff: dunkelblaue Seide, drei Bronzeringe mit Türkis
  for(let x=-14;x<7;x++)for(let y=-1;y<2;y++)p(x,y,(x+y+40)%3===0?'#1c2440':y<0?'#5870ae':y>0?'#1c2440':'#34457c');rand();
  for(const x of[-11,-5,1])for(let y=-3;y<4;y++)for(let k=0;k<3;k++)if(Math.abs(y)<3||k===1)z.pix(x+k,y,Math.abs(y)===3||k===2&&Math.abs(y)<3?R:Math.abs(y)===2?(y<0?U:S):y===0?(k?'#1d8c88':'#5fe6d6'):k?b:B);
  // Knauf: Kegel, der sich zur Ringscheibe öffnet
  for(const [x,w] of[[-15,1],[-16,2],[-17,3],[-18,4],[-19,5]])for(let y=-w;y<=w;y++)p(x,y,x===-19?((y+9)%2?S:U):x===-18&&y%2?b:y<-1?U:y<1?B:y<3?b:S);rand();
  // Parier: zwei Hörner greifen auf die Klinge, blaues Glas dazwischen
  for(const [x,w] of[[6,4],[7,6],[8,7],[9,7]])for(let y=-w;y<=w;y++)p(x,y,x===6||y===-w?U:y<0?B:y<4?b:S);for(const s of[-1,1])for(const [x,y] of[[10,6],[10,7],[11,6],[11,5],[12,5]])p(x,y*s,s<0?U:b);rand();
  for(const [y,c,d] of[[-5,'#9fe0ff','#2f6fd0'],[-3,'#2f6fd0','#1c418c'],[-1,'#7ff0e0','#23a39c'],[1,'#23a39c','#146a70'],[3,'#5fa8f0','#1c418c'],[5,'#2f6fd0','#142f66']]){z.pix(7,y,c);z.pix(8,y,d)}for(const y of[-4,-2,0,2,4])z.pix(8,y,S)}
});
