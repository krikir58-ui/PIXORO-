// ===== PIXORO SUPABASE - v1243 FAST CORRECT ADD da =====
(function(){
"use strict";
window.PIXORO = window.PIXORO || {};
if(!window.PIXORO.SUPA_URL) window.PIXORO.SUPA_URL = 'https://yecpltndhlzfjplzhcpm.supabase.co';
if(!window.PIXORO.SUPA_KEY) window.PIXORO.SUPA_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InllY3BsdG5kaGx6ZmpwbHpoY3BtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk2NTkzODksImV4cCI6MjEwNTIzNTM4OX0.I5icBkP7A-Lpt-EJhrOrBDZYG-G9fW8qKbbaQbnQHSM';

window.SUPA_URL = window.PIXORO.SUPA_URL;
window.SUPA_KEY = window.PIXORO.SUPA_KEY;

if(window.PIXORO._supaCreating === undefined) window.PIXORO._supaCreating = false;
if(window.PIXORO._supaReadyFired === undefined) window.PIXORO._supaReadyFired = false;

// FAST: Server ku munnaadiye connect ready pannu da
try{
  if(!document.querySelector('link[data-pixoro-preconnect="1"]')){
    var _pc=document.createElement('link');
    _pc.rel='preconnect'; _pc.href='https://yecpltndhlzfjplzhcpm.supabase.co';
    _pc.setAttribute('data-pixoro-preconnect','1');
    document.head.appendChild(_pc);
    var _pc2=document.createElement('link');
    _pc2.rel='preconnect'; _pc2.href='https://cdn.jsdelivr.net';
    _pc2.setAttribute('data-pixoro-preconnect','1');
    document.head.appendChild(_pc2);
  }
}catch(e){}

function pixoroCreateSupa(){
  if(window.supa && window.supa.from) return window.supa;
  if(window.PIXORO._supaCreating) return window.supa || null;
  if(!window.supabase || !window.supabase.createClient) return null;
  if(!window.PIXORO.SUPA_URL || !window.PIXORO.SUPA_KEY || window.PIXORO.SUPA_KEY.length < 20){
    console.log("❌ Supabase KEY Short / Cut Aayiduchu da");
    return null;
  }
  window.PIXORO._supaCreating = true;
  try{
    window.supa = window.supabase.createClient(window.PIXORO.SUPA_URL, window.PIXORO.SUPA_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage: window.localStorage, storageKey: 'pixoro-auth-token' },
      global: { headers: { 'x-pixoro-client': 'web-v1243' } }
    });
  }catch(e){ console.log("❌ Supa Create Fail da:", e); window.PIXORO._supaCreating = false; return null; }
  window.PIXORO._supaCreating = false;
  window.__pixoroSupa = window.supa;
  window.supabaseClient = window.supa;
  window.PIXORO_SUPA_READY = true;
  try{ if(!window.supa.supabaseUrl) window.supa.supabaseUrl = window.PIXORO.SUPA_URL; }catch(e){}
  console.log("✅ Pixoro Supa Connected da! v1243 FAST");
  if(!window.PIXORO._supaReadyFired){
    window.PIXORO._supaReadyFired = true;
    // UDAANE EVENT ANUPPU DA - WAIT PANNA VENDAM DA
    try{ window.dispatchEvent(new Event("pixoro-supa-ready")); }catch(e){}
  }
  // Double load ah nithuten da - page dhaan load pannum da, idhu koopidaadhu da
  return window.supa;
}
window.PIXORO.createSupa = pixoroCreateSupa;
window.pixoroCreateSupa = pixoroCreateSupa;
window.__pixoroRealGetSupa = pixoroCreateSupa;
window.PIXORO.getSupa = function(){ return window.supa || pixoroCreateSupa(); };
window.pixoroGetSupa = window.PIXORO.getSupa;
window.getSupa = window.PIXORO.getSupa;
window.PIXORO_URL = window.PIXORO.SUPA_URL;

function pixoroEnsureSupa(){
  if(window.supa && window.supa.from) return;
  if(window.supabase && window.supabase.createClient){ pixoroCreateSupa(); return; }
  if(document.querySelector('script[data-pixoro-supa-cdn="1"]')) return;
  var script = document.createElement("script");
  script.setAttribute("data-pixoro-supa-cdn","1");
  script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.39.0/dist/umd/supabase.min.js";
  script.onload = function(){ window.PIXORO._supaCreating = false; pixoroCreateSupa(); };
  script.onerror = function(){ window.PIXORO._supaCreating = false; console.log("Supabase CDN Load Failed da"); };
  document.head.appendChild(script);
  // Polling ah nithuten da - CDN load aana udane varum da
}
if(!window.supa) pixoroEnsureSupa();
else if(window.supa && !window.PIXORO._supaReadyFired){
  window.PIXORO._supaReadyFired = true;
  window.PIXORO_SUPA_READY = true;
  window.__pixoroSupa = window.supa;
  window.supabaseClient = window.supa;
  try{ window.dispatchEvent(new Event("pixoro-supa-ready")); }catch(e){}
}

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
