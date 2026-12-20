// ===== PIXORO PROFILE - v1380 - INSTANT + PREFETCH + SINGLE PFP FIX da =====
(function cleanStorage(){
  try{
    let del=[];
    for(let i=0;i<localStorage.length;i++){
      let k=localStorage.key(i);
      if(!k) continue;
      if(k==='pixoro_saved_accounts') del.push(k);
      if(k==='pixoro_owned_ids') del.push(k);
      if(k==='pixoro_owned_profiles') del.push(k);
      if(k.indexOf('pixoro_story_views_')===0) del.push(k);
      if(k==='pixoro_avatar_behind_photo') del.push(k);
    }
    del.forEach(k=>{try{localStorage.removeItem(k);}catch(e){}});
  }catch(e){}
})();

function pixoroProfileGetSupa(){
  try{
    if(typeof window.__pixoroRealGetSupa==='function'){ let s=window.__pixoroRealGetSupa(); if(s&&s.from) return s; }
    if(typeof window.pixoroGetSupa==='function'){ let s0=window.pixoroGetSupa(); if(s0&&s0.from) return s0; }
    if(typeof window.getSupa==='function'){ let s2=window.getSupa(); if(s2&&s2.from) return s2; }
    if(window.PIXORO&&typeof window.PIXORO.getSupa==='function'){ let s3=window.PIXORO.getSupa(); if(s3&&s3.from) return s3; }
  }catch(e){}
  if(window.supa&&window.supa.from) return window.supa;
  if(window.supabaseClient&&window.supabaseClient.from) return window.supabaseClient;
  if(window.__pixoroSupa&&window.__pixoroSupa.from) return window.__pixoroSupa;
  return null;
}
window.pixoroProfileGetSupa=pixoroProfileGetSupa;

function cleanUser(u){ if(!u) return ''; u=String(u).trim(); if(u.includes('@')) u=u.split('@')[0]; u=u.replace(/[^a-zA-Z0-9_.]/g,'').toLowerCase(); return u||''; }
function fixId1128(u){return cleanUser(u);}
function pixoroIsUuidLocal(s){ return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(s||'')); }
function pixoroAvatarKey(id){return 'pixoro_avatar_'+String(id||'');}
function pixoroGetAvatarFor(id){ try{ let v=localStorage.getItem(pixoroAvatarKey(id))||''; if(v.indexOf('data:image')===0) return ''; if(v.length>500) return ''; return v; }catch(e){return '';} }
function pixoroSetAvatarFor(id,url){ try{ if(!url){localStorage.removeItem(pixoroAvatarKey(id));return;} if(String(url).indexOf('data:image')===0) return; if(String(url).length>500) return; localStorage.setItem(pixoroAvatarKey(id),url); }catch(e){} }
function pixoroAvatarForAccount(a){ if(!a) return ''; if(a.avatar_url) return a.avatar_url; if(a.avatar&&String(a.avatar).indexOf('data:image')!==0) return a.avatar; if(a.id){ let l=pixoroGetAvatarFor(a.id); if(l) return l; } return ''; }
window.pixoroAvatarForAccount=pixoroAvatarForAccount;

let MY_OWNED_PROFILES=[];
function pixoroIsMyOwn(id){return MY_OWNED_PROFILES.some(p=>String(p.id)===String(id));}
function pixoroGetActiveId(){try{return localStorage.getItem('pixoro_active_id')||'';}catch(e){return '';}}
function pixoroSetActiveId(id){try{localStorage.setItem('pixoro_active_id',String(id||''));}catch(e){}}
window.pixoroGetActiveId=pixoroGetActiveId;

let ME_RAW='',ME_ID='',VIEW_USER='',VIEW_PROFILE=null;
let myPosts=[],savedPosts=[],allFollows=[],allProfiles=[];
let currentTab='all';
let blockedUsers=[],blockedMe=[];
let savedTouchTimer=null,savedLongPressed=false;
let _INIT_DONE=false,hiddenLocalIds=[];

function showToast(m){ let t=document.getElementById('toast'); if(!t) return; t.innerText=m; t.style.display='block'; setTimeout(()=>t.style.display='none',2500); }
window.showToast=showToast;

window.pixoroAvatarFlipped=false;
window.pixoroFlipAvatar=function(){window.pixoroProfilePfpClick();};
window.pixoroSetAvatarFlipImages=function(frontUrl){
  var front=document.getElementById('pfpImg'); if(front&&frontUrl){ front.src=frontUrl; window.pixoroMyPhotoUrl=frontUrl; }
  var wrap=document.getElementById('profilePfpWrap'); if(wrap){ wrap.style.width='84px';wrap.style.height='84px';wrap.style.borderRadius='50%';wrap.style.overflow='hidden';wrap.style.position='relative';wrap.style.flexShrink='0'; }
  if(front){ front.style.width='100%';front.style.height='100%';front.style.objectFit='cover';front.style.borderRadius='50%';front.style.position='relative';front.style.zIndex='2';front.style.display='block'; }
  try{
    var letter=document.getElementById('pfpLetter');
    if(letter && front && front.src && front.src.indexOf('http')===0) letter.style.display='none';
    if(wrap){
      var imgs=wrap.querySelectorAll('img');
      imgs.forEach(function(im){ if(im!==front) im.remove(); });
      var behind=wrap.querySelector('#pfpImgBehind,.behindAvatar,.pfpBehind');
      if(behind) behind.remove();
    }
  }catch(e){}
};
window.pixoroShowBehindAvatar=function(){}; window.pixoroRenderEditTwoPhotos=function(){};
window.pixoroProfilePfpClick=function(){
  var wrap=document.getElementById('profilePfpWrap'); if(!wrap) return;
  if(wrap.classList.contains('story-ring-unseen')||wrap.classList.contains('story-ring-seen')){ let uid=(window.VIEW_PROFILE&&window.VIEW_PROFILE.id)||window.ME_ID||ME_ID; location.href='./story.html?user='+encodeURIComponent(uid); return; }
  if(window.pixoroOpenPhotoPicker) window.pixoroOpenPhotoPicker();
};
function pixoroShowError(msg){ let d=document.getElementById('debugBox'); if(d){d.style.display='block';d.innerHTML+='<br>ERROR: '+msg;} }
async function pixoroSendNotification(){return;} window.pixoroSendNotification=pixoroSendNotification;

async function pixoroCleanExpiredStories(supa){
  try{ if(!supa) return; let now=new Date().toISOString(); let old24=new Date(Date.now()-24*60*60*1000).toISOString();
    try{supa.from('stories').delete().lt('expires_at',now).then(()=>{});}catch(e){}
    try{supa.from('stories').delete().lt('created_at',old24).then(()=>{});}catch(e){} }catch(e){}
}
window.pixoroCleanExpiredStories=pixoroCleanExpiredStories;

