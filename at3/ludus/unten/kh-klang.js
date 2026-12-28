// WAS DIE DATEI TUT: Geräusche der Operation (KH6c, MEDICUS_FAHRPLAN.md): self.L4KHKLANG. Alles gerechnet, keine Tondatei: Säge auf Haut und Knochen, Kreischen, Knacken, Holzhammer, Schreie, Gluckern, Schluckauf, Ratten, Faden, Eimer.
// spiel(name, {laut, hoch, pan}) = einmal; REZEPT[name](Zufall) → Float32Array mit 22.050 Werten je Sekunde, je Name drei Fassungen, beim ersten Mal gerechnet und gemerkt. vor() rechnet in kleinen Häppchen voraus.
// Hall wie im Gewölbe. Lautstärke aus den Einstellungen im Hauptmenü (at3.menue vol). Still bei verdeckter Seite, ohne Berührung (Browserregel) und mit ?khton=0. frei() gibt alles zurück. Kein Spielzufall, nichts im Spielstand.
(function(root){
'use strict';
var SR=22050,FASS=3,TAU=6.28318530718,AUS=/[?&]khton=0(?![0-9])/.test(root.location&&root.location.search||'');
function zuf(s){s=s*7919+13;return function(){s=(s*16807)%2147483647;return s/2147483647}}
function feld(sek){return new Float32Array(Math.ceil(sek*SR))}
// Filter: Bandpass (Mitte f, Güte q) über ein ganzes Feld
function band(a,f,q,st){var w=TAU*f/SR,al=Math.sin(w)/(2*q),c=Math.cos(w),n=1+al,b0=al/n,a1=-2*c/n,a2=(1-al)/n,x1=0,x2=0,y1=0,y2=0,o=new Float32Array(a.length),k=st||1;for(var i=0;i<a.length;i++){var x=a[i],y=b0*x-b0*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;o[i]=y*k}return o}
function tief(a,f){var k=1-Math.exp(-TAU*f/SR),y=0,o=new Float32Array(a.length);for(var i=0;i<a.length;i++){y+=k*(a[i]-y);o[i]=y}return o}
function dazu(z,a,ab,st){var s=Math.round((ab||0)*SR);for(var i=0;i<a.length&&i+s<z.length;i++)z[i+s]+=a[i]*(st==null?1:st);return z}
function rausch(sek,r,h){var a=feld(sek);for(var i=0;i<a.length;i++)a[i]=(r()*2-1)*(h?h(i/SR,i/a.length):1);return a}
function norm(a,z){var m=0,i;for(i=0;i<a.length;i++)m=Math.max(m,Math.abs(a[i]));z=(z||.9)/(m||1);for(i=0;i<a.length;i++)a[i]=Math.tanh(a[i]*z*1.15);var e=Math.min(200,a.length);for(i=0;i<e;i++)a[a.length-1-i]*=i/e;return a}
function klang(sek,L){var a=feld(sek);L.forEach(function(p){for(var i=0;i<a.length;i++)a[i]+=Math.sin(TAU*p[0]*i/SR)*Math.exp(-i/SR*p[1])*p[2]});return a}      // angeschlagener Körper: [Hz, Abfall, Stärke]
function gleit(sek,f,h){var a=feld(sek),p=0;for(var i=0;i<a.length;i++){var u=i/a.length;p+=TAU*f(u,i/SR)/SR;a[i]=Math.sin(p)*h(u,i/SR)}return a}
function huelle(an,ab){return function(u){return u<an?u/an:u>1-ab?(1-u)/ab:1}}

// Ein Zug der Säge: jeder Zahn ein kleiner Schlag, dazu das Schaben. knochen 0 = Fleisch (nass, dumpf), 1 = Knochen (hell, kreischend)
function zug(r,knochen,her){var d=.3+r()*.06,z=feld(d),roh=feld(d),p=0,i,u,f,h;for(i=0;i<z.length;i++){u=i/z.length;h=Math.pow(Math.sin(Math.PI*Math.min(1,u*1.05)),.6);f=(knochen?105:70)*(her?1.18:1)*(.55+h*.8);p+=f/SR;if(p>=1){p-=1;var n=.5+r()*.8;for(var j=0;j<40&&i+j<roh.length;j++)roh[i+j]+=(r()*2-1)*n*h*Math.exp(-j/11)}roh[i]+=(r()*2-1)*h*(knochen?.12:.3)}
 if(knochen){dazu(z,band(roh,1150+r()*120,4),0,2.6);dazu(z,band(roh,2650+r()*200,6),0,2.2);dazu(z,band(roh,480,3),0,1.3);var q=1950+r()*500;dazu(z,gleit(d,function(u,t){return q*(1+.05*Math.sin(t*61))+(her?160:-120)*u},function(u){return Math.pow(Math.sin(Math.PI*u),2)*(.13+.09*r())}),0,1)}
 else{dazu(z,tief(roh,900),0,1.5);dazu(z,band(roh,700,2),0,1.2);dazu(z,schmatz(r,d*.9),0,.35)}
 return z}
// Nass: viele kleine Blasen, die nach oben rutschen
function schmatz(r,d){var z=feld(d),n=Math.round(d*32);for(var k=0;k<n;k++){var f=180+r()*620,l=.018+r()*.045;dazu(z,gleit(l,function(u){return f*(1+u*1.6)},function(u){return Math.sin(Math.PI*u)*.5}),r()*(d-l),.3+r()*.7)}return dazu(z,tief(rausch(d,r,function(t,u){return Math.sin(Math.PI*u)}),500),0,1.1)}
// Stimme: Kehle (Sägezahn mit Zittern und Kratzen) durch drei Formanten. f = Tonhöhe über u, V = [[F1,F2,F3] Anfang, Ende]
function stimme(r,d,f,V,hu,kratz){var q=feld(d),p=0,i,u,t;for(i=0;i<q.length;i++){u=i/q.length;t=i/SR;p+=f(u)*(1+.025*Math.sin(t*38)+.03*(r()-.5)*(kratz||1))/SR;p-=Math.floor(p);q[i]=((p*2-1)*(1+.35*Math.sin(t*TAU*31)*(kratz||0))+(r()*2-1)*.22*(kratz||.4))*hu(u)}
 var z=feld(d),v=V[0],w=V[1]||v;for(i=0;i<3;i++){var a=band(q,v[i],[5,7,8][i]),b=band(q,w[i],[5,7,8][i]),s=[1.5,1,.7][i];for(var k=0;k<z.length;k++){u=k/z.length;z[k]+=(a[k]*(1-u)+b[k]*u)*s}}return z}
var A=[820,1250,2700],O_=[480,850,2500],U_=[330,700,2300],E_=[520,1800,2600],I_=[300,2200,3000];
function schreiF(r){var f=[330,270,390][r()*3|0],k=r()*.3;return function(u){return f*(u<.12?.7+u*3:1.06-Math.max(0,u-.6)*(.7+k))}}

var REZEPT={
 fleisch:function(r){var z=feld(.72);dazu(z,zug(r,0,0));dazu(z,zug(r,0,1),.34,.85);return norm(z,.75)},
 knochen:function(r){var z=feld(.7);dazu(z,zug(r,1,0));dazu(z,zug(r,1,1),.33,.9);return norm(z,.85)},
 kreisch:function(r){var f=2300+r()*500,z=gleit(.75,function(u,t){return f*(1+.18*Math.sin(u*5+r()*.02))+70*Math.sin(t*170)},huelle(.08,.4));dazu(z,gleit(.75,function(u,t){return f*1.51*(1+.16*Math.sin(u*5))+90*Math.sin(t*211)},huelle(.1,.4)),0,.5);return norm(dazu(z,band(rausch(.75,r,huelle(.1,.4)),f,8),0,2.5),.42)},      // Metall auf Metall
 knack:function(r){var z=feld(.8),t=0,i;for(i=0;i<7;i++){dazu(z,band(rausch(.05,r,function(s){return Math.exp(-s*110)}),900+r()*2200,2.2),t,2.5+r()*3.5);t+=.012+r()*.05}dazu(z,klang(.3,[[150,22,1.2],[310,34,.8],[1240,60,.6]]),t);dazu(z,band(rausch(.06,r,function(s){return Math.exp(-s*70)}),1700,1.5),t,8);dazu(z,schmatz(r,.34),t+.05,.6);return norm(z,.98)},
 tock:function(r){var k=.95+r()*.1;return norm(dazu(klang(.4,[[210*k,20,1],[455*k,26,.9],[930*k,40,.5],[1720*k,65,.25]]),rausch(.02,r,function(s){return Math.exp(-s*300)}),0,.8),.95)},
 daumen:function(r){var z=klang(.4,[[120,26,1.3],[260,40,.6]]);dazu(z,tief(rausch(.09,r,function(s){return Math.exp(-s*45)}),900),0,2.2);dazu(z,band(rausch(.05,r,function(s){return Math.exp(-s*90)}),1500,2),.01,2.4);return norm(z,.9)},
 nagel:function(r){var k=.97+r()*.07;return norm(dazu(klang(.35,[[2350*k,15,.5],[3890*k,19,.35],[640*k,38,.8],[190,30,.7]]),rausch(.015,r,function(s){return Math.exp(-s*320)}),0,.7),.7)},
 flasche:function(r){var z=klang(.9,[[230,28,1],[1430,18,.5]]),i;for(i=0;i<14;i++){var f=2400+r()*4200;dazu(z,klang(.22,[[f,22+r()*24,.35],[f*1.47,34,.2]]),.02+r()*r()*.55,1)}return norm(dazu(z,band(rausch(.12,r,function(s){return Math.exp(-s*34)}),4200,1.2),0,2.2),.85)},
 platsch:function(r){var z=klang(.8,[[96,13,1.2],[205,18,.7],[740,24,.25]]);dazu(z,schmatz(r,.5),.05,.8);return norm(dazu(z,band(rausch(.4,r,function(s){return Math.exp(-s*11)}),1300,.8),.03,1.2),.85)},
 plopp:function(r){return norm(dazu(gleit(.09,function(u){return 240+u*u*900},function(u){return Math.sin(Math.PI*u)}),schmatz(r,.09),0,.4),.8)},
 aufprall:function(r){return norm(dazu(klang(.45,[[82,15,1.3],[170,24,.6]]),schmatz(r,.3),.02,.7),.85)},
 matsch:function(r){return norm(schmatz(r,.42),.6)},
 schrei:function(r){return norm(stimme(r,1.25,schreiF(r),[A,E_],huelle(.05,.35),1.5),.8)},
 schreikurz:function(r){return norm(stimme(r,.55,schreiF(r),[A,A],huelle(.06,.4),1.3),.75)},
 stoehn:function(r){var f=112+r()*26;return norm(stimme(r,1,function(u){return f*(1+.22*Math.sin(u*3.1))},[U_,O_],huelle(.2,.5),.5),.5)},
 kicher:function(r){var z=feld(1.05),i;for(i=0;i<6;i++)dazu(z,stimme(r,.12,function(u){return(265-i*13)*(1.12-u*.25)},[E_,A],huelle(.2,.5),.7),i*.155,1-i*.09);return norm(z,.6)},
 iih:function(r){return norm(stimme(r,.6,function(u){return 520+190*Math.sin(u*2.4)},[I_,E_],huelle(.08,.4),.3),.45)},
 gluck:function(r){var z=feld(1.3),i;for(i=0;i<5;i++){var f=170+r()*50;dazu(z,gleit(.13,function(u){return f+u*u*330},function(u){return Math.sin(Math.PI*u)}),i*.25+r()*.02,1);dazu(z,tief(rausch(.05,r,function(s,u){return 1-u}),700),i*.25+.12,.7)}return norm(z,.7)},
 hicks:function(r){return norm(dazu(stimme(r,.13,function(u){return 230+u*u*480},[I_,I_],huelle(.1,.15),.4),klang(.05,[[180,80,.6]]),.1),.65)},
 ruelps:function(r){var f=68+r()*14;return norm(stimme(r,.95,function(u){return f*(1+.35*Math.sin(u*7)*r())*(1.15-u*.3)},[O_,A],huelle(.06,.3),2.6),.75)},
 ratte:function(r){var z=feld(.5),n=2+(r()*3|0),t=0;while(n--){var f=3100+r()*1500;dazu(z,gleit(.07+r()*.04,function(u,s){return f*(1+.28*Math.sin(u*3.1))+130*Math.sin(s*300)},function(u){return Math.sin(Math.PI*u)}),t,.8);t+=.09+r()*.07}return norm(z,.32)},
 nagen:function(r){var z=feld(.7),i;for(i=0;i<7;i++)dazu(z,band(rausch(.035,r,function(s){return Math.exp(-s*100)}),1300+r()*900,2.5),i*.095+r()*.015,3);return norm(z,.45)},
 fliege:function(r){var f=165+r()*40;return norm(tief(stimme(r,1.3,function(u){return f*(1+.13*Math.sin(u*9))},[[600,1500,2600],[900,1900,3000]],huelle(.25,.35),.2),2600),.2)},
 faden:function(r){return norm(dazu(band(rausch(.3,r,function(s,u){return u*(1-u)*4}),2500,1.4),band(rausch(.03,r,function(s){return Math.exp(-s*120)}),900,2),0,1.8),.36)},
 boing:function(r){var f=128+r()*24;return norm(dazu(gleit(1.2,function(u,t){return f*(1+.24*Math.sin(t*34)*(1-u))},function(u){return Math.pow(1-u,1.6)}),gleit(1.2,function(u,t){return f*2.76*(1+.2*Math.sin(t*34)*(1-u))},function(u){return Math.pow(1-u,2.4)*.5}),0,1),.7)},
 geige:function(r){var L=[[523,.34],[659,.3],[622,.24],[523,.55],[494,.62]],z=feld(2.2),t=0,f0=440;L.forEach(function(n){var f=n[0]*(.985+r()*.05);dazu(z,gleit(n[1]+.12,function(u,s){return(u<.22?f0+(f-f0)*u/.22:f)*(1+.021*Math.sin(s*39))},huelle(.14,.24)),t,.7);dazu(z,band(rausch(n[1],r,huelle(.1,.2)),f*2,14),t,1.6);t+=n[1];f0=f});return norm(z,.5)},      // singende Säge, knapp daneben
 schwung:function(r){return norm(band(rausch(.24,r,function(s,u){return Math.pow(Math.sin(Math.PI*u),2)}),760,1.1),.32)},
 schnarch:function(r){var z=band(rausch(1.3,r,function(s,u){return Math.pow(Math.sin(Math.PI*u),1.4)*(1+.8*Math.sin(s*TAU*27))}),420,1.6,2);return norm(dazu(z,gleit(.4,function(){return 880},function(u){return Math.sin(Math.PI*u)*.1}),.85,1),.38)},
 puff:function(r){return norm(tief(rausch(.6,r,function(s,u){return Math.exp(-s*6)*(1-u)}),650),.4)},
 klatsch:function(r){return norm(dazu(band(rausch(.09,r,function(s){return Math.exp(-s*62)}),1400,.9),klang(.12,[[210,40,.7]]),0,1),.8)},
 tusch:function(){var z=feld(1.5);[[392,0,.16],[392,.17,.16],[523,.34,.9]].forEach(function(n){for(var k=1;k<6;k++)dazu(z,gleit(n[2]+.1,function(u,s){return n[0]*k*(1+.005*Math.sin(s*33))},huelle(.08,.4)),n[1],.7/k)});return norm(z,.45)},
 traurig:function(){var z=feld(2),t=0;[[311,.32],[294,.32],[277,.32],[262,.9]].forEach(function(n){for(var k=1;k<7;k++)dazu(z,gleit(n[1]+.05,function(u,s){return n[0]*k*(1+(n[1]>.5?.028:.006)*Math.sin(s*36))},huelle(.1,.3)),t,.6/k);t+=n[1]});return norm(z,.42)}};

var AC=null,ZIEL=null,HALL=null,PUF={},BAU={},ROH=[],WARTE=0,LAEUFT=[],LETZT={},GEZAEHLT={};
function laut(){try{var v=JSON.parse(root.localStorage.getItem('at3.menue')||'{}').vol;return v>=0&&v<=1?+v:.8}catch(e){return .8}}
function kontext(){if(AUS)return null;var C=root.AudioContext||root.webkitAudioContext;if(!C)return null;if(!AC)try{AC=new C();ZIEL=AC.createGain();ZIEL.gain.value=.7*laut();var K=AC.createDynamicsCompressor();K.threshold.value=-14;K.ratio.value=5;ZIEL.connect(K);K.connect(AC.destination);
  HALL=AC.createConvolver();var n=Math.round(AC.sampleRate*.9),b=AC.createBuffer(2,n,AC.sampleRate),r=zuf(5);for(var c=0;c<2;c++){var d=b.getChannelData(c),y=0;for(var i=0;i<n;i++){y+=.35*((r()*2-1)-y);d[i]=y*Math.pow(1-i/n,3.2)}}HALL.buffer=b;var w=AC.createGain();w.gain.value=.5;HALL.connect(w);w.connect(ZIEL)}catch(e){AC=null;return null}
 if(AC.state==='suspended')AC.resume().catch(function(){});return AC}
function roh(n,k){return PUF[n+k]||(PUF[n+k]=REZEPT[n](zuf(n.length*31+n.charCodeAt(0)*7+n.charCodeAt(1)+k*101)))}
function spiel(n,o){GEZAEHLT[n]=(GEZAEHLT[n]|0)+1;if(!REZEPT[n]||AUS||root.document&&root.document.hidden)return;var a=kontext();if(!a||a.state!=='running')return;o=o||{};var k=((LETZT[n]==null?-1:LETZT[n])+1)%FASS;LETZT[n]=k;
 var b=BAU[n+k];if(!b){var r=roh(n,k);b=BAU[n+k]=a.createBuffer(1,r.length,SR);b.getChannelData(0).set(r)}
 var q=a.createBufferSource(),g=a.createGain(),p=a.createStereoPanner?a.createStereoPanner():null;q.buffer=b;q.playbackRate.value=(o.hoch||1)*(.97+Math.random()*.06);g.gain.value=o.laut==null?1:o.laut;q.connect(g);if(p){p.pan.value=o.pan||0;g.connect(p);p.connect(ZIEL);p.connect(HALL)}else{g.connect(ZIEL);g.connect(HALL)}
 q.onended=function(){var i=LAEUFT.indexOf(q);if(i>=0)LAEUFT.splice(i,1)};LAEUFT.push(q);q.start()}
function still(){LAEUFT.splice(0).forEach(function(q){try{q.stop()}catch(e){}})}
// Vorausrechnen: ein Geräusch je Häppchen, damit beim ersten Knacken nichts stockt
function vor(){if(AUS||!(root.AudioContext||root.webkitAudioContext)||WARTE)return;ROH=[];for(var k=0;k<FASS;k++)for(var n in REZEPT)if(!PUF[n+k])ROH.push([n,k]);(function w(){WARTE=0;var x=ROH.shift();if(!x)return;roh(x[0],x[1]);WARTE=root.setTimeout(w,30)})()}
function frei(){still();root.clearTimeout(WARTE);WARTE=0;ROH=[];PUF={};BAU={};if(AC){AC.close().catch(function(){});AC=ZIEL=HALL=null}}
var X={spiel:spiel,still:still,vor:vor,frei:frei,kontext:kontext,REZEPT:REZEPT,SR:SR,FASS:FASS,zuf:zuf,gespielt:function(){return GEZAEHLT},an:function(v){if(v!=null){AUS=!v;if(AUS)still()}return !AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=X;else root.L4KHKLANG=X;
})(typeof self!=='undefined'?self:this);
