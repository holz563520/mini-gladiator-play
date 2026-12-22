// WAS DIE DATEI TUT: Kampfkarte „Gasse“ (KF14, KAMPFKARTEN_FAHRPLAN.md): die kürzeste Verbindung zwischen zwei Verbrechen. Am einen Ende die ausgeraubte Wechselstube, am anderen der Hehler, dazwischen Münzspur, Kreideumrisse und eine Stadtwache, die zugesehen hat.
// Gemalt Punkt für Punkt in einen Puffer Z wie in sumpf.js und wald2.js: Farben als Reihen dunkel → hell, Licht von links oben, danach dunkler Umriss. Ablauf:
//  · lage(b,H): wo alles steht (Häuserreihe L.h, Seitenhäuser, Hindernisse, Rinne, Pfützen, Kreide). Reine Rechnung, auch für den Kampfkern; Tageszeit ohne Wirkung.
//  · HAUS: neun Häuser hinten (Reihenfolge je Fundort anders, die zwei Verbrechen immer an den Enden), drei Sorten an den Seiten. LAMPE: ihre Lichter, damit licht() und die gemalten Fenster zusammenpassen.
//  · boden: schiefes Pflaster aus gestreuten Punkten (nächster Punkt = Stein), Platten, Ziegel, Erde, Schlamm, Pfützen, Rinne; darüber Schattenkante der Dächer, Kreide, Münzen.
//  · Kleinigkeiten: STETS liegt immer da, aus WECHSEL je Fundort gut die Hälfte. Leuchtendes hat Deckkraft 254, das überspringt mond().
// Stadtplätze haben nie Wasser oder Weg (fangplatz.js ort, mitWeg), nur Schnee.
(()=>{'use strict';
var sin=Math.sin,cos=Math.cos,abs=Math.abs,sqrt=Math.sqrt,pow=Math.pow,flo=Math.floor,run=Math.round,mi=Math.min,ma=Math.max,hyp=Math.hypot;
var H,b,Z,hs,rau,abend=false,nacht=false;

// Farben
function pack(r,g,c){return(255<<24|c<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.substr(0,2),16),parseInt(s.substr(2,2),16),parseInt(s.substr(4,2),16))}
function R(s){return s.split(' ').map(hex)}
var C={
 basalt:R('26242b 35333b 46444c 58555c 6a666c 7d787b 918b8b a69f9b bab3ab'),
 sand:R('2b2726 3e3836 524a45 676056 7d746a 928880 a79d92 bcb2a6'),
 gruen:R('25282a 35393a 484d4a 5b605a 70756c 858a7f 9b9f92'),
 platte:R('2c2a2c 413e3e 585452 6f6a65 868079 9d968c b4ac9f cac2b3'),
 erde:R('1f1712 30241b 433225 574230 6b533d 80664c 957a5d'),
 schlamm:R('14110f 201b17 2e2721 3d342c 4d4338 5f5346'),
 nass:R('10151c 1a232d 283642 3a4d5b 527080 7396a3 a4c1c4 dcebe4'),
 moos:R('1c2912 2b3d1a 3d5424 506b2f 66833c 7f9b4c 9bb463'),
 putzA:R('4a3a2c 6b5640 8c7356 a88e6c c0a682 d2bb97 e1ceac eee0c3'),
 putzB:R('43251f 63382c 844d3a 9f6449 b57b5b c79371 d7ac8a e6c6a7'),
 putzC:R('2f3a3a 465553 5f706b 798b83 94a59a afbdaf c8d2c3 dee4d5'),
 putzD:R('4c3a16 6f5520 94742f b19043 c7a85c d8be7a e6d39c f1e5be'),
 quader:R('29272a 3d3a3c 53504f 6a6662 827d76 9a948a b1aa9d c8c0b1'),
 ziegel:R('2c1512 47211a 653024 82422f 9c573d b36f50 c68b69'),
 mb:R('33262a 45353a 5b4644 715850 876b5f 9d8071 b39888'),
 dachA:R('2b100d 47190f 672515 86351d a24828 ba6038 cd7d50 dd9d70'),
 dachB:R('1b1d25 2a2e39 3b414e 4e5665 646d7b 7c8691 98a1a8'),
 dachC:R('2a1e10 433118 604823 7e6131 997a42 b19457 c8ae74'),
 holz:R('1f140c 34220f 4e341a 6b4926 876034 a17846 b9905b cfaa76 e2c597'),
 alt:R('1c1815 2e2824 443c35 5c5248 74695c 8d8171 a69a87 beb29d'),
 eisen:R('121416 212528 343a3d 4b5255 666e70 848c8c a6adab ced2ce'),
 gold:R('4a2c08 7a4d10 ac761c d6a032 f2c650 ffe58a fff6c8'),
 rot:R('3d0d0e 641517 8c2120 b03330 cb5145 e07d69'),
 blau:R('131f33 1f3350 304c70 476a90 688cad 92b0c6'),
 tuerkis:R('10292a 1b4242 2a5f5c 3f7d77 5c9b92 86b9ae'),
 weiss:R('6f6a68 938d88 b5aea5 d0c9bd e4decf f3eee1 fdfaf1'),
 violett:R('241629 3b2442 56365e 73507b 937099 b596b8'),
 kno:R('4a4332 6f664d 958b6c b6ab8a d0c6a5 e4dcc0 f4efdc'),
 leder:R('1a110d 2d1d14 442c1e 5f412c 7d5a3e 9a7655 b5936f'),
 ton:R('3a1a10 5b2b1a 7e4128 9e5939 b8744f cd926b dfb18b'),
 stroh:R('4e3a18 725826 977839 b9984f d4b76b e9d592'),
 seil:R('3c3220 57492e 75643f 948256 b09e70 c9b98c'),
 marmor:R('5a5f68 7d828b a0a5aa bec2c2 d8dad5 ebece4 fafaf4'),
 schnee:R('7f93ab 98abc0 b0c1d2 c6d4e1 dae5ee ebf2f7 fafcfd')};
C.warm=['8a3c0c','c66a16','ee9a2c','ffc652','ffe894'].map(s=>{return(hex(s)&0xffffff|254<<24)>>>0});      // leuchtet: Deckkraft 254
function t(k){return H.t(k)}
var HO=C.holz,KN=C.kno;
var UM=hex('15100f'),TINTE=hex('160e09'),FARBE=hex('9c1f18'),DUNKEL=hex('0e0b0e');
// Punkte
function puffer(x,y,w,h){return{x:x,y:y,b:w,h:h,d:new Uint32Array(w*h)}}
function P(x,y,c){x=flo(x)-Z.x;y=flo(y)-Z.y;if(x>=0&&y>=0&&x<Z.b&&y<Z.h)Z.d[y*Z.b+x]=c}
function hell(c,f){var r=(c&255)*f,g=(c>>8&255)*f,l=(c>>16&255)*f;return(c&0xff000000|(l>255?255:l)<<16|(g>255?255:g)<<8|(r>255?255:r))>>>0}
function ton(x,y,f){x=flo(x)-Z.x;y=flo(y)-Z.y;if(x<0||y<0||x>=Z.b||y>=Z.h)return;var o=y*Z.b+x;if(Z.d[o])Z.d[o]=hell(Z.d[o],f)}
function T(r,v,x,y){var n=r.length,i=flo(v*n+(hs(x>>1,y>>1,77)-.5)*.5);return r[i<0?0:i>=n?n-1:i]}
function Q(x,y,r,v){P(x,y,T(r,v,x,y))}
function kas(x,y,w,h,c){for(var j=0;j<h;j++)for(var i=0;i<w;i++)P(x+i,y+j,c)}
function lin(ax,ay,bx,by,c,w){var n=Math.ceil(ma(abs(bx-ax),abs(by-ay)))||1;w=w||1;for(var i=0;i<=n;i++)kas(ax+(bx-ax)*i/n-(w>>1),ay+(by-ay)*i/n-(w>>1),w,w,c)}
// Streifen von A nach B: ruft f(x,y,s,t,L) für jeden Punkt; s längs, t quer
function strecke(ax,ay,bx,by,w,f){var L=hyp(bx-ax,by-ay)||1,dx=(bx-ax)/L,dy=(by-ay)/L,m=w/2+1,X=abs(dy)*m+1,Y=abs(dx)*m+1,
 x0=ma(flo(mi(ax,bx)-X),Z.x),x1=mi(Math.ceil(ma(ax,bx)+X),Z.x+Z.b-1),y0=ma(flo(mi(ay,by)-Y),Z.y),y1=mi(Math.ceil(ma(ay,by)+Y),Z.y+Z.h-1);
 for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){var u=x+.5-ax,v=y+.5-ay,s=u*dx+v*dy,t=v*dx-u*dy;if(s>=0&&s<=L&&t>=-w/2&&t<=w/2)f(x,y,s,t,L)}}
// Brett, Balken, Ast. o: v Helligkeit, k Seed, rund, zack (Enden ausgefranst), w2 Dicke bei B, rinde
function brett(ax,ay,bx,by,w,r,o){o=o||{};var k=o.k|0,L=hyp(bx-ax,by-ay)||1,nx=-(by-ay)/L,ny=(bx-ax)/L,lit=-(nx*.55+ny*.83),v0=o.v==null?.52:o.v,z=o.zack||0;
 strecke(ax,ay,bx,by,ma(w,o.w2||0),(x,y,s,t)=>{var h=(o.w2==null?w:w+(o.w2-w)*s/L)/2,a=abs(t),sg=t<0?-1:1;if(a>h)return;if(z&&(s<hs(flo(t/3),k,8)*z||L-s<hs(flo(t/3),k,9)*z))return;
  var v=v0+(rau(s/(o.rinde?15:40),t/(o.rinde?2.6:2.9),k+11)-.5)*(o.rinde?.42:.32);if(o.rund)v+=lit*sg*(a/h)*.32-pow(a/h,3)*.08;else if(h-a<1.6)v+=lit*sg*.2;Q(x,y,r,v)})}
// Runder, unregelmäßiger Körper: Stein, Beere, Schädel, Topf. moos: oben bewachsen
function klu(cx,cy,rx,ry,r,o){o=o||{};var k=o.k|0,rh=o.rau==null?.22:o.rau;for(var y=flo(cy-ry*1.2);y<=cy+ry*1.2;y++)for(var x=flo(cx-rx*1.2);x<=cx+rx*1.2;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v,e=1+(rau(x/(rx*.6+2),y/(ry*.6+2),k+40)-.5)*2*rh;
  if(q>e||(o.unten!=null&&y>o.unten)||(o.oben!=null&&y<o.oben))continue;q/=e;var l=(o.v==null?.5:o.v)-u*.24-v*.3+sqrt(1-q)*.1+(rau(x/4,y/3.4,k+41)-.5)*(o.korn==null?.2:o.korn);if(q>.8)l-=(u*.5+v>0?.2:.02);
  P(x,y,o.moos&&v+(rau(x/9,y/6,k+42)-.5)*1.1<-.72+o.moos?T(C.moos,l+.05+(hs(x>>1,y>>1,k)-.5)*.25,x,y):T(r,l,x,y))}}
function ring(cx,cy,rx,ry,c,w){for(var a=0;a<6.283;a+=.7/ma(rx,ry))kas(cx+cos(a)*rx,cy+sin(a)*ry,w||1,w||1,c)}

// Bilder: malen, Umriss, Schnee, Fußschatten; Nullpunkt ax,ay
function mond(d,m){for(var i=0,c,r,g,l,y;i<d.length;i++){c=d[i];if(c>>>24<255)continue;r=c&255;g=c>>8&255;l=c>>16&255;y=(r*.35+g*.5+l*.15)*m;r=r*(1-m)+y*.72;g=g*(1-m)+y*1.02;l=l*(1-m)+y*(y>95?1.2:1.42);d[i]=(255<<24|(l>255?255:l)<<16|(g>255?255:g)<<8|r)>>>0}}
function bild(w,h,ax,ay,f,o){o=o||{};var alt=Z,i,x,y,n,p;Z=puffer(-ax,-ay,w,h);f();var d=Z.d;
 
 if(b.schnee&&!o.ohneSchnee)for(x=0;x<w;x++)for(y=1;y<h-6;y++){p=y*w+x;if(d[p]&&!d[p-w]&&d[p+2*w]){n=2+(hs(x>>2,y>>3,51)*(o.schnee||4)|0);for(i=0;i<n&&d[p+i*w];i++)d[p+i*w]=T(C.schnee,.95-i*.12-(hs(x,y,5)<.2?.2:0),x,y);y+=9}}
 if(o.um!==0)for(n=0;n<(o.um||1);n++){var L=[];for(y=1;y<h-1;y++)for(x=1;x<w-1;x++){p=y*w+x;if(!d[p]&&(d[p-1]||d[p+1]||d[p-w]||d[p+w])&&(!n||hs(x>>2,y>>2,9)<.6))L.push(p)}for(i=0;i<L.length;i++)d[L[i]]=UM}
 if(o.fuss)for(y=-o.fuss[1];y<=o.fuss[1];y++)for(x=-o.fuss[0];x<=o.fuss[0];x++){var q=x*x/o.fuss[0]/o.fuss[0]+y*y/o.fuss[1]/o.fuss[1],X=x+(o.fuss[2]||4)+ax,Y=y+(o.fuss[3]||1)+ay;if(q<1&&X>=0&&Y>=0&&X<w&&Y<h&&!d[p=Y*w+X]&&(q<.6||hs(X>>1,Y>>1,4)>(q-.6)*2.5))d[p]=0x580c0f0a}
 if(nacht&&!o.leuchtet)mond(d,.16);
 var c=H.leinwand(w,h);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buffer),w,h),0,0);Z=alt;return{c:c,ax:ax,ay:ay}}
