// NS017 Sun of Thebes (Buckler 6). Vorbild: der Strahlenstern hellenistischer Bronzeschilde (Christie's, Getty: Schild des Pharnakes mit gezacktem Rand) und der gerahmte Sonnenkopf auf den vergoldeten Tonschilden aus Eretria, ohne Gesicht: Kuppel aus vergoldeter Bronze, Ring aus Punkten, zwölf Strahlen über den Rand hinaus, abwechselnd lang und kürzer.
(function(){
const TAU=Math.PI*2,R=5.6;
// Strahl unter x/y: [Nummer, Abstand von der Achse, halbe Breite] oder null
const strahl=(x,y)=>{const r=Math.hypot(x,y);if(r<3)return null;const i=Math.round(Math.atan2(y,x)/TAU*12),a=i*TAU/12,u=x*Math.cos(a)+y*Math.sin(a),v=y*Math.cos(a)-x*Math.sin(a),n=(i+12)%12,L=n%3?10:10.7,w=.5+1.5*(1-(u-5)/(L-5));return u<=L&&Math.abs(v)<=w?[n,v,w]:null};
const drin=(x,y)=>x*x+y*y<=R*R||!!strahl(x,y);
const G='#e0a92f',C='#ffe07a',W='#fffce0',M='#b97b20',S='#7c4a14',X='#3f230c',E='#20404f';
AT3ARSENALBILD.neu('ns017',{
 satz:'Look straight at it once. Nobody has needed twice.',
 umriss:drin,
 vorn(z,q){const f=z.farben;
  // Strahlen mit Grat: Lichtseite hell, Schattenseite dunkel, an der Wurzel tief
  for(let y=-14;y<=14;y++)for(let x=-14;x<=14;x++){const s=strahl(x,y);if(!s)continue;const a=s[0]*TAU/12,l=(-Math.sin(a))*s[1]*-1+Math.cos(a)*s[1]*-1,r=Math.hypot(x,y),o=x+y<0;z.pix(x,y,r<6.4?S:Math.abs(s[1])<.55?(o?W:C):l>0?(o?C:G):(o?G:M))}
  // Scheibe: Rand, Ring aus dunklem Schmelz mit Goldpunkten
  for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++){const r=Math.hypot(x,y),l=(-x-y)/(r||1);if(r>R)continue;z.pix(x,y,r>4.6?(l>.6?W:l>-.3?C:G):r>2.8?E:X)}
  for(let i=0;i<8;i++){const a=(i+.5)*TAU/8;z.pix(Math.cos(a)*3.9,Math.sin(a)*3.9,Math.cos(a)+Math.sin(a)<.4?C:G)}
  // Kuppel, blank poliert, vier Steine in der Farbe des Hauses
  for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){const r=Math.hypot(x,y),l=x+y;if(r<=2.3)z.pix(x,y,l<-1?C:l<2?G:M)}
  z.pix(-1,-1,W);z.pix(-1,0,W);z.pix(0,-1,W);z.pix(1,1,S);
  z.pix(0,3,f.stoff);z.pix(3,0,f.stoff);z.pix(-3,0,f.stoff);z.pix(0,-3,f.stoff)},
 hinten(z,q){const f=z.farben,B='#a06a2a',L='#cf9a4a',D='#6d4218';
  // rohe Bronze ohne Vergoldung, die Grate der Strahlen als Rinnen
  for(let y=-14;y<=14;y++)for(let x=-14;x<=14;x++){const s=strahl(x,y);if(s)z.pix(x,y,Math.abs(s[1])<.55?D:x+y<0?L:B)}
  for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++){const r=Math.hypot(x,y),l=x+y;if(r<=R)z.pix(x,y,r>4.6?(l<0?L:B):l<-3?'#8d5a3a':l>3?'#532f1c':'#70432a')}
  // Nieten im Lederfutter, hohle Kuppel, Griff mit vergoldeten Laschen
  for(const[x,y]of[[-2,-4],[2,-4],[-2,4],[2,4]])z.pix(x,y,C);
  z.kreis(0,0,3,X);z.kreis(0,0,2,'#1d1510');z.rect(-4,-1,9,3,X);z.rect(-4,-1,9,2,f.leder);z.line(-4,-1,4,-1,'#c99561');for(const x of[-2,0,2])z.pix(x,0,'#4a2e1c');
  for(const x of[-5,4]){z.rect(x,-2,2,5,S);z.rect(x,-2,1,4,G);z.pix(x,-2,W)}}
});
})();
