(() => {
  "use strict";
  if (window.PIXORO_LIKE_V94) return;
  window.PIXORO_LIKE_V94 = true;
  window.PIXORO_LIKE_V93 = true;
  window.PIXORO_LIKE_V70 = true;
  const TABLE = "likes";
  const DOUBLE_TAP_DELAY = 300;
  const HEART_DURATION = 850;
  const lastTap = new Map();
  const pending = new Map();
  const revisions = new Map();
  let suppressMediaClickUntil = 0;
  let heartId = 0;
  let syncRunning = false;
  let syncAgain = false;
  let _pixoroTapStart = null;
  function isCommentArea(el){
    return !!el?.closest?.("#commentModal, #cmtOptionModal, .cmtLike, .cmtRow, .cmtBox, .cmtList, .cmtInputArea, #commentSheet");
  }
  function getSupa() {
    return window.getSupa?.() || window.supa || window.supabaseClient || window.pixoroGetSupa?.() || null;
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
    } catch (error) { return null; }
  }
  window.FEED_LIKES = new Set();
  window.FEED_COUNTS = {};
  try {
    window.FEED_LIKES = new Set(JSON.parse(localStorage.getItem("pixoro_likes") || "[]").map(String));
    window.FEED_COUNTS = JSON.parse(localStorage.getItem("pixoro_counts") || "{}");
  } catch (error) { window.FEED_LIKES = new Set(); window.FEED_COUNTS = {}; }
  function saveLocal() {
    try {
      localStorage.setItem("pixoro_likes", JSON.stringify([...window.FEED_LIKES]));
      localStorage.setItem("pixoro_counts", JSON.stringify(window.FEED_COUNTS));
    } catch (error) {}
  }
  function getPost(element) {
    if(isCommentArea(element)) return null;
    return element?.closest("article.post[data-post-id], .post[data-post-id], .reel[data-id]") || null;
  }
  function getPostId(element) {
    if(isCommentArea(element)) return "";
    const post = getPost(element);
    return String(post?.dataset?.postId || post?.dataset?.id || element?.dataset?.postId || "");
  }
  function getLikeButton(post) {
    if (!post) return null;
    if (post.matches?.("[data-like-btn], .like-btn, .like-button, [data-action='like']")) return post;
    return post.querySelector("[data-like-btn], .like-btn, .like-button, [data-action='like']");
  }
  function getLikeCount(post) {
    return post?.querySelector("[data-like-count], .like-count, .likes-count, [data-count='likes'], .rCount") || null;
  }
  function findMedia(element) {
    if(isCommentArea(element)) return null;
    return element?.closest(".postMedia, .post-media, .post-media-wrap, .reel, video") || null;
  }
  function paintLike(post, liked) {
    const button = getLikeButton(post);
    if (!button) return;
    button.classList.toggle("liked", liked);
    button.classList.toggle("is-liked", liked);
    button.classList.toggle("active", liked);
    button.dataset.liked = String(liked);
    button.setAttribute("aria-pressed", String(liked));
    button.querySelectorAll("svg, svg *").forEach(el => {
      el.style.setProperty("fill", liked ? "#FF3040" : "none", "important");
      el.style.setProperty("stroke", "#FFFFFF", "important");
    });
  }
  function paintCount(post, count) {
    const el = getLikeCount(post);
    if (!el) return;
    el.textContent = String(Math.max(0, Number(count) || 0));
  }
  function paintAll() {
    document.querySelectorAll("article.post[data-post-id], .post[data-post-id], .reel[data-id]").forEach(post => {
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
    heart.style.cssText = `position:fixed;z-index:999999;pointer-events:none;left:${px}px;top:${py}px;width:52px;height:52px;transform:translate(-50%,-50%) scale(0);opacity:0;background:transparent;border:none;box-shadow:none;`;
    heart.innerHTML = `<svg viewBox="0 0 24 24" style="width:100%;height:100%;filter:none;display:block"><defs><linearGradient id="${gid}"><stop offset="0%" stop-color="#FF2D95"/><stop offset="55%" stop-color="#FF5E8A"/><stop offset="100%" stop-color="#C86BFF"/></linearGradient></defs><path fill="url(#${gid})" stroke="#FFFFFF" stroke-width="1.1" d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>`;
    document.body.appendChild(heart);
    const anim = heart.animate([
      { transform: "translate(-50%,-50%) scale(0) rotate(0deg)", opacity: 0 },
      { transform: "translate(calc(-50% - 6px),-65%) scale(1.15) rotate(-8deg)", opacity: 1, offset: .30 },
      { transform: "translate(calc(-50% + 6px),-95%) scale(1) rotate(6deg)", opacity: 1, offset: .60 },
      { transform: "translate(calc(-50% - 3px),-130%) scale(.9) rotate(-4deg)", opacity: 0 }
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
    heart.style.cssText = `position:fixed;z-index:999999;pointer-events:none;left:${x}px;top:${y}px;width:40px!important;height:40px!important;transform:translate(-50%,-50%) scale(1);opacity:1;background:transparent;border:none;box-shadow:none;`;
    heart.innerHTML = `<svg viewBox="0 0 24 24" style="width:40px!important;height:40px!important;filter:none;display:block"><path fill="#FF2D95" stroke="#FFFFFF" stroke-width="1.1" d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>`;
    document.body.appendChild(heart);
    const anim = heart.animate([
      { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
      { transform: "translate(calc(-50% - 4px),-90%) scale(0.9) rotate(-6deg)", opacity: 0.9, offset: 0.3 },
      { transform: "translate(calc(-50% + 4px),-150%) scale(0.7) rotate(5deg)", opacity: 0.5, offset: 0.65 },
      { transform: "translate(-50%,-200%) scale(0.4) rotate(0deg)", opacity: 0 }
    ], { duration: 800, easing: "ease-out", fill: "forwards" });
    anim.onfinish = () => heart.remove();
  }
  function buttonAnimation(post) {
    const btn = getLikeButton(post);
    const icon = btn?.querySelector(".vIcon") || btn?.querySelector("svg") || btn;
    if (!icon) return;
    try{ icon.getAnimations().forEach(a => a.cancel()); }catch(e){}
    icon.animate([
      { transform: "scale(1)" },
      { transform: "scale(1.45)", offset: .30 },
      { transform: "scale(.9)", offset: .55 },
      { transform: "scale(1.18)", offset: .78 },
      { transform: "scale(1)" }
    ], { duration: 380, easing: "ease-out" });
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
    buttonAnimation(post);
    toggleLike(postId, post, true);
    buttonAnimation(post);
  }
  function pixoroIsRealDoubleTap(postId, x, y){
    let now = Date.now();
    let prev = lastTap.get(postId);
    if(!prev) return false;
    let timeDiff = now - prev.time;
    let dist = Math.sqrt(Math.pow(x - prev.x, 2) + Math.pow(y - prev.y, 2));
    if(timeDiff <= DOUBLE_TAP_DELAY && dist <= 30) return true;
    return false;
  }
  document.addEventListener("pointerdown", event => {
    if(isCommentArea(event.target)) return;
    if (event.target.closest("button, a, input, textarea, select, .like-btn, .like-button, [data-like-btn], [data-action], .vBar, .btm")) return;
    const post = getPost(event.target);
    if (!post) return;
    const media = findMedia(event.target);
    if (!media) return;
    _pixoroTapStart = { x: event.clientX, y: event.clientY, time: Date.now(), postId: getPostId(event.target) };
  }, true);
  document.addEventListener("pointerup", event => {
    if(isCommentArea(event.target)) return;
    if(!_pixoroTapStart) return;
    let start = _pixoroTapStart;
    _pixoroTapStart = null;
    if(event.target.closest("button, a, input, textarea, select, .like-btn, .like-button, [data-like-btn], [data-action], .vBar, .btm")) return;
    const post = getPost(event.target);
    if (!post) return;
    const postId = getPostId(event.target);
    if (!postId || String(postId) !== String(start.postId)) return;
    const media = findMedia(event.target);
    if (!media) return;
    let moveDist = Math.sqrt(Math.pow(event.clientX - start.x, 2) + Math.pow(event.clientY - start.y, 2));
    if(moveDist > 10){ lastTap.delete(postId); return; }
    if(Date.now() - start.time > 400){ lastTap.delete(postId); return; }
    if(pixoroIsRealDoubleTap(postId, event.clientX, event.clientY)){
      lastTap.delete(postId);
      handleDoubleTap(media, postId, post, event.clientX, event.clientY);
    } else {
      lastTap.set(postId, { time: Date.now(), x: event.clientX, y: event.clientY });
    }
  }, true);
  document.addEventListener("click", event => {
    if(isCommentArea(event.target)) return;
    const button = event.target.closest("[data-like-btn], .like-btn, .like-button, [data-action='like']");
    if (button) {
      event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation();
      const post = getPost(button);
      const postId = getPostId(button);
      if (!post || !postId) return;
      let alreadyLiked = window.FEED_LIKES.has(String(postId));
      if(!alreadyLiked) showUnlikeHeart(button);
      buttonAnimation(post);
      toggleLike(postId, post, false);
      return;
    }
    if (Date.now() < suppressMediaClickUntil && event.target.closest(".postMedia, .post-media, .post-media-wrap, .reel")) {
      event.preventDefault(); event.stopPropagation();
    }
  }, true);
  async function syncVisiblePosts() {
    if (syncRunning) { syncAgain = true; return; }
    const posts = [...document.querySelectorAll("article.post[data-post-id], .post[data-post-id], .reel[data-id]")];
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
    } catch (error) { paintAll();
    } finally { syncRunning = false; if (syncAgain) { syncAgain = false; setTimeout(syncVisiblePosts, 150); } }
  }
  window.pixoroSyncLikes = syncVisiblePosts;
  window.pixoroPaintAllLikes = paintAll;
  function addStyles() {
    if (document.getElementById("pixoro-like-v94-css")) return;
    const style = document.createElement("style");
    style.id = "pixoro-like-v94-css";
    style.textContent = `
      .like-btn, .like-button, [data-like-btn], [data-action='like'] { background: transparent !important; border: none !important; outline: none !important; box-shadow: none !important; overflow: visible !important; cursor: pointer !important; -webkit-tap-highlight-color: transparent !important; }
      .like-btn.liked svg, .like-button.liked svg, [data-like-btn].liked svg, [data-action='like'].liked svg { fill: #FF3040 !important; stroke: #FFFFFF !important; }
      .like-btn:not(.liked) svg, .like-button:not(.liked) svg, [data-like-btn]:not(.liked) svg, [data-action='like']:not(.liked) svg { fill: none !important; stroke: #FFFFFF !important; }
      .pixoro-big-heart { width:52px !important; height:52px !important; pointer-events: none !important; background: transparent !important; border: none !important; box-shadow: none !important; filter:none !important; display:block !important; visibility:visible !important; opacity:1 !important; }
      .pixoro-big-heart svg { filter:none !important; display:block !important; }
      .pixoro-unlike-heart { width: 40px !important; height: 40px !important; pointer-events: none !important; background: transparent !important; border: none !important; filter:none !important; }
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
  console.log("PIXORO LIKE V95 REELS READY ❤️");
})();
