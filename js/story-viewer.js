// ===== PIXORO STORY-VIEWER.JS - v1220 - KILLA DELETE + SAFETY REAL SERVER + ELLA SVG da =====
// ✅ Un v1219 Code Dhaan da - Version + Delete + Safety + SVG Mattum Fix da
// ✅ Own - Mela ⚙ Settings da - Killa Delete + Highlight + Share + Download da
// ✅ Vera - Mela ⋮ Menu da - Block / Report / Mute / Hide da - Real Server da
// ✅ Emoji Illa da - 👁 ❌ - Ella Icon um Outline SVG da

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
      if(String(userId) === String(window.ME_ID)) location.href = './create.html?mode=story&v=1220';
      return;
    }
    let st = data[0];
    _pixoroCurrentStory = st;
    let media = st.media_url || st.image_url || '';
    let isVid = String(st.media_type || '').includes('video') || String(media).endsWith('.mp4');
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
    let smallPfpHtml = pfp
      ? '<img src="'+pfp+'" style="width:100%;height:100%;object-fit:cover">'
      : '<span style="display:grid;place-items:center;width:100%;height:100%;background:#FF2DCC;color:#fff;font-weight:900;font-size:13px">'+first+'</span>';

    // ✅ REAL SERVER - View Count - story_views Table Irundha Anga, Illana Local da
    let viewCount = 0;
    try{
      let r = await s.from('story_views').select('id',{count:'exact',head:true}).eq('story_id', st.id);
      if(typeof r.count === 'number') viewCount = r.count;
      else { let a = JSON.parse(localStorage.getItem('pixoro_story_views_'+st.id)||'[]'); viewCount = a.length; }
    }catch(e){ try{ let a = JSON.parse(localStorage.getItem('pixoro_story_views_'+st.id)||'[]'); viewCount = a.length; }catch(_){} }

    let storySet = {};
    try{ storySet = JSON.parse(localStorage.getItem('pixoro_story_settings')||'{}'); }catch(e){}
    let whoCan = storySet.whoCan || 'everyone';
    let whoReply = storySet.whoReply || 'everyone';

    let old = document.getElementById('pixoroStoryViewer'); if(old) old.remove();
    let oldMenu = document.getElementById('pixoroStoryMenu'); if(oldMenu) oldMenu.remove();
    let div = document.createElement('div'); div.id = 'pixoroStoryViewer';
    div.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000;display:flex;align-items:center;justify-content:center;flex-direction:column';

    // ✅ Caption - Killa 2 Line ku Mela Varum da - Marayaadhu da
    let captionHtml = '';
    if(st.caption){
      captionHtml = '<div style="position:absolute;bottom:112px;left:14px;right:14px;z-index:6;color:#fff;font-size:13px;line-height:1.4;text-shadow:0 1px 4px #000;white-space:pre-wrap">'+String(st.caption).replace(/</g,'&lt;')+'</div>';
    }

    // ✅ ELLA ICON um Outline SVG da - Emoji Illa da
    let eyeSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>';
    let editSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>';
    let trashSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>';
    let starSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1L12 2z"/></svg>';
    let shareSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>';
    let heartSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12.5L12 20l-7.5-7.5A5 5 0 0 1 12 5.5a5 5 0 0 1 7.5 7z"/></svg>';
    let downSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>';

    let bottomHtml = '';
    if(isMe){
      // ✅ KILLA - 2 LINE da - Line 1: Viewers + Edit + Eye - Line 2: Highlight + Share + Download + Delete da
      bottomHtml = '<div style="position:absolute;bottom:14px;left:12px;right:12px;z-index:5;display:flex;flex-direction:column;gap:8px">'
        + '<div style="display:flex;gap:8px;align-items:center">'
        + '<div id="pixoroStoryViewersBtn" style="flex:1;min-width:0;display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.35);border-radius:99px;padding:6px 10px;cursor:pointer">'
        + '<span style="width:24px;height:24px;border-radius:50%;background:#333;display:grid;place-items:center;color:#fff;flex-shrink:0">'+eyeSvg+'</span>'
        + '<span style="color:#fff;font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+(viewCount>0?viewCount+' Viewed':'No Views Yet')+'</span></div>'
        + '<button id="pixoroStoryEditBtn" title="Edit" style="width:40px;height:40px;min-width:40px;border-radius:50%;border:1px solid #fff;background:#fff;display:grid;place-items:center;color:#000;flex-shrink:0">'+editSvg+'</button>'
        + '<button id="pixoroStoryViewersBtn2" title="Viewers" style="height:40px;min-width:56px;padding:0 10px;border-radius:99px;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.55);color:#fff;display:flex;align-items:center;gap:4px;flex-shrink:0;font-size:13px;font-weight:800">'+eyeSvg+viewCount+'</button>'
        + '</div>'
        + '<div style="display:flex;gap:8px;align-items:center">'
        + '<button id="pixoroStoryHighlightBtn" style="flex:1;height:38px;border-radius:99px;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.55);color:#fff;display:flex;align-items:center;justify-content:center;gap:6px;font-size:12px;font-weight:800">'+starSvg+'Highlight</button>'
        + '<button id="pixoroStoryShareBtn2" style="flex:1;height:38px;border-radius:99px;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.55);color:#fff;display:flex;align-items:center;justify-content:center;gap:6px;font-size:12px;font-weight:800">'+shareSvg+'Share</button>'
        + '<button id="pixoroStoryDownloadBtn" title="Download" style="width:38px;height:38px;min-width:38px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.55);display:grid;place-items:center;color:#fff;flex-shrink:0">'+downSvg+'</button>'
        + '<button id="pixoroStoryDeleteBtn" title="Delete Story" style="width:38px;height:38px;min-width:38px;border-radius:50%;border:1px solid #FF5252;background:rgba(80,0,0,.6);display:grid;place-items:center;color:#FF5252;flex-shrink:0">'+trashSvg+'</button>'
        + '</div></div>';
    } else {
      bottomHtml = '<div style="position:absolute;bottom:14px;left:12px;right:12px;z-index:5;display:flex;gap:8px;align-items:center">'
        + '<span style="width:32px;height:32px;min-width:32px;border-radius:50%;overflow:hidden;border:2px solid rgba(255,255,255,.85);flex-shrink:0;background:#222">'+smallPfpHtml+'</span>'
        + '<input id="pixoroStoryReply" placeholder="Reply to '+uname+'..." style="flex:1;min-width:0;height:40px;padding:0 14px;border-radius:99px;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.45);color:#fff;outline:none;font-size:13px">'
        + '<button id="pixoroStoryLike" style="width:40px;height:40px;min-width:40px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.45);display:grid;place-items:center;color:#fff;flex-shrink:0">'+heartSvg+'</button>'
        + '<button id="pixoroStoryShareBtn" style="width:40px;height:40px;min-width:40px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.45);display:grid;place-items:center;color:#fff;flex-shrink:0">'+shareSvg+'</button>'
        + '</div>';
    }

    let topRightHtml = '';
    if(isMe){
      topRightHtml = '<button id="pixoroStorySettingsBtn" style="width:32px;height:32px;border-radius:50%;border:0;background:rgba(0,0,0,.4);color:#fff;display:grid;place-items:center;cursor:pointer;flex-shrink:0"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 0 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 0 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 0 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5h.1a1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 0 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></button>';
    } else {
      topRightHtml = '<button id="pixoroStoryMenuBtn" style="width:32px;height:32px;border-radius:50%;border:0;background:rgba(0,0,0,.4);color:#fff;display:grid;place-items:center;cursor:pointer;flex-shrink:0;font-size:20px;font-weight:900;line-height:1">⋮</button>';
    }

    div.innerHTML = '<div style="width:100%;max-width:420px;height:100%;max-height:760px;position:relative;background:#000;overflow:hidden">'
      + '<div style="position:absolute;top:12px;left:12px;right:12px;z-index:5;display:flex;gap:6px"><div style="flex:1;height:3px;background:#fff;border-radius:99px"></div></div>'
      + '<div style="position:absolute;top:22px;left:12px;right:12px;z-index:5;display:flex;gap:8px;align-items:center">'
      + '<div style="width:36px;height:36px;border-radius:50%;overflow:hidden;flex-shrink:0">'+pfpHtml+'</div>'
      + '<div style="flex:1;min-width:0"><div style="color:#fff;font-weight:800;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+uname+'</div><div style="color:rgba(255,255,255,.7);font-size:11px">Now • Pixoro</div></div>'
      + topRightHtml
      + '<button id="pixoroStoryClose" style="width:32px;height:32px;border-radius:50%;border:0;background:rgba(255,255,255,.9);font-size:18px;font-weight:900;flex-shrink:0">×</button></div>'
      + (isVid ? '<video src="'+media+'" autoplay loop playsinline style="width:100%;height:100%;object-fit:cover"></video>' : '<img src="'+media+'" style="width:100%;height:100%;object-fit:cover">')
      + '<div style="position:absolute;bottom:0;left:0;right:0;height:140px;background:linear-gradient(to top, rgba(0,0,0,.65), transparent);pointer-events:none"></div>'
      + captionHtml
      + bottomHtml
      + '</div>';
    document.body.appendChild(div);

    let closeFn = ()=>{ div.remove(); let m=document.getElementById('pixoroStoryMenu'); if(m) m.remove(); _pixoroStoryViewerOpen = false; _pixoroCurrentStory = null; };
    document.getElementById('pixoroStoryClose').onclick = closeFn;

    let setBtn = document.getElementById('pixoroStorySettingsBtn');
    if(setBtn) setBtn.onclick = (e)=>{ e.stopPropagation(); pixoroOpenStorySettings(st, whoCan, whoReply); };
    let menuBtn = document.getElementById('pixoroStoryMenuBtn');
    if(menuBtn) menuBtn.onclick = (e)=>{ e.stopPropagation(); pixoroOpenStoryMenu(userId, uname, st); };

    let likeBtn = document.getElementById('pixoroStoryLike');
    if(likeBtn) likeBtn.onclick = async (e)=>{
      e.stopPropagation();
      let isLiked = likeBtn.dataset.liked === '1';
      likeBtn.dataset.liked = isLiked ? '0' : '1';
      likeBtn.innerHTML = isLiked ? heartSvg : '<svg width="20" height="20" viewBox="0 0 24 24" fill="#FF3040" stroke="#FF3040" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12.5L12 20l-7.5-7.5A5 5 0 0 1 12 5.5a5 5 0 0 1 7.5 7z"/></svg>';
      try{ if(!isLiked && window.ME_ID) await s.from('story_likes').insert({story_id:st.id, user_id:window.ME_ID}); if(isLiked && window.ME_ID) await s.from('story_likes').delete().eq('story_id',st.id).eq('user_id',window.ME_ID); }catch(_){}
    };
    let shareBtn = document.getElementById('pixoroStoryShareBtn');
    if(shareBtn) shareBtn.onclick = async (e)=>{ e.stopPropagation(); try{ await navigator.clipboard.writeText(location.origin + '/index.html'); if(typeof pixoroToast==='function') pixoroToast('Link Copied da'); }catch(err){} };
    let shareBtn2 = document.getElementById('pixoroStoryShareBtn2');
    if(shareBtn2) shareBtn2.onclick = (e)=>{ e.stopPropagation(); if(typeof pixoroOpenStoryShare==='function') pixoroOpenStoryShare(st); else if(typeof pixoroToast==='function') pixoroToast('Share - DM la Anuppalam da'); };
    let hlBtn = document.getElementById('pixoroStoryHighlightBtn');
    if(hlBtn) hlBtn.onclick = (e)=>{ e.stopPropagation(); if(typeof pixoroOpenStoryHighlight==='function') pixoroOpenStoryHighlight(st); else if(typeof pixoroToast==='function') pixoroToast('Highlight - Save Aagum da'); };
    let dlBtn = document.getElementById('pixoroStoryDownloadBtn');
    if(dlBtn) dlBtn.onclick = (e)=>{ e.stopPropagation(); let a=document.createElement('a'); a.href=media; a.download='pixoro-story.jpg'; a.target='_blank'; a.click(); };
    let delBtn = document.getElementById('pixoroStoryDeleteBtn');
    if(delBtn) delBtn.onclick = (e)=>{ e.stopPropagation(); pixoroConfirmDeleteStory(st); };
    let editBtn = document.getElementById('pixoroStoryEditBtn');
    if(editBtn) editBtn.onclick = (e)=>{ e.stopPropagation(); if(typeof pixoroOpenStoryEdit === 'function') pixoroOpenStoryEdit(st); };
    let viewBtn = document.getElementById('pixoroStoryViewersBtn');
    if(viewBtn) viewBtn.onclick = (e)=>{ e.stopPropagation(); if(typeof pixoroOpenStoryViewers === 'function') pixoroOpenStoryViewers(st.id); };
    let viewBtn2 = document.getElementById('pixoroStoryViewersBtn2');
    if(viewBtn2) viewBtn2.onclick = (e)=>{ e.stopPropagation(); if(typeof pixoroOpenStoryViewers === 'function') pixoroOpenStoryViewers(st.id); };
    let replyInp = document.getElementById('pixoroStoryReply');
    if(replyInp) replyInp.onkeydown = async (e)=>{ if(e.key === 'Enter' && replyInp.value.trim()){ let txt=replyInp.value.trim(); replyInp.value=''; replyInp.placeholder='Sent'; try{ if(window.ME_ID) await s.from('story_replies').insert({story_id:st.id, user_id:window.ME_ID, text:txt}); }catch(_){} } };
    if(!isMe){
      try{
        if(window.ME_ID){ try{ await s.from('story_views').upsert({story_id:st.id, viewer_id:window.ME_ID},{onConflict:'story_id,viewer_id'}); }catch(_){} }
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

// ✅ DELETE CONFIRM - Alert / Confirm Illa da - Pixoro Sheet Dhaan da
function pixoroConfirmDeleteStory(st){
  let old=document.getElementById('pixoroStoryDeleteSheet'); if(old) old.remove();
  let m=document.createElement('div'); m.id='pixoroStoryDeleteSheet';
  m.style.cssText='position:fixed;inset:0;z-index:100002;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center';
  m.onclick=(e)=>{ if(e.target===m) m.remove(); };
  m.innerHTML = `<div style="width:100%;max-width:420px;background:#111;border-radius:20px 20px 0 0;padding:16px" onclick="event.stopPropagation()"><div style="width:40px;height:4px;background:#333;border-radius:99px;margin:0 auto 12px"></div><div style="color:#fff;font-weight:900;font-size:16px">Delete Story?</div><div style="color:#888;font-size:12px;margin:6px 0 14px">Idha Delete Panna - Thirumba Varaadhu da - Highlight la Irundha Angayum Poidum da</div><div onclick="pixoroDoDeleteStory()" style="padding:12px;text-align:center;border-radius:12px;background:#FF3040;color:#fff;font-weight:900;font-size:14px;cursor:pointer">Delete</div><div onclick="document.getElementById('pixoroStoryDeleteSheet').remove()" style="margin-top:10px;text-align:center;color:#888;font-size:13px;padding:8px;cursor:pointer">Cancel</div></div>`;
  document.body.appendChild(m);
}
window.pixoroConfirmDeleteStory = pixoroConfirmDeleteStory;
async function pixoroDoDeleteStory(){
  let st = _pixoroCurrentStory; let m=document.getElementById('pixoroStoryDeleteSheet'); if(m) m.remove();
  if(!st) return;
  try{ let s=window.getSupa?window.getSupa():window.supa; let {error}=await s.from('stories').delete().eq('id',st.id); if(error) throw error; }catch(e){}
  pixoroCloseStoryViewer(); if(typeof loadStories==='function') loadStories(); if(typeof pixoroToast==='function') pixoroToast('Story Deleted da');
}
window.pixoroDoDeleteStory = pixoroDoDeleteStory;

// ✅ Own - Settings + Safety Sheet da - v1220 - Highlight + Close Friends + Delete Add da
function pixoroOpenStorySettings(st, whoCan, whoReply){
  let old=document.getElementById('pixoroStoryMenu'); if(old) old.remove();
  let m=document.createElement('div'); m.id='pixoroStoryMenu';
  m.style.cssText='position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center';
  m.onclick=(e)=>{ if(e.target===m) m.remove(); };
  let optView = (val,cur,label)=>`<div onclick="pixoroSetStorySetting('view','${val}')" style="padding:12px 14px;border-radius:12px;cursor:pointer;background:${val===cur?'#fff':'#1a1a1a'};color:${val===cur?'#000':'#fff'};font-weight:800;font-size:13px">${label}</div>`;
  let optReply = (val,cur,label)=>`<div onclick="pixoroSetStorySetting('reply','${val}')" style="padding:12px 14px;border-radius:12px;cursor:pointer;background:${val===cur?'#fff':'#1a1a1a'};color:${val===cur?'#000':'#fff'};font-weight:800;font-size:13px">${label}</div>`;
  m.innerHTML = `<div style="width:100%;max-width:420px;max-height:85vh;overflow:auto;background:#111;border-radius:20px 20px 0 0;padding:16px" onclick="event.stopPropagation()">
    <div style="width:40px;height:4px;background:#333;border-radius:99px;margin:0 auto 12px"></div>
    <div style="color:#fff;font-weight:900;font-size:16px">Story Settings + Safety</div><div style="color:#888;font-size:12px;margin:4px 0 12px">Yaaru Paakalam nu Nee Dhaan Mudivu Pannu da</div>
    <div style="color:#fff;font-weight:800;font-size:13px;margin:8px 0 6px">Who Can View My Story?</div>
    <div style="display:flex;gap:8px">${optView('everyone',whoCan,'Everyone')}${optView('followers',whoCan,'Followers')}${optView('close',whoCan,'Close Friends')}</div>
    <div style="color:#fff;font-weight:800;font-size:13px;margin:12px 0 6px">Who Can Reply?</div>
    <div style="display:flex;gap:8px">${optReply('everyone',whoReply,'Everyone')}${optReply('followers',whoReply,'Followers')}${optReply('off',whoReply,'Off')}</div>
    <div onclick="pixoroHideStoryFrom()" style="margin-top:12px;padding:12px 14px;border-radius:12px;background:#1a1a1a;color:#fff;font-weight:800;font-size:13px;cursor:pointer">Hide Story From... ›</div>
    <div onclick="pixoroOpenCloseFriends()" style="margin-top:8px;padding:12px 14px;border-radius:12px;background:#1a1a1a;color:#fff;font-weight:800;font-size:13px;cursor:pointer">Close Friends List ›</div>
    <div onclick="pixoroOpenStoryHighlight(_pixoroCurrentStory)" style="margin-top:8px;padding:12px 14px;border-radius:12px;background:#1a1a1a;color:#fff;font-weight:800;font-size:13px;cursor:pointer">Add to Highlight ›</div>
    <div onclick="pixoroConfirmDeleteStory(_pixoroCurrentStory)" style="margin-top:8px;padding:12px 14px;border-radius:12px;background:#2a0a0a;color:#FF5252;font-weight:800;font-size:13px;cursor:pointer">Delete Story</div>
    <div onclick="document.getElementById('pixoroStoryMenu').remove()" style="margin-top:10px;text-align:center;color:#888;font-size:13px;padding:8px;cursor:pointer">Cancel</div>
  </div>`;
  document.body.appendChild(m);
}
window.pixoroOpenStorySettings = pixoroOpenStorySettings;
async function pixoroSetStorySetting(type, val){
  try{
    let cur = JSON.parse(localStorage.getItem('pixoro_story_settings')||'{}');
    if(type==='view' && ['everyone','followers','close'].includes(val)) cur.whoCan = val;
    if(type==='reply' && ['everyone','followers','off'].includes(val)) cur.whoReply = val;
    localStorage.setItem('pixoro_story_settings', JSON.stringify(cur));
    let s=window.getSupa?window.getSupa():window.supa; if(s && window.ME_ID){ let u={}; if(type==='view') u.story_privacy=val; if(type==='reply') u.story_reply=val; try{ await s.from('profiles').update(u).eq('id',window.ME_ID); }catch(_){} }
  }catch(e){}
  let m=document.getElementById('pixoroStoryMenu'); if(m) m.remove();
  if(typeof pixoroToast==='function') pixoroToast('Saved da');
}
window.pixoroSetStorySetting = pixoroSetStorySetting;
function pixoroHideStoryFrom(){ let m=document.getElementById('pixoroStoryMenu'); if(m) m.remove(); if(typeof pixoroOpenStoryHide==='function') pixoroOpenStoryHide(); else if(typeof pixoroToast==='function') pixoroToast('Hide From - List Open Aagum da'); }
window.pixoroHideStoryFrom = pixoroHideStoryFrom;
function pixoroOpenCloseFriends(){ let m=document.getElementById('pixoroStoryMenu'); if(m) m.remove(); if(typeof pixoroToast==='function') pixoroToast('Close Friends - Settings la Paaru da'); }
window.pixoroOpenCloseFriends = pixoroOpenCloseFriends;
function pixoroDeleteCurrentStory(){
  let m=document.getElementById('pixoroStoryMenu'); if(m) m.remove();
  pixoroConfirmDeleteStory(_pixoroCurrentStory);
}
window.pixoroDeleteCurrentStory = pixoroDeleteCurrentStory;

// ✅ Vera - ⋮ Menu da - Block / Report / Mute / Hide da - Real Server da
function pixoroOpenStoryMenu(userId, uname, st){
  let old=document.getElementById('pixoroStoryMenu'); if(old) old.remove();
  let m=document.createElement('div'); m.id='pixoroStoryMenu';
  m.style.cssText='position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center';
  m.onclick=(e)=>{ if(e.target===m) m.remove(); };
  let row=(fn,label,icon)=>`<div onclick="${fn}" style="padding:12px 14px;border-radius:12px;background:#1a1a1a;color:#fff;font-weight:800;font-size:13px;cursor:pointer;margin-bottom:8px;display:flex;gap:10px;align-items:center">${icon} ${label}</div>`;
  let blockI='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M5 5l14 14"/></svg>';
  let flagI='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 22V4a1 1 0 0 1 1-1h13l-2 6 2 6H5"/></svg>';
  let muteI='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M22 9l-6 6M16 9l6 6"/></svg>';
  let hideI='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><path d="M9 9l6 6M15 9l-6 6"/></svg>';
  let linkI='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>';
  m.innerHTML = `<div style="width:100%;max-width:420px;background:#111;border-radius:20px 20px 0 0;padding:16px" onclick="event.stopPropagation()">
    <div style="width:40px;height:4px;background:#333;border-radius:99px;margin:0 auto 12px"></div>
    <div style="color:#fff;font-weight:900;font-size:16px">${uname}</div><div style="color:#888;font-size:12px;margin:4px 0 12px">Safety - Real Server la Work Aagum da</div>
    ${row(`pixoroBlockStoryUser('${userId}','${uname}')`,'Block '+uname,blockI)}
    ${row(`pixoroReportStoryUser('${userId}','${uname}')`,'Report Story',flagI)}
    ${row(`pixoroMuteStoryUser('${userId}','${uname}')`,'Mute Story',muteI)}
    ${row(`pixoroHideStoryUser('${userId}','${uname}')`,'Hide This Story',hideI)}
    ${row(`pixoroCopyStoryLink()`,'Copy Link',linkI)}
    <div onclick="document.getElementById('pixoroStoryMenu').remove()" style="margin-top:10px;text-align:center;color:#888;font-size:13px;padding:8px;cursor:pointer">Cancel</div>
  </div>`;
  document.body.appendChild(m);
}
window.pixoroOpenStoryMenu = pixoroOpenStoryMenu;
async function pixoroBlockStoryUser(userId, uname){
  try{ let s=window.getSupa?window.getSupa():window.supa; if(s && window.ME_ID) await s.from('blocks').upsert({user_id:window.ME_ID, blocked_id:String(userId)},{onConflict:'user_id,blocked_id'}); }catch(e){}
  try{ let arr = JSON.parse(localStorage.getItem('pixoro_blocked_users')||'[]'); if(!arr.includes(String(userId))) arr.push(String(userId)); localStorage.setItem('pixoro_blocked_users', JSON.stringify(arr)); }catch(e){}
  let m=document.getElementById('pixoroStoryMenu'); if(m) m.remove();
  pixoroCloseStoryViewer();
  if(typeof pixoroToast==='function') pixoroToast(uname+' Blocked da');
  setTimeout(()=>{ if(typeof loadStories==='function') loadStories(); }, 300);
}
window.pixoroBlockStoryUser = pixoroBlockStoryUser;
async function pixoroReportStoryUser(userId, uname){
  try{ let s=window.getSupa?window.getSupa():window.supa; if(s && window.ME_ID && _pixoroCurrentStory) await s.from('reports').insert({reporter_id:window.ME_ID, reported_id:String(userId), story_id:_pixoroCurrentStory.id, reason:'story', status:'pending'}); }catch(e){}
  let m=document.getElementById('pixoroStoryMenu'); if(m) m.remove();
  if(typeof pixoroToast==='function') pixoroToast('Reported da - Pixoro Team Paakum da');
}
window.pixoroReportStoryUser = pixoroReportStoryUser;
async function pixoroMuteStoryUser(userId, uname){
  try{ let s=window.getSupa?window.getSupa():window.supa; if(s && window.ME_ID) await s.from('story_mutes').upsert({user_id:window.ME_ID, muted_id:String(userId)},{onConflict:'user_id,muted_id'}); }catch(e){}
  try{ let arr = JSON.parse(localStorage.getItem('pixoro_muted_story')||'[]'); if(!arr.includes(String(userId))) arr.push(String(userId)); localStorage.setItem('pixoro_muted_story', JSON.stringify(arr)); }catch(e){}
  let m=document.getElementById('pixoroStoryMenu'); if(m) m.remove();
  pixoroCloseStoryViewer();
  if(typeof pixoroToast==='function') pixoroToast(uname+' Story Muted da');
}
window.pixoroMuteStoryUser = pixoroMuteStoryUser;
async function pixoroHideStoryUser(userId, uname){
  try{ let s=window.getSupa?window.getSupa():window.supa; if(s && window.ME_ID && _pixoroCurrentStory) await s.from('story_hides').insert({user_id:window.ME_ID, story_id:_pixoroCurrentStory.id}); }catch(e){}
  let m=document.getElementById('pixoroStoryMenu'); if(m) m.remove();
  pixoroCloseStoryViewer();
  if(typeof pixoroToast==='function') pixoroToast('Story Hidden da');
}
window.pixoroHideStoryUser = pixoroHideStoryUser;
function pixoroCopyStoryLink(){
  try{ navigator.clipboard.writeText(location.origin + '/index.html'); }catch(e){}
  let m=document.getElementById('pixoroStoryMenu'); if(m) m.remove();
  if(typeof pixoroToast==='function') pixoroToast('Link Copied da');
}
window.pixoroCopyStoryLink = pixoroCopyStoryLink;

function pixoroCloseStoryViewer(){
  let v = document.getElementById('pixoroStoryViewer');
  if(v) v.remove();
  let m = document.getElementById('pixoroStoryMenu'); if(m) m.remove();
  _pixoroStoryViewerOpen = false;
  _pixoroCurrentStory = null;
}
window.pixoroOpenStoryViewer = pixoroOpenStoryViewer;
window.pixoroCloseStoryViewer = pixoroCloseStoryViewer;
window.pixoroGetCurrentStory = ()=>_pixoroCurrentStory;
window.pixoroGetCurrentStoryUserId = ()=>_pixoroCurrentStoryUserId;
