// WAS DIE DATEI TUT: Die Fans sind da (AT3 Schritt TH9, TOTENHALLE_FAHRPLAN.md): self.L4TOTFANS. Macht aus der Tagesrechnung von TH8 (totenfans.js gaeste()) echte Figuren und ändert daran nichts.
// 1) Reine Rechnung (auch Node): ankunft() verteilt die Besucher eines Tages auf 7 bis 19 Uhr, route() baut Wege aus getrennten Spuren (hin, zurück, Standlinie vor den Gräbern), BUEHNE() lässt sie
//    kommen, sich anstellen, knien, weinen, Münzen werfen und gehen. Niemand läuft durch Gräber oder durch andere: Vor jedem Losgehen wird der ganze Weg gegen alle anderen vorausgerechnet
//    (frei(), wie kunden.js wegFrei); alle gehen gleich schnell, also bleibt ein freier Weg frei. Ist etwas im Weg, wartet er am Grab bzw. draußen. Darum gibt es auch keine Sackgassen.
// 2) Unten: höchstens MAXU Figuren zugleich, zwei vorn am Grab, dahinter die Schlange. Die Münzen in der Schale (ohne Schale: im Dreck) wachsen mit jedem Wurf bis zu dem Betrag, den der Weltkern
//    heute gebucht hat. Antippen: Name, Heimatort, Spruch, und der Geist antwortet. Ab und zu streiten zwei. Höchstens zwei Blasen zugleich (TH4 und TH7 schweigen, solange hier geredet wird: redet()).
//    Abends (ab 19.30 Uhr) geht der Totengräber mit dem Beutel herum und leert die Schalen wirklich (vorhandener Befehl totenSchale über AT3TOTENFANS.leere, zählt zum selben Tag).
// 3) Oben: dieselben Leute kommen in Gruppen zu zwei bis drei durchs Tor zur Halle und später wieder heraus, höchstens MAXO. abend() sagt npc.js, wann der Totengräber unten ist und wann er mit Beutel kommt.
// Figuren: echte 1.0-Figuren (Regel 22, KK.ludusbild), zwölf Streifen für alle, je zwölf Bilder in einer Zeile; nach links gespiegelt. Kopfbedeckung und Knien einmal vorgezeichnet.
// Kosten: je Figur ein drawImage je Bild; Wege werden höchstens viermal je Sekunde geprüft. Ohne Besucher läuft nichts. Nichts im Spielstand, kein Spielzufall.
// Texte sprache/totenhalle-fans-en.json. Notausschalter ?th9=0 (auch ?th=0; ohne TH8 kommt niemand). Werkzeug tools/th-fans.cjs, Test tests/at3-th9.cjs.
(function(root){
'use strict';
var D=root.document,KNOTEN=typeof module!=='undefined'&&module.exports,Q=!KNOTEN&&root.location&&root.location.search||'';
if(!KNOTEN&&/[?&](th|th1|th9)=0(?![0-9])/.test(Q))return;
var TAG=12000,STUNDE=500,TPS=20,V=44,RX=17,RY=9,MAXU=16,MAXO=6,VORN=2,PLAETZE=7,ABEND=19.5*STUNDE,ABENDE=22.5*STUNDE;

// ══════ 1) Rechnung ══════
function hash(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);return(h^h>>>13)>>>0}
function pfad(P){var p={pt:P,l:[0],len:0};for(var i=1;i<P.length;i++){p.len+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);p.l.push(p.len)}return p}
function auf(p,d){var P=p.pt,n=P.length-1,i=1;if(d>=p.len||!n)return{x:P[n][0],y:P[n][1],dx:0};if(d<=0)return{x:P[0][0],y:P[0][1],dx:P[1][0]-P[0][0]};
 while(p.l[i]<d)i++;var u=(d-p.l[i-1])/(p.l[i]-p.l[i-1]||1);return{x:P[i-1][0]+(P[i][0]-P[i-1][0])*u,y:P[i-1][1]+(P[i][1]-P[i-1][1])*u,dx:P[i][0]-P[i-1][0]}}
// Wo ist a in t Sekunden? null = dann schon fort (Weg endet draußen)
function wo(a,t){if(!a.pf)return a;var d=a.d+V*t;return a.raus&&d>=a.pf.len?null:auf(a.pf,d)}
function rest(a){return a.pf?(a.pf.len-a.d)/V:0}
function stoss(a,b,m){var x=(a.x-b.x)/(RX+(m||0)),y=(a.y-b.y)/(RY+(m||0)/2);return x*x+y*y<1}      // m = Zuschlag beim Vorausrechnen
// Ist der ganze Weg p frei, wenn er jetzt losgeht? Auch nachdem er angekommen ist, bis der letzte andere steht.
function frei(p,raus,andere){var T=p.len/V,A=[],i,t;for(i=0;i<andere.length;i++){A.push(andere[i]);T=Math.max(T,rest(andere[i]))}var me={pf:p,d:0,raus:raus};
 for(t=0;t<=T+.15;t+=.12){var q=wo(me,t);if(!q)return true;for(i=0;i<A.length;i++){var z=wo(A[i],t);if(z&&stoss(q,z,1.2))return false}}return true}

// Lage: Räume und Gräber wie totenhalle.js (RAEUME, stelle). Spuren je Gang: ST Standlinie, HIN, ZUR (Abstand 10, mehr als RY); Treppe und Bogen ebenso getrennt, so weit Platz ist.
var RAUM={k1:[16,4],k2:[31,4],k3:[1,14.5],k4:[16,14.5],k5:[31,14.5]},F=32,BOGEN=66,T_HIN=178,T_ZUR=157,T_Y=84,QUER=273;
function platz(nr){return{etage:Math.floor(nr/60),kammer:Math.floor(nr%60/12),platz:nr%12}}
// Ort vor einem Grab: i = 0, 1 vorn (links und rechts vom Namen), ab 2 die Schlange nach der Seite, auf der mehr Platz ist
function stand(nr,i,gx){var p=platz(nr),k=p.kammer,r=RAUM['k'+(k+1)],x0=r[0]*F,y0=r[1]*F,h=p.platz<6,s=p.platz%6<3?1:-1,x=i<VORN?gx+((i===0)===(s>0)?-27:25):gx+(s>0?25:-27)+s*20*(i-1);
 if(x<x0+46||x>x0+430)return null;return{nr:nr,i:i,x:Math.round(x),y:y0+(h?64:155),gx:gx,h:h,k:k,z:k<2?0:1,hin:y0+(h?76:165),zur:y0+(h?88:175),cx:k===2?BOGEN:x0+24,g0:y0+165,g1:y0+175}}
// Weg zwischen zwei Orten (null = Treppe). Nach rechts geht es auf der Spur HIN, nach links auf ZUR.
function route(a,b){var P=[],x,y;function zu(nx,ny){if(nx!==x||ny!==y){P.push([nx,ny]);x=nx;y=ny}}
 if(!a)zu(T_HIN,T_Y);else zu(a.x,a.y);
 if(a&&b&&a.k===b.k&&a.h===b.h){if(Math.abs(a.x-b.x)<21&&a.y===b.y)zu(b.x,b.y);else{var l=b.x>a.x?a.hin:a.zur;zu(a.x,l);zu(b.x,l);zu(b.x,b.y)}return pfad(P)}
 if(a&&a.h){zu(a.x,a.zur);zu(a.cx,a.zur)}
 var za=a?a.z:0,zb=b?b.z:0,h0=RAUM.k1[1]*F+165,h1=RAUM.k1[1]*F+175,ziel=b?b.h?b.cx:b.x:T_ZUR;
 if(za===zb){var s=ziel>x?(a?a.g0:h0):(a?a.g1:h1);zu(x,s);zu(ziel,s)}
 else if(zb>za){zu(x,a?h1:h0);zu(BOGEN,a?h1:h0);if(!(b.h&&b.k===2)){zu(BOGEN,b.g0);zu(ziel,b.g0)}}
 else{if(x!==BOGEN){zu(x,a.g1);zu(BOGEN,a.g1)}zu(BOGEN,QUER);if(b){zu(T_ZUR,QUER);zu(T_ZUR,h0);zu(ziel,h0)}else zu(T_ZUR,QUER)}
 if(!b)zu(T_ZUR,T_Y);else{if(b.h){zu(b.cx,b.hin);zu(b.x,b.hin)}zu(b.x,b.y)}return pfad(P)}

