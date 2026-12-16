/* ===== PIXORO REEL VIEWS - v1367 - ELLA VIEWS INGEDHAAN da ===== */
(function(){
"use strict";
function vxClient(){if(window.getSupa)return window.getSupa();return window.supa||window.supabaseClient||null;}
function vxClean(id){return String(id||'').replace(/^reel-/,'');}
function vxUuid(s){return/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(s||''));}
function vxUid(){try{return localStorage.getItem('pixoro_active_id')||localStorage.getItem('pixoro_my_id')||window.ME_ID||'';}catch(e){return window.ME_ID||'';}}
function vxEsc(v){return String(v||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function vxSource(){let r=document.referrer||'';if(r.indexOf('profile')>-1)return'Profile';if(r.indexOf('search')>-1)return'Explore';if(r.indexOf('index')>-1)return'Feed';return'Reels tab';}
window._vxLog={};window._vxKey=null;window._vxReel=null;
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
async function vxLoadBar(){
  let reels=[...document.querySelectorAll('.reel[data-id]')];if(!reels.length)return;
  let s=vxClient();if(!s)return;
  let ids=reels.map(r=>vxClean(r.dataset.id)).filter(vxUuid);
  try{let r=await s.from('reel_views').select('post_id,user_id').in('post_id',ids);if(r.error)return;
    let m={};(r.data||[]).forEach(x=>{let k=String(x.post_id);m[k]=m[k]||new Set();m[k].add(String(x.user_id||x.post_id));});
    reels.forEach(rl=>{let k=vxClean(rl.dataset.id);let e=rl.querySelector('[data-views-count]');if(e)e.textContent=(m[k]?m[k].size:0)+' views';});
  }catch(e){}
}
window.pxLoadViewsBar=async function(ids){vxLoadBar();};
function vxInject(){
  let my=vxUid();
  document.querySelectorAll('.reel[data-id]').forEach(rl=>{
    let row=rl.querySelector('.btm > div');if(!row)return;
    if(!rl.querySelector('[data-views-count]')){
      let sp=document.createElement('span');sp.className='reelViews';sp.setAttribute('data-views-count',vxClean(rl.dataset.id));sp.textContent='0 views';row.appendChild(sp);
    }
    let owner=rl.dataset.owner||'';
    if(my&&owner&&String(owner)===String(my)&&!rl.querySelector('.btmInsightsBtn')){
      let b=document.createElement('button');b.className='btmSideBtn btmInsightsBtn';
      b.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg>Insights';
      b.onclick=e=>{e.stopPropagation();window._CUR=vxClean(rl.dataset.id);window.pixoroInsights&&pixoroInsights();};
      row.appendChild(b);
    }
  });
  vxLoadBar();
}
let vxObs=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting)vxLog(en.target);else vxUpdate(en.target);});},{threshold:0.6});
let vxSeen=new WeakSet();
function vxWatch(){
  vxInject();
  document.querySelectorAll('.reel[data-id]').forEach(rl=>{if(vxSeen.has(rl))return;vxSeen.add(rl);vxObs.observe(rl);});
}
new MutationObserver(()=>vxWatch()).observe(document.body,{childList:true,subtree:true});
setInterval(vxWatch,1200);vxWatch();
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
