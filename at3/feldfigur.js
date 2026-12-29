// WAS DIE DATEI TUT: PK7a (KOERPER_FAHRPLAN.md): der Schalter für neue Köpfe und Körper auf dem Spielfeld und im Ludus (self.AT3FELDFIGUR). Der Kampf hat seinen eigenen Schalter (?pk=1, ?kr=1) und bleibt davon unberührt.
// AN = eingeschaltet für alle (erst nach Freigabe von Thomas). ?pk7=1 zeigt es vorher, ?pk7=0 nimmt nur das Spielfeld zurück, ?kr=0 oder ?pk=0 nehmen immer Kopf und Körper zusammen zurück. ?pk=1 (alles neu, auch der Kampf) schaltet auch das Spielfeld ein.
// Schnittstelle: an · kern (Dateiname des Rechenkerns: feldkern.js malt Leute im neuen Körper, kampfkern.js wie bisher) · pfad(url) → dieselbe Adresse, oder die des neuen Bogens in at3/pk8/, wenn es ihn gibt. Bild und JSON immer beide durch pfad() schicken.
// Tullius, Gluttonius und Dormius stehen mit Absicht nicht in der Liste: Ihre Lieder (PK8a6) sind noch alt, sie behalten überall ihr altes Aussehen.
(function(root){'use strict';
var AN=false;
var q=root.location&&root.location.search||'',s=function(x){return new RegExp('[?&]'+x+'(?![0-9])').test(q)},an=!s('(kr|pk|pk7)=0')&&(AN||s('pk7=1')||s('pk=1'));
var NEU=/\/at3\/ludus\/(gast\/[\w-]+\.webp|boss-pfahl\.json|(schmiede-leute|grom-schmied|medicus-leute|valeria-neu)\.png|doktor-tanz\.(png|json)|crapulus(-ekel|-leute)?\.(webp|json)|unten\/placida\.(png|json)|barde-prophet(-gast|-juenger)?\.(png|json))(?=$|[?#])/;
root.AT3FELDFIGUR={an:an,DATEIEN:['feldkern.js'].concat(['ruestung','teile','zierrat','arsenal','besondere','wunden','maler'].map(function(n){return '../figur/'+n+'.js'}),'kampflauf.js','kampflauf/schwung.js').map(function(u){return u+'?v=*'})/* für vorab.js */,kern:an?'feldkern.js':'kampfkern.js',NEU:NEU,
 pfad:function(u){if(!an)return u;var a;try{a=new URL(u,root.document?root.document.baseURI:root.location.href).href}catch(e){return u}return NEU.test(a)?a.replace(NEU,'/at3/pk8/ludus/$1'):u}};
if(typeof module==='object'&&module.exports)module.exports=root.AT3FELDFIGUR;
})(typeof self!=='undefined'?self:globalThis);
