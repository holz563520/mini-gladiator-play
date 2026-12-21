'use strict';
// WAS DIE DATEI TUT: Sequenz 3 „Nine Seconds“ der Vorgeschichte (INTRO_FAHRPLAN.md, VB5-3), 0:32 bis 0:52 im Lied. Zwei Fahrten, dazwischen fallen ihm die Augen zu.
//  0,00 stiefel  dieselbe Münze, derselbe Schatten wie am Ende von Sequenz 2: der Stiefel fällt schon, beim ersten Schlag (0,11) tritt er sie in den Sand
//  0,55 riese    die Kamera flieht rückwärts über den Sand; über ihr wächst ein Riese hoch, an ihr vorbei zieht ein Junge in Lumpen mit einem viel zu großen Helm. Dann stürzt sie von hinten in diesen Helm hinein
//  2,85 helm     durch den Schlitz: Atem, jeder Schritt des Riesen auf dem Schlag. Der Helm rutscht, er schiebt ihn hoch, da ist der Riese da. Er sticht zu: tink. Der Schildrand kommt genau in die Kamera
//  6,51 kippt    die Welt kippt mit ihm um, alles doppelt (Gehirnerschütterung). Im Sand rollt sein Helm davon, der Riese tritt
//  8,38 rippen   durch die Haut gesehen: der Tritt, die Rippe bricht. 9,07 schwarz: genau neun Sekunden nach dem ersten Schlag
//  9,07 geschleift  Augen halb auf: an den Armen hinausgezogen, die Füße furchen den Sand; der Besitzer (nur Rücken) hat die Münze aufgehoben und wirft sie hoch. Das Gitter fällt
// 10,99 hof      eine einzige Fahrt durch den Ludus: geworfen (Rücken, Kopf zur Kamera), Bein weggeschlagen (Gesicht in den Dreck, von der anderen Seite), vom Übungsholz erschlagen (Kreisel, auf die Seite, zur Kamera).
//               Jedes Mal steht er schneller auf. Beim vierten Mal duckt er sich. Die Kamera fährt in seinen Rücken: hier setzt Sequenz 4 an.
// Alle Figuren sind Gliederpuppen (vorgeschichte-puppe.js) aus den Originalfiguren von 1.0. Licht: grauer Morgen, feste Stufen, Dunst in Stufen.
(()=>{
const VG=window.VG,{cl,sm,mix,rampe,hsh,mk,F,bahn,TAU,B,G}=VG,M=window.MG,PI=Math.PI;
let D,R,U,BI,MU=null,FI={},SF,AR,HOF;
const LI=[-.42,.78,.46],HOFAB=10.99,AUS=9.07,GR=1.55,pack=(r,g,b)=>(255<<24|b<<16|g<<8|r)>>>0,X=c=>c.getContext('2d',{willReadFrequently:true});
const NEBEL={farbe:[150,157,166],ab:170,bis:640,stark:.62},NEBELHOF={farbe:[158,162,166],ab:190,bis:620,stark:.5};
// ---------- Bilder ----------
function himmelBild(){const c=mk(256,256,{willReadFrequently:true}),g=X(c),FA=['#5f6a78','#697481','#76808b','#858d96','#959ba1','#a6aaad','#b6b8b7'],GZ=[60,100,134,164,190,210,256];for(let k=0,o=0;k<FA.length;o=GZ[k++]){F(g,0,o,256,GZ[k]-o,FA[k]);if(k)for(let x=0;x<256;x+=4){F(g,x,o-2,2,2,FA[k]);F(g,x+2,o-5,2,2,FA[k]);}}
 for(let i=0;i<26;i++){const x=hsh(i*3.7)*256|0,y=70+(hsh(i*5.1)*120|0),w=24+(hsh(i*7)*60|0),h=2+(hsh(i)*3|0),f=i%3?'#6d7783':'#b9bcbb';for(const a of [0,-256]){F(g,x+a,y,w,h,f);F(g,x+a+6,y-2,w-18,2,f);F(g,x+a+10,y+h,w-26,1,f);}}
 /* blasse Sonne hinter Wolken */for(let y=-9;y<=9;y++){const b=Math.sqrt(81-y*y)|0;F(g,60-b,184+y,b*2,1,Math.abs(y)<6?'#e2e0d4':'#cbcbc4');}F(g,44,186,30,2,'#a6aaad');F(g,50,180,24,1,'#a6aaad');
 /* Krähen */for(const [x,y] of [[120,150],[129,146],[137,153],[200,160],[30,140]]){F(g,x,y,2,1,'#2b2f36');F(g,x+2,y+1,1,1,'#2b2f36');F(g,x+3,y,2,1,'#2b2f36');}return R.bild(c);}
// Mauer rings um den Hof: Bogengang, Ziegeldach mit ungleichem Rand, vergitterte Kammern; 1 Punkt je Einheit
function hofWand(){const c=mk(2048,256,{willReadFrequently:true}),g=X(c),B0=256,put=['#8d8474','#968c7b','#847b6c'];
 F(g,0,70,2048,186,put[0]);for(let i=0;i<2400;i++){const n=hsh(i*1.7);F(g,hsh(i*3.1)*2048|0,74+hsh(i*5.3)*180|0,3+n*12|0,1+(n*2|0),n<.5?put[1]:put[2]);}
 /* roter Sockel, abgeblättert */F(g,0,B0-44,2048,44,'#6e4238');F(g,0,B0-46,2048,2,'#4f342c');for(let i=0;i<500;i++){const n=hsh(i*2.3+4);F(g,hsh(i*4.1)*2048|0,B0-44+hsh(i*6.1)*42|0,2+n*10|0,1+n*3|0,n<.4?'#7c4c40':n<.7?'#5f382f':'#8d8474');}
 for(let x=0;x<2048;x+=128){/* Bogen */const m=x+64;for(let y=0;y<112;y++){const b=y<26?Math.sqrt(1-((26-y)/26)**2)*36|0:36;F(g,m-b-5,B0-118+y,b*2+10,1,y%14<1?'#6f675a':'#a59b88');}for(let y=0;y<107;y++){const b=y<26?Math.sqrt(1-((26-y)/26)**2)*34|0:34;F(g,m-b,B0-112+y,b*2,112-y>5?1:1,'#23242a');}F(g,m-34,B0-60,68,60,'#1b1c21');F(g,m-34,B0-8,68,8,'#4a463f');
  if(x/128%3===1){/* Gitter */for(let i=-30;i<34;i+=9)F(g,m+i,B0-104,3,100,'#4d5157');for(let y=30;y<108;y+=22)F(g,m-34,B0-112+y,68,3,'#4d5157');for(const [a,b] of [[-14,58],[10,66]]){F(g,m+a,B0-b,3,2,'#d8dcd8');F(g,m+a+6,B0-b,3,2,'#d8dcd8');}}else if(x/128%3===2){/* Fässer, Ständer im Gang */F(g,m-22,B0-34,20,32,'#5a4632');F(g,m-22,B0-26,20,2,'#33291f');F(g,m-22,B0-12,20,2,'#33291f');F(g,m+6,B0-70,3,66,'#5a4632');F(g,m+14,B0-74,3,70,'#66503a');}
  /* Säule davor */F(g,x-9,B0-122,18,122,'#a9a08e');F(g,x-9,B0-122,4,122,'#bdb4a2');F(g,x+5,B0-122,4,122,'#7f7767');F(g,x-13,B0-128,26,8,'#b8ae9b');F(g,x-12,B0-6,24,6,'#8f8675');if(!x){F(g,2039,B0-122,9,122,'#a9a08e');F(g,2039,B0-122,4,122,'#bdb4a2');F(g,2035,B0-128,13,8,'#b8ae9b');}
  /* Fenster oben */if(x/128%2){F(g,m-9,88,18,24,'#a59b88');F(g,m-7,90,14,20,'#23242a');F(g,m-3,90,2,20,'#4d5157');F(g,m+2,90,2,20,'#4d5157');}}
 g.clearRect(0,0,2048,62);for(let x=0;x<2048;x+=8){const n=hsh(x*1.9),u=62+(n*7|0)-(hsh(x*.7)>.93?5:0);g.clearRect(x,40,8,40);for(let y=36+(hsh(x*3.3)*3|0);y<u+8;y+=8){const q=hsh(x+y*31);F(g,x,y,8,Math.min(8,u+8-y),q<.35?'#7a4b3c':q<.7?'#875443':'#6a4136');F(g,x,y,1,8,'#4f3029');F(g,x+3,y,2,Math.min(6,u+8-y),q<.7?'#97604d':'#7a4b3c');}F(g,x,u+8,8,4,'#5b5448');}
 const schrift=(s,x,y,f)=>{g.font='34px "AT3 Text",monospace';g.textAlign='center';g.fillStyle='#d8cfbc';g.fillRect(x-g.measureText(s).width/2-10|0,y-27,g.measureText(s).width+20|0,36);g.fillStyle=f;g.fillText(s,x,y);};
 schrift('FALL QUIETLY',1536+64+64,B0-150,'#7a2018');schrift('NO BLEEDING ON THE GRASS',512+128,B0-150,'#7a2018');schrift('DAY 1 IS THE EASY ONE',1088,B0-150,'#7a2018');schrift('FALL QUIETLY',128,B0-150,'#7a2018');
 const im=g.getImageData(0,0,2048,256),d=im.data;for(let i=3;i<d.length;i+=4)d[i]=d[i]>127?255:0;g.putImageData(im,0,0);return R.bild(c);}
function hofBoden(base){const N=896,c=mk(N,N,{willReadFrequently:true}),g=X(c),h=f=>VG.mixHex(base,f,.5);F(g,0,0,N,N,base);const D1=VG.mixHex(base,'#4a4038',.3),D2=VG.mixHex(base,'#4a4038',.5),H1=VG.mixHex(base,'#d8d0c0',.25);
 for(let i=0;i<5200;i++){const n=hsh(i*1.3);F(g,hsh(i*2.1)*N|0,hsh(i*3.7)*N|0,2+n*7|0,1+(i%4===0),i%3===0?H1:i%3===1?D1:D2);}for(let i=0;i<60;i++){const x=hsh(i*5)*N,y=hsh(i*7)*N,r=6+hsh(i)*14;for(let j=0;j<r*3;j++){const a=hsh(j*3+i)*TAU,q=r*Math.sqrt(hsh(j*7+i));F(g,x+Math.cos(a)*q|0,y+Math.sin(a)*q*.6|0,5,2,D1);}}
 /* festgetretener Kreis, Furchen */g.translate(N/2,N/2);for(let i=0;i<260;i++){const a=hsh(i*3.7)*TAU,r=150+Math.sin(i)*12+hsh(i)*10;F(g,Math.cos(a)*r|0,Math.sin(a)*r|0,7,2,D2);}for(let i=0;i<60;i++){const a=hsh(i*3.1)*TAU,r=hsh(i*5.3)*190,w=hsh(i)*PI;for(let j=0;j<9;j++)F(g,Math.cos(a)*r+Math.cos(w)*j*4|0,Math.sin(a)*r+Math.sin(w)*j*4|0,4,2,D1);}
 for(let i=0;i<150;i++){const a=hsh(i*2.7)*TAU,r=40+hsh(i*6.3)*300,w=hsh(i*9)*PI;for(let j=0;j<5;j++)F(g,Math.cos(a)*r+Math.cos(w)*j*2|0,Math.sin(a)*r+Math.sin(w)*j*2|0,2,1,'#b8a468');}
 for(const [x,y,r] of [[96,54,26],[-150,90,34],[60,-120,30]])for(let v=-r;v<=r;v+=2){const b=Math.sqrt(r*r-v*v)*(1.3+.2*Math.sin(v*.6));F(g,x-b|0,y+v*.6|0,b*2|0,2,v<-r*.5?D2:v<r*.2?'#7f8c98':'#95a1aa');}void h;
 return new Uint32Array(g.getImageData(0,0,N,N).data.buffer.slice(0));}
// Helm von innen: zwei Augen, Nasensteg, Schlitz bis zum Kinn; an den Rändern Metall, sonst altes Leder. Oben ein Loch: so ist der vorige Besitzer gestorben
const HB=300,HH=640,HX=150,HYO=292;let HELM=null;
function helmBild(){const c=mk(HB,HH,{willReadFrequently:true}),g=X(c),im=g.createImageData(HB,HH),d=new Uint32Array(im.data.buffer),auf=new Uint8Array(HB*HH),BA=U.BAY,P=h=>pack(...VG.rgb(h)),T=['#07080a','#0d0e11','#15161a','#1e1e21'].map(P),RA=['#a9b0b2','#7d868b','#535b62','#343a41','#22262c'].map(P);
 for(let y=0;y<HH;y++)for(let x=0;x<HB;x++){const u=x-HX,v=y-HYO,au=Math.abs(u),/* halbe Breite: gerade Stirnkante, schräge Wangenplatten, unten offen */b=v<-92?0:v<-82?64+(v+92):v<14?76-Math.max(0,-66-v)*.2:v<40?76-(v-14)*1.25:43+(v-40)*.13+(v>92&&v<104?-4:0),steg=au<6-(v>-22?(v+22)*.5:0)&&v<-10;if(au<b&&!steg)auf[y*HB+x]=1;const l=Math.hypot(u-52,(v+118)*1.1)+Math.sin(Math.atan2(v+118,u-52)*5)*1.6;if(l<8)auf[y*HB+x]=1;}
 for(let y=0;y<HH;y++)for(let x=0;x<HB;x++){const i=y*HB+x;if(auf[i])continue;let m=9;for(let r=1;r<9&&m===9;r++)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]]){const X0=x+Math.round(a*r),Y0=y+Math.round(b*r);if(X0>=0&&Y0>=0&&X0<HB&&Y0<HH&&auf[Y0*HB+X0]){m=r;break;}}
  if(m<9){const ob=y>0&&auf[Math.max(0,y-m)*HB+x];d[i]=RA[Math.min(4,(m-1>>1)+(ob?0:1))];continue;}
  const u=(x-HX)/150,v=(y-HYO)/300,q=2.6-Math.hypot(u,v*1.3)*2.4+BA[(y&3)*4+(x&3)]*.8+((x+Math.round(Math.sin(y*.05)*3))%23===0?-1:0);d[i]=T[q<0?0:q>3?3:q|0];
  /* Naht des Futters */if((y===170||y===171)&&x%7<4||(Math.abs(x-HX)===118&&y%8<4))d[i]=P('#3b332a');}
 g.putImageData(im,0,0);for(const [x,y] of [[26,250],[274,250],[40,150],[260,150],[150,215]]){F(g,x-2,y-2,5,5,'#535b62');F(g,x-2,y-2,3,2,'#8a9296');}/* altes Blut am Loch */for(let i=0;i<60;i++){const a=hsh(i*3)*PI,r=9+hsh(i*7)*9;F(g,202+Math.cos(a)*r*.6|0,174+Math.sin(a)*r*1.7|0,2,3,i%3?'#3a1411':'#541c16');}return c;}
