// ===== PIXORO PROFILE-SETTINGS - v1136 - FINAL + ADD / SWITCH ACCOUNT + PASSWORD PRIVACY + PERMANENT KEY + HINT GREY + BIO REAL da =====
function pixoroToast(m){ let t=document.getElementById('toast'); if(!t) return; t.innerText=m; t.style.display='block'; setTimeout(()=>t.style.display='none',2000); }
window.showToast = pixoroToast;

function getMySettingKey(key){
  try{
    let uid = window.ME_ID || localStorage.getItem('pixoro_my_id') || localStorage.getItem('pixoro_user_id') || 'guest';
    return 'pixoro_' + uid + '_safety_' + key;
  }catch(e){ return 'pixoro_guest_safety_' + key; }
}
window.getMySettingKey = getMySettingKey;

function fixId(u){
  u = String(u||'').replace('@','').trim();
  if(u==='kirik_giri' || u==='kirikgiri' || u==='') return 'giri_office';
  return u;
}
window.fixId = fixId;

function getSupaSafe(){
  try{
    if(typeof window.pixoroProfileGetSupa === 'function') return window.pixoroProfileGetSupa();
    if(typeof window.__pixoroRealGetSupa === 'function') return window.__pixoroRealGetSupa();
    if(typeof window.getSupa === 'function') return window.getSupa();
    if(window.supabase) return window.supabase;
    return null;
  }catch(e){ return null; }
}

// ===== ✅ v1136 - PERMANENT ACCOUNT KEY da - ID la irundhu Varum da - Maaraadhu da =====
function pixoroMakeKeyFromId(id){
  let s = String(id||'').replace(/[^a-zA-Z0-9]/g,'').toUpperCase();
  if(!s) s = 'GIRIOFFICE';
  while(s.length < 8) s = s + s;
  return 'PIXORO-' + s.slice(0,4) + '-' + s.slice(4,8);
}
function pixoroGetAccountKey(){
  let k = null;
  try{ k = localStorage.getItem('pixoro_account_key'); }catch(e){}
  if(k) return k;
  let uid = window.ME_ID || localStorage.getItem('pixoro_my_id') || window.ME_RAW || 'giri_office';
  k = pixoroMakeKeyFromId(uid);
  try{ localStorage.setItem('pixoro_account_key', k); }catch(e){}
  return k;
}
function pixoroShowAccountKey(){
  let k = pixoroGetAccountKey();
  let el = document.getElementById('pixoroAccountKey');
  if(el) el.innerText = k;
}
function pixoroCopyAccountKey(){
  let k = pixoroGetAccountKey();
  try{ navigator.clipboard.writeText(k); pixoroToast('Key Copy Aayiduchu da'); }
  catch(e){ prompt('Copy Pannu da:', k); }
}
function pixoroCreateNewAccount(){
  // ✅ v1136 - Current Account ah Save Panni Aprom Poganum da - Illana Poidum da
  try{ if(typeof pixoroSaveCurrentAccount==='function') pixoroSaveCurrentAccount(); }catch(e){}
  if(!confirm('Pudhu Account Create Pannava da? Ippo Irukura Account Save Aayidum da')) return;
  try{ localStorage.removeItem('pixoro_account_key'); }catch(e){}
  location.href = 'login.html?add=1';
}
window.pixoroGetAccountKey = pixoroGetAccountKey;
window.pixoroShowAccountKey = pixoroShowAccountKey;
window.pixoroCopyAccountKey = pixoroCopyAccountKey;
window.pixoroCreateNewAccount = pixoroCreateNewAccount;

// ===== ✅ v1136 - PASSWORD PRIVACY da - Password ah Yaarum Paakka Mudiyadhu da =====
function pixoroTogglePass(id, el){
  let inp = document.getElementById(id);
  if(!inp) return;
  if(inp.type === 'password'){ inp.type = 'text'; if(el) el.innerText = '🙈'; }
  else{ inp.type = 'password'; if(el) el.innerText = '👁️'; }
}
window.pixoroTogglePass = pixoroTogglePass;
async function pixoroChangePassword(){
  let oldP = prompt('Pazhaya Password:');
  if(!oldP) return;
  let newP = prompt('Pudhu Password - Min 8 Letter:');
  if(!newP || newP.length < 8){ pixoroToast('Password Min 8 Letter Venum da'); return; }
  let supa = getSupaSafe();
  if(!supa){ pixoroToast('Supa Kedaikala da'); return; }
  try{
    let { error } = await supa.auth.updateUser({ password: newP });
    if(error){ pixoroToast('Password Maatha Mudiyala da'); return; }
    pixoroToast('Password Maathiyachu da - Vera Yaarukum Theriyadhu da');
  }catch(e){ pixoroToast('Password Maatha Mudiyala da'); }
}
window.pixoroChangePassword = pixoroChangePassword;

