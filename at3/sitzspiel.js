// WAS DIE DATEI TUT: N12i1c2 Sitzbilder im Spiel (Thomas 01.12.2026): Karte (weltkarte.js) und First Person (fpspiel.js) zeichnen Sitzende mit den ganzen Sitzbildern aus
// N12i1c1 (sitzbild.js, gezeichnet im Kampfkern, Auftrag ksitz) statt des abgeschnittenen Oberkörpers; gleich für Arena-Zuschauer (AR2/AR4/N12j) und Theatergäste (N12i1b).
// Sitzregeln (sitzregeln.js): Anker = Sitzpunkt (Regel 1), Kartenrichtung rechts/links wie bisher (Regel 2), Plätze und Verdecken liefern die Anlagen unverändert (Regeln 3–5),
// Hinsetzen und Aufstehen über das Übergangsbild „halb“ für 0,25 s, Füße bleiben dabei stehen (Regel 6). Kosten wie heute: fertige Blätter, beim Zeichnen nur drawImage bzw.
// ein einmal gemerkter Ausschnitt in Farbnummern (First Person). Fehlt ein Blatt, zeichnet der Aufrufer das alte Bild weiter und das Blatt wird nachbestellt (beiFehlt).
// Läuft im Hauptkern. Geladen erst mit den ersten Zuschauern (spiel.js). Notausschalter ?n12i1c2=0 (Datei wird nicht geladen, alles wie vorher).
'use strict';
(function(G){
var U=250,                                   // Übergang in ms (sitzregeln.js UEBERGANG_S, Vorschlag Regel 11)
 NAH_MAX={2:20,4:8},                         // höchstens so viele Typen je Nahstufe im Speicher (wie die Nahblätter der Zuschauer)
 MASS={},VM=null,T=new Map(),N={2:new Map(),4:new Map()},SEEN={2:new Map(),4:new Map()},n4T=0,FEHLT={},NFEHLT={2:{},4:{}},ST=new Map(),FPC=new Map(),meldT=0,pruefT=0,
 Z={an:true,U:U,mess:{karte:0,fp:0,alt:0,blaetter:0,nah:0,ms:0,auftraege:0},beiFehlt:null};
function rgb(){var S=G.AT3_64,f=S.PALETTEN[S.PALETTE].farben;return f.map(function(h){if(Array.isArray(h))return h;h=String(h).replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]})}
function bild(w,h,p64,R){var c=G.document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data;
 for(var i=0;i<p64.length;i++){var n=p64[i];if(n===255)continue;var q=R[n],o=i*4;d[o]=q[0];d[o+1]=q[1];d[o+2]=q[2];d[o+3]=255}x.putImageData(im,0,0);return c}
function melden(t){if(!Z.beiFehlt||t-meldT<300)return;meldT=t;setTimeout(Z.beiFehlt,0)}
// Nächster Auftrag an den Kampfkern: erst fehlende Kartenblätter (1× + First Person, höchstens 8 Typen), dann Nahblätter (2×: 4 Typen, 4×: einer). null = nichts fehlt
Z.auftrag=function(){var L=Object.keys(FEHLT).map(Number).filter(function(i){return !T.has(i)});if(L.length)return{btypen:L.slice(0,8),stufen:[1],vh:true};
 for(var s=4;s>=2;s-=2){var M=N[s],K=Object.keys(NFEHLT[s]).map(Number).filter(function(i){return !M.has(i)&&T.has(i)});if(K.length)return{btypen:K.slice(0,s===4?1:4),stufen:[s],vh:false}}return null};
// Antwort des Kampfkerns übernehmen (sitzbild.js karte): {stufen:{1|2|4:{fw,fh,ax,ay}}, vhMass, blaetter:[{pid, s1|s2|s4:{w,h,p64,fuss}, vh}]}
Z.blaetter=function(r){if(!r||!r.blaetter)return;var t=G.performance.now(),R=rgb();Object.keys(r.stufen||{}).forEach(function(s){MASS[s]=r.stufen[s]});if(r.vhMass)VM=r.vhMass;
 r.blaetter.forEach(function(b){var id=b.pid;delete FEHLT[id];
  if(b.s1){T.set(id,{c1:bild(b.s1.w,b.s1.h,b.s1.p64,R),p1:b.s1.p64,w1:b.s1.w,f1:b.s1.fuss,vh:b.vh||null});FPC.delete(id);Z.mess.blaetter++}
  [2,4].forEach(function(s){var B=b['s'+s];if(!B)return;delete NFEHLT[s][id];var M=N[s];M.set(id,{c:bild(B.w,B.h,B.p64,R),f:B.fuss});Z.mess.nah++;
   raeumen(s,t)})});
 Z.mess.ms+=G.performance.now()-t;Z.mess.auftraege++};
// Nahblätter: höchstens NAH_MAX je Stufe; raus kommt nur ein Typ, der seit 2 s nicht mehr im Bild war (sonst kein neuer Auftrag, Ersatz 2× doppelt bzw. 1× groß)
function alt2(s,t){var a=null,at=t-2000;N[s].forEach(function(v,k){var w=SEEN[s].get(k)||0;if(w<at){at=w;a=k}});return a}
function raeumen(s,t){while(N[s].size>NAH_MAX[s]){var a=alt2(s,t);if(a==null)break;N[s].delete(a)}}
function nahPlatz(s,t){var n=N[s].size+Object.keys(NFEHLT[s]).length;return n<NAH_MAX[s]||alt2(s,t)!=null}
// Regel 6: Zustand eines Gasts je Nummer. Gibt {halb, sx, sy, re, auf} zurück (sitzt oder steht gerade auf bzw. setzt sich), sonst null.
// Erstes Sehen im Sitzen gilt als „sitzt schon lange“ (kein Übergang beim Laden). Aufstehen: Füße bleiben am Fußpunkt der neuen Lage.
Z.zustand=function(id,sitzt,t,sx,sy,re){var e=ST.get(id);if(!e){e={s:sitzt,t:-1e9,re:re};ST.set(id,e)}else if(e.s!==sitzt){e.s=sitzt;e.t=t}e.seen=t;
 if(t-pruefT>4000){pruefT=t;ST.forEach(function(v,k){if(t-v.seen>3000)ST.delete(k)})}
 var jung=t-e.t<U;if(sitzt){e.re=re;return{halb:jung,sx:sx,sy:sy,re:re,auf:false}}
 return jung?{halb:true,sx:sx,sy:sy,re:e.re,auf:true}:null};
// Karte: zeichnet den Sitzenden (Anker Sitzpunkt sx, sy; beim Aufstehen Anker Fußpunkt). nS = Nahstufe (0, 2, 4), Z = Verkleinerung der Karte. false = Blatt fehlt
Z.karte=function(g,typ,z,nS,Zm){var Tt=T.get(typ),t=G.performance.now();if(!Tt){FEHLT[typ]=1;melden(t);Z.mess.alt++;return false}
 var p=z.halb?1:0,m,c,q=1,f;
 if(nS===4)n4T=t;else if(N[4].size&&t-n4T>3000){N[4].clear();SEEN[4].clear()}      // 4×-Blätter nur auf 4× im Speicher (wie die Nahblätter der Zuschauer)
 if(nS){var s=nS,Q=N[s].get(typ);SEEN[s].set(typ,t);if(!Q&&!NFEHLT[s][typ]&&nahPlatz(s,t)){NFEHLT[s][typ]=1;melden(t)}if(!Q){if(s===4){Q=N[2].get(typ);if(Q){s=2;q=2}}}
  if(Q&&MASS[s]){m=MASS[s];f=z.auf&&Q.f&&Q.f[p]?Q.f[p][1]*q:0;
   g.drawImage(Q.c,p*m.fw,z.re*m.fh,m.fw,m.fh,Math.round(z.sx-m.ax*q),Math.round(z.sy-f-m.ay*q),m.fw*q,m.fh*q);Z.mess.karte++;return true}}
 m=MASS[1];if(!m){Z.mess.alt++;return false}f=z.auf&&Tt.f1&&Tt.f1[p]?Tt.f1[p][1]/Zm:0;
 g.drawImage(Tt.c1,p*m.fw,z.re*m.fh,m.fw,m.fh,Math.round(z.sx-m.ax/Zm),Math.round(z.sy-f-m.ay/Zm),Math.max(1,Math.round(m.fw/Zm)),Math.max(1,Math.round(m.fh/Zm)));Z.mess.karte++;return true};
// First Person: Bild in Farbnummern {w,h,ax,ay,px,k} (wie fpspiel.js besNr), einmal je Typ und Bild ausgeschnitten. blick: 'vorn' | 'hinten' | 'seite'; row 0 rechts, 1 links
Z.fp=function(typ,blick,row,halb){var Tt=T.get(typ);if(!Tt){FEHLT[typ]=1;melden(G.performance.now());return null}
 var p=halb?1:0,k=blick+row+p,c=FPC.get(typ);if(!c){c={};FPC.set(typ,c)}if(c[k]){Z.mess.fp++;return c[k]}
 var src,sw,x0,y0,w,h,ax,ay;
 if(blick!=='seite'){if(!Tt.vh||!VM)return null;w=VM.fw;h=VM.fh;ax=VM.ax;ay=VM.ay;src=Tt.vh.p64;sw=Tt.vh.w;x0=((blick==='hinten'?2:0)+p)*w;y0=0}
 else{var m=MASS[1];if(!m)return null;w=m.fw;h=m.fh;ax=m.ax;ay=m.ay;src=Tt.p1;sw=Tt.w1;x0=p*w;y0=row*h}
 var px=new Uint8Array(w*h);for(var y=0;y<h;y++)for(var x=0;x<w;x++)px[y*w+x]=src[(y0+y)*sw+x0+x];Z.mess.fp++;return c[k]={w:w,h:h,ax:ax,ay:ay,px:px,k:(blick==='vorn'?'v3':blick==='hinten'?'v7':'k'+row)+(p?'h':'')+'n'}};      // Schlüssel wie bisher (v3 vorn, v7 hinten, k Seite), n = neues Sitzbild
Z.hat=function(typ,s){return s>1?N[s].has(typ):T.has(typ)};
Z.info=function(){return{typen:T.size,nah2:N[2].size,nah4:N[4].size,fehlt:Object.keys(FEHLT).length,mass:MASS,vh:VM,gaeste:ST.size,mess:Object.assign({},Z.mess)}};
Z.vergessen=function(){T.clear();N[2].clear();N[4].clear();FPC.clear();ST.clear();FEHLT={};NFEHLT={2:{},4:{}}};
G.AT3SITZSPIEL=Z;
})(typeof self!=='undefined'?self:globalThis);
