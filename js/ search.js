// ===== PIXORO SEARCH - v1237 - BLACK FULL FIX da =====
// ✅ V1237 FIX - searchGetSupa - Ella Edathulayum Thedudhu da - Core Vera Peru la Vechirundhaalum Kedaikkum da
// ✅ V1237 FIX - window.getSupa ah Thoda Koodaadhu da - Set Panna Koodaadhu da - Koopda Mattum Laam da - Loop Varaadhu da
// RULE: Page Open Aana Udane - Loading Theriyanum da - Black Irukka Koodaadhu da
let supa=null;
function searchGetSupa(){
  // ✅ 1 - Core oda Function da
  try{ if(typeof window.pixoroGetSupa==='function'){ let s=window.pixoroGetSupa(); if(s&&s.from){ supa=s; window.supa=s; return s; } } }catch(e){}
  try{ if(typeof window.pixoroProfileGetSupa==='function' && window.pixoroProfileGetSupa!==window.pixoroGetSupa){ let s=window.pixoroProfileGetSupa(); if(s&&s.from){ supa=s; return s; } } }catch(e){}
  // ✅ 2 - Pazhaya getSupa - Koopda Laam da - Set Panna Koodaadhu da - Loop Varaadhu da
  try{ if(typeof window.getSupa==='function' && window.getSupa!==searchGetSupa){ let s=window.getSupa(); if(s&&s.from){ supa=s; return s; } } }catch(e){}
  // ✅ 3 - Direct Variable la Irundha da
  let cands=[window.supa, window.__pixoroSupa, window.supabaseClient, window.supabase, window.client, window.__supa, window.SUPA];
  for(let c of cands){ if(c&&c.from){ supa=c; window.supa=c; return c; } }
  // ✅ 4 - Core Vera Peru la Vechirundha - Ella Window ah Thedu da - Idhu Dhaan Final da
  try{
    for(let k of Object.keys(window)){
      try{ let v=window[k]; if(v && typeof v==='object' && typeof v.from==='function' && v.auth){ supa=v; window.supa=v; return v; } }catch(e){}
    }
  }catch(e){}
  return window.supa||null;
}
// ❌ Idha Poda Koodaadhu da - window.getSupa = getSupa - Core ah Adichidum da - Loop Varum da
function cleanUser(u){if(!u)return'';u=String(u).trim();if(u.includes('@'))u=u.split('@')[0];return u.replace(/[^a-zA-Z0-9_.]/g,'').toLowerCase()||''}
function getActiveId(){ try{ return localStorage.getItem('pixoro_active_id')||window.ME_ID||''; }catch(e){ return window.ME_ID||''; } }
function safeMedia(v){
  if(!v) return ""; v=String(v).trim(); if(!v) return "";
  if(v.startsWith("http")||v.startsWith("blob:")||v.startsWith("data:")) return v;
  try{ let s=searchGetSupa(); let base=s?.supabaseUrl||s?.supabase_url||""; if(base) return base+"/storage/v1/object/public/"+v.replace(/^\//,""); }catch(e){}
  return v;
}
let ME_RAW='',ME_ID='',profileMap={},allProfilesCache=[],allPosts=[],blockedIds=new Set();
function getGridEl(){ return document.getElementById('grid') || document.getElementById('exploreGrid'); }
function showGridMsg(html){ let g=getGridEl(); if(g){ g.style.display='block'; g.innerHTML=html; } }
function letterFor(u){let n=cleanUser(u||'');return (n.replace(/[^a-zA-Z]/g,'').charAt(0).toUpperCase()||'P');}
function getRealPfp(u){
  let p=profileMap[cleanUser(u)]||allProfilesCache.find(x=>String(x.id)===String(u));
  let url=safeMedia(p?(p.avatar_url||p.profile_pic||p.photo_url||''):'');
  if(url&&url.includes('http')&&url.length>10) return url; return '';
}
function avatarHtml(u,pid,uname){
  let url=getRealPfp(u);let L=letterFor(u);
  let link=`onclick="event.stopPropagation();location.href='profile.html?user=${encodeURIComponent(uname||u)}&v=1237'"`;
  if(url) return `<img src="${url}" ${link} style="cursor:pointer" onerror="this.outerHTML='<div class=&quot;avaL&quot;>${L}</div>'">`;
  return `<div class="avaL" ${link} style="cursor:pointer">${L}</div>`;
}
function getBestMedia(p){
  let raw=safeMedia(p.media_url||p.video_url||p.image_url||'');
  let m=raw.toLowerCase().split('?')[0];
  if(m.endsWith('.mp4')||m.endsWith('.mov')||m.endsWith('.webm')||m.endsWith('.m4v')) return {url:raw,isVid:true};
  return {url:raw,isVid:false};
}
function goToPost(p){let b=getBestMedia(p);if(b.isVid) location.href='reels.html?id='+p.id; else location.href='index.html?id='+p.id;}
window.goToPost=goToPost;
async function loadTrending(){
  let grid=getGridEl(); if(!grid) return;
  let dbg=document.getElementById('searchDebug');
  if(dbg) dbg.textContent='Supa Theduren da... ⏳ v1237';
  grid.style.display='grid';
  grid.innerHTML='<p style="padding:30px;color:#888;text-align:center;grid-column:1/-1">Loading da... ⏳</p>';
  let s=searchGetSupa();
  for(let i=0;i<15 && !s;i++){ await new Promise(r=>setTimeout(r,200)); s=searchGetSupa(); }
  if(!s){
    if(dbg) dbg.textContent='Supa Kedaikkala da 😔 - Home la Post Varudha da ?';
    showGridMsg('<p style="padding:30px;color:#fff;text-align:center">Supabase Connect Aagala da 😔<br>Home Page la Post Theriyudha da ?<br><button onclick="location.reload()" style="background:#FF2DCC;color:#fff;border:0;padding:10px 20px;border-radius:20px;margin-top:10px">Retry</button></p>'); return;
  }
  if(dbg) dbg.textContent='Supa OK da ✅ - Post Edukkuren da...';
  supa=s;
  let all=[];
  try{
    let r=await s.from('posts').select('*').order('created_at',{ascending:false}).limit(30);
    console.log("SEARCH POSTS", r.data?.length, r.error);
    if(r.data) all=all.concat(r.data.map(p=>({...p,_from:'posts'})));
    if(r.error) throw r.error;
  }catch(e){ console.log("SEARCH POSTS FAIL", e); }
  try{
    let r=await s.from('reels').select('*').order('created_at',{ascending:false}).limit(30);
    if(r.data) all=all.concat(r.data.map(p=>({...p,_from:'reels'})));
  }catch(e){}
  let seen=new Set(),deduped=[];
  for(let p of all){
    let raw=safeMedia(p.media_url||p.video_url||p.image_url||'').trim(); if(!raw) continue;
    if(p.is_archived===true) continue;
    let k=raw.split('?')[0].toLowerCase(); if(seen.has(k)) continue; seen.add(k); deduped.push(p);
  }
  allPosts=deduped;
  if(!deduped.length){
    if(dbg) dbg.textContent='Supa OK da ✅ - Aana Post Illa da 📸';
    grid.style.display='block';
    grid.innerHTML='<p style="padding:40px;color:#999;text-align:center;line-height:1.8">Innum Post Illa da 📸<br><span style="font-size:12px">Neenga First Post Podunga da</span><br><button onclick="location.reload()" style="background:#222;color:#fff;border:1px solid #333;padding:10px 20px;border-radius:20px;margin-top:12px">Refresh</button></p>';
    return;
  }
  if(dbg) dbg.textContent='Grid Vandhuchu da ✅ v1237';
  grid.style.display='grid';
  grid.innerHTML=deduped.map((p,idx)=>{
    let b=getBestMedia(p); if(!b.url) return '';
    if(b.isVid) return `<div class="gridItem" onclick="goToPost(allPosts[${idx}])"><video src="${b.url}" muted playsinline preload="metadata"></video><span class="play">▶</span></div>`;
    return `<div class="gridItem" onclick="goToPost(allPosts[${idx}])"><img src="${b.url}" loading="lazy" onerror="this.style.display='none';this.parentElement.style.background='#222'"></div>`;
  }).join('');
}
let _t=null;
async function doSearch(){
  clearTimeout(_t);
  _t=setTimeout(async ()=>{
    let s=searchGetSupa(); if(!s) return;
    let inp=document.getElementById('searchInput'); if(!inp) return;
    let q=inp.value.trim();
    let trend=document.getElementById('trendingWrap'); let box=document.getElementById('results');
    if(!q){ if(box) box.innerHTML=''; if(trend) trend.style.display='block'; loadTrending(); return; }
    if(trend) trend.style.display='none';
    let cq=cleanUser(q);
    let list=[];
    try{
      let {data}=await s.from('profiles').select('id,username,avatar_url,profile_pic,photo_url,bio').ilike('username','%'+cq+'%').limit(30);
      list=data||[];
    }catch(e){}
    if(!list.length) list=allProfilesCache.filter(p=>cleanUser(p.username||'').includes(cq));
    if(!list.length){ if(box) box.innerHTML=`<p style="padding:30px;color:#777;text-align:center">No users found da<br>Try: <b style="color:#fff">name</b></p>`; return; }
    if(box) box.innerHTML=list.slice(0,30).map(p=>{
      let u=cleanUser(p.username); profileMap[u]=p;
      let isF = window.pixoroIsFollowing ? window.pixoroIsFollowing(u) : false;
      return `<div class="userRow" onclick="location.href='profile.html?user=${encodeURIComponent(u)}&v=1237'"><div class="uAva">${avatarHtml(u,p.id,u)}</div><div style="flex:1;min-width:0"><b>@${u}</b><div style="font-size:12px;color:#888;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.bio||''}</div></div><button data-follow-user="${u}" class="followBtnSearch ${isF?'following':''}" onclick="event.stopPropagation();pixoroToggleFollow('${u}',this)">${isF?'Following':'Follow'}</button></div>`;
    }).join('');
  },250);
}
window.doSearch=doSearch;
window.pixoroLoadExplore=loadTrending;
let _started=false;
function start(){
  if(_started) return; _started=true;
  loadTrending();
  setTimeout(()=>{ let g=getGridEl(); if(g && !g.innerHTML.trim()) loadTrending(); }, 3000);
}
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", start, {once:true}); else start();
window.addEventListener("pixoro-supa-ready", ()=>{ loadTrending(); });
