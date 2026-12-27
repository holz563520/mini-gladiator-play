// NW060 Blade of the First Hundred (Gladius T). Erfunden. Belegt ist der Anlass: Titus eröffnete das Colosseum im Jahr 80 mit rund hundert Tagen Spielen, die Fassade hat Bogenreihen aus Travertin. Hier ist der Handschutz ein Stück dieser Fassade mit drei Bögen, der Knauf das Oval der Arena von oben mit Rängen und Sand; am Klingenrücken goldene Kerben, eine je Tag (hundert passen in Spielgröße nicht hin, sichtbar sind acht Zähne), am Ansatz ein goldenes C, die römische Hundert.
// Regel 9: Der Handschutz steht 11 ab, weil die Bögen das Erkennungszeichen sind; Pfeiler und Gesims bleiben 2 dünn, dazwischen ist er offen.
AT3ARSENALBILD.neu('nw060',{
 satz:'A hundred days, a hundred notches. The sand was changed twice.',
 spitze:42,
 flaechen:[[11,-4,31,9]],
 male(z,q){const R='#18151a',H='#fbfefe',L='#cad5da',M='#93a2ab',D='#54636e',E='#fff7e0',e='#e6d8b6',I='#bfa67c',i='#85693f',N='#ffeb9e',G='#e4ab3b',B='#94611c',P='#8c2632',Q='#c04a4c',S=new Map;
  const p=(x,y,c)=>S.set(x+','+y,[x,y,c]),rand=()=>{for(const[x,y]of S.values())for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<42&&!S.has((x+a)+','+(y+b)))z.pix(x+a,y+b,R);for(const[x,y,c]of S.values())z.pix(x,y,c);S.clear()};
  // Klinge: gerade, kurze Spitze, eine Kehlung; Rücken in Gold mit Kerben
  for(let x=10;x<42;x++){const o=x<36?3:x<38?2:x<40?1:0,u=x<34?3:x<37?2:x<39?1:0;for(let y=-o;y<=u;y++)p(x,y,o&&y===-o?H:u&&y===u?H:u&&y===u-1&&x<37?L:y<0?L:y<1?(x>17&&x<34?D:L):M)}
  for(let x=11;x<36;x++){const f=(x-11)%3;if(f===2&&x<35){S.delete(x+',-3');p(x,-2,B)}else{p(x,-3,f?G:N);p(x,-2,f?B:G)}}
  for(const[x,y]of[[13,0],[13,1],[14,-1],[15,-1],[14,2],[15,2]])p(x,y,y<1?G:B);rand();
  // Griff: dunkelrotes Leder mit Golddraht
  for(let x=-9;x<7;x++)for(let y=-1;y<2;y++)p(x,y,(x+y+20)%4===0?(y<1?G:B):y<0?Q:P);rand();
  // Handschutz: drei Bögen, außen das Gesims mit goldenen Schilden
  for(let x=-10;x<8;x++){const f=(x+10)%6,pf=f<2;for(let y=3;y<10;y++){if(!pf&&y<8&&!(y===7&&(f===2||f===5)))continue;p(x,y,y===9?(f===3||f===4?(f===3?N:G):I):y===8?E:pf?(f?I:E):e)}}
  for(let y=3;y<10;y++){p(8,y,y>8?i:e);p(9,y,y>7?i:I)}rand();
  // Heft: Travertin, goldene Fuge
  for(let y=-5;y<4;y++){p(7,y,E);p(8,y,G);p(9,y,y<-4?e:I)}p(8,-5,N);p(8,-4,N);p(8,0,Q);rand();
  // Knauf: Arena von oben, zwei Ränge um den Sand
  for(let y=-5;y<6;y++)for(let x=-4;x<5;x++){const d=x*x/11+y*y/22;if(d<1.05)p(x-13,y,d>.62?(x+y<-1?E:x+y<4?e:I):d>.26?((x+y)%2?i:I):'#f0c765')}p(-13,0,P);p(-13,1,'#d8a13e');rand()}
});
