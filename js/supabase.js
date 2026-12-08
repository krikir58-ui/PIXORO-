// ===== PIXORO SUPABASE - v1242 - BEST STRUCTURE da =====
// ✅ BEST - Veliya const / let Illa da - Ellaam window.PIXORO Kulla da - Mothaadhu da
// ✅ BEST - Supa Create Pannradhu - Inga Mattum Dhaan da - Vera File la Panna Koodaadhu da
(function(){
"use strict";
window.PIXORO = window.PIXORO || {};
if(!window.PIXORO.SUPA_URL) window.PIXORO.SUPA_URL = 'https://yecpltndhlzfjplzhcpm.supabase.co';
if(!window.PIXORO.SUPA_KEY) window.PIXORO.SUPA_KEY = 'sb_publishable_byUfZPczrxfkYKTmUNco5w_oqabYQJ_';
if(window.PIXORO._supaCreating === undefined) window.PIXORO._supaCreating = false;

function pixoroCreateSupa(){
  if(window.supa && window.supa.from) return window.supa;
  if(window.PIXORO._supaCreating) return window.supa || null;
  if(!window.supabase || !window.supabase.createClient) return null;
  window.PIXORO._supaCreating = true;
  try{
    window.supa = window.supabase.createClient(window.PIXORO.SUPA_URL, window.PIXORO.SUPA_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage: window.localStorage, storageKey: 'pixoro-auth-token' }
    });
  }catch(e){ window.PIXORO._supaCreating = false; return null; }
  window.PIXORO._supaCreating = false;
  window.__pixoroSupa = window.supa;
  window.PIXORO_SUPA_READY = true;
  console.log("✅ Pixoro Supa Connected da! v1242");
  setTimeout(function(){ window.dispatchEvent(new Event("pixoro-supa-ready")); }, 100);
  var pg = location.pathname || '';
  if(pg.indexOf('index.html')>-1 || pg.endsWith('/') || pg.indexOf('reels')>-1){
    if(typeof window.loadPixoroFeed === 'function') setTimeout(function(){ window.loadPixoroFeed(); }, 300);
    if(typeof window.loadPixoroReels === 'function') setTimeout(function(){ window.loadPixoroReels(); }, 300);
  }
  return window.supa;
}
window.PIXORO.createSupa = pixoroCreateSupa;
window.pixoroCreateSupa = pixoroCreateSupa;
window.__pixoroRealGetSupa = pixoroCreateSupa;
window.PIXORO.getSupa = function(){ return window.supa || pixoroCreateSupa(); };
window.pixoroGetSupa = window.PIXORO.getSupa;
window.getSupa = window.PIXORO.getSupa;
window.PIXORO_URL = window.PIXORO.SUPA_URL;

if(!window.supa){
  if(window.supabase && window.supabase.createClient){
    pixoroCreateSupa();
  } else {
    if(!document.querySelector('script[src*="supabase-js"]')){
      var script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
      script.onload = function(){ window.PIXORO._supaCreating = false; pixoroCreateSupa(); };
      script.onerror = function(){ window.PIXORO._supaCreating = false; console.log("Supabase CDN Load Failed da"); };
      document.head.appendChild(script);
    }
  }
}
// ✅ Gold Tick - DB la Irundhu Dhaan Varum da - Hardcode Illa da
function isGoldUser(p){
  if(!p) return false;
  if(typeof p === 'string'){
    try{
      var key = String(p).toLowerCase().replace(/[^a-z0-9_.]/g,'');
      if(window.profileMap && window.profileMap[key]){
        var prof = window.profileMap[key];
        return prof.is_gold === true || prof.is_verified === true || prof.gold_tick === true || prof.verified === true;
      }
    }catch(e){}
    return false;
  }
  if(p.is_gold === true || p.is_verified === true || p.gold_tick === true || p.verified === true) return true;
  return false;
}
function goldTickHTML(p){ return isGoldUser(p) ? '<span class="pixoro-verified"><svg viewBox="0 0 24 24" fill="none"><path d="M4 12.5L9.5 18L20 6.5" stroke="black" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' : ''; }
window.PIXORO.isGoldUser = isGoldUser;
window.isGoldUser = isGoldUser;
window.PIXORO.goldTickHTML = goldTickHTML;
window.goldTickHTML = goldTickHTML;
window.getTick = goldTickHTML;
window.GOLD_IDS = window.GOLD_IDS || [];
})();
