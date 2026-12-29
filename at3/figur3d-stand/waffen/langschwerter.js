// WAS DIE DATEI TUT: KD6b (KAMPF3D_FAHRPLAN.md): Langschwert und Zweihandschwert der 3D-Figur, Punkt für Punkt nach der gemalten Waffe (dist/weapon-art.js, long und greatsword). y läuft die Klinge entlang, 0 = Mitte der Waffenhand, x = Schneide, z = flache Seite.
// Gewählt über die Waffe des Mannes (F3.WAFFEN in waffen.js, Kennungen long und greatsword). Gewicht, Schwerpunkt, Griffstellen und Trefferstellen für die Physik: Zeile KD6b in kampf-werte.js.
(function(){'use strict';
// Maße in Figurenpunkten, aus dem Bild abgelesen (ohne den gemalten Umriss, den malt chip.js). Das Zweihandschwert malt das Spiel 1,22-fach, das ist hier schon eingerechnet
const MASS={
 long:      {spitze:50,schulter:43.5,breit:2.15,dick:.85,parier:[6.4,8.7],quer:4.9,griff:[-7,6],knauf:[-9.2,-6.4],kn:1.9,rillen:3},
 greatsword:{spitze:67,schulter:59,breit:2.7,dick:1,parier:[7.9,10.4],quer:10.8,griff:[-17,7.3],knauf:[-19.7,-16.2],kn:2.3,rillen:3.66}};
const schwert=A=>B=>{const n=B.n,{K,fest}=F3,T=name=>({name,gruppe:'waffe',licht:4,kn:K.waffe}),L=(P,e=2)=>P.map(([u,b,d])=>({c:[0,u,0],r:[b,b,d,d],u,e}));
 const KL=n.stoff('klinge',['#e9ecd8','#b7c4c6','#8c9fa8','#64798a','#4d6272','#33475a']),EI=n.stoff('parierstahl',['#617078','#4a5a62','#34434a','#2b383f']),HO=n.stoff('griffholz',['#8a6246','#694a36','#533a2b','#3d2b21']),WI=n.stoff('wicklung',['#c79a66','#ad8052','#8a643f','#694a36']),GO=n.stoff('altgold',['#cdb282','#a28b62','#80694a','#5f4c36']);
 const[p0,p1]=A.parier,[g0,g1]=A.griff,[k0,k1]=A.knauf,b=A.breit,d=A.dick,S=A.schulter,E=A.spitze;
 // Klinge: gerade und gleich breit bis kurz vor die Spitze, helle Schneide, dunkle Rinne in der Mitte, zwei Flächen
 n.schlauch(T('klinge'),L([[p1-.4,b,d],[(p1+S)/2,b,d],[S,b,d*.95],[(S+E)/2,b*.62,d*.75],[E-1,b*.2,.4],[E,.12,.2]],1.5),q=>{const x=q.s,a=Math.abs(x),vorn=q.v>0?1:-1;if(a>.72)return[KL,fest(1)];if(q.u<S-1&&a<.34)return[KL,fest(3)];if(q.u>=S-1&&a<.15)return[KL,fest(0)];return[KL,x*vorn<0?0:2]},12);
 // Parierstange: gerader dunkler Stahl, in der Mitte ein Streifen aus altem Gold
 const m=(p0+p1)/2,g=(p1-p0)*.22;n.schlauch(T('parier'),L([[p0,.05,.05],[p0+.05,A.quer,1.3],[p1-.05,A.quer,1.3],[p1,.05,.05]],3.4),q=>[Math.abs(q.u-m)<g?GO:EI,0],14);
 // Griff: Holz mit schräger Wicklung, Knauf: kantiges Stück Altgold
 n.schlauch(T('griff'),L([[g0,1.5,1.35],[g1,1.5,1.35]]),q=>{const r=((q.u+q.s*1.1)%A.rillen+A.rillen)%A.rillen;return r<A.rillen*.4?[WI,0]:[HO,0]},10);
 n.schlauch(T('knauf'),L([[k0,.05,.05],[k0+.05,A.kn,1.7],[k1-.05,A.kn,1.7],[k1,.05,.05]],3.6),()=>[GO,0],12)};
F3.WAFFEN??={};for(const w in MASS)F3.WAFFEN[w]=schwert(MASS[w]);F3.LANGSCHWERTER={MASS};
})();
