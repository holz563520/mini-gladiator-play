// WAS DIE DATEI TUT: Antippen und 150 Sprüche der Schatzkammer (AT3 Schritt SC8, SCHATZKAMMER_FAHRPLAN.md). self.L4SCHATZTIPP, nur Hauptkern, meldet sich an der Stelle „tippen“ von L4SCHATZ an (geladen von ludus/unten/schatzkammer.js, Stelle TIPPEN).
// Jedes sichtbare Ding antwortet: erst eine kleine Bewegung (sofort, höchstens 0,6 s), dann ein Satz in einer Blase. NUR ANZEIGE: nichts wird gebucht, kein Satz nennt eine Zahl aus der Kasse (die steht auf dem Schild).
//  TREFFER: Kern = das gemalte Bild samt Schild. Dazu bekommt jedes Ding ein eigenes Feld von MIN × MIN Weltpunkten, das keinem anderen gehört (felder); so ist auch das Kleinste mit dem Daumen zu treffen. Danach Haufen (Gipfel, Mitte, Rand), zuletzt Boden und Mauer.
//  MEHRFACH: beim fünften Mal auf dasselbe schimpft Aurelia, beim zehnten legt sie sich vor den Haufen, danach ist Ruhe (die Dinge wackeln weiter). Nach PAUSE Sekunden ohne Tipp fängt es von vorn an.
//  SPRÜCHE: sprache/schatz-witze-en.json. Keiner kommt wieder, bevor alle gerade passenden dran waren (Füllstufe, Todestag, Rücklage, Nacht, Bad).
//  LEUTE (SC7, Stelle leben): wo(wer) sagt, wo Aurelia, Bob und Maus den Kopf haben, dann sind sie antippbar und reden selbst (schlafend und badend anders). leihen(1) gibt Aurelia her → [x, v] ihre Füße oder null (badet, weint, schüttet); leihen(0, x, v) gibt sie dort zurück.
//   Solange eine Antwort zu lesen ist, schweigen die Szenen (Sätze mit einer Summe kommen trotzdem). Ohne Leute (?sc7=0) kommt sie zum Hinlegen aus der Tür gelaufen.
//  FÜR SC9 (Stelle stuecke), freiwillig: tipp(id, {x, y, n}) → true = selbst beantwortet, hier geschieht nichts mehr. Nischen heißen nische0 bis nische4 und vorhang.
//  API: antwort(id, x, y) · ziel(x, y) → Kennung · ziele() · stand() · mess
// Leistung: höchstens drei bewegte Teile, nur solange sich etwas bewegt. Aurelias Bogen wird erst beim sechsten Tipp geholt, behalten werden nur die gebrauchten Bilder. Notausschalter ?sc8=0: die kleinen Karten aus SC5. Test tests/at3-sc8.cjs, Bilder und Film tools/sc8-tippen.cjs.
(function(root){
'use strict';
var S=root.L4SCHATZ,U=root.L4U;if(!S||!U||/[?&]sc8=0(?![0-9])/.test(root.location.search))return;
var D=root.document,W=390,H=790,MIN=48,DANN=.34,PAUSE=25,SKRIPT=D.currentScript&&D.currentScript.src||'',AT3=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+'../',VQ=(SKRIPT.match(/\?v=[^&#]+/)||[''])[0];
var RUHE=!!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches),jetzt=function(){return root.performance.now()};
var KISTEN=['sand','raubgut','kunst','vieh','eisen','reste','plaene','sonst'],FACKEL=[[17,237],[373,237],[12,584],[378,584]];
var TX=null,NAME={},HILFE=null,K=null,BILD=null,G=null,G0=null,FELDER=null,FKEY='',PUNKT=null,ZAEHL={id:'',n:0,t:0},WARTET=null,BLASE=null,WACK=[],TEILE=[],FUND=null,TAFEL=null,L={},LIEGT=null,BOGEN=null,KARTE='',GEHOERT={},NR=0,FEST=0,REDET=0,takte=0,mess={tippMax:0,felderMax:0,tipps:0};

// ══════ Sprüche ══════
var STUFEN={arm:[1,3],mittel:[4,7],reich:[8,10]};
function satz(x,wer,s){var o=typeof x==='string'?{t:x}:x;return{t:o.t,wer:wer,s:o.s||s||null,tod:!!o.tod,wenn:o.wenn||'',fund:o.fund||''}}
function liste(A,wer,s){return(A||[]).map(function(x){return satz(x,wer,s)})}
var P={};function vorbereiten(j){TX=j;['aurelia','bob'].forEach(function(w){var J=j[w];P[w]=liste(J.immer,w);for(var k in STUFEN)P[w]=P[w].concat(liste(J[k],w,STUFEN[k]));['nacht','bad','schimpf','schimpfDing','davor','trauer','attrappe'].forEach(function(k){if(J[k])P[w+'.'+k]=liste(J[k],w)})});
 KISTEN.forEach(function(k){P[k]=liste(j.ding[k])});for(var z in j.haufen)P[z]=liste(j.haufen[z]);for(var n in j.neben)P[n]=liste(j.neben[n]);
 // dazu der Satz, den das Ding seit SC5 auf seiner Karte hat, und was Aurelia darüber sagt
 var T=HILFE.texte().ding,R=HILFE.texte().trauer||{};for(var d in T){NAME[d]=T[d][0];if(d==='haufen'||d==='attrappe'||d==='tuer'||KISTEN.indexOf(d)>=0)continue;P[d]=[satz({t:T[d][1],tod:!!R[d]||d==='hocker',wenn:d==='kaefig'?'leer':''})].concat(P[d]||[],liste(j.aurelia.zu[d],'aurelia'))}
 P.maus=P.maus.concat(liste(j.aurelia.arm.slice(0,1),'aurelia'),P.schuldschein.slice(0,1));
 // Am Todestag spricht jedes Ding zuerst den ruhigen Satz, den SC7 dafür geschrieben hat
 for(d in R)if(P[d]||d==='attrappe'){var q=satz(R[d][1]);q.still=1;(P[d==='attrappe'?'bob.attrappe':d]).push(q)}}
function stunde(){var A=root.AT3SPIEL,k=A&&A.kern&&A.kern();return k&&k.zustand?(k.zustand.tick%12000)/500:12}
function passt(e){var s=S.stand().stufe||1;return(!e.s||s>=e.s[0]&&s<=e.s[1])&&!(e.tod&&BILD.trauertag)&&!(e.still&&!BILD.trauertag)&&(!e.wenn||(e.wenn==='reserve')===BILD.reserve>0)}
function vorrat(id,n){var h=stunde(),L0=lage(),nacht=L0?L0.ph==='nacht':h>=20.5||h<6,bad=L0?L0.ph==='bad':h>=19.5&&h<20.5,da=wo('aurelia'),A;
 if(BILD.trauertag&&HILFE.texte().trauer[id])return(id==='attrappe'?P['bob.attrappe']:P[id.replace(/\d$/,'')]).filter(function(e){return e.still});
 if(id==='aurelia')A=da&&nacht?P['aurelia.nacht']:da&&bad?P['aurelia.bad']:P.aurelia;
 else if(id==='bob')A=nacht?P.bob.concat(P['bob.nacht']):P.bob;
 else if(id==='attrappe')A=wo('bob')?P['bob.attrappe']:P['bob.attrappe'].concat(P.bob);      // solange Bob fehlt, redet er aus dem zweiten Helm
 else if((id==='gipfel'||id==='mitte')&&n%3===0)A=P.aurelia;                                      // jeder dritte Tipp auf den Haufen: Aurelia mischt sich ein
 else A=P[id.replace(/\d$/,'')]||P.boden;
 return A.filter(passt)}
function waehle(A){if(!A.length)A=P['aurelia.trauer'];var F=A.filter(function(e){return!GEHOERT[e.t]});if(!F.length){var neu=A.reduce(function(a,e){return GEHOERT[e.t]>GEHOERT[a.t]?e:a});A.forEach(function(e){if(e!==neu||A.length===1)delete GEHOERT[e.t]});F=A.filter(function(e){return!GEHOERT[e.t]})}
 return F[Math.floor(root.AT3HAUFEN.hs(NR*7+F.length)*F.length)]}

// ══════ Was liegt wo ══════
var ZONEN={gipfel:1,mitte:1,rand:1};
function wo(wer){var l=HILFE.leben();try{return l&&l.wo?l.wo(wer)||null:null}catch(e){return null}}
function kennung(id){var m=/^sc-(.+)$/.exec(id);if(!m)return'';id=m[1];if(/-gold$|-neu/.test(id))return'';id=id.replace(/^zettel-/,'');if(KISTEN.indexOf(id)>=0)return id;if(/^nische[0-4]$/.test(id))return id;if(id==='nische5')return'vorhang';if(/^abfluss/.test(id))return'abfluss';if(/^wanne/.test(id))return'wanne';if(/^attrappe/.test(id))return'attrappe';if(/^stuetze/.test(id)||/^riss/.test(id))return id;
 return{wand:1,brett:1,tafel:1,kaefig:1,pfahl:1,hocker:1}[id]?id:''}
function kerne(){var Z={},s=S.stand().stufe||1,neu=function(id,x,y,w,h,fy,schild){(Z[id]||(Z[id]={id:id,r:[]})).r.push([x,y,w,h,fy,schild?.8:2])};
 K.bilder().forEach(function(b){var id=kennung(b.id);if(id)neu(id,b.x,b.y,b.w,b.h,/^riss/.test(id)?1:b.fy,/zettel/.test(b.id))});
 leute().forEach(function(l){neu(l[0],l[1],l[2],l[3],l[4],l[5])});
 FACKEL.forEach(function(f,i){neu('fackel'+i,Math.max(0,f[0]-9),f[1]-25,18,48,f[1]+3)});
 if(s===1){neu('schuldschein',234,602,48,28,2);neu('umriss',247,454,68,44,2)}
 else if(s<6)neu('mosaik',140,574,110,34,2);      // vorn schaut unter dem Haufen noch sein Rand heraus
 // Haufen und Mosaik: Leute laufen und schlafen davor, darum hat auch jede Zone ein eigenes Feld
 var o=K.ortVon('sc-haufen'),q0=o&&o.rect.x>=0&&(o.box||o.rect),zo=function(id,x,y,w,h){if(w<8||h<8)return;neu(id,x,y,w,h,1);Z[id].r[0][5]=.1};
 if(s===1)zo('mosaik',120,512,150,95);else if(q0){var g=grenzen(q0,s);if(g.a>0)zo('gipfel',g.x0,g.oben,g.x1-g.x0,g.a-g.oben);zo('mitte',g.x0,Math.max(g.a,g.oben),g.x1-g.x0,g.v-Math.max(g.a,g.oben));if(g.b-g.v>30)zo('rand',s>8?150:g.x0,g.v,s>8?150:g.x1-g.x0,Math.min(g.b,734)-g.v);else zo('rand',g.x0-g.s,g.oben+20,g.s,g.b-g.oben-20)}
 if(s<8)neu('kreide',164,662,90,28,2);
 // ein Riss, der fast ganz hinter einem Schild oder Behälter liegt, ist nichts zum Antippen
 for(var i in Z)if(/^riss/.test(i)){var q=Z[i].r[0],zu=0;for(var k in Z)if(k!==i)Z[k].r.forEach(function(r){zu=Math.max(zu,deckt(q,r))});if(zu>q[2]*q[3]*.7)delete Z[i]}
 var t=K.ortVon('sc-tuer');if(t)neu('tuer',t.rect.x,t.rect.y,t.rect.w,t.rect.h,3);return Z}
function deckt(a,b){return Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]))}
// Jedem Ding ein eigenes Feld: die Kleinsten zuerst, so nah wie möglich am Bild, so wenig wie möglich über anderen Bildern
function felder(){var B=K.bilder(),k=String(S.stand().stufe),i;for(i=0;i<B.length;i++)if(kennung(B[i].id))k+='|'+B[i].x+','+B[i].y+','+B[i].w+','+B[i].h;k+=leute().join(';');if(k===FKEY&&FELDER)return FELDER;var t0=jetzt();FKEY=k;
 var Z=kerne(),A=Object.keys(Z).map(function(i){return Z[i]}),fest=[];A.forEach(function(z){var f=z.r[0].slice(),g=0;z.r.forEach(function(r){if(r[2]*r[3]>g){g=r[2]*r[3];z.haupt=r}});z.g=g;z.r.forEach(function(r){var x=Math.min(f[0],r[0]),y=Math.min(f[1],r[1]);f=[x,y,Math.max(f[0]+f[2],r[0]+r[2])-x,Math.max(f[1]+f[3],r[1]+r[3])-y]});z.um=/^riss/.test(z.id)?z.haupt:f});
 A.sort(function(a,b){return a.g-b.g});
 A.forEach(function(z){var u=z.um,mx=u[0]+u[2]/2-MIN/2,my=u[1]+u[3]/2-MIN/2,best=null,bk=1e9,q=function(x,y){x=Math.max(0,Math.min(W-MIN,Math.round(x)));y=Math.max(0,Math.min(H-MIN,Math.round(y)));var F=[x,y,MIN,MIN],c=(Math.abs(x-mx)+Math.abs(y-my))*3,i,j;if(c-MIN*MIN*.6>=bk)return;for(i=0;i<fest.length;i++)if(deckt(F,fest[i]))return;
   var eigen=0;for(j=0;j<z.r.length;j++)eigen=Math.max(eigen,deckt(F,z.r[j]));if(!eigen)return;c-=eigen*.6;if(c>=bk)return;for(i=0;i<A.length;i++)if(A[i]!==z)for(j=0;j<A[i].r.length;j++){var d=deckt(F,A[i].r[j]);if(d)c+=d*A[i].r[j][5];if(c>=bk)return}bk=c;best=F};
  q(mx,my);for(var y=u[1]-MIN+6;y<=u[1]+u[3]-6;y+=5)for(var x=u[0]-MIN+6;x<=u[0]+u[2]-6;x+=5)q(x,y);if(best){z.feld=best;fest.push(best)}});
 FELDER=A;mess.felderMax=Math.max(mess.felderMax,jetzt()-t0);return A}
function drin(r,x,y){return x>=r[0]&&x<r[0]+r[2]&&y>=r[1]&&y<r[1]+r[3]}
function imVieleck(p,x,y){var n=p.length,i,j,c=false;for(i=0,j=n-2;i<n;j=i,i+=2)if((p[i+1]>y)!==(p[j+1]>y)&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])c=!c;return c}
// Haufen: außen und vorn der Rand, oben der Gipfel, sonst die Mitte
function grenzen(r,s){var u=Math.max(50,r.w*(s===7||s===8?.3:.16)),a=s<5?Math.max(r.y,467):r.y,b=r.y+r.h;return{s:u,x0:r.x+u,x1:r.x+r.w-u,oben:a,a:s>2?a+(b-a)*(s<5?.5:.42):-1,v:s>4?b-(s<9?50:96):b,b:b}}
function zone(x,y){var o=K.ortVon('sc-haufen'),q=o&&o.rect.x>=0&&o.poly;if(!q||!imVieleck(q,x,y))return'';var g=grenzen(o.box||o.rect,S.stand().stufe);return x<g.x0||x>g.x1||y>g.v?'rand':y<g.a?'gipfel':'mitte'}
// Leute sind Dinge wie alle anderen, nur wandern sie: ihr Bild, und ein eigenes Feld bekommen sie wie jedes Ding
function lage(){var Q=root.AT3SCHATZLEBEN,L0=HILFE.leben()&&Q&&Q.stand?Q.stand():null;return L0&&L0.ph?L0:null}
function leute(){var L0=lage(),O=[];['aurelia','bob','maus'].forEach(function(n){var p=wo(n),r=L0&&L0[n],m=n==='maus';if(!p||!r&&m)return;if(!r)r={x:p.x-24,y:p.y-4,w:48,h:82,fy:p.y+78};O.push([n,Math.round(r.x/4)*4,Math.round((m?r.y:Math.max(r.y,p.y-6))/4)*4,Math.round(r.w/4)*4,Math.round((m?r.h:r.y+r.h-Math.max(r.y,p.y-6))/4)*4,r.fy||1])});return O}
function ziel(x,y){if(x<0||y<0||x>=W||y>=H)return'';if(LIEGT&&LIEGT.da&&Math.abs(x-LIEGT.x)<44&&y>LIEGT.y-44&&y<LIEGT.y+6)return'aurelia';
 var A=felder(),i,j,best=null,fy=-1;for(i=0;i<A.length;i++)if(A[i].feld&&drin(A[i].feld,x,y))return A[i].id;
 for(i=0;i<A.length;i++)for(j=0;j<A[i].r.length;j++)if(A[i].r[j][4]>fy&&A[i].r[j][4]>3&&drin(A[i].r[j],x,y)){fy=A[i].r[j][4];best=A[i].id}if(best)return best;
 var z=zone(x,y)||zone(x,y+12)||zone(x,y-10);if(z)return z;for(i=0;i<A.length;i++)for(j=0;j<A[i].r.length;j++)if(drin(A[i].r[j],x,y))return A[i].id;
 var a=(x-195)/76,b=(y-560)/48;if((S.stand().stufe||1)<6&&a*a+b*b<1)return'mosaik';return y<256?'mauer':'boden'}

