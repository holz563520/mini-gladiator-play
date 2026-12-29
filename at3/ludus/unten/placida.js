// WAS DIE DATEI TUT: Placida Leftovers, Matron of the Beasts (TIERTRAINING_FAHRPLAN.md, Schritt BT4): self.L4PLACIDA. Sie bringt die Paare des Tages am Seil in die Sandgrube (tiergrube.js, BT3), hebt den Löffel,
// geht nach dem Kampf dazwischen und führt beide wieder hinauf.
// · Alles ist reine Rechnung aus der Weltuhr und den Paaren aus tiertraining.js (BT2): plan(p, nächstes) legt die Zeiten fest, szene(t) sagt, wer wo steht. Wer mitten am Tag kommt, sieht genau diesen Stand;
//   Pause und Tempo der Weltuhr gelten von selbst. Nichts im Spielstand, kein Spielzufall.
// · Zeiten (Ticks ab Holen): 0 durch das Tor, A in den linken, B in den rechten Stand · 240 Löffel hoch, Gitter auf · ab 306 der echte Kampf, Bild für Bild aus uebungsfilm.js (eigener Kampfkern), zu Ende vor dem
//   Buchen (bis); ist er länger als Platz ist, läuft er entsprechend schneller · Löffel vor die Nase, erst dem Sieger · 60 Ticks nach dem Buchen hinauf. Folgt das nächste Paar dicht, gehen sie doppelt so schnell.
// · fort() = Tiere, die gerade nicht im Käfig sind (vom Holen bis zur Rückkehr): das Beastrium zeichnet sie dann nicht. So ist kein Tier an zwei Orten.
// · Figur: placida.png und placida.json, vorgezeichnet mit dem 1.0-Zeichner (tools/bt-placida.cjs). Tiere: Streifen und Kampfbilder aus uebungsfilm.js, nach dem Kampf mit ihren Wunden. Bis sie da sind, ein Schatten.
// · Drunter und drüber: jede Figur hat ihre Fußlinie, das Seil liegt vor Hand und Hals und hinter allem, was weiter vorn steht. Beim Trennen steht sie frei zwischen den Nasen.
// · Kosten: je Bild höchstens drei Figuren und zwei Seile, Kampfbilder in Häppchen zu 6, bei Riesen 4, bei den größten Rindern 3 (höchstens zwei im Speicher), Kampfkern nur kurz vor und während eines Paars. Alles frei beim Verlassen.
// · Schnittstelle: fort(), plan(p, n), szene(t), stand(), probe({tick, tempo, paare}|null), zeit(t) für Werkzeuge. Texte sprache/unten-placida-en.json. Notausschalter ?bt4=0, ?bt=0. Werkzeug tools/bt-placida-szene.cjs.
(function(root){
'use strict';
function pk7(u){var F=self.AT3FELDFIGUR;return F?F.pfad(u):u}/* PK7a (feldfigur.js): neue Köpfe und Körper */
var D=root.document,LOC=root.location&&root.location.search||'';if(/[?&]bt4?=0(?![0-9])/.test(LOC)||!D)return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),VS=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',G=null,U=null,TX=null,P=null,PB=null,K=null;
var V=2.8,HOLEN=240,LOS=306,RP=1.15,CX=512,MITTE=333.8,TIEF=256.8,GY=440;      // V = Weltpunkte je Tick; MITTE, TIEF = Mitte der Arena in Weltpunkten (uebungsfilm.js)
var DAHEIM={x:716,y:206},O='#1a110b';
var WP=[[512,174],[512,222],[346,224],[674,224]],WA=[[512,174],[512,222],[386,226],[386,314]],WB=[[512,174],[512,222],[638,228],[638,314]],
 REIN=[[674,224],[640,234],[638,314],[632,336],[512,352]],HEIM=[[512,174],[540,206],[DAHEIM.x,DAHEIM.y]];
var RAUS={a:[[392,336],[386,314],[388,230],[512,222],[512,174]],b:[[632,336],[638,314],[636,230],[512,222],[512,174]]};

// ══════ Wege ══════
function laenge(w){var s=0;for(var i=1;i<w.length;i++)s+=Math.hypot(w[i][0]-w[i-1][0],w[i][1]-w[i-1][1]);return s}
function auf(w,s){if(s<=0)return{x:w[0][0],y:w[0][1],l:w[1][0]<w[0][0],da:s<0};for(var i=1;i<w.length;i++){var a=w[i-1],b=w[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=d||i===w.length-1){var u=d?Math.min(1,s/d):1,j=i;
   while(j<w.length-1&&Math.abs(w[j][0]-w[j-1][0])<5)j++;var dx=w[j][0]-w[j-1][0];for(;j>0&&Math.abs(dx)<5;j--)dx=w[j][0]-w[j-1][0];return{x:a[0]+(b[0]-a[0])*u,y:a[1]+(b[1]-a[1])*u,l:dx<0,ende:u>=1}}s-=d}}
function weich(u){u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)}
function mix(a,b,u){return a+(b-a)*u}

