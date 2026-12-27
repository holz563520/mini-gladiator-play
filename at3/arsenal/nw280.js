// NW280 Public Announcement (Wurfspeer T, Turnierpreis). Erfunden, nach den öffentlichen Aushängen der Römerzeit (geweißte Tafeln der Acta Diurna in Rom, angeschlagene Papyri in Ägypten): ein kaiserlicher Wurfspieß, dessen Spitze ein großer vierkantiger Nagel zum Anschlagen ist, darunter ein Pergament mit rotem Siegel. In der Hand ist es eingerollt, im Flug und im Sieg rollt es aus.
(()=>{let F0=-9,FL=-9,S0=-9,SL=-9;      // Beginn und letztes Bild von Flug und Jubel (den Preis gibt es je Welt nur einmal)
AT3ARSENALBILD.neu('nw280',{
 satz:'Hear ye. Effective immediately, and through the back.',
 spitze:44,
 flaechen:[[28,-4,16,9]],
 male(z,q){const R='#170d0c',C='#a3201f',c='#f0644a',d='#5f1013',G='#e8b030',N='#fff4b4',g='#996318',M='#aebcc4',L='#dde8ec',H='#ffffff',D='#56656e',P='#4b1c52',p='#a35bb0';
  // Schaft: kaiserliches Rot mit Goldringen
  z.rect(-17,-2,44,5,R);z.rect(-16,-1,42,3,C);z.line(-16,-1,25,-1,c);z.line(-16,1,25,1,d);for(const x of[-12,-10]){z.rect(x,-1,1,3,G);z.pix(x,-1,N)}
  // Fuß: Schalltrichter eines Heroldshorns
  z.poly([[-21,-5],[-18,-3],[-14,-2],[-14,3],[-18,4],[-21,6]],R);z.poly([[-20,-3],[-18,-2],[-14,-1],[-14,2],[-18,3],[-20,4]],G);z.line(-20,-3,-18,-2,N);z.line(-18,-1,-14,-1,N);z.line(-18,2,-14,1,g);z.line(-20,-3,-20,4,N);z.pix(-20,0,g);z.pix(-20,1,g);
  // Griff: Purpurleder mit Goldfaden
  z.rect(-7,-2,14,5,R);z.rect(-6,-1,12,3,P);for(let x=-6;x<6;x+=2)z.line(x,1,x+1,-1,p);z.rect(-8,-2,2,5,G);z.pix(-8,-2,N);z.pix(-7,2,g);z.rect(6,-2,2,5,G);z.pix(6,-2,N);z.pix(7,2,g);
  // zwei Goldösen, an denen die Pergamentrolle hängt
  for(const x of[10,21]){z.rect(x-1,-3,4,7,R);z.rect(x,-2,2,5,G);z.line(x,-2,x+1,-2,N);z.line(x,2,x+1,2,g)}
  // Spitze: vierkantiger Nagel, dahinter der breite geschmiedete Nagelkopf
  z.rect(24,-6,5,13,R);z.rect(25,-5,3,11,M);z.line(25,-5,25,5,H);z.line(27,-5,27,5,D);z.pix(26,-5,H);z.pix(26,5,D);z.rect(25,-1,2,3,G);z.pix(25,-1,N);
  z.poly([[28,-3],[34,-3],[44,0],[44,1],[34,4],[28,4]],R);z.poly([[28,-2],[34,-2],[43,0],[43,1],[34,3],[28,3]],M);z.line(28,-2,34,-2,H);z.line(35,-1,42,0,H);z.line(28,-1,36,-1,L);z.line(28,0,41,0,H);z.line(28,1,40,1,D);z.line(28,2,35,2,D);z.pix(43,0,H)},
 // Pergament: u = wie weit es ausgerollt ist. Die Pose sagt „sieg“ nur, solange ein Mann die Waffe hält; fehlt das Feld, fliegt sie, steckt, liegt oder hängt in der Kammer.
 lebt(k,t,p){const hand='sieg'in p,a=p.angle||0;let u=0,fl=0;
  if(!hand){if(t-FL>.2||t<FL)F0=t;FL=t;u=t?Math.min(1,(t-F0)/.28):1;fl=t?1:0}
  else if(p.sieg){if(t-SL>.3||t<SL)S0=t;SL=t;u=Math.min(1,(t-S0)/.6)}
  const o=Math.cos(a)<-.15?-1:1,n=Math.round(u*8),sx=fl?-1.5:Math.max(-1.3,Math.min(1.3,Math.sin(a)*1.4*o)),Q=[],w=fl?14:4;
  for(let i=0;i<=n;i++)Q.push(Math.round(10+sx*i+(n?Math.sin(t*w-i*.7)*i*.13:0)),o>0?3+i*2:-4-i*2);
  const e=Q.length-2,x=Q[e],y=Q[e+1];
  k.fillStyle='#170d0c';for(let i=0;i<e;i+=2)k.fillRect(Q[i]-1,Q[i+1]-(o>0?0:1),15,3);const h=u>.6?2:4,v=y-(o>0?0:h-2);k.fillRect(x-2,v-1,17,h+2);
  if(n){k.fillStyle='#f3e3b8';for(let i=0;i<e;i+=2)k.fillRect(Q[i],Q[i+1],13,2);k.fillStyle='#7a5436';for(let i=2;i<e;i+=4)k.fillRect(Q[i]+2,Q[i+1],i%8===2?9:7,1)}
  // die Rolle selbst, je weiter ausgerollt, desto dünner; Goldknäufe, Siegel
  k.fillStyle='#e2c88e';k.fillRect(x-1,v,15,h);k.fillStyle='#fff6d8';k.fillRect(x,v,13,1);k.fillStyle='#e8b030';k.fillRect(x-1,v,1,h);k.fillRect(x+13,v,1,h);
  k.fillStyle='#c8281f';k.fillRect(x+5,v+(o>0?h-3:0),3,3)}
})})();
