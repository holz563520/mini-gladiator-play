// WAS DIE DATEI TUT: „Gebäuderegeln“ im AT3-Master-Editor (Menü Welt & Bau, Schritt N12ca; wird erst beim Antippen geladen, zusammen mit gebaeuderegeln.js,
// daten/gebaeude.json und daten/gebaeuderegeln.json). Zeigt je Gebäude des Arena-Geländes Art, Fläche, Zugang (Tor, Theke, Tür), Lieferzugang, Ausbaureserve
// und Ausbaufläche, den Datenprüfer und eine Probefläche: Gebäude wählen, drehen, Musteranschluss legen, Felder antippen (frei → Weg → Schlange → belegt),
// Prüfergebnis sofort. Bedienung deutsch (Regel 10). Kerne: Hauptkern, aber nur beim Antippen (Plan und Prüfung unter 1 ms, Zeichnen nur bei Änderung).
(function(){
'use strict';
var esc=function(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')};
var SEITE={n:'Nord',w:'West',s:'Süd',e:'Ost'},ZUG={tor:'Tor',theke:'Theke',tuer:'Tür'};
var FARBE=['#e2cc9a','#9a8a6a','#c9862a','#3a1a08','#000'];          // frei, Weg, Schlange, belegt, außen (Bedienfarben wie editor.css)
function lieferText(l){return l==null?'–':l==='tuer'?'durch die Tür':l==='theke'?'über die Theke':'eigene Seite '+SEITE[l]}
window.AT3_GEBAEUDEREGELN={aufbauen:function(el){
 return Promise.all([AT3ED.lade('welt','gebaeuderegeln.js'),AT3ED.lade('welt','daten/gebaeude.json'),AT3ED.lade('welt','daten/gebaeuderegeln.json')]).then(function(x){
  var GR=window.AT3REGELN,KAT=x[1].gebaeude,R=x[2],D=GR.datenPruefen(KAT,R),L=GR.alle(R,KAT);
  var h='<h3>Gebäuderegeln des Arena-Geländes</h3><p class="leise">Attraktion: ein Tor, Häuschen an der Straße, Schlange zum Tor, Weg vom Tor zum Ausgang. '+
   'Bude: Theke am Weg, nie eine Schlange. Betriebsgebäude: eine Tür, Lieferzugang. Zahlen sind Vorschläge (Regel 11).</p>'+
   '<p class="'+(D.fehler.length?'witz':'leise')+'">Datenprüfer: '+D.fehler.length+' Fehler, '+D.hinweise.length+' Hinweise'+(D.fehler.length?'':' – sauber wie ein frisch geharkter Sand.')+'</p>'+
   (D.fehler.length||D.hinweise.length?'<ul>'+D.fehler.map(function(f){return'<li class="witz">'+esc(f.id)+': '+esc(f.text)+'</li>'}).join('')+
    D.hinweise.map(function(f){return'<li class="leise">'+esc(f.id)+': '+esc(f.text)+'</li>'}).join('')+'</ul>':'');
  GR.ARTEN.forEach(function(a){var A=R.arten[a],Z=L.filter(function(r){return r.art===a});if(!Z.length)return;
   h+='<h3>'+esc(A.de)+' <span class="leise">('+Z.length+')</span></h3><p class="leise">'+esc(A.text)+'</p><table class="tabelle"><tr><th>Gebäude</th><th>Fläche</th><th>Zugang</th><th>Lieferung</th><th>Reserve</th><th>Ausbau</th></tr>'+
    Z.map(function(r){var e=R.gebaeude[r.id];return'<tr><td>'+esc(r.name)+'</td><td>'+r.w+' × '+r.h+(e.vorschlag?' <span class="leise">(Vorschlag)</span>':'')+'</td><td>'+
     (r.zugang?ZUG[r.zugang]+(r.zugang==='tor'?'':' '+Math.min(r.breite,r.w))+' '+SEITE[r.seite]:'–')+'</td><td>'+lieferText(r.liefer)+'</td><td>'+r.reserve+'</td><td>'+(r.ausbau?r.ausbau.w+' × '+r.ausbau.h:'–')+'</td></tr>'}).join('')+'</table>'});
  h+='<h3>Probefläche</h3><div class="wZeile"><select id="grWahl">'+L.filter(function(r){return r.zugang}).map(function(r){return'<option value="'+esc(r.id)+'">'+esc(r.name)+' ('+esc(R.arten[r.art].de)+')</option>'}).join('')+'</select>'+
   '<button class="knopf klein" id="grDreh">Drehen</button><button class="knopf klein" id="grMuster">Musteranschluss</button><button class="knopf klein" id="grLeer">Leeren</button></div>'+
   '<p class="leise">Feld antippen: frei → Weg → Schlange → belegt. Häuschen: lange drücken oder mit gedrückter Umschalttaste tippen (erst Eingang, dann Ausgang).</p>'+
   '<canvas id="grFlaeche" class="pixel" style="max-width:100%;touch-action:manipulation;border:3px solid var(--rand)"></canvas><div id="grErg"></div>';
  el.innerHTML=h;
  var cv=el.querySelector('#grFlaeche'),erg=el.querySelector('#grErg'),wahl=el.querySelector('#grWahl'),dreh=0,M=new Map(),haus={ein:null,aus:null},naechstes='ein',r,p,rand,S;
  function neu(mitMuster){r=GR.regel(R,wahl.value,KAT.filter(function(g){return g.id===wahl.value})[0].zugang);rand=Math.max(5,(r.reserve|0)+4);
   var aw=r.ausbau?Math.max(r.ausbau.w,r.ausbau.h):0;rand=Math.max(rand,((aw-Math.min(r.w,r.h))>>1)+2);
   p=GR.plan(r,rand,rand,dreh);M=new Map();haus={ein:null,aus:null};naechstes='ein';
   if(mitMuster){var m=GR.muster(r,rand,rand,dreh);if(m){M=m.feld;if(m.haus)haus=m.haus}}
   var B=p.w+2*rand,H=p.h+2*rand;S=Math.max(4,Math.min(16,Math.floor(560/Math.max(B,H))));cv.width=B*S;cv.height=H*S;zeichnen()}
  function zeichnen(){var c=cv.getContext('2d'),B=cv.width/S,H=cv.height/S,i,j,feld=GR.feldAus(M);c.fillStyle=FARBE[0];c.fillRect(0,0,cv.width,cv.height);
   for(j=0;j<H;j++)for(i=0;i<B;i++){var k=feld(i,j);if(k){c.fillStyle=FARBE[k];c.fillRect(i*S,j*S,S,S)}}
   function feldMalen(L,f,art){c.fillStyle=f;L.forEach(function(q){if(art==='punkt')c.fillRect(q[0]*S+(S>>2),q[1]*S+(S>>2),S>>1,S>>1);else if(art==='rand'){c.strokeStyle=f;c.strokeRect(q[0]*S+.5,q[1]*S+.5,S-1,S-1)}else c.fillRect(q[0]*S,q[1]*S,S,S)})}
   feldMalen(p.ausbau,'#d4ba82','punkt');feldMalen(p.reserve,'#5a3a22','punkt');feldMalen(p.felder,'#6a0c06');
   if(p.tor)feldMalen([p.tor.ein,p.tor.aus],'#e9d6a6');if(p.theke)feldMalen(p.theke,'#e9d6a6');if(p.tuer)feldMalen(p.tuer,'#e9d6a6');
   if(p.liefer&&p.liefer.feld)feldMalen([p.liefer.feld],'#2f6a2a');
   feldMalen(p.vor,'#e9d6a6','rand');
   if(haus.ein)feldMalen([haus.ein],'#2f6a2a');if(haus.aus)feldMalen([haus.aus],'#8a1a10');
   var e=GR.pruefen(p,feld,r.zugang==='tor'?{ein:haus.ein,aus:haus.aus}:null);
   (e.fehler.concat(e.hinweise)).forEach(function(f){if(f.x!=null){c.strokeStyle='#000';c.lineWidth=2;c.strokeRect(f.x*S+1,f.y*S+1,S-2,S-2);c.lineWidth=1}});
   erg.innerHTML='<p class="'+(e.ok?'leise':'witz')+'">'+(e.ok?'Gültig'+(e.hinweise.length?' mit Hinweisen':'')+'.':'Nicht baubar.')+(p.tor?' Schlange: '+e.schlange+' Felder.':'')+'</p>'+
    (e.fehler.length||e.hinweise.length?'<ul>'+e.fehler.map(function(f){return'<li class="witz">Fehler: '+esc(GR.text(f.grund))+'</li>'}).join('')+e.hinweise.map(function(f){return'<li class="leise">Hinweis: '+esc(GR.text(f.grund))+'</li>'}).join('')+'</ul>':'')+
    '<p class="leise">Dunkelrot Fläche · hell Tor/Theke/Tür · Rahmen Vorfeld · grün Lieferzugang und Eingangshäuschen · rot Ausgangshäuschen · Punkte Reserve und Ausbau.</p>'}
  function tippen(ev,lang){var b=cv.getBoundingClientRect(),X=Math.floor((ev.clientX-b.left)*cv.width/b.width/S),Y=Math.floor((ev.clientY-b.top)*cv.height/b.height/S),k=X+','+Y;
   if(lang||ev.shiftKey){if(r.zugang!=='tor')return;haus[naechstes]=[X,Y];M.delete(k);naechstes=naechstes==='ein'?'aus':'ein'}
   else{if(haus.ein&&haus.ein[0]===X&&haus.ein[1]===Y)haus.ein=null;else if(haus.aus&&haus.aus[0]===X&&haus.aus[1]===Y)haus.aus=null;
    var c=((M.get(k)||0)+1)%4;if(c)M.set(k,c);else M.delete(k)}
   zeichnen()}
  var halt=null,lang=false;
  cv.addEventListener('pointerdown',function(ev){lang=false;clearTimeout(halt);halt=setTimeout(function(){lang=true;tippen(ev,true)},500)});
  cv.addEventListener('pointerup',function(ev){clearTimeout(halt);if(!lang)tippen(ev,false)});
  cv.addEventListener('pointerleave',function(){clearTimeout(halt)});
  wahl.onchange=function(){neu(true)};
  el.querySelector('#grDreh').onclick=function(){dreh=(dreh+1)&3;neu(true)};
  el.querySelector('#grMuster').onclick=function(){neu(true)};
  el.querySelector('#grLeer').onclick=function(){neu(false)};
  neu(true);
 })}};
})();
