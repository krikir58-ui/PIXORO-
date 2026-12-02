// ===== PIXORO AVATAR - v1161 - FINAL CORRECT DA - Flicker Illa da - Switch Fix da =====
window.PIXORO_AVATAR_MAP = window.PIXORO_AVATAR_MAP || {};
let _AVATAR_RUNNING = false;

function pixoroSetImgSafe(img, url){
  if(!img || !url) return;
  url = String(url).trim(); if(!url) return;
  if(img.src === url) { img.style.display='block'; return; }
  let pre = new Image();
  pre.onload = ()=>{
    img.src = url; img.style.display = 'block';
    // ✅ Letter ah Maraidu da - Photo + G Serndhu Theriya Koodadhu da
    try{
      let wrap = img.parentElement;
      if(wrap){
        let letter = wrap.querySelector('.pfpLetter, .avaLetterHome, .avatarLetter, .letter');
        if(letter) letter.style.display='none';
      }
    }catch(e){}
  };
  pre.onerror = ()=>{};
  pre.src = url;
}
// ✅ v1161 - Active ID Dhaan da - Auth ID Illa da
function pixoroActiveAvatarId(){
  try{
    let a = localStorage.getItem('pixoro_active_id')||'';
    if(a) return a;
  }catch(e){}
  return window.ME_ID || '';
}
window.pixoroActiveAvatarId = pixoroActiveAvatarId;

async function pixoroLoadAvatars(){
  if(_AVATAR_RUNNING) return;
  _AVATAR_RUNNING = true;
  let s = null;
  try{
    if(typeof window.getSupa==='function') s = window.getSupa();
    if(!s && window.supa) s = window.supa;
    if(!s && typeof window.pixoroProfileGetSupa==='function') s = window.pixoroProfileGetSupa();
  }catch(e){}
  if(!s){ _AVATAR_RUNNING = false; return; }
  try{
    let r = await s.from('profiles').select('id,avatar_url,username').limit(500);
    (r.data||[]).forEach(p=>{
      let url = String(p.avatar_url || '').trim();
      if(url){
        window.PIXORO_AVATAR_MAP[String(p.id)] = url;
        // ✅ Local la Kooda Save da - Switch List ku Theva da
        try{ localStorage.setItem('pixoro_avatar_'+p.id, url); }catch(e){}
      }
    });
    // ✅ Owned Profiles la Irundhu Kooda Edu da - Server Fail Aana Kooda Photo Varum da
    try{
      let owned = window.MY_OWNED_PROFILES || [];
      owned.forEach(function(p){
        let u = String(p.avatar_url||'').trim();
        if(u) window.PIXORO_AVATAR_MAP[String(p.id)] = u;
      });
    }catch(e){}
    let myId = pixoroActiveAvatarId();
    if(!myId){
      try{ let {data:{user}} = await s.auth.getUser(); if(user){ myId = user.id; } }catch(e){}
    }
    if(!myId){
      try{ let saved = JSON.parse(localStorage.getItem('pixoro_user') || localStorage.getItem('pixoro_profile') || 'null'); if(saved?.id){ myId = saved.id; } }catch(e){}
    }
    // ✅ Local Photo - Server la Illana Kooda - Local la Irundha Edu da
    let myPhoto = myId ? (window.PIXORO_AVATAR_MAP[String(myId)] || '') : '';
    if(!myPhoto && myId){
      try{ myPhoto = localStorage.getItem('pixoro_avatar_'+myId)||''; }catch(e){}
    }
    if(!myPhoto && myId){
      try{
        let {data} = await s.from('profiles').select('avatar_url').eq('id', myId).single();
        myPhoto = String(data?.avatar_url || '').trim();
        if(myPhoto) window.PIXORO_AVATAR_MAP[String(myId)] = myPhoto;
      }catch(e){}
    }
    if(myPhoto){
      window.MY_PFP = myPhoto;
      window.ME_PFP = myPhoto;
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
      // ✅ Nav + Profile - Active ID oda Photo Dhaan da
      document.querySelectorAll('#navPfp, .navPfp').forEach(nav=> pixoroSetImgSafe(nav, myPhoto));
      document.querySelectorAll('#profilePfp, #profileImg, .profilePfp, #pfpImg').forEach(el=> pixoroSetImgSafe(el, myPhoto));
      let myStory = document.getElementById('myStoryImg');
      if(myStory){
        let pre = new Image();
        pre.onload = ()=>{
          myStory.src = myPhoto;
          myStory.style.display = 'block';
          let letter = document.getElementById('myStoryLetter');
          if(letter) letter.style.display = 'none';
          let parent = myStory.parentElement;
          if(parent){ parent.classList.remove('no-photo'); parent.classList.add('has-photo'); }
        };
        pre.src = myPhoto;
      }
    }
    document.querySelectorAll('img[data-avatar-user]').forEach(img=>{
      let uid = String(img.dataset.avatarUser || '');
      if(window.PIXORO_AVATAR_MAP[uid]) pixoroSetImgSafe(img, window.PIXORO_AVATAR_MAP[uid]);
    });
    // ✅ Switch List la - Ellam Photo ah Refresh Pannu da
    try{ if(typeof window.pixoroRefreshAccounts==='function') window.pixoroRefreshAccounts(); }catch(e){}
    try{ if(typeof window.pixoroToggleAccountSwitcher==='function'){ /* List Open la Irundha Mattum - Close Panna Venaam da */ }catch(e){}
  }catch(e){ console.log('avatar error', e); }
  _AVATAR_RUNNING = false;
}
window.pixoroLoadAvatars = pixoroLoadAvatars;
window.pixoroGetAvatar = function(p){
  if(!p) return window.MY_PFP || '';
  if(typeof p === 'string'){ return window.PIXORO_AVATAR_MAP[String(p)] || (function(){ try{ return localStorage.getItem('pixoro_avatar_'+p)||''; }catch(e){ return ''; } })() || window.MY_PFP || ''; }
  let uid = String(p.user_id || p.id || p.owner || '');
  let localAv = '';
  try{ if(uid) localAv = localStorage.getItem('pixoro_avatar_'+uid)||''; }catch(e){}
  return String(p.avatar_url || p.avatar || p.profiles?.avatar_url || window.PIXORO_AVATAR_MAP[uid] || localAv || window.MY_PFP || '').trim();
};
// ✅ v1161 - Running Flag ah Reset Panniten da - Oru Thadava Block Aagaadhu da
let _avatarTimer = null;
function pixoroAvatarOnce(){
  clearTimeout(_avatarTimer);
  _avatarTimer = setTimeout(pixoroLoadAvatars, 600);
}
window.pixoroAvatarOnce = pixoroAvatarOnce;
document.addEventListener('DOMContentLoaded', pixoroAvatarOnce);
window.addEventListener('pixoro-reels-rendered', pixoroAvatarOnce);
window.addEventListener('pixoro-feed-rendered', pixoroAvatarOnce);
// ✅ v1161 NEW - Switch Panna Aprom - Avatar ah Reload Pannu da
window.addEventListener('pixoro-account-switched', function(){ _AVATAR_RUNNING=false; pixoroAvatarOnce(); });
window.addEventListener('focus', function(){ pixoroAvatarOnce(); });
