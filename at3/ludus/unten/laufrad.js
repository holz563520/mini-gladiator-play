// WAS DIE DATEI TUT: The Wheel, das Laufrad für die Hunderennen auf Placidas Etage (HUNDERENNEN_FAHRPLAN.md, Schritt HR6): self.L4LAUFRAD. Dazu der Block „Send to the Wheel“ auf der Tierkarte im Beastrium.
// · Wer läuft, sagt nur der Weltkern: ein Hund ist heute im Rad, wenn er heute eine Übung im Plan hat und der Rennstall ihn als fort meldet (kern.rennstall(id): plan und fort). Steht ein Hund in einem Paar der Sandgrube, zeigt das Rad ihn nie.
//   Laufen mehrere, wechseln sie sich ab (WECHSEL Ticks je Hund, durch die Hundeklappe in der Rückwand); einer allein läuft den ganzen Tag. Wo wer ist, folgt nur aus der Weltuhr: Pause und Tempo gelten von selbst. Nichts im Spielstand.
// · fort() = {Kennung ohne h:/t: : 1} für den Hund, der gerade nicht im Käfig ist; das Beastrium lässt seinen Käfig dann leer. So ist kein Tier an zwei Orten.
// · Der Hund ist echt: hund.js aus 1.0 (unverändert) in einem kurzen Hintergrundkern, Rasse und Seed wie im Rennen (kern.rennstall), 2 Bildpunkte je Weltpunkt, harte Kanten, Umriss wie rennen/ansicht.js.
// · Übungen: sprint Galopp · distance Dauertrab · both mal so, mal so, mal verkehrt herum · weight zieht Placida auf der Waage hoch, bis er loslässt. Dazwischen hechelt er, das Rad pendelt aus.
// · Placida gehört placida.js. Hat sie laut ihrer Rechnung frei (stand().s.wer 'frei'), kommt sie ans Rad; hier wird nur diese eine freie Stelle umgesetzt. Hat sie zu tun, stehen zwei Säcke auf der Waage.
// · Drunter und drüber: hinterer Kranz, Lauffläche innen, Hund, Wurst, Lauffläche außen, vorderer Kranz mit Speichen, alles in EINEM Bild (WB × HB); hinteres Gestell davor, vorderes danach gezeichnet.
// · Kosten: Kranzstücke und Speichen einmal vorgezeichnet (ein Stück je Bild), das Rad höchstens 15-mal je Sekunde neu zusammengesetzt und nur, wenn es im Bild ist. Wird die Etage zu schwer (Riesenrinder in der Grube),
//   gehen Rad, Gestell und Hund auf einen Bildpunkt je Weltpunkt zurück (SPAR_AN), damit alles zusammen unter 10 MB bleibt. Alles frei beim Verlassen.
// Schnittstelle: fort(), laeufer(), lage(t), block(tier), lage5(html, tier), an(karte), boden(g,x,y,w,h) (aus tiergrube.js), probe({tick, tempo, laeufer:[{id, name, rasse, seed, was, frische}], paare}|null), zeit(t), stand().
// Texte sprache/laufrad-en.json. Notausschalter ?hr6=0, ?hr=0 (auch ?bt3=0: ohne Etage kein Rad). Werkzeug tools/hr6-rad.cjs, Test tests/at3-hr6.cjs.
(function(root){
'use strict';
var D=root.document,Q=root.location&&root.location.search||'';if(!D||root.L4LAUFRAD||/[?&]hr6?=0(?![0-9])/.test(Q))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VV=V?'?v='+V:'';
var TAG=12000,WECHSEL=1200,RAD={sprint:1,distance:1,both:1,weight:1},UE=['sprint','distance','both','weight','rest'],ZAHL={sprint:[5,1],distance:[5,1],both:[3,3],weight:[5,1],LAUF:20,NACHT:15};      // ZAHL wie rennwerte.js LERN und rennstall.js ZAHLEN (geprüft in tests/at3-hr6.cjs)
var CX=896,FY=448,R0=75,TI=16,CY=FY-R0,RI=R0-7,X0=CX-R0-3,Y0=CY-TI-R0-3,WB=2*R0+6,HB=2*R0+TI+6;      // Mitte, Fußlinie, Halbmesser, Tiefe (der hintere Kranz liegt TI höher), Bildfeld in Weltpunkten
var WAAGE={x:791,y:456,rolle:289},KLAPPE={x:825,fy:150},TAFEL={x:778,y:496,w:98,h:46},O='#1a110b',HOLZ=['#7a5a34','#5e4426','#3a2616','#94703f'],EISEN=['#3a3a3e','#6a6b71','#a3a5ac'],KREIDE='#d8d2c4',SCHR='"AT3 Text",monospace';
var TX=null,K=null,U=null,G=null,NR=0,RUHIG=!!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches);
function hs(a,b,c){return root.L4UBAU.hs(a,b,c)}
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(a,k){return o&&o[k]!=null?o[k]:a})}
function t(k,o){return fuell(TX[k]!=null?TX[k]:k,o)}

// ══════ Was der Weltkern sagt ══════
var PROBE=null,STAND=null,HOLT=0,LETZT=0;      // STAND = {tag, hunde, plan, meld, laeufer, einzeln:{Kennung: Antwort}, termin, lauf}
function kern(){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();return k&&k.rennstall?k:null}
function zustand(){if(PROBE)return PROBE;var k=kern(),z=k&&k.zustand;return{tick:z?z.tick|0:0,tempo:z&&z.tempo!=null?+z.tempo:1,paare:z&&z.tiertraining&&z.tiertraining.paare||[]}}
function tagVon(x){return Math.floor(x/TAG)}
// Läufer des Tages aus den Antworten des Rennstalls: heute eine Übung im Plan und fort. Reine Rechnung, auch für den Test
function ausStand(S,E){return(S&&S.hunde||[]).map(function(h){var e=E[h.id],p=e&&e.fort&&(e.plan||[]).filter(function(q){return q.tag===S.tag&&RAD[q.was]})[0];return p?{id:h.id,name:h.name,rasse:h.rasse,seed:h.seed>>>0,was:p.was,frische:h.frische|0}:null}).filter(Boolean).sort(function(a,b){return a.id<b.id?-1:1})}
function holen(){var k=kern();if(PROBE||!k)return Promise.resolve();LETZT=Date.now();var nr=++HOLT;      // die jüngste Frage gewinnt
 return Promise.all([k.rennstall(),k.hunderennen?k.hunderennen():null]).then(function(r){var S=r[0];if(!S)return null;return Promise.all(S.hunde.map(function(h){return k.rennstall(h.id)})).then(function(L){var E={};S.hunde.forEach(function(h,i){E[h.id]=L[i]});return{S:S,E:E,T:r[1]}})})
 .then(function(x){if(nr!==HOLT)return;if(!x){STAND=null;return neu()}var S=x.S;S.einzeln=x.E;S.laeufer=ausStand(S,x.E);S.termin=x.T&&x.T.naechster;S.lauf=x.T&&x.T.lauf;STAND=S;quittung(S.meld);neu()}).catch(function(e){if(root.console)console.warn('HR6:',e)})}
function inPaar(id,Z){var r=id.slice(2);return(Z.paare||[]).some(function(p){return !p.aus&&(p.a===r||p.b===r)})}
function laeufer(){var Z=zustand(),L=PROBE?PROBE.laeufer||[]:STAND&&STAND.tag===tagVon(Z.tick)?STAND.laeufer:[];return L.filter(function(x){return !inPaar(x.id,Z)})}

// ══════ Wer ist wann wo ══════ lage(t) → {h: Läufer|null, w: 'weg'|'hin'|'rad'|'heim', s: Ticks im Rad, x, y, l, i, ph, naechst}
var VT=2.4,HIN=[[KLAPPE.x,152],[858,206],[890,320],[CX-2,428]];
function laenge(w){var s=0;for(var i=1;i<w.length;i++)s+=Math.hypot(w[i][0]-w[i-1][0],w[i][1]-w[i-1][1]);return s}
function auf(w,s){for(var i=1;i<w.length;i++){var a=w[i-1],b=w[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=d||i===w.length-1){var u=Math.max(0,Math.min(1,s/d));return{x:a[0]+(b[0]-a[0])*u,y:a[1]+(b[1]-a[1])*u,l:b[0]<a[0]}}s-=d}}
var WEG=laenge(HIN),GEHT=Math.ceil(WEG/VT),HEIM=HIN.slice().reverse();
function lage(T){var L=laeufer(),tt=((T%TAG)+TAG)%TAG,n=L.length;if(!n)return{h:null,w:'weg'};var i=n===1?0:Math.floor(tt/WECHSEL),a=n===1?0:i*WECHSEL,b=n===1?TAG:a+WECHSEL,h=L[i%n],s=tt-a,o={h:h,w:'rad',naechst:n>1?L[(i+1)%n]:null,rest:b-tt};
 if(s<10)return Object.assign(o,{w:'weg'});if(s<10+GEHT)return Object.assign(o,auf(HIN,(s-10)*VT),{w:'hin',weg:(s-10)*VT});
 if(b-tt<10)return Object.assign(o,{w:'weg'});if(b-tt<10+GEHT){var q=(GEHT-(b-tt-10))*VT;return Object.assign(o,auf(HEIM,q),{w:'heim',weg:q})}
 o.s=s-10-GEHT;o.ph=b-tt<44+GEHT?{a:'steh',v:0,h:0}:phase(h.was,o.s);return o}
