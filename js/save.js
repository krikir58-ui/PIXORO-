// ===== PIXORO SAVE - THANI FILE DA - WHITE ONLY DA - V1231 =====
// RULE: Save panna -> Server la Save + Icon White aagum da - Gold / Yellow KIDAIYAATHU da
//       Thirumba thotta -> Unsave aagum da
//       UI Munnadi - DB Appuram da - Speed da!
//       Alert / Toast KIDAIYAATHU da - Silent ah Save aagum da
//       Count - Real da - Server la Irundhu Edukkuren da

async function pixoroToggleSave(postId, btn){
  let clean = String(postId||'').replace(/^reel-/,'');
  // ✅ SPEED - DB ku munnadiye Odane White aakidu da - Wait panna koodathu da
  let willSave = btn ? !btn.classList.contains('saved') : true;
  if(btn){
    btn.classList.toggle('saved', willSave);
    let svg = btn.querySelector('svg');
    if(svg){
      // ✅ WHITE ONLY DA - Save panna White Fill - Illana White Outline da
      if(willSave){ svg.style.fill='#fff'; svg.style.stroke='#fff'; }
      else { svg.style.fill='none'; svg.style.stroke='#fff'; }
    }
    if(willSave){ btn.style.transform='scale(1.2)'; setTimeout(()=>btn.style.transform='scale(1)',150); }
  }
  // ✅ Count - UI la Odane Maathidu da - Speed da
  let cntEl = btn?.querySelector('[data-save-count]') || document.querySelector(`[data-save-count="${clean}"]`);
  let oldC = Number(cntEl?.textContent || 0);
  let newC = willSave ? oldC + 1 : Math.max(0, oldC - 1);
  if(cntEl) cntEl.textContent = newC;
  if(window.FEED_SAVES){ willSave ? window.FEED_SAVES.add(String(clean)) : window.FEED_SAVES.delete(String(clean)); }
  try{ let saved = new Set(JSON.parse(localStorage.getItem("pixoro_saved")||"[]").map(String)); willSave ? saved.add(clean) : saved.delete(clean); localStorage.setItem("pixoro_saved", JSON.stringify([...saved])); }catch(_){}

  let s = window.getSupa ? window.getSupa() : window.supa; if(!s) return willSave;
  if(!window.ME_ID){
    let {data:{session}} = await s.auth.getSession();
    if(session) window.ME_ID = session.user.id;
    else {
      // ✅ FIX - Login Illana UI ah Pazhaya Nilamaikku Kondu Va da - White ah Vachitu Poga Koodathu da
      if(btn) btn.classList.toggle('saved', !willSave);
      if(cntEl) cntEl.textContent = oldC;
      if(window.FEED_SAVES){ willSave ? window.FEED_SAVES.delete(String(clean)) : window.FEED_SAVES.add(String(clean)); }
      location.href='./login.html'; return false;
    }
  }
  try{
    if(willSave){
      let r = await s.from('saves').insert({post_id:clean, user_id:window.ME_ID});
      // ✅ FIX - Already Save Panniruntha - Duplicate Error 23505 Varum da - Athu Fail Illa da - White ah ve Vachu da!
      if(r.error && String(r.error.code) !== '23505') throw r.error;
    }
    else {
      let r = await s.from('saves').delete().eq('post_id',clean).eq('user_id',window.ME_ID);
      if(r.error) throw r.error;
    }
    // ✅ Real Count ah Server la Irundhu Edu da - Phone la +1 Panna Koodathu da
    let {count} = await s.from('saves').select('*',{count:'exact',head:true}).eq('post_id', clean);
    if(cntEl) cntEl.textContent = count || 0;
    await s.from('posts').update({ saves_count: count || 0 }).eq('id', clean).catch(()=>{});
    return willSave;
  }catch(e){
    // DB fail aana mattum UI ah thirumba maathidu da
    if(btn){
      btn.classList.toggle('saved', !willSave);
      let svg = btn.querySelector('svg');
      if(svg){
        if(!willSave){ svg.style.fill='#fff'; svg.style.stroke='#fff'; }
        else { svg.style.fill='none'; svg.style.stroke='#fff'; }
      }
    }
    if(cntEl) cntEl.textContent = oldC;
    if(window.FEED_SAVES){ willSave ? window.FEED_SAVES.delete(String(clean)) : window.FEED_SAVES.add(String(clean)); }
    return false;
  }
}

// ✅ PAGE LOAD AANA - Already Save pannita Post ah White ah kaatu da
async function loadSaveState(postId, btn){
  try{
    let s = window.getSupa ? window.getSupa() : window.supa; if(!s || !window.ME_ID || !btn) return;
    let {data:ex} = await s.from('saves').select('id').eq('post_id',postId).eq('user_id',window.ME_ID).maybeSingle();
    if(ex){
      btn.classList.add('saved');
      let svg = btn.querySelector('svg');
      if(svg){ svg.style.fill='#fff'; svg.style.stroke='#fff'; }
    }
  }catch(e){}
}

// ✅ SAVED PAGE KU - Enna Save pannirukken nu edukka da
async function getMySavedPosts(){
  let s = window.getSupa ? window.getSupa() : window.supa; if(!s) return [];
  if(!window.ME_ID){
    let {data:{session}} = await s.auth.getSession();
    if(!session) return [];
    window.ME_ID = session.user.id;
  }
  let {data} = await s.from('saves').select('post_id').eq('user_id',window.ME_ID).order('created_at',{ascending:false});
  return (data||[]).map(r=>r.post_id);
}

window.pixoroToggleSave = pixoroToggleSave;
window.pixoroSave = pixoroToggleSave;
// ✅ V1231 - Reels.js la Koopura Peru da - Same Function Dhaan da
window.pixoroSaveReal = pixoroToggleSave;
window.saveReel = pixoroToggleSave;
window.savePixoroPost = pixoroToggleSave;
window.loadSaveState = loadSaveState;
window.getMySavedPosts = getMySavedPosts;
