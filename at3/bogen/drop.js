// WAS DIE DATEI TUT: The Drop, das K.-o.-Duell (BOGENTURNIER_FAHRPLAN.md, BS7): Bühne für L4BOGEN (buehne.js), meldet sich als 'drop' an. Spielt nur ab, was AT3BOGEN.runde('drop', …) gerechnet hat.
//   Eine Sache zum Hinschauen: wer in den Mistwagen fällt. Ein Zeichen, wer vorn liegt: der Baum oben (Köpfe klettern eine Reihe höher, Verlierer bekommen einen Klecks). Eigene: blaue Pfeile, blauer Rahmen, blaue Fahne am Turm.
//   Aufbau: zwei Türme, zwei Klappbretter, darunter je ein Mistwagen. Zwischen den Schützen steht eine dicke Strohwand mit zwei Feldern, auf jedem hängt eine Platte (Teller, Untertasse, Münze). Jeder schießt auf das Feld vor sich.
//   Auf Menschen wird nie geschossen: Beide Pfeile enden in der Strohwand, kein Pfeil fliegt an ihr vorbei. Von jeder Platte läuft ein Seil über den Querbalken zum Brett des anderen: zerspringt nur eine, klappt dessen Brett weg.
//   Zerspringen beide oder keine, hält die Wippe unter den Brettern beide oben, und es kommt die kleinere Platte. Nach dem fünften Schuss zählt der bessere Pfeil (er funkelt), der Preisrichter zieht.
//   Beide Pfeile fliegen im selben Bild los und schlagen im selben Bild ein (K.gleich). Vier Stürze: in der Luft stehen bleiben, Salto, am Brett hängen, auf dem Brett hinunterrutschen.
//   x, y eines Schusses sind Meter um die Mitte der Platte, 40 Punkte je Meter, am Rand des Felds gekappt. Für Tests: K.baum, K.raus [wer], K.sieger, K.gleich, K.stuerze, K.dauer. Notausschalter ?bs=0, ?bs1=0, ?bs7=0.
(function(root){
'use strict';
const B=root.L4BOGEN,D=root.document;if(!B||/[?&]bs7=0(?![0-9])/.test(root.location&&root.location.search||''))return;
const W=B.werk,{R,schatten,text,brett,schild,pfahl,pfeil,leinwand,drehungen,hs,kl,sanft,halb,zf,zw,eins,warte,O,HZ,SA,BLAU,ROT,GELB}=W;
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
const T=X.T,BR=300,HO=400,MX=150,BY=150,GR=318,RIM=284,LANG=34,FLUG=.26,RAD=[4.8,2.4,1.3,1.3,1.3],FELD=[[137,120],[163,120]],FACKELN=[[58,340],[242,340],[118,372],[182,372]],MIST=['#5a3a1c','#6b4826','#3f2a14','#7a5a2c'],PREIS=[5,8,13,21,34,55,89,144,233,377,610,987];
const SEITE=[{s:-1,x:90,hx:74,wx:93,tx:65,li:false},{s:1,x:210,hx:226,wx:207,tx:235,li:true}];

// ══════ Der Baum aus der Runde ══════ Paare und Freilose stehen nicht in der Runde, aber in der Reihenfolge der Schüsse
function baum(runde){const alle=runde.platz.slice(),R={};for(const e of runde.schuesse)(R[e.runde]=R[e.runde]||[]).push(e);const runden=[];let feld=alle;
 for(let r=1;R[r];r++){const L=R[r],Dl=[];for(let i=0;i+1<L.length;i+=2){const x=L[i],y=L[i+1];let d=Dl[Dl.length-1];if(!d||d.a!==x.wer||d.b!==y.wer){d={a:x.wer,b:y.wer,ex:[],r};Dl.push(d)}d.ex.push([x,y])}
  for(const d of Dl){const[x,y]=d.ex[d.ex.length-1];d.klar=x.wert!==y.wert;d.sieger=(d.klar?x.wert>y.wert:Math.hypot(x.x,x.y)<Math.hypot(y.x,y.y))?d.a:d.b;d.raus=d.sieger===d.a?d.b:d.a}
  const drin=[];for(const d of Dl)drin.push(d.a,d.b);const frei=feld.filter(w=>!drin.includes(w));feld=drin.concat(frei);runden.push({feld,D:Dl});feld=Dl.map(d=>d.sieger).concat(frei)}
 runden.push({feld,D:[]});return runden}

// ══════ Vorgezeichnetes ══════
let PL=null;
function turm(){return leinwand(30,256,g=>{const b=250;schatten(g,15,b+1,14,3);
  // vier Pfosten, Querstreben, Kreuze
  for(const x of[3,21]){R(g,x-.5,82,4.5,b-82,O);R(g,x,82.5,3.5,b-83,HZ[1]);R(g,x,82.5,1,b-83,HZ[0]);R(g,x+2.5,82.5,1,b-83,HZ[2]);for(let i=0;i<22;i++)R(g,x+1.5,88+i*7.4+hs(i,x)*3,.5,3,HZ[3])}
  for(let y=112;y<b-8;y+=34){R(g,3,y,22,3.5,O);R(g,3.5,y+.5,21,1,HZ[0]);R(g,3.5,y+1.5,21,1.5,HZ[2]);for(let i=0;i<20;i++){R(g,5+i,y+4+i*1.5,1.5,1.5,HZ[2]);R(g,23-i,y+4+i*1.5,1.5,1.5,HZ[3])}}
  // Plattform
  R(g,0,80,28,5,O);R(g,.5,80.5,27,2,HZ[0]);R(g,.5,82.5,27,2,HZ[2]);for(let i=0;i<6;i++)R(g,2+i*4.4,81,2.5,.5,HZ[1]);
  // Mast nach oben, trägt Querbalken und Tafel
  R(g,9.5,0,4.5,81,O);R(g,10,.5,3.5,80,HZ[1]);R(g,10,.5,1,80,HZ[0]);R(g,12.5,.5,1,80,HZ[2]);for(let i=0;i<9;i++)R(g,11.5,6+i*8.4,.5,3,HZ[3]);
  // Leiter vorn
  for(const x of[7,16]){R(g,x-.5,84,2.5,b-86,O);R(g,x,84.5,1.5,b-87,'#b08a54');R(g,x,84.5,.5,b-87,'#d0aa70')}for(let y=90;y<b-4;y+=7){R(g,7,y-.5,10.5,2.5,O);R(g,7.5,y,9.5,1.5,hs(y,3)>.85?'#6b4826':'#b08a54')}
  // Moos am Fuß, alte Flecken
  for(let i=0;i<16;i++)R(g,1+hs(i,31)*24,b-7+hs(i,32)*6,2,1,['#5f7d33','#4d6b2a','#7f9c46'][i%3]);for(let i=0;i<8;i++)R(g,4+hs(i,41)*20,b-40+hs(i,42)*30,2,1.5,MIST[i%4])})}
function karren(){return leinwand(56,50,g=>{const x=28;schatten(g,x,47,27,3.5);
  // Räder hinten
  for(const a of[-17,17]){for(let j=-7;j<=7;j+=.5){const w=Math.sqrt(49-j*j);R(g,x+a-w-.5,40+j,2*w+1,.5,O)}for(let j=-6;j<=6;j+=.5){const w=Math.sqrt(36-j*j);R(g,x+a-w,40+j,2*w,.5,HZ[2]);if(Math.abs(j)<4){const v=Math.sqrt(16-j*j);R(g,x+a-v,40+j,2*v,.5,'#2a1a0e')}}R(g,x+a-6,39.5,12,1,HZ[1]);R(g,x+a-.5,34,1,12,HZ[1]);R(g,x+a-1.5,38.5,3,3,'#8f979d')}
  // Kasten: Bretter, Eisenbänder, Flecken
  R(g,x-24,16,48,22,O);for(let i=0;i<4;i++){R(g,x-23.5,16.5+i*5.3,47,4.8,HZ[1+(i&1)]);R(g,x-23.5,16.5+i*5.3,47,1,HZ[0]);for(let k=0;k<7;k++)R(g,x-21+hs(k,i)*42,18+i*5.3+hs(k,i+5)*2,4,.5,HZ[3])}
  for(const a of[-16,15]){R(g,x+a,16.5,2,21,'#55585e');R(g,x+a,16.5,.5,21,'#8f979d');R(g,x+a+.5,19,1,1,'#c9ccd0');R(g,x+a+.5,33,1,1,'#c9ccd0')}
  for(let i=0;i<14;i++)R(g,x-22+hs(i,61)*44,30+hs(i,62)*7,2,1.5+hs(i,63)*2,MIST[i%4]);
  // Deichsel
  R(g,x+23,30,6,3,O);R(g,x+23.5,30.5,5,2,HZ[1]);
  // Mist: Haufen mit Stroh
  for(let i=-23;i<23;i+=.5){const h=5+5*Math.exp(-i*i/170)+hs(i*2|0,3)*1.6;R(g,x+i,16-h,.5,h+1,O)}for(let i=-22.5;i<22.5;i+=.5){const h=4.4+5*Math.exp(-i*i/170)+hs(i*2|0,3)*1.6;for(let j=0;j<h;j+=1)R(g,x+i,16-h+j,.5,1,MIST[(hs(i*2|0,j+9)*4)|0])}
  for(let i=0;i<18;i++){const a=x-20+hs(i,71)*40;R(g,a,9+hs(i,72)*6,3,.5,i%3?'#c9a24a':'#e2c56a')}R(g,x-12,8,3,1,'#f0e6cc');R(g,x+9,10,1,1,'#f0e6cc')})}
function saeule(){return leinwand(56,52,g=>{const x=28;
  // Strohwand: dick, gebunden; zwei Felder, dem Zuschauer zugedreht
  R(g,x-25,2,50,46,O);for(let j=0;j<45;j++)for(let i=0;i<49;i+=1.5)R(g,x-24.5+i,2.5+j,1.5,1,['#e2c56a','#c9a24a','#f0d98a','#a47d34','#d8b85a'][(hs(i*2|0,j)*5)|0]);
  for(const y of[12,26,40]){R(g,x-24.5,y,49,1.5,'#7a5a2c');R(g,x-24.5,y+1.5,49,.5,'#a47d34')}R(g,x-1.5,2.5,3,45,'#8a6a2c');R(g,x-.5,2.5,1,45,'#5a3f1c');
  for(const s of[-1,1]){const fx=x+s*13;R(g,fx-11.5,4.5,23,37,O);R(g,fx-11,5,22,36,'#e6dcc0');R(g,fx-11,5,22,1,'#fff6dc');R(g,fx-11,40,22,1,'#b9ab86');for(let i=0;i<26;i++)R(g,fx-10+hs(i,s+3)*20,6+hs(i,s+4)*34,2,.5,'#cfc4a4');
   for(const r of[9,6]){for(let a=0;a<44;a++){const w=a/44*6.283;R(g,fx+Math.cos(w)*r-.5,22+Math.sin(w)*r-.5,1,1,r===9?'#c8463a':'#3f6f9a')}}for(let i=0;i<9;i++)R(g,fx-9+hs(i,s+7)*18,8+hs(i,s+8)*30,1,1,'#3a2a1a')}
  for(let i=0;i<12;i++)R(g,x-26+hs(i,7)*52,46+hs(i,8)*4,3,.5,'#e2c56a')})}
function platz(){return leinwand(BR,HO,g=>{const wi=B.wiese();g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(wi,-60,-40);g.translate(0,1400);g.scale(1,-1);g.drawImage(wi,-60,0);g.restore();
  // Matsch unter den Wagen, vier Töne, Pfützen, Radspuren, Stiefelabdrücke
  const ER=['#7a5f3c','#6b5232','#8a6d46','#5c4528'];for(let x=40;x<260;x++){const a=292+Math.round(3*Math.sin(x/19)+4*hs(x>>2,1))+(x<56?(56-x):0)+(x>244?(x-244):0),b=336+Math.round(3*Math.sin(x/27+2)+5*hs(x>>2,9));for(let y=a;y<b;y++){const n=hs(x,y+7),m=hs(x>>3,(y>>1)+1);g.fillStyle=n>.97?'#a08a5c':n<.03?'#3f2f1c':ER[m>.7?0:m>.42?1:m>.2?2:3];g.fillRect(x,y,1,1)}}
  for(const[x,y,w]of[[132,322,13],[176,328,9],[76,330,8]]){for(let j=-3;j<=3;j++){const q=w*Math.sqrt(1-j*j/10);R(g,x-q,y+j,2*q,1,j<0?'#6f7f86':'#59686e')}R(g,x-w*.5,y-2,w*.6,.5,'#b9c8cc')}
  for(let i=0;i<70;i++){const x=44+hs(i,21)*212,y=298+hs(i,22)*34;R(g,x,y,4,1,'#4a3820');R(g,x+1,y+1,3,.5,'#9a7d52')}for(const y of[309,326])for(let x=42;x<258;x+=2)if(hs(x,y)>.3)R(g,x,y+Math.sin(x/15)*1.5,2,1,'#4a3820');
  for(let i=0;i<300;i++){const x=36+hs(i,51)*228,y=i%2?286+hs(i,52)*10:334+hs(i,52)*8;R(g,x,y,1.5+hs(i,53)*3,.5,['#a08a4a','#8a7a3f','#6f6a34','#5f7d33'][i&3])}
  // Mittelpfosten der Wippe mit Fuß
  schatten(g,MX,302,10,3);R(g,MX-3.5,BY+8,7,152,O);R(g,MX-3,BY+8.5,6,151,HZ[1]);R(g,MX-3,BY+8.5,1.5,151,HZ[0]);R(g,MX+1.5,BY+8.5,1.5,151,HZ[2]);for(let i=0;i<16;i++)R(g,MX-1,BY+14+i*9+hs(i,4)*4,.5,4,HZ[3]);
  for(const s of[-1,1])for(let i=0;i<16;i++)R(g,MX+s*(2+i*.7)-1,286+i,2.5,1.5,i&1?HZ[1]:HZ[2]);R(g,MX-6,BY+4,12,5,O);R(g,MX-5.5,BY+4.5,11,2,'#8f979d');R(g,MX-5.5,BY+6.5,11,2,'#55585e');
  // Türme (rechts gespiegelt), Querbalken, Seile über Kreuz
  const tu=turm();g.drawImage(tu,52,68,30,256);g.save();g.translate(BR,0);g.scale(-1,1);g.drawImage(tu,52,68,30,256);g.restore();tu.width=tu.height=1;
  R(g,60,70,180,5,O);R(g,60.5,70.5,179,2,HZ[0]);R(g,60.5,72.5,179,2,HZ[2]);for(let i=0;i<30;i++)R(g,64+i*5.9+hs(i,5)*2,71.5,3,.5,HZ[1]);
  for(const[fx,zx]of[[137,226],[163,74]]){for(let y=76;y<98;y+=2)R(g,fx,y,1,1.5,(y&2)?'#e8dcb4':'#b9a884');const d=zx>fx?1:-1;for(let x=fx;d>0?x<zx:x>zx;x+=d*2)R(g,x,76+(d>0?0:1.5),2,1,(x&2)?'#e8dcb4':'#b9a884');for(let y=77;y<BY-2;y+=2)R(g,zx+(d>0?3:-4),y,1,1.5,(y&2)?'#e8dcb4':'#b9a884');R(g,zx+(d>0?1:-5),BY-5,5,4,O);R(g,zx+(d>0?1.5:-4.5),BY-4.5,4,3,'#8f979d')}
  for(const[x0,x1]of[[82,147],[153,218]])for(let i=0;i<=x1-x0;i++)R(g,x0+i,226+Math.sin(i/(x1-x0)*3.14)*8,1,.5,'#e8dcb4');
  // Sonnensegel über den beiden Brettern: gestreift, geflickt, unten ausgefranst
  for(const s of[-1,1]){const x0=s<0?62:204;for(let i=0;i<34;i++){const q=Math.floor(i/4.25)&1,h=9+hs(i>>1,s+5)*2.5+(i%4===3?-1.5:0);R(g,x0+i-.5,75,2,h+1,O);}for(let i=0;i<34;i++){const q=Math.floor(i/4.25)&1,h=9+hs(i>>1,s+5)*2.5+(i%4===3?-1.5:0);for(let j=0;j<h;j++)R(g,x0+i,75.5+j,1,1,q?(hs(i,j)>.92?'#7a201a':j<2?'#d8604c':'#a5342a'):(hs(i,j)>.92?'#c9b98c':j<2?'#fff2cf':'#efe2b8'))}R(g,x0+8,78,6,5,'#4a6f8f');R(g,x0+8,78,6,1,'#7a9cba');R(g,x0+24,80,3,3,'#1d150d')}
  // Trampelpfade zu den Leitern, Heu, Wassertrog mit Schwamm
  for(let i=0;i<160;i++){const s=i&1?-1:1,x=MX+s*(84+hs(i,61)*14-(hs(i,62)*60)*.25),y=338+hs(i,62)*60;R(g,x,y,2+hs(i,63)*3,.5,['#a08a4a','#8a7a3f','#b59a5c'][i%3])}
  for(let i=0;i<40;i++)R(g,100+hs(i,71)*100,250+hs(i,72)*34,3,.5,['#e2c56a','#c9a24a','#a47d34'][i%3]);
  {const x=200,y=372;schatten(g,x,y+1,12,2.5);R(g,x-11,y-8,22,9,O);R(g,x-10.5,y-7.5,21,8,HZ[1]);R(g,x-10.5,y-7.5,21,1,HZ[0]);R(g,x-9,y-7,18,2.5,'#59686e');R(g,x-7,y-7,6,.5,'#b9c8cc');R(g,x+3,y-9.5,6,3.5,O);R(g,x+3.5,y-9,5,2.5,'#e8d27a');R(g,x-10.5,y-2,21,1.5,HZ[3])}
  // Seil vor dem Publikum
  pfahl(g,119,310,12,2);pfahl(g,179,310,12,2);for(let x=121;x<180;x++)R(g,x,300+Math.sin((x-121)/59*3.14)*3,1,.5,'#e8dcb4');
  // Schilder und Kram
  schild(g,[T('drop.schild.turmL')],MX,168,{g:'#a5342a',hell:'#d8604c',dunkel:'#7a201a',f:'#f6dcb0'});schild(g,T('drop.schild.turmR'),MX,186);
  schild(g,T('drop.schild.bad'),270,300,{g:'#c9b98a'});pfahl(g,269,338,18,2);
  {const x=30,y=318;schatten(g,x,y+1,10,3);R(g,x-8,y-14,16,15,O);for(let i=0;i<4;i++){R(g,x-7.5+i*3.8,y-13.5,3.6,14,HZ[1+(i&1)]);R(g,x-7.5+i*3.8,y-13.5,.5,14,HZ[0])}R(g,x-8,y-10,16,1.5,'#55585e');R(g,x-8,y-3,16,1.5,'#55585e');R(g,x-6,y-16,12,2.5,'#59686e');R(g,x-4,y-16,5,.5,'#b9c8cc');   /* Regentonne */
   R(g,x+12,y-9,2,10,O);R(g,x+12.5,y-9,1,9.5,'#b08a54');R(g,x+9,y-13,8,5,O);R(g,x+9.5,y-12.5,7,4,'#8f979d')}   /* Schaufel */
  {const x=262,y=356;for(let i=0;i<3;i++){R(g,x+i*7-3,y-5-i%2,6,6+i%2,O);R(g,x+i*7-2.5,y-4.5-i%2,5,5+i%2,'#8f979d');R(g,x+i*7-2.5,y-4.5-i%2,1.5,5,'#c9ccd0');R(g,x+i*7-2,y-6-i%2,4,1.5,'#59686e')}}   /* Eimer */
  for(let i=0;i<4;i++){const x=84+hs(i,91)*130,y=340+hs(i,92)*8;R(g,x-2,y-1,5,3,O);R(g,x-1.5,y-.5,4,2,i&1?'#e6dcc0':'#3f6f9a');R(g,x-.5,y,1,1,'#fff')}   /* Scherben */
  [[112,344,1.1],[190,340,2.0],[146,350,.3]].forEach((q,i)=>pfeil(g,q[0],q[1],q[2],8,{st:1,f:i&1?GELB:ROT}));
  // Fußleiste der Tafel und der Tisch des Preisrichters stehen in eigenen Bildern
  for(const f of FACKELN)pfahl(g,f[0],f[1],26,2);
  for(let i=0;i<220;i++){const x=hs(i,151)*BR,y=350+hs(i,152)*48;R(g,x,y,.5,2.5,i%2?'#4d6b2a':'#7f9c46');R(g,x+1,y+.5,.5,2,'#5f7d33')}})}
const JX=150,JY=396;
function tisch(){return leinwand(72,34,g=>{const x=36,y=32;schatten(g,x,y,33,3);R(g,x-33,y-20,66,5,O);R(g,x-32.5,y-19.5,65,2,HZ[0]);R(g,x-32.5,y-17.5,65,2,HZ[2]);for(let i=0;i<16;i++){R(g,x-31+i*3.9,y-15,3.9,14,i&1?'#7a5f3c':'#5c4528');R(g,x-31+i*3.9,y-15,.5,14,i&1?'#9a7d52':'#3f2f1c')}for(let i=0;i<16;i++)R(g,x-31+i*3.9,y-1.5-(i%2),3.9,1.5,'#c9a24a');
  R(g,x+14,y-28,12,9,O);R(g,x+14.5,y-27.5,11,8,'#55585e');R(g,x+14.5,y-27.5,11,1.5,'#8f979d');R(g,x+18.5,y-24,3,3,'#f0cc5a');   /* Kasse */
  R(g,x-27,y-26,9,6,O);R(g,x-26.5,y-25.5,8,5,'#e6dcc0');for(let i=0;i<3;i++)R(g,x-25.5,y-24.5+i*1.5,6,.5,'#7e2430');R(g,x-16,y-27,3,7,O);R(g,x-15.5,y-26.5,2,6,'#8fa8a4');   /* Rechnung, Riechsalz */})}
function teller(g,x,y,n){if(n<2){for(let j=-5;j<=5;j+=.5){const w=Math.sqrt(27-j*j);R(g,x-w-.5,y+j-.25,2*w+1,1,O)}for(let j=-4.5;j<=4.5;j+=.5){const w=Math.sqrt(22-j*j);R(g,x-w,y+j,2*w,.5,j<-2.5?'#fffdf2':'#f0e8d2')}for(let a=0;a<28;a++){const w=a/28*6.283;R(g,x+Math.cos(w)*3.4-.5,y+Math.sin(w)*3.4-.5,1,1,'#3f6f9a')}R(g,x-.5,y-.5,1,1,'#3f6f9a');R(g,x-2.5,y-3,2,.5,'#fff')}
 else if(n<3){for(let j=-3;j<=3;j+=.5){const w=Math.sqrt(10-j*j);R(g,x-w-.5,y+j-.25,2*w+1,1,O)}for(let j=-2.5;j<=2.5;j+=.5){const w=Math.sqrt(7-j*j);R(g,x-w,y+j,2*w,.5,j<-1?'#fffdf2':'#e8dfc8')}R(g,x-1,y-1,2,.5,'#c8463a');R(g,x-1,y+.5,2,.5,'#c8463a')}
 else{R(g,x-2,y-1.5,4,3,O);R(g,x-1.5,y-2,3,4,O);R(g,x-1.5,y-1.5,3,3,'#e8bd48');R(g,x-1.5,y-1.5,3,1,'#fff2b0');R(g,x-.5,y,1,1,'#8a6420')}}
function preisBild(K,hell){const k='p'+K.preis+(hell?1:0);let c=PL.stumpf.get(k);if(!c){c=leinwand(22,11,g=>{R(g,.5,.5,21,10,O);R(g,1,1,20,9,hell?'#f6dc86':'#e6dcc0');R(g,1,1,20,1,'#fff6dc');text(g,PREIS[Math.min(K.preis,PREIS.length-1)]+' g',11.5,2,'#5d0b07')});PL.stumpf.set(k,c)}return c}
function stumpf(F,s){return leinwand(16,6,g=>pfeil(g,s<0?15:1,3,s<0?0:Math.PI,11,{st:1,f:F}))}
const stumpfBild=(F,s)=>{const k=F.join()+s;let c=PL.stumpf.get(k);if(!c){c=stumpf(F,s);PL.stumpf.set(k,c)}return c};
// Gedrehte Bilder eines Schützen für Salto und Bauchklatscher, nur für die Dauer des Sturzes
function gedreht(wer,p,i,n){const f=X.figur(wer),w=84;return drehungen(w,n,g=>f.mal(g,p,i,w/2,w/2+27,false))}
// Die Tafel mit dem Baum: Köpfe aus den Bildstreifen, eine Reihe je Runde, oben der Sieger. Wird nur neu gemalt, wenn sich etwas ändert.
function tafel(K){const Bm=K.baum,n=Bm[0].feld.length,rz=Bm.length,tw=kl(Math.floor(150/n),8,13),b=Math.max(n*tw+8,44),h=rz*15+7;if(K.tafel)K.tafel.width=K.tafel.height=1;K.tafelMass={b,h,tw};
 K.tafel=leinwand(b,h,g=>{R(g,0,0,b,h,O);for(let j=0;j<h-1;j++)R(g,.5,.5+j,b-1,1,j%6===5?'#3a2a1c':'#4a3828');for(let i=0;i<b*h/40;i++)R(g,2+hs(i,3)*(b-8),2+hs(i,4)*(h-4),4,.5,'#5a4634');R(g,.5,.5,b-1,1,'#6b5440');
  const ort=(r,i)=>{const m=Bm[r].feld.length;return[b/2+(i-(m-1)/2)*(b-8)/m*1,h-4-r*15-13]};
  for(let r=0;r<rz-1;r++)for(let i=0;i<Bm[r].feld.length;i++){const a=ort(r,i),c=ort(r+1,Math.min(i>>1,Bm[r+1].feld.length-1));R(g,a[0],a[1]-2.5,.5,2.5,'#c9b98a');R(g,Math.min(a[0],c[0]),a[1]-2.5,Math.abs(a[0]-c[0])+.5,.5,'#c9b98a')}
  for(let r=0;r<rz;r++)for(let i=0;i<Bm[r].feld.length;i++){const wer=Bm[r].feld[i],[x,y]=ort(r,i),da=r<=K.reihe||(r===K.reihe+1&&K.oben.includes(wer)),w=tw-1.5,raus=K.raus.includes(wer)&&!(Bm[r+1]&&Bm[r+1].feld.includes(wer))&&da,F=K.farbe[wer],gold=r===rz-1&&K.sieger===wer;
   R(g,x-w/2-.5,y-.5,w+1,13,O);R(g,x-w/2,y,w,12,da?(gold?'#f0cc5a':F[0]):'#2a2018');R(g,x-w/2+1,y+1,w-2,10,da?'#cdbb8a':'#1d150d');if(!da){R(g,x-.5,y+4,1,1,'#5a4634');R(g,x-.5,y+6,1,1,'#5a4634');continue}
   const f=B.figur(wer),p=f.hat('still')?'still':'bereit',k=f.kopf(p,0,false);g.save();g.beginPath();g.rect(x-w/2+1,y+1,w-2,10);g.clip();f.mal(g,p,0,x-k.x,y+7-k.y,false);g.restore();
   if(raus){g.globalAlpha=.45;R(g,x-w/2+1,y+1,w-2,10,'#3f2a14');g.globalAlpha=1;for(let q=0;q<16;q++){const a=hs(q,i+r*7)*6.28,d=Math.sqrt(hs(q,i+3))*4.5;R(g,x+Math.cos(a)*d-1,y+6+Math.sin(a)*d-1,2.5,2,MIST[q%4])}R(g,x-2,y+11,1.5,2.5,MIST[1])}
   if(gold){for(let q=0;q<7;q++){const a=3.5+q*.4;R(g,x+Math.cos(a)*6.5-.5,y+3+Math.sin(a)*5,1.5,1.5,q&1?'#5f8f42':'#7fae52')}}}})}

// ══════ Aufbau ══════
function bau(K){K.welt={b:BR,h:HO};K.stunde=K.vor.stunde!=null?K.vor.stunde:K.vor.opt&&K.vor.opt.stunde!=null?K.vor.opt.stunde:12;K.raus=[];K.sieger=null;K.gleich=[];K.stuerze=[];K.spruch={};K.fertig7=false;K.sieh(MX,200,2,true);X.laden().then(()=>{if(!K.zu)aufbau(K)}).catch(()=>{})}
function aufbau(K){X.auf();if(!PL)PL={platz:platz(),karren:karren(),saeule:saeule(),tisch:tisch(),stumpf:new Map,n:0};PL.n++;K.fertig7=true;
 const L=K.leute={},neu=(n,f,x,y,o)=>L[n]=Object.assign({n,f:B.figur(f),x,y,p:null,i:0,ph:zf()*9,li:false,ruhe:'steht'},o);
 neu('g0','v2',131,305,{gast:1});neu('g1','v6',150,307,{gast:1,li:true});neu('g2','v0',169,305,{gast:1,li:true});neu('g3','v3',26,376,{gast:1});neu('g4','v8',276,378,{gast:1,li:true});neu('g5','v4',66,398,{gast:1});neu('g6','v1',236,398,{gast:1,li:true});
 neu('richter','richter',JX+2,JY-9,{ohne:1});
 const runde=K.vor.runde||{art:'drop',schuesse:[],platz:['m:12','o:witwe','o:merula','o:gallus']};K.baum=baum(runde);K.farbe=X.farben(K.baum[0].feld,K.vor.opt&&K.vor.opt.blau);K.reihe=0;K.oben=[];
 K.plank=[0,0];K.wippe=0;K.platte=[0,0];K.platteT=0;K.pf=[[],[]];K.blitz=[-9,-9];K.horn=0;K.flug=[];K.ringe=[];K.funkel=null;K.preis=0;K.preisT=-9;K.mann=[null,null];K.imWagen=[null,null];K.bebt=[0,0];K.blasenM=[];K.zieht=0;
 K.hund={x:96,y:384,p:9,li:false,geht:0};K.kr=[{x:104,y:70,p:0,li:false,h:0},{x:258,y:330,p:0,li:true,h:0}];
 for(const f of FACKELN)K.licht.push({x:f[0]+1,y:f[1]-30,r:86});K.licht.push({x:MX,y:120,r:96});K.licht.push({x:MX,y:40,r:110});
 tafel(K);K.regie=W.regie(K,SZENEN,{erst:2});if(!K.vor.runde){stell(K,0,K.baum[0].feld[0]);stell(K,1,K.baum[0].feld[1]);K.platte=[1,1]}}
function stell(K,k,wer){const S=SEITE[k],f=B.figur(wer);return K.mann[k]={n:'m'+k,k,wer,f,x:S.x,y:BY,p:null,i:0,ph:zf()*9,li:S.li,ruhe:'bereit',farbe:K.farbe[wer],eigen:K.farbe[wer]===BLAU,breit:f.id==='merula'?14:11,ohne:1,fall:null}}
const gaeste=(K,p,s)=>{for(const n in K.leute){const a=K.leute[n];if(!a.gast)continue;a.p=p;a.i=(zf()*3)|0;a.bis=K.t+s+zf()*.5;a.takt=p==='jubel'?.17+zf()*.08:0}};
const spricht=(K,a,k,o)=>{if(a)K.sag(a.n||k,X.stapel(K,'drop.spricht.'+k),()=>X.kopf(a),0,o)};
const blick=(K,y)=>{if(K.H/K.cam.z<380)K.sieh(MX,y,2)};

// ══════ Malen ══════
function brettMalen(g,k,a){const S=SEITE[k],c=Math.cos(a),s=Math.sin(a);for(let i=0;i<=LANG;i+=1){const x=S.hx-S.s*c*i,y=BY+s*i;R(g,x-1,y-.5,2.5,4,O)}for(let i=0;i<=LANG;i+=1){const x=S.hx-S.s*c*i,y=BY+s*i;R(g,x-.5,y,1.5,1.5,i%9===8?HZ[3]:HZ[0]);R(g,x-.5,y+1.5,1.5,1.5,HZ[2])}R(g,S.hx-1.5,BY-1,3,4,'#8f979d')}
function mannMalen(K,g,m){const F=m.fall;if(!F){X.mann(K,g,m);return}if(F.ab)return;const f=X.figur(m.wer);if(F.clip){g.save();g.beginPath();g.rect(m.x-50,0,100,F.clip);g.clip()}
 if(F.dreh){if(m.li){g.save();g.translate(halb(m.x),0);g.scale(-1,1);F.dreh.mal(g,0,m.y-27,-F.a);g.restore()}else F.dreh.mal(g,m.x,m.y-27,F.a)}else f.mal(g,F.p,F.i,m.x,m.y,m.li);
 if(F.dreck){const z=f.bild(F.p,F.i),hx=m.x+(m.li?-1:1)*z[6],hy=m.y+z[7];for(let q=0;q<9;q++)R(g,hx-6+hs(q,3)*11,hy-10+hs(q,4)*4+(q%3===0?(K.t*3+q)%4:0),2.5,2,MIST[q%4]);R(g,hx-4,hy-11,8,2,MIST[1])}
 if(F.clip)g.restore();if(F.sterne)for(let i=0;i<4;i++){const a=K.t*3.4+i*1.57,x=m.x+Math.cos(a)*12,y=F.sy+Math.sin(a)*4;R(g,x-.5,y-1.5,1,4,'#f6dc86');R(g,x-2,y,4,1,'#f6dc86');R(g,x-.5,y,1,1,'#fff')}}
function mal(K,g){X.rand&&X.randMalen(g,K.aus,BR,HO);if(!K.fertig7)return;g.drawImage(PL.platz,0,0,BR,HO);const L=K.leute;
 // Tafel oben, darauf Krähe; Fahnen an den Masten in der Farbe des Schützen
 {const m=K.tafelMass;g.drawImage(K.tafel,halb(MX-m.b/2),halb(69-m.h),m.b,m.h)}
 for(let k=0;k<2;k++){const S=SEITE[k],m=K.mann[k],F=m?m.farbe:['#8a7a5a','#b9ab86'];R(g,S.tx-.5,52,1.5,17,O);for(let j=0;j<7;j++){const w=Math.sin(K.t*5+j*.7+k)*1.3;R(g,S.tx+(k?-10:1)+(k?-w:w)*(j/7)*(k?1:1),53+j,9.5,1,j<4?F[0]:F[1])}R(g,S.tx-1,51,2.5,2,'#f0cc5a')}
 for(const[x0,x1]of[[82,147],[153,218]]){const b=x1-x0;for(let i=1;i<8;i++){const u=i/8,x=x0+u*b,y=226.5+Math.sin(u*3.14)*8,w=Math.sin(K.t*2.4+i+x0)*1.2,F=[['#b23c2a','#8a2a1e'],['#d8b04a','#a88030'],['#3f6f9a','#2c5274'],['#5f8f42','#456c2e']][i%4];for(let j=0;j<3;j++)R(g,x-2.5+j*.8+w*j*.28,y+j*2,5-j*1.6,2,F[j>1?1:0])}}
 // Horn auf dem Querbalken
 {const h=K.horn,w=h>0?Math.sin(K.t*40)*1.2*h:0,x=MX+w,y=78;R(g,x-1,y-3,2,4,'#3a3a3a');R(g,x-8,y,16,5.5,O);R(g,x-7.5,y+.5,11,4.5,'#c9982c');R(g,x-7.5,y+.5,11,1.5,'#f0cc5a');R(g,x+3.5,y-1,5,7.5,O);R(g,x+4,y-.5,4,6.5,'#e8bd48');R(g,x+6,y+1,1.5,3.5,'#3a2616');R(g,x-10,y+1.5,3,2.5,O);if(h>0)for(let i=0;i<3;i++){const r=5+((K.t*26+i*5)%16);for(const s of[-1,1])for(let q=-2;q<=2;q++)R(g,x+s*(9+r)-s*Math.abs(q)*1.2,y+3+q*2.2,1.5,1.5,'#fff6d0')}}
 // Wippe unter den Brettern, Strohwand, Platten, steckende Pfeile
 {const a=K.wippe,c=Math.cos(a),s=Math.sin(a);for(let i=-44;i<=44;i+=1.5)R(g,MX+c*i-1,BY+5+s*i-.5,2.5,4,O);for(let i=-44;i<=44;i+=1.5){R(g,MX+c*i-.5,BY+5+s*i,2,1.5,HZ[0]);R(g,MX+c*i-.5,BY+6.5+s*i,2,1.5,HZ[2])}for(const q of[-44,44]){R(g,MX+c*q-2,BY+2+s*q,4,3,O);R(g,MX+c*q-1.5,BY+2.5+s*q,3,2,'#8f979d')}}
 g.drawImage(PL.saeule,MX-28,96,56,52);
 for(let k=0;k<2;k++){const[fx,fy]=FELD[k],n=K.platte[k];if(n){const u=kl((K.t-K.platteT)/.3,0,1),y=fy-(1-u)*(1-u)*22;R(g,fx-.25,101,.5,y-101-RAD[n-1],'#e8dcb4');teller(g,fx,y,n)}for(const q of K.pf[k])g.drawImage(stumpfBild(q.f,k?1:-1),halb(q.x-(k?1:15)),halb(q.y-3),16,6);
  const bl=K.t-K.blitz[k];if(bl>=0&&bl<.35){const zx=k?74:226,d=zx>fx?1:-1,p=bl/.35*(22+Math.abs(zx-fx)+70),pt=q=>q<22?[fx,98-q]:q<22+Math.abs(zx-fx)?[fx+d*(q-22),76]:[zx+(d>0?3:-4),77+(q-22-Math.abs(zx-fx))];for(let q=Math.max(0,p-26);q<p;q+=2){const z=pt(q);R(g,z[0]-.5,z[1]-.5,2,2,'#fff6d0')}}}
 if(K.funkel){const f=K.funkel,u=K.t-f.t;for(let i=0;i<6;i++){const a=u*5+i*1.05,r=5+Math.sin(u*9+i)*2;R(g,f.x+Math.cos(a)*r-.5,f.y+Math.sin(a)*r-1.5,1,3,'#fff6d0');R(g,f.x+Math.cos(a)*r-1.5,f.y+Math.sin(a)*r-.5,3,1,'#f6dc86')}}
 for(const q of K.ringe){const r=(K.t-q.t)*50;if(r<2||r>26)continue;for(let i=0;i<20;i++){const a=i/20*6.28;R(g,q.x+Math.cos(a)*r,q.y+Math.sin(a)*r*.8,1.5,1.5,r>18?'#9a9ea3':'#fff6dc')}}
 // Bretter und die beiden oben
 for(let k=0;k<2;k++)brettMalen(g,k,K.plank[k]);for(let k=0;k<2;k++){const m=K.mann[k];if(m&&!(m.fall&&m.fall.unten))mannMalen(K,g,m)}
 // unten: nach der Fußlinie
 const S=[];for(const n in L)if(L[n].gast)S.push([L[n].y,()=>X.mann(K,g,L[n])]);
 for(let k=0;k<2;k++){const wx=SEITE[k].wx,bb=K.bebt[k]>0?Math.sin(K.t*50)*K.bebt[k]*1.5:0;S.push([GR,()=>{const m=K.mann[k],d=K.imWagen[k];g.save();if(k){g.translate(wx*2,0);g.scale(-1,1)}g.drawImage(PL.karren,halb(wx-28),halb(GR-48+bb),56,50);g.restore();
   // was im Mist steckt, schaut über den Rand; der Kasten deckt den Rest
   if(m&&m.fall&&m.fall.unten)mannMalen(K,g,m);if(d)mannMalen(K,g,d);
   // Preisschild am Wagen
   const u=K.t-K.preisT,hop=u<.5?Math.sin(u/.5*3.14)*5:0,px=wx+(k?-9:9),py=GR-26-hop;g.drawImage(preisBild(K,u<.5),halb(px-11),halb(py-1),22,11);
   // Fliegen und Dampf
   for(let i=0;i<4;i++){const r=K.bebt[k]>0?16:7;R(g,wx+Math.sin(K.t*2.3+i*2+k)*r+(i-1.5)*5,GR-46+Math.cos(K.t*3.1+i)*4-(K.bebt[k]>0?8:0),1,.5,'#1c1a1f')}
   for(let i=0;i<3;i++){const q=(K.t*.3+i/3+k*.4)%1;g.globalAlpha=.4*(1-q);R(g,wx-10+i*10+Math.sin(q*7+i)*3,GR-44-q*20,2+q*3,1.5+q*2,'#d8d2b0')}g.globalAlpha=1}])}
 for(const b of K.blasenM)S.push([GR+.1,()=>{const u=(K.t-b.t)/b.d;if(u<0||u>1)return;const r=1+u*2.5,y=b.y-u*9;R(g,b.x-r,y-r,2*r,2*r,O);R(g,b.x-r+.5,y-r+.5,2*r-1,2*r-1,MIST[2]);R(g,b.x-r+.5,y-r+.5,1,1,'#a08a5c')}]);
 S.push([JY-10,()=>X.mann(K,g,L.richter)]);S.push([JY,()=>{g.drawImage(PL.tisch,JX-36,JY-32,72,34);const z=K.zieht;if(z>0){R(g,JX+23,JY-26-z*8,2,12,O);R(g,JX+23.5,JY-25.5-z*8,1,11,'#b08a54');R(g,JX+21.5,JY-29-z*8,5,4,O);R(g,JX+22,JY-28.5-z*8,4,3,'#c22a24')}}]);
 const H=K.hund;S.push([H.y,()=>X.hund(K,g,H)]);for(const k of K.kr)S.push([k.fl?k.y+60:k.y+300,()=>X.kraehe(K,g,k)]);for(const f of FACKELN)S.push([f[1],()=>X.fackel(K,g,f[0],f[1])]);
 S.sort((a,b)=>a[0]-b[0]);for(const s of S)s[1]();
 K.teileMalen();for(const f of K.flug){pfeil(g,f.x,f.y,f.a,15,{f:f.f});for(let i=1;i<3;i++)R(g,f.x-Math.cos(f.a)*(17+i*5),f.y-Math.sin(f.a)*(17+i*5),3,.5,'rgba(255,250,230,'+(.5-i*.15)+')')}}
function sperre(K){if(!K.fertig7)return[];const A=[{x:MX-28,y:96,b:56,h:52}];for(const m of K.mann)if(m)A.push({x:m.x-14,y:m.y-62,b:28,h:64});return A}

// ══════ Ein Duell ══════
function*klapp(K,k,ziel,dauer,hops){const a0=K.plank[k];let t=0;while(t<dauer){t+=yield;const q=Math.min(1,t/dauer);K.plank[k]=a0+(ziel-a0)*(hops?1-Math.abs(Math.cos(q*4.71))*(1-q):q*q)}K.plank[k]=ziel}
function platsch(K,k,x,breit){const n=breit?2:1;for(let i=0;i<n;i++)K.spritz(x+(n>1?(i?10:-10):0),RIM-2,14,MIST,92,RIM+zw(2,8));for(let i=0;i<7;i++)K.teil({x:x+zw(-8,8),y:RIM-4,vx:zw(-70,70),vy:zw(-150,-80),g:420,boden:GR+zw(0,14),leb:2.4,b:3,h:2.5,f:MIST[i%4],bleibt:1});
 K.bebt[k]=1;K.wackel=.7;gaeste(K,'jubel',1.6);for(const c of K.kr)if(!c.fl&&Math.abs(c.x-x)<60)K.lauf(()=>X.flieg(K,c,c.x+zw(-20,20),c.y));const H=K.hund;if(!H.geht){H.p=15}}
// Danach steckt er im Mist: nur Kopf und Schultern schauen heraus
function*imMist(K,m,x){const k=m.k;m.x=x;m.fall={p:'mist',i:0,clip:RIM,unten:1,dreck:1};m.y=RIM+62;let t=0;while(t<.35){t+=yield;m.y=RIM+62-27*sanft(t/.35)}m.y=RIM+35;K.spritz(x,RIM-1,5,MIST,40,RIM+3);K.imWagen[k]=m;K.mann[k]=null;m.imT=K.t;
 K.lauf(function*(){yield*warte(.5);if(K.imWagen[k]===m)K.sag('mist'+k,X.stapel(K,'drop.spricht.mist'),()=>[m.x,m.y-52],0,{s:1.6})})}
const STURZ=[
 // 1: Das Brett ist weg, er nicht. Er schaut nach unten, winkt, fällt gerade hinein.
 function*(K,m,k){const F=m.fall={p:'luft',i:0};K.lauf(()=>klapp(K,k,1.45,.3,1));yield*warte(.5);F.i=1;yield*warte(.55);F.i=2;yield*warte(.42);F.i=0;let v=0;blick(K,250);while(m.y<RIM+40){const dt=yield;v+=950*dt;m.y+=v*dt;if(m.y>RIM)F.clip=RIM}platsch(K,k,m.x);F.ab=1;yield*warte(.5);yield*imMist(K,m,m.x)},
 // 2: Das Brett schnellt hoch, Salto rückwärts, kopfüber hinein. Die Beine strampeln.
 function*(K,m,k){const S=SEITE[k];let Dr=[gedreht(m.wer,'strampelt',0,8)];const F=m.fall={p:'strampelt',i:0,dreh:Dr[0],a:0};{K.lauf(function*(){yield*klapp(K,k,-.5,.12);yield*klapp(K,k,1.45,.35,1)});const x0=m.x,y0=m.y,dauer=1.16;let t=0;blick(K,220);
   while(t<dauer){t+=yield;const q=Math.min(1,t/dauer);m.x=x0+S.s*7*q;m.y=y0-190*t+290*t*t;F.a=S.s*-1*(Math.PI*3)*q;if(m.y-27>RIM-22)F.clip=RIM}
   Dr=[gedreht(m.wer,'strampelt',0,2),gedreht(m.wer,'strampelt',1,2)];F.dreh=Dr[0];
   m.y=RIM-3+27;F.a=Math.PI;F.clip=RIM;F.unten=1;platsch(K,k,m.x);t=0;while(t<1.5){t+=yield;F.dreh=Dr[(t*7|0)&1];m.y=RIM+24+Math.min(4,t*3)+Math.sin(t*14)*.6}t=0;while(t<.4){t+=yield;m.y=RIM+28+t*90}F.ab=1;F.dreh=null;Dr=null}yield*warte(.3);yield*imMist(K,m,m.x)},
 // 3: Er erwischt das Brett und hängt daran. Die Finger rutschen. Bauchklatscher.
 function*(K,m,k){const S=SEITE[k],f=X.figur(m.wer),hoch=f.bild('haengt',0)[5]/2,Dr=gedreht(m.wer,'flach',0,4),F=m.fall={p:'haengt',i:0};{K.lauf(()=>klapp(K,k,1.5,.28,1));let t=0;const x1=S.hx-S.s*5;
   while(t<.28){t+=yield;const q=t/.28;m.x=S.x+(x1-S.x)*q;m.y=BY+q*(LANG+hoch-2)}m.x=x1;m.y=BY+LANG+hoch-2;blick(K,230);t=0;while(t<1.25){t+=yield;F.i=[0,1,0,2][(t*5|0)%4];if(t>.8)m.y=BY+LANG+hoch-2+(t-.8)*8}K.wackel=.3;K.spritz(S.hx,BY+LANG,5,[HZ[0],HZ[2]],30,BY+60);
   F.dreh=Dr;F.a=S.s*Math.PI/2;let v=0;m.y-=4;while(m.y-27<RIM-9){const dt=yield;v+=950*dt;m.y+=v*dt}m.y=RIM-9+27;F.unten=1;F.clip=RIM+3;platsch(K,k,m.x,1);t=0;while(t<.5){t+=yield}t=0;while(t<1.1){t+=yield;m.y=RIM+18+t*16;F.clip=RIM;if(zf()<.12)blubb(K,m.x+zw(-14,14))}F.ab=1;F.dreh=null}yield*warte(.25);yield*imMist(K,m,m.x)},
 // 4: Das Brett kippt nur halb. Er setzt sich und rutscht hinunter, landet sitzend, versinkt mit Haltung. Dann kommt das Brett nach.
 function*(K,m,k){const S=SEITE[k],F=m.fall={p:'rutscht',i:0},a=.62,c=Math.cos(a),s=Math.sin(a);K.lauf(()=>klapp(K,k,a,.3,1));let t=0,d=16;yield*warte(.3);m.y=BY+s*d;blick(K,220);while(d<LANG+3){const dt=yield;t+=dt;d+=dt*(10+t*60);F.i=(t*6|0)&1;m.x=S.hx-S.s*c*d;m.y=BY+s*d+1}
  let vx=-S.s*26,vy=40;while(m.y<RIM+6){const dt=yield;vy+=800*dt;m.x+=vx*dt;m.y+=vy*dt;F.i=1}m.y=RIM+6;F.i=0;F.unten=1;F.clip=RIM;platsch(K,k,m.x);t=0;while(t<.7)t+=yield;t=0;while(t<1){t+=yield;m.y=RIM+6+t*13;F.clip=RIM;if(zf()<.1)blubb(K,m.x+zw(-10,10))}
  // das Brett bricht ab und fällt ihm auf den Kopf
  const o={x:m.x-6,y:BY+20,t:0};K.plank[k]=1.5;K.teil({x:o.x,y:o.y,vy:0,g:800,boden:RIM-16,leb:1.1,mal:(g,p)=>{R(g,p.x-1,p.y-1,14,4.5,O);R(g,p.x-.5,p.y-.5,13,1.5,HZ[0]);R(g,p.x-.5,p.y+1,13,2,HZ[2])}});yield*warte(.42);K.wackel=.4;F.sterne=1;F.sy=RIM-22;K.ringe.push({x:m.x,y:RIM-18,t:K.t});yield*warte(.9);t=0;while(t<.4){t+=yield;m.y=RIM+19+t*100}F.ab=1;F.sterne=0;yield*warte(.2);yield*imMist(K,m,m.x)}];
function blubb(K,x){K.blasenM.push({x,y:RIM-3,t:K.t,d:.7});if(K.blasenM.length>8)K.blasenM.shift()}
// Hinaufklettern: beide zugleich die Leiter hoch, dann aufs Brett
function*kletter(K,k,wer){const S=SEITE[k],m=stell(K,k,wer),lx=S.tx-S.s*0;m.x=lx;m.y=GR;m.p=m.f.hat('geht')?'geht':'bereit';let t=0;const d=1.15;while(t<d){t+=(yield)*(K.eil||1);const q=Math.min(1,t/d);m.y=GR+(BY-GR)*q;m.i=(t*9|0);m.x=lx+((t*9|0)&1?.5:-.5)}t=0;while(t<.3){t+=(yield)*(K.eil||1);m.x=lx+(S.x-lx)*Math.min(1,t/.3);m.i=(t*10|0)}m.x=S.x;m.y=BY;m.p=null;m.i=0;return m}
function*hinab(K,k){const m=K.mann[k];if(!m)return;const S=SEITE[k];m.p=m.f.hat('geht')?'geht':'bereit';m.li=!S.li;let t=0;while(t<.25){t+=(yield)*(K.eil||1);m.x=S.x+(S.tx-S.x)*Math.min(1,t/.25);m.i=(t*10|0)}t=0;while(t<.55){t+=(yield)*(K.eil||1);m.y=BY+(GR-BY)*Math.min(1,t/.55)*Math.min(1,t/.55);m.i=(t*10|0)}K.mann[k]=null}
function*versinke(K,k){const d=K.imWagen[k];if(!d)return;let t=0;blubb(K,d.x-5);while(t<.45){t+=(yield)*(K.eil||1);d.y=RIM+35+t*70}blubb(K,d.x+4);K.imWagen[k]=null}
// Wohin der Pfeil im Feld trifft: Meter um die Mitte der Platte, am Rand des Felds gekappt
const stelle=(k,e)=>[FELD[k][0]+kl(e.x*40,-9,9),FELD[k][1]+kl(-e.y*40,-15,15)];
function*wechsel(K,d,n,ex,letzter){const M=K.mann,last=n===d.ex.length;K.gespannt=1;K.wichtig=true;K.blasen=[];
 // neue Platten, alte Pfeile sind gezogen
 K.pf=[[],[]];K.funkel=null;K.platte=[n,n];K.platteT=K.t;blick(K,110);yield*wart(K,.5);K.horn=1;let t=0;while(t<.4){const dt=(yield)*(K.eil||1);t+=dt;K.horn=Math.max(0,1-t/.4*.5)}
 const zieh=letzter?1.15:.85;t=0;while(t<zieh){const dt=(yield)*(K.eil||1);t+=dt;K.horn=Math.max(0,K.horn-dt*3);for(const m of M)X.zieh(m,t/zieh)}t=0;const halt=letzter&&last?.6:.25;while(t<halt){t+=(yield)*(K.eil||1);for(const m of M)X.halt(m,t)}K.horn=0;
 // beide lösen im selben Bild, beide Pfeile fliegen gleich lang
 const P=[0,1].map(k=>{const a=X.sehne(M[k]),z=stelle(k,ex[k]);return{k,a,z,f:{x:a[0],y:a[1],a:Math.atan2(z[1]-a[1],z[0]-a[0]),f:M[k].farbe}}});for(const m of M)K.lauf(()=>X.los(m));K.flug=P.map(p=>p.f);const G={los:K.t,bild0:K.mess.n,da:null};K.gleich.push(G);
 t=0;while(t<FLUG){t+=yield;const q=Math.min(1,t/FLUG);for(const p of P){p.f.x=p.a[0]+(p.z[0]-p.a[0])*q;p.f.y=p.a[1]+(p.z[1]-p.a[1])*q}}K.flug=[];G.da=K.t;G.bild1=K.mess.n;
 for(const p of P){const e=ex[p.k],[x,y]=p.z;if(e.wert){K.platte[p.k]=0;K.spritz(x,y,n>2?6:11,n>2?['#f6dc86','#e8bd48','#fff2b0']:['#fffdf2','#e8dfc8','#3f6f9a'],70,BY+2);K.ringe.push({x,y,t:K.t});K.blitz[p.k]=K.t+.05}else{K.pf[p.k].push({x,y,f:M[p.k].farbe});K.spritz(x,y,5,['#e2c56a','#f0d98a','#a47d34'],30,y+26)}}if(K.ringe.length>4)K.ringe.splice(0,K.ringe.length-4);K.wackel=.25;
 const a=ex[0].wert,b=ex[1].wert;if(a!==b){gaeste(K,'jubel',1.2);yield*wart(K,.42);return}
 if(a&&b){gaeste(K,'schreck',.8);yield*wart(K,.3);
  // beide Seile los: die Wippe hält beide Bretter, es ruckt nur
  t=0;while(t<.7){t+=(yield)*(K.eil||1);const w=Math.sin(t*16)*.1*(1-t/.7);K.plank[0]=Math.abs(w)+.03*(1-t/.7);K.plank[1]=Math.abs(w)+.03*(1-t/.7);K.wippe=w*.4;for(const m of M){m.fall=t<.45?{p:'luft',i:1}:null}}K.plank=[0,0];K.wippe=0;for(const m of M)m.fall=null}
 else{gaeste(K,'lacht',1);for(const m of M)if(m.f.hat('flucht')){m.p='flucht';m.takt=.3;m.bis=K.t+.9}yield*wart(K,.9)}
 if(last){// fünf Pfeile, kein Sieger: der bessere Pfeil funkelt, der Preisrichter zieht
  const w=d.sieger===d.a?0:1,z=P[w].z;K.funkel={x:z[0],y:z[1],t:K.t};const r=K.leute.richter;r.p='hebt';blick(K,150);t=0;while(t<1.1){t+=(yield)*(K.eil||1);r.i=(t*4|0)&1;K.zieht=Math.min(1,t/.9)}K.blitz[w]=K.t;yield*wart(K,.35);r.p=null;K.zieht=0}
 else yield*wart(K,.25)}
function*duell(K,d,nr,letztes){K.szenenHalt&&K.szenenHalt();K.gespannt=1;
 // hinauf
 if(K.imWagen[0]||K.imWagen[1]){for(let k=0;k<2;k++)if(K.imWagen[k])K.lauf(()=>versinke(K,k));yield*wart(K,.5)}X.brauch([d.a,d.b]);K.plank=[0,0];K.wippe=0;K.platte=[0,0];K.pf=[[],[]];blick(K,220);const l=[K.lauf(()=>kletter(K,0,d.a)),K.lauf(()=>kletter(K,1,d.b))];let t=0;while(t<1.5){t+=(yield)*(K.eil||1);blick(K,220-70*Math.min(1,t/1.2))}
 for(let n=1;n<=d.ex.length;n++)yield*wechsel(K,d,n,d.ex[n-1],letztes);
 // einer fällt
 {let w0=0;while(!X.da(d.raus)&&w0<3)w0+=yield}const k=d.raus===d.a?0:1,m=K.mann[k],g=K.mann[1-k],art=(K.sturz0+nr)%4;K.stuerze.push(art);K.raus.push(d.raus);K.oben.push(d.sieger);K.funkel=null;
 const wip=K.lauf(function*(){let t=0;while(t<.25){t+=(yield)*(K.eil||1);K.wippe=(k?1:-1)*.16*Math.min(1,t/.2)}});if(g){g.p=g.f.hat('froh')?'froh':null;g.takt=.2;g.bis=K.t+3.6}
 yield*STURZ[art](K,m,k);K.preis++;K.preisT=K.t;tafel(K);K.spritz(MX,60,8,['#fff6d0','#f6dc86'],30,70);const r=K.leute.richter;r.p='schreibt';r.bis=K.t+1.2;r.takt=.3;blick(K,letztes?120:200);yield*wart(K,letztes?.6:1.1);K.wippe=0;K.bebt=[0,0];
 if(!letztes){yield*hinab(K,1-k);K.plank=[0,0]}K.gespannt=0}
// Schneller Vorlauf: Bei großen Bäumen laufen Klettern, Anlegen und Warten vor dem Finale schneller (K.eil), damit auch acht Schützen in 80 Sekunden fertig sind. Pfeilflug und Stürze bleiben, wie sie sind.
function*wart(K,s){while(s>0)s-=(yield)*(K.eil||1)}
function zeig(K,runde){return X.laden().then(()=>K.lauf(function*(){while(!K.fertig7)yield;const t0=K.t,Bm=K.baum,alle=[];Bm.forEach((r,i)=>r.D.forEach(d=>alle.push([d,i])));const o=K.vor.opt||{};K.sturz0=o.sturz?o.sturz-1:Math.floor(hs(runde.schuesse.length,alle.length)*4);
  // geschätzte Dauer bei normalem Tempo; ist sie zu lang, laufen alle Duelle vor dem Finale schneller
  const dz=d=>3.4+d.ex.length*3.35+(d.klar?0:1.5),FALL=4.1,vor=alle.slice(0,-1).reduce((s,q)=>s+dz(q[0]),0),fin=alle.length?dz(alle[alle.length-1][0]):0,ges=4.5+vor+fin+alle.length*FALL,f=ges>70?kl(vor/Math.max(4,70-4.5-fin-alle.length*FALL),1,4):1;K.vorlauf=f;
  gaeste(K,'jubel',1.4);K.horn=1;let t=0;const vor0=alle.length<2?3.2:1.3;while(t<vor0){const dt=yield;t+=dt;K.horn=Math.max(0,1-t);if(vor0>2&&t>1.6&&t-dt<=1.6){gaeste(K,'jubel',1.4);K.horn=1}}
  for(let j=0;j<alle.length;j++){const[d,r]=alle[j],letztes=j===alle.length-1;if(r!==K.reihe){K.reihe=r;K.oben=[];tafel(K)}K.eil=letztes?1:f;yield*duell(K,d,j,letztes)}
  // Schluss: der Sieger oben auf der Tafel, Konfetti, alle jubeln
  K.eil=1;K.reihe=Bm.length-1;K.sieger=runde.platz[0];K.oben=[K.sieger];tafel(K);K.gespannt=1;const m=K.mann.find(q=>q&&q.wer===K.sieger);if(m){m.p=m.f.hat('froh')?'froh':null;m.takt=.2;m.bis=K.t+9}gaeste(K,'jubel',3.4);K.horn=1;blick(K,110);
  for(let i=0;i<8;i++){K.spritz(MX+zw(-50,50),zw(20,60),6,['#f0cc5a','#c22a24','#4f86c0','#fff6d0','#5f8f42'],50,BY+zw(-10,20));K.horn=Math.max(0,1-i/5);yield*warte(.32)}yield*warte(.6);K.gespannt=0;K.dauer=K.t-t0}).ende)}

// ══════ Kleine Szenen ══════
const SZ=(n,art,x,y,f,wenn)=>({n,art,x,y,f,wenn});
const SZENEN=[
 SZ('hund-niest','hund',100,330,function*(K){const H=K.hund;try{H.p=5;yield*warte(.6);yield*X.trab(K,H,72,330,46);H.p=5;yield*warte(1);K.sag('hund',T('drop.spricht.hund'),()=>[H.x,H.y-16],0);K.spritz(H.x+12,H.y-10,4,['#fff','#d8d2b0'],26,H.y);H.p=15;yield*warte(.9);yield*X.trab(K,H,96,384,70)}finally{H.geht=0;H.p=9}}),
 SZ('kraehe-wagen','kraehe',207,280,function*(K){const k=K.kr[1],x=k.x,y=k.y;try{yield*X.flieg(K,k,222,RIM-6);for(let i=0;i<3;i++){k.p=1;yield*warte(.3);k.p=0;yield*warte(.25)}yield*X.flieg(K,k,x,y)}finally{k.fl=0;k.h=0}},K=>!K.imWagen[1]),
 SZ('gerede','gast',150,290,function*(K){const a=K.leute[eins(['g0','g1','g2'])];spricht(K,a,'gast');a.p='lacht';a.bis=K.t+1.4;yield*warte(2.6)}),
 SZ('gerede2','gast',150,390,function*(K){const a=K.leute[eins(['g5','g6'])];spricht(K,a,'gast');a.p='lacht';a.bis=K.t+1.4;yield*warte(2.6)}),
 SZ('welle','gast',150,300,function*(K){for(let r=0;r<2;r++)for(let i=0;i<7;i++){const a=K.leute['g'+i];a.p='jubel';a.takt=.2;a.bis=K.t+.5;yield*warte(.12)}}),
 SZ('richter-preis','tisch',JX,JY-20,function*(K){const a=K.leute.richter;try{a.p='schreibt';spricht(K,a,'richter');let u=0;while(u<2.6){u+=yield;a.i=(u*3|0)&1}}finally{a.p=null}}),
 SZ('blubb','wagen',93,280,function*(K){const k=zf()<.5?0:1;for(let i=0;i<3;i++){blubb(K,SEITE[k].wx+zw(-12,12));yield*warte(.4)}K.sag('wagen',X.stapel(K,'drop.spricht.karren'),SEITE[k].wx,RIM-14);yield*warte(1.8)}),
 SZ('fliegen','wagen',207,290,function*(K){const k=zf()<.5?0:1,a=K.leute[k?'g2':'g0'];K.bebt[k]=.4;yield*warte(.5);a.p='schreck';a.bis=K.t+1;spricht(K,a,'fliege');yield*warte(1.6);K.bebt[k]=0}),
 SZ('horn','horn',MX,80,function*(K){let t=0;K.horn=.7;while(t<.6){const dt=yield;t+=dt;K.horn=Math.max(0,.7-t)}K.sag('horn',T('drop.spricht.horn'),MX,74);yield*warte(1.6)}),
 SZ('oben-redet','oben',150,120,function*(K){const m=eins(K.mann.filter(Boolean));if(m)spricht(K,m,m.eigen?'eigen':'schuetze');yield*warte(2.6)},K=>K.mann.some(Boolean))];
function takt(K,dt){if(!K.fertig7)return;const fr=a=>{if(a.bis&&K.t>a.bis){a.p=null;a.bis=null;a.takt=0;a.i=0}if(a.takt)a.i=((K.t+a.ph)/a.takt|0)};for(const n in K.leute)fr(K.leute[n]);for(const m of K.mann)if(m)fr(m);
 for(const d of K.imWagen)if(d&&d.fall){const u=K.t-d.imT;d.fall.i=u<1.3?0:[1,0,2,0][((u-1.3)/1.1|0)%4]}for(const k of K.kr)if(!k.fl){const q=(K.t*.7+k.x)%7;k.p=q<.5?1:q>6.6?2:0}
 for(let k=0;k<2;k++)if(K.bebt[k]>0&&!K.gespannt)K.bebt[k]=Math.max(0,K.bebt[k]-dt);else if(K.bebt[k]>0)K.bebt[k]=Math.max(0,K.bebt[k]-dt*.6);if(K.horn>0&&!K.gespannt)K.horn=Math.max(0,K.horn-dt);K.blasenM=K.blasenM.filter(b=>K.t-b.t<b.d);if(K.regie)K.regie(dt)}
function tipp(K,x,y){if(!K.fertig7||K.gespannt)return;const sage=(k,X0,Y0)=>K.sag('tipp',X.stapel(K,'drop.tipp.'+k),X0==null?x:X0,Y0==null?y-6:Y0),im=(a,b,c,d)=>x>=a&&x<=b&&y>=c&&y<=d;
 for(const m of K.mann)if(m&&Math.abs(x-m.x)<13&&y<m.y+3&&y>m.y-60)return spricht(K,m,m.eigen?'eigen':'schuetze');for(const d of K.imWagen)if(d&&Math.abs(x-d.x)<14&&y<RIM&&y>RIM-30)return K.sag('mist'+d.k,X.stapel(K,'drop.spricht.mist'),()=>[d.x,d.y-52],0);
 for(const n in K.leute){const a=K.leute[n];if(Math.abs(x-a.x)<12&&y<a.y+3&&y>a.y-58){if(a.gast){a.p='lacht';a.bis=K.t+1}return spricht(K,a,a.gast?'gast':'richter')}}
 if(Math.abs(x-K.hund.x)<20&&Math.abs(y-K.hund.y+8)<14){K.hund.p=15;return sage('hund')}for(const k of K.kr)if(Math.abs(x-k.x)<9&&Math.abs(y-k.y+6)<10){K.lauf(()=>X.flieg(K,k,k.x+zw(-30,30),k.y));return sage('kraehe')}
 for(let k=0;k<2;k++)if(im(SEITE[k].wx-28,SEITE[k].wx+28,RIM-14,GR)){blubb(K,x);return sage('karren')}if(im(MX-28,MX+28,96,148))return sage('saeule');if(im(MX-60,MX+60,4,70))return sage('tafel');if(im(52,84,70,GR)||im(216,248,70,GR))return sage('turm');if(im(MX-12,MX+12,72,90))return K.szene('horn');sage('sonst')}
function frei(K){if(!K.fertig7)return;K.fertig7=false;if(K.tafel){K.tafel.width=K.tafel.height=1;K.tafel=null}X.zu();if(PL&&--PL.n<=0){for(const k of['platz','karren','saeule','tisch'])PL[k].width=PL[k].height=1;for(const c of PL.stumpf.values())c.width=c.height=1;PL=null}}
B.buehne('drop',{bau,zeig,frei,takt,mal,sperre,tipp});
})(typeof self!=='undefined'?self:this);
