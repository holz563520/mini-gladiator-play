// WAS DIE DATEI TUT: Gladiatoren am Annähtisch im neuen Pixelstil (MEDICUS_FAHRPLAN.md, KH6d): self.AT3LIEGENEU, läuft im Kampfkern (KK.liegebild mit wunsch.neu, erst beim ersten Auftrag geladen).
// Körper aus dem Teilekern (dist/figur/teile.js, PK Fassung B), runder Kopf aus arena.js (KR) mit Narben und Wunden, Punkt für Punkt. Ein Bildpunkt = ein Figurenpunkt, MASS 0,6 Weltpunkte, wie Valeria. arena.js bleibt unberührt.
// · liegt(M, {id, g, glied}) → wie liegebild.js {bild, cw, ch, ax, ay, n, k, ms, glied}, dazu m (MASS), kopf [x, y], cut {Teil: [x, y]} und wz {Teil: Winkel des angesetzten Glieds}, alles in Weltpunkten um den Anker. 0–1 schläft, 2–4 schreit; das Glied unterm Messer (glied) bleibt dabei still.
//   Der Mann wird im Stehen gebaut (Winkel 45, wie im Spiel) und um genau 90 Grad gelegt: Punkte bleiben Punkte, Gesicht und Zehen zeigen zur Decke. glied = Wurzel (lfa …): das Stück senkrecht, Schnittstelle bei ax, ay.
// · geht(M, {id, g}) → Streifen für L4U.figur: Spalten 0–7 gehen, 8 steht, Zeile 0 nach rechts, 1 nach links, in der Tunika seiner Farbe; k = MASS.
// Größe in cm geht in Beine und Rumpf (ganze Punkte), nie ins Raster. Stümpfe mit Verband oder blutig, Narben und offene Wunden je Körperteil. Verbraucht keinen Spielzufall. Werkzeug tools/kh6d-figuren.cjs, Test tests/at3-kh6d.cjs.
(function(G){
'use strict';
var MASS=.6,NACH=12,KB=44,KH=64,KX=21,KY=28,ARM=['s','ua','fa','h'],BEIN=['t','sh','f'],LAUFNR=0;
var VERB=['#f0e4c3','#d8cdaa','#a89a76','#965346'],WUND=['#d8574c','#994436','#71302d','#3d2523','#dac9a8'];
function zahl(c){var n=parseInt(c.slice(1,7),16);return(255<<24|(n&255)<<16|(n>>8&255)<<8|n>>16)>>>0}
function cl(v,a,b){return v<a?a:v>b?b:v}
function P(x,y){return{x:x,y:y}}
function flaeche(w,h){return new G.OffscreenCanvas(w,h)}
// Maße wie armBuild und torsoStatur in arena.js (dort nicht herausgegeben)
function statur(g){var st=g.armStrength!=null?g.armStrength:g.stats&&g.stats.strength!=null?g.stats.strength:40,mk0=cl((st-35)/33,0,1)+cl((st-70)/30,0,1)*.12,thin=1-.45*cl((35-st)/25,0,1),s2=Math.round(st/2)*2,fat=Math.round(cl(((g.fat!=null?g.fat:16)-12)/14,0,1)*8)/8,
  mk=Math.min(1,cl((s2-35)/33,0,1)+cl((s2-70)/30,0,1)*.12)*.8+cl((s2-62)/36,0,1)*.45,sh=(10.8+2*mk)*(.84+.16*thin),rib=(9.8+1.9*mk)*(.86+.14*thin)+fat*.8,taille=(7.1+mk*.1)*(.88+.12*thin)+fat*3.6,hip=8.2+fat*.7;
 return{mk0:mk0+cl((s2-66)/29,0,1)*.42,bk:mk0,thin:thin,S:{mk:mk,sh:sh,rib:rib,waist:taille,hip:hip,fat:fat,duenn:cl((1-thin)/.45,0,1),bel:fat*1.6,schub:cl((sh-11.27)*.85,-1,1.7),w:[4.2+mk*1.3,6.6+mk*2.6,sh-.5,sh,rib+.5*mk,rib-1.3-.4*mk+fat*1.2,taille,hip-.2,hip]}}}

// ── Kopf ── der echte runde Kopf aus arena.js. koepfeRundStat.probe gibt die Punkte 1:1 heraus; Wunden, Narben und Verbände werden danach auf dem vierfach gemalten Bild abgelesen.
// mi: ruhe, zu (Augen zu), schrei, weh. → Uint32Array KB × KH, Kopfmitte bei KX, KY
function kopf(M,g0,mi){var g=JSON.parse(JSON.stringify(g0)),ap=g.appearance,St=M.koepfeRundStat,alt=M.koepfeRund,pr=St&&St.probe,D=null,B=null,S=4,c=flaeche(240,480),k=c.getContext('2d',{willReadFrequently:true}),nr=++LAUFNR,h=ap.hair||'#4a3424';
 // jede Anfrage ein eigener, für das Auge gleicher Haarton: so malt arena.js den Kopf wirklich und nimmt keinen gemerkten
 h='#'+((1<<24)|(parseInt(h.slice(1,7),16)&0xf8f8f8)|((nr&7)<<16)|((nr>>3&7)<<8)|(nr>>6&7)).toString(16).slice(1);ap.hair=h;
 g.height=180/1.14;g.weight=63;delete g.stature;delete g.statureWide;g.equipment={weapon:null,secondary:null,shield:null,armor:{}};g.enemyGear={weapon:null,secondary:null,shield:null,armor:{}};g.faceFlayed=g.faceFlayed||false;
 var pk=new Proxy(k,{get:function(t,p){if(p==='drawImage')return function(b){if(D&&!B&&arguments.length===5){var T=t.getTransform(),x0=KB,y0=KH;for(var i=3,n=0;i<D.length;i+=4,n++)if(D[i]){if(n%KB<x0)x0=n%KB;if((n/KB|0)<y0)y0=n/KB|0}
   var hx=arguments[1]-(x0-1-KX),hy=arguments[2]-(y0-1-KY);B={x:T.a*hx+T.c*hy+T.e,y:T.b*hx+T.d*hy+T.f,s:T.a};t.save();t.setTransform(1,0,0,1,0,0);t.clearRect(0,0,240,480);t.restore()}return t.drawImage.apply(t,arguments)};var v=t[p];return typeof v==='function'?v.bind(t):v},set:function(t,p,v){t[p]=v;return true}});
 try{M.koepfeRund=true;St.probe=function(d){D=new Uint8ClampedArray(d)};k.setTransform(S/.6,0,0,S/.6,120,420);
  M.renderLudusActors(pk,[{id:'kh6d-kopf-'+nr,g:g,team:0,x:0,y:0,a:0,phase:0,state:'idle',energy:100,ammo:0,index:0,baseX:0,baseY:0,moveSpeed:0,cool:0,unarmored:true,noNav:true,seed:.3,eyesClosed:mi==='zu',shoutTimer:mi==='schrei'?1:0,facePain:mi==='weh'?1:0,dressings:{},bloodMarks:{},embedded:[],hit:0,stagger:0,fallTimer:0}])}
 finally{M.koepfeRund=alt;if(St)St.probe=pr}
 var aus=new Uint32Array(KB*KH),I=B&&k.getImageData(0,0,240,480).data;if(!D)return aus;
 for(var y=0,i=0;y<KH;y++)for(var x=0;x<KB;x++,i++){var o=i*4;if(D[o+3]<128)continue;var r=D[o],q=D[o+1],b=D[o+2];
  if(I&&y-KY<=8){var X=Math.floor(B.x+(x-KX+.5)*B.s),Y=Math.floor(B.y+(y-KY+.5)*Math.abs(B.s)),j=(Y*240+X)*4;if(X>=0&&Y>=0&&X<240&&Y<480&&I[j+3]>250){r=I[j];q=I[j+1];b=I[j+2]}}aus[i]=(255<<24|b<<16|q<<8|r)>>>0}
 return aus}

// ── Eine Figur im Stehen ── o: {nackt, arm:{l,r: Hand gegen die Schulter}, knie, fuss:{l,r}, kopf: [dx, dy], bild: Kopfpunkte, atem, tilt}
// → {px (B × H des Teilekerns), F, wo (Lage je Punkt), punkte: Gelenke}
function figur(M,g,o){var T=M.figurTeile,B=T.B,OX=T.OX,OY=T.OY,Q=statur(g),S=Q.S,b=g.body,ap=g.appearance,lang=Math.round(cl(((g.height||180)/180-1)*80,-11,11)),lb=Math.round(lang*.55),lr=Math.round(lang*.3),la=1+lang/100;if(o.atem){S=Object.assign({},S,{w:S.w.map(function(v,i){return v+(i>1&&i<5?o.atem:0)})})}
 var a={g:g,a:0,koerperDreh:45,unarmored:!!o.nackt,state:o.geht?'move':'idle',moveSpeed:o.geht?40:0,seed:0},F=T.figur(a,M),chest=P(o.vor||0,-48-lr),pelvis=P(0,-27),hk=o.kopf||[0,0],head=P(chest.x+1+hk[0],chest.y-15+hk[1]),weg=function(k){return!b[k]||b[k].missing},J={},aus=[];
 ['l','r'].forEach(function(s){if(weg(s+'t'))return;var v=s==='r'?-1:1,hip=P(pelvis.x-4*v,-25),kn=o.knie[s],fu=o.fuss[s];
  // der Kern dreht die Beine selbst mit (45 Grad = quer verkehrt): Angaben sind Bildpunkte gegen die Hüfte im Bild
  var hx=pelvis.x+4*v;F.bein({a:a,g:g,side:s,hip:hip,knee:P(hip.x+kn[0],kn[1]+lb*.5),foot:P(hip.x+fu[0],fu[1]+lb),tilt:o.tilt?o.tilt[s]||0:0,pivot:0,back:false,skin:ap.skin,skinShade:ap.shade,mk:Q.bk,thin:Q.thin,unten:!weg(s+'sh'),fuss:!weg(s+'sh')&&!weg(s+'f'),rt:null,rsh:null,rf:null});
  J['h'+s]=P(hx,-25)});
 F.spuelen();
 var W={r:F.schulter('r',P(chest.x+9+S.schub,chest.y+1),chest),l:F.schulter('l',P(chest.x-9-S.schub,chest.y+1),chest)},H={};['l','r'].forEach(function(s){H[s]=P(W[s].x+o.arm[s][0],W[s].y+o.arm[s][1]*la)});F.wurzel=W;F.hand={main:H.r,off:H.l};
 function arm(s){if(weg(s+'s')||weg(s+'ua')){aus.push([s,'s',W[s]]);return}var r=W[s],h=H[s],e=T.knick(r,h,14*la),ux=e.x-r.x,uy=e.y-r.y,fx=h.x-e.x,fy=h.y-e.y,cs=(ux*fx+uy*fy)/((Math.hypot(ux,uy)*Math.hypot(fx,fy))||1),un=!weg(s+'fa');
  F.arm({a:a,g:g,side:s,root:r,elbow:e,target:h,far:false,back:false,oben:true,unten:un,hand:un&&!weg(s+'h'),skin:ap.skin,skinShade:ap.shade,mk:Q.mk0,thin:Q.thin,flex:un?cl((1-cs)/1.3,0,1):0,tuch:o.nackt?null:ap.cloth||'#55938e',S:S,chest:chest,pelvis:pelvis,panzer:null,rs:null,rua:null,rfa:null})}
 var fern=F.rFern()?'r':'l',nah=fern==='r'?'l':'r';arm(fern);F.rumpf({a:a,g:g,back:false,chest:chest,pelvis:pelvis,head:head,skin:ap.skin,skinShade:ap.shade,cloth:ap.cloth||'#55938e',hals:!weg('neck'),it:null,S:S});arm(nah);F.fertig();
 var wo=new Int8Array(T.B*T.H).fill(-1),E=T.zusammensetzen(F,function(L){for(var i=0;i<L.punkte.length;i++)wo[L.punkte[i]]=L.ebene}),px=E.px,N=F.gelenke;
 function setze(x,y,c,nur){x=Math.round(x);y=Math.round(y);var i=(y+OY)*B+x+OX;if(wo[i]>=0&&(nur==null||wo[i]===nur))px[i]=zahl(c)}
 function lage(name,s){for(var i=0;i<F.lagen.length;i++)if(F.lagen[i].name===name&&F.lagen[i].seite===s)return i;return-1}
 // Stümpfe: die letzten fünf Punkte vor der Schnittstelle, Verband in Wickeln oder rohes Fleisch mit Knochen
 function stumpf(p,q,L){var dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||1,ex=dx/l,ey=dy/l,vb=g.stump==='bandaged';for(var y=-9;y<=9;y++)for(var x=-9;x<=9;x++){var X=Math.round(q.x)+x,Y=Math.round(q.y)+y,u=(X-q.x)*ex+(Y-q.y)*ey,s=(X-q.x)*-ey+(Y-q.y)*ex;if(u<(vb?-6:-2)||u>7)continue;setze(X,Y,vb?(Math.round(u+s*.4+20)%3===0?VERB[2]:s>1.5?VERB[0]:VERB[1]):Math.abs(s)<1.2&&u>-1?WUND[4]:u<-1?WUND[2]:WUND[1],L)}if(vb){setze(q.x,q.y,VERB[3],L);setze(q.x+1,q.y,VERB[3],L);setze(q.x,q.y-1,'#b2705b',L)}}
 var ru=lage('rumpf',null);aus.forEach(function(q){var r=q[2],vb=g.stump==='bandaged',v=r.x<0?1:-1;for(var y=-5;y<=5;y++)for(var x=-6;x<=6;x++)if(x*x+y*y<30)setze(r.x+x+v*2,r.y+3+y,vb?((x*v+y+30)%3===0?VERB[2]:VERB[1]):x*x+y*y<6?WUND[4]:WUND[1],ru)});
 ['L','R'].forEach(function(s){var k=s.toLowerCase(),A=lage('arm',k),C=lage('bein',k);if(A>=0){if(weg(k+'fa'))stumpf(N['schulter'+s],N['ellbogen'+s],A);else if(weg(k+'h'))stumpf(N['ellbogen'+s],N['hand'+s],A)}if(C>=0){if(weg(k+'sh'))stumpf(N['huefte'+s],N['knie'+s],C);else if(weg(k+'f'))stumpf(N['knie'+s],N['fuss'+s],C)}else{var h=J['h'+k]||P(k==='r'?-4:4,-25);stumpf(P(h.x,h.y-6),P(h.x,h.y+2),ru)}
 // Narben und offene Wunden, dieselben Muster wie figureSurface
  function mal(teil,p,q,L){var d=b[teil];if(!d||d.missing||L<0)return;var x=(p.x+q.x)/2,y=(p.y+q.y)/2;flecken(teil,d,x,y,L)}
  mal(k+'ua',N['schulter'+s],N['ellbogen'+s]||P(0,0),A);mal(k+'fa',N['ellbogen'+s]||P(0,0),N['hand'+s]||P(0,0),A);mal(k+'t',N['huefte'+s]||P(0,0),N['knie'+s]||P(0,0),C);mal(k+'sh',N['knie'+s]||P(0,0),N['fuss'+s]||P(0,0),C)});
 function flecken(teil,d,x,y,L){var narbe=(g.scars||[]).some(function(n){return n.part===teil}),wund=d.hp<90&&d.wounds&&d.wounds.length,typ=String(wund&&d.wounds[0].type||'').toLowerCase();if(!o.nackt&&/^(chest|belly|[lr](t|ua))$/.test(teil))return;
  if(wund||d.bleed>0){if(/prell|stump|quetsch/.test(typ)){for(var i=0;i<9;i++)setze(x-1+i%3,y-1+(i/3|0),i%4?'#93646a':'#71505a',L)}else{setze(x-1,y-2,WUND[3],L);setze(x-1,y-1,WUND[3],L);setze(x,y,WUND[3],L);setze(x,y+1,WUND[3],L);setze(x+1,y,WUND[1],L);setze(x,y-1,WUND[1],L);if(d.bleed>0){setze(x,y+2,WUND[1],L);setze(x,y+3,WUND[1],L)}}}
  else if(narbe){var h=ap.shade;setze(x-1,y-3,h,L);setze(x-1,y-2,h,L);setze(x,y-1,'#dda997',L);setze(x,y,'#dda997',L);setze(x,y+1,h,L);setze(x-1,y,h,L);setze(x+1,y,h,L)}}
 flecken('chest',b.chest||{},chest.x+3,chest.y+4,ru);flecken('belly',b.belly||{},pelvis.x+2,-36,ru);
 if(o.bild&&!weg('head'))for(var y=0,i=0;y<KH;y++)for(var x=0;x<KB;x++,i++)if(o.bild[i]){var X=x-KX+Math.round(head.x),Y=y-KY+Math.round(head.y);px[(Y+OY)*B+X+OX]=o.bild[i]}
 // ein Arm, der vor den Kopf greift, liegt darüber
 if(o.armVorn)F.lagen.forEach(function(L){if(L.name!=='arm'||L.seite!==nah)return;for(var i=0;i<L.rand.length;i++)if(wo[L.rand[i]]!==L.ebene)px[L.rand[i]]=zahl('#33372b');for(i=0;i<L.punkte.length;i++)px[L.punkte[i]]=zahl(L.farben[L.nr[i]])});
 return{px:px,F:F,wo:wo,W:W,head:head}}

// Bilder nebeneinander, auf den gemeinsamen Kasten beschnitten; male(px, x, y) → Farbe. schatten = Auflageschatten unten
function blatt(L,w,h,ax,ay,schatten){var x0=w,y0=h,x1=-1,y1=-1,n=L.length;L.forEach(function(p){for(var y=0,i=0;y<h;y++)for(var x=0;x<w;x++,i++)if(p[i]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}});if(x1<0){x0=ax;x1=ax;y0=ay;y1=ay}if(schatten)y1=Math.min(h-1,y1+3);var W=x1-x0+1,H=y1-y0+1,c=flaeche(W*n,H),k=c.getContext('2d'),I=k.createImageData(W*n,H),U=new Uint32Array(I.data.buffer),sw=(115<<24)>>>0;
 L.forEach(function(p,q){for(var y=0;y<H;y++)for(var x=0;x<W;x++){var i=(y+y0)*w+x+x0,v=p[i];if(!v&&schatten&&(p[i-w]||p[i-2*w]||p[i-3*w]))v=sw;if(v)U[y*W*n+q*W+x]=v}});k.putImageData(I,0,0);return{bild:c.transferToImageBitmap(),cw:W,ch:H,ax:ax-x0,ay:ay-y0,n:n}}
// Um 90 Grad legen: (x, y) → (y, −x). Kopf nach links, Blick zur Decke
var LW=140,LH=110,LX=92,LY=55;
function legen(M,px){var T=M.figurTeile,aus=new Uint32Array(LW*LH);for(var y=0,i=0;y<T.H;y++)for(var x=0;x<T.B;x++,i++)if(px[i]){var X=y-T.OY+NACH+LX,Y=-(x-T.OX)+LY;if(X>=0&&Y>=0&&X<LW&&Y<LH)aus[Y*LW+X]=px[i]}return aus}
function lieg(p){return[(p.y+NACH)*MASS,-p.x*MASS]}
var RUHE={arm:{r:[-9,25.7],l:[15,23]},knie:{r:[-2,-13],l:[1,-13]},fuss:{r:[-4,-1],l:[3,-1]}};
// Schreien: drei Bilder, Arme schlagen, Beine strampeln
var WEH=[{arm:{r:[-9,-20],l:[10,-14]},knie:{r:[-5,-14],l:[9,-15]},fuss:{r:[-9,-3],l:[3,-5]},kopf:[1,-1]},{arm:{r:[-14,-6],l:[9,-21]},knie:{r:[-1,-13],l:[4,-13]},fuss:{r:[-3,0],l:[9,-1]},kopf:[-1,0]},{arm:{r:[-10,17],l:[14,-4]},knie:{r:[-6,-15],l:[8,-14]},fuss:{r:[-2,-5],l:[12,-3]},kopf:[1,1]}];
function misch(a,w){if(!w)return a;var s=w[0],n=Object.assign({},a,{arm:Object.assign({},a.arm),knie:Object.assign({},a.knie),fuss:Object.assign({},a.fuss)});if(/^(t|sh|f)$/.test(w.slice(1))){n.knie[s]=RUHE.knie[s];n.fuss[s]=RUHE.fuss[s]}else n.arm[s]=RUHE.arm[s];return n}
function klon(g){var c=JSON.parse(JSON.stringify(g));c.equipment={weapon:null,secondary:null,shield:null,armor:{}};c.enemyGear={weapon:null,secondary:null,shield:null,armor:{}};return c}
function heil(g){for(var k in g.body)if(g.body[k])g.body[k].missing=false;return g}
function gelenk(F,w){var s=w[0].toUpperCase(),t=w.slice(1),N=F.gelenke;return N[{s:'schulter',ua:'schulter',fa:'ellbogen',h:'hand',t:'huefte',sh:'knie',f:'fuss'}[t]+s]}
function zwei(M,fn){var rng=M.s.rng,mr=Math.random,s=7,t0=(G.performance||Date).now();try{Math.random=function(){s=(s*16807)%2147483647;return s/2147483647};var r=fn();r.ms=(G.performance||Date).now()-t0;return r}finally{Math.random=mr;M.s.rng=rng}}
// Das Stück allein: senkrecht hängend gebaut, nur die Punkte jenseits des Schnitts, eigener Umriss, oben die rote Schnittkante
function stueck(M,g0,w){var g=heil(klon(g0)),s=w[0],bein=/^(t|sh|f)$/.test(w.slice(1)),T=M.figurTeile,gerade={arm:{r:[0,27.9],l:[0,27.9]},knie:{r:[0,-13],l:[0,-13]},fuss:{r:[0,-1],l:[0,-1]},nackt:true},f=figur(M,g,gerade),L=f.F.lagen.filter(function(q){return q.name===(bein?'bein':'arm')&&q.seite===s})[0],B=T.B,H=T.H,p=new Uint32Array(B*H),q=gelenk(f.F,w),cy=Math.round(q.y)+(w.slice(1)==='h'?-3:w.slice(1)==='f'?-3:/^(s|ua)$/.test(w.slice(1))?2:0),i,x,y;
 for(i=0;i<L.punkte.length;i++)if((L.punkte[i]/B|0)-T.OY>=cy)p[L.punkte[i]]=zahl(L.farben[L.nr[i]]);
 for(y=cy+T.OY;y<cy+T.OY+2;y++)for(x=0;x<B;x++)if(p[y*B+x])p[y*B+x]=zahl(y===cy+T.OY?WUND[1]:WUND[0]);var mx=Math.round(q.x)+T.OX;for(x=mx-1;x<=mx;x++)if(p[(cy+T.OY)*B+x])p[(cy+T.OY)*B+x]=p[(cy+T.OY+1)*B+x]=zahl(WUND[4]);
 var r=new Uint32Array(p),u=zahl('#33372b');for(i=B;i<B*H-B;i++)if(!p[i]&&(p[i-1]||p[i+1]||p[i-B]||p[i+B]))r[i]=u;var b=blatt([r],B,H,mx,cy+T.OY);return{bild:b.bild,w:b.cw,h:b.ch,ax:b.ax,ay:b.ay}}
function liegt(M,w){return zwei(M,function(){var g=klon(w.g),zu=kopf(M,g,'zu'),sch=kopf(M,g,'schrei'),weh=kopf(M,g,'weh'),L=[],f0,f;
 for(var i=0;i<5;i++){var h=i<2?Object.assign({},RUHE,{bild:zu,atem:i?.5:0,kopf:[0,i?-1:0]}):Object.assign({},misch(WEH[i-2],w.glied),{bild:i===3?weh:sch});h.nackt=true;f=figur(M,g,h);if(!i)f0=f;L.push(legen(M,f.px))}
 var r=blatt(L,LW,LH,LX,LY,true),voll=figur(M,heil(klon(w.g)),Object.assign({nackt:true},RUHE)),cut={},wz={};
 ['l','r'].forEach(function(s){ARM.concat(BEIN).forEach(function(t){var k=s+t,p=gelenk(voll.F,k),N=voll.F.gelenke,S=s.toUpperCase(),e=/^(t|sh|f)$/.test(t)?N['fuss'+S]:N['hand'+S],v=t==='h'||t==='f'?N[(t==='h'?'ellbogen':'knie')+S]:p,a=lieg(p);if(t==='h'||t==='f'||t==='s'||t==='ua'){var d=t==='h'||t==='f'?-3:2,l=Math.hypot(e.x-v.x,e.y-v.y)||1;a=lieg(P(p.x+(e.x-v.x)/l*d,p.y+(e.y-v.y)/l*d))}cut[k]=a;var A=lieg(v),E=lieg(e);wz[k]=Math.atan2(-(E[0]-A[0]),E[1]-A[1])})});
 r.m=MASS;r.k=1;r.kopf=lieg(f0.head);r.cut=cut;r.wz=wz;if(w.glied)r.glied=stueck(M,w.g,w.glied);return r})}
// Gehen: acht Bilder, Arme gegen die Beine, Füße heben und setzen auf
function geht(M,w){return zwei(M,function(){var g=klon(w.g),kp=kopf(M,g,'ruhe'),T=M.figurTeile,L=[[],[]],i;
 for(i=0;i<9;i++){var o={bild:kp,geht:i<8,arm:{},knie:{},fuss:{},tilt:{}},v=i/8*2*Math.PI,steht=i===8;['l','r'].forEach(function(s,n){var q=v+n*Math.PI,x=steht?0:Math.sin(q)*8,h=steht?0:Math.max(0,Math.cos(q))*4.5;o.fuss[s]=[x,-1-h];o.knie[s]=[x*.45+(steht?0:1.5+h*.7),-13-h*.55];o.tilt[s]=steht?0:h>.5?.25:x>5?-.2:0;o.arm[s]=steht?[s==='r'?1:3,26]:[-Math.sin(q)*9+2,24.5]});o.kopf=[0,steht?0:Math.round(Math.abs(Math.cos(v))-.5)];
  var p=figur(M,g,o).px,m=new Uint32Array(T.B*T.H);for(var y=0;y<T.H;y++)for(var x=0;x<T.B;x++)m[y*T.B+x]=p[y*T.B+(2*T.OX-1-x)]||0;L[0].push(p);L[1].push(m)}
 var alle=blatt(L[0].concat(L[1]),T.B,T.H,T.OX,T.OY),c=flaeche(alle.cw*9,alle.ch*2),k=c.getContext('2d');k.drawImage(alle.bild,0,0);k.drawImage(alle.bild,alle.cw*9,0,alle.cw*9,alle.ch,0,alle.ch,alle.cw*9,alle.ch);alle.bild.close();return{bild:c.transferToImageBitmap(),cw:alle.cw,ch:alle.ch,ax:alle.ax,ay:alle.ay,n:9,k:MASS}})}
G.AT3LIEGENEU={liegt:liegt,geht:geht,MASS:MASS};
})(typeof self!=='undefined'?self:globalThis);
