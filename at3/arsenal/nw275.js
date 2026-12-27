// NW275 Obsidian Feather (Wurfspeer 5). Vorbild: Wurfpfeile der Azteken für die Speerschleuder, 14. bis 16. Jh.: Schaft aus Holz oder gegliedertem Rohr, Spitze aus Obsidian mit Kerben zum Festbinden, am Ende eine Adlerfeder und eine Daunenfeder (Bilderhandschrift von Huexotzinco, 1560). Der bunte Federkamm hinter der Spitze ist erfunden, nach aztekischem Federschmuck.
AT3ARSENALBILD.neu('nw275',{
 satz:'Glass breaks. Preferably after it is inside.',
 spitze:42,
 flaechen:[[25,-7,17,15]],
 male(z,q){const R='#140f12',W='#c39a55',V='#ecca84',X='#80602f',O='#191422',o='#3a3050',P='#7d68b8',H='#d9ecff',Q='#1f9a5a',e='#74dd8a',C='#d2302a',c='#ff8562',T='#1f8fb8',t='#7fe0ea',G='#e8b53c',F='#efe4cc',B='#5b3b24',S='#e9dcc0',s='#a88f66';
  // Schaft: gegliedertes Rohr
  z.rect(-20,-2,45,5,R);z.rect(-19,-1,43,3,W);z.line(-19,-1,24,-1,V);z.line(-19,1,24,1,X);for(const x of[-12,9]){z.rect(x,-1,1,3,X);z.pix(x+1,-1,'#fff0c0')}
  // hinten: Adlerfeder oben, Daune unten
  z.poly([[-20,-7],[-13,-7],[-8,-2],[-17,-2]],R);z.poly([[-18,-6],[-13,-6],[-10,-2],[-16,-2]],F);z.line(-16,-6,-14,-3,B);z.line(-13,-5,-11,-3,B);z.poly([[-20,3],[-14,3],[-14,6],[-18,6],[-20,5]],R);z.rect(-19,3,4,2,'#ffffff');z.pix(-17,4,F);z.line(-18,5,-16,5,F);
  // Griff: roter Baumwollfaden
  z.rect(-7,-2,14,5,R);z.rect(-6,-1,12,3,'#9e2a22');for(let x=-6;x<6;x+=3){z.line(x,1,x+1,-1,c);z.pix(x+2,0,G)}
  // Federkamm: rot, grün, türkis; oben und unten, leicht nach hinten geneigt, die grüne am längsten
  const feder=(x,l,f,h,u)=>{for(let i=0;i<l;i++){const y=u*(3+i),v=x-Math.floor(i/3),w=i===l-1?0:i>l-3?2:3;z.rect(v-1,y,w+2,1,R)}for(let i=0;i<l-1;i++){const y=u*(3+i),v=x-Math.floor(i/3),w=i>l-4?2:3;z.rect(v,y,w,1,f);z.pix(v+(u<0?0:1),y,h)}z.pix(x-Math.floor((l-2)/3),u*(3+l-2),G)};
  for(const u of[-1,1]){feder(13,6,C,c,u);feder(21,6,T,t,u);feder(17,u<0?10:8,Q,e,u)}
  z.rect(12,-3,13,7,R);z.rect(13,-2,11,5,C);z.line(13,-2,23,-2,c);z.line(13,2,23,2,'#7a1614');for(let x=14;x<24;x+=3){z.rect(x,-1,2,3,G);z.pix(x,-1,'#fff2b0');z.pix(x+1,1,'#9a6b1c')}
  // Spitze: schwarzes Glas, breites Blatt mit gemuschelten Schuppen und durchscheinender Kante
  z.poly([[25,-1],[27,-5],[30,-6],[34,-5],[42,0],[42,1],[34,6],[30,7],[27,6],[25,2]],R);z.poly([[26,-1],[28,-4],[30,-5],[34,-4],[41,0],[41,1],[34,5],[30,6],[28,5],[26,2]],O);
  z.line(28,-4,30,-5,P);z.line(30,-5,33,-4,H);z.line(34,-4,40,0,P);z.pix(36,-3,H);z.pix(40,0,H);z.line(28,5,30,6,o);z.line(30,6,34,4,P);z.line(34,4,40,1,o);
  z.line(28,-1,30,-3,o);z.line(31,1,34,-2,o);z.line(29,3,31,4,o);z.line(33,3,35,1,o);z.pix(30,-3,P);z.pix(31,-3,H);z.pix(34,-2,P);z.pix(35,-1,H);z.pix(36,0,P);z.pix(32,3,P);
  // Kerben, mit heller Faser fest gewickelt
  z.rect(24,-3,5,7,R);z.rect(24,-2,4,5,S);z.line(24,2,25,-2,s);z.line(26,2,27,-2,s)}
});