async function pixoroLoadBlockedAll(){
  var iBlocked=new Set(), theyBlockedMe=new Set(), allBlocked=new Set();
  try{ var supa=pixoroProfileGetSupa(); if(supa&&ME_ID){
      var [r1,r2,r3,r4]=await Promise.all([
        supa.from('blocked_users').select('blocked_user_id').eq('user_id',ME_ID),
        supa.from('blocked_users').select('user_id').eq('blocked_user_id',ME_ID),
        supa.from('blocks').select('blocked_id').eq('blocker_id',ME_ID),
        supa.from('blocks').select('blocker_id').eq('blocked_id',ME_ID)
      ]);
      (r1.data||[]).forEach(x=>{iBlocked.add(String(x.blocked_user_id));allBlocked.add(String(x.blocked_user_id));});
      (r2.data||[]).forEach(x=>{theyBlockedMe.add(String(x.user_id));allBlocked.add(String(x.user_id));});
      (r3.data||[]).forEach(x=>{var v=x.blocked_id||x.blocked_user_id; if(v){iBlocked.add(String(v));allBlocked.add(String(v));}});
      (r4.data||[]).forEach(x=>{theyBlockedMe.add(String(x.blocker_id));allBlocked.add(String(x.blocker_id));});
  }}catch(e){}
  blockedUsers=[...iBlocked]; blockedMe=[...theyBlockedMe];
  window.PIXORO_BLOCKED_IDS=[...allBlocked]; window.PIXORO_BLOCKED_USERS=[...iBlocked]; window.PIXORO_BLOCKED_ME=[...theyBlockedMe];
  return{blockedUsers:blockedUsers,blockedMe:blockedMe,allBlocked:allBlocked};
}
window.pixoroLoadBlockedAll=pixoroLoadBlockedAll;

async function pixoroBlockUserMain(userId,username){
  var supa=pixoroProfileGetSupa(); if(!supa||!ME_ID) return showToast('Server Illa da');
  var targetId=userId||(VIEW_PROFILE?VIEW_PROFILE.id:'');
  if(!targetId){ try{ var pr=await supa.from('profiles').select('id').eq('username',fixId1128(username||'')).maybeSingle(); if(pr.data) targetId=pr.data.id; }catch(e){} }
  if(!targetId||String(targetId)===String(ME_ID)) return showToast('Unna Block Panna Mudiyadhu da');
  try{await supa.from('blocked_users').upsert({user_id:ME_ID,blocked_user_id:targetId},{onConflict:'user_id,blocked_user_id'});}catch(e){}
  try{await supa.from('blocks').upsert({blocker_id:ME_ID,blocked_id:targetId},{onConflict:'blocker_id,blocked_id'});}catch(e){}
  if(!blockedUsers.includes(String(targetId))) blockedUsers.push(String(targetId));
  showToast('Blocked da'); setTimeout(function(){location.reload();},500);
}
window.pixoroBlockUser=pixoroBlockUserMain; window.pixoroBlockUserMain=pixoroBlockUserMain;

function isReelPost(p){
  if(p._from==='reels') return true; if(p.media_type==='reel') return true; if(p.media_type==='video') return true; if(p.media_type==='reels') return true;
  let m=(p.media_url||p.video_url||'').toLowerCase().split('?')[0];
  return m.endsWith('.mp4')||m.endsWith('.mov')||m.endsWith('.webm')||m.endsWith('.m4v');
}
function getBestMedia(p){
  if(p._from==='reels') return{url:p.video_url||p.media_url||'',isVid:true};
  let m=(p.media_url||p.video_url||'').toLowerCase().split('?')[0];
  if(m.endsWith('.mp4')||m.endsWith('.mov')||m.endsWith('.webm')||m.endsWith('.m4v')) return{url:p.media_url||p.video_url,isVid:true};
  return{url:p.media_url||p.video_url||p.image_url||p.image||'',isVid:false};
}
function isRealPhoto(url){ if(!url) return false; if(url.includes('ui-avatars')) return false; if(url.includes('placeholder')) return false; if(url.includes('undefined')) return false; return true; }
function letterFor(uname){ let l=(cleanUser(uname||'P').charAt(0).toUpperCase()||'P'); if(!/[A-Z]/.test(l)) l='P'; return l; }
function getPfpFrom(p){ if(!p) return ''; if(p.avatar_url) return p.avatar_url; if(p.profile_pic) return p.profile_pic; if(p.photo_url) return p.photo_url; if(p.avatar&&String(p.avatar).indexOf('data:image')!==0) return p.avatar; return pixoroGetAvatarFor(p.id); }
function pfpErr(el,uname){ if(el.dataset.errDone) return; el.dataset.errDone='1'; el.onerror=null; el.style.display='none'; let letterEl=document.getElementById('pfpLetter'); if(letterEl) letterEl.style.display='grid'; }
window.pfpErr=pfpErr;

function pixoroGetAccounts(){
  try{
    if(MY_OWNED_PROFILES&&MY_OWNED_PROFILES.length){ var realList=MY_OWNED_PROFILES.map(p=>{ var av=p.avatar_url||''; return{id:p.id,username:fixId1128(p.username),gmail:String(p.gmail||p.email||'').toLowerCase(),avatar:av,avatar_url:av}; }); try{localStorage.setItem('pixoro_accounts',JSON.stringify(realList));}catch(e){} return realList; }
    var list=JSON.parse(localStorage.getItem('pixoro_accounts')||'[]'); var curId=ME_ID||''; var curUser=fixId1128(ME_RAW||'');
    if(curId&&curUser&&!list.find(x=>String(x.id)===String(curId))) list.unshift({id:curId,username:curUser,gmail:'',avatar:'',avatar_url:''});
    list=list.map(a=>({id:a.id,username:fixId1128(a.username),gmail:String(a.gmail||a.email||'').toLowerCase(),avatar:(a.avatar_url||a.avatar||''),avatar_url:(a.avatar_url||a.avatar||'')}));
    var seen={}; list=list.filter(a=>{ if(!a||!a.username) return false; if(seen[String(a.id)]) return false; seen[String(a.id)]=1; return true; });
    try{localStorage.setItem('pixoro_accounts',JSON.stringify(list));}catch(e){} return list;
  }catch(e){return [];}
}
window.pixoroGetAccounts=pixoroGetAccounts;

function pixoroSaveAccount(uid,uname,avatar,gmail){
  try{ if(avatar&&String(avatar).indexOf('data:image')===0) avatar=''; if(avatar&&String(avatar).length>500) avatar='';
    var list=pixoroGetAccounts(); var ex=list.find(x=>String(x.id)===String(uid));
    if(ex){ ex.username=uname; ex.avatar=avatar||ex.avatar||''; ex.avatar_url=avatar||ex.avatar_url||''; if(gmail) ex.gmail=String(gmail).toLowerCase(); }
    else{ list.push({id:uid,username:uname,gmail:gmail?String(gmail).toLowerCase():'',avatar:avatar||'',avatar_url:avatar||''}); }
    try{localStorage.setItem('pixoro_accounts',JSON.stringify(list));}catch(e){} pixoroSetAvatarFor(uid,avatar||''); }catch(e){}
}
window.pixoroSaveAccount=pixoroSaveAccount;

function pixoroRefreshAccounts(){
  try{ var list=pixoroGetAccounts(); var el=document.getElementById('pixoroAccountsList'); var cnt=document.getElementById('pixoroAccountCount'); if(cnt) cnt.innerText=list.length+' Accounts'; if(!el) return; if(!list.length){el.innerHTML='<div>No accounts yet</div>';return;}
    var cur=ME_ID||'';
    el.innerHTML=list.map(function(a){ var isCur=String(a.id)===String(cur); var letter=(a.username||'P').charAt(0).toUpperCase(); var _av=pixoroAvatarForAccount(a); var pfp=_av?'<img src="'+_av+'" class="pixoro-acc-pfp">':'<div class="pixoro-acc-letter">'+letter+'</div>'; var right=isCur?'<span style="color:#0095F6">✓</span>':'<span>›</span>'; var sub=isCur?'Active':'Tap to switch'; return '<div onclick="pixoroSwitchAccount(\''+a.id+'\')" class="pixoro-acc-row">'+pfp+'<div style="flex:1"><b>'+a.username+'</b><small>'+sub+'</small></div>'+right+'</div>'; }).join(''); }catch(e){}
}
window.pixoroRefreshAccounts=pixoroRefreshAccounts;

