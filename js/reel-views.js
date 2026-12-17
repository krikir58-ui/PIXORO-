/* ===== PIXORO REEL VIEWS - v1378 - ELLA PAGE LAYUM LIVE da ===== */
(function(){
"use strict";
function vxClient(){
  try{
    if(typeof window.pixoroGetSupa==="function"){var d=window.pixoroGetSupa();if(d&&d.from)return d;}
    if(window.PIXORO&&typeof window.PIXORO.getSupa==="function"){var d2=window.PIXORO.getSupa();if(d2&&d2.from)return d2;}
    if(typeof window.getSupa==="function"){var d3=window.getSupa();if(d3&&d3.from)return d3;}
    if(typeof window.__pixoroRealGetSupa==="function"){var d4=window.__pixoroRealGetSupa();if(d4&&d4.from)return d4;}
    if(window.supabaseClient&&window.supabaseClient.from)return window.supabaseClient;
    if(window.supa&&window.supa.from)return window.supa;
    if(window.__pixoroSupa&&window.__pixoroSupa.from)return window.__pixoroSupa;
    if(window.client&&window.client.from)return window.client;
  }catch(e){}
  return null;
}
function vxClean(id){return String(id||'').replace(/^reel-/,'');}
function vxUuid(s){return/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(s||''));}
function vxUid(){try{let v=localStorage.getItem('pixoro_active_id')||localStorage.getItem('pixoro_my_id')||window.ME_ID||'';return vxUuid(v)?v:null;}catch(e){return vxUuid(window.ME_ID)?window.ME_ID:null;}}
function vxFmt(n){return (Number(n)||0).toLocaleString('en-IN');}
window._vxReel=null;window._vxLikeId='';

/* FIX: Ipo id vechu dhaan count pannuvom da */
async function vxLogId(rawId,owner){
  let id=vxClean(rawId); if(!vxUuid(id))return;
  var my=vxUid(); if(!my)return;
  if(owner&&String(owner)===String(my))return;
  var key='vx_seen_'+id+'_'+my;
  try{if(localStorage.getItem(key))return;localStorage.setItem(key,'1');}catch(e){}
  let s=vxClient(); if(!s)return;
  try{
    var ex=await s.from('reel_views').select('id').eq('post_id',id).eq('user_id',my).limit(1);
    if(ex.data&&ex.data.length)return;
    await s.from('reel_views').insert({post_id:id,user_id:my});
  }catch(e){}
  setTimeout(()=>window.pxPaintViews&&pxPaintViews(),300);
}
async function vxLog(reel){
  if(!reel)return; window._vxReel=reel;
  vxLogId(reel.dataset.id||reel.dataset.vxId, reel.dataset.owner||'');
}
window.pxAddView=function(){};
window.pxLogView=vxLog;window.pxUpdateView=function(){};

function vxInject(){
  let my=vxUid();
  document.querySelectorAll('.reel[data-id]').forEach(rl=>{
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
  document.querySelectorAll('.reel[data-id]').forEach(c=>{let id=vxClean(c.dataset.id);if(vxUuid(id)&&!cards.some(x=>x.el===c))cards.push({el:c,id:id});});
  document.querySelectorAll('.gridItem,.post-card').forEach(c=>{let id=c.dataset.postId||c.dataset.vxId||c.dataset.id||'';if(vxUuid(id)&&!cards.some(x=>x.el===c))cards.push({el:c,id:id});});
  if(!cards.length)return;
  let s=vxClient();if(!s)return;
  let ids=[...new Set(cards.map(c=>c.id).filter(vxUuid))];if(!ids.length)return;
  try{
    let vr=await s.from('reel_views').select('post_id,user_id').in('post_id',ids);
    let vm={};
    (vr.data||[]).forEach(x=>{if(!x.user_id)return;let k=String(x.post_id);vm[k]=vm[k]||new Set();vm[k].add(String(x.user_id));});
    cards.forEach(c=>{
      let box=c.querySelector('.vxThumbViews');
      if(!box){
        if(getComputedStyle(c).position==='static')c.style.position='relative';
        box=document.createElement('div');box.className='vxThumbViews';
        box.style.cssText='position:absolute!important;left:8px!important;bottom:8px!important;z-index:999!important;color:#fff!important;font-size:13px!important;font-weight:800!important;text-shadow:0 1px 4px #000,0 0 6px rgba(0,0,0,.95)!important;pointer-events:none!important;display:flex!important;gap:5px!important;align-items:center!important;background:none!important;padding:0!important;border-radius:0!important';
        c.appendChild(box);
      }
      let v=vm[c.id]?vm[c.id].size:0;
      box.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 1px 3px rgba(0,0,0,.95))"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg><span>'+vxFmt(v)+'</span>';
    });
  }catch(e){}
};

/* FIX: Home/Profile/Search la click pannalum count aagum da */
document.addEventListener('click',function(e){
  let card=e.target.closest('.gridItem,.post-card,[data-vx-id],[data-post-id]');
  if(card){
    let id=card.dataset.vxId||card.dataset.postId||card.dataset.id||'';
    let owner=card.dataset.owner||card.dataset.userId||card.dataset.author||'';
    if(vxUuid(vxClean(id))) vxLogId(id,owner);
  }
  let el=e.target.closest('[data-like-count],.likeBtn,.likeCount');
  let reel=el?el.closest('.reel'):null;
  if(reel)window._vxLikeId=vxClean(reel.dataset.id);
  else if(window._vxReel)window._vxLikeId=vxClean(window._vxReel.dataset.id);
  setTimeout(vxPaintLikeList,300);setTimeout(vxPaintLikeList,900);
},true);

async function vxPaintLikeList(){
  let id=window._vxLikeId||vxClean(window._CUR||'')||(window._vxReel?vxClean(window._vxReel.dataset.id):'');
  if(!vxUuid(id))return;
  let candidates=[...document.querySelectorAll('#likeList,.likeList,.likeSheet,.likesSheet,.followModalBox,.sheetBox')];
  let target=null;
  for(let c of candidates){if(c.offsetParent!==null){target=c;break;}}
  if(!target||target.querySelector('.vxLikeListViews'))return;
  let s=vxClient();if(!s)return;
  try{
    let vr=await s.from('reel_views').select('user_id').eq('post_id',id);
    let set=new Set();(vr.data||[]).forEach(x=>{if(x.user_id)set.add(String(x.user_id));});
    let head=document.createElement('div');head.className='vxLikeListViews';
    head.style.cssText='display:flex;gap:8px;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:14px;padding:12px 16px;margin:10px 14px;background:#1a1a1a;border:1px solid #FF4D8D;border-radius:14px';
    head.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FF4D8D" stroke-width="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg> '+vxFmt(set.size)+' views';
    target.prepend(head);
  }catch(e){}
}

let vxLiveOn=false;
function vxLive(){
  if(vxLiveOn)return;vxLiveOn=true;
  let s=vxClient();if(!s)return;
  try{
    s.channel('vx-live-views')
      .on('postgres_changes',{event:'INSERT',schema:'public',table:'reel_views'},()=>{window.pxPaintViews&&pxPaintViews();})
      .subscribe();
  }catch(e){}
}

/* FIX: Pazhaya code la .reel mattum dhaan irundhuchu da, adhaan Home/Profile la count aagala da */
let vxObs=new IntersectionObserver(es=>{es.forEach(en=>{
  if(!en.isIntersecting)return;
  let t=en.target;
  if(t.classList.contains('reel')) vxLog(t);
  else vxLogId(t.dataset.vxId||t.dataset.postId||t.dataset.id, t.dataset.owner||t.dataset.userId||'');
});},{threshold:0.6});
let vxSeen=new WeakSet();let vxPaintT=null;
function vxWatch(){
  vxInject();
  document.querySelectorAll('.reel[data-id],.gridItem,.post-card,[data-vx-id]').forEach(rl=>{if(vxSeen.has(rl))return;vxSeen.add(rl);vxObs.observe(rl);});
  clearTimeout(vxPaintT);vxPaintT=setTimeout(()=>window.pxPaintViews&&pxPaintViews(),500);
}
function vxStart(){
  if(!document.body)return;
  new MutationObserver(()=>vxWatch()).observe(document.body,{childList:true,subtree:true});
  setInterval(vxWatch,1500);vxWatch();vxLive();
}
if(document.body)vxStart();else document.addEventListener('DOMContentLoaded',vxStart);

window.pxGetViewStats=async function(id){
  let s=vxClient();let rows=[];
  if(s&&vxUuid(id)){try{let q=await s.from('reel_views').select('*').eq('post_id',id).order('created_at',{ascending:true});rows=q.data||[];}catch(e){}}
  let set=new Set();rows.forEach(x=>{if(x.user_id)set.add(String(x.user_id));});
  return {rows:rows,viewers:set.size,totalPlays:set.size,avg:0,src:{}};
};
window.pixoroInsights=async function(){
  let id=vxClean(window._CUR||'');let r=document.querySelector('.reel[data-id="'+id+'"]');if(!r)return;
  let st=await window.pxGetViewStats(id);let total=st.totalPlays;
  let g=sel=>{let e=r.querySelector(sel);return e?parseInt((e.textContent||'0').replace(/[^0-9]/g,''))||0:0};
  let likes=g('[data-like-count]'),comments=g('[data-comment-count]'),shares=g('[data-share-count]'),saves=g('[data-save-count]');
  let rate=n=>total?((n/total*100).toFixed(1)+'%'):'0%';
  let d=document.createElement('div');d.className='sheet open';d.style.display='flex';
  d.innerHTML='<div class="sheetBox" onclick="event.stopPropagation()"><div class="sheetHandle"></div><div class="pixHead"><b>Reel insights</b><p>Real live views da</p></div><div style="padding:6px 20px 24px">'
    +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px">'
    +'<div style="background:#1a1a1a;border-radius:16px;padding:14px;color:#fff"><div style="color:#888;font-size:12px">Views</div><b style="font-size:20px">'+total+'</b></div>'
    +'<div style="background:#1a1a1a;border-radius:16px;padding:14px;color:#fff"><div style="color:#888;font-size:12px">Likes</div><b style="font-size:20px">'+likes+'</b></div></div>'
    +'<div style="color:#fff;font-weight:800;margin:14px 0 8px">What impacts your views</div>'
    +[['Like rate',rate(likes)],['Comment rate',rate(comments)],['Share rate',rate(shares)],['Save rate',rate(saves)]].map(x=>'<div style="display:flex;justify-content:space-between;color:#fff;font-size:13px;margin:8px 0"><span>'+x[0]+'</span><b>'+x[1]+'</b></div>').join('')
    +'</div></div>';
  d.onclick=()=>d.remove();document.body.appendChild(d);
};
})();