// ══════ Zeiten eines Paars ══════ n = das nächste Paar des Tages. raus = Aufbruch nach oben, weg = alle fort (absolute Ticks); f = Film (ohne ihn bleibt der Kampf stumm)
function plan(p,n,f){var luft=n?n.von-p.bis:1e9,eng=luft<315,raus=eng?p.bis+Math.min(60,luft-135):p.bis+60,o={von:p.von,los:p.von+LOS,raus:raus,eng:eng,weg:raus+(eng?125:245),tempo:1,ende:raus-64};
 if(f){var platz=o.ende-o.los,d=f.erg.zeit*20;o.tempo=Math.max(1,d/platz);var rest=Math.max(0,platz-d);o.los+=Math.min(40,rest);o.ende=o.los+d/o.tempo}return o}

// ══════ Stand des Tages ══════
var PROBE=null,FILM=null,T=0,TZ=0;      // FILM = {k, d (Antwort auf start), nach, haeppchen}
function spielKern(){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();return k&&k.tiertraining?k:null}
function zustand(){if(PROBE)return PROBE;var k=spielKern(),Z=k&&k.zustand,b=Z&&Z.tiertraining||DATEN;return{tick:Z?Z.tick|0:0,tempo:Z&&Z.tempo!=null?+Z.tempo:1,paare:b&&b.paare||[],tiere:b&&b.tiere||[]}}
var DATEN=null;
function paare(Z){return Z.paare.filter(function(p){return p.von!=null}).slice().sort(function(a,b){return a.von-b.von})}
function wirklich(L,i){for(var j=i+1;j<L.length;j++)if(!L[j].aus)return L[j];return null}
function schluessel(p){return p.von+':'+p.a+':'+p.b}
function filmVon(p){return FILM&&FILM.k===schluessel(p)?FILM:null}
function fort(){var Z=zustand(),t=K?T:Z.tick,o={};paare(Z).forEach(function(p,i,L){if(p.aus||t<p.von)return;var q=plan(p,wirklich(L,i));if(t<q.weg){o[p.a]=1;o[p.b]=1}});return o}

// ══════ Wo steht wer? ══════ {pl:{x,y,h,i,l}|null, tiere:[{x,y,l,art,i,seil}], tor:{a,b}, p, wer}
function kampfOrt(f,i,k){var S=f.d.spur,j=i*6+k*3;return{x:S[j]-MITTE+CX,y:S[j+1]-TIEF+GY,l:S[j+2]<0}}
function kampf(f,i){var A=kampfOrt(f,i,0),B=kampfOrt(f,i,1),d=Math.hypot(A.x-B.x,A.y-B.y),w=Math.max(0,Math.min(1,(160-d)/40)),M=[A,B].map(function(q,k){var y=Math.max(392,Math.min(496,q.y)),r=(y-424)/116,b=250*Math.sqrt(1-r*r)-f.d.tiere[k].halb*.8-8;return[Math.max(CX-b,Math.min(CX+b,q.x))-q.x,y-q.y]});
 [0,1].forEach(function(z){var m=Math.abs(M[0][z])>Math.abs(M[1][z])?M[0][z]:M[1][z],n=z?'y':'x';A[n]+=mix(M[0][z],m,w);B[n]+=mix(M[1][z],m,w)});return[A,B]}
