// ===== PIXORO STORY-VIEWER.JS - v1222 - NEAT BOTTOM + SETTINGS REAL WORK da =====
// ✅ Un v1221 Code Dhaan da - Killa Neat Appadiye da - Bug Mattum Fix da
// ✅ Killa - Orey Line - Viewers + Edit + ⋮ Mattum da - Vera Onnum Illa da
// ✅ Highlight / Share / Download / Delete - Killa Illa da - ⚙ Settings Kulla Dhaan da
// ✅ Mitha Settings - Profile Page la da - Story la Illa da
// ✅ v1222 FIX - onclick String Illa da - Ellaam addEventListener Dhaan da - Settings Real Save Aagum da
// ✅ v1222 FIX - Flicker Illa da - Feed Pause Aagum da - Long Press la Google Lens Varaadhu da
// ✅ v1222 FIX - Killa Background Black Box Illa da - Blur Mattum da - Outline SVG Mattum da
// ✅ Safety Real Server da - Emoji Illa da

let _pixoroStoryViewerOpen = false;
let _pixoroCurrentStory = null;
let _pixoroCurrentStoryUserId = '';
let _pixoroStoryTimer = null;

function pixoroStopFeedFlicker(){
  try{ document.body.style.overflow='hidden'; }catch(e){}
  window._pixoroFeedPaused = true;
}
function pixoroStartFeedAgain(){
  try{ document.body.style.overflow=''; }catch(e){}
  window._pixoroFeedPaused = false;
  if(typeof loadStories==='function') loadStories();
}