function stelle(g,B,flip,x,y){if(!flip)return g.drawImage(B.c,(x||0)-B.ax,(y||0)-B.ay);g.save();g.translate(x||0,y||0);g.scale(-1,1);g.drawImage(B.c,-B.ax,-B.ay);g.restore()}

// Schrift: k = Größe eines Punkts, schief = Steigung
var LETTER={},HAND={M:'10001,11011,11111,10101,10101,10001,10001,10001,10001',W:'10001,10001,10001,10001,10101,10101,11111,11011,10001'};
function wort(s){if(LETTER[s])return LETTER[s];var c=H.leinwand(12,20),g=c.getContext('2d',{willReadFrequently:true}),p=[],i,x,y;for(i=0;i<s.length;i++){if(HAND[s[i]]){HAND[s[i]].split(',').forEach((r,y)=>{for(x=0;x<5;x++)if(r[x]==='1')p.push(i*7+x,y+4)});continue}g.clearRect(0,0,12,20);H.schrift(g,s[i],2,1,16,'#000','left');var d=g.getImageData(0,0,12,20).data;for(y=0;y<20;y++)for(x=0;x<12;x++)if(d[(y*12+x)*4+3]>96)p.push(i*7+x-2,y-1)}return LETTER[s]={b:s.length*7-1,p:p}}
// Mitte cx, Oberkante der Großbuchstaben y
function text(s,cx,y,k,c,schief,licht){var w=wort(s),x0=run(cx-w.b*k/2),i,x,Y;y-=3*k;for(i=0;i<w.p.length;i+=2){x=w.p[i];Y=run(y+w.p[i+1]*k+(x*k-w.b*k/2)*(schief||0));if(licht)kas(x0+x*k+1,Y+1,k,k,licht)}for(i=0;i<w.p.length;i+=2){x=w.p[i];Y=run(y+w.p[i+1]*k+(x*k-w.b*k/2)*(schief||0));kas(x0+x*k,Y,k,k,c)}}
function tafel(cx,y,w,h,n,s,k,r){for(var i=0;i<n;i++){var Y=y+(i+.5)*h/n,l=(hs(k,i,51)-.5)*8,m=(hs(k,i,52)-.5)*8;brett(cx-w/2+l,Y-s*w/2,cx+w/2+m,Y+s*w/2,h/n-1,r||HO,{v:.62,k:k+i*7,zack:4});[-w/2+8,w/2-9].forEach(q=>{kas(cx+q,Y+s*q-1,2,2,C.eisen[1]);P(cx+q,Y+s*q-1,C.eisen[6])})}}
function bsch(w,h,z,schief,k,licht,cx,y){tafel(cx||0,y,w,h,z.length,schief,k,licht);z.forEach((s,i)=>{text(s,cx||0,y+(i+.5)*h/z.length-5,1,TINTE,schief)})}
var SP={};
function klotz(x,y,w,h,r,k,v){for(var j=0;j<h;j++)for(var i=0;i<w;i++)Q(x+i,y+j,r,(v||.56)+(rau((x+i)/7,(y+j)/5,k)-.5)*.24+(j<2||i<2?.14:j>h-3||i>w-3?-.16:0))}

// Wo alles steht (reine Rechnung). br, ho = halbe Breite und Höhe des Bilds, damit nichts Kleines dahinter verschwindet
var BR={nagel:210,wechsler:290,kneipe:290,sack:180,wache:240,bogen:220,exit:210,hehler:290,treppe:240};
var GROSS={karren:[104,104,300,220],justiz:[52,96,180,190],saeule:[46,176,170,270],latrine:[50,168,180,260],faesser:[58,104,190,190],kisten:[54,100,190,190],laterne:[34,188,170,280],muell:[60,66,200,160],feuer:[28,66,130,150],poller:[24,44,120,110],wanne:[52,72,180,150]};
// Lichter je Haus: [x, y über dem Fuß, Reichweite, Kraft abends, nachts]
var LAMPE={kneipe:[[-134,-108,110,.5,.8],[134,-108,110,.5,.8],[-92,-62,120,.7,1],[92,-62,120,.7,1],[0,-54,150,.6,.95],[-60,-206,84,.4,.8]],wache:[[107,-100,140,.7,.9]],hehler:[[-46,-88,150,.55,.95],[90,-204,84,.3,.8]],wechsler:[[52,-206,84,0,.35]],bogen:[[-86,-130,120,.7,.9]],treppe:[[62,-206,100,.4,.85]],seite0:[[0,-162,104,.4,.85]],seite1:[[58,-104,130,.7,.9]]};
function lage(b,H){var r=H.zufall(1),L=[],i,n,x,y,s=r()<.5?-1:1,M=['kneipe','sack','wache','bogen','exit'],O=[];while(M.length)O.push(M.splice(flo(r()*M.length),1)[0]);
 if(O[0]==='sack'||O[4]==='sack')O.reverse();O=['nagel','wechsler'].concat(O,['hehler','treppe']);if(s<0)O.reverse();
 function ding(art,x,y,r,v){var G=GROSS[art];return{art:art,x:run(x),y:run(y),r:r,hp:9999,v:v,br:G[0],ho:G[1],mb:G[2],mh:G[3]}}
 L.h={};x=-45;O.forEach(n=>{var o={art:n,x:run(x+BR[n]/2),y:run(364+r()*14),haus:1,k:flo(r()*900),mb:BR[n]+70,mh:430,schatten:false};x+=BR[n];L.h[n]=o});
 var p1=r()*6,p2=r()*6,ob=r()<.5,ba=ob?628:972;L.rin=x=>{return ba+sin(x/300+p1)*26+sin(x/97+p2)*8};L.s=s;
 function platz(art,R0,ob,m){for(var t=0;t<70;t++){var x=300+r()*1480,y=ob?446+r()*(700-R0-446):890+R0+r()*(1186-890-R0);if(GROSS[art][1]>150&&y-GROSS[art][1]<354&&[['hehler',-42,96],['sack',0,56],['wache',14,60],['kneipe',0,96],['wechsler',-12,104]].some(q=>{return abs(L.h[q[0]].x+q[1]-x)<q[2]+34})||abs(y-L.rin(x))<R0+20||x>640&&x<1440&&y>640&&y<950||y-R0<866&&y+R0>736||L.some(q=>{return hyp(q.x-x,q.y-y)<q.r+R0+(m||118)||GROSS[art][1]>150&&abs(q.x-x)<GROSS[art][0]+q.br&&abs(q.y-y)<GROSS[art][1]}))continue;y=ding(art,x,y,R0,flo(r()*1e5));y.zwei=L.some(q=>{return q.art===art});L.push(y);return}}
 platz('justiz',38,1);platz('karren',46,r()<.4);platz('saeule',28,1);platz('latrine',34,1);platz('laterne',12,1);platz('laterne',12,1);
 platz('faesser',34,0);platz('kisten',34,0);platz('muell',36,0);platz('feuer',18,r()<.5);platz('wanne',32,0);platz('poller',14,0);platz(r()<.5?'faesser':'kisten',34,r()<.5);platz('poller',14,1);
 // Pfützen und Kreideumrisse
 L.pf=[];L.kr=[];for(i=0;i<200&&L.pf.length<8;i++){x=250+r()*1580;y=430+r()*780;if(frei(L,x,y,70)&&hyp((x-1040)/330,(y-800)/120)>1&&!L.pf.some(q=>{return hyp(q[0]-x,q[1]-y)<170}))L.pf.push([x,y,30+r()*44,11+r()*13])}
 for(i=0;i<500&&L.kr.length<4;i++){n=L.kr.length;x=n?320+r()*1440:1040+(r()-.5)*420;y=n?460+r()*700:(ob?912:660)+r()*30;if(frei(L,x,y,n===3?120:96)&&abs(L.rin(x)-y)>62&&(n<1||hyp((x-1040)/330,(y-800)/110)>1.1)&&!L.pf.some(q=>{return hyp(q[0]-x,(q[1]-y)*1.3)<110})&&!L.kr.some(q=>{return hyp(q[0]-x,q[1]-y)<250}))L.kr.push([run(x),run(y),1.57+(r()-.5)*.8])}
 // Häuserreihe und Seitenhäuser nur zur Zierde
 O.forEach(n=>{L.push(Object.assign({br:0,ho:0,r0:0},L.h[n]))});L.v=flo(r()*3);[-1,1].forEach(e=>{[738,1042,1346].forEach((y,i)=>{var o={art:'seite'+(L.v+i+(e>0?1:0))%3,x:1040+e*(966+run(r()*8)),y:y+run(r()*16-8),haus:1,e:e,k:flo(r()*900),mb:330,mh:430,br:0,ho:0,schatten:false};L.push(o)})});
 return L}
// false: Punkt liegt auf oder hinter einem großen Ding
function frei(L,x,y,m){return!L.some(o=>{return!o.haus&&(hyp(o.x-x,o.y-y)<m+(o.r||0)*.4||abs(o.x-x)<o.br+m*.45&&y<o.y&&y>o.y-o.ho-12)})}
function lampen(b,L){var q=[],n=b.zeit==='nacht';L.forEach(o=>{if(o.art==='laterne')q.push({x:o.x+22,y:o.y-138,r:n?370:250,farbe:[1,.52,.12],kraft:n?b.schnee?.6:1:.5});if(o.art==='feuer')q.push({x:o.x,y:o.y-44,r:n?350:220,farbe:[1,.42,.04],kraft:n?1:.5});(LAMPE[o.art]||[]).forEach(l=>{var k=n?l[4]:l[3];if(k)q.push({x:o.x+l[0],y:o.y+l[1],r:l[2]*(n?1.4:1.1),farbe:[1,.55,.12],kraft:k*(n?.8:.45)})})});return q}

// ── Bauteile ──
// Wand: art 0 Putz mit Löchern bis auf den Ziegel, 1 Quader, 2 Ziegel. Unten Schmutz, oben Schatten der Traufe
function mauer(x,y,r,k,v){var z=flo(y/9),u=x+(z&1)*9+hs(z,k,2)*5,s=flo(u/18),fx=u-s*18,fy=y-z*9;return fx<1.5||fy<1.5?T(r,.12,x,y):T(r,v+(hs(s,z,k)-.5)*.3+(fy<3?.12:fy>7?-.1:0),x,y)}
function quad(x,y,r,k,v){var z=flo(y/21),w=34+hs(z,k,3)*14,u=x+(z&1)*17+hs(z,k,4)*20,s=flo(u/w),fx=u-s*w,fy=y-z*21;return fx<2||fy<2?T(r,.1,x,y):T(r,v+(hs(s,z,k)-.5)*.24+(fx<4||fy<4?.13:fx>w-3||fy>18?-.12:0)+(rau(x/5,y/4,k)-.5)*.14,x,y)}
function wand(w,h,art,r,k,v){v=v||.6;for(var y=-h;y<4;y++)for(var x=-w/2;x<w/2;x++){if(y>0&&hs(x>>2,k,1)*5<y)continue;var l=v-x/w*.1+(rau(x/70,y/50,k)-.5)*.2-(y<-h+20?.2-(y+h)*.008:0),d=y>-54+rau(x/17,2,k)*34,c;
  if(d)l-=.1+(y+54)*.0018;l-=rau(x/5,3,k+7)>.8?.07*rau(x/3,y/40,k):0;
  if(art===1)c=quad(x,y,r,k,l);else if(art===2)c=mauer(x,y,r,k,l);else{var p=rau(x/40,y/27,k+5)+(rau(x/7,y/6,k+6)-.5)*.2;c=p>.74?mauer(x,y,C.ziegel,k,l-.06):p>.715?T(r,l-.28,x,y):T(r,l+(rau(x/4,y/4,k+8)-.5)*.1,x,y);if(abs(rau(x/33+y/60,y/70,k+9)-.5)<.006)c=T(r,l-.3,x,y)}
  if(d&&rau(x/9,y/8,k+3)>.74)c=T(C.moos,l-.05,x,y);P(x,y,c)}
 for(x=-w/2;x<w/2;x+=0){var W=22+hs(x|0,k,5)*20;klotz(x,-17+hs(x|0,k,6)*4,mi(W,w/2-x),19,C.quader,k+(x|0),.42);x+=W}}