// ══════ Bewegung ══════ Bilder rücken um ganze Weltpunkte, dazu Münzen, Staub, Funken, Tropfen aus fertigen Farben
function still(){WACK.forEach(function(w){if(w.b.x===w.x+w.dx&&w.b.y===w.y+w.dy){w.b.x=w.x;w.b.y=w.y;K.neuStelle({x:w.x-3,y:w.y-4,w:w.b.w+6,h:w.b.h+7})}});WACK=[]}
function wackle(id,stark,nur){K.bilder().forEach(function(b){if(kennung(b.id)!==id||nur&&nur!==b.id)return;WACK.push({b:b,x:b.x,y:b.y,dx:0,dy:0,t:0,k:stark||1,z:/zettel|tafel$/.test(b.id)?.08:0})})}
function wackelTakt(dt){if(!WACK.length)return;if(S.wechselt()){WACK=[];return}WACK=WACK.filter(function(w){w.t+=dt;var t=w.t-w.z,aus=t>=.5,n=Math.floor(t*18),dx=aus||t<0?0:(n&1?1:-1)*(t<.25?w.k:1),dy=aus||t<0?0:t<.12?-w.k-1:t<.2?-1:0;if(dx!==w.dx||dy!==w.dy){if(w.b.x!==w.x+w.dx||w.b.y!==w.y+w.dy)return false;w.dx=dx;w.dy=dy;w.b.x=w.x+dx;w.b.y=w.y+dy;K.neuStelle({x:w.x-3,y:w.y-4,w:w.b.w+6,h:w.b.h+7})}return!aus})}
var FARBE={muenze:['#fff4bc','#f3c95a','#c88e29','#6f4410'],staub:['#8f8264','#6d5d4c','#a08c72','#54473b'],funke:['#ffe9b0','#ffb03a','#f0641e','#b8222c'],tropfen:['#cfeef2','#83cad2','#4b9cac','#2f7284'],papier:['#f6ecd0','#e0d3ac','#c9b78a','#a8966c']};
function teil(art,x,y,vx,vy,o){if(TEILE.length<26)TEILE.push(Object.assign({a:art,x:x,y:y,vx:vx,vy:vy,t:0,d:.58,g:260,c:TEILE.length},o||{}))}
function wurf(art,x,y,n,o){var h=root.AT3HAUFEN.hs;for(var i=0;i<n;i++)teil(art,x+(h(NR*9+i)-.5)*16,y-h(NR*5+i*3)*4,(h(NR*3+i*7)-.5)*90,-50-h(NR*11+i)*60,o)}
// Münzen, die auf der echten Oberfläche des Haufens hinunterrollen
function rolle(x,y){var v=boden(x,y),h=root.AT3HAUFEN.hs;for(var i=0;i<14;i++){var w=.35+h(NR+i*3)*2.45;teil('muenze',x+(h(i*5+NR)-.5)*18,0,Math.cos(w)*(50+h(i)*70),0,{v:v-3+h(i*7)*8,vv:34+Math.sin(w)*(45+h(i*9+NR)*50),g:0,roll:1,d:.6,z:i*.012})}}
// Bodentiefe, die man an diesem Punkt des Haufens sieht: die vorderste, deren Gold bis hierher reicht
function boden(x,y){for(var v=Math.min(734,y+240);v>y;v-=3)if(v-S.hoehe(x,v)<=y)return v;return y}
function mitteVon(id){var z=(FELDER||[]).filter(function(a){return a.id===id})[0],r=z&&(z.haupt||z.r[0]);return r?{x:r[0]+r[2]/2,y:r[1]+r[3]/2,o:r[1],w:r[2],h:r[3]}:{x:PUNKT.x,y:PUNKT.y,o:PUNKT.y-8,w:20,h:20}}
function leuteId(id){return id==='aurelia'||id==='bob'||id==='maus'}
function bewege(id,x,y,e){if(RUHE)return;var m=mitteVon(id),art=id.replace(/\d$/,''),i;
 if(id==='gipfel')rolle(x,y);
 else if(id==='mitte'){for(i=0;i<4;i++)teil('muenze',x+i*5-8,y,(i-1.5)*26,-86-i%2*30);teil('funke',x,y-4,0,-20,{stern:1,g:0,d:.4})}
 else if(id==='rand'){wurf('muenze',x,y,4);if(e&&e.fund){finde(e.fund,x,y);teil('funke',x+9,y-16,0,0,{stern:1,g:0,d:.5,z:.4});teil('funke',x-10,y-8,0,0,{stern:1,g:0,d:.5,z:.6})}}
 else if(KISTEN.indexOf(id)>=0){wackle(id,2);var t=BILD.truhen.filter(function(q){return q.id===id})[0];wurf(t&&t.voll>0?'muenze':'staub',m.x,m.o+14,t&&t.voll>0?3+t.voll:5)}
 else if(art==='fackel'){for(i=0;i<9;i++)teil('funke',m.x-5+i%4*3,m.o+16-i%3*3,(i-4)*9,-70-i%3*30,{g:-20,d:.45+i%3*.07})}
 else if(id==='brett')zaehle(x);
 else if(id==='abfluss'){wackle(id,1);for(i=0;i<3;i++)teil('muenze',m.x-14+i*14,696-i*3,(1-i)*30,30,{g:180,d:.34+i*.08});wurf('tropfen',126,712,4,{z:.3,d:.55})}
 else if(id==='wanne'){wackle(id,1);wurf('muenze',m.x,m.o+6,4)}
 else if(id==='attrappe'){var b=K.bilder().filter(function(q){return/^sc-attrappe\d$/.test(q.id)}).sort(function(p,q){return Math.abs(p.x+p.w/2-x)-Math.abs(q.x+q.w/2-x)})[0];if(b)wackle(id,2,b.id);wurf('staub',x,m.o+6,3)}
 else if(id==='schuldschein')wurf('papier',x,y,5);
 else if(id==='mosaik'){wackle(id,1);wurf(BILD.haufen>0?'muenze':'staub',x,y,3)}
 else if(art==='riss')for(i=0;i<8;i++)teil('staub',x+(i-4)*4,y,(i-4)*5,-14-i%3*16,{g:170,d:.5});
 else if(/^(kreide|umriss|boden|mauer|nische)$/.test(art)){if(art==='nische')wackle(id,1);wurf('staub',x,y,6)}
 else if(leuteId(id))wurf('staub',x,y+10,3);else{wackle(id,id==='wand'||art==='stuetze'?1:2);wurf('staub',m.x,id==='wand'?206:m.o+m.h-4,id==='wand'?9:4)}}
