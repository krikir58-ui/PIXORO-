(function(){
"use strict";
let loading=false, retryCount=0, FEED_PAGE=0;
const FEED_PAGE_SIZE=20;
let _STARTED=false;

(function cleanStorage(){
  try{
    let del=[];
    for(let i=0;i<localStorage.length;i++){
      let k=localStorage.key(i);
      if(!k) continue;
      if(k.indexOf('pixoro_story_views_')===0) del.push(k);
      if(k==='pixoro_saved_accounts') del.push(k);
      if(k==='pixoro_owned_ids') del.push(k);
      if(k==='pixoro_owned_profiles') del.push(k);
      if(k.indexOf('pixoro_avatar')===0){
        let v=localStorage.getItem(k)||'';
        if(v.indexOf('data:image')===0) del.push(k);
      }
      if(k==='pixoro_pfp'||k==='my_avatar'){
        let v=localStorage.getItem(k)||'';
        if(v.indexOf('data:image')===0) del.push(k);
      }
    }
    del.forEach(k=>{try{localStorage.removeItem(k);}catch(e){}});
  }catch(e){}
})();

function getClient(){
  try{ if(window.pixoroProfileGetSupa){ let s=window.pixoroProfileGetSupa(); if(s&&s.auth) return s; } }catch(e){}
  try{ if(window.pixoroGetSupa){ let s=window.pixoroGetSupa(); if(s&&s.auth) return s; } }catch(e){}
  if(window.getSupa) return window.getSupa();
  return window.supa||window.supabaseClient||null;
}
function getActiveId(){ try{ let a=localStorage.getItem('pixoro_active_id')||''; if(a) return a; }catch(e){} return window.ME_ID||''; }
function isMyOwnProfile(id){ return String(id)===String(getActiveId()); }
function esc(v){ return String(v||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function cleanName(v){ return String(v||'').replace(/^@+/,'').trim().toLowerCase().replace(/[^a-z0-9_.]/g,''); }
function safeURL(v){
  if(!v) return ''; v=String(v).trim(); if(!v) return '';
  if(v.indexOf('data:')===0) return '';
  if(v.indexOf('http')===0) return v;
  if(v.indexOf('blob:')===0) return v;
  try{ let u=new URL(v,location.href); if(u.protocol==='https:'||u.protocol==='http:'||u.protocol==='blob:') return u.href; }catch(e){}
  return '';
}
function getMyPhoto(){
  try{
    if(window.MY_PFP&&window.MY_PFP.indexOf('data:image')!==0) return window.MY_PFP;
    let id=getActiveId();
    if(id){ let p=localStorage.getItem('pixoro_avatar_'+id)||''; if(p&&p.indexOf('data:image')===0) p=''; if(p) return p; }
    try{
      let accs=JSON.parse(localStorage.getItem('pixoro_accounts')||'[]');
      let me=accs.find(a=>String(a.id)===String(id));
      if(me) return me.avatar_url||me.avatar||'';
    }catch(e){}
  }catch(e){}
  return '';
}
function pickAvatar(profile,post){
  let a='';
  if(profile) a=profile.avatar_url||profile.photo_url||profile.avatar||profile.profile_pic||'';
  if(!a&&post) a=post.avatar_url||post.photo_url||post.avatar||'';
  if(a&&a.indexOf('data:image')===0) return '';
  return a||'';
}
function getAvatar(owner,profile,post,myId){
  if(myId&&String(owner)===String(myId)) return safeURL(getMyPhoto()||pickAvatar(profile,post));
  return safeURL(pickAvatar(profile,post));
}

// INSTANT STORY CIRCLE DA - Supabase varradhukku wait pannaadha da
function instantMyStory(){
  try{
    var av=getMyPhoto();
    var wrap=document.getElementById('myStoryRing')||document.querySelector('.sAddWrap')||document.querySelector('#storyBar .sRing');
    if(!wrap) return;
    var img=document.getElementById('myStoryImg')||wrap.querySelector('img.sAddImg,img');
    var letter=wrap.querySelector('.avaLetterHome,.sLetter,.sLetter2,.feedPfpLetter,#myStoryLetter');
    if(av&&av.indexOf('http')===0){
      if(!img){ img=document.createElement('img'); img.className='sAddImg'; img.id='myStoryImg'; wrap.appendChild(img); }
      if(img.src!==av) img.src=av;
      img.style.display='block';
      if(letter) letter.style.display='none';
    } else if(letter){
      letter.style.display='grid';
    }
    wrap.style.visibility='visible'; wrap.style.opacity='1';
    wrap.style.width='74px'; wrap.style.height='74px'; wrap.style.flexShrink='0';
  }catch(e){}
}
window.pixoroInstantMyStory=instantMyStory;
instantMyStory();
setTimeout(instantMyStory,300);
setTimeout(instantMyStory,1000);

async function getBlockedAll(myId){
  let blocked=new Set(), blockedMe=new Set();
  try{
    let supa=getClient();
    if(supa&&myId){
      let [r1,r2]=await Promise.all([
        supa.from('blocked_users').select('blocked_user_id').eq('user_id',myId),
        supa.from('blocked_users').select('user_id').eq('blocked_user_id',myId)
      ]);
      (r1.data||[]).forEach(x=>blocked.add(String(x.blocked_user_id)));
      (r2.data||[]).forEach(x=>blockedMe.add(String(x.user_id)));
    }
  }catch(e){}
  if(window.PIXORO_BLOCKED_USERS) window.PIXORO_BLOCKED_USERS.forEach(x=>blocked.add(String(x)));
  if(window.PIXORO_BLOCKED_ME) window.PIXORO_BLOCKED_ME.forEach(x=>blockedMe.add(String(x)));
  return{blocked:blocked,blockedMe:blockedMe};
}
async function cleanExpiredStories(supa){
  try{
    if(!supa) return;
    let now=new Date().toISOString(); let old=new Date(Date.now()-86400000).toISOString();
    try{supa.from('stories').delete().lt('expires_at',now).then(()=>{});}catch(e){}
    try{supa.from('stories').delete().lt('created_at',old).then(()=>{});}catch(e){}
  }catch(e){}
}
async function isStoryAlive(supa,userId){
  try{
    if(!supa||!userId) return false;
    let since=new Date(Date.now()-86400000).toISOString();
    let r=await supa.from('stories').select('created_at,expires_at').eq('user_id',userId).gte('created_at',since).order('created_at',{ascending:false}).limit(1).maybeSingle();
    if(!r.data) return false;
    if(r.data.expires_at&&new Date(r.data.expires_at)<new Date()) return false;
    return true;
  }catch(e){return false;}
}
window.pixoroIsStoryAlive=isStoryAlive;
async function syncMyAvatar(myId){
  instantMyStory();
  let supa=getClient(); if(!supa||!myId) return;
  try{
    let r=await supa.from('profiles').select('*').eq('id',myId).single();
    if(r.error) return;
    let photo=pickAvatar(r.data,{})||getMyPhoto();
    if(!photo) return;
    if(photo.indexOf('data:image')===0) return;
    window.MY_PFP=photo;
    try{localStorage.setItem('pixoro_avatar_'+myId,photo);}catch(e){}
    document.querySelectorAll('.myPfp,#navPfp,#myStoryImg').forEach(img=>{ if(img.tagName==='IMG'){img.src=photo;img.style.display='block';} });
    let letter=document.getElementById('myStoryLetter'); if(letter) letter.style.display='none';
    instantMyStory();
    try{ if(window.pixoroPaintStoryRings) window.pixoroPaintStoryRings(); }catch(e){}
  }catch(e){}
}
window.pixoroSyncMyAvatar=syncMyAvatar;
function showEmpty(feed){
  feed.innerHTML='<div style="color:#fff;text-align:center;padding:45px 20px"><b>Innum Post Illa da</b><br><button onclick="location.href=\'./create.html?v=1380\'" style="background:#fff;color:#000;border:0;border-radius:25px;padding:12px 25px;font-weight:800;margin-top:12px">+ Create Post</button></div>';
}
let shareSvg='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3 H18 Q21.5 3 20 6.5 L13.5 19.5 Q12 22 10.5 19 L8 14 Q7.5 13 6.5 12 L3 8 Q1 5 4 3 Z"/><path d="M8 14 L15.5 7.5"/></svg>';
let heartSvg='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>';
let commentSvg='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 8.5-8.5h.5a8.5 8.5 0 0 1 8 8z"/></svg>';
let saveSvg='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>';

function buildHtml(clean,profileMap,myId){
  return clean.map((post,idx)=>{
    let id=String(post.id), owner=String(post.user_id||''), profile=profileMap[owner]||{};
    let username=cleanName(profile.username||post.username||'');
    if(!username) return '';
    let avatar=getAvatar(owner,profile,post,myId);
    let letter=esc(username.charAt(0).toUpperCase());
    let caption=esc(post.caption||'');
    let original=post.image_url||post.media_url||post.video_url||post.image||post.photo||post.media||post.url||post.content_url||'';
    let media=safeURL(original);
    let isVideo=false, low=String(original).toLowerCase();
    if(low.indexOf('.mp4')>-1) isVideo=true;
    if(low.indexOf('.mov')>-1) isVideo=true;
    if(low.indexOf('.webm')>-1) isVideo=true;
    if(post.media_type==='video') isVideo=true;
    if(post.media_type==='reel') isVideo=true;
    let likes=Number(post.likes_count)||0, comments=Number(post.comments_count)||0, shares=Number(post.shares_count||post.share_count||0), saves=Number(post.saves_count||post.save_count||0);
    let isMine=isMyOwnProfile(owner);
    let time=post.created_at?new Date(post.created_at).toLocaleDateString('en-IN',{day:'numeric',month:'short'}):'';
    let mediaHtml='';
    if(media&&isVideo){
      mediaHtml='<video class="main" src="'+esc(media)+'" style="width:100%;min-height:280px;object-fit:cover;background:#111;display:block;touch-action:manipulation;-webkit-tap-highlight-color:transparent" playsinline preload="metadata"></video>';
    }else if(media){
      mediaHtml='<img class="main" src="'+esc(media)+'" loading="'+(idx<3?'eager':'lazy')+'" style="width:100%;min-height:280px;object-fit:cover;display:block;background:#111;touch-action:manipulation;-webkit-tap-highlight-color:transparent;-webkit-user-drag:none;user-select:none">';
    }else{
      mediaHtml='<div style="padding:50px 20px;text-align:center;color:#888;background:#111">Photo Illa da</div>';
    }
    let followBtn=!isMine?'<button class="followBtnPost" data-action="follow" data-follow-user="'+esc(username)+'">Follow</button>':'';
    let avatarHtml=avatar?'<img class="feedPfpImg" src="'+esc(avatar)+'" loading="lazy" onerror="this.remove()">':'';
    return '<article class="post" data-post-id="'+esc(id)+'" data-owner="'+esc(owner)+'" style="background:#000;border-bottom:1px solid #222;padding-bottom:12px;margin-bottom:8px">'
      +'<div style="display:flex;align-items:center;gap:10px;padding:12px">'
      +'<div class="pfpRing story-ring-none" data-profile-owner="'+esc(owner)+'" data-profile-username="'+esc(username)+'" style="cursor:pointer"><div class="pfpInner"><span class="feedPfpLetter">'+letter+'</span>'+avatarHtml+'</div></div>'
      +'<div style="flex:1;min-width:0"><b style="color:#fff;cursor:pointer" data-profile-owner="'+esc(owner)+'" data-profile-username="'+esc(username)+'">'+esc(username)+'</b><div style="color:#888;font-size:11px">'+esc(time)+'</div></div>'
      +followBtn
      +'<button data-action="menu" data-post-id="'+esc(id)+'" data-owner="'+esc(owner)+'" data-username="'+esc(username)+'" style="background:none;border:0;color:#fff;font-size:22px">⋯</button>'
      +'</div>'
      +'<div class="post-media" style="touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;position:relative">'+mediaHtml+'</div>'
      +'<div class="postActionsBar" style="display:flex;gap:16px;padding:12px 14px 6px;align-items:center">'
      +'<button class="like-btn" data-like-btn="true" data-post-id="'+esc(id)+'" type="button" style="background:none;border:0;display:flex;align-items:center;gap:6px;outline:none;-webkit-tap-highlight-color:transparent">'+heartSvg+'<span class="like-count" data-like-count="true" style="color:#fff;font-size:14px">'+likes+'</span></button>'
      +'<button data-action="comment" data-post-id="'+esc(id)+'" type="button" onclick="event.stopPropagation();window.openComment(this.dataset.postId)" style="background:none;border:0;display:flex;align-items:center;gap:6px">'+commentSvg+'<span data-comment-count="'+esc(id)+'" style="color:#fff;font-size:14px">'+comments+'</span></button>'
      +'<button class="pixoro-share-btn" data-action="share" data-post-id="'+esc(id)+'" type="button">'+shareSvg+'<span data-share-count="'+esc(id)+'">'+shares+'</span></button>'
      +'<button data-action="save" data-post-id="'+esc(id)+'" type="button" onclick="event.stopPropagation();if(window.pixoroSaveReal)window.pixoroSaveReal(this.dataset.postId,this);else if(window.savePostFeed)window.savePostFeed(this.dataset.postId,this)" style="background:none;border:0;display:flex;align-items:center;gap:6px;margin-left:auto">'+saveSvg+'<span data-save-count="'+esc(id)+'" style="color:#fff;font-size:14px">'+saves+'</span></button>'
      +'</div>'
      +'<div style="padding:0 12px 10px;color:#fff;font-size:14px"><b>'+esc(username)+'</b> '+caption+'</div>'
      +'</article>';
  }).join('');
}
function bindFeed(feed){
  feed.querySelectorAll('[data-action]').forEach(btn=>{
    if(btn.dataset.bound) return; btn.dataset.bound="1";
    btn.addEventListener('click',async(e)=>{
      let action=btn.dataset.action, id=btn.dataset.postId;
      if(action==='follow'&&window.pixoroToggleFollow) window.pixoroToggleFollow(btn.dataset.followUser||'',btn);
      if(action==='comment') window.openComment(id);
      if(action==='share'){ if(window.pixoroShareReal) await window.pixoroShareReal(id,btn); else if(window.openShare) await window.openShare(id,btn); }
      if(action==='save'){ if(window.pixoroSaveReal) await window.pixoroSaveReal(id,btn); else await window.savePostFeed(id,btn); }
      if(action==='menu') window.openPostMenu(id,btn.dataset.owner,btn.dataset.username);
    });
  });
  feed.querySelectorAll('[data-profile-owner]').forEach(el=>{
    if(el.dataset.bound) return; el.dataset.bound="1";
    el.addEventListener('click',()=>{ let uname=el.dataset.profileUsername||el.dataset.profileOwner||''; if(uname) location.href='./profile.html?user='+encodeURIComponent(uname)+'&v=1380'; });
  });
  feed.querySelectorAll('.like-count').forEach(cnt=>{
    if(cnt.dataset.bound) return; cnt.dataset.bound="1";
    cnt.addEventListener('click',(e)=>{ e.preventDefault(); e.stopPropagation(); let art=cnt.closest('.post'); let pid=art?art.dataset.postId:''; if(window.openLikesList) window.openLikesList(pid); });
  });
}
function prefetchFeedImages(){
  try{
    let imgs=[...document.querySelectorAll('#feed img.main')].slice(3,10);
    imgs.forEach(im=>{ if(im.src){ let i=new Image(); i.src=im.src; } });
    let vids=[...document.querySelectorAll('#feed video.main')].slice(0,3);
    vids.forEach(v=>{ if(!v.dataset.preloaded){ v.dataset.preloaded="1"; v.preload='auto'; try{v.load();}catch(e){} } });
  }catch(e){}
}

async function loadPixoroFeed(isMore){
  let feed=document.getElementById('feed');
  if(!feed||loading) return;
  instantMyStory();
  let supa=getClient();
  if(!supa){
    retryCount++;
    if(retryCount<=5){setTimeout(()=>loadPixoroFeed(isMore),1500);return;}
    feed.innerHTML='<div style="color:#fff;text-align:center;padding:40px">Connection failed da</div>';
    return;
  }
  if(!isMore){
    try{
      let cached=JSON.parse(localStorage.getItem('pixoro_feed_cache')||'[]');
      if(cached.length){
        let myId0=getActiveId();
        feed.innerHTML=buildHtml(cached,window.profileMap||{},myId0);
        bindFeed(feed);
      }
    }catch(e){}
  }
  loading=true;
  try{
    cleanExpiredStories(supa);
    let myId=getActiveId();
    if(myId) syncMyAvatar(myId);
    if(!myId){
      for(let t=0;t<3;t++){
        try{
          let auth=await supa.auth.getSession();
          let aid=auth.data&&auth.data.session?auth.data.session.user.id:'';
          if(aid){myId=aid;break;}
          let rr=await supa.auth.refreshSession();
          if(rr.data&&rr.data.session){myId=rr.data.session.user.id;break;}
        }catch(e){}
        await new Promise(r=>setTimeout(r,700));
      }
      if(myId) syncMyAvatar(myId);
    }
    if(myId&&!isMore) window.ME_ID=myId;
    if(!isMore) FEED_PAGE=0;
    let from=FEED_PAGE*FEED_PAGE_SIZE, to=from+FEED_PAGE_SIZE-1;
    let mode=window.PIXORO_FEED_MODE||'foryou';
    let postsP=supa.from('posts').select('*').order('created_at',{ascending:false}).range(from,to);
    let blockedP=getBlockedAll(myId);
    let followsP=(mode==='following'&&myId&&!isMore)?supa.from('follows').select('following_id').eq('follower_id',myId).eq('status','accepted'):Promise.resolve({data:null});
    let [result,blockedRes,fr]=await Promise.all([postsP,blockedP,followsP]);
    if(result.error) throw result.error;
    let posts=result.data||[];
    let blocked=blockedRes.blocked, blockedMe=blockedRes.blockedMe;
    let clean=posts.filter(p=>{
      if(p.is_archived===true) return false;
      if(p.visibility==='private_share') return false;
      if(p.user_id&&blocked.has(String(p.user_id))) return false;
      if(p.user_id&&blockedMe.has(String(p.user_id))) return false;
      if(cleanName(p.username)==='pixoro') return false;
      return true;
    });
    if(mode==='following'&&myId&&!isMore&&fr.data){
      let ids=new Set((fr.data||[]).map(x=>String(x.following_id))); ids.add(String(myId));
      clean=clean.filter(p=>ids.has(String(p.user_id)));
    }
    clean.sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
    if(!clean.length&&!isMore){showEmpty(feed);loading=false;return;}
    if(!isMore) window.PIXORO_FEED_POSTS=clean;
    else window.PIXORO_FEED_POSTS=(window.PIXORO_FEED_POSTS||[]).concat(clean);
    window.__pixoroPosts=window.PIXORO_FEED_POSTS;
    window.pixoroPosts=window.PIXORO_FEED_POSTS;
    if(!isMore){ try{localStorage.setItem('pixoro_feed_cache',JSON.stringify(clean.slice(0,20)));}catch(e){} }
    let allIds=clean.map(p=>String(p.id));
    let userIds=[...new Set(clean.map(p=>p.user_id).filter(Boolean))];
    let [cr,pr]=await Promise.all([
      allIds.length?supa.from('comments').select('post_id').in('post_id',allIds):Promise.resolve({data:[]}),
      userIds.length?supa.from('profiles').select('*').in('id',userIds):Promise.resolve({data:[]})
    ]);
    let commentMap={};
    if(cr&&!cr.error){ (cr.data||[]).forEach(r=>{ let k=String(r.post_id); commentMap[k]=(commentMap[k]||0)+1; }); }
    clean.forEach(p=>{p.comments_count=commentMap[String(p.id)]||0;});
    let profileMap={};
    if(pr&&!pr.error){ (pr.data||[]).forEach(p=>{profileMap[String(p.id)]=p;}); }
    window.profileMap=Object.assign(window.profileMap||{},profileMap);
    let html=buildHtml(clean,profileMap,myId);
    if(isMore) feed.insertAdjacentHTML('beforeend',html);
    else feed.innerHTML=html;
    bindFeed(feed);
    instantMyStory();
    prefetchFeedImages();
    setTimeout(prefetchFeedImages,1200);
    let moreBtn=document.getElementById('pixoroLoadMore');
    if(!moreBtn){
      moreBtn=document.createElement('button');
      moreBtn.id='pixoroLoadMore';
      moreBtn.innerText='Load More Posts';
      moreBtn.style.cssText='width:100%;padding:14px;background:#111;color:#fff;border:0;font-weight:700';
      moreBtn.onclick=()=>{FEED_PAGE++;loadPixoroFeed(true);};
      feed.parentNode.insertBefore(moreBtn,feed.nextSibling);
    }
    moreBtn.style.display=clean.length<FEED_PAGE_SIZE?'none':'block';
    setTimeout(()=>{
      if(window.pixoroPaintAllLikes) window.pixoroPaintAllLikes();
      if(window.pixoroSyncLikes) window.pixoroSyncLikes();
      if(window.pixoroLoadAvatars) window.pixoroLoadAvatars();
      if(window.pixoroPaintAllFollowBtns) window.pixoroPaintAllFollowBtns();
      if(window.pixoroCheckBell) window.pixoroCheckBell();
    },300);
    window.dispatchEvent(new Event('pixoro-feed-rendered'));
    retryCount=0;
  }catch(e){
    console.error('FEED ERROR',e);
    if(!isMore&&!feed.innerHTML.trim()){
      feed.innerHTML='<div style="color:#fff;text-align:center;padding:40px">Feed Load Aagala da<br><button onclick="location.reload()" style="background:#fff;color:#000;border:0;border-radius:22px;padding:12px 22px;margin-top:12px;font-weight:800">Retry</button></div>';
    }
  }finally{ loading=false; }
}
window.loadPixoroFeed=loadPixoroFeed;
window.openComment=function(id){
  id=String(id); window._CUR=id; window.CURRENT_COMMENT_POST=id;
  if(window.openComments) return window.openComments(id);
  if(window.pixoroOpenCommentReal) return window.pixoroOpenCommentReal(id);
  let modal=document.getElementById('commentModal');
  if(modal){modal.dataset.postId=id;modal.style.display='flex';}
  if(window.loadComments) window.loadComments(id);
};
window.closeComment=function(){ let m=document.getElementById('commentModal'); if(m) m.style.display='none'; };
window.openPostMenu=function(id,owner,username){
  window._CUR=id; window._CUR_OWNER=owner; window.CUR_USER=username;
  let box=document.getElementById('postMenuBox'); let sheet=document.getElementById('postMenu');
  if(box){
    box.innerHTML='<div style="padding:16px;color:#fff;text-align:center"><div data-menu-action="comment" style="padding:14px;border-bottom:1px solid #333">Comments</div><div data-menu-action="share" style="padding:14px;border-bottom:1px solid #333">Share</div><div data-menu-action="close" style="padding:14px;color:#aaa">Cancel</div></div>';
    box.querySelectorAll('[data-menu-action]').forEach(el=>{
      el.addEventListener('click',()=>{
        let a=el.dataset.menuAction;
        if(a==='comment'){window.closePostMenu();window.openComment(id);}
        if(a==='share'){window.closePostMenu();if(window.openShare)window.openShare(id);}
        if(a==='close') window.closePostMenu();
      });
    });
  }
  if(sheet) sheet.style.display='block';
};
window.closePostMenu=function(){ let s=document.getElementById('postMenu'); if(s) s.style.display='none'; };
window.savePostFeed=async function(id,btn){ try{ if(window.pixoroSave) await window.pixoroSave(id); }catch(e){console.error(e);} };
window.setFeedMode=function(mode){
  window.PIXORO_FEED_MODE=mode||'foryou';
  document.querySelectorAll('.feedTab').forEach(t=>t.classList.remove('active'));
  let ids={foryou:'tabForYou',following:'tabFollowing',latest:'tabLatest'};
  let el=document.getElementById(ids[mode]||'tabForYou');
  if(el) el.classList.add('active');
  loadPixoroFeed(false);
};
function startOnce(){ if(_STARTED) return; _STARTED=true; instantMyStory(); loadPixoroFeed(false); }
window.addEventListener('pixoro-supa-ready',()=>{ retryCount=0; startOnce(); });
if(document.readyState==='loading'){ document.addEventListener('DOMContentLoaded',startOnce,{once:true}); }else{ startOnce(); }
})();