// Dach von vorn: Reihen von Ziegeln, Traufe ungleich lang, mal fehlt einer
function dach(x0,x1,yo,yu,r,k,ein){var n=run((yu-yo)/10),y,x;ein=ein==null?16:ein;for(var z=0;z<=n;z++){var ya=yo+z*10,i0=ein*(1-z/n)+hs(z,k,1)*5,i1=ein*(1-z/n)+hs(z,k,2)*5;
  for(var s=flo((x0+i0)/13);s*13<x1-i1;s++){var X=s*13+(z&1)*6+run((hs(s,z,k)-.5)*2),q=hs(s,z,k+3),end=10+(z===n?run(hs(s,k,4)*8)-3:2);if(q<.018||z===n&&q<.08){if(z<n)kas(X,ya,12,8,DUNKEL);continue}var v=.5+(hs(s,z,k+5)-.5)*.34+(rau(X/50,ya/30,k)-.5)*.3-(z/n)*.06,m=rau(X/40,ya/24,k+8)>.75,f=q>.985?3:0;
   for(x=0;x<13;x++){if(X+x<x0+i0||X+x>x1-i1)continue;var e=end+f-(x<2||x>10?2:x<4||x>8?1:0);for(y=0;y<e;y++)P(X+x,ya+y,x===12||y>e-2?T(r,.06,x,y):T(m&&y<6?C.moos:r,v+(x>2&&x<6?.12:x>8?-.12:0)-(y>e-4?.16:0)+(y<2?-.12:0),X+x,ya+y))}}}
 for(x=x0+ein-4;x<x1-ein+2;x+=17)klu(x+8,yo+1,9.5,5,r,{k:x|0,v:.62,rau:.06,korn:.1})}
function kamin(x,y,h,k){klotz(x-12,y-h,25,h+14,C.ziegel,k,.5);for(var j=0;j<h+12;j+=8)lin(x-12,y-h+j,x+12,y-h+j,C.ziegel[1]);klotz(x-16,y-h-5,33,7,C.quader,k,.6);kas(x-7,y-h-9,6,5,C.ton[3]);kas(x+3,y-h-11,6,7,C.ton[4])}
// Fenster: licht 1 = brennt abends und nachts. laden: Farbreihe oder null; auf = Breite der offenen Läden
function fen(x,y,w,h,k,o){o=o||{};var an=o.licht&&(nacht||abend),i,j;kas(x-w/2-4,y-h-4,w+8,h+8,C.quader[2]);kas(x-w/2-4,y-h-4,w+8,3,C.quader[6]);
 for(j=0;j<h;j++)for(i=0;i<w;i++)P(x-w/2+i,y-h+j,an?C.warm[mi(4,ma(1,flo(3.6-hyp(i/w-.5,j/h-.62)*4+hs(i>>1,j>>1,k)*.7)))]:T(C.nass,.1+(i+j<w*.7?.16:0)+(j/h)*.08,i,j));
 if(o.gitter)for(i=5;i<w;i+=7){kas(x-w/2+i,y-h,2,h,C.eisen[2]);P(x-w/2+i,y-h+2,C.eisen[5])}else{kas(x-1,y-h,3,h,HO[2]);kas(x-w/2,y-h*.55,w,2,HO[2])}
 klotz(x-w/2-7,y+2,w+14,6,C.quader,k,.68);if(o.laden)[-1,1].forEach(e=>{if(o.nur&&o.nur!==e)return;laden(x+e*(w/2+2)+(e<0?-w*.52:0),y-h-1,w*.52,h+2,o.laden,k+e,o.schief&&e>0)});
 if(o.topf){kas(x-w/2,y-5,w,7,C.ton[3]);kas(x-w/2,y-5,w,2,C.ton[5]);for(i=0;i<w;i+=3){kas(x-w/2+i,y-9-hs(i,k,2)*5,3,5,C.moos[3+i%3]);if(hs(i,k,3)<.4)kas(x-w/2+i,y-12,3,3,[C.rot[4],C.violett[4],C.weiss[4]][i%3])}}}
function laden(x,y,w,h,r,k,schief){for(var j=0;j<h;j++)for(var i=0;i<w;i++){var Y=y+j+(schief?i*.35:0);P(x+i,Y,i<2||i>w-3||j<2||j>h-3?T(r,.5+(i<2||j<2?.2:-.1),i,j):j%5===0?r[0]:T(r,.62-(j%5)*.06+(hs(j/5|0,k,2)-.5)*.16,i,j))}}
function tuer(x,y,w,h,r,k,o){o=o||{};var i,j;for(j=-9;j<h;j++)for(i=-7;i<w+7;i++){var rund=o.bogen?h-j<h-w/2?0:0:0,X=i-w/2;if(o.bogen&&j<w/2&&hyp(X,j-w/2)>w/2+7)continue;var in1=i>=0&&i<w&&j>=0&&(!o.bogen||j>w/2||hyp(X,j-w/2)<w/2);if(!in1)P(x+X,y-h+j,T(C.quader,.55+(hs((j+i*(j<4?1:0))/14|0,i<0?1:2,k)-.5)*.3-(i>w?.1:0),i,j));
   else P(x+X,y-h+j,o.offen?T(C.nass,.03+(j/h)*.1,i,j):i%11===0?r[0]:T(r,.52+(hs(i/11|0,k,1)-.5)*.24+(rau(i/3,j/22,k)-.5)*.3-(i<4||j<4?.2:0),i,j))}
 if(!o.offen){[.2,.74].forEach(q=>{kas(x-w/2,y-h+h*q,w-6,5,C.eisen[2]);kas(x-w/2,y-h+h*q,w-6,1,C.eisen[4])});ring(x+w/2-9,y-h*.44,3,4,C.eisen[5],2)}klotz(x-w/2-10,y-5,w+20,9,C.quader,k+2,.66)}
function schein(x,y,g){var an=nacht||abend;g=g||1;kas(x-5*g,y-8*g,10*g,16*g,an?C.warm[2]:C.nass[4]);kas(x-2*g,y-4*g,4*g,8*g,an?C.warm[4]:C.nass[6]);kas(x-6*g,y-10*g,12*g,3,C.eisen[2]);kas(x-4*g,y-13*g,8*g,4,C.eisen[3]);kas(x-6*g,y+7*g,12*g,3,C.eisen[2]);kas(x-6*g,y-8*g,2,16*g,C.eisen[1]);kas(x+5*g,y-8*g,2,16*g,C.eisen[3])}
function wandlampe(x,y,e){lin(x-e*16,y-24,x,y-24,C.eisen[2],3);lin(x-e*16,y-12,x-e*4,y-24,C.eisen[2],2);lin(x,y-24,x,y-13,C.eisen[3],2);schein(x,y)}
function messer(x,y,k){kas(x-1,y-2,3,12,C.eisen[6]);kas(x+1,y-2,1,12,C.eisen[3]);kas(x-4,y-5,9,3,C.gold[2]);kas(x-1,y-15,4,10,C.leder[3]);kas(x-1,y-15,1,10,C.leder[5])}
function kette(ax,ay,bx,by,c){var n=hyp(bx-ax,by-ay)/6|0;for(var i=0;i<=n;i++)ring(ax+(bx-ax)*i/n,ay+(by-ay)*i/n+sin(i/n*3.14)*7,2.4,1.8,c||C.eisen[4])}
function sack(x,y,w,h,k,r){klu(x,y-h*.45,w,h*.55,r||C.seil,{k:k,v:.56,rau:.12,unten:y});klu(x+1,y-h,w*.34,h*.16,r||C.seil,{k:k+1,v:.66});lin(x-w*.24,y-h*.88,x+w*.28,y-h*.88,C.rot[2],2)}
function sandale(x,y,e,k){brett(x,y,x+e*17,y-1,6,C.leder,{rund:1,v:.6,k:k});lin(x+e*5,y-4,x+e*9,y-7,C.leder[5],2);lin(x+e*9,y-7,x+e*13,y-3,C.leder[5],2)}
function muenze(x,y,k){kas(x-2,y-1,5,3,C.gold[2]);kas(x-1,y-2,3,1,C.gold[4]);kas(x-1,y-1,3,1,C.gold[k&1?5:4]);kas(x-1,y+2,3,1,C.gold[0])}
function fass(x,y,w,h,r,k){for(var j=0;j<h;j++){var q=j/h*2-1,W=w*(1-.2*q*q);for(var i=-W;i<=W;i++){var u=i/W,d=flo((u+1)*3.6),yy=y-h+j+sqrt(1-u*u)*4-4,re=j>h*.16&&j<h*.25||j>h*.72&&j<h*.81;P(x+i,yy,re?T(C.eisen,.56-u*.3,i,j):abs((u+1)*3.6-d)<.09?r[1]:T(r,.6-u*.28+(hs(d,k,1)-.5)*.2+(rau(i/3,j/14,k)-.5)*.2,x+i,yy))}}for(j=-5;j<=5;j++)for(i=-w*.8;i<=w*.8;i++)if(i*i/(w*w*.64)+j*j/26<1)P(x+i,y-h+j,j*j/26+i*i/(w*w*.64)>.74?r[6]:T(r,.36+(i/9&1)*.08,i,j))}
function kiste(x,y,w,h,k){for(var i=0;i<4;i++)brett(x-w/2,y-h+(i+.5)*h/4,x+w/2,y-h+(i+.5)*h/4,h/4-1,HO,{v:.52,k:k+i});brett(x-w/2+3,y-h,x-w/2+3,y,7,HO,{v:.68,k:k});brett(x+w/2-3,y-h,x+w/2-3,y,7,HO,{v:.5,k:k+1});brett(x-w/2+5,y-4,x+w/2-5,y-h+4,6,HO,{v:.62,k:k+3})}
function schaedel(x,y,k){klu(x,y-8,8,8,KN,{rau:.06,v:.66,k:k});kas(x-4,y-4,9,5,KN[4]);kas(x-5,y-9,4,4,UM);kas(x+2,y-9,4,4,UM);P(x,y-4,UM);for(var i=-3;i<5;i+=2)P(x+i,y,UM)}
function knochen(ax,ay,bx,by){brett(ax,ay,bx,by,3,KN,{v:.7,rund:1});[[ax,ay],[bx,by]].forEach(p=>{klu(p[0]-1,p[1]-1.4,2.2,2,KN,{v:.75,rau:0});klu(p[0]+1,p[1]+1.4,2.2,2,KN,{v:.6,rau:0})})}
function krug(x,y,h,k,r){klu(x,y-h*.42,h*.36,h*.42,r||C.ton,{k:k,v:.56,rau:.04,korn:.1,unten:y});kas(x-h*.13,y-h,h*.26,h*.24,(r||C.ton)[4]);kas(x-h*.18,y-h-2,h*.36,3,(r||C.ton)[5])}
function ohr(x,y,e){klu(x,y,8,12,C.putzB,{rau:.05,v:.72,korn:.08});klu(x+e*2,y,4,8,C.putzB,{rau:.1,v:.22,korn:.1});klu(x+e*3,y+1,2,3,C.putzB,{rau:.1,v:.02,korn:0})}
function hand(x,y,r,e){kas(x-5,y,11,14,r[4]);for(var i=0;i<4;i++){var l=[11,14,13,9][i];kas(x-5+i*3,y-l,2,l+1,r[5]);kas(x-3+i*3,y-l+1,1,l,r[2])}brett(x+e*4,y+8,x+e*11,y+1,3,r,{rund:1,v:.7});kas(x-5,y,1,14,r[6])}