// ---------- Körper aus runden Gliedern: Stiefel und Schiene des Riesen für die Nähe ----------
let LEDER,SOHLE,SCHIENE,GOLDB,NAGEL2,HAUTG,EISEN,HOLZ,STROH,SACK,KNOCHEN,HERZ,LUNGE,ROST;
function stiefel(P,m,s,hoch=1){const p=(x,y,z)=>U.pkt(m,x*s,y*s,z*s),g=(a,b,ra,rb,t,o)=>R.glied(P,p(...a),p(...b),ra*s,rb*s,t,LI,o);
 g([0,3.5,-3.6],[0,2.9,5.2],2.9,2.35,LEDER,{korn:[9,5,.12]});g([-.9,2.6,5],[.9,2.6,5.2],2.1,2.1,LEDER);for(const z of [-.4,1.7,3.8])g([0,3.3-z*.06,z],[0,3.25-z*.06,z+.75],3.1-z*.12,3.08-z*.12,SOHLE,{ab:.01,bis:.99});
 g([0,4,-2.6],[0,11.5,-2.5],2.9,3.2,LEDER,{korn:[9,5,.12]});g([0,8.4,-2.5],[0,9.5,-2.5],3.75,3.8,GOLDB,{ab:.01,bis:.99,glanz:1});if(hoch){g([0,9.4,-2.4],[0,23,-1.4],3.5,4.3,SCHIENE,{glanz:1});g([0,10,1.0],[0,22.5,2.6],.55,.6,GOLDB,{glanz:1});g([0,22,-1.4],[0,23.2,-1.3],4.55,4.6,GOLDB,{ab:.01,bis:.99,glanz:1});g([0,24.6,.4],[0,24.8,.6],3.7,3.7,SCHIENE,{glanz:1});}
 for(const x of [-1.9,-.6,.7,2])g([x*.8,1.15,-4.6],[x*1.05,1.1,6.4-Math.abs(x)*.7],1.25,1.3,SOHLE);if(hoch<2)for(let i=0;i<14;i++){const u=i/13;for(const x of [-2.6,2.6])g([x*(.85+.25*Math.sin(u*PI)),.1,mix(-4.6,5.6,u)],[x*(.85+.25*Math.sin(u*PI)),.1,mix(-4.6,5.6,u)],.34,.34,NAGEL2);}
 if(hoch>1)g([0,24,-1],[0,48,-1],4.6,5.6,HAUTG);}
let SCHILDB=null;function schild(P,m,n,r,o={}){const A=U.norm(n),q=Math.abs(A[1])>.9?[0,0,1]:[0,1,0],u=U.norm(U.plus(q,A,-(q[0]*A[0]+q[1]*A[1]+q[2]*A[2]))),s=U.kreuz(u,A),e=(a,b,d)=>[0,1,2].map(i=>m[i]+u[i]*a*r+s[i]*b*r+A[i]*d*r),k=1.0;const L=A[0]*LI[0]+A[1]*LI[1]+A[2]*LI[2];
 for(const [d,hell] of [[.05,cl(.62+L*.5,.45,1.1)],[-.05,cl(.5-L*.4,.38,.95)]])R.flaeche(P,[e(-k,-k,d),e(-k,k,d),e(k,k,d),e(k,-k,d)],[[0,31.9],[31.9,31.9],[31.9,0],[0,0]],d>0?MU.schild:MU.schildH,{beid:1,hell});
 const N=o.fein||20;for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+1.05)/N*TAU;R.glied(P,e(Math.cos(a)*.97,Math.sin(a)*.97,0),e(Math.cos(b)*.97,Math.sin(b)*.97,0),r*.062,r*.062,i%5===2?ROST:EISEN,LI,{glanz:1});}
 R.glied(P,e(0,0,.03),e(0,0,.14),r*.2,r*.14,EISEN,LI,{glanz:1});}
// ---------- Staub ----------
let TEIL=[];const staub=(x,z,n,k,ri=[0,0],y=1)=>{for(let i=0;i<n;i++){const a=VG.rnd(0,TAU),v=VG.rnd(8,46)*k;TEIL.push({x:x+Math.cos(a)*3,y,z:z+Math.sin(a)*3,vx:Math.cos(a)*v+ri[0],vy:VG.rnd(10,62)*k,vz:Math.sin(a)*v+ri[1],g:VG.rnd(.6,1.5),l:VG.rnd(.35,.8),t:0,art:0});}for(let i=0;i<n/7;i++){const a=VG.rnd(0,TAU),v=VG.rnd(12,34)*k;TEIL.push({x:x+Math.cos(a)*5,y:y+2,z:z+Math.sin(a)*5,vx:Math.cos(a)*v+ri[0]*.6,vy:VG.rnd(4,14)*k,vz:Math.sin(a)*v+ri[1]*.6,g:VG.rnd(5,10)*Math.sqrt(k),l:VG.rnd(.5,.95),t:0,art:1});}};
function staubUhr(dt){for(const p of TEIL){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.art){p.vx*=1-2.6*dt;p.vz*=1-2.6*dt;p.vy*=1-1.5*dt;}else p.vy-=230*dt;if(p.y<.4){p.y=.4;p.vy=0;p.vx*=.8;p.vz*=.8;}}TEIL=TEIL.filter(p=>p.t<p.l);}
const T0=[0,0,0],KOR=[pack(158,138,112),pack(122,104,84),pack(186,166,138)],WOL=[pack(158,143,124),pack(142,128,110),pack(168,153,133)];
// Staubballen: sechs kleine volle Scheiben, die auseinandertreiben und schrumpfen; kein Raster, kein Schleier
function wolke(P,x,y,z,r,f,u,saat){for(let i=0;i<6;i++){const a=hsh(i*3.1+saat)*TAU,d=r*(.35+u*.8)*hsh(i*7.3+saat),q=r*(.62-.1*(i%3))*Math.sin(PI*Math.min(1,.28+u*.72))*1.05;if(q<.5)continue;P.ort(x+Math.cos(a)*d,Math.max(q*.4,y+Math.sin(a)*d*.7),z+Math.sin(a*2)*d*.5,T0);const Z=T0[2];if(Z<34)continue;const s2=P.f/Z,n=Math.max(1,Math.min(26,Math.round(q*s2))),X0=Math.round(T0[0]),Y0=Math.round(T0[1]),{w,h,c,z:ZB}=P,fa=i%3===0?WOL[2]:f;for(let j=-n;j<=n;j++){const Y=Y0+j;if(Y<0||Y>=h)continue;const b=Math.sqrt(n*n-j*j)|0;for(let X1=Math.max(0,X0-b);X1<=Math.min(w-1,X0+b);X1++){const m=Y*w+X1;if(Z<ZB[m]){ZB[m]=Z;c[m]=j>n*.35?WOL[1]:fa;}}}}}
function staubMalen(P){for(const p of TEIL){const u=p.t/p.l;if(p.art)wolke(P,p.x,p.y,p.z,p.g*.62,WOL[0],u,p.g*9);else D.punkt(P,p.x,p.y,p.z,Math.min(p.g,4*P.ort(p.x,p.y,p.z,T0)[2]/P.f),KOR[(p.g*7|0)%3]);}}

// ---------- Vorbereiten ----------
const wer=(look,q,rq,o={})=>{const g=VG.mensch({look,height:o.gross||180,weight:o.schwer||84});if(q)VG.ruesten(g,q,rq);if(o.holz&&g.enemyGear.weapon)g.enemyGear.weapon.trainingWood=true;return g;};
let BAU=null;const vorab=()=>BAU??=(async()=>{D=window.VGDREH;R=window.VGRAUM;U=window.VGPUPPE;const l=VG.luft;BI=U.bild();SF=U.schattenFeld(300,2);MU={};
 LEDER=R.toene('#5b4632',7,.2);SOHLE=R.toene('#3a2f26',6,.2);SCHIENE=R.toene('#6f979f',9);GOLDB=R.toene('#b49a5c',8);NAGEL2=R.toene('#8b9094',5);HAUTG=R.toene('#85604a',8,.1);EISEN=R.toene('#8f999c',8);HOLZ=R.toene('#7c5f41',7,.2);STROH=R.toene('#a89468',7,.2);SACK=R.toene('#8a7a5e',7,.2);ROST=R.toene('#7a5140',7,.3);
 MU.himmel=himmelBild();await l();MU.hof=hofWand();await l();HELM=helmBild();await l();
 {const it=M.makeItem('shield','roundshield',3);for(const [n,rear] of [['schild',false],['schildH',true]]){const s=M.shieldArt.sprite(it,{rear}),c=mk(32,32,{willReadFrequently:true});X(c).drawImage(s.canvas,s.ox-s.hw-.5,s.oy-s.hw-.5,s.hw*2+2,s.hw*2+2,0,0,32,32);MU[n]=R.bild(c);}}
 // Der Riese: Eisen und Gold, Helm; sein Schild ist ein eigener Körper
 FI.riese=U.puppe(wer({skin:'#8e5f45',shade:'#5e3d2b',hair:'#1a1210',beard:2,style:1},3,{waffe:'gladius'},{gross:200,schwer:130}),{stufe:6,saat:4,gr:GR});await l();
 FI.meister=U.puppe(wer({skin:'#b9875f',shade:'#7d5638',hair:'#8a8680',beard:3,style:7},1,{art:'leather',ohne:['helm','leftarm','rightarm'],waffe:'short'},{gross:182,schwer:98,holz:1}),{stufe:6,saat:7});await l();
 {const g=wer({skin:'#d2a27a',shade:'#9a6c4c',hair:'#8d8a86',style:1,beard:0});g.enemyGear=VG.leer();FI.herr=U.puppe(g,{stufe:3,saat:21,ohneWaffe:true});await l();const t=D.mantel(33);for(let i=0;i<120;i++){t.schritt(1/60,[10,0,-60]);if(i%30===29)await l();}FI.herrTuch=t;}
 // Andere Rekruten: zwei Haltungen je Paar, als Tafeln
 MU.rekrut=[];for(const [i,look] of [[0,{skin:'#8e5f45',shade:'#5e3d2b',hair:'#1a1210',beard:0,style:1}],[1,{skin:'#d9ac82',shade:'#a87a55',hair:'#8a5a30',beard:1,style:3}]]){const W=U.puppe(wer(look,0,{ohne:VG.PANZER,waffe:'short'},{holz:1}),{stufe:2,saat:30+i});await l();const b=[];for(const [hR,wa,k] of [[[8,14,4],1.2,0],[[0,-4,28],.6,.25],[[4,-14,20],1.5,.1]]){W.stelle(U.spur(W,[[0,{nei:k,b:[k,0,i?.3:-.3],hR,wa,hL:[-6,-16,14],fL:[-8,0,10,true],fR:[9,0,-11,true]}],[1,{}]])(0));const v=[];for(let q=0;q<16;q+=4){R.ansichten(W,{licht:LI},[q,q+1,q+2,q+3],1.5).forEach((x,n)=>{if(x)v[n]=x;});await l();}b.push(v);}MU.rekrut.push(b);}
 for(let i=0;i<9;i++){/* Rippen */}KNOCHEN=['#5a5a52','#8d8a7c','#b9b4a0','#dcd6c0','#f4efdc'].map(D.packHex);HERZ=['#3a0c10','#6e161a','#a02624','#cf4436'].map(D.packHex);LUNGE=['#1b1420','#2a1a28','#3a2230','#4a2a36'].map(D.packHex);})();
