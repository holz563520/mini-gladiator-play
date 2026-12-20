// WAS DIE DATEI TUT: Die Vitrinen der Waffenkammer (WAFFENKAMMER_FAHRPLAN.md, Schritt WK6): self.L4VITRINEN. Fünf Kästen nach Stufe, jeder mit eigener Form und Farbe, damit man sie
// von weitem auseinanderhält: 1 Blooded roher, niedriger Holzkasten mit schiefem Nagel · 2 Named Glas mit Sprung und Blechschild auf Beinen · 3 Feared sauberes Glas, rotes Tuch,
// eine Kerze oben · 4 Dreaded Eichenvitrine mit Messing, zwei Kerzen, Kreidestriche (aus WK2) · 5 Legendary Marmorsockel, Goldrahmen, Lichtsäule von oben, schwebender Staub, ein
// sauberer Kreis am Boden, um den die Rattenspuren einen Bogen machen. Ganz herausgezoomt steht über jeder Legende ein goldener Stern (Übersicht).
// · Getragen: nur der Abdruck im Tuch und ein Zettel „Out with Probus. Back if he is.“ · In Rente: schwarze Schärpe mit Siegel. · Boss-Waffe ohne Kills: Kasten der Stufe 2.
// · Aufstieg: Steigt eine Waffe, während man unten ist oder seit dem letzten Besuch, wird ihr Kasten umgebaut: Staubwolke, Glanz über das neue Glas, ein Spruch (Blase, 6 s).
//   Gemerkt wird die zuletzt gesehene Stufe je Waffe im Browser (localStorage 'at3wk6'), nichts im Spielstand.
// · Verloren: Legenden, die beim Feind blieben (waffen.js wk.leg, höchstens 2), hängen als Steintafel „Last seen inside someone“ an der Rückwand der Halle der Namen.
// · Reihenfolge: kommt fertig aus waffenkammer.js (WK0, nach Kills); Platz 0 ist vorn in der Mitte, dann nach außen, dann die hintere Reihe (L4KAMMER.VITRINEN).
// · Kosten: jeder Kasten ein fertiges Bild (wie WK2), bewegt sind nur Flammen, Staub und Glanz (wenige Rechtecke, 6 bis 8 Bilder je Sekunde). Lichtsäule und Bodenkreis einmal gemalt.
// Anschluss: ludus/unten/waffenkammer.js ruft mit(), malen(), setzen(), sub(), zu(). Texte sprache/vitrinen-en.json. Notausschalter ?wk6=0 (Kästen wie WK2), ?wk=0.
// Werkzeug tools/wk-vitrinen.cjs (Bilder, Messung), Test tests/at3-wk6.cjs.
(function(root){
'use strict';
if(/[?&](wk|wk6)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var D=root.document,SKRIPT=D&&D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var H=null,K=null,TX=null,R=null,hs=null,LICHT=null,GESEHEN=null,AUFGEBAUT={},LEG=[],FX=0;
var M={kaesten:[0,0,0,0,0,0],aufstiege:0,effekte:0,leben:0};
function T(k){if(TX&&Object.prototype.hasOwnProperty.call(TX,k))return TX[k];var o=TX;String(k).split('.').forEach(function(p){o=o&&typeof o==='object'&&Object.prototype.hasOwnProperty.call(o,p)?o[p]:null});return o!=null?o:k}      // erst der ganze Schlüssel, dann Punkte als Stufen
function F2(s,o){return String(s).replace(/\{(\w+)\}/g,function(a,k){return o[k]!=null?o[k]:''})}
function design(s){if(!s)return 0;var st=Math.min(5,s.stufe|0);return st>=1?st:s.src==='boss'?2:1}      // welcher Kasten: Stufe 1 bis 5, Boss-Waffe ohne Kills wie Stufe 2
function name1(pid){if(typeof pid==='string'&&!/^\d+$/.test(pid))return pid.split(' ')[0];var G=root.AT3SPIEL&&root.AT3SPIEL.glad,p=G&&G.per&&G.per[pid];return p&&p.name?String(p.name).split(' ')[0]:''}
var PINIE=['#a8844e','#8c6a3a','#5a4024','#c49a5c'],BLECH=['#8e9298','#b8bcc2','#5c6066','#d6d9dd'],NUSS=['#3b2414','#2a180c','#55331c','#1a0e06'],
 MARMOR=['#d9d3c6','#bdb6a8','#efe9dc','#8e877a'],SAMT=['#24122e','#170a1e','#3a1e48'];

// ══════ kleine Maler ══════
function zettelAus(g,s,w,y){var n=name1(s.pid)||'?',a=F2(T('aus'),{n:n.toUpperCase()}),b=T('aus2'),tw=w-14,x=7;      // Zettel am Faden vor dem Abdruck
 R(g,w/2,y-5,1,5,'#cfc2a0');R(g,x+1,y+1,tw,15,'rgba(0,0,0,.35)');R(g,x,y,tw,15,'#1f140b');R(g,x+1,y+1,tw-2,13,'#e3d3a6');R(g,x+1,y+1,tw-2,1,'#f2e6c4');
 H.zeilen(g,[a,b],w/2,y+2,6,5,'#2a1a10')}
function abdruckO(s){return s.pid?{abdruck:H.abdruck(s)}:null}
function waffe(g,s,gx,gy){H.stueckMalen(g,s,gx,gy,abdruckO(s))}
function schaerpe(g,w){for(var i=0;i<14;i++){R(g,w-16+i,2+i,4,2,'#141012');R(g,w-15+i,2+i,2,1,'#3a3236')}R(g,w-10,7,4,4,'#7d1f1a');R(g,w-9,8,2,1,'#c25a4a')}      // in Rente: schwarze Schärpe, rotes Siegel
function glas(g,x,y,w,h,klar){R(g,x,y,w,h,klar?'rgba(200,225,240,.05)':'rgba(170,190,200,.10)');for(var i=0;i<h-4;i++){var gx=x+3+((i*.45)|0);if(gx<x+w-3)R(g,gx,y+2+i,1,1,'rgba(255,255,255,'+(klar?.16:.09)+')')}R(g,x+1,y+1,w-2,1,'rgba(255,255,255,'+(klar?.22:.12)+')')}
function sprung(g,x,y,w,h,sd){var px=x+w-4,py=y+3;for(var i=0;i<h*.7;i++){px+=hs(i,1,sd)>.55?-1:0;py+=1;R(g,px,py,1,1,'rgba(255,255,255,.55)');if(i===7||i===16){for(var j=1;j<5;j++)R(g,px+j,py+(j>>1),1,1,'rgba(255,255,255,.35)')}}}   // Sprung im Glas mit zwei Ästen

// ══════ Stufe 1 Blooded: roher Holzkasten, schiefer Nagel, niedrig ══════
function k1(g,s,w,h){var x=6,y=34,bw=w-12,bh=h-2-y,i,sd=(s.id||'').length*7+1;R(g,5,h-3,w-10,3,'rgba(0,0,0,.4)');
 R(g,x,y,bw,bh,'#1f140b');R(g,x+2,y+3,bw-4,bh-5,'#4a3420');for(i=0;i<bw-4;i+=7)R(g,x+2+i+(hs(i,1,sd)*2|0),y+3,1,bh-5,'rgba(0,0,0,.25)');      // Rückwand aus groben Brettern
 [[x,y-2,4],[x+bw-4,y+1,4]].forEach(function(p){R(g,p[0],p[1],p[2],h-2-p[1],'#1f140b');R(g,p[0]+1,p[1]+1,p[2]-2,h-4-p[1],PINIE[0]);R(g,p[0]+1,p[1]+1,1,h-4-p[1],PINIE[3])});   // schiefe Pfosten
 for(i=0;i<bw+2;i++){var yy=y-1+Math.round(i*3/bw);R(g,x-1+i,yy,1,3,i%9===4?'#1f140b':PINIE[1]);R(g,x-1+i,yy,1,1,PINIE[3])}                                   // Deckbrett, schief
 R(g,x+3,y-3,2,2,PINIE[3]);R(g,x+bw-8,y+1,3,1,PINIE[3]);R(g,x+12,y-1,1,2,PINIE[2]);                                                                       // Splitter
 var nx=Math.round(w/2)+2;R(g,nx-2,y+4,3,1,EIS(2));R(g,nx-1,y+4,1,4,EIS(1));                                                                             // schiefer Nagel
 waffe(g,s,nx-1,y+7);
 R(g,x,h-12,bw,8,'#1f140b');R(g,x+1,h-11,bw-2,6,PINIE[1]);R(g,x+1,h-11,bw-2,1,PINIE[3]);for(i=0;i<3;i++)R(g,x+4+i*11,h-9,4,1,'rgba(0,0,0,.25)');              // Brett vorn (vor der Klinge)
 for(i=0;i<5;i++)R(g,x+3+(hs(i,2,sd)*(bw-8)|0),h-10+(hs(i,3,sd)*4|0),1+(i&1),1,'#7d1f1a');                                                               // Blut am Brett
 R(g,x+bw-14,h-14,10,7,'#1f140b');R(g,x+bw-13,h-13,8,5,'#d9caa0');R(g,x+bw-9,h-15,1,2,EIS(2));H.zeilen(g,[String(s.kills|0)],x+bw-9,h-13,5,5,'#7d1f1a');   // Zettel mit Kills, angenagelt
 if(s.pid)zettelAus(g,s,w,y+16)}
// ══════ Stufe 2 Named: Glas mit Sprung, Blechschild, auf Beinen ══════
function k2(g,s,w,h){var x=7,y=22,bw=w-14,bh=50,i,sd=(s.id||'').length*11+3;R(g,6,h-3,w-12,3,'rgba(0,0,0,.4)');
 [x+2,x+bw-5].forEach(function(lx){R(g,lx,y+bh,3,h-2-y-bh,'#1f140b');R(g,lx+1,y+bh,1,h-3-y-bh,PINIE[1])});R(g,x+2,h-9,bw-4,2,PINIE[2]);                  // Beine, Querholz
 R(g,x,y,bw,bh,'#1f140b');R(g,x+2,y+2,bw-4,bh-4,'#5a5040');for(i=0;i<bh-4;i+=2)R(g,x+2,y+2+i,bw-4,1,'rgba(0,0,0,.12)');for(i=0;i<bw-4;i+=3)R(g,x+2+i,y+2,1,bh-4,'rgba(255,240,200,.04)');   // Sackleinen
 waffe(g,s,Math.round(w/2),y+6);
 glas(g,x+2,y+2,bw-4,bh-4,false);sprung(g,x+2,y+2,bw-4,bh-4,sd);
 [[x,y,bw,2],[x,y+bh-2,bw,2],[x,y,2,bh],[x+bw-2,y,2,bh]].forEach(function(b){R(g,b[0],b[1],b[2],b[3],PINIE[1]);R(g,b[0],b[1],b[2],1,PINIE[3])});
 var tw=bw-4;R(g,x+2,y+bh+1,tw,9,'#2a2c30');R(g,x+3,y+bh+2,tw-2,7,BLECH[0]);R(g,x+3,y+bh+2,tw-2,1,BLECH[3]);R(g,x+4,y+bh+4,1,1,BLECH[2]);R(g,x+tw,y+bh+4,1,1,BLECH[2]);      // Blechschild, verbeult
 R(g,x+9,y+bh+6,3,1,BLECH[2]);H.zeilen(g,[String(s.name||T('boss').split('.')[0]).toUpperCase().slice(0,9)],w/2,y+bh+3,6,5,'#23252a');
 if(s.pid)zettelAus(g,s,w,y+20)}
// ══════ Stufe 3 Feared: sauberes Glas, rotes Tuch, eine Kerze oben ══════
function k3(g,s,w,h){var x=5,y=14,bw=w-10,bh=60,i;R(g,4,h-3,w-8,3,'rgba(0,0,0,.45)');
 R(g,x+1,y+bh,bw-2,h-2-y-bh,NUSS[3]);R(g,x+2,y+bh,bw-4,h-4-y-bh,NUSS[0]);R(g,x+2,y+bh,bw-4,1,NUSS[2]);R(g,x,h-5,bw,3,NUSS[3]);R(g,x+1,h-5,bw-2,1,NUSS[2]);   // Unterbau aus Nussbaum
 R(g,x,y,bw,bh,NUSS[3]);R(g,x+2,y+2,bw-4,bh-4,H.ROT[2]);for(i=0;i<bw-4;i+=3)R(g,x+2+i,y+2,1,bh-4,'rgba(0,0,0,.2)');for(i=0;i<bw-4;i+=6)R(g,x+3+i,y+2,1,bh-4,'rgba(255,120,100,.09)');   // rotes Tuch
 R(g,x+2,y+2,bw-4,3,'rgba(0,0,0,.3)');
 waffe(g,s,Math.round(w/2),y+7);
 glas(g,x+2,y+2,bw-4,bh-4,true);
 [[x,y,bw,2],[x,y+bh-2,bw,2],[x,y,2,bh],[x+bw-2,y,2,bh]].forEach(function(b){R(g,b[0],b[1],b[2],b[3],NUSS[0]);R(g,b[0],b[1],b[2],1,NUSS[2])});
 R(g,x+4,y+bh+2,bw-8,8,'#120a05');R(g,x+5,y+bh+3,bw-10,6,'#20140a');H.zeilen(g,[String(s.name||'').toUpperCase().slice(0,10)],w/2,y+bh+3,6,5,'#d26a52');   // Namensbrett, rot gemalt
 R(g,w/2-4,y-2,9,2,H.MESSING[1]);R(g,w/2-2,y-9,5,7,'#e6dcc0');R(g,w/2+1,y-9,1,7,'#b9ad8c');R(g,w/2-3,y-3,1,1,'#e6dcc0');                                   // eine Kerze oben
 if(s.pid)zettelAus(g,s,w,y+20)}
// ══════ Stufe 4 Dreaded (aus WK2): Eichenvitrine, Messing, zwei Kerzen, Kreidestriche ══════
function k4(g,s,w,h){var i,E=H.EICHE,MS=H.MESSING;R(g,4,h-3,w-8,3,'rgba(0,0,0,.45)');
 R(g,2,4,w-4,h-6,'#120a05');R(g,3,5,w-6,h-8,E[1]);R(g,3,5,w-6,2,E[3]);for(i=0;i<(h-10)/5;i++)R(g,4,8+i*5,w-8,1,'rgba(0,0,0,.15)');
 R(g,5,6,w-10,12,'#2c1d10');H.kreide(g,7,7,s.kills|0);
 R(g,6,20,w-12,h-40,'#120a05');R(g,7,21,w-14,h-42,H.ROT[2]);for(i=0;i<w-14;i+=3)R(g,7+i,21,1,h-42,'rgba(0,0,0,.18)');for(i=0;i<w-14;i+=6)R(g,8+i,21,1,h-42,'rgba(255,120,100,.08)');
 waffe(g,s,Math.round(w/2),25);
 R(g,7,21,w-14,h-42,'rgba(190,220,240,.07)');for(i=0;i<h-44;i++){var gx=10+((i*.45)|0);if(gx<w-9)R(g,gx,22+i,1,1,'rgba(255,255,255,.16)')}R(g,w-11,23,1,h-46,'rgba(255,255,255,.1)');R(g,8,22,w-16,1,'rgba(255,255,255,.22)');
 [[6,20,w-12,2],[6,h-21,w-12,2],[6,20,2,h-40],[w-8,20,2,h-40]].forEach(function(b){R(g,b[0],b[1],b[2],b[3],MS[1]);R(g,b[0],b[1],b[2],1,MS[0])});[[6,20],[w-8,20],[6,h-21],[w-8,h-21]].forEach(function(p){R(g,p[0],p[1],2,2,MS[2])});
 R(g,3,h-19,w-6,15,E[2]);R(g,4,h-18,w-8,13,E[0]);R(g,4,h-18,w-8,1,E[3]);R(g,1,h-6,w-2,4,'#120a05');R(g,2,h-6,w-4,2,E[3]);
 H.messingSchild(g,3,h-17,w-6,11,String(s.name||'').toUpperCase(),8);
 [5,w-8].forEach(function(x){R(g,x-1,h-21,5,2,MS[1]);R(g,x,h-28,3,7,'#e6dcc0');R(g,x+2,h-28,1,7,'#b9ad8c');R(g,x-1,h-22,1,1,'#e6dcc0')});
 if(s.pid)zettelAus(g,s,w,40)}
// ══════ Stufe 5 Legendary: Marmorsockel, Goldrahmen, Samt ══════
function k5(g,s,w,h){var i,GD=H.GOLD,cy=56;R(g,3,h-3,w-6,3,'rgba(0,0,0,.5)');
 R(g,7,h-8,w-14,6,MARMOR[3]);R(g,8,h-8,w-16,4,MARMOR[1]);R(g,8,h-8,w-16,1,MARMOR[2]);                                                                  // Fuß
 R(g,13,cy+8,w-26,h-16-cy,MARMOR[3]);R(g,14,cy+8,w-28,h-16-cy,MARMOR[0]);for(i=0;i<4;i++)R(g,16+i*5,cy+9,1,h-18-cy,MARMOR[1]);R(g,14,cy+8,1,h-16-cy,MARMOR[2]);   // Säule mit Rillen
 for(i=0;i<6;i++)R(g,15+(hs(i,1,9)*(w-32)|0),cy+12+(hs(i,2,9)*(h-28-cy)|0),3,1,'rgba(120,110,95,.35)');                                                  // Adern im Marmor
 R(g,9,cy,w-18,9,MARMOR[3]);R(g,10,cy+1,w-20,7,MARMOR[2]);R(g,10,cy+7,w-20,1,MARMOR[1]);R(g,9,cy,w-18,1,GD[1]);                                         // Kapitell
 R(g,12,cy+2,w-24,5,GD[1]);R(g,13,cy+3,w-26,3,GD[0]);R(g,13,cy+3,w-26,1,GD[2]);H.zeilen(g,[String(s.name||'').toUpperCase().slice(0,8)],w/2,cy+3,4,4,'#3a2408');   // Goldschild
 R(g,6,6,w-12,cy-6,'#2a1a06');R(g,8,8,w-16,cy-10,SAMT[1]);R(g,9,9,w-18,cy-12,SAMT[0]);for(i=0;i<w-18;i+=4)R(g,9+i,9,1,cy-12,'rgba(0,0,0,.25)');            // Samt
 for(i=0;i<w-18;i+=3){R(g,9+i,10,1,1,GD[1]);R(g,9+i,cy-5,1,1,GD[1])}                                                                                     // Goldstickerei
 for(var rr=14;rr>3;rr-=3){var a=.05;R(g,w/2-rr,30-rr,2*rr,2*rr,'rgba(255,210,110,'+a+')')}                                                              // Schein hinter der Waffe
 waffe(g,s,Math.round(w/2),13);
 glas(g,8,8,w-16,cy-10,true);for(i=0;i<w-18;i++)R(g,9+i,cy-7,1,1,'rgba(255,230,150,.18)');
 [[6,6,w-12,2],[6,cy-2,w-12,2],[6,6,2,cy-6],[w-8,6,2,cy-6]].forEach(function(b){R(g,b[0],b[1],b[2],b[3],GD[1]);R(g,b[0],b[1],b[2],1,GD[2])});[[6,6],[w-8,6],[6,cy-2],[w-8,cy-2]].forEach(function(p){R(g,p[0]-1,p[1]-1,4,4,GD[0]);R(g,p[0],p[1],2,2,GD[2])});
 R(g,w/2-3,2,7,4,GD[1]);R(g,w/2-1,0,3,2,GD[2]);R(g,w/2-5,4,11,2,GD[0]);                                                                                   // Aufsatz
 if(s.pid)zettelAus(g,s,w,32)}
function EIS(i){return (H.EISEN||['#3a3a3e','#6a6b71','#8f9096'])[i]}
// leerer Platz: niedriger Sockel mit Staubrand und leerem Zettel (wie WK2)
function leer(g,v,w,h){var i,ST=H.STEIN;R(g,4,h-3,w-8,3,'rgba(0,0,0,.45)');R(g,10,h-22,w-20,20,'#24231f');R(g,11,h-22,w-22,19,ST[2]);R(g,11,h-22,w-22,2,ST[3]);R(g,14,h-24,w-28,3,ST[0]);
 for(i=0;i<10;i++)R(g,14+(hs(i,v.nr,3)*(w-30)|0),h-24,2,1,'rgba(200,190,170,.4)');R(g,15,h-14,w-30,7,'#e3d3a6');R(g,16,h-13,w-32,1,'#f2e6c4');for(i=0;i<4;i++)R(g,17+i*4,h-11,3,1,'#6a5a40')}
var MALER=[null,k1,k2,k3,k4,k5];
function malen(g,v,s){var w=H.VW,h=H.VH;if(!s){leer(g,v,w,h);return}var d=design(s);MALER[d](g,s,w,h);if(/r/.test(s.marke||''))schaerpe(g,w);M.kaesten[d]++}

// ══════ Bewegtes: Kerzen, Lichtsäule, Staub, Stern in der Übersicht ══════
function flamme(g,fx,fy,t,k){var f=hs(t*8|0,k,71),hh=3+(f*3|0);R(g,fx+(f>.7?1:0),fy-hh,2,hh,'#f09a2c');R(g,fx+1,fy-hh+1,1,hh-1,'#fbe7a0')}
// Lichtsäule einmal vorgezeichnet: oben schmal, unten breit, Rand weich (gestufte Rechtecke statt Verlauf)
function licht(){if(LICHT)return LICHT;var w=64,h=150,c=D.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d');
 for(var y=0;y<h;y+=2){var u=y/h,hw=Math.round(10+u*20);for(var s=0;s<4;s++){var b=hw-s*4;if(b>0)R2(g,w/2-b,y,2*b,2,'rgba(255,214,120,'+(.028+.014*s)*(.4+u*.6)+')')}}
 return LICHT=c}
function R2(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
// vierzackiger Stern aus Zeilen (Rauten oben, unten, links, rechts), dunkler Rand, goldene Mitte
function stern(g,cx,cy,r){var k=Math.max(1,Math.round(r/14));[[r+2*k,'#1a1206'],[r,'#e0b23c'],[Math.round(r*.55),'#fbe7a0']].forEach(function(e){var q=e[0];for(var y=-q;y<=q;y+=k){var u=1-Math.abs(y)/q,hw=Math.max(k,Math.round(q*(.12+.88*Math.pow(u,3))));R2(g,cx-hw,cy+y,2*hw,k,e[1])}})}
function fern(){return K&&K.kamera?K.kamera().z<.5:H.fern()}
// Bodenkreis der Legende: Schein, sauberer Ring, Rattenspuren, die einen Bogen machen (Spuren, keine gemalten Tiere)
function ring(v){var w=150,h=56,cx=w/2,cy=h/2,c=D.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d'),i;
 for(i=4;i>=1;i--){var rx=24+i*8,ry=8+i*3;for(var dy=-ry;dy<=ry;dy+=2){var hw=Math.round(rx*Math.sqrt(Math.max(0,1-dy*dy/(ry*ry))));R2(g,cx-hw,cy+dy,2*hw,2,'rgba(255,205,110,.045)')}}
 for(i=0;i<40;i++){var a=i/40*6.283,x=cx+Math.cos(a)*52,y=cy+Math.sin(a)*19;R2(g,Math.round(x),Math.round(y),1,1,'rgba(230,220,190,.18)')}           // gefegter Rand
 [[-1,0],[1,1]].forEach(function(p,k){for(var j=0;j<11;j++){var a=(p[0]<0?3.6:-.5)+p[0]*j*.22,x=cx+Math.cos(a)*(62+(j&1)*3),y=cy+Math.sin(a)*24;           // zwei Spuren biegen um den Kreis
   R2(g,Math.round(x),Math.round(y),1,1,'rgba(40,30,20,.55)');R2(g,Math.round(x)+2,Math.round(y)+1,1,1,'rgba(40,30,20,.55)')}
  R2(g,k?cx+64:cx-70,cy+(k?-12:10),6,1,'rgba(40,30,20,.35)')});                                                                                          // Schwanzstrich im Staub
 for(i=0;i<14;i++){var q=hs(i,v.nr,41);if(Math.abs(q-.5)<.32)continue;R2(g,Math.round(q*w),Math.round(hs(i,2,41)*h),2,1,'rgba(40,30,20,.4)')}               // Dreck draußen, drinnen nichts
 return c}
function lebenWeg(nr){['wk-vkerze-'+nr+'-0','wk-vkerze-'+nr+'-1','wk-vlicht-'+nr,'wk-vstern-'+nr,'wk-vring-'+nr].forEach(function(id){K.entferne(id)})}
function lebenAn(nr,v,s){lebenWeg(nr);if(!s)return;var d=design(s),VW=H.VW,VH=H.VH,top=v.fy-VH;
 var kz=d===3?[[VW/2-1,top+5]]:d===4?[[5,v.fy-28],[VW-8,v.fy-28]]:[];
 kz.forEach(function(p,j){var fx=v.x+p[0],fy=p[1];K.leben({id:'wk-vkerze-'+nr+'-'+j,rect:{x:fx-2,y:fy-7,w:7,h:8},fps:8,ebene:'sortiert',fy:v.fy+.3,male:function(g,t){if(fern())return;flamme(g,fx,fy,t,j+nr*3)}});M.leben++});
 if(d!==5)return;
 var L=licht(),lx=v.x+VW/2-L.width/2,ly=top-80;
 K.bild({id:'wk-vring-'+nr,x:v.x+VW/2-75,y:v.fy-30,w:150,h:56,fy:v.fy-30,ebene:'hinten',flach:true,img:ring(v)});
 K.leben({id:'wk-vlicht-'+nr,rect:{x:lx,y:ly,w:L.width,h:L.height},fps:6,ebene:'sortiert',fy:v.fy+.35,male:function(g,t){if(fern())return;g.drawImage(L,lx,ly);
  for(var i=0;i<9;i++){var p=(t*.06+hs(i,nr,5))%1,x=lx+L.width/2+(hs(i,3,5)-.5)*(14+p*30)+Math.sin(t*.7+i)*2,y=ly+12+p*(L.height-30);R2(g,Math.round(x),Math.round(y),1,1,'rgba(255,240,190,'+(.25+.5*hs(i,4,5))*(p<.85?1:(1-p)*6)+')')}}});
 // Übersicht (ganz herausgezoomt): goldener Stern und Schein über der Legende, gleich groß auf dem Bildschirm
 K.leben({id:'wk-vstern-'+nr,rect:{x:v.x-60,y:top-120,w:VW+120,h:VH+160},fps:2,ebene:'oben',male:function(g,t){if(!fern())return;var z=K.kamera().z||.4,cx=v.x+VW/2,cy=top-26/z*.6,r=Math.round(11/z);
  for(var s=4;s>=1;s--){var rr=Math.round(r*1.2+s*r*.45);R2(g,cx-rr,top+VH/2-rr*.7,2*rr,rr*1.4,'rgba(255,200,80,'+(.05+.02*(4-s))+')')}
  stern(g,cx,cy,r)}});
 M.leben+=3}

// ══════ Aufstieg: Kasten wird umgebaut ══════
function gemerkt(){if(GESEHEN)return GESEHEN;GESEHEN={};try{var j=root.localStorage&&root.localStorage.getItem('at3wk6');if(j){var o=JSON.parse(j);if(o&&typeof o==='object')GESEHEN=o}}catch(x){}return GESEHEN}
function merken(){try{var k=Object.keys(GESEHEN);if(k.length>60)k.slice(0,k.length-60).forEach(function(id){delete GESEHEN[id]});root.localStorage&&root.localStorage.setItem('at3wk6',JSON.stringify(GESEHEN))}catch(x){}}
function umbau(nr,v,s,st){var id='wk-vstaub-'+nr+'-'+(++FX),t0=null,VW=H.VW,VH=H.VH,x0=v.x-14,y0=v.fy-VH-14;M.aufstiege++;M.effekte++;
 K.leben({id:id,rect:{x:x0,y:y0,w:VW+28,h:VH+22},fps:12,ebene:'sortiert',fy:v.fy+.4,male:function(g,t){if(t0==null)t0=t;var u=(t-t0)/2.6;if(u>=1){var e=id;setTimeout(function(){if(K)K.entferne(e)},0);return}
  for(var i=0;i<26;i++){var a=hs(i,nr,61)*6.283,q=.3+hs(i,2,61)*.7,rx=(10+u*34)*q,x=v.x+VW/2+Math.cos(a)*rx,y=v.fy-10-u*18*q+Math.sin(a)*rx*.35;R2(g,Math.round(x),Math.round(y),2+(i&1),2,'rgba(200,188,160,'+(.55*(1-u))+')')}
  var sx=v.x+4+Math.round(u*1.4*VW);if(sx<v.x+VW-4)for(var j=0;j<VH-30;j+=2)R2(g,sx+(j>>3),v.fy-VH+12+j,2,2,'rgba(255,255,255,'+(.35*(1-u))+')')}});      // Glanz über das neue Glas
}
// Spruch als Blase genau über dem Kasten (K.zeige aus unten/kern.js)
function setzen(nr,v,s){if(!K)return;lebenAn(nr,v,s);var G=gemerkt();if(!s)return;var st=s.stufe|0,alt=G[s.id];
 if(alt!=null&&st>alt&&st>=1){var lauf=K;setTimeout(function(){if(K!==lauf)return;umbau(nr,v,s,st);if(K.zeige)K.zeige({x:v.x+H.VW/2,y:v.fy-H.VH-6},(T('aufstieg')||[])[st]||'',{ms:6000})},AUFGEBAUT.fertig?0:900)}
 if(alt!==st){G[s.id]=st;merken()}}
function sub(s,grund){if(!s)return grund;var z=[grund];if(s.pid)z.push(F2(T('aus.sub'),{n:name1(s.pid)||'?'}));if(/r/.test(s.marke||''))z.push(T('ruhe.sub'));if((s.stufe|0)<1&&s.src==='boss')z.push(T('boss'));if((s.stufe|0)>=5)z.push(T('legende.sub'));return z.join(' · ')}

// ══════ Verlorene Legenden: Steintafeln an der Rückwand ══════
function tafeln(){LTAF=lKenn();LEG.forEach(function(id){K.entferne(id);K.entferne(id+'-ort')});LEG=[];var D2=H.daten(),L=(D2&&D2.verloren||[]).slice(0,2),r=H.rect('names'),xs=[r.x+102,r.x+346];      // links und rechts neben dem Messingschild, über der hinteren Reihe
 L.forEach(function(e,i){var w=76,h=40,x=xs[i]-w/2,y=r.y-86,id='wk-vtafel-'+i;LEG.push(id);
  K.bild({id:id,x:x,y:y,w:w,h:h,fy:r.y+.05,ebene:'hinten',male:function(g){var ST=H.STEIN;R(g,2,h-3,w-4,3,'rgba(0,0,0,.35)');R(g,0,0,w,h-2,'#24231f');R(g,1,1,w-2,h-4,ST[1]);R(g,1,1,w-2,1,ST[3]);R(g,3,3,w-6,h-8,ST[2]);
   for(var k=0;k<5;k++)R(g,4+(hs(k,i,5)*(w-12)|0),4+(hs(k,2,5)*(h-12)|0),3,1,'rgba(0,0,0,.18)');
   H.zeilen(g,[T('verloren.kopf'),T('verloren.kopf2')],w/2,5,7,6,'#e0d6bd');R(g,10,19,w-20,1,'rgba(224,214,189,.5)');
   H.zeilen(g,[String(e.name||H.regalName(e.def)).toUpperCase().slice(0,14),F2(T('verloren.zeile'),{k:e.kills|0})],w/2,22,7,6,'#e6c46a')}});
  K.ort({id:id+'-ort',name:T('verloren.name'),sub:F2(T(e.wer?'verloren.sub':'verloren.sub2'),{name:e.name||H.regalName(e.def),k:e.kills|0,wer:e.wer||''}),platzhalter:false,rect:{x:x,y:y,w:w,h:h}})})}

// ══════ Anschluss ══════
function mit(werkzeug,k){H=werkzeug;K=k;R=H.R;hs=H.hs;AUFGEBAUT={};M.kaesten=[0,0,0,0,0,0];M.leben=0;gemerkt();
 var lauf=K;setTimeout(function(){if(K!==lauf)return;AUFGEBAUT.fertig=1;tafeln()},0)}
function zu(){K=null;LICHT=null;LEG=[];AUFGEBAUT={}}
var LTAF='';function lKenn(){var D2=H.daten();return (D2&&D2.verloren||[]).map(function(e){return e.id+':'+e.tag}).join(';')}
function tafelnNeu(){if(K&&H&&lKenn()!==LTAF)tafeln()}
function setzen2(nr,v,s){setzen(nr,v,s);if(AUFGEBAUT.fertig)tafelnNeu()}
function lade(p){return root.fetch(BASIS+'../../'+p+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(p+' '+r.status);return r.json()})}
root.L4VITRINEN={mit:mit,zu:zu,malen:function(g,v,s){if(!H)return;malen(g,v,s)},setzen:setzen2,sub:sub,design:design,mess:M,
 bereit:(root.fetch?lade('sprache/vitrinen-en.json').then(function(t){TX=t}):Promise.reject(new Error('fetch'))).catch(function(e){if(root.console)console.warn('WK6 texts:',e)})};
})(typeof self!=='undefined'?self:this);
