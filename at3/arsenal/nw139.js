// NW139 Commodus' Favourite (Keule 6++). Vorbild: Kaiser Commodus (180 bis 192), der sich mit Löwenfell und Keule als Hercules zeigte (Büste in den Kapitolinischen Museen, Rom, MC1120; Herodian I 14,8). Erfunden ist das Stück selbst: goldene Keule mit einer Löwenpranke am Griffende, unter dem Kopf eine Löwenmähne, drei Reihen geschliffener Astknorren, davor ein roter Stein.
AT3ARSENALBILD.neu('nw139',{
 satz:'The Emperor never lost with it. Nobody dared to win.',
 spitze:29,
 flaechen:[[11,-10,18,21]],
 male(z,q){const R='#1c0f08',P=['#5a2f0c','#8f5515','#c98a26','#efbf4b','#ffe58f','#fffbe0'],W=['#6b2a12','#a34a1c','#d67a2f','#f2a950'],S='#a3202c',s='#f0525a',E='#fff2d6';
  const r=x=>x<13?4.6:x<24?4.6+(x-12)*.24:Math.sqrt(Math.max(0,1-((x-23.5)/4.6)**2))*7.4,innen=(x,y)=>x>=11&&x<28&&Math.abs(y)<=r(x);
  // Kopf: glatt poliertes Gold, acht flache Kanten der Länge nach
  for(let x=10;x<29;x++)for(let y=-9;y<10;y++){if(innen(x,y)){const v=y/(r(x)+.4),w=Math.asin(Math.max(-1,Math.min(1,v)))/Math.PI+.5,k=Math.floor(w*6);z.pix(x,y,P[[4,5,3,3,2,1][Math.min(5,k)]-(x>25?1:0)])}
   else if(innen(x+1,y)||innen(x-1,y)||innen(x,y+1)||innen(x,y-1))z.pix(x,y,R)}
  // Knorren: geschliffene Kegel in drei versetzten Reihen, an den Rändern stehen sie ab
  const kegel=(x,y,o)=>{if(o){z.poly([[x-3,y-o],[x-2,y+o*(o>0?3:2)],[x+3,y+o*(o>0?3:2)],[x+4,y-o]],R);z.rect(x-1,o<0?y-1:y,3,2,o<0?P[4]:P[1]);z.pix(x,y+o,o<0?P[5]:P[3]);z.pix(x+1,y,o<0?P[2]:P[0])}
   else{z.rect(x-1,y-2,3,5,R);z.rect(x-2,y-1,5,3,R);z.rect(x-1,y-1,3,3,P[3]);z.pix(x-1,y-1,P[5]);z.pix(x,y-1,P[4]);z.pix(x-1,y,P[4]);z.pix(x+1,y+1,P[0]);z.pix(x,y+1,P[1]);z.pix(x+1,y,P[1])}};
  kegel(16,-6,-1);kegel(23,-8,-1);kegel(16,6,1);kegel(23,7,1);kegel(15,0);kegel(20,-4);kegel(20,4);
  // Stein vorn auf der Kuppe
  z.rect(24,-2,5,5,R);z.rect(25,-1,3,3,S);z.pix(25,-1,'#ffc2b8');z.pix(26,-1,s);z.pix(25,0,s);
  // Löwenmähne: gezackter Kragen, die Locken schlagen über den Kopf
  z.poly([[5,-2],[7,-5],[10,-8],[12,-8],[11,-5],[14,-5],[12,-2],[15,-1],[15,2],[12,3],[14,6],[11,6],[12,9],[10,9],[7,6],[5,3]],R);
  z.poly([[6,-1],[8,-4],[11,-7],[10,-4],[13,-4],[11,-1],[14,0],[14,1],[11,2],[13,5],[10,5],[11,8],[8,5],[6,2]],W[2]);
  for(const[a,b,c,d,i]of[[7,-3,10,-6,3],[8,-2,12,-4,3],[7,0,13,0,3],[8,1,12,1,1],[8,3,12,5,1],[7,3,10,7,0],[8,-1,10,-2,0]])z.line(a,b,c,d,W[i]);z.line(5,-1,5,1,P[4]);z.pix(5,1,P[1]);
  // Griff: purpurnes Leder mit Golddraht
  z.rect(-9,-2,14,5,R);z.rect(-9,-1,13,3,'#5b1f4e');z.line(-9,-1,3,-1,'#8d3b77');for(let x=-8;x<4;x+=3){z.pix(x,1,P[2]);z.pix(x+1,0,P[3]);z.pix(x+2,-1,P[4])}
  // Pranke: Handgelenk mit Fell, vier Zehen, helle Krallen
  z.rect(-11,-3,3,7,R);z.rect(-10,-2,1,5,P[4]);z.pix(-10,2,P[1]);
  z.poly([[-10,-4],[-14,-5],[-17,-4],[-18,-1],[-17,1],[-18,3],[-16,6],[-13,6],[-10,5]],R);z.poly([[-11,-3],[-14,-4],[-16,-3],[-16,4],[-13,5],[-11,4]],P[2]);
  z.line(-14,-4,-12,-3,P[4]);z.line(-13,4,-11,4,P[0]);for(const[y,c]of[[-3,P[4]],[-1,P[3]],[1,P[3]],[3,P[2]]]){z.rect(-16,y,3,2,c);z.line(-16,y+1,-14,y+1,P[1]);z.pix(-17,y,E);z.pix(-18,y,E)}z.pix(-19,-3,R);z.pix(-19,3,R)}
});