function weich(u){u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)}
// Was er im Rad tut: a Bildfolge, v Weltpunkte je Tick (negativ = das Rad läuft zurück), l verkehrt herum, h Höhe der Waage, p Pause
function phase(was,s){var q;
 if(was==='sprint'){q=s%330;return q<16?{a:'geh',v:3.2*weich(q/16),h:0}:q<240?{a:'renn',v:7,h:0,satz:q%74>56}:q<262?{a:'steh',v:-2.2*(1-weich((q-240)/22)),h:0}:{a:'hechel',v:0,h:0,p:1}}
 if(was==='distance'){q=s%640;return q<570?{a:'trab',v:3.3,h:0}:{a:'hechel',v:0,h:0,p:1}}
 if(was==='both'){q=s%420;return q<90?{a:'renn',v:6.4,h:0}:q<112?{a:'steh',v:-1.8,h:0}:q<190?{a:'trab',v:-2.8,h:0,l:1}:q<215?{a:'steh',v:0,h:0,l:1}:q<330?{a:'trab',v:3,h:0}:{a:'hechel',v:0,h:0,p:1}}
 q=s%440;if(q<250)return{a:'trab',v:1.5,h:56*(q/250+Math.sin(q/250*Math.PI*8)*.018)};if(q<300)return{a:'hechel',v:0,h:56-(q%8<4?0:1),zug:1};if(q<318)return{a:'steh',v:-8*weich((q-300)/8),h:56*(1-weich((q-300)/18))};if(q<332)return{a:'steh',v:0,h:5*Math.sin((q-318)/14*Math.PI)};return{a:'hechel',v:0,h:0,p:1}}
function fort(){if(!TX)return{};var Z=zustand(),x=lage(K&&!PROBE?T:Z.tick),o={};if(x.h&&x.w!=='weg')o[x.h.id.slice(2)]=1;return o}

// ══════ Der Hund: Bildstreifen aus hund.js ══════
var FOLGE={sprint:['renn','geh','steh','hechel'],distance:['trab','geh','steh','hechel'],both:['renn','trab','geh','steh','hechel'],weight:['trab','geh','steh','hechel']},ZAHLB={renn:8,trab:6,geh:6,steh:1,hechel:2};
function zeichner(G){return function(d,c){var X=G.DOG,H=X.create(d.rasse,d.seed>>>0),BW=300,BH=190,FX=150,FU=164,k=2/(180/52)*(180/81),a={dog:H,P:X.params(H),id:null,g:{dead:false,name:H.name},team:0,mode:'stand',clock:1,duration:1,cyc:0,moveSpeed:0,wounds:[],gore:{},bleed:{},mouthBlood:0,energy:100,hit:0,z:0,spray:[],a:0,down:false,raceStretch:1};
 c.width=BW;c.height=BH;var g=c.getContext('2d',{willReadFrequently:true}),B=[],wo={},nase=0,ny=0,n=0;g.imageSmoothingEnabled=false;
 d.folge.forEach(function(f){wo[f[0]]=[n,f[1]];for(var i=0;i<f[1];i++,n++){a.energy=f[0]==='hechel'?20:100;a.cyc=i/f[1];a.mode=f[0]==='renn'||f[0]==='trab'?'race':'stand';a.raceStretch=f[0]==='renn'?1:.4;a.moveSpeed=f[0]==='renn'?200:f[0]==='trab'?80:f[0]==='geh'?38*a.P.sz:0;g.clearRect(0,0,BW,BH);
   X.draw(g,a,FX,FU,k,1,{time:f[0]==='hechel'?i*.21:i*.06,noShadow:true,pool:false});var im=g.getImageData(0,0,BW,BH),p=im.data,A=new Uint8Array(BW*BH),q,j,x,y;
   for(q=0;q<A.length;q++){A[q]=p[q*4+3]>100?1:0;if(A[q]){for(j=0;j<3;j++)p[q*4+j]=Math.min(255,Math.round(p[q*4+j]/10)*10);p[q*4+3]=255}else p[q*4+3]=0}
   for(q=BW;q<A.length-BW;q++)if(!A[q]&&(A[q-1]||A[q+1]||A[q-BW]||A[q+BW])){p[q*4]=34;p[q*4+1]=21;p[q*4+2]=12;p[q*4+3]=255}
   var x0=BW,x1=0,y0=BH,y1=0;for(q=0;q<A.length;q++)if(p[q*4+3]){x=q%BW;y=(q/BW)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if((f[0]==='trab'||f[0]==='renn')&&x>nase&&FU-y>14){nase=x;ny=y}}
   x0-=x0&1;y0-=y0&1;B.push({im:im,x:x0,y:y0,w:(x1-x0+2)&~1,h:(y1-y0+2)&~1})}});
 // dicht gepackt: jedes Bild in seinem eigenen Rahmen, der Höhe nach in Reihen; F[i] = [sx, sy, Breite, Höhe, Fuß x, Fuß y], alles gerade Zahlen, damit die sparsame Fassung genau halbiert
 var F=[],W=0,X0=0,Y=0,zh=0;B.forEach(function(b){W=Math.max(W,b.w)});W=Math.max(W*3,360);B.map(function(b,i){return i}).sort(function(a,b){return B[b].h-B[a].h}).forEach(function(i){var b=B[i];if(X0+b.w>W){Y+=zh;X0=0;zh=0}F[i]=[X0,Y,b.w,b.h,FX-b.x,FU-b.y];X0+=b.w;zh=Math.max(zh,b.h)});
 c.width=W;c.height=Y+zh;g=c.getContext('2d');B.forEach(function(b,i){g.putImageData(b.im,F[i][0]-b.x,F[i][1]-b.y,b.x,b.y,b.w,b.h)});return{F:F,wo:wo,nase:(nase-FX)/2,ny:(ny-FU)/2}}}
function quelle(){return 'self.window=self;self.MG={s:{},clamp:function(v,a,b){return v<a?a:v>b?b:v},dist:function(a,b){return Math.hypot(a.x-b.x,a.y-b.y)},angle:function(a,b){return Math.atan2(b.y-a.y,b.x-a.x)}};importScripts('+JSON.stringify(new URL('../../../hund.js'+VV,SKRIPT||root.location.href).href)+');var Z=('+zeichner.toString()+')(self);onmessage=function(e){try{var c=new OffscreenCanvas(8,8),m=Z(e.data,c),b=c.transferToImageBitmap();postMessage({m:m,b:b},[b])}catch(x){postMessage({f:String(x&&x.stack||x)})}}'}
var HUND={},HOLH='',WK=null,M={fehler:'',setzen:0,n:0,spar:0};      // HUND[Schlüssel] = {c, m}, höchstens zwei
function schl(h){return h.rasse+':'+h.seed+':'+h.was}
function hundWeg(k){var q=HUND[k];if(q){q.c.width=q.c.height=0;delete HUND[k]}}
function werkerAus(){if(WK){WK.terminate();WK=null}HOLH=''}
function hundHolen(h){var k=schl(h);if(HUND[k]&&HUND[k].rs>=RS||HOLH||!K||M.fehler===k)return;HOLH=k;var Kn=K;try{var u=URL.createObjectURL(new Blob([quelle()],{type:'text/javascript'}));WK=new root.Worker(u);URL.revokeObjectURL(u)}catch(e){HOLH='';M.fehler=k;return}
 WK.onerror=function(e){if(e&&e.preventDefault)e.preventDefault();M.fehler=k;M.text=String(e&&e.message);werkerAus()};
 WK.onmessage=function(e){var d=e.data;werkerAus();if(d.f||K!==Kn){if(d.b)d.b.close();if(d.f){M.fehler=k;M.text=d.f;if(root.console)console.warn('HR6:',d.f)}return}var r=RS/2,c=U.leinwand(Math.round(d.b.width*r),Math.round(d.b.height*r)),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(d.b,0,0,c.width,c.height);d.b.close();hundWeg(k);HUND[k]={c:c,m:d.m,rs:RS};ALT='';K.neuZeichnen()};
 WK.postMessage({rasse:h.rasse,seed:h.seed,folge:FOLGE[h.was].map(function(f){return[f,ZAHLB[f]]})})}
// Bild i einer Folge an (x, y) = Fußpunkt, in Weltpunkten der Zeichenfläche
function hundMalen(g,H,f,i,x,y,l){var m=H.m,w=m.wo[f]||m.wo.steh,q=m.F[w[0]+((i%w[1])+w[1])%w[1]],r=H.rs/2;if(l){g.save();g.transform(-1,0,0,1,2*x,0)}g.drawImage(H.c,q[0]*r,q[1]*r,q[2]*r,q[3]*r,x-q[4]/2,y-q[5]/2,q[2]/2,q[3]/2);if(l)g.restore()}

