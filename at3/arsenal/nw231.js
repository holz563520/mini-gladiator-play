// NW231 Sovnya (Hellebarde 3). Vorbild: „sownja“ der Moskauer Adelsreiterei, 15. bis 17. Jh. (Viskovatov 1841): kurzer Schaft, darauf eine säbelartig gebogene, einschneidige Klinge, zur Spitze verbreitert und dort auch am Rücken geschliffen. Dunkelrot gestrichener Schaft, mit Lederriemen kreuzweise gebunden, Handschlaufe für den Sattel und zwei lose Riemenenden an der Tülle.
AT3ARSENALBILD.neu('nw231',{
 satz:'Issued to riders. The horse got nothing in writing.',
 spitze:55,
 flaechen:[[27,-2,28,14]],
 male(z,q){const R='#191d21',M='#95a3a9',N='#bcc8cb',H='#f5fbf8',D='#59676e',K='#76848b',O='#1c100c',W='#6e2a22',V='#9c4636',X='#451713',L='#b98247',l='#855527',G='#66727a',B='#d8ac55',C='#8c6429';
  // Schaft: dunkelrot gestrichen, unten Zwinge mit kurzem Dorn
  z.poly([[-22,0],[-17,-2],[-17,3],[-22,1]],R);z.line(-20,0,-17,0,N);z.line(-19,1,-17,1,D);
  z.rect(-17,-2,42,5,O);z.rect(-16,-1,40,3,W);z.line(-16,-1,23,-1,V);z.line(-16,1,23,1,X);z.rect(-17,-2,4,5,R);z.rect(-16,-1,2,3,G);z.line(-16,-1,-15,-1,H);
  // abgewetzte Farbe
  z.line(9,0,11,0,L);z.pix(12,1,l);z.pix(-11,0,L);
  // Riemen, kreuzweise gebunden
  z.rect(-8,-2,16,5,O);z.rect(-7,-1,14,3,l);for(let x=-7;x<7;x+=4){z.line(x,-1,x+2,1,L);z.line(x+2,-1,x,1,L);z.pix(x+1,0,'#e0b277');z.pix(x+3,0,X)}
  // Handschlaufe
  z.poly([[-13,2],[-10,2],[-10,6],[-12,10],[-15,11],[-18,9],[-18,6],[-15,2]],O);z.line(-11,3,-11,6,L);z.line(-11,6,-13,9,L);z.line(-13,9,-15,10,l);z.line(-16,9,-17,7,l);z.line(-17,6,-14,3,l);z.loch(-15,6,2,2);z.rect(-13,-2,3,5,L);z.rect(-13,1,3,2,l);z.pix(-14,0,O);
  // Klinge: Säbelbogen, Spalte für Spalte; vorn breiter, Rücken dort mit Absatz, Spitze zurück auf der Achse
  const F=[],kurve=(P,x)=>{let i=0;while(i<P.length-2&&x>P[i+1][0])i++;const[a,b]=P[i],[c,d]=P[i+1];return Math.round(b+(d-b)*(x-a)/(c-a))},OB=[[22,-2],[27,-1],[31,1],[36,3],[39,3],[42,1],[48,0],[54,0]],UN=[[22,3],[25,4],[29,6],[33,8],[37,9],[42,9],[46,7],[50,4],[54,0]];
  for(let x=22;x<=54;x++)F.push([x,kurve(OB,x),kurve(UN,x)]);
  for(const[x,o,u]of F)z.rect(x,o-1,1,u-o+3,R);
  for(const[x,o,u]of F)for(let y=o;y<=u;y++){const s=u-o,vorn=x>40;z.pix(x,y,x>52?H:y===u?H:y===u-1&&s>2?N:y===o?(vorn?H:N):y===o+1&&s>4?(vorn?M:D):y===o+2&&s>5&&!vorn?K:M)}
  // Schmiedezeichen und Scharten
  z.pix(42,5,D);z.pix(44,5,D);z.pix(43,4,D);z.pix(43,6,D);const s=F[13];z.pix(s[0],s[2],R);z.pix(s[0],s[2]+1,R);z.pix(F[8][0],F[8][2],D);
  // Tülle mit zwei Wülsten, Schaftfeder mit Nägeln
  z.line(12,0,18,0,G);z.pix(13,0,B);z.pix(17,0,B);
  z.rect(18,-3,9,7,R);z.rect(19,-2,7,5,G);z.line(19,-2,25,-2,H);z.line(19,2,25,2,D);for(const x of[19,24]){z.rect(x,-3,2,7,B);z.rect(x,2,2,2,C);z.pix(x,-3,'#fbe3a0')}
  // lose Riemenenden an der Tülle
  z.rect(14,-2,4,5,O);z.rect(15,-1,2,3,L);z.pix(15,1,l);z.poly([[14,2],[17,2],[15,7],[12,10],[11,9],[13,6]],O);z.line(15,2,14,6,L);z.line(14,6,12,8,l);z.poly([[14,-1],[17,-1],[14,-6],[10,-7],[10,-5],[12,-4]],O);z.line(15,-2,13,-5,L);z.line(13,-5,11,-6,l)}
});
