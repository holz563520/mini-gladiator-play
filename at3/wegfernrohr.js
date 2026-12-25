// WAS DIE DATEI TUT: Fernrohr am Straßenrand (WEGELAGERER_FAHRPLAN.md WL5, window.AT3WEGFERNROHR): Blick durchs Fernrohr, eine Gruppe Reisender zieht mit Wagen und Ochsen über die Straße,
// danach Einschätzung (wer, wie viele, Wachen, Wagen, Ochsen, Ladung grob, Totenköpfe) und die Frage *Attack* / *Let them pass*, bei Soldaten am Versteck *Fight them* / *Run for it*.
// AT3WEGFERNROHR.zeige({platz, gruppe, ladung, bande, grund:'fund'|'soldaten'}) → Versprechen 'angriff'|'weiter'|'flucht', erfüllt sich genau einmal; Schließen ohne Wahl = 'weiter' bzw. 'flucht'.
//   platz    Beschreibung aus fangplatz.js ueberfall(p,x,y,uhr), dieselbe wie im Kampf (wegkampf.js): Kampfkarte mit dem Weg aus KF19a (b.lauf). Nie ein Ausschnitt der Weltkarte (KF19b).
//   gruppe   aus wegbeute.js gruppe() (WL2). Die Figuren sind genau die Kämpfer aus wegbeute.js kaempfer(gruppe, seed): dieselben Daten, dasselbe Aussehen wie gleich im Kampf.
//   freiwillig dazu: seed (derselbe wie im Kampf), kaempfer (fertiges Gegnerteam, dann wird nichts gerechnet), richtung wie bei wegkampf.js auftrag ([rx, ry], {rx, ry} oder ±1 entlang des Wegs), hof (Element, sonst body),
//            orte {heim, nach} (Namen; gruppe.heim und .nach sind bei WL2 und WL4 Nummern, ohne Namen zeigt das Fernrohr nur den Reisenden).
// Läuft, wo 1.0 geladen ist (Kampffenster, Probeseite wegfernrohr-probe.html). Fehlt etwas, bleibt die Frage ohne Bild stehen: Der Spieler verliert nie seine Wahl.
// Wiederverwendet: Doppelmaske und Ablauf aus 1.0 (hundefang.js binoMask), Figuren aus 1.0 (renderLudusActors), Ochsen, Joch und Karren aus stier.js, stier-koepfe.js, stier-zug.js, Boden aus
// fangplatz.js. Keine neuen Figuren. Pferde gibt es als eigene Figur nicht: Reiter gehen zu Fuß wie auf der Weltkarte und im Kampf.
// Kosten: jede Figur und jedes Gespann hat ein eigenes kleines Bild; je Bild werden höchstens BUDGET ms davon neu gezeichnet, Sichtbares zuerst (Regel 20). Zahlen sind Vorschläge (Regel 11).
// Nichts im Spielstand. Notausschalter ?wl5=0 oder ?wl=0: nur die Frage, ohne Bild.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&](wl|wl5)=0(?![0-9])/.test(root.location.search||'')),D=root.document,TAU=Math.PI*2;
var NEIG=.45;function tief(th){return Math.atan2(Math.sin(th)/NEIG,Math.cos(th))}      // Gespanne liegen im Bild genau in Richtung des Wegs, wie im Kampf (wegkampf.js achse)
var KLASSEN=['wanderer','reiter','karren','karawane','soldaten'],WB=1040,HB=720,BUDGET=4;
var TIEF=.6,ABST=42,REIHE=52,WAGEN={v:88,h:150},LUECKE=24;                      // Abstände in Einheiten (81 = 180 cm); TIEF: Wege in die Tiefe erscheinen kürzer (Blick schräg von oben)
function kl(x,a,b){return x<a?a:x>b?b:x}
function glatt(x){x=kl(x,0,1);return x*x*(3-2*x)}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);return(a^a>>>16)>>>0}
function hash(s){s=String(s);var h=0x811c9dc5;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)}return mix(h)}
function kennung(g){return hash([g.klasse,g.heim&&g.heim.name||g.heim,g.nach&&g.nach.name||g.nach,(g.leute||[]).map(function(l){return l.ort+'/'+l.nr+'/'+l.name}).join()].join('|'))}

// ── Aufstellung: jeder Mensch und jeder Wagen genau einmal. d = Einheiten hinter dem Ersten, q = quer zur Straße (+ = näher am Betrachter). maße[i] = echte Länge des Gespanns ──
function aufstellung(gr,masse){var n=(gr.leute||[]).length+(gr.mehr|0),w=gr.wagen|0,T=[],i,j;
 function mensch(i,d,q){T.push({t:'mensch',i:i,d:d,q:q,kampf:i<(gr.leute||[]).length})}
 if(!w){var f=n<=4?1:n<=12?2:n<=24?3:n<=60?4:5;if(gr.klasse!=='soldaten'&&n<=6)f=1;
  for(i=0;i<n;i++){var r=Math.floor(i/f),s=i%f;mensch(i,r*REIHE+s*8,f===1?(i%2?9:-3):(f-1-2*s)*-15)}return{teile:T,len:n?T[n-1].d+20:0}}
 // Zug: der Erste geht voran, die übrigen verteilen sich auf die Lücken vor, zwischen und hinter den Wagen (Spitze und Schluss zuerst)
 var L=[],folge=[0,w];for(i=0;i<=w;i++)L.push([]);for(i=1;i<w;i++)folge.push(i);for(i=1;i<n;i++)L[folge[(i-1)%folge.length]].push(i);
 var c=0;if(n)mensch(0,0,0);
 for(j=0;j<=w;j++){for(i=0;i<L[j].length;i+=2){c+=ABST;var paar=i+1<L[j].length;mensch(L[j][i],c,paar?-17:j%2?14:-10);if(paar)mensch(L[j][i+1],c+6,17)}
  if(j<w){var m=masse&&masse[j]||WAGEN;c+=LUECKE+m.v;T.push({t:'wagen',i:j,d:c,q:0,v:m.v,h:m.h,ochse:j<(gr.ochsen||[]).length});c+=m.h}}
 return{teile:T,len:c+20}}

