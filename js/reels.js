// ===== PIXORO REELS - v1280 - CORRECTED da =====
(function(){
"use strict";
let loading=false;
let reelObserver=null;
let _likeLock=false;

function getClient(){
  if(window.getSupa) return window.getSupa();
  if(window.pixoroProfileGetSupa) return window.pixoroProfileGetSupa();
  return window.supa||window.supabaseClient||null;
}
function esc(v){
  return String(v||'').replace(/[&<>"']/g,c=>({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
}
function cleanName(v){
  return String(v||'')
    .replace(/^@+/,'')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_.]/g,'');
}
function getActiveId(){
  try{
    let a=localStorage.getItem('pixoro_active_id')||'';
    if(a) return a;
    let b=localStorage.getItem('pixoro_my_id')||'';
    if(b) return b;
  }catch(e){}
  return window.ME_ID||'';
}
function getOpenPostId(){
  try{
    let u=new URLSearchParams(location.search);
    let id=u.get('post')||localStorage.getItem('pixoro_open_post')||'';
    return String(id||'').trim();
  }catch(e){return '';}
}
function sortToOpenPost(list){
  let openId=getOpenPostId();
  if(!openId) return list;
  let first=list.filter(p=>String(p.id)===openId);
  let rest=list.filter(p=>String(p.id)!==openId);
  if(first.length) return first.concat(rest);
  return list;
}
function safeURL(v){
  if(!v) return '';
  v=String(v).trim();
  if(!v) return '';
  if(v.indexOf('data:')===0) return '';
  if(v.indexOf('http')===0) return v;
  if(v.indexOf('blob:')===0) return v;
  try{
    let u=new URL(v,location.href);
    if(u.protocol==='https:'||u.protocol==='http:') return u.href;
  }catch(e){}
  return '';
}
function cleanId(id){
  return String(id||'').replace(/^reel-/,'');
}
function isUuid(s){
  let re=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return re.test(String(s||''));
}
function isVideo(p){
  let t=String(p.media_type||'').toLowerCase();
  if(t==='video') return true;
  if(p.is_reel===true) return true;
  if(p.video_url) return true;
  let m=String(p.media_url||'');
  if(m.indexOf('.mp4')>-1) return true;
  if(m.indexOf('.mov')>-1) return true;
  if(m.indexOf('.webm')>-1) return true;
  return false;
}
function getMyPhoto(){
  let myId=getActiveId();
  try{
    if(myId){
      let p=localStorage.getItem('pixoro_avatar_'+myId)||'';
      if(p&&p.indexOf('data:image')!==0&&p.length<500) return p;
    }
  }catch(e){}
  if(window.MY_PFP&&window.MY_PFP.indexOf('data:image')!==0) return window.MY_PFP;
  return '';
}
function pickAvatar(profile,post){
  let a='';
  if(profile) a=profile.avatar_url||profile.photo_url||profile.avatar||'';
  if(!a&&post) a=post.avatar_url||post.photo_url||post.avatar||'';
  if(a&&a.indexOf('data:image')===0) return '';
  if(a&&a.length>500) return '';
  return a||'';
}
function getAvatar(owner,profile,post,myId){
  if(myId&&String(owner)===String(myId)){
    return safeURL(getMyPhoto()||pickAvatar(profile,post));
  }
  return safeURL(pickAvatar(profile,post));
}

async function getBlockedAll(myId){
  let blocked=new Set();
  let blockedMe=new Set();
  try{
    let supa=getClient();
    if(supa&&myId){
      let r1=await supa.from('blocked_users').select('blocked_user_id').eq('user_id',myId);
      (r1.data||[]).forEach(x=>blocked.add(String(x.blocked_user_id)));
      let r2=await supa.from('blocked_users').select('user_id').eq('blocked_user_id',myId);
      (r2.data||[]).forEach(x=>blockedMe.add(String(x.user_id)));
      try{
        let r3=await supa.from('blocks').select('blocked_id').eq('blocker_id',myId);
        (r3.data||[]).forEach(x=>{if(x.blocked_id) blocked.add(String(x.blocked_id));});
      }catch(e){}
      try{
        let r4=await supa.from('blocks').select('blocker_id').eq('blocked_id',myId);
        (r4.data||[]).forEach(x=>{if(x.blocker_id) blockedMe.add(String(x.blocker_id));});
      }catch(e){}
    }
  }catch(e){}
  return{blocked:blocked,blockedMe:blockedMe};
}

window.closeSheet=function(id){
  let el=document.getElementById(id);
  if(el) el.classList.remove('open','show');
};
window.openSheet=function(id){
  let el=document.getElementById(id);
  if(el) el.classList.add('open','show');
};
window.openFriendProfile=function(u){
  if(!u) return;
  location.href='profile.html?user='+encodeURIComponent(u)+'&v=1280';
};

function playOnlyOne(active){
  document.querySelectorAll('.reel video').forEach(v=>{
    let r=v.closest('.reel');
    if(r===active){
      v.muted=!!window._MUTED;
      v.play().catch(()=>{});
    }else{
      v.pause();
      v.muted=true;
    }
  });
}
window.toggleMuteAll=function(){
  window._MUTED=!window._MUTED;
  let cur=document.querySelector('.reel[data-id="'+cleanId(window._CUR)+'"]');
  if(cur) playOnlyOne(cur);
};

function paintBtn(btn,liked){
  if(!btn) return;
  btn.classList.toggle('liked',liked);
  btn.setAttribute('data-liked',liked?'true':'false');
  let svg=btn.querySelector('svg');
  if(svg){
    svg.style.fill=liked?'#FF3040':'none';
    svg.style.stroke='#fff';
  }
}
function getLikes(){
  try{
    let arr=JSON.parse(localStorage.getItem('pixoro_likes')||'[]');
    return new Set(arr.map(String));
  }catch(e){return new Set();}
}
function saveLikes(set){
  try{localStorage.setItem('pixoro_likes',JSON.stringify([...set]));}catch(e){}
}
function pushQueue(item){
  try{
    let q=JSON.parse(localStorage.getItem('pixoro_sync_queue')||'[]');
    q.push(item);
    localStorage.setItem('pixoro_sync_queue',JSON.stringify(q));
  }catch(e){}
}
async function syncQueue(){
  let supa=getClient();
  if(!supa) return;
  let q=[];
  try{q=JSON.parse(localStorage.getItem('pixoro_sync_queue')||'[]');}catch(e){}
  if(!q.length) return;
  let uid=getActiveId();
  if(!uid){
    try{
      let s=await supa.auth.getSession();
      if(s.data&&s.data.session) uid=s.data.session.user.id;
    }catch(e){}
  }
  if(!uid) return;
  let remain=[];
  for(let item of q){
    try{
      if(item.type==='like'&&isUuid(item.post_id)){
        if(item.liked){
          await supa.from('likes').insert({post_id:item.post_id,user_id:uid});
        }else{
          await supa.from('likes').delete().eq('post_id',item.post_id).eq('user_id',uid);
        }
      }
      if(item.type==='comment'&&isUuid(item.post_id)){
        await supa.from('comments').insert({
          post_id:item.post_id,
          user_id:uid,
          username:item.username||'',
          text:item.text
        });
      }
    }catch(e){remain.push(item);}
  }
  try{localStorage.setItem('pixoro_sync_queue',JSON.stringify(remain));}catch(e){}
}
setInterval(syncQueue,5000);

window.openLikesList=async function(postId){
  let clean=cleanId(postId);
  if(!clean) return;
  window._CUR=clean;
  let sheet=document.getElementById('likesSheet');
  let list=document.getElementById('likesList');
  let sub=document.getElementById('likesSheetSub');
  if(!sheet||!list){
    let d=document.createElement('div');
    d.id='likesSheet';
    d.className='sheet';
    d.innerHTML='<div class="sheetBox"><div class="pixHead"><b>Likes</b><p id="likesSheetSub">Loading da</p></div><div id="likesList"></div></div>';
    document.body.appendChild(d);
    sheet=d;
    list=document.getElementById('likesList');
    sub=document.getElementById('likesSheetSub');
  }
  sheet.classList.add('open','show');
  sheet.style.display='flex';
  list.innerHTML='<p style="text-align:center;color:#999;padding:20px">Loading da</p>';
  let supa=getClient();
  if(!supa){list.innerHTML='<p style="text-align:center;color:#999;padding:20px">Database Illa da</p>';return;}
  try{
    let r=await supa.from('likes').select('user_id,created_at').eq('post_id',clean).order('created_at',{ascending:false}).limit(100);
    let likes=r.data||[];
    if(!likes.length){
      list.innerHTML='<p style="text-align:center;color:#999;padding:20px">Innum Like Illa da</p>';
      if(sub) sub.textContent='0 Likes da';
      return;
    }
    if(sub) sub.textContent=likes.length+' Likes da';
    let ids=[...new Set(likes.map(l=>String(l.user_id)))];
    let map={};
    if(ids.length){
      let pr=await supa.from('profiles').select('id,username,avatar_url').in('id',ids);
      (pr.data||[]).forEach(p=>{map[String(p.id)]=p;});
    }
    list.innerHTML=likes.map(l=>{
      let p=map[String(l.user_id)]||{};
      let name=cleanName(p.username||'user');
      let av=safeURL(p.avatar_url||'');
      let letter=name.charAt(0).toUpperCase()||'P';
      let avHtml=av?'<img src="'+esc(av)+'" style="width:100%;height:100%;object-fit:cover">':letter;
      return '<div onclick="window.openFriendProfile(\''+esc(name)+'\')" style="display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid #222;cursor:pointer"><div style="width:38px;height:38px;border-radius:50%;overflow:hidden;background:#333;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800">'+avHtml+'</div><div style="flex:1"><b style="color:#fff">'+esc(name)+'</b></div></div>';
    }).join('');
  }catch(e){
    list.innerHTML='<p style="text-align:center;color:#999;padding:20px">Load Aagala da</p>';
  }
};

window.pixoroShareReal=async function(id,btn){
  let clean=cleanId(id);
  if(window.sharePost&&window.sharePost!==window.pixoroShareReal){
    return window.sharePost(clean,btn);
  }
  window._CUR=clean;
  let sheet=document.getElementById('shareSheet');
  if(sheet){
    sheet.classList.add('open','show');
    sheet.style.display='flex';
  }else{
    window.openSheet('shareSheet');
  }
};

window.pixoroSaveReal=async function(id,btn){
  let clean=cleanId(id);
  if(window.pixoroSaveRealCore) return window.pixoroSaveRealCore(clean,btn);
  let saved=new Set();
  try{saved=new Set(JSON.parse(localStorage.getItem('pixoro_saved')||'[]').map(String));}catch(e){}
  let isSaved=saved.has(clean);
  let el=null;
  if(btn) el=btn.querySelector('[data-save-count]');
  if(!el) el=document.querySelector('[data-save-count="'+clean+'"]');
  let cur=el?Number(el.textContent||0):0;
  let nw=isSaved?Math.max(0,cur-1):cur+1;
  if(el) el.textContent=nw;
  if(btn) btn.classList.toggle('saved',!isSaved);
  if(isSaved) saved.delete(clean); else saved.add(clean);
  try{localStorage.setItem('pixoro_saved',JSON.stringify([...saved]));}catch(e){}
  try{
    let supa=getClient();
    let uid=getActiveId();
    if(supa&&uid){
      if(!isSaved) await supa.from('saves').insert({post_id:clean,user_id:uid});
      else await supa.from('saves').delete().eq('post_id',clean).eq('user_id',uid);
      let cr=await supa.from('saves').select('*',{count:'exact',head:true}).eq('post_id',clean);
      let cnt=cr.count||nw;
      if(el) el.textContent=cnt;
      try{await supa.from('posts').update({saves_count:cnt}).eq('id',clean);}catch(e){}
    }
  }catch(e){}
};

// Like button heart thudikkum (like / unlike rendu-kum)
function pxBeat(btn){
  try{
    let icon=btn&&btn.querySelector('.vIcon');
    if(!icon||!icon.animate) return;
    icon.animate([
      {transform:'scale(1)'},
      {transform:'scale(1.4)',offset:.3},
      {transform:'scale(.9)',offset:.55},
      {transform:'scale(1.15)',offset:.78},
      {transform:'scale(1)'}
    ],{duration:420,easing:'ease-out'});
  }catch(e){}
}

window.likeReel=function(id,el,e){
  if(e){e.stopPropagation();e.preventDefault();}
  if(!el||_likeLock) return;
  _likeLock=true;
  setTimeout(()=>{_likeLock=false;},180);
  let clean=cleanId(id||'');
  if(!clean){
    let reel=el.closest('.reel');
    if(reel) clean=cleanId(reel.dataset.id);
  }
  if(!clean) return;
  let liked=!el.classList.contains('liked');
  paintBtn(el,liked);
  pxBeat(el);
  let cnt=el.querySelector('.rCount');
  let oldC=cnt?Number(cnt.textContent||0):0;
  let newC=liked?oldC+1:Math.max(0,oldC-1);
  if(cnt) cnt.textContent=newC;
  let likes=getLikes();
  if(liked) likes.add(clean); else likes.delete(clean);
  saveLikes(likes);
  pushQueue({type:'like',post_id:clean,liked:liked,t:Date.now()});
  syncQueue();
};

window.likeOnlyReel=function(id,el){
  if(!el) return;
  let clean=cleanId(id||'');
  let liked=el.classList.contains('liked')||getLikes().has(clean);
  if(liked){paintBtn(el,true);pxBeat(el);return;}
  window.likeReel(id,el,null);
};

window.openReelComments=async function(id){
  let clean=cleanId(id);
  window._CUR=clean;
  window._commentPostId=clean;
  window.CURRENT_COMMENT_POST=clean;
  let sheet=document.getElementById('commentSheet');
  if(sheet){
    sheet.classList.add('open','show');
    sheet.style.display='flex';
  }
  let list=document.getElementById('commentList');
  if(!list) return;
  list.innerHTML='<p style="text-align:center;color:#999;padding:20px">Loading da</p>';
  let supa=getClient();
  if(!supa||!isUuid(clean)){list.innerHTML='';return;}
  try{
    let r=await supa.from('comments').select('*').eq('post_id',clean).order('created_at',{ascending:true}).limit(50);
    let rows=r.data||[];
    if(!rows.length){
      list.innerHTML='<p style="text-align:center;color:#999;padding:20px">Innum Comment Illa da</p>';
      return;
    }
    list.innerHTML=rows.map(c=>{
      let txt=c.text||c.content||c.comment||'';
      let uname=cleanName(c.username||'user');
      return '<div style="display:flex;gap:8px;padding:10px 0;border-bottom:1px solid #222"><b style="color:#fff">'+esc(uname)+'</b><span style="color:#ddd">'+esc(txt)+'</span></div>';
    }).join('');
  }catch(e){
    list.innerHTML='<p style="text-align:center;color:#999;padding:20px">Load Aagala da</p>';
  }
};
window.openComments=window.openReelComments;
window.openComment=window.openReelComments;
window.pixoroOpenComments=window.openReelComments;

window.postComment=function(){
  let inp=document.getElementById('commentInput');
  let txt=inp?inp.value.trim():'';
  if(!txt) return;
  let clean=cleanId(window._commentPostId||window._CUR);
  let uname=cleanName(window.MY_USERNAME||window.ME_RAW||localStorage.getItem('pixoro_username')||'');
  if(!uname) return;
  if(inp) inp.value='';
  let cc=document.querySelector('[data-comment-count="'+clean+'"]');
  if(cc) cc.textContent=Number(cc.textContent||0)+1;
  pushQueue({type:'comment',post_id:clean,username:uname,text:txt,t:Date.now()});
  syncQueue();
  window.openReelComments(clean);
};

async function loadReels(){
  let wrap=document.getElementById('reelWrap');
  if(!wrap||loading) return;
  let supa=getClient();
  if(!supa){
    wrap.innerHTML='<div style="color:#fff;text-align:center;padding-top:40vh">Database ready illa da</div>';
    return;
  }
  loading=true;
  try{
    let MY_ID=getActiveId();
    if(!MY_ID){
      try{
        let s=await supa.auth.getSession();
        if(s.data&&s.data.session) MY_ID=s.data.session.user.id;
      }catch(e){}
    }
    window.MY_ID=MY_ID;
    window.ME_ID=MY_ID;

    let postResult=await supa.from('posts').select('*').order('created_at',{ascending:false}).limit(50);
    if(postResult.error) throw postResult.error;
    let posts=postResult.data||[];

    try{
      let reelResult=await supa.from('reels').select('*').order('created_at',{ascending:false}).limit(50);
      if(!reelResult.error&&reelResult.data){
        let existing=new Set(posts.map(p=>String(p.video_url||p.media_url||'')));
        reelResult.data.forEach(r=>{
          let media=r.video_url||r.media_url||'';
          if(!media) return;
          if(existing.has(String(media))) return;
          posts.push({
            id:r.id,user_id:r.user_id,username:r.username,
            avatar_url:r.avatar_url,caption:r.caption,
            video_url:media,media_url:media,media_type:'video',
            created_at:r.created_at,
            likes_count:r.likes_count||0,
            comments_count:r.comments_count||0,
            shares_count:r.shares_count||0,
            saves_count:r.saves_count||0
          });
          existing.add(String(media));
        });
      }
    }catch(e){}

    let blockedRes=await getBlockedAll(MY_ID);
    let blocked=blockedRes.blocked;
    let blockedMe=blockedRes.blockedMe;

    let cleanPosts=posts.filter(p=>{
      if(p.is_archived===true) return false;
      if(p.visibility==='private_share') return false;
      if(p.user_id&&blocked.has(String(p.user_id))) return false;
      if(p.user_id&&blockedMe.has(String(p.user_id))) return false;
      if(cleanName(p.username)==='pixoro') return false;
      return true;
    });

    let videos=cleanPosts.filter(isVideo);
    videos=videos.filter(p=>p.video_url||p.media_url);
    videos.sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0));
    videos=sortToOpenPost(videos);

    if(!videos.length){
      wrap.innerHTML='<div style="color:#fff;text-align:center;padding-top:40vh">Innum Reels Illa da</div>';
      loading=false;
      return;
    }
    window.PIXORO_REELS_POSTS=videos;

    let commentMap={};
    try{
      let allIds=videos.map(p=>String(p.id));
      if(allIds.length){
        let cr=await supa.from('comments').select('post_id').in('post_id',allIds);
        if(!cr.error){
          (cr.data||[]).forEach(r=>{
            let k=String(r.post_id);
            commentMap[k]=(commentMap[k]||0)+1;
          });
        }
      }
    }catch(e){}
    videos.forEach(p=>{p.comments_count=commentMap[String(p.id)]||0;});

    let userIds=[...new Set(videos.map(p=>p.user_id).filter(Boolean))];
    let profileMap={};
    if(userIds.length){
      let pr=await supa.from('profiles').select('*').in('id',userIds);
      if(!pr.error){
        (pr.data||[]).forEach(p=>{profileMap[String(p.id)]=p;});
      }
    }
    window.profileMap=profileMap;

    if(MY_ID&&profileMap[String(MY_ID)]){
      window.ME_RAW=cleanName(profileMap[String(MY_ID)].username||window.ME_RAW);
      let myPhoto=pickAvatar(profileMap[String(MY_ID)],{});
      if(myPhoto){
        window.MY_PFP=myPhoto;
        try{localStorage.setItem('pixoro_avatar_'+MY_ID,myPhoto);}catch(e){}
      }
    }

    if(reelObserver){
      reelObserver.disconnect();
      reelObserver=null;
    }

    // ✅ Pixoro Valaiya Corner Share da

let shareSvg='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3 H18 Q21.5 3 20 6.5 L13.5 19.5 Q12 22 10.5 19 L8 14 Q7.5 13 6.5 12 L3 8 Q1 5 4 3 Z"/><path d="M8 14 L15.5 7.5"/></svg>';
let heartSvg='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>';
let commentSvg='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 8.5-8.5h.5a8.5 8.5 0 0 1 8 8z"/></svg>';
let saveSvg='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>';

    wrap.innerHTML=videos.map(post=>{
      let id=esc(post.id);
      let owner=esc(post.user_id||'');
      let profile=profileMap[String(post.user_id)]||{};
      let username=esc(cleanName(profile.username||post.username||''));
      if(!username) return '';
      let caption=esc(post.caption||'');
      let avatar=getAvatar(owner,profile,post,MY_ID);
      let media=safeURL(post.video_url||post.media_url||'');
      if(!media) return '';
      let letter=username.charAt(0).toUpperCase()||'P';
      let isMine=MY_ID&&String(post.user_id)===String(MY_ID);
      let avatarHtml='';
      if(avatar){
        avatarHtml='<img src="'+esc(avatar)+'" onerror="this.remove()">';
      }else{
        avatarHtml='<div style="width:100%;height:100%;background:#333;display:flex;align-items:center;justify-content:center;font-weight:800;border-radius:50%;color:#fff">'+letter+'</div>';
      }
      let followHtml='';
      if(!isMine){
        followHtml='<button class="followBtnPerusa" data-action="follow" data-user="'+username+'" data-owner="'+owner+'">Follow</button>';
      }
      return '<div class="reel" data-id="'+id+'" data-owner="'+owner+'" data-username="'+username+'">'
        +'<video class="reel-main" src="'+esc(media)+'" loop playsinline muted preload="metadata"></video>'
        +'<div class="btm"><div style="display:flex;align-items:center;gap:8px">'
        +'<div class="reel-pfp-wrap story-ring-none" data-profile="'+username+'"><div class="pfp-gap">'+avatarHtml+'</div></div>'
        +'<span class="reel-username" data-profile="'+username+'">'+username+'</span>'
        +followHtml
        +'</div><div class="reel-caption">'+caption+'</div></div>'
        +'<div class="vBar">'
        +'<div class="vBtn" data-action="like" data-liked="false"><span class="vIcon">'+heartSvg+'</span><span class="rCount" data-like-count="'+id+'">'+(Number(post.likes_count)||0)+'</span></div>'
        +'<div class="vBtn" data-action="comments">'+commentSvg+'<span data-comment-count="'+id+'">'+(Number(post.comments_count)||0)+'</span></div>'
        +'<div class="vBtn pixoro-share-btn" data-action="share">'+shareSvg+'<span class="rCount" data-share-count="'+id+'">'+(Number(post.shares_count||post.share_count||0))+'</span></div>'
        +'<div class="vBtn" data-action="save">'+saveSvg+'<span class="rCount" data-save-count="'+id+'">'+(Number(post.saves_count||post.save_count||0))+'</span></div>'
        +'<div class="vBtn tildeBtn" data-action="more"><button class="pixoroMenuLine" type="button"><span class="pixoroLine pixoroLine1"></span><span class="pixoroLine pixoroLine2"></span></button></div>'
        +'<div class="audioWrap"><div class="audioDiscInBar"><div class="pfp-gap">'+(avatar?'<img src="'+esc(avatar)+'">':letter)+'</div></div></div>'
        +'</div></div>';
    }).join('');

    setTimeout(()=>{
      let openId=getOpenPostId();
      if(!openId) return;
      let el=wrap.querySelector('.reel[data-id="'+openId+'"]');
      if(el){
        el.scrollIntoView({behavior:'auto',block:'start'});
        window._CUR=openId;
        playOnlyOne(el);
        try{localStorage.removeItem('pixoro_open_post');}catch(e){}
      }
    },500);

    reelObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(!entry.isIntersecting) return;
        window._CUR=cleanId(entry.target.dataset.id);
        playOnlyOne(entry.target);
      });
    },{threshold:0.6});

    // NOTE: double tap / single tap handling keela irukkura
    // "PIXORO DOUBLE TAP" block-la irukku (capture phase)
    wrap.querySelectorAll('.reel').forEach(item=>{
      reelObserver.observe(item);
    });

    if(!wrap.dataset.bound){
      wrap.dataset.bound='1';
      wrap.addEventListener('click',async(e)=>{
        let btn=e.target.closest('[data-action]');
        if(!btn) return;
        e.stopPropagation();
        let reel=btn.closest('.reel');
        let id=reel?cleanId(reel.dataset.id):'';
        let action=btn.dataset.action;
        if(action==='like') window.likeReel(id,btn,e);
        if(action==='comments') window.openReelComments(id);
        if(action==='share') await window.pixoroShareReal(id,btn);
        if(action==='save') await window.pixoroSaveReal(id,btn);
        if(action==='follow'){
          if(window.pixoroToggleFollow) window.pixoroToggleFollow(btn.dataset.user||'',btn);
        }
        if(action==='more'){
          window._CUR=id;
          window.openSheet('viewerSheet');
        }
      });
    }

    wrap.querySelectorAll('[data-profile]').forEach(el=>{
      el.addEventListener('click',()=>{
        window.openFriendProfile(el.dataset.profile);
      });
    });

    wrap.querySelectorAll('[data-action="like"] .rCount').forEach(cnt=>{
      cnt.addEventListener('click',e=>{
        e.preventDefault();
        e.stopPropagation();
        let reel=cnt.closest('.reel');
        if(reel) window.openLikesList(cleanId(reel.dataset.id));
      });
    });

    window.dispatchEvent(new Event('pixoro-reels-rendered'));
    syncQueue();
  }catch(error){
    console.error('REELS ERROR',error);
    wrap.innerHTML='<div style="color:#fff;text-align:center;padding-top:40vh">Reels load aagala da</div>';
  }finally{
    loading=false;
  }
}

