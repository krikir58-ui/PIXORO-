// ===== PIXORO STORY-VIEWERS.JS - v1216 - YAAR PAATHANGA FILE MATTUM da =====
// ✅ Thani File da - story.js la Illa da - viewer.js la Illa da
// ✅ Viewer la 👁 Thotta - Idhu Open Aagum da
// ✅ Yaar Paathanga nu List Varum da - @ Illa da - Name Mattum da

async function pixoroSaveStoryView(storyId, ownerId){
  try{
    let s = window.getSupa ? window.getSupa() : window.supa;
    if(!s) return;
    let {data:{session}} = await s.auth.getSession(); if(!session) return;
    let me = window.ME_RAW || localStorage.getItem('pixoro_username') || session.user.email.split('@')[0];
    me = String(me).replace(/^@+/,'').toLowerCase();
    await s.from('story_views').insert({story_id: storyId, viewer_id: session.user.id, viewer_name: me});
  }catch(e){}
}

async function pixoroOpenStoryViewers(storyId){
  if(!storyId){
    let st = window.pixoroGetCurrentStory ? window.pixoroGetCurrentStory() : null;
    if(st) storyId = st.id;
  }
  if(!storyId) return;

  let old = document.getElementById('pixoroStoryViewersSheet'); if(old) old.remove();
  let div = document.createElement('div'); div.id = 'pixoroStoryViewersSheet';
  div.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:100000;background:#111;border-radius:20px 20px 0 0;padding:16px;padding-bottom:26px;color:#fff;max-height:60vh;overflow:auto';

  div.innerHTML = '<div style="width:40px;height:4px;background:#444;border-radius:99px;margin:0 auto 12px"></div>'
    + '<div style="display:flex;justify-content:space-between;align-items:center"><b>Viewers</b><button id="pixoroViewersClose" style="width:30px;height:30px;border-radius:50%;border:0;background:#333;color:#fff">×</button></div>'
    + '<div id="pixoroViewersList" style="margin-top:12px;font-size:13px;color:#aaa">Loading...</div>';

  document.body.appendChild(div);
  document.getElementById('pixoroViewersClose').onclick = ()=>div.remove();

  try{
    let s = window.getSupa ? window.getSupa() : window.supa;
    let {data} = await s.from('story_views').select('*').eq('story_id', storyId).order('created_at',{ascending:false}).limit(50);
    let list = data || [];
    let box = document.getElementById('pixoroViewersList');
    if(!list.length){
      box.innerHTML = 'Innum Yaarum Paakkala da - Paatha Udane Inga Varum da';
    } else {
      box.innerHTML = list.map(v=>{
        let n = String(v.viewer_name || 'user').replace(/^@+/,'').toLowerCase();
        return '<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #222"><span style="width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:#FF2DCC;font-weight:900;color:#fff">'+n.charAt(0).toUpperCase()+'</span><span style="color:#fff;font-weight:700">'+n+'</span></div>';
      }).join('');
    }
  }catch(e){
    let box = document.getElementById('pixoroViewersList');
    if(box) box.innerHTML = 'Viewers Load Aagala da - Supabase la story_views Table Venum da';
  }
}

window.pixoroOpenStoryViewers = pixoroOpenStoryViewers;
window.pixoroSaveStoryView = pixoroSaveStoryView;