// ── Straße im Bild als Linie: P(s) → Ort und Richtung, s = 0 in der Bildmitte, an beiden Enden gerade verlängert ──
function weg(P,b,richtung){var W0=!P&&b&&root.AT3FANGPLATZ&&root.AT3FANGPLATZ.lauf(b),L,i;if(W0){P=[];for(L=0;L<W0.laenge+30;L+=30){var p0=W0.punkt(L);P.push([p0.x,p0.y])}}L=P&&P.length>1?P.map(function(p){return[+p[0],+p[1]]}):null;
 if(!L){L=[];for(i=0;i<=WB;i+=40){var u=i/2,s=b&&b.seed||0;L.push([i,b&&root.AT3FANGPLATZ?root.AT3FANGPLATZ.wegY(b,i):2*(b?200+Math.sin(u*.011+s%7)*6+Math.sin(u*.031+s%5)*2.5:200)])}}      // fangplatz.js wegY
 var ri=richtung,rx=Array.isArray(ri)?ri[0]:ri&&ri.rx||0,ry=Array.isArray(ri)?ri[1]:ri&&ri.ry||0;if(ri<0||(L[L.length-1][0]-L[0][0])*(rx-ry)*2+(L[L.length-1][1]-L[0][1])*(rx+ry)<0)L.reverse();      // Weltrichtung → Bild wie auf der Karte
 L=L.filter(function(p,i){return!i||Math.hypot(p[0]-L[i-1][0],p[1]-L[i-1][1])>.5});
 var S=[0],m=0,best=1e9;for(i=1;i<L.length;i++)S.push(S[i-1]+Math.hypot(L[i][0]-L[i-1][0],(L[i][1]-L[i-1][1])/TIEF));
 for(i=1;i<L.length;i++)for(var q=0;q<=10;q++){var x=L[i-1][0]+(L[i][0]-L[i-1][0])*q/10,y=L[i-1][1]+(L[i][1]-L[i-1][1])*q/10,d=Math.hypot(x-WB/2,(y-390*HB/720)*1.4);if(d<best){best=d;m=S[i-1]+(S[i]-S[i-1])*q/10}}
 function roh(s){s+=m;var i=1;while(i<L.length-1&&S[i]<s)i++;var k=(s-S[i-1])/(S[i]-S[i-1]);return[L[i-1][0]+(L[i][0]-L[i-1][0])*k,L[i-1][1]+(L[i][1]-L[i-1][1])*k]}
 return function(s){var a=roh(s-30),c=roh(s+30),p=roh(s);return{x:(a[0]+c[0]+2*p[0])/4,y:(a[1]+c[1]+2*p[1])/4,th:Math.atan2(c[1]-a[1],c[0]-a[0])}}}
// Zwei Linsen wie im Fernglas von 1.0; am Handy hochkant dieselbe Maske auf kleinerer Fläche
function linse(hoch){return hoch?{w:720,h:476,r:220}:{w:1000,h:620,r:300}}
function inLinse(L,dx,dy){var a=L.r*.62;var r=L.r*.945;return Math.hypot(dx-a,dy)<=r||Math.hypot(dx+a,dy)<=r}
function lage(e,W,s0,k){var p=W(s0-e.d*k);return{x:p.x-Math.sin(p.th)*e.q*k,y:p.y+Math.cos(p.th)*e.q*k,th:p.th}}
// Größe k so, dass die ganze Gruppe zugleich in die Linse passt, ohne dass sie über den Rand des Bodenbilds schaut
function stellen(A,W,L,rand,oben){var zmin=Math.max(L.r*1.62/(WB/2),L.r/(HB/2))*1.002,k=1.04,o;
 for(;;){k*=.96;var s0=A.len/2*k,T=A.teile.map(function(e){var p=lage(e,W,s0,k);return Object.assign({},e,p)}),X=[],Y=[],R=[];
  T.forEach(function(e){var a=[[0,0]];if(e.t==='wagen')a=[[e.v,0],[-e.h,0]];a.forEach(function(q){var x=e.x+Math.cos(e.th)*q[0]*k,y=e.y+Math.sin(e.th)*q[0]*k*.5;R.push([x-20*k,y+6*k],[x+20*k,y+6*k],[x-13*k,y-94*k],[x+13*k,y-94*k])})});
  R.forEach(function(p){X.push(p[0]);Y.push(p[1])});
  if(rand&&k>.12&&(Math.min.apply(null,X)<rand||Math.max.apply(null,X)>WB-rand))continue;                    // Randbäume von fangplatz.js stehen vor der Straße: niemand soll darauf laufen
  if(oben&&k>.12&&T.some(function(e){return e.y<oben||e.t==='wagen'&&e.y-Math.abs(Math.sin(e.th))*Math.max(e.v,e.h)*k*.5<oben}))continue;                    // zum Horizont hin wird der Weg schmaler, die Leute nicht
  var cx=(Math.min.apply(null,X)+Math.max.apply(null,X))/2,cy=(Math.min.apply(null,Y)+Math.max.apply(null,Y))/2;
  for(var z=Math.max(zmin,2.5*L.r/300/k);;z=Math.max(zmin,z*.97)){var c=klemme({x:cx,y:cy,z:z},L);if(R.every(function(p){return inLinse(L,(p[0]-c.x)*z,(p[1]-c.y)*z)})){o={k:k,s0:s0,teile:T,ganz:c};break}if(z<=zmin)break}
  if(o||k<.12)return o||{k:k,s0:s0,teile:T,ganz:klemme({x:cx,y:cy,z:zmin},L)}}}
function klemme(c,L){var a=L.r*1.62/c.z,b=L.r/c.z;return{x:a>WB/2?WB/2:kl(c.x,a,WB-a),y:b>HB/2?HB/2:kl(c.y,b,HB-b),z:c.z}}