const lumpen=(blut)=>(c,x,y,z,li)=>{const j=VG.held.jung.appearance;if(li===3||li===4){if(y>50+hsh(Math.round(x*1.5)*3.1)*3)return (hsh(Math.round(y*1.5)*7+Math.round(x))>.8)?0xff3f5262:0xff4a6072;return c;}
 if(li===1){if(y<20.5+hsh(Math.round(x*1.2)*5.7+(z>0?3:0))*7)return 0;const r=c&255,g=c>>8&255,b=c>>16&255;if(r>150&&g>110&&b<130&&y>30&&y<44)return 0xff3c5068;/* Strick statt Schnalle */for(const [a,q,s,d] of [[5,49,1,3.2],[-7,41,1,2.4],[-4,54,-1,3.4],[6,38,-1,2.8]])if((z>0?1:-1)===s&&Math.hypot(x-a,(y-q)*.8)<d+Math.sin(x*3+y*2)*.8)return D.packHex(j.skin);const m=(r+g+b)/3;return pack(mix(r,m*1.12+10,.5)|0,mix(g,m*1.02+8,.5)|0,mix(b,m*.86+6,.5)|0);}
 if(li===2){const r=c&255,g=c>>8&255;if(r<84&&g>r*.86){const q=VG.rgb(j.hair);return pack(q[0]*.7|0,q[1]*.7|0,q[2]*.7|0);}}if(blut&&li===2&&z>0){/* Beule, blaues Auge, Nase blutet */if(Math.hypot(x+5,y-76)<3.6&&(c&255)>110)return pack((c&255)*.62|0,(c>>8&255)*.5|0,(c>>16&255)*.78|0);if(Math.abs(x-1.3)<1.1&&y<74&&y>66.5)return 0xff20209a;}return c;};
const bloss=()=>{const j=VG.held.jung,g={...j,appearance:{...j.appearance}};g.equipment=VG.leer();g.enemyGear=VG.leer();g.scars=[];return g;};
async function heldBauen(){const l=VG.luft;{const g=bloss();g.enemyGear.armor.helm=M.makeItem('armor','helm',1,'metal');g.enemyGear.weapon=M.makeItem('weapon','gladius',0);FI.kind=U.puppe(g,{stufe:1,saat:11,glatt:1,kopfGr:1.34,kopfHub:-1.5,farbe:lumpen()});}await l();
 {const g=bloss();g.enemyGear.weapon=M.makeItem('weapon','short',0);g.enemyGear.weapon.trainingWood=true;FI.held=U.puppe(g,{stufe:1,saat:11,glatt:1,farbe:lumpen(1)});await l();const v=U.puppe(g,{stufe:1,saat:11,glatt:1,schmerz:1,farbe:lumpen(1)});FI.held.wechsel('schmerz',v);}
 /* Dreck: je Sturz bleibt Sand hängen. Farben dreimal vorbereitet: sauber, Rücken, dazu Bauch und Gesicht */for(const e of [...FI.held.GR,...FI.held.koepfe.schmerz]){const a=e.c,b=a.slice(),c=a.slice();for(let i=0;i<a.length;i++){if(e.a===13)continue;const x=e.x[i],y=e.y[i],z=e.z[i],h=Math.sin(x*.62+y*.35+e.a)+Math.sin(y*.55-x*.3+z*.2+e.a*2.1)+Math.sin((x+z)*.4+y*.21+1)*.8,q=a[i],m=(v,s2,k)=>v+(s2-v)*k|0,sa=pack(m(q&255,158,.45),m(q>>8&255,134,.45),m(q>>16&255,106,.45));if(z<0&&h>.8)b[i]=c[i]=sa;if(z>=0&&h>(e.a===2?1.35:.95))c[i]=sa;}e.f=[a,b,c];}
 HAUT=R.toene(VG.held.jung.appearance.skin,8,.25);BEWEGEN();}
let HAUT;

// ---------- 1 bis 3 · Arena: Bewegungen (Sekunden der Sequenz) ----------
const SCHLAG=k=>.11+.64*k,Z_KIND=-190,TRITT=8.43,SCHILDHIEB=6.51;let W_RIESE,W_KIND,W_HERR,W_HELD,W_MEISTER,FIG_LIEG;
function BEWEGEN(){const r=FI.riese;
 W_RIESE=U.gehend(r,{dau:.5,hoch:9,breit:.18,L:[[0,26,20],[.75,24,-14],[2.03,20,-48],[3.31,14,-74],[4.59,15,-88],[6.45,8,-131,.36,7],[7.79,4,-150,.45,8],[8.3,-2,-138,.26,14],[8.46,-20,-190,.16,9]],R:[[0,0,-3],[1.39,-2,-32],[2.67,-8,-64],[3.95,-15,-84],[7.15,-24,-140,.4,7]],
  K:[[0,{dreh:PI,nei:.05,b:[.05,0,.25],k:[.45,0,0],hL:[-9,-18,18],hR:[10,-26,8],wa:1.2,eL:[.5,0,0],eR:[.6,0,0]}],[.4,{b:[.1,0,.3]}],[.75,{b:[.06,.05,-.15],k:[.25,0,0]}],[1.39,{b:[.06,-.05,.18]}],[2.03,{b:[.06,.05,-.18],k:[.1,0,0]}],[2.67,{b:[.06,-.05,.18]}],[3.31,{b:[.06,.05,-.15],k:[.2,0,0]}],[3.95,{b:[.06,-.04,.12],k:[.3,0,0]}],[4.59,{b:[.08,0,0],k:[.34,0,0],hL:[0,-10,24]}],
   [5.2,{b:[.06,0,0]}],[5.34,{b:[.1,0,.05],k:[.6,0,-.3]}],[5.7,{k:[.6,0,-.3],hL:[0,-10,24]}],[5.95,{k:[.3,0,0],b:[.05,0,-.55],hL:[8,-4,17],nei:0}],[6.3,{b:[.02,0,-.85],hL:[14,2,12],k:[.2,0,.4]}],[6.42,{b:[.2,0,-.1],hL:[2,6,26],nei:.12,vz:-6}],[SCHILDHIEB,{b:[.3,0,.5],hL:[3,9,31],nei:.2,vz:-12,k:[.3,0,-.3]}],[6.75,{b:[.25,0,.95],hL:[-20,4,20],nei:.15,vz:-8}],[7.3,{b:[.15,0,.2],hL:[-10,-16,14],nei:.08,vz:0,k:[.6,0,0]}],[8.1,{b:[.05,0,-.2],nei:-.05,k:[.7,0,0]}],[8.32,{b:[-.05,0,-.3],nei:-.1}],[8.46,{b:[.3,0,.3],nei:.1}],[9,{}]]});
 // Der Junge in Lumpen: steht, zittert, der Helm wackelt bei jedem Schritt
 W_KIND=U.gehend(FI.kind,{L:[[0,-9,Z_KIND+4]],R:[[0,10,Z_KIND-6]],K:[[0,{dreh:0,tief:1.5,nei:.06,b:[.12,0,0],k:[.05,0,0],hL:[-10,-20,12],hR:[6,-12,20],wa:1.25,kL:0}],[1.3,{}],[1.39,{k:[.05,0,0]}],[1.5,{k:[.24,.06,0],tief:2.6}],[1.75,{k:[.06,0,0],tief:1.6}],[2.03,{k:[.05,0,0],tief:1.6}],[2.14,{k:[.26,-.08,0],tief:3}],[2.45,{k:[.02,0,0],tief:1.8}],[3,{}]]});
 // Der Besitzer, von hinten: wirft die Münze hoch und fängt sie
 W_HERR=U.gehend(FI.herr,{L:[[0,-16,-122]],R:[[0,4,-118]],K:[[9,{dreh:.5,b:[0,0,0],k:[.1,0,0],hR:[8,-8,16],hL:[-7,-26,2],eR:[.6,-.2,.2]}],[9.74,{hR:[9,-8,15]}],[9.88,{hR:[9,-12,14]}],[9.96,{hR:[10,8,14],k:[-.1,0,.2]}],[10.12,{hR:[10,4,14],k:[-.35,0,.2]}],[10.42,{hR:[10,5,14],k:[-.2,0,.2]}],[10.5,{hR:[9,-3,14],k:[.1,0,.1]}],[11,{hR:[8,-10,14]}]]});
 hofBewegen();}
const wurfM=t=>{const u=(t-9.96)/.5;return u<0||u>1?null:u;};
// Schildlage: Mitte an der linken Hand, Blickrichtung der Fläche; beim Hieb kippt er flach, die Kante voran
const SN=bahn([[0,{a:PI+.5,h:.05}],[4.6,{a:PI+.35,h:.05}],[5.2,{a:PI+.2,h:.0}],[5.75,{a:PI+.2,h:0}],[6.0,{a:PI+.6,h:.4}],[6.3,{a:PI+.9,h:1.0}],[6.45,{a:PI+.3,h:1.5}],[SCHILDHIEB,{a:PI+.1,h:1.56}],[6.8,{a:PI-.6,h:1.0}],[7.3,{a:PI+.4,h:.2}],[9.2,{a:PI+.4,h:.1}]]),RS=20.5*1.12;
function riesenSchild(t){const s=SN(t),J=FI.riese.jetzt.haL,n=[Math.sin(s.a)*Math.cos(s.h),Math.sin(s.h),Math.cos(s.a)*Math.cos(s.h)],v=mix(3,9,sm((s.h-.6)/.9));return {m:[J[0]+Math.sin(PI)*0+n[0]*3,J[1]+n[1]*2,J[2]+n[2]*3-v],n};}

// ---------- Kameras der Arena ----------
const AUGE=[0,77,Z_KIND+7];
const K1=bahn([[.11,{x:2.6,y:16,z:-12.7,tx:0,ty:.1,tz:0}],[.2,{x:3.2,y:15,z:-17,tx:.4,ty:3,tz:2}],[.42,{x:6,y:10.5,z:-30,tx:1,ty:7,tz:4}],[.7,{x:16,y:8,z:-74,tx:5,ty:34,tz:4}],[1.05,{x:38,y:9,z:-168,tx:12,ty:70,tz:0}],[1.5,{x:62,y:12,z:-318,tx:4,ty:72,tz:-60}],[2.0,{x:58,y:16,z:-372,tx:2,ty:70,tz:-90}],[2.36,{x:44,y:28,z:-368,tx:0,ty:72,tz:-110}],[2.62,{x:12,y:62,z:-288,tx:0,ty:78,tz:-130}],[2.8,{x:0,y:78,z:-208,tx:0,ty:79,tz:-140}],[2.9,{x:0,y:78,z:-196,tx:0,ty:80,tz:-130}]]);
// durch den Schlitz: neig = Blick auf und ab, seit = zur Seite
const K2=bahn([[2.85,{h:.2,s:0,v:0}],[3.3,{h:.25,s:0,v:0}],[3.62,{h:.27,s:.02,v:0}],[3.8,{h:-.5,s:.05,v:0}],[4.12,{h:-.62,s:-.03,v:0}],[4.42,{h:.42,s:0,v:-3}],[4.75,{h:.5,s:0,v:-4}],[5.1,{h:.24,s:.06,v:-2}],[5.24,{h:.22,s:.07,v:2}],[5.55,{h:.42,s:0,v:0}],[5.95,{h:.4,s:.06,v:-3}],[6.35,{h:.3,s:.16,v:-6}],[SCHILDHIEB,{h:.24,s:.1,v:-7}]]);
// Lage der Helmöffnung im Bild (Anteile), gr Größe
const HO=bahn([[2.84,{x:0,y:.02,g:.34}],[3.12,{x:0,y:0,g:1.05}],[3.3,{x:0,y:0,g:1}],[3.66,{x:.0,y:.01,g:1}],[3.8,{x:.03,y:.27,g:1.02}],[4.1,{x:.03,y:.29,g:1.02}],[4.26,{x:-.02,y:-.06,g:1.02}],[4.42,{x:0,y:.015,g:1}],[4.6,{x:0,y:0,g:1}],[SCHILDHIEB,{x:0,y:0,g:1}]]);
const stoss=t=>{let s=0;for(let k=1;k<8;k++){const u=t-SCHLAG(k);if(u>0&&u<.5)s+=Math.exp(-u*9)*Math.sin(u*42)*(k<4?.6:1)*(.4+k*.12);}return s;};
function auge(t){const k=K2(t),s=stoss(t)*1.3,at=Math.sin(t*5.2)*.5;const y=AUGE[1]+at*.6+s,z=AUGE[2]+k.v,c=Math.cos(k.h)*100;return {x:Math.sin(t*13)*.18,y,z,tx:-Math.sin(k.s)*c+Math.sin(t*3.1)*.8,ty:y+Math.sin(k.h)*100+s,tz:z+Math.cos(k.s)*c,roll:Math.sin(t*2.3)*.012};}
// nach dem Hieb: fällt zur rechten Seite, liegt im Sand
const K3=bahn([[SCHILDHIEB,{x:0,y:77,z:-190,h:.24,s:.1,r:0}],[6.6,{x:-3,y:78,z:-198,h:.5,s:-.25,r:-.16}],[6.8,{x:-12,y:64,z:-206,h:.45,s:-.2,r:-.55}],[7.0,{x:-24,y:30,z:-210,h:.22,s:-.1,r:-1.2}],[7.13,{x:-31,y:6,z:-212,h:.1,s:0,r:-PI/2}],[7.2,{x:-32,y:9.5,z:-213,h:.1,s:.0,r:-PI/2}],[7.32,{x:-33,y:5.5,z:-213,h:.12,s:.0,r:-PI/2}],[8.0,{x:-33,y:5.5,z:-213,h:.16,s:-.02,r:-PI/2}],[8.4,{x:-33,y:5.6,z:-213,h:.12,s:-.06,r:-PI/2}]]);
function liegt(t){const k=K3(t),c=Math.cos(k.h)*100;return {x:k.x,y:k.y,z:k.z,tx:k.x-Math.sin(k.s)*c,ty:k.y+Math.sin(k.h)*100,tz:k.z+Math.cos(k.s)*c,roll:k.r};}
function kamera(t){if(VG.RUHIG)t=t<.6?.3:t<2.8?1.9:t<SCHILDHIEB?5.2:t<8.4?8:t;if(t<2.85)return K1(Math.max(.11,t));if(t<SCHILDHIEB)return auge(t);if(t<8.4)return liegt(t);return null;}

