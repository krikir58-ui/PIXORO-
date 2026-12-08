// Supabase Connection - Pixoro - v1236 - RACE FIX + LOGIN LOOP FIX + 1 EMAIL 1 ID + NO HARDCODE da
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
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage: window.localStorage, storageKey: 'pixoro-auth-token' }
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
// ✅ V1236 CORRECT ADD da - Core Idha Dhaan Thedudhu da - Idhu Illana Core ku Supa Kedaikkaadhu da
window.pixoroCreateSupa = pixoroCreateSupa;
window.__pixoroRealGetSupa = pixoroCreateSupa;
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
// ✅ Gold Tick - DB la Irundhu Dhaan Varum da - Hardcode Illa da
function isGoldUser(p){
  if(!p) return false;
  if(typeof p === 'string'){
    try{
      let key = String(p).toLowerCase().replace(/[^a-z0-9_.]/g,'');
      if(window.profileMap && window.profileMap[key]){
        let prof = window.profileMap[key];
        return prof.is_gold === true || prof.is_verified === true || prof.gold_tick === true || prof.verified === true;
      }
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
  if(p.is_gold === true || p.is_verified === true || p.gold_tick === true || p.verified === true) return true;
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
window.GOLD_IDS = [];
