// WAS DIE DATEI TUT: KD8a0 (KAMPF3D_FAHRPLAN.md): Anschluss für alle Körperrüstungen in 3D und der Mustersatz Metall, Güte 4. Laden nach form.js, vor dem ersten F3.baue.
// Von selbst kommen für jede Güte: Farben und Muster (dist/figur/ruestung.js), Saum des Rocks und Länge der Schulterkappe wie PK3a, jedes Teil einzeln weglassbar (m.panzer = {material,q} für alles oder je Teil {chestplate:{…},leftarm:{…}}).
// Ein Satz gibt nur dazu, was echte Form ist: F3.satz('metal4', {…}), Schlüssel = Stoff + Güte (leather, medium, metal), beim Arsenal das Feld modell (nr043).
//   Höhen in Figurenpunkten, um die das Blech dort höher liegt. Ein halber Punkt zeigt sich an der Kante, ein ganzer am Umriss:
//     brust(y)     y wie in FORM: Kragen −55, Brustunterkante etwa −43, Gurt −32
//     kappe(u)     u = Weg vom Schultergelenk, die Kappe endet bei RU.kappe (Güte 0 bis 6: 5 bis 9,4)
//     oberarm(u), unterarm(u) 0 bis 14 · schenkel(u), wade(u) 0 bis 15,2, jeweils vom Körper weg
//   schlitz = so viele Zeilen hoch darf das Bein durch die Lücken im Saum schauen
//   bau = {leftleg|rightleg|leftarm|rightarm|leftshoulder|rightshoulder|chestplate: (B,P,G)} baut Abstehendes. P = Farben des Stücks, G = 'R' oder 'L'. B.n (Netz), B.ausF(Farbe,P) → [Stoff,Ton], B['bein'+G] und B['arm'+G] = {F Maße, p Dicke}, B.glied, B.rumpf, B.mass. Läuft nur, wenn der Mann das Teil trägt
(function(){'use strict';const{K}=F3,RU=F3.RUESTUNG,SATZ=F3.SATZ??={};
F3.satz=(name,S)=>{if(SATZ[name])throw Error('Satz doppelt: '+name);SATZ[name]=S};
// Kniebuckel wie PK3a (RU.ab): sieben breit, sieben hoch, steht vor dem Schienbein und geht beim Beugen mit ihm mit. Für Güte 3 bis 6
F3.kniebuckel=(B,P,G,{breit=3.6,hoch=3.6,vor=2.2}={})=>{const{F,p}=B['bein'+G],T=RU.toene(P),E=P.mat==='medium'?T.e:T,Z=P.q>=5?T.b:E,z=F.v[0]+p;
 B.n.schlauch({name:'knie',gruppe:G==='R'?12:13/* eigene Gruppe, damit er eine dunkle Kante bekommt */,kn:K['wade'+G],licht:0},[[-1,.05],[-1,.74],[-.6,.96],[-.1,1],[.5,.96],[1,.74],[1,.05]].map(([v,f])=>({c:[0,v*hoch+.5,z-1.6],r:[breit*f,breit*f,(1.6+vor)*f,1.6*f],u:v*hoch+.5,e:3})),q=>B.ausF(q.u>=1.9?Z.d:q.u>-1.6&&q.u<.6&&q.s>-.7&&q.s<.15&&q.v>0?E.l:Z===E?E.g:q.u<-1.6?Z.l:E.g,P),16)};
(F3.ZUSATZ??=[]).push(B=>{for(const d of F3.TEILE){const P=B.ruestung[d];P?.satz?.bau?.[d]?.(B,P,d[0]==='r'?'R':'L')}});

// ══════ Metall, Güte 4 ══════ Muster: Kragen und Gurtkante getrieben, Schulterkappe aus zwei Schienen mit Wulst, Stulpen, Beinschienen mit Rand, Kniebuckel
const knie=(B,P,G)=>F3.kniebuckel(B,P,G);
F3.satz('metal4',{schlitz:1,
 brust:y=>y<-53.2?.55:y>-34.2?.5:0,
 kappe:u=>u>5.9?.35:u>3.4?-.1:.25,
 unterarm:u=>u<3?.45:u>10.5?.3:0,
 wade:u=>u>8.6&&u<11.2?.5:0,
 bau:{leftleg:knie,rightleg:knie}});
})();
