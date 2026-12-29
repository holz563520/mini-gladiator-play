// WAS DIE DATEI TUT: KD2: Gladius und Scutum der 3D-Figur als Formen für den Grafikchip (weitere Waffen und Schilde kommen in KD6). y läuft die Klinge entlang, 0 = Hand.
(function(){'use strict';const{K,mix,dunkel,hell,sieben,fest,RAD}=F3;
F3.gladius=function(B){const n=B.n,T=(name,o={})=>({name,gruppe:'waffe',licht:4,kn:K.waffe,...o}),L=(P,e=2)=>P.map(([u,b,d])=>({c:[0,u,0],r:[b,b,d,d],u,e})),KL=n.stoff('klinge',['#e9ecd8','#b7c4c6','#8c9fa8','#64798a','#4d6272','#33475a']),HO=n.stoff('holz',['#a8713f','#7d4c2b','#643b23','#4a2d1c']),KN=n.stoff('bein',['#efe2bf','#d2bd92','#a88f66','#7b6545']),ME=n.stoff('messing',['#f0d38a','#cda255','#a67c3c','#745427']);
 // Klinge: in der Mitte leicht eingezogen, breite Spitze, Hohlkehle, zwei Flächen im verschiedenen Licht, eine Scharte
 n.schlauch(T('klinge'),L([[5,2.7,.85],[9,2.6,.85],[17,2.15,.85],[25,2.45,.85],[31,2.75,.8],[34.5,2.2,.7],[38,1.1,.55],[41,.25,.3]],1.5),q=>{const x=q.s,a=Math.abs(x),vorn=q.v>0?1:-1;if(a>.8)return[KL,fest(x*vorn<0?0:1)];if(q.u<29&&a<.2)return[KL,fest(4)];if(q.u>=29&&a<.13)return[KL,fest(0)];return[KL,x*vorn<0?0:2]},12);
 // Heft: Messingplatte auf ovalem Holz, Griff aus Bein mit drei Rillen, Holzkugel mit Messingniet
 n.schlauch(T('stichplatte'),L([[4.6,.05,.05],[4.7,5.2,2],[5.7,5,1.9],[5.8,.05,.05]],2.6),()=>[ME,0],14);
 n.schlauch(T('parier'),L([[2.2,.05,.05],[2.3,3.4,1.9],[3.2,5,2.3],[4.6,5.3,2.3],[4.7,.05,.05]],2.4),q=>[HO,q.u<2.9?2:0],14);
 n.schlauch(T('griff'),L([[-4.6,1.4,1.3],[2.3,1.4,1.3]]),q=>[KN,(q.u+20)%2.2<.7?2:0],10);
 n.kugel(T('knauf'),[0,-6.4,0],[2.5,2.1,2.3],()=>[HO,0],12);n.kugel(T('niet'),[0,-8.6,0],[1.1,.9,1.1],()=>[ME,0],8)};
F3.scutum=function(B){const n=B.n,b=11,hh=19,Z=20,S=17,c=F3.sieben,RO=n.stoff('schildrot',[hell('#8a2f2a',.16),'#8a2f2a','#6f2424','#521a1c']),HO=n.stoff('schildholz',['#9a7850','#7a5b39','#684c30','#523b26']),EI=n.stoff('schildeisen',c('#aab3b9')),GO=n.stoff('schildgold',['#e6c478','#c79a4c','#a67d3e','#8f6c34']);
 const seite=(vorn)=>n.flaeche({name:vorn?'schild':'schildinnen',gruppe:'schild',licht:4,kn:K.schild},Z+1,S,(i,j)=>{const a=j/(S-1)*2-1,w=a*52*RAD,R=b/.788-(vorn?0:.9),d=vorn?1:-1;return{p:[Math.sin(w)*R,-hh+2*hh*i/Z,(Math.cos(w)-1)*b/.788-(vorn?0:.9)],n:[Math.sin(w)*d,0,Math.cos(w)*d]}},[...Array(Z+1)].map((_,i)=>i*4*hh/Z),48,(z,a)=>{const x=(a*2-1)*b,y=-hh+2*hh*z/Z,rx=b-Math.abs(x),ry=hh-Math.abs(y);if(rx<1.3||ry<1.3)return[EI,vorn?0:2];if(!vorn)return[HO,Math.abs(y)<1.2?2:(Math.floor((x+20)/4.4)&1)?1:0];
  if(Math.abs(x)<.62||Math.abs(y)<.62)return[GO,1];const f=Math.abs(y)-4-Math.abs(x)*1.1;if(f>1&&f<3.3&&Math.abs(x)<7.5)return[GO,0];if(x>3&&x<4&&y>8&&y<14)return[RO,2];return[RO,0]},false);seite(true);seite(false);
 n.schlauch({name:'buckel',gruppe:'schild',licht:3,kn:K.schild},[0,30,60,86].map(a=>{const r=Math.max(.05,Math.cos(a*RAD)*4);return{c:[0,0,Math.sin(a*RAD)*3.2+.2],X:[1,0,0],Z:[0,1,0],r:[r,r,r,r],u:a}}),()=>[EI,0],16)};
F3.WAFFEN??={};{const g=F3.gladius;F3.gladius=B=>(F3.WAFFEN[B.m.waffe]||F3.WAFFEN[B.m.g?.enemyGear?.weapon?.def]||g)(B)}/* KD6a: Dateien in waffen/ tragen sich hier unter der Kennung aus weaponDefs ein (dagger, short …), alles andere bleibt der Gladius */
{const kd2=F3.scutum;F3.scutum=B=>B.m.schild.def?F3.schild(B):kd2(B)}// KD6g: alle fünf Schilde in waffen/schilde.js
})();