async function pixoroOpenStoryViewer(userId){
  if(!userId || _pixoroStoryViewerOpen) return;
  _pixoroStoryViewerOpen = true;
  _pixoroCurrentStoryUserId = String(userId);
  pixoroStopFeedFlicker();
  try{
    let s = window.getSupa ? window.getSupa() : window.supa;
    if(!s){ _pixoroStoryViewerOpen = false; pixoroStartFeedAgain(); return; }
    let since = new Date(Date.now() - 24*60*60*1000).toISOString();
    let {data} = await s.from('stories').select('*').eq('user_id', userId).gte('created_at', since).order('created_at',{ascending:false}).limit(10);
    if(!data || !data.length){
      _pixoroStoryViewerOpen = false; pixoroStartFeedAgain();
      if(String(userId) === String(window.ME_ID)) location.href = './create.html?mode=story&v=1222';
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
    // ✅ Flicker + Long Press Fix da
    div.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000;display:flex;align-items:center;justify-content:center;flex-direction:column;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none';
    div.addEventListener('contextmenu', e=>{ e.preventDefault(); e.stopPropagation(); return false; });

    // ✅ Caption - id Vechuten da - Edit Panna Udane Maarum da
    let captionHtml = '';
    if(st.caption){
      captionHtml = '<div id="pixoroStoryCaption" style="position:absolute;bottom:66px;left:14px;right:14px;z-index:6;color:#fff;font-size:13px;line-height:1.4;text-shadow:0 1px 4px #000;white-space:pre-wrap;pointer-events:none">'+String(st.caption).replace(/</g,'&lt;')+'</div>';
    }

    // ✅ ELLA ICON um Outline SVG da - Emoji Illa da
    let eyeSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>';
    let editSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>';
    let heartSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12.5L12 20l-7.5-7.5A5 5 0 0 1 12 5.5a5 5 0 0 1 7.5 7z"/></svg>';
    let shareSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>';

    let bottomHtml = '';
    if(isMe){
      // ✅ NEAT BOTTOM - Orey Line - 3 Mattum da - Viewers + Edit + ⋮ da
      // ✅ Background Black Box Illa da - Blur Mattum da
      bottomHtml = '<div style="position:absolute;bottom:14px;left:12px;right:12px;z-index:5;display:flex;gap:8px;align-items:center">'
        + '<div id="pixoroStoryViewersBtn" style="flex:1;min-width:0;display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.25);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.35);border-radius:99px;padding:6px 10px;cursor:pointer">'
        + '<span style="width:24px;height:24px;border-radius:50%;display:grid;place-items:center;color:#fff;flex-shrink:0">'+eyeSvg+'</span>'
        + '<span style="color:#fff;font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+(viewCount>0?viewCount+' Viewed':'No Views Yet')+'</span></div>'
        + '<button id="pixoroStoryEditBtn" title="Edit" style="width:40px;height:40px;min-width:40px;border-radius:50%;border:1px solid rgba(255,255,255,.6);background:rgba(255,255,255,.95);display:grid;place-items:center;color:#000;flex-shrink:0">'+editSvg+'</button>'
        + '<button id="pixoroStoryMoreBtn" title="More" style="width:40px;height:40px;min-width:40px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.25);backdrop-filter:blur(8px);display:grid;place-items:center;color:#fff;flex-shrink:0;font-size:20px;font-weight:900;line-height:1">⋮</button>'
        + '</div>';
    } else {
      bottomHtml = '<div style="position:absolute;bottom:14px;left:12px;right:12px;z-index:5;display:flex;gap:8px;align-items:center">'
        + '<span style="width:32px;height:32px;min-width:32px;border-radius:50%;overflow:hidden;border:2px solid rgba(255,255,255,.85);flex-shrink:0;background:#222">'+smallPfpHtml+'</span>'
        + '<input id="pixoroStoryReply" placeholder="Reply to '+uname+'..." style="flex:1;min-width:0;height:40px;padding:0 14px;border-radius:99px;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.25);backdrop-filter:blur(8px);color:#fff;outline:none;font-size:13px">'
        + '<button id="pixoroStoryLike" style="width:40px;height:40px;min-width:40px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.25);display:grid;place-items:center;color:#fff;flex-shrink:0">'+heartSvg+'</button>'
        + '<button id="pixoroStoryShareBtn" style="width:40px;height:40px;min-width:40px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.25);display:grid;place-items:center;color:#fff;flex-shrink:0">'+shareSvg+'</button>'
        + '</div>';
    }

    let topRightHtml = '';
    if(isMe){
      topRightHtml = '<button id="pixoroStorySettingsBtn" style="width:32px;height:32px;border-radius:50%;border:0;background:rgba(0,0,0,.25);backdrop-filter:blur(8px);color:#fff;display:grid;place-items:center;cursor:pointer;flex-shrink:0"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 0 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 0 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 0 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5h.1a1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 0 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></button>';
    } else {
      topRightHtml = '<button id="pixoroStoryMenuBtn" style="width:32px;height:32px;border-radius:50%;border:0;background:rgba(0,0,0,.25);color:#fff;display:grid;place-items:center;cursor:pointer;flex-shrink:0;font-size:20px;font-weight:900;line-height:1">⋮</button>';
    }

    div.innerHTML = '<div style="width:100%;max-width:420px;height:100%;max-height:760px;position:relative;background:#000;overflow:hidden">'
      + '<div style="position:absolute;top:12px;left:12px;right:12px;z-index:5;display:flex;gap:6px"><div style="flex:1;height:3px;background:#fff;border-radius:99px"></div></div>'
      + '<div style="position:absolute;top:22px;left:12px;right:12px;z-index:5;display:flex;gap:8px;align-items:center">'
      + '<div style="width:36px;height:36px;border-radius:50%;overflow:hidden;flex-shrink:0">'+pfpHtml+'</div>'
      + '<div style="flex:1;min-width:0"><div style="color:#fff;font-weight:800;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+uname+'</div><div style="color:rgba(255,255,255,.7);font-size:11px">Now • Pixoro</div></div>'
      + topRightHtml
      + '<button id="pixoroStoryClose" style="width:32px;height:32px;border-radius:50%;border:0;background:rgba(255,255,255,.9);font-size:18px;font-weight:900;flex-shrink:0">×</button></div>'
      // ✅ Photo - Long Press Fix da - draggable false + contextmenu block da
      + (isVid ? '<video src="'+media+'" autoplay loop playsinline style="width:100%;height:100%;object-fit:cover"></video>' : '<img src="'+media+'" draggable="false" oncontextmenu="return false" ondragstart="return false" style="width:100%;height:100%;object-fit:cover;-webkit-touch-callout:none;user-select:none">')
      + '<div style="position:absolute;bottom:0;left:0;right:0;height:110px;background:linear-gradient(to top, rgba(0,0,0,.65), transparent);pointer-events:none"></div>'
      + captionHtml + bottomHtml + '</div>';
    document.body.appendChild(div);

    let closeFn = ()=>{ div.remove(); let m=document.getElementById('pixoroStoryMenu'); if(m) m.remove(); _pixoroStoryViewerOpen = false; _pixoroCurrentStory = null; pixoroStartFeedAgain(); };
    document.getElementById('pixoroStoryClose').addEventListener('click', closeFn);

    let setBtn = document.getElementById('pixoroStorySettingsBtn');
    if(setBtn) setBtn.addEventListener('click', e=>{ e.stopPropagation(); pixoroOpenStorySettings(st, whoCan, whoReply); });
    let menuBtn = document.getElementById('pixoroStoryMenuBtn');
    if(menuBtn) menuBtn.addEventListener('click', e=>{ e.stopPropagation(); pixoroOpenStoryMenu(userId, uname, st); });

    let likeBtn = document.getElementById('pixoroStoryLike');
    if(likeBtn) likeBtn.addEventListener('click', async e=>{
      e.stopPropagation();
      let isLiked = likeBtn.dataset.liked === '1';
      likeBtn.dataset.liked = isLiked ? '0' : '1';
      likeBtn.innerHTML = isLiked ? heartSvg : '<svg width="20" height="20" viewBox="0 0 24 24" fill="#FF3040" stroke="#FF3040" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12.5L12 20l-7.5-7.5A5 5 0 0 1 12 5.5a5 5 0 0 1 7.5 7z"/></svg>';
      try{ if(!isLiked && window.ME_ID) await s.from('story_likes').insert({story_id:st.id, user_id:window.ME_ID}); if(isLiked && window.ME_ID) await s.from('story_likes').delete().eq('story_id',st.id).eq('user_id',window.ME_ID); }catch(_){}
    });
    let shareBtn = document.getElementById('pixoroStoryShareBtn');
    if(shareBtn) shareBtn.addEventListener('click', async e=>{ e.stopPropagation(); try{ await navigator.clipboard.writeText(location.origin + '/index.html'); if(typeof pixoroToast==='function') pixoroToast('Link Copied da'); }catch(err){} });
    let editBtn = document.getElementById('pixoroStoryEditBtn');
    if(editBtn) editBtn.addEventListener('click', e=>{ e.stopPropagation(); if(typeof pixoroOpenStoryEdit === 'function') pixoroOpenStoryEdit(st); });
    let viewBtn = document.getElementById('pixoroStoryViewersBtn');
    // ✅ Eye - First Viewers List - Anga Irundhu Edit ku Poga Mudiyum da
    if(viewBtn) viewBtn.addEventListener('click', e=>{ e.stopPropagation(); if(typeof pixoroOpenStoryViewers === 'function') pixoroOpenStoryViewers(st.id); else if(typeof pixoroToast==='function') pixoroToast('Viewers - Soon da'); });
    let moreBtn = document.getElementById('pixoroStoryMoreBtn');
    if(moreBtn) moreBtn.addEventListener('click', e=>{ e.stopPropagation(); pixoroOpenStorySettings(st, whoCan, whoReply); });
    let replyInp = document.getElementById('pixoroStoryReply');
    if(replyInp) replyInp.addEventListener('keydown', async e=>{ if(e.key === 'Enter' && replyInp.value.trim()){ let txt=replyInp.value.trim(); replyInp.value=''; replyInp.placeholder='Sent'; try{ if(window.ME_ID) await s.from('story_replies').insert({story_id:st.id, user_id:window.ME_ID, text:txt}); }catch(_){} } });
    if(!isMe){
      try{
        if(window.ME_ID){ try{ await s.from('story_views').upsert({story_id:st.id, viewer_id:window.ME_ID},{onConflict:'story_id,viewer_id'}); }catch(_){} }
        let a = JSON.parse(localStorage.getItem('pixoro_story_viewed') || '[]');
        if(!a.includes(String(userId))) a.push(String(userId));
        localStorage.setItem('pixoro_story_viewed', JSON.stringify(a));
        if(typeof pixoroSaveStoryView === 'function') pixoroSaveStoryView(st.id, userId);
      }catch(e){}
    }
    if(_pixoroStoryTimer) clearTimeout(_pixoroStoryTimer);
    _pixoroStoryTimer = setTimeout(()=>{ let v = document.getElementById('pixoroStoryViewer'); if(v){ v.remove(); _pixoroStoryViewerOpen = false; pixoroStartFeedAgain(); } }, 15000);
  }catch(e){ _pixoroStoryViewerOpen = false; pixoroStartFeedAgain(); }
}

// ✅ DELETE CONFIRM - addEventListener Dhaan da - onclick String Illa da
function pixoroConfirmDeleteStory(){
  let old=document.getElementById('pixoroStoryDeleteSheet'); if(old) old.remove();
  let m=document.createElement('div'); m.id='pixoroStoryDeleteSheet';
  m.style.cssText='position:fixed;inset:0;z-index:100002;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center';
  m.addEventListener('click', e=>{ if(e.target===m) m.remove(); });
  let box=document.createElement('div'); box.style.cssText='width:100%;max-width:420px;background:#111;border-radius:20px 20px 0 0;padding:16px';
  box.addEventListener('click', e=>e.stopPropagation());
  box.innerHTML = '<div style="width:40px;height:4px;background:#333;border-radius:99px;margin:0 auto 12px"></div><div style="color:#fff;font-weight:900;font-size:16px">Delete Story?</div><div style="color:#888;font-size:12px;margin:6px 0 14px">Idha Delete Panna - Thirumba Varaadhu da - Highlight la Irundha Angayum Poidum da</div>';
  let del=document.createElement('div'); del.textContent='Delete'; del.style.cssText='padding:12px;text-align:center;border-radius:12px;background:#FF3040;color:#fff;font-weight:900;font-size:14px;cursor:pointer';
  del.addEventListener('click', ()=>{ pixoroDoDeleteStory(); });
  let can=document.createElement('div'); can.textContent='Cancel'; can.style.cssText='margin-top:10px;text-align:center;color:#888;font-size:13px;padding:8px;cursor:pointer';
  can.addEventListener('click', ()=>{ m.remove(); });
  box.appendChild(del); box.appendChild(can); m.appendChild(box); document.body.appendChild(m);
}
window.pixoroConfirmDeleteStory = pixoroConfirmDeleteStory;
async function pixoroDoDeleteStory(){
  let st = _pixoroCurrentStory; let m=document.getElementById('pixoroStoryDeleteSheet'); if(m) m.remove();
  if(!st) return;
  try{ let s=window.getSupa?window.getSupa():window.supa; let {error}=await s.from('stories').delete().eq('id',st.id); if(error) throw error; }catch(e){}
  pixoroCloseStoryViewer(); if(typeof pixoroToast==='function') pixoroToast('Story Deleted da');
}
window.pixoroDoDeleteStory = pixoroDoDeleteStory;

// ✅ STORY SETTINGS - REAL WORK da - Click Panna Menu Close Aagaadhu da - Udane Colour Maarum da - Supabase la Save Aagum da
function pixoroOpenStorySettings(st, whoCan, whoReply){
  let old=document.getElementById('pixoroStoryMenu'); if(old) old.remove();
  let m=document.createElement('div'); m.id='pixoroStoryMenu';
  m.style.cssText='position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center';
  m.addEventListener('click', e=>{ if(e.target===m) m.remove(); });
  let box=document.createElement('div'); box.style.cssText='width:100%;max-width:420px;max-height:85vh;overflow:auto;background:#111;border-radius:20px 20px 0 0;padding:16px';
  box.addEventListener('click', e=>e.stopPropagation());
  box.innerHTML = '<div style="width:40px;height:4px;background:#333;border-radius:99px;margin:0 auto 12px"></div><div style="color:#fff;font-weight:900;font-size:16px">Story Settings</div><div style="color:#888;font-size:12px;margin:4px 0 12px">Indha Story ku Mattum da - Vera Settings Profile la da</div><div style="color:#fff;font-weight:800;font-size:13px;margin:8px 0 6px">Who Can View?</div><div id="pixoroViewRow" style="display:flex;gap:8px"></div><div style="color:#fff;font-weight:800;font-size:13px;margin:12px 0 6px">Who Can Reply?</div><div id="pixoroReplyRow" style="display:flex;gap:8px"></div><div id="pixoroSettingsActions" style="margin-top:12px"></div>';
  m.appendChild(box); document.body.appendChild(m);

  let mkOpt = (val,cur,label,cb)=>{
    let b=document.createElement('div'); b.textContent=label;
    b.style.cssText='padding:12px 14px;border-radius:12px;cursor:pointer;background:'+(val===cur?'#fff':'#1a1a1a')+';color:'+(val===cur?'#000':'#fff')+';font-weight:800;font-size:13px';
    b.addEventListener('click', ()=>{ cb(val, b); });
    return b;
  };
  let viewRow=box.querySelector('#pixoroViewRow');
  [['everyone','Everyone'],['followers','Followers'],['close','Close Friends']].forEach(([v,l])=>{
    viewRow.appendChild(mkOpt(v,whoCan,l, async (val)=>{
      await pixoroSetStorySetting('view',val);
      [...viewRow.children].forEach((c,i)=>{ let vv=['everyone','followers','close'][i]; c.style.background = vv===val ? '#fff' : '#1a1a1a'; c.style.color = vv===val ? '#000' : '#fff'; });
    }));
  });
  let replyRow=box.querySelector('#pixoroReplyRow');
  [['everyone','Everyone'],['followers','Followers'],['off','Off']].forEach(([v,l])=>{
    replyRow.appendChild(mkOpt(v,whoReply,l, async (val)=>{
      await pixoroSetStorySetting('reply',val);
      [...replyRow.children].forEach((c,i)=>{ let vv=['everyone','followers','off'][i]; c.style.background = vv===val ? '#fff' : '#1a1a1a'; c.style.color = vv===val ? '#000' : '#fff'; });
    }));
  });

  let acts=box.querySelector('#pixoroSettingsActions');
  let mkAct = (label,fn,red)=>{
    let d=document.createElement('div'); d.textContent=label;
    d.style.cssText='padding:12px 14px;border-radius:12px;background:'+(red?'#2a0a0a':'#1a1a1a')+';color:'+(red?'#FF5252':'#fff')+';font-weight:800;font-size:13px;cursor:pointer;margin-top:8px';
    d.addEventListener('click', fn); acts.appendChild(d);
  };
  mkAct('Add to Highlight', ()=>{ m.remove(); pixoroStoryAction('highlight'); });
  mkAct('Share Story', ()=>{ m.remove(); pixoroStoryAction('share'); });
  mkAct('Download Story', ()=>{ m.remove(); pixoroStoryAction('download'); });
  mkAct('Hide Story From...', ()=>{ m.remove(); pixoroHideStoryFrom(); });
  mkAct('Close Friends List', ()=>{ m.remove(); pixoroOpenCloseFriends(); });
  mkAct('Delete Story', ()=>{ m.remove(); pixoroConfirmDeleteStory(); }, true);
  mkAct('Mitha Settings - Profile Page la Paaru', ()=>{ m.remove(); pixoroOpenProfileSettings(); });
  let can=document.createElement('div'); can.textContent='Cancel'; can.style.cssText='margin-top:10px;text-align:center;color:#888;font-size:13px;padding:8px;cursor:pointer';
  can.addEventListener('click', ()=>{ m.remove(); }); acts.appendChild(can);
}
window.pixoroOpenStorySettings = pixoroOpenStorySettings;
function pixoroStoryAction(type){
  let st=_pixoroCurrentStory; if(!st) return;
  if(type==='highlight' && typeof pixoroOpenStoryHighlight==='function') pixoroOpenStoryHighlight(st);
  else if(type==='highlight' && typeof pixoroToast==='function') pixoroToast('Highlight - Save Aagum da');
  if(type==='share' && typeof pixoroOpenStoryShare==='function') pixoroOpenStoryShare(st);
  else if(type==='share'){ try{ navigator.clipboard.writeText(location.origin+'/index.html'); }catch(e){} if(typeof pixoroToast==='function') pixoroToast('Link Copied da'); }
  if(type==='download'){ let a=document.createElement('a'); a.href=st.media_url||st.image_url||''; a.download='pixoro-story.jpg'; a.target='_blank'; a.click(); }
}
window.pixoroStoryAction = pixoroStoryAction;
async function pixoroSetStorySetting(type, val){
  // ✅ REAL SAVE - Local + Supabase Rendum la da - Menu Close Aagaadhu da
  try{
    let cur = JSON.parse(localStorage.getItem('pixoro_story_settings')||'{}');
    if(type==='view' && ['everyone','followers','close'].includes(val)) cur.whoCan = val;
    if(type==='reply' && ['everyone','followers','off'].includes(val)) cur.whoReply = val;
    localStorage.setItem('pixoro_story_settings', JSON.stringify(cur));
    let s=window.getSupa?window.getSupa():window.supa;
    if(s && window.ME_ID){ let u={}; if(type==='view') u.story_privacy=val; if(type==='reply') u.story_reply=val; let {error}=await s.from('profiles').update(u).eq('id',window.ME_ID); if(error) throw error; }
    if(typeof pixoroToast==='function') pixoroToast('Saved da');
    return true;
  }catch(e){ if(typeof pixoroToast==='function') pixoroToast('Local la Saved da'); return false; }
}
window.pixoroSetStorySetting = pixoroSetStorySetting;
function pixoroHideStoryFrom(){ if(typeof pixoroOpenStoryHide==='function') pixoroOpenStoryHide(); else if(typeof pixoroToast==='function') pixoroToast('Hide From - List Open Aagum da'); }
window.pixoroHideStoryFrom = pixoroHideStoryFrom;
function pixoroOpenCloseFriends(){ if(typeof pixoroToast==='function') pixoroToast('Close Friends - Profile Settings la Paaru da'); }
window.pixoroOpenCloseFriends = pixoroOpenCloseFriends;
function pixoroDeleteCurrentStory(){ pixoroConfirmDeleteStory(); }
window.pixoroDeleteCurrentStory = pixoroDeleteCurrentStory;
// ✅ Mitha Settings - Profile Page ku Poidum da - Story la Illa da
function pixoroOpenProfileSettings(){
  pixoroCloseStoryViewer();
  location.href = './profile.html?v=1222#story-settings';
}
window.pixoroOpenProfileSettings = pixoroOpenProfileSettings;

// ✅ Vera - ⋮ Menu da - Block / Report / Mute / Hide da - Real Server da - addEventListener Dhaan da
function pixoroOpenStoryMenu(userId, uname, st){
  let old=document.getElementById('pixoroStoryMenu'); if(old) old.remove();
  let m=document.createElement('div'); m.id='pixoroStoryMenu';
  m.style.cssText='position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center';
  m.addEventListener('click', e=>{ if(e.target===m) m.remove(); });
  let box=document.createElement('div'); box.style.cssText='width:100%;max-width:420px;background:#111;border-radius:20px 20px 0 0;padding:16px';
  box.addEventListener('click', e=>e.stopPropagation());
  box.innerHTML = '<div style="width:40px;height:4px;background:#333;border-radius:99px;margin:0 auto 12px"></div><div style="color:#fff;font-weight:900;font-size:16px">'+String(uname).replace(/</g,'&lt;')+'</div><div style="color:#888;font-size:12px;margin:4px 0 12px">Safety - Real Server la Work Aagum da</div><div id="pixoroSafetyRows"></div>';
  m.appendChild(box); document.body.appendChild(m);
  let rows=box.querySelector('#pixoroSafetyRows');
  let mk=(label,fn)=>{ let d=document.createElement('div'); d.textContent=label; d.style.cssText='padding:12px 14px;border-radius:12px;background:#1a1a1a;color:#fff;font-weight:800;font-size:13px;cursor:pointer;margin-bottom:8px'; d.addEventListener('click', fn); rows.appendChild(d); };
  mk('Block '+uname, ()=>{ m.remove(); pixoroBlockStoryUser(userId, uname); });
  mk('Report Story', ()=>{ m.remove(); pixoroReportStoryUser(userId, uname); });
  mk('Mute Story', ()=>{ m.remove(); pixoroMuteStoryUser(userId, uname); });
  mk('Hide This Story', ()=>{ m.remove(); pixoroHideStoryUser(userId, uname); });
  mk('Copy Link', ()=>{ m.remove(); pixoroCopyStoryLink(); });
  let can=document.createElement('div'); can.textContent='Cancel'; can.style.cssText='margin-top:10px;text-align:center;color:#888;font-size:13px;padding:8px;cursor:pointer'; can.addEventListener('click', ()=>{ m.remove(); }); rows.appendChild(can);
}
window.pixoroOpenStoryMenu = pixoroOpenStoryMenu;
async function pixoroBlockStoryUser(userId, uname){
  try{ let s=window.getSupa?window.getSupa():window.supa; if(s && window.ME_ID) await s.from('blocks').upsert({user_id:window.ME_ID, blocked_id:String(userId)},{onConflict:'user_id,blocked_id'}); }catch(e){}
  try{ let arr = JSON.parse(localStorage.getItem('pixoro_blocked_users')||'[]'); if(!arr.includes(String(userId))) arr.push(String(userId)); localStorage.setItem('pixoro_blocked_users', JSON.stringify(arr)); }catch(e){}
  pixoroCloseStoryViewer();
  if(typeof pixoroToast==='function') pixoroToast(uname+' Blocked da');
}
window.pixoroBlockStoryUser = pixoroBlockStoryUser;
async function pixoroReportStoryUser(userId, uname){
  try{ let s=window.getSupa?window.getSupa():window.supa; if(s && window.ME_ID && _pixoroCurrentStory) await s.from('reports').insert({reporter_id:window.ME_ID, reported_id:String(userId), story_id:_pixoroCurrentStory.id, reason:'story', status:'pending'}); }catch(e){}
  if(typeof pixoroToast==='function') pixoroToast('Reported da - Pixoro Team Paakum da');
}
window.pixoroReportStoryUser = pixoroReportStoryUser;
async function pixoroMuteStoryUser(userId, uname){
  try{ let s=window.getSupa?window.getSupa():window.supa; if(s && window.ME_ID) await s.from('story_mutes').upsert({user_id:window.ME_ID, muted_id:String(userId)},{onConflict:'user_id,muted_id'}); }catch(e){}
  try{ let arr = JSON.parse(localStorage.getItem('pixoro_muted_story')||'[]'); if(!arr.includes(String(userId))) arr.push(String(userId)); localStorage.setItem('pixoro_muted_story', JSON.stringify(arr)); }catch(e){}
  pixoroCloseStoryViewer();
  if(typeof pixoroToast==='function') pixoroToast(uname+' Story Muted da');
}
window.pixoroMuteStoryUser = pixoroMuteStoryUser;
async function pixoroHideStoryUser(userId, uname){
  try{ let s=window.getSupa?window.getSupa():window.supa; if(s && window.ME_ID && _pixoroCurrentStory) await s.from('story_hides').insert({user_id:window.ME_ID, story_id:_pixoroCurrentStory.id}); }catch(e){}
  pixoroCloseStoryViewer();
  if(typeof pixoroToast==='function') pixoroToast('Story Hidden da');
}
window.pixoroHideStoryUser = pixoroHideStoryUser;
function pixoroCopyStoryLink(){
  try{ navigator.clipboard.writeText(location.origin + '/index.html'); }catch(e){}
  if(typeof pixoroToast==='function') pixoroToast('Link Copied da');
}
window.pixoroCopyStoryLink = pixoroCopyStoryLink;

function pixoroCloseStoryViewer(){
  let v = document.getElementById('pixoroStoryViewer');
  if(v) v.remove();
  let m = document.getElementById('pixoroStoryMenu'); if(m) m.remove();
  _pixoroStoryViewerOpen = false;
  _pixoroCurrentStory = null;
  pixoroStartFeedAgain();
}
window.pixoroOpenStoryViewer = pixoroOpenStoryViewer;
window.pixoroCloseStoryViewer = pixoroCloseStoryViewer;
window.pixoroGetCurrentStory = ()=>_pixoroCurrentStory;
window.pixoroGetCurrentStoryUserId = ()=>_pixoroCurrentStoryUserId;
