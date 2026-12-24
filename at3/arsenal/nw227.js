// NW227 Guisarme (Hellebarde 2). Vorbild: französische „gisarme“, 11.–15. Jh., aus der Baumhippe der Bauern: an der Tülle ein langer schmaler Stoßdorn in der Achse, daraus wächst seitlich ein tiefer, innen geschliffener Haken, der sich zum Schaft zurückrollt und Reiter vom Pferd zieht; am Rücken ein kurzer Gegendorn; dunkle Eiche mit genagelten Schaftfedern.
AT3ARSENALBILD.neu('nw227',{
 satz:'For picking riders. They are ripe when they scream.',
 spitze:57,
 flaechen:[[27,-9,30,29]],
 male(z,q){const R='#1a1d1f',M='#8f9ca1',N='#b9c5c7',D='#56636a',K='#737f86',H='#f3f8f6',W='#7c5534',V='#a87a4d',X='#543720',O='#22160e',G='#5f6a70',L='#7a2f28',P='#a85344';
  // Schaft: dunkle Eiche, hinten eiserner Schuh
  z.rect(-22,-2,45,5,O);z.rect(-21,-1,43,3,W);z.line(-21,-1,21,-1,V);z.line(-21,1,21,1,X);for(const x of [-16,-9,8])z.line(x,0,x+3,0,X);
  z.rect(-21,-1,3,3,G);z.line(-21,-1,-19,-1,N);
  // Griff: rotes Leder, schräg gewickelt
  z.rect(-5,-1,11,3,L);for(let x=-5;x<5;x+=3)z.line(x,1,x+2,-1,P);
  // Schaftfeder mit Nägeln
  z.line(12,0,22,0,G);for(const x of [13,17,21])z.pix(x,0,N);
  // Gegendorn am Rücken, leicht nach hinten geneigt
  z.poly([[31,-2],[30,-6],[28,-10],[29,-10],[34,-6],[36,-2]],R);z.poly([[32,-2],[31,-6],[30,-8],[33,-5],[35,-2]],M);z.line(30,-8,34,-3,H);
  // Haken: Bogen um die Mitte 36/9, vom Blatt nach vorn, außen herum und zum Schaft zurück; wird zur Spitze hin dünner
  const cx=33,cy=10;for(const rand of [1,0])for(let y=-1;y<=22;y++)for(let x=22;x<=50;x++){const dx=x-cx,dy=y-cy,r=Math.hypot(dx,dy);let a=Math.atan2(dy,dx)*180/Math.PI;if(a<-90)a+=360;if(a<-62||a>205)continue;
    const t=(a+62)/267,mitte=9-t*.8,b=(1-t)*2+.6+(t<.12?.6:0),e=r-mitte;if(rand){if(Math.abs(e)<=b+1)z.pix(x,y,R)}
    else if(Math.abs(e)<=b)z.pix(x,y,e<-b+1.05?H:e>b-1?(a>20&&a<130?D:K):a<20?N:M)}
  // Blatt und langer Stoßdorn, Grat in der Achse
  z.poly([[25,-2],[30,-4],[37,-4],[41,-3],[47,-2],[56,-1],[57,0],[56,1],[47,2],[42,3],[38,4],[30,4],[25,3]],R);
  z.poly([[26,-1],[30,-3],[37,-3],[41,-2],[47,-1],[55,0],[47,1],[42,2],[38,3],[30,3],[26,2]],M);
  z.line(30,-3,37,-3,H);z.line(38,-2,42,-2,H);z.line(43,-1,49,-1,N);z.line(30,-2,37,-2,N);z.line(30,2,39,2,K);z.line(40,2,42,2,D);z.line(43,1,49,1,D);z.line(29,0,54,0,D);z.line(44,0,56,0,H);
  z.line(36,3,38,4,M);
  // Schmiedezeichen, zwei Kerben im Dorn
  z.rect(33,-1,1,3,'#3b454a');z.rect(35,-1,1,3,'#3b454a');
  // Tülle mit Wulst
  z.rect(20,-3,7,7,R);z.rect(21,-2,5,5,K);z.line(21,-2,25,-2,H);z.line(21,2,25,2,D);z.line(23,-2,23,2,D);z.line(24,-2,24,1,N)}
});