// ── Einschätzung: gezählt wird, was im Bild steht ──
function einschaetzung(gr){var T=aufstellung(gr).teile,M=T.filter(function(e){return e.t==='mensch'}),W=T.filter(function(e){return e.t==='wagen'}),L=gr.leute||[],g=null;
 if(gr.klasse!=='soldaten'){g=L.filter(function(l){return/wache|guard|soldat|escort|begleit/i.test(l.rolle||'')}).length;if(!g&&L.every(function(l){return!l.rolle}))g=Math.max(0,L.length-1)}
 return{kaempfer:M.filter(function(e){return e.kampf}).length,alle:M.length,mehr:gr.mehr|0,wachen:g,wagen:W.length,ochsen:W.filter(function(e){return e.ochse}).length,skulls:kl(gr.skulls|0,1,5)}}
function waren(l){var w=Array.isArray(l)?l:l&&l.waren||[];return w.map(function(e){return Array.isArray(e)?{name:e[1]||e[0],m:+e[2]||0}:{name:e.name||e.id,m:+(e.m!=null?e.m:e.menge)||0}}).filter(function(e){return e.m>0}).sort(function(a,b){return b.m-a.m})}
function name(o){return o==null||typeof o==='number'?'':typeof o==='object'?o.name||'':String(o)}
function knoepfe(grund){return grund==='soldaten'?['angriff','flucht']:['angriff','weiter']}
function ohneWahl(grund){return grund==='soldaten'?'flucht':'weiter'}
var NOT={'knopf.angriff.fund':'Attack','knopf.weiter.fund':'Let them pass','knopf.angriff.soldaten':'Fight them','knopf.flucht.soldaten':'Run for it'};
function texter(TX){TX=TX||NOT;function t(k,w){return String(TX[k]!=null?TX[k]:NOT[k]||'').replace(/\{(\w+)\}/g,function(_,n){return w&&w[n]!=null?w[n]:''})}
 t.ladung=function(gr,l){if(!(gr.wagen|0))return t('ladung.'+(gr.klasse==='soldaten'||gr.klasse==='reiter'?gr.klasse:'wanderer'));if(l==null)return t('ladung.zu');var W=waren(l);if(!W.length)return t('ladung.leer');
  var m=W.reduce(function(a,e){return a+e.m},0)/gr.wagen;return t(m<12?'ladung.wenig':m<60?'ladung.halb':'ladung.voll',{was:W.slice(0,3).map(function(e){return e.name.toLowerCase()}).join(', ')+(W.length>3?' '+t('ladung.mehr'):'')})};
 t.warnungen=function(gr){var L=[],E=einschaetzung(gr);if(gr.kunde)L.push(t('warn.kunde'));if(E.mehr)L.push(t('warn.mehr',{k:E.kaempfer,m:E.mehr}));return L};
 t.wer=function(gr){var a=name((gr.leute||[])[0])||t('klasse.'+gr.klasse),v=name(gr.heim),n=name(gr.nach);return v&&n&&v!==n?t('werweg',{name:a,von:v,nach:n}):v?t('wervon',{name:a,von:v}):a};
 return t}

// ── Laden: Texte, Zeichner des Bodens, Ochsen nur, wenn welche dabei sind ──
var basis=(D&&D.currentScript&&D.currentScript.src||'').replace(/[^/]*$/,''),TXP=null,geholt={},V='181c7a4e';
function hol(f){return geholt[f]||(geholt[f]=new Promise(function(ja,nein){var s=D.createElement('script');s.src=basis+f+'?v='+V;s.onload=ja;s.onerror=function(){delete geholt[f];nein(new Error(f+' fehlt'))};D.head.appendChild(s)}))}
function texte(){return TXP||(TXP=root.fetch(basis+'sprache/wegfernrohr-en.json?v='+V).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).catch(function(e){TXP=null;console.warn('WL5 texts:',e);return null}))}
function lade(gr,b){var p=Promise.resolve();if(!b||!b.biom&&!b.ort)return Promise.reject(new Error('KF19b: platz ist keine Beschreibung aus fangplatz.js'));
 p=p.then(function(){return root.AT3FANGPLATZ||hol('fangplatz.js')}).then(function(){return root.AT3FANGPLATZ.lade(b)});
 if(gr.wagen|0)['stier','stier-koepfe','stier-zug'].forEach(function(f,i){p=p.then(function(){var S=root.STIER;if(i===0?S:i===1?S&&S.COATS&&(geholt['../'+f+'.js']||D.querySelector('script[src*="'+f+'.js"]')):S&&S.Z&&S.Z.drawCart)return;return hol('../'+f+'.js')})});
 return p}

// ── Figuren: genau die Kämpfer des Kampfs; wer über der Grenze liegt, bekommt die Tracht der Gruppe und ein eigenes Gesicht ──
function kaempfer(o){var K=o.kaempfer||root.AT3WEGBEUTE&&root.AT3WEGBEUTE.kaempfer(o.gruppe,o.seed>>>0);if(!K||K.length<(o.gruppe.leute||[]).length)throw new Error('WL5: Kämpfer der Gruppe fehlen');
 return K.map(function(e){var k=e.kaempfer||e;if(!k.g)throw new Error('WL5: Kämpfer ohne Figur');return JSON.parse(JSON.stringify(k.g))})}
function figuren(o){var M=root.MG,G=kaempfer(o).slice(0,o.gruppe.leute.length),n=G.length;
 for(var i=0;i<(o.gruppe.mehr|0);i++){var g=JSON.parse(JSON.stringify(G[(i+1)%n]));g.id=g.id+':m'+i;delete g.appearance;g.name='';g.height=kl((g.height|0)+hash(g.id)%13-6,152,202);G.push(g)}
 G.forEach(function(g){if(M.ensureIdentity)M.ensureIdentity(g)});return G}
function ochsen(gr){var S=root.STIER;return Array.from({length:gr.wagen|0},function(_,i){var o=(gr.ochsen||[])[i];if(!o)return null;var r=S.BREEDS.some(function(b){return b.id===o.sorte})?o.sorte:'maremmana';return S.create(r,hash((o.name||'')+i+kennung(gr)),'ox')})}

