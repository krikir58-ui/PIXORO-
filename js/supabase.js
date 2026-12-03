// Supabase Connection - Pixoro - v1173 - RACE FIX + LOGIN LOOP FIX + 1 EMAIL 1 ID + NO HARDCODE da
// ✅ URL / KEY - Un Pazhaya File la Irundha Adhe Vechiko da - Inga Paste Panna Vendaam da
const SUPA_URL = 'https://yecpltndhlzfjplzhcpm.supabase.co';
const SUPA_KEY = 'sb_publishable_byUfZPczrxfkYKTmUNco5w_oqabYQJ_';

let _pixoroSupaCreating = false;

function pixoroCreateSupa(){
  if(window.supa) return window.supa;
  if(_pixoroSupaCreating) return null;
  if(!window.supabase || !window.supabase.createClient) return null;
  _pixoroSupaCreating = true;
  try{
    window.supa = window.supabase.createClient(SUPA_URL, SUPA_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storage: window.localStorage,
        storageKey: 'pixoro-auth-token'
      }
    });
  }catch(e){ _pixoroSupaCreating = false; return null; }
  _pixoroSupaCreating = false;
  window.__pixoroSupa = window.supa;
  window.PIXORO_SUPA_READY = true;
  console.log("✅ Pixoro Supa Connected da!");
  setTimeout(()=>{ window.dispatchEvent(new Event("pixoro-supa-ready")); }, 100);
  let pg = location.pathname || '';
  if(pg.includes('index.html') || pg.endsWith('/') || pg.includes('reels')){
    if(typeof window.loadPixoroFeed === 'function') setTimeout(()=>window.loadPixoroFeed(), 300);
    if(typeof window.loadPixoroReels === 'function') setTimeout(()=>window.loadPixoroReels(), 300);
  }
  return window.supa;
}

if(!window.supa){
  if(window.supabase && window.supabase.createClient){
    pixoroCreateSupa();
  } else {
    if(!document.querySelector('script[src*="supabase-js"]')){
      let script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
      script.onload = ()=>{ _pixoroSupaCreating = false; pixoroCreateSupa(); };
      script.onerror = ()=>{ _pixoroSupaCreating = false; console.log("Supabase CDN Load Failed da"); };
      document.head.appendChild(script);
    }
  }
}

window.getSupa = function(){ return window.supa || pixoroCreateSupa(); };
window.PIXORO_URL = SUPA_URL;
// ❌ window.PIXORO_KEY = SUPA_KEY - Idha Remove Panniten da

// =====================================================
// ✅ v1173 CORRECT - GOLD TICK - NO HARDCODE da
// ❌ GIRI_UID Illa da - ❌ giri_official Illa da - ❌ giri_ceo Illa da
// ✅ Gold Tick - DB la Irundhu Dhaan Varum da - profiles Table la da
// ✅ Yaarukku Venumo - Supabase la - is_gold = true nu Podu da - Code ah Thoda Vendaam da
// =====================================================
function isGoldUser(p){
  if(!p) return false;
  // 1. String ah Vandha - Adhu ID ah / Username ah nu Paakka Koodadhu da - DB la Paaru da - String la Gold Check Panna Koodadhu da
  if(typeof p === 'string'){
    // ✅ String la Vandha - profileMap la Dhaan Paaru da - Hardcode Peru Paakka Koodadhu da
    try{
      let key = String(p).toLowerCase().replace(/[^a-z0-9_.]/g,'');
      if(window.profileMap && window.profileMap[key]){
        let prof = window.profileMap[key];
        return prof.is_gold === true || prof.is_verified === true || prof.gold_tick === true || prof.verified === true;
      }
      // ✅ ID la Vandha - profileMap la ID la Thedu da
      if(window.profileMap){
        for(let k in window.profileMap){
          let prof = window.profileMap[k];
          if(prof && String(prof.id) === String(p)){
            return prof.is_gold === true || prof.is_verified === true || prof.gold_tick === true || prof.verified === true;
          }
        }
      }
    }catch(e){}
    return false;
  }
  // 2. Object ah Vandha - DB Field ah Mattum Paaru da
  if(p.is_gold === true || p.is_verified === true || p.gold_tick === true || p.verified === true) return true;
  // 3. profileMap la - ID / Username la Thedi - DB Field ah Paaru da
  try{
    if(window.profileMap && p.username){
      let key = String(p.username).toLowerCase().replace(/[^a-z0-9_.]/g,'');
      let prof = window.profileMap[key];
      if(prof && (prof.is_gold === true || prof.is_verified === true || prof.gold_tick === true || prof.verified === true)) return true;
    }
    if(window.profileMap){
      let ids = [p.user_id, p.owner_id, p.author_id, p.profile_id, p.uid, p.id];
      for(let id of ids){
        if(!id) continue;
        for(let k in window.profileMap){
          let prof = window.profileMap[k];
          if(prof && String(prof.id) === String(id)){
            if(prof.is_gold === true || prof.is_verified === true || prof.gold_tick === true || prof.verified === true) return true;
          }
        }
      }
    }
  }catch(e){}
  return false;
}
function goldTickHTML(p){ return isGoldUser(p) ? '<span class="pixoro-verified"><svg viewBox="0 0 24 24" fill="none"><path d="M4 12.5L9.5 18L20 6.5" stroke="black" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' : ''; }
window.isGoldUser = isGoldUser;
window.goldTickHTML = goldTickHTML;
window.getTick = goldTickHTML;
// ❌ window.GIRI_UID - Delete Panniten da - Hardcode ID Koodadhu da
// ❌ window.GOLD_IDS - Delete Panniten da - Hardcode List Koodadhu da
window.GOLD_IDS = [];