// ---------- Arena malen ----------
const OHNE_US=()=>U.menge('usL','usR','fuL','fuR'),HELMROLLE=bahn([[6.7,{x:-30,y:74,z:-176,w:0,q:0}],[7.05,{x:-48,y:13,z:-160,w:4,q:.6}],[7.25,{x:-56,y:26,z:-132,w:6.5,q:1}],[7.5,{x:-64,y:11,z:-104,w:9,q:1.35}],[7.9,{x:-74,y:10.5,z:-74,w:12,q:1.5}],[8.2,{x:-77,y:10.5,z:-66,w:13,q:1.5}],[9,{x:-77,y:10.5,z:-66,w:13,q:1.5}]]);
let NURKOPF=null;const SPUREN=[];
const spurNah=(X0,Z0,k)=>{/* Münze: getretener Krater; Schleifspuren */const e=X0*X0+Z0*Z0;if(e<150&&e>0){const q=Math.sqrt(e)+Math.sin(Math.atan2(Z0,X0)*5)*1.2;if(q<6)k=k*.8|0;else if(q<8.6)k=Math.min(256,k*1.12)|0;}if(ZIEH>-900&&Z0>ZIEH&&Z0<-185){const f=Math.abs(Math.abs(X0-ZIEHX-Math.sin(Z0*.09)*1.6)-7);if(f<2.6)k=k*.74|0;else if(f<3.8)k=Math.min(256,k*1.1)|0;}return k;};let ZIEH=-999,ZIEHX=-30;
function arena(P,t,o={}){const r=FI.riese;SF.x=P.C[0]*.4;SF.z=mix(-60,P.C[2],.5);SF.d.fill(0);o.mehr?.(P);/* das Nächste zuerst: was dahinter liegt, wird nicht mehr gemalt */
 if(t<9.05||o.fern){r.stelle(o.fern||W_RIESE(t));const nahStiefel=!o.fern&&(t<.62||t>6.95);const au=nahStiefel?U.menge('usR','fuR',...(t>6.95?['usL','fuL']:[])):null;r.malen(P,{licht:LI,ohne:au});r.schatten(SF,LI);if(nahStiefel){stiefel(P,beinLage(r,'R'),GR*1.02,1);if(t>6.95)stiefel(P,beinLage(r,'L'),GR*1.02,1);}
  const s=o.fern?{m:U.plus(r.jetzt.haL,[0,0,3]),n:[.3,.1,1]}:riesenSchild(t);schild(P,s.m,s.n,RS,{fein:t>5.9&&t<6.6?34:18});}
 staubMalen(P);U.boden(P,AR,{schatten:SF,nah:spurNah});U.ring(P,MU.arena,{hell:a=>.74+.2*Math.max(0,-Math.cos(a-2.4))});U.himmel(P,MU.himmel);U.dunst(P,NEBEL);}
// Lage des Unterschenkels für den großen Stiefel: Fußpunkt und Richtung aus der Puppe
function beinLage(r,s){const m=r.M[U.NR['fu'+s]],k=r.J['knoe'+s],q=m.slice(),p=U.pkt(m,k[0],0,0);q[9]=p[0];q[10]=p[1];q[11]=p[2];return q;}
let BI2=null;
function stiefelBild(t){const P=BI.nimm({...K1(.11),roll:0});BI.P.P0;// Sequenz 2 malt ihr letztes Bild weiter, der Stiefel kommt hinein
 const f=Math.pow(rampe(t,-.05,.11),1.7),y=mix(58,0,f)+(t>.11&&t<.2?Math.sin(rampe(t,.11,.2)*PI)*.5:0),dreh=t>.2?Math.sin(rampe(t,.2,.5)*PI)*.18:0;window.VGFALL.bild(P,window.VGFALL.ENDE,{schatten:1});stiefel(P,U.lage(PI+dreh,mix(-.35,0,f),0,0,y,-3),GR*1.02,2);staubMalen(P);return P;}
function riesenBild(t){if(t<.125){stiefelBild(t);const s=VG.RUHIG?0:B.wackel;BI.zeig(VG.rnd(-9,9)*s,VG.rnd(-9,9)*s);VG.rand(.62,true,BI.w);return;}
 const k={...K1(t)};if(!VG.RUHIG){k.roll=Math.sin(rampe(t,.6,2.1)*PI)*.1;k.y+=stoss(t)*.8;}const P=BI.nimm(k);arena(P,t,{mehr:Q=>{if(t>.5&&t<2.84){FI.kind.stelle(W_KIND(t));zittern(FI.kind,t);FI.kind.malen(Q,{licht:LI});FI.kind.schatten(SF,LI);}if(t<1.5)R.muenze(Q,[0,.35,0],[-.1,.98,-.15],[.25,.1,.92],2.6,glanzM,{hell:.6});}});
 zeig();if(t>2.68){const a=sm(rampe(t,2.68,2.8));for(let i=0;i<4;i++)if(a>i/4)VG.ton2('#0b0c0e',.4);}VG.rand(.55,true,BI.w);}
const zittern=(W,t)=>{void W;void t;};
const zeig=()=>{const s=VG.RUHIG?0:B.wackel;BI.zeig(VG.rnd(-9,9)*s,VG.rnd(-9,9)*s);};
// ---------- 2 · Im Helm ----------
function helmMalen(o){const u=B.W/BI.w,g=o.g*u,c=Math.cos(o.r||0)*g,s=Math.sin(o.r||0)*g;VG.flach();const x=B.W/2+o.x*B.W,y=B.H*(VG.hoch()?.47:.5)+o.y*B.H,k=VG.hoch()?1:.72;G.setTransform(c*k,s*k,-s*k,c*k,Math.round(x),Math.round(y));G.drawImage(HELM,-HX,-HYO);VG.flach();/* ringsum schwarz, wenn die Öffnung klein ist */const w=HX*g*k,h=HYO*g*k,h2=(HH-HYO)*g*k;if(!o.r){const S='#07080a';if(x-w>0)F(G,0,0,Math.ceil(x-w)+1,B.H,S);if(x+w<B.W)F(G,Math.floor(x+w)-1,0,B.W,B.H,S);if(y-h>0)F(G,0,0,B.W,Math.ceil(y-h)+1,S);if(y+h2<B.H)F(G,0,Math.floor(y+h2)-1,B.W,B.H,S);}}
function hauchMalen(t){/* Atem: ein paar helle Ballen steigen vor dem Schlitz auf und werden kleiner */const a=((t-2.9)%1.28)/.8;if(a<=0||a>=1||t>SCHILDHIEB)return;const u=B.W/BI.w;G.globalAlpha=.28;for(let i=0;i<3;i++){const x=Math.round(BI.w/2+(i-1)*17*(.7+a)),y=Math.round(BI.h*.76-a*44-hsh(i*7)*16),n=Math.round((4+hsh(i*5)*5)*Math.sin(PI*Math.min(1,.3+a*.7)));for(let j=-n;j<=n;j++){const b=Math.sqrt(n*n-j*j)|0;F(G,(x-b)*u,(y+j)*u,(2*b+1)*u,u,'#c4cace');}}VG.flach();}
// sein Arm mit dem rostigen Schwert: hebt sich, sticht zu, prallt ab
const ARM=bahn([[4.6,{a:0,v:0,z:0}],[4.95,{a:1,v:-2,z:0}],[5.14,{a:1,v:-7,z:0}],[5.23,{a:1,v:9,z:0}],[5.27,{a:1,v:5.5,z:1}],[5.6,{a:1,v:4,z:.35}],[5.95,{a:.75,v:0,z:.1}],[6.4,{a:.35,v:-3,z:0}],[7,{a:0,v:-4,z:0}]]);
function armMalen(P,t){const q=ARM(t);if(q.a<.02)return;const {ca,sa,cp,sp,C}=P,bl=(a,b,e)=>[C[0]+a*ca-(e*cp+b*sp)*sa,C[1]+b*cp-e*sp,C[2]-a*sa-(e*cp+b*sp)*ca],zi=Math.sin(t*61)*.35*q.z+Math.sin(t*17)*.18,h=bl(3.6+zi*.4,mix(-24,-9.5,q.a)+zi,26+q.v),e=bl(8,mix(-36,-21,q.a),13+q.v*.6),spz=bl(-1.5+zi*2,mix(-10,-1.5,q.a)+zi*2.4,52+q.v),L=LI;
 R.glied(P,e,h,3.3,2.2,HAUT,L);R.hand(P,h,U.minus(spz,h).map((v,i)=>v*.2+(i===1?1:0)*0+(U.minus(h,e)[i])*.8),[0,1,0],2.3,HAUT,L,{beuge:1,daumen:0});
 const d=U.norm(U.minus(spz,h)),p=k=>U.plus(h,d,k),quer=U.norm(U.kreuz(d,[0,1,0])),ob=U.kreuz(quer,d);R.glied(P,p(-3),p(3),.8,.8,HOLZ,L);R.glied(P,U.plus(p(3.2),ob,-3.4),U.plus(p(3.2),ob,3.4),.75,.75,ROST,L);
 /* Klinge: schartig, rostig */for(let i=0;i<9;i++){const a=4+i*2.7,b=a+2.9,br=i<7?1.5-(i===3?.45:0):i===7?1.15:.6;R.flaeche(P,[U.plus(p(a),ob,-br),U.plus(p(b),ob,-(i<7?br:i===7?.7:.1)),U.plus(p(b),ob,i<7?br:i===7?.7:.1),U.plus(p(a),ob,br)],[[i*6,15],[i*6+6,15],[i*6+6,1],[i*6,1]],MU.klinge??=klingenBild(),{beid:1});}}
function klingenBild(){const c=mk(64,16,{willReadFrequently:true}),g=X(c);F(g,0,0,64,16,'#8b8f90');F(g,0,0,64,4,'#b4b9b8');F(g,0,12,64,4,'#666a6e');F(g,0,7,64,2,'#6f7476');for(let i=0;i<46;i++)F(g,hsh(i*3)*64|0,hsh(i*5)*16|0,2+hsh(i)*4|0,1+(i&1),i%3?'#7c5240':'#94654a');return R.bild(c);}
function helmSicht(t){const P=BI.nimm(kamera(t));arena(P,t,{mehr:Q=>armMalen(Q,t)});zeig();hauchMalen(t);const h=HO(t),s=stoss(t);helmMalen({x:h.x+Math.sin(t*2.6)*.006,y:h.y+s*.012+Math.sin(t*5.2)*.004,g:h.g});if(t<3.0)VG.ton2('#0b0c0e',Math.ceil((1-rampe(t,2.85,3.0))*4)/4);
 if(t>5.23&&t<5.3){const u=B.W/BI.w;for(let i=0;i<9;i++){const a=hsh(i*3)*TAU,r=(6+hsh(i*7)*22)*u;F(G,B.W*.49+Math.cos(a)*r|0,B.H*.5+Math.sin(a)*r|0,3*u,3*u,i&1?'#fff6d8':'#ffd880');}}
 VG.rand(.35,true,BI.w);}