function malTeile(g){TEILE.forEach(function(p){if(p.t<0)return;var F=FARBE[p.a],x=Math.round(p.x),y=Math.round(p.y),c=F[(p.c+(p.t*14|0))%3];if(p.stern){var r=p.t<.1?2:p.t<.25?4:2;g.fillStyle=F[0];g.fillRect(x-r,y,r*2+1,1);g.fillRect(x,y-r,1,r*2+1);return}
  if(p.a==='muenze'){var s=(p.t*16+p.c|0)%4;if(s===2){g.fillStyle='#22150c';g.fillRect(x-1,y-3,3,7);g.fillStyle=F[0];g.fillRect(x,y-2,1,5)}else{g.fillStyle='#22150c';g.fillRect(x-3,y-1,7,3);g.fillRect(x-2,y-2,5,5);g.fillStyle=F[2];g.fillRect(x-2,y-1,5,3);g.fillStyle=F[1];g.fillRect(x-2,y-1,5,2);g.fillStyle=F[0];g.fillRect(x-(s===1?1:0),y-1,2,1)}}
  else if(p.t<p.d*.7||(p.t*30|0)&1){g.fillStyle=c;g.fillRect(x,y,p.a==='papier'?3:2,p.t<p.d*.4?2:1)}})}
function teileTakt(dt){var l=L.teile,x0=999,y0=999,x1=-999,y1=-999;TEILE=TEILE.filter(function(p){if(p.z){p.z-=dt;if(p.z>0)return true;p.z=0}p.t+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;if(p.roll){p.v+=p.vv*dt;p.y=p.v-S.hoehe(p.x,p.v)-1-Math.abs(Math.sin(p.t*17+p.c))*3}else p.y+=p.vy*dt;return p.t<p.d});
 TEILE.forEach(function(p){if(p.z>0)return;x0=Math.min(x0,p.x-6);y0=Math.min(y0,p.y-6);x1=Math.max(x1,p.x+7);y1=Math.max(y1,p.y+7)});rechteck(l,x1>x0?[Math.floor(x0),Math.floor(y0),Math.ceil(x1-x0)+1,Math.ceil(y1-y0)+1]:null)}
