// ===== PIXORO STORY-VIEWER.JS - v1224 - FINAL - OWNER vs VIEWER THANI da =====
// ✅ Un v1222 Code Dhaan da - Settings Remove + Pencil Fix + Thani Setting da
// ✅ Killa Owner: Viewers + Pencil Mattum da - Settings Illa da - More Illa da
// ✅ Pencil: Background Illa da - Border Illa da - Outline SVG Mattum da - White Colour da
// ✅ Privacy: Owner oda Profile Setting Dhaan da - Thani Thani da - Global Illa da
// ✅ Safety: Viewer ku Mattum - Block / Report / Mute / Hide - Real Server da
// ✅ New: Poll + Screenshot + Replay - Owner ku Mattum Count Theriyum da

let _pixoroStoryViewerOpen = false;
let _pixoroCurrentStory = null;
let _pixoroCurrentStoryUserId = '';
let _pixoroStoryTimer = null;

function pixoroStopFeedFlicker(){ try{ document.body.style.overflow='hidden'; }catch(e){} window._pixoroFeedPaused = true; }
function pixoroStartFeedAgain(){ try{ document.body.style.overflow=''; }catch(e){} window._pixoroFeedPaused = false; if(typeof loadStories==='function') loadStories(); }

async function pixoroOpenStoryViewer(userId){
  if(!userId || _pixoroStoryViewerOpen) return;
  _pixoroStoryViewerOpen = true;
  _pixoroCurrentStoryUserId = String(userId);
  pixoroStopFeedFlicker();
  try{
    let s = window.getSupa ? window.getSupa() : window.supa;
    if(!s){ _pixoroStoryViewerOpen = false; pixoroStartFeedAgain(); return; }

    // ✅ THANi SETTING - Owner oda Profile la Irundhu Edukku da - Viewer oda Setting Illa da - Global localStorage Illa da
    let ownerSet = { whoCan:'everyone', whoReply:'everyone', theme:'auto', timer:'24h' };
    try{
      let {data:ownerProf} = await s.from('profiles').select('story_privacy,story_reply,story_theme,story_timer').eq('id', userId).single();
      if(ownerProf){
        if(ownerProf.story_privacy) ownerSet.whoCan = ownerProf.story_privacy;
        if(ownerProf.story_reply) ownerSet.whoReply = ownerProf.story_reply;
        if(ownerProf.story_theme) ownerSet.theme = ownerProf.story_theme;
        if(ownerProf.story_timer) ownerSet.timer = ownerProf.story_timer;
      }
    }catch(e){
      try{ let cur = JSON.parse(localStorage.getItem('pixoro_story_settings')||'{}'); if(cur.whoCan) ownerSet.whoCan = cur.whoCan; if(cur.whoReply) ownerSet.whoReply = cur.whoReply; }catch(_){}
    }

    let isMe = String(userId) === String(window.ME_ID);

    // ✅ PRIVACY CHECK - Close Friends na - Close Friend Illana Story Kaamikkaadhu da
    if(!isMe && ownerSet.whoCan === 'close'){
      let isCF = false;
      try{ let {data:cf} = await s.from('close_friends').select('id').eq('user_id', userId).eq('friend_id', window.ME_ID).maybeSingle(); if(cf) isCF = true; }catch(e){}
      try{ if(!isCF){ let arr = JSON.parse(localStorage.getItem('pixoro_close_friends')||'[]'); if(arr.includes(String(window.ME_ID))) isCF = true; } }catch(_){}
      if(!isCF){ _pixoroStoryViewerOpen=false; pixoroStartFeedAgain(); if(typeof pixoroToast==='function') pixoroToast('Close Friends Mattum Paakkalam da'); return; }
    }

    let since = new Date(Date.now() - 24*60*60*1000).toISOString();
    let {data} = await s.from('stories').select('*').eq('user_id', userId).gte('created_at', since).order('created_at',{ascending:false}).limit(10);
    if(!data || !data.length){
      _pixoroStoryViewerOpen = false; pixoroStartFeedAgain();
      if(isMe) location.href = './create.html?mode=story&v=1224';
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
    let first = uname.charAt(0).toUpperCase();
    let pfpHtml = pfp
      ? '<img src="'+pfp+'" style="width:36px;height:36px;border-radius:50%;object-fit:cover;border:2px solid #fff">'
      : '<span style="width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:#FF2DCC;color:#fff;font-weight:900;font-size:16px;border:2px solid #fff">'+first+'</span>';
    let smallPfpHtml = pfp
      ? '<img src="'+pfp+'" style="width:100%;height:100%;object-fit:cover">'
      : '<span style="display:grid;place-items:center;width:100%;height:100%;background:#FF2DCC;color:#fff;font-weight:900;font-size:13px">'+first+'</span>';

    let viewCount = 0;
    try{
      let r = await s.from('story_views').select('id',{count:'exact',head:true}).eq('story_id', st.id);
      if(typeof r.count === 'number') viewCount = r.count;
      else { let a = JSON.parse(localStorage.getItem('pixoro_story_views_'+st.id)||'[]'); viewCount = a.length; }
    }catch(e){ try{ let a = JSON.parse(localStorage.getItem('pixoro_story_views_'+st.id)||'[]'); viewCount = a.length; }catch(_){} }

    let old = document.getElementById('pixoroStoryViewer'); if(old) old.remove();
    let oldMenu = document.getElementById('pixoroStoryMenu'); if(oldMenu) oldMenu.remove();
    let div = document.createElement('div'); div.id = 'pixoroStoryViewer';
    div.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000;display:flex;align-items:center;justify-content:center;flex-direction:column;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none';
    div.addEventListener('contextmenu', e=>{ e.preventDefault(); e.stopPropagation(); return false; });

    let captionHtml = '';
    if(st.caption){
      captionHtml = '<div id="pixoroStoryCaption" style="position:absolute;bottom:66px;left:14px;right:14px;z-index:6;color:#fff;font-size:13px;line-height:1.4;text-shadow:0 1px 4px #000;white-space:pre-wrap;pointer-events:none">'+String(st.caption).replace(/</g,'&lt;')+'</div>';
    }

    // ✅ ELLA ICON um Outline SVG da - fill="none" da - Background Illa da
    let eyeSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>';
    // ✅ PENCIL - Outline Mattum da - Background Illa da
    let editSvg = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>';
    let heartSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12.5L12 20l-7.5-7.5A5 5 0 0 1 12 5.5a5 5 0 0 1 7.5 7z"/></svg>';
    let shareSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>';

    // ✅ POLL - Owner Vechirundha Mattum Varum da - Owner Vekkala na Varaadhu da
    let pollHtml = '';
    if(st.poll_question){
      if(isMe){
        pollHtml = '<div style="position:absolute;bottom:66px;left:14px;right:14px;z-index:6;color:#fff;font-size:12px;text-align:center;background:rgba(0,0,0,.4);backdrop-filter:blur(8px);padding:8px;border-radius:99px">'+String(st.poll_question).replace(/</g,'&lt;')+' • Yes '+(st.poll_yes||0)+' / No '+(st.poll_no||0)+'</div>';
        captionHtml = ''; // ✅ Poll Irundha Caption ah Keela Kaamikkaadhu da - Poll Dhaan Kaamikkum da
      } else {
        pollHtml = '<div style="position:absolute;bottom:66px;left:14px;right:14px;z-index:6;display:flex;gap:8px"><button id="pixoroPollYes" style="flex:1;padding:10px;border-radius:99px;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.4);backdrop-filter:blur(8px);color:#fff;font-weight:800;font-size:13px">Yes • '+(st.poll_yes||0)+'</button><button id="pixoroPollNo" style="flex:1;padding:10px;border-radius:99px;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.4);backdrop-filter:blur(8px);color:#fff;font-weight:800;font-size:13px">No • '+(st.poll_no||0)+'</button></div>';
      }
    }

    let bottomHtml = '';
    if(isMe){
      // ✅ OWNER KILLA - 2 MATTUM da - Viewers + Pencil da - Settings Illa da - More Illa da - Delete Illa da
      // ✅ Pencil - background:transparent da - border:0 da - White Circle Illa da
      bottomHtml = '<div style="position:absolute;bottom:14px;left:12px;right:12px;z-index:5;display:flex;gap:8px;align-items:center">'
        + '<div id="pixoroStoryViewersBtn" style="flex:1;min-width:0;display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.25);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.35);border-radius:99px;padding:6px 10px;cursor:pointer">'
        + '<span style="width:24px;height:24px;display:grid;place-items:center;color:#fff;flex-shrink:0">'+eyeSvg+'</span>'
        + '<span style="color:#fff;font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+(viewCount>0?viewCount+' Viewed':'No Views Yet')+'</span>'
        + (st.screenshot_count ? '<span style="color:#FFD166;font-size:11px;font-weight:800;flex-shrink:0">• '+st.screenshot_count+' Shot</span>' : '')
        + (st.replay_count ? '<span style="color:#FFD166;font-size:11px;font-weight:800;flex-shrink:0">• '+st.replay_count+' Replay</span>' : '')
        + '</div>'
        + '<button id="pixoroStoryEditBtn" title="Edit" style="width:40px;height:40px;min-width:40px;border:0;background:transparent;display:grid;place-items:center;color:#fff;flex-shrink:0">'+editSvg+'</button>'
        + '</div>';
    } else {
      // ✅ VIEWER KILLA - Reply + Heart + Share da - Viewers / Pencil Theriyaadhu da
      // ✅ Owner Reply Off na - Reply Box Varaadhu da
      let replyBox = (ownerSet.whoReply === 'off') ? '' : '<input id="pixoroStoryReply" placeholder="Reply to '+uname+'..." style="flex:1;min-width:0;height:40px;padding:0 14px;border-radius:99px;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.25);backdrop-filter:blur(8px);color:#fff;outline:none;font-size:13px">';
      bottomHtml = '<div style="position:absolute;bottom:14px;left:12px;right:12px;z-index:5;display:flex;gap:8px;align-items:center">'
        + '<span style="width:32px;height:32px;min-width:32px;border-radius:50%;overflow:hidden;border:2px solid rgba(255,255,255,.85);flex-shrink:0;background:#222">'+smallPfpHtml+'</span>'
        + replyBox
        + '<button id="pixoroStoryLike" style="width:40px;height:40px;min-width:40px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.25);display:grid;place-items:center;color:#fff;flex-shrink:0">'+heartSvg+'</button>'
        + '<button id="pixoroStoryShareBtn" style="width:40px;height:40px;min-width:40px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.25);display:grid;place-items:center;color:#fff;flex-shrink:0">'+shareSvg+'</button>'
        + '</div>';
    }

    // ✅ MELA - Owner ku Settings Illa da - Viewer ku Mattum ⋮ Safety da
    let topRightHtml = '';
    if(!isMe){
      topRightHtml = '<button id="pixoroStoryMenuBtn" style="width:32px;height:32px;border-radius:50%;border:0;background:rgba(0,0,0,.25);color:#fff;display:grid;place-items:center;cursor:pointer;flex-shrink:0;font-size:20px;font-weight:900;line-height:1">⋮</button>';
    }

    div.innerHTML = '<div style="width:100%;max-width:420px;height:100%;max-height:760px;position:relative;background:#000;overflow:hidden">'
      + '<div style="position:absolute;top:12px;left:12px;right:12px;z-index:5;display:flex;gap:6px"><div style="flex:1;height:3px;background:#fff;border-radius:99px"></div></div>'
      + '<div style="position:absolute;top:22px;left:12px;right:12px;z-index:5;display:flex;gap:8px;align-items:center">'
      + '<div style="width:36px;height:36px;border-radius:50%;overflow:hidden;flex-shrink:0">'+pfpHtml+'</div>'
      + '<div style="flex:1;min-width:0"><div style="color:#fff;font-weight:800;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+uname+'</div><div style="color:rgba(255,255,255,.7);font-size:11px">'+(ownerSet.whoCan==='close'?'Close Friends • ':'')+'Now • Pixoro</div></div>'
      + topRightHtml
      + '<button id="pixoroStoryClose" style="width:32px;height:32px;border-radius:50%;border:0;background:rgba(255,255,255,.9);font-size:18px;font-weight:900;flex-shrink:0">×</button></div>'
      + (isVid ? '<video src="'+media+'" autoplay loop playsinline style="width:100%;height:100%;object-fit:cover"></video>' : '<img src="'+media+'" draggable="false" oncontextmenu="return false" ondragstart="return false" style="width:100%;height:100%;object-fit:cover;-webkit-touch-callout:none;user-select:none">')
      + '<div style="position:absolute;bottom:0;left:0;right:0;height:110px;background:linear-gradient(to top, rgba(0,0,0,.65), transparent);pointer-events:none"></div>'
      + captionHtml + pollHtml + bottomHtml + '</div>';
    document.body.appendChild(div);

    let closeFn = ()=>{ div.remove(); let m=document.getElementById('pixoroStoryMenu'); if(m) m.remove(); _pixoroStoryViewerOpen = false; _pixoroCurrentStory = null; pixoroStartFeedAgain(); };
    document.getElementById('pixoroStoryClose').addEventListener('click', closeFn);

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
    if(viewBtn) viewBtn.addEventListener('click', e=>{ e.stopPropagation(); if(typeof pixoroOpenStoryViewers === 'function') pixoroOpenStoryViewers(st.id); });
    let replyInp = document.getElementById('pixoroStoryReply');
    if(replyInp) replyInp.addEventListener('keydown', async e=>{ if(e.key === 'Enter' && replyInp.value.trim()){ let txt=replyInp.value.trim(); replyInp.value=''; replyInp.placeholder='Sent'; try{ if(window.ME_ID) await s.from('story_replies').insert({story_id:st.id, user_id:window.ME_ID, text:txt}); }catch(_){} } });
    let py = document.getElementById('pixoroPollYes');
    if(py) py.addEventListener('click', async ()=>{ try{ await s.from('stories').update({poll_yes:(st.poll_yes||0)+1}).eq('id',st.id); if(typeof pixoroToast==='function') pixoroToast('Voted Yes da'); }catch(e){} });
    let pn = document.getElementById('pixoroPollNo');
    if(pn) pn.addEventListener('click', async ()=>{ try{ await s.from('stories').update({poll_no:(st.poll_no||0)+1}).eq('id',st.id); if(typeof pixoroToast==='function') pixoroToast('Voted No da'); }catch(e){} });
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

// ✅ DELETE CONFIRM - Edit la Irundhu Dhaan Varum da - Killa la Illa da
function pixoroConfirmDeleteStory(){
  let old=document.getElementById('pixoroStoryDeleteSheet'); if(old) old.remove();
  let m=document.createElement('div'); m.id='pixoroStoryDeleteSheet';
  m.style.cssText='position:fixed;inset:0;z-index:100002;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center';
  m.addEventListener('click', e=>{ if(e.target===m) m.remove(); });
  let box=document.createElement('div'); box.style.cssText='width:100%;max-width:420px;background:#111;border-radius:20px 20px 0 0;padding:16px';
  box.addEventListener('click', e=>e.stopPropagation());
  box.innerHTML = '<div style="width:40px;height:4px;background:#333;border-radius:99px;margin:0 auto 12px"></div><div style="color:#fff;font-weight:900;font-size:16px">Delete Story?</div><div style="color:#888;font-size:12px;margin:6px 0 14px">Idha Delete Panna - Thirumba Varaadhu da</div>';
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

// ✅ SETTINGS - Story la Illa da - Yaaravadhu Pazhaya Code la Call Panna - Profile ku Poidum da - Break Aagaadhu da
function pixoroOpenStorySettings(){ pixoroOpenProfileSettings(); }
window.pixoroOpenStorySettings = pixoroOpenStorySettings;
function pixoroOpenProfileSettings(){
  pixoroCloseStoryViewer();
  location.href = './profile.html?v=1224#story-settings';
}
window.pixoroOpenProfileSettings = pixoroOpenProfileSettings;
// ✅ Profile la Save Panna - Thani Thani da - En ID ku Mattum da
async function pixoroSetStorySetting(type, val){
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

// ✅ Vera Story - ⋮ Menu da - Block / Report / Mute / Hide da - Real Server da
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
  pixoroCloseStoryViewer(); if(typeof pixoroToast==='function') pixoroToast(uname+' Blocked da');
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
  pixoroCloseStoryViewer(); if(typeof pixoroToast==='function') pixoroToast(uname+' Story Muted da');
}
window.pixoroMuteStoryUser = pixoroMuteStoryUser;
async function pixoroHideStoryUser(userId, uname){
  try{ let s=window.getSupa?window.getSupa():window.supa; if(s && window.ME_ID && _pixoroCurrentStory) await s.from('story_hides').insert({user_id:window.ME_ID, story_id:_pixoroCurrentStory.id}); }catch(e){}
  pixoroCloseStoryViewer(); if(typeof pixoroToast==='function') pixoroToast('Story Hidden da');
}
window.pixoroHideStoryUser = pixoroHideStoryUser;
function pixoroCopyStoryLink(){ try{ navigator.clipboard.writeText(location.origin + '/index.html'); }catch(e){} if(typeof pixoroToast==='function') pixoroToast('Link Copied da'); }
window.pixoroCopyStoryLink = pixoroCopyStoryLink;

function pixoroCloseStoryViewer(){
  let v = document.getElementById('pixoroStoryViewer'); if(v) v.remove();
  let m = document.getElementById('pixoroStoryMenu'); if(m) m.remove();
  _pixoroStoryViewerOpen = false; _pixoroCurrentStory = null;
  pixoroStartFeedAgain();
}
window.pixoroOpenStoryViewer = pixoroOpenStoryViewer;
window.pixoroCloseStoryViewer = pixoroCloseStoryViewer;
window.pixoroGetCurrentStory = ()=>_pixoroCurrentStory;
window.pixoroGetCurrentStoryUserId = ()=>_pixoroCurrentStoryUserId;
