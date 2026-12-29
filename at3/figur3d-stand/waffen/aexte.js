// WAS DIE DATEI TUT: KD6c (KAMPF3D_FAHRPLAN.md): Axt und Doppelaxt als Formen für den Grafikchip. Vorlage Punkt für Punkt: dist/weapon-art.js (axe und doubleaxe, Güte 2), Maßstab: Gladius in ../waffen.js.
// y läuft den Stiel entlang, 0 = Hand, x quer (die Schneide der Axt zeigt nach +x, im Schlag nach vorn), z = Dicke. Maße in Figurenpunkten. Gewicht, Schwerpunkt, Griff und Trefferstellen stehen in ../kampf-werte.js.
(function(){'use strict';
// auge = Mitte des Kopfes am Stiel · blatt: [quer, von, bis (am Stiel), halbe Dicke], vom Auge zur Schneide immer dünner · schneide: [am Stiel, quer] · narben = dunkle Stellen im Blatt, scharte = Kerbe in der Schneide
const FORM={
 axe:{auge:26.5,seiten:[1],blatt:[[1.6,24,29,1.45],[3,24,29,1.4],[5,22.8,29.7,1.25],[6,22,30.4,1.15],[6.4,18.2,30.7,1.1],[8.2,17,31.6,.95],[10.4,18.8,31.6,.75],[11.7,20.8,30.2,.5],[12.8,22.4,26.8,.2]],schneide:[[17.4,8.4],[19.5,10.5],[22.5,12.4],[26.5,12.4],[29.6,11.4],[31.4,9.4]],narben:[[25.5,8.5],[21.5,7.5]],scharte:28.2},
 doubleaxe:{auge:28.5,seiten:[1,-1],blatt:[[1.6,26,31,1.45],[3,26,31,1.4],[6,24.2,32.8,1.2],[8,21,36,1],[10,21,36,.8],[11.2,24,33.2,.5],[12.4,26.6,30.4,.2]],schneide:[[21.4,9.4],[24.5,11.3],[28.5,12],[32.5,11.3],[35.6,9.4]],narben:[[26.5,8.5],[31.5,7]],scharte:25.6}};
const abstand=(P,u,x)=>{let m=99;for(let i=1;i<P.length;i++){const[a,b]=P[i-1],[c,d]=P[i],f=Math.max(0,Math.min(1,((u-a)*(c-a)+(x-b)*(d-b))/((c-a)**2+(d-b)**2)));m=Math.min(m,Math.hypot(u-a-f*(c-a),x-b-f*(d-b)))}return m};
const axt=id=>B=>{const{K,fest,mix}=F3,f=FORM[id],n=B.n,m=f.auge,T=name=>({name,gruppe:'waffe',licht:4,kn:K.waffe}),L=(P,e=2)=>P.map(([u,b,d])=>({c:[0,u,0],r:[b,b,d,d],u,e}));
 // Töne aus der gemalten Waffe: Metall, blanke Schneide, Schliff, Hals, Umriss, Holz mit Lichtkante, Schnur, Messing
 const ME='#a3b2ac',KL=n.stoff('axtblatt',['#b6c3b8',ME,mix(ME,'#617078',.5),'#617078','#4e5b60','#34434a']),BL=n.stoff('axtschneide',['#dae1ca','#dae1ca','#bcc7b8',ME]),HO=n.stoff('axtstiel',['#b08a55','#694a36','#573d2d','#493628']),GR=n.stoff('axtgriff',['#ad8052','#694a36','#4f3729','#302c29']),GO=n.stoff('axtmessing',['#dae1ca','#a28b62','#7d6a49','#5f5038']);
 // Stiel mit Lichtkante und Kerben, Griff mit schräger Schnur, Messingkappe am Ende
 n.schlauch(T('stiel'),L([[-11,1.15,1.15],[8,1.2,1.2],[m-3,1.2,1.2],[m+4.5,1.2,1.2],[m+4.6,.05,.05]]),q=>q.u>8&&(q.u+9)%9<1?[HO,fest(3)]:[HO,q.s<-.25?3:0]/* Lichtkante auf der Rückseite, nur wo Licht hinkommt */,8);
 n.schlauch(T('griff'),L([[-8.2,1.6,1.5],[0,1.6,1.5],[8,1.6,1.5],[8.1,.05,.05]],2.3),q=>(q.u+30+q.s*(q.v>0?1:-1)*1.1)%3<1.15?[GR,fest(0)]:[GR,0],10);
 n.schlauch(T('kappe'),L([[-11.1,.05,.05],[-11,2.1,1.9],[-8.1,2.1,1.9],[-8,.05,.05]],3),q=>[GO,q.u<-9.6&&q.s<-.3?fest(0):0],12);
 // Auge: Eisen um den Stiel, vorn und hinten dunkel abgesetzt, zwei Messingkeile
 n.schlauch(T('auge'),L([[m-3.4,.05,.05],[m-3.3,2.2,2.1],[m,2.3,2.2],[m+3.3,2.2,2.1],[m+3.4,.05,.05]],3.2),q=>{const d=Math.abs(q.u-m);if(d>2.5)return[KL,fest(5)];if(d<.55&&Math.abs(q.s)<.5)return[GO,1];return[KL,0]},14);
 // Blatt: Ringe vom Auge bis zur Schneide, flach, zur Schneide hin dünn. Hals dunkler, Schliff als dunkle Linie, Schneide blank
 for(const s of f.seiten)n.schlauch(T('blatt'),f.blatt.map(([x,a,b,d])=>({c:[x*s,(a+b)/2,0],X:[0,1,0],Z:[0,0,1],r:[(b-a)/2,(b-a)/2,d,d],u:x,e:3.4})),q=>{const x=q.u;let i=0;while(i<f.blatt.length-2&&f.blatt[i+1][0]<x)i++;const A=f.blatt[i],C=f.blatt[i+1],g=(x-A[0])/(C[0]-A[0]),a=A[1]+(C[1]-A[1])*g,b=A[2]+(C[2]-A[2])*g,u=(a+b)/2+q.s*(b-a)/2,d=abstand(f.schneide,u,x);
  if(d<1.05)return Math.abs(u-f.scharte)<.55&&s>0?[KL,fest(4)]:[BL,0];if(d<1.95)return[KL,fest(3)];if(x>3.3&&x<5)return[KL,fest(4)];for(const[v,y]of f.narben)if(Math.abs(u-v)<.5&&Math.abs(x-y)<.5)return[KL,fest(5)];return[KL,0]},16);
 // Rücken: nur die Axt hat einen, kleiner Klotz gegenüber der Schneide
 if(f.seiten.length<2)n.schlauch(T('ruecken'),[[-1.6,2.4,1.5],[-3.9,2.3,1.4],[-4,.05,.05]].map(([x,b,d])=>({c:[x,m,0],X:[0,1,0],Z:[0,0,1],r:[b,b,d,d],u:-x,e:3.2})),q=>[KL,q.u>3.2?fest(3):2],12)};
F3.WAFFEN??={};for(const id in FORM)F3.WAFFEN[id]=axt(id);F3.AEXTE={FORM};
})();
