// WAS DIE DATEI TUT: Der Käfigkarren vor dem Beastrium (TIERTURNIER_FAHRPLAN.md, Schritt TK11): self.L4KAEFIGKARREN. Steht vor dem Beastrium, lädt die Tiere eines Turniers, fährt über den Hof durchs Tor
// hinaus und kommt wieder heim. Zeigt nur, was tierturnier.js (TK10) meldet: at3:tierturnier und zustand.tierturnier (gefragt wird nie), Feld lauf {st, ab, an, heim, tiere, tote, ochse} und letzt. Keine Rechnung, nichts im Spielstand.
// · Alles aus der Weltuhr: lage(stand, tick) ist eine reine Rechnung (auch in Node). Mitten in der Fahrt laden, Pause, 2×, 3×: Der Karren steht immer da, wo er zu dieser Zeit hingehört. Wer sofort wieder
//   heimgerufen wird, fährt dieselbe Strecke rückwärts zurück (ohne Sprung). Die Heimfahrt endet genau in dem Augenblick, in dem der Weltkern die Tiere wieder daheim meldet.
// · Karren: Kästen, Räder, Laterne aus karrenbau.js. Vier eigene Baupläne werden dort angehängt (Käfig, Käfig offen mit Rampe, Dach, Plane, dazu das Bündel unter der Plane), je Fahrtrichtung (48) in Häppchen
//   vorgezeichnet, höchstens SPEICHER Richtungen bleiben liegen. Zugtier aus dem Stier-Editor (stier.js, stier-zug.js: Joch), Tiere aus ihren 1.0-Zeichnern (hund, katze, baer, stier, hahn), alles in einem
//   eigenen Hintergrundkern, nur solange gebraucht. Nichts davon ist gemalt.
// · Drunter und drüber: fernes Rad, hintere Lage (Boden, hintere Stäbe), Tiere nach Tiefe, vordere Lage (vordere Stäbe), nahes Rad, Dach, Laterne. Der Ochse ist ein eigenes Teil mit eigener Fußlinie,
//   die Stricke laufen von den Jochenden zum Querholz der Deichsel.
// · Bär und Katze schauen immer zum Betrachter (ihre Zeichner kennen keine Rückansicht): fährt der Karren weg vom Betrachter, sehen sie hinten hinaus und drehen sich sonst mit ihrem echten Wenden um. Rinder
//   stehen immer nach vorn, Hunde sitzen. Hunde und Hähne gibt es nur von der Seite.
// · Tot heim: Plane über dem ganzen Käfig (oder ein stilles Bündel neben dem, der lebt), Schilder ohne Schrift, kein Wimpel, kein Staub, keine Fliegen, kein Witz. Die Plane bleibt bis Mitternacht.
// · Zugtier: das eigene Rind aus tkMeld (ochse), wenn es wirklich fort ist, sonst Rabies’ Ochse. So steht kein Rind an zwei Orten.
// Leistung: außer Sicht keine Zeichnung, im Stand werden nur neue Bilder des Ochsen und die kleinen Stellen von Laterne, Wimpel und Fliegen gemalt. Texte sprache/kaefigkarren-en.json. Notausschalter ?tk11=0, ?tk=0 (auch ?mv5=0).
// Werkzeug tools/tk11-karren.cjs, Test tests/at3-tk11.cjs.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,KB=root.AT3KARRENBAU||(NODE?require('./karrenbau.js').AT3KARRENBAU:null);if(!KB)return;
var TAU=Math.PI*2,K=KB.K,L=KB.L,RG=KB.RG,HN=48,TAG=12000,GR=3;
// Vorschläge (Regel 11). Zeiten in Ticks (20 je Sekunde bei 1×), Wege in Bodenpunkten (Bild: senkrecht × K)
var Z={v:3.1,ruck:36,auf:26,zu:26,abstand:46,geh:2.1,ruhe:24};
// ══════ Platz und Wege ══════ Der Ochse geht den Weg, das Querholz hängt HO hinter ihm, die Achse L hinter dem Querholz
var HO=37,PLATZ={x:1161,y:694,h:20/HN*TAU},SPERRE=[{x:1111,y:676,w:92,h:34},{x:1027,y:708,w:88,h:28},{x:984,y:688,w:30,h:8}];
function am(P,a,b,c){var co=Math.cos(P.h),si=Math.sin(P.h);return[P.x+a*co-b*si,P.y+(a*si+b*co)*K-(c||0)]}
var OP=am(PLATZ,L+HO,0,0);
function kurve(P){var o=[],i,j;for(i=0;i<P.length-1;i++){var a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],e=P[Math.min(P.length-1,i+2)],n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/2);
 for(j=0;j<n;j++){var t=j/n,q=function(k){return .5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-e[k])*t*t+(3*b[k]-a[k]-3*c[k]+e[k])*t*t*t)};o.push([q(0),q(1)])}}o.push(P[P.length-1]);return o}
function nahe(w,h){return w-Math.round((w-h)/TAU)*TAU}
// Doppelte Schleppkurve. h0 = Richtung am Anfang, ende = {ox, oy, x, y, h}: am Schluss genau auf den Platz
function bahn(P,h0,ende){var Q=kurve(P.map(function(p){return[p[0],p[1]/K]})),B={ox:[],oy:[],oh:[],x:[],y:[],h:[],n:0,len:0},px=Q[0][0],py=Q[0][1],oh=h0,h=h0,bx=px-Math.cos(oh)*HO,by=py-Math.sin(oh)*HO,ax=bx-Math.cos(h)*L,ay=by-Math.sin(h)*L,rest=0,i,j;
 function ab(){B.ox.push(px);B.oy.push(py*K);B.oh.push(oh);B.x.push(ax);B.y.push(ay*K);B.h.push(h)}ab();
 for(i=1;i<Q.length;i++){var dx=Q[i][0]-Q[i-1][0],dy=Q[i][1]-Q[i-1][1],l=Math.hypot(dx,dy),s=GR-rest;while(s<=l){px=Q[i-1][0]+dx*s/l;py=Q[i-1][1]+dy*s/l;oh=nahe(Math.atan2(py-by,px-bx),oh);bx=px-Math.cos(oh)*HO;by=py-Math.sin(oh)*HO;
   h=nahe(Math.atan2(by-ay,bx-ax),h);ax=bx-Math.cos(h)*L;ay=by-Math.sin(h)*L;ab();s+=GR}rest=l-(s-GR)}
 B.n=B.x.length;if(ende){var e=B.n-1,n0=Math.min(e,64),z={ox:ende.ox-B.ox[e],oy:ende.oy-B.oy[e],oh:nahe(ende.h,B.oh[e])-B.oh[e],x:ende.x-B.x[e],y:ende.y-B.y[e],h:nahe(ende.h,B.h[e])-B.h[e]};
  for(i=0;i<=n0;i++){var u=i/n0,g=u*u*(3-2*u);for(j in z)B[j][e-n0+i]+=z[j]*g}}
 B.len=(B.n-1)*GR;
 // Blick der Tiere φ: immer die Hälfte zum Betrachter (0 rechts, π/2 her, π links), höchstens 1,4° je Bodenpunkt gedreht (ihr echtes Wenden)
 B.phi=[];var f=null,m=1.4*GR/360*TAU;for(i=0;i<B.n;i++){var w=falten(B.h[i],f);f=f==null?w:f+Math.max(-m,Math.min(m,w-f));B.phi.push(f)}return B}
function falten(h,alt){var s=Math.sin(h),c=Math.cos(h);if(s<-.02||s<.02&&alt!=null&&alt<Math.PI/2!==c>0)return Math.atan2(-s,-c)<0?0:Math.atan2(-s,-c);return Math.max(0,Math.atan2(s,c))}
var RAUS=bahn([[OP[0],OP[1]],[1062,740],[1080,754],[1092,780],[1088,822],[1028,874],[954,922],[916,986],[908,1064],[900,1130],[868,1184],[822,1224],[806,1262],[804,1340],[803,1440],[800,1600],[790,1760],[786,1900],[786,2330]],PLATZ.h);
var REIN=bahn([[786,2250],[786,1900],[790,1760],[800,1600],[803,1440],[804,1340],[806,1262],[822,1224],[868,1184],[902,1130],[912,1066],[922,996],[962,934],[1036,882],[1120,828],[1152,770],[1154,716],[1142,695],[1116,692],[1088,706],[OP[0],OP[1]]],-Math.PI/2,{ox:OP[0],oy:OP[1],x:PLATZ.x,y:PLATZ.y,h:PLATZ.h});
function stelle(B,s){var f=Math.max(0,Math.min(B.n-1.001,s/GR)),i=f|0,u=f-i,m=function(A){return A[i]+(A[i+1]-A[i])*u};return{x:m(B.x),y:m(B.y),h:m(B.h),ox:m(B.ox),oy:m(B.oy),oh:m(B.oh),phi:m(B.phi),s:s}}
// Fahrt: anziehen und ausrollen je Z.ruck Ticks
function dauer(len){return len/Z.v+Z.ruck/2}
function anfahrt(t){return t<Z.ruck?Z.v*t*t/(2*Z.ruck):Z.v*(t-Z.ruck/2)}
function wegRaus(t){return Math.min(RAUS.len,anfahrt(Math.max(0,t)))}
function wegRein(t){return REIN.len-Math.min(REIN.len,anfahrt(Math.max(0,dauer(REIN.len)-t)))}