// ── Szene ──
function leinwand(w,h){var c=D.createElement('canvas');c.width=w;c.height=h;return c}
var MASKE={};
function maske(L){var k=L.w+'x'+L.h;if(MASKE[k])return MASKE[k];var c=MASKE[k]=leinwand(L.w,L.h),g=c.getContext('2d'),cx=L.w/2,cy=L.h/2,r=L.r;g.fillStyle='#040302';g.fillRect(0,0,L.w,L.h);g.globalCompositeOperation='destination-out';   // wie hundefang.js binoMask (1.0)
 [-r*.62,r*.62].forEach(function(dx){var q=g.createRadialGradient(cx+dx,cy,r*.9,cx+dx,cy,r);q.addColorStop(0,'#000');q.addColorStop(1,'#0000');g.fillStyle=q;g.beginPath();g.arc(cx+dx,cy,r,0,TAU);g.fill()});
 g.globalCompositeOperation='source-over';g.globalAlpha=.08;g.fillStyle='#bfe0ff';g.beginPath();g.ellipse(cx-r*.9,cy-r*.45,r*.25,r*.1,0,0,TAU);g.fill();g.globalAlpha=1;
 g.strokeStyle='#ffffff22';g.lineWidth=2;g.beginPath();g.moveTo(cx-r*.62-10,cy);g.lineTo(cx-r*.62+10,cy);g.moveTo(cx-r*.62,cy-10);g.lineTo(cx-r*.62,cy+10);g.stroke();return c}
