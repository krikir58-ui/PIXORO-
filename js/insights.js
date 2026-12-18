// PIXORO INSIGHTS - v1351 FIXED - Direct Connect
(function(){
"use strict";
console.log("INSIGHTS v1351 START");

function makeRoot(){
  var r = document.getElementById('pixoroInsightsRoot');
  if(!r){
    r = document.createElement('div');
    r.id = 'pixoroInsightsRoot';
    r.style.cssText = 'position:fixed;inset:0;background:#000;color:#fff;z-index:99999;overflow:auto;padding:16px;font-family:sans-serif';
    document.body.appendChild(r);
  }
  r.innerHTML = '<div style="max-width:520px;margin:0 auto">'
    + '<div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0 16px">'
    + '<b style="font-size:22px">Reel Insights</b>'
    + '<a href="index.html" style="color:#fff;text-decoration:none;font-size:22px">X</a></div>'
    + '<div id="insStatus" style="background:#111;border:1px solid #222;border-radius:14px;padding:14px;margin-bottom:12px">Loading da...</div>'
    + '<div id="insList"></div></div>';
  return r;
}

function getClient(){
  if(window.supa && window.supa.from) return window.supa;
  if(window.PIXORO && window.PIXORO.getSupa){
    try{ var s = window.PIXORO.getSupa(); if(s && s.from) return s; }catch(e){}
  }
  if(window.getSupa){
    try{ var s2 = window.getSupa(); if(s2 && s2.from) return s2; }catch(e){}
  }
  return null;
}

function ensureClient(cb){
  var c = getClient();
  if(c) return cb(c);
  var url = (window.PIXORO && window.PIXORO.SUPA_URL) || 'https://yecpltndhlzfjplzhcpm.supabase.co';
  var key = (window.PIXORO && window.PIXORO.SUPA_KEY) || 'sb_publishable_byUfZPczrxfkYKTmUNco5w_oqabYQJ_';
  function tryCreate(){
    if(window.supabase && window.supabase.createClient){
      var cl = window.supabase.createClient(url, key);
      window.supa = cl;
      return cb(cl);
    }
    setTimeout(tryCreate, 300);
  }
  if(window.supabase && window.supabase.createClient) tryCreate();
  else {
    var sc = document.createElement('script');
    sc.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.39.0/dist/umd/supabase.min.js';
    sc.onload = tryCreate;
    document.head.appendChild(sc);
    setTimeout(tryCreate, 800);
  }
  // timeout - 8 sec la varalana sollidu
  setTimeout(function(){
    if(!getClient()){
      var st = document.getElementById('insStatus');
      if(st) st.innerHTML = '❌ Connect aagala da<br><small>Supabase CDN varala da. Net check pannu da</small>';
    }
  }, 8000);
}

function fmt(n){ n = Number(n||0); if(n>=1000000) return (n/1000000).toFixed(1)+'M'; if(n>=1000) return (n/1000).toFixed(1)+'K'; return ''+n; }

function draw(posts, profiles){
  var st = document.getElementById('insStatus');
  var list = document.getElementById('insList');
  if(!list) return;
  posts.sort(function(a,b){ return (Number(b.views||0)+Number(b.likes||0)) - (Number(a.views||0)+Number(a.likes||0)); });
  var tv=0, tl=0, tc=0;
  posts.forEach(function(p){ tv+=Number(p.views||p.view_count||0); tl+=Number(p.likes||p.like_count||0); tc+=Number(p.comments||p.comment_count||0); });
  if(st) st.innerHTML = '<div style="display:flex;gap:10px;text-align:center">'
    + '<div style="flex:1"><b style="font-size:20px">'+posts.length+'</b><br><small style="color:#aaa">Reels</small></div>'
    + '<div style="flex:1"><b style="font-size:20px">'+fmt(tv)+'</b><br><small style="color:#aaa">Views</small></div>'
    + '<div style="flex:1"><b style="font-size:20px">'+fmt(tl)+'</b><br><small style="color:#aaa">Likes</small></div>'
    + '<div style="flex:1"><b style="font-size:20px">'+fmt(tc)+'</b><br><small style="color:#aaa">Comments</small></div></div>';

  list.innerHTML = posts.map(function(p,i){
    var uname = p.username || p.user_name || p.author || 'unknown';
    var prof = profiles[uname] || profiles[(uname||'').replace(/^@/,'')] || {};
    var avatar = prof.avatar_url || prof.avatar || '';
    var v = Number(p.views||p.view_count||0), l = Number(p.likes||p.like_count||0), c = Number(p.comments||p.comment_count||0);
    var cap = (p.caption||p.title||'').toString().slice(0,60);
    return '<div style="display:flex;gap:12px;background:#111;border:1px solid #222;border-radius:16px;padding:12px;margin-bottom:10px;align-items:center">'
      + '<div style="width:44px;height:44px;border-radius:50%;background:#222;overflow:hidden;flex-shrink:0">'
      + (avatar ? '<img src="'+avatar+'" style="width:100%;height:100%;object-fit:cover">' : '') + '</div>'
      + '<div style="flex:1;min-width:0"><b>@'+uname+'</b> <span style="color:#888;font-size:12px">#'+(i+1)+'</span>'
      + '<div style="color:#aaa;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+cap+'</div>'
      + '<div style="font-size:13px;margin-top:4px">👁 '+fmt(v)+' &nbsp; ❤️ '+fmt(l)+' &nbsp; 💬 '+fmt(c)+'</div></div></div>';
  }).join('') || '<div style="padding:20px;text-align:center;color:#aaa">Reel eh illa da</div>';
}

function init(){
  makeRoot();
  ensureClient(function(client){
    var st = document.getElementById('insStatus');
    if(st) st.innerHTML = '✅ Connect aayiduchu da, data varudhu da...';
    Promise.all([
      client.from('posts').select('*').order('created_at',{ascending:false}).limit(200),
      client.from('profiles').select('*').limit(500)
    ]).then(function(res){
      var posts = (res[0] && res[0].data) || [];
      var profs = (res[1] && res[1].data) || [];
      var map = {};
      profs.forEach(function(p){ if(p.username) map[p.username]=p; if(p.user_name) map[p.user_name]=p; });
      console.log('INSIGHTS posts', posts.length);
      draw(posts, map);
    }).catch(function(e){
      if(st) st.innerHTML = '❌ Error da: '+(e.message||e);
    });
  });
}

if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();
