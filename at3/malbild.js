// WAS DIE DATEI TUT: Die Bilder der Maler am Markt (AT3 Schritt ML2, MALER_FAHRPLAN.md). Macht aus den Angaben eines Bildes (wen, look, wunsch, guete 1–100, seed) ein Gemälde: bei Güte 1 wie von
// einem Kind, stufenlos besser bis zum Meisterwerk, mit schwarzem Humor je Stufe. Gleiche Angaben = Punkt für Punkt dasselbe Bild. Nichts wird gespeichert, kein Spielzufall, nichts je Tick.
// Zwei Teile in einer Datei: titel(bild) und pixel(o) gehen überall (auch Node), male(o) braucht den Kampfkern (Hintergrund) und liefert {img, w, h}: klein 20 × 26, groß 160 × 208.
// Aufbau: alles wird in einen eigenen Bildpuffer gerechnet (kein Canvas, darum auf jedem Gerät gleich). Pixelstil (Thomas 22.12.2026): harte Punkte, Farbstufen statt Verläufe, je Bild höchstens 64 Farben. Szene (Strichzeichner aus den Merkmalen: Haar, Bart, Haut, Waffe, fehlende Glieder) → ab etwa 45
// blendet das Gesicht der Großaufnahme aus 1.0 (face-shots.js) hinein, mit denselben Fehlern verzogen → ab etwa 40 legt sich echte Pinselmalerei darüber → Firnis, Risse, Rahmen.
// Fortschritt (fort 0–1): jeder Strich zählt, gezeigt werden die ersten fort × alle. Zufall hängt nur an Seed und Name des Teils, nie an der Güte: so wandern Fehler langsam zum Richtigen.
// Wünsche (frei geschrieben, siehe wunschArt): as he is, victorious, complete, in memoriam, with weapon, with me in it, taller, with rat. look.na (Zahl der Narben) ist optional.
// Notausschalter ?ml2=0 und ?ml=0 (AT3MALBILD.AUS; male gibt dann {img:null}). Zahlen sind Vorschläge (Regel 11).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]ml2?=0(?![0-9])/.test(root.location.search||''));
var W=160,H=208,KW=20,KH=26,PI=Math.PI;

