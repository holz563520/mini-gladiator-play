// WAS DIE DATEI TUT: KD6a (KAMPF3D_FAHRPLAN.md): Dolch und Kurzschwert als Formen für den Grafikchip. Vorlage Punkt für Punkt: dist/weapon-art.js (Güte 2), Maßstab: Gladius in ../waffen.js.
// y läuft die Klinge entlang, 0 = Hand, x quer (Schneide zu Schneide), z = Dicke. Maße in Figurenpunkten. Gewicht, Schwerpunkt, Griff und Trefferstellen stehen in ../kampf-werte.js.
(function(){'use strict';const{K,fest,mix,GR}=F3;
// spitz = ab hier läuft die Klinge zu (auf den Anteil zu), ende = Spitze, b = halbe Breite, d = halbe Dicke, scharten = [Ort, Seite]
const FORM={dagger:{spitz:21.5,ende:29.2,zu:.5,b:1.15,d:.7,scharten:[[13.4,1]]},short:{spitz:31,ende:37.6,zu:.6,b:2.15,d:.8,scharten:[[17.5,-1],[26.2,1]]}};
const klinge=id=>B=>{const f=FORM[id],n=B.n,T=name=>({name,gruppe:'waffe',licht:4,kn:K.waffe}),L=(P,e)=>P.map(([u,b,d])=>({c:[0,u,0],r:[b,b,d,d],u,e}));
 // Töne aus der gemalten Waffe: Kante, Metall, Rille, dunkles Eisen, Horn am Knauf, Holz mit Schnur
 const ME='#a3b2ac',KL=n.stoff('klinge '+id,['#dae1ca',ME,mix(ME,'#617078',.5),'#617078','#4e5b60','#34434a']),EI=n.stoff('eisen kurz',['#617078','#4e5b60','#34434a','#2a363c']),GO=n.stoff('beschlag kurz',['#dae1ca','#bda577','#a28b62','#7d6a49','#5f5038']),HO=n.stoff('griffholz kurz',['#ad8052','#694a36','#4f3729','#302c29']);
 // Klinge: gerade, erst kurz vor der Spitze läuft sie zu. Die obere Schneide blank, darunter die Rille, dann die Fläche, wie gemalt. Dazu Scharten
 n.schlauch(T('klinge'),L([[8.6,f.b,f.d],[12,f.b,f.d],[(12+f.spitz)/2,f.b,f.d],[f.spitz,f.b,f.d],[f.spitz+3,f.b*f.zu,f.d*.8],[f.ende-1,f.b*f.zu*.6,.42],[f.ende,.16,.2]],1.6),q=>{const x=q.s,a=Math.abs(x);
  for(const[u,s]of f.scharten)if(a>.4&&x*s>0&&Math.abs(q.u-u)<.6)return[KL,fest(4)];
  if(q.u>f.spitz+2)return[KL,x<.2?fest(0):0];if(x<-.42)return[KL,fest(0)];if(q.u>10&&x<(id==='dagger'?.1:.02))return[KL,fest(3)];return[KL,id==='dagger'?fest(2):a>.86?1:0]},12);
 // Parierstange: schmal, zur Hand hin heller Beschlag, zur Klinge hin dunkles Eisen
 n.schlauch(T('parier'),L([[6.2,.05,.05],[6.3,4.8,1.4],[7.4,4.9,1.5],[8.5,4.8,1.4],[8.6,.05,.05]],3.2),q=>q.u<7.45?[GO,1]:[EI,1],14);
 // Griff: Holz, leicht schräg mit Schnur umwickelt. Knauf: eckiger Klotz mit blanker Ecke
 n.schlauch(T('griff'),L([[-6.8,1.55,1.45],[0,1.6,1.5],[6.2,1.55,1.45]],2.3),q=>[HO,(q.u+30+q.s*(q.v>0?1:-1)*.6)%3<1.15?fest(0):0],10);
 n.schlauch(T('knauf'),L([[-9.5,.05,.05],[-9.4,2.1,1.7],[-8,2.4,2],[-6.7,2.3,1.9],[-6.6,.05,.05]],3.2),q=>[GO,q.u<-8.2&&q.s<-.3?fest(0):0],12)};
for(const id in FORM)F3.WAFFEN[id]=klinge(id);
// Nur die Waffe eines Mannes, ohne ihn (liegt am Boden, Bildtafel): gleiches Netz, nur ihre Dreiecke
F3.nurWaffe=m=>{const N=m.netz,I=[];for(let i=0;i<N.I.length;i+=3)if(N.V[N.I[i]*F3.BREIT+15]%128===GR.waffe)I.push(N.I[i],N.I[i+1],N.I[i+2]);return Object.assign({},m,{netz:Object.assign({},N,{I:new Uint16Array(I)})})};
})();
