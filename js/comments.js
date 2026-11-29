/* =========================================
   PIXORO COMMENTS V86 FINAL CORRECT DA
   ✅ V86 - GIPHY API CONNECT DA - Key: JJ3T... da
   ✅ V86 - SEND ⏫ REMOVE DA - GRADIENT PAPER PLANE DA
   ✅ V86 - MELLA ROW CHINNA DA - 24px da - Scroll Mudiyum da
   ✅ V86 - PHOTO / VIDEO / STICKER - Pixoro Colour Outline SVG da
   ✅ V86 - STICKER PANEL - Search + Stickers / GIFs / Emoji da
   ✅ V86 - B FLOW DA - GIPHY Sticker Thotta -> Preview Veliya -> Send Thotta Poidum da
   ========================================= */
(() => {
  "use strict";
  if (window.PIXORO_COMMENTS_V86) return;
  window.PIXORO_COMMENTS_V86 = true;
  window.PIXORO_COMMENTS_V85 = true;

  const TABLE = "comments";
  const TABLE_LIKES = "comment_likes";
  const BUCKET = "comment-media";
  let supa = null, commentChannel = null, likeChannel = null;
  let inputEl = null, sendBtnEl = null, listEl = null;
  let openPostId = null, replyTo = null, commentsCache = [];
  let currentCommentId = null, currentCommentUserId = null;
  let isSending = false;
  let profileMap = {};
  let holdTimer = null, holdFired = false, undoTimer = null;
  let hiddenIds = new Set(JSON.parse(localStorage.getItem("pixoro_hidden_cmt")||"[]"));
  let blockedIds = new Set(JSON.parse(localStorage.getItem("pixoro_blocked")||"[]"));
  let selectedMediaFile = null, selectedMediaType = null, selectedMediaURL = null, selectedMediaDuration = 0;
  let selectedStickerURL = null;

  // ✅ V86 - GIPHY KEY DA
  const GIPHY_KEY = "JJ3TmefJhVx2mzFhk07L8rLUGgS5khf8";
  let giphyCache = {};
  let giphyTab = "stickers";

  const BAD_WORDS = ["poriki","loosu","kena","number kudu","photo anuppu","call pannu"];
  const HOLD_MS = 400;
  const MAX_VIDEO_SEC = 10;
  const MAX_VIDEO_MB = 5;

  const ICON_HEART = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>';
  const ICON_HEART_FILLED = '<svg width="20" height="20" viewBox="0 0 24 24" fill="#fff" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>';
  const ICON_SEND = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><defs><linearGradient id="pixSendGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#feda75"/><stop offset=".35" stop-color="#fa7e1e"/><stop offset=".65" stop-color="#d62976"/><stop offset="1" stop-color="#962fbf"/></linearGradient></defs><circle cx="12" cy="12" r="10" fill="url(#pixSendGrad)"/><path d="M7.5 12.2L17.5 7.5l-2.2 9.5-3.2-3.5-4.6 1.5 1.5-3.5z" fill="#fff"/><path d="M12.1 13.5L17.5 7.5" stroke="#d62976" stroke-width="1.2" stroke-linecap="round"/></svg>';
  const ICON_PLAY = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M10 8l6 4-6 4V8z" fill="#fff" stroke="none"/></svg>';
  const ICON_SOUND_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  const ICON_SOUND_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
  const ICON_PHOTO = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#00c6ff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-3.5-3.5L12 17"/></svg>';
  const ICON_VIDEO = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ff5e62" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="14" height="14" rx="4"/><path d="M16 10l6-3v10l-6-3"/><circle cx="7" cy="12" r="1.5" fill="#ff5e62" stroke="none"/></svg>';
  const ICON_STICKER_BOX = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ffd93d" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5A2.5 2.5 0 0 0 3.5 6v12A2.5 2.5 0 0 0 6 20.5h9.5L21 15V6a2.5 2.5 0 0 0-2.5-2.5H6z"/><path d="M15.5 20.5V15H21"/><circle cx="9" cy="10" r="1" fill="#ffd93d" stroke="none"/><circle cx="14" cy="10" r="1" fill="#ffd93d" stroke="none"/><path d="M8.5 13.5c.8 1.2 1.8 1.8 3.5 1.8s2.7-.6 3.5-1.8"/></svg>';
  const ICON_MAGIC = ICON_STICKER_BOX;
  const ICON_STICKER = ICON_STICKER_BOX;

  const PIXORO_EMOJI_ROW = ["❤️","🙌","🔥","👏","😢","😍","😮","😂","🥰","🎉"];
  const PIXORO_EMOJIS = ["❤️","🔥","😂","😍","👏","🎉","💯","✨","🌹","🐻","☀️","🙏","💐","🎂","😘","🥰"];

  function injectV86CSS(){
    if(document.getElementById("pixoro-v86-css")) return;
    const s=document.createElement("style");
    s.id="pixoro-v86-css";
    s.textContent=`
    #commentModal .cmtInputArea{display:flex !important;flex-direction:column !important;gap:0 !important;background:#000 !important;border-top:1px solid #222 !important;padding:8px 10px 10px !important;box-sizing:border-box !important}
    #commentModal #cmtVideoPreview{display:none !important;gap:8px !important;align-items:center !important;margin:0 0 10px 42px !important;position:relative !important;width:calc(100% - 42px) !important;box-sizing:border-box !important;background:#111 !important;border:1px solid #333 !important;border-radius:14px !important;padding:8px !important}
    #commentModal #cmtVideoPreview.show{display:flex !important}
    #commentModal #cmtVideoPreview img,#commentModal #cmtVideoPreview video{width:70px !important;height:90px !important;border-radius:10px !important;object-fit:cover !important;background:#000 !important;flex-shrink:0 !important}
    #commentModal #cmtVideoPreview::after{content:"Ready to send";color:#a8a8a8;font-size:12px;font-weight:600}
    #commentModal #cmtVideoCancel{position:absolute !important;top:-8px !important;right:-8px !important;width:24px !important;height:24px !important;border-radius:50% !important;background:#fff !important;color:#000 !important;border:none !important;font-size:14px !important;line-height:1 !important;cursor:pointer !important;display:flex !important;align-items:center !important;justify-content:center !important;z-index:5 !important}
    #commentModal #cmtVideoTimeLabel{font-size:11px;color:#fff;background:rgba(0,0,0,.6);padding:2px 6px;border-radius:8px}
    #commentModal .cmtBox{display:flex !important;align-items:center !important;gap:8px !important;width:100% !important;box-sizing:border-box !important;overflow:visible !important}
    #commentModal #cmtMyAvatar{width:32px !important;height:32px !important;min-width:32px;border-radius:50% !important;object-fit:cover;background:#222;border:1px solid #333;flex-shrink:0;display:flex;align-items:center;justify-content:center;color:#fff;font-size:14px;font-weight:700;overflow:hidden}
    #commentModal #cmtMyAvatar img{width:100%;height:100%;object-fit:cover}
    #commentModal #cmtPixoroRow{display:flex !important;gap:14px !important;align-items:center !important;padding:8px 12px 10px 12px !important;overflow-x:auto !important;overflow-y:hidden !important;background:#000 !important;scrollbar-width:none !important;scroll-snap-type:x mandatory !important;-webkit-overflow-scrolling:touch !important;max-width:100% !important;box-sizing:border-box !important}
    #commentModal #cmtPixoroRow::-webkit-scrollbar{display:none !important}
    #commentModal #cmtPixoroRow button{background:transparent !important;border:none !important;cursor:pointer !important;display:flex !important;align-items:center !important;justify-content:center !important;flex-shrink:0 !important;padding:0 !important;width:28px !important;height:28px !important;min-width:28px !important;scroll-snap-align:start !important}
    #commentModal #cmtPixoroRow button span{font-size:24px !important;line-height:1 !important}
    #commentModal .cmtInputWrap{position:relative !important;flex:1 !important;display:flex !important;align-items:center !important;background:transparent !important;border:1.2px solid #555 !important;border-radius:999px !important;overflow:hidden !important;min-width:0 !important;height:48px !important;box-sizing:border-box !important}
    #commentModal #commentInput{flex:1 !important;background:transparent !important;border:none !important;outline:none !important;color:#fff !important;padding:11px 92px 11px 18px !important;font-size:16px !important;min-width:0 !important;width:100% !important;box-sizing:border-box !important}
    #commentModal #commentInput::placeholder{color:#999}
    #commentModal #cmtGalleryBtn,#commentModal .cmtVideoBtn,#commentModal #cmtGallerySheet,#commentModal .cmtGalleryBox,#commentModal .cmtStickerBtn,#commentModal #cmtStickerBtn{display:none !important;visibility:hidden !important;width:0 !important;height:0 !important}
    #commentModal .cmtMagicBtn{position:absolute !important;right:52px !important;top:50% !important;transform:translateY(-50%) !important;width:30px !important;height:30px !important;display:flex !important;align-items:center !important;justify-content:center !important;background:transparent !important;border:none !important;cursor:pointer !important;padding:0 !important;z-index:2}
    #commentModal .cmtMagicBtn svg{width:26px !important;height:26px !important;fill:none !important;stroke:#ffd93d !important;stroke-width:1.7 !important}
    #commentModal #cmtSendBtn{position:absolute !important;right:6px !important;top:50% !important;transform:translateY(-50%) !important;width:34px !important;height:34px !important;min-width:34px !important;border-radius:50% !important;background:linear-gradient(135deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5) !important;border:none !important;box-shadow:0 4px 14px rgba(214,41,118,.5) !important;display:none !important;align-items:center !important;justify-content:center !important;cursor:pointer !important;padding:0 !important;z-index:3}
    #commentModal #cmtSendBtn.show{display:flex !important}
    #commentModal #cmtSendBtn svg{width:20px !important;height:20px !important}
    #commentModal #cmtMagicBox{display:none !important;background:#111 !important;border:1px solid #222 !important;border-radius:20px !important;padding:6px !important;margin:0 0 10px 42px !important;width:calc(100% - 42px) !important;box-sizing:border-box !important;box-shadow:0 8px 30px rgba(0,0,0,.6) !important}
    #commentModal #cmtMagicBox.show{display:block !important}
    #commentModal #cmtMagicBox button{display:flex !important;align-items:center !important;gap:12px !important;width:100% !important;background:transparent !important;border:none !important;border-bottom:1px solid #1e1e1e !important;padding:12px 8px !important;cursor:pointer !important;text-align:left !important}
    #commentModal #cmtMagicBox button:last-child{border-bottom:none !important}
    #commentModal .magicIconBox{width:40px !important;height:40px !important;min-width:40px !important;border-radius:12px !important;display:flex !important;align-items:center !important;justify-content:center !important;flex-shrink:0 !important;background:#000 !important;border:1.5px solid transparent !important}
    #commentModal .magicIconBox.photo{border-color:#00c6ff !important;box-shadow:0 0 12px rgba(0,198,255,.35) !important}
    #commentModal .magicIconBox.video{border-color:#ff5e62 !important;box-shadow:0 0 12px rgba(255,94,98,.35) !important}
    #commentModal .magicIconBox.sticker{border-color:#ffd93d !important;box-shadow:0 0 12px rgba(255,217,61,.35) !important}
    #commentModal .magicIconBox svg{width:22px !important;height:22px !important;fill:none !important;stroke-width:1.7 !important}
    #commentModal .magicIconBox.photo svg{stroke:#00c6ff !important}
    #commentModal .magicIconBox.video svg{stroke:#ff5e62 !important}
    #commentModal .magicIconBox.sticker svg{stroke:#ffd93d !important}
    #commentModal .magicLabel{flex:1 !important;color:#fff !important;font-family:'Outfit',sans-serif !important;font-size:14px !important;font-weight:800 !important;letter-spacing:.2px !important}
    #commentModal .magicArrow{color:#777 !important;font-size:20px !important}
    #commentModal #cmtStickerPanel{display:none !important;background:#111 !important;border:1px solid #222 !important;border-radius:16px !important;padding:10px !important;margin:0 0 10px 42px !important;width:calc(100% - 42px) !important;box-sizing:border-box !important;max-height:320px !important;overflow-y:auto !important}
    #commentModal #cmtStickerPanel.show{display:block !important}
    #commentModal .cmtStickerTop{display:flex !important;gap:8px !important;margin-bottom:10px !important}
    #commentModal .cmtStickerTop input{flex:1 !important;background:#222 !important;border:none !important;border-radius:20px !important;padding:9px 12px !important;color:#fff !important;outline:none !important;font-size:13px !important;font-family:'Outfit',sans-serif !important}
    #commentModal .cmtStickerTop button{background:none !important;border:none !important;color:#fff !important;font-size:22px !important;cursor:pointer !important}
    #commentModal .cmtStickerTabs{display:flex !important;gap:8px !important;overflow-x:auto !important;margin-bottom:10px !important;padding-bottom:2px !important}
    #commentModal .cmtStickerTabs button{background:#222 !important;border:none !important;color:#fff !important;padding:6px 14px !important;border-radius:20px !important;font-size:12px !important;font-weight:700 !important;white-space:nowrap !important;cursor:pointer !important;flex-shrink:0 !important}
    #commentModal .cmtStickerTabs button.active{background:#fff !important;color:#000 !important}
    #commentModal .cmtStickerGrid{display:grid !important;grid-template-columns:repeat(4,1fr) !important;gap:8px !important}
    #commentModal .cmtStickerImg{width:100% !important;aspect-ratio:1 !important;object-fit:cover !important;border-radius:12px !important;background:#222 !important;cursor:pointer}
    #commentModal .cmtStickerEmoji{font-size:28px !important;text-align:center !important;padding:8px !important;background:#1a1a1a !important;border-radius:12px !important;cursor:pointer;display:flex;align-items:center;justify-content:center}
    #commentModal #cmtStickerSend{width:100% !important;margin-top:10px !important;background:linear-gradient(135deg,#feda75,#fa7e1e,#d62976,#962fbf) !important;color:#fff !important;border:none !important;border-radius:999px !important;padding:11px !important;font-family:'Outfit',sans-serif !important;font-size:14px !important;font-weight:800 !important;cursor:pointer !important}
    #commentModal #cmtStickerRow{display:none !important}
    #commentModal #replyTag{margin-left:42px}
    `;
    document.head.appendChild(s);
  }

  function getSupa(){ if(supa) return supa; supa = window.getSupa?.() || window.supa || window.supabaseClient || null; return supa; }
  async function getUserId(){ const s=getSupa(); if(!s) return window.ME_ID||null; try{ const {data}=await s.auth.getSession(); const id=data?.session?.user?.id||null; if(id) window.ME_ID=id; return id; }catch(e){ return window.ME_ID||null; } }
  function saveLocal(postId){ try{ if(postId) localStorage.setItem("pixoro_cmt_"+postId, JSON.stringify(commentsCache.filter(c=>String(c.post_id)===String(postId)))); }catch(e){} }
  function loadLocal(postId){ try{ return JSON.parse(localStorage.getItem("pixoro_cmt_"+postId)||"[]"); }catch(e){ return []; } }
  function cleanName(name){ let n = String(name || "").trim().replace(/^@+/,""); if(n.includes("@")) n = n.split("@")[0]; if(!n || n.toLowerCase()==="user") return ""; return n; }
  function cleanAvatar(p){ return p?.avatar_url || p?.photo_url || p?.pfp || p?.photo || p?.picture || ""; }
  function pickName(p){ return cleanName(p?.username || p?.name || p?.display_name || p?.full_name || p?.user_name || ""); }
  async function ensureMyProfile(){ const s=getSupa(); const userId=await getUserId(); if(!s||!userId) return; try{ const {data} = await s.from("profiles").select("id").eq("id", userId).maybeSingle(); if(data) return; const {data:u} = await s.auth.getUser(); const meta = u?.user?.user_metadata || {}; const fallback = cleanName(meta.username || meta.name || meta.display_name || meta.full_name || u?.user?.email?.split("@")[0]); if(!fallback) return; await s.from("profiles").insert({ id: userId, username: fallback, avatar_url: meta.avatar_url || meta.picture || "", email: u?.user?.email || "" }); }catch(e){} }
  async function fetchProfiles(userIds){ const s=getSupa(); if(!s) return profileMap; await ensureMyProfile(); const ids=[...new Set((userIds||[]).map(id=>String(id)).filter(Boolean))].filter(id=>!profileMap[id]); if(ids.length){ const {data, error}=await s.from("profiles").select("*").in("id", ids); (data||[]).forEach(p=>{ const nm = pickName(p); profileMap[String(p.id)]={ username: nm || "user", avatar_url: cleanAvatar(p) }; }); const missing = ids.filter(id=>!profileMap[id]); if(missing.length){ try{ const {data:u}=await s.auth.getUser(); if(u?.user?.id && missing.includes(String(u.user.id))){ const meta=u.user.user_metadata||{}; const fb = cleanName(meta.username || meta.name || meta.display_name || meta.full_name || u.user.email?.split("@")[0]); if(fb) profileMap[String(u.user.id)]={ username: fb, avatar_url: meta.avatar_url || meta.picture || "" }; } }catch(e){} } } return profileMap; }
  function getProfile(userId){ return profileMap[String(userId)] || { username:"user", avatar_url:"" }; }
  async function getUserById(userId){ await fetchProfiles([userId]); return getProfile(userId); }
  async function loadMyAvatar(){ const av=document.getElementById("cmtMyAvatar"); if(!av) return; const userId=await getUserId(); if(!userId){ av.innerHTML=""; av.style.display="none"; return; } const prof=await getUserById(userId); const name=cleanName(prof.username)||"U"; if(prof.avatar_url){ av.innerHTML=`<img src="${escapeHtml(prof.avatar_url)}" onerror="this.parentElement.textContent='${escapeHtml(name.charAt(0).toUpperCase())}'">`; } else { av.innerHTML=escapeHtml(name.charAt(0).toUpperCase()); } av.style.display="flex"; }
  function escapeHtml(str){ return String(str ?? "").replace(/[&<>"']/g,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  function timeAgo(ts){ if(!ts) return "now"; const t=new Date(ts).getTime(); if(!t) return "now"; const s=Math.floor((Date.now()-t)/1000); if(s<5) return "now"; if(s<60) return s+"s"; if(s<3600) return Math.floor(s/60)+"m"; if(s<86400) return Math.floor(s/3600)+"h"; if(s<604800) return Math.floor(s/86400)+"d"; return Math.floor(s/604800)+"w"; }
  function getAvatarInitial(name){ const n=cleanName(name)||"U"; return n.trim().charAt(0).toUpperCase()||"U"; }
  function getCommentModal(){ return document.getElementById("commentModal"); }
  function getInput(){ return document.querySelector("#commentModal #commentInput") || inputEl || document.querySelector("#commentModal input"); }
  function getSendBtn(){ return document.querySelector("#commentModal #cmtSendBtn, #commentModal .sendBtn"); }
  function getList(){ return document.querySelector("#commentModal #cmtList") || listEl; }
  function getPostId(){ const modal=getCommentModal(); return openPostId || modal?.dataset?.postId || window.PIXORO_OPEN_POST_ID || window.__pixoroLastCommentPostId || ""; }

  function openCmtMagicBox(){
    const box = document.getElementById("cmtMagicBox"); if(!box) return;
    const willShow = box.style.display === "none" || !box.classList.contains("show");
    box.style.display = willShow ? "block" : "none"; box.classList.toggle("show", willShow);
    if(!willShow) document.getElementById("cmtStickerPanel")?.classList.remove("show");
  }
  function closeCmtMagicBox(){ const box = document.getElementById("cmtMagicBox"); if(box){ box.style.display="none"; box.classList.remove("show"); } }
  function handleMagic(type){
    closeCmtMagicBox();
    if(type === "sticker"){ openCmtStickerPanel(); return; }
    const inp=document.getElementById("cmtMediaInput"); if(!inp) return; inp.value=""; inp.accept = type === "image" ? "image/*" : "video/*"; inp.click();
  }

  // ✅ V86 - GIPHY LOAD DA
  async function loadGiphyStickers(query="trending", type="stickers"){
    const cacheKey = type + ":" + (query || "trending");
    if(giphyCache[cacheKey]) return giphyCache[cacheKey];
    try{
      let url = "";
      if(!query || query === "trending"){
        url = `https://api.giphy.com/v1/${type}/trending?api_key=${GIPHY_KEY}&limit=24&rating=g`;
      } else {
        url = `https://api.giphy.com/v1/${type}/search?api_key=${GIPHY_KEY}&q=${encodeURIComponent(query)}&limit=24&rating=g`;
      }
      const res = await fetch(url);
      const data = await res.json();
      const list = (data.data || []).map(g => ({
        id: g.id, name: g.title || "sticker",
        img: g.images?.fixed_width_small?.url || g.images?.fixed_width?.url || g.images?.original?.url,
        big: g.images?.original?.url || g.images?.fixed_width?.url
      })).filter(s => s.img);
      giphyCache[cacheKey] = list;
      return list;
    }catch(e){ console.log("GIPHY FAIL:", e); return []; }
  }

  function openCmtStickerPanel(){
    let panel = document.getElementById("cmtStickerPanel");
    if(!panel){
      panel = document.createElement("div"); panel.id = "cmtStickerPanel";
      panel.innerHTML = `<div class="cmtStickerTop"><input id="cmtStickerSearch" placeholder="Search GIPHY stickers..." /><button id="cmtStickerClose" type="button">×</button></div><div class="cmtStickerTabs"><button data-tab="stickers" class="active" type="button">Stickers</button><button data-tab="gifs" type="button">GIFs</button><button data-tab="emoji" type="button">Emoji</button></div><div class="cmtStickerGrid" id="cmtStickerGrid"></div><button id="cmtStickerSend" type="button">Send</button>`;
      const area=document.querySelector("#commentModal .cmtInputArea"); const box=document.querySelector("#commentModal .cmtBox");
      if(area && box) area.insertBefore(panel, box); else area?.appendChild(panel);
      let searchTimer = null;
      panel.querySelector("#cmtStickerSearch").addEventListener("input", (e)=>{ clearTimeout(searchTimer); searchTimer = setTimeout(()=> renderStickers(e.target.value.trim()), 400); });
      panel.querySelector("#cmtStickerClose").onclick = ()=>{ panel.classList.remove("show"); panel.style.display="none"; };
      panel.querySelectorAll("[data-tab]").forEach(b=>{ b.onclick = ()=>{ panel.querySelectorAll("[data-tab]").forEach(x=>x.classList.remove("active")); b.classList.add("active"); giphyTab = b.dataset.tab; panel.querySelector("#cmtStickerSearch").value=""; renderStickers(""); }; });
      panel.querySelector("#cmtStickerSend").onclick = ()=>{ panel.classList.remove("show"); panel.style.display="none"; if(selectedMediaFile || selectedStickerURL) addComment(); };
    }
    const willShow = !panel.classList.contains("show");
    panel.classList.toggle("show", willShow); panel.style.display = willShow ? "block" : "none";
    if(willShow) renderStickers("");
  }

  async function renderStickers(search=""){
    const grid = document.getElementById("cmtStickerGrid"); if(!grid) return;
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:#888;padding:20px;font-size:13px">Loading stickers...</div>`;
    let list = [];
    if(giphyTab === "emoji"){
      list = PIXORO_EMOJIS.map(e => ({ name:e, isEmoji:true, img:e }));
    } else if(giphyTab === "gifs"){
      list = await loadGiphyStickers(search || "trending", "gifs");
    } else {
      list = await loadGiphyStickers(search || "trending", "stickers");
    }
    grid.innerHTML = "";
    if(!list.length){ grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:#888;padding:20px">No stickers found da - Vera word try pannu da</div>`; return; }
    list.forEach(s=>{
      if(s.isEmoji){
        const d=document.createElement("span"); d.textContent=s.img; d.className="cmtStickerEmoji";
        d.onclick = ()=>{ const inp=document.getElementById("commentInput"); if(inp){ inp.value += s.img + " "; inp.focus(); updateSendState(); } };
        grid.appendChild(d);
      } else {
        const d=document.createElement("img"); d.src=s.img; d.className="cmtStickerImg"; d.alt=s.name; d.loading="lazy";
        d.onerror=()=>{ d.style.display="none"; };
        d.onclick = ()=> selectStickerForPreview(s.big);
        grid.appendChild(d);
      }
    });
  }

  // ✅ V86 - GIPHY FIX DA - Fetch Panna CORS Varum da - Direct URL ah Save Pannu da
  function selectStickerForPreview(imgUrl){
    const panel = document.getElementById("cmtStickerPanel");
    if(panel){ panel.classList.remove("show"); panel.style.display="none"; }
    selectedStickerURL = imgUrl;
    selectedMediaFile = null; // ✅ GIPHY ku File Theva Illa da - URL Podhum da
    selectedMediaType = "photo";
    selectedMediaDuration = 0;
    if(selectedMediaURL && !selectedMediaURL.includes("giphy")) URL.revokeObjectURL(selectedMediaURL);
    selectedMediaURL = imgUrl;
    const prev=document.getElementById("cmtVideoPreview"); if(!prev) return; prev.style.display="flex"; prev.classList.add("show");
    prev.innerHTML=`<img src="${escapeHtml(imgUrl)}"><button id="cmtVideoCancel" type="button">×</button>`;
    document.getElementById("cmtVideoCancel").onclick=clearMedia; updateSendState(); focusInput();
  }

  function renderPixoroRow(){
    const row = document.getElementById("cmtPixoroRow"); if(!row) return; row.innerHTML = "";
    PIXORO_EMOJI_ROW.forEach(em=>{
      const b=document.createElement("button"); b.type="button"; b.innerHTML=`<span>${em}</span>`;
      b.onclick=()=>{ const inp=document.getElementById("commentInput"); if(inp){ inp.value += em + " "; inp.focus(); updateSendState(); } };
      row.appendChild(b);
    });
  }
  window.pixoroOpenStickerPanel = openCmtStickerPanel; window.pixoroOpenMagicBox = openCmtMagicBox;

  function syncFeedCommentCount(postId){ if(!postId) return; const count = commentsCache.filter(c=>String(c.post_id)===String(postId)).length; document.querySelectorAll(`[data-post-id="${postId}"]`).forEach(post=>{ const el = post.querySelector("[data-comment-count], .comment-count, .commentCount, .cmtCount"); if(el) el.textContent = count; }); const allPosts = document.querySelectorAll("article.post, .post"); allPosts.forEach(p=>{ if(String(p.dataset?.postId||"")===String(postId)){ const btn = p.querySelector("[data-comment-btn], .comment-btn, .cmt-open"); if(btn){ const s = btn.querySelector("span"); if(s && !isNaN(Number(s.textContent))) s.textContent = count; } } }); window.PIXORO_COMMENT_COUNTS = window.PIXORO_COMMENT_COUNTS || {}; window.PIXORO_COMMENT_COUNTS[postId] = count; }
  function updateSendState(){ const inp=getInput(); const btn=getSendBtn(); if(!inp||!btn) return; inputEl=inp; sendBtnEl=btn; const has=inp.value.trim().length>0 || !!selectedMediaFile || !!selectedStickerURL; btn.classList.toggle("show",has); btn.style.display=has?"flex":"none"; btn.style.pointerEvents=has?"auto":"none"; const box=document.querySelector("#commentModal .cmtBox"); if(box) box.classList.toggle("has-text",has); const area=document.querySelector("#commentModal .cmtInputArea"); if(area) area.classList.toggle("has-text",has); }
  function focusInput(){ const inp=getInput(); if(!inp) return; try{ inp.focus({preventScroll:true}); }catch(e){ inp.focus(); } }
  function setReplyTo(comment){ replyTo=comment||null; const tag=document.getElementById("replyTag"); const tagName=document.getElementById("replyTagName"); if(!tag) return; if(replyTo){ tag.style.display="flex"; if(tagName) tagName.textContent="Replying to "+(cleanName(getProfile(replyTo.user_id).username)||"user"); } else tag.style.display="none"; }
  function focusReply(comment){ setReplyTo(comment); focusInput(); }
  function getPostUsername(postId){ const post=document.querySelector(`article.post[data-post-id="${postId}"], .post[data-post-id="${postId}"]`); if(!post) return ""; const el=post.querySelector(".post-user, .pUser, .post-username, [data-username], .username"); return cleanName(el?.textContent?.trim()||"")||""; }
  function clearMedia(){ selectedMediaFile=null; selectedMediaType=null; selectedMediaDuration=0; selectedStickerURL=null; if(selectedMediaURL) { try{ URL.revokeObjectURL(selectedMediaURL); }catch(e){} } selectedMediaURL=null; const prev=document.getElementById("cmtVideoPreview"); if(prev){ prev.style.display="none"; prev.classList.remove("show"); prev.innerHTML=""; } const inp=document.getElementById("cmtMediaInput"); if(inp) inp.value=""; updateSendState(); }
  function getVideoDuration(file){ return new Promise((res)=>{ const v=document.createElement("video"); v.preload="metadata"; v.muted=true; v.playsInline=true; v.onloadedmetadata=()=>{ URL.revokeObjectURL(v.src); res(v.duration||0); }; v.onerror=()=>res(0); v.src=URL.createObjectURL(file); }); }
  async function compressPhoto(file){ return new Promise((res)=>{ const img=new Image(); img.onload=()=>{ const canvas=document.createElement("canvas"); canvas.width=480; canvas.height=640; const ctx=canvas.getContext("2d"); ctx.fillStyle="#000"; ctx.fillRect(0,0,480,640); const r=Math.max(480/img.width, 640/img.height); const w=img.width*r, h=img.height*r; ctx.drawImage(img, (480-w)/2, (640-h)/2, w, h); canvas.toBlob(b=>res(b||file), "image/jpeg", 0.7); }; img.onerror=()=>res(file); img.src=URL.createObjectURL(file); }); }
  async function uploadMedia(userId){ if(!selectedMediaFile && !selectedStickerURL) return null; const s=getSupa(); if(!s) throw new Error("Supabase connect aagala da"); if(selectedStickerURL && !selectedMediaFile){ return { url: selectedStickerURL, type: "photo", duration: 0 }; } let fileToUpload = selectedMediaFile; let ext = selectedMediaType==="video" ? "mp4" : "jpg"; if(selectedMediaType==="photo") fileToUpload = await compressPhoto(selectedMediaFile); const name = `${userId}/${Date.now()}.${ext}`; const {error} = await s.storage.from(BUCKET).upload(name, fileToUpload, {contentType: selectedMediaType==="video"?"video/mp4":"image/jpeg", upsert:true}); if(error){ const msg = String(error.message||"").toLowerCase(); if(msg.includes("bucket not found")) throw new Error("Bucket not found da - Supabase Storage la comment-media nu Bucket Create Pannu da"); if(msg.includes("row-level") || msg.includes("policy") || msg.includes("violates")) throw new Error("Storage Policy illa da - Supabase SQL la Policy Run Pannu da"); if(msg.includes("payload too large") || msg.includes("too large")) throw new Error("File romba perusu da - 5MB ku ulla podu da"); throw error; } const {data} = s.storage.from(BUCKET).getPublicUrl(name); if(!data?.publicUrl) throw new Error("Public URL kedaikala da - Bucket ah Public la Vei da"); return {url: data.publicUrl, type: selectedMediaType, duration: Math.round(selectedMediaDuration)}; }
  async function handleMediaSelect(file){ if(!file) return; const isVideo = file.type.startsWith("video/"); const isPhoto = file.type.startsWith("image/"); if(!isVideo && !isPhoto){ alert("Photo / Video mattum podu da"); return; } if(isVideo && file.size > MAX_VIDEO_MB*1024*1024){ alert("Video romba perusu da - 5MB ku ulla podu da"); return; } if(isPhoto && file.size > 8*1024*1024){ alert("Photo romba perusu da - 8MB ku ulla podu da"); return; } let dur = 0; if(isVideo){ dur = await getVideoDuration(file); if(dur > MAX_VIDEO_SEC){ alert("Video 10 sec ku mela irukku da - 10 sec ku ulla video podu da"); return; } if(dur === 0){ alert("Video open aagala da - Vera video podu da"); return; } } selectedMediaFile=file; selectedMediaType=isVideo?"video":"photo"; selectedMediaDuration=dur; selectedStickerURL=null; if(selectedMediaURL) URL.revokeObjectURL(selectedMediaURL); selectedMediaURL=URL.createObjectURL(file); const prev=document.getElementById("cmtVideoPreview"); if(!prev) return; document.getElementById("cmtStickerPanel")?.classList.remove("show"); document.getElementById("cmtStickerPanel").style.display="none"; prev.style.display="flex"; prev.classList.add("show"); if(isVideo) prev.innerHTML=`<video src="${selectedMediaURL}" muted playsinline></video><span id="cmtVideoTimeLabel">0:${String(Math.round(dur)).padStart(2,"0")}</span><button id="cmtVideoCancel" type="button">×</button>`; else prev.innerHTML=`<img src="${selectedMediaURL}"><button id="cmtVideoCancel" type="button">×</button>`; document.getElementById("cmtVideoCancel").onclick=clearMedia; updateSendState(); }
  function openMediaViewer(url, type, caption){ let viewer = document.getElementById("cmtMediaViewer"); if(!viewer){ viewer = document.createElement("div"); viewer.id = "cmtMediaViewer"; viewer.innerHTML = `<button id="cmtMediaClose" type="button">×</button><div id="cmtMediaSticker"><i></i> Pixoro • @pixoro</div><div id="cmtMediaHolder" style="position:relative"></div><div id="cmtMediaCaption"></div>`; document.body.appendChild(viewer); viewer.querySelector("#cmtMediaClose").onclick = closeMediaViewer; viewer.addEventListener("click", (e)=>{ if(e.target===viewer) closeMediaViewer(); }); } const holder = viewer.querySelector("#cmtMediaHolder"); holder.innerHTML = type==="video" ? `<video src="${escapeHtml(url)}" controls autoplay playsinline style="max-width:92vw;max-height:78vh;border-radius:16px"></video>` : `<img src="${escapeHtml(url)}" style="max-width:92vw;max-height:78vh;border-radius:16px">`; viewer.querySelector("#cmtMediaCaption").textContent = caption||""; viewer.classList.add("open"); viewer.style.display="flex"; document.body.style.overflow="hidden"; }
  function closeMediaViewer(){ const viewer = document.getElementById("cmtMediaViewer"); if(!viewer) return; viewer.classList.remove("open"); viewer.style.display="none"; viewer.querySelector("#cmtMediaHolder").innerHTML=""; document.body.style.overflow=""; }
  async function loadComments(postId){ const s=getSupa(); if(!s) return; try{ const local = loadLocal(postId); if(local.length){ commentsCache = local; await fetchProfiles(commentsCache.map(c=>c.user_id)); renderComments(); syncFeedCommentCount(postId); } }catch(e){} try{ const {data, error}=await s.from(TABLE).select("id,post_id,user_id,parent_id,text,media_url,media_type,media_duration,created_at").eq("post_id", postId).order("created_at", {ascending:true}); if(error) throw error; commentsCache=data||[]; saveLocal(postId); await fetchProfiles(commentsCache.map(c=>c.user_id)); renderComments(); syncFeedCommentCount(postId); syncCommentLikes(); }catch(e){ console.error("PIXORO COMMENTS LOAD:", e); } }
  function renderComments(){ const list=getList(); if(!list) return; listEl=list; const visible = commentsCache.filter(c=>!hiddenIds.has(String(c.id)) && !blockedIds.has(String(c.user_id))); if(!visible.length){ list.innerHTML='<div style="text-align:center;color:#777;padding:30px 10px;font-size:13px">No comments yet.<br>Be the first to comment.</div>'; return; } const parents = visible.filter(c=>!c.parent_id); const childs = visible.filter(c=>c.parent_id); function mediaHtml(c){ if(!c.media_url) return ""; if(c.media_type==="video" || c.media_url.match(/\.(mp4|webm|mov)(\?|$)/i)){ const d = c.media_duration ? `0:${String(Math.round(c.media_duration)).padStart(2,"0")}` : "0:10"; return `<div class="cmtVideoWrap" data-video-wrap data-media-url="${escapeHtml(c.media_url)}" data-media-type="video" data-media-text="${escapeHtml(c.text||"")}"><video class="cmtVideo" src="${escapeHtml(c.media_url)}" muted playsinline loop preload="none" data-cmt-video></video><div class="cmtVideoPlay" data-play-icon>${ICON_PLAY}</div><div class="cmtVideoTime">${d}</div><div class="cmtVideoMute" data-mute-btn>${ICON_SOUND_OFF}</div></div>`; } return `<img class="cmtPhoto" src="${escapeHtml(c.media_url)}" loading="lazy" data-photo-view data-media-url="${escapeHtml(c.media_url)}" data-media-text="${escapeHtml(c.text||"")}" onerror="this.style.display='none'">`; } function oneRow(c, isReply){ const prof=getProfile(c.user_id); const name=cleanName(prof.username)||"user"; const av=prof.avatar_url; const liked=(window.FEED_COMMENT_LIKES||new Set()).has(String(c.id)); const count=Number(window.FEED_COMMENT_COUNTS?.[c.id]||0); const uid=escapeHtml(c.user_id||""); const avatarHtml = av ? `<img src="${escapeHtml(av)}" onerror="this.style.display='none'">` : escapeHtml(getAvatarInitial(name)); return `<div class="cmtRow ${isReply?"cmtReplyRow":""}" data-comment-id="${escapeHtml(c.id)}" data-user-id="${uid}"><div class="cmtAvatar cmtGoProfile" data-go-profile="${uid}" data-go-name="${escapeHtml(name)}">${avatarHtml}</div><div class="cmtContent"><div class="cmtTop"><b class="cmtUser cmtGoProfile" data-go-profile="${uid}" data-go-name="${escapeHtml(name)}">${escapeHtml(name)}</b><span class="cmtTime">${timeAgo(c.created_at)}</span></div>${c.text?`<div class="cmtText">${escapeHtml(c.text||"")}</div>`:""}${mediaHtml(c)}<div class="cmtMeta"><span class="cmtReplyBtn" data-reply="${escapeHtml(c.id)}">Reply</span></div></div><button class="cmtLike ${liked?"liked":""}" data-like="${escapeHtml(c.id)}">${liked?ICON_HEART_FILLED:ICON_HEART}<span class="cmtLikeCount">${count>0?count:""}</span></button></div>`; } const orphan = childs.filter(ch=>!parents.some(p=>String(p.id)===String(ch.parent_id))); const allParents = [...parents, ...orphan]; list.innerHTML = allParents.map(p=>{ const reps = childs.filter(ch=>String(ch.parent_id)===String(p.id)); let html = oneRow(p, false); if(reps.length){ html += `<div class="cmtViewReplies" data-view-replies="${escapeHtml(p.id)}" data-reply-count="${reps.length}">— View ${reps.length} more repl${reps.length>1?"ies":"y"}</div><div class="cmtReplyBox" id="replies-${escapeHtml(p.id)}" style="display:none">${reps.map(r=>oneRow(r,true)).join("")}</div>`; } return `<div class="cmtThread">${html}</div>`; }).join(""); list.querySelectorAll("[data-view-replies]").forEach(btn=>{ btn.addEventListener("click", (e)=>{ e.stopPropagation(); const box = document.getElementById("replies-"+btn.dataset.viewReplies); if(!box) return; const n = Number(btn.dataset.replyCount||0); const isOpen = box.style.display!=="none"; box.style.display = isOpen?"none":"block"; btn.textContent = isOpen ? `— View ${n} more repl${n>1?"ies":"y"}` : `— Hide ${n} repl${n>1?"ies":"y"}`; }); }); list.querySelectorAll("[data-video-wrap]").forEach(wrap=>{ wrap.addEventListener("click", (e)=>{ e.stopPropagation(); const v = wrap.querySelector("[data-cmt-video]"); if(!v) return; const muteBtn = wrap.querySelector("[data-mute-btn]"); if(e.target.closest("[data-mute-btn]")){ v.muted=!v.muted; muteBtn.innerHTML = v.muted ? ICON_SOUND_OFF : ICON_SOUND_ON; return; } if(v.paused){ document.querySelectorAll("[data-cmt-video]").forEach(o=>{ if(o!==v){ o.pause(); o.closest("[data-video-wrap]")?.querySelector("[data-play-icon]")?.classList.remove("hidden"); } }); v.play(); wrap.querySelector("[data-play-icon]")?.classList.add("hidden"); } else { v.pause(); wrap.querySelector("[data-play-icon]")?.classList.remove("hidden"); } }); wrap.addEventListener("dblclick", (e)=>{ e.stopPropagation(); openMediaViewer(wrap.dataset.mediaUrl, "video", wrap.dataset.mediaText); }); }); list.querySelectorAll("[data-photo-view]").forEach(img=>{ img.addEventListener("click", (e)=>{ e.stopPropagation(); openMediaViewer(img.dataset.mediaUrl, "photo", img.dataset.mediaText); }); }); }
  function goToProfile(userId, userName){ if(!userId) return; closeCommentModal(); const me=window.ME_ID; if(String(userId)===String(me)) location.href='./profile.html'; else location.href='./profile.html?user_id='+encodeURIComponent(userId)+'&username='+encodeURIComponent(userName||''); }
  function toggleCommentLike(commentId, btn){ if(!commentId||!btn) return; const liked=btn.classList.contains("liked"); const willLike=!liked; const prevCount=Number(window.FEED_COMMENT_COUNTS?.[commentId]||0); const newCount=willLike?prevCount+1:Math.max(0,prevCount-1); btn.classList.toggle("liked", willLike); btn.innerHTML=(willLike?ICON_HEART_FILLED:ICON_HEART)+`<span class="cmtLikeCount">${newCount>0?newCount:""}</span>`; window.FEED_COMMENT_COUNTS=window.FEED_COMMENT_COUNTS||{}; window.FEED_COMMENT_COUNTS[commentId]=newCount; window.FEED_COMMENT_LIKES=window.FEED_COMMENT_LIKES||new Set(); if(willLike) window.FEED_COMMENT_LIKES.add(String(commentId)); else window.FEED_COMMENT_LIKES.delete(String(commentId)); queueCommentLikeSave(commentId, willLike, btn, liked, prevCount); }
  const pendingLikeSaves=new Map();
  function queueCommentLikeSave(commentId, willLike, btn, prevLiked, prevCount){ const prev=pendingLikeSaves.get(commentId)||Promise.resolve(); const next=prev.catch(()=>{}).then(async()=>{ const s=getSupa(); const userId=await getUserId(); if(!s||!userId) throw new Error("Login first"); if(willLike){ const {error}=await s.from(TABLE_LIKES).upsert({comment_id:commentId, user_id:userId},{onConflict:"comment_id,user_id", ignoreDuplicates:true}); if(error) throw error; } else { const {error}=await s.from(TABLE_LIKES).delete().eq("comment_id", commentId).eq("user_id", userId); if(error) throw error; } }).catch((e)=>{ console.error("LIKE SAVE:", e); btn.classList.toggle("liked", prevLiked); btn.innerHTML=(prevLiked?ICON_HEART_FILLED:ICON_HEART)+`<span class="cmtLikeCount">${prevCount>0?prevCount:""}</span>`; window.FEED_COMMENT_COUNTS[commentId]=prevCount; if(prevLiked) window.FEED_COMMENT_LIKES.add(String(commentId)); else window.FEED_COMMENT_LIKES.delete(String(commentId)); }); pendingLikeSaves.set(commentId, next); }
  async function syncCommentLikes(){ const s=getSupa(); const userId=await getUserId(); if(!s||!userId||!commentsCache.length) return; try{ const ids=commentsCache.map((c)=>String(c.id)); let all=[]; let from=0; while(true){ const {data, error}=await s.from(TABLE_LIKES).select("comment_id,user_id").in("comment_id", ids).range(from, from+999); if(error) throw error; const rows=data||[]; all=all.concat(rows); if(rows.length<1000) break; from+=1000; } const counts={}; const liked=new Set(); ids.forEach((id)=>counts[id]=0); all.forEach((r)=>{ const id=String(r.comment_id); counts[id]=(counts[id]||0)+1; if(String(r.user_id)===String(userId)) liked.add(id); }); window.FEED_COMMENT_COUNTS=counts; window.FEED_COMMENT_LIKES=liked; renderComments(); }catch(e){} }
  async function addComment(){ if(isSending) return; const inp=getInput(); inputEl=inp; const text=inp?.value?.trim()||""; if(!text && !selectedMediaFile && !selectedStickerURL) return; if(text.length > 500){ alert("Comment romba perusu da - 500 letter ku ulla podu da"); return; } if(Date.now() - (window.__pixoroLastCmtTime||0) < 5000){ alert("Konjam wait pannu da - 5 sec ku 1 comment tha da"); return; } const low = text.toLowerCase(); if(BAD_WORDS.some(w=>low.includes(w))){ alert("Idha use panna mudiyaathu da - Vera vaarthai podu da"); return; } window.__pixoroLastCmtTime = Date.now(); const postId=String(getPostId()||""); if(!postId){ alert("Post ID kedaikala da"); return; } openPostId=postId; window.PIXORO_OPEN_POST_ID=postId; const s=getSupa(); const userId=await getUserId(); if(!s||!userId){ alert("Please login first"); return; } await ensureMyProfile(); await fetchProfiles([userId]); let parentId = null; let saveText = text; if(replyTo){ const rawId = replyTo.id; parentId = isNaN(Number(rawId)) ? rawId : Number(rawId); if(text && !text.startsWith("@")){ const rName = cleanName(getProfile(replyTo.user_id).username)||"user"; saveText = "@"+rName+" "+text; } } const tempId="temp-"+Date.now(); const temp={id:tempId, post_id:postId, user_id:userId, parent_id:parentId, text:saveText, media_url: selectedMediaURL||"", media_type: selectedMediaType||"", media_duration: selectedMediaDuration, created_at:new Date().toISOString()}; commentsCache.push(temp); saveLocal(postId); renderComments(); syncFeedCommentCount(postId); if(inp) inp.value=""; setReplyTo(null); const mediaToUpload = (selectedMediaFile || selectedStickerURL) ? {file:selectedMediaFile, type:selectedMediaType, duration:selectedMediaDuration, sticker:selectedStickerURL} : null; clearMedia(); updateSendState(); isSending=true; try{ let media = null; if(mediaToUpload){ selectedMediaFile=mediaToUpload.file; selectedMediaType=mediaToUpload.type; selectedMediaDuration=mediaToUpload.duration; selectedStickerURL=mediaToUpload.sticker; try{ media = await uploadMedia(userId); }catch(uploadErr){ commentsCache=commentsCache.filter(c=>String(c.id)!==tempId); saveLocal(postId); renderComments(); syncFeedCommentCount(postId); alert(uploadErr.message||"Upload failed da"); return; } selectedMediaFile=null; selectedStickerURL=null; } const insertObj={ post_id:postId, user_id:userId, text:saveText }; if(parentId) insertObj.parent_id = parentId; if(media){ insertObj.media_url=media.url; insertObj.media_type=media.type; insertObj.media_duration=media.duration; } const {data, error}=await s.from(TABLE).insert(insertObj).select("id,post_id,user_id,parent_id,text,media_url,media_type,media_duration,created_at").single(); if(error) throw error; const idx=commentsCache.findIndex((c)=>String(c.id)===tempId); if(idx>=0 && data) commentsCache[idx]=data; saveLocal(postId); renderComments(); syncFeedCommentCount(postId); }catch(e){ console.error("PIXORO COMMENT ADD:", e); commentsCache=commentsCache.filter(c=>String(c.id)!==tempId); saveLocal(postId); renderComments(); syncFeedCommentCount(postId); alert("Failed: "+(e.message||"Check Supabase RLS / Bucket da")); }finally{ isSending=false; selectedMediaFile=null; selectedStickerURL=null; } }
  async function deleteComment(commentId){ if(!commentId) return; const comment = commentsCache.find(c=>String(c.id)===String(commentId)); if(!comment) return; if(!confirm("Delete this comment?")) return; const postId = String(getPostId()||openPostId||""); const backup = {...comment}; const backupIdx = commentsCache.findIndex(c=>String(c.id)===String(commentId)); commentsCache = commentsCache.filter(c=>String(c.id)!==String(commentId)); saveLocal(postId); renderComments(); syncFeedCommentCount(postId); closeCommentOptions(); let toast = document.getElementById("cmtUndoToast"); if(!toast){ toast = document.createElement("div"); toast.id = "cmtUndoToast"; toast.className = "cmtUndoToast"; document.getElementById("commentSheet")?.appendChild(toast); } toast.innerHTML = `Comment deleted <button id="cmtUndoBtn">Undo</button>`; toast.style.display = "flex"; document.getElementById("cmtUndoBtn").onclick = ()=>{ clearTimeout(undoTimer); toast.style.display="none"; commentsCache.splice(backupIdx>=0?backupIdx:0, 0, backup); saveLocal(postId); renderComments(); syncFeedCommentCount(postId); }; clearTimeout(undoTimer); undoTimer = setTimeout(async ()=>{ toast.style.display="none"; try{ const s=getSupa(); const userId=await getUserId(); const {error}=await s.from(TABLE).delete().eq("id", commentId).eq("user_id", userId); if(error) throw error; }catch(e){ console.error(e); } }, 5000); }
  function openCommentModal(postId){ openPostId=String(postId); window.PIXORO_OPEN_POST_ID=String(postId); window.__pixoroLastCommentPostId=String(postId); const modal=getCommentModal(); if(!modal) return; modal.dataset.postId=String(postId); modal.style.display="flex"; document.body.style.overflow="hidden"; const headerName=document.getElementById("cmtHeaderName"); if(headerName){ const name=getPostUsername(postId); headerName.textContent=name?"Comments - "+name:"Comments"; } commentsCache = loadLocal(postId); renderComments(); loadComments(postId); subscribeRealtime(postId); loadMyAvatar(); clearMedia(); renderPixoroRow(); document.getElementById("cmtStickerPanel")?.classList.remove("show"); closeCmtMagicBox(); setTimeout(()=>focusInput(), 350); }
  function closeCommentModal(){ openPostId=null; replyTo=null; const modal=getCommentModal(); if(modal) modal.style.display="none"; document.body.style.overflow=""; unsubscribeRealtime(); const inp=getInput(); if(inp) inp.value=""; setReplyTo(null); clearMedia(); updateSendState(); document.getElementById("cmtStickerPanel")?.classList.remove("show"); closeCmtMagicBox(); }
  function openCommentOptions(commentId, userId){ currentCommentId=String(commentId); currentCommentUserId=String(userId||""); const modal=document.getElementById("cmtOptionModal"); const content=document.getElementById("cmtOptContent"); if(!modal||!content) return; const me=window.ME_ID; const isMine=me && String(userId)===String(me); if(isMine){ content.innerHTML=`<button data-opt="delete" style="color:#fff;background:#000">Delete</button><button data-opt="share" style="color:#fff;background:#000">Share</button><button data-opt="edit" style="color:#fff;background:#000">Edit</button><button data-opt="cancel" style="color:#aaa;background:#000">Cancel</button>`; } else { content.innerHTML=`<button data-opt="block" style="color:#fff;background:#000">Block User</button><button data-opt="report" style="color:#fff;background:#000">Report</button><button data-opt="share" style="color:#fff;background:#000">Share</button><button data-opt="cancel" style="color:#aaa;background:#000">Cancel</button>`; } modal.style.display="flex"; }
  function closeCommentOptions(){ const modal=document.getElementById("cmtOptionModal"); if(modal) modal.style.display="none"; currentCommentId=null; currentCommentUserId=null; }
  async function handleOption(opt){ if(!currentCommentId) return; const comment=commentsCache.find((c)=>String(c.id)===String(currentCommentId)); if(opt==="cancel"){ closeCommentOptions(); return; } if(opt==="delete"){ await deleteComment(currentCommentId); return; } if(opt==="edit"){ closeCommentOptions(); if(!comment) return; const inp=document.getElementById("commentInput"); if(inp){ inp.value=comment.text||""; inp.focus(); } commentsCache=commentsCache.filter(c=>String(c.id)!==String(currentCommentId)); renderComments(); return; } if(opt==="share"){ const text=comment?.text||""; const url=location.origin+location.pathname+"#comment-"+currentCommentId; try{ if(navigator.share) await navigator.share({title:"Pixoro Comment", text, url}); else if(navigator.clipboard) await navigator.clipboard.writeText(url); }catch(e){} closeCommentOptions(); return; } if(opt==="report"){ alert("Thanks. This comment was reported."); closeCommentOptions(); return; } if(opt==="block"){ if(currentCommentUserId){ blockedIds.add(String(currentCommentUserId)); localStorage.setItem("pixoro_blocked", JSON.stringify([...blockedIds])); } alert("User blocked da"); closeCommentOptions(); renderComments(); return; } }
  function bindHoldOption(){ const list = document.querySelector("#cmtList"); if(!list || list.dataset.holdBound) return; list.dataset.holdBound = "1"; let startX = 0, startY = 0, moved = false; list.addEventListener("pointerdown", (e)=>{ if(e.target.closest("[data-like]") || e.target.closest("[data-reply]") || e.target.closest("[data-view-replies]") || e.target.closest("[data-go-profile]") || e.target.closest("[data-video-wrap]") || e.target.closest("[data-photo-view]")) return; const row = e.target.closest(".cmtRow"); if(!row) return; holdFired = false; moved = false; startX = e.clientX; startY = e.clientY; row.classList.add("cmtHolding"); clearTimeout(holdTimer); holdTimer = setTimeout(()=>{ if(moved) return; holdFired = true; row.classList.remove("cmtHolding"); try{ navigator.vibrate?.(50); }catch(err){} openCommentOptions(row.dataset.commentId, row.dataset.userId); }, HOLD_MS); }); list.addEventListener("pointermove", (e)=>{ if(Math.abs(e.clientX - startX) > 8 || Math.abs(e.clientY - startY) > 8){ moved = true; clearTimeout(holdTimer); document.querySelectorAll(".cmtHolding").forEach(r=>r.classList.remove("cmtHolding")); } }, {passive:true}); list.addEventListener("touchmove", ()=>{ moved = true; clearTimeout(holdTimer); document.querySelectorAll(".cmtHolding").forEach(r=>r.classList.remove("cmtHolding")); }, {passive:true}); ["pointerup","pointerleave","pointercancel","touchend","touchcancel"].forEach(ev=>{ list.addEventListener(ev, ()=>{ clearTimeout(holdTimer); document.querySelectorAll(".cmtHolding").forEach(r=>r.classList.remove("cmtHolding")); }); }); list.addEventListener("click", (e)=>{ if(holdFired){ e.stopPropagation(); e.preventDefault(); holdFired=false; } }, true); }
  function subscribeRealtime(postId){ const s=getSupa(); if(!s) return; unsubscribeRealtime(); try{ commentChannel=s.channel("pixoro-comments-"+postId).on("postgres_changes",{event:"*", schema:"public", table:TABLE, filter:`post_id=eq.${postId}`}, async (payload)=>{ if(payload.eventType==="INSERT"){ const row=payload.new; await fetchProfiles([row.user_id]); if(!commentsCache.some((c)=>String(c.id)===String(row.id))){ commentsCache.push(row); saveLocal(postId); renderComments(); syncFeedCommentCount(postId); } } if(payload.eventType==="DELETE"){ commentsCache=commentsCache.filter((c)=>String(c.id)!==String(payload.old.id)); saveLocal(postId); renderComments(); syncFeedCommentCount(postId); } if(payload.eventType==="UPDATE"){ const idx=commentsCache.findIndex((c)=>String(c.id)===String(payload.new.id)); if(idx>=0){ commentsCache[idx]=payload.new; saveLocal(postId); renderComments(); } } }).subscribe(); likeChannel=s.channel("pixoro-comment-likes-"+postId).on("postgres_changes",{event:"*", schema:"public", table:TABLE_LIKES},()=>{ syncCommentLikes(); }).subscribe(); }catch(e){ console.error("PIXORO COMMENT REALTIME:", e); } }
  function unsubscribeRealtime(){ try{ if(commentChannel) getSupa()?.removeChannel(commentChannel); }catch(e){} try{ if(likeChannel) getSupa()?.removeChannel(likeChannel); }catch(e){} commentChannel=null; likeChannel=null; }
  function layout(){
    injectV86CSS();
    const modal=getCommentModal(); if(!modal) return;
    if(modal.dataset.pixoroBuilt){ inputEl=getInput(); sendBtnEl=getSendBtn(); listEl=getList(); bindHoldOption(); updateSendState(); loadMyAvatar(); renderPixoroRow(); return; }
    modal.dataset.pixoroBuilt="1";
    modal.innerHTML=`
      <div id="commentSheet">
        <div class="cmtHeader"><span id="cmtHeaderName">Comments</span><button id="cmtCloseBtn" style="position:absolute;right:12px;top:10px;background:none;border:none;color:#fff;font-size:22px;cursor:pointer">×</button></div>
        <div id="cmtList" class="cmtList"></div>
        <div class="cmtInputArea">
          <div id="replyTag" class="replyTag" style="display:none"><span id="replyTagName"></span><button id="replyTagCancel" style="background:none;border:none;color:#fff;cursor:pointer">×</button></div>
          <div id="cmtVideoPreview"></div>
          <div id="cmtMagicBox" style="display:none">
            <button data-magic="image" type="button"><span class="magicIconBox photo">${ICON_PHOTO}</span><span class="magicLabel">Photo</span><span class="magicArrow">›</span></button>
            <button data-magic="video" type="button"><span class="magicIconBox video">${ICON_VIDEO}</span><span class="magicLabel">Video / Reels - 10 Sec</span><span class="magicArrow">›</span></button>
            <button data-magic="sticker" type="button"><span class="magicIconBox sticker">${ICON_STICKER}</span><span class="magicLabel">Sticker</span><span class="magicArrow">›</span></button>
          </div>
          <div id="cmtPixoroRow"></div>
          <div id="cmtStickerPanel" style="display:none"><div class="cmtStickerTop"><input id="cmtStickerSearch" placeholder="Search GIPHY stickers..." /><button id="cmtStickerClose" type="button">×</button></div><div class="cmtStickerTabs"><button data-tab="stickers" class="active" type="button">Stickers</button><button data-tab="gifs" type="button">GIFs</button><button data-tab="emoji" type="button">Emoji</button></div><div class="cmtStickerGrid" id="cmtStickerGrid"></div><button id="cmtStickerSend" type="button">Send</button></div>
          <div class="cmtBox">
            <div id="cmtMyAvatar">U</div>
            <div class="cmtInputWrap">
              <input id="commentInput" type="text" placeholder="Join the conversation..." autocomplete="off" />
              <button class="cmtMagicBtn" id="cmtMagicBtn" type="button">${ICON_STICKER_BOX}</button>
              <button class="sendBtn pixoro-c-send-arrow" id="cmtSendBtn" type="button" style="display:none">${ICON_SEND}</button>
            </div>
            <input id="cmtMediaInput" type="file" accept="image/*,video/*" style="display:none" />
          </div>
        </div>
      </div>
      <div id="cmtOptionModal"><div id="cmtOptBox"><div id="cmtOptContent"></div></div></div>
    `;
    inputEl=getInput(); sendBtnEl=getSendBtn(); listEl=getList();
    modal.querySelector("#cmtCloseBtn")?.addEventListener("click", closeCommentModal);
    modal.querySelector("#replyTagCancel")?.addEventListener("click", ()=>setReplyTo(null));
    modal.addEventListener("click", (e)=>{ if(e.target===modal) closeCommentModal(); });
    modal.querySelector("#cmtOptionModal")?.addEventListener("click", (e)=>{ if(e.target.id==="cmtOptionModal") closeCommentOptions(); });
    modal.querySelector("#cmtMagicBtn")?.addEventListener("click", (e)=>{ e.preventDefault(); e.stopPropagation(); openCmtMagicBox(); });
    modal.querySelector("#cmtMagicBox")?.addEventListener("click", (e)=>{ const b=e.target.closest("[data-magic]"); if(!b) return; e.preventDefault(); e.stopPropagation(); handleMagic(b.dataset.magic); });
    modal.querySelector("#cmtStickerSend")?.addEventListener("click", ()=>{ const p=document.getElementById("cmtStickerPanel"); if(p){ p.classList.remove("show"); p.style.display="none"; } if(selectedMediaFile || selectedStickerURL) addComment(); });
    // ✅ V86 - Search + Tab Bind da - layout la Irukkura Panel ku da
    let _st = null;
    modal.querySelector("#cmtStickerSearch")?.addEventListener("input", (e)=>{ clearTimeout(_st); _st = setTimeout(()=> renderStickers(e.target.value.trim()), 400); });
    modal.querySelector("#cmtStickerClose")?.addEventListener("click", ()=>{ const p=document.getElementById("cmtStickerPanel"); if(p){ p.classList.remove("show"); p.style.display="none"; } });
    modal.querySelectorAll("#cmtStickerPanel [data-tab]").forEach(b=>{ b.onclick = ()=>{ modal.querySelectorAll("#cmtStickerPanel [data-tab]").forEach(x=>x.classList.remove("active")); b.classList.add("active"); giphyTab = b.dataset.tab; const si = modal.querySelector("#cmtStickerSearch"); if(si) si.value=""; renderStickers(""); }; });
    modal.addEventListener("click", (e)=>{ const goBtn=e.target.closest("[data-go-profile]"); if(goBtn){ e.stopPropagation(); goToProfile(goBtn.dataset.goProfile, goBtn.dataset.goName); return; } const likeBtn=e.target.closest("[data-like]"); if(likeBtn){ e.stopPropagation(); toggleCommentLike(likeBtn.dataset.like, likeBtn); return; } const replyBtn=e.target.closest("[data-reply]"); if(replyBtn){ const c=commentsCache.find((x)=>String(x.id)===String(replyBtn.dataset.reply)); if(c) focusReply(c); return; } });
    modal.querySelector("#cmtOptContent")?.addEventListener("click", (e)=>{ const b=e.target.closest("[data-opt]"); if(b) handleOption(b.dataset.opt); });
    modal.querySelector("#cmtMediaInput")?.addEventListener("change", (e)=>{ handleMediaSelect(e.target.files[0]); });
    bindHoldOption(); updateSendState(); loadMyAvatar(); renderPixoroRow();
  }
  document.addEventListener("click", (e)=>{ const btn=e.target.closest("[data-comment-btn], .comment-btn, .cmt-open, [data-open-comments], .commentBtn"); if(btn){ const post=btn.closest("article.post[data-post-id], .post[data-post-id]"); const pid=post?.dataset?.postId || post?.dataset?.id || btn.dataset?.postId || ""; if(pid){ window.__pixoroLastCommentPostId=String(pid); window.PIXORO_OPEN_POST_ID=String(pid); openPostId=String(pid); const m=getCommentModal(); if(m) m.dataset.postId=String(pid); } } }, true);
  document.addEventListener("input", (e)=>{ if(e.target && e.target.id==="commentInput") updateSendState(); });
  document.addEventListener("keyup", (e)=>{ if(e.target && e.target.id==="commentInput") updateSendState(); });
  document.addEventListener("keydown", (e)=>{ if(e.target && e.target.id==="commentInput" && e.key==="Enter"){ e.preventDefault(); addComment(); } });
  document.addEventListener("click", (e)=>{ const btn=e.target.closest("#cmtSendBtn, #commentModal .sendBtn, #commentModal .pixoro-c-send-arrow"); if(!btn) return; e.preventDefault(); e.stopPropagation(); addComment(); });
  document.addEventListener("touchend", (e)=>{ const btn=e.target.closest("#cmtSendBtn, #commentModal .sendBtn"); if(!btn) return; e.preventDefault(); addComment(); }, {passive:false});
  function bindOpenButtons(){ document.addEventListener("click", (e)=>{ const btn=e.target.closest("[data-comment-btn], .comment-btn, .cmt-open, [data-open-comments]"); if(!btn) return; const post=btn.closest("article.post[data-post-id], .post[data-post-id]"); const postId=post?.dataset?.postId || post?.dataset?.id || btn.dataset?.postId || ""; if(!postId) return; e.preventDefault(); e.stopPropagation(); openCommentModal(postId); }); }
  window.openCommentModal=openCommentModal; window.closeCommentModal=closeCommentModal; window.closeComment=closeCommentModal;
  window.addComment=addComment; window.pixoroFocusReply=focusReply; window.pixoroSetReplyTo=setReplyTo;
  window.pixoroCloseComments=closeCommentModal; window.pixoroOpenComments=openCommentModal; window.pixoroAddComment=addComment;
  window.pixoroGoToProfile=goToProfile; window.pixoroGetUserById=getUserById;
  window.pixoroOpenMediaViewer=openMediaViewer; window.pixoroCloseMediaViewer=closeMediaViewer;
  function startComments(){ layout(); bindOpenButtons(); }
  window.addEventListener("pixoro-feed-rendered", ()=>{ setTimeout(layout, 100); });
  window.addEventListener("pixoro-supa-ready", ()=>{ setTimeout(layout, 100); });
  window.addEventListener("pixoro:login", ()=>{ setTimeout(layout, 100); });
  window.addEventListener("pixoro:logout", ()=>{ closeCommentModal(); });
  if(document.readyState==="loading"){ document.addEventListener("DOMContentLoaded", startComments, {once:true}); } else { startComments(); }
  console.log("PIXORO COMMENTS V86 READY 💬 GIPHY CONNECTED");
})();
