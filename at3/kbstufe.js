// WAS DIE DATEI TUT: Weitere Ausbaustufen als Gesamtpaket (Schritt N12e3, AT3_NEUAUSRICHTUNG.md 3.4 „Ausbaustufen“). Der Komplettbau (komplettbau.js)
// baut seit N12e1 nur die erste Stufe („First Loop“); diese Datei erlaubt ihm die Stufen 2–4 (Second Thoughts, Quarters, Grand Circuit). Sie prüft vor dem
// Bau nur, ob die Stufe dran ist: vorher() = Reihenfolge (Stufe n baut nur auf fertiger Stufe n−1, alle Gebäude fertig, keine offenen Wege) und grüne
// Erfolgsprüfung aus dem echten Park (masterpark.js zuletzt(), N12d2c1; erst dann steht die Stufe am Plantisch). pfad() = Path sense über den gebauten Park
// samt der neuen Stufe: Breitensuche vom Parkeingang über alle Besucherwege (wie die Erfolgsprüfung: Dienstweg nie, Warteschleife nur über die Häuschen
// betreten und verlassen, nie von Häuschen zu Häuschen); jedes Häuschen (alt und neu) muss erreichbar bleiben (sonst „exit_blocked“/„entry_blocked“), jeder
// neue Besucherweg auch („unreachable“), und keine Warteschleife darf zwei Attraktionen verbinden oder an zwei Eingangshäuschen hängen („cross_link“).
// Der Bauwert der Stufe kommt aus der Geistervorschau (masterpark.js geist(): Wachsen aus dem gebauten Park, gebaute Wege und Gebäude fallen weg).
// Kerne: nur im Weltkern, einmal je Bestätigung; Breitensuche nur im Rechteck um den Park (höchstens MAX_FELDER Felder), nie mit der Welt (Regel 14).
// Notausschalter ?n12e3=0 (Befehl für Stufen ab 2 wird mit „off“ abgelehnt, Plantisch zeigt den Knopf gesperrt wie vor N12e3).
// Wiederverwendet: Wegschicht und Wegklassen aus bau.js, Breitensuche und Häuschenregel aus masterpark.js zustand(), Erfolgsprüfung aus masterplan.js.
(function(root){
'use strict';
var ST=64, WX=ST*9600, MAX_FELDER=400000, RAND=2;
var AUS=!!(root.location&&/[?&]n12e3=0/.test(root.location.search||''));
function req(f){return typeof require==='function'?require('./'+f):null}
function BAU(){return root.AT3BAU||req('bau.js')}
function MPK(){return root.AT3MPARK||(typeof module!=='undefined'&&module.exports?req('masterpark.js'):null)}
function um(X){X%=WX;return X<0?X+WX:X}

// ── Ist die Stufe dran? null = ja, sonst Grund ──
function vorher(z,w){var k=z.kb;if(AUS)return'off';if(!k||k.stufe<1)return'order';if(k.stufe>=w.stufe)return'already';if(k.stufe!==w.stufe-1)return'order';
 if(k.offen||k.bauten.some(function(b){return !b.fertig}))return'not_finished';
 var M=MPK(),e=M&&M.zuletzt?M.zuletzt():null;if(!e||e.gebaut!==k.stufe||e.naechste!==w.stufe-1)return'not_green';return null}

// ── Path sense über den gebauten Park samt neuer Stufe (ändert nichts). k = z.kb (alter Park), w = Bauwert der Stufe. null = gut, sonst {grund,x,y} ──
function pfad(z,w){var k=z.kb,B=BAU(),C=new Map(),i,j;
 // Alles in Weltfeldern sammeln; Rahmen = Rechteck um alle Teile (Versatz gegen k.x0 wegen der Welt-Umrundung)
 var Bt=[];k.bauten.forEach(function(b){Bt.push({x0:k.x0,y0:k.y0,b:b,neu:0})});w.bauten.forEach(function(b){Bt.push({x0:w.x0,y0:w.y0,b:b,neu:1})});
 var NW=[];for(i=0;i<w.wege.length;i+=3)NW.push(um(w.x0+w.wege[i]),w.y0+w.wege[i+1],w.wege[i+2]);
 var ax=1e9,ay=1e9,bx=-1e9,by=-1e9;function box(X,Y){var dx=um(X)-k.x0;if(dx>WX/2)dx-=WX;if(dx<ax)ax=dx;if(dx>bx)bx=dx;if(Y<ay)ay=Y;if(Y>by)by=Y}
 Bt.forEach(function(e){box(e.x0+e.b.x,e.y0+e.b.y);box(e.x0+e.b.x+e.b.w-1,e.y0+e.b.y+e.b.h-1);[e.b.ein,e.b.aus].forEach(function(p){if(p)box(e.x0+p[0],e.y0+p[1])})});
 for(i=0;i<k.wege.length;i+=2)box(k.wege[i],k.wege[i+1]);for(i=0;i<NW.length;i+=3)box(NW[i],NW[i+1]);
 var cx=um(k.x0+((k.rw||160)>>1)),cy=k.y0+((k.rh||128)>>1);      // SB11: Mitte bleibt nach dem Verschiebenbox(cx,cy);
 ax-=RAND;ay-=RAND;bx+=RAND;by+=RAND;var W=bx-ax+1,H=by-ay+1;if(W*H>MAX_FELDER)return{grund:'too_big',x:um(k.x0),y:k.y0};
 function ix(X,Y){var dx=um(X)-k.x0;if(dx>WX/2)dx-=WX;dx-=ax;var dy=Y-ay;return dx<0||dy<0||dx>=W||dy>=H?-1:dy*W+dx}
 function XY(n){return[um(k.x0+ax+n%W),ay+((n/W)|0)]}
 // Feldart: 0 nichts, 1 Besucherweg, 2 Warteschleife, 3 Dienstweg, 4 Häuschen, 5 Gebäude. Besitzer der Häuschen: Gebäude-Nummer, ein/aus
 var A=new Uint8Array(W*H),own=new Int16Array(W*H).fill(-1),einH=new Uint8Array(W*H),neuW=new Uint8Array(W*H);
 function art(v){if(!v)return 0;if((v&7)===5)return 2;if((v>>6)===B.KLASSE.dienstweg)return 3;return 1}
 for(var n=0;n<W*H;n++){var p=XY(n),v=z.bau?B.wegAt(z,p[0],p[1]):0;if(v){if(!(v&8))A[n]=art(v)}else if(B.wegTyp(z,p[0],p[1],C)>=10)A[n]=1}
 for(i=0;i<NW.length;i+=3){var q=ix(NW[i],NW[i+1]);if(q>=0){A[q]=art(NW[i+2]);neuW[q]=1}}
 Bt.forEach(function(e,gi){var b=e.b;for(j=0;j<b.h;j++)for(var q2=0;q2<b.w;q2++){var c=ix(e.x0+b.x+q2,e.y0+b.y+j);if(c>=0){A[c]=5;own[c]=gi}}
  [['ein',1],['aus',0]].forEach(function(s){var p2=b[s[0]];if(!p2)return;var c2=ix(e.x0+p2[0],e.y0+p2[1]);if(c2>=0){A[c2]=4;own[c2]=gi;einH[c2]=s[1]}})});
 // Parkeingang: Besucherweg des Parks (alt oder neu) am nächsten zur Mitte des Rahmens (= Startplatz, wie gelaende())
 var start=-1,bd=1e9;function kand(X,Y){var c=ix(X,Y);if(c<0||A[c]!==1)return;var dx=Math.abs(um(X)-cx);dx=Math.min(dx,WX-dx);var dd=dx+Math.abs(Y-cy);if(dd<bd){bd=dd;start=c}}
 for(i=0;i<k.wege.length;i+=2)kand(k.wege[i],k.wege[i+1]);if(start<0)for(i=0;i<NW.length;i+=3)kand(NW[i],NW[i+1]);
 if(start<0){var s0=XY(0);return{grund:'no_entrance',x:s0[0],y:s0[1]}}
 // Breitensuche wie masterpark.js zustand()
 var seen=new Uint8Array(W*H),Q=new Int32Array(W*H),qh=0,qt=0;seen[start]=1;Q[qt++]=start;
 while(qh<qt){var c3=Q[qh++],x=c3%W,y=(c3/W)|0;for(var r=0;r<4;r++){var nx=x+(r===1?1:r===3?-1:0),ny=y+(r===0?1:r===2?-1:0);if(nx<0||ny<0||nx>=W||ny>=H)continue;
  var nn=ny*W+nx;if(seen[nn])continue;var a=A[c3],b2=A[nn];if(b2!==1&&b2!==2&&b2!==4)continue;
  if(a===4&&b2===4)continue;if(a!==4&&b2!==4&&(a===2)!==(b2===2))continue;seen[nn]=1;Q[qt++]=nn}}
 // 1. Häuschen erreichbar (alte zuerst: ein blockierter Ausgang des gebauten Parks wiegt schwerer), 2. neue Besucherwege erreichbar
 for(var pass=0;pass<2;pass++)for(n=0;n<W*H;n++)if(A[n]===4&&!seen[n]&&Bt[own[n]].neu===pass){var h=XY(n);return{grund:einH[n]?'entry_blocked':'exit_blocked',x:h[0],y:h[1]}}
 for(n=0;n<W*H;n++)if(neuW[n]&&A[n]===1&&!seen[n]){var u=XY(n);return{grund:'unreachable',x:u[0],y:u[1]}}
 // 3. Querverbindung: jede Warteschleife (zusammenhängende Queue-Path-Felder) hängt an höchstens einem Eingangshäuschen und an Häuschen höchstens eines Gebäudes
 var komp=new Int32Array(W*H).fill(-1),kn=0;
 for(n=0;n<W*H;n++){if(A[n]!==2||komp[n]>=0)continue;var L=[n],ein=new Set(),wer=-1,quer=false;komp[n]=kn;
  for(var li=0;li<L.length;li++){var c4=L[li],x4=c4%W,y4=(c4/W)|0;for(r=0;r<4;r++){var mx=x4+(r===1?1:r===3?-1:0),my=y4+(r===0?1:r===2?-1:0);if(mx<0||my<0||mx>=W||my>=H)continue;var m=my*W+mx;
   if(A[m]===2&&komp[m]<0){komp[m]=kn;L.push(m)}else if(A[m]===4&&einH[m]){var gx=Bt[own[m]].b,gk=Bt[own[m]].x0+':'+gx.id+':'+gx.x+':'+gx.y;if(wer===-1)wer=gk;else if(wer!==gk)quer=true;ein.add(m)}}}
  kn++;var neuDa=L.some(function(c){return neuW[c]});if(neuDa&&(quer||ein.size>1)){var qq=XY(L[0]);return{grund:'cross_link',x:qq[0],y:qq[1]}}}
 return null}

// N12h2: „Path sense“ der Bauleiste über den ganzen gebauten Park (ohne neue Stufe): alle gebauten Wege zählen wie neue, damit auch unerreichbare Wege und
// Querverbindungen von Warteschleifen gemeldet werden; an = Arena-Anlage (attraktion.js kurz) zählt als weiteres Gebäude mit Häuschen. Antwort wie pfadsinn.js welt(): {ok, fehler:[{grund,x,y}], hinweise:[], zahlen:{park}}; null ohne Park.
function park(z,an){var k=z.kb,B=BAU(),i;if(!k||!k.stufe)return null;var W=[];
 function rel(p){var dx=um(p[0])-um(k.x0);if(dx>WX/2)dx-=WX;else if(dx<-WX/2)dx+=WX;return[dx,p[1]-k.y0]}      // Arena-Anlage (attraktion.js kurz) als Gebäude mit Häuschen dazu
 var Ga=an&&an.x>=0?[{id:'arena',x:rel([an.x,an.y])[0],y:an.y-k.y0,w:an.w,h:an.h,ein:an.ein?rel(an.ein):null,aus:an.aus?rel(an.aus):null}]:[];
 for(i=0;i<k.wege.length;i+=2){var dx=um(k.wege[i])-um(k.x0);if(dx>WX/2)dx-=WX;else if(dx<-WX/2)dx+=WX;W.push(dx,k.wege[i+1]-k.y0,B.wegAt(z,k.wege[i],k.wege[i+1])|0)}
 var f=pfad(z,{x0:k.x0,y0:k.y0,bauten:Ga,wege:W});return{ok:!f,fehler:f?[f]:[],hinweise:[],zahlen:{park:k.stufe,wege:W.length/3,bauten:k.bauten.length,arena:Ga.length}}}
var KBS={vorher:vorher,pfad:pfad,park:park,aus:function(v){if(v!=null)AUS=!!v;return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=KBS;else root.AT3KBSTUFE=KBS;
})(typeof self!=='undefined'?self:this);