function rechteck(l,r){if(!r){l.rect.x=l.rect.y=-99;l.rect.w=l.rect.h=1;return}l.rect.x=r[0];l.rect.y=r[1];l.rect.w=r[2];l.rect.h=r[3]}
// Rand: etwas steigt aus dem Gold, zeigt sich und versinkt wieder. Behalten darf man es nicht.
var FB={};function finde(n,x,y){var c=FB[n];if(!c){var q=root.AT3HAUFEN.ding(n);if(!q)return;c=FB[n]={c:q.klein()}}x=Math.max(20,Math.min(W-20,x));var h=c.c.height,yy=Math.max(h+4,y);FUND={c:c.c,x:Math.round(x-c.c.width/2),y:Math.round(yy)+5,t:0};rechteck(L.fund,[FUND.x-6,FUND.y-h-2,c.c.width+12,h+8])}
function malFund(g){var F=FUND;if(!F)return;var h=F.c.height,k=F.t<.4?F.t/.4:F.t>3.6?(4-F.t)/.4:1,z=Math.round(h*Math.max(0,Math.min(1,k))),w=F.t>.4&&F.t<.6?((F.t*20|0)&1?1:0):0;if(z<1)return;g.save();g.imageSmoothingEnabled=false;g.drawImage(F.c,0,0,F.c.width,z,F.x+w,F.y-z,F.c.width,z);g.restore();
 for(var i=0;i<5;i++){var a=F.x-3+Math.round(i*(F.c.width+3)/4);g.fillStyle='#6f4410';g.fillRect(a-1,F.y-3+i%2,5,4);g.fillStyle=i%2?'#c88e29':'#f3c95a';g.fillRect(a,F.y-3+i%2,3,2)}}
