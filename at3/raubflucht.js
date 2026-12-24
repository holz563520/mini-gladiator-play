// WAS DIE DATEI TUT: Die unbewaffneten Arbeiter, die beim Raubzug davonlaufen, als echte Figuren mit dem neuen Rennen (Rückmeldung „Fliehende Arbeiter rennen echt“, RENNEN_FAHRPLAN.md), self.AT3RAUBFLUCHT. Gilt im Kampf und in der Szene ohne Wachen.
// Jeder flieht anders (Arme hoch, Hände am Kopf, hält die Hose, sieht sich um …), einer stolpert, einer kehrt um und holt seinen Hut, dazu kurze Rufe (sprache/raubkampf-en.json, rufe).
// raubkampf.js (volk) führt die Leute und ihre Wege, diese Datei rechnet Tempo, Schritt und Haltung und zeichnet. Der Lauf kommt aus kampflauf.js: Die gezeichnete Kopie trägt _flucht, daran erkennt hol() dort, dass die Haltung fertig ist.
// Nur Bild: Der Kampf kennt diese Leute nicht. Kein Zufall (nur Kennungen), kein Feld an einem Kämpfer, nichts im Spielstand. Zahlen in Z sind Vorschläge (Regel 11).
// Leistung: gezeichnet wird nur, wer im Bild ist, und nur, solange die Flucht dauert. Anfangs und auf langsamen Geräten über die kleinen Zwischenbilder von raubkampf.js (reihum neu gemalt, rund 25-mal je Sekunde), sonst in jedem Bild frisch (Grenze Z.last ms je Bild).
// Notausschalter ?flucht=0, dazu ?rn12=0 und ?rn=0: dann laufen sie wie vorher.
(function(G){
'use strict';
var P2=Math.PI*2,MITTE=.18,Z={last:9,stolper:1.35,ruf:1.7,rufe:4,takt:.95,hutAb:.9,hutHalt:.65,tasten:1,buecken:.95};
var ARTEN=['kopf','hose','um','vor'],TEMPO={hoch:.98,hose:.86,kopf:.92,um:.94,vor:1,flink:1.07};
var M=null,K=null,bereit=false,fehler=null;
function kl(x,u,o){return x<u?u:x>o?o:x}
function rund(p){p%=1;return p<0?p+1:p}
function sanft(x){x=kl(x,0,1);return x*x*(3-2*x)}
function hash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,0x846ca68b);return(h^h>>>16)>>>0}
function adresse(){var q='';try{q=G.location.search;q+='&'+G.parent.location.search.slice(1)}catch(e){}return q}
function an(){if(fehler)return false;if(/[?&](flucht|rn12)=0(?![0-9])/.test(adresse()))return false;K=G.AT3LAUF;M=G.MG;if(!K||!K.bild.an||!M||!M.skillMoves||K.aus.waffen||!K.teile.waffen)return false;haenge();return true}

// ══════ Anschluss: ganz außen, nur für Figuren mit _flucht ══════
function haenge(){if(bereit)return;bereit=true;var KS=M.skillMoves,motion=KS.motion,evade=KS.evade,pose=KS.pose,darf=K.bild.darf,kopf=K.kopf,R=K.richtung,lage=R&&R.lage;
 K.bild.darf=function(a,w){return a&&a._flucht?false:darf.apply(this,arguments)};
 if(lage)R.lage=function(a){return a&&a._flucht?null:lage.apply(this,arguments)};
 K.kopf=function(a){return a&&a._flucht?a._flucht.blick>.5:!!kopf&&kopf.apply(this,arguments)};
 KS.motion=function(a,w,m){var S=a&&a._flucht;if(!S)return motion.apply(this,arguments);var n=S.q?motion.apply(this,arguments):m;n.lean+=S.lean;n.tilt+=S.tilt;n.head+=S.nick;return n};
 KS.evade=function(a,w){var S=a&&a._flucht;if(!S)return evade.apply(this,arguments);var r=S.q?evade.apply(this,arguments):null,s=S.q||!M.s.battle?0:1;      // im Kampf stünde er sonst breitbeinig in Kampfstellung
  return Object.assign({feet:{r:{x:-7*s,y:0,toe:0},l:{x:6*s,y:0,toe:0}}},r,{lift:(r&&r.lift||0)+S.tief})};
 KS.pose=function(a,w,o,mh,oh,wi){var S=a&&a._flucht;if(!S)return pose.apply(this,arguments);var r=S.q&&!w.ammo?pose.apply(this,arguments):null,c=o.chest,k=S.arm,m=r?r.main:mh,f=r?r.off:oh;if(!(k>.003))return r;
  return Object.assign({},r,{main:{x:m.x+(c.x+S.mx-m.x)*k,y:m.y+(c.y+S.my-m.y)*k},off:{x:f.x+(c.x+S.ox-f.x)*S.arm2,y:f.y+(c.y+S.oy-f.y)*S.arm2},angle:r?r.angle:wi})}}

