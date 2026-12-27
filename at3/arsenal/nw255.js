// NW255 Bearing Sword (Zweihänder 5). Vorbild: Tragschwerter des 15. Jh., zu groß zum Kämpfen, einem Herrscher vorangetragen; ein Stück in Worcester (Art Museum) hat eine riesige Klinge mit Einlagen aus Messing, damit man es von Weitem sieht, solche Schwerter trugen Leibwachen von Heinrich IV. und V. von England. Hier: überbreite, lange Klinge mit Hohlkehle und Messingranken, vergoldetes Heft, roter Samt am Griff. Die Samtzunge über der Klingenwurzel und die Krone als Marke sind frei ergänzt.
// Regel 9: Die Parierstange ist länger als der Richtwert (19 statt 14), wie bei der Grundwaffe, weil hier alles übergroß sein soll; die Klinge bleibt mehr als doppelt so lang wie das Heft.
AT3ARSENALBILD.neu('nw255',{
 satz:'Made to be carried in front of a king. Preferably far in front.',
 spitze:58,
 flaechen:[[15,-5,43,11]],
 male(z,q){const R='#17151a',G=new Map,p=(x,y,c)=>G.set((x+60)*200+y+60,[x,y,c]),H='#fbffff',L='#cfd9de',M='#a3b1ba',D='#73828c',T='#54626d',U='#fff2ac',B='#ecb43a',b='#b07a20',S='#744a14',V='#c02c38',v='#e8606a',d='#701722';
  const rand=()=>{for(const [x,y] of G.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<58&&!G.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);for(const [x,y,c] of G.values())z.pix(x,y,c);G.clear()};
  // Klinge: überbreit, sehr langsam schmaler, runde Spitze
  for(let x=9;x<58;x++){const h=x<38?4:x<50?3:x<54?2:x<56?1:0;for(let y=-h;y<=h;y++)p(x,y,h===0||y===-h?H:y===h?L:y<0?(y===-1&&x<44?T:M):y===0?(x<44?D:L):y===1&&x<44?L:D)}
  // Messing in der Kehlung: Ranke, dann Krone, dann Stern
  for(let x=17;x<30;x++){const k=x%4;p(x,k===0?-1:k===2?1:0,k%2?B:U)}
  for(const [x,y,c] of[[33,-2,U],[33,0,U],[33,2,B],[34,-2,B],[34,-1,U],[34,0,B],[34,1,B],[34,2,b],[35,-2,B],[35,-1,B],[35,0,U],[35,1,b],[35,2,b],[40,0,U],[39,0,B],[41,0,B],[40,-1,B],[40,1,b],[43,0,B],[45,0,B]])p(x,y,c);rand();
  // Samtzunge über der Klingenwurzel mit Goldsaum
  for(let x=9;x<17;x++){const h=x<12?4:15-x+1;if(h>=0)for(let y=-h;y<=h;y++)p(x,y,Math.abs(y)===h?(y<0?U:B):y<0?v:y===0?V:d)}rand();
  // Griff: roter Samt, Golddraht kreuzweise, Goldband in der Mitte
  for(let x=-14;x<7;x++)for(let y=-1;y<2;y++)p(x,y,(x+y*1+40)%5===0?(y>0?b:B):y<0?v:y?d:V);for(let y=-1;y<2;y++)for(let x=-5;x<-2;x++)p(x,y,y<0?U:y?b:B);rand();
  // Parierstange: gerade, vergoldet, Enden breiter mit Knopf
  for(let y=-8;y<9;y++){const w=Math.abs(y)>6?1:0;for(let x=6-w;x<9+w;x++)p(x,y,x<7?U:x<8?B:b)}for(const y of[-9,9])for(let x=6;x<9;x++)p(x,y,x<8?U:B);rand();
  for(const y of[-6,-4,4,6]){z.pix(6,y,B);z.pix(7,y,S)}for(let y=-2;y<3;y++)for(let x=6;x<9;x++)z.pix(x,y,Math.abs(y)===2?U:'#2b57a8');z.pix(6,-1,'#8cc0ff');z.pix(7,0,'#5b92e0');
  // Knauf: birnenförmig, vergoldet, senkrechte Riefen, Nietkopf
  for(const [x,h] of[[-14,1],[-15,2],[-16,3],[-17,3],[-18,3],[-19,3],[-20,2],[-21,1]])for(let y=-h;y<=h;y++)p(x,y,x===-14?b:y===-h?U:x<-20?U:y===2||y===-1?b:y<1?B:y===h?S:B);p(-22,0,U);rand();z.pix(-18,-2,'#fffce6');z.pix(-17,-2,'#fffce6')}
});
