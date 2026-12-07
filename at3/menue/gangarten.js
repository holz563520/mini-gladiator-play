// WAS DIE DATEI TUT: Seite „Gangarten“ im Menü Grafik des AT3-Master-Editors (Schritt BW0, BEWEGUNG_FAHRPLAN.md; erst beim Antippen geladen). Alle 11 Gangarten aus gang.js laufen
// nebeneinander im Rundweg, Gemüt und Pause umschaltbar, dazu ein Gewimmel vorher/nachher mit denselben Leuten und die Tätigkeitstexte (sprache/gang-en.json).
// Figuren: echte Kartenblätter der Besuchertypen (Kampfkern, figurbild.js karte). Gezeichnet wie im Spiel (weltkarte.js besucherMalen). Nichts davon kommt in einen Spielstand.
var AT3_GANGARTEN=(function(){
'use strict';
var S=window.AT3_64,KA=window.AT3Kampf,GA=window.AT3GANG,V=((document.currentScript&&document.currentScript.src||'').match(/[?&]v=([^&]*)/)||[])[1]||'',E={gm:-1,pz:0,alt:false};
var TYP=[10,13,16,8,17,5,11,9,6,12,3],BT=[3,5,6,8,9,10,11,12,13,16,17,37];      // je Gangart ein passender Besuchertyp (Typ % 20 → Stand); BT: Blätter, die die Seite braucht
var STAND=['Bauer','Bauerntölpel','Tagelöhner','Handwerker','Händler','Bürger','Edelmann'];
var GM=['ruhig','froh','begeistert','ungeduldig','grantig','wütend','müde','berauscht'],PZ=['keine','stehen','umschauen','ausruhen','staunen','warten'];
var SPRUCH=['Ein Fuß, dann der andere. Solange beide da sind.','Hat Zeit. Der Totengräber auch.','Spät dran oder auf der Flucht, von hier aus nicht zu unterscheiden.','Der Körper geht, der Rest liegt noch im Stroh.',
 'Nase oben. Darum tritt er auch in alles hinein.','Hebt die Füße nur, wenn eine Leiche im Weg liegt.','Jemand wird gleich bedauern, gegrüßt zu haben.','Das andere Bein war das bessere. War.',
 'Der Weg ist breit genug. Er braucht ihn ganz.','Links, rechts, links, Massengrab.','Dritte Reihe, Blut im Gesicht, glücklichster Tag seines Lebens.'];
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function blattBild(b,rgb){var c=document.createElement('canvas');c.width=b.w;c.height=b.h;var x=c.getContext('2d'),im=x.createImageData(b.w,b.h);for(var i=0;i<b.p64.length;i++){var n=b.p64[i];if(n===255)continue;var q=rgb[n],o=i*4;im.data[o]=q[0];im.data[o+1]=q[1];im.data[o+2]=q[2];im.data[o+3]=255}x.putImageData(im,0,0);return c}
// Boden: n × m Felder, Weg = am Rand des Rechtecks
function boden(n,m){var c=document.createElement('canvas');c.width=(n+m)*32+16;c.height=(n+m)*16+40;var x=c.getContext('2d'),P=S.PALETTEN[S.PALETTE].farben,gr=P[S.naechste(104,138,68,S.PALETTE)],we=P[S.naechste(190,164,118,S.PALETTE)],ra=P[S.naechste(150,124,84,S.PALETTE)];
 for(var i=0;i<n;i++)for(var j=0;j<m;j++){var X=(i-j)*32+m*32+8,Y=(i+j)*16+34,w=i===0||j===0||i===n-1||j===m-1;x.fillStyle=w?we:gr;x.beginPath();x.moveTo(X,Y);x.lineTo(X+32,Y+16);x.lineTo(X,Y+32);x.lineTo(X-32,Y+16);x.closePath();x.fill();if(w){x.strokeStyle=ra;x.lineWidth=.5;x.stroke()}}
 return c}
// Lage auf dem Rundweg (Feldmitten) bei Weglänge q: [x, y, Richtung 0 +x, 1 +y, 2 −y, 3 −x]
function rund(q,n,m){var a=n-1,b=m-1,U=2*(a+b);q=((q%U)+U)%U;if(q<a)return[q+.5,.5,0];q-=a;if(q<b)return[a+.5,q+.5,1];q-=b;if(q<a)return[a+.5-q,b+.5,3];return[.5,b+.5-(q-a),2]}
function figur(x,F,e,id,t,geht,alt,m){var K=E.K,dx=(e.x-e.y)*32+m*32+8,dy=(e.x+e.y)*16+34,fr,re=e.dir===0||e.dir===2?0:1;
 if(alt)fr=geht?K.gehen+((Math.floor(t/110)+id)%8):K.stehen;
 else{var L=GA.lage(e,id,t,geht),a=K[L.spalte];dx+=(L.ox-L.oy)*32+L.schl;dy+=(L.ox+L.oy)*16-L.bob;fr=a==null||(a+L.takt+1)*K.w>F.width?K.stehen:a+L.takt}
 x.drawImage(F,fr*K.w,re*K.h,K.w,K.h,Math.round(dx-K.ax),Math.round(dy-K.ay),K.w,K.h)}
function bild(t){if(!E.el||!document.body.contains(E.karten[0].cv)){E.lauft=false;return}var dt=Math.min(100,t-(E.t||t));E.t=t;
 E.karten.forEach(function(k,i){var x=k.cv.getContext('2d'),G=GA.GANG[i],geht=!E.pz;if(geht)k.q+=dt/1000*(E.alt?1:G.tempo/100);var L=rund(k.q,3,3);k.e.x=L[0];k.e.y=L[1];k.e.dir=L[2];k.e.pz=E.pz;x.clearRect(0,0,k.cv.width,k.cv.height);x.drawImage(E.b3,0,0);
  figur(x,E.F[TYP[i]],k.e,900+i,t,geht,E.alt,3)});
 ['alt','neu'].forEach(function(art){var cv=E.gew[art],x=cv.getContext('2d');x.clearRect(0,0,cv.width,cv.height);x.drawImage(E.bg,0,0);
  E.leute.forEach(function(p){var L=rund(p.q,6,5),e=p[art];e.x=L[0];e.y=L[1];e.dir=L[2];e.gm=E.gm<0?0:E.gm;e.pz=p.steht?E.pz:0});
  E.leute.slice().sort(function(a,b){return(a[art].x+a[art].y)-(b[art].x+b[art].y)}).forEach(function(p){figur(x,E.F[p.typ],p[art],p.id,t,!(E.pz&&p.steht),art==='alt',5)})});
 E.leute.forEach(function(p){if(!(E.pz&&p.steht))p.q+=dt/1000*p.v});
 requestAnimationFrame(bild)}
function wahl(){E.karten.forEach(function(k,i){var wer=E.gm<0?[]:STAND.filter(function(n,s){return GA.gangWahl({stand:s,talent:40,gm:E.gm})===i});k.wer.textContent=wer.length?'So gehen: '+wer.join(', '):'';k.el.classList.toggle('an',!!wer.length)})}
function messen(){var n=50000,e={x:0,y:0,typ:0,gm:0,pz:0,ga:-1},t0=performance.now(),s=0;for(var i=0;i<n;i++){e.typ=i%60;e.x=i%97;e.y=(i%500)*.01;e.gm=i&7;s+=GA.lage(e,5000+i%500,1000+(i/500|0)*16,true).ox}
 var ms=(performance.now()-t0)/n;E.kosten=ms;E.el.querySelector('#bwMess').textContent=(ms*1000).toFixed(2).replace('.',',')+' µs je Figur und Bild (erlaubt: 5 µs)';return s}
function zeigen(T){var el=E.el,G=GA.GANG,h='<style>.bwK{display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:8px}.bwK>div{border:1px solid #a08a5a;padding:4px;font-size:12px}.bwK>div.an{outline:2px solid #7a2b1a}.bwK canvas,.bwG canvas{display:block;width:100%;image-rendering:pixelated}.bwG{display:flex;flex-wrap:wrap;gap:10px}.bwG>div{flex:1 1 300px;min-width:0}</style>'+
  '<h3>Gangarten (BW0)</h3><p>Gemüt <select id="bwGm"><option value="-1">nach Gangart</option>'+GM.map(function(n,i){return'<option value="'+i+'">'+n+'</option>'}).join('')+'</select> · Pause <select id="bwPz">'+PZ.map(function(n,i){return'<option value="'+i+'">'+n+'</option>'}).join('')+'</select> · <label><input type="checkbox" id="bwAlt"> Vorher zeigen</label></p>'+
  '<p class="leise">Mit einem Gemüt zeigt der rote Rahmen, welcher Stand dann so geht (Talent 40, 30 Jahre, gesund). '+(E.K.umschauen==null?'Die Bilder für Umschauen und Ausruhen kommen mit BW1, bis dahin stehen die Leute dabei nur herum. Wie daheim.':'')+'</p><div class="bwK">';
 G.forEach(function(g,i){h+='<div data-g="'+i+'"><b>'+i+' '+g.de+'</b><canvas width="'+E.b3.width+'" height="'+E.b3.height+'"></canvas><span class="leise">Tempo '+g.tempo+' % · Takt '+g.takt+' ms · Wippen '+g.wipp+' · Schlingern '+String(g.welle).replace('.',',')+' · Blick '+g.blick+' %</span><br><i>'+SPRUCH[i]+'</i><br><b class="wer"></b></div>'});
 h+='</div><h4>Gewimmel vorher und nachher</h4><p class="leise">Dieselben 26 Leute auf demselben Weg. Gemüt und Pause von oben gelten auch hier (bei Pause bleibt jeder Zweite stehen).</p><div class="bwG"><div>Vorher<canvas id="bwGa"></canvas></div><div>Nachher<canvas id="bwGn"></canvas></div></div>'+
  '<p><button class="knopf klein" id="bwM">Kosten messen</button> <span id="bwMess"></span></p><details><summary>Texte „Doing now“ (englisch, sichtbar ab BW6)</summary><table class="tab">';
 GA.TAT.forEach(function(n,i){h+='<tr><td>'+n+'</td><td>'+(T[GA.tat(i)]||['fehlt']).map(esc).join('<br>')+'</td></tr>'});GM.forEach(function(n,i){h+='<tr><td>Gemüt '+n+'</td><td>'+(T['gm.'+i]||['fehlt']).map(esc).join('<br>')+'</td></tr>'});
 el.innerHTML=h+'</table></details><p class="leise">Zahlen sind Vorschläge und stehen oben in gang.js. Tempo gilt echt erst ab BW2 und nur für Gäste und Reisende. Im Spiel aus: ?bw0=0</p>';
 E.karten=[].map.call(el.querySelectorAll('.bwK>div'),function(d,i){return{el:d,cv:d.querySelector('canvas'),wer:d.querySelector('.wer'),q:i*.7,e:{x:0,y:0,dir:0,ga:i,gm:0,pz:0}}});
 E.gew={alt:el.querySelector('#bwGa'),neu:el.querySelector('#bwGn')};['alt','neu'].forEach(function(k){E.gew[k].width=E.bg.width;E.gew[k].height=E.bg.height});
 E.leute=[];for(var i=0;i<26;i++){var r=GA.streu(i,4,2),ty=BT[r%BT.length];E.leute.push({id:100+i,typ:ty,q:(r>>>8)%180/10,v:.8+((r>>>16)%45)/100,steht:i&1,alt:{typ:ty,ga:-1},neu:{typ:ty,ga:-1}})}
 el.querySelector('#bwGm').onchange=function(){E.gm=+this.value;wahl()};el.querySelector('#bwPz').onchange=function(){E.pz=+this.value};el.querySelector('#bwAlt').onchange=function(){E.alt=this.checked};el.querySelector('#bwM').onclick=messen;
 E.gm=-1;E.pz=0;E.alt=false;E.t=0;if(!E.lauft){E.lauft=true;requestAnimationFrame(bild)}}
function aufbauen(el){E.el=el;el.innerHTML='<p class="leise">Elf Freiwillige werden zum Laufen überredet …</p>';
 return Promise.all([KA.kfiguren({btypen:BT,bseed:20261207,ohneArbeit:true},'',V),AT3ED.lade('grafik','sprache/gang-en.json')]).then(function(r){var R=r[0],rgb=S.PALETTEN[S.PALETTE].farben.map(S.farbe);
  E.K={w:R.fw,h:R.fh,ax:R.ax,ay:R.ay};R.posen.forEach(function(p){E.K[p.id]=p.ab});E.F={};R.blaetter.forEach(function(b){E.F[b.pid]=blattBild(b,rgb)});E.b3=boden(3,3);E.bg=boden(6,5);zeigen(r[1])})}
return{aufbauen:aufbauen,E:E,messen:messen};
})();
