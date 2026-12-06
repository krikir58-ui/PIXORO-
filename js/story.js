// ===== PIXORO STORY.JS - v1222 - STORY ROW MATTUM da - VIEWER ILLA da =====
// ✅ Un v1219 Code Dhaan da - Story Row Bug Mattum Fix da
// ✅ Viewer - js/story-viewer.js la Dhaan da - Inga Illa da
// ✅ Edit - js/story-edit.js la da - Viewers - js/story-viewers.js la da
// ✅ story.js la - pixoroOpenStoryViewer Function Irukka Koodaadhu da
// ✅ Core = Logic da - Base = Colour da - Feed = Size da - Story.js = Render Mattum da
// ✅ Alert / Prompt / Confirm - Edhuvum Illa da
// ✅ Inline Colour ILLA da - linear-gradient Pink ELLAAM Kill da
// ✅ STEP 1 - Story Illa = story-ring-none da
// ✅ STEP 2 - Story Potta + Paakala = story-ring-unseen da
// ✅ STEP 3 - Story Paathutta = story-ring-seen da
// ✅ v1222 FIX - onclick String Illa da - Delegation Mattum da - Flicker Illa da
// ✅ v1222 FIX - Viewer Open na Feed Refresh Aagaadhu da - Upload Panna Udane Add Aagum da

// ✅ v1222 - ELLA PAGE layum - Story Circle Thotta - Story Open Aagum da - Delegation da
// ✅ Home / Profile / Reels / Search / DM - Ella Page layum Work Aagum da
document.addEventListener('click', function(e){
  let t = e.target.closest('[data-story-user-id], .sRing, .sAddWrap, #myStoryRing, .pfpRing, .profile-pfp-wrap, .reel-pfp-wrap, .followRowRing');
  if(!t) return;
  // ✅ + Button Thotta - Upload ku Poo da - Viewer Open Aagaadhu da
  if(e.target.closest('.sAddPlus')) return;
  let uid = t.getAttribute('data-story-user-id') || t.getAttribute('data-user-id') || '';
  if(!uid && (t.id==='myStoryRing' || t.classList.contains('sAddWrap'))) uid = window.ME_ID || '';
  if(!uid) return;
  // ✅ My Story - Story Illana Upload ku Poo da - Story Irundha Viewer ku Poo da
  if(String(uid) === String(window.ME_ID) && !window._PIXORO_HAS_MY_STORY){
    e.preventDefault(); e.stopPropagation();
    location.href = './create.html?mode=story&v=1222';
    return;
  }
  e.preventDefault(); e.stopPropagation();
  // ✅ Viewer - Thani File la Irundhu Call Pannu da - story.js la Viewer Illa da
  if(typeof window.pixoroOpenStoryViewer === 'function') window.pixoroOpenStoryViewer(uid);
});

let _pixoroStoryLoading = false;
let _pixoroStoryLastHtml = '';

