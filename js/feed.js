// =====================================================
//   PIXORO FEED V1231 - CORRECTED - PIXORO STYLE da
//   V1231 FIX - Feed Oru Vaati Mattum Load da - Flicker Illa da
//   V1231 FIX - dblclick Handler Delete da - Heart like.js V94 Dhaan Paakkum da
//   V1231 FIX - Storage Full Illa da - Avatar Base64 Local la Illa da
//   V1231 FIX - Login Kekkaadhu da - Session Retry da
//   V1231 FIX - Story 24H Auto Delete + Pazhaya Story ku Ring Illa da
//   V1231 FIX - HOME SAME AS REELS da - Icon Mela Count Keela + Share Save Count Real + Like List da
//   LIKE ONLY IN like.js DA - FEED = RENDER MATTUM DA
// ===================================================== */
(function () {
"use strict";
let loading = false; let retryCount = 0; let FEED_PAGE = 0; const FEED_PAGE_SIZE = 20;
let _PIXORO_FEED_STARTED = false;
(function pixoroCleanFeedStorage(){
  try{
    let del = [];
    for(let i=0;i<localStorage.length;i++){
      let k = localStorage.key(i); if(!k) continue;
      if(k.indexOf('pixoro_story_views_')===0) del.push(k);
      if(k==='pixoro_saved_accounts' || k==='pixoro_owned_ids' || k==='pixoro_owned_profiles') del.push(k);
      if(k.indexOf('pixoro_avatar')===0){
        try{ let v = localStorage.getItem(k)||''; if(v.indexOf('data:image')===0 || v.length>500) del.push(k); }catch(e){}
      }
      if(k==='pixoro_pfp' || k==='my_avatar'){
        try{ let v = localStorage.getItem(k)||''; if(v.indexOf('data:image')===0 || v.length>500) del.push(k); }catch(e){}
      }
    }
    del.forEach(k=>{ try{ localStorage.removeItem(k); }catch(e){} });
  }catch(e){}
})();
function getClient() {
  if(typeof window.pixoroProfileGetSupa === "function"){ try{ let s=window.pixoroProfileGetSupa(); if(s&&s.auth) return s; }catch(e){} }
  return typeof window.getSupa === "function" ? window.getSupa() : window.supa || window.supabaseClient || null;
}
function getActiveId(){
  try{ var a = localStorage.getItem('pixoro_active_id') || ''; if(a) return a; }catch(e){}
  return window.ME_ID || '';
}
function isMyOwnProfile(ownerId){ return String(ownerId)===String(getActiveId()); }
function esc(v) { return String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function cleanName(v) { return String(v||"").replace(/^@+/,"").trim().toLowerCase().replace(/[^a-z0-9_.]/g,''); }
function safeURL(v) {
  if(!v) return ""; v = String(v).trim(); if(!v) return "";
  if(v.startsWith("data:")) return "";
  if(v.startsWith("http")) return v;
  if(v.startsWith("blob:")) return v;
  if(v.startsWith("avatars/") || v.startsWith("profile") || v.startsWith("uploads/") || v.startsWith("posts/") || v.startsWith("media/") || v.startsWith("images/")){
    try{ const supa = getClient(); const base = supa?.supabaseUrl || supa?.supabase_url || ""; if(base) return base + "/storage/v1/object/public/" + v; }catch(e){}
  }
  try { const u = new URL(v, location.href); return ["https:", "http:", "blob:"].includes(u.protocol) ? u.href : ""; } catch { return ""; }
}
function getMyPhoto() {
  try{
    if(window.MY_PFP && String(window.MY_PFP).indexOf('data:image')!==0 && String(window.MY_PFP).length<500) return window.MY_PFP;
    var myId = getActiveId();
    if(myId){ var p = localStorage.getItem("pixoro_avatar_"+myId) || ""; if(p && p.indexOf('data:image')!==0 && p.length<500) return p; }
  }catch(e){}
  return "";
}
function pixoroSafeSaveAvatar(id, url){
  try{
    if(!url) return;
    if(String(url).indexOf('data:image')===0) return;
    if(String(url).length>500) return;
    if(String(url).indexOf('http')!==0 && String(url).indexOf('/')!==0) return;
    if(id) localStorage.setItem("pixoro_avatar_"+id, url);
  }catch(e){}
}
function pickAvatar(profile, post){
  let a = profile?.avatar_url || profile?.photo_url || profile?.avatar || profile?.pfp || profile?.profile_pic || profile?.image_url || post?.avatar_url || post?.photo_url || post?.avatar || post?.author_avatar || post?.user_avatar || "";
  if(a && (String(a).indexOf('data:image')===0 || String(a).length>500)) return "";
  return a;
}
function getAvatar(owner, profile, post, myId) { if (myId && String(owner) === String(myId)) return safeURL(getMyPhoto() || pickAvatar(profile, post)); return safeURL(pickAvatar(profile, post)); }
async function getBlockedAll(myId){
  let blocked = new Set(), blockedMe = new Set();
  try{ if(myId && typeof window.pixoroGetBlockedIds === "function"){ (await window.pixoroGetBlockedIds()||[]).forEach(x=>blocked.add(String(x))); } }catch(e){}
  try{ if(window.PIXORO_BLOCKED_USERS) window.PIXORO_BLOCKED_USERS.forEach(x=>blocked.add(String(x))); if(window.PIXORO_BLOCKED_ME) window.PIXORO_BLOCKED_ME.forEach(x=>blockedMe.add(String(x))); }catch(e){}
  try{
    let supa = getClient();
    if(supa && myId){
      let p = Promise.all([
        supa.from('blocked_users').select('blocked_user_id').eq('user_id', myId),
        supa.from('blocked_users').select('user_id').eq('blocked_user_id', myId)
      ]);
      let timeout = new Promise(res=>setTimeout(()=>res([]),1500));
      let res = await Promise.race([p, timeout]);
      if(res && res[0]) (res[0].data||[]).forEach(x=>blocked.add(String(x.blocked_user_id)));
      if(res && res[1]) (res[1].data||[]).forEach(x=>blockedMe.add(String(x.user_id)));
    }
  }catch(e){}
  return { blocked, blockedMe };
}
async function pixoroCleanExpiredStoriesFeed(supa){
  try{
    if(!supa) return;
    let now = new Date().toISOString();
    let old24 = new Date(Date.now() - 24*60*60*1000).toISOString();
    try{ await supa.from('stories').delete().lt('expires_at', now); }catch(e){}
    try{ await supa.from('stories').delete().lt('created_at', old24); }catch(e){}
  }catch(e){}
}
async function pixoroIsStoryAlive(supa, userId){
  try{
    if(!supa || !userId) return false;
    let {data} = await supa.from('stories').select('created_at,expires_at').eq('user_id', userId).gte('created_at', new Date(Date.now()-24*60*60*1000).toISOString()).order('created_at',{ascending:false}).limit(1).maybeSingle();
    if(!data) return false;
    if(data.expires_at && new Date(data.expires_at) < new Date()) return false;
    if(data.created_at && new Date(data.created_at) < new Date(Date.now()-24*60*60*1000)) return false;
    return true;
  }catch(e){ return false; }
}
window.pixoroIsStoryAlive = pixoroIsStoryAlive;
(function(){
  if(document.getElementById('pixoro-story-big')) return;
  var css = `
  #storyBar, .storyBar, #storyBox, #storyRow, .storiesRow, #storiesRow, .storyRow, #storyRow{ display:flex!important; gap:12px!important; overflow-x:auto!important; padding:10px 0 10px 12px!important; min-height:98px!important; }
  .sItem, .story-item, .storyItem, .story{ width:78px!important; min-width:78px!important; max-width:78px!important; flex:0 0 78px!important; flex-shrink:0!important; text-align:center!important; }
  .sRing, .sAddWrap, .story-ring, .storyCircle, .myStoryCircle, .story-item .pfpRing, .story-item .pixoro-ring, .storiesRow .pfpRing, .storiesRow .pixoro-ring, #storyBar .pfpRing, #storyBox .pfpRing{ width:74px!important; height:74px!important; min-width:74px!important; border-radius:50%!important; border:0!important; display:flex!important; align-items:center!important; justify-content:center!important; box-sizing:border-box!important; }
  .sRing.story-ring-none, .sAddWrap.story-ring-none, .story-ring.story-ring-none, #storyBar .pfpRing.story-ring-none{ padding:0!important; background:transparent!important; border:none!important; box-shadow:none!important; }
  .sRing.story-ring-unseen, .sAddWrap.story-ring-unseen, .story-ring.story-ring-unseen, #storyBar .pfpRing.story-ring-unseen{ padding:3px!important; background:var(--pixoro-ring,linear-gradient(111deg,#FF3040 0%,#FF8A00 35%,#FF2DCC 70%,#7A00FF 100%))!important; box-shadow:0 0 12px rgba(255,45,204,.55)!important; }
  .sRing.story-ring-seen, .sAddWrap.story-ring-seen, .story-ring.story-ring-seen, #storyBar .pfpRing.story-ring-seen{ padding:1.5px!important; background:#333!important; box-shadow:none!important; }
  .sRing.story-ring-seen img, .sAddWrap.story-ring-seen img{ filter:brightness(.75)!important; }
  .sRing.seen{ background:#333!important; box-shadow:none!important; }
  .sAddImg{ width:100%!important; height:100%!important; min-height:0!important; object-fit:cover!important; object-position:center!important; border:0!important; border-radius:50%!important; box-sizing:border-box!important; position:relative!important; display:block!important; background:#000!important; }
  .sRing .pfpInner, .sRing .sRingInner, .story-ring .pfpInner, .storyCircle .pfpInner, .myStoryCircle .pfpInner, .story-item .pfpInner{ width:100%!important; height:100%!important; background:#000!important; padding:2px!important; border-radius:50%!important; overflow:hidden!important; display:flex!important; align-items:center!important; justify-content:center!important; box-sizing:border-box!important; inset:auto!important; }
  .sRing.story-ring-none .pfpInner, .sRing.story-ring-none .sRingInner{ padding:0!important; }
  .sRing img, .sAddImg, .story-ring img, .storyCircle img, .myStoryCircle img, .story-item img{ width:100%!important; height:100%!important; object-fit:cover!important; object-position:center!important; border:0!important; border-radius:50%!important; box-sizing:border-box!important; position:relative!important; top:0!important; left:0!important; display:block!important; background:#000!important; }
  .sName, .story-item span, .storyName, .story-username{ font-size:11px!important; color:#fff!important; display:block!important; margin-top:6px!important; overflow:hidden!important; text-overflow:ellipsis!important; white-space:nowrap!important; }
  .sLetter, .avaLetterHome{ width:100%!important; height:100%!important; font-size:20px!important; background:var(--pixoro-ring,linear-gradient(111deg,#FF3040,#FF8A00,#FF2DCC,#7A00FF))!important; border:0!important; border-radius:50%!important; box-sizing:border-box!important; }
  .post .pfpRing, article .pfpRing{ width:36px!important; height:36px!important; min-width:36px!important; border-radius:50%!important; box-sizing:border-box!important; }
  .post .pfpRing.story-ring-none{ padding:0!important; background:transparent!important; border:none!important; box-shadow:none!important; }
  .post .pfpRing.story-ring-unseen{ padding:3px!important; background:var(--pixoro-ring,linear-gradient(111deg,#FF3040 0%,#FF8A00 35%,#FF2DCC 70%,#7A00FF 100%))!important; box-shadow:0 0 10px rgba(255,45,204,.55)!important; }
  .post .pfpRing.story-ring-seen{ padding:1.5px!important; background:#333!important; box-shadow:none!important; }
  .post .pfpRing.story-ring-seen img{ filter:brightness(.75)!important; }
  .post .pfpInner, article .pfpInner{ width:100%!important; height:100%!important; background:#000!important; padding:2px!important; border-radius:50%!important; overflow:hidden!important; box-sizing:border-box!important; }
  .post .pfpRing.story-ring-none .pfpInner{ padding:0!important; }
  .post, article.post{ content-visibility:visible!important; contain-intrinsic-size:none!important; }
  .post img.main{ content-visibility:visible!important; }
  .centerCtrl, .centerCtrl.show, .heartPop, .heart-pop, .doubleHeart, .likePop, .like-pop, .centerHeart, .heartBox, .heart-box{ display:none!important; visibility:hidden!important; opacity:0!important; background:transparent!important; border:0!important; box-shadow:none!important; }
  .centerCtrl *{ display:none!important; }
  video{ -webkit-touch-callout:none!important; }
  /* ✅ V1231 - HOME ACTIONS - Reels Maari Ye da - Icon Mela Count Keela da */
  .post .postActionsBar{ display:flex!important; gap:0!important; justify-content:space-between!important; align-items:flex-start!important; padding:12px 14px 6px 14px!important; }
  .post .postActionsBar button{ display:flex!important; flex-direction:column!important; align-items:center!important; justify-content:center!important; gap:4px!important; width:48px!important; min-width:48px!important; height:auto!important; background:none!important; border:0!important; cursor:pointer!important; padding:0!important; }
  .post .postActionsBar button svg{ width:28px!important; height:28px!important; display:block!important; margin:0 auto!important; fill:none!important; stroke:#fff!important; stroke-width:1.9!important; stroke-linecap:round!important; stroke-linejoin:round!important; }
  .post .postActionsBar button span{ display:block!important; visibility:visible!important; opacity:1!important; width:48px!important; font-size:12px!important; line-height:1!important; text-align:center!important; color:#fff!important; font-weight:700!important; }
  .post .postActionsBar button.liked svg, .post .postActionsBar button.liked svg path{ fill:#FF3040!important; stroke:#fff!important; }
  .post .postActionsBar button.saved svg, .post .postActionsBar button.saved svg path{ fill:#fff!important; stroke:#fff!important; }
  .post .pixoroMenuLine{ width:24px!important; height:24px!important; display:flex!important; flex-direction:column!important; align-items:flex-end!important; justify-content:center!important; gap:6px!important; background:transparent!important; border:none!important; }
  .post .pixoroLine{ display:block!important; height:3.5px!important; border-radius:100px!important; background:#fff!important; }
  .post .pixoroLine1{ width:24px!important; } .post .pixoroLine2{ width:15px!important; }
  `;
  var s = document.createElement('style'); s.id='pixoro-story-big'; s.innerText = css; document.head.appendChild(s);
  function makeBig(){
    document.querySelectorAll('.sRing, .sAddWrap, .story-ring, .storyCircle, .myStoryCircle, .story-item .pfpRing').forEach(function(el){
      el.style.setProperty('width','74px','important'); el.style.setProperty('height','74px','important'); el.style.setProperty('min-width','74px','important');
      if(!el.classList.contains('story-ring-none') && !el.classList.contains('story-ring-unseen') && !el.classList.contains('story-ring-seen')) el.classList.add('story-ring-none');
      if(el.classList.contains('story-ring-none')){ el.style.setProperty('padding','0px','important'); el.style.setProperty('background','transparent','important'); el.style.setProperty('box-shadow','none','important'); }
      if(el.classList.contains('story-ring-unseen')){ el.style.setProperty('padding','3px','important'); }
      if(el.classList.contains('story-ring-seen')){ el.style.setProperty('padding','1.5px','important'); }
      el.style.setProperty('border-radius','50%','important'); el.style.setProperty('box-sizing','border-box','important');
    });
    document.querySelectorAll('.sItem, .story-item').forEach(function(el){ el.style.setProperty('width','78px','important'); el.style.setProperty('min-width','78px','important'); el.style.setProperty('flex-basis','78px','important'); });
    document.querySelectorAll('.sRing .pfpInner, .sRing .sRingInner, .story-item .pfpInner').forEach(function(el){ el.style.setProperty('width','100%','important'); el.style.setProperty('height','100%','important'); el.style.setProperty('background','#000','important'); el.style.setProperty('padding','2px','important'); el.style.setProperty('border-radius','50%','important'); el.style.setProperty('box-sizing','border-box','important'); el.style.setProperty('display','flex','important'); el.style.setProperty('align-items','center','important'); el.style.setProperty('justify-content','center','important'); });
    document.querySelectorAll('.sAddImg, .sRing img').forEach(function(el){ el.style.setProperty('width','100%','important'); el.style.setProperty('height','100%','important'); el.style.setProperty('border','0px','important'); el.style.setProperty('border-radius','50%','important'); el.style.setProperty('background','#000','important'); });
    document.querySelectorAll('.sLetter, .avaLetterHome').forEach(function(el){ el.style.setProperty('width','100%','important'); el.style.setProperty('height','100%','important'); el.style.setProperty('font-size','20px','important'); el.style.setProperty('border','0px','important'); });
    document.querySelectorAll('.post .pfpRing, article .pfpRing').forEach(function(el){
      el.style.setProperty('width','36px','important'); el.style.setProperty('height','36px','important');
      if(!el.classList.contains('story-ring-none') && !el.classList.contains('story-ring-unseen') && !el.classList.contains('story-ring-seen')) el.classList.add('story-ring-none');
      if(el.classList.contains('story-ring-none')){ el.style.setProperty('padding','0px','important'); el.style.setProperty('background','transparent','important'); el.style.setProperty('box-shadow','none','important'); }
      if(el.classList.contains('story-ring-unseen')){ el.style.setProperty('padding','3px','important'); }
      if(el.classList.contains('story-ring-seen')){ el.style.setProperty('padding','1.5px','important'); }
    });
    document.querySelectorAll('.post .pfpInner, article .pfpInner').forEach(function(el){ el.style.setProperty('padding','2px','important'); el.style.setProperty('border-radius','50%','important'); el.style.setProperty('background','#000','important'); });
  }
  document.addEventListener('DOMContentLoaded', makeBig);
  window.addEventListener('pixoro-feed-rendered', makeBig);
})();
async function pixoroSyncMyAvatar(myId) {
  const supa = getClient(); if (!supa || !myId) return;
  try {
    const { data, error } = await supa.from("profiles").select("*").eq("id", myId).single(); if (error) throw error;
    const photo = pickAvatar(data, {}) || getMyPhoto(); if (!photo) return;
    if(String(photo).indexOf('data:image')===0 || String(photo).length>500) return;
    window.MY_PFP = photo;
    pixoroSafeSaveAvatar(myId, photo);
    try { if(data.gmail||data.email) localStorage.setItem('pixoro_gmail', String(data.gmail||data.email).toLowerCase()); } catch (e) {}
    document.querySelectorAll(".myPfp,#navPfp,#myStoryImg").forEach(img => { if (img.tagName === "IMG") { img.src = photo; img.style.display = "block"; } });
    const letter = document.getElementById("myStoryLetter"); if (letter) letter.style.display = "none";
  } catch (e) {}
}
window.pixoroSyncMyAvatar = pixoroSyncMyAvatar;
function showEmpty(feed) {
  feed.innerHTML = `<div style="color:#fff;text-align:center;padding:45px 20px;line-height:1.8"><div style="font-size:35px">📸</div><b>Innum Post Illa da</b><p style="color:#999;font-size:13px">Share your first PIXORO post</p><button onclick="location.href='./create.html'" style="background:#FF2DCC;color:white;border:0;border-radius:25px;padding:12px 25px;font-weight:800">+ Create Post</button></div>`;
}
async function loadPixoroFeed(isMore) {
  const feed = document.getElementById("feed"); if (!feed || loading) return;
  const supa = getClient();
  if (!supa) { retryCount++; if (retryCount <= 5) { setTimeout(()=>loadPixoroFeed(isMore), 1500); return; } feed.innerHTML = `<div style="color:white;text-align:center;padding:40px">Supabase connection failed.<br><br><button onclick="location.reload()">Retry</button></div>`; return; }
  loading = true;
  try {
    try{ await pixoroCleanExpiredStoriesFeed(supa); }catch(e){}
    let myId = getActiveId();
    if(!myId){
      for(let t=0; t<3; t++){
        try{
          const auth = await supa.auth.getSession();
          let authId = auth.data?.session?.user?.id || "";
          if(authId){ myId = authId; try{ localStorage.setItem('pixoro_active_id', myId); localStorage.setItem('pixoro_auth_id', authId); }catch(e){} break; }
          try{ let rr = await supa.auth.refreshSession(); if(rr.data?.session?.user?.id){ myId = rr.data.session.user.id; break; } }catch(e){}
        }catch(e){}
        await new Promise(r=>setTimeout(r,700));
      }
    }
    if (myId && !isMore) { window.ME_ID = myId; }
    if(!isMore) FEED_PAGE = 0;
    let from = FEED_PAGE * FEED_PAGE_SIZE;
    let to = from + FEED_PAGE_SIZE - 1;
    const result = await supa.from("posts").select("*").order("created_at", { ascending: false }).range(from, to);
    if (result.error) throw result.error;
    const posts = Array.isArray(result.data) ? result.data : [];
    let { blocked, blockedMe } = await getBlockedAll(myId);
    let clean = posts.filter(post => {
      if (post.is_archived === true) return false;
      if (post.visibility === "private_share") return false;
      if (post.user_id && blocked.has(String(post.user_id))) return false;
      if (post.user_id && blockedMe.has(String(post.user_id))) return false;
      if (cleanName(post.username) === "pixoro") return false;
      return true;
    });
    const mode = window.PIXORO_FEED_MODE || "foryou";
    if (mode === "following" && myId && !isMore) {
      const follows = await supa.from("follows").select("following_id").eq("follower_id", myId).eq("status", "accepted");
      if (!follows.error) { const ids = new Set((follows.data || []).map(x => String(x.following_id))); ids.add(String(myId)); clean = clean.filter(post => ids.has(String(post.user_id))); }
    }
    clean.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    if (!clean.length && !isMore) { showEmpty(feed); return; }
    if(!isMore){ window.PIXORO_FEED_POSTS = clean; } else { window.PIXORO_FEED_POSTS = (window.PIXORO_FEED_POSTS||[]).concat(clean); }
    window.__pixoroPosts = window.PIXORO_FEED_POSTS; window.pixoroPosts = window.PIXORO_FEED_POSTS;
    const commentCountMap = {};
    try { const allIds = clean.map(p => String(p.id)); if (allIds.length) { const cres = await supa.from("comments").select("post_id").in("post_id", allIds); if (!cres.error) (cres.data || []).forEach(r => { const k = String(r.post_id); commentCountMap[k] = (commentCountMap[k] || 0) + 1; }); } } catch (e) {}
    window.PIXORO_COMMENT_COUNTS = commentCountMap; clean.forEach(p => { p.comments_count = commentCountMap[String(p.id)] || 0; });
    const userIds = [...new Set(clean.map(p => p.user_id).filter(Boolean))]; const profileMap = {};
    if (userIds.length) { const profiles = await supa.from("profiles").select("*").in("id", userIds); if (!profiles.error) (profiles.data || []).forEach(profile => { profileMap[String(profile.id)] = profile; }); }
    window.profileMap = Object.assign(window.profileMap||{}, profileMap);
    if (myId && profileMap[String(myId)]) {
      window.ME_RAW = cleanName(profileMap[String(myId)].username || window.ME_RAW);
      const myPhoto = pickAvatar(profileMap[String(myId)], {});
      if (myPhoto && String(myPhoto).indexOf('data:image')!==0 && String(myPhoto).length<500) { window.MY_PFP = myPhoto; pixoroSafeSaveAvatar(myId, window.MY_PFP); }
      if(profileMap[String(myId)].gmail || profileMap[String(myId)].email){ try{ localStorage.setItem('pixoro_gmail', String(profileMap[String(myId)].gmail||profileMap[String(myId)].email).toLowerCase()); }catch(e){} }
    }
    ["trendBar", "pixoroTopNote"].forEach(id => { const el = document.getElementById(id); if (el) el.style.display = "none"; });
    let html = clean.map((post, idx) => {
      const id = String(post.id); const owner = String(post.user_id || ""); const profile = profileMap[owner] || {};
      const username = cleanName(profile.username || post.username || ""); if(!username) return "";
      const avatar = getAvatar(owner, profile, post, myId); const letter = esc(username.charAt(0).toUpperCase()); const caption = esc(post.caption || "");
      const originalMedia = post.image_url || post.media_url || post.video_url || post.image || post.photo || post.media || post.url || post.content_url || "";
      const media = safeURL(originalMedia);
      const isVideo = /\.(mp4|mov|webm|m4v)(?:[?#].*)?$/i.test(String(originalMedia)) || ["video", "reel"].includes(String(post.media_type || "").toLowerCase());
      const likes = Number(post.likes_count) || 0; const comments = Number(post.comments_count) || 0;
      const shares = Number(post.shares_count || post.share_count || 0); const saves = Number(post.saves_count || post.save_count || 0);
      const isMine = isMyOwnProfile(owner);
      const time = post.created_at ? new Date(post.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "";
      const eager = idx < 3 ? 'eager' : 'lazy';
      return `
      <article class="post" data-post-id="${esc(id)}" data-id="${esc(id)}" data-owner="${esc(owner)}" style="background:#000;border-bottom:1px solid #222;padding-bottom:12px;margin-bottom:8px">
        <div style="display:flex;align-items:center;gap:10px;padding:12px">
          <div class="pfpRing story-ring-none" data-story-user-id="${esc(owner)}" data-profile-owner="${esc(owner)}" data-profile-username="${esc(username)}" style="cursor:pointer">
            <div class="pfpInner"><span class="feedPfpLetter">${letter}</span>${avatar ? `<img class="feedPfpImg" src="${esc(avatar)}" loading="lazy" decoding="async" onerror="this.remove()">` : ``}</div>
          </div>
          <div style="flex:1;min-width:0"><b style="color:#fff;cursor:pointer" data-profile-owner="${esc(owner)}" data-profile-username="${esc(username)}">${esc(username)}</b><div style="color:#888;font-size:11px">${esc(time)}</div></div>
          ${isMine ? "" : `<button class="followBtnPost" data-action="follow" data-follow-user="${esc(username)}">Follow</button>`}
          <button data-action="menu" data-post-id="${esc(id)}" data-owner="${esc(owner)}" data-username="${esc(username)}" style="background:none;border:0;color:white;font-size:22px">⋯</button>
        </div>
        ${media ? `<div class="post-media" data-post-id="${esc(id)}" style="position:relative;overflow:hidden;background:#111;display:block">${isVideo ? `<video class="main" src="${esc(media)}" style="width:100%;height:auto;min-height:280px;object-fit:cover;background:#111;display:block" playsinline preload="metadata"></video>` : `<img class="main" src="${esc(media)}" loading="${eager}" fetchpriority="${idx<3?'high':'auto'}" decoding="async" onload="this.style.opacity='1'" onerror="console.log('PIXORO PHOTO FAIL:', '${esc(id)}', this.src); this.outerHTML='<div style=\\'padding:50px 20px;text-align:center;color:#ff7777;font-size:13px;background:#111;line-height:1.6\\'>📸 Photo Link Odanjiduchu da<br><span style=\\'color:#888;font-size:11px;word-break:break-all\\'>'+this.src.substring(0,80)+'</span></div>'" style="width:100%;height:auto;min-height:280px;object-fit:cover;display:block;background:#111;opacity:1">`}</div>` : `<div style="padding:50px 20px;text-align:center;color:#888;font-size:13px;background:#111">📸 Photo Illa da - Post la Photo Save Aagala da<br><span style="font-size:11px">ID: ${esc(id)}</span></div>`}
        <!-- ✅ V1231 - HOME ACTIONS - Reels Maari Ye da - Icon Mela Count Keela da -->
        <div class="postActionsBar" style="display:flex;gap:0;padding:12px 14px 6px 14px;align-items:flex-start;justify-content:space-between">
          <button class="like-btn" data-like-btn="true" data-post-id="${esc(id)}" data-liked="false" aria-pressed="false" type="button" style="background:none;border:0;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;width:48px"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg><span class="rCount like-count" data-like-count="true" style="color:white;font-size:12px">${likes}</span></button>
          <button data-comment-btn="true" data-action="comment" data-post-id="${esc(id)}" type="button" style="background:none;border:0;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;width:48px"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.9"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 8.5-8.5h.5a8.5 8.5 0 0 1 8 8z"/></svg><span class="cmtCount rCount" data-comment-count="${esc(id)}" style="color:white;font-size:12px">${comments}</span></button>
          <button data-action="share" data-post-id="${esc(id)}" style="background:none;border:0;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;width:48px"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.9"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/></svg><span class="rCount" data-share-count="${esc(id)}" style="color:white;font-size:12px">${shares}</span></button>
          <button data-action="save" data-post-id="${esc(id)}" style="background:none;border:0;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;width:48px"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.9"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg><span class="rCount" data-save-count="${esc(id)}" style="color:white;font-size:12px">${saves}</span></button>
          <button data-action="menu" data-post-id="${esc(id)}" data-owner="${esc(owner)}" data-username="${esc(username)}" style="background:none;border:0;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;width:48px;height:28px"><span class="pixoroMenuLine" style="width:24px;height:24px;display:flex;flex-direction:column;align-items:flex-end;justify-content:center;gap:6px"><span class="pixoroLine pixoroLine1"></span><span class="pixoroLine pixoroLine2"></span></span></button>
        </div>
        <div style="padding:0 12px 10px;color:white;font-size:14px"><b>${esc(username)}</b> ${caption}</div>
      </article>`;
    }).join("");
    if(isMore){ feed.insertAdjacentHTML('beforeend', html); } else { feed.innerHTML = html; }
    try{
      if(typeof window.pixoroPaintStoryRings === 'function') window.pixoroPaintStoryRings();
      else if(typeof pixoroPaintStoryRings === 'function') pixoroPaintStoryRings();
    }catch(e){}
    let moreBtn = document.getElementById('pixoroLoadMore');
    if(!moreBtn){
      moreBtn = document.createElement('button'); moreBtn.id='pixoroLoadMore'; moreBtn.innerText='Load More Posts';
      moreBtn.style.cssText='width:100%;padding:14px;background:#111;color:#fff;border:0;font-weight:700;cursor:pointer';
      moreBtn.onclick = ()=>{ FEED_PAGE++; loadPixoroFeed(true); };
      feed.parentNode.insertBefore(moreBtn, feed.nextSibling);
    }
    if(clean.length < FEED_PAGE_SIZE && moreBtn) moreBtn.style.display='none'; else if(moreBtn) moreBtn.style.display='block';
    // ✅ V1231 - Like Count Thotta - List Varum da - Reels Maari Ye da
    feed.querySelectorAll('.like-count').forEach(cnt=>{
      let go = (e)=>{ if(e){ e.preventDefault(); e.stopPropagation(); } let art = cnt.closest(".post"); let pid = art?.dataset?.postId || art?.dataset?.id || ''; if(window.openLikesList) window.openLikesList(pid); };
      cnt.addEventListener("click", go); cnt.addEventListener("touchend", go, {passive:false}); cnt.style.cursor="pointer"; cnt.style.pointerEvents="auto";
    });
    feed.querySelectorAll("[data-action]").forEach(btn => {
      btn.addEventListener("click", async (e) => {
        // ✅ Like Count ah Thotta - Like Aaga Koodaadhu da - List Dhaan da
        if(e.target.closest(".rCount") && btn.classList.contains("like-btn")){ if(window.openLikesList) window.openLikesList(btn.dataset.postId); return; }
        const action = btn.dataset.action; const id = btn.dataset.postId;
        if (action === "follow") { if (window.pixoroToggleFollow) window.pixoroToggleFollow(btn.dataset.followUser || "", btn); }
        if (action === "comment") window.openComment(id);
        // ✅ V1231 - Share / Save - Reels la Irukka Same Function Dhaan da
        if (action === "share") { if(window.pixoroShareReal) await window.pixoroShareReal(id, btn); else if (typeof window.openShare === "function") window.openShare(id); }
        if (action === "save") { if(window.pixoroSaveReal) await window.pixoroSaveReal(id, btn); else await window.savePostFeed(id, btn); }
        if (action === "menu") window.openPostMenu(id, btn.dataset.owner, btn.dataset.username);
      });
    });
    feed.querySelectorAll("[data-profile-owner]").forEach(el => {
      el.addEventListener("click", () => {
        const uname = el.dataset.profileUsername || '';
        if(uname) location.href = "./profile.html?user=" + encodeURIComponent(uname) + "&v=1231";
        else location.href = "./profile.html?user=" + encodeURIComponent(el.dataset.profileOwner) + "&v=1231";
      });
    });
    setTimeout(()=>{ if (window.pixoroLoadAvatars) window.pixoroLoadAvatars(); if (window.pixoroPaintAllFollowBtns) window.pixoroPaintAllFollowBtns(); if (window.pixoroCheckBell) window.pixoroCheckBell(); if (myId && !isMore) pixoroSyncMyAvatar(myId); }, 300);
    window.dispatchEvent(new Event("pixoro-feed-rendered"));
    if (window.pixoroPaintAllLikes) setTimeout(() => window.pixoroPaintAllLikes(), 100);
    if (window.pixoroSyncLikes) setTimeout(() => window.pixoroSyncLikes(), 150);
    retryCount = 0;
  } catch (e) {
    console.error("PIXORO FEED ERROR:", e);
    if(!isMore) feed.innerHTML = `<div style="color:white;text-align:center;padding:40px;line-height:1.8"><b>Feed Load Aagala</b><p style="color:#ff7777;font-size:12px;overflow-wrap:anywhere">${esc(e.message || e)}</p><button onclick="location.reload()" style="background:#FF2DCC;color:white;border:0;border-radius:22px;padding:12px 22px">Retry</button></div>`;
  } finally { loading = false; }
}
window.openComment = function(id) {
  id = String(id); window._CUR = id; window.CURRENT_COMMENT_POST = id; window.LAST_CLICKED_POST_ID = id;
  if (typeof window.openComments === "function") return window.openComments(id);
  if (typeof window.pixoroOpenCommentReal === "function") return window.pixoroOpenCommentReal(id);
  const modal = document.getElementById("commentModal"); if (modal) { modal.dataset.postId = id; modal.style.display = "flex"; }
  if (typeof window.loadComments === "function") window.loadComments(id);
};
window.closeComment = function() { const modal = document.getElementById("commentModal"); if (modal) modal.style.display = "none"; };
window.__pixoroCommentLikeGuard = true;
window.openPostMenu = function(id, owner, username) {
  window._CUR = id; window._CUR_OWNER = owner; window.CUR_USER = username;
  const box = document.getElementById("postMenuBox"); const sheet = document.getElementById("postMenu");
  if (box) {
    box.innerHTML = `<div style="padding:16px;color:white;text-align:center"><div data-menu-action="comment" style="padding:14px;border-bottom:1px solid #333">Comments</div><div data-menu-action="share" style="padding:14px;border-bottom:1px solid #333">Share</div><div data-menu-action="close" style="padding:14px;color:#aaa">Cancel</div></div>`;
    box.querySelectorAll("[data-menu-action]").forEach(el => { el.addEventListener("click", () => { const action = el.dataset.menuAction; if (action === "comment") { window.closePostMenu(); window.openComment(id); } if (action === "share") { window.closePostMenu(); if (typeof window.openShare === "function") window.openShare(id); } if (action === "close") window.closePostMenu(); }); });
  }
  if (sheet) sheet.style.display = "block";
};
window.closePostMenu = function() { const sheet = document.getElementById("postMenu"); if (sheet) sheet.style.display = "none"; };
window.savePostFeed = async function(id, btn) { try { if (typeof window.pixoroSave !== "function") { return; } await window.pixoroSave(id); if (btn) btn.style.color = "#fff"; } catch (e) { console.error("SAVE ERROR:", e); } };
window.setFeedMode = function(mode) {
  window.PIXORO_FEED_MODE = mode || "foryou"; document.querySelectorAll(".feedTab").forEach(tab => tab.classList.remove("active"));
  const tabIds = { foryou: "tabForYou", following: "tabFollowing", latest: "tabLatest" }; const active = document.getElementById(tabIds[mode] || "tabForYou"); if (active) active.classList.add("active"); loadPixoroFeed(false);
};
window.loadPixoroFeed = loadPixoroFeed;
function pixoroStartFeedOnce(){
  if(_PIXORO_FEED_STARTED) return;
  _PIXORO_FEED_STARTED = true;
  loadPixoroFeed(false);
}
window.addEventListener("pixoro-supa-ready", () => { retryCount = 0; pixoroStartFeedOnce(); });
if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", pixoroStartFeedOnce, { once: true }); } else { pixoroStartFeedOnce(); }
})();