function schritt(s){return Math.floor(s/6)}
function nasen(f,k){var q=f&&(f.nach||f.d);return q?q.tiere[k].nase[8]:[30,-18]}
function halb(f,k){return f?f.d.tiere[k].halb:32}
function gehen(q,s,art){return{x:q.x,y:q.y,l:q.l,art:art||'geh',i:schritt(s)&7}}
function paarSzene(p,n,t){var f=filmVon(p),q=plan(p,n,f&&f.d),e=t-p.von,o={p:p,q:q,tor:{a:0,b:0},tiere:[],seil:[0,0],gewinner:-1},s,A,B,pl;
 var start=f?kampf(f,0):[{x:358,y:GY,l:false},{x:666,y:GY,l:true}];
 // 1 · Hin: sie geht nach links, A in seinen Stand, dann nach rechts, B hinterher
 var h1=(48+166)/V,weiter=88,b0=weiter+(166+45)/V;
 if(e<HOLEN+22){s=e<h1?e*V:e<weiter?214:214+(e-weiter)*V;pl=auf(WP,s);o.pl=e<h1||e>=weiter&&s<laenge(WP)?gehen(pl,s):{x:pl.x,y:pl.y,l:e<weiter?false:true,h:'stehen',i:0};if(e>=HOLEN-4)o.pl={x:674,y:224,l:true,h:'signal',i:e<HOLEN+2?0:1}}
 var za=Math.max(40,halb(f,0)+14),zb=za+Math.max(38,halb(f,0)+halb(f,1)+8),sa=e*V-za,sb=e<b0?Math.min(48,e*V-zb):48+(e-b0)*V,la=laenge(WA),lb=laenge(WB);
 if(e<HOLEN+12){A=auf(WA,Math.min(sa,la));B=auf(WB,Math.min(sb,lb));o.tiere=[sa<la?gehen(A,sa):{x:A.x,y:A.y,l:false,art:'steh'},sb<lb&&!(e<b0&&sb>=48)?gehen(B,sb):{x:B.x,y:B.y,l:sb>=lb||e<b0,art:'steh'}];if(e<b0)o.tiere[1].l=true;
  if(sa>=lb)o.tiere[0].l=false;o.tiere[0].blass=Math.min(1,sa/14);o.tiere[1].blass=Math.min(1,sb/14);o.seil=[sa>0&&sa<204?1:0,sb>0&&sb<204?1:0]}
 // 2 · Gitter auf, beide auf ihren Platz, sie geht durch den rechten Stand in den Ring
 o.tor.a=weich((e-HOLEN-4)/14)*(1-weich((e-HOLEN-60)/14));o.tor.b=weich((e-HOLEN-4)/14)*(1-weich((e-HOLEN-92)/14));
 if(e>=HOLEN+12&&t<q.los){[[386,392,0],[638,632,1]].forEach(function(z){var S=start[z[2]],w=[[z[0],314],[z[1],336],[S.x,S.y]],l=laenge(w),v=Math.max(V,l/(LOS-HOLEN-14)),x=(e-HOLEN-12)*v,r=auf(w,Math.min(x,l));o.tiere[z[2]]=x<l?{x:r.x,y:r.y,l:z[2]===1,art:'geh',i:schritt(x)&7}:{x:S.x,y:S.y,l:S.l,art:'steh'}})}
 if(e>=HOLEN+22){s=(e-HOLEN-22)*V;var r0=auf(REIN,s);o.pl=s<laenge(REIN)?gehen(r0,s):{x:512,y:352,l:false,h:'stehen',i:'ruhe'}}
 if(t<q.los)return o;
 // 3 · Der echte Kampf
 var E=f?kampf(f,f.d.n-1):start,mx=(E[0].x+E[1].x)/2,my=(E[0].y+E[1].y)/2,links=E[0].x<=E[1].x?0:1,rechts=1-links,sieg=f&&f.d.erg.sieger>=0?f.d.erg.sieger:links;
 if(t<q.ende){var i=f?Math.min(f.d.n-1,Math.floor((t-q.los)/20*f.d.fps*q.tempo)):0,Q=f?bildDa(f,i):null;E=f?kampf(f,Q?Q.i:i):start;o.film=i;
  o.tiere=[0,1].map(function(k){return{x:E[k].x,y:E[k].y,l:E[k].l,art:Q?'film':'steh',Q:Q}});if(E[0].x>E[1].x)o.tiere.forEach(function(z){z.r=1});
  var fr=f?q.ende-t:1e9,hx=Math.max(400,Math.min(624,mx)),hy=Math.min(my-22,380);if(fr<46){s=(46-fr)/40;var ge=Math.hypot(hx-512,hy-352);o.pl=s<1&&ge>4?{x:mix(512,hx,s),y:mix(352,hy,s),l:hx<512,h:'geh',i:schritt(s*ge)&7}:{x:hx,y:hy,l:sieg===links,h:'signal',i:0}}
  if(o.pl.i==='ruhe')o.pl.l=mx<512;return o}
 // 4 · Dazwischen: beide weichen zurück, der Löffel steht vor der Nase, erst beim Sieger
 var w=t-q.ende,na=[nasen(f,0),nasen(f,1)],gap=39,weit=[gap+na[0][0],gap+na[1][0]],m=Math.max(CX-205+weit[links]+halb(f,links)*.8,Math.min(CX+205-weit[rechts]-halb(f,rechts)*.8,mx)),y=Math.max(404,Math.min(470,my)),
  Z=[];Z[links]={x:m-weit[links],y:y,l:false};Z[rechts]={x:m+weit[rechts],y:y,l:true};
 var liegt=f&&f.nach&&f.nach.liegt||[0,0],ruht=q.raus-14-t>30&&w>62,dran=w<36?sieg:1-sieg;
 o.tiere=[0,1].map(function(k){var ab=liegt[k]?6:2,u=(w-ab)/(24-ab),l=Z[k].l;if(u<0)return{x:E[k].x,y:E[k].y,l:E[k].l,art:liegt[k]?'lieg':'steh'};if(u<1)return{x:mix(E[k].x,Z[k].x,u),y:mix(E[k].y,Z[k].y,u),l:l,art:'geh',i:7-(schritt(u*Math.hypot(E[k].x-Z[k].x,E[k].y-Z[k].y))&7)};return{x:Z[k].x,y:y,l:l,art:ruht?'lieg':'steh'}});
 var ph=y+Math.max(-14,Math.min(14,na[dran][1]+15.7)),hx2=Math.max(400,Math.min(624,(E[0].x+E[1].x)/2)),hy2=Math.min((E[0].y+E[1].y)/2-22,380),vor=Math.abs(m-hx2)+Math.abs(ph-hy2);
 if(w<24)o.pl={x:mix(hx2,m,weich(w/24)),y:mix(hy2,ph,weich(w/24)),l:sieg===links,h:w<8?'signal':'geh',i:w<8?0:schritt(vor*weich(w/24))&7};
 else o.pl={x:m,y:ph,l:dran===links,h:'loeffel',i:w<28?0:w<36?1+(Math.floor(w)&1)*(w<34?1:2):w<40?0:w<50?1+(Math.floor(w)&1)*2:1,dran:dran};
 if(w>=52)o.pl={x:m,y:mix(ph,y+1,Math.min(1,(w-52)/9)),l:sieg!==links,h:'stehen',i:'ruhe'};o.nase=dran;o.gewinner=f?f.d.erg.sieger:-1;
 if(t>=q.raus-14)o.seil=[1,1];if(t<q.raus)return o;
 // 5 · Zurück: durch das nähere Wartegitter hinaus, eins hinter dem anderen, durchs Tor
 var c=t-q.raus,v=V*(q.eng?2:1),g=m>=CX?'b':'a',WR=RAUS[g],L1=laenge(WR)+Math.hypot(m-WR[0][0],y+1-WR[0][1]),rp=L1-c*v;o.tor[g]=weich(c/(q.eng?8:14));o.seil=[0,0];
 if(rp>0){pl=auf([[m,y+1]].concat(WR),c*v);o.pl=gehen(pl,c*v)}else o.pl=null;
 var erst=g==='b'?rechts:links,zweit=1-erst;[[erst,16+halb(f,erst)],[zweit,24+halb(f,erst)*2+halb(f,zweit)]].forEach(function(a){var k=a[0],W=[[Z[k].x,y]].concat(k===erst?WR:[[m,y-6]].concat(WR)),L=laenge(W),rest=Math.min(L,Math.max(rp+a[1],L-c*v*1.2)),s=L-rest,r=auf(W,s);
  if(rest<=0){o.tiere[k]=null;return}o.tiere[k]=s>.5?gehen(r,s):{x:r.x,y:r.y,l:Z[k].l,art:'steh'};o.tiere[k].blass=Math.min(1,rest/14);o.seil[k]=rp>0?1:0});return o}
