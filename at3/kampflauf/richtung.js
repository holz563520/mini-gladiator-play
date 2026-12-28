// WAS DIE DATEI TUT: Natürliches Rennen im Arena-Kampf, Teil „richtung“ (RN8, RENNEN_FAHRPLAN.md): Lauf in die Tiefe, Kurvenlage, Wenden. Nur Bild, Schalter ?rn8=0. Trägt sich bei AT3LAUF (../kampflauf.js) ein.
// · Tiefe: Wer schräg oder senkrecht läuft, beugt sich in seine Laufrichtung statt immer zur Seite, die Arme schwingen in die Tiefe, die Knie werden räumlich gerechnet (knie) und die Füße kürzer gemalt. Waagerecht ändert sich nichts.
// · Kurve: Der Körper neigt sich nach innen, so stark wie Tempo mal Drehung.
// · Wenden: Das Spiegeln der Figur wartet, bis er gebremst hat und die Füße aneinander vorbeigehen. Dabei richtet er sich auf, zieht Waffe und Schild vor die Brust und dreht sich in DREH Sekunden. Kommt ein Schwung (AT3LAUF.bild.bald), steht er sofort wie heute (Regel 5).
// · lage(a) → {vor, td, sink}: Laufrichtung für die gemalte Seite (vorwärts, Tiefe, Tiefe geglättet), seite(a) → ±1, hinten(a) → Rückenansicht ja oder nein, wende(a) → {c, breite} oder null, kipp(L) legt alles auf eine fertige Haltung (auch beim Ausklingen).
// Zustand nur in einer WeakMap, kein Zufall, kein Feld am Kämpfer. Alle Zahlen sind Vorschläge (Regel 11).
(function(K){'use strict';
var G=typeof self!=='undefined'?self:globalThis,P2=Math.PI*2,MITTE=.18,merk=new WeakMap();
// KURVE: Anteil der echten Schräglage, HOECHST: größte Neigung (Bogenmaß). DREH: Dauer des Umdrehens, WARTE: so lange darf es höchstens aufgeschoben werden. RUHE: ohne Schwung in den nächsten Sekunden darf aufgeschoben werden, EILE: darunter wird sofort umgesprungen.
// SCHMAL: Breite der Figur mitten in der Drehung. BEUGE: Vorlage in die Tiefe [auf den Betrachter zu, von ihm weg]. ARM: Armschwung in die Tiefe. WIEGE: Wiegen über dem Standbein von vorn gesehen. FUSS: Länge eines Fußes von vorn gesehen. UNTEN: ab so vielen Punkten unter dem Körper hebt sich ein Fuß.
var S={an:true,KURVE:.6,HOECHST:.2,DREH:.26,WARTE:.42,RUHE:.55,EILE:.22,SCHMAL:.7,BEUGE:[.3,.12],ARM:.5,WIEGE:.05,FUSS:.62,UNTEN:7,fehler:null};
function kl(x,u,o){return x<u?u:x>o?o:x}
function sanft(x){x=kl(x,0,1);return x*x*(3-2*x)}
function mix(a,b,k){return a+(b-a)*k}
function seiteVon(a){return Math.cos(a.a||0)>=0?1:-1}
function ruecken(a){return Math.sin(a.a||0)<-.42}

// Zustand je Mann, einmal je Augenblick: d = Laufrichtung (Einheitsvektor im Feld), om = Drehung je Sekunde, bogen = Kurvenlage, s und h = gemalte Seite und Rückenansicht, u = Stand der Drehung (−1 = keine)
function stand(a){var M=G.MG,b=M&&M.s&&M.s.battle,B=K.bild;if(!S.an||!b||!a||!a.g||!B.an||!B.uhr)return null;var t=B.uhr(b),W=merk.get(a),s=seiteVon(a),h=ruecken(a);
 if(W&&W.t===t&&W.b===b){if((W.s!==s||W.h!==h)&&(W.soll!==s||W.hs!==h||t-W.lauf>=.3))drehe(M,b,a,W,t,0,s,h);return W}      // die Uhr steht (Pause, Standbild), der Blick kann sich trotzdem ändern
 var dt=W?t-W.t:0,x=a.x-(W?W.x:a.x),y=a.y-(W?W.y:a.y),d=Math.hypot(x,y);
 if(!W||W.b!==b||!(dt>0&&dt<.25)||d>40){W={b:b,t:t,x:a.x,y:a.y,dx:NaN,dy:0,om:0,bogen:0,cx:NaN,cy:0,fertig:-9,v:0,s:s,h:h,u:-1,soll:s,seit:t,hs:h,hseit:t,lauf:-9,p:0,weg:80,vmax:0,q:null,L:{vor:1,td:0,sink:0}};merk.set(a,W);return W}
 W.t=t;W.x=a.x;W.y=a.y;var rs=Math.max(.3,a.renderScale||1);W.v+=(d/dt/rs-W.v)*(1-Math.exp(-20*dt));
 if(d>.12*rs&&d/dt>6){x/=d;y/=d;if(!(W.dx===W.dx)||W.dx*x+W.dy*y<-.2){W.dx=x;W.dy=y;W.om*=Math.exp(-7*dt)}
  else{var w=Math.atan2(W.dx*y-W.dy*x,W.dx*x+W.dy*y),g=1-Math.exp(-22*dt);W.om+=(kl(w*g/dt,-4.5,4.5)-W.om)*(1-Math.exp(-7*dt));w*=g;var c=Math.cos(w),q=Math.sin(w);x=W.dx*c-W.dy*q;W.dy=W.dx*q+W.dy*c;W.dx=x}}
 else W.om*=Math.exp(-7*dt);
 {var g2=1-Math.exp(-14*dt),ex=Math.abs(W.dx);if(!(W.cx===W.cx)){if(ex===ex){W.cx=ex;W.cy=W.dy}}else{W.cx+=(ex-W.cx)*g2;W.cy+=(W.dy-W.cy)*g2}}      // weich, damit beim Umkehren nichts springt
 W.bogen=W.om*W.v*sanft((W.v-40)/45)/K.SCHWERE*S.KURVE;
 drehe(M,b,a,W,t,dt,s,h);return W}
function drehe(M,b,a,W,t,dt,s,h){var laeuft=t-W.lauf<.3,T=9;
 if(W.soll!==s){W.soll=s;W.seit=t;W.vmax=W.v}
 if(W.hs!==h){W.hs=h;W.hseit=t}
 if(W.s===s&&W.h===h&&W.u<0)return;
 T=a.down||a.swing>0||a.wind>0?0:K.bild.bald(b,t,a);if(a.stagger>0||a.hit>0||a.block||a.guardTime>0)T=Math.min(T,S.RUHE-.2);
 if(T<S.EILE||W.u<0&&(!laeuft||K.menge&&K.menge.viele&&K.menge.viele())){W.s=s;W.h=h;W.u=-1;return}
 // Zeit, bis die Füße unter dem Körper aneinander vorbeigehen
 var rest=(((MITTE-W.p)%.5+.5)%.5)*W.weg/Math.max(W.v,20),mitte=S.DREH/2;
 if(W.u<0&&W.s!==s){var w=t-W.seit,q=W.dx*W.s;      // q: läuft er noch in die alte Richtung (bremst), schon in die neue, oder dreht er im Bogen (dann auf die Füße warten)?
  if(t-W.fertig>.2||T<S.RUHE)if(T<S.RUHE||w>=S.WARTE||(q>.3?W.v<Math.max(45,.6*W.vmax):q<-.3||rest<=mitte+dt))W.u=0}
 else if(W.u<0&&W.h!==h&&(T<S.RUHE||t-W.hseit>.35||rest<dt*1.5))W.h=h;      // Rückenansicht wechselt, wenn die Füße beieinander sind
 if(W.u>=0){var vor=W.u;W.u+=dt/(T<S.EILE+.05?.08:T<S.RUHE?.15:S.DREH);if(vor<.5&&W.u>=.5){W.s=s;W.h=h;W.u=.5}if(W.u>=1){W.u=-1;W.fertig=t}}}

function seite(a){var W=S.an?stand(a):null;return W?W.s:0}
function hinten(a){var W=S.an?stand(a):null;return W?W.h:null}
function lage(a){var W=stand(a);if(!W||!(W.dx===W.dx))return null;W.L.vor=W.dx*W.s;W.L.td=W.dy;W.L.sink=W.cy;return W.L}
// Mitten in der Drehung ist c = 0: aufrecht, Hände vor der Brust, dann sieht das Spiegelbild genauso aus
function wende(a){var W=stand(a);if(!W||W.u<0)return null;var c=Math.abs(Math.cos(Math.PI*W.u));return{c:c,breite:mix(S.SCHMAL,1,c)}}

// ── Haltung ── nach allen anderen Teilen außer Schützen und Schwung; waagerecht geradeaus bleibt sie genau, wie sie war
function nach(L){var W=stand(L.a);if(!W)return;W.p=L.p;W.weg=K.schritt(L.v,L.bein,L.gew,L.geh).weg;kipp(L)}
function kipp(L){var W=merk.get(L.a),H=L.H;if(!S.an||!W||!H||!(W.dx===W.dx))return;W.lauf=W.t;var td=W.cy,q=W.cx,n=Math.abs(td),s=(2-H.m.x)/19,z=(H.o.x)/17,lean=H.lean;
 if(n>.02){H.lean*=q;H.tilt*=q;var tief=lean*td*(td>0?S.BEUGE[0]:S.BEUGE[1]);H.brust+=tief*.8;H.nick+=tief*1.15;
  // Arme: was nicht mehr zur Seite schwingt, schwingt in die Tiefe
  var m=s*(1-q),o=z*(1-q);H.m.x+=19*m;H.m.y-=9*m*.6+19*s*td*S.ARM*.6;H.o.x-=17*o;H.o.y+=9*o*.6+17*z*td*S.ARM*.6;H.an+=.28*m;
  H.tilt+=(S.WIEGE+(H.wiege||0)/* FS52: der Dicke watschelt */)*n*Math.cos(P2*(L.p-MITTE));
  H.r[2]*=mix(1,.6,n);H.l[2]*=mix(1,.6,n);heben(H.r,1);heben(H.l,-1)}
 // Steht ein Fuß weit unten im Bild, sähe das Bein zu lang aus: Dort setzt er etwas später auf oder löst sich früher, in der Luft rutscht nichts
 function heben(F,v){var y=(F[0]+1-K.SEITE*v)*W.dy;if(y>S.UNTEN)F[1]-=6.5*sanft(n*1.4)*sanft((y-S.UNTEN)/9)*(1-.7*(F[3]||0)/* FS16 */)}
 var ax=-W.dy*W.bogen,k=kl(ax*W.s,-S.HOECHST,S.HOECHST);if(k){H.tilt+=k;H.t+=Math.abs(k)*9;H.nick-=Math.abs(k)*2}
 var ay=W.dx*W.bogen;if(ay){ay=kl(ay,-S.HOECHST,S.HOECHST);H.brust+=ay*9;H.nick+=ay*14}}

// ── Knie und Füße in arena.js ── Der Fuß liegt um dep Punkte in der Tiefe. Hüfte, Knie und Fuß werden räumlich gerechnet (Ober- und Unterschenkel je 16) und dann ins Bild gelegt
function knie(a,side,hip,foot,knee,tiefer){var W=merk.get(a);if(!S.an||!W||!(W.dx===W.dx)||!(a.moveSpeed>1.5))return;var n=Math.abs(W.dy);if(n<.06)return;var q=K.bild.hol&&W.q;if(!q||!(q.k>.02))return;
 var F=q.H[side],vx=W.dx*W.s,ty=W.dy,dep=foot.y+tiefer-F[1]-(F[3]>0?K.gehen.rollY(F)*q.k:0)/* FS16 */,dx=foot.x-hip.x,sg=Math.cos(a.a||0)*W.dx+Math.sin(a.a||0)*W.dy<-.25?-1:1,f=(dx*vx+dep*ty)*sg,Z=Math.max(4,foot.y-dep-hip.y),lat=dx-f*sg*vx,len=Math.hypot(f,Z)||1,h=Math.sqrt(Math.max(0,256-(len*len+lat*lat)/4)),kf=f/2+h*Z/len,kz=h*f/len,w=sanft((n-.06)/.4)*q.k;
 knee.x=mix(knee.x,hip.x+kf*sg*vx+lat/2,w);knee.y=mix(knee.y,hip.y+Z/2-kz+kf*sg*ty,w)}
function fussbreite(a){var W=merk.get(a),q=W&&W.q;if(!S.an||!q||!(W.dx===W.dx))return 1;var w=W.u<0?1:Math.abs(Math.cos(Math.PI*W.u));return Math.min(mix(1,mix(S.FUSS,1,Math.abs(W.dx)),q.k),mix(S.FUSS,1,w))}
// Je Figur einmal vor dem Malen: Stärke des Laufs in diesem Bild
function bereit(a,w){var W=stand(a);if(W)W.q=K.bild.hol(a,w);return W}
// Hände beim Umdrehen: vor die Brust, Klinge senkrecht. Zweihänder drehen beide Hände mit der Waffe
function haende(a,w,chest,m,o,an){var D=wende(a);if(!D)return null;var c=D.c,d=(w.ammo&&!w.twoHand?0:-Math.PI/2)-an;while(d>Math.PI)d-=P2;while(d<-Math.PI)d+=P2;d*=1-c;var mx=mix(chest.x+1,m.x,c),my=mix(Math.min(m.y,chest.y+14),m.y,c),x=o.x-m.x,y=o.y-m.y,cs=Math.cos(d),sn=Math.sin(d);
 return{main:Object.assign({},m,{x:mx,y:my}),off:Object.assign({},o,w.twoHand?{x:mx+x*cs-y*sn,y:my+x*sn+y*cs}:{x:mix(chest.x,o.x,c),y:o.y}),angle:an+d}}
function sicher(f,sonst){return function(){if(S.fehler)return sonst;try{return f.apply(null,arguments)}catch(e){S.fehler=e;S.an=false;if(typeof console!=='undefined')console.error('Richtung abgeschaltet:',e);return sonst}}}
var AL='self.AT3LAUF?.richtung';
K.richtung=S;S.lage=sicher(lage,null);S.seite=sicher(seite,0);S.hinten=sicher(hinten,null);S.wende=sicher(wende,null);S.kipp=kipp;S.knie=sicher(knie);S.fussbreite=sicher(fussbreite,1);S.bereit=sicher(bereit,null);S.haende=sicher(haende,null);S.zustand=function(a){return merk.get(a)};
K.teil('richtung',{nach:nach,stellen:[
 ['facing=Math.cos(a.a||0)>=0?1:-1,back=Math.sin(a.a||0)<-.42,','R8=portrait||a.bodyView?null:'+AL+'?.bereit(a,w),facing=R8?'+AL+'.seite(a)||(Math.cos(a.a||0)>=0?1:-1):Math.cos(a.a||0)>=0?1:-1,back=R8?R8.h:Math.sin(a.a||0)<-.42,'],
 ['if(SMS){bodyLift=sm1(','const R8W=R8&&'+AL+'.wende(a);if(R8W){spin*=R8W.breite;spinK*=R8W.c;bodyTilt*=R8W.c;}if(SMS){bodyLift=sm1('],
 ['Object.assign(knee,joint);','Object.assign(knee,joint);if(R8&&R8.q)'+AL+'.knie(a,side,hip,foot,knee,bodyLift);'],
 ['{ctx.save();if(footTilt){const pivot','{ctx.save();if(R8&&R8.q){const q='+AL+'.fussbreite(a);if(q<.99){ctx.translate(foot.x,0);ctx.scale(q,1);ctx.translate(-foot.x,0);}}if(footTilt){const pivot'],
 ['if(motion.enabled){mainHand.x+=motion.hand;','if(R8W){const q='+AL+'.haende(a,w,chest,mainHand,offHand,weaponAngle);if(q){mainHand=q.main;offHand=q.off;weaponAngle=q.angle;}}if(motion.enabled){mainHand.x+=motion.hand;']]});
})(typeof self!=='undefined'&&self.AT3LAUF||require('../kampflauf.js'));