// ══════ Werkzeug ══════
function kl(v,a,b){return v<a?a:v>b?b:v}
function le(a,b,t){return a+(b-a)*t}
function sm(v,a,b){v=kl((v-a)/(b-a),0,1);return v*v*(3-2*v)}
function fen(v,a,b,c,d){return sm(v,a,b)*(1-sm(v,c,d))}      // Fenster: nur zwischen a und d da, weich an den Rändern
function hash(s){var h=2166136261,i;s=String(s);for(i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,1274126177);return(h^h>>>16)>>>0}
function wuerfel(s){var a=s>>>0;return function(){a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function korn(x,y,s){var h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+(s|0)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
function rgb(s,ersatz){return/^#[0-9a-f]{6}$/i.test(s||'')?[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)]:rgb(ersatz||'#8a8370')}
function mi(a,b,t){return[le(a[0],b[0],t),le(a[1],b[1],t),le(a[2],b[2],t)]}
var TINTE=[38,30,28],BLUT=[158,22,20],WEISS=[238,232,214],GOLD=[214,166,64],STAHL=[176,184,186],HOLZ=[122,82,46];

// ══════ Puffer und Striche ══════ Z = Zeichnung {d RGBA, n Striche bisher, bis Grenze, q Güte, ga Deckkraft, seed}
function px(Z,x,y,c,a){if(x<0||y<0||x>=W||y>=H)return;a*=Z.ga;if(a<=0)return;if(Z.kreide>0&&korn(x,y,77)<Z.kreide)a*=.3;var i=(y*W+x)*4,d=Z.d;d[i]+=(c[0]-d[i])*a;d[i+1]+=(c[1]-d[i+1])*a;d[i+2]+=(c[2]-d[i+2])*a}
function tupf(Z,x,y,r,c,a){r=Math.max(r,.5);var x0=Math.ceil(x-r),x1=Math.floor(x+r),y0=Math.ceil(y-r),y1=Math.floor(y+r),i,j,R=r*r+.12;if(r<=.75){px(Z,Math.round(x),Math.round(y),c,a);return}if(Z.kreide>0){for(j=y0;j<=y1;j++)for(i=x0;i<=x1;i++)if((i-x)*(i-x)+(j-y)*(j-y)<=R)px(Z,i,j,c,a);return}var d=Z.d,k,A=a*Z.ga,c0=c[0],c1=c[1],c2=c[2],h;if(A<=0)return;if(x0<0)x0=0;if(y0<0)y0=0;if(x1>=W)x1=W-1;if(y1>=H)y1=H-1;for(j=y0;j<=y1;j++){h=R-(j-y)*(j-y);k=(j*W+x0)*4;for(i=x0;i<=x1;i++,k+=4)if((i-x)*(i-x)<=h){d[k]+=(c0-d[k])*A;d[k+1]+=(c1-d[k+1])*A;d[k+2]+=(c2-d[k+2])*A}}}      // hart, ohne Kantenglättung
// Linie durch Punkte, je Teilstück ein Strich; Breite br, Kreide lässt Lücken
function linie(Z,p,br,c,a){var i,k,n,dx,dy,l,s=Math.max(.8,br*.42);if(a*Z.ga<=.01)return;for(i=1;i<p.length;i++){if(Z.n++>=Z.bis)return;dx=p[i][0]-p[i-1][0];dy=p[i][1]-p[i-1][1];l=Math.sqrt(dx*dx+dy*dy);n=Math.max(1,Math.round(l/s));for(k=0;k<=n;k++)tupf(Z,p[i-1][0]+dx*k/n,p[i-1][1]+dy*k/n,br/2,c,a)}}
function schnitte(p,y){var L=[],i,a,b;for(i=0;i<p.length;i++){a=p[i];b=p[(i+1)%p.length];if(a[1]<=y&&b[1]>y||b[1]<=y&&a[1]>y)L.push(a[0]+(y-a[1])/(b[1]-a[1])*(b[0]-a[0]))}return L.sort(function(u,v){return u-v})}
function grenzen(p){var g=[1e9,1e9,-1e9,-1e9];p.forEach(function(q){g[0]=Math.min(g[0],q[0]);g[1]=Math.min(g[1],q[1]);g[2]=Math.max(g[2],q[0]);g[3]=Math.max(g[3],q[1])});return g}
// Gefüllte Fläche; licht −1…1 = Rundung (Licht von links bei > 0), drei Zeilen je Strich
function flaeche(Z,p,c,a,licht){var g=grenzen(p),y,L,k,x,x0,x1,f,u,cc,o=[0,0,0];if(a*Z.ga<=.01)return;for(y=Math.max(0,Math.floor(g[1]));y<=Math.min(H-1,Math.ceil(g[3]));y++){if(y%3===0&&Z.n++>=Z.bis)return;L=schnitte(p,y+.5);
  for(k=0;k+1<L.length;k+=2){x0=L[k];x1=L[k+1];for(x=Math.ceil(x0-.5);x+.5<x1;x++){cc=c;
    if(licht){u=((x+.5-x0)/Math.max(1,x1-x0)-.38)*(licht<0?-1:1)+(licht<0?.24:0);f=1.12-Math.abs(licht)*(u>0?u*u*1.9:u*u*1.1);f=Math.round(f*9)/9;o[0]=c[0]*f;o[1]=c[1]*f*.995;o[2]=c[2]*(f*.97+.03);cc=o}
    px(Z,x,y,cc,a)}}}}
// Kritzeln: schräge Striche hin und her, über den Rand hinaus
function kritzel(Z,p,c,a,abst,w,ueber,br,r){var cs=Math.cos(w),sn=Math.sin(w),q=p.map(function(e){return[e[0]*cs+e[1]*sn,-e[0]*sn+e[1]*cs]}),g=grenzen(q),y,L,k,z=0,letzt=null;for(y=g[1]+abst*.4;y<g[3];y+=abst*(.7+r()*.6)){L=schnitte(q,y);for(k=0;k+1<L.length;k+=2){var A=[L[k]-r()*ueber,y+(r()-.5)*abst],B=[L[k+1]+r()*ueber,y+(r()-.5)*abst],o=[z&1?B:A,z&1?A:B].map(function(e){return[e[0]*cs-e[1]*sn,e[0]*sn+e[1]*cs]});linie(Z,letzt&&k===0?[letzt,o[0],o[1]]:o,br,c,a);letzt=o[1];z++}}}
// Weicher Fleck (Licht oder Schatten) mit Drehung w; nur dort, wo schon Farbe der Maske liegt, wenn maske gegeben (Punkte einer Fläche)
function weich(Z,x,y,rx,ry,c,a,w){if(a*Z.ga<=.01||Z.n++>=Z.bis)return;var cs=Math.cos(w||0),sn=Math.sin(w||0),R=Math.max(rx,ry),i,j,u,v,e;for(j=Math.floor(y-R);j<=y+R;j++)for(i=Math.floor(x-R);i<=x+R;i++){u=((i-x)*cs+(j-y)*sn)/rx;v=(-(i-x)*sn+(j-y)*cs)/ry;e=1-u*u-v*v;if(e>0){e=Math.round(e*e*(3-2*e)*3)/3;if(e>0)px(Z,i,j,c,a*e)}}}
// Glied aus Mittellinie [[x,y,r] …], weich verbunden, mit Rundung quer zur Achse (Licht von links oben)
function glied(Z,p,c,cd,a){var n=0,i,L=[],R=[],Q=[],t,m,dx,dy,l;for(i=0;i<p.length-1;i++)for(t=0;t<1;t+=.2){var A=p[Math.max(0,i-1)],B=p[i],C=p[i+1],D=p[Math.min(p.length-1,i+2)];Q.push([0,1,2].map(function(j){return .5*(2*B[j]+(C[j]-A[j])*t+(2*A[j]-5*B[j]+4*C[j]-D[j])*t*t+(3*B[j]-A[j]-3*C[j]+D[j])*t*t*t)}))}Q.push(p[p.length-1]);
 for(i=0;i<Q.length;i++){m=Q[Math.min(Q.length-1,i+1)];l=Q[Math.max(0,i-1)];dx=m[0]-l[0];dy=m[1]-l[1];n=Math.sqrt(dx*dx+dy*dy)||1;L.push([Q[i][0]+dy/n*Q[i][2],Q[i][1]-dx/n*Q[i][2]]);R.unshift([Q[i][0]-dy/n*Q[i][2],Q[i][1]+dx/n*Q[i][2]])}
 flaeche(Z,L.concat(R),c,a);var hell=mi(c,[255,236,200],.42);for(i=0;i<Q.length;i++){var q=Q[i],g=q[2];weich(Z,q[0]+g*.72,q[1]+g*.3,g*.62,g*.75,cd,.36*a);weich(Z,q[0]-g*.3,q[1]-g*.22,g*.5,g*.6,hell,.13*a)}}
function glatt(p,zu){var o=[],i,n=p.length,a,b;for(i=0;i<(zu?n:n-1);i++){a=p[i];b=p[(i+1)%n];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}if(!zu){o.unshift(p[0]);o.push(p[n-1])}return o}
function wackel(Z,p,st,r){return p.map(function(e){return[e[0]+(r()-.5)*2*st,e[1]+(r()-.5)*2*st]})}
// Das Herz: ein Teil in der Güte, die der Maler kann. o: {w Wackeln, licht, rand (Umriss) 0–1, offen, q eigene Güte, eck (nicht runden), fest (nie kritzeln), farbeAb}
function form(Z,name,p,c,o){o=o||{};var q=o.q==null?Z.q:o.q,r=wuerfel(hash(Z.seed+name)),st=Z.fehl(q)*(o.w==null?2.6:o.w),P=wackel(Z,p,st,r),da=q<8&&o.kohle?.25+q*.09:1;if(!o.eck)P=glatt(P,!o.offen);
 var ks=o.fest?0:1-sm(q,13,29),fs=o.fest?1:sm(q,8,27),li=(o.licht==null?1:o.licht)*sm(q,28,56);if(Z.zwei>0&&hash(name)%2)li*=1-2*Z.zwei;      // Licht aus zwei Richtungen
 if(ks>0)kritzel(Z,P,c,.8*ks*da,3.1,.5+r()*1.9,5*Z.fehl(q),2.2,r);if(fs>0)flaeche(Z,P,c,fs*da,li);
 var ra=(o.rand==null?1:o.rand)*(1-sm(q,48,70)*(Z.skizze?.4:1));if(ra>0)linie(Z,o.offen?P:P.concat([P[0]]),le(2.4,1.1,sm(q,4,60)),mi(TINTE,c,sm(q,35,65)*.45),ra*.9);return P}
function strich(Z,name,p,br,c,o){o=o||{};var q=o.q==null?Z.q:o.q,r=wuerfel(hash(Z.seed+name)),P=wackel(Z,p,Z.fehl(q)*(o.w==null?2:o.w),r);if(!o.eck&&p.length>2)P=glatt(P);linie(Z,P,br,c,o.a==null?.9:o.a);return P}
function kreis(x,y,rx,ry,n){for(var L=[],i=0;i<(n||10);i++)L.push([x+Math.cos(i/(n||10)*2*PI)*rx,y+Math.sin(i/(n||10)*2*PI)*(ry||rx)]);return L}
function rohr(a,b,ra,rb){var dx=b[0]-a[0],dy=b[1]-a[1],l=Math.sqrt(dx*dx+dy*dy)||1,nx=-dy/l,ny=dx/l,mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,rm=(ra+rb)*.54;return[[a[0]+nx*ra,a[1]+ny*ra],[mx+nx*rm,my+ny*rm],[b[0]+nx*rb,b[1]+ny*rb],[b[0]-nx*rb,b[1]-ny*rb],[mx-nx*rm,my-ny*rm],[a[0]-nx*ra,a[1]-ny*ra]]}
// Buchstaben auf 4 × 6, Striche mit | getrennt
var ABC={A:'06 20 46|13 33',B:'00 06 36 44 33 03|00 30 41 33',C:'41 30 10 01 05 16 36 45',D:'00 06 26 44 42 20 00',E:'40 00 06 46|03 33',F:'40 00 06|03 33',G:'41 30 10 01 05 16 36 45 43 23',H:'00 06|40 46|03 43',I:'20 26',J:'40 45 36 16 05',K:'00 06|40 03 46',L:'00 06 46',M:'06 00 23 40 46',N:'06 00 46 40',O:'10 30 41 45 36 16 05 01 10',P:'06 00 30 41 42 33 03',Q:'10 30 41 45 36 16 05 01 10|34 47',R:'06 00 30 41 42 33 03|23 46',S:'41 30 10 01 12 33 45 36 16 05',T:'00 40|20 26',U:'00 05 16 36 45 40',V:'00 26 40',W:'00 16 23 36 40',X:'00 46|40 06',Y:'00 23 40|23 26',Z:'00 40 06 46','!':'20 24|26 26','?':'01 10 30 41 23 24|26 26'};
function schrift(Z,name,s,x,y,g,c,br,o){o=o||{};var r=wuerfel(hash(Z.seed+name)),f=Z.fehl(Z.q)*(o.w==null?1:o.w);String(s).toUpperCase().split('').forEach(function(b,i){var sp=o.spiegel===i,dy=(r()-.5)*g*3*f,gr=g*(1+(r()-.5)*.5*f);(ABC[b]||'').split('|').forEach(function(t){if(t)linie(Z,t.split(' ').map(function(e){return[x+i*g*5.6+(sp?4-e[0]:+e[0])*gr+(r()-.5)*f,y+dy+(+e[1])*gr+(r()-.5)*f]}),br,c,o.a==null?.95:o.a)})})}

// ══════ Merkmale ══════
function wunschArt(w){var s=String(w||'').toLowerCase();return/memor|tot|dead|head/.test(s)?'tot':/vic|sieg/.test(s)?'sieg':/compl|ganz|arms|limb/.test(s)?'ganz':/rat/.test(s)?'ratte':/tall|gross|groß|klein/.test(s)?'gross':/weap|waff/.test(s)?'waffe':/with.?me|kunde|client|fan|^me$|\bme\b|mit/.test(s)?'ich':'so'}
var HAAR=['#201c1b','#443025','#6d4930','#a86e39','#d3b76e','#943f27','#b1a592','#5a3b2b'],HAUT=[['#edc9a4','#b88b69'],['#d9ac82','#9c7353'],['#a97851','#735036'],['#71462f','#4a3025']],TUCH=['#8c3b2e','#3f6470','#6d7a3c','#8a6a2f','#6a4668','#9a8f78'];
function merkmale(b){var w=b.wen||{},L=w.look||{},v=L.v||{},h=hash('ml2'+(L.i||w.id||w.name||'')),f={},ge=L.g||{},m,e;(L.f||[]).forEach(function(k){f[k]=1});
 m={haut:rgb(v.skin,HAUT[h%4][0]),schatten:rgb(v.shade,HAUT[h%4][1]),haar:rgb(v.hair,HAAR[(h>>>3)%8]),stil:v.style==null?(h>>>7)%12:v.style|0,bart:v.beard==null?(h>>>11)%8:v.beard|0,tuch:rgb(v.cloth,TUCH[(h>>>15)%6]),h:+L.h||180,b:kl(((+L.w||80)-((+L.h||180)-102))/40,-.35,.8),frau:L.sex==='f'||L.sex==='female'||L.sex==='w',narben:+L.na||0,look:w.look?1:0};
 if(L.stature==='sumo')m.b=1;if(L.stature==='dwarf')m.h=140;if(L.stature==='giant')m.h=215;
 function arm(s){return f[s+'s']||f[s+'ua']?0:f[s+'fa']?1:f[s+'h']?2:3}function bein(s){return f[s+'t']?0:f[s+'sh']?1:f[s+'f']?2:3}
 m.arm={r:arm('r'),l:arm('l')};m.bein={r:bein('r'),l:bein('l')};m.kopfab=!!f.head;m.waffe=ge.weapon&&ge.weapon.d||ge.secondary&&ge.secondary.d||'';m.schild=ge.shield?ge.shield.d||'roundshield':'';e=ge.chestplate;m.panzer=e?e.m==='leather'?'leder':'metall':'';return m}
var ART={dagger:'schwert',short:'schwert',gladius:'schwert',long:'schwert',greatsword:'schwert',rapier:'schwert',axe:'axt',doubleaxe:'axt',halberd:'axt',club:'keule',mace:'keule',hammer:'hammer',flail:'keule',spear:'speer',javelin:'speer',pike:'speer',trident:'dreizack',bow:'bogen',crossbow:'armbrust'},LANG={dagger:34,short:46,gladius:54,long:70,greatsword:88,rapier:66,halberd:104,spear:112,javelin:96,pike:116,trident:104,club:56,mace:54,hammer:58,axe:58,doubleaxe:66,bow:74,crossbow:52};
// Waffe: Griff bei (x,y), zeigt in Richtung w; längs u, quer v
function waffe(Z,name,d,x,y,w,gr,q){var a=ART[d]||'schwert',l=(LANG[d]||58)*gr,c=Math.cos(w),s=Math.sin(w),k=gr*(1+.25*(1-sm(q,10,60)));function P(L){return L.map(function(e){return[x+c*e[0]-s*e[1]*k,y+s*e[0]+c*e[1]*k]})}var o={q:q,w:1.7,eck:1},ho={q:q,w:1.2,eck:1};
 function stiel(von,bis,b){form(Z,name+'stiel',P([[von,-b],[bis,-b],[bis,b],[von,b]]),HOLZ,ho)}
 if(a==='schwert'){var b=d==='rapier'?1.4:d==='dagger'?2.6:3.6;form(Z,name+'kl',P([[4,-b],[l-8*gr,-b*.9],[l,0],[l-8*gr,b*.9],[4,b]]),STAHL,o);strich(Z,name+'rinne',P([[8,0],[l-12*gr,0]]),1,mi(STAHL,WEISS,.6),{q:q,w:1,a:.7*sm(q,25,55)});form(Z,name+'par',P([[2,-8],[5,-8],[5,8],[2,8]]),mi(GOLD,HOLZ,.3),ho);form(Z,name+'gr',P([[-9,-2],[2,-2],[2,2],[-9,2]]),HOLZ,ho);form(Z,name+'kn',P(kreis(-11,0,3,3,6)),mi(GOLD,HOLZ,.3),ho)}
 else if(a==='axt'){stiel(-14,l,1.9);var h=l-10*gr;form(Z,name+'bl',P([[h-5,2],[h-11,16],[h,19],[h+11,16],[h+5,2]]),STAHL,o);if(d!=='axe')form(Z,name+'bl2',P(d==='doubleaxe'?[[h-5,-2],[h-11,-16],[h,-19],[h+11,-16],[h+5,-2]]:[[h-2,-2],[h,-13],[h+3,-2]]),STAHL,o);if(d==='halberd')form(Z,name+'sp',P([[l,-3],[l+17,0],[l,3]]),STAHL,o)}
 else if(a==='keule'){if(d==='club')form(Z,name+'ke',P([[-10,-2],[l*.5,-4],[l,-7],[l+4,0],[l,7],[l*.5,4],[-10,2]]),HOLZ,o);else{stiel(-12,l-6,1.8);form(Z,name+'ko',P(kreis(l,0,9,8,8)),STAHL,o);for(var i=0;i<6;i++){var v=i*PI/3+.3;strich(Z,name+'dorn'+i,P([[l+Math.cos(v)*8,Math.sin(v)*7],[l+Math.cos(v)*14,Math.sin(v)*13]]),2,mi(STAHL,TINTE,.3),{q:q,w:1})}}}
 else if(a==='hammer'){stiel(-12,l,2);form(Z,name+'ko',P([[l-9,-14],[l+7,-14],[l+7,14],[l-9,14]]),mi(STAHL,TINTE,.18),o)}
 else if(a==='speer'){stiel(-46*gr,l*.62,1.5);form(Z,name+'sp',P([[l*.6,-1.5],[l*.66,-5],[l*.62+18,0],[l*.66,5],[l*.6,1.5]]),STAHL,o)}
 else if(a==='dreizack'){stiel(-46*gr,l*.55,1.7);var u=l*.55;strich(Z,name+'quer',P([[u,-9],[u,9]]),2.6,STAHL,{q:q,w:1});[-9,0,9].forEach(function(e){form(Z,name+'z'+e,P([[u,e-1.6],[u+14,e-1.2],[u+20,e],[u+14,e+1.2],[u,e+1.6]]),STAHL,o)})}
 else if(a==='bogen'){strich(Z,name+'bo',P([[-l*.5,-13],[-l*.3,-2],[0,2],[l*.3,-2],[l*.5,-13]]),3.4,HOLZ,{q:q,w:2});strich(Z,name+'se',P([[-l*.5,-13],[l*.5,-13]]),1,WEISS,{q:q,w:1})}
 else{stiel(-14,l*.8,2.8);strich(Z,name+'bo',P([[l*.55,-22],[l*.8,-9],[l*.85,0],[l*.8,9],[l*.55,22]]),3.2,STAHL,{q:q,w:2});strich(Z,name+'se',P([[l*.55,-22],[l*.3,0],[l*.55,22]]),1,WEISS,{q:q,w:1})}}

// ══════ Hintergrund ══════ gerechnet je Bildpunkt; art 0 Arena, 1 Hügel, 2 Vorhang
function hinten(Z,B){var q=Z.q,a=Z.skizze?0:sm(q,24,46),x,y,c,o=[0,0,0],s=Z.saat,art=B.art,hz=B.hz,det=sm(q,38,66),h1=(s%97)/15,h2=(s%53)/9,dk=B.dunkel,i,d=Z.d,t;if(a<=.01)return;
 for(y=0;y<H;y++){if(y%2===0&&Z.n++>=Z.bis)return;for(x=0;x<W;x++){
  if(art===2){t=Math.round((Math.sin(x*.16+Math.sin(y*.02+h1)*1.6)*.5+Math.sin(x*.37+h2)*.2)*4)/4;c=[B.stoff[0]*(.82+t*.36*det),B.stoff[1]*(.82+t*.36*det),B.stoff[2]*(.82+t*.36*det)];if(y>hz+34)c=mi(B.boden,TINTE,.25+(y-hz)/160)}
  else if(y<hz){t=y/hz;c=mi(B.himmel,B.dunst,Math.round(t*7+(x+y&1?.2:-.2))/7);
   if(art===1){var b1=hz-26+Math.sin(x*.035+h1)*11+Math.sin(x*.09+h2)*4,b2=hz-10+Math.sin(x*.05+h2)*8;if(y>b1)c=mi(B.fern,B.dunst,.35*(1-(y-b1)/40));if(y>b2)c=mi(B.nah,B.fern,.25)}
   else{var m=hz-64;if(y>m){var ax=((x+s%26)%26)-13,bg=y>m+22&&(ax*ax<64&&(y>m+36||ax*ax+(y-m-36)*(y-m-36)<64));c=bg?mi(B.mauer,TINTE,.62*det+.2):mi(B.mauer,TINTE,y<m+3?.3:y%9===0||(x+(Math.floor(y/9)%2)*7)%15===0?.12*det:0)}else if(y>m-16){t=korn(x>>1,y>>1,s);c=t<.55?mi(mi(B.mauer,TINTE,.45),[[190,70,50],[210,180,120],[90,110,130]][t*31%3|0],.4*det):mi(B.mauer,TINTE,.45)}}}
  else c=mi(B.boden,TINTE,(y-hz)/(H-hz)*.25+(korn(x>>1,y,s)-.5)*.12*det);
  if(dk>0){t=(x-B.lx)*(x-B.lx)*.9+(y-B.ly)*(y-B.ly)*.62;t=Math.round(9/(1+t/2600)+(x+y&1?.22:-.22))/9;c=mi(c,mi([20,13,9],[128,82,40],t*.9),dk*(1-.12*t))}
  i=(y*W+x)*4;o=c;d[i]+=(o[0]-d[i])*a;d[i+1]+=(o[1]-d[i+1])*a;d[i+2]+=(o[2]-d[i+2])*a}}}

// ══════ Gesicht ══════ Maße wie face-shots.js: Mitte 0, Augen y 27, Nase 43, Mund 53, Kinn 66
var HAARVORN={0:null,1:[[-28,22],[-28,9],[-22,0],[-9,-5],[9,-5],[23,1],[28,10],[27,25],[23,22],[22,12],[16,8],[5,7],[-7,8],[-19,12],[-24,23]],2:[[-28,21],[-29,10],[-25,1],[-16,-6],[-4,-9],[10,-8],[23,-2],[29,8],[27,25],[23,23],[21,14],[9,11],[2,7],[-7,11],[-19,14],[-23,24]],3:[[-29,24],[-29,10],[-23,0],[-10,-6],[9,-6],[23,1],[29,11],[27,29],[22,20],[19,9],[9,6],[1,4],[-8,6],[-19,12],[-23,29]],
 5:[[-6,10],[-8,0],[-7,-14],[0,-19],[7,-14],[8,-2],[5,11]],6:[[-28,20],[-28,8],[-22,-1],[-9,-6],[9,-6],[23,0],[28,9],[27,22],[23,19],[22,12],[10,13],[-2,12],[-14,13],[-24,20]],8:[[-28,20],[-28,8],[-22,-1],[-9,-6],[9,-6],[23,0],[28,9],[27,22],[23,19],[21,11],[4,6],[-7,7],[-19,11],[-24,20]]};
HAARVORN[4]=HAARVORN[3];HAARVORN[9]=HAARVORN[11]=HAARVORN[8];
var BART={2:[[-25,35],[-19,46],[-10,49],[-2,47],[5,47],[14,48],[24,36],[23,50],[17,59],[7,66],[-6,66],[-17,60],[-24,52]],3:[[-8,55],[8,55],[7,64],[1,68],[-6,64]],5:[[-7,55],[8,55],[6,64],[0,76],[-5,64]],7:[[-25,35],[-19,46],[-10,49],[-2,47],[5,47],[14,48],[24,36],[24,52],[20,64],[13,76],[5,86],[-4,87],[-13,77],[-20,65],[-25,52]]};
function kopf(Z,n,m,g,o){o=o||{};var q=Z.q,F=Z.fehl(q),r=wuerfel(hash(Z.seed+n+'kopf')),re=sm(q,8,40),fein=sm(q,30,56),HD=mi(m.haar,TINTE,.45),kub=o.klein?0:fen(q,16,21,27,34),V=o.v||g.v;
 function f(x,y){var a=x*g.c-(y-28)*g.s,b=x*g.s+(y-28)*g.c;return[g.x+a*g.sc,g.y+(b+28)*g.sc]}function L(p){return p.map(function(e){return f(e[0],e[1])})}function K(x,y,rx,ry,k){return L(kreis(x,y,rx,ry,k))}
 var st=m.stil,hx=o.klein?.6:1;
 if(o.teil!=='vorn'){
  if(st===3||st===4||st===11||m.frau&&st!==7){if(st===11)[-1,1].forEach(function(s){for(var k=0;k<4;k++)form(Z,n+'zopf'+s+k,K(s*30,30+k*12,5,7,6),k%2?HD:m.haar,{w:2*hx})});else form(Z,n+'lang',L([[-24,4],[-33,17],[-33,72],[-20,76],[20,76],[32,72],[32,17],[23,4]]),HD,{w:3*hx})}
  if(st===8)form(Z,n+'schweif',L([[18,4],[30,8],[37,28],[35,56],[28,74],[25,50],[26,28]]),HD,{w:3*hx});if(st===4)form(Z,n+'dutt',K(0,-11,8,7,8),HD,{w:2*hx});if(o.teil)return}
 [-1,1].forEach(function(s){form(Z,n+'ohr'+s,K(s*28,30,5,le(7,8,re),8),m.haut,{w:2.4*hx,licht:.4})});
 var rund=kreis(0,28,28,35,14),echt=[[27,26],[25,42],[18,57],[8,66],[-8,66],[-18,57],[-25,42],[-27,26],[-27,12],[-18,-3],[0,-8],[18,-3],[27,12],[28,20]],fo=rund.map(function(e,i){return[le(e[0],echt[(i+0)%14][0],re),le(e[1],echt[i%14][1],re)]});
 form(Z,n+'schaedel',L(fo),m.haut,{w:2.6*hx,licht:.8,kohle:1});
 if(fein>0){flaeche(Z,K(-15,42,6,4,8),mi(m.haut,[190,90,80],.45),.35*fein);flaeche(Z,K(15,42,6,4,8),mi(m.schatten,[190,90,80],.3),.4*fein);strich(Z,n+'kinn',L([[-7,61],[0,63],[7,61]]),1.4,m.schatten,{w:.6,a:.5*fein})}
 // Bart
 var b=m.bart;if(BART[b]){form(Z,n+'bart',L(BART[b]),b===2||b===7?mi(m.haar,TINTE,.18*re):m.haar,{w:3*hx,licht:.5});if(b===7||b===2)for(var i=0;i<6;i++)strich(Z,n+'bs'+i,L([[-15+i*6,54],[-12+i*5,(b===7?80:62)-Math.abs(i-2.5)*3]]),1,i%2?HD:mi(m.haar,WEISS,.2),{w:1.5,a:.55*sm(q,12,35)})}
 if(b===6)[-1,1].forEach(function(s){form(Z,n+'kot'+s,L([[s*26,24],[s*20,26],[s*17,46],[s*13,55],[s*20,54],[s*26,38]]),m.haar,{w:2*hx})});
 if(b===1&&!o.klein){var rr=wuerfel(hash(Z.seed+n+'stoppel'));for(i=0;i<26;i++){var sx=(rr()-.5)*38,sy=48+rr()*15;if(Math.abs(sx)>(68-sy)*1.5)continue;linie(Z,L([[sx,sy],[sx+.4,sy+1.6]]),1.1,m.haar,.75)}}
 // Haar vorn
 var hv=HAARVORN[st];if(hv)form(Z,n+'haar',L(hv),m.haar,{w:3*hx,licht:.6});else if(st===0)form(Z,n+'haar0',L([[-28,22],[-27,8],[-18,-4],[0,-8],[18,-4],[27,8],[27,22],[23,16],[17,5],[0,2],[-17,5],[-23,16]]),mi(m.haar,m.haut,.45*re),{w:2*hx});else if(st===10)[-1,1].forEach(function(s){form(Z,n+'kranz'+s,L([[s*28,25],[s*30,12],[s*24,7],[s*21,14],[s*23,26]]),m.haar,{w:2*hx})});
 if(st===9)for(i=0;i<9;i++)form(Z,n+'locke'+i,K(-28+i*7,le(10,-5,Math.sin(i/8*PI)),5.5,5,6),i%2?HD:m.haar,{w:2*hx});
 if(st===7||st===10){strich(Z,n+'glanz',L([[-13,1],[-4,-2],[5,-1]]),2,WEISS,{w:1.4,a:.75});if(q<34)[-1,0,1].forEach(function(s){strich(Z,n+'blitz'+s,L([[s*12,-13],[s*17,-20]]),1.4,TINTE,{w:1,a:.8*(1-sm(q,20,34))})})}
 if(fein>0&&hv)for(i=0;i<9;i++)strich(Z,n+'str'+i,L([[-20+i*5,4+Math.abs(i-4)],[-23+i*5.6,-3+Math.abs(i-4)*1.6]]),1,i%3?mi(m.haar,WEISS,.18):HD,{w:.8,a:.6*fein});
 // Züge: Verschiebung V {al, ar, na, mu}; kubistisch wandern beide Augen auf eine Wange
 var au=[[-13+V.al[0],27+V.al[1]],[13+V.ar[0],27+V.ar[1]]];au[0]=[le(au[0][0],4,kub),le(au[0][1],20,kub)];au[1]=[le(au[1][0],17,kub),le(au[1][1],37,kub)];
 var dv=o.klein?0:fen(q,47,52,58,65),na=V.na,mu=V.mu,wei=sm(q,9,24),tot=o.auszu;
 au.forEach(function(e,i){var gr=(1+(i?V.gr:V.gl)),s=i?1:-1,rx=le(3.2,6.4,wei)*gr,ry=le(3.2,3.9+2*(1-fein),wei)*gr,ziel=[(s*dv*4.4+V.blick*(1-dv))*gr,s*dv*-1.2];
  if(tot){strich(Z,n+'xa'+i,L([[e[0]-4,e[1]-4],[e[0]+4,e[1]+4]]),1.8,TINTE,{w:.8});strich(Z,n+'xb'+i,L([[e[0]+4,e[1]-4],[e[0]-4,e[1]+4]]),1.8,TINTE,{w:.8});return}
  if(wei>0)form(Z,n+'aw'+i,K(e[0],e[1],rx,ry,10),mi(WEISS,m.haut,.12*fein),{w:1*hx,licht:.3,rand:.8,fest:wei>.4});
  if(wei<1)form(Z,n+'ap'+i,K(e[0],e[1],3*gr,3.4*gr,7),TINTE,{w:.7,rand:0,fest:1});
  if(wei>0){flaeche(Z,K(e[0]+ziel[0],e[1]+ziel[1],2.9*gr,3.1*gr,8),m.iris||[96,82,48],wei);flaeche(Z,K(e[0]+ziel[0],e[1]+ziel[1],1.5*gr,1.7*gr,7),TINTE,wei)}
  strich(Z,n+'braue'+i,L([[e[0]-s*8,e[1]-7],[e[0],e[1]-10],[e[0]+s*8,e[1]-8]]),le(2.4,3,fein),HD,{w:1.6,a:.9*sm(q,5,12)})});
 var no=1-kub;if(kub>0)form(Z,n+'nprof',L([[-4,18],[-20,45],[-3,49]]),mi(m.haut,m.schatten,.25),{w:1.4,eck:1});
 if(no>0){var ga=Z.ga;Z.ga*=no;strich(Z,n+'nase',L([[na[0]+1,30+na[1]],[na[0]-4,43+na[1]],[na[0]+4,45+na[1]]]),le(1.8,1.3,fein),mi(TINTE,m.schatten,sm(q,15,40)),{w:1.5,a:.9*sm(q,3,7)});if(fein>0)flaeche(Z,L([[na[0],27+na[1]],[na[0]+5,42+na[1]],[na[0]+1,46+na[1]],[na[0]+3,30]]),m.schatten,.5*fein);Z.ga=ga}
 var gr=o.klein?o.grinst||0:fen(q,37,42,48,55),kind=1-sm(q,12,30),my=54+mu[1],mx=mu[0];
 if(tot&&!gr)strich(Z,n+'mund',L([[mx-8,my+3],[mx,my-1],[mx+8,my+3]]),1.8,TINTE,{w:1});
 else{if(gr<1)strich(Z,n+'mund',L([[mx-le(8,13,kind),my-6*kind],[mx,my+4*kind],[mx+le(8,13,kind),my-6*kind+2*(1-kind)]]),le(1.8,2.2,kind),mi(m.haut,[96,34,30],.8),{w:1.4,a:.95*(1-gr)});
  if(gr>0){var gz=Z.ga;Z.ga*=gr;form(Z,n+'grins',L([[mx-13,my-6],[mx,my-3],[mx+13,my-6],[mx+8,my+4],[mx,my+6],[mx-8,my+4]]),WEISS,{w:.8,licht:0,fest:1,q:Math.min(q,46)});for(i=-3;i<4;i++)linie(Z,L([[mx+i*3.2,my-4],[mx+i*2.8,my+4]]),.8,TINTE,.6);Z.ga=gz}}
 if(m.narben>0)for(i=0;i<Math.min(3,m.narben);i++){var nx=[-17,14,-3][i],ny=[36,14,8][i];strich(Z,n+'narbe'+i,L([[nx-5,ny-6],[nx+4,ny+7]]),1.7,[186,84,72],{w:.8});if(q<50)[-3,1,5].forEach(function(j){strich(Z,n+'nst'+i+j,L([[nx+j*.7-3,ny+j+1],[nx+j*.7+3,ny+j-1]]),1,TINTE,{w:.5})})}}

// ══════ Kleines Volk ══════ ganze Figur in wenigen Strichen; o.liegt, o.arme
function maennchen(Z,n,x,y,g,tuch,haut,o){o=o||{};var co=Math.cos(o.dreh||0),si=Math.sin(o.dreh||0);function P(a,b){return[x+(a*co-b*si)*g,y+(a*si+b*co)*g]}var q=o.q==null?Z.q:o.q,s={q:q,w:.12*g};
 strich(Z,n+'b1',[P(-1,-5),P(-2,0)],1.5*g*.7,mi(tuch,TINTE,.4),s);strich(Z,n+'b2',[P(1,-5),P(2,0)],1.5*g*.7,mi(tuch,TINTE,.4),s);form(Z,n+'r',[P(-2,-10),P(2,-10),P(2,-4),P(-2,-4)],tuch,{q:q,w:.12*g,rand:.5});strich(Z,n+'a1',[P(-2,-9),P(-4.5,o.hoch?-13:-6)],1.1*g*.7,haut,s);strich(Z,n+'a2',[P(2,-9),P(4.5,o.hoch?-13:-6)],1.1*g*.7,haut,s);form(Z,n+'k',kreis(P(0,-12.4)[0],P(0,-12.4)[1],2.2*g,2.4*g,8),haut,{q:q,w:.1*g,rand:.5})}
function ratte(Z,x,y,g){var q=Math.min(100,Z.q+12),c=[112,98,88],o={q:q,w:1.8};function P(L){return L.map(function(e){return[x+e[0]*g,y+e[1]*g]})}strich(Z,'rschw',P([[-11,-3],[-20,-1],[-24,-8],[-30,-6]]),1.8,[196,140,130],o);form(Z,'rleib',P([[-12,-2],[-10,-11],[0,-14],[9,-11],[10,-2]]),c,o);form(Z,'rkopf',P([[6,-13],[13,-15],[22,-8],[13,-5],[6,-6]]),c,o);form(Z,'rohr',P(kreis(9,-16,3.4,3.6,7)),mi(c,[210,150,140],.5),o);flaeche(Z,P(kreis(14,-11,1.5,1.6,6)),TINTE,1);flaeche(Z,P(kreis(22,-8,1.6,1.5,6)),[210,120,120],1);
 [[18,-7],[17,-6]].forEach(function(e,i){strich(Z,'rbart'+i,P([e,[e[0]+7,e[1]-3+i*5]]),.8,TINTE,{q:q,w:.8,a:.7})});[-7,5].forEach(function(e,i){strich(Z,'rfuss'+i,P([[e,-2],[e+3,1]]),1.8,[196,140,130],o)})}
function pferd(Z,x,y){var c=[126,84,52],o={w:2};form(Z,'pfl',[[x-17,y-24],[x+10,y-25],[x+13,y-13],[x-16,y-12]],c,o);form(Z,'pfh',[[x+6,y-22],[x+13,y-39],[x+20,y-40],[x+14,y-17]],c,o);form(Z,'pfk',[[x+12,y-41],[x+21,y-43],[x+30,y-33],[x+26,y-30],[x+16,y-34]],c,o);strich(Z,'pfm',[[x+8,y-26],[x+13,y-42]],3,TINTE,{w:1.4});strich(Z,'pfs',[[x-17,y-23],[x-24,y-16],[x-22,y-7]],2.6,TINTE,{w:1.4});[-13,-8].forEach(function(e,i){strich(Z,'pfb'+i,[[x+e,y-13],[x+e-1,y]],3,mi(c,TINTE,.25),{w:.8})});flaeche(Z,kreis(x+20,y-38,1.4,1.4,6),TINTE,1);
 strich(Z,'pfv',[[x+10,y-17],[x-1,y-20],[x-7,y-17]],3,mi(c,TINTE,.3),{w:.8})}      // Vorderbeine: hinter dem Rücken

// ══════ Die Szene ══════
function szene(Z,b,m,kopfbild){var q=Z.q,F=Z.fehl(q),wu=wunschArt(b.wunsch),r=wuerfel(hash(Z.seed+'szene')),k=sm(q,6,60),skiz=Z.skizze,gross=wu==='gross',ich=wu==='ich',i;
 var voll=sm(q,70,76)*(1-sm(q,79,84)),bul=m.b-.35*voll,lang=gross?1:0,dreh=(r()-.5)*.34*F,cx=le(80,ich?58:80,1)+(r()-.5)*10*F;
 var sc=le(.86,ich?.84:1,k)*(m.h<155&&q<60?1.03:1)*(gross?.8:1),gy=le(30,ich?46:38,k)+kl((184-m.h)*.22,-5,10)-lang*le(13,20,k)+(r()-.5)*5*F;
 if(q>60&&kopfbild){cx=Math.round(cx);gy=Math.round(gy)}
 var G={x:cx,y:gy,sc:sc,c:Math.cos(dreh),s:Math.sin(dreh)},vf=function(a){return[(r()-.5)*2*a*F,(r()-.5)*2*a*F]};
 G.v={al:vf(7),ar:vf(7),na:vf(5),mu:vf(5),gl:(r()-.4)*1.1*F,gr:(r()-.4)*1.1*F,blick:(r()-.5)*3};
 var kinn=gy+64*sc,sy=kinn+le(6,11,k)+lang*le(6,11,k),sb=le(13,ich?42:51,k)*(1+.24*bul)*(m.frau?.88:1)*(gross?.78:1),hy=le(140,196,k)+lang*4,hb=le(10,ich?33:38,k)*(1+.42*bul)*(gross?.8:1),fy=le(189,270,k)+(wu==='sieg'?-6*(1-k):0),bd=le(1.7,12.5,k)*(1+.2*bul)*(gross?.8:1);
 if(hy<sy+30)hy=sy+30;
 var hals=le(3.2,ich?13:16,k)*(1+.2*bul)*(gross?.85:1),haenden=fen(q,28,32,37,43)*(wu==='waffe'?0:1),halsarm=fen(q,8,12,17,24);
 // Hintergrund
 var dunkel=sm(q,77,86)*(skiz?0:1),s=Z.saat,B={art:gross?1:s%3,hz:gross?176:le(150,138,k),lx:cx,ly:gy+30,dunkel:dunkel*.86};
 var PAL=[[[122,160,176],[222,206,166],[126,140,128],[104,112,66],[176,146,104],[176,144,96],[112,44,40]],[[96,120,150],[232,178,122],[116,104,116],[96,86,54],[160,122,88],[164,126,82],[52,74,70]],[[150,170,160],[232,222,186],[140,150,120],[118,124,74],[188,160,118],[190,160,112],[74,60,84]]][(s>>>4)%3];B.himmel=PAL[0];B.dunst=PAL[1];B.fern=PAL[2];B.nah=PAL[3];B.mauer=PAL[4];B.boden=PAL[5];B.stoff=PAL[6];
 Z.zwei=fen(q,37,41,48,55);
 if(q>42&&!skiz)linie(Z,kreis(cx,gy+28*sc,27*sc,36*sc,14).concat([[cx+27*sc,gy+28*sc]],[[cx,sy],[cx,hy]]),1.2,TINTE,.55);      // Vorzeichnung, verschwindet unter der Farbe
 hinten(Z,B);
 var kind=1-sm(q,22,38),ga0=Z.ga;function mit(a,f){if(a<=.02)return;var g=Z.ga;Z.ga=g*a;f();Z.ga=g}
 mit(kind,function(){var sx=s&1||ich?141:19,sr=15,j;form(Z,'gras',[[4,fy-1],[156,fy-3],[156,fy+6],[4,fy+7]],[104,122,52],{w:3,rand:0});
  form(Z,'sonne',kreis(sx,20,sr,sr,10),[226,176,52],{w:2});for(j=0;j<8;j++){var v=j/8*2*PI+.3;strich(Z,'strahl'+j,[[sx+Math.cos(v)*19,20+Math.sin(v)*19],[sx+Math.cos(v)*28,20+Math.sin(v)*28]],2,[216,160,44],{w:2})}
  [-5,5].forEach(function(e){flaeche(Z,kreis(sx+e,17,1.8,2.2,6),TINTE,1)});strich(Z,'smund',wu==='tot'?[[sx-6,28],[sx,23],[sx+6,28]]:[[sx-6,23],[sx,28],[sx+6,23]],1.6,TINTE,{w:.8})});
 // Witze im Hintergrund, je Stufe
 var xw=ich?20:s&1?24:136;
 if(!skiz&&!gross)mit(fen(q,27,31,38,43),function(){pferd(Z,ich?24:xw<80?26:128,le(172,B.hz+14,k))});
 if(!skiz&&wu!=='sieg')mit(fen(q,38,42,48,54),function(){var x=xw<80?26:134,y=B.hz+26;form(Z,'lleib',[[x-20,y-6],[x+8,y-7],[x+8,y+3],[x-20,y+2]],[110,96,60],{});kopf(Z,'leiche',{haut:[178,186,150],schatten:[120,130,100],haar:[70,54,40],stil:1,bart:0,narben:0},{x:x+13,y:y-13,sc:.34,c:0,s:1,v:G.v},{klein:1,grinst:1,v:{al:[0,0],ar:[0,0],na:[0,0],mu:[0,0],gl:0,gr:0,blick:0}});linie(Z,[[x-6,y-22],[x-6,y-4]],2,STAHL,1);linie(Z,[[x-10,y-18],[x-2,y-18]],1.6,HOLZ,1)});
 if(!skiz)mit(fen(q,56,61,70,78),function(){var x=xw<80?22:140,y=B.hz+8;maennchen(Z,'moerder',x-7,y,1.25,[120,40,36],[206,160,120],{q:84,hoch:1});maennchen(Z,'opfer',x+4,y-1,1.2,[70,86,110],[214,170,130],{q:84,dreh:.7});linie(Z,[[x-2,y-14],[x+6,y-8]],1.1,WEISS,1);flaeche(Z,kreis(x+7,y+1,6,1.7,8),BLUT,.9)});
 if(gross)for(i=0;i<5;i++){var hx=[14,34,126,146,112][i],hh=B.hz+4+i%2*8;if(i%2)maennchen(Z,'klein'+i,hx,hh+6,.85,[[140,60,50],[70,90,120]][i>>1&1],[214,170,130],{q:Math.max(q,20),hoch:1});else{form(Z,'haus'+i,[[hx-7,hh],[hx-7,hh-9],[hx+7,hh-9],[hx+7,hh]],[206,186,146],{w:1.2,eck:1});form(Z,'dach'+i,[[hx-9,hh-8],[hx,hh-16],[hx+9,hh-8]],[166,74,50],{w:1.2,eck:1})}}
 if(wu==='tot')heilig(Z,G,cx,sy,sb,k);
 // Körper: seine rechte Seite steht links im Bild
 var ganz=wu==='ganz',AR={},HD={},gl=sm(q,45,60),falsch=sm(100-q,8,60);
 function armZiel(sd){var s0=sd==='r'?-1:1,fuehrt=sd===hand,S=[cx+s0*(sb-le(1,7,k)),le(sy+5,kinn+2,halsarm)+le(0,5,k)],E=[cx+s0*(sb+le(13,7,k)),le(sy+12,sy+44,k)],A=[cx+s0*(sb-le(-27,fuehrt?11:1,k)),fuehrt?le(sy+6,sy+50,k):le(sy+16,sy+(m.arm[sd]===2&&!ganz?62:80),k)];
  if(halsarm)S[0]=le(S[0],cx+s0*4,halsarm);E[0]+=(r()-.5)*8*F;A[1]+=(r()-.5)*16*F;if(haenden){A=[le(A[0],cx+s0*sb*.4,haenden),le(A[1],hy-18,haenden)];E[0]=le(E[0],cx+s0*(sb+7),haenden)}if(ich&&sd==='l'){E=[cx+sb+11,sy+le(12,20,k)];A=[cx+sb+27,sy+le(10,14,k)]}return[S,E,A]}
 var hand=m.arm.r===3||ganz?'r':m.arm.l===3?'l':'',wf=m.waffe||(wu==='waffe'?'gladius':'');
 AR.r=armZiel('r');AR.l=armZiel('l');
 function arm(sd){var a=AR[sd],n=m.arm[sd],neu=ganz&&n<3,hc=m.haut,st=n===3||neu?3:n,s0=sd==='r'?-1:1,c2=mi(hc,[226,150,150],.75*falsch),lg=neu?1+.55*falsch*(1-k*.4):1,A=a[2],E=a[1];
  if(neu){A=[le(E[0],A[0],lg)+s0*6*falsch,le(E[1],A[1],lg)]}
  if(st>0)form(Z,'oarm'+sd,rohr(a[0],E,bd*1.12,bd*.9),neu&&n<1?c2:hc,{w:1.5,licht:.9,kohle:1});
  if(st>1)form(Z,'uarm'+sd,rohr(E,A,bd*.92,bd*.62),neu&&n<2?c2:hc,{w:1.5,licht:.9,kohle:1});
  if(gl>0&&st>0){var z=bd,wg=st<2?[[a[0][0]-s0*z*.35,a[0][1]+z*.25,z*.95],[a[0][0]+s0*z*.12,a[0][1]+z*1.1,z*1.12],[le(a[0][0],E[0],.62),le(a[0][1],E[1],.66),z*.9],[E[0],E[1],z*.8]]:[[a[0][0]-s0*z*.35,a[0][1]+z*.25,z*.95],[a[0][0]+s0*z*.12,a[0][1]+z*1.1,z*1.14],[le(a[0][0],E[0],.62),le(a[0][1],E[1],.66),z*.94],[E[0],E[1],z*.76],[le(E[0],A[0],.35),le(E[1],A[1],.35),z*.84],[A[0],A[1],z*.55]];glied(Z,wg,neu&&n<1?c2:hc,mi(m.schatten,TINTE,.25),gl);
   weich(Z,a[0][0]+s0*z*.1,a[0][1]+z*2.3,z*.8,z*.32,m.schatten,.5*gl,s0*-.5);weich(Z,E[0]-s0*z*.4,E[1]-2,z*.5,z*.2,m.schatten,.6*gl)}
  if(st===3)faust(sd,A,E,neu?c2:hc);
  if(neu&&falsch>.12){var an=n===0?a[0]:n===1?E:A;for(var j=-2;j<3;j++)linie(Z,[[an[0]+j*bd*.42-1.5,an[1]-3],[an[0]+j*bd*.42+1.5,an[1]+4]],1.1,TINTE,.85*sm(falsch,.12,.4))}
  if(!neu&&n<3){var S=n===0?[a[0][0]+s0*bd*.5,a[0][1]+2]:n===1?E:A,rr=Math.max(4.4,bd*1.02);form(Z,'stumpf'+sd,kreis(S[0],S[1],rr,rr*.95,8),mi([222,212,186],BLUT,.12),{w:1.4});form(Z,'stblut'+sd,kreis(S[0]+s0*1.5,S[1]+1,rr*.6,rr*.5,7),BLUT,{w:1,rand:0});
   if(q<24)for(j=0;j<3;j++)strich(Z,'tropf'+sd+j,[[S[0]+s0*(2+j*3),S[1]+5],[S[0]+s0*(3+j*4),S[1]+13+j*4]],2,BLUT,{w:1.2,a:.9*(1-sm(q,16,24))})}}
 function faust(sd,A,E,c){var s0=sd==='r'?-1:1,fi=1-sm(q,20,36),fh=q<9.5?sd===(hand==='r'?'l':'r')||(m.arm[hand==='r'?'l':'r']<3&&!ganz)?7:0:5+Math.round((r()-.5)*4*F),kr=Math.max(3.2,bd*.72);HD[sd]=A;if(fi>0&&fh)for(var j=0;j<fh;j++){var v=Math.atan2(A[1]-E[1],A[0]-E[0])+(j-(fh-1)/2)*.42;strich(Z,'fi'+sd+j,[A,[A[0]+Math.cos(v)*10,A[1]+Math.sin(v)*10]],1.9,q<9?TINTE:mi(c,TINTE,.3),{w:1.2,a:.95*fi})}
  if(fh||q>=9.5)form(Z,'hand'+sd,kreis(A[0],A[1],kr*1.1,kr,8),c,{w:1,licht:.7});if(gl>0)for(j=0;j<4;j++){var fx=A[0]-s0*kr*.35,fy2=A[1]-kr*.72+j*kr*.5;weich(Z,fx,fy2+kr*.22,kr*.95,kr*.2,mi(c,TINTE,.6),.75*gl);weich(Z,fx-1,fy2,kr*.8,kr*.24,mi(c,[255,236,200],.5),.55*gl)}}
 function koerper(){
  // Beine; fehlt eins, steht er auf der Krücke
  ['r','l'].forEach(function(sd){var s0=sd==='r'?-1:1,n=ganz?3:m.bein[sd],H0=[cx+s0*hb*.55,hy-2],K0=[cx+s0*hb*.75,le(hy,fy,.5)],F0=[cx+s0*hb*(1+.2*F),fy],bb=bd*1.35;if(n===0)n=.4;var U=n<1?[le(H0[0],K0[0],.6),le(H0[1],K0[1],.6)]:K0;form(Z,'ob'+sd,rohr(H0,U,bb*1.1,bb*.9),m.haut,{w:1.6,kohle:1});if(n>=2)form(Z,'ub'+sd,rohr(K0,F0,bb*.85,bb*.6),m.haut,{w:1.6,kohle:1});if(n===3)form(Z,'fu'+sd,[[F0[0]-s0*3,F0[1]-3],[F0[0]+s0*9,F0[1]-1],[F0[0]+s0*9,F0[1]+3],[F0[0]-s0*3,F0[1]+3]],HOLZ,{w:1.2});
   if(n<3){var E=n<1?U:n<2?K0:F0;form(Z,'bst'+sd,kreis(E[0],E[1],Math.max(4,bb),Math.max(3.6,bb*.9),8),mi([222,212,186],BLUT,.3),{w:1.2})}});
  form(Z,'hals',[[cx-hals,kinn-10],[cx+hals,kinn-10],[cx+hals*1.15,sy+4],[cx-hals*1.15,sy+4]],mi(m.haut,m.schatten,.3*k),{w:1,licht:.8,kohle:1});
  var T=mi(m.tuch,[150,130,100],.1),mu=le(0,10,k);
  form(Z,'brust',[[cx-hals*1.1,sy-mu*.6],[cx-sb,sy+mu*.7],[cx-sb*.98,sy+mu+12*k+4],[cx-hb*1.02,le(sy,hy,.72)],[cx-hb,hy],[cx+hb,hy],[cx+hb*1.02,le(sy,hy,.72)],[cx+sb*.98,sy+mu+12*k+4],[cx+sb,sy+mu*.7],[cx+hals*1.1,sy-mu*.6]],m.haut,{w:2,licht:.9,kohle:1});
  if(gl>0){var sd2=mi(m.schatten,TINTE,.2),he=mi(m.haut,[255,236,200],.5);flaeche(Z,glatt([[cx-hals*.98,kinn-8],[cx+hals*.98,kinn-8],[cx+hals*1.02,sy-3],[cx+sb*.62,sy+4],[cx+sb*.95,sy+13],[cx+sb*.6,sy+22],[cx-sb*.6,sy+22],[cx-sb*.95,sy+13],[cx-sb*.62,sy+4],[cx-hals*1.02,sy-3]],1),m.haut,gl);
   weich(Z,cx+3,kinn+1,hals*1.5,9,mi(sd2,TINTE,.3),.85*gl);weich(Z,cx+hals*.8,sy-3,5,13,sd2,.6*gl);[-1,1].forEach(function(e){weich(Z,cx+e*hals*.45,sy+1,2.2,11,sd2,.5*gl,e*.35);weich(Z,cx+e*sb*.42,sy+12,sb*.36,2.2,sd2,.6*gl,e*-.12);weich(Z,cx+e*sb*.42,sy+9.4,sb*.34,1.9,he,.6*gl,e*-.12);weich(Z,cx+e*sb*.4,sy+40,sb*.4,5,sd2,.65*gl,e*-.16);weich(Z,cx+e*sb*.42-3,sy+24,sb*.3,9,he,.4*gl);weich(Z,cx+e*sb*.92,sy+36,6,22,sd2,.6*gl)});weich(Z,cx,sy+27,2.6,18,sd2,.6*gl);weich(Z,cx+hb*.95,hy-18,12,42,sd2,.55*gl)}
  // Tunika über einer Schulter oder Panzer
  if(m.panzer){var pc=m.panzer==='leder'?[112,72,44]:[158,162,160];form(Z,'panzer',[[cx-sb*.62,sy+mu*.2],[cx-sb*.7,sy+mu+14*k+3],[cx-hb*.98,hy-6],[cx+hb*.98,hy-6],[cx+sb*.7,sy+mu+14*k+3],[cx+sb*.62,sy+mu*.2],[cx+hals*1.2,sy+6*k],[cx,sy+10*k+2],[cx-hals*1.2,sy+6*k]],pc,{w:2});if(k>.4){strich(Z,'pm',[[cx,sy+16],[cx,hy-10]],1.2,mi(pc,TINTE,.5),{w:.8,a:.7});[-1,1].forEach(function(s0){strich(Z,'pb'+s0,[[cx+s0*4,sy+36],[cx+s0*sb*.36,sy+42],[cx+s0*sb*.58,sy+32]],1.6,mi(pc,TINTE,.4),{w:.8,a:.7})})}}
  else{form(Z,'tunika',[[cx-sb*.78,sy+mu*.2-1],[cx-hals*1.1,sy-mu*.4],[cx+sb*.5,sy+le(8,32,k)],[cx+hb*1.03,sy+le(14,44,k)],[cx+hb*1.05,hy],[cx-hb*1.05,hy],[cx-hb*1.04,le(sy,hy,.6)],[cx-sb*.8,sy+mu+8*k+3]],T,{w:2});if(gl>0)for(var j=0;j<7;j++){var fu=j/6,fx0=cx-sb*.62+fu*sb*.75,fy0=sy+7+fu*24,fx1=cx-hb*.95+fu*hb*1.6,fy1=hy+4,wi=Math.atan2(fy1-fy0,fx1-fx0),ln=Math.sqrt((fx1-fx0)*(fx1-fx0)+(fy1-fy0)*(fy1-fy0))*.55,ver=(r()-.5)*4;weich(Z,(fx0+fx1)/2+ver,(fy0+fy1)/2,ln,3.4,mi(T,TINTE,.62),.7*gl,wi);weich(Z,(fx0+fx1)/2+ver-4,(fy0+fy1)/2,ln*.92,2.4,mi(T,[255,226,180],.45),.6*gl,wi)}
   if(gl>0){linie(Z,glatt([[cx-hals*1.1,sy-mu*.4],[cx+sb*.5,sy+32],[cx+hb*1.03,sy+44]]),2.6,mi(T,GOLD,.55),gl);weich(Z,cx+hb*.8,hy-20,16,40,mi(T,TINTE,.75),.6*gl)}
   if(k>.4)for(j=0;j<4;j++)strich(Z,'falte'+j,[[cx-sb*.62+j*7,sy+8+j*7],[cx-hb*.5+j*9,hy-14+j]],1.7,mi(T,TINTE,.38),{w:1.2,a:.55*fen(q,34,48,52,66)});
   if(k>.5&&gl<1)strich(Z,'brustm',[[cx+4,sy+27],[cx+sb*.36,sy+30],[cx+sb*.62,sy+20]],1.7,m.schatten,{w:.8,a:.65*(1-gl)})}
  form(Z,'rock',[[cx-hb*1.05,hy-3],[cx+hb*1.05,hy-3],[cx+hb*1.35,hy+le(16,26,k)],[cx-hb*1.35,hy+le(16,26,k)]],m.panzer?[120,56,40]:T,{w:2});form(Z,'gurt',[[cx-hb*1.08,hy-6],[cx+hb*1.08,hy-6],[cx+hb*1.08,hy],[cx-hb*1.08,hy]],HOLZ,{w:1})}
 function schild(x,y){var R0=le(13,25,k),c=mi(m.tuch,[170,120,60],.35),eckig=/tower|scutum|kite|rect/.test(m.schild);form(Z,'schild',eckig?[[x-R0*.7,y-R0*1.2],[x+R0*.7,y-R0*1.2],[x+R0*.7,y+R0*1.2],[x-R0*.7,y+R0*1.2]]:kreis(x,y,R0,R0,12),c,{w:2});form(Z,'buckel',kreis(x,y,R0*.32,R0*.32,8),STAHL,{w:1})}
 kopf(Z,'er',m,G,{teil:'hinten'});
 if(haenden>.5){arm('r');arm('l');koerper()}else{koerper();arm('l');arm('r')}
 if(!ganz&&(m.bein.r<3||m.bein.l<3)){var ks=m.bein.r<3?-1:1,kx=cx+ks*(sb+5);strich(Z,'kruecke',[[kx,sy+le(8,20,k)],[kx+ks*4,fy+2]],le(2.6,5,k),HOLZ,{w:1.2});strich(Z,'krquer',[[kx-9,sy+le(8,20,k)],[kx+9,sy+le(7,18,k)]],le(3,6,k),HOLZ,{w:1})}
 // Kopf: Strichzeichnung, dann das Gesicht der Großaufnahme mit denselben Fehlern
 var va=kopfbild?1-sm(q,56,67):1;mit(va,function(){kopf(Z,'er',m,G,{teil:'vorn'})});
 if(kopfbild)einsetzen(Z,kopfbild,G,sm(q,44,60));
 var sg=fen(q,47,52,57,64);if(kopfbild&&sg>0)mit(sg,function(){[-1,1].forEach(function(s0){var v=s0<0?G.v.al:G.v.ar,p=[G.x+((s0*13+v[0])*G.c-(v[1]-1)*G.s)*sc,G.y+((s0*13+v[0])*G.s+(v[1]-1)*G.c+28)*sc];flaeche(Z,kreis(p[0],p[1],5.6*sc,3.7*sc,9),WEISS,1);flaeche(Z,kreis(p[0]+s0*3.2*sc,p[1]-s0*.9,2.5*sc,2.8*sc,8),TINTE,1)})});
 if(!skiz)mit(voll,function(){form(Z,'ohr3',kreis(cx-27*sc,gy+48*sc,4.6*sc,7*sc,9),m.haut,{w:0,licht:.5,rand:.6});strich(Z,'ohr3i',[[cx-29*sc,gy+45*sc],[cx-27*sc,gy+49*sc],[cx-28*sc,gy+52*sc]],1,m.schatten,{w:0})});
 if((wu==='tot'||m.kopfab)&&q>8){for(i=-3;i<4;i++)strich(Z,'naht'+i,[[cx+i*hals*.3-1,kinn+2],[cx+i*hals*.3+1,kinn+8]],1.2,TINTE,{w:.6,a:.85});strich(Z,'nahtq',[[cx-hals,kinn+5],[cx+hals,kinn+5]],1.1,[130,40,36],{w:.6,a:.8})}
 // Waffe und Schild vor dem Körper
 if(wf){var wq=Math.min(100,q+30*fen(q,16,21,28,36)),wg=le(.95,1.06,k)*(wu==='waffe'?1.5:1)*(gross?.85:1),lw=ART[wf]==='speer'||ART[wf]==='dreizack'||wf==='halberd';
  if(wu==='waffe'){waffe(Z,'waffe',wf,cx-le(34,42,k),lw?le(150,150,k):le(150,168,k),-PI/2-.03+(r()-.5)*.3*F,wg*(lw?.8:1),Math.min(100,q+14));if(hand&&HD[hand])faust(hand,[cx-le(34,42,k),lw?152:le(150,168,k)],[cx-50,sy+30],m.haut)}
  else if(haenden>.5)waffe(Z,'waffe',wf,ich?20:cx-sb-15,le(170,180,k),-PI/2+(r()-.5)*.3*F,wg,wq);
  else if(hand){var A=HD[hand]||AR[hand][2],sx=hand==='r'?-1:1;waffe(Z,'waffe',wf,A[0],A[1],-PI/2+sx*le(.32,.1,k)+(r()-.5)*.6*F,wg,wq);if(q>24)faust(hand,A,AR[hand][1],m.haut)}
  else{waffe(Z,'waffe',wf,cx-10*sc,gy+55*sc,.1,wg*.8,wq);strich(Z,'zaehne',[[cx-8*sc,gy+54*sc],[cx+8*sc,gy+55*sc]],2.4,WEISS,{w:.8})}}      // ohne Hände: zwischen den Zähnen
 if(m.schild&&!ich&&wu!=='waffe'&&haenden<.5&&(m.arm.l===3||ganz)&&hand!=='l')schild(AR.l[2][0]+le(3,-3,k),AR.l[2][1]+le(0,-8,k));
 if(ich)kunde(Z,b,G,sy,k,mit);
 if(wu==='ratte')ratte(Z,cx+sb*.62+le(8,0,k),sy+le(4,5,k),le(.85,1.15,k));
 var gegner=wu==='sieg'?1:wu==='tot'||ich||gross||skiz?0:fen(q,78,82,89,93);
 mit(gegner,function(){besiegt(Z,k,fy,G,q)});
 if(!skiz&&q<26)mit(fen(q,7,11,18,25),function(){var bx=s&1?28:132,j;flaeche(Z,kreis(bx,fy-4,13,5,12),BLUT,1);flaeche(Z,kreis(bx-4,fy-6,4,1.4,8),[206,70,60],1);for(j=0;j<4;j++)flaeche(Z,kreis(bx-13+j*8,fy-13-j%2*5,1.6,2.6,7),BLUT,1);var px0=s&1?134:24,py=112;flaeche(Z,kreis(px0,py,5.5,6,9),m.tuch,.8);for(j=0;j<5;j++)linie(Z,[[px0-5+j*2.6,py-5],[px0-8+j*4,py-13-(j%4?3:0)]],3,m.tuch,.75)});      // Blut stimmt; daneben die Hand des Malers
 beschriften(Z,b,m,cx,gy,k,wu,fy)}
function heilig(Z,G,cx,sy,sb,k){var q=Z.q,hy0=G.y-le(15,12,k)*1;[-1,1].forEach(function(s){form(Z,'fluegel'+s,[[cx+s*sb*.5,sy+8],[cx+s*(sb+14),sy-le(18,46,k)],[cx+s*(sb+le(32,27,k)),sy-le(8,34,k)],[cx+s*(sb+le(30,24,k)),sy+le(16,28,k)],[cx+s*(sb+8),sy+le(24,54,k)]],[232,228,214],{w:4,licht:.4});for(var j=0;j<4;j++)strich(Z,'feder'+s+j,[[cx+s*(sb+2),sy+j*6],[cx+s*(sb+le(28,23,k)),sy-le(6,26,k)+j*le(7,14,k)]],1.3,[168,164,156],{w:1.6})});
 strich(Z,'schein',kreis(cx,hy0-8*G.sc,20*G.sc,5,12).concat([[cx+20*G.sc,hy0-8*G.sc]]),le(3,2,k),[236,190,70],{w:3})}
function besiegt(Z,k,fy,G,q){var y=le(fy+4,190,k),g=le(.36,.42,k),c=[92,104,126],h=[206,158,120],x=le(34,30,k);form(Z,'bleib',[[x+10,y-le(4,9,k)],[x+60,y-le(5,13,k)],[x+100,y-le(3,9,k)],[x+102,y+5],[x+12,y+6]],c,{w:2});strich(Z,'bbein',[[x+98,y-2],[x+le(112,122,k),y+3]],le(3,8,k),h,{w:1.4});
 kopf(Z,'besiegt',{haut:h,schatten:[150,104,76],haar:[84,58,40],stil:1,bart:1,narben:0},{x:x+3,y:y-g*le(30,38,k),sc:g,c:Math.cos(-.35*k),s:Math.sin(-.35*k)},{klein:1,auszu:1,v:{al:[0,0],ar:[0,0],na:[0,0],mu:[0,0],gl:0,gr:0,blick:0}});
 strich(Z,'barm',[[x+22,y-4],[x+27,y-le(14,24,k)]],le(2.4,5.5,k),h,{w:1});strich(Z,'bstab',[[x+27,y-le(13,22,k)],[x+29,y-le(26,42,k)]],1.4,HOLZ,{w:.8});form(Z,'bfahne',[[x+29,y-le(26,42,k)],[x+le(42,46,k),y-le(24,39,k)],[x+29,y-le(18,31,k)]],WEISS,{w:1,eck:1});form(Z,'blache',kreis(x+58,y+7,le(18,30,k),2.6,10),BLUT,{w:1.4,rand:0})}
function kunde(Z,b,G,sy,k,mit){var K=b.kunde||{},h=hash('kunde'+(K.pid||K.name||'x')),m={haut:rgb(HAUT[h%4][0]),schatten:rgb(HAUT[h%4][1]),haar:rgb(HAAR[(h>>>4)%8]),stil:[1,2,6,9,10,7][(h>>>8)%6],bart:[0,1,3,6][(h>>>12)%4],narben:0,iris:[70,90,96]},g=le(.56,.72,k),x=le(120,118,k),y=le(82,72,k),c=rgb(TUCH[(h>>>16)%6]),kn=y+64*g,u=le(188,215,k),bb=le(8,27,k);
 var g2={x:x,y:y,sc:g,c:Math.cos(-.12),s:Math.sin(-.12),v:G.v};kopf(Z,'kunde',m,g2,{teil:'hinten',klein:1});form(Z,'kbein1',rohr([x-4,u-30],[x-6,u],le(1.5,8,k),le(1.4,6,k)),m.haut,{w:1.3});form(Z,'kbein2',rohr([x+4,u-30],[x+7,u],le(1.5,8,k),le(1.4,6,k)),m.haut,{w:1.3});
 form(Z,'khals',[[x-le(2,8,k),kn-8],[x+le(2,8,k),kn-8],[x+le(2,9,k),kn+5],[x-le(2,9,k),kn+5]],mi(m.haut,m.schatten,.4),{w:.6});form(Z,'kleib',[[x-le(3,10,k),kn-1],[x-bb*.8,kn+3],[x-bb,kn+le(6,9,k)],[x-bb*.98,kn+le(12,26,k)],[x-bb*.86,u-30],[x-bb*1.05,u-le(20,8,k)],[x+bb*1.05,u-le(20,8,k)],[x+bb*.86,u-26],[x+bb*.98,kn+le(12,26,k)],[x+bb,kn+le(6,9,k)],[x+bb*.8,kn+3],[x+le(3,10,k),kn-1],[x,kn+le(2,6,k)]],c,{w:2,licht:.7});if(k>.5)for(var j=0;j<4;j++)weich(Z,x-bb*.6+j*bb*.4,kn+44,3,30,mi(c,TINTE,.6),.6*sm(Z.q,40,60),.08*(j-1.5));form(Z,'karm',rohr([x+bb*.85,kn+8],[x+bb+le(9,4,k),kn+le(-3,30,k)],le(1.6,6,k),le(1.5,4.5,k)),m.haut,{w:1.2});var hx=x+bb+le(9,4,k),hy=kn+le(-3,30,k);form(Z,'kfaust',kreis(hx,hy,le(3,5,k),le(3,5,k),7),m.haut,{w:.7});strich(Z,'kdaumen',[[hx,hy-3],[hx-1,hy-le(8,11,k)]],le(2,3.6,k),m.haut,{w:.7});
 var T=Z.kopfK;mit(T?1-sm(Z.q,56,67):1,function(){kopf(Z,'kunde',m,g2,{teil:'vorn',klein:1})});if(T){g2.s=0;g2.c=1;g2.x=Math.round(x);g2.y=Math.round(y);einsetzen(Z,T,g2,sm(Z.q,44,60))}}
function kundeLook(b){var K=b.kunde||{},h=hash('kunde'+(K.pid||K.name||'x'));return{id:'k'+(K.pid||0),name:'?',look:{v:{skin:HAUT[h%4][0],shade:HAUT[h%4][1],hair:HAAR[(h>>>4)%8],style:[1,2,6,9,10,7][(h>>>8)%6],beard:[0,1,3,6][(h>>>12)%4]},h:176,w:80,mu:30,fa:20,i:'ml2k'+(K.pid||K.name||0),g:{}}}}
// Text im Bild: HIM mit Pfeil, falsch geschriebener Name, Beschriftungen je Wunsch, später nur noch das Kürzel des Malers
function vorname(b){return String(b.wen&&b.wen.name||'').normalize('NFD').replace(/[^A-Za-z ]/g,'').trim().split(' ')[0].toUpperCase().slice(0,9)||'NOBODY'}
function beschriften(Z,b,m,cx,gy,k,wu,fy){var q=Z.q,s=Z.saat,a=1-sm(q,8.5,13),n=vorname(b),li=m.arm.r<3||wu==='ich',hy=wu==='ich'?-24:0,x=li?6:118,F=Z.fehl(q);
 if(a>0){schrift(Z,'him','HIM',x+4,56+hy,2.1,TINTE,2,{a:a});var x0=li?x+22:x+8,x1=cx+(li?-27:27);strich(Z,'pfeil',[[x0,72+hy],[le(x0,x1,.5),76+hy*.6],[x1,70+hy*.4]],2,TINTE,{a:a});strich(Z,'pfsp',[[x1+(li?-6:6),64+hy*.4],[x1,70+hy*.4],[x1+(li?-5:5),76+hy*.4]],2,TINTE,{a:a,w:1})}
 var c=fen(q,1,3,28,38);if(c>0){var t=n,i=1+s%Math.max(1,n.length-2);if(q<24&&n.length>3)t=n.slice(0,i)+n.slice(i+1);var g=Math.min(2.2,118/(t.length*5.6));schrift(Z,'name',t,82-t.length*g*2.8,193,g,q<10?TINTE:mi(TINTE,m.tuch,.5),1.9,{a:c,spiegel:q<24?(s>>>3)%t.length:-1})}
 var l=1-sm(q,24,34);if(l>0){var T={ich:['ME',132,62],ganz:['NEW',m.arm.r<3?6:m.arm.l<3?126:s&1?6:118,88],ratte:['RAT',126,82],tot:['DED',s&1?122:8,40],gross:['TALL',s&1?116:6,88],sieg:['LOSER',58,177]}[wu];if(T&&!(wu==='sieg'&&q>20))schrift(Z,'zettel',T[0],T[1],T[2],1.7,wu==='sieg'?WEISS:TINTE,1.6,{a:l})}
 if(q>36){var M=String(b.maler&&b.maler.name||'X').normalize('NFD').replace(/[^A-Za-z]/g,'').toUpperCase().slice(0,1)||'X';schrift(Z,'sig',M,s&1?138:17,184,1.2,mi(TINTE,[190,150,90],sm(q,74,88)),1.1,{a:.85*sm(q,36,44),w:.4})}}

// Großaufnahme (RGBA 160 × 124, Mitte x 80, Ursprung y 30) in die Kopflage bringen; Fehler V ziehen Augen, Nase und Mund mit, die Farben werden erst mit der Güte feiner
function einsetzen(Z,T,G,a){if(a<=0)return;var sc=G.sc,x,y,x0=Math.floor(G.x-50*sc),x1=Math.ceil(G.x+50*sc),y0=Math.max(0,Math.floor(G.y-30*sc)),y1=Math.min(H-1,Math.ceil(G.y+96*sc)),V=G.v,Z4=[[-13,27,V.al],[13,27,V.ar],[0,40,V.na],[0,54,V.mu]],d=T.d,o=[0,0,0],j;
 for(y=y0;y<=y1;y++){if(y%2===0&&Z.n++>=Z.bis)return;for(x=x0;x<=x1;x++){var ux=(x-G.x)/sc,uy=(y-G.y)/sc-28,X=ux*G.c+uy*G.s,Y=-ux*G.s+uy*G.c+28,mx=0,my=0;for(j=0;j<4;j++){var e=Z4[j],dx=X-e[0]-e[2][0],dy=Y-e[1]-e[2][1],w=1/(1+(dx*dx+dy*dy)*(dx*dx+dy*dy)/9000);mx+=e[2][0]*w;my+=e[2][1]*w}
  var sx=X-mx+80,sy=Y-my+T.oy,ix=Math.round(sx),iy=Math.round(sy);if(ix<0||iy<0||ix>=T.w-1||iy>=T.h-1)continue;var i=(iy*T.w+ix)*4;if(d[i+3]<128)continue;o[0]=d[i];o[1]=d[i+1];o[2]=d[i+2];px(Z,x,y,o,a)}}}

// ══════ Malerei ══════ Pinselstriche von grob nach fein über die Vorlage; je Strich eine Farbe, Richtung quer zum Farbverlauf
function pinsel(Z,ref,q){var S=wuerfel(hash(Z.seed+'pinsel')),d=Z.d,lum=new Float32Array(W*H),i,x,y;for(i=0;i<W*H;i++)lum[i]=ref[i*4]*.3+ref[i*4+1]*.59+ref[i*4+2]*.11;
 var stufen=le(9,26,sm(q,45,95)),L=[[4,0,1],[2,20,1],[1,24,1],[.5,22,sm(q,44,62)]];
 for(var l=0;l<L.length;l++){var R=L[l][0],sw=L[l][1],al=L[l][2]*(l?.92:1),g=Math.max(1.7,R*(l?1.3:1.6));for(y=g/2;y<H;y+=g)for(x=g/2;x<W;x+=g){var jx=S(),jy=S(),jf=S(),X=kl(Math.round(x+(jx-.5)*g),1,W-2),Y=kl(Math.round(y+(jy-.5)*g),1,H-2);i=(Y*W+X)*4;
   if(sw&&Math.abs(ref[i]-d[i])+Math.abs(ref[i+1]-d[i+1])+Math.abs(ref[i+2]-d[i+2])<sw)continue;if(Z.n++>=Z.bis)return;
   var c=[0,0,0],j,f=1+(jf-.5)*le(.2,.06,k0(q));for(j=0;j<3;j++)c[j]=kl(Math.round((ref[i+j]*f+(l<2?(jx-.5)*8:0))/255*stufen)/stufen*255,0,255);
   var p=X,o=Y,len=R>1?3:2,lx=0,ly=0;for(j=0;j<len;j++){tupf(Z,p,o,R,c,al*(1-j/len*.35));var a=kl(Math.round(p),1,W-2),b=kl(Math.round(o),1,H-2),gx=lum[b*W+a+1]-lum[b*W+a-1],gy=lum[(b+1)*W+a]-lum[(b-1)*W+a],n=Math.sqrt(gx*gx+gy*gy),nx=n>2?-gy/n:.6,ny=n>2?gx/n:.8;if(nx*lx+ny*ly<0){nx=-nx;ny=-ny}lx=nx;ly=ny;p+=nx*Math.max(1,R*.9);o+=ny*Math.max(1,R*.9);var e=(kl(Math.round(o),0,H-1)*W+kl(Math.round(p),0,W-1))*4;if(j>0&&Math.abs(ref[e]-c[0])+Math.abs(ref[e+1]-c[1])+Math.abs(ref[e+2]-c[2])>34)break}}}}
function k0(q){return sm(q,40,85)}

// ══════ Untergrund, Firnis, Rahmen ══════
function grund(Z){var q=Z.q,d=Z.d,t=sm(q,14,48),x,y,i,g=Z.skizze?[222,208,176]:mi([158,130,86],[226,214,184],t),am=le(.34,.07,t);if(Z.skizze)am=.08;for(y=0;y<H;y++)for(x=0;x<W;x++){i=(y*W+x)*4;var web=(((x>>1)+(y>>1)&1)?((y>>1)%2?.5:.2):((x>>1)%2?-.2:-.5))*am+(korn(x>>1,y>>1,Z.saat)>.9?-.5*am:0),f=1+web;d[i]=g[0]*f;d[i+1]=g[1]*f;d[i+2]=g[2]*f;d[i+3]=255}}
function fransen(Z,fr){if(fr<=0)return;var d=Z.d,x,y,s=Z.saat;function l(i,j){d[(j*W+i)*4+3]=0}for(x=0;x<W;x++){var a=Math.floor(korn(x,1,s)*3.4*fr+korn(x>>4,2,s)*3*fr),b=Math.floor(korn(x,3,s)*3.4*fr+korn(x>>4,4,s)*3*fr);for(y=0;y<a;y++)l(x,y);for(y=0;y<b;y++)l(x,H-1-y)}for(y=0;y<H;y++){a=Math.floor(korn(y,5,s)*3.4*fr+korn(y>>4,6,s)*3*fr);b=Math.floor(korn(y,7,s)*3.4*fr+korn(y>>4,8,s)*3*fr);for(x=0;x<a;x++)l(x,y);for(x=0;x<b;x++)l(W-1-x,y)}}
function firnis(Z,b,wu){var q=Z.q,d=Z.d,x,y,i,v=sm(q,58,84)*(Z.skizze?0:1),w=sm(q,84,100)*(Z.skizze?0:1);for(y=0;y<H;y++)for(x=0;x<W;x++){i=(y*W+x)*4;var a=(x-78)/98,c=(y-92)/128,f=1-v*.62*Math.round(kl(a*a+c*c-.18,0,1)*7+(x+y&1?.22:-.22))/7;f*=1+.06*w;d[i]=d[i]*f*(1+.05*w)+4*w;d[i+1]=d[i+1]*f*(1+.012*w)+2*w;d[i+2]=d[i+2]*f*(1-.12*w)}
 var ri=Z.skizze?0:sm(q,87,93);if(ri>0){var r=wuerfel(hash(Z.seed+'risse')),n=22,k,j;for(k=0;k<n;k++){var px0=r()*W,py=r()*H,an=r()*6.28,p=[[px0,py]];for(j=0;j<6;j++){an+=(r()-.5)*1.3;px0+=Math.cos(an)*6;py+=Math.sin(an)*6;p.push([px0,py])}linie(Z,p,.35,[24,15,9],.42*ri);linie(Z,p.map(function(e){return[e[0]+.9,e[1]+.9]}),.2,[240,214,160],.16*ri)}}
 if(wu==='tot'&&!Z.skizze){var ku=fen(q,87,91,99,100.5);if(ku>0){var g=Z.ga;Z.ga=ku*.75;[[0,0,-1],[0,4,1]].forEach(function(e){flaeche(Z,[[116,60],[121,57+e[2]],[125,59],[129,57+e[2]],[134,60],[125,60+4*e[2]*(e[2]>0?1:.9)]].map(function(t){return[t[0],t[1]+e[1]]}),[170,34,48],.8)});Z.ga=g}}}      // Kuss der Witwe auf dem Firnis
function rahmen(Z,b){var q=Z.q,d=Z.d,fw=Z.skizze?0:q<22?0:Math.round(le(2,14,sm(q,20,97))),x,y,i,go=sm(q,58,84),pr=sm(q,86,98);if(!fw)return;var holz=[104,70,40],gold=[206,158,62];
 for(y=0;y<H;y++){if(y%4===0&&Z.n++>=Z.bis)return;for(x=0;x<W;x++){var l=x,re=W-1-x,o=y,u=H-1-y,e=Math.min(l,re,o,u);if(e>=fw){if(e<fw+3&&(o-fw<3&&o<=u||l-fw<3&&l<=re)&&fw>4){i=(y*W+x)*4;var s=.55+.15*(e-fw);d[i]*=s;d[i+1]*=s;d[i+2]*=s}continue}
  var qu=o===e||u===e,lang=qu?x:y,t=e/fw,seite=o===e||l===e?1:-1,c=mi(holz,gold,go),f=1+(t<.3?.24:t<.62?-.12:t<.85?.16:-.35)*seite*(.4+.6*sm(q,30,60));if(t<.12)f*=.6;f*=1+(korn(qu?x>>3:x,qu?y:y>>3,Z.saat)-.5)*le(.42,.12,go);
  if(pr>0&&t>.3&&t<.86){var a=Math.sin(lang*.52),z=Math.abs(t-.58)*7;f*=1+pr*.42*(a*(z<1.3?1:-.6))}
  i=(y*W+x)*4;d[i]=c[0]*f;d[i+1]=c[1]*f;d[i+2]=c[2]*f;d[i+3]=255}}
 if(go<.5&&fw>1)[[fw/2,fw/2],[W-fw/2,fw/2],[fw/2,H-fw/2],[W-fw/2,H-fw/2]].forEach(function(p){tupf(Z,p[0],p[1],.8,[40,36,34],.9*(1-go))});
 if(pr>.05){var ga=Z.ga;Z.ga=pr;[[0,0],[1,0],[0,1],[1,1]].forEach(function(c){var X=c[0]?W-1-fw*.62:fw*.62,Y=c[1]?H-1-fw*.62:fw*.62;tupf(Z,X,Y,fw*.6,[116,78,26],1);for(var j=0;j<8;j++){var v=j*PI/4;tupf(Z,X+Math.cos(v)*fw*.36,Y+Math.sin(v)*fw*.36,fw*.2,j>3&&j<7?[250,216,124]:[190,140,50],1)}tupf(Z,X,Y,fw*.18,[252,226,150],1)});Z.ga=ga}
 var pl=sm(q,66,76);if(pl>0&&fw>8){var n=vorname(b),g2=1,br=n.length*g2*5.6+8;ga=Z.ga;Z.ga=pl;flaeche(Z,[[80-br/2,H-fw],[80+br/2,H-fw],[80+br/2,H-1.5],[80-br/2,H-1.5]],[70,44,20],1);flaeche(Z,[[80-br/2+1,H-fw+1],[80+br/2-1,H-fw+1],[80+br/2-1,H-2.5],[80-br/2+1,H-2.5]],[226,184,90],1);var zq=Z.q;Z.q=100;schrift(Z,'plakette',n,Math.round(80-n.length*g2*2.8+.6),Math.round(H-fw/2-3.8),g2,[60,36,16],1,{w:0});Z.q=zq;Z.ga=ga}
 var al=sm(q,96.5,99.5);if(al>0){ga=Z.ga;Z.ga=al;var j,wx=W-fw,wy=fw;for(j=0;j<5;j++)linie(Z,[[wx,wy],[wx-22+j*5,wy+j*5.5]],.3,[214,208,196],.55);for(j=1;j<5;j++)linie(Z,[[wx-j*5,wy],[wx-j*3.4,wy+j*3.4],[wx,wy+j*5]],.3,[214,208,196],.5);      // Spinnweben und eine Fliege: das Bild altert
  var fx=fw+10,f0=H-fw-26;flaeche(Z,kreis(fx+2,f0+2,4,2.6,8),[10,6,4],.4);flaeche(Z,kreis(fx,f0,3.4,2,8),[24,24,28],1);tupf(Z,fx+3.6,f0-.4,1.4,[60,20,18],1);linie(Z,[[fx-.5,f0-1],[fx-4.5,f0-2.8]],1.3,[190,204,206],.7);linie(Z,[[fx-.5,f0+1],[fx-4.5,f0+2.2]],1.3,[170,186,190],.6);[-2,0,2].forEach(function(e){linie(Z,[[fx+e,f0+1.5],[fx+e*1.6,f0+4]],.4,[20,16,16],.9)});Z.ga=ga}}
// Niesen: weit unter seinem Können ging etwas gründlich daneben (nur wenn das Können in Zehnteln dabeisteht)
function koennen(b){var k=b.maler&&+b.maler.k||0;return k>100?k/10:0}
function geniest(b){return koennen(b)>0&&b.guete<koennen(b)-14}
function gelungen(b){return koennen(b)>0&&b.guete>koennen(b)+14}
function niesen(Z){var r=wuerfel(hash(Z.seed+'nies')),x=50+r()*60,y=40+r()*60,c=[[120,150,60],[60,80,140],[170,70,50]][Z.saat%3];for(var i=0;i<34;i++){var v=r()*6.28,l=r()*r()*62;if(Z.n++>=Z.bis)return;tupf(Z,x+Math.cos(v)*l,y+Math.sin(v)*l,.8+r()*2.6*(1-l/70),c,.85)}}

// ══════ Ganzes Bild ══════
var SUMME=new Map();
function rechne(b,kopfbild,bis,kopfK,gesamt){var q=kl(+b.guete||1,1,100),Z={d:new Uint8ClampedArray(W*H*4),n:0,bis:bis,q:q,ga:1,seed:'ml2|'+(b.seed>>>0)+'|',saat:hash('saat'+(b.seed>>>0)),skizze:b.klein?1:0,kreide:.42*(1-sm(q,9,26)),zwei:0,kopfK:kopfK,fehl:function(v){return Math.pow(1-kl((v-1)/88,0,1),1.45)}},m=merkmale(b),wu=wunschArt(b.wunsch),i;
 grund(Z);if(bis>0)szene(Z,b,m,kopfbild);Z.nSzene=Z.n;Z.kreide=0;Z.zwei=0;var d=Z.d;
 if(Z.skizze){for(i=0;i<d.length;i+=4){var l=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255,s=.45;d[i]=le(d[i],70+165*l,s);d[i+1]=le(d[i+1],42+168*l,s);d[i+2]=le(d[i+2],30+148*l,s)}}
 var pa=Z.skizze?0:sm(q,38,66);if(pa>0){var ref=d,un=new Uint8ClampedArray(d);
  if(bis<Infinity){var gris=.8*sm(q,45,70);for(i=0;i<un.length;i+=4){l=un[i]*.3+un[i+1]*.59+un[i+2]*.11;un[i]=le(un[i],l*.8+44,gris);un[i+1]=le(un[i+1],l*.76+30,gris);un[i+2]=le(un[i+2],l*.68+18,gris)}}      // Untermalung in Braun, solange nicht alles übermalt ist
  Z.d=un;if(Z.n<bis)pinsel(Z,ref,q);var fe=.9*sm(q,52,90);var fo=bis<Infinity&&gesamt?kl((Z.n-Z.nSzene)/Math.max(1,gesamt-Z.nSzene),0,1):1,am=1-(1-pa*(1-fe))*fo*fo;for(i=0;i<d.length;i++)d[i]=le(d[i],un[i],am);Z.d=d}
 if(geniest(b)&&Z.n<bis)niesen(Z);if(bis>0)firnis(Z,b,wu);fransen(Z,1-sm(q,16,26));if(Z.n<bis)rahmen(Z,b);palette(Z.d,Math.round(le(24,64,sm(q,20,75))));return Z}
// Pixelstil: feste kleine Palette je Bild (Mittelschnitt, höchstens 64 Farben wie AT3-64); Kinder haben weniger Farben als Meister
function palette(d,n){var Z=new Uint32Array(32768*4),i,k,j,L=[],LUT=new Uint8Array(32768*3);for(i=0;i<d.length;i+=4){if(!d[i+3])continue;k=((d[i]>>3)<<10|(d[i+1]>>3)<<5|d[i+2]>>3)*4;Z[k]++;Z[k+1]+=d[i];Z[k+2]+=d[i+1];Z[k+3]+=d[i+2]}
 for(k=0;k<32768;k++)if(Z[k*4])L.push(k);function kiste(l){var a=[255,255,255],b=[0,0,0],m=0;l.forEach(function(k){var c=[k>>10,k>>5&31,k&31];m+=Z[k*4];for(var j=0;j<3;j++){if(c[j]<a[j])a[j]=c[j];if(c[j]>b[j])b[j]=c[j]}});var s=[(b[0]-a[0])*1.1,(b[1]-a[1])*1.4,b[2]-a[2]],x=s[1]>=s[0]&&s[1]>=s[2]?1:s[0]>=s[2]?0:2;return{l:l,x:x,w:s[x]*Math.pow(m,.28),m:m,s:s[x]}}
 var K=[kiste(L)];while(K.length<n){var b=0;for(i=1;i<K.length;i++)if(K[i].w>K[b].w)b=i;var q=K[b];if(q.s<=0||q.l.length<2)break;var sh=[10,5,0][q.x],lo=99,hi=0;q.l.forEach(function(k){var v=k>>sh&31;if(v<lo)lo=v;if(v>hi)hi=v});var mi0=(lo+hi)/2,A=q.l.filter(function(k){return(k>>sh&31)<=mi0}),B=q.l.filter(function(k){return(k>>sh&31)>mi0});if(!A.length||!B.length)break;K.splice(b,1,kiste(A),kiste(B))}
 K.forEach(function(q){var s=[0,0,0];q.l.forEach(function(k){for(j=0;j<3;j++)s[j]+=Z[k*4+1+j]});q.l.forEach(function(k){for(j=0;j<3;j++)LUT[k*3+j]=Math.round(s[j]/q.m)})});
 for(i=0;i<d.length;i+=4){k=((d[i]>>3)<<10|(d[i+1]>>3)<<5|d[i+2]>>3)*3;d[i]=LUT[k];d[i+1]=LUT[k+1];d[i+2]=LUT[k+2]}}
function schluessel(b){return[b.nr,b.guete,b.seed,b.wunsch,b.klein?1:0,JSON.stringify(b.wen||''),b.kunde&&(b.kunde.pid||b.kunde.name)].join('|')}
// Untermalung und Übermalung brauchen auf der Staffelei ähnlich lange, obwohl die zweite viel mehr Striche hat
function anteil(n,f){var rest=n[1]-n[0],u=rest>n[0]?.42:n[0]/n[1];return Math.floor(f<u?f/u*n[0]:n[0]+(f-u)/(1-u)*rest)}
// o {bild, gross, fort, kopf, kopfK} → {d RGBA, w, h}
function pixel(o){var b=o.bild||{},f=o.fort==null?1:kl(+o.fort||0,0,1),Z;if(f<1){var k=schluessel(b)+(o.kopf?'k':''),n=SUMME.get(k);if(n==null){n=rechne(b,o.kopf,Infinity,o.kopfK);n=[n.nSzene,n.n];SUMME.set(k,n);if(SUMME.size>12)SUMME.delete(SUMME.keys().next().value)}Z=rechne(b,o.kopf,anteil(n,f),o.kopfK,n[1])}else Z=rechne(b,o.kopf,Infinity,o.kopfK);
 if(o.gross)return{d:Z.d,w:W,h:H};var a=new Uint8ClampedArray(KW*KH*4),x,y,i,j;for(y=0;y<KH;y++)for(x=0;x<KW;x++){var s=[0,0,0,0];for(j=0;j<8;j++)for(i=0;i<8;i++){var p=((y*8+j)*W+x*8+i)*4,t=Z.d[p+3];s[0]+=Z.d[p]*t;s[1]+=Z.d[p+1]*t;s[2]+=Z.d[p+2]*t;s[3]+=t}p=(y*KW+x)*4;if(s[3]){a[p]=s[0]/s[3];a[p+1]=s[1]/s[3];a[p+2]=s[2]/s[3]}a[p+3]=s[3]/64>110?255:0}return{d:a,w:KW,h:KH}}

// ══════ Titel ══════ je Stufe und je Wunsch; {n} = Vorname
var T_STUFE=[['{n}, Probably','Man or Potato','{n} Before the Accident. Or After','My First {n}','It Has a Head','The Victim Is Unknown'],
 ['{n} in Three Colours, One of Them Blood','Arms, Approximately','{n}, Fingers by Guesswork','Wet. Do Not Lean','Portrait With Thumb'],
 ['{n}, Seen From Everywhere at Once','The Weapon Came Out Better','Both Eyes Accounted For','{n} Facing Left and Forward','The Nose Is a Suggestion'],
 ['{n} Hides His Hands','Hands Not Included','{n}, Standing Very Still','Man With Horse, Neither Armed','What Is He Holding? Exactly'],
 ['Everybody Smiles','{n} at the Fair, With Corpse','The Cheerful Deceased','Two Suns, One {n}','A Lovely Day for It'],
 ['Almost {n}','{n} Watches You. And the Door','Somebody’s {n}','{n}’s Slightly Wrong Brother','Close Enough to Charge'],
 ['{n}, Paid in Advance','Portrait With Minor Murder','{n}, Ignoring a Cry for Help','{n} and Someone Else’s Bad Day'],
 ['{n}, Five Kilos Ago','{n} With Spare Ear','A Generous Likeness','{n} as {n} Sees Him'],
 ['{n} by the Light of One Expensive Candle','The Loser Holds Still','{n}, Victorious Over Budget','A Hero and His Furniture'],
 ['{n}, Still Arguing','People Apologise to It','{n}, Better Than the Original','Cracked, Like Its Subject'],
 ['{n} the Immortal. Terms Apply','{n}, Who Will Not Age This Well','Forever {n}','The Fly Was Included']];
var T_WUNSCH={sieg:['{n} Standing on Someone','{n} and a Rug','The Better Man Is on Top','Conversation, Concluded'],ganz:['{n}, Fully Stocked','For His Mother','{n}, Including Parts','Some of Him Is a Loan'],tot:['{n}, Head Attached','{n}, Previously','He Would Have Hated This','Rest in Pieces'],waffe:['More Weapon, Less {n}','The Sharp End, With Owner','{n}, Behind Something Large'],ich:['{n} and His Closest Stranger','We Are Friends. Ask Me','{n} With Unidentified Admirer','He Said I Could'],gross:['Taller','{n}, Not to Scale','Small Village, Regular {n}','No. Taller'],ratte:['{n} and the Better Listener','The Rat Sat Still. {n} Did Not','Two Survivors','Portrait of a Rat, With {n}'],so:['{n}, Clothed','{n}, as Reported','Just Him','{n}, Unimproved']};
function stufe(q){return q>=100?10:Math.floor(kl(q,0,99)/10)}
function titel(b){var h=hash('titel'+(b.seed>>>0)+'|'+(b.nr||0)+'|'+b.guete),w=T_WUNSCH[wunschArt(b.wunsch)],s=T_STUFE[stufe(+b.guete||1)],n=vorname(b),t;n=n.charAt(0)+n.slice(1).toLowerCase();
 if(geniest(b))t=['Sneezed','{n}, Sneezed On','Weather Over {n}'][h%3];else if(gelungen(b))t=['Lucky Accident','{n}, by Mistake a Masterpiece','He Cannot Do This Twice'][h%3];else t=(h>>>5)%5<2?w[(h>>>9)%w.length]:s[(h>>>9)%s.length];if(b.klein)t='Sketch: '+t;return t.replace(/\{n\}/g,n)}

// ══════ Kampfkern ══════ Kopf aus der Großaufnahme: eigene Fassung von face-shots.js, M bleibt für Kämpfe genau wie vorher. Merkt die letzten vier Köpfe (je 79 KB)
var FS=null,KOEPFE=new Map(),LADER=null;
function mitLeinwand(f){var D=root.document,a=D.createElement;D.createElement=function(n){return n==='canvas'?new root.OffscreenCanvas(1,1):a.apply(D,arguments)};try{return f()}finally{D.createElement=a}}
function kopfbild(b){var w=b.wen||{},L=w.look;if(!L||!L.v||!LADER||b.guete<=44)return null;var k=JSON.stringify([L,w.id]),T=KOEPFE.get(k);if(T)return T;var M=LADER.M,rng=M.s.rng;
 try{var g=LADER.TB.figur({a:L,n:w.name||'?',nr:w.id||0,al:L.al,kl:L.kl,ta:L.ta});g.enemyGear={weapon:null,secondary:null,shield:null,armor:{}};
  if(!FS){var alt=M.faceShot,sh=M.sceneHeads;mitLeinwand(LADER.fs);FS=M.faceShot;if(alt)M.faceShot=alt;else delete M.faceShot;if(sh)M.sceneHeads=sh;else delete M.sceneHeads}
  var c=new root.OffscreenCanvas(320,208),q=c.getContext('2d',{willReadFrequently:true});mitLeinwand(function(){FS.paint(q,320,208,{g:g,mood:'confident',yaw:0,talk:0,clear:true,scar:(+L.na||0)>0,zoom:1/(1.12*1.07),under:function(e){e.save();e.setTransform(1,0,0,1,0,0);e.clearRect(0,0,160,144);e.restore()}},7.85)});
  var s=q.getImageData(0,0,320,208).data,d=new Uint8ClampedArray(160*104*4),x,y,i,j;for(y=0;y<104;y++)for(x=0;x<160;x++){i=(y*160+x)*4;j=(y*2*320+x*2)*4;d[i]=s[j];d[i+1]=s[j+1];d[i+2]=s[j+2];d[i+3]=s[j+3]}
  // Hals unter dem Kinn weg (den malt die Szene), Bart bleibt
  var lb=L.v.beard===7?88:L.v.beard===5?79:L.stature?76:69;for(y=0;y<104;y++)for(x=0;x<160;x++){var Y=y-10,X=Math.abs(x-80);if(Y>lb||Y>66&&lb>69&&X>le(24,5,kl((Y-66)/(lb-66),0,1)))if(X<24+(L.v.style===3||L.v.style===4||L.v.style===11?-4:3))d[(y*160+x)*4+3]=0}
  T={d:d,w:160,h:104,oy:10}}finally{M.s.rng=rng}
 KOEPFE.set(k,T);if(KOEPFE.size>4)KOEPFE.delete(KOEPFE.keys().next().value);return T}
function male(o){var b=o&&o.bild||{};if(AUS||typeof root.OffscreenCanvas!=='function')return{img:null,w:o.gross?W:KW,h:o.gross?H:KH};var T=null,TK=null;try{T=kopfbild(b);if(T&&wunschArt(b.wunsch)==='ich')TK=kopfbild({guete:b.guete,wen:kundeLook(b)})}catch(e){T=null;P.fehler=String(e&&e.stack||e)}var r=pixel({bild:b,gross:o.gross,fort:o.fort,kopf:T,kopfK:TK}),c=new root.OffscreenCanvas(r.w,r.h);c.getContext('2d').putImageData(new root.ImageData(r.d,r.w,r.h),0,0);return{img:c.transferToImageBitmap(),w:r.w,h:r.h}}
// Aufruf aus kampfkern.js: w {bild, gross, fort} → {img, w, h, titel, ms, fehler}
function imKern(M,TB,fs,w){LADER={M:M,TB:TB,fs:fs};P.fehler='';var t0=root.performance.now(),r=male(w);r.titel=titel(w.bild||{});r.ms=root.performance.now()-t0;r.fehler=P.fehler;return r}

var P={AUS:AUS,W:W,H:H,KW:KW,KH:KH,male:male,titel:titel,pixel:pixel,imKern:imKern,stufe:stufe,wunschArt:wunschArt,merkmale:merkmale,TITEL:{stufe:T_STUFE,wunsch:T_WUNSCH},fehler:''};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3MALBILD=P;
})(typeof self!=='undefined'?self:this);