// Zählbrett: ein Turm wird vorgezählt, Münze für Münze; die Zahl steht auf dem Täfelchen, nie im Satz
function zaehle(x){var b=K.bilder().filter(function(q){return q.id==='sc-brett'})[0];if(!b)return;var st=String(Math.max(0,Math.round(BILD.gold))),TW=27,N=Math.round((b.w*2-84)/54),i=Math.max(N-st.length,Math.min(N-1,Math.floor((x-b.x-21)/TW))),d=+st[st.length-N+i];
 TAFEL={x:Math.round(b.x+21+i*TW+TW/2),y:Math.round(b.y+46),d:d,st:N-1-i,t:0,n:-1,c:null};var w=168;rechteck(L.tafel,[Math.max(2,Math.min(W-w-2,TAFEL.x-w/2)),b.y-6,w,98]);TAFEL.b=b.y}
function malTafel(g){var T=TAFEL,Z=root.AT3ZAHLEN;if(!T||!Z)return;var n=Math.min(T.d,T.t<.06?0:Math.ceil(T.d*Math.min(1,T.t/.5))),y=T.y-1-n*4,i;
 if(T.t<.75&&n>0){g.fillStyle='#fff4bc';g.fillRect(T.x-12,y,24,1);g.fillRect(T.x-12,y+4,24,1);g.fillRect(T.x-13,y,1,5);g.fillRect(T.x+12,y,1,5)}
 var W0=TX.stellen[T.st]||TX.stellen[6],s=n+' '+(n===1?W0[0]:W0[1]);if(s!==T.s){T.s=s;var c=T.c||(T.c=root.AT3HAUFEN.leinwand(10,10)),w=s.length*16+20;c.width=w;c.height=48;var q=c.getContext('2d'),R=function(a,b,e,f,k){q.fillStyle=k;q.fillRect(a,b,e,f)};R(0,0,w,48,'#22150c');R(2,2,w-4,44,'#c9b78a');R(2,2,w-4,40,'#e8dcb4');R(4,4,w-8,2,'#f6ecd0');R(4,38,2,2,'#6f4410');R(w-6,38,2,2,'#6f4410');R(8,10,6,2,'#d2c39a');R(w-20,36,8,2,'#d2c39a');Z.schreibe(q,s,w/2,36,'#3a2616',2,'m')}
 i=L.tafel.rect;var bw=T.c.width/2,bx=Math.round(Math.max(i.x,Math.min(i.x+i.w-bw,T.x-bw/2)));g.save();g.imageSmoothingEnabled=false;g.drawImage(T.c,bx,T.b+64,bw,24);g.restore()}