// ---------- 3 · Die Welt kippt ----------
function kipptBild(t){const u=t-SCHILDHIEB;if(u<.035){VG.flach();F(G,0,0,B.W,B.H,'#f4f2ea');VG.rand(0,true);return;}
 const P=BI.nimm(kamera(t));arena(P,t,{mehr:Q=>{if(t>6.7){const h=HELMROLLE(t),W=FI.kind;W.stelle(W_KIND(2));const c=W.O.kopf,m=U.mal(U.lage(.6+h.q*.4,h.w,h.q,h.x,h.y,h.z),[1,0,0,0,1,0,0,0,1,-c.x,-c.y,0]);W.M[2]=m;NURKOPF??=U.menge(...U.KN.filter(n=>n!=='kopf'));W.malen(Q,{licht:LI,ohne:NURKOPF});W.schatten(SF,LI,NURKOPF);}}});
 zeig();/* Gehirnerschütterung: alles zweimal, die Bilder schwimmen auseinander und wieder zusammen */const d=VG.RUHIG?4:34*Math.exp(-u*1.25)*(.65+.35*Math.sin(u*5.5)),v=B.W/390;if(d>2.5)BI.leg(d*v,Math.sin(u*4)*8*v,.5);if(u<.5)BI.leg(-d*v,-Math.sin(u*4)*6*v,.33);
 if(u<.42)helmMalen({x:-.02-u*1.1,y:-.04-u*u*2.6,g:1+u*1.5,r:-.25-u*3});
 if(u<.13)VG.ton2('#f4f2ea',1-Math.floor(u/.035)/4);const a=Math.max(0,Math.sin(u*3.1+.4))*.0;void a;/* Rand wird enger */lid(mix(1.5,.9,sm(rampe(t,7.4,8.4)))-(t>7.32&&t<7.5?Math.sin(rampe(t,7.32,7.5)*PI)*.75:0));VG.rand(.6,true,BI.w);}
// Augenlider: auf 0 zu … 1 offen, 1,5 ganz aus dem Bild. In Blöcken, oben und unten je ein Bogen
function lid(auf){if(auf>=1.5)return;VG.flach();const n=BI.w/2|0,u=B.W/n,m=B.H*.5,H0=B.H*.5*Math.max(0,auf);for(let i=0;i<n;i++){const x=(i+.5)/n*2-1,b=Math.round(H0*(1-.34*x*x)/u)*u;F(G,Math.floor(i*u),0,Math.ceil(u)+1,Math.max(0,m-b),'#050507');F(G,Math.floor(i*u),m+b,Math.ceil(u)+1,B.H,'#050507');if(b>0&&b<B.H*.5){F(G,Math.floor(i*u),m-b,Math.ceil(u)+1,u*(1+(i%3===0?2:0)),'#1c1414');F(G,Math.floor(i*u),m+b-u,Math.ceil(u)+1,u,'#1c1414');}}}
// ---------- 4 · Rippen ----------
function rippenBild(t){const u=t-TRITT,zu=u<0?0:1,druck=u<0?sm(rampe(u,-.05,0))*.3:u<.05?mix(.3,1.15,u/.05):1.15-.35*sm(rampe(u,.05,.4)),bruch=u>=.03?Math.min(1,(u-.03)/.06):0,k={x:mix(34,24,sm(rampe(u,0,.6))),y:53,z:mix(66,54,sm(rampe(u,-.05,.6))),tx:mix(4,6,sm(rampe(u,0,.5))),ty:50,tz:0,roll:-.1+Math.sin(rampe(u,0,.5)*PI)*.05},P=BI.nimm(k),L=[-.3,.5,.8];P.c.fill(pack(9,12,20));
 // der Leib als blauer Schatten
 const W=FI.held;W.gesicht('schmerz');W.stelle(U.spur(W,[[0,{hL:[-13,18,4],hR:[14,20,4],b:[0,-.12,0]}],[1,{}]])(0));W.malen(P,{licht:L,stufen:'roentgen',ohne:U.menge('waffe')});P.z.fill(1e9);
 const ein=(y,x)=>druck*7.5*Math.exp(-(((y-47)/7)**2))*(x>0?1:0)*Math.min(1,x/6),pt=(s,i,f)=>{const rx=[7,8.6,9.7,10.4,10.8,11,10.8,10.2,9.2,8][i],y=62-2.7*i+3-Math.sin(f*PI*.5)*5-(f>.62?-(f-.62)*7:0),x=s*Math.sin(f*PI)*rx,z=-Math.cos(f*PI)*7.2;return [x-ein(y,x),y,z];};
 for(let i=0;i<11;i++){const y=66-i*3.1;R.glied(P,[0,y,-7],[0,y-1.7,-7],1.7,1.7,KNOCHEN,L);R.glied(P,[0,y-.8,-9],[0,y-1.6,-10.4],.6,.4,KNOCHEN,L);}
 for(const s of [-1,1])R.glied(P,[s*5,57,-1],[s*(5.2-(s>0?druck*1.6:0)),46,0],4.6,4.9,LUNGE,L);const puls=1+.16*Math.max(0,Math.sin(t*15));R.glied(P,[-1.2,53,3],[-3.4,48.6,4],3.1*puls,1.9*puls,HERZ,L);R.glied(P,[-.2,54,2.6],[.6,58,2],1.2,.9,HERZ,L);
 R.glied(P,[0,60,7],[0,48,7.4],1.35,1.2,KNOCHEN,L);
 for(const s of [-1,1])for(let i=0;i<10;i++){const kap=s>0&&(i===5||i===6)&&bruch>0,n=11;let a=pt(s,i,.04),da=0;for(let j=1;j<=n;j++){const f=.04+j/n*(i>7?.62:.9);let b=pt(s,i,f);if(kap){const q=f<.74?cl((f-.28)/.42):cl((.96-f)/.18),o=bruch*q*(i===5?1:.85);b=f<.74?[b[0]+2.4*o,b[1]-3.4*o,b[2]+1.2*o]:[b[0]+.8*o,b[1]+3.6*o,b[2]+3.4*o];if(f>=.74&&!da){da=1;for(const e of [a,b]){R.glied(P,e,[e[0]+.1,e[1],e[2]+.3],1.05,.8,HERZ,L);}a=b;continue;}}R.glied(P,a,b,.86,.84,s>0&&Math.abs(i-5.5)<1&&f>.55&&bruch?BRUCHT:KNOCHEN,L);a=b;}}
 for(const i of [0,1])R.glied(P,[i?1:-1,62.6,6],[i?10:-10,64,0],1,.9,KNOCHEN,L);
 // Splitter, Blut
 if(bruch)for(let i=0;i<44;i++){const a=hsh(i*3.1)*TAU,v=6+hsh(i*7)*22,w=Math.min(u,.5),g=i%3;D.punkt(P,10.2-druck*5+Math.cos(a)*v*w,48+Math.sin(a)*v*w-14*w*w,2+hsh(i*5)*12*w+1,g?.45:.8,g?0xff2b2bc0:0xffc8e6f0);}
 // der Stiefel
 stiefel(P,U.lage(-PI/2-.12,-.5,0,16.5-druck*5.6+(u<0?(-u)*260:0)+sm(rampe(u,.12,.42))*17,41.5,2),GR*.92,1);zeig();
 if(u>=0&&u<.09){/* der Bruch: ein paar harte weiße Zacken */const q=P.ort(6,48,4,[0,0,0]),c=B.W/BI.w,x0=(BI.w/2+(q[0]-P.w/2)*BI.z)*c,y0=(BI.h/2+(q[1]-P.h/2)*BI.z)*c;for(let i=0;i<7;i++){const a=i/7*TAU+.3;let x=x0,y=y0;for(let j=0;j<9;j++){const w=a+(hsh(i*9+j)-.5)*1.3;for(let m=0;m<4;m++){x+=Math.cos(w)*3*c;y+=Math.sin(w)*3*c;F(G,Math.round(x/c)*c,Math.round(y/c)*c,(j<5?3:2)*c,(j<5?3:2)*c,'#f6f4ea');}}}}
 if(u>=0&&u<.035)VG.ton2('#f4f2ea',.75);lid(mix(1.5,0,sm(rampe(t,AUS-.17,AUS-.02))));VG.rand(.7,true,BI.w);void zu;}
let BRUCHT;
// ---------- 5 · Hinausgeschleift ----------
const LAGE_ZIEH=t=>{const u=t-AUS,z=-214-u*68-Math.sin(u*7)*1.6;return z;};
function geschleiftBild(t){const auf=t<9.42?0:t<10.55?.62*sm(rampe(t,9.42,9.66))*(1-.8*Math.sin(rampe(t,9.72,9.9)*PI))+.3*sm(rampe(t,9.9,10.2)):.92;if(t<9.42){VG.flach();F(G,0,0,B.W,B.H,'#050507');VG.rand(0,true);return;}
 ziehMalen(t);
 zeig();const d=7*B.W/390*(1-rampe(t,9.6,10.6));if(d>1)BI.leg(d,d*.4,.4);lid(auf*1.5*(1-sm(rampe(t,10.72,10.95))));VG.rand(.6,true,BI.w);}
function ziehMalen(t){const zk=LAGE_ZIEH(t),ru=Math.sin(t*14)*.5+Math.sin(t*7)*.8,P=BI.nimm({x:-30+Math.sin(t*3.5)*2.2,y:25+ru*.5,z:zk,tx:-24,ty:41+ru,tz:zk+100,roll:Math.sin(t*3.5)*.05,brenn:.86});ZIEH=zk+30;ZIEHX=-30;
 // Riese geht davon, hebt gelangweilt den Arm vor leeren Rängen
 const fern=FERN(t),TOR=-284;
 arena(P,t,{fern,mehr:Q=>{const W=FI.held;W.gesicht('ruhig');farbeHeld(1);W.stelle(ZIEHPOSE(zk,t));W.malen(Q,{nah:31,licht:LI,ohne:OHNEKOPF??=U.menge('kopf','waffe','brust','oaL','uaL','oaR','uaR')});W.schatten(SF,LI);
  const H=FI.herr;H.stelle(W_HERR(t));H.malen(Q,{licht:LI});H.schatten(SF,LI);const p=H.p,V=Q.versetzt({x:p.x,y:0,z:p.z,dreh:p.dreh});V.winkel=Q.winkel-p.dreh;const c=Math.cos(p.dreh),s=Math.sin(p.dreh);FI.herrTuch.malen(V,{licht:[LI[0]*c-LI[2]*s,LI[1],LI[0]*s+LI[2]*c],grund:[.5,.52,.58],sonneLicht:[.42,.42,.4],saum:[220,220,220],atem:0});
  const h=H.jetzt.haR,w=wurfM(t),my=w==null?h[1]+2:h[1]+2+4*w*(1-w)*46;R.muenze(Q,[h[0],my,h[2]+1],w==null?[0,1,.2]:[Math.sin(w*19),Math.cos(w*19),.3],[1,0,.2],3.1,glanzM);
  if(zk<TOR+30)torMalen(Q,TOR,t);}});}
let OHNEKOPF=null,FERNG=null;const glanzM=(a,b,c,o)=>{const s=b>.2?1.5:.6+b*.3;o[0]=s;o[1]=s;o[2]=s*1.05;};
const FERN=t=>(FERNG??=U.gehend(FI.riese,{hoch:7,breit:.15,L:[[8.9,-54,-96],[9.6,-60,-50],[10.88,-68,30]],R:[[8.9,-78,-76],[10.24,-86,-10]],K:[[9,{dreh:-.1,hL:[-9,-22,10],hR:[8,18,-2],wa:PI,k:[0,0,0],b:[0,0,.1]}],[9.9,{hR:[9,20,-2],b:[0,0,-.15]}],[10.4,{hR:[8,8,2],b:[0,0,.1]}],[11,{hR:[8,-22,6]}]]}))(t);
let ZP=null;function ZIEHPOSE(z,t){const W=FI.held,p=(ZP??=U.spur(W,[[0,{y:8,nei:-1.42,hL:[-12,22,6],hR:[12,22,6],fL:[-9,-30,3],fR:[10,-29,5],b:[.1,0,0]}],[1,{}]]))(0),q={...p,x:-30,z:z+36};for(const n of ['hLz','hRz','fLz','fRz'])q[n]=p[n]+z+36;for(const n of ['hLx','hRx','fLx','fRx'])q[n]=p[n]-30;const a=Math.sin(t*14)*1.1,b=Math.sin(t*14+2)*1.1;q.fLy=Math.max(1.5,p.fLy+a);q.fRy=Math.max(1.5,p.fRy+b);q.fLx+=Math.sin(t*7)*1.5;q.fRx+=Math.sin(t*7+1)*1.8;q.rol=Math.sin(t*7)*.05;return q;}
// das Tor: Mauer von innen, Bogen, Fallgitter (fällt bei 10,35)
function torMalen(Q,z,t){const f=(a,b,c,d,h)=>R.flaeche(Q,[[a,c,z],[b,c,z],[b,d,z],[a,d,z]],[[a+200,255-c],[b+200,255-c],[b+200,255-d],[a+200,255-d]],MU.stein,{beid:1,hell:h});f(-190,-72,0,200,.34);f(12,130,0,200,.34);f(-72,12,96,200,.34);for(const x of [-72,12])R.flaeche(Q,[[x,0,z],[x,0,z-60],[x,96,z-60],[x,96,z]],[[0,255],[60,255],[60,159],[0,159]],MU.stein,{beid:1,hell:.26});R.flaeche(Q,[[-72,96,z],[12,96,z],[12,96,z-60],[-72,96,z-60]],[[0,60],[84,60],[84,0],[0,0]],MU.stein,{beid:1,hell:.2});
 const u=rampe(t,10.12,10.35),y=mix(96,0,u*u)+(t>10.35?Math.abs(Math.sin((t-10.35)*30))*3*Math.exp(-(t-10.35)*12):0);for(let i=0;i<8;i++){const x=-66+i*10.4;R.glied(Q,[x,y,z-6],[x,y+98,z-6],1.25,1.25,EISEN,LI);R.glied(Q,[x,y+.2,z-6],[x,y+4,z-6],.3,1.4,EISEN,LI);}for(let j=0;j<5;j++)R.glied(Q,[-72,y+12+j*19,z-6],[12,y+12+j*19,z-6],1.05,1.05,EISEN,LI);}

