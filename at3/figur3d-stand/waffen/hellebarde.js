// WAS DIE DATEI TUT: KD6f (KAMPF3D_FAHRPLAN.md): Hellebarde der 3D-Figur, Punkt für Punkt nach der gemalten Waffe (halberd in dist/weapon-art.js). y läuft den Schaft entlang, 0 = rechte Hand, die linke fasst 7 Punkte dahinter. Ihre Zahlen stehen in kampf-werte.js (klinge.halberd) und schaden-werte.js (halberd).
(function(){'use strict';const{K,fest}=F3;
(F3.WAFFEN??={}).halberd=F3.hellebarde=B=>{const n=B.n,T=(name,o={})=>({name,gruppe:'waffe',licht:4,kn:K.waffe,...o}),L=(P,e=2)=>P.map(([u,b,d])=>({c:[0,u,0],r:[b,b,d,d],u,e})),
 KL=n.stoff('klinge',['#e9ecd8','#b7c4c6','#8c9fa8','#64798a','#4d6272','#33475a'])/* derselbe Stahl wie der Gladius */,HO=n.stoff('schaft',['#b08a55','#7d5a3a','#694a36','#493628']),WI=n.stoff('wicklung',['#b98a58','#8f6540','#694a36','#4a3022']),ME=n.stoff('messing',['#f0d38a','#cda255','#a67c3c','#745427']);
 // Schaft: heller Streifen im Licht, alle neun Punkte eine Kerbe. Griff schräg mit Leder umwickelt, Messingkappe am Ende
 n.schlauch(T('schaft'),L([[7.9,.05,.05],[8,1.25,1.25],[39,1.25,1.25],[39.1,.05,.05]]),q=>[HO,(q.u+9)%9<1&&q.s>-.2?fest(3):0],10);
 n.schlauch(T('griff'),L([[-9.6,1.55,1.55],[8,1.55,1.55],[8.1,.05,.05]]),q=>[WI,fest((q.u+20+(q.w+180)/90)%4<2?0:2)],12);
 n.schlauch(T('kappe'),L([[-11.4,.05,.05],[-11.3,1.7,1.7],[-9.4,1.9,1.9],[-9.3,.05,.05]]),()=>[ME,0],10);
 // Beil: ein Mond quer über dem Schaft, die Hörner zeigen zur Hand. [quer, hinten, vorn, halbe Dicke], in der Mitte dick, weil der Schaft hindurchgeht
 const M=[[-12.3,29.5,30,0.15],[-11.2,29.3,31.4,0.4],[-9.4,29.5,33.8,0.6],[-6.6,30.1,35.6,0.8],[-3.8,30.9,36.9,1.1],[-1.8,31.6,37.5,1.75],[0,32,37.7,1.85],[1.8,31.6,37.5,1.75],[3.8,30.9,36.9,1.1],[6.6,30.1,35.6,0.8],[9.4,29.5,33.8,0.6],[11.2,29.3,31.4,0.4],[12.3,29.5,30,0.15]];
 n.schlauch(T('beil'),M.map(([x,a,b,d])=>({c:[x,(a+b)/2,0],X:[0,1,0],Z:[0,0,1],r:[(b-a)/2,(b-a)/2,d,d],u:x,e:1.6})),q=>{const a=Math.abs(q.u);if(q.s<-.62)return[KL,fest(0)];/* geschliffene Innenseite, hell wie im Bild */if(q.s>.72)return[KL,fest(3)];if(a<1.6&&Math.abs(q.s)<.3)return[KL,fest(4)];/* Niet */if(q.u>7.6&&q.u<8.5&&q.s>.2)return[KL,fest(4)];/* Scharte */return[KL,q.s<-.1?0:1]},14);
 // Tülle mit Messingring, dahinter die Stoßspitze
 n.schlauch(T('tuelle'),L([[37.6,.05,.05],[37.7,2.3,1.9],[42.6,2.3,1.7],[42.7,.05,.05]],2.4),q=>q.u>39&&q.u<41.6?[ME,0]:[KL,fest(5)],12);
 n.schlauch(T('spitze'),L([[42.4,2.3,1.1],[45,2.5,1.1],[49.5,2.4,1],[53,1.4,.75],[56.7,.25,.3]],1.5),q=>{const x=q.s,a=Math.abs(x),vorn=q.v>0?1:-1;if(a>.8)return[KL,fest(x*vorn<0?0:1)];if(a<.26&&q.u<54)return[KL,fest(4)];return[KL,x*vorn<0?0:2]},12);
 // Haken: schmale Zunge schräg nach vorn, nur auf einer Seite
 n.schlauch(T('haken'),[[1.6,40.4,1.9,.9],[4,42.2,1.6,.8],[7,44.6,1.2,.6],[9.4,46.6,.5,.3]].map(([x,y,b,d])=>({c:[x,y,0],X:[.62,-.78,0],Z:[0,0,1],r:[b,b,d,d],u:x,e:1.7})),q=>[KL,fest(q.s>.3?2:1)],10)};
})();