// ══════ Ein- und Aussteigen ══════ Treppe des Beastriums → um den Karren → Rampe → Platz im Käfig
var RAMPE=-88,TUER=[1148,603];
function plaetze(T){var n=T.length;return T.map(function(t,i){if(n<2)return{a:0,b:0};if(t.sorte==='rind')return{a:i?-5:5,b:i?-6:6};if(t.sorte==='hahn')return{a:i?-15:15,b:i?-4:4};return{a:i?-22:22,b:0}})}
function gehweg(p){var P=[[TUER[0],TUER[1]],[1172,618],[1212,636]].concat([am(PLATZ,RAMPE-6,0,0),am(PLATZ,p.a,p.b,0)]),l=[0],i;for(i=1;i<P.length;i++)l.push(l[i-1]+Math.hypot(P[i][0]-P[i-1][0],(P[i][1]-P[i-1][1])/K));return{P:P,l:l,len:l[l.length-1]}}
function gehStelle(W,s){var i=1;s=Math.max(0,Math.min(W.len,s));while(i<W.l.length-1&&W.l[i]<s)i++;var a=W.P[i-1],b=W.P[i],u=(s-W.l[i-1])/(W.l[i]-W.l[i-1]),im=i===W.l.length-1;
 var x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u,h=Math.atan2((b[1]-a[1])/K,b[0]-a[0]),c=0;if(im){var A=RAMPE+(0-RAMPE)*0,rest=W.len-s,ende=W.a,laengs=ende-rest;c=laengs>=-46?25:laengs<=RAMPE?0:25*(laengs-RAMPE)/(-46-RAMPE)}
 return{x:x,y:y-c,boden:y,h:h,im:im,s:s}}
function ladeZeit(T){if(!T.length)return Z.ruhe;var m=0;wege(T).forEach(function(w){m=Math.max(m,w.len/Z.geh)});return Z.auf+(T.length-1)*Z.abstand+m+Z.zu}
function wege(T){return plaetze(T).map(function(p){var w=gehweg(p);w.a=p.a;return w})}
// Klappe 0 zu … 1 offen und wo jedes Tier in diesem Augenblick ist (null = im Haus, 'im' = an seinem Platz)
function laden(T,t,raus){var D=ladeZeit(T),W=wege(T),kl=Math.max(0,Math.min(1,t/Z.auf,(D-t)/Z.zu));
 return{klappe:T.length?Math.round(kl*1000)/1000:0,tiere:T.map(function(x,i){var k=raus?T.length-1-i:i,g=(t-Z.auf-k*Z.abstand)*Z.geh,w=W[i];if(raus){if(g<=0)return'im';if(g>=w.len)return null;var q=gehStelle(w,w.len-g);q.h+=Math.PI;q.raus=1;return q}if(g<=0)return null;if(g>=w.len)return'im';return gehStelle(w,g)})}}

// ══════ Die ganze Lage aus Meldung und Weltuhr ══════
// → {ort:'platz'|'laedt'|'raus'|'fort'|'rein'|'laedtaus', p:Stelle, v:rollt, tiere:[{…, wo}], klappe, plane:0|'ganz'|'halb', tote:[…], rueck}
function ruhend(){return{x:PLATZ.x,y:PLATZ.y,h:PLATZ.h,ox:OP[0],oy:OP[1],oh:PLATZ.h,phi:PLATZ.h,s:0}}
function lage(S,t){var l=S&&S.lauf,A={ort:'platz',p:ruhend(),v:0,tiere:[],klappe:0,plane:0,tote:[],rueck:0,ochse:''},q=S&&S.letzt;
 if(!l||!l.st){if(q&&q.tote&&q.tote.length&&q.heim===S.tag){A.tote=q.tote;A.plane=q.tiere&&q.tiere.length>q.tote.length?'halb':'ganz'}return A}
 var T=(l.tiere||[]).filter(function(x){return x&&!x.tot});A.tote=l.tote||[];A.ochse=l.ochse||'';if(A.tote.length)A.plane=T.length?'halb':'ganz';
 var RD=dauer(RAUS.len),weg=Math.max(1,l.an-l.ab),out=ladeZeit(T)+RD,F=Math.max(1,out/weg),um=(l.heim+l.ab)/2;
 function hin(t){var u=Math.max(0,t-l.ab)*F,D=ladeZeit(T),x;if(u<D){x=laden(T,u);A.ort='laedt';A.klappe=x.klappe;A.tiere=T.map(function(y,i){return{t:y,wo:x.tiere[i]}});return A}
  A.tiere=T.map(function(y){return{t:y,wo:'im'}});if(u-D>=RD){A.ort='fort';return A}A.ort='raus';A.p=stelle(RAUS,wegRaus(u-D));A.v=Math.min(1,(u-D)/Z.ruck);return A}
 if(l.st==='hin')return hin(t);
 if(l.st!=='heim'){A.ort='fort';return A}
 var zurueck=um<l.an;if(zurueck&&(um-l.ab)*F<=out){A.rueck=1;return hin(Math.max(l.ab,l.ab+l.heim-t))}
 var D2=T.length?ladeZeit(T):Z.ruhe,DR=dauer(REIN.len),ganz=DR+D2,F2=Math.max(1,ganz/Math.max(1,zurueck?l.heim-um:weg)),w=ganz-(l.heim-t)*F2;
 if(w<0){A.ort='fort';return A}
 if(w<DR){A.ort='rein';A.p=stelle(REIN,wegRein(w));A.v=Math.min(1,(DR-w)/Z.ruck);A.tiere=T.map(function(y){return{t:y,wo:'im'}});return A}
 var e=T.length?laden(T,Math.min(D2,w-DR),1):{klappe:0,tiere:[]};A.ort='laedtaus';A.klappe=e.klappe;A.p.phi=REIN.phi[REIN.n-1];A.tiere=T.map(function(y,i){return{t:y,wo:e.tiere[i]}});return A}

