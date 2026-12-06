// ===== PIXORO STORY-VIEWERS.JS - v1222 - YAAR PAATHANGA FILE MATTUM da =====
// ✅ Un v1216 Code Dhaan da - Viewers Bug Mattum Fix da
// ✅ Thani File da - story.js la Illa da - viewer.js la Illa da
// ✅ Viewer la 👁 Thotta - Idhu Open Aagum da
// ✅ Yaar Paathanga nu List Varum da - @ Illa da - Name Mattum da - PFP oda Varum da
// ✅ v1222 FIX - onclick Illa da - addEventListener Dhaan da - Real Work Aagum da
// ✅ v1222 FIX - Flow: Eye -> Viewers List -> Edit Story Button -> Caption Maathu -> Save -> Story la Maarum da
// ✅ v1222 FIX - Duplicate Save Illa da - upsert Dhaan da - Orey Aalu 100 Vaati Paathaalum 1 Dhaan da

async function pixoroSaveStoryView(storyId, ownerId){
  try{
    let s = window.getSupa ? window.getSupa() : window.supa;
    if(!s || !storyId) return;
    let {data:{session}} = await s.auth.getSession(); if(!session) return;
    // ✅ Own Story ya Paatha - View Save Panna Koodaadhu da - Count Yerra Koodaadhu da
    if(ownerId && String(ownerId) === String(session.user.id)) return;
    let me = window.ME_RAW || localStorage.getItem('pixoro_username') || session.user.email.split('@')[0];
    me = String(me).replace(/^@+/,'').toLowerCase();
    // ✅ Profile la Irundhu Real Name Edukku da - viewer_name Illana Profile Name Varum da
    try{
      let {data:prof} = await s.from('profiles').select('username').eq('id', session.user.id).single();
      if(prof && prof.username) me = String(prof.username).replace(/^@+/,'').toLowerCase();
    }catch(e){}
    // ✅ v1222 FIX - insert Illa da - upsert Dhaan da - Duplicate Error Varaadhu da
    let {error} = await s.from('story_views').upsert({story_id: storyId, viewer_id: session.user.id, viewer_name: me},{onConflict:'story_id,viewer_id'});
    if(error) throw error;
  }catch(e){}
}

