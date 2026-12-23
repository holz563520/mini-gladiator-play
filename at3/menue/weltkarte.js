// WAS DIE DATEI TUT: Menü „Weltkarte“ des AT3-Master-Editors (Phase GK, Schritt GK52, WELTKARTE_FAHRPLAN.md). Holt nur mastergk.js nach, dort liegt der ganze Reiter.
AT3ED.menue('weltkarte',function(el){
 el.innerHTML='<p class="leise">Wird geholt … die Kartografen streiten noch, wo Norden ist.</p>';
 AT3ED.lade('weltkarte','mastergk.js').then(function(){if(el.isConnected&&/Wird geholt/.test(el.textContent))AT3MASTERGK.zeige(el)}).catch(function(e){el.innerHTML='<p class="witz">Weltkarte nicht geladen: '+String(e.message).replace(/</g,'&lt;')+'</p>'});
});