// ══════ Baupläne ══════ [längs, quer, hoch], hinten angehängt an karrenbau.js: BAU-Nummern in NR
var EISEN='#4c4e56',HELL='#6a6c74',ROSA='#c96a80',CREME='#ead9b4',MINZE='#7fb09a',HOLZ='#8c6740',OBEN=73,BO=35,LEISTE=65;
function rgb(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
function ka(a0,a1,b0,b1,c0,c1,f,o){return Object.assign({a0:a0,a1:a1,b0:b0,b1:b1,c0:c0,c1:c1,f:rgb(f),s:a0*3+b0*7+c0},o||{})}
var NR={};
function bauplaene(){if(NR.zu)return NR;var B=KB.BAU,gest=B[2].teile.slice(0,8).map(function(q){return Object.assign({},q)}),E={eisen:1};
 function seite(v){var w=v>0?'b+':'b-',b0=v>0?14:-16,b1=v>0?16:-14,m0=v>0?14.6:-15.8,m1=v>0?15.8:-14.6,A=[],i;
  A.push(ka(-47,47,b0,b1,25,BO,v>0?ROSA:MINZE,{w:w}),ka(-47,47,b0,b1,OBEN-3,OBEN,EISEN,{w:w,eisen:1}));
  for(i=0;i<6;i++){var a=-34+i*13.4;if(i===4){A.push(ka(a,a+1,m0,m1,BO,45,EISEN,{w:w,eisen:1}),ka(a+1.6,a+2.6,m0,m1,45,56,HELL,{w:w,eisen:1}),ka(a,a+1,m0,m1,56,OBEN-3,EISEN,{w:w,eisen:1}));continue}      // verbogen: hier hat einer gezogen
   A.push(ka(a,a+1,m0,m1,BO,OBEN-3,i%3?EISEN:HELL,{w:w,eisen:1}))}
  A.push(ka(-23,-18,b0,b1+(v>0?1:0),57,60,'#b99a5e',{w:w,seil:1}),ka(23,34,v>0?16:-16.8,v>0?16.8:-16,27,33,'#b08a5a',{w:w}));      // Seil um einen Stab, geflicktes Brett
  [-46,43].forEach(function(a){A.push(ka(a,a+4,v>0?13:-17,v>0?17:-13,22,OBEN+1,'#5d4028',{w:w}))});return A}
 function ende(v,offen){var w=v>0?'a+':'a-',a0=v>0?44:-46,a1=v>0?46:-44,A=[],i;if(offen)return A;A.push(ka(a0,a1,-14,14,25,BO-3,CREME,{w:w}),ka(a0,a1,-14,14,OBEN-4,OBEN,EISEN,{w:w,eisen:1}));
  for(i=0;i<3;i++)A.push(ka(a0+.4,a1-.4,-7.5+i*7,-6.5+i*7,BO-3,OBEN-4,i&1?HELL:EISEN,{w:w,eisen:1}));if(v<0)A.push(ka(-48.5,-46,-3,3,46,54,'#b08a3c',{w:w,eisen:1}));return A}
 var stroh=[ka(-44,44,-13,13,25,26.5,'#8a7342',{l:'h',eisen:1}),ka(-38,-22,-12,-4,26,28.5,'#b0935a',{l:'h',seil:1}),ka(30,42,3,11,26,30,'#6b4a2c',{l:'h'}),ka(31,41,4,10,29,30.6,'#5b7f8c',{l:'h',eisen:1}),ka(-6,6,9,11,26,28,'#efe6cc',{l:'h',eisen:1})],R=[],P=[],i,k;
 function bau(T){B.push({rad:[0,0],r:17,teile:T});return B.length}
 NR.zu=bau(gest.concat(stroh,seite(1),seite(-1),ende(1),ende(-1)));
 var rampe=[];for(k=0;k<7;k++)rampe.push(ka(-46-(k+1)*6,-46-k*6,-11,11,Math.max(0,21-k*3.4),24.5-k*3.4,k&1?'#7d5834':HOLZ,{l:'h'}));
 NR.offen=bau(gest.concat(stroh,seite(1),seite(-1),ende(1),rampe));
 // Dach: rosa-weiße Bretter vom alten Streichelzoo, eins fehlt; vorn zwei Teddyohren, eins abgebissen
 for(i=0;i<12;i++){if(i===3){R.push(ka(-48+i*8,-40+i*8,-17,17,OBEN,OBEN+1.4,'#3a2a20'));continue}R.push(ka(-48+i*8,-40+i*8,-18+(i%4===1?.8:0),18-(i%5===2?.8:0),OBEN,OBEN+4,i&1?CREME:i===8?'#86705c':ROSA))}
 R.push(ka(-47,47,15,17.6,LEISTE,OBEN,'#7c2430'),ka(-47,47,-17.6,-15,LEISTE,OBEN,'#2f4f62'));      // Schilderbretter unter der Traufe, beschriften() malt darauf
 [[-12,1],[12,0]].forEach(function(o){[[5,0],[8,3],[9,6],[8,9],[5,12]].forEach(function(z,j){if(!o[1]&&j===4)return;var r=!o[1]&&j===3?3:z[0];R.push(ka(38,43,o[0]-z[0],o[0]+r,OBEN+4+z[1],OBEN+7+z[1],'#c0733a',{eisen:1}));if(j>0&&j<4)R.push(ka(43,44,o[0]-z[0]+3,o[0]+Math.max(-2,r-3),OBEN+4+z[1],OBEN+7+z[1],'#d98a92',{eisen:1}))})});
 R.push(ka(-40,-26,-8,6,OBEN+4,OBEN+11,'#c9a65a',{seil:1}));NR.dach=bau(R);
 // Dasselbe Dach ohne Spaß darunter gibt es nicht: Die Plane liegt über allem. Falten sind schmale Kästen in ruhigen Tönen, unten ungleich lang, zwei Seile darüber
 var TON=['#5f5c55','#6b675f','#565349','#64615a','#716d64','#5b574e'];
 function falte(i,s){return TON[(i*5+s*3)%6]}
 P=gest.slice();[1,-1].forEach(function(v){var w=v>0?'b+':'b-';P.push(ka(-47,47,v>0?14:-16,v>0?16:-14,25,31,'#6d5a48',{w:w}));for(i=0;i<16;i++){var d=[0,1.2,.5,1.7][i%4],a=-48+i*6;P.push(ka(a,a+6,v>0?14:-17.6-d,v>0?17.6+d:-14,28+((i*7)%4),OBEN+3,falte(i,v+1),{w:w,eisen:1}))}});
 [1,-1].forEach(function(v){var w=v>0?'a+':'a-';for(i=0;i<6;i++){var d=[0,1.4,.6][i%3],b=-18+i*6;P.push(ka(v>0?45:-49-d,v>0?49+d:-45,b,b+6,29+((i*5)%3),OBEN+3,falte(i,v+4),{w:w,eisen:1}))}});
 for(i=0;i<8;i++)P.push(ka(-49+i*12.25,-36.75+i*12.25,-18.5,18.5,OBEN+2,OBEN+4+[0,.8,.3,1][i%4],falte(i,2),{w:'oben',l:null,d:0,eisen:1}));
 [-26,24].forEach(function(a){P.push(ka(a,a+2.4,-19.6,19.6,OBEN+3,OBEN+5.6,'#a08a5c',{seil:1}),ka(a,a+2.4,18.6,20.2,26,OBEN+4,'#a08a5c',{w:'b+',seil:1}),ka(a,a+2.4,-20.2,-18.6,26,OBEN+4,'#a08a5c',{w:'b-',seil:1}))});
 NR.plane=bau(P);
 // Dach mit Tuch, wenn einer lebt und einer nicht: keine Ohren, kein Rosa, keine Schrift
 var S=[ka(-47,47,15,17.6,LEISTE,OBEN,'#5b574e',{eisen:1}),ka(-47,47,-17.6,-15,LEISTE,OBEN,'#5b574e',{eisen:1})];for(i=0;i<8;i++){S.push(ka(-49+i*12.25,-36.75+i*12.25,-18.5,18.5,OBEN,OBEN+3+[0,.8,.3,1][i%4],falte(i,2),{eisen:1}));[1,-1].forEach(function(v){S.push(ka(-49+i*12.25,-36.75+i*12.25,v>0?17.6:-19,v>0?19:-17.6,LEISTE+[0,3,1,2][i%4],OBEN+2,falte(i,v+1),{eisen:1}))})}
 [-26,24].forEach(function(a){S.push(ka(a,a+2.4,-19.6,19.6,OBEN+2,OBEN+5,'#a08a5c',{seil:1}))});NR.dachstill=bau(S);
 var U=[];[[20,9,4],[18,8,8],[14,6.5,11],[8,4,13]].forEach(function(z,j){U.push(ka(-z[0],z[0]*.92,-z[1],z[1],j?z[2]-4:0,z[2],TON[(j*2+1)%6],{eisen:1}))});U.push(ka(-9,-7,-9.6,9.6,0,10,'#a08a5c',{seil:1}),ka(7,9,-9.2,9.2,0,10,'#a08a5c',{seil:1}));NR.buendel=bau(U);
 return NR}

var GEO={Z:Z,PLATZ:PLATZ,OP:OP,HO:HO,L:L,K:K,HN:HN,RAUS:RAUS,REIN:REIN,SPERRE:SPERRE,am:am,stelle:stelle,dauer:dauer,wegRaus:wegRaus,wegRein:wegRein,ladeZeit:ladeZeit,laden:laden,lage:lage,plaetze:plaetze,falten:falten,bauplaene:bauplaene,NR:NR};
if(NODE){module.exports=GEO;return}

// ══════════════════════════════════════════ Hauptkern ══════════════════════════════════════════
var L4=root.L4,D=root.document,M=root.L4MARKT,W=M&&M.werk,Q=root.location&&root.location.search||'';if(!L4||!D||!W||root.L4KAEFIGKARREN||/[?&]tk(11)?=0(?![0-9])/.test(Q))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VQ=V?'?v='+V:'';
var R=W.R,al=W.al,oval=W.oval,linie=W.linie,hs=W.hs,klein=W.klein,O=W.O||'#24170c',TX=null,SPEICHER=8,KS=52/81;
var E={ms:0,max:0,n:0,bauMs:0,bauMax:0,bytes:0,streifen:0,wMs:0,fehler:'',richtungen:0,seilMax:0};
var jetzt=function(){return root.performance.now()};
function leinwand(w,h){var c=D.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c}
bauplaene();

// ── Karrenbilder je Richtung, in Häppchen ──
// Schrift auf den unteren Brettern, Punkt für Punkt auf die gedrehte Seitenwand gelegt. Bei toter Fracht bleiben die Bretter leer
var MASKEN={};function maske(s){if(MASKEN[s])return MASKEN[s];var c=leinwand(120,9),g=c.getContext('2d',{willReadFrequently:true});klein(g,s,1,1,'#fff','left');var d=g.getImageData(0,0,120,9).data,P=[],m=0;for(var y=0;y<9;y++)for(var x=0;x<120;x++)if(d[(y*120+x)*4+3]>90){P.push([x,y]);m=Math.max(m,x)}// Spalte → Anfang ihres Buchstabens: Jeder Buchstabe steht gerade, nur die Zeile steigt in Stufen
 var voll={},ANF=[],a=0;P.forEach(function(p){voll[p[0]]=1});for(x=0;x<=m;x++){if(voll[x]&&!voll[x-1])a=x;ANF[x]=a}return MASKEN[s]={P:P,w:m,a:ANF}}
function beschriften(b,i){var h=i/HN*TAU,co=Math.cos(h),si=Math.sin(h);if(Math.abs(co)<.6)return;var v=co>0?1:-1,m=maske(v>0?'THIS SIDE HUNGRY':'CONTENTS MAY BITE'),g=b.h.getContext('2d');
 // je Spalte der Schrift ein Bildpunkt, damit kein Buchstabe Lücken bekommt; steil schräg wird die Schrift schmaler
 var bq=v*17.6,dicht=Math.abs(co)>.62?1:Math.abs(co)/.62,m0=am({x:0,y:0,h:h},0,bq,LEISTE+7.5),st=si*K/Math.abs(co)*v;[[1,'rgba(40,14,18,.6)'],[0,'#fff3d6']].forEach(function(q){g.fillStyle=q[1];m.P.forEach(function(p){var x=Math.round((p[0]-m.w/2)*dicht),xa=(m.a[p[0]]+1.5-m.w/2)*dicht;g.fillRect(Math.round(m0[0])+x+q[0]-b.ox,Math.round(m0[1]+xa*st)+p[1]-1+q[0]-b.oy,1,1)})})}
var BILD=new Map(),BAU=[];
function schluessel(art,i){return art+'.'+i}
function bestelleKarren(art,i){i=((i%HN)+HN)%HN;var k=schluessel(art,i),e=BILD.get(k);if(e){BILD.delete(k);BILD.set(k,e);return e.bild}e={art:art,i:i,bild:null,B:null};BILD.set(k,e);BAU.push(e);return null}
function naechste(art,i){for(var d=1;d<9;d++)for(var v=-1;v<2;v+=2){var e=BILD.get(schluessel(art,((i+v*d)%HN+HN)%HN));if(e&&e.bild)return e.bild}return null}      // noch nicht fertig: die nächstliegende Richtung statt einer Lücke
function bauen(ms){var t0=jetzt(),n=0;while(BAU.length&&(!n||jetzt()-t0<ms)){var e=BAU[0];n++;if(!e.B){e.B=KB.baue(NR[e.art],e.i/HN*TAU,false);if(ms<100)break}if(e.art==='dach'&&e.B.fertig){beschriften(e.B.bild,e.i);e.art2=1}else if(!e.B.schritt(ms)||e.art==='dach'){if(ms<100)break;continue}if(e.B.fertig){BAU.shift();e.bild=e.B.bild;e.B=null;E.bytes+=e.bild.w*e.bild.hh*8;E.richtungen++;neuMalen()}}
 var d=jetzt()-t0;if(n){E.bauMs+=d;E.bauMax=Math.max(E.bauMax,d)}
 if(BILD.size>SPEICHER*3)BILD.forEach(function(e,k){if(BILD.size>SPEICHER*3&&e.bild){E.bytes-=e.bild.w*e.bild.hh*8;BILD.delete(k)}})}
var RADM=new Map();function rad(i,dreh,fern){var ph=((Math.round(dreh/TAU*40)%5)+5)%5,k=i+'.'+ph+(fern?'f':''),c=RADM.get(k);if(c)return c;if(RADM.size>=80){var a=RADM.keys().next().value;c=RADM.get(a);RADM.delete(a)}else{c=leinwand(RG,RG);E.bytes+=RG*RG*4}KB.radMalen(c,i/HN*TAU,ph/40*TAU,0,fern,17);RADM.set(k,c);return c}

// ── Tiere und Zugtier: eigener Hintergrundkern mit den Zeichnern aus 1.0 (dort unverändert) ──
function zeichnerKern(G){
 function leer(w,h){return new OffscreenCanvas(w,h)}
 function packen(F,ox,oy){var FR=[],x=0,y=0,zh=0,bw=1;F.forEach(function(c){var w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data,a=w,b=-1,e=h,f=-1,i,j;for(j=0;j<h;j++)for(i=0;i<w;i++)if(d[(j*w+i)*4+3]>20){if(i<a)a=i;if(i>b)b=i;if(j<e)e=j;if(j>f)f=j}if(b<a){a=ox;b=ox;e=oy;f=oy}
   var q={x:a,y:e,w:b-a+1,h:f-e+1};if(x+q.w+1>2000){x=0;y+=zh+1;zh=0}q.sx=x;q.sy=y;q.ax=ox-a;q.ay=oy-e;x+=q.w+1;zh=Math.max(zh,q.h);bw=Math.max(bw,x);FR.push(q)});
  var o=leer(bw,y+zh+1),g=o.getContext('2d');F.forEach(function(c,i){var q=FR[i];g.drawImage(c,q.x,q.y,q.w,q.h,q.sx,q.sy,q.w,q.h)});return{c:o,fr:FR,w:bw,h:y+zh+1}}
 function hart(c){var g=c.getContext('2d'),I=g.getImageData(0,0,c.width,c.height),d=I.data;for(var i=3;i<d.length;i+=4)d[i]=d[i]>120?255:0;g.putImageData(I,0,0)}
 var CW=240,CH=190,OX=120,OY=140;
 function blatt(){var c=leer(CW,CH),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;return[c,g]}
 // Zugtier mit Joch: stehen, Schwanz, Ohren, Kopf werfen, schnauben (nur d.steh), sechs Schritte. Je Bild Jochenden
 function ochse(d){var S=G.STIER,ZG=S.Z,Dt=S.create(d.rasse,d.seed>>>0,d.form),a=S.actor(Dt,'stand'),F=[],J=[],clips={},t=0,i,n0;a.SH=S.shapeOf(Dt);S.step(a,0,0);a.th=a.thH=a.thT=d.th;a.fs=-1;var sz=S.szOf(Dt,a.SH);
  function lauf(n,dt){for(var j=0;j<n;j++){t+=dt;a.hl=ZG.HALTUNG.hl;a.aq=a.go?ZG.HALTUNG.aq:0;S.step(a,dt,t);a.th=a.thT=d.th}}
  function bild(){var b=blatt(),g=b[1],v=ZG.view(OX,OY,d.k,a.th,d.dk),R0=S.rig(a,t);S.draw(g,a,OX,OY,d.k,1,{time:t,dk:d.dk,back:true,noShadow:true,joch:ZG.jochOpt(a,v,t)});F.push(b[0]);
   R0.SHneckW=a.SH.neckW*a.SH.bulk;var Y=ZG.yokePoints(a,R0,sz),v0=ZG.view(0,0,d.k,a.th,d.dk),p=ZG.P(v0,Y.x,Y.y,-Y.half),q=ZG.P(v0,Y.x,Y.y,Y.half);J.push([p[0],p[1],q[0],q[1]])}
  lauf(45,1/30);clips.steh=[0];bild();
  if(d.steh)[['tail',5,1.7],['ears',4,1.8],['toss',5,1.5],['snort',3,1.3]].forEach(function(e){n0=F.length;S.expr(a,e[0],t);for(i=0;i<e[1];i++){lauf(Math.max(1,Math.round(e[2]/e[1]*30)),1/30);bild()}clips[e[0]]=F.slice(n0).map(function(x,j){return n0+j});lauf(24,1/30)});
  S.go(a,'walk');lauf(140,1/60);var c0=a.cyc,x0=a.ox,z0=a.oz,f=0;n0=F.length;for(i=0;i<1600&&f<6;i++){lauf(1,1/240);if(a.cyc>=c0+f/6){bild();f++}}for(i=0;i<1600&&a.cyc<c0+1;i++)lauf(1,1/240);
  clips.geh=F.slice(n0).map(function(x,j){return n0+j});clips.schritt=Math.max(10,Math.hypot(a.ox-x0,a.oz-z0)*sz*d.k);var R1=S.rig(a,t),P=packen(F,OX,OY);P.clips=clips;P.j=J;return P}
 // Tier: Liste bestellter Bilder {n: Name, was:'steh'|'atem'|'unruhe'|'liegt'|'geh'|'sitz', phi, u (Schritt 0…1), f (Kürzung)}
 function tier(d){var F=[],N=d.bilder,m0=0;
  if(d.sorte==='hahn'){var CF=G.CF,Rh=G.AT3HAHN.neu(CF,d.seed>>>0,{rasse:d.rasse,tag:1}),s=17/CF.WORLD.roosterModelUnits*Math.min(1.42,Math.sqrt(Rh.height/58));
   N.forEach(function(b){var g=new CF.PixGrid(CW,CH),P=new CF.Painter(g),fl=b.phi>Math.PI/2?-1:1,o=b.was==='unruhe'?{lean:-.45,hackle:1.2,wing:.6,flap:1,beakOpen:.8,headY:-1.5}:b.was==='geh'?{bob:Math.sin(b.u*6.283)*1.2,headX:Math.cos(b.u*6.283)*1.6,hackle:.3}:{bob:b.was==='atem'?.8:0,hackle:.4};P.setT(OX,OY,s,fl,0,0,-14);CF.drawRoosterSide(P,Rh,o,0);
    var c=leer(CW,CH);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(g.d.buffer),CW,CH),0,0);F.push(c)})}
  else if(d.sorte==='hund'){var DG=G.DOG,Dh=DG.create(d.rasse,d.seed>>>0),a={dog:Dh,P:DG.params(Dh),id:null,g:{dead:false,name:''},team:0,mode:'stand',clock:1,duration:1,cyc:0,moveSpeed:0,wounds:[],gore:{},bleed:{},mouthBlood:0,energy:100,hit:0,z:0,spray:[],a:0,down:false,raceStretch:1};
   N.forEach(function(b){var B=blatt(),g=B[1],fl=b.phi>Math.PI/2?-1:1;a.mode=b.was==='geh'?'stand':b.was==='liegt'?'rest':b.was==='sitz'||b.was==='atem'||b.was==='unruhe'?'sit':'stand';a.moveSpeed=b.was==='geh'?38*a.P.sz:0;a.cyc=b.u||0;
    g.translate(OX,0);g.scale(fl*(b.f||1),1);DG.draw(g,a,0,OY,d.k*(d.kl||1),1,{time:b.was==='atem'?.9:b.was==='unruhe'?2.3:0,noShadow:true,pool:false});if(b.f&&b.f!==1||fl<0)hart(B[0]);F.push(B[0])})}
  else if(d.sorte==='rind'){var S=G.STIER,Dr=S.create(d.rasse,d.seed>>>0),r=S.actor(Dr,'stand'),t=0,j;r.SH=S.shapeOf(Dr);S.step(r,0,0);
   N.forEach(function(b){r=S.actor(Dr,'stand');r.SH=S.shapeOf(Dr);S.step(r,0,0);r.th=r.thH=r.thT=b.phi;r.fs=-1;t=0;var dt=1/30;function lauf(n){for(var q=0;q<n;q++){t+=dt;S.step(r,dt,t);r.th=r.thT=b.phi}}
    if(b.was==='geh'){S.go(r,'walk');lauf(50);var c0=Math.ceil(r.cyc);dt=1/120;for(j=0;j<900&&r.cyc<c0+b.u;j++)lauf(1)}else{lauf(30);if(b.was==='unruhe'){S.expr(r,'toss',t);lauf(22)}else if(b.was==='atem'){S.expr(r,'ears',t);lauf(18)}}
    var B=blatt();S.draw(B[1],r,OX,OY,d.k*(d.kl||1),1,{time:t,dk:d.dk,back:true,noShadow:true});F.push(B[0])})}
  else{var X=d.sorte==='baer'?G.BAER:G.KATZE,Dt=X.create(d.rasse,d.seed>>>0),A=Dt.appearance;if(d.sorte==='katze'&&A&&A.mane>.1)A.mane=Math.max(A.mane,.8+((d.seed>>>0)%41)/100);
   var kk=d.k*(d.kl||1),st=X.actor(Dt,'stand'),ge=X.actor(Dt,'stand'),li=X.actor(Dt,'stand'),tt=0,c1,i;st.facing=ge.facing=li.facing=1;X.go(ge,'walk');X.pose(li,'lie');for(i=0;i<200;i++){tt+=1/30;X.step(st,1/30,tt);X.step(ge,1/30,tt);X.step(li,1/30,tt)}c1=ge.cyc||0;
   N.forEach(function(b){var B=blatt(),x=b.was==='geh'?ge:b.was==='liegt'?li:st,z=tt+(b.was==='atem'?.9:0),lo=0,hi=1,q;x.expr=null;if(b.was==='geh')x.cyc=c1+b.u;if(b.was==='unruhe'){X.express(x,'snarl',z);z+=1.1}
    // Blickwinkel über das echte Wenden: den Zeitpunkt suchen, an dem der Rumpf um phi gedreht ist
    if(b.phi>.02){for(i=0;i<26;i++){q=(lo+hi)/2;x.turn={from:1,t0:z-q,dur:1};if(X.yaw(x,z).b<b.phi)lo=q;else hi=q}x.turn={from:1,t0:z-(lo+hi)/2,dur:1}}else x.turn=null;
    X.draw(B[1],x,OX,OY,kk,1,{time:z,noShadow:true});x.turn=null;F.push(B[0])})}
  var P=packen(F,OX,OY);
  // Riesen (Hörner, sehr große Rinder) etwas kleiner, bis sie unter das Dach und zwischen die Enden passen (wie CE7 in den Käfigen unten), höchstens sechsmal
  if((d.runde|0)<6&&P.fr.some(function(q,i){return N[i].was!=='geh'&&(q.ay>d.hoch||q.w>d.lang||N[i].f&&N[i].f<1&&q.w>d.breit)})){d.runde=(d.runde|0)+1;d.kl=(d.kl||1)*.93;return tier(d)}
  P.kl=d.kl||1;return P}
 G.TK11Z={ochse:ochse,tier:tier}}
