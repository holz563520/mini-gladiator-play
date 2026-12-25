// WAS DIE DATEI TUT: Die Szene zu „Brother Wolf“ (BARDE_FAHRPLAN.md, Welle 12): Ein Wolf kommt die Straße herauf, bleibt am Rand stehen, setzt sich zu den dreien und heult an den Stellen, an denen im Lied der Wolf heult. In der letzten Strophe steht er auf und geht, danach heult es nur noch aus der Ferne. self.L4BARDEWOLF.
// Geladen erst, wenn das Lied „brotherwolf“ dran ist; barde/auftritt.js führt sie. Alles hängt an den Zeilenanfängen des Lieds, das Maul am Ton (tiere.W aus barde/satz.js, „wolf“), ohne Ton an HEUL. Reine Rechnung (stand), auch in Node.
// · vorher() = sie stimmen noch, er ist noch nicht da. fuehre({t, z0, bpm, tiere}) je Bild. ende() und weg() = er ist weg.
// · Der Wolf ist die Originalzeichnung aus dist/hund.js als fertiger Bogen (barde-wolf.png, .json aus tools/bd-wolf-bild.cjs). Kein Tier zum Fangen, nichts im Spielstand.
// · Leistung: ein drawImage je Bild. Notausschalter ?bdwolf=0, ?bd=0.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&!!module.exports;
var WEG=778,RAND=806,PLATZ=829,Y=1537,TEMPO=17,FORT=24;      // Weltpunkte und Weltpunkte je Sekunde
// Heulen ohne Ton: [Zeile, Schläge nach ihrem Anfang, Länge]. Dieselben Stellen wie „wolf“ in satz.json, die letzte (aus der Ferne) fehlt
var HEUL=[[1,6.1,5.6],[3,4.2,2.1],[6,1.4,3.6],[7,2.5,8]];
function klemm(u){return u<0?0:u>1?1:u}
function ohneTon(t,z0,b){for(var i=0;i<HEUL.length;i++){var h=HEUL[i],u=(t-z0[h[0]])/b-h[1];if(u>=0&&u<h[2])return klemm(u*2)*klemm((h[2]-u)*2)}return 0}
// w = Maul 0–1, kopf = wie weit der Kopf schon oben ist (0–1), sch = Weg je Laufzyklus → W = {da, x, r, n, a}
function stand(t,z0,b,w,kopf,sch,W){var an=z0[0]+.3*b,los=z0[1]-b,sitz=los+(PLATZ-RAND)/TEMPO,geht=z0[8]+2*b,x,u;W.da=true;W.a=1;
 if(t<an){x=RAND-(an-t)*TEMPO;W.x=x;W.a=klemm((x-WEG)/10);W.da=W.a>0;W.r='geht';W.n=lauf(x-WEG,sch);return W}
 if(t<los){W.x=RAND;W.r='steht';W.n=ruhe(t);return W}
 if(t<sitz){W.x=RAND+(t-los)*TEMPO;W.r='geht';W.n=lauf(W.x-WEG,sch);return W}
 W.x=PLATZ;u=(t-sitz)/.56;if(u<1){W.r='setzt';W.n=Math.floor(u*4);return W}
 if(t<geht){if(kopf>.86){W.r='heult';W.n=(Math.floor(t*2.2)&1)*3+(w<.35?0:w<.8?1:2)}else if(kopf>.08){W.r='hebt';W.n=Math.min(2,Math.floor(kopf*3.4))}else{W.r='sitzt';W.n=ruhe(t)}return W}
 u=(t-geht)/.56;if(u<1){W.r='steht_auf';W.n=Math.floor(u*4);return W}
 u=t-geht-.56-.5;if(u<0){W.r='steht';W.n=2;return W}
 x=PLATZ-u*FORT;W.x=x;W.a=klemm((x-WEG)/14);W.da=W.a>0;W.r='weg';W.n=lauf(PLATZ-x,sch);return W}
function lauf(d,sch){return Math.floor(Math.max(0,d)/sch%1*12)}
// Er atmet, blinzelt, schaut einmal hoch und legt einmal ein Ohr an
function ruhe(t){var q=t%5.2;return q<.14?1:q>2.4&&q<3.3?2:q>4.2&&q<4.7?3:0}
if(NODE){module.exports={stand:stand,ohneTon:ohneTon,HEUL:HEUL,ORT:{WEG:WEG,RAND:RAND,PLATZ:PLATZ,Y:Y}};return}

var L4=root.L4,D=root.document;if(!L4||root.L4BARDEWOLF||/[?&](bd|bdwolf)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var S=D.currentScript&&D.currentScript.src||'',HIER=S.replace(/[^/?#]*([?#].*)?$/,''),Q=(S.match(/\?v=[^&#]+/)||[''])[0],LAD=null,J=null,F=null,W={da:false},KOPF=0,VT=null,MAUL=0;
function laden(){return LAD||(LAD=Promise.all([root.fetch(HIER+'barde-wolf.json'+Q).then(function(r){if(!r.ok)throw new Error('barde-wolf.json '+r.status);return r.json()}),new Promise(function(ok,no){var i=new root.Image();i.onload=function(){var c=L4._leinwand(i.width,i.height);c.getContext('2d').drawImage(i,0,0);ok(c)};i.onerror=function(){no(new Error('barde-wolf.png'))};i.src=HIER+'barde-wolf.png'+Q})]).then(function(a){J=a[0];J.bogen=a[1];return true}).catch(function(e){LAD=null;if(root.console)console.warn('BD Wolf:',e);return false}))}
function lage(){if(W.da&&!F)F=L4.figur({id:'bw-wolf',name:'A wolf nobody invited',x:W.x,y:Y,fy:Y,bw:J.ax+2,bh:J.ay+2,unten:J.ch-J.ay+1,male:male});else if(!W.da&&F){L4.entferne('bw-wolf');F=null;L4.neuZeichnen()}if(F)F.x=W.x}
function male(g){if(!J||!W.da)return;var i=J.col[W.r][0]+W.n,s=J.sk,x=Math.round(W.x*2)/2;if(W.a<1)g.globalAlpha=W.a;L4.zelle(g,J.bogen,(i%J.spalten)*J.cw*s,Math.floor(i/J.spalten)*J.ch*s,J.cw*s,J.ch*s,x-J.ax,Y-J.ay,J.cw,J.ch);if(W.a<1)g.globalAlpha=1}
function fuehre(o){if(!J)return;var b=60/o.bpm,dt=VT==null||o.t<VT||o.t-VT>.5?1:o.t-VT;VT=o.t;MAUL=o.tiere?o.tiere.W:ohneTon(o.t,o.z0,b);KOPF=MAUL>.02?Math.min(1,KOPF+dt*4.5):Math.max(0,KOPF-dt*2.6);stand(o.t,o.z0,b,MAUL,KOPF,J.schritt,W);lage()}
function weg(){W.da=false;KOPF=0;VT=null;if(J)lage()}
root.L4BARDEWOLF={laden:laden,fuehre:fuehre,ende:weg,weg:weg,lage:function(){return{da:!!F,bereit:!!J,x:W.x,reihe:F?W.r:null,nr:W.n,maul:MAUL,kopf:KOPF}}};
})(typeof self!=='undefined'?self:globalThis);
