// WAS DIE DATEI TUT: Szenen und Sprüche der Kellerband (KM7, KELLERMUSIK_FAHRPLAN.md): self.L4KBANDSZENEN. Zwanzig kleine Auftritte der Musiker mit echten Leuten: Unterschriftenliste, Ohrstöpsel, Streit mit dem Drillmeister, Gerald beim Doktor, Fehde mit Tullius …
// · Bühne ist die Regie aus keller-szenen.js (UG6): Von dort kommen Darsteller, Gehen, Kippen, Sprechblasen, Tagesgedächtnis und Aufräumen (L4KSZENEN.bau). Diese Szenen zählen dort mit, also nie mehr als zwei zugleich,
//   nie zwei in derselben Halle, der Schichtwechsel wartet. Ausgesucht werden sie hier (regie), weil sie dort spielen, wo die Band gerade steht.
// · Band: Die Haken, die keller-band.js an keller-band-weg.js gibt, werden mitgelesen (fang). Solange eine Szene läuft, steht die Marschuhr, es beginnt kein Stück, und bild() stellt die Musiker nach A.P (Folge je Musiker).
//   Während eines Stücks, auf dem Marsch, beim Essen und nachts beginnt nichts. Kündigt sich ein Stück an, geht es vor. An Liedern und Klang ändert sich nichts, alle Blasen sind stumm.
// · Wo: platz = nur Stammplatz, sonst auch in den Hallen, je Halt höchstens eine. STELLE = wo der Besucher vor dem Musiker steht; ist dort etwas gesperrt, fällt die Szene aus.
// · Wer: In den Hallen, wer dort gerade verschnauft; dazu Neugierige, die oben müßig herumstehen und die Treppe herunterkommen (in den Hallen vom Bildrand her). Nie, wer unter 50 Gesundheit hat oder gerade einen Kameraden verloren hat. An einem Todestag entfallen
//   die Szenen mit `ernst`.
// · Speicher: Während einer Szene ruhen die Bildstreifen fürs Spielen, jede Folge wird nach Gebrauch gleich freigegeben.
// · Doktor: Originalfigur aus ludus/medicus-leute.png, Tullius: nur seine Stimme durch das Loch über dem Podest (er ist oben angekettet), dazu ein Korb an der Schnur.
// Schnittstelle: szenen · laeuft() · spiele(id) (Werkzeuge) · ruhe(an) · mess · stand(). Texte sprache/keller-band-szenen-en.json. Notausschalter ?km7=0, ?km=0, ?ug6=0.
(function(root){
'use strict';
function pk7(u){var F=self.AT3FELDFIGUR;return F?F.pfad(u):u}/* PK7a (feldfigur.js): neue Köpfe und Körper */
var KE=root.L4KELLER,U=root.L4U,X=root.L4KSZENEN,D=root.document;if(!KE||!U||!X||!X.bau||!D)return;
if(/[?&](ug|ug1|ug6|km|km4|km5|km7)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VQ=V?'?v='+V:'';
var B=X.bau,R=KE.malen.R,O='#1d140d',TX=null,HK=null,WEG=null,K=null,uhr=0,SZ=[],LETZT={},A=null,WILL=null,NAECHST=5,HALT=null,RUHE=false,FORT=false,PNG=null,M={zahl:0,gespielt:{},fehler:''};
var PAUSE=150,P2=Math.PI/2;
function zf(){return Math.random()}      // nur Bild und Sprüche, kein Spielzufall
function wahl(l){return l[Math.floor(zf()*l.length)]}

// ══════ Haken der Band mitlesen ══════
function fang(W){var alt=W.neu;W.neu=function(H){HK=H;return huelle(alt.apply(this,arguments))};return W}
function huelle(w){var q=Object.assign({},w);WEG=w;
 q.auf=function(){A=null;FORT=false;WILL=null;HALT=null;return w.auf()};
 q.takt=function(dt){if(A&&A.band||WILL&&w.lage()==='halt')return;w.takt(dt)};
 q.fort=function(){FORT=true;if(WILL)weglassen(WILL);return w.fort()};      // „Somewhere Else“: Bis zum Abmarsch fängt nichts Neues an
 q.bild=function(m){return A&&A.band?stelle(m):w.bild(m)};
 q.darf=function(){return !A&&!WILL&&w.darf.apply(w,arguments)};
 q.daheim=function(){return !A&&!WILL&&w.daheim()};
 return q}
(function(){var w=root.L4KELLERWEG;if(w){fang(w);return}
 Object.defineProperty(root,'L4KELLERWEG',{configurable:true,enumerable:true,get:function(){return w},set:function(v){w=v&&v.neu?fang(v):v}})})();

// ══════ Musiker ══════
// A.P[n] = {f: Folge, t0: Beginn (null = Bildstreifen lädt noch), endlos}
function stelle(m){var p=A.P[m.n],F;if(p&&p.t0!=null&&(F=HK.folge(m.n,p.f))){var k=Math.floor((uhr-p.t0)*F.fps);if(p.endlos||k<F.b.length){HK.zeig(m,p.f,k%F.b.length);return true}p.fertig=true;A.P[m.n]=null}
 F=HK.folge(m.n,'stehen');HK.zeig(m,'stehen',Math.floor(m.t*F.fps)%F.b.length);if(p&&p.fertig&&p.t0!=null)HK.streifWeg(m,p.f);return true}      // vorbei: Streifen gleich wieder hergeben
function mu(n){return HK.finde(n)}
function tu(n,f,endlos){var a=A,p=a.P[n]={f:f,t0:null,endlos:!!endlos,fertig:false};if(!mu(n)){p.fertig=true;return p}a.F[n+'/'+f]=1;HK.streif(n,f).then(function(){if(p.t0==null)p.t0=uhr},function(){p.fertig=true});return p}
function lass(n){A.P[n]=null}
function* bis(p){for(var t=0;!p.fertig&&t<6;t+=B.dt())yield}
function setze(m,x,y){m.p.x=x;m.p.y=y;m.fig.x=x;m.fig.y=m.fig.fy=y}
// Musiker läuft: ein Bild der Folge = `schritt` Weltpunkte, darum rutschen die Füße nicht
function* wandert(n,f,pkt){var m=mu(n),F=HK.folge(n,f),S=root.L4KELLERBANDFIG.schritt(n)/2,p=tu(n,f,true),i,k,s=0;for(i=0;p.t0==null&&!p.fertig&&i<300;i++)yield;k=Math.floor((uhr-p.t0)*F.fps);
 for(i=0;i<pkt.length;){var q=pkt[i],k2=Math.floor((uhr-p.t0)*F.fps);for(;k<k2&&i<pkt.length;k++){q=pkt[i];var dx=q[0]-m.p.x,dy=q[1]-m.p.y,d=Math.hypot(dx,dy);if(Math.abs(dx)>2)m.links=dx<0;if(d<=S){setze(m,q[0],q[1]);i++}else setze(m,Math.round((m.p.x+dx/d*S)*2)/2,Math.round((m.p.y+dy/d*S)*2)/2)}yield}lass(n)}

// ══════ Reden (alle Blasen stumm, das Lied und der Klang bleiben unberührt) ══════
function dauer(t){return Math.max(1.9,Math.min(4,1.4+t.length*.047))}
// Satz i des Gesprächs: wer = Name eines Musikers, Darsteller oder {x, y}. Wartet, bis er gelesen ist
function* sagt(L,i,wer,kurz){var t=L.z[i];if(!t||!wer)return;var s=dauer(t);if(typeof wer==='string'){var m=mu(wer);if(m)HK.sagt(m,t,s)}else U.ruf(wer.f?B.wo(wer):wer,t,{ms:s*1000,stumm:true});M.saetze=(M.saetze|0)+1;yield*B.warte(kurz!=null?kurz:s*.92)}

// ══════ Wege der Besucher ══════
function* hin(s,x,y,v){v=v||72;var w=null;if(s.oben){s.oben=false;yield*B.geh(s,128,142,v*.6)}if(Math.hypot(x-s.x,y-s.y)>90&&K.weg)w=K.weg({x:s.x,y:s.y},{x:x,y:y});
 if(w){w=w.slice(1,-1);while(w.length&&Math.hypot(w[0].x-x,w[0].y-y)>=Math.hypot(s.x-x,s.y-y)-4)w.shift();while(w.length>1&&Math.hypot(w[w.length-2].x-x,w[w.length-2].y-y)<Math.hypot(w[w.length-1].x-w[w.length-2].x,w[w.length-1].y-w[w.length-2].y))w.pop();for(var i=0;i<w.length;i++)yield*B.geh(s,w[i].x,w[i].y+5,v)}yield*B.geh(s,x,y,v)}
function* heim(s,v){if(s.c&&s.c.oben){yield*hin(s,128,142,v||72);yield*B.geh(s,128,104,46);s.weg=true;return}yield*hin(s,s.heim[0],s.heim[1],v||72);if(s.c&&s.c.fern)s.weg=true;if(s.c&&s.c.seite!=null)s.row=s.c.seite}

// ══════ Besetzung ══════
// Stelle vor dem Musiker: [Abstand nach rechts, nach vorn]; am Stammplatz feste Punkte, dort stehen Kiste, Schale und Podest im Weg
var STELLE={ruptura:[67,2,299,252],nah:[46,8,279,265],gravius:[52,8,214,274],thud:[46,3,124,258],dicht:[41,1,119,256]};
function frei(x,y){var g=K.gehkarte,z=K.ZELLE||8;return[-8,0,8].every(function(d){var cx=Math.floor((x+d)/z),cy=Math.floor(y/z);return cx>=0&&cy>=0&&cx<g.b&&cy<g.h&&g.d[cy*g.b+cx]!==2})}
// Steht dort schon einer (meist der Drillmeister), gilt am Stammplatz die Stelle links vom Pult
function besetzt(x,y,nur){return K.figuren().some(function(f){return !f.aus&&!/^km4-/.test(f.id)&&(!nur||f.drill)&&Math.abs(f.x-x)<26&&Math.abs((f.yy!=null?f.yy:f.fy)-y)<(nur?26:14)})}
function punkt(d,ort){var q=STELLE[d.bei],m=mu(d.mit[0]);if(!m)return null;if(!q)return[m.p.x,m.p.y];if(ort==='stairs')return d.bei==='gravius'&&besetzt(q[2],q[3])?[160,275]:[q[2],q[3]];for(var i=0;i<2;i++){var p=[m.p.x+q[0],m.p.y+q[1]-8*i];if(frei(p[0],p[1]))return !d.drill&&besetzt(p[0],p[1]+8,1)?null:p}return null}
var LAGE={um:-99,schwer:{},tot:false},FRAGT=-1;
// Wer ist angeschlagen oder trauert? Dieselben Quellen wie bei den Liedern (KM3)
function schonung(){var T=root.AT3KELLERTEXT,L=root.L4LEUTE,q=L&&L.quelle&&L.quelle(),t=HK.tag(),s=root.AT3SPIEL,k=s&&s.kern&&s.kern();if(!q||!T)return;function setz(meld){var o={},V={},id;for(id in q.per){V[id]={bereich:'x'};var p=q.per[id];if(p&&(p.hp!=null&&p.hp<50||p.ruht))o[id]=1}T.leute(q.per,V,t,meld,[]).forEach(function(p){if(p.trauer)o[p.id]=1});LAGE={um:uhr,schwer:o,tot:T.gefallen(meld,t)}}
 if(uhr-LAGE.um<20)return;LAGE.um=uhr;setz(LAGE.meld||[]);if(FRAGT!==t&&k&&k.leute){FRAGT=t;k.leute({frage:'barde'}).then(function(r){var b=r&&r.barde,l=b&&(b.alt||[]).concat(b.L||[])||[];setz(l);LAGE.meld=l},function(){FRAGT=-1})}}
// Wo kommt ein Neugieriger von oben ins Bild? Am Stammplatz die Treppe, sonst der letzte Punkt seines Wegs, der gerade außerhalb des Bildausschnitts liegt
function eingang(p){var w=K.weg&&K.weg({x:128,y:142},{x:p[0],y:p[1]}),c=K.kamera(),b=c.cw/c.z/2+26,h=c.ch/c.z/2,l=0,i,k;if(!w)return null;for(i=w.length-1;i>0;i--){var a=w[i],e=w[i-1],d=Math.hypot(a.x-e.x,a.y-e.y);for(k=0;k<d;k+=6){var x=a.x+(e.x-a.x)*k/d,y=a.y+(e.y-a.y)*k/d+5;if(l+k>460)return null;if(Math.abs(x-c.x)>b||y<c.y-h-8||y-54>c.y+h)return[Math.round(x),Math.round(y)]}l+=d}return null}
function mische(l){for(var i=l.length-1;i>0;i--){var j=Math.floor(zf()*(i+1)),t=l[i];l[i]=l[j];l[j]=t}return l}
function leute(ort,p){var l=[],da={},platz=ort==='stairs';function gut(c){return !LAGE.schwer[c.id]}K.figuren().forEach(function(f){if(f.pid!=null&&!f.aus)da[f.pid]=1});
 l=B.cand(platz?'dummies':ort).filter(gut);if(platz)l=l.filter(function(c){return !c.sitzt}).slice(0,3);else l=l.map(function(c){c.d=Math.hypot(c.x-p[0],c.y-p[1]);return c}).filter(function(c){return c.d<290}).sort(function(a,b){return a.d-b.d});
 var e=platz?[128,104]:l.length<3?eingang(p):null,L=root.L4LEUTE,g=[];if(e&&L&&L.liste)L.liste().forEach(function(q){if(q.bild&&/^(olive|reden|schlendern|sitzen)$/.test(q.tat||'')&&!da[q.id]&&!LAGE.schwer[q.id])g.push({id:q.id,name:q.name,x:e[0],y:e[1],oben:platz,fern:!platz,nimm:function(){},gib:function(){}})});
 g=mische(g).slice(0,5).map(function(q,i){if(!platz)q.y+=i*3;return q});return platz?mische(l.concat(g)):l.concat(g)}
function besetze(d){var ort=WEG.stand().ort;if(ort==='bett')return null;if(d.wo==='platz'?ort!=='stairs':d.wo&&d.wo!==ort)return null;if(LAGE.tot&&d.ernst)return null;if(!d.mit.every(mu)||!B.frei(ort))return null;
 var p=punkt(d,ort);if(!p)return null;if(d.drill){var s=B.drillmeister();if(!s||s.hier!==ort&&!(ort==='stairs'&&s.hier==='dummies'))return null;return{l:[],p:p,b:ort}}
 if(d.probe&&!d.probe(p))return null;var l=d.n?leute(ort,p):[];if(l.length<(d.n||0))return null;return{l:l.slice(0,d.max||d.n||0),p:p,b:ort}}
function spruchDa(d){return !!TX&&TX.szenen[d.id].some(function(z){return z.split('|').every(function(q){return !X.gesagt(q)})})}

// ══════ Regie ══════
function karteOffen(){var k=D.querySelector('#ludus4 .l4u .l4karte');return !!k&&!k.hidden}
// Kommt hier gleich ein Stück? Dann geht es vor. Ein fertiges Stück, das erst in einer anderen Halle dran ist, hält keine Szene auf
function stueckHier(){if(!HK.stueckKommt())return false;var b=HK.mann();return !!WEG.darf({mann:b?{bereich:b}:null},false)}
function darf(){if(!HK||!WEG||!K||!TX||A||HK.spielt()||stueckHier()||!HK.leute().length||!HK.zuSehen()||karteOffen())return false;var l=WEG.lage();return l==='platz'||l==='halt'&&(!!WILL||WEG.stand().t>1)}
function starte(w){var d=w.d,b=besetze(d),L;WILL=null;if(!b||HK.akt())return null;HK.leute().forEach(function(m){HK.marotteAus(m);HK.streifWeg(m,'spielen')});A={id:d.id,band:true,P:{},F:w.F,ab:HK.leute().map(function(m){return{m:m,x:m.p.x,y:m.p.y,l:m.links}})};HALT={ort:b.b,um:uhr};
 L=A.L=B.starte(d,b);L.ort=b.b;L.p=b.p;L.akt.forEach(function(s,i){if(s.c.oben)s.oben=true;s.f.tippen=function(){U.hinweis(s.name+' '+TX.tipp[(s.id+i)%TX.tipp.length])}});LETZT[d.id]=uhr;M.zahl++;M.gespielt[d.id]=(M.gespielt[d.id]|0)+1;return L}
function schluss(L){var a=A;if(!a||a.L&&a.L!==L)return;A=null;NAECHST=uhr+3+zf()*5;LETZT[a.id]=uhr;a.ab.forEach(function(q){var m=q.m;if(HK.leute().indexOf(m)<0)return;setze(m,q.x,q.y);m.links=q.l;HK.marotteAus(m);HK.zeig(m,'stehen',0);HK.streif(m.n,'spielen').catch(function(){})});
 Object.keys(a.F).forEach(function(k){var q=k.split('/'),m=mu(q[0]);if(m&&!/^(stehen|spielen|singen)$/.test(q[1]))HK.streifWeg(m,q[1])})}
function vormerken(d){var F={},l=[];(d.folgen||[]).slice(0,1).forEach(function(k){      // nur die erste Folge vorab, die anderen, wenn sie dran sind (Speicher)
  var q=k.split('/');if(mu(q[0])){F[k]=1;l.push(HK.streif(q[0],q[1]))}});if(d.doktor)l.push(doktorBild());var w=WILL={d:d,F:F,ab:uhr,da:false};Promise.all(l).then(function(){w.da=true},function(e){w.aus=true;M.fehler=d.id+': '+(e&&e.message||e)})}
function weglassen(w){WILL=null;NAECHST=uhr+2;Object.keys(w.F).forEach(function(k){var q=k.split('/'),m=mu(q[0]);if(m)HK.streifWeg(m,q[1])})}
function regie(){if(WILL){if(WILL.aus||uhr-WILL.ab>14||!darf()){weglassen(WILL);return}if(WILL.da&&!HK.akt()&&!starte(WILL))NAECHST=uhr+1;return}
 if(FORT&&WEG&&WEG.lage()==='marsch')FORT=false;if(RUHE||FORT||uhr<NAECHST||!darf())return;var st=WEG.stand();if(st.ort!=='stairs'&&HALT&&HALT.ort===st.ort&&uhr-HALT.um<60)return;
 schonung();var l=SZ.filter(function(d){return(LETZT[d.id]==null||uhr-LETZT[d.id]>PAUSE)&&spruchDa(d)});
 for(var i=l.length-1;i>0;i--){var j=Math.floor(zf()*(i+1)),t=l[i];l[i]=l[j];l[j]=t}l.sort(function(a,b){return(b.wo===st.ort?1:0)-(a.wo===st.ort?1:0)||(M.gespielt[a.id]|0)-(M.gespielt[b.id]|0)});
 for(i=0;i<l.length;i++)if(besetze(l[i])){vormerken(l[i]);return}NAECHST=uhr+.7}
function szene(d){d.b='alle';d.lang=34;d.texte=function(){return TX.szenen[d.id]};d.schluss=schluss;SZ.push(d)}

// ══════ Dinge (Weltpunkte, hell und dunkel wie die Dinge auf dem Podest) ══════
function brett(g,x,y,n,fett){var i,j;R(g,x-1,y-1,17,22,O);R(g,x,y,15,20,'#7a5630');R(g,x,y,15,1,'#a07844');R(g,x+13,y+1,2,19,'#5c3f22');R(g,x+1,y+2,12,17,'#e3d3a6');R(g,x+1,y+2,12,1,'#f3e6c0');R(g,x+11,y+3,2,16,'#cdbb8a');R(g,x+5,y-2,5,3,O);R(g,x+6,y-1,3,1,'#9a9da5');R(g,x+2,y+4,9,1,'#6d1f15');
 for(i=0;i<n;i++)for(j=0;j<3;j++)R(g,x+2+j*3+(i*5+j)%2,y+7+i*2,2,1,i&1?'#3b3a4a':'#1a0d05');if(fett){R(g,x+3,y+12,7,1,'#6f7a2a');R(g,x+2,y+13,1,3,'#6f7a2a');R(g,x+10,y+13,1,3,'#6f7a2a');R(g,x+3,y+16,7,1,'#6f7a2a');R(g,x+5,y+13,3,3,'rgba(150,160,60,.35)')}}      // Fett: Thuds Unterschrift, ein Suppenrand
function feder(g,x,y){for(var i=0;i<8;i++)R(g,x+(i>>1),y-i,i>3?3:1,1,i>3?(i&1?'#efe8d6':'#cfc4a4'):'#1a0d05')}
function schwert(g,x,y,n,heiss){var i;R(g,x-1,y-5,4,6,O);R(g,x,y-4,2,4,'#6e4c2a');R(g,x,y-4,1,4,'#94693b');R(g,x-1,y,4,3,O);R(g,x,y,2,2,'#c9a24a');R(g,x-4,y-7,10,3,O);R(g,x-3,y-6,8,1,'#c9a24a');R(g,x-3,y-6,3,1,'#f3dfa8');
 for(i=0;i<n;i++){var s=i>n-4?1:0;R(g,x-2+s,y-8-i,6-2*s,1,O);R(g,x-1+s,y-8-i,4-2*s,1,'#a9b2b8');R(g,x-1+s,y-8-i,1,1,'#e6edf0');if(!s)R(g,x+2,y-8-i,1,1,'#6d777d')}R(g,x-1,y-8-n,4,1,O);if(heiss>0){R(g,x-1,y-8-n,4,2,'#ffb04a');R(g,x,y-9-n,2,1,'#fff3c4')}else if(n>9){R(g,x+1,y-13,1,2,'#7a4526');R(g,x,y-19,1,1,'#7a4526')}}
function holz(g,x,y,k,um){var i,c=['#a07844','#c79a5c','#8a6338','#6e4c2a'];for(i=0;i<k;i++){R(g,x-1,y-i-1,5,3,O)}for(i=0;i<k;i++){R(g,x,y-i,3,1,c[(i*7)%3]);R(g,x,y-i,1,1,c[1])}if(!um){R(g,x-3,y-5,9,3,O);R(g,x-2,y-4,7,1,c[3])}[0,1,2].forEach(function(j){R(g,x+j,y-k-(j*2)%3,1,2,c[1])})}
function brot(g,x,y,a){R(g,x-6,y-5,12,9,O);R(g,x-5,y-4,10,7,'#c08a48');R(g,x-5,y-4,10,2,'#8a5526');R(g,x-4,y-1,8,3,'#e6c690');R(g,x-4,y-1,3,1,'#f6e2b8');R(g,x+1,y,2,1,'#c79a5c');if(a)R(g,x+2,y-4,3,2,'#3d2413')}
function socke(g,x,y,dampf,t){R(g,x-1,y-1,7,9,O);R(g,x,y,5,7,'#a5664f');R(g,x,y,2,7,'#c2826a');R(g,x,y,5,2,'#7d4a3a');R(g,x-1,y+7,11,5,O);R(g,x,y+7,9,3,'#7d4a3a');R(g,x,y+7,4,1,'#a5664f');R(g,x+7,y+8,2,1,'#2a1a14');R(g,x+2,y+3,1,2,O);if(dampf)for(var i=0;i<3;i++){var u=(t*.7+i/3)%1;R(g,x+1+i*2+Math.round(Math.sin(t*5+i)*1.5),y-3-Math.round(u*12),2,2,'rgba(210,205,190,'+(.45*(1-u)).toFixed(2)+')')}}
function knopf(g,x,y){R(g,x-2,y-2,6,6,O);R(g,x-1,y-1,4,4,'#cfc9ba');R(g,x-1,y-1,3,1,'#f3efe2');R(g,x,y,1,1,O);R(g,x+1,y+1,1,1,O)}
function binde(g,x,y,w,i){R(g,x-1,y-1,w+2,5,'#6b6350');R(g,x,y,w,3,'#e8e0cc');R(g,x,y,w,1,'#fbf7ea');R(g,x,y+2,w,1,'#b9ae92');if(i%3===1)R(g,x+3+i%4,y+1,2,1,'#8f2a24')}
// Wickel um den stehenden Mann (Ursprung an den Füßen): u = 0 bis 1 von den Knien bis zur Stirn
function wickel(g,u){var L=[[-7,-13,14],[-7,-17,14],[-7,-21,14],[-8,-25,16],[-8,-29,16],[-8,-33,16],[-6,-46,12],[-6,-49,12]],n=Math.floor(u*L.length+1e-6),i;for(i=0;i<n;i++)binde(g,L[i][0],L[i][1],L[i][2],i);if(n>=8){R(g,6,-49,5,2,'#e8e0cc');R(g,8,-47,2,5,'#d3cab2')}}
function kreide(g,x,y,w,u){var n=Math.round((2*w+26)*u),i,a;for(i=0;i<n;i++){a=i<w?[i,0]:i<w+13?[w,i-w]:i<2*w+13?[2*w+13-i,13]:[0,2*w+26-i];if(i%7<5)R(g,x+a[0],y+a[1],1,1,i&1?'#e8e2d2':'#c9c2ae')}}
function herz(g,x,y){R(g,x,y,2,2,'#c0202c');R(g,x+3,y,2,2,'#c0202c');R(g,x,y+1,5,2,'#c0202c');R(g,x+1,y+3,3,1,'#8f2a24');R(g,x+2,y+4,1,1,'#8f2a24');R(g,x,y,1,1,'#ff8a90')}
function blase(s,x,y){B.blitz(A.L,x,y,s||6)}

// ══════ Der Doktor ══════
function doktorBild(){if(PNG)return PNG.p;var i=new root.Image();PNG={i:i};PNG.p=new Promise(function(ok,no){i.onload=function(){ok()};i.onerror=function(){PNG=null;no(new Error('medicus-leute.png'))};i.src=pk7(BASIS+'../medicus-leute.png'+VQ)});return PNG.p}
function doktor(L){var s=B.figur('doktor',TX.doktor.name,null);s.c={gib:function(){},oben:true};s.x=128;s.y=104;s.oben=true;s.heim=[128,104];s.hammer=0;s.deko=function(){};s.wo=function(){return s.f.aus?null:{x:s.f.x,y:s.f.yy-66}};
 s.f.male=function(g,t){if(s.f.aus||!PNG)return;var c=s.hammer?14+(Math.floor(t*9)&3):s.col<8?s.col:s.col===10||s.col===11?s.col+2:8+(Math.floor(t*2)&3);g.drawImage(PNG.i,c*48,s.row?94:0,48,94,s.f.x-24,s.f.yy-86,48,94)};s.f.tippen=function(){U.hinweis(TX.doktor.name+'. '+TX.doktor.sub)};L.akt.push(s);return s}

// ══════ Die Szenen ══════
// mit = wer von der Band da sein muss (der erste gibt die Stelle vor), n/max = Besucher, rollen = wer die Sätze sagt (G, R, T, D = Drillmeister, M = Medicus, U = Tullius, 1 = Besucher)
szene({id:'petition',mit:['thud','gravius'],n:1,bei:'thud',rollen:'1TG',folgen:['thud/freunde','gravius/nicken'],spiele:function*(L,s){var n=5,fett=false,fd=true;s.deko=function(g,x,y){var r=s.row?-1:1;brett(g,x+(r>0?5:-20),y-41,n,fett);if(fd)feder(g,x+(r>0?22:-23),y-22)};
 yield*hin(s,L.p[0],L.p[1]);s.row=1;yield*B.warte(.25);yield*sagt(L,0,s);s.col=2;fd=false;tu('thud','freunde');yield*sagt(L,1,'thud');fett=true;n=6;blase(5,s.x-14,s.y-30);s.col=11;yield*B.warte(.9);s.col=10;tu('gravius','nicken');yield*sagt(L,2,'gravius');s.row=0;s.col=11;yield*B.warte(.7);yield*heim(s)}});
szene({id:'wachs',wo:'platz',mit:['ruptura','thud'],n:1,bei:'nah',rollen:'R1R',folgen:['ruptura/finger','thud/topf'],spiele:function*(L,s){var zu=0;s.amKoerper=function(g){if(zu>0){R(g,-9,-44,4,5,O);R(g,-8,-43,2,3,'#e6cb7c');R(g,-8,-43,1,1,'#f3e2a8')}if(zu>1){R(g,6,-44,4,5,O);R(g,7,-43,2,3,'#d9b75a');R(g,7,-43,1,1,'#f3e2a8')}};
 yield*hin(s,L.p[0]-4,L.p[1]+3);s.row=0;s.col=10;tu('ruptura','finger');yield*sagt(L,0,'ruptura');s.col=2;yield*B.warte(.3);zu=1;s.col=8;yield*B.warte(.35);s.col=2;yield*B.warte(.3);zu=2;s.row=1;s.col=11;yield*sagt(L,1,s);yield*sagt(L,2,'ruptura');yield*hin(s,150,276,62);s.row=1;s.col=8;
  var p=tu('thud','topf');yield*B.warte(1.1);blase(7,mu('thud').p.x+6,mu('thud').p.y-56);yield*bis(p);s.col=2;yield*B.hopp(s,6,.3);yield*heim(s)}});
szene({id:'drill',drill:true,mit:['gravius','thud'],bei:'gravius',rollen:'DGT',folgen:['gravius/funken','thud/puppe'],spiele:function*(L){L.drill=true;var q=B.drillmeister(),s=q.s,x0=s.x,y0=s.y;q.spielt=true;s.heim=[x0,y0];yield*hin(s,L.p[0],L.p[1],84);s.row=1;s.col=2;yield*B.alle(sagt(L,0,s),B.warte(1.2,function(u,z){s.dx=Math.round(Math.sin(z*22))}));s.dx=0;s.col=8;
  tu('gravius','funken');yield*sagt(L,1,'gravius');
  // Sein Fuß wippt, ohne dass er es merkt
  var tz=0,an=true,l=L.ding({x:s.x-22,y:s.y-20,w:46,h:26},s.y+.4,function(g){if(!an)return;var k=(tz*3.4|0)&1;R(g,s.f.x-13,s.f.yy-(k?5:2),8,3,O);R(g,s.f.x-12,s.f.yy-(k?4:1),6,1,'#b9774f');if(k){R(g,s.f.x-17,s.f.yy-5,2,1,'#e8e2d2');R(g,s.f.x-18,s.f.yy-2,3,1,'#e8e2d2')}else B.note(g,s.f.x+14,s.f.yy-34,'#f3dfa8')});yield*B.warte(2.1,function(u,z){tz=z;s.dx=(z*3.4|0)&1});
  tu('thud','puppe');yield*sagt(L,2,'thud',1.4);an=false;L.weg(l);s.dx=0;s.col=10;yield*B.warte(.5);s.col=11;yield*B.warte(.5);yield*B.hopp(s,5,.25);yield*hin(s,x0,y0,96)}});
szene({id:'medicus',wo:'platz',ernst:true,doktor:true,mit:['thud'],rollen:'TMT',folgen:['thud/freunde'],spiele:function*(L){var m=mu('thud'),s=doktor(L),gb=0;yield*hin(s,m.p.x+68,m.p.y+4,58);s.row=1;m.links=true;yield*B.warte(.35);yield*sagt(L,0,'thud');s.col=10;yield*B.warte(.6);
  // Abklopfen: Der Hammer trifft Geralds Schädel, aus dem Balg kommen Staub und Motten
  var gx=m.p.x+37,gy=m.p.y-31,mo=[],l=L.ding({x:gx-34,y:gy-44,w:74,h:84},m.p.y+1,function(g,t){mo.forEach(function(o){if(o.t>1)return;var x=Math.round(gx+o.a*o.t*24+Math.sin(t*9+o.a*5)*2),y=Math.round(gy-6-o.t*30);R(g,x-1,y,1,1,'#cfc4a4');R(g,x+1,y,1,1,'#cfc4a4');R(g,x,y+((t*10|0)&1),1,1,'#8d7f5e')});if(gb){binde(g,Math.round(gx-9),Math.round(gy-9),14,1);R(g,gx+4,gy-14,3,5,'#6b6350');R(g,gx+5,gy-13,1,4,'#fbf7ea');R(g,gx+7,gy-12,3,2,'#e8e0cc')}});
  for(var i=0;i<3;i++){s.hammer=1;yield*B.warte(.28);s.hammer=0;blase(4+i,gx+4,gy-6);B.wirf('stairs','staub',gx,gy,m.p.y+2,4,i&1?1:-1);mo.push({a:(i-1)*.8+.2,t:0});mo.push({a:.5-i*.5,t:0});yield*B.warte(.34,function(){mo.forEach(function(o){o.t+=B.dt()*.55})})}
  L.neben.push(function(){mo.forEach(function(o){o.t+=B.dt()*.55});return A==null||A.L!==L});s.col=11;yield*sagt(L,1,s);s.col=2;yield*B.warte(.4);gb=1;blase(5,gx,gy-8);yield*sagt(L,2,'thud');tu('thud','freunde');s.col=10;yield*B.warte(1.1);s.row=0;yield*heim(s,64)}});
szene({id:'schleifen',mit:['ruptura'],n:1,bei:'ruptura',rollen:'1R1',folgen:['ruptura/schleifen'],spiele:function*(L,s){var n=30,h=0,hat=true;s.deko=function(g,x,y){if(!hat)return;schwert(g,x+(s.row?-14:12),y-20,n,h)};var x=L.p[0]-8;yield*hin(s,x,L.p[1]);s.row=1;s.col=2;yield*sagt(L,0,s);s.col=8;hat=false;var p=tu('ruptura','schleifen'),z=0;
  while(!p.fertig&&z<6){z+=B.dt();if(p.t0!=null&&zf()<B.dt()*7)B.wirf('stairs','splitter',mu('ruptura').p.x+34,mu('ruptura').p.y-24,s.y+3,1,1,.5);s.col=z>1.5?10:8;yield}n=5;h=1;hat=true;s.col=2;blase(6,s.x-13,s.y-30);yield*sagt(L,1,'ruptura');h=0;s.col=11;yield*sagt(L,2,s);yield*heim(s,52)}});
szene({id:'tullius',wo:'platz',ernst:true,mit:['gravius'],rollen:'UGU',folgen:['gravius/funken','gravius/nachlegen'],spiele:function*(L){var loch=function(){var c=K&&K.kamera();return c?{x:204,y:Math.max(46,c.y-c.ch/c.z/2+40)}:null},k={u:0,zettel:true,w:0},m=mu('gravius');
  L.ding({x:176,y:26,w:60,h:150},m.p.y+1,function(g,t){var y1=Math.round(44+k.u*100),x=Math.round(226+Math.sin(t*2.2)*2*k.u+k.w*Math.sin(t*30)*2),i;for(i=30;i<y1;i+=2)R(g,Math.round(208+(x-208)*(i-30)/(y1-30+1)),i,1,2,i&2?'#c79a5c':'#8a6338');if(k.u<.02)return;R(g,x-8,y1,17,12,O);R(g,x-7,y1+1,15,10,'#94703f');for(i=0;i<5;i++)R(g,x-7+(i&1)*2,y1+2+i*2,13,1,i&1?'#6e4c2a':'#b08a55');R(g,x-7,y1+1,15,1,'#c79a5c');
   if(k.zettel){R(g,x-5,y1-8,11,10,O);R(g,x-4,y1-7,9,8,'#efe8d6');R(g,x-4,y1-7,9,1,'#fffbe8');R(g,x-3,y1-5,7,1,'#6d1f15');R(g,x-3,y1-3,5,1,'#8d7f5e');R(g,x-3,y1-1,6,1,'#8d7f5e')}});
  yield*B.warte(1.5,function(u){k.u=u*(2-u)});yield*sagt(L,0,loch);tu('gravius','funken');yield*sagt(L,1,'gravius');k.zettel=false;B.blitz(L,226,140,6);var p=tu('gravius','nachlegen');yield*B.warte(1);
  // Der Rauch der Esse zieht durch das Loch, oben hustet es
  L.neben.push(function(){if(zf()<B.dt()*9)B.wirf('stairs','staub',206+zf()*8,70+zf()*30,140,1,0,.5);return p.fertig});k.w=1;yield*sagt(L,2,loch);k.w=0;yield*B.warte(.55,function(u){k.u=1-u*u});yield*bis(p)}});
szene({id:'saeule',mit:['thud'],n:1,bei:'dicht',rollen:'T1T',folgen:['thud/saeule','thud/puppe'],spiele:function*(L,s){yield*hin(s,L.p[0],L.p[1]);s.row=0;s.col=8;yield*B.warte(.6);var p=tu('thud','saeule'),z=0,x=s.x,an=false;while(!p.fertig&&z<6){z+=B.dt();if(p.t0!=null&&!an&&uhr-p.t0>.75){an=true;s.col=3;blase(8,s.x-10,s.y-34);B.wirf(L.ort,'staub',s.x,s.y,s.y+2,4,1);yield*B.hopp(s,6,.25,5)}yield}
  s.col=10;yield*sagt(L,0,'thud');s.row=1;s.col=11;yield*sagt(L,1,s);tu('thud','puppe');yield*sagt(L,2,'thud');s.x=Math.max(s.x,x);yield*heim(s)}});
szene({id:'verband',ernst:true,mit:['ruptura'],n:1,bei:'nah',rollen:'R1R',folgen:['ruptura/verband','ruptura/finger'],spiele:function*(L,s){var u=0;s.amKoerper=function(g){wickel(g,u)};yield*hin(s,L.p[0]+6,L.p[1]);s.row=1;yield*sagt(L,0,'ruptura',1.5);var p=tu('ruptura','verband'),z=0,q=false;
  while(!p.fertig&&z<7){z+=B.dt();if(p.t0!=null)u=Math.min(1,(uhr-p.t0)/2.6);s.dx=u<1?Math.round(Math.sin(z*13)*1.4):0;s.col=u<1?((z*6|0)&1?10:11):8;yield}u=1;s.dx=0;s.col=8;yield*sagt(L,1,s);tu('ruptura','finger');yield*sagt(L,2,'ruptura');
  // Steif wie ein Brett hüpft er davon, die Binde wickelt sich dabei ab
  s.row=0;for(var i=0;i<4;i++)yield*B.hopp(s,7,.3,s.x>s.heim[0]?-7:7);L.neben.push(function(){u=Math.max(0,u-B.dt()*.4);return u<=0});yield*heim(s,58)}});
szene({id:'messen',ernst:true,mit:['ruptura'],n:1,bei:'ruptura',rollen:'R1R',folgen:['ruptura/messen','ruptura/finger'],spiele:function*(L,s){var k=0,x=L.p[0],y=L.p[1]+9;yield*hin(s,x,y-7);s.row=1;L.ding({x:x-36,y:y-28,w:72,h:24},y-14,function(g){if(k>0)kreide(g,Math.round(x-32),Math.round(y-22),63,k)});tu('ruptura','messen');yield*B.alle(sagt(L,0,'ruptura'),B.warte(2.4,function(u,z){k=u;s.col=(z*2|0)&1?10:8}));
  s.pf=1;yield*B.kipp(s,P2,.5);B.wirf(L.ort,'staub',s.x,s.y,s.y+2,4);yield*sagt(L,1,s);s.zzz=true;tu('ruptura','finger');yield*sagt(L,2,'ruptura');yield*B.warte(.6);yield*B.auf(s);yield*B.schau(s,.8);yield*B.warte(.4,function(u){k=1-u});yield*heim(s)}});
szene({id:'linse',ernst:true,mit:['ruptura'],n:1,bei:'ruptura',rollen:'1R1',folgen:['ruptura/linse'],spiele:function*(L,s){var m=mu('ruptura'),an=true,zug=0;s.amKoerper=function(g){binde(g,-7,-15,8,0);binde(g,-7,-11,8,1)};yield*hin(s,L.p[0]-5,L.p[1]+1,66);s.row=1;
  // Das Ende ihres Putztuchs hängt noch an seinem Bein
  L.ding({x:m.p.x+40,y:m.p.y-14,w:70,h:24},s.y+.5,function(g,t){if(!an)return;var x0=m.p.x+46,x1=s.f.x-6+Math.round(s.dx),n=Math.max(1,x1-x0),i;for(i=0;i<n;i+=2){var v=Math.round(Math.sin(i*.35+t*3)*(1.6-zug*1.6)+Math.sin(i/n*3.14)*3*(1-zug)),y=Math.round(m.p.y-1+(s.f.yy-12-m.p.y+1)*i/n);R(g,x0+i,y+v-1,2,4,'#6b6350');R(g,x0+i,y+v,2,2,i%14===6?'#8f2a24':'#e8e0cc')}});
  var p=tu('ruptura','linse');yield*sagt(L,0,s,1.5);yield*B.warte(.5,function(u){zug=u;s.dx=-3*u});s.dx=0;an=false;blase(6,s.x-4,s.y-12);yield*B.wurf(s,L.ort,1,4,12,.4);s.stern=1;yield*bis(p);yield*sagt(L,1,'ruptura');yield*sagt(L,2,s);yield*B.auf(s);yield*heim(s,46)}});
szene({id:'brot',mit:['gravius'],n:1,bei:'gravius',rollen:'G1G',folgen:['gravius/brot','gravius/tuer'],spiele:function*(L,s){var m=mu('gravius'),b=null;yield*hin(s,L.p[0],L.p[1]);s.row=1;s.col=10;var p=tu('gravius','brot');yield*sagt(L,0,'gravius');yield*B.warte(.2);var x0=m.p.x+36,y0=m.p.y-20;b={x:x0,y:y0};
  L.ding({x:Math.min(x0,s.x)-40,y:Math.min(y0,s.y)-80,w:120,h:140},s.y+1,function(g,t){if(!b)return;brot(g,Math.round(b.x),Math.round(b.y),b.an);for(var i=0;i<2;i++){var u=(t*.9+i/2)%1;R(g,Math.round(b.x-2+i*4),Math.round(b.y-7-u*10),2,2,'rgba(220,214,200,'+(.5*(1-u)).toFixed(2)+')')}});
  yield*B.warte(.5,function(u){b.x=x0+(s.x-10-x0)*u;b.y=y0+(s.y-26-y0)*u-60*u*(1-u)});blase(5,s.x-8,s.y-26);
  // zu heiß: von einer Hand in die andere
  yield*B.alle(sagt(L,1,s),B.warte(2.6,function(u,z){var q=z*2.6%1,l=(z*2.6|0)&1;b.x=s.x+(l?-9+18*q:9-18*q);b.y=s.y-26-34*q*(1-q)*(1-u*.4);s.col=l?2:6;s.hoch=Math.abs(Math.sin(z*8))*3}));s.hoch=0;s.col=2;b.x=s.x-8;b.y=s.y-34;yield*bis(p);tu('gravius','tuer');yield*B.alle(sagt(L,2,'gravius'),B.warte(1.8,function(u){if(u>.4)b.an=true;s.col=u>.4&&(u*14|0)&1?10:8}));B.wirf(L.ort,'staub',s.x-7,s.y-32,s.y+2,3);b=null;yield*heim(s)}});
szene({id:'socken',mit:['gravius'],n:1,bei:'gravius',rollen:'1G1',folgen:['gravius/socken'],spiele:function*(L,s){var m=mu('gravius'),b=null,an=0;s.amKoerper=function(g,t){if(an){R(g,-9,-9,7,9,O);R(g,-8,-8,5,7,'#7d4a3a');R(g,-8,-8,2,7,'#a5664f');for(var i=0;i<2;i++){var u=(t*.8+i/2)%1;R(g,-8+i*3,-11-Math.round(u*12),2,2,'rgba(210,205,190,'+(.5*(1-u)).toFixed(2)+')')}}};
  yield*hin(s,L.p[0],L.p[1],62);s.row=1;s.col=10;yield*sagt(L,0,s);var p=tu('gravius','socken');yield*sagt(L,1,'gravius');yield*B.warte(.2);var x0=m.p.x+34,y0=m.p.y-52;b={x:x0,y:y0};L.ding({x:Math.min(x0,s.x)-30,y:Math.min(y0,s.y)-60,w:110,h:170},s.y+1,function(g,t){if(b)socke(g,Math.round(b.x),Math.round(b.y),true,t)});
  yield*B.warte(.55,function(u){b.x=x0+(s.x-13-x0)*u;b.y=y0+(s.y-32-y0)*u-50*u*(1-u)});s.col=11;yield*B.warte(.7);b=null;an=1;s.col=2;var x=s.x;yield*B.alle(sagt(L,2,s),B.warte(2,function(u,z){s.hoch=Math.abs(Math.sin(z*9))*7;s.x=x+8*Math.sin(u*6.28);s.row=Math.cos(u*6.28)>0?0:1}));s.x=x;s.hoch=0;yield*bis(p);yield*heim(s,60)}});
szene({id:'traumgang',wo:'platz',mit:['thud'],n:1,rollen:'1T1',folgen:['thud/traumgang'],spiele:function*(L,s){var m=mu('thud'),x0=m.p.x,y0=m.p.y;yield*B.alle(wandert('thud','traumgang',[[104,267],[208,270]]),(function*(){yield*hin(s,252,273,84);s.row=1;s.col=11;yield*sagt(L,0,s)})());tu('thud','traumgang',true);s.col=8;
  yield*sagt(L,1,'thud',1.6);yield*hin(s,m.p.x+34,273,60);s.row=1;s.col=2;yield*B.warte(.3);blase(4,s.x-9,s.y-32);m.links=true;yield*B.warte(.25);s.col=8;yield*B.alle(wandert('thud','traumgang',[[104,267],[x0,y0]]),sagt(L,2,s),(function*(){yield*B.warte(.8);yield*B.geh(s,186,274,40)})());m.links=false;yield*B.schau(s,.6);yield*heim(s)}});
szene({id:'schale',wo:'platz',mit:['gravius','thud'],n:1,bei:'gravius',rollen:'T1G',folgen:['thud/puppe','gravius/tuer'],spiele:function*(L,s){var h=false;s.deko=function(g,x,y){if(h)knopf(g,x-12,y-38)};yield*hin(s,238,276,84);s.row=1;yield*B.warte(.3);yield*B.geh(s,226,273,24);s.row=1;yield*B.sitz(s,.7,.4);s.col=2;yield*B.warte(.3);h=true;blase(4,214,250);yield*B.sitz(s,0,.3);s.col=8;yield*B.warte(.2);tu('thud','puppe');s.row=1;
  yield*B.alle(sagt(L,0,'thud'),B.hopp(s,8,.3));s.col=11;yield*sagt(L,1,s);tu('gravius','tuer');yield*sagt(L,2,'gravius');yield*B.sitz(s,.7,.4);h=false;blase(4,214,250);yield*B.warte(.25);yield*B.sitz(s,0,.4);yield*B.schau(s,.5);yield*heim(s,96)}});
szene({id:'lob',ernst:true,mit:['gravius','thud'],n:1,bei:'gravius',rollen:'GT1',folgen:['gravius/lob','thud/topf'],spiele:function*(L,s){yield*hin(s,L.p[0],L.p[1]);s.row=1;s.col=8;var p=tu('gravius','lob');yield*sagt(L,0,'gravius');s.col=10;var an=true;L.ding({x:s.x-24,y:s.y-104,w:52,h:60},s.y+2,function(g,t){if(an)for(var i=0;i<3;i++){var u=(t*.5+i/3)%1;herz(g,Math.round(s.f.x-10+i*8+Math.sin(t*3+i)*3),Math.round(s.f.yy-54-u*26))}});
  yield*B.warte(1.1,function(u,z){s.rot=Math.sin(z*9)*.08*u;s.pf=0});s.pf=1;s.rot=0;yield*B.kipp(s,P2,.45);an=false;B.wirf(L.ort,'staub',s.x+8,s.y,s.y+2,6,1);s.stern=1;tu('thud','topf');yield*sagt(L,1,'thud');yield*sagt(L,2,s);yield*bis(p);yield*B.auf(s);s.col=2;yield*B.hopp(s,10,.35);yield*heim(s)}});
szene({id:'gerald',mit:['thud'],n:1,bei:'thud',rollen:'1TT',folgen:['thud/freunde'],spiele:function*(L,s){var m=mu('thud'),dick=0;s.amKoerper=function(g,t){if(!dick)return;var w=(t*16|0)&1,r=s.row?-1:1;R(g,r*10-4,-33+w*2,8,8,O);R(g,r*10-3,-32+w*2,6,6,'#d8604a');R(g,r*10-3,-32+w*2,2,2,'#f0a890')};yield*hin(s,L.p[0]+12,L.p[1]);s.row=1;m.links=true;s.col=10;yield*sagt(L,0,s);yield*sagt(L,1,'thud',1.2);yield*B.geh(s,m.p.x+50,s.y,26);s.row=1;s.col=2;yield*B.warte(.75);
  blase(9,m.p.x+42,m.p.y-29);B.wirf(L.ort,'splitter',s.x-8,s.y-30,s.y+3,2,1);dick=1;s.col=3;var x=s.x;yield*B.hopp(s,14,.4,14);yield*B.alle(sagt(L,2,'thud'),B.warte(2.2,function(u,z){s.hoch=Math.abs(Math.sin(z*10))*6;s.row=(z*2|0)&1}));s.hoch=0;tu('thud','freunde');yield*B.warte(.4);yield*heim(s,96)}});
szene({id:'nicken',mit:['gravius','thud'],n:1,max:3,bei:'gravius',rollen:'T1G',folgen:['gravius/nicken','thud/puppe'],spiele:function*(L){var a=[].slice.call(arguments,1),P=[[0,0],[30,4],[-30,5]];tu('thud','puppe');yield*B.alle.apply(null,[sagt(L,0,'thud')].concat(a.map(function(s,i){return hin(s,L.p[0]+P[i][0],L.p[1]+P[i][1],92)})));a.forEach(function(s,i){s.row=i===2?0:1;s.col=10});yield*B.warte(.4);var p=tu('gravius','nicken');yield*B.warte(1.7);
  yield*B.alle.apply(null,a.map(function(s,i){return(function*(){yield*B.warte(i*.13);for(var k=0;k<3;k++){s.col=k&1?6:2;yield*B.hopp(s,13+i*2,.34)}s.col=8})()}).concat([sagt(L,1,a[a.length-1])]));yield*bis(p);yield*sagt(L,2,'gravius');yield*B.alle.apply(null,a.map(function(s,i){return(function*(){yield*B.warte(i*.3);yield*heim(s)})()}))}});
szene({id:'holz',mit:['gravius'],n:1,bei:'gravius',rollen:'1G1',folgen:['gravius/nachlegen'],spiele:function*(L,s){var h=2,m=mu('gravius');s.deko=function(g,x,y){var r=s.row?-1:1;if(h>1)holz(g,x+r*12-1,y-22,13);if(h>0)holz(g,x+r*18-1,y-24,10,true)};yield*hin(s,L.p[0],L.p[1],58);s.row=1;s.col=11;yield*sagt(L,0,s);var b={x:s.x-12,y:s.y-26,a:0},x0=b.x,y0=b.y,l=L.ding({x:m.p.x-10,y:s.y-120,w:120,h:130},s.y+1,function(g){B.klinge(g,Math.round(b.x),Math.round(b.y),b.a)});h=0;s.col=2;
  yield*B.warte(.5,function(u){b.x=x0+(m.p.x+22-x0)*u;b.y=y0+(m.p.y-18-y0)*u-90*u*(1-u);b.a=u*9});L.weg(l);var p=tu('gravius','nachlegen');B.wirf(L.ort,'splitter',m.p.x+22,m.p.y-16,m.p.y+4,5);yield*sagt(L,1,'gravius');s.col=11;yield*sagt(L,2,s);yield*bis(p);yield*heim(s)}});
szene({id:'ziel',wo:'range',mit:['thud'],n:1,bei:'fern',rollen:'T1T',folgen:['thud/topf','thud/nacht'],spiele:function*(L,s){var m=mu('thud'),v={x:s.x-10,y:s.y-34,a:0,an:true},x0=v.x,y0=v.y,x1=m.p.x+5,y1=m.p.y-52;s.col=11;L.ding({x:Math.min(x0,x1)-30,y:Math.min(y0,y1)-60,w:Math.abs(x0-x1)+60,h:Math.abs(y0-y1)+110},m.p.y+1,function(g){if(v.an)B.pfeil(g,v.x,v.y,v.a)});
  yield*B.warte(.75,function(u){v.x=x0+(x1-x0)*u;v.y=y0+(y1-y0)*u-90*u*(1-u)});v.x=x1;v.y=y1;blase(8,x1,y1);var t=0;L.neben.push(function(){t+=B.dt();v.a=Math.sin(t*46)*Math.max(0,1-t)*3;return t>1.2});yield*B.warte(.5);yield*sagt(L,0,'thud');yield*hin(s,m.p.x+52,m.p.y+3,92);s.row=1;s.col=10;yield*sagt(L,1,s);yield*sagt(L,2,'thud');s.col=2;yield*B.warte(.3);v.an=false;blase(5,x1,y1);var p=tu('thud','nacht');s.col=8;yield*bis(p);yield*heim(s)}});
szene({id:'puppe',wo:'dummies',mit:['thud'],n:1,bei:'thud',rollen:'T1T',folgen:['thud/puppe'],probe:function(){return !!naechstePuppe()},spiele:function*(L,s){var q=naechstePuppe();yield*hin(s,L.p[0]+6,L.p[1]+2);s.row=1;tu('thud','puppe');yield*B.alle(sagt(L,0,'thud'),(function*(){yield*B.warte(.9);for(var i=0;i<3;i++){if(q)q.treffer(.16,i&1?1:-1);yield*B.warte(.45)}})());yield*sagt(L,1,s);s.row=0;s.col=2;yield*B.warte(.5);if(q)q.treffer(.24,1);s.col=11;yield*B.hopp(s,7,.3);s.row=1;tu('thud','puppe');yield*sagt(L,2,'thud');yield*heim(s)}});
function naechstePuppe(){var G=root.L4KGRUBE,m=mu('thud'),b=null,d=1e9;if(!G||!m)return null;G.puppen().forEach(function(q){if(q.kopf&&q.kopf!=='drauf')return;var e=Math.hypot(q.x-m.p.x,q.y-m.p.y)+(q.ueb?90:0);if(e<d){d=e;b=q}});return b}

// ══════ An und aus ══════
function takt(ich){return function(dt){if(K!==ich)return;uhr+=dt;if(A&&A.L&&!B.laeuft(A.L))schluss(A.L);try{regie()}catch(e){WILL=null;NAECHST=uhr+10;M.fehler='Regie: '+(e&&e.stack||e);if(root.console)console.warn('KM7:',e)}}}
function zu(){K=null;A=null;WILL=null;WEG=null;HALT=null;PNG=null}
if(root.addEventListener){root.addEventListener('ludus4u:auf',function(e){if(e.detail&&e.detail.id==='keller'){A=null;WILL=null;HALT=null;K=U.instanz();NAECHST=uhr+4;LAGE.um=-99;U.takt(takt(K))}else zu()});root.addEventListener('ludus4u:zu',zu)}
root.L4KBANDSZENEN={szenen:SZ,mess:M,PAUSE:PAUSE,laeuft:function(){return A?A.id:null},ruhe:function(v){RUHE=v!==false;if(!RUHE)NAECHST=uhr},
 stand:function(){return{uhr:uhr,laeuft:A&&A.id,will:WILL&&WILL.d.id,da:!!HK,naechste:NAECHST}},
 // Werkzeuge: Szene sofort vormerken (false = hier und jetzt nicht möglich)
 spiele:function(id){var d=SZ.filter(function(q){return q.id===id})[0];if(!d||A||WILL||!darf())return false;schonung();if(!besetze(d))return false;vormerken(d);return true},
 bereit:root.fetch(BASIS+'../../sprache/keller-band-szenen-en.json'+VQ).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j}).catch(function(e){if(root.console)console.warn('KM7 texts:',e)})};
})(typeof self!=='undefined'?self:this);