// ══════ Teile des Rads: acht Felgen von acht Karren, Speichen, Nabe ══════ 2 Bildpunkte je Weltpunkt
var RS=2,TEIL=null,BAU=[],PUF=null,ALT='',NP=18;
var FELGE=[['#8a6438','#6d4d2a','#a67c49'],['#3f6f78','#305660','#5a8f97'],['#75532f','#5c4024','#8f693d'],['#8a3f2c','#6b2e20','#a85a40'],['#94703f','#765630','#b18a52'],['#6a4c2c','#523a20','#84613a'],['#7d7a4a','#616038','#9a965f'],['#806040','#654a30','#9c7850']];
var ZIF={F:'111100110100100',I:'111010010010111',S:'111100111001111',H:'101101111101101'};
function felgeMalen(i){var rp=R0*2,h=34,w=122,c=U.leinwand(w,h),g=c.getContext('2d'),F=FELGE[i],x,y;
 for(y=0;y<h;y++){var a=-1,alt='';for(x=0;x<=w;x++){var f='';if(x<w){var dx=x-w/2+.5,dy=rp+2-y-.5,r=Math.sqrt(dx*dx+dy*dy),wi=Math.atan2(dx,dy)*180/Math.PI,k=22.9-Math.abs(wi);
    if(k>0&&r<=rp&&r>=RI*2-2){var t=rp-r;f=t<1?O:t<2?EISEN[2]:t<4?EISEN[(Math.floor(wi/2.2)+i)%5===0?0:1]:t<5?O:r<RI*2-1?O:k<.9?O:t<6.4?F[2]:hs(Math.floor(wi/3.1),Math.floor(t/2),i+40)>.72?F[1]:r<RI*2+1?F[1]:F[0]}}
   if(f!==alt){if(alt)R(g,a,y,x-a,1,alt);a=x;alt=f}}}
 function p(gr,t,b,ho,f){var q=gr*Math.PI/180,r=rp-t;R(g,Math.round(w/2+Math.sin(q)*r-b/2),Math.round(rp+2-Math.cos(q)*r-ho/2),b,ho,f)}
 [-19,19].forEach(function(q){p(q,9,4,4,O);p(q,9,2,2,EISEN[2])});
 if(i===1)'FISH'.split('').forEach(function(z,j){for(var q=0;q<15;q++)if(ZIF[z][q]==='1')R(g,Math.round(w/2-15+j*8+(q%3)*2),7+((q/3)|0)*2-1,2,2,'#e8dcb8')});      // eine Felge vom Fischkarren
 if(i===3){for(x=0;x<14;x++){var u=x/13*3.14;R(g,Math.round(w/2-Math.cos(u)*6),Math.round(6+Math.sin(u)*8),3,2,x%4===1?O:EISEN[2])}}      // Hufeisen, soll Glück bringen
 if(i===5){R(g,w/2-13,4,26,11,O);R(g,w/2-12,5,24,9,EISEN[1]);R(g,w/2-12,5,24,2,EISEN[2]);[-10,-4,3,9].forEach(function(q){R(g,w/2+q,9,2,2,O)});R(g,w/2-6,12,9,1,'#7a4a2c')}      // Eisenflicken mit Rost
 if(i===6){[-16,-10,9].forEach(function(q){for(y=3;y<16;y++)R(g,w/2+q+(y&1),y,4,1,y%3?'#c8ad74':'#8d7443')})}      // mit Strick geflickt
 return c}
var SP=['speiche','ruder','schiene','besen','knochen'];
function speicheMalen(art){var l=RI*2-14,c=U.leinwand(18,l),g=c.getContext('2d'),y,m=9;function b(y,w,f,h){R(g,m-w/2-1,y,w+2,h||1,O);R(g,m-w/2,y,w,h||1,f[0]);R(g,m-w/2,y,2,h||1,f[1]);if(w>4)R(g,m+w/2-1,y,1,h||1,f[2])}
 var H1=['#7a5a34','#a57f4e','#4f3a20'],H2=['#806a4a','#b09a70','#5a4a32'],H3=['#8a3f2c','#b0604a','#5d281a'],KN=['#d8ccb0','#f0e8d0','#a89a7c'];
 for(y=0;y<l;y++){if(art==='speiche')b(y,y%40<8||y>l-12?8:6,H1);else if(art==='ruder')b(y,y<46?12-(y<6?6-y:0):6,y<46&&y>30?['#3f6f78','#5a8f97','#305660']:H2);else if(art==='schiene')b(y,6,H1);else if(art==='besen')b(y,6,H3);else{var q=y%(l/2);b(y,q<5||q>l/2-6?10:6,KN)}}
 if(art==='schiene'){for(y=l*.34;y<l*.62;y++){R(g,1,y|0,3,1,'#94703f');R(g,14,y|0,3,1,'#94703f')}[.38,.48,.57].forEach(function(q){for(var j=0;j<5;j++){R(g,1,(l*q|0)+j,16,1,j%2?'#c8bfa6':'#e4dcc4')}});R(g,6,l*.48|0,5,3,'#8a2a1c')}      // gebrochen und geschient wie ein Bein
 if(art==='ruder')R(g,m-1,8,2,14,O);if(art==='speiche'){R(g,m-4,l*.5|0,8,3,EISEN[1]);R(g,m-4,l*.5|0,8,1,EISEN[2])}
 if(art==='besen')for(y=0;y<18;y++)for(var j=0;j<8;j++)if(hs(j,y>>2,77)>.2)R(g,1+j*2,y,1,1,j%2?'#c8ad74':'#8d7443');return c}
function nabeMalen(){var c=U.leinwand(36,36),g=c.getContext('2d'),x,y;for(y=0;y<36;y++)for(x=0;x<36;x++){var r=Math.hypot(x-17.5,y-17.5);if(r<=17)R(g,x,y,1,1,r>16?O:r>12.5?(x+y<30?EISEN[2]:EISEN[1]):r>11.5?O:r>5?(hs(x>>1,y>>2,91)>.7?HOLZ[1]:x+y<32?HOLZ[3]:HOLZ[0]):r>4?O:EISEN[0])}[[17,3],[31,17],[17,31],[3,17]].forEach(function(q){R(g,q[0]-1,q[1]-1,3,3,O);R(g,q[0],q[1],1,1,EISEN[2])});return c}
function wurstMalen(){var c=U.leinwand(40,18),g=c.getContext('2d'),x;for(x=0;x<32;x++){var e=Math.min(x,31-x),h=e>4?5:[2,3,4,4,5][e],y=9+Math.round(Math.sin(x/31*3.14)*2)-1;R(g,x+4,y-h-1,1,2*h+2,O);R(g,x+4,y-h,1,2*h,'#8f3a28');R(g,x+4,y-h+1,1,2,e<3?'#a84c34':'#d07a58');R(g,x+4,y+h-3,1,3,'#64241a');if(x%8===5){R(g,x+4,y-h+3,1,h,'#64241a')}if(hs(x,3,95)>.72)R(g,x+4,y+(x&1),1,1,x>20?'#8a964e':'#e8b090')}[[1,6],[36,6]].forEach(function(q){R(g,q[0],q[1],3,5,O);R(g,q[0],q[1]+1,3,3,'#c8ad74')});return c}
function bauen(){TEIL={f:[],s:{}};BAU=[];FELGE.forEach(function(q,i){BAU.push(function(){TEIL.f[i]=felgeMalen(i)})});SP.forEach(function(a){BAU.push(function(){TEIL.s[a]=speicheMalen(a)})});BAU.push(function(){TEIL.n=nabeMalen();TEIL.w=wurstMalen()});BAU.push(function(){PUF=U.leinwand(WB*RS,HB*RS)})}
function kranz(g,cy,w,vorn){var i,n=vorn?5:7,cx=(CX-X0)*2,sp;      // Speichen, dann Felgen; g rechnet in Radpunkten (2 je Weltpunkt)
 function dreh(a){var s=RS/2,c=Math.cos(a)*s,d=Math.sin(a)*s;g.setTransform(c,d,-d,c,cx*s,cy*s)}
 for(i=0;i<n;i++){sp=TEIL.s[SP[vorn?i:(i*3+1)%5]];dreh(w+(vorn?0:.31)+i/n*6.2832);g.drawImage(sp,-9,-RI*2+2)}
 for(i=0;i<8;i++){dreh(w+(vorn?0:.4)+i*Math.PI/4);g.drawImage(TEIL.f[vorn?i:(i+3)%8],-61,-R0*2-2)}g.setTransform(RS/2,0,0,RS/2,0,0)}
// Lauffläche in Spalten: unten innen (hell in der Mitte, dort ist sie abgelaufen), oben außen
var BRETT=[['#7a5a34','#684b2a'],['#86663c','#725431'],['#6a4c2c','#5a4024'],['#8f7248','#7a603a'],['#5f4a34','#4f3d2a'],['#7d5a38','#6a4b2d']];
function flaeche(g,w,oben){var cx=(CX-X0)*2,cf=(CY-Y0)*2,r=(oben?R0*2-3:RI*2),st=RS===2?1:2,x,alt=-1;for(x=-r+1;x<r;x+=st){var y=Math.sqrt(r*r-x*x),a=Math.atan2(oben?-y:y,x)-w,q=a/6.2832*NP;q-=Math.floor(q/NP)*NP;var i=Math.floor(q),u=q-i,stl=y/r,f=BRETT[(i*7)%6],yy=cf-TI*2+(oben?-y:y);yy=Math.round(yy);
  R(g,cx+x,yy,st,TI*2,u<.09?'#22160c':u>.86&&!oben?'#a9854f':f[stl<.55?1:0]);if(u>.86&&!oben)R(g,cx+x,yy+TI*2-3,st,3,'#5a4024');
  if(!oben&&u>=.09&&stl>.55){R(g,cx+x,yy+11,st,9,u>.86?'#c8a46c':i===7?'#d8ccb0':'rgba(226,196,140,.26)');if((i===3||i===11)&&u>.3&&u<.4)R(g,cx+x,yy+6,st,20,'rgba(30,16,6,.45)')}
  if(stl<.42)R(g,cx+x,yy,st,TI*2,'rgba(14,8,4,'+(oben?.3:.42)+')');else if(oben&&stl>.9)R(g,cx+x,yy,st,3,'rgba(255,214,150,.28)')}}