function pixoroEnsureAccountSheets(){
  if(!document.getElementById('pixoroAccountSheet')){ var d=document.createElement('div'); d.id='pixoroAccountSheet'; d.className='pixoro-sheet-bg'; d.onclick=function(e){if(e.target===d) pixoroToggleAccountSwitcher(true);}; d.innerHTML='<div class="pixoro-sheet-box"><div id="pixoroAccountList"></div><div onclick="pixoroAddPixoro()">+ Add Pixoro</div></div>'; document.body.appendChild(d); }
  if(!document.getElementById('pixoroAddSheet')){ var d2=document.createElement('div'); d2.id='pixoroAddSheet'; d2.className='pixoro-sheet-bg'; d2.onclick=function(e){if(e.target===d2) d2.style.display='none';}; d2.innerHTML='<div class="pixoro-sheet-box"><div>Add Pixoro</div><button onclick="pixoroLoginExisting()">Log in</button><div onclick="pixoroCreateNewAccount()">Create new Pixoro</div><div onclick="pixoroForgotPassword()">Forgot Password?</div></div>'; document.body.appendChild(d2); }
}
function pixoroUpdateTopName(){
  var t=document.getElementById('topUsername'); if(!t) return; var name=fixId1128(ME_RAW||''); if(!name) return;
  if(t.querySelector('#pixoroTopArrow')){ var n=t.querySelector('#pixoroTopName'); if(n) n.innerText=name; return; }
  t.className='pixoro-top-name'; t.innerHTML='<span id="pixoroTopName">'+name+'</span> <span id="pixoroTopArrow">⌄</span>'; t.onclick=function(){pixoroToggleAccountSwitcher();};
}
window.pixoroUpdateTopName=pixoroUpdateTopName;

function pixoroToggleAccountSwitcher(forceClose){
  pixoroEnsureAccountSheets(); var s=document.getElementById('pixoroAccountSheet'); if(!s) return; var arrow=document.getElementById('pixoroTopArrow'); var isOpen=s.style.display==='flex';
  if(forceClose||isOpen){ s.style.display='none'; if(arrow) arrow.style.transform='rotate(0deg)'; return; }
  var list=pixoroGetAccounts(); var curId=ME_ID||'';
  var html=list.map(function(a){ var isCur=String(a.id)===String(curId); var letter=(a.username||'P').charAt(0).toUpperCase(); var _av=pixoroAvatarForAccount(a); var pfp=_av?'<img src="'+_av+'" class="pixoro-acc-pfp">':'<div class="pixoro-acc-letter">'+letter+'</div>'; var tick=isCur?'<span style="color:#0095F6">✓</span>':''; return '<div onclick="pixoroSwitchAccount(\''+a.id+'\')">'+pfp+'<b>'+a.username+'</b>'+tick+'</div>'; }).join('');
  document.getElementById('pixoroAccountList').innerHTML=html||'<div>No accounts yet</div>'; s.style.display='flex'; if(arrow) arrow.style.transform='rotate(180deg)';
}
window.pixoroToggleAccountSwitcher=pixoroToggleAccountSwitcher;

async function pixoroSwitchAccount(id){
  if(String(id)===String(ME_ID)){ var sh=document.getElementById('pixoroAccountSheet'); if(sh) sh.style.display='none'; return; }
  var list=pixoroGetAccounts(); var a=list.find(x=>String(x.id)===String(id)); var uname=a?fixId1128(a.username):'';
  if(pixoroIsMyOwn(id)||a){ try{localStorage.setItem('pixoro_just_switched',uname||'');}catch(e){} pixoroSetActiveId(id); try{localStorage.setItem('pixoro_username',uname||'');}catch(e){} setTimeout(function(){ location.href='profile.html?user='+encodeURIComponent(uname||id)+'&v=1380'; },150); return; }
  showToast('Account kedaikala da');
}
window.pixoroSwitchAccount=pixoroSwitchAccount;

function pixoroAddPixoro(){ pixoroEnsureAccountSheets(); var sh=document.getElementById('pixoroAccountSheet'); if(sh) sh.style.display='none'; var s=document.getElementById('pixoroAddSheet'); if(s) s.style.display='flex'; }
window.pixoroAddPixoro=pixoroAddPixoro;
async function pixoroLoginExisting(){ location.href='create-new-id.html?v=1380'; } window.pixoroLoginExisting=pixoroLoginExisting;
async function pixoroCreateNewAccount(){ location.href='create-new-id.html?v=1380'; } window.pixoroCreateNewAccount=pixoroCreateNewAccount;
window.pixoroAddAccount=pixoroAddPixoro;

async function pixoroForgotPassword(){
  var email=prompt('Pazhaya ID oda Email Enna da?'); if(!email||!email.includes('@')){ showToast('Correct Email Kudu da'); return; }
  var supa=pixoroProfileGetSupa(); if(!supa){ showToast('Server Connect Aagala da'); return; }
  var r=await supa.auth.resetPasswordForEmail(email.trim(),{redirectTo:location.origin+'/reset-password.html'});
  if(r.error){ showToast('Mail Anuppa Mudiyala da'); return; } showToast('Reset Link - Un Mail ku Poyiduchu da');
}
window.pixoroForgotPassword=pixoroForgotPassword; window.pixoroChangePassword=pixoroForgotPassword;

async function pixoroPaintProfileRing(){
  let b=document.querySelector('.profile-pfp-wrap, .pfpBig'); if(!b) return; b.id='profilePfpWrap'; b.classList.remove('story-ring-none','story-ring-unseen','story-ring-seen');
  let ring='story-ring-none';
  try{ let targetId=(window.VIEW_PROFILE&&window.VIEW_PROFILE.id)||window.ME_ID||ME_ID||''; let isMine=String(targetId)===String(window.ME_ID||ME_ID||'');
    if(isMine&&typeof pixoroGetMyStoryRing==='function'){ ring=await pixoroGetMyStoryRing(); }
    else if(typeof pixoroGetStoryRing==='function'){ ring=await pixoroGetStoryRing(targetId); }
    else if(typeof window.pixoroGetStoryRing==='function'){ ring=await window.pixoroGetStoryRing(targetId); }
    try{ let supa=pixoroProfileGetSupa(); if(supa&&targetId){ let res=await supa.from('stories').select('created_at,expires_at').eq('user_id',targetId).order('created_at',{ascending:false}).limit(1).maybeSingle(); let stCheck=res.data; if(stCheck){ if(stCheck.expires_at&&new Date(stCheck.expires_at)<new Date()) ring='story-ring-none'; else if(stCheck.created_at&&new Date(stCheck.created_at)<new Date(Date.now()-86400000)) ring='story-ring-none'; }else{ ring='story-ring-none'; } } }catch(e){}
  }catch(e){ring='story-ring-none';}
  if(ring!=='story-ring-none'&&ring!=='story-ring-unseen'&&ring!=='story-ring-seen') ring='story-ring-none';
  b.classList.add(ring); b.style.cursor='pointer'; b.onclick=function(){window.pixoroProfilePfpClick();};
  b.style.width='84px'; b.style.height='84px'; b.style.borderRadius='50%'; b.style.overflow='hidden'; b.style.position='relative'; b.style.flexShrink='0';
  let img=b.querySelector('#pfpImg'); if(img){ img.style.width='100%'; img.style.height='100%'; img.style.objectFit='cover'; img.style.borderRadius='50%'; }
  let _f=document.getElementById('pfpImg'); if(_f&&_f.src&&_f.src.indexOf('http')===0) window.pixoroSetAvatarFlipImages(_f.src);
}
window.pixoroForceBigPfp=pixoroPaintProfileRing; window.pixoroPaintProfileRing=pixoroPaintProfileRing;

