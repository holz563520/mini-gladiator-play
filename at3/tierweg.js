// WAS DIE DATEI TUT: Wege der Tiere um Hindernisse (Phase NK, NK14b1, NAHANSICHT_FAHRPLAN.md). Reine Rechnung für den Tierkern (tierwelt-kern.js, tierwelt.js) und Tests in Node, nie auf dem Hauptkern.
// offen(x, y): darf das Tier auf dieses Feld? (ganze Felder; der Aufrufer rechnet Biom, Wasser, Häuser, Orte)
// strahl(): freie Bahn von A nach B mit Abstand BREIT zu jeder Wand · suche(): kürzester Weg in einem kleinen Fenster, geglättet zu wenigen Punkten; ist das Ziel zu, bis zum nächsten erreichbaren Feld
// flucht(): wohin, wenn der gerade Fluchtweg versperrt ist: das Feld in Reichweite, das am weitesten von der Gefahr wegführt, ohne an ihr vorbeizulaufen · nahes(): nächstes freies Feld.
// Kosten: nur wer vor einem Hindernis steht, rechnet (Fenster 49 × 49, höchstens 900 Felder, etwa 0,1 ms); auf freiem Feld läuft alles wie vorher.
(function(root){
'use strict';
var BREIT=.3, HALB=24, HOECHST=900, DX=[1,-1,0,0,1,1,-1,-1], DY=[0,0,1,-1,1,-1,1,-1], KO=[10,10,10,10,14,14,14,14];
// Freie Bahn? Mitte und beide Ränder, alle ¼ Felder, jedes Feld nur bei einem Wechsel gefragt
function strahl(x0,y0,x1,y1,offen,breit){var dx=x1-x0,dy=y1-y0,d=Math.sqrt(dx*dx+dy*dy);if(d<1e-6)return true;var b=breit==null?BREIT:breit,n=Math.ceil(d*4),nx=-dy/d*b,ny=dx/d*b;
 for(var s=-1;s<=1;s++){if(s&&!b)continue;var lx=1e9,ly=0;for(var i=0;i<=n;i++){var f=i/n,X=Math.floor(x0+dx*f+nx*s),Y=Math.floor(y0+dy*f+ny*s);if(X===lx&&Y===ly)continue;lx=X;ly=Y;if(!offen(X,Y))return false}}return true}
var SP=null;
function platz(n){if(SP&&SP.n>=n)return SP;SP={n:n,z:new Uint8Array(n),g:new Int32Array(n),v:new Int32Array(n),s:new Int32Array(n),h:new Int32Array(n*8+8),k:new Int32Array(n*8+8),st:0};return SP}
// Suche von (x0,y0) nach (x1,y1). o: {bx, by, bw, bh} Fenster (sonst HALB um den Start), hoechst, teuer(x, y) Aufschlag je Feld, flucht: [fx, fy, weit]. Ergebnis {pts:[x, y, …] ohne Start, voll} oder null (kein Stück näher)
function suche(x0,y0,x1,y1,offen,o){o=o||{};var sx=Math.floor(x0),sy=Math.floor(y0),zx=Math.floor(x1),zy=Math.floor(y1),bx=o.bx!=null?o.bx:sx-HALB,by=o.by!=null?o.by:sy-HALB,W=o.bw||2*HALB+1,H=o.bh||W,N=W*H,P=platz(N),st=++P.st,g=P.g,v=P.v,S=P.s,hk=P.h,hi=P.k,hn=0,Z=P.z,
  max=o.hoechst||HOECHST,F=o.flucht,teuer=o.teuer,z=0,best=-1,bw=1e15,q,i,k;
 // Z: 0 unbekannt, 1 offen, 2 zu, 3 offen neben Wand; gilt nur mit Stempel, darum Stempel und Zustand zusammen in S
 function zu(X,Y){if(X<bx||Y<by||X>=bx+W||Y>=by+H)return true;var q2=(Y-by)*W+X-bx;if(S[q2]!==st){S[q2]=st;g[q2]=1e9;v[q2]=-1;Z[q2]=offen(X,Y)?1:2}return Z[q2]===2}
 function heur(X,Y){if(F)return 0;var a=Math.abs(X-zx),b=Math.abs(Y-zy);return a>b?10*a+4*b:10*b+4*a}
 function rein(q2,w){var c=hn++;while(c){var p=(c-1)>>1;if(hk[p]<=w)break;hk[c]=hk[p];hi[c]=hi[p];c=p}hk[c]=w;hi[c]=q2}
 function raus(){var r=hi[0],w=hk[--hn],e=hi[hn],c=0;for(;;){var l=2*c+1;if(l>=hn)break;if(l+1<hn&&hk[l+1]<hk[l])l++;if(hk[l]>=w)break;hk[c]=hk[l];hi[c]=hi[l];c=l}hk[c]=w;hi[c]=e;return r}
 if(sx<bx||sy<by||sx>=bx+W||sy>=by+H)return null;zu(sx,sy);q=(sy-by)*W+sx-bx;Z[q]=1;g[q]=0;rein(q,heur(sx,sy));var start=q,h0=heur(sx,sy);
 while(hn&&z<max){q=raus();if(Z[q]&128)continue;Z[q]|=128;z++;var X=q%W+bx,Y=(q/W|0)+by,h;
  if(F){var ax=X+.5-F[0],ay=Y+.5-F[1];h=-Math.sqrt(ax*ax+ay*ay)*10+g[q]*.2;if(g[q]>F[2]*10)continue}else h=heur(X,Y);
  if(h<bw||(h===bw&&g[q]<g[best])){bw=h;best=q}if(!F&&X===zx&&Y===zy)break;
  for(k=0;k<8;k++){var nx=X+DX[k],ny=Y+DY[k];if(zu(nx,ny))continue;if(k>3&&(zu(X+DX[k],Y)||zu(X,Y+DY[k])))continue;var n2=(ny-by)*W+nx-bx;if(Z[n2]&128)continue;
   var w=g[q]+KO[k];for(i=0;i<4;i++)if(zu(nx+DX[i],ny+DY[i])){w+=5;break}if(teuer)w+=teuer(nx,ny);
   if(F){var u=nx+.5-F[0],t=ny+.5-F[1],e2=u*u+t*t;if(e2<9&&e2<ax*ax+ay*ay)w+=e2<4?60:25}      // nicht an der Gefahr vorbei
   if(w<g[n2]){g[n2]=w;v[n2]=q;rein(n2,w+heur(nx,ny))}}}
 if(best<0||best===start||(!F&&h0-bw<10&&!(bw===0)))return null;
 var R=[];for(q=best;q!==start&&q>=0;q=v[q])R.push(q%W+bx+.5,(q/W|0)+by+.5);var pts=[];for(i=R.length-2;i>=0;i-=2)pts.push(R[i],R[i+1]);
 return{pts:glatt(x0,y0,pts,offen,o.teuer),voll:!F&&bw===0,z:z,ko:g[best]}}
// Unnötige Zwischenpunkte weg: so weit wie möglich geradeaus (höchstens 24 Felder am Stück, damit die Prüfung klein bleibt)
function glatt(x,y,p,offen,teuer){var R=[],i=0,n=p.length/2,frei=teuer?function(X,Y){return offen(X,Y)&&!teuer(X,Y)}:offen;while(i<n){var b=i,lo=i+1,hi=Math.min(n-1,i+24);for(var k=hi;k>=lo;k=k-1-((k-lo)>>2)){if(strahl(x,y,p[k*2],p[k*2+1],frei)){b=k;break}}x=p[b*2];y=p[b*2+1];R.push(x,y);i=b+1}return R}
function flucht(x,y,fx,fy,weit,offen){return suche(x,y,x,y,offen,{flucht:[fx,fy,weit],hoechst:900})}
// Nächstes freies Feld (Mitte) in Ringen bis r, sonst null
function nahes(x,y,r,offen){var X=Math.floor(x),Y=Math.floor(y);if(offen(X,Y))return[x,y];for(var q=1;q<=r;q++){var b=null,bd=1e9;for(var i=-q;i<=q;i++)for(var s=0;s<4;s++){var a=s<2?i:s===2?q:-q,c=s<2?(s?q:-q):i,d=a*a+c*c;if(d<bd&&offen(X+a,Y+c)){bd=d;b=[X+a+.5,Y+c+.5]}}
  if(b){for(var q2=q+1;q2<=Math.min(r,Math.floor(Math.sqrt(bd)));q2++)for(i=-q2;i<=q2;i++)for(s=0;s<4;s++){a=s<2?i:s===2?q2:-q2;c=s<2?(s?q2:-q2):i;d=a*a+c*c;if(d<bd&&offen(X+a,Y+c)){bd=d;b=[X+a+.5,Y+c+.5]}}return b}}return null}
// Laufbahn der eigenen Meute (hatzzug.js lage: Luftlinie, Länge D Felder): wo die Linie durch ein Haus führt, außen herum. code(x, y) wie tiersperre.js, −1 unbekannt (zählt als frei). Start, Ziel und Dauer bleiben:
// Fortschritt s auf der Luftlinie → Punkt auf der Bahn. Ergebnis {D, p:[s, x, y, eng, …]} oder null (Linie frei). eng 1: hintereinander laufen, 0: im Rudel wie immer. x läuft ab x0 weiter (nicht um die Welt gelegt)
function bahn(x0,y0,dx,dy,code){var D=Math.sqrt(dx*dx+dy*dy);if(D<1)return null;var ux=dx/D,uy=dy/D,n=Math.ceil(D*2),L=[],i,o=null,ohne=0;
 function offen(X,Y){return code(X,Y)!==1}function teuer(X,Y){return code(X,Y)===2?6:0}function P(s){return[x0+ux*s,y0+uy*s]}function auf(s){return offen(Math.floor(x0+ux*s),Math.floor(y0+uy*s))}
 function eng(s){for(var k=-1;k<=1;k++)if(!offen(Math.floor(x0+ux*s-uy*k),Math.floor(y0+uy*s+ux*k)))return true;return false}
 for(i=0;i<=n;i++){var s=Math.min(D,i/2);if(!eng(s))continue;if(o&&s-o[1]<9&&!(s-o[0]>110&&auf(s)))o[1]=s;else L.push(o=[s,s])}
 if(!L.length)return null;var R=[],vor=0;
 for(i=0;i<L.length;i++){var a=Math.max(vor,L[i][0]-4),b=Math.min(i+1<L.length?Math.max(L[i][1],(L[i][1]+L[i+1][0])/2):D,L[i][1]+4);while(a>vor&&!auf(a))a=Math.max(vor,a-.5);while(b<D&&!auf(b))b=Math.min(D,b+.5);
  var A=P(a),B=P(b),A2=nahes(A[0],A[1],20,offen)||A,B2=nahes(B[0],B[1],20,offen)||B,r=null;
  for(var q=24;q<=96&&!(r&&r.voll);q*=2){var bx=Math.floor(Math.min(A2[0],B2[0]))-q,by=Math.floor(Math.min(A2[1],B2[1]))-q,bw=Math.ceil(Math.abs(A2[0]-B2[0]))+2*q+2,bh=Math.ceil(Math.abs(A2[1]-B2[1]))+2*q+2;r=suche(A2[0],A2[1],B2[0],B2[1],offen,{bx:bx,by:by,bw:bw,bh:bh,hoechst:60000,teuer:teuer})}
  if(!r&&(A2[0]!==B2[0]||A2[1]!==B2[1])){ohne++;vor=b;continue}
  var p=[A2[0],A2[1]].concat(r?r.pts:[]),S=[0],k,g=0;if(r&&r.voll){p.push(B2[0],B2[1])}for(k=2;k<p.length;k+=2){g+=Math.hypot(p[k]-p[k-2],p[k+1]-p[k-1]);S.push(g)}
  // Übergang zwischen Rudel und Reihe auf den ersten und letzten 3 Feldern, außer an Start und Ziel (dort steht das Haus gleich daneben)
  var e0=a<=0||R.length&&vor===a&&R[R.length-1],e1=b>=D,V=[];for(k=0;k<S.length;k++)V.push([S[k],p[2*k],p[2*k+1]]);
  function dazu(w){if(w<=0||w>=g)return;for(var k2=1;k2<V.length;k2++)if(V[k2][0]>w){var u=V[k2-1],v2=V[k2],f=(w-u[0])/(v2[0]-u[0]);V.splice(k2,0,[w,u[1]+(v2[1]-u[1])*f,u[2]+(v2[2]-u[2])*f]);return}}
  dazu(Math.min(3,g/2));dazu(Math.max(g-3,g/2));
  V.forEach(function(v3){var en=e0?1:Math.min(1,v3[0]/Math.min(3,g/2||1)),em=e1?1:Math.min(1,(g-v3[0])/Math.min(3,g/2||1));R.push(a+(b-a)*(g?v3[0]/g:0),v3[1],v3[2],Math.min(en,em))});vor=b}
 return R.length?{D:D,p:R,ohne:ohne}:null}
var R={bahn:bahn,strahl:strahl,suche:suche,flucht:flucht,nahes:nahes,BREIT:BREIT,HALB:HALB};
if(typeof module!=='undefined'&&module.exports)module.exports=R;else root.AT3TIERWEG=R;
})(typeof self!=='undefined'?self:this);
