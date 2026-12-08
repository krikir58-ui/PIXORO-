// ===== PIXORO SHARE - THANI FILE DA - V1231 =====
// RULE: Share panna -> Share Sheet / Link Copy -> Appuram thaan Server la Count Save da
//       Cancel panna - Count Illa da
//       Save = Server la mattum thaan da - LocalStorage Illa da

async function sharePost(id, btn){
  let clean = String(id||'').replace(/^reel-/,'');
  let u = location.origin + '/index.html?id=' + clean;

  // ✅ 1. MUDHAL LA SHARE PANNU DA - Count Appuram thaan da
  let shared = false;

  if(navigator.share){
    try{
      await navigator.share({title:'Pixoro - Paaru da!', text:'Pixoro la Intha Post ah Paaru da!', url:u});
      shared = true;
    }catch(e){
      // User Cancel pannita - Count Panna Koodathu da - Veliya Po da
      if(e.name === 'AbortError') return false;
      shared = false;
    }
  } else {
    // ✅ Share Sheet illa na - Link Copy pannu da - Copy aana thaan Shared da
    try{
      await navigator.clipboard.writeText(u);
      showToast('Link Copy Aachu da - Friend ku Anuppu da!');
      shared = true;
    }catch(e){
      let tmp = document.createElement('input');
      tmp.value = u; document.body.appendChild(tmp); tmp.select();
      document.execCommand('copy'); tmp.remove();
      showToast('Link Copy Aachu da!');
      shared = true;
    }
  }

  if(!shared) return false;

  // ✅ 2. Share Pannathum thaan Server la Count Save pannu da
  try{
    let s = window.getSupa ? window.getSupa() : window.supa;
    if(s){
      if(!window.ME_ID){
        let {data:{session}} = await s.auth.getSession();
        if(session) window.ME_ID = session.user.id;
      }
      // ✅ FIX - user_id null ah Anuppa Koodathu da - ME_ID iruntha mattum Anuppu da
      let payload = { post_id: clean };
      if(window.ME_ID) payload.user_id = window.ME_ID;
      let r = await s.from('shares').insert(payload);
      // ✅ FIX - Already Share Panniruntha - Duplicate Error 23505 Varum da - Athu Fail Illa da - Count ah ve Edu da!
      if(r.error && String(r.error.code) !== '23505') throw r.error;
      // ✅ Real Count ah Server la irunthu Edu da - Phone la +1 Panna Koodathu da
      let {count} = await s.from('shares').select('*',{count:'exact',head:true}).eq('post_id', clean);
      let sc = btn?.querySelector('[data-share-count]') || document.querySelector(`[data-share-count="${clean}"]`);
      if(sc) sc.innerText = count || 0;
      // ✅ FEED_COUNTS la yum Update pannu da - Refresh panna kooda Count nikkanum da
      if(window.FEED_COUNTS){
        window.FEED_COUNTS[String(clean)] = window.FEED_COUNTS[String(clean)] || {like:0,comment:0,share:0};
        window.FEED_COUNTS[String(clean)].share = count || 0;
      }
      // ✅ posts table la yum Count Update pannu da - Reels Load la Count Varunum da
      await s.from('posts').update({ shares_count: count || 0 }).eq('id', clean).catch(()=>{});
    }
  }catch(e){ console.log('Share DB Fail da:', e.message); }
  return true;
}
window.sharePost = sharePost;

// ✅ V1231 - Reels.js la Koopura Peru da - Same Function Dhaan da
// Reels la - window.pixoroShareReal(id, btn) nu Koopuvom da
window.pixoroShareReal = sharePost;
window.openShare = async function(id, btn){
  // ✅ Reels la Share Button ah Thotta - Inga Varum da - Share Sheet Kaatu da
  // Share.js la Share Sheet Illana - Direct ah Share Pannidu da
  let sheet = document.getElementById("shareSheet");
  if(sheet){
    window._CUR = String(id||'').replace(/^reel-/,'');
    // ✅ Sheet la Share Panna - Count Pannura Button ku - Idha Vechu da
    // Sheet la Irukka Button la - onclick="sharePost(window._CUR)" nu Podu da
    sheet.classList.add("open","show");
    sheet.style.display = "flex"; sheet.style.visibility = "visible"; sheet.style.opacity = "1"; sheet.style.zIndex = "9999";
    return;
  }
  await sharePost(id, btn);
};

// ✅ TOAST - Intha file la thaan irukku da
function showToast(m){
  let t = document.getElementById('toast');
  if(!t){
    t = document.createElement('div'); t.id='toast';
    t.style.cssText='position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#fff;color:#000;padding:10px 16px;border-radius:999px;font-size:13px;font-weight:700;z-index:6000;white-space:nowrap;box-shadow:0 4px 20px rgba(0,0,0,.5)';
    document.body.appendChild(t);
  }
  t.innerText = m; t.style.display = 'block';
  clearTimeout(t._h); t._h = setTimeout(()=> t.style.display = 'none', 2000);
}
window.showToast = showToast;