// ══════ Zusammensetzen ══════
var WI=0,LAUF=0,ZEIT=0,TREFF={x:44,y:-26},STAUB=[];
function hundOrt(H){var m=H&&H.m,n=m?m.nase:30,sx=Math.max(26,Math.min(46,n+14)),dx=Math.min(0,sx-14-n);return{dx:dx,sx:sx,sy:m?Math.max(-44,m.ny):-26}}
function fussY(dx){return CY+Math.sqrt(Math.max(0,RI*RI-dx*dx))-TI/2}
function pendel(L){var rad=L.w==='rad'&&L.ph;return Math.sin(ZEIT*(rad&&L.ph.v?5.2:1.7))*(rad&&L.ph.v?.13:.05)}
function setzen(L){var t0=root.performance.now(),g=PUF.getContext('2d'),s=RS/2,cb=(CY-Y0-TI)*2,cf=(CY-Y0)*2,cx=(CX-X0)*2,H=L.h&&HUND[schl(L.h)],o=hundOrt(H),ph=L.ph;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,PUF.width,PUF.height);g.imageSmoothingEnabled=false;
 kranz(g,cb,WI,false);g.globalCompositeOperation='source-atop';R(g,0,0,WB*2,HB*2,'rgba(16,9,4,.52)');g.globalCompositeOperation='source-over';
 R(g,cx-5,cb,10,TI*2,O);R(g,cx-4,cb,8,TI*2,EISEN[0]);R(g,cx-4,cb,3,TI*2,EISEN[1]);flaeche(g,WI,false);
 g.setTransform(RS,0,0,RS,-X0*RS,-Y0*RS);
 if(L.w==='rad'&&H){var x=CX+(ph.l?-o.dx:o.dx),y=fussY(o.dx),satz=ph.satz?2.5:0,hw=Math.min(34,Math.abs(H.m.nase)+4),i;for(i=0;i<4;i++)R(g,x-hw+i*3,y-2+i,2*hw-i*6,1,'rgba(20,10,4,.34)');
  hundMalen(g,H,ph.a,ph.a==='hechel'?Math.floor(ZEIT*7):Math.floor(LAUF*(ph.a==='renn'?8:6)),x+satz,y-(satz?1:0),ph.l)}
 // Wurst: Stock an der stehenden Achse, Schnur, Pendel. Hängt innen, darum vor dem Hund und hinter dem vorderen Kranz
 var ax=CX+o.sx,ay=CY-14,p=pendel(L),wy=(H?fussY(o.dx)+o.sy:FY-TI/2-31)-4,l=Math.max(18,wy-ay),wx=ax+Math.sin(p)*l,j,n=Math.round(l);
 for(j=0;j<=o.sx;j+=2){R(g,CX+j,CY-9-j*5/o.sx,2,3,O);R(g,CX+j,CY-9-j*5/o.sx,2,1.5,j%10?'#b08a55':'#8d7443')}R(g,ax-1.5,ay-1,4,3,'#c8ad74');for(j=0;j<n;j++)R(g,Math.round((ax+Math.sin(p)*j)*2)/2,ay+j,.5,1,j%2?'#e0cc98':'#a48c5c');
 g.drawImage(TEIL.w,Math.round((wx-10)*2)/2,Math.round((ay+l-2)*2)/2,20,9);
 for(j=0;j<4;j++){var fa=ZEIT*(2.1+j*.7)+j*1.9;R(g,Math.round((wx+Math.sin(fa)*(7+j*2))*2)/2,Math.round((ay+l+Math.cos(fa*1.7)*6)*2)/2,1,.5+((ZEIT*14+j|0)&1)*.5,'#120c08')}      // Fliegen
 STAUB.forEach(function(q){R(g,Math.round(q.x*2)/2,Math.round(q.y*2)/2,q.g,q.g*.5,q.f)});
 g.setTransform(s,0,0,s,0,0);flaeche(g,WI,true);kranz(g,cf,WI,true);g.drawImage(TEIL.n,cx-18,cf-18);
 M.setzen+=root.performance.now()-t0;M.n++}
function staub(dt,L){STAUB.forEach(function(q){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=60*dt;q.z-=dt});STAUB=STAUB.filter(function(q){return q.z>0});var ph=L.w==='rad'&&L.ph;if(!ph||!dt||ph.a!=='renn'||STAUB.length>9)return;
 var i=++NR;STAUB.push({x:CX-14-hs(i,1,97)*16,y:FY-TI/2-10,vx:-20-hs(i,2,97)*50,vy:-26-hs(i,3,97)*30,z:.5,g:hs(i,4,97)<.4?2:1,f:hs(i,5,97)<.5?'#b59f60':'#8e7952'})}

// ══════ Gestell, Waage, Klappe, Schilder, Kleinkram ══════ fest, einmal vorgezeichnet
var FEST=[];      // {c, x, y, w, h, fn}: in der sparsamen Fassung halb so fein
function festMalen(f){if(RS===2){f.c.width=f.w*2;f.c.height=f.h*2;var g=f.c.getContext('2d');g.imageSmoothingEnabled=false;g.setTransform(2,0,0,2,-2*f.x,-2*f.y);f.fn(g);return}
 var a=f.c,k=D.createElement('canvas');k.width=a.width;k.height=a.height;k.getContext('2d').drawImage(a,0,0);a.width=f.w;a.height=f.h;var q=a.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(k,0,0,f.w,f.h);k.width=k.height=0}
function fest(id,x,y,w,h,fy,fn){var f={c:U.leinwand(1,1),x:x,y:y,w:w,h:h,fn:fn};FEST.push(f);festMalen(f);festAuch(id,x,y,fy,f);return f}
function festAuch(id,x,y,fy,f){K.leben({id:'hr6-'+id,rect:{x:x,y:y,w:f.w,h:f.h},ebene:'sortiert',fy:fy,fps:.0001,male:function(q){q.drawImage(f.c,x,y,f.w,f.h)}})}      // dasselbe Bild ein zweites Mal
function schrift(g,s,x,y,px,c,al){g.font=px+'px '+SCHR;g.textAlign=al||'center';g.textBaseline='top';g.fillStyle=c;g.fillText(s,x,y)}
function pfosten(g,x,o,u,b,dunkel){var h=u-o,i;R(g,x-b/2-.5,o,b+1,h+.5,O);R(g,x-b/2,o+.5,b,h-.5,dunkel?HOLZ[1]:HOLZ[0]);R(g,x-b/2,o+.5,1.5,h-.5,dunkel?HOLZ[0]:HOLZ[3]);R(g,x+b/2-1.5,o+.5,1.5,h-.5,dunkel?HOLZ[2]:HOLZ[1]);for(i=0;i<h/9;i++)R(g,x-b/2+2+hs(i,x|0,71)*(b-5),o+4+hs(i,x|0,72)*(h-14),.5,5+hs(i,x|0,73)*6,'rgba(30,16,6,.5)');
 [12,h-22].forEach(function(q){if(q>0){R(g,x-b/2-.5,o+q,b+1,3.5,O);R(g,x-b/2,o+q+.5,b,2.5,EISEN[1]);R(g,x-b/2,o+q+.5,b,.5,EISEN[2]);R(g,x-.5,o+q+1.5,1,1,O)}})}
function balken(g,x0,x1,y,h,dunkel){var x;R(g,x0-.5,y-.5,x1-x0+1,h+1,O);R(g,x0,y,x1-x0,h,dunkel?HOLZ[1]:HOLZ[0]);R(g,x0,y,x1-x0,1.5,dunkel?HOLZ[0]:'#a98452');R(g,x0,y+h-1.5,x1-x0,1.5,HOLZ[2]);for(x=0;x<(x1-x0)/8;x++)R(g,x0+2+hs(x,y|0,74)*(x1-x0-16),y+2+hs(x,y|0,75)*(h-5),6+hs(x,1,76)*8,.5,'rgba(30,16,6,.45)')}
function fuss(g,x,y){R(g,x-13,y+.5,26,3,'rgba(0,0,0,.4)');R(g,x-12,y-5,24,6,O);R(g,x-11.5,y-4.5,23,5,HOLZ[1]);R(g,x-11.5,y-4.5,23,1,HOLZ[3]);[-9,8].forEach(function(q){R(g,x+q,y-3,1.5,1.5,EISEN[2])})}
function gestell(){var L=CX-R0-8,Re=CX+R0+8,ob=CY-R0-20;
 var ph=fest('gh1',L-5,ob-TI+8,10,FY-ob-12,FY-TI-2,function(g){pfosten(g,L,ob-TI+8,FY-TI-4,7,1)}),fu=fest('fh1',L-13,FY-TI-6,26,10,FY-TI-1.9,function(g){fuss(g,L,FY-TI)});festAuch('gh2',Re-5,ob-TI+8,FY-TI-2,ph);festAuch('fh2',Re-13,FY-TI-6,FY-TI-1.9,fu);
 fest('gh3',L,ob-TI+5,Re-L,9,FY-TI-1.9,function(g){balken(g,L+.5,Re-.5,ob-TI+6,7,1)});fest('gh4',CX-5,ob-TI+13,10,CY-TI-(ob-TI+13)+4,FY-TI-1.8,function(g){pfosten(g,CX,ob-TI+13,CY-TI+4,5,1)});
 var pv=fest('gv1',L-6,ob,12,FY-ob,FY+4,function(g){pfosten(g,L,ob,FY-1,9)});festAuch('gv2',Re-6,ob,FY+4,pv);festAuch('fv1',L-13,FY-3,FY+4.05,fu);festAuch('fv2',Re-13,FY-3,FY+4.05,fu);
 fest('halsband',L-7,ob+43,15,26,FY+4.1,function(g){R(g,L-6,ob+44,12,2,'#c8ad74');for(var i=0;i<7;i++)R(g,L+3+(i>>1),ob+46+i*3,1,3,i%2?'#c8ad74':'#8d7443')});      // ein durchgebissenes Halsband am Pfosten
 fest('striche',Re-5,ob+63,10,30,FY+4.1,function(g){for(var i=0;i<4;i++)for(var j=0;j<5;j++)R(g,Re-3+j*1.2,ob+64+i*7,.5,4,KREIDE);for(i=0;i<4;i++)R(g,Re-4,ob+66+i*7,7,.5,KREIDE)});      // Tage, an denen er sie fast hatte
 fest('gv3',WAAGE.x-16,ob-1,Re-WAAGE.x+22,13,FY+4.15,function(g){balken(g,WAAGE.x-14,Re+5,ob+1,9)});fest('gv4',CX-7,ob+10,14,CY-ob-4,FY+4.2,function(g){pfosten(g,CX,ob+10,CY+4,6);R(g,CX-6.5,CY-3,13,8.5,O);R(g,CX-6,CY-2.5,12,7.5,EISEN[0]);R(g,CX-6,CY-2.5,12,1,EISEN[2]);R(g,CX-1.5,CY,3,3,EISEN[2])});
 // Das Schild auf dem Balken: Karrenwand mit Rest alter Farbe
 var bw=106,bh=33,bx=CX-bw/2,by=ob-27;fest('brett',bx-1,by-4,bw+2,bh+8,FY+4.3,function(g){var i;R(g,bx,by,bw,bh,O);for(i=0;i<3;i++){R(g,bx+1,by+1+i*10.5,bw-2,10,['#4f5b52','#46524a','#54443a'][i]);R(g,bx+1,by+1+i*10.5,bw-2,1,'rgba(255,240,200,.16)');R(g,bx+1,by+10+i*10.5,bw-2,.5,O)}
  for(i=0;i<34;i++)R(g,bx+3+hs(i,1,81)*(bw-14),by+2+hs(i,2,81)*(bh-5),3+hs(i,3,81)*7,.5,hs(i,4,81)<.5?'rgba(20,12,6,.4)':'rgba(200,180,130,.16)');for(i=0;i<9;i++)R(g,bx+2+hs(i,5,81)*(bw-10),by+2+hs(i,6,81)*(bh-6),2+hs(i,7,81)*5,2,'#5e4426');
  [[2.5,2.5],[bw-5,2.5],[2.5,bh-5],[bw-5,bh-5]].forEach(function(q){R(g,bx+q[0],by+q[1],2.5,2.5,O);R(g,bx+q[0]+.5,by+q[1]+.5,1.5,1.5,EISEN[2])});R(g,bx+12,by+bh,3,4,EISEN[0]);R(g,bx+bw-15,by+bh,3,4,EISEN[0]);
  schrift(g,TX['brett.titel'],CX+1,by+3,16,O);schrift(g,TX['brett.titel'],CX,by+2,16,'#efe0b4');schrift(g,TX['brett.zeile'],CX,by+20,8,'#e8c860')});
 // Rolle der Waage am linken Ende des Balkens
 fest('rolle',WAAGE.x-6,ob+8,12,14,FY+4.4,function(g){R(g,WAAGE.x-1.5,ob+8,3,5,EISEN[0]);for(var y=0;y<20;y++){var q=(y-9.5)/10,w=Math.round(10*Math.sqrt(1-q*q))/2;R(g,WAAGE.x-w,ob+11.5+y/2,2*w,.5,y<2||y>17?O:y<6?HOLZ[3]:HOLZ[0]);R(g,WAAGE.x-w,ob+11.5+y/2,.5,.5,O);R(g,WAAGE.x+w-.5,ob+11.5+y/2,.5,.5,O)}R(g,WAAGE.x-1,ob+15.5,2,2,EISEN[2])})}