function displayNameFor(u){ if(!u) return ME_RAW||'user'; let p=allProfiles.find(x=>String(x.id)===String(u)); if(!p) p=allProfiles.find(x=>cleanUser(x.username)===cleanUser(u)); if(p&&p.username) return fixId1128(p.username); if(String(u)===String(ME_ID)) return ME_RAW||'user'; let cu=cleanUser(u); if(cu.length>20) return ME_RAW||'user'; return fixId1128(cu)||ME_RAW||'user'; }
function updateFollowMsg(){return;}
function openMessageFriend(){ if(!VIEW_PROFILE) return; if(blockedUsers.includes(String(VIEW_PROFILE.id))) return showToast('Blocked da'); if(blockedMe.includes(String(VIEW_PROFILE.id))) return showToast('Avan Unna Block Pannitan da'); location.href='chat.html?user='+encodeURIComponent(VIEW_USER); }
window.openMessageFriend=openMessageFriend; window.toggleFollow=window.pixoroToggleFollow; window.toggleF=window.pixoroToggleFollow;
function cleanFollowBtnsProfile(){ if(window.pixoroPaintAllFollowBtns) window.pixoroPaintAllFollowBtns(); }
function buildFollowMaps(){
  window.PIXORO_ID_TO_NAME=window.PIXORO_ID_TO_NAME||{}; window.PIXORO_NAME_TO_ID=window.PIXORO_NAME_TO_ID||{};
  (allProfiles||[]).forEach(pp=>{ window.PIXORO_ID_TO_NAME[String(pp.id)]=fixId1128(pp.username); window.PIXORO_NAME_TO_ID[fixId1128(pp.username)]=String(pp.id); });
  if(VIEW_PROFILE){ window.PIXORO_ID_TO_NAME[String(VIEW_PROFILE.id)]=fixId1128(VIEW_PROFILE.username); window.PIXORO_NAME_TO_ID[fixId1128(VIEW_PROFILE.username)]=String(VIEW_PROFILE.id); }
  window.PIXORO_FOLLOWING=new Set((allFollows||[]).filter(f=>String(f.follower_id)===String(ME_ID)).map(f=>String(f.following_id)));
}
async function syncProfileFollow(){
  if(!VIEW_PROFILE||!ME_ID) return; let supa=pixoroProfileGetSupa(); if(!supa) return;
  try{ let [f1,f2]=await Promise.all([ supa.from('follows').select('id').eq('following_id',VIEW_PROFILE.id).eq('status','accepted'), supa.from('follows').select('id').eq('follower_id',VIEW_PROFILE.id).eq('status','accepted') ]);
    let fc=document.getElementById('followerCount'); if(fc) fc.textContent=(f1.data||[]).length||0; let fgc=document.getElementById('followingCount'); if(fgc) fgc.textContent=(f2.data||[]).length||0; cleanFollowBtnsProfile(); }catch(e){}
}
window.syncProfileFollow=syncProfileFollow;
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) syncProfileFollow(); });
window.addEventListener('pixoroFollowChanged',()=>{syncProfileFollow();});

function fixTabsIcon(){
  try{
    let a=document.getElementById('tabPosts');
    if(a) a.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/></svg>';
    let b=document.getElementById('tabReels');
    if(b) b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><rect x="2.5" y="2.5" width="19" height="19" rx="5"/><path d="M2.5 8h19M8 2.5L10.5 8M13 2.5L15.5 8M18 2.5L20.5 8"/><polygon points="10 9.5 16 12.5 10 15.5" fill="currentColor" stroke="none"/></svg>';
    let c=document.getElementById('tabSaved');
    if(c) c.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 3.5 H18 V20.5 L12 16.5 L6 20.5 Z"/></svg>';
  }catch(e){}
}
window.fixTabsIcon=fixTabsIcon;

