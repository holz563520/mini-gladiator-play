'use strict';
// WAS DIE DATEI TUT: Sequenz 2 „Forty Silver“ der Vorgeschichte (INTRO_FAHRPLAN.md, VB5-2), 0:00 bis 0:32 im Lied. Eine einzige Bewegung, einmal unterbrochen für die Zähne:
//  0,0 muenze  Schwarz der Pupille; ein Rand leuchtet auf, daraus dreht sich die Münze, bis sie das ganze Bild blendet
//  8,0 fahrt   die Münze ist die Sonne: Blick senkt sich auf die Dächer, durch die Gasse unter den Tüchern hindurch bis vors Podest (VGMARKT.fahrt, auch für Sequenz 10)
// 14,2 kreis   Kreisfahrt um den Jungen in Ketten
// 16,6 zaehne  eine Hand zieht ihm die Lippe hoch, eine zweite zählt
// 18,6 handel  weiter im Kreis, hinter ihm: Hände, Zahlen, SOLD 40 · Reißschwenk zum Maultier, SOLD 65 · hinter den Käufer: Rücken, Ringe, Hand · er schnippt, die Kamera steigt mit der Münze, bis sie vor der Sonne steht
// 28,45 fall   dieselbe Münze, andere Welt: leere Arena im grauen Morgen. Sie fällt; 30,6 verstummt das Lied; 30,72 liegt sie im Sand. Ein Schatten schiebt sich darüber: hier setzt Sequenz 3 an (VGFALL).
// Sequenz 3 übernimmt das letzte Bild mit VGFALL.bild(P,t) (t in Sekunden seit 28,45; Ende 3,55).
(()=>{
const VG=window.VG,{cl,sm,mix,rampe,hsh,mk,F,bahn,TAU,B,G,rnd}=VG,M=window.MG;
let D,R,K,P,HP,KAEUFER,HAUTK,HAUTH,AERMEL,BORTE,PURPUR,IRIS='#6f8a62';
const puffer=()=>{const h=VG.hoch();P.groesse(h?180:Math.round(180*B.W/B.H),h?Math.round(180*B.H/B.W):180);};
const zeigen=()=>{VG.flach();const s=VG.RUHIG?0:B.wackel;P.fertig(G,Math.round(rnd(-1,1)*s*5),Math.round(rnd(-1,1)*s*5),B.W,B.H);};
const roll=(w,z=1)=>{VG.flach();if(VG.RUHIG||Math.abs(w)<.002){P.fertig(G,0,0,B.W,B.H);return;}const c=Math.cos(w),s=Math.sin(w),k=z*(Math.abs(c)+Math.abs(s)*Math.max(B.H/B.W,B.W/B.H));G.setTransform(c*k,s*k,-s*k,c*k,B.W/2,B.H/2);P.fertig(G,-B.W/2,-B.H/2,B.W,B.H);VG.flach();};
const pw=(v,n)=>v>0?Math.pow(v,n):0;
// ---------- 1 · Münze im Schwarz ----------
let WARM=0,HELL=1;const BLITZ=[[.2,'#fffbe8'],[.3,'#ffe9b0'],[.4,'#c89a58'],[.52,'#8a6434'],[.66,'#5a3f20'],[.82,'#332414'],[.96,'#160f08']];
function studio(a,b,c,o){const s=pw(-.58*a+.5*b+.64*c,7)*1.25+pw(.93*a+.16*b-.33*c,9)*1.1+pw(-.97*a-.1*b-.2*c,14)*.7+pw(b,5)*.18+.035,w=WARM*mix(.32,.5+.5*pw(c,2),sm((b+.25)/.4));o[0]=(s*1.0+w*1.06)*HELL;o[1]=(s*1.02+w*.86)*HELL;o[2]=(s*1.1+w*.56)*HELL;}
// Drehwinkel: 90° = nur die Kante. Zuletzt steht sie voll zum Betrachter (Vielfaches von 360°)
const DREH=bahn([[0,{w:Math.PI/2+.04}],[1.2,{w:Math.PI/2-.12}],[3.1,{w:-.42}],[5.1,{w:-3.0}],[6.5,{w:-6.6}],[7.55,{w:-TAU*2}],[8.1,{w:-TAU*2}]]),NAEHE=bahn([[0,{d:58}],[3.1,{d:47}],[5.4,{d:43}],[7.3,{d:33}],[8.1,{d:17}]]);
function muenzeBild(t){puffer();const n=NAEHE(t).d*(VG.hoch()?1:.62),w=VG.RUHIG?-.3:DREH(t).w;P.frei({x:0,y:Math.sin(t*.5)*2.5,z:n,tx:0,ty:0,tz:0,brenn:.93});P.c.fill(0xff000000);P.z.fill(1e9);WARM=sm(rampe(t,5.4,7.6))*1.1;HELL=sm(t/.12)*(1+3*sm(rampe(t,7.45,8)));const nk=Math.sin(t*.7)*.09;R.muenze(P,[0,0,0],[Math.sin(w),nk,Math.cos(w)],[nk*.6,1,-nk],10,studio);
 for(let i=0;i<46;i++){const y=((hsh(i*7)*60+t*(1+hsh(i)*2.2))%60)-30,x=(hsh(i*3)-.5)*40+Math.sin(t*.6+i)*1.6,z=(hsh(i*11)-.5)*30,s=pw(1-Math.abs(x+y*.7+6)/22,2);if(s>.05)D.punkt(P,x,y,z,.16,D.pack(230,215,180),s*.75*sm(t/2)*(1-sm(rampe(t,6.8,7.6))));}
 zeigen();
 // die Pupille zieht vorbei: ihr Rand, die Iris, gleitet aus dem Bild
 if(t<2){const k=sm(rampe(t,.05,1.9)),r=Math.min(B.W,B.H)*mix(.6,2.6,k*k),a=.5*sm(rampe(t,0,.35))*(1-sm(rampe(t,1.1,1.9)));if(a>0){const u=Math.max(2,Math.round(B.W/90));G.globalAlpha=a;for(let i=0;i<260;i++){const w=i/260*TAU,l=1.05+hsh(i*3.1)*.5;for(let j=0;j<7;j++){const q=r*mix(1.0+hsh(i)*.05,l,j/6);F(G,Math.round((B.W/2+Math.cos(w)*q)/u)*u,Math.round((B.H/2+Math.sin(w)*q)/u)*u,u*2,u*2,VG.mixHex(IRIS,'#0b0706',j<2?.75:.35+hsh(i+j*9)*.3));}}VG.flach();}}
 const bl=sm(rampe(t,7.3,7.95));if(bl>0){R.schein(P,'blitz',BLITZ,B.W/2,B.H/2,Math.max(P.w,P.h)*mix(.3,1.5,bl),bl);VG.ton2('#fff6dc',pw(bl,3));}
 VG.rand(.5,true,P.w);}

// ---------- 2 bis 5 · Markt, t = Sekunde im Lied ----------
const KR=bahn([[13.2,{w:-.3,r:142,h:40,z:45}],[14.4,{w:-.06,r:132,h:47,z:47}],[16.6,{w:.98,r:116,h:56,z:51}],[18.6,{w:2.86,r:150,h:80,z:47}],[20.3,{w:3.5,r:166,h:94,z:46}],[21.2,{w:4.4,r:150,h:62,z:48}]]);
const kreis=t=>{const k=KR(t);return {x:8+Math.sin(k.w)*k.r,y:k.h,z:2+Math.cos(k.w)*k.r,tx:8,ty:k.z,tz:2};};
// nach dem Kreis: am Podest vorbei zum Maultier, zurück hinter den Käufer, an die Hand
const HAND=[5,18.5,150],MAUL=[-108,33,80];
const WEG=bahn([[20.98,{x:-72,y:46,z:96,tx:-112,ty:33,tz:76}],[21.35,{x:-28,y:32,z:178,tx:-94,ty:14,tz:78}],[23.15,{x:-33,y:33,z:170,tx:-95,ty:16,tz:78}],[24.3,{x:18,y:58,z:262,tx:0,ty:40,tz:100}],[25.2,{x:14,y:44,z:212,tx:5,ty:30,tz:140}],[26.05,{x:9.5,y:29,z:179,tx:7.2,ty:23,tz:150}],[27.2,{x:9,y:28,z:177,tx:7,ty:23.4,tz:150}]]);
const mische=(a,b,k)=>{const o={};for(const q of ['x','y','z','tx','ty','tz'])o[q]=mix(a[q],b[q],k);return o;};
// Reißschwenk: Standort und Blickwinkel getrennt gleiten lassen, sonst springt der Blick, wenn der Zielpunkt dicht an der Kamera vorbeizieht
const winkel=c=>[Math.atan2(c.x-c.tx,c.z-c.tz),Math.atan2(c.y-c.ty,Math.hypot(c.x-c.tx,c.z-c.tz))];
function schwenk(a,b,k){const [w0,n0]=winkel(a),[w1,n1]=winkel(b),d=w1-w0,w=w0+Math.atan2(Math.sin(d),Math.cos(d))*k,n=mix(n0,n1,k),x=mix(a.x,b.x,k),y=mix(a.y,b.y,k),z=mix(a.z,b.z,k),c=Math.cos(n)*100;return {x,y,z,tx:x-Math.sin(w)*c,ty:y-Math.sin(n)*100,tz:z-Math.cos(w)*c};}
const WURF=26.98,GIPFEL=28.45;
// Münze: liegt auf dem Daumen, schnellt hoch, wird oben langsam
function muenzeOrt(t){if(t<WURF)return null;const u=t-WURF,L=GIPFEL-WURF,h=1-(1-u/L)**2;return {p:[mix(4.2,-8,h),24.2+h*330,mix(145,120,h)],w:u*15.5};}
const FLUG=bahn([[WURF,{w:.26,e:.2,d:40}],[WURF+.35,{w:.1,e:-.12,d:34}],[WURF+.9,{w:-1.05,e:-.45,d:25}],[GIPFEL-.12,{w:-2.166,e:-.835,d:19}],[GIPFEL,{w:-2.166,e:-.835,d:15}]]);
function kamera(t){if(VG.RUHIG){const q=t<8.9?1.9:t<12.4?2.9:0;if(q)return K.fahrt(q);if(t<18.6)return kreis(14.4);if(t<20.8)return kreis(19.6);if(t<23.4)return WEG(22);if(t<WURF)return WEG(26.6);return WEG(26.6);}
 if(t<14.9){const u=K.fahrt(t-8);return t<13.2?u:mische(u,kreis(t),sm(rampe(t,13.2,14.6)));}if(t<20.5)return kreis(t);if(t<21)return schwenk(kreis(t),WEG(20.98),sm(rampe(t,20.5,20.98)));if(t<WURF)return WEG(t);
 const m=muenzeOrt(t),f=FLUG(t),c=Math.cos(f.e),o={x:m.p[0]+Math.sin(f.w)*c*f.d,y:m.p[1]+Math.sin(f.e)*f.d,z:m.p[2]+Math.cos(f.w)*c*f.d,tx:m.p[0],ty:m.p[1],tz:m.p[2]};return mische(WEG(t),o,sm(rampe(t,WURF,WURF+.17)));}
const LI=()=>K.LICHT;
function draussen(a,b,c,o){const L=LI(),s=pw(a*L[0]+b*L[1]+c*L[2],40)*1.9;if(b>0){const k=Math.min(1,b*1.6);o[0]=mix(1.05,.66,k)+s;o[1]=mix(.98,.78,k)+s;o[2]=mix(.84,.84,k)+s*.9;if(b<.16)for(let i=0;i<3;i++)o[i]*=.6;}else{const k=1+b*.35;o[0]=.72*k+s;o[1]=.61*k+s;o[2]=.46*k+s;}}
// Käufer: nur Rücken, Ärmel, Ringe, Hand
const KP={x:-15,y:-36,z:170,dreh:Math.PI-.38};
function kaeuferMalen(Q,t){const V=Q.versetzt(KP);V.winkel=Q.winkel-KP.dreh;const L=LI(),c=Math.cos(KP.dreh),s=Math.sin(KP.dreh),l=[L[0]*c-L[2]*s,L[1],L[0]*s+L[2]*c],o={...K.FL,licht:l,grund:[.5,.46,.5],atem:Math.sin(t*2)};if(t<WURF+.6){KAEUFER.k.malen(V,{...o,ohne:'armL'});KAEUFER.tuch.malen(V,o);}else{KAEUFER.k.malen(V,o);KAEUFER.tuch.malen(V,o);}}
function handMalen(Q,t){const heb=sm(rampe(t,24.2,25.1)),auf=sm(rampe(t,25.25,25.5))*(1-sm(rampe(t,25.75,26.15))),d=t<WURF-.16?.0:t<WURF?-.18*sm(rampe(t,WURF-.16,WURF-.02)):mix(-.18,1,cl((t-WURF)/.055)),nach=t>WURF?sm(rampe(t,WURF,WURF+.09))*(1-sm(rampe(t,WURF+.15,WURF+.7))):0,L=LI(),y0=mix(-6,0,heb)+nach*2.2-(t<WURF?.5*sm(rampe(t,WURF-.2,WURF-.03)):0)+Math.sin(t*2.1)*.12;
 const p=[HAND[0]+mix(5,1.2,heb),HAND[1]+y0-1.8,HAND[2]+mix(8,4,heb)],vor=[.72,.12+nach*.25,-.7],hoch=[-.1+auf*.75,1,.05];
 const q=R.hand(Q,p,vor,hoch,2.9,HAUTK,L,{beuge:[1-auf*.75,1-auf*.6,1-auf*.55,1-auf*.5],daumen:d,kn:[.42,1.95,1.6],spreiz:auf,abspreiz:auf*.6,ringe:[[0,R.GOLD,R.RUBIN],[1,R.GOLD],[2,R.GOLD,R.SMAR],[3,R.GOLD]]});
 // Unterarm, Ärmel mit Goldborte, Schulter unter dem Mantel
 const e=[p[0]-1.8,p[1]-.6,p[2]+3.6],el=[p[0]-6.4,p[1]-6,p[2]+15],sc=[-7,24,171];R.glied(Q,p,e,1.5,1.8,HAUTK,L);R.glied(Q,[p[0]-1.9,p[1]-.6,p[2]+3.4],[p[0]-2.4,p[1]-.8,p[2]+4.5],2.75,2.85,BORTE,L,{ab:.01,bis:.99,glanz:1});R.glied(Q,[p[0]-2.4,p[1]-.8,p[2]+4.4],el,2.6,4.2,AERMEL,L);R.glied(Q,el,sc,4.2,4.6,AERMEL,L);
 if(t<WURF&&t>25.5){const da=q.daumen,lg=sm(rampe(t,25.62,26));/* die Münze war in der Hand, der Daumen schiebt sie hervor */R.muenze(Q,[da[0]+.1,mix(da[1]-1,da[1]+.95,lg),da[2]+.3],[.05,1,.22],[0,.2,-1],2.5,draussen);}}
// Rufe: Zahl springt an der erhobenen Hand auf und steigt
const RUFE=[[18.64,2,'12'],[18.98,3,'18'],[19.3,4,'25'],[19.62,3,'31'],[19.94,4,'38'],[20.26,5,'40']];
// Wer ruft: jedes Mal der Bieter, der gerade am besten links neben ihm im Bild steht, nie zweimal hintereinander derselbe
function bieterWaehlen(){puffer();let alt=-1;for(const r of RUFE){P.frei({brenn:.93,...kamera(r[0]+.25)});let b=-1,g=9;K.bieter.forEach((q,i)=>{const p=P.ort(q.x,64,q.z,[0,0,0]),d=p[2]>20?Math.abs(p[0]/P.w-(VG.hoch()?.2:.34)):9;if(i!==alt&&d<g){g=d;b=i;}});alt=r[1]=b;}}
function rufeMalen(t){for(const [a,i,s] of RUFE){const l=s==='40',u=t-a;if(u<0||u>(l?.95:.7))continue;const b=K.bieter[i],p=P.ort(b.x,64+u*26,b.z,[0,0,0]);if(p[2]<20)continue;const x=Math.max(B.W*.13,p[0]/P.w*B.W),y=p[1]/P.h*B.H,k=(u<.1?mix(.4,1.25,u/.1):mix(1.25,1,sm((u-.1)/.12)))*B.W/390*(VG.hoch()?1:.62);VG.flach();{const n=RUFE.find(r=>r[0]>a);G.globalAlpha=(1-sm(rampe(u,l?.6:.42,l?.95:.7)))*(n?1-sm(rampe(t,n[0]-.05,n[0]+.08)):1);}/* die nächste Zahl löscht die vorige */G.font=Math.round((l?104:68)*k)+'px "AT3 Text",monospace';G.textAlign='center';G.textBaseline='middle';const q=Math.max(2,Math.round(3*k));G.fillStyle='#1d0f0a';for(const [dx,dy] of [[-q,0],[q,0],[0,-q],[0,q],[q,q*1.6]])G.fillText(s,Math.round(x+dx),Math.round(y+dy));G.fillStyle=l?'#ffd35a':'#fff2d2';G.fillText(s,Math.round(x),Math.round(y));VG.flach();}}
function markt(t){puffer();const k=kamera(t),m=muenzeOrt(t),rk=t>20.35?Math.PI*sm(rampe(t,20.38,20.62)):0;
 K.malen(P,{brenn:.93,...k},{schildDreh:rk,schildRuck:rk>0?Math.sin(rampe(t,20.4,20.9)*Math.PI)*3:0,maul:{verkauft:t>20.5,kau:t<22.35||t>23,ohr:Math.sin(t*3)*.12+Math.sin(rampe(t,22.62,22.98)*Math.PI*2)*.7,lid:sm(rampe(t,21.6,21.66))*(1-sm(rampe(t,21.72,21.8))),zwinker:sm(rampe(t,22.62,22.7))*(1-sm(rampe(t,22.96,23.06))),nick:sm(rampe(t,22.6,22.74))*(1-sm(rampe(t,22.86,23.08)))*.5},junge:t<GIPFEL-1,
  vor:Q=>{if(m)R.muenze(Q,m.p,[Math.sin(.4)*Math.sin(m.w),Math.cos(m.w),Math.cos(.4)*Math.sin(m.w)],[1,0,.2],2.5+sm(rampe(t,WURF+.2,GIPFEL))*1.6,draussen);if(t>20.9&&t<WURF+.8){handMalen(Q,t);kaeuferMalen(Q,t);}}});
 // Staub in der Sonne
 const C=P.C;for(let i=0;i<44;i++){const w=hsh(i)*TAU+K.T*.05,r=16+hsh(i*3)*90,y=C[1]-40+((hsh(i*7)*90+K.T*(3+hsh(i*5)*5))%90);D.punkt(P,C[0]+Math.sin(w)*r,y,C[2]+Math.cos(w)*r,.42,0xffbfe6fb,.4);}
 const kipp=t<8.2||t>14?t>WURF?Math.sin(rampe(t,WURF,GIPFEL)*Math.PI)*.2:0:Math.sin(rampe(t,9.2,11.6)*Math.PI)*-.13;Math.abs(kipp)>.002?roll(kipp):zeigen();const so=K.sonne(P,t<10?1:.85);
 if(t>GIPFEL-.5&&so){/* Sonnenkranz um die Münze */const a=sm(rampe(t,GIPFEL-.5,GIPFEL-.05));R.schein(P,'blitz',BLITZ,B.W/2,B.H/2,Math.max(P.w,P.h)*mix(.35,.8,a),a*.8);VG.ton2('#fff6dc',pw(rampe(t,GIPFEL-.1,GIPFEL),2));}
 if(t<21)rufeMalen(t);if(t<9.2)VG.ton2('#fff6dc',1-sm(rampe(t,8,8.75)));VG.rand(.42,true,P.w);}
function marktUhr(t,dt){K.schritt(dt);for(const [a,i] of RUFE)K.bieter[i].soll=t>a-.24&&t<a+.62?1:K.bieter[i].soll&&t<a+.62?1:0;K.bieter.forEach((b,i)=>{b.soll=RUFE.some(([a,j])=>j===i&&t>a-.24&&t<a+.62)?1:0;});for(const l of K.leute)l.huepf=t>20.4&&t<23?sm(rampe(t,20.4,20.6))*(1-sm(rampe(t,22.2,23)))*(l.ph%3<1.4?1:0):0;K.haendler.pose=t>18.6&&t<20.3?'ruf':t>20.3&&t<21.5?'zeig':'ruhe';
 if(t>20&&t<GIPFEL)KAEUFER.tuch.schritt(dt,[20+30*Math.sin(t*1.3),0,-60+40*Math.sin(t*.9)]);}
const mal=(k,t,ab,f)=>VG.einmal(k,t,ab,f);
// ---------- 4 · Zähne ----------
let GES=null,HINTER=null,GF=null;const ZT=[.74,.98,1.24,1.46,1.7],ZX=[73.5,77,80.5,84,87.5];
function zaehneBild(t){const h=VG.hoch(),zug=mix(1.02,1.13,sm(t/2)),s=(h?Math.min(B.W/84,B.H*.5/92):Math.min(B.H/98,B.W*.5/92)*1.12)*zug,wk=VG.RUHIG?0:1,wx=Math.sin(t*5.1)*.35*wk,wy=Math.sin(t*4.3+1)*.35*wk,X0=B.W*.5-(80+wx)*s,Y0=B.H*(h?.45:.5)-(54+wy)*s;
 VG.flach();G.drawImage(HINTER,-B.W*.35,-B.H*.3,B.W*1.7,B.H*1.7);VG.flach();VG.ton2('#e8c48a',.22);VG.ton2('#3a2016',.25);
 const lip=sm(rampe(t,.3,.52))*(1-.12*Math.sin(t*9)*sm(rampe(t,.6,.7))),tick=ZT.filter(z=>t>=z).length-1,ru=tick>=0?Math.max(0,1-(t-ZT[tick])/.12):0,g=GF.getContext('2d');VG.wahl.gesicht(GES,VG.held.jung,{yaw:0,blick:[t>.5?.5+Math.sin(t*3)*.15:0,t<.4?-.3:-.15],mood:t<.34?'nervous':'determined'},6);g.clearRect(0,0,160,104);g.drawImage(GES,0,0);
 if(lip>.05){// hochgezogene Lippe: Mund, Zahnfleisch, Zähne in den Punkten des Gesichts
  const o=Math.round(57-5*lip),sk=VG.held.jung.appearance.skin,sd=VG.held.jung.appearance.shade;for(let y=o-3;y<65;y++){const v=(y-60)/(60-o+2),b=y<60?Math.round(12.5*Math.sqrt(Math.max(0,1-v*v*.75))):Math.round(12.5-(y-60)*1.6);if(y<o){F(g,80-b,y,b*2,1,y===o-1?'#8a4f40':y===o-2?VG.mixHex(sd,'#a86a58',.6):VG.mixHex(sk,sd,.35));continue;}F(g,80-b-1,y,b*2+2,1,'#2e1a1c');}
  F(g,70,o+1,20,2,'#a35850');F(g,71,o+1,18,1,'#b86c62');for(let i=0;i<6;i++){const x=70+i*3.4,zh=Math.round(3+3*lip),an=i===tick?ru:0;F(g,Math.round(x),o+2,3,zh+(i%5?0:-1),an>.3?'#fffbe6':'#e4d8b4');F(g,Math.round(x)+2,o+3,1,zh-1,'#a89a78');F(g,Math.round(x),o+2,3,1,'#c98a78');}
  F(g,73,61,14,2,'#cbbd98');for(let i=0;i<5;i++)F(g,75+i*3,61,1,2,'#7a6c54');F(g,71,63,18,1,'#7a3a36');F(g,73,64,14,1,'#b87060');}
 /* Halseisen wie auf dem Podest */F(g,62,76,34,6,'#42484a');F(g,62,76,34,1,'#80898e');F(g,63,78,20,1,'#5c6468');F(g,62,82,34,1,'#5a3a28');F(g,77,79,4,5,'#282a2c');F(g,78,80,2,3,'#80898e');
 if(t>.45){const u=rampe(t,.45,1.9);F(g,104,Math.round(44+u*10),1,2,'#dff0f0');}// Schweiß
 G.drawImage(GF,Math.round(X0),Math.round(Y0),Math.round(160*s),Math.round(104*s));G.drawImage(GF,0,103,160,1,Math.round(X0),Math.round(Y0)+Math.round(104*s)-1,Math.round(160*s),B.H);
 // Hände: eigenes kleines Bild im selben Punktmaß
 const bw=Math.ceil(B.W/s),bh=Math.ceil(B.H/s);HP.groesse(bw,bh);HP.frei({x:0,y:0,z:300,tx:0,ty:0,tz:0,brenn:300/(bh>bw?bh:bh*1.22)});HP.c.fill(0);HP.z.fill(1e9);const A=(x,y,z=0)=>[x+X0/s-bw/2,bh/2-(y+Y0/s),z],L=[-.35,.72,.6],ein=sm(rampe(t,0,.26)),pz=Math.sin(t*9)*.25;
 {const zi=[82,mix(60,54-3.6*lip,sm(rampe(t,.26,.5)))+pz],r=12.5,p=A(zi[0]+1.5*r+(1-ein)*46,zi[1]+2.12*r+(1-ein)*24,16),q=R.hand(HP,p,[-1,.06,-.12],[.06,1,.1],r,HAUTH,L,{links:1,daumen:.82,beuge:[.62,.68,.74,.8],spreiz:.4});arm(p,[.62,-.78,.2],r,L);void q;}
 {const i=Math.max(0,tick),nx=tick<0?ZX[0]:mix(tick?ZX[tick-1]:ZX[0],ZX[i],sm((t-ZT[i]+.09)/.09)),vo=tick<4&&t>ZT[tick+1]-.09?sm((t-ZT[tick+1]+.09)/.09):0,x=mix(nx,ZX[Math.min(4,tick+1)],vo),rein=sm(rampe(t,.36,.68)),heb=Math.sin(vo*Math.PI)*2.4-ru*.6,r=11,f=[.8,.6,-.1],n=Math.hypot(...f),fv=f.map(v=>v/n),u=[-.6,.8,.1],tip=A(x-.5,62.2+heb,26),W=3.44*r,p=tip.map((v,j)=>v-fv[j]*W-u[j]*.62*r-(1-rein)*[62,54,0][j]);R.hand(HP,p,f,u,r,HAUTH,L,{beuge:[.04,1,1,1],daumen:.1,ringe:[]});arm(p,[-.8,-.6,.1],r,L);}
 VG.flach();HP.fertig(G,0,0,Math.round(bw*s),Math.round(bh*s));VG.licht({mal:'#fff0d2',rand:0});VG.rand(.5,true,180);}
function arm(p,d,r,L){const q=k=>p.map((v,i)=>v+d[i]*r*k);R.glied(HP,p,q(1.6),r*.5,r*.6,HAUTH,L);R.glied(HP,q(1.35),q(1.75),r*.86,r*.88,BORTE,L,{ab:.01,bis:.99,glanz:1});R.glied(HP,q(1.7),q(7),r*.84,r*1.5,PURPUR,L);}
// ---------- 6 · Der Fall ----------
const AUF=30.72-GIPFEL,FALL_LANG=3.55,KORN=[];let AR=null;
function grau(a,b,c,o){const s=pw(-.4*a+.8*b+.44*c,9)*1.0,k=b>0?mix(.42,.8,b):.3+b*.1;o[0]=k*.98+s;o[1]=k*1.0+s;o[2]=k*1.06+s;}
// Sand von nahem, gemalt wie der übrige Boden: eine Grundfarbe, darauf wenige klare Flecken, kurze Riffel und Kiesel. Kein Korn für Korn, sonst sieht er nach Foto aus
function sandFein(){const d=(saat,k)=>{const c=mk(256,256,{willReadFrequently:true}),g=c.getContext('2d',{willReadFrequently:true}),W=(x,y,w,h,f)=>{for(const a of [0,-256])for(const b of [0,-256])F(g,(x&255)+a,(y&255)+b,w,h,f);};F(g,0,0,256,256,'#bc9468');
  for(let i=0;i<70*k;i++){const x=hsh(i*3.1+saat)*256|0,y=hsh(i*5.7+saat)*256|0,n=6+(hsh(i+saat)*12|0),f=i&1?'#b28a60':'#c49c70';W(x,y,n,3,f);W(x+2,y-2,n-5,2,f);W(x+3,y+3,n-7,2,f);}
  for(let i=0;i<46*k;i++){const x=hsh(i*7.1+saat)*256|0,y=hsh(i*2.7+saat)*256|0,n=5+(hsh(i*3+saat)*8|0);W(x,y,n,1,'#a67e54');W(x+n,y+1,4,1,'#a67e54');W(x,y-1,n,1,'#d0aa7c');}
  for(let i=0;i<60*k;i++)W(hsh(i*4.3+saat)*256|0,hsh(i*9.1+saat)*256|0,2,1,i%3?'#d0aa7c':'#94704a');
  for(let i=0;i<9*k;i++){const x=hsh(i*9+saat)*256|0,y=hsh(i*4+saat)*256|0,r=3+(hsh(i*5)*3|0);W(x+1,y,r-1,1,'#a08a6c');W(x,y+1,r+1,r-2,'#8a7258');W(x+1,y+1,1,1,'#d8c09a');W(x+1,y+r-1,r,1,'#6e5438');}
  return new Uint32Array(g.getImageData(0,0,256,256).data.buffer.slice(0));};return {ab:.62,m:.42,n:.17,d1:d(3,1.5),d2:d(11,1)};}
const hoeheM=t=>t<AUF?1.1+330*(1-Math.pow(t/AUF,1.75)):1.1;
const FK=bahn([[0,{a:9,h:14,w:.95}],[.5,{a:30,h:33,w:1.2}],[1.5,{a:25,h:39,w:2.0}],[AUF,{a:20,h:36,w:2.75}],[AUF+.28,{a:15,h:19,w:2.86}],[AUF+.7,{a:14,h:17.5,w:2.9}],[FALL_LANG,{a:13,h:16,w:2.94}]]);
const LIEGT={n:[-.16,.95,-.3],o:[.25,.3,.92]};
function fallBild(Q,t,o={}){const k=FK(VG.RUHIG?AUF+.7:t),y=hoeheM(t),u=t-AUF,m=[0,y,0],sch=o.schatten??sm(rampe(t,FALL_LANG-.62,FALL_LANG));Q.kamera({winkel:k.w,hoehe:y+k.h,abstand:k.a,ziel:y-(u>0?.4:0),brenn:.93,mitte:.5});
 const sr=2.7*(1+Math.min(60,y)/34),sa=.62/(1+y/26),sx=y*.12,kr=cl(u/.07);AR.nah=(X,Z,k2)=>{const dx=X-sx-.5,dz=Z-.4,d=dx*dx+dz*dz;if(d<sr*sr)k2=k2*(1-sa*(d>sr*sr*.6?.55:1))|0;if(kr>0){const e=X*X+Z*Z;if(e<56){const q=Math.sqrt(e),w=q+Math.sin(Math.atan2(Z,X)*7)*.35;k2=k2*(w<3.4?1-.24*kr:w<4.6?(X*.8+Z*.6<0?1+.13*kr:1-.1*kr):1)|0;if(k2>256)k2=256;}}
  if(sch>0){const e=X*.55+Z*.83-mix(13,-9,sch);if(e>0)k2=k2*(e>2.2?.42:.66)|0;}return k2;};
 D.arenaMalen(Q,AR,{licht:[-.4,.8,.44],t:0,jubel:0,sicht:.86});
 // Drehung: taumelt im Fall, legt sich im Sand
 const w=t*17+.6,ks=Math.cos(w),sn=Math.sin(w),vis=u<0?0:sm(u/.09),n=[mix(.35*sn,LIEGT.n[0],vis),mix(ks,LIEGT.n[1],vis),mix(.93*sn,LIEGT.n[2],vis)],ob=[mix(1,LIEGT.o[0],vis),mix(.1,LIEGT.o[1],vis),mix(-.35,LIEGT.o[2],vis)];
 // am Boden steckt ein Rand im Sand: der Boden liegt davor (Tiefenspeicher)
 R.muenze(Q,[0,u<0?y:mix(1.1,.5,vis)+Math.sin(cl(u/.22)*Math.PI)*.5*(1-vis*.6),0],n,ob,2.6,grau,{hell:(o.hell??1)*(1-.45*sm(rampe(sch,.55,.95)))});
 if(u<0)for(let i=0;i<26;i++){/* Luftzug */const q=hsh(i*3.3)*TAU,r=8+hsh(i*7)*24,yy=y-60+((hsh(i)*120+t*230)%120);for(let j=0;j<6;j++)D.punkt(Q,Math.cos(q)*r,yy+j*1.6,Math.sin(q)*r,.16,0xffd8d4cc,.3*rampe(t,.15,.5));}
 else for(const p of KORN){const f=u/p.l;if(f>1)continue;const yy=p.v*u-46*u*u;if(yy<0)continue;D.punkt(Q,Math.cos(p.w)*(1.8+p.r*u),yy+.1,Math.sin(p.w)*(1.8+p.r*u),p.g,p.c);}
 if(u>0)for(let i=0;i<300;i++){/* Sand, der auf den Rand gerieselt ist */const q=2.3+hsh(i*3.1)*1.9,r=2.62-Math.pow(hsh(i*7.7),2)*.8*(1-Math.abs(q-3.25)/1.1);if(u<.1+hsh(i)*.35)continue;D.punkt(Q,Math.cos(q)*r,.95+hsh(i*5)*.35,Math.sin(q)*r,.08+hsh(i*2)*.09,[0xff64788a,0xff788ea2,0xff4c5e70,0xff8ea2b4][i%4]);}
 if(u>0&&u<1.3)for(let i=0;i<16;i++){const q=hsh(i*5)*TAU,r=2.4+sm(u/.9)*(4+hsh(i)*5);D.punkt(Q,Math.cos(q)*r,.6+u*2.2*hsh(i*3),Math.sin(q)*r,1.2+u*1.6,0xff7890a4,.25*(1-u/1.3));}}
VG.seq02={kamera,RUFE};window.VGFALL={ENDE:FALL_LANG,LAGE:LIEGT,AUF,kamera:t=>FK(t),arena:()=>AR,bild(Q,t,o){fallBild(Q,t,o);}};

VG.sequenz({id:'02',lied:0,laden:['../sturz-fx.js','../gangarten.js','../koennen-stufen.js','vorgeschichte-dreh.js','vorgeschichte-bewegung.js','vorgeschichte-raum.js','vorgeschichte-markt.js'],klang:['crowd','cheer1','ooh2','laugh2','step','hitBlunt','cheer3'],
 saetze:['Long before you owned a ludus, the arena owned you.','You were eighteen. They sold you for forty silver. The mule cost more.'],
 vorab:()=>window.VGMARKT.bauen(),
 async bauen(){D=window.VGDREH;R=window.VGRAUM;K=window.VGMARKT;P=D.Puffer();HP=D.Puffer();try{IRIS=M.faceTraits(VG.held.jung).iris||IRIS;}catch(e){}R.praegung();await VG.luft();await K.bauen();K.aufs(VG.held.jung);bieterWaehlen();await VG.luft();
  HAUTK=R.toene('#c8966c',9,.2);HAUTH=R.toene(K.haendler.haut||'#b98660',9,.25);AERMEL=R.toene('#6e2028',9);BORTE=R.toene('#d8a838');PURPUR=R.toene('#6d3f86');GES=mk(160,104);GF=mk(160,104);
  {const f=K.kerl({look:{skin:'#d2a27a',shade:'#9a6c4c',hair:'#8d8a86',style:1,beard:0}},{saat:21}),k=D.koerper(f.a.g,f.a,{nackt:true});k.fassen();const tuch=D.mantel(33);for(let i=0;i<140;i++)tuch.schritt(1/60,[10,0,-60]);KAEUFER={k,tuch,f};}await VG.luft();
  for(let i=0;i<130;i++)KORN.push({w:hsh(i*3.7)*TAU,r:3+hsh(i*5)*15,v:7+hsh(i*9)*17,l:.4+hsh(i)*.55,g:.16+hsh(i*2)*.3,c:[0xff6e889e,0xff8ca8c0,0xff4e6276][i%3]});
  AR=D.arena({sonne:2.4,himmel:['#77828f','#a3abb2','#c9cdca'],voll:0,saat:5});await VG.luft();for(const a of [AR.px,AR.bo])for(let i=0;i<a.length;i++){const c=a[i];if(!(c>>>24))continue;const r=c&255,g=c>>8&255,b=c>>16&255,l=(r*.35+g*.5+b*.15);a[i]=D.pack(mix(r,l,.42)*.94|0,mix(g,l,.42)*.97|0,Math.min(255,mix(b,l,.42)*1.08)|0);}
  AR.fein=sandFein();for(const a of [AR.fein.d1,AR.fein.d2])for(let i=0;i<a.length;i++){const c=a[i],r=c&255,g=c>>8&255,b=c>>16&255,l=(r*.35+g*.5+b*.15);a[i]=D.pack(mix(r,l,.42)*.93|0,mix(g,l,.42)*.96|0,Math.min(255,mix(b,l,.42)*1.04)|0);}
  // Hintergrund der Zähne: der Markt ohne ihn, einmal gemalt, unscharf vergrößert
  const q=D.Puffer();q.groesse(120,260);K.schritt(1/60);K.malen(q,{...kreis(16.6),brenn:1.1},{junge:false});HINTER=mk(60,130);/* grobe Pixel statt Unschärfe */const g=HINTER.getContext('2d');g.imageSmoothingEnabled=true;q.g.putImageData(q.im,0,0);g.drawImage(q.cv,0,0,60,130);},
 szenen:[
 {id:'muenze',len:8,an(){VG.raumLaut('menge',0,.1);VG.eigen('muenze',.55,.02);},schritt(t){mal('s1',t,.5,()=>VG.eigen('surren',.9));mal('s2',t,2.9,()=>VG.eigen('surren',1));mal('s3',t,5.2,()=>VG.eigen('surren',1.3));mal('satz',t,2.3,()=>VG.sag('Long before you owned a ludus, the arena owned you.',4.5));mal('blitz',t,7.5,()=>{VG.eigen('rueck',.3);VG.eigen('muenze',.4,.35);});mal('menge',t,7.4,()=>VG.raumLaut('menge',.75,.5));},malen:muenzeBild},
 {id:'fahrt',len:6.2,an(){VG.raumLaut('menge',.8,.4);VG.raumLaut('wind',.35,.3);VG.spiel('crowd',.5,.8);},schritt(t,dt){marktUhr(t+8,dt);for(const [i,a] of [3.2,3.72,4.16,4.62,5.0].entries())mal('t'+i,t,a-.1,()=>VG.eigen('tuch',.5));mal('w',t,4.6,()=>{VG.raumLaut('wind',.05,.5);VG.raumLaut('menge',1.05,.5);});},malen:t=>markt(t+8)},
 {id:'kreis',len:2.4,schritt(t,dt){marktUhr(t+14.2,dt);mal('lach',t,.9,()=>VG.spiel('laugh2',.4));},malen:t=>markt(t+14.2)},
 {id:'zaehne',len:2,an(){VG.raumLaut('menge',.55,.1);},schritt(t,dt){marktUhr(t+16.6,dt);mal('satz',t,.32,()=>VG.sag('You were eighteen. They sold you for forty silver. The mule cost more.',5.6));ZT.forEach((z,i)=>mal('z'+i,t,z,()=>VG.eigen('tick',.55)));},malen:zaehneBild},
 {id:'handel',len:9.85,an(){VG.raumLaut('menge',1.1,.1);},schritt(t0,dt){const t=t0+18.6;marktUhr(t,dt);RUFE.forEach(([a],i)=>mal('r'+i,t,a,()=>VG.eigen('tick',.3)));mal('sold',t,20.38,()=>{VG.spiel('hitBlunt',.9);VG.spiel('cheer1',.6,.1);B.wackel=.5;K.junge.f.haltung({m:{x:10,y:-29},o:{x:4,y:-28}});});mal('mc',t,20.95,()=>VG.spiel('cheer3',.8));
   mal('still',t,22.3,()=>VG.raumLaut('menge',.3,.12));mal('sch',t,22.3,()=>VG.eigen('schnauben',.6));mal('zwi',t,22.68,()=>VG.eigen('tick',.5));mal('laut',t,23.15,()=>VG.raumLaut('menge',.8,.2));mal('klimp',t,25.68,()=>VG.eigen('muenze',.16));mal('weg',t,WURF-.01,()=>{VG.eigen('muenze',.75);VG.eigen('wirbel',1,.05);VG.raumLaut('menge',.12,.35);VG.raumLaut('wind',.7,.35);});},malen:t=>markt(t+18.6)},
 {id:'fall',len:FALL_LANG,an(){VG.raumLaut('menge',0,.12);VG.raumLaut('wind',1,.15);VG.eigen('wirbel',.7);},schritt(t){mal('w2',t,1.0,()=>VG.eigen('wirbel',.6));mal('ruhe',t,30.5-GIPFEL,()=>VG.raumLaut('wind',0,.05));mal('auf',t,AUF,()=>{VG.eigen('sand',.8);B.wackel=.35;});},malen(t){puffer();fallBild(P,t);t<AUF?roll(Math.sin(t*1.7)*.16):zeigen();VG.rand(.62,true,P.w);VG.ton2('#fff6dc',1-sm(rampe(t,0,.3)));}}]});
})();