function isSafetyOn(key, def){
  try{
    let v = localStorage.getItem(getMySettingKey(key));
    if(v===null) return def===true;
    return v==='1';
  }catch(e){ return def===true; }
}
window.isSafetyOn = isSafetyOn;
window.mySettingIsOn = isSafetyOn;
function getSegVal(key, def){
  try{
    let v = localStorage.getItem(getMySettingKey(key+'_seg')) || localStorage.getItem(getMySettingKey(key));
    if(v==='1' || v==='0') return def || 'all';
    return v || def || 'all';
  }catch(e){ return def || 'all'; }
}
window.getSegVal = getSegVal;
async function getOtherUserSetting(userId, key){
  if(!userId || userId===window.ME_ID) return null;
  try{
    let supa = getSupaSafe();
    if(!supa) return null;
    let { data, error } = await supa.from('profiles').select('*').eq('id', userId).single();
    if(error || !data) return null;
    if(data['safety_'+key+'_seg']!==undefined && data['safety_'+key+'_seg']!==null) return data['safety_'+key+'_seg'];
    if(data['safety_'+key]!==undefined && data['safety_'+key]!==null) return data['safety_'+key]===true;
    if(key==='profileLock' && data.is_private!==undefined) return data.is_private===true;
    return null;
  }catch(e){ return null; }
}
window.getOtherUserSetting = getOtherUserSetting;

