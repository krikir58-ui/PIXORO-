// ===== PIXORO PROFILE - v1275 - JS MATTUM da - CSS Thani File da =====
// ✅ v1275 - VELIYA CIRCLE - HI OFF da - FLIP ILLA da - SIZE 84px da
// ✅ v1275 - Photo Munnadi da - Avatar Pinnadi Stand da - Hi Illa da
// ✅ v1275 - Ulla Edit Sheet la 2 Photo da - Photo + Full Avatar da
// ✅ v1275 - Click Panna - Story Irundha Story da - Illana Fullscreen da
// ✅ v1248 - FLICKER KILL da - Grid Oru Thadava Mattum da
// ✅ v1248 - renderGrid la Same List na Marubadiyum Podaadhu da

(function pixoroCleanProfileStorageV1226(){
  try{
    let del = [];
    for(let i=0;i<localStorage.length;i++){
      let k = localStorage.key(i); if(!k) continue;
      if(k==='pixoro_saved_accounts' || k==='pixoro_owned_ids' || k==='pixoro_owned_profiles') del.push(k);
      if(k.indexOf('pixoro_story_views_')===0) del.push(k);
      if(k.indexOf('pixoro_avatar_')===0){
        try{ let v = localStorage.getItem(k)||''; if(v.indexOf('data:image')===0 || v.length>500) del.push(k); }catch(e){}
      }
      if(k==='pixoro_avatar' || k==='pixoro_pfp' || k==='my_avatar'){
        try{ let v = localStorage.getItem(k)||''; if(v.indexOf('data:image')===0 || v.length>500) del.push(k); }catch(e){}
      }
    }
    del.forEach(k=>{ try{ localStorage.removeItem(k); }catch(e){} });
  }catch(e){}
})();

function pixoroProfileGetSupa(){
  try{
    if(typeof window.__pixoroRealGetSupa==='function'){ let s=window.__pixoroRealGetSupa(); if(s&&s.auth) return s; }
    if(typeof window.getSupa==='function'){ let s2=window.getSupa(); if(s2&&s2.auth) return s2; }
  }catch(e){}
  if(window.supa&&window.supa.auth) return window.supa;
  if(window.supabaseClient&&window.supabaseClient.auth) return window.supabaseClient;
  return null;
}
window.pixoroProfileGetSupa = pixoroProfileGetSupa;
function cleanUser(u){if(!u)return '';u=String(u).trim();if(u.includes('@'))u=u.split('@')[0];u=u.replace(/[^a-zA-Z0-9_.]/g,'').toLowerCase();return u||'';}
function fixId1128(u){ return cleanUser(u); }
function pixoroIsUuidLocal(s){return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(s||''));}
function pixoroAvatarKey(id){ return 'pixoro_avatar_'+String(id||''); }
function pixoroGetAvatarFor(id){ try{ let v = localStorage.getItem(pixoroAvatarKey(id))||''; if(v.indexOf('data:image')===0 || v.length>500) return ''; return v; }catch(e){ return ''; } }
function pixoroSetAvatarFor(id,url){
  try{
    if(!url) { localStorage.removeItem(pixoroAvatarKey(id)); return; }
    if(String(url).indexOf('data:image')===0) return;
    if(String(url).length>500) return;
    if(String(url).indexOf('http')!==0 && String(url).indexOf('/')!==0) return;
    localStorage.setItem(pixoroAvatarKey(id),url);
  }catch(e){}
}
function pixoroAvatarForAccount(a){
  if(!a) return '';
  if(a.avatar_url) return a.avatar_url;
  if(a.avatar && String(a.avatar).indexOf('data:image')!==0) return a.avatar;
  if(a.id){ let l=pixoroGetAvatarFor(a.id); if(l) return l; }
  return '';
}
window.pixoroAvatarForAccount = pixoroAvatarForAccount;
let MY_OWNED_PROFILES=[];
function pixoroIsMyOwn(id){ return MY_OWNED_PROFILES.some(p=>String(p.id)===String(id)); }
function pixoroGetActiveId(){ try{ return localStorage.getItem('pixoro_active_id')||''; }catch(e){ return ''; } }
function pixoroSetActiveId(id){ try{ localStorage.setItem('pixoro_active_id', String(id||'')); }catch(e){} }
function pixoroActiveProfileId(){ return pixoroGetActiveId() || ME_ID || ''; }
window.pixoroActiveProfileId = pixoroActiveProfileId;
window.pixoroGetActiveId = pixoroGetActiveId;
let ME_RAW='',ME_ID='',VIEW_USER='',VIEW_PROFILE=null;
let myPosts=[],savedPosts=[],allFollows=[],allProfiles=[];
let currentTab='all',allHighlights=[],editingHL=null,editingCover='';
let blockedUsers=[],blockedMe=[];
let savedTouchTimer=null,savedLongPressed=false;
let _INIT_DONE=false,hiddenLocalIds=[];
function showToast(m){let t=document.getElementById('toast');if(!t)return;t.innerText=m;t.style.display='block';setTimeout(()=>t.style.display='none',2500);}
window.showToast=showToast;

// ✅ ===== v1275 - VELIYA CIRCLE - HI OFF da - FLIP ILLA da - SIZE 84px da =====
window.pixoroAvatarFlipped = false;
window.pixoroFlipAvatar = function(){
  var wrap = document.getElementById('profilePfpWrap');
  if(!wrap) return;
  wrap.classList.toggle('pixoro-fullscreen');
};
window.pixoroSetAvatarFlipImages = function(frontUrl){
  var front = document.getElementById('pfpImg');
  if(front && frontUrl){ front.src = frontUrl; window.pixoroMyPhotoUrl = frontUrl; }
  var wrap = document.getElementById('profilePfpWrap');
  if(wrap){
    wrap.style.width='84px'; wrap.style.height='84px';
    wrap.style.borderRadius='50%'; wrap.style.overflow='hidden';
    wrap.style.position='relative'; wrap.style.flexShrink='0';
  }
  if(front){
    front.style.width='100%'; front.style.height='100%';
    front.style.objectFit='cover'; front.style.borderRadius='50%';
    front.style.position='relative'; front.style.zIndex='2'; front.style.display='block';
  }
  if(typeof window.pixoroShowBehindAvatar==='function') window.pixoroShowBehindAvatar();
  if(typeof window.pixoroRenderEditTwoPhotos==='function') window.pixoroRenderEditTwoPhotos();
};
window.pixoroProfilePfpClick = function(){
  var wrap = document.getElementById('profilePfpWrap');
  if(!wrap) return;
  if(wrap.classList.contains('story-ring-unseen') || wrap.classList.contains('story-ring-seen')){
    location.href = './story.html?user=' + encodeURIComponent((window.VIEW_PROFILE && window.VIEW_PROFILE.id) || window.ME_ID || ME_ID);
    return;
  }
  wrap.classList.toggle('pixoro-fullscreen');
};
// ✅ v1275 - Veliya Pinnadi Avatar - Hi OFF da - Stand da - 84px da
window.pixoroShowBehindAvatar = function(){
  var wrap=document.getElementById('profilePfpWrap'); if(!wrap) return;
  if(localStorage.getItem('pixoro_avatar_behind_photo')!=='1') return;
  wrap.style.width='84px'; wrap.style.height='84px'; wrap.style.borderRadius='50%'; wrap.style.overflow='hidden'; wrap.style.position='relative';
  var old=wrap.querySelector('.pixoro-behind-avatar'); if(old) old.remove();
  var back=document.createElement('div'); back.className='pixoro-behind-avatar';
  back.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;display:flex;align-items:flex-end;justify-content:center;background:'+((window.pixoroFull&&window.pixoroFull.bg)||'#2B3FE0');
  if(typeof window.pixoroGetHumanAvatar==='function'){
    back.innerHTML=window.pixoroGetHumanAvatar(window.pixoroFull,true);
  }
  wrap.prepend(back);
  var img=document.getElementById('pfpImg');
  if(img){ img.style.position='relative'; img.style.zIndex='2'; img.style.width='100%'; img.style.height='100%'; img.style.objectFit='cover'; img.style.borderRadius='50%'; }
};
// ✅ v1275 - Ulla Edit Sheet la 2 Photo da
window.pixoroRenderEditTwoPhotos = function(){
  var wrap=document.getElementById('editTwoPhotos'); if(!wrap) return;
  var photo=window.pixoroMyPhotoUrl||window.MY_PFP||window.ME_PFP||(window.VIEW_PROFILE&&(window.VIEW_PROFILE.avatar_url||window.VIEW_PROFILE.profile_pic))||'';
  var avatarHtml='';
  if(typeof window.pixoroGetHumanAvatar==='function') avatarHtml=window.pixoroGetHumanAvatar(window.pixoroFull,true);
  wrap.innerHTML='<div style="display:flex;gap:16px;justify-content:center;align-items:flex-end">'
    +'<div onclick="if(window.pixoroOpenPhotoPicker)pixoroOpenPhotoPicker();else{var i=document.getElementById(\'pfpInput\');if(i)i.click();}" style="width:84px;height:84px;border-radius:50%;overflow:hidden;background:#222;cursor:pointer;border:2px solid #333;flex-shrink:0">'
    +(photo?'<img src="'+photo+'" style="width:100%;height:100%;object-fit:cover;display:block">':'<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:#888;font-size:11px;text-align:center">Photo<br>Poduu</div>')
    +'</div>'
    +'<div onclick="location.href=\'avatar-editor.html\'" style="width:92px;height:130px;border-radius:14px;overflow:hidden;background:'+((window.pixoroFull&&window.pixoroFull.bg)||'#00C853')+';cursor:pointer;border:2px solid #333;flex-shrink:0;display:flex;align-items:flex-end;justify-content:center">'
    +avatarHtml+'</div></div>'
    +'<div style="display:flex;gap:16px;justify-content:center;margin-top:6px">'
    +'<div style="width:84px;text-align:center;font-size:11px;color:#aaa">Photo</div>'
    +'<div style="width:92px;text-align:center;font-size:11px;color:#aaa">Avatar Edit</div></div>';
};

