// ===== PIXORO AVATAR - v1173 - FINAL CORRECT DA - Flicker Illa da - Switch Fix da =====
// ✅ v1173 FIX - Vera Profile ku Un Photo Poda Koodadhu da - Active ID + Gmail da
window.PIXORO_AVATAR_MAP = window.PIXORO_AVATAR_MAP || {};
let _AVATAR_RUNNING = false;
function pixoroSetImgSafe(img, url){
  if(!img || !url) return;
  url = String(url).trim(); if(!url) return;
  if(url.includes('ui-avatars') || url.includes('placeholder')) return;
  if(img.src === url) { img.style.display='block'; return; }
  let pre = new Image();
  pre.onload = ()=>{
    img.src = url; img.style.display = 'block';
    try{ let wrap = img.parentElement; if(wrap){ let letter = wrap.querySelector('.pfpLetter, .avaLetterHome, .avatarLetter, .letter'); if(letter) letter.style.display='none'; } }catch(e){}
  };
  pre.onerror = ()=>{};
  pre.src = url;
}
function pixoroActiveAvatarId(){
  try{
    let a = localStorage.getItem('pixoro_active_id')||''; if(a) return a;
    // ✅ v1173 - Owned / Saved la Irundhu Edu da - Auth ID Illa da
    let owned = JSON.parse(localStorage.getItem('pixoro_owned_ids')||'[]'); if(owned.length) return String(owned[0]);
    let saved = JSON.parse(localStorage.getItem('pixoro_saved_accounts')||'[]'); if(saved.length) return String(saved[0].id);
  }catch(e){}
  return window.ME_ID || '';
}
window.pixoroActiveAvatarId = pixoroActiveAvatarId;
function pixoroGetAvatarClient(){
  try{ if(typeof window.pixoroProfileGetSupa==='function'){ let s=window.pixoroProfileGetSupa(); if(s&&s.auth) return s; } }catch(e){}
  try{ if(typeof window.getSupa==='function' && window.getSupa!==pixoroGetAvatarClient){ let s=window.getSupa(); if(s&&s.auth) return s; } }catch(e){}
  if(window.supa && window.supa.auth) return window.supa;
  if(window.__pixoroSupa && window.__pixoroSupa.auth) return window.__pixoroSupa;
  return null;
}
async function pixoroLoadAvatars(){
  if(_AVATAR_RUNNING) return; _AVATAR_RUNNING = true;
  let s = pixoroGetAvatarClient();
  if(!s){ _AVATAR_RUNNING = false; return; }
  try{
    // ✅ v1173 - avatar_url + photo_url + profile_pic Ellam Edu da - Oru Column Mattum Illa da
    let r = await s.from('profiles').select('id,avatar_url,photo_url,profile_pic,username,gmail,email').limit(500);
    (r.data||[]).forEach(p=>{
      let url = String(p.avatar_url || p.photo_url || p.profile_pic || '').trim();
      if(url && !url.includes('ui-avatars')){
        window.PIXORO_AVATAR_MAP[String(p.id)] = url;
        try{ localStorage.setItem('pixoro_avatar_'+p.id, url); }catch(e){}
      }
    });
    try{ let owned = window.MY_OWNED_PROFILES || []; owned.forEach(function(p){ let u = String(p.avatar_url||p.photo_url||p.profile_pic||'').trim(); if(u) window.PIXORO_AVATAR_MAP[String(p.id)] = u; }); }catch(e){}
    let myId = pixoroActiveAvatarId();
    // ✅ v1173 - Auth ID ah Thodadha da - Active ID Illana - Owned la Irundhu Edu da - Auth la Illa da
    if(!myId){
      try{ let saved = JSON.parse(localStorage.getItem('pixoro_user') || localStorage.getItem('pixoro_profile') || 'null'); if(saved?.id){ myId = saved.id; } }catch(e){}
    }
    let myPhoto = myId ? (window.PIXORO_AVATAR_MAP[String(myId)] || '') : '';
    if(!myPhoto && myId){ try{ myPhoto = localStorage.getItem('pixoro_avatar_'+myId)||''; }catch(e){} }
    if(!myPhoto && myId){
      try{ let {data} = await s.from('profiles').select('avatar_url,photo_url,profile_pic,gmail,email').eq('id', myId).single(); myPhoto = String(data?.avatar_url || data?.photo_url || data?.profile_pic || '').trim(); if(myPhoto) window.PIXORO_AVATAR_MAP[String(myId)] = myPhoto; if(data && (data.gmail||data.email)){ try{ localStorage.setItem('pixoro_gmail', String(data.gmail||data.email).toLowerCase()); }catch(e){} } }catch(e){}
    }
    if(myPhoto){
      window.MY_PFP = myPhoto; window.ME_PFP = myPhoto;
      try{ localStorage.setItem('pixoro_avatar_'+myId, myPhoto); }catch(e){}
      document.querySelectorAll('[data-avatar-user]').forEach(img=>{
        let uid = String(img.dataset.avatarUser || '');
        if(window.PIXORO_AVATAR_MAP[uid]) pixoroSetImgSafe(img, window.PIXORO_AVATAR_MAP[uid]);
        else if(String(myId) === uid) pixoroSetImgSafe(img, myPhoto);
      });
      document.querySelectorAll('img[data-user-id], img[data-uid]').forEach(img=>{
        let uid = String(img.dataset.userId || img.dataset.uid || '');
        if(window.PIXORO_AVATAR_MAP[uid]) pixoroSetImgSafe(img, window.PIXORO_AVATAR_MAP[uid]);
      });
      document.querySelectorAll('.reel-pfp-wrap img, .reelUserRow img, .rPfp img').forEach(img=>{
        let parent = img.closest('[data-owner], [data-user-id], .reelItem, .reel');
        let uid = parent?.dataset?.owner || parent?.dataset?.userId || '';
        if(uid && window.PIXORO_AVATAR_MAP[String(uid)]) pixoroSetImgSafe(img, window.PIXORO_AVATAR_MAP[String(uid)]);
      });
      document.querySelectorAll('#navPfp, .navPfp').forEach(nav=> pixoroSetImgSafe(nav, myPhoto));
      // ✅ v1173 CORRECT - Profile PFP - Sontha Profile na Mattum Un Photo da - Vera Profile na Avan Photo da
      let viewId = ''; try{ viewId = String(window.VIEW_PROFILE?.id || ''); }catch(e){}
      let isMyView = !viewId || String(viewId)===String(myId);
      if(isMyView){
        document.querySelectorAll('#profilePfp, #profileImg, .profilePfp, #pfpImg').forEach(el=> pixoroSetImgSafe(el, myPhoto));
      } else if(viewId && window.PIXORO_AVATAR_MAP[String(viewId)]){
        document.querySelectorAll('#profilePfp, #profileImg, .profilePfp, #pfpImg').forEach(el=> pixoroSetImgSafe(el, window.PIXORO_AVATAR_MAP[String(viewId)]));
      }
      let myStory = document.getElementById('myStoryImg');
      if(myStory){
        let pre = new Image();
        pre.onload = ()=>{ myStory.src = myPhoto; myStory.style.display = 'block'; let letter = document.getElementById('myStoryLetter'); if(letter) letter.style.display = 'none'; let parent = myStory.parentElement; if(parent){ parent.classList.remove('no-photo'); parent.classList.add('has-photo'); } };
        pre.src = myPhoto;
      }
    }
    document.querySelectorAll('img[data-avatar-user]').forEach(img=>{ let uid = String(img.dataset.avatarUser || ''); if(window.PIXORO_AVATAR_MAP[uid]) pixoroSetImgSafe(img, window.PIXORO_AVATAR_MAP[uid]); });
    try{ if(typeof window.pixoroRefreshAccounts==='function') window.pixoroRefreshAccounts(); }catch(e){}
  }catch(e){ console.log('avatar error', e); }
  _AVATAR_RUNNING = false;
}
window.pixoroLoadAvatars = pixoroLoadAvatars;
window.pixoroGetAvatar = function(p){
  if(!p) return window.MY_PFP || '';
  if(typeof p === 'string'){ return window.PIXORO_AVATAR_MAP[String(p)] || (function(){ try{ return localStorage.getItem('pixoro_avatar_'+p)||''; }catch(e){ return ''; } })() || ''; }
  let uid = String(p.user_id || p.id || p.owner || '');
  let localAv = ''; try{ if(uid) localAv = localStorage.getItem('pixoro_avatar_'+uid)||''; }catch(e){}
  // ✅ v1173 - Vera Aalu Photo ku - MY_PFP ah Podadha da - Blank Dhaan da
  return String(p.avatar_url || p.photo_url || p.profile_pic || p.avatar || p.profiles?.avatar_url || window.PIXORO_AVATAR_MAP[uid] || localAv || '').trim();
};
let _avatarTimer = null;
function pixoroAvatarOnce(){ clearTimeout(_avatarTimer); _avatarTimer = setTimeout(pixoroLoadAvatars, 600); }
window.pixoroAvatarOnce = pixoroAvatarOnce;
document.addEventListener('DOMContentLoaded', pixoroAvatarOnce);
window.addEventListener('pixoro-reels-rendered', pixoroAvatarOnce);
window.addEventListener('pixoro-feed-rendered', pixoroAvatarOnce);
window.addEventListener('pixoro-account-switched', function(){ _AVATAR_RUNNING=false; pixoroAvatarOnce(); });
window.addEventListener('focus', function(){ pixoroAvatarOnce(); });