function dinge(){var i;
 K.bild({id:'hr6-klappe',x:KLAPPE.x-28,y:104,w:56,h:48,ebene:'hinten',flach:true,male:function(g){g.translate(-KLAPPE.x+28,-104);var x=KLAPPE.x,y;R(g,x-23,116,46,35,O);R(g,x-22,117,44,34,HOLZ[1]);R(g,x-22,117,44,2,HOLZ[3]);for(y=0;y<30;y++){var w=y<8?Math.round(18*Math.sqrt(1-Math.pow((8-y)/9,2))):18;R(g,x-w,121+y,2*w,1,y<5?'#050302':y<18?'#0c0806':'#1a120c')}
   [-17,-11,-5,1,7,13].forEach(function(q,j){var l=[17,21,12,19,8,20][j];R(g,x+q,122,5,l,j%2?'#5a3a22':'#6b4a2c');R(g,x+q,122,1,l,'#8a6338');R(g,x+q,122+l,3,2,'#3a2616')});      // Lederstreifen, einige fehlen
   for(y=0;y<6;y++)R(g,x-21+y,128+y*3,1,6,'#c49d64');var t=TX.klappe;g.font='8px '+SCHR;var b=Math.ceil(g.measureText(t).width)+8;R(g,x-(b>>1),106,b,12,O);R(g,x-(b>>1)+1,107,b-2,10,'#cbb583');schrift(g,t,x,108,8,'#2a170c');R(g,x+(b>>1)-7,115,1,6,'#8a2a1c')}});
 fest('stein',964,466,32,38,503,function(g){R(g,964,500,32,3.5,'rgba(0,0,0,.4)');for(var y=0;y<34;y+=.5){var w=y<9?14*Math.sqrt(1-Math.pow((9-y)/9.5,2)):14;R(g,980-w,468+y,2*w,.5,O);R(g,980-w+.5,468+y,2*w-1,.5,y<4?'#a89c88':'#8d8272');R(g,980+w-4,468+y,3.5,.5,'#6c6256')}for(var j=0;j<26;j++)R(g,968+hs(j,1,85)*22,472+hs(j,2,85)*26,1+hs(j,3,85)*3,.5,hs(j,4,85)<.5?'#6c6256':'#b8ad98');for(j=0;j<14;j++)R(g,966+hs(j,5,85)*26,496+hs(j,6,85)*5,2,1,'#4d5a38');
  schrift(g,TX.stein[0],980,473,8,'#2c261e');schrift(g,TX.stein[1],980,482,8,'#2c261e');schrift(g,TX['stein.kreide'],981,490,8,'#efe8d6')});
 fest('kiste',888,470,46,34,503,function(g){R(g,889,500,45,3.5,'rgba(0,0,0,.4)');R(g,890,478,42,23,O);for(i=0;i<3;i++){R(g,891,479+i*7.3,40,6.8,['#7d5d39','#6d4f2e','#755634'][i]);R(g,891,479+i*7.3,40,1,'#a57f4e')}R(g,891,479,3,21.5,HOLZ[1]);R(g,928,479,3,21.5,HOLZ[1]);
  for(i=0;i<4;i++){var x=895+i*9;R(g,x,472.5,8,6,O);R(g,x+.5,473,7,5,i===2?'#7d6a44':'#9c4030');R(g,x+.5,473,7,1.5,'#c8684c');R(g,x+7.5,475,1.5,1,'#c8ad74')}R(g,889,470.5,44,3,O);R(g,889.5,471,43,2,HOLZ[3]);R(g,900,473,2,3,O);schrift(g,TX.kiste,911,485,8,'#1c1008')});      // Deckel hebt sich schon
 fest('trog',936,512,50,22,533,function(g){R(g,937,530,48,3.5,'rgba(0,0,0,.4)');R(g,938,517,46,14,O);R(g,939,518,44,12,HOLZ[0]);R(g,939,518,44,1,HOLZ[3]);R(g,941,515,40,6,O);R(g,942,515.5,38,5,'#33473e');R(g,945,516.5,12,.5,'#69877a');R(g,964,518,9,.5,'#69877a');R(g,958,517,2.5,1.5,'#e9e0c6');[945,960,975].forEach(function(x){R(g,x,521,1,9,'rgba(30,16,6,.5)')});R(g,939,526,44,1.5,EISEN[1])});
 fest('krug',870,480,16,24,502,function(g){for(var y=0;y<20;y+=.5){var w=y<4?2.5:7*Math.sqrt(Math.max(.1,1-Math.pow((y-12)/10,2)));R(g,878-w,482+y,2*w,.5,O);R(g,878-w+.5,482+y,2*w-1,.5,'#a0603a');R(g,878-w+.5,482+y,1.5,.5,'#c88858')}R(g,881,484,3,.5,O);R(g,884,484.5,.5,5,O);R(g,875,492,6,3,'#e8dcb8');R(g,876,493,4,.5,O);R(g,872,501.5,13,1.5,'rgba(60,50,10,.6)')});
 tafelMalen()}
var TAF=null,TAFS='';
function tafelNeu(){TAFS='';tafelMalen()}
function tafelMalen(){if(!K||!TX)return;var L=laeufer(),s=JSON.stringify(L.map(function(x){return[x.name,x.was]})),q=TAFEL,g,i;if(TAF&&s===TAFS)return;TAFS=s;if(!TAF){TAF=U.leinwand(8,8);K.leben({id:'hr6-tafel',rect:{x:q.x,y:q.y,w:q.w,h:q.h+12},ebene:'sortiert',fy:q.y+q.h+9,fps:.0001,male:function(c){c.drawImage(TAF,q.x,q.y,q.w,q.h+12)}})}
 TAF.width=q.w*2;TAF.height=(q.h+12)*2;g=TAF.getContext('2d');g.setTransform(2,0,0,2,-2*q.x,-2*q.y);g.clearRect(q.x,q.y,q.w,q.h+12);R(g,q.x+6,q.y+q.h+8,q.w-12,3,'rgba(0,0,0,.35)');[10,q.w-14].forEach(function(x){R(g,q.x+x,q.y+q.h-2,4,12,O);R(g,q.x+x+.5,q.y+q.h-2,3,11.5,HOLZ[0])});R(g,q.x,q.y,q.w,q.h,O);R(g,q.x+.5,q.y+.5,q.w-1,q.h-1,HOLZ[0]);R(g,q.x+.5,q.y+.5,q.w-1,1,HOLZ[3]);R(g,q.x+3,q.y+3,q.w-6,q.h-6,'#242c28');
 for(i=0;i<20;i++)R(g,q.x+5+hs(i,1,88)*(q.w-30),q.y+5+hs(i,2,88)*(q.h-11),8+hs(i,3,88)*12,.5,'rgba(216,210,196,.10)');schrift(g,TX['tafel.titel'],q.x+q.w/2,q.y+4,8,'#efe8d6');R(g,q.x+8,q.y+13,q.w-16,.5,'rgba(216,210,196,.6)');
 if(!L.length)TX['tafel.leer'].forEach(function(z,j){schrift(g,z,q.x+q.w/2,q.y+18+j*10,8,KREIDE)});else{var n=L.length>3?2:L.length;for(i=0;i<n;i++){var nm=String(L[i].name);g.font='8px '+SCHR;while(nm.length>1&&g.measureText(nm).width>52)nm=nm.slice(0,-1);schrift(g,nm,q.x+6,q.y+15+i*9,8,KREIDE,'left');schrift(g,t('ue.'+L[i].was),q.x+q.w-6,q.y+15+i*9,8,'#e8c860','right')}if(L.length>n)schrift(g,t('tafel.mehr',{n:L.length-n}),q.x+q.w/2,q.y+33,8,'rgba(216,210,196,.75)')}
 R(g,q.x+q.w-20,q.y+q.h-2.5,7,2,'#efe8d6');if(RS===1)festMalen({c:TAF,x:q.x,y:q.y,w:q.w,h:q.h+12});K.neuZeichnen()}