function szene(t){var Z=zustand(),L=paare(Z),i,p,n,q,leer={pl:null,tiere:[],tor:{a:0,b:0},seil:[0,0]},l=laenge(HEIM)/V,ab=null;
 for(i=0;i<L.length;i++){p=L[i];q=p.aus?{weg:p.von+40}:plan(p,wirklich(L,i));if(t>=p.von&&t<q.weg){if(p.aus)return leer;var o=paarSzene(p,wirklich(L,i),t);return o}if(t<p.von){n=p;break}ab=q.weg}
 // Kein Paar unten: sie steht am Löffelregal, kommt nach dem letzten zurück und geht rechtzeitig zum nächsten hinauf
 var her=ab==null?1e9:t-ab-45,hin=n?n.von-12-l-t:1e9;leer.wer='frei';if(her<0||hin<-l||ab!=null&&n&&n.von-12-l<ab+45+l)return leer;
 if(her<l){leer.pl=gehen(auf(HEIM,her*V),her*V);return leer}if(hin<0){var w=HEIM.slice().reverse();leer.pl=gehen(auf(w,-hin*V),-hin*V);return leer}
 leer.pl={x:DAHEIM.x,y:DAHEIM.y,l:true,h:'stehen',i:'ruhe'};return leer}

// ══════ Kampfkern: Streifen und Kampfbilder ══════
var WK=null,WARTE={},NR=0,M={bilder:0,fehler:'',ms:0};
function kernAn(){if(WK||typeof root.Worker!=='function')return WK;var a=[],bereit=false,w=new root.Worker(BASIS+'../../kampfkern.js?v='+VS+(LOC?'&'+LOC.slice(1):''));
 w.onmessage=function(e){var d=e.data||{};if(d.bereit!==undefined&&!d.nr){bereit=true;a.splice(0).forEach(function(x){w.postMessage(x)});return}var q=WARTE[d.nr];if(!q){(d.ergebnis&&d.ergebnis.bilder||[]).forEach(zu);return}delete WARTE[d.nr];if(d.fehler){M.fehler=d.fehler;q(null)}else q(d.ergebnis)};
 w.onerror=function(e){if(e&&e.preventDefault)e.preventDefault();M.fehler='worker '+(e&&e.message||'')};
 WK={w:w,sende:function(x){if(bereit)w.postMessage(x);else a.push(x)}};return WK}