function pixoroShowError(msg){let d=document.getElementById('debugBox');if(d){d.style.display='block';d.innerHTML+='<br>ERROR: '+msg;}}
async function pixoroSendNotification(){return;}
window.pixoroSendNotification=pixoroSendNotification;
async function pixoroCleanExpiredStories(supa){
  try{
    if(!supa) return;
    let now = new Date().toISOString();
    let old24 = new Date(Date.now() - 24*60*60*1000).toISOString();
    try{ await supa.from('stories').delete().lt('expires_at', now); }catch(e){}
    try{ await supa.from('stories').delete().lt('created_at', old24); }catch(e){}
  }catch(e){}
}
window.pixoroCleanExpiredStories = pixoroCleanExpiredStories;
async function pixoroLoadBlockedAll(){
  var iBlocked = new Set(), theyBlockedMe = new Set(), allBlocked = new Set();
  try{ if(typeof window.pixoroGetBlockedIds === "function"){ try{ var ids = await window.pixoroGetBlockedIds(); (ids||[]).forEach(function(x){ iBlocked.add(String(x)); allBlocked.add(String(x)); }); }catch(e){} } }catch(e){}
  try{
    var supa = pixoroProfileGetSupa();
    if(supa && ME_ID){
      try{ var r1 = await supa.from('blocked_users').select('blocked_user_id').eq('user_id', ME_ID); (r1.data||[]).forEach(function(x){ iBlocked.add(String(x.blocked_user_id)); allBlocked.add(String(x.blocked_user_id)); }); }catch(e){}
      try{ var r2 = await supa.from('blocked_users').select('user_id').eq('blocked_user_id', ME_ID); (r2.data||[]).forEach(function(x){ theyBlockedMe.add(String(x.user_id)); allBlocked.add(String(x.user_id)); }); }catch(e){}
      try{ var r3 = await supa.from('blocks').select('blocked_id').eq('blocker_id', ME_ID); (r3.data||[]).forEach(function(x){ var v = x.blocked_id || x.blocked_user_id; if(v){ iBlocked.add(String(v)); allBlocked.add(String(v)); } }); }catch(e){}
      try{ var r4 = await supa.from('blocks').select('blocker_id').eq('blocked_id', ME_ID); (r4.data||[]).forEach(function(x){ var v = x.blocker_id; if(v){ theyBlockedMe.add(String(v)); allBlocked.add(String(v)); } }); }catch(e){}
    }
  }catch(e){}
  blockedUsers = [...iBlocked]; blockedMe = [...theyBlockedMe];
  window.PIXORO_BLOCKED_IDS = [...allBlocked]; window.PIXORO_BLOCKED_USERS = [...iBlocked]; window.PIXORO_BLOCKED_ME = [...theyBlockedMe];
  return { blockedUsers, blockedMe, allBlocked };
}
window.pixoroLoadBlockedAll = pixoroLoadBlockedAll;
async function pixoroBlockUserMain(userId, username){
  var supa = pixoroProfileGetSupa(); if(!supa || !ME_ID) return showToast('Server Illa da');
  var targetId = userId || (VIEW_PROFILE ? VIEW_PROFILE.id : '');
  if(!targetId) { try{ var pr = await supa.from('profiles').select('id').eq('username', fixId1128(username||'')).maybeSingle(); if(pr.data) targetId = pr.data.id; }catch(e){} }
  if(!targetId || String(targetId)===String(ME_ID)) return showToast('Unna Block Panna Mudiyadhu da');
  try{ await supa.from('blocked_users').upsert({user_id:ME_ID, blocked_user_id:targetId},{onConflict:'user_id,blocked_user_id'}); }catch(e){}
  try{ await supa.from('blocks').upsert({blocker_id:ME_ID, blocked_id:targetId},{onConflict:'blocker_id,blocked_id'}); }catch(e){}
  if(!blockedUsers.includes(String(targetId))) blockedUsers.push(String(targetId));
  showToast('Blocked da - Avan Unakku Varave Maattaan da');
  setTimeout(function(){ location.reload(); }, 500);
}
window.pixoroBlockUser = pixoroBlockUserMain; window.pixoroBlockUserMain = pixoroBlockUserMain;
function isReelPost(p){if(p._from==='reels')return true;if(p.media_type==='reel'||p.media_type==='video'||p.media_type==='reels')return true;let m=(p.media_url||p.video_url||'').toLowerCase().split('?')[0];return m.endsWith('.mp4')||m.endsWith('.mov')||m.endsWith('.webm')||m.endsWith('.m4v');}
function getBestMedia(p){if(p._from==='reels')return{url:p.video_url||p.media_url||'',isVid:true};let m=(p.media_url||p.video_url||'').toLowerCase().split('?')[0];if(m.endsWith('.mp4')||m.endsWith('.mov')||m.endsWith('.webm')||m.endsWith('.m4v')){return{url:p.media_url||p.video_url,isVid:true};}return{url:p.media_url||p.video_url||p.image_url||p.image||'',isVid:false};}
function isRealPhoto(url){if(!url)return false;if(url.includes('ui-avatars')||url.includes('placeholder')||url.includes('undefined'))return false;return true;}
function letterFor(uname){let l=(cleanUser(uname||'P').charAt(0).toUpperCase()||'P');if(!/[A-Z]/.test(l))l='P';return l;}
function getPfpFrom(p){ if(!p) return ''; if(p.avatar_url||p.profile_pic||p.photo_url) return p.avatar_url||p.profile_pic||p.photo_url; if(p.avatar && String(p.avatar).indexOf('data:image')!==0) return p.avatar; return pixoroGetAvatarFor(p.id); }
function pfpErr(el,uname){if(el.dataset.errDone)return;el.dataset.errDone='1';el.onerror=null;el.style.display='none';let letterEl=document.getElementById('pfpLetter');if(letterEl)letterEl.style.display='grid';}
window.pfpErr=pfpErr;
function pixoroGetAccounts(){
  try{
    if(MY_OWNED_PROFILES && MY_OWNED_PROFILES.length){
      var realList = MY_OWNED_PROFILES.map(p=>{
        var av = p.avatar_url || '';
        return {id:p.id,username:fixId1128(p.username),gmail:String(p.gmail||p.email||'').toLowerCase(),avatar:av,avatar_url:av};
      });
      try{ localStorage.setItem('pixoro_accounts',JSON.stringify(realList)); }catch(e){}
      try{ localStorage.removeItem('pixoro_saved_accounts'); localStorage.removeItem('pixoro_owned_ids'); localStorage.removeItem('pixoro_owned_profiles'); }catch(e){}
      return realList;
    }
    var list=JSON.parse(localStorage.getItem('pixoro_accounts')||'[]');
    var curId=ME_ID||''; var curUser=fixId1128(ME_RAW||''); var curGmail=''; try{ curGmail=String(localStorage.getItem('pixoro_gmail')||'').toLowerCase(); }catch(e){}
    if(curId && curId!=='00000000-0000-4000-8000-000000000001' && curUser && !list.find(x=>String(x.id)===String(curId))){
      list.unshift({id:curId,username:curUser,gmail:curGmail,avatar:'',avatar_url:''});
    }
    list=list.map(a=>{ return {id:a.id,username:fixId1128(a.username),gmail:String(a.gmail||a.email||'').toLowerCase(),avatar:(a.avatar_url||a.avatar||''),avatar_url:(a.avatar_url||a.avatar||'')}; });
    var seen={}; list=list.filter(a=>{ if(!a||!a.username) return false; if(a.id==='00000000-0000-4000-8000-000000000001') return false; if(seen[String(a.id)]) return false; seen[String(a.id)]=1; return true; });
    var seenGmail={}; list=list.filter(a=>{ if(!a.gmail) return true; if(seenGmail[a.gmail]) return false; seenGmail[a.gmail]=1; return true; });
    try{ localStorage.setItem('pixoro_accounts',JSON.stringify(list)); }catch(e){}
    return list;
  }catch(e){ return []; }
}
window.pixoroGetAccounts=pixoroGetAccounts;
function pixoroSaveAccount(uid,uname,avatar,gmail){
  try{
    if(avatar && String(avatar).indexOf('data:image')===0) avatar = '';
    if(avatar && String(avatar).length>500) avatar = '';
    var list=pixoroGetAccounts();
    var ex=list.find(x=>String(x.id)===String(uid));
    if(ex){ ex.username=uname; ex.avatar=avatar||ex.avatar||''; ex.avatar_url=avatar||ex.avatar_url||''; if(gmail) ex.gmail=String(gmail).toLowerCase(); } else list.push({id:uid,username:uname,gmail:gmail?String(gmail).toLowerCase():'',avatar:avatar||'',avatar_url:avatar||''});
    try{ localStorage.setItem('pixoro_accounts',JSON.stringify(list)); }catch(e){}
    pixoroSetAvatarFor(uid,avatar||'');
    try{ localStorage.removeItem('pixoro_avatar'); localStorage.removeItem('pixoro_pfp'); localStorage.removeItem('my_avatar'); }catch(e){}
  }catch(e){}
}
window.pixoroSaveAccount=pixoroSaveAccount;
function pixoroRefreshAccounts(){
  try{
    var list=pixoroGetAccounts();
    var el=document.getElementById('pixoroAccountsList'); var cnt=document.getElementById('pixoroAccountCount');
    if(cnt) cnt.innerText=list.length+' Accounts • Switch • Safe';
    if(!el) return;
    if(!list.length){ el.innerHTML='<div class="pixoro-empty">No accounts yet</div>'; return; }
    var cur=ME_ID||'';
    el.innerHTML=list.map(function(a){
      var isCur=String(a.id)===String(cur); var letter=(a.username||'P').charAt(0).toUpperCase(); var _av=pixoroAvatarForAccount(a);
      var pfp=_av?'<img src="'+_av+'" class="pixoro-acc-pfp">':'<div class="pixoro-acc-letter">'+letter+'</div>';
      return '<div onclick="pixoroSwitchAccount(\''+a.id+'\')" class="pixoro-acc-row">'+pfp+'<div style="flex:1"><b style="color:#fff;font-size:14px;display:block">'+a.username+'</b><small style="color:#888">'+(isCur?'Active • Ippo Idhu Dhaan':'Tap to switch')+'</small></div>'+(isCur?'<span style="color:#0095F6;font-size:20px">✓</span>':'<span style="color:#888">›</span>')+'</div>';
    }).join('');
  }catch(e){}
}
window.pixoroRefreshAccounts=pixoroRefreshAccounts;
function pixoroEnsureAccountSheets(){
  if(!document.getElementById('pixoroAccountSheet')){
    var d=document.createElement('div'); d.id='pixoroAccountSheet'; d.className='pixoro-sheet-bg';
    d.onclick=function(e){ if(e.target===d) pixoroToggleAccountSwitcher(true); };
    d.innerHTML='<div class="pixoro-sheet-box"><div class="pixoro-sheet-handle"></div><div id="pixoroAccountList"></div><div onclick="pixoroAddPixoro()" class="pixoro-add-row"><span class="pixoro-add-plus">+</span><b style="color:#fff;font-size:15px">Add Pixoro</b></div><div class="pixoro-sheet-foot">Go to Pixoro Account settings</div></div>';
    document.body.appendChild(d);
  }
  if(!document.getElementById('pixoroAddSheet')){
    var d2=document.createElement('div'); d2.id='pixoroAddSheet'; d2.className='pixoro-sheet-bg';
    d2.onclick=function(e){ if(e.target===d2) d2.style.display='none'; };
    d2.innerHTML='<div class="pixoro-sheet-box pixoro-add-box"><div class="pixoro-sheet-handle"></div><div style="text-align:center;font-weight:800;font-size:16px;margin-bottom:14px">Add Pixoro</div><button onclick="pixoroLoginExisting()" class="pixoro-login-btn">Log in</button><div onclick="pixoroCreateNewAccount()" class="pixoro-create-row">Create new Pixoro</div><div onclick="pixoroForgotPassword()" class="pixoro-forgot-row">Forgot Password?</div></div>';
    document.body.appendChild(d2);
  }
}
function pixoroUpdateTopName(){
  var t=document.getElementById('topUsername'); if(!t) return;
  var name=fixId1128(ME_RAW||''); if(!name) return;
  if(t.querySelector('#pixoroTopArrow')){ var n=t.querySelector('#pixoroTopName'); if(n) n.innerText=name; return; }
  t.className='pixoro-top-name';
  t.innerHTML='<span id="pixoroTopName">'+name+'</span> <span id="pixoroTopArrow" class="pixoro-top-arrow">⌄</span>';
  t.onclick=function(){ pixoroToggleAccountSwitcher(); };
  if(!window._pixoroTopObserver){
    window._pixoroTopObserver=true;
    var obs=new MutationObserver(function(){
      var tt=document.getElementById('topUsername'); if(!tt) return;
      if(!tt.querySelector('#pixoroTopArrow')){
        var cur=fixId1128(ME_RAW||''); if(!cur) return;
        var plain=(tt.innerText||'').replace('⌄','').trim() || cur;
        tt.innerHTML='<span id="pixoroTopName">'+fixId1128(plain)+'</span> <span id="pixoroTopArrow" class="pixoro-top-arrow">⌄</span>';
        tt.onclick=function(){ pixoroToggleAccountSwitcher(); };
      }
    });
    obs.observe(t,{childList:true,characterData:true,subtree:true});
  }
}
window.pixoroUpdateTopName=pixoroUpdateTopName;
function pixoroToggleAccountSwitcher(forceClose){
  pixoroEnsureAccountSheets();
  var s=document.getElementById('pixoroAccountSheet'); if(!s) return;
  var arrow=document.getElementById('pixoroTopArrow'); var isOpen=s.style.display==='flex';
  if(forceClose || isOpen){ s.style.display='none'; if(arrow) arrow.style.transform='rotate(0deg)'; return; }
  var list=pixoroGetAccounts(); var curId=ME_ID||'';
  var html=list.map(function(a){
    var isCur=String(a.id)===String(curId); var letter=(a.username||'P').charAt(0).toUpperCase(); var _av=pixoroAvatarForAccount(a);
    var pfp=_av ? '<img src="'+_av+'" class="pixoro-acc-pfp">' : '<div class="pixoro-acc-letter">'+letter+'</div>';
    var tick=isCur ? '<span style="color:#0095F6;font-size:20px">✓</span>' : '';
    return '<div onclick="pixoroSwitchAccount(\''+a.id+'\')" class="pixoro-acc-row2">'+pfp+'<div style="flex:1"><b style="color:#fff;font-size:15px;display:block">'+a.username+'</b></div>'+tick+'</div>';
  }).join('');
  document.getElementById('pixoroAccountList').innerHTML=html||'<div class="pixoro-empty">No accounts yet</div>';
  s.style.display='flex'; if(arrow) arrow.style.transform='rotate(180deg)';
}
window.pixoroToggleAccountSwitcher=pixoroToggleAccountSwitcher;
async function pixoroSwitchAccount(id){
  if(String(id)===String(ME_ID)){ var sh=document.getElementById('pixoroAccountSheet'); if(sh) sh.style.display='none'; return; }
  var list=pixoroGetAccounts(); var a=list.find(x=>String(x.id)===String(id)); var uname=a ? fixId1128(a.username) : '';
  if(pixoroIsMyOwn(id) || a){
    try{ localStorage.setItem('pixoro_just_switched', uname || ''); }catch(e){}
    pixoroSetActiveId(id);
    try{ localStorage.setItem('pixoro_username', uname || ''); if(a && a.gmail) localStorage.setItem('pixoro_gmail', String(a.gmail).toLowerCase()); }catch(e){}
    setTimeout(function(){ location.href='profile.html?user='+encodeURIComponent(uname || id)+'&v=1275'; }, 150); return;
  }
  showToast('Account kedaikala da - Create Pannu da'); return;
}
window.pixoroSwitchAccount=pixoroSwitchAccount;
function pixoroAddPixoro(){ pixoroEnsureAccountSheets(); var sh=document.getElementById('pixoroAccountSheet'); if(sh) sh.style.display='none'; var s=document.getElementById('pixoroAddSheet'); if(s) s.style.display='flex'; }
window.pixoroAddPixoro=pixoroAddPixoro;
async function pixoroLoginExisting(){
  var s=document.getElementById('pixoroAddSheet'); if(s) s.style.display='none';
  var s2=document.getElementById('pixoroAccountSheet'); if(s2) s2.style.display='none';
  location.href='create-new-id.html?v=1275';
}
window.pixoroLoginExisting=pixoroLoginExisting;
async function pixoroCreateNewAccount(){
  var s1=document.getElementById('pixoroAddSheet'); if(s1) s1.style.display='none';
  var s2=document.getElementById('pixoroAccountSheet'); if(s2) s2.style.display='none';
  location.href='create-new-id.html?v=1275';
}
window.pixoroCreateNewAccount=pixoroCreateNewAccount;
window.pixoroAddAccount=pixoroAddPixoro;
async function pixoroForgotPassword(){
  var email=prompt('Pazhaya ID oda Email Enna da?'); if(!email||!email.includes('@')){ alert('Correct Email Kudu da'); return; }
  var supa=pixoroProfileGetSupa(); if(!supa){ alert('Server Connect Aagala da'); return; }
  var r=await supa.auth.resetPasswordForEmail(email.trim(), {redirectTo: location.origin + '/reset-password.html'});
  if(r.error){ alert('Mail Anuppa Mudiyala da: '+r.error.message); return; }
  alert('Reset Link - Un Mail ku Poyiduchu da');
}
window.pixoroForgotPassword=pixoroForgotPassword; window.pixoroChangePassword=pixoroForgotPassword;

