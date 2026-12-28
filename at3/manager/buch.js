// WAS DIE DATEI TUT: Musterstück Promises, Promises (AT3 Schritt MA13, MANAGER_FAHRPLAN.md): das Versprechensbuch von Quintus mit Lorbeerkranz, laufender Saison und den letzten zwölf Saisons. Nur Anzeige. window.AT3BUCH. Wartet auf Freigabe, vom Spiel noch nicht geladen (MA14).
//  zeige(ziel, {buch: AT3SAISON.buch(z), stand: AT3SAISON.stand(z)|null}, o) → {neu(daten), weg()}      o wie plan.js, tu: 'zurueck' | 'zu' | 'plan'
//  Neueste Saison oben. Beide Balken haben auf der ganzen Seite dasselbe Maß. Tote stehen als eigene Zahl daneben, nie verrechnet. Eingriffe des Spielers stehen ehrlich dabei.
// Kosten: Aufbau einmal, der Kranz wird einmal gezeichnet, danach keine Uhr und keine Bewegung.
(function(root){
'use strict';
var Q=root.L4QUINTUS, _=Q._, el=_.el, dazu=_.dazu, t=_.t, zahl=_.zahl, knopf=_.knopf;
// Lorbeerkranz mit zehn Blättern im Punktraster (1 Punkt = 2 Bildpunkte), wie auf seinem Kopf: ein Bogen, dessen Blätter sich überlappen; fehlende sind nur noch gestrichelter Umriss am kahlen Zweig
var BL=['.....oooo...','...oogghhoo.','.oogghhhgggo','oggghhgggddo','oggggggdddo.','.oodddddoo..','...ooooo....'];
function kranz(n){var c=el('canvas','mp-kranz'),g=c.getContext('2d'),W=64,H=46,i,x,y;c.width=W;c.height=H;c.setAttribute('role','img');c.setAttribute('aria-label',n+' of 10 leaves');
 var P=function(a,b,f){g.fillStyle=f;g.fillRect(a,b,1,1)},ort=function(a){return[32+23*Math.cos(a),33-22*Math.sin(a)]};
 for(i=0;i<=150;i++){var w=Math.PI*(1.12-i/150*1.24),q=ort(w);x=Math.round(q[0]);y=Math.round(q[1]);P(x,y+1,'#24140a');P(x,y,'#8a5a2e')}
 function blatt(n0,da){var re=n0>4,X=function(v){return re?64-v:v},i=re?9-n0:n0,a=Math.PI*(1.08-i/9*1.16),k=i%2?-3.4:3.4,m=ort(a).map(function(v,j){return v+(j?-Math.sin(a):Math.cos(a))*k}),d=Math.PI/2-a+(i%2?-.62:.62),co=Math.cos(d),si=Math.sin(d),f=i%2?{o:'#24140a',g:'#d8a634',h:'#f6d878',d:'#97691a'}:{o:'#24140a',g:'#f0cc5a',h:'#fff3bc',d:'#b98a24'};
  for(y=-9;y<10;y++)for(x=-9;x<10;x++){var u=Math.round(x*co+y*si+5.5),v=Math.round(-x*si+y*co+3),z=BL[v]&&BL[v][u];if(!z||z==='.')continue;if(da)P(X(Math.round(m[0])+x),Math.round(m[1])+y,f[z]);else if(z==='o'&&(x+y&3)<2)P(X(Math.round(m[0])+x),Math.round(m[1])+y,'#8a6a40')}}
 for(i=9;i>=0;i--)if(i>=n)blatt(i,0);for(i=0;i<n;i++)blatt(i,1);
 // Schleife
 [[25,41,6,4,'#24140a'],[33,41,6,4,'#24140a'],[26,42,4,2,'#b8404a'],[34,42,4,2,'#b8404a'],[30,40,4,5,'#24140a'],[31,41,2,3,'#8e1f2a']].forEach(function(r){g.fillStyle=r[4];g.fillRect(r[0],r[1],r[2],r[3])});return c}
function balken(name,n,max,k){var z=el('div','mp-bk '+k),b=el('i');b.style.width=Math.max(1.5,n/max*100)+'%';return dazu(z,el('span','',t(name)),dazu(el('div','s'),b,el('b','',zahl(n))))}
function toteVon(q){return(q.super||0)+(q.talent||0)+(q.muell||0)}
function zeige(ziel,daten,o){var B=el('div'),SP={};ziel.appendChild(B);
 function male(){var d=daten,b=d.buch,L=b.saisons.slice().sort(function(x,y){return y.von-x.von}),st=d.stand,max=1,R=el('div','mq-rolle'),K=el('div','mq-pap mp-kopfteil'),m=el('div','m'),fuss=el('div','mq-fuss');
  L.concat(st?[st]:[]).forEach(function(s){max=Math.max(max,s.versprochen,s.gezahlt)});B.textContent='';B.className='mq mp-buch';
  var n=L.filter(function(s){return s.urteil!=='off'}).length;
  dazu(m,el('b','',n?t('b.gehalten',{a:b.alle.kept,b:n}):t('b.titel')),el('p','blass',b.blaetter?t('b.blatt'):'“'+t('b.kahl')+'”'));dazu(K,_.quintus(o,b.blaetter<3?5:b.alle.kept>=b.alle.broken?6:1),m,kranz(b.blaetter));R.appendChild(K);
  if(st){var J=el('div','mq-pap mp-jetzt');dazu(J,dazu(el('div','o'),el('b','',t('b.jetzt')),el('span','blass',t('p.stand',{a:st.tag-st.von+1,b:st.bis-st.von+1}))),balken('b.versprochen',st.versprochen,max,'soll'),balken('b.gezahlt',st.gezahlt,max,'lauf'));R.appendChild(J)}
  var P=el('div','mq-pap mp-saisons');if(!L.length)dazu(P,el('p','spruch','“'+t('b.leer')+'”'),el('p','blass',t('b.leer.klein')));
  L.forEach(function(s){var z=el('div','mp-saison '+s.urteil),x=toteVon(s.tote),k=s.q||s.von;SP[k]=SP[k]||Q.spruch('versprechen.'+s.urteil);
   dazu(z,dazu(el('div','o'),el('b','',t('b.tage',{a:s.von,b:s.bis})),el('span','blass',x?t('b.tote',{n:x}):t('b.tote.0')),el('em','',t('b.'+s.urteil))),balken('b.versprochen',s.versprochen,max,'soll'),balken('b.gezahlt',s.gezahlt,max,s.urteil),el('p','spruch','“'+SP[k]+'”'),s.geholfen?el('p','hilfe',t(s.geholfen===1?'b.hilfe.1':'b.hilfe',{n:s.geholfen})):null);P.appendChild(z)});R.appendChild(P);
  if(L.length){var A=el('div','mq-pap mp-alle'),a=b.alle;dazu(A,el('b','',t('b.alle')),dazu(el('div','r'),dazu(el('span','',t('b.versprochen')+' '),el('b','',zahl(a.versprochen))),dazu(el('span','',t('b.gezahlt')+' '),el('b','',zahl(a.gezahlt)))),dazu(el('div','r'),el('span','',t('b.summe',{n:toteVon(a.tote),m:a.tote.muell})),el('span','',t('gr.super')+' '+a.tote.super)));R.appendChild(A)}
  dazu(fuss,knopf('mq-k',t('b.zurueck'),function(){o.tu('plan')}));dazu(B,_.kopf(o,t('b.titel'),'',function(){o.tu('zurueck')}),R,fuss)}
 male();return{blatt:B,neu:function(d){daten=d;male()},weg:function(){if(B.parentNode)B.parentNode.removeChild(B)}}}
root.AT3BUCH={zeige:zeige,kranz:kranz};
})(typeof self!=='undefined'?self:this);
