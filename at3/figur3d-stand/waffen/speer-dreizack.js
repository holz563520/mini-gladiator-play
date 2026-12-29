// WAS DIE DATEI TUT: KD6e (KAMPF3D_FAHRPLAN.md): Speer und Dreizack als Formen für den Grafikchip. Vorlage Punkt für Punkt: dist/weapon-art.js (Güte 2), Maßstab: Gladius in ../waffen.js.
// y läuft den Schaft entlang, 0 = Waffenhand, x quer (Blatt und Zinken liegen in x), z = Dicke. Maße in Figurenpunkten. Der Speer ist in der Hand um ein Zehntel größer gemalt als auf seinem Bild (weaponDraw), darum g = 1,1.
// Gewicht, Schwerpunkt, Griff und Trefferstellen stehen in ../kampf-werte.js.
(function(){'use strict';const{K,fest,mix,GR}=F3;
const FORM={spear:{g:1.1,dick:1.35},trident:{g:1,dick:1.2,zinken:1}};
const stange=id=>B=>{const{g,dick:r,zinken}=FORM[id],n=B.n,T=name=>({name,gruppe:'waffe',licht:4,kn:K.waffe}),L=(P,e=2)=>P.map(([u,b,d])=>({c:[0,u*g,0],r:[b,b,d,d],u,e}));
 // Töne aus der gemalten Waffe: Kante, Metall, Rille, dunkles Eisen, Messing am Schuh und an der Tülle, Holz mit Schnur
 const ME='#a3b2ac',KL=n.stoff('spitze stange',['#dae1ca',ME,mix(ME,'#617078',.5),'#617078','#4e5b60','#34434a']),EI=n.stoff('eisen stange',['#617078','#4e5b60','#34434a','#2a363c']),GO=n.stoff('beschlag stange',['#dae1ca','#bda577','#a28b62','#7d6a49','#5f5038']),HO=n.stoff('schaft stange',['#b08a55','#694a36','#5a3f2e','#493628']),GR1=n.stoff('griffholz stange',['#ad8052','#694a36','#5a3f2e','#493628']);
 // Schaft: helle Maserung der Länge nach (drei Streifen rundum, so ist von jeder Seite einer zu sehen), alle neun Punkte ein dunkler Astknoten
 n.schlauch(T('schaft'),L([[8,r,r],[14,r,r],[20,r*.97,r*.97],[26,r,r],[32,r,r]]),q=>{const a=((q.u+9)%9+9)%9,k=Math.floor((q.u+9)/9);return a<1.2&&Math.cos((q.w-k*140)*Math.PI/180)>.45?[HO,fest(3)]:(q.w+375)%120<52?[HO,fest(0)]:[HO,0]},10);
 // Griff: schräg mit Schnur umwickelt. Dahinter der Schuh aus Messing
 n.schlauch(T('griff'),L([[-9.2,r+.3,r+.25],[0,r+.35,r+.3],[8,r+.3,r+.25],[8.1,.05,.05]],2.2),q=>[GR1,(q.u+30+q.s*(q.v>0?1:-1)*.7)%3<1.15?fest(0):0],10);
 n.schlauch(T('schuh'),L([[-12,.05,.05],[-11.9,r+.2,r+.1],[-10.4,r+.55,r+.45],[-9.1,r+.5,r+.4],[-9,.05,.05]],3),q=>[GO,q.u<-10.6&&q.s<-.2?fest(0):0],12);
 // Tülle: dunkles Eisen mit breitem Messingring
 n.schlauch(T('tuelle'),L([[31,.05,.05],[31.1,2,1.75],[33.4,2.15,1.9],[35.9,2,1.5],[36,.05,.05]],2.6),q=>q.u>31.9&&q.u<34.9?[GO,1]:[EI,1],12);
 // Blatt: flach, eine Schneide blank, dunkle Rille in der Mitte, vorn spitz
 n.schlauch(T('blatt'),L([[34.6,.05,.05],[34.7,1.9,.85],[38,2.05,.9],[41.6,2,.85],[44.6,1.35,.7],[47.4,.7,.5],[49,.2,.2]],1.6),q=>{const x=q.s,a=Math.abs(x);if(q.u<46&&a<.2)return[KL,fest(3)];if(q.u>45.5)return[KL,x<.2?fest(0):0];if(x<-.45)return[KL,fest(0)];return[KL,a>.8?1:0]},12);
 if(zinken){// Querstück und zwei Seitenzinken, so weit außen und so lang wie gemalt
  n.schlauch(T('querstueck'),[[-8.9,.05,.05],[-8.8,1.1,.9],[-4,1.15,1],[0,1.2,1.1],[4,1.15,1],[8.8,1.1,.9],[8.9,.05,.05]].map(([x,b,d])=>({c:[x,40.6,0],X:[0,1,0],Z:[0,0,1],r:[b,b,d,d],u:x,e:2.6})),q=>[KL,q.s<-.5?fest(3):0],10);
  for(const s of[-1,1])n.schlauch(T('zinke'),[[39.6,.05,.05],[39.7,1.1,.95],[44,1.05,.9],[47.6,.9,.75],[49.4,.55,.5],[50.4,.15,.15]].map(([u,b,d])=>({c:[s*7.5,u,0],r:[b,b,d,d],u,e:2})),q=>[KL,q.s<-.25?fest(0):q.s>.7?2:0],10)}};
for(const id in FORM)F3.WAFFEN[id]=stange(id);
// Nur die Waffe eines Mannes, ohne ihn (wie in dolch-kurzschwert.js, falls diese Datei allein geladen wird)
F3.nurWaffe??=m=>{const N=m.netz,I=[];for(let i=0;i<N.I.length;i+=3)if(N.V[N.I[i]*F3.BREIT+15]%128===GR.waffe)I.push(N.I[i],N.I[i+1],N.I[i+2]);return Object.assign({},m,{netz:Object.assign({},N,{I:new Uint16Array(I)})})};
})();
