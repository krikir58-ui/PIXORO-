// ===== PIXORO SEARCH - v1242 - BEST STRUCTURE da =====
// ✅ BEST - 1 File = 1 Velai da - Search Mattum da - Follow / Supa Inga Illa da
// ✅ BEST - Ellaam - window.PIXORO.search Kulla da - Veliya Yaarum Illa da - Mothaadhu da
// ✅ BEST - LIMIT 20 da - Perusa Aana - Slow Aagaadhu da
(function(){
"use strict";
try{ var _d0=document.getElementById('searchDebug'); if(_d0) _d0.textContent='Search.js Vandhuchu da ✅ v1242 - BEST da'; }catch(e){}
window.PIXORO = window.PIXORO || {};
window.PIXORO.search = window.PIXORO.search || {};
var S = window.PIXORO.search;
S.posts = [];
S.profiles = {};
S.timer = null;
S.started = false;

S.getSupa = function(){
  try{ if(typeof window.PIXORO.getSupa==='function'){ var a=window.PIXORO.getSupa(); if(a&&a.from) return a; } }catch(e){}
  try{ if(typeof window.pixoroGetSupa==='function'){ var b=window.pixoroGetSupa(); if(b&&b.from) return b; } }catch(e){}
  try{ if(typeof window.getSupa==='function'){ var c=window.getSupa(); if(c&&c.from) return c; } }catch(e){}
  if(window.supa&&window.supa.from) return window.supa;
  return null;
};
S.clean = function(u){ if(!u) return ''; u=String(u).trim(); if(u.indexOf('@')>-1) u=u.split('@')[0]; return u.replace(/[^a-zA-Z0-9_.]/g,'').toLowerCase(); };
S.media = function(v){
  if(!v) return ""; v=String(v).trim(); if(!v) return "";
  if(v.indexOf('http')===0||v.indexOf('blob:')===0||v.indexOf('data:')===0) return v;
  try{ var s=S.getSupa(); var base=s&&s.supabaseUrl||""; if(base) return base+"/storage/v1/object/public/"+v.replace(/^\//,""); }catch(e){}
  return v;
};
S.gridEl = function(){ return document.getElementById('grid') || document.getElementById('exploreGrid'); };
S.dbg = function(t){ try{ var d=document.getElementById('searchDebug'); if(d) d.textContent=t; }catch(e){} };
S.bestMedia = function(p){
  var raw=S.media(p.media_url||p.video_url||p.image_url||'');
  var m=raw.toLowerCase().split('?')[0];
  if(m.indexOf('.mp4')>-1||m.indexOf('.mov')>-1||m.indexOf('.webm')>-1) return {url:raw,isVid:true};
  return {url:raw,isVid:false};
};
S.goToPost = function(p){ var b=S.bestMedia(p); if(b.isVid) location.href='reels.html?id='+p.id; else location.href='index.html?id='+p.id; };
window.goToPost = S.goToPost;

S.loadTrending = async function(){
  var grid=S.gridEl(); if(!grid) return;
  S.dbg('Supa Theduren da... ⏳ v1242');
  grid.style.display='grid';
  grid.innerHTML='<p style="padding:30px;color:#888;text-align:center;grid-column:1/-1">Loading da... ⏳</p>';
  var s=S.getSupa();
  for(var i=0;i<15&&!s;i++){ await new Promise(function(r){setTimeout(r,200);}); s=S.getSupa(); }
  if(!s){ S.dbg('Supa Kedaikkala da 😔 - Home la Post Varudha da ?'); grid.innerHTML='<p style="padding:30px;color:#fff;text-align:center">Supabase Connect Aagala da 😔<br><button onclick="location.reload()" style="background:#FF2DCC;color:#fff;border:0;padding:10px 20px;border-radius:20px;margin-top:10px">Retry</button></p>'; return; }
  S.dbg('Supa OK da ✅ - Post Edukkuren da...');
  var all=[];
  try{ var r=await s.from('posts').select('*').order('created_at',{ascending:false}).limit(20); if(r.data) all=all.concat(r.data); if(r.error) throw r.error; }catch(e){ console.log('SEARCH POSTS FAIL',e); }
  try{ var r2=await s.from('reels').select('*').order('created_at',{ascending:false}).limit(20); if(r2.data) all=all.concat(r2.data); }catch(e){}
  var seen={}; var ded=[];
  for(var j=0;j<all.length;j++){ var p=all[j]; var raw=S.media(p.media_url||p.video_url||p.image_url||'').trim(); if(!raw) continue; if(p.is_archived===true) continue; var k=raw.split('?')[0].toLowerCase(); if(seen[k]) continue; seen[k]=1; ded.push(p); }
  S.posts=ded; window._pixoroSearchPosts=ded;
  if(!ded.length){ S.dbg('Supa OK da ✅ - Aana Post Illa da 📸'); grid.style.display='block'; grid.innerHTML='<p style="padding:40px;color:#999;text-align:center;line-height:1.8">Innum Post Illa da 📸<br><span style="font-size:12px">Neenga First Post Podunga da</span></p>'; return; }
  S.dbg('Grid Vandhuchu da ✅ v1242');
  grid.style.display='grid';
  grid.innerHTML=ded.map(function(p,idx){ var b=S.bestMedia(p); if(!b.url) return ''; if(b.isVid) return '<div class="gridItem" onclick="window.goToPost(window._pixoroSearchPosts['+idx+'])"><video src="'+b.url+'" muted playsinline preload="metadata"></video><span class="play">▶</span></div>'; return '<div class="gridItem" onclick="window.goToPost(window._pixoroSearchPosts['+idx+'])"><img src="'+b.url+'" loading="lazy"></div>'; }).join('');
};

S.doSearch = function(){
  clearTimeout(S.timer);
  S.timer=setTimeout(async function(){
    var s=S.getSupa(); if(!s) return;
    var inp=document.getElementById('searchInput'); if(!inp) return;
    var q=inp.value.trim(); var trend=document.getElementById('trendingWrap'); var box=document.getElementById('results');
    if(!q){ if(box) box.innerHTML=''; if(trend) trend.style.display='block'; S.loadTrending(); return; }
    if(trend) trend.style.display='none';
    var cq=S.clean(q); var list=[];
    try{ var res=await s.from('profiles').select('id,username,avatar_url,profile_pic,photo_url,bio').ilike('username','%'+cq+'%').limit(20); list=res.data||[]; }catch(e){}
    if(!list.length){ if(box) box.innerHTML='<p style="padding:30px;color:#777;text-align:center">No users found da<br>Try: <b style="color:#fff">name</b></p>'; return; }
    if(box) box.innerHTML=list.slice(0,20).map(function(p){
      var u=S.clean(p.username); S.profiles[u]=p;
      var isF = window.PIXORO.isFollowing ? window.PIXORO.isFollowing(u) : (window.pixoroIsFollowing ? window.pixoroIsFollowing(u) : false);
      var letter=u.charAt(0).toUpperCase();
      var pfp=S.media(p.avatar_url||p.profile_pic||p.photo_url||'');
      var ava = pfp ? '<img src="'+pfp+'" style="width:100%;height:100%;object-fit:cover">' : '<div class="avaL">'+letter+'</div>';
      return '<div class="userRow" onclick="location.href=\'profile.html?user='+encodeURIComponent(u)+'&v=1242\'"><div class="uAva">'+ava+'</div><div style="flex:1;min-width:0"><b>@'+u+'</b><div style="font-size:12px;color:#888;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+(p.bio||'')+'</div></div><button data-follow-user="'+u+'" class="followBtnSearch '+(isF?'following':'')+'" onclick="event.stopPropagation();(window.PIXORO.toggleFollow||window.pixoroToggleFollow)(\''+u+'\',this)">'+(isF?'Following':'Follow')+'</button></div>';
    }).join('');
  },250);
};
window.doSearch = S.doSearch;
window.pixoroLoadExplore = S.loadTrending;

S.start = function(){
  if(S.started) return; S.started=true;
  S.loadTrending();
  setTimeout(function(){ var g=S.gridEl(); if(g && !g.innerHTML.trim()) S.loadTrending(); }, 3000);
};
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", S.start, {once:true}); else S.start();
window.addEventListener("pixoro-supa-ready", function(){ S.loadTrending(); });
})();
