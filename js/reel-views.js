/* PIXORO REAL VIEWS v1301 - PLAY ONLY + REELS ICON ONLY ON REELS da */
(function(){
"use strict";
function vxClient(){
  try{
    var clients=[window.pixoroGetSupa,window.getSupa,window.pixoroProfileGetSupa];
    for(var i=0;i<clients.length;i++){ if(typeof clients[i]==="function"){ var s=clients[i](); if(s&&s.from)return s; } }
    if(window.supa&&window.supa.from)return window.supa;
    if(window.supabaseClient&&window.supabaseClient.from)return window.supabaseClient;
    if(window.__pixoroSupa&&window.__pixoroSupa.from)return window.__pixoroSupa;
  }catch(e){}
  return null;
}
function vxClean(id){return String(id||"").replace(/^reel-/,"").trim();}
function vxUid(){ try{ var id=localStorage.getItem("pixoro_active_id")||localStorage.getItem("pixoro_my_id")||localStorage.getItem("pixoro_user_id")||window.ME_ID||""; if(id)return String(id); }catch(e){} return window.ME_ID?String(window.ME_ID):null; }
async function vxMyId(s){ var my=vxUid(); if(my)return my; try{ var r=await s.auth.getUser(); if(r.data&&r.data.user)return String(r.data.user.id); }catch(e){} return null; }
function vxFmt(n){return (Number(n)||0).toLocaleString("en-IN");}
function vxIsReel(el){
  if(!el) return false;
  if(el.querySelector("video")) return true;
  if(el.dataset && (el.dataset.vxType==="reel"||el.dataset.mediaType==="reel"||el.dataset.mediaType==="video")) return true;
  var v=el.querySelector("video");
  if(v && v.src && /\.(mp4|mov|webm|m4v)/i.test(v.src.split("?")[0])) return true;
  return false;
}
window._vxReel=null; window._vxLikeId="";
async function vxLogId(rawId,ownerId,watched){
  var id=vxClean(rawId); if(!id)return; var s=vxClient(); if(!s)return; var my=await vxMyId(s); if(!my)return;
  if(my.indexOf("guest_")===0)return; if(ownerId&&String(ownerId)===String(my))return;
  let profCountry=null,profGender=null,profAge=null,isFoll=false;
  try{ let pr=await s.from('profiles').select('country,gender,dob,age_group').eq('id',my).single(); if(pr.data){ profCountry=pr.data.country||null; profGender=pr.data.gender||null; if(pr.data.age_group)profAge=pr.data.age_group; else if(pr.data.dob){let a=Math.floor((Date.now()-new Date(pr.data.dob))/31557600000); profAge=a<18?'13-17':a<25?'18-24':a<35?'25-44':'45+';} } }catch(e){}
  try{ if(ownerId){ let f=await s.from('follows').select('id').eq('follower_id',my).eq('following_id',ownerId).limit(1); if(f.data&&f.data.length)isFoll=true; } }catch(e){}
  try{ var result=await s.from("reel_views").upsert({post_id:id,user_id:my,viewer_key:my,is_skip:false,country:profCountry,gender:profGender,age_group:profAge,is_follower:isFoll,watched_sec:watched||3,source:'Reels tab'},{onConflict:"post_id,user_id",ignoreDuplicates:true}); if(result.error)return; if(window.pxPaintViews)window.pxPaintViews(); }catch(e){}
}
var vxTimers={};
async function vxLog(reel){ if(!reel)return; window._vxReel=reel; var id=vxClean(reel.dataset.id||reel.dataset.vxId); if(!id||vxTimers[id])return; var owner=reel.dataset.owner||reel.dataset.userId||""; var start=Date.now(); vxTimers[id]=setTimeout(function(){ vxLogId(id,owner,Math.round((Date.now()-start)/1000)); delete vxTimers[id]; },3000); }
window.pxLogView=vxLog;
function vxInject(){
  var my=vxUid();
  document.querySelectorAll(".reel[data-id]").forEach(function(rl){
    var row=rl.querySelector(".btm > div"); if(!row)return; var owner=rl.dataset.owner||rl.dataset.userId||"";
    if(my&&owner&&String(owner)===String(my)&&!rl.querySelector(".btmInsightsBtn")){
      var b=document.createElement("button"); b.className="btmSideBtn btmInsightsBtn";
      b.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg>Insights';
      b.onclick=function(e){e.stopPropagation();window._CUR=vxClean(rl.dataset.id);if(window.pixoroInsights)window.pixoroInsights();}; row.appendChild(b);
    }
  });
}
window.pxPaintViews=async function(){
  var cards=[];
  document.querySelectorAll(".reel[data-id]").forEach(function(c){var id=vxClean(c.dataset.id);if(id)cards.push({el:c,id:id});});
  document.querySelectorAll(".gridItem,.post-card,[data-vx-id]").forEach(function(c){ var id=vxClean(c.dataset.postId||c.dataset.vxId||c.dataset.id||""); if(id&&!cards.some(function(x){return x.el===c;}))cards.push({el:c,id:id}); });
  var s=vxClient(); if(!s)return;
  var ids=[]; cards.forEach(function(c){if(ids.indexOf(c.id)===-1)ids.push(c.id);});
  var params=new URLSearchParams(location.search); var qId=vxClean(params.get("id")||params.get("post_id")||window._CUR||"");
  if(qId&&ids.indexOf(qId)===-1)ids.push(qId); if(!ids.length)return;
  try{
    var result=await s.from("reel_views").select("post_id,user_id,viewer_key").in("post_id",ids);
    if(result.error)throw result.error;
    var vm={}; (result.data||[]).forEach(function(x){ var key=x.user_id||x.viewer_key; if(!key)return; var post=String(x.post_id); if(!vm[post])vm[post]=new Set(); vm[post].add(String(key)); });
    cards.forEach(function(c){
      if(getComputedStyle(c.el).position==="static")c.el.style.position="relative";
      var isReel=vxIsReel(c.el)||c.el.closest(".reel")!==null;
      var top=c.el.querySelector(".vxTopReel");
      if(isReel){
        if(!top){ top=document.createElement("div"); top.className="vxTopReel"; top.style.cssText="position:absolute!important;top:6px!important;right:6px!important;z-index:999!important;pointer-events:none!important;display:flex!important;background:transparent!important"; c.el.appendChild(top); }
        top.style.display="flex";
        top.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M3 8h18M8 3l3 5M13 3l3 5"/><polygon points="10 10.5 15.5 13.5 10 16.5 10 10.5" fill="#fff" stroke="none"/></svg>';
      } else if(top){ top.remove(); }
      var box=c.el.querySelector(".vxThumbViews");
      if(!box){ box=document.createElement("div"); box.className="vxThumbViews"; box.style.cssText="position:absolute!important;left:6px!important;bottom:6px!important;z-index:999!important;color:#fff!important;font-size:12px!important;font-weight:700!important;text-shadow:0 1px 4px rgba(0,0,0,.9)!important;pointer-events:none!important;display:flex!important;gap:4px!important;align-items:center!important;background:transparent!important;border:none!important;padding:0!important"; c.el.appendChild(box); }
      var count=vm[c.id]?vm[c.id].size:0;
      box.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg><span>'+vxFmt(count)+'</span>';
    });
    if(qId){ var total=vm[qId]?vm[qId].size:0; var t=document.getElementById("totalViews"); if(t)t.innerText=vxFmt(total); var r=document.getElementById("realViews"); if(r)r.innerText=vxFmt(total); }
  }catch(e){console.warn("PIXORO PAINT ERROR:",e.message);}
};
window.pxGetViewStats=async function(id){ var s=vxClient(); var rows=[]; id=vxClean(id); if(!s||!id)return{rows:[],viewers:0,totalPlays:0}; try{ var q=await s.from("reel_views").select("*").eq("post_id",id); if(q.error)throw q.error; rows=q.data||[]; }catch(e){} var set=new Set(); rows.forEach(function(x){var k=x.user_id||x.viewer_key; if(k)set.add(String(k));}); return{rows:rows,viewers:set.size,totalPlays:set.size}; };
window.pixoroInsights=async function(){
  var id=vxClean(window._CUR||""); if(!id)return; var r=null; document.querySelectorAll(".reel[data-id]").forEach(function(el){if(!r&&vxClean(el.dataset.id)===id)r=el;}); if(!r)return;
  var st=await window.pxGetViewStats(id); var total=st.totalPlays;
  function g(sel){var e=r.querySelector(sel);return e?parseInt((e.textContent||"0").replace(/[^0-9]/g,""))||0:0;}
  var likes=g("[data-like-count]"),comments=g("[data-comment-count]"),shares=g("[data-share-count]"),saves=g("[data-save-count]");
  function rate(n){return total?(Math.min(100,n/total*100).toFixed(1)+"%"):"0%";}
  var old=document.getElementById("pixoroViewInsights"); if(old)old.remove();
  var d=document.createElement("div"); d.id="pixoroViewInsights"; d.className="sheet open"; d.style.display="flex";
  d.innerHTML='<div class="sheetBox" onclick="event.stopPropagation()"><div class="sheetHandle"></div><div class="pixHead"><b>Reel insights</b><p>PIXORO real views</p></div><div style="padding:6px 20px 24px"><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px"><div style="background:#1a1a1a;border-radius:16px;padding:14px;color:#fff"><div style="color:#888;font-size:12px">Views</div><b style="font-size:20px">'+vxFmt(total)+'</b></div><div style="background:#1a1a1a;border-radius:16px;padding:14px;color:#fff"><div style="color:#888;font-size:12px">Likes</div><b style="font-size:20px">'+vxFmt(likes)+'</b></div></div><div style="color:#fff;font-weight:800;margin:14px 0 8px">Engagement</div><div style="display:flex;justify-content:space-between;color:#fff;font-size:13px;margin:8px 0"><span>Like rate</span><b>'+rate(likes)+'</b></div><div style="display:flex;justify-content:space-between;color:#fff;font-size:13px;margin:8px 0"><span>Comment rate</span><b>'+rate(comments)+'</b></div><div style="display:flex;justify-content:space-between;color:#fff;font-size:13px;margin:8px 0"><span>Share rate</span><b>'+rate(shares)+'</b></div><div style="display:flex;justify-content:space-between;color:#fff;font-size:13px;margin:8px 0"><span>Save rate</span><b>'+rate(saves)+'</b></div></div></div>';
  d.onclick=function(){d.remove();}; document.body.appendChild(d);
};
var vxSeen=new WeakSet();
var vxObs=new IntersectionObserver(function(entries){ entries.forEach(function(entry){ var id=vxClean(entry.target.dataset.id||""); if(!entry.isIntersecting){ if(id&&vxTimers[id]){clearTimeout(vxTimers[id]);delete vxTimers[id];} return; } vxLog(entry.target); }); },{threshold:0.6});
var vxPaintT=null;
function vxWatch(){ vxInject(); document.querySelectorAll(".reel[data-id]").forEach(function(rl){if(vxSeen.has(rl))return;vxSeen.add(rl);vxObs.observe(rl);}); clearTimeout(vxPaintT); vxPaintT=setTimeout(function(){if(window.pxPaintViews)window.pxPaintViews();},500); }
var vxChannel=null;
function vxLive(){ var s=vxClient(); if(!s||vxChannel)return; try{ vxChannel=s.channel("vx-live-views-v1301").on("postgres_changes",{event:"INSERT",schema:"public",table:"reel_views"},function(){if(window.pxPaintViews)window.pxPaintViews();}).subscribe(); }catch(e){} }
function vxStart(){
  if(!document.body||window.__PIXORO_VIEWS_V1301)return; window.__PIXORO_VIEWS_V1301=true;
  new MutationObserver(function(){vxWatch();}).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('click',function(e){ let el=e.target.closest('[data-owner],[data-user-id]'); if(!el)return; let owner=el.dataset.owner||el.dataset.userId; let reel=el.closest('.reel'); if(!reel||!owner)return; let s=vxClient(); if(!s)return; vxMyId(s).then(my=>{ if(!my||String(my)===String(owner))return; s.from('profile_visits').upsert({post_id:vxClean(reel.dataset.id),user_id:my,owner_id:owner},{onConflict:"post_id,user_id,owner_id",ignoreDuplicates:true}); }); });
  vxWatch(); vxLive(); setInterval(vxWatch,5000); setInterval(function(){if(window.pxPaintViews)window.pxPaintViews();},10000);
}
if(document.body)vxStart(); else document.addEventListener("DOMContentLoaded",vxStart,{once:true});
})();
