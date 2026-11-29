// WAS DIE DATEI TUT: „Path sense“, Prüfer für Wege des Arena-Geländes (Schritt N12c2a, AT3_NEUAUSRICHTUNG.md 3.4 „Wege, die Sinn ergeben“). Vier Wegklassen
// auf den vorhandenen Wegarten (bau.js G6a, Queue Path AR1b; keine neue Wegtechnik): 1 Hauptrundweg (breit), 2 Nebenweg, 3 Warteschleife, 4 Dienstweg.
// pruefen(plan, W) prüft einen Plan (Feldraster mit Klasse je Feld, Parkeingang, Gebäude mit Zugang, Tor, Häuschen, Lieferzugang) gegen die Anlegeregeln aus
// daten/wegklassen.json und nennt Fehler (Plan taugt nicht) und Hinweise (Baumeister murrt), jeweils mit Grund und Feld: Ring vorhanden, breit, ohne Stichende,
// am Eingang; keine Sackgasse ohne Ziel; alles vom Eingang erreichbar; Ausgangshäuschen in Laufrichtung hinter dem Eingangshäuschen; jede Warteschleife gehört
// genau einer Attraktion; Buden außen am Ring, Attraktion mit Schleife dahinter; Latrine nie neben der Garküche; Besucher nie auf dem Dienstweg; Lieferungen
// kreuzen den Besucherweg selten; Belag passt zur Klasse. ausBauplan() macht aus einem Bauplan von gebaeuderegeln.js ein Gebäude dieses Plans (für N12d).
// beispiel(name) liefert einen guten Musterplan und absichtlich schlechte Abwandlungen (Editor und Tests).
// Reine Rechnung ohne Bildschirm und ohne Abhängigkeiten, läuft auf jedem Kern; im Spiel im Weltkern (Anfrage „pfadsinn“, weltkern.js). Kosten wachsen nur mit
// der Planfläche (höchstens werte.maxFelder Felder, jede Suche höchstens werte.suche Felder), nie mit der Weltgröße (Regel 14). Notausschalter ?n12c2=0 (Weltkern
// antwortet „aus“, nichts wird geprüft).
// Wiederverwendet: Wegarten und Queue Path aus bau.js (G6a/AR1b), Seiten, Vorfelder, Tor und Lieferzugang aus gebaeuderegeln.js (N12ca), Breitensuche wie dort.
(function(root){
'use strict';
var HR=1, NW=2, WS=3, DW=4;
var DX=[0,-1,0,1], DY=[-1,0,1,0];
var DE={too_big:'Plan zu groß',no_entrance:'kein Parkeingang',no_ring:'kein Hauptrundweg als Ring',ring_not_at_entrance:'Ring führt nicht am Parkeingang vorbei',
 ring_dead_end:'Hauptrundweg endet im Nichts',ring_too_narrow:'Hauptrundweg zu schmal',ring_split:'Hauptrundweg in mehreren Stücken',
 dead_end:'Sackgasse ohne Ziel',unreachable:'vom Parkeingang nicht erreichbar',exit_against_flow:'Ausgang gegen die Laufrichtung',
 exit_off_ring:'Ausgangshäuschen führt nicht auf den Ring',queue_missing:'Attraktion ohne Warteschleife',queue_orphan:'Warteschleife ohne Attraktion',
 queue_shared:'Warteschleife für mehrere Attraktionen',queue_open_side:'Warteschleife seitlich offen',queue_sprawls:'Warteschleife zu weit von ihrer Attraktion',
 stall_inside_ring:'Bude innen im Ring',stall_off_ring:'Bude nicht am Ring',attraction_on_ring:'Attraktion direkt am Ring (kein Platz für die Schleife)',
 latrine_by_kitchen:'Latrine neben der Garküche',visitors_on_service:'Besucher müssten über den Dienstweg',
 delivery_not_on_service:'Lieferzugang nicht am Dienstweg',deliveries_cross_crowd:'Lieferungen kreuzen den Besucherweg zu oft',wrong_surface:'Belag passt nicht zur Wegklasse'};

function klassenNachNr(W){var L=[];Object.keys(W.klassen).forEach(function(k){var c=W.klassen[k];L[c.nr]=c;c.id=k});return L}

// ── Prüfen. plan = {w, h, k:[Klasse je Feld, Index y*w+x; 0 = kein Weg], a:[Wegart je Feld, wahlweise], eingang:[x,y], dienst:[[x,y]…] (Dienstzugänge, wahlweise),
// richtung (wahlweise, sonst W.laufrichtung), gebaeude:[{id, art:'attraktion'|'bude'|'tuer', x, y, w, h, zugang:[[x,y]…], tor:{ein:[x,y], aus:[x,y]} (Vorfelder),
// haus:{ein:[x,y], aus:[x,y]}, liefer:[x,y]}]}. Gibt {ok, fehler:[{grund,x,y}], hinweise:[…], zahlen:{…}} zurück. ──
function pruefen(plan,W){
 var F=[],H=[],Z={},erg={ok:false,fehler:F,hinweise:H,zahlen:Z},R=W.regeln||{},V=W.werte||{},KL=klassenNachNr(W);
 function melde(g,x,y){var r=R[g];if(r&&r.an===false)return;(r&&r.schwere==='hinweis'?H:F).push({grund:g,x:x==null?null:x,y:y==null?null:y})}
 var w=plan.w|0,h=plan.h|0,N=w*h,MAXS=V.suche||4096;
 if(!(w>0&&h>0)||N>(V.maxFelder||65536)){melde('too_big');return erg}
 var k=plan.k,a=plan.a,G=plan.gebaeude||[],i,j,x,y,s;
 function K(X,Y){return X<0||Y<0||X>=w||Y>=h?0:k[Y*w+X]|0}
 function ix(p){return p&&p[0]>=0&&p[1]>=0&&p[0]<w&&p[1]<h?p[1]*w+p[0]:-1}
 function XY(n){return[n%w,(n/w)|0]}
 // Häuschen und Gebäudeflächen
 var haus=new Int32Array(N).fill(-1),bau=new Int32Array(N).fill(-1);
 G.forEach(function(g,gi){for(y=g.y;y<g.y+g.h;y++)for(x=g.x;x<g.x+g.w;x++)if(x>=0&&y>=0&&x<w&&y<h)bau[y*w+x]=gi;
  if(g.haus){var e=ix(g.haus.ein),o=ix(g.haus.aus);if(e>=0)haus[e]=gi;if(o>=0)haus[o]=gi}});
 // Zählen und Belag
 var n=[0,0,0,0,0],falsch=[];
 for(i=0;i<N;i++){var c=k[i]|0;if(c<1||c>4)continue;n[c]++;
  if(a&&KL[c]&&KL[c].wegarten.indexOf(a[i]|0)<0&&!falsch[c]){falsch[c]=1;melde('wrong_surface',i%w,(i/w)|0)}}
 Z.felder={hauptrundweg:n[HR],nebenweg:n[NW],warteschleife:n[WS],dienstweg:n[DW]};

 // ── Ring: Blöcke b × b aus Hauptrundweg, Stichenden abschneiden (Blattschnitt), Rest = Ring; Innenseite = was von außen nicht erreichbar ist ──
 var b=Math.max(1,(KL[HR]&&KL[HR].breite)|0);
 function kernRechnen(b){var BW=w-b+1,BH=h-b+1,blk=new Uint8Array(Math.max(0,BW*BH)),deg=new Uint8Array(blk.length),q=[],kern=new Uint8Array(N),kernN=0,weg=[],x,y,i,j,s;
  for(y=0;y<BH;y++)for(x=0;x<BW;x++){var voll=1;for(j=0;j<b&&voll;j++)for(i=0;i<b;i++)if(K(x+i,y+j)!==HR){voll=0;break}if(voll)blk[y*BW+x]=1}
  function bn(bx,by){return bx>=0&&by>=0&&bx<BW&&by<BH&&blk[by*BW+bx]}
  for(i=0;i<blk.length;i++)if(blk[i]){x=i%BW;y=(i/BW)|0;for(s=0;s<4;s++)if(bn(x+DX[s],y+DY[s]))deg[i]++;if(deg[i]<=1)q.push(i)}
  for(i=0;i<q.length;i++){var bi=q[i];if(!blk[bi])continue;blk[bi]=0;weg.push(bi);x=bi%BW;y=(bi/BW)|0;
   for(s=0;s<4;s++){var X2=x+DX[s],Y2=y+DY[s];if(bn(X2,Y2)){var b2=Y2*BW+X2;if(--deg[b2]<=1)q.push(b2)}}}
  for(i=0;i<blk.length;i++)if(blk[i]){x=i%BW;y=(i/BW)|0;for(j=0;j<b;j++)for(s=0;s<b;s++){var fi=(y+j)*w+x+s;if(!kern[fi]){kern[fi]=1;kernN++}}}
  var ende=-1;if(kernN)for(i=0;i<weg.length&&ende<0;i++){var wb=weg[i],wx=wb%BW,wy=(wb/BW)|0;
   for(j=0;j<b&&ende<0;j++)for(s=0;s<b;s++)if(!kern[(wy+j)*w+wx+s]){ende=(wy+j)*w+wx+s;break}}
  return{kern:kern,kernN:kernN,ende:ende}}
 var KR=kernRechnen(b);if(!KR.kernN&&b>1)KR=kernRechnen(1);   // schmaler Ring bleibt ein Ring (Hinweis „zu schmal“ kommt unten)
 var kern=KR.kern,kernN=KR.kernN,dick=new Uint8Array(N),BW=w-b+1,BH=h-b+1;
 if(KR.ende>=0)melde('ring_dead_end',KR.ende%w,(KR.ende/w)|0);
 // dick: Feld liegt in irgendeinem vollen Block (vor dem Schnitt)
 for(y=0;y<BH;y++)for(x=0;x<BW;x++){var v2=1;for(j=0;j<b&&v2;j++)for(i=0;i<b;i++)if(K(x+i,y+j)!==HR){v2=0;break}
  if(v2)for(j=0;j<b;j++)for(i=0;i<b;i++)dick[(y+j)*w+x+i]=1}
 for(i=0;i<N;i++)if(k[i]===HR&&!dick[i]){melde('ring_too_narrow',i%w,(i/w)|0);break}
 // außen: Flut vom Planrand über alles, was kein Hauptrundweg ist
 var aussen=new Uint8Array(N),fl=[];
 for(i=0;i<N;i++){x=i%w;y=(i/w)|0;if((x===0||y===0||x===w-1||y===h-1)&&k[i]!==HR){aussen[i]=1;fl.push(i)}}
 for(i=0;i<fl.length;i++){x=fl[i]%w;y=(fl[i]/w)|0;for(s=0;s<4;s++){var ax=x+DX[s],ay=y+DY[s];if(ax<0||ay<0||ax>=w||ay>=h)continue;var ai=ay*w+ax;
  if(!aussen[ai]&&k[ai]!==HR){aussen[ai]=1;fl.push(ai)}}}
 var innenN=0;for(i=0;i<N;i++)if(!aussen[i]&&k[i]!==HR)innenN++;
 var ring=kernN>0&&innenN>0;Z.ring=ring?kernN:0;Z.innen=innenN;
 if(!ring)melde('no_ring');
 // Stücke des Hauptrundwegs
 var stk=new Int32Array(N).fill(-1),nst=0;
 for(i=0;i<N;i++)if(k[i]===HR&&stk[i]<0){var Q=[i];stk[i]=nst;for(j=0;j<Q.length;j++){x=Q[j]%w;y=(Q[j]/w)|0;for(s=0;s<4;s++){var sx=x+DX[s],sy=y+DY[s];
  if(K(sx,sy)===HR&&stk[sy*w+sx]<0){stk[sy*w+sx]=nst;Q.push(sy*w+sx)}}}nst++}
 if(nst>1)melde('ring_split');
 // Parkeingang
 var ei=ix(plan.eingang);
 if(ei<0)melde('no_entrance');
 else if(ring){var am=kern[ei];x=ei%w;y=(ei/w)|0;for(s=0;s<4&&!am;s++){var ex=x+DX[s],ey=y+DY[s];if(ex>=0&&ey>=0&&ex<w&&ey<h&&kern[ey*w+ex])am=1}if(!am)melde('ring_not_at_entrance',x,y)}

 // ── Sackgassen: Blattschnitt über Ring, Nebenweg, Dienstweg und Häuschen; Ziele (Zugang, Tor, Häuschen, Eingang, Dienstzugang, Lieferzugang) bleiben stehen ──
 var ziel=new Uint8Array(N);
 function zielSetz(p){var t=ix(p);if(t>=0)ziel[t]=1}
 zielSetz(plan.eingang);(plan.dienst||[]).forEach(zielSetz);(plan.eingaenge||[]).forEach(zielSetz);   // N12d2b: weitere Parkeingänge sind Ziele
 G.forEach(function(g){(g.zugang||[]).forEach(zielSetz);if(g.tor){zielSetz(g.tor.ein);zielSetz(g.tor.aus)}if(g.liefer)zielSetz(g.liefer)});
 function netz(c){return c===HR||c===NW||c===DW}
 var dg=new Uint8Array(N),lebt=new Uint8Array(N),bq=[];
 for(i=0;i<N;i++)if(netz(k[i])||haus[i]>=0)lebt[i]=1;
 for(i=0;i<N;i++)if(lebt[i]){x=i%w;y=(i/w)|0;for(s=0;s<4;s++){var nx=x+DX[s],ny=y+DY[s];if(nx>=0&&ny>=0&&nx<w&&ny<h&&lebt[ny*w+nx])dg[i]++}
  if(dg[i]<=1&&!ziel[i]&&haus[i]<0)bq.push(i)}
 var ord=new Int32Array(N).fill(-1),nord=0;
 for(i=0;i<bq.length;i++){var c0=bq[i];if(!lebt[c0])continue;lebt[c0]=0;ord[c0]=nord++;x=c0%w;y=(c0/w)|0;
  for(s=0;s<4;s++){var px=x+DX[s],py=y+DY[s];if(px<0||py<0||px>=w||py>=h)continue;var pi=py*w+px;if(lebt[pi]&&--dg[pi]<=1&&!ziel[pi]&&haus[pi]<0)bq.push(pi)}}
 // je abgeschnittenes Stück einmal melden, am Ende (zuerst abgeschnittenes Feld)
 var gem=new Uint8Array(N),sack=0;
 for(i=0;i<N;i++)if(ord[i]>=0&&!gem[i]&&k[i]!==HR){var S=[i],best=i;gem[i]=1;for(j=0;j<S.length;j++){x=S[j]%w;y=(S[j]/w)|0;if(ord[S[j]]<ord[best])best=S[j];
   for(s=0;s<4;s++){var gx=x+DX[s],gy=y+DY[s];if(gx<0||gy<0||gx>=w||gy>=h)continue;var gi2=gy*w+gx;if(ord[gi2]>=0&&!gem[gi2]&&k[gi2]!==HR){gem[gi2]=1;S.push(gi2)}}}
  sack++;melde('dead_end',best%w,(best/w)|0)}
 Z.sackgassen=sack;

 // ── Erreichbarkeit vom Parkeingang für Besucher (Ring, Nebenweg, Häuschen; nie Dienstweg, nie seitlich in eine Schleife) ──
 function besucherFeld(n2){var c=k[n2]|0;return c===HR||c===NW||haus[n2]>=0}
 var erreicht=new Uint8Array(N);
 if(ei>=0&&besucherFeld(ei)){var E=[ei];erreicht[ei]=1;for(i=0;i<E.length&&i<N;i++){x=E[i]%w;y=(E[i]/w)|0;for(s=0;s<4;s++){var rx=x+DX[s],ry=y+DY[s];
  if(rx<0||ry<0||rx>=w||ry>=h)continue;var ri=ry*w+rx;if(!erreicht[ri]&&besucherFeld(ri)){erreicht[ri]=1;E.push(ri)}}}}
 function nachbarKlasse(p,cl){for(var t=0;t<4;t++)if(K(p[0]+DX[t],p[1]+DY[t])===cl)return true;return false}

 // ── Warteschleifen: Stücke, Besitzer ──
 var ws=new Int32Array(N).fill(-1),nws=0,besitzer=[];
 for(i=0;i<N;i++)if(k[i]===WS&&ws[i]<0){var Q2=[i];ws[i]=nws;for(j=0;j<Q2.length;j++){x=Q2[j]%w;y=(Q2[j]/w)|0;for(s=0;s<4;s++){var qx=x+DX[s],qy=y+DY[s];
  if(K(qx,qy)===WS&&ws[qy*w+qx]<0){ws[qy*w+qx]=nws;Q2.push(qy*w+qx)}}}besitzer.push([]);nws++}
 Z.schleifen=nws;

 // ── Mittelpunkt des Rings für die Laufrichtung ──
 var mx=0,my=0;if(ring){for(i=0;i<N;i++)if(kern[i]){mx+=i%w;my+=(i/w)|0}mx/=kernN;my/=kernN}
 var dir=plan.richtung||W.laufrichtung||1;
 function winkel(X,Y){return Math.atan2(Y-my,X-mx)}
 function anRing(p){var st=ix(p);if(st<0)return -1;var seen=new Set([st]),Q3=[st];
  for(var t=0;t<Q3.length&&t<MAXS;t++){var cx=Q3[t]%w,cy=(Q3[t]/w)|0;for(var u=0;u<4;u++){var ux=cx+DX[u],uy=cy+DY[u];if(ux<0||uy<0||ux>=w||uy>=h)continue;var ui=uy*w+ux;
   if(seen.has(ui))continue;seen.add(ui);if(kern[ui])return ui;if(k[ui]===HR||k[ui]===NW)Q3.push(ui)}}return -1}

 // ── je Gebäude ──
 var lat=[],kue=[],GR_=W.gruppen||{};
 G.forEach(function(g,gi){
  if((GR_.latrine||[]).indexOf(g.id)>=0)lat.push(g);if((GR_.garkueche||[]).indexOf(g.id)>=0)kue.push(g);
  if(g.art==='attraktion'&&g.haus){
   var he=g.haus.ein,ha=g.haus.aus;
   [he,ha].forEach(function(p){if(!p)return;var pi2=ix(p);if(pi2<0)return;
    if(!nachbarKlasse(p,HR)&&!nachbarKlasse(p,NW)&&nachbarKlasse(p,DW))melde('visitors_on_service',p[0],p[1]);
    else if(!erreicht[pi2]&&ei>=0)melde('unreachable',p[0],p[1])});
   if(g.tor&&g.tor.aus&&K(g.tor.aus[0],g.tor.aus[1])===DW)melde('visitors_on_service',g.tor.aus[0],g.tor.aus[1]);
   // Schleife
   var tv=g.tor&&g.tor.ein,ti=ix(tv);
   if(ti<0||k[ti]!==WS)melde('queue_missing',tv?tv[0]:g.x,tv?tv[1]:g.y);
   else{var sw=ws[ti],ok2=false;besitzer[sw].push(gi);
    if(he)for(s=0;s<4;s++){var hx=he[0]+DX[s],hy=he[1]+DY[s];if(K(hx,hy)===WS&&ws[hy*w+hx]===sw)ok2=true}
    if(!ok2)melde('queue_missing',tv[0],tv[1])}
   // Laufrichtung
   if(ring&&he&&ha){var re=anRing(he),ra=anRing(ha);
    if(ra<0)melde('exit_off_ring',ha[0],ha[1]);
    else if(re>=0){var d=winkel(ra%w,(ra/w)|0)-winkel(re%w,(re/w)|0);d=Math.atan2(Math.sin(d),Math.cos(d));
     if(Math.abs(d)<1e-6){d=winkel(ha[0],ha[1])-winkel(he[0],he[1]);d=Math.atan2(Math.sin(d),Math.cos(d))}
     if(d*dir<=0)melde('exit_against_flow',ha[0],ha[1])}}
   // direkt am Ring?
   var amR=false;for(x=g.x-1;x<=g.x+g.w&&!amR;x++)for(y=g.y-1;y<=g.y+g.h;y++){if(x>=g.x&&x<g.x+g.w&&y>=g.y&&y<g.y+g.h)continue;if(K(x,y)===HR){amR=true;break}}
   if(amR)melde('attraction_on_ring',g.x,g.y)}
  if(g.art==='bude'){var Zg=(g.zugang||[]).filter(function(p){return ix(p)>=0});
   if(Zg.length&&Zg.every(function(p){return K(p[0],p[1])===DW}))melde('visitors_on_service',Zg[0][0],Zg[0][1]);
   else if(Zg.length&&ei>=0&&!Zg.some(function(p){return erreicht[ix(p)]}))melde('unreachable',Zg[0][0],Zg[0][1]);
   var drin=false;for(y=g.y;y<g.y+g.h&&!drin;y++)for(x=g.x;x<g.x+g.w;x++)if(x>=0&&y>=0&&x<w&&y<h&&!aussen[y*w+x]){drin=true;break}
   if(ring&&drin)melde('stall_inside_ring',g.x,g.y);
   else if(Zg.length&&!Zg.some(function(p){return K(p[0],p[1])===HR}))melde('stall_off_ring',Zg[0][0],Zg[0][1])}
  if(g.liefer&&ix(g.liefer)>=0&&K(g.liefer[0],g.liefer[1])!==DW)melde('delivery_not_on_service',g.liefer[0],g.liefer[1])});
 // Schleifen ohne oder mit mehreren Besitzern, offene Seiten, Ausdehnung
 var weit=V.schleifeAbstand||8,offen=false,zuWeit=false;
 for(i=0;i<N;i++){if(k[i]!==WS)continue;var sw2=ws[i],B2=besitzer[sw2];x=i%w;y=(i/w)|0;
  if(B2.length===0){melde('queue_orphan',x,y);B2.push(-1)}
  else if(B2.length>1&&B2[0]>=0){melde('queue_shared',x,y);B2.unshift(-1)}
  if(!offen&&(nachbarKlasse([x,y],HR)||nachbarKlasse([x,y],DW))){offen=true;melde('queue_open_side',x,y)}
  var gg=B2[B2.length-1]>=0?G[B2[B2.length-1]]:null;
  if(gg&&!zuWeit){var cx2=Math.max(gg.x-x,x-(gg.x+gg.w-1),0),cy2=Math.max(gg.y-y,y-(gg.y+gg.h-1),0);if(Math.max(cx2,cy2)>weit){zuWeit=true;melde('queue_sprawls',x,y)}}}
 // Latrine nie neben der Garküche
 var LA=V.latrineAbstand==null?4:V.latrineAbstand;
 lat.forEach(function(l){kue.some(function(g2){var gx2=Math.max(g2.x-(l.x+l.w),l.x-(g2.x+g2.w),0),gy2=Math.max(g2.y-(l.y+l.h),l.y-(g2.y+g2.h),0);
  if(Math.max(gx2,gy2)<LA){melde('latrine_by_kitchen',l.x,l.y);return true}return false})});
 // Lieferungen kreuzen den Besucherweg: Stellen, an denen Dienstweg an Ring, Nebenweg oder Schleife grenzt (zusammenhängend = eine Stelle)
 var kr=new Uint8Array(N),nkr=0,erst=-1;
 for(i=0;i<N;i++)if(k[i]===DW){x=i%w;y=(i/w)|0;for(s=0;s<4;s++){var c2=K(x+DX[s],y+DY[s]);if(c2===HR||c2===NW||c2===WS){kr[i]=1;break}}}
 for(i=0;i<N;i++)if(kr[i]===1){nkr++;if(erst<0)erst=i;var Q4=[i];kr[i]=2;for(j=0;j<Q4.length;j++){x=Q4[j]%w;y=(Q4[j]/w)|0;for(s=0;s<4;s++){var kx=x+DX[s],ky=y+DY[s];
  if(kx<0||ky<0||kx>=w||ky>=h)continue;var ki=ky*w+kx;if(kr[ki]===1){kr[ki]=2;Q4.push(ki)}}}}
 Z.kreuzungen=nkr;
 if(nkr>(V.kreuzungenMax==null?2:V.kreuzungenMax))melde('deliveries_cross_crowd',erst%w,(erst/w)|0);
 erg.ok=!F.length;return erg}

// ── Bauplan aus gebaeuderegeln.js (plan(), mit Häuschen) als Gebäude dieses Plans ──
function ausBauplan(p,haus){var g={id:p.id,art:p.art==='tuer'||p.art==='teil'?'tuer':p.art,x:p.x,y:p.y,w:p.w,h:p.h,zugang:[],tor:null,haus:null,liefer:null};
 if(p.theke)g.zugang=p.vor.slice(0,p.theke.length);else if(p.tuer)g.zugang=p.vor.slice(0,p.tuer.length);
 if(p.tor){g.tor={ein:p.tor.einVor,aus:p.tor.ausVor};g.haus=haus?{ein:haus.ein,aus:haus.aus}:null}
 if(p.liefer&&p.liefer.art==='seite')g.liefer=p.liefer.vor;
 return g}

// ── Datentafel prüfen (Editor, Tests) ──
function datenPruefen(W){var F=[];function f(id,t){F.push({id:id,text:t})}
 if(!W||W.format!=='at3-wegklassen'){f('format','Format „at3-wegklassen“ fehlt');return{fehler:F}}
 var soll={hauptrundweg:HR,nebenweg:NW,warteschleife:WS,dienstweg:DW};
 Object.keys(soll).forEach(function(id){var c=W.klassen&&W.klassen[id];if(!c){f(id,'Wegklasse fehlt');return}
  if(c.nr!==soll[id])f(id,'Nummer muss '+soll[id]+' sein');
  if(!Array.isArray(c.wegarten)||!c.wegarten.length||c.wegarten.some(function(a){return a<1||a>5||a!==(a|0)}))f(id,'Wegarten ungültig (1–5 aus bau.js)');
  else if(c.wegarten.indexOf(c.standard)<0)f(id,'Standardbelag nicht unter den Wegarten');
  if(!(c.breite>=1))f(id,'Breite ungültig')});
 if(W.klassen&&W.klassen.warteschleife&&W.klassen.warteschleife.wegarten.join()!=='5')f('warteschleife','Warteschleife nur auf dem Queue Path (Wegart 5)');
 ['hauptrundweg','nebenweg','dienstweg'].forEach(function(id){var c=W.klassen&&W.klassen[id];if(c&&c.wegarten.indexOf(5)>=0)f(id,'Queue Path ist nur für Warteschleifen')});
 if(W.klassen&&W.klassen.dienstweg&&W.klassen.dienstweg.besucher!==false)f('dienstweg','Dienstweg muss für Besucher gesperrt sein');
 Object.keys(DE).forEach(function(g){var r=W.regeln&&W.regeln[g];if(!r)f(g,'Regel fehlt');else if(r.schwere!=='fehler'&&r.schwere!=='hinweis')f(g,'Schwere „fehler“ oder „hinweis“')});
 Object.keys(W.regeln||{}).forEach(function(g){if(!DE[g])f(g,'unbekannte Regel')});
 if(![1,-1].includes(W.laufrichtung))f('laufrichtung','1 oder -1');
 return{fehler:F}}

// ── Musterpläne: ein guter Plan (kleiner Ring, Arena innen mit Schleife, Buden außen, Latrine weit weg, Dienstweg hinten) und absichtlich schlechte ──
var BEISPIELE=['gut','sackgasse','gegenstrom','latrine','bude_innen','lieferung_quer','schleife_allein','ring_offen','dienst_besucher','schmal','belag'];
function beispiel(name,W){var w=30,h=22,k=new Array(w*h).fill(0),x,y;
 function S(X,Y,c){if(X>=0&&Y>=0&&X<w&&Y<h)k[Y*w+X]=c}
 for(y=4;y<=17;y++)for(x=4;x<=25;x++)if(x<6||x>23||y<6||y>15)S(x,y,HR);    // Ring 2 breit
 var tor={ein:[16,13],aus:[13,13]},haus={ein:[16,15],aus:[13,15]};          // im Uhrzeigersinn: Ausgang links vom Eingang (unten läuft man nach links)
 if(name==='gegenstrom'){tor={ein:[13,13],aus:[16,13]};haus={ein:[13,15],aus:[16,15]}}
 S(tor.ein[0],13,WS);S(tor.ein[0],14,WS);S(tor.aus[0],13,NW);S(tor.aus[0],14,NW);
 for(x=9;x<=28;x++)S(x,1,DW);for(y=1;y<=9;y++)S(28,y,DW);S(28,0,DW);        // Dienstweg hinter den Buden bis zur Latrine, Dienstzugang oben
 var G=[{id:'fighting-pit',art:'attraktion',x:11,y:8,w:8,h:5,tor:tor,haus:haus},
  {id:'stall-sausage',art:'bude',x:8,y:2,w:3,h:2,zugang:[[9,4],[10,4]],liefer:[9,1]},
  {id:'stall-beer',art:'bude',x:14,y:2,w:3,h:2,zugang:[[15,4]],liefer:[15,1]},
  {id:'torch-store',art:'tuer',x:20,y:2,w:3,h:2,zugang:[[21,1]]},
  {id:'public-latrine',art:'bude',x:26,y:9,w:2,h:2,zugang:[[25,9]],liefer:[28,9]}];
 var p={name:name,w:w,h:h,k:k,eingang:[14,17],dienst:[[28,0]],gebaeude:G};
 if(name==='sackgasse')for(y=18;y<=20;y++)S(14,y,NW);
 if(name==='latrine'){G[4].x=11;G[4].y=2;G[4].zugang=[[12,4]];G[4].liefer=[12,1];for(y=2;y<=9;y++)S(28,y,0)}
 if(name==='bude_innen'){G[2].x=20;G[2].y=8;G[2].zugang=[[21,7]];G[2].liefer=null;S(21,7,NW);S(21,6,NW)}
 if(name==='lieferung_quer')[12,18,23].forEach(function(X){S(X,2,DW);S(X,3,DW)});
 if(name==='schleife_allein'){S(8,9,WS);S(8,10,WS);S(8,11,WS)}
 if(name==='ring_offen')for(x=4;x<=5;x++)for(y=9;y<=11;y++)S(x,y,0);
 if(name==='dienst_besucher'){G[1].zugang=[[9,1],[10,1]];G[1].liefer=null}
 if(name==='schmal')for(x=8;x<=19;x++)S(x,5,0);
 var a=k.map(function(c){return c?(W&&W.klassen?klassenNachNr(W)[c].standard:[0,4,2,5,2][c]):0});
 if(name==='belag')a[13*w+tor.ein[0]]=2;                                       // Schleife auf Kies statt Queue Path
 p.a=a;return p}
// Was jedes schlechte Beispiel mindestens melden muss (Tests, Editor)
var ERWARTET={sackgasse:'dead_end',gegenstrom:'exit_against_flow',latrine:'latrine_by_kitchen',bude_innen:'stall_inside_ring',lieferung_quer:'deliveries_cross_crowd',
 schleife_allein:'queue_orphan',ring_offen:'no_ring',dienst_besucher:'visitors_on_service',schmal:'ring_too_narrow',belag:'wrong_surface'};
// ── N12c2b2: Plan aus der gebauten Wegschicht (bau.js, Weltkern). o = {x, y, w, h (Weltfelder, h·w ≤ werte.maxFelder), weg(X,Y) → Wegbyte,
// strasse(X,Y) → Weltstraße? (wahlweise, für den Parkeingang), eingang:[X,Y] (wahlweise), anlagen:[attraktion.js kurz()…], wx (Weltbreite)}.
// Klasse wie wegzeug.js klasse: Bits 6–7 (1 Hauptrundweg, 2 Nebenweg, 3 Dienstweg), sonst aus dem Belag (Pflaster/Steinstraße Ring, Kies/Trampelpfad Nebenweg),
// Queue Path = Warteschleife; ausgetretener Pfad (Bit 3) zählt nicht. Geplante und halb gebaute Wege zählen mit (Prüfung des Plans). ──
function klasseWeg(v){var a=v&7;if(!a||(v&8))return 0;if(a===5)return WS;var b=(v>>6)&3;if(b)return b===3?DW:b;return a>=3?HR:NW}
function ausWelt(o){var w=o.w|0,h=o.h|0,N=w*h,WX=o.wx||614400,k=new Array(N),a=new Array(N),i,X,Y;
 function lok(p){if(!p)return null;var lx=p[0]-o.x;if(lx<0)lx+=WX;else if(lx>=WX)lx-=WX;var ly=p[1]-o.y;return lx<0||ly<0||lx>=w||ly>=h?null:[lx,ly]}
 for(i=0;i<N;i++){X=(o.x+i%w)%WX;Y=o.y+((i/w)|0);var v=o.weg(X,Y)|0;k[i]=klasseWeg(v);a[i]=v&7}
 var ein=o.eingang?lok(o.eingang):null;
 if(!ein&&o.strasse)for(var c=HR;c<=NW&&!ein;c++)for(i=0;i<N&&!ein;i++){if(k[i]!==c)continue;var x=i%w,y=(i/w)|0;
  for(var s=0;s<4;s++){var nx=x+DX[s],ny=y+DY[s];if(nx>=0&&ny>=0&&nx<w&&ny<h&&k[ny*w+nx])continue;if(o.y+ny>=0&&o.strasse((o.x+nx+WX)%WX,o.y+ny)){ein=[x,y];break}}}   // Straße auch knapp außerhalb des Rechtecks
 var G=(o.anlagen||[]).map(function(r,gi){var p=lok([r.x,r.y]);if(!p)return null;
  return{id:r.id||('anlage'+gi),art:'attraktion',x:p[0],y:p[1],w:r.w,h:r.h,zugang:[],tor:r.tor?{ein:lok(r.tor[0]),aus:lok(r.tor[1])}:null,haus:{ein:lok(r.ein),aus:lok(r.aus)},liefer:null}}).filter(Boolean);
 return{w:w,h:h,k:k,a:a,eingang:ein,gebaeude:G,ox:o.x,oy:o.y}}
// Prüfen über der Welt: Gründe mit Weltfeldern statt Planfeldern
function welt(o,W){var pl=ausWelt(o),e=pruefen(pl,W),WX=o.wx||614400;
 function um(L){L.forEach(function(f){if(f.x!=null){f.x=(f.x+pl.ox)%WX;f.y+=pl.oy}})}um(e.fehler);um(e.hinweise);
 e.zahlen.eingang=pl.eingang?[(pl.eingang[0]+pl.ox)%WX,pl.eingang[1]+pl.oy]:null;e.zahlen.feld={x:o.x,y:o.y,w:pl.w,h:pl.h};return e}
function text(g){return DE[g]||g}

var PS={HR:HR,NW:NW,WS:WS,DW:DW,pruefen:pruefen,ausWelt:ausWelt,welt:welt,klasseWeg:klasseWeg,ausBauplan:ausBauplan,datenPruefen:datenPruefen,beispiel:beispiel,BEISPIELE:BEISPIELE,ERWARTET:ERWARTET,text:text,DE:DE};
if(typeof module!=='undefined'&&module.exports)module.exports=PS;else root.AT3PFAD=PS;
})(typeof self!=='undefined'?self:this);
