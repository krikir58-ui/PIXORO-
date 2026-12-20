
/* =====================================================
   PIXORO REAL VIEWS SYSTEM v1300
   Supabase + Reels + Posts + Insights
   One account = One view per reel
===================================================== */

(function(){
"use strict";

/* ===============================
   1. SUPABASE CLIENT
================================ */

function vxClient(){
  try{
    var clients = [
      window.pixoroGetSupa,
      window.getSupa
    ];

    for(var i=0;i<clients.length;i++){
      if(typeof clients[i] === "function"){
        var s = clients[i]();
        if(s && s.from) return s;
      }
    }

    if(window.supa && window.supa.from)
      return window.supa;

    if(window.supabaseClient && window.supabaseClient.from)
      return window.supabaseClient;

    if(window.__pixoroSupa && window.__pixoroSupa.from)
      return window.__pixoroSupa;

  }catch(e){
    console.warn("PIXORO SUPABASE:",e);
  }

  return null;
}

/* ===============================
   2. CLEAN REEL ID
================================ */

function vxClean(id){
  return String(id || "")
    .replace(/^reel-/,"")
    .trim();
}

/* ===============================
   3. CURRENT USER ID
================================ */

function vxUid(){
  try{
    var id =
      localStorage.getItem("pixoro_active_id") ||
      localStorage.getItem("pixoro_my_id") ||
      localStorage.getItem("pixoro_user_id") ||
      window.ME_ID ||
      "";

    if(id) return String(id);

  }catch(e){}

  return window.ME_ID
    ? String(window.ME_ID)
    : null;
}

async function vxMyId(s){

  var my = vxUid();

  if(my) return my;

  try{
    var result = await s.auth.getUser();

    if(result.data && result.data.user){
      return String(result.data.user.id);
    }

  }catch(e){}

  /* Stable guest identity */

  try{
    var guest = localStorage.getItem(
      "pixoro_guest_id"
    );

    if(!guest){
      guest = "guest_" +
        Math.random().toString(36).slice(2,12);

      localStorage.setItem(
        "pixoro_guest_id",
        guest
      );
    }

    return guest;

  }catch(e){
    return null;
  }
}

/* ===============================
   4. NUMBER FORMAT
================================ */

function vxFmt(n){
  return (Number(n)||0).toLocaleString("en-IN");
}

window._vxReel = null;
window._vxLikeId = "";

/* ===============================
   5. SAVE REAL VIEW
================================ */

async function vxLogId(rawId){

  var id = vxClean(rawId);

  if(!id) return;

  var s = vxClient();

  if(!s) return;

  var my = await vxMyId(s);

  if(!my) return;

  try{

    /*
      UNIQUE INDEX:
      reel_views_post_user_unique

      Same user + same reel = one row
    */

    var result = await s
      .from("reel_views")
      .upsert({
        post_id: id,
        user_id: my,
        viewer_key: my,
        is_skip: false
      },{
        onConflict: "post_id,user_id",
        ignoreDuplicates: true
      });

    if(result.error){
      console.warn(
        "PIXORO VIEW ERROR:",
        result.error.message
      );
      return;
    }

    if(window.pxPaintViews){
      window.pxPaintViews();
    }

  }catch(e){

    console.warn("PIXORO VIEW:",e);

  }
}

/* ===============================
   6. LOG REEL VIEW
================================ */

async function vxLog(reel){

  if(!reel) return;

  window._vxReel = reel;

  var id =
    reel.dataset.id ||
    reel.dataset.vxId;

  await vxLogId(id);
}

window.pxLogView = vxLog;

/* ===============================
   7. OWNER INSIGHTS BUTTON
================================ */

function vxInject(){

  var my = vxUid();

  document.querySelectorAll(
    ".reel[data-id]"
  ).forEach(function(rl){

    var row = rl.querySelector(".btm > div");

    if(!row) return;

    var owner =
      rl.dataset.owner ||
      rl.dataset.userId ||
      "";

    if(
      my &&
      owner &&
      String(owner) === String(my) &&
      !rl.querySelector(".btmInsightsBtn")
    ){

      var b = document.createElement("button");

      b.className = "btmSideBtn btmInsightsBtn";

      b.innerHTML =
        '<svg viewBox="0 0 24 24" '+
        'width="22" height="22" fill="none" '+
        'stroke="currentColor" stroke-width="2">'+
        '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>'+
        '</svg>Insights';

      b.onclick = function(e){

        e.stopPropagation();

        window._CUR = vxClean(
          rl.dataset.id
        );

        if(window.pixoroInsights){
          window.pixoroInsights();
        }

      };

      row.appendChild(b);

    }

  });

}

/* ===============================
   8. PAINT VIEW COUNTS
================================ */

window.pxPaintViews = async function(){

  var cards = [];

  document.querySelectorAll(
    ".reel[data-id]"
  ).forEach(function(c){

    var id = vxClean(c.dataset.id);

    if(id){
      cards.push({
        el:c,
        id:id
      });
    }

  });

  document.querySelectorAll(
    ".gridItem,.post-card,[data-vx-id]"
  ).forEach(function(c){

    var id = vxClean(
      c.dataset.postId ||
      c.dataset.vxId ||
      c.dataset.id ||
      ""
    );

    if(
      id &&
      !cards.some(function(x){
        return x.el === c;
      })
    ){

      cards.push({
        el:c,
        id:id
      });

    }

  });

  var s = vxClient();

  if(!s) return;

  var ids = [];

  cards.forEach(function(c){

    if(ids.indexOf(c.id) === -1){
      ids.push(c.id);
    }

  });

  var params = new URLSearchParams(
    location.search
  );

  var qId = vxClean(
    params.get("id") ||
    params.get("post_id") ||
    window._CUR ||
    ""
  );

  if(qId && ids.indexOf(qId) === -1){
    ids.push(qId);
  }

  if(!ids.length) return;

  try{

    var result = await s
      .from("reel_views")
      .select("post_id,user_id,viewer_key")
      .in("post_id",ids);

    if(result.error) throw result.error;

    var vm = {};

    (result.data || []).forEach(function(x){

      var key = x.user_id || x.viewer_key;

      if(!key) return;

      var post = String(x.post_id);

      if(!vm[post]){
        vm[post] = new Set();
      }

      vm[post].add(String(key));

    });

    cards.forEach(function(c){

      var box = c.el.querySelector(
        ".vxThumbViews"
      );

      if(!box){

        if(
          getComputedStyle(c.el).position === "static"
        ){
          c.el.style.position = "relative";
        }

        box = document.createElement("div");

        box.className = "vxThumbViews";

        box.style.cssText =
          "position:absolute!important;"+
          "left:6px!important;"+
          "bottom:6px!important;"+
          "z-index:999!important;"+
          "color:#fff!important;"+
          "font-size:11px!important;"+
          "font-weight:600!important;"+
          "text-shadow:0 1px 3px rgba(0,0,0,.7)!important;"+
          "pointer-events:none!important;"+
          "display:flex!important;"+
          "gap:3px!important;"+
          "align-items:center!important;";

        c.el.appendChild(box);

      }

      var count = vm[c.id]
        ? vm[c.id].size
        : 0;

      box.innerHTML =
        '<svg width="12" height="12" '+
        'viewBox="0 0 24 24" fill="none" '+
        'stroke="#fff" stroke-width="1.6">'+
        '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/>'+
        '<circle cx="12" cy="12" r="3"/>'+
        '</svg>'+
        '<span>'+vxFmt(count)+'</span>';

    });

    /* Single post page */

    if(qId){

      var total = vm[qId]
        ? vm[qId].size
        : 0;

      var t = document.getElementById(
        "totalViews"
      );

      if(t) t.innerText = vxFmt(total);

      var r = document.getElementById(
        "realViews"
      );

      if(r) r.innerText = vxFmt(total);

    }

  }catch(e){

    console.warn(
      "PIXORO PAINT ERROR:",
      e.message
    );

  }

};

/* ===============================
   9. GET VIEW STATS
================================ */

window.pxGetViewStats = async function(id){

  var s = vxClient();

  var rows = [];

  id = vxClean(id);

  if(!s || !id){

    return {
      rows:[],
      viewers:0,
      totalPlays:0
    };

  }

  try{

    var q = await s
      .from("reel_views")
      .select(
        "post_id,user_id,viewer_key,created_at"
      )
      .eq("post_id",id);

    if(q.error) throw q.error;

    rows = q.data || [];

  }catch(e){

    console.warn(
      "PIXORO STATS:",
      e.message
    );

  }

  var set = new Set();

  rows.forEach(function(x){

    var key = x.user_id || x.viewer_key;

    if(key){
      set.add(String(key));
    }

  });

  return {
    rows:rows,
    viewers:set.size,
    totalPlays:set.size
  };

};

/* ===============================
   10. REEL INSIGHTS
================================ */

window.pixoroInsights = async function(){

  var id = vxClean(
    window._CUR || ""
  );

  if(!id) return;

  var r = null;

  document.querySelectorAll(
    ".reel[data-id]"
  ).forEach(function(el){

    if(
      !r &&
      vxClean(el.dataset.id) === id
    ){
      r = el;
    }

  });

  if(!r) return;

  var st = await window.pxGetViewStats(id);

  var total = st.totalPlays;

  function g(sel){

    var e = r.querySelector(sel);

    return e
      ? parseInt(
          (e.textContent || "0")
          .replace(/[^0-9]/g,"")
        ) || 0
      : 0;

  }

  var likes = g("[data-like-count]");
  var comments = g("[data-comment-count]");
  var shares = g("[data-share-count]");
  var saves = g("[data-save-count]");

  function rate(n){

    return total
      ? ((n / total * 100).toFixed(1) + "%")
      : "0%";

  }

  var old = document.getElementById(
    "pixoroViewInsights"
  );

  if(old) old.remove();

  var d = document.createElement("div");

  d.id = "pixoroViewInsights";
  d.className = "sheet open";
  d.style.display = "flex";

  d.innerHTML =

    '<div class="sheetBox" '+
    'onclick="event.stopPropagation()">'+

    '<div class="sheetHandle"></div>'+

    '<div class="pixHead">'+
    '<b>Reel insights</b>'+
    '<p>PIXORO real views</p>'+
    '</div>'+

    '<div style="padding:6px 20px 24px">'+

    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px">'+

    '<div style="background:#1a1a1a;border-radius:16px;padding:14px;color:#fff">'+
    '<div style="color:#888;font-size:12px">Views</div>'+
    '<b style="font-size:20px">'+vxFmt(total)+'</b>'+
    '</div>'+

    '<div style="background:#1a1a1a;border-radius:16px;padding:14px;color:#fff">'+
    '<div style="color:#888;font-size:12px">Likes</div>'+
    '<b style="font-size:20px">'+vxFmt(likes)+'</b>'+
    '</div>'+

    '</div>'+

    '<div style="color:#fff;font-weight:800;margin:14px 0 8px">'+
    'Engagement</div>'+

    '<div style="display:flex;justify-content:space-between;color:#fff;font-size:13px;margin:8px 0">'+
    '<span>Like rate</span><b>'+rate(likes)+'</b></div>'+

    '<div style="display:flex;justify-content:space-between;color:#fff;font-size:13px;margin:8px 0">'+
    '<span>Comment rate</span><b>'+rate(comments)+'</b></div>'+

    '<div style="display:flex;justify-content:space-between;color:#fff;font-size:13px;margin:8px 0">'+
    '<span>Share rate</span><b>'+rate(shares)+'</b></div>'+

    '<div style="display:flex;justify-content:space-between;color:#fff;font-size:13px;margin:8px 0">'+
    '<span>Save rate</span><b>'+rate(saves)+'</b></div>'+

    '</div></div>';

  d.onclick = function(){
    d.remove();
  };

  document.body.appendChild(d);

};

/* ===============================
   11. OBSERVER
================================ */

var vxSeen = new WeakSet();

var vxObs = new IntersectionObserver(
  function(entries){

    entries.forEach(function(entry){

      if(!entry.isIntersecting) return;

      vxLog(entry.target);

    });

  },
  {
    threshold:0.6
  }
);

/* ===============================
   12. WATCH REELS
================================ */

var vxPaintT = null;

function vxWatch(){

  vxInject();

  document.querySelectorAll(
    ".reel[data-id]"
  ).forEach(function(rl){

    if(vxSeen.has(rl)) return;

    vxSeen.add(rl);

    vxObs.observe(rl);

  });

  clearTimeout(vxPaintT);

  vxPaintT = setTimeout(function(){

    if(window.pxPaintViews){
      window.pxPaintViews();
    }

  },500);

}

/* ===============================
   13. LIVE UPDATE
================================ */

var vxChannel = null;

function vxLive(){

  var s = vxClient();

  if(!s) return;

  if(vxChannel) return;

  try{

    vxChannel = s
      .channel("vx-live-views-v1300")
      .on(
        "postgres_changes",
        {
          event:"INSERT",
          schema:"public",
          table:"reel_views"
        },
        function(){

          if(window.pxPaintViews){
            window.pxPaintViews();
          }

        }
      )
      .subscribe();

  }catch(e){

    console.warn("PIXORO LIVE:",e);

  }

}

/* ===============================
   14. START SYSTEM
================================ */

function vxStart(){

  if(!document.body) return;

  if(window.__PIXORO_VIEWS_V1300) return;

  window.__PIXORO_VIEWS_V1300 = true;

  new MutationObserver(function(){

    vxWatch();

  }).observe(
    document.body,
    {
      childList:true,
      subtree:true
    }
  );

  vxWatch();

  vxLive();

  setInterval(vxWatch,5000);

  setInterval(function(){

    if(window.pxPaintViews){
      window.pxPaintViews();
    }

  },10000);

}

if(document.body){

  vxStart();

}else{

  document.addEventListener(
    "DOMContentLoaded",
    vxStart,
    {once:true}
  );

}

})();
