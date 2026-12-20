(function(){
"use strict";
function vxClient(){
  try{
    if(window.pixoroGetSupa){var d=window.pixoroGetSupa();if(d&&d.from)return d;}
    if(window.getSupa){var d2=window.getSupa();if(d2&&d2.from)return d2;}
    if(window.supa&&window.supa.from)return window.supa;
    if(window.supabaseClient&&window.supabaseClient.from)return window.supabaseClient;
    if(window.__pixoroSupa&&window.__pixoroSupa.from)return window.__pixoroSupa;
  }catch(e){}
  return null;
}
function vxClean(id){return String(id||'').replace(/^reel-/,'').trim();}
function vxUuid(s){return !!String(s||'').trim();}
function vxUid(){
  try{
    var v=localStorage.getItem('pixoro_active_id')||localStorage.getItem('pixoro_my_id')||localStorage.getItem('pixoro_user_id')||window.ME_ID||'';
    if(v)return String(v);
  }catch(e){}
  return window.ME_ID?String(window.ME_ID):null;
}
async function vxMyId(s){
  var my=vxUid();
  if(my)return my;
  try{
    var u=await s.auth.getUser();
    if(u.data&&u.data.user)return String(u.data.user.id);
  }catch(e){}
  // FIX: Instagram maari, ore user = ore id dhaan da
  try{
    var g=localStorage.getItem('pixoro_guest_id');
    if(!g){ g='guest_'+Math.random().toString(36).slice(2,9); localStorage.setItem('pixoro_guest_id',g); }
    return g;
  }catch(e){ return 'guest_1'; }
}
function vxFmt(n){return (Number(n)||0).toLocaleString('en-IN');}
window._vxReel=null;
window._vxLikeId='';

async function vxLogId(rawId){
  var id=vxClean(rawId);
  if(!id)return;
  var s=vxClient();
  if(!s)return;
  var my=await vxMyId(s);
  if(!my)return;
  try{
    var ex=await s.from('reel_views').select('id').eq('post_id',id).eq('user_id',my).limit(1);
    if(ex.data&&ex.data.length)return;
    await s.from('reel_views').insert({post_id:id,user_id:my,is_skip:false});
  }catch(e){}
  setTimeout(function(){if(window.pxPaintViews)window.pxPaintViews();},300);
}
async function vxLog(reel){
  if(!reel)return;
  window._vxReel=reel;
  vxLogId(reel.dataset.id||reel.dataset.vxId);
}
window.pxLogView=vxLog;

function vxInject(){
  var my=vxUid();
  document.querySelectorAll('.reel[data-id]').forEach(function(rl){
    var row=rl.querySelector('.btm > div');
    if(!row)return;
    var owner=rl.dataset.owner||'';
    if(my&&owner&&String(owner)===String(my)&&!rl.querySelector('.btmInsightsBtn')){
      var b=document.createElement('button');
      b.className='btmSideBtn btmInsightsBtn';
      b.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg>Insights';
      b.onclick=function(e){e.stopPropagation();window._CUR=vxClean(rl.dataset.id);if(window.pixoroInsights)window.pixoroInsights();};
      row.appendChild(b);
    }
  });
}

window.pxPaintViews=async function(){
  var cards=[];
  document.querySelectorAll('.reel[data-id]').forEach(function(c){
    var id=vxClean(c.dataset.id);
    if(id)cards.push({el:c,id:id});
  });
  document.querySelectorAll('.gridItem,.post-card,[data-vx-id]').forEach(function(c){
    var id=vxClean(c.dataset.postId||c.dataset.vxId||c.dataset.id||'');
    if(id&&!cards.some(function(x){return x.el===c;}))cards.push({el:c,id:id});
  });
  var s=vxClient();
  if(!s)return;
  var ids=[];
  cards.forEach(function(c){if(ids.indexOf(c.id)<0)ids.push(c.id);});
  var qId=vxClean(new URLSearchParams(location.search).get('id')||new URLSearchParams(location.search).get('post_id')||window._CUR||'');
  if(qId&&ids.indexOf(qId)<0)ids.push(qId);
  if(!ids.length)return;
  try{
    var vr=await s.from('reel_views').select('post_id,user_id').in('post_id',ids);
    var vm={};
    (vr.data||[]).forEach(function(x){
      if(!x.user_id)return;
      var k=String(x.post_id);
      if(!vm[k])vm[k]=new Set();
      vm[k].add(String(x.user_id));
    });
    cards.forEach(function(c){
      var box=c.querySelector('.vxThumbViews');
      if(!box){
        if(getComputedStyle(c).position==='static')c.style.position='relative';
        box=document.createElement('div');
        box.className='vxThumbViews';
        box.style.cssText='position:absolute!important;left:6px!important;bottom:6px!important;z-index:999!important;color:#fff!important;font-size:11px!important;font-weight:600!important;text-shadow:0 1px 3px rgba(0,0,0,.7)!important;pointer-events:none!important;display:flex!important;gap:3px!important;align-items:center!important';
        c.appendChild(box);
      }
      var v=vm[c.id]?vm[c.id].size:0;
      box.innerHTML='<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg><span>'+vxFmt(v)+'</span>';
    });
    var t=document.getElementById('totalViews');
    if(t&&qId){
      var tv=vm[qId]?vm[qId].size:0;
      t.innerText=tv;
      var r=document.getElementById('realViews');
      if(r)r.innerText=tv;
    }
  }catch(e){}
};

var vxObs=new IntersectionObserver(function(es){
  es.forEach(function(en){
    if(!en.isIntersecting)return;
    vxLog(en.target);
  });
},{threshold:0.6});

var vxSeen=new WeakSet();
var vxPaintT=null;
function vxWatch(){
  vxInject();
  document.querySelectorAll('.reel[data-id]').forEach(function(rl){
    if(vxSeen.has(rl))return;
    vxSeen.add(rl);
    vxObs.observe(rl);
  });
  clearTimeout(vxPaintT);
  vxPaintT=setTimeout(function(){if(window.pxPaintViews)window.pxPaintViews();},500);
}
function vxLive(){
  var s=vxClient();
  if(!s)return;
  try{
    s.channel('vx-live-views2').on('postgres_changes',{event:'INSERT',schema:'public',table:'reel_views'},function(){
      if(window.pxPaintViews)window.pxPaintViews();
    }).subscribe();
  }catch(e){}
}
function vxStart(){
  if(!document.body)return;
  new MutationObserver(function(){vxWatch();}).observe(document.body,{childList:true,subtree:true});
  setInterval(vxWatch,5000);
  setInterval(function(){if(window.pxPaintViews)window.pxPaintViews();},6000);
  vxWatch();
  vxLive();
}
if(document.body)vxStart();
else document.addEventListener('DOMContentLoaded',vxStart);

window.pxGetViewStats=async function(id){
  var s=vxClient();
  var rows=[];
  id=vxClean(id);
  if(s&&id){
    try{
      var q=await s.from('reel_views').select('*').eq('post_id',id).order('created_at',{ascending:true});
      rows=q.data||[];
    }catch(e){}
  }
  var set=new Set();
  rows.forEach(function(x){if(x.user_id)set.add(String(x.user_id));});
  return {rows:rows,viewers:set.size,totalPlays:set.size};
};
window.pixoroInsights=async function(){
  var id=vxClean(window._CUR||'');
  var r=null;
  document.querySelectorAll('.reel[data-id]').forEach(function(el){
    if(!r && vxClean(el.dataset.id)===id) r=el;
  });
  if(!r)return;
  var st=await window.pxGetViewStats(id);
  var total=st.totalPlays;
  function g(sel){var e=r.querySelector(sel);return e?parseInt((e.textContent||'0').replace(/[^0-9]/g,''))||0:0;}
  var likes=g('[data-like-count]');
  var comments=g('[data-comment-count]');
  var shares=g('[data-share-count]');
  var saves=g('[data-save-count]');
  function rate(n){return total?((n/total*100).toFixed(1)+'%'):'0%';}
  var d=document.createElement('div');
  d.className='sheet open';
  d.style.display='flex';
  d.innerHTML='<div class="sheetBox" onclick="event.stopPropagation()"><div class="sheetHandle"></div><div class="pixHead"><b>Reel insights</b><p>Real live views da</p></div><div style="padding:6px 20px 24px">'
    +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px">'
    +'<div style="background:#1a1a1a;border-radius:16px;padding:14px;color:#fff"><div style="color:#888;font-size:12px">Views</div><b style="font-size:20px">'+total+'</b></div>'
    +'<div style="background:#1a1a1a;border-radius:16px;padding:14px;color:#fff"><div style="color:#888;font-size:12px">Likes</div><b style="font-size:20px">'+likes+'</b></div></div>'
    +'<div style="color:#fff;font-weight:800;margin:14px 0 8px">What impacts your views</div>'
    +'<div style="display:flex;justify-content:space-between;color:#fff;font-size:13px;margin:8px 0"><span>Like rate</span><b>'+rate(likes)+'</b></div>'
    +'<div style="display:flex;justify-content:space-between;color:#fff;font-size:13px;margin:8px 0"><span>Comment rate</span><b>'+rate(comments)+'</b></div>'
    +'<div style="display:flex;justify-content:space-between;color:#fff;font-size:13px;margin:8px 0"><span>Share rate</span><b>'+rate(shares)+'</b></div>'
    +'<div style="display:flex;justify-content:space-between;color:#fff;font-size:13px;margin:8px 0"><span>Save rate</span><b>'+rate(saves)+'</b></div>'
    +'</div></div>';
  d.onclick=function(){d.remove();};
  document.body.appendChild(d);
};
})();