// ══════ Aurelia legt sich davor ══════ nur, solange die Stelle Leben sie nicht selbst führt: Sie kommt aus der Tür gelaufen und fällt um wie ein Brett
function bogenHolen(){if(BOGEN)return;BOGEN={};root.fetch(AT3+'komitee/overdraft.json'+VQ).then(function(r){return r.json()}).then(function(j){var I=new root.Image();I.onload=function(){if(!BOGEN)return;var M={gehen:[],fall:[],reden:[]};
  function bild(nr){var b=j.b[nr],c=root.AT3HAUFEN.leinwand(b[2]/2,b[3]/2),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(I,b[0],b[1],b[2],b[3],0,0,c.width,c.height);return{c:c,ax:b[4]/2,ay:b[5]/2}}
  function gelegt(q){var c=root.AT3HAUFEN.leinwand(q.c.height,q.c.width),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.translate(0,c.height);g.rotate(-Math.PI/2);g.drawImage(q.c,0,0);return{c:c,ax:Math.round(c.width/2),ay:c.height}}      // Viertelkreis: jeder Punkt bleibt ein Punkt
  M.gehen=j.folgen.gehen.b.map(bild);M.fall=j.folgen.drama.b.slice(0,3).map(bild);M.reden=j.folgen.reden.b.slice(0,4).map(bild).map(gelegt);M.liegt=j.folgen.stehen.b.slice(0,3).map(bild).map(gelegt);BOGEN.da=M;I.onload=I.onerror=null;I.src=''};I.onerror=function(){BOGEN=null};I.src=AT3+'komitee/overdraft.png'+VQ}).catch(function(){BOGEN=null})}