function szene(o,L){var P=root.AT3FANGPLATZ,b=P.fest(o.platz),GR0=P.groesse(b);WB=GR0.W;HB=GR0.H;      // Größe der Karte (KF0)
 var M=root.MG,S=root.STIER,Z=S&&S.Z,gr=o.gruppe,G=figuren(o),OX=(gr.wagen|0)?ochsen(gr):[],boden=P.maler(b),voll=waren(o.ladung).reduce(function(a,e){return a+e.m},0)/Math.max(1,gr.wagen|0);
 // Gespanne wie stier-zug.js Z.gespann; ein Karren ohne Ochsen steht mit abgelegter Deichsel
 var ZUG=OX.map(function(D1,i){if(!D1)return{ox:null,mass:{v:10,h:Z.CART.len+30},rot:0};var g=Z.gespann([D1],{seed:i+1}),a=g.acts[0],R=S.rig(a,0),vor=(R.hcx||45)*a.sz+34;return{ox:a,g:g,cf:g.cf-g.slack*.6,mass:{v:Math.max(70,vor),h:-g.cf+Z.CART.len+8},rot:0}});
 var A=aufstellung(gr,ZUG.map(function(z){return z.mass})),W=weg(null,b,o.richtung),St=stellen(A,W,L,b.lauf?24:104,b.lauf?440:0),k=St.k,GR=Math.min(4,2.5*L.r/300/k),vMax=((gr.wagen|0)?46:58)*k,hind=P.hindernisse(b),zeichner=P.zeichner(b);
 var tSuch=1.5,tFund=.7,lang=St.ganz.z<GR*.8,tLang=lang?kl(A.len/330,1.4,5):1,tAus=lang?1:.3,ENDE=tSuch+tFund+tLang+tAus,BREMS=.9;
 function rest(t){var r=ENDE-t;return r<=0?0:r<BREMS?vMax*r*r/(2*BREMS):vMax*(r-BREMS/2)}
 var F=A.teile.map(function(e){var f=Object.assign({},e,{alt:-9,res:0,c:null});
  if(e.t==='mensch')f.a={g:G[e.i],x:0,y:0,a:0,state:'idle',phase:(gr.klasse==='soldaten'?0:e.i*2.4),energy:100,ammo:0,moveSpeed:0,team:1,bloodMarks:{}};else f.z=ZUG[e.i];return f}),sort=F.slice(),t=0,letzt=0,cam={x:WB/2,y:390*HB/720,z:GR*.8},ziel=null,such=W(St.s0+260*k),pause=0,kosten=[1,2],st={bilder:0,ms:0,max:0,zeichnen:0};
 function schritt(dt){var alt=t;t+=dt;var r=rest(t),v=dt>0?Math.min(vMax*1.2,Math.max(0,(rest(alt)-r)/dt)):0;if(dt>.3)v=0;
  F.forEach(function(f){var p=lage(f,W,St.s0-r,k);f.x=p.x;f.y=p.y;f.th=p.th;
   if(f.a){var a=f.a,x=a.x,y=a.y,ph=a.phase,d=v/k*.6*dt;a.a=p.th;a.state=v>1?'move':'idle';a.x+=Math.cos(p.th)*d;a.y+=Math.sin(p.th)*d;if(dt>0&&dt<=.3&&M.updateLocomotion)M.updateLocomotion(a,x,y,ph,dt,.6);if(v<=1)a.moveSpeed=0}
   else if(f.z.ox){var q=f.z.ox;q.th=tief(p.th);if(v>1){q.pace=Math.max(.05,v/k/(S.GAITS.walk.v*q.sz));if(q.go!=='walk')S.go(q,'walk')}else if(q.go)S.go(q,null);S.step(q,Math.min(dt,.05),t);q.hl=Z.HALTUNG.hl;f.z.rot+=v/k*dt/Z.CART.wheelR}
   else f.z.rot+=v/k*dt/Z.CART.wheelR});
  sort.sort(function(a,b){return a.y-b.y});return v}
 // ein Bild je Figur und je Gespann, in Einheiten × Auflösung
 function male(f,res){var w,h,ax,ay;if(f.a){w=170;h=170;ax=85;ay=140}else{var R=Math.ceil(Math.max(f.z.mass.v,f.z.mass.h)+30);w=2*R;ax=R;ay=Math.min(R+40,215);h=ay+Math.min(R,Math.ceil(60+R*Math.abs(Math.sin(f.th))))}
  w=Math.ceil(w*res);h=Math.ceil(h*res);if(!f.c||f.c.width!==w||f.c.height!==h)f.c=leinwand(w,h);var c=f.c.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);f.ax=ax*res;f.ay=ay*res;f.res=res;
  if(f.a){c.translate(f.ax,f.ay);c.scale(res/.6,res/.6);M.renderLudusActors(c,[Object.assign({},f.a,{x:0,y:0})])}
  else gespann(c,f,Math.round(f.ax),Math.round(f.ay),res)}
 // wie stier-zug.js Z.drawTeam (Einzeltier), dazu die Ladung zwischen den Bordwänden
 function gespann(c,f,x,y,s){var v=Z.view(x,y,s,tief(f.th),NEIG),a=f.z.ox,I=[],C=Z.CART,x0;c.imageSmoothingEnabled=false;
  if(a){x0=f.z.cf;var J=Z.ST20C&&Z.jochOpt/* ST20c: Joch zwischen Hals und Kopf (stier-zug.js) */,bD=Z.depth(v,S.rig(a,t).cx*a.sz,0);I.push({d:bD,f:function(){S.draw(c,a,x,y,s,1,{time:t,dk:v.dk,back:!!J/* fährt er fort, von hinten gezeichnet wie auf dem Kampfplatz; sonst schwebte das Joch über dem Rücken */,joch:J?Z.jochOpt(a,v,t):null})}});I=I.concat(Z.drawCart(c,v,x0,{shaftEnd:Z.shaftEnd(a,t),bullD:bD,rot:f.z.rot}));
   if(!J)Z.drawYoke(c,a,v,t,{items:true}).forEach(function(it){it.d=bD+(Math.sin(v.th)<-.002?-1:1)+it.d*1e-3;I.push(it)})}
  else{x0=0;I=Z.drawCart(c,v,x0,{rot:f.z.rot})}
  I.push({d:-1e4,f:function(){c.fillStyle='rgba(0,0,0,.24)';c.beginPath();var p=Z.P(v,x0-C.len/2,0,0);c.ellipse(p[0],p[1],s*C.len*.56,s*13,0,0,TAU);c.fill()}});
  if(voll>0)last(c,v,x0,I,f.i);Z.paint(I)}
 function last(c,v,x0,I,nr){var C=Z.CART,n=voll<12?2:voll<60?4:7,H=Z.COL;                              // Säcke und Fässer, je Wagen andere, mehr Ware = höherer Stapel
  for(var i=0;i<n;i++)(function(i){var u=mix(nr*97+i*13+kennung(gr)),lage=i>3?1:0,px=x0-C.len*(lage?(.28+(i-4)*.22):(.17+i*.22)),pz=(u%5-2)*2,r=8.5+u%3,fy=-C.floor-lage*17,fass=(u>>>5)%3===0;
   I.push({d:Z.depth(v,px,pz)*.01+lage*.005,f:function(){var P1=[],q,w,j;if(fass){[[r*.8,0],[r,-9],[r*.8,-20],[-r*.8,-20],[-r,-9],[-r*.8,0]].forEach(function(e){q=Z.P(v,px,fy+e[1],pz);P1.push([q[0]+e[0]*v.s,q[1]])});Z.spans(c,P1,H.holz);[-4,-16].forEach(function(e){q=Z.P(v,px,fy+e,pz);Z.line(c,[q[0]-r*.85*v.s,q[1]],[q[0]+r*.85*v.s,q[1]],H.eisen,v.s*1.5)});q=Z.P(v,px,fy-20,pz);Z.line(c,[q[0]-r*.7*v.s,q[1]],[q[0]+r*.7*v.s,q[1]],H.holzL,v.s)}
     else{q=Z.P(v,px,fy,pz);for(j=0;j<14;j++){w=j/14*TAU;P1.push([q[0]+Math.cos(w)*(r+2)*v.s,q[1]+(-9+Math.sin(w)*10)*v.s])}Z.spans(c,P1,['#a08a5e','#8f7a52','#ad9a70'][u%3]);Z.line(c,[q[0]-r*.6*v.s,q[1]-15*v.s],[q[0]+r*.3*v.s,q[1]-17*v.s],'#c9b98c',v.s*1.5);Z.line(c,[q[0]-r*v.s,q[1]-2*v.s],[q[0]+r*v.s,q[1]-2*v.s],'#6e5c3c',v.s)}}})})(i)}
 function kamera(dt,v){var c;if(t<tSuch){var u=t/tSuch;c={x:such.x+Math.sin(u*5)*70,y:such.y-40+Math.sin(u*8)*24,z:GR*.7}}
  else if(t<ENDE){var dl=(t-tSuch-tFund)/tLang,e=naechst(kl(lang?dl:0,0,1)*(A.len-20)),g=glatt((t-ENDE+tAus)/tAus);c={x:e.x,y:e.y-44*k,z:GR*Math.pow(St.ganz.z/GR,g)};c.x+=(St.ganz.x-c.x)*g;c.y+=(St.ganz.y-c.y)*g}
  else c=ziel?ziel.f?{x:ziel.f.x,y:ziel.f.y-44*k,z:GR}:ziel.alles?St.ganz:{x:ziel.x,y:ziel.y,z:GR}:fern&&t>ENDE+2.5?bummel():St.ganz;
  c=klemme(c,L);var q=dt>.3?1:1-Math.exp(-dt*(t<tSuch?5:7));if(t>=ENDE&&dt>.3)q=1;cam.x+=(c.x-cam.x)*q;cam.y+=(c.y-cam.y)*q;cam.z*=Math.pow(c.z/cam.z,q);var m=klemme(cam,L);cam.x=m.x;cam.y=m.y}
 // Lange Züge sind im Ganzen klein: nach dem Überblick wandert das Glas von selbst nah am Zug entlang und zurück, bis jemand tippt
 var fern=St.ganz.z*k<GR*k*.45;function bummel(){var T=A.len/150,u=(t-ENDE-2.5)/T%2,e=naechst((u<1?u:2-u)*(A.len-20)),g=glatt((t-ENDE-2.5)/1.2);return{x:St.ganz.x+(e.x-St.ganz.x)*g,y:St.ganz.y+(e.y-44*k-St.ganz.y)*g,z:St.ganz.z*Math.pow(GR/St.ganz.z,g)}}
 function naechst(d){var p=lage({d:d,q:0},W,St.s0-rest(t),k);return p}
 function sichtbar(f){var R=(f.a?60:f.z.mass.h+20)*k,a=L.r*1.62/cam.z,h=L.r/cam.z;return Math.abs(f.x-cam.x)<a+R&&f.y>cam.y-h-20&&f.y-130*k<cam.y+h}
 function bild(c,dt){var t0=performance.now(),v=schritt(dt);kamera(dt,v);if(!boden.fertig)boden.schritt(3);
  var z=cam.z*k,soll=f=>f.a?Math.min(F.length>16?2:3,Math.max(.5,Math.ceil(z*2)/2)):z>1.1?2:1,jetzt=performance.now()/1000,Q=F.filter(function(f){f.sicht=sichtbar(f);return f.sicht&&(jetzt-f.alt>(v>1?(f.a?.045:.06):.15)||f.res!==soll(f))||!f.c});
  Q.sort(function(a,b){return(b.sicht-a.sicht)||a.alt-b.alt});var t1=performance.now();if(pause&&dt<=.3){pause--;Q=[]}      // war das letzte Häppchen teuer (ein Ochse am langsamen Handy), setzt das nächste Bild aus: alles gleitet weiter, nur der Schritt wird gröber
  for(var i=0;i<Q.length;i++){var u=performance.now(),art=Q[i].a?0:1;if(dt<=.3&&i&&u-t1+kosten[art]>BUDGET)break;male(Q[i],soll(Q[i]));var e=performance.now();kosten[art]+=(e-u-kosten[art])*.3;Q[i].alt=e/1000}
  if(performance.now()-t1>BUDGET*1.5)pause=1;
  c.setTransform(1,0,0,1,0,0);c.fillStyle='#040302';c.fillRect(0,0,L.w,L.h);c.save();c.translate(L.w/2,L.h/2);c.scale(cam.z,cam.z);c.translate(-cam.x+(t>=ENDE?Math.sin(t*.9)*1.2:Math.sin(t*1.3)*3)/cam.z,-cam.y+(t>=ENDE?Math.sin(t*1.3):Math.sin(t*1.9)*2.5)/cam.z);
  c.imageSmoothingEnabled=false;P.grund(c,boden,b);
  // von hinten nach vorn; Bäume und Felsen vor einer Figur liegen halb durchsichtig darüber (wie im Kampf)
  sort.forEach(function(f){if(!f.sicht)return;var q=k/f.res;c.imageSmoothingEnabled=!!f.a||q*cam.z<1;if(f.c)c.drawImage(f.c,f.x-f.ax*q,f.y-f.ay*q,f.c.width*q,f.c.height*q);else{c.fillStyle='#0005';c.beginPath();c.ellipse(f.x,f.y,14*k,4*k,0,0,TAU);c.fill()}});
  c.imageSmoothingEnabled=false;if(boden.fertig){var PU=[];sort.forEach(function(f){if(f.sicht)(f.a?[0]:[f.z.mass.v*.8,f.z.mass.v*.4,0,-f.z.mass.h*.4,-f.z.mass.h*.85]).forEach(function(d){PU.push({x:f.x+Math.cos(f.th)*d*k,y:f.y+Math.sin(f.th)*d*k*.5})})});hind.forEach(function(h){zeichner(c,h,PU)});if(boden.davor)boden.davor(PU).forEach(function(h){h.male(c)});if(boden.vorn)boden.vorn(c)}c.restore();c.drawImage(maske(L),0,0);
  var ms=performance.now()-t0;if(dt<=.3){st.bilder++;st.ms+=ms;if(ms>st.max)st.max=ms}return t}
 function vor(){if(boden.zeichne)boden.schritt(3);else while(!boden.schritt(1e9));t=Math.max(t,ENDE-.001);}
 return{bild:bild,vor:vor,ENDE:ENDE,st:st,cam:cam,F:F,G:G,A:A,St:St,boden:boden,zeit:function(){return t},ziel:function(z){ziel=z},hatZiel:function(){return ziel},nah:function(){return t>ENDE&&cam.z>St.ganz.z*1.15},GR:GR,
  zuWelt:function(px,py){return{x:cam.x+(px-L.w/2)/cam.z,y:cam.y+(py-L.h/2)/cam.z}},
  portrait:function(f,w,h){var c=leinwand(w,h),g=c.getContext('2d'),s=h/128;g.translate(w/2,h*.88);g.scale(s/.6,s/.6);M.renderLudusActors(g,[Object.assign({},f.a,{x:0,y:0,a:0,state:'idle',moveSpeed:0,phase:0})]);return c}}}

