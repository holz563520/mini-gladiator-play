// WAS DIE DATEI TUT: Die Szene zum Rap-Battle auf dem Marktplatz, „Dogs on a Chain“ (BD26, BARDE_FAHRPLAN.md): Ein zufälliger Passant bleibt vor dem Pfahl stehen, macht Beatbox, rappt gegen die Skeleton Crew, und alle tanzen zu seinem Beat. self.L4BARDEBATTLE.
// Geladen erst, wenn das Lied „streetbattle“ dran ist; barde/auftritt.js führt sie. Alles hängt am Schlag des Lieds (lied.stueck: Zeilen, Teile, box), nie an festen Sekunden: aus der Stelle im Lied folgt das ganze Bild (reine Rechnung, auch in Node).
// · vorher(gleich): er kommt von links die Straße herauf (gleich: steht fast schon da). fuehre({t, z0, bpm, lied, mund, stimmen, schlaege}) je Bild. ende() = er schlendert davon, die drei sind wieder wie immer. weg() = sofort.
// · Wer vorbeikommt, würfelt der Seed des Lieds (lied.passant, Namen und Stimmen in barde/kampfrap.js). Es sind sechs echte Reisende, Bilder aus dem 1.0-Figurenzeichner.
// · Tullius, Gluttonius und Dormius sind die Originalfiguren und fragen über szene(f) nach ihrem Bild: rappen, wippen, Arme schwenken, tanzen; Gluttonius macht Beatbox und steht zum Tanzen auf.
// · Bögen und Lagen (barde-battle-*.png, barde-battle.json) erzeugt tools/bd-battle-bild.cjs. Leistung: ein drawImage mehr (Passant), eigene Schleife nur beim Kommen und Gehen.
// Nichts im Spielstand. Notausschalter ?bdbattle=0 (dann kommt das Lied nicht), ?bd=0.
(function(root){
'use strict';
var ORT={x:850,y:1560},KOPF={x:ORT.x,y:ORT.y-66};
function mundBild(v){return v<.15?0:v<.55?1:2}
// Stelle im Lied → S.b = Schlag seit Anfang (0 = erster Takt), S.k = Zeile, S.teil = Abschnitt, S.wer = wer gerade rappt ('' in der Lücke), S.box = wer Beatbox macht
function stelle(t,z0,bpm,l,S){var q=l.stueck,Z=q.zeilen,s=60/bpm,k=-1,i,b;while(k+1<z0.length&&t>=z0[k+1]-1e-4)k++;b=k<0?Z[0].ab-(z0[0]-t)/s:Z[k].ab+(t-z0[k])/s;S.b=b;S.k=k;S.s=s;
 S.wer=k>=0&&b<Z[k].ab+Z[k].ende+.4?l.zeilen[k].wer.join(''):'';S.teil=q.teile[0][0];S.t0=0;for(i=0;i<q.teile.length;i++)if(q.teile[i][1]*4<=b+1e-6){S.teil=q.teile[i][0];S.t0=q.teile[i][1]*4}
 S.box='';if(S.b>=0)(q.box||[]).forEach(function(x){if(b>=x[1]&&b<x[2]&&S.wer.indexOf(x[0])<0)S.box+=x[0]});S.beat=b>=20&&S.teil!=='stopp'&&S.teil!=='schluss';S.tanz=S.beat&&(S.teil==='refrain'||S.teil==='break');return S}
function vier(b,je){return((Math.floor(b/je)%4)+4)%4}      // vier Bilder, je Schläge pro Bild
// ── Wer steht wie? ── → E = [Reihe, Bild]. m = Mundbild 0 bis 2, auf = Mund offen
function passant(S,auf,E){var b=S.b,z=Math.floor(b/8)%2;
 if(S.box.indexOf('P')>=0){E[0]='box';E[1]=vier(b,.5);return E}
 if(S.wer.indexOf('P')>=0){if(S.teil==='refrain'){E[0]=b-S.t0<8?'zeig':'wink';E[1]=(E[0]==='zeig'?vier(b,1)%2:vier(b,1))*2+auf}else if(S.k<2||S.teil==='stopp'){E[0]='zeig';E[1]=(vier(b,1)%2)*2+auf}else{E[0]='rap';E[1]=vier(b,1)*2+auf}return E}
 if(S.teil==='break'){E[0]='top';E[1]=((Math.floor(b*2)%6)+6)%6}
 else if(S.teil==='refrain'){E[0]=b-S.t0<8?'wipp':'wink';E[1]=E[0]==='wipp'?vier(b,.5):vier(b,1)*2}
 else if(S.b<0||!S.wer&&!S.beat){E[0]='stehen';E[1]=vier(b,1)}
 else if(z){E[0]='staub';E[1]=vier(b,.5)}
 else{E[0]='wipp';E[1]=vier(b,.5)}return E}
// null = wie gewohnt
function tullius(S,m,E){var b=S.b,r=S.wer.indexOf('T')>=0;if(b<0)return null;
 if(S.tanz){if(S.teil==='break'&&(b-S.t0)%8<4&&!r){E[0]='top';E[1]=vier(b,.5)*3+m}else{E[0]='wink';E[1]=vier(b,1)*3+m}return E}
 if(r){E[0]='rap';E[1]=vier(b,1)*3+m;return E}if(S.k>=0&&S.k<2||S.k===3){E[0]='baff';E[1]=vier(b,2)%2;return E}
 if(S.beat){E[0]='wippen';E[1]=vier(b,.5)*3+m;return E}return null}
function gluttonius(S,m,E){var b=S.b,r=S.wer.indexOf('G')>=0;if(b<0)return null;
 if(S.tanz&&(b-S.t0>=(S.teil==='break'?0:4)||S.teil==='refrain')){E[0]='tanz';E[1]=vier(b,.5)*3+m;return E}
 if(r){E[0]='rap';E[1]=vier(b,1)*3+m;return E}if(S.box.indexOf('G')>=0){E[0]='box';E[1]=vier(b,.5)*3+m;return E}
 if(S.beat&&b>=28){E[0]='wippen';E[1]=vier(b,.5)*3+m;return E}return null}
function dormius(S,m,E){var b=S.b,r=S.wer.indexOf('D')>=0;if(b<0)return null;
 if(S.tanz){E[0]='wink';E[1]=vier(b,1)*3+m;return E}if(r){E[0]='rap';E[1]=(vier(b,1)%2)*3+m;return E}
 if(S.beat){E[0]='wippen';E[1]=vier(b,.5)*3+m;return E}return null}
var REIN={ORT:ORT,stelle:stelle,passant:passant,tullius:tullius,gluttonius:gluttonius,dormius:dormius,mundBild:mundBild};
if(typeof module!=='undefined'&&module.exports){module.exports=REIN;return}

var L4=root.L4,D=root.document;if(!L4||root.L4BARDEBATTLE||/[?&](bd|bdbattle)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SK=D.currentScript&&D.currentScript.src||'',HIER=SK.replace(/[^/?#]*([?#].*)?$/,''),Q=(SK.match(/\?v=[^&#]+/)||[''])[0],LAD=null,B=null,AN=false,S={b:-9,k:-1,wer:'',box:'',teil:'',t0:0},E=['',0],ALT={};
var P={da:false,wo:'weg',x:0,y:0,weg:0,fig:'stehen',nr:0,wer:0,li:false,mund:0,mundG:0,mundT:0,mundD:0},F=null,RAF=0,LETZT=0,ZEIT=null;
function jetzt(){return ZEIT!=null?ZEIT:root.performance.now()}
function blatt(n){return new Promise(function(ok,no){var i=new root.Image();i.onload=function(){ok(i)};i.onerror=function(){no(new Error(n))};i.src=HIER+n+Q})}
function laden(){return LAD||(LAD=Promise.all([root.fetch(HIER+'barde-battle.json'+Q).then(function(r){if(!r.ok)throw new Error('barde-battle.json '+r.status);return r.json()}),blatt('barde-battle-passant.png'),blatt('barde-battle-tullius.png'),blatt('barde-battle-gluttonius.png'),blatt('barde-battle-dormius.png')]).then(function(a){B=a[0];B.passant.bogen=a[1];B.tullius.bogen=a[2];B.gluttonius.bogen=a[3];B.dormius.bogen=a[4];return true}).catch(function(e){LAD=null;if(root.console)console.warn('BD26 Battle:',e);return false}))}
// ── Die drei ── solange das Lied läuft, bestimmt die Szene ihr Bild. Zum Tanzen brauchen G und D mehr Platz im Bildkasten
function kasten(id,bw,bh,unten){var L=L4.figuren(),i,f;for(i=0;i<L.length;i++)if(L[i].id===id){f=L[i];ALT[id]=[f,f.bw,f.bh,f.unten];f.bw=Math.max(f.bw,bw);f.bh=Math.max(f.bh,bh);f.unten=Math.max(f.unten||0,unten);return}}
function aufbauen(){var T=root.L4BARDETRIO;AN=true;root.L4BARDE.szene(function(e){if(!tullius(S,mundBild(P.mundT),E))return null;e[0]=E[0];e[1]=E[1];e[2]=0;return B.tullius});if(!T)return;
 T.G.szene(function(e){if(!gluttonius(S,mundBild(P.mundG),e))return null;return B.gluttonius});T.D.szene(function(e){if(!dormius(S,mundBild(P.mundD),e))return null;return B.dormius});kasten('bd11-gluttonius',92,76,8);kasten('bd11-dormius',66,90,8)}
function abbauen(){var T=root.L4BARDETRIO,k;if(!AN)return;AN=false;root.L4BARDE.szene(null);if(T){T.G.szene(null);T.D.szene(null)}for(k in ALT){ALT[k][0].bw=ALT[k][1];ALT[k][0].bh=ALT[k][2];ALT[k][0].unten=ALT[k][3]}ALT={};L4.neuZeichnen()}
// ── Der Passant ── kommt am linken Bildrand herein, höchstens so weit weg, dass er rechtzeitig da ist
function rand(){var k=L4.kamera();return Math.max(ORT.x-230,Math.min(ORT.x-110,k.x-k.cw/2/k.z-26))}
function vorher(gleich){if(P.da&&P.wo!=='geht')return;if(!P.da){P.x=gleich?ORT.x-46:rand();P.y=ORT.y+4;P.da=true;F=L4.figur({id:'bd26-passant',name:'A passer-by',x:P.x,y:P.y,fy:P.y,bw:76,bh:80,unten:8,tw:18,th:60,male:male,tippen:function(){return true}})}P.wo='kommt';P.eil=0;schleife()}
function weg(){abbauen();if(!P.da)return;P.da=false;P.wo='weg';L4.entferne('bd26-passant');F=null;L4.neuZeichnen()}
function ende(){abbauen();if(P.da)P.wo='geht';schleife()}
function zeig(n,i){if(P.fig!==n||P.nr!==i){P.fig=n;P.nr=i;L4.neuZeichnen()}}
function fuehre(o){if(!B||!o.lied||!o.lied.stueck)return;stelle(o.t,o.z0,o.bpm,o.lied,S);P.wer=o.lied.passant|0;var st=o.stimmen,h=o.schlaege,W=S.wer;if(!AN)aufbauen();if(!P.da)vorher(true);
 // Mund: gerappt aus der Stimme, bei der Beatbox aus ihren eigenen Schlägen; ohne Ton nach dem Zeitplan
 function mund(k,s){var v=st?st[k]||0:W.indexOf(k)<0?0:o.mund;if(S.box.indexOf(k)>=0)v=Math.max(v,h?h[s]||0:(S.b*2%1)<.4?.6:0);return v}
 P.mund=mund('P','P');P.mundT=mund('T');P.mundG=mund('G','X_G');P.mundD=mund('D');
 if(P.wo==='kommt'){var u=Math.max(.05,(3.6-S.b)*S.s);if(ORT.x-P.x>1&&S.b<3.6){P.eil=Math.max(46,(ORT.x-P.x)/u);return}P.wo='rappt'}
 if(P.wo!=='rappt')return;P.li=false;passant(S,P.mund>.25?1:0,E);P.x=ORT.x+(E[0]==='top'?Math.round(5*Math.sin(S.b*Math.PI/4)):E[0]==='zeig'?3:0);P.y=ORT.y;zeig(E[0],E[1]);if(F&&F.x!==P.x){F.x=P.x;L4.neuZeichnen()}F.y=F.fy=P.y}
function schritt(dt){if(P.wo==='kommt'){var v=(P.eil||62)*dt;P.x=Math.min(ORT.x,P.x+v);P.weg+=v;P.li=false;if(P.x>=ORT.x)zeig('stehen',Math.floor(jetzt()/500)%4);else gang()}
 else if(P.wo==='geht'){P.li=true;P.x-=50*dt;P.weg+=50*dt;gang();var k=L4.kamera();if(P.x<Math.min(ORT.x-110,Math.max(ORT.x-420,k.x-k.cw/2/k.z-30))){weg();return}}
 if(F&&P.wo!=='rappt'){F.x=Math.round(P.x);F.y=F.fy=Math.round(P.y)}}
function gang(){var w=B?B.passant.weg[P.wer]:25;zeig('gehen',Math.floor(P.weg/w*8)%8)}
function schleife(){if(RAF||ZEIT!=null)return;LETZT=0;RAF=root.requestAnimationFrame(function lauf(){RAF=0;if(!P.da||P.wo==='rappt')return;var t=jetzt(),dt=LETZT?Math.min(.1,(t-LETZT)/1000):0;LETZT=t;schritt(dt);if(P.da&&P.wo!=='rappt')RAF=root.requestAnimationFrame(lauf)})}
function male(g){if(!B)return;var d=B.passant,x=Math.round(P.x),y=Math.round(P.y),i=d.col[P.fig][0]+P.nr;if(P.li){g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(d.bogen,i*d.fw,P.wer*d.fh,d.fw,d.fh,-d.ax,-d.ay,d.fw,d.fh);g.restore()}else g.drawImage(d.bogen,i*d.fw,P.wer*d.fh,d.fw,d.fh,x-d.ax,y-d.ay,d.fw,d.fh)}
root.L4BARDEBATTLE={laden:laden,vorher:vorher,fuehre:fuehre,ende:ende,weg:weg,rein:REIN,kopf:KOPF,ort:ORT,wer:function(n){P.wer=n|0},_zeit:function(t){var dt=ZEIT!=null?Math.min(.1,Math.max(0,t-ZEIT)/1000):0;ZEIT=t;if(P.da)schritt(dt)},
 lage:function(){return{da:AN||P.da,singt:AN,wo:P.wo,wer:P.wer,figur:P.fig,bild:P.nr,x:P.x,mund:P.mund,schlag:S.b,teil:S.teil,rappt:S.wer,box:S.box,bereit:!!B}}};
})(typeof self!=='undefined'?self:globalThis);
