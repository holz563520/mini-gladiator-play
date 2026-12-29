// WAS DIE DATEI TUT: KD6d (KAMPF3D_FAHRPLAN.md): Keule, Streitkolben und Hammer als Formen für den Grafikchip. Vorlage Punkt für Punkt: dist/weapon-art.js (Güte 2), Maßstab: Gladius in ../waffen.js.
// y läuft den Stiel entlang, 0 = Hand, z = Dicke. x zeigt zur Schlagseite wie bei den Klingen: Beim Hammer liegt dort die flache Schlagfläche, gegenüber der Dorn (so hält ihn das Spiel seit FS24). Maße in Figurenpunkten. Gewicht, Schwerpunkt, Griffe und Trefferstellen stehen in ../kampf-werte.js.
(function(){'use strict';const{K,fest,mix}=F3,ZU=.05,ME='#a3b2ac';
const werkzeug=(B,art)=>{const n=B.n,T=name=>({name,gruppe:'waffe',licht:4,kn:K.waffe}),
 // Töne aus der gemalten Waffe
 EI=n.stoff('eisen stumpf',['#dae1ca',ME,mix(ME,'#617078',.5),'#617078','#4e5b60','#34434a']),DU=n.stoff('eisen dunkel',['#617078','#4e5b60','#34434a','#2a363c']),GO=n.stoff('beschlag stumpf',['#dae1ca','#a28b62','#7d6a49','#5f5038']),GR=n.stoff('griffholz stumpf',['#ad8052','#694a36','#4f3729','#302c29']),ST=n.stoff('stielholz stumpf',['#b08a55','#694a36','#4f3729','#302c29']),
 L=(P,e=2)=>P.map(([u,b,d=b,x=0])=>({c:[x,u,0],r:[b,b,d,d],u,e})),
 rohr=(name,P,farbe,S=12,e=2)=>n.schlauch(T(name),L([[P[0][0]-.05,ZU,ZU,P[0][3]||0],...P,[P.at(-1)[0]+.05,ZU,ZU,P.at(-1)[3]||0]],e),farbe,S);
 // Knauf: heller Beschlag. Griff: Holz, schräg mit Schnur umwickelt. Stiel: dunkles Holz mit hellem Strich, bei Eisen mit zwei Schienen und Nieten
 rohr('knauf',[[-11.4,1.7],[-10.8,2.1],[-8.9,2.1]],q=>[GO,q.u<-10.3&&q.s<0?fest(0):1],12,3);
 rohr('griff',[[-8.8,1.65],[7.8,1.6]],q=>[GR,(q.u+30+q.s*(q.v>0?1:-1)*.7)%3<1.5?fest(0):fest(1)],10);
 const stiel=(bis,schiene,nieten=[])=>rohr('stiel',[[7.8,1.3],[schiene?schiene-.2:bis/2+4,1.3],[schiene||bis/2+4.2,schiene?1.75:1.3],[bis,schiene?1.75:1.3]],q=>{if(schiene&&q.u>schiene&&Math.abs(q.s)>.5)return nieten.some(u=>Math.abs(q.u-u)<.6)?[EI,fest(1)]:[DU,fest(q.s<0?1:2)];return[ST,Math.abs(q.s)<.35?fest(0):1]},10);
 // Platte oder Zacke quer zum Stiel: Ringe [Abstand vom Stiel, Mitte am Stiel, halbe Breite, halbe Dicke], w = Richtung um den Stiel
 const quer=(name,P,w,farbe,S=8,e=2)=>{const c=Math.cos(w),s=Math.sin(w);return n.schlauch(T(name),P.map(([a,u,b,d])=>({c:[a*c,u,a*s],X:[0,1,0],Z:[-s,0,c],r:[b,b,d,d],u:a,e})),farbe,S)};
 return{n,T,EI,DU,GO,L,rohr,stiel,quer}};
F3.WAFFEN.club=B=>{const{n,rohr,stiel,EI,DU}=werkzeug(B),KE=n.stoff('keulenholz',['#c09a63','#93653e',mix('#93653e','#352c26',.35),mix('#93653e','#352c26',.6),'#352c26']);stiel(11);
 // Kopf: ein dicker Ast, wächst krumm nach vorn, oben abgerundet. Maserung, ein Astloch, eine Kerbe
 const P=[[9,1.7,1.7,0],[11.5,3.3,3.2,.1],[13.5,4.3,4.1,.1],[18,4.9,4.6,0],[23,5.6,5.2,.3],[26,4.8,4.5,.3],[28,2.9,2.7,-.1],[28.6,1.3,1.3,-.2]],dick=u=>{let i=0;while(P[i+1][0]<u)i++;const f=(u-P[i][0])/(P[i+1][0]-P[i][0]);return[1,2,3].map(k=>P[i][k]+(P[i+1][k]-P[i][k])*f)};
 rohr('keule',P,q=>{const ast=((q.w-20)/24)**2+((q.u-18.2)/1.5)**2;if(ast<.35)return[KE,fest(4)];if(ast<1)return[KE,fest(2)];if(Math.abs(q.u-26)<.7&&q.w>95&&q.w<150)return[KE,fest(3)];const m=(q.w+360+Math.sin(q.u*.5)*9)%60;if(m>30&&m<38&&q.u>13&&q.u<25&&Math.floor((q.w+360)/60)%2)return[KE,fest(0)];return[KE,m<9&&(q.u*1.3+Math.floor((q.w+360)/60)*5)%9<5?2:0]},16,2.2);
 // Zwei Eisenreifen mit blanker Mitte und einer Niete
 for(const u of[14.5,22.5])rohr('reif',[u-1.4,u,u+1.4].map(v=>{const[b,d,x]=dick(v);return[v,b+.45,d+.45,x]}),q=>Math.abs(q.u-u)<.55?[EI,Math.abs(q.w%90)<8?fest(0):1]:[DU,1],16,2.2)};
F3.WAFFEN.mace=B=>{const{rohr,stiel,quer,EI,DU,GO}=werkzeug(B);stiel(16.2,9,[11.5,14.5]);
 rohr('kragen',[[16.1,2.8],[18.9,2.8]],q=>q.u>17&&q.u<18?[GO,1]:[DU,1],14);
 // Kern: kleine Eisenbirne, davor die Spitze
 rohr('kern',[[18.9,2.6],[20.2,3.1],[22,3.9],[28,3.9],[30,3.1],[31,1.6]],q=>q.u<20.4||q.u>29.6?[EI,fest(4)]:[EI,Math.abs((q.w+390)%60-30)>22&&q.u>21.5&&q.u<28.5?fest(0):fest(1)],14);
 rohr('spitze',[[30.8,1.5],[33.5,.95],[36.4,.35]],q=>[EI,q.s<0?fest(0):0],8);
 // Sechs Schlagblätter rundum, jedes mit drei Zacken: schräg nach hinten, gerade, schräg nach vorn
 for(let i=0;i<6;i++)for(const[u,t,h,b]of[[21.3,17.6,8.4,1.7],[25,25,10.4,1.9],[28.7,32.4,8.4,1.7]])quer('zacke',[[3,u,b,.8],[4.6,u+(t-u)*.25,b*.85,.75],[(4.6+h)/2,u+(t-u)*.6,b*.6,.65],[h,t,.35,.35]],i*Math.PI/3,q=>[EI,q.u>h-1.8?fest(0):q.u<4.5?fest(3):q.s*(t<u?-1:1)>.2?fest(3):fest(1)],6)};
F3.WAFFEN.hammer=B=>{const{rohr,stiel,quer,EI,DU}=werkzeug(B);stiel(25.6,15,[18.5,22.5]);
 rohr('kragen',[[24.9,2.6],[26.1,2.6]],()=>[DU,1],12);
 // Block um den Stiel, vorn die kurze Stoßspitze
 rohr('block',[[26.1,2.9,2.7],[27,3.3,3],[31.5,3.3,3],[32.4,2.9,2.7]],q=>[EI,q.u>31?1:0],12,4);
 rohr('spitze',[[32.3,1.5],[35.5,.95],[39,.35]],q=>[EI,q.s>0?fest(0):fest(3)],8);
 // Hals und flache Schlagfläche, nach außen breiter, am Rand acht stumpfe Zähne
 quer('hals',[[2.9,29.5,2,2],[5,29.5,1.7,1.7],[7.6,29.5,2.1,2],[8.4,29.5,2.6,2.4],[9.7,29.5,4.4,3.6],[10.6,29.5,4.5,3.7],[10.65,29.5,ZU,ZU]],0,q=>q.u>10.6?[EI,2]:q.u>9.8?[EI,fest(0)]:q.u<4.1?[EI,fest(4)]:[EI,q.s>.45?1:0],12,4);
 for(const u of[25.7,28.2,30.8,33.3])for(const z of[-2.4,2.4])rohrZahn(B,EI,u,z);
 // Dorn: krumm zum Mann hin gebogen wie ein Rabenschnabel
 quer('dorn',[[2.9,29.5,1.9,1.6],[5,29.5,1.6,1.4],[8,29,1.45,1.2],[11.5,27.8,1.15,1],[14.5,26.4,.8,.75],[17.3,25,.35,.35]],Math.PI,q=>[EI,q.u<4.1?fest(4):q.s<-.2?fest(0):q.s>.5?1:0],8)};
const rohrZahn=(B,EI,u,z)=>B.n.schlauch({name:'zahn',gruppe:'waffe',licht:4,kn:K.waffe,ohneKante:1},[[10.5,.7],[11.6,.6],[11.65,ZU]].map(([a,b])=>({c:[a,u,z],X:[0,1,0],Z:[0,0,1],r:[b,b,b,b],u:a,e:4})),()=>[EI,fest(0)],4);
})();