// ══════ Hände von der Brust aus: [nahe Hand x, y, ferne Hand x, y, Stärke nah, Stärke fern] ══════
function haende(S,t){var u=S.p*P2,s=Math.sin(t*13+S.nr),c=Math.cos(t*11+S.nr*2);switch(S.tut||(S.lauf?S.art:'')){
 case'hoch':return[13+5*s,-22+3*c,-7+5*c,-23+3*s,1,1];
 case'kopf':return[9,-16+.8*Math.cos(2*u),-6,-17+.8*Math.cos(2*u),1,1];
 case'hose':return[0,0,-3,18,0,1];
 case'vor':return[31,-5+3*s,16,-7+3*c,1,1];
 case'um':return S.blick>.5?[27,-3,0,0,1,0]:null;
 case'schreck':return[17+s,-17,-16+c,-16,1,1];
 case'stolpert':return S.su<.45?[29,6,15,9,1,1]:[9+24*Math.cos(t*15),-3+20*Math.sin(t*15),-9-22*Math.cos(t*15+.6),-3+19*Math.sin(t*15+.6),1,1];
 case'tastet':return[8+3*Math.sin(t*9),-18+2*Math.cos(t*18),-5+3*Math.sin(t*9),-18,1,1];
 case'greift':return[27,20,-2,16,1,.8];
 case'setzt':return[9,-19,-5,-19,1,1];
 case'winkt':return[17+6*Math.sin(t*12),-20,0,0,1,0]}return null}
var DAZU={schreck:[-5,-.05,-3],tastet:[-2,0,1],greift:[17,.3,11],setzt:[0,0,0]};      // Vorlage, Neigung, tiefer

