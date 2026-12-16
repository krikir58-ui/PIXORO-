/* ===== PIXORO REEL VIEWS - v1371 FIXED da ===== */
(function(){
"use strict";
function vxClient(){
  try{
    if(typeof window.pixoroGetSupa==="function"){var d=window.pixoroGetSupa();if(d&&d.from)return d;}
    if(window.PIXORO&&typeof window.PIXORO.getSupa==="function"){var d2=window.PIXORO.getSupa();if(d2&&d2.from)return d2;}
    if(typeof window.getSupa==="function"){var d3=window.getSupa();if(d3&&d3.from)return d3;}
    if(window.supabaseClient&&window.supabaseClient.from)return window.supabaseClient;
    if(window.supa&&window.supa.from)return window.supa;
    if(window.__pixoroSupa&&window.__pixoroSupa.from)return window.__pixoroSupa;
    if(window.client&&window.client.from)return window.client;
  }catch(e){}
  return null;
}
function vxClean(id){return String(id||'').replace(/^reel-/,'');}
function vxUuid(s){return/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(s||''));}
function vxUid(){try{let v=localStorage.getItem('pixoro_active_id')||localStorage.getItem('pixoro_my_id')||window.ME_ID||'';return vxUuid(v)?v:'';}catch(e){return vxUuid(window.ME_ID)?window.ME_ID:'';}}
function vxEsc(v){return String(v||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function vxFmt(n){return (Number(n)||0).toLocaleString('en-IN');}
function vxSource(){let r=document.referrer||'';if(r.indexOf('profile')>-1)return'Profile';if(r.indexOf('search')>-1)return'Explore';if(r.indexOf('index')>-1)return'Feed';return'Reels tab';}
window._vxLog={};window._vxKey=null;window._vxReel=null;window._vxLikeId='';
async function vxLog(reel){
  if(!reel)return;let id=vxClean(reel.dataset.id);if(!id||!vxUuid(id))return;
  if(window._vxReel===reel&&window._vxKey)return;
  if(window._vxReel)vxUpdate(window._vxReel);
  window._vxReel=reel;let key=id+'_'+Date.now();window._vxKey=key;window._vxLog[key]={id:id,row:null};
  let s=vxClient();if(!s)return;
  try{let r=await s.from('reel_views').insert({post_id:id,user_id:vxUid()||null,seconds_watched:0,source:vxSource()}).select('id').single();if(r.data)window._vxLog[key].row=r.data.id;}catch(e){}
}
async function vxUpdate(reel){
  if(!reel||!window._vxKey)return;let info=window._vxLog[window._vxKey];if(!info||!info.row)return;
  let v=reel.querySelector('video');if(!v)return;let s=vxClient();if(!s)return;
  try{await s.from('reel_views').update({seconds_watched:Math.round(v.currentTime||0)}).eq('id',info.row);}catch(e){}
}
window.pxLogView=vxLog;window.pxUpdateView=vxUpdate;
function vxInject(){
  let my=vxUid();
  document.querySelectorAll('.reel[data-id]').forEach(rl=>{
    let old=rl.querySelector('[data-views-count]');if(old)old.remove();
    let boxTop=rl.querySelector('.vxViewsBox');if(boxTop)boxTop.remove();
    let row=rl.querySelector('.btm > div');if(!row)return;
    let owner=rl.dataset.owner||'';
    if(my&&owner&&String(owner)===String(my)&&!rl.querySelector('.btmInsightsBtn')){
      let b=document.createElement('button');b.className='btmSideBtn btmInsightsBtn';
      b.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg>Insights';
      b.onclick=e=>{e.stopPropagation();window._CUR=vxClean(rl.dataset.id);window.pixoroInsights&&pixoroInsights();};
      row.appendChild(b);
    }
  });
}
window.pxPaintViews=async function(){
  let cards=[];
  document.querySelectorAll('[data-vx-id]').forEach(c=>cards.push({el:c,id:vxClean(c.dataset.vxId)}));
  if(!cards.length){
    document.querySelectorAll('.gridItem,.post-card,.reel,a[href*="post="]').forEach(c=>{
      let id=c.dataset.postId||c.dataset.vxId||c.dataset.id||'';
      if(!id&&c.href){try{id=new URL(c.href).searchParams.get('post')||'';}catch(e){}}
      if(vxUuid(id))cards.push({el:c,id:id});
    });
  }
  if(!cards.length)return;
  try{
    if(location.pathname.includes('profile')){
      let tab=window.currentTab||'';
      let active=document.querySelector('.tab.active');
      let isReelsTab=String(tab)==='reels'||(active&&active.id==='tabReels');
      let myId=String(window.ME_ID||vxUid()||'');
      let viewId=String((window.VIEW_PROFILE&&window.VIEW_PROFILE.id)||'');
      if(viewId&&!isReelsTab&&myId!==viewId)return;
    }
  }catch(e){}
  let s=vxClient();if(!s)return;
  let ids=[...new Set(cards.map(c=>c.id).filter(vxUuid))];if(!ids.length)return;
  try{
    let vr=await s.from('reel_views').select('post_id,user_id').in('post_id',ids);
    let vm={};(vr.data||[]).forEach(x=>{let k=String(x.post_id);vm[k]=vm[k]||new Set();vm[k].add(String(x.user_id||x.post_id));});
    cards.forEach(c=>{
      let box=c.querySelector('.vxThumbViews');
      if(!box){
        if(getComputedStyle(c).position==='static')c.style.position='relative';
        box=document.createElement('div');box.className='vxThumbViews';
        box.style.cssText='position:absolute!important;left:8px!important;bottom:8px!important;z-index:999!important;color:#fff!important;font-size:13px!important;font-weight:800!important;text-shadow:0 1px 6px rgba(0,0,0,.9)!important;pointer-events:none!important;display:flex!important;gap:5px!important;align-items:center!important;background:none!important;padding:0!important;border-radius:0!important';
        c.appendChild(box);
      }
      let v=vm[c.id]?vm[c.id].size:0;
      box.innerHTML='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>'+vxFmt(v);
    });
  }catch(e){}
};
document.addEventListener('click',function(e){
  let el=e.target.closest('[data-like-count],.likeBtn,.likeCount');
  let reel=el?el.closest('.reel'):null;
  if(reel)window._vxLikeId=vxClean(reel.dataset.id);
  else if(window._vxReel)window._vxLikeId=vxClean(window._vxReel.dataset.id);
  setTimeout(vxPaintLikeList,300);setTimeout(vxPaintLikeList,900);setTimeout(vxPaintLikeList,1600);
},true);
async function vxPaintLikeList(){
  let id=window._vxLikeId||vxClean(window._CUR||'')||(window._vxReel?vxClean(window._vxReel.dataset.id):'');
  if(!vxUuid(id))return;
  let candidates=[...document.querySelectorAll('#likeList,.likeList,.likeSheet,.likesSheet,.followModalBox,.sheetBox')];
  let target=null;
  for(let c of candidates){if(c.offsetParent!==null){target=c;break;}}
  if(!target){
    let all=[...document.querySelectorAll('div')];
    target=all.find(d=>d.offsetParent!==null&&/Liked by|Likes/i.test(d.textContent||'')&&(d.textContent||'').length<600);
  }
  if(!target||target.querySelector('.vxLikeListViews'))return;
  let s=vxClient();if(!s)return;
  try{
    let vr=await s.from('reel_views').select('user_id').eq('post_id',id);
    let viewers=[...new Set((vr.data||[]).map(x=>String(x.user_id||id)))].length;
    let total=(vr.data||[]).length;
    let head=document.createElement('div');head.className='vxLikeListViews';
    head.style.cssText='display:flex;gap:8px;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:14px;padding:12px 16px;margin:10px 14px;background:#1a1a1a;border:1px solid #FF4D8D;border-radius:14px';
    head.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FF4D8D" stroke-width="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg> '+vxFmt(viewers)+' views • '+vxFmt(total)+' plays';
    target.prepend(head);
  }catch(e){}
}
let vxObs=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting)vxLog(en.target);else vxUpdate(en.target);});},{threshold:0.6});
let vxSeen=new WeakSet();let vxPaintT=null;
function vxWatch(){
  vxInject();
  document.querySelectorAll('.reel[data-id]').forEach(rl=>{if(vxSeen.has(rl))return;vxSeen.add(rl);vxObs.observe(rl);});
  clearTimeout(vxPaintT);vxPaintT=setTimeout(()=>window.pxPaintViews&&pxPaintViews(),500);
}
function vxStart(){
  if(!document.body)return;
  new MutationObserver(()=>vxWatch()).observe(document.body,{childList:true,subtree:true});
  setInterval(vxWatch,1500);vxWatch();
}
if(document.body)vxStart();else document.addEventListener('DOMContentLoaded',vxStart);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&window._vxReel)vxUpdate(window._vxReel);});
window.addEventListener('beforeunload',()=>{if(window._vxReel)vxUpdate(window._vxReel);});
window.pxGetViewStats=async function(id){
  let s=vxClient();let rows=[];
  if(s&&vxUuid(id)){try{let q=await s.from('reel_views').select('*').eq('post_id',id).order('created_at',{ascending:true});rows=q.data||[];}catch(e){}}
  let viewers=[...new Set(rows.map(x=>String(x.user_id||x.id)))].length;
  let avg=rows.length?Math.round(rows.reduce((a,x)=>a+Number(x.seconds_watched||0),0)/rows.length):0;
  let src={};rows.forEach(x=>{src[x.source||'Reels tab']=(src[x.source||'Reels tab']||0)+1});
  return {rows:rows,viewers:viewers,totalPlays:rows.length,avg:avg,src:src};
};
window.pixoroInsights=async function(){
  let id=vxClean(window._CUR||'');let r=document.querySelector('.reel[data-id="'+id+'"]');if(!r)return;
  if(window._vxReel)vxUpdate(window._vxReel);
  let st=await window.pxGetViewStats(id);let views=st.rows,viewers=st.viewers,totalPlays=st.totalPlays,avg=st.avg;
  let g=sel=>{let e=r.querySelector(sel);return e?parseInt((e.textContent||'0').replace(/[^0-9]/g,''))||0:0};
  let likes=g('[data-like-count]'),comments=g('[data-comment-count]'),shares=g('[data-share-count]'),saves=g('[data-save-count]');
  let rate=n=>viewers?((n/viewers*100).toFixed(1)+'%'):'0%';
  let srcHtml=views.length?Object.entries(st.src).sort((a,b)=>b[1]-a[1]).map(([k,v])=>'<div style="display:flex;justify-content:space-between;color:#fff;font-size:13px;margin:8px 0"><span>'+vxEsc(k)+'</span><b>'+Math.round(v/views.length*100)+'%</b></div><div style="height:8px;background:#222;border-radius:20px;overflow:hidden;margin-bottom:10px"><div style="height:100%;width:'+Math.round(v/views.length*100)+'%;background:#FF4D8D"></div></div>').join(''):'<p style="color:#888;text-align:center;padding:8px 0">Innum views illa da</p>';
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
})();
