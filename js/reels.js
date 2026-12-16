(function(){
"use strict";
let loading=false,reelObserver=null,_likeLock=false;
if(window._MUTED===undefined)window._MUTED=false;
function getClient(){if(window.getSupa)return window.getSupa();if(window.pixoroProfileGetSupa)return window.pixoroProfileGetSupa();return window.supa||window.supabaseClient||null;}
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
async function getBlockedAll(myId){let b=new Set(),bm=new Set();try{let s=getClient();if(s&&myId){let r1=await s.from('blocked_users').select('blocked_user_id').eq('user_id',myId);(r1.data||[]).forEach(x=>b.add(String(x.blocked_user_id)));let r2=await s.from('blocked_users').select('user_id').eq('blocked_user_id',myId);(r2.data||[]).forEach(x=>bm.add(String(x.user_id)));}}catch(e){}return{blocked:b,blockedMe:bm};}
window.closeSheet=function(id){let e=document.getElementById(id);if(e){e.classList.remove('open','show');e.style.display='none';}};
window.openSheet=function(id){let e=document.getElementById(id);if(e){e.classList.add('open','show');e.style.display='flex';}};
window.openFriendProfile=function(u){if(u)location.href='profile.html?user='+encodeURIComponent(u)+'&v=1365';};
function showCenter(reel,show){if(!reel)return;let c=reel.querySelector('.centerCtrl');if(!c)return;if(show){c.innerHTML='<div class="centerIcon" style="background:transparent!important;box-shadow:none!important"><svg viewBox="0 0 24 24" width="72" height="72" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"><path d="M8 5v14l11-7z"/></svg></div>';c.classList.add('show');}else c.classList.remove('show');}
/* ✅ v1365 - REAL VIEWS - veliya unique, ulla total plays da */
window._viewLog={};window._curViewKey=null;window._curViewReel=null;
function pxSource(){let r=document.referrer||'';if(r.indexOf('profile')>-1)return'Profile';if(r.indexOf('search')>-1)return'Explore';if(r.indexOf('index')>-1)return'Feed';return'Reels tab';}
async function pxLogView(reel){
  if(!reel)return;let id=cleanId(reel.dataset.id);if(!id||!isUuid(id))return;
  if(window._curViewReel===reel&&window._curViewKey)return;
  window._curViewReel=reel;
  let key=id+'_'+Date.now();window._curViewKey=key;window._viewLog[key]={id:id,row:null};
  let s=getClient();if(!s)return;
  try{let r=await s.from('reel_views').insert({post_id:id,user_id:getActiveId()||null,seconds_watched:0,source:pxSource()}).select('id').single();if(r.data)window._viewLog[key].row=r.data.id;}catch(e){}
}
async function pxUpdateView(reel){
  if(!reel||!window._curViewKey)return;let info=window._viewLog[window._curViewKey];if(!info||!info.row)return;
  let v=reel.querySelector('video');if(!v)return;
  let s=getClient();if(!s)return;
  try{await s.from('reel_views').update({seconds_watched:Math.round(v.currentTime||0)}).eq('id',info.row);}catch(e){}
}
function playOnlyOne(a){document.querySelectorAll('.reel video').forEach(v=>{let r=v.closest('.reel');if(r===a){v.loop=true;v.muted=!!window._MUTED;v.playsInline=true;v.disablePictureInPicture=true;let p=v.play();if(p)p.catch(()=>{v.muted=true;setTimeout(()=>{v.muted=!!window._MUTED;v.play().catch(()=>{});},200);});showCenter(r,false);}else{if(!v.paused)pxUpdateView(r);v.pause();v.muted=true;}});}
window.toggleMuteAll=function(){
window._MUTED=!window._MUTED;
let b=document.querySelector('.volBtn');
if(b){
if(window._MUTED){
b.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
}else{
b.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
}
}
let c=document.querySelector('.reel[data-id="'+cleanId(window._CUR)+'"]');
if(c){let v=c.querySelector('video');if(v){v.muted=!!window._MUTED;if(v.paused)v.play().catch(()=>{});}}
};
/* ✅ LIKE - THODALA da */
function paintBtn(b,l){if(!b)return;b.classList.toggle('liked',l);let s=b.querySelector('svg');if(s){s.style.fill=l?'#FF3040':'none';s.style.stroke='#fff';}}
function getLikes(){try{return new Set(JSON.parse(localStorage.getItem('pixoro_likes')||'[]').map(String));}catch(e){return new Set();}}
function saveLikes(s){try{localStorage.setItem('pixoro_likes',JSON.stringify([...s]));}catch(e){}}
function pushQueue(i){try{let q=JSON.parse(localStorage.getItem('pixoro_sync_queue')||'[]');q.push(i);localStorage.setItem('pixoro_sync_queue',JSON.stringify(q));}catch(e){}}
async function syncQueue(){
let supa=getClient();if(!supa)return;
let q=[];try{q=JSON.parse(localStorage.getItem('pixoro_sync_queue')||'[]');}catch(e){}
if(!q.length)return;
let uid=getActiveId();
if(!uid){try{let s=await supa.auth.getSession();if(s.data&&s.data.session)uid=s.data.session.user.id;}catch(e){}}
if(!uid)return;
let remain=[];
for(let item of q){try{
if(item.type==='like'&&isUuid(item.post_id)){if(item.liked)await supa.from('likes').insert({post_id:item.post_id,user_id:uid});else await supa.from('likes').delete().eq('post_id',item.post_id).eq('user_id',uid);}
if(item.type==='comment'&&isUuid(item.post_id))await supa.from('comments').insert({post_id:item.post_id,user_id:uid,username:item.username||'',text:item.text});
if(item.type==='audio_click'){let r=await supa.from('audio_clicks').insert({post_id:String(item.post_id||''),audio_url:String(item.audio_url||''),audio_name:String(item.audio_name||''),user_id:uid});if(r.error)throw r.error;}
}catch(e){remain.push(item);}}
try{localStorage.setItem('pixoro_sync_queue',JSON.stringify(remain));}catch(e){}
}
setInterval(syncQueue,5000);
window.openAudioSheet=async function(postId,reelEl){
let c=cleanId(postId);let au=reelEl?String(reelEl.dataset.audio||''):'';let an=reelEl?String(reelEl.dataset.audioname||''):'';let un=reelEl?String(reelEl.dataset.username||''):an;
let uid=getActiveId();let supa=getClient();
if(supa&&uid){try{let r=await supa.from('audio_clicks').insert({post_id:c,audio_url:au,audio_name:an||un,user_id:uid});if(r.error)pushQueue({type:'audio_click',post_id:c,audio_url:au,audio_name:an||un,t:Date.now()});}catch(e){pushQueue({type:'audio_click',post_id:c,audio_url:au,audio_name:an||un,t:Date.now()});syncQueue();}}
let s=document.getElementById('audioSheet');
if(!s){s=document.createElement('div');s.id='audioSheet';s.className='sheet';s.innerHTML='<div class="sheetBox" onclick="event.stopPropagation()"><div class="sheetHandle"></div><div class="pixHead"><b id="audioTitle">Audio</b><p id="audioSub">Loading da</p></div><div id="audioList" style="padding:0 16px 20px"></div></div>';s.onclick=function(){window.closeSheet('audioSheet')};document.body.appendChild(s);}
let list=s.querySelector('#audioList'),t=s.querySelector('#audioTitle'),sub=s.querySelector('#audioSub');
if(t)t.textContent=an||un||'Original Audio';
if(sub)sub.textContent='Indha audio la ulla reels da';
window.openSheet('audioSheet');
let all=window.PIXORO_REELS_POSTS||[];
let filtered=au?all.filter(p=>String(p.audio_url||p.music_url||p.audio||'')===au):all.filter(p=>cleanName(p.username)===un);
if(!filtered.length)filtered=all.slice(0,10);
if(list)list.innerHTML=filtered.map(p=>{let n=cleanName(p.username||'user');let cap=esc(p.caption||'');return '<div onclick="window.closeSheet(\'audioSheet\');window.openFriendProfile(\''+esc(n)+'\')" style="display:flex;gap:10px;align-items:center;padding:12px 0;border-bottom:1px solid #eee;cursor:pointer"><div style="width:44px;height:44px;border-radius:10px;background:#111;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800">'+esc(n.charAt(0).toUpperCase())+'</div><div style="flex:1;min-width:0"><b style="color:#111;font-size:14px">@'+esc(n)+'</b><div style="color:#888;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+cap+'</div></div><span style="color:#FF4D8D;font-size:12px;font-weight:700">▶</span></div>';}).join('')||'<p style="text-align:center;color:#999;padding:20px">Innum reel illa da</p>';
};
window.openLikesList=async function(postId){
let clean=cleanId(postId);if(!clean)return;window._CUR=clean;
let sheet=document.getElementById('likesSheet'),list=document.getElementById('likesList'),sub=document.getElementById('likesSheetSub');
if(!sheet||!list){let d=document.createElement('div');d.id='likesSheet';d.className='sheet';d.innerHTML='<div class="sheetBox"><div class="pixHead"><b>Likes</b><p id="likesSheetSub">Loading da</p></div><div id="likesList"></div></div>';document.body.appendChild(d);sheet=d;list=document.getElementById('likesList');sub=document.getElementById('likesSheetSub');}
sheet.classList.add('open','show');sheet.style.display='flex';
list.innerHTML='<p style="text-align:center;color:#999;padding:20px">Loading da</p>';
let supa=getClient();if(!supa){list.innerHTML='<p style="text-align:center;color:#999;padding:20px">Database Illa da</p>';return;}
try{
let r=await supa.from('likes').select('user_id,created_at').eq('post_id',clean).order('created_at',{ascending:false}).limit(100);
let likes=r.data||[];
if(!likes.length){list.innerHTML='<p style="text-align:center;color:#999;padding:20px">Innum Like Illa da</p>';if(sub)sub.textContent='0 Likes da';return;}
if(sub)sub.textContent=likes.length+' Likes da';
let ids=[...new Set(likes.map(l=>String(l.user_id)))],map={};
if(ids.length){let pr=await supa.from('profiles').select('id,username,avatar_url').in('id',ids);(pr.data||[]).forEach(p=>{map[String(p.id)]=p;});}
list.innerHTML=likes.map(l=>{let p=map[String(l.user_id)]||{};let n=cleanName(p.username||'user');let av=safeURL(p.avatar_url||'');let ah=av?'<img src="'+esc(av)+'" style="width:100%;height:100%;object-fit:cover">':n.charAt(0).toUpperCase();return '<div onclick="window.openFriendProfile(\''+esc(n)+'\')" style="display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid #222;cursor:pointer"><div style="width:38px;height:38px;border-radius:50%;overflow:hidden;background:#333;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800">'+ah+'</div><b style="color:#fff">'+esc(n)+'</b></div>';}).join('');
}catch(e){list.innerHTML='<p style="text-align:center;color:#999;padding:20px">Load Aagala da</p>';}
};
window.pixoroShareReal=async function(id,btn){let c=cleanId(id);if(window.sharePost&&window.sharePost!==window.pixoroShareReal)return window.sharePost(c,btn);window._CUR=c;let s=document.getElementById('shareSheet');if(s){s.classList.add('open','show');s.style.display='flex';}else window.openSheet('shareSheet');};
window.pixoroSaveReal=async function(id,btn){
let c=cleanId(id);if(window.pixoroSaveRealCore)return window.pixoroSaveRealCore(c,btn);
let saved=new Set();try{saved=new Set(JSON.parse(localStorage.getItem('pixoro_saved')||'[]').map(String));}catch(e){}
let isS=saved.has(c);let el=btn?btn.querySelector('[data-save-count]'):null;if(!el)el=document.querySelector('[data-save-count="'+c+'"]');
let cur=el?Number(el.textContent||0):0;let nw=isS?Math.max(0,cur-1):cur+1;if(el)el.textContent=nw;if(btn)btn.classList.toggle('saved',!isS);
if(isS)saved.delete(c);else saved.add(c);try{localStorage.setItem('pixoro_saved',JSON.stringify([...saved]));}catch(e){}
try{let supa=getClient(),uid=getActiveId();if(supa&&uid){if(!isS)await supa.from('saves').insert({post_id:c,user_id:uid});else await supa.from('saves').delete().eq('post_id',c).eq('user_id',uid);}}catch(e){}
};
function pxBeat(b){try{let i=b&&b.querySelector('.vIcon');if(i&&i.animate)i.animate([{transform:'scale(1)'},{transform:'scale(1.45)',offset:.3},{transform:'scale(.9)',offset:.55},{transform:'scale(1.18)',offset:.78},{transform:'scale(1)'}],{duration:420});}catch(e){}}
window.likeReel=function(id,el,e){if(e){e.stopPropagation();e.preventDefault();}if(!el||_likeLock)return;_likeLock=true;setTimeout(()=>{_likeLock=false;},180);let c=cleanId(id||'');if(!c){let r=el.closest('.reel');if(r)c=cleanId(r.dataset.id);}if(!c)return;let liked=!el.classList.contains('liked');paintBtn(el,liked);pxBeat(el);let cnt=el.querySelector('.rCount');let oc=cnt?Number(cnt.textContent||0):0;if(cnt)cnt.textContent=liked?oc+1:Math.max(0,oc-1);let likes=getLikes();if(liked)likes.add(c);else likes.delete(c);saveLikes(likes);pushQueue({type:'like',post_id:c,liked:liked,t:Date.now()});syncQueue();};
window.likeOnlyReel=function(id,el){if(!el)return;let c=cleanId(id||'');if(el.classList.contains('liked')||getLikes().has(c)){paintBtn(el,true);pxBeat(el);return;}window.likeReel(id,el,null);};
window.openReelComments=async function(id){
let c=cleanId(id);window._CUR=c;window._commentPostId=c;window.CURRENT_COMMENT_POST=c;
if(window.openCommentModal) return window.openCommentModal(c);
let s=document.getElementById('commentSheet');
if(s){s.classList.add('open','show');s.style.display='flex';}
let list=document.getElementById('commentList');if(!list)return;
list.innerHTML='<p style="text-align:center;color:#999;padding:20px">Loading da</p>';
};
window._delReelComment=async function(cid){if(!confirm('Delete pannalama?'))return;let supa=getClient();if(supa)await supa.from('comments').delete().eq('id',cid);window.openReelComments(window._CUR);};
window.postComment=function(){let inp=document.querySelector('#commentModal #commentInput')||document.getElementById('commentInput');let txt=inp?inp.value.trim():'';if(!txt)return;let c=cleanId(window._commentPostId||window._CUR);let u=cleanName(window.MY_USERNAME||window.ME_RAW||localStorage.getItem('pixoro_username')||'');if(!u)return;if(inp)inp.value='';let cc=document.querySelector('[data-comment-count="'+c+'"]');if(cc)cc.textContent=Number(cc.textContent||0)+1;pushQueue({type:'comment',post_id:c,username:u,text:txt,t:Date.now()});syncQueue();setTimeout(()=>window.openReelComments(c),600);};
async function loadReels(){
let wrap=document.getElementById('reelWrap');if(!wrap||loading)return;
if(wrap.dataset.rendered==='1')return;
let supa=getClient();if(!supa){wrap.innerHTML='<div style="color:#fff;text-align:center;padding-top:40vh">Database ready illa da</div>';return;}
loading=true;
try{
let MY_ID=getActiveId();if(!MY_ID){try{let s=await supa.auth.getSession();if(s.data&&s.data.session)MY_ID=s.data.session.user.id;}catch(e){}}
window.MY_ID=MY_ID;window.ME_ID=MY_ID;
let pr=await supa.from('posts').select('*').order('created_at',{ascending:false}).limit(50);if(pr.error)throw pr.error;let posts=pr.data||[];
try{let rr=await supa.from('reels').select('*').order('created_at',{ascending:false}).limit(50);if(!rr.error&&rr.data){let ex=new Set(posts.map(p=>String(p.video_url||p.media_url||'')));rr.data.forEach(r=>{let m=r.video_url||r.media_url||'';if(!m||ex.has(String(m)))return;posts.push({id:r.id,user_id:r.user_id,username:r.username,avatar_url:r.avatar_url,caption:r.caption,video_url:m,media_url:m,media_type:'video',created_at:r.created_at,likes_count:r.likes_count||0,comments_count:r.comments_count||0,shares_count:r.shares_count||0,saves_count:r.saves_count||0,audio_url:r.audio_url||r.music_url||'',audio_name:r.audio_name||r.music_name||'',hide_like_count:r.hide_like_count||r.hide_likes||false,hide_comments:r.hide_comments||false,hide_share:r.hide_share||false});ex.add(String(m));});}}catch(e){}
let br=await getBlockedAll(MY_ID);
let videos=posts.filter(p=>p.is_archived!==true&&p.visibility!=='private_share'&&!(p.user_id&&br.blocked.has(String(p.user_id)))&&cleanName(p.username)!=='pixoro'&&isVideo(p)&&(p.video_url||p.media_url));
videos.sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0));videos=sortToOpenPost(videos);
if(!videos.length){wrap.innerHTML='<div style="color:#fff;text-align:center;padding-top:40vh">Innum Reels Illa da</div>';loading=false;return;}
window.PIXORO_REELS_POSTS=videos;
videos.forEach(p=>{p.comments_count=Number(p.comments_count)||0;});
let uids=[...new Set(videos.map(p=>p.user_id).filter(Boolean))],pmap={};
if(uids.length){let pr2=await supa.from('profiles').select('*').in('id',uids);if(!pr2.error)(pr2.data||[]).forEach(p=>{pmap[String(p.id)]=p;});}
window.profileMap=pmap;
if(reelObserver){reelObserver.disconnect();reelObserver=null;}
let shareSvg='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3 H18 Q21.5 3 20 6.5 L13.5 19.5 Q12 22 10.5 19 L8 14 Q7.5 13 6.5 12 L3 8 Q1 5 4 3 Z"/><path d="M8 14 L15.5 7.5"/></svg>';
let heartSvg='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>';
let commentSvg='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 8.5-8.5h.5a8.5 8.5 0 0 1 8 8z"/></svg>';
let saveSvg='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>';
let hS=heartSvg,cS=commentSvg,sS=shareSvg,bS=saveSvg;
wrap.dataset.rendered='1';
wrap.innerHTML=videos.map(post=>{
let id=esc(post.id),owner=esc(post.user_id||''),profile=pmap[String(post.user_id)]||{},username=esc(cleanName(profile.username||post.username||''));if(!username)return'';
let caption=esc(post.caption||'').replace(/#([\p{L}\p{N}_]+)/gu,'<span class="hashtag">#$1</span>');
let avatar=getAvatar(owner,profile,post,MY_ID),media=safeURL(post.video_url||post.media_url||'');if(!media)return'';
let audUrl=esc(post.audio_url||post.music_url||post.audio||'');let audName=esc(post.audio_name||post.music_name||username);
let letter=username.charAt(0).toUpperCase()||'P',isMine=MY_ID&&String(post.user_id)===String(MY_ID);
let hideLike=post.hide_like_count||post.hide_likes||false,hideComment=post.hide_comments||false,hideShare=post.hide_share||false;
let avHtml=avatar?'<img src="'+esc(avatar)+'" onerror="this.remove()">':'<div style="width:100%;height:100%;background:#333;display:flex;align-items:center;justify-content:center;font-weight:800;border-radius:50%;color:#fff">'+letter+'</div>';
let fol=isMine?'':'<button class="followBtnPerusa" data-action="follow" data-user="'+username+'" data-owner="'+owner+'">Follow</button>';
let sideBtns=isMine?'<button class="btmSideBtn btmInsightsBtn" onclick="event.stopPropagation();window._CUR=\''+id+'\';window.pixoroInsights&&pixoroInsights()"><svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg>Insights</button>':'';
let viewsHtml='<span class="reelViews" data-views-count="'+id+'">0 views</span>';
return '<div class="reel" data-id="'+id+'" data-owner="'+owner+'" data-username="'+username+'" data-audio="'+audUrl+'" data-audioname="'+audName+'"><video class="reel-main" src="'+esc(media)+'" playsinline loop preload="metadata" disablepictureinpicture controlslist="nodownload noremoteplayback"></video><div class="watchCount"></div><div class="reelProg"><div><div class="reelProgFill"></div></div></div><div class="centerCtrl"><div class="centerIcon"></div></div><div class="btm"><div style="display:flex;align-items:center;gap:8px"><div class="reel-pfp-wrap story-ring-none" data-profile="'+username+'"><div class="pfp-gap">'+avHtml+'</div></div><span class="reel-username" data-profile="'+username+'">'+username+'</span>'+fol+sideBtns+viewsHtml+'</div><div class="reel-caption">'+caption+'</div></div><div class="vBar" style="color:#fff"><div class="vBtn" data-action="like" data-liked="false"><span class="vIcon">'+hS+'</span><span class="rCount" data-like-count="'+id+'"'+(hideLike?' style="display:none"':'')+'>'+(Number(post.likes_count)||0)+'</span></div>'+(hideComment?'':'<div class="vBtn" data-action="comments" onclick="event.stopPropagation();event.preventDefault();window.openReelComments(this.closest(\'.reel\').dataset.id)">'+cS+'<span data-comment-count="'+id+'">'+(Number(post.comments_count)||0)+'</span></div>')+(hideShare?'':'<div class="vBtn pixoro-share-btn" data-action="share">'+sS+'<span class="rCount" data-share-count="'+id+'">'+(Number(post.shares_count||0))+'</span></div>')+'<div class="vBtn" data-action="save" onclick="event.stopPropagation();event.preventDefault();window.pixoroSaveReal(this.closest(\'.reel\').dataset.id,this)">'+bS+'<span class="rCount" data-save-count="'+id+'">'+(Number(post.saves_count)||0)+'</span></div><div class="vBtn tildeBtn" data-action="more"><button class="pixoroMenuLine" type="button"><span class="pixoroLine pixoroLine1"></span><span class="pixoroLine pixoroLine2"></span></button></div><div class="vBtn audioWrap" data-action="audio" style="cursor:pointer"><div class="audioDiscInBar"><div class="pfp-gap">'+(avatar?'<img src="'+esc(avatar)+'">':letter)+'</div></div></div></div></div>';
}).join('');
(function(){let ids=videos.map(p=>String(p.id));if(!ids.length||!supa)return;supa.from('comments').select('post_id').in('post_id',ids).then(cr=>{if(cr.error)return;let cm={};(cr.data||[]).forEach(r=>{let k=String(r.post_id);cm[k]=(cm[k]||0)+1;});Object.keys(cm).forEach(k=>{let e=document.querySelector('[data-comment-count="'+k+'"]');if(e)e.textContent=cm[k];});}).catch(()=>{});})();
/* ✅ v1365 - veliya unique views da */
(function(){let ids=videos.map(p=>String(p.id));if(!ids.length||!supa)return;supa.from('reel_views').select('post_id,user_id').in('post_id',ids).then(r=>{if(r.error)return;let m={};(r.data||[]).forEach(x=>{let k=String(x.post_id);m[k]=m[k]||new Set();m[k].add(String(x.user_id||x.post_id));});Object.keys(m).forEach(k=>{let e=document.querySelector('[data-views-count="'+k+'"]');if(e)e.textContent=m[k].size+' views';});}).catch(()=>{});})();
reelObserver=new IntersectionObserver(es=>{es.forEach(en=>{if(!en.isIntersecting)return;window._CUR=cleanId(en.target.dataset.id);playOnlyOne(en.target);pxLogView(en.target);});},{threshold:0.6});
wrap.querySelectorAll('.reel').forEach(i=>reelObserver.observe(i));
wrap.querySelectorAll('.reel').forEach(r=>{
let v=r.querySelector('video'),fill=r.querySelector('.reelProgFill'),bar=r.querySelector('.reelProg');
let tm=document.createElement('div');tm.className='reelTime';tm.textContent='0:00';r.appendChild(tm);
let tmR=document.createElement('div');tmR.className='reelTimeRight';tmR.textContent='0:00';r.appendChild(tmR);
function fmt(s){s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
let scrub=false;
function dur(){if(!v)return 0;let d=v.duration;if(d&&isFinite(d)&&d>0)return d;try{if(v.seekable&&v.seekable.length){let e=v.seekable.end(v.seekable.length-1);if(e&&isFinite(e)&&e>0)return e;}}catch(e){}return 0;}
function fixDur(){if(!v||v.dataset.fixed)return;let d=v.duration;if(d&&isFinite(d)&&d>0){v.dataset.fixed=1;return;}try{v.currentTime=1e101;}catch(e){}setTimeout(()=>{if(v.duration&&isFinite(v.duration))v.dataset.fixed=1;},300);}
function upd(){if(!v||!fill||scrub)return;fixDur();let d=dur();if(d>0){fill.style.transform='scaleX('+(v.currentTime/d)+')';tm.textContent=fmt(v.currentTime);tmR.textContent=fmt(d);}}
if(v&&fill)v.addEventListener('timeupdate',upd);
if(v)v.addEventListener('loadedmetadata',()=>{tmR.textContent=fmt(dur());upd();});
if(v)v.addEventListener('loadeddata',upd);
if(v)v.addEventListener('playing',upd);
if(v)v.addEventListener('durationchange',()=>{tmR.textContent=fmt(dur());upd();});
setInterval(upd,200);upd();
function seekTo(e){let d=dur();if(!v||!d)return;let b=bar.firstElementChild.getBoundingClientRect();let x=Math.max(0,Math.min(1,(e.clientX-b.left)/b.width));v.currentTime=x*d;fill.style.transform='scaleX('+x+')';tm.textContent=fmt(v.currentTime);tmR.textContent=fmt(d);}
if(bar&&v){
bar.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();scrub=true;try{bar.setPointerCapture(e.pointerId)}catch(err){}tm.classList.add('show');tmR.classList.add('show');seekTo(e);});
bar.addEventListener('pointermove',e=>{if(scrub)seekTo(e);});
bar.addEventListener('pointerup',()=>{scrub=false;setTimeout(()=>{tm.classList.remove('show');tmR.classList.remove('show');},600);});
bar.addEventListener('pointercancel',()=>{scrub=false;tm.classList.remove('show');tmR.classList.remove('show');});
}
});
if(!wrap.dataset.bound){wrap.dataset.bound='1';wrap.addEventListener('click',async(e)=>{let btn=e.target.closest('[data-action]');if(!btn)return;e.stopPropagation();let reel=btn.closest('.reel'),id=reel?cleanId(reel.dataset.id):'',a=btn.dataset.action;if(a==='like')window.likeReel(id,btn,e);if(a==='comments')window.openReelComments(id);if(a==='share')await window.pixoroShareReal(id,btn);if(a==='save')await window.pixoroSaveReal(id,btn);if(a==='audio')window.openAudioSheet(id,reel);if(a==='follow'&&window.pixoroToggleFollow)window.pixoroToggleFollow(btn.dataset.user||'',btn);if(a==='more'){window._CUR=id;let mine=reel&&window.MY_ID&&String(reel.dataset.owner)===String(window.MY_ID);window.openSheet(mine?'ownerSheet':'viewerSheet');}});}
wrap.querySelectorAll('[data-profile]').forEach(el=>el.addEventListener('click',()=>window.openFriendProfile(el.dataset.profile)));
window.dispatchEvent(new Event('pixoro-reels-rendered'));syncQueue();
videos.forEach(p=>{if(window.pixoroBumpPostCommentCount)window.pixoroBumpPostCommentCount(String(p.id),0).catch(()=>{});});
}catch(err){console.error(err);wrap.innerHTML='<div style="color:#fff;text-align:center;padding-top:40vh">Reels load aagala da<br><small style="color:#888">'+esc(err&&err.message?err.message:err)+'</small></div>';}finally{loading=false;}
}
(function(){
if(window._pxTapBound)return;window._pxTapBound=true;
let st=document.createElement('style');st.textContent='.reel video{-webkit-touch-callout:none!important;-webkit-user-select:none!important}.reel{-webkit-touch-callout:none!important;-webkit-user-select:none!important}.centerIcon{background:transparent!important;box-shadow:none!important}.bigHeart{display:none!important}';document.head.appendChild(st);
document.addEventListener('contextmenu',e=>{if(e.target.closest('.reel'))e.preventDefault();},true);
let sx=0,sy=0,timer=null,lastDown=0,lx=0,ly=0,longTimer=null,longActive=false;
const SKIP='.vBar,.btm,button,a,[data-profile],.sheet,.reelProg,.pxLongMenu';
function inReel(e){let t=e.target;if(!t||!t.closest)return null;let r=t.closest('.reel');if(!r||t.closest(SKIP))return null;return r;}
function showSpeed(reel){
let old=reel.querySelector('.speedBadge');if(old)old.remove();
let d=document.createElement('div');d.className='speedBadge';
d.style.cssText='position:absolute;left:50%;bottom:110px;transform:translateX(-50%);z-index:99;pointer-events:none;display:flex;align-items:center;gap:6px;padding:7px 14px;border-radius:999px;border:1.5px solid rgba(255,255,255,.95);background:transparent;color:#fff;font-weight:800;font-size:14px';
d.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"><path d="M4 5v14l8-7z"/><path d="M12 5v14l8-7z"/></svg>2x';
reel.appendChild(d);
}
function hideSpeed(reel){let b=reel.querySelector('.speedBadge');if(b)b.remove();}
window.addEventListener('pointerdown',function(e){
let reel=inReel(e);if(!reel)return;
sx=e.clientX;sy=e.clientY;longActive=false;
let v=reel.querySelector('video');if(!v)return;
clearTimeout(longTimer);
longTimer=setTimeout(()=>{longActive=true;if(window.pxOpenLongMenu)window.pxOpenLongMenu(reel);},1000);
},true);
window.addEventListener('pointerup',function(e){
let reel=inReel(e);clearTimeout(longTimer);
let v=reel?reel.querySelector('video'):null;
if(v&&v.playbackRate!==window._pxSpeed)v.playbackRate=window._pxSpeed||1;
if(reel)hideSpeed(reel);
if(!reel)return;
if(longActive){longActive=false;return;}
if(Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10)return;
let now=Date.now();
let isDouble=(now-lastDown<320&&Math.abs(e.clientX-lx)<70&&Math.abs(e.clientY-ly)<70);
lastDown=now;lx=e.clientX;ly=e.clientY;
clearTimeout(timer);
if(!v)return;
if(isDouble){
let likeBtn=reel.querySelector('[data-action="like"]');
if(likeBtn&&window.likeOnlyReel)window.likeOnlyReel(reel.dataset.id,likeBtn);
return;
}
timer=setTimeout(function(){if(v.paused){v.muted=!!window._MUTED;let p=v.play();if(p)p.catch(()=>{v.muted=true;v.play().catch(()=>{});});showCenter(reel,false);}else{v.pause();showCenter(reel,true);}},330);
},true);
window.addEventListener('pointercancel',function(){clearTimeout(longTimer);document.querySelectorAll('.reel video').forEach(v=>v.playbackRate=window._pxSpeed||1);document.querySelectorAll('.speedBadge').forEach(b=>b.remove());},true);
})();
/* ===== v1365 - ELLA FUTURE da ===== */
let _sp=0;const _speeds=[1,0.5,1.5,2];window._pxSpeed=1;
function pixoroToast(msg,undo){
  let t=document.getElementById('toast');
  if(!t){t=document.createElement('div');t.id='toast';t.className='toast';document.body.appendChild(t)}
  t.innerHTML=msg+(undo?' <b onclick="window.pixoroUndoNotInterested()" style="text-decoration:underline;cursor:pointer;margin-left:8px">Undo</b>':'');
  t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3000);
}
window.pixoroToast=pixoroToast;
function _closeAllSheets(){['ownerSheet','viewerSheet','shareSheet','likesSheet'].forEach(id=>window.closeSheet&&closeSheet(id));}
window.pixoroSpeed=function(el){
  _sp=(_sp+1)%_speeds.length;let s=_speeds[_sp];window._pxSpeed=s;
  document.querySelectorAll('.reel video').forEach(v=>{v.playbackRate=s;if(!v.paused)v.play().catch(()=>{});});
  pixoroToast('Speed '+s+'x da');
};
window.pxOpenLongMenu=function(reel){
  let old=reel.querySelector('.pxLongMenu');if(old)old.remove();
  let v=reel.querySelector('video');
  let m=document.createElement('div');m.className='pxLongMenu';
  m.innerHTML='<div class="pxLongBox"><div class="pxLongTitle">Speed</div><div class="pxSpeedRow">'
    +'<button data-s="0.5"><svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9"/><path d="M12 7v5l3 2"/></svg>0.5x Slow</button>'
    +'<button data-s="1" class="'+((window._pxSpeed||1)===1?'on':'')+'"><svg viewBox="0 0 24 24"><path d="M5 4l14 8-14 8z"/></svg>1x Normal</button>'
    +'<button data-s="1.5"><svg viewBox="0 0 24 24"><path d="M4 5v14l6-7z"/><path d="M12 5v14l6-7z"/></svg>1.5x</button>'
    +'<button data-s="2"><svg viewBox="0 0 24 24"><path d="M3 5v14l5-7z"/><path d="M10 5v14l5-7z"/><path d="M17 5v14l4-7z"/></svg>2x Fast</button>'
    +'</div>'
    +'<div class="pxLong2">'
    +'<button id="pxFullBtn"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>Full Screen</button>'
    +'<button id="pxMuteBtn"><svg viewBox="0 0 24 24"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15 9a4 4 0 0 1 0 6"/></svg>Mute</button>'
    +'</div></div>';
  reel.appendChild(m);
  m.querySelectorAll('[data-s]').forEach(b=>b.onclick=e=>{
    e.stopPropagation();
    let s=parseFloat(b.dataset.s);window._pxSpeed=s;
    if(v){v.playbackRate=s;if(v.paused)v.play().catch(()=>{});}
    m.querySelectorAll('[data-s]').forEach(x=>x.classList.toggle('on',x===b));
  });
  let fb=m.querySelector('#pxFullBtn');
  if(fb)fb.onclick=e=>{e.stopPropagation();if(document.fullscreenElement)document.exitFullscreen();else if(reel.requestFullscreen)reel.requestFullscreen();};
  let mb=m.querySelector('#pxMuteBtn');
  if(mb)mb.onclick=e=>{e.stopPropagation();window.toggleMuteAll();};
  m.onclick=e=>{e.stopPropagation();m.remove();};
};
window.pixoroPinComment=function(el){
  _closeAllSheets();
  let list=document.getElementById('cmtList');if(!list){window.openReelComments(window._CUR);list=document.getElementById('cmtList');if(!list)return;}
  el=el||list.firstElementChild;if(!el)return;
  list.prepend(el);el.dataset.pinned='1';
  el.style.border='1.5px solid #FF3040';el.style.borderRadius='12px';
  pixoroToast('Pin panniten da');
};
/* ✅ v1365 - Insights - Views unique, Total plays vera da */
window.pixoroInsights=async function(){
  let r=document.querySelector('.reel[data-id="'+cleanId(window._CUR)+'"]');if(!r)return;
  if(window._curViewReel)pxUpdateView(window._curViewReel);
  let id=cleanId(window._CUR);let views=[];let s=getClient();
  if(s&&isUuid(id)){try{let q=await s.from('reel_views').select('*').eq('post_id',id).order('created_at',{ascending:true});views=q.data||[];}catch(e){}}
  let viewers=[...new Set(views.map(x=>String(x.user_id||x.id)))].length;
  let totalPlays=views.length;
  let avg=views.length?Math.round(views.reduce((a,x)=>a+Number(x.seconds_watched||0),0)/views.length):0;
  let g=sel=>{let e=r.querySelector(sel);return e?parseInt((e.textContent||'0').replace(/[^0-9]/g,''))||0:0};
  let likes=g('[data-like-count]'),comments=g('[data-comment-count]'),shares=g('[data-share-count]'),saves=g('[data-save-count]');
  let rate=n=>viewers?((n/viewers*100).toFixed(1)+'%'):'0%';
  let src={};views.forEach(x=>{src[x.source||'Reels tab']=(src[x.source||'Reels tab']||0)+1});
  let srcHtml=views.length?Object.entries(src).sort((a,b)=>b[1]-a[1]).map(([k,v])=>'<div style="display:flex;justify-content:space-between;color:#fff;font-size:13px;margin:8px 0"><span>'+esc(k)+'</span><b>'+Math.round(v/views.length*100)+'%</b></div><div style="height:8px;background:#222;border-radius:20px;overflow:hidden;margin-bottom:10px"><div style="height:100%;width:'+Math.round(v/views.length*100)+'%;background:#FF4D8D"></div></div>').join(''):'<p style="color:#888;text-align:center;padding:8px 0">Innum views illa da</p>';
  let d=document.createElement('div');d.className='sheet open';d.style.display='flex';
  d.innerHTML='<div class="sheetBox" onclick="event.stopPropagation()"><div class="sheetHandle"></div><div class="pixHead"><b>Reel insights</b><p>Real views da</p></div><div style="padding:6px 20px 24px">'
    +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px">'
    +'<div style="background:#1a1a1a;border-radius:16px;padding:14px;color:#fff"><div style="color:#888;font-size:12px">Views</div><b style="font-size:20px">'+viewers+'</b></div>'
    +'<div style="background:#1a1a1a;border-radius:16px;padding:14px;color:#fff"><div style="color:#888;font-size:12px">Total plays</div><b style="font-size:20px">'+totalPlays+'</b></div>'
    +'<div style="background:#1a1a1a;border-radius:16px;padding:14px;color:#fff"><div style="color:#888;font-size:12px">Average watch time</div><b style="font-size:20px">'+avg+'s</b></div>'
    +'<div style="background:#1a1a1a;border-radius:16px;padding:14px;color:#fff"><div style="color:#888;font-size:12px">Likes</div><b style="font-size:20px">'+likes+'</b></div></div>'
    +'<div style="color:#fff;font-weight:800;margin:14px 0 8px">What impacts your views</div>'
    +[['Like rate',rate(likes)],['Comment rate',rate(comments)],['Share rate',rate(shares)],['Save rate',rate(saves)]].map(x=>'<div style="display:flex;justify-content:space-between;color:#fff;font-size:13px;margin:8px 0"><span>'+x[0]+'</span><b>'+x[1]+'</b></div>').join('')
    +'<div style="color:#fff;font-weight:800;margin:16px 0 8px">Top sources of views</div>'+srcHtml
    +'</div></div>';
  d.onclick=()=>d.remove();document.body.appendChild(d);
};
window.pixoroSetCover=function(){
  _closeAllSheets();
  let r=document.querySelector('.reel[data-id="'+cleanId(window._CUR)+'"]');let v=r&&r.querySelector('video');if(!v)return;
  let c=document.createElement('canvas');c.width=v.videoWidth||360;c.height=v.videoHeight||640;
  c.getContext('2d').drawImage(v,0,0,c.width,c.height);
  localStorage.setItem('pixoroCover_'+cleanId(window._CUR),c.toDataURL('image/jpeg',.7));
  pixoroToast('Cover set panniten da');
};
window.pixoroSaveDraft=function(){
  _closeAllSheets();
  localStorage.setItem('pixoroDraft',JSON.stringify({id:cleanId(window._CUR),speed:_speeds[_sp],t:Date.now()}));
  pixoroToast('Draft save aayiduchu da');
};
window.pixoroLoadDraft=function(){try{return JSON.parse(localStorage.getItem('pixoroDraft')||'null')}catch(e){return null}};
let _lastReel=null;
window.pixoroNotInterested=function(){
  _closeAllSheets();
  let r=document.querySelector('.reel[data-id="'+cleanId(window._CUR)+'"]');if(!r)return;
  _lastReel=r;r.style.display='none';
  pixoroToast('Not Interested da',true);
};
window.pixoroUndoNotInterested=function(){
  if(_lastReel){_lastReel.style.display='';pixoroToast('Thirumba kondu vandhuten da')}
};
window.pixoroSaveCollection=function(name){
  _closeAllSheets();
  name=name||prompt('Collection name enna da?','Favorites');if(!name)return;
  let a=[];try{a=JSON.parse(localStorage.getItem('pixoroCollections')||'[]')}catch(e){}
  a.push({name:name,id:cleanId(window._CUR),t:Date.now()});
  localStorage.setItem('pixoroCollections',JSON.stringify(a));
  pixoroToast(name+' la save panniten da');
};
window.editReel=async function(){
  _closeAllSheets();
  let r=document.querySelector('.reel[data-id="'+cleanId(window._CUR)+'"]');if(!r)return;
  let capEl=r.querySelector('.reel-caption');
  let nv=prompt('Pudhu caption enna da?',capEl?capEl.textContent.trim():'');if(nv===null)return;
  if(capEl)capEl.textContent=nv;
  let s=getClient();if(s){try{await s.from('posts').update({caption:nv}).eq('id',cleanId(window._CUR));}catch(e){} try{await s.from('reels').update({caption:nv}).eq('id',cleanId(window._CUR));}catch(e){}}
  pixoroToast('Caption maathiten da');
};
window.shareQR=function(){
  _closeAllSheets();
  let url=location.origin+location.pathname.replace(/[^/]*$/,'')+'reels.html?post='+cleanId(window._CUR);
  let qr='https://api.qrserver.com/v1/create-qr-code/?size=240x240&data='+encodeURIComponent(url);
  let d=document.createElement('div');d.className='sheet open';d.style.display='flex';
  d.innerHTML='<div class="sheetBox" onclick="event.stopPropagation()"><div class="sheetHandle"></div><div class="pixHead"><b>Share via QR</b><p>Scan panni reel paakalam da</p></div><div style="text-align:center;padding:10px 20px 24px"><img src="'+qr+'" style="width:220px;height:220px;border-radius:16px;background:#fff;padding:8px"><div style="color:#888;font-size:12px;margin-top:10px;word-break:break-all">'+url+'</div></div></div>';
  d.onclick=()=>d.remove();document.body.appendChild(d);
};
window.deleteSafe=async function(){
  if(!confirm('Indha reel delete pannalama da?'))return;
  _closeAllSheets();
  let id=cleanId(window._CUR);
  let r=document.querySelector('.reel[data-id="'+id+'"]');
  let s=getClient();if(s){try{await s.from('posts').update({is_archived:true}).eq('id',id);}catch(e){} try{await s.from('reels').delete().eq('id',id);}catch(e){}}
  if(r)r.remove();pixoroToast('Delete panniten da');
};
window.copyLinkSafe=function(){
  _closeAllSheets();
  let url=location.origin+location.pathname.replace(/[^/]*$/,'')+'reels.html?post='+cleanId(window._CUR);
  if(navigator.clipboard)navigator.clipboard.writeText(url);pixoroToast('Link copy aayiduchu da');
};
window.shareWA=function(){
  _closeAllSheets();
  let url=location.origin+location.pathname.replace(/[^/]*$/,'')+'reels.html?post='+cleanId(window._CUR);
  window.open('https://wa.me/?text='+encodeURIComponent('Indha reel paaru da '+url),'_blank');
};
window.notInterestedSafe=function(){window.pixoroNotInterested&&pixoroNotInterested();};
window.saveReel=function(id,el){_closeAllSheets();window.pixoroSaveReal&&pixoroSaveReal(id,el);};
window.pixoroApplyHide=function(){
  let h=t=>localStorage.getItem('pixoroHide_'+t)==='1';
  document.body.classList.toggle('hide-like',h('like'));
  document.body.classList.toggle('hide-comment',h('comment'));
  document.body.classList.toggle('hide-share',h('share'));
};
window.pixoroApplyHide();
function pixoroWatchAgainInit(){
  document.querySelectorAll('.reel video').forEach(v=>{
    if(v.dataset.watchInit)return;v.dataset.watchInit='1';
    v.addEventListener('ended',()=>{
      v.dataset.loopCount=(+v.dataset.loopCount||0)+1;
      let reel=v.closest('.reel');let el=reel&&reel.querySelector('.watchCount');
      if(el){el.textContent=v.dataset.loopCount+'x paathuta da';el.style.display='block'}
    });
  });
}
setInterval(pixoroWatchAgainInit,1500);pixoroWatchAgainInit();
window.pixoroOpenAudio=function(name){location.href='./search.html?q='+encodeURIComponent(name||'trending audio')};
window.pixoroOpenHashtag=function(tag){location.href='./search.html?q='+encodeURIComponent(tag||'#pixoro')};
document.addEventListener('click',e=>{
  let h=e.target.closest('.hashtag');
  if(h){window.pixoroOpenHashtag(h.textContent.trim());return}
});
window.loadPixoroReels=loadReels;
window.addEventListener('pixoro-supa-ready',()=>loadReels());
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',loadReels,{once:true});else loadReels();
})();
