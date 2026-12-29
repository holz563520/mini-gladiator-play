// WAS DIE DATEI TUT: KD3: misst den Körper für die Physik an der fertigen 3D-Figur aus (F3.baue): Stellen der Haut je Teil, mit denen er den Boden berührt, Dicke von Brust und Becken, Gewicht, Fett und Kraft des Gladiators. KD3MASSE(m) → reine Zahlen für KD3MANN, lassen sich als JSON an einen eigenen Kern schicken.
(function(){'use strict';const{TEIL,MITTE}=KD3PHYSIK,rund=v=>Math.round(v*100)/100;
window.KD3MASSE=m=>{const V=m.netz.V,K=F3.K,g0=m.gross||1,zu={[K.becken]:0,[K.brust]:1,[K.kopf]:2,[K.gesicht]:2,[K.oberarmR]:3,[K.unterarmR]:4,[K.handR]:4,[K.oberarmL]:5,[K.unterarmL]:6,[K.handL]:6,[K.schenkelR]:7,[K.wadeR]:8,[K.fussR]:9,[K.schenkelL]:10,[K.wadeL]:11,[K.fussL]:12},L=TEIL.map(()=>[]);
 for(let i=0;i<V.length;i+=F3.BREIT){const a=V[i+11],b=V[i+12],w=V[i+13],k=w>.5?b:a;if(!(k in zu))continue;const t=zu[k],p=[0,1,2].map(c=>V[i+c]+(k===K.oberarmR||k===K.oberarmL?V[i+8+c]*.8:0)/* Bizeps beim Beugen */);if(k===K.becken)p[1]+=30;else if(k===K.brust)p[1]-=F3.CY;else if(k===K.handR||k===K.handL)p[1]+=14;const f=t===2?1/g0:1;L[t].push(p.map((v,c)=>v*f-MITTE[t][c]))}
 // je Teil die äußersten Stellen in 26 Richtungen (Hülle), der Fuß mit seinen Ecken
 const D=[];for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++)if(x||y||z)D.push([x,y,z].map(v=>v/Math.hypot(x,y,z)));
 const DF=[];for(let x=-2;x<3;x++)for(let y=-2;y<3;y++)for(let z=-2;z<3;z++)if(Math.max(Math.abs(x),Math.abs(y),Math.abs(z))===2)DF.push([x,y,z].map(v=>v/Math.hypot(x,y,z)));// Kopf und Rumpf feiner
 const punkte=L.map((P,t)=>{const w=new Set();for(const d of t<3?DF:D){let b=-1e9,j=0;P.forEach((p,i)=>{const s=p[0]*d[0]+p[1]*d[1]+p[2]*d[2];if(s>b){b=s;j=i}});w.add(j)}return[...w].map(i=>P[i].map(rund))}),mm=(t,c)=>Math.max(...L[t].map(p=>Math.abs(p[c])));
 return{gewicht:m.g.weight,fett:m.g.fat,kraft:m.g.stats.strength,sw:m.sw,frau:!!m.frau,gross:g0,punkte,rumpf:{b:rund(mm(1,0)-1.5),t:rund(mm(1,2)*.82),bb:rund(mm(0,0)-1),bt:rund(mm(0,2)*.8)}}};
})();