// ---------- 6 · Der Hof: u = Sekunde seit 10,99. Schläge liegen auf u = 0,64·k ----------
// Sturz 2 sitzt auf zwei Schlägen (Bein 3,20, Gesicht 3,84): Filmzeit → Zeit der Schlüsselbilder, gilt für beide Männer und die Kamera
const ALTB=bahn([[-1,{t:-1}],[1.2,{t:1.2}],[2.44,{t:2.44}],[2.78,{t:2.66}],[3.06,{t:2.88}],[3.2,{t:2.98}],[3.38,{t:3.14}],[3.64,{t:3.36}],[3.84,{t:3.52}],[3.94,{t:3.62}],[4.14,{t:3.86}],[4.24,{t:4.02}],[4.42,{t:4.24}],[4.64,{t:4.5}],[4.84,{t:4.72}],[5.03,{t:4.94}],[5.24,{t:5.2}],[5.5,{t:5.5}],[5.8,{t:5.8}]]),ALT=u=>u<=1.2||u>=5.5?u:ALTB(u).t;
const PF=[-98,0],HIEB3=5.76,TREFF3=6.4;let DUMMYW;
function hofBewegen(){const w=PI/2,W=FI.held;
 const heldSpur=U.spur(W,[
 // geworfen: Kopf voran auf die Kamera zu, landet auf dem Rücken, Beine schlagen hoch
 [0,{x:-26,y:43,z:2,dreh:-w,nei:-.9,rol:.1,b:[.25,0,.2],k:[.4,0,0],hL:[-12,2,22],hR:[13,8,20],fL:[-8,-21,17],fR:[9,-13,24],wa:1.2,eL:[.4,0,0],eR:[.4,0,0]}],
 [.3,{x:14,y:42,nei:-1.25,b:[.1,0,-.1],k:[.5,0,0],hL:[-24,6,8],hR:[24,10,6],fL:[-9,-20,20],fR:[9,-14,26]}],
 [.64,{x:58,y:8.5,nei:-1.5,rol:0,b:[0,0,0],k:[.35,0,0],eL:[.4,.4,1.1],eR:[.4,.4,1.1],hL:[-27,-12,-1],hR:[27,-10,-1],fL:[-9,-12,25],fR:[9,-7,28]}],
 [.74,{x:65,y:8,nei:-1.52,k:[-.12,0,0],fL:[-9,-9,27],fR:[9,-4,29]}],
 [.98,{x:75,y:7.5,nei:-1.52,k:[-.08,0,0],hL:[-26,-15,-2],hR:[25,-15,-2],fL:[-9,-25,14],fR:[10,-21,20]}],
 [1.16,{x:78.5,y:7,k:[-.08,.1,.1],wq:1.3,fL:[-9,-31,0],fR:[10,-29,2]}],
 [1.4,{x:79,y:7,nei:-1.5,k:[.1,0,-.1],hL:[-26,-15,-2],hR:[24,-16,-2],fL:[-9,-31,0],fR:[10,-29,2]}],
 // auf die Ellbogen, Füße heran, sitzt, hockt, steht
 [1.66,{x:78,y:8,nei:-1.1,b:[.35,0,0],k:[.5,0,0],hL:[91,2,-16,true],hR:[91,2,16,true],fL:[54,0,-8,true],fR:[58,0,9,true]}],
 [1.94,{x:74,y:10,nei:-.45,b:[.4,0,0],k:[.3,0,0],hL:[91,2,-16,true],hR:[91,2,16,true],fL:[56,0,-8,true],fR:[58,0,9,true]}],
 [2.2,{x:63,y:16,nei:.55,b:[.45,0,0],k:[-.2,0,0],hL:[44,2,-9,true],hR:[72,14,16,true],fL:[56,0,-8,true],fR:[58,0,9,true],wq:.6}],
 [2.44,{eL:[0,0,0],eR:[0,0,0],x:57,y:25,nei:.45,b:[.25,0,0],k:[-.25,0,0],hL:[-9,-20,14],hR:[8,-16,16],fL:[56,0,-8,true],fR:[58,0,9,true],wa:1.3,wq:0}],
 [2.66,{x:54,y:30,nei:.18,b:[.12,0,.25],k:[-.05,0,0],hL:[-10,-14,16],hR:[8,4,8],fL:[56,0,-8,true],fR:[44,0,8,true]}],
 // stürmt los, das Bein wird ihm weggeschlagen, Gesicht voran
 [2.88,{x:40,y:29.5,nei:.3,b:[.15,0,.35],k:[-.1,0,0],hL:[-10,-12,18],hR:[8,14,2],fL:[28,0,-7,true],fR:[44,0,8,true],fn:[0,.2]}],
 [2.98,{x:33,y:30,nei:.42,b:[.15,0,.2],hR:[8,14,6],fL:[29,.5,-7,true],fR:[34,9,9,true],fn:[.2,.7]}],
 [3.14,{x:22,y:29,nei:.85,b:[-.05,0,0],k:[-.45,0,0],hL:[-11,10,25],hR:[12,12,24],fL:[36,12,-9,true],fR:[41,21,10,true],fn:[1.1,1.4]}],
 [3.36,{x:6,y:18,nei:1.32,b:[-.15,0,0],k:[-.6,0,0],hL:[-13,16,20],hR:[14,17,19],fL:[31,24,-9,true],fR:[34,30,10,true],fn:[1.7,1.9]}],
 [3.52,{x:-4,y:8,nei:1.52,b:[-.12,0,0],k:[-.12,0,0],hL:[-17,17,4],hR:[18,17,4],fL:[-5,-20,-22],fR:[8,-17,-24],fn:null}],
 [3.62,{x:-9,y:7.6,nei:1.55,b:[-.05,0,0],k:[.02,.1,0],fL:[-6,-18,-23],fR:[8,-20,-21]}],
 [3.86,{x:-16,y:7,nei:1.55,b:[-.1,0,0],k:[-.5,.1,.15],hL:[-18,16,2],hR:[19,16,2],fL:[-8,-31,-1],fR:[9,-30,-3]}],
 [4.02,{x:-17.5,y:7,b:[-.16,0,0],k:[-.75,.1,.1],hL:[-18,16,2],hR:[19,16,2],fL:[-8,-31,0],fR:[9,-31,0]}],
 // hochdrücken, Knie, ein Fuß, stehen (Kopf zeigt nach −x)
 [4.24,{x:-17,y:8.5,nei:1.38,b:[-.3,0,0],k:[-.4,0,0],hL:[-44,2,-16,true],hR:[-44,2,16,true],fL:[14,6,-8,true],fR:[14,6,9,true],fn:[1.45,1.45]}],
 [4.5,{x:-15,y:20,nei:1.05,b:[.1,0,0],k:[-.45,0,0],hL:[-44,2,-15,true],hR:[-44,2,15,true],fL:[4,6,-8,true],fR:[6,6,9,true],fn:[1.3,1.3]}],
 [4.72,{x:-17,y:19,nei:.4,b:[.35,0,0],k:[-.1,0,0],hL:[-36,16,-9,true],hR:[-34,19,9,true],fL:[3,6,-8,true],fR:[-30,0,8,true],fn:[1.2,0]}],
 [4.94,{x:-24,y:26,nei:.38,b:[.2,0,0],k:[-.2,0,0],hL:[-10,-20,12],hR:[8,-14,14],fL:[0,5,-8,true],fR:[-30,0,8,true],fn:[.9,0]}],
 [5.06,{x:-36,y:29.6,nei:.24,b:[.12,0,-.1],k:[-.05,0,0],hL:[-9,-18,14],hR:[9,-6,8],fL:[-30,7,-9,true],fR:[-30,0,8,true],fn:[.4,0],wa:1.4}],
 [5.2,{x:-44,y:29.8,nei:.16,b:[.06,0,-.3],hR:[9,8,-2],fL:[-52,0,-9,true],fR:[-34,1.5,8,true],fn:[0,.4],wa:1.5}],
 [5.36,{x:-53,y:30.4,nei:.08,b:[0,0,-.5],hR:[11,14,-7],fL:[-52,0,-9,true],fR:[-50,6,8,true],fn:[0,.2]}],
 // haut dem Übungsmann eins auf den Schild, ist stolz
 [5.5,{fL:[-52,0,-9,true],fR:[-70,0,8,true],fn:[0,0],x:-60,y:30.3,nei:-.02,b:[-.08,0,-.65],hR:[11,16,-9],hL:[-8,-12,18],wa:1.9}],
 [HIEB3,{x:-64,y:29,nei:.18,b:[.2,0,.55],k:[.1,0,-.3],hR:[-3,-6,28],hL:[-12,-16,4],wa:.9}],
 [5.92,{x:-64,y:29,nei:.2,b:[.22,0,.6],hR:[-8,-14,24],wa:.8}],
 [6.12,{x:-62.5,y:30.8,nei:-.02,b:[-.06,0,0],k:[-.12,0,.45],hR:[8,-24,8],hL:[-9,-10,3],eL:[.9,0,0],wa:1.2}],
 [TREFF3-.02,{x:-62.5,y:31,nei:-.05,b:[-.08,0,0],k:[-.16,0,.5],hR:[8,-25,8],hL:[-9,-10,3],wa:1.2}],
 // der Sack von hinten: Kreisel auf einem Bein, fällt auf die Seite, zur Kamera
 [6.47,{x:-61.5,y:30.5,z:3,nei:.1,rol:-.12,b:[.1,-.2,.3],k:[.3,-.55,.6],hL:[-16,-4,8],hR:[14,-12,12],eL:[0,0,0]}],
 [6.62,{x:-58,y:30,z:1,dreh:-w+2.3,nei:.1,rol:.1,b:[0,.1,.4],k:[.1,.3,-.3],hL:[-25,2,2],hR:[25,4,4],fL:[-52,2,-8,true],fR:[14,-20,8],fd:[-w+1.6,-w+2.3],fn:[.5,.4]}],
 [6.8,{x:-57,y:26,z:13,dreh:-w+4.4,nei:.05,rol:.55,b:[0,.2,.2],k:[0,.2,0],hL:[-22,8,4],hR:[24,2,6],fL:[-52,2.5,-7,true],fR:[13,-24,8],fd:[-w+4,-w+4.4],fn:[.8,.2]}],
 [7.04,{x:-60,y:9.5,z:36,dreh:-w+TAU-.25,nei:.12,rol:1.42,b:[.05,.1,0],k:[0,.2,0],hL:[-8,0,24],hR:[-3,24,12],fL:[-12,-26,10],fR:[3,-28,4],fd:null,fn:null}],
 [7.14,{y:9,z:40,rol:1.5,k:[0,-.12,0],hL:[2,-6,24],fL:[-13,-24,12],fR:[3,-29,2]}],
 [7.3,{y:8.5,z:43,rol:1.5,k:[0,.05,0],hL:[8,-10,20],hR:[-3,24,10],fL:[-5,-29,6],fR:[2,-30,1]}],
 // schneller als je zuvor: Hand, Knie, Holzschwert als Krücke, steht
 [7.46,{x:-61,y:11,z:42,dreh:-w+TAU,nei:.35,rol:1.05,b:[.2,-.3,0],k:[-.1,-.3,0],hR:[-70,2,62,true],hL:[-74,2,46,true],fL:[-52,6,28,true],fR:[-56,6,34,true],fn:[1.1,1.1],wa:1.5}],
 [7.62,{x:-63,y:18,z:37,nei:.5,rol:.3,b:[.3,-.1,0],k:[-.2,0,0],hR:[-82,17,48,true],hL:[-76,14,28,true],fL:[-74,0,27,true],fR:[-50,7,42,true],fn:[0,1.2],wa:.25}],
 [7.8,{x:-67,y:26,z:35,nei:.35,rol:.05,b:[.2,0,0],k:[-.15,0,0],hR:[-84,25,46,true],hL:[-9,-18,14],fL:[-74,0,27,true],fR:[-54,4.5,42,true],fn:[0,.7],wa:.1}],
 [7.98,{x:-70,y:30.3,z:35,nei:.08,b:[.05,0,-.1],k:[0,0,0],hR:[8,-12,18],hL:[-9,-14,16],fL:[-74,0,27,true],fR:[-67,0,43,true],fn:[0,0],wa:1.5}],
 // der Sack kommt noch einmal. Diesmal duckt er sich
 [8.12,{x:-70,y:30,nei:.05,k:[0,0,.2]}],
 [8.27,{x:-69,y:19,nei:.6,b:[.45,0,0],k:[.25,0,0],hR:[8,-10,16],hL:[-9,-6,14]}],
 [8.4,{y:19.5,nei:.6,k:[.2,0,0]}],
 [8.62,{x:-70,y:30.4,nei:.02,b:[0,0,0],k:[-.05,0,0],hR:[8,-10,18],hL:[-9,-12,17]}],
 [9.05,{x:-70,y:30.8,nei:0}]]);
 /* Schritte heben den Fuß: [von, bis, Fuß, Höhe] */const HEB=[[2.44,2.66,'R',5],[2.66,2.88,'L',6],[5.38,5.5,'R',2]];W_HELD=u0=>{const u=ALT(u0),p=heldSpur(u);for(const [a,b,f,h] of HEB)if(u>a&&u<b)p['f'+f+'y']+=Math.sin((u-a)/(b-a)*PI)*h;return p;};
 const mg=U.gehend(FI.meister,{dau:.34,hoch:5,L:[[-1,-40,-10],[.55,-22,-14],[1.6,-4,-22],[2.5,20,-26],[4.2,18,-32],[5.2,-4,-48]],R:[[-1,-44,8],[-.02,-34,2],[1.1,-12,-6],[2.05,10,-14],[2.8,34,-20],[4.7,6,-38]],
  K:[[0,{dreh:w,nei:.25,b:[.2,0,-.3],hL:[-6,2,28],hR:[7,2,27],wa:1.4}],[.35,{nei:.05,b:[.05,0,0],hL:[-8,-18,12],hR:[8,-20,12]}],[1.6,{dreh:w}],[2.3,{dreh:w-.5,b:[0,0,-.5],hR:[14,-6,2],wa:1.2}],[2.72,{dreh:w-.6,b:[.2,0,-.9],hR:[18,-4,-8],tief:3}],[2.94,{dreh:w-.7,b:[.55,0,.2],hR:[8,-22,20],nei:.25,tief:9,wa:.5}],[3.08,{b:[.5,0,.9],hR:[-10,-20,20],nei:.25,tief:8}],[3.5,{dreh:w-1.2,b:[.1,0,.3],hR:[2,-24,14],nei:.05,tief:0,wa:1.2}],[4.2,{dreh:-w+PI*.7,b:[0,0,0],hR:[8,-24,8]}],[5.0,{dreh:-w+.5,hL:[10,-12,13],hR:[-10,-13,14],eL:[.7,.2,.6],eR:[.7,.2,.6],wa:1.9,k:[.1,0,.2]}],[6.3,{k:[.1,0,.2]}],[6.6,{k:[.25,0,.2]}],[6.8,{k:[.1,0,.5]}],[7.0,{k:[.2,0,-.1]}],[7.25,{k:[.2,0,.5]}],[8.3,{k:[0,0,.3]}],[8.55,{k:[.32,0,.3]}],[8.8,{k:[0,0,.3]}],[9,{}]]});W_MEISTER=u=>mg(ALT(u));
 // Übungsmann: w = Winkel des Schildarms (0 = zu ihm). Nach dem Hieb eine halbe Drehung bis zum Treffer, dann drei Viertel seines Schwungs
 DUMMYW=bahn([[0,{w:-.04}],[HIEB3,{w:-.04}],[HIEB3+.05,{w:.18}],[TREFF3,{w:PI}],[TREFF3+.06,{w:PI+.2}],[8.35,{w:3*PI+.9}],[9.2,{w:3*PI+3.3}]]);}