// Ankunft am Grab in Ticks des Tages: über den Tag verstreut, Reisegruppen zusammen. n = Besucher dieses Grabs heute
function ankunft(tag,g,n){if(g.gr)return Math.round((9+hash(tag+'|'+g.nr+'|gr')%800/100)*STUNDE)+g.i*12;return Math.round((7+12*(g.i+.15+.7*(hash(tag+'|'+g.nr+'|'+g.i)%997/997))/Math.max(1,n))*STUNDE)}
var DAUER={fan:32,superfan:42,witwe:26,falsch:15,glaeubiger:26,reliquien:26,fuehrer:36,gruppe:34,verwechsler:38};
function dauer(g){return DAUER[g.art]+hash(g.nr+'|'+g.i+'|d')%9}
// Zahlt dieser Besucher? (wie totenfans.js tag(): Namenlose nie, wer nur einen Kampf hatte, höchstens EINMAL_MAX Besuche lang)
function zahlt(e,g,TF){var s=TF.fanstufe(e),m=TF.MUENZE[s]||0;if(!m)return 0;return Array.isArray(e.z)&&e.z[0]<2&&(e.b|0)-(e.fh?e.fh[1]:0)+g.i>=TF.EINMAL_MAX?0:m}
// Was er vorn am Grab tut, u = 0…1 der Zeit: 'stehen', 'schauen', 'knien', 'weinen'
function haltung(art,u,t){if(art==='gruppe'||art==='fuehrer')return t%5>3.4?'schauen':'stehen';if(art==='witwe')return u>.2&&u<.8&&t%4>2.6?'schauen':'stehen';if(art==='falsch')return u<.35&&t%2>1?'schauen':'stehen';
 if(art==='glaeubiger'||art==='reliquien')return u>.15&&u<.75?(t%3>1.8?'weinen':'knien'):t%3>2?'schauen':'stehen';
 if(u<.12||u>.8)return'stehen';return art==='superfan'||art==='verwechsler'?(u>.22?'weinen':'knien'):t%7>4?'weinen':'knien'}
var WURF=.86;      // da fliegt die Münze

// Bühne einer Etage. o: {gx(nr) → x des Grabs, da(nr) → Grab steht offen, zahlt(g) → Hundertstel, muenze(a), weg(a)}
// a: {id, g, nr, st: 'rein'|'warten'|'dran'|'fertig'|'raus', o: Ort, pf, d, x, y, dir, t, soll, lauf}
function BUEHNE(o){var L=[],N=0,W=[],uhr=0,probe=0,rechnet=0,JE=5,LUFT=1,kam=-9,ging=-9,B={L:L,warten:W,uhr:function(){return uhr}};
 function ohne(a){return L.filter(function(x){return x!==a})}
 function besetzt(nr,i,a){return L.some(function(x){return x!==a&&x.o&&x.o.nr===nr&&x.o.i===i&&x.st!=='raus'})}
 function anstehend(nr,a){return L.some(function(x){return x!==a&&x.o&&x.o.nr===nr&&x.o.i>=VORN&&x.st!=='raus'})}
 // bester freier Platz für a am Grab nr, zu dem er jetzt gehen kann; vorn nur, wenn niemand ansteht
 function suche(a,nr,von,ab){var gx=o.gx(nr),i0=ab||0;for(var i=i0;i<PLAETZE;i++){if(!ab&&i<VORN&&anstehend(nr,a))continue;if(besetzt(nr,i,a))continue;var s=stand(nr,i,gx);if(!s)continue;var A=ohne(a);if(A.some(function(x){var e=x.st==='raus'?null:x.pf?auf(x.pf,1e9):x;return e&&stoss(s,e,1.2)}))continue;if(rechnet>=JE)return null;rechnet++;var p=route(von,s);if(frei(p,false,A))return{s:s,p:p}}return null}      // höchstens JE Wege je Versuch, der Rest eine Viertelsekunde später
 function los(a,s,p,st){a.o=s;a.pf=p;a.d=0;a.st=st;a.raus=st==='raus'}
 function neu(g,nr){return{id:++N,g:g,nr:nr,st:'rein',o:null,pf:null,d:0,x:T_HIN,y:T_Y,dir:1,t:0,soll:g?dauer(g):0,lauf:0,wurf:false,raus:false}}
 B.komm=function(g){if(rechnet>=JE||uhr-kam<LUFT)return null;if(L.length>=MAXU||!o.da(g.nr))return null;var a=neu(g,g.nr),f=suche(a,g.nr,null);if(!f)return null;los(a,f.s,f.p,'rein');L.push(a);kam=uhr;return a};
 // beim Öffnen: wer laut Uhr schon da ist, steht gleich am Platz
 B.setze=function(g,t){if(L.length>=MAXU||!o.da(g.nr))return null;var a=neu(g,g.nr);for(var i=0;i<PLAETZE;i++){if(besetzt(g.nr,i,a))continue;var s=stand(g.nr,i,o.gx(g.nr));if(!s||L.some(function(x){return stoss(s,x,1.2)}))continue;a.o=s;a.x=s.x;a.y=s.y;a.st=dran(a)?'dran':'warten';a.t=a.st==='dran'?Math.min(t||0,a.soll*.6):0;a.dir=s.x<s.gx?1:-1;L.push(a);return a}return null};
 function dran(a){return a.o.i<VORN||a.g&&(a.g.art==='gruppe'||a.g.art==='fuehrer')}
 B.graeber=function(tour){if(B.grab)return null;var a=neu(null,-1);a.tour=tour.slice();a.x=T_HIN;a.y=T_Y;a.st='fertig';a.oben=true;a.soll=3.2;a.t=0;B.grab=a;return a};      // steht noch oben an der Treppe (nicht in L), bis der Weg frei ist
 function graeberWeiter(a){var von=a.oben?null:a.o;while(a.tour.length&&!o.da(a.tour[0]))a.tour.shift();
  if(a.tour.length){if(L.length>=MAXU+1&&a.oben)return false;var f=suche(a,a.tour[0],von,0)||suche(a,a.tour[0],von,VORN);if(f){a.nr=a.tour.shift();a.oben&&L.push(a);a.oben=false;los(a,f.s,f.p,'rein');a.t=0;return true}if(a.t>45){a.tour.shift();a.t=0}return false}
  if(a.oben){B.grab=null;return true}var p=route(von,null);if(frei(p,true,ohne(a))){los(a,a.o,p,'raus');return true}return false}
 function versuch(){rechnet=0;var i,a,A=L.filter(function(x){return x.st==='fertig'&&x.g}).sort(function(x,y){return y.t-x.t}),p;
  for(i=0;i<A.length&&rechnet<JE&&uhr-ging>=LUFT;i++){a=A[i];rechnet++;p=route(a.o,null);if(frei(p,true,ohne(a))){los(a,a.o,p,'raus');ging=uhr;return}}      // LUFT: eine Sekunde Abstand, sonst gehen sie einander auf den Fersen
  if(B.grab&&B.grab.st==='fertig'&&graeberWeiter(B.grab))return;
  A=L.filter(function(x){return x.st==='warten'}).sort(function(x,y){return x.o.i-y.o.i||x.id-y.id});var ger={};
  for(i=0;i<A.length;i++){a=A[i];for(var j=0;j<a.o.i;j++){if(besetzt(a.nr,j,a))continue;if(j<VORN&&ger[a.nr])continue;var s=stand(a.nr,j,o.gx(a.nr));if(!s)continue;if(rechnet>=JE)return;rechnet++;var r=route(a.o,s);if(frei(r,false,ohne(a))){los(a,s,r,'rein');return}}ger[a.nr]=1}
  for(i=0;i<W.length&&i<4&&rechnet<JE;i++)if(B.komm(W[i])){W.splice(i,1);return}if(W.length>1&&L.length<MAXU)W.push(W.shift())}
 B.schritt=function(dt){uhr+=dt;for(var i=L.length-1;i>=0;i--){var a=L[i];
   if(a.pf){a.d+=V*dt;a.lauf+=V*dt;var q=auf(a.pf,a.d);if(Math.abs(q.dx)>.5)a.dir=q.dx>0?1:-1;a.x=q.x;a.y=q.y;if(a.d>=a.pf.len){a.pf=null;if(a.raus){L.splice(i,1);if(a===B.grab)B.grab=null;if(o.weg)o.weg(a);continue}a.dir=a.o.x<a.o.gx?1:-1;if(a.g){a.st=dran(a)?'dran':'warten';if(a.st==='dran')a.t=0}else{a.st='dran';a.t=0}}}
   else{a.t+=dt;if(a.st==='dran'){var halt=o.halt&&o.halt(a);if(halt&&a.t/a.soll>.7)a.t-=dt;if(!a.g&&!a.wurf&&a.t>1.6){a.wurf=true;if(o.leeren)o.leeren(a)}if(a.g&&!a.wurf&&a.t>=a.soll*WURF){a.wurf=true;if(o.muenze)o.muenze(a)}if(a.t>=a.soll){a.st='fertig';a.t=0;if(!a.g)a.wurf=false}}}}
  if(B.grab&&B.grab.oben)B.grab.t+=dt;
  if(uhr>=probe){probe=uhr+.25;versuch()}};
 B.paare=function(){var r=0;for(var i=0;i<L.length;i++)for(var j=i+1;j<L.length;j++)if(stoss(L[i],L[j]))r++;return r};return B}

