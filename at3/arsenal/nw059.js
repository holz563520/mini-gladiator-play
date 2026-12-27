// NW059 Hallstatt Prince (Gladius 6++). Vorbild: eiserne Schwerter vom Typ Mindelheim aus dem Gräberfeld Hallstatt, ab 800 v. Chr.: Klinge wie ein schmales Blatt mit Rippen, kein Kreuz, die Griffschultern greifen über die Klinge; Griffe aus Elfenbein und Goldblech am Knauf sind belegt (unter anderem Grab 573). Erfunden sind die Kugel aus Bernstein mit der eingeschlossenen Fliege und das goldene Zickzack auf der Klinge.
// Regel 9: Die Kugel misst 11 × 11 statt 8 × 10, sonst sähe man die Fliege nicht; der Griff dahinter bleibt 5 dünn.
AT3ARSENALBILD.neu('nw059',{
 satz:'The fly in the pommel is older than your whole family. And luckier.',
 spitze:42,
 flaechen:[[12,-4,30,9]],
 male(z,q){const R='#15131a',H='#e9f1f5',L='#8b9aa8',M='#5d6b7a',D='#3c4756',K='#28303d',N='#fff0a6',G='#e4ad3d',B='#93621d',E='#fbf1d6',e='#dcc89c',I='#a98a5c',A='#e8871e',a='#ffc24a',Y='#fff3b0',o='#a84a10',S=new Map;
  const p=(x,y,c)=>S.set(x+','+y,[x,y,c]),rand=()=>{for(const[x,y]of S.values())for(const[u,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(x+u<42&&!S.has((x+u)+','+(y+b)))z.pix(x+u,y+b,R);for(const[x,y,c]of S.values())z.pix(x,y,c);S.clear()};
  // Klinge: dunkles Eisen, schmal am Heft, im vorderen Drittel am breitesten, helle Schneiden, Gold im Zickzack
  for(let x=9;x<42;x++){const h=x<16?2:x<34?3:x<37?2:x<40?1:0,u=x<18?2:x<33?3:x<36?2:x<39?1:0;for(let y=-h;y<=u;y++)p(x,y,h&&y===-h||!h?H:u&&y===u?L:y<0?M:y?K:D)}
  for(let x=11;x<37;x++){const f=(x-11)%4,y=f===0?1:f===2?-1:0;p(x,y,y<0?N:y?B:G)}rand();
  // Griff: Elfenbein mit goldenen Winkeln, in der Mitte ein wenig dicker
  for(let x=-8;x<5;x++){const h=x>-4&&x<1?2:1;for(let y=-h;y<=h;y++)p(x,y,(x+Math.abs(y)+9)%4===0?(y<0?N:y?B:G):y===-h?E:y===h?I:e)}rand();
  // Schultern aus Goldblech: laufen schräg auf die Klinge, in der Mitte offen
  for(let x=4;x<12;x++){const h=x<5?2:x<7?4:x<9?4:3;for(let y=-h;y<=h;y++){const d=Math.abs(y);if(x>7&&d<x-7)continue;p(x,y,x===5||d===h?(y<0?N:B):(x+d)%3===0?B:y<0?G:y>2?B:G)}}rand();
  // Hut des Knaufs, dahinter die Kugel aus Bernstein mit Fliege
  for(let y=-3;y<4;y++){p(-9,y,y<0?N:y<2?G:B);if(Math.abs(y)<3)p(-8,y,y<0?N:G)}
  for(let y=-4;y<5;y++)for(let x=-4;x<5;x++){const d=x*x+y*y;if(d<20&&x-14<-9)p(x-14,y,x+y<-4?a:d>12&&x+y>1?o:x+y>2?a:A)}
  p(-16,-2,Y);p(-15,-3,Y);p(-16,-1,a);p(-12,2,Y);p(-14,0,'#3a1608');p(-13,0,'#3a1608');p(-15,-1,'#b4570f');p(-13,-1,'#b4570f');p(-15,1,'#b4570f');p(-13,1,'#b4570f');rand()}
});
