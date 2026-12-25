// WAS DIE DATEI TUT: Die Gefangenen im Kerker „The Encore Wing“ (Schritt BG6, GEFAENGNIS_FAHRPLAN.md): self.L4KERKERLEUTE. Stellt in jede belegte Zelle (kerker.js, BG3) die Originalfigur aus 1.0 mit
// allen Kennzeichen, ohne Waffe und Rüstung, und lässt neue Gefangene gefesselt mit dem Trupp durchs Tor kommen.
// · Haltung nach heil aus dem Kerkerbuch (BG2): 0 liegt auf der Pritsche, 1 sitzt im Stroh, 2 steht. Verbände genau an den Wunden aus dem Eintrag (liegend und auf dem Heimweg blutig bei Schnitt, Stich und
//   Fleischwunde), stehend nur noch Narben, wo die Haut frei liegt. Wer ohne Einzelheiten einzog (alte Spielstände), hat keine Verbände: erfunden wird nichts.
// · Bilder: kerker-leute/<Kennung>.webp und kerker-leute.json, gebacken von tools/bg-kerker-leute.cjs. Obere Hälfte die Figur, untere die Karte aller Verbände und Narben je Körperteil, schon richtig
//   verdeckt von Armen, Haar und Kleidung; hier werden nur die echten aufgelegt. Behalten wird je Insasse allein seine Haltung, immer nur ein Flügel.
// · Reihenfolge: Pritsche < Figur (fy = Fußpunkt) < Gitter (fy = zelle.gitter). Wer bei den Barden steht (pfahl), dessen Zelle ist leer, am Gitter hängt „Out. Singing.“
// · Heimkehr: at3:kerker sagt, wer eben noch unterwegs war und jetzt im Buch steht. auszug.js fragt zug(), nach der Hälfte des Trupps ist er dran, am Strick hinter dem Vordermann, mit seinem Satz zur Ankunft
//   (bossrede.js, BG5) vor dem Tor, dann in die Kaserne. Kommt kein Trupp zu Fuß (Raubzug mit Karren), geht er allein. Steht das Feld still, sitzt er einfach schon unten.
// Schnittstelle: zug(g, draussen, t) → Sekunden, die auszug.js warten soll (0 = nichts) · wer(id) → {name, sie} · gang(id) → Promise mit dem Bildstreifen fürs Gehen, malen(g, streifen, bild, x, y), los(streifen) (BG9) · bildVon(haltung, t, seed) · kommt() → wird gerade jemand vorgeführt? Dann warten Fundkarte (trophaee.js) und Schuldenbuch (BG10) · mess, stand(), zeit(Sekunden oder null) für Prüfungen.
// Nichts im Spielstand, kein Spielzufall. Kosten: je Insasse ein drawImage und nur, wenn sein Bild wechselt; oben nichts, solange niemand gebracht wird. Notausschalter ?bg6=0, ?bg=0.
(function(root){
'use strict';
var HALT=['liegen','sitzen','stehen'];
function strich(u,n,a,b){return Math.floor(u/n)%2?b:a}
// Welches Bild der Haltung nach t Sekunden: atmen, blinzeln, ab und zu kratzen, stöhnen oder am Gitter rütteln, jeder in seinem Takt
function bildVon(h,t,s){s=s>>>0;var P=13+s%7,q=Math.max(0,t)+s%97,z=Math.floor(q/P)+s,u=q%P,r=P-u;
 if(h==='gehen')return Math.floor(q*46/4.2)&7;
 if(h==='liegen'){if(r<3)return z%3===0?strich(r,.5,4,5):z%3===1?3:2;return strich(u,1.6,0,1)}
 if(h==='sitzen'){if(r<2.5&&z%2===0)return strich(r,.5,4,5);if(r<5&&z%2)return 3;return u%4.5<.26?2:strich(u,1.3,0,1)}
 if(r<3&&z%2===0)return[5,6,7,6][Math.floor(r*4)%4];if(r<2.5)return strich(r,.5,3,4);return u%4.5<.26?2:strich(u,1.3,0,1)}
// Verband blutig? Prellung und Bruch bluten nicht
function blutet(art){return art==='cut'||art==='stab'||art==='wound'}
if(typeof module!=='undefined'&&module.exports){module.exports={HALT:HALT,bildVon:bildVon,blutet:blutet};return}
var L4=root.L4,X=root.L4KERKER,D=root.document,LOC=root.location&&root.location.search||'';if(!L4||!X||!D||/[?&]bg6?=0(?![0-9])/.test(LOC))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',Q=V?'?v='+V:'';
var DA=null,K=null,ZELLEN=[],DRIN={},MESS={bytes:0,bauMax:0,maerz:0,fehler:'',geladen:0};
var TEIL=['head','neck','chest','belly','ls','rs','lua','rua','lfa','rfa','lh','rh','lt','rt','lsh','rsh','lf','rf'],TON=[[216,205,170],[240,228,195],[168,154,118]],BLUT=[142,50,38],ALT=[176,128,100],NARBE=[221,169,151];
function jetzt(){return root.performance.now()/1000}
var ZEIT=null;function zeit(){return ZEIT!=null?ZEIT:jetzt()}
function saat(id){for(var h=7,i=0;i<id.length;i++)h=(h*31+id.charCodeAt(i))%9973;return h}
function fehler(e){MESS.fehler=String(e&&e.stack||e).slice(0,300);if(root.console)console.warn('BG6:',e)}

// ══════ Bilder: einer nach dem anderen laden, seine Haltung ausschneiden, Verbände auflegen, Bogen wieder loslassen ══════
var SCHLANGE=Promise.resolve();
function hole(id,h,W,noch){var p=SCHLANGE.then(function(){return noch()?laden(id,h,W):null});SCHLANGE=p.catch(function(){});return p}
function laden(id,h,W){return new Promise(function(ok,no){var im=new root.Image();im.onload=function(){ok(im)};im.onerror=function(){no(Error('Bild '+id))};im.src=BASIS+'kerker-leute/'+id+'.webp'+Q}).then(function(im){return new Promise(function(ok){root.setTimeout(function(){ok(im)},0)})}).then(function(im){
 var t0=root.performance.now(),i=DA.folge.indexOf(h),m=DA.b[id],a=m[i+1],n=DA.n[i],S=DA.sk,w=a[1]*S*n,hh=a[2]*S,c=L4._leinwand(w,hh),g=c.getContext('2d');g.drawImage(im,0,a[0],w,hh,0,0,w,hh);
 if(W&&W.length)auflegen(g,im,m[0]+a[0],w,hh,h,W);im.src='';MESS.geladen++;MESS.bauMax=Math.max(MESS.bauMax,root.performance.now()-t0);MESS.bytes+=w*hh*4;
 return{c:c,cw:a[1],ch:a[2],ax:a[3],ay:a[4],S:S,n:n,bytes:w*hh*4}})}
function auflegen(g,im,y,w,h,halt,W){var teil=[],i;W.forEach(function(e){var k=TEIL.indexOf(e[0]);if(k>=0)teil[k]=e[1]});if(!teil.length)return;
 var k=L4._leinwand(w,h),q=k.getContext('2d',{willReadFrequently:true});q.drawImage(im,0,y,w,h,0,0,w,h);var M=q.getImageData(0,0,w,h).data;k.width=k.height=0;var I=g.getImageData(0,0,w,h),d=I.data,steht=halt==='stehen';
 for(i=0;i<M.length;i+=4){if(M[i+3]<200||M[i]<150)continue;var art=teil[Math.round(M[i+1]/12)-1];if(!art)continue;var t=Math.round((M[i+2]-30)/60),f;
  if(steht){if(!t){d[i]*=.66;d[i+1]*=.6;d[i+2]*=.6;continue}f=NARBE}else f=t<3?TON[t]:!blutet(art)?TON[0]:halt==='sitzen'?ALT:BLUT;d[i]=f[0];d[i+1]=f[1];d[i+2]=f[2];d[i+3]=255}
 g.putImageData(I,0,0)}
function los(b){if(b&&b.c){MESS.bytes-=b.bytes;b.c.width=b.c.height=0;b.c=null}}
function malen(g,b,i,x,y){if(b&&b.c)g.drawImage(b.c,i*b.cw*b.S,0,b.cw*b.S,b.ch*b.S,x-b.ax,y-b.ay,b.cw,b.ch)}

// ══════ Zellen ══════
function weg(id){var e=DRIN[id];if(!e)return;delete DRIN[id];if(K){K.entferne('bg6-'+id);K.entferne('bg6-schild-'+id)}los(e.b)}
function leeren(){var k=K;K=null;for(var id in DRIN)weg(id);K=k}
function lage(z,h,b){var x0=z.x-79,x,y;if(h==='liegen'){x=x0+12;y=z.liege.y}else if(h==='sitzen'){x=x0+10+b.ax;y=z.y}else{x=z.x;y=z.y}
 var l=x-b.ax,r=l+b.cw;if(r>x0+103)x-=Math.round(r-x0-103);if(x-b.ax<x0+9)x=x0+9+b.ax;return{x:Math.round(x),y:y}}      // nie in die Pfeiler
// Neu gemalt wird eine Zelle nur, wenn wirklich ein anderes Bild dran ist das Leben selbst tickt fast nie. Je Blick nur eine Zellenreihe, weil der Kern
// alles, was sich im selben Bild ändert, mit einem einzigen Kasten neu malt
var UHR=0,REIHE=0,RUHT=0;
function blick(){if(!K){root.clearInterval(UHR);UHR=0;return}if(D.hidden||!K.laeuft())return;if(K.kamera().z<.7&&(RUHT=(RUHT+1)%3))return;      // ganzer Flügel im Bild: seltener, die Leute sind winzig
 var t=zeit();REIHE=(REIHE+1)%3;for(var id in DRIN){var e=DRIN[id];if(e.r&&e.reihe===REIHE&&e.i!==bildVon(e.h,t,e.s)){e.i=-1;K.neuStelle(e.r)}}}
function zeigen(z,h,b,s){var p=lage(z,h,b),e=DRIN[z.id];e.s=s;e.i=-1;e.reihe=z.nr/6|0;e.r={x:p.x-b.ax,y:p.y-b.ay,w:b.cw,h:b.ch+2};if(!UHR)UHR=root.setInterval(blick,125);K.leben({id:'bg6-'+z.id,rect:{x:p.x-b.ax,y:p.y-b.ay,w:b.cw,h:b.ch+2},fps:.1,ebene:'sortiert',fy:h==='liegen'?z.liege.y+.02:z.y,male:function(g){
 if(h==='sitzen'){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(p.x-b.ax+4,p.y-1,b.cw-8,3)}e.i=bildVon(h,zeit(),s);malen(g,b,e.i,p.x,p.y)}});K.neuZeichnen()}
function schild(z){var x=z.x-79+27,y=z.gitter-80,w=60,h=24,L=X.text('gast.schild');K.bild({id:'bg6-schild-'+z.id,x:x,y:y-6,w:w,h:h+6,fy:z.gitter+.2,male:function(g){function R(a,b,c,d,f){g.fillStyle=f;g.fillRect(a,b,c,d)}
 [8,w-10].forEach(function(q){for(var i=0;i<3;i++)R(q+(i&1),i*2,2,2,i&1?'#85878f':'#33343a')});R(0,6,w,h,'#1a120c');R(1,7,w-2,h-2,'#d8cba2');R(1,7,w-2,1,'#f0e6c4');R(1,h+3,w-2,2,'#b0a27a');g.font='9px "AT3 Text",monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#4a1a10';g.fillText(L[0],w/2,13);g.fillText(L[1],w/2,22)}})}
function besetzen(k,i){if(!DA)return;if(k!==K){leeren();K=k}ZELLEN=i.zellen;var da={},P=i.pfahl||[];
 ZELLEN.forEach(function(z){if(!z.belegt||!z.eintrag||!DA.b[z.id])return;da[z.id]=1;var e=z.eintrag,sing=P.indexOf(z.id)>=0,h=HALT[e.heil===0||e.heil===1?e.heil:2],W=Array.isArray(e.wunden)?e.wunden:[],key=sing?'singt':h+JSON.stringify(W),a=DRIN[z.id];
  if(a&&a.key===key)return;weg(z.id);a=DRIN[z.id]={key:key,h:sing?'singt':h,b:null};if(sing){schild(z);return}
  hole(z.id,h,W,function(){return DRIN[z.id]===a&&K===k}).then(function(b){if(!b)return;if(DRIN[z.id]!==a||K!==k){los(b);return}a.b=b;a.p=lage(z,h,b);zeigen(z,h,b,saat(z.id))}).catch(fehler)});
 for(var id in DRIN)if(!da[id])weg(id)}

// ══════ Heimkehr ══════
var BUCH=null,NEU=[],ZUG=null,RAF=0,LETZT=0,GEHABT=[],REDE=null;
function kern(){var A=root.AT3SPIEL,k=A&&A.kern&&A.kern();return k&&k.zustand&&k.zustand.kerker||null}
// Neu ist nur, wer eben noch unterwegs war. Die erste Meldung ist der Stand beim Laden, da kommt niemand
function lesen(){var d=kern();if(!d||!Array.isArray(d.L))return;var alt=BUCH;BUCH=d;if(!alt)return;d.L.forEach(function(e){if(!(alt.unterwegs||[]).some(function(i){return i===e.id})||alt.L.some(function(a){return a.id===e.id}))return;bringt(e)})}
function bringt(e){if(!DA||!DA.b[e.id]||!L4.laeuft())return;var n={e:e,t:jetzt(),b:null};NEU.push(n);MESS.kommt=e.id;
 hole(e.id,'gehen',e.wunden,function(){return NEU.indexOf(n)>=0||ZUG&&ZUG.n===n}).then(function(b){if(!b)return;if(NEU.indexOf(n)<0&&!(ZUG&&ZUG.n===n))los(b);else n.b=b}).catch(function(x){fehler(x);NEU=NEU.filter(function(q){return q!==n})});
 rede().catch(function(){});root.setTimeout(function(){if(NEU.indexOf(n)>=0)n.allein=true;pruefen()},9000)}
function pruefen(){var n=NEU[0];if(!n||!n.allein||n.g)return;if(!L4.laeuft()||jetzt()-n.t>40){NEU.shift();los(n.b);pruefen();return}if(n.b&&!ZUG){NEU.shift();start(n,null)}else root.setTimeout(pruefen,700)}
// auszug.js, heimSchritt: g = Gruppe auf dem Heimweg (ids, rein = schon auf der Straße), draussen = wie viele noch warten
function zug(g,draussen,t){var n=g.boss;if(n===undefined){n=NEU.filter(function(q){return !q.g&&Math.abs(q.t-g.t)<8})[0];if(!n||g.neu)return 0;g.boss=n;n.g=g;n.ab=t}
 if(!n||n.los)return 0;if(NEU.indexOf(n)<0){g.boss=null;return 0}if(g.rein.length<Math.max(1,Math.floor(g.ids.length/2))&&draussen)return 0;
 if(!n.b||ZUG){if(t-n.ab>12){NEU=NEU.filter(function(q){return q!==n});los(n.b);g.boss=null;return 0}return .5}
 NEU=NEU.filter(function(q){return q!==n});start(n,g.rein[g.rein.length-1]);return 1.6}
function start(n,vor){var A=root.L4AUSZUG,P=L4.weg({x:A&&A.X0||804,y:A&&A.Y0||L4.H+102},'barracks');n.los=true;if(!P||P.length<2){los(n.b);return}var l=[0];for(var i=1;i<P.length;i++)l.push(l[i-1]+Math.hypot(P[i].x-P[i-1].x,P[i].y-P[i-1].y));
 var z=ZUG={n:n,b:n.b,P:P,l:l,len:l[l.length-1],d:0,x:P[0].x,y:P[0].y,dir:0,vor:vor,seil:vor!=null,gesagt:0,t:jetzt()};MESS.maerz++;
 z.f=L4.figur({id:'bg6-heim',art:'gefangener',x:Math.round(z.x),y:Math.round(z.y),fy:Math.round(z.y),bw:150,bh:96,unten:8,tw:22,th:62,male:function(g){heimMalen(g,z)},tippen:function(){sagen(z)}});if(!RAF){LETZT=0;RAF=root.requestAnimationFrame(schritt)}}
function mann(id){var A=L4.figuren();for(var i=0;i<A.length;i++)if(A[i].id==='sf5-'+id)return A[i].x<-900?null:A[i];return null}
function heimMalen(g,z){var x=z.f.x,y=z.f.y,i=Math.floor(z.d/4.2)&7,b=z.b,m=z.m;
 if(m){var hx=m.x+(m.x>x+3?-4:m.x<x-3?4:0),hy=m.y-24,nx=x+(z.dir?-8:8),ny=y-20,n=Math.max(4,Math.ceil(Math.hypot(hx-nx,hy-ny)/2)),bauch=Math.abs(hx-nx)<16?(z.dir?-13:13):0;      // steil nach oben: seitlich an ihm vorbei
 for(var k=0;k<=n;k++){var u=k/n;g.fillStyle=k&1?'#3a2814':'#a8854a';g.fillRect(Math.round(nx+(hx-nx)*u+Math.sin(u*Math.PI)*bauch),Math.round(ny+(hy-ny)*u+Math.sin(u*Math.PI)*6),2,2)}}
 if(!z.dir){malen(g,b,i,x,y);return}g.save();g.translate(x,0);g.scale(-1,1);malen(g,b,i,0,y);g.restore()}
function schritt(ts){RAF=0;var z=ZUG;if(!z)return;var dt=LETZT?Math.min(.1,(ts-LETZT)/1000):0;LETZT=ts;
 if(!L4.laeuft()||z.d>=z.len||jetzt()-z.t>240){ZUG=null;L4.entferne('bg6-heim');los(z.b);if(NEU.length)pruefen();return}
 z.d=Math.min(z.len,z.d+46*dt);var i=1;while(i<z.l.length-1&&z.l[i]<z.d)i++;var a=z.P[i-1],b=z.P[i],s=z.l[i]-z.l[i-1]||1,u=(z.d-z.l[i-1])/s,dx=(b.x-a.x)/s;z.x=a.x+(b.x-a.x)*u;z.y=a.y+(b.y-a.y)*u;if(dx>.2)z.dir=0;else if(dx<-.2)z.dir=1;
 z.m=z.seil?mann(z.vor):null;if(z.m&&Math.hypot(z.m.x-z.x,z.m.y-z.y)>96||z.seil&&!z.m&&z.d>90){z.seil=false;z.m=null}      // der Vordermann biegt ab: Strick los
 z.f.x=Math.round(z.x);z.f.y=z.f.fy=Math.round(z.y);if(!z.gesagt&&z.y<1500){z.gesagt=1;sagen(z)}mitBlase(z);RAF=root.requestAnimationFrame(schritt)}
// Seine Sprechblase geht mit ihm mit, sonst läuft er dahinter (nur noch die alte Blase; die neue hängt mit L4.sprecher an ihm, SPR3c)
function mitBlase(z){var l=z.bl,r=l&&l.rect,x,y;if(!r)return;if(L4.lebendes().indexOf(l)<0){z.bl=null;return}x=Math.max(2,Math.min(L4.W-r.w-2,Math.round(z.x-r.w/2)));y=Math.max(2,Math.round(z.y-z.b.ch-4-r.h));if(x===r.x&&y===r.y)return;var x0=Math.min(x,r.x),y0=Math.min(y,r.y),w=r.w+Math.abs(x-r.x),h=r.h+Math.abs(y-r.y);r.x=x;r.y=y;L4.neuStelle({x:x0,y:y0,w:w,h:h})}
function rede(){if(root.AT3BOSSREDE)return root.AT3BOSSREDE.laden();return REDE||(REDE=new Promise(function(ok,nein){var s=D.createElement('script');s.src=BASIS+'../../bossrede.js'+Q;s.onload=ok;s.onerror=function(){REDE=null;nein(Error('bossrede.js'))};D.head.appendChild(s)}).then(function(){return root.AT3BOSSREDE.laden()}))}
function sagen(z){var e=z.n.e;rede().then(function(){if(ZUG!==z||!L4.zeige)return;var s=root.AT3BOSSREDE.satz(e.id,'ankunft',{wer:e.wer,ort:typeof e.ort==='string'?e.ort:null,tage:e.tage,wunden:e.wunden},{saat:GEHABT.length+saat(e.id)},GEHABT);if(!s||!s.text)return;GEHABT.push(s.kennung);MESS.satz=s.text;
 L4.zeige({x:Math.round(z.x),y:Math.round(z.y-z.b.ch-4)},s.text,{ms:4500,wer:L4.sprecher&&L4.sprecher(z,function(){return{x:z.x,y:z.y-z.b.ch-4}})});var A=L4.lebendes(),l=A[A.length-1];z.bl=l&&/^sf8-blase-/.test(l.id)?l:null}).catch(fehler)}

root.addEventListener('at3:kerker',lesen);
root.addEventListener('ludus4u:zu',function(e){if(e.detail&&e.detail.id==='kerker'){leeren();K=null}});
root.addEventListener('ludus4u:auf',function(e){if(e.detail&&e.detail.id!=='kerker'){leeren();K=null}});
root.L4KERKERLEUTE={kommt:function(){return !!ZUG||NEU.length>0},gang:function(id){return DA&&DA.b[id]?hole(id,'gehen',[],function(){return true}):Promise.resolve(null)},malen:malen,los:los,zug:zug,bildVon:bildVon,bringt:bringt,zeit:function(t){ZEIT=t},mess:MESS,wer:function(id){var w=DA&&DA.w[id];return w?{name:w[0],sie:!!w[1]}:null},
 stand:function(){var o={};for(var i in DRIN)o[i]={h:DRIN[i].h,da:!!DRIN[i].b,b:DRIN[i].b,p:DRIN[i].p};return{zellen:o,neu:NEU.length,zug:ZUG&&{id:ZUG.n.e.id,x:ZUG.x,y:ZUG.y,d:ZUG.d,len:ZUG.len,seil:!!ZUG.m}}},
 bereit:Promise.all([root.fetch(BASIS+'kerker-leute.json'+Q).then(function(r){if(!r.ok)throw Error('kerker-leute.json '+r.status);return r.json()}),X.bereit]).then(function(a){DA=a[0];lesen();X.anmelden(besetzen);return true}).catch(fehler)};
})(typeof self!=='undefined'?self:this);