const dummy=u=>{const w=DUMMYW(u).w,wk=u>HIEB3?Math.sin((u-HIEB3)*22)*.05*Math.exp(-(u-HIEB3)*2.2):0;return {w,wk};};
function dummyMalen(P,u){const {w,wk}=dummy(u),c=Math.cos(w),s=Math.sin(w),[x,z]=PF,H=75,p=(r,y,q=0)=>[x+wk*y*.5+c*r-s*q,y,z+s*r+c*q],g=(a,b,ra,rb,t,o)=>R.glied(P,a,b,ra,rb,t,LI,o);
 g([x,0,z],[x+wk*H*.5,H+4,z],3.6,3.1,HOLZ,{korn:[14,5,.2]});for(const [a,b] of [[14,0],[-14,0],[0,14],[0,-14]])g([x+a,.8,z+b],[x,13,z],1.5,1.5,HOLZ);g(p(-31,H),p(31,H),2.2,2.2,HOLZ,{korn:[20,5,.2]});g(p(-1,H),p(1,H),3.4,3.4,EISEN);
 // Rumpf und Kopf aus Stroh mit altem Helm, dreht sich mit
 g(p(0,54),p(0,78),6.6,5.4,SACK,{korn:[7,6,.3]});g(p(0,58),p(0,59.4),6.6,6.5,HOLZ,{ab:.01,bis:.99});g(p(0,86),p(0,90),5.6,5.8,STROH,{korn:[5,7,.4]});g(p(0,90),p(0,95),6.6,4.2,ROST,{glanz:1});g(p(0,89.4),p(0,90.4),7.3,7.3,ROST,{ab:.01,bis:.99});for(const q of [-2.2,2.2])g(p(5.2,86.6,q),p(5.4,86.6,q),.8,.8,SOHLE);
 g(p(30,H),p(33,60),1.3,1.3,HOLZ);schild(P,p(34,60),[c,0,s],11,{fein:14});
 // Sandsack am Strick, fliegt mit der Drehung nach außen
 const v=u<HIEB3?0:cl(1.25*Math.exp(-(u-HIEB3)*.12)*sm((u-HIEB3)/.25)),l=16,a=p(-30,H),b=p(-30-Math.sin(v)*l,H-Math.cos(v)*l+(v>.3?3:0),-(v>.1?3:0));g(a,b,.7,.7,STROH);const k=U.norm(U.minus(b,a)),e=U.plus(b,k,9);g(b,e,3.6,5.4,SACK,{korn:[6,6,.25]});g(U.plus(b,k,-.5),U.plus(b,k,1),2.4,2.6,STROH,{ab:.01,bis:.99});return e;}
// Kamera des Hofs: x,y,z Standort, a,b,c Blickpunkt, r Kippen
const KH=bahn([
 [0,{x:192,y:26,z:34,a:-10,b:46,c:0,r:.0}],[.3,{x:191,y:30,z:35,a:20,b:44,c:0,r:.05}],[.64,{x:188,y:46,z:36,a:82,b:14,c:1,r:-.09}],[.98,{x:194,y:54,z:52,a:102,b:15,c:2,r:-.03}],
 [1.5,{x:172,y:46,z:134,a:94,b:20,c:0,r:.02}],[2.1,{x:104,y:36,z:182,a:62,b:34,c:0,r:.03}],[2.66,{x:20,y:30,z:176,a:40,b:40,c:-6,r:0}],[3.0,{x:-50,y:20,z:142,a:22,b:38,c:-6,r:-.05}],[3.3,{x:-108,y:13,z:84,a:-10,b:30,c:-2,r:-.05}],[3.52,{x:-126,y:12,z:62,a:-38,b:20,c:4,r:.09}],[3.86,{x:-128,y:14,z:66,a:-46,b:20,c:4,r:.03}],
 [4.4,{x:-146,y:25,z:112,a:-44,b:26,c:0,r:-.02}],[5.0,{x:-116,y:38,z:184,a:-56,b:43,c:0,r:-.02}],[5.6,{x:-88,y:44,z:184,a:-78,b:47,c:0,r:.0}],[6.36,{x:-84,y:44,z:176,a:-75,b:49,c:0,r:.02}],[6.7,{x:-92,y:36,z:182,a:-68,b:40,c:14,r:.07}],[7.04,{x:-112,y:56,z:180,a:-64,b:20,c:40,r:-.09}],[7.3,{x:-106,y:58,z:180,a:-64,b:21,c:42,r:-.03}],
 [7.7,{x:-34,y:38,z:174,a:-68,b:36,c:38,r:.03}],[8.1,{x:42,y:50,z:116,a:-74,b:50,c:30,r:0}],[8.42,{x:52,y:56,z:54,a:-78,b:50,c:32,r:0}],[8.7,{x:4,y:56,z:36,a:-104,b:52,c:35,r:0}],[8.96,{x:-55,y:54,z:35.4,a:-154,b:53,c:35,r:0}],[9.02,{x:-57,y:54,z:35.4,a:-154,b:53,c:35,r:0}]]);
function hofKamera(u){if(VG.RUHIG)u=u<1.4?1:u<2.9?2.4:u<4.3?3.9:u<6.5?5.6:u<7.5?7.1:8.1;const k=KH(ALT(u));return {x:k.x,y:k.y,z:k.z,tx:k.a,ty:k.b,tz:k.c,roll:k.r};}
const farbeHeld=n=>{const W=FI.held;for(const e of W.GR)if(e.f)e.c=e.f[n];};
const REKR=[[150,-190,0,0,.3],[186,-170,1,1.2,-2.6],[-40,-236,1,.6,1.9],[-78,-228,0,2,-1.2],[-230,96,0,1.5,1.2],[-262,130,1,.2,-1.9],[96,216,1,.9,-2.6],[60,240,0,0,.6]];
function hofMalen(u){const P=BI.nimm(hofKamera(u)),W=FI.held,H=FI.meister;SF.x=-10;SF.z=0;SF.d.fill(0);
 W.gesicht((u>.55&&u<1.5)||(u>3.27&&u<4.47)||(u>TREFF3-.02&&u<7.6)?'schmerz':'ruhig');farbeHeld(u<.66?0:u<3.86?1:2);W.stelle(W_HELD(u));W.malen(P,{licht:LI});W.schatten(SF,LI);
 H.stelle(W_MEISTER(u));H.malen(P,{licht:LI});H.schatten(SF,LI);const e=dummyMalen(P,u);D.schattenPunkt;for(let i=0;i<9;i++)punktSchatten(PF[0],i*8,PF[1],4);for(let i=-4;i<=4;i++){const q=dummy(u).w;punktSchatten(PF[0]+Math.cos(q)*i*8,75,PF[1]+Math.sin(q)*i*8,4);}punktSchatten(e[0],e[1],e[2],9);punktSchatten(PF[0]+Math.cos(dummy(u).w)*34,60,PF[1]+Math.sin(dummy(u).w)*34,11);punktSchatten(PF[0],86,PF[1],10);
 for(const [x,z,n,ph,dr] of REKR){const q=(u*1.5+ph)%2.4;R.tafel(P,{x,y:0,z,dreh:dr,b:MU.rekrut[n][q<1.3?0:q<1.75?1:2]},{hell:.92});for(let i=0;i<8;i++)punktSchatten(x,i*10,z,7);}
 for(const [x,z] of [[118,-150],[-196,-128],[-190,150],[170,150]]){R.glied(P,[x,0,z],[x,74,z],3.4,3.1,HOLZ,LI,{korn:[14,5,.2]});R.glied(P,[x,40,z],[x,48,z],4.2,4.2,STROH,LI,{ab:.01,bis:.99,korn:[4,6,.4]});for(let i=0;i<8;i++)punktSchatten(x,i*9,z,5);}
 for(const [x,z,d] of [[30,-196,0],[-150,-182,.5]]){/* Ständer mit Holzschwertern */const c=Math.cos(d),s=Math.sin(d),p=(a,y,b=0)=>[x+a*c+b*s,y,z-a*s+b*c];for(const a of [-24,24])R.glied(P,p(a,0),p(a,44),1.8,1.8,HOLZ,LI);R.glied(P,p(-26,38),p(26,38),1.5,1.5,HOLZ,LI);R.glied(P,p(-26,12),p(26,12),1.5,1.5,HOLZ,LI);for(let i=0;i<6;i++)if(i!==3){R.glied(P,p(-19+i*7.6,4,4),p(-18+i*7.4,46+hsh(i)*8,-1),1.2,1,i&1?SACK:HOLZ,LI);R.glied(P,p(-22+i*7.5,38,1),p(-15+i*7.5,38,1),.9,.9,HOLZ,LI);}}
 staubMalen(P);U.boden(P,HOF,{schatten:SF,radius:330});U.ring(P,MU.hof,{radius:326,hoehe:232,lesbar:1,hell:a=>.8+.24*Math.max(0,Math.cos(a-2.2))});U.himmel(P,MU.himmel);U.dunst(P,NEBELHOF);}
function hofBild(t){const u=t-HOFAB;hofMalen(u);zeig();
 if(u<.12)VG.ton2('#050507',1-Math.floor(u/.03)/4);const zu=rampe(u,8.84,8.98);if(zu>0)VG.ton2('#15110d',Math.floor(zu*5)/5*.8);VG.rand(.5,true,BI.w);}
function punktSchatten(x,y,z,r){const S=SF,n=S.n,X0=((x-LI[0]/LI[1]*y-S.x)/S.s+n/2)|0,Z0=((z-LI[2]/LI[1]*y-S.z)/S.s+n/2)|0,k=r/S.s;for(let b=-k|0;b<=k;b++)for(let a=-k|0;a<=k;a++)if(a*a+b*b<=k*k){const i=X0+a,j=Z0+b;if(i>=0&&j>=0&&i<n&&j<n)S.d[j*n+i]=1;}}