// ── Häuser ── Fuß bei 0,0; w Breite aus BR
var HAUS={
 wechsler:(w,k)=>{wand(w,276,0,C.putzD,k);fen(-82,-178,34,42,k,{laden:C.blau});fen(52,-178,40,44,k,{licht:nacht,laden:C.blau,nur:1,schief:1});
  // Ausgeraubt: Tür eingetreten, Gitter verbogen, Leiter am Fenster, Bettlaken hinaus
  tuer(-84,0,54,98,HO,k,{offen:1});brett(-66,-3,-40,-74,30,HO,{k:4,v:.5,zack:12});kas(-62,-40,18,4,C.eisen[3]);
  kas(-24,-92,106,54,DUNKEL);kas(-28,-96,114,5,C.quader[5]);klotz(-32,-40,122,9,C.quader,k,.68);for(var i=0;i<8;i++){var x=-16+i*13,q=i>2&&i<6?(i-4)*9+(i===4?5:0):0;lin(x,-92,x+q,-66,C.eisen[4],3);lin(x+q,-66,x,-41,C.eisen[3],3)}
  for(i=0;i<5;i++)muenze(-8+i*19,-43,i);brett(18,2,34,-184,5,HO,{k:7,v:.6});brett(44,2,58,-184,5,HO,{k:8,v:.52});for(i=0;i<11;i++)if(i!==6)brett(20+i*1.4,-12-i*16,46+i*1.3,-12-i*16,4,HO,{k:i,v:.68});
  for(i=0;i<92;i++){var X=78+sin(i/13)*3;kas(X-4,-172+i,8+(i%23<3?-4:0),1,C.weiss[i%23<3?1:4-(i>>3&1)])}
  tafel(-2,-138,196,32,1,.015,k);text(t('bank1'),-2,-132,2,TINTE,.015);bsch(118,18,[t('bank2')],-.06,4,C.weiss,64,-108)},
 kneipe:(w,k)=>{wand(w,262,0,C.putzB,k);[-124,-42,42,124].forEach((x,i)=>{brett(x,-258,x,-152,9,C.alt,{k:i,v:.34})});brett(-144,-150,144,-150,10,C.alt,{k:9,v:.36});brett(-122,-160,-46,-250,7,C.alt,{k:5,v:.34});brett(122,-160,46,-250,7,C.alt,{k:6,v:.34});
  fen(-60,-182,26,40,k,{licht:1});fen(60,-182,26,40,k,{gitter:1});tuer(0,0,62,104,C.rot,k,{bogen:1});[-92,92].forEach(x=>{fen(x,-46,52,44,k,{licht:1})});
  tafel(0,-148,182,34,1,-.02,k,C.alt);text(t('bar1'),0,-141,2,C.gold[5],-.02,TINTE);bsch(176,18,[t('bar2')],-.02,8,C.weiss,0,-112);wandlampe(-134,-108,-1);wandlampe(134,-108,1);
  // Hinterausgang nach vorn: Seil aus dem Fenster
  for(var i=0;i<118;i++)kas(70+sin(i/9)*2,-180+i,3,1,C.seil[2+(i>>1)%3]);ring(72,-60,7,8,C.seil[3],3)},
 sack:(w,k)=>{wand(w,252,1,C.quader,k,.56);// zugemauerter Durchgang, eine Hand sucht noch den Ausgang
  for(var y=-138;y<0;y++)for(var x=-52;x<52;x++)if(y>-86||hyp(x,y+86)<52)P(x,y,mauer(x,y,C.ziegel,k,.5-(y<-110?.16:0)-(abs(x)>44?.14:0)));for(var a=0;a<11;a++){var q=3.14+a/10*3.14;klotz(cos(q)*58-9,-86+sin(q)*58-8,18,17,C.quader,a,.66)}
  kas(12,-66,24,20,DUNKEL);hand(24,-62,KN,1);klu(-26,2,14,7,C.ziegel,{k:3,rau:.3});klu(-10,4,8,5,C.ziegel,{k:4,rau:.3});
  tafel(0,-196,150,56,2,.03,k);text(t('ende1'),0,-191,2,TINTE,.03);text(t('ende2'),0,-160,1,FARBE,.03);brett(-46,-4,-30,-38,5,C.eisen,{v:.6});bsch(88,17,[t('ende3')],-.05,3,C.weiss,-4,-34)},
 wache:(w,k)=>{wand(w,268,1,C.platte,k,.62);fen(-64,-186,36,40,k,{gitter:1});fen(0,-186,36,40,k,{gitter:1});fen(64,-186,36,40,k,{gitter:1});tuer(-68,0,54,100,C.blau,k);kette(-94,-52,-42,-52);klu(-68,-43,6,6,C.gold,{rau:0,v:.6});
  kas(-22,-104,98,58,DUNKEL);// Tresen mit heruntergelassener Klappe, davor schläft nur noch der Helm
  for(var i=0;i<5;i++)brett(-22,-99+i*11,76,-99+i*11,10,C.alt,{k:i,v:.5});klotz(-30,-46,114,9,C.quader,k,.7);[8,46].forEach(x=>{lin(x-10,-76,x,-71,TINTE,2);lin(x,-71,x+10,-76,TINTE,2);for(i=-1;i<2;i++)lin(x+i*6,-72,x+i*8,-67,TINTE)});
  klu(20,-52,11,10,C.eisen,{rau:.03,v:.62,unten:-46});kas(8,-50,24,3,C.eisen[5]);for(i=0;i<9;i++)kas(14+i,-68+abs(i-4)*.6,1,7,C.rot[3+i%2]);
  tafel(4,-146,176,34,1,.015,k,C.weiss);text(t('wache1'),4,-139,2,C.blau[1],.015);bsch(94,18,[t('wache2')],.05,5,HO,14,-34);wandlampe(107,-100,1)},
 bogen:(w,k)=>{wand(w,272,2,C.ziegel,k,.56);// Durchgang ins helle Forum: dort wäre das Gericht
  var N=nacht?R('10182c 18243c 24344e 31466a'):abend?R('9c4a34 d07a48 eeaa66 ffd694'):R('88b4c4 a8ccd0 c8e0d8 e6efdf'),x,y,a;for(y=-156;y<4;y++)for(x=-62;x<62;x++)if(y>-94||hyp(x,y+94)<62){var g=-34,c;if(y>g){var q=(y-g)/38;c=quadb(x/(.35+q*.65),q*34,k,q)}else c=N[mi(3,flo((y+156)/32+hs(x>>1,y>>1,3)*.6))];
    if(y<=g&&x<-24-(y+156)*.05)c=T(C.putzA,(nacht?.2:.62)-(y%30>-14&&y%30<-4&&(x+62)%14>5?.3:0),x,y);if(y<=g&&x>30+(y+156)*.04)c=T(C.putzB,(nacht?.16:.5)-(y%34>-18&&y%34<-6&&(x-30)%14>5?.3:0),x,y);if(abs(x)>54||y<-94&&hyp(x,y+94)>54)c=T(C.ziegel,.1,x,y);P(x,y,c)}
  kas(-21,-73,50,41,C.basalt[nacht?1:3]);klotz(-19,-38,46,5,C.marmor,1,.6);for(x=0;x<4;x++)klotz(-15+x*11,-64,5,27,C.marmor,x,.7);klotz(-19,-70,46,6,C.marmor,2,.6);for(y=0;y<11;y++)kas(4-y*2,-81+y,y*4+1,1,C.marmor[4]);kette(-15,-48,24,-48,C.eisen[1]);
  for(a=0;a<13;a++){q=3.14+a/12*3.14;klotz(cos(q)*69-9,-94+sin(q)*69-9,19,18,C.quader,a+k,.66)}[-1,1].forEach(e=>{for(y=0;y<5;y++)klotz(e*69-10,-19-y*18,20,17,C.quader,y+k,.6)});
  // Wegweiser: links und rechts je ein Verbrechen
  [[-1,'v1'],[1,'v2']].forEach((p,i)=>{var e=p[0]*LA.s;brett(e*4,-206+i*21,e*88,-206+i*21,18,HO,{k:i+k,v:.62});for(y=-8;y<9;y++)kas(e>0?88:-88-(11-abs(y)*1.2),-206+i*21+y,11-abs(y)*1.2,1,HO[5]);text(t(e*LA.s<0?'v1':'v2'),e*46,-211+i*21,1,TINTE)});
  bsch(112,30,[t('zeit1'),t('zeit2')],-.03,5,C.weiss,0,-252);wandlampe(-86,-130,1)},
 exit:(w,k)=>{wand(w,266,0,C.putzC,k);tuer(-20,-138,46,88,C.tuerkis,k,{offen:1});brett(6,-140,24,-214,16,C.tuerkis,{k:3,v:.5,zack:4});kas(-50,-139,60,5,HO[3]);kas(-50,-139,60,1,HO[6]);brett(-44,-134,-36,-116,4,HO,{v:.4});brett(4,-134,-2,-116,4,HO,{v:.4,zack:8});
  // Handabdrücke auf dem Weg nach unten
  [[-34,-108],[-14,-92],[-32,-72],[-17,-54]].forEach((p,i)=>{for(var f=0;f<4;f++)lin(p[0]-5+f*3,p[1]-6,p[0]-5+f*3,p[1]+10+i*4,C.putzC[2],2)});fen(66,-178,34,40,k,{laden:C.tuerkis,topf:1});fen(66,-46,40,46,k,{gitter:1});
  for(var i=0;i<16;i++){var a=i*.39;lin(-24+cos(a)*14,2+sin(a)*4,-24+cos(a)*(28+hs(i,1,2)*16),2+sin(a)*8,C.quader[0],2)}bsch(104,22,[t('exit')],.05,k,C.weiss,-24,-252);
  kas(-88,-40,24,40,C.quader[1]);for(i=0;i<4;i++)kas(-87,-36+i*10,22,2,C.eisen[4])},
 nagel:(w,k)=>{wand(w,258,0,C.putzA,k,.54);fen(-54,-176,34,40,k);fen(54,-176,34,40,k);[-54,54].forEach((x,i)=>{brett(x-28,-188,x+28,-196,9,HO,{k:i,v:.5,zack:5});brett(x-28,-208,x+26,-204,9,HO,{k:i+4,v:.56,zack:5})});
  tuer(0,0,58,102,C.alt,k);// Bretter, Kratzer von innen, Messer von außen
  for(var i=0;i<9;i++)lin(-18+i*4,-60+hs(i,1,3)*8,-20+i*4,-34,C.alt[6]);[[-44,-88,42,-76],[-42,-52,46,-62],[-46,-22,42,-30],[-38,-104,44,-14]].forEach((p,i)=>{brett(p[0],p[1],p[2],p[3],12,HO,{k:i+k,v:.6,zack:6});[[p[0]+7,p[1]],[p[2]-8,p[3]]].forEach(q=>{kas(q[0],q[1]-1,3,3,C.eisen[1]);P(q[0],q[1]-1,C.eisen[6])})});
  messer(16,-78);messer(-20,-56);messer(-4,-98);bsch(90,20,[t('drin')],-.04,k,C.weiss,2,-140);fen(72,-52,28,34,k,{gitter:1})},
 hehler:(w,k)=>{wand(w,274,0,C.putzC,k,.56);fen(-90,-180,34,42,k,{laden:C.violett});fen(0,-180,34,42,k,{laden:C.violett});fen(90,-180,34,42,k,{licht:1,laden:C.violett});tuer(98,0,54,100,C.violett,k);
  // Auslage: lauter Bekanntes. Die zweite Hand gehört der Justitia
  kas(-124,-104,164,66,DUNKEL);for(var y=0;y<62;y++)for(var x=0;x<160;x++)if((nacht||abend)&&hyp((x-80)/90,(y-20)/50)<1)P(-122+x,-102+y,T(C.leder,.3-hyp((x-80)/90,(y-20)/50)*.22,x,y));kas(-124,-72,164,3,HO[4]);
  hand(-104,-88,C.marmor,1);lin(-116,-102,-92,-102,C.gold[4],2);[-116,-92].forEach((x,i)=>{lin(x,-102,x-4,-92,C.gold[3]);lin(x,-102,x+4,-92,C.gold[3]);kas(x-5,-92+i*3,11,2,C.gold[4])});
  [-66,-40].forEach((x,i)=>{ring(x,-88,11,12,HO[5],3);for(var a=0;a<6;a++)lin(x,-88,x+cos(a)*9,-88+sin(a)*10,HO[4],2)});klu(-12,-84,11,10,C.gold,{rau:.03,v:.6,unten:-76});kas(-24,-78,24,3,C.gold[4]);klu(24,-88,10,12,C.rot,{rau:.02,v:.55});klu(24,-88,3,3,C.gold,{rau:0,v:.7});
  for(var i=0;i<4;i++)krug(-112+i*17,-41,24-i%2*6,i,i%2?C.ton:C.blau);for(i=0;i<3;i++){var X=-36+i*14;kas(X,-62,3,20,C.gold[3]);kas(X-4,-64,11,3,C.gold[4]);kas(X-3,-43,9,3,C.gold[3])}sack(20,-40,13,24,3,C.leder);
  klotz(-132,-40,180,9,C.quader,k,.7);for(x=-134;x<52;x++){var l=22+abs(sin((x+134)/9.4))*6+hs(x>>2,k,3)*3;for(y=0;y<l;y++)Q(x,-126+y,flo((x+134)/18.7)&1?C.weiss:C.violett,.66-y*.012)}
  tafel(-42,-160,178,32,1,-.015,k);text(t('hehl1'),-42,-154,2,TINTE,-.015);bsch(146,18,[t('hehl2')],.03,6,C.weiss,-42,-30)},
 treppe:(w,k)=>{wand(w,270,2,C.sand,k,.56);fen(-80,-176,34,42,k,{laden:C.rot});tuer(62,-116,46,92,C.rot,k);fen(-12,-176,30,40,k,{gitter:1});klu(62,-172,8,8,C.eisen,{v:.5,rau:0});
  for(var i=0;i<9;i++){var X=-98+i*15,Y=-(i+1)*13;for(var y=Y;y<3;y++)for(var x=X;x<(i===8?w/2-4:X+15);x++)P(x,y,y<Y+3?T(C.platte,.8,x,y):quad(x,y,C.platte,k,.5-(y>-20?.1:0)))}
  for(i=0;i<5;i++){brett(-92+i*30,-16-i*26,-92+i*30,-46-i*26,4,C.eisen,{v:.5})}lin(-92,-46,28,-150,C.eisen[4],3);
  for(y=-66;y<0;y++)for(x=30;x<84;x++)if(y>-40||hyp(x-57,y+40)<27)P(x,y,T(C.nass,.04,x,y));krug(46,2,30,3);fass(68,2,14,34,HO,2);bsch(98,32,[t('klopf1'),t('klopf2')],.03,k,C.weiss,62,-250);kas(60,-162,5,8,C.gold[3])},
 seite0:(w,k,e)=>{wand(w,218,0,[C.putzB,C.putzD,C.putzA][k%3],k,.58);fen(0,-140,38,44,k,{licht:1,laden:C.tuerkis});tuer(e*-30,0,52,98,C.tuerkis,k);fen(e*64,-34,30,36,k,{gitter:1})},
 seite1:(w,k,e)=>{wand(w,210,2,C.ziegel,k,.52);// Wände haben Ohren
  if(e<0){ohr(86,-66,1);ohr(62,-88,1);ohr(40,-60,1);ohr(70,-42,1)}else{ohr(-62,-66,1);brett(-84,-58,-42,-76,12,HO,{k:3,v:.6,zack:4})}fen(e*20,-136,36,42,k,{laden:C.blau,topf:1});fen(e*-66,-136,30,42,k,{});tuer(e*20,0,52,98,HO,k,{bogen:1});bsch(74,18,[t(e<0?'ohr':'taub')],.04,k,C.weiss,e*-64,e<0?-28:-122);wandlampe(58,-104,-1)},
 seite2:(w,k,e)=>{wand(w,222,0,[C.putzC,C.putzA,C.putzD][k%3],k,.56);fen(e*-58,-144,36,42,k,{laden:C.rot,schief:1});fen(e*30,-144,36,42,k,{gitter:1});
  text(t('wer1'),e*-34,-94,2,C.rot[2]);text(t(e<0?'wer2':'wer3'),e*-34,-70,2,C.rot[2]);if(e<0)for(var i=0;i<54;i++)kas(e*-34+36+i*.4,-66+i,5-i/14,2,C.rot[i>30?1:2]);brett(e*62,-2,e*62,-40,34,HO,{v:.4,k:k});kas(e*62-20,-44,40,5,C.quader[5])}};