function zeichnerQuelle(){var b=new URL('../../',SKRIPT||root.location.href).href;return 'self.window=self;var B='+JSON.stringify(b)+',VV='+JSON.stringify(VQ)+',DA={};self.MG=self.MG||{s:{},clamp:function(v,a,b){return v<a?a:v>b?b:v},dist:function(a,b){return Math.hypot(a.x-b.x,a.y-b.y)},angle:function(a,b){return Math.atan2(b.y-a.y,b.x-a.x)}};\n'+
 'function lade(){for(var i=0;i<arguments.length;i++)if(!DA[arguments[i]]){importScripts(B+arguments[i]+".js"+VV);DA[arguments[i]]=1}}\n'+
 'function sicher(d){var s=d.sorte;if(d.art==="ochse")lade("stier","stier-koepfe","stier-zug");else if(s==="hund")lade("hund");else if(s==="baer")lade("baer","baer-koepfe");else if(s==="katze")lade("katze","katze-koepfe");else if(s==="rind")lade("stier","stier-koepfe");else if(s==="hahn"){lade("hahn-engine","at3/hahn/rassen","at3/hahn/zeichner");var r=self.AT3HAHN.nach[d.rasse];if(r&&r.grp)try{lade("at3/hahn/gruppe-"+r.grp)}catch(e){}if(!DA.haken){DA.haken=1;self.AT3HAHNBILD.haken(self.CF)}}}\n'+
 '('+zeichnerKern.toString()+')(self);\n'+
 'onmessage=function(e){var d=e.data,t0=performance.now();try{sicher(d);var r=self.TK11Z[d.art](d),b=r.c.transferToImageBitmap();delete r.c;r.id=d.id;r.bild=b;r.ms=performance.now()-t0;postMessage(r,[b])}catch(x){postMessage({id:d.id,fehler:String(x&&x.stack||x).slice(0,300)})}}'}
