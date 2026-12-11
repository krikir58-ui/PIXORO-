// =====================================================
//   PIXORO REELS V1232 - THANI JS FILE da
//   V1232 FIX - Search la Click Panna Reels Dhaan First Varum da - Vera Reels Pogaadhu da
//   V1231 FIX - 1 EMAIL 1 ID - Active ID + Gmail da
//   V1231 FIX - Block Rendum Filter da - Ne Block + Unna Block da
//   V1231 FIX - Follow Username la da - ID la Illa da
//   V1231 FIX - Hardcode Peru Illa da - Dynamic Dhaan da
//   V1231 FIX - PIXORO STYLE da - Gradient Ring Kill da - Story Ring Class Dhaan da
//   V1231 FIX - CORRECT SIZE da - Icons 28px + Menu Line 24px + PFP 38px + Audio 38px da
//   V1231 FIX - MENU - Colour Illa da - Dot Illa da - White 2 Line Mattum da - Vera Style da
//   V1231 FIX - SHARE SAVE COUNT - Real da - Number Theriyum da
//   V1231 FIX - LIKE LIST - Number Thotta Yaru Like Pannanga nu List Varum da
//   V1231 FIX - Ellaam Orey Nera da - Like / Comment / Share / Save / Line - Center da
//   LIKE = like.js V94 Dhaan da - REELS = RENDER MATTUM da
// ===================================================== */
(function () {
  "use strict";
  let loading = false;
  let reelObserver = null;
  let _likeLock = false;
  function getClient() { return typeof window.getSupa === "function" ? window.getSupa() : window.pixoroProfileGetSupa ? window.pixoroProfileGetSupa() : window.supa || window.supabaseClient || null; }
  function escapeHTML(v) { return String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]); }
  function cleanName(v){ return String(v||"").replace(/^@+/,"").trim().toLowerCase().replace(/[^a-z0-9_.]/g,''); }
  function getActiveId(){
    try{
      var a = localStorage.getItem('pixoro_active_id') || '';
      if(a) return a;
      var b = localStorage.getItem('pixoro_my_id') || '';
      if(b) return b;
    }catch(e){}
    return window.ME_ID || '';
  }
  // ✅ V1232 CORRECT ADD - Search la Click Panna Reels ah First Kaattu da
  function getOpenPostId(){
    try{
      var u = new URLSearchParams(location.search);
      var id = u.get("post") || localStorage.getItem("pixoro_open_post") || "";
      return String(id || "").trim();
    }catch(e){ return ""; }
  }
  function sortToOpenPost(list){
    var openId = getOpenPostId();
    if(!openId) return list;
    var first = list.filter(function(p){ return String(p.id) === openId; });
    var rest = list.filter(function(p){ return String(p.id) !== openId; });
    if(first.length) return first.concat(rest);
    return list;
  }
  function getActiveGmail(){ try{ return String(localStorage.getItem('pixoro_gmail')||'').toLowerCase(); }catch(e){ return ''; } }
  function safeURL(v) {
    if(!v) return ""; v = String(v).trim(); if(!v) return "";
    if(v.startsWith("data:")) return "";
    if(v.startsWith("http")) return v;
    if(v.startsWith("avatars/") || v.startsWith("profile") || v.startsWith("uploads/")){
      try{ const supa = getClient(); const base = supa?.supabaseUrl || supa?.supabase_url || ""; if(base) return base + "/storage/v1/object/public/" + v; }catch(e){}
    }
    try { const u = new URL(v, location.href); return ["https:", "http:"].includes(u.protocol) ? u.href : ""; } catch(e){ return ""; }
  }
  function cleanId(id){ return String(id||'').replace(/^reel-/,''); }
  function isUuid(s){ return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(s||'')); }
  function isVideo(p) {
    if (String(p.media_type || "").toLowerCase() === "video") return true;
    if (p.is_reel === true) return true;
    if (p.video_url) return true;
    const m = String(p.media_url || "").trim(); if (!m) return false;
    try { const u = new URL(m, location.href); return /\.(mp4|mov|webm|m4v|ogv)$/i.test(u.pathname); } catch (e) { return /\.(mp4|mov|webm|m4v|ogv)(\?|#|$)/i.test(m); }
  }
  function getMyPhoto(){
    var myId = getActiveId();
    try{ if(myId){ var p = localStorage.getItem("pixoro_avatar_"+myId) || ""; if(p && p.indexOf('data:image')!==0 && p.length<500) return p; } }catch(e){}
    if(window.MY_PFP && String(window.MY_PFP).indexOf('data:image')!==0 && String(window.MY_PFP).length<500) return window.MY_PFP;
    return "";
  }
  function pickAvatar(profile, post){
    let a = profile?.avatar_url || profile?.photo_url || profile?.avatar || profile?.pfp || profile?.profile_pic || profile?.image_url ||
           post?.avatar_url || post?.photo_url || post?.avatar || post?.author_avatar || post?.user_avatar || "";
    if(a && (String(a).indexOf('data:image')===0 || String(a).length>500)) return "";
    return a;
  }
  function getAvatar(owner, profile, post, myId){
    if(myId && String(owner)===String(myId)) return safeURL(getMyPhoto() || pickAvatar(profile, post));
    return safeURL(pickAvatar(profile, post));
  }
  async function getBlockedAll(myId){
    let blocked = new Set(), blockedMe = new Set();
    try{ if(myId && typeof window.pixoroGetBlockedIds === "function"){ (await window.pixoroGetBlockedIds()||[]).forEach(x=>blocked.add(String(x))); } }catch(e){}
    try{ if(window.PIXORO_BLOCKED_USERS) window.PIXORO_BLOCKED_USERS.forEach(x=>blocked.add(String(x))); if(window.PIXORO_BLOCKED_ME) window.PIXORO_BLOCKED_ME.forEach(x=>blockedMe.add(String(x))); }catch(e){}
    try{
      let supa = getClient();
      if(supa && myId){
        let r1 = await supa.from('blocked_users').select('blocked_user_id').eq('user_id', myId); (r1.data||[]).forEach(x=>blocked.add(String(x.blocked_user_id)));
        let r2 = await supa.from('blocked_users').select('user_id').eq('blocked_user_id', myId); (r2.data||[]).forEach(x=>blockedMe.add(String(x.user_id)));
        let r3 = await supa.from('blocks').select('blocked_id').eq('blocker_id', myId); (r3.data||[]).forEach(x=>{ if(x.blocked_id) blocked.add(String(x.blocked_id)); });
        let r4 = await supa.from('blocks').select('blocker_id').eq('blocked_id', myId); (r4.data||[]).forEach(x=>{ if(x.blocker_id) blockedMe.add(String(x.blocker_id)); });
      }
    }catch(e){}
    return { blocked, blockedMe };
  }
  window.closeSheet = function (id) { const el = document.getElementById(id); if (el) el.classList.remove("open", "show"); };
  window.openSheet = function (id) { const el = document.getElementById(id); if (el) el.classList.add("open", "show"); };
  window.openFriendProfile = function (u) { if (!u) return; location.href = "profile.html?user=" + encodeURIComponent(u) + "&v=1232"; };
  function playOnlyOne(activeReel){
    document.querySelectorAll(".reel video").forEach(v=>{
      let r = v.closest(".reel");
      if(r === activeReel){ v.muted = !!window._MUTED; v.play().catch(()=>{}); }
      else { v.pause(); v.muted = true; }
    });
  }
  window.toggleMuteAll = function () { window._MUTED = !window._MUTED; let cur = document.querySelector('.reel[data-id="'+cleanId(window._CUR)+'"]'); if(cur) playOnlyOne(cur); };
  if (!document.getElementById("pixoro-like-css")) {
    let st = document.createElement("style"); st.id = "pixoro-like-css";
    st.textContent = `
    #reelWrap{ scroll-snap-type:y mandatory!important; overflow-y:auto!important; height:100dvh!important; scroll-behavior:smooth!important; -webkit-overflow-scrolling:touch!important; overscroll-behavior-y:contain!important; }
    #reelWrap .reel{ scroll-snap-align:start!important; scroll-snap-stop:always!important; height:100dvh!important; min-height:100dvh!important; }
    #reelWrap .reel .vBtn[data-action="like"].liked svg,#reelWrap .reel .vBtn[data-action="like"].liked svg path{fill:#FF3040 !important;stroke:#fff !important;stroke-width:1.9 !important;stroke-linecap:round !important;stroke-linejoin:round !important;filter:drop-shadow(0 1px 3px rgba(0,0,0,.8)) !important}
    #reelWrap .reel .vBtn[data-action="like"]:not(.liked) svg,#reelWrap .reel .vBtn[data-action="like"]:not(.liked) svg path{fill:none !important;stroke:#fff !important;stroke-width:1.9 !important;stroke-linecap:round !important;stroke-linejoin:round !important;filter:drop-shadow(0 1px 3px rgba(0,0,0,.8)) !important}
    .vBar{position:absolute !important;right:12px !important;bottom:96px !important;width:48px !important;gap:16px !important;z-index:50 !important;pointer-events:auto !important;display:flex !important;flex-direction:column !important;align-items:center !important}
    .vBtn{pointer-events:auto !important;cursor:pointer !important;touch-action:manipulation !important;transform:none !important;width:48px !important;min-width:48px !important;gap:4px !important;display:flex !important;flex-direction:column !important;align-items:center !important;justify-content:center !important;padding:0 !important;margin:0 !important}
    .vBtn svg{width:28px !important;height:28px !important;fill:none !important;stroke:#fff !important;stroke-width:1.9 !important;stroke-linecap:round !important;stroke-linejoin:round !important;display:block !important;margin:0 auto !important}
    .vBtn span{font-size:12px !important;font-weight:700 !important;width:48px !important;text-align:center !important;line-height:1 !important}
    .vBtn .vIcon{display:flex !important;align-items:center !important;justify-content:center !important;width:28px !important;height:28px !important;transform-origin:center !important;will-change:transform}
    .vBtn .rCount{display:block !important;transform:none !important;font-size:12px !important}
    .vBtn.tildeBtn{width:48px !important;height:28px !important;display:flex!important;align-items:center!important;justify-content:center!important;background:transparent!important;border:none!important;padding:0!important}
    .vBtn.tildeBtn svg{display:none!important}
    .vBtn.tildeBtn span.pixoroLine{display:block !important}
    .vBtn.tildeBtn span.pixoroDot{display:none !important}
    .vBtn.tildeBtn span:not(.pixoroLine){display:none !important}
    .pixoroMenuLine{width:24px!important;height:24px!important;min-width:24px!important;display:flex!important;flex-direction:column!important;align-items:flex-end!important;justify-content:center!important;gap:6px!important;background:transparent!important;border:none!important;outline:none!important;padding:0!important;cursor:pointer!important;-webkit-tap-highlight-color:transparent!important}
    .pixoroMenuLine .pixoroLine{display:block!important;height:3.5px!important;border-radius:100px!important;background:#fff!important;background-image:none!important;box-shadow:0 1px 4px rgba(0,0,0,.7)!important}
    .pixoroMenuLine .pixoroLine1{width:24px!important}
    .pixoroMenuLine .pixoroLine2{width:15px!important}
    .pixoroMenuLine .pixoroDot{display:none!important;visibility:hidden!important;width:0!important;height:0!important}
    .pixoroMenuLine:active{transform:scale(.92)!important}
    .pixoroMenuLine:active .pixoroLine{background:#FF2DCC!important;box-shadow:0 0 12px rgba(255,45,204,.9)!important}
    .vBtn[data-action="share"] svg,.vBtn[data-action="share"] svg path{stroke-linejoin:round !important;stroke-linecap:round !important;paint-order:stroke !important}
    .vBtn[data-action="share"] span,.vBtn[data-action="save"] span{display:block !important;visibility:visible !important;opacity:1 !important;width:48px !important;height:auto !important;font-size:12px !important;line-height:1 !important;text-align:center !important;color:#fff !important;font-weight:700 !important}
    .vBtn[data-action="save"].saved svg,.vBtn[data-action="save"].saved svg path{fill:#fff !important;stroke:#fff !important}
    .vBtn[data-action="comments"]{pointer-events:auto !important;cursor:pointer !important;z-index:60 !important}
    .vBtn[data-action="comments"] svg,.vBtn[data-action="comments"] svg path{pointer-events:none !important}
    .audioWrap{margin:0 !important;padding:0 !important;order:10 !important;width:48px !important;display:flex !important;align-items:center !important;justify-content:center !important}
    .audioDiscInBar{width:38px !important;height:38px !important;min-width:38px !important;min-height:38px !important;border:none !important;background:transparent !important;outline:none !important;box-shadow:none !important;padding:0 !important;position:relative !important;overflow:visible !important;margin-bottom:0 !important;animation:spin 3.5s linear infinite !important}
    .audioDiscInBar::before{display:none !important;content:none !important}
    .audioDiscInBar .pfp-gap{position:absolute !important;inset:4px !important;width:auto !important;height:auto !important;border-radius:50% !important;background:#000 !important;padding:0 !important;display:block !important;box-sizing:border-box !important;overflow:hidden !important}
    .audioDiscInBar .pfp-gap img{width:100% !important;height:100% !important;border-radius:50% !important;object-fit:cover !important;border:none !important;outline:none !important;box-shadow:none !important;background:transparent !important;display:block !important}
    .centerCtrl{display:none !important}.centerCtrl.show{display:flex !important}.btm{bottom:76px !important}
    .reel-pfp-wrap{width:38px !important;height:38px !important;min-width:38px !important;min-height:38px !important;border:none !important;background:transparent !important;outline:none !important;box-shadow:none !important;padding:0 !important;position:relative !important;overflow:visible !important;display:block !important;visibility:visible !important;box-sizing:border-box !important}
    .reel-pfp-wrap.story-ring-none{padding:0 !important;background:transparent !important;border:none !important;box-shadow:none !important}
    .reel-pfp-wrap.story-ring-unseen{padding:2px !important;background:var(--pixoro-ring) !important;border:0 !important;box-shadow:0 0 10px rgba(255,45,204,.55) !important}
    .reel-pfp-wrap.story-ring-seen{padding:1.5px !important;background:#333 !important;border:0 !important;box-shadow:none !important}
    .reel-pfp-wrap.story-ring-seen img{filter:brightness(.75) !important}
    .reel-pfp-wrap::before{display:none !important;content:none !important}
    .reel-pfp-wrap .pfp-gap{position:absolute !important;inset:4px !important;width:auto !important;height:auto !important;border-radius:50% !important;background:#000 !important;padding:0 !important;display:block !important;box-sizing:border-box !important;overflow:hidden !important}
    .reel-pfp-wrap.story-ring-none .pfp-gap{inset:0 !important}
    .reel-pfp-wrap .pfp-gap img{width:100% !important;height:100% !important;border-radius:50% !important;object-fit:cover !important;border:none !important;outline:none !important;box-shadow:none !important;background:transparent !important;display:block !important}
    .reel-pfp-wrap > div{border:none !important;outline:none !important;box-shadow:none !important}
    .reel-username{font-size:14px !important;font-weight:700 !important;color:#fff !important;display:block !important;visibility:visible !important;opacity:1 !important}
    .reel-caption{margin-top:4px !important;font-size:13px !important}.reel-caption b{display:none !important}
    .reelsTop{position:fixed !important;top:0 !important;left:0 !important;right:0 !important;z-index:90 !important;display:flex !important;justify-content:space-between !important;align-items:center !important;padding:0 4px 0 14px !important;background:linear-gradient(180deg,rgba(0,0,0,.85),transparent) !important;pointer-events:none !important}
    .topRight{display:flex !important;gap:8px !important;align-items:center !important;justify-content:flex-end !important;pointer-events:auto !important;padding-right:0 !important;margin-right:0 !important}
    .reelsTitleLeft{font-size:13px !important;font-weight:700 !important;letter-spacing:1.5px !important;line-height:1 !important;text-transform:uppercase !important;font-style:normal !important;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif !important;background:none !important;-webkit-background-clip:border-box !important;background-clip:border-box !important;color:#fff !important;-webkit-text-fill-color:#fff !important;text-shadow:0 1px 6px rgba(0,0,0,.6) !important;filter:none !important;pointer-events:auto !important;display:block !important;visibility:visible !important}
    .reelsTitleLeft span{display:none !important}
    #reelWrap .reel .vBar .vBtn[data-action="like"] .vIcon.pixoro-thudikku{animation:pixoroThudikku 380ms ease-out !important}
    @keyframes pixoroThudikku{0%{transform:scale(1)}30%{transform:scale(1.35)}55%{transform:scale(0.92)}75%{transform:scale(1.12)}100%{transform:scale(1)}}
    `;
    document.head.appendChild(st);
  }
  function ensureReelsTitle(){
    let top = document.querySelector(".reelsTop");
    if(top && !top.querySelector(".reelsTitleLeft")){
      let t = document.createElement("div"); t.className = "reelsTitleLeft"; t.innerHTML = 'REELS'; top.prepend(t);
    }
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", ensureReelsTitle);
  else ensureReelsTitle();
  setTimeout(ensureReelsTitle, 500);
  let _heartLock = false;
  function spawnReelHeart(reel, x, y){
    if(!reel || _heartLock) return; _heartLock = true; setTimeout(()=> _heartLock = false, 900);
    let r = reel.getBoundingClientRect(); let h = document.createElement("div"); h.className = "reel-float-heart";
    h.style.left = (x - r.left) + "px"; h.style.top = (y - r.top) + "px"; h.style.width = "60px"; h.style.height = "60px";
    h.innerHTML = `<svg viewBox="0 0 24 24" fill="#FF3040" stroke="#fff" stroke-width="1.0"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>`;
    reel.appendChild(h); setTimeout(()=> h.remove(), 900);
  }
  window.spawnReelHeart = spawnReelHeart;
  function paintBtn(btn, liked) {
    if (!btn) return; btn.classList.toggle("liked", liked); btn.setAttribute("data-liked", liked ? "true" : "false"); btn.setAttribute("aria-pressed", liked ? "true" : "false");
    let svg = btn.querySelector("svg"); if (svg) { svg.setAttribute("fill", liked ? "#FF3040" : "none"); svg.setAttribute("stroke", "#fff"); svg.setAttribute("stroke-width", "1.9"); svg.style.fill = liked ? "#FF3040" : "none"; svg.style.stroke = "#fff"; }
    let path = btn.querySelector("svg path"); if (path) { path.setAttribute("fill", liked ? "#FF3040" : "none"); path.setAttribute("stroke", "#fff"); path.setAttribute("stroke-width", "1.9"); path.style.fill = liked ? "#FF3040" : "none"; path.style.stroke = "#fff"; }
  }
  function playLikeAnim(btn){
    if(!btn) return; let heartIcon = btn.querySelector(".vIcon, svg"); if(!heartIcon) return;
    try{ heartIcon.getAnimations().forEach(a=>a.cancel()); }catch(_){}
    heartIcon.classList.remove("pixoro-thudikku"); void heartIcon.offsetWidth; heartIcon.classList.add("pixoro-thudikku");
    heartIcon.animate([{ transform: "scale(1)" },{ transform: "scale(1.35)" },{ transform: "scale(0.92)" },{ transform: "scale(1.12)" },{ transform: "scale(1)" }],{ duration: 380, easing: "ease-out" });
    setTimeout(()=> heartIcon.classList.remove("pixoro-thudikku"), 400);
  }
  function getLikes(){ try{ return new Set(JSON.parse(localStorage.getItem("pixoro_likes")||"[]").map(String)); }catch(_){ return new Set(); } }
  function getCounts(){ try{ return JSON.parse(localStorage.getItem("pixoro_counts")||"{}"); }catch(_){ return {}; } }
  function saveLikes(set, counts){ try{ localStorage.setItem("pixoro_likes", JSON.stringify([...set])); localStorage.setItem("pixoro_counts", JSON.stringify(counts)); }catch(_){} }
  function pushQueue(item){ try{ let q = JSON.parse(localStorage.getItem("pixoro_sync_queue")||"[]"); q.push(item); localStorage.setItem("pixoro_sync_queue", JSON.stringify(q)); }catch(_){} }
  async function syncQueue(){
    let supa = getClient(); if(!supa) return;
    let q = []; try{ q = JSON.parse(localStorage.getItem("pixoro_sync_queue")||"[]"); }catch(_){}
    if(!q.length) return;
    let uid = getActiveId();
    if(!uid){ let {data:{session}} = await supa.auth.getSession(); uid = session?.user?.id; }
    if(!uid) return;
    let remaining = [];
    for(let item of q){
      try{
        if(item.type==='like' && isUuid(item.post_id)){ if(item.liked) await supa.from("likes").insert({post_id:item.post_id, user_id:uid}); else await supa.from("likes").delete().eq("post_id",item.post_id).eq("user_id",uid); }
        if(item.type==='comment' && isUuid(item.post_id)){ await supa.from("comments").insert({post_id:item.post_id, user_id:uid, username:item.username||'', text:item.text}); }
      }catch(e){ remaining.push(item); }
    }
    try{ localStorage.setItem("pixoro_sync_queue", JSON.stringify(remaining)); }catch(_){}
  }
  setInterval(syncQueue, 5000);
  document.addEventListener('visibilitychange', ()=>{ if(!document.hidden) syncQueue(); });
  window.openLikesList = async function(postId){
    let clean = cleanId(postId); if(!clean) return; window._CUR = clean;
    let sheet = document.getElementById("likesSheet"); let list = document.getElementById("likesList"); let sub = document.getElementById("likesSheetSub");
    if(!sheet || !list){
      let d = document.createElement("div"); d.id = "likesSheet"; d.className = "sheet";
      d.innerHTML = '<div class="sheetBox" style="max-height:62vh!important"><div class="sheetHandle"></div><div class="pixHead"><b>Likes ❤️</b><p id="likesSheetSub">Yaru Like Pannanga nu Paaru da</p></div><div id="likesList" style="padding:0 16px 20px"></div></div>';
      document.body.appendChild(d); sheet = d; list = document.getElementById("likesList"); sub = document.getElementById("likesSheetSub");
      d.addEventListener("click", e=>{ if(e.target===d){ d.classList.remove("open","show"); d.style.display="none"; } });
    }
    sheet.classList.add("open","show"); sheet.style.display="flex"; sheet.style.visibility="visible"; sheet.style.opacity="1"; sheet.style.zIndex="9999";
    list.innerHTML = '<p style="text-align:center;color:#999;padding:20px">Loading da... ❤️</p>';
    let supa = getClient(); if(!supa){ list.innerHTML = '<p style="text-align:center;color:#999;padding:20px">Database Illa da</p>'; return; }
    try{
      let {data: likes} = await supa.from("likes").select("user_id,created_at").eq("post_id", clean).order("created_at",{ascending:false}).limit(100);
      if(!likes || !likes.length){ list.innerHTML = '<p style="text-align:center;color:#999;padding:20px">Innum Yaarum Like Pannala da 😅<br>First Like Nee Podu da ❤️</p>'; if(sub) sub.textContent='0 Likes da'; return; }
      if(sub) sub.textContent = likes.length + ' Likes da ❤️';
      let ids = [...new Set(likes.map(l=>String(l.user_id)).filter(Boolean))]; let profileMap = {};
      if(ids.length){ let {data: profs} = await supa.from("profiles").select("id,username,avatar_url").in("id", ids); (profs||[]).forEach(p=>{ profileMap[String(p.id)] = p; }); }
      list.innerHTML = likes.map(l=>{
        let p = profileMap[String(l.user_id)] || {}; let name = (p.username || 'pixoro_user').replace(/^@+/,''); let av = safeURL(p.avatar_url || ''); let letter = name.charAt(0).toUpperCase(); let isMe = String(l.user_id) === String(getActiveId());
        return `<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #eee;cursor:pointer" onclick="window.openFriendProfile('${name}')"><div style="width:38px;height:38px;border-radius:50%;overflow:hidden;background:#FF4D8D;flex-shrink:0;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800">${av ? `<img src="${av}" style="width:100%;height:100%;object-fit:cover">` : letter}</div><div style="flex:1"><b style="font-size:14px;color:#111">${name}</b><p style="font-size:12px;color:#999">${isMe ? 'Nee Dhaan da ❤️' : 'Liked this reel da'}</p></div><span style="font-size:18px">❤️</span></div>`;
      }).join('');
    }catch(e){ list.innerHTML = '<p style="text-align:center;color:#999;padding:20px">List Load Aagala da - Try Again da</p>'; }
  };
  window.pixoroShareReal = window.pixoroShareReal || async function(id, btn){
    let clean = cleanId(id); let el = btn?.querySelector('[data-share-count]') || document.querySelector('[data-share-count="'+clean+'"]');
    let newC = Number(el?.textContent || 0) + 1; if(el) el.textContent = newC;
    try{ let supa = getClient(); if(supa){ await supa.from("posts").update({ shares_count: newC }).eq("id", clean); let uid = getActiveId(); if(uid) await supa.from("shares").insert({ post_id: clean, user_id: uid }).catch(()=>{}); } }catch(e){}
    if(window.openShare) window.openShare(clean); else window.openSheet("shareSheet");
  };
  window.pixoroSaveReal = window.pixoroSaveReal || async function(id, btn){
    let clean = cleanId(id); let saved = new Set(JSON.parse(localStorage.getItem("pixoro_saved")||"[]").map(String)); let isSaved = saved.has(clean);
    let el = btn?.querySelector('[data-save-count]') || document.querySelector('[data-save-count="'+clean+'"]');
    let newC = isSaved ? Math.max(0, Number(el?.textContent || 0)-1) : Number(el?.textContent || 0)+1; if(el) el.textContent = newC;
    if(btn){ btn.classList.toggle("saved", !isSaved); let s = btn.querySelector("svg"); if(s) s.style.fill = !isSaved ? "#fff" : "none"; let p = btn.querySelector("svg path"); if(p) p.style.fill = !isSaved ? "#fff" : "none"; }
    if(isSaved) saved.delete(clean); else saved.add(clean);
    try{ localStorage.setItem("pixoro_saved", JSON.stringify([...saved])); }catch(_){}
    try{ let supa = getClient(); if(supa){ await supa.from("posts").update({ saves_count: newC }).eq("id", clean); let uid = getActiveId(); if(uid){ if(!isSaved) await supa.from("saves").insert({ post_id: clean, user_id: uid }).catch(()=>{}); else await supa.from("saves").delete().eq("post_id", clean).eq("user_id", uid).catch(()=>{}); } } }catch(e){}
  };
  window.likeReel = function (id, el, e) {
    if (e) { e.stopPropagation(); e.preventDefault(); }
    if (!el || _likeLock) return; _likeLock = true; setTimeout(()=>_likeLock=false, 180);
    let clean = cleanId(id || el.closest(".reel")?.dataset?.id || ""); if (!clean) return;
    let liked = !el.classList.contains('liked'); paintBtn(el, liked); playLikeAnim(el);
    let cnt = el.querySelector(".rCount"); let oldC = Number(cnt?.textContent || 0); let newC = liked ? oldC + 1 : Math.max(0, oldC - 1); if(cnt) cnt.textContent = newC;
    let likes = getLikes(); let counts = getCounts(); if(liked) likes.add(clean); else likes.delete(clean); counts[clean] = newC; saveLikes(likes, counts);
    pushQueue({type:'like', post_id:clean, liked, t:Date.now()}); syncQueue();
  };
  let _dblTapLock = 0;
  window.likeOnlyReel = function(id, el){
    if(!el) return; let now = Date.now(); if(now - _dblTapLock < 600) { playLikeAnim(el); return; } _dblTapLock = now; window._justDoubleTapped = now;
    let clean = cleanId(id || el.closest(".reel")?.dataset?.id || "");
    let alreadyLiked = el.classList.contains('liked') || el.getAttribute("data-liked") === "true" || getLikes().has(clean);
    if(alreadyLiked){ paintBtn(el, true); playLikeAnim(el); return; }
    window.likeReel(id, el, null);
  };
  (function(){
    let _old = window.pixoroPaintAllLikes;
    if(_old && !_old._reelsWrapped){
      let wrapped = function(){ try{ _old(); }catch(_){} setTimeout(()=>{ let likes = getLikes(); document.querySelectorAll('#reelWrap .reel').forEach(r=>{ let btn = r.querySelector('[data-action="like"]'); if(!btn) return; paintBtn(btn, likes.has(cleanId(r.dataset.id))); }); }, 50); };
      wrapped._reelsWrapped = true; window.pixoroPaintAllLikes = wrapped;
    }
  })();
  window.openReelComments = async function(id){
    let clean = cleanId(id); window._CUR = clean; window._commentPostId = clean; window.CURRENT_COMMENT_POST = clean; window.LAST_CLICKED_POST_ID = clean;
    let sheet = document.getElementById("commentSheet");
    if(sheet){ sheet.classList.add("open","show"); sheet.style.display = "flex"; sheet.style.visibility = "visible"; sheet.style.opacity = "1"; sheet.style.zIndex = "9999"; }
    else { console.log("PIXORO - commentSheet ID Illa da - reels.html la Paaru da"); return; }
    window.openSheet("commentSheet");
    let list = document.getElementById("commentList"); if(!list) return;
    let local = []; try{ local = JSON.parse(localStorage.getItem("pixoro_comments_"+clean)||"[]"); }catch(_){}
    let render = (server)=>{ let all = [...local, ...(server||[])]; list.innerHTML = all.length ? all.map(c=>`<div style="display:flex;gap:8px;padding:10px 0;border-bottom:1px solid #eee"><b>${escapeHTML(c.username||'')}</b><span>${escapeHTML(c.text||c.content||c.comment||'')}</span></div>`).join('') : '<p style="text-align:center;color:#999;padding:20px">Innum Comment Illa da - First Comment Nee Podu da ❤️</p>'; };
    render([]);
    let supa = getClient(); if(!supa || !isUuid(clean)) return;
    let {data} = await supa.from("comments").select("*").eq("post_id", clean).order("created_at",{ascending:true}).limit(50); render(data||[]);
  };
  window.openComments = window.openReelComments; window.openComment = window.openReelComments; window.pixoroOpenComments = window.openReelComments;
  window.postComment = function(){
    let inp = document.getElementById("commentInput"); let txt = (inp?.value||'').trim(); if(!txt) return;
    let clean = cleanId(window._commentPostId || window._CUR);
    let uname = cleanName(window.MY_USERNAME || window.ME_RAW || localStorage.getItem('pixoro_username') || '');
    if(!uname) return;
    let obj = {username:uname, text:txt, t:Date.now()};
    try{ let arr = JSON.parse(localStorage.getItem("pixoro_comments_"+clean)||"[]"); arr.push(obj); localStorage.setItem("pixoro_comments_"+clean, JSON.stringify(arr)); }catch(_){}
    if(inp) inp.value=''; window.openReelComments(clean);
    let cc = document.querySelector('[data-comment-count="'+clean+'"]'); if(cc) cc.textContent = Number(cc.textContent||0)+1;
    pushQueue({type:'comment', post_id:clean, username:uname, text:txt, t:Date.now()}); syncQueue();
  };
  async function loadReels() {
    const wrap = document.getElementById("reelWrap"); if (!wrap || loading) return;
    const supa = getClient(); if (!supa) { wrap.innerHTML = '<div style="color:white;text-align:center;padding-top:40vh">Database not ready</div>'; return; }
    loading = true;
    try {
      let MY_ID = getActiveId();
      if(!MY_ID){ try { const s = await supa.auth.getSession(); MY_ID = s.data?.session?.user?.id || ""; } catch (e) {} }
      window.MY_ID = MY_ID; window.ME_ID = MY_ID;
      if(getActiveGmail()){ window.MY_GMAIL = getActiveGmail(); }
      const postResult = await supa.from("posts").select("*").order("created_at", { ascending: false }).limit(50);
      if (postResult.error) throw postResult.error;
      let posts = Array.isArray(postResult.data) ? [...postResult.data] : [];
      try {
        const reelResult = await supa.from("reels").select("*").order("created_at", { ascending: false }).limit(50);
        if (!reelResult.error && Array.isArray(reelResult.data)) {
          const existing = new Set(posts.map(p => String(p.video_url || p.media_url || "")).filter(Boolean));
          reelResult.data.forEach(r => {
            const media = r.video_url || r.media_url || ""; if (!media || existing.has(String(media))) return;
            posts.push({ id: r.id, user_id: r.user_id, username: r.username, avatar_url: r.avatar_url, caption: r.caption, video_url: media, media_url: media, media_type: "video", created_at: r.created_at, likes_count: r.likes_count || 0, comments_count: r.comments_count || 0, shares_count: r.shares_count || 0, saves_count: r.saves_count || 0 });
            existing.add(String(media));
          });
        }
      } catch (e) {}
      let { blocked, blockedMe } = await getBlockedAll(MY_ID);
      let cleanPosts = posts.filter(p => {
        if(p.is_archived === true) return false;
        if(p.visibility === "private_share") return false;
        if(p.user_id && blocked.has(String(p.user_id))) return false;
        if(p.user_id && blockedMe.has(String(p.user_id))) return false;
        if(cleanName(p.username).toLowerCase() === "pixoro") return false;
        return true;
      });
      // ✅ V1232 CORRECT ADD - Click Panna Reels First da
      let videos = cleanPosts.filter(isVideo).filter(p => p.video_url || p.media_url).sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
      videos = sortToOpenPost(videos);
      if (!videos.length) { wrap.innerHTML = `<div style="color:white;text-align:center;padding-top:40vh">Innum Reels Illa da 😅<br>Post la Video Upload Pannu da</div>`; return; }
      window.PIXORO_REELS_POSTS = videos; window.__pixoroPosts = videos;
      const commentCountMap = {};
      try { const allIds = videos.map(p => String(p.id)); if(allIds.length){ const cres = await supa.from("comments").select("post_id").in("post_id", allIds); if(!cres.error) (cres.data||[]).forEach(r=>{ const k=String(r.post_id); commentCountMap[k]=(commentCountMap[k]||0)+1; }); } }catch(e){}
      window.PIXORO_COMMENT_COUNTS = commentCountMap; videos.forEach(p=>{ p.comments_count = commentCountMap[String(p.id)] || 0; });
      const userIds = [...new Set(videos.map(p => p.user_id).filter(Boolean))]; const profileMap = {};
      if (userIds.length) { const pr = await supa.from("profiles").select("*").in("id", userIds); if (!pr.error) (pr.data || []).forEach(p => { profileMap[String(p.id)] = p; }); }
      window.profileMap = profileMap;
      if (MY_ID && profileMap[String(MY_ID)]) {
        window.ME_RAW = cleanName(profileMap[String(MY_ID)].username || window.ME_RAW);
        const myPhoto = pickAvatar(profileMap[String(MY_ID)], {});
        if(myPhoto && String(myPhoto).indexOf('data:image')!==0 && String(myPhoto).length<500){ window.MY_PFP = myPhoto; try{ localStorage.setItem("pixoro_avatar_"+MY_ID, window.MY_PFP); }catch(e){} }
        if(profileMap[String(MY_ID)].gmail || profileMap[String(MY_ID)].email){ try{ localStorage.setItem('pixoro_gmail', String(profileMap[String(MY_ID)].gmail || profileMap[String(MY_ID)].email).toLowerCase()); }catch(e){} }
      }
      if (MY_ID && profileMap[MY_ID]?.avatar_url) { window.MY_PFP = profileMap[MY_ID].avatar_url; document.querySelectorAll("#navPfp,.navPfp").forEach(img => { img.src = window.MY_PFP; }); }
      if (reelObserver) { reelObserver.disconnect(); reelObserver = null; }
      wrap.innerHTML = videos.map(post => {
        const id = escapeHTML(post.id); const owner = escapeHTML(post.user_id || "");
        const profile = profileMap[String(post.user_id)] || {};
        const username = escapeHTML(cleanName(profile.username || post.username || ""));
        if(!username) return "";
        const caption = escapeHTML(post.caption || ""); const avatar = getAvatar(owner, profile, post, MY_ID);
        const media = safeURL(post.video_url || post.media_url || ""); if (!media) return "";
        const letter = username.charAt(0).toUpperCase();
        const isMine = MY_ID && String(post.user_id) === String(MY_ID);
        return `
        <div class="reel" data-id="${id}" data-owner="${owner}" data-username="${username}">
          <video class="reel-main" src="${media}" loop playsinline muted preload="metadata"></video>
          <div class="progress"></div>
          <div class="centerCtrl"><div class="centerIcon"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></div></div>
          <div class="btm">
            <div style="display:flex;align-items:center;gap:8px">
              <div class="reel-pfp-wrap story-ring-none" data-story-user-id="${owner}" data-profile="${username}"><div class="pfp-gap">${avatar ? `<img src="${avatar}" onerror="this.remove()">` : `<div style="width:100%;height:100%;background:#FF4D8D;display:flex;align-items:center;justify-content:center;font-weight:800;border-radius:50%">${letter}</div>`}</div></div>
              <span class="reel-username" data-profile="${username}">${username}</span>
              ${isMine ? `` : `<button class="followBtnPerusa" data-action="follow" data-user="${username}" data-owner="${owner}">Follow</button>`}
            </div>
            <div class="reel-caption">${caption}</div>
          </div>
          <div class="vBar">
            <div class="vBtn" data-action="like" data-liked="false"><span class="vIcon"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg></span><span class="rCount" data-like-count="${id}">${Number(post.likes_count) || 0}</span></div>
            <div class="vBtn" data-action="comments"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/></svg><span data-comment-count="${id}">${Number(post.comments_count) || 0}</span></div>
            <div class="vBtn" data-action="share"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5h18l-7.5 15L12 14 3 5z"/><path d="M12 11.5L12 5"/></svg><span class="rCount" data-share-count="${id}">${Number(post.shares_count || post.share_count || 0)}</span></div>
            <div class="vBtn" data-action="save"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg><span class="rCount" data-save-count="${id}">${Number(post.saves_count || post.save_count || 0)}</span></div>
            <div class="vBtn tildeBtn" data-action="more"><button class="pixoroMenuLine" type="button"><span class="pixoroLine pixoroLine1"></span><span class="pixoroLine pixoroLine2"></span></button></div>
            <div class="audioWrap"><div class="audioDiscInBar"><div class="pfp-gap">${avatar ? `<img src="${avatar}" style="width:100%;height:100%;object-fit:cover">` : letter}</div></div></div>
          </div>
        </div>`;
      }).join("");
      // ✅ V1232 CORRECT ADD - Click Panna Reels ku Scroll Pannu da
      setTimeout(function(){
        var openId = getOpenPostId();
        if(!openId) return;
        var el = wrap.querySelector('.reel[data-id="'+openId+'"]');
        if(el){
          el.scrollIntoView({ behavior:"auto", block:"start" });
          window._CUR = openId;
          playOnlyOne(el);
          try{ localStorage.removeItem("pixoro_open_post"); }catch(e){}
        }
      }, 500);
      try{ if(typeof window.pixoroPaintStoryRings === 'function') window.pixoroPaintStoryRings(); }catch(e){}
      try{
        let ids = videos.map(v=>String(v.id)).filter(isUuid); let likes = getLikes(); let counts = getCounts();
        if(ids.length){
          let {data:likesData} = await supa.from("likes").select("post_id,user_id").in("post_id", ids);
          let likeMap = {}; let myLiked = new Set(); (likesData||[]).forEach(l=>{ likeMap[l.post_id]=(likeMap[l.post_id]||0)+1; if(String(l.user_id)===String(MY_ID)) myLiked.add(String(l.post_id)); });
          myLiked.forEach(id=>likes.add(String(id)));
          videos.forEach(v=>{ let btn = wrap.querySelector('.reel[data-id="'+v.id+'"] [data-action="like"]'); if(btn){ let isLiked = likes.has(String(v.id)); paintBtn(btn, isLiked); let c=btn.querySelector('.rCount'); if(c) c.textContent = (likeMap[v.id]!==undefined ? likeMap[v.id] : (Number(v.likes_count)||0)); counts[v.id] = Number(c.textContent); } let cc = wrap.querySelector('[data-comment-count="'+v.id+'"]'); if(cc && commentCountMap[v.id]!==undefined) cc.textContent=commentCountMap[v.id]; });
          saveLikes(likes, counts);
        }
        if(window.pixoroPaintAllLikes) setTimeout(()=>window.pixoroPaintAllLikes(),100);
        if(window.pixoroSyncLikes) setTimeout(()=>window.pixoroSyncLikes(),150);
      }catch(e){}
      try{
        let savedIds = new Set(JSON.parse(localStorage.getItem("pixoro_saved")||"[]").map(String));
        videos.forEach(v=>{
          let id = String(v.id);
          let sEl = wrap.querySelector('[data-share-count="'+id+'"]'); if(sEl) sEl.textContent = Number(v.shares_count || v.share_count || 0);
          let svEl = wrap.querySelector('[data-save-count="'+id+'"]'); if(svEl) svEl.textContent = Number(v.saves_count || v.save_count || 0);
          if(savedIds.has(id)){ let b = wrap.querySelector('.reel[data-id="'+id+'"] [data-action="save"]'); if(b){ b.classList.add("saved"); let s=b.querySelector("svg"); if(s) s.style.fill="#fff"; let p=b.querySelector("svg path"); if(p) p.style.fill="#fff"; } }
        });
      }catch(e){}
      wrap.querySelectorAll('.vBtn[data-action="like"] .rCount').forEach(cnt=>{
        let go = (e)=>{ if(e){ e.preventDefault(); e.stopPropagation(); } let reel = cnt.closest(".reel"); window.openLikesList(reel?.dataset?.id || ''); };
        cnt.addEventListener("click", go); cnt.addEventListener("touchend", go, {passive:false});
        cnt.style.cursor = "pointer"; cnt.style.pointerEvents = "auto";
      });
      reelObserver = new IntersectionObserver(entries => { entries.forEach(entry => { if(!entry.isIntersecting) return; window._CUR = cleanId(entry.target.dataset.id); playOnlyOne(entry.target); }); }, { threshold: 0.6 });
      wrap.querySelectorAll(".reel").forEach(item => {
        const video = item.querySelector("video"); const center = item.querySelector(".centerCtrl"); reelObserver.observe(item);
        let lastTap = 0, singleTimer = null;
        item.addEventListener("touchend", e => {
          if (e.target.closest(".vBar,.followBtnPerusa,.reel-pfp-wrap,.reel-username")) return;
          const now = Date.now();
          if (now - lastTap < 320) { clearTimeout(singleTimer); lastTap = 0; e.preventDefault(); let tx = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : 0; let ty = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientY : 0; spawnReelHeart(item, tx, ty); const likeBtn = item.querySelector('[data-action="like"]'); if (likeBtn) window.likeOnlyReel(item.dataset.id, likeBtn); if (video.paused) { video.play().catch(() => {}); center?.classList.remove("show"); } }
          else { lastTap = now; clearTimeout(singleTimer); singleTimer = setTimeout(() => { if (video.paused) { video.play().catch(() => {}); center?.classList.remove("show"); } else { video.pause(); center?.classList.add("show"); } }, 330); }
        }, { passive: false });
      });
      if(!wrap.dataset.reelsClickBound){
        wrap.dataset.reelsClickBound = "1";
        wrap.addEventListener("click", e => {
          let btn = e.target.closest("[data-action]"); if (!btn) return; e.stopPropagation();
          if(btn.dataset.action === "like" && window._justDoubleTapped && (Date.now() - window._justDoubleTapped < 600)) return;
          if(e.target.closest(".rCount") && btn.dataset.action === "like"){ window.openLikesList(cleanId(btn.closest(".reel")?.dataset?.id)); return; }
          const reel = btn.closest(".reel"); const id = cleanId(reel?.dataset.id);
          switch (btn.dataset.action) {
            case "like": window.likeReel(id, btn, e); break;
            case "comments": window.openReelComments(id); break;
            case "share": window.pixoroShareReal(id, btn); break;
            case "save": window.pixoroSaveReal(id, btn); break;
            case "follow": if (window.pixoroToggleFollow) window.pixoroToggleFollow(btn.dataset.user||"", btn); else if(window.toggleFollow) window.toggleFollow(btn); break;
            case "more": window._CUR = id; window.openSheet("viewerSheet"); break;
          }
        });
      }
      wrap.querySelectorAll('[data-action="comments"]').forEach(cbtn=>{ let fresh = cbtn.cloneNode(true); cbtn.parentNode.replaceChild(fresh, cbtn); let goComment = (e)=>{ if(e){ e.preventDefault(); e.stopPropagation(); } let reel = fresh.closest(".reel"); window.openReelComments(cleanId(reel?.dataset?.id)); }; fresh.addEventListener("click", goComment); fresh.addEventListener("touchend", goComment, { passive:false }); });
      wrap.querySelectorAll("[data-profile]").forEach(el => { el.addEventListener("click", () => { window.openFriendProfile(el.dataset.profile); }); });
      window.dispatchEvent(new Event("pixoro-reels-rendered"));
      if (window.pixoroLoadAvatars) window.pixoroLoadAvatars();
      if (window.pixoroPaintAllFollowBtns) window.pixoroPaintAllFollowBtns();
      syncQueue();
    } catch (error) {
      console.error("PIXORO REELS ERROR:", error);
      wrap.innerHTML = `<div style="color:#ff5ea8;text-align:center;padding-top:40vh">Reels load failed<br>${escapeHTML(error.message || "Database error")}</div>`;
    } finally { loading = false; }
  }
  window.editReel = function () { window.closeSheet("ownerSheet"); };
  window.shareQR = function () { if (window.copyLinkSafe) window.copyLinkSafe(); else window.closeSheet("ownerSheet"); };
  window.deleteSafe = function () { window.closeSheet("ownerSheet"); };
  window.notInterestedSafe = function () { window.closeSheet("viewerSheet"); };
  window.hideReelSafe = function () { window.closeSheet("viewerSheet"); };
  window.reportSafe = function () { window.closeSheet("viewerSheet"); };
  window.loadPixoroReels = loadReels;
  window.addEventListener("pixoro-supa-ready", () => { loadReels(); });
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", loadReels, { once: true }); } else { loadReels(); }
})();
