// WAS DIE DATEI TUT: Doktor Hirnhammer tanzt Breakdance vor dem Pfahl der Barden (BD25, BARDE_FAHRPLAN.md): self.L4DOKTANZ. Geladen erst, wenn sein Lied „freestyle“ dran ist (barde/auftritt.js führt ihn).
// Bilder: doktor-tanz.png (tools/bd-medicus-tanz.cjs, aus dem Originalzeichner von 1.0), Gehen und Stehen aus medicus-leute.png wie in npc.js. Solange er hier ist, steht er nicht zugleich vor seiner Tür (L4NPC.leihe).
// komm(gleich) = er kommt von links die Straße herauf (gleich: kurzer Weg). fuehre(schlag, tanz, mund, hieb) je Bild: tanz = [[Schlag, Figur], …] aus dem Lied, mund und hieb (Hammer) 0 bis 1.
// geh() = aufstehen, falls er liegt, und zurück. weg() = sofort. blase(text, ms, o), kopf {x, y} für die Sprechblase, lage() → {da, wo, figur, bild}. Eigene Schleife nur, solange er da ist. Nichts im Spielstand. Notausschalter ?bd25=0.
(function(root){
'use strict';
function pk7(u){var F=self.AT3FELDFIGUR;return F?F.pfad(u):u}/* PK7a (feldfigur.js): neue Köpfe und Körper */
var L4=root.L4,D=root.document;if(!L4||root.L4DOKTANZ||/[?&]bd(25)?=0(?![0-9])/.test(root.location.search||''))return;
var S=D.currentScript&&D.currentScript.src||'',HIER=S.replace(/[^/?#]*([?#].*)?$/,''),Q=(S.match(/\?v=[^&#]+/)||[''])[0];
var ORT={x:862,y:1560},KOPF={x:ORT.x,y:ORT.y-74},B=null,ALT=null,ALTM={fw:48,fh:94,ax:24,ay:86,gehen:[0,8],stehen:[8,4]};
// Bilder je Schlag. Was hier fehlt, hat unten einen eigenen Takt
var TEMPO={horchen:1,wippen:2,toprock:4,drehung:6,kick:2,sechsschritt:4,windmuehle:7,kopfkreisel:9,einfrieren:1,schwindel:2},UNTEN={sechsschritt:1,windmuehle:1,kopfkreisel:1,einfrieren:1};
var Z={da:false,wo:'weg',x:0,y:0,weg:0,fig:'stehen',nr:0,auf:0,li:false,t:0,hieb:-1e9,vorHieb:0,staub:[],liegt:false,geht:0},RAF=0,F=null,LETZT=0;
function bild(n){return new Promise(function(ok,no){var i=new root.Image();i.onload=function(){ok(i)};i.onerror=function(){no(new Error(n))};i.src=pk7(HIER+n+Q)})}
var LAD=null;function laden(){return LAD||(LAD=Promise.all([bild('doktor-tanz.png'),bild('medicus-leute.png'),root.fetch(pk7(HIER+'doktor-tanz.json'+Q)).then(function(r){if(!r.ok)throw new Error('doktor-tanz.json '+r.status);return r.json()})]).then(function(a){B=a[2];B.img=a[0];ALT=a[1];return true}).catch(function(e){LAD=null;if(root.console)console.warn('BD25 Medicus:',e);return false}))}
var ZEIT=null;function jetzt(){return ZEIT!=null?ZEIT:root.performance.now()}
function leihe(an){var N=root.L4NPC;if(N&&N.leihe)N.leihe('medicus',an)}
// Er kommt am linken Bildrand herein, höchstens so weit weg, dass er rechtzeitig da ist
function rand(){var k=L4.kamera();return Math.max(ORT.x-230,Math.min(ORT.x-110,k.x-k.cw/2/k.z-26))}
function komm(gleich){Z.liegt=false;Z.geht=0;if(Z.da&&Z.wo!=='geht'&&Z.wo!=='liegt')return laden();if(!Z.da){Z.x=gleich?ORT.x-70:rand();Z.y=ORT.y+4;Z.da=true;leihe(true);
  F=L4.figur({id:'bd25-doktor',name:'Doctor Hirnhammer',x:Z.x,y:Z.y,fy:Z.y,bw:108,bh:100,unten:14,tw:20,th:62,male:male,tippen:function(){return true}})}Z.wo='kommt';schleife();return laden()}
function weg(){if(!Z.da)return;blase(null);Z.da=false;Z.wo='weg';L4.entferne('bd25-doktor');F=null;Z.staub=[];leihe(false);L4.neuZeichnen()}
function geh(){if(!Z.da||Z.wo==='geht'||Z.wo==='liegt')return;blase(null);if(Z.liegt){Z.wo='liegt';Z.geht=jetzt()+2600}else Z.wo='geht'}
function zeig(n,i,auf){if(Z.fig!==n||Z.nr!==i||Z.auf!==auf){Z.fig=n;Z.nr=i;Z.auf=auf;L4.neuZeichnen()}}
function fuehre(b,tanz,mund,hieb){if(!Z.da)return;var t=jetzt(),i,n='klopfen',s=0,k,c,u,auf=mund>.28?1:0;
 if(Z.wo==='kommt'){u=Math.max(.05,3.4-b);if(ORT.x-Z.x>1&&b<3.4){Z.eil=Math.max(46,(ORT.x-Z.x)/(u*.6));return}Z.wo='tanzt'}
 if(Z.wo!=='tanzt')return;Z.x=ORT.x;Z.y=ORT.y;
 for(i=0;i<(tanz||[]).length&&tanz[i][0]<=b;i++){n=tanz[i][1];s=tanz[i][0]}
 if(hieb>Z.vorHieb+.05)Z.hieb=t;Z.vorHieb=hieb||0;u=Math.max(0,b-s);if(!B||!B.col[n])return;c=B.col[n];
 if(n==='klopfen')k=(hieb==null?b>=0&&b%1<.25:t-Z.hieb<150)?1:0;      // ohne Ton klopft er auf jeden Schlag
 else if(n==='befehl')k=Math.floor(u/2)%2*2+Math.floor(u*2)%2;
 else if(n==='umfallen'){k=u<.7?0:u<1.05?1:u<1.4?2:3+Math.floor(u)%2;Z.liegt=u>=1.4}
 else k=Math.floor(u*(TEMPO[n]||2))%c[1];
 if(n==='windmuehle')Z.x+=Math.round(5*Math.sin(u*1.6));else if(n==='toprock')Z.x+=Math.round(4*Math.sin(u*Math.PI/2));
 if((UNTEN[n]||n==='umfallen'&&u>1.3&&u<1.7)&&t-(Z.letzterStaub||0)>130){Z.letzterStaub=t;Z.staub.push({x:Z.x+(Math.random()-.5)*44,y:Z.y+2+Math.random()*5,t:t,r:2+Math.random()*3})}
 zeig(n,k,auf);if(F&&F.x!==Z.x){F.x=Z.x;L4.neuZeichnen()}}
function schritt(dt,t){
 if(Z.wo==='kommt'){var v=(Z.eil||62)*dt;Z.x=Math.min(ORT.x,Z.x+v);Z.y=ORT.y+4*(1-Math.min(1,Math.max(0,1-(ORT.x-Z.x)/60)));Z.weg+=v;Z.li=false;if(Z.x>=ORT.x){Z.x=ORT.x;zeig('stehen',Math.floor(t/500)%4,0)}else zeig('gehen',Math.floor(Z.weg/3)%8,0)}
 else if(Z.wo==='liegt'){zeig('umfallen',t>Z.geht-500?1:3+Math.floor(t/600)%2,0);if(t>=Z.geht){Z.liegt=false;Z.wo='geht'}}
 else if(Z.wo==='geht'){Z.eil=0;Z.li=true;Z.x-=52*dt;Z.weg+=52*dt;zeig('gehen',Math.floor(Z.weg/3)%8,0);var k=L4.kamera();if(Z.x<Math.min(ORT.x-110,Math.max(ORT.x-420,k.x-k.cw/2/k.z-30))){weg();return}}
 if(Z.staub.length){Z.staub=Z.staub.filter(function(s){return t-s.t<700});L4.neuZeichnen()}
 if(F){F.x=Math.round(Z.x);F.y=F.fy=Math.round(Z.y)}}
function schleife(){if(RAF||ZEIT!=null)return;LETZT=0;RAF=root.requestAnimationFrame(function lauf(){RAF=0;if(!Z.da)return;var t=jetzt(),dt=LETZT?Math.min(.1,(t-LETZT)/1000):0;LETZT=t;schritt(dt,t);if(Z.da)RAF=root.requestAnimationFrame(lauf)})}
function hammer(g,x,y){g.fillStyle='#1b2f2e';g.fillRect(x-1,y-5,24,4);g.fillRect(x+15,y-9,9,11);g.fillStyle='#8a6644';g.fillRect(x,y-4,16,2);g.fillStyle='#7a5a3a';g.fillRect(x+16,y-8,7,9);g.fillStyle='#9a7a52';g.fillRect(x+16,y-8,7,2)}
function male(g){var x=Math.round(Z.x),y=Math.round(Z.y),t=jetzt(),b=B,m,flach=UNTEN[Z.fig]||Z.fig==='umfallen'&&Z.nr>1;
 if(Z.fig==='gehen'||Z.fig==='stehen'||!b){if(ALT){m=ALTM;g.drawImage(ALT,((m[Z.fig]||m.stehen)[0]+(m[Z.fig]?Z.nr:0))*m.fw,Z.li?m.fh:0,m.fw,m.fh,x-m.ax,y-m.ay,m.fw,m.fh)}return}
 g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(x,y+1,flach?(Z.fig==='kopfkreisel'?13:28):14,flach?5:4,0,0,7);g.fill();
 if(flach)hammer(g,ORT.x-62,ORT.y+9);
 g.drawImage(b.img,(b.col[Z.fig][0]+Z.nr)*b.fw,Z.auf*b.fh,b.fw,b.fh,x-b.ax,y-b.ay,b.fw,b.fh);
 Z.staub.forEach(function(s){var u=(t-s.t)/700;g.fillStyle='rgba(214,190,140,'+(.55*(1-u)).toFixed(2)+')';g.beginPath();g.ellipse(s.x,s.y-6*u,s.r*(1+1.6*u),s.r*(.7+u),0,0,7);g.fill()})}
function blase(x,ms,o){if(!L4.zeige)return false;if(!x)return L4.zeige(KOPF,null);o=o||{};o.ms=ms||2600;return L4.zeige(KOPF,x,o)}
root.L4DOKTANZ={ort:ORT,kopf:KOPF,laden:laden,_zeit:function(t){var dt=ZEIT!=null?Math.min(.1,Math.max(0,t-ZEIT)/1000):0;ZEIT=t;if(Z.da)schritt(dt,t)},komm:komm,fuehre:fuehre,geh:geh,weg:weg,blase:blase,lage:function(){return{da:Z.da,wo:Z.wo,figur:Z.fig,bild:Z.nr,mund:Z.auf,x:Z.x,liegt:Z.liegt,bereit:!!B}}};
})(typeof self!=='undefined'?self:globalThis);