// Boden unter dem Rad, ins Bodenbild gebacken (Aufruf aus tiergrube.js): Schmierfett, Pfoten von der Klappe, die Ziellinie
function boden(g,x0,y0,w,h){if(!TX||y0>560||y0+h<150)return;var i,x,y,a,q;for(i=0;i<620;i++){a=hs(i,1,61)*6.283;q=Math.sqrt(hs(i,2,61));x=Math.round(CX+Math.cos(a)*q*92);y=Math.round(FY-4+Math.sin(a)*q*22);if(y>=y0-1&&y<y0+h+1)R(g,x,y,2+(i%4),1,i%3?'rgba(16,10,4,.35)':'rgba(40,30,12,.4)')}
 for(i=0;i<150;i++){x=Math.round(CX-96+hs(i,3,62)*192);y=Math.round(FY-2+hs(i,4,62)*22);if(y>=y0-1&&y<y0+h+1)R(g,x,y,3+(i&3),1,['#a08c52','#8a7a4a','#b59f60','#6f6138'][i&3])}
 for(i=0;i<20;i++){var p=auf(HIN,i*13);x=Math.round(p.x+(i&1?4:-4));y=Math.round(p.y);R(g,x,y,3,2,'rgba(12,8,4,.5)');R(g,x-1,y+3,1,1,'rgba(12,8,4,.5)');R(g,x+1,y+3,1,1,'rgba(12,8,4,.5)');R(g,x+3,y+3,1,1,'rgba(12,8,4,.5)')}
 for(i=0;i<30;i++)for(q=0;q<2;q++)if((i+q)%2&&hs(i,q,63)>.12)R(g,828+i*5,460+q*4,5,4,'rgba(226,220,204,.5)');schrift(g,TX.ziel,838,470,16,'rgba(226,220,204,.55)')}
function platteMalen(g){var x=WAAGE.x,y=WAAGE.y-HOCH,o=y-64,i;R(g,x-20,WAAGE.y+1,40,3,'rgba(0,0,0,'+(.4-HOCH*.004).toFixed(2)+')');for(i=WAAGE.rolle+8;i<o;i+=2)R(g,x-.5,i,1,2,i%4?'#c8ad74':'#8d7443');R(g,x-18,o,35,3,O);R(g,x-17.5,o+.5,34,2,HOLZ[0]);R(g,x-17.5,o+.5,34,.5,HOLZ[3]);R(g,x-1.5,o-2,3,3,EISEN[1]);
 [-17,15].forEach(function(q){for(i=o+3;i<y-1;i+=2)R(g,x+q,i,1,2,i%4<2?'#c8ad74':'#8d7443')});R(g,x-19,y-2,37,5,O);R(g,x-18.5,y-1.5,36,4,HOLZ[0]);R(g,x-18.5,y-1.5,36,1,HOLZ[3]);[-14,-4,7,14].forEach(function(q){R(g,x+q,y-1.5,.5,4,O)});
 if(!DABEI){[[-9,17,20],[8,16,17]].forEach(function(s,j){var sx=x+s[0],w=s[1],h=s[2],k;for(k=0;k<h;k++){var b=w/2-(k<3?3-k:0)-(k>h-2?1:0);R(g,sx-b,y-2-h+k,2*b,1,O);R(g,sx-b+.5,y-2-h+k,2*b-1,1,j?'#94825c':'#a08c62');R(g,sx-b+.5,y-2-h+k,2,1,'#bca878')}R(g,sx-2.5,y-6-h,5,5,O);R(g,sx-2,y-5.5-h,4,4,'#a08c62');R(g,sx-3,y-2-h,6,1.5,'#7a3428')});
  R(g,x-13,y-14,1.5,1.5,O);R(g,x-8,y-14,1.5,1.5,O);R(g,x-13,y-10,1,1,O);R(g,x-12,y-9.5,4,1,O);R(g,x-8,y-10,1,1,O);R(g,x-17,y-8,34,7.5,O);R(g,x-16.5,y-7.5,33,6.5,'#cbb583');schrift(g,TX.sack,x,y-8,8,'#2a170c')}}      // zwei Säcke vertreten sie
function seilMalen(g){if(!SEIL)return;var x0=CX-5,y0=CY,x1=WAAGE.x+5,y1=WAAGE.rolle+4,n=52,i;for(i=0;i<=n;i++){var u=i/n;R(g,Math.round((x0+(x1-x0)*u)*2)/2,Math.round((y0+(y1-y0)*u)*2)/2,2.2,2,O)}for(i=0;i<=n;i++){u=i/n;R(g,Math.round((x0+(x1-x0)*u)*2)/2,Math.round((y0+(y1-y0)*u)*2)/2+.5,2.2,1,(i+Math.floor(WI*12))%4<2?'#d8bf86':'#a48c5c')}}
var HOCH=0,DABEI=false,SEIL=false;

// ══════ Placida kommt ans Rad, wenn sie frei hat ══════
var PW=[[716,206],[776,238],[781,330],[781,450],[WAAGE.x,WAAGE.y-3]],PWEG=laenge(PW),PV=2.8,PDA=Math.ceil(PWEG/PV);
// Wann sie laut placida.js am Löffelregal steht: [von, bis] um T, sonst null (gleiche Zeiten wie szene() dort)
function frei(Z,T){var P=root.L4PLACIDA;if(!P)return null;var L=(Z.paare||[]).filter(function(p){return p.von!=null}).slice().sort(function(a,b){return a.von-b.von}),l=79,a=-1e9,b=1e9;for(var i=0;i<L.length;i++){var p=L[i],n=null,j;for(j=i+1;j<L.length&&!n;j++)if(!L[j].aus)n=L[j];var e=p.aus?p.von+40:P.plan(p,n).weg;if(T<p.von){b=p.von-12-l;break}a=e+45+l}return T>=a&&T<b?[a,b]:null}
function placidaOrt(Z,T,da){var f=da&&frei(Z,T);if(!f)return null;var d=tagVon(T)*TAG,a=Math.max(f[0]+20,d+10),b=Math.min(f[1]-10,d+TAG-10);if(b-a<2*PDA+200||T<a||T>=b)return null;
 var hin=(T-a)*PV,her=(b-T)*PV,s=Math.min(hin,her);if(s>=PWEG)return{da:1};var q=auf(PW,s);return{x:q.x,y:q.y,l:hin<=her?q.l:!q.l,h:'gehen',i:Math.floor((hin<=her?s:PWEG-s)/6)&7}}
function placidaSetzen(Z,T,L){DABEI=false;var P=root.L4PLACIDA,s=P&&P.stand().s;if(!s||s.wer!=='frei'||!s.pl||s.pl.h!=='stehen')return;var o=placidaOrt(Z,T,!!L.h);if(!o)return;
 if(o.da){DABEI=true;var ph=L.w==='rad'&&L.ph,h='stehen',i='ruhe';if(ph&&ph.satz){h='signal';i=Math.floor(T/6)&1}else if(ph&&ph.p&&T%330>300){h='loeffel';i=Math.floor(T/5)&3}o={x:WAAGE.x-(h==='loeffel'?4:0),y:WAAGE.y-3-HOCH,l:false,h:h,i:i}}
 s.pl=o;var f=K.figuren().filter(function(q){return q.id==='bt4-pl'})[0];if(f){f.x=Math.round(o.x);f.y=Math.round(o.y);f.fy=DABEI?WAAGE.y+.2:o.y}      /* auf der Waage zählt ihre Fußlinie am Boden, sonst läge sie oben hinter dem Gestell */reden(T,L)}
var REDE=0,LETZTR='',REDEN=[];
function reden(T,L){if(!DABEI||!K.zeige||RUHIG)return;var n=Math.floor(T/620);if(n===REDE||T%620<40)return;REDE=n;var k=L.w==='heim'||L.w==='hin'?'wechsel':L.w!=='rad'?'leer':L.ph.p?'pause':L.h.was,A=TX['s.'+k].filter(function(x){return REDEN.indexOf(x)<0});if(!A.length)A=TX['s.'+k];var s=A[Math.floor(Math.random()*A.length)];REDEN.push(s);if(REDEN.length>14)REDEN.shift();LETZTR=s;      // nur fürs Bild, kein Spielzufall
 K.zeige({x:WAAGE.x,y:WAAGE.y-HOCH-62},fuell(s,{name:L.h?L.h.name:''}),{ms:4200})}

