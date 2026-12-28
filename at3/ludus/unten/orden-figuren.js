// WAS DIE DATEI TUT: Die drei Mönche in Bewegung (MO2, MOENCHE_FAHRPLAN.md): self.L4ORDENFIG lädt je Mönch orden-<name>.json und je Folge ein Blatt orden-<name>-<folge>.webp (gebacken von tools/mo-bogen.cjs) und malt ein Bild einer Folge. Nur Bild, kein Takt, kein Weg. Vom Spiel noch nicht geladen (kommt mit MO5).
// Folgen: stehen gehen spielen singen sammeln schlafen, dazu acht Marotten (Lucrus: beugen haar polieren segnen klopfen beten fuss laecheln) und einnicken (läuft einmal zum Schlafen hin, rückwärts wacht er auf).
// laden(name, [Folgen]) → Versprechen (ohne Liste alle) · frei(name, folge) gibt das Blatt wieder her: im Spiel nur halten, was gerade läuft · folge(name, f) → {fps, b, mund, einmal} · nummer(name, f, sekunde, rueck) → Bild der Folge · mundbild(name, f, mund, ab) → nächstes Bild mit dieser Mundform (für das Mitsingen in MO5)
// male(g, name, f, bild, x, y, links) → Fußpunkt x/y in Bildpunkten (2 je Weltpunkt) · schatten(g, x, y, breite) · punkt(name, f, bild, 'mund'|'hand'|'instrument' (Lucrus: Glocke)|'hut') ab Fuß · schritt(name) = Bildpunkte je Bild beim Gehen
(function(root){'use strict';var D={},ich=root.document&&document.currentScript&&document.currentScript.src||'',BASIS=ich.replace(/[^\/]*$/,''),Q=(/\?.*$/.exec(ich)||[''])[0];
function blatt(n,f){var d=D[n];return d.i[f]=d.i[f]||new Promise(function(ok,no){var i=new Image();i.onload=function(){d.b[f]=i;ok(i)};i.onerror=function(){delete d.i[f];no(Error('Bild '+n+' '+f))};i.src=BASIS+'orden-'+n+'-'+f+'.webp'+Q})}
function laden(n,F){var d=D[n];if(!d){d=D[n]={i:{},b:{}};d.p=fetch(BASIS+'orden-'+n+'.json'+Q).then(function(r){if(!r.ok)throw Error('Bogen '+n);return r.json()}).then(function(j){return d.j=j});d.p.catch(function(){delete D[n]})}return d.p.then(function(j){return Promise.all((F||Object.keys(j.folgen)).map(function(f){return blatt(n,f)})).then(function(){return j})})}
function frei(n,f){var d=D[n];if(d){delete d.i[f];delete d.b[f]}}
function folge(n,f){var d=D[n];return d&&d.j&&d.j.folgen[f]||null}
function nummer(n,f,t,rueck){var F=folge(n,f);if(!F)return 0;var m=F.b.length,k=Math.floor(Math.max(0,t)*F.fps+1e-6);k=F.einmal?Math.min(k,m-1):k%m;return rueck?m-1-k:k}
function dauer(n,f){var F=folge(n,f);return F?F.b.length/F.fps:0}
function mundbild(n,f,mund,ab){var F=folge(n,f);if(!F)return 0;for(var i=0;i<F.b.length;i++){var k=((ab||0)+i)%F.b.length;if(F.mund[k]===mund)return k}return(ab||0)%F.b.length}
function kasten(n,f,k){var d=D[n],F=folge(n,f);return F?d.j.b[F.b[k]]:null}
function male(g,n,f,k,x,y,links){var b=kasten(n,f,k),i=b&&D[n].b[f];if(!i)return;x=Math.round(x);y=Math.round(y);if(links){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(i,b[0],b[1],b[2],b[3],-b[4],y-b[5],b[2],b[3]);g.restore()}else g.drawImage(i,b[0],b[1],b[2],b[3],x-b[4],y-b[5],b[2],b[3])}
function schatten(g,x,y,w){g.fillStyle='rgba(10,7,5,.45)';x=Math.round(x);y=Math.round(y);for(var i=-5;i<=5;i++){var q=Math.round((w||62)*Math.sqrt(1-i*i/30));g.fillRect(x-q,y+i*2,2*q,2)}}
function punkt(n,f,k,was,links){var b=kasten(n,f,k),p=b&&b[{mund:6,hand:7,instrument:8,hut:9}[was]];return p?[links?-p[0]:p[0],p[1]]:null}
root.L4ORDENFIG={laden:laden,frei:frei,folge:folge,nummer:nummer,dauer:dauer,mundbild:mundbild,kasten:kasten,male:male,schatten:schatten,punkt:punkt,schritt:function(n){return D[n]&&D[n].j?D[n].j.schritt:0}}})(typeof self!=='undefined'?self:this);