async function init(){
  if(_INIT_DONE) return; _INIT_DONE=true;
  try{
    try{
      var _urlU=new URLSearchParams(location.search).get('u')||new URLSearchParams(location.search).get('user')||localStorage.getItem('pixoro_username')||'';
      var _ck=fixId1128(_urlU);
      if(_ck){
        var _cachedGrid=JSON.parse(localStorage.getItem('pixoro_grid_'+_ck)||'[]');
        if(_cachedGrid.length){ myPosts=_cachedGrid; fixTabsIcon(); renderGrid(myPosts); var _pc0=document.getElementById('postCount'); if(_pc0)_pc0.textContent=_cachedGrid.length; }
      }
    }catch(e){}

    for(let i=0;i<15;i++){ if(pixoroProfileGetSupa()) break; await new Promise(r=>setTimeout(r,200)); }
    let supa=pixoroProfileGetSupa(); if(!supa){pixoroShowError('Supa Kedaikala da');_INIT_DONE=false;return;}
    let session=null;
    for(let n=0;n<5;n++){ try{ let sRes=await supa.auth.getSession(); session=sRes.data.session; if(session) break; }catch(e){} try{ let rRes=await supa.auth.refreshSession(); if(rRes.data&&rRes.data.session){session=rRes.data.session;break;} }catch(e){} await new Promise(r=>setTimeout(r,700)); }
    if(!session){location.href='login.html?v=1380';return;}
    let authId=session.user.id; let effectiveEmail=session.user.email||'';
    let owned=[];
    try{ let r1=await supa.from('profiles').select('*').eq('owner_id',authId); if(r1.data) owned=owned.concat(r1.data); }catch(e){}
    try{ let r2=await supa.from('profiles').select('*').eq('id',authId).maybeSingle(); if(r2.data&&!owned.find(p=>String(p.id)===String(r2.data.id))) owned.unshift(r2.data); }catch(e){}
    try{ if(effectiveEmail){ let r3=await supa.from('profiles').select('*').eq('gmail',String(effectiveEmail).toLowerCase()).maybeSingle(); if(r3.data&&!owned.find(p=>String(p.id)===String(r3.data.id))) owned.unshift(r3.data); } }catch(e){}
    if(!owned.length){ let defName=fixId1128(effectiveEmail.split('@')[0]); owned=[{id:authId,username:defName,avatar_url:'',bio:'',owner_id:authId}]; }
    MY_OWNED_PROFILES=owned;
    let params=new URLSearchParams(location.search); let urlUser=params.get('u')||params.get('user')||'';
    let activeId=pixoroGetActiveId(); let myProfile=null;
    if(urlUser){ myProfile=owned.find(p=>String(p.id)===String(urlUser)); if(!myProfile) myProfile=owned.find(p=>fixId1128(p.username)===fixId1128(urlUser)); }
    if(!myProfile&&activeId) myProfile=owned.find(p=>String(p.id)===String(activeId));
    if(!myProfile) myProfile=owned[0]; pixoroSetActiveId(myProfile.id);
    ME_RAW=fixId1128(myProfile.username||effectiveEmail.split('@')[0]); ME_ID=myProfile.id||authId;
    window.ME_ID=ME_ID; window.ME_RAW=ME_RAW; window.MY_OWNED_PROFILES=owned;
    pixoroCleanExpiredStories(supa);
    try{ localStorage.setItem('pixoro_auth_id',authId); localStorage.setItem('pixoro_username',ME_RAW); }catch(e){}
    try{pixoroGetAccounts();pixoroUpdateTopName();pixoroEnsureAccountSheets();}catch(e){}
    let _myP=String(myProfile.avatar_url||myProfile.profile_pic||myProfile.photo_url||'').trim(); if(_myP) pixoroSetAvatarFor(ME_ID,_myP);
    window.MY_PFP=_myP; window.ME_PFP=_myP;
    if(window.pixoroLoadFollowing) window.pixoroLoadFollowing();
    let vp=null;
    if(!urlUser){ vp=myProfile; VIEW_USER=fixId1128(myProfile.username); }
    else if(urlUser.includes('-')&&urlUser.length>20){ let resId=await supa.from('profiles').select('*').eq('id',urlUser).maybeSingle(); if(resId.data) vp=resId.data; }
    else{ let urlU=fixId1128(urlUser); VIEW_USER=urlU; let resU=await supa.from('profiles').select('*').eq('username',urlU).maybeSingle(); if(resU.data) vp=resU.data; else{ let resAll=await supa.from('profiles').select('*').limit(100); vp=(resAll.data||[]).find(p=>fixId1128(p.username)===urlU)||null; } }
    if(!vp){pixoroUpdateTopName();return;}
    VIEW_PROFILE=vp; VIEW_USER=fixId1128(vp.username); window.VIEW_PROFILE=VIEW_PROFILE; window.VIEW_USER=VIEW_USER;
    try{
      var _cg=JSON.parse(localStorage.getItem('pixoro_grid_'+VIEW_USER)||'[]');
      if(_cg.length && !myPosts.length){ myPosts=_cg; fixTabsIcon(); renderGrid(myPosts); }
    }catch(e){}
    let isMine=pixoroIsMyOwn(VIEW_PROFILE.id);
    let dn=document.getElementById('displayName'); if(dn) dn.innerText=VIEW_PROFILE.name||VIEW_PROFILE.full_name||VIEW_PROFILE.display_name||fixId1128(VIEW_PROFILE.username);
    let bioEl=document.getElementById('bioText'); if(bioEl) bioEl.innerText=String(VIEW_PROFILE.bio||'');
    let linkEl=document.getElementById('linkText'); if(linkEl) linkEl.innerText=VIEW_PROFILE.link||VIEW_PROFILE.website||'';
    let pfpEl=document.getElementById('pfpImg');
    if(pfpEl){ pfpEl.dataset.errDone=''; let _pfp=getPfpFrom(VIEW_PROFILE); let _l=document.getElementById('pfpLetter'); if(_l) _l.innerText=letterFor(VIEW_USER); if(_pfp){ pfpEl.src=_pfp; pfpEl.style.display='block'; if(_l) _l.style.display='none'; window.pixoroSetAvatarFlipImages(_pfp); } else{ pfpEl.style.display='none'; if(_l) _l.style.display='grid'; } pfpEl.onerror=()=>pfpErr(pfpEl,VIEW_USER); }
    pixoroPaintProfileRing();
    let _ep=document.getElementById('editPfpPreview'); if(_ep){ let _epP=getPfpFrom(VIEW_PROFILE); if(_epP) _ep.src=_epP; }
    let navEl=document.getElementById('navPfp'); if(navEl){ navEl.dataset.errDone=''; let _navP=getPfpFrom(myProfile); if(_navP){navEl.src=_navP;navEl.style.display='block';} else{navEl.style.display='none';} navEl.onerror=()=>pfpErr(navEl,ME_RAW); }
    let [myFollowsRes,viewFollowersRes,viewFollowingRes,allP2Res,blRes,blMeRes,postsRes,reelsRes]=await Promise.all([
      supa.from('follows').select('follower_id,following_id,status').eq('follower_id',ME_ID).eq('status','accepted').then(r=>r).catch(()=>({data:[]})),
      supa.from('follows').select('id').eq('following_id',VIEW_PROFILE.id).eq('status','accepted').then(r=>r).catch(()=>({data:[]})),
      supa.from('follows').select('id').eq('follower_id',VIEW_PROFILE.id).eq('status','accepted').then(r=>r).catch(()=>({data:[]})),
      supa.from('profiles').select('*').limit(100).then(r=>r).catch(()=>({data:[]})),
      supa.from('blocked_users').select('*').eq('user_id',ME_ID).then(r=>r).catch(()=>({data:[]})),
      supa.from('blocked_users').select('*').eq('blocked_user_id',ME_ID).then(r=>r).catch(()=>({data:[]})),
      supa.from('posts').select('*').eq('user_id',VIEW_PROFILE.id).order('created_at',{ascending:false}).limit(60).then(r=>r).catch(()=>({data:[]})),
      supa.from('reels').select('*').eq('user_id',VIEW_PROFILE.id).order('created_at',{ascending:false}).limit(60).then(r=>r).catch(()=>({data:[]}))
    ]);
    pixoroLoadBlockedAll();
    (blRes.data||[]).forEach(x=>{ if(!blockedUsers.includes(String(x.blocked_user_id))) blockedUsers.push(String(x.blocked_user_id)); });
    (blMeRes.data||[]).forEach(x=>{ if(!blockedMe.includes(String(x.user_id))) blockedMe.push(String(x.user_id)); });
    try{ let [extraP,extraR]=await Promise.all([ supa.from('posts').select('*').eq('username',VIEW_USER).order('created_at',{ascending:false}).limit(60), supa.from('reels').select('*').eq('username',VIEW_USER).order('created_at',{ascending:false}).limit(60) ]);
      (extraP.data||[]).forEach(p=>{ if(String(p.user_id)===String(VIEW_PROFILE.id)||!p.user_id) postsRes.data.push(p); });
      (extraR.data||[]).forEach(p=>{ if(String(p.user_id)===String(VIEW_PROFILE.id)||!p.user_id) reelsRes.data.push(p); }); }catch(e){}
    allFollows=myFollowsRes.data||[]; allProfiles=allP2Res.data||[]; buildFollowMaps();
    let isFollow=window.PIXORO_FOLLOWING.has(String(VIEW_PROFILE.id)); let isBlocked=blockedUsers.includes(String(VIEW_PROFILE.id)); let isBlockedByThem=blockedMe.includes(String(VIEW_PROFILE.id));
    let actionEl=document.getElementById('actionArea');
    if(actionEl){ if(isMine){ actionEl.innerHTML='<button class="btn btnPrimary" onclick="openEditSheet()">Edit Profile</button><button class="btn" onclick="shareProfile()">Share Profile</button>'; } else if(isBlocked){ actionEl.innerHTML='<button class="btn" onclick="unblockUserMain()">Unblock</button>'; let bb=document.getElementById('blockedBanner'); if(bb) bb.style.display='block'; } else if(isBlockedByThem){ actionEl.innerHTML='<button class="btn" style="opacity:.5">User Not Available</button>'; } else{ let label=isFollow?'Following':'Follow'; actionEl.innerHTML='<button class="btn btnPrimary" id="followBtnMain" onclick="pixoroToggleFollow(\''+VIEW_USER+'\',this)">'+label+'</button><button class="btn" onclick="openMessageFriend()">Message</button>'; } }
    cleanFollowBtnsProfile();
    let all=[]; if(postsRes.data) all=all.concat(postsRes.data.map(p=>({...p,_from:'posts'}))); if(reelsRes.data) all=all.concat(reelsRes.data.map(p=>({...p,_from:'reels'})));
    let seenUrl=new Set(), seenId=new Set(), deduped=[];
    for(let p of all){ if(p.is_archived===true) continue; let raw=(p.media_url||p.video_url||p.image_url||p.image||'').trim(); if(!raw){ if(p.id&&!seenId.has(String(p.id))){seenId.add(String(p.id));deduped.push(p);} continue; } let u=raw.split('?')[0].split('#')[0].toLowerCase().trim(); if(seenUrl.has(u)) continue; if(seenId.has(String(p.id))) continue; seenUrl.add(u); seenId.add(String(p.id)); deduped.push(p); }
    let posts2=deduped.filter(p=>{ if(String(p.user_id)===String(VIEW_PROFILE.id)) return true; if(String(p.owner_id)===String(VIEW_PROFILE.id)) return true; return false; });
    if(isBlocked||isBlockedByThem) posts2=[]; myPosts=posts2;
    try{ localStorage.setItem('pixoro_grid_'+VIEW_USER, JSON.stringify(myPosts.slice(0,30))); }catch(e){}
    let pc=document.getElementById('postCount'); if(pc) pc.textContent=myPosts.length;
    let fc=document.getElementById('followerCount'); if(fc) fc.textContent=(viewFollowersRes.data||[]).length||0;
    let fgc=document.getElementById('followingCount'); if(fgc) fgc.textContent=(viewFollowingRes.data||[]).length||0;
    fixTabsIcon(); renderGrid(myPosts); loadHighlights();
    if(new URLSearchParams(location.search).get('tab')==='saved') showTab('saved');
  }catch(e){ pixoroShowError('init Crash: '+e.message); _INIT_DONE=false; }
}
window.init=init;