var WK=null,WAUS=false,NRA=0,AUF={};
function frage(d,T){if(WAUS)return;if(!WK)try{var u=URL.createObjectURL(new Blob([zeichnerQuelle()],{type:'text/javascript'}));WK=new Worker(u);URL.revokeObjectURL(u);
  WK.onmessage=function(e){var r=e.data||{},T=AUF[r.id];delete AUF[r.id];if(!T||T.weg){if(r.bild)r.bild.close();return}if(!r.bild){E.fehler=r.fehler;T.fehlt=1;return}T.b=r.bild;T.fr=r.fr;T.clips=r.clips;T.j=r.j;T.bytes=r.w*r.h*4;E.bytes+=T.bytes;E.streifen++;E.wMs+=r.ms;neuMalen()};
  WK.onerror=function(e){if(e&&e.preventDefault)e.preventDefault();E.fehler='worker '+(e&&e.message||'');WAUS=true}}catch(x){WAUS=true;E.fehler=String(x);return}
 d.id=++NRA;AUF[d.id]=T;WK.postMessage(d)}
function weg(T){T.weg=1;if(T.b){E.bytes-=T.bytes;T.b.close();T.b=null}}
// Zugtier: 9 gezeichnete Richtungen, 7 gespiegelt (wie ochsen.js)
var RABIES={rasse:'highland',form:'ox',seed:4711,name:''},ZUG=RABIES,OS={};
function ochsSatz(i){var c=Math.cos(i*TAU/16),sp=c<-1e-6,j=sp?(24-i)%16:i,T=OS[j];if(!T){T=OS[j]={};var ph=Math.round(PLATZ.h/TAU*16);frage({art:'ochse',rasse:ZUG.rasse,form:ZUG.form,seed:ZUG.seed,th:j*TAU/16,k:KS,dk:K,steh:(24-ph)%16===j||ph===j},T)}return{T:T,sp:sp}}
function zugWechsel(o){if(o===ZUG)return;ZUG=o;for(var k in OS)weg(OS[k]);OS={};neuMalen()}
// Bilder eines Tiers: 13 Blickwinkel (Rind 16) × stehen, atmen, unruhig, dazu die Schritte für Hinein und Hinaus
var TS={};
function ri(n,phi){return Math.max(0,Math.min(n,Math.round(phi/Math.PI*n)))}
function tierSatz(t){var T=TS[t.id];if(T)return T;T=TS[t.id]={m:{},t:t};var N=[],s=t.sorte,j;function dazu(k,b){T.m[k]=N.length;N.push(b)}function gang(j,phi){for(var u=0;u<6;u++)dazu('geh'+j+'.'+u,{was:'geh',phi:phi,u:u/6})}
 if(s==='rind'){for(j=0;j<16;j++)['steh','atem','unruhe'].forEach(function(w){dazu(w+j,{was:w,phi:j*TAU/16})});[1,2,3,7,15,9,10,11].forEach(function(j){gang(j,j*TAU/16)})}
 else if(s==='hund'||s==='hahn'){[0,1].forEach(function(f){var p=f*Math.PI;(s==='hund'?['sitz','atem','unruhe','liegt','steh']:['steh','atem','unruhe']).forEach(function(w){dazu(w+f,{was:w,phi:p});if(s==='hund')dazu(w+f+'k',{was:w,phi:p,f:.7})});gang(f,p)})}
 else{for(j=0;j<=12;j++)['steh','atem','unruhe'].forEach(function(w){dazu(w+j,{was:w,phi:j*Math.PI/12})});dazu('liegt0',{was:'liegt',phi:0});dazu('liegt12',{was:'liegt',phi:Math.PI});[0,2,3,5,10,12].forEach(function(j){gang(j,j*Math.PI/12)})}
 frage({art:'tier',sorte:s,rasse:t.rasse||undefined,seed:t.seed>>>0,k:KS,dk:K,bilder:N,hoch:OBEN-26,lang:90,breit:36},T);return T}
function aufraeumen(ids){for(var k in TS)if(!ids[k]){weg(TS[k]);delete TS[k]}}
function zeig(g,T,k,x,y,sp){var F=T.b&&T.fr[k];if(!F)return false;if(sp){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(T.b,F.sx,F.sy,F.w,F.h,-F.ax,y-F.ay,F.w,F.h);g.restore()}else g.drawImage(T.b,F.sx,F.sy,F.w,F.h,x-F.ax,y-F.ay,F.w,F.h);return true}

// ── Weltuhr: Ticks der Welt, zwischen zwei Meldungen weitergezählt, nie rückwärts, in der Pause still ──
var PROBE=null,ST=null,U={k:-1,t:0,wann:0,aus:0};
function kern(){if(PROBE)return PROBE;var S=root.AT3SPIEL;return S&&S.kern?S.kern():null}
function uhr(){var k=kern(),q=k&&k.zustand;if(!q)return U.aus;var n=jetzt(),v=q.tempo==null?1:+q.tempo;if(q.tick!==U.k){if(q.tick<U.k||q.tick-U.aus>400)U.aus=q.tick;U.k=q.tick;U.wann=n}var s=PROBE&&PROBE.genau?q.tick:q.tick+Math.min(12*Math.max(1,v),(n-U.wann)/1000*20*v);U.aus=PROBE&&PROBE.genau?s:Math.max(U.aus,s);return U.aus}
// Im Spiel nur die letzte Meldung lesen (zustand.tierturnier), nie fragen: Eine Frage würde im Weltkern den ganzen Turnierkalender laden, auch wenn niemand hinfährt
function holen(){var k=kern();if(!k)return;if(!PROBE){if(k.zustand&&k.zustand.tierturnier)stand(k.zustand.tierturnier);return}if(k.tierturnier)k.tierturnier().then(function(s){stand(s)},function(){})}
function stand(s){ST=s||null;var id=ST&&ST.lauf&&ST.lauf.ochse,k=kern();if(!id){zugWechsel(RABIES)}else if(ZUG.id!==id&&k&&k.ochsen)k.ochsen().then(function(r){var x=(r&&r.tiere||[]).filter(function(q){return q.id===id||String(q.nr)===String(id)||'w'+q.nr===id})[0];
  zugWechsel(x&&x.rasse&&x.wohnt==='road'&&!x.karre?{id:id,rasse:x.rasse,form:x.form,seed:hh(x.id),name:x.name}:RABIES)},function(){});takt()}
function hh(s){var h=2166136261,i;s=String(s);for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h>>>0}