// ===== PIXORO DOUBLE TAP (window capture - pazhaya code-a override pannum) =====
// Double tap -> tap pannina idathula heart + like (unlike aagaathu)
// Single tap -> play / pause
(function(){
  if(window._pxTapBound) return;
  window._pxTapBound=true;

  let lastDown=0,lx=0,ly=0,sx=0,sy=0,timer=null,blockUntil=0;
  const SKIP='.vBar,.btm,button,a,[data-profile],.sheet';

  function inReel(e){
    let t=e.target;
    if(!t||!t.closest) return null;
    let r=t.closest('.reel');
    if(!r) return null;
    if(t.closest(SKIP)) return null;
    return r;
  }

  let lastHeartAt=0;
  function showHeart(reel,x,y){
    let now=Date.now();
    if(now-lastHeartAt<450) return;   // oru double tap-ku oru heart mattum
    lastHeartAt=now;

    // munnadi irukkura ella heart-um remove (2 heart varaama irukka)
    document.querySelectorAll('.px-heart,.reel-float-heart').forEach(function(n){n.remove();});

    ['pxHeartCss','pxHeartCss2'].forEach(function(id){
      let o=document.getElementById(id);
      if(o) o.remove();
    });
    if(!document.getElementById('pxHeartCss3')){
      let st=document.createElement('style');
      st.id='pxHeartCss3';
      st.textContent='.px-heart{position:absolute;width:110px;height:110px;margin:-55px 0 0 -55px;pointer-events:none;z-index:9999;animation:pxHeart .95s ease-out forwards}'
      +'.px-heart svg{width:100%;height:100%;display:block;overflow:visible}'
      +'@keyframes pxHeart{0%{transform:translateY(0) scale(.4);opacity:0}15%{transform:translateY(0) scale(1.1);opacity:1}28%{transform:translateY(0) scale(1);opacity:1}60%{transform:translateY(-25px) scale(1);opacity:1}100%{transform:translateY(-120px) scale(.95);opacity:0}}';
      document.head.appendChild(st);
    }
    if(getComputedStyle(reel).position==='static') reel.style.position='relative';
    let rect=reel.getBoundingClientRect();
    let h=document.createElement('div');
    h.className='px-heart';
    h.style.left=(x-rect.left)+'px';
    h.style.top=(y-rect.top)+'px';
    h.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 21s-7-4.6-9.5-9C.9 9 2.3 5.5 5.5 5.5c2 0 3.3 1.1 4.5 2.7 1.2-1.6 2.5-2.7 4.5-2.7 3.2 0 4.6 3.5 3 6.5C19 16.4 12 21 12 21z" fill="#FF3040" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></svg>';
    reel.appendChild(h);
    setTimeout(function(){h.remove();},1000);
  }


  // Vera edhaavadhu pazhaya code reel-kulla heart add pannina, udane remove (oru heart mattum)
  try{
    new MutationObserver(function(list){
      list.forEach(function(m){
        m.addedNodes.forEach(function(n){
          if(n.nodeType!==1||!n.getAttribute) return;
          let c=(n.getAttribute('class')||'')+' '+(n.id||'');
          if(!/heart|burst/i.test(c)) return;
          if(n.classList&&n.classList.contains('px-heart')) return;
          if(n.closest&&(n.closest('.vBar,.btm')||!n.closest('.reel'))) return;
          n.remove();
        });
      });
    }).observe(document.body,{childList:true,subtree:true});
  }catch(e){}

  // 1) Double tap detect (2nd tap down)
  window.addEventListener('pointerdown',function(e){
    let reel=inReel(e);
    if(!reel) return;
    if(e.pointerType==='mouse'&&e.button!==0) return;
    let now=Date.now();
    sx=e.clientX;sy=e.clientY;

    if(now-lastDown<320&&Math.abs(e.clientX-lx)<70&&Math.abs(e.clientY-ly)<70){
      lastDown=0;
      clearTimeout(timer);
      blockUntil=now+600;
      e.stopImmediatePropagation();
      showHeart(reel,e.clientX,e.clientY);
      let likeBtn=reel.querySelector('[data-action="like"]');
      if(likeBtn) window.likeOnlyReel(reel.dataset.id,likeBtn);
    }else{
      lastDown=now;lx=e.clientX;ly=e.clientY;
    }
  },true);

  // 2) Double tap gesture-la vera ethuvum (pazhaya code) run aagaama block
  ['touchstart','touchend','pointerup','mousedown','mouseup','click','dblclick'].forEach(function(type){
    window.addEventListener(type,function(e){
      if(Date.now()<blockUntil&&inReel(e)){
        e.stopImmediatePropagation();
        if(e.cancelable&&type!=='touchstart') e.preventDefault();
      }
    },{capture:true,passive:false});
  });

  // 3) Single tap -> play / pause
  window.addEventListener('pointerup',function(e){
    if(Date.now()<blockUntil) return;
    let reel=inReel(e);
    if(!reel) return;
    if(Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10) return;
    let video=reel.querySelector('video');
    clearTimeout(timer);
    timer=setTimeout(function(){
      if(!video) return;
      if(video.paused) video.play().catch(()=>{});
      else video.pause();
    },330);
  },true);
})();

window.loadPixoroReels=loadReels;
window.addEventListener('pixoro-supa-ready',()=>{loadReels();});
if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',loadReels,{once:true});
}else{
  loadReels();
}
})();
