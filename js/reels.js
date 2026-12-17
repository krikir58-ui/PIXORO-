(function(){
"use strict";
let loading=false, reelObserver=null, _likeLock=false;
if(window._MUTED===undefined) window._MUTED=false;

function getClient(){
  if(window.getSupa) return window.getSupa();
  if(window.pixoroProfileGetSupa) return window.pixoroProfileGetSupa();
  return window.supa || window.supabaseClient || null;
}
function esc(v){return String(v||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function cleanName(v){return String(v||'').replace(/^@+/,'').trim().toLowerCase().replace(/[^a-z0-9_.]/g,'');}
function getActiveId(){try{let a=localStorage.getItem('pixoro_active_id')||'';if(a)return a;let b=localStorage.getItem('pixoro_my_id')||'';if(b)return b;}catch(e){}return window.ME_ID||'';}
function getOpenPostId(){try{let u=new URLSearchParams(location.search);return String(u.get('post')||localStorage.getItem('pixoro_open_post')||'').trim();}catch(e){return '';}}
function sortToOpenPost(l){let o=getOpenPostId();if(!o)return l;let f=l.filter(p=>String(p.id)===o);return f.length?f.concat(l.filter(p=>String(p.id)!==o)):l;}
function safeURL(v){if(!v)return '';v=String(v).trim();if(!v||v.indexOf('data:')===0)return '';if(v.indexOf('http')===0||v.indexOf('blob:')===0)return v;try{let u=new URL(v,location.href);return(u.protocol==='https:'||u.protocol==='http:')?u.href:'';}catch(e){return '';}}
function cleanId(id){return String(id||'').replace(/^reel-/,'');}
function isUuid(s){return/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(s||''));}
function isVideo(p){let t=String(p.media_type||'').toLowerCase();return t==='video'||p.is_reel===true||!!p.video_url||String(p.media_url||'').indexOf('.mp4')>-1;}
function getMyPhoto(){let m=getActiveId();try{if(m){let p=localStorage.getItem('pixoro_avatar_'+m)||'';if(p&&p.length<500)return p;}}catch(e){}return(window.MY_PFP&&window.MY_PFP.length<500)?window.MY_PFP:'';}
function pickAvatar(pr,po){let a='';if(pr)a=pr.avatar_url||pr.photo_url||pr.avatar||'';if(!a&&po)a=po.avatar_url||po.photo_url||po.avatar||'';return(a&&a.length<500)?a:'';}
function getAvatar(o,pr,po,my){if(my&&String(o)===String(my))return safeURL(getMyPhoto()||pickAvatar(pr,po));return safeURL(pickAvatar(pr,po));}

window.closeSheet=function(id){let e=document.getElementById(id);if(e){e.classList.remove('open','show');e.style.display='none';}};
window.openSheet=function(id){let e=document.getElementById(id);if(e){e.classList.add('open','show');e.style.display='flex';}};
window.openFriendProfile=function(u){if(u)location.href='profile.html?user='+encodeURIComponent(u)+'&v=1370';};

// ✅ CORRECT - Insights ku thaniya pogum da
window.goInsights=function(id){
  let c=cleanId(id); if(!c) return;
  location.href='insights.html?id='+c;
};

function showCenter(reel,show){
  if(!reel)return; let c=reel.querySelector('.centerCtrl'); if(!c)return;
  if(show){c.innerHTML='<div class="centerIcon" style="background:transparent!important;box-shadow:none!important"><svg viewBox="0 0 24 24" width="72" height="72" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"><path d="M8 5v14l11-7z"/></svg></div>';c.classList.add('show');}
  else c.classList.remove('show');
}
function playOnlyOne(a){
  document.querySelectorAll('.reel video').forEach(v=>{
    let r=v.closest('.reel');
    if(r===a){v.loop=true;v.muted=!!window._MUTED;v.playsInline=true;v.disablePictureInPicture=true;let p=v.play();if(p)p.catch(()=>{v.muted=true;setTimeout(()=>{v.muted=!!window._MUTED;v.play().catch(()=>{});},200);});showCenter(r,false);}
    else{v.pause();v.muted=true;}
  });
}
window.toggleMuteAll=function(){
  window._MUTED=!window._MUTED;
  let b=document.querySelector('.volBtn');
  if(b){
    b.innerHTML=window._MUTED
      ?'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
      :'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  }
  let c=document.querySelector('.reel[data-id="'+cleanId(window._CUR)+'"]');
  if(c){let v=c.querySelector('video');if(v){v.muted=!!window._MUTED;if(v.paused)v.play().catch(()=>{});}}
};

function paintBtn(b,l){if(!b)return;b.classList.toggle('liked',l);let s=b.querySelector('svg');if(s){s.style.fill=l?'#FF3040':'none';s.style.stroke='#fff';}}
function getLikes(){try{return new Set(JSON.parse(localStorage.getItem('pixoro_likes')||'[]').map(String));}catch(e){return new Set();}}
function saveLikes(s){try{localStorage.setItem('pixoro_likes',JSON.stringify([...s]));}catch(e){}}
function pushQueue(i){try{let q=JSON.parse(localStorage.getItem('pixoro_sync_queue')||'[]');q.push(i);localStorage.setItem('pixoro_sync_queue',JSON.stringify(q));}catch(e){}}

async function syncQueue(){
  let supa=getClient(); if(!supa)return;
  let q=[]; try{q=JSON.parse(localStorage.getItem('pixoro_sync_queue')||'[]');}catch(e){}
  if(!q.length)return;
  let uid=getActiveId();
  if(!uid){try{let s=await supa.auth.getSession();if(s.data&&s.data.session)uid=s.data.session.user.id;}catch(e){}}
  if(!uid)return;
  let remain=[];
  for(let item of q){
    try{
      if(item.type==='like'&&isUuid(item.post_id)){if(item.liked)await supa.from('likes').insert({post_id:item.post_id,user_id:uid});else await supa.from('likes').delete().eq('post_id',item.post_id).eq('user_id',uid);}
      if(item.type==='comment'&&isUuid(item.post_id))await supa.from('comments').insert({post_id:item.post_id,user_id:uid,username:item.username||'',text:item.text});
    }catch(e){remain.push(item);}
  }
  try{localStorage.setItem('pixoro_sync_queue',JSON.stringify(remain));}catch(e){}
}
setInterval(syncQueue,5000);

window.pixoroShareReal=async function(id,btn){
  let c=cleanId(id);
  if(window.sharePost&&window.sharePost!==window.pixoroShareReal) return window.sharePost(c,btn);
  window._CUR=c;
  let s=document.getElementById('shareSheet');
  if(s){s.classList.add('open','show');s.style.display='flex';}else window.openSheet('shareSheet');
};
window.pixoroSaveReal=async function(id,btn){
  let c=cleanId(id);
  if(window.pixoroSaveRealCore) return window.pixoroSaveRealCore(c,btn);
  let saved=new Set(); try{saved=new Set(JSON.parse(localStorage.getItem('pixoro_saved')||'[]').map(String));}catch(e){}
  let isS=saved.has(c);
  let el=btn?btn.querySelector('[data-save-count]'):null; if(!el)el=document.querySelector('[data-save-count="'+c+'"]');
  let cur=el?Number(el.textContent||0):0; if(el)el.textContent=isS?Math.max(0,cur-1):cur+1;
  if(btn)btn.classList.toggle('saved',!isS);
  if(isS)saved.delete(c);else saved.add(c);
  try{localStorage.setItem('pixoro_saved',JSON.stringify([...saved]));}catch(e){}
  try{let supa=getClient(),uid=getActiveId();if(supa&&uid){if(!isS)await supa.from('saves').insert({post_id:c,user_id:uid});else await supa.from('saves').delete().eq('post_id',c).eq('user_id',uid);}}catch(e){}
};
function pxBeat(b){try{let i=b&&b.querySelector('.vIcon');if(i&&i.animate)i.animate([{transform:'scale(1)'},{transform:'scale(1.45)',offset:.3},{transform:'scale(.9)',offset:.55},{transform:'scale(1.18)',offset:.78},{transform:'scale(1)'}],{duration:420});}catch(e){}}
window.likeReel=function(id,el,e){
  if(e){e.stopPropagation();e.preventDefault();}
  if(!el||_likeLock)return; _likeLock=true; setTimeout(()=>{_likeLock=false;},180);
  let c=cleanId(id||''); if(!c){let r=el.closest('.reel');if(r)c=cleanId(r.dataset.id);}
  if(!c)return;
  let liked=!el.classList.contains('liked');
  paintBtn(el,liked); pxBeat(el);
  let cnt=el.querySelector('.rCount'); let oc=cnt?Number(cnt.textContent||0):0;
  if(cnt)cnt.textContent=liked?oc+1:Math.max(0,oc-1);
  let likes=getLikes(); if(liked)likes.add(c);else likes.delete(c); saveLikes(likes);
  pushQueue({type:'like',post_id:c,liked:liked,t:Date.now()}); syncQueue();
};
window.likeOnlyReel=function(id,el){if(!el)return;let c=cleanId(id||'');if(el.classList.contains('liked')||getLikes().has(c)){paintBtn(el,true);pxBeat(el);return;}window.likeReel(id,el,null);};
window.openReelComments=async function(id){
  let c=cleanId(id); window._CUR=c; window._commentPostId=c; window.CURRENT_COMMENT_POST=c;
  if(window.openCommentModal) return window.openCommentModal(c);
  let s=document.getElementById('commentSheet');
  if(s){s.classList.add('open','show');s.style.display='flex';}
};
window.postComment=function(){
  let inp=document.querySelector('#commentModal #commentInput')||document.getElementById('commentInput');
  let txt=inp?inp.value.trim():'';
  if(!txt)return;
  let c=cleanId(window._commentPostId||window._CUR);
  let u=cleanName(window.MY_USERNAME||window.ME_RAW||localStorage.getItem('pixoro_username')||'');
  if(!u)return; if(inp)inp.value='';
  let cc=document.querySelector('[data-comment-count="'+c+'"]');
  if(cc)cc.textContent=Number(cc.textContent||0)+1;
  pushQueue({type:'comment',post_id:c,username:u,text:txt,t:Date.now()}); syncQueue();
};

async function loadReels(){
  let wrap=document.getElementById('reelWrap'); if(!wrap||loading)return;
  if(wrap.dataset.rendered==='1')return;
  let supa=getClient(); if(!supa){wrap.innerHTML='<div style="color:#fff;text-align:center;padding-top:40vh">Database ready illa da</div>';return;}
  loading=true;
  try{
    let MY_ID=getActiveId();
    if(!MY_ID){try{let s=await supa.auth.getSession();if(s.data&&s.data.session)MY_ID=s.data.session.user.id;}catch(e){}}
    window.MY_ID=MY_ID; window.ME_ID=MY_ID;

    let pr=await supa.from('posts').select('*').order('created_at',{ascending:false}).limit(50);
    if(pr.error)throw pr.error;
    let posts=pr.data||[];

    try{
      let rr=await supa.from('reels').select('*').order('created_at',{ascending:false}).limit(50);
      if(!rr.error&&rr.data){
        let ex=new Set(posts.map(p=>String(p.video_url||p.media_url||'')));
        rr.data.forEach(r=>{
          let m=r.video_url||r.media_url||''; if(!m||ex.has(String(m)))return;
          posts.push({id:r.id,user_id:r.user_id,username:r.username,avatar_url:r.avatar_url,caption:r.caption,video_url:m,media_url:m,media_type:'video',created_at:r.created_at,likes_count:r.likes_count||0,comments_count:r.comments_count||0,shares_count:r.shares_count||0,saves_count:r.saves_count||0,audio_url:r.audio_url||r.music_url||'',audio_name:r.audio_name||r.music_name||'',hide_like_count:r.hide_like_count||r.hide_likes||false,hide_comments:r.hide_comments||false,hide_share:r.hide_share||false});
          ex.add(String(m));
        });
      }
    }catch(e){}

    let videos=posts.filter(p=>p.is_archived!==true&&p.visibility!=='private_share'&&cleanName(p.username)!=='pixoro'&&isVideo(p)&&(p.video_url||p.media_url));
    videos.sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0));
    videos=sortToOpenPost(videos);
    if(!videos.length){wrap.innerHTML='<div style="color:#fff;text-align:center;padding-top:40vh">Innum Reels Illa da</div>';loading=false;return;}
    window.PIXORO_REELS_POSTS=videos;

    let uids=[...new Set(videos.map(p=>p.user_id).filter(Boolean))], pmap={};
    if(uids.length){let pr2=await supa.from('profiles').select('*').in('id',uids); if(!pr2.error)(pr2.data||[]).forEach(p=>{pmap[String(p.id)]=p;});}
    window.profileMap=pmap;
    if(reelObserver){reelObserver.disconnect();reelObserver=null;}

    let heartSvg='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>';
    let commentSvg='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 8.5-8.5h.5a8.5 8.5 0 0 1 8 8z"/></svg>';
    let shareSvg='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6"><path d="M4 3 H18 Q21.5 3 20 6.5 L13.5 19.5 Q12 22 10.5 19 L8 14 Q7.5 13 6.5 12 L3 8 Q1 5 4 3 Z"/><path d="M8 14 L15.5 7.5"/></svg>';
    let saveSvg='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>';
    let insightsSvg='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M23 6l-9.5 9.5-5-5L1 18"/><polyline points="17 6 23 6 23 12"/></svg>';

    wrap.dataset.rendered='1';
    wrap.innerHTML=videos.map(post=>{
      let id=esc(post.id), owner=esc(post.user_id||''), profile=pmap[String(post.user_id)]||{}, username=esc(cleanName(profile.username||post.username||'')); if(!username)return'';
      let caption=esc(post.caption||'').replace(/#([\p{L}\p{N}_]+)/gu,'<span class="hashtag">#$1</span>');
      let avatar=getAvatar(owner,profile,post,MY_ID), media=safeURL(post.video_url||post.media_url||''); if(!media)return'';
      let audUrl=esc(post.audio_url||post.music_url||post.audio||''), audName=esc(post.audio_name||post.music_name||username);
      let letter=username.charAt(0).toUpperCase()||'P', isMine=MY_ID&&String(post.user_id)===String(MY_ID);
      let hideLike=post.hide_like_count||post.hide_likes||false, hideComment=post.hide_comments||false, hideShare=post.hide_share||false;
      let avHtml=avatar?'<img src="'+esc(avatar)+'" onerror="this.remove()">':'<div style="width:100%;height:100%;background:#333;display:flex;align-items:center;justify-content:center;font-weight:800;border-radius:50%;color:#fff">'+letter+'</div>';
      let fol=isMine?'':'<button class="followBtnPerusa" data-action="follow" data-user="'+username+'" data-owner="'+owner+'">Follow</button>';

      // ✅ Insights button - owner ku mattum da
      let insightsBtn = isMine ? '<div class="vBtn" data-action="insights" onclick="event.stopPropagation();event.preventDefault();window.goInsights(this.closest(\'.reel\').dataset.id)">'+insightsSvg+'<span>Insights</span></div>' : '';

      return '<div class="reel" data-id="'+id+'" data-owner="'+owner+'" data-username="'+username+'" data-audio="'+audUrl+'" data-audioname="'+audName+'">'
        +'<video class="reel-main" src="'+esc(media)+'" playsinline loop preload="metadata" disablepictureinpicture controlslist="nodownload noremoteplayback"></video>'
        +'<div class="watchCount"></div><div class="reelProg"><div><div class="reelProgFill"></div></div></div>'
        +'<div class="centerCtrl"><div class="centerIcon"></div></div>'
        +'<div class="btm"><div style="display:flex;align-items:center;gap:8px"><div class="reel-pfp-wrap story-ring-none" data-profile="'+username+'"><div class="pfp-gap">'+avHtml+'</div></div><span class="reel-username" data-profile="'+username+'">'+username+'</span>'+fol+'</div><div class="reel-caption">'+caption+'</div></div>'
        +'<div class="vBar" style="color:#fff">'
        +'<div class="vBtn" data-action="like"><span class="vIcon">'+heartSvg+'</span><span class="rCount" data-like-count="'+id+'"'+(hideLike?' style="display:none"':'')+'>'+(Number(post.likes_count)||0)+'</span></div>'
        +(hideComment?'':'<div class="vBtn" data-action="comments" onclick="event.stopPropagation();event.preventDefault();window.openReelComments(this.closest(\'.reel\').dataset.id)">'+commentSvg+'<span data-comment-count="'+id+'">'+(Number(post.comments_count)||0)+'</span></div>')
        +(hideShare?'':'<div class="vBtn pixoro-share-btn" data-action="share">'+shareSvg+'<span class="rCount" data-share-count="'+id+'">'+(Number(post.shares_count||0))+'</span></div>')
        +'<div class="vBtn" data-action="save" onclick="event.stopPropagation();event.preventDefault();window.pixoroSaveReal(this.closest(\'.reel\').dataset.id,this)">'+saveSvg+'<span class="rCount" data-save-count="'+id+'">'+(Number(post.saves_count)||0)+'</span></div>'
        + insightsBtn
        +'<div class="vBtn tildeBtn" data-action="more"><button class="pixoroMenuLine" type="button"><span class="pixoroLine pixoroLine1"></span><span class="pixoroLine pixoroLine2"></span></button></div>'
        +'<div class="vBtn audioWrap" data-action="audio" style="cursor:pointer"><div class="audioDiscInBar"><div class="pfp-gap">'+(avatar?'<img src="'+esc(avatar)+'">':letter)+'</div></div></div>'
        +'</div></div>';
    }).join('');

    reelObserver=new IntersectionObserver(es=>{es.forEach(en=>{if(!en.isIntersecting)return;window._CUR=cleanId(en.target.dataset.id);playOnlyOne(en.target);});},{threshold:0.6});
    wrap.querySelectorAll('.reel').forEach(i=>reelObserver.observe(i));

    wrap.querySelectorAll('.reel').forEach(r=>{
      let v=r.querySelector('video'), fill=r.querySelector('.reelProgFill'), bar=r.querySelector('.reelProg');
      let tm=document.createElement('div'); tm.className='reelTime'; tm.textContent='0:00'; r.appendChild(tm);
      let tmR=document.createElement('div'); tmR.className='reelTimeRight'; tmR.textContent='0:00'; r.appendChild(tmR);
      function fmt(s){s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
      let scrub=false;
      function dur(){if(!v)return 0;let d=v.duration;if(d&&isFinite(d)&&d>0)return d;return 0;}
      function upd(){if(!v||!fill||scrub)return;let d=dur();if(d>0){fill.style.transform='scaleX('+(v.currentTime/d)+')';tm.textContent=fmt(v.currentTime);tmR.textContent=fmt(d);}}
      if(v) v.addEventListener('timeupdate',upd);
      if(v) v.addEventListener('loadedmetadata',upd);
      setInterval(upd,200); upd();
      function seekTo(e){let d=dur();if(!v||!d)return;let b=bar.firstElementChild.getBoundingClientRect();let x=Math.max(0,Math.min(1,(e.clientX-b.left)/b.width));v.currentTime=x*d;fill.style.transform='scaleX('+x+')';}
      if(bar&&v){
        bar.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();scrub=true;try{bar.setPointerCapture(e.pointerId)}catch(err){}seekTo(e);});
        bar.addEventListener('pointermove',e=>{if(scrub)seekTo(e);});
        bar.addEventListener('pointerup',()=>{scrub=false;});
      }
    });

    if(!wrap.dataset.bound){
      wrap.dataset.bound='1';
      wrap.addEventListener('click',async(e)=>{
        let btn=e.target.closest('[data-action]'); if(!btn)return;
        e.stopPropagation();
        let reel=btn.closest('.reel'), id=reel?cleanId(reel.dataset.id):'', a=btn.dataset.action;
        if(a==='like'){ if(e.target.closest('[data-like-count]')) window.goInsights(id); else window.likeReel(id,btn,e); }
        if(a==='insights') window.goInsights(id);
        if(a==='comments') window.openReelComments(id);
        if(a==='share') await window.pixoroShareReal(id,btn);
        if(a==='save') await window.pixoroSaveReal(id,btn);
        if(a==='audio') window.openAudioSheet && window.openAudioSheet(id,reel);
        if(a==='follow'&&window.pixoroToggleFollow) window.pixoroToggleFollow(btn.dataset.user||'',btn);
        if(a==='more'){window._CUR=id; let mine=reel&&window.MY_ID&&String(reel.dataset.owner)===String(window.MY_ID); window.openSheet(mine?'ownerSheet':'viewerSheet');}
      });
    }
    wrap.querySelectorAll('[data-profile]').forEach(el=>el.addEventListener('click',()=>window.openFriendProfile(el.dataset.profile)));
    window.dispatchEvent(new Event('pixoro-reels-rendered'));
    syncQueue();
  }catch(err){
    console.error(err);
    wrap.innerHTML='<div style="color:#fff;text-align:center;padding-top:40vh">Reels load aagala da<br><small style="color:#888">'+esc(err&&err.message?err.message:err)+'</small></div>';
  }finally{loading=false;}
}

window.openAudioSheet=async function(postId,reelEl){
  let c=cleanId(postId); let au=reelEl?String(reelEl.dataset.audio||''):''; let an=reelEl?String(reelEl.dataset.audioname||''):''; let un=reelEl?String(reelEl.dataset.username||''):an;
  let s=document.getElementById('audioSheet');
  if(!s){s=document.createElement('div');s.id='audioSheet';s.className='sheet';s.innerHTML='<div class="sheetBox" onclick="event.stopPropagation()"><div class="sheetHandle"></div><div class="pixHead"><b id="audioTitle">Audio</b><p id="audioSub">Loading da</p></div><div id="audioList" style="padding:0 16px 20px"></div></div>';s.onclick=function(){window.closeSheet('audioSheet')};document.body.appendChild(s);}
  window.openSheet('audioSheet');
  let list=s.querySelector('#audioList');
  let all=window.PIXORO_REELS_POSTS||[];
  let filtered=au?all.filter(p=>String(p.audio_url||p.music_url||p.audio||'')===au):all.filter(p=>cleanName(p.username)===un);
  if(!filtered.length)filtered=all.slice(0,10);
  if(list)list.innerHTML=filtered.map(p=>{let n=cleanName(p.username||'user');return '<div onclick="window.closeSheet(\'audioSheet\');window.openFriendProfile(\''+esc(n)+'\')" style="display:flex;gap:10px;align-items:center;padding:12px 0;border-bottom:1px solid #eee;cursor:pointer"><div style="width:44px;height:44px;border-radius:10px;background:#111;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">'+esc(n.charAt(0).toUpperCase())+'</div><div style="flex:1"><b style="color:#111;font-size:14px">@'+esc(n)+'</b></div></div>';}).join('');
};

window.loadPixoroReels=loadReels;
window.addEventListener('pixoro-supa-ready',()=>loadReels());
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',loadReels,{once:true});else loadReels();
})();
