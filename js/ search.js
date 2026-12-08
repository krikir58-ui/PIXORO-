// ===== PIXORO SEARCH - v1241 - BLACK FULL FIX da =====
// ✅ V1241 FIX - File Vandha Udane - Debug ah Maathidum da - Supa ku Wait Pannaadhu da - Proof Theriyum da
// ✅ V1241 FIX - Full File ah - IIFE Box Kulla Pottachu da - Vera File Kooda Mothave Mothaadhu da
(function(){
"use strict";
try{ var _dbg0=document.getElementById('searchDebug'); if(_dbg0) _dbg0.textContent='Search.js Vandhuchu da ✅ v1241'; }catch(e){}
console.log('SEARCH V1241 LOADED ❤️');
var searchSupa=null;
function searchGetSupa(){
  try{ if(typeof window.pixoroGetSupa==='function'){ var s1=window.pixoroGetSupa(); if(s1&&s1.from){ searchSupa=s1; window.supa=s1; return s1; } } }catch(e){}
  try{ if(typeof window.pixoroProfileGetSupa==='function' && window.pixoroProfileGetSupa!==window.pixoroGetSupa){ var s2=window.pixoroProfileGetSupa(); if(s2&&s2.from){ searchSupa=s2; return s2; } } }catch(e){}
  try{ if(typeof window.getSupa==='function' && window.getSupa!==searchGetSupa){ var s3=window.getSupa(); if(s3&&s3.from){ searchSupa=s3; return s3; } } }catch(e){}
  var cands=[window.supa, window.__pixoroSupa, window.supabaseClient, window.supabase, window.client, window.__supa, window.SUPA];
  for(var i=0;i<cands.length;i++){ if(cands[i]&&cands[i].from){ searchSupa=cands[i]; window.supa=cands[i]; return cands[i]; } }
  try{
    var keys=Object.keys(window);
    for(var k=0;k<keys.length;k++){ try{ var v=window[keys[k]]; if(v && typeof v==='object' && typeof v.from==='function' && v.auth){ searchSupa=v; window.supa=v; return v; } }catch(e){} }
  }catch(e){}
  return window.supa||null;
}
function cleanUser(u){if(!u)return'';u=String(u).trim();if(u.includes('@'))u=u.split('@')[0];return u.replace(/[^a-zA-Z0-9_.]/g,'').toLowerCase()||''}
function safeMedia(v){
  if(!v) return ""; v=String(v).trim(); if(!v) return "";
  if(v.startsWith("http")||v.startsWith("blob:")||v.startsWith("data:")) return v;
  try{ var s=searchGetSupa(); var base=s&&s.supabaseUrl||s&&s.supabase_url||""; if(base) return base+"/storage/v1/object/public/"+v.replace(/^\//,""); }catch(e){}
  return v;
}
var profileMap={},allProfilesCache=[],allPosts=[];
function getGridEl(){ return document.getElementById('grid') || document.getElementById('exploreGrid'); }
function showGridMsg(html){ var g=getGridEl(); if(g){ g.style.display='block'; g.innerHTML=html; } }
function letterFor(u){var n=cleanUser(u||'');return (n.replace(/[^a-zA-Z]/g,'').charAt(0).toUpperCase()||'P');}
function getRealPfp(u){
  var p=profileMap[cleanUser(u)]||allProfilesCache.find(function(x){return String(x.id)===String(u);});
  var url=safeMedia(p?(p.avatar_url||p.profile_pic||p.photo_url||''):'');
  if(url&&url.includes('http')&&url.length>10) return url; return '';
}
function avatarHtml(u,pid,uname){
  var url=getRealPfp(u);var L=letterFor(u);
  var link="onclick=\"event.stopPropagation();location.href='profile.html?user="+encodeURIComponent(uname||u)+"&v=1241'\"";
  if(url) return '<img src="'+url+'" '+link+' style="cursor:pointer" onerror="this.style.display=\'none\'">';
  return '<div class="avaL" '+link+' style="cursor:pointer">'+L+'</div>';
}
function getBestMedia(p){
  var raw=safeMedia(p.media_url||p.video_url||p.image_url||'');
  var m=raw.toLowerCase().split('?')[0];
  if(m.endsWith('.mp4')||m.endsWith('.mov')||m.endsWith('.webm')||m.endsWith('.m4v')) return {url:raw,isVid:true};
  return {url:raw,isVid:false};
}
function goToPost(p){var b=getBestMedia(p);if(b.isVid) location.href='reels.html?id='+p.id; else location.href='index.html?id='+p.id;}
window.goToPost=goToPost;
async function loadTrending(){
  var grid=getGridEl(); if(!grid) return;
  var dbg=document.getElementById('searchDebug');
  if(dbg) dbg.textContent='Supa Theduren da... ⏳ v1241';
  grid.style.display='grid';
  grid.innerHTML='<p style="padding:30px;color:#888;text-align:center;grid-column:1/-1">Loading da... ⏳</p>';
  var s=searchGetSupa();
  for(var i=0;i<15 && !s;i++){ await new Promise(function(r){setTimeout(r,200);}); s=searchGetSupa(); }
  if(!s){
    if(dbg) dbg.textContent='Supa Kedaikkala da 😔 - Home la Post Varudha da ?';
    showGridMsg('<p style="padding:30px;color:#fff;text-align:center">Supabase Connect Aagala da 😔<br>Home Page la Post Theriyudha da ?<br><button onclick="location.reload()" style="background:#FF2DCC;color:#fff;border:0;padding:10px 20px;border-radius:20px;margin-top:10px">Retry</button></p>'); return;
  }
  if(dbg) dbg.textContent='Supa OK da ✅ - Post Edukkuren da...';
  searchSupa=s;
  var all=[];
  try{
    var r=await s.from('posts').select('*').order('created_at',{ascending:false}).limit(30);
    console.log("SEARCH POSTS", r.data && r.data.length, r.error);
    if(r.data) all=all.concat(r.data.map(function(p){var o={};for(var k in p)o[k]=p[k];o._from='posts';return o;}));
    if(r.error) throw r.error;
  }catch(e){ console.log("SEARCH POSTS FAIL", e); }
  try{
    var r2=await s.from('reels').select('*').order('created_at',{ascending:false}).limit(30);
    if(r2.data) all=all.concat(r2.data.map(function(p){var o={};for(var k in p)o[k]=p[k];o._from='reels';return o;}));
  }catch(e){}
  var seen=new Set(),deduped=[];
  for(var pi=0;pi<all.length;pi++){ var p=all[pi];
    var raw=safeMedia(p.media_url||p.video_url||p.image_url||'').trim(); if(!raw) continue;
    if(p.is_archived===true) continue;
    var k=raw.split('?')[0].toLowerCase(); if(seen.has(k)) continue; seen.add(k); deduped.push(p);
  }
  allPosts=deduped;
  window._pixoroSearchPosts=deduped;
  if(!deduped.length){
    if(dbg) dbg.textContent='Supa OK da ✅ - Aana Post Illa da 📸';
    grid.style.display='block';
    grid.innerHTML='<p style="padding:40px;color:#999;text-align:center;line-height:1.8">Innum Post Illa da 📸<br><span style="font-size:12px">Neenga First Post Podunga da</span><br><button onclick="location.reload()" style="background:#222;color:#fff;border:1px solid #333;padding:10px 20px;border-radius:20px;margin-top:12px">Refresh</button></p>';
    return;
  }
  if(dbg) dbg.textContent='Grid Vandhuchu da ✅ v1241';
  grid.style.display='grid';
  grid.innerHTML=deduped.map(function(p,idx){
    var b=getBestMedia(p); if(!b.url) return '';
    if(b.isVid) return '<div class="gridItem" onclick="window.goToPost(window._pixoroSearchPosts['+idx+'])"><video src="'+b.url+'" muted playsinline preload="metadata"></video><span class="play">▶</span></div>';
    return '<div class="gridItem" onclick="window.goToPost(window._pixoroSearchPosts['+idx+'])"><img src="'+b.url+'" loading="lazy"></div>';
  }).join('');
}
var search_t=null;
async function doSearch(){
  clearTimeout(search_t);
  search_t=setTimeout(async function(){
    var s=searchGetSupa(); if(!s) return;
    var inp=document.getElementById('searchInput'); if(!inp) return;
    var q=inp.value.trim();
    var trend=document.getElementById('trendingWrap'); var box=document.getElementById('results');
    if(!q){ if(box) box.innerHTML=''; if(trend) trend.style.display='block'; loadTrending(); return; }
    if(trend) trend.style.display='none';
    var cq=cleanUser(q);
    var list=[];
    try{
      var res=await s.from('profiles').select('id,username,avatar_url,profile_pic,photo_url,bio').ilike('username','%'+cq+'%').limit(30);
      list=res.data||[];
    }catch(e){}
    if(!list.length) list=allProfilesCache.filter(function(p){return cleanUser(p.username||'').includes(cq);});
    if(!list.length){ if(box) box.innerHTML='<p style="padding:30px;color:#777;text-align:center">No users found da<br>Try: <b style="color:#fff">name</b></p>'; return; }
    if(box) box.innerHTML=list.slice(0,30).map(function(p){
      var u=cleanUser(p.username); profileMap[u]=p;
      var isF = window.pixoroIsFollowing ? window.pixoroIsFollowing(u) : false;
      return '<div class="userRow" onclick="location.href=\'profile.html?user='+encodeURIComponent(u)+'&v=1241\'"><div class="uAva">'+avatarHtml(u,p.id,u)+'</div><div style="flex:1;min-width:0"><b>@'+u+'</b><div style="font-size:12px;color:#888;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+(p.bio||'')+'</div></div><button data-follow-user="'+u+'" class="followBtnSearch '+(isF?'following':'')+'" onclick="event.stopPropagation();pixoroToggleFollow(\''+u+'\',this)">'+(isF?'Following':'Follow')+'</button></div>';
    }).join('');
  },250);
}
window.doSearch=doSearch;
window.pixoroLoadExplore=loadTrending;
var search_started=false;
function start(){
  if(search_started) return; search_started=true;
  loadTrending();
  setTimeout(function(){ var g=getGridEl(); if(g && !g.innerHTML.trim()) loadTrending(); }, 3000);
}
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", start, {once:true}); else start();
window.addEventListener("pixoro-supa-ready", function(){ loadTrending(); });
})();