// ── Fenster ──
var CSS='#wlF{position:fixed;inset:0;z-index:9700;display:flex;flex-direction:column;background:#120c09;color:#e8d9b5;font:15px/1.35 "Courier Prime","Courier New",monospace;overflow:hidden}#wlF *{box-sizing:border-box}'+
 '#wlF .glas{position:relative;flex:0 0 auto;background:#040302;touch-action:none;cursor:pointer}#wlF canvas.b{display:block;width:100%;height:auto;image-rendering:auto}#wlF .ruf{position:absolute;left:0;right:0;bottom:6px;text-align:center;color:#e8d9b5;text-shadow:0 1px 3px #000,0 0 6px #000;font-size:14px;padding:0 12px;pointer-events:none}#wlF .ruf small{display:block;color:#b59f76;font-size:12px}'+
 '#wlF .alle{position:absolute;right:8px;bottom:6px;font-size:13px;min-height:36px;padding:6px 10px}#wlF .zu{position:absolute;top:max(6px,env(safe-area-inset-top));right:max(6px,env(safe-area-inset-right));z-index:3;width:44px;height:44px;padding:0;font-size:18px}'+
 '#wlF .tafel{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;border-top:3px solid #6b5537;background:#1d140e}#wlF .roll{flex:1 1 auto;min-height:0;overflow:auto;padding:10px 14px}#wlF h2{margin:0;font-size:20px;color:#dfb66d;display:flex;justify-content:space-between;gap:10px;letter-spacing:.03em}#wlF h2 span{color:#e2664a;white-space:nowrap;letter-spacing:.08em}#wlF h2 i{color:#5a4632;font-style:normal}'+
 '#wlF .witz{margin:3px 0 8px;color:#cbb78f}#wlF .warn{margin:6px 0;padding:6px 9px;border-left:4px solid #e0a040;background:#33230f;color:#f6d9a0}#wlF dl{display:grid;grid-template-columns:auto 1fr;gap:2px 12px;margin:0}#wlF dt{color:#a08c66}#wlF dd{margin:0;color:#f2e2bd}'+
 '#wlF .reihe{display:flex;gap:6px;overflow-x:auto;padding:4px 0 6px}#wlF .reihe button{flex:0 0 auto;width:74px;min-height:0;padding:3px;font-size:11px;line-height:1.15;font-weight:normal;background:#2a1d14;color:#e8d9b5}#wlF .reihe canvas{display:block;width:64px;height:80px;margin:auto}#wlF .reihe span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#wlF h3{margin:9px 0 0;font-size:13px;color:#a08c66;font-weight:normal}'+
 '#wlF button{font:bold 16px "Courier Prime","Courier New",monospace;min-height:46px;border:2px solid #6b5537;background:#2a1d14;color:#f2e2bd;cursor:pointer}#wlF button:focus-visible{outline:2px solid #f2e2bd;outline-offset:2px}#wlF .wahl{flex:0 0 auto;display:flex;gap:10px;padding:10px 14px max(12px,env(safe-area-inset-bottom));border-top:2px solid #3a2817;background:#17100b}#wlF .wahl button{flex:1;min-height:52px}#wlF .wahl .a{background:#7a2418;border-color:#c25a3c;color:#ffe9c8}#wlF .fuss{padding:0 14px;color:#a08c66;font-size:12px;background:#17100b}'+
 '#wlF:focus{outline:0}#wlF .tafel[hidden]{display:none}#wlF.film .glas{margin:auto 0}#wlF.quer{flex-direction:row}#wlF.quer .glas{flex:1 1 62%;min-width:0;display:flex;align-items:center;margin:0}#wlF.quer .tafel{flex:0 0 38%;min-width:290px;max-width:460px;border-top:0;border-left:3px solid #6b5537}#wlF.quer .zu{right:auto;left:max(6px,env(safe-area-inset-left))}#wlF.quer .wahl{padding:8px 10px max(8px,env(safe-area-inset-bottom))}#wlF.quer .wahl button{font-size:15px;padding:0 4px;min-height:48px}#wlF.quer.film .glas{flex:1 1 100%}#wlF.quer.film canvas.b{max-height:100vh;object-fit:contain}';
