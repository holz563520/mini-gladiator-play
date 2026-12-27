// NW099 Queen Ahhotep's Axe (Axt 6++). Vorbild: Prunkaxt des Ahmose I. aus dem Schatz der Königin Ahhotep, Theben, um 1550 v. Chr. (JE 4673, Luxor-Museum): lange, zur Schneide hin sanft ausschwingende Klinge aus Kupfer mit Goldblech, Lapislazuli, Karneol und Glas, mit Goldriemen an den vergoldeten Zedernstiel gebunden, bunte Steinbänder um den Stiel. Statt der Götterbilder und Namen des Vorbilds zeigt die Klinge hier nur eine Lotosblüte und Federreihen; der gebogene Fuß des Stiels und die Anordnung sind frei gezeichnet.
AT3ARSENALBILD.neu('nw099',{
 satz:'Buried with a queen. She wants it back, and she is patient.',
 spitze:32,
 flaechen:[[10,17,23,12]],
 male(z,q){const R='#1c1009',G='#e3a72f',N='#fff0a6',g='#9c6a1b',B='#1f3f9e',b='#4f86e0',D='#14265c',T='#2fa8a0',t='#8fe6d6',C='#c8402a',c='#f58a62',H='#ffffff',K='#d8834a';
  // Klinge: breite Laschen am Stiel, eingezogene Seiten, sanft gebogene Schneide
  z.poly([[11,3],[32,3],[32,6],[28,8],[27,13],[28,19],[31,24],[31,26],[26,28],[21,29],[16,28],[11,26],[11,24],[14,19],[15,13],[14,8],[11,6]],R);
  z.poly([[12,3],[31,3],[31,5],[27,7],[26,13],[27,19],[30,25],[26,27],[21,28],[16,27],[12,25],[15,19],[16,13],[15,7],[12,5]],G);
  z.line(12,4,30,4,N);z.line(16,7,16,13,N);z.line(16,14,13,23,N);z.line(26,8,26,13,g);z.line(26,14,29,23,g);
  // oberes Feld: Lapis mit einer offenen Lotosblüte
  const F={B,D,T,t,H,N,G,g};['....t....','N..tHt..N','tN.tHt.Nt','.tTtHtTt.','..TtHtT..','...GNG...','....T....','DDDDDDDDD'].forEach((r,j)=>[...r].forEach((k,x)=>z.pix(17+x,6+j,F[k]||B)));
  // mittleres Feld: Karneolband, darunter ein Kragen aus Federreihen, Blau über Türkis
  z.rect(17,14,9,1,C);z.line(19,14,23,14,c);
  [[16,B],[17,b],[18,G],[19,T],[20,t],[21,G],[22,C]].forEach(([y,f])=>{const w=4+Math.floor((y-14)/3);z.rect(21-w,y,2*w+1,1,f);if(f!==G&&f!==C)for(let x=-w+(w%2);x<=w;x+=2)if(x%4===0)z.pix(21+x,y,f===B||f===b?D:'#176a66')});z.pix(21,22,c);z.pix(17,22,c);z.pix(25,22,c);
  z.line(15,23,27,23,g);
  // Schneide: blankes Kupfer
  z.line(14,24,28,24,K);z.line(13,25,29,25,K);z.line(12,25,16,27,H);z.line(16,27,26,27,H);z.line(26,27,30,25,H);z.line(15,25,18,26,'#ffd2a0');z.line(18,26,24,26,'#ffd2a0');
  // Stiel: Zeder unter Goldblech, der Fuß biegt sich zur Schneide und wird breiter
  z.poly([[-13,-2],[31,-2],[31,3],[-11,3],[-16,6],[-20,8],[-23,6],[-21,2],[-17,-1]],R);z.poly([[-13,-1],[30,-1],[30,2],[-12,2],[-17,5],[-20,7],[-22,5],[-20,2],[-16,0]],G);
  z.line(-13,-1,29,-1,N);z.line(-20,2,-14,-1,N);z.line(-10,1,29,1,g);z.line(-19,6,-12,2,g);z.line(-21,4,-19,6,C);z.pix(-20,3,B);z.pix(-19,4,B);z.pix(-18,5,B);
  // Steinbänder: Lapis, Türkis, Karneol
  for(const[x,f,h]of[[-13,C,c],[-10,B,b],[-9,B,b],[3,B,b],[4,B,b],[6,C,c],[8,T,t],[9,T,t],[11,C,c]]){z.rect(x,-1,1,3,f);z.pix(x,-1,h)}
  // Griff: roter Lederstreifen mit Goldfaden
  z.rect(-6,-1,8,3,'#7d2a20');z.line(-6,-1,1,-1,'#b5533d');for(let x=-5;x<2;x+=2)z.pix(x,0,G);
  // Goldriemen halten die Klinge: zwei Kreuze und ein Bund, darunter liegt der Stiel
  z.rect(13,-3,17,7,R);z.rect(14,-2,15,5,G);z.line(14,-2,28,-2,N);z.line(14,2,28,2,g);for(const x of[14,24]){z.line(x,-2,x+4,2,R);z.line(x+4,-2,x,2,R);z.pix(x+2,0,N)}z.rect(20,-2,3,5,D);z.rect(20,-1,3,3,B);z.pix(20,-1,b);z.pix(21,0,N);
  z.rect(30,-2,2,5,R);z.rect(30,-1,1,3,C);z.pix(30,-1,c)}
});
