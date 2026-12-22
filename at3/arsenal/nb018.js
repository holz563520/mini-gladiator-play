// NB018 Standing Ovation (verstärkter Gürtel T, Turnierpreis). Kranz aus kleinen goldenen Händen, die klatschen, auf rotem Samt mit Goldsaum. Die Paare klatschen abwechselnd; fällt der Träger, setzen sie sich.
AT3ARSENALBILD.neu('nb018',{
 satz:'They only sat down when he fell.',
 deckt:true,
 // Bild 0 bis 3 = Klatschen (0 und 2 offen, 1 und 3 zusammen), 4 = gesenkt. Im Stehen Beifall mit Pausen, in Bewegung durchgehend
 bilder:5,
 lebt(t,o){if(Math.abs(Math.sin(o.neigung||0))>.75)return 4;const los=(o.geht||0)>0||Math.abs(o.schwung||0)>.15;return los||t%3.4<2?Math.floor(t*(los?11:8))%4:0},
 guertel(z,q,back){const f=z.f,p=z.p,V='#97222f',VH='#c23f4e',VD='#5e121c',G=f.gold,H=f.goldh,D=f.goldd,n=z.bild;
  // Samt in drei Lappen mit Falten und Fransen
  [[-10,-3],[-3,3],[3,10]].forEach(([a,b],i)=>{z.teil('behang',i,-27);const l=back?10:i===1?12:11;z.r(a-1,-28,b-a+2,l+3,f.k);z.r(a,-28,b-a,l,V);for(let x=a;x<b;x+=3){z.r(x,-28,1,l,VH);if(x+2<b)z.r(x+2,-28,1,l,VD)}
   z.r(a,-28+l-1,b-a,2,G);z.r(a,-28+l-1,b-a,1,H);for(let x=a;x<b;x+=2)z.r(x,-27+l,1,1,D)});
  z.teil('band');
  // drei Paar Hände hinter dem Band, je Zeile von innen nach außen: Zeigefinger, Mittelfinger (länger), kleiner Finger im Schatten, Daumen nach innen, weiße Manschette über dem Band
  const F={H,G,D,W:'#fff3dc'},OFFEN=['.H.','GHD','GHD','GGD','GG.','WW.'],ZU=['DH.','DHG','DHG','DHG','DGG','WW.'],PAAR=[-8,0,8];
  for(const farbe of [0,1])PAAR.forEach((c,i)=>{const zu=n===1&&i!==1||n===3&&i===1,y=n===4?-33:zu?-37:-36,rand=zu?0:1;
   for(const s of [-1,1])(zu?ZU:OFFEN).forEach((zeile,r)=>{for(let k=0;k<3;k++){const t=zeile[k];if(t==='.')continue;const x=s<0?c-1-rand-k:c+rand+k;if(n===4&&(r>2||x<-10||x>9))continue;if(farbe)z.r(x,y+r,1,1,F[t]);else z.r(x-1,Math.max(-37,y+r-1),3,3,f.k)}
    if(!zu&&r===3&&n!==4){const x=s<0?c-1:c;if(farbe)z.r(x,y+3,1,1,s<0?H:G);else z.r(x-1,y+2,3,3,f.k)}});
   // dunkler Samt zwischen den offenen Händen
   if(farbe&&!zu&&n!==4)z.r(c-1,y+1,2,2,VD);
   // ein Funke, wenn die Hände zusammenschlagen
   if(zu&&farbe){if(c>-8)z.r(c-5,y,1,1,'#fffbe0');if(c<8)z.r(c+4,y,1,1,'#fffbe0')}});
  z.r(-11,-30,22,5,f.k);z.r(-10,-29,20,3,V);z.r(-10,-29,20,1,H);z.r(-10,-27,20,1,D);for(let x=-9;x<10;x+=3)z.r(x,-28,1,1,G);
  if(back)return;p.scheibe(z,0,-26,4,G);p.kreis(z,0,-26,2,VD);z.r(-1,-27,3,3,V);z.r(-1,-27,1,1,'#ffb3a8');z.r(0,-30,1,1,'#fffbe0')}
});