var P={V:V,RX:RX,RY:RY,MAXU:MAXU,MAXO:MAXO,VORN:VORN,PLAETZE:PLAETZE,hash:hash,pfad:pfad,auf:auf,frei:frei,stand:stand,route:route,ankunft:ankunft,dauer:dauer,zahlt:zahlt,haltung:haltung,BUEHNE:BUEHNE,platz:platz,DAUER:DAUER};
if(KNOTEN){module.exports=P;return}

// ══════ Hauptkern ══════
var L4=root.L4,U=root.L4U;if(!L4||!U||!D)return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',AT3=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+'../../',VS=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',SCHR='"AT3 Text",monospace';
var TX=null,SP=null,PROBE=null,M={versuche:0,kommt:0,geht:0,muenzen:0,saetze:0,fehler:'',gestossen:0};
function H(){return root.L4TOTE}
function TF(){return root.AT3TOTENFANS}
function ESC(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function wahl(L,s){return L[hash(s)%L.length]}
function fuell(s,w){return String(s).replace(/\{(\w+)\}/g,function(m,k){return w&&w[k]!=null?w[k]:m})}
function vorname(n){return String(n||'').split(' ')[0]}
function kern(){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();return k&&k.leute?k:null}
function zeit(){if(PROBE)return{tick:PROBE.tick(),tempo:PROBE.tempo==null?1:PROBE.tempo};var k=kern(),z=k&&k.zustand;return z&&z.tick>=0?{tick:z.tick,tempo:z.tempo==null?1:z.tempo}:null}
function holen(et){if(PROBE)return Promise.resolve(PROBE.daten(et));var k=kern();return k?k.leute({frage:'toten',ab:et*60,n:60,fans:1}).then(function(r){return r&&r.toten||null}):Promise.resolve(null)}
function skript(n,glob){if(root[glob])return Promise.resolve(root[glob]);return new Promise(function(ok,no){var s=D.createElement('script');s.src=AT3+n+(VS?'?v='+VS:'');s.onload=function(){ok(root[glob])};s.onerror=function(){no(new Error(n))};D.head.appendChild(s)})}
function json(n){return root.fetch(AT3+'sprache/'+n+(VS?'?v='+VS:'')).then(function(r){if(!r.ok)throw new Error(n+' '+r.status);return r.json()})}
P.bereit=Promise.all([json('totenhalle-fans-en.json'),json('totenfans-en.json')]).then(function(t){TX=t[0];SP=t[1]}).catch(function(e){if(root.console)console.warn('TH9 texts:',e)});
function satz(g){return TF()?TF().satz(g,SP):''}

// ── Bildstreifen: zwölf Leute für alle. Gehen 0–7, stehen 8, umschauen 9, knien 10, gebeugt knien 11; nur nach rechts ──
var HAUT=[['#d9ac82','#9c7353'],['#c08a5c','#83553a'],['#a97851','#735036'],['#8a5c3c','#5c3b26'],['#e2bd98','#a98262']],HAAR=['#2e2a33','#6d4930','#8f8a86','#3b2a1c','#a8793f'];
var LEUTE=[{art:'witwe',h:160,w:60,age:52,fat:20,cloth:'#26232b',kopf:'tuch',farbe:['#1d1b22','#3a3642'],style:1,beard:0},{art:'fuehrer',h:176,w:74,age:41,cloth:'#2f5f8f',kopf:'band',farbe:['#b8902f','#e6c46a']},{art:'glaeubiger',h:170,w:96,age:57,fat:32,cloth:'#4a3a2a',style:0,kopf:'kapuze',farbe:['#3a2f24','#5c4b38']},
 {art:'reliquien',h:181,w:62,age:48,cloth:'#4d5a3f',kopf:'kapuze',farbe:['#38442e','#5a6b49']},{art:'superfan',h:173,w:80,age:29,cloth:'#8c2f2a',kopf:'kranz',farbe:['#5f7a3a','#8fa85a']},
 {h:172,w:78,age:44,cloth:'#8a7446',kopf:'stroh',style:0},{h:183,w:84,age:33,cloth:'#3f6f8f'},{h:165,w:58,age:66,cloth:'#6b6552',kopf:'kapuze',farbe:['#4a4030','#6b5d45']},{h:177,w:100,age:51,fat:30,cloth:'#5b2f73',style:0,kopf:'band',farbe:['#8f8a80','#c9c4b8']},{h:169,w:70,age:24,cloth:'#4f8a6a',kopf:'kranz',farbe:['#5f7a3a','#8fa85a']},{h:187,w:92,age:38,cloth:'#b0553a',style:0,kopf:'stroh',farbe:['#a08440','#c9ac60']},{h:162,w:66,age:71,cloth:'#7d8a8c'}],NORMAL=5;
var STR=[],STRL=null;
function gVon(A,i){var body={},st={},hp=HAUT[(i*3+1)%5];'head neck chest belly ls rs lua rua lfa rfa lh rh lt rt lsh rsh lf rf'.split(' ').forEach(function(b){body[b]={hp:100,max:100,strength:20,agility:20,robust:20,protection:0,pain:0,bleed:0,grade:0,chronic:0,missing:false,injury:'',wounds:[]}});
 'strength stamina condition agility dexterity reflex precision block balance toughness pain will aggression tactics teamwork experience morale'.split(' ').forEach(function(s){st[s]=20});
 return{id:'th9-'+i,name:'Fan',age:A.age,height:A.h,weight:A.w,arm:76,leg:93,fat:A.fat||14,muscle:22,armStrength:30,potential:40,fatigue:0,blood:100,fame:0,traits:[],skills:{},mastery:{},moves:{},stats:st,body:body,scars:[],equipment:{weapon:null,secondary:null,shield:null,armor:{}},enemyGear:{weapon:null,secondary:null,shield:null,armor:{}},
  appearance:{skin:hp[0],shade:hp[1],hair:A.age>60?'#c9c4b8':HAAR[i%5],style:A.style!=null?A.style:(i*2)%6,beard:A.beard!=null?A.beard:i%4,cloth:A.cloth,voice:1}}}
function frage(gs){return anschluss().then(function(a){var k=a.k.starteKern(a.b,VS);return k.bereit.then(function(){return new Promise(function(ok,no){var nr=++a.k.nr;a.k.warte[nr]={ok:ok,nein:no};k.w.postMessage({art:'ludusbild',nr:nr,wunsch:{gs:gs,schmal:1}})})})})}
var KAp=null;function anschluss(){if(KAp)return KAp;var S=root.AT3SPIEL,A=S&&(S.anschluss||S.lf&&S.lf.anschluss);if(A)return KAp=A().then(function(k){return{k:k,b:''}},function(e){KAp=null;throw e});
 return KAp=skript('kampfanschluss.js','AT3Kampf').then(function(k){return{k:k,b:AT3}},function(e){KAp=null;throw e})}
// Aus dem Streifen des Kampfkerns (12 Spalten, 2 Zeilen) der eigene: eine Zeile, Hut drauf, knien aus „stehen“ gebaut (Schienbein liegt nach hinten, Oberkörper sinkt)
function umbauen(b,A){var cw=b.cw,ch=b.ch,ax=b.ax,ay=b.ay,N=12,c=D.createElement('canvas');c.width=cw*N;c.height=ch;var g=c.getContext('2d',{willReadFrequently:true}),i,x,y;g.imageSmoothingEnabled=false;
 var knie=Math.round(13*.6*A.h/180),T=A.fest?0:knie-2;function zelle(i,f){g.save();g.beginPath();g.rect(i*cw,0,cw,ch);g.clip();g.translate(i*cw,0);f();g.restore()}
 function spalte(i,s){zelle(i,function(){g.drawImage(b.bild,s*cw,0,cw,ch,0,0,cw,ch)})}for(i=0;i<8;i++)spalte(i,i);spalte(8,8);spalte(9,10);hut(8);hut(9);for(i=0;i<8;i++)hut(i);
 [10,11].forEach(function(i){zelle(i,function(){var s=8*cw,tief=i-10,haut=A.haut||'#b58a5e',kopf=Math.round(24*.6*A.h/180),top=oben(8),q=D.createElement('canvas');q.width=cw;q.height=ch;var z=q.getContext('2d');z.drawImage(c,s,0,cw,ch,0,0,cw,ch);
   var hals=top+kopf;g.drawImage(q,0,hals,cw,ay-knie-hals+1,0,hals+T+1,cw,ay-knie-hals+1);R(g,ax-11,ay-4,12,4,'#2a1c12');R(g,ax-9,ay-3,11,2,haut);R(g,ax-11,ay-5,3,5,'#5a3a20');
   g.drawImage(q,0,0,cw,hals,tief?4:2,T+1+tief*3,cw,hals)})});
 function oben(i){var d=g.getImageData(i*cw,0,cw,ch).data;for(y=0;y<ch;y++)for(x=0;x<cw;x++)if(d[(y*cw+x)*4+3]>120)return y;return 0}
 function hut(i){if(!A.kopf)return;var d=g.getImageData(i*cw,0,cw,ch).data,top=-1,l=1e9,r=-1;for(y=0;y<ch&&top<0;y++)for(x=0;x<cw;x++)if(d[(y*cw+x)*4+3]>120){top=y;break}if(top<0)return;for(y=top+2;y<top+8;y++)for(x=0;x<cw;x++)if(d[(y*cw+x)*4+3]>120){l=Math.min(l,x);r=Math.max(r,x)}
  var F=A.farbe||['#b89a4a','#d8bc6a'],hx=l,hy=top,w=r-l+1;zelle(i,function(){if(A.kopf==='stroh'){R(g,hx-4,hy+2,w+8,2,'#8a6c2c');R(g,hx-4,hy+1,w+8,2,F[1]);R(g,hx+1,hy-2,w-2,4,F[0]);R(g,hx+1,hy-2,w-2,1,F[1]);R(g,hx+1,hy+1,w-2,1,'#7a3a22')}
   else if(A.kopf==='band'){R(g,hx,hy+3,w,2,F[0]);R(g,hx,hy+3,w,1,F[1])}else if(A.kopf==='kranz'){for(x=0;x<w;x+=2)R(g,hx+x,hy+2+(x&2?1:0),2,2,F[x&2?0:1])}
   else{var t=A.kopf==='tuch'?17:13;R(g,hx-1,hy-1,w+2,4,F[0]);R(g,hx,hy-2,w,2,F[1]);R(g,hx-2,hy+2,5,t,F[0]);R(g,hx-2,hy+2,1,t,F[1])}})}
 var D2=g.getImageData(0,0,c.width,ch).data,x0=cw,x1=0,y0=ch,y1=0;for(y=0;y<ch;y++)for(x=0;x<c.width;x++)if(D2[(y*c.width+x)*4+3]){i=x%cw;if(i<x0)x0=i;if(i>x1)x1=i;if(y<y0)y0=y;if(y>y1)y1=y}      // auf das Bemalte zuschneiden
 var w=x1-x0+1,h=y1-y0+1,c2=D.createElement('canvas');c2.width=w*N;c2.height=h;var g2=c2.getContext('2d');for(i=0;i<N;i++)g2.drawImage(c,i*cw+x0,y0,w,h,i*w,0,w,h);c.width=c.height=0;return{bild:c2,cw:w,ch:h,ax:ax-x0,ay:ay-y0,bytes:w*N*h*4}}
// Platz für Hüte: oben und seitlich ein Rand, bevor zugeschnitten gemalt wird
function rand(b){var o=5,s=7,c=D.createElement('canvas'),cw=b.cw+2*s,ch=b.ch+o+2;c.width=cw*12;c.height=ch;var g=c.getContext('2d');for(var i=0;i<12;i++)g.drawImage(b.bild,i*b.cw,0,b.cw,b.ch,i*cw+s,o,b.cw,b.ch);return{bild:c,cw:cw,ch:ch,ax:b.ax+s,ay:b.ay+o}}
function streifenLaden(){if(STRL)return STRL;var i=0;function weiter(){if(i>=LEUTE.length)return Promise.resolve(STR);var ab=i,teil=LEUTE.slice(i,i+2);i+=2;return frage(teil.map(function(A,j){return{id:'th9-'+(ab+j),g:gVon(A,ab+j)}})).then(function(r){
   teil.forEach(function(A,j){var b=r&&r.bilder&&r.bilder[j];if(!b)return;var q=rand(b);A.haut=HAUT[((ab+j)*3+1)%5][0];STR[ab+j]=umbauen(q,A);q.bild.width=0;if(b.bild.close)b.bild.close()});return new Promise(function(ok){setTimeout(ok,30)}).then(weiter)})}
 return STRL=weiter().catch(function(e){STRL=null;M.fehler=String(e&&e.message||e);if(root.console)console.warn('TH9 figures:',e)})}
function aussehen(g){if(g.art==='superfan')return[4,9,6,11][(hash('s'+g.nr)+g.i)%4];for(var i=0;i<NORMAL;i++)if(LEUTE[i].art===g.art)return i;return NORMAL+(hash('a'+g.nr)+g.i)%(LEUTE.length-NORMAL)}
function schatten(g,x,y){R(g,x-9,y-1,18,2,'rgba(8,6,4,.32)');R(g,x-6,y+1,12,1,'rgba(8,6,4,.32)');R(g,x-6,y-2,12,1,'rgba(8,6,4,.32)')}
// Eine Figur malen: q {str, col, dir, x, y, al}
function malen(g,q){var b=STR[q.str],x=q.x,y=q.y;if(q.al<1)g.globalAlpha=Math.max(0,q.al);if(!b||q.col>9)schatten(g,x,y);if(b){if(q.dir<0){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(b.bild,q.col*b.cw,0,b.cw,b.ch,-b.ax,y-b.ay,b.cw,b.ch);g.restore()}else g.drawImage(b.bild,q.col*b.cw,0,b.cw,b.ch,x-b.ax,y-b.ay,b.cw,b.ch)}if(q.al<1)g.globalAlpha=1}
function zutat(g,art,x,y,dir,steht){if(art==='fuehrer'){R(g,x+dir*8,y-72,1,44,'#6b4a2c');R(g,dir>0?x+9:x-17,y-72,9,6,'#c8402f');R(g,dir>0?x+9:x-17,y-70,9,1,'#f3e2b8')}
 else if(art==='superfan'){R(g,x+dir*9,y-47,1,24,'#6b4a2c');for(var i=0;i<7;i++)R(g,dir>0?x+10:x-10-(9-i),y-47+i,9-i,1,i%3?'#d9b24a':'#8c2f2a')}      // Wimpel
 else if(art==='reliquien'){R(g,x-dir*10-3,y-36,7,11,'#4a3b24');R(g,x-dir*10-2,y-35,5,9,'#8f7a4e');R(g,x-dir*10-2,y-30,2,2,'#cfc3a8')}else if(art==='glaeubiger'&&steht){R(g,x+dir*8-3,y-31,7,9,'#1f140b');R(g,x+dir*8-2,y-30,5,7,'#e3d3a6');R(g,x+dir*8-1,y-28,3,1,'#6d1f15');R(g,x+dir*8-1,y-26,3,1,'#6d1f15')}}

// ── Unten ──
var K=null,TAKTK=null,B=null,ET=0,DAT=null,LADE=0,uhr=0,neuDaten=0,FIG={},OFFEN={},SCH={},PLAN=[],GRABTAG=-1,REDE=null,BL=null,WANN=6,NR=0,FLIEGT=[],LAUF=0;
function eintrag(nr){var E=DAT&&DAT.E;return E&&E[nr]||null}
function tagLaden(){var lauf=LAUF,et=ET;LADE=1;neuDaten=uhr+6;return holen(et).then(function(t){LADE=0;if(lauf!==LAUF||!K||!t)return;var f=t.fans,E={};(t.L||[]).forEach(function(e){if(e)E[e.nr]=e});if(!f){DAT=null;return}
  var neu=!DAT||DAT.tag!==f.tag,alt=DAT;DAT={tag:f.tag,heute:f.heute,E:E,n:{}};Object.keys(E).forEach(function(nr){var e=E[nr];DAT.n[nr]=e.fh&&e.fh[0]===f.tag?e.fh[1]:0;SCH[nr]=e.sch|0});if(neu)tagNeu(f,!alt);muenzenNeu()},function(x){LADE=0;M.fehler=String(x&&x.message||x)})}
// Neuer Tag (oder frisch geöffnet): wer kommt wann, wer ist schon da, wer war schon da
function tagNeu(f,erst){PLAN=[];OFFEN={};var z=zeit(),t=z?z.tick-f.tag*TAG:0,da=[],F60=TPS*Math.max(1,z&&z.tempo||1);if(!TF())return;B.warten.length=0;
 f.L.forEach(function(g){var e=eintrag(g.nr);if(!e)return;var an=ankunft(f.tag,g,DAT.n[g.nr]),m=zahlt(e,g,TF());g._m=m;g._an=an;if(an+dauer(g)*(DAT.n[g.nr]>=8?2.2:1)*F60<t)return;      // bei viel Andrang steht die Schlange schon
  if(m)(OFFEN[g.nr]=OFFEN[g.nr]||{})[g.i]=m;if(erst&&an<=t)da.push(g);else PLAN.push(g)});
 PLAN.sort(function(a,b){return a._an-b._an});da.sort(function(a,b){return a._an-b._an}).forEach(function(g){var a=B.setze(g,(t-g._an)/F60);if(a)figurAn(a);else abhaken(g)})}
function abhaken(g){var o=OFFEN[g.nr];if(o)delete o[g.i]}
function offen(nr){var s=0,o=OFFEN[nr];if(o)for(var i in o)s+=o[i];return s}
// Was man in der Schale sieht: gebuchter Betrag ohne die, die ihre Münze erst noch werfen
function inSchale(nr){return Math.max(0,(SCH[nr]|0)-offen(nr))}
function planTakt(){var z=zeit();if(!z||!DAT||intro())return;var t=z.tick-DAT.tag*TAG,f=TPS*Math.max(1,z.tempo||1);if(t<0||t>=TAG){if(!LADE&&uhr>neuDaten-5)tagLaden();return}
 while(PLAN.length&&z.tempo&&t>=PLAN[0]._an-weglang(PLAN[0])*f){var g=PLAN.shift();B.warten.push(g)}
 for(var i=B.warten.length-1;i>=0;i--)if(t>B.warten[i]._an+60*f){abhaken(B.warten[i]);muenzenNeu(B.warten[i].nr);B.warten.splice(i,1)}
 if(GRABTAG!==DAT.tag&&t>=ABEND&&t<ABENDE){var L=volle();GRABTAG=DAT.tag;if(L.length){var a=B.graeber(L);if(a)graeberBild()}}}
function volle(){return Object.keys(SCH).map(Number).filter(function(n){return SCH[n]>=100&&H().geist(n)}).sort(function(a,b){return SCH[b]-SCH[a]}).slice(0,8).sort(function(a,b){return a-b})}
function weglang(g){var s=stand(g.nr,0,H().stelle(g.nr).x)||stand(g.nr,1,H().stelle(g.nr).x);return s?route(null,s).len/V:20}
function intro(){return!!(root.L4THINTRO&&root.L4THINTRO.laeuft&&root.L4THINTRO.laeuft())}

// Figuren auf der Karte
function figurAn(a){if(FIG[a.id])return;var g=a.g,f={id:'th9-fan-'+a.id,x:Math.round(a.x),y:Math.round(a.y),fy:Math.round(a.y),bw:30,bh:80,tw:10,th:54,art:'fan',a:a,
  male:function(x){if(g)fanMalen(x,a,f);else graeberMalen(x,a,f)},tippen:function(){if(g)fanKarte(a);else graeberKarte(a)}};FIG[a.id]=f;K.figur(f);M.kommt++}
function klar(a){return a.y<112?(a.y-T_Y+6)/30:1}
function spalteVon(a){if(a.pf)return Math.floor(a.lauf/6)%8;var u=a.t/a.soll;if(a.streit)return a.streit.redet===a?(uhr*5&1?9:8):8;var h=a.st==='dran'?haltung(a.g.art,u,a.t):a.st==='warten'?(a.t+a.id)%6>4.4?'schauen':'stehen':'stehen';return h==='knien'?10:h==='weinen'?11:h==='schauen'?9:8}
function fanMalen(g,a,f){var c=spalteVon(a),x=f.x,y=f.fy,ruck=a.streit&&a.streit.redet===a&&(uhr*7&1)?a.dir:0,wein=c===11&&a.g.art!=='glaeubiger'&&a.g.art!=='reliquien';
 malen(g,{str:aussehen(a.g),col:c,dir:a.dir,x:x+ruck,y:y,al:klar(a)});if(c<10)zutat(g,a.g.art,x+ruck,y,a.dir,c>=8);
 if(wein)for(var i=0;i<3;i++){var v=(uhr*.9+i*.33+a.id*.1)%1;R(g,x+a.dir*(8+i%2*2),y-31+v*27,1,2,v<.9?'#9fc4dc':'rgba(159,196,220,.5)')}}
function figurTakt(){for(var id in FIG){var f=FIG[id],a=f.a;f.x=Math.round(a.x);f.y=f.fy=Math.round(a.y)}}
function figurWeg(a){var f=FIG[a.id];if(f&&K){K.entferne(f.id);M.geht++}delete FIG[a.id];if(REDE&&REDE.wer.indexOf(a)>=0)redeEnde()}

// ── Der Totengräber: dieselbe Figur wie oben (npc.js), auf der Probeseite der Werkzeuge ein Ersatz mit denselben Maßen ──
var GB=null,GBL=null;
function graeberBild(){var N=root.L4NPC,p=N&&N.personen&&N.personen().filter(function(q){return q.id==='graeber'})[0];if(p&&p.bild){GB={npc:p.bild};return}if(GBL)return;
 GBL=frage([{id:'th9-graeber',g:Object.assign(gVon({h:181,w:72,age:46,cloth:'#4f4a3c',style:0,beard:3},2),{id:'l4-graeber'})}]).then(function(r){var b=r&&r.bilder&&r.bilder[0];if(b&&!GB)GB={str:umbauen(rand(b),{h:181})}},function(){GBL=null})}
function beutel(g,x,y,dir,n){var w=9+Math.min(5,n),h=12+Math.min(6,n),bx=x-dir*12-(w>>1);R(g,bx,y-38,w,h+1,'#24180d');R(g,bx+1,y-37,w-2,h-1,'#8a6a3c');R(g,bx+1,y-37,1,h-1,'#b08a50');R(g,bx+(w>>1)-1,y-41,3,3,'#c8ad74');if(n>2)R(g,bx+(w>>1),y-33,2,2,'#e0b23c')}
function graeberMalen(g,a,f){if(a.oben)return;var x=f.x,y=f.fy,n=a.beute|0,geht=!!a.pf,tief=a.st==='dran'&&a.t>.5&&a.t<2.6,al=klar(a);if(al<1)g.globalAlpha=Math.max(0,al);beutel(g,x,y,a.dir,n);schatten(g,x,y);
 if(GB&&GB.npc){var b=GB.npc,c=b.col,k=geht?c.gehen[0]+Math.floor(a.lauf/7)%8:tief&&c.arbeiten?c.arbeiten[0]+Math.floor(a.t*5)%c.arbeiten[1]:c.stehen[0],w=b.fw/b.sk,h=b.fh/b.sk,ax=b.ax/b.sk,ay=b.ay/b.sk;g.save();g.translate(x,0);if(a.dir<0)g.scale(-1,1);g.drawImage(b.img,k*b.fw,b.y0||0,b.fw,b.fh,-ax,y-ay,w,h);g.restore()}
 else if(GB){var s=GB.str,q=geht?Math.floor(a.lauf/6)%8:tief?11:8;g.save();g.translate(x,0);if(a.dir<0)g.scale(-1,1);g.drawImage(s.bild,q*s.cw,0,s.cw,s.ch,-s.ax,y-s.ay,s.cw,s.ch);g.restore()}
 if(al<1)g.globalAlpha=1}
// Er leert wirklich: ein Befehl je Schale, wie beim Antippen; das Gold zählt zum selben Tag
function leeren(a){var nr=a.nr,s=SCH[nr]|0,g=Math.floor(s/100);if(!g)return;a.beute=(a.beute|0)+1;a.gold=(a.gold|0)+g;SCH[nr]=s%100;OFFEN[nr]={};muenzenNeu(nr);var L=PROBE?PROBE.leere:TF()&&TF().leere;if(L)L(nr);neuDaten=uhr+3;
 if(!REDE&&!still()&&nah(a))rede([a],[{a:a,text:wahl(TX.graeber.nimmt,'n'+nr+DAT.tag)}].concat(hash('gg'+nr+DAT.tag)%3?[]:[{nr:nr,text:wahl(TX.graeber.geist,'g'+nr+DAT.tag)}]))}

// ── Münzen: in der Schale ein Häufchen, ohne Schale im Dreck; nur neu gemalt, wenn sich etwas ändert ──
var MZ={};
function menge(s){return s<=0?0:Math.min(12,1+Math.floor(Math.sqrt(s/22)))}
function muenzenNeu(nr){if(!K)return;(nr!=null?[nr]:Object.keys(SCH)).forEach(function(n){n=+n;var q=H().geist(n),m=q?menge(inSchale(n)):0,l=MZ[n];if(!m){if(l){K.entferne(l.id);delete MZ[n]}return}if(l){if(l.m!==m){l.m=m;K.neuStelle(l.id)}return}
  var p=H().stelle(n);l=MZ[n]=K.leben({id:'th9-gold-'+n,rect:{x:p.x-17,y:p.y+3,w:34,h:24},fps:.1,ebene:'sortiert',fy:p.y+6,male:function(g){haufen(g,p.x,p.y,n,MZ[n]?MZ[n].m:0,(q.e.schmuck|0)>0)}});l.m=m})}
function haufen(g,x,y,nr,m,schale){for(var i=0;i<m;i++){if(schale){var r=i<5?0:i<9?1:2,k=i<5?i:i<9?i-5:i-9,b=[5,4,3][r];R(g,x-b-1+k*2.4,y+9-r*2,3,2,i&1?'#a87a1e':'#e0b23c');R(g,x-b-1+k*2.4,y+9-r*2,2,1,'#fbe7a0')}
  else{var a=hash(nr+'m'+i);R(g,x-15+a%30,y+6+(a>>>8)%10,3,2,'#8a6418');R(g,x-15+a%30,y+6+(a>>>8)%10,2,1,'#f0cf6a')}}}
function muenze(a){var g=a.g,m=g._m;if(!m){abhaken(g);return}var p=H().stelle(g.nr),x0=a.x+a.dir*9,y0=a.y-30,x1=p.x-1,y1=p.y+9,id='th9-wurf-'+a.id,t0=uhr,r={x:Math.min(x0,x1)-5,y:Math.min(y0,y1)-18,w:Math.abs(x1-x0)+10,h:Math.abs(y1-y0)+24};M.muenzen++;
 K.leben({id:id,rect:r,fps:30,ebene:'sortiert',fy:a.y+1,male:function(c){var u=Math.min(1,(uhr-t0)/.55),x=x0+(x1-x0)*u,y=y0+(y1-y0)*u-Math.sin(u*Math.PI)*14;R(c,x-1,y-1,3,(uhr*16&1)?3:1,'#e0b23c');R(c,x-1,y-1,1,1,'#fbe7a0')}});FLIEGT.push({id:id,bis:t0+.58,g:g})}
function fliegtTakt(){for(var i=FLIEGT.length-1;i>=0;i--)if(uhr>=FLIEGT[i].bis){var f=FLIEGT.splice(i,1)[0];K.entferne(f.id);abhaken(f.g);muenzenNeu(f.g.nr)}}

// ── Reden: eine Blase über Fan oder Totengräber; der Geist antwortet mit seiner Blase aus TH4 (sonst TH7) ──
function kartEl(){return D.querySelector('#ludus4 .l4u .l4karte')}
function karteOffen(){var k=kartEl();return!!k&&!k.hidden}
function geister(){return root.L4GEISTER&&root.L4GEISTER.blase?root.L4GEISTER:root.L4TOTLEBEN||null}
function still(){var a=root.L4GEISTER&&root.L4GEISTER.lage?root.L4GEISTER.lage():null,b=root.L4TOTLEBEN&&root.L4TOTLEBEN.lage?root.L4TOTLEBEN.lage():null;return!!(a&&(a.nr>=0||a.blase>=0)||b&&(b.gespraech||b.blase>=0)||intro())}
function nah(a){var c=K.kamera();return c.z>=.8&&Math.abs(a.x-c.x)<c.cw/c.z/2-30&&Math.abs(a.y-40-c.y)<c.ch/c.z/2-20}
// SPR4a: neue Blase (L4U.ruf), der Zipfel hängt am Kopf (kniende und der gebückte Totengräber tiefer); der Geist flüstert seine Antwort (TH4). Notausschalter ?spr4a=0
function kopfVon(a){return a._kopf||(a._kopf=function(){return FIG[a.id]?{x:a.x,y:a.y-L4.MASS+(!a.g||!a.pf&&spalteVon(a)>=10?10:0)}:null})}
function blaseAn(){if(U.blaseNeu&&U.blaseNeu('spr4a')){BL={neu:true,h:null,rect:{x:-99,y:-99,w:0,h:0},a:null};return}
 var c=U.leinwand(330,90);BL={c:c,rect:{x:-99,y:-99,w:0,h:0},a:null};BL.l=K.leben({id:'th9-blase',rect:BL.rect,fps:4,ebene:'oben',male:function(g){var r=BL&&BL.rect;if(r&&r.w)g.drawImage(c,0,0,r.w*2,r.h*2,r.x,r.y,r.w,r.h)}})}
function blase(a,text,sek){if(BL.neu){if(BL.h)BL.h.zu();BL.h=U.ruf(kopfVon(a),text,{ms:sek*1000});return BL.h?Math.max(sek,BL.h.dauer/1000):sek}
 var g=BL.c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.font='18px '+SCHR;var z=[''],mx=0;text.split(' ').forEach(function(x){var v=z[z.length-1]?z[z.length-1]+' '+x:x;if(g.measureText(v).width>264&&z[z.length-1])z.push(x);else z[z.length-1]=v});z=z.slice(0,3);z.forEach(function(s){mx=Math.max(mx,g.measureText(s).width)});
 var w=Math.ceil(mx/2)+12,h=z.length*11+7,t=w>>1,q=function(x,y,b,zz,c){g.fillStyle=c;g.fillRect(x,y,b,zz)};g.clearRect(0,0,330,90);g.scale(2,2);q(1,0,w-2,h,'#3a2616');q(0,1,w,h-2,'#3a2616');q(2,1,w-4,h-2,'#f3e2b8');q(1,2,w-2,h-4,'#f3e2b8');q(t-3,h-1,6,2,'#3a2616');q(t-2,h+1,4,2,'#3a2616');q(t-2,h-2,4,2,'#f3e2b8');q(t-1,h,2,2,'#f3e2b8');g.setTransform(1,0,0,1,0,0);
 g.textBaseline='top';g.textAlign='left';g.fillStyle='#2a1a10';z.forEach(function(s,i){g.fillText(s,12,8+i*22)});BL.a=a;BL.rect.w=w;BL.rect.h=h+4;blaseOrt();BL.l._fi=-1}
function blaseOrt(){var r=BL.rect,a=BL.a,tief=a.g&&!a.pf&&spalteVon(a)>=10;r.x=Math.max(2,Math.min(K.W-r.w-2,Math.round(a.x-r.w/2)));r.y=Math.max(2,Math.round(a.y-(tief?50:60)-r.h))}
function blaseZu(){if(BL&&BL.h){BL.h.zu();BL.h=null}if(BL&&BL.rect.w){BL.rect.x=BL.rect.y=-99;BL.rect.w=BL.rect.h=0;BL.a=null;if(K)K.neuZeichnen()}}
// Z: [{a: Figur | nr: Geist, text}]
function rede(wer,Z,streit){redeEnde();REDE={wer:wer,Z:Z,i:-1,bis:uhr,streit:streit};if(streit)wer.forEach(function(a){a.streit=REDE;a.alt=a.dir});return true}
function redeEnde(){if(!REDE)return;if(REDE.streit)REDE.wer.forEach(function(a){a.streit=null;if(!a.pf)a.dir=a.alt});REDE=null;blaseZu();WANN=uhr+7+hash('w'+(++NR))%8}
function redeTakt(){if(!REDE){if(uhr>=WANN)vonSelbst();return}if(BL.a)blaseOrt();if(intro()){redeEnde();return}if(uhr<REDE.bis)return;REDE.i++;var z=REDE.Z[REDE.i];if(!z){redeEnde();return}
 var sek=Math.min(5,2.1+z.text.length*.045);M.saetze++;REDE.bis=uhr+sek;if(z.a){REDE.redet=z.a;var d=blase(z.a,z.text,sek);if(d>sek)REDE.bis=uhr+d}else{REDE.redet=null;blaseZu();var G=geister();var g=G&&H().geist(z.nr)&&G.blase(z.nr,z.text,sek-.2);if(!g){REDE.bis=uhr}else if(g>1)REDE.bis=uhr+Math.max(sek,g+.2);else if(G!==root.L4GEISTER)REDE.bis=uhr+sek}}
function antwort(g,s){var L=TX.antwort[g.art]||TX.antwort.fan,Z=[];if(H().geist(g.nr))Z.push({nr:g.nr,text:wahl(L,s+g.name)});if(g.art==='verwechsler'&&g.recht!=null&&H().geist(g.recht))Z.push({nr:g.recht,text:wahl(TX.antwort.richtig,s+g.name)});return Z}
function vonSelbst(){WANN=uhr+2;if(!TX||!SP||!B||karteOffen()||still())return;var L=B.L.filter(function(a){return a.g&&a.st==='dran'&&a.t<a.soll*.6&&nah(a)}),n=++NR,i;
 if(n%3===0){var v=L.filter(function(a){return a.o.i<VORN});for(i=0;i<v.length;i++){var b=v.filter(function(x){return x!==v[i]&&x.nr===v[i].nr})[0];if(b&&v[i].g.art!=='witwe'&&b.g.art!=='witwe'){var T=wahl(TX.streit,'s'+n+DAT.tag),a=v[i];if(!rede([a,b],T.map(function(s,j){return{a:j&1?b:a,text:s}}),true))return;a.dir=b.x>a.x?1:-1;b.dir=-a.dir;return}}}
 if(n%4===1&&zahlSpruch(n))return;
 L=L.filter(function(a){return!a.gesagt});if(!L.length){return}var f=wahl(L,'f'+n);f.gesagt=1;rede([f],[{a:f,text:satz(f.g)}].concat(hash('a'+n)%5<3?antwort(f.g,'a'+n):[]))}
// Geister vergleichen ihre Besucherzahlen; die Zahlen kommen aus dem Totenbuch
function zahlSpruch(n){var c=K.kamera(),E=H().eintraege(ET).filter(function(e){var s=H().stelle(e.nr);return H().geist(e.nr)&&nah({x:s.x,y:s.y+30})}),P2=[];if(c.z<.8)return false;E.forEach(function(e){[e.nr-1,e.nr+1].forEach(function(m){var b=E.filter(function(x){return x.nr===m})[0];if(!b||Math.floor(m/6)!==Math.floor(e.nr/6))return;var x=DAT.n[e.nr]|0,y=DAT.n[m]|0;if(x>=8&&y<x&&y!==1)P2.push([e,b,'viele',x,y]);if(!x&&y>=8)P2.push([e,b,'keiner',x,y])})});
 if(!P2.length)return false;var p=wahl(P2,'z'+n);return rede([],[{nr:p[0].nr,text:fuell(wahl(TX.zahl[p[2]],'zz'+n),{heute:p[3],nheute:p[4]||'none',nv:vorname(p[1].n)})}])}

// ── Karten ──
function karteAuf(k,id,html){k.classList.remove('thKarte','thRedet','thAkte','th7Karte');k.dataset.id=id;k.innerHTML='<button class="l4zu" aria-label="Close">×</button>'+html;k.hidden=false;k.scrollTop=0}
function fanKarteHtml(g,wo,geist){var s=satz(g);return'<b>'+ESC(g.name)+'</b><br><span class="leise">'+ESC(TX.art[g.art])+(g.ort&&g.art!=='witwe'?' · '+ESC(fuell(TX.von,{ort:g.ort})):'')+'</span><p class="l4schild">“'+ESC(s)+'”</p>'+(wo?'<p class="leise">'+ESC(wo)+'</p>':'')+(geist||[]).map(function(z){var q=H()&&H().geist(z.nr);return q?'<p class="th9Geist"><span class="leise">'+ESC(q.e.n)+':</span> “'+ESC(z.text)+'”</p>':''}).join('')}
function fanKarte(a){var k=kartEl(),g=a.g,e=eintrag(g.nr);if(!k||!TX||!SP)return;a.n=(a.n|0)+1;a.gesagt=1;var Z=antwort(g,'t'+a.n),wo=a.st==='raus'?TX.geht:a.st==='warten'?TX.wartet:a.st==='rein'?fuell(TX.kommt,{v:vorname(e&&e.n)}):'';karteAuf(k,'th9-fan',fanKarteHtml(g,wo,Z));rede([a],[{a:a,text:satz(g)}].concat(Z))}
function graeberKarte(a){var k=kartEl();if(!k||!TX)return;a.n=(a.n|0)+1;var s=TX.graeber.tipp[a.n%TX.graeber.tipp.length];karteAuf(k,'th9-graeber','<b>'+ESC(TX.graeber.name)+'</b><br><span class="leise">'+ESC(TX.graeber.sub)+'</span><p class="l4schild">“'+ESC(s)+'”</p>');rede([a],[{a:a,text:s}])}

function takt(dt){if(!K||!B||U.instanz()!==K)return;uhr+=dt;if(uhr>=neuDaten&&!LADE)tagLaden();if(intro()){if(B.L.length){B.L.slice().forEach(figurWeg);B.L.length=0;B.grab=null}redeTakt();return}
 planTakt();var n=B.L.length;B.schritt(dt);if(B.L.length!==n||B.L.some(function(a){return!FIG[a.id]}))B.L.forEach(figurAn);figurTakt();fliegtTakt();if(BL)redeTakt()}
function auf9(){K=U.instanz();LAUF++;ET=H().etage();uhr=0;neuDaten=0;LADE=0;DAT=null;FIG={};OFFEN={};SCH={};PLAN=[];REDE=null;BL=null;FLIEGT=[];MZ={};GRABTAG=-1;WANN=4;var lauf=LAUF;
 B=BUEHNE({gx:function(nr){return H().stelle(nr).x},da:function(nr){return!!H().geist(nr)},muenze:muenze,weg:figurWeg,leeren:leeren,halt:function(a){return REDE&&REDE.wer.indexOf(a)>=0}});
 Promise.all([P.bereit,skript('totenfans.js','AT3TOTENFANS')]).then(function(){if(lauf!==LAUF||!K||!TX||!TF()||TF().AUS)return;return tagLaden().then(function(){if(lauf!==LAUF||!K)return;blaseAn();if(TAKTK!==K){TAKTK=K;U.takt(takt)}if(DAT)streifenLaden().then(function(){if(K)K.neuZeichnen()})})}).catch(function(x){M.fehler=String(x)})}
function zu9(){LAUF++;K=TAKTK=B=DAT=BL=REDE=null;FIG={};MZ={};FLIEGT=[];PLAN=[]}
root.addEventListener('ludus4u:auf',function(ev){if(ev.detail&&ev.detail.id==='totenhalle'&&H())auf9()});
root.addEventListener('ludus4u:zu',function(ev){if(ev.detail&&ev.detail.id==='totenhalle')zu9()});
root.addEventListener('ludus4u:tap',function(ev){var d=ev.detail||{};if(d.karte==='totenhalle'){if(REDE)redeEnde();if(/^th-schale-/.test(d.id))neuDaten=uhr+1.2}},true);

// ══════ 3) Oben: durchs Tor zur Halle ══════
// Wege: Straße vor dem Tor, durch den Bogen, am Hofrand entlang zur Treppe der Halle; hin auf der rechten, zurück auf der linken Spur
var OL=[],OP=[],OD=null,OU=0,ONEU=0,OPR=0,OLADE=0,ON=0,WEGE=null;
function wege(){if(WEGE)return WEGE;var m=[[803,L4.H-14]].concat(L4.H>1700?[[803,1600]]:[],[[803,1440],[803,1262],[792,1222],[715,1199],[606,1166],[584,1095],[577,1014],[564,938],[545,817],[514,760],[517,663],[508,568],[475,490],[408,452],[338,436],[338,392]]);
 function spur(s){var o=m.map(function(p,i){var a=m[Math.max(0,i-1)],b=m[Math.min(m.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[Math.round(p[0]-dy/l*s),Math.round(p[1]+dx/l*s)]});return o}
 return WEGE={rein:pfad(spur(11)),raus:pfad(spur(-11).reverse())}}
function obenDaten(){if(OLADE)return;OLADE=1;ONEU=OU+20;holen(0).then(function(t){OLADE=0;var f=t&&t.fans;if(!f||!f.L){OD=null;return}if(OD&&OD.tag===f.tag)return;var n={},z=zeit(),L;f.L.forEach(function(g){n[g.nr]=(n[g.nr]|0)+1});L=f.L.map(function(g){return{g:g,an:ankunft(f.tag,g,n[g.nr])}}).sort(function(a,b){return a.an-b.an});
  OD={tag:f.tag,gold:f.gold,G:[]};var i=0;while(i<L.length){var k=2+hash(f.tag+'|'+i)%2,T=L.slice(i,i+k);i+=k;OD.G.push({an:T[0].an,L:T.map(function(x){return x.g})})}},function(){OLADE=0})}
function obenFigur(g,weg,d,raus){var a={id:++ON,g:g,pf:weg,d:d,raus:true,x:0,y:0,dir:1,lauf:d,her:raus},q=auf(weg,d);a.x=q.x;a.y=q.y;a.f=L4.figur({id:'th9-oben-'+a.id,x:Math.round(a.x),y:Math.round(a.y),fy:Math.round(a.y),bw:30,bh:80,tw:11,th:56,art:'fan',male:function(c){var rest=Math.min(a.d,a.pf.len-a.d,60);malen(c,{str:aussehen(g),col:Math.floor(a.lauf/6)%8,dir:a.dir,x:a.f.x,y:a.f.fy,al:rest/26});if(rest>20)zutat(c,g.art,a.f.x,a.f.fy,a.dir,false)},tippen:function(){obenKarte(a)}});OL.push(a);return a}
function obenKarte(a){var k=D.querySelector('#ludus4 .l4karte');if(!k||!TX||!SP)return;a.n=(a.n|0)+1;var L=TX.oben[a.her?'her':'hin'],g=a.g,s=fuell(wahl(L,a.id+'|'+a.n),{v:g.w&&g.w.v||'him'});k.innerHTML='<button class="l4zu" aria-label="Close">×</button><b>'+ESC(g.name)+'</b><br><span class="leise">'+ESC(TX.art[g.art])+(g.ort&&g.art!=='witwe'?' · '+ESC(fuell(TX.von,{ort:g.ort})):'')+'</span><p class="l4schild">“'+ESC(s)+'”</p>';k.hidden=false;k.dataset.id='th9-oben'}
function obenTakt(dt){OU+=dt;if(OU>=ONEU)obenDaten();for(var i=OL.length-1;i>=0;i--){var a=OL[i];a.d+=V*dt;a.lauf+=V*dt;if(a.d>=a.pf.len){L4.entferne(a.f.id);OL.splice(i,1);continue}
  if(a.her&&a.y>1440&&a.y<1560&&root.L4BARDEPUBLIKUM&&root.L4BARDEPUBLIKUM.nimm('t'+a.g.nr+'.'+a.g.i,a)){L4.entferne(a.f.id);OL.splice(i,1);continue}      // BD7: bleibt auf dem Heimweg beim Barden stehen
  var q=auf(a.pf,a.d);if(Math.abs(q.dx)>.5)a.dir=q.dx>0?1:-1;a.x=q.x;a.y=q.y;a.f.x=Math.round(q.x);a.f.y=a.f.fy=Math.round(q.y)}
 var z=zeit();if(!z||!OD||!TX)return;var t=z.tick-OD.tag*TAG;if(t<0||t>=TAG){if(OU>ONEU-17){OD=null;OP=[];ONEU=OU}return}if(!STRL){if(OD.G.length)streifenLaden();return}
 var W=wege(),f=TPS*Math.max(1,z.tempo||1),vor=W.rein.len/V*f;if(!z.tempo)return;
 OD.G.forEach(function(G){if(!G.rein&&t>=G.an-vor){G.rein=1;var d=(t-(G.an-vor))/f*V;if(d<W.rein.len-80&&OL.length+G.L.length<=MAXO)gruppe(G.L,W.rein,d,false)}if(!G.raus&&t>=G.an+70*f){G.raus=1;var e=(t-(G.an+70*f))/f*V;if(e<W.raus.len-80&&OL.length+G.L.length<=MAXO)gruppe(G.L,W.raus,e,true)}})}
// Eine Gruppe geht hintereinander; alle gleich schnell, darum reicht der Abstand beim Losgehen. Steht dort schon jemand, rückt sie nach hinten (später los).
function gruppe(L,p,d,raus){var da=OL.filter(function(a){return a.pf===p}),v=d;da.forEach(function(a){if(Math.abs(a.d-v)<42*L.length+42)v=Math.min(v,a.d-44)});L.forEach(function(g,i){obenFigur(g,p,v-i*42,raus)})}
// Für npc.js: 0 = der Totengräber steht wie immer vor der Halle, 1 = er ist unten bei den Schalen, 2 = er ist zurück, mit Beutel
function abend(){var z=zeit();if(!z||!OD||!(OD.gold>=1))return 0;var t=z.tick-OD.tag*TAG;return t>=ABEND&&t<21.5*STUNDE?1:t>=21.5*STUNDE&&t<TAG?2:0}
var oZ=0;function obenLauf(ts){root.requestAnimationFrame(obenLauf);if(!L4.laeuft||!L4.laeuft()){oZ=0;return}var dt=oZ?Math.min(.1,(ts-oZ)/1000):0;oZ=ts;if(kern()||PROBE)obenTakt(dt)}
root.requestAnimationFrame(obenLauf);

P.lage=function(){return{da:!!B,tag:DAT?DAT.tag:-1,figuren:B?B.L.map(function(a){return{id:a.id,nr:a.nr,st:a.st,i:a.o?a.o.i:-1,x:a.x,y:a.y,art:a.g?a.g.art:'graeber',geht:!!a.pf}}):[],plan:PLAN.length,warten:B?B.warten.length:0,schale:function(nr){return inSchale(nr)},rede:REDE?{i:REDE.i,n:REDE.Z.length,streit:!!REDE.streit}:null,blase:!!(BL&&(BL.h||BL.rect.w)),graeber:B&&B.grab?{beute:B.grab.beute|0,gold:B.grab.gold|0,rest:B.grab.tour.length,oben:!!B.grab.oben}:null,oben:OL.map(function(a){return{x:a.x,y:a.y,her:a.her}}),mess:M}};
// BD7: Besucher 't<Grab>.<i>' von heute für barde-publikum.js: dieselbe Figur, Kopfbedeckung, was er trägt und seine Karte. null = heute nicht bekannt
var HUTF={stroh:'strohhut',band:'stirnband',kranz:'lorbeer',kapuze:'kapuze',tuch:'schleier'};
P.gast=function(id){var g=null;(OD&&OD.G||[]).forEach(function(G){G.L.forEach(function(x){if('t'+x.nr+'.'+x.i===id)g=x})});if(!g)return null;var i=aussehen(g),A=LEUTE[i],a={g:g,id:id,her:true};
 return{g:gVon(A,i),kleid:A.kopf?{kopf:HUTF[A.kopf],farben:A.farbe||['#b89a4a','#d8bc6a']}:null,name:g.name,zutat:function(c,x,y,dir,steht){zutat(c,g.art,x,y,dir,steht)},karte:function(){obenKarte(a);return true}}};
P.redet=function(){return!!REDE};P.abend=abend;P.beutel=beutel;P.buehne=function(){return B};P.streifen=function(){return STR};P.wege=wege;P.laden=streifenLaden;P.karte=function(id){var f=FIG[id];if(f)f.tippen();return!!f};P.streite=function(){WANN=0;NR=NR-NR%3+2;vonSelbst();return!!(REDE&&REDE.streit)};
P.speicher=function(){var b=0;STR.forEach(function(s){if(s)b+=s.bytes});if(GB&&GB.str)b+=GB.str.bytes;return b};P.probe=function(o){PROBE=o;OD=null;ONEU=0;OL.forEach(function(a){L4.entferne(a.f.id)});OL=[];if(K&&U.instanz()===K)auf9()};P._takt=takt;P._oben=obenTakt;
root.L4TOTFANS=P;
})(typeof self!=='undefined'?self:this);
