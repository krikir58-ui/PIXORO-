// ===== PIXORO PROFILE-SETTINGS - v1278 - CLEAN da =====
// 1 Gmail = 1 ID da
function pixoroToast(m){
  let t=document.getElementById('toast');
  if(!t) return;
  t.innerText=m;
  t.style.display='block';
  setTimeout(()=>t.style.display='none',2000);
}
window.showToast=pixoroToast;
window.pixoroToast=pixoroToast;

function pixoroCleanSettingsName(u){
  return String(u||'')
    .trim()
    .replace(/^@+/,'')
    .toLowerCase()
    .replace(/[^a-z0-9_.]/g,'');
}
function getMySettingKey(key){
  try{
    let uid=localStorage.getItem('pixoro_active_id')||window.ME_ID||'guest';
    return 'pixoro_'+uid+'_safety_'+key;
  }catch(e){
    return 'pixoro_guest_safety_'+key;
  }
}
window.getMySettingKey=getMySettingKey;
function fixId(u){
  return pixoroCleanSettingsName(u)||'';
}
window.fixId=fixId;

function getSupaSafe(){
  try{
    if(typeof window.pixoroProfileGetSupa==='function'){
      let s2=window.pixoroProfileGetSupa();
      if(s2&&s2.auth) return s2;
    }
    if(typeof window.getSupa==='function'){
      let s=window.getSupa();
      if(s&&s.auth) return s;
    }
    if(window.supa&&window.supa.auth) return window.supa;
    if(window.__pixoroSupa) return window.__pixoroSupa;
    return null;
  }catch(e){return null;}
}
window.getSupaSafe=getSupaSafe;

async function pixoroChangePassword(){
  let supa=getSupaSafe();
  if(!supa){pixoroToast('Net check pannu da');return;}
  let res=await supa.auth.getUser();
  let user=res.data&&res.data.user;
  if(!user){
    pixoroToast('Login pannitu vaa da');
    location.href='login.html?v=1278';
    return;
  }
  let newPass=prompt('New Password podu da - Min 6:');
  if(!newPass||newPass.length<6){
    pixoroToast('Min 6 podu da');
    return;
  }
  let r=await supa.auth.updateUser({password:newPass});
  if(r.error){
    pixoroToast('Password maathala da');
    return;
  }
  pixoroToast('Password maathiyachu da');
}
window.pixoroChangePassword=pixoroChangePassword;
window.pixoroForgotPassword=pixoroChangePassword;

function isSafetyOn(key,def){
  try{
    let v=localStorage.getItem(getMySettingKey(key));
    if(v===null) return def===true;
    return v==='1';
  }catch(e){return def===true;}
}
window.isSafetyOn=isSafetyOn;
window.mySettingIsOn=isSafetyOn;

function getSegVal(key,def){
  try{
    let v=localStorage.getItem(getMySettingKey(key+'_seg'));
    if(!v) v=localStorage.getItem(getMySettingKey(key));
    if(v==='1'||v==='0') return def||'all';
    return v||def||'all';
  }catch(e){return def||'all';}
}
window.getSegVal=getSegVal;

function pixoroSettingsKey(){
  try{
    let id=localStorage.getItem('pixoro_active_id')||'global';
    return 'pixoro_settings_'+id;
  }catch(e){return 'pixoro_settings_global';}
}
function pixoroGetSettings(){
  try{
    return JSON.parse(localStorage.getItem(pixoroSettingsKey())||'{}');
  }catch(e){return {};}
}
window.pixoroGetSettings=pixoroGetSettings;

function pixoroSaveSettingsToServer(obj){
  try{
    let supa=getSupaSafe();
    if(!supa) return;
    let active='';
    try{active=localStorage.getItem('pixoro_active_id')||'';}catch(e){}
    if(!active) return;
    supa.from('profiles').update({settings:obj}).eq('id',active).then(()=>{});
  }catch(e){}
}

function pixoroApplySettings(s){
  s=s||pixoroGetSettings();
  try{document.body.classList.toggle('pixoro-reduce-motion',!!s.reduce_motion);}catch(e){}
  try{document.body.classList.toggle('pixoro-dnd',!!s.dnd);}catch(e){}
  try{
    let pt=document.getElementById('privateToggle');
    if(pt) pt.checked=!!s.profileLock;
    let ps=document.getElementById('privacyStatusText');
    if(ps) ps.innerText=s.profileLock?'Ippo : Private':'Ippo : Public';
  }catch(e){}
  try{
    document.querySelectorAll('input[data-skey]').forEach(inp=>{
      let k=inp.getAttribute('data-skey');
      if(k in s) inp.checked=!!s[k];
    });
  }catch(e){}
}
window.pixoroApplySettings=pixoroApplySettings;

