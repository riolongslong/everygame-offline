/* How many hints are left. With the creator code on (eg.creator, set in store.js) they never run out, in any game.
   A game asks EGH.has(n) before giving one, sets n=EGH.take(n) after, and shows EGH.n(n). */
(function(){var free=function(){try{return localStorage.getItem('eg.creator')==='1'}catch(e){return false}};
window.EGH={get on(){return free()},has:function(n){return n>0||free()},take:function(n){return free()?n:n-1},n:function(n){return free()?'∞':n}}})();