function kernAus(){if(WK){WK.w.terminate();WK=null}WARTE={}}
function zu(b){if(b&&b.close)b.close()}
function frage(w,fn){var k=kernAn(),n=++NR;if(!k)return;WARTE[n]=function(r){fn(r)};k.sende({art:'uebungsfilm',nr:n,wunsch:w})}
function filmFrei(){if(!FILM)return;var f=FILM;FILM=null;[f.d,f.nach].concat(f.h).forEach(function(x){if(x)x.bilder.forEach(zu)})}
function filmAn(p){var k=schluessel(p);if(FILM&&FILM.k===k||HOLT===k||!p.auftrag||FEHL===k)return;filmFrei();HOLT=k;frage({tun:'start',auftrag:p.auftrag,rp:RP},function(r){if(HOLT===k)HOLT='';if(!r){FEHL=k;return}if(!K){r.bilder.forEach(zu);return}filmFrei();FILM={k:k,d:r,nach:null,h:[],laeuft:false};K.neuZeichnen()})}
var HOLT='',FEHL='';
// Das jüngste fertige Bild bis i: {b, j, i} oder null
function bildDa(f,i){var best=null;f.h.forEach(function(h){h.i.forEach(function(x,j){if(x<=i&&(!best||x>best.i))best={h:h,j:j,i:x}})});return best&&i-best.i<40?best:null}
function vorladen(f,i,schritt){if(f.laeuft||f.nach)return;var hoch=-1;if(f.h.length&&f.h[0].i[0]>i){f.h.forEach(function(h){h.bilder.forEach(zu)});f.h=[]}f.h=f.h.filter(function(h){var l=h.i[h.i.length-1];if(l<i-schritt*2&&f.h.length>1){h.bilder.forEach(zu);return false}hoch=Math.max(hoch,l);return true});
 var ab=hoch<0?i:Math.max(i,hoch+schritt),MAX=f.d.cw*f.d.ch>20000?3:f.d.cw*f.d.ch>13000?4:6;if(hoch>=f.d.n-1||f.h.length>=2&&hoch>i+schritt*Math.min(3,MAX-1))return;if(f.h.length>=2){f.h.shift().bilder.forEach(zu)}
 var L=[];for(var x=ab;L.length<MAX&&x<f.d.n-1;x+=schritt)L.push(x);if(L.length<MAX)L.push(f.d.n-1);f.laeuft=true;frage({tun:'bilder',i:L},function(r){f.laeuft=false;if(!r)return;if(FILM!==f){r.bilder.forEach(zu);return}f.h.push(r);M.bilder+=L.length})}
function nachladen(f){if(f.nach||f.laeuft)return;f.laeuft=true;frage({tun:'nachher'},function(r){f.laeuft=false;if(!r)return;if(FILM!==f){r.bilder.forEach(zu);return}f.nach=r;f.h.forEach(function(h){h.bilder.forEach(zu)});f.h=[];f.d.bilder.forEach(zu);f.d.bilder=[]})}
function besorgen(){var Z=zustand(),L=paare(Z),aktiv=null,bald=false;L.forEach(function(p,i){if(p.aus)return;var q=plan(p,wirklich(L,i));if(T>=p.von&&T<q.weg)aktiv=p;else if(T<p.von&&p.von-T<400)bald=true});
 if(!aktiv){filmFrei();if(bald)kernAn();else if(WK&&!HOLT)kernAus();return}
 filmAn(aktiv);var f=filmVon(aktiv);if(!f)return;var q=plan(aktiv,wirklich(L,L.indexOf(aktiv)),f.d);
 if(T<q.ende){var i=Math.max(0,Math.floor((T-q.los)/20*f.d.fps*q.tempo));if(T>q.los-60)vorladen(f,i,Math.max(1,Math.round(q.tempo*(Z.tempo||1))))}else nachladen(f)}