async function loadStories(){
  // ✅ v1222 FIX - Viewer Open na Refresh Pannaadha da - Idhu Dhaan Flicker Fix da
  if(window._pixoroFeedPaused) return;
  if(_pixoroStoryLoading) return;
  _pixoroStoryLoading = true;
  try{
    let bar = document.getElementById('storyRow') || document.getElementById('storyBox') || document.getElementById('storyBar');
    if(!bar){
      try{ if(typeof window.pixoroPaintStoryRings==='function') window.pixoroPaintStoryRings(); }catch(e){}
      return;
    }

    function isRealPhoto(u){
      if(!u) return false;
      u = String(u);
      if(u.length < 20) return false;
      if(u.includes('ui-avatars')) return false;
      if(u.endsWith('/')) return false;
      if(u.includes('placeholder')) return false;
      return true;
    }

    function getMyPhotoFromPage(){
      if(isRealPhoto(window.MY_PFP)) return window.MY_PFP;
      if(isRealPhoto(window.ME_PFP)) return window.ME_PFP;
      try{
        let saved = JSON.parse(localStorage.getItem('pixoro_user') || '{}');
        if(isRealPhoto(saved.avatar_url)) return saved.avatar_url;
        if(isRealPhoto(saved.photo)) return saved.photo;
        if(isRealPhoto(saved.avatar)) return saved.avatar;
      }catch(e){}
      return '';
    }

    function paintMyPhoto(){
      let photo = getMyPhotoFromPage();
      if(!photo) return false;
      let img = document.getElementById('myStoryImg');
      let letter = document.getElementById('myStoryLetter');
      if(img){
        if(img.src !== photo) img.src = photo;
        img.style.display = 'block';
        img.onerror = () => { img.style.display = 'none'; if(letter) letter.style.display = 'grid'; };
      }
      if(letter) letter.style.display = 'none';
      return true;
    }

    // ✅ STEP 1 - First Placeholder - Ring Illa da - story-ring-none Dhaan da
    // ✅ v1222 FIX - Placeholder ah 1 Vaati Mattum Poo du da - Full List Vandha Apuram 1 Vaati Dhaan innerHTML da
    let placeholderHtml = `<div class="sItem" data-story-upload="1">
      <div id="myStoryRing" class="sAddWrap story-ring-none" data-story-user-id="" style="position:relative;width:74px;height:74px;overflow:hidden">
        <img id="myStoryImg" class="sAddImg" src="" style="position:absolute;top:0;left:0;width:74px;height:74px;border-radius:50%;object-fit:cover;display:none">
        <div class="sLetter avaLetterHome" id="myStoryLetter" style="position:absolute;top:0;left:0;display:none;width:74px;height:74px;border-radius:50%;place-items:center;font-weight:900;font-size:22px;color:#fff">G</div>
        <div class="sAddPlus" style="position:absolute;bottom:2px;right:2px;width:22px;height:22px;background:#fff;border:2px solid #000;border-radius:50%;display:grid;place-items:center;font-weight:900;color:#000;z-index:10">+</div>
      </div>
      <div class="sName">My Story</div></div>`;
    // ✅ Bar Empty na Mattum Placeholder Poo du da - Already Irundha Flicker Pannaadha da
    if(!bar.innerHTML.trim()){ bar.innerHTML = placeholderHtml; bar.style.display = 'flex'; }

    let s = null;
    for(let i=0;i<20;i++){ s = window.getSupa ? window.getSupa() : window.supa; if(s) break; await new Promise(r=> setTimeout(r, 200)); }
    if(!s) return;
    if(!window.ME_ID){ try{ let {data:{session}} = await s.auth.getSession(); if(session) window.ME_ID = session.user.id; }catch(e){} }

    let since = new Date(Date.now() - 24*60*60*1000).toISOString();
    let {data} = await s.from('stories').select('*').gte('created_at', since).order('created_at',{ascending:false}).limit(50);
    let list = data || [];
    let byUser = {};
    list.forEach(st=>{ let k = String(st.user_id||st.username); if(!byUser[k]) byUser[k] = []; byUser[k].push(st); });
    let profMap = {};
    try{ let r = await s.from('profiles').select('id,username,avatar_url').limit(200); (r.data||[]).forEach(p=>{ profMap[String(p.id)] = p; }); }catch(e){}

    let myAvatar = getMyPhotoFromPage();
    let myName = window.ME_RAW || 'You';
    try{
      const { data: { user } } = await s.auth.getUser();
      if(user){
        if(!window.ME_ID) window.ME_ID = user.id;
        const { data: prof } = await s.from('profiles').select('avatar_url,username').eq('id', user.id).single();
        if(prof){
          let p = String(prof.avatar_url || '').trim();
          if(isRealPhoto(p)){ myAvatar = p; window.MY_PFP = p; window.ME_PFP = p; }
          if(prof.username) myName = prof.username;
        }
      }
    }catch(e){}

    let myFirst = String(myName || 'G').replace(/^@+/,'').charAt(0).toUpperCase();
    let myImg = `<img id="myStoryImg" class="sAddImg" src="${String(myAvatar).replace(/"/g,'')}" style="position:absolute;top:0;left:0;width:74px;height:74px;border-radius:50%;object-fit:cover;display:${isRealPhoto(myAvatar) ? 'block' : 'none'}" onerror="this.style.display='none';let l=document.getElementById('myStoryLetter');if(l)l.style.display='grid'">`;
    let myLetterHtml = `<div class="sLetter avaLetterHome" id="myStoryLetter" style="position:absolute;top:0;left:0;display:${isRealPhoto(myAvatar) ? 'none' : 'grid'};width:74px;height:74px;border-radius:50%;place-items:center;font-weight:900;font-size:22px;color:#fff">${myFirst}</div>`;
    let myHasStory = !!byUser[String(window.ME_ID)];
    window._PIXORO_HAS_MY_STORY = myHasStory;
    let myRingCls = 'story-ring-none';
    try{ if(typeof pixoroGetMyStoryRing === 'function') myRingCls = await pixoroGetMyStoryRing(); else if(typeof window.pixoroGetMyStoryRing === 'function') myRingCls = await window.pixoroGetMyStoryRing(); }catch(e){}
    if(!['story-ring-none','story-ring-unseen','story-ring-seen'].includes(myRingCls)) myRingCls = myHasStory ? 'story-ring-unseen' : 'story-ring-none';
    if(myHasStory) myRingCls = 'story-ring-unseen';
    // ✅ v1222 FIX - onclick String Kill da - data-story-user-id Mattum da - Delegation Dhaan Handle Pannum da
    // ✅ + Button - Story Irundha Maraikkum da - Illana Kaamikkum da
    let html = `<div class="sItem">
      <div id="myStoryRing" class="sAddWrap ${myRingCls}" data-story-user-id="${window.ME_ID}" style="position:relative;width:74px;height:74px;overflow:hidden">${myImg}${myLetterHtml}<div class="sAddPlus" style="position:absolute;bottom:2px;right:2px;width:22px;height:22px;background:#fff;border:2px solid #000;border-radius:50%;display:${myRingCls === 'story-ring-none' ? 'grid' : 'none'};place-items:center;font-weight:900;color:#000;z-index:10">+</div></div>
      <div class="sName">My Story</div></div>`;

    for(let k of Object.keys(byUser)){
      if(k === String(window.ME_ID)) continue;
      let arr = byUser[k]; let first = arr[0];
      let uname = String(first.username || profMap[k]?.username || 'user').replace(/^@+/,'').toLowerCase();
      let prof = profMap[k] || {};
      let avatar = String(prof.avatar_url || '').trim();
      let letter = uname.charAt(0).toUpperCase();
      let imgHtml = isRealPhoto(avatar) ? `<img src="${String(avatar).replace(/"/g,'')}" draggable="false" oncontextmenu="return false" style="position:absolute;top:0;left:0;width:100%;height:100%;border-radius:50%;object-fit:cover" onerror="this.remove();this.parentElement.querySelector('.sLetter2').style.display='grid'">` : '';
      let letterHtml = `<div class="sLetter2" style="position:absolute;top:0;left:0;display:${isRealPhoto(avatar) ? 'none' : 'grid'};width:100%;height:100%;border-radius:50%;place-items:center;font-weight:900;font-size:22px;color:#fff">${letter}</div>`;
      let ringCls = 'story-ring-unseen';
      try{ if(typeof pixoroGetStoryRing === 'function') ringCls = await pixoroGetStoryRing(first.user_id); else if(typeof window.pixoroGetStoryRing === 'function') ringCls = await window.pixoroGetStoryRing(first.user_id); }catch(e){}
      if(!['story-ring-none','story-ring-unseen','story-ring-seen'].includes(ringCls)) ringCls = 'story-ring-unseen';
      // ✅ v1222 FIX - onclick Kill da - data-story-user-id Mattum da
      html += `<div class="sItem">
        <div class="sRing ${ringCls}" data-story-user-id="${first.user_id}" style="width:74px;height:74px;border-radius:50%"><div class="sRingInner" style="position:relative;width:100%;height:100%;border-radius:50%;background:#000;padding:2px;overflow:hidden">${imgHtml}${letterHtml}</div></div>
        <div class="sName">${String(uname).replace(/</g,'&lt;')}</div></div>`;
    }

    // ✅ v1222 FIX - HTML Maarina Mattum innerHTML Pannu da - Maaralana Flicker Pannaadha da
    if(html !== _pixoroStoryLastHtml){
      bar.innerHTML = html;
      _pixoroStoryLastHtml = html;
    }
    bar.style.display = 'flex';
    paintMyPhoto();

    try{
      if(typeof window.pixoroPaintStoryRings === 'function') window.pixoroPaintStoryRings();
      else if(typeof pixoroPaintStoryRings === 'function') pixoroPaintStoryRings();
    }catch(e){}

    let outer = document.getElementById('storyBar'); if(outer) outer.style.display = 'flex';
    let box = document.getElementById('storyBox'); if(box) box.style.display = 'flex';
  }catch(e){} finally{ _pixoroStoryLoading = false; }
}
window.loadStories = loadStories;
window.pixoroLoadStoryRow = loadStories;

