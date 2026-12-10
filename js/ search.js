// ===== PIXORO SEARCH - v1308 THAN I FILE - CORRECT ADD da =====
(function(){
  // ✅ CORRECT ADD - Idhu Illana Crash Aagum da - PIXORO Undefined na Kooda Work Aaganum da
  window.PIXORO = window.PIXORO || {};
  var S = window.PIXORO.search = window.PIXORO.search || {};
  S.dbg = function(m){ var el=document.getElementById("searchDebug"); if(el) el.textContent=m; };
  S.getSupa = function(){
    try{ if(typeof window.pixoroGetSupa==="function"){ var b=window.pixoroGetSupa(); if(b&&b.from) return b; } }catch(e){}
    try{ if(window.PIXORO && typeof window.PIXORO.getSupa==="function"){ var a=window.PIXORO.getSupa(); if(a&&a.from) return a; } }catch(e){}
    try{ if(typeof window.getSupa==="function"){ var c=window.getSupa(); if(c&&c.from) return c; } }catch(e){}
    if(window.supa && window.supa.from) return window.supa;
    if(window.__pixoroSupa && window.__pixoroSupa.from) return window.__pixoroSupa;
    return null;
  };
  S.clean = function(v){ if(!v) return ""; v=String(v).trim().replace(/^@+/,""); if(v.indexOf("@")>-1){ var p=v.split("@"); v=p[p.length-1]; } return v.replace(/[^a-zA-Z0-9_.]/g,"").toLowerCase(); };
  S.media = function(v){ if(!v) return ""; v=String(v).trim(); if(!v) return ""; if(v.indexOf("http")==0||v.indexOf("blob:")==0||v.indexOf("data:")==0) return v; var base=(window.PIXORO&&window.PIXORO.SUPA_URL)?window.PIXORO.SUPA_URL:"https://yecpltndhlzfjplzhcpm.supabase.co"; return base.replace(/\/$/,"")+"/storage/v1/object/public/"+v.replace(/^\//,""); };
  S.gridEl = function(){ return document.getElementById("grid"); };
  S.msg = function(m){ var p=document.createElement("p"); p.textContent=m; p.style.padding="35px 20px"; p.style.color="#999"; p.style.textAlign="center"; p.style.gridColumn="1 / -1"; return p; };
  S.best = function(post){ var raw=S.media(post.media_url||post.video_url||post.image_url||""); var c=raw.toLowerCase().split("?")[0]; return {url:raw,isVid:c.indexOf(".mp4")>-1||c.indexOf(".mov")>-1||c.indexOf(".webm")>-1}; };
  S.loadTrending = async function(){
    var grid=S.gridEl(); if(!grid) return;
    S.dbg("Supabase theduren... ⏳ v1308 THAN I");
    grid.style.display="grid"; grid.textContent=""; grid.appendChild(S.msg("Loading posts... ⏳"));
    var supa=S.getSupa();
    for(var i=0;i<15&&!supa;i++){ await new Promise(function(r){ setTimeout(r,200); }); supa=S.getSupa(); }
    if(!supa){ S.dbg("Supabase connect aagala."); grid.textContent=""; grid.appendChild(S.msg("Supabase connection illa. Retry pannunga.")); return; }
    var all=[];
    try{ var pr=await supa.from("posts").select("*").order("created_at",{ascending:false}).limit(20); if(!pr.error&&pr.data) all=all.concat(pr.data); }catch(e){}
    try{ var rr=await supa.from("reels").select("*").order("created_at",{ascending:false}).limit(20); if(!rr.error&&rr.data) all=all.concat(rr.data); }catch(e){}
    var seen={}; var ded=[];
    for(var j=0;j<all.length;j++){ var post=all[j]; if(!post||post.is_archived===true) continue; var m=S.best(post); if(!m.url) continue; var k=m.url.split("?")[0].toLowerCase(); if(seen[k]) continue; seen[k]=true; ded.push(post); }
    grid.textContent="";
    if(!ded.length){ S.dbg("Supabase OK ✅ Aana posts illa."); grid.appendChild(S.msg("Innum posts illa 📸")); return; }
    S.dbg("Search grid ready ✅ v1308 THAN I - Work Aagudhu da");
    ded.forEach(function(post){ var m=S.best(post); var item=document.createElement("div"); item.className="gridItem"; item.addEventListener("click",function(){ var id=encodeURIComponent(String(post.id||"")); if(m.isVid) location.href="reels.html?id="+id; else location.href="index.html?id="+id; }); if(m.isVid){ var v=document.createElement("video"); v.src=m.url; v.muted=true; v.playsInline=true; v.preload="metadata"; var play=document.createElement("span"); play.className="play"; play.textContent="▶"; item.appendChild(v); item.appendChild(play); } else { var img=document.createElement("img"); img.src=m.url; img.loading="lazy"; item.appendChild(img); } grid.appendChild(item); });
  };
  S.doSearch = function(){
    clearTimeout(S.timer);
    S.timer=setTimeout(async function(){
      var input=document.getElementById("searchInput"); if(!input) return;
      var q=input.value.trim(); var trend=document.getElementById("trendingWrap"); var box=document.getElementById("results");
      if(!q){ if(box) box.textContent=""; if(trend) trend.style.display="block"; S.loadTrending(); return; }
      if(trend) trend.style.display="none"; if(!box) return; box.textContent="";
      var supa=S.getSupa(); if(!supa){ box.appendChild(S.msg("Supabase connect aagala.")); return; }
      var cq=S.clean(q); S.dbg("Searching for: "+cq+" ... ⏳");
      var profiles=[];
      try{ var r1=await supa.from("profiles").select("*").ilike("username","%"+cq+"%").limit(20); if(!r1.error&&r1.data) profiles=r1.data; }catch(e){}
      if(!profiles.length){ try{ var r2=await supa.from("profiles").select("*").ilike("display_name","%"+cq+"%").limit(20); if(!r2.error&&r2.data) profiles=r2.data; }catch(e){} }
      if(!profiles.length){ try{ var r3=await supa.from("profiles").select("*").ilike("full_name","%"+cq+"%").limit(20); if(!r3.error&&r3.data) profiles=r3.data; }catch(e){} }
      if(!profiles.length){ S.dbg("No users found for: "+cq); box.appendChild(S.msg("No users found. Vera username try pannunga.")); return; }
      S.dbg("Found "+profiles.length+" users ✅ v1308");
      profiles.forEach(function(profile){
        var raw=profile.username||profile.display_name||profile.full_name||profile.name||profile.email||"";
        var uname=S.clean(raw); if(!uname) return;
        var row=document.createElement("div"); row.className="userRow"; row.addEventListener("click",function(){ location.href="profile.html?user="+encodeURIComponent(uname)+"&v=1308"; });
        var av=document.createElement("div"); av.className="uAva"; var photo=S.media(profile.avatar_url||profile.profile_pic||profile.photo_url||profile.avatar||"");
        if(photo){ var im=document.createElement("img"); im.src=photo; av.appendChild(im); } else { var lt=document.createElement("div"); lt.className="avaL"; lt.textContent=uname.charAt(0).toUpperCase(); av.appendChild(lt); }
        var dt=document.createElement("div"); dt.style.flex="1"; dt.style.minWidth="0"; var nm=document.createElement("b"); nm.textContent="@"+uname; var bio=document.createElement("div"); bio.style.cssText="font-size:12px;color:#888;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"; bio.textContent=profile.bio||profile.display_name||""; dt.appendChild(nm); dt.appendChild(bio);
        var btn=document.createElement("button"); btn.type="button"; btn.className="followBtnSearch"; btn.textContent="Follow";
        btn.addEventListener("click",function(e){ e.stopPropagation(); var t=window.pixoroToggleFollow||(window.PIXORO&&window.PIXORO.toggleFollow); if(typeof t==="function"){ try{ t(uname,btn); }catch(err){} } });
        row.appendChild(av); row.appendChild(dt); row.appendChild(btn); box.appendChild(row);
      });
    },250);
  };
  window.doSearch=S.doSearch; window.pixoroLoadExplore=S.loadTrending;
  S.dbg("Search.js loaded ✅ v1308 THAN I");
  S.loadTrending();
})();
