// WAS DIE DATEI TUT: Master-Editor → Ansichten → „Sitzende“ (N12i1c1, Thomas 01.12.2026). Zeigt alle Sitzbilder der 60 Besuchertypen (sitzbild.js, aus derselben Figur wie Gehen
// und Stehen, Karte 1×/2×/4× rechts/links, First Person vorn/hinten, je sitzen und Übergang) neben dem alten Oberkörperschnitt, jede Sitzanlage voll besetzt nach den gemeinsamen
// Sitzregeln (sitzregeln.js) auf der Karte 1×, 2×, 4× und in First Person, die automatische Prüfung „nicht abgeschnitten“ und die Messung nach Regel 9 (alt gegen neu).
// Ins Spiel kommt hier nichts (N12i1c2); Übernahme erst nach Freigabe durch Thomas. Zeichnet nur auf Knopfdruck, keine Dauerschleife.
var SITZENDE=(function(){
'use strict';
var V=((document.currentScript&&document.currentScript.src||'').match(/[?&]v=([^&]*)/)||[])[1]||'',E={},SEED=563520,TYPEN=[];for(var i=0;i<60;i++)TYPEN.push(i);
var ANL=[{id:'sandgrube',name:'Sandgrube',obj:'arena-sandgrube-viertel',datei:'arena-sitze.js',glob:'AT3SITZE',eckig:true},
 {id:'amphitheater',name:'Great Amphitheatre',obj:'arena-amphitheater',datei:'arena-sitze-amphitheater.js',glob:'AT3SITZE_AMPHI'},
 {id:'theater',name:'Theater (Tor Süd)',obj:'theater-vorn',lage:'theater-vorn',datei:'theater-sitze.js',glob:'AT3SITZE_THEATER'},
 {id:'theater',name:'Theater (Tor Ost)',obj:'theater-vorn-i',lage:'theater-vorn-i',datei:'theater-sitze.js',glob:'AT3SITZE_THEATER'},
 {id:'theater',name:'Theater (Tor Nord)',obj:'theater-hinten',lage:'theater-hinten',datei:'theater-sitze.js',glob:'AT3SITZE_THEATER'},
 {id:'theater',name:'Theater (Tor West)',obj:'theater-hinten-i',lage:'theater-hinten-i',datei:'theater-sitze.js',glob:'AT3SITZE_THEATER'}];
var esc=function(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')};
function A(u){return AT3ED.lade('ansichten',u)}
function S(){return window.AT3_64}
function leinwand(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
// Paletten-Nummern → Leinwand (255 = leer)
function zuLw(px,W,H){var P=S().PALETTEN[S().PALETTE].farben.map(S().farbe),c=leinwand(W,H),x=c.getContext('2d'),im=x.createImageData(W,H);
 for(var i=0;i<px.length;i++){var n=px[i];if(n===255)continue;var f=P[n],o=i*4;im.data[o]=f[0];im.data[o+1]=f[1];im.data[o+2]=f[2];im.data[o+3]=255}x.putImageData(im,0,0);return c}
// Kampfkern einmal starten (1.0 liegt dort), Aufträge der Reihe nach
function kern(){if(E.w)return E.w;E.w=new Worker('kampfkern.js?v='+V+(/[?&]arm1=0(?![0-9])/.test(location.search)?'&arm1=0':'')+(/[?&]ok=0(?![0-9])/.test(location.search)?'&ok=0':'')+(/[?&]ok2=0(?![0-9])/.test(location.search)?'&ok2=0':'')+(/[?&]pk0d=0(?![0-9])/.test(location.search)?'&pk0d=0':''));E.nr=0;E.warte={};E.w.onmessage=function(e){var d=e.data,f=E.warte[d.nr];if(!f)return;delete E.warte[d.nr];d.fehler?f[1](new Error(d.fehler)):f[0](d.ergebnis)};return E.w}
function frag(art,wunsch){var w=kern(),n=++E.nr;return new Promise(function(ok,no){E.warte[n]=[ok,no];w.postMessage({art:art,nr:n,wunsch:wunsch})})}
// Alle Blätter holen: neu (ksitz 1×/2×/4× + vorn/hinten), alt (Kartenblatt 1×, Nahblätter 2×/4×, Zuschauerbild vorn/hinten)
function holen(){if(E.daten)return E.daten;var t=performance.now();
 E.daten=Promise.all([frag('ksitz',{btypen:TYPEN,bseed:SEED,stufen:[1,2,4]}),frag('kfiguren',{btypen:TYPEN,bseed:SEED,ohneArbeit:true,vh:true}),
   frag('knah',{btypen:TYPEN,bseed:SEED,ohneArbeit:true,stufe:2}),frag('knah',{btypen:TYPEN,bseed:SEED,ohneArbeit:true,stufe:4})]).then(function(r){
  var N=r[0],A1=r[1],A2=r[2],A4=r[3],D={neu:N,alt:{1:A1,2:A2,4:A4},typ:[],kernMs:N.ms,gesamtMs:performance.now()-t};
  N.blaetter.forEach(function(b,i){var T={pid:b.pid,ms:b.ms,neu:{},alt:{},fuss:{}};
   [1,2,4].forEach(function(s){var B=b['s'+s];T.neu[s]=zuLw(B.p64,B.w,B.h);T.fuss[s]=B.fuss;T['p'+s]=B;var a=r[s===1?1:s===2?2:3].blaetter[i];T.alt[s]=zuLw(a.p64,a.w,a.h)});
   T.vh=zuLw(b.vh.p64,b.vh.w,b.vh.h);T.pvh=b.vh;var av=A1.blaetter[i].vh;T.altVh=zuLw(av.p64,av.w,av.h);D.typ.push(T)});
  D.pruef=pruefen(D);return D});
 return E.daten}
// Automatische Prüfung „nicht abgeschnitten“ aller neuen Sitzbilder (sitzregeln.js pruefeBild)
function pruefen(D){var R=window.AT3Sitzregeln,L=[],ok=0;
 D.typ.forEach(function(T){[1,2,4].forEach(function(s){var m=D.neu.stufen[s],B=T['p'+s];for(var d=0;d<2;d++)for(var p=0;p<2;p++){
   var r=R.pruefeBild(B.p64,B.w,p*m.fw,d*m.fh,m.fw,m.fh,m.ay,true,B.fuss[p]?B.fuss[p][1]:4);r.typ=T.pid;r.bild='Karte '+s+'× '+(d?'links':'rechts')+' '+(p?'halb':'sitzt');L.push(r);if(r.ok)ok++}});
  var vm=D.neu.vhMass;for(var b=0;b<4;b++){var r=R.pruefeBild(T.pvh.p64,T.pvh.w,b*vm.fw,0,vm.fw,vm.fh,vm.ay,b<2||b===3,3);r.typ=T.pid;r.bild='FP '+vm.bilder[b];L.push(r);if(r.ok)ok++}});
 return {liste:L,ok:ok,n:L.length}}
// Figurmaße aus den Blättern (1×): breiteste Zeile über dem Sitzpunkt, Kopf über dem Sitzpunkt, Füße darunter
function figurMass(D){var m=D.neu.stufen[1],br=0,kopf=0,fuss=0;D.typ.forEach(function(T){var B=T.p1;for(var y=0;y<m.fh;y++){var n=0;for(var x=0;x<m.fw;x++)if(B.p64[y*B.w+x]!==255)n++;if(n){if(y<m.ay)br=Math.max(br,n);kopf=Math.max(kopf,m.ay-y);fuss=Math.max(fuss,y-m.ay)}}});
 return {breite:br,kopf:kopf,fuss:fuss,halb:br}}
// Anlage laden: Sitzdaten (gemeinsames Format) + Ganzbild
function anlage(i){var a=ANL[i];E.anl=E.anl||{};if(E.anl[i])return E.anl[i];
 return E.anl[i]=Promise.all([A('sitzregeln.js'),A(a.datei),A('kartei/obj/'+a.obj+'.json')]).then(function(r){var Q=window[a.glob],R=window.AT3Sitzregeln;if(a.eckig)Q=Q.rechteck;
  var o=r[2],X=R.anlage(a.id,Q,a.lage);X.bild=S().zuCanvas(o.bild,S().PALETTE);X.ax=o.bild.ax;X.ay=o.bild.ay;X.name=a.name;return X})}
// Platz → Bildschirm (1×) relativ zum Anker des Ganzbilds (Mitte des Mittelfelds)
function aufAnker(X,P){var x=P[0]-X.w*8,y=P[1]-X.h*8;return [(x-y)*2,(x+y)-P[4]]}
function typFuer(P,i){if(P[6]===1){var ed=[17,18,19,37,38,39,57,58,59];return ed[i%ed.length]}var t=(i*7)%60;if(t%20>=17)t=(t+3)%60;return t}
// Karte: Anlage voll besetzt in Stufe z (1, 2, 4), neu oder alt, Ausschnitt um (cx, cy) in Kartenpunkten 1× relativ zum Anker
function karteMalen(cv,X,D,z,neu,cx,cy,nurFiguren){var g=cv.getContext('2d'),R=window.AT3Sitzregeln,W=cv.width,H=cv.height,ox=W/2-cx*z,oy=H/2-cy*z;g.imageSmoothingEnabled=false;
 if(!nurFiguren){g.fillStyle='#6f8a4a';g.fillRect(0,0,W,H);g.drawImage(X.bild,ox-X.ax*z,oy-X.ay*z,X.bild.width*z,X.bild.height*z)}
 var sicht=X.sicht||(X.sicht=R.sichtbarkeit(X,E.mass)),ord=X.ord||(X.ord=R.reihenfolge(X)),mN=D.neu.stufen[z],a=D.alt[z],n=0,t0=performance.now();
 ord.forEach(function(i){if(!sicht[i])return;var P=X.plaetze[i],s=aufAnker(X,P),sx=ox+s[0]*z,sy=oy+s[1]*z;if(sx<-60||sy<-80||sx>W+60||sy>H+140)return;
  var T=D.typ[typFuer(P,i)],re=R.karteRichtung(X,P);n++;
  if(neu)g.drawImage(T.neu[z],0,re*mN.fh,mN.fw,mN.fh,Math.round(sx-mN.ax),Math.round(sy-mN.ay),mN.fw,mN.fh);
  else{var fw=a.fw,fh=a.fh,st=a.posen.filter(function(p){return p.id==='stehen'})[0].ab,keep=a.ay-Math.round(7*z*(z>1?.8:1));g.drawImage(T.alt[z],st*fw,re*fh,fw,keep,Math.round(sx-a.ax),Math.round(sy-keep),fw,keep)}});
 return {n:n,ms:performance.now()-t0}}
// First Person (Probe ohne Spielwelt): Kamera k {x, y in 1/16 Feld, z in 1/16, a Blickwinkel}; Stufenblöcke und Figuren von hinten nach vorn, Maß 1 Kartenpunkt Höhe = 1/2 (1/16 Feld)
function fpMalen(cv,X,D,k,neu){var g=cv.getContext('2d'),R=window.AT3Sitzregeln,W=cv.width,H=cv.height,f=W/2/Math.tan(35*Math.PI/180),ca=Math.cos(k.a),sa=Math.sin(k.a),L=[],t0=performance.now(),n=0;
 g.imageSmoothingEnabled=false;g.fillStyle='#9fb6c8';g.fillRect(0,0,W,H/2);g.fillStyle='#c8a86a';g.fillRect(0,H/2,W,H/2);
 X.plaetze.forEach(function(P,i){var dx=P[0]-k.x,dy=P[1]-k.y,vor=dx*ca+dy*sa,quer=-dx*sa+dy*ca;if(vor<(k.nah||6))return;if(Math.abs(quer/vor)>.75)return;L.push([vor,quer,i])});
 L.sort(function(a,b){return b[0]-a[0]});var mv=D.neu.vhMass,m1=D.neu.stufen[1],a1=D.alt[1];
 L.forEach(function(e){var vor=e[0],P=X.plaetze[e[2]],q=f/vor,sx=W/2+e[1]*q,zs=P[4]/2,sy=H/2-(zs-k.z)*q,st=R.stufe(X,P[3])/2,bw=4.6*q;
  g.fillStyle=P[3]%2?'#8d8172':'#9d917f';g.fillRect(Math.round(sx-bw/2),Math.round(sy),Math.ceil(bw)+1,Math.ceil(st*q)+1);g.fillStyle='#5f5548';g.fillRect(Math.round(sx-bw/2),Math.round(sy),Math.ceil(bw)+1,Math.max(1,Math.round(q*.3)));
  var T=D.typ[typFuer(P,e[2])],r=R.fpRichtung(P,k.x,k.y),z=q*.5;n++;
  if(neu){if(r==='vorn'||r==='hinten'){var b=r==='vorn'?0:2;g.drawImage(T.vh,b*mv.fw,0,mv.fw,mv.fh,sx-mv.ax*z,sy-mv.ay*z,mv.fw*z,mv.fh*z)}
   else{var re=r==='rechts'?0:1;g.drawImage(T.neu[1],0,re*m1.fh,m1.fw,m1.fh,sx-m1.ax*z,sy-m1.ay*z,m1.fw*z,m1.fh*z)}}
  else{if(r==='vorn'||r==='hinten'){var c=r==='vorn'?3:7;g.drawImage(T.altVh,c*a1.fw,0,a1.fw,a1.fh,sx-a1.ax*z,sy-a1.ay*z,a1.fw*z,a1.fh*z)}
   else{var st0=a1.posen.filter(function(p){return p.id==='stehen'})[0].ab,kp=a1.ay-7,rr=r==='rechts'?0:1;g.drawImage(T.alt[1],st0*a1.fw,rr*a1.fh,a1.fw,kp,sx-a1.ax*z,sy-kp*z,a1.fw*z,kp*z)}}});
 return {n:n,ms:performance.now()-t0}}
function kameras(X){var c=X.ziel,m=X.mitte,P=X.plaetze,rmax=0;P.forEach(function(p){rmax=Math.max(rmax,Math.hypot(p[0]-m[0],p[1]-m[1]))});var hmax=Math.max.apply(null,X.reihenHoehe);
 if(X.art==='theater')return [{name:'von der Bühne',x:c[0],y:c[1],z:14,a:Math.atan2(m[1]-c[1],m[0]-c[0])},{name:'von oben hinten',x:m[0]-(c[0]-m[0])*.2-(c[0]-m[0])/Math.max(1,Math.hypot(c[0]-m[0],c[1]-m[1]))*(rmax+10),y:m[1]-(c[1]-m[1])/Math.max(1,Math.hypot(c[0]-m[0],c[1]-m[1]))*(rmax+10),z:hmax/2+14,nah:28,a:Math.atan2(c[1]-m[1],c[0]-m[0])}];
 return [{name:'aus dem Sand',x:m[0],y:m[1],z:10,a:Math.PI/4},{name:'hinter dem obersten Rang',x:m[0]-(rmax+12)*.7071,y:m[1]-(rmax+12)*.7071,z:hmax/2+16,nah:28,a:Math.PI/4}]}
// ── Seite aufbauen
function aufbauen(el){el.innerHTML='<p>Sitzende aus derselben Figur wie beim Gehen und Stehen: Gesäß auf der Bankkante, Unterschenkel hängen, Füße auf der Stufe davor. Wer nicht ganz zu sehen ist, sitzt ganz hinter etwas. Keine halben Leute mehr – die halben Leute gibt es nur noch in der Arena.</p>'+
  '<p class="leise" id="szStand">Kampfkern zeichnet 60 Besucher im Sitzen …</p><div id="szInhalt"></div>';
 var st=el.querySelector('#szStand'),z=el.querySelector('#szInhalt');
 return A('sitzregeln.js').then(holen).then(function(D){E.D=D;E.mass=figurMass(D);
  st.innerHTML='60 Besuchertypen, Kampfkern '+D.kernMs.toFixed(0)+' ms (je Typ '+(D.kernMs/60).toFixed(1)+' ms) · Prüfung „nicht abgeschnitten“: <b class="'+(D.pruef.ok===D.pruef.n?'gut':'schlecht')+'">'+D.pruef.ok+' von '+D.pruef.n+' Bildern ok</b>'+
   ' · Figur 1×: Breite '+E.mass.breite+', Kopf '+E.mass.kopf+' über, Füße '+E.mass.fuss+' unter dem Sitzpunkt · Übernahme: <b>wartet auf Freigabe durch Thomas</b>';
  z.innerHTML='<h3 class="aTitel">Sitzbilder je Typ</h3><p class="leise">Je Zeile: ALT (Oberkörper über der Bank) · NEU Karte 1× rechts sitzt/halb, links sitzt/halb · First Person vorn sitzt/halb, hinten sitzt/halb · Prüfung. Antippen zeigt 2× und 4×.</p>'+
   '<div id="szTypen" style="display:flex;flex-wrap:wrap;gap:6px"></div><div id="szGross"></div>'+
   '<h3 class="aTitel">Sitzanlagen voll besetzt</h3><p><select id="szAnl">'+ANL.map(function(a,i){return '<option value="'+i+'">'+esc(a.name)+'</option>'}).join('')+'</select> '+
   '<select id="szZoom"><option value="1">Karte 1×</option><option value="2">Karte 2×</option><option value="4">Karte 4×</option><option value="fp0">First Person 1</option><option value="fp1">First Person 2</option></select> '+
   '<label><input type="checkbox" id="szAlt"> alt zeigen</label> <span class="leise">Antippen der Karte verschiebt den Ausschnitt.</span></p>'+
   '<canvas id="szKarte" width="960" height="560" style="max-width:100%;image-rendering:pixelated;border:1px solid #7a6a4c"></canvas><p id="szAnlInfo" class="leise"></p>'+
   '<h3 class="aTitel">Prüfung und Messung (Regel 9)</h3><p><button class="knopf" id="szMess">Alles messen<small>Prüfung je Anlage · Zeichenzeit voll besetzt alt/neu · Speicher</small></button></p><div id="szMessung"></div>';
  typenListe(z.querySelector('#szTypen'),D);
  var sel=z.querySelector('#szAnl'),zo=z.querySelector('#szZoom'),al=z.querySelector('#szAlt'),cv=z.querySelector('#szKarte');E.mitte=null;
  var zeig=function(){probe(cv,+sel.value,zo.value,!al.checked,z.querySelector('#szAnlInfo'))};
  sel.onchange=function(){E.mitte=null;zeig()};zo.onchange=zeig;al.onchange=zeig;
  cv.onclick=function(ev){if(/^fp/.test(zo.value))return;var r=cv.getBoundingClientRect(),zz=+zo.value,px=(ev.clientX-r.left)*cv.width/r.width,py=(ev.clientY-r.top)*cv.height/r.height;
   E.mitte=[E.mitte[0]+(px-cv.width/2)/zz,E.mitte[1]+(py-cv.height/2)/zz];zeig()};
  z.querySelector('#szMess').onclick=function(){messen(z.querySelector('#szMessung'))};
  zeig();return D})}
function typenListe(el,D){var m=D.neu.stufen[1],vm=D.neu.vhMass,a=D.alt[1],Z=3,st=a.posen.filter(function(p){return p.id==='stehen'})[0].ab,fehler={};
 D.pruef.liste.forEach(function(r){if(!r.ok)(fehler[r.typ]=fehler[r.typ]||[]).push(r.bild+': '+r.gruende.join(', '))});
 D.typ.forEach(function(T){var cw=(4+8)*15+4,c=leinwand(cw*Z,30*Z),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#d8c8a0';g.fillRect(0,0,c.width,c.height);
  var base=22*Z;g.fillStyle='#8a7a5c';g.fillRect(0,base,c.width,Z);
  for(var d=0;d<2;d++){var keep=a.ay-7;g.drawImage(T.alt[1],st*a.fw,d*a.fh,a.fw,keep,d*15*Z,base-keep*Z,a.fw*Z,keep*Z)}
  g.drawImage(T.altVh,3*a.fw,0,a.fw,a.fh,30*Z,base-a.ay*Z,a.fw*Z,a.fh*Z);g.drawImage(T.altVh,7*a.fw,0,a.fw,a.fh,45*Z,base-a.ay*Z,a.fw*Z,a.fh*Z);
  g.fillStyle='#3b2a1a';g.fillRect(61*Z,2*Z,Z,26*Z);
  for(d=0;d<2;d++)for(var p=0;p<2;p++)g.drawImage(T.neu[1],p*m.fw,d*m.fh,m.fw,m.fh,(64+(d*2+p)*15)*Z,base-m.ay*Z,m.fw*Z,m.fh*Z);
  for(var b=0;b<4;b++)g.drawImage(T.vh,b*vm.fw,0,vm.fw,vm.fh,(124+b*15)*Z,base-vm.ay*Z,vm.fw*Z,vm.fh*Z);
  c.style.width=Math.round(c.width/1.5)+'px';c.style.imageRendering='pixelated';c.style.cursor='pointer';c.title='Typ '+T.pid+(fehler[T.pid]?' · '+fehler[T.pid].join(' · '):' · alle Bilder ok');
  var box=document.createElement('div');box.innerHTML='<small>Typ '+T.pid+' '+(fehler[T.pid]?'<b class="schlecht">✗ '+fehler[T.pid].length+'</b>':'<b class="gut">✓</b>')+'</small><br>';box.appendChild(c);
  c.onclick=function(){gross(document.getElementById('szGross'),D,T)};el.appendChild(box)})}
function gross(el,D,T){var s2=D.neu.stufen[2],s4=D.neu.stufen[4],c=leinwand(4*s2.fw*2+4*s4.fw+40,s4.fh+20),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#d8c8a0';g.fillRect(0,0,c.width,c.height);
 var base=c.height-16;g.fillStyle='#8a7a5c';g.fillRect(0,base,c.width,3);
 for(var d=0;d<2;d++)for(var p=0;p<2;p++){g.drawImage(T.neu[2],p*s2.fw,d*s2.fh,s2.fw,s2.fh,(d*2+p)*s2.fw*2,base-s2.ay*2,s2.fw*2,s2.fh*2);g.drawImage(T.neu[4],p*s4.fw,d*s4.fh,s4.fw,s4.fh,8*s2.fw+20+(d*2+p)*s4.fw,base-s4.ay,s4.fw,s4.fh)}
 el.innerHTML='<p><b>Typ '+T.pid+'</b> · links 2× (doppelt groß gezeigt), rechts 4× · je rechts sitzt/halb, links sitzt/halb · Kern '+T.ms.toFixed(1)+' ms</p>';c.style.maxWidth='100%';c.style.imageRendering='pixelated';el.appendChild(c)}
function probe(cv,i,zoom,neu,info){if(!E.D)return;anlage(i).then(function(X){var r;
 if(/^fp/.test(zoom)){var k=kameras(X)[+zoom.slice(2)];r=fpMalen(cv,X,E.D,k,neu);info.textContent=X.name+' · First Person '+k.name+' · '+r.n+' Sitzende im Blick · '+r.ms.toFixed(1)+' ms (Probe ohne Spielwelt; das Theater in First Person kommt mit N12i1b2)';return}
 if(!E.mitte){var b=X.plaetze.map(function(P){return aufAnker(X,P)}),mx=0,my=0;b.forEach(function(q){mx+=q[0];my+=q[1]});E.mitte=[mx/b.length,my/b.length]}
 var z=+zoom;r=karteMalen(cv,X,E.D,z,neu,E.mitte[0],E.mitte[1]);var vis=0;for(var j=0;j<X.sicht.length;j++)vis+=X.sicht[j];
 info.textContent=X.name+' · Karte '+z+'× · '+(neu?'NEU':'ALT')+' · '+X.plaetze.length+' Plätze, '+vis+' ganz sichtbar, '+(X.plaetze.length-vis)+' ganz verdeckt · '+r.n+' gezeichnet in '+r.ms.toFixed(1)+' ms'},
 function(e){info.textContent='Anlage nicht geladen: '+e.message})}
// Messung nach Regel 9: je Anlage Regeln prüfen, Zeichenzeit voll besetzt (nur Figuren, 15 Bilder, Median und p95) alt gegen neu, Speicher der Blätter
function messen(el){var D=E.D,R=window.AT3Sitzregeln;if(!D)return Promise.resolve();el.innerHTML='<p class="leise">Ratten zählen Sitzende …</p>';
 var aus={anlagen:[],figur:E.mass,speicher:speicher(D),pruef:{ok:D.pruef.ok,n:D.pruef.n},kernMsJeTyp:D.kernMs/60};
 return ANL.reduce(function(p,a,i){return p.then(function(){return anlage(i).then(function(X){var cv=leinwand(960,560),z={};
  [1,2,4].forEach(function(s){var b0=X.plaetze.map(function(P){return aufAnker(X,P)}),mx=0,my=0;b0.forEach(function(q){mx+=q[0];my+=q[1]});mx/=b0.length;my/=b0.length;
   z[s]=zeit(function(){return karteMalen(cv,X,D,s,false,mx,my,true)},function(){return karteMalen(cv,X,D,s,true,mx,my,true)})});
  var k=kameras(X)[0];z.fp=zeit(function(){return fpMalen(cv,X,D,k,false)},function(){return fpMalen(cv,X,D,k,true)});
  var vis=0;for(var j=0;j<X.sicht.length;j++)vis+=X.sicht[j];
  var stufen=X.plaetze.map(function(P){return R.stufe(X,P[3])}),fussDy=D.typ[0].fuss[1][0][1],frei=stufen.filter(function(s){return s>fussDy+1}).length;
  aus.anlagen.push({name:X.name,plaetze:X.plaetze.length,sichtbar:vis,verdeckt:X.plaetze.length-vis,doppelt:R.doppelt(X).length,zuEng:R.zuEng(X,E.mass.breite).length,
   fussFrei:frei,fussAufStufe:X.plaetze.length-frei,zeiten:z})})})},Promise.resolve()).then(function(){aus.ampel=ampel(aus);E.messung=aus;el.innerHTML=messTabelle(aus);return aus})}
// alt und neu abwechselnd (gleiches Rauschen), erst 3 Aufwärmrunden (Blätter einmal hochladen, wie im Spiel nach dem ersten Bild), dann 15 Bilder je Fassung
function zeit(fa,fn){var A=[],N=[],na=0,nn=0;for(var i=0;i<18;i++){var a=fa(),b=fn();if(i<3)continue;A.push(a.ms);N.push(b.ms);na=a.n;nn=b.n}
 var st=function(t,n){t.sort(function(x,y){return x-y});return {n:n,median:t[7],p95:t[13]}};return {alt:st(A,na),neu:st(N,nn)}}
function speicher(D){var s={};[1,2,4].forEach(function(z){var m=D.neu.stufen[z];s[z]={neuJeTyp:m.fw*m.fh*4,altJeTyp:D.alt[z].fw*D.alt[z].fh*(z===1?D.alt[1].n:D.alt[z].spalten||9)*2}});
 s.fp={neuJeTyp:D.neu.vhMass.fw*D.neu.vhMass.fh*4,altJeTyp:14*24*8};return s}
// Ampel (Vorschlag, Regel 11): neu darf je Bild (Median) höchstens 25 % + 1 ms langsamer sein als alt (gleiche Zahl Sitzender), alle Bilder ganz, keine doppelten Plätze, keiner zu eng
function ampel(a){var gruen=a.pruef.ok===a.pruef.n,grund=[];if(!gruen)grund.push('Bilder abgeschnitten');
 a.anlagen.forEach(function(x){if(x.doppelt)grund.push(x.name+': doppelte Plätze');if(x.zuEng)grund.push(x.name+': '+x.zuEng+' Plätze zu eng');
  Object.keys(x.zeiten).forEach(function(k){var t=x.zeiten[k];if(t.neu.median>t.alt.median*1.25+1)grund.push(x.name+' '+k+': neu '+t.neu.median.toFixed(1)+' ms gegen alt '+t.alt.median.toFixed(1)+' ms')})});
 return {gruen:!grund.length,gruende:grund}}
function messTabelle(a){var kb=function(b){return (b/1024).toFixed(1).replace('.',',')+' KB'},h='<p><b class="'+(a.ampel.gruen?'gut':'schlecht')+'">'+(a.ampel.gruen?'Grün: übernehmbar nach Freigabe':'Rot: '+esc(a.ampel.gruende.join(' · ')))+'</b> · Bilder ganz: '+a.pruef.ok+'/'+a.pruef.n+' · Kampfkern je Typ '+a.kernMsJeTyp.toFixed(1)+' ms</p>';
 h+='<table class="aTab"><tr><th>Anlage</th><th>Plätze</th><th>ganz sichtbar</th><th>ganz verdeckt</th><th>doppelt</th><th>zu eng</th><th>Füße auf Stufe / hängen frei</th><th>1× alt/neu Median (p95)</th><th>2×</th><th>4×</th><th>FP</th></tr>';
 a.anlagen.forEach(function(x){var t=function(k){var z=x.zeiten[k];return z.alt.median.toFixed(1)+' / '+z.neu.median.toFixed(1)+' ms (p95 '+z.alt.p95.toFixed(1)+' / '+z.neu.p95.toFixed(1)+', '+z.neu.n+' Figuren)'};
  h+='<tr><td>'+esc(x.name)+'</td><td>'+x.plaetze+'</td><td>'+x.sichtbar+'</td><td>'+x.verdeckt+'</td><td>'+x.doppelt+'</td><td>'+x.zuEng+'</td><td>'+x.fussAufStufe+' / '+x.fussFrei+'</td><td>'+t(1)+'</td><td>'+t(2)+'</td><td>'+t(4)+'</td><td>'+t('fp')+'</td></tr>'});
 h+='</table><p class="leise">Speicher je Typ (Bildpunkte RGBA): '+[1,2,4].map(function(z){var s=a.speicher[z];return z+'× neu '+kb(s.neuJeTyp)+' (alt '+kb(s.altJeTyp)+')'}).join(' · ')+' · FP neu '+kb(a.speicher.fp.neuJeTyp)+
  '. Zeichenzeit nur Figuren, voll besetzt, Median aus 15 Bildern. Gedrosselte CPU: Test <code>at3-n12i1c1-browser</code> (4×).</p>';return h}
return {aufbauen:aufbauen,holen:holen,messen:messen,pruefen:pruefen,karteMalen:karteMalen,fpMalen:fpMalen,anlage:anlage,kameras:kameras,ANL:ANL,E:E}})();