function quadb(x,y,k,q){var z=flo(y/7),u=x+(z&1)*7,s=flo(u/14);return u-s*14<1.3||y-z*7<1.3?T(C.platte,nacht?.08:.3,x,y):T(C.platte,(nacht?.2:.62)+(hs(s,z,k)-.5)*.2,x,y)}
var WH={wechsler:276,kneipe:262,sack:252,wache:268,bogen:272,exit:266,nagel:258,hehler:274,treppe:270,seite0:218,seite1:210,seite2:222};
function haus(g,o){var n=o.art,w=BR[n]||244,h=WH[n],B=bild(w+60,h+134,(w+60)>>1,h+114,()=>{HAUS[n](w,o.k,o.e||1);var r=[C.dachA,C.dachC,C.dachA,C.dachB][(o.k+n.length)%4],yo=-h-(o.e?74:36+o.k%5*13);if(o.k%3||n==='kneipe')kamin((hs(o.k,2,2)-.5)*w*.6,yo+22,o.e?34:48,o.k);dach(-w/2-12,w/2+12,yo,-h+8,r,o.k);for(var x=-w/2;x<w/2;x++)for(var y=0;y<9;y++)ton(x,-h+17+y,.74+y*.02)},{um:2,schnee:7});stelle(g,B)}

// ── Hindernisse ──
var DING={
 karren:k=>{// aufgebockt: die Räder hängen schon beim Hehler
  [[-52,0],[46,0]].forEach((p,j)=>{for(var i=0;i<4;i++)klotz(p[0]-14+(hs(i,j,k)-.5)*6,p[1]-9-i*9+j,29,10,C.ziegel,i+j*5,.56)});brett(62,-46,128,-14,7,HO,{rund:1,v:.5,k:3});brett(-92,-42,72,-42,12,HO,{v:.4,k:2});
  sack(-44,-68,21,34,k);sack(-8,-70,19,30,k+2,C.leder);krug(26,-64,44,k);krug(48,-62,36,k+1);for(var i=0;i<3;i++)brett(-86,-80+i*13,70,-80+i*13,12,HO,{v:.6-i*.04,k:k+i,zack:5});[-80,-10,62].forEach(x=>{brett(x,-90,x,-44,8,HO,{v:.68,k:x+99})});klu(-52,-38,5,5,C.eisen,{rau:0});klu(46,-38,5,5,C.eisen,{rau:0});bsch(98,32,[t('rad1'),t('rad2')],.04,k,C.weiss,-6,-36)},
 justiz:k=>{// Sockel der Justitia. Geblieben sind die Füße
  klotz(-46,-10,92,14,C.marmor,1,.46);klotz(-40,-20,80,11,C.marmor,2,.56);for(var y=-68;y<-20;y++)for(var x=-34;x<34;x++)Q(x,y,C.marmor,.58-x*.004+(rau(x/9,y/7,k)-.5)*.2-(abs(rau(x/20+y/40,y/34,k+2)-.5)<.012?.4:0));klotz(-40,-77,80,10,C.marmor,3,.66);
  [-13,11].forEach((x,i)=>{brett(x,-80,x+4,-81,11,C.marmor,{rund:1,v:.66,k:i});brett(x-2,-94-i*5,x-2,-80,11,C.marmor,{rund:1,v:.62,k:i,zack:7});lin(x-2,-102-i*5,x-2,-92,C.eisen[3],2)});text(t('just1'),0,-60,1,C.marmor[0],0,C.marmor[6]);bsch(58,22,[t('just2')],-.09,k,C.rot,4,-44);kas(22,-17,26,2,C.eisen[4])},
 saeule:k=>{for(var y=-134;y<4;y++)for(var x=-29;x<30;x++){var u=x/29;if(y>4*sqrt(1-u*u))continue;P(x,y,y>-12||y<-128?T(C.quader,.62-u*.3,x,y):T(C.putzA,.6-u*.3+(rau(x/9,y/8,k)-.5)*.2,x,y))}
  dach(-40,40,-168,-138,C.dachA,k,28);klu(0,-170,5,6,C.gold,{rau:0});
  function plakat(x,y,w,h,v,f){for(var j=0;j<h;j++)for(var i=0;i<w;i++){if(j>h-6&&hs(i>>2,k+v,3)*7<j-h+6)continue;Q(x+i,y+j+i*f,C.weiss,.62+(rau(i/6,j/5,v)-.5)*.24-(i>w-3||j>h-9?.12:0))}kas(x+w/2-1,y,3,2,C.eisen[1])}
  plakat(-25,-124,50,46,1,.03);text(t('such1'),0,-120,1,TINTE);kas(-8,-109,16,19,C.putzA[2]);kas(-8,-109,16,2,C.putzA[0]);text(t('such2'),0,-87,1,FARBE);plakat(-27,-72,56,26,2,-.04);text(t('lohn1'),0,-69,1,TINTE,-.04);text(t('lohn2'),0,-58,1,FARBE,-.04);plakat(-20,-40,34,24,3,.05)},
 latrine:k=>{for(var i=0;i<5;i++)brett(-36+i*18,-128,-36+i*18,-2,17,C.alt,{v:.62-i*.05,k:k+i,zack:5});for(i=0;i<3;i++)brett(-16+i*16,-104,-16+i*16,-9,15,HO,{v:.62,k:k+i+9});brett(-24,-90,26,-86,6,HO,{v:.4});brett(-24,-28,26,-24,6,HO,{v:.4});kas(-24,-9,49,7,DUNKEL);sandale(-13,-1,-1,1);sandale(14,-1,-1,2);
  for(var y=-9;y<10;y++)for(var x=-9;x<10;x++)if(x*x+y*y<70&&hyp(x-4,y-2)>7)P(x,-78+y,DUNKEL);dach(-50,50,-162,-128,C.dachC,k,6);bsch(80,32,[t('frei1'),t('frei2')],-.05,k,C.weiss,0,-66);ring(20,-52,4,5,C.eisen[4],2);for(i=0;i<3;i++)lin(38+i*4,-12-i*7,42+i*3,-20-i*9,C.moos[4])},
 faesser:(k,z)=>{fass(-25,-4,24,52,HO,k);fass(27,-2,24,52,HO,k+1);fass(0,-46,23,48,C.alt,k+2);if(!z)bsch(76,18,[t('wein')],.04,k,C.weiss,2,-34);if(!z)[-7,7].forEach((x,i)=>{brett(x,-96,x+(i?3:-2),-112,7,C.putzB,{rund:1,v:.6});brett(x-4,-113,x+10,-115,5,C.leder,{rund:1,v:.6})});else{messer(-20,-22);for(var i=0;i<18;i++)kas(-20+sin(i)*1,-16+i,3,1,C.rot[2+i%2])}},
 kisten:(k,z)=>{kiste(-26,0,48,42,k);kiste(26,2,44,38,k+5);kiste(-4,-40,46,40,k+9);if(!z)bsch(76,30,[t('kiste1'),t('kiste2')],-.04,k,C.weiss,2,-34);for(var i=0;i<12;i++)lin(-22+i*4,-80,-26+i*4+hs(i,k,3)*9,-86-hs(i,k,4)*5,C.stroh[2+i%4],1)},
 laterne:(k,z)=>{klotz(-13,-14,26,18,C.quader,k,.56);klotz(-9,-24,18,11,C.quader,k+1,.62);brett(0,-170,0,-22,7,C.eisen,{rund:1,v:.5});lin(0,-166,24,-166,C.eisen[3],3);lin(0,-148,16,-165,C.eisen[2],2);klu(0,-172,5,5,C.gold,{rau:0});if(!(k&3))messer(1,-94);for(var i=0;i<9;i++)kas(-4,-66+i*2,9,2,C.weiss[3+i%2]);if(!z)bsch(84,30,[t('lampe1'),t('lampe2')],-.04,k,C.weiss,0,-98);lin(24,-164,22,-152,C.eisen[4]);schein(22,-138,1.2)},
 muell:k=>{klu(0,-12,50,22,C.schlamm,{k:k,v:.6,korn:.6,unten:8});klu(-16,-28,26,18,C.erde,{k:k+1,v:.5,korn:.6});for(var i=0;i<70;i++){var x=(hs(i,k,1)-.5)*92,y=4-hs(i,k,2)*(46-abs(x)*.8);lin(x,y,x+(hs(i,k,3)-.5)*14,y-hs(i,k,4)*6,[C.stroh[3],C.moos[4],C.weiss[3],C.ton[3],C.stroh[4]][i%5],1+i%2)}
  krug(26,2,28,k);kas(16,-26,20,7,DUNKEL);schaedel(-28,-4,k);knochen(-8,-36,14,-28);klu(8,-14,11,9,C.moos,{k:3,v:.62,rau:.12});sandale(-46,2,1,1);brett(38,0,50,-56,4,HO,{rund:1,v:.6});brett(36,2,41,-13,15,C.stroh,{v:.6,zack:6});brett(-12,-22,-6,-52,6,KN,{rund:1,v:.7});hand(-6,-60,KN,1)},
 feuer:k=>{for(var i=0;i<3;i++)lin(0,-20,-20+i*20,3-(i===1?5:0),C.eisen[3],3);if(!b.schnee)klu(0,2,24,5,C.schlamm,{v:.1});for(i=0;i<7;i++)lin(-19+i*6.3,-46,-13+i*4.3,-20,C.eisen[i<3?5:3],3);kas(-21,-47,43,4,C.eisen[4]);kas(-15,-22,31,4,C.eisen[3]);for(i=0;i<5;i++)brett(-15+i*7,-44,-10+i*6,-54-i%2*4,6,C.alt,{rund:1,v:.2,k:i});for(var x=-13;x<14;x++)for(var y=0;y<15-abs(x)*.5+hs(x>>1,k,3)*9;y++)P(x,-46-y,C.warm[mi(4,ma(0,flo(4.6-y/6-abs(x)/6)))])},
 poller:k=>{for(var y=-34;y<5;y++)for(var x=-13;x<14;x++){var u=x/13;if(y>4*sqrt(1-u*u)||y<-28&&hyp(x/13,(y+28)/8)>1)continue;Q(x,y,C.quader,.6-u*.3+(rau(x/5,y/5,k)-.5)*.2-(y>-23&&y<-19?.25:0))}kette(12,-22,40,0);klu(-6,-34,5,3,C.moos,{k:k})},
 wanne:k=>{fass(0,2,40,34,C.alt,k);for(var y=-6;y<7;y++)for(var x=-31;x<32;x++)if(x*x/930+y*y/34<1)Q(x,-32+y,C.rot,.3+(rau(x/9,y/2,k)-.5)*.6);brett(-10,-54,6,-28,17,C.weiss,{v:.6,zack:5,k:3});brett(-10,-36,2,-28,15,C.rot,{v:.6,zack:5});brett(30,-54,22,-24,4,HO,{rund:1,v:.6});bsch(78,30,[t('wasch1'),t('wasch2')],.04,k,C.weiss,-2,-22)}};
function male(g,d){if(d.haus)return haus(g,d);var w=d.mb,h=d.mh;stelle(g,bild(w,h,w>>1,h-24,()=>{DING[d.art](d.v,d.zwei)},{um:2,schnee:5}))}