async function pixoroOpenFollowList(type){
  let modal=document.getElementById('followModal'); let listEl=document.getElementById('followModalList'); let targetId=VIEW_PROFILE?VIEW_PROFILE.id:ME_ID;
  if(type==='posts'){ let g=document.getElementById('myGrid'); if(g) g.scrollIntoView({behavior:'smooth',block:'start'}); return; }
  modal.classList.add('show'); if(listEl) listEl.innerHTML='<div style="padding:20px;text-align:center;color:#888">Loading da...</div>';
  let mu=document.getElementById('followModalUser'); if(mu) mu.innerText=fixId1128(VIEW_PROFILE?VIEW_PROFILE.username:ME_RAW);
  let supa=pixoroProfileGetSupa(); if(!supa) return; let listRes=null;
  if(type==='following'){ listRes=await supa.from('follows').select('*').eq('follower_id',targetId).eq('status','accepted'); } else{ listRes=await supa.from('follows').select('*').eq('following_id',targetId).eq('status','accepted'); }
  let list=listRes.data||[]; let ids=list.map(f=>type==='following'?f.following_id:f.follower_id).filter(Boolean); let profsMap={};
  if(ids.length){ let profsRes=await supa.from('profiles').select('*').in('id',ids); (profsRes.data||[]).forEach(p=>profsMap[String(p.id)]=p); }
  window._pixoroFollowListData=list; window._pixoroFollowListType=type; window._pixoroFollowProfsMap=profsMap; pixoroRenderFollowList(list,profsMap,type); cleanFollowBtnsProfile();
}
function pixoroRenderFollowList(list,profsMap,type){
  let listEl=document.getElementById('followModalList'); if(!listEl) return;
  let html=list.map(f=>{ let pid=type==='following'?f.following_id:f.follower_id; if(blockedUsers.includes(String(pid))) return ''; if(blockedMe.includes(String(pid))) return ''; let pr=profsMap[String(pid)]||allProfiles.find(p=>String(p.id)===String(pid)); let uname=pr?fixId1128(pr.username):displayNameFor(pid); let pfp=pr?getPfpFrom(pr):''; let pfpHtml=pfp?'<img src="'+pfp+'" class="pixoro-follow-pfp">':'<div>'+letterFor(uname)+'</div>'; return '<div>'+pfpHtml+'<b>'+uname+'</b></div>'; }).join('')||'<div>No '+type+' yet</div>';
  listEl.innerHTML=html;
}
function pixoroFilterFollowList(q){ q=cleanUser(q); let list=window._pixoroFollowListData||[]; let type=window._pixoroFollowListType||'followers'; let map=window._pixoroFollowProfsMap||{}; let filtered=list.filter(f=>{ let pid=type==='following'?f.following_id:f.follower_id; let pr=map[String(pid)]; let uname=pr?fixId1128(pr.username):''; return uname.includes(q); }); pixoroRenderFollowList(filtered,map,type); }
window.pixoroOpenFollowList=pixoroOpenFollowList; window.pixoroFilterFollowList=pixoroFilterFollowList;

async function loadHighlights(){ try{ let h=document.getElementById('highlightList'); if(h){h.style.display='none';h.innerHTML='';} }catch(e){} return; }
window.loadHighlights=loadHighlights;
function openHighlightEdit(name){return;} window.openHighlightEdit=openHighlightEdit;
function selectHLCover(url){return;} window.selectHLCover=selectHLCover;
async function saveHighlightEdit(){return;} window.saveHighlightEdit=saveHighlightEdit;
async function deleteHighlight(){return;} window.deleteHighlight=deleteHighlight;

async function unblockUserMain(){ let supa=pixoroProfileGetSupa(); if(!supa||!VIEW_PROFILE) return; try{await supa.from('blocked_users').delete().eq('user_id',ME_ID).eq('blocked_user_id',VIEW_PROFILE.id);}catch(e){} try{await supa.from('blocks').delete().eq('blocker_id',ME_ID).eq('blocked_id',VIEW_PROFILE.id);}catch(e){} blockedUsers=blockedUsers.filter(x=>x!==String(VIEW_PROFILE.id)); let bb=document.getElementById('blockedBanner'); if(bb) bb.style.display='none'; showToast('Unblocked da'); setTimeout(()=>location.reload(),500); }
window.unblockUserMain=unblockUserMain;
async function blockPostUser(postId){ let p=[...myPosts,...savedPosts].find(x=>String(x.id)===String(postId)); if(!p) return; if(window.pixoroBlockUser) window.pixoroBlockUser(p.user_id||'',fixId1128(p.username||'')); }
window.blockPostUser=blockPostUser;

