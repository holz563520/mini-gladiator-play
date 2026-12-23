// WAS DIE DATEI TUT: „Canis Cantor“, die Opernarie der drei Barden mit einem jaulenden Hund (HAUPTMENUE_FAHRPLAN.md, BARDE_FAHRPLAN.md): self.L4HUNDELIED. Geladen erst, wenn das Lied dran ist.
// Zwei Benutzer: das Hauptmenü (hauptmenue.js spielt Lied und Barden selbst und ruft nur lade() und stelle(t) für den Hund) und der Platz im Spiel (barde/auftritt.js: abends als Zufallsereignis, starte/schritt/stopp).
// Der Hund ist ein Bluthund aus hund.js, fertig gezeichnet (tools/lied-hund-film.cjs spiel → hauptmenue/canis*). Er kommt von links die Straße herauf, setzt sich, jault nach den Lieddaten, bekommt etwas aus der Suppe und trägt es nach Hause.
// Zeit t = Sekunde im Lied, −7 bis 0 kommt er, nach dem Ende noch 7 Sekunden, bis er weg ist. Kein Tier zum Fangen, nichts im Spielstand. Notausschalter ?hundelied=0.
(function(root){
'use strict';
var L4=root.L4,D=root.document;if(!L4||root.L4HUNDELIED||/[?&]hundelied=0(?![0-9])/.test(root.location.search||''))return;
var S=D.currentScript&&D.currentScript.src||'',HIER=S.replace(/[^/?#]*([?#].*)?$/,'')+'../hauptmenue/',Q=(S.match(/\?v=[^&#]+/)||[''])[0];
var DAT=null,BILD=null,LAD=null,HF=null,KF=null,nr=-1,kn=null,NACH=7;
function bild(n){return new Promise(function(ok,no){var i=new root.Image();i.onload=function(){ok(i)};i.onerror=function(){no(new Error(n))};i.src=HIER+n+Q})}
function lade(){return LAD||(LAD=Promise.all([root.fetch(HIER+'canis.json'+Q).then(function(r){if(!r.ok)throw new Error('canis.json '+r.status);return r.json()}),bild('canis-hund.webp')]).then(function(a){DAT=a[0];BILD=a[1];return DAT},function(e){LAD=null;throw e}))}

// ── Der Hund und sein Knochen ──
function maleHund(g){var h=DAT.hund,i=h.folge[nr];if(i==null)return;g.drawImage(BILD,i%h.sp*h.cw,Math.floor(i/h.sp)*h.ch,h.cw,h.ch,HF.x-h.ax/2,HF.y-h.ay/2,h.cw/2,h.ch/2)}
function maleKnochen(g){if(!kn)return;g.save();g.translate(KF.x,KF.y-kn.h);g.rotate(kn.w);g.fillStyle='#e7dcc2';g.fillRect(-5,-1,10,2);g.fillRect(-6.5,-2,2,2);g.fillRect(-6.5,0,2,2);g.fillRect(4.5,-2,2,2);g.fillRect(4.5,0,2,2);g.fillStyle='#b8ab8c';g.fillRect(-4,.5,8,.5);g.restore()}
function knochen(t,x){var k=DAT.hund.knochen,u;if(t<k.ab||t>=DAT.hund.nagt+.3&&t<DAT.hund.geht+.45)return null;
 if(t>=DAT.hund.geht+.45)return{x:x-33,y:DAT.hund.y+.5,h:27,w:.12,fy:DAT.hund.y+.5};      // im Maul nach Hause
 u=Math.min(1,(t-k.ab)/(k.an-k.ab));return{x:k.von[0]+(k.nach[0]-k.von[0])*u,y:k.von[1]+(k.nach[1]-k.von[1])*u,h:22*(1-u)+72*u*(1-u),w:u<1?u*9:.25,fy:u<1?1530:k.nach[1]}}
function stelle(t){if(!DAT)return;var h=DAT.hund,n=Math.round((t+h.vor)*30),x;if(t<-h.vor||t>=DAT.len+NACH-.05||n>=h.folge.length)return weg();n=Math.max(0,n);
 x=t<h.an?h.x-(h.an-t)*h.v:t>h.geht+.5?h.x-(t-h.geht-.5)*h.v2:h.x;x=Math.round(x*2)/2;
 if(!HF){HF=L4.figur({id:'lied-hund',name:'A singing dog',x:x,y:h.y,fy:h.y,bw:h.cw/2+4,bh:h.ay/2+4,unten:(h.ch-h.ay)/2+2,male:maleHund});KF=L4.figur({id:'lied-hund-gabe',x:-900,y:-900,fy:-900,bw:18,bh:18,unten:8,male:maleKnochen})}
 var k=knochen(t,x),neu=n!==nr||x!==HF.x;nr=n;HF.x=x;if(k||kn){KF.x=k?k.x:-900;KF.y=k?k.y:-900;KF.fy=k?k.fy:-900;kn=k;neu=true}if(neu&&L4.neuZeichnen)L4.neuZeichnen()}
function weg(){if(!HF)return;HF=KF=kn=null;nr=-1;L4.entferne('lied-hund');L4.entferne('lied-hund-gabe');if(L4.neuZeichnen)L4.neuZeichnen()}

// ── Auf dem Platz: Ton, Barden und Hund zusammen. o = {ctx: Tonkern des Spiels, zeige(wer, Text, ms)} ──
var P=null,PUFFER=null,ALLE=['T','G','D'];
function F(w){return w==='T'?root.L4BARDE:root.L4BARDETRIO[w]}
function reihen(){var r=[0,1],o={};['singen','greifen','stehen','stimmen','verbeugen','wischen','schritt','meckern','schlafen','sitzen','spielen','nicken','wecken','angelehnt','sitzend','umgesunken'].forEach(function(k){o[k]=r});return o}
function leinwand(w){return bild('canis-'+w+'.webp').then(function(im){var c=D.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);return Object.assign({bogen:c},DAT.fig[w].b,{col:reihen()})})}
function vorbereiten(ctx){return lade().then(function(){return Promise.all([PUFFER||(PUFFER=root.fetch(HIER+'canis-platz.mp3'+Q).then(function(r){if(!r.ok)throw new Error('canis-platz.mp3 '+r.status);return r.arrayBuffer()}).then(function(b){return new Promise(function(ok,no){ctx.decodeAudioData(b,ok,no)})}).catch(function(e){PUFFER=null;throw e}))].concat(ALLE.map(leinwand)))})}
function starte(o){if(P)return P.p;var me=P={o:o,ab:0,q:null,g:null,b:null,alt:-1,zeile:-1,hand:false,ende:false};
 me.p=vorbereiten(o.ctx).then(function(a){if(P!==me)return false;me.b={T:a[1],G:a[2],D:a[3]};me.g=o.ctx.createGain();me.g.gain.value=0;me.g.connect(o.ctx.destination);me.q=o.ctx.createBufferSource();me.q.buffer=a[0];me.q.connect(me.g);me.ab=o.ctx.currentTime+DAT.hund.vor;me.q.start(me.ab);
  ALLE.forEach(function(w){if(F(w).lage().haltung==='schlafen')F(w).haltung('wecken')});return true},function(e){if(P===me)P=null;throw e});return me.p}
function schritt(laut){if(!P||!P.q)return true;var t=P.o.ctx.currentTime-P.ab,f=Math.round(t*30),i,k,g;P.g.gain.setTargetAtTime(laut,P.o.ctx.currentTime,.08);
 if(t>=DAT.len+NACH-.1){stopp();return false}stelle(t);
 if(t>-4&&!P.hand){P.hand=true;var me=P;Promise.resolve(root.L4BARDETRIO.spielt({T:DAT.T,G:'rahmentrommel',D:'floete'})).catch(function(){}).then(function(){me.griff=true})}
 if(t>=DAT.len){if(!P.ende){P.ende=true;P.o.zeige(null);band()}return true}
 if((P.griff||t>0)&&t>-1&&f!==P.alt){i=Math.max(0,Math.min(DAT.fig.T.folge.length-1,f));ALLE.forEach(function(w){g=DAT.fig[w];P.b[w].col.singen[0]=g.folge[i];if(F(w).lage().haltung!=='singen')F(w).haltung('singen',0);F(w).haende(P.b[w]);F(w).mund(+g.mund[Math.min(g.mund.length-1,i)]/9)});
  for(i=0;i<DAT.kette.length;i++){k=DAT.kette[i];if(k[0]>P.alt&&k[0]<=f&&f-k[0]<6)root.L4BARDE.schlag(k[1])}P.alt=f}
 k=-1;for(i=0;i<DAT.ly.length;i++)if(t>=DAT.ly[i][0]-.05&&t<DAT.ly[i][1]+.25)k=i;
 if(k!==P.zeile){P.zeile=k;if(k<0)P.o.zeige(null);else{g=DAT.ly[k];P.o.zeige(g[2].split(''),g[3]+(g[4]?' ('+g[4].replace(/[,.:]$/,'')+')':''),(g[1]-t)*1000+400)}}return true}
// Instrumente sichtbar zurück aufs Tuch, jeder in seine Ruhe (wie hauptmenue.js bandZurueck)
function band(){var T=root.L4BARDETRIO,l=root.L4BARDEHAENDE?root.L4BARDEHAENDE.lage():{};ALLE.forEach(function(w){F(w).mund(0);F(w).haltung(w==='T'?'stehen':'sitzen',0);if(!l[w])F(w).haende(null)});T.spielt()}
function stopp(){var p=P;if(!p)return;P=null;PUFFER=null;p.o.zeige(null);if(p.g){try{p.g.gain.setTargetAtTime(0,p.o.ctx.currentTime,.1)}catch(e){}setTimeout(function(){try{p.q.stop();p.q.disconnect();p.g.disconnect()}catch(e){}},500)}if(p.hand&&!p.ende)band();weg()}      // Ton nicht behalten: entpackt 14 MB
root.L4HUNDELIED={lade:lade,stelle:stelle,weg:weg,starte:starte,schritt:schritt,stopp:stopp,lage:function(){return{da:!!HF,x:HF?HF.x:null,bild:HF?DAT.hund.folge[nr]:-1,knochen:!!kn,laeuft:!!P,t:P&&P.q?P.o.ctx.currentTime-P.ab:null,zeile:P?P.zeile:-1}},_spring:function(t){if(!P||!P.q)return false;var c=P.o.ctx,q=c.createBufferSource();q.buffer=P.q.buffer;try{P.q.stop()}catch(e){}P.q.disconnect();P.q=q;q.connect(P.g);P.ab=c.currentTime-t;t<0?q.start(P.ab):q.start(0,t);P.alt=-1;return true}};
})(typeof self!=='undefined'?self:this);