// ══════ Takt ══════
var T=0,TZ=0,LA={w:'weg'},SPAR_AN=9.5,SPARUHR=0;
function speicher(){var P=root.L4PLACIDA;return(U.speicher()+(P&&P.speicher?P.speicher():0))/1048576}
function sparen(an){RS=an?1:2;M.spar=an?1:0;FEST.forEach(festMalen);tafelNeu();PUF.width=WB*RS;PUF.height=HB*RS;ALT='';for(var k in HUND)if(an){var q=HUND[k],c=q.c,n=U.leinwand(c.width/2,c.height/2),g=n.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(c,0,0,n.width,n.height);c.width=c.height=0;q.c=n;q.rs=1}      // zurück zur feinen Fassung: der Hund bleibt grob, bis sein Bild neu da ist
 K.neuZeichnen()}
function sichtbar(){var c=K.kamera&&K.kamera();if(!c)return true;var w=c.cw/2/c.z,h=c.ch/2/c.z;return X0-60<c.x+w&&X0+WB>c.x-w&&Y0-40<c.y+h&&FY+20>c.y-h}
function takt(dt){if(!K)return;ZEIT+=dt;if(BAU.length){BAU.shift()();if(!BAU.length)K.neuZeichnen()}var Z=zustand(),r=20*(Z.tempo||0),v=T;if(PROBE)T=Z.tick;else{T+=dt*r;if(!r||!(Math.abs(T-Z.tick)<=r*.7+10))T=Z.tick;if(!STAND||STAND.tag!==tagVon(Z.tick)){if(Date.now()-LETZT>1500)holen()}}
 var dT=Math.max(0,Math.min(12,T-v)),L=LA=lage(T),h=L.h,k,ks=h&&schl(h);
 if((SPARUHR-=dt)<=0&&PUF&&!BAU.length){SPARUHR=.03;var mb=speicher();if(RS===2&&mb>SPAR_AN)sparen(true);else if(RS===1&&mb+2.4<SPAR_AN&&(!root.L4PLACIDA||root.L4PLACIDA.speicher()<1.6e6)){SPARUHR=1;sparen(false)}}
 if(h&&L.w!=='weg')hundHolen(h);if(L.w==='heim'&&L.naechst&&L.rest<60&&RS===2)hundHolen(L.naechst);for(k in HUND)if(k!==ks&&!(L.naechst&&k===schl(L.naechst)&&L.rest<80))hundWeg(k);
 var ph=L.w==='rad'?L.ph:null,vt=ph?ph.v:0,ds=vt*dT;WI-=ds/RI;if(!ph)WI+=Math.sin(ZEIT*.9)*.0012;      // leer knarrt es ein wenig
 LAUF+=ph?Math.abs(ds)/(ph.a==='renn'?58:h.was==='weight'?24:40)*(ph.a==='steh'?0:1):0;HOCH=ph?ph.h:0;SEIL=!!(h&&h.was==='weight'&&L.w==='rad');staub(dT/20,L);
 placidaSetzen(Z,T,L);FIG.platte.fy=WAAGE.y;FIG.hund.x=-400;FIG.hund.fy=-400;if(L.w==='hin'||L.w==='heim'){FIG.hund.x=Math.round(L.x);FIG.hund.y=Math.round(L.y);FIG.hund.fy=L.y}
 if(FIG.rad){FIG.rad.fps=RUHIG?.0001:ph&&vt?15:8;if(!BAU.length&&PUF&&sichtbar()){var s=RUHIG?ks+L.w+!!HUND[ks]:Math.floor(ZEIT*FIG.rad.fps)+':'+RS;if(s!==ALT){ALT=s;setzen(L);FIG.rad._fi=-1}}}
 if((TZ-=dt)<=0){TZ=.5;tafelMalen()}}
var FIG={};
function gehend(g){var L=LA,H=L.h&&HUND[schl(L.h)];if(!H||L.w!=='hin'&&L.w!=='heim')return;g.save();var d=Math.min(L.weg,WEG-L.weg),tuer=L.w==='hin'?L.weg:WEG-L.weg,sprung=WEG-tuer;if(tuer<26)g.globalAlpha=Math.max(0,tuer/26);var x=Math.round(L.x),y=Math.round(L.y);if(sprung<16)y-=Math.round(Math.sin(sprung/16*Math.PI)*6);
 R(g,x-14,Math.round(L.y)-1,28,2,'rgba(0,0,0,.3)');hundMalen(g,H,'geh',Math.floor(L.weg/5),x,y,L.w==='hin'?L.l:L.l);g.restore()}
function anmelden(Kk){K=Kk;ZEIT=0;WI=0;LAUF=0;HUND={};STAUB=[];RS=2;ALT='';PUF=null;TAF=null;TAFS='';FIG={};FEST=[];REDE=0;SPARUHR=1;T=zustand().tick;bauen();gestell();dinge();
 FIG.rad=K.leben({id:'hr6-rad',rect:{x:X0,y:Y0,w:WB,h:HB},ebene:'sortiert',fy:FY,fps:8,male:function(g){if(PUF&&!BAU.length)g.drawImage(PUF,X0,Y0,WB,HB)}});
 FIG.hund=K.figur({id:'hr6-hund',x:-400,y:-400,fy:-400,bw:62,bh:76,male:gehend,tippen:karte});
 FIG.platte=K.figur({id:'hr6-platte',x:WAAGE.x,y:WAAGE.y,fy:WAAGE.y,bw:24,bh:WAAGE.y-WAAGE.rolle,male:platteMalen});FIG.seil=K.figur({id:'hr6-seil',x:(CX+WAAGE.x)/2,y:FY+4.6,fy:FY+4.6,bw:62,bh:FY-WAAGE.rolle+6,male:seilMalen});
 [[X0,FY-30,WB,34],[CX-R0-22,FY-6,28,14],[CX+R0-6,FY-6,28,14],[WAAGE.x-20,WAAGE.y-8,40,14],[964,492,32,12],[868,492,66,12],[936,522,50,12],[TAFEL.x+4,TAFEL.y+TAFEL.h-4,TAFEL.w-8,14]].forEach(function(q){K.gehkarte.setze({x:q[0],y:q[1],w:q[2],h:q[3]},2)});
 function ort(id,o,r){K.ort({id:'hr6-'+id,name:o.name,sub:o.sub,sign:o.sign,rect:r,platzhalter:false,tuer:{x:r.x+r.w/2,y:r.y+r.h+8}})}
 ort('rad',{name:TX.name,sub:TX.sub},{x:X0-6,y:Y0-42,w:WB+12,h:HB+44});var o=TX.orte;ort('klappe',o.klappe,{x:KLAPPE.x-26,y:104,w:52,h:48});ort('stein',o.stein,{x:962,y:464,w:36,h:42});ort('kiste',o.kiste,{x:868,y:468,w:68,h:38});ort('trog',o.trog,{x:936,y:510,w:50,h:26});ort('tafel',o.tafel,{x:TAFEL.x,y:TAFEL.y,w:TAFEL.w,h:TAFEL.h+10});ort('waage',o.waage,{x:WAAGE.x-22,y:392,w:44,h:70});
 U.takt(takt);if(!PROBE)holen();takt(0)}
function weg(){if(!K)return;K=null;FIG={};BAU=[];TEIL=null;PUF=null;TAF=null;HUND={};FEST=[];LA={w:'weg'};werkerAus()}

// ══════ Karte am Rad ══════
function kartEl(){return D.querySelector('#ludus4 .l4u .l4karte')}
function karte(){var k=kartEl();if(!k||!TX)return;var L=laeufer(),x=LA,h='<button class="l4zu" aria-label="Close">×</button><b>'+esc(TX.name)+'</b><br><span class="leise">'+esc(TX.sub)+'</span>';
 if(!L.length)h+='<p>'+esc(TX['karte.leer'])+'</p>';else h+='<p>'+esc(TX['karte.heute'])+'<br>'+L.map(function(q){return '· '+esc(t('karte.zeile',{name:q.name,was:t('ue.'+q.was),f:q.frische}))+' <span class="leise">'+esc(TX[x.h&&x.h.id===q.id&&x.w!=='weg'?'karte.jetzt':'karte.gleich'])+'</span>'}).join('<br>')+'</p>';
 k.className='l4karte';k.innerHTML=h;k.hidden=false;k.dataset.id='hr6-rad'}
root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{};if(K&&d.karte==='tiergrube'&&d.id==='hr6-rad'){e.preventDefault();karte()}});
root.addEventListener('ludus4u:zu',weg);root.addEventListener('ludus4u:auf',function(e){var id=e.detail&&e.detail.id;if(id!=='tiergrube')weg();if(id==='beastrium')holen()});

