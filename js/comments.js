/* =========================================
   PIXORO COMMENTS V102 FINAL CORRECT DA
   V102 - LIKE CHINNA 12px da
   V102 - OWNER LIKE na Peru Pakkathula Owner Circle Photo da
   V102 - AUTHOR BADGE da
   V102 - VERA AALU CMT la REPLY / LIKE / UNLIKE WORK da
   V102 - FAST SAVE + DELETE FIX + COUNT FIX da
   ========================================= */
(() => {
  "use strict";
  if (window.PIXORO_COMMENTS_V102) return;
  window.PIXORO_COMMENTS_V102 = true;
  const TABLE = "comments";
  const TABLE_LIKES = "comment_likes";
  const BUCKET = "comment-media";
  let supa = null, commentChannel = null, likeChannel = null;
  let inputEl = null, sendBtnEl = null, listEl = null;
  let openPostId = null, replyTo = null, commentsCache = [];
  let cacheByPost = {};
  let currentCommentId = null, currentCommentUserId = null;
  let isSending = false;
  let profileMap = {};
  let holdTimer = null, holdFired = false, undoTimer = null;
  let pendingDeletedIds = new Set();
  let editingCommentId = null;
  let postOwnerId = null;
  let ownerLikedIds = new Set();
  let hiddenIds = new Set(JSON.parse(localStorage.getItem("pixoro_hidden_cmt")||"[]"));
  let blockedIds = new Set(JSON.parse(localStorage.getItem("pixoro_blocked")||"[]"));
  let selectedMediaFile = null, selectedMediaType = null, selectedMediaURL = null, selectedMediaDuration = 0;
  let selectedStickerURL = null;
  const GIPHY_KEY = "JJ3TmefJhVx2mzFhk07L8rLUGgS5khf8";
  let giphyCache = {};
  const BAD_WORDS = ["poriki","loosu","kena","number kudu","photo anuppu","call pannu"];
  const HOLD_MS = 400; const MAX_VIDEO_SEC = 10; const MAX_VIDEO_MB = 5;
  function dbPostId(v){ if(v==null||v==="") return v; const s=String(v).trim(); if(s.includes("-")) return s; if(/^-?\d+$/.test(s) && s.length<=15) return Number(s); return s; }
  function keyPostId(v){ return String(v??""); }
  function setCacheForPost(postId, arr){ cacheByPost[String(postId)] = arr; commentsCache = arr; }
  function getCacheForPost(postId){ return cacheByPost[String(postId)] || []; }
  function findPostIdFromBtn(btn){
    if(!btn) return "";
    if(btn.dataset?.postId) return String(btn.dataset.postId);
    if(btn.dataset?.postid) return String(btn.dataset.postid);
    if(btn.dataset?.id) return String(btn.dataset.id);
    const post = btn.closest("article[data-post-id], .post[data-post-id], [data-post-id], article[data-id], .post[data-id], [data-id]");
    if(post) return String(post.dataset.postId || post.dataset.postid || post.dataset.id || "");
    return "";
  }
  const ICON_HEART = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>';
  const ICON_HEART_FILLED = '<svg width="12" height="12" viewBox="0 0 24 24" fill="#ff3040" stroke="#ff3040" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>';
  const ICON_UP = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 16V8"/><path d="M8.5 11.5L12 8l3.5 3.5"/></svg>';
  const ICON_SEND = '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.2 12.1L16.5 8.5l-2 8.3-2.6-2.9-3.7 1.2 1-3z"/><path d="M11.9 13.9L16.5 8.5"/></svg>';
  const ICON_PLAY = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M10 8l6 4-6 4V8z" fill="#fff" stroke="none"/></svg>';
  const ICON_SOUND_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  const ICON_SOUND_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
  const ICON_PHOTO = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#00c6ff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-3.5-3.5L12 17"/></svg>';
  const ICON_VIDEO = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#ff5e62" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="14" height="14" rx="4"/><path d="M16 10l6-3v10l-6-3"/><circle cx="7" cy="12" r="1.5" fill="#ff5e62" stroke="none"/></svg>';
  const ICON_STICKER = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#ffd93d" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5A2.5 2.5 0 0 0 3.5 6v12A2.5 2.5 0 0 0 6 20.5h9.5L21 15V6a2.5 2.5 0 0 0-2.5-2.5H6z"/><path d="M15.5 20.5V15H21"/><circle cx="9" cy="10" r="1" fill="#ffd93d" stroke="none"/><circle cx="14" cy="10" r="1" fill="#ffd93d" stroke="none"/><path d="M8.5 13.5c.8 1.2 1.8 1.8 3.5 1.8s2.7-.6 3.5-1.8"/></svg>';
  const PIXORO_EMOJI_ROW = ["❤️","🙌","🔥","👏","😢","😍","😮","😂","🥰","🎉"];
  function injectV102CSS(){
    if(document.getElementById("pixoro-v102-css")) return;
    const s=document.createElement("style"); s.id="pixoro-v102-css";
    s.textContent=`
    #commentModal .cmtInputArea{display:flex !important;flex-direction:column !important;gap:0 !important;background:#000 !important;border-top:1px solid #222 !important;padding:8px 10px 10px !important;box-sizing:border-box !important}
    #commentModal #cmtVideoPreview{display:none !important;gap:8px !important;align-items:center !important;margin:0 0 8px 0 !important;position:relative !important;width:100% !important;box-sizing:border-box !important;background:#111 !important;border:1px solid #333 !important;border-radius:14px !important;padding:8px !important}
    #commentModal #cmtVideoPreview.show{display:flex !important}
    #commentModal #cmtVideoPreview img,#commentModal #cmtVideoPreview video{width:70px !important;height:90px !important;border-radius:10px !important;object-fit:cover !important;background:#000 !important;flex-shrink:0 !important}
    #commentModal #cmtVideoPreview::after{content:"Ready to send";color:#a8a8a8;font-size:12px;font-weight:600}
    #commentModal #cmtVideoCancel{position:absolute !important;top:-8px !important;right:-8px !important;width:24px !important;height:24px !important;border-radius:50% !important;background:#fff !important;color:#000 !important;border:none !important;font-size:14px !important;line-height:1 !important;cursor:pointer !important;display:flex !important;align-items:center !important;justify-content:center !important;z-index:5 !important}
    #commentModal .cmtBox{display:flex !important;align-items:center !important;gap:8px !important;width:100% !important;box-sizing:border-box !important;overflow:visible !important}
    #commentModal #cmtMyAvatar{width:32px !important;height:32px !important;min-width:32px;border-radius:50% !important;object-fit:cover;background:#222;border:1px solid #333;flex-shrink:0;display:flex;align-items:center;justify-content:center;color:#fff;font-size:14px;font-weight:700;overflow:hidden}
    #commentModal #cmtMyAvatar img{width:100%;height:100%;object-fit:cover}
    #commentModal #cmtPixoroRow{display:flex !important;gap:14px !important;align-items:center !important;padding:8px 12px 10px 12px !important;overflow-x:auto !important;overflow-y:hidden !important;background:#000 !important;scrollbar-width:none !important;max-width:100% !important;box-sizing:border-box !important}
    #commentModal #cmtPixoroRow::-webkit-scrollbar{display:none !important}
    #commentModal #cmtPixoroRow button{background:transparent !important;border:none !important;cursor:pointer !important;display:flex !important;align-items:center !important;justify-content:center !important;flex-shrink:0 !important;padding:0 !important;width:28px !important;height:28px !important;min-width:28px !important}
    #commentModal #cmtPixoroRow button span{font-size:24px !important;line-height:1 !important}
    #commentModal .cmtInputWrap{position:relative !important;flex:1 !important;display:flex !important;align-items:center !important;background:transparent !important;border:1.2px solid #555 !important;border-radius:999px !important;overflow:hidden !important;min-width:0 !important;height:48px !important;box-sizing:border-box !important}
    #commentModal #commentInput{flex:1 !important;background:transparent !important;border:none !important;outline:none !important;color:#fff !important;padding:11px 90px 11px 18px !important;font-size:16px !important;min-width:0 !important;width:100% !important;box-sizing:border-box !important}
    #commentModal #commentInput::placeholder{color:#999}
    #commentModal .cmtMagicBtn{position:absolute !important;right:6px !important;left:auto !important;top:50% !important;transform:translateY(-50%) !important;width:36px !important;height:36px !important;display:flex !important;align-items:center !important;justify-content:center !important;background:transparent !important;border:none !important;cursor:pointer !important;padding:0 !important;z-index:2}
    #commentModal .cmtMagicBtn svg{width:30px !important;height:30px !important;fill:none !important;stroke:#fff !important;stroke-width:1.7 !important}
    #commentModal .cmtMagicBtn svg *{fill:none !important;stroke:#fff !important}
    #commentModal #cmtSendBtn{position:absolute !important;left:auto !important;right:48px !important;top:50% !important;transform:translateY(-50%) !important;width:38px !important;height:38px !important;min-width:38px !important;border-radius:50% !important;background:transparent !important;background-image:none !important;border:none !important;box-shadow:none !important;display:none !important;align-items:center !important;justify-content:center !important;cursor:pointer !important;padding:0 !important;z-index:3}
    #commentModal #cmtSendBtn.show{display:flex !important}
    #commentModal #cmtSendBtn svg{width:32px !important;height:32px !important;fill:none !important;stroke:#fff !important;stroke-width:1.7 !important}
    #commentModal #cmtSendBtn svg *{fill:none !important;stroke:#fff !important}
    #commentModal #cmtMagicBox{display:none !important;background:#111 !important;border:1px solid #222 !important;border-radius:16px !important;padding:4px 6px !important;margin:0 0 8px 0 !important;width:100% !important;max-width:none !important;box-sizing:border-box !important}
    #commentModal #cmtMagicBox.show{display:block !important}
    #commentModal #cmtMagicBox button{display:flex !important;align-items:center !important;gap:10px !important;width:100% !important;background:transparent !important;border:none !important;border-bottom:1px solid #1e1e1e !important;padding:9px 6px !important;cursor:pointer !important;text-align:left !important}
    #commentModal #cmtMagicBox button:last-child{border-bottom:none !important}
    #commentModal .magicIconBox{width:32px !important;height:32px !important;min-width:32px !important;border-radius:10px !important;display:flex !important;align-items:center !important;justify-content:center !important;flex-shrink:0 !important;background:#000 !important;border:1.5px solid transparent !important}
    #commentModal .magicIconBox.photo{border-color:#00c6ff !important}
    #commentModal .magicIconBox.video{border-color:#ff5e62 !important}
    #commentModal .magicIconBox.sticker{border-color:#ffd93d !important}
    #commentModal .magicIconBox svg{width:19px !important;height:19px !important;fill:none !important;stroke-width:1.7 !important}
    #commentModal .magicIconBox.photo svg{stroke:#00c6ff !important}
    #commentModal .magicIconBox.video svg{stroke:#ff5e62 !important}
    #commentModal .magicIconBox.sticker svg{stroke:#ffd93d !important}
    #commentModal .magicLabel{flex:1 !important;color:#fff !important;font-family:'Outfit',sans-serif !important;font-size:13px !important;font-weight:800 !important}
    #commentModal .magicArrow{color:#777 !important;font-size:18px !important}
    #commentModal #cmtStickerPanel{display:none !important;background:#111 !important;border:1px solid #222 !important;border-radius:16px !important;padding:8px !important;margin:0 0 8px 0 !important;width:100% !important;box-sizing:border-box !important;max-height:280px !important;overflow-y:auto !important;overflow-x:hidden !important}
    #commentModal #cmtStickerPanel.show{display:block !important}
    #commentModal .cmtStickerTop{display:flex !important;gap:6px !important;align-items:center !important;margin-bottom:8px !important;width:100% !important;box-sizing:border-box !important}
    #commentModal .cmtStickerTop input{flex:1 !important;min-width:0 !important;background:#222 !important;border:none !important;border-radius:20px !important;padding:9px 12px !important;color:#fff !important;outline:none !important;font-size:13px !important;box-sizing:border-box !important}
    #commentModal .cmtStickerTop button{width:30px !important;height:30px !important;min-width:30px !important;background:#222 !important;border:none !important;border-radius:50% !important;color:#fff !important;font-size:16px !important;cursor:pointer !important;display:flex !important;align-items:center !important;justify-content:center !important;flex-shrink:0 !important}
    #commentModal .cmtStickerGrid{display:grid !important;grid-template-columns:repeat(4,1fr) !important;gap:6px !important;width:100% !important;box-sizing:border-box !important}
    #commentModal .cmtStickerImg{width:100% !important;aspect-ratio:1 !important;object-fit:cover !important;border-radius:10px !important;background:#222 !important;cursor:pointer;display:block !important}
    #commentModal .cmtStickerEmoji{display:none !important}
    #commentModal #replyTag{margin-left:42px}
    #commentModal .cmtLike{display:flex !important;flex-direction:column !important;align-items:center !important;gap:1px !important;background:transparent !important;border:none !important;cursor:pointer !important;padding:2px !important;min-width:24px !important;max-width:28px !important;flex-shrink:0 !important}
    #commentModal .cmtLike svg{width:12px !important;height:12px !important;min-width:12px !important;min-height:12px !important}
    #commentModal .cmtLikeCount{font-size:10px !important;color:#a8a8a8 !important;line-height:1 !important;font-weight:600 !important}
    #commentModal .cmtLike.liked .cmtLikeCount{color:#fff !important}
    #commentModal .cmtAuthorBadge{background:#fff !important;color:#000 !important;font-size:10px !important;font-weight:800 !important;padding:2px 6px !important;border-radius:999px !important;margin-left:6px !important;white-space:nowrap !important}
    #commentModal .cmtOwnerCircle{width:16px !important;height:16px !important;min-width:16px !important;border-radius:50% !important;overflow:hidden !important;background:#222 !important;border:1.5px solid #ffd93d !important;display:inline-flex !important;align-items:center !important;justify-content:center !important;color:#fff !important;font-size:9px !important;font-weight:700 !important;margin-left:6px !important;vertical-align:middle !important;flex-shrink:0 !important}
    #commentModal .cmtOwnerCircle img{width:100% !important;height:100% !important;object-fit:cover !important}
    `;
    document.head.appendChild(s);
  }
  function getSupa(){ if(supa) return supa; supa = window.getSupa?.() || window.supa || window.supabaseClient || null; return supa; }
  async function getUserId(){ const s=getSupa(); if(!s) return window.ME_ID||null; try{ const {data}=await s.auth.getSession(); const id=data?.session?.user?.id||null; if(id) window.ME_ID=id; return id; }catch(e){ return window.ME_ID||null; } }
  function saveLocal(postId){ try{ if(postId!=null&&postId!=="") localStorage.setItem("pixoro_cmt_"+keyPostId(postId), JSON.stringify((cacheByPost[keyPostId(postId)]||commentsCache).filter(c=>keyPostId(c.post_id)===keyPostId(postId) && !pendingDeletedIds.has(String(c.id))))); }catch(e){} }
  function loadLocal(postId){ try{ return JSON.parse(localStorage.getItem("pixoro_cmt_"+keyPostId(postId))||"[]"); }catch(e){ return []; } }
  function cleanName(name){ let n = String(name || "").trim().replace(/^@+/,""); if(n.includes("@")) n = n.split("@")[0]; if(!n || n.toLowerCase()==="user") return ""; return n; }
  function cleanAvatar(p){ return p?.avatar_url || p?.photo_url || p?.pfp || p?.photo || p?.picture || ""; }
  function pickName(p){ return cleanName(p?.username || p?.name || p?.display_name || p?.full_name || p?.user_name || ""); }
  async function ensureMyProfile(){ const s=getSupa(); const userId=await getUserId(); if(!s||!userId) return; try{ const {data} = await s.from("profiles").select("id").eq("id", userId).maybeSingle(); if(data) return; const {data:u} = await s.auth.getUser(); const meta = u?.user?.user_metadata || {}; const fallback = cleanName(meta.username || meta.name || meta.display_name || meta.full_name || u?.user?.email?.split("@")[0]); if(!fallback) return; await s.from("profiles").insert({ id: userId, username: fallback, avatar_url: meta.avatar_url || meta.picture || "", email: u?.user?.email || "" }); }catch(e){} }
  async function fetchProfiles(userIds){ const s=getSupa(); if(!s) return profileMap; ensureMyProfile().catch(()=>{}); const ids=[...new Set((userIds||[]).map(id=>String(id)).filter(Boolean))].filter(id=>!profileMap[id]); if(ids.length){ const {data}=await s.from("profiles").select("*").in("id", ids); (data||[]).forEach(p=>{ const nm = pickName(p); profileMap[String(p.id)]={ username: nm || "user", avatar_url: cleanAvatar(p) }; }); } return profileMap; }
  function getProfile(userId){ return profileMap[String(userId)] || { username:"user", avatar_url:"" }; }
  async function getUserById(userId){ await fetchProfiles([userId]); return getProfile(userId); }
  async function loadMyAvatar(){ const av=document.getElementById("cmtMyAvatar"); if(!av) return; const userId=await getUserId(); if(!userId){ av.innerHTML=""; av.style.display="none"; return; } const prof=await getUserById(userId); const name=cleanName(prof.username)||"U"; if(prof.avatar_url){ av.innerHTML=`<img src="${escapeHtml(prof.avatar_url)}">`; } else { av.innerHTML=escapeHtml(name.charAt(0).toUpperCase()); } av.style.display="flex"; }
  function escapeHtml(str){ return String(str ?? "").replace(/[&<>"']/g,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  function timeAgo(ts){ if(!ts) return "now"; const t=new Date(ts).getTime(); if(!t) return "now"; const s=Math.floor((Date.now()-t)/1000); if(s<5) return "now"; if(s<60) return s+"s"; if(s<3600) return Math.floor(s/60)+"m"; if(s<86400) return Math.floor(s/3600)+"h"; if(s<604800) return Math.floor(s/86400)+"d"; return Math.floor(s/604800)+"w"; }
  function getAvatarInitial(name){ const n=cleanName(name)||"U"; return n.trim().charAt(0).toUpperCase()||"U"; }
  function getCommentModal(){ return document.getElementById("commentModal"); }
  function getInput(){ return document.querySelector("#commentModal #commentInput") || inputEl || document.querySelector("#commentModal input"); }
  function getSendBtn(){ return document.querySelector("#commentModal #cmtSendBtn, #commentModal .sendBtn"); }
  function getList(){ return document.querySelector("#commentModal #cmtList") || listEl; }
  function getPostId(){ const modal=getCommentModal(); return modal?.dataset?.postId || openPostId || ""; }
  function paintFeedCount(postId, count){ document.querySelectorAll(`[data-comment-count="${postId}"]`).forEach(el=>{ el.textContent=count; }); document.querySelectorAll(`[data-post-id="${postId}"]`).forEach(post=>{ const el=post.querySelector("[data-comment-count], .comment-count, .commentCount, .cmtCount"); if(el) el.textContent=count; }); window.PIXORO_COMMENT_COUNTS=window.PIXORO_COMMENT_COUNTS||{}; window.PIXORO_COMMENT_COUNTS[String(postId)]=count; }
  async function bumpPostCommentCount(postId, delta){
    const s=getSupa(); if(!s||!postId) return;
    try{
      const {count, error} = await s.from(TABLE).select("id",{count:"exact",head:true}).eq("post_id", dbPostId(postId));
      if(error) throw error;
      const next = count || 0;
      s.from("posts").update({comments_count: next}).eq("id", postId).then(()=>{});
      paintFeedCount(String(postId), next);
      return next;
    }catch(e){
      const fallback = Math.max(0, commentsCache.filter(c=>keyPostId(c.post_id)===keyPostId(postId)).length);
      paintFeedCount(String(postId), fallback);
    }
  }
  async function loadPostOwner(postId){
    const s=getSupa(); if(!s||!postId) return;
    try{
      const {data} = await s.from("posts").select("user_id").eq("id", dbPostId(postId)).maybeSingle();
      if(data) postOwnerId = String(data.user_id);
      else { const postEl=document.querySelector(`[data-post-id="${postId}"]`); postOwnerId = postEl?.dataset?.userId || postEl?.dataset?.ownerId || null; }
      if(postOwnerId) await fetchProfiles([postOwnerId]);
      syncCommentLikes().catch(()=>{});
    }catch(e){}
  }
  function openCmtMagicBox(){ const box = document.getElementById("cmtMagicBox"); if(!box) return; const willShow = box.style.display === "none" || !box.classList.contains("show"); box.style.display = willShow ? "block" : "none"; box.classList.toggle("show", willShow); if(!willShow) closeStickerPanelOnly(); }
  function closeCmtMagicBox(){ const box = document.getElementById("cmtMagicBox"); if(box){ box.style.display="none"; box.classList.remove("show"); } }
  function handleMagic(type){ closeCmtMagicBox(); if(type === "sticker"){ openCmtStickerPanel(); return; } const inp=document.getElementById("cmtMediaInput"); if(!inp) return; inp.value=""; inp.accept = type === "image" ? "image/*" : "video/*"; inp.click(); }
  async function loadGiphyStickers(query="trending", type="stickers"){ const cacheKey = type + ":" + (query || "trending"); if(giphyCache[cacheKey]) return giphyCache[cacheKey]; try{ let url=""; if(!query||query==="trending") url=`https://api.giphy.com/v1/${type}/trending?api_key=${GIPHY_KEY}&limit=24&rating=g`; else url=`https://api.giphy.com/v1/${type}/search?api_key=${GIPHY_KEY}&q=${encodeURIComponent(query)}&limit=24&rating=g`; const res=await fetch(url); const data=await res.json(); const list=(data.data||[]).map(g=>({id:g.id,name:g.title||"sticker",img:g.images?.fixed_width_small?.url||g.images?.fixed_width?.url||g.images?.original?.url,big:g.images?.original?.url||g.images?.fixed_width?.url})).filter(s=>s.img); giphyCache[cacheKey]=list; return list; }catch(e){ return []; } }
  function closeStickerPanelOnly(e){ if(e){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); } const p=document.getElementById("cmtStickerPanel"); if(p){ p.classList.remove("show"); p.style.display="none"; } }
  function bindStickerPanelEvents(panel){ if(!panel||panel.dataset.boundV102) return; panel.dataset.boundV102="1"; let _t=null; panel.querySelector("#cmtStickerSearch")?.addEventListener("input",(e)=>{ e.stopPropagation(); clearTimeout(_t); _t=setTimeout(()=>renderStickers(e.target.value.trim()),400); }); panel.querySelector("#cmtStickerBack")?.addEventListener("click",closeStickerPanelOnly,true); panel.querySelector("#cmtStickerClose")?.addEventListener("click",closeStickerPanelOnly,true); }
  function openCmtStickerPanel(){ let panel=document.getElementById("cmtStickerPanel"); if(!panel){ panel=document.createElement("div"); panel.id="cmtStickerPanel"; panel.innerHTML=`<div class="cmtStickerTop"><button id="cmtStickerBack" type="button">←</button><input id="cmtStickerSearch" placeholder="Search stickers..." /><button id="cmtStickerClose" type="button">×</button></div><div class="cmtStickerGrid" id="cmtStickerGrid"></div>`; const area=document.querySelector("#commentModal .cmtInputArea"); const box=document.querySelector("#commentModal .cmtBox"); if(area&&box) area.insertBefore(panel,box); else area?.appendChild(panel); bindStickerPanelEvents(panel); } const willShow=!panel.classList.contains("show"); panel.classList.toggle("show",willShow); panel.style.display=willShow?"block":"none"; if(willShow) renderStickers(""); }
  async function renderStickers(search=""){ const grid=document.getElementById("cmtStickerGrid"); if(!grid) return; grid.innerHTML=`<div style="grid-column:1/-1;text-align:center;color:#888;padding:20px;font-size:13px">Loading...</div>`; const list=await loadGiphyStickers(search||"trending","stickers"); grid.innerHTML=""; if(!list.length){ grid.innerHTML=`<div style="grid-column:1/-1;text-align:center;color:#888;padding:20px">No stickers</div>`; return; } list.forEach(s=>{ const d=document.createElement("img"); d.src=s.img; d.className="cmtStickerImg"; d.loading="lazy"; d.onerror=()=>{ d.style.display="none"; }; d.onclick=()=>selectStickerForPreview(s.big); grid.appendChild(d); }); }
  function selectStickerForPreview(imgUrl){ closeStickerPanelOnly(); selectedStickerURL=imgUrl; selectedMediaFile=null; selectedMediaType="photo"; selectedMediaDuration=0; if(selectedMediaURL && !selectedMediaURL.includes("giphy")) URL.revokeObjectURL(selectedMediaURL); selectedMediaURL=imgUrl; const prev=document.getElementById("cmtVideoPreview"); if(!prev) return; prev.style.display="flex"; prev.classList.add("show"); prev.innerHTML=`<img src="${escapeHtml(imgUrl)}"><button id="cmtVideoCancel" type="button">×</button>`; document.getElementById("cmtVideoCancel").onclick=clearMedia; updateSendState(); focusInput(); }
  function renderPixoroRow(){ const row=document.getElementById("cmtPixoroRow"); if(!row) return; row.innerHTML=""; PIXORO_EMOJI_ROW.forEach(em=>{ const b=document.createElement("button"); b.type="button"; b.innerHTML=`<span>${em}</span>`; b.onclick=()=>{ const inp=document.getElementById("commentInput"); if(inp){ inp.value+=em+" "; inp.focus(); updateSendState(); } }; row.appendChild(b); }); }
  window.pixoroOpenStickerPanel=openCmtStickerPanel;
  async function syncCommentCountFromServer(postId){ const s=getSupa(); if(!s||postId==null||postId==="") return; try{ const dbId=dbPostId(postId); let {count,error}=await s.from(TABLE).select("id",{count:"exact",head:true}).eq("post_id",dbId); if(error) throw error; const c=count||0; paintFeedCount(String(postId), c); return c; }catch(e){ return null; } }
  function syncFeedCommentCount(postId){ if(postId==null||postId==="") return; const count=commentsCache.filter(c=>keyPostId(c.post_id)===keyPostId(postId) && !pendingDeletedIds.has(String(c.id))).length; paintFeedCount(String(postId), count); }
  function updateSendState(){ const inp=getInput(); const btn=getSendBtn(); if(!inp||!btn) return; inputEl=inp; sendBtnEl=btn; const has=inp.value.trim().length>0 || !!selectedMediaFile || !!selectedStickerURL; btn.classList.toggle("show",has); btn.style.display=has?"flex":"none"; btn.style.pointerEvents=has?"auto":"none"; }
  function focusInput(){ const inp=getInput(); if(!inp) return; try{ inp.focus({preventScroll:true}); }catch(e){ inp.focus(); } }
  function setReplyTo(comment){ replyTo=comment||null; const tag=document.getElementById("replyTag"); const tagName=document.getElementById("replyTagName"); if(!tag) return; if(replyTo){ tag.style.display="flex"; if(tagName) tagName.textContent="Replying to "+(cleanName(getProfile(replyTo.user_id).username)||"user"); } else tag.style.display="none"; }
  function focusReply(comment){ setReplyTo(comment); focusInput(); }
  function getPostUsername(postId){ const post=document.querySelector(`article.post[data-post-id="${keyPostId(postId)}"], .post[data-post-id="${keyPostId(postId)}"]`); if(!post) return ""; const el=post.querySelector(".post-user, .pUser, .post-username, [data-username], .username"); return cleanName(el?.textContent?.trim()||"")||""; }
  function clearMedia(){ selectedMediaFile=null; selectedMediaType=null; selectedMediaDuration=0; selectedStickerURL=null; if(selectedMediaURL){ try{ URL.revokeObjectURL(selectedMediaURL); }catch(e){} } selectedMediaURL=null; const prev=document.getElementById("cmtVideoPreview"); if(prev){ prev.style.display="none"; prev.classList.remove("show"); prev.innerHTML=""; } const inp=document.getElementById("cmtMediaInput"); if(inp) inp.value=""; updateSendState(); }
  function getVideoDuration(file){ return new Promise((res)=>{ const v=document.createElement("video"); v.preload="metadata"; v.muted=true; v.playsInline=true; v.onloadedmetadata=()=>{ URL.revokeObjectURL(v.src); res(v.duration||0); }; v.onerror=()=>res(0); v.src=URL.createObjectURL(file); }); }
  async function compressPhoto(file){ return new Promise((res)=>{ const img=new Image(); img.onload=()=>{ const canvas=document.createElement("canvas"); canvas.width=480; canvas.height=640; const ctx=canvas.getContext("2d"); ctx.fillStyle="#000"; ctx.fillRect(0,0,480,640); const r=Math.max(480/img.width,640/img.height); const w=img.width*r,h=img.height*r; ctx.drawImage(img,(480-w)/2,(640-h)/2,w,h); canvas.toBlob(b=>res(b||file),"image/jpeg",0.7); }; img.onerror=()=>res(file); img.src=URL.createObjectURL(file); }); }
  async function uploadMedia(userId){ if(!selectedMediaFile && !selectedStickerURL) return null; const s=getSupa(); if(!s) throw new Error("Supabase connect aagala da"); if(selectedStickerURL && !selectedMediaFile) return {url:selectedStickerURL,type:"photo",duration:0}; let fileToUpload=selectedMediaFile; let ext=selectedMediaType==="video"?"mp4":"jpg"; if(selectedMediaType==="photo") fileToUpload=await compressPhoto(selectedMediaFile); const name=`${userId}/${Date.now()}.${ext}`; const {error}=await s.storage.from(BUCKET).upload(name,fileToUpload,{contentType:selectedMediaType==="video"?"video/mp4":"image/jpeg",upsert:true}); if(error) throw error; const {data}=s.storage.from(BUCKET).getPublicUrl(name); if(!data?.publicUrl) throw new Error("Public URL kedaikala da"); return {url:data.publicUrl,type:selectedMediaType,duration:Math.round(selectedMediaDuration)}; }
  async function handleMediaSelect(file){ if(!file) return; const isVideo=file.type.startsWith("video/"); const isPhoto=file.type.startsWith("image/"); if(!isVideo&&!isPhoto){ alert("Photo / Video mattum podu da"); return; } if(isVideo&&file.size>MAX_VIDEO_MB*1024*1024){ alert("Video 5MB ku ulla podu da"); return; } if(isPhoto&&file.size>8*1024*1024){ alert("Photo 8MB ku ulla podu da"); return; } let dur=0; if(isVideo){ dur=await getVideoDuration(file); if(dur>MAX_VIDEO_SEC){ alert("Video 10 sec ku ulla podu da"); return; } if(dur===0){ alert("Video open aagala da"); return; } } selectedMediaFile=file; selectedMediaType=isVideo?"video":"photo"; selectedMediaDuration=dur; selectedStickerURL=null; if(selectedMediaURL) URL.revokeObjectURL(selectedMediaURL); selectedMediaURL=URL.createObjectURL(file); const prev=document.getElementById("cmtVideoPreview"); if(!prev) return; closeStickerPanelOnly(); prev.style.display="flex"; prev.classList.add("show"); if(isVideo) prev.innerHTML=`<video src="${selectedMediaURL}" muted playsinline></video><span>0:${String(Math.round(dur)).padStart(2,"0")}</span><button id="cmtVideoCancel" type="button">×</button>`; else prev.innerHTML=`<img src="${selectedMediaURL}"><button id="cmtVideoCancel" type="button">×</button>`; document.getElementById("cmtVideoCancel").onclick=clearMedia; updateSendState(); }
  function openMediaViewer(url,type,caption){ let viewer=document.getElementById("cmtMediaViewer"); if(!viewer){ viewer=document.createElement("div"); viewer.id="cmtMediaViewer"; viewer.innerHTML=`<button id="cmtMediaClose" type="button">×</button><div id="cmtMediaHolder"></div><div id="cmtMediaCaption"></div>`; document.body.appendChild(viewer); viewer.querySelector("#cmtMediaClose").onclick=closeMediaViewer; viewer.addEventListener("click",(e)=>{ if(e.target===viewer) closeMediaViewer(); }); } const holder=viewer.querySelector("#cmtMediaHolder"); holder.innerHTML=type==="video"?`<video src="${escapeHtml(url)}" controls autoplay playsinline style="max-width:92vw;max-height:78vh;border-radius:16px"></video>`:`<img src="${escapeHtml(url)}" style="max-width:92vw;max-height:78vh;border-radius:16px">`; viewer.querySelector("#cmtMediaCaption").textContent=caption||""; viewer.classList.add("open"); viewer.style.display="flex"; document.body.style.overflow="hidden"; }
  function closeMediaViewer(){ const viewer=document.getElementById("cmtMediaViewer"); if(!viewer) return; viewer.classList.remove("open"); viewer.style.display="none"; viewer.querySelector("#cmtMediaHolder").innerHTML=""; document.body.style.overflow=""; }
  async function loadComments(postId){
    const s=getSupa(); if(!s) return; postId=String(postId);
    const local=loadLocal(postId).filter(c=>!pendingDeletedIds.has(String(c.id)));
    const cached=getCacheForPost(postId).filter(c=>!pendingDeletedIds.has(String(c.id)));
    if(cached.length){ commentsCache=cached; fetchProfiles(commentsCache.map(c=>c.user_id)).then(()=>renderComments()); renderComments(); syncFeedCommentCount(postId); }
    else if(local.length){ setCacheForPost(postId, local); fetchProfiles(commentsCache.map(c=>c.user_id)).then(()=>renderComments()); renderComments(); syncFeedCommentCount(postId); }
    try{
      const dbId=dbPostId(postId);
      let {data,error}=await s.from(TABLE).select("id,post_id,user_id,parent_id,text,media_url,media_type,media_duration,created_at").eq("post_id",dbId).order("created_at",{ascending:true});
      if(error) throw error;
      data=(data||[]).filter(c=>!pendingDeletedIds.has(String(c.id)));
      if(data.length){ setCacheForPost(postId, data); saveLocal(postId); }
      else { setCacheForPost(postId, []); saveLocal(postId); }
      fetchProfiles(commentsCache.map(c=>c.user_id)).then(()=>renderComments());
      renderComments(); syncFeedCommentCount(postId);
      syncCommentLikes().catch(()=>{});
      syncCommentCountFromServer(postId).catch(()=>{});
    }catch(e){ console.error("PIXORO COMMENTS LOAD:",e); }
  }
  function bindListActions(){
    const list=getList(); if(!list||list.dataset.actionBoundV102) return; list.dataset.actionBoundV102="1";
    list.addEventListener("click",(e)=>{
      const likeBtn=e.target.closest("[data-like]"); if(likeBtn){ e.stopPropagation(); e.preventDefault(); toggleCommentLike(likeBtn.dataset.like, likeBtn); return; }
      const replyBtn=e.target.closest("[data-reply]"); if(replyBtn){ e.stopPropagation(); const c=commentsCache.find((x)=>String(x.id)===String(replyBtn.dataset.reply)); if(c) focusReply(c); return; }
      const goBtn=e.target.closest("[data-go-profile]"); if(goBtn){ e.stopPropagation(); goToProfile(goBtn.dataset.goProfile, goBtn.dataset.goName); return; }
    });
  }
  function renderComments(){ const list=getList(); if(!list) return; listEl=list; bindListActions(); const visible=commentsCache.filter(c=>!hiddenIds.has(String(c.id)) && !blockedIds.has(String(c.user_id)) && !pendingDeletedIds.has(String(c.id))); if(!visible.length){ list.innerHTML='<div style="text-align:center;color:#777;padding:30px 10px;font-size:13px">No comments yet.<br>Be the first to comment.</div>'; return; } const parents=visible.filter(c=>!c.parent_id); const childs=visible.filter(c=>c.parent_id); function mediaHtml(c){ if(!c.media_url) return ""; if(c.media_type==="video"||c.media_url.match(/\.(mp4|webm|mov)(\?|$)/i)){ const d=c.media_duration?`0:${String(Math.round(c.media_duration)).padStart(2,"0")}`:"0:10"; return `<div class="cmtVideoWrap" data-video-wrap data-media-url="${escapeHtml(c.media_url)}" data-media-type="video" data-media-text="${escapeHtml(c.text||"")}"><video class="cmtVideo" src="${escapeHtml(c.media_url)}" muted playsinline loop preload="none" data-cmt-video></video><div class="cmtVideoPlay" data-play-icon>${ICON_PLAY}</div><div class="cmtVideoTime">${d}</div><div class="cmtVideoMute" data-mute-btn>${ICON_SOUND_OFF}</div></div>`; } return `<img class="cmtPhoto" src="${escapeHtml(c.media_url)}" loading="lazy" data-photo-view data-media-url="${escapeHtml(c.media_url)}" data-media-text="${escapeHtml(c.text||"")}" onerror="this.style.display='none'">`; } function oneRow(c,isReply){ const prof=getProfile(c.user_id); const name=cleanName(prof.username)||"user"; const av=prof.avatar_url; const liked=(window.FEED_COMMENT_LIKES||new Set()).has(String(c.id)); const count=Number(window.FEED_COMMENT_COUNTS?.[c.id]||0); const isAuthor=postOwnerId && String(c.user_id)===String(postOwnerId); const isOwnerLiked=ownerLikedIds.has(String(c.id)); const uid=escapeHtml(c.user_id||""); const avatarHtml=av?`<img src="${escapeHtml(av)}" onerror="this.style.display='none'">`:escapeHtml(getAvatarInitial(name)); const authorBadge=isAuthor?`<span class="cmtAuthorBadge">Author</span>`:""; let ownerCircle=""; if(!isAuthor && isOwnerLiked && postOwnerId){ const op=getProfile(postOwnerId); const on=cleanName(op.username)||"Owner"; const oa=op.avatar_url?`<img src="${escapeHtml(op.avatar_url)}" onerror="this.style.display='none'">`:escapeHtml(getAvatarInitial(on)); ownerCircle=`<span class="cmtOwnerCircle" title="${escapeHtml(on)} liked this">${oa}</span>`; } return `<div class="cmtRow ${isReply?"cmtReplyRow":""}" data-comment-id="${escapeHtml(c.id)}" data-user-id="${uid}"><div class="cmtAvatar cmtGoProfile" data-go-profile="${uid}" data-go-name="${escapeHtml(name)}">${avatarHtml}</div><div class="cmtContent"><div class="cmtTop"><b class="cmtUser cmtGoProfile" data-go-profile="${uid}" data-go-name="${escapeHtml(name)}">${escapeHtml(name)}</b>${authorBadge}${ownerCircle}<span class="cmtTime">${timeAgo(c.created_at)}</span></div>${c.text?`<div class="cmtText">${escapeHtml(c.text||"")}</div>`:""}${mediaHtml(c)}<div class="cmtMeta"><span class="cmtReplyBtn" data-reply="${escapeHtml(c.id)}">Reply</span></div></div><button class="cmtLike ${liked?"liked":""}" data-like="${escapeHtml(c.id)}">${liked?ICON_HEART_FILLED:ICON_HEART}<span class="cmtLikeCount">${count>0?count:""}</span></button></div>`; } const orphan=childs.filter(ch=>!parents.some(p=>String(p.id)===String(ch.parent_id))); const allParents=[...parents,...orphan]; list.innerHTML=allParents.map(p=>{ const reps=childs.filter(ch=>String(ch.parent_id)===String(p.id)); let html=oneRow(p,false); if(reps.length){ html+=`<div class="cmtViewReplies" data-view-replies="${escapeHtml(p.id)}" data-reply-count="${reps.length}">— View ${reps.length} more repl${reps.length>1?"ies":"y"}</div><div class="cmtReplyBox" id="replies-${escapeHtml(p.id)}" style="display:none">${reps.map(r=>oneRow(r,true)).join("")}</div>`; } return `<div class="cmtThread">${html}</div>`; }).join(""); list.querySelectorAll("[data-view-replies]").forEach(btn=>{ btn.addEventListener("click",(e)=>{ e.stopPropagation(); const box=document.getElementById("replies-"+btn.dataset.viewReplies); if(!box) return; const n=Number(btn.dataset.replyCount||0); const isOpen=box.style.display!=="none"; box.style.display=isOpen?"none":"block"; btn.textContent=isOpen?`— View ${n} more repl${n>1?"ies":"y"}`:`— Hide ${n} repl${n>1?"ies":"y"}`; }); }); list.querySelectorAll("[data-video-wrap]").forEach(wrap=>{ wrap.addEventListener("click",(e)=>{ e.stopPropagation(); const v=wrap.querySelector("[data-cmt-video]"); if(!v) return; const muteBtn=wrap.querySelector("[data-mute-btn]"); if(e.target.closest("[data-mute-btn]")){ v.muted=!v.muted; muteBtn.innerHTML=v.muted?ICON_SOUND_OFF:ICON_SOUND_ON; return; } if(v.paused){ document.querySelectorAll("[data-cmt-video]").forEach(o=>{ if(o!==v){ o.pause(); o.closest("[data-video-wrap]")?.querySelector("[data-play-icon]")?.classList.remove("hidden"); } }); v.play(); wrap.querySelector("[data-play-icon]")?.classList.add("hidden"); } else { v.pause(); wrap.querySelector("[data-play-icon]")?.classList.remove("hidden"); } }); }); list.querySelectorAll("[data-photo-view]").forEach(img=>{ img.addEventListener("click",(e)=>{ e.stopPropagation(); openMediaViewer(img.dataset.mediaUrl,"photo",img.dataset.mediaText); }); }); }
  function goToProfile(userId,userName){ if(!userId) return; closeCommentModal(); const me=window.ME_ID; if(String(userId)===String(me)) location.href='./profile.html'; else location.href='./profile.html?user_id='+encodeURIComponent(userId)+'&username='+encodeURIComponent(userName||''); }
  function toggleCommentLike(commentId,btn){ if(!commentId||!btn) return; if(btn.dataset.busy==="1") return; btn.dataset.busy="1"; const liked=btn.classList.contains("liked"); const willLike=!liked; const prevCount=Number(window.FEED_COMMENT_COUNTS?.[commentId]||0); const newCount=willLike?prevCount+1:Math.max(0,prevCount-1); btn.classList.toggle("liked",willLike); btn.innerHTML=(willLike?ICON_HEART_FILLED:ICON_HEART)+`<span class="cmtLikeCount">${newCount>0?newCount:""}</span>`; window.FEED_COMMENT_COUNTS=window.FEED_COMMENT_COUNTS||{}; window.FEED_COMMENT_COUNTS[commentId]=newCount; window.FEED_COMMENT_LIKES=window.FEED_COMMENT_LIKES||new Set(); if(willLike) window.FEED_COMMENT_LIKES.add(String(commentId)); else window.FEED_COMMENT_LIKES.delete(String(commentId)); queueCommentLikeSave(commentId,willLike,btn,liked,prevCount).finally(()=>{ btn.dataset.busy="0"; }); }
  const pendingLikeSaves=new Map();
  function queueCommentLikeSave(commentId,willLike,btn,prevLiked,prevCount){ const prev=pendingLikeSaves.get(commentId)||Promise.resolve(); const next=prev.catch(()=>{}).then(async()=>{ const s=getSupa(); const userId=await getUserId(); if(!s||!userId) throw new Error("Login first"); if(willLike){ const {error}=await s.from(TABLE_LIKES).upsert({comment_id:commentId,user_id:userId},{onConflict:"comment_id,user_id",ignoreDuplicates:true}); if(error) throw error; } else { const {error}=await s.from(TABLE_LIKES).delete().eq("comment_id",commentId).eq("user_id",userId); if(error) throw error; } }).catch((e)=>{ btn.classList.toggle("liked",prevLiked); btn.innerHTML=(prevLiked?ICON_HEART_FILLED:ICON_HEART)+`<span class="cmtLikeCount">${prevCount>0?prevCount:""}</span>`; window.FEED_COMMENT_COUNTS[commentId]=prevCount; if(prevLiked) window.FEED_COMMENT_LIKES.add(String(commentId)); else window.FEED_COMMENT_LIKES.delete(String(commentId)); alert("Like Aagala da: "+(e.message||"RLS Check Pannu da")); }); pendingLikeSaves.set(commentId,next); return next; }
  async function syncCommentLikes(){ const s=getSupa(); if(!s||!commentsCache.length) return; const userId=await getUserId().catch(()=>null); try{ const ids=commentsCache.map((c)=>String(c.id)); let all=[]; let from=0; while(true){ const {data,error}=await s.from(TABLE_LIKES).select("comment_id,user_id").in("comment_id",ids).range(from,from+999); if(error) throw error; const rows=data||[]; all=all.concat(rows); if(rows.length<1000) break; from+=1000; } const counts={}; const liked=new Set(); const ownerLiked=new Set(); ids.forEach((id)=>counts[id]=0); all.forEach((r)=>{ const id=String(r.comment_id); counts[id]=(counts[id]||0)+1; if(userId && String(r.user_id)===String(userId)) liked.add(id); if(postOwnerId && String(r.user_id)===String(postOwnerId)) ownerLiked.add(id); }); window.FEED_COMMENT_COUNTS=counts; window.FEED_COMMENT_LIKES=liked; ownerLikedIds=ownerLiked; renderComments(); }catch(e){} }
  async function addComment(){
    if(isSending) return;
    const inp=getInput(); inputEl=inp;
    const text=inp?.value?.trim()||"";
    if(!text && !selectedMediaFile && !selectedStickerURL) return;
    if(text.length>500){ alert("Comment 500 letter ku ulla podu da"); return; }
    if(Date.now()-(window.__pixoroLastCmtTime||0)<800 && !editingCommentId){ return; }
    const low=text.toLowerCase(); if(BAD_WORDS.some(w=>low.includes(w))){ alert("Idha use panna mudiyaathu da"); return; }
    window.__pixoroLastCmtTime=Date.now();
    const modal=getCommentModal(); const postIdRaw=modal?.dataset?.postId || openPostId || "";
    if(!postIdRaw){ alert("Post ID kedaikala da"); return; }
    openPostId=String(postIdRaw);
    const s=getSupa(); const userId=await getUserId(); if(!s||!userId){ alert("Please login first"); return; }
    ensureMyProfile().catch(()=>{}); fetchProfiles([userId]).catch(()=>{});
    let parentId=null; let saveText=text;
    if(replyTo){ parentId=String(replyTo.id); if(text && !text.startsWith("@")){ const rName=cleanName(getProfile(replyTo.user_id).username)||"user"; saveText="@"+rName+" "+text; } }
    if(editingCommentId){
      const editId = editingCommentId; editingCommentId = null;
      if(inp) inp.value=""; setReplyTo(null); updateSendState();
      const idx=commentsCache.findIndex(c=>String(c.id)===String(editId));
      if(idx>=0){ commentsCache[idx].text=saveText; setCacheForPost(postIdRaw, commentsCache); saveLocal(postIdRaw); renderComments(); }
      s.from(TABLE).update({text:saveText}).eq("id",editId).eq("user_id",userId).then(({error})=>{ if(error){ alert("Edit Aagala da"); loadComments(postIdRaw); } });
      return;
    }
    const tempId="temp-"+Date.now(); const temp={id:tempId,post_id:String(postIdRaw),user_id:userId,parent_id:parentId,text:saveText,media_url:selectedMediaURL||"",media_type:selectedMediaType||"",media_duration:selectedMediaDuration,created_at:new Date().toISOString()};
    commentsCache.push(temp); setCacheForPost(postIdRaw, commentsCache); saveLocal(postIdRaw); renderComments(); syncFeedCommentCount(postIdRaw); if(inp) inp.value=""; setReplyTo(null);
    const mediaFile=selectedMediaFile, mediaType=selectedMediaType, mediaDur=selectedMediaDuration, stickerURL=selectedStickerURL;
    clearMedia(); updateSendState(); isSending=true;
    try{
      const baseObj={ user_id:userId, text:saveText }; if(parentId) baseObj.parent_id=parentId; if(stickerURL && !mediaFile){ baseObj.media_url=stickerURL; baseObj.media_type="photo"; baseObj.media_duration=0; }
      let {data,error}=await s.from(TABLE).insert({...baseObj, post_id: dbPostId(postIdRaw)}).select("id,post_id,user_id,parent_id,text,media_url,media_type,media_duration,created_at").single();
      if(error && String(error.message||"").toLowerCase().includes("invalid input")){
        const r2=await s.from(TABLE).insert({...baseObj, post_id: String(postIdRaw)}).select("id,post_id,user_id,parent_id,text,media_url,media_type,media_duration,created_at").single(); data=r2.data; error=r2.error;
      }
      if(error) throw error;
      const idx=commentsCache.findIndex((c)=>String(c.id)===tempId); if(idx>=0&&data) commentsCache[idx]=data;
      setCacheForPost(postIdRaw, commentsCache); saveLocal(postIdRaw); renderComments(); syncFeedCommentCount(postIdRaw);
      bumpPostCommentCount(String(postIdRaw), 1).catch(()=>{});
      if(mediaFile){
        selectedMediaFile=mediaFile; selectedMediaType=mediaType; selectedMediaDuration=mediaDur;
        try{
          const media=await uploadMedia(userId);
          if(media && data){
            const {data:updated, error:uerr}=await s.from(TABLE).update({media_url:media.url, media_type:media.type, media_duration:media.duration}).eq("id", data.id).select("id,post_id,user_id,parent_id,text,media_url,media_type,media_duration,created_at").single();
            if(!uerr && updated){ const i2=commentsCache.findIndex(c=>String(c.id)===String(data.id)); if(i2>=0) commentsCache[i2]=updated; setCacheForPost(postIdRaw, commentsCache); saveLocal(postIdRaw); renderComments(); }
          }
        }catch(uerr){ alert("Comment Saved da - Media Upload Aagala da"); }
        selectedMediaFile=null; selectedStickerURL=null;
      }
    }catch(e){ commentsCache=commentsCache.filter(c=>String(c.id)!==tempId); setCacheForPost(postIdRaw, commentsCache); saveLocal(postIdRaw); renderComments(); syncFeedCommentCount(postIdRaw); alert("Save Aagala da: "+(e.message||"Check Supabase RLS da")); } finally{ isSending=false; selectedMediaFile=null; selectedStickerURL=null; }
  }
  async function deleteComment(commentId){
    if(!commentId) return; const comment=commentsCache.find(c=>String(c.id)===String(commentId)); if(!comment) return; if(!confirm("Delete this comment?")) return;
    const postId=String(getPostId()||openPostId||""); const backup={...comment}; const backupIdx=commentsCache.findIndex(c=>String(c.id)===String(commentId));
    pendingDeletedIds.add(String(commentId));
    commentsCache=commentsCache.filter(c=>String(c.id)!==String(commentId)); setCacheForPost(postId, commentsCache); saveLocal(postId); renderComments(); syncFeedCommentCount(postId); closeCommentOptions();
    const s=getSupa(); const userId=await getUserId();
    try{
      await s.from(TABLE).delete().eq("parent_id", commentId);
      const {error}=await s.from(TABLE).delete().eq("id",commentId).eq("user_id",userId);
      if(error) throw error;
      await s.from(TABLE_LIKES).delete().eq("comment_id", commentId);
      bumpPostCommentCount(postId, -1).catch(()=>{});
    }catch(e){
      pendingDeletedIds.delete(String(commentId));
      commentsCache.splice(backupIdx>=0?backupIdx:0,0,backup); setCacheForPost(postId, commentsCache); saveLocal(postId); renderComments(); syncFeedCommentCount(postId);
      alert("Delete Aagala da: "+(e.message||"")); return;
    }
    let toast=document.getElementById("cmtUndoToast"); if(!toast){ toast=document.createElement("div"); toast.id="cmtUndoToast"; toast.className="cmtUndoToast"; document.getElementById("commentSheet")?.appendChild(toast); }
    toast.innerHTML=`Comment deleted <button id="cmtUndoBtn">Undo</button>`; toast.style.display="flex";
    clearTimeout(undoTimer);
    document.getElementById("cmtUndoBtn").onclick=async()=>{
      clearTimeout(undoTimer); toast.style.display="none";
      pendingDeletedIds.delete(String(commentId));
      commentsCache.splice(backupIdx>=0?backupIdx:0,0,backup); setCacheForPost(postId, commentsCache); saveLocal(postId); renderComments(); syncFeedCommentCount(postId);
      try{
        const {error}=await s.from(TABLE).insert({id:backup.id, post_id:backup.post_id, user_id:backup.user_id, parent_id:backup.parent_id, text:backup.text, media_url:backup.media_url, media_type:backup.media_type, media_duration:backup.media_duration, created_at:backup.created_at});
        if(error) throw error; bumpPostCommentCount(postId, 1).catch(()=>{});
      }catch(e){ alert("Undo Aagala da"); }
    };
    undoTimer=setTimeout(()=>{ toast.style.display="none"; pendingDeletedIds.delete(String(commentId)); },5000);
  }
  function openCommentModal(postId){ postId=String(postId); openPostId=postId; window.PIXORO_OPEN_POST_ID=postId; const modal=getCommentModal(); if(!modal) return; modal.dataset.postId=postId; modal.style.display="flex"; document.body.style.overflow="hidden"; const headerName=document.getElementById("cmtHeaderName"); if(headerName){ const name=getPostUsername(postId); headerName.textContent=name?"Comments - "+name:"Comments"; } postOwnerId=null; ownerLikedIds=new Set(); commentsCache=getCacheForPost(postId).filter(c=>!pendingDeletedIds.has(String(c.id))); if(!commentsCache.length) commentsCache=loadLocal(postId).filter(c=>!pendingDeletedIds.has(String(c.id))); setCacheForPost(postId, commentsCache); renderComments(); loadComments(postId); loadPostOwner(postId); subscribeRealtime(postId); loadMyAvatar(); clearMedia(); renderPixoroRow(); closeStickerPanelOnly(); closeCmtMagicBox(); setTimeout(()=>focusInput(),350); }
  function closeCommentModal(){ openPostId=null; replyTo=null; editingCommentId=null; postOwnerId=null; ownerLikedIds=new Set(); const modal=getCommentModal(); if(modal) modal.style.display="none"; document.body.style.overflow=""; unsubscribeRealtime(); const inp=getInput(); if(inp) inp.value=""; setReplyTo(null); clearMedia(); updateSendState(); closeStickerPanelOnly(); closeCmtMagicBox(); }
  function openCommentOptions(commentId,userId){ currentCommentId=String(commentId); currentCommentUserId=String(userId||""); const modal=document.getElementById("cmtOptionModal"); const content=document.getElementById("cmtOptContent"); if(!modal||!content) return; const me=window.ME_ID; const isMine=me&&String(userId)===String(me); if(isMine){ content.innerHTML=`<button data-opt="delete" style="color:#fff;background:#000">Delete</button><button data-opt="share" style="color:#fff;background:#000">Share</button><button data-opt="edit" style="color:#fff;background:#000">Edit</button><button data-opt="cancel" style="color:#aaa;background:#000">Cancel</button>`; } else { content.innerHTML=`<button data-opt="block" style="color:#fff;background:#000">Block User</button><button data-opt="report" style="color:#fff;background:#000">Report</button><button data-opt="share" style="color:#fff;background:#000">Share</button><button data-opt="cancel" style="color:#aaa;background:#000">Cancel</button>`; } modal.style.display="flex"; }
  function closeCommentOptions(){ const modal=document.getElementById("cmtOptionModal"); if(modal) modal.style.display="none"; currentCommentId=null; currentCommentUserId=null; }
  async function handleOption(opt){ if(!currentCommentId) return; const comment=commentsCache.find((c)=>String(c.id)===String(currentCommentId)); if(opt==="cancel"){ closeCommentOptions(); return; } if(opt==="delete"){ await deleteComment(currentCommentId); return; } if(opt==="edit"){ closeCommentOptions(); if(!comment) return; editingCommentId=String(currentCommentId); const inp=document.getElementById("commentInput"); if(inp){ inp.value=comment.text||""; inp.focus(); } return; } if(opt==="share"){ const text=comment?.text||""; const url=location.origin+location.pathname+"#comment-"+currentCommentId; try{ if(navigator.share) await navigator.share({title:"Pixoro Comment",text,url}); else if(navigator.clipboard) await navigator.clipboard.writeText(url); }catch(e){} closeCommentOptions(); return; } if(opt==="report"){ alert("Thanks. This comment was reported."); closeCommentOptions(); return; } if(opt==="block"){ if(currentCommentUserId){ blockedIds.add(String(currentCommentUserId)); localStorage.setItem("pixoro_blocked",JSON.stringify([...blockedIds])); } alert("User blocked da"); closeCommentOptions(); renderComments(); return; } }
  function bindHoldOption(){ const list=document.querySelector("#cmtList"); if(!list||list.dataset.holdBound) return; list.dataset.holdBound="1"; let startX=0,startY=0,moved=false; list.addEventListener("pointerdown",(e)=>{ if(e.target.closest("[data-like]")||e.target.closest("[data-reply]")||e.target.closest("[data-view-replies]")||e.target.closest("[data-go-profile]")||e.target.closest("[data-video-wrap]")||e.target.closest("[data-photo-view]")) return; const row=e.target.closest(".cmtRow"); if(!row) return; holdFired=false; moved=false; startX=e.clientX; startY=e.clientY; row.classList.add("cmtHolding"); clearTimeout(holdTimer); holdTimer=setTimeout(()=>{ if(moved) return; holdFired=true; row.classList.remove("cmtHolding"); try{ navigator.vibrate?.(50); }catch(err){} openCommentOptions(row.dataset.commentId,row.dataset.userId); },HOLD_MS); }); list.addEventListener("pointermove",(e)=>{ if(Math.abs(e.clientX-startX)>8||Math.abs(e.clientY-startY)>8){ moved=true; clearTimeout(holdTimer); document.querySelectorAll(".cmtHolding").forEach(r=>r.classList.remove("cmtHolding")); } },{passive:true}); ["pointerup","pointerleave","pointercancel","touchend","touchcancel"].forEach(ev=>{ list.addEventListener(ev,()=>{ clearTimeout(holdTimer); document.querySelectorAll(".cmtHolding").forEach(r=>r.classList.remove("cmtHolding")); }); }); list.addEventListener("click",(e)=>{ if(holdFired){ e.stopPropagation(); e.preventDefault(); holdFired=false; } },true); }
  function subscribeRealtime(postId){ const s=getSupa(); if(!s) return; unsubscribeRealtime(); try{ commentChannel=s.channel("pixoro-comments-"+keyPostId(postId)).on("postgres_changes",{event:"*",schema:"public",table:TABLE,filter:`post_id=eq.${dbPostId(postId)}`},async(payload)=>{ if(payload.eventType==="INSERT"){ const row=payload.new; if(pendingDeletedIds.has(String(row.id))) return; await fetchProfiles([row.user_id]); if(!commentsCache.some((c)=>String(c.id)===String(row.id))){ commentsCache.push(row); setCacheForPost(postId, commentsCache); saveLocal(postId); renderComments(); syncFeedCommentCount(postId); } } if(payload.eventType==="DELETE"){ commentsCache=commentsCache.filter((c)=>String(c.id)!==String(payload.old.id)); setCacheForPost(postId, commentsCache); saveLocal(postId); renderComments(); syncFeedCommentCount(postId); } if(payload.eventType==="UPDATE"){ const idx=commentsCache.findIndex((c)=>String(c.id)===String(payload.new.id)); if(idx>=0){ commentsCache[idx]=payload.new; setCacheForPost(postId, commentsCache); saveLocal(postId); renderComments(); } } }).subscribe(); likeChannel=s.channel("pixoro-comment-likes-"+keyPostId(postId)).on("postgres_changes",{event:"*",schema:"public",table:TABLE_LIKES},()=>{ syncCommentLikes(); }).subscribe(); }catch(e){} }
  function unsubscribeRealtime(){ try{ if(commentChannel) getSupa()?.removeChannel(commentChannel); }catch(e){} try{ if(likeChannel) getSupa()?.removeChannel(likeChannel); }catch(e){} commentChannel=null; likeChannel=null; }
  function layout(){ injectV102CSS(); const modal=getCommentModal(); if(!modal) return; if(modal.dataset.pixoroBuilt){ inputEl=getInput(); sendBtnEl=getSendBtn(); listEl=getList(); bindHoldOption(); updateSendState(); loadMyAvatar(); renderPixoroRow(); return; } modal.dataset.pixoroBuilt="1"; modal.innerHTML=`<div id="commentSheet"><div class="cmtHeader"><span id="cmtHeaderName">Comments</span><button id="cmtCloseBtn" style="position:absolute;right:12px;top:10px;background:none;border:none;color:#fff;font-size:22px;cursor:pointer">×</button></div><div id="cmtList" class="cmtList"></div><div class="cmtInputArea"><div id="replyTag" class="replyTag" style="display:none"><span id="replyTagName"></span><button id="replyTagCancel" style="background:none;border:none;color:#fff;cursor:pointer">×</button></div><div id="cmtVideoPreview"></div><div id="cmtMagicBox" style="display:none"><button data-magic="image" type="button"><span class="magicIconBox photo">${ICON_PHOTO}</span><span class="magicLabel">Photo</span><span class="magicArrow">›</span></button><button data-magic="video" type="button"><span class="magicIconBox video">${ICON_VIDEO}</span><span class="magicLabel">Video / Reels - 10 Sec</span><span class="magicArrow">›</span></button><button data-magic="sticker" type="button"><span class="magicIconBox sticker">${ICON_STICKER}</span><span class="magicLabel">Sticker</span><span class="magicArrow">›</span></button></div><div id="cmtPixoroRow"></div><div id="cmtStickerPanel" style="display:none"><div class="cmtStickerTop"><button id="cmtStickerBack" type="button">←</button><input id="cmtStickerSearch" placeholder="Search stickers..." /><button id="cmtStickerClose" type="button">×</button></div><div class="cmtStickerGrid" id="cmtStickerGrid"></div></div><div class="cmtBox"><div id="cmtMyAvatar">U</div><div class="cmtInputWrap"><input id="commentInput" type="text" placeholder="Join the conversation..." autocomplete="off" /><button class="cmtMagicBtn" id="cmtMagicBtn" type="button">${ICON_UP}</button><button class="sendBtn pixoro-c-send-arrow" id="cmtSendBtn" type="button" style="display:none">${ICON_SEND}</button></div><input id="cmtMediaInput" type="file" accept="image/*,video/*" style="display:none" /></div></div></div><div id="cmtOptionModal"><div id="cmtOptBox"><div id="cmtOptContent"></div></div></div>`; inputEl=getInput(); sendBtnEl=getSendBtn(); listEl=getList(); modal.querySelector("#cmtCloseBtn")?.addEventListener("click",closeCommentModal); modal.querySelector("#replyTagCancel")?.addEventListener("click",()=>setReplyTo(null)); modal.addEventListener("click",(e)=>{ if(e.target.closest("#cmtStickerPanel")||e.target.closest("#cmtMagicBox")) return; if(e.target===modal) closeCommentModal(); }); modal.querySelector("#cmtOptionModal")?.addEventListener("click",(e)=>{ if(e.target.id==="cmtOptionModal") closeCommentOptions(); }); modal.querySelector("#cmtMagicBtn")?.addEventListener("click",(e)=>{ e.preventDefault(); e.stopPropagation(); openCmtMagicBox(); }); modal.querySelector("#cmtMagicBox")?.addEventListener("click",(e)=>{ const b=e.target.closest("[data-magic]"); if(!b) return; e.preventDefault(); e.stopPropagation(); handleMagic(b.dataset.magic); }); bindStickerPanelEvents(modal.querySelector("#cmtStickerPanel")); modal.addEventListener("click",(e)=>{ const goBtn=e.target.closest("[data-go-profile]"); if(goBtn){ e.stopPropagation(); goToProfile(goBtn.dataset.goProfile,goBtn.dataset.goName); return; } const likeBtn=e.target.closest("[data-like]"); if(likeBtn){ e.stopPropagation(); toggleCommentLike(likeBtn.dataset.like,likeBtn); return; } const replyBtn=e.target.closest("[data-reply]"); if(replyBtn){ const c=commentsCache.find((x)=>String(x.id)===String(replyBtn.dataset.reply)); if(c) focusReply(c); return; } }); modal.querySelector("#cmtOptContent")?.addEventListener("click",(e)=>{ const b=e.target.closest("[data-opt]"); if(b) handleOption(b.dataset.opt); }); modal.querySelector("#cmtMediaInput")?.addEventListener("change",(e)=>{ handleMediaSelect(e.target.files[0]); }); bindHoldOption(); updateSendState(); loadMyAvatar(); renderPixoroRow(); }
  document.addEventListener("input",(e)=>{ if(e.target&&e.target.id==="commentInput") updateSendState(); });
  document.addEventListener("keydown",(e)=>{ if(e.target&&e.target.id==="commentInput"&&e.key==="Enter"){ e.preventDefault(); addComment(); } });
  document.addEventListener("click",(e)=>{ const btn=e.target.closest("#cmtSendBtn, #commentModal .sendBtn"); if(!btn) return; e.preventDefault(); e.stopPropagation(); addComment(); });
  document.addEventListener("touchend",(e)=>{ const btn=e.target.closest("#cmtSendBtn, #commentModal .sendBtn"); if(!btn) return; e.preventDefault(); addComment(); },{passive:false});
  function bindOpenButtons(){
    if(window.__pixoroBindV102) return; window.__pixoroBindV102=true;
    document.addEventListener("click",(e)=>{
      const btn=e.target.closest("[data-comment-btn], .comment-btn, .cmt-open, [data-open-comments], .commentBtn");
      if(!btn) return;
      if(btn.closest("#commentModal")) return;
      const postId=findPostIdFromBtn(btn);
      if(!postId) return;
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      openCommentModal(postId);
    }, true);
  }
  window.openCommentModal=openCommentModal; window.closeCommentModal=closeCommentModal; window.closeComment=closeCommentModal;
  window.openComments=openCommentModal; window.pixoroOpenComments=openCommentModal;
  window.openComment=openCommentModal;
  window.addComment=addComment; window.pixoroFocusReply=focusReply; window.pixoroSetReplyTo=setReplyTo;
  window.pixoroCloseComments=closeCommentModal; window.pixoroAddComment=addComment;
  window.pixoroGoToProfile=goToProfile; window.pixoroGetUserById=getUserById;
  window.pixoroOpenMediaViewer=openMediaViewer; window.pixoroCloseMediaViewer=closeMediaViewer;
  window.pixoroBumpPostCommentCount=bumpPostCommentCount;
  function startComments(){ layout(); bindOpenButtons(); }
  window.addEventListener("pixoro-feed-rendered",()=>{ setTimeout(layout,100); });
  window.addEventListener("pixoro-supa-ready",()=>{ setTimeout(layout,100); });
  window.addEventListener("pixoro:login",()=>{ setTimeout(layout,100); });
  window.addEventListener("pixoro:logout",()=>{ closeCommentModal(); });
  if(document.readyState==="loading"){ document.addEventListener("DOMContentLoaded",startComments,{once:true}); } else { startComments(); }
  console.log("PIXORO COMMENTS V102 READY - SMALL LIKE + OWNER CIRCLE + REPLY/LIKE FIX");
})();