// ✅ v1136 - sAccounts Add Panniten da
const ALL_SET_SHEETS = ['setSheet','privacySheet','photoSheet','notifSheet','timeSheet','themeSheet','helpSheet','aboutSheet','accountSheet','msgSheet','tagSheet','commentSheet','shareSheet','hiddenSheet','limitSheet','fakeSheet','closeSheet','blockedSheet','favSheet','muteSheet','langSheet','permSheet','faceSheet','familySheet','likeSheet','savedSheet','s1','s2','s3','s4','s5','s6','sBlocked','sHelp','sAccounts'];
function closeAllSheets(){ try{ ALL_SET_SHEETS.forEach(id=>{ let el=document.getElementById(id); if(el) el.style.display='none'; }); }catch(e){} }
window.closeAllSheets = closeAllSheets;
function openSubSheet(id){
  try{
    let m=document.getElementById('setSheet'); if(m) m.style.display='none';
    let el=document.getElementById(id); if(el) el.style.display='flex';
    if(id==='privacySheet' || id==='s2') updatePrivacyUI();
    // ✅ v1136 - Accounts Sheet Open Panna - List Load Aagum da
    if(id==='sAccounts'){ pixoroSaveCurrentAccount(); pixoroRenderAccounts(); }
    loadAllSwitches(); paintAllowBoxes(); paintSegBoxes(); syncSettingTop(); updateSettingHints(); autoFixSettingUI();
  }catch(e){}
}
window.openSubSheet = openSubSheet;
function backToMain(){
  try{
    ALL_SET_SHEETS.forEach(id=>{ if(id==='setSheet') return; let el=document.getElementById(id); if(el) el.style.display='none'; });
    let m=document.getElementById('setSheet'); if(m) m.style.display='flex';
    let pv=document.getElementById('privacyVal'); if(pv) pv.innerText = localStorage.getItem(getMySettingKey('profileLock'))==='1' ? 'Private ›' : 'Public ›';
    loadAllSwitches(); paintAllowBoxes(); paintSegBoxes(); syncSettingTop(); autoFixSettingUI();
  }catch(e){}
}
window.backToMain = backToMain;
function filterSettings(q){
  try{
    q=(q||'').toLowerCase().trim();
    document.querySelectorAll('#setSheet .sItem, #setSheet .setRow').forEach(el=>{
      el.style.display = !q || el.innerText.toLowerCase().includes(q) ? 'flex' : 'none';
    });
    document.querySelectorAll('#setSheet .setHead, #setSheet .setSectionTitle').forEach(head=>{
      if(!q){ head.style.display=''; return; }
      let next = head.nextElementSibling, show = false;
      while(next && !next.classList.contains('setHead') && !next.classList.contains('setSectionTitle')){
        if(next.style.display!=='none'){ show = true; break; }
        next = next.nextElementSibling;
      }
      head.style.display = show ? '' : 'none';
    });
  }catch(e){}
}
window.filterSettings = filterSettings;
function updatePrivacyUI(){
  try{
    let isPrivate = localStorage.getItem(getMySettingKey('profileLock'))==='1' || localStorage.getItem(getMySettingKey('private'))==='1';
    if(localStorage.getItem('pixoro_private')==='1' && localStorage.getItem(getMySettingKey('profileLock'))===null){ localStorage.setItem(getMySettingKey('profileLock'),'1'); isPrivate=true; }
    let sw=document.getElementById('privateToggle'); if(sw) sw.checked=isPrivate;
    document.querySelectorAll('input[data-skey="profileLock"]').forEach(i=>{ i.checked = isPrivate; });
    let btn=document.getElementById('privateToggleBtn'); if(btn){ btn.innerText=isPrivate?'ON':'OFF'; btn.style.background=isPrivate?'#fff':'transparent'; btn.style.color=isPrivate?'#000':'#fff'; }
    let txt=document.getElementById('privacyStatusText'); if(txt) txt.innerText=isPrivate ? 'Ippo : Private da - Followers mattum paakkalaam da' : 'Ippo : Public da - Ellaarum paakkalaam da';
    let pv=document.getElementById('privacyVal'); if(pv) pv.innerText=isPrivate ? 'Private ›' : 'Public ›';
    let txt2=document.getElementById('privacyStatusText2'); if(txt2) txt2.innerText=isPrivate ? 'Private na Followers mattum paakkalaam da' : 'Public na Ellaarum paakkalaam da';
  }catch(e){}
}
window.updatePrivacyUI = updatePrivacyUI;
function loadAllSwitches(){
  try{
    document.querySelectorAll('input[data-skey]').forEach(inp=>{ let k=inp.getAttribute('data-skey'); let v=localStorage.getItem(getMySettingKey(k)); if(v!==null && (v==='1'||v==='0')) inp.checked=(v==='1'); });
    updatePrivacyUI(); paintSegBoxes(); updateSettingHints();
  }catch(e){}
}
window.loadAllSwitches = loadAllSwitches;
function setSeg(btn, key, val){
  try{
    if(!btn || !key) return;
    let wrap = btn.parentElement;
    if(wrap) wrap.querySelectorAll('.segBtn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    try{ localStorage.setItem(getMySettingKey(key+'_seg'), val); }catch(e){}
    try{ localStorage.setItem(getMySettingKey(key), val); }catch(e){}
    try{
      let supa = getSupaSafe();
      if(supa && window.ME_ID){ supa.from('profiles').update({ ['safety_'+key+'_seg']: val }).eq('id', window.ME_ID); }
    }catch(e){}
  }catch(e){}
}
window.setSeg = setSeg;
function paintSegBoxes(){
  try{
    document.querySelectorAll('.segBtn').forEach(b=>{
      let m = b.getAttribute('onclick') || '';
      if(!m.includes('setSeg')) return;
      let parts = [...m.matchAll(/'([^']+)'/g)].map(x=>x[1]);
      if(parts.length < 2) return;
      let key = parts[0], val = parts[1];
      let saved = getSegVal(key, 'all');
      b.classList.toggle('active', val===saved);
    });
  }catch(e){}
}
window.paintSegBoxes = paintSegBoxes;
function getSettingMeaning(key, isOn){
  let m = {
    profileLock: ['Followers mattum paakka mudiyum','Ellaarum paakka mudiyum - Public'],
    twofa: ['Login ku OTP varum - Safe','Password mattum pothum - Risk'],
    hide_loc: ['Post la Location theriyadhu','Location theriyum'],
    approve_tag: ['Tag panna mudiyum - Allow','Tag panna mudiyadhu - Not Allow'],
    allow_mention: ['Mention panna mudiyum - Allow','Mention panna mudiyadhu - Not Allow'],
    allow_remix: ['Remix panna mudiyum - Allow','Remix panna mudiyadhu - Not Allow'],
    allow_duet: ['Duet panna mudiyum - Allow','Duet panna mudiyadhu - Not Allow'],
    allow_download: ['Download panna mudiyum - Allow','Download panna mudiyadhu - Not Allow'],
    read_receipt: ['Seen nu theriyum','Seen nu theriyadhu'],
    typing: ['Typing nu kaamikkum','Kaamikadhu'],
    online: ['Online nu kaamikkum','Kaamikadhu'],
    filter_spam: ['Spam thaniya pogum','Spam serndhu varum'],
    secret_chat: ['Msg encrypt - Yaarum paakka mudiyadhu','Normal chat'],
    hide_words: ['Ketta words *** nu varum','Ketta words apdiye varum'],
    fakeLink: ['Fake link hide aagum','Fake link varum'],
    spam_detect: ['Spam auto detect','Spam detect aagadhu'],
    login_alert: ['Alert varum','Alert varadhu'],
    screenshot: ['Screenshot eduka mudiyadhu','Screenshot eduka mudiyum'],
    dnd: ['10 PM - 8 AM Notif varadhu - Silent','Notif varum'],
    notif: ['Notif varum','Notif varadhu'],
    notif_like: ['Like Notif varum','Like Notif varadhu'],
    notif_comment: ['Comment Notif varum','Comment Notif varadhu'],
    notif_follow: ['Follow Notif varum','Follow Notif varadhu'],
    notif_mention: ['Mention Notif varum','Mention Notif varadhu'],
    data_saver: ['Data save - Late load','Fast load'],
    reduce_motion: ['Animation kammi','Animation jaasthi'],
    limit: ['Daily limit ON','Daily limit OFF'],
    story_reply: ['Reply panna mudiyum - Allow','Reply panna mudiyadhu - Not Allow'],
    auto_logout: ['30 min la Auto Logout','Auto Logout Illa'],
    msg_requests: ['Msg varum - Allow','Msg varadhu - Not Allow']
  };
  if(!m[key]) return isOn ? 'ON - Open Irukku' : 'OFF - Close Irukku';
  return isOn ? 'ON - '+m[key][0] : 'OFF - '+m[key][1];
}
window.getSettingMeaning = getSettingMeaning;
function updateSettingHints(){
  try{
    document.querySelectorAll('input[data-skey]').forEach(inp=>{
      let k = inp.getAttribute('data-skey');
      let row = inp.closest('.inRow') || inp.parentElement;
      if(!row) return;
      let small = row.querySelector('small');
      if(!small) return;
      let hint = row.querySelector('.pixHint');
      if(!hint){ hint = document.createElement('span'); hint.className='pixHint'; hint.style.cssText='display:block;font-size:11px;color:#888;margin-top:3px;line-height:1.3'; small.parentElement.appendChild(hint); }
      else{ hint.style.color = '#888'; }
      hint.innerText = getSettingMeaning(k, !!inp.checked);
    });
  }catch(e){}
}
window.updateSettingHints = updateSettingHints;
function autoFixSettingUI(){
  try{
    let n = document.getElementById('setNameStyle'); if(n && n.innerText.trim()==='kirik_giri') n.innerText='giri_office';
    let t = document.getElementById('topUsername'); if(t && t.innerText.trim()==='kirik_giri') t.innerText='giri_office';
    try{ if((localStorage.getItem('pixoro_username')||'')==='kirik_giri'){ localStorage.setItem('pixoro_username','giri_office'); localStorage.setItem('pixoro_user','giri_office'); } }catch(e){}
    document.querySelectorAll('#settingsHolder .setRow b, #settingsHolder .inRow b, #setSheet .setRow b, #setSheet .inRow b').forEach(el=>{
      let txt = el.innerText || '';
      let clean = txt.replace(/^\d+\.\s*/,'').replace(/^\s*\d+\s*[-–]\s*/,'');
      if(clean!==txt) el.innerText = clean;
    });
    document.querySelectorAll('#settingsHolder .setRow small, #settingsHolder .inRow small').forEach(el=>{
      let txt = el.innerText || '';
      let clean = txt.replace(/\d+\s*Options\s*•\s*/gi,'').replace(/^\d+\.\s*/,'');
      if(clean!==txt) el.innerText = clean;
    });
    let card = document.getElementById('setSheet');
    if(card){
      card.querySelectorAll('div').forEach(el=>{
        if(el.childElementCount===0){
          let txt = (el.innerText||'').trim();
          if(txt==='Summa' || txt.startsWith('Tamil nadu') || txt.includes('PIXORO User')) el.style.display='none';
        }
      });
    }
    document.querySelectorAll('#s1 b, #s2 b, #s3 b, #s4 b, #s5 b, #s6 b').forEach(el=>{
      if(el.parentElement && el.parentElement.style.display==='flex'){ el.innerText = el.innerText.replace(/^\d+\.\s*/,'').replace(/\s*-\s*\d+\s*$/,''); }
    });
  }catch(e){}
}
window.autoFixSettingUI = autoFixSettingUI;
setInterval(autoFixSettingUI, 800);
async function saveSafetyReal(key, isOn){
  try{ localStorage.setItem(getMySettingKey(key), isOn ? '1' : '0'); }catch(e){}
  if(key==='limit'){ let lv=document.getElementById('limitVal'); if(lv) lv.innerText = isOn ? 'On ›' : 'Off ›'; }
  try{ document.querySelectorAll('input[data-skey="'+key+'"]').forEach(i=>{ i.checked = !!isOn; }); }catch(e){}
  try{
    let supa = getSupaSafe();
    if(supa && window.ME_ID){ await supa.from('profiles').update({ ['safety_'+key]: isOn }).eq('id', window.ME_ID); }
  }catch(e){}
  setTimeout(updateSettingHints, 50);
}
window.saveSafetyReal = saveSafetyReal;
window.saveSafety = saveSafetyReal;
function paintAllowBoxes(){
  try{
    document.querySelectorAll('[data-allow]').forEach(box=>{
      let k = box.getAttribute('data-allow');
      let v = localStorage.getItem(getMySettingKey(k));
      let isOn = v===null ? true : v==='1';
      box.querySelectorAll('.allowBtn').forEach((b,i)=>{
        b.classList.remove('active-allow','active-deny');
        if(i===0 && isOn) b.classList.add('active-allow');
        if(i===1 && !isOn) b.classList.add('active-deny');
      });
    });
    document.querySelectorAll('[data-onoff]').forEach(box=>{
      let k = box.getAttribute('data-onoff');
      let v = localStorage.getItem(getMySettingKey(k));
      let isOn = v===null ? true : v==='1';
      box.querySelectorAll('.onOffBtn').forEach((b,i)=>{
        b.classList.remove('active-on','active-off');
        if(i===0 && isOn) b.classList.add('active-on');
        if(i===1 && !isOn) b.classList.add('active-off');
      });
    });
  }catch(e){}
}
window.paintAllowBoxes = paintAllowBoxes;
function setAllow(btn, key, isOn){ saveSafetyReal(key, isOn); setTimeout(paintAllowBoxes, 50); }
window.setAllow = setAllow;
function setOnOff(btn, key, isOn){
  if(key==='profileLock'){ togglePrivateSwitch({checked:isOn}); }
  else if(key==='theme_dark'){ setTheme(isOn ? 'dark' : 'white'); }
  else saveSafetyReal(key, isOn);
  setTimeout(paintAllowBoxes, 50);
}
window.setOnOff = setOnOff;
async function togglePrivateSwitch(el){
  if(!el) return;
  let now = el.checked ? '1' : '0';
  try{ localStorage.setItem(getMySettingKey('profileLock'), now); localStorage.setItem(getMySettingKey('private'), now); }catch(e){}
  updatePrivacyUI(); paintAllowBoxes(); updateSettingHints();
  try{ let supa = getSupaSafe(); if(supa && window.ME_ID) await supa.from('profiles').update({ is_private: now==='1', safety_profileLock: now==='1' }).eq('id', window.ME_ID); }catch(e){}
}
window.togglePrivateSwitch = togglePrivateSwitch;
async function togglePrivate(){
  let sw=document.getElementById('privateToggle');
  if(sw){ sw.checked=!sw.checked; togglePrivateSwitch(sw); return; }
  let now=localStorage.getItem(getMySettingKey('profileLock'))==='1' ? '0' : '1';
  try{ localStorage.setItem(getMySettingKey('profileLock'), now); }catch(e){}
  updatePrivacyUI(); paintAllowBoxes();
}
window.togglePrivate = togglePrivate;
function toggleMiniSwitch(el, key){ if(!el||!key) return; saveSafetyReal(key, !!el.checked); }
window.toggleMiniSwitch = toggleMiniSwitch;
function toggleMini(btn){ if(!btn) return; let isOn=btn.innerText.trim()==='ON'; btn.innerText=isOn?'OFF':'ON'; }
window.toggleMini = toggleMini;
function applyPixoroTheme(name){
  try{
    name = name || 'dark';
    document.body.setAttribute('data-theme', name);
    try{ localStorage.setItem(getMySettingKey('pixoro_theme'), name); localStorage.setItem(getMySettingKey('theme_dark'), name==='dark'?'1':'0'); }catch(e){}
    document.querySelectorAll('.themeRow').forEach(r=>{ r.classList.toggle('active', r.getAttribute('data-theme')===name); });
    let tv=document.getElementById('themeVal'); if(tv) tv.innerText = name.charAt(0).toUpperCase()+name.slice(1)+' • Full App';
  }catch(e){}
}
window.applyPixoroTheme = applyPixoroTheme;
function setTheme(mode){ if(mode==='white') applyPixoroTheme('white'); else if(mode==='dark') applyPixoroTheme('dark'); else applyPixoroTheme(mode); }
window.setTheme = setTheme;
function toggleThemeSwitch(el){
  if(!el) return;
  try{ applyPixoroTheme(el.checked ? 'dark' : 'white'); }catch(e){}
}
window.toggleThemeSwitch = toggleThemeSwitch;
function setAppLimit(v){ try{ localStorage.setItem(getMySettingKey('appLimitTime'), String(v)); }catch(e){} }
window.setAppLimit = setAppLimit;
function syncSettingTop(){
  try{
    let photo = window.MY_PFP || localStorage.getItem("pixoro_avatar") || localStorage.getItem("pixoro_pfp") || "";
    let pfpEl = document.getElementById("pfpImg");
    if(!photo && pfpEl && pfpEl.src) photo = pfpEl.src;
    let topId = document.getElementById("topUsername")?.innerText?.trim() || "";
    let raw = topId || window.MY_USERNAME || window.PIXORO_USERNAME || localStorage.getItem("pixoro_username") || localStorage.getItem("pixoro_user") || "giri_office";
    let user = fixId(raw);
    let disp = fixId(window.MY_DISPLAY_NAME) || "";
    let domDisp = document.getElementById("displayName")?.innerText?.trim() || "";
    if(!disp && domDisp && domDisp!==user && domDisp!=='kirik_giri') disp = domDisp;
    if(!disp) disp = user;
    let bio = document.getElementById("bioText")?.innerText?.trim() || window.MY_BIO || "";
    if(bio==='Summa' || bio===user) bio = "";
    let img = document.getElementById("setPfpImg"), letter = document.getElementById("setPfpLetter");
    if(img && photo){ img.src = photo; img.style.display="block"; if(letter) letter.style.display="none"; }
    else if(letter){ letter.innerText = "G"; letter.style.display="grid"; }
    let nameEl = document.getElementById("setNameStyle"); if(nameEl) nameEl.innerText = user;
    let dispEl = document.getElementById("setDisplayName"); if(dispEl) dispEl.innerText = disp;
    let bioEl = document.getElementById("setBioStyle"); if(bioEl) bioEl.innerText = bio;
    let topName = document.getElementById("topUsername"); if(topName && user) topName.innerText = user;
    let keyEl = document.getElementById('pixoroAccountKey');
    if(keyEl && keyEl.innerText.includes('••••')===false && keyEl.innerText.startsWith('PIXORO-')===false){ keyEl.innerText = 'PIXORO-••••-••••'; }
    try{ localStorage.setItem("pixoro_username", user); localStorage.setItem("pixoro_user", user); window.MY_USERNAME = user; window.PIXORO_USERNAME = user; }catch(e){}
  }catch(e){}
}
window.syncSettingTop = syncSettingTop;
function fixPixoroAtAndReels(){
  try{
    let t=document.getElementById('topUsername'); if(t && t.innerText && t.innerText.includes('@')) t.innerText=t.innerText.replace('@','').trim();
    let n=document.getElementById('setNameStyle'); if(n && n.innerText && n.innerText.includes('@')) n.innerText=n.innerText.replace('@','').trim();
    if(n && n.innerText.trim()==='kirik_giri') n.innerText='giri_office';
    if(t && t.innerText.trim()==='kirik_giri') t.innerText='giri_office';
    document.querySelectorAll('.gridReelIcon').forEach(function(el){
      if(el.getAttribute('data-fixed')) return; el.setAttribute('data-fixed','1');
      el.innerHTML='<svg viewBox="0 0 24 24"><path d="M20 6L9 6M20 6L21 4L4 8L3 10L20 6z"/><path d="M3 10V20H21V6"/><path d="M7 14l4 2-4 2V14z"/></svg>';
    });
  }catch(e){}
}
window.fixPixoroAtAndReels = fixPixoroAtAndReels;
setInterval(fixPixoroAtAndReels, 800);
async function canMessageUserReal(targetId){
  try{
    if(!targetId || targetId===window.ME_ID) return { ok:false, msg:'Unakku nee ye msg panna mudiyadhu da' };
    let mode = await getOtherUserSetting(targetId, 'msg_others');
    if(mode==='none') return { ok:false, msg:'Avan msg Not Allow panni irukkaan da' };
    if(mode==='followers'){
      let supa = getSupaSafe(); if(!supa) return { ok:true, mode:'direct' };
      let { data: follow } = await supa.from('follows').select('*').eq('follower_id', window.ME_ID).eq('following_id', targetId).maybeSingle();
      if(!follow) return { ok:false, msg:'Followers mattum msg panna mudiyum da' };
    }
    return { ok:true, mode:'direct' };
  }catch(e){ return { ok:true, mode:'direct' }; }
}
window.canMessageUserReal = canMessageUserReal;
async function openDMReal(targetId){
  let check = await canMessageUserReal(targetId);
  if(!check.ok){ return; }
  location.href = 'dm.html?user='+targetId;
}
window.openDMReal = openDMReal;
async function canCommentReal(ownerId){
  try{
    if(!ownerId || ownerId===window.ME_ID) return true;
    let mode = await getOtherUserSetting(ownerId, 'comment_followers');
    if(mode==='none') return false;
    if(mode==='followers' || mode===true){
      let supa = getSupaSafe(); if(!supa) return true;
      let { data: f } = await supa.from('follows').select('*').eq('follower_id', window.ME_ID).eq('following_id', ownerId).maybeSingle();
      if(!f) return false;
    }
    return true;
  }catch(e){ return true; }
}
window.canCommentReal = canCommentReal;
async function checkProfileAccessReal(ownerId){
  try{
    if(!ownerId || ownerId===window.ME_ID) return true;
    let isPrivate = await getOtherUserSetting(ownerId, 'profileLock');
    if(isPrivate===true){
      let supa = getSupaSafe(); if(!supa) return true;
      let { data: f } = await supa.from('follows').select('*').eq('follower_id', window.ME_ID).eq('following_id', ownerId).maybeSingle();
      if(!f) return false;
    }
    return true;
  }catch(e){ return true; }
}
window.checkProfileAccessReal = checkProfileAccessReal;
function filterTextReal(text){
  try{
    if(!text) return text;
    if(mySettingIsOn('hide_words', true)){ ['fuck','shit','bitch','porn'].forEach(w=>{ text=text.replace(new RegExp(w,'gi'),'***'); }); }
    if(mySettingIsOn('fakeLink', true) && /https?:\/\/(?!pixoro|instagram|youtube|google)/i.test(text)) return '🔗 Fake link hide pannitom da';
    return text;
  }catch(e){ return text; }
}
window.filterTextReal = filterTextReal;

// ===== ✅ v1136 - ADD / SWITCH ACCOUNT - REAL WORK da - Password Save Panna Maatom da =====
function pixoroSavedAccounts(){
  try{ return JSON.parse(localStorage.getItem('pixoro_saved_accounts')||'[]'); }catch(e){ return []; }
}
function pixoroSaveAccounts(list){
  try{ localStorage.setItem('pixoro_saved_accounts', JSON.stringify(list||[])); }catch(e){}
  let c=document.getElementById('pixoroAccountCount');
  if(c) c.innerText = (list||[]).length + ' Accounts • Switch';
}
function pixoroCurrentAccount(){
  let u = window.MY_USERNAME || localStorage.getItem('pixoro_username') || 'giri_office';
  let id = window.ME_ID || localStorage.getItem('pixoro_my_id') || u;
  let email = localStorage.getItem('pixoro_my_email') || '';
  let avatar = window.MY_PFP || localStorage.getItem('pixoro_avatar') || '';
  return { id:id, username:u, display_name:localStorage.getItem('pixoro_display_name')||u, avatar_url:avatar, email:email, account_key:pixoroGetAccountKey() };
}
async function pixoroSaveCurrentAccount(){
  let cur = pixoroCurrentAccount();
  if(!cur.username) return;
  let list = pixoroSavedAccounts();
  let i = list.findIndex(a=>a.id===cur.id || a.username===cur.username);
  if(i>=0) list[i]=cur; else list.push(cur);
  pixoroSaveAccounts(list);
  try{
    let supa=getSupaSafe();
    if(supa && window.ME_ID) await supa.from('pixoro_saved_accounts').upsert({ owner_id:window.ME_ID, account_id:cur.id, username:cur.username, display_name:cur.display_name, avatar_url:cur.avatar_url, email:cur.email, account_key:cur.account_key });
  }catch(e){}
}
window.pixoroSaveCurrentAccount = pixoroSaveCurrentAccount;
function pixoroRenderAccounts(){
  let list = pixoroSavedAccounts();
  let el = document.getElementById('pixoroAccountsList');
  if(!el) return;
  let curId = window.ME_ID || localStorage.getItem('pixoro_my_id') || '';
  let curUser = window.MY_USERNAME || localStorage.getItem('pixoro_username') || '';
  if(!list.length){
    el.innerHTML = '<div style="padding:14px;border:1px solid #333;border-radius:12px;color:#888;font-size:13px">Innum Vera Account Illa da - + Add Account Click Pannu da</div>';
    return;
  }
  el.innerHTML = list.map((a,idx)=>{
    let isCur = (a.id===curId || a.username===curUser);
    return '<div style="display:flex;gap:10px;align-items:center;background:#111;border:1px solid '+(isCur?'#FFD700':'#333')+';border-radius:14px;padding:10px;margin:8px 0">'
    + '<img src="'+(a.avatar_url||'')+'" onerror="this.style.display=\'none\'" style="width:44px;height:44px;border-radius:50%;object-fit:cover;background:#222">'
    + '<div style="flex:1;min-width:0" onclick="pixoroSwitchAccount('+idx+')"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+a.username+'</b><span style="font-size:11px;color:#888">'+(isCur?'Current Account • Active da':'Click Panna Switch Aagum da')+'</span></div>'
    + '<button onclick="pixoroRemoveAccount('+idx+')" style="background:transparent;color:#ff3040;border:1px solid #ff3040;padding:6px 10px;border-radius:20px;font-size:11px;font-weight:800">Remove</button>'
    + '</div>';
  }).join('');
}
window.pixoroRenderAccounts = pixoroRenderAccounts;
function pixoroAddAccount(){
  pixoroSaveCurrentAccount();
  if(!confirm('Pudhu Account Add Pannava da? Ippo Irukura Account Save Aayidum da')) return;
  location.href = 'login.html?add=1';
}
window.pixoroAddAccount = pixoroAddAccount;
async function pixoroSwitchAccount(idx){
  let list = pixoroSavedAccounts();
  let a = list[idx]; if(!a) return;
  let curUser = window.MY_USERNAME || localStorage.getItem('pixoro_username') || '';
  if(a.username===curUser){ pixoroToast('Idhu Dhaan Current Account da'); return; }
  pixoroSaveCurrentAccount();
  if(!confirm(a.username + ' ku Switch Pannava da? OTP Login Venum da')) return;
  try{ localStorage.setItem('pixoro_switch_to', a.email || a.username); }catch(e){}
  location.href = 'login.html?switch=' + encodeURIComponent(a.email || a.username);
}
window.pixoroSwitchAccount = pixoroSwitchAccount;
function pixoroRemoveAccount(idx){
  let list = pixoroSavedAccounts();
  let a = list[idx]; if(!a) return;
  if(!confirm(a.username + ' ah List la irundhu Remove Pannava da? Account Delete Aagadhu da - Logout Mattum da')) return;
  list.splice(idx,1);
  pixoroSaveAccounts(list);
  pixoroRenderAccounts();
  pixoroToast('Account Remove Aayiduchu da');
}
window.pixoroRemoveAccount = pixoroRemoveAccount;
async function pixoroRefreshAccounts(){
  try{
    let supa=getSupaSafe();
    if(supa && window.ME_ID){
      let { data } = await supa.from('pixoro_saved_accounts').select('*').eq('owner_id', window.ME_ID);
      if(data && data.length){
        let list = data.map(d=>({ id:d.account_id, username:d.username, display_name:d.display_name, avatar_url:d.avatar_url, email:d.email, account_key:d.account_key }));
        pixoroSaveAccounts(list);
      }
    }
  }catch(e){}
  pixoroRenderAccounts();
  pixoroToast('Accounts Refresh Aayiduchu da');
}
window.pixoroRefreshAccounts = pixoroRefreshAccounts;

document.addEventListener('DOMContentLoaded', function(){ try{ let t = localStorage.getItem(getMySettingKey('pixoro_theme')); if(t) applyPixoroTheme(t); else if(localStorage.getItem(getMySettingKey('theme_dark'))==='0'){ applyPixoroTheme('white'); } updatePrivacyUI(); loadAllSwitches(); setTimeout(paintAllowBoxes, 300); setTimeout(paintSegBoxes, 300); setTimeout(updateSettingHints, 300); setTimeout(syncSettingTop, 500); setTimeout(autoFixSettingUI, 500); setTimeout(fixPixoroAtAndReels, 500); setTimeout(()=>{ pixoroSaveCurrentAccount(); pixoroRenderAccounts(); }, 800); }catch(e){} });
