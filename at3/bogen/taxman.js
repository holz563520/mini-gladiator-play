// WAS DIE DATEI TUT: The Tax Collector, bewegliche Ziele (BOGENTURNIER_FAHRPLAN.md, BS7): Bühne für L4BOGEN (buehne.js), meldet sich als 'taxman' an. Spielt nur ab, was AT3BOGEN.runde('taxman', …) gerechnet hat.
//   Eine Sache zum Hinschauen: die Strohpuppe mit dem Geldsack, die am Seil vom Tor zum Schuppen rattert, fünfmal, jedes Mal schneller (Lampen am Tor = Durchgang).
//   Ein Zeichen, wer vorn liegt: der Münzstapel neben jedem Schützen (ein Treffer = eine Münze fliegt aus dem Sack auf seinen Stapel), der höchste trägt den Wimpel. Eigene: blaue Pfeile, blaues Band am Stapel.
//   Ablauf: alle stehen in einer Reihe und schießen je Durchgang einen Pfeil, während die Puppe vorbeifährt. Was der Pfeil trifft, kommt allein aus aus/x/y (x = Meter vor oder hinter der Puppe, y = Höhe).
//   Vor dem fünften Durchgang kommt der echte Eintreiber durch die Lücke: Glocke, alle Bögen unten, er sieht die Puppe und rennt. Geschossen wird erst wieder, wenn er fort ist. Auf Menschen wird nie geschossen.
//   Ebenen: Publikum hinter der Mauer, Puppe hinter dem Vorhang und hinter dem Schuppen, sonst alles nach der Fußlinie; fliegende Pfeile zuoberst, steckende ragen aus Puppe und Strohballen.
//   Für Tests: K.gold {wer: Treffer}, K.fuehrt [wer], K.sieger, K.gezeigt, K.dauer. Bilder leute/bs7.webp (tools/bs7-figuren.cjs), Texte sprache/bogen-drop-en.json. Notausschalter ?bs=0, ?bs1=0, ?bs7=0.
(function(root){
'use strict';
const B=root.L4BOGEN,D=root.document;if(!B||/[?&]bs7=0(?![0-9])/.test(root.location&&root.location.search||''))return;
const W=B.werk,{R,schatten,text,brett,schild,pfahl,pfeil,leinwand,hs,kl,sanft,halb,zf,zw,eins,warte,O,HZ,SA,BLAU,ROT,GELB}=W;
// ══════ Gemeinsames von BS7 (steht gleich in taxman.js und drop.js, wer zuerst lädt, legt es an) ══════ eigene Bilder und Texte, beim Schließen der letzten Bühne wieder frei.
// Bilder: je Figur eine Datei leute/bs7-<name>.webp, geladen erst, wenn sie gebraucht wird (X.hol, X.brauch), damit die Bühne unter 12 MB bleibt.
const X=B.bs7||(B.bs7=(function(){const SRC=D.currentScript&&D.currentScript.src||'',BAS=SRC.replace(/[^/?#]*([?#].*)?$/,''),V=(SRC.match(/[?&]v=([^&#]+)/)||[])[1]||'',U=u=>BAS+u+(V?'?v='+V:'');
 const S={bilder:{},wartet:{},F:null,TX:null,bereit:null,offen:0,pixel:0,rand:null};let M={};
 S.laden=()=>S.bereit||(S.bereit=Promise.all([B.laden(),fetch(U('leute/bs7.json')).then(r=>r.json()),fetch(U('../sprache/bogen-drop-en.json')).then(r=>r.json())]).then(a=>{S.F=a[1].figuren;S.TX=a[2];return S}).catch(e=>{S.bereit=null;throw e}));
 S.T=(k,o)=>{let v=S.TX;for(const q of k.split('.'))v=v&&v[q];if(v==null)return'';if(typeof v==='string'&&o)for(const q in o)v=v.split('{'+q+'}').join(o[q]);return v};
 S.name=id=>{const n=String(id).replace(/^o:/,'');return S.F&&S.F[n]?n:'nero'};
 // Bild einer Figur holen (Versprechen), prüfen, und alles freigeben, was nicht mehr gebraucht wird (der Eintreiber bleibt bis zum Schließen)
 S.hol=id=>{const n=S.name(id);return S.wartet[n]||(S.wartet[n]=new Promise((ok,no)=>{const i=new Image();i.onload=()=>{if(S.wartet[n]){S.bilder[n]=i;S.pixel+=i.width*i.height}ok(i)};i.onerror=()=>{delete S.wartet[n];no(Error('bs7-'+n))};i.src=U('leute/bs7-'+n+'.webp')}))};
 S.da=id=>!!S.bilder[S.name(id)];
 S.weg=n=>{const i=S.bilder[n];if(i){S.pixel-=i.width*i.height;i.src=''}delete S.bilder[n];delete S.wartet[n]};
 S.brauch=L=>{const N=L.map(S.name);for(const n in S.wartet)if(!N.includes(n)&&n!=='eintreiber')S.weg(n);for(const n of N)S.hol(n).catch(()=>{})};
 S.figur=id=>{const n=S.name(id);if(M[n])return M[n];const P=S.F[n],b=(p,i)=>{const A=P[p];return A[((i|0)%A.length+A.length)%A.length]};
  return M[n]={id:n,n:p=>(P[p]||[]).length,bild:b,mal(g,p,i,x,y,li){const im=S.bilder[n];if(!im)return;const z=b(p,i),a=halb(x),c=halb(y);if(li){g.save();g.translate(a,c);g.scale(-1,1);g.drawImage(im,z[0],z[1],z[2],z[3],-z[4]/2,-z[5]/2,z[2]/2,z[3]/2);g.restore()}else g.drawImage(im,z[0],z[1],z[2],z[3],a-z[4]/2,c-z[5]/2,z[2]/2,z[3]/2)}}};
 S.auf=()=>{S.offen++;if(!S.rand)S.rand=leinwand(64,64,g=>{g.setTransform(1,0,0,1,0,0);g.drawImage(B.wiese(),-180,-130)})};
 S.zu=()=>{if(--S.offen>0)return;S.offen=0;if(S.rand){S.rand.width=S.rand.height=1;S.rand=null}for(const n in S.wartet)S.weg(n);S.bilder={};S.wartet={};S.F=S.TX=null;S.bereit=null;S.pixel=0;M={}};
 // Wiese außerhalb des Platzes (quer, große Fenster)
 S.randMalen=(g,a,b,h)=>{if(!(a.x<0||a.y<0||a.x+a.b>b||a.y+a.h>h))return;for(let x=Math.floor(a.x/64)*64;x<a.x+a.b;x+=64)for(let y=Math.floor(a.y/64)*64;y<a.y+a.h;y+=64)if(x<0||y<0||x+64>b||y+64>h)g.drawImage(S.rand,x,y,64,64)};
 // Leute: Bild nach Haltung, im Ruhen eine kleine Bildfolge
 S.mann=(K,g,a)=>{const p=a.p||a.ruhe,n=a.f.n(p);let i=a.i;if(!a.p){const t=(K.t+a.ph)*(a.gast?1.1:1.6);i=n>2?[0,1,2,3,2,1][(t|0)%6]%n:(t|0)%n}if(!a.ohne)schatten(g,a.x,a.y+1,a.breit||11,3);a.f.mal(g,p,i,a.x,a.y+(a.dy||0),a.li)};
 S.kopf=(a,p,i)=>{const h=a.f.kopf?a.f.kopf(p||a.p||a.ruhe,i||0,a.li):{x:0,y:-46};return[a.x+h.x,a.y+h.y-9]};
 S.stapel=(K,k)=>{const A=S.T(k);if(!Array.isArray(A))return A;const m=K.spruch[k]||(K.spruch[k]=[]);if(!m.length)m.push(...A.map((_,i)=>[zf(),i]).sort((p,q)=>p[0]-q[0]).map(q=>q[1]));return A[m.pop()]};
 S.fackel=(K,g,x,y)=>{const an=W.dunkel(K.stunde);x+=1;y-=26;R(g,x-2.5,y-3,5,4,O);R(g,x-2,y-2.5,4,3,'#6b4826');if(an){const w=Math.sin(K.t*11+x),q=Math.sin(K.t*17+y);R(g,x-2.5,y-7,5,4.5,'#c8501e');R(g,x-1.5+w*.6,y-10,3.5,4,'#e88a2a');R(g,x-1,y-7,2.5,3.5,'#f8d060');R(g,x-.5+w,y-12+q,1.5,3,'#e88a2a');R(g,x-.5,y-5.5,1,2,'#fff6d0')}else{R(g,x-1.5,y-4,3,1.5,'#2a2018');const u=(K.t*.3+x*.1)%1;if(u<.7)R(g,x-.5+Math.sin(u*9)*2,y-5-u*12,1.5,1.5,'rgba(120,112,98,'+(.5-u*.6).toFixed(2)+')')}};
 S.hund=(K,g,H)=>{const f=B.figur('hund');let i=H.p;if(H.geht)i=H.schnell?13+((K.t*9|0)&1):(K.t*8|0)&3;else if(H.p===9)i=9+((K.t*.7|0)&1)+((K.t/4|0)%3===1?2:0);else if(H.p===5)i=5+((K.t*3|0)&1);else if(H.p===15)i=15+((K.t*5|0)&1);f.mal(g,'b',i,H.x,H.y,H.li);if(H.maul){const s=H.li?-1:1;R(g,H.x+s*17-2,H.y-12,4,3,O);R(g,H.x+s*17-1.5,H.y-11.5,3,2,H.maul)}};
 S.kraehe=(K,g,k)=>{const f=B.figur('kraehe');f.mal(g,'b',k.fl?3+((K.t*11|0)%3):k.p,k.x,k.y-(k.h||0),k.li)};
 S.flieg=function*(K,k,x,y){k.fl=1;const x0=k.x,y0=k.y,d=Math.max(.5,Math.hypot(x-x0,y-y0)/130);k.li=x<x0;let u=0;while(u<d){u+=yield;const q=sanft(u/d);k.x=x0+(x-x0)*q;k.y=y0+(y-y0)*q;k.h=Math.sin(q*3.14)*22}k.x=x;k.y=y;k.h=0;k.fl=0};
 S.trab=function*(K,H,x,y,v){const x0=H.x,y0=H.y,d=Math.hypot(x-x0,y-y0)/v;H.li=x<x0;H.geht=1;H.schnell=v>70;let u=0;while(u<d){u+=yield;const q=Math.min(1,u/d);H.x=x0+(x-x0)*q;H.y=y0+(y-y0)*q}H.geht=0;H.schnell=0};
 // Farben der Pfeile: eigene blau, die anderen der Reihe nach
 S.FARBEN=[ROT,GELB,['#5d8a3a','#efe6cf'],['#8a4fa0','#efe6cf'],['#e8e2d0','#6b6e72'],['#d8782a','#3a2616'],['#3a9a90','#efe6cf'],['#a8483a','#e8b43a']];
 S.farben=(L,blau)=>{const F={};let n=0;for(const w of L)F[w]=(blau||[]).includes(w)||String(w).startsWith('m:')?BLAU:S.FARBEN[n++%S.FARBEN.length];return F};
 // Schütze: ziehen (q 0–1), halten, lösen; Nero hat den ganzen Ablauf, die anderen drei Bilder
 S.zieh=(a,q)=>{if(a.f.hat('zieht')){a.p='zieht';a.i=Math.min(9,(sanft(q)*10)|0)}else{a.p='zielt';a.i=Math.min(2,(q*3)|0)}};
 S.halt=(a,t)=>{if(a.f.hat('haelt')){a.p='haelt';a.i=(t*22|0)%3}else{a.p='zielt';a.i=2}};
 S.los=function*(a){if(a.f.hat('los')){a.p='los';let t=0;while(t<.62){t+=yield;a.i=Math.min(7,t/.08|0)}}else{a.p='zielt';a.i=1;yield*warte(.14);a.i=0;yield*warte(.3)}a.p=null;a.i=0};
 S.sehne=a=>{const p=a.f.hat('haelt')?'haelt':'zielt',z=a.f.bild(p,2),s=a.li?-1:1;return z[8]!=null?[a.x+s*(z[8]+8),a.y+z[9]]:[a.x+s*16,a.y-30]};
 return S})());
const T=X.T,FACKELN=[[8,150],[108,116],[170,116],[110,346],[8,262]];
const BR=300,HO=400,TOR=[132,112],ENDE=[146,336],BALLEN=[136,160,184,244,268,292],LUECKE=214,ZEIT=[4,2.86,2.22,1.74,1.33],FLUG=.2,GOLDF=['#f6dc86','#e8bd48','#c9982c','#8a6420'];
const ort=u=>({x:TOR[0]+(ENDE[0]-TOR[0])*u,y:TOR[1]+(ENDE[1]-TOR[1])*u});
const plaetze=n=>{const sp=n>1?Math.min(34,150/(n-1)):0,y0=232-sp*(n-1)/2;return[...Array(n)].map((_,i)=>({x:n>6?(i&1?54:32):(i&1?46:37),y:Math.round(y0+i*sp)}))};

// ══════ Vorgezeichnetes ══════
let PL=null;
function stein(g,x,y,w,h,s){R(g,x,y,w,h,O);for(let j=0;j<h;j+=8)for(let i=((j/8)&1)*-7;i<w;i+=14){const a=Math.max(0,i),b=Math.min(w,i+14)-a,q=hs(i+s,j+3);if(b<=0)continue;R(g,x+a+.5,y+j+.5,b-1,Math.min(7,h-j-.5),['#8f8a7c','#a39e8e','#7d786b','#99947f'][(q*4)|0]);R(g,x+a+.5,y+j+.5,b-1,1,'#bdb8a6');R(g,x+a+.5,y+j+Math.min(6.5,h-j-1),b-1,1,'#646055');if(q>.6)R(g,x+a+2+q*5,y+j+3,3,.5,'#646055')}}
function ballen(){return leinwand(26,40,g=>{schatten(g,13,38,13,2.5);for(let r=0;r<3;r++){const y=3+r*11.5,d=r===1?1:0;R(g,1+d,y,22,12,O);for(let j=0;j<11;j++)for(let i=0;i<21;i+=1.5)R(g,1.5+d+i,y+.5+j,1.5,1,['#e2c56a','#c9a24a','#f0d98a','#a47d34'][(hs(i*2+r*9,j)*4)|0]);R(g,7+d,y+.5,1,11,'#7a5a2c');R(g,16+d,y+.5,1,11,'#7a5a2c');R(g,1.5+d,y+10.5,21,1,'#8a6a2c')}for(let i=0;i<9;i++)R(g,hs(i,7)*24,35+hs(i,8)*4,3,.5,'#e2c56a')})}
// Die Puppe: Rolle, Kreuz, Sackkopf mit der Mütze des Eintreibers, Strohbauch mit Geldsack. k = Pendeln -1, 0, 1. Fußpunkt (20, 50)
function puppe(k){return leinwand(40,54,g=>{const x=20+k*1.5,q=k*.5;R(g,17.5,0,6,6,O);R(g,18,.5,5,5,'#8f979d');R(g,19.5,2,2,2,'#3a3a3a');R(g,18,.5,5,1,'#dfe5ea');R(g,19.5+q*.5,5,2,6,O);R(g,20+q*.5,5,1,6,'#e8dcb4');
  R(g,x-1.5,10,4,36,O);R(g,x-1,10,3,36,HZ[1]);R(g,x-1,10,1,36,HZ[0]);R(g,x-13,21+q,27,4,O);R(g,x-12.5,21.5+q,26,3,HZ[1]);R(g,x-12.5,21.5+q,26,1,HZ[0]);
  for(const s of[-1,1])for(let i=0;i<7;i++)R(g,x+s*(11+i%3)-1,19+q+i*1.4,2.5,1.5,['#e2c56a','#c9a24a','#f0d98a'][i%3]);
  // Bauch
  R(g,x-8.5,23+q,18,21,O);for(let j=0;j<20;j++){R(g,x-8,23.5+q+j,17,1,j%4===3?'#8a6a3a':'#a88850');R(g,x-8,23.5+q+j,4,1,'#c2a266');R(g,x+6,23.5+q+j,3,1,'#7d6036')}for(let i=0;i<22;i++)R(g,x-7+hs(i,5)*14,24+q+hs(i,6)*19,1,.5,'#6a4f28');
  // Beine aus Stroh
  for(const s of[-4,3])for(let i=0;i<8;i++)R(g,x+s+(i%2)-k*(i*.35),43+q+i,3,1.5,['#e2c56a','#c9a24a','#a47d34'][i%3]);
  // Geldsack vor dem Bauch
  R(g,x-7,28+q,12,13,O);R(g,x-6.5,28.5+q,11,12,'#b9953f');R(g,x-6.5,28.5+q,4,12,'#d8b860');R(g,x+1.5,28.5+q,3,12,'#8a6a24');R(g,x-5,26+q,8,3,O);R(g,x-4.5,26.5+q,7,2,'#7a5a1c');R(g,x-3,32+q,4,5,'#6a4a12');R(g,x-2.5,32.5+q,3,1,'#f0d470');R(g,x-2.5,34+q,1,2,'#f0d470');R(g,x-.5,34+q,1,2,'#f0d470');R(g,x-2.5,36+q,3,.5,'#f0d470');
  // Kopf
  const X0=x+k,Y=15;R(g,X0-7,Y-6,14,14,O);for(let j=0;j<13;j++){R(g,X0-6.5,Y-5.5+j,13,1,j%5===4?'#b99a5c':'#d9c083');R(g,X0-6.5,Y-5.5+j,2.5,1,'#ecd9a4');R(g,X0+4,Y-5.5+j,2.5,1,'#b3965a')}
  R(g,X0-4,Y-1,3,3,O);R(g,X0-3.5,Y-.5,1,1,'#f0d470');R(g,X0+1.5,Y-1,3,3,O);R(g,X0+2,Y-.5,1,1,'#f0d470');R(g,X0-3.5,Y+4,7.5,2,O);for(let i=0;i<4;i++)R(g,X0-3+i*1.8,Y+4.5,1,1,'#efe2b0');R(g,X0-5,Y-3,3.5,.5,O);R(g,X0+2,Y-3,3.5,.5,O);
  R(g,X0-9,Y-8.5,18,4,O);R(g,X0-8.5,Y-8,17,2.5,'#5a3f7a');R(g,X0-8.5,Y-8,17,.5,'#8a6ab0');R(g,X0-6.5,Y-13,13,6,O);R(g,X0-6,Y-12.5,12,4.5,'#6d4f92');R(g,X0-6,Y-12.5,4,4.5,'#8a6ab0');R(g,X0-6,Y-8.5,12,1,'#d8b04a');R(g,X0-2,Y-11.5,3.5,3.5,O);R(g,X0-1.5,Y-11,2.5,2.5,'#f0cc5a');
  for(let i=0;i<6;i++)R(g,X0-7+i*2.6,Y+7+(i%2),2,2,['#e2c56a','#f0d98a','#c9a24a'][i%3])})}
function schuppen(){return leinwand(70,86,g=>{schatten(g,35,84,34,3.5);R(g,5,38,60,45,O);for(let i=0;i<10;i++){const x=6+i*5.8;R(g,x,39,5.4,43,HZ[1+(i%3?0:1)]);R(g,x,39,1,43,HZ[0]);R(g,x+4.4,39,1,43,HZ[2]);for(let k=0;k<5;k++)R(g,x+1.5+hs(k,i)*2,42+k*8+hs(i,k+3)*4,.5,3.5,HZ[3])}
  R(g,5,52,60,2.5,HZ[3]);for(let i=0;i<8;i++)R(g,9+i*7.4,52.5,1,1,'#c9ccd0');for(let i=0;i<10;i++)for(let k=0;k<6;k++)R(g,6+i*5.8+hs(k,i+40)*4,76+hs(k,i+43)*6,1.5,1,['#5f7d33','#4d6b2a','#7f9c46'][k%3]);
  // Fenster mit Laden und Katze
  R(g,47,56,16,14,O);R(g,48,57,14,12,'#1d150d');R(g,48,57,6,12,HZ[2]);R(g,48,57,6,1,HZ[0]);R(g,51,62,1,1,'#c9ccd0');R(g,56,62,4,7,'#2a2622');R(g,56.5,61,1,1.5,'#2a2622');R(g,59,61,1,1.5,'#2a2622');R(g,57,64,.5,.5,'#e8b43a');R(g,59,64,.5,.5,'#e8b43a');
  // Strohdach, ausgefranst
  for(let y=0;y<34;y++){const b=18+y*.56,F=y<3?0:y>27?2:1;R(g,35-b-.5,6+y,2*b+1,1,O);for(let x=-b;x<b;x+=1){const n=hs((x*2)|0,y+17);R(g,35+x,6+y,1,1,n>.9?'#8a6a2c':F===0?'#f0d98a':F===2?'#a47d34':(y%5===4?'#b08a3c':n>.5?'#d8b85a':'#c9a24a'))}}
  for(let i=0;i<22;i++){const x=-1+i*3.3,h=2+hs(i,12)*5;if(i===15||i===16)continue;R(g,x,39.5,2.5,h+.5,O);R(g,x+.5,40,1.5,h-.5,i%3?'#a47d34':'#c9a24a')}
  R(g,50,14,9,7,'#8f6a30');R(g,50,14,9,1,'#6a4a1c');for(let i=0;i<4;i++)R(g,51+i*2,13,.5,2,'#efe6cf');   /* Flicken */pfeil(g,22,22,1.1,12,{st:1,f:GELB});pfeil(g,27,25,1.25,11,{st:1,f:ROT});
  // Pfosten für das Seil
  R(g,33.5,0,4,10,O);R(g,34,.5,3,9.5,HZ[1]);R(g,34,.5,1,9.5,HZ[0]);R(g,32,1,7,2.5,O);R(g,32.5,1.5,6,1.5,'#8f979d');
  schild(g,[T('taxman.schild.schuppen')],26,57);schild(g,[T('taxman.schild.schuppen2')],25,70,{g:'#c9b98a'})})}
function mauer(){return leinwand(BR,66,g=>{g.translate(0,-50);const gx=TOR[0];
  for(const[a,b]of[[0,gx-15],[gx+15,BR]]){R(g,a,73,b-a,5.5,O);for(let x=a;x<b;x+=9){R(g,x+.5,73.5,8,4,hs(x,1)>.5?'#b3ae9c':'#a39e8e');R(g,x+.5,73.5,8,1,'#cfcab6')}stein(g,a,78,b-a,34,a);
   for(let i=0;i<50;i++){const x=a+hs(i,a+2)*(b-a);R(g,x,105+hs(i,3)*7,2,1,['#5f7d33','#4d6b2a','#7f9c46'][i%3])}for(let i=0;i<9;i++){const x=a+6+hs(i,a+9)*(b-a-12);for(let k=0;k<6;k++)R(g,x+hs(k,i)*1.5,79+k*2.5,1,2,k<3?'#5c584e':'#6f6a5e')}}
  // Torpfosten mit Querbalken, daran hängt das Seil
  for(const x of[gx-18,gx+14]){R(g,x-.5,52,5,61,O);R(g,x,52.5,4,60,HZ[1]);R(g,x,52.5,1,60,HZ[0]);R(g,x+3,52.5,1,60,HZ[2]);for(let i=0;i<8;i++)R(g,x+1.5,56+i*7+hs(i,x)*3,.5,3,HZ[3])}
  R(g,gx-21,54,42,5.5,O);R(g,gx-20.5,54.5,41,2,HZ[0]);R(g,gx-20.5,56.5,41,2.5,HZ[2]);for(let i=0;i<7;i++)R(g,gx-18+i*5.5+hs(i,4)*2,55.5,3,.5,HZ[1]);R(g,gx-2,57,4,4,O);R(g,gx-1.5,57.5,3,3,'#8f979d');
  // Anschläge und Kram an der Mauer
  brett(g,20,80,34,29,[T('taxman.schild.steckbrief')],{g:'#e6dcc0'});R(g,30.5,95.5,13,11,O);R(g,31,96,12,10,'#d9c083');R(g,29,94,16,2.5,'#5a3f7a');R(g,32,91.5,10,3,'#6d4f92');R(g,36,92,2,2,'#f0cc5a');R(g,34,99,2,2,O);R(g,38,99,2,2,O);R(g,34,103,6,1,O);
  schild(g,[T('taxman.schild.ziel')],84,86,{g:'#c9b98a'});pfeil(g,98,106,1.3,10,{st:1,f:ROT});
  schild(g,[T('taxman.schild.tempo')],gx+34,96,{g:'#a5342a',hell:'#d8604c',dunkel:'#7a201a',f:'#f6dcb0'});
  for(let i=0;i<5;i++){const x=gx+24+i*8;R(g,x-.5,80,1,3,'#3a3a3a');R(g,x-2.5,83,5,7,O);R(g,x-2,83.5,4,6,'#4a4a48');R(g,x-1.5,84.5,3,4,'#2a2622')}
  schild(g,T('taxman.schild.amt'),250,84);R(g,196,96,8,12,O);R(g,196.5,96.5,7,11,'#6b4826');R(g,198,99,4,6,'#1d150d');   /* Mauseloch, Briefschlitz */
  for(let i=0;i<7;i++)R(g,150+hs(i,31)*40,80+hs(i,32)*26,2,2,i%2?'#a5302a':'#c8463a');   /* Tomaten von gestern */
  g.translate(0,0)})}
function platz(){return leinwand(BR,HO,g=>{const wi=B.wiese();g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(wi,-140,0);g.translate(0,1440);g.scale(1,-1);g.drawImage(wi,-140,0);g.restore();
  // Hof: festgetretener Sand, vier Töne, ausgefranst; Schleifspur unter dem Seil
  for(let x=10;x<206;x++){const a=108+Math.round(2*Math.sin(x/17)+3*hs(x>>2,1)),b=344+Math.round(4*Math.sin(x/23+1)+6*hs(x>>2,9))-(x<24?(24-x)*3:0)-(x>194?(x-194)*4:0);for(let y=a;y<b;y++){const n=hs(x,y+77),m=hs(x>>3,(y>>2)+1),u=(y-112)/224,lx=132+14*u,sp=Math.abs(x-lx)<5;g.fillStyle=sp?(n>.6?'#a98348':'#b08c52'):SA[m>.72?0:m>.42?1:m>.16?2:3];if(n>.965)g.fillStyle='#e4c78f';if(n<.02)g.fillStyle='#8d8878';g.fillRect(x,y,1,1)}}
  for(let i=0;i<150;i++){const x=14+hs(i,21)*186,y=116+hs(i,22)*220;R(g,x,y,3,1,SA[3]);R(g,x+1,y+1,3,.5,'#e4c78f')}
  // Weg durch die Lücke nach rechts
  for(let x=196;x<BR;x++){const m=LUECKE+Math.sin(x/21)*3;for(let y=m-11-hs(x>>1,3)*3;y<m+11+hs(x>>1,4)*3;y++){const n=hs(x,y);g.fillStyle=n>.7?SA[1]:n>.3?SA[2]:SA[3];g.fillRect(x,y|0,1,1)}}
  for(let i=0;i<26;i++){const x=200+hs(i,61)*96,y=LUECKE-8+hs(i,62)*16;R(g,x,y,3,2,O);R(g,x+.5,y+.5,2,1,['#a39e8e','#8f8a7c','#bdb8a6'][i%3])}
  // zertretenes Gras an den Rändern
  for(let i=0;i<420;i++){const s=i%4,x=s===0?4+hs(i,1)*14:s===1?200+hs(i,1)*14:10+hs(i,1)*200,y=s<2?112+hs(i,2)*230:s===2?340+hs(i,2)*12:102+hs(i,2)*8;R(g,x,y,1.5+hs(i,3)*3,.5,['#a08a4a','#8a7a3f','#b59a5c','#6f6a34'][i&3])}
  // Standlinie der Schützen: Kreide und Fußspuren
  for(let y=150;y<314;y+=3)if(hs(y,5)>.25)R(g,58+hs(y,6),y,.5,2,'#f0e6cc');for(let i=0;i<40;i++){const x=24+hs(i,31)*30,y=150+hs(i,32)*160;R(g,x,y,4,1.5,'#a98348');R(g,x+.5,y+1.5,3,.5,'#dcc08a')}
  // verlorene Münzen, zerbrochene Pfeile, alte Tomaten entlang der Bahn
  for(let i=0;i<34;i++){const u=hs(i,71),x=132+14*u+(hs(i,72)-.5)*26,y=118+u*214;R(g,x-.5,y-.5,3,2,'#6a4a12');R(g,x,y,2,1,GOLDF[i%3])}
  [[104,132,.4],[166,170,2.6],[96,262,1.1],[160,300,2.2],[120,200,.2]].forEach((q,i)=>pfeil(g,q[0],q[1],q[2],8,{st:1,f:i&1?GELB:ROT}));
  for(let i=0;i<8;i++){const x=110+hs(i,81)*60,y=114+hs(i,82)*16;R(g,x,y,3,1.5,'#a5302a');R(g,x+2,y+1.5,2,.5,'#c8463a')}
  // Kreidestriche quer über die Bahn, Radspuren vom Karren, Köcherfass, Schubkarre mit Ersatzstroh
  for(const y of[150,226,302])for(let x=112;x<170;x+=3)if(hs(x,y)>.3)R(g,x,y+hs(x,y+1)*1.5,2,.5,'#f0e6cc');
  for(const d of[0,9])for(let y=118;y<336;y+=2)if(hs(y,d+3)>.35)R(g,84+d+Math.sin(y/31)*4,y,1.5,2,'#a98348');
  {const x=64,y=142;schatten(g,x,y+1,7,2.5);R(g,x-6,y-15,12,16,O);for(let i=0;i<3;i++){R(g,x-5.5+i*3.7,y-14.5,3.5,15,HZ[1+(i&1)]);R(g,x-5.5+i*3.7,y-14.5,.5,15,HZ[0])}R(g,x-6,y-11,12,1.5,'#55585e');R(g,x-6,y-4,12,1.5,'#55585e');for(let i=0;i<5;i++){R(g,x-4+i*2,y-23+(i*3%4),.5,9,'#d2ab72');R(g,x-5+i*2,y-25+(i*3%4),2.5,3,i&1?'#c23a2a':'#efe6cf')}}
  {const x=160,y=132;schatten(g,x,y+1,11,2.5);R(g,x-10,y-10,20,8,O);R(g,x-9.5,y-9.5,19,7,HZ[1]);R(g,x-9.5,y-9.5,19,1,HZ[0]);R(g,x-9.5,y-4,19,1.5,HZ[3]);for(let i=0;i<16;i++)R(g,x-9+hs(i,5)*17,y-14+hs(i,6)*5,3,1,['#e2c56a','#c9a24a','#f0d98a'][i%3]);R(g,x+9,y-6,7,1.5,O);R(g,x+9,y-5.5,6.5,.5,HZ[0]);for(let j=-3;j<=3;j+=.5){const w=Math.sqrt(10-j*j);R(g,x-12-w,y-2+j,2*w,.5,j*j<3?'#2a1a0e':HZ[2])}}
  for(let i=0;i<40;i++)R(g,150+hs(i,131)*26,118+hs(i,132)*200,3,.5,['#e2c56a','#c9a24a','#a47d34'][i%3]);
  // Schatten und Stroh unter den Ballen
  for(const y of BALLEN){schatten(g,188,y,14,3);for(let i=0;i<12;i++)R(g,172+hs(i,y)*30,y-2+hs(i,y+1)*6,3,.5,['#e2c56a','#c9a24a','#a47d34'][i%3])}
  // Amtshäuschen rechts am Weg (nur quer zu sehen): Zelt mit Kasse
  {const x=248,y=190;schatten(g,x,y+1,26,4);for(let j=0;j<26;j++){const b=6+j*.8;R(g,x-b-.5,y-52+j,2*b+1,1,O);for(let i=-b;i<b;i++)R(g,x+i,y-52+j,1,1,(Math.floor((i+40)/5)&1)?(hs(i,j)>.9?'#4a3366':'#6d4f92'):(hs(i,j)>.9?'#c9b98c':'#efe6cf'))}
   R(g,x-25,y-26,50,26,O);for(let i=0;i<12;i++){R(g,x-24.5+i*4.1,y-25.5,3.7,25,i&1?'#8a6a3a':'#a07c46');R(g,x-24.5+i*4.1,y-25.5,.5,25,'#b99a5c')}R(g,x-12,y-22,24,13,O);R(g,x-11.5,y-21.5,23,12,'#1d150d');for(let i=0;i<5;i++)R(g,x-10+i*4.5,y-21.5,1,12,'#55585e');
   schild(g,[T('taxman.schild.zurueck')],x,y-8);R(g,x-3,y-56,6,5,O);R(g,x-2.5,y-55.5,5,4,'#f0cc5a')}
  // Reservepuppen auf Stangen, Tomatenkiste, Eimer, Stiefel
  for(let i=0;i<3;i++){const x=226+i*14,y=262+(i&1)*5;schatten(g,x,y+1,5,1.5);pfahl(g,x-1,y,20+i*3,2);const Y=y-24-i*3;R(g,x-5,Y-5,10,10,O);R(g,x-4.5,Y-4.5,9,9,'#d9c083');R(g,x-4.5,Y-4.5,2,9,'#ecd9a4');R(g,x-3,Y-1,2,2,O);R(g,x+1,Y-1,2,2,O);R(g,x-2.5,Y+2.5,5,1,O);R(g,x-6,Y-6.5,12,2.5,i===1?'#8a6ab0':'#5a3f7a');R(g,x-4,Y-9,8,3,'#6d4f92')}
  schild(g,[T('taxman.schild.ersatz')],240,272);
  {const x=14,y=128;schatten(g,x+7,y+1,9,2.5);R(g,x-1,y-9,17,10,O);for(let i=0;i<4;i++){R(g,x,y-8+i*2.2,15,2,HZ[1+(i&1)])}for(let i=0;i<7;i++){R(g,x+hs(i,3)*11,y-12+hs(i,4)*3,4,3.5,O);R(g,x+.5+hs(i,3)*11,y-11.5+hs(i,4)*3,3,2.5,i%3?'#c22a24':'#d8463a')}}
  {const x=88,y=126;schatten(g,x,y+1,5,2);R(g,x-4,y-8,8,9,O);R(g,x-3.5,y-7.5,7,8,'#8f979d');R(g,x-3.5,y-7.5,2,8,'#c9ccd0');R(g,x-3.5,y-6,7,1,'#55585e');R(g,x-3,y-8.5,6,1.5,'#f3ead0')}
  {const x=206,y=338;R(g,x-3,y-8,6,8,O);R(g,x-2.5,y-7.5,5,7.5,'#5a3a20');R(g,x-3,y-1.5,10,2.5,O);R(g,x-2.5,y-1,9,1.5,'#6b4826')}
  for(let i=0;i<200;i++){const x=hs(i,51)*BR,y=350+hs(i,52)*48;R(g,x,y,.5,2.5,i%2?'#4d6b2a':'#7f9c46');R(g,x+1,y+.5,.5,2,'#5f7d33')}
  for(const[x0,x1]of[[4,112],[152,296]]){const b=x1-x0;for(let i=0;i<=b;i+=1)R(g,x0+i,20+Math.sin(i/b*3.14)*9,1,.5,'#e8dcb4');pfahl(g,x0-1,34,22,2);pfahl(g,x1-1,34,22,2)}for(const f of FACKELN)pfahl(g,f[0],f[1],26,2);
  schild(g,[T('taxman.schild.titel')],132,36,{g:'#5d3f7a',hell:'#8a6ab0',dunkel:'#3a2650',f:'#f6dc86'});
  pfahl(g,31,338,14,2);schild(g,[T('taxman.schild.fehl')],32,318)})}
// Tisch des Preisrichters mit Kasse und Rechenbrett
const JX=70,JY=380;
function tisch(){return leinwand(60,34,g=>{const x=30,y=32;schatten(g,x,y,27,3);R(g,x-27,y-20,54,5,O);R(g,x-26.5,y-19.5,53,2,HZ[0]);R(g,x-26.5,y-17.5,53,2,HZ[2]);for(let i=0;i<13;i++){R(g,x-25+i*3.9,y-15,3.9,14,i&1?'#6d4f92':'#5a3f7a');R(g,x-25+i*3.9,y-15,.5,14,i&1?'#8a6ab0':'#4a3366')}for(let i=0;i<13;i++)R(g,x-25+i*3.9,y-1.5-(i%2),3.9,1.5,'#d8b04a');
  R(g,x-22,y-27,13,8,O);R(g,x-21.5,y-26.5,12,7,'#8a6a3a');for(let r=0;r<3;r++){R(g,x-21,y-25+r*2.2,11,.5,'#3a2616');for(let i=0;i<4;i++)R(g,x-20+((i*3+r*2)%9),y-25.6+r*2.2,1.5,1.5,i&1?'#c22a24':'#f0cc5a')}
  R(g,x+8,y-28,12,9,O);R(g,x+8.5,y-27.5,11,8,'#55585e');R(g,x+8.5,y-27.5,11,1.5,'#8f979d');R(g,x+12.5,y-24,3,3,'#f0cc5a');for(let i=0;i<4;i++){R(g,x-2+i*.4,y-21.5-i*1.5,4,1.5,'#6a4a12');R(g,x-1.5+i*.4,y-21.5-i*1.5,3,1,GOLDF[i&1])}})}
function stumpf(F){return leinwand(20,6,g=>pfeil(g,19,3,0,13,{st:1,f:F}))}
function muenze(g,x,y){R(g,x-2.5,y-1,5,2.5,'#6a4a12');R(g,x-2,y-1,4,1.5,'#e8bd48');R(g,x-2,y-1,4,.5,'#f6dc86');R(g,x-1,y-.5,1,.5,'#fff2b0')}

// ══════ Aufbau ══════
function bau(K){K.welt={b:BR,h:HO};K.stunde=K.vor.stunde!=null?K.vor.stunde:K.vor.opt&&K.vor.opt.stunde!=null?K.vor.opt.stunde:12;K.sch=[];K.gold={};K.fuehrt=[];K.sieger=null;K.gezeigt=0;K.spruch={};K.fertig7=false;K.sieh(98,200,2,true);X.laden().then(()=>{if(!K.zu)aufbau(K)}).catch(()=>{})}
function aufbau(K){X.auf();if(!PL)PL={platz:platz(),mauer:mauer(),schuppen:schuppen(),tisch:tisch(),ballen:ballen(),puppe:[-1,0,1].map(puppe),stumpf:new Map,n:0};PL.n++;K.fertig7=true;
 const L=K.leute={},neu=(n,f,x,y,o)=>L[n]=Object.assign({n,f:B.figur(f),x,y,p:null,i:0,ph:zf()*9,li:false,ruhe:'steht'},o);
 [['v0',14],['v3',38],['v6',62],['v1',88],['v8',168],['v2',194],['v4',220],['v1',246],['v6',272]].forEach((q,i)=>neu('g'+i,q[0],q[1],101+(i%2)*2,{gast:1,li:i>3,ohne:1}));
 neu('richter','richter',JX+2,JY-9,{ohne:1});X.hol('eintreiber').catch(()=>{});K.amt={f:X.figur('eintreiber'),x:330,y:LUECKE,p:null,i:0,ph:0,li:true,ruhe:'steht',weg:1,breit:13};
 K.pp={u:-.07,wank:0,pf:[],loch:0,fleck:[],dreh:0};K.wand=[];K.flug=[];K.fliegt=[];K.lampe=0;K.glocke=0;K.vorhang=0;K.fahne=0;K.gang=0;K.buch=null;K.haufen=[];
 K.hund={x:104,y:366,p:9,li:false,geht:0};K.kr=[{x:158,y:300,p:0,li:true,h:0},{x:262,y:136,p:0,li:false,h:0}];K.maus=null;
 for(const f of FACKELN)K.licht.push({x:f[0]+1,y:f[1]-30,r:116});K.licht.push({x:TOR[0],y:70,r:70,an:()=>K.lampe>0});K.licht.push(K.ppLicht={x:TOR[0],y:90,r:76,an:()=>K.pp.u>-.02&&K.pp.u<1.04});
 K.regie=W.regie(K,SZENEN,{erst:2});stellAuf(K,K.vor.runde?[...new Set(K.vor.runde.schuesse.map(e=>e.wer))].concat(K.vor.runde.platz).filter((w,i,A)=>A.indexOf(w)===i):['m:12','o:witwe','o:merula','o:gallus','o:diener'],K.vor.opt&&K.vor.opt.blau)}
function stellAuf(K,wer,blau){const P=plaetze(wer.length),F=X.farben(wer,blau);K.sch=wer.map((w,i)=>({n:'s'+i,wer:w,f:B.figur(w),x:P[i].x,y:P[i].y,p:null,i:0,ph:zf()*9,li:false,ruhe:'bereit',farbe:F[w],eigen:F[w]===BLAU,zeig:0,breit:B.figur(w).id==='merula'?14:11}));K.gold={};for(const s of K.sch)K.gold[s.wer]=0;K.treffer={};fuehrung(K)}
// Wer vorn liegt: Treffer, dann der letzte Durchgang, dann der davor (wie AT3BOGEN)
function fuehrung(K){let b=null;const k=s=>{const a=K.treffer[s.wer]||[];return[a.reduce((p,q)=>p+q,0)].concat(a.slice().reverse())},vgl=(a,b)=>{for(let i=0;i<Math.max(a.length,b.length);i++)if((a[i]||0)!==(b[i]||0))return(a[i]||0)-(b[i]||0);return 0};
 for(const s of K.sch){const q=k(s);if(!b||vgl(q,b)>0)b=q}K.fuehrt=b&&b[0]>0?K.sch.filter(s=>vgl(k(s),b)===0).map(s=>s.wer):[];if(K.fuehrt.length===K.sch.length&&K.sch.length>1&&!K.sieger)K.fuehrt=[]}
const stumpfBild=F=>{const k=F.join();let c=PL.stumpf.get(k);if(!c){c=stumpf(F);PL.stumpf.set(k,c)}return c};
const gaeste=(K,p,s)=>{for(const n in K.leute){const a=K.leute[n];if(!a.gast)continue;a.p=p;a.i=(zf()*3)|0;a.bis=K.t+s+zf()*.5;a.takt=p==='jubel'?.17+zf()*.08:0}};
const spricht=(K,a,k,o)=>{if(a)K.sag(a.n||k,X.stapel(K,'taxman.spricht.'+k),()=>X.kopf(a),0,o)};

// ══════ Malen ══════
function puppeMalen(K,g){const p=K.pp,o=ort(p.u),w=p.wank*Math.sin(K.t*17),k=w>.45?2:w<-.45?0:1,x=o.x+w*1.2,y=o.y-4;schatten(g,o.x,o.y+2,9,2.5,.28);g.drawImage(PL.puppe[k],halb(x-20),halb(y-50),40,54);
 for(const f of p.fleck){R(g,x+f[0]-1.5,y+f[1]-1,3.5,3,'#a5302a');R(g,x+f[0]-.5,y+f[1]+1.5,1,2,'#c8463a')}
 for(let i=0;i<Math.min(6,p.loch);i++){const a=x-5+(i*5)%9,b=y-21+(i*7)%10;R(g,a,b,2,2,'#2a1a0e');R(g,a+.5,b+2,1,1.5,'#f0d470')}
 for(const q of p.pf)g.drawImage(stumpfBild(q.f),halb(x+q.dx-19),halb(y+q.dy-3),20,6);
 {const an=W.dunkel(K.stunde);R(g,x+5,y-50,4,6,O);R(g,x+5.5,y-49.5,3,5,an?'#f8d060':'#4a4a48');if(an)R(g,x+6,y-48.5,2,2.5,'#fff6d0');R(g,x+5.5,y-50.5,3,1,'#8a8d92')}}
function seil(K,g){const o=ort(K.pp.u),a=[TOR[0],58],m=[o.x+K.pp.wank*Math.sin(K.t*17)*.6,o.y-54],b=[ENDE[0]+.5,297];for(const[p,q]of[[a,m],[m,b]]){const n=Math.max(2,Math.abs(q[1]-p[1])/5|0);for(let i=0;i<n;i++){const u=i/n;R(g,p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u+Math.sin(u*3.14)*2,1,5.5,i&1?'#e8dcb4':'#b9a884')}}}
function stapelMalen(K,g,s){const x=s.x+19,y=s.y+3,n=K.gold[s.wer]||0;schatten(g,x,y+1,5,1.5,.25);R(g,x-4.5,y-2,9,3.5,O);R(g,x-4,y-1.5,8,2.5,s.eigen?BLAU[0]:'#8a6a3a');R(g,x-4,y-1.5,8,.5,s.eigen?BLAU[1]:'#b99a5c');
 for(let i=0;i<n;i++)muenze(g,x+((i*3)%2?.5:-.5),y-3-i*2.5);if(n&&((K.t*2+s.y)%3<.3))R(g,x-1,y-4-n*2.5,1,1,'#fff');
 if(K.fuehrt.includes(s.wer)){const Y=y-6-n*2.5,f=Math.sin(K.t*6+s.y)>0?1:0;R(g,x-.5,Y-10,1.5,11,O);R(g,x,Y-10,.5,11,'#d8d2c0');R(g,x+.5,Y-10.5,7.5,6,O);R(g,x+1,Y-10,6+f,2.5,'#f0cc5a');R(g,x+1,Y-7.5,5-f,2,'#d8a02a');if(K.sieger===s.wer)for(let i=0;i<3;i++){const a=K.t*4+i*2.1;R(g,x+Math.cos(a)*8,Y-6+Math.sin(a)*5,1,1,'#fff6d0')}}}
function mal(K,g){X.randMalen&&X.rand&&X.randMalen(g,K.aus,BR,HO);if(!K.fertig7)return;g.drawImage(PL.platz,0,0,BR,HO);const L=K.leute,p=K.pp,o=ort(p.u);
 // Wimpelkette oben
 if(K.aus.y<50)for(const[x0,x1]of[[4,112],[152,296]]){const b=x1-x0;for(let i=1;i<13;i+=1){const u=i/13,x=x0+u*b,y=20.5+Math.sin(u*3.14)*9,s=Math.sin(K.t*2.4+i)*1.2,F=[['#6d4f92','#4a3366'],['#d8b04a','#a88030'],['#b23c2a','#8a2a1e']][i%3];for(let j=0;j<3;j++)R(g,x-2.5+j*.8+s*j*.28,y+j*2,5-j*1.6,2,F[j>1?1:0])}}
 for(const n in L)if(L[n].gast)X.mann(K,g,L[n]);
 // Tor: dunkel, Puppe dahinter, Vorhang, dann die Mauer
 R(g,TOR[0]-14,60,28,52,'#17110c');if(o.y<TOR[1]){g.save();g.beginPath();g.rect(TOR[0]-14,60,28,52);g.clip();seil(K,g);puppeMalen(K,g);g.restore()}
 {const v=K.vorhang,s=Math.sin(K.t*2)*.6;for(const d of[-1,1]){const b=14-v*9,x=d<0?TOR[0]-14:TOR[0]+14-b;for(let i=0;i<b;i++){const q=Math.floor(i/2.3+(d<0?0:1))&1;R(g,x+i,60,1,51+(q?1.5:0)+s*(i%3?0:1),q?'#93303b':'#7e2430')}R(g,d<0?x+b-.5:x-.5,60,1,52,'#4e1219')}}
 g.drawImage(PL.mauer,0,50,BR,66);
 // Lampen: so viele brennen, wie Durchgänge begonnen haben; Glocke
 for(let i=0;i<K.lampe;i++){const x=TOR[0]+24+i*8,f=Math.sin(K.t*13+i)>.2?1:0;R(g,x-1.5,84.5,3,4,'#f8d060');R(g,x-1,85+f*.5,2,2,'#fff6d0');R(g,x-.5,83-f,1,1.5,'#e88a2a')}
 {const x=TOR[0]-26,w=K.glocke>0?Math.sin(K.t*26)*2.4*Math.min(1,K.glocke):Math.sin(K.t*1.3)*.3;R(g,x-.5,74,1,5,'#3a3a3a');R(g,x-3+w,78.5,6.5,6.5,O);R(g,x-2.5+w,79,5.5,5,'#c9982c');R(g,x-2.5+w,79,2,5,'#f0cc5a');R(g,x-.5+w*1.6,84.5,1.5,2,'#3a3a3a');if(K.glocke>0)for(let i=0;i<3;i++){const r=6+((K.t*18+i*4)%12);R(g,x-r,80,1,1.5,'#fff6d0');R(g,x+r,80,1,1.5,'#fff6d0')}}
 // alles, was steht, nach der Fußlinie
 const S=[];for(const y of BALLEN)S.push([y,()=>g.drawImage(PL.ballen,175,y-38,26,40)]);for(const q of K.wand)S.push([q.fy+.2,()=>g.drawImage(stumpfBild(q.f),halb(q.x-19),halb(q.y-3),20,6)]);
 for(const s of K.sch){S.push([s.y,()=>X.mann(K,g,s)]);S.push([s.y+3.1,()=>stapelMalen(K,g,s)])}
 if(o.y>=TOR[1])S.push([o.y,()=>{puppeMalen(K,g);seil(K,g)}]);S.push([380,()=>g.drawImage(PL.schuppen,111,296,70,86)]);S.push([JY-10,()=>X.mann(K,g,L.richter)]);S.push([JY,()=>{g.drawImage(PL.tisch,JX-30,JY-32,60,34);if(K.fahne>0){const h=K.fahne*20;R(g,JX+21,JY-22-h,1.5,h+4,O);R(g,JX+22.5,JY-22-h,9,6,O);R(g,JX+23,JY-21.5-h,8,5,'#c22a24');R(g,JX+23,JY-21.5-h,8,1,'#f07a60')}}]);
 const A=K.amt;if(!A.weg)S.push([A.y,()=>X.mann(K,g,A)]);if(K.buch)S.push([K.buch[1],()=>{const[x,y]=K.buch;R(g,x-4,y-3,9,4.5,O);R(g,x-3.5,y-2.5,8,2,'#6d4f92');R(g,x-3.5,y-.5,8,1.5,'#efe6cf');R(g,x-1,y-2.5,1,2,'#d8b04a')}]);
 const H=K.hund;S.push([H.y,()=>X.hund(K,g,H)]);for(const k of K.kr)S.push([k.fl?k.y+30:k.y,()=>X.kraehe(K,g,k)]);
 for(const f of FACKELN)S.push([f[1],()=>X.fackel(K,g,f[0],f[1])]);
 for(const h of K.haufen)S.push([h[1],()=>muenze(g,h[0],h[1])]);if(K.maus)S.push([K.maus.y,()=>{const m=K.maus,s=m.li?-1:1;R(g,m.x-2,m.y-2,4.5,2.5,O);R(g,m.x-1.5,m.y-1.5,3.5,1.5,'#8a8478');R(g,m.x+s*2,m.y-2,1,1,'#d8a8a0');R(g,m.x-s*3.5,m.y-1,2,.5,'#d8a8a0');if(m.gold)muenze(g,m.x+s*3,m.y-2)}]);
 S.sort((a,b)=>a[0]-b[0]);for(const s of S)s[1]();
 // Fliegen über der Tomatenkiste, Rauch am Schuppen
 for(let i=0;i<3;i++)R(g,20+Math.sin(K.t*2.3+i*2)*7,116+Math.cos(K.t*3.1+i)*3,1,.5,'#1c1a1f');
 K.teileMalen();for(const m of K.fliegt)muenze(g,m.x,m.y);for(const f of K.flug)if(f.an){pfeil(g,f.x,f.y,f.a,15,{f:f.f});for(let i=1;i<3;i++)R(g,f.x-Math.cos(f.a)*(17+i*5),f.y-Math.sin(f.a)*(17+i*5),3,.5,'rgba(255,250,230,'+(.5-i*.15)+')')}}
function sperre(K){if(!K.fertig7)return[];const o=ort(K.pp.u);return[{x:o.x-16,y:o.y-58,b:32,h:60}].concat(K.gespannt?K.sch.map(s=>({x:s.x-12,y:s.y-60,b:44,h:62})):[])}

// ══════ Ein Durchgang ══════
// Wohin der Pfeil geht: Treffer steckt in der Puppe; vor oder hinter ihr vorbei steckt er in den Ballen (oder fliegt durch die Lücke); zu hoch fliegt er über alles, zu tief steckt er im Sand
function ziel(e,o,ax,ay,ri){const my=o.y-28;if(e.wert)return{art:'puppe',x:o.x-6,y:kl(my-e.y*34,o.y-46,o.y-10),dx:-7+hs(e.nr,ax|0)*4,dy:kl(-24-e.y*34,-42,-6)};
 if(Math.abs(e.y)>=.5&&e.y<0)return{art:'sand',x:o.x-14-hs(e.nr,ay|0)*14,y:o.y+2+hs(ay|0,e.nr)*5};
 let ty=Math.abs(e.y)>=.5?my-34-Math.min(18,(e.y-.5)*30):my+(e.x>=0?1:-1)*ri*(15+Math.min(24,(Math.abs(e.x)-.22)*34));const st=(ty-ay)/(o.x-ax),hoch=Math.abs(e.y)>=.5,ex=hoch?330:185,ey=ay+st*(ex-ax);
 const bl=hoch?null:BALLEN.filter(b=>ey>=b-35&&ey<=b-5).pop();if(!bl)return{art:'fort',x:330,y:ay+st*(330-ax),px:o.x,py:ty};return{art:'ballen',x:ex,y:ey,fy:bl,px:o.x,py:ty}}
function*gang(K,nr,L){const n=L.length,ri=nr&1?1:-1,dauer=ZEIT[Math.min(nr,5)-1],p=K.pp,u0=ri>0?-.07:1.13,von=K.sch.filter(s=>L.some(e=>e.wer===s.wer));K.gang=nr;K.gespannt=1;K.szenenHalt&&K.szenenHalt();K.blasen=[];K.wichtig=true;
 K.lampe=nr;K.glocke=1.2;gaeste(K,null,0);p.u=u0;let wurf=0;
 // anlegen
 let t=0;while(t<1.25){const dt=yield;t+=dt;K.glocke=Math.max(0,K.glocke-dt);for(const s of von)X.zieh(s,kl((t-.25)/.9,0,1))}
 const plan=L.map((e,k)=>{const s=K.sch.find(q=>q.wer===e.wer),ti=dauer*(.2+.6*(n>1?k/(n-1):.5)),uu=kl(ti/dauer,0,1),o=ort(u0+(1.2*ri)*uu),a=X.sehne(s),z=ziel(e,o,a[0],a[1],ri);return{e,s,ti,tl:ti-FLUG,a,z,los:false,da:false}});
 t=0;while(t<dauer+.25||t<dauer+2&&plan.some(P=>!P.da)){const dt=yield;t+=dt;const q=kl(t/dauer,0,1);p.u=u0+1.2*ri*q;p.wank=Math.max(p.wank-dt*1.6,.35+nr*.12);K.vorhang=kl(1-Math.abs(ort(p.u).y-TOR[1])/30,0,1);
  if(K.W>K.H)K.sieh(110,kl(ort(p.u).y-20,100,300),2);if(p.loch&&zf()<dt*(4+p.loch*3)){const o=ort(p.u);K.teil({x:o.x-3+zf()*5,y:o.y-20,vx:zw(-14,14),vy:zw(-10,10),boden:o.y+zw(0,5),hops:1,leb:1.6,b:2,h:1,f:GOLDF[(zf()*3)|0]})}
  for(const s of von)if(s.ab!==nr)X.halt(s,t);
  if(nr>1&&wurf<2&&q>(wurf?.52:.16)&&q<.7){wurf++;const o=ort(u0+1.2*ri*kl((t+.7)/dauer,0,1));tomate(K,'g'+((nr+wurf*2)%4+(K.W>K.H?wurf*2:0)),o.x+zw(-3,3),o.y-zw(14,34),()=>{const z=ort(p.u);if(p.fleck.length<6)p.fleck.push([zw(-6,5),zw(-34,-12)]);p.wank=Math.max(p.wank,1.6)})}
  for(const P of plan){if(!P.los&&t>=P.tl){P.los=true;P.s.ab=nr;K.lauf(()=>X.los(P.s));const d=Math.hypot(P.z.x-P.a[0],P.z.y-P.a[1]),tz=P.z.px!=null?Math.hypot(P.z.px-P.a[0],P.z.py-P.a[1]):d;P.v=tz/FLUG;P.d=d;P.f={x:P.a[0],y:P.a[1],a:Math.atan2(P.z.y-P.a[1],P.z.x-P.a[0]),f:P.s.farbe,an:1};K.flug.push(P.f)}
   if(P.los&&!P.da){const w=Math.min(P.d,(t-P.tl)*P.v),k=w/P.d;P.f.x=P.a[0]+(P.z.x-P.a[0])*k;P.f.y=P.a[1]+(P.z.y-P.a[1])*k;if(w>=P.d){P.da=true;P.f.an=0;K.flug.splice(K.flug.indexOf(P.f),1);trifft(K,P,nr)}}}}
 // danach
 K.vorhang=0;p.u=ri>0?1.13:-.07;for(const s of von){if((K.treffer[s.wer]||[])[nr-1]){s.p=s.f.hat('froh')?'froh':null;s.takt=.2;s.bis=K.t+1.4}else if(s.f.hat('flucht')&&zf()<.6){s.p='flucht';s.takt=.3;s.bis=K.t+1.2}else{s.p=null}}
 yield*warte(.7);fuehrung(K);K.gespannt=0;K.wichtig=false;yield*warte(1.9)}
function trifft(K,P,nr){const e=P.e,z=P.z,s=P.s,p=K.pp;K.gezeigt++;(K.treffer[s.wer]=K.treffer[s.wer]||[])[nr-1]=e.wert?1:0;for(let i=0;i<nr;i++)K.treffer[s.wer][i]=K.treffer[s.wer][i]||0;
 if(z.art==='puppe'){p.pf.push({dx:z.dx,dy:z.dy,f:s.farbe});if(p.pf.length>9){const q=p.pf.shift(),o=ort(p.u);K.teil({x:o.x+q.dx-8,y:o.y+q.dy,vx:-20,vy:-30,boden:o.y+4,leb:1.2,b:9,h:1,f:'#e0bd84'})}p.loch++;p.wank=2.4;K.wackel=.3;K.spritz(z.x,z.y,7,GOLDF,54,ort(p.u).y+3);K.spritz(z.x,z.y,4,['#e2c56a','#f0d98a'],40,ort(p.u).y+3);gaeste(K,'jubel',1.2);
  // die Münze fliegt zum Stapel des Schützen
  const m={x:z.x,y:z.y};K.fliegt.push(m);K.lauf(function*(){const x0=m.x,y0=m.y,x1=s.x+19,y1=s.y-(K.gold[s.wer]||0)*2.5;let u=0;while(u<.55){u+=yield;const q=Math.min(1,u/.55);m.x=x0+(x1-x0)*q;m.y=y0+(y1-y0)*q-Math.sin(q*3.14)*26}K.fliegt.splice(K.fliegt.indexOf(m),1);K.gold[s.wer]=(K.gold[s.wer]||0)+1;fuehrung(K);K.spritz(x1,y1-2,3,['#fff6d0','#f6dc86'],22,y1+2)});
  if(K.haufen.length<14)K.haufen.push([z.x+zw(-9,9),ort(p.u).y+zw(1,6)])}
 else if(z.art==='ballen'){K.wand.push({x:z.x,y:z.y,fy:z.fy,f:s.farbe});if(K.wand.length>16)K.wand.shift();K.spritz(z.x-2,z.y,6,['#e2c56a','#f0d98a','#a47d34'],36,z.y+26);gaeste(K,'lacht',.9)}
 else if(z.art==='sand'){K.spritz(z.x,z.y,6,['#d8b77c','#bd9759'],34,z.y+2);{const k='s'+s.farbe.join();let c=PL.stumpf.get(k);if(!c){c=leinwand(14,12,g=>pfeil(g,12,10,.9,11,{st:1,f:s.farbe}));PL.stumpf.set(k,c)}K.teil({x:z.x,y:z.y,g:0,leb:5,mal:(g,q)=>g.drawImage(c,halb(q.x-12),halb(q.y-10),14,12)})}gaeste(K,'lacht',.9)}
 else{gaeste(K,'lacht',.9);if(!K.rief||K.t-K.rief>4){K.rief=K.t;const y=kl(z.y,K.aus.y+20,K.aus.y+K.aus.h-20);K.lauf(function*(){yield*warte(.5);K.sag('fern',X.stapel(K,'taxman.ruf.weit'),K.cx+(K.W-K.rand.r)/K.cam.z-6,y,{s:1.5})})}}}
// Der echte Eintreiber: kommt durch die Lücke, die Glocke läutet, alle Bögen unten, rote Fahne; er sieht die Puppe und rennt. Erst wenn er fort ist, geht es weiter.
function*besuch(K){const A=K.amt,p=K.pp;let w0=0;while(!X.da('eintreiber')&&w0<3)w0+=yield;if(!X.da('eintreiber'))return;K.gespannt=1;K.wichtig=true;K.szenenHalt&&K.szenenHalt();for(const s of K.sch){s.p=null;s.ruhe='bereit'}A.weg=0;A.x=236;A.y=LUECKE+1;A.li=true;A.p='geht';if(K.W>K.H)K.sieh(180,LUECKE-20,2);
 let t=0;while(A.x>162){const dt=yield;t+=dt;A.x-=dt*46;A.i=(t*7|0)%8;K.fahne=Math.min(1,K.fahne+dt*3)}A.p=null;K.glocke=1;spricht(K,Object.assign(A,{n:'amt'}),'amt',{s:1.3,laut:1});
 // die Puppe schaut aus dem Tor
 t=0;while(t<.7){t+=yield;p.u=-.07+.2*sanft(t/.7);K.vorhang=kl(t/.3,0,1);p.wank=1}yield*warte(.25);A.p='stutzt';A.i=0;yield*warte(.3);A.i=1;gaeste(K,'lacht',2.4);yield*warte(.35);A.i=2;yield*warte(.5);
 for(const s of K.sch)if(s.f.hat('froh')&&zf()<.5){s.p='froh';s.takt=.25;s.bis=K.t+1.6}A.li=false;A.p='rennt';K.buch=[A.x-6,A.y+3];K.sag('amt',T('taxman.spricht.flieht'),()=>[A.x,A.y-58],0,{s:1.2,laut:1});
 t=0;let wurf=0;while(A.x<326){const dt=yield;t+=dt;A.x+=dt*128;A.i=(t*13|0)%8;if(zf()<dt*9)K.teil({x:A.x-12,y:A.y-26,vx:zw(-30,-6),vy:zw(-40,-10),boden:A.y+zw(0,4),hops:1,leb:1.4,b:2,h:1,f:GOLDF[(zf()*3)|0]});if(t>wurf&&wurf<.5){wurf+=.22;tomate(K,eins(['g4','g5','g6']),A.x-14,A.y+2)}}
 A.weg=1;t=0;while(t<.5){const dt=yield;t+=dt;p.u=.13-.2*sanft(t/.5);K.fahne=Math.max(0,K.fahne-dt*3)}K.vorhang=0;K.fahne=0;p.u=-.07;K.gespannt=0;K.wichtig=false;yield*warte(.4)}
function tomate(K,n,x,y,dann){const a=K.leute[n];if(!a)return;a.p='jubel';a.i=1;a.bis=K.t+.5;const x0=a.x,y0=a.y-50,T0=.7,m={x:x0,y:y0};K.teil({x:x0,y:y0,g:0,leb:T0,mal:(g,q)=>{const u=q.t/T0,X0=x0+(x-x0)*u,Y0=y0+(y-y0)*u-Math.sin(u*3.14)*34;R(g,X0-2,Y0-2,4.5,4.5,O);R(g,X0-1.5,Y0-1.5,3.5,3.5,'#d8362a');R(g,X0-1,Y0-1.5,1,1,'#f07a60');R(g,X0-.5,Y0-2.5,1.5,1,'#5c8a35');m.x=X0;m.y=Y0}});
 K.lauf(function*(){yield*warte(T0);K.spritz(x,y,7,['#d8362a','#a5302a','#f07a60'],30,y+3);dann&&dann()})}
function zeig(K,runde){return X.laden().then(()=>K.lauf(function*(){while(!K.fertig7)yield;const t0=K.t,N=Math.max(0,...runde.schuesse.map(e=>e.nr));yield*warte(1.4);
  for(let nr=1;nr<=N;nr++){const L=runde.schuesse.filter(e=>e.nr===nr);if(!L.length)continue;if(nr===5&&!(K.vor.opt&&K.vor.opt.ohneBesuch))yield*besuch(K);yield*gang(K,nr,L)}
  // Schluss: der Sack leert sich auf den Stapel des Siegers
  const w=runde.platz[0],s=K.sch.find(q=>q.wer===w);K.sieger=w;K.fuehrt=[w];K.gespannt=1;if(s){if(K.W>K.H)K.sieh(110,kl(s.y-30,100,300),2);s.p=s.f.hat('froh')?'froh':null;s.takt=.2;s.bis=K.t+9;for(const q of K.sch)if(q!==s){q.p=q.f.hat('flucht')&&zf()<.4?'flucht':q.f.hat('still')?'still':null;q.takt=q.p==='flucht'?.3:0;q.bis=K.t+9}}
  gaeste(K,'jubel',3.2);let t=0;const p=K.pp;while(t<1){t+=yield;p.u=-.07+.57*sanft(t);K.vorhang=kl(1-Math.abs(ort(p.u).y-TOR[1])/30,0,1);p.wank=1.2}
  for(let i=0;i<6;i++){const o=ort(p.u);K.spritz(o.x-3,o.y-20,5,GOLDF,46,o.y+4);yield*warte(.3)}yield*warte(.9);K.gespannt=0;K.dauer=K.t-t0}).ende)}

// ══════ Kleine Szenen ══════ [Name, Art, x, y, Ablauf]
const SZ=(n,art,x,y,f,wenn)=>({n,art,x,y,f,wenn});
const SZENEN=[
 SZ('hund-muenze','hund',130,300,function*(K){const H=K.hund;try{H.p=5;yield*warte(.7);yield*X.trab(K,H,128,304,46);H.p=5;yield*warte(.9);H.maul='#e8bd48';yield*X.trab(K,H,104,366,60);H.p=15;yield*warte(.8);K.sag('hund',T('taxman.spricht.hund'),()=>[H.x,H.y-16],0)}finally{H.geht=0;H.maul=null;H.p=9}}),
 SZ('kraehe-klaut','kraehe',150,250,function*(K){const k=K.kr[0];try{yield*X.flieg(K,k,150,246);for(let i=0;i<3;i++){k.p=1;yield*warte(.3);k.p=0;yield*warte(.25)}yield*X.flieg(K,k,158,300)}finally{k.fl=0;k.h=0;k.x=158;k.y=300}}),
 SZ('tomate','gast',132,110,function*(K){tomate(K,eins(['g2','g3','g5']),TOR[0]+zw(-8,8),88+zw(0,14));yield*warte(1.2)}),
 SZ('gerede','gast',60,90,function*(K){const a=K.leute[eins(['g0','g1','g2','g3'])];spricht(K,a,'gast');a.p='lacht';a.bis=K.t+1.4;yield*warte(2.6)}),
 SZ('gerede2','gast',230,90,function*(K){const a=K.leute[eins(['g5','g6','g7','g8'])];spricht(K,a,'gast');a.p='lacht';a.bis=K.t+1.4;yield*warte(2.6)},K=>K.W>K.H),
 SZ('welle','gast',100,90,function*(K){for(let r=0;r<2;r++)for(let i=0;i<9;i++){const a=K.leute['g'+i];a.p='jubel';a.takt=.2;a.bis=K.t+.5;yield*warte(.11)}}),
 SZ('richter-zaehlt','tisch',JX,JY-20,function*(K){const a=K.leute.richter;try{a.p='schreibt';spricht(K,a,'richter');let u=0;while(u<2.6){u+=yield;a.i=(u*3|0)&1}}finally{a.p=null}}),
 SZ('schuetze-redet','schuetzen',40,220,function*(K){const s=eins(K.sch);if(s)spricht(K,s,s.eigen?'eigen':'schuetze');yield*warte(2.6)}),
 SZ('glocke','tor',TOR[0],90,function*(K){K.glocke=.8;let t=0;while(t<.8){const dt=yield;t+=dt;K.glocke=Math.max(0,.8-t)}K.sag('tor',T('taxman.spricht.tor'),TOR[0]-26,76);yield*warte(1.6)}),
 SZ('maus','maus',196,110,function*(K){const m=K.maus={x:198,y:112,li:true};try{let t=0;while(m.x>150){const dt=yield;t+=dt;m.x-=dt*52;m.y=112+Math.sin(t*9)*1+(198-m.x)*.2}yield*warte(.5);m.gold=1;m.li=false;while(m.x<198){const dt=yield;m.x+=dt*70;m.y=112+(198-m.x)*.2}}finally{K.maus=null}}),
 SZ('puppe-lugt','tor',TOR[0],100,function*(K){const p=K.pp;try{let t=0;while(t<.5){t+=yield;K.vorhang=sanft(t/.5)*.8;p.u=-.07+.06*sanft(t/.5)}K.sag('puppe',X.stapel(K,'taxman.spricht.puppe'),TOR[0],64);yield*warte(1.8);t=0;while(t<.4){t+=yield;K.vorhang=.8*(1-t/.4)}}finally{K.vorhang=0;p.u=-.07}},K=>K.pp.u<0)];
function takt(K,dt){if(!K.fertig7)return;{const o=ort(K.pp.u);K.ppLicht.x=o.x;K.ppLicht.y=o.y-30}for(const n in K.leute){const a=K.leute[n];if(a.bis&&K.t>a.bis){a.p=null;a.bis=null;a.takt=0;a.i=0}if(a.takt)a.i=((K.t+a.ph)/a.takt|0)}for(const s of K.sch){if(s.bis&&K.t>s.bis){s.p=null;s.bis=null;s.takt=0;s.i=0}if(s.takt)s.i=((K.t+s.ph)/s.takt|0)}
 for(const k of K.kr)if(!k.fl){const q=(K.t*.7+k.x)%7;k.p=q<.5?1:q>6.6?2:0}if(K.pp.wank>0&&!K.gespannt)K.pp.wank=Math.max(.25,K.pp.wank-dt);if(K.glocke>0&&!K.gespannt)K.glocke=Math.max(0,K.glocke-dt);if(K.regie)K.regie(dt)}
function tipp(K,x,y){if(!K.fertig7||K.gespannt)return;const sage=(k,X0,Y0)=>K.sag('tipp',X.stapel(K,'taxman.tipp.'+k),X0==null?x:X0,Y0==null?y-6:Y0),im=(a,b,c,d)=>x>=a&&x<=b&&y>=c&&y<=d;
 for(const s of K.sch)if(Math.abs(x-s.x)<13&&y<s.y+3&&y>s.y-60)return spricht(K,s,s.eigen?'eigen':'schuetze');for(const n in K.leute){const a=K.leute[n];if(Math.abs(x-a.x)<12&&y<a.y+3&&y>a.y-58){if(a.gast){a.p='lacht';a.bis=K.t+1}return spricht(K,a,a.gast?'gast':'richter')}}
 if(Math.abs(x-K.hund.x)<20&&Math.abs(y-K.hund.y+8)<14){K.hund.p=15;return sage('hund')}for(const k of K.kr)if(Math.abs(x-k.x)<9&&Math.abs(y-k.y+6)<10){K.lauf(()=>X.flieg(K,k,k.x+zw(-30,30),k.y));return sage('kraehe')}
 if(im(TOR[0]-22,TOR[0]+22,52,112))return K.szene('puppe-lugt');if(im(172,202,96,300))return sage('ballen');if(im(111,181,296,382))return sage('schuppen');if(im(0,BR,72,112))return sage('mauer');if(im(214,290,130,192))return sage('amt');if(im(216,262,232,280))return sage('ersatz');sage('sonst')}
function frei(K){if(!K.fertig7)return;K.fertig7=false;X.zu();if(PL&&--PL.n<=0){for(const k of['platz','mauer','schuppen','tisch','ballen'])PL[k].width=PL[k].height=1;for(const c of PL.puppe)c.width=c.height=1;for(const c of PL.stumpf.values())c.width=c.height=1;PL=null}}
B.buehne('taxman',{bau,zeig,frei,takt,mal,sperre,tipp});
})(typeof self!=='undefined'?self:this);