async function pixoroPaintProfileViews(){
  try{
    var cards=[...document.querySelectorAll('[data-vx-id]')]; if(!cards.length) return;
    var supa=pixoroProfileGetSupa(); if(!supa) return;
    var ids=[...new Set(cards.map(c=>String(c.dataset.vxId)).filter(pixoroIsUuidLocal))]; if(!ids.length) return;
    var vr=await supa.from('reel_views').select('post_id,user_id,viewer_key').in('post_id',ids);
    if(vr.error){ pixoroShowError("Views: "+vr.error.message); return; }
    var vm={}; (vr.data||[]).forEach(x=>{var k=String(x.post_id); if(!vm[k])vm[k]=new Set(); var key=x.user_id||x.viewer_key||k; vm[k].add(String(key));});
    cards.forEach(function(c){
      if(getComputedStyle(c).position==="static") c.style.position="relative";
      var isReel=!!c.querySelector('video');
      var top=c.querySelector('.vxTopReel');
      if(isReel){
        if(!top){ top=document.createElement('div'); top.className='vxTopReel'; top.style.cssText="position:absolute!important;top:6px!important;right:6px!important;z-index:999!important;pointer-events:none!important;background:transparent!important;display:flex!important"; c.appendChild(top); }
        top.style.display="flex";
        top.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><rect x="2.5" y="2.5" width="19" height="19" rx="5"/><path d="M2.5 8h19M8 2.5L10.5 8M13 2.5L15.5 8M18 2.5L20.5 8"/><polygon points="10 9.5 16 12.5 10 15.5" fill="#fff" stroke="none"/></svg>';
      } else if(top){ top.remove(); }
      var box=c.querySelector('.vxThumbViews');
      if(!box){ box=document.createElement('div'); box.className='vxThumbViews'; box.style.cssText="position:absolute!important;left:6px!important;bottom:6px!important;z-index:999!important;color:#fff!important;font-size:12px!important;font-weight:700!important;text-shadow:0 1px 4px rgba(0,0,0,.9)!important;pointer-events:none!important;display:flex!important;gap:4px!important;align-items:center!important;background:transparent!important"; c.appendChild(box); }
      var v=vm[String(c.dataset.vxId)]?vm[String(c.dataset.vxId)].size:0;
      box.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg><span>'+Number(v).toLocaleString('en-IN')+'</span>';
    });
  }catch(e){}
}
window.pixoroPaintProfileViews=pixoroPaintProfileViews;

let _PIXORO_GRID_KEY='';
function renderGrid(list,emptyMsg){
  var gridEl=document.getElementById('myGrid'); if(!gridEl) return; gridEl.classList.toggle('reelsFull',currentTab==='reels');
  if(!list.length){ _PIXORO_GRID_KEY='empty|'+currentTab; gridEl.innerHTML='<div>'+(emptyMsg||'No posts yet')+'</div>'; return; }
  var newKey=currentTab+'|'+list.map(p=>String(p.id)).join(',');
  if(newKey===_PIXORO_GRID_KEY){ setTimeout(pixoroPaintProfileViews,50); return; }
  _PIXORO_GRID_KEY=newKey;
  gridEl.innerHTML=list.map(p=>{ var best=getBestMedia(p); var vidUrl=best.url.split('#')[0]+'#t=0.5'; var media=best.isVid?'<video src="'+vidUrl+'" muted playsinline preload="metadata" class="gridMedia"></video>':'<img src="'+best.url+'" loading="lazy" class="gridMedia">'; return '<div class="gridItem" data-vx-id="'+p.id+'" style="position:relative" onclick="openPixoroPost(\''+p.id+'\')">'+media+'</div>'; }).join('');
  setTimeout(function(){pixoroPaintProfileViews();},100);
}
window.renderGrid=renderGrid;

async function loadSavedList(){
  let isMineNow=String(VIEW_PROFILE.id)===String(ME_ID); if(!isMineNow){savedPosts=[];return;}
  let supa=pixoroProfileGetSupa(); if(!supa) return;
  let savesRes=await supa.from('saves').select('*').eq('user_id',ME_ID).order('created_at',{ascending:false});
  let saves=savesRes.data||[]; let seen=new Set(), uniq=[]; saves.forEach(s=>{ let k=String(s.post_id); if(!seen.has(k)){seen.add(k);uniq.push(s);} });
  if(!uniq.length){savedPosts=[];return;} let ids=uniq.map(s=>String(s.post_id)).filter(id=>pixoroIsUuidLocal(id)); if(!ids.length){savedPosts=[];return;}
  let map={};
  try{ let pr=await supa.from('posts').select('*').in('id',ids); (pr.data||[]).forEach(p=>map[String(p.id)]={...p,_from:'posts'}); }catch(e){}
  try{ let rr=await supa.from('reels').select('*').in('id',ids); (rr.data||[]).forEach(p=>{if(!map[String(p.id)]) map[String(p.id)]={...p,_from:'reels'};}); }catch(e){}
  savedPosts=ids.map(id=>map[id]).filter(Boolean).filter(p=>!p.is_archived);
}
function savedTouchStart(id){ if(currentTab!=='saved') return; savedLongPressed=false; clearTimeout(savedTouchTimer); savedTouchTimer=setTimeout(()=>{savedLongPressed=true;openSavedUnsaveMenu(id);},600); }
function savedTouchEnd(){clearTimeout(savedTouchTimer);}
function savedLongPress(id){ if(currentTab!=='saved') return; savedLongPressed=true; openSavedUnsaveMenu(id); }
window.savedTouchStart=savedTouchStart; window.savedTouchEnd=savedTouchEnd; window.savedLongPress=savedLongPress;
function openSavedUnsaveMenu(id){ let menu=document.getElementById('pixoroMenu'); menu.innerHTML='<div onclick="unsaveFromProfile(\''+id+'\')">Unsave</div><div onclick="hideMenu()">Cancel</div>'; menu.style.display='block'; }
window.openSavedUnsaveMenu=openSavedUnsaveMenu;

function isOwnerOfPost(p){ if(!p) return false; if(p.user_id&&String(p.user_id)===String(ME_ID)) return true; if(p.owner_id&&String(p.owner_id)===String(ME_ID)) return true; return fixId1128(p.username)===fixId1128(ME_RAW); }
function openPixoroPost(id){
  if(currentTab==='saved'&&savedLongPressed){savedLongPressed=false;return;}
  let p=[...myPosts,...savedPosts].find(x=>String(x.id)==String(id)); if(!p) return;
  try{ localStorage.setItem('pixoro_open_post',String(id)); localStorage.setItem('pixoro_open_post_url',p.media_url||p.video_url||''); localStorage.setItem('pixoro_open_post_type',isReelPost(p)?'reel':'photo'); }catch(e){}
  var dest=(p._from==='reels'||isReelPost(p))?'reels.html?post='+encodeURIComponent(id)+'&v=1380':'index.html?post='+encodeURIComponent(id)+'&v=1380';
  try{ var s2=pixoroProfileGetSupa(); if(s2&&pixoroIsUuidLocal(id)){ s2.from('reel_views').insert({post_id:String(id),user_id:pixoroIsUuidLocal(ME_ID)?ME_ID:null}).then(function(){ location.href=dest; }).catch(function(){ location.href=dest; }); setTimeout(function(){ location.href=dest; },600); return; } }catch(e){}
  location.href=dest;
}
window.openPixoroPost=openPixoroPost;
function hideMenu(){ document.getElementById('pixoroMenu').style.display='none'; } window.hideMenu=hideMenu;
function hidePostLocal(id){ hideMenu(); myPosts=myPosts.filter(p=>String(p.id)!==String(id)); _PIXORO_GRID_KEY=''; renderGrid(myPosts); showToast('Hidden da'); } window.hidePostLocal=hidePostLocal;
async function pixoroRemoveFromGridLocal(id){ hideMenu(); let p=[...myPosts,...savedPosts].find(x=>String(x.id)===String(id)); if(!isOwnerOfPost(p)) return showToast('Un post mattum da'); let supa=pixoroProfileGetSupa(); if(!supa) return; let res=await supa.from('posts').update({is_archived:true}).eq('id',id); if(res.error) return showToast('Remove Aagala da'); myPosts=myPosts.filter(p=>String(p.id)!==String(id)); _PIXORO_GRID_KEY=''; renderGrid(myPosts); }
window.pixoroRemoveFromGridLocal=pixoroRemoveFromGridLocal;
async function deletePixoroPost(id){ hideMenu(); let p=[...myPosts,...savedPosts].find(x=>String(x.id)===String(id)); if(!isOwnerOfPost(p)) return showToast('Un post mattum da'); let supa=pixoroProfileGetSupa(); if(!supa) return; let res=await supa.from('posts').delete().eq('id',id); if(res.error) return showToast('Delete Aagala da'); myPosts=myPosts.filter(p=>String(p.id)!==String(id)); _PIXORO_GRID_KEY=''; renderGrid(myPosts); showToast('Deleted da'); }
window.deletePixoroPost=deletePixoroPost;
async function savePixoroPost(id){ hideMenu(); if(!pixoroIsUuidLocal(ME_ID)||!pixoroIsUuidLocal(id)) return; let supa=pixoroProfileGetSupa(); if(!supa) return; let res=await supa.from('saves').upsert({post_id:id,user_id:ME_ID},{onConflict:'post_id,user_id'}); if(res.error) return showToast('Save Aagala da'); if(currentTab==='saved') showTab('saved'); }
window.savePixoroPost=savePixoroPost;
async function unsaveFromProfile(id){ hideMenu(); let supa=pixoroProfileGetSupa(); if(!supa) return; await supa.from('saves').delete().eq('post_id',id).eq('user_id',ME_ID); savedPosts=savedPosts.filter(p=>String(p.id)!==String(id)); _PIXORO_GRID_KEY=''; renderGrid(savedPosts,'No saved posts da'); }
window.unsaveFromProfile=unsaveFromProfile;
function sharePixoroPost(id){ hideMenu(); try{navigator.clipboard.writeText(location.origin+'/index.html?post='+id);}catch(e){} } window.sharePixoroPost=sharePixoroPost;

