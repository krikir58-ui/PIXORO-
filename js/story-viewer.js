// ===== PIXORO STORY-VIEWER.JS - v1217 - KILLA ELLA ULLA da - VELIYA ILLA da =====
// ✅ Thani File da - story.js la Illa da
// ✅ Mela Left - PFP Circle + Name da - @ Illa da
// ✅ Killa - Ella Ulla da - Orey Line da - Neat ah da
// ✅ Own Story - Viewers Stack + Edit + Eye da - Reply Illa da
// ✅ Vera Story - Avanga PFP Kutty Circle + Reply + Heart + Share da - Edit / Viewers Illa da

let _pixoroStoryViewerOpen = false;
let _pixoroCurrentStory = null;
let _pixoroCurrentStoryUserId = '';

async function pixoroOpenStoryViewer(userId){
  if(!userId || _pixoroStoryViewerOpen) return;
  _pixoroStoryViewerOpen = true;
  _pixoroCurrentStoryUserId = String(userId);
  try{
    let s = window.getSupa ? window.getSupa() : window.supa;
    if(!s){ _pixoroStoryViewerOpen = false; return; }

    let since = new Date(Date.now() - 24*60*60*1000).toISOString();
    let {data} = await s.from('stories').select('*').eq('user_id', userId).gte('created_at', since).order('created_at',{ascending:false}).limit(10);
    if(!data || !data.length){
      _pixoroStoryViewerOpen = false;
      if(String(userId) === String(window.ME_ID)) location.href = './create.html?mode=story&v=1217';
      return;
    }

    let st = data[0];
    _pixoroCurrentStory = st;
    let media = st.media_url || st.image_url || '';
    let isVid = String(st.media_type || '').includes('video') || String(media).endsWith('.mp4');

    // ✅ @ ILLA da - giri_office Dhaan da
    let uname = String(st.username || 'user').replace(/^@+/,'').toLowerCase();
    let pfp = '';
    try{
      let {data:prof} = await s.from('profiles').select('avatar_url,username').eq('id', userId).single();
      if(prof && prof.avatar_url) pfp = prof.avatar_url;
      if(prof && prof.username) uname = String(prof.username).replace(/^@+/,'').toLowerCase();
    }catch(e){}

    let isMe = String(userId) === String(window.ME_ID);
    let first = uname.charAt(0).toUpperCase();
    let pfpHtml = pfp
      ? '<img src="'+pfp+'" style="width:36px;height:36px;border-radius:50%;object-fit:cover;border:2px solid #fff">'
      : '<span style="width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:#FF2DCC;color:#fff;font-weight:900;font-size:16px;border:2px solid #fff">'+first+'</span>';
    // ✅ Killa Kutty Circle ku - Vera PFP da - Same PFP Dhaan da
    let smallPfpHtml = pfp
      ? '<img src="'+pfp+'" style="width:100%;height:100%;object-fit:cover">'
      : '<span style="display:grid;place-items:center;width:100%;height:100%;background:#FF2DCC;color:#fff;font-weight:900;font-size:13px">'+first+'</span>';

    // ✅ Own Story - Viewers Count - Local la Irundhu Edu da
    let viewCount = 0;
    try{ let arr = JSON.parse(localStorage.getItem('pixoro_story_views_'+st.id)||'[]'); viewCount = arr.length; }catch(e){}

    let old = document.getElementById('pixoroStoryViewer'); if(old) old.remove();
    let div = document.createElement('div'); div.id = 'pixoroStoryViewer';
    div.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000;display:flex;align-items:center;justify-content:center;flex-direction:column';

    // ✅ KILLA - Own vs Vera - Rendu Vera Design da - Ella Ulla da
    let bottomHtml = '';
    if(isMe){
      // ✅ NAMMA STORY - Reply Illa da - Viewers Stack + Edit + Eye da
      bottomHtml = '<div style="position:absolute;bottom:14px;left:12px;right:12px;z-index:5;display:flex;gap:8px;align-items:center">'
        + '<div id="pixoroStoryViewersBtn" style="flex:1;min-width:0;display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.35);border-radius:99px;padding:6px 10px;cursor:pointer">'
        + '<span style="display:flex"><span style="width:24px;height:24px;border-radius:50%;border:2px solid #000;background:#333;display:grid;place-items:center;color:#fff;font-size:10px;font-weight:900">👁</span></span>'
        + '<span style="color:#fff;font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+(viewCount>0?viewCount+' Viewed':'No Views Yet')+'</span></div>'
        + '<button id="pixoroStoryEditBtn" style="width:40px;height:40px;min-width:40px;border-radius:50%;border:1px solid #fff;background:#fff;display:grid;place-items:center;color:#000;flex-shrink:0"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg></button>'
        + '<button id="pixoroStoryViewersBtn2" style="height:40px;min-width:56px;padding:0 10px;border-radius:99px;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.55);color:#fff;display:flex;align-items:center;gap:4px;flex-shrink:0;font-size:13px;font-weight:800"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>'+viewCount+'</button>'
        + '</div>';
    } else {
      // ✅ VERA STORY - Left Killa - Avanga PFP Kutty Circle + Reply + Heart + Share da
      bottomHtml = '<div style="position:absolute;bottom:14px;left:12px;right:12px;z-index:5;display:flex;gap:8px;align-items:center">'
        + '<span style="width:32px;height:32px;min-width:32px;border-radius:50%;overflow:hidden;border:2px solid rgba(255,255,255,.85);flex-shrink:0;background:#222">'+smallPfpHtml+'</span>'
        + '<input id="pixoroStoryReply" placeholder="Reply to '+uname+'..." style="flex:1;min-width:0;height:40px;padding:0 14px;border-radius:99px;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.45);color:#fff;outline:none;font-size:13px">'
        + '<button id="pixoroStoryLike" style="width:40px;height:40px;min-width:40px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.45);display:grid;place-items:center;color:#fff;flex-shrink:0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12.5L12 20l-7.5-7.5A5 5 0 0 1 12 5.5a5 5 0 0 1 7.5 7z"/></svg></button>'
        + '<button id="pixoroStoryShareBtn" style="width:40px;height:40px;min-width:40px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.45);display:grid;place-items:center;color:#fff;flex-shrink:0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg></button>'
        + '</div>';
    }

    div.innerHTML = '<div style="width:100%;max-width:420px;height:100%;max-height:760px;position:relative;background:#000;overflow:hidden">'
      + '<div style="position:absolute;top:12px;left:12px;right:12px;z-index:5;display:flex;gap:6px"><div style="flex:1;height:3px;background:#fff;border-radius:99px"></div></div>'
      + '<div style="position:absolute;top:22px;left:12px;right:52px;z-index:5;display:flex;gap:10px;align-items:center">'
      + '<div style="width:36px;height:36px;border-radius:50%;overflow:hidden;flex-shrink:0">'+pfpHtml+'</div>'
      + '<div style="min-width:0"><div style="color:#fff;font-weight:800;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+uname+'</div><div style="color:rgba(255,255,255,.7);font-size:11px">Now • Pixoro</div></div></div>'
      + '<button id="pixoroStoryClose" style="position:absolute;top:20px;right:12px;z-index:10;width:32px;height:32px;border-radius:50%;border:0;background:rgba(255,255,255,.9);font-size:18px;font-weight:900">×</button>'
      + (isVid ? '<video src="'+media+'" autoplay loop playsinline style="width:100%;height:100%;object-fit:cover"></video>' : '<img src="'+media+'" style="width:100%;height:100%;object-fit:cover">')
      + '<div style="position:absolute;bottom:0;left:0;right:0;height:110px;background:linear-gradient(to top, rgba(0,0,0,.65), transparent);pointer-events:none"></div>'
      + bottomHtml
      + '</div>';

    document.body.appendChild(div);

    let closeFn = ()=>{ div.remove(); _pixoroStoryViewerOpen = false; _pixoroCurrentStory = null; };
    document.getElementById('pixoroStoryClose').onclick = closeFn;

    let likeBtn = document.getElementById('pixoroStoryLike');
    if(likeBtn) likeBtn.onclick = (e)=>{
      e.stopPropagation();
      let isLiked = likeBtn.dataset.liked === '1';
      likeBtn.dataset.liked = isLiked ? '0' : '1';
      likeBtn.innerHTML = isLiked
        ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12.5L12 20l-7.5-7.5A5 5 0 0 1 12 5.5a5 5 0 0 1 7.5 7z"/></svg>'
        : '<svg width="20" height="20" viewBox="0 0 24 24" fill="#FF3040" stroke="#FF3040" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12.5L12 20l-7.5-7.5A5 5 0 0 1 12 5.5a5 5 0 0 1 7.5 7z"/></svg>';
    };

    let shareBtn = document.getElementById('pixoroStoryShareBtn');
    if(shareBtn) shareBtn.onclick = async (e)=>{ e.stopPropagation(); try{ await navigator.clipboard.writeText(location.origin + '/index.html'); }catch(err){} };

    let editBtn = document.getElementById('pixoroStoryEditBtn');
    if(editBtn) editBtn.onclick = (e)=>{ e.stopPropagation(); if(typeof pixoroOpenStoryEdit === 'function') pixoroOpenStoryEdit(st); };

    let viewBtn = document.getElementById('pixoroStoryViewersBtn') || document.getElementById('pixoroStoryViewersBtn2');
    if(viewBtn) viewBtn.onclick = (e)=>{ e.stopPropagation(); if(typeof pixoroOpenStoryViewers === 'function') pixoroOpenStoryViewers(st.id); };
    let viewBtn2 = document.getElementById('pixoroStoryViewersBtn2');
    if(viewBtn2) viewBtn2.onclick = (e)=>{ e.stopPropagation(); if(typeof pixoroOpenStoryViewers === 'function') pixoroOpenStoryViewers(st.id); };

    let replyInp = document.getElementById('pixoroStoryReply');
    if(replyInp) replyInp.onkeydown = (e)=>{ if(e.key === 'Enter' && replyInp.value.trim()){ replyInp.value = ''; replyInp.placeholder = 'Sent ❤️'; } };

    if(!isMe){
      try{
        let a = JSON.parse(localStorage.getItem('pixoro_story_viewed') || '[]');
        if(!a.includes(String(userId))) a.push(String(userId));
        localStorage.setItem('pixoro_story_viewed', JSON.stringify(a));
        if(typeof pixoroSaveStoryView === 'function') pixoroSaveStoryView(st.id, userId);
      }catch(e){}
      setTimeout(()=>{ if(typeof loadStories === 'function') loadStories(); }, 300);
    }

    setTimeout(()=>{ let v = document.getElementById('pixoroStoryViewer'); if(v){ v.remove(); _pixoroStoryViewerOpen = false; } }, 15000);
  }catch(e){ _pixoroStoryViewerOpen = false; }
}

function pixoroCloseStoryViewer(){
  let v = document.getElementById('pixoroStoryViewer');
  if(v) v.remove();
  _pixoroStoryViewerOpen = false;
  _pixoroCurrentStory = null;
}

window.pixoroOpenStoryViewer = pixoroOpenStoryViewer;
window.pixoroCloseStoryViewer = pixoroCloseStoryViewer;
window.pixoroGetCurrentStory = ()=>_pixoroCurrentStory;
window.pixoroGetCurrentStoryUserId = ()=>_pixoroCurrentStoryUserId;
