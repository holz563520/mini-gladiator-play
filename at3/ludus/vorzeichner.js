// WAS DIE DATEI TUT: GB14 (GEBAEUDE_FAHRPLAN.md): Vorzeichnen beim Laden nie länger als 4 ms am Stück. Ersetzt L4.arbeit aus kern.js: Ein Malauftrag wird erst mitgeschrieben (schnell, nur Rechnen) und dann
// in kleinen Portionen auf die echte Leinwand gemalt. Das Bild ist Punkt für Punkt dasselbe, es entsteht nur über mehrere Bilder verteilt (Prüfung: tests/at3-gb14.cjs).
// · L4.arbeit(f) → A; A.weiter(bis) malt höchstens bis zur Uhrzeit bis und meldet true, wenn alles fertig ist; A.wert = was f zurückgibt. f bekommt S: S(g) = mitschreibender Pinsel für g.
//   Holt f sich selbst eine Leinwand (c.getContext('2d')), schreibt auch die mit: Die Maler der Häuser, Stände und Bäume mussten dafür nicht geändert werden.
// · Rechnet ein Maler selbst lange, ist er ein Generator (function*) und gibt mit yield ab: davor und danach darf eine Pause liegen.
// · Pixel lesen und schreiben geht sofort durch, davor wird alles Mitgeschriebene gemalt; ebenso, wenn eine beteiligte Leinwand neu bemessen wird. Ist der Auftrag vorbei, malt ein aufgehobener Pinsel direkt.
// Notausschalter: ?gb14=0, ?gb14v=0 (oder die Datei fehlt): jeder Auftrag am Stück wie vorher.
(function(root){
'use strict';
var L4=root.L4,K=root.HTMLCanvasElement&&root.HTMLCanvasElement.prototype;if(!L4||!L4.arbeit||!K||/[?&]gb14v?=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var jetzt=function(){return root.performance.now()},AKTIV=null,MESSG=null,N=7,E={auftraege:0,geteilt:0};
function holen(art){var g=this._gb14echt.apply(this,arguments);return AKTIV&&art==='2d'&&g?AKTIV.S(g):g}
K._gb14echt=K.getContext;

function Pinsel(g,A){this.g=g;this.A=A;this.canvas=g.canvas;this.l=undefined;this.m={fillStyle:g.fillStyle,globalAlpha:g.globalAlpha,font:g.font};this.fs=this.m.fillStyle;this.neu=false;this.st=[]}
function direkt(p,k,a){if(k==='=')p.g[a[0]]=a[1];else p.g[k].apply(p.g,a)}
function schreib(p,k,a){var A=p.A;if(A!==AKTIV){A.leeren();p.l=undefined;if(p.neu){p.neu=false;p.g.fillStyle=p.m.fillStyle}direkt(p,k,a);return}
 if(p.neu){p.neu=false;dazu(A,p,'=',['fillStyle',p.m.fillStyle])}dazu(A,p,k,a)}
function dazu(A,p,k,a){var Q=A.Q,n=A.n;Q[n]=p;Q[n+1]=k;Q[n+2]=a;Q[n+3]=Q[n+4]=Q[n+5]=Q[n+6]=0;A.n=n+N}
Pinsel.prototype.fillRect=function(x,y,w,h){var A=this.A;if(A!==AKTIV){schreib(this,'fillRect',[x,y,w,h]);return}var Q=A.Q,n=A.n;Q[n]=this;Q[n+1]='';Q[n+2]=this.fs;Q[n+3]=x;Q[n+4]=y;Q[n+5]=w;Q[n+6]=h;A.n=n+N};
Pinsel.prototype.save=function(){schreib(this,'save',[]);this.st.push(Object.assign({},this.m))};
Pinsel.prototype.restore=function(){schreib(this,'restore',[]);if(this.st.length){this.m=this.st.pop();this.fs=this.m.fillStyle}};
['translate','rotate','scale','transform','setTransform','resetTransform','beginPath','closePath','moveTo','lineTo','rect','roundRect','arc','arcTo','ellipse','quadraticCurveTo','bezierCurveTo','clip','fill','stroke','clearRect','strokeRect','fillText','strokeText','setLineDash']
 .forEach(function(k){Pinsel.prototype[k]=function(){schreib(this,k,[].slice.call(arguments))}});
// Quellen, die jemand gleich danach schließen könnte (ImageBitmap), gehen sofort durch
Pinsel.prototype.drawImage=function(im){var A=this.A,a=[].slice.call(arguments);if(A===AKTIV)A.wache(im);schreib(this,'drawImage',a);if(!(im instanceof root.HTMLCanvasElement)&&!(im instanceof root.HTMLImageElement))A.leeren()};
['getImageData','putImageData','getTransform','isPointInPath'].forEach(function(k){Pinsel.prototype[k]=function(){this.A.leeren();this.l=undefined;if(this.neu){this.neu=false;this.g.fillStyle=this.m.fillStyle}return this.g[k].apply(this.g,arguments)}});
['createImageData','createLinearGradient','createRadialGradient','createPattern'].forEach(function(k){Pinsel.prototype[k]=function(){return this.g[k].apply(this.g,arguments)}});
Pinsel.prototype.measureText=function(s){if(!MESSG)MESSG=K._gb14echt.call(L4._leinwand(1,1),'2d');MESSG.font=this.m.font;return MESSG.measureText(s)};
Object.defineProperty(Pinsel.prototype,'fillStyle',{get:function(){return this.m.fillStyle},set:function(v){this.fs=v;this.m.fillStyle=v;this.neu=true}});
['globalAlpha','font','textAlign','textBaseline','lineWidth','strokeStyle','lineCap','lineJoin','miterLimit','lineDashOffset','imageSmoothingEnabled','globalCompositeOperation','shadowBlur','shadowColor','shadowOffsetX','shadowOffsetY','filter','letterSpacing']
 .forEach(function(k){Object.defineProperty(Pinsel.prototype,k,{get:function(){return k in this.m?this.m[k]:this.g[k]},set:function(v){this.m[k]=v;schreib(this,'=',[k,v])}})});

var FREI=[];      // Listen werden wiederverwendet: neu wachsen lassen kostet mehr als das Mitschreiben
function Auftrag(f){var A=this;this.f=f;this.Q=FREI.pop()||[];this.n=0;this.P=0;this.it=null;this.an=false;this.zu=false;this.d=0;this.wert=undefined;this.pinsel=new Map();this.posten=new Set();
 this.S=function(g){if(!g||g instanceof Pinsel)return g;var p=A.pinsel.get(g);if(!p){A.pinsel.set(g,p=new Pinsel(g,A));A.wache(g.canvas)}return p}}
// Wird eine beteiligte Leinwand mitten im Auftrag neu bemessen (= geleert), muss vorher alles Mitgeschriebene gemalt sein. Der Wächter sitzt nur an dieser Leinwand und nur, solange der Auftrag läuft
Auftrag.prototype.wache=function(c){var A=this;if(!c||!c.getContext||A.posten.has(c))return;A.posten.add(c);['width','height'].forEach(function(k){var d=Object.getOwnPropertyDescriptor(K,k);
 Object.defineProperty(c,k,{configurable:true,enumerable:true,get:function(){return d.get.call(c)},set:function(v){A.leeren();d.set.call(c,v);A.pinsel.forEach(function(p){if(p.canvas===c){p.m={fillStyle:'#000000',globalAlpha:1,font:'10px sans-serif'};p.fs='#000000';p.st=[];p.l=undefined;p.neu=false}})}})})};
Auftrag.prototype.ab=function(){this.posten.forEach(function(c){delete c.width;delete c.height});this.posten.clear();if(this.Q){if(FREI.length<4&&this.Q.length<4e5){this.Q.fill(0);FREI.push(this.Q)}this.Q=null}};
// malt das Mitgeschriebene bis zur Uhrzeit bis (ohne Angabe alles); true = nichts mehr offen
Auftrag.prototype.leeren=function(bis){var Q=this.Q,n=this.n,i=this.P,z=0;if(!n)return true;
 for(;i<n;i+=N){var p=Q[i],k=Q[i+1];
  if(k===''){var s=Q[i+2];if(s!==p.l)p.g.fillStyle=p.l=s;p.g.fillRect(Q[i+3],Q[i+4],Q[i+5],Q[i+6])}else{if(k==='='){if(Q[i+2][0]==='fillStyle')p.l=Q[i+2][1]}else if(k==='restore')p.l=undefined;direkt(p,k,Q[i+2])}
  if(bis&&!(++z&15)&&jetzt()>=bis){this.P=i+N;if(this.P<n)return false}}
 this.n=this.P=0;return true};
Auftrag.prototype.schritt=function(){var vor=AKTIV,r;AKTIV=this;if(!vor)K.getContext=holen;
 try{if(!this.an){this.an=true;r=this.f(this.S);if(r&&typeof r.next==='function')this.it=r;else{this.wert=r;this.zu=true}}else{r=this.it.next();if(r.done){this.wert=r.value;this.zu=true}}}
 catch(x){this.zu=true;AKTIV=vor;this.leeren();this.ab();throw x}finally{AKTIV=vor;if(!vor)K.getContext=K._gb14echt}};
// Je Aufruf mindestens ein Stück; ein weiterer Rechenschritt beginnt nur, wenn er nach dem vorigen zu urteilen noch hineinpasst
Auftrag.prototype.weiter=function(bis){var erst=true,t;for(;;){
 if(this.n){if(!erst&&jetzt()>=bis||!this.leeren(bis)){this.teil=1;return false}erst=false}
 if(this.zu){this.pinsel.forEach(function(p){if(p.neu){p.neu=false;p.g.fillStyle=p.m.fillStyle}});this.ab();E.auftraege++;if(this.teil)E.geteilt++;return true}
 if(!erst&&jetzt()+this.d*1.5>=bis){this.teil=1;return false}
 t=jetzt();this.schritt();this.d=jetzt()-t;erst=false}};
L4.arbeit=function(f){return new Auftrag(f)};
root.L4VORZEICHNER=E;
})(typeof self!=='undefined'?self:this);
