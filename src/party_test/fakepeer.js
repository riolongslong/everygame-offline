/* Fake PeerJS for tests: relays through a Playwright binding (__peerRelay) to other browser contexts. */
(function(){var peers={},conns={};function ev(o){o._h={};o.on=function(n,f){(o._h[n]=o._h[n]||[]).push(f);return o};o._e=function(n,a){(o._h[n]||[]).slice().forEach(function(f){try{f(a)}catch(e){console.error(e)}})}}
function R(m){return window.__peerRelay(m)}
function Conn(peer,cid,remote){ev(this);this.peer=remote;this.cid=cid;this.open=false;this._p=peer;conns[cid]=this}
Conn.prototype.send=function(d){if(!this.open)return;R({op:'data',cid:this.cid,from:this._p.id,d:JSON.stringify(d)})};
Conn.prototype.close=function(){if(!conns[this.cid])return;R({op:'close',cid:this.cid});this._closed()};
Conn.prototype._closed=function(){if(!conns[this.cid])return;delete conns[this.cid];this.open=false;this._e('close')};
function Peer(id,opts){ev(this);var me=this;this.id=id||('fk'+Math.random().toString(36).slice(2,10));this.open=false;this.destroyed=false;peers[this.id]=this;
  R({op:'reg',id:this.id}).then(function(ok){if(me.destroyed)return;if(!ok){me._e('error',{type:'unavailable-id'});return}me.open=true;me._e('open',me.id)})}
Peer.prototype.connect=function(dest){var cid='c'+Math.random().toString(36).slice(2,10),c=new Conn(this,cid,dest),me=this;
  R({op:'conn',cid:cid,from:this.id,to:dest}).then(function(ok){if(!ok){delete conns[cid];me._e('error',{type:'peer-unavailable'});return}});return c};
Peer.prototype.destroy=function(){if(this.destroyed)return;this.destroyed=true;this.open=false;for(var k in conns)if(conns[k]._p===this)conns[k].close();R({op:'unreg',id:this.id});delete peers[this.id]};
Peer.prototype.reconnect=function(){};Peer.prototype.disconnect=function(){};
window.__fakeDeliver=function(m){if(m.op==='incoming'){var p=peers[m.to];if(!p)return;var c=new Conn(p,m.cid,m.from);c.open=true;p._e('connection',c);setTimeout(function(){c._e('open')},0)}
  else if(m.op==='opened'){var c=conns[m.cid];if(c){c.open=true;c._e('open')}}
  else if(m.op==='data'){var c=conns[m.cid];if(c)c._e('data',JSON.parse(m.d))}
  else if(m.op==='close'){var c=conns[m.cid];if(c)c._closed()}};
window.Peer=Peer})();