const ALL_SET_SHEETS=[
  'setSheet','s1','s2','s3','s4','s5','s6','sBlocked','sHelp'
];
function closeAllSheets(){
  ALL_SET_SHEETS.forEach(id=>{
    let el=document.getElementById(id);
    if(el) el.style.display='none';
  });
}
window.closeAllSheets=closeAllSheets;

function openSubSheet(id){
  try{
    if(id==='sAccounts'){
      pixoroToast('1 Account Dhaan da');
      return;
    }
    let m=document.getElementById('setSheet');
    if(m) m.style.display='none';
    let el=document.getElementById(id);
    if(el) el.style.display='flex';
    if(id==='s2') updatePrivacyUI();
    loadAllSwitches();
    paintAllowBoxes();
    paintSegBoxes();
    syncSettingTop();
    updateSettingHints();
  }catch(e){}
}
window.openSubSheet=openSubSheet;

function backToMain(){
  try{
    ALL_SET_SHEETS.forEach(id=>{
      if(id==='setSheet') return;
      let el=document.getElementById(id);
      if(el) el.style.display='none';
    });
    let m=document.getElementById('setSheet');
    if(m) m.style.display='flex';
    loadAllSwitches();
    paintAllowBoxes();
    paintSegBoxes();
    syncSettingTop();
  }catch(e){}
}
window.backToMain=backToMain;

function filterSettings(q){
  try{
    q=(q||'').toLowerCase().trim();
    document.querySelectorAll('#setSheet .setRow').forEach(el=>{
      let txt=el.innerText.toLowerCase();
      el.style.display=!q||txt.includes(q)?'flex':'none';
    });
  }catch(e){}
}
window.filterSettings=filterSettings;

function updatePrivacyUI(){
  try{
    let s=pixoroGetSettings();
    let isPrivate=s.profileLock===true;
    if(!isPrivate){
      isPrivate=localStorage.getItem(getMySettingKey('profileLock'))==='1';
    }
    let sw=document.getElementById('privateToggle');
    if(sw) sw.checked=isPrivate;
    document.querySelectorAll('input[data-skey="profileLock"]').forEach(i=>{
      i.checked=isPrivate;
    });
    let txt=document.getElementById('privacyStatusText');
    if(txt) txt.innerText=isPrivate?'Ippo : Private':'Ippo : Public';
  }catch(e){}
}
window.updatePrivacyUI=updatePrivacyUI;

function loadAllSwitches(){
  try{
    let s=pixoroGetSettings();
    document.querySelectorAll('input[data-skey]').forEach(inp=>{
      let k=inp.getAttribute('data-skey');
      if(k in s){
        inp.checked=!!s[k];
      }else{
        let v=localStorage.getItem(getMySettingKey(k));
        if(v!==null) inp.checked=(v==='1');
      }
    });
    try{
      let dmOn = ('dmMini' in s) ? !!s.dmMini : (localStorage.getItem(getMySettingKey('dmMini'))==='1');
      localStorage.setItem('pixoro_dm_mini', dmOn?'1':'0');
    }catch(e){}
    updatePrivacyUI();
    paintSegBoxes();
    updateSettingHints();
    pixoroApplySettings(s);
  }catch(e){}
}
window.loadAllSwitches=loadAllSwitches;

function setSeg(btn,key,val){
  try{
    if(!btn||!key) return;
    let wrap=btn.parentElement;
    if(wrap){
      wrap.querySelectorAll('.segBtn').forEach(b=>b.classList.remove('active'));
    }
    btn.classList.add('active');
    try{localStorage.setItem(getMySettingKey(key+'_seg'),val);}catch(e){}
    try{localStorage.setItem(getMySettingKey(key),val);}catch(e){}
    let s=pixoroGetSettings();
    s[key]=val;
    try{localStorage.setItem(pixoroSettingsKey(),JSON.stringify(s));}catch(e){}
    pixoroSaveSettingsToServer(s);
    pixoroToast('Saved da');
  }catch(e){}
}
window.setSeg=setSeg;

