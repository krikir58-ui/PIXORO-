/* =====================================================
   PIXORO LIKE V94 CORRECTED DA
   LIKE BUTTON  = LIKE / UNLIKE
   PHOTO DOUBLE TAP = POP HEART + LIKE ONLY
   SUPABASE = SERVER SAVE
   ✅ V94 - SCROLL = DOUBLE TAP ILLA DA - Thanaave Heart Varaadhu da
   ✅ V94 - DISTANCE CHECK - Same Edathula Tap Panna Dhaan Double Tap da
   ✅ V94 - UNLIKE ku HEART ILLA DA - Like ku Mattum da
   ✅ V94 - COMMENT AH THODATHU DA - #commentModal / .cmtLike SKIP DA
   ===================================================== */

(() => {
  "use strict";

  if (window.PIXORO_LIKE_V94) return;
  window.PIXORO_LIKE_V94 = true;
  window.PIXORO_LIKE_V93 = true;
  window.PIXORO_LIKE_V70 = true;

  const TABLE = "likes";
  const DOUBLE_TAP_DELAY = 300;
  const HEART_DURATION = 1000;

  const lastTap = new Map();
  const pending = new Map();
  const revisions = new Map();

  let suppressMediaClickUntil = 0;
  let heartId = 0;
  let syncRunning = false;
  let syncAgain = false;
  // ✅ V94 - Tap Start Position da - Scroll Check ku da
  let _pixoroTapStart = null;

  function isCommentArea(el){
    return !!el?.closest?.("#commentModal, #cmtOptionModal, .cmtLike, .cmtRow, .cmtBox, .cmtList, .cmtInputArea");
  }

  function getSupa() {
    return window.getSupa?.() ||
      window.supa ||
      window.supabaseClient ||
      null;
  }

  async function getUserId() {
    const supa = getSupa();
    if (!supa) return null;
    try {
      const { data, error } = await supa.auth.getSession();
      if (error) throw error;
      const id = data?.session?.user?.id || null;
      window.ME_ID = id;
      return id;
    } catch (error) {
      console.error("PIXORO AUTH:", error);
      return null;
    }
  }

  window.FEED_LIKES = new Set();
  window.FEED_COUNTS = {};

  try {
    window.FEED_LIKES = new Set(
      JSON.parse(localStorage.getItem("pixoro_likes") || "[]").map(String)
    );
    window.FEED_COUNTS = JSON.parse(
      localStorage.getItem("pixoro_counts") || "{}"
    );
  } catch (error) {
    window.FEED_LIKES = new Set();
    window.FEED_COUNTS = {};
  }

  function saveLocal() {
    try {
      localStorage.setItem("pixoro_likes", JSON.stringify([...window.FEED_LIKES]));
      localStorage.setItem("pixoro_counts", JSON.stringify(window.FEED_COUNTS));
    } catch (error) {}
  }

  function getPost(element) {
    if(isCommentArea(element)) return null;
    return element?.closest("article.post[data-post-id], .post[data-post-id]") || null;
  }

  function getPostId(element) {
    if(isCommentArea(element)) return "";
    const post = getPost(element);
    return String(post?.dataset?.postId || post?.dataset?.id || element?.dataset?.postId || "");
  }

  function getLikeButton(post) {
    if (!post) return null;
    if (post.matches?.("[data-like-btn], .like-btn, .like-button")) return post;
    return post.querySelector("[data-like-btn], .like-btn, .like-button");
  }

  function getLikeCount(post) {
    return post?.querySelector("[data-like-count], .like-count, .likes-count, [data-count='likes'], .rCount") || null;
  }

  function findMedia(element) {
    if(isCommentArea(element)) return null;
    return element?.closest(".postMedia, .post-media, .post-media-wrap") || null;
  }

  function paintLike(post, liked) {
    const button = getLikeButton(post);
    if (!button) return;
    button.classList.toggle("liked", liked);
    button.classList.toggle("is-liked", liked);
    button.classList.toggle("active", liked);
    button.dataset.liked = String(liked);
    button.setAttribute("aria-pressed", String(liked));
    button.style.setProperty("color", liked ? "#FF3040" : "#FFFFFF", "important");
    button.querySelectorAll("svg, svg *").forEach(el => {
      el.style.setProperty("fill", liked ? "#FF3040" : "none", "important");
      el.style.setProperty("stroke", liked ? "#FF3040" : "#FFFFFF", "important");
    });
  }

  function paintCount(post, count) {
    const el = getLikeCount(post);
    if (!el) return;
    el.textContent = String(Math.max(0, Number(count) || 0));
  }

  function paintAll() {
    document.querySelectorAll("article.post[data-post-id], .post[data-post-id]").forEach(post => {
      const id = String(post.dataset.postId || post.dataset.id || "");
      if (!id) return;
      paintLike(post, window.FEED_LIKES.has(id));
      if (window.FEED_COUNTS[id] !== undefined) paintCount(post, window.FEED_COUNTS[id]);
    });
  }

  function showBigHeart(media, x, y) {
    if (!media) return;
    const rect = media.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = Number.isFinite(x) ? x : rect.left + rect.width / 2;
    const py = Number.isFinite(y) ? y : rect.top + rect.height / 2;
    const heart = document.createElement("div");
    const gid = "pixoroV94Heart" + (++heartId);
    heart.className = "pixoro-big-heart";
    heart.style.cssText = `position:fixed;z-index:999999;pointer-events:none;left:${px}px;top:${py}px;width:84px;height:84px;transform:translate(-50%,-50%) scale(0);opacity:0;`;
    heart.innerHTML = `<svg viewBox="0 0 24 24" style="width:100%;height:100%;filter:drop-shadow(0 8px 18px rgba(255,45,149,.6))"><defs><linearGradient id="${gid}"><stop offset="0%" stop-color="#FF2D95"/><stop offset="55%" stop-color="#FF5E8A"/><stop offset="100%" stop-color="#C86BFF"/></linearGradient></defs><path fill="url(#${gid})" stroke="#FFFFFF" stroke-width=".6" d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>`;
    document.body.appendChild(heart);
    const anim = heart.animate([
      { transform: "translate(-50%,-50%) scale(0)", opacity: 0 },
      { transform: "translate(-50%,-50%) scale(1.4)", opacity: 1, offset: .18 },
      { transform: "translate(-50%,-50%) scale(1)", opacity: 1, offset: .42 },
      { transform: "translate(-50%,-65%) scale(1.05)", opacity: 1, offset: .70 },
      { transform: "translate(-50%,-120%) scale(.8)", opacity: 0 }
    ], { duration: HEART_DURATION, easing: "ease-out", fill: "forwards" });
    anim.onfinish = () => heart.remove();
  }

  window.pixoroShowHeartDance = showBigHeart;
  window.showBigHeart = showBigHeart;

  function showUnlikeHeart(button) {
    if (!button) return;
    const rect = button.getBoundingClientRect();
    if (!rect.width) return;
    let x = rect.left + rect.width / 2;
    x = Math.max(26, Math.min(x, window.innerWidth - 26));
    const y = rect.top - 6;
    const heart = document.createElement("div");
    heart.className = "pixoro-unlike-heart";
    heart.style.cssText = `position:fixed;z-index:999999;pointer-events:none;left:${x}px;top:${y}px;width:44px!important;height:44px!important;transform:translate(-50%,-50%) scale(1);opacity:1;`;
    heart.innerHTML = `<svg viewBox="0 0 24 24" style="width:44px!important;height:44px!important;filter:drop-shadow(0 8px 18px rgba(255,45,149,.6))"><path fill="#FF2D95" stroke="#FFFFFF" stroke-width=".6" d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>`;
    document.body.appendChild(heart);
    const anim = heart.animate([
      { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
      { transform: "translate(-50%,-90%) scale(0.9)", opacity: 0.9, offset: 0.3 },
      { transform: "translate(-50%,-160%) scale(0.7)", opacity: 0.5, offset: 0.65 },
      { transform: "translate(-50%,-220%) scale(0.4)", opacity: 0 }
    ], { duration: 900, easing: "ease-out", fill: "forwards" });
    anim.onfinish = () => heart.remove();
  }

  function buttonAnimation(post) {
    const icon = getLikeButton(post)?.querySelector("svg");
    if (!icon) return;
    icon.getAnimations().forEach(a => a.cancel());
    icon.animate([
      { transform: "scale(1)" },
      { transform: "scale(1.30)", offset: .35 },
      { transform: "scale(.95)", offset: .65 },
      { transform: "scale(1)" }
    ], { duration: 250, easing: "ease-out" });
  }

  async function serverSave(postId, liked) {
    const supa = getSupa();
    if (!supa) throw new Error("Supabase client not ready");
    const userId = await getUserId();
    if (!userId) throw new Error("Please login first");
    if (liked) {
      const { error } = await supa.from(TABLE).upsert({ post_id: postId, user_id: userId }, { onConflict: "post_id,user_id", ignoreDuplicates: true });
      if (error) throw error;
    } else {
      const { error } = await supa.from(TABLE).delete().eq("post_id", postId).eq("user_id", userId);
      if (error) throw error;
    }
  }

  function queueServerSave(postId, liked, revision, previousLiked, previousCount, post) {
    const previousRequest = pending.get(postId) || Promise.resolve();
    const nextRequest = previousRequest.catch(() => {}).then(() => serverSave(postId, liked)).catch(error => {
      console.error("PIXORO LIKE SAVE ERROR:", error);
      if (revisions.get(postId) === revision) {
        if (previousLiked) window.FEED_LIKES.add(postId); else window.FEED_LIKES.delete(postId);
        window.FEED_COUNTS[postId] = previousCount;
        saveLocal(); paintLike(post, previousLiked); paintCount(post, previousCount);
      }
    });
    pending.set(postId, nextRequest);
    nextRequest.then(() => { if (pending.get(postId) === nextRequest) pending.delete(postId); });
    return nextRequest;
  }

  function toggleLike(postId, post, forceLike = false) {
    if (!postId || !post) return false;
    postId = String(postId);
    const alreadyLiked = window.FEED_LIKES.has(postId);
    const willLike = forceLike ? true : !alreadyLiked;
    if (forceLike && alreadyLiked) { paintLike(post, true); return true; }
    const countEl = getLikeCount(post);
    const oldCount = window.FEED_COUNTS[postId] !== undefined ? Number(window.FEED_COUNTS[postId]) : Number(countEl?.textContent || 0);
    const previousCount = Math.max(0, oldCount);
    const previousLiked = alreadyLiked;
    const newCount = willLike ? previousCount + 1 : Math.max(0, previousCount - 1);
    if (willLike) window.FEED_LIKES.add(postId); else window.FEED_LIKES.delete(postId);
    window.FEED_COUNTS[postId] = newCount;
    const revision = (revisions.get(postId) || 0) + 1;
    revisions.set(postId, revision);
    saveLocal(); paintLike(post, willLike); paintCount(post, newCount);
    queueServerSave(postId, willLike, revision, previousLiked, previousCount, post);
    return willLike;
  }

  window.pixoroToggleLike = toggleLike;
  window.pixoroDoLike = (postId, button) => { if(isCommentArea(button)) return false; const post = getPost(button); return toggleLike(postId, post, true); };
  window.likePost = window.pixoroDoLike;

  function handleDoubleTap(media, postId, post, x, y) {
    suppressMediaClickUntil = Date.now() + 500;
    showBigHeart(media, x, y);
    toggleLike(postId, post, true);
  }

  // ✅ V94 CORRECT - Double Tap Check - pointerup la Dhaan da - Scroll na Double Tap Illa da
  function pixoroIsRealDoubleTap(postId, x, y){
    let now = Date.now();
    let prev = lastTap.get(postId);
    if(!prev) return false;
    let timeDiff = now - prev.time;
    let dist = Math.sqrt(Math.pow(x - prev.x, 2) + Math.pow(y - prev.y, 2));
    // ✅ 300ms kulla + 30px kulla - Same Edathula Tap Panna Dhaan Double Tap da
    if(timeDiff <= DOUBLE_TAP_DELAY && dist <= 30) return true;
    return false;
  }

  // ✅ V94 - pointerdown la - Start Position ah Mattum Save Pannidu da - Double Tap Decide Pannaadha da
  document.addEventListener("pointerdown", event => {
    if(isCommentArea(event.target)) return;
    if (event.target.closest("button, a, input, textarea, select, .like-btn, .like-button, [data-like-btn]")) return;
    const post = getPost(event.target);
    if (!post) return;
    const media = findMedia(event.target);
    if (!media) return;
    _pixoroTapStart = { x: event.clientX, y: event.clientY, time: Date.now(), postId: getPostId(event.target) };
  }, true);

  // ✅ V94 - pointerup la Dhaan Double Tap Check da - Scroll Mudinjadhum Check Pannum da
  document.addEventListener("pointerup", event => {
    if(isCommentArea(event.target)) return;
    if(!_pixoroTapStart) return;
    let start = _pixoroTapStart;
    _pixoroTapStart = null;
    if(event.target.closest("button, a, input, textarea, select, .like-btn, .like-button, [data-like-btn]")) return;
    const post = getPost(event.target);
    if (!post) return;
    const postId = getPostId(event.target);
    if (!postId || String(postId) !== String(start.postId)) return;
    const media = findMedia(event.target);
    if (!media) return;
    // ✅ 1. SCROLL CHECK - 10px ku Mela Move Panna - Scroll da - Double Tap Illa da
    let moveDist = Math.sqrt(Math.pow(event.clientX - start.x, 2) + Math.pow(event.clientY - start.y, 2));
    if(moveDist > 10){ lastTap.delete(postId); return; }
    // ✅ 2. LONG PRESS CHECK - 400ms ku Mela Pidicha - Long Press da - Double Tap Illa da
    if(Date.now() - start.time > 400){ lastTap.delete(postId); return; }
    // ✅ 3. DOUBLE TAP CHECK - Time + Distance Rendum Correct na Dhaan Heart da
    if(pixoroIsRealDoubleTap(postId, event.clientX, event.clientY)){
      lastTap.delete(postId);
      handleDoubleTap(media, postId, post, event.clientX, event.clientY);
    } else {
      lastTap.set(postId, { time: Date.now(), x: event.clientX, y: event.clientY });
    }
  }, true);

  document.addEventListener("click", event => {
    if(isCommentArea(event.target)) return;
    const button = event.target.closest("[data-like-btn], .like-btn, .like-button");
    if (button) {
      event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation();
      const post = getPost(button);
      const postId = getPostId(button);
      if (!post || !postId) return;
      // ✅ V94 - Like Panna Dhaan Heart da - Unlike Panna Heart Illa da
      let alreadyLiked = window.FEED_LIKES.has(String(postId));
      if(!alreadyLiked) showUnlikeHeart(button);
      buttonAnimation(post);
      toggleLike(postId, post, false);
      return;
    }
    if (Date.now() < suppressMediaClickUntil && event.target.closest(".postMedia, .post-media, .post-media-wrap")) {
      event.preventDefault(); event.stopPropagation();
    }
  }, true);

  async function syncVisiblePosts() {
    if (syncRunning) { syncAgain = true; return; }
    const posts = [...document.querySelectorAll("article.post[data-post-id], .post[data-post-id]")];
    const postMap = new Map();
    posts.forEach(post => { const id = String(post.dataset.postId || post.dataset.id || ""); if (id) postMap.set(id, post); });
    const ids = [...postMap.keys()];
    if (!ids.length) return;
    const supa = getSupa();
    const userId = await getUserId();
    if (!supa || !userId) { paintAll(); return; }
    syncRunning = true;
    const startingRevisions = new Map();
    ids.forEach(id => { startingRevisions.set(id, revisions.get(id) || 0); });
    try {
      let allRows = []; let from = 0; const pageSize = 1000;
      while (true) {
        const { data, error } = await supa.from(TABLE).select("post_id,user_id").in("post_id", ids).range(from, from + pageSize - 1);
        if (error) throw error;
        const rows = data || []; allRows = allRows.concat(rows);
        if (rows.length < pageSize) break;
        from += pageSize;
      }
      const counts = {}; const serverLiked = new Set();
      ids.forEach(id => counts[id] = 0);
      allRows.forEach(row => { const id = String(row.post_id); counts[id] = (counts[id] || 0) + 1; if (String(row.user_id) === String(userId)) serverLiked.add(id); });
      ids.forEach(id => {
        if ((revisions.get(id) || 0) !== startingRevisions.get(id)) return;
        if (serverLiked.has(id)) window.FEED_LIKES.add(id); else window.FEED_LIKES.delete(id);
        window.FEED_COUNTS[id] = counts[id];
      });
      saveLocal(); paintAll();
    } catch (error) { console.error("PIXORO SERVER SYNC ERROR:", error); paintAll();
    } finally { syncRunning = false; if (syncAgain) { syncAgain = false; setTimeout(syncVisiblePosts, 150); } }
  }

  window.pixoroSyncLikes = syncVisiblePosts;
  window.pixoroPaintAllLikes = paintAll;

  function addStyles() {
    if (document.getElementById("pixoro-like-v94-css")) return;
    const style = document.createElement("style");
    style.id = "pixoro-like-v94-css";
    style.textContent = `
      .like-btn, .like-button, [data-like-btn] { background: transparent !important; border: none !important; outline: none !important; box-shadow: none !important; overflow: visible !important; cursor: pointer !important; -webkit-tap-highlight-color: transparent !important; min-width: 40px !important; min-height: 40px !important; padding: 5px !important; margin-left: 2px !important; flex-shrink: 0 !important; }
      .like-btn svg, .like-button svg, [data-like-btn] svg { transform-origin: center !important; flex-shrink: 0 !important; overflow: visible !important; width: 28px !important; height: 28px !important; }
      .like-btn.liked, .like-button.liked, [data-like-btn].liked { color: #FF3040 !important; }
      .like-btn.liked svg, .like-button.liked svg, [data-like-btn].liked svg, .like-btn.liked svg *, .like-button.liked svg * { fill: #FF3040 !important; stroke: #FF3040 !important; }
      .like-btn:not(.liked) svg, .like-button:not(.liked) svg, [data-like-btn]:not(.liked) svg { fill: none !important; stroke: #FFFFFF !important; }
      .pixoro-big-heart { pointer-events: none !important; background: transparent !important; border: none !important; box-shadow: none !important; }
      .pixoro-unlike-heart { width: 44px !important; height: 44px !important; pointer-events: none !important; background: transparent !important; border: none !important; box-shadow: none !important; }
      .pixoro-unlike-heart svg { width: 44px !important; height: 44px !important; }
      .post-actions, .post-footer, .actions, .post-action-bar, .rActions, .post-actions-row { overflow: visible !important; padding-left: 10px !important; padding-right: 6px !important; }
      [data-like-count], .like-count, .likes-count { flex-shrink: 0 !important; }
    `;
    document.head.appendChild(style);
  }

  function start() { addStyles(); paintAll(); syncVisiblePosts(); }
  window.addEventListener("pixoro-feed-rendered", () => { setTimeout(syncVisiblePosts, 100); });
  window.addEventListener("pixoro-reels-rendered", () => { setTimeout(syncVisiblePosts, 100); });
  window.addEventListener("pixoro-supa-ready", () => { setTimeout(syncVisiblePosts, 100); });
  window.addEventListener("pixoro:login", () => { window.FEED_LIKES.clear(); window.FEED_COUNTS = {}; saveLocal(); setTimeout(syncVisiblePosts, 100); });
  window.addEventListener("pixoro:logout", () => { window.ME_ID = null; window.FEED_LIKES.clear(); window.FEED_COUNTS = {}; saveLocal(); paintAll(); });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else { start(); }

  console.log("PIXORO LIKE V94 READY ❤️");
})();
