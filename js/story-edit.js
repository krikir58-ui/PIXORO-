// ===== PIXORO STORY-EDIT.JS - v1219 - STORY ULLA EDIT PANNURA FILE MATTUM da =====
// ✅ Thani File da - story.js la Illa da - viewer.js la Illa da
// ✅ Viewer la ✎ Thotta - Idhu Open Aagum da - Viewer Close Aagaadhu da
// ✅ Caption Maathalam + Delete Pannalam da - Own Story ku Mattum da
// ✅ v1219 FIX - Backdrop + Caption " Fix da

async function pixoroOpenStoryEdit(st){
  if(!st) st = window.pixoroGetCurrentStory ? window.pixoroGetCurrentStory() : null;
  if(!st) return;

  let old = document.getElementById('pixoroStoryEditSheet'); if(old) old.remove();
  let oldBg = document.getElementById('pixoroStoryEditBg'); if(oldBg) oldBg.remove();

  // ✅ Backdrop da - Veliya Thotta Close Aagum da
  let bg = document.createElement('div'); bg.id = 'pixoroStoryEditBg';
  bg.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.55)';
  bg.onclick = ()=>{ bg.remove(); let d=document.getElementById('pixoroStoryEditSheet'); if(d) d.remove(); };
  document.body.appendChild(bg);

  let div = document.createElement('div'); div.id = 'pixoroStoryEditSheet';
  div.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:100000;background:#111;border-radius:20px 20px 0 0;padding:16px;padding-bottom:26px;color:#fff;max-width:420px;margin:0 auto';

  // ✅ Caption la " / < Irundha Break Aagaadhu da - Escape Panniten da
  let safeCap = String(st.caption || '').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

  div.innerHTML = '<div style="width:40px;height:4px;background:#444;border-radius:99px;margin:0 auto 12px"></div>'
    + '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:16px">Edit Story</b><button id="pixoroEditClose" style="width:30px;height:30px;border-radius:50%;border:0;background:#333;color:#fff;font-size:16px">×</button></div>'
    + '<div style="font-size:12px;color:#888;margin:12px 0 6px">Caption</div>'
    + '<input id="pixoroEditCap" value="'+safeCap+'" placeholder="Caption..." style="width:100%;padding:12px;border-radius:12px;border:1px solid #333;background:#000;color:#fff;outline:none;font-size:14px;box-sizing:border-box">'
    + '<button id="pixoroEditSave" style="width:100%;padding:12px;border-radius:12px;border:0;background:#fff;color:#000;font-weight:900;margin-top:12px">Save Changes</button>'
    + '<button id="pixoroEditDelete" style="width:100%;padding:12px;border-radius:12px;border:1px solid #FF3040;background:transparent;color:#FF3040;font-weight:900;margin-top:8px;display:flex;gap:8px;align-items:center;justify-content:center"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg> Delete Story</button>';

  document.body.appendChild(div);

  let closeEdit = ()=>{ div.remove(); let b=document.getElementById('pixoroStoryEditBg'); if(b) b.remove(); };
  document.getElementById('pixoroEditClose').onclick = closeEdit;

  document.getElementById('pixoroEditSave').onclick = async ()=>{
    try{
      let s = window.getSupa ? window.getSupa() : window.supa;
      let cap = document.getElementById('pixoroEditCap').value;
      let {error} = await s.from('stories').update({caption: cap}).eq('id', st.id);
      if(error) throw error;
      closeEdit();
      if(typeof pixoroCloseStoryViewer === 'function') pixoroCloseStoryViewer();
      if(typeof loadStories === 'function') loadStories();
    }catch(e){}
  };

  document.getElementById('pixoroEditDelete').onclick = async ()=>{
    try{
      let s = window.getSupa ? window.getSupa() : window.supa;
      let {error} = await s.from('stories').delete().eq('id', st.id);
      if(error) throw error;
      closeEdit();
      if(typeof pixoroCloseStoryViewer === 'function') pixoroCloseStoryViewer();
      if(typeof loadStories === 'function') loadStories();
    }catch(e){}
  };
}

window.pixoroOpenStoryEdit = pixoroOpenStoryEdit;