// ---------- Klänge ----------
Object.assign(VG.EIGEN,{
 stampf(A,z,t,v){const o=A.createOscillator(),g=A.createGain(),s=A.createBufferSource(),f=A.createBiquadFilter(),h=A.createGain();o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(30,t+.22);g.gain.setValueAtTime(v*1.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.42);o.connect(g);g.connect(z);o.start(t);o.stop(t+.45);s.buffer=VG.rauschen(A,.4);f.type='lowpass';f.frequency.setValueAtTime(1800,t);f.frequency.exponentialRampToValueAtTime(180,t+.2);h.gain.setValueAtTime(v*1.2,t);h.gain.exponentialRampToValueAtTime(.001,t+.3);s.connect(f);f.connect(h);h.connect(z);s.start(t);},
 glocke3(A,z,t,v){for(const [f,a,d] of [[187,.6,1.5],[411,.5,1.1],[683,.35,.8],[1130,.25,.5],[1893,.15,.3]]){const o=A.createOscillator(),g=A.createGain();o.frequency.setValueAtTime(f*1.02,t);o.frequency.linearRampToValueAtTime(f,t+.1);g.gain.setValueAtTime(a*v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(z);o.start(t);o.stop(t+d);}},
 pfeifen(A,z,t,v){const o=A.createOscillator(),g=A.createGain();o.frequency.value=3150;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.09,t+.05);g.gain.exponentialRampToValueAtTime(.0008,t+2.4);o.connect(g);g.connect(z);o.start(t);o.stop(t+2.5);},
 gitter(A,z,t,v){for(let i=0;i<5;i++){const a=t+i*.035;for(const f of [310+i*23,740-i*31]){const o=A.createOscillator(),g=A.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(v*.16,a);g.gain.exponentialRampToValueAtTime(.001,a+.22);o.connect(g);g.connect(z);o.start(a);o.stop(a+.24);}}VG.EIGEN.stampf(A,z,t+.02,v);},
 schwirr(A,z,t,v){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=VG.rauschen(A,.6);f.type='bandpass';f.Q.value=1.6;f.frequency.setValueAtTime(260,t);f.frequency.linearRampToValueAtTime(900,t+.16);f.frequency.linearRampToValueAtTime(240,t+.36);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*1.6,t+.16);g.gain.linearRampToValueAtTime(0,t+.38);s.connect(f);f.connect(g);g.connect(z);s.start(t);}});

const e1=(k,t,ab,f)=>VG.einmal(k,t,ab,f),HOFSCHRITTE=[.0,.55,1.1,1.6,2.05,2.5,2.8,4.2,4.7,5.2];
VG.sequenz({id:'03',lied:32,laden:['../sturz-fx.js','../gangarten.js','../koennen-stufen.js','vorgeschichte-dreh.js','vorgeschichte-bewegung.js','vorgeschichte-raum.js','vorgeschichte-puppe.js'],klang:['hitBlunt','fall','step','boneCrack','blockShield','swingHeavy','effort','painLight','tr_keule','tr_schildstoss','sand','tr_metallStumpf','laugh3'],
 saetze:['Your first fight lasted nine seconds.','You kept getting up. It was not talent. It was a habit.'],vorab,
 async bauen(){await vorab();if(!window.VGFALL){/* direkt angesprungen: die Münze gehört Sequenz 2 */await VG.skript('vorgeschichte-markt.js');await VG.skript('vorgeschichte-02.js');}if(!VGFALL.arena()){await VG.seqs['02'].bauen();}AR=VGFALL.arena();MU.arena=U.rundbild(AR);await VG.luft();{let r=0,g=0,b=0;for(const c of AR.fein.d1){r+=c&255;g+=c>>8&255;b+=c>>16&255;}const n=AR.fein.d1.length,h='#'+[r,g,b].map(v=>Math.round(v/n).toString(16).padStart(2,'0')).join('');HOF={bo:hofBoden(h),N:896,fein:AR.fein};}
  {const c=mk(256,256,{willReadFrequently:true}),g=X(c);F(g,0,0,256,256,'#7d7568');for(let y=0;y<16;y++)for(let x=-(y&1)*16;x<256;x+=32){const n=hsh(x+y*71);F(g,x+1,y*16+1,30,14,n<.3?'#6f685c':n<.7?'#857d70':'#908878');F(g,x+1,y*16+1,30,1,'#a59d8c');}MU.stein=R.bild(c);}
  U.STUFEN.roentgen=[[.1,.16,.3],[.14,.23,.42],[.2,.32,.55],[.27,.42,.68],[.36,.54,.84],[.46,.66,1]];BRUCHT=['#7a2018','#b03a2a','#e0785a','#f4c8a8','#fff6e6'].map(D.packHex);await VG.luft();await heldBauen();TEIL=[];ZIEH=-999;/* einmal vorab malen, ohne es zu zeigen: danach ist der erste Tritt nicht langsamer als der Rest */for(const t of [.9,1.8,4.5,6.8,7.6]){await VG.luft();arena(BI.nimm(kamera(t)),t);}for(const u of [.5,3,6]){await VG.luft();hofMalen(u);}await VG.luft();window.VGFALL.bild(BI.nimm({...K1(.11)}),1,{schatten:1});for(const t of [.05,10.2]){await VG.luft();t<1?stiefelBild(t):ziehMalen(t);}ZIEH=-999;},
 szenen:[
 {id:'stiefel',len:2.85,an(){TEIL=[];ZIEH=-999;VG.raumLaut('wind',.35,.1);},schritt(t,dt){staubUhr(dt);
   e1('tritt',t,.11,()=>{VG.eigen('stampf',1.1);VG.eigen('muenze',.28);VG.spiel('hitBlunt',.8);B.wackel=1.1;staub(0,2,60,.55);});e1('mahlen',t,.26,()=>VG.eigen('sand',.6));for(let k=1;k<5;k++)e1('s'+k,t,SCHLAG(k),()=>{VG.eigen('stampf',.5+k*.06);B.wackel=Math.max(B.wackel,.22);const p=[[24,-14],[-2,-32],[20,-48],[-8,-64]][k-1];staub(p[0],p[1],22,.7);});
   e1('zisch',t,.85,()=>VG.eigen('schwirr',.5));e1('rein',t,2.42,()=>VG.eigen('schwirr',.8));},malen:riesenBild},
 {id:'helm',len:SCHILDHIEB-2.85,an(){VG.raumLaut('wind',.12,.05);VG.eigen('atem3',.9);},schritt(t0,dt){const t=t0+2.85;staubUhr(dt);for(const [i,a] of [4.13,5.36].entries())e1('a'+i,t,a,()=>VG.eigen('atem3',1));for(let k=5;k<8;k++)e1('s'+k,t,SCHLAG(k),()=>{VG.eigen('stampf',.75+(k-5)*.2);B.wackel=.3+(k-5)*.16;const p=[[14,-74],[-15,-84],[15,-88]][k-5];staub(p[0],p[1],26,.8);});
   e1('rutsch',t,3.7,()=>VG.eigen('kratz3',.4));e1('hoch',t,4.18,()=>{VG.eigen('kratz3',.5);VG.eigen('tick',.6);});e1('tink',t,5.23,()=>{VG.eigen('glocke3',.16);VG.spiel('blockShield',.5);VG.eigen('muenze',.12);});e1('hol',t,6.0,()=>VG.spiel('effort',.8,0,.8));e1('zisch',t,6.24,()=>VG.eigen('schwirr',1.1));},malen:t=>helmSicht(t+2.85)},
 {id:'kippt',len:TRITT-.05-SCHILDHIEB,an(){VG.eigen('glocke3',1);VG.eigen('stampf',1.2);VG.spiel('tr_schildstoss',1);VG.eigen('pfeifen',1);B.wackel=1.6;VG.raumLaut('wind',.05,.05);TEIL=[];},schritt(t0,dt){const t=t0+SCHILDHIEB;staubUhr(dt);e1('plumps',t,SCHLAG(11),()=>{VG.eigen('stampf',1);VG.spiel('fall',.9);B.wackel=.9;staub(-31,-192,50,.8);});e1('helm1',t,7.05,()=>VG.eigen('glocke3',.3));e1('helm2',t,7.5,()=>VG.eigen('glocke3',.16));e1('tritt',t,SCHLAG(12),()=>{VG.eigen('stampf',.9);B.wackel=.5;staub(4,-150,24,.8);});e1('herz',t,7.5,()=>VG.eigen('herz',.8));e1('zisch',t,8.18,()=>VG.eigen('schwirr',.8));},malen:t=>kipptBild(t+SCHILDHIEB)},
 {id:'rippen',len:AUS-TRITT+.05,schritt(t0){const t=t0+TRITT-.05;e1('bruch',t,TRITT,()=>{VG.spiel('boneCrack',1);VG.eigen('stampf',1);VG.spiel('hitBlunt',1);B.wackel=1.2;});e1('au',t,TRITT+.1,()=>VG.spiel('painLight',.7));},malen:t=>rippenBild(t+TRITT-.05)},
 {id:'geschleift',len:HOFAB-AUS,an(){VG.raumLaut('wind',.3,.4);TEIL=[];},schritt(t0,dt){const t=t0+AUS;staubUhr(dt);if(t>9.4&&VG.R()<dt*26)staub(-30+VG.rnd(-9,9),LAGE_ZIEH(t)+64,3,.22);e1('satz',t,9.12,()=>VG.sag('Your first fight lasted nine seconds.',3.3));for(let i=0;i<4;i++)e1('z'+i,t,9.3+i*.42,()=>VG.eigen('sand',.35));e1('wurf',t,9.96,()=>VG.eigen('muenze',.3));e1('fang',t,10.46,()=>VG.eigen('tick',.6));e1('gitter',t,10.35,()=>{VG.eigen('gitter',.8);B.wackel=.7;});},malen:t=>geschleiftBild(t+AUS)},
 {id:'hof',len:20-HOFAB,an(){VG.raumLaut('wind',.35,.1);TEIL=[];VG.eigen('schwirr',.9);VG.spiel('effort',.7);},schritt(u,dt){staubUhr(dt);const land=(k,t,x,z,n,r)=>e1(k,u,t,()=>{VG.eigen('stampf',1);VG.spiel('fall',.9);B.wackel=.9;staub(x,z,n,1,r);});
   e1('satz',u,1.92,()=>VG.sag('You kept getting up. It was not talent. It was a habit.',5.3));land('l1',.64,72,2,80,[34,0]);if(u>.64&&u<1.05&&VG.R()<dt*60)staub(W_HELD(u).x+10,VG.rnd(-9,9),4,.45,[20,0]);land('l2',3.84,-26,0,90,[-30,0]);if(u>3.84&&u<4.14&&VG.R()<dt*60)staub(W_HELD(u).x-24,VG.rnd(-9,9),4,.45,[-24,0]);land('l3',7.04,-61,80,80,[0,30]);
   e1('bein',u,3.18,()=>{VG.spiel('tr_keule',1);B.wackel=.45;});e1('hol',u,2.92,()=>VG.eigen('schwirr',.7));e1('au1',u,.72,()=>VG.spiel('painLight',.6));e1('hieb',u,HIEB3,()=>{VG.spiel('blockShield',.9);VG.spiel('tr_keule',.5);B.wackel=.3;});e1('dreh',u,HIEB3+.12,()=>VG.eigen('schwirr',.7));e1('sack',u,TREFF3,()=>{VG.spiel('hitBlunt',1);VG.eigen('stampf',.8);B.wackel=.7;});e1('lach',u,TREFF3+.25,()=>VG.spiel('laugh3',.35));e1('duck',u,8.14,()=>VG.eigen('schwirr',1.1));
   HOFSCHRITTE.forEach((a,i)=>e1('h'+i,u,a,()=>VG.spiel('step',.35)));for(const [i,a] of [2.78,3.06,5.24,5.5,7.62,7.98].entries())e1('f'+i,u,a,()=>VG.spiel('step',.5));},malen:t=>hofBild(t+HOFAB)}]});
VG.EIGEN.kratz3=(A,z,t,v)=>{const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=VG.rauschen(A,.4);f.type='bandpass';f.Q.value=5;f.frequency.setValueAtTime(900,t);f.frequency.linearRampToValueAtTime(1700,t+.16);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.03);g.gain.linearRampToValueAtTime(0,t+.2);s.connect(f);f.connect(g);g.connect(z);s.start(t);};
// Atem im Helm: blechern, dicht am Ohr
VG.EIGEN.atem3=(A,z,t,v)=>{for(const [d,l,f0,f1] of [[0,.34,420,980],[.46,.4,860,340]]){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=VG.rauschen(A,.7);f.type='bandpass';f.Q.value=2.2;f.frequency.setValueAtTime(f0,t+d);f.frequency.linearRampToValueAtTime(f1,t+d+l);g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(v,t+d+l*.45);g.gain.linearRampToValueAtTime(0,t+d+l);s.connect(f);f.connect(g);g.connect(z);s.start(t+d);s.stop(t+d+l+.02);}};
window.VGNEUN={kamera,hofKamera,figuren:()=>FI,held:t=>W_HELD(t),riese:t=>W_RIESE(t),meister:t=>W_MEISTER(t),dummy,ZEIT:{SCHILDHIEB,TRITT,AUS,HOFAB}};
})();