// ══════ Malen ══════
var FIG={},S=null,ZEIT=0;
function plMalen(g){var z=S&&S.pl;if(!z||!PB||!P)return;var h=P.halt[z.h==='geh'||z.art==='geh'?'gehen':z.h],i=z.i==='ruhe'?RUHE[Math.floor(ZEIT*1.2)%RUHE.length]:z.i%h.n,x=Math.round(z.x),y=Math.round(z.y);if(z.l)g.transform(-1,0,0,1,2*x,0);
 g.drawImage(PB,(h.x+i*h.cw)*P.rp,h.y*P.rp,h.cw*P.rp,h.ch*P.rp,x-h.ax,y-h.ay,h.cw,h.ch)}
var RUHE=[0,1,0,1,0,2,2,2,0,1,3,0,1,0,1,3];
// Der Kern stellt nur Lage und Größe zurück, nicht Deckkraft und Farben
function rein(f){return function(g){g.save();try{f(g)}finally{g.restore()}}}
function tierMalen(g,k){var z=S&&S.tiere[k];if(!z||z.blass<=0)return;var f=S.p&&filmVon(S.p),x=Math.round(z.x),y=Math.round(z.y);if(z.blass!=null&&z.blass<1)g.globalAlpha=Math.max(0,z.blass);
 if(!f){g.fillStyle='#2a2018';g.fillRect(x-20,y-22,40,14);g.fillRect(x-16,y-10,5,10);g.fillRect(x+10,y-10,5,10);g.fillRect(z.l?x-28:x+16,y-27,12,11);return}      // Ersatz, bis der Kampfkern gezeichnet hat
 var d=f.d,cw=Math.round(d.cw*RP),hz=z.art==='film'?d.ch:d.sh,ch=Math.round(hz*RP),b,i;if(z.art==='film'){b=z.Q.h.bilder[k];i=z.Q.j}else{var q=f.nach||f.d;b=q.bilder[k];i=z.art==='geh'?z.i&7:z.art==='lieg'?9:8;if(z.l)g.transform(-1,0,0,1,2*x,0)}
 if(b)g.drawImage(b,i*cw,0,cw,ch,x-d.cw/2,y-(hz-d.fuss),d.cw,hz)}
// Seil: von ihrer hinteren Hand zum Hals, dort eine Schlinge. Lage je Bild aus den Maßen beider Streifen
function seilOrt(k){var z=S&&S.tiere[k],p=S&&S.pl,f=S&&S.p&&filmVon(S.p);if(!z||!p||!P||!S.seil[k])return null;var h=P.halt[p.h==='geh'||p.art==='geh'?'gehen':p.h],ha=h.hand[p.i==='ruhe'?RUHE[Math.floor(ZEIT*1.2)%RUHE.length]:p.i%h.n],q=f&&(f.nach||f.d),n=q?q.tiere[k].hals[z.art==='geh'?z.i&7:z.art==='lieg'?9:8]:[20,-22,-12],s=z.l?-1:1;
 return{hx:Math.round(p.x)+(p.l?-ha[0]:ha[0]),hy:Math.round(p.y)+ha[1],nx:Math.round(z.x)+s*n[0],o:Math.round(z.y)+n[1],u:Math.round(z.y)+n[2],s:s}}
