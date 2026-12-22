// WAS DIE DATEI TUT: Bilder draußen vor dem Haus für den Bildschirm der Nachtarbeit (self.AT3NACHTBILD, Schritt NA10, NACHTARBEIT_FAHRPLAN.md): Hausfront in der Gasse und Dach bei Nacht.
// · front({haus, stil, seed}): Haustür, Fenster (gehen mit dem Gehör an), Laterne, Gasse. Bild vor der Haustür, Flucht durch die Tür oder am Seil aus dem Fenster, leiser Abgang.
// · dach({seed}): First, Mond, Stadt, Spalt zwischen den Häusern. Flucht über das Dach.
// Beide: S.schritt(ms) bis true (Häppchen), dann S.zeichne(g, {t, stufe, tuer 0–1, seil 0–1, sack, fackel 0–1, figuren:[{fy, male(g)}]}) in 520 × 360 Weltpunkten, S.speicher(), S.frei().
//   S.tuer, S.fenster = Fußpunkt der Tür und Mitte des Fluchtfensters, S.boden = Fußlinie der Gasse, beim Dach S.first (Fußlinie) und S.spalt [x0, x1].
// NA9b: licht = Helligkeit je Fenster (0 bis 1, fensterZahl Einträge) statt der Regel nach Gehörstufe.
// NA17: front.zeichne nimmt wach (1 Licht unter der Haustür, 1 oder 2 Licht in einem Fenster); ding(art) = Hocker, Tisch, Kerze, Laterne … der wachen Leute, schein(r, farbe) = weicher Lichtfleck.
// Zeichenhelfer, Raster und Größe (Figur 52 Punkte) aus innenraum.js (NA3). Licht wird einmal gerechnet. Menschen und Tiere sind nie gemalt (Regel 22), Dachränder ausgefranst (Regel 23).
(function(root){
'use strict';
var W=520,H=360,D=root.document,BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],Z=null;
function werk(){return Z||(Z=root.AT3INNEN.werk)}
function leinwand(w,h){var c=D.createElement('canvas');c.width=w;c.height=h;return c}
function jetzt(){return root.performance.now()}
// Baustil → Wand, Farben, Dach (Namen wie baustil in daten/ortsbilder.json)
var PUTZ={wand:'putz',f:['#c9b594','#b7a27f','#ddccab'],sockel:'#8d6f58',dach:['#a4513a','#8a3f2e','#bd6a4c'],decke:'ziegel',holz:'#5a3a22',laden:'#4c6a62'},
 STIL={marble:PUTZ,'style-10':{wand:'putz',f:['#d8d6cb','#c4c2b8','#ecebe2'],sockel:'#4a7aa0',dach:['#c4c2b8','#aeada4','#dedcd2'],decke:'flach',holz:'#4a6a88',laden:'#3c6f9c'},
 mudbrick:{wand:'lehm',f:['#b08a5c','#9c784e','#c49f70'],sockel:'#7c5c3a',dach:['#8a6a42','#745634','#a08050'],decke:'flach',holz:'#5c3e22',laden:'#8a4a30'},
 'step-pyramid':{wand:'quader',f:['#a59878','#92866a','#b9ac8a'],sockel:'#6e6650',dach:['#92866a','#7e735a','#b9ac8a'],decke:'flach',holz:'#5a3a22',laden:'#7a3a2c'},
 'style-12':{wand:'quader',f:['#8f8a80','#7d786f','#a39e92'],sockel:'#5e5a54',dach:['#7d786f','#68645d','#a39e92'],decke:'flach',holz:'#4a3424',laden:'#5a4a3a'},
 pagoda:{wand:'holz',f:['#6a4330','#583626','#7c523b'],sockel:'#4a4a4e',dach:['#46525c','#38434c','#5a6872'],decke:'ziegel',holz:'#3a2218',laden:'#d8cba6'},
 fieldstone:{wand:'feld',f:['#8b8478','#777065','#a09a8c'],sockel:'#5c574e',dach:['#a08a4c','#86713c','#baa562'],decke:'stroh',holz:'#4c3420',laden:'#4a5a3c'},
 palisade:{wand:'fach',f:['#cbbb98','#b7a784','#dccdab'],sockel:'#6a5f52',dach:['#8a7648','#726038','#a28e5a'],decke:'stroh',holz:'#4a2f1c',laden:'#6a3426'},
 'style-09':{wand:'holz',f:['#7a5a3a','#664a2e','#8e6c48'],sockel:'#5a544c',dach:['#6f7a48','#5a6438','#86925a'],decke:'stroh',holz:'#3e2816',laden:'#7a3a26'},
 stilts:{wand:'holz',f:['#96804e','#806c3e','#aa945e'],sockel:'#4c4434',dach:['#8f7f46','#776836','#a8985a'],decke:'stroh',holz:'#5c4826',laden:'#5a7a52'},
 'style-11':{wand:'lehm',f:['#a86f48','#925d3a','#bc8258'],sockel:'#6e4428',dach:['#b09858','#947e44','#c8b070'],decke:'stroh',holz:'#5a3820',laden:'#a8883c'},
 tents:{wand:'tuch',f:['#b09668','#9b8256','#c4aa7a'],sockel:'#6e5738',dach:['#8a3a2e','#742e24','#a24c3c'],decke:'tuch',holz:'#5a4022',laden:'#7a3428'}};
var STOCK={shack:1,cottage:1,tenement:3,townhouse:2,domus:2,villa:2,palazzo:3};

function mauer(g,S,y0,y1,s){var R=Z.R,hs=Z.hs,f=S.f,x,y,i;
 if(S.wand==='putz'||S.wand==='lehm'||S.wand==='fach'){R(g,0,y0,W,y1-y0,f[0]);for(y=y0;y<y1;y+=2)for(i=0;i<16;i++){x=hs(i,y,s)*W|0;R(g,x,y,4+(hs(x,y,s)*14|0),1,hs(y,x,s)<.5?f[1]:f[2])}
  if(S.wand==='lehm')for(y=y0+7;y<y1;y+=11)for(x=(y&1)*9-9;x<W;x+=22){R(g,x,y,21,1,Z.shade(f[1],.82));R(g,x+20,y-10,1,10,Z.shade(f[1],.86))}
  else for(i=0;i<9;i++){x=hs(i,3,s+y0)*W|0;y=y0+hs(i,4,s+y0)*(y1-y0)*.7|0;var w=12+(hs(i,5,s)*22|0),h=5+(hs(i,6,s)*7|0);if(y+h+2>y1)continue;for(var k=0;k<h;k++)R(g,x+(hs(k,i,s)*4|0),y+k,w-(hs(i,k,s+1)*7|0),1,'#8a5a42');for(k=0;k<h;k+=3)R(g,x+4,y+k,w-9,.5,'#c8b49a')}
  if(S.wand==='fach')for(x=0;x<W;x+=65){R(g,x,y0,7,y1-y0,S.holz);R(g,x+1,y0,1,y1-y0,Z.shade(S.holz,1.35));if((x/65&1)===0)for(i=0;i<58;i+=1)R(g,x+7+i,y0+(y1-y0)*i/58,1,5,S.holz)}}
 else if(S.wand==='quader'||S.wand==='feld'){R(g,0,y0,W,y1-y0,Z.shade(f[1],.7));var ho=S.wand==='feld'?9:15;for(y=y0;y<y1;y+=ho){x=-(hs(y,1,s)*20|0);while(x<W){w=(S.wand==='feld'?12:26)+(hs(x,y,s)*14|0);var c=f[hs(y,x,s)*3|0],hh=Math.min(ho-1,y1-y);R(g,x,y,w-1,hh,c);R(g,x,y,w-1,1,Z.shade(c,1.14));R(g,x,y+hh-1,w-1,1,Z.shade(c,.84));if(S.wand==='feld'){R(g,x,y,1,1,f[1]);R(g,x+w-2,y,1,1,f[1]);R(g,x+w-2,y+hh-1,1,1,f[1])}x+=w}}}
 else if(S.wand==='holz'){for(x=0;x<W;x+=13){c=f[hs(x,2,s)*3|0];R(g,x,y0,12,y1-y0,c);R(g,x,y0,1,y1-y0,Z.shade(c,1.2));R(g,x+12,y0,1,y1-y0,Z.shade(c,.55));for(i=0;i<5;i++)R(g,x+3+(hs(x,i,s)*7|0),y0+hs(i,x,s)*(y1-y0-16),.5,8+hs(x,i,s+1)*10,Z.shade(c,.74));if(hs(x,9,s)<.3)Z.oval(g,x+6,y0+hs(x,8,s)*(y1-y0-8)+4,2,2.5,Z.shade(c,.6))}}
 else{for(x=0;x<W;x+=2){var b=.86+.2*Math.sin(x/17+Math.sin(x/53)*2);R(g,x,y0,2,y1-y0,Z.shade(f[0],b))}for(x=0;x<W;x+=130)R(g,x,y0,14,y1-y0,'rgba(120,40,30,.55)')}}
// Dachrand: ungleiche Enden, mal fehlt einer, Schattenreihe darunter
function traufe(g,S,y0,y1,s){var R=Z.R,hs=Z.hs,f=S.dach,x,y,n=0;if(S.decke==='flach'){R(g,0,y0,W,y1-y0,f[0]);R(g,0,y0,W,2,f[2]);for(x=0;x<W;x+=24)if(hs(x,1,s)<.85)R(g,x,y0-6-(hs(x,2,s)*3|0),15,8,f[hs(x,3,s)*2|0]);for(x=14;x<W;x+=44){R(g,x,y1-4,14+hs(x,4,s)*8,4,S.holz);R(g,x,y1-4,14,1,Z.shade(S.holz,1.4))}R(g,0,y1,W,3,'rgba(10,6,14,.45)');return}
 if(S.decke==='ziegel')for(y=y0;y<y1;y+=9,n++)for(x=-(n&1)*6;x<W;x+=12){var fehlt=hs(x,y,s)<.03,c=f[hs(y,x,s)*3|0],l=11+(hs(x,y,s+2)*4|0);if(fehlt&&y>y0){R(g,x,y,12,9,'#2a1a18');continue}R(g,x,y,11,l,c);R(g,x,y,11,1,Z.shade(c,1.25));R(g,x+9,y,2,l,Z.shade(c,.72));R(g,x+1,y+l-1,9,1,Z.shade(c,.62));R(g,x+11,y,1,l,'#2a1a18')}
 else for(y=y0;y<y1;y+=5)for(x=0;x<W;x+=2){c=f[hs(x,y,s)*3|0];R(g,x,y,2,6+(hs(x,y,s+1)*6|0),c);if(hs(y,x,s)<.12)R(g,x,y,1,9,Z.shade(c,.6))}
 for(x=0;x<W;x+=2)R(g,x,y1+(S.decke==='ziegel'?4:5)+(hs(x,7,s)*4|0),2,4,'rgba(10,6,14,.42)')}
function himmelJobs(J,h){for(var a=0;a<h;a+=16)(function(a){J.push(function(S){var B=['#0d1230','#111839','#162043','#1d294e','#26345a','#314166'],x,y;for(y=a;y<Math.min(h,a+16);y+=2)for(x=0;x<W;x+=2){var v=y/h*5+BAY[(y/2&3)*4+(x/2&3)]/16;Z.R(S.g,x,y,2,2,B[Math.min(5,v|0)])}})})(a)}
function himmel(g,h,s,mx,my,mr){var R=Z.R,hs=Z.hs,y,i,x;
 for(i=0;i<h*.7;i++){x=hs(i,1,s)*W|0;y=hs(i,2,s)*h*.8|0;R(g,x,y,hs(i,3,s)<.12?1.5:1,1,hs(i,4,s)<.3?'#ffe9c0':'#c8d6f4')}
 if(mr){for(i=4;i;i--)Z.oval(g,mx,my,mr+i*7,mr+i*7,'rgba(150,175,230,.07)');Z.oval(g,mx,my,mr,mr,'#e9e6cf');Z.oval(g,mx-mr*.08,my-mr*.06,mr*.9,mr*.9,'#f7f4de');[[-.35,-.2,.2],[.25,.1,.26],[-.1,.45,.16],[.4,-.4,.12],[-.5,.3,.1]].forEach(function(k){Z.oval(g,mx+k[0]*mr,my+k[1]*mr,k[2]*mr,k[2]*mr,'#d8d4ba')})}}
function skyline(g,y,s,c,hoch,lichter){var R=Z.R,hs=Z.hs,x=-10,i=0;while(x<W){var w=24+(hs(i,1,s)*34|0),h=hoch*(.45+hs(i,2,s)*.55)|0,k;R(g,x,y-h,w,h+2,c);if(hs(i,3,s)<.55)for(k=0;k<w/2;k++)R(g,x-1+k,y-h-(k*.55|0),w+2-2*k,1,c);if(hs(i,4,s)<.4)R(g,x+w*.7|0,y-h-12,4,14,c);
  if(lichter)for(k=0;k<3;k++)if(hs(i,k+5,s)<.3)R(g,x+4+k*8,y-h+6+(hs(k,i,s)*h*.4|0),2,3,hs(i,k,s)<.5?'#f0b04a':'#c9802e');x+=w;i++}}
// Licht je Bildpunkt: Mond von rechts oben, Laternen warm; Q = Lichter [x, y, Reichweite, Stärke]
function licht(g,y0,n,himmelBis,Q,boden,M){var im=g.getImageData(0,y0*2,W*2,n*2),d=im.data,x,y,i,k;for(y=y0;y<y0+n;y++)for(x=0;x<W;x++){if(y<himmelBis(x))continue;var a=(y>boden?.92:.72+.2*x/W)*(M||1),r=.50*a,gr=.58*a,b=.92*a;if(y>boden&&y<boden+10)a=.7;
  for(i=0;i<Q.length;i++){var q=Q[i],dx=x-q[0],dy=(y-q[1])*(y>boden?1.25:1),e=1-Math.sqrt(dx*dx+dy*dy)/q[2];if(e>0){e=e*e*q[3];r+=1.25*e;gr+=.82*e;b+=.36*e}}
  if(x<18||x>W-18){k=.7+.3*Math.min(x,W-x)/18;r*=k;gr*=k;b*=k}if(y>H-26){k=1-(y-H+26)*.018;r*=k;gr*=k;b*=k}
  var m=Math.max(r,gr,b),s=Math.floor(m*26+BAY[(y&3)*4+(x&3)]/16)/26/m;r*=s;gr*=s;b*=s;for(k=0;k<4;k++){i=((y-y0)*2+(k>>1))*W*8+(x*2+(k&1))*4;d[i]*=r;d[i+1]*=gr;d[i+2]*=b}}g.putImageData(im,0,y0*2)}
function schein(r,c){var k=leinwand(r*2,r*2),g=k.getContext('2d'),im=g.createImageData(r*2,r*2),x,y,o;for(y=0;y<r*2;y++)for(x=0;x<r*2;x++){var e=1-Math.hypot(x-r,y-r)/r;if(e<=0)continue;o=(y*r*2+x)*4;e=Math.floor(e*e*14+BAY[(y&3)*4+(x&3)]/16)/14;im.data[o]=c[0];im.data[o+1]=c[1];im.data[o+2]=c[2];im.data[o+3]=255*Math.min(1,e)}g.putImageData(im,0,0);return k}
function basis(jobs,zeichne,mehr){var i=0,S={w:W,h:H,da:false,laengster:0,schritt:function(ms){var t0=jetzt(),t=t0,u;while(i<jobs.length){jobs[i++](S);S.g.getImageData(0,0,1,1);      // Befehle sofort ausführen, sonst staut der Browser sie (wie innenraum.js)
  u=jetzt();S.laengster=Math.max(S.laengster,u-t);t=u;if(t-t0>=ms)break}return S.da=i>=jobs.length},anteil:function(){return i/jobs.length},zeichne:zeichne,
  speicher:function(){return[S.c,S.warm].reduce(function(s,c){return s+(c?c.width*c.height*4:0)},0)},frei:function(){[S.c,S.warm].forEach(function(c){if(c)c.width=c.height=0});S.da=false}};for(var k in mehr)S[k]=mehr[k];
 jobs.unshift(function(){S.c=leinwand(W*2,H*2);S.g=S.c.getContext('2d',{willReadFrequently:true});S.g.imageSmoothingEnabled=false;S.g.scale(2,2);S.g.fillRect(0,0,1,1);S.warm=schein(80,[255,168,74])});return S}
function fackeln(g,S,a,t,bx,fy){if(!a)return;var x=bx+(1-a)*120,i,f;g.save();g.globalCompositeOperation='lighter';for(i=0;i<2;i++){f=.8+.2*Math.sin(t*(11+i*3)+i*2);g.globalAlpha=a*f*.75;g.drawImage(S.warm,x-90+i*66,fy-150-i*8,210,210)}g.restore();
 for(i=0;i<4;i++){var sx=x+6+i*17,sy=fy-78-(i&1)*9+Math.round(Math.sin(t*9+i)*1.5);Z.R(g,sx,sy,2,fy-sy+8,'#3a2818');Z.R(g,sx,sy,1,fy-sy+8,'#8a6238');Z.R(g,sx-1.5,sy-3,5,5,'#8d929c');Z.R(g,sx-.5,sy-8,3,6,'#c3c7cf');Z.R(g,sx+.5,sy-11,1,4,'#eef0f4');if(i&1)continue;Z.R(g,sx+7,sy+14,3,24,'#5a3a20');for(f=0;f<6;f++)Z.R(g,sx+5.5+Math.sin(t*13+f+i)*1.2,sy+13-f*2.2,6-f*.8,3,['#d8451c','#f07a24','#f8a838','#ffd060','#ffe9a0','#fff6d0'][f])}}

function front(o){Z=werk();var S0=STIL[o.stil]||PUTZ,st=STOCK[o.haus]||2,s=(o.seed|0)||1,oben=st===1?116:st===2?30:0,BO=216,TX=92,TW=42,reich=/domus|villa|palazzo/.test(o.haus),J=[],zelt=S0.wand==='tuch',i;
 var FE=[[250,142,40,42],[382,142,40,42]];if(st>1)[[96,50],[206,50],[330,50],[434,50]].forEach(function(p){FE.push([p[0],p[1]+(st===2?6:0),34,42])});var FL=st>1?4:1;      // Fluchtfenster
 var kopf=function(){return st===1?68:st===2?12:0};
 himmelJobs(J,oben);J.push(function(S){var g=S.g;if(oben){himmel(g,oben,s,440,st===1?34:14,st===1?20:9);skyline(g,oben,s+5,'#0c1026',st===1?60:16,1)}});
 for(var y=oben;y<BO;y+=20)(function(y){J.push(function(S){S.g.save();S.g.beginPath();S.g.rect(0,y,W,20);S.g.clip();mauer(S.g,S0,oben,BO,s);S.g.restore()})})(y);
 J.push(function(S){var g=S.g,R=Z.R,x;R(g,0,BO-16,W,16,S0.sockel);R(g,0,BO-16,W,1.5,Z.shade(S0.sockel,1.35));for(x=0;x<W;x+=30)R(g,x+(Z.hs(x,1,s)*8|0),BO-14,1,14,Z.shade(S0.sockel,.7));if(st>1){R(g,0,118,W,5,Z.shade(S0.f[2],1.05));R(g,0,123,W,3,'rgba(20,10,20,.35)')}
  if(reich&&!zelt)[60,150,236,310,438].forEach(function(x){R(g,x-6,oben,12,BO-oben,Z.shade(S0.f[2],1.06));R(g,x-6,oben,2,BO-oben,Z.shade(S0.f[2],1.2));R(g,x+3,oben,3,BO-oben,Z.shade(S0.f[1],.86));R(g,x-9,BO-20,18,20,Z.shade(S0.f[2],.95));R(g,x-9,BO-20,18,2,Z.shade(S0.f[2],1.2));if(st>1)R(g,x-9,112,18,8,Z.shade(S0.f[2],1.12))})});
 J.push(function(S){if(oben)traufe(S.g,S0,st===1?68:12,st===1?116:30,s)});
 // Fenster mit Läden
 FE.forEach(function(f,n){J.push(function(S){var g=S.g,R=Z.R,x=f[0],y=f[1],w=f[2],h=f[3],L=S0.laden,k;R(g,x-5,y-5,w+10,h+10,Z.shade(S0.f[2],1.1));R(g,x-5,y+h+4,w+10,2,'rgba(10,6,14,.5)');R(g,x-2,y-2,w+4,h+4,'#22150f');R(g,x,y,w,h,'#141a34');R(g,x+3,y+3,8,h-9,'#1e2748');R(g,x+w/2-1,y,2,h,S0.holz);R(g,x,y+h/2-1,w,2,S0.holz);
   [x-20,x+w+5].forEach(function(lx,q){if(n===0&&q){R(g,lx,y+8,14,h-2,'rgba(10,6,14,.3)');g.save();g.translate(lx+7,y);g.rotate(.13);R(g,-7,0,14,h+2,L);for(k=3;k<h;k+=5)R(g,-5,k,10,1,Z.shade(L,.65));g.restore();return}R(g,lx-1,y-2,16,h+5,'#1a100c');R(g,lx,y-1,14,h+3,L);R(g,lx,y-1,14,1,Z.shade(L,1.4));for(k=3;k<h;k+=5){R(g,lx+2,y+k,10,1,Z.shade(L,.65));R(g,lx+2,y+k+1,10,1,Z.shade(L,1.2))}});
   if(n===2||n===4){R(g,x-3,y+h+5,w+6,7,'#6a4028');R(g,x-3,y+h+5,w+6,1,'#8d5a3a');for(k=0;k<14;k++)R(g,x-2+k*3,y+h+1+(Z.hs(k,n,s)*4|0),2,5,k%4===1?'#b0563e':['#4c6a3a','#5c7c46','#3c5630'][k%3])}})});
 // Tür
 J.push(function(S){var g=S.g,R=Z.R,x=TX,y=142,h=BO-142,k,C=zelt?'#8a7048':S0.holz;R(g,x-8,y-9,TW+16,h+9,Z.shade(S0.f[2],1.12));R(g,x-8,y-9,TW+16,2,Z.shade(S0.f[2],1.3));R(g,x-11,y-13,TW+22,5,Z.shade(S0.f[2],1.18));R(g,x-11,y-8,TW+22,2,'rgba(10,6,14,.4)');R(g,x-2,y-2,TW+4,h+2,'#160d0a');for(k=0;k<6;k++){var w=TW/6,c=Z.shade(C,1.1+.2*(Z.hs(k,3,s)-.5));R(g,x+k*w,y,w-.5,h,c);R(g,x+k*w,y,.5,h,Z.shade(c,1.35))}
  if(!zelt){[8,h-16].forEach(function(b){R(g,x,y+b,TW,5,'#2a2a30');R(g,x,y+b,TW,1,'#6a6c76');for(k=3;k<TW;k+=9)R(g,x+k,y+b+1.5,2,2,'#8b8e97')});Z.oval(g,x+TW/2,y+26,4,4,'#a8742c');Z.oval(g,x+TW/2,y+25.5,2,2,'#160d0a');R(g,x+TW-9,y+38,6,10,'#d2a044');R(g,x+TW-7,y+41,2,4,'#160d0a')}else{R(g,x+TW/2-.5,y,1.5,h,'#160d0a');for(k=8;k<h;k+=11)R(g,x+TW/2-4,y+k,9,2,'#e6d7ac')}
});
 // Gasse
 for(y=BO;y<H;y+=24)(function(y0){J.push(function(S){var g=S.g,R=Z.R,hs=Z.hs,y,x,n;R(g,0,y0,W,24,'#4c4850');for(y=y0;y<Math.min(H,y0+24);y+=8){n=y/8|0;for(x=-(hs(n,1,s)*14|0);x<W;){var w=13+(hs(x,n,s)*10|0),c=['#7d7780','#8a848a','#716b75','#968e90'][hs(n,x,s)*4|0];R(g,x+1,y+1,w-2,7,c);R(g,x+2,y+.5,w-4,1,Z.shade(c,1.22));R(g,x+1,y+7,w-2,1,Z.shade(c,.7));if(hs(x,n,s+1)<.1)R(g,x+3,y+3,w-8,3,'#5c7048');x+=w}}})})(y);
 J.push(function(S){var g=S.g,R=Z.R,hs=Z.hs,k;R(g,0,BO,TX-14,3,'rgba(10,6,14,.4)');R(g,TX+TW+14,BO,W,3,'rgba(10,6,14,.4)');for(k=0;k<W;k+=3)if((k<TX-16||k>TX+TW+16)&&hs(k,2,s)<.3)R(g,k,BO-(hs(k,3,s)*4|0),1,5,'#5c7a44');
  var x=TX;R(g,x-8,BO,TW+16,5,'#a39c90');R(g,x-8,BO,TW+16,1,'#c9c2b4');R(g,x-14,BO+5,TW+28,6,'#8d867b');R(g,x-14,BO+5,TW+28,1,'#b2ab9d')
  // Rinnsal, Fußmatte, Schilder
  for(k=0;k<W;k+=2){var ry=320+Math.sin(k/60)*4;R(g,k,ry,2,4,'#3c4458');R(g,k,ry,2,1,'#6d7a98')}
  R(g,TX-2,BO+13,TW+4,11,'#6a4a28');for(k=0;k<TW+4;k+=2)R(g,TX-2+k,BO+13,1,11,'#7f5c34');Z.text(g,'GO AWAY',TX+TW/2,BO+19,9,'#2a180c');
  Z.schild(g,'BEWARE OF THE WIFE',148,150,86,13,{px:9});R(g,190,146,1,4,'#2a2a30');
  // Regentonne, Kisten, Blumentopf mit Zettel, Besen
  R(g,470,BO-40,34,46,'#24160c');for(k=0;k<5;k++)R(g,471+k*6.5,BO-39,6,44,['#7a5630','#8a6338','#6b4d2c'][k%3]);[-34,-18,-3].forEach(function(b){R(g,470,BO+b,34,3,'#3a3b41');R(g,470,BO+b,34,1,'#8b8e97')});R(g,472,BO-40,30,3,'#2c3a58');R(g,478,BO-39,10,1,'#8fa6d4');
  R(g,322,BO-20,30,24,'#24160c');R(g,323,BO-19,28,22,'#94703f');[0,6,20].forEach(function(k){R(g,323,BO-19+k,28,1,'#5f4326')});Z.text(g,'NOT WINE',337,BO-7,8,'#2a180c');R(g,328,BO-34,20,15,'#24160c');R(g,329,BO-33,18,13,'#7a5630');R(g,329,BO-33,18,1,'#a98048');
  R(g,60,BO-8,16,14,'#24160c');R(g,61,BO-7,14,12,'#a8583c');R(g,59,BO-9,18,4,'#bd6a4c');for(k=0;k<9;k++)R(g,60+k*2,BO-19+(hs(k,1,s)*7|0),2,11,['#4c6a3a','#5c7c46','#3c5630'][k%3]);Z.zettel(g,'NO KEY HERE',34,BO+7,48,10,{px:7});
  // Laterne an der Wand
  R(g,200,166,16,2,'#2a2a30');R(g,213,166,2,8,'#2a2a30');R(g,208,173,12,2,'#2a2a30');R(g,209,175,10,13,'#ffd98a');R(g,211,177,6,9,'#fff3c8');R(g,209,175,1,13,'#2a2a30');R(g,218,175,1,13,'#2a2a30');R(g,208,188,12,2,'#2a2a30')});
 for(y=0;y<H;y+=4)(function(y){J.push(function(S){licht(S.g,y,4,kopf,[[214,184,175,1.05]],BO)})})(y);
 J.push(function(S){var g=S.g;Z.R(g,211,177,6,9,'#fff3c8');Z.R(g,210,176,8,11,'rgba(255,217,138,.6)')});
 return basis(J,function(g,q){var S=this,t=q.t||0,stufe=q.stufe||0,R=Z.R,L=[];g.imageSmoothingEnabled=false;g.drawImage(S.c,0,0,W,H);
  var an=q.licht||FE.map(function(f,n){return q.wach&&stufe<3&&n===(st>1?2:1)?.8:stufe>=3?1:stufe===2?n===(st>1?3:0)?.9:0:stufe===1?n===(st>1?3:0)?.35:0:0});
  FE.forEach(function(f,n){if(n===FL&&q.seil)return;if(an[n])scheibe(g,f,an[n]*(.92+.08*Math.sin(t*9+n*2)),S0)});
  g.save();g.globalCompositeOperation='lighter';FE.forEach(function(f,n){if(!an[n])return;g.globalAlpha=an[n]*(.4+.05*Math.sin(t*9+n*2));g.drawImage(S.warm,f[0]+f[2]/2-48,f[1]+f[3]/2-44,96,96)});if(stufe<3)g.globalAlpha=.10+.05*Math.sin(t*7.3)*Math.sin(t*3.1);if(stufe<3)g.drawImage(S.warm,158,126,112,112);g.restore();
  if(q.wach===1&&!(q.tuer>0)){R(g,TX,BO-3,TW,3,'#ffc45a');R(g,TX+2,BO-3,TW-4,1.5,'#fff0b8');g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.5;g.drawImage(S.warm,TX-14,BO-28,TW+28,64);g.restore()}      // NA17: Licht unter der Haustür
  if(q.tuer>0){var a=q.tuer,h=BO-142,hell=stufe>=3;R(g,TX,142,TW,h,hell?'#d08a3a':'#0e0a12');if(hell){R(g,TX+4,150,TW-8,h-8,'#e8ac54');R(g,TX+10,160,TW-20,h-18,'#f4cc7c');g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.55*a;g.drawImage(S.warm,TX-50,BO-50,TW+100,140);g.restore()}g.drawImage(S.c,TX*2,284,TW*2,h*2,TX,142,Math.max(4,TW*(1-a*.86)),h);R(g,TX+Math.max(4,TW*(1-a*.86)),142,2,h,'#1a100a')}
  if(q.seil){var f=FE[FL],x=f[0]+f[2]/2;R(g,f[0],f[1],f[2],f[3],stufe>=3?'#e0a050':'#0e0a12');if(stufe>=3)R(g,f[0]+6,f[1]+6,f[2]-12,f[3]-8,'#f4cc7c');var len=(BO+14-f[1]-f[3])*q.seil;for(var k=0;k<len;k+=3){var kn=k%27<3;R(g,x-(kn?3:2)+Math.sin(k/19+t*2)*1.6,f[1]+f[3]+k,kn?6:4,3,kn?'#a8a08c':(k/27&1)?'#d8d2c0':'#c8a0a0')}
   var v=Math.sin(t*3)*3;R(g,f[0]-1,f[1]-2,7,f[3]-4,'#b8a8c8');R(g,f[0]+4+v,f[1]+6,5,f[3]-14,'#cfc2dc');if(q.sack){Z.oval(g,f[0]+f[2]-7,f[1]+f[3]-5,8,7,'#6a5230');Z.oval(g,f[0]+f[2]-8,f[1]+f[3]-6,6,5,'#8a6c42');R(g,f[0]+f[2]-9,f[1]+f[3]-14,4,4,'#5a4426');R(g,f[0]+f[2]-3,f[1]+f[3]-5,2,2,'#f3d383')}}
  (q.figuren||[]).slice().sort(function(a,b){return a.fy-b.fy}).forEach(function(f){f.male(g)});fackeln(g,S,q.fackel,t,428,BO+70)},
  {typ:'front',fensterZahl:FE.length,tuer:[TX+TW/2,BO+4],fenster:[FE[FL][0]+FE[FL][2]/2,FE[FL][1]+FE[FL][3]],boden:BO+44})}
function scheibe(g,f,a,S0){var R=Z.R,x=f[0],y=f[1],w=f[2],h=f[3];g.save();g.globalAlpha=Math.min(1,a);R(g,x,y,w,h,'#c9802e');R(g,x+2,y+2,w-4,h-4,'#e8a848');R(g,x+8,y+10,w-16,h-16,'#f8cc74');R(g,x+w/2-5,y+h-16,10,10,'#fff0c0');g.restore();R(g,x+w/2-1,y,2,h,Z.shade(S0.holz,.8));R(g,x,y+h/2-1,w,2,Z.shade(S0.holz,.8))}

function dach(o){Z=werk();var s=(o.seed|0)||1,S0=STIL[o.stil]||PUTZ,DF=S0.decke==='ziegel'?S0.dach:PUTZ.dach,F=236,A=292,B=346,J=[],y;
 function kante(x){return F-2+(x>A&&x<B?H:0)}
 himmelJobs(J,270);J.push(function(S){himmel(S.g,H,s,372,92,52)},function(S){skyline(S.g,250,s+1,'#1a2448',110,0)},function(S){skyline(S.g,268,s+2,'#101838',92,1);Z.R(S.g,0,264,W,H-264,'#0a0f26')});
 for(y=F;y<H;y+=10)(function(y,n){J.push(function(S){var g=S.g,R=Z.R,hs=Z.hs;for(var x=-(n&1)*8;x<W;x+=16){var re=(y-F)*.10+(hs(y,1,s)*7|0),rb=(y-F)*.10+(hs(y,2,s)*7|0);if(x+15>A-re&&x<B+rb)continue;var c=DF[hs(x,y,s)*3|0],l=11+(hs(y,x,s)*4|0);if(hs(x,y,s+4)<.025){R(g,x,y,16,10,'#241614');R(g,x+2,y+4,12,2,'#4a3424');continue}R(g,x,y,15,l,c);R(g,x,y,15,1,Z.shade(c,1.3));R(g,x+2,y+2,3,l-4,Z.shade(c,1.12));R(g,x+12,y,3,l,Z.shade(c,.7));R(g,x+1,y+l-1,13,1,Z.shade(c,.55));R(g,x+15,y,1,l,'#241614');if(hs(x,y,s+5)<.05)R(g,x+3,y+l-4,7,3,'#5c7048')}})})(y,y/10|0);
 J.push(function(S){var g=S.g,R=Z.R,hs=Z.hs,x,c;for(x=-4;x<W;x+=18){if(x+17>A-3&&x<B+3)continue;c=Z.shade(DF[1],1+.2*hs(x,1,s));R(g,x,F-5+(hs(x,3,s)*2|0),17,8,c);R(g,x,F-5+(hs(x,3,s)*2|0),17,1.5,Z.shade(c,1.5));R(g,x+15,F-5,2,9,Z.shade(c,.6))}
  // Schornstein, Wetterfahne, Schild, Wäscheleine
  R(g,52,F-44,30,48,'#24160c');for(var k=0;k<7;k++)for(x=0;x<3;x++)R(g,53+x*10-(k&1?4:0)+(x?0:(k&1?4:0)),F-42+k*6,x===2&&!(k&1)?8:9,5,['#8a5a42','#9a6a4e','#744a36'][(k+x)%3]);R(g,49,F-48,36,6,'#6a5448');R(g,49,F-48,36,1,'#94786a');
  R(g,200,F-46,2,44,'#2a2a30');R(g,190,F-38,22,1.5,'#2a2a30');Z.text(g,'?',188,F-37,9,'#8b8e97');Z.text(g,'?',214,F-37,9,'#8b8e97');for(k=0;k<9;k++)R(g,201+k*1.6,F-50-k*.6,2,3+k*.4,'#a8742c');R(g,188,F-48,13,2,'#a8742c');
  R(g,112,F-34,2,32,'#3a2818');R(g,168,F-34,2,32,'#3a2818');Z.schild(g,['NO THIEVES'],104,F-40,74,12,{px:9});Z.schild(g,['ON THE ROOF. THANKS.'],98,F-27,86,11,{px:8});
  R(g,452,F-52,3,50,'#3a2818');R(g,516,F-52,3,50,'#3a2818');for(x=455;x<516;x++)R(g,x,F-48+Math.sin((x-455)/61*3.14)*6,1,1,'#c8b890');[[464,'#c8c2b4',13,18],[482,'#8a4a4a',10,14],[497,'#c8c2b4',12,20]].forEach(function(w){R(g,w[0],F-44,w[2],w[3],w[1]);R(g,w[0]+w[2]-3,F-44,3,w[3],Z.shade(w[1],.75))})});
 for(y=F-54;y<H;y+=4)(function(y){J.push(function(S){dachlicht(S.g,y,Math.min(4,H-y),F,A,B)})})(y);
 return basis(J,function(g,q){var S=this,t=q.t||0,k;g.imageSmoothingEnabled=false;g.drawImage(S.c,0,0,W,H);for(k=0;k<4;k++){var x=((k*170+t*(5+k*2))%680)-140,yy=40+k*31;g.globalAlpha=.32;Z.R(g,x,yy,96,5,'#3a4a78');Z.R(g,x+14,yy-4,58,4,'#3a4a78');Z.R(g,x+30,yy+5,80,3,'#3a4a78');g.globalAlpha=1}
   for(k=0;k<6;k++){var u=(t*.25+k/6)%1;g.globalAlpha=.3*(1-u);Z.oval(g,67+Math.sin(u*5+k)*4+u*16,F-50-u*58,4+u*8,3+u*6,'#8a92b0');g.globalAlpha=1}
   if(q.fackel){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=q.fackel*(.8+.15*Math.sin(t*10));g.drawImage(S.warm,A-50,F-10,150,170);g.restore()}
   (q.figuren||[]).forEach(function(f){if(f.hinter)f.male(g)});if((q.figuren||[]).some(function(f){return f.hinter})){g.drawImage(S.c,(A-60)*2,(F+2)*2,54*2,(H-F-2)*2,A-60,F+2,54,H-F-2)}
   (q.figuren||[]).forEach(function(f){if(!f.hinter)f.male(g)})},
  {typ:'dach',first:F,spalt:[A,B]})}
// Dach: nur Ziegel und Aufbauten bekommen Mondlicht, der Himmel bleibt
function dachlicht(g,y0,n,F,A,B){var im=g.getImageData(0,y0*2,W*2,n*2),d=im.data,x,y,k,i;for(y=y0;y<y0+n;y++)for(x=0;x<W;x++){if(y<F-5&&!((x>=48&&x<86)||(x>=96&&x<216)||x>=450))continue;var e=1-Math.hypot(x-372,(y-F)*1.6)/330,m=.44+.5*Math.max(0,e);if(y>H-30)m*=1-(y-H+30)*.014;m=Math.floor(m*26+BAY[(y&3)*4+(x&3)]/16)/26;
  for(k=0;k<4;k++){i=((y-y0)*2+(k>>1))*W*8+(x*2+(k&1))*4;if(y<F-5&&d[i+2]>d[i]+14&&d[i+2]<130)continue;d[i]*=m*.82;d[i+1]*=m*.92;d[i+2]*=Math.min(1.35,m*1.3)}}g.putImageData(im,0,y0*2)}
// ── NA17: Dinge der wachen Leute ── ding(art) → {hinten, vorn, licht:[x, y, 1 = Laterne ohne Flamme]}: Bilder 192 × 144 (doppelt), Fußpunkt bei (48, 62), nach rechts gewandt. Einmal gemalt, winzig. Licht setzt innenraum.js toene
var DINGE={},HZ=['#8a6338','#a47a46','#5a3a20'],RAND='#24160c';
function ding(art){if(DINGE[art])return DINGE[art];Z=werk();var o={hinten:null,vorn:null,licht:null};function blatt(){var c=leinwand(192,144),g=c.getContext('2d');g.scale(2,2);g.translate(48,62);return[c,g]}
 function kasten(g,x,y,w,h,c){Z.R(g,x-.5,y-.5,w+1,h+1,RAND);Z.R(g,x,y,w,h,c);Z.R(g,x,y,w,.5,Z.shade(c,1.3))}
 function hocker(){var b=blatt(),g=b[1];Z.R(g,-10,-1,20,3,'rgba(6,4,12,.4)');[[-8,2],[5,2]].forEach(function(q){kasten(g,q[0],-9,q[1],10,HZ[2])});kasten(g,-9,-11,18,3,HZ[1]);return b[0]}
 function tisch(g,x,w,y){Z.R(g,x-1,0,w+2,4,'rgba(6,4,12,.42)');kasten(g,x+2,-y,2.5,y+2,HZ[2]);kasten(g,x+w-4.5,-y,2.5,y+2,HZ[2]);kasten(g,x,-y-3,w,3.5,HZ[0]);Z.R(g,x+3,-y-2,w-9,.5,HZ[2])}
 function kerze(g,x,y,h){kasten(g,x-3,y-1.5,6,1.5,'#a8742c');kasten(g,x-1.5,y-1.5-h,3,h,'#e8dcc0');o.licht=[x,y-2-h]}
 function muenzen(g,x,y,n){for(var i=0;i<n;i++)kasten(g,x+(i&1?.5:0),y-1.5*(i+1),5,1.5,i&1?'#d9a840':'#f3d383')}
 var b,g;if(/reader|books|letter|target|cards|nurse|wife|hocker/.test(art))o.hinten=hocker();
 if(art==='reader'){b=blatt();g=b[1];tisch(g,13,28,17);kerze(g,35,-20,6);kasten(g,15,-24,8,4,'#8a3a2e');Z.R(g,16,-24,6,1.5,'#efe4c4');kasten(g,5,-31,6,8,'#8a3a2e');kasten(g,10.5,-32,7,8.5,'#efe4c4');[2,4,6].forEach(function(k){Z.R(g,11.5,-32+k,5,.5,'#8a7a5a')})}
 else if(art==='books'){b=blatt();g=b[1];tisch(g,13,33,17);kerze(g,42,-20,5);muenzen(g,16,-20,6);muenzen(g,22.5,-20,9);muenzen(g,29,-20,4);kasten(g,34,-22,4,2,'#efe4c4');kasten(g,26,-7,15,9,'#7a4a28');kasten(g,25,-12,17,4,'#94603a');Z.R(g,27,-7.5,13,2,'#f3d383')}
 else if(art==='letter'){b=blatt();g=b[1];tisch(g,12,31,17);kerze(g,38,-20,6);kasten(g,14,-21.5,14,1.5,'#efe4c4');kasten(g,30,-23,3,3,'#2a2438');for(var i=0;i<9;i++)Z.R(g,17+i*.7,-22-i*1.3,1.5,1.5,i>3?'#f4f0e4':'#c9c2b0');kasten(g,6,0,4,3,'#d8cda8');kasten(g,33,1,5,3,'#e4dab8')}
 else if(art==='target'){b=blatt();g=b[1];tisch(g,14,27,16);kerze(g,28,-19,7);[17,35].forEach(function(x){kasten(g,x,-24,4,5,'#c9a24a');Z.R(g,x+.5,-24,3,1,'#6a1f2c')})}
 else if(art==='cards'){b=blatt();g=b[1];g.translate(25,0);tisch(g,-15,30,15);kerze(g,0,-18,5);[[-12,-19],[-7,-19.5],[6,-19],[10,-19.5]].forEach(function(q,i){kasten(g,q[0],q[1],4,1.5,i&1?'#efe4c4':'#b0453a')});kasten(g,-3,-1,5,6,'#8a5a3a');kasten(g,5,2,7,3,'#7a4a30');o.licht=[25,-25]}
 else if(art==='nurse'){b=blatt();g=b[1];tisch(g,13,16,12);kasten(g,15,-19,12,4,'#cfd4da');Z.R(g,17,-19,8,1,'#7fa0c0');kasten(g,14,-7,10,6,'#e4dcc6');kasten(g,-20,-8,8,9,'#a08050');kerze(g,-16,-8,4)}
 else if(art==='wife'){b=blatt();g=b[1];Z.R(g,13,1,14,3,'rgba(6,4,12,.4)');kasten(g,14,-3,10,6,'#8f7a5a');Z.R(g,16,-5,2,3,'#efe4c4');Z.R(g,19,-5,2,3,'#efe4c4');kerze(g,29,3,6)}
 else if(art==='prayer'){b=blatt();g=b[1];Z.R(g,14,0,20,4,'rgba(6,4,12,.4)');kasten(g,16,-9,16,11,'#8f8a80');kasten(g,14,-12,20,3.5,'#a9a498');kasten(g,20,-22,7,10,'#b8b2a2');Z.R(g,21.5,-19,1.5,1.5,RAND);Z.R(g,24.5,-19,1.5,1.5,RAND);Z.R(g,22,-15.5,3.5,1,RAND);kerze(g,31,-12,4);kerze(g,17,-12,3);kasten(g,-9,1,20,2,'#7a3a48')}
 else if(art==='pantry'){b=blatt();g=b[1];Z.R(g,16,0,18,4,'rgba(6,4,12,.4)');kasten(g,17,-15,15,17,'#7a5630');Z.R(g,17,-11,15,1.5,'#3a3b41');Z.R(g,17,-3,15,1.5,'#3a3b41');kasten(g,20,-20,8,5,'#d8b04a');Z.R(g,21,-18,2,1.5,'#9a7a2a');Z.R(g,25,-17,1.5,1.5,'#9a7a2a');kerze(g,30,-15,3);kasten(g,5,-34,6,5,'#a8583c');kasten(g,10.5,-32.5,4,1.5,'#efe4c4');[[8,3],[11,1.5],[5,4],[14,3.5]].forEach(function(q){Z.R(g,q[0],q[1],1,1,'#d8c08a')})}
 else if(art==='patrol'||art==='late'){b=blatt();g=b[1];Z.R(g,10.5,-27,1,4,'#2a2a30');kasten(g,8,-23,6,8,'#ffd98a');Z.R(g,9.5,-21,3,5,'#fff3c8');Z.R(g,7,-24,8,1.5,'#2a2a30');Z.R(g,7,-15,8,1.5,'#2a2a30');o.licht=[11,-19,1]}
 else if(art==='walker'){b=blatt();g=b[1];kasten(g,6,-30,12,8,'#e4dcc6');Z.R(g,7,-24,10,1,'#b9b096');Z.R(g,17,-31,1.5,2,'#b9b096')}
 if(b)o.vorn=b[0];return DINGE[art]=o}
root.AT3NACHTBILD={front:front,dach:dach,ding:ding,schein:schein,STIL:Object.keys(STIL)};
})(typeof self!=='undefined'?self:this);