function legen(){if(BILD.trauertag||!BOGEN||RUHE&&wo('aurelia'))return;var l=HILFE.leben(),von=[196,770],leih=false,s=S.stand().stufe||1,v=s>=9?694:s>=6?690:s>=2?632:640;if(wo('aurelia')){von=l.leihen&&l.leihen(1);if(!von)return;leih=true}LIEGT={t:0,x:196,v:v,y:v-S.hoehe(196,v),da:false,f:null,von:von,leih:leih}}
function legenTakt(dt){var A=LIEGT,l=L.davor;if(!A)return;if(!BOGEN)return aufstehen(true);var M=BOGEN.da;if(!M)return;A.t+=dt;var t=A.t,q,x=A.x,v=A.v,li=false;A.y=v-S.hoehe(x,v);if(A.leih){var L0=lage();if(L0&&/abend|bad|weinen/.test(L0.ph))return aufstehen(true)}      // der Sack kommt oder sie muss weinen: Das geht vor
 if(A.geht!=null){A.geht+=dt;A.da=false;var g=A.geht;if(g>=1.05)return aufstehen(true);q=M.gehen[(g*13|0)%M.gehen.length];v=A.v+(770-A.v)*Math.max(0,g-.1)/.95}
 else if(RUHE||t>=1.12){A.da=true;q=(t<4.6?M.reden:M.liegt)[(t*(t<4.6?7:1.6)|0)%(t<4.6?M.reden:M.liegt).length]}
 else if(t<.8){q=M.gehen[(t*14|0)%M.gehen.length];x=A.von[0]+(A.x-A.von[0])*t/.8;v=A.von[1]+(A.v-A.von[1])*t/.8;li=A.von[0]>A.x+4}
 else q=M.fall[Math.min(2,(t-.8)/.11|0)];
 var y=Math.round(v-S.hoehe(x,v));if(t>=1.12&&t<1.24&&A.geht==null)y-=1;A.f=q;A.li=li;A.px=Math.round(li?x-(q.c.width-q.ax):x-q.ax);A.py=y-q.ay+(A.da?2:0);l.fy=v+30;rechteck(l,[A.px,A.py,q.c.width,q.c.height+2]);if(A.da&&!A.rums){A.rums=1;for(var i=0;i<10;i++)teil(S.hoehe(x,v)>2?'muenze':'staub',x-36+i*8,y-2,(i-5)*9,-40-i%3*22)}}
function malLiegt(g){var A=LIEGT;if(!A||!A.f)return;if(A.da){g.fillStyle='rgba(8,4,2,.45)';g.fillRect(A.px+3,A.py+A.f.c.height-1,A.f.c.width-8,2)}g.save();g.imageSmoothingEnabled=false;if(A.li){g.translate(A.px*2+A.f.c.width,0);g.scale(-1,1)}g.drawImage(A.f.c,A.px,A.py);g.restore()}
function aufstehen(gleich){var A=LIEGT;if(!A)return;if(A.leih){var l=HILFE.leben(),st=A.t<.8?A.von:[A.x,A.v];if(l&&l.leihen)l.leihen(0,st[0],st[1]);gleich=true}if(!gleich&&A.da&&!RUHE){if(A.geht==null)A.geht=0;return}LIEGT=null;rechteck(L.davor,null);BOGEN=null}

// ══════ Reden ══════
function kopf(id,e){if(e.wer){var p=wo(e.wer);if(p)return p;if(e.wer==='aurelia'&&LIEGT&&LIEGT.da)return{x:LIEGT.x-30,y:LIEGT.y-34}}var m=mitteVon(id);return ZONEN[id]||/^(boden|mauer|mosaik|kreide|umriss|schuldschein)$|^riss/.test(id)?{x:PUNKT.x,y:PUNKT.y-(id==='rand'?24:6)}:{x:m.x,y:m.o+3}}
function rede(id,e,ton){if(!K)return;GEHOERT[e.t]=++NR;var b0=HILFE.blase&&HILFE.blase();if(b0&&b0.zu)try{b0.zu()}catch(x){}REDET=jetzt()+3000;if(BLASE&&BLASE.zu)BLASE.zu();var f=function(){if(!K)return null;return kopf2(id,e,pt)},pt=PUNKT;mess.satz=e.t;mess.wer=e.wer||id;mess.wann=jetzt();
 var o={ms:3800,ton:ton||undefined,wo:K,ruf:true,weit:true,name:e.wer&&!wo(e.wer)&&!(e.wer==='aurelia'&&LIEGT)?TX.namen[e.wer]:undefined};if(root.L4BLASE&&U.blaseNeu('sc8'))BLASE=root.L4BLASE.sag(f,e.t,o);else{K.zeige(null);K.zeige(f(),e.t,{ms:3800});BLASE=null}mess.blase=BLASE}
function kopf2(id,e,pt){var a=PUNKT;PUNKT=pt;var r=kopf(id,e);PUNKT=a;return r}
// Knopf zum Sektor in The Books (FI4): Er steht unten, damit das Ding selbst weiter klappern und reden kann
function buecher(id){var F=root.L4FINANZEN,k=D.querySelector('.l4u .l4karte');if(!k||!F||!F.auf||BILD.buch===0){return}var z=KISTEN.indexOf(id)>=0;k.innerHTML='<button class="l4zu" aria-label="Close">×</button><b></b> <button class="knopf klein sc-buch"></button>';k.querySelector('b').textContent=NAME[id]||'';var b=k.querySelector('.sc-buch');b.textContent=TX.buecher;b.style.minHeight='44px';b.style.marginLeft='8px';
 b.onclick=function(){K.karteZu();if(BLASE&&BLASE.zu)BLASE.zu();F.auf(!z?{}:id==='sonst'?{seite:'trades'}:{seite:'sektor',id:id})};k.hidden=false;k.dataset.id='sc-buch'}