// ── Malen ──
var A=null,TI=0,HQ=0,SCH=null,SCHO=null,STB=null,LAT=KB.baumel(1);
function schatten(){var c=leinwand(160,80),g=c.getContext('2d');[[.2,54,23],[.2,50,19]].forEach(function(q){al(g,q[0],function(){oval(g,80,40,q[1],q[2],'#1d160c')})});return c}
function pend(x){return Math.sin(x)*.8+Math.sin(x*2.3+1)*.2}
// Was das Tier gerade tut: aus der Uhr und seinem Seed, alle 2,2 Sekunden neu
function tut(t,i){var n=Math.floor(TI/44+i*.37),r=hs(n*3.7+(t.seed%997)*.13);return r<.42?'steh':r<.8?'atem':'unruhe'}
function tierBild(t,phi,h,i,still){var s=t.sorte,w=still?'steh':tut(t,i);if(s==='rind'){var j=((Math.round(h/TAU*16)%16)+16)%16;return w+j}
 if(s==='hund'){var f=phi>Math.PI/2?1:0,k=Math.abs(Math.cos(h))<.62?'k':'';if(still)w='liegt';else if(w==='steh')w=hs(Math.floor(TI/200)+i*7+t.seed%89)<.3?'liegt':'sitz';if(k&&w==='liegt')w='sitz';return w+f+k}
 if(s==='hahn')return w+(phi>Math.PI/2?1:0);var j2=ri(12,phi);if((still||hs(Math.floor(TI/260)+t.seed%61)<.25&&!A.v)&&(j2===0||j2===12))return'liegt'+j2;return w+j2}
var KOMP={},KW=224,KHO=180,KX=112,KY=116;
// Lage 0: Boden, hintere Stäbe und die Tiere nach Tiefe · Lage 1: vordere Stäbe
function kasten(g,x,y,i,h,b,lage){if(lage){g.drawImage(b.v,x+b.ox,y+b.oy);return}g.drawImage(b.h,x+b.ox,y+b.oy);if(A.plane==='ganz')return;var co=Math.cos(h),si=Math.sin(h),still=A.plane!==0,p=A.p,P=plaetze(A.tiere.map(function(e){return e.t})),L2=[],q;
 if(A.plane==='halb'){q=bestelleKarren('buendel',i);if(q)L2.push({z:-22*si,m:function(){var o=am({x:x,y:y,h:h},-22,0,25);g.drawImage(q.h,Math.round(o[0])+q.ox,Math.round(o[1])+q.oy)}})}
 A.tiere.forEach(function(e,n){if(!e.wo)return;var T=tierSatz(e.t);if(e.wo!=='im'){L2.push({z:-60*si,m:function(){gehMalen(g,e,T)}});return}
  var pl=vorn(P[n],e.t.sorte,A.tiere.length,A.plane==='halb'?20:null,si),o=am({x:x,y:y,h:h},pl.a,pl.b,25),k=T.m[tierBild(e.t,p.phi,h,n,still)],F=T.fr&&T.fr[k],mitte=F?F.ax-F.w/2:0;
  // Körpermitte auf den Platz: die Bilder haben ihren Nullpunkt zwischen den Pfoten, Kopf und Schwanz ragen ungleich
  L2.push({z:pl.a*si+pl.b*co,m:function(){if(!zeig(g,T,k,Math.round(o[0]+mitte),Math.round(o[1])))huschen(g,o[0],o[1])}})});
 L2.sort(function(a,b){return a.z-b.z});L2.forEach(function(q){q.m()})}
function karrenMalen(g){var p=A.p,i=HQ,h=i/HN*TAU,co=Math.cos(h),si=Math.sin(h),still=A.plane!==0,x=Math.round(p.x),y=Math.round(p.y),na=co>=0?1:-1,rot=na*p.s/17*(A.ort==='rein'||A.ort==='raus'?1:0),wa=A.v?Math.sin(p.s*.21)*.7*A.v:0,hub=-Math.round(Math.max(0,Math.sin(p.s*.13)*A.v)),q;
 if(!SCH)SCH=schatten();g.save();g.transform(co,si*K,-si,co*K,x,y+1);g.drawImage(SCH,-80,-40);g.restore();
 var lx=-si*16*na,ly=Math.abs(co)*16*K;g.drawImage(rad(i,rot,true),Math.round(x-lx-RG/2),Math.round(y-ly-17-RG/2));
 var ganz=A.plane==='ganz',b=bestelleKarren(ganz?'plane':A.klappe>.5?'offen':'zu',i),d=ganz?null:bestelleKarren(still?'dachstill':'dach',i);b=b||naechste(ganz?'plane':'zu',i);if(!ganz&&!d)d=naechste(still?'dachstill':'dach',i);
 if(!b){ersatz(g,x,y,co);return}
 var geht=A.tiere.some(function(e){return e.wo&&e.wo!=='im'}),nah=rad(i,rot,false),nx=Math.round(x+lx-RG/2),ny=Math.round(y+ly-17-RG/2);
 // Steht jedes Tier an seinem Platz, liegen Kasten, Tiere und Dach als zwei fertige Bilder da (unter und über dem nahen Rad), neu zusammengesetzt nur bei neuer Richtung oder neuer Haltung
 if(geht){kasten(g,x,y,i,h,b,0);kasten(g,x,y,i,h,b,1);g.drawImage(nah,nx,ny);if(d)g.drawImage(d.h,x+d.ox,y+d.oy)}
 else{var F2=A.tiere.map(function(e,n){return e.wo?tierBild(e.t,p.phi,h,n,still)+(tierSatz(e.t).b?1:0):''}).join(),k=[i,A.plane,b.ox,b.oy,F2,!!(A.plane==='halb'&&BILD.get(schluessel('buendel',i))||{}).bild].join('|');
  if(KOMP.b!==b||KOMP.k!==k){if(!KOMP.c){KOMP.c=leinwand(KW,KHO);KOMP.g=KOMP.c.getContext('2d');E.bytes+=KW*KHO*4}KOMP.b=b;KOMP.k=k;KOMP.g.clearRect(0,0,KW,KHO);kasten(KOMP.g,KX,KY,i,h,b,0);kasten(KOMP.g,KX,KY,i,h,b,1);E.komp=(E.komp|0)+1}
  g.drawImage(KOMP.c,x-KX,y-KY+hub);g.drawImage(nah,nx,ny);if(d)g.drawImage(d.h,x+d.ox,y+d.oy+hub)}
 // Laterne hinten, Wimpel vorn am Dach
 q=am({x:x,y:y,h:h},-49,co>=0?12:-12,ganz?72:OBEN-2);g.save();g.translate(Math.round(q[0]),Math.round(q[1])+hub);g.rotate(pend(TI*.055)*(still?.03:.1)+wa*.1);g.drawImage(LAT,-8,0);g.restore();
 if(!still){q=am({x:x,y:y,h:h},47,co>=0?-17:17,OBEN+3);wimpel(g,Math.round(q[0]),Math.round(q[1])+hub);if(!A.v)fliegen(g,x,y)}}
// Von vorn und von hinten verdeckt das Dach, was weit weg steht: Dann rücken die Tiere an die Stäbe vor dem Betrachter
function vorn(p,s,n,fest,si){var a=fest==null?p.a:fest,b=p.b;if(fest!=null)a+=si*6;else if(s==='rind')a+=si*9;else if(n<2)a=si*27;else{a+=si*(a*si<0?18:5);b=s==='hahn'?(p.a>0?-5:5)*Math.abs(si):0}return{a:a,b:b}}
function gehMalen(g,e,T){var o=e.wo,s=e.t.sorte,u=Math.floor(((o.s/(s==='hund'?26:s==='hahn'?9:38))%1+1)%1*6),j,kx;if(o.raus)u=5-((o.s/38*6|0)%6);
 if(s==='rind'){j=((Math.round(o.h/TAU*16)%16)+16)%16;if(T.m['geh'+j+'.0']==null)j=[1,2,3,7,15,9,10,11].sort(function(a,b){var f=function(q){var d=Math.abs(q-j);return Math.min(d,16-d)};return f(a)-f(b)})[0]}
 else{var c=Math.cos(o.h),si=Math.sin(o.h),phi=si>-.05?Math.max(0,Math.atan2(si,c)):c>=0?0:Math.PI;j=s==='hund'||s==='hahn'?(phi>Math.PI/2?1:0):[0,2,3,5,10,12].sort(function(a,b){return Math.abs(a-phi/Math.PI*12)-Math.abs(b-phi/Math.PI*12)})[0]}
 // Kommt die Treppe herauf (oder geht hinab): hinter der Schwelle steigt es aus dem Dunkel, geschnitten an der Türschwelle
 var tief=Math.max(0,1-o.s/34);g.save();if(tief>0){g.beginPath();g.rect(o.x-70,o.y-110,140,110+3);g.clip()}
 al(g,.24*(1-tief),function(){oval(g,o.x,o.y+1,s==='hahn'?6:s==='hund'?17:24,s==='hahn'?2:5,'#1d160c')});if(!zeig(g,T,T.m['geh'+j+'.'+u],Math.round(o.x),Math.round(o.y+tief*tief*46)))huschen(g,o.x,o.y);g.restore()}
// Ersatz, bis die Bilder da sind (Regel 20)
function huschen(g,x,y){oval(g,x,y-11,17,9,'#2e241a');oval(g,x+13,y-17,6,5,'#3a2c20')}
function ersatz(g,x,y,co){var w=22+26*Math.abs(co);R(g,x-w,y-78,2*w,52,'#4c4e56');R(g,x-w+2,y-74,2*w-4,38,'#2a221a');R(g,x-w,y-36,2*w,12,'#8c5a60')}
var WIM=null;function wimpel(g,x,y){var n=12,f,i,c,h,v,t;if(!WIM){WIM=leinwand(16*n,24);c=WIM.getContext('2d');for(f=0;f<n;f++){t=f/n*TAU;R(c,f*16+1,4,1,18,'#3a3430');for(i=0;i<11;i++){h=6-i*.5;v=Math.sin(t-i*.55)*(.4+i*.16);R(c,f*16+2+i,6+v,1,h,i%4<2?MINZE:CREME);R(c,f*16+2+i,6+v+h-1,1,1,'#3c5a4c')}}E.bytes+=16*n*24*4}
 f=((Math.floor(TI*.42)%n)+n)%n;g.drawImage(WIM,f*16,0,16,24,x-1,y-21,16,24)}
