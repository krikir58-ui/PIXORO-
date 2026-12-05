// ===== PIXORO CORE - v1211 - LOGIC MATTUM DA =====
// ✅ V1211 FIX - Core.js la CSS ILLA da - Colour ILLA da - Size ILLA da
// ✅ V1211 FIX - Colour = base.css la Mattum da - :root --pixoro-ring da
// ✅ V1211 FIX - Size = Page File la Mattum da - feed.css / profile.css la Dhaan da
// ✅ V1211 FIX - Core = Follow / Block / Login / Supabase Mattum da
// ✅ V1211 FIX - Follow List ku Thaniya Class da - .followRowRing = 40px da
function pixoroGetBase(){ return location.href.split('?')[0].split('#')[0].replace(/\/[^\/]*$/,'/') + ''; }
window.pixoroGetBase = pixoroGetBase; window.getBase = pixoroGetBase;
function pixoroGetSupa(){
  if(typeof window.__pixoroRealGetSupa==='function'){ try{ let s=window.__pixoroRealGetSupa(); if(s&&s.auth) return s; }catch(e){} }
  if(window.supa && window.supa.auth) return window.supa;
  if(window.__pixoroSupa && window.__pixoroSupa.auth) return window.__pixoroSupa;
  return (typeof window.getSupa === 'function' && window.getSupa!==pixoroGetSupa) ? window.getSupa() : (window.supa || null);
}
window.pixoroGetSupa = pixoroGetSupa; window.pixoroProfileGetSupa = pixoroGetSupa;
function pixoroGetActiveId(){
  try{
    var a = localStorage.getItem('pixoro_active_id') || ''; if(a) return a;
    var owned = JSON.parse(localStorage.getItem('pixoro_owned_ids')||'[]'); if(owned.length) return String(owned[0]);
    var saved = JSON.parse(localStorage.getItem('pixoro_saved_accounts')||'[]'); if(saved.length) return String(saved[0].id);
  }catch(e){}
  return '';
}
window.pixoroGetActiveId = pixoroGetActiveId; window.pixoroActiveAvatarId = pixoroGetActiveId;
function pixoroGetActiveGmail(){ try{ return String(localStorage.getItem('pixoro_gmail')||'').toLowerCase(); }catch(e){ return ''; } }
window.pixoroGetActiveGmail = pixoroGetActiveGmail;
function pixoroCleanNameCore(n){ return String(n||'').trim().replace(/^@+/,'').toLowerCase().replace(/[^a-z0-9_.]/g,''); }
window.pixoroCleanNameCore = pixoroCleanNameCore;
// ✅ v1211 - CSS Inject Illa da - Colour / Size / Bottom Nav - Base.css la Dhaan da
window._PIXORO_PFP_CACHE = {};
window.getPfp = function(p){ if(!p) return ''; if(typeof p === 'string' && p.includes('http')) return p; if(p.avatar_url) return p.avatar_url; if(p.profile_pic) return p.profile_pic; if(p.photo_url) return p.photo_url; return ''; };
window.pixoroRefreshPhotos = async function(){ return; };
window.ME_ID = pixoroGetActiveId() || window.ME_ID || null;
window.ME_RAW = window.ME_RAW || '';
function pixoroIsUuid(s){ return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(s||'')); }
window.pixoroIsUuid = pixoroIsUuid;
async function pixoroFixMe(){
  var active = pixoroGetActiveId();
  if(active && pixoroIsUuid(active)){
    window.ME_ID = active;
    try{ let s = pixoroGetSupa(); if(s){ let {data:pr} = await s.from('profiles').select('username,gmail,email').eq('id', window.ME_ID).maybeSingle(); if(pr){ window.ME_RAW = pixoroCleanNameCore(pr.username); if(pr.gmail||pr.email){ try{ localStorage.setItem('pixoro_gmail', String(pr.gmail||pr.email).toLowerCase()); localStorage.setItem('pixoro_username', window.ME_RAW); }catch(e){} } } } }catch(e){}
    pixoroLoadFollowing(); return;
  }
  if(window.ME_ID && pixoroIsUuid(window.ME_ID)) return;
  try{
    let s = pixoroGetSupa(); if(!s) return;
    let {data:{session}} = await s.auth.getSession();
    if(session?.user?.id){
      try{ let {data:owned}=await s.from('profiles').select('id,username,gmail,email').eq('owner_id', session.user.id); if(owned && owned.length){ window.ME_ID = String(owned[0].id); window.ME_RAW = pixoroCleanNameCore(owned[0].username); try{ localStorage.setItem('pixoro_active_id', window.ME_ID); localStorage.setItem('pixoro_auth_id', session.user.id); if(owned[0].gmail||owned[0].email) localStorage.setItem('pixoro_gmail', String(owned[0].gmail||owned[0].email).toLowerCase()); }catch(e){} pixoroLoadFollowing(); return; } }catch(e){}
      window.ME_ID = session.user.id;
      try{ localStorage.setItem('pixoro_active_id', window.ME_ID); }catch(e){}
      let {data:pr} = await s.from('profiles').select('username').eq('id', window.ME_ID).maybeSingle(); if(pr) window.ME_RAW = pixoroCleanNameCore(pr.username);
      pixoroLoadFollowing();
    }
  }catch(e){}
}
// ===================================================
// 🔒 STORY RING - LOCKED - v1211 - DO NOT CHANGE
// ✅ Core = Logic Mattum da - CSS / Colour / Size Illa da
// ✅ Colour = base.css la Mattum da - :root --pixoro-ring da
// ✅ Size = Page File la Mattum da - feed.css / profile.css la Dhaan da
// ✅ PIXORO STYLE da - Instagram Mari Illa da - Namma Style da
// ✅ STEP 1 - Story Illa = story-ring-none - Ring Illa da - Photo Mattum + White + da
// ✅ STEP 2 - Story Potta + Paakala = story-ring-unseen - Fire + Glow da
// ✅ STEP 3 - Story Paathutta = story-ring-seen - Grey Thin + Dark Photo da
// ✅ Rule: 24h Mudinja = Delete + story-ring-none
// ❌ Idha Maatha Koodaadhu da
// ===================================================
window.__PIXORO_STORY_RING_LOCKED = true;
function pixoroIsStoryAlive(story){
  if(!story || !story.expires_at) return false;
  return new Date(story.expires_at).getTime() > Date.now();
}
async function pixoroGetStoryRing(userId){
  if(window.__PIXORO_STORY_RING_LOCKED !== true) return 'story-ring-none';
  var uid = String(userId || '');
  if(!uid) return 'story-ring-none';
  var s = pixoroGetSupa();
  if(!s) return 'story-ring-none';
  try{
    var res = await s.from('stories').select('id,expires_at').eq('user_id', uid).order('created_at', {ascending:false}).limit(20);
    var alive = (res.data || []).filter(pixoroIsStoryAlive);
    if(alive.length === 0) return 'story-ring-none';
    var me = window.ME_ID || pixoroGetActiveId();
    if(!me) return 'story-ring-unseen';
    var v = await s.from('story_views').select('story_id').eq('viewer_id', me);
    var seenIds = new Set((v.data || []).map(function(x){ return String(x.story_id); }));
    var hasUnseen = alive.some(function(st){ return !seenIds.has(String(st.id)); });
    if(hasUnseen) return 'story-ring-unseen';
    return 'story-ring-seen';
  }catch(e){ return 'story-ring-none'; }
}
async function pixoroGetMyStoryRing(){
  var me = window.ME_ID || pixoroGetActiveId();
  if(!me) return 'story-ring-none';
  return await pixoroGetStoryRing(me);
}
// ✅ v1211 - Ella Page la Kooda - PFP Ring ah Paint Pannidu da - Story.js + Reels.js + Feed Kooda Koopdum da
// ✅ Selector: [data-story-user-id] Irundha - Adhu Dhaan Owner da - Vera Edhuvum Theva Illa da
async function pixoroPaintStoryRings(){
  try{
    var els = document.querySelectorAll('[data-story-user-id]');
    if(!els.length) return;
    var cache = window._PIXORO_STORY_RING_CACHE || (window._PIXORO_STORY_RING_CACHE = {});
    var jobs = [];
    els.forEach(function(el){
      var uid = String(el.getAttribute('data-story-user-id') || '');
      if(!uid) return;
      jobs.push((async function(){
        var cls = cache[uid];
        if(!cls){ cls = await pixoroGetStoryRing(uid); cache[uid] = cls; }
        el.classList.remove('story-ring-none','story-ring-unseen','story-ring-seen');
        el.classList.add(cls);
        // ✅ My Story ku - Naan Paatha Kooda - Fire Dhaan da - Grey Aagaadhu da
        if(uid === String(window.ME_ID || pixoroGetActiveId()) && cls !== 'story-ring-none'){
          el.classList.remove('story-ring-seen'); el.classList.add('story-ring-unseen');
        }
      })());
    });
    await Promise.all(jobs);
  }catch(e){}
}
async function pixoroPostStory(imageUrl){
  var s = pixoroGetSupa();
  if(!s || !window.ME_ID) return null;
  var now = new Date();
  var expire = new Date(now.getTime() + 24*60*60*1000);
  var r = await s.from('stories').insert([{ user_id: window.ME_ID, image_url: imageUrl, expires_at: expire.toISOString(), created_at: now.toISOString() }]).select().maybeSingle();
  return r.data || null;
}
async function pixoroMarkStorySeen(storyId){
  var s = pixoroGetSupa();
  if(!s || !window.ME_ID || !storyId) return;
  try{ await s.from('story_views').upsert([{ story_id: storyId, viewer_id: window.ME_ID, viewed_at: new Date().toISOString() }], {onConflict:'story_id,viewer_id'}); }catch(e){}
  // ✅ v1211 - Story Paatha Udane - Cache Clear da - Adutha Page la Grey Thin Varum da
  try{ window._PIXORO_STORY_RING_CACHE = {}; }catch(e){}
  try{ pixoroPaintStoryRings(); }catch(e){}
}
async function pixoroCleanOldStories(){
  var s = pixoroGetSupa();
  if(!s) return;
  try{ await s.from('stories').delete().lt('expires_at', new Date().toISOString()); }catch(e){}
}
window.pixoroIsStoryAlive = pixoroIsStoryAlive;
window.pixoroGetStoryRing = pixoroGetStoryRing;
window.pixoroGetMyStoryRing = pixoroGetMyStoryRing;
window.pixoroPaintStoryRings = pixoroPaintStoryRings;
window.pixoroPostStory = pixoroPostStory;
window.pixoroMarkStorySeen = pixoroMarkStorySeen;
window.pixoroCleanOldStories = pixoroCleanOldStories;
// 🔒 STORY RING LOCK END - Idhukku Mela / Keezha Kai Vekka Koodaadhu da
async function getAllPixoroPosts(){
  let s = pixoroGetSupa(); if(!s) return [];
  let all = [];
  try{ let r1 = await s.from('posts').select('*').order('created_at',{ascending:false}).limit(100); if(r1.data) all = all.concat(r1.data.map(p=>({...p,_from:'posts'}))); }catch(e){}
  return all;
}
async function pixoroRemoveFromGrid(postId){ if(!pixoroIsUuid(postId)) return; let s = pixoroGetSupa(); if(!s) return; await s.from('posts').update({is_archived:true}).eq('id',postId); location.reload(); }
async function pixoroUnhidePost(postId){ if(!pixoroIsUuid(postId)) return; let s = pixoroGetSupa(); if(!s) return; await s.from('posts').update({is_archived:false}).eq('id',postId); location.reload(); }
async function pixoroMuteUser(userId){ if(!pixoroIsUuid(window.ME_ID) || !pixoroIsUuid(userId)) return; let s = pixoroGetSupa(); if(!s) return; try{ await s.from('muted_users').insert({user_id:window.ME_ID, muted_user_id:userId}); }catch(e){} location.reload(); }
async function pixoroBlockUser(target, username){
  let raw = String(target||'').trim(); let uname = pixoroCleanNameCore(username||'');
  if(!raw && !uname) return;
  if(!confirm('Full ah Block Pannava da?')) return;
  let s = pixoroGetSupa(); if(!s) return;
  await pixoroFixMe(); if(!pixoroIsUuid(window.ME_ID)) return;
  let targetId = pixoroIsUuid(raw) ? raw : '';
  if(!targetId){
    try{ let {data:pr}=await s.from('profiles').select('id,username').eq('username', pixoroCleanNameCore(raw||uname)).maybeSingle(); if(pr) targetId=String(pr.id); }catch(e){}
  }
  if(!targetId || targetId===String(window.ME_ID)) return;
  try{ await s.from('blocked_users').upsert({user_id:window.ME_ID, blocked_user_id:targetId},{onConflict:'user_id,blocked_user_id'}); }catch(e){}
  try{ await s.from('blocks').upsert({blocker_id:window.ME_ID, blocked_id:targetId},{onConflict:'blocker_id,blocked_id'}); }catch(e){}
  window.PIXORO_BLOCKED_IDS = [...(window.PIXORO_BLOCKED_IDS||[]), targetId];
  window.PIXORO_BLOCKED_USERS = [...(window.PIXORO_BLOCKED_USERS||[]), targetId];
  setTimeout(()=> location.reload(), 500);
}
async function pixoroUnblockUser(targetId){
  if(!pixoroIsUuid(targetId)) return; let s=pixoroGetSupa(); if(!s) return; await pixoroFixMe();
  try{ await s.from('blocked_users').delete().eq('user_id',window.ME_ID).eq('blocked_user_id',targetId); }catch(e){}
  try{ await s.from('blocks').delete().eq('blocker_id',window.ME_ID).eq('blocked_id',targetId); }catch(e){}
  setTimeout(()=>location.reload(), 300);
}
window.pixoroUnblockUser = pixoroUnblockUser;
async function pixoroGetHiddenIds(){ let s = pixoroGetSupa(); if(!s) return []; try{ let {data} = await s.from('posts').select('id').eq('is_archived',true).limit(100); return (data||[]).map(p=>String(p.id)); }catch(e){ return []; } }
async function pixoroGetMutedIds(){ if(!pixoroIsUuid(window.ME_ID)) return []; let s = pixoroGetSupa(); if(!s) return []; try{ let {data} = await s.from('muted_users').select('muted_user_id').eq('user_id',window.ME_ID); return (data||[]).map(x=>String(x.muted_user_id)); }catch(e){ return []; } }
async function pixoroGetBlockedIds(){
  if(!pixoroIsUuid(window.ME_ID)) await pixoroFixMe();
  if(!pixoroIsUuid(window.ME_ID)) return [];
  let s = pixoroGetSupa(); if(!s) return [];
  let out = new Set();
  try{ let {data} = await s.from('blocked_users').select('blocked_user_id').eq('user_id',window.ME_ID); (data||[]).forEach(x=>out.add(String(x.blocked_user_id))); }catch(e){}
  try{ let {data} = await s.from('blocked_users').select('user_id').eq('blocked_user_id',window.ME_ID); (data||[]).forEach(x=>out.add(String(x.user_id))); }catch(e){}
  try{ let {data} = await s.from('blocks').select('blocked_id').eq('blocker_id',window.ME_ID); (data||[]).forEach(x=>{ if(x.blocked_id) out.add(String(x.blocked_id)); }); }catch(e){}
  try{ let {data} = await s.from('blocks').select('blocker_id').eq('blocked_id',window.ME_ID); (data||[]).forEach(x=>{ if(x.blocker_id) out.add(String(x.blocker_id)); }); }catch(e){}
  window.PIXORO_BLOCKED_IDS = [...out];
  window.PIXORO_BLOCKED_USERS = [...out];
  return [...out];
}
async function pixoroLoadBlockedAll(){
  let ids = await pixoroGetBlockedIds();
  let me = [];
  try{ let s=pixoroGetSupa(); if(s && pixoroIsUuid(window.ME_ID)){ let {data}=await s.from('blocked_users').select('user_id').eq('blocked_user_id',window.ME_ID); me=(data||[]).map(x=>String(x.user_id)); } }catch(e){}
  window.PIXORO_BLOCKED_ME = me;
  return { blockedUsers: ids, blockedMe: me, allBlocked: ids };
}
window.pixoroLoadBlockedAll = pixoroLoadBlockedAll;
function pixoroScore(post, likedUserIds, watchMap, savedIds){ let score = 0; let hours = (Date.now() - new Date(post.created_at).getTime())/3600000; score += Math.max(0, 30 - hours); if(likedUserIds.includes(String(post.user_id))) score += 50; if((watchMap[post.id]||0) > 5) score += 40; if(savedIds.includes(String(post.id))) score += 60; return score; }
async function getPixoroFeed(){
  let all = await getAllPixoroPosts(); if(!all || all.length === 0) return [];
  let blocked = await pixoroGetBlockedIds();
  let clean = (all||[]).filter(p=>{ if(p.is_archived === true) return false; if(p.visibility === 'private_share') return false; if(p.user_id && blocked.includes(String(p.user_id))) return false; return true; });
  clean.sort((a,b)=> new Date(b.created_at) - new Date(a.created_at)); return clean;
}
function pixoroReelSetup(videoEl, postId, userId){
  if(!videoEl) return; videoEl.loop = true; videoEl.muted = true; videoEl.playsInline = true; videoEl.autoplay = true;
  videoEl.addEventListener('timeupdate', async ()=>{ if(!videoEl.dataset.counted && videoEl.currentTime > 3){ videoEl.dataset.counted='1'; if(!pixoroIsUuid(window.ME_ID) || !pixoroIsUuid(postId)) return; let s = pixoroGetSupa(); if(!s) return; try{ await s.from('views').insert({post_id:postId, user_id:window.ME_ID}); }catch(e){} } });
}
async function pixoroSendNotification(toUserId, type, postId, message){ return; }
window.pixoroSendNotification = pixoroSendNotification;
async function pixoroSave(postId, userId){
  await pixoroFixMe(); if(!pixoroIsUuid(window.ME_ID) || !pixoroIsUuid(postId)) return; let s = pixoroGetSupa(); if(!s) return;
  try{ let {data:ex} = await s.from('saves').select('id').eq('post_id',postId).eq('user_id',window.ME_ID).maybeSingle(); if(ex) return; await s.from('saves').insert({post_id:postId, user_id:window.ME_ID}); }catch(e){}
}
function pixoroOnDMSent(toUserId){ console.log("Pixoro DM Sent to:", toUserId); }
async function getPixoroExplore(myId, myFollows){ let all = await getAllPixoroPosts(); return (all||[]).filter(p=> String(p.user_id)!==String(myId) && !myFollows.includes(String(p.user_id))); }
async function pixoroSavePost(fileUrl, isReel, caption){
  let s = pixoroGetSupa(); if(!s) return;
  let myId = pixoroGetActiveId() || window.ME_ID;
  if(!myId){ let {data:{session}} = await s.auth.getSession(); if(!session) return; myId = session.user.id; }
  await pixoroFixMe();
  let cap = caption || 'Just Pixoro';
  let row = { user_id: myId, username: window.ME_RAW, media_url: fileUrl, video_url: isReel ? fileUrl : null, image_url: !isReel ? fileUrl : null, media_type: isReel ? 'reel' : 'post', caption: cap, is_archived:false, visibility:'public' };
  let {error} = await s.from('posts').insert(row);
  if(error){ console.log('POST SAVE FAIL', error.message); return; }
  location.href = isReel ? './reels.html' : './index.html';
}
async function loadProfileRealCount(){
  await pixoroFixMe(); let all = await getAllPixoroPosts(); let myId = window.ME_ID; let myRaw = pixoroCleanNameCore(window.ME_RAW);
  let mine = all.filter(p=>{ let uid = p.user_id && String(p.user_id)===String(myId); let name = pixoroCleanNameCore(p.username)===myRaw; return (uid || name) && p.is_archived !== true; });
  let reels = mine.filter(p=>{ let url = (p.video_url||p.media_url||p.image_url||'').toLowerCase(); return url.includes('.mp4') || url.includes('.mov') || p.media_type==='reel' || p.media_type==='video'; });
  document.querySelectorAll('#postCount, .postCount').forEach(e=> e.innerText = mine.length);
  document.querySelectorAll('#reelCount, .reelCount').forEach(e=> e.innerText = reels.length);
  return {mine, reels};
}
async function pixoroOpenFollowList(type){
  if(!window.ME_ID) await pixoroFixMe(); let s = pixoroGetSupa(); if(!s) return; let list = [];
  if(type==='following'){ let {data} = await s.from('follows').select('*').eq('follower_id', window.ME_ID).eq('status','accepted'); list = data||[]; }
  else { let {data} = await s.from('follows').select('*').eq('following_id', window.ME_ID).eq('status','accepted'); list = data||[]; }
  let ids = list.map(f=> type==='following' ? f.following_id : f.follower_id).filter(Boolean); let profs = [];
  if(ids.length){ let {data} = await s.from('profiles').select('id,username,avatar_url').in('id', ids); profs = data||[]; }
  let html = list.map(f=>{ let pid = type==='following' ? f.following_id : f.follower_id; let pr = (profs||[]).find(p=> String(p.id)===String(pid)); let uname = pixoroCleanNameCore(pr?.username || f.following_name || f.follower_name || ''); if(!uname) return ''; let pfp = pr?.avatar_url || ''; let letter = uname.charAt(0).toUpperCase(); return `<div class="followRow"><div class="followRowRing story-ring-none" data-story-user-id="${pid}"><div class="pfp-gap">${pfp ? `<img src="${pfp}">` : `<span class="followLetter">${letter}</span>`}</div></div><b class="followRowName" data-follow-profile="${uname}">${uname}</b><button class="followRowBtn" data-follow-profile="${uname}">View</button></div>`; }).join('') || `<div class="followEmpty">No ${type} yet</div>`;
  let old = document.getElementById('followModal'); if(old) old.remove(); let m = document.createElement('div'); m.id = 'followModal'; m.className = 'followModal'; m.addEventListener('click', (e)=>{ if(e.target===m) m.remove(); }); m.innerHTML = `<div class="followModalBox"><div class="followModalTitle">${type==='following'?'Following':'Followers'} (${list.length})</div>${html}</div>`; document.body.appendChild(m);
  // ✅ v1211 - Follow List PFP Ring ah Kooda - Paint Pannidu da
  try{ pixoroPaintStoryRings(); }catch(e){}
  m.querySelectorAll('[data-follow-profile]').forEach(el=>{ el.addEventListener('click', ()=>{ location.href='./profile.html?user='+encodeURIComponent(el.dataset.followProfile)+'&v=1211'; }); });
}
async function pixoroLoadFollowCounts(){
  if(!pixoroIsUuid(window.ME_ID)) return; let s = pixoroGetSupa(); if(!s) return;
  let {count: followers} = await s.from('follows').select('*', {count:'exact', head:true}).eq('following_id', window.ME_ID).eq('status','accepted');
  let {count: following} = await s.from('follows').select('*', {count:'exact', head:true}).eq('follower_id', window.ME_ID).eq('status','accepted');
  followers = followers||0; following = following||0;
  document.querySelectorAll('#followerCount, .followerCount').forEach(e=>{ if(String(e.innerText)!==String(followers)) e.innerText = followers; });
  document.querySelectorAll('#followingCount, .followingCount').forEach(e=>{ if(String(e.innerText)!==String(following)) e.innerText = following; });
  return {followers, following};
}
window.getPixoroFeed = getPixoroFeed; window.pixoroReelSetup = pixoroReelSetup; window.pixoroSave = pixoroSave; window.pixoroOnDMSent = pixoroOnDMSent; window.getPixoroExplore = getPixoroExplore; window.pixoroSavePost = pixoroSavePost; window.pixoroScore = pixoroScore; window.getAllPixoroPosts = getAllPixoroPosts; window.pixoroRemoveFromGrid = pixoroRemoveFromGrid; window.pixoroUnhidePost = pixoroUnhidePost; window.pixoroMuteUser = pixoroMuteUser; window.pixoroBlockUser = pixoroBlockUser; window.loadProfileRealCount = loadProfileRealCount; window.pixoroOpenFollowList = pixoroOpenFollowList; window.pixoroLoadFollowCounts = pixoroLoadFollowCounts;
window.PIXORO_FOLLOWING = window.PIXORO_FOLLOWING || new Set(); window.PIXORO_FOLLOWING_NAMES = window.PIXORO_FOLLOWING_NAMES || new Set(); window.PIXORO_ID_TO_NAME = window.PIXORO_ID_TO_NAME || {}; window.PIXORO_NAME_TO_ID = window.PIXORO_NAME_TO_ID || {};
function pixoroCleanName(n){ return pixoroCleanNameCore(n); }
function pixoroIsFollowing(check){ check = String(check||''); if(!check) return false; if(window.PIXORO_FOLLOWING.has(check)) return true; if(window.PIXORO_FOLLOWING_NAMES.has(pixoroCleanName(check))) return true; let name = window.PIXORO_ID_TO_NAME[check]; if(name && window.PIXORO_FOLLOWING_NAMES.has(pixoroCleanName(name))) return true; let id = window.PIXORO_NAME_TO_ID[pixoroCleanName(check)]; if(id && window.PIXORO_FOLLOWING.has(String(id))) return true; return false; }
function pixoroPaintAllFollowBtns(){
  document.querySelectorAll('[data-follow-user], .followBtnPost, .followBtnSearch, .followBtnPerusa, .whiteBtn').forEach(btn=>{
    let raw = String(btn.dataset.followUser || btn.dataset.followUsername || ''); if(!raw || raw==='null' || raw==='undefined') return;
    if(btn.classList.contains('whiteBtn') && !btn.dataset.followUser && !btn.dataset.followUsername) return;
    let isFollowing = pixoroIsFollowing(raw); let wantText = isFollowing ? 'Following' : 'Follow'; let cur = String(btn.innerText||'').replace(/✓|✅|✔/g,'').trim(); if(cur.includes('Following')) cur='Following'; else if(cur.includes('Follow')) cur='Follow';
    if(cur !== wantText) btn.innerText = wantText; if(btn.classList.contains('following') !== isFollowing) btn.classList.toggle('following', isFollowing); btn.dataset.followState = isFollowing ? 'following' : 'follow';
  });
}
function pixoroLoadFollowing(){
  let s = pixoroGetSupa(); if(!s) return;
  if(!pixoroIsUuid(window.ME_ID)){ var a = pixoroGetActiveId(); if(a){ window.ME_ID = a; pixoroLoadFollowing(); return; } s.auth.getSession().then(({data:{session}})=>{ if(session?.user?.id){ window.ME_ID=session.user.id; pixoroLoadFollowing(); } }).catch(()=>{}); return; }
  pixoroPaintAllFollowBtns();
  s.from('follows').select('following_id').eq('follower_id', window.ME_ID).eq('status','accepted').then(({data})=>{ window.PIXORO_FOLLOWING = new Set((data||[]).map(x=>String(x.following_id))); pixoroPaintAllFollowBtns(); }).catch(()=>{});
  s.from('profiles').select('id,username').limit(200).then(({data})=>{ (data||[]).forEach(p=>{ window.PIXORO_ID_TO_NAME[String(p.id)] = pixoroCleanName(p.username); window.PIXORO_NAME_TO_ID[pixoroCleanName(p.username)] = String(p.id); }); window.PIXORO_FOLLOWING_NAMES = new Set([...window.PIXORO_FOLLOWING].map(id=>pixoroCleanName(window.PIXORO_ID_TO_NAME[id]||'')).filter(Boolean)); pixoroPaintAllFollowBtns(); }).catch(()=>{});
}
async function pixoroResolveName(raw){
  raw = pixoroCleanName(raw); if(!raw || raw==='null' || raw==='undefined' || raw==='nan') return {id:null, name:null};
  if(window.PIXORO_NAME_TO_ID[raw]) return {id: window.PIXORO_NAME_TO_ID[raw], name: raw};
  if(pixoroIsUuid(raw) && window.PIXORO_ID_TO_NAME[raw]) return {id: raw, name: pixoroCleanName(window.PIXORO_ID_TO_NAME[raw])};
  let s = pixoroGetSupa(); if(!s) return {id:null, name: raw};
  try{ let {data} = await s.from('profiles').select('id,username').ilike('username', raw).maybeSingle(); if(data && data.id){ window.PIXORO_ID_TO_NAME[String(data.id)] = pixoroCleanName(data.username); window.PIXORO_NAME_TO_ID[pixoroCleanName(data.username)] = String(data.id); return {id: String(data.id), name: pixoroCleanName(data.username)}; } }catch(e){}
  try{ let {data} = await s.from('posts').select('user_id,username').ilike('username', raw).limit(1).maybeSingle(); if(data && data.user_id && pixoroIsUuid(data.user_id)){ window.PIXORO_NAME_TO_ID[raw] = String(data.user_id); window.PIXORO_ID_TO_NAME[String(data.user_id)] = raw; return {id: String(data.user_id), name: raw}; } }catch(e){}
  return {id:null, name: raw};
}
function pixoroToggleFollow(target, btn){
  let raw = String(target||'').trim();
  if(!raw || raw==='null' || raw==='undefined'){ let b = btn || document.activeElement; raw = b?.dataset?.followUsername || b?.dataset?.followUser || ''; }
  if(!raw || raw==='null' || raw==='undefined'){ return false; }
  let name = pixoroCleanName(raw); if(!name || name==='user') return false; if(name === pixoroCleanName(window.ME_RAW)) return false;
  let was = pixoroIsFollowing(name); let want = !was;
  if(want) window.PIXORO_FOLLOWING_NAMES.add(name); else window.PIXORO_FOLLOWING_NAMES.delete(name);
  pixoroPaintAllFollowBtns(); if(btn){ btn.innerText = want ? 'Following' : 'Follow'; btn.classList.toggle('following', want); }
  window.dispatchEvent(new Event('pixoroFollowChanged'));
  (async()=>{
    try{
      let r = await pixoroResolveName(name); let id = r.id; let s = pixoroGetSupa(); if(!s) return;
      let rpcOk = false;
      try{ let {data, error} = await s.rpc('toggle_follow_by_name', {target_name: name}); if(!error){ rpcOk=true; if(id){ if(data) window.PIXORO_FOLLOWING.add(id); else window.PIXORO_FOLLOWING.delete(id); if(data) window.PIXORO_FOLLOWING_NAMES.add(name); else window.PIXORO_FOLLOWING_NAMES.delete(name); } } }catch(e){}
      if(!rpcOk && id && pixoroIsUuid(window.ME_ID)){
        try{ if(want){ await s.from('follows').upsert({follower_id:window.ME_ID, following_id:id, status:'accepted'},{onConflict:'follower_id,following_id'}); window.PIXORO_FOLLOWING.add(id); } else { await s.from('follows').delete().eq('follower_id',window.ME_ID).eq('following_id',id); window.PIXORO_FOLLOWING.delete(id); } }catch(e){ if(was) window.PIXORO_FOLLOWING_NAMES.add(name); else window.PIXORO_FOLLOWING_NAMES.delete(name); pixoroPaintAllFollowBtns(); return; }
      }
      pixoroLoadFollowing(); if(window.pixoroLoadFollowCounts) window.pixoroLoadFollowCounts();
    }catch(e){}
  })();
  return want;
}
function pixoroSyncFollowBtn(targetId, following){ targetId = String(targetId); let name = window.PIXORO_ID_TO_NAME[targetId] || pixoroCleanName(targetId); if(following){ window.PIXORO_FOLLOWING.add(targetId); window.PIXORO_FOLLOWING_NAMES.add(pixoroCleanName(name)); } else { window.PIXORO_FOLLOWING.delete(targetId); window.PIXORO_FOLLOWING_NAMES.delete(pixoroCleanName(name)); } pixoroPaintAllFollowBtns(); }
window.pixoroToggleFollow = pixoroToggleFollow; window.toggleFollow = pixoroToggleFollow; window.toggleF = pixoroToggleFollow; window.pixoroLoadFollowing = pixoroLoadFollowing; window.pixoroPaintAllFollowBtns = pixoroPaintAllFollowBtns; window.pixoroSyncFollowBtn = pixoroSyncFollowBtn; window.pixoroIsFollowing = pixoroIsFollowing; window.pixoroResolveId = async (t)=>{ let r = await pixoroResolveName(t); return r.id; };
document.addEventListener('DOMContentLoaded', ()=>{ pixoroFixMe(); pixoroLoadFollowing(); pixoroCleanOldStories(); });
if(document.readyState !== 'loading'){ pixoroFixMe(); pixoroLoadFollowing(); pixoroCleanOldStories(); }
const PHOTO_CONFIG = { maxSize: 5*1024*1024, allowed: ['image/jpeg','image/png','image/webp'], maxCount: 5 };
async function pixoroCleanPhoto(file){ if(!PHOTO_CONFIG.allowed.includes(file.type)) throw new Error('JPG / PNG / WEBP mattum da'); if(file.size > PHOTO_CONFIG.maxSize) throw new Error('Photo 5MB ku mela irukka koodathu da'); const bmp = await createImageBitmap(file); const canvas = document.createElement('canvas'); const maxW = 1080; let w=bmp.width, h=bmp.height; if(w>maxW){ h=h*maxW/w; w=maxW; } canvas.width=w; canvas.height=h; canvas.getContext('2d').drawImage(bmp,0,0,w,h); const blob = await new Promise(r=>canvas.toBlob(r,'image/jpeg',0.85)); return new File([blob], 'photo_'+Date.now()+'.jpg', {type:'image/jpeg'}); }
async function pixoroUploadPhoto(file, chatId){ const clean = await pixoroCleanPhoto(file); const path = `${window.ME_ID}/${chatId}/${Date.now()}_${clean.name}`; let s = pixoroGetSupa(); if(!s) throw new Error('Supabase illa da'); const {error} = await s.storage.from('dms').upload(path, clean, {upsert:false}); if(error) throw error; return path; }
async function pixoroGetPhotoUrl(path){ if(!path) return ''; if(path.includes('http')) return path; let s = pixoroGetSupa(); if(!s) return ''; let {data} = s.storage.from('dms').getPublicUrl(path); return data?.publicUrl || ''; }
async function pixoroCanSendPhotoTo(otherId){
  if(!pixoroIsUuid(window.ME_ID) || !pixoroIsUuid(otherId)) return {ok:false, msg:'Invalid user da'}; let s = pixoroGetSupa(); if(!s) return {ok:false, msg:'Supabase illa da'};
  try{ const {data} = await s.from('blocked_users').select('*').or(`and(user_id.eq.${otherId},blocked_user_id.eq.${window.ME_ID}),and(user_id.eq.${window.ME_ID},blocked_user_id.eq.${otherId})`); if(data && data.length) return {ok:false, msg:'Blocked user da'}; }catch(e){}
  try{ const {data} = await s.from('blocks').select('*').or(`and(blocker_id.eq.${otherId},blocked_id.eq.${window.ME_ID}),and(blocker_id.eq.${window.ME_ID},blocked_id.eq.${otherId})`); if(data && data.length) return {ok:false, msg:'Blocked user da'}; }catch(e){}
  try{ const {data:priv} = await s.from('privacy_settings').select('*').eq('user_id',otherId).maybeSingle(); if(priv && priv.photo_from==='nobody') return {ok:false, msg:'Avanga photo receive panna maataanga da'}; if(priv && priv.photo_from==='followers' && !pixoroIsFollowing(otherId)) return {ok:false, msg:'Followers mattum photo anuppa mudiyum da'}; }catch(e){}
  return {ok:true};
}
async function pixoroUnsendPhoto(msgId, mediaPath){ if(!pixoroIsUuid(window.ME_ID)) return; let s = pixoroGetSupa(); if(!s) return; if(mediaPath) await s.storage.from('dms').remove([mediaPath]); await s.from('messages').delete().eq('id',msgId).eq('sender_id',window.ME_ID); }
async function pixoroReportPhoto(otherId, msgId, reason){ if(!pixoroIsUuid(window.ME_ID)) return; let s = pixoroGetSupa(); if(!s) return; await s.from('reports').insert({reported_by: window.ME_ID, reported_id: otherId, message_id: msgId, reason: reason||'Unsafe photo'}); }
async function pixoroSavePhoto(mediaPath){ return; }
function pixoroPreviewText(m){ if(!m) return ''; if(m.type==='image' || m.media_type==='image' || m.media_path) return 'Photo'; if(m.type==='video' || m.media_type==='video') return 'Video'; if(m.type==='voice') return 'Voice'; return 'Message'; }
window.pixoroCleanPhoto = pixoroCleanPhoto; window.pixoroUploadPhoto = pixoroUploadPhoto; window.pixoroGetPhotoUrl = pixoroGetPhotoUrl; window.pixoroCanSendPhotoTo = pixoroCanSendPhotoTo; window.pixoroUnsendPhoto = pixoroUnsendPhoto; window.pixoroReportPhoto = pixoroReportPhoto; window.pixoroSavePhoto = pixoroSavePhoto; window.pixoroPreviewText = pixoroPreviewText;
async function pixoroCheckBell(){
  try{ let s = pixoroGetSupa(); if(!s) return; if(!window.ME_ID){ let a = pixoroGetActiveId(); if(a) window.ME_ID = a; else { let {data:{session}} = await s.auth.getSession(); if(session?.user?.id) window.ME_ID = session.user.id; else return; } } let {data} = await s.from('notifications').select('id').eq('to_user_id', window.ME_ID).eq('is_read', false).limit(1); let dot = document.getElementById('pixoroBellDot'); if(dot) dot.style.display = (data && data.length) ? 'block' : 'none'; }catch(e){}
}
window.pixoroCheckBell = pixoroCheckBell; setInterval(pixoroCheckBell, 15000); setTimeout(pixoroCheckBell, 3000);
window.MY_PFP = window.MY_PFP || '';
console.log('PIXORO CORE v1211 LOADED - Logic Mattum ❤️');