// ✅ v1222 - Upload Panna Apuram - Keela / Mela Story Ring la Udane Add Aagum da - Page Reload Illa da - Flicker Illa da
// ✅ create.html la Upload Mudinja Apuram - Idha Call Pannidu da: pixoroAfterStoryUpload(newStory)
// ✅ Illana - localStorage la pixoro_story_just_uploaded = 1 nu Vechutta - Home ku Vandha Udane Load Aagum da
async function pixoroAfterStoryUpload(newStory){
  try{ localStorage.setItem('pixoro_story_just_uploaded','1'); }catch(e){}
  // ✅ Already Home la Irundha - Udane Load Pannidu da - Viewer Open na Mattum Vendaam da
  if(!window._pixoroFeedPaused){
    _pixoroStoryLastHtml = ''; // ✅ Force Refresh - Puthu Story Add Aaganum da
    await loadStories();
  }
  if(typeof pixoroToast === 'function') pixoroToast('Story Posted da');
}
window.pixoroAfterStoryUpload = pixoroAfterStoryUpload;

if(document.readyState === 'loading'){ document.addEventListener('DOMContentLoaded', ()=> loadStories()); } else { loadStories(); }
// ✅ v1222 FIX - Viewer Open na Refresh Pannaadha da - Flicker Fix da
document.addEventListener('visibilitychange', ()=>{ if(!document.hidden && !window._pixoroFeedPaused) loadStories(); });
window.addEventListener('focus', ()=>{ if(!window._pixoroFeedPaused) loadStories(); });
// ✅ v1222 FIX - setInterval 1s Kill da - 3s ku Check Pannu da - Upload Flag Irundha Mattum Load Pannu da
setInterval(()=>{ try{ if(localStorage.getItem('pixoro_story_just_uploaded')==='1'){ localStorage.removeItem('pixoro_story_just_uploaded'); _pixoroStoryLastHtml=''; if(!window._pixoroFeedPaused) loadStories(); } }catch(e){} }, 3000);
