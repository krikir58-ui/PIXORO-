// ===== PIXORO STORY-EDIT.JS - v1222 - STORY ULLA EDIT PANNURA FILE MATTUM da =====
// ✅ Un v1219 Code Dhaan da - Edit Bug Mattum Fix da
// ✅ Thani File da - story.js la Illa da - viewer.js la Illa da
// ✅ Viewer la ✎ Thotta - Idhu Open Aagum da - Viewer Close Aagaadhu da - Edit Mattum Close Aagum da
// ✅ Caption Maathalam + Delete Pannalam da - Own Story ku Mattum da
// ✅ v1222 FIX - onclick Illa da - addEventListener Dhaan da - Save Real ah Work Aagum da
// ✅ v1222 FIX - Save Panna - Supabase la Update Aagum da - Story la Udane Maarum da - Feed Flicker Illa da
// ✅ v1222 FIX - Delete ku Confirm Sheet da - Udane Delete Aagaadhu da
// ✅ Caption " / < Irundha Break Aagaadhu da - Escape Panniten da

async function pixoroOpenStoryEdit(st){
  if(!st) st = window.pixoroGetCurrentStory ? window.pixoroGetCurrentStory() : null;
  if(!st) return;

  let old = document.getElementById('pixoroStoryEditSheet'); if(old) old.remove();
  let oldBg = document.getElementById('pixoroStoryEditBg'); if(oldBg) oldBg.remove();

  // ✅ Backdrop da - Veliya Thotta Close Aagum da - Viewer Close Aagaadhu da
  let bg = document.createElement('div'); bg.id = 'pixoroStoryEditBg';
  bg.style.cssText = 'position:fixed;inset:0;z-index:100002;background:rgba(0,0,0,.55);backdrop-filter:blur(2px)';
  bg.addEventListener('click', ()=>{ closeEdit(); });
  document.body.appendChild(bg);

  let div = document.createElement('div'); div.id = 'pixoroStoryEditSheet';
  div.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:100003;background:#111;border-radius:20px 20px 0 0;padding:16px;padding-bottom:26px;color:#fff;max-width:420px;margin:0 auto;touch-action:none';

  // ✅ Caption la " / < / & Irundha Break Aagaadhu da - Escape Panniten da
  let safeCap = String(st.caption || '').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  let media = st.media_url || st.image_url || '';

  div.innerHTML = '<div style="width:40px;height:4px;background:#444;border-radius:99px;margin:0 auto 12px"></div>'
    + '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:16px">Edit Story</b><button id="pixoroEditClose" style="width:30px;height:30px;border-radius:50%;border:0;background:#333;color:#fff;font-size:16px;cursor:pointer">×</button></div>'
    // ✅ Photo Chinna Preview - Enna Story Edit Pannrom nu Theriyanum da
    + (media ? '<div style="margin-top:12px;display:flex;gap:10px;align-items:center"><div style="width:52px;height:52px;border-radius:12px;overflow:hidden;background:#222;flex-shrink:0"><img src="'+String(media).replace(/"/g,'')+'" draggable="false" oncontextmenu="return false" style="width:100%;height:100%;object-fit:cover;-webkit-touch-callout:none"></div><div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Your Story</div><div style="font-size:11px;color:#888">Caption Mattum Maathalam da</div></div></div>' : '')
    + '<div style="font-size:12px;color:#888;margin:12px 0 6px">Caption</div>'
    + '<input id="pixoroEditCap" value="'+safeCap+'" placeholder="Caption..." maxlength="200" style="width:100%;padding:12px;border-radius:12px;border:1px solid #333;background:#000;color:#fff;outline:none;font-size:14px;box-sizing:border-box">'
    + '<div id="pixoroEditCapCount" style="font-size:11px;color:#888;text-align:right;margin-top:4px">'+String(st.caption||'').length+' / 200</div>'
    + '<button id="pixoroEditSave" style="width:100%;padding:12px;border-radius:12px;border:0;background:#fff;color:#000;font-weight:900;margin-top:12px;cursor:pointer">Save Changes</button>'
    + '<button id="pixoroEditDelete" style="width:100%;padding:12px;border-radius:12px;border:1px solid #FF3040;background:transparent;color:#FF3040;font-weight:900;margin-top:8px;display:flex;gap:8px;align-items:center;justify-content:center;cursor:pointer"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg> Delete Story</button>';

  document.body.appendChild(div);

  let closeEdit = ()=>{ div.remove(); let b=document.getElementById('pixoroStoryEditBg'); if(b) b.remove(); };
  // ✅ addEventListener Dhaan da - onclick Illa da
  document.getElementById('pixoroEditClose').addEventListener('click', closeEdit);

  let capInp = document.getElementById('pixoroEditCap');
  let countEl = document.getElementById('pixoroEditCapCount');
  capInp.addEventListener('input', ()=>{ if(countEl) countEl.textContent = capInp.value.length + ' / 200'; });
  setTimeout(()=>{ try{ capInp.focus(); capInp.setSelectionRange(capInp.value.length, capInp.value.length); }catch(e){} }, 120);

  // ✅ SAVE - Real Work da - Supabase la Update Aagum da - Viewer Close Aagaadhu da
  document.getElementById('pixoroEditSave').addEventListener('click', async ()=>{
    let saveBtn = document.getElementById('pixoroEditSave');
    if(!saveBtn || saveBtn.dataset.busy === '1') return;
    saveBtn.dataset.busy = '1';
    let oldTxt = saveBtn.textContent; saveBtn.textContent = 'Saving...'; saveBtn.style.opacity = '0.7';
    try{
      let s = window.getSupa ? window.getSupa() : window.supa;
      let cap = capInp.value.trim();
      if(!s) throw new Error('no-supabase');
      let {error} = await s.from('stories').update({caption: cap}).eq('id', st.id);
      if(error) throw error;

      // ✅ Local um Update da - Refresh Illaama Story la Maarum da
      st.caption = cap;
      try{ if(window.pixoroGetCurrentStory && window.pixoroGetCurrentStory()) window.pixoroGetCurrentStory().caption = cap; }catch(e){}
      try{ localStorage.setItem('pixoro_last_story_caption', cap); }catch(e){}

      // ✅ Viewer la Caption Udane Maarum da - Viewer ah Close Panna Maattom da
      let capEl = document.getElementById('pixoroStoryCaption');
      if(capEl){
        if(cap) capEl.textContent = cap;
        else capEl.remove();
      }
      // ✅ Caption Element Illana - Puthusa Create Pannidu da - Viewer la Theriyanum da
      if(cap && !capEl){
        let viewer = document.getElementById('pixoroStoryViewer');
        if(viewer){
          let c = document.createElement('div'); c.id = 'pixoroStoryCaption';
          c.style.cssText = 'position:absolute;bottom:66px;left:14px;right:14px;z-index:6;color:#fff;font-size:13px;line-height:1.4;text-shadow:0 1px 4px #000;white-space:pre-wrap;pointer-events:none';
          c.textContent = cap;
          let inner = viewer.querySelector('div'); if(inner) inner.appendChild(c);
        }
      }

      closeEdit();
      if(typeof pixoroToast === 'function') pixoroToast('Saved da');
      // ✅ Home Story Ring Refresh - Viewer Open na Refresh Pannaadha da - Flicker Fix da
      if(!window._pixoroFeedPaused && typeof loadStories === 'function') loadStories();
    }catch(e){
      saveBtn.textContent = oldTxt; saveBtn.style.opacity = '1'; saveBtn.dataset.busy = '0';
      if(typeof pixoroToast === 'function') pixoroToast('Save Aagala da - Net Paaru da');
    }
  });

  // ✅ DELETE - Udane Delete Illa da - Confirm Sheet Varum da
  document.getElementById('pixoroEditDelete').addEventListener('click', ()=>{
    closeEdit();
    if(typeof pixoroConfirmDeleteStory === 'function') pixoroConfirmDeleteStory();
    else pixoroDoDeleteStoryFallback();
  });

  async function pixoroDoDeleteStoryFallback(){
    try{
      let s = window.getSupa ? window.getSupa() : window.supa;
      let {error} = await s.from('stories').delete().eq('id', st.id);
      if(error) throw error;
      if(typeof pixoroCloseStoryViewer === 'function') pixoroCloseStoryViewer();
      if(typeof loadStories === 'function') loadStories();
      if(typeof pixoroToast === 'function') pixoroToast('Story Deleted da');
    }catch(e){ if(typeof pixoroToast === 'function') pixoroToast('Delete Aagala da'); }
  }
}

window.pixoroOpenStoryEdit = pixoroOpenStoryEdit;