// Steht sie schon hinter dem Wartegitter und das Tier noch davor, läuft das Seil unter dem Torbalken durch: ein Stück hinter dem Tor (fy TORY − 1), eins davor
var TORY=324;
function knick(k){var z=S.tiere[k],p=S.pl,q=seilOrt(k);if(!q||!(p.y<TORY&&z.y>TORY))return null;var m=z.x<CX&&p.x<CX?386:638,u=(TORY-p.y)/(z.y-p.y);return{x:Math.max(m-42,Math.min(m+42,mix(q.hx,q.nx,u))),y:Math.max(292,Math.min(316,mix(q.hy,(q.o+q.u)/2,u)))}}
function linie(g,a,b,w,c,hang){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(a.x,a.y);if(hang){var l=Math.hypot(a.x-b.x,a.y-b.y);g.quadraticCurveTo((a.x+b.x)/2,Math.min((a.y+b.y)/2+Math.min(16,5+l*.09),Math.max(a.y,b.y)+14),b.x,b.y)}else g.lineTo(b.x,b.y);g.stroke()}
function seilMalen(g,k,hinten){var q=seilOrt(k);if(!q)return;var kn=knick(k),ha={x:q.hx,y:q.hy},n={x:q.nx+q.s,y:mix(q.o,q.u,.5)};if(hinten&&!kn)return;if(S.tiere[k].blass<1)g.globalAlpha=Math.max(0,S.tiere[k].blass);g.lineCap='round';
 if(!hinten){[[3,O],[1.7,'#c8ad74']].forEach(function(f){g.strokeStyle=f[1];g.lineWidth=f[0];g.beginPath();g.moveTo(q.nx-q.s,q.o+1.6);g.quadraticCurveTo(q.nx+q.s*2.6,(q.o+q.u)/2,q.nx-q.s*.4,q.u-1.2);g.stroke()})}
 var a=hinten||!kn?ha:kn,b=hinten?kn:n;linie(g,a,b,2.2,O,!kn);linie(g,a,b,1.1,'#d8bf86',!kn);if(a===ha){g.fillStyle='#c8ad74';g.fillRect(q.hx-1,q.hy-1.5,2.4,3)}}
function setze(id,z,fy){var f=FIG[id];if(!z){f.x=-400;f.y=f.fy=-400;return}f.x=Math.round(z.x);f.y=Math.round(z.y);f.fy=fy}
function takt(dt){if(!K||!P)return;ZEIT+=dt;var Z=zustand(),r=20*(Z.tempo||0);if(PROBE)T=Z.tick;else{T+=dt*r;if(!(Math.abs(T-Z.tick)<=r*.7+10))T=Z.tick;if(!r)T=Z.tick}
 if((TZ-=dt)<=0){TZ=.1;besorgen()}var alt=S;S=szene(T);
 setze('pl',S.pl,S.pl?S.pl.y:0);[0,1].forEach(function(k){var z=S.tiere[k],n=k?'b':'a';setze(n,z,z?z.y+(k?.01:0):0);var s=z&&S.pl&&S.seil[k];FIG['s'+n].x=s?Math.round((z.x+S.pl.x)/2):-400;FIG['s'+n].y=s?z.y:-400;FIG['s'+n].fy=s?Math.max(z.y,S.pl.y)+.05+k*.01:-400;var h=s&&knick(k);FIG['h'+n].x=h?FIG['s'+n].x:-400;FIG['h'+n].y=h?TORY:-400;FIG['h'+n].fy=h?TORY-.3+k*.1:-400;
  if(GITTER[n]!==S.tor[n]){GITTER[n]=S.tor[n];G.gitter(n,S.tor[n])}});
 if(BLASE&&(T<BLASE[0]||T>BLASE[1])){BLASE=null;K.zeige(null)}reden(alt)}
var GITTER={a:0,b:0};

// ══════ Reden ══════
var GESAGT={},LETZT='';
function satz(k){var a=TX[k];if(!Array.isArray(a))return a||'';var i=Math.floor(Math.random()*a.length);if(a[i]===LETZT&&a.length>1)i=(i+1)%a.length;return LETZT=a[i]}      // nur fürs Bild, kein Spielzufall
function sage(k,o){if(!S||!S.pl||!K.zeige)return;var t=fuell(satz(k),o||{});K.zeige(null);K.zeige({x:S.pl.x,y:S.pl.y-58},t);BLASE=[T-1,T+66*Math.max(1,zustand().tempo||1)]}      // eine Blase, sie geht mit der Weltuhr
var BLASE=null;
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(a,k){return o[k]!=null?o[k]:a})}
function namen(p){return{a:p.namen&&p.namen[0]||TX.jemand,b:p.namen&&p.namen[1]||TX.jemand}}
function reden(){var p=S.p;if(!p||S.wer==='frei')return;var k=schluessel(p),e=T-p.von,w=T-S.q.ende,was=e>14&&e<60?'holen':w>=0&&w<16?'trennen':w>=60&&w<90&&filmVon(p)?(S.gewinner<0?'remis':'sieger'):T>=S.q.raus&&T<S.q.raus+20?'heim':'';
 if(!was||GESAGT[k]===was)return;GESAGT={};GESAGT[k]=was;var n=namen(p),i=S.gewinner;sage(was,{name:i<0?'':i?n.b:n.a,verlierer:i<0?'':i?n.a:n.b,a:n.a,b:n.b})}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function kartEl(){return D.querySelector('#ludus4 .l4u .l4karte')}