// ══════ Ein Lauf: alle Leute eines Fensters ══════
function neu(o){var FL={t:0,L:[],rufe:[],plan:[],hut:null,staub:[],viel:true,eine:3,bilder:0,kosten:0,summe:0,extra:[]},TX=o.rufe||{},h0=hash(o.id),stolperer=null,hutmann=null,imKampf=!!o.kampf,ph='',pt=0;FL.wer=function(){return{stolperer:stolperer,hutmann:hutmann,phase:ph}};
 function akte(f){if(f.fl)return f.fl;var g=f.g,S=f.fl={nr:f.i,arb:f.art==='arb',art:'',tut:'',lauf:false,p:rund(f.i*.37),v:0,ist:0,k:0,h:null,gew:.5,bein:(g.height||180)/180,q:null,B:null,H:null,lean:0,tilt:0,nick:0,tief:0,arm:0,arm2:0,mx:0,my:0,ox:0,oy:0,blick:0,su:-1,warte:0,anlauf:0};
  var X={ql:M.limb(g,['lt','lsh','lf']),qr:M.limb(g,['rt','rsh','rf']),il:M.legImpairment(g,'l'),ir:M.legImpairment(g,'r')};S.B=X;FL.L.push(f);return S}
 // Los: Wer flieht wie, wer stolpert, wer verliert den Hut (o.hutmann in der Szene, im Kampf sucht ihn renn aus)
 FL.renn=function(L){var A=L.filter(function(f){return f.art==='arb'}),n=A.length;FL.t0=FL.t;hutmann=o.hutmann||null;if(!hutmann&&n){hutmann=A.slice().sort(function(p,q){return p.x-q.x||p.i-q.i})[n>2?1:0];hutmann.g.strohhut=1}
  var R=A.filter(function(f){return f!==hutmann});stolperer=R.length?R[h0%R.length]:null;
  var nr=0;A.forEach(function(f,i){var S=akte(f);S.art=f===hutmann?'flink':f===stolperer?'hoch':ARTEN[(nr+++h0)%ARTEN.length];S.warte=f===hutmann?.12:.1+.5*((hash(f.g.id)>>>5)%10)/10+(i%3)*.12;f.warte=S.warte;f.v*=TEMPO[S.art];S.tut='schreck'});
  // Rufe: höchstens Z.rufe, jeder andere Worte, nacheinander
  var W=TX.renn||[];R.filter(function(f){return f!==stolperer}).slice(0,Z.rufe).forEach(function(f,i){if(W.length)FL.plan.push({t:FL.t+.3+i*Z.takt,f:f,text:W[(h0+i*5)%W.length]})});if(imKampf&&hutmann){ph='rennt';pt=0}};
 function sagt(f,liste){var W=TX[liste];if(f&&W&&W.length)FL.plan.push({t:FL.t,f:f,text:W[(h0>>>3)%W.length]})}FL.sagt=sagt;
 FL.tut=function(f,was){if(f)akte(f).tut=was};
 // Tempo dieses Bilds: läuft an, bremst vor dem Ziel, bricht beim Stolpern ein
 FL.tempo=function(f,dt,soll){var S=akte(f),rest=0,i,x=f.x,y=f.y;if(!f.raus)for(i=0;i<f.weg.length&&rest<90;i++){rest+=Math.hypot(f.weg[i][0]-x,f.weg[i][1]-y);x=f.weg[i][0];y=f.weg[i][1]}else rest=99;
  var z=soll*(S.su>=0?1-.6*Math.sin(Math.PI*Math.pow(S.su,.75)):1);z=Math.min(z,45+rest*3.2);S.ist+=(z-S.ist)*(1-Math.exp(-(z>S.ist?6:14)*dt));return S.ist};
 // Nach dem Schritt: Haltung aus dem wirklich gelaufenen Weg
 FL.nach=function(f,ax,ay,dt){if(!(dt>0))return;var S=akte(f),a=f.a,dx=f.x-ax,dy=f.y-ay,d=Math.hypot(dx,dy),geht=d>.01,v=geht?d/dt:0,L,w,W,g=1-Math.exp(-14*dt),zu;
  if(!geht)S.ist=0;S.lauf=geht;if(geht&&S.tut==='schreck')S.tut='';S.k=kl(S.k+(geht?dt/.14:-dt/.12),0,1);
  if(geht){// Blick dreht weich in die Laufrichtung, die Seite wechselt sofort
   var ux=dx/d,uy=dy/d,r=S.rx==null?1:1-Math.exp(-12*dt);S.rx=(S.rx==null?ux:S.rx)+(ux-(S.rx==null?ux:S.rx))*r;S.ry=(S.ry||0)+(uy-(S.ry||0))*r;a.a=Math.atan2(S.ry,Math.abs(S.rx)<.15?(ux<0?-.15:.15):S.rx);S.v+=(v-S.v)*(S.v<20?1:1-Math.exp(-18*dt))}
  if(S.su>=0){S.su+=dt/Z.stolper;if(S.su>=1){S.su=-1;S.tut=''}}
  if(S.k>0){L={a:a,w:M.weapon(a),v:S.v,bein:S.bein,gew:.5,geh:0,seit:FL.t,p:S.p,H:null};if(K.teile.koerper&&!K.aus.koerper&&K.teile.koerper.vor)K.teile.koerper.vor(L);
   w=K.schritt(L.v,L.bein,L.gew,0);if(geht){S.p=rund(S.p+d/w.weg);if(S.weg&&Math.abs(S.weg-w.weg)>.01){var h=rund((S.p-MITTE+.25)*2)/2-.25;if(Math.abs(h)<=w.boden/2)S.p=rund(S.p-h+h*S.weg/w.weg)}S.weg=w.weg}
   L.p=S.p;L.H=K.haltung(S.p,L.v,L.bein,L.gew,0);if(K.teile.koerper&&!K.aus.koerper&&K.form)K.form(L);S.gew=L.gew;var u=sanft(S.k);S.q={k:u,o:u,st:0,arm:1,p:S.p,B:S.B,H:L.H}}else{S.q=null;S.weg=0}
  S.blick=S.tut?0:S.art==='um'&&geht?((FL.t*.62+S.nr*.31)%1<.42?1:0):0;
  // Hände
  W=haende(S,FL.t);if(W){if(S.arm<.02){S.mx=W[0];S.my=W[1]}if(S.arm2<.02){S.ox=W[2];S.oy=W[3]}var q=1-Math.exp(-20*dt);if(W[4]){S.mx+=(W[0]-S.mx)*q;S.my+=(W[1]-S.my)*q}if(W[5]){S.ox+=(W[2]-S.ox)*q;S.oy+=(W[3]-S.oy)*q}}
  S.arm+=((W?W[4]:0)-S.arm)*g;S.arm2+=((W?W[5]:0)-S.arm2)*g;
  // Rumpf: Schreck, Tasten, Bücken, Stolpern
  zu=DAZU[S.tut]||[0,0,0];var st=S.su>=0?Math.sin(Math.PI*Math.pow(S.su,.7)):0;if(S.su>=0)zu=[11*st,.33*st,5*st];if(S.art==='kopf'&&geht&&!S.tut)zu=[4,.03,2];if(S.art==='hoch'&&geht&&!S.tut)zu=[-6,-.03,0];
  var e=S.su>=0?1-Math.exp(-30*dt):1-Math.exp(-11*dt);S.lean+=(zu[0]-S.lean)*e;S.tilt+=(zu[1]-S.tilt)*e;S.tief+=(zu[2]-S.tief)*e;S.nick+=((S.tut==='greift'?3:0)-S.nick)*e};
 // Regie: Rufe, Stolpern, im Kampf auch der Hut. In der Szene führt raubkampf.js den Hut
 FL.takt=function(dt,V){if(!(dt>0))return;FL.t+=dt;var t=FL.t;FL.teuer=FL.summe>Z.last*1.3?(FL.teuer||0)+1:0;FL.kosten+=(FL.summe-FL.kosten)*.25;FL.summe=0;if(FL.kosten>Z.last||FL.teuer>1)FL.viel=true;/* sparsam anfangen; ist das Gerät schnell genug, einmal auf jedes Bild frisch wechseln */if(FL.viel&&!FL.frisch&&++FL.bilder>8&&FL.eine*V.L.length<Z.last*.6){FL.frisch=true;FL.viel=false;FL.kosten=FL.teuer=0}
  FL.plan=FL.plan.filter(function(r){if(t<r.t)return true;if(r.f.da){FL.rufe=FL.rufe.filter(function(x){return x.f!==r.f}).slice(-1);FL.rufe.push({t:t,f:r.f,text:r.text})}return false});FL.rufe=FL.rufe.filter(function(r){return r.f.da&&t-r.t<Z.ruf});
  if(stolperer&&FL.t0!=null&&!FL.gestolpert&&stolperer.fl.lauf&&t-FL.t0-stolperer.fl.warte>.75){FL.gestolpert=true;stolperer.fl.su=0;stolperer.fl.tut='stolpert';FL.staub.push({t:t+.12,x:stolperer.x+16,y:stolperer.y});FL.plan.push({t:t+.6,f:stolperer,text:(TX.stolper||[''])[h0%((TX.stolper||['']).length)]})}
  FL.staub=FL.staub.filter(function(s){return t-s.t<.6});if(imKampf&&hutmann&&ph)hutSpiel(dt,V);
  var H=FL.hut;if(H&&H.z>0){H.vz-=260*dt;H.z=Math.max(0,H.z+H.vz*dt);H.x-=40*dt;H.dreh+=dt*7;if(!H.z)H.dreh=.12}FL.extra[0].x=H?H.x:-999;FL.extra[0].y=H?H.y:0};
 // Fiele der Hut hinter einen Haufen, sähe man ihn nicht: dann etwas später
 FL.hutFrei=function(f){return !(o.h||[]).some(function(x){return x.y>f.y&&x.y<f.y+90&&Math.abs(x.x-f.x+30)<(x.r||20)+40})};
 function hutSpiel(dt,V){var f=hutmann,S=f.fl;pt+=dt;function weiter(p){ph=p;pt=0}
  if(ph==='rennt'&&S.lauf&&pt>S.warte+Z.hutAb&&(FL.hutFrei(f)||pt>S.warte+Z.hutAb+.7)){FL.hut={x:f.x-14,y:f.y+2,z:62,vz:60,dreh:0};f.g.hutweg=1;weiter('ohne')}
  else if(ph==='ohne'&&pt>Z.hutHalt){f.weg=[];f.raus=0;S.tut='tastet';sagt(f,'hut');weiter('tastet')}
  else if(ph==='tastet'&&pt>Z.tasten){S.tut='';V.zu(f,FL.hut.x-16,FL.hut.y,215);weiter('zurueck')}
  else if(ph==='zurueck'&&!f.weg.length&&pt>.2){f.a.a=0;S.tut='greift';weiter('greift')}
  else if(ph==='greift'&&pt>Z.buecken*.6){FL.hut=null;f.g.hutweg=0;S.tut='setzt';sagt(f,'geholt');weiter('setzt')}
  else if(ph==='setzt'&&pt>.55){S.tut='';S.art='flink';V.fort(f,265);ph=''}}
 // ── Zeichnen ──
 function kopie(f){var S=f.fl,a=f.a,h=a.a||0,l=!!S.q&&S.k>.02,v=l?Math.max(6,S.v):0;return Object.assign({},a,{x:0,y:0,phase:0,state:l?'move':'idle',moveSpeed:v*.6,gaitSpeed:v*.6,gaitStride:undefined,gaitForward:Math.abs(Math.cos(h)),gaitDepth:Math.sin(h),gaitW:l?{stand:0,walk:0,guard:0,side:0,back:0,jog:0,sprint:1}:undefined,gaitRush:0,_ksOff:true,_flucht:S})}
 // KS.active ist ohne Kampf aus; hier für diese eine Figur an und danach wieder, wie es war
 FL.zeichne=function(g,f){akte(f);var KS=M.skillMoves,t=performance.now();KS.active=true;try{M.renderLudusActors(g,[kopie(f)]);FL.eine+=(performance.now()-t-FL.eine)*.15}catch(e){fehler=e;if(G.console)G.console.error('Flucht:',e)}finally{KS.active=null}};
 FL.sicht=function(c,x,y,r){var T=c.getTransform(),X=T.a*x+T.e,Y=T.d*y+T.f;return X>-r*T.a&&X<c.canvas.width+r*T.a&&Y>-20*T.d&&Y<c.canvas.height+(r+60)*T.d};
 FL.direkt=function(c,f){var t=performance.now();c.save();c.translate(f.x,f.y);c.scale(1/.6,1/.6);FL.zeichne(c,f);c.restore();FL.summe+=performance.now()-t};
 function staub(c){FL.staub.forEach(function(s){var u=(FL.t-s.t)/.6,i,r;if(u<0)return;c.save();c.globalAlpha=.55*(1-u);c.fillStyle='#d9c9a0';for(i=0;i<6;i++){r=2+((i*7)%4)+u*4;c.fillRect(Math.round(s.x+(i-2.5)*7*(.5+u)-r/2),Math.round(s.y-2-((i*5)%7)*u*2.4-r/2),r,r)}c.restore()})}
 // Sprechblase: feste Größe auf dem Schirm, bleibt im Bild, die zweite rückt über die erste
 function blasen(c){if(!FL.rufe.length)return;var T=c.getTransform(),W=c.canvas.width,d=c.canvas.clientWidth?W/c.canvas.clientWidth:1,z=Math.round(20*d),b=[],px=Math.max(1,Math.round(2*d));c.save();c.setTransform(1,0,0,1,0,0);c.font=z+'px "AT3 Text",ui-monospace,monospace';c.textBaseline='middle';c.textAlign='left';
  FL.rufe.forEach(function(r){var f=r.f,S=f.fl,vor=(S.lean+S.tilt*60+(S.q?S.q.H.lean*S.k:0))*1.2,hoch=(f.g.height||180)/180*88+(f.g.strohhut&&!f.g.hutweg?10:0)-Math.abs(vor)*.55-S.tief,X=T.a*(f.x+vor*(Math.cos(f.a.a)<0?-1:1))+T.e,Y=T.d*(f.y-hoch)+T.f,w=Math.ceil(c.measureText(r.text).width)+16*d,h=z+8*d,u=FL.t-r.t,x,y,i;if(X<-20*d||X>W+20*d||Y<0||Y>c.canvas.height)return;
   x=Math.round(kl(X-w*.35,6*d,W-w-6*d));y=Math.round(Y-h-9*d-Math.sin(Math.min(1,u*7)*Math.PI)*5*d);for(i=0;i<b.length;i++)if(x<b[i][0]+b[i][2]&&x+w>b[i][0]&&y<b[i][1]+b[i][3]&&y+h>b[i][1])y=b[i][1]-h-4*d;y=Math.max(6*d,y);b.push([x,y,w,h]);
   c.globalAlpha=kl((Z.ruf-u)/.2,0,1);var q=Math.round(kl(X,x+8*d,x+w-14*d));c.fillStyle='#24140a';c.fillRect(x-px,y-px,w+2*px,h+2*px);c.fillRect(q-px,y+h,8*d+px,5*d);c.fillRect(q,y+h+5*d,4*d,3*d);c.fillStyle='#f6ecd0';c.fillRect(x,y,w,h);c.fillRect(q,y+h-px,6*d,5*d);c.fillStyle='#24140a';c.fillText(r.text,x+8*d,y+h/2+d)});c.restore()}
 FL.blasen=blasen;FL.staubMalen=staub;
 FL.extra=[{x:-999,y:0,r:0,hp:0,type:'sprite',flucht:function(c){staub(c);if(FL.hut&&o.hutBoden)o.hutBoden(c,FL.hut.x,FL.hut.y-FL.hut.z,FL.hut.dreh)}},{x:0,y:(o.H||1440)+400,r:0,hp:0,type:'sprite',flucht:blasen}];
 return FL}
G.AT3RAUBFLUCHT={an:an,neu:neu,Z:Z,ARTEN:ARTEN,fehler:function(){return fehler}};
})(self);