// ── Boden ── 2er-Punkte
var GB=1040,GH=624,OY=192,ART;      // Bodenart: 1 Pflaster, 2 Platten, 3 Ziegel, 4 Erde, 5 Schlamm, 6 Pfütze, 7 Rinne
function netz(f){var B=GB/4+2|0,N=GH/4+2|0,q=new Float32Array(B*N),i,j;for(j=0;j<N;j++)for(i=0;i<B;i++)q[j*B+i]=f(i*8,j*8+OY);return(i,j)=>{var o=(j>>2)*B+(i>>2),u=(i&3)/4,v=(j&3)/4;return(q[o]*(1-u)+q[o+1]*u)*(1-v)+(q[o+B]*(1-u)+q[o+B+1]*u)*v}}
function dr(x,y,sx,sy,k){return rau((x*.86+y*.62)/sx,(y*.86-x*.34)/sy,k)}
function R2(sx,sy,k){k+=b.seed%9973;return netz((x,y)=>{return dr(x,y,sx,sy,k)})}
// Lichtstreifen zwischen den Dächern: > 0 in der Sonne. Die Kante trägt Schornsteine
function streif(x,y){var q=(x-1040)*(LA.s*.16),z=u=>{var c=flo(u/88);return hs(c,LA.s,5)*30+(hs(c,LA.s,6)<.3&&((u/88-c)*88|0)%60<17?26:0)};return mi(y-(500+q+z(x+y*.3)),1075+q-z(x*1.1-y*.3+900)-y)}
// Umriss aus Kapseln [ax,ay,bx,by,r], gedreht um w: Kreide
var LEIB=[[-47,0,-46,0,11],[-30,0,-22,0,5],[-19,0,10,0,12]],POSE=[[[-20,-10,-22,-30,5],[-22,-30,-44,-33,5],[-20,10,2,28,5],[12,-7,54,-17,6],[12,7,34,20,6],[34,20,54,14,5]],[[-20,-10,-50,-30,5],[-20,10,-50,30,5],[12,-7,34,-24,6],[34,-24,56,-16,5],[12,7,56,14,6]],[[-20,-10,4,-27,5],[-20,10,-8,34,5],[-8,34,-30,38,5],[12,-7,56,-11,6],[12,7,56,13,6]]];
function kreide(X,Y,w,p){var S=LEIB.concat(POSE[p]),c=cos(w),s=sin(w);for(var y=-70;y<70;y++)for(var x=-76;x<76;x++){var v=y*1.1,a=x*c+v*s,q=v*c-x*s,m=99;for(var i=0;i<S.length;i++){var e=S[i],dx=e[2]-e[0],dy=e[3]-e[1],h=((a-e[0])*dx+(q-e[1])*dy)/(dx*dx+dy*dy);h=h<0?0:h>1?1:h;m=mi(m,hyp(a-e[0]-dx*h,q-e[1]-dy*h)-e[4])}if(abs(m)<1.7&&hs((X+x)>>1,(Y+y)>>1,7)>.13)P(X+x,Y+y,C.weiss[hs(X+x,Y+y,3)<.3?3:5]);else if(m<0)ton(X+x,Y+y,.93)}}
function kr(s,x,y,k){text(s,x,y,k||1,C.weiss[5])}
function boden(g){var L=LA,z=H.zufall(3),i,j,o=0,x,y,n,q;ART=new Uint8Array(GB*GH);Z=puffer(0,OY,2080,1248);
 var n1=R2(260,140,1),n2=R2(70,42,2),n3=R2(26,17,3),n4=R2(190,96,4),n5=R2(330,180,5),mit=netz((x,y)=>{return ma(0,1-hyp((x-1040)/620,(y-800)/250))}),st=netz((x,y)=>{return L.rin(x)-y}),wx=R2(120,80,8),wy=R2(150,90,9),
  pu=netz((x,y)=>{var m=9;L.pf.forEach(p=>{m=mi(m,hyp((x-p[0])/p[2],(y-p[1])/p[3])*(.72+dr(x,y,34,20,41)*.62))});return m});
 // Steine: ein Punkt je Zelle, verrückt; jeder Bodenpunkt gehört zum nächsten
 var ZX=10.5,ZY=6.8,SB=112,SN=106,sx=new Float32Array(SB*SN),sy=new Float32Array(SB*SN),sv=new Float32Array(SB*SN),sr=[];for(j=0;j<SN;j++)for(i=0;i<SB;i++){n=j*SB+i;sx[n]=(i-3+(j&1)*.5+(hs(i,j,1)-.5)*.62)*ZX;sy[n]=(j-3+(hs(i,j,2)-.5)*.56)*ZY;sv[n]=(hs(i,j,3)-.5)*.24;q=hs(i,j,4);sr[n]=q<.62?C.basalt:q<.88?C.sand:C.gruen}
 for(j=0;j<GH;j++)for(i=0;i<GB;i++,o++){x=i*2;y=j*2+OY;var h=hs(i,j,30),fr=(n3(i,j)-.5)*.5+(h-.5)*.12,m=mit(i,j),r=abs(st(i,j)),p=pu(i,j)+fr*.4,c,art,v=.52+(n1(i,j)-.5)*.2+(n2(i,j)-.5)*.1,rand=ma(420-y,246-x,x-1834)+fr*26+(n2(i,j)-.5)*74;
  if(r<15){art=7;c=r>11?T(C.platte,v+(st(i,j)>0?.1:-.14)+(hs(flo(x/31),1,5)-.5)*.2-(x%31<2?.3:0),x,y):T(rau(x/60,y/4+x/400,12)>.55?C.nass:C.schlamm,.24+rau(x/22,y/3,13)*.3-(st(i,j)>6?.14:0),x,y)}
  else if(p<1){art=6;q=rau(x/34,y/6,33);c=p>.9?C.schlamm[1]:T(C.nass,.4+q*.26+(rau(x/90,y/20,35)-.5)*.5-(p>.74?.14:0),x,y)}
  else{var X=i+(wx(i,j)-.5)*18,Y=j+(wy(i,j)-.5)*16,weg=n2(i,j)+fr*.5+(1-m)*.02;
   if(rand>0){art=2;c=quad(x+(wx(i,j)-.5)*14,y*1.15+(wy(i,j)-.5)*10,C.platte,5,v-.04)}
   else if(n4(i,j)+fr*.5>.76&&m<.35){art=3;q=flo((x+y)/16);c=(q&1?(x+y)%16<1.5||(x-y+4e3)%34<1.5:(x+y)%16<1.5||(x-y+4e3+17)%34<1.5)?C.erde[1]:T(C.mb,v-.03+(hs(q,flo((x-y+4e3+(q&1?0:17))/34),4)-.5)*.26,x,y)}
   else if(weg>.8+m*.24){art=4;c=T(C.erde,v+(dr(x,y,6,4,39)-.5)*.3-(weg<.83+m*.24?.2:0),x,y)}
   else{art=1;var ci=flo(X/ZX)+3,cj=flo(Y/ZY)+3,a=1e9,e=1e9,k=0;for(var jj=cj-1;jj<=cj+1;jj++)for(var ii=ci-1;ii<=ci+1;ii++){n=jj*SB+ii;if(n<0||n>=SB*SN)continue;var dx=X-sx[n],dy=(Y-sy[n])*1.5,d=dx*dx+dy*dy;if(d<a){e=a;a=d;k=n}else if(d<e)e=d}
    q=sqrt(e)-sqrt(a);dx=X-sx[k];dy=Y-sy[k];var m1=mi(1,m*1.9);c=q<1.35-m1*.25?m1>.3+fr*.6?T(C.sand,v-.2-(q<.6?.06:0),x,y):n1(i,j)*.6+n2(i,j)*.4+fr*.9>.67?C.moos[+(h>.7)]:C.erde[q<.7&&m<.5?1:2+(m>.35)]:T(sr[k],v+sv[k]*(1-m1*.72)-(dx*.011+dy*.026)*(1-m1*.6)-(q<2.6?.05-m1*.03:0)+(h-.5)*.05,x,y)}
   if(p<1.32||r<21&&fr>0){c=hell(c,.7);if(p<1.12)art=5}
   if(b.schnee&&(q=n2(i,j)*.45+n1(i,j)*.4+fr*.4-m*.2-.4)>0){c=T(C.schnee,.55+(n3(i,j)-.5)*.2-(q<.03?.2:0),x,y);art=0}}
  // Schatten der Häuser: nur ein Streifen bekommt Licht
  q=streif(x,y)+fr*10;q=q>0?nacht?[1.15,1.15,1.2]:abend?[1.24,1.1,.9]:b.schnee?[1.1,1.07,1]:[1.24,1.19,1.06]:q>-4?[.98,.94,.9]:nacht?[.84,.84,.9]:[.74,.74,.86];h=y<396?.82:1;c=pack(mi(255,(c&255)*q[0]*h),mi(255,(c>>8&255)*q[1]*h),mi(255,(c>>16&255)*q[2]*h));
  ART[o]=art;var u=j*2*2080+x;Z.d[u]=Z.d[u+1]=Z.d[u+2080]=Z.d[u+2081]=c}
 function artBei(x,y){x=x>>1;y=(y-OY)>>1;return x<0||y<0||x>=GB||y>=GH?9:ART[y*GB+x]}
 for(n=0;n<26000;n++)ton(z()*2080,OY+z()*1248,z()<.5?.84:1.14);
 // abgeplatzte Ecken und Risse
 for(n=0;n<520;n++){x=z()*2080;y=OY+z()*1248;var w=z()*6.3;for(i=0;i<5+z()*12;i++){x+=cos(w);y+=sin(w)*.6;w+=(z()-.5)*.8;ton(x,y,.66);ton(x,y+1,1.16)}}
 // Schatten der Seitenhäuser am Fuß
 L.forEach(e=>{if(e.e)for(y=0;y<13;y++)for(x=-126;x<126;x++)ton(e.x+x+y*.7,e.y+2+y,.72+y*.02)});
 // Kehricht: Stroh, Scherben, Kohl, Kerne; dichter an Wand und Rinne
 for(n=0;n<2600;n++){x=z()*2080;y=OY+180+z()*1060;q=artBei(x,y);if(q>5)continue;var dicht=y<440||x<270||x>1810||abs(L.rin(x)-y)<40||y>1180;if(!dicht&&z()>.2)continue;i=z();if(i<.62){var f=z()*3.1,l=4+z()*8;for(j=0;j<l;j++){ton(x+cos(f)*j+1,y+sin(f)*j*.6+1,.7);P(x+cos(f)*j,y+sin(f)*j*.6,C.stroh[2+(n+j)%3])}}
  else if(i<.8){ton(x+3,y+2,.6);kas(x,y,3+z()*3,2,C.ton[3]);P(x,y,C.ton[5])}else if(i<.92){klu(x,y,3+z()*3,2,C.moos,{v:.6,k:n});ton(x+3,y+2,.7)}else{ton(x+2,y+2,.6);kas(x,y,2,2,KN[4])}}
 for(n=0;n<900;n++){x=z()*2080;y=OY+170+z()*1070;if(artBei(x,y)!==4&&!(y<400&&z()<.3))continue;for(i=0;i<4;i++)for(j=0;j<4+z()*4;j++)P(x+i*1.6+(i-1.5)*j*.3,y-j,C.moos[2+(j>>1)])}
 // Die kürzeste Verbindung: Münzen aus dem Loch im Sack, Stiefelspuren daneben, von Tür zu Tür
 var a=L.h.wechsler,e=L.h.hehler,ax=a.x-70,ex=e.x+96;for(i=0;i<86;i++){q=i/85;x=ax+(ex-ax)*q;y=392+sin(q*3.14)*96+sin(q*17)*13;if(i&1)continue;for(j=0;j<1+z()*2.4;j++){n=x+z()*20-10;w=y+z()*14-7;ton(n+1,w+3,.6);muenze(n,w,j)}}
 for(i=0;i<56;i++){q=i/55;x=ax+(ex-ax)*q;y=402+sin(q*3.14)*96+sin(q*17)*13+(i&1?8:-6);for(j=-3;j<4;j++)for(n=-8;n<8;n++)if(n*n/60+j*j/11<1&&abs(n+3)>1)ton(x+n,y+j,.68)}
 // Kreide
 L.kr.forEach((p,n)=>{x=p[0];y=p[1];if(n===3){for(i=0;i<5;i++){var B=x-112+i*24+(i>2?0:0);lin(B,y-12,B+24,y-12,C.weiss[4],2);lin(B,y+12,B+24,y+12,C.weiss[4],2);lin(B,y-12,B,y+12,C.weiss[4],2);kr(String(i+1),B+12,y-5)}lin(x+8,y-12,x+8,y+12,C.weiss[4],2);kreide(x+74,y,.12,1);return}
  kreide(x,y,p[2],n);if(n===0){kr(t('selbst1'),x,y+62);kr(t('selbst2'),x,y+74);brett(x-54,y-42,x-44,y-39,4,C.weiss,{v:.8})}
  if(n===1){kr(t('neun1'),x,y+62);kr(t('neun2'),x,y+74)}
  if(n===2){kr(t('besser1'),x,y+62);kr(t('besser2'),x,y+74);for(i=0;i<8;i++)for(j=-3;j<4;j++)for(q=-6;q<7;q++)if(abs(q*q/38+j*j/9-.8)<.28)P(x+52+i*17+q,y+48+(i&1?6:-6)-i*3+j,C.weiss[4])}});
 // Schleifspur, die an der Rinne endet; Blut, das keiner weggewischt hat
 x=1040-L.s*330;for(i=0;i<130;i++){y=1180-i*1.4;q=x+sin(i/20)*9+i*L.s*.7;for(j=-7;j<8;j++)if(rau((q+j)/5,y/22,8)>.52)ton(q+j,y,.78)}
 for(n=0;n<3;n++){x=330+z()*1420;y=460+z()*700;for(i=0;i<34;i++){var rr=pow(z(),1.6)*30,w1=z()*6.3;klu(x+cos(w1)*rr,y+sin(w1)*rr*.6,1.5+z()*5*(1-rr/34),1+z()*3*(1-rr/34),C.rot,{v:.16,rau:.3,k:i,korn:.1})}}
 if(nacht)mond(Z.d,.12);
 var c1=H.leinwand(2080,1248);c1.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),2080,1248),0,0);g.drawImage(c1,0,OY)}