function paintSegBoxes(){
  try{
    document.querySelectorAll('.segBtn').forEach(b=>{
      let m=b.getAttribute('onclick')||'';
      if(!m.includes('setSeg')) return;
      let parts=[...m.matchAll(/'([^']+)'/g)].map(x=>x[1]);
      if(parts.length<2) return;
      let saved=getSegVal(parts[0],'all');
      b.classList.toggle('active',parts[1]===saved);
    });
  }catch(e){}
}
window.paintSegBoxes=paintSegBoxes;

function updateSettingHints(){
  try{
    document.querySelectorAll('input[data-skey]').forEach(inp=>{
      let row=inp.closest('.inRow')||inp.parentElement;
      if(!row) return;
      let small=row.querySelector('small');
      if(!small) return;
      let hint=row.querySelector('.pixHint');
      if(!hint){
        hint=document.createElement('span');
        hint.className='pixHint';
        hint.style.cssText='display:block;font-size:11px;color:#888;margin-top:3px';
        small.parentElement.appendChild(hint);
      }
      hint.innerText=inp.checked?'ON':'OFF';
    });
  }catch(e){}
}
window.updateSettingHints=updateSettingHints;

function toggleMiniSwitch(el,key){
  if(!el||!key) return;
  let isOn=!!el.checked;
  saveSafetyReal(key,isOn);
  if(key==='dmMini'){
    try{localStorage.setItem('pixoro_dm_mini',isOn?'1':'0');}catch(e){}
    pixoroToast(isOn?'DM Mini Reels ON da':'DM Mini Reels OFF da');
  }else{
    pixoroToast(key+' '+(isOn?'ON':'OFF'));
  }
}
window.toggleMiniSwitch=toggleMiniSwitch;

function applyPixoroTheme(theme){
  let s=pixoroGetSettings();
  s.theme=theme;
  try{localStorage.setItem(pixoroSettingsKey(),JSON.stringify(s));}catch(e){}
  pixoroSaveSettingsToServer(s);
  try{
    document.body.setAttribute('data-theme',theme);
    document.documentElement.setAttribute('data-pixoro-theme',theme);
  }catch(e){}
  pixoroToast('Theme: '+theme);
}
window.applyPixoroTheme=applyPixoroTheme;

async function saveSafetyReal(key,isOn){
  try{localStorage.setItem(getMySettingKey(key),isOn?'1':'0');}catch(e){}
  if(key==='dmMini'){ try{localStorage.setItem('pixoro_dm_mini',isOn?'1':'0');}catch(e){} }
  try{
    document.querySelectorAll('input[data-skey="'+key+'"]').forEach(i=>{
      i.checked=!!isOn;
    });
  }catch(e){}
  try{
    let s=pixoroGetSettings();
    s[key]=!!isOn;
    try{localStorage.setItem(pixoroSettingsKey(),JSON.stringify(s));}catch(e){}
    pixoroSaveSettingsToServer(s);
  }catch(e){}
  if(key==='profileLock'||key==='private'){
    try{
      let supa=getSupaSafe();
      let uid=window.ME_ID||localStorage.getItem('pixoro_active_id');
      if(supa&&uid){
        await supa.from('profiles').update({is_private:!!isOn}).eq('id',uid);
      }
    }catch(e){}
  }
  setTimeout(updateSettingHints,50);
  pixoroApplySettings();
}
window.saveSafetyReal=saveSafetyReal;
window.saveSafety=saveSafetyReal;

function paintAllowBoxes(){
  try{
    document.querySelectorAll('[data-allow]').forEach(box=>{
      let k=box.getAttribute('data-allow');
      let v=localStorage.getItem(getMySettingKey(k));
      let isOn=v===null?true:v==='1';
      box.querySelectorAll('.allowBtn').forEach((b,i)=>{
        b.classList.remove('active-allow','active-deny');
        if(i===0&&isOn) b.classList.add('active-allow');
        if(i===1&&!isOn) b.classList.add('active-deny');
      });
    });
  }catch(e){}
}
window.paintAllowBoxes=paintAllowBoxes;

function setAllow(btn,key,isOn){
  saveSafetyReal(key,isOn);
  setTimeout(paintAllowBoxes,50);
}
window.setAllow=setAllow;

