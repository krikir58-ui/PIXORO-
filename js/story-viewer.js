// ===== PIXORO STORY-VIEWER.JS - v1216 - STORY PAAKKURA FILE MATTUM da =====
// ✅ Thani File da - story.js la Illa da
// ✅ Mela Left - PFP Circle + Name da - @ Illa da
// ✅ Killa - Reply + Like + Share + Edit + Viewers da - Ellam Outline SVG da
// ✅ Own Story na - Edit + Viewers Varum da - Vera Story na - Reply + Like + Share Mattum da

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
      if(String(userId) === String(window.ME_ID)) location.href = './create.html?mode=story&v=1216';
      return;
    }

    let st = data[0];
    _pixoroCurrentStory = st;
    let media = st.media_url || st.image_url || '';
    let isVid = String(st.media_type || '').includes('video') || String(media).endsWith('.mp4');

    // ✅ @ ILLA da - @giri_office Illa - giri_office Dhaan da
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

    let old = document.getElementById('pixoroStoryViewer'); if(old) old.remove();
    let div = document.createElement('div'); div.id = 'pixoroStoryViewer';
    div.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000;display:flex;align-items:center;justify-content:center;flex-direction:column';

    div.innerHTML = '<div style="width:100%;max-width:420px;height:100%;max-height:760px;position:relative;background:#000;overflow:hidden">'
      + '<div style="position:absolute;top:12px;left:12px;right:12px;z-index:5;display:flex;gap:6px"><div style="flex:1;height:3px;background:#fff;border-radius:99px"></div></div>'
      // ✅ MELA LEFT - PFP CIRCLE + ID NAME da
      + '<div style="position:absolute;top:22px;left:12px;right:52px;z-index:5;display:flex;gap:10px;align-items:center">'
      + '<div style="width:36px;height:36px;border-radius:50%;overflow:hidden;flex-shrink:0">'+pfpHtml+'</div>'
      + '<div style="min-width:0"><div style="color:#fff;font-weight:800;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+uname+'</div><div style="color:rgba(255,255,255,.7);font-size:11px">Now • Pixoro</div></div></div>'
      + '<button id="pixoroStoryClose" style="position:absolute;top:20px;right:12px;z-index:10;width:32px;height:32px;border-radius:50%;border:0;background:rgba(255,255,255,.9);font-size:18px;font-weight:900">×</button>'
      + (isVid ? '<video src="'+media+'" autoplay loop playsinline style="width:100%;height:100%;object-fit:cover"></video>' : '<img src="'+media+'" style="width:100%;height:100%;object-fit:cover">')
      // ✅ KILLA - OPTIONS da - Ellam Outline SVG da
      + '<div style="position:absolute;bottom:0;left:0;right:0;z-index:5;padding:12px;display:flex;gap:8px;align-items:center;background:linear-gradient(transparent,rgba(0,0,0,.7))">'
      + '<input id="pixoroStoryReply" placeholder="Reply to '+uname+'..." style="flex:1;padding:10px 14px;border-radius:99px;border:1px solid rgba(255,255,255,.4);background:transparent;color:#fff;outline:none;font-size:13px">'
      + '<button id="pixoroStoryLike" style="width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:transparent;display:grid;place-items:center;color:#fff"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12.5L12 20l-7.5-7.5A5 5 0 0 1 12 5.5a5 5 0 0 1 7.5 7z"/></svg></button>'
      + '<button id="pixoroStoryShareBtn" style="width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:transparent;display:grid;place-items:center;color:#fff"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg></button>'
      + (isMe ? '<button id="pixoroStoryEditBtn" style="width:38px;height:38px;border-radius:50%;border:1px solid #fff;background:#fff;display:grid;place-items:center;color:#000"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg></button>' : '')
      + (isMe ? '<button id="pixoroStoryViewersBtn" style="width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:transparent;display:grid;place-items:center;color:#fff"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg></button>' : '')
      + '</div></div>';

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

    let viewBtn = document.getElementById('pixoroStoryViewersBtn');
    if(viewBtn) viewBtn.onclick = (e)=>{ e.stopPropagation(); if(typeof pixoroOpenStoryViewers === 'function') pixoroOpenStoryViewers(st.id); };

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