// ── Ferne: Himmel, Hügel voller Häuser, Kerker mit Bettlaken am Turm ──
function ferne(g){start(b,H);var s=b.seed%997,x,y,i,h;Z=puffer(0,0,1040,120);var D=nacht?R('0b1024 111a35 1a2747 26385c 36507a'):abend?R('5a2c44 9a4148 d0643f f09a4e ffcc7c'):R('5f9ab6 7fb2c4 a3cbd0 c6dfd6 e6ecd6');
 for(y=0;y<120;y++)for(x=0;x<1040;x++){var w=rau(x/70,y/9,s);P(x,y,T(D,y/(nacht?130:62)+.04+(w>.6?.24*(w-.4):0),x,y));if(nacht&&hs(x,y,9)<.0025)P(x,y,C.weiss[5])}
 if(nacht)for(y=-11;y<12;y++)for(x=-11;x<12;x++)if(x*x+y*y<120&&hyp(x-5,y+3)>8)P(700+x,16+y,C.weiss[5]);
 for(i=0;i<3;i++){var W=[nacht?R('16203a 1c2947'):abend?R('9a5048 b0604c'):R('86a4a6 9ab3ac'),nacht?R('101930 17223c'):abend?R('6f3640 854646'):R('6f8580 859a8e'),nacht?R('0b1222 121b30'):abend?R('482430 5c3038'):R('58645e 6d7a6c')][i];for(x=-10;x<1050;x+=26+hs(x,i,s)*26){w=24+hs(x,i,s+1)*30;h=12+i*13+hs(x,i,s+2)*30;for(y=0;y<=h;y++){var q=mi(9,y),e=y<9?(9-y)*.8:0;kas(x+e,y+(i?18:6)+(50-h)*.5,w-e*2,1,W[y<9?0:1])}for(y=0;y<4;y++)if(hs(x+y,i,8)<.6)kas(x+6+y*6,(i?18:6)+(50-h)*.5+15+y%2*8,2,3,nacht&&hs(x,y,i)<.5?C.warm[2]:W[0])}for(y=50;y<120;y++)for(x=0;x<1040;x++)if(i===2)P(x,y,W[1])}
 var c=H.leinwand(1040,120);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Z.d.buffer),1040,120),0,0);g.drawImage(c,0,0,2080,240)}

// ── Kleinigkeiten ──
function zettel(x,y,w,h,k){for(var j=0;j<h;j++)for(var i=0;i<w;i++)if(!((i<3||i>w-4)&&hs(j>>1,i<3?1:2,k)<.4))Q(x-w/2+i,y+j,C.weiss,.68+(rau(i/6,j/4,k)-.5)*.2-(j>h-3?.15:0))}
function pfahl(x,y,h){brett(x,y-h,x,y+3,5,HO,{rund:1,v:.5,k:x+9})}
var K={
 // immer da
 falle:[130,64,()=>{brett(-50,-4,36,-2,22,HO,{v:.6,k:3});for(var i=0;i<14;i++)lin(-10+i*3,-14,-10+i*3,8,C.eisen[i%3?3:5]);lin(-14,-16,34,-16,C.eisen[6],3);lin(-14,10,34,10,C.eisen[4],3);lin(-14,-16,-14,10,C.eisen[5],3);muenze(-36,-6,1);muenze(-32,-9,0);muenze(-30,-4,1);pfahl(44,-4,20);bsch(66,30,[t('geld1'),t('geld2')],-.05,2,C.weiss,28,-46)},[52,8]],
 bettler:[130,60,()=>{klu(-20,-1,30,9,C.leder,{k:3,v:.5,rau:.1});klu(-24,-4,20,6,C.violett,{k:4,v:.5,rau:.2});klu(12,-4,9,6,C.ton,{rau:.03,v:.55,oben:-7});kas(4,-9,17,3,DUNKEL);muenze(10,-8,1);brett(-48,4,-6,-22,4,HO,{rund:1,v:.6});brett(-12,-26,-2,-17,4,HO,{rund:1,v:.7});zettel(30,-32,58,28,3);text(t('blind1'),30,-28,1,TINTE);text(t('blind2'),30,-15,1,FARBE)},[46,8]],
 teppich:[150,54,()=>{brett(-52,-10,46,-8,25,C.rot,{rund:1,v:.55,k:4});for(var i=0;i<9;i++)brett(-46+i*11,-20,-42+i*11,2,4,i%2?C.gold:C.blau,{v:.5});lin(-22,-22,-22,4,C.seil[4],3);lin(22,-21,22,4,C.seil[4],3);[-14,-4].forEach((y,j)=>{brett(46,y,60,y,8,C.putzB,{rund:1,v:.6});brett(60,y-7,62,y+5,5,C.leder,{rund:1,v:.6})});bsch(66,18,[t('tepp')],.04,3,C.weiss,-2,-38)},[60,8]],
 tresor:[130,60,()=>{klotz(-44,-26,48,30,C.eisen,3,.5);kas(-40,-26,40,7,DUNKEL);brett(-44,-34,2,-46,14,C.eisen,{v:.56});[-34,-8].forEach(x=>{kas(x,-26,5,30,C.eisen[2])});klu(-20,-8,5,5,C.gold,{rau:0});brett(10,2,40,-10,4,C.eisen,{rund:1,v:.6});lin(40,-10,45,-8,C.eisen[5],3);zettel(24,-38,42,16,4);text(t('schuld'),24,-34,1,TINTE)},[46,7]],
 stuhl:[120,76,()=>{brett(-28,-50,-28,2,6,HO,{v:.6});brett(-2,-50,-2,2,6,HO,{v:.5});brett(-31,-24,8,-22,8,HO,{v:.66});brett(8,-22,10,6,6,HO,{v:.6});brett(-20,-20,-20,6,6,HO,{v:.6});[-46,-36].forEach(y=>{brett(-28,y,-2,y,7,HO,{v:.6,k:-y})});for(var i=0;i<4;i++){ring(-28,-34+i*5,5,2,C.seil[4],2);lin(-32,-16+i*3,-40-i*4,4+i,C.seil[3+i%2],2)}zettel(28,-34,54,16,7);text(t('zeuge'),28,-30,1,TINTE);lin(2,-40,14,-30,C.seil[4])},[34,8]],
 gulli:[120,60,()=>{klu(-10,-1,35,14,C.quader,{rau:.04,v:.5,korn:.2});klu(-10,-1,28,10,C.nass,{rau:0,v:.02,korn:0});for(var i=-3;i<4;i++)lin(-10+i*8,-10+abs(i)*1.4,-10+i*8,8-abs(i)*1.4,C.eisen[4],3);lin(-37,-1,17,-1,C.eisen[5],3);hand(-6,-19,KN,1);muenze(-7,-33,1);pfahl(38,2,20);bsch(52,18,[t('gulli')],.05,5,HO,34,-32)},[44,9]],
 verloren:[120,74,()=>{pfahl(-30,2,52);pfahl(32,2,52);tafel(0,-60,92,46,3,.02,8);[-32,-16,24,36].forEach((x,i)=>{messer(x,-28-(i&1)*3,i)});text(t('mess1'),0,-56,1,TINTE,.02);text(t('mess2'),0,-43,1,TINTE,.02);lin(2,-20,8,-20,C.rot[2],3)},[40,6]],
 // wechselnd
 wuerfel:[90,44,()=>{brett(-34,-6,32,-4,22,C.leder,{v:.6,k:2,zack:4});[[-20,-10],[-4,-4],[12,-12]].forEach(p=>{kas(p[0],p[1],9,9,KN[5]);kas(p[0],p[1]+8,9,2,KN[2]);for(var i=0;i<6;i++)P(p[0]+2+i%2*4,p[1]+1+(i>>1)*3,UM);for(i=0;i<6;i++)P(p[0]+3+i%2*4,p[1]+1+(i>>1)*3,UM)});krug(30,2,16,3,C.leder);muenze(-26,4,1);messer(24,-12)},[36,7]],
 putz:[110,64,()=>{klu(-20,2,34,7,C.rot,{v:.24,rau:.24,korn:.1});krug(-26,0,24,3,C.eisen);brett(-6,-1,20,-48,4,HO,{rund:1,v:.6});for(var i=0;i<9;i++)lin(-6,-2,-16+i*3,6,C.weiss[i%3+1],2);bsch(66,30,[t('nass1'),t('nass2')],-.03,4,C.weiss,20,-30);pfahl(20,4,8)},[46,7]],
 dietrich:[90,50,()=>{ring(-20,-8,12,8,C.eisen[4],2);for(var i=0;i<6;i++){var a=.2+i*.5,x=-20+cos(a)*12,y=-8+sin(a)*8;lin(x,y,x+cos(a)*12,y+sin(a)*9,C.gold[2+i%3],2);kas(x+cos(a)*12,y+sin(a)*9,4,3,C.gold[3])}zettel(20,-26,46,26,5);text(t('keys1'),20,-23,1,TINTE);text(t('keys2'),20,-12,1,TINTE)},[34,6]],
 topf:[80,40,()=>{klu(0,3,24,7,C.schlamm,{v:.3,rau:.3});krug(-8,1,22,2,C.weiss);kas(-15,-20,15,3,DUNKEL);klu(14,-3,9,8,C.eisen,{v:.6,rau:.04,unten:0});kas(6,-3,18,3,C.eisen[5]);for(var i=0;i<4;i++)klu(-24+i*5,2-i%2*3,3,2,C.weiss,{rau:.4,k:i})},[24,5]],
 blume:[80,40,()=>{klu(-6,-7,14,10,C.eisen,{rau:.12,v:.55,unten:0});kas(-20,-2,28,3,C.eisen[5]);for(var i=0;i<9;i++)klu(-14+hs(i,1,2)*34,-hs(i,2,2)*16,5,4,i%3?C.ton:C.erde,{k:i,rau:.4});for(i=0;i<5;i++)lin(4+i*3,-14,0+i*5,-26-i%2*4,C.moos[4]);klu(2,-27,4,4,C.rot,{v:.8});klu(14,-29,4,4,C.rot,{v:.8});klu(20,-24,3,3,C.gold,{v:.7})},[24,5]],
 testament:[80,40,()=>{zettel(0,-22,58,28,6);text(t('will1'),0,-18,1,TINTE);text(t('will2'),0,-7,1,FARBE);brett(24,-2,38,-20,3,C.weiss,{v:.7,zack:4});klu(-32,-1,5,5,C.nass,{v:.1})},[32,5]],
 leiter:[150,50,()=>{brett(-62,-14,58,-22,5,HO,{v:.6});brett(-58,4,62,-4,5,HO,{v:.5});for(var i=0;i<8;i++)if(i!==5)brett(-52+i*15,-14-i,-49+i*15,3-i,4,HO,{v:.66,k:i})},[62,7]],
 seil:[80,40,()=>{for(var i=0;i<150;i++){var a=i/150*14,r=17-i*.04;kas(cos(a)*r-8,-4+sin(a)*r*.42-(i>>5),3,2,C.seil[(i>>1)%3+2])}lin(6,-6,26,-10,C.seil[4],2);[[36,-20],[40,-8],[30,2]].forEach(p=>{lin(26,-10,p[0],p[1],C.eisen[4],3);lin(p[0],p[1],p[0]-5,p[1]-3,C.eisen[6],2)})},[28,5]],
 fisch:[60,28,()=>{lin(-16,-4,14,-6,KN[4],2);for(var i=0;i<6;i++)lin(-12+i*4,-10+i*.4,-14+i*4,1,KN[5]);klu(18,-6,6,5,KN,{v:.7,rau:.05});P(19,-7,UM);kas(-22,-9,6,4,KN[4]);kas(-22,-3,6,4,KN[3])},[20,4]],
 krugtot:[80,40,()=>{klu(4,2,24,5,C.rot,{v:.12,rau:.25});krug(-14,0,28,4);for(var i=0;i<6;i++)klu(2+i*5,-2+i%2*4,4,3,C.ton,{k:i,rau:.5})},[24,5]],
 flaschen:[70,36,()=>{[[-18,0],[-6,3],[8,1]].forEach((p,i)=>{var r=[C.moos,C.tuerkis,C.moos][i];kas(p[0]-4,p[1]-14,9,14,r[3]);kas(p[0]-3,p[1]-13,2,11,r[5]);kas(p[0]-1,p[1]-21,4,8,r[4])});brett(16,0,32,-3,8,C.tuerkis,{rund:1,v:.6});lin(32,-3,37,-4,C.tuerkis[4],3)},[28,5]],
 ziegelhaufen:[80,44,k=>{for(var i=0;i<11;i++)brett(-28+hs(i,k,1)*46,-hs(i,k,2)*16,-14+hs(i,k,1)*46,-hs(i,k,2)*16-3+hs(i,k,3)*6,9,C.ziegel,{v:.56,k:i})},[34,6]],
 kohl:[80,40,k=>{for(var i=0;i<4;i++){var x=-22+i*14,y=-5+i%2*4;klu(x,y,9,8,C.moos,{k:i+k,v:.62,rau:.08});lin(x-5,y-3,x+3,y+4,C.moos[2]);lin(x+3,y-5,x-1,y+3,C.moos[6])}},[30,6]],
 brecher:[90,30,()=>{brett(-34,0,24,-8,5,C.eisen,{rund:1,v:.6});lin(24,-8,31,-4,C.eisen[5],4);sandale(-6,4,1,3);for(var i=0;i<5;i++)brett(-20+i*12,6-i%2*3,-12+i*12,3,4,HO,{v:.7,k:i,zack:4})},[36,5]],
 buch:[80,44,()=>{brett(-24,-8,0,-6,24,C.weiss,{v:.7});brett(1,-6,25,-8,24,C.weiss,{v:.62});lin(0,-19,0,6,C.leder[2],2);text(t('buch1'),-11,-15,1,TINTE);text(t('buch2'),13,-15,1,TINTE);[-3,1].forEach(y=>{lin(-20,y,-4,y,C.weiss[1]);lin(5,y,20,y,FARBE)})},[30,6]],
 kerzen:[60,34,()=>{klu(0,0,20,5,C.weiss,{v:.5,rau:.2});[[-9,12],[1,17],[10,9]].forEach(p=>{kas(p[0]-3,-p[1],6,p[1],C.weiss[4]);kas(p[0]-3,-p[1],2,p[1],C.weiss[6]);kas(p[0]-1,-p[1]-7,3,6,C.warm[3]);P(p[0],-p[1]-9,C.warm[2])})},[20,4]],
 grab:[100,64,()=>{klu(4,2,34,8,C.erde,{k:3,v:.6,korn:.5});for(var i=0;i<8;i++)klu(-26+i*8,4-i%2*7,6,4,C.basalt,{k:i,v:.6});zettel(0,-46,72,32,8);pfahl(0,0,16);text(t('grab1'),0,-41,1,TINTE);text(t('grab2'),0,-29,1,TINTE)},[36,7]],
 besen:[70,30,()=>{brett(-28,-6,12,0,4,HO,{rund:1,v:.6});brett(12,0,27,2,15,C.stroh,{v:.6,zack:8})},[28,4]],
 // nur am Rand
 fass1:[70,70,k=>{fass(0,2,25,54,k&1?HO:C.alt,k)},[27,7]],
 kiste1:[90,66,k=>{kiste(0,2,52,42,k);if(k&1)sack(4,-38,15,20,k)},[30,7]],
 sack1:[90,54,k=>{sack(-14,2,20,32,k);sack(16,4,17,26,k+3,k&1?C.leder:C.stroh)},[36,7]],
 kraut:[60,34,k=>{for(var i=0;i<26;i++){var x=-18+hs(i,k,1)*36,h=7+hs(i,k,2)*17;for(var j=0;j<h;j++)P(x+(x/18)*j*.4,-j,C.moos[2+mi(3,j/h*4|0)])}},[20,4]]};