async function togglePrivateSwitch(el){
  if(!el) return;
  let now=!!el.checked;
  let s=pixoroGetSettings();
  s.profileLock=now;
  try{localStorage.setItem(pixoroSettingsKey(),JSON.stringify(s));}catch(e){}
  try{
    localStorage.setItem(getMySettingKey('profileLock'),now?'1':'0');
    localStorage.setItem(getMySettingKey('private'),now?'1':'0');
  }catch(e){}
  updatePrivacyUI();
  paintAllowBoxes();
  updateSettingHints();
  pixoroApplySettings(s);
  pixoroSaveSettingsToServer(s);
  try{
    let supa=getSupaSafe();
    let uid=window.ME_ID||localStorage.getItem('pixoro_active_id');
    if(supa&&uid){
      await supa.from('profiles').update({is_private:now}).eq('id',uid);
    }
  }catch(e){}
  pixoroToast(now?'Private Aayiduchu da':'Public Aayiduchu da');
}
window.togglePrivateSwitch=togglePrivateSwitch;

function pixoroCurrentAccount(){
  let u=pixoroCleanSettingsName(window.ME_RAW||localStorage.getItem('pixoro_username')||'');
  let id=window.ME_ID||localStorage.getItem('pixoro_active_id')||'';
  let avatar=window.ME_PFP||window.MY_PFP||'';
  let gmail=String(localStorage.getItem('pixoro_gmail')||'').toLowerCase();
  return{id:id,username:u,display_name:u,gmail:gmail,avatar_url:avatar,avatar:avatar};
}
window.pixoroCurrentAccount=pixoroCurrentAccount;

function pixoroCopyAccountKey(){
  pixoroToast('Idhu Copy Panna Koodadhu da');
}
function pixoroShowAccountKey(){
  pixoroToast('Key Yaarukittayum Kudukadha da');
}
window.pixoroCopyAccountKey=pixoroCopyAccountKey;
window.pixoroShowAccountKey=pixoroShowAccountKey;

function syncSettingTop(){
  try{
    let acc=pixoroCurrentAccount();
    let uname=acc.username||'user';
    let img=document.getElementById('setPfpImg');
    let letter=document.getElementById('setPfpLetter');
    let nameEl=document.getElementById('setNameStyle');
    let disp=document.getElementById('setDisplayName');
    let bio=document.getElementById('setBioStyle');
    if(nameEl) nameEl.innerText='@'+uname;
    if(disp) disp.innerText=uname;
    if(bio) bio.innerText='Pixoro ID';
    let pfp=acc.avatar_url||'';
    if(!pfp){
      let pfpImg=document.getElementById('pfpImg');
      if(pfpImg&&pfpImg.src&&pfpImg.src.indexOf('http')===0) pfp=pfpImg.src;
    }
    if(pfp&&img){
      img.src=pfp;
      img.style.display='block';
      if(letter) letter.style.display='none';
    }else{
      if(img) img.style.display='none';
      if(letter){
        letter.style.display='grid';
        letter.innerText=uname.charAt(0).toUpperCase()||'P';
      }
    }
  }catch(e){}
}
window.syncSettingTop=syncSettingTop;

function injectSettingsStyle(){
  try{
    if(document.getElementById('pixoroSettingsFix')) return;
    let st=document.createElement('style');
    st.id='pixoroSettingsFix';
    st.innerText=[
      '.setRow{padding:12px 14px!important;min-height:52px!important;gap:12px!important}',
      '.setRow b{font-size:14px!important;line-height:1.3!important;display:block!important}',
      '.setRow small{font-size:11px!important;line-height:1.3!important;color:#888!important}',
      '.setRowLeft{gap:12px!important;align-items:center!important}',
      '.setRowLeft svg{width:22px!important;height:22px!important;flex-shrink:0!important}',
      '.inRow{padding:12px 14px!important;min-height:52px!important}',
      '.inRow b{font-size:14px!important}',
      '.inRow small{font-size:11px!important;color:#888!important}',
      '#setPfpImg,#setPfpLetter{width:48px!important;height:48px!important;border-radius:50%!important;object-fit:cover!important;flex-shrink:0!important}',
      '#setNameStyle{font-size:15px!important;font-weight:900!important}',
      '#setDisplayName,#setBioStyle{font-size:11px!important}'
    ].join('\n');
    document.head.appendChild(st);
  }catch(e){}
}
window.injectSettingsStyle=injectSettingsStyle;

document.addEventListener('DOMContentLoaded',function(){
  try{
    injectSettingsStyle();
    updatePrivacyUI();
    loadAllSwitches();
    syncSettingTop();
    setTimeout(paintAllowBoxes,300);
    setTimeout(paintSegBoxes,300);
    setTimeout(syncSettingTop,600);
  }catch(e){}
});
window.addEventListener('pixoroFollowChanged',function(){
  try{syncSettingTop();}catch(e){}
});