// ══════ Ein Tipp ══════
function fremd(id,o){return['leben','stuecke'].some(function(n){var t=HILFE.stelle(n);try{return!!(t&&t.tipp&&t.tipp(id,o))}catch(e){return false}})}
function antwort(id,x,y){if(!K||!TX||!id)return false;var t0=jetzt(),t=t0/1000,pile=!!ZONEN[id]||id==='mosaik'&&(S.stand().stufe||1)===1,key=pile?'haufen':id,n;PUNKT={x:x,y:y};mess.tipps++;still();felder();
 if(ZAEHL.id!==key||t-ZAEHL.t>PAUSE){if(ZAEHL.id==='haufen')aufstehen();ZAEHL={id:key,n:0,t:t}}n=++ZAEHL.n;ZAEHL.t=t;mess.id=id;mess.n=n;K.karteZu();
 var leute=id==='aurelia'||id==='bob'||id==='maus',e=null,ton='',fest=false;if(fremd(id,{x:x,y:y,n:n})){WARTET=null;return true}
 if(pile&&n>=6&&!BOGEN&&!BILD.trauertag)bogenHolen();
 if(leute||n<5||n>5&&n<10&&t>=FEST)e=waehle(vorrat(id,n));
 else if(n===5){e=waehle((BILD.trauertag?P['aurelia.trauer']:pile?P['aurelia.schimpf']:P['aurelia.schimpfDing']).filter(passt));ton=BILD.trauertag?'':'zorn';fest=true}
 else if(n===10){if(pile){legen();e=waehle(BILD.trauertag?P['aurelia.trauer']:P['aurelia.davor'].filter(passt))}else e=waehle(BILD.trauertag?P['aurelia.trauer']:P['aurelia.schimpfDing']);fest=true}
 bewege(id,x,y,e);if(id==='wand'||KISTEN.indexOf(id)>=0)buecher(id);
 if(e){var liegt=LIEGT&&n===10&&!RUHE;if(fest&&BLASE&&BLASE.zu)BLASE.zu();WARTET={id:id,e:e,ton:ton,z:RUHE?0:liegt?1.2:DANN,fest:fest};if(fest)FEST=t+2.4}else if(WARTET&&!WARTET.fest)WARTET=null;
 mess.tippMax=Math.max(mess.tippMax,jetzt()-t0);return true}
function takt(nr,dt){if(!K||nr!==takte)return;wackelTakt(dt);if(TEILE.length||L.teile.rect.x>-99)teileTakt(dt);if(FUND){FUND.t+=dt;if(FUND.t>4){FUND=null;rechteck(L.fund,null)}}if(TAFEL){TAFEL.t+=dt;if(TAFEL.t>3.6){TAFEL=null;rechteck(L.tafel,null)}}legenTakt(dt);
 if(WARTET){WARTET.z-=dt;if(WARTET.z<=0){var w=WARTET;WARTET=null;rede(w.id,w.e,w.ton)}}
 if(ZAEHL.n&&jetzt()/1000-ZAEHL.t>PAUSE){ZAEHL.n=0;ZAEHL.id='';aufstehen()}}

// ══════ Anmelden ══════
root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{},m=K&&TX&&d.karte==='schatzkammer'&&/^sctipp-(.+)$/.exec(d.id||'');if(!m)return;e.preventDefault();antwort(m[1],PUNKT.x,PUNKT.y)});
function stelle(k,b){K=k;BILD=b;FELDER=null;FKEY='';WACK=[];TEILE=[];FUND=TAFEL=LIEGT=WARTET=BLASE=null;ZAEHL={id:'',n:0,t:0};var nr=++takte,neuL=function(id,ebene,male){return k.leben({id:'sc-tipp-'+id,rect:{x:-99,y:-99,w:1,h:1},ebene:ebene,fy:1,fps:24,male:male})};
 L={davor:neuL('davor','sortiert',malLiegt),fund:neuL('fund','oben',malFund),tafel:neuL('tafel','oben',malTafel),teile:neuL('teile','oben',malTeile)};
 // SC8 entscheidet, was getroffen ist; nur die Tür behält ihren eigenen Weg
 G0=k.treffer;G=function(x,y){if(!TX)return G0(x,y);var t=G0(x,y),z=ziel(x,y);if(!z||z==='tuer'||!t&&(x<0||y<0))return t;if(t&&t.figur&&t.figur.tippen&&!leuteId(z))return t;PUNKT={x:x,y:y};return{ort:{id:'sctipp-'+z}}};k.treffer=G;
 U.takt(function(dt){takt(nr,dt)});setTimeout(function(){if(K===k)felder()},60);
 return{neu:function(b){BILD=b;FKEY='';if(LIEGT&&LIEGT.da)LIEGT.y=LIEGT.v-S.hoehe(LIEGT.x,LIEGT.v)},ende:function(){still();if(BLASE&&BLASE.zu)BLASE.zu();if(k.treffer===G)k.treffer=G0;for(var n in L)k.entferne(L[n].id);K=null;L={};BOGEN=null;LIEGT=null;FELDER=null;FB={};takte++}}}
root.L4SCHATZTIPP={anschluss:function(h){HILFE=h;return root.fetch(AT3+'sprache/schatz-witze-en.json'+VQ).then(function(r){if(!r.ok)throw new Error('schatz-witze-en.json '+r.status);return r.json()}).then(function(j){vorbereiten(j);var s0=S.sag;S.sag=function(w,k,d){return K&&(LIEGT||jetzt()<REDET)&&!d&&!/^ding:/.test(w)?null:s0(w,k,d)};S.platz('tippen',stelle)})},
 antwort:antwort,ziel:function(x,y){return K?ziel(x,y):''},ziele:function(){return K?felder():[]},vorrat:function(id,n){return vorrat(id,n||1).map(function(e){return e.t})},vergiss:function(){GEHOERT={};ZAEHL={id:'',n:0,t:0};FEST=0;WARTET=null;aufstehen(true)},
 stand:function(){return{an:!!K,n:ZAEHL.n,id:ZAEHL.id,liegt:!!(LIEGT&&LIEGT.da),kommt:!!LIEGT,wackelt:WACK.length,teile:TEILE.length,fund:!!FUND,tafel:TAFEL&&{n:TAFEL.d,s:TAFEL.s},wartet:!!WARTET}},mess:mess};
})(typeof self!=='undefined'?self:this);
