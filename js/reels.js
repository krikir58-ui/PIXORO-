/* =====================================================
   PIXORO REELS V1027 - FINAL CORRECTED DA
   Home Like / Comment = Reels Like / Comment - Same Table da
   Like = DB Thaan Truth da - localStorage Illa da
   id = Real UUID da - reel- Prefix DB ku Pogaadhu da
   ===================================================== */
(function () {
  "use strict";
  let loading = false;
  let reelObserver = null;
  function getClient() { return window.pixoroProfileGetSupa ? window.pixoroProfileGetSupa() : (window.getSupa ? window.getSupa() : window.supa || window.supabaseClient || null); }
  function escapeHTML(v) { return String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]); }
  function safeURL(v) { try { const u = new URL(v, location.href); return ["https:", "http:"].includes(u.protocol) ? escapeHTML(u.href) : ""; } catch (e) { return ""; } }
  // ✅ FIX - reel- Prefix ah Remove Pannu da - DB ku Real UUID Thaan Pogum da
  function cleanId(id){ return String(id||'').replace(/^reel-/,''); }
  function isUuid(s){ return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(s||'')); }
  function isVideo(p) {
    if (String(p.media_type || "").toLowerCase() === "video") return true;
    if (p.is_reel === true) return true;
    if (p.video_url) return true;
    const m = String(p.media_url || "").trim(); if (!m) return false;
    try { const u = new URL(m, location.href); return /\.(mp4|mov|webm|m4v|ogv)$/i.test(u.pathname); } catch (e) { return /\.(mp4|mov|webm|m4v|ogv)(\?|#|$)/i.test(m); }
  }
  window.closeSheet = function (id) { const el = document.getElementById(id); if (el) el.classList.remove("open", "show"); };
  window.openSheet = function (id) { const el = document.getElementById(id); if (el) el.classList.add("open", "show"); };
  window.toggleMuteAll = function () { window._MUTED = !window._MUTED; document.querySelectorAll(".reel-main").forEach(v => { v.muted = !!window._MUTED; }); };
  window.openFriendProfile = function (u) { if (!u) return; location.href = "profile.html?user=" + encodeURIComponent(u); };

  if (!document.getElementById("pixoro-like-css")) {
    let st = document.createElement("style"); st.id = "pixoro-like-css";
    st.textContent = `.vBar{position:absolute !important;right:10px !important;bottom:110px !important;z-index:50 !important;pointer-events:auto !important}.vBtn{pointer-events:auto !important;cursor:pointer !important;touch-action:manipulation !important;transform:none !important}.vBtn .vIcon{display:flex !important;transform-origin:center !important;will-change:transform}.vBtn .rCount{display:block !important;transform:none !important}.vBtn.liked svg,.vBtn.liked svg path{fill:#FF3040 !important;stroke:#FF3040 !important}.centerCtrl{display:none !important}.centerCtrl.show{display:flex !important}`;
    document.head.appendChild(st);
  }

  function paintBtn(btn, liked) {
    if (!btn) return;
    btn.classList.toggle("liked", liked);
    let svg = btn.querySelector("svg"); if (svg) { svg.setAttribute("fill", liked ? "#FF3040" : "none"); svg.setAttribute("stroke", liked ? "#FF3040" : "#fff"); svg.style.fill = liked ? "#FF3040" : "none"; }
    let path = btn.querySelector("svg path"); if (path) { path.setAttribute("fill", liked ? "#FF3040" : "none"); path.style.fill = liked ? "#FF3040" : "none"; }
  }

  function playLikeAnim(btn){
    if(!btn) return;
    let heartIcon = btn.querySelector(".vIcon, svg");
    if(!heartIcon) return;
    try{ heartIcon.getAnimations().forEach(a=>a.cancel()); }catch(_){}
    heartIcon.animate([
      { transform: "scale(1)" },
      { transform: "scale(1.25)" },
      { transform: "scale(0.95)" },
      { transform: "scale(1)" }
    ], { duration: 280, easing: "ease-out" });
  }

  // ✅ FIX - Home Mariye Like da - DB Thaan Truth da
  window.likeReel = async function (id, el, e) {
    if (e) { e.stopPropagation(); e.preventDefault(); }
    if (!el) return;
    let reel = el.closest(".reel");
    let clean = cleanId(id || reel?.dataset?.id || "");
    if (!clean) return;
    // Home Function Irundha - Adhe Koopdu da - Duplicate Logic Vendaam da
    if(typeof window.pixoroToggleLike === 'function' && window.pixoroToggleLike !== window.likeReel){
      // pixoroToggleLike ku Real UUID Kudukanum da
      let r = window.pixoroToggleLike(clean, el);
      if(r && r.then) await r;
      paintBtn(el, el.classList.contains('liked'));
      playLikeAnim(el);
      return;
    }
    let liked = !el.classList.contains('liked');
    paintBtn(el, liked);
    playLikeAnim(el);
    let cntEl = el.querySelector(".rCount");
    let oldC = Number(cntEl?.textContent || 0);
    if(cntEl) cntEl.textContent = liked ? oldC + 1 : Math.max(0, oldC - 1);
    try {
      let supa = getClient();
      if (!supa || !isUuid(clean)) return;
      let {data:{session}} = await supa.auth.getSession();
      let uid = session?.user?.id; if (!uid) return;
      if (liked) await supa.from("likes").insert({ post_id: clean, user_id: uid });
      else await supa.from("likes").delete().eq("post_id", clean).eq("user_id", uid);
      // Count ah DB la Irundhu Confirm Pannu da - Home ku Sync Aagum da
      let {data:all} = await supa.from("likes").select("id").eq("post_id", clean);
      if(cntEl) cntEl.textContent = (all||[]).length;
      document.querySelectorAll('[data-like-count="'+clean+'"]').forEach(x=>x.innerText=(all||[]).length);
    } catch (_) {}
  };
  // Home Name ku Alias da
  window.pixoroToggleLike = window.pixoroToggleLike || window.likeReel;
  window.toggleLike = window.toggleLike || window.likeReel;

  // ✅ FIX - Comment Open - Real UUID Thaan Pogum da
  window.openComments = function(id){
    let clean = cleanId(id);
    window._CUR = clean; window._currentPostId = clean; window._commentPostId = clean;
    if(window.pixoroOpenComments && window.pixoroOpenComments !== window.openComments) return window.pixoroOpenComments(clean);
    window.openSheet("commentSheet");
    if(typeof window.loadComments === 'function') window.loadComments(clean);
  };
  window.pixoroOpenComments = window.pixoroOpenComments || window.openComments;

  async function loadReels() {
    const wrap = document.getElementById("reelWrap");
    if (!wrap || loading) return;
    const supa = getClient();
    if (!supa) { wrap.innerHTML = '<div style="color:white;text-align:center;padding-top:40vh">Database not ready</div>'; return; }
    loading = true;
    try {
      let MY_ID = "";
      try { const s = await supa.auth.getSession(); MY_ID = s.data?.session?.user?.id || ""; } catch (e) {}
      window.MY_ID = MY_ID;
      const postResult = await supa.from("posts").select("*").order("created_at", { ascending: false }).limit(50);
      if (postResult.error) throw postResult.error;
      let posts = Array.isArray(postResult.data) ? [...postResult.data] : [];
      try {
        const reelResult = await supa.from("reels").select("*").order("created_at", { ascending: false }).limit(50);
        if (!reelResult.error && Array.isArray(reelResult.data)) {
          const existing = new Set(posts.map(p => String(p.video_url || p.media_url || "")).filter(Boolean));
          reelResult.data.forEach(r => {
            const media = r.video_url || r.media_url || ""; if (!media || existing.has(String(media))) return;
            posts.push({ id: r.id, user_id: r.user_id, username: r.username, avatar_url: r.avatar_url, caption: r.caption, video_url: media, media_url: media, media_type: "video", created_at: r.created_at, likes_count: r.likes_count || 0, comments_count: r.comments_count || 0 });
            existing.add(String(media));
          });
        }
      } catch (e) {}
      const videos = posts.filter(isVideo).filter(p => p.video_url || p.media_url).sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
      if (!videos.length) { wrap.innerHTML = `<div style="color:white;text-align:center;padding-top:40vh">Innum Reels Illa da 😅<br>Post la Video Upload Pannu da</div>`; return; }
      const userIds = [...new Set(videos.map(p => p.user_id).filter(Boolean))];
      const profileMap = {};
      if (userIds.length) {
        const pr = await supa.from("profiles").select("id,username,avatar_url").in("id", userIds);
        if (!pr.error) (pr.data || []).forEach(p => { profileMap[String(p.id)] = p; });
      }
      if (MY_ID && profileMap[MY_ID]?.avatar_url) { window.MY_PFP = profileMap[MY_ID].avatar_url; document.querySelectorAll("#navPfp,.navPfp").forEach(img => { img.src = window.MY_PFP; }); }
      if (reelObserver) { reelObserver.disconnect(); reelObserver = null; }
      wrap.innerHTML = videos.map(post => {
        const id = escapeHTML(post.id); const owner = escapeHTML(post.user_id || "");
        const profile = profileMap[String(post.user_id)] || {};
        const username = escapeHTML(profile.username || post.username || "Pixoro User");
        const caption = escapeHTML(post.caption || ""); const avatar = safeURL(profile.avatar_url || post.avatar_url || "");
        const media = safeURL(post.video_url || post.media_url || ""); if (!media) return "";
        const letter = username.charAt(0).toUpperCase();
        const isMine = MY_ID && String(post.user_id) === String(MY_ID);
        return `
        <div class="reel" data-id="${id}" data-owner="${owner}">
          <video class="reel-main" src="${media}" loop playsinline muted preload="metadata"></video>
          <div class="progress"></div>
          <div class="centerCtrl"><div class="centerIcon"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></div></div>
          <div class="heartBurst"></div>
          <div class="btm">
            <div style="display:flex;align-items:center;gap:10px">
              <div class="reel-pfp-wrap" data-profile="${username}">${avatar ? `<img src="${avatar}" onerror="this.remove()">` : `<div style="width:100%;height:100%;background:#FF4D8D;display:flex;align-items:center;justify-content:center;font-weight:800">${letter}</div>`}</div>
              <span class="reel-username" data-profile="${username}">@${username}</span>
              ${isMine ? `` : `<button class="followBtnPerusa" data-action="follow" data-user="${owner}">Follow</button>`}
            </div>
            <div class="reel-caption"><b>@${username}</b> ${caption}</div>
          </div>
          <div class="vBar">
            <div class="vBtn" data-action="like"><span class="vIcon"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg></span><span class="rCount" data-like-count="${id}">${Number(post.likes_count) || 0}</span></div>
            <div class="vBtn" data-action="comments"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 8.5-8.5h.5a8.5 8.5 0 0 1 8 8z"/></svg><span data-comment-count="${id}">${Number(post.comments_count) || 0}</span></div>
            <div class="vBtn" data-action="share"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/></svg><span>Share</span></div>
            <div class="vBtn" data-action="save"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg><span>Save</span></div>
            <div class="vBtn tildeBtn" data-action="more"><span>⋯</span></div>
            <div class="audioWrap"><div class="audioDiscInBar">${avatar ? `<img src="${avatar}" style="width:100%;height:100%;object-fit:cover">` : letter}</div></div>
          </div>
        </div>`;
      }).join("");
      // ✅ FIX - Like / Comment Count ah DB la Irundhu Edu da - Home Mariye da
      try{
        let ids = videos.map(v=>String(v.id)).filter(isUuid);
        if(ids.length){
          let {data:likes} = await supa.from("likes").select("post_id,user_id").in("post_id", ids);
          let likeMap = {}; let myLiked = new Set();
          (likes||[]).forEach(l=>{ likeMap[l.post_id]=(likeMap[l.post_id]||0)+1; if(String(l.user_id)===String(MY_ID)) myLiked.add(String(l.post_id)); });
          let {data:cmts} = await supa.from("comments").select("post_id").in("post_id", ids);
          let cmtMap = {}; (cmts||[]).forEach(c=>{ cmtMap[c.post_id]=(cmtMap[c.post_id]||0)+1; });
          videos.forEach(v=>{
            let btn = wrap.querySelector('.reel[data-id="'+v.id+'"] [data-action="like"]');
            if(btn){ paintBtn(btn, myLiked.has(String(v.id))); let c=btn.querySelector('.rCount'); if(c && likeMap[v.id]!==undefined) c.textContent=likeMap[v.id]; }
            let cc = wrap.querySelector('[data-comment-count="'+v.id+'"]');
            if(cc && cmtMap[v.id]!==undefined) cc.textContent=cmtMap[v.id];
          });
        }
      }catch(e){}
      reelObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          const video = entry.target.querySelector("video"); if (!video) return;
          if (entry.isIntersecting) { video.muted = !!window._MUTED; window._CUR = cleanId(entry.target.dataset.id); video.play().catch(() => {}); } else { video.pause(); }
        });
      }, { threshold: 0.6 });

      wrap.querySelectorAll(".reel").forEach(item => {
        const video = item.querySelector("video"); const center = item.querySelector(".centerCtrl");
        reelObserver.observe(item);
        let lastTap = 0, singleTimer = null;
        item.addEventListener("touchend", e => {
          if (e.target.closest(".vBar,.followBtnPerusa,.reel-pfp-wrap,.reel-username")) return;
          const now = Date.now();
          if (now - lastTap < 320) {
            clearTimeout(singleTimer); lastTap = 0;
            const heart = item.querySelector(".heartBurst");
            heart.innerHTML = `<svg viewBox="0 0 24 24" fill="#ff3040" stroke="#fff" stroke-width="1.5"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>`;
            heart.classList.remove("show"); void heart.offsetWidth; heart.classList.add("show");
            const likeBtn = item.querySelector('[data-action="like"]');
            // Double Tap = Like Mattum da - Already Liked na Unlike Panna Koodadhu da - Instagram Mariye da
            if (likeBtn && !likeBtn.classList.contains('liked')) window.likeReel(item.dataset.id, likeBtn, null);
            if (video.paused) { video.play().catch(() => {}); center?.classList.remove("show"); }
          } else {
            lastTap = now; clearTimeout(singleTimer);
            singleTimer = setTimeout(() => {
              if (video.paused) { video.play().catch(() => {}); center?.classList.remove("show"); }
              else { video.pause(); center?.classList.add("show"); }
            }, 330);
          }
        }, { passive: true });
      });

      wrap.addEventListener("touchend", e => {
        let btn = e.target.closest('[data-action="like"]'); if (!btn) return;
        e.stopPropagation(); e.preventDefault();
        let reel = btn.closest(".reel");
        window.likeReel(reel?.dataset.id, btn, e);
      }, { passive: false });
      wrap.addEventListener("click", e => {
        let btn = e.target.closest("[data-action]"); if (!btn) return;
        if (btn.dataset.action === "like" && btn.dataset.touched === "1") { btn.dataset.touched = ""; return; }
        e.stopPropagation();
        const reel = btn.closest(".reel"); const id = cleanId(reel?.dataset.id);
        switch (btn.dataset.action) {
          case "like": window.likeReel(id, btn, e); break;
          case "comments": window.openComments(id); break;
          case "share": if (window.openShare) window.openShare(id); else window.openSheet("shareSheet"); break;
          case "save": if (window.saveReel) window.saveReel(id, btn); else if(window.savePixoroPost) window.savePixoroPost(id); break;
          case "follow": if (window.toggleFollow) window.toggleFollow(btn); else console.warn("toggleFollow() missing"); break;
          case "more": window._CUR = id; window.openSheet("viewerSheet"); break;
        }
      });
      wrap.addEventListener("touchend", e => {
        let btn = e.target.closest('[data-action="like"]'); if (btn) btn.dataset.touched = "1";
        setTimeout(() => { if (btn) btn.dataset.touched = ""; }, 500);
      }, { passive: true });

      wrap.querySelectorAll("[data-profile]").forEach(el => { el.addEventListener("click", () => { window.openFriendProfile(el.dataset.profile); }); });
      window.dispatchEvent(new Event("pixoro-reels-rendered"));
      if (window.pixoroLoadAvatars) window.pixoroLoadAvatars();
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
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", loadReels, { once: true }); } else { loadReels(); }
})();