async function showTab(type){
  currentTab=type; document.getElementById('tabPosts').classList.toggle('active',type=='all'); document.getElementById('tabReels').classList.toggle('active',type=='reels');
  let st=document.getElementById('tabSaved'); if(st) st.classList.toggle('active',type=='saved');
  var g=document.getElementById('myGrid'); if(g) g.classList.toggle('reelsFull',type==='reels'); fixTabsIcon();
  if(type=='saved'){ await loadSavedList(); renderGrid(savedPosts,'No saved posts da'); return; }
  let list=myPosts; if(type=='reels') list=myPosts.filter(isReelPost); renderGrid(list);
}
window.showTab=showTab;
function openCreate(){location.href='upload.html';} window.openCreate=openCreate;

function openSettings(){
  try{ let s=document.getElementById('setSheet'); if(s){ s.style.display='flex'; if(window.updatePrivacyUI) updatePrivacyUI(); if(window.paintAllowBoxes) paintAllowBoxes(); if(window.syncSettingTop) syncSettingTop(); if(window.pixoroRefreshAccounts) window.pixoroRefreshAccounts(); return; }
    if(window.__settingsLoading) return; window.__settingsLoading=true;
    fetch('settings.html?v=1380').then(r=>{if(!r.ok) throw new Error('404');return r.text();}).then(html=>{ let h=document.getElementById('settingsHolder'); if(h&&html.indexOf('setSheet')!==-1) h.innerHTML=html; window.__settingsLoading=false; let s2=document.getElementById('setSheet'); if(s2) s2.style.display='flex'; }).catch(()=>{ window.__settingsLoading=false; showToast('Setting file illa da'); }); }catch(e){}
}
window.openSettings=openSettings;

async function doPixoroLogout(){ try{ let supa=pixoroProfileGetSupa(); if(supa&&supa.auth) await supa.auth.signOut(); }catch(e){} location.href='login.html?v=1380'; }
window.doPixoroLogout=doPixoroLogout;

function shareProfile(){ try{ if(!VIEW_USER) return; navigator.clipboard.writeText(location.origin+'/profile.html?user='+encodeURIComponent(VIEW_USER)); showToast('Link Copy Aayiduchu da'); }catch(e){} }
window.shareProfile=shareProfile;

let _hlIn=document.getElementById('hlCoverInput'); if(_hlIn){ _hlIn.addEventListener('change',e=>{ let f=e.target.files[0]; if(!f) return; }); }
window.addEventListener('pixoroFollowChanged',()=>{ updateFollowMsg(); syncProfileFollow(); });
window.addEventListener('error',function(e){ let d=document.getElementById('debugBox'); if(d){d.style.display='block';d.innerText='ERROR: '+e.message;} });

(function(){
  let t=null;
  document.addEventListener('touchstart',function(e){
    let wrap=e.target.closest('#profilePfpWrap,.profile-pfp-wrap,#pfpImg');
    if(!wrap) return;
    t=setTimeout(function(){
      let img=document.getElementById('pfpImg'); if(!img||!img.src) return;
      let old=document.getElementById('pixoroBigDp'); if(old) old.remove();
      let d=document.createElement('div'); d.id='pixoroBigDp';
      d.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.92);z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px";
      d.innerHTML='<img src="'+img.src+'" style="width:260px;height:260px;border-radius:50%;object-fit:cover;border:3px solid #2C2C2E"><button id="pixoroEditBtn" style="width:46px;height:46px;border-radius:50%;background:transparent;border:1.5px solid #fff;color:#fff;display:flex;align-items:center;justify-content:center;padding:0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg></button>';
      document.body.appendChild(d);
      d.onclick=function(){d.remove()};
      let b=document.getElementById('pixoroEditBtn');
      if(b) b.onclick=function(ev){ev.stopPropagation(); d.remove(); if(window.openEditSheet) window.openEditSheet(); else location.href='./edit-profile.html';};
      if(navigator.vibrate) navigator.vibrate(30);
    },400);
  },{passive:true});
  document.addEventListener('touchend',function(){clearTimeout(t)},true);
  document.addEventListener('touchmove',function(){clearTimeout(t)},true);
  document.addEventListener('contextmenu',function(e){ if(e.target.closest('#profilePfpWrap,#pfpImg')) e.preventDefault(); });
})();

// ===== PREFETCH SECRET - THODRUM MUNNADIYE LOAD DA =====
(function(){
  var _pfDone={};
  function prefetchPost(id){
    if(!id || _pfDone[id]) return; _pfDone[id]=1;
    try{
      var p=[...myPosts,...savedPosts].find(x=>String(x.id)===String(id));
      if(!p) return;
      var best=getBestMedia(p);
      if(best.isVid){
        var v=document.createElement('video');
        v.preload='metadata'; v.muted=true; v.playsInline=true;
        v.src=best.url.split('#')[0]+'#t=0.5';
      } else {
        var im=new Image(); im.src=best.url;
      }
      if(window.pxGetViewStats) window.pxGetViewStats(id);
    }catch(e){}
  }
  document.addEventListener('touchstart',function(e){
    var item=e.target.closest('.gridItem');
    if(item) prefetchPost(item.dataset.vxId);
    if(e.target.closest('#tabReels')){
      myPosts.filter(isReelPost).slice(0,5).forEach(function(p){ prefetchPost(p.id); });
    }
  },{passive:true});
  document.addEventListener('mouseover',function(e){
    var item=e.target.closest('.gridItem');
    if(item) prefetchPost(item.dataset.vxId);
  });
})();

init();
