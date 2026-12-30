/* How many hints are left. With the creator code on (eg.creator, set in store.js) they never run out, in any game.
   A game asks EGH.has(n) before giving one, sets n=EGH.take(n) after, and shows EGH.n(n). */
(function(){var free=function(){try{return localStorage.getItem('eg.creator')==='1'}catch(e){return false}};
/* playing against each other in a party there are none (owner's request), unless whoever the party belongs to turns them on (S.hints, in the party's list of people). Games played together keep theirs */
var WITH={poppatrol:1,grainfall:1},off=function(){var P=window.EGParty;return !!(P&&P.active&&!P.hintsOn&&!WITH[P.game]&&P.here&&P.here().length>1)},was=false;
setInterval(function(){var o=off();if(!o&&!was)return;was=o;if(!document.getElementById('eghCss')){var s=document.createElement('style');s.id='eghCss';s.textContent='[data-eghoff]{display:none!important}';document.head.appendChild(s)}
  if(!o){document.querySelectorAll('[data-eghoff]').forEach(function(e){e.removeAttribute('data-eghoff')});return}
  document.querySelectorAll('button,.link').forEach(function(e){if(e.dataset.eghoff||e.closest('[id^=egp]'))return;var t=(e.textContent||'').trim(),q=t+' '+e.id+' '+(e.dataset.a||'')+' '+(e.getAttribute('aria-label')||'');if(t.length<26&&/(^|\W)hint|💡|50 ?: ?50/i.test(q)&&!/how to/i.test(t))e.dataset.eghoff='1'})},400);
window.EGH={get on(){return free()},get off(){return off()},has:function(n){return !off()&&(n>0||free())},take:function(n){return free()?n:n-1},n:function(n){return free()?'∞':n}}})();
