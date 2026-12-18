// ===== PIXORO SUPABASE - v1242 CORRECT ADD =====
// ✅ BEST - Veliya const / let Illa da - Ellaam window.PIXORO Kulla da
// ✅ BEST - Supa Create Pannradhu - Inga Mattum Dhaan da
(function(){
"use strict";
window.PIXORO = window.PIXORO || {};
if(!window.PIXORO.SUPA_URL) window.PIXORO.SUPA_URL = 'https://yecpltndhlzfjplzhcpm.supabase.co';
if(!window.PIXORO.SUPA_KEY) window.PIXORO.SUPA_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InllY3BsdG5kaGx6ZmpwbHpoY3BtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk2NTkzODksImV4cCI6MjEwNTIzNTM4OX0.I5icBkP7A-Lpt-EJhrOrBDZYG-G9fW8qKbbaQbnQHSM';
if(window.PIXORO._supaCreating === undefined) window.PIXORO._supaCreating = false;
if(window.PIXORO._supaReadyFired === undefined) window.PIXORO._supaReadyFired = false;

function pixoroCreateSupa(){
  if(window.supa && window.supa.from) return window.supa;
  if(window.PIXORO._supaCreating) return window.supa || null;
  if(!window.supabase || !window.supabase.createClient) return null;
  // ✅ CORRECT ADD - Key Cut Aana Check Pannidu da
  if(!window.PIXORO.SUPA_URL || !window.PIXORO.SUPA_KEY || window.PIXORO.SUPA_KEY.length < 20){
    console.log("❌ Supabase KEY Short / Cut Aayiduchu da - Dashboard la Full Key Copy Pannu da");
    return null;
  }
  window.PIXORO._supaCreating = true;
  try{
    window.supa = window.supabase.createClient(window.PIXORO.SUPA_URL, window.PIXORO.SUPA_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage: window.localStorage, storageKey: 'pixoro-auth-token' }
    });
  }catch(e){ console.log("❌ Supa Create Fail da:", e); window.PIXORO._supaCreating = false; return null; }
  window.PIXORO._supaCreating = false;
  window.__pixoroSupa = window.supa;
  window.PIXORO_SUPA_READY = true;
  // ✅ CORRECT ADD - supa.supabaseUrl Illana Kooda Search ku Base Kedaikkanum da
  try{ if(!window.supa.supabaseUrl) window.supa.supabaseUrl = window.PIXORO.SUPA_URL; }catch(e){}
  console.log("✅ Pixoro Supa Connected da! v1242 CORRECT ADD");
  if(!window.PIXORO._supaReadyFired){
    window.PIXORO._supaReadyFired = true;
    setTimeout(function(){ window.dispatchEvent(new Event("pixoro-supa-ready")); }, 100);
  }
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

// ✅ CORRECT ADD - CDN Kedaikkala na - UMD Version Dhaan Podanum da - @2 Podakoodadhu da
function pixoroEnsureSupa(){
  if(window.supa && window.supa.from) return;
  if(window.supabase && window.supabase.createClient){ pixoroCreateSupa(); return; }
  if(document.querySelector('script[data-pixoro-supa-cdn="1"]')) return;
  var script = document.createElement("script");
  script.setAttribute("data-pixoro-supa-cdn","1");
  // ✅ UMD Dhaan da - window.supabase Varum da
  script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.39.0/dist/umd/supabase.min.js";
  script.onload = function(){ window.PIXORO._supaCreating = false; pixoroCreateSupa(); };
  script.onerror = function(){ window.PIXORO._supaCreating = false; console.log("Supabase CDN Load Failed da"); };
  document.head.appendChild(script);
  // ✅ CORRECT ADD - CDN Late ah Vandhaalum Retry Pannidu da
  var tries = 0;
  var timer = setInterval(function(){
    tries++;
    if(window.supa && window.supa.from){ clearInterval(timer); return; }
    if(tries > 25){ clearInterval(timer); return; }
    if(window.supabase && window.supabase.createClient){ pixoroCreateSupa(); if(window.supa) clearInterval(timer); }
  }, 200);
}
if(!window.supa) pixoroEnsureSupa();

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
