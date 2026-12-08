// ===== PIXORO SEARCH - v1234 - THANI FILE DA =====
// ✅ v1234 FIX - Search Page Black Illa da - Login Illanaalum Explore Theriyum da
// ✅ v1234 FIX - Pixoro Name - Full Remove da - No users la Kooda Pixoro Illa da
// ✅ v1234 FIX - Media URL Relative na - Full URL aakkiten da - Photo Black Illa da
// ✅ v1234 FIX - Photo Fail Aana Hide Panna Maaten da - Placeholder Kaattuvan da
let supa=null;
function getSupa(){
  if(window.supa){ supa=window.supa; return supa; }
  if(typeof window.pixoroProfileGetSupa==='function'){ try{ let s=window.pixoroProfileGetSupa(); if(s&&s.auth){ supa=s; window.supa=s; return s; } }catch(e){} }
  if(window.__pixoroSupa && window.__pixoroSupa.auth){ supa=window.__pixoroSupa; return supa; }
  return window.supa||supa||null;
}
window.getSupa=getSupa;
function cleanUser(u){if(!u)return'';u=String(u).trim();if(u.includes('@'))u=u.split('@')[0];return u.replace(/[^a-zA-Z0-9_.]/g,'').toLowerCase()||''}
function getActiveId(){
  try{
    var a = localStorage.getItem('pixoro_active_id') || ''; if(a) return a;
    var owned = JSON.parse(localStorage.getItem('pixoro_owned_ids')||'[]'); if(owned.length) return String(owned[0]);
    var saved = JSON.parse(localStorage.getItem('pixoro_saved_accounts')||'[]'); if(saved.length) return String(saved[0].id);
  }catch(e){}
  return window.ME_ID || '';
}
// ✅ v1234 - Media URL Fix da - Relative na Full URL da - Illana Photo Black da
function safeMedia(v){
  if(!v) return ""; v=String(v).trim(); if(!v) return "";
  if(v.startsWith("http")||v.startsWith("blob:")||v.startsWith("data:")) return v;
  try{ let s=getSupa(); let base=s?.supabaseUrl||s?.supabase_url||""; if(base) return base+"/storage/v1/object/public/"+v.replace(/^\//,""); }catch(e){}
  return v;
}
let ME_RAW='',ME_ID='',profileMap={},allProfilesCache=[],allPosts=[],blockedIds=new Set(),blockedMeIds=new Set()
function getRealPfp(u){
  let p = profileMap[cleanUser(u)] || allProfilesCache.find(x=>String(x.id)===String(u));
  let url = p ? (p.avatar_url||p.profile_pic||p.photo_url||'') : '';
  url = safeMedia(url);
  if(url && url.includes('http') && url.length>10 && !url.includes('ui-avatars')) return url;
  if(window._PIXORO_PFP_CACHE){
    let cached = window._PIXORO_PFP_CACHE[cleanUser(u)] || window._PIXORO_PFP_CACHE[String(u)];
    if(cached) return safeMedia(cached);
  }
  return '';
}
function letterFor(u){let n=cleanUser(u||'');let l=n.replace(/[^a-zA-Z]/g,'').charAt(0).toUpperCase();return l||'P';}
function avatarHtml(u, pid, uname){
  let url=getRealPfp(u);let L=letterFor(u);
  let link = uname ? `onclick="event.stopPropagation();location.href='profile.html?user=${encodeURIComponent(uname)}&v=1234'"` : (pid ? `onclick="event.stopPropagation();location.href='profile.html?user=${encodeURIComponent(u)}&v=1234'"` : '');
  if(url) return `<img src="${url}" ${link} style="cursor:pointer" onerror="this.outerHTML='<div class=&quot;avaL&quot;>${L}</div>'">`;
  return `<div class="avaL" ${link} style="cursor:pointer">${L}</div>`;
}
function getPfp(u){ let r=getRealPfp(u); if(r) return r; return ''; }
function getBestMedia(p){
  let raw = p.media_url||p.video_url||p.image_url||'';
  raw = safeMedia(raw);
  if(p._from==='reels') return {url:raw,isVid:true};
  let m=raw.toLowerCase().split('?')[0];
  if(m.endsWith('.mp4')||m.endsWith('.mov')||m.endsWith('.webm')||m.endsWith('.m4v')) return {url:raw,isVid:true};
  return {url:raw,isVid:false};
}
function goToPost(p){let best=getBestMedia(p);if(best.isVid){location.href='reels.html?id='+p.id;}else{location.href='index.html?id='+p.id;}}
window.toggleFollow = window.pixoroToggleFollow;
window.toggleF = window.pixoroToggleFollow;
async function pixoroSendNotification(){ return; }
window.pixoroSendNotification = pixoroSendNotification;
let SEARCH_AUTH_DONE = false;
function getGridEl(){ return document.getElementById('grid') || document.getElementById('exploreGrid') || document.getElementById('searchGrid'); }
async function loadBlocked(){
  blockedIds = new Set(); blockedMeIds = new Set();
  try{
    let s=getSupa(); if(!s) return;
    if(typeof window.pixoroGetBlockedIds === "function"){ try{ let ids = await window.pixoroGetBlockedIds(); (ids||[]).forEach(x=> blockedIds.add(String(x))); }catch(e){} }
    if(window.PIXORO_BLOCKED_USERS) window.PIXORO_BLOCKED_USERS.forEach(x=>blockedIds.add(String(x)));
    if(window.PIXORO_BLOCKED_ME) window.PIXORO_BLOCKED_ME.forEach(x=>blockedMeIds.add(String(x)));
    if(typeof window.pixoroLoadBlockedAll==='function'){ try{ let r=await window.pixoroLoadBlockedAll(); (r.blockedUsers||[]).forEach(x=>blockedIds.add(String(x))); (r.blockedMe||[]).forEach(x=>blockedMeIds.add(String(x))); }catch(e){} }
    try{ let {data} = await s.from('blocked_users').select('blocked_user_id').eq('user_id', ME_ID); (data||[]).forEach(x=> blockedIds.add(String(x.blocked_user_id))); }catch(e){}
    try{ let {data: byMe} = await s.from('blocked_users').select('user_id').eq('blocked_user_id', ME_ID); (byMe||[]).forEach(x=> blockedMeIds.add(String(x.user_id))); }catch(e){}
    try{ let {data: b2} = await s.from('blocks').select('blocked_id').eq('blocker_id', ME_ID); (b2||[]).forEach(x=>{ if(x.blocked_id) blockedIds.add(String(x.blocked_id)); }); }catch(e){}
    try{ let {data: b3} = await s.from('blocks').select('blocker_id').eq('blocked_id', ME_ID); (b3||[]).forEach(x=>{ if(x.blocker_id) blockedMeIds.add(String(x.blocker_id)); }); }catch(e){}
    blockedMeIds.forEach(x=>blockedIds.add(String(x)));
  }catch(e){}
  window.PIXORO_BLOCKED_IDS = [...blockedIds];
}
async function init(){
  if(SEARCH_AUTH_DONE) return;
  SEARCH_AUTH_DONE = true;
  for(let i=0;i<15;i++){ if(getSupa()) break; await new Promise(r=>setTimeout(r,200)); }
  if(!getSupa()){
    let g = getGridEl(); if(g) g.innerHTML='<p style="padding:30px;color:#888;text-align:center">Supabase Connect Aagala da<br><button onclick="location.reload()" style="background:#FF2DCC;color:#fff;border:0;padding:10px 20px;border-radius:10px;font-weight:900;margin-top:10px">Refresh</button></p>';
    return;
  }
  supa=getSupa();
  let session = null;
  try{ let r = await supa.auth.getSession(); session = r.data?.session || null; }catch(e){}
  if(!session){ await new Promise(r=>setTimeout(r,500)); try{ let s2 = await supa.auth.getSession(); session = s2.data.session; }catch(e){} }
  ME_ID = getActiveId() || session?.user?.id || "";
  window.ME_ID=ME_ID;
  let myProf=null;
  try{
    if(session?.user?.id){
      let {data:owned}=await supa.from('profiles').select('*').eq('owner_id', session.user.id || '');
      if(owned && owned.length){ myProf = owned.find(p=>String(p.id)===String(ME_ID)) || owned.find(p=>String(p.gmail||p.email||'').toLowerCase()===String(session?.user?.email||'').toLowerCase()) || owned[0]; }
    }
  }catch(e){}
  if(!myProf && ME_ID){ try{ let {data:m}=await supa.from('profiles').select('*').eq('id',ME_ID).maybeSingle(); myProf=m; }catch(e){} }
  ME_RAW=cleanUser(myProf?.username||session?.user?.email?.split('@')[0]||'');window.ME_RAW=ME_RAW;
  try{ if(myProf && (myProf.gmail||myProf.email)) localStorage.setItem('pixoro_gmail', String(myProf.gmail||myProf.email).toLowerCase()); else if(session?.user?.email) localStorage.setItem('pixoro_gmail', String(session.user.email).toLowerCase()); if(ME_RAW) localStorage.setItem('pixoro_username', ME_RAW); }catch(e){}
  await loadBlocked();
  try{
    let {data:profs}=await supa.from('profiles').select('id,username,avatar_url,profile_pic,photo_url,bio,full_name,display_name,gmail,email').limit(100);
    allProfilesCache=(profs||[]).filter(p=>!blockedIds.has(String(p.id)) && String(p.id)!==String(ME_ID));
    (allProfilesCache||[]).forEach(p=>{profileMap[cleanUser(p.username)]=p});
  }catch(e){}
  let el=document.getElementById('navPfp'); if(el){ let myPfp=getPfp(ME_RAW); if(myPfp) el.src=myPfp; }
  if(window.pixoroLoadFollowing) try{ await window.pixoroLoadFollowing(); }catch(e){}
  loadTrending();
}
async function loadTrending(){
  let s=getSupa(); if(!s) return;
  let grid = getGridEl(); if(!grid) return;
  grid.style.display='grid';
  await loadBlocked();
  let all=[];
  try{let r=await s.from('posts').select('*').order('created_at',{ascending:false}).limit(30);if(r.data) all=all.concat(r.data.map(p=>({...p,_from:'posts'})));}catch(e){ console.log("SEARCH POSTS FAIL", e); }
  try{let r=await s.from('reels').select('*').order('created_at',{ascending:false}).limit(30);if(r.data) all=all.concat(r.data.map(p=>({...p,_from:'reels'})));}catch(e){}
  let seenUrl=new Set(),seenId=new Set(),deduped=[];
  for(let p of all){
    let raw=safeMedia(p.media_url||p.video_url||p.image_url||'').trim();if(!raw) continue;
    if(p.is_archived === true) continue;
    if(p.user_id && blockedIds.has(String(p.user_id))) continue;
    let u=raw.split('?')[0].split('#')[0].toLowerCase().trim();
    let fileKey=u.includes('/storage/')?u.split('/storage/')[1]:u;
    if(seenUrl.has(u)||seenUrl.has(fileKey)) continue;
    if(seenId.has(String(p.id))) continue;
    seenUrl.add(u);seenUrl.add(fileKey);seenId.add(String(p.id));deduped.push(p);
  }
  allPosts=deduped;
  if(!deduped.length){ grid.innerHTML='<p style="padding:30px;color:#777;text-align:center">No posts yet da 📸<br><span style="font-size:12px">Neenga First Post Podunga da</span></p>'; return; }
  // ✅ v1234 - Photo Fail Aana Hide Panna Maaten da - Grey Box Dhaan Kaattuvan da - Black Illa da
  grid.innerHTML=deduped.map((p,idx)=>{let best=getBestMedia(p);if(!best.url) return '';if(best.isVid) return `<div class="gridItem" onclick="goToPost(allPosts[${idx}])"><video src="${best.url}" muted playsinline preload="metadata"></video><span class="play">▶</span></div>`;return `<div class="gridItem" onclick="goToPost(allPosts[${idx}])"><img src="${best.url}" loading="lazy" onerror="this.style.display='none';this.parentElement.style.background='#222'"></div>`;}).join('');
}
let _searchTimer = null;
async function doSearch(){
  clearTimeout(_searchTimer);
  _searchTimer = setTimeout(async ()=>{
    let s=getSupa(); if(!s) return;
    let inp = document.getElementById('searchInput'); if(!inp) return;
    let qRaw=inp.value.trim();
    let trend=document.getElementById('trendingWrap');let box=document.getElementById('results');
    if(!qRaw){if(box) box.innerHTML='';if(trend) trend.style.display='block';let g=getGridEl(); if(g) g.style.display='grid';return;}
    if(trend) trend.style.display='none';
    let cleanQ=cleanUser(qRaw);
    await loadBlocked();
    let list=[];
    try{
      let {data: profs} = await s.from('profiles').select('id,username,avatar_url,profile_pic,photo_url,bio').ilike('username','%'+cleanQ+'%').limit(30);
      list = (profs||[]).filter(p=>String(p.id)!==String(ME_ID) && !blockedIds.has(String(p.id)));
    }catch(e){}
    if(!list.length){
      list = allProfilesCache.filter(p=>{if(String(p.id)===String(ME_ID)) return false;if(blockedIds.has(String(p.id))) return false;let uname=cleanUser(p.username||'');return uname.includes(cleanQ);});
    }
    list = list.filter(p=> !blockedIds.has(String(p.id)));
    list.forEach(p=>{ profileMap[cleanUser(p.username)]=p; });
    // ✅ v1234 - Pixoro Word Remove da - Try: Name nu Mattum da
    if(!list.length){if(box) box.innerHTML=`<p style="padding:30px 20px;color:#777;text-align:center">No users found da<br>Try: <b style="color:#fff">name</b></p>`;return;}
    if(box) box.innerHTML=list.slice(0,30).map(p=>{
      let u=cleanUser(p.username);
      let isFollowing = window.pixoroIsFollowing ? window.pixoroIsFollowing(u) : (window.PIXORO_FOLLOWING_NAMES ? window.PIXORO_FOLLOWING_NAMES.has(u) : false);
      return `<div class="userRow" onclick="location.href='profile.html?user=${encodeURIComponent(u)}&v=1234'"><div class="uAva">${avatarHtml(u, p.id, u)}</div><div style="flex:1;min-width:0" onclick="event.stopPropagation();location.href='profile.html?user=${encodeURIComponent(u)}&v=1234'"><b>@${u}</b><div style="font-size:12px;color:#888;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.bio||''}</div></div><button data-follow-user="${u}" data-follow-username="${u}" class="followBtnSearch ${isFollowing?'following':''}" onclick="event.stopPropagation();pixoroToggleFollow('${u}',this)">${isFollowing?'Following':'Follow'}</button></div>`;
    }).join('');
    if(window.pixoroPaintAllFollowBtns) window.pixoroPaintAllFollowBtns();
  }, 250);
}
window.goToPost=goToPost;
window.doSearch=doSearch;
window.pixoroLoadExplore=loadTrending;
window.addEventListener("pixoro-supa-ready", init);
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, {once:true}); else init();
