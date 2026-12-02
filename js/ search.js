// ===== PIXORO SEARCH - v1166 - THANI FILE DA =====
// ✅ v1166 FIX - Active ID Dhaan da - Auth ID Illa da - Block List Active ID la Dhaan da
// ✅ v1166 FIX - Block Panna User - Search la Varadhu da - Trending la Varadhu da - Profile la Varadhu da
let supa=null;
function getSupa(){
  if(window.supa) supa=window.supa;
  if(!supa && window.supabase && window.PIXORO_URL && window.PIXORO_KEY){
    try{ window.supa=window.supabase.createClient(window.PIXORO_URL, window.PIXORO_KEY); supa=window.supa; }catch(e){}
  }
  return window.supa||supa;
}
window.getSupa=getSupa;
function cleanUser(u){if(!u)return'';u=String(u).trim();if(u.includes('@'))u=u.split('@')[0];return u.replace(/[^a-zA-Z0-9_.]/g,'').toLowerCase()||''}
// ✅ v1166 FIX - Active ID Dhaan da
function getActiveId(){
  try{
    var a = localStorage.getItem('pixoro_active_id') || '';
    if(a) return a;
    var b = localStorage.getItem('pixoro_my_id') || '';
    if(b) return b;
  }catch(e){}
  return window.ME_ID || '';
}
let ME_RAW='',ME_ID='',profileMap={},allProfilesCache=[],allPosts=[],blockedIds=new Set()
function getRealPfp(u){
  let p = profileMap[cleanUser(u)] || allProfilesCache.find(x=>String(x.id)===String(u));
  let url = p ? (p.avatar_url||p.profile_pic||p.photo_url||'') : '';
  if(url && url.includes('http') && url.length>10) return url;
  if(window._PIXORO_PFP_CACHE){
    let cached = window._PIXORO_PFP_CACHE[cleanUser(u)] || window._PIXORO_PFP_CACHE[String(u)];
    if(cached) return cached;
  }
  return '';
}
function letterFor(u){let n=cleanUser(u||'');let l=n.replace(/[^a-zA-Z]/g,'').charAt(0).toUpperCase();return l||'P';}
function avatarHtml(u, pid){
  let url=getRealPfp(u);let L=letterFor(u);
  let link = pid ? `onclick="event.stopPropagation();location.href='profile.html?u=${pid}'"` : '';
  if(url) return `<img src="${url}" ${link} style="cursor:pointer" onerror="this.outerHTML='<div class=&quot;avaL&quot;>${L}</div>'">`;
  return `<div class="avaL" ${link} style="cursor:pointer">${L}</div>`;
}
function getPfp(u){let r=getRealPfp(u);if(r) return r;return 'https://ui-avatars.com/api/?name='+letterFor(u)+'&background=ff5ea8&color=fff&size=200&bold=true';}
function getBestMedia(p){if(p._from==='reels') return {url:p.video_url||p.media_url||'',isVid:true};let m=(p.media_url||p.video_url||'').toLowerCase().split('?')[0];if(m.endsWith('.mp4')||m.endsWith('.mov')||m.endsWith('.webm')||m.endsWith('.m4v')) return {url:p.media_url||p.video_url,isVid:true};return {url:p.media_url||p.video_url||p.image_url||'',isVid:false};}
function goToPost(p){let best=getBestMedia(p);if(best.isVid){location.href='reels.html?id='+p.id;}else{location.href='index.html?id='+p.id;}}
window.toggleFollow = window.pixoroToggleFollow;
window.toggleF = window.pixoroToggleFollow;
async function pixoroSendNotification(){ return; }
window.pixoroSendNotification = pixoroSendNotification;
let SEARCH_AUTH_DONE = false;
// ✅ v1166 FIX - Block List - 3 Vazhiya Paakku da - Onnu Miss Aana Kooda Block Work Aagum da
async function loadBlocked(){
  blockedIds = new Set();
  try{
    let s=getSupa(); if(!s) return;
    // 1. pixoroGetBlockedIds - Feed / Reels la Use Pannuradhu Dhaan da - Adhu Dhaan Boss da
    if(typeof window.pixoroGetBlockedIds === "function"){
      try{ let ids = await window.pixoroGetBlockedIds(); (ids||[]).forEach(x=> blockedIds.add(String(x))); }catch(e){}
    }
    // 2. blocked_users - Naan Block Pannen da
    try{
      let {data} = await s.from('blocked_users').select('blocked_user_id').eq('user_id', ME_ID);
      (data||[]).forEach(x=> blockedIds.add(String(x.blocked_user_id)));
    }catch(e){}
    // 3. blocked_users - Avan Enna Block Pannan da - Avanum Varave Koodadhu da
    try{
      let {data: byMe} = await s.from('blocked_users').select('user_id').eq('blocked_user_id', ME_ID);
      (byMe||[]).forEach(x=> blockedIds.add(String(x.user_id)));
    }catch(e){}
    // 4. blocks table - Vera Table la Irundha Kooda da
    try{
      let {data: b2} = await s.from('blocks').select('blocked_id').eq('blocker_id', ME_ID);
      (b2||[]).forEach(x=> blockedIds.add(String(x.blocked_id || x.blocked_user_id)));
    }catch(e){}
  }catch(e){}
  window.PIXORO_BLOCKED_IDS = [...blockedIds];
}
async function init(){
  if(SEARCH_AUTH_DONE) return;
  for(let i=0;i<30;i++){ if(getSupa()) break; await new Promise(r=>setTimeout(r,200)); }
  if(!getSupa()){
    document.getElementById('grid').innerHTML='<p style="padding:30px;color:#888;text-align:center">Supabase Connect Aagala da<br>pixoro-core.js la URL / KEY check pannu da<br><button onclick="location.reload()" style="background:#FFD700;color:#000;border:0;padding:10px 20px;border-radius:10px;font-weight:900;margin-top:10px">Refresh</button></p>';
    return;
  }
  SEARCH_AUTH_DONE = true;
  supa=getSupa();
  // ✅ v1166 FIX - Active ID Dhaan da - Auth ah Thodadha da
  let session = null;
  try{ let r = await supa.auth.getSession(); session = r.data?.session || null; }catch(e){}
  if(!session){
    await new Promise(r=>setTimeout(r,800));
    try{ let s2 = await supa.auth.getSession(); session = s2.data.session; }catch(e){}
  }
  ME_ID = getActiveId() || session?.user?.id || "";
  if(!ME_ID){location.href='login.html';return}
  window.ME_ID=ME_ID;
  let {data:myProf}=await supa.from('profiles').select('*').eq('id',ME_ID).maybeSingle();
  ME_RAW=cleanUser(myProf?.username||session?.user?.email?.split('@')[0]||'');window.ME_RAW=ME_RAW;
  await loadBlocked();
  let {data:profs}=await supa.from('profiles').select('id,username,avatar_url,profile_pic,photo_url,bio,full_name,display_name').limit(100);
  // ✅ v1166 FIX - Block Panna User - Cache la Ye Vara Koodadhu da
  allProfilesCache=(profs||[]).filter(p=>!blockedIds.has(String(p.id)) && String(p.id)!==String(ME_ID));
  (allProfilesCache||[]).forEach(p=>{profileMap[cleanUser(p.username)]=p});
  let el=document.getElementById('navPfp');if(el) el.src=getPfp(ME_RAW);
  if(window.pixoroLoadFollowing) await window.pixoroLoadFollowing();
  loadTrending();
}
async function loadTrending(){
  let s=getSupa(); if(!s) return;
  // ✅ Block List Fresh ah Edu da - Trending la Block User Vara Koodadhu da
  await loadBlocked();
  let all=[];
  try{let r=await s.from('posts').select('*').eq('is_archived',false).order('created_at',{ascending:false}).limit(30);if(r.data) all=all.concat(r.data.map(p=>({...p,_from:'posts'})));}catch(e){}
  try{let r=await s.from('reels').select('*').order('created_at',{ascending:false}).limit(30);if(r.data) all=all.concat(r.data.map(p=>({...p,_from:'reels'})));}catch(e){}
  let seenUrl=new Set(),seenId=new Set(),deduped=[];
  for(let p of all){
    let raw=(p.media_url||p.video_url||'').trim();if(!raw) continue;
    if(p.is_archived === true) continue;
    // ✅ v1166 FIX - Block Panna User oda Post - Trending la Varadhu da
    if(p.user_id && blockedIds.has(String(p.user_id))) continue;
    let u=raw.split('?')[0].split('#')[0].toLowerCase().trim();
    let fileKey=u.includes('/storage/')?u.split('/storage/')[1]:u;
    if(seenUrl.has(u)||seenUrl.has(fileKey)) continue;
    if(seenId.has(String(p.id))) continue;
    seenUrl.add(u);seenUrl.add(fileKey);seenId.add(String(p.id));deduped.push(p);
  }
  allPosts=deduped;
  document.getElementById('grid').innerHTML=deduped.map((p,idx)=>{let best=getBestMedia(p);if(!best.url) return '';if(best.isVid) return `<div class="gridItem" onclick="goToPost(allPosts[${idx}])"><video src="${best.url}" muted playsinline preload="metadata"></video><span class="play">▶</span></div>`;return `<div class="gridItem" onclick="goToPost(allPosts[${idx}])"><img src="${best.url}" loading="lazy" onerror="this.parentElement.style.display='none'"></div>`;}).join('');
  if(!deduped.length) document.getElementById('grid').innerHTML='<p style="padding:30px;color:#777;text-align:center">No posts yet da</p>';
}
let _searchTimer = null;
async function doSearch(){
  clearTimeout(_searchTimer);
  _searchTimer = setTimeout(async ()=>{
    let s=getSupa(); if(!s) return;
    let qRaw=document.getElementById('searchInput').value.trim();
    let trend=document.getElementById('trendingWrap');let box=document.getElementById('results');
    if(!qRaw){box.innerHTML='';trend.style.display='block';return;}
    trend.style.display='none';
    let cleanQ=cleanUser(qRaw);
    // ✅ Block List Fresh ah Edu da - Search Panna Pothu Block Panna User Vara Koodadhu da
    await loadBlocked();
    let list=[];
    try{
      let {data: profs} = await s.from('profiles').select('id,username,avatar_url,profile_pic,photo_url,bio').ilike('username','%'+cleanQ+'%').limit(30);
      // ✅ v1166 FIX - Block + Self - Rendum Filter da
      list = (profs||[]).filter(p=>String(p.id)!==String(ME_ID) && !blockedIds.has(String(p.id)));
    }catch(e){}
    if(!list.length){
      list = allProfilesCache.filter(p=>{if(String(p.id)===String(ME_ID)) return false;if(blockedIds.has(String(p.id))) return false;let uname=cleanUser(p.username||'');return uname.includes(cleanQ);});
    }
    // ✅ Double Check da - Block List la Irukkuravan - Final la Yum Filter da
    list = list.filter(p=> !blockedIds.has(String(p.id)));
    list.forEach(p=>{ profileMap[cleanUser(p.username)]=p; });
    if(!list.length){box.innerHTML=`<p style="padding:30px 20px;color:#777;text-align:center">No users found da<br>Try: <b style="color:#fff">sanjay</b></p>`;return;}
    box.innerHTML=list.slice(0,30).map(p=>{
      let u=cleanUser(p.username);
      let tick = window.goldTickHTML ? window.goldTickHTML(p) : '';
      let isFollowing = window.pixoroIsFollowing ? window.pixoroIsFollowing(u) : (window.PIXORO_FOLLOWING_NAMES ? window.PIXORO_FOLLOWING_NAMES.has(u) : false);
      return `<div class="userRow" onclick="location.href='profile.html?u=${p.id}'"><div class="uAva">${avatarHtml(u, p.id)}</div><div style="flex:1;min-width:0" onclick="event.stopPropagation();location.href='profile.html?u=${p.id}'"><b>@${u}${tick}</b><div style="font-size:12px;color:#888;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.bio||'Pixoro User'}</div></div><button data-follow-user="${u}" data-follow-username="${u}" class="followBtnSearch ${isFollowing?'following':''}" onclick="event.stopPropagation();pixoroToggleFollow('${u}',this)">${isFollowing?'Following':'Follow'}</button></div>`;
    }).join('');
    if(window.pixoroPaintAllFollowBtns) window.pixoroPaintAllFollowBtns();
  }, 250);
}
window.goToPost=goToPost;
window.doSearch=doSearch;
init()