function fliegen(g,x,y){if(root.L4GEB&&root.L4GEB.nacht&&root.L4GEB.nacht())return;for(var i=0;i<3;i++){var u=TI*.07+i*2.1;R(g,x+18+Math.sin(u*1.7+i)*17+Math.sin(u*5.1)*3,y-32+Math.cos(u*2.3+i)*9,1,1,'#1a1410')}}
// Zugtier und Stricke
var RUHEN=[['tail',5,34],['ears',4,36],['toss',5,30],['snort',3,26]];
function ochsBild(T){var c=T.clips;if(!c)return 0;if(A.v)return c.geh[((Math.floor(A.p.s/c.schritt*6)%6)+6)%6];if(!c.tail||A.plane)return c.steh[0];      // steht: alle 4,5 Sekunden eine kleine Bewegung
 var n=Math.floor(TI/90),u=TI-n*90,e=RUHEN[Math.floor(hs(n*5.3+1)*4)],L3=c[e[0]];return u<e[2]?L3[Math.min(L3.length-1,Math.floor(u/e[2]*L3.length))]:c.steh[0]}
function ochsMalen(g){var p=A.p,i=((Math.round(p.oh/TAU*16)%16)+16)%16,s=ochsSatz(i),T=s.T,x=Math.round(p.ox),y=Math.round(p.oy),k=ochsBild(T),hc=Math.cos(p.oh),hn=Math.sin(p.oh);
 if(!SCHO){SCHO=leinwand(70,30);oval(SCHO.getContext('2d'),35,15,31,11,'#1d160c')}g.save();g.globalAlpha=.26;g.transform(hc,hn*K,-hn,hc*K,x,y+1);g.drawImage(SCHO,-29,-15);g.restore();
 var J=T.j&&T.j[k],h=HQ/HN*TAU,P={x:Math.round(p.x),y:Math.round(p.y),h:h},S=[];if(J){[-18,18].forEach(function(b,w){var q=am(P,L,b,21),e=s.sp?1-w:w,jx=x+(s.sp?-1:1)*J[e*2],jy=y+J[e*2+1];S.push([q[0],q[1],jx,jy,b*Math.cos(h)]);E.seilMax=Math.max(E.seilMax,Math.hypot(q[0]-jx,q[1]-jy))})}
 var vor=hn>.1;S.forEach(function(q){if(q[4]<0||vor)strick(g,q)});
 if(!zeig(g,T,k,x,y,s.sp)){oval(g,x,y-24,20+16*Math.abs(hc),11,'#5a3a22');oval(g,x+hc*32,y-30+hn*8,7,6,'#6a4628')}
 S.forEach(function(q){if(!(q[4]<0||vor))strick(g,q)});
 if(!A.plane&&!A.v){var u=(TI%90)/14;if(u<1&&hs(Math.floor(TI/90)*5.3+1)>=.75)al(g,.45*(1-u),function(){oval(g,x+hc*37+hc*u*8,y-24+hn*12-u*4,2+u*3,1+u*2,'#f0ead8')})}}      // schnaubt: Atem
function strick(g,q){var n=Math.max(2,Math.ceil(Math.hypot(q[2]-q[0],q[3]-q[1])/2.4)),d=A.v?.6:3,i;for(var f=0;f<2;f++){g.fillStyle=f?'#8a7448':'#5a4628';g.beginPath();for(i=0;i<=n;i++)if(((i>>1)&1)===f){var u=i/n;g.rect(Math.round(q[0]+(q[2]-q[0])*u),Math.round(q[1]+(q[3]-q[1])*u+Math.sin(u*Math.PI)*d),2,2)}g.fill()}}
// Staub hinter den Rädern, aus dem Weg gerechnet
function staub(g){var B=A.ort==='raus'?RAUS:REIN,s=A.p.s,i;for(i=0;i<7;i++){var k=Math.floor(s/16)-i,s0=k*16;if(s0<6)continue;var u=(s-s0)/112,q=stelle(B,s0),v=k&1?1:-1,o=am(q,-20,v*15,0);if(u<0||u>1)continue;if(!STB){STB=leinwand(16*12,12);var c=STB.getContext('2d');for(var j=0;j<12;j++)oval(c,j*16+8,6,2+(j%6),(2+(j%6))*.6,j>5?'#cdb182':'#b99a6a')}g.globalAlpha=.42*(1-u)*A.v;g.drawImage(STB,(Math.min(5,u*6|0)+(hs(k*3)>.5?6:0))*16,0,16,12,Math.round(o[0]+hs(k)*6)-11,Math.round(o[1]-u*9)-6,16,12)}g.globalAlpha=1}

// ── Teile auf dem Feld ──
var TK=null,TO=null,TS2=null,TL=null,FIG=null,FIGO=null,LETZTB='',GL=null;
var TOR=[1288,1372,1252];      // im Torbogen (von, bis Fußlinie des Turms) bleibt alles über dem Bogen verdeckt: sonst schaute das Dach durch den Glockenstuhl
function anlegen(){function leb(id,fps,m,o){return L4.leben(Object.assign({id:id,ebene:'sortiert',fy:PLATZ.y+8,fps:fps,rect:{x:-999,y:-999,w:1,h:1},male:m},o||{}))}
 TK=leb('tk11-karren',6,function(g){if(!A||A.ort==='fort')return;var t0=jetzt(),tor=A.p.y>TOR[0]&&A.p.y+8<TOR[1];if(tor){g.save();g.beginPath();g.rect(TK.rect.x,TOR[2],TK.rect.w,400);g.clip()}karrenMalen(g);if(tor)g.restore();miss(t0)},null);
 TO=leb('tk11-ochse',.001,function(g){if(!A||A.ort==='fort')return;var t0=jetzt();ochsMalen(g);miss(t0)});
 TS2=leb('tk11-staub',.001,function(g){if(A&&A.v&&!A.plane)staub(g)});
 TL=leb('tk11-licht',8,function(g){if(!A||A.ort==='fort'||!(root.L4GEB&&root.L4GEB.nacht&&root.L4GEB.nacht()))return;var o=laterne();if(!GL)GL=schein();g.save();g.globalCompositeOperation='lighter';g.globalAlpha=(A.plane?.5:.62)+.05*Math.sin(TI*.31)+.03*Math.sin(TI*.83);g.drawImage(GL,Math.round(o[0])-64,Math.round(o[1])-48);g.restore();R(g,o[0]-2,o[1]-3,5,6,'#f0bf52');R(g,o[0]-1,o[1]-2,2,4,'#fff3b8')},{ebene:'oben',hell:true});
 FIG=L4.figur({id:'tk11-tipp',art:'karren',x:-999,y:-999,fy:-999,bw:1,bh:1,unten:1,tw:48,th:84,male:function(){},tippen:function(){spruch(false)},gleich:function(){return 1}});
 FIGO=L4.figur({id:'tk11-tipp-ochse',art:'karren',x:-999,y:-999,fy:-999,bw:1,bh:1,unten:1,tw:32,th:46,male:function(){},tippen:function(){spruch(true)},gleich:function(){return 1}});
 SPERRE.forEach(function(r){L4.gehkarte.setze(r,2)});
 // Das Wegnetz geht um den Stellplatz herum: der Trampelpfad mitten hindurch (hofe1, t3a) fällt weg, hofne und hofe hängen weiter am Hof und am Beastrium
 var N=L4.netz();['hofe1','t3a'].forEach(function(id){if(!N.map[id])return;N.nach[id].forEach(function(e){N.nach[e[0]]=N.nach[e[0]].filter(function(q){return q[0]!==id})});delete N.nach[id];delete N.map[id];N.knoten=N.knoten.filter(function(k){return k.id!==id})});
 platzMalen(false)}
function miss(t0){var d=jetzt()-t0;E.n++;E.ms+=d;E.max=Math.max(E.max,d)}
function laterne(){var h=HQ/HN*TAU,q=am({x:A.p.x,y:A.p.y,h:h},-49,Math.cos(h)>=0?12:-12,(A.plane==='ganz'?72:OBEN-2)-11);return q}
function schein(){var c=leinwand(128,96),g=c.getContext('2d');[[60,44,.05],[46,34,.07],[32,24,.1],[20,15,.14],[10,8,.2]].forEach(function(q){al(g,q[2],function(){oval(g,64,48,q[0],q[1],'#ffaa46')})});return c}
// Stellplatz: Schild, Zettel, Heu, Eimer, Fladen, Hufspuren, Radrillen. Kommt jemand tot heim, hängt am Schild nichts mehr
var PSTILL=null;function platzMalen(still){if(PSTILL===still)return;PSTILL=still;
 L4.bild({id:'tk11-schild',x:972,y:642,w:60,h:56,fy:696,fuss:{x:996,y:690,w:6,h:6},male:function(g){g.translate(-972,-642);W.schatten(g,999,696,11,3,.3);W.pfosten(g,997,652,696,4,9,1);W.brett(g,976,650,48,still?12:19,'#7d5834',33);
  if(!still){klein(g,'BEAST CART',1000,653,'#f6e6b6');klein(g,'MOST RETURN',1000,661,'#f0a890');W.zettel(g,984,672,['FEED THE OX.','NOT TO THEM.'],5)}}});
 if(PSTILL!==null&&!platzMalen.boden){platzMalen.boden=1;L4.bild({id:'tk11-boden',ebene:'hinten',x:960,y:690,w:240,h:70,male:function(g){g.translate(-960,-690);var i,k,o;
  for(i=0;i<34;i++){o=am(PLATZ,-40+i*3.4,i&1?16:-16,0);al(g,.2,function(){oval(g,o[0],o[1],2.4,1.2,'#2a1a0c')})}
  for(i=0;i<60;i++){var hx=1006+hs(i)*30,hy=734+hs(i*3)*10;for(k=0;k<5;k++)R(g,hx+k*(hs(i)>.5?1:-1),hy+k*.4,1,1,['#e6cd86','#c9a65a','#a98440'][i%3])}
  for(i=0;i<9;i++){o=[1024+hs(i+4)*50,722+hs(i*5)*18];al(g,.3,function(){oval(g,o[0],o[1],2.2,1.2,'#3a2614')})}
  oval(g,1086,741,6,3,'#4a3620');oval(g,1085,740,4,2,'#5d4528');R(g,1083,739,2,1,'#6f5a38');
  R(g,1163,712,8,2,'#efe6cc');R(g,1161,711,3,2,'#efe6cc');R(g,1170,713,3,2,'#d8ccb0')}});
 L4.bild({id:'tk11-eimer',x:984,y:706,w:20,h:18,fy:722,male:function(g){R(g,2,3,16,14,O);for(var i=0;i<12;i++)R(g,3+(i>8?1:0),4+i,14-(i>8?2:0),1,W.shade('#7d929b',1.12-i*.03));R(g,3,3,14,2,'#38262a');R(g,4,4,12,1,'#5b7f8c');R(g,5,6,2,8,'#b9ccd2');R(g,8,4,3,1,'#c9d8da')}})}}