var offen=null;
function zeige(o){if(offen)offen.schluss(ohneWahl(offen.grund));
 return new Promise(function(ja){var grund=o.grund==='soldaten'?'soldaten':'fund',gr=o.gruppe,h=D.createElement('div'),fertig=false,sz=null,t=texter(null),L=null,cv=null,raf=0,letzt=0,frage=false,portraits=[],vorher=D.activeElement,saat=kennung(gr);
  h.id='wlF';h.className='film';h.setAttribute('role','dialog');h.setAttribute('aria-modal','true');
  if(!D.getElementById('wlFStil')){var s=D.createElement('style');s.id='wlFStil';s.textContent=CSS;D.head.appendChild(s)}
  h.innerHTML='<div class="glas"><canvas class="b"></canvas><div class="ruf" aria-live="polite"></div><button type="button" class="alle" hidden></button></div><div class="tafel" hidden></div><button type="button" class="zu">✕</button>';(o.hof||D.body).appendChild(h);
  var glas=h.querySelector('.glas'),ruf=h.querySelector('.ruf'),tafel=h.querySelector('.tafel'),alle=h.querySelector('.alle'),zu=h.querySelector('.zu');cv=h.querySelector('canvas');
  function schluss(w){if(fertig)return;fertig=true;cancelAnimationFrame(raf);root.removeEventListener('resize',format);D.removeEventListener('keydown',taste,true);h.remove();offen=null;if(F.szene===sz)F.szene=null;try{vorher&&vorher.focus&&vorher.focus({preventScroll:true})}catch(e){}ja(w)}
  offen={grund:grund,schluss:schluss};
  function quer(){return root.innerWidth>root.innerHeight*1.05}
  function format(){h.classList.toggle('quer',quer())}
  function taste(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();schluss(ohneWahl(grund))}else if(e.key==='Tab'){var B=Array.prototype.filter.call(h.querySelectorAll('button'),function(b){return b.offsetParent});var i=B.indexOf(D.activeElement);if(B.length&&(i<0||e.shiftKey&&i===0||!e.shiftKey&&i===B.length-1)){e.preventDefault();B[e.shiftKey?B.length-1:0].focus()}}}
  zu.onclick=function(){schluss(ohneWahl(grund))};D.addEventListener('keydown',taste,true);root.addEventListener('resize',format);format();
  function el(n,k,x){var e=D.createElement(n);if(k)e.className=k;if(x!=null)e.textContent=x;return e}
  function frageZeigen(){if(frage||fertig)return;frage=true;h.classList.remove('film');ruf.textContent='';tafel.hidden=false;
   var E=einschaetzung(gr),r=el('div','roll'),H=el('h2','',grund==='soldaten'?t('grund.soldaten'):t('klasse.'+gr.klasse)),sk=el('span');sk.innerHTML='☠'.repeat(E.skulls)+'<i>'+'☠'.repeat(5-E.skulls)+'</i>';sk.setAttribute('role','img');sk.setAttribute('aria-label',t('gefahr',{n:E.skulls}));H.appendChild(sk);r.appendChild(H);
   r.appendChild(el('p','witz',t('witz.'+(grund==='soldaten'?'lager':gr.klasse)+'.'+saat%3)+' '+t('gefahr.'+E.skulls)));t.warnungen(gr).forEach(function(w){r.appendChild(el('p','warn',w))});
   var dl=el('dl'),z=function(k,w){dl.appendChild(el('dt','',t('zeile.'+k)));var d=el('dd','',w);d.dataset.z=k;dl.appendChild(d)};
   z('wer',t.wer(o.orte?Object.assign({},gr,o.orte):gr));z('leute',t(E.mehr?'leutemehr':'leute',{k:E.kaempfer,n:E.alle}));if(E.wachen!=null)z('wachen',E.wachen||t('keine'));if(E.wagen){z('wagen',E.wagen);z('ochsen',E.ochsen||t('keine'))}z('ladung',t.ladung(gr,o.ladung));if(o.bande&&o.bande.length)z('wir',o.bande.length);r.appendChild(dl);
   if(sz){r.appendChild(el('h3','',t('reihe')));var R=el('div','reihe');sz.F.filter(function(f){return f.a&&f.kampf}).sort(function(a,b){return a.i-b.i}).forEach(function(f){var b=el('button');b.type='button';var pl=leinwand(128,160);b.appendChild(pl);portraits.push(function(){pl.replaceWith(sz.portrait(f,128,160))});b.appendChild(el('span','',name(gr.leute[f.i]).split(' ')[0]||'?'));b.onclick=function(){sz.ziel({f:f})};R.appendChild(b)});r.appendChild(R)}
   else r.appendChild(el('p','witz',t('fehler')));
   tafel.appendChild(r);if(grund==='soldaten')tafel.appendChild(el('div','fuss',t('hinweis.flucht')));var W=el('div','wahl');knoepfe(grund).forEach(function(w,i){var b=el('button',i?'':'a',t('knopf.'+w+'.'+grund));b.type='button';b.dataset.wahl=w;b.onclick=function(){schluss(w)};W.appendChild(b)});tafel.appendChild(W);
   h.setAttribute('aria-label',t('klasse.'+gr.klasse));h.tabIndex=-1;h.focus({preventScroll:true})}
  // Bedienung des Glases: im Film antippen = überspringen, danach antippen = nah oder ganz, wischen = schwenken
  var zug=null;function ort(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*L.w,(e.clientY-r.top)/r.height*L.h]}
  glas.onpointerdown=function(e){if(e.target===alle||!sz)return;zug={p:ort(e),c:{x:sz.cam.x,y:sz.cam.y},weit:false};try{glas.setPointerCapture(e.pointerId)}catch(x){}};
  glas.onpointermove=function(e){if(!zug||!frage)return;var p=ort(e),dx=p[0]-zug.p[0],dy=p[1]-zug.p[1];if(!zug.weit&&Math.hypot(dx,dy)<14)return;zug.weit=true;var q=sz.GR;sz.ziel({x:kl(zug.c.x-dx/q,0,WB),y:kl(zug.c.y-dy/q,0,HB)})};
  glas.onpointercancel=function(){zug=null};
  glas.onpointerup=function(e){var z=zug;zug=null;if(!z||z.weit)return;if(!frage){sz.vor();return}sz.ziel(sz.nah()?{alles:1}:sz.zuWelt(z.p[0],z.p[1]))};
  alle.onclick=function(){sz.ziel({alles:1})};
  function ohneBild(e){if(e)console.warn('WL5',e);sz=null;cancelAnimationFrame(raf);glas.hidden=true;glas.style.display='none';if(!fertig)frageZeigen()}
  Promise.all([texte(),AUS?null:lade(gr,o.platz).then(function(){return null},function(e){return e||new Error('laden')})]).then(function(A){if(fertig)return;t=texter(A[0]);zu.setAttribute('aria-label',t('zu.'+grund)||'Close');alle.textContent=t('alle');if(AUS||A[1])return ohneBild(A[1]);
   L=linse(!quer());cv.width=L.w;cv.height=L.h;try{sz=szene(o,L)}catch(e){return ohneBild(e)}
   F.szene=sz;ruf.textContent=grund==='soldaten'?t('suchen.s'):t('suchen.'+(gr.klasse==='soldaten'?'s':saat%3));ruf.appendChild(el('small','',t('tippen')));
   var c=cv.getContext('2d',{alpha:false});if(root.matchMedia&&root.matchMedia('(prefers-reduced-motion:reduce)').matches)sz.vor();
   (function takt(j){if(fertig)return;try{var vorher=sz.zeit(),dt=letzt?Math.min(.05,Math.max(0,(j-letzt)/1000)):0;letzt=j;if(j===undefined)letzt=0;if(vorher>=sz.ENDE-.002&&!frage)dt=.4;sz.bild(c,dt||0);if(sz.zeit()>=sz.ENDE)frageZeigen();if(portraits.length)portraits.shift()();alle.hidden=!sz.nah()}catch(e){return ohneBild(e)}raf=requestAnimationFrame(takt)})()}).catch(ohneBild)})}
var F={AUS:AUS,KLASSEN:KLASSEN,aufstellung:aufstellung,weg:weg,masse:function(w,h){WB=w;HB=h}/* Test: Größe der Karte */,linse:linse,stellen:stellen,einschaetzung:einschaetzung,texter:texter,knoepfe:knoepfe,ohneWahl:ohneWahl,zeige:zeige,schliessen:function(){if(offen)offen.schluss(ohneWahl(offen.grund))},szene:null};
if(typeof module!=='undefined'&&module.exports)module.exports=F;else root.AT3WEGFERNROHR=F;
})(typeof self!=='undefined'?self:this);