var STETS=['falle','bettler','teppich','tresor','stuhl','gulli','verloren'],WECHSEL=['wuerfel','putz','dietrich','topf','blume','testament','leiter','seil','fisch','krugtot','flaschen','ziegelhaufen','kohl','brecher','buch','kerzen','grab','besen'];
function sprite(n,k){var q=n+'_'+k,e=K[n];return SP[q]||(SP[q]=bild(e[0],e[1]+14,e[0]>>1,e[1],()=>{e[2](k)},{fuss:e[3],schnee:3}))}
function kram(){var L=LA,z=H.zufall(5),A=[],W=WECHSEL.slice(),i,n;function setze(n,x,y,k,flip){A.push({n:n,x:run(x),y:run(y),male:g=>{stelle(g,sprite(n,k|0),flip)}})}
 function platz(n,k,m){for(var v=0;v<160;v++){var x=280+z()*1520,y=n==='gulli'?0:440+z()*760;if(n==='gulli')y=L.rin(x)+2;if(hyp((x-1040)/330,(y-800)/112)<1||!frei(L,x,y,n==='gulli'?130:70)||n!=='gulli'&&abs(L.rin(x)-y)<34||L.pf.some(q=>{return hyp(q[0]-x,(q[1]-y)*1.6)<q[2]+48})||L.kr.some((q,i)=>{return abs(q[0]-x)<(i===3?170:i===2?150:128)&&y>q[1]-78&&y<q[1]+(i===3?84:142)})||A.some(q=>{return hyp(q.x-x,(q.y-y)*1.4)<m}))continue;setze(n,x,y,k);return}}
 STETS.forEach(n=>{platz(n,0,124)});for(i=0;i<11&&W.length;i++){n=W.splice(flo(z()*W.length),1)[0];platz(n,flo(z()*3),98)}
 // An den Wänden entlang, nie vor einer Tür oder der Auslage
 L.forEach(o=>{var d={nagel:[-78],kneipe:[-62,62],sack:[72],wache:[-104],bogen:[86],exit:[-60]}[o.art];if(d&&!o.e)d.forEach(x=>{if(z()<.8)setze(['fass1','sack1','kiste1','kraut'][flo(z()*4)],o.x+x,o.y+12,flo(z()*4))});if(o.e&&!(o.e<0&&o.art==='seite1')&&z()<.75&&o.y<1300)setze(['fass1','kiste1','sack1'][flo(z()*3)],o.x-o.e*(74+z()*20),o.y+14,flo(z()*4))});
 for(i=0;i<90&&A.length<57;i++){var x=240+z()*1600,y=1236+z()*46;if(A.some(q=>{return abs(q.x-x)<66&&abs(q.y-y)<56}))continue;setze(['fass1','kraut','kiste1','sack1','kraut','kohl'][i%6],x,y,i%4,z()<.5)}
 return A}

// ── Wäscheleine: Form(u,v) je Stück, weht mit phase ──
var STOFF=[C.weiss,C.rot,C.blau,C.stroh,C.weiss,C.tuerkis,C.violett];
function leine(w,sag,k,ph){var x,y,i,n=flo(w/46);function hy(x){var u=x/w*2;return sag*(1-u*u)}for(x=-w/2;x<=w/2;x++)kas(x,hy(x),1,2,C.seil[3]);
 for(i=0;i<n;i++){var X=-w/2+24+i*(w-48)/(n-1||1),art=flo(hs(i,k,1)*4),r=STOFF[flo(hs(i,k,2)*7)],W=art===1?20:17,h=art===2?24:38+hs(i,k,3)*8;for(y=0;y<h;y++)for(x=-W;x<=W;x++){var u=x/W,v=y/h,weg=sin(ph+u*1.4+v*2+i)*v*5;
   if(art===0?v<.32?abs(u)>1:abs(u)>.6+v*.12:art===1?0:art===2?abs(u)<.16||abs(u)>.72:v<.3?abs(u)>.7:abs(u)>.72||abs(u)<.1)continue;if(art===0&&v<.1&&abs(u)<.25||y>h-3&&hs(x>>1,k,4)<.3)continue;
   var l=.6-u*.12+sin(u*7+ph+v*3)*.12,loch=art!==2&&i%3===k%3&&hyp(x-3,y-17)<2.6;if(loch)continue;if(art!==2&&i%3===k%3&&abs(x-3-sin(y/4))<3-(y-17)/9&&y>16){Q(X+x+weg,hy(X)+y+2,C.rot,.42);continue}Q(X+x+weg,hy(X)+y+2,r,l)}
  [-.5,.5].forEach(q=>{kas(X+q*W-1,hy(X)-2,3,6,HO[6])})}}
// Zwei Leinen vor den oberen Stockwerken, nicht vor Leiter, Notausgang oder Durchgang
function leinen(L){var q=['kneipe','wache','treppe','nagel'].map(n=>{return L.h[n]}),A=[];q.forEach(o=>{if(A.length<2&&o.x>150&&o.x<1930)A.push([o.x+(o.art==='kneipe'?-26:o.art==='treppe'?-44:0),o.y-216,o.art==='kneipe'?210:150,o.k])});return A}

// ── Vordergrund: Dächer der Häuser, über die wir schauen, mit Schornstein, Wurfanker und einem Kompliment ──
function vorn(g){var z=H.zufall(6),V=1290,x=-30,n=0,D=[],w;while(x<2100){w=run(250+z()*190);D.push([x,w,run(56+z()*34),n++]);x+=w+(z()<.4?26:-6)}var si=1+flo(z()*(D.length-2));
 D.forEach(d=>{var B=bild(d[1]+40,150,20,0,()=>{dach(0,d[1],d[2],150,[C.dachA,C.dachB,C.dachC,C.dachA][(d[3]+(b.seed&3))&3],d[3]*31+b.seed%97,10);if(d[3]!==si){if(d[3]%2)kamin(60+hs(d[3],1,3)*(d[1]-120),d[2]+18,34,d[3]);else{x=d[1]*.4;for(var i=0;i<60;i++)kas(x+sin(i/8)*2+i*.2,d[2]-2+i,3,1,C.seil[2+(i>>1)%3]);[[-12,-14],[0,-19],[12,-12]].forEach(p=>{lin(x,d[2]-3,x+p[0],d[2]+p[1],C.eisen[4],3)})}if(d[3]%3===0){krug(d[1]*.75,d[2]+3,24,2);for(i=0;i<5;i++)lin(d[1]*.75,d[2]-20,d[1]*.75-8+i*4,d[2]-34,C.moos[4],2)}}},{um:2,schnee:8});g.drawImage(B.c,run(d[0])-20,V)});
 var d=D[si],S=bild(250,110,125,96,()=>{brett(-76,-40,-74,8,9,HO,{k:4,v:.42});brett(76,-38,74,8,9,HO,{k:5,v:.42});tafel(0,-84,216,54,2,-.02,12);text(t('vorn1'),0,-78,2,TINTE,-.02);text(t('vorn2'),0,-51,2,FARBE,-.02)},{um:2});stelle(g,S,0,run(d[0]+d[1]/2),V+112)}

// ── Bewegtes: eine Wäscheleine weht, Fensterladen klappt, Laternen schaukeln, die Hand in der Mauer trommelt. Klein halten: Grenze 0,3 ms je Bild ──
function leben(){var L=LA,A=[],q=leinen(L),o,T;
 if(q[0]){o=q[0];T=o;A.push({x:run(T[0]-T[2]/2)-10,y:run(T[1])-8,b:T[2]+20,h:84,n:8,fps:6,male:(g,i)=>{g.drawImage(bild(T[2]+20,84,T[2]/2+10,8,()=>{leine(T[2],16,T[3],i/8*6.283)}).c,0,0)}})}
 o=L.h.sack;A.push({x:o.x+6,y:o.y-84,b:40,h:42,n:4,fps:7,pause:3.5,male:(g,i)=>{g.drawImage(bild(40,42,-6,84,()=>{for(var y=-84;y<-42;y++)for(var x=6;x<46;x++)P(x,y,mauer(x,y,C.ziegel,o.k,.5));kas(12,-66,24,20,DUNKEL);hand(24,-62+(i&1?-2:0),KN,1);if(i===2)kas(19,-74,3,5,KN[6])},{um:0}).c,0,0)}});
 L.filter(e=>{return e.art==='laterne'}).slice(0,2).forEach((e,j)=>{A.push({x:e.x+6,y:e.y-166,b:36,h:50,n:8,fps:5,hell:nacht||abend,male:(g,i)=>{var s=sin(i/8*6.283+j)*3;g.drawImage(bild(36,50,18,0,()=>{lin(0,2,s,14,C.eisen[4]);schein(s,28,1.25)},{um:1,ohneSchnee:1,leuchtet:nacht}).c,0,0)}})});
 return A}

// ── Licht ── Tag: nur ein Streifen Sonne. Abend: Laternen gehen an. Nacht: warme Fenster, tiefe Schatten
function licht(b){var L=lage(b,self.AT3KAMPFKARTE.rechner(b)),n=b.zeit==='nacht';if(b.zeit==='tag')return{richtung:[.4,.16],farbe:[1,.98,.95]};return{richtung:n?[.34,.16]:[.95,.22],farbe:n?b.schnee?[.4,.48,.66]:[.33,.4,.63]:[.84,.66,.68],quellen:lampen(b,L),himmel:1}}
var LA=null;
function start(b1,H1){if(LA&&b===b1)return;b=b1;H=H1;hs=H.hs;rau=H.rau;abend=b.zeit==='abend';nacht=b.zeit==='nacht';SP={};LA=lage(b,H)}
self.AT3KAMPFKARTE.melde({id:'gasse',dinge:lage,ferne:(g,b1,H1)=>{start(b1,H1);ferne(g)},boden:g=>{boden(g)},male:male,kram:()=>{var A=kram(),q=leinen(LA)[1];if(q)A.push({x:run(q[0]),y:384,male:g=>{stelle(g,bild(q[2]+20,84,q[2]/2+10,8,()=>{leine(q[2],16,q[3]+1,1)}),0,0,run(q[1])-384)}});return A},vorn:vorn,licht:licht,leben:leben});
})();
