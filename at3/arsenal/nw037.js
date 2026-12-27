// NW037 Sword of Goujian (Kurzschwert 6). Vorbild: Schwert des Königs Goujian von Yue, Bronze, um 500 v. Chr., 1965 in Hubei gefunden, 55,6 cm lang: goldgelbe Klinge mit dunklem Rautennetz auf beiden Seiten, Parier mit blauem Glas und Türkis, schlanker runder Griff mit Seidenwicklung, Knauf als Scheibe mit elf feinen Ringen (von der Seite gesehen, hier als Kegel mit Rillen). Die beiden Griffringe stehen auf verwandten Schwertern. Die Goldzeichen an der Wurzel sind nur Zierpunkte, keine Schrift.
AT3ARSENALBILD.neu('nw037',{
 satz:'Two thousand years in a wet grave. Still sharper than its owner.',
 spitze:38,
 flaechen:[[12,-4,26,9]],
 male(z,q){const R='#1d1710',G=new Map,p=(x,y,c)=>G.set((x+60)*200+y+60,[x,y,c]);
  const rand=()=>{for(const [x,y] of G.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<38&&!G.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);for(const [x,y,c] of G.values())z.pix(x,y,c);G.clear()};
  // Klinge: hinten breit, im vorderen Drittel eingezogen, dann noch einmal ein wenig breiter bis zur Spitze
  for(let x=10;x<38;x++){const h=x<26?3:x<31?2:x<35?2:x<37?1:0;for(let y=-h;y<=h;y++){const n=((x+y)%6+6)%6===0||((x-y)%6+6)%6===0;
   p(x,y,h===0?'#fff3c4':y===-h?'#fff0b8':y===h?'#e2bf6a':x>13&&n?(y<0?'#4a3c26':'#33291c'):y===0?'#f3d88c':y<0?'#d9b35c':'#ab7f38')}}
  p(12,-1,'#fff3c4');p(12,1,'#fff3c4');p(13,0,'#fff3c4');rand();
  // Griff: schlank, dunkle Seide, zwei Ringe mit Türkis
  for(let x=-9;x<8;x++)for(let y=-1;y<2;y++)p(x,y,(x+y+30)%3===0?'#5b2f35':y<0?'#a4545a':y>0?'#43202a':'#7c3a42');rand();
  for(const x of[-5,1]){z.rect(x,-2,3,5,R);z.rect(x,-2,2,5,'#d9b35c');z.pix(x,-2,'#fff0b8');z.pix(x+1,-2,'#fff0b8');z.pix(x,0,'#2fb6b0');z.pix(x+1,0,'#1d7f8c');z.pix(x,2,'#8a622a');z.pix(x+1,2,'#8a622a')}
  // Knauf: öffnet sich nach hinten zur Scheibe
  for(const [x,h] of[[-10,1],[-11,2],[-12,3],[-13,4]])for(let y=-h;y<=h;y++)p(x,y,x===-13?((y+8)%2?'#8a622a':'#fff0b8'):y<0?'#e8c878':y===0?'#c79a4a':'#8a622a');rand();
  // Parier: dick und kurz, zur Klinge hin eingezogen, blaue Steine
  for(const [x,h] of[[7,4],[8,5],[9,5],[10,5]])for(let y=-h;y<=h;y++)if(x<10||Math.abs(y)>2)p(x,y,y===-h?'#fff0b8':y<0?'#d9b35c':y<3?'#b58a40':'#7d5826');rand();
  for(const [x,y,c] of[[8,-4,'#8fd8ff'],[9,-4,'#2f6fd0'],[8,-3,'#2f6fd0'],[9,-3,'#1c418c'],[8,-1,'#7ff0e0'],[9,-1,'#23a39c'],[8,0,'#23a39c'],[9,0,'#146a70'],[8,1,'#146a70'],[8,3,'#8fd8ff'],[9,3,'#2f6fd0'],[8,4,'#1c418c'],[9,4,'#1c418c']])z.pix(x,y,c)}
});