async function pixoroPaintProfileRing(){
  let b=document.querySelector('.profile-pfp-wrap, .pfpBig');if(!b)return;
  b.id='profilePfpWrap';
  b.classList.remove('story-ring-none','story-ring-unseen','story-ring-seen');
  let ring='story-ring-none';
  try{
    let targetId=(window.VIEW_PROFILE && window.VIEW_PROFILE.id) || window.ME_ID || ME_ID || '';
    let isMine=String(targetId)===String(window.ME_ID || ME_ID || '');
    if(isMine && typeof pixoroGetMyStoryRing==='function') ring=await pixoroGetMyStoryRing();
    else if(typeof pixoroGetStoryRing==='function') ring=await pixoroGetStoryRing(targetId);
    else if(typeof window.pixoroGetStoryRing==='function') ring=await window.pixoroGetStoryRing(targetId);
    try{
      let supa = pixoroProfileGetSupa();
      if(supa && targetId){
        let {data:stCheck} = await supa.from('stories').select('created_at,expires_at').eq('user_id', targetId).order('created_at',{ascending:false}).limit(1).maybeSingle();
        if(stCheck){
          if(stCheck.expires_at && new Date(stCheck.expires_at) < new Date()) ring = 'story-ring-none';
          else if(stCheck.created_at && new Date(stCheck.created_at) < new Date(Date.now() - 24*60*60*1000)) ring = 'story-ring-none';
        } else ring = 'story-ring-none';
      }
    }catch(e){}
  }catch(e){ ring='story-ring-none'; }
  if(!['story-ring-none','story-ring-unseen','story-ring-seen'].includes(ring)) ring='story-ring-none';
  b.classList.add(ring);
  b.style.cursor='pointer';
  b.onclick=function(){ window.pixoroProfilePfpClick(); };
  // ✅ v1275 - Size 84px da
  b.style.width='84px'; b.style.height='84px'; b.style.borderRadius='50%'; b.style.overflow='hidden'; b.style.position='relative'; b.style.flexShrink='0';
  let inner=b.querySelector('.pfpBigInner, .pfp-gap, .pfpInner');
  if(inner){ inner.classList.add('pfpBigInner'); }
  let img=b.querySelector('#pfpImg'); if(img){ if(ring==='story-ring-seen') img.classList.add('pixoro-seen-img'); else img.classList.remove('pixoro-seen-img'); img.style.width='100%'; img.style.height='100%'; img.style.objectFit='cover'; img.style.borderRadius='50%'; }
  let _f=document.getElementById('pfpImg');
  if(_f && _f.src && _f.src.indexOf('http')===0) window.pixoroSetAvatarFlipImages(_f.src);
  window.pixoroShowBehindAvatar();
}
window.pixoroForceBigPfp=pixoroPaintProfileRing;
window.pixoroPaintProfileRing=pixoroPaintProfileRing;
function displayNameFor(u){if(!u)return ME_RAW||'user';let p=allProfiles.find(x=>String(x.id)===String(u))||allProfiles.find(x=>cleanUser(x.username)===cleanUser(u));if(p&&p.username)return fixId1128(p.username);if(String(u)===String(ME_ID))return ME_RAW||'user';let cu=cleanUser(u);if(cu.length>20)return ME_RAW||'user';return fixId1128(cu)||ME_RAW||'user';}
function updateFollowMsg(){return;}
function openMessageFriend(){if(!VIEW_PROFILE)return;if(blockedUsers.includes(String(VIEW_PROFILE.id))){showToast('Blocked da - Unblock pannu da');return;}if(blockedMe.includes(String(VIEW_PROFILE.id))){showToast('Avan Unna Block Pannitan da');return;}location.href='chat.html?user='+encodeURIComponent(VIEW_USER);}
window.openMessageFriend=openMessageFriend; window.toggleFollow=window.pixoroToggleFollow; window.toggleF=window.pixoroToggleFollow;
function cleanFollowBtnsProfile(){if(window.pixoroPaintAllFollowBtns)window.pixoroPaintAllFollowBtns();}
function buildFollowMaps(){window.PIXORO_ID_TO_NAME=window.PIXORO_ID_TO_NAME||{};window.PIXORO_NAME_TO_ID=window.PIXORO_NAME_TO_ID||{};(allProfiles||[]).forEach(pp=>{window.PIXORO_ID_TO_NAME[String(pp.id)]=fixId1128(pp.username);window.PIXORO_NAME_TO_ID[fixId1128(pp.username)]=String(pp.id);});if(VIEW_PROFILE){window.PIXORO_ID_TO_NAME[String(VIEW_PROFILE.id)]=fixId1128(VIEW_PROFILE.username);window.PIXORO_NAME_TO_ID[fixId1128(VIEW_PROFILE.username)]=String(VIEW_PROFILE.id);}window.PIXORO_FOLLOWING=new Set((allFollows||[]).filter(f=>String(f.follower_id)===String(ME_ID)).map(f=>String(f.following_id)));window.PIXORO_FOLLOWING_NAMES=new Set([...window.PIXORO_FOLLOWING].map(id=>fixId1128(window.PIXORO_ID_TO_NAME[id]||'')));}
async function syncProfileFollow(){if(!VIEW_PROFILE||!ME_ID)return;let supa=pixoroProfileGetSupa();if(!supa)return;try{let f1=await supa.from('follows').select('id').eq('following_id',VIEW_PROFILE.id).eq('status','accepted');let f2=await supa.from('follows').select('id').eq('follower_id',VIEW_PROFILE.id).eq('status','accepted');let myFollowRes=await supa.from('follows').select('*').eq('follower_id',ME_ID).eq('following_id',VIEW_PROFILE.id).eq('status','accepted').maybeSingle();let myFollow=myFollowRes.data;let btn=document.getElementById('followBtnMain')||document.querySelector('[data-follow-user]');if(btn&&String(VIEW_PROFILE.id)!==String(ME_ID)){btn.classList.toggle('following',!!myFollow);btn.innerText=myFollow?'Following':'Follow';}let fc=document.getElementById('followerCount');if(fc)fc.textContent=(f1.data||[]).length||0;let fgc=document.getElementById('followingCount');if(fgc)fgc.textContent=(f2.data||[]).length||0;cleanFollowBtnsProfile();}catch(e){}}
window.syncProfileFollow=syncProfileFollow;
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncProfileFollow();});
window.addEventListener('pixoroFollowChanged',()=>{syncProfileFollow();});
function fixTabsIcon(){
  try{
    let a=document.getElementById('tabPosts'); if(a && !a.querySelector('svg')) a.innerHTML='<svg viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/></svg>';
    let b=document.getElementById('tabReels'); if(b && !b.querySelector('svg')) b.innerHTML='<svg viewBox="0 0 24 24"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><path d="M10 8.5 L15.5 12 L10 15.5 Z"/></svg>';
    let c=document.getElementById('tabSaved'); if(c && !c.querySelector('svg')) c.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 3.5 H18 V20.5 L12 16.5 L6 20.5 Z"/></svg>';
  }catch(e){}
}
window.fixTabsIcon=fixTabsIcon;
async function init(){
  if(_INIT_DONE)return;_INIT_DONE=true;
  try{
    let _pc=document.getElementById('postCount'); if(_pc) _pc.textContent='-';
    let _fc=document.getElementById('followerCount'); if(_fc) _fc.textContent='-';
    let _fgc=document.getElementById('followingCount'); if(_fgc) _fgc.textContent='-';
  }catch(e){}
  try{
    for(let i=0;i<15;i++){if(pixoroProfileGetSupa())break;await new Promise(r=>setTimeout(r,200));}
    let supa=pixoroProfileGetSupa(); if(!supa){pixoroShowError('Supa Kedaikala da');_INIT_DONE=false;return;}
    let session=null;
    for(let tryN=0; tryN<5; tryN++){
      try{ let sRes=await supa.auth.getSession(); session=sRes.data.session; if(session) break; }catch(e){}
      try{ let rRes=await supa.auth.refreshSession(); if(rRes.data && rRes.data.session){ session=rRes.data.session; break; } }catch(e){}
      await new Promise(r=>setTimeout(r,700));
    }
    if(!session){
      await new Promise(r=>setTimeout(r,1000));
      try{ let s3=await supa.auth.getSession(); if(s3.data.session) session=s3.data.session; }catch(e){}
    }
    if(!session){ location.href='login.html?v=1275'; return; }
    let authId = session.user.id; let effectiveEmail = session.user.email||'';
    let owned=[];
    try{ let r1=await supa.from('profiles').select('*').eq('owner_id',authId); if(r1.data) owned=owned.concat(r1.data); }catch(e){}
    try{ let r2=await supa.from('profiles').select('*').eq('id',authId).maybeSingle(); if(r2.data && !owned.find(p=>String(p.id)===String(r2.data.id))) owned.unshift(r2.data); }catch(e){}
    try{ if(effectiveEmail){ let r3=await supa.from('profiles').select('*').eq('gmail',String(effectiveEmail).toLowerCase()).maybeSingle(); if(r3.data && !owned.find(p=>String(p.id)===String(r3.data.id))) owned.unshift(r3.data); } }catch(e){}
    if(!owned.length){
      let defName=fixId1128(effectiveEmail.split('@')[0]);
      try{ let createdRes=await supa.from('profiles').insert({id:authId,username:defName,avatar_url:'',bio:'',owner_id:authId,gmail:String(effectiveEmail).toLowerCase(),email:String(effectiveEmail).toLowerCase()}).select('*').single(); owned=[createdRes.data||{id:authId,username:defName,avatar_url:'',bio:'',owner_id:authId}]; }catch(e){ owned=[{id:authId,username:defName,avatar_url:'',bio:'',owner_id:authId}]; }
    }
    MY_OWNED_PROFILES=owned;
    let _paramsEarly = new URLSearchParams(location.search); let urlIdEarly = _paramsEarly.get('u') || _paramsEarly.get('user') || '';
    let activeId=pixoroGetActiveId(); let myProfile=null; let _earlyOwned = null;
    if(urlIdEarly){ _earlyOwned = owned.find(p=>String(p.id)===String(urlIdEarly)) || owned.find(p=>fixId1128(p.username)===fixId1128(urlIdEarly)); }
    if(_earlyOwned){ myProfile=_earlyOwned; pixoroSetActiveId(myProfile.id); }
    else if(activeId && owned.find(p=>String(p.id)===String(activeId))){ myProfile=owned.find(p=>String(p.id)===String(activeId)); }
    else { myProfile=owned[0]; pixoroSetActiveId(myProfile.id); }
    ME_RAW=fixId1128(myProfile.username||effectiveEmail.split('@')[0]); ME_ID=myProfile.id||authId;
    window.ME_ID=ME_ID; window.ME_RAW=ME_RAW; window.MY_OWNED_PROFILES=owned;
    try{ await pixoroCleanExpiredStories(supa); }catch(e){}
    try{ localStorage.setItem('pixoro_auth_id', authId); localStorage.setItem('pixoro_username', ME_RAW); if(effectiveEmail) localStorage.setItem('pixoro_gmail', String(effectiveEmail).toLowerCase()); if(myProfile && myProfile.gmail) localStorage.setItem('pixoro_gmail', String(myProfile.gmail).toLowerCase()); }catch(e){}
    try{ pixoroGetAccounts(); pixoroUpdateTopName(); pixoroEnsureAccountSheets(); }catch(e){}
    try{ var sw=localStorage.getItem('pixoro_just_switched')||''; if(sw){ localStorage.removeItem('pixoro_just_switched'); setTimeout(()=>showToast('Switched to '+sw), 300); } }catch(e){}
    let _myP=String(myProfile.avatar_url||myProfile.profile_pic||myProfile.photo_url||'').trim(); if(_myP) pixoroSetAvatarFor(ME_ID,_myP);
    window.MY_PFP=_myP; window.ME_PFP=_myP;
    if(window.pixoroLoadFollowing)await window.pixoroLoadFollowing();
    let rawParam=new URLSearchParams(location.search).get('u')||new URLSearchParams(location.search).get('user')||''; let vp=null;
    if(!rawParam){ vp=myProfile; VIEW_USER=fixId1128(myProfile.username); }
    else if(rawParam.includes('-')&&rawParam.length>20){ let resId=await supa.from('profiles').select('*').eq('id',rawParam).maybeSingle(); if(resId.data) vp=resId.data; }
    else { let urlU=fixId1128(rawParam); VIEW_USER=urlU; let resU=await supa.from('profiles').select('*').eq('username',urlU).maybeSingle(); if(resU.data) vp=resU.data; else { let resAll=await supa.from('profiles').select('*').limit(100); vp=(resAll.data||[]).find(p=>fixId1128(p.username)===urlU)||null; } }
    if(!vp){pixoroUpdateTopName();return;}
    VIEW_PROFILE=vp;VIEW_USER=fixId1128(vp.username);window.VIEW_PROFILE=VIEW_PROFILE;window.VIEW_USER=VIEW_USER;
    let isMine=pixoroIsMyOwn(VIEW_PROFILE.id);
    if(isMine && String(VIEW_PROFILE.id)===String(ME_ID)){ try{ pixoroUpdateTopName(); }catch(e){} }
    let t=document.getElementById('tabSaved');if(t)t.style.display='block'; try{ pixoroUpdateTopName(); }catch(e){}
    let dn=document.getElementById('displayName'); if(dn) dn.innerText = VIEW_PROFILE.name||VIEW_PROFILE.full_name||VIEW_PROFILE.display_name||fixId1128(VIEW_PROFILE.username);
    let bioEl=document.getElementById('bioText'); if(bioEl) bioEl.innerText = String(VIEW_PROFILE.bio||'');
    let linkEl=document.getElementById('linkText'); if(linkEl) linkEl.innerText = VIEW_PROFILE.link||VIEW_PROFILE.website||'';
    let pfpEl=document.getElementById('pfpImg');if(pfpEl){pfpEl.dataset.errDone='';let _pfp=getPfpFrom(VIEW_PROFILE);let _l=document.getElementById('pfpLetter');if(_l)_l.innerText=letterFor(VIEW_USER);if(_pfp){pfpEl.src=_pfp;pfpEl.style.display='block';if(_l)_l.style.display='none';window.pixoroSetAvatarFlipImages(_pfp);}else{pfpEl.style.display='none';if(_l)_l.style.display='grid';}pfpEl.onerror=()=>pfpErr(pfpEl,VIEW_USER);} await pixoroPaintProfileRing();
    // ✅ v1275 - Init la Behind + 2 Photo da
    try{
      var _savedFull = localStorage.getItem('pixoro_full_v1275') || localStorage.getItem('pixoro_full_v1274');
      if(_savedFull && window.pixoroFull) window.pixoroFull = JSON.parse(_savedFull);
      if(VIEW_PROFILE && VIEW_PROFILE.avatar_back_url && String(VIEW_PROFILE.avatar_back_url).indexOf('pixoro-full:')===0){
        try{ window.pixoroFull = JSON.parse(String(VIEW_PROFILE.avatar_back_url).replace('pixoro-full:','')); }catch(e){}
      }
      window.pixoroShowBehindAvatar();
      window.pixoroRenderEditTwoPhotos();
    }catch(e){}
    let _ep=document.getElementById('editPfpPreview');if(_ep){let _epP=getPfpFrom(VIEW_PROFILE);if(_epP)_ep.src=_epP;}
    let navEl=document.getElementById('navPfp');if(navEl){navEl.dataset.errDone='';let _navP=getPfpFrom(myProfile);if(_navP){navEl.src=_navP;navEl.style.display='block';}else{navEl.style.display='none';}navEl.onerror=()=>pfpErr(navEl,ME_RAW);}
    let myFollowsRes={data:[]}, viewFollowersRes={data:[]}, viewFollowingRes={data:[]}, allP2Res={data:[]}, blRes={data:[]}, blMeRes={data:[]};
    let postsRes={data:[]}, reelsRes={data:[]};
    try{myFollowsRes=await supa.from('follows').select('follower_id,following_id,status').eq('follower_id',ME_ID).eq('status','accepted');}catch(e){}
    try{viewFollowersRes=await supa.from('follows').select('id').eq('following_id',VIEW_PROFILE.id).eq('status','accepted');}catch(e){}
    try{viewFollowingRes=await supa.from('follows').select('id').eq('follower_id',VIEW_PROFILE.id).eq('status','accepted');}catch(e){}
    try{allP2Res=await supa.from('profiles').select('*').limit(100);}catch(e){}
    try{blRes=await supa.from('blocked_users').select('*').eq('user_id',ME_ID);}catch(e){}
    try{blMeRes=await supa.from('blocked_users').select('*').eq('blocked_user_id',ME_ID);}catch(e){}
    await pixoroLoadBlockedAll();
    (blRes.data||[]).forEach(function(x){ if(!blockedUsers.includes(String(x.blocked_user_id))) blockedUsers.push(String(x.blocked_user_id)); });
    (blMeRes.data||[]).forEach(function(x){ if(!blockedMe.includes(String(x.user_id))) blockedMe.push(String(x.user_id)); });
    try{postsRes=await supa.from('posts').select('*').eq('user_id',VIEW_PROFILE.id).order('created_at',{ascending:false}).limit(60);}catch(e){ postsRes={data:[]}; }
    try{reelsRes=await supa.from('reels').select('*').eq('user_id',VIEW_PROFILE.id).order('created_at',{ascending:false}).limit(60);}catch(e){ reelsRes={data:[]}; }
    try{ let extraP=await supa.from('posts').select('*').eq('username',VIEW_USER).order('created_at',{ascending:false}).limit(60); (extraP.data||[]).forEach(p=>{ if(String(p.user_id)===String(VIEW_PROFILE.id)||String(p.owner_id)===String(VIEW_PROFILE.id)||!p.user_id) postsRes.data.push(p); }); }catch(e){}
    try{ let extraR=await supa.from('reels').select('*').eq('username',VIEW_USER).order('created_at',{ascending:false}).limit(60); (extraR.data||[]).forEach(p=>{ if(String(p.user_id)===String(VIEW_PROFILE.id)||String(p.owner_id)===String(VIEW_PROFILE.id)||!p.user_id) reelsRes.data.push(p); }); }catch(e){}
    allFollows=myFollowsRes.data||[];allProfiles=allP2Res.data||[];buildFollowMaps();
    let isFollow=window.PIXORO_FOLLOWING.has(String(VIEW_PROFILE.id));let isBlocked=blockedUsers.includes(String(VIEW_PROFILE.id));let isBlockedByThem=blockedMe.includes(String(VIEW_PROFILE.id));
    if(isMine){document.getElementById('actionArea').innerHTML='<button class="btn btnPrimary" onclick="openEditSheet()">Edit Profile</button><button class="btn" onclick="shareProfile()">Share Profile</button>';}
    else if(isBlocked){document.getElementById('actionArea').innerHTML='<button class="btn" onclick="unblockUserMain()">Unblock</button>';document.getElementById('blockedBanner').style.display='block';}
    else if(isBlockedByThem){document.getElementById('actionArea').innerHTML='<button class="btn" style="opacity:.5">User Not Available</button>';document.getElementById('blockedBanner').style.display='block';document.getElementById('blockedBanner').innerHTML='This user is not available da';}
    else{document.getElementById('actionArea').innerHTML='<button class="btn btnPrimary followBtnPerusa" id="followBtnMain" data-follow-user="'+VIEW_USER+'" data-follow-username="'+VIEW_USER+'" onclick="pixoroToggleFollow(\''+VIEW_USER+'\',this)">'+(isFollow?'Following':'Follow')+'</button><button class="btn" onclick="openMessageFriend()">Message</button>';}
    cleanFollowBtnsProfile();updateFollowMsg();
    let all=[];if(postsRes.data)all=all.concat(postsRes.data.map(p=>({...p,_from:'posts'})));if(reelsRes.data)all=all.concat(reelsRes.data.map(p=>({...p,_from:'reels'})));
    let seenUrl=new Set(),seenId=new Set(),deduped=[];for(let p of all){let raw=(p.media_url||p.video_url||p.image_url||p.image||'').trim();if(p.is_archived===true)continue;if(!raw){if(p.id){if(seenId.has(String(p.id)))continue;seenId.add(String(p.id));deduped.push(p);}continue;}let u=raw.split('?')[0].split('#')[0].toLowerCase().trim();let fileKey=u.includes('/storage/')?u.split('/storage/')[1]:u;if(seenUrl.has(u)||seenUrl.has(fileKey))continue;if(seenId.has(String(p.id)))continue;seenUrl.add(u);seenUrl.add(fileKey);seenId.add(String(p.id));deduped.push(p);}all=deduped;
    let posts2=all.filter(p=>{ if(String(p.user_id)===String(VIEW_PROFILE.id)) return true; if(String(p.owner_id)===String(VIEW_PROFILE.id)) return true; return false; });
    posts2=posts2.filter(p=>{let m=p.media_url||p.video_url||p.image_url||p.image||'';return !m||isRealPhoto(m);});posts2.forEach(p=>{if(!p.username||p.username.length>20)p.username=VIEW_USER;else p.username=fixId1128(p.username);});if(isBlocked||isBlockedByThem)posts2=[];myPosts=posts2;document.getElementById('postCount').textContent=myPosts.length;fixTabsIcon();renderGrid(myPosts);loadHighlights();document.getElementById('followerCount').textContent=(viewFollowersRes.data||[]).length||0;document.getElementById('followingCount').textContent=(viewFollowingRes.data||[]).length||0;if(new URLSearchParams(location.search).get('tab')==='saved')showTab('saved');
  }catch(e){pixoroShowError('init() Crash: '+e.message);_INIT_DONE=false;}
}
window.init=init;
async function pixoroOpenFollowList(type){let modal=document.getElementById('followModal');let listEl=document.getElementById('followModalList');let targetId=VIEW_PROFILE?VIEW_PROFILE.id:ME_ID;if(type==='posts'){listEl.innerHTML=myPosts.map(p=>{let url=p.media_url||p.video_url||p.image_url||'';return '<div class="pixoro-post-row"><img src="'+url+'" class="pixoro-post-thumb"><div style="flex:1"><b style="color:#fff">'+fixId1128(p.username)+'</b><div style="font-size:12px;color:#888">'+(p.caption||'Just Pixoro')+'</div></div><button onclick="openPixoroPost(\''+p.id+'\')" class="whiteBtn">Open</button></div>';}).join('')||'<div class="pixoro-empty">No posts yet</div>';modal.classList.add('show');return;}let supa=pixoroProfileGetSupa();if(!supa)return;let mu=document.getElementById('followModalUser');if(mu)mu.innerText=fixId1128(VIEW_PROFILE?VIEW_PROFILE.username:ME_RAW);let f1Res=await supa.from('follows').select('id').eq('following_id',targetId).eq('status','accepted');let f2Res=await supa.from('follows').select('id').eq('follower_id',targetId).eq('status','accepted');let f1=f1Res.data;let f2=f2Res.data;let fc1=document.getElementById('followModalFollowersCount');if(fc1)fc1.innerText=(f1||[]).length;let fc2=document.getElementById('followModalFollowingCount');if(fc2)fc2.innerText=(f2||[]).length;let listRes=type==='following'?await supa.from('follows').select('*').eq('follower_id',targetId).eq('status','accepted'):await supa.from('follows').select('*').eq('following_id',targetId).eq('status','accepted');let list=listRes.data||[];let ids=list.map(f=>type==='following'?f.following_id:f.follower_id).filter(Boolean);let profsMap={};if(ids.length){let profsRes=await supa.from('profiles').select('*').in('id',ids);(profsRes.data||[]).forEach(p=>profsMap[String(p.id)]=p);}window._pixoroFollowListData=list;window._pixoroFollowListType=type;window._pixoroFollowProfsMap=profsMap;pixoroRenderFollowList(list,profsMap,type);modal.classList.add('show');cleanFollowBtnsProfile();}
function pixoroRenderFollowList(list,profsMap,type){let listEl=document.getElementById('followModalList');if(!listEl)return;let html=list.map(f=>{let pid=type==='following'?f.following_id:f.follower_id;if(blockedUsers.includes(String(pid))||blockedMe.includes(String(pid)))return '';let pr=profsMap[String(pid)]||allProfiles.find(p=>String(p.id)===String(pid));let uname=pr?fixId1128(pr.username):displayNameFor(pid);let dname=pr?(pr.name||pr.full_name||pr.display_name||''):'';let pfp=pr?getPfpFrom(pr):'';let pfpHtml=pfp?'<img src="'+pfp+'" onerror="pfpErr(this,\''+uname+'\')" onclick="location.href=\'profile.html?user='+uname+'&v=1275\'" class="pixoro-follow-pfp">':'<div class="pixoro-follow-letter">'+letterFor(uname)+'</div>';let isF=window.PIXORO_FOLLOWING?window.PIXORO_FOLLOWING.has(String(pid)):false;let btnHtml=String(pid)===String(ME_ID)?'':(isF?'<button class="followMsgBtn" onclick="location.href=\'chat.html?user='+uname+'\'">Message</button>':'<button class="followBackBtn" onclick="pixoroToggleFollow(\''+uname+'\',this)">Follow back</button>');return '<div class="followRow">'+pfpHtml+'<b onclick="location.href=\'profile.html?user='+uname+'&v=1275\'" style="cursor:pointer">'+uname+'<small>'+(dname||uname)+'</small></b>'+btnHtml+'<span onclick="this.parentElement.remove()" class="pixoro-follow-x">X</span></div>';}).join('')||'<div class="pixoro-empty">No '+type+' yet</div>';listEl.innerHTML=html;}
function pixoroFilterFollowList(q){q=cleanUser(q);let list=window._pixoroFollowListData||[];let type=window._pixoroFollowListType||'followers';let map=window._pixoroFollowProfsMap||{};let filtered=list.filter(f=>{let pid=type==='following'?f.following_id:f.follower_id;let pr=map[String(pid)];let uname=pr?fixId1128(pr.username):'';return uname.includes(q);});pixoroRenderFollowList(filtered,map,type);}
window.pixoroOpenFollowList=pixoroOpenFollowList; window.pixoroFilterFollowList=pixoroFilterFollowList;
async function loadHighlights(){ try{ let h=document.getElementById('highlightList'); if(h){ h.style.display='none'; h.innerHTML=''; } }catch(e){} return; }
window.loadHighlights=loadHighlights; function openHighlightEdit(name){return;} window.openHighlightEdit=openHighlightEdit; function selectHLCover(url){return;} window.selectHLCover=selectHLCover; async function saveHighlightEdit(){return;} window.saveHighlightEdit=saveHighlightEdit; async function deleteHighlight(){return;} window.deleteHighlight=deleteHighlight;
async function unblockUserMain(){
  let supa=pixoroProfileGetSupa(); if(!supa || !VIEW_PROFILE) return;
  try{ await supa.from('blocked_users').delete().eq('user_id',ME_ID).eq('blocked_user_id',VIEW_PROFILE.id); }catch(e){}
  try{ await supa.from('blocks').delete().eq('blocker_id',ME_ID).eq('blocked_id',VIEW_PROFILE.id); }catch(e){}
  blockedUsers=blockedUsers.filter(x=>x!==String(VIEW_PROFILE.id));
  if(window.PIXORO_BLOCKED_IDS) window.PIXORO_BLOCKED_IDS = window.PIXORO_BLOCKED_IDS.filter(x=>String(x)!==String(VIEW_PROFILE.id));
  var bb=document.getElementById('blockedBanner'); if(bb) bb.style.display='none';
  let isFollow=window.PIXORO_FOLLOWING?window.PIXORO_FOLLOWING.has(String(VIEW_PROFILE.id)):false;
  document.getElementById('actionArea').innerHTML='<button class="btn btnPrimary followBtnPerusa" id="followBtnMain" data-follow-user="'+VIEW_USER+'" onclick="pixoroToggleFollow(\''+VIEW_USER+'\',this)">'+(isFollow?'Following':'Follow')+'</button><button class="btn" onclick="openMessageFriend()">Message</button>';
  cleanFollowBtnsProfile(); showToast('Unblocked da'); setTimeout(()=>location.reload(),500);
}
window.unblockUserMain=unblockUserMain;
async function blockPostUser(postId){let p=[...myPosts,...savedPosts].find(x=>String(x.id)===String(postId));if(!p)return;if(window.pixoroBlockUser)window.pixoroBlockUser(p.user_id||'', fixId1128(p.username||''));}
window.blockPostUser=blockPostUser;
let _PIXORO_GRID_KEY = '';
function renderGrid(list,emptyMsg){
  var gridEl = document.getElementById('myGrid');
  if(!gridEl) return;
  if(!list.length){ _PIXORO_GRID_KEY='empty|'+currentTab+'|'+(emptyMsg||''); gridEl.innerHTML='<div class="pixoro-grid-empty">'+(emptyMsg||'No posts yet')+'</div>'; return; }
  var newKey = currentTab+'|'+(emptyMsg||'')+'|'+list.map(function(p){ return String(p.id); }).join(',');
  if(newKey === _PIXORO_GRID_KEY) return;
  _PIXORO_GRID_KEY = newKey;
  gridEl.innerHTML = list.map(function(p){
    var best = getBestMedia(p);
    var reelIcon = best.isVid ? '<span class="gridReelBadge"><span class="gridPlayTri">▶</span></span>' : '';
    var media = best.isVid
      ? '<video src="'+best.url+'" muted playsinline preload="metadata" class="gridMedia"></video>'
      : '<img src="'+best.url+'" loading="lazy" decoding="async" onerror="this.src=\'https://via.placeholder.com/400x400/1a1a1a/fff?text=Pixoro\'" class="gridMedia">';
    return '<div class="gridItem" onclick="openPixoroPost(\''+p.id+'\')">'+media+reelIcon+'</div>';
  }).join('');
}
window.renderGrid=renderGrid;
async function loadSavedList(){let isMineNow=String(VIEW_PROFILE.id)===String(ME_ID);if(!isMineNow){savedPosts=[];return;}let supa=pixoroProfileGetSupa();if(!supa)return;let savesRes=await supa.from('saves').select('*').eq('user_id',ME_ID).order('created_at',{ascending:false});let saves=savesRes.data||[];let seen=new Set(),uniq=[];saves.forEach(s=>{let k=String(s.post_id);if(!seen.has(k)){seen.add(k);uniq.push(s);}});if(!uniq.length){savedPosts=[];fixTabsIcon();return;}let ids=uniq.map(s=>String(s.post_id)).filter(id=>pixoroIsUuidLocal(id));if(!ids.length){savedPosts=[];return;}let map={};try{let pr=await supa.from('posts').select('*').in('id',ids);(pr.data||[]).forEach(p=>map[String(p.id)]={...p,_from:'posts'});}catch(e){}try{let rr=await supa.from('reels').select('*').in('id',ids);(rr.data||[]).forEach(p=>{if(!map[String(p.id)])map[String(p.id)]={...p,_from:'reels'};});}catch(e){}savedPosts=ids.map(id=>map[id]).filter(Boolean).filter(p=>!p.is_archived);fixTabsIcon();}
function savedTouchStart(id){if(currentTab!=='saved')return;savedLongPressed=false;clearTimeout(savedTouchTimer);savedTouchTimer=setTimeout(()=>{savedLongPressed=true;openSavedUnsaveMenu(id);},600);}
function savedTouchEnd(){clearTimeout(savedTouchTimer);}
function savedLongPress(id){if(currentTab!=='saved')return;savedLongPressed=true;openSavedUnsaveMenu(id);}
window.savedTouchStart=savedTouchStart; window.savedTouchEnd=savedTouchEnd; window.savedLongPress=savedLongPress;
function openSavedUnsaveMenu(id){let menu=document.getElementById('pixoroMenu');menu.innerHTML='<div class="delete" onclick="unsaveFromProfile(\''+id+'\')">Unsave - Remove</div><div onclick="hideMenu()" class="pixoro-menu-cancel">Cancel</div>';menu.style.display='block';}
window.openSavedUnsaveMenu=openSavedUnsaveMenu;
function isOwnerOfPost(p){if(!p)return false;if(p.user_id&&String(p.user_id)===String(ME_ID))return true;if(p.owner_id&&String(p.owner_id)===String(ME_ID))return true;if(fixId1128(p.username)===fixId1128(ME_RAW))return true;return false;}
function openPixoroPost(id){
  if(currentTab==='saved' && savedLongPressed){ savedLongPressed=false; return; }
  let p=[...myPosts,...savedPosts].find(x=>String(x.id)==String(id));
  if(!p) return;
  try{
    localStorage.setItem("pixoro_open_post", String(id));
    localStorage.setItem("pixoro_open_post_url", (p.media_url||p.video_url||""));
    localStorage.setItem("pixoro_open_post_type", isReelPost(p) ? "reel" : "photo");
  }catch(e){}
  if(p._from==='reels' || isReelPost(p)){ location.href='reels.html?post='+encodeURIComponent(id)+'&v=1275'; return; }
  location.href='index.html?post='+encodeURIComponent(id)+'&v=1275'; return;
}
window.openPixoroPost=openPixoroPost;
function hideMenu(){document.getElementById('pixoroMenu').style.display='none';} window.hideMenu=hideMenu;
function hidePostLocal(id){hideMenu();if(!hiddenLocalIds.includes(String(id)))hiddenLocalIds.push(String(id));myPosts=myPosts.filter(p=>String(p.id)!==String(id));renderGrid(currentTab==='reels'?myPosts.filter(isReelPost):myPosts);showToast('Hidden for you da');} window.hidePostLocal=hidePostLocal;
async function pixoroRemoveFromGridLocal(id){hideMenu();let p=[...myPosts,...savedPosts].find(x=>String(x.id)===String(id));if(!isOwnerOfPost(p)){showToast('Un post mattum remove panna mudiyum da');return;}let supa=pixoroProfileGetSupa();if(!supa)return;let updRes=await supa.from('posts').update({is_archived:true}).eq('id',id);if(updRes.error)return showToast('Remove Aagala da');myPosts=myPosts.filter(p=>String(p.id)!==String(id));renderGrid(currentTab==='reels'?myPosts.filter(isReelPost):myPosts);} window.pixoroRemoveFromGridLocal=pixoroRemoveFromGridLocal;
async function deletePixoroPost(id){hideMenu();let p=[...myPosts,...savedPosts].find(x=>String(x.id)===String(id));if(!isOwnerOfPost(p)){showToast('Un post mattum delete panna mudiyum da');return;}if(!confirm('Delete pannava da?'))return;let supa=pixoroProfileGetSupa();if(!supa)return;let delRes=await supa.from('posts').delete().eq('id',id);if(delRes.error)return showToast('Delete Aagala da');myPosts=myPosts.filter(p=>String(p.id)!==String(id));renderGrid(currentTab==='reels'?myPosts.filter(isReelPost):myPosts);} window.deletePixoroPost=deletePixoroPost;
async function savePixoroPost(id){hideMenu();if(!pixoroIsUuidLocal(ME_ID)||!pixoroIsUuidLocal(id))return;let supa=pixoroProfileGetSupa();if(!supa)return;let saveRes=await supa.from('saves').upsert({post_id:id,user_id:ME_ID},{onConflict:'post_id,user_id'});if(saveRes.error&&!String(saveRes.error.message).includes('duplicate'))return showToast('Save Aagala da');if(currentTab==='saved')showTab('saved');} window.savePixoroPost=savePixoroPost;
async function unsaveFromProfile(id){hideMenu();let supa=pixoroProfileGetSupa();if(!supa)return;await supa.from('saves').delete().eq('post_id',id).eq('user_id',ME_ID);savedPosts=savedPosts.filter(p=>String(p.id)!==String(id));fixTabsIcon();renderGrid(savedPosts,'No saved posts da');} window.unsaveFromProfile=unsaveFromProfile;
function sharePixoroPost(id){hideMenu();try{navigator.clipboard.writeText(location.origin+'/index.html?post='+id);}catch(e){}} window.sharePixoroPost=sharePixoroPost;
async function showTab(type){currentTab=type;document.getElementById('tabPosts').classList.toggle('active',type=='all');document.getElementById('tabReels').classList.toggle('active',type=='reels');let st=document.getElementById('tabSaved');if(st)st.classList.toggle('active',type=='saved');fixTabsIcon();if(type=='saved'){await loadSavedList();renderGrid(savedPosts,'No saved posts da');return;}let list=myPosts;if(type=='reels')list=myPosts.filter(isReelPost);renderGrid(list);} window.showTab=showTab;
function openCreate(){location.href='upload.html';} window.openCreate=openCreate;
function openSettings(){
  try{
    let s = document.getElementById('setSheet');
    if(s){ s.style.display='flex'; if(window.updatePrivacyUI) updatePrivacyUI(); if(window.paintAllowBoxes) paintAllowBoxes(); if(window.syncSettingTop) syncSettingTop(); if(window.pixoroRefreshAccounts) window.pixoroRefreshAccounts(); return; }
    if(window.__settingsLoading) return; window.__settingsLoading = true;
    fetch('settings.html?v=1275').then(function(r){ if(!r.ok) throw new Error('404'); return r.text(); }).then(function(html){
      let h = document.getElementById('settingsHolder'); if(h && html.indexOf('setSheet')!==-1) h.innerHTML = html; window.__settingsLoading = false;
      let s2 = document.getElementById('setSheet'); if(s2) s2.style.display='flex';
      if(window.updatePrivacyUI) updatePrivacyUI(); if(window.paintAllowBoxes) paintAllowBoxes(); if(window.pixoroRefreshAccounts) window.pixoroRefreshAccounts();
    }).catch(function(){ window.__settingsLoading = false; showToast('Setting file illa da - settings.html upload pannu da'); });
  }catch(e){}
}
window.openSettings=openSettings;
async function doPixoroLogout(){
  try{ let supa=pixoroProfileGetSupa(); if(supa&&supa.auth) await supa.auth.signOut(); }catch(e){}
  try{ localStorage.removeItem('pixoro_avatar'); localStorage.removeItem('pixoro_pfp'); localStorage.removeItem('my_avatar'); localStorage.removeItem('pixoro_just_switched'); }catch(e){}
  location.href='login.html?v=1275';
}
window.doPixoroLogout=doPixoroLogout;
function shareProfile(){try{ if(!VIEW_USER) return; navigator.clipboard.writeText(location.origin+'/profile.html?user='+encodeURIComponent(VIEW_USER)); showToast('Link Copy Aayiduchu da'); }catch(e){}}
window.shareProfile=shareProfile;
let _hlIn=document.getElementById('hlCoverInput');
if(_hlIn)_hlIn.addEventListener('change',e=>{let f=e.target.files[0];if(!f)return; try{ if(editingCover && String(editingCover).indexOf('blob:')===0) URL.revokeObjectURL(editingCover); }catch(err){} editingCover=URL.createObjectURL(f); });
window.addEventListener('pixoroFollowChanged',()=>{updateFollowMsg();syncProfileFollow();});
window.addEventListener('error',function(e){let d=document.getElementById('debugBox');if(d){d.style.display='block';d.innerText='ERROR: '+e.message;}});
init();
