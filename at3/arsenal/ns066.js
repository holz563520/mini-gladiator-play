// NS066 Celtic Long (Scutum 2). Vorbild: die Eichenschilde aus La Tène am Neuenburger See (3. Jh. v. Chr.): langes flaches Brett mit geraden Seiten und runden Enden, über die ganze Höhe eine Holzrippe, die über dem Griffloch zum Gerstenkorn anschwillt, darüber ein Eisenband mit zwei genieteten Flügeln. Bemalung: Ranken im Latène-Stil, frei erfunden.
(()=>{const drin=(x,y,b)=>{const h=Math.max(0,Math.abs(y)-13);return Math.abs(x)<=b&&x*x/((b+.4)*(b+.4))+h*h/((b+.4)*(b+.4))<=1};
AT3ARSENALBILD.neu('ns066',{
 satz:'Long enough to be buried on. Most were.',
 umriss:(x,y)=>drin(x,y,7),
 vorn(z,q){const rot=z.farben.stoff==='#854b3e',F=rot?['#94412f','#b25c42','#6e2e25','#4d201c']:['#587043','#748c57','#42562f','#2d3c22'],C='#ecdfb4',S='#bfa872',L='#8a5a34',l='#c08a55',d='#4d2f1c',E='#98a5aa',H='#dde6e6',D='#56636a',X='#2a3136';
  z.rect(-8,-21,17,43,F[0]);
  // flaches Brett: Licht links oben, Schatten rechts unten, Lederkante mit Naht
  for(let y=-20;y<=20;y++)for(let x=-7;x<=7;x++){if(!drin(x,y,7))continue;if(!drin(x,y,5.6)||Math.abs(y)>18)z.pix(x,y,(x+y*.3<-2)?(y&1?l:'#e0b27a'):x+y*.3<4?(y&1?L:l):(y&1?d:L));else{const t=x/6+y/22;z.pix(x,y,t<-.75?F[1]:t>.85?F[2]:F[0])}}
  // Ranken: eine Wellenlinie je Viertel, in jeder Bucht eine Beere, oben und unten gegengleich
  const R=[3,4,5,5,4,3,2,2,3,4,5,5];
  for(const t of [-1,1])for(const s of [-1,1]){R.forEach((a,i)=>z.pix(s*a,t*(16-i),s<0||t<0?C:S));z.pix(s*2,t*13,'#e0a03c');z.pix(s*5,t*9,'#e0a03c');z.pix(s*5,t*10,'#e0a03c')}
  // Rippe, zur Mitte hin zum Gerstenkorn geschwollen
  z.rect(-1,-19,3,39,d);z.rect(-1,-19,2,39,L);z.rect(-1,-19,1,39,l);
  z.poly([[.5,-10],[4,-3],[4,4],[.5,11],[-3,4],[-3,-3]],d);z.poly([[.4,-9],[3,-3],[3,3],[.4,9],[-3,3],[-3,-3]],L);z.poly([[0,-8],[0,8],[-3,3],[-3,-3]],l);z.line(0,-8,0,8,'#e8c08a');
  // Eisenband über dem Gerstenkorn, zwei Flügel mit Nieten
  z.rect(-6,-3,13,7,X);z.rect(-6,-3,13,6,E);z.rect(-6,-3,13,1,H);z.rect(-6,2,13,1,D);z.rect(-2,-3,2,6,H);z.rect(2,-2,1,5,D);z.rect(-3,-2,1,4,D);z.rect(3,-2,1,5,X);
  for(const x of [-5,5]){z.pix(x,0,X);z.pix(x,-1,H)}
  for(const y of [-14,14]){z.rect(-1,y,3,1,D);z.pix(-1,y,H)}},
 hinten(z,q){const W='#94683f',V='#b98a5a',D='#6d4a2b',X='#452c1a';
  z.rect(-8,-21,17,43,W);for(const x of [-5,-2,2,5])z.line(x,-19,x,19,D);for(const x of [-4,1,4])z.line(x,-18,x,17,V);
  for(let y=-20;y<=20;y++)for(let x=-7;x<=7;x++)if(!drin(x,y,5.6)||Math.abs(y)>18)z.pix(x,y,x+y*.3<0?(y&1?'#c08a55':'#e0b27a'):(y&1?'#4d2f1c':'#8a5a34'));
  // Griffloch in der Form des Gerstenkorns, quer davor der Griff mit Eisenbeschlag
  z.poly([[.5,-7],[4,-2],[4,3],[.5,8],[-3,3],[-3,-2]],X);z.poly([[.5,-6],[3,-2],[3,2],[.5,6],[-2,2],[-2,-2]],'#22180f');
  z.rect(-6,-1,13,3,X);z.rect(-6,-1,13,2,'#7f8c92');z.rect(-6,-1,13,1,'#cfd9dc');z.rect(-2,-1,5,2,z.farben.leder);for(const x of [-5,5])z.pix(x,0,'#2a3136')}
})})();
