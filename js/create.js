function getSupa(){
  if(typeof window.pixoroGetSupa==='function'){ try{ let s=window.pixoroGetSupa(); if(s&&s.auth) return s; }catch(e){} }
  if(typeof window.getSupa==='function'){ try{ let s=window.getSupa(); if(s&&s.auth) return s; }catch(e){} }
  return window.supa || null;
}
function pixoroMeId(session){
  return session?.user?.id || '';
}
async function pixoroMeName2(session){
  let supa=getSupa();
  let uid=session?.user?.id||'';
  try{
    let r=await supa.from('profiles').select('username').eq('id',uid).maybeSingle();
    if(r.data?.username) return r.data.username;
  }catch(e){}
  return localStorage.getItem('pixoro_username')||session?.user?.email?.split('@')[0]||'user';
}
function pixoroMeName(session){
  return localStorage.getItem('pixoro_username')||session?.user?.email?.split('@')[0]||'user';
}
async function drawStickerOnCanvas(ctx,W,H){
  let src = stickerImgUrl || activeStickers[0]?.image_url || '';
  if(!src) return;
  try{
    let el=document.getElementById('ovStick');
    let leftPct=50, topPct=55, sc=1, rot=0;
    if(el && el.style.left) leftPct=parseFloat(el.style.left)||50;
    if(el && el.style.top) topPct=parseFloat(el.style.top)||55;
    if(activeStickers[0]){ sc=activeStickers[0].scale||1; rot=activeStickers[0].rotation||0; }
    await new Promise((res)=>{
      let s=new Image(); s.crossOrigin='anonymous';
      s.onload=()=>{ let sw=W*0.22*sc, sh=sw; ctx.save(); ctx.translate(W*leftPct/100, H*topPct/100); ctx.rotate(rot*Math.PI/180); ctx.drawImage(s, -sw/2, -sh/2, sw, sh); ctx.restore(); res(); };
      s.onerror=()=>res(); s.src=src;
    });
  }catch(e){}
}
async function makeCompressedBlob(){
  return await new Promise(res=>{
    let img = new Image();
    img.onload = async ()=>{
      let W=1080, H=(type==='reels'||type==='story') ? 1920 : 1350;
      let cc = document.createElement('canvas'); cc.width=W; cc.height=H;
      let ctx = cc.getContext('2d'); ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H);
      ctx.filter = buildFilter();
      let sc = Math.max(W/img.width, H/img.height) * zoom;
      let dw = img.width*sc, dh = img.height*sc;
      ctx.drawImage(img, (W-dw)/2 + panX*2, (H-dh)/2 + panY*2, dw, dh);
      ctx.filter='none';
      if(text){ ctx.font='900 60px '+fontF; ctx.textAlign='center'; ctx.fillStyle=tfColor; ctx.fillText(text, W/2, H*0.35); }
      await drawStickerOnCanvas(ctx,W,H);
      cc.toBlob(b=>res(b||file), 'image/jpeg', 0.82);
    };
    img.onerror = ()=> res(file);
    img.src = url;
  });
}
async function shareStory(mode){
  if(!url || !file){ toast('Photo / Video Select Pannu'); return; }
  if(uploading) return; uploading=true; toast('Story Uploading...');
  try{
    let supa=getSupa(); if(!supa) throw new Error('Supabase connect aagala');
    let {data:{session}}=await supa.auth.getSession(); if(!session){ location.href='./login.html'; return; }
    let MEID=pixoroMeId(session);
    let ME=await pixoroMeName2(session);
    if(!MEID) throw new Error('User ID illa da - Login pannu da');
    let blob=file;
    let stickersToSave=getStickersForSave();
    if(kind!=='video'){ blob = await makeCompressedBlob(); }
    let ext=kind==='video'?'mp4':'jpg'; let fn=MEID+'/'+Date.now()+'.'+ext;
    let bucket='stories';
    let up=await supa.storage.from(bucket).upload(fn,blob,{contentType:kind==='video'?'video/mp4':'image/jpeg'});
    if(up.error){ bucket='posts'; up=await supa.storage.from(bucket).upload(fn,blob,{contentType:kind==='video'?'video/mp4':'image/jpeg'}); }
    if(up.error) throw new Error('Storage: '+up.error.message);
    let ud=supa.storage.from(bucket).getPublicUrl(fn);
    let publicUrl=ud.data.publicUrl;
    let cap = captionVal || document.getElementById('storyCap')?.value || '';
    if(mode==='close') cap = cap ? '[Close Friends] '+cap : '[Close Friends]';
    let expires = new Date(Date.now()+24*60*60*1000).toISOString();
    let fullRow = { user_id:MEID, username:ME, media_url:publicUrl, image_url:publicUrl, media_type:kind, caption:cap, song:song, stickers:stickersToSave, expires_at:expires };
    let {data:inserted, error} = await supa.from('stories').insert(fullRow).select().single();
    if(error){
      let minRow = { user_id:MEID, username:ME, media_url:publicUrl, media_type:kind, caption:cap, expires_at:expires };
      let r2 = await supa.from('stories').insert(minRow).select().single();
      if(r2.error) throw new Error(r2.error.message);
      inserted = r2.data;
    }
    clearOwnStoryViewed(MEID, ME);
    localStorage.setItem('pixoro_story_just_uploaded','1');
    localStorage.removeItem('pixoro_story_ring_cache');
    localStorage.removeItem('pixoro_stories_cache');
    window._PIXORO_STORY_RING_CACHE={};
    toast('Story Uploaded 🔥'); uploading=false;
    setTimeout(()=>location.href='./index.html?v=1383',800);
  }catch(e){ uploading=false; toast('Story Error: '+e.message); }
}
async function saveToServer(isDraft){
  let supa=getSupa(); if(!supa) throw new Error('Supabase connect aagala');
  let {data:{session}}=await supa.auth.getSession(); if(!session){location.href='./login.html';return false;}
  let MEID=pixoroMeId(session);
  let ME=await pixoroMeName2(session);
  if(!MEID) throw new Error('User ID illa da - Login pannu da');
  let blob;
  let stickersToSave=getStickersForSave();
  if(kind==='video'){blob=file;}
  else{blob=await makeCompressedBlob();}
  let folder=type==='story'?'stories':type==='reels'?'reels':'posts';
  let ext=kind==='video'?'mp4':'jpg';
  let fn=MEID+'/'+Date.now()+(isDraft?'-draft':'')+'.'+ext;
  let up=await supa.storage.from(folder).upload(fn,blob,{contentType:kind==='video'?'video/mp4':'image/jpeg'});
  if(up.error && (folder==='reels'||folder==='stories')){
    folder='posts';
    up=await supa.storage.from(folder).upload(fn,blob,{contentType:kind==='video'?'video/mp4':'image/jpeg'});
  }
  if(up.error) throw new Error('Storage: '+up.error.message);
  let ud=supa.storage.from(folder).getPublicUrl(fn);
  let publicUrl=ud.data.publicUrl;
  if(isDraft){
    let {error}=await supa.from('drafts').insert({user_id:MEID,media_url:publicUrl,media_type:type,caption:captionVal||'',crop_zoom:zoom,crop_x:panX,crop_y:panY});
    if(error){
      let r2=await supa.from('drafts').insert({user_id:MEID,media_url:publicUrl,media_type:type,caption:captionVal||''});
      if(r2.error) throw new Error(r2.error.message);
    }
    return true;
  }
  if(type==='story'){
    let expires=new Date(Date.now()+24*60*60*1000).toISOString();
    let fullRow={user_id:MEID,username:ME,media_url:publicUrl,image_url:publicUrl,media_type:kind,caption:captionVal||'',song:song,stickers:stickersToSave,expires_at:expires};
    let {error}=await supa.from('stories').insert(fullRow);
    if(error){
      let minRow={user_id:MEID,username:ME,media_url:publicUrl,media_type:kind,caption:captionVal||'',expires_at:expires};
      let r2=await supa.from('stories').insert(minRow);
      if(r2.error) throw new Error(r2.error.message);
    }
    clearOwnStoryViewed(MEID, ME);
    localStorage.setItem('pixoro_story_just_uploaded','1');
    localStorage.removeItem('pixoro_story_ring_cache');
    localStorage.removeItem('pixoro_stories_cache');
    window._PIXORO_STORY_RING_CACHE={};
    return true;
  }
  let isReel = (type==='reels');
  let properType = kind==='video' ? 'video' : 'image';
  let postRow = {
    user_id:MEID,
    username:ME,
    media_url:publicUrl,
    image_url: kind==='image' ? publicUrl : null,
    video_url: kind==='video' ? publicUrl : null,
    media_type: properType,
    is_reel: isReel,
    caption: captionVal||'Just Pixoro',
    location: loc||'',
    tagged_users: tag||'',
    song: song,
    privacy: aud,
    crop_zoom: zoom,
    crop_x: panX,
    crop_y: panY,
    is_draft: false,
    likes_count: 0,
    comments_count: 0
  };
  let {error}=await supa.from('posts').insert(postRow);
  if(error){
    let r2=await supa.from('posts').insert({user_id:MEID,username:ME,media_url:publicUrl,image_url:postRow.image_url,video_url:postRow.video_url,media_type:properType,is_reel:isReel,caption:captionVal||'Just Pixoro'});
    if(r2.error) throw new Error(r2.error.message);
  }
  if(isReel){
    try{
      await supa.from('reels').insert({user_id:MEID,username:ME,caption:captionVal||'',media_url:publicUrl,video_url:publicUrl,image_url:publicUrl,media_type:'video',likes_count:0,comments_count:0});
    }catch(e){}
  }
  return true;
}
async function startLive(){let supa=getSupa();if(!supa)return;let {data:{session}}=await supa.auth.getSession();if(!session){location.href='./login.html';return;}let MEID=pixoroMeId(session);let ME=await pixoroMeName2(session);let {error}=await supa.from('live_sessions').insert({user_id:MEID,username:ME,title:'Live',privacy:'Everyone',status:'live'});if(error){let r2=await supa.from('live_sessions').insert({user_id:MEID,username:ME,title:'Live',status:'live'});if(r2.error)toast('Live Start Aagala');else toast('Live Started');}else toast('Live Started');}
async function sharePost(){if(uploading)return;if(!file||!url){toast('Photo Add Pannu');return;}uploading=true;let btn=document.getElementById('shareBtnPost');if(btn){btn.innerText='Uploading...';btn.disabled=true;}let st=document.getElementById('status');if(st)st.innerText='Uploading...';try{await saveToServer(false);let sb=document.getElementById('successBox');if(sb)sb.classList.add('show');if(st)st.innerText='Server la Save aayiduchu!';if(btn)btn.innerText='Uploaded';toast('Uploaded');uploading=false;setTimeout(()=>location.href='./index.html?v=1383',1200);}catch(e){if(st)st.innerText='Error: '+e.message;if(btn){btn.innerText='Upload Post';btn.disabled=false;}uploading=false;toast('Error - Try Again');}}
async function saveDraftAndBack(){try{await saveToServer(true);toast('Draft Saved');}catch(e){toast('Draft Error: '+e.message);}showPage('pageHome');}
function cleanCreatePage(){
  document.querySelectorAll('.galTop,.galTabs,.bottomNav').forEach(el=>el.style.display='none');
  let live=document.querySelector('#modePill button[data-mode="live"]');
  if(live) live.style.display='none';
  let pv=document.getElementById('pvEmpty');
  if(pv){ pv.style.cursor='pointer'; pv.onclick=()=>document.getElementById('fileMulti')?.click(); }
  let stage=document.getElementById('pvStage');
  if(stage && !stage._tapBound){ stage._tapBound=true; stage.addEventListener('click',()=>{ if(!url) document.getElementById('fileMulti')?.click(); }); }
}
(function(){
  if(window._PIXORO_CREATE_INIT) return; window._PIXORO_CREATE_INIT=true;
  (async()=>{let supa=getSupa();if(!supa)return;let {data:{session}}=await supa.auth.getSession();if(!session)location.href='./login.html';})();
  _pushHist();
  showPage('pageHome');renderMedia();renderQuickBar();setMode('post');updatePreview();
  cleanCreatePage();
  setTimeout(cleanCreatePage,300);
  setTimeout(()=>{ cleanCreatePage(); try{ setMode(type); }catch(e){} },800);
})();
console.log('PIXORO CREATE v1383 LOADED ❤️');