// ══════ Block auf der Tierkarte (beastrium.js ruft block und an) ══════
var WARTET=null,MELD={},WAHL={},FRIST=6000,FOK='';      // WAHL[Kennung] = 0 heute, 1 morgen
function neu(){if(K){tafelMalen();var k=kartEl();if(k&&!k.hidden&&k.dataset.id==='hr6-rad')karte()}if(root.L4BEAST&&root.L4BEAST.karteNeu)root.L4BEAST.karteNeu()}
function kennung(tier){return(tier.quelle==='zwinger'?'h:':'t:')+tier.id}
function quittung(m){if(!WARTET||!m||m.q!==WARTET.q)return;var w=WARTET;WARTET=null;root.clearTimeout(w.uhr);if(!m.ok)MELD[w.id]={t:t(TX['fehler.'+m.grund]?'fehler.'+m.grund:'fehler.off'),bis:Date.now()+6000}}
function befehl(id,tag,was){var k=kern();if(!k||WARTET)return;delete MELD[id];var q='hr6'+Date.now().toString(36)+'-'+(++NR);WARTET={q:q,id:id,uhr:root.setTimeout(function(){if(WARTET&&WARTET.q===q){WARTET=null;MELD[id]={t:TX['fehler.spaet'],bis:Date.now()+6000};neu()}},FRIST)};k.befehl('hrUebung',{q:q,id:id,tag:tag,was:was});neu();[600,2500].forEach(function(ms){root.setTimeout(function(){if(WARTET&&WARTET.q===q)holen()},ms)})}
function frischBalken(p){return '<div class="hr6b"><span>'+esc(TX.frische)+'</span><span class="hr6r" role="meter" aria-label="'+esc(TX.frische)+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+p+'"><i style="width:'+p+'%"></i></span><b>'+p+'%</b></div>'}
// Darf der Spieler heute noch etwas ändern? '' = ja
function heuteZu(e){var g=e.frei&&!e.frei.ok?e.frei.grund:'',p=(e.plan||[]).filter(function(q){return q.tag===e.tag})[0];if(e.fort&&p&&RAD[p.was])return 'gelaufen';if(g==='away')return 'heute.away';if(g==='busy'||e.fort)return p&&p.was==='race'?'gefahren':'heute.busy';return ''}
function block(tier){if(!TX||!tier||tier.art!=='hund'||!kern())return '';if(Date.now()-LETZT>4000)holen();var id=kennung(tier),S=STAND,e=S&&S.einzeln[id],h=S&&S.hunde.filter(function(x){return x.id===id})[0];if(!e||!h){if(Date.now()-LETZT>700)holen();return ''}stil();var a=D.activeElement;FOK=a&&a.getAttribute&&a.getAttribute('data-hr6')||'';
 if(WAHL.tag!==S.tag)WAHL={tag:S.tag};var zu=heuteZu(e),w=WAHL[id]==null?(zu?1:0):WAHL[id],tag=S.tag+w,p=(e.plan||[]).filter(function(q){return q.tag===tag})[0],was=p?p.was:'',reise=was==='road'||was==='race'||was==='home',sperre=w===0?zu:'',warte=WARTET&&WARTET.id===id,m=MELD[id],satz;if(m&&Date.now()>m.bis){delete MELD[id];m=null}
 satz=warte?TX.moment:m?m.t:sperre?t(sperre,{was:t('ue.'+was)}):reise?t('plan.'+was):was==='rest'?t('was.rest',{m:ZAHL.NACHT}):was?t('was.'+was,{h:ZAHL[was][0],n:ZAHL[was][1],l:ZAHL.LAUF}):w===0&&e.frei&&e.frei.grund==='hurt'?t('heute.hurt'):t('was.frei',{m:ZAHL.NACHT});if(was&&!reise&&!sperre&&!warte&&!m)satz+=' '+TX.nochmal;
 function tagK(i){return '<button type="button" class="knopf klein" data-hr6="tag'+i+'" aria-pressed="'+(w===i)+'">'+esc(TX[i?'morgen':'heute'])+'</button>'}
 var n=S.termin?S.termin.tag-S.tag:-1,H8=root.L4HUNDERENNEN,re=S.lauf&&(S.lauf.ids||[]).indexOf(id)>=0?TX['rennen.lauf']:n<0?TX['rennen.nie']:n<2?TX['rennen.'+n]:t('rennen.n',{n:n});
 return '<div class="hr6" data-hund="'+esc(id)+'" data-tag="'+tag+'"><b class="hr6t">'+esc(TX.schicken)+'</b>'+frischBalken(h.frische|0)+'<div class="hr6d" role="group" aria-label="'+esc(TX.schicken)+'">'+tagK(0)+tagK(1)+'</div><div class="hr6u">'+UE.map(function(u){return '<button type="button" class="knopf klein" data-hr6="'+u+'" aria-pressed="'+(was===u)+'"'+(sperre||reise||warte?' disabled':'')+'><span>'+esc(TX['ue.'+u])+'</span><small>'+esc(TX['kurz.'+u])+'</small></button>'}).join('')+'</div>'+
  '<p aria-live="polite">'+esc(satz)+'</p><div class="hr6z"><span>'+esc(re)+'</span>'+(H8&&H8.da&&H8.da()?'<button type="button" class="knopf klein" data-hr6="rat">'+esc(TX['rennen.knopf'])+'</button>':'')+'</div></div>'}
// Der Schalter fürs Kampftraining (tierfreigabe.js, BT5) nennt bei jedem gesperrten Hund die Jagd als Grund. Hält ihn heute der Rennplan ab, steht hier der wahre Grund
function lage5(html,tier){var S=STAND,e=TX&&html&&S&&tier.art==='hund'&&S.einzeln[kennung(tier)],p=e&&(e.plan||[]).filter(function(q){return q.tag===S.tag})[0],s=p&&(RAD[p.was]&&e.fort?TX['bt5.rad']:p.was==='rest'?TX['bt5.rest']:RAD[p.was]?'':TX['bt5.weg']);return s?html.replace(/(<p id="bt5Lage"[^>]*>)[^<]*/,function(a,b){return b+esc(s)}):html}
function an(k){var el=k&&k.querySelector('.hr6');if(!el)return;var id=el.getAttribute('data-hund'),tag=+el.getAttribute('data-tag');[].forEach.call(el.querySelectorAll('[data-hr6]'),function(b){var w=b.getAttribute('data-hr6');if(w===FOK&&!b.disabled)b.focus({preventScroll:true});
  b.onclick=function(){if(w==='rat'){root.L4HUNDERENNEN.auf({id:id});return}if(w==='tag0'||w==='tag1'){WAHL[id]=+w.slice(3);delete MELD[id];b.focus({preventScroll:true});neu();return}WAHL[id]=tag-(STAND?STAND.tag:tag);befehl(id,tag,b.getAttribute('aria-pressed')==='true'?'':w)}})}
function stil(){if(D.getElementById('hr6Css'))return;var c=D.createElement('style');c.id='hr6Css';c.textContent='#ludus4 .l4u .l4karte:has(.hr6){max-height:86%;box-sizing:border-box;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain}#ludus4 .hr6{margin:6px 0;padding:6px 0;border-top:1px dotted var(--rand);border-bottom:1px dotted var(--rand)}#ludus4 .bt5+.hr6{border-top:0;margin-top:0;padding-top:0}#ludus4 .hr6+.ce5{border-top:0;margin-top:0}#ludus4 .hr6 p{margin:4px 0}#ludus4 .hr6t{font-weight:normal;color:var(--blut)}'+
 '#ludus4 .hr6 .knopf{min-height:44px;margin:0}#ludus4 .hr6 .knopf:disabled{opacity:.6}#ludus4 .hr6 .knopf[aria-pressed=true]{background:var(--gut);color:#f6ecd0;opacity:1}#ludus4 .hr6 .knopf[aria-pressed=true] small{color:#f6ecd0}#ludus4 .hr6d{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin:4px 0}#ludus4 .hr6u{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}#ludus4 .hr6u .knopf{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2px 0;line-height:1;min-width:0;min-height:48px;font-size:18px;overflow:hidden}#ludus4 .hr6u small{font-size:16px;line-height:1;color:var(--tinte2);white-space:nowrap}'+
 '#ludus4 .hr6b{display:grid;grid-template-columns:72px 1fr 48px;gap:8px;align-items:center;margin:4px 0}#ludus4 .hr6b b{font-weight:normal;text-align:right}#ludus4 .hr6r{display:block;height:12px;background:var(--papier2);box-shadow:inset 0 0 0 2px var(--rand);padding:2px}#ludus4 .hr6r i{display:block;height:100%;background:#2f7fc0}#ludus4 .hr6z{display:flex;align-items:center;justify-content:space-between;gap:8px}#ludus4 .hr6z .knopf{flex:none}';D.head.appendChild(c)}
root.addEventListener('at3:rennstall',function(e){if(PROBE||!TX)return;quittung(e.detail&&e.detail.meld);if(K||root.L4U&&root.L4U.offen()==='beastrium')holen();else STAND=null});
root.addEventListener('at3:hunderennen',function(){if(!PROBE&&TX&&root.L4U&&root.L4U.offen()==='beastrium')holen()});

// ══════ Anschluss: nach Placida anmelden, damit ihr Takt vor diesem läuft ══════
function warten(){return new Promise(function(ok){var n=0;(function f(){G=root.L4TIERGRUBE;var P=root.L4PLACIDA;if(G&&(P||/[?&]bt4=0(?![0-9])/.test(Q)||n>120))return ok(P&&P.bereit);n++;root.setTimeout(f,100)})()})}
root.L4LAUFRAD={fort:fort,laeufer:laeufer,ausStand:ausStand,lage:lage,phase:phase,frei:frei,placidaOrt:placidaOrt,block:block,lage5:lage5,an:an,boden:boden,holen:holen,ZAHL:ZAHL,WECHSEL:WECHSEL,GEHT:GEHT,mess:M,text:function(k){return TX&&TX[k]},
 stand:function(){return{t:T,L:LA,hoch:HOCH,dabei:DABEI,winkel:WI,rs:RS,bilder:Object.keys(HUND),fertig:!BAU.length&&!!PUF,rede:LETZTR,daten:STAND}},speicher:function(){return K?speicher():0},probe:function(o){PROBE=o?Object.assign({tick:0,tempo:0,laeufer:[],paare:[]},o):null;if(K)tafelMalen();return PROBE},
 zeit:function(x,dt){if(PROBE)PROBE.tick=x;takt(dt||0)},
 bereit:root.fetch(BASIS+'../../sprache/laufrad-en.json'+VV).then(function(r){if(!r.ok)throw new Error('laufrad-en.json '+r.status);return r.json()}).then(function(j){TX=j;return warten()}).then(function(){U=root.L4U;G=root.L4TIERGRUBE;if(G&&U)return G.bereit.then(function(){G.anmelden('laufrad',anmelden)})}).catch(function(e){if(root.console)console.warn('HR6:',e)})};
})(typeof self!=='undefined'?self:this);