async function pixoroOpenStoryViewers(storyId){
  if(!storyId){
    let st = window.pixoroGetCurrentStory ? window.pixoroGetCurrentStory() : null;
    if(st) storyId = st.id;
  }
  if(!storyId) return;

  let old = document.getElementById('pixoroStoryViewersSheet'); if(old) old.remove();
  let oldBg = document.getElementById('pixoroStoryViewersBg'); if(oldBg) oldBg.remove();
  let st = window.pixoroGetCurrentStory ? window.pixoroGetCurrentStory() : null;

  // ✅ Backdrop da - Veliya Thotta Close Aagum da
  let bg = document.createElement('div'); bg.id = 'pixoroStoryViewersBg';
  bg.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.55);backdrop-filter:blur(2px)';
  bg.addEventListener('click', ()=>{ closeViewers(); });
  document.body.appendChild(bg);

  let div = document.createElement('div'); div.id = 'pixoroStoryViewersSheet';
  div.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:100001;background:#111;border-radius:20px 20px 0 0;padding:16px;padding-bottom:26px;color:#fff;max-height:70vh;overflow:auto;max-width:420px;margin:0 auto;touch-action:none';

  div.innerHTML = '<div style="width:40px;height:4px;background:#444;border-radius:99px;margin:0 auto 12px"></div>'
    // ✅ Mela - Viewers + Edit Story - Ne Sonna Flow da
    + '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div><b style="font-size:16px">Viewers</b><div id="pixoroViewersCount" style="font-size:11px;color:#888;margin-top:2px">Loading...</div></div><div style="display:flex;gap:8px;align-items:center"><button id="pixoroViewersEditBtn" style="padding:9px 14px;border-radius:99px;border:0;background:#fff;color:#000;font-weight:900;font-size:13px;cursor:pointer">Edit Story</button><button id="pixoroViewersClose" style="width:30px;height:30px;border-radius:50%;border:0;background:#333;color:#fff;cursor:pointer">×</button></div></div>'
    + '<div id="pixoroViewersList" style="margin-top:12px;font-size:13px;color:#aaa">Loading...</div>';

  document.body.appendChild(div);

  let closeViewers = ()=>{ div.remove(); let b=document.getElementById('pixoroStoryViewersBg'); if(b) b.remove(); };
  document.getElementById('pixoroViewersClose').addEventListener('click', closeViewers);

  // ✅ Viewers la Irundhu Edit ku Poga Mudiyum da - Ne Sonna Flow da
  // ✅ Eye -> Viewers -> Edit -> Caption Maathu -> Save -> Story la Maarum -> Home la Add Aagum da
  document.getElementById('pixoroViewersEditBtn').addEventListener('click', ()=>{
    closeViewers();
    if(st && typeof pixoroOpenStoryEdit === 'function') pixoroOpenStoryEdit(st);
    else if(typeof pixoroToast === 'function') pixoroToast('Edit - Soon da');
  });

  try{
    let s = window.getSupa ? window.getSupa() : window.supa;
    let {data} = await s.from('story_views').select('*').eq('story_id', storyId).order('created_at',{ascending:false}).limit(50);
    let list = data || [];
    let box = document.getElementById('pixoroViewersList');
    let countEl = document.getElementById('pixoroViewersCount');
    if(countEl) countEl.textContent = list.length ? list.length + ' Viewed' : 'No Views Yet';
    if(!list.length){
      box.innerHTML = 'Innum Yaarum Paakkala da - Paatha Udane Inga Varum da';
    } else {
      // ✅ List ah innerHTML String la Illa da - DOM la Create Pannuren da - Click Work Aagum da
      box.innerHTML = '';
      for(let v of list){
        let n = String(v.viewer_name || 'user').replace(/^@+/,'').toLowerCase();
        let pfp = '';
        // ✅ viewer_name Illana / PFP Venum na - Profile la Irundhu Edukku da
        try{
          if(v.viewer_id){
            let {data:prof} = await s.from('profiles').select('username,avatar_url').eq('id', v.viewer_id).single();
            if(prof){
              if(prof.username) n = String(prof.username).replace(/^@+/,'').toLowerCase();
              if(prof.avatar_url) pfp = prof.avatar_url;
            }
          }
        }catch(e){}
        let row = document.createElement('div');
        row.style.cssText = 'display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #222;cursor:pointer';
        let pfpHtml = pfp
          ? '<img src="'+String(pfp).replace(/"/g,'')+'" style="width:100%;height:100%;object-fit:cover">'
          : '<span style="display:grid;place-items:center;width:100%;height:100%;background:#FF2DCC;font-weight:900;color:#fff">'+n.charAt(0).toUpperCase()+'</span>';
        row.innerHTML = '<span style="width:32px;height:32px;border-radius:50%;overflow:hidden;flex-shrink:0;background:#222">'+pfpHtml+'</span><span style="color:#fff;font-weight:700;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+String(n).replace(/</g,'&lt;')+'</span><span style="color:#888;font-size:11px;flex-shrink:0">Viewed</span>';
        // ✅ Viewer ID Thotta - Avanga Profile ku Poga Mudiyum da - ID Panni Maathikira Flow da
        row.addEventListener('click', ()=>{
          closeViewers();
          if(typeof pixoroCloseStoryViewer === 'function') pixoroCloseStoryViewer();
          if(v.viewer_id) location.href = './profile.html?v=1222&u=' + encodeURIComponent(v.viewer_id);
        });
        box.appendChild(row);
      }
    }
  }catch(e){
    let box = document.getElementById('pixoroViewersList');
    if(box) box.innerHTML = 'Viewers Load Aagala da - Supabase la story_views Table Venum da';
    let countEl = document.getElementById('pixoroViewersCount');
    if(countEl) countEl.textContent = 'No Views Yet';
  }
}

window.pixoroOpenStoryViewers = pixoroOpenStoryViewers;
window.pixoroSaveStoryView = pixoroSaveStoryView;
