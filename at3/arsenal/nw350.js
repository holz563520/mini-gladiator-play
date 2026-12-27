// NW350 Stonebow (Armbrust 3). Vorbild: italienischer Kugelschnepper, 16. und 17. Jh. (V&A O97584; Worcester 49854; Metropolitan Museum 33746): sehr schlanker Schaft mit tief ausgesägtem U zwischen Bogen und Schloss, damit Kugel und Hand sich nicht treffen, Buckel über dem Schloss, hinten ein Knauf wie ein Pilz, vorn ein Gabelvisier mit Perle; doppelte Sehne mit Spreizhölzern, in der Mitte die Ledertasche mit der Tonkugel.
// Der Kampf malt bei jeder geladenen Armbrust einen Bolzen auf die Achse. Darum läuft hier eine Stahlschiene genau dort über das U, und lebt legt sie wieder über den Bolzen: zu sehen ist nur die Kugel in der Tasche.
(()=>{
const R='#171211',W='#6d3f25',V='#a26a3d',H='#cf9a63',X='#43251a',N='#efe6cb',U='#b5a47e',S='#55656f',M='#91a4ae',G='#e4efef',D='#37434b',B='#d6ac50',C='#8a672a',T='#b9694a',L='#5a3a28';
AT3ARSENALBILD.neu('nw350',{
 satz:'For small birds and large witnesses.',
 spitze:33,
 flaechen:[[22,-6,11,12]],
 male(z,q){
  const rund=(p,w,c)=>{for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[e,f]=p[i],n=Math.ceil(Math.hypot(e-a,f-b)*2),h=w>>1;for(let k=0;k<=n;k++)z.rect(Math.round(a+(e-a)*k/n)-h,Math.round(b+(f-b)*k/n)-h,w,w,c)}};
  // Stahlbogen: dünn und federnd, vergoldete Bänder, die Enden zu kleinen Schnecken gerollt
  for(const s of[-1,1]){const p=[[26,0],[26,s*6],[24,s*12],[20,s*17],[15,s*20],[11,s*22]];rund(p,4,R);rund([[11,s*22],[9,s*25],[11,s*27],[14,s*26]],3,R);rund(p,2,S);for(let i=1;i<p.length;i++)z.line(p[i-1][0],p[i-1][1],p[i][0],p[i][1],i<4?M:G);
   z.line(10,s*23,9,s*25,M);z.pix(10,s*26,G);z.pix(11,s*27,G);z.pix(13,s*26,M);z.pix(14,s*25,B);z.rect(24,s*9-1,3,2,B);z.rect(18,s*17-1,3,2,B)}
  // Abzug: langer Bügel unter dem Schaft
  rund([[-6,4],[-8,8],[-13,9],[-18,7]],3,R);z.line(-6,4,-8,8,M);z.line(-8,8,-13,9,M);z.line(-13,9,-18,7,G);
  // Schaft: hinten gerade, Buckel über dem Schloss, dann das tiefe U, vorn der Block für den Bogen
  z.poly([[-18,-2],[-13,-2],[-10,-5],[-6,-6],[-2,-4],[1,0],[4,5],[9,8],[14,8],[18,5],[21,-1],[23,-4],[31,-4],[33,-2],[33,2],[31,4],[25,4],[22,8],[17,12],[12,13],[6,12],[1,9],[-3,5],[-8,4],[-13,3],[-18,3]],R);
  z.poly([[-18,-1],[-12,-1],[-9,-4],[-6,-5],[-3,-3],[0,1],[3,6],[8,9],[14,9],[19,6],[22,0],[24,-3],[31,-3],[32,-1],[32,1],[31,3],[24,3],[21,7],[16,11],[12,12],[7,11],[2,8],[-2,4],[-8,3],[-13,2],[-18,2]],W);
  z.line(-17,-1,-12,-1,H);z.line(-11,-2,-9,-4,H);z.line(-8,-4,-5,-4,H);z.line(-3,-2,0,1,V);z.line(1,3,3,6,V);z.line(4,7,8,9,H);z.line(8,9,14,9,H);z.line(15,8,19,6,V);z.line(20,4,22,0,V);
  z.line(-17,2,-13,2,X);z.line(3,8,7,11,X);z.line(8,11,15,11,X);z.line(17,10,21,6,X);
  // Hirschhorn: Adern im U, Rosette am Schloss, Punkte am Kolben
  z.line(6,10,14,10,N);z.pix(4,9,N);z.pix(17,9,N);z.pix(19,8,U);z.pix(2,7,U);for(const x of[-15,-13])z.pix(x,0,N);
  z.pix(-7,-1,N);z.pix(-9,-1,N);z.pix(-8,-2,N);z.pix(-8,0,N);z.pix(-8,-1,B);
  // Knauf wie ein Pilz
  z.poly([[-17,-4],[-20,-4],[-22,-2],[-22,3],[-20,5],[-17,5]],R);z.rect(-20,-3,2,7,N);z.rect(-21,-1,1,3,N);z.line(-19,3,-19,-2,U);z.pix(-20,-3,'#fffaf0');
  // Bogenhalterung vorn: Eisenbeschlag mit Keil
  z.rect(24,-3,4,6,R);z.rect(25,-2,2,4,S);z.pix(25,-2,G);z.pix(26,1,D);z.pix(31,-1,N);z.pix(31,1,N);
  // Gabelvisier vorn mit Perle, Lochvisier hinten
  rund([[29,-4],[28,-8],[28,-11]],2,R);rund([[31,-4],[33,-8],[33,-11]],2,R);z.line(29,-4,28,-10,M);z.line(31,-4,33,-10,M);z.pix(28,-11,B);z.pix(33,-11,B);z.line(29,-8,32,-8,U);z.rect(30,-9,2,2,N);
  z.rect(-13,-12,4,11,R);z.rect(-12,-11,2,8,M);z.line(-12,-11,-12,-4,G);z.pix(-12,-9,R);z.pix(-11,-9,R);z.pix(-12,-6,R);z.pix(-11,-6,R);
  // Schiene
  z.rect(-3,-2,26,4,R);z.rect(-3,-1,27,1,M);z.rect(-3,0,27,1,S);z.pix(-2,-1,G);
  // Nuss, die die Tasche hält
  z.rect(-6,-4,4,5,R);z.rect(-5,-3,2,3,B);z.pix(-5,-3,'#f7e2a4');z.pix(-4,-1,C)},
 // zweite Sehne, Spreizhölzer, Tasche und Kugel wandern mit der Spannung mit
 lebt(c,t,p){const n=Math.round(12-17*(p.tension==null?1:p.tension));
  if(p.loaded){c.fillStyle=R;c.fillRect(24,-3,8,6);c.fillStyle=W;c.fillRect(28,-2,4,4);c.fillStyle=S;c.fillRect(25,-2,2,4);c.fillStyle=M;c.fillRect(n,-1,24-n,1);c.fillStyle=S;c.fillRect(n,0,24-n,1);c.fillStyle=N;c.fillRect(31,-1,1,1)}
  c.strokeStyle='#dccdab';c.lineWidth=1;c.beginPath();c.moveTo(12,-20);c.lineTo(n+3,-3);c.moveTo(12,20);c.lineTo(n+3,3);c.stroke();
  const x=Math.round((n+11)/2);c.fillStyle=X;c.fillRect(x-1,-12,4,2);c.fillRect(x-1,10,4,2);
  c.fillStyle=R;c.fillRect(n-2,-4,5,8);c.fillStyle=L;c.fillRect(n-1,-3,3,6);c.fillStyle='#b98457';c.fillRect(n-1,-3,1,6);
  if(p.loaded){c.fillStyle=R;c.fillRect(n+1,-3,6,6);c.fillStyle=T;c.fillRect(n+2,-3,4,6);c.fillRect(n+1,-2,6,4);c.fillStyle='#e39a78';c.fillRect(n+2,-2,2,2)}}
})})();