function zeigen(id,h){var k=kartEl();if(!k)return;k.className='l4karte';k.innerHTML='<button class="l4zu" aria-label="Close">×</button>'+h;k.hidden=false;k.dataset.id=id}
function lage(){if(!S||!S.p)return 'lage.frei';var t=T;return t<S.q.los?'lage.holen':t<S.q.ende?'lage.kampf':t<S.q.raus?'lage.trennen':'lage.heim'}
function karte(){var Z=zustand(),l=lage(),n=S.p?namen(S.p):{},grund=(Z.tiere||[]).some(function(t){return t.grund==='nomate'})?'keinPartner':(Z.tiere||[]).some(function(t){return t.grund==='rest'})?'erholung':'plaudern';
 zeigen('bt4-placida','<b>'+esc(TX.name)+'</b> <span class="leise">'+esc(TX.titel)+'</span><br><span class="leise">'+esc(TX.kurz)+'</span><p>“'+esc(ERST?satz(S.p?'plaudern':Math.random()<.5?grund:'plaudern'):TX.vorstellung)+'”</p>'+esc(fuell(TX[l],n))+(ERST?'':'<br><span class="leise">'+esc(TX.geschichte)+'</span>'));ERST=1}
var ERST=0;
function tierKarte(k){if(!S||!S.p)return;var n=namen(S.p);zeigen('bt4-tier','<b>'+esc(k?n.b:n.a)+'</b><br>'+esc(fuell(TX[lage()],n)))}

// ══════ Anmelden ══════
function an(Kk){K=Kk;S=null;FIG={};GITTER={a:0,b:0};GESAGT={};BLASE=null;T=zustand().tick;TZ=0;ZEIT=0;
 function fig(id,o){FIG[id]=K.figur(Object.assign({id:'bt4-'+id,x:-400,y:-400,fy:-400},o))}
 fig('pl',{bw:54,bh:76,tw:24,th:52,name:TX.name,male:rein(plMalen),tippen:karte});
 ['a','b'].forEach(function(n,k){fig(n,{bw:95,bh:150,tw:60,th:46,male:rein(function(g){tierMalen(g,k)}),tippen:function(){tierKarte(k)}});fig('s'+n,{bw:210,bh:150,male:rein(function(g){seilMalen(g,k,false)})});fig('h'+n,{bw:210,bh:150,male:rein(function(g){seilMalen(g,k,true)})})});
 var k=spielKern();if(k&&!PROBE)Promise.resolve(k.tiertraining()).then(function(d){DATEN=d},function(){});U.takt(takt);takt(0)}
function frei(){K=null;S=null;FIG={};kernAus();filmFrei();HOLT=FEHL='';}
var Q=VS?'?v='+VS:'';
function bildHolen(){if(PB)return;var i=new root.Image();i.onload=function(){PB=i;if(K)K.neuZeichnen()};i.src=pk7(BASIS+'placida.png'+Q)}
root.addEventListener('at3:tiertraining',function(e){DATEN=e.detail||null});
root.addEventListener('ludus4u:zu',function(){if(K)frei()});root.addEventListener('ludus4u:auf',function(e){if(K&&e.detail&&e.detail.id!=='tiergrube')frei()});
function json(u){return root.fetch(pk7(u+Q)).then(function(r){if(!r.ok)throw new Error(u+' '+r.status);return r.json()})}
root.L4PLACIDA={plan:plan,szene:szene,fort:fort,mess:M,V:V,LOS:LOS,
 stand:function(){return{t:T,s:S,film:FILM&&{n:FILM.d.n,erg:FILM.d.erg,nach:!!FILM.nach,h:FILM.h.map(function(h){return h.i})},seile:[seilOrt(0),seilOrt(1)],kern:!!WK}},film:function(){return FILM},text:function(k){return TX[k]},
 zeit:function(t){if(PROBE)PROBE.tick=t;takt(0)},probe:function(o){PROBE=o?Object.assign({tick:0,tempo:0,paare:[],tiere:[]},o):null;return PROBE},
 speicher:function(){var b=PB?PB.width*PB.height*4:0;if(FILM)[FILM.d,FILM.nach].concat(FILM.h).forEach(function(x){if(x)x.bilder.forEach(function(q){b+=q.width*q.height*4})});return b},
 bereit:Promise.all([json(BASIS+'../../sprache/unten-placida-en.json'),json(BASIS+'placida.json'),root.L4TIERGRUBE&&root.L4TIERGRUBE.bereit]).then(function(r){TX=r[0];P=r[1];G=root.L4TIERGRUBE;U=root.L4U;if(!G)return;bildHolen();G.anmelden('placida',an)}).catch(function(e){if(root.console)console.warn('BT4:',e)})};
})(typeof self!=='undefined'?self:this);