// ── Takt: Lage aus der Uhr, Rechtecke der Teile, Bilder der nächsten Richtungen im Voraus ──
function sichtbar(x0,y0,x1,y1){var k=L4.kamera(),w=k.cw/k.z/2+60,h=k.ch/k.z/2+60;return x1>k.x-w&&x0<k.x+w&&y1>k.y-h&&y0<k.y+h}
function neuMalen(){if(TK&&A&&A.ort!=='fort'){L4.neuStelle(TK.rect);L4.neuStelle(TO.rect)}}
function rechteck(T,x,y,w,h){x=Math.round(x);y=Math.round(y);var r=T.rect;if(r.x!==x||r.y!==y||r.w!==w||r.h!==h)T.rect={x:x,y:y,w:w,h:h}}
var WIND=-1,RAF=0,SCHL=0;
function takt(){if(!TK||!TX)return;TI=uhr();var alt=A&&A.ort;A=lage(ST,TI);var p=A.p,f=A.ort==='fort';HQ=((Math.round(p.h/TAU*HN)%HN)+HN)%HN;platzMalen(A.plane!==0&&!f);
 if(f){if(alt!=='fort'){[TK,TO,TS2,TL].forEach(function(T){rechteck(T,-999,-999,1,1)});FIG.x=FIG.y=FIG.fy=FIGO.x=FIGO.y=FIGO.fy=-999;for(var k in OS)weg(OS[k]);OS={};aufraeumen({});BILD.forEach(function(e){if(e.bild)E.bytes-=e.bild.w*e.bild.hh*8});BILD.clear();BAU=[];if(WK&&!Object.keys(AUF).length){WK.terminate();WK=null}}return}
 var ids={};A.tiere.forEach(function(e){ids[e.t.id]=1;tierSatz(e.t)});aufraeumen(ids);
 var laed=A.ort==='laedt'||A.ort==='laedtaus',roll=A.v>0,wo=sichtbar(p.x-120,p.y-130,p.x+120,p.y+60);
 var kc=Math.cos(HQ/HN*TAU),kl=Math.ceil(30+(kc<0||laed?92:54)*Math.abs(kc)),kr=Math.ceil(30+(kc>0||laed?104:54)*Math.abs(kc));      // die Deichsel ragt vorn heraus, beim Laden die Rampe hinten
 rechteck(TK,p.x-kl,p.y-114,kl+kr,176);rechteck(TO,p.ox-66,p.oy-76,132,128);rechteck(TS2,p.x-90,p.y-60,180,120);
 // Hinter dem Torturm und im Bogen leuchtet nichts durch die Mauer (das Licht liegt über allem)
 var o=laterne(),na=!!(root.L4GEB&&root.L4GEB.nacht&&root.L4GEB.nacht());if(na&&!(p.y>1196&&p.y<1400))rechteck(TL,o[0]-64,o[1]-48,128,96);else rechteck(TL,-999,-999,1,1);
 TK.fy=p.y+8;TO.fy=p.oy+(Math.sin(p.oh)>0?6:0);TS2.fy=p.y-20;
 TK.fps=roll||laed?30:.001;TL.fps=na?8:.001;TO.fps=roll?30:.001;TS2.fps=roll?15:.001;
 FIG.x=Math.round(p.x);FIG.y=FIG.fy=Math.round(p.y)+10;FIGO.x=Math.round(p.ox);FIGO.y=FIGO.fy=Math.round(p.oy)+6;
 if(!wo&&!roll&&!laed)return;
 // Steht er, bewegen sich nur Laterne, Wimpel und Fliegen: nur diese drei Stellen neu malen, nicht den ganzen Karren (Takt fünfmal je Sekunde)
 if(!roll&&!laed&&wo&&TI!==WIND){WIND=TI;L4.neuStelle({x:Math.round(o[0])-10,y:Math.round(o[1])-13,w:20,h:26});if(!A.plane){var w1=am({x:p.x,y:p.y,h:HQ/HN*TAU},47,kc>=0?-17:17,OBEN+3);L4.neuStelle({x:Math.round(w1[0])-2,y:Math.round(w1[1])-23,w:18,h:26});if(!na)L4.neuStelle({x:Math.round(p.x)-4,y:Math.round(p.y)-46,w:44,h:28})}}
 if(!roll&&wo){var b=ochsBild(ochsSatz(((Math.round(p.oh/TAU*16)%16)+16)%16).T)+'.'+A.plane;if(b!==LETZTB){LETZTB=b;L4.neuStelle(TO.rect)}}
 // Voraus: welche Richtungen kommen in den nächsten 170 Bodenpunkten
 var B=A.ort==='raus'||A.ort==='laedt'?RAUS:A.ort==='rein'?REIN:null,arten=A.plane==='ganz'?['plane']:['zu',A.plane?'dachstill':'dach'].concat(A.plane==='halb'?['buendel']:[]);
 if(wo||roll){if(laed)bestelleKarren('offen',HQ);arten.forEach(function(a){bestelleKarren(a,HQ)});if(B)for(var s=0;s<=170;s+=34){var q=stelle(B,p.s+s);if(s<=68)arten.forEach(function(a){bestelleKarren(a,Math.round(q.h/TAU*HN))});ochsSatz(((Math.round(q.oh/TAU*16)%16)+16)%16)}if(A.ort==='rein'&&A.tiere.length)bestelleKarren('zu',HQ)}}
function schleife(){RAF=0;if(!A||!L4.laeuft())return;var t0=jetzt();takt();if(BAU.length)bauen(1.5);SCHL=jetzt()-t0;if(A.v>0||A.ort==='laedt'||A.ort==='laedtaus'||BAU.length)RAF=root.requestAnimationFrame(schleife)}
function wecken(){if(!L4.laeuft())return;if(!RAF)schleife()}

// ── Antippen ──
var ZN=0;function t(k,w){var s=TX[k];if(Array.isArray(s))s=s[(ZN++*7+Math.floor(TI/97))%s.length];return String(s).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function satz(ochse){var N=A.tote.length?A.tote:A.tiere.map(function(e){return e.t}),w={name:N[0]&&N[0].name||'',name2:N[1]&&N[1].name||'',ochse:ZUG.name||TX.rabies};
 if(A.plane)return ochse?t('ochse_tot',w):t(N.length>1?'tot2':'tot',w);if(ochse)return t('ochse',w);if(!N.length)return t('leer');var s=A.ort==='laedt'?'laedt':A.ort==='raus'?'raus':'rein';return t(N.length>1&&s!=='laedt'?s+'2':s,w)}
function spruch(ochse){if(!A||A.ort==='fort')return;var p=A.p;if(L4.zeige)L4.zeige(ochse?{x:Math.round(p.ox),y:Math.round(p.oy)-58}:{x:Math.round(p.x),y:Math.round(p.y)-104},satz(ochse),{ms:4200})}

root.L4KAEFIGKARREN=Object.assign(GEO,{mess:E,probe:function(k){PROBE=k;U={k:-1,t:0,wann:0,aus:0};holen()},stand:stand,holen:holen,takt:takt,jetzt:function(){return A},satz:satz,teile:function(){return{karren:TK,ochse:TO,staub:TS2,licht:TL}},
 // Wie viele eigene Tiere (ohne Hähne) gerade nicht im Haus sind: geb-beastrium.js zählt sie auf dem Stirnschild nicht mit
 unterwegs:function(){var l=ST&&ST.lauf;return l&&l.st&&l.tiere?l.tiere.filter(function(q){return !q.tot&&q.sorte!=='hahn'}).length:0},
 bereit:function(){return !!TX&&!!TK&&!BAU.length&&!Object.keys(AUF).length},alles:function(){while(BAU.length)bauen(1e9)},zugtier:function(){return ZUG},bilder:function(){return{karren:BILD,tiere:TS,ochse:OS}},maleKarren:function(g){karrenMalen(g)},maleOchse:function(g){ochsMalen(g)}});
root.fetch(BASIS+'../sprache/kaefigkarren-en.json'+VQ).then(function(r){if(!r.ok)throw new Error('kaefigkarren-en.json '+r.status);return r.json()}).then(function(j){TX=j;anlegen();holen();takt();wecken();root.setInterval(function(){if(!PROBE||!PROBE.genau)wecken()},200)})['catch'](function(e){E.fehler=String(e&&e.message||e);if(root.console)root.console.warn('TK11:',e)});
root.addEventListener('at3:tierturnier',function(e){if(!PROBE)stand(e.detail)});
// Der Kern startet nach dieser Datei: einmal nachfragen, sobald er da ist (geladen mitten in der Fahrt)
(function warte(n){var k=kern();if(k&&k.zustand&&TX)holen();if(n<60&&!ST)root.setTimeout(function(){warte(n+1)},500)})(0);
})(typeof self!=='undefined'?self:this);
