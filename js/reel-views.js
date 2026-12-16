/* ===== PIXORO REEL VIEWS - v1365 - thani file da ===== */
(function(){
"use strict";
function vxClient(){if(window.getSupa)return window.getSupa();return window.supa||window.supabaseClient||null;}
function vxClean(id){return String(id||'').replace(/^reel-/,'');}
function vxUuid(s){return/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(s||''));}
function vxUid(){try{return localStorage.getItem('pixoro_active_id')||localStorage.getItem('pixoro_my_id')||window.ME_ID||'';}catch(e){return window.ME_ID||'';}}
window._vxLog={};window._vxKey=null;window._vxReel=null;
function vxSource(){let r=document.referrer||'';if(r.indexOf('profile')>-1)return'Profile';if(r.indexOf('search')>-1)return'Explore';if(r.indexOf('index')>-1)return'Feed';return'Reels tab';}
window.pxLogView=async function(reel){
  if(!reel)return;let id=vxClean(reel.dataset.id);if(!id||!vxUuid(id))return;
  if(window._vxReel===reel&&window._vxKey)return;
  window._vxReel=reel;let key=id+'_'+Date.now();window._vxKey=key;window._vxLog[key]={id:id,row:null};
  let s=vxClient();if(!s)return;
  try{let r=await s.from('reel_views').insert({post_id:id,user_id:vxUid()||null,seconds_watched:0,source:vxSource()}).select('id').single();if(r.data)window._vxLog[key].row=r.data.id;}catch(e){}
};
window.pxUpdateView=async function(reel){
  if(!reel||!window._vxKey)return;let info=window._vxLog[window._vxKey];if(!info||!info.row)return;
  let v=reel.querySelector('video');if(!v)return;let s=vxClient();if(!s)return;
  try{await s.from('reel_views').update({seconds_watched:Math.round(v.currentTime||0)}).eq('id',info.row);}catch(e){}
};
/* veliya unique views kaatta da */
window.pxLoadViewsBar=async function(ids){
  let s=vxClient();if(!s||!ids||!ids.length)return;
  try{let r=await s.from('reel_views').select('post_id,user_id').in('post_id',ids);
    if(r.error)return;let m={};
    (r.data||[]).forEach(x=>{let k=String(x.post_id);m[k]=m[k]||new Set();m[k].add(String(x.user_id||x.post_id));});
    Object.keys(m).forEach(k=>{let e=document.querySelector('[data-views-count="'+k+'"]');if(e)e.textContent=m[k].size+' views';});
  }catch(e){}
};
/* ulla insights ku real data da */
window.pxGetViewStats=async function(id){
  let s=vxClient();let rows=[];
  if(s&&vxUuid(id)){try{let q=await s.from('reel_views').select('*').eq('post_id',id).order('created_at',{ascending:true});rows=q.data||[];}catch(e){}}
  let viewers=[...new Set(rows.map(x=>String(x.user_id||x.id)))].length;
  let avg=rows.length?Math.round(rows.reduce((a,x)=>a+Number(x.seconds_watched||0),0)/rows.length):0;
  let src={};rows.forEach(x=>{src[x.source||'Reels tab']=(src[x.source||'Reels tab']||0)+1});
  return {rows:rows,viewers:viewers,totalPlays:rows.length,avg:avg,src:src};
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&window._vxReel&&window.pxUpdateView)window.pxUpdateView(window._vxReel);});
window.addEventListener('beforeunload',()=>{if(window._vxReel&&window.pxUpdateView)window.pxUpdateView(window._vxReel);});
})();
